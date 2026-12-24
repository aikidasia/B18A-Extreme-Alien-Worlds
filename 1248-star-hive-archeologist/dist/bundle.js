(() => {
  // ../opt/pillowfort/web-kit/platform.ts
  var HOST_STORAGE_TIMEOUT_MS = 2e3;
  var timedOutStorages = /* @__PURE__ */ new WeakSet();
  function getPillowfort() {
    return globalThis.pillowfort;
  }
  function callHostStorage(storage, fn) {
    if (timedOutStorages.has(storage)) {
      return Promise.reject(new Error("Host storage timed out"));
    }
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        timedOutStorages.add(storage);
        console.warn(
          "[web-kit] host storage timed out; falling back to localStorage for this session."
        );
        reject(new Error("Host storage timed out"));
      }, HOST_STORAGE_TIMEOUT_MS);
      Promise.resolve().then(fn).then(
        (value) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            resolve(value);
          }
        },
        (err) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            reject(err);
          }
        }
      );
    });
  }
  function readLocalStorage(key, defaultValue) {
    try {
      const raw = globalThis.localStorage?.getItem(key);
      if (raw === null || raw === void 0) return defaultValue;
      return JSON.parse(raw);
    } catch {
      return defaultValue;
    }
  }
  function writeLocalStorage(key, value) {
    try {
      if (value === void 0) {
        globalThis.localStorage?.removeItem(key);
        return;
      }
      const serialized = JSON.stringify(value);
      if (serialized !== void 0) {
        globalThis.localStorage?.setItem(key, serialized);
      }
    } catch {
    }
  }
  async function loadState(key, defaultValue) {
    const storage = getPillowfort()?.storage;
    if (storage?.get) {
      try {
        const value = await callHostStorage(
          storage,
          () => storage.get(key, defaultValue)
        );
        return value === null || value === void 0 ? defaultValue : value;
      } catch {
      }
    }
    return readLocalStorage(key, defaultValue);
  }
  async function saveState(key, value) {
    const storage = getPillowfort()?.storage;
    if (storage?.set) {
      try {
        return await callHostStorage(storage, () => storage.set(key, value));
      } catch {
      }
    }
    writeLocalStorage(key, value);
    return value;
  }
  function mirrorAutoSaveToLocalStorage(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      writeLocalStorage(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      for (const [k, v] of Object.entries(data)) {
        if (v !== void 0) writeLocalStorage(k, v);
      }
    }
  }
  async function persistAutoSaveResult(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      await saveState(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      await Promise.all(
        Object.entries(data).filter(([, v]) => v !== void 0).map(([k, v]) => saveState(k, v))
      );
    }
  }
  function registerAutoSave(callback, options = {}) {
    const storage = getPillowfort()?.storage;
    if (storage?.onAutoSave && !timedOutStorages.has(storage)) {
      return storage.onAutoSave(async (reason) => {
        const data = await callback(reason);
        if (timedOutStorages.has(storage)) {
          await persistAutoSaveResult(data, options);
          return void 0;
        }
        mirrorAutoSaveToLocalStorage(data, options);
        return data;
      }, options);
    }
    let disposed = false;
    const run = async (reason) => {
      if (disposed) return;
      try {
        const data = await callback(reason);
        await persistAutoSaveResult(data, options);
      } catch (error) {
        console.error("[web-kit] auto-save:", error);
      }
    };
    const abort = new AbortController();
    const listenerOpts = { signal: abort.signal };
    const doc = globalThis.document;
    const win = globalThis.window;
    doc?.addEventListener(
      "visibilitychange",
      () => {
        if (doc?.visibilityState === "hidden") void run("visibilitychange");
      },
      listenerOpts
    );
    win?.addEventListener("pagehide", () => void run("pagehide"), listenerOpts);
    const rawInterval = options.intervalMs ?? 1e4;
    let timer = null;
    if (Number.isFinite(rawInterval) && rawInterval > 0) {
      const clampedMs = Math.max(1e3, rawInterval);
      timer = setInterval(() => void run("interval"), clampedMs);
    }
    return () => {
      disposed = true;
      abort.abort();
      if (timer !== null) clearInterval(timer);
    };
  }

  // ../opt/pillowfort/web-kit/audio.ts
  function clamp01(v) {
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
  }
  async function readSavedMute(key) {
    const val = await loadState(key, null);
    return typeof val === "boolean" ? val : null;
  }
  function writeSavedMute(key, muted) {
    void saveState(key, muted);
  }
  function createAudio(options = {}) {
    let bgmVolume = clamp01(options.bgmVolume ?? 0.5);
    let sfxVolume = clamp01(options.sfxVolume ?? 0.8);
    let muted = Boolean(options.muted ?? false);
    const muteStorageKey = options.muteStorageKey;
    const defaultSfxMinGapMs = Math.max(0, options.defaultSfxMinGapMs ?? 40);
    const now = options.now ?? (() => performance.now());
    let ctx = null;
    let masterGain = null;
    let bgmGain = null;
    let sfxGain = null;
    let disposed = false;
    let muteExplicitlySet = false;
    const rawBytes = /* @__PURE__ */ new Map();
    const decoded = /* @__PURE__ */ new Map();
    const pendingLoads = /* @__PURE__ */ new Map();
    const registeredKeys = /* @__PURE__ */ new Set();
    const pendingDecodes = /* @__PURE__ */ new Map();
    const lastSfxAt = /* @__PURE__ */ new Map();
    let currentBgm = null;
    let pendingBgm = null;
    let loadingBgmKey = null;
    let bgmGeneration = 0;
    if (muteStorageKey) {
      void readSavedMute(muteStorageKey).then((saved) => {
        if (!disposed && !muteExplicitlySet && saved !== null) {
          muted = saved;
          syncGains();
        }
      });
    }
    function syncGains() {
      if (masterGain) masterGain.gain.value = muted ? 0 : 1;
      if (bgmGain) bgmGain.gain.value = bgmVolume;
      if (sfxGain) sfxGain.gain.value = sfxVolume;
    }
    function ensureContext() {
      if (disposed) return null;
      if (ctx) return ctx;
      const ctor = options.createContext ?? (() => {
        const AudioCtx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
        if (!AudioCtx) throw new Error("AudioContext unavailable");
        return new AudioCtx();
      });
      try {
        ctx = ctor();
        masterGain = ctx.createGain();
        bgmGain = ctx.createGain();
        sfxGain = ctx.createGain();
        bgmGain.connect(masterGain);
        sfxGain.connect(masterGain);
        masterGain.connect(ctx.destination);
        syncGains();
        return ctx;
      } catch {
        ctx = null;
        return null;
      }
    }
    async function fetchBytes(url) {
      try {
        const res = await fetch(String(url));
        if (!res.ok) return null;
        return await res.arrayBuffer();
      } catch {
        return null;
      }
    }
    async function resolveBuffer(keyOrUrl) {
      if (disposed) return null;
      const cached = decoded.get(keyOrUrl);
      if (cached) return cached;
      const inflight = pendingDecodes.get(keyOrUrl);
      if (inflight) return inflight;
      const task = (async () => {
        try {
          const pendingLoad = pendingLoads.get(keyOrUrl);
          if (pendingLoad) {
            await pendingLoad;
            if (disposed) return null;
            const afterLoad = decoded.get(keyOrUrl);
            if (afterLoad) return afterLoad;
          }
          const audioCtx = ensureContext();
          if (!audioCtx) return null;
          let bytes = rawBytes.get(keyOrUrl);
          if (!bytes) {
            if (registeredKeys.has(keyOrUrl)) return null;
            const fetched = await fetchBytes(keyOrUrl);
            if (!fetched || disposed) return null;
            bytes = fetched;
          }
          const buf = await audioCtx.decodeAudioData(bytes.slice(0));
          if (disposed) return null;
          rawBytes.delete(keyOrUrl);
          decoded.set(keyOrUrl, buf);
          return buf;
        } catch {
          rawBytes.delete(keyOrUrl);
          return null;
        } finally {
          pendingDecodes.delete(keyOrUrl);
        }
      })();
      pendingDecodes.set(keyOrUrl, task);
      return task;
    }
    function stopBgm(fadeMs = 0) {
      bgmGeneration++;
      pendingBgm = null;
      loadingBgmKey = null;
      if (!currentBgm) return;
      const active = currentBgm;
      currentBgm = null;
      try {
        if (fadeMs > 0 && ctx && active.gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          active.gain.gain.cancelScheduledValues?.(t);
          active.gain.gain.setValueAtTime?.(active.gain.gain.value, t);
          active.gain.gain.linearRampToValueAtTime(0, t + fadeMs / 1e3);
          active.source.stop(t + fadeMs / 1e3);
        } else {
          active.source.stop();
        }
      } catch {
      }
    }
    function startBgmNow(key, opts, gen) {
      loadingBgmKey = key;
      void resolveBuffer(key).then((buffer) => {
        if (gen === bgmGeneration && loadingBgmKey === key) {
          loadingBgmKey = null;
        }
        if (disposed || gen !== bgmGeneration || !buffer || !ctx || !bgmGain) {
          return;
        }
        if (ctx.state === "suspended") {
          pendingBgm = { key, opts };
          return;
        }
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        const targetVol = clamp01(opts.volume ?? 1);
        source.buffer = buffer;
        source.loop = opts.loop ?? true;
        source.connect(gain);
        gain.connect(bgmGain);
        const fadeMs = Math.max(0, opts.fadeMs ?? 0);
        if (fadeMs > 0 && gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          gain.gain.setValueAtTime?.(0, t);
          gain.gain.linearRampToValueAtTime(targetVol, t + fadeMs / 1e3);
        } else {
          gain.gain.value = targetVol;
        }
        source.onended = () => {
          if (currentBgm?.source === source) {
            currentBgm = null;
          }
        };
        source.start();
        currentBgm = { key, source, gain };
      });
    }
    function playBgm(keyOrUrl, opts = {}) {
      if (disposed) return;
      if (currentBgm?.key === keyOrUrl || loadingBgmKey === keyOrUrl) return;
      stopBgm(opts.fadeMs ?? 0);
      const gen = ++bgmGeneration;
      const audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state === "suspended") {
        pendingBgm = { key: keyOrUrl, opts };
        return;
      }
      startBgmNow(keyOrUrl, opts, gen);
    }
    async function unlock() {
      if (disposed) return;
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      if (audioCtx.state === "suspended") {
        try {
          await audioCtx.resume();
        } catch {
          return;
        }
      }
      if (audioCtx.state === "running") {
        abort.abort();
        if (pendingBgm && !disposed) {
          const { key, opts } = pendingBgm;
          pendingBgm = null;
          startBgmNow(key, opts, bgmGeneration);
        }
      }
    }
    const abort = new AbortController();
    const win = globalThis.window;
    if (win?.addEventListener) {
      const onGesture = () => {
        void unlock();
      };
      win.addEventListener("pointerdown", onGesture, { signal: abort.signal });
      win.addEventListener("keydown", onGesture, { signal: abort.signal });
    }
    return {
      get context() {
        return ctx;
      },
      get bgmGain() {
        return bgmGain;
      },
      get sfxGain() {
        return sfxGain;
      },
      unlock,
      async load(tracks) {
        if (disposed) return { loaded: [], failed: Object.keys(tracks) };
        const loaded = [];
        const failed = [];
        await Promise.all(
          Object.entries(tracks).map(([key, url]) => {
            registeredKeys.add(key);
            const task = (async () => {
              const bytes = await fetchBytes(url);
              if (!bytes || disposed) {
                failed.push(key);
                return;
              }
              if (ctx) {
                try {
                  const buf = await ctx.decodeAudioData(bytes.slice(0));
                  if (disposed) {
                    failed.push(key);
                    return;
                  }
                  decoded.set(key, buf);
                  loaded.push(key);
                  return;
                } catch {
                  failed.push(key);
                  return;
                }
              }
              rawBytes.set(key, bytes);
              loaded.push(key);
            })();
            const tracked = task.finally(() => {
              if (pendingLoads.get(key) === tracked) {
                pendingLoads.delete(key);
              }
            });
            pendingLoads.set(key, tracked);
            return tracked;
          })
        );
        return { loaded, failed };
      },
      playBgm,
      stopBgm,
      playSfx(keyOrUrl, opts = {}) {
        if (disposed || muted) return;
        const audioCtx = ensureContext();
        if (!audioCtx || audioCtx.state === "suspended" || !sfxGain) return;
        const minGap = opts.minGapMs ?? defaultSfxMinGapMs;
        const t = now();
        const prev = lastSfxAt.get(keyOrUrl);
        if (minGap > 0 && prev !== void 0 && t - prev < minGap) return;
        lastSfxAt.set(keyOrUrl, t);
        void resolveBuffer(keyOrUrl).then((buffer) => {
          if (disposed || muted || !buffer || !ctx || !sfxGain) return;
          const source = ctx.createBufferSource();
          const gain = ctx.createGain();
          source.buffer = buffer;
          const baseRate = opts.rate ?? 1;
          const jitter = opts.jitter ?? 0;
          if (source.playbackRate) {
            source.playbackRate.value = jitter > 0 ? Math.max(0.25, baseRate + (Math.random() * 2 - 1) * jitter) : baseRate;
          }
          gain.gain.value = clamp01(opts.volume ?? 1);
          source.connect(gain);
          gain.connect(sfxGain);
          source.start();
        });
      },
      setMuted(next) {
        muteExplicitlySet = true;
        muted = Boolean(next);
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
      },
      toggleMute() {
        muteExplicitlySet = true;
        muted = !muted;
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
        return muted;
      },
      isMuted: () => muted,
      setBgmVolume(volume) {
        bgmVolume = clamp01(volume);
        syncGains();
      },
      setSfxVolume(volume) {
        sfxVolume = clamp01(volume);
        syncGains();
      },
      dispose() {
        disposed = true;
        stopBgm();
        abort.abort();
        const toClose = ctx;
        ctx = null;
        masterGain = null;
        bgmGain = null;
        sfxGain = null;
        void toClose?.close?.().catch(() => {
        });
      }
    };
  }

  // src/data.ts
  var CLUSTERS = [
    {
      id: "m45_pleiades",
      name: "M45 \u2014 The Pleiades",
      subtitle: "Seven Sisters \xB7 Young Open Cluster",
      type: "open",
      ageGyr: 0.115,
      distanceLy: 444,
      starCountLabel: "~1,000 sibling stars",
      coordsLabel: "RA 03h 47m \xB7 DEC +24\xB0 07'",
      turnoffTempK: 14500,
      turnoffLum: 380,
      takeaway: "At just 115 million years old, the Pleiades is a cosmic nursery! Its hot sapphire-blue stars still blaze brightly, and its loose gravity means these sibling stars will drift apart across the Milky Way in ~250 million years.",
      seed: 101
    },
    {
      id: "m44_beehive",
      name: "M44 \u2014 Beehive Cluster",
      subtitle: "Praesepe \xB7 Middle-Aged Open Cluster",
      type: "open",
      ageGyr: 0.65,
      distanceLy: 577,
      starCountLabel: "~1,000 sibling stars",
      coordsLabel: "RA 08h 40m \xB7 DEC +19\xB0 59'",
      turnoffTempK: 8600,
      turnoffLum: 36,
      takeaway: "At 650 million years old, the Beehive Cluster has already lost its hottest blue giants\u2014they ran out of fuel and swelled into orange Red Giants! Like most open clusters, it is slowly spreading out.",
      seed: 202
    },
    {
      id: "m67_king_cobra",
      name: "M67 \u2014 King Cobra",
      subtitle: "Rare Ancient Open Cluster",
      type: "open",
      ageGyr: 4,
      distanceLy: 2800,
      starCountLabel: "~500 surviving stars",
      coordsLabel: "RA 08h 51m \xB7 DEC +11\xB0 49'",
      turnoffTempK: 6150,
      turnoffLum: 3.8,
      takeaway: "M67 is a rare 4-billion-year-old open cluster\u2014almost as old as our own Sun! Its turnoff sits right near yellow Sun-like stars, showing astronomers what our Sun\u2019s own birth family may have looked like.",
      seed: 303
    },
    {
      id: "m13_hercules",
      name: "M13 \u2014 Great Hercules",
      subtitle: "Dense Ancient Globular Star Hive",
      type: "globular",
      ageGyr: 11.7,
      distanceLy: 22200,
      starCountLabel: "~300,000+ packed stars",
      coordsLabel: "RA 16h 41m \xB7 DEC +36\xB0 28'",
      turnoffTempK: 5850,
      turnoffLum: 1.9,
      takeaway: "M13 is an 11.7-billion-year-old Globular Cluster! Hundreds of thousands of stars pack so tightly into its golden core that gravity binds them together for eons\u2014and night skies on a planet inside would shine bright as daylight.",
      seed: 404
    },
    {
      id: "ngc104_47tuc",
      name: "47 Tucanae (NGC 104)",
      subtitle: "Super-Dense Golden Star Sphere",
      type: "globular",
      ageGyr: 12.5,
      distanceLy: 14500,
      starCountLabel: "~1,000,000+ packed stars",
      coordsLabel: "RA 00h 24m \xB7 DEC -72\xB0 05'",
      turnoffTempK: 5650,
      turnoffLum: 1.5,
      takeaway: "47 Tucanae packs over a million ancient stars into a sphere 120 light-years wide! Notice the few hot Blue Straggler stars above its turnoff\u2014those are rejuvenated stars formed by close collisions and star exchanges in the crowded core.",
      seed: 505
    },
    {
      id: "omega_centauri",
      name: "Omega Centauri",
      subtitle: "10-Million-Star Cosmic Hive",
      type: "globular",
      ageGyr: 13,
      distanceLy: 15800,
      starCountLabel: "~10,000,000 ancient stars",
      coordsLabel: "RA 13h 26m \xB7 DEC -47\xB0 29'",
      turnoffTempK: 5500,
      turnoffLum: 1.25,
      takeaway: "At 13 billion years old, Omega Centauri is nearly as old as the Universe itself! With 10 million stars crowded together, frequent gravitational star-exchanges keep its ancient golden hive glowing across cosmic history.",
      seed: 606
    }
  ];
  var VOCAB_GLOSSARY = [
    {
      key: "open_cluster",
      term: "Open Cluster",
      definition: "A loose, young family of a few hundred to a few thousand sibling stars born from the same gas cloud.",
      analogy: "Like classmates who graduate and gradually move to different cities\u2014within a few hundred million years, open clusters drift apart."
    },
    {
      key: "globular_cluster",
      term: "Globular Cluster",
      definition: "A huge, tightly packed spherical hive of 100,000 to 10 million ancient stars held together by strong mutual gravity.",
      analogy: "Like a glowing cosmic beehive so crowded that a night sky inside its core would blaze as bright as daylight!"
    },
    {
      key: "hr_diagram",
      term: "H-R Diagram (Hertzsprung-Russell)",
      definition: "A star scatter-plot chart with Temperature/Color across the bottom (hot blue on the left, cool red on the right) and Brightness (Luminosity) going up.",
      analogy: "Think of it as a cosmic report card that reveals every star\u2019s life stage at a single glance."
    },
    {
      key: "main_sequence",
      term: "Main Sequence",
      definition: "The diagonal band of healthy adult stars steadily fusing hydrogen fuel in their cores (our Sun is right in the middle).",
      analogy: "Like the main highway where stars spend 90% of their lives before running low on fuel."
    },
    {
      key: "turnoff_point",
      term: "Main-Sequence Turnoff Point",
      definition: "The exact spot on a cluster\u2019s H-R diagram where the heaviest remaining main-sequence stars bend off toward the Red Giant region.",
      analogy: "Big blue stars burn fuel fast like race cars; small red stars sip fuel slowly. The turnoff point acts like a cosmic stopwatch showing the cluster\u2019s birthday!"
    },
    {
      key: "isochrone",
      term: "Isochrone Curve",
      definition: 'A model curve showing where stars of the exact same age sit on an H-R diagram ("iso" = equal, "chrone" = time).',
      analogy: "Astronomers slide real isochrone curves over telescope data\u2014just like you do with the Age Calibration Slider!"
    },
    {
      key: "luminosity",
      term: "Luminosity",
      definition: "The total amount of light energy a star radiates every second, compared to our Sun (1 L\u2609).",
      analogy: "A 100-watt floodlight vs. a tiny pocket flashlight\u2014measured at their true brightness, not how far away they are."
    },
    {
      key: "star_exchange",
      term: "Star-Exchange Encounter",
      definition: "A close gravitational dance in a crowded globular core where an incoming star swaps places with one partner in a binary star pair, slingshotting the old partner away.",
      analogy: "Like a high-speed cosmic square dance that transfers energy and keeps the globular core tightly bound!"
    },
    {
      key: "blue_straggler",
      term: "Blue Straggler",
      definition: "A surprisingly hot, bright blue star found in an ancient globular cluster that looks much younger than its neighbors.",
      analogy: "Created when two old stars merge or siphon fresh fuel during a crowded core encounter\u2014getting a second youth!"
    }
  ];
  var CONCEPT_WIZARDS = {
    open_cluster: {
      id: "open_cluster",
      tag: "GUIDED COSMIC TOUR \xB7 PART 1",
      title: "Welcome, Stellar Archeologist!",
      bodyHtml: 'I\u2019m <strong>Dr. Lyra</strong>. Today we are dating star clusters\u2014huge families of stars born at the exact same time!<br/><br/>Our first target is <strong>M45 (The Pleiades)</strong>, a young <span class="vocab-inline" data-vocab="open_cluster">Open Cluster</span> wrapped in glowing sapphire nebula dust. Tap or sweep across stars on the <strong>Coordinate Radar</strong> to plot them onto the <span class="vocab-inline" data-vocab="hr_diagram">H-R Diagram</span>.',
      fact: "Real-World Skill: Astronomers use space telescopes like Gaia to measure each star\u2019s color (temperature) and brightness (luminosity) before plotting an H-R Diagram.",
      ctaLabel: "START RADAR SCAN"
    },
    hr_turnoff: {
      id: "hr_turnoff",
      tag: "NEW CONCEPT \xB7 COSMIC CLOCK",
      title: "Find the Main-Sequence Turnoff Point!",
      bodyHtml: 'Great scan! Notice how the stars form a diagonal line called the <span class="vocab-inline" data-vocab="main_sequence">Main Sequence</span>, then bend up and right into Red Giants.<br/><br/>Big blue stars burn fuel fast like race cars, while cool red stars sip fuel slowly. The exact bend\u2014the <span class="vocab-inline" data-vocab="turnoff_point">Turnoff Point</span>\u2014tells us the cluster\u2019s age! Follow the gentle <strong>sapphire pulse</strong> on the H-R Diagram and tap that turnoff star.',
      fact: "Higher & bluer turnoff = Younger cluster (hundreds of millions of years). Lower & yellower turnoff = Ancient cluster (billions of years)!",
      ctaLabel: "FIND TURNOFF STAR"
    },
    isochrone_age: {
      id: "isochrone_age",
      tag: "NEW TOOL \xB7 ISOCHRONE CALIBRATION",
      title: "Clock the Exact Age!",
      bodyHtml: 'You locked onto the Turnoff Point! Now drag the <strong>Isochrone Age Clock</strong> slider below the H-R Diagram.<br/><br/>Watch the dashed <span class="vocab-inline" data-vocab="isochrone">Isochrone Curve</span> bend as you slide from 100 Million to 13 Billion Years. Align the curve\u2019s knee right through your turnoff star, then press <strong>LOCK CLUSTER AGE</strong>!',
      fact: "Real astrophysicists fit computer-modeled isochrone curves to star clusters to date the Milky Way itself.",
      ctaLabel: "CALIBRATE AGE"
    },
    globular_cluster: {
      id: "globular_cluster",
      tag: "NEW SYSTEM \xB7 ANCIENT STAR HIVES",
      title: "Entering a 12-Billion-Year Globular Hive!",
      bodyHtml: 'Whoa\u2014look at that golden glow! You\u2019ve reached your first <span class="vocab-inline" data-vocab="globular_cluster">Globular Cluster</span>.<br/><br/>Unlike loose Open Clusters that drift apart, Globular Clusters pack <strong>hundreds of thousands to millions of ancient stars</strong> into a dense sphere. Scan its stars, notice how low and golden its Turnoff Point sits, and unlock the <strong>Core Star-Exchange Simulator</strong>!',
      fact: "If Earth orbited a star near the core of M13 or Omega Centauri, thousands of nearby stars would make our night sky blaze as bright as daylight!",
      ctaLabel: "SCAN GLOBULAR HIVE"
    },
    star_exchange: {
      id: "star_exchange",
      tag: "NEW SIMULATOR \xB7 CORE DYNAMICS",
      title: "Dynamic Star-Exchange Encounters!",
      bodyHtml: 'Inside a crowded globular cluster core, stars pass so close that they perform wild gravitational dances called <span class="vocab-inline" data-vocab="star_exchange">Star-Exchange Encounters</span>!<br/><br/>Press <strong>Launch Intruder Star</strong> (or drag on the radar) to send a star toward the central binary pair. Switch between <strong>Dense Globular Core</strong> and <strong>Loose Open Cluster</strong> to compare why globular hives stay bound while open clusters disperse!',
      fact: 'Bonus: Close collisions in crowded globular cores can merge old stars into hot, bright "Blue Stragglers"!',
      ctaLabel: "RUN CORE SIMULATOR"
    }
  };
  var MILESTONES = [
    { id: "m1", title: "Stargazer", minRp: 0, description: "Beginning your journey as a Stellar Archeologist." },
    { id: "m2", title: "Cluster Scout", minRp: 220, description: "Dated your first Open Cluster using the H-R turnoff clock." },
    { id: "m3", title: "Isochrone Analyst", minRp: 550, description: "Mastered matching isochrone curves across open clusters." },
    { id: "m4", title: "Core Dynamicist", minRp: 950, description: "Unlocked ancient Globular Clusters & core star exchanges." },
    { id: "m5", title: "Master Archeologist", minRp: 1400, description: "Dated cosmic star hives from 115 Million to 13 Billion Years!" }
  ];
  function getMilestoneForRp(rp) {
    let current = MILESTONES[0];
    for (const m of MILESTONES) {
      if (rp >= m.minRp) current = m;
    }
    return current;
  }
  function formatAgeGyr(ageGyr) {
    if (ageGyr < 0.995) {
      const myr = Math.round(ageGyr * 1e3);
      return `${myr} Million Years`;
    }
    return `${ageGyr.toFixed(1)} Billion Years`;
  }
  function sliderToAgeGyr(sliderVal) {
    const t = Math.max(0, Math.min(1, sliderVal / 100));
    const minLog = Math.log10(0.1);
    const maxLog = Math.log10(13.5);
    return Math.pow(10, minLog + t * (maxLog - minLog));
  }
  function ageGyrToSlider(ageGyr) {
    const clamped = Math.max(0.1, Math.min(13.5, ageGyr));
    const minLog = Math.log10(0.1);
    const maxLog = Math.log10(13.5);
    return (Math.log10(clamped) - minLog) / (maxLog - minLog) * 100;
  }
  function tempToStarColor(tempK) {
    if (tempK >= 16e3) return "#7ec8ff";
    if (tempK >= 10500) return "#a8dbff";
    if (tempK >= 7800) return "#e4f1ff";
    if (tempK >= 6200) return "#fff5d6";
    if (tempK >= 5100) return "#ffd784";
    if (tempK >= 4e3) return "#ffab5c";
    return "#ff7552";
  }
  function tempToSpectral(tempK) {
    if (tempK >= 22e3) return "O";
    if (tempK >= 10500) return "B";
    if (tempK >= 7500) return "A";
    if (tempK >= 6e3) return "F";
    if (tempK >= 5200) return "G";
    if (tempK >= 3800) return "K";
    return "M";
  }
  function getTurnoffForAge(ageGyr) {
    const logA = Math.log10(Math.max(0.08, Math.min(14, ageGyr)));
    const lum = Math.pow(10, 1.41 - 1.19 * logA);
    const frac = (logA - Math.log10(0.1)) / (Math.log10(13.5) - Math.log10(0.1));
    const tempK = 5450 + 9600 * Math.pow(1 - Math.max(0, Math.min(1, frac)), 2.35);
    return { tempK, lum: Math.max(0.9, Math.min(1500, lum)) };
  }
  function getIsochronePoints(ageGyr) {
    const pts = [];
    const to = getTurnoffForAge(ageGyr);
    const msSteps = 18;
    const minT = 3300;
    for (let i = 0; i <= msSteps; i++) {
      const f = i / msSteps;
      const tempK = minT + (to.tempK - minT) * f;
      const baseLum = Math.pow(tempK / 5778, 5.1);
      const blend = Math.pow(f, 3);
      const lum = baseLum * (1 - blend) + to.lum * blend;
      pts.push({ tempK, lum: Math.max(0.04, lum) });
    }
    const rgbSteps = 12;
    const peakLum = ageGyr > 2 ? 460 : 950;
    const rgbEndTemp = 3750;
    for (let i = 1; i <= rgbSteps; i++) {
      const f = i / rgbSteps;
      const subgiantT = Math.min(to.tempK, 5050);
      const tempK = f < 0.45 ? to.tempK + (subgiantT - to.tempK) * (f / 0.45) : subgiantT + (rgbEndTemp - subgiantT) * ((f - 0.45) / 0.55);
      const lum = f < 0.45 ? to.lum * (1 + 0.35 * (f / 0.45)) : to.lum * 1.35 * Math.pow(peakLum / Math.max(1, to.lum * 1.35), (f - 0.45) / 0.55);
      pts.push({ tempK: Math.max(3450, tempK), lum: Math.min(2800, lum) });
    }
    return pts;
  }
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function generateClusterStars(cluster) {
    const rand = mulberry32(cluster.seed);
    const stars = [];
    const isGlobular = cluster.type === "globular";
    const to = { tempK: cluster.turnoffTempK, lum: cluster.turnoffLum };
    const placeCoord = (preferCore = false) => {
      const angle = rand() * Math.PI * 2;
      const u = rand();
      const radius = isGlobular ? preferCore ? 0.08 + u * 0.34 : 0.1 + Math.pow(u, 1.55) * 0.76 : preferCore ? 0.12 + u * 0.48 : 0.14 + Math.sqrt(u) * 0.72;
      return {
        rx: Math.cos(angle) * radius,
        ry: Math.sin(angle) * radius
      };
    };
    const toPos = placeCoord(true);
    stars.push({
      id: `${cluster.id}_turnoff`,
      label: `${cluster.name.split(" ")[0]}-TO`,
      rx: toPos.rx,
      ry: toPos.ry,
      tempK: to.tempK,
      lum: to.lum,
      size: isGlobular ? 5.2 : 6.4,
      spectral: tempToSpectral(to.tempK),
      role: "turnoff",
      plotted: false
    });
    const msCount = 11;
    for (let i = 0; i < msCount; i++) {
      const frac = 0.08 + i / (msCount - 1) * 0.84;
      const tempK = 3450 + (to.tempK - 3450) * frac + (rand() - 0.5) * 260;
      const clampedT = Math.max(3300, Math.min(to.tempK - 220, tempK));
      const baseLum = Math.pow(clampedT / 5778, 5.1);
      const blend = Math.pow(frac, 3);
      const lum = (baseLum * (1 - blend) + to.lum * blend) * (0.82 + rand() * 0.36);
      const pos = placeCoord(false);
      stars.push({
        id: `${cluster.id}_ms_${i}`,
        label: `S-${10 + i}`,
        rx: pos.rx,
        ry: pos.ry,
        tempK: clampedT,
        lum: Math.max(0.05, lum),
        size: 3.4 + frac * 2.4,
        spectral: tempToSpectral(clampedT),
        role: "main_sequence",
        plotted: false
      });
    }
    const rgbCount = isGlobular ? 6 : 4;
    for (let i = 0; i < rgbCount; i++) {
      const f = 0.2 + i / Math.max(1, rgbCount - 1) * 0.78;
      const tempK = Math.max(3550, Math.min(to.tempK - 550, 5050 - f * 1250 + (rand() - 0.5) * 240));
      const peakLum = isGlobular ? 460 : 950;
      const lum = to.lum * Math.pow(peakLum / Math.max(1, to.lum), f) * (0.85 + rand() * 0.3);
      const pos = placeCoord(true);
      stars.push({
        id: `${cluster.id}_rgb_${i}`,
        label: `RG-${i + 1}`,
        rx: pos.rx,
        ry: pos.ry,
        tempK,
        lum: Math.min(2600, lum),
        size: 5 + f * 2.2,
        spectral: tempToSpectral(tempK),
        role: "red_giant",
        plotted: false
      });
    }
    if (isGlobular && cluster.ageGyr >= 12) {
      for (let i = 0; i < 2; i++) {
        const pos = placeCoord(true);
        const tempK = 8200 + rand() * 2400;
        const lum = 18 + rand() * 26;
        stars.push({
          id: `${cluster.id}_bs_${i}`,
          label: `BS-${i + 1}`,
          rx: pos.rx,
          ry: pos.ry,
          tempK,
          lum,
          size: 4.8,
          spectral: tempToSpectral(tempK),
          role: "blue_straggler",
          plotted: false
        });
      }
    }
    return stars;
  }

  // src/hrCanvas.ts
  var HRCanvas = class {
    canvas;
    ctx;
    callbacks;
    width = 380;
    height = 300;
    dpr = 1;
    stars = [];
    hoveredStarId = null;
    selectedTurnoffId = null;
    phase = "scan";
    showSapphireHint = true;
    estimatedAgeGyr = 0.15;
    time = 0;
    // Axis bounds (authentic H-R diagram: hot left -> cool right, dim bottom -> bright top)
    minTempLog = Math.log10(3e3);
    maxTempLog = Math.log10(22e3);
    minLumLog = Math.log10(0.03);
    maxLumLog = Math.log10(3200);
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable for H-R canvas");
      this.ctx = ctx;
      this.callbacks = callbacks;
      this.bindEvents();
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = rect.width;
      this.height = rect.height;
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
    }
    setState(params) {
      this.stars = params.stars;
      this.phase = params.phase;
      this.selectedTurnoffId = params.selectedTurnoffId;
      this.showSapphireHint = params.showSapphireHint;
      this.estimatedAgeGyr = params.estimatedAgeGyr;
    }
    setHoveredStarId(id) {
      this.hoveredStarId = id;
    }
    getPlotBox() {
      const padLeft = 48;
      const padRight = 18;
      const padTop = 24;
      const padBottom = 38;
      return {
        x: padLeft,
        y: padTop,
        w: Math.max(80, this.width - padLeft - padRight),
        h: Math.max(80, this.height - padTop - padBottom)
      };
    }
    starToPixel(tempK, lum) {
      const box = this.getPlotBox();
      const tLog = Math.log10(Math.max(3e3, Math.min(22e3, tempK)));
      const lLog = Math.log10(Math.max(0.03, Math.min(3200, lum)));
      const nx = (this.maxTempLog - tLog) / (this.maxTempLog - this.minTempLog);
      const ny = (this.maxLumLog - lLog) / (this.maxLumLog - this.minLumLog);
      return {
        x: box.x + nx * box.w,
        y: box.y + ny * box.h
      };
    }
    findNearestPlottedStar(px, py, maxDist = 26) {
      let best = null;
      let bestD2 = maxDist * maxDist;
      for (const s of this.stars) {
        if (!s.plotted) continue;
        const pos = this.starToPixel(s.tempK, s.lum);
        const dx = pos.x - px;
        const dy = pos.y - py;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestD2) {
          bestD2 = d2;
          best = s;
        }
      }
      return best;
    }
    bindEvents() {
      this.canvas.addEventListener("pointerdown", (e) => {
        const rect = this.canvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        const hit = this.findNearestPlottedStar(px, py, 30);
        if (hit) {
          this.hoveredStarId = hit.id;
          this.callbacks.onHoverStar(hit);
          this.callbacks.onSelectStar(hit);
        }
      });
      this.canvas.addEventListener("pointermove", (e) => {
        const rect = this.canvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        const hit = this.findNearestPlottedStar(px, py, 24);
        const nextId = hit ? hit.id : null;
        if (nextId !== this.hoveredStarId) {
          this.hoveredStarId = nextId;
          this.callbacks.onHoverStar(hit);
        }
      });
      this.canvas.addEventListener("pointerleave", () => {
        this.hoveredStarId = null;
        this.callbacks.onHoverStar(null);
      });
    }
    update(dt) {
      this.time += dt;
    }
    render() {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      ctx.clearRect(0, 0, this.width, this.height);
      const box = this.getPlotBox();
      const bgGrad = ctx.createLinearGradient(box.x, box.y, box.x + box.w, box.y + box.h);
      bgGrad.addColorStop(0, "rgba(18, 38, 72, 0.55)");
      bgGrad.addColorStop(0.55, "rgba(10, 18, 36, 0.72)");
      bgGrad.addColorStop(1, "rgba(34, 18, 14, 0.55)");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(box.x, box.y, box.w, box.h);
      ctx.strokeStyle = "rgba(155, 195, 255, 0.12)";
      ctx.lineWidth = 1;
      const tempTicks = [2e4, 12e3, 8e3, 5800, 4e3];
      ctx.font = "700 10px SpaceMono, monospace";
      ctx.fillStyle = "rgba(175, 205, 240, 0.78)";
      ctx.textAlign = "center";
      for (const tk of tempTicks) {
        const p = this.starToPixel(tk, 1);
        ctx.beginPath();
        ctx.moveTo(p.x, box.y);
        ctx.lineTo(p.x, box.y + box.h);
        ctx.stroke();
        ctx.fillText(`${Math.round(tk / 1e3)}kK`, p.x, box.y + box.h + 14);
      }
      const lumTicks = [0.1, 1, 10, 100, 1e3];
      ctx.textAlign = "right";
      for (const lk of lumTicks) {
        const p = this.starToPixel(5800, lk);
        ctx.beginPath();
        ctx.moveTo(box.x, p.y);
        ctx.lineTo(box.x + box.w, p.y);
        ctx.stroke();
        ctx.fillText(lk >= 1 ? `${lk}` : `${lk}`, box.x - 6, p.y + 3);
      }
      const specGrad = ctx.createLinearGradient(box.x, 0, box.x + box.w, 0);
      specGrad.addColorStop(0, "#6ec5ff");
      specGrad.addColorStop(0.32, "#e2f0ff");
      specGrad.addColorStop(0.58, "#fff1bd");
      specGrad.addColorStop(0.8, "#ffae5c");
      specGrad.addColorStop(1, "#ff684a");
      ctx.fillStyle = specGrad;
      ctx.fillRect(box.x, box.y + box.h - 3, box.w, 3);
      ctx.fillStyle = "rgba(195, 222, 255, 0.85)";
      ctx.font = "700 10px ChakraPetch, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("\u2190 HOTTER (BLUE)   TEMPERATURE   COOLER (RED) \u2192", box.x + box.w * 0.5, box.y + box.h + 30);
      ctx.save();
      ctx.translate(14, box.y + box.h * 0.5);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText("BRIGHTNESS (L\u2609)", 0, 0);
      ctx.restore();
      ctx.font = "700 11px ChakraPetch, sans-serif";
      ctx.fillStyle = "rgba(140, 200, 255, 0.28)";
      ctx.textAlign = "left";
      const msLbl = this.starToPixel(9500, 12);
      ctx.fillText("MAIN SEQUENCE", msLbl.x - 24, msLbl.y + 28);
      ctx.fillStyle = "rgba(255, 175, 110, 0.34)";
      const rgLbl = this.starToPixel(4600, 520);
      ctx.fillText("RED GIANTS", rgLbl.x - 16, rgLbl.y - 8);
      if (this.phase === "calibrate" || this.phase === "dated") {
        const pts = getIsochronePoints(this.estimatedAgeGyr);
        ctx.save();
        ctx.strokeStyle = this.phase === "dated" ? "#52e3a4" : "#63d8ff";
        ctx.lineWidth = 2.4;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        for (let i = 0; i < pts.length; i++) {
          const p = this.starToPixel(pts[i].tempK, pts[i].lum);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        const knee = getTurnoffForAge(this.estimatedAgeGyr);
        const kp = this.starToPixel(knee.tempK, knee.lum);
        ctx.strokeStyle = this.phase === "dated" ? "#52e3a4" : "#63d8ff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(kp.x, kp.y, 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.strokeStyle = "rgba(130, 185, 255, 0.35)";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(box.x, box.y, box.w, box.h);
      let plottedCount = 0;
      for (const star of this.stars) {
        if (!star.plotted) continue;
        plottedCount++;
        const p = this.starToPixel(star.tempK, star.lum);
        const color = tempToStarColor(star.tempK);
        const isHovered = star.id === this.hoveredStarId;
        const isTurnoffSelected = star.id === this.selectedTurnoffId;
        const isTrueTurnoff = star.role === "turnoff";
        if (isTrueTurnoff && this.showSapphireHint && this.phase === "turnoff") {
          const pulse = this.time * 1.15 % 1;
          const ringR = 9 + pulse * 20;
          ctx.save();
          ctx.strokeStyle = `rgba(79, 195, 255, ${(1 - pulse) * 0.9})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(p.x, p.y, ringR, 0, Math.PI * 2);
          ctx.stroke();
          const sapHalo = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, 22);
          sapHalo.addColorStop(0, "rgba(79, 195, 255, 0.45)");
          sapHalo.addColorStop(1, "rgba(79, 195, 255, 0)");
          ctx.fillStyle = sapHalo;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 22, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#8ee2ff";
          ctx.font = "700 10px SpaceMono, monospace";
          ctx.textAlign = "left";
          ctx.fillText("TURNOFF?", p.x + 14, p.y - 8);
          ctx.restore();
        }
        const glowR = isHovered || isTurnoffSelected ? 14 : 9.5;
        const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, glowR);
        g.addColorStop(0, color);
        g.addColorStop(0.5, `${color}66`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, glowR, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(p.x, p.y, isHovered || isTurnoffSelected ? 4.2 : 3.2, 0, Math.PI * 2);
        ctx.fill();
        if (isTurnoffSelected) {
          ctx.strokeStyle = "#52e3a4";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 10, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = "#52e3a4";
          ctx.font = "700 10px SpaceMono, monospace";
          ctx.textAlign = "left";
          ctx.fillText("TURNOFF LOCKED", p.x + 13, p.y + 4);
        }
        if (star.role === "blue_straggler" && (isHovered || this.phase === "dated")) {
          ctx.fillStyle = "#7cd8ff";
          ctx.font = "700 10px SpaceMono, monospace";
          ctx.textAlign = "left";
          ctx.fillText("Blue Straggler", p.x + 10, p.y - 6);
        }
      }
      if (plottedCount === 0) {
        ctx.fillStyle = "rgba(180, 215, 255, 0.72)";
        ctx.font = "700 13px ChakraPetch, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("Scan stars on the Radar to plot them here!", box.x + box.w * 0.5, box.y + box.h * 0.5);
      }
      ctx.restore();
    }
  };

  // src/radarCanvas.ts
  var RadarCanvas = class {
    canvas;
    ctx;
    callbacks;
    width = 400;
    height = 400;
    dpr = 1;
    bgSapphire = new Image();
    bgGlobular = new Image();
    bgSapphireReady = false;
    bgGlobularReady = false;
    cluster = null;
    stars = [];
    ambientStars = [];
    hoveredStarId = null;
    selectedStarId = null;
    mode = "radar";
    sweepAngle = 0;
    time = 0;
    isPointerDown = false;
    shockwaves = [];
    // N-Body Star-Exchange Simulator State
    simPreset = "globular";
    simBodies = [];
    simNextId = 1;
    simCooldown = 0;
    dragStart = null;
    dragCurrent = null;
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable for radar canvas");
      this.ctx = ctx;
      this.callbacks = callbacks;
      this.bgSapphire.onload = () => {
        this.bgSapphireReady = true;
      };
      this.bgSapphire.src = "assets/backgrounds/deep_space_sapphire.png";
      this.bgGlobular.onload = () => {
        this.bgGlobularReady = true;
      };
      this.bgGlobular.src = "assets/backgrounds/deep_space_globular.png";
      this.bindEvents();
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = rect.width;
      this.height = rect.height;
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
    }
    setCluster(cluster, stars) {
      this.cluster = cluster;
      this.stars = stars;
      this.hoveredStarId = null;
      this.selectedStarId = null;
      this.shockwaves = [];
      this.generateAmbientField(cluster);
      if (this.mode === "sim") {
        this.resetSim(cluster.type === "globular" ? "globular" : "open");
      }
    }
    setMode(mode) {
      this.mode = mode;
      if (mode === "sim" && this.simBodies.length === 0) {
        const preset = this.cluster?.type === "open" ? "open" : "globular";
        this.resetSim(preset);
      }
    }
    setHoveredStarId(id) {
      this.hoveredStarId = id;
    }
    setSelectedStarId(id) {
      this.selectedStarId = id;
    }
    getSimPreset() {
      return this.simPreset;
    }
    resetSim(preset) {
      this.simPreset = preset;
      this.simBodies = [];
      this.simNextId = 1;
      this.simCooldown = 0;
      this.shockwaves = [];
      if (preset === "globular") {
        this.simBodies.push(
          {
            id: this.simNextId++,
            x: -0.11,
            y: 0,
            vx: 0,
            vy: 0.48,
            mass: 1.5,
            radius: 7.5,
            color: "#ffd670",
            tag: "binaryA",
            trail: []
          },
          {
            id: this.simNextId++,
            x: 0.11,
            y: 0,
            vx: 0,
            vy: -0.48,
            mass: 1.5,
            radius: 7.5,
            color: "#ff9d52",
            tag: "binaryB",
            trail: []
          }
        );
        const coreCount = 14;
        for (let i = 0; i < coreCount; i++) {
          const ang = i / coreCount * Math.PI * 2 + i % 2 * 0.25;
          const r = 0.28 + i % 5 * 0.11;
          const speed = Math.sqrt(0.32 / Math.max(0.18, r));
          this.simBodies.push({
            id: this.simNextId++,
            x: Math.cos(ang) * r,
            y: Math.sin(ang) * r,
            vx: -Math.sin(ang) * speed,
            vy: Math.cos(ang) * speed,
            mass: 0.45,
            radius: 4.2 + i % 3 * 0.9,
            color: i % 4 === 0 ? "#ffe8a8" : "#ffc25c",
            tag: "core",
            trail: []
          });
        }
      } else {
        const count = 14;
        for (let i = 0; i < count; i++) {
          const ang = i / count * Math.PI * 2 + 0.18;
          const r = 0.12 + i % 4 * 0.12;
          const outward = 0.18 + i % 3 * 0.06;
          this.simBodies.push({
            id: this.simNextId++,
            x: Math.cos(ang) * r,
            y: Math.sin(ang) * r,
            vx: Math.cos(ang) * outward - Math.sin(ang) * 0.08,
            vy: Math.sin(ang) * outward + Math.cos(ang) * 0.08,
            mass: 0.35,
            radius: 4.8 + i % 3 * 1.1,
            color: i % 3 === 0 ? "#7cd4ff" : "#d2ecff",
            tag: "core",
            trail: []
          });
        }
      }
    }
    launchIntruder(fromNormX, fromNormY, vx, vy) {
      const startX = fromNormX ?? -0.82;
      const startY = fromNormY ?? -0.22;
      const velX = vx ?? 0.68;
      const velY = vy ?? 0.16;
      if (this.simBodies.length > 26) {
        const idx = this.simBodies.findIndex((b) => b.tag === "intruder");
        if (idx >= 0) this.simBodies.splice(idx, 1);
      }
      this.simBodies.push({
        id: this.simNextId++,
        x: startX,
        y: startY,
        vx: velX,
        vy: velY,
        mass: 1.75,
        radius: 7.2,
        color: "#63d8ff",
        tag: "intruder",
        trail: []
      });
      this.addShockwave(startX, startY, "#63d8ff", 0.2);
    }
    addShockwave(nx, ny, color, maxRadius = 0.35) {
      this.shockwaves.push({
        x: nx,
        y: ny,
        radius: 0.02,
        maxRadius,
        alpha: 0.9,
        color
      });
    }
    generateAmbientField(cluster) {
      this.ambientStars = [];
      const isGlob = cluster.type === "globular";
      const count = isGlob ? 260 : 95;
      let s = cluster.seed * 7919;
      const rand = () => {
        s = s * 1664525 + 1013904223 >>> 0;
        return s / 4294967296;
      };
      for (let i = 0; i < count; i++) {
        const ang = rand() * Math.PI * 2;
        const u = rand();
        const r = isGlob ? Math.pow(u, 2.2) * 0.92 : Math.sqrt(u) * 0.96;
        this.ambientStars.push({
          rx: Math.cos(ang) * r,
          ry: Math.sin(ang) * r,
          size: isGlob ? 0.7 + rand() * 1.9 : 0.6 + rand() * 1.6,
          alpha: 0.2 + rand() * 0.65,
          twinklePhase: rand() * Math.PI * 2,
          color: isGlob ? rand() > 0.2 ? "#ffd98a" : "#fff4d4" : rand() > 0.3 ? "#8cd8ff" : "#e6f5ff"
        });
      }
    }
    getRadarGeometry() {
      const cx = this.width * 0.5;
      const cy = this.mode === "sim" ? this.height * 0.45 : this.height * 0.5;
      const pad = this.mode === "sim" ? 42 : 24;
      const radius = Math.max(60, Math.min(this.width, this.height) * 0.47 - pad * 0.35);
      return { cx, cy, radius };
    }
    clientToNorm(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const { cx, cy, radius } = this.getRadarGeometry();
      return {
        nx: (x - cx) / radius,
        ny: (y - cy) / radius
      };
    }
    findNearestStar(nx, ny, maxDistNorm = 0.14) {
      let best = null;
      let bestD2 = maxDistNorm * maxDistNorm;
      for (const s of this.stars) {
        const dx = s.rx - nx;
        const dy = s.ry - ny;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestD2) {
          bestD2 = d2;
          best = s;
        }
      }
      return best;
    }
    bindEvents() {
      this.canvas.addEventListener("pointerdown", (e) => {
        this.isPointerDown = true;
        const { nx, ny } = this.clientToNorm(e.clientX, e.clientY);
        if (this.mode === "sim") {
          this.dragStart = { x: nx, y: ny };
          this.dragCurrent = { x: nx, y: ny };
          return;
        }
        const hit = this.findNearestStar(nx, ny, 0.16);
        if (hit) {
          this.hoveredStarId = hit.id;
          this.callbacks.onHoverStar(hit);
          if (!hit.plotted) {
            this.addShockwave(hit.rx, hit.ry, tempToStarColor(hit.tempK), 0.22);
            this.callbacks.onPlotStar(hit);
          }
        }
      });
      this.canvas.addEventListener("pointermove", (e) => {
        const { nx, ny } = this.clientToNorm(e.clientX, e.clientY);
        if (this.mode === "sim") {
          if (this.isPointerDown && this.dragStart) {
            this.dragCurrent = { x: nx, y: ny };
          }
          return;
        }
        const hit = this.findNearestStar(nx, ny, 0.14);
        const nextId = hit ? hit.id : null;
        if (nextId !== this.hoveredStarId) {
          this.hoveredStarId = nextId;
          this.callbacks.onHoverStar(hit);
        }
        if (this.isPointerDown && hit && !hit.plotted) {
          this.addShockwave(hit.rx, hit.ry, tempToStarColor(hit.tempK), 0.2);
          this.callbacks.onPlotStar(hit);
        }
      });
      const endPointer = () => {
        if (this.mode === "sim" && this.isPointerDown && this.dragStart && this.dragCurrent) {
          const dx = this.dragCurrent.x - this.dragStart.x;
          const dy = this.dragCurrent.y - this.dragStart.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.05) {
            this.launchIntruder(this.dragStart.x, this.dragStart.y, dx * 1.4, dy * 1.4);
          } else {
            const mag = Math.max(0.1, Math.hypot(this.dragStart.x, this.dragStart.y));
            this.launchIntruder(
              this.dragStart.x,
              this.dragStart.y,
              -this.dragStart.x / mag * 0.65,
              -this.dragStart.y / mag * 0.65
            );
          }
        }
        this.isPointerDown = false;
        this.dragStart = null;
        this.dragCurrent = null;
      };
      window.addEventListener("pointerup", endPointer);
      this.canvas.addEventListener("pointerleave", () => {
        if (!this.isPointerDown) {
          this.hoveredStarId = null;
          this.callbacks.onHoverStar(null);
        }
      });
    }
    update(dt) {
      this.time += dt;
      this.sweepAngle = (this.sweepAngle + dt * 0.72) % (Math.PI * 2);
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.radius += dt * 0.65;
        sw.alpha = Math.max(0, 1 - sw.radius / sw.maxRadius);
        if (sw.radius >= sw.maxRadius) {
          this.shockwaves.splice(i, 1);
        }
      }
      if (this.mode === "sim") {
        this.stepNBody(dt);
      }
    }
    stepNBody(dt) {
      const substeps = 4;
      const h = Math.min(dt, 0.05) / substeps;
      const isGlob = this.simPreset === "globular";
      const G = isGlob ? 0.095 : 8e-3;
      const centralPull = isGlob ? 0.28 : 0;
      const softening = 55e-4;
      if (this.simCooldown > 0) this.simCooldown -= dt;
      for (let step = 0; step < substeps; step++) {
        const n = this.simBodies.length;
        for (let i = 0; i < n; i++) {
          const a = this.simBodies[i];
          let ax = -a.x * centralPull;
          let ay = -a.y * centralPull;
          for (let j = 0; j < n; j++) {
            if (i === j) continue;
            const b = this.simBodies[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist2 = dx * dx + dy * dy + softening;
            const invD = 1 / Math.sqrt(dist2);
            const f = G * b.mass / dist2;
            ax += dx * invD * f;
            ay += dy * invD * f;
            if (isGlob && this.simCooldown <= 0 && a.tag === "intruder" && (b.tag === "binaryA" || b.tag === "binaryB") && dist2 < 0.015) {
              this.simCooldown = 2.4;
              b.vx += (a.vx - b.vx) * 0.55;
              b.vy += (a.vy - b.vy) * 0.55;
              a.vx *= 0.48;
              a.vy *= 0.48;
              a.tag = "binaryB";
              b.tag = "core";
              this.addShockwave((a.x + b.x) * 0.5, (a.y + b.y) * 0.5, "#ffbe4d", 0.42);
              this.callbacks.onSimEvent("BINARY SWAP! Slingshot keeps core bound!", true);
            }
          }
          a.vx += ax * h;
          a.vy += ay * h;
        }
        for (const b of this.simBodies) {
          b.x += b.vx * h;
          b.y += b.vy * h;
          const r = Math.hypot(b.x, b.y);
          if (isGlob && r > 1.15) {
            const pull = (r - 1.15) * 0.8;
            b.vx -= b.x / r * pull * h * 10;
            b.vy -= b.y / r * pull * h * 10;
          }
        }
      }
      for (const b of this.simBodies) {
        b.trail.push({ x: b.x, y: b.y });
        const maxTrail = b.tag === "core" ? 18 : 42;
        if (b.trail.length > maxTrail) b.trail.shift();
      }
      if (!isGlob && this.simCooldown <= 0) {
        const escaped = this.simBodies.filter((b) => Math.hypot(b.x, b.y) > 0.72).length;
        if (escaped >= 5) {
          this.simCooldown = 4;
          this.callbacks.onSimEvent("Open Cluster Dispersing! Weak gravity lets siblings drift away.", false);
        }
      }
    }
    render() {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      ctx.clearRect(0, 0, this.width, this.height);
      const isGlob = this.mode === "sim" ? this.simPreset === "globular" : this.cluster?.type === "globular";
      const bgImg = isGlob ? this.bgGlobular : this.bgSapphire;
      const bgReady = isGlob ? this.bgGlobularReady : this.bgSapphireReady;
      if (bgReady) {
        const scale = Math.max(this.width / bgImg.width, this.height / bgImg.height);
        const dw = bgImg.width * scale;
        const dh = bgImg.height * scale;
        ctx.globalAlpha = 0.72;
        ctx.drawImage(bgImg, (this.width - dw) * 0.5, (this.height - dh) * 0.5, dw, dh);
        ctx.globalAlpha = 1;
      } else {
        ctx.fillStyle = isGlob ? "#0c0905" : "#050c1b";
        ctx.fillRect(0, 0, this.width, this.height);
      }
      const { cx, cy, radius } = this.getRadarGeometry();
      const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, radius * 0.95);
      if (isGlob) {
        aura.addColorStop(0, "rgba(255, 212, 118, 0.34)");
        aura.addColorStop(0.35, "rgba(255, 168, 66, 0.14)");
        aura.addColorStop(1, "rgba(0, 0, 0, 0)");
      } else {
        aura.addColorStop(0, "rgba(92, 198, 255, 0.22)");
        aura.addColorStop(0.45, "rgba(42, 118, 224, 0.1)");
        aura.addColorStop(1, "rgba(0, 0, 0, 0)");
      }
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.98, 0, Math.PI * 2);
      ctx.fill();
      const gridColor = isGlob ? "rgba(255, 200, 105, 0.22)" : "rgba(95, 195, 255, 0.24)";
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;
      for (const frac of [0.33, 0.66, 1]) {
        ctx.beginPath();
        ctx.arc(cx, cy, radius * frac, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx - radius, cy);
      ctx.lineTo(cx + radius, cy);
      ctx.moveTo(cx, cy - radius);
      ctx.lineTo(cx, cy + radius);
      ctx.stroke();
      ctx.fillStyle = isGlob ? "rgba(255, 215, 145, 0.65)" : "rgba(145, 212, 255, 0.65)";
      ctx.font = "700 10px SpaceMono, monospace";
      ctx.textAlign = "left";
      ctx.fillText(isGlob ? "10 ly" : "5 ly", cx + radius * 0.34, cy - 4);
      ctx.fillText(isGlob ? "25 ly" : "15 ly", cx + radius * 0.67, cy - 4);
      for (const st of this.ambientStars) {
        const x = cx + st.rx * radius;
        const y = cy + st.ry * radius;
        const twinkle = 0.72 + 0.28 * Math.sin(this.time * 2.2 + st.twinklePhase);
        ctx.globalAlpha = st.alpha * twinkle;
        ctx.fillStyle = st.color;
        ctx.beginPath();
        ctx.arc(x, y, st.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (this.mode === "radar") {
        this.renderRadarScan(ctx, cx, cy, radius, isGlob);
      } else {
        this.renderNBodySim(ctx, cx, cy, radius);
      }
      for (const sw of this.shockwaves) {
        ctx.save();
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = sw.alpha;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx + sw.x * radius, cy + sw.y * radius, sw.radius * radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }
    renderRadarScan(ctx, cx, cy, radius, isGlob) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(this.sweepAngle);
      const sweepGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, radius);
      sweepGrad.addColorStop(0, isGlob ? "rgba(255, 198, 92, 0.22)" : "rgba(84, 206, 255, 0.24)");
      sweepGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = sweepGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, -0.45, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = isGlob ? "rgba(255, 215, 128, 0.65)" : "rgba(110, 220, 255, 0.72)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(radius, 0);
      ctx.stroke();
      ctx.restore();
      for (const star of this.stars) {
        const x = cx + star.rx * radius;
        const y = cy + star.ry * radius;
        const color = tempToStarColor(star.tempK);
        const isHovered = star.id === this.hoveredStarId;
        const isSelected = star.id === this.selectedStarId;
        const haloR = star.size * (star.plotted ? 3.2 : 2.6);
        const halo = ctx.createRadialGradient(x, y, 0.5, x, y, haloR);
        halo.addColorStop(0, color);
        halo.addColorStop(0.45, star.plotted ? `${color}88` : `${color}44`);
        halo.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(x, y, haloR, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(x, y, Math.max(2.2, star.size * 0.55), 0, Math.PI * 2);
        ctx.fill();
        if (!star.plotted) {
          const pulse = 0.5 + 0.5 * Math.sin(this.time * 3.5 + star.rx * 8);
          ctx.strokeStyle = isGlob ? `rgba(255, 210, 110, ${0.3 + pulse * 0.45})` : `rgba(100, 215, 255, ${0.35 + pulse * 0.45})`;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.arc(x, y, star.size + 4 + pulse * 3, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.strokeStyle = "rgba(130, 240, 195, 0.75)";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(x, y, star.size + 3.5, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (isHovered || isSelected) {
          ctx.strokeStyle = isSelected ? "#52e3a4" : "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(x, y, star.size + 9, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = "#ffffff";
          ctx.font = "700 11px SpaceMono, monospace";
          ctx.textAlign = "left";
          ctx.fillText(`${star.label} (${Math.round(star.tempK)}K)`, x + star.size + 12, y + 4);
        }
      }
    }
    renderNBodySim(ctx, cx, cy, radius) {
      for (const b of this.simBodies) {
        if (b.trail.length < 2) continue;
        ctx.save();
        ctx.strokeStyle = b.color;
        ctx.lineWidth = b.tag === "core" ? 1.2 : 2.2;
        ctx.globalAlpha = b.tag === "core" ? 0.35 : 0.7;
        ctx.beginPath();
        for (let i = 0; i < b.trail.length; i++) {
          const px = cx + b.trail[i].x * radius;
          const py = cy + b.trail[i].y * radius;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      }
      for (const b of this.simBodies) {
        const px = cx + b.x * radius;
        const py = cy + b.y * radius;
        const glow = ctx.createRadialGradient(px, py, 1, px, py, b.radius * 3.2);
        glow.addColorStop(0, b.color);
        glow.addColorStop(0.45, `${b.color}66`);
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(px, py, b.radius * 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(px, py, b.radius * 0.55, 0, Math.PI * 2);
        ctx.fill();
        if (b.tag === "binaryA" || b.tag === "binaryB" || b.tag === "intruder") {
          ctx.strokeStyle = b.color;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(px, py, b.radius + 4, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      if (this.dragStart && this.dragCurrent) {
        const x1 = cx + this.dragStart.x * radius;
        const y1 = cy + this.dragStart.y * radius;
        const x2 = cx + this.dragCurrent.x * radius;
        const y2 = cy + this.dragCurrent.y * radius;
        ctx.strokeStyle = "#63d8ff";
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    researchPoints: 0,
    datedClusterIds: [],
    bestAccuracyByCluster: {},
    seenWizards: [],
    simExchangesWitnessed: 0,
    currentClusterId: CLUSTERS[0].id
  };
  var SAVE_KEY = "star_hive_save_v1";
  var REQUIRED_PLOT_FRACTION = 0.55;
  var StarHiveApp = class {
    audio = createAudio({ bgmVolume: 0.36, sfxVolume: 0.72, muteStorageKey: "star_hive_muted" });
    audioLoaded = false;
    audioUnlocked = false;
    save = structuredClone(DEFAULT_SAVE);
    screen = "title";
    paused = false;
    currentCluster = CLUSTERS[0];
    stars = [];
    phase = "scan";
    leftMode = "radar";
    selectedTurnoffId = null;
    showSapphireHint = true;
    estimatedAgeGyr = 0.15;
    radarCanvas;
    hrCanvas;
    titleBgCanvas;
    titleBgCtx;
    titleStars = [];
    rafId = 0;
    lastTs = 0;
    toastTimer = 0;
    bgTime = 0;
    // DOM Elements
    appEl;
    titleScreenEl;
    gameShellEl;
    clusterSelectEl;
    typeBadgeEl;
    hudScoreEl;
    hudRankEl;
    hudDatedEl;
    btnMuteEl;
    objStepEl;
    objMsgEl;
    btnAutosweepEl;
    btnToggleSimEl;
    radarPanelTitleEl;
    radarCoordsEl;
    tabRadarEl;
    tabSimEl;
    radarOverlayHudEl;
    scanProgressEl;
    simControlsEl;
    simPresetGlobEl;
    simPresetOpenEl;
    simEventBadgeEl;
    hrStarReadoutEl;
    btnPulseHintEl;
    ageSliderEl;
    ageReadoutEl;
    btnLockAgeEl;
    // Modals
    wizardModalEl;
    wizardTagEl;
    wizardTitleEl;
    wizardBodyEl;
    wizardFactEl;
    btnWizardOkEl;
    resultModalEl;
    resultTitleEl;
    resultEstEl;
    resultActualEl;
    resultAccEl;
    resultRpEl;
    resultTakeawayEl;
    resultMilestoneEl;
    btnResultSimEl;
    btnResultNextEl;
    glossaryModalEl;
    glossaryListEl;
    vocabPopoverEl;
    vocabPopTermEl;
    vocabPopDefEl;
    vocabPopAnalogyEl;
    toastEl;
    async init() {
      this.cacheDom();
      this.buildTitleStarfield();
      this.populateClusterSelect();
      this.populateGlossary();
      this.radarCanvas = new RadarCanvas(
        document.getElementById("radar-canvas"),
        {
          onPlotStar: (star) => this.handlePlotStar(star),
          onHoverStar: (star) => this.handleHoverStar(star, "radar"),
          onSimEvent: (label, isExchange) => this.handleSimEvent(label, isExchange)
        }
      );
      this.hrCanvas = new HRCanvas(
        document.getElementById("hr-canvas"),
        {
          onSelectStar: (star) => this.handleHRSelectStar(star),
          onHoverStar: (star) => this.handleHoverStar(star, "hr")
        }
      );
      this.bindUiEvents();
      this.registerWindowHandle();
      await this.hydrateSave();
      this.preloadAudio();
      if (document.fonts && document.fonts.ready) {
        await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 350))]);
      }
      this.handleResize();
      window.addEventListener("resize", () => this.handleResize());
      this.lastTs = performance.now();
      this.rafId = requestAnimationFrame((ts) => this.loop(ts));
    }
    cacheDom() {
      const $ = (id) => document.getElementById(id);
      this.appEl = $("app");
      this.titleScreenEl = $("title-screen");
      this.gameShellEl = $("game-shell");
      this.titleBgCanvas = $("bg-title-canvas");
      this.titleBgCtx = this.titleBgCanvas.getContext("2d");
      this.clusterSelectEl = $("cluster-select");
      this.typeBadgeEl = $("cluster-type-badge");
      this.hudScoreEl = $("hud-score");
      this.hudRankEl = $("hud-rank");
      this.hudDatedEl = $("hud-dated");
      this.btnMuteEl = $("btn-mute");
      this.objStepEl = $("objective-step");
      this.objMsgEl = $("objective-msg");
      this.btnAutosweepEl = $("btn-autosweep");
      this.btnToggleSimEl = $("btn-toggle-sim");
      this.radarPanelTitleEl = $("radar-panel-title");
      this.radarCoordsEl = $("radar-coords");
      this.tabRadarEl = $("tab-radar");
      this.tabSimEl = $("tab-sim");
      this.radarOverlayHudEl = $("radar-overlay-hud");
      this.scanProgressEl = $("scan-progress-text");
      this.simControlsEl = $("sim-controls");
      this.simPresetGlobEl = $("sim-preset-globular");
      this.simPresetOpenEl = $("sim-preset-open");
      this.simEventBadgeEl = $("sim-event-badge");
      this.hrStarReadoutEl = $("hr-star-readout");
      this.btnPulseHintEl = $("btn-pulse-hint");
      this.ageSliderEl = $("age-slider");
      this.ageReadoutEl = $("age-readout");
      this.btnLockAgeEl = $("btn-lock-age");
      this.wizardModalEl = $("wizard-modal");
      this.wizardTagEl = $("wizard-tag");
      this.wizardTitleEl = $("wizard-title");
      this.wizardBodyEl = $("wizard-body");
      this.wizardFactEl = $("wizard-fact");
      this.btnWizardOkEl = $("btn-wizard-ok");
      this.resultModalEl = $("result-modal");
      this.resultTitleEl = $("result-title");
      this.resultEstEl = $("result-est");
      this.resultActualEl = $("result-actual");
      this.resultAccEl = $("result-acc");
      this.resultRpEl = $("result-rp");
      this.resultTakeawayEl = $("result-takeaway");
      this.resultMilestoneEl = $("result-milestone-banner");
      this.btnResultSimEl = $("btn-result-sim");
      this.btnResultNextEl = $("btn-result-next");
      this.glossaryModalEl = $("glossary-modal");
      this.glossaryListEl = $("glossary-list");
      this.vocabPopoverEl = $("vocab-popover");
      this.vocabPopTermEl = $("vocab-pop-term");
      this.vocabPopDefEl = $("vocab-pop-def");
      this.vocabPopAnalogyEl = $("vocab-pop-analogy");
      this.toastEl = $("toast");
    }
    async hydrateSave() {
      try {
        const loaded = await loadState(SAVE_KEY, structuredClone(DEFAULT_SAVE));
        if (loaded && typeof loaded === "object") {
          this.save = {
            ...structuredClone(DEFAULT_SAVE),
            ...loaded,
            researchPoints: Number.isFinite(loaded.researchPoints) ? loaded.researchPoints : 0,
            datedClusterIds: Array.isArray(loaded.datedClusterIds) ? loaded.datedClusterIds : [],
            seenWizards: Array.isArray(loaded.seenWizards) ? loaded.seenWizards : [],
            simExchangesWitnessed: Number.isFinite(loaded.simExchangesWitnessed) ? loaded.simExchangesWitnessed : 0,
            bestAccuracyByCluster: loaded.bestAccuracyByCluster && typeof loaded.bestAccuracyByCluster === "object" ? loaded.bestAccuracyByCluster : {}
          };
        }
      } catch {
        this.save = structuredClone(DEFAULT_SAVE);
      }
      const btnContinue = document.getElementById("btn-continue");
      if (btnContinue && (this.save.researchPoints > 0 || this.save.datedClusterIds.length > 0)) {
        btnContinue.classList.remove("hidden");
      }
      registerAutoSave(() => ({ [SAVE_KEY]: this.save }), { intervalMs: 12e3 });
    }
    async preloadAudio() {
      try {
        await this.audio.load({
          bgm: "assets/audio/cosmic_ambient.mp3",
          ping: "assets/audio/sfx_ping.wav",
          plot: "assets/audio/sfx_plot.wav",
          turnoff: "assets/audio/sfx_turnoff.wav",
          ok: "assets/audio/sfx_calibrate_ok.wav",
          miss: "assets/audio/sfx_calibrate_miss.wav",
          slingshot: "assets/audio/sfx_slingshot.wav",
          click: "assets/audio/sfx_click.wav",
          milestone: "assets/audio/sfx_milestone.wav"
        });
        this.audioLoaded = true;
        if (this.audioUnlocked && !this.audio.isMuted()) {
          this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
        }
      } catch {
      }
    }
    unlockAudioOnce() {
      if (this.audioUnlocked) return;
      this.audioUnlocked = true;
      try {
        this.audio.unlock();
        if (this.audioLoaded && !this.audio.isMuted()) {
          this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
        }
      } catch {
      }
      this.updateMuteButton();
    }
    playSfx(key, rate = 1) {
      if (!this.audioUnlocked || !this.audioLoaded) return;
      try {
        this.audio.playSfx(key, { rate, jitter: 0.04 });
      } catch {
      }
    }
    updateMuteButton() {
      const muted = this.audio.isMuted();
      this.btnMuteEl.textContent = muted ? "Audio: OFF" : "Audio: ON";
      this.btnMuteEl.setAttribute("aria-pressed", String(muted));
    }
    buildTitleStarfield() {
      this.titleStars = [];
      for (let i = 0; i < 160; i++) {
        this.titleStars.push({
          x: Math.random(),
          y: Math.random(),
          r: 0.7 + Math.random() * 2.1,
          speed: 5e-3 + Math.random() * 0.014,
          gold: i % 2 === 0,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    populateClusterSelect() {
      this.clusterSelectEl.innerHTML = "";
      for (const c of CLUSTERS) {
        const opt = document.createElement("option");
        opt.value = c.id;
        const done = this.save.datedClusterIds.includes(c.id) ? "\u2713 " : "";
        opt.textContent = `${done}${c.name}`;
        this.clusterSelectEl.appendChild(opt);
      }
    }
    populateGlossary() {
      this.glossaryListEl.innerHTML = "";
      for (const item of VOCAB_GLOSSARY) {
        const card = document.createElement("div");
        card.className = "glossary-item";
        card.innerHTML = `
        <div class="glossary-term">${item.term}</div>
        <p class="glossary-def">${item.definition}</p>
        <p class="glossary-analogy">\u{1F4A1} <strong>Think of it like:</strong> ${item.analogy}</p>
      `;
        this.glossaryListEl.appendChild(card);
      }
    }
    bindUiEvents() {
      const btnStart = document.getElementById("btn-start");
      const btnContinue = document.getElementById("btn-continue");
      btnStart.addEventListener("click", () => {
        this.unlockAudioOnce();
        this.playSfx("ping");
        this.startExpedition(false);
      });
      btnContinue.addEventListener("click", () => {
        this.unlockAudioOnce();
        this.playSfx("ping");
        this.startExpedition(true);
      });
      this.clusterSelectEl.addEventListener("change", () => {
        this.playSfx("click");
        this.loadCluster(this.clusterSelectEl.value);
      });
      this.btnMuteEl.addEventListener("click", () => {
        this.unlockAudioOnce();
        this.audio.toggleMute();
        this.updateMuteButton();
      });
      document.getElementById("btn-glossary").addEventListener("click", () => {
        this.playSfx("click");
        this.glossaryModalEl.classList.remove("hidden");
      });
      document.getElementById("btn-glossary-close").addEventListener("click", () => {
        this.playSfx("click");
        this.glossaryModalEl.classList.add("hidden");
      });
      document.getElementById("btn-guide").addEventListener("click", () => {
        this.playSfx("click");
        if (this.leftMode === "sim") {
          this.showWizard("star_exchange", true);
        } else if (this.phase === "scan") {
          this.showWizard(this.currentCluster.type === "globular" ? "globular_cluster" : "open_cluster", true);
        } else if (this.phase === "turnoff") {
          this.showWizard("hr_turnoff", true);
        } else {
          this.showWizard("isochrone_age", true);
        }
      });
      this.btnWizardOkEl.addEventListener("click", () => {
        this.playSfx("click");
        this.wizardModalEl.classList.add("hidden");
      });
      this.btnAutosweepEl.addEventListener("click", () => {
        this.playSfx("ping");
        this.plotAllStars();
      });
      this.btnToggleSimEl.addEventListener("click", () => {
        this.playSfx("click");
        this.setLeftMode(this.leftMode === "radar" ? "sim" : "radar");
      });
      this.tabRadarEl.addEventListener("click", () => {
        this.playSfx("click");
        this.setLeftMode("radar");
      });
      this.tabSimEl.addEventListener("click", () => {
        this.playSfx("click");
        this.setLeftMode("sim");
      });
      this.simPresetGlobEl.addEventListener("click", () => {
        this.playSfx("click");
        this.setSimPreset("globular");
      });
      this.simPresetOpenEl.addEventListener("click", () => {
        this.playSfx("click");
        this.setSimPreset("open");
      });
      document.getElementById("sim-btn-intruder").addEventListener("click", () => {
        this.playSfx("slingshot");
        this.radarCanvas.launchIntruder();
        this.simEventBadgeEl.textContent = "Intruder Incoming! Watch the binary pair...";
      });
      document.getElementById("sim-btn-reset").addEventListener("click", () => {
        this.playSfx("click");
        this.radarCanvas.resetSim(this.radarCanvas.getSimPreset());
        this.simEventBadgeEl.textContent = this.radarCanvas.getSimPreset() === "globular" ? "Dense Globular Core Reset \xB7 Binary Orbiting" : "Loose Open Cluster Reset \xB7 Siblings Drifting";
      });
      this.btnPulseHintEl.addEventListener("click", () => {
        this.playSfx("click");
        this.showSapphireHint = !this.showSapphireHint;
        this.btnPulseHintEl.classList.toggle("active", this.showSapphireHint);
        this.syncHRState();
        this.showToast(this.showSapphireHint ? "Sapphire Turnoff Hint ON" : "Sapphire Turnoff Hint OFF");
      });
      this.ageSliderEl.addEventListener("input", () => {
        const val = parseFloat(this.ageSliderEl.value);
        this.estimatedAgeGyr = sliderToAgeGyr(val);
        this.ageReadoutEl.textContent = formatAgeGyr(this.estimatedAgeGyr);
        this.syncHRState();
      });
      this.btnLockAgeEl.addEventListener("click", () => {
        this.lockAge();
      });
      this.btnResultNextEl.addEventListener("click", () => {
        this.playSfx("click");
        this.resultModalEl.classList.add("hidden");
        const idx = CLUSTERS.findIndex((c) => c.id === this.currentCluster.id);
        const next = CLUSTERS[(idx + 1) % CLUSTERS.length];
        this.loadCluster(next.id);
      });
      this.btnResultSimEl.addEventListener("click", () => {
        this.playSfx("click");
        this.resultModalEl.classList.add("hidden");
        this.setLeftMode("sim");
      });
      document.addEventListener("click", (e) => {
        const target = e.target;
        if (!target) return;
        const vocabEl = target.closest("[data-vocab]");
        if (vocabEl) {
          e.stopPropagation();
          const key = vocabEl.getAttribute("data-vocab");
          if (key) this.openVocabPopover(key);
          return;
        }
        if (!target.closest("#vocab-popover")) {
          this.vocabPopoverEl.classList.add("hidden");
        }
      });
      document.getElementById("btn-vocab-close").addEventListener("click", () => {
        this.vocabPopoverEl.classList.add("hidden");
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen !== "playing") return;
        if (e.key === " " || e.key === "Enter") {
          if (document.activeElement && ["BUTTON", "SELECT", "INPUT"].includes(document.activeElement.tagName)) {
            return;
          }
          e.preventDefault();
          this.unlockAudioOnce();
          if (this.leftMode === "sim") {
            this.playSfx("slingshot");
            this.radarCanvas.launchIntruder();
            this.simEventBadgeEl.textContent = "Intruder Incoming! Watch the binary pair...";
          } else if (this.phase === "scan") {
            const nextUnplotted = this.stars.find((s) => !s.plotted);
            if (nextUnplotted) this.handlePlotStar(nextUnplotted);
          } else if (this.phase === "turnoff") {
            this.pickTurnoffStar();
          } else if (this.phase === "calibrate") {
            this.lockAge();
          }
        } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
          const nextVal = Math.min(100, parseFloat(this.ageSliderEl.value) + 3);
          this.ageSliderEl.value = String(nextVal);
          this.estimatedAgeGyr = sliderToAgeGyr(nextVal);
          this.ageReadoutEl.textContent = formatAgeGyr(this.estimatedAgeGyr);
          this.syncHRState();
        } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
          const nextVal = Math.max(0, parseFloat(this.ageSliderEl.value) - 3);
          this.ageSliderEl.value = String(nextVal);
          this.estimatedAgeGyr = sliderToAgeGyr(nextVal);
          this.ageReadoutEl.textContent = formatAgeGyr(this.estimatedAgeGyr);
          this.syncHRState();
        }
      });
    }
    openVocabPopover(key) {
      const entry = VOCAB_GLOSSARY.find((v) => v.key === key);
      if (!entry) return;
      this.playSfx("click");
      this.vocabPopTermEl.textContent = entry.term;
      this.vocabPopDefEl.textContent = entry.definition;
      this.vocabPopAnalogyEl.textContent = `\u{1F4A1} ${entry.analogy}`;
      this.vocabPopoverEl.classList.remove("hidden");
    }
    startExpedition(continueSaved) {
      this.screen = "playing";
      this.titleScreenEl.classList.add("hidden");
      this.gameShellEl.classList.remove("hidden");
      if (!continueSaved) {
        this.loadCluster(CLUSTERS[0].id);
      } else {
        const exists = CLUSTERS.some((c) => c.id === this.save.currentClusterId);
        this.loadCluster(exists ? this.save.currentClusterId : CLUSTERS[0].id);
      }
      this.handleResize();
    }
    loadCluster(clusterId) {
      const cluster = CLUSTERS.find((c) => c.id === clusterId) ?? CLUSTERS[0];
      this.currentCluster = cluster;
      this.save.currentClusterId = cluster.id;
      this.stars = generateClusterStars(cluster);
      this.phase = "scan";
      this.selectedTurnoffId = null;
      this.leftMode = "radar";
      this.showSapphireHint = cluster.id === "m45_pleiades" || this.save.datedClusterIds.length < 2;
      this.btnPulseHintEl.classList.toggle("active", this.showSapphireHint);
      this.estimatedAgeGyr = cluster.type === "globular" ? 2.5 : 1.2;
      this.ageSliderEl.value = String(ageGyrToSlider(this.estimatedAgeGyr));
      this.ageReadoutEl.textContent = formatAgeGyr(this.estimatedAgeGyr);
      this.btnLockAgeEl.disabled = true;
      const isGlob = cluster.type === "globular";
      this.appEl.classList.toggle("theme-globular", isGlob);
      this.appEl.classList.toggle("theme-sapphire", !isGlob);
      this.typeBadgeEl.textContent = isGlob ? "GLOBULAR CLUSTER" : "OPEN CLUSTER";
      this.typeBadgeEl.className = `type-badge ${isGlob ? "badge-globular" : "badge-open"}`;
      this.radarCoordsEl.textContent = `${cluster.coordsLabel} \xB7 ${cluster.starCountLabel}`;
      this.populateClusterSelect();
      this.clusterSelectEl.value = cluster.id;
      this.radarCanvas.setMode("radar");
      this.radarCanvas.setCluster(cluster, this.stars);
      this.syncHRState();
      this.updateLeftModeUI();
      this.updateHudAndObjective();
      if (cluster.id === "m45_pleiades" && !this.save.seenWizards.includes("open_cluster")) {
        this.showWizard("open_cluster");
      } else if (isGlob && !this.save.seenWizards.includes("globular_cluster")) {
        this.showWizard("globular_cluster");
      }
    }
    showWizard(id, force = false) {
      const wiz = CONCEPT_WIZARDS[id];
      if (!wiz) return;
      if (!force && this.save.seenWizards.includes(id)) return;
      if (!this.save.seenWizards.includes(id)) {
        this.save.seenWizards.push(id);
        void saveState(SAVE_KEY, this.save);
      }
      this.wizardTagEl.textContent = wiz.tag;
      this.wizardTitleEl.textContent = wiz.title;
      this.wizardBodyEl.innerHTML = wiz.bodyHtml;
      this.wizardFactEl.textContent = wiz.fact;
      this.btnWizardOkEl.textContent = wiz.ctaLabel;
      this.wizardModalEl.classList.remove("hidden");
    }
    handlePlotStar(star) {
      if (star.plotted) return;
      star.plotted = true;
      if (this.phase === "scan" && !this.wizardModalEl.classList.contains("hidden")) {
        this.wizardModalEl.classList.add("hidden");
      }
      const plotted = this.stars.filter((s) => s.plotted).length;
      const pitch = 0.88 + plotted / Math.max(1, this.stars.length) * 0.35;
      this.playSfx("plot", pitch);
      navigator.vibrate?.(10);
      const needed = Math.ceil(this.stars.length * REQUIRED_PLOT_FRACTION);
      const turnoffStar = this.stars.find((s) => s.role === "turnoff");
      if (this.phase === "scan" && plotted >= needed) {
        if (turnoffStar && !turnoffStar.plotted) {
          turnoffStar.plotted = true;
        }
        this.phase = "turnoff";
        this.showWizard("hr_turnoff");
      }
      this.syncHRState();
      this.updateHudAndObjective();
    }
    plotAllStars() {
      for (const s of this.stars) {
        s.plotted = true;
      }
      if (this.phase === "scan") {
        this.phase = "turnoff";
        this.showWizard("hr_turnoff");
      }
      this.syncHRState();
      this.updateHudAndObjective();
    }
    handleHoverStar(star, source) {
      const id = star ? star.id : null;
      if (source === "radar") {
        this.hrCanvas.setHoveredStarId(id);
      } else {
        this.radarCanvas.setHoveredStarId(id);
      }
      if (star) {
        const lumStr = star.lum >= 10 ? Math.round(star.lum).toString() : star.lum.toFixed(2);
        this.hrStarReadoutEl.textContent = `${star.label} \xB7 ${Math.round(star.tempK)}K (Type ${star.spectral}) \xB7 ${lumStr} L\u2609`;
      } else {
        this.hrStarReadoutEl.textContent = "Hover or tap any star";
      }
    }
    handleHRSelectStar(star) {
      if (this.phase === "scan") {
        this.showToast("Scan a few more stars on the Radar first!");
        return;
      }
      if (this.phase === "dated") return;
      const to = this.stars.find((s) => s.role === "turnoff");
      const tempRatio = Math.abs(star.tempK - to.tempK) / Math.max(1e3, to.tempK);
      const lumRatio = Math.abs(Math.log10(star.lum) - Math.log10(to.lum));
      if (star.role === "turnoff" || tempRatio < 0.14 && lumRatio < 0.35) {
        this.selectedTurnoffId = to.id;
        this.radarCanvas.setSelectedStarId(to.id);
        this.phase = "calibrate";
        this.btnLockAgeEl.disabled = false;
        this.playSfx("turnoff");
        navigator.vibrate?.(18);
        this.showToast("Turnoff Point Locked! Now align the Isochrone Age Slider.");
        this.showWizard("isochrone_age");
        this.syncHRState();
        this.updateHudAndObjective();
      } else {
        this.playSfx("miss");
        if (star.role === "red_giant") {
          this.showToast("That star is already a Red Giant! Look where the diagonal line bends off.");
        } else if (star.role === "blue_straggler") {
          this.showToast("Ooh, a Blue Straggler! Formed by star collisions\u2014look lower for the true Turnoff.");
        } else {
          this.showToast("Too low on the Main Sequence\u2014look for the top bend (Turnoff Point)!");
        }
      }
    }
    pickTurnoffStar() {
      const to = this.stars.find((s) => s.role === "turnoff");
      if (to) {
        to.plotted = true;
        if (this.phase === "scan") this.phase = "turnoff";
        this.handleHRSelectStar(to);
      }
    }
    setAgeGyr(ageGyr) {
      this.estimatedAgeGyr = Math.max(0.1, Math.min(13.5, ageGyr));
      this.ageSliderEl.value = String(ageGyrToSlider(this.estimatedAgeGyr));
      this.ageReadoutEl.textContent = formatAgeGyr(this.estimatedAgeGyr);
      this.syncHRState();
    }
    lockAge() {
      if (this.phase !== "calibrate") return;
      const actual = this.currentCluster.ageGyr;
      const est = this.estimatedAgeGyr;
      const logErr = Math.abs(Math.log10(est) - Math.log10(actual));
      const accuracy = Math.max(25, Math.min(100, Math.round((1 - logErr / 0.55) * 100)));
      if (accuracy < 62) {
        this.playSfx("miss");
        const dir = est < actual ? "OLDER (slide right)" : "YOUNGER (slide left)";
        this.showToast(`Isochrone knee doesn\u2019t match yet! Try sliding ${dir}.`);
        return;
      }
      this.phase = "dated";
      this.btnLockAgeEl.disabled = true;
      const prevRank = getMilestoneForRp(this.save.researchPoints).title;
      const firstTime = !this.save.datedClusterIds.includes(this.currentCluster.id);
      const earnedRp = firstTime ? Math.round(140 + accuracy * 1.4) : Math.round(accuracy * 0.4);
      this.save.researchPoints += earnedRp;
      if (firstTime) {
        this.save.datedClusterIds.push(this.currentCluster.id);
      }
      const prevBest = this.save.bestAccuracyByCluster[this.currentCluster.id] ?? 0;
      this.save.bestAccuracyByCluster[this.currentCluster.id] = Math.max(prevBest, accuracy);
      void saveState(SAVE_KEY, this.save);
      const newMilestone = getMilestoneForRp(this.save.researchPoints);
      const rankedUp = newMilestone.title !== prevRank;
      this.playSfx(rankedUp ? "milestone" : "ok");
      navigator.vibrate?.(25);
      this.resultTitleEl.textContent = this.currentCluster.name;
      this.resultEstEl.textContent = formatAgeGyr(est);
      this.resultActualEl.textContent = formatAgeGyr(actual);
      this.resultAccEl.textContent = `${accuracy}%`;
      this.resultRpEl.textContent = `+${earnedRp} RP`;
      this.resultTakeawayEl.textContent = this.currentCluster.takeaway;
      if (rankedUp) {
        this.resultMilestoneEl.textContent = `\u2605 COSMIC MILESTONE UNLOCKED: ${newMilestone.title} \u2014 ${newMilestone.description}`;
        this.resultMilestoneEl.classList.remove("hidden");
      } else {
        this.resultMilestoneEl.classList.add("hidden");
      }
      this.btnResultSimEl.classList.toggle("hidden", this.currentCluster.type !== "globular");
      this.resultModalEl.classList.remove("hidden");
      this.populateClusterSelect();
      this.clusterSelectEl.value = this.currentCluster.id;
      this.syncHRState();
      this.updateHudAndObjective();
    }
    setLeftMode(mode) {
      this.leftMode = mode;
      this.radarCanvas.setMode(mode);
      this.updateLeftModeUI();
      if (mode === "sim") {
        this.showWizard("star_exchange");
      }
    }
    setSimPreset(preset) {
      this.radarCanvas.resetSim(preset);
      this.simPresetGlobEl.classList.toggle("active", preset === "globular");
      this.simPresetOpenEl.classList.toggle("active", preset === "open");
      this.simEventBadgeEl.textContent = preset === "globular" ? "Dense Globular Core \xB7 Launch Intruder!" : "Loose Open Cluster \xB7 Watch Siblings Disperse";
    }
    handleSimEvent(label, isExchange) {
      this.simEventBadgeEl.textContent = label;
      if (isExchange) {
        this.playSfx("slingshot", 1.15);
        this.save.simExchangesWitnessed += 1;
        if (this.save.simExchangesWitnessed <= 3) {
          this.save.researchPoints += 45;
          this.showToast("Star-Exchange Witnessed! +45 Research Points");
          void saveState(SAVE_KEY, this.save);
          this.updateHudAndObjective();
        }
      }
    }
    updateLeftModeUI() {
      const isSim = this.leftMode === "sim";
      this.tabRadarEl.classList.toggle("active", !isSim);
      this.tabSimEl.classList.toggle("active", isSim);
      this.radarOverlayHudEl.classList.toggle("hidden", isSim);
      this.simControlsEl.classList.toggle("hidden", !isSim);
      this.radarPanelTitleEl.textContent = isSim ? "STAR-EXCHANGE CORE SIMULATOR" : "COORDINATE RADAR PLOTTER";
      const preset = this.radarCanvas.getSimPreset();
      this.simPresetGlobEl.classList.toggle("active", preset === "globular");
      this.simPresetOpenEl.classList.toggle("active", preset === "open");
    }
    syncHRState() {
      this.hrCanvas.setState({
        stars: this.stars,
        phase: this.phase,
        selectedTurnoffId: this.selectedTurnoffId,
        showSapphireHint: this.showSapphireHint,
        estimatedAgeGyr: this.estimatedAgeGyr
      });
    }
    updateHudAndObjective() {
      const plotted = this.stars.filter((s) => s.plotted).length;
      const total = this.stars.length;
      const milestone = getMilestoneForRp(this.save.researchPoints);
      this.hudScoreEl.textContent = String(this.save.researchPoints);
      this.hudRankEl.textContent = milestone.title;
      this.hudDatedEl.textContent = `${this.save.datedClusterIds.length}/${CLUSTERS.length}`;
      this.scanProgressEl.textContent = `Plotted: ${plotted} / ${total}`;
      this.btnAutosweepEl.classList.toggle("hidden", !(this.phase === "scan" && plotted >= 3 && plotted < total));
      this.btnToggleSimEl.classList.toggle("hidden", this.currentCluster.type !== "globular");
      this.btnToggleSimEl.textContent = this.leftMode === "sim" ? "Back to Radar" : "Core Star-Exchange Sim";
      if (this.phase === "scan") {
        this.objStepEl.textContent = "STEP 1 OF 3 \xB7 RADAR SCAN";
        this.objMsgEl.textContent = `Tap or sweep glowing stars on the Radar (${plotted}/${total} plotted) to map ${this.currentCluster.name}.`;
      } else if (this.phase === "turnoff") {
        this.objStepEl.textContent = "STEP 2 OF 3 \xB7 MAIN-SEQUENCE TURNOFF";
        this.objMsgEl.textContent = this.showSapphireHint ? "Follow the gentle sapphire pulse on the H-R Diagram and tap the Main-Sequence Turnoff star!" : "Locate where the Main Sequence bends toward Red Giants and tap the Turnoff Point star.";
      } else if (this.phase === "calibrate") {
        this.objStepEl.textContent = "STEP 3 OF 3 \xB7 ISOCHRONE AGE CLOCK";
        this.objMsgEl.textContent = "Slide the Age Clock to match the dashed Isochrone knee to your Turnoff star, then press LOCK CLUSTER AGE.";
      } else {
        this.objStepEl.textContent = "CLUSTER ARCHIVED \xB7 COMPLETE";
        this.objMsgEl.textContent = `${this.currentCluster.name} dated! Choose the next star cluster above or test the Star-Exchange Simulator.`;
      }
    }
    showToast(msg) {
      this.toastEl.textContent = msg;
      this.toastEl.classList.remove("hidden");
      window.clearTimeout(this.toastTimer);
      this.toastTimer = window.setTimeout(() => {
        this.toastEl.classList.add("hidden");
      }, 3200);
    }
    handleResize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.titleBgCanvas.width = Math.round(window.innerWidth * dpr);
      this.titleBgCanvas.height = Math.round(window.innerHeight * dpr);
      this.radarCanvas.resize();
      this.hrCanvas.resize();
    }
    stepSimulation(dt) {
      this.bgTime += dt;
      if (this.screen === "playing") {
        this.radarCanvas.update(dt);
        this.hrCanvas.update(dt);
      }
    }
    renderTitleBackground() {
      const ctx = this.titleBgCtx;
      const w = this.titleBgCanvas.width;
      const h = this.titleBgCanvas.height;
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#07142b");
      g.addColorStop(0.5, "#091022");
      g.addColorStop(1, "#1d1409");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      for (const s of this.titleStars) {
        const y = (s.y + this.bgTime * s.speed) % 1;
        const alpha = 0.4 + 0.55 * Math.sin(this.bgTime * 2 + s.phase);
        ctx.fillStyle = s.gold ? `rgba(255, 212, 128, ${alpha})` : `rgba(116, 214, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x * w, y * h, s.r * (window.devicePixelRatio || 1), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    loop(ts) {
      const dt = Math.min(0.05, Math.max(1e-3, (ts - this.lastTs) / 1e3));
      this.lastTs = ts;
      if (!this.paused) {
        this.stepSimulation(dt);
      }
      if (this.screen === "title") {
        this.renderTitleBackground();
      } else {
        this.radarCanvas.render();
        this.hrCanvas.render();
      }
      this.rafId = requestAnimationFrame((nextTs) => this.loop(nextTs));
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return {
            screen: self.screen,
            score: self.save.researchPoints,
            lives: 3,
            player: {
              rank: getMilestoneForRp(self.save.researchPoints).title,
              datedCount: self.save.datedClusterIds.length,
              currentClusterId: self.currentCluster.id,
              phase: self.phase,
              leftMode: self.leftMode,
              plottedCount: self.stars.filter((s) => s.plotted).length,
              totalStars: self.stars.length,
              turnoffFound: self.selectedTurnoffId !== null,
              estimatedAgeGyr: Number(self.estimatedAgeGyr.toFixed(3)),
              simExchanges: self.save.simExchangesWitnessed
            }
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(stepDt);
          }
          if (self.screen === "playing") {
            self.radarCanvas.render();
            self.hrCanvas.render();
          } else {
            self.renderTitleBackground();
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        selectCluster(clusterId) {
          self.loadCluster(clusterId);
        },
        plotAllStars() {
          self.plotAllStars();
        },
        pickTurnoffStar() {
          self.pickTurnoffStar();
        },
        setAgeGyr(ageGyr) {
          self.setAgeGyr(ageGyr);
        },
        lockAge() {
          self.lockAge();
        },
        openSimMode(preset) {
          self.setLeftMode("sim");
          if (preset) self.setSimPreset(preset);
        },
        launchIntruder() {
          self.radarCanvas.launchIntruder();
        }
      };
    }
  };
  var app = new StarHiveApp();
  void app.init();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9kYXRhLnRzIiwgIi4uL3NyYy9ockNhbnZhcy50cyIsICIuLi9zcmMvcmFkYXJDYW52YXMudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgdHlwZSB7IENsdXN0ZXJEYXRhLCBDb25jZXB0V2l6YXJkLCBNaWxlc3RvbmUsIFN0YXJOb2RlLCBWb2NhYkVudHJ5IH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBDTFVTVEVSUzogQ2x1c3RlckRhdGFbXSA9IFtcbiAge1xuICAgIGlkOiAnbTQ1X3BsZWlhZGVzJyxcbiAgICBuYW1lOiAnTTQ1IFx1MjAxNCBUaGUgUGxlaWFkZXMnLFxuICAgIHN1YnRpdGxlOiAnU2V2ZW4gU2lzdGVycyBcdTAwQjcgWW91bmcgT3BlbiBDbHVzdGVyJyxcbiAgICB0eXBlOiAnb3BlbicsXG4gICAgYWdlR3lyOiAwLjExNSxcbiAgICBkaXN0YW5jZUx5OiA0NDQsXG4gICAgc3RhckNvdW50TGFiZWw6ICd+MSwwMDAgc2libGluZyBzdGFycycsXG4gICAgY29vcmRzTGFiZWw6IFwiUkEgMDNoIDQ3bSBcdTAwQjcgREVDICsyNFx1MDBCMCAwNydcIixcbiAgICB0dXJub2ZmVGVtcEs6IDE0NTAwLFxuICAgIHR1cm5vZmZMdW06IDM4MCxcbiAgICB0YWtlYXdheTpcbiAgICAgICdBdCBqdXN0IDExNSBtaWxsaW9uIHllYXJzIG9sZCwgdGhlIFBsZWlhZGVzIGlzIGEgY29zbWljIG51cnNlcnkhIEl0cyBob3Qgc2FwcGhpcmUtYmx1ZSBzdGFycyBzdGlsbCBibGF6ZSBicmlnaHRseSwgYW5kIGl0cyBsb29zZSBncmF2aXR5IG1lYW5zIHRoZXNlIHNpYmxpbmcgc3RhcnMgd2lsbCBkcmlmdCBhcGFydCBhY3Jvc3MgdGhlIE1pbGt5IFdheSBpbiB+MjUwIG1pbGxpb24geWVhcnMuJyxcbiAgICBzZWVkOiAxMDEsXG4gIH0sXG4gIHtcbiAgICBpZDogJ200NF9iZWVoaXZlJyxcbiAgICBuYW1lOiAnTTQ0IFx1MjAxNCBCZWVoaXZlIENsdXN0ZXInLFxuICAgIHN1YnRpdGxlOiAnUHJhZXNlcGUgXHUwMEI3IE1pZGRsZS1BZ2VkIE9wZW4gQ2x1c3RlcicsXG4gICAgdHlwZTogJ29wZW4nLFxuICAgIGFnZUd5cjogMC42NSxcbiAgICBkaXN0YW5jZUx5OiA1NzcsXG4gICAgc3RhckNvdW50TGFiZWw6ICd+MSwwMDAgc2libGluZyBzdGFycycsXG4gICAgY29vcmRzTGFiZWw6IFwiUkEgMDhoIDQwbSBcdTAwQjcgREVDICsxOVx1MDBCMCA1OSdcIixcbiAgICB0dXJub2ZmVGVtcEs6IDg2MDAsXG4gICAgdHVybm9mZkx1bTogMzYsXG4gICAgdGFrZWF3YXk6XG4gICAgICAnQXQgNjUwIG1pbGxpb24geWVhcnMgb2xkLCB0aGUgQmVlaGl2ZSBDbHVzdGVyIGhhcyBhbHJlYWR5IGxvc3QgaXRzIGhvdHRlc3QgYmx1ZSBnaWFudHNcdTIwMTR0aGV5IHJhbiBvdXQgb2YgZnVlbCBhbmQgc3dlbGxlZCBpbnRvIG9yYW5nZSBSZWQgR2lhbnRzISBMaWtlIG1vc3Qgb3BlbiBjbHVzdGVycywgaXQgaXMgc2xvd2x5IHNwcmVhZGluZyBvdXQuJyxcbiAgICBzZWVkOiAyMDIsXG4gIH0sXG4gIHtcbiAgICBpZDogJ202N19raW5nX2NvYnJhJyxcbiAgICBuYW1lOiAnTTY3IFx1MjAxNCBLaW5nIENvYnJhJyxcbiAgICBzdWJ0aXRsZTogJ1JhcmUgQW5jaWVudCBPcGVuIENsdXN0ZXInLFxuICAgIHR5cGU6ICdvcGVuJyxcbiAgICBhZ2VHeXI6IDQuMCxcbiAgICBkaXN0YW5jZUx5OiAyODAwLFxuICAgIHN0YXJDb3VudExhYmVsOiAnfjUwMCBzdXJ2aXZpbmcgc3RhcnMnLFxuICAgIGNvb3Jkc0xhYmVsOiBcIlJBIDA4aCA1MW0gXHUwMEI3IERFQyArMTFcdTAwQjAgNDknXCIsXG4gICAgdHVybm9mZlRlbXBLOiA2MTUwLFxuICAgIHR1cm5vZmZMdW06IDMuOCxcbiAgICB0YWtlYXdheTpcbiAgICAgICdNNjcgaXMgYSByYXJlIDQtYmlsbGlvbi15ZWFyLW9sZCBvcGVuIGNsdXN0ZXJcdTIwMTRhbG1vc3QgYXMgb2xkIGFzIG91ciBvd24gU3VuISBJdHMgdHVybm9mZiBzaXRzIHJpZ2h0IG5lYXIgeWVsbG93IFN1bi1saWtlIHN0YXJzLCBzaG93aW5nIGFzdHJvbm9tZXJzIHdoYXQgb3VyIFN1blx1MjAxOXMgb3duIGJpcnRoIGZhbWlseSBtYXkgaGF2ZSBsb29rZWQgbGlrZS4nLFxuICAgIHNlZWQ6IDMwMyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbTEzX2hlcmN1bGVzJyxcbiAgICBuYW1lOiAnTTEzIFx1MjAxNCBHcmVhdCBIZXJjdWxlcycsXG4gICAgc3VidGl0bGU6ICdEZW5zZSBBbmNpZW50IEdsb2J1bGFyIFN0YXIgSGl2ZScsXG4gICAgdHlwZTogJ2dsb2J1bGFyJyxcbiAgICBhZ2VHeXI6IDExLjcsXG4gICAgZGlzdGFuY2VMeTogMjIyMDAsXG4gICAgc3RhckNvdW50TGFiZWw6ICd+MzAwLDAwMCsgcGFja2VkIHN0YXJzJyxcbiAgICBjb29yZHNMYWJlbDogXCJSQSAxNmggNDFtIFx1MDBCNyBERUMgKzM2XHUwMEIwIDI4J1wiLFxuICAgIHR1cm5vZmZUZW1wSzogNTg1MCxcbiAgICB0dXJub2ZmTHVtOiAxLjksXG4gICAgdGFrZWF3YXk6XG4gICAgICAnTTEzIGlzIGFuIDExLjctYmlsbGlvbi15ZWFyLW9sZCBHbG9idWxhciBDbHVzdGVyISBIdW5kcmVkcyBvZiB0aG91c2FuZHMgb2Ygc3RhcnMgcGFjayBzbyB0aWdodGx5IGludG8gaXRzIGdvbGRlbiBjb3JlIHRoYXQgZ3Jhdml0eSBiaW5kcyB0aGVtIHRvZ2V0aGVyIGZvciBlb25zXHUyMDE0YW5kIG5pZ2h0IHNraWVzIG9uIGEgcGxhbmV0IGluc2lkZSB3b3VsZCBzaGluZSBicmlnaHQgYXMgZGF5bGlnaHQuJyxcbiAgICBzZWVkOiA0MDQsXG4gIH0sXG4gIHtcbiAgICBpZDogJ25nYzEwNF80N3R1YycsXG4gICAgbmFtZTogJzQ3IFR1Y2FuYWUgKE5HQyAxMDQpJyxcbiAgICBzdWJ0aXRsZTogJ1N1cGVyLURlbnNlIEdvbGRlbiBTdGFyIFNwaGVyZScsXG4gICAgdHlwZTogJ2dsb2J1bGFyJyxcbiAgICBhZ2VHeXI6IDEyLjUsXG4gICAgZGlzdGFuY2VMeTogMTQ1MDAsXG4gICAgc3RhckNvdW50TGFiZWw6ICd+MSwwMDAsMDAwKyBwYWNrZWQgc3RhcnMnLFxuICAgIGNvb3Jkc0xhYmVsOiBcIlJBIDAwaCAyNG0gXHUwMEI3IERFQyAtNzJcdTAwQjAgMDUnXCIsXG4gICAgdHVybm9mZlRlbXBLOiA1NjUwLFxuICAgIHR1cm5vZmZMdW06IDEuNSxcbiAgICB0YWtlYXdheTpcbiAgICAgICc0NyBUdWNhbmFlIHBhY2tzIG92ZXIgYSBtaWxsaW9uIGFuY2llbnQgc3RhcnMgaW50byBhIHNwaGVyZSAxMjAgbGlnaHQteWVhcnMgd2lkZSEgTm90aWNlIHRoZSBmZXcgaG90IEJsdWUgU3RyYWdnbGVyIHN0YXJzIGFib3ZlIGl0cyB0dXJub2ZmXHUyMDE0dGhvc2UgYXJlIHJlanV2ZW5hdGVkIHN0YXJzIGZvcm1lZCBieSBjbG9zZSBjb2xsaXNpb25zIGFuZCBzdGFyIGV4Y2hhbmdlcyBpbiB0aGUgY3Jvd2RlZCBjb3JlLicsXG4gICAgc2VlZDogNTA1LFxuICB9LFxuICB7XG4gICAgaWQ6ICdvbWVnYV9jZW50YXVyaScsXG4gICAgbmFtZTogJ09tZWdhIENlbnRhdXJpJyxcbiAgICBzdWJ0aXRsZTogJzEwLU1pbGxpb24tU3RhciBDb3NtaWMgSGl2ZScsXG4gICAgdHlwZTogJ2dsb2J1bGFyJyxcbiAgICBhZ2VHeXI6IDEzLjAsXG4gICAgZGlzdGFuY2VMeTogMTU4MDAsXG4gICAgc3RhckNvdW50TGFiZWw6ICd+MTAsMDAwLDAwMCBhbmNpZW50IHN0YXJzJyxcbiAgICBjb29yZHNMYWJlbDogXCJSQSAxM2ggMjZtIFx1MDBCNyBERUMgLTQ3XHUwMEIwIDI5J1wiLFxuICAgIHR1cm5vZmZUZW1wSzogNTUwMCxcbiAgICB0dXJub2ZmTHVtOiAxLjI1LFxuICAgIHRha2Vhd2F5OlxuICAgICAgJ0F0IDEzIGJpbGxpb24geWVhcnMgb2xkLCBPbWVnYSBDZW50YXVyaSBpcyBuZWFybHkgYXMgb2xkIGFzIHRoZSBVbml2ZXJzZSBpdHNlbGYhIFdpdGggMTAgbWlsbGlvbiBzdGFycyBjcm93ZGVkIHRvZ2V0aGVyLCBmcmVxdWVudCBncmF2aXRhdGlvbmFsIHN0YXItZXhjaGFuZ2VzIGtlZXAgaXRzIGFuY2llbnQgZ29sZGVuIGhpdmUgZ2xvd2luZyBhY3Jvc3MgY29zbWljIGhpc3RvcnkuJyxcbiAgICBzZWVkOiA2MDYsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgVk9DQUJfR0xPU1NBUlk6IFZvY2FiRW50cnlbXSA9IFtcbiAge1xuICAgIGtleTogJ29wZW5fY2x1c3RlcicsXG4gICAgdGVybTogJ09wZW4gQ2x1c3RlcicsXG4gICAgZGVmaW5pdGlvbjogJ0EgbG9vc2UsIHlvdW5nIGZhbWlseSBvZiBhIGZldyBodW5kcmVkIHRvIGEgZmV3IHRob3VzYW5kIHNpYmxpbmcgc3RhcnMgYm9ybiBmcm9tIHRoZSBzYW1lIGdhcyBjbG91ZC4nLFxuICAgIGFuYWxvZ3k6ICdMaWtlIGNsYXNzbWF0ZXMgd2hvIGdyYWR1YXRlIGFuZCBncmFkdWFsbHkgbW92ZSB0byBkaWZmZXJlbnQgY2l0aWVzXHUyMDE0d2l0aGluIGEgZmV3IGh1bmRyZWQgbWlsbGlvbiB5ZWFycywgb3BlbiBjbHVzdGVycyBkcmlmdCBhcGFydC4nLFxuICB9LFxuICB7XG4gICAga2V5OiAnZ2xvYnVsYXJfY2x1c3RlcicsXG4gICAgdGVybTogJ0dsb2J1bGFyIENsdXN0ZXInLFxuICAgIGRlZmluaXRpb246ICdBIGh1Z2UsIHRpZ2h0bHkgcGFja2VkIHNwaGVyaWNhbCBoaXZlIG9mIDEwMCwwMDAgdG8gMTAgbWlsbGlvbiBhbmNpZW50IHN0YXJzIGhlbGQgdG9nZXRoZXIgYnkgc3Ryb25nIG11dHVhbCBncmF2aXR5LicsXG4gICAgYW5hbG9neTogJ0xpa2UgYSBnbG93aW5nIGNvc21pYyBiZWVoaXZlIHNvIGNyb3dkZWQgdGhhdCBhIG5pZ2h0IHNreSBpbnNpZGUgaXRzIGNvcmUgd291bGQgYmxhemUgYXMgYnJpZ2h0IGFzIGRheWxpZ2h0IScsXG4gIH0sXG4gIHtcbiAgICBrZXk6ICdocl9kaWFncmFtJyxcbiAgICB0ZXJtOiAnSC1SIERpYWdyYW0gKEhlcnR6c3BydW5nLVJ1c3NlbGwpJyxcbiAgICBkZWZpbml0aW9uOiAnQSBzdGFyIHNjYXR0ZXItcGxvdCBjaGFydCB3aXRoIFRlbXBlcmF0dXJlL0NvbG9yIGFjcm9zcyB0aGUgYm90dG9tIChob3QgYmx1ZSBvbiB0aGUgbGVmdCwgY29vbCByZWQgb24gdGhlIHJpZ2h0KSBhbmQgQnJpZ2h0bmVzcyAoTHVtaW5vc2l0eSkgZ29pbmcgdXAuJyxcbiAgICBhbmFsb2d5OiAnVGhpbmsgb2YgaXQgYXMgYSBjb3NtaWMgcmVwb3J0IGNhcmQgdGhhdCByZXZlYWxzIGV2ZXJ5IHN0YXJcdTIwMTlzIGxpZmUgc3RhZ2UgYXQgYSBzaW5nbGUgZ2xhbmNlLicsXG4gIH0sXG4gIHtcbiAgICBrZXk6ICdtYWluX3NlcXVlbmNlJyxcbiAgICB0ZXJtOiAnTWFpbiBTZXF1ZW5jZScsXG4gICAgZGVmaW5pdGlvbjogJ1RoZSBkaWFnb25hbCBiYW5kIG9mIGhlYWx0aHkgYWR1bHQgc3RhcnMgc3RlYWRpbHkgZnVzaW5nIGh5ZHJvZ2VuIGZ1ZWwgaW4gdGhlaXIgY29yZXMgKG91ciBTdW4gaXMgcmlnaHQgaW4gdGhlIG1pZGRsZSkuJyxcbiAgICBhbmFsb2d5OiAnTGlrZSB0aGUgbWFpbiBoaWdod2F5IHdoZXJlIHN0YXJzIHNwZW5kIDkwJSBvZiB0aGVpciBsaXZlcyBiZWZvcmUgcnVubmluZyBsb3cgb24gZnVlbC4nLFxuICB9LFxuICB7XG4gICAga2V5OiAndHVybm9mZl9wb2ludCcsXG4gICAgdGVybTogJ01haW4tU2VxdWVuY2UgVHVybm9mZiBQb2ludCcsXG4gICAgZGVmaW5pdGlvbjogJ1RoZSBleGFjdCBzcG90IG9uIGEgY2x1c3Rlclx1MjAxOXMgSC1SIGRpYWdyYW0gd2hlcmUgdGhlIGhlYXZpZXN0IHJlbWFpbmluZyBtYWluLXNlcXVlbmNlIHN0YXJzIGJlbmQgb2ZmIHRvd2FyZCB0aGUgUmVkIEdpYW50IHJlZ2lvbi4nLFxuICAgIGFuYWxvZ3k6ICdCaWcgYmx1ZSBzdGFycyBidXJuIGZ1ZWwgZmFzdCBsaWtlIHJhY2UgY2Fyczsgc21hbGwgcmVkIHN0YXJzIHNpcCBmdWVsIHNsb3dseS4gVGhlIHR1cm5vZmYgcG9pbnQgYWN0cyBsaWtlIGEgY29zbWljIHN0b3B3YXRjaCBzaG93aW5nIHRoZSBjbHVzdGVyXHUyMDE5cyBiaXJ0aGRheSEnLFxuICB9LFxuICB7XG4gICAga2V5OiAnaXNvY2hyb25lJyxcbiAgICB0ZXJtOiAnSXNvY2hyb25lIEN1cnZlJyxcbiAgICBkZWZpbml0aW9uOiAnQSBtb2RlbCBjdXJ2ZSBzaG93aW5nIHdoZXJlIHN0YXJzIG9mIHRoZSBleGFjdCBzYW1lIGFnZSBzaXQgb24gYW4gSC1SIGRpYWdyYW0gKFwiaXNvXCIgPSBlcXVhbCwgXCJjaHJvbmVcIiA9IHRpbWUpLicsXG4gICAgYW5hbG9neTogJ0FzdHJvbm9tZXJzIHNsaWRlIHJlYWwgaXNvY2hyb25lIGN1cnZlcyBvdmVyIHRlbGVzY29wZSBkYXRhXHUyMDE0anVzdCBsaWtlIHlvdSBkbyB3aXRoIHRoZSBBZ2UgQ2FsaWJyYXRpb24gU2xpZGVyIScsXG4gIH0sXG4gIHtcbiAgICBrZXk6ICdsdW1pbm9zaXR5JyxcbiAgICB0ZXJtOiAnTHVtaW5vc2l0eScsXG4gICAgZGVmaW5pdGlvbjogJ1RoZSB0b3RhbCBhbW91bnQgb2YgbGlnaHQgZW5lcmd5IGEgc3RhciByYWRpYXRlcyBldmVyeSBzZWNvbmQsIGNvbXBhcmVkIHRvIG91ciBTdW4gKDEgTFx1MjYwOSkuJyxcbiAgICBhbmFsb2d5OiAnQSAxMDAtd2F0dCBmbG9vZGxpZ2h0IHZzLiBhIHRpbnkgcG9ja2V0IGZsYXNobGlnaHRcdTIwMTRtZWFzdXJlZCBhdCB0aGVpciB0cnVlIGJyaWdodG5lc3MsIG5vdCBob3cgZmFyIGF3YXkgdGhleSBhcmUuJyxcbiAgfSxcbiAge1xuICAgIGtleTogJ3N0YXJfZXhjaGFuZ2UnLFxuICAgIHRlcm06ICdTdGFyLUV4Y2hhbmdlIEVuY291bnRlcicsXG4gICAgZGVmaW5pdGlvbjogJ0EgY2xvc2UgZ3Jhdml0YXRpb25hbCBkYW5jZSBpbiBhIGNyb3dkZWQgZ2xvYnVsYXIgY29yZSB3aGVyZSBhbiBpbmNvbWluZyBzdGFyIHN3YXBzIHBsYWNlcyB3aXRoIG9uZSBwYXJ0bmVyIGluIGEgYmluYXJ5IHN0YXIgcGFpciwgc2xpbmdzaG90dGluZyB0aGUgb2xkIHBhcnRuZXIgYXdheS4nLFxuICAgIGFuYWxvZ3k6ICdMaWtlIGEgaGlnaC1zcGVlZCBjb3NtaWMgc3F1YXJlIGRhbmNlIHRoYXQgdHJhbnNmZXJzIGVuZXJneSBhbmQga2VlcHMgdGhlIGdsb2J1bGFyIGNvcmUgdGlnaHRseSBib3VuZCEnLFxuICB9LFxuICB7XG4gICAga2V5OiAnYmx1ZV9zdHJhZ2dsZXInLFxuICAgIHRlcm06ICdCbHVlIFN0cmFnZ2xlcicsXG4gICAgZGVmaW5pdGlvbjogJ0Egc3VycHJpc2luZ2x5IGhvdCwgYnJpZ2h0IGJsdWUgc3RhciBmb3VuZCBpbiBhbiBhbmNpZW50IGdsb2J1bGFyIGNsdXN0ZXIgdGhhdCBsb29rcyBtdWNoIHlvdW5nZXIgdGhhbiBpdHMgbmVpZ2hib3JzLicsXG4gICAgYW5hbG9neTogJ0NyZWF0ZWQgd2hlbiB0d28gb2xkIHN0YXJzIG1lcmdlIG9yIHNpcGhvbiBmcmVzaCBmdWVsIGR1cmluZyBhIGNyb3dkZWQgY29yZSBlbmNvdW50ZXJcdTIwMTRnZXR0aW5nIGEgc2Vjb25kIHlvdXRoIScsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVF9XSVpBUkRTOiBSZWNvcmQ8c3RyaW5nLCBDb25jZXB0V2l6YXJkPiA9IHtcbiAgb3Blbl9jbHVzdGVyOiB7XG4gICAgaWQ6ICdvcGVuX2NsdXN0ZXInLFxuICAgIHRhZzogJ0dVSURFRCBDT1NNSUMgVE9VUiBcdTAwQjcgUEFSVCAxJyxcbiAgICB0aXRsZTogJ1dlbGNvbWUsIFN0ZWxsYXIgQXJjaGVvbG9naXN0IScsXG4gICAgYm9keUh0bWw6XG4gICAgICAnSVx1MjAxOW0gPHN0cm9uZz5Eci4gTHlyYTwvc3Ryb25nPi4gVG9kYXkgd2UgYXJlIGRhdGluZyBzdGFyIGNsdXN0ZXJzXHUyMDE0aHVnZSBmYW1pbGllcyBvZiBzdGFycyBib3JuIGF0IHRoZSBleGFjdCBzYW1lIHRpbWUhPGJyLz48YnIvPk91ciBmaXJzdCB0YXJnZXQgaXMgPHN0cm9uZz5NNDUgKFRoZSBQbGVpYWRlcyk8L3N0cm9uZz4sIGEgeW91bmcgPHNwYW4gY2xhc3M9XCJ2b2NhYi1pbmxpbmVcIiBkYXRhLXZvY2FiPVwib3Blbl9jbHVzdGVyXCI+T3BlbiBDbHVzdGVyPC9zcGFuPiB3cmFwcGVkIGluIGdsb3dpbmcgc2FwcGhpcmUgbmVidWxhIGR1c3QuIFRhcCBvciBzd2VlcCBhY3Jvc3Mgc3RhcnMgb24gdGhlIDxzdHJvbmc+Q29vcmRpbmF0ZSBSYWRhcjwvc3Ryb25nPiB0byBwbG90IHRoZW0gb250byB0aGUgPHNwYW4gY2xhc3M9XCJ2b2NhYi1pbmxpbmVcIiBkYXRhLXZvY2FiPVwiaHJfZGlhZ3JhbVwiPkgtUiBEaWFncmFtPC9zcGFuPi4nLFxuICAgIGZhY3Q6ICdSZWFsLVdvcmxkIFNraWxsOiBBc3Ryb25vbWVycyB1c2Ugc3BhY2UgdGVsZXNjb3BlcyBsaWtlIEdhaWEgdG8gbWVhc3VyZSBlYWNoIHN0YXJcdTIwMTlzIGNvbG9yICh0ZW1wZXJhdHVyZSkgYW5kIGJyaWdodG5lc3MgKGx1bWlub3NpdHkpIGJlZm9yZSBwbG90dGluZyBhbiBILVIgRGlhZ3JhbS4nLFxuICAgIGN0YUxhYmVsOiAnU1RBUlQgUkFEQVIgU0NBTicsXG4gIH0sXG4gIGhyX3R1cm5vZmY6IHtcbiAgICBpZDogJ2hyX3R1cm5vZmYnLFxuICAgIHRhZzogJ05FVyBDT05DRVBUIFx1MDBCNyBDT1NNSUMgQ0xPQ0snLFxuICAgIHRpdGxlOiAnRmluZCB0aGUgTWFpbi1TZXF1ZW5jZSBUdXJub2ZmIFBvaW50IScsXG4gICAgYm9keUh0bWw6XG4gICAgICAnR3JlYXQgc2NhbiEgTm90aWNlIGhvdyB0aGUgc3RhcnMgZm9ybSBhIGRpYWdvbmFsIGxpbmUgY2FsbGVkIHRoZSA8c3BhbiBjbGFzcz1cInZvY2FiLWlubGluZVwiIGRhdGEtdm9jYWI9XCJtYWluX3NlcXVlbmNlXCI+TWFpbiBTZXF1ZW5jZTwvc3Bhbj4sIHRoZW4gYmVuZCB1cCBhbmQgcmlnaHQgaW50byBSZWQgR2lhbnRzLjxici8+PGJyLz5CaWcgYmx1ZSBzdGFycyBidXJuIGZ1ZWwgZmFzdCBsaWtlIHJhY2UgY2Fycywgd2hpbGUgY29vbCByZWQgc3RhcnMgc2lwIGZ1ZWwgc2xvd2x5LiBUaGUgZXhhY3QgYmVuZFx1MjAxNHRoZSA8c3BhbiBjbGFzcz1cInZvY2FiLWlubGluZVwiIGRhdGEtdm9jYWI9XCJ0dXJub2ZmX3BvaW50XCI+VHVybm9mZiBQb2ludDwvc3Bhbj5cdTIwMTR0ZWxscyB1cyB0aGUgY2x1c3Rlclx1MjAxOXMgYWdlISBGb2xsb3cgdGhlIGdlbnRsZSA8c3Ryb25nPnNhcHBoaXJlIHB1bHNlPC9zdHJvbmc+IG9uIHRoZSBILVIgRGlhZ3JhbSBhbmQgdGFwIHRoYXQgdHVybm9mZiBzdGFyLicsXG4gICAgZmFjdDogJ0hpZ2hlciAmIGJsdWVyIHR1cm5vZmYgPSBZb3VuZ2VyIGNsdXN0ZXIgKGh1bmRyZWRzIG9mIG1pbGxpb25zIG9mIHllYXJzKS4gTG93ZXIgJiB5ZWxsb3dlciB0dXJub2ZmID0gQW5jaWVudCBjbHVzdGVyIChiaWxsaW9ucyBvZiB5ZWFycykhJyxcbiAgICBjdGFMYWJlbDogJ0ZJTkQgVFVSTk9GRiBTVEFSJyxcbiAgfSxcbiAgaXNvY2hyb25lX2FnZToge1xuICAgIGlkOiAnaXNvY2hyb25lX2FnZScsXG4gICAgdGFnOiAnTkVXIFRPT0wgXHUwMEI3IElTT0NIUk9ORSBDQUxJQlJBVElPTicsXG4gICAgdGl0bGU6ICdDbG9jayB0aGUgRXhhY3QgQWdlIScsXG4gICAgYm9keUh0bWw6XG4gICAgICAnWW91IGxvY2tlZCBvbnRvIHRoZSBUdXJub2ZmIFBvaW50ISBOb3cgZHJhZyB0aGUgPHN0cm9uZz5Jc29jaHJvbmUgQWdlIENsb2NrPC9zdHJvbmc+IHNsaWRlciBiZWxvdyB0aGUgSC1SIERpYWdyYW0uPGJyLz48YnIvPldhdGNoIHRoZSBkYXNoZWQgPHNwYW4gY2xhc3M9XCJ2b2NhYi1pbmxpbmVcIiBkYXRhLXZvY2FiPVwiaXNvY2hyb25lXCI+SXNvY2hyb25lIEN1cnZlPC9zcGFuPiBiZW5kIGFzIHlvdSBzbGlkZSBmcm9tIDEwMCBNaWxsaW9uIHRvIDEzIEJpbGxpb24gWWVhcnMuIEFsaWduIHRoZSBjdXJ2ZVx1MjAxOXMga25lZSByaWdodCB0aHJvdWdoIHlvdXIgdHVybm9mZiBzdGFyLCB0aGVuIHByZXNzIDxzdHJvbmc+TE9DSyBDTFVTVEVSIEFHRTwvc3Ryb25nPiEnLFxuICAgIGZhY3Q6ICdSZWFsIGFzdHJvcGh5c2ljaXN0cyBmaXQgY29tcHV0ZXItbW9kZWxlZCBpc29jaHJvbmUgY3VydmVzIHRvIHN0YXIgY2x1c3RlcnMgdG8gZGF0ZSB0aGUgTWlsa3kgV2F5IGl0c2VsZi4nLFxuICAgIGN0YUxhYmVsOiAnQ0FMSUJSQVRFIEFHRScsXG4gIH0sXG4gIGdsb2J1bGFyX2NsdXN0ZXI6IHtcbiAgICBpZDogJ2dsb2J1bGFyX2NsdXN0ZXInLFxuICAgIHRhZzogJ05FVyBTWVNURU0gXHUwMEI3IEFOQ0lFTlQgU1RBUiBISVZFUycsXG4gICAgdGl0bGU6ICdFbnRlcmluZyBhIDEyLUJpbGxpb24tWWVhciBHbG9idWxhciBIaXZlIScsXG4gICAgYm9keUh0bWw6XG4gICAgICAnV2hvYVx1MjAxNGxvb2sgYXQgdGhhdCBnb2xkZW4gZ2xvdyEgWW91XHUyMDE5dmUgcmVhY2hlZCB5b3VyIGZpcnN0IDxzcGFuIGNsYXNzPVwidm9jYWItaW5saW5lXCIgZGF0YS12b2NhYj1cImdsb2J1bGFyX2NsdXN0ZXJcIj5HbG9idWxhciBDbHVzdGVyPC9zcGFuPi48YnIvPjxici8+VW5saWtlIGxvb3NlIE9wZW4gQ2x1c3RlcnMgdGhhdCBkcmlmdCBhcGFydCwgR2xvYnVsYXIgQ2x1c3RlcnMgcGFjayA8c3Ryb25nPmh1bmRyZWRzIG9mIHRob3VzYW5kcyB0byBtaWxsaW9ucyBvZiBhbmNpZW50IHN0YXJzPC9zdHJvbmc+IGludG8gYSBkZW5zZSBzcGhlcmUuIFNjYW4gaXRzIHN0YXJzLCBub3RpY2UgaG93IGxvdyBhbmQgZ29sZGVuIGl0cyBUdXJub2ZmIFBvaW50IHNpdHMsIGFuZCB1bmxvY2sgdGhlIDxzdHJvbmc+Q29yZSBTdGFyLUV4Y2hhbmdlIFNpbXVsYXRvcjwvc3Ryb25nPiEnLFxuICAgIGZhY3Q6ICdJZiBFYXJ0aCBvcmJpdGVkIGEgc3RhciBuZWFyIHRoZSBjb3JlIG9mIE0xMyBvciBPbWVnYSBDZW50YXVyaSwgdGhvdXNhbmRzIG9mIG5lYXJieSBzdGFycyB3b3VsZCBtYWtlIG91ciBuaWdodCBza3kgYmxhemUgYXMgYnJpZ2h0IGFzIGRheWxpZ2h0IScsXG4gICAgY3RhTGFiZWw6ICdTQ0FOIEdMT0JVTEFSIEhJVkUnLFxuICB9LFxuICBzdGFyX2V4Y2hhbmdlOiB7XG4gICAgaWQ6ICdzdGFyX2V4Y2hhbmdlJyxcbiAgICB0YWc6ICdORVcgU0lNVUxBVE9SIFx1MDBCNyBDT1JFIERZTkFNSUNTJyxcbiAgICB0aXRsZTogJ0R5bmFtaWMgU3Rhci1FeGNoYW5nZSBFbmNvdW50ZXJzIScsXG4gICAgYm9keUh0bWw6XG4gICAgICAnSW5zaWRlIGEgY3Jvd2RlZCBnbG9idWxhciBjbHVzdGVyIGNvcmUsIHN0YXJzIHBhc3Mgc28gY2xvc2UgdGhhdCB0aGV5IHBlcmZvcm0gd2lsZCBncmF2aXRhdGlvbmFsIGRhbmNlcyBjYWxsZWQgPHNwYW4gY2xhc3M9XCJ2b2NhYi1pbmxpbmVcIiBkYXRhLXZvY2FiPVwic3Rhcl9leGNoYW5nZVwiPlN0YXItRXhjaGFuZ2UgRW5jb3VudGVyczwvc3Bhbj4hPGJyLz48YnIvPlByZXNzIDxzdHJvbmc+TGF1bmNoIEludHJ1ZGVyIFN0YXI8L3N0cm9uZz4gKG9yIGRyYWcgb24gdGhlIHJhZGFyKSB0byBzZW5kIGEgc3RhciB0b3dhcmQgdGhlIGNlbnRyYWwgYmluYXJ5IHBhaXIuIFN3aXRjaCBiZXR3ZWVuIDxzdHJvbmc+RGVuc2UgR2xvYnVsYXIgQ29yZTwvc3Ryb25nPiBhbmQgPHN0cm9uZz5Mb29zZSBPcGVuIENsdXN0ZXI8L3N0cm9uZz4gdG8gY29tcGFyZSB3aHkgZ2xvYnVsYXIgaGl2ZXMgc3RheSBib3VuZCB3aGlsZSBvcGVuIGNsdXN0ZXJzIGRpc3BlcnNlIScsXG4gICAgZmFjdDogJ0JvbnVzOiBDbG9zZSBjb2xsaXNpb25zIGluIGNyb3dkZWQgZ2xvYnVsYXIgY29yZXMgY2FuIG1lcmdlIG9sZCBzdGFycyBpbnRvIGhvdCwgYnJpZ2h0IFwiQmx1ZSBTdHJhZ2dsZXJzXCIhJyxcbiAgICBjdGFMYWJlbDogJ1JVTiBDT1JFIFNJTVVMQVRPUicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgTUlMRVNUT05FUzogTWlsZXN0b25lW10gPSBbXG4gIHsgaWQ6ICdtMScsIHRpdGxlOiAnU3RhcmdhemVyJywgbWluUnA6IDAsIGRlc2NyaXB0aW9uOiAnQmVnaW5uaW5nIHlvdXIgam91cm5leSBhcyBhIFN0ZWxsYXIgQXJjaGVvbG9naXN0LicgfSxcbiAgeyBpZDogJ20yJywgdGl0bGU6ICdDbHVzdGVyIFNjb3V0JywgbWluUnA6IDIyMCwgZGVzY3JpcHRpb246ICdEYXRlZCB5b3VyIGZpcnN0IE9wZW4gQ2x1c3RlciB1c2luZyB0aGUgSC1SIHR1cm5vZmYgY2xvY2suJyB9LFxuICB7IGlkOiAnbTMnLCB0aXRsZTogJ0lzb2Nocm9uZSBBbmFseXN0JywgbWluUnA6IDU1MCwgZGVzY3JpcHRpb246ICdNYXN0ZXJlZCBtYXRjaGluZyBpc29jaHJvbmUgY3VydmVzIGFjcm9zcyBvcGVuIGNsdXN0ZXJzLicgfSxcbiAgeyBpZDogJ200JywgdGl0bGU6ICdDb3JlIER5bmFtaWNpc3QnLCBtaW5ScDogOTUwLCBkZXNjcmlwdGlvbjogJ1VubG9ja2VkIGFuY2llbnQgR2xvYnVsYXIgQ2x1c3RlcnMgJiBjb3JlIHN0YXIgZXhjaGFuZ2VzLicgfSxcbiAgeyBpZDogJ201JywgdGl0bGU6ICdNYXN0ZXIgQXJjaGVvbG9naXN0JywgbWluUnA6IDE0MDAsIGRlc2NyaXB0aW9uOiAnRGF0ZWQgY29zbWljIHN0YXIgaGl2ZXMgZnJvbSAxMTUgTWlsbGlvbiB0byAxMyBCaWxsaW9uIFllYXJzIScgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRNaWxlc3RvbmVGb3JScChycDogbnVtYmVyKTogTWlsZXN0b25lIHtcbiAgbGV0IGN1cnJlbnQgPSBNSUxFU1RPTkVTWzBdO1xuICBmb3IgKGNvbnN0IG0gb2YgTUlMRVNUT05FUykge1xuICAgIGlmIChycCA+PSBtLm1pblJwKSBjdXJyZW50ID0gbTtcbiAgfVxuICByZXR1cm4gY3VycmVudDtcbn1cblxuLyoqIEZvcm1hdCBhZ2UgaW4gR3lyICgwLjEgdG8gMTMuNSkgaW50byBmcmllbmRseSBLLTEyIHRleHQgKi9cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRBZ2VHeXIoYWdlR3lyOiBudW1iZXIpOiBzdHJpbmcge1xuICBpZiAoYWdlR3lyIDwgMC45OTUpIHtcbiAgICBjb25zdCBteXIgPSBNYXRoLnJvdW5kKGFnZUd5ciAqIDEwMDApO1xuICAgIHJldHVybiBgJHtteXJ9IE1pbGxpb24gWWVhcnNgO1xuICB9XG4gIHJldHVybiBgJHthZ2VHeXIudG9GaXhlZCgxKX0gQmlsbGlvbiBZZWFyc2A7XG59XG5cbi8qKiBDb252ZXJ0IHNsaWRlciBbMC4uMTAwXSA8LT4gbG9nYXJpdGhtaWMgYWdlR3lyIFswLjEgLi4gMTMuNV0gKi9cbmV4cG9ydCBmdW5jdGlvbiBzbGlkZXJUb0FnZUd5cihzbGlkZXJWYWw6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IHQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBzbGlkZXJWYWwgLyAxMDApKTtcbiAgY29uc3QgbWluTG9nID0gTWF0aC5sb2cxMCgwLjEpO1xuICBjb25zdCBtYXhMb2cgPSBNYXRoLmxvZzEwKDEzLjUpO1xuICByZXR1cm4gTWF0aC5wb3coMTAsIG1pbkxvZyArIHQgKiAobWF4TG9nIC0gbWluTG9nKSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBhZ2VHeXJUb1NsaWRlcihhZ2VHeXI6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLjEsIE1hdGgubWluKDEzLjUsIGFnZUd5cikpO1xuICBjb25zdCBtaW5Mb2cgPSBNYXRoLmxvZzEwKDAuMSk7XG4gIGNvbnN0IG1heExvZyA9IE1hdGgubG9nMTAoMTMuNSk7XG4gIHJldHVybiAoKE1hdGgubG9nMTAoY2xhbXBlZCkgLSBtaW5Mb2cpIC8gKG1heExvZyAtIG1pbkxvZykpICogMTAwO1xufVxuXG4vKiogTWFwIHRlbXBlcmF0dXJlIChLKSB0byBzcGVjdHJhbCBzdGFyIGhleCBjb2xvciAqL1xuZXhwb3J0IGZ1bmN0aW9uIHRlbXBUb1N0YXJDb2xvcih0ZW1wSzogbnVtYmVyKTogc3RyaW5nIHtcbiAgaWYgKHRlbXBLID49IDE2MDAwKSByZXR1cm4gJyM3ZWM4ZmYnO1xuICBpZiAodGVtcEsgPj0gMTA1MDApIHJldHVybiAnI2E4ZGJmZic7XG4gIGlmICh0ZW1wSyA+PSA3ODAwKSByZXR1cm4gJyNlNGYxZmYnO1xuICBpZiAodGVtcEsgPj0gNjIwMCkgcmV0dXJuICcjZmZmNWQ2JztcbiAgaWYgKHRlbXBLID49IDUxMDApIHJldHVybiAnI2ZmZDc4NCc7XG4gIGlmICh0ZW1wSyA+PSA0MDAwKSByZXR1cm4gJyNmZmFiNWMnO1xuICByZXR1cm4gJyNmZjc1NTInO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdGVtcFRvU3BlY3RyYWwodGVtcEs6IG51bWJlcik6IFN0YXJOb2RlWydzcGVjdHJhbCddIHtcbiAgaWYgKHRlbXBLID49IDIyMDAwKSByZXR1cm4gJ08nO1xuICBpZiAodGVtcEsgPj0gMTA1MDApIHJldHVybiAnQic7XG4gIGlmICh0ZW1wSyA+PSA3NTAwKSByZXR1cm4gJ0EnO1xuICBpZiAodGVtcEsgPj0gNjAwMCkgcmV0dXJuICdGJztcbiAgaWYgKHRlbXBLID49IDUyMDApIHJldHVybiAnRyc7XG4gIGlmICh0ZW1wSyA+PSAzODAwKSByZXR1cm4gJ0snO1xuICByZXR1cm4gJ00nO1xufVxuXG4vKipcbiAqIENvbXB1dGUgYXBwcm94aW1hdGUgdHVybm9mZiB0ZW1wZXJhdHVyZSAoSykgYW5kIGx1bWlub3NpdHkgKExzdW4pXG4gKiBmb3IgYW55IGNsdXN0ZXIgYWdlIGluIEd5ciAoMC4xIHRvIDEzLjUpIHVzaW5nIHJlYWxpc3RpYyBzdGVsbGFyIGxpZmV0aW1lIHNjYWxpbmc6XG4gKiB0X21zIH4gTV4tMi41LCBMIH4gTV4zLjUsIFQgfiBNXjAuNjUuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRUdXJub2ZmRm9yQWdlKGFnZUd5cjogbnVtYmVyKTogeyB0ZW1wSzogbnVtYmVyOyBsdW06IG51bWJlciB9IHtcbiAgLy8gQ2FsaWJyYXRpb24gYW5jaG9yczpcbiAgLy8gMC4xMTUgR3lyIC0+IFQ9MTQ1MDAgSywgTD0zODBcbiAgLy8gMC42NSBHeXIgIC0+IFQ9ODYwMCBLLCAgTD0zNlxuICAvLyA0LjAgR3lyICAgLT4gVD02MTUwIEssICBMPTMuOFxuICAvLyAxMi41IEd5ciAgLT4gVD01NjUwIEssICBMPTEuNVxuICAvLyAxMy4wIEd5ciAgLT4gVD01NTAwIEssICBMPTEuMjVcbiAgY29uc3QgbG9nQSA9IE1hdGgubG9nMTAoTWF0aC5tYXgoMC4wOCwgTWF0aC5taW4oMTQsIGFnZUd5cikpKTtcbiAgLy8gU21vb3RoIHBpZWNld2lzZSAvIHBvd2VyIGZpdFxuICBjb25zdCBsdW0gPSBNYXRoLnBvdygxMCwgMS40MSAtIDEuMTkgKiBsb2dBKTtcbiAgLy8gVGVtcCBkcm9wcyBzdGVlcGx5IGZyb20gMTUwMDBLIGF0IDAuMSBHeXIgdG8gfjU1MDBLIGF0IDEzIEd5clxuICBjb25zdCBmcmFjID0gKGxvZ0EgLSBNYXRoLmxvZzEwKDAuMSkpIC8gKE1hdGgubG9nMTAoMTMuNSkgLSBNYXRoLmxvZzEwKDAuMSkpO1xuICBjb25zdCB0ZW1wSyA9IDU0NTAgKyA5NjAwICogTWF0aC5wb3coMSAtIE1hdGgubWF4KDAsIE1hdGgubWluKDEsIGZyYWMpKSwgMi4zNSk7XG4gIHJldHVybiB7IHRlbXBLLCBsdW06IE1hdGgubWF4KDAuOSwgTWF0aC5taW4oMTUwMCwgbHVtKSkgfTtcbn1cblxuLyoqXG4gKiBHZW5lcmF0ZSBzbW9vdGggSXNvY2hyb25lIGN1cnZlIHBvaW50cyAodGVtcEssIGx1bSkgZm9yIHRoZSBILVIgRGlhZ3JhbVxuICogZnJvbSBjb29sIHJlZCBtYWluLXNlcXVlbmNlIGR3YXJmcyAtPiB0dXJub2ZmIGtuZWUgLT4gcmVkIGdpYW50IGJyYW5jaC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdldElzb2Nocm9uZVBvaW50cyhhZ2VHeXI6IG51bWJlcik6IEFycmF5PHsgdGVtcEs6IG51bWJlcjsgbHVtOiBudW1iZXIgfT4ge1xuICBjb25zdCBwdHM6IEFycmF5PHsgdGVtcEs6IG51bWJlcjsgbHVtOiBudW1iZXIgfT4gPSBbXTtcbiAgY29uc3QgdG8gPSBnZXRUdXJub2ZmRm9yQWdlKGFnZUd5cik7XG5cbiAgLy8gMS4gTWFpbiBzZXF1ZW5jZSBmcm9tIDMyMDAgSyB1cCB0byB0dXJub2ZmIHRlbXBcbiAgY29uc3QgbXNTdGVwcyA9IDE4O1xuICBjb25zdCBtaW5UID0gMzMwMDtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPD0gbXNTdGVwczsgaSsrKSB7XG4gICAgY29uc3QgZiA9IGkgLyBtc1N0ZXBzO1xuICAgIGNvbnN0IHRlbXBLID0gbWluVCArICh0by50ZW1wSyAtIG1pblQpICogZjtcbiAgICAvLyBNYWluIHNlcXVlbmNlIEwgc2NhbGVzIHJvdWdobHkgYXMgKFQgLyA1Nzc4KV41LjQgbmVhciBzb2xhciwgc3RlZXBlciBhdCBoaWdoIFRcbiAgICBjb25zdCBiYXNlTHVtID0gTWF0aC5wb3codGVtcEsgLyA1Nzc4LCA1LjEpO1xuICAgIC8vIEJsZW5kIHNtb290aGx5IGludG8gZXhhY3QgdHVybm9mZiBsdW0gbmVhciBmID0gMVxuICAgIGNvbnN0IGJsZW5kID0gTWF0aC5wb3coZiwgMyk7XG4gICAgY29uc3QgbHVtID0gYmFzZUx1bSAqICgxIC0gYmxlbmQpICsgdG8ubHVtICogYmxlbmQ7XG4gICAgcHRzLnB1c2goeyB0ZW1wSywgbHVtOiBNYXRoLm1heCgwLjA0LCBsdW0pIH0pO1xuICB9XG5cbiAgLy8gMi4gU3ViZ2lhbnQgJiBSZWQgR2lhbnQgYnJhbmNoIGN1cnZpbmcgcmlnaHQgKGNvb2xlcikgYW5kIHVwd2FyZCAoYnJpZ2h0ZXIpXG4gIGNvbnN0IHJnYlN0ZXBzID0gMTI7XG4gIGNvbnN0IHBlYWtMdW0gPSBhZ2VHeXIgPiAyID8gNDYwIDogOTUwO1xuICBjb25zdCByZ2JFbmRUZW1wID0gMzc1MDtcbiAgZm9yIChsZXQgaSA9IDE7IGkgPD0gcmdiU3RlcHM7IGkrKykge1xuICAgIGNvbnN0IGYgPSBpIC8gcmdiU3RlcHM7XG4gICAgLy8gUmFwaWRseSBjb29sIGFjcm9zcyB0aGUgc3ViZ2lhbnQgZ2FwIHRvd2FyZCB+NDgwMEssIHRoZW4gY2xpbWIgdXAgdGhlIFJlZCBHaWFudCBicmFuY2hcbiAgICBjb25zdCBzdWJnaWFudFQgPSBNYXRoLm1pbih0by50ZW1wSywgNTA1MCk7XG4gICAgY29uc3QgdGVtcEsgPVxuICAgICAgZiA8IDAuNDVcbiAgICAgICAgPyB0by50ZW1wSyArIChzdWJnaWFudFQgLSB0by50ZW1wSykgKiAoZiAvIDAuNDUpXG4gICAgICAgIDogc3ViZ2lhbnRUICsgKHJnYkVuZFRlbXAgLSBzdWJnaWFudFQpICogKChmIC0gMC40NSkgLyAwLjU1KTtcbiAgICBjb25zdCBsdW0gPVxuICAgICAgZiA8IDAuNDVcbiAgICAgICAgPyB0by5sdW0gKiAoMSArIDAuMzUgKiAoZiAvIDAuNDUpKVxuICAgICAgICA6ICh0by5sdW0gKiAxLjM1KSAqIE1hdGgucG93KHBlYWtMdW0gLyBNYXRoLm1heCgxLCB0by5sdW0gKiAxLjM1KSwgKGYgLSAwLjQ1KSAvIDAuNTUpO1xuICAgIHB0cy5wdXNoKHsgdGVtcEs6IE1hdGgubWF4KDM0NTAsIHRlbXBLKSwgbHVtOiBNYXRoLm1pbigyODAwLCBsdW0pIH0pO1xuICB9XG5cbiAgcmV0dXJuIHB0cztcbn1cblxuLyoqIERldGVybWluaXN0aWMgUFJORyAoTXVsYmVycnkzMikgKi9cbmZ1bmN0aW9uIG11bGJlcnJ5MzIoc2VlZDogbnVtYmVyKTogKCkgPT4gbnVtYmVyIHtcbiAgbGV0IGEgPSBzZWVkID4+PiAwO1xuICByZXR1cm4gKCkgPT4ge1xuICAgIGEgfD0gMDtcbiAgICBhID0gKGEgKyAweDZkMmI3OWY1KSB8IDA7XG4gICAgbGV0IHQgPSBNYXRoLmltdWwoYSBeIChhID4+PiAxNSksIDEgfCBhKTtcbiAgICB0ID0gKHQgKyBNYXRoLmltdWwodCBeICh0ID4+PiA3KSwgNjEgfCB0KSkgXiB0O1xuICAgIHJldHVybiAoKHQgXiAodCA+Pj4gMTQpKSA+Pj4gMCkgLyA0Mjk0OTY3Mjk2O1xuICB9O1xufVxuXG4vKiogQnVpbGQgZGV0ZXJtaW5pc3RpYyBzY2FubmFibGUgc3RhciBwb3B1bGF0aW9uIGZvciBhIGNsdXN0ZXIgKi9cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZUNsdXN0ZXJTdGFycyhjbHVzdGVyOiBDbHVzdGVyRGF0YSk6IFN0YXJOb2RlW10ge1xuICBjb25zdCByYW5kID0gbXVsYmVycnkzMihjbHVzdGVyLnNlZWQpO1xuICBjb25zdCBzdGFyczogU3Rhck5vZGVbXSA9IFtdO1xuICBjb25zdCBpc0dsb2J1bGFyID0gY2x1c3Rlci50eXBlID09PSAnZ2xvYnVsYXInO1xuICBjb25zdCB0byA9IHsgdGVtcEs6IGNsdXN0ZXIudHVybm9mZlRlbXBLLCBsdW06IGNsdXN0ZXIudHVybm9mZkx1bSB9O1xuXG4gIC8vIEhlbHBlciB0byBwbGFjZSByYWRhciBjb29yZGluYXRlczogb3BlbiA9IGxvb3NlL3NwcmVhZCwgZ2xvYnVsYXIgPSBkZW5zZSBjZW50cmFsIHNwaGVyZVxuICBjb25zdCBwbGFjZUNvb3JkID0gKHByZWZlckNvcmUgPSBmYWxzZSk6IHsgcng6IG51bWJlcjsgcnk6IG51bWJlciB9ID0+IHtcbiAgICBjb25zdCBhbmdsZSA9IHJhbmQoKSAqIE1hdGguUEkgKiAyO1xuICAgIGNvbnN0IHUgPSByYW5kKCk7XG4gICAgY29uc3QgcmFkaXVzID0gaXNHbG9idWxhclxuICAgICAgPyAocHJlZmVyQ29yZSA/IDAuMDggKyB1ICogMC4zNCA6IDAuMSArIE1hdGgucG93KHUsIDEuNTUpICogMC43NilcbiAgICAgIDogKHByZWZlckNvcmUgPyAwLjEyICsgdSAqIDAuNDggOiAwLjE0ICsgTWF0aC5zcXJ0KHUpICogMC43Mik7XG4gICAgcmV0dXJuIHtcbiAgICAgIHJ4OiBNYXRoLmNvcyhhbmdsZSkgKiByYWRpdXMsXG4gICAgICByeTogTWF0aC5zaW4oYW5nbGUpICogcmFkaXVzLFxuICAgIH07XG4gIH07XG5cbiAgLy8gMS4gRXhhY3QgVHVybm9mZiBQb2ludCBTdGFyIChoaWdobGlnaHRlZCBkdXJpbmcgdHV0b3JpYWwpXG4gIGNvbnN0IHRvUG9zID0gcGxhY2VDb29yZCh0cnVlKTtcbiAgc3RhcnMucHVzaCh7XG4gICAgaWQ6IGAke2NsdXN0ZXIuaWR9X3R1cm5vZmZgLFxuICAgIGxhYmVsOiBgJHtjbHVzdGVyLm5hbWUuc3BsaXQoJyAnKVswXX0tVE9gLFxuICAgIHJ4OiB0b1Bvcy5yeCxcbiAgICByeTogdG9Qb3MucnksXG4gICAgdGVtcEs6IHRvLnRlbXBLLFxuICAgIGx1bTogdG8ubHVtLFxuICAgIHNpemU6IGlzR2xvYnVsYXIgPyA1LjIgOiA2LjQsXG4gICAgc3BlY3RyYWw6IHRlbXBUb1NwZWN0cmFsKHRvLnRlbXBLKSxcbiAgICByb2xlOiAndHVybm9mZicsXG4gICAgcGxvdHRlZDogZmFsc2UsXG4gIH0pO1xuXG4gIC8vIDIuIE1haW4gU2VxdWVuY2UgU3RhcnMgYmVsb3cgdGhlIHR1cm5vZmYgKDExIHN0YXJzKVxuICBjb25zdCBtc0NvdW50ID0gMTE7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgbXNDb3VudDsgaSsrKSB7XG4gICAgY29uc3QgZnJhYyA9IDAuMDggKyAoaSAvIChtc0NvdW50IC0gMSkpICogMC44NDtcbiAgICBjb25zdCB0ZW1wSyA9IDM0NTAgKyAodG8udGVtcEsgLSAzNDUwKSAqIGZyYWMgKyAocmFuZCgpIC0gMC41KSAqIDI2MDtcbiAgICBjb25zdCBjbGFtcGVkVCA9IE1hdGgubWF4KDMzMDAsIE1hdGgubWluKHRvLnRlbXBLIC0gMjIwLCB0ZW1wSykpO1xuICAgIGNvbnN0IGJhc2VMdW0gPSBNYXRoLnBvdyhjbGFtcGVkVCAvIDU3NzgsIDUuMSk7XG4gICAgY29uc3QgYmxlbmQgPSBNYXRoLnBvdyhmcmFjLCAzKTtcbiAgICBjb25zdCBsdW0gPSAoYmFzZUx1bSAqICgxIC0gYmxlbmQpICsgdG8ubHVtICogYmxlbmQpICogKDAuODIgKyByYW5kKCkgKiAwLjM2KTtcbiAgICBjb25zdCBwb3MgPSBwbGFjZUNvb3JkKGZhbHNlKTtcbiAgICBzdGFycy5wdXNoKHtcbiAgICAgIGlkOiBgJHtjbHVzdGVyLmlkfV9tc18ke2l9YCxcbiAgICAgIGxhYmVsOiBgUy0kezEwICsgaX1gLFxuICAgICAgcng6IHBvcy5yeCxcbiAgICAgIHJ5OiBwb3MucnksXG4gICAgICB0ZW1wSzogY2xhbXBlZFQsXG4gICAgICBsdW06IE1hdGgubWF4KDAuMDUsIGx1bSksXG4gICAgICBzaXplOiAzLjQgKyBmcmFjICogMi40LFxuICAgICAgc3BlY3RyYWw6IHRlbXBUb1NwZWN0cmFsKGNsYW1wZWRUKSxcbiAgICAgIHJvbGU6ICdtYWluX3NlcXVlbmNlJyxcbiAgICAgIHBsb3R0ZWQ6IGZhbHNlLFxuICAgIH0pO1xuICB9XG5cbiAgLy8gMy4gUmVkIEdpYW50IEJyYW5jaCBTdGFycyAoNCBmb3Igb3BlbiwgNiBmb3IgZ2xvYnVsYXIpXG4gIGNvbnN0IHJnYkNvdW50ID0gaXNHbG9idWxhciA/IDYgOiA0O1xuICBmb3IgKGxldCBpID0gMDsgaSA8IHJnYkNvdW50OyBpKyspIHtcbiAgICBjb25zdCBmID0gMC4yICsgKGkgLyBNYXRoLm1heCgxLCByZ2JDb3VudCAtIDEpKSAqIDAuNzg7XG4gICAgY29uc3QgdGVtcEsgPSBNYXRoLm1heCgzNTUwLCBNYXRoLm1pbih0by50ZW1wSyAtIDU1MCwgNTA1MCAtIGYgKiAxMjUwICsgKHJhbmQoKSAtIDAuNSkgKiAyNDApKTtcbiAgICBjb25zdCBwZWFrTHVtID0gaXNHbG9idWxhciA/IDQ2MCA6IDk1MDtcbiAgICBjb25zdCBsdW0gPSB0by5sdW0gKiBNYXRoLnBvdyhwZWFrTHVtIC8gTWF0aC5tYXgoMSwgdG8ubHVtKSwgZikgKiAoMC44NSArIHJhbmQoKSAqIDAuMyk7XG4gICAgY29uc3QgcG9zID0gcGxhY2VDb29yZCh0cnVlKTtcbiAgICBzdGFycy5wdXNoKHtcbiAgICAgIGlkOiBgJHtjbHVzdGVyLmlkfV9yZ2JfJHtpfWAsXG4gICAgICBsYWJlbDogYFJHLSR7aSArIDF9YCxcbiAgICAgIHJ4OiBwb3MucngsXG4gICAgICByeTogcG9zLnJ5LFxuICAgICAgdGVtcEssXG4gICAgICBsdW06IE1hdGgubWluKDI2MDAsIGx1bSksXG4gICAgICBzaXplOiA1LjAgKyBmICogMi4yLFxuICAgICAgc3BlY3RyYWw6IHRlbXBUb1NwZWN0cmFsKHRlbXBLKSxcbiAgICAgIHJvbGU6ICdyZWRfZ2lhbnQnLFxuICAgICAgcGxvdHRlZDogZmFsc2UsXG4gICAgfSk7XG4gIH1cblxuICAvLyA0LiBCbHVlIFN0cmFnZ2xlcnMgaW4gYW5jaWVudCBHbG9idWxhciBDbHVzdGVycyAoMiBzdGFycyBpbiA0NyBUdWMgLyBPbWVnYSBDZW4pXG4gIGlmIChpc0dsb2J1bGFyICYmIGNsdXN0ZXIuYWdlR3lyID49IDEyLjApIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI7IGkrKykge1xuICAgICAgY29uc3QgcG9zID0gcGxhY2VDb29yZCh0cnVlKTtcbiAgICAgIGNvbnN0IHRlbXBLID0gODIwMCArIHJhbmQoKSAqIDI0MDA7XG4gICAgICBjb25zdCBsdW0gPSAxOCArIHJhbmQoKSAqIDI2O1xuICAgICAgc3RhcnMucHVzaCh7XG4gICAgICAgIGlkOiBgJHtjbHVzdGVyLmlkfV9ic18ke2l9YCxcbiAgICAgICAgbGFiZWw6IGBCUy0ke2kgKyAxfWAsXG4gICAgICAgIHJ4OiBwb3MucngsXG4gICAgICAgIHJ5OiBwb3MucnksXG4gICAgICAgIHRlbXBLLFxuICAgICAgICBsdW0sXG4gICAgICAgIHNpemU6IDQuOCxcbiAgICAgICAgc3BlY3RyYWw6IHRlbXBUb1NwZWN0cmFsKHRlbXBLKSxcbiAgICAgICAgcm9sZTogJ2JsdWVfc3RyYWdnbGVyJyxcbiAgICAgICAgcGxvdHRlZDogZmFsc2UsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICByZXR1cm4gc3RhcnM7XG59XG4iLCAiaW1wb3J0IHsgZ2V0SXNvY2hyb25lUG9pbnRzLCBnZXRUdXJub2ZmRm9yQWdlLCB0ZW1wVG9TdGFyQ29sb3IgfSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHR5cGUgeyBDbHVzdGVyUGhhc2UsIFN0YXJOb2RlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSFJDYWxsYmFja3Mge1xuICBvblNlbGVjdFN0YXI6IChzdGFyOiBTdGFyTm9kZSkgPT4gdm9pZDtcbiAgb25Ib3ZlclN0YXI6IChzdGFyOiBTdGFyTm9kZSB8IG51bGwpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBIUkNhbnZhcyB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IEhSQ2FsbGJhY2tzO1xuXG4gIHByaXZhdGUgd2lkdGggPSAzODA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gMzAwO1xuICBwcml2YXRlIGRwciA9IDE7XG5cbiAgcHJpdmF0ZSBzdGFyczogU3Rhck5vZGVbXSA9IFtdO1xuICBwcml2YXRlIGhvdmVyZWRTdGFySWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNlbGVjdGVkVHVybm9mZklkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwaGFzZTogQ2x1c3RlclBoYXNlID0gJ3NjYW4nO1xuICBwcml2YXRlIHNob3dTYXBwaGlyZUhpbnQgPSB0cnVlO1xuICBwcml2YXRlIGVzdGltYXRlZEFnZUd5ciA9IDAuMTU7XG4gIHByaXZhdGUgdGltZSA9IDA7XG5cbiAgLy8gQXhpcyBib3VuZHMgKGF1dGhlbnRpYyBILVIgZGlhZ3JhbTogaG90IGxlZnQgLT4gY29vbCByaWdodCwgZGltIGJvdHRvbSAtPiBicmlnaHQgdG9wKVxuICBwcml2YXRlIHJlYWRvbmx5IG1pblRlbXBMb2cgPSBNYXRoLmxvZzEwKDMwMDApO1xuICBwcml2YXRlIHJlYWRvbmx5IG1heFRlbXBMb2cgPSBNYXRoLmxvZzEwKDIyMDAwKTtcbiAgcHJpdmF0ZSByZWFkb25seSBtaW5MdW1Mb2cgPSBNYXRoLmxvZzEwKDAuMDMpO1xuICBwcml2YXRlIHJlYWRvbmx5IG1heEx1bUxvZyA9IE1hdGgubG9nMTAoMzIwMCk7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCwgY2FsbGJhY2tzOiBIUkNhbGxiYWNrcykge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJzJEIGNvbnRleHQgdW5hdmFpbGFibGUgZm9yIEgtUiBjYW52YXMnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHVibGljIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgaWYgKHJlY3Qud2lkdGggPD0gMCB8fCByZWN0LmhlaWdodCA8PSAwKSByZXR1cm47XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gcmVjdC53aWR0aDtcbiAgICB0aGlzLmhlaWdodCA9IHJlY3QuaGVpZ2h0O1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gIH1cblxuICBwdWJsaWMgc2V0U3RhdGUocGFyYW1zOiB7XG4gICAgc3RhcnM6IFN0YXJOb2RlW107XG4gICAgcGhhc2U6IENsdXN0ZXJQaGFzZTtcbiAgICBzZWxlY3RlZFR1cm5vZmZJZDogc3RyaW5nIHwgbnVsbDtcbiAgICBzaG93U2FwcGhpcmVIaW50OiBib29sZWFuO1xuICAgIGVzdGltYXRlZEFnZUd5cjogbnVtYmVyO1xuICB9KTogdm9pZCB7XG4gICAgdGhpcy5zdGFycyA9IHBhcmFtcy5zdGFycztcbiAgICB0aGlzLnBoYXNlID0gcGFyYW1zLnBoYXNlO1xuICAgIHRoaXMuc2VsZWN0ZWRUdXJub2ZmSWQgPSBwYXJhbXMuc2VsZWN0ZWRUdXJub2ZmSWQ7XG4gICAgdGhpcy5zaG93U2FwcGhpcmVIaW50ID0gcGFyYW1zLnNob3dTYXBwaGlyZUhpbnQ7XG4gICAgdGhpcy5lc3RpbWF0ZWRBZ2VHeXIgPSBwYXJhbXMuZXN0aW1hdGVkQWdlR3lyO1xuICB9XG5cbiAgcHVibGljIHNldEhvdmVyZWRTdGFySWQoaWQ6IHN0cmluZyB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLmhvdmVyZWRTdGFySWQgPSBpZDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0UGxvdEJveCgpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB3OiBudW1iZXI7IGg6IG51bWJlciB9IHtcbiAgICBjb25zdCBwYWRMZWZ0ID0gNDg7XG4gICAgY29uc3QgcGFkUmlnaHQgPSAxODtcbiAgICBjb25zdCBwYWRUb3AgPSAyNDtcbiAgICBjb25zdCBwYWRCb3R0b20gPSAzODtcbiAgICByZXR1cm4ge1xuICAgICAgeDogcGFkTGVmdCxcbiAgICAgIHk6IHBhZFRvcCxcbiAgICAgIHc6IE1hdGgubWF4KDgwLCB0aGlzLndpZHRoIC0gcGFkTGVmdCAtIHBhZFJpZ2h0KSxcbiAgICAgIGg6IE1hdGgubWF4KDgwLCB0aGlzLmhlaWdodCAtIHBhZFRvcCAtIHBhZEJvdHRvbSksXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhclRvUGl4ZWwodGVtcEs6IG51bWJlciwgbHVtOiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IGJveCA9IHRoaXMuZ2V0UGxvdEJveCgpO1xuICAgIGNvbnN0IHRMb2cgPSBNYXRoLmxvZzEwKE1hdGgubWF4KDMwMDAsIE1hdGgubWluKDIyMDAwLCB0ZW1wSykpKTtcbiAgICBjb25zdCBsTG9nID0gTWF0aC5sb2cxMChNYXRoLm1heCgwLjAzLCBNYXRoLm1pbigzMjAwLCBsdW0pKSk7XG4gICAgLy8gSG90IChtYXhUZW1wTG9nKSBvbiBMRUZULCBDb29sIChtaW5UZW1wTG9nKSBvbiBSSUdIVFxuICAgIGNvbnN0IG54ID0gKHRoaXMubWF4VGVtcExvZyAtIHRMb2cpIC8gKHRoaXMubWF4VGVtcExvZyAtIHRoaXMubWluVGVtcExvZyk7XG4gICAgLy8gQnJpZ2h0IChtYXhMdW1Mb2cpIGF0IFRPUCwgRGltIChtaW5MdW1Mb2cpIGF0IEJPVFRPTVxuICAgIGNvbnN0IG55ID0gKHRoaXMubWF4THVtTG9nIC0gbExvZykgLyAodGhpcy5tYXhMdW1Mb2cgLSB0aGlzLm1pbkx1bUxvZyk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IGJveC54ICsgbnggKiBib3gudyxcbiAgICAgIHk6IGJveC55ICsgbnkgKiBib3guaCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5kTmVhcmVzdFBsb3R0ZWRTdGFyKHB4OiBudW1iZXIsIHB5OiBudW1iZXIsIG1heERpc3QgPSAyNik6IFN0YXJOb2RlIHwgbnVsbCB7XG4gICAgbGV0IGJlc3Q6IFN0YXJOb2RlIHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3REMiA9IG1heERpc3QgKiBtYXhEaXN0O1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnN0YXJzKSB7XG4gICAgICBpZiAoIXMucGxvdHRlZCkgY29udGludWU7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLnN0YXJUb1BpeGVsKHMudGVtcEssIHMubHVtKTtcbiAgICAgIGNvbnN0IGR4ID0gcG9zLnggLSBweDtcbiAgICAgIGNvbnN0IGR5ID0gcG9zLnkgLSBweTtcbiAgICAgIGNvbnN0IGQyID0gZHggKiBkeCArIGR5ICogZHk7XG4gICAgICBpZiAoZDIgPCBiZXN0RDIpIHtcbiAgICAgICAgYmVzdEQyID0gZDI7XG4gICAgICAgIGJlc3QgPSBzO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gYmVzdDtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBjb25zdCBweCA9IGUuY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgICAgIGNvbnN0IHB5ID0gZS5jbGllbnRZIC0gcmVjdC50b3A7XG4gICAgICBjb25zdCBoaXQgPSB0aGlzLmZpbmROZWFyZXN0UGxvdHRlZFN0YXIocHgsIHB5LCAzMCk7XG4gICAgICBpZiAoaGl0KSB7XG4gICAgICAgIHRoaXMuaG92ZXJlZFN0YXJJZCA9IGhpdC5pZDtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25Ib3ZlclN0YXIoaGl0KTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TZWxlY3RTdGFyKGhpdCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB7XG4gICAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBjb25zdCBweCA9IGUuY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgICAgIGNvbnN0IHB5ID0gZS5jbGllbnRZIC0gcmVjdC50b3A7XG4gICAgICBjb25zdCBoaXQgPSB0aGlzLmZpbmROZWFyZXN0UGxvdHRlZFN0YXIocHgsIHB5LCAyNCk7XG4gICAgICBjb25zdCBuZXh0SWQgPSBoaXQgPyBoaXQuaWQgOiBudWxsO1xuICAgICAgaWYgKG5leHRJZCAhPT0gdGhpcy5ob3ZlcmVkU3RhcklkKSB7XG4gICAgICAgIHRoaXMuaG92ZXJlZFN0YXJJZCA9IG5leHRJZDtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25Ib3ZlclN0YXIoaGl0KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJsZWF2ZScsICgpID0+IHtcbiAgICAgIHRoaXMuaG92ZXJlZFN0YXJJZCA9IG51bGw7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkhvdmVyU3RhcihudWxsKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGltZSArPSBkdDtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUodGhpcy5kcHIsIHRoaXMuZHByKTtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIGNvbnN0IGJveCA9IHRoaXMuZ2V0UGxvdEJveCgpO1xuXG4gICAgLy8gU3VidGxlIGRhcmsgc2NpZW50aWZpYyBjaGFydCBiYWNrZHJvcFxuICAgIGNvbnN0IGJnR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChib3gueCwgYm94LnksIGJveC54ICsgYm94LncsIGJveC55ICsgYm94LmgpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMTgsIDM4LCA3MiwgMC41NSknKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDAuNTUsICdyZ2JhKDEwLCAxOCwgMzYsIDAuNzIpJyk7XG4gICAgYmdHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgzNCwgMTgsIDE0LCAwLjU1KScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBiZ0dyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KGJveC54LCBib3gueSwgYm94LncsIGJveC5oKTtcblxuICAgIC8vIFN1YnRsZSBncmlkIGxpbmVzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTU1LCAxOTUsIDI1NSwgMC4xMiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuXG4gICAgY29uc3QgdGVtcFRpY2tzID0gWzIwMDAwLCAxMjAwMCwgODAwMCwgNTgwMCwgNDAwMF07XG4gICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNzUsIDIwNSwgMjQwLCAwLjc4KSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuXG4gICAgZm9yIChjb25zdCB0ayBvZiB0ZW1wVGlja3MpIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnN0YXJUb1BpeGVsKHRrLCAxKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocC54LCBib3gueSk7XG4gICAgICBjdHgubGluZVRvKHAueCwgYm94LnkgKyBib3guaCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFRleHQoYCR7TWF0aC5yb3VuZCh0ayAvIDEwMDApfWtLYCwgcC54LCBib3gueSArIGJveC5oICsgMTQpO1xuICAgIH1cblxuICAgIGNvbnN0IGx1bVRpY2tzID0gWzAuMSwgMSwgMTAsIDEwMCwgMTAwMF07XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgZm9yIChjb25zdCBsayBvZiBsdW1UaWNrcykge1xuICAgICAgY29uc3QgcCA9IHRoaXMuc3RhclRvUGl4ZWwoNTgwMCwgbGspO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhib3gueCwgcC55KTtcbiAgICAgIGN0eC5saW5lVG8oYm94LnggKyBib3gudywgcC55KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsVGV4dChsayA+PSAxID8gYCR7bGt9YCA6IGAke2xrfWAsIGJveC54IC0gNiwgcC55ICsgMyk7XG4gICAgfVxuXG4gICAgLy8gU3BlY3RyYWwgY29sb3IgYmFyIGFsb25nIGJvdHRvbSBlZGdlIG9mIHBsb3RcbiAgICBjb25zdCBzcGVjR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChib3gueCwgMCwgYm94LnggKyBib3gudywgMCk7XG4gICAgc3BlY0dyYWQuYWRkQ29sb3JTdG9wKDAsICcjNmVjNWZmJyk7XG4gICAgc3BlY0dyYWQuYWRkQ29sb3JTdG9wKDAuMzIsICcjZTJmMGZmJyk7XG4gICAgc3BlY0dyYWQuYWRkQ29sb3JTdG9wKDAuNTgsICcjZmZmMWJkJyk7XG4gICAgc3BlY0dyYWQuYWRkQ29sb3JTdG9wKDAuOCwgJyNmZmFlNWMnKTtcbiAgICBzcGVjR3JhZC5hZGRDb2xvclN0b3AoMSwgJyNmZjY4NGEnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gc3BlY0dyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KGJveC54LCBib3gueSArIGJveC5oIC0gMywgYm94LncsIDMpO1xuXG4gICAgLy8gQXhpcyB0aXRsZXNcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTk1LCAyMjIsIDI1NSwgMC44NSknO1xuICAgIGN0eC5mb250ID0gJzcwMCAxMHB4IENoYWtyYVBldGNoLCBzYW5zLXNlcmlmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KCdcdTIxOTAgSE9UVEVSIChCTFVFKSAgIFRFTVBFUkFUVVJFICAgQ09PTEVSIChSRUQpIFx1MjE5MicsIGJveC54ICsgYm94LncgKiAwLjUsIGJveC55ICsgYm94LmggKyAzMCk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoMTQsIGJveC55ICsgYm94LmggKiAwLjUpO1xuICAgIGN0eC5yb3RhdGUoLU1hdGguUEkgLyAyKTtcbiAgICBjdHguZmlsbFRleHQoJ0JSSUdIVE5FU1MgKExcdTI2MDkpJywgMCwgMCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIEZhaW50IHJlZmVyZW5jZSByZWdpb24gbGFiZWxzXG4gICAgY3R4LmZvbnQgPSAnNzAwIDExcHggQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNDAsIDIwMCwgMjU1LCAwLjI4KSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjb25zdCBtc0xibCA9IHRoaXMuc3RhclRvUGl4ZWwoOTUwMCwgMTIpO1xuICAgIGN0eC5maWxsVGV4dCgnTUFJTiBTRVFVRU5DRScsIG1zTGJsLnggLSAyNCwgbXNMYmwueSArIDI4KTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTUsIDE3NSwgMTEwLCAwLjM0KSc7XG4gICAgY29uc3QgcmdMYmwgPSB0aGlzLnN0YXJUb1BpeGVsKDQ2MDAsIDUyMCk7XG4gICAgY3R4LmZpbGxUZXh0KCdSRUQgR0lBTlRTJywgcmdMYmwueCAtIDE2LCByZ0xibC55IC0gOCk7XG5cbiAgICAvLyBEcmF3IElzb2Nocm9uZSBBZ2UgQ3VydmUgZHVyaW5nIGNhbGlicmF0aW9uIG9yIGFmdGVyIGRhdGluZ1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAnY2FsaWJyYXRlJyB8fCB0aGlzLnBoYXNlID09PSAnZGF0ZWQnKSB7XG4gICAgICBjb25zdCBwdHMgPSBnZXRJc29jaHJvbmVQb2ludHModGhpcy5lc3RpbWF0ZWRBZ2VHeXIpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHRoaXMucGhhc2UgPT09ICdkYXRlZCcgPyAnIzUyZTNhNCcgOiAnIzYzZDhmZic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi40O1xuICAgICAgY3R4LnNldExpbmVEYXNoKFs3LCA1XSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHB0cy5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBwID0gdGhpcy5zdGFyVG9QaXhlbChwdHNbaV0udGVtcEssIHB0c1tpXS5sdW0pO1xuICAgICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyhwLngsIHAueSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyhwLngsIHAueSk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgICAvLyBJc29jaHJvbmUga25lZSBpbmRpY2F0b3IgZG90XG4gICAgICBjb25zdCBrbmVlID0gZ2V0VHVybm9mZkZvckFnZSh0aGlzLmVzdGltYXRlZEFnZUd5cik7XG4gICAgICBjb25zdCBrcCA9IHRoaXMuc3RhclRvUGl4ZWwoa25lZS50ZW1wSywga25lZS5sdW0pO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gdGhpcy5waGFzZSA9PT0gJ2RhdGVkJyA/ICcjNTJlM2E0JyA6ICcjNjNkOGZmJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhrcC54LCBrcC55LCA5LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIFBsb3QgYm9yZGVyXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTMwLCAxODUsIDI1NSwgMC4zNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgY3R4LnN0cm9rZVJlY3QoYm94LngsIGJveC55LCBib3gudywgYm94LmgpO1xuXG4gICAgLy8gRHJhdyBQbG90dGVkIFN0YXJzXG4gICAgbGV0IHBsb3R0ZWRDb3VudCA9IDA7XG4gICAgZm9yIChjb25zdCBzdGFyIG9mIHRoaXMuc3RhcnMpIHtcbiAgICAgIGlmICghc3Rhci5wbG90dGVkKSBjb250aW51ZTtcbiAgICAgIHBsb3R0ZWRDb3VudCsrO1xuICAgICAgY29uc3QgcCA9IHRoaXMuc3RhclRvUGl4ZWwoc3Rhci50ZW1wSywgc3Rhci5sdW0pO1xuICAgICAgY29uc3QgY29sb3IgPSB0ZW1wVG9TdGFyQ29sb3Ioc3Rhci50ZW1wSyk7XG4gICAgICBjb25zdCBpc0hvdmVyZWQgPSBzdGFyLmlkID09PSB0aGlzLmhvdmVyZWRTdGFySWQ7XG4gICAgICBjb25zdCBpc1R1cm5vZmZTZWxlY3RlZCA9IHN0YXIuaWQgPT09IHRoaXMuc2VsZWN0ZWRUdXJub2ZmSWQ7XG4gICAgICBjb25zdCBpc1RydWVUdXJub2ZmID0gc3Rhci5yb2xlID09PSAndHVybm9mZic7XG5cbiAgICAgIC8vIEdlbnRsZSBTYXBwaGlyZSBQdWxzZSBIaW50IGhpZ2hsaWdodGluZyB0aGUgZXhhY3QgTWFpbi1TZXF1ZW5jZSBUdXJub2ZmIFBvaW50XG4gICAgICBpZiAoaXNUcnVlVHVybm9mZiAmJiB0aGlzLnNob3dTYXBwaGlyZUhpbnQgJiYgdGhpcy5waGFzZSA9PT0gJ3R1cm5vZmYnKSB7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gKHRoaXMudGltZSAqIDEuMTUpICUgMTtcbiAgICAgICAgY29uc3QgcmluZ1IgPSA5ICsgcHVsc2UgKiAyMDtcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoNzksIDE5NSwgMjU1LCAkeygxIC0gcHVsc2UpICogMC45fSlgO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocC54LCBwLnksIHJpbmdSLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgICAvLyBTb2Z0IHN0ZWFkeSBzYXBwaGlyZSBoYWxvXG4gICAgICAgIGNvbnN0IHNhcEhhbG8gPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQocC54LCBwLnksIDIsIHAueCwgcC55LCAyMik7XG4gICAgICAgIHNhcEhhbG8uYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDc5LCAxOTUsIDI1NSwgMC40NSknKTtcbiAgICAgICAgc2FwSGFsby5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNzksIDE5NSwgMjU1LCAwKScpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gc2FwSGFsbztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHAueCwgcC55LCAyMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzhlZTJmZic7XG4gICAgICAgIGN0eC5mb250ID0gJzcwMCAxMHB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICAgICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICAgICAgY3R4LmZpbGxUZXh0KCdUVVJOT0ZGPycsIHAueCArIDE0LCBwLnkgLSA4KTtcbiAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gU3RhciBnbG93XG4gICAgICBjb25zdCBnbG93UiA9IGlzSG92ZXJlZCB8fCBpc1R1cm5vZmZTZWxlY3RlZCA/IDE0IDogOS41O1xuICAgICAgY29uc3QgZyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChwLngsIHAueSwgMSwgcC54LCBwLnksIGdsb3dSKTtcbiAgICAgIGcuYWRkQ29sb3JTdG9wKDAsIGNvbG9yKTtcbiAgICAgIGcuYWRkQ29sb3JTdG9wKDAuNSwgYCR7Y29sb3J9NjZgKTtcbiAgICAgIGcuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDAsMCwwLDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocC54LCBwLnksIGdsb3dSLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBDb3JlIGRvdFxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmZmZmJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocC54LCBwLnksIGlzSG92ZXJlZCB8fCBpc1R1cm5vZmZTZWxlY3RlZCA/IDQuMiA6IDMuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gTG9ja2VkIHR1cm5vZmYgcmluZ1xuICAgICAgaWYgKGlzVHVybm9mZlNlbGVjdGVkKSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjNTJlM2E0JztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuMjtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHAueCwgcC55LCAxMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjNTJlM2E0JztcbiAgICAgICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgICAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgICAgICBjdHguZmlsbFRleHQoJ1RVUk5PRkYgTE9DS0VEJywgcC54ICsgMTMsIHAueSArIDQpO1xuICAgICAgfVxuXG4gICAgICAvLyBCbHVlIFN0cmFnZ2xlciBjYWxsb3V0XG4gICAgICBpZiAoc3Rhci5yb2xlID09PSAnYmx1ZV9zdHJhZ2dsZXInICYmIChpc0hvdmVyZWQgfHwgdGhpcy5waGFzZSA9PT0gJ2RhdGVkJykpIHtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjN2NkOGZmJztcbiAgICAgICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgICAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgICAgICBjdHguZmlsbFRleHQoJ0JsdWUgU3RyYWdnbGVyJywgcC54ICsgMTAsIHAueSAtIDYpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEVtcHR5IHN0YXRlIGhpbnRcbiAgICBpZiAocGxvdHRlZENvdW50ID09PSAwKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTgwLCAyMTUsIDI1NSwgMC43MiknO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDEzcHggQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LmZpbGxUZXh0KCdTY2FuIHN0YXJzIG9uIHRoZSBSYWRhciB0byBwbG90IHRoZW0gaGVyZSEnLCBib3gueCArIGJveC53ICogMC41LCBib3gueSArIGJveC5oICogMC41KTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgdGVtcFRvU3RhckNvbG9yIH0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB0eXBlIHsgQ2x1c3RlckRhdGEsIExlZnRNb2RlLCBTaW1Cb2R5LCBTdGFyTm9kZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFJhZGFyQ2FsbGJhY2tzIHtcbiAgb25QbG90U3RhcjogKHN0YXI6IFN0YXJOb2RlKSA9PiB2b2lkO1xuICBvbkhvdmVyU3RhcjogKHN0YXI6IFN0YXJOb2RlIHwgbnVsbCkgPT4gdm9pZDtcbiAgb25TaW1FdmVudDogKGxhYmVsOiBzdHJpbmcsIGlzRXhjaGFuZ2U6IGJvb2xlYW4pID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBBbWJpZW50U3RhciB7XG4gIHJ4OiBudW1iZXI7XG4gIHJ5OiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgdHdpbmtsZVBoYXNlOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG59XG5cbmludGVyZmFjZSBTaG9ja3dhdmUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIG1heFJhZGl1czogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xufVxuXG5leHBvcnQgY2xhc3MgUmFkYXJDYW52YXMge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgY2FsbGJhY2tzOiBSYWRhckNhbGxiYWNrcztcblxuICBwcml2YXRlIHdpZHRoID0gNDAwO1xuICBwcml2YXRlIGhlaWdodCA9IDQwMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuXG4gIHByaXZhdGUgYmdTYXBwaGlyZSA9IG5ldyBJbWFnZSgpO1xuICBwcml2YXRlIGJnR2xvYnVsYXIgPSBuZXcgSW1hZ2UoKTtcbiAgcHJpdmF0ZSBiZ1NhcHBoaXJlUmVhZHkgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ0dsb2J1bGFyUmVhZHkgPSBmYWxzZTtcblxuICBwcml2YXRlIGNsdXN0ZXI6IENsdXN0ZXJEYXRhIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc3RhcnM6IFN0YXJOb2RlW10gPSBbXTtcbiAgcHJpdmF0ZSBhbWJpZW50U3RhcnM6IEFtYmllbnRTdGFyW10gPSBbXTtcbiAgcHJpdmF0ZSBob3ZlcmVkU3RhcklkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZWxlY3RlZFN0YXJJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbW9kZTogTGVmdE1vZGUgPSAncmFkYXInO1xuXG4gIHByaXZhdGUgc3dlZXBBbmdsZSA9IDA7XG4gIHByaXZhdGUgdGltZSA9IDA7XG4gIHByaXZhdGUgaXNQb2ludGVyRG93biA9IGZhbHNlO1xuICBwcml2YXRlIHNob2Nrd2F2ZXM6IFNob2Nrd2F2ZVtdID0gW107XG5cbiAgLy8gTi1Cb2R5IFN0YXItRXhjaGFuZ2UgU2ltdWxhdG9yIFN0YXRlXG4gIHByaXZhdGUgc2ltUHJlc2V0OiAnZ2xvYnVsYXInIHwgJ29wZW4nID0gJ2dsb2J1bGFyJztcbiAgcHJpdmF0ZSBzaW1Cb2RpZXM6IFNpbUJvZHlbXSA9IFtdO1xuICBwcml2YXRlIHNpbU5leHRJZCA9IDE7XG4gIHByaXZhdGUgc2ltQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIGRyYWdTdGFydDogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ0N1cnJlbnQ6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsIGNhbGxiYWNrczogUmFkYXJDYWxsYmFja3MpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgdGhyb3cgbmV3IEVycm9yKCcyRCBjb250ZXh0IHVuYXZhaWxhYmxlIGZvciByYWRhciBjYW52YXMnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcblxuICAgIHRoaXMuYmdTYXBwaGlyZS5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLmJnU2FwcGhpcmVSZWFkeSA9IHRydWU7XG4gICAgfTtcbiAgICB0aGlzLmJnU2FwcGhpcmUuc3JjID0gJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9kZWVwX3NwYWNlX3NhcHBoaXJlLnBuZyc7XG5cbiAgICB0aGlzLmJnR2xvYnVsYXIub25sb2FkID0gKCkgPT4ge1xuICAgICAgdGhpcy5iZ0dsb2J1bGFyUmVhZHkgPSB0cnVlO1xuICAgIH07XG4gICAgdGhpcy5iZ0dsb2J1bGFyLnNyYyA9ICdhc3NldHMvYmFja2dyb3VuZHMvZGVlcF9zcGFjZV9nbG9idWxhci5wbmcnO1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBpZiAocmVjdC53aWR0aCA8PSAwIHx8IHJlY3QuaGVpZ2h0IDw9IDApIHJldHVybjtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSByZWN0LndpZHRoO1xuICAgIHRoaXMuaGVpZ2h0ID0gcmVjdC5oZWlnaHQ7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZCh0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRDbHVzdGVyKGNsdXN0ZXI6IENsdXN0ZXJEYXRhLCBzdGFyczogU3Rhck5vZGVbXSk6IHZvaWQge1xuICAgIHRoaXMuY2x1c3RlciA9IGNsdXN0ZXI7XG4gICAgdGhpcy5zdGFycyA9IHN0YXJzO1xuICAgIHRoaXMuaG92ZXJlZFN0YXJJZCA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZFN0YXJJZCA9IG51bGw7XG4gICAgdGhpcy5zaG9ja3dhdmVzID0gW107XG4gICAgdGhpcy5nZW5lcmF0ZUFtYmllbnRGaWVsZChjbHVzdGVyKTtcbiAgICBpZiAodGhpcy5tb2RlID09PSAnc2ltJykge1xuICAgICAgdGhpcy5yZXNldFNpbShjbHVzdGVyLnR5cGUgPT09ICdnbG9idWxhcicgPyAnZ2xvYnVsYXInIDogJ29wZW4nKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0TW9kZShtb2RlOiBMZWZ0TW9kZSk6IHZvaWQge1xuICAgIHRoaXMubW9kZSA9IG1vZGU7XG4gICAgaWYgKG1vZGUgPT09ICdzaW0nICYmIHRoaXMuc2ltQm9kaWVzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgY29uc3QgcHJlc2V0ID0gdGhpcy5jbHVzdGVyPy50eXBlID09PSAnb3BlbicgPyAnb3BlbicgOiAnZ2xvYnVsYXInO1xuICAgICAgdGhpcy5yZXNldFNpbShwcmVzZXQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRIb3ZlcmVkU3RhcklkKGlkOiBzdHJpbmcgfCBudWxsKTogdm9pZCB7XG4gICAgdGhpcy5ob3ZlcmVkU3RhcklkID0gaWQ7XG4gIH1cblxuICBwdWJsaWMgc2V0U2VsZWN0ZWRTdGFySWQoaWQ6IHN0cmluZyB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkU3RhcklkID0gaWQ7XG4gIH1cblxuICBwdWJsaWMgZ2V0U2ltUHJlc2V0KCk6ICdnbG9idWxhcicgfCAnb3Blbicge1xuICAgIHJldHVybiB0aGlzLnNpbVByZXNldDtcbiAgfVxuXG4gIHB1YmxpYyByZXNldFNpbShwcmVzZXQ6ICdnbG9idWxhcicgfCAnb3BlbicpOiB2b2lkIHtcbiAgICB0aGlzLnNpbVByZXNldCA9IHByZXNldDtcbiAgICB0aGlzLnNpbUJvZGllcyA9IFtdO1xuICAgIHRoaXMuc2ltTmV4dElkID0gMTtcbiAgICB0aGlzLnNpbUNvb2xkb3duID0gMDtcbiAgICB0aGlzLnNob2Nrd2F2ZXMgPSBbXTtcblxuICAgIGlmIChwcmVzZXQgPT09ICdnbG9idWxhcicpIHtcbiAgICAgIC8vIFRpZ2h0IGNlbnRyYWwgYmluYXJ5IHBhaXIgaW4gYSBkZW5zZSBnb2xkZW4gZ2xvYnVsYXIgY29yZVxuICAgICAgdGhpcy5zaW1Cb2RpZXMucHVzaChcbiAgICAgICAge1xuICAgICAgICAgIGlkOiB0aGlzLnNpbU5leHRJZCsrLFxuICAgICAgICAgIHg6IC0wLjExLFxuICAgICAgICAgIHk6IDAsXG4gICAgICAgICAgdng6IDAsXG4gICAgICAgICAgdnk6IDAuNDgsXG4gICAgICAgICAgbWFzczogMS41LFxuICAgICAgICAgIHJhZGl1czogNy41LFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZDY3MCcsXG4gICAgICAgICAgdGFnOiAnYmluYXJ5QScsXG4gICAgICAgICAgdHJhaWw6IFtdLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6IHRoaXMuc2ltTmV4dElkKyssXG4gICAgICAgICAgeDogMC4xMSxcbiAgICAgICAgICB5OiAwLFxuICAgICAgICAgIHZ4OiAwLFxuICAgICAgICAgIHZ5OiAtMC40OCxcbiAgICAgICAgICBtYXNzOiAxLjUsXG4gICAgICAgICAgcmFkaXVzOiA3LjUsXG4gICAgICAgICAgY29sb3I6ICcjZmY5ZDUyJyxcbiAgICAgICAgICB0YWc6ICdiaW5hcnlCJyxcbiAgICAgICAgICB0cmFpbDogW10sXG4gICAgICAgIH1cbiAgICAgICk7XG5cbiAgICAgIC8vIE9yYml0aW5nIGdvbGRlbiBjb3JlIGhpdmUgc3RhcnNcbiAgICAgIGNvbnN0IGNvcmVDb3VudCA9IDE0O1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3JlQ291bnQ7IGkrKykge1xuICAgICAgICBjb25zdCBhbmcgPSAoaSAvIGNvcmVDb3VudCkgKiBNYXRoLlBJICogMiArIChpICUgMikgKiAwLjI1O1xuICAgICAgICBjb25zdCByID0gMC4yOCArIChpICUgNSkgKiAwLjExO1xuICAgICAgICBjb25zdCBzcGVlZCA9IE1hdGguc3FydCgwLjMyIC8gTWF0aC5tYXgoMC4xOCwgcikpO1xuICAgICAgICB0aGlzLnNpbUJvZGllcy5wdXNoKHtcbiAgICAgICAgICBpZDogdGhpcy5zaW1OZXh0SWQrKyxcbiAgICAgICAgICB4OiBNYXRoLmNvcyhhbmcpICogcixcbiAgICAgICAgICB5OiBNYXRoLnNpbihhbmcpICogcixcbiAgICAgICAgICB2eDogLU1hdGguc2luKGFuZykgKiBzcGVlZCxcbiAgICAgICAgICB2eTogTWF0aC5jb3MoYW5nKSAqIHNwZWVkLFxuICAgICAgICAgIG1hc3M6IDAuNDUsXG4gICAgICAgICAgcmFkaXVzOiA0LjIgKyAoaSAlIDMpICogMC45LFxuICAgICAgICAgIGNvbG9yOiBpICUgNCA9PT0gMCA/ICcjZmZlOGE4JyA6ICcjZmZjMjVjJyxcbiAgICAgICAgICB0YWc6ICdjb3JlJyxcbiAgICAgICAgICB0cmFpbDogW10sXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBMb29zZSBPcGVuIENsdXN0ZXI6IHNpYmxpbmcgYmx1ZS13aGl0ZSBzdGFycyBkcmlmdGluZyBnZW50bHkgYXBhcnRcbiAgICAgIGNvbnN0IGNvdW50ID0gMTQ7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgICAgY29uc3QgYW5nID0gKGkgLyBjb3VudCkgKiBNYXRoLlBJICogMiArIDAuMTg7XG4gICAgICAgIGNvbnN0IHIgPSAwLjEyICsgKGkgJSA0KSAqIDAuMTI7XG4gICAgICAgIGNvbnN0IG91dHdhcmQgPSAwLjE4ICsgKGkgJSAzKSAqIDAuMDY7XG4gICAgICAgIHRoaXMuc2ltQm9kaWVzLnB1c2goe1xuICAgICAgICAgIGlkOiB0aGlzLnNpbU5leHRJZCsrLFxuICAgICAgICAgIHg6IE1hdGguY29zKGFuZykgKiByLFxuICAgICAgICAgIHk6IE1hdGguc2luKGFuZykgKiByLFxuICAgICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogb3V0d2FyZCAtIE1hdGguc2luKGFuZykgKiAwLjA4LFxuICAgICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogb3V0d2FyZCArIE1hdGguY29zKGFuZykgKiAwLjA4LFxuICAgICAgICAgIG1hc3M6IDAuMzUsXG4gICAgICAgICAgcmFkaXVzOiA0LjggKyAoaSAlIDMpICogMS4xLFxuICAgICAgICAgIGNvbG9yOiBpICUgMyA9PT0gMCA/ICcjN2NkNGZmJyA6ICcjZDJlY2ZmJyxcbiAgICAgICAgICB0YWc6ICdjb3JlJyxcbiAgICAgICAgICB0cmFpbDogW10sXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBsYXVuY2hJbnRydWRlcihmcm9tTm9ybVg/OiBudW1iZXIsIGZyb21Ob3JtWT86IG51bWJlciwgdng/OiBudW1iZXIsIHZ5PzogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRYID0gZnJvbU5vcm1YID8/IC0wLjgyO1xuICAgIGNvbnN0IHN0YXJ0WSA9IGZyb21Ob3JtWSA/PyAtMC4yMjtcbiAgICBjb25zdCB2ZWxYID0gdnggPz8gMC42ODtcbiAgICBjb25zdCB2ZWxZID0gdnkgPz8gMC4xNjtcblxuICAgIC8vIExpbWl0IHRvdGFsIGJvZGllcyBzbyBzaW0gc3RheXMgc2lsa3kgc21vb3RoXG4gICAgaWYgKHRoaXMuc2ltQm9kaWVzLmxlbmd0aCA+IDI2KSB7XG4gICAgICBjb25zdCBpZHggPSB0aGlzLnNpbUJvZGllcy5maW5kSW5kZXgoKGIpID0+IGIudGFnID09PSAnaW50cnVkZXInKTtcbiAgICAgIGlmIChpZHggPj0gMCkgdGhpcy5zaW1Cb2RpZXMuc3BsaWNlKGlkeCwgMSk7XG4gICAgfVxuXG4gICAgdGhpcy5zaW1Cb2RpZXMucHVzaCh7XG4gICAgICBpZDogdGhpcy5zaW1OZXh0SWQrKyxcbiAgICAgIHg6IHN0YXJ0WCxcbiAgICAgIHk6IHN0YXJ0WSxcbiAgICAgIHZ4OiB2ZWxYLFxuICAgICAgdnk6IHZlbFksXG4gICAgICBtYXNzOiAxLjc1LFxuICAgICAgcmFkaXVzOiA3LjIsXG4gICAgICBjb2xvcjogJyM2M2Q4ZmYnLFxuICAgICAgdGFnOiAnaW50cnVkZXInLFxuICAgICAgdHJhaWw6IFtdLFxuICAgIH0pO1xuXG4gICAgdGhpcy5hZGRTaG9ja3dhdmUoc3RhcnRYLCBzdGFydFksICcjNjNkOGZmJywgMC4yKTtcbiAgfVxuXG4gIHByaXZhdGUgYWRkU2hvY2t3YXZlKG54OiBudW1iZXIsIG55OiBudW1iZXIsIGNvbG9yOiBzdHJpbmcsIG1heFJhZGl1cyA9IDAuMzUpOiB2b2lkIHtcbiAgICB0aGlzLnNob2Nrd2F2ZXMucHVzaCh7XG4gICAgICB4OiBueCxcbiAgICAgIHk6IG55LFxuICAgICAgcmFkaXVzOiAwLjAyLFxuICAgICAgbWF4UmFkaXVzLFxuICAgICAgYWxwaGE6IDAuOSxcbiAgICAgIGNvbG9yLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBnZW5lcmF0ZUFtYmllbnRGaWVsZChjbHVzdGVyOiBDbHVzdGVyRGF0YSk6IHZvaWQge1xuICAgIHRoaXMuYW1iaWVudFN0YXJzID0gW107XG4gICAgY29uc3QgaXNHbG9iID0gY2x1c3Rlci50eXBlID09PSAnZ2xvYnVsYXInO1xuICAgIGNvbnN0IGNvdW50ID0gaXNHbG9iID8gMjYwIDogOTU7XG4gICAgbGV0IHMgPSBjbHVzdGVyLnNlZWQgKiA3OTE5O1xuICAgIGNvbnN0IHJhbmQgPSAoKSA9PiB7XG4gICAgICBzID0gKHMgKiAxNjY0NTI1ICsgMTAxMzkwNDIyMykgPj4+IDA7XG4gICAgICByZXR1cm4gcyAvIDQyOTQ5NjcyOTY7XG4gICAgfTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gcmFuZCgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCB1ID0gcmFuZCgpO1xuICAgICAgY29uc3QgciA9IGlzR2xvYiA/IE1hdGgucG93KHUsIDIuMikgKiAwLjkyIDogTWF0aC5zcXJ0KHUpICogMC45NjtcbiAgICAgIHRoaXMuYW1iaWVudFN0YXJzLnB1c2goe1xuICAgICAgICByeDogTWF0aC5jb3MoYW5nKSAqIHIsXG4gICAgICAgIHJ5OiBNYXRoLnNpbihhbmcpICogcixcbiAgICAgICAgc2l6ZTogaXNHbG9iID8gMC43ICsgcmFuZCgpICogMS45IDogMC42ICsgcmFuZCgpICogMS42LFxuICAgICAgICBhbHBoYTogMC4yICsgcmFuZCgpICogMC42NSxcbiAgICAgICAgdHdpbmtsZVBoYXNlOiByYW5kKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgY29sb3I6IGlzR2xvYlxuICAgICAgICAgID8gcmFuZCgpID4gMC4yXG4gICAgICAgICAgICA/ICcjZmZkOThhJ1xuICAgICAgICAgICAgOiAnI2ZmZjRkNCdcbiAgICAgICAgICA6IHJhbmQoKSA+IDAuM1xuICAgICAgICAgICAgPyAnIzhjZDhmZidcbiAgICAgICAgICAgIDogJyNlNmY1ZmYnLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRSYWRhckdlb21ldHJ5KCk6IHsgY3g6IG51bWJlcjsgY3k6IG51bWJlcjsgcmFkaXVzOiBudW1iZXIgfSB7XG4gICAgY29uc3QgY3ggPSB0aGlzLndpZHRoICogMC41O1xuICAgIGNvbnN0IGN5ID0gdGhpcy5tb2RlID09PSAnc2ltJyA/IHRoaXMuaGVpZ2h0ICogMC40NSA6IHRoaXMuaGVpZ2h0ICogMC41O1xuICAgIGNvbnN0IHBhZCA9IHRoaXMubW9kZSA9PT0gJ3NpbScgPyA0MiA6IDI0O1xuICAgIGNvbnN0IHJhZGl1cyA9IE1hdGgubWF4KDYwLCBNYXRoLm1pbih0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjQ3IC0gcGFkICogMC4zNSk7XG4gICAgcmV0dXJuIHsgY3gsIGN5LCByYWRpdXMgfTtcbiAgfVxuXG4gIHByaXZhdGUgY2xpZW50VG9Ob3JtKGNsaWVudFg6IG51bWJlciwgY2xpZW50WTogbnVtYmVyKTogeyBueDogbnVtYmVyOyBueTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCB4ID0gY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgICBjb25zdCB5ID0gY2xpZW50WSAtIHJlY3QudG9wO1xuICAgIGNvbnN0IHsgY3gsIGN5LCByYWRpdXMgfSA9IHRoaXMuZ2V0UmFkYXJHZW9tZXRyeSgpO1xuICAgIHJldHVybiB7XG4gICAgICBueDogKHggLSBjeCkgLyByYWRpdXMsXG4gICAgICBueTogKHkgLSBjeSkgLyByYWRpdXMsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZmluZE5lYXJlc3RTdGFyKG54OiBudW1iZXIsIG55OiBudW1iZXIsIG1heERpc3ROb3JtID0gMC4xNCk6IFN0YXJOb2RlIHwgbnVsbCB7XG4gICAgbGV0IGJlc3Q6IFN0YXJOb2RlIHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3REMiA9IG1heERpc3ROb3JtICogbWF4RGlzdE5vcm07XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3RhcnMpIHtcbiAgICAgIGNvbnN0IGR4ID0gcy5yeCAtIG54O1xuICAgICAgY29uc3QgZHkgPSBzLnJ5IC0gbnk7XG4gICAgICBjb25zdCBkMiA9IGR4ICogZHggKyBkeSAqIGR5O1xuICAgICAgaWYgKGQyIDwgYmVzdEQyKSB7XG4gICAgICAgIGJlc3REMiA9IGQyO1xuICAgICAgICBiZXN0ID0gcztcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3Q7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgdGhpcy5pc1BvaW50ZXJEb3duID0gdHJ1ZTtcbiAgICAgIGNvbnN0IHsgbngsIG55IH0gPSB0aGlzLmNsaWVudFRvTm9ybShlLmNsaWVudFgsIGUuY2xpZW50WSk7XG5cbiAgICAgIGlmICh0aGlzLm1vZGUgPT09ICdzaW0nKSB7XG4gICAgICAgIHRoaXMuZHJhZ1N0YXJ0ID0geyB4OiBueCwgeTogbnkgfTtcbiAgICAgICAgdGhpcy5kcmFnQ3VycmVudCA9IHsgeDogbngsIHk6IG55IH07XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgY29uc3QgaGl0ID0gdGhpcy5maW5kTmVhcmVzdFN0YXIobngsIG55LCAwLjE2KTtcbiAgICAgIGlmIChoaXQpIHtcbiAgICAgICAgdGhpcy5ob3ZlcmVkU3RhcklkID0gaGl0LmlkO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkhvdmVyU3RhcihoaXQpO1xuICAgICAgICBpZiAoIWhpdC5wbG90dGVkKSB7XG4gICAgICAgICAgdGhpcy5hZGRTaG9ja3dhdmUoaGl0LnJ4LCBoaXQucnksIHRlbXBUb1N0YXJDb2xvcihoaXQudGVtcEspLCAwLjIyKTtcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblBsb3RTdGFyKGhpdCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICAgIGNvbnN0IHsgbngsIG55IH0gPSB0aGlzLmNsaWVudFRvTm9ybShlLmNsaWVudFgsIGUuY2xpZW50WSk7XG5cbiAgICAgIGlmICh0aGlzLm1vZGUgPT09ICdzaW0nKSB7XG4gICAgICAgIGlmICh0aGlzLmlzUG9pbnRlckRvd24gJiYgdGhpcy5kcmFnU3RhcnQpIHtcbiAgICAgICAgICB0aGlzLmRyYWdDdXJyZW50ID0geyB4OiBueCwgeTogbnkgfTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGhpdCA9IHRoaXMuZmluZE5lYXJlc3RTdGFyKG54LCBueSwgMC4xNCk7XG4gICAgICBjb25zdCBuZXh0SWQgPSBoaXQgPyBoaXQuaWQgOiBudWxsO1xuICAgICAgaWYgKG5leHRJZCAhPT0gdGhpcy5ob3ZlcmVkU3RhcklkKSB7XG4gICAgICAgIHRoaXMuaG92ZXJlZFN0YXJJZCA9IG5leHRJZDtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25Ib3ZlclN0YXIoaGl0KTtcbiAgICAgIH1cblxuICAgICAgLy8gQWxsb3cgc21vb3RoIHN3aXBlLXRvLXNjYW4gd2hpbGUgcG9pbnRlciBpcyBoZWxkIGRvd25cbiAgICAgIGlmICh0aGlzLmlzUG9pbnRlckRvd24gJiYgaGl0ICYmICFoaXQucGxvdHRlZCkge1xuICAgICAgICB0aGlzLmFkZFNob2Nrd2F2ZShoaXQucngsIGhpdC5yeSwgdGVtcFRvU3RhckNvbG9yKGhpdC50ZW1wSyksIDAuMik7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUGxvdFN0YXIoaGl0KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGNvbnN0IGVuZFBvaW50ZXIgPSAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5tb2RlID09PSAnc2ltJyAmJiB0aGlzLmlzUG9pbnRlckRvd24gJiYgdGhpcy5kcmFnU3RhcnQgJiYgdGhpcy5kcmFnQ3VycmVudCkge1xuICAgICAgICBjb25zdCBkeCA9IHRoaXMuZHJhZ0N1cnJlbnQueCAtIHRoaXMuZHJhZ1N0YXJ0Lng7XG4gICAgICAgIGNvbnN0IGR5ID0gdGhpcy5kcmFnQ3VycmVudC55IC0gdGhpcy5kcmFnU3RhcnQueTtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgICAgaWYgKGRpc3QgPiAwLjA1KSB7XG4gICAgICAgICAgdGhpcy5sYXVuY2hJbnRydWRlcih0aGlzLmRyYWdTdGFydC54LCB0aGlzLmRyYWdTdGFydC55LCBkeCAqIDEuNCwgZHkgKiAxLjQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIEFpbSBnZW50bHkgdG93YXJkIGNlbnRlciBmcm9tIHRhcCBsb2NhdGlvblxuICAgICAgICAgIGNvbnN0IG1hZyA9IE1hdGgubWF4KDAuMSwgTWF0aC5oeXBvdCh0aGlzLmRyYWdTdGFydC54LCB0aGlzLmRyYWdTdGFydC55KSk7XG4gICAgICAgICAgdGhpcy5sYXVuY2hJbnRydWRlcihcbiAgICAgICAgICAgIHRoaXMuZHJhZ1N0YXJ0LngsXG4gICAgICAgICAgICB0aGlzLmRyYWdTdGFydC55LFxuICAgICAgICAgICAgKC10aGlzLmRyYWdTdGFydC54IC8gbWFnKSAqIDAuNjUsXG4gICAgICAgICAgICAoLXRoaXMuZHJhZ1N0YXJ0LnkgLyBtYWcpICogMC42NVxuICAgICAgICAgICk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMuaXNQb2ludGVyRG93biA9IGZhbHNlO1xuICAgICAgdGhpcy5kcmFnU3RhcnQgPSBudWxsO1xuICAgICAgdGhpcy5kcmFnQ3VycmVudCA9IG51bGw7XG4gICAgfTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBlbmRQb2ludGVyKTtcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybGVhdmUnLCAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNQb2ludGVyRG93bikge1xuICAgICAgICB0aGlzLmhvdmVyZWRTdGFySWQgPSBudWxsO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkhvdmVyU3RhcihudWxsKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGltZSArPSBkdDtcbiAgICB0aGlzLnN3ZWVwQW5nbGUgPSAodGhpcy5zd2VlcEFuZ2xlICsgZHQgKiAwLjcyKSAlIChNYXRoLlBJICogMik7XG5cbiAgICAvLyBVcGRhdGUgc2hvY2t3YXZlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnNob2Nrd2F2ZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHN3ID0gdGhpcy5zaG9ja3dhdmVzW2ldO1xuICAgICAgc3cucmFkaXVzICs9IGR0ICogMC42NTtcbiAgICAgIHN3LmFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHN3LnJhZGl1cyAvIHN3Lm1heFJhZGl1cyk7XG4gICAgICBpZiAoc3cucmFkaXVzID49IHN3Lm1heFJhZGl1cykge1xuICAgICAgICB0aGlzLnNob2Nrd2F2ZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLm1vZGUgPT09ICdzaW0nKSB7XG4gICAgICB0aGlzLnN0ZXBOQm9keShkdCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwTkJvZHkoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN1YnN0ZXBzID0gNDtcbiAgICBjb25zdCBoID0gTWF0aC5taW4oZHQsIDAuMDUpIC8gc3Vic3RlcHM7XG4gICAgY29uc3QgaXNHbG9iID0gdGhpcy5zaW1QcmVzZXQgPT09ICdnbG9idWxhcic7XG4gICAgY29uc3QgRyA9IGlzR2xvYiA/IDAuMDk1IDogMC4wMDg7XG4gICAgY29uc3QgY2VudHJhbFB1bGwgPSBpc0dsb2IgPyAwLjI4IDogMC4wO1xuICAgIGNvbnN0IHNvZnRlbmluZyA9IDAuMDA1NTtcblxuICAgIGlmICh0aGlzLnNpbUNvb2xkb3duID4gMCkgdGhpcy5zaW1Db29sZG93biAtPSBkdDtcblxuICAgIGZvciAobGV0IHN0ZXAgPSAwOyBzdGVwIDwgc3Vic3RlcHM7IHN0ZXArKykge1xuICAgICAgY29uc3QgbiA9IHRoaXMuc2ltQm9kaWVzLmxlbmd0aDtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbjsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGEgPSB0aGlzLnNpbUJvZGllc1tpXTtcbiAgICAgICAgbGV0IGF4ID0gLWEueCAqIGNlbnRyYWxQdWxsO1xuICAgICAgICBsZXQgYXkgPSAtYS55ICogY2VudHJhbFB1bGw7XG5cbiAgICAgICAgZm9yIChsZXQgaiA9IDA7IGogPCBuOyBqKyspIHtcbiAgICAgICAgICBpZiAoaSA9PT0gaikgY29udGludWU7XG4gICAgICAgICAgY29uc3QgYiA9IHRoaXMuc2ltQm9kaWVzW2pdO1xuICAgICAgICAgIGNvbnN0IGR4ID0gYi54IC0gYS54O1xuICAgICAgICAgIGNvbnN0IGR5ID0gYi55IC0gYS55O1xuICAgICAgICAgIGNvbnN0IGRpc3QyID0gZHggKiBkeCArIGR5ICogZHkgKyBzb2Z0ZW5pbmc7XG4gICAgICAgICAgY29uc3QgaW52RCA9IDEgLyBNYXRoLnNxcnQoZGlzdDIpO1xuICAgICAgICAgIGNvbnN0IGYgPSAoRyAqIGIubWFzcykgLyBkaXN0MjtcbiAgICAgICAgICBheCArPSBkeCAqIGludkQgKiBmO1xuICAgICAgICAgIGF5ICs9IGR5ICogaW52RCAqIGY7XG5cbiAgICAgICAgICAvLyBEZXRlY3QgZHJhbWF0aWMgY2xvc2UgZW5jb3VudGVyIGJldHdlZW4gaW50cnVkZXIgYW5kIGJpbmFyeSBwYWlyXG4gICAgICAgICAgaWYgKFxuICAgICAgICAgICAgaXNHbG9iICYmXG4gICAgICAgICAgICB0aGlzLnNpbUNvb2xkb3duIDw9IDAgJiZcbiAgICAgICAgICAgIGEudGFnID09PSAnaW50cnVkZXInICYmXG4gICAgICAgICAgICAoYi50YWcgPT09ICdiaW5hcnlBJyB8fCBiLnRhZyA9PT0gJ2JpbmFyeUInKSAmJlxuICAgICAgICAgICAgZGlzdDIgPCAwLjAxNVxuICAgICAgICAgICkge1xuICAgICAgICAgICAgdGhpcy5zaW1Db29sZG93biA9IDIuNDtcbiAgICAgICAgICAgIC8vIEVuZXJneSBraWNrIHNpbXVsYXRpbmcgYSBzdGFyLWV4Y2hhbmdlIHNsaW5nc2hvdFxuICAgICAgICAgICAgYi52eCArPSAoYS52eCAtIGIudngpICogMC41NTtcbiAgICAgICAgICAgIGIudnkgKz0gKGEudnkgLSBiLnZ5KSAqIDAuNTU7XG4gICAgICAgICAgICBhLnZ4ICo9IDAuNDg7XG4gICAgICAgICAgICBhLnZ5ICo9IDAuNDg7XG4gICAgICAgICAgICBhLnRhZyA9ICdiaW5hcnlCJztcbiAgICAgICAgICAgIGIudGFnID0gJ2NvcmUnO1xuICAgICAgICAgICAgdGhpcy5hZGRTaG9ja3dhdmUoKGEueCArIGIueCkgKiAwLjUsIChhLnkgKyBiLnkpICogMC41LCAnI2ZmYmU0ZCcsIDAuNDIpO1xuICAgICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TaW1FdmVudCgnQklOQVJZIFNXQVAhIFNsaW5nc2hvdCBrZWVwcyBjb3JlIGJvdW5kIScsIHRydWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGEudnggKz0gYXggKiBoO1xuICAgICAgICBhLnZ5ICs9IGF5ICogaDtcbiAgICAgIH1cblxuICAgICAgZm9yIChjb25zdCBiIG9mIHRoaXMuc2ltQm9kaWVzKSB7XG4gICAgICAgIGIueCArPSBiLnZ4ICogaDtcbiAgICAgICAgYi55ICs9IGIudnkgKiBoO1xuXG4gICAgICAgIC8vIFNvZnQgY29udGFpbm1lbnQgaW4gZ2xvYnVsYXIgY29yZTsgb3BlbiBjbHVzdGVyIHN0YXJzIGZyZWVseSBkaXNwZXJzZSFcbiAgICAgICAgY29uc3QgciA9IE1hdGguaHlwb3QoYi54LCBiLnkpO1xuICAgICAgICBpZiAoaXNHbG9iICYmIHIgPiAxLjE1KSB7XG4gICAgICAgICAgY29uc3QgcHVsbCA9IChyIC0gMS4xNSkgKiAwLjg7XG4gICAgICAgICAgYi52eCAtPSAoYi54IC8gcikgKiBwdWxsICogaCAqIDEwO1xuICAgICAgICAgIGIudnkgLT0gKGIueSAvIHIpICogcHVsbCAqIGggKiAxMDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFJlY29yZCB0cmFpbHNcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5zaW1Cb2RpZXMpIHtcbiAgICAgIGIudHJhaWwucHVzaCh7IHg6IGIueCwgeTogYi55IH0pO1xuICAgICAgY29uc3QgbWF4VHJhaWwgPSBiLnRhZyA9PT0gJ2NvcmUnID8gMTggOiA0MjtcbiAgICAgIGlmIChiLnRyYWlsLmxlbmd0aCA+IG1heFRyYWlsKSBiLnRyYWlsLnNoaWZ0KCk7XG4gICAgfVxuXG4gICAgLy8gUmVwb3J0IGRpc3BlcnNhbCBpbiBPcGVuIENsdXN0ZXIgcHJlc2V0XG4gICAgaWYgKCFpc0dsb2IgJiYgdGhpcy5zaW1Db29sZG93biA8PSAwKSB7XG4gICAgICBjb25zdCBlc2NhcGVkID0gdGhpcy5zaW1Cb2RpZXMuZmlsdGVyKChiKSA9PiBNYXRoLmh5cG90KGIueCwgYi55KSA+IDAuNzIpLmxlbmd0aDtcbiAgICAgIGlmIChlc2NhcGVkID49IDUpIHtcbiAgICAgICAgdGhpcy5zaW1Db29sZG93biA9IDQuMDtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TaW1FdmVudCgnT3BlbiBDbHVzdGVyIERpc3BlcnNpbmchIFdlYWsgZ3Jhdml0eSBsZXRzIHNpYmxpbmdzIGRyaWZ0IGF3YXkuJywgZmFsc2UpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUodGhpcy5kcHIsIHRoaXMuZHByKTtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIGNvbnN0IGlzR2xvYiA9XG4gICAgICB0aGlzLm1vZGUgPT09ICdzaW0nXG4gICAgICAgID8gdGhpcy5zaW1QcmVzZXQgPT09ICdnbG9idWxhcidcbiAgICAgICAgOiB0aGlzLmNsdXN0ZXI/LnR5cGUgPT09ICdnbG9idWxhcic7XG5cbiAgICAvLyAxLiBCYWNrZ3JvdW5kIGltYWdlIChzYXBwaGlyZSBQbGVpYWRlcyBvciBnb2xkZW4gZ2xvYnVsYXIpXG4gICAgY29uc3QgYmdJbWcgPSBpc0dsb2IgPyB0aGlzLmJnR2xvYnVsYXIgOiB0aGlzLmJnU2FwcGhpcmU7XG4gICAgY29uc3QgYmdSZWFkeSA9IGlzR2xvYiA/IHRoaXMuYmdHbG9idWxhclJlYWR5IDogdGhpcy5iZ1NhcHBoaXJlUmVhZHk7XG4gICAgaWYgKGJnUmVhZHkpIHtcbiAgICAgIGNvbnN0IHNjYWxlID0gTWF0aC5tYXgodGhpcy53aWR0aCAvIGJnSW1nLndpZHRoLCB0aGlzLmhlaWdodCAvIGJnSW1nLmhlaWdodCk7XG4gICAgICBjb25zdCBkdyA9IGJnSW1nLndpZHRoICogc2NhbGU7XG4gICAgICBjb25zdCBkaCA9IGJnSW1nLmhlaWdodCAqIHNjYWxlO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC43MjtcbiAgICAgIGN0eC5kcmF3SW1hZ2UoYmdJbWcsICh0aGlzLndpZHRoIC0gZHcpICogMC41LCAodGhpcy5oZWlnaHQgLSBkaCkgKiAwLjUsIGR3LCBkaCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICAgIH0gZWxzZSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gaXNHbG9iID8gJyMwYzA5MDUnIDogJyMwNTBjMWInO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcbiAgICB9XG5cbiAgICBjb25zdCB7IGN4LCBjeSwgcmFkaXVzIH0gPSB0aGlzLmdldFJhZGFyR2VvbWV0cnkoKTtcblxuICAgIC8vIDIuIENlbnRyYWwgZ2xvd2luZyBjb3JlIGF1cmEgKGdvbGRlbiBoaXZlIHZzIHNhcHBoaXJlIG5lYnVsYSlcbiAgICBjb25zdCBhdXJhID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCBjeSwgNCwgY3gsIGN5LCByYWRpdXMgKiAwLjk1KTtcbiAgICBpZiAoaXNHbG9iKSB7XG4gICAgICBhdXJhLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDIxMiwgMTE4LCAwLjM0KScpO1xuICAgICAgYXVyYS5hZGRDb2xvclN0b3AoMC4zNSwgJ3JnYmEoMjU1LCAxNjgsIDY2LCAwLjE0KScpO1xuICAgICAgYXVyYS5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMCwgMCwgMCwgMCknKTtcbiAgICB9IGVsc2Uge1xuICAgICAgYXVyYS5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoOTIsIDE5OCwgMjU1LCAwLjIyKScpO1xuICAgICAgYXVyYS5hZGRDb2xvclN0b3AoMC40NSwgJ3JnYmEoNDIsIDExOCwgMjI0LCAwLjEpJyk7XG4gICAgICBhdXJhLmFkZENvbG9yU3RvcCgxLCAncmdiYSgwLCAwLCAwLCAwKScpO1xuICAgIH1cbiAgICBjdHguZmlsbFN0eWxlID0gYXVyYTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIHJhZGl1cyAqIDAuOTgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gMy4gQ29vcmRpbmF0ZSBSYWRhciBHcmlkIFJpbmdzICYgQ3Jvc3NoYWlyc1xuICAgIGNvbnN0IGdyaWRDb2xvciA9IGlzR2xvYiA/ICdyZ2JhKDI1NSwgMjAwLCAxMDUsIDAuMjIpJyA6ICdyZ2JhKDk1LCAxOTUsIDI1NSwgMC4yNCknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGdyaWRDb2xvcjtcbiAgICBjdHgubGluZVdpZHRoID0gMTtcblxuICAgIGZvciAoY29uc3QgZnJhYyBvZiBbMC4zMywgMC42NiwgMS4wXSkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIHJhZGl1cyAqIGZyYWMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBDcm9zc2hhaXJzXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oY3ggLSByYWRpdXMsIGN5KTtcbiAgICBjdHgubGluZVRvKGN4ICsgcmFkaXVzLCBjeSk7XG4gICAgY3R4Lm1vdmVUbyhjeCwgY3kgLSByYWRpdXMpO1xuICAgIGN0eC5saW5lVG8oY3gsIGN5ICsgcmFkaXVzKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBEaXN0YW5jZSByaW5nIGxhYmVsc1xuICAgIGN0eC5maWxsU3R5bGUgPSBpc0dsb2IgPyAncmdiYSgyNTUsIDIxNSwgMTQ1LCAwLjY1KScgOiAncmdiYSgxNDUsIDIxMiwgMjU1LCAwLjY1KSc7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LmZpbGxUZXh0KGlzR2xvYiA/ICcxMCBseScgOiAnNSBseScsIGN4ICsgcmFkaXVzICogMC4zNCwgY3kgLSA0KTtcbiAgICBjdHguZmlsbFRleHQoaXNHbG9iID8gJzI1IGx5JyA6ICcxNSBseScsIGN4ICsgcmFkaXVzICogMC42NywgY3kgLSA0KTtcblxuICAgIC8vIDQuIEFtYmllbnQgc3RhcmZpZWxkXG4gICAgZm9yIChjb25zdCBzdCBvZiB0aGlzLmFtYmllbnRTdGFycykge1xuICAgICAgY29uc3QgeCA9IGN4ICsgc3QucnggKiByYWRpdXM7XG4gICAgICBjb25zdCB5ID0gY3kgKyBzdC5yeSAqIHJhZGl1cztcbiAgICAgIGNvbnN0IHR3aW5rbGUgPSAwLjcyICsgMC4yOCAqIE1hdGguc2luKHRoaXMudGltZSAqIDIuMiArIHN0LnR3aW5rbGVQaGFzZSk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBzdC5hbHBoYSAqIHR3aW5rbGU7XG4gICAgICBjdHguZmlsbFN0eWxlID0gc3QuY29sb3I7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHgsIHksIHN0LnNpemUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICAgIGN0eC5nbG9iYWxBbHBoYSA9IDE7XG5cbiAgICBpZiAodGhpcy5tb2RlID09PSAncmFkYXInKSB7XG4gICAgICB0aGlzLnJlbmRlclJhZGFyU2NhbihjdHgsIGN4LCBjeSwgcmFkaXVzLCBpc0dsb2IpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnJlbmRlck5Cb2R5U2ltKGN0eCwgY3gsIGN5LCByYWRpdXMpO1xuICAgIH1cblxuICAgIC8vIDUuIFNob2Nrd2F2ZXNcbiAgICBmb3IgKGNvbnN0IHN3IG9mIHRoaXMuc2hvY2t3YXZlcykge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHN3LmNvbG9yO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gc3cuYWxwaGE7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3ggKyBzdy54ICogcmFkaXVzLCBjeSArIHN3LnkgKiByYWRpdXMsIHN3LnJhZGl1cyAqIHJhZGl1cywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJSYWRhclNjYW4oXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHJhZGl1czogbnVtYmVyLFxuICAgIGlzR2xvYjogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICAvLyBSb3RhdGluZyByYWRhciBzd2VlcCB3ZWRnZVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShjeCwgY3kpO1xuICAgIGN0eC5yb3RhdGUodGhpcy5zd2VlcEFuZ2xlKTtcbiAgICBjb25zdCBzd2VlcEdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMCwgMCwgNCwgMCwgMCwgcmFkaXVzKTtcbiAgICBzd2VlcEdyYWQuYWRkQ29sb3JTdG9wKDAsIGlzR2xvYiA/ICdyZ2JhKDI1NSwgMTk4LCA5MiwgMC4yMiknIDogJ3JnYmEoODQsIDIwNiwgMjU1LCAwLjI0KScpO1xuICAgIHN3ZWVwR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMCwgMCwgMCwgMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gc3dlZXBHcmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDAsIDApO1xuICAgIGN0eC5hcmMoMCwgMCwgcmFkaXVzLCAtMC40NSwgMCk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc0dsb2IgPyAncmdiYSgyNTUsIDIxNSwgMTI4LCAwLjY1KScgOiAncmdiYSgxMTAsIDIyMCwgMjU1LCAwLjcyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygwLCAwKTtcbiAgICBjdHgubGluZVRvKHJhZGl1cywgMCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBSZW5kZXIgc2Nhbm5hYmxlIGNsdXN0ZXIgc3RhcnNcbiAgICBmb3IgKGNvbnN0IHN0YXIgb2YgdGhpcy5zdGFycykge1xuICAgICAgY29uc3QgeCA9IGN4ICsgc3Rhci5yeCAqIHJhZGl1cztcbiAgICAgIGNvbnN0IHkgPSBjeSArIHN0YXIucnkgKiByYWRpdXM7XG4gICAgICBjb25zdCBjb2xvciA9IHRlbXBUb1N0YXJDb2xvcihzdGFyLnRlbXBLKTtcbiAgICAgIGNvbnN0IGlzSG92ZXJlZCA9IHN0YXIuaWQgPT09IHRoaXMuaG92ZXJlZFN0YXJJZDtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSBzdGFyLmlkID09PSB0aGlzLnNlbGVjdGVkU3RhcklkO1xuXG4gICAgICAvLyBTb2Z0IHN0YXIgaGFsb1xuICAgICAgY29uc3QgaGFsb1IgPSBzdGFyLnNpemUgKiAoc3Rhci5wbG90dGVkID8gMy4yIDogMi42KTtcbiAgICAgIGNvbnN0IGhhbG8gPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoeCwgeSwgMC41LCB4LCB5LCBoYWxvUik7XG4gICAgICBoYWxvLmFkZENvbG9yU3RvcCgwLCBjb2xvcik7XG4gICAgICBoYWxvLmFkZENvbG9yU3RvcCgwLjQ1LCBzdGFyLnBsb3R0ZWQgPyBgJHtjb2xvcn04OGAgOiBgJHtjb2xvcn00NGApO1xuICAgICAgaGFsby5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMCwwLDAsMCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBoYWxvO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyh4LCB5LCBoYWxvUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gQ29yZSBzdGFyIGRvdFxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmZmZmJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoeCwgeSwgTWF0aC5tYXgoMi4yLCBzdGFyLnNpemUgKiAwLjU1KSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gVW5wbG90dGVkIGdlbnRsZSBwdWxzaW5nIGJlYWNvbiByaW5nXG4gICAgICBpZiAoIXN0YXIucGxvdHRlZCkge1xuICAgICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMudGltZSAqIDMuNSArIHN0YXIucnggKiA4KTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaXNHbG9iXG4gICAgICAgICAgPyBgcmdiYSgyNTUsIDIxMCwgMTEwLCAkezAuMyArIHB1bHNlICogMC40NX0pYFxuICAgICAgICAgIDogYHJnYmEoMTAwLCAyMTUsIDI1NSwgJHswLjM1ICsgcHVsc2UgKiAwLjQ1fSlgO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS4yNTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHgsIHksIHN0YXIuc2l6ZSArIDQgKyBwdWxzZSAqIDMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gUGxvdHRlZCBkaWFtb25kIGNoZWNrIHJldGljbGVcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTMwLCAyNDAsIDE5NSwgMC43NSknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoeCwgeSwgc3Rhci5zaXplICsgMy41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cblxuICAgICAgLy8gSG92ZXIgb3IgVHVybm9mZiBTZWxlY3Rpb24gUmV0aWNsZVxuICAgICAgaWYgKGlzSG92ZXJlZCB8fCBpc1NlbGVjdGVkKSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGlzU2VsZWN0ZWQgPyAnIzUyZTNhNCcgOiAnI2ZmZmZmZic7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoeCwgeSwgc3Rhci5zaXplICsgOSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmZmZmJztcbiAgICAgICAgY3R4LmZvbnQgPSAnNzAwIDExcHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgICAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgICAgICBjdHguZmlsbFRleHQoYCR7c3Rhci5sYWJlbH0gKCR7TWF0aC5yb3VuZChzdGFyLnRlbXBLKX1LKWAsIHggKyBzdGFyLnNpemUgKyAxMiwgeSArIDQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTkJvZHlTaW0oXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHJhZGl1czogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIC8vIERyYXcgb3JiaXRhbCB0cmFpbHNcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5zaW1Cb2RpZXMpIHtcbiAgICAgIGlmIChiLnRyYWlsLmxlbmd0aCA8IDIpIGNvbnRpbnVlO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGIuY29sb3I7XG4gICAgICBjdHgubGluZVdpZHRoID0gYi50YWcgPT09ICdjb3JlJyA/IDEuMiA6IDIuMjtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGIudGFnID09PSAnY29yZScgPyAwLjM1IDogMC43O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBiLnRyYWlsLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHB4ID0gY3ggKyBiLnRyYWlsW2ldLnggKiByYWRpdXM7XG4gICAgICAgIGNvbnN0IHB5ID0gY3kgKyBiLnRyYWlsW2ldLnkgKiByYWRpdXM7XG4gICAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgICAgfVxuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBEcmF3IGJvZGllc1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLnNpbUJvZGllcykge1xuICAgICAgY29uc3QgcHggPSBjeCArIGIueCAqIHJhZGl1cztcbiAgICAgIGNvbnN0IHB5ID0gY3kgKyBiLnkgKiByYWRpdXM7XG5cbiAgICAgIGNvbnN0IGdsb3cgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQocHgsIHB5LCAxLCBweCwgcHksIGIucmFkaXVzICogMy4yKTtcbiAgICAgIGdsb3cuYWRkQ29sb3JTdG9wKDAsIGIuY29sb3IpO1xuICAgICAgZ2xvdy5hZGRDb2xvclN0b3AoMC40NSwgYCR7Yi5jb2xvcn02NmApO1xuICAgICAgZ2xvdy5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMCwwLDAsMCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBnbG93O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhweCwgcHksIGIucmFkaXVzICogMy4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhweCwgcHksIGIucmFkaXVzICogMC41NSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgaWYgKGIudGFnID09PSAnYmluYXJ5QScgfHwgYi50YWcgPT09ICdiaW5hcnlCJyB8fCBiLnRhZyA9PT0gJ2ludHJ1ZGVyJykge1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBiLmNvbG9yO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS40O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocHgsIHB5LCBiLnJhZGl1cyArIDQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERyYXcgc2xpbmdzaG90IGFpbSBhcnJvdyB3aGVuIGRyYWdnaW5nXG4gICAgaWYgKHRoaXMuZHJhZ1N0YXJ0ICYmIHRoaXMuZHJhZ0N1cnJlbnQpIHtcbiAgICAgIGNvbnN0IHgxID0gY3ggKyB0aGlzLmRyYWdTdGFydC54ICogcmFkaXVzO1xuICAgICAgY29uc3QgeTEgPSBjeSArIHRoaXMuZHJhZ1N0YXJ0LnkgKiByYWRpdXM7XG4gICAgICBjb25zdCB4MiA9IGN4ICsgdGhpcy5kcmFnQ3VycmVudC54ICogcmFkaXVzO1xuICAgICAgY29uc3QgeTIgPSBjeSArIHRoaXMuZHJhZ0N1cnJlbnQueSAqIHJhZGl1cztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjNjNkOGZmJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFs1LCA0XSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHgxLCB5MSk7XG4gICAgICBjdHgubGluZVRvKHgyLCB5Mik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHtcbiAgYWdlR3lyVG9TbGlkZXIsXG4gIENMVVNURVJTLFxuICBDT05DRVBUX1dJWkFSRFMsXG4gIGZvcm1hdEFnZUd5cixcbiAgZ2VuZXJhdGVDbHVzdGVyU3RhcnMsXG4gIGdldE1pbGVzdG9uZUZvclJwLFxuICBzbGlkZXJUb0FnZUd5cixcbiAgVk9DQUJfR0xPU1NBUlksXG59IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgeyBIUkNhbnZhcyB9IGZyb20gJy4vaHJDYW52YXMnO1xuaW1wb3J0IHsgUmFkYXJDYW52YXMgfSBmcm9tICcuL3JhZGFyQ2FudmFzJztcbmltcG9ydCB0eXBlIHtcbiAgQ2x1c3RlckRhdGEsXG4gIENsdXN0ZXJQaGFzZSxcbiAgR2FtZVNjcmVlbixcbiAgTGVmdE1vZGUsXG4gIFNhdmVEYXRhLFxuICBTdGFyTm9kZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIHJlc2VhcmNoUG9pbnRzOiAwLFxuICBkYXRlZENsdXN0ZXJJZHM6IFtdLFxuICBiZXN0QWNjdXJhY3lCeUNsdXN0ZXI6IHt9LFxuICBzZWVuV2l6YXJkczogW10sXG4gIHNpbUV4Y2hhbmdlc1dpdG5lc3NlZDogMCxcbiAgY3VycmVudENsdXN0ZXJJZDogQ0xVU1RFUlNbMF0uaWQsXG59O1xuXG5jb25zdCBTQVZFX0tFWSA9ICdzdGFyX2hpdmVfc2F2ZV92MSc7XG5jb25zdCBSRVFVSVJFRF9QTE9UX0ZSQUNUSU9OID0gMC41NTsgLy8gUGxvdCB+NTUlIG9mIHN0YXJzIHRvIHVubG9jayB0dXJub2ZmIHNlbGVjdGlvbiAob3IgYXV0by1zd2VlcCByZXN0KVxuXG5jbGFzcyBTdGFySGl2ZUFwcCB7XG4gIHByaXZhdGUgYXVkaW8gPSBjcmVhdGVBdWRpbyh7IGJnbVZvbHVtZTogMC4zNiwgc2Z4Vm9sdW1lOiAwLjcyLCBtdXRlU3RvcmFnZUtleTogJ3N0YXJfaGl2ZV9tdXRlZCcgfSk7XG4gIHByaXZhdGUgYXVkaW9Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBhdWRpb1VubG9ja2VkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBzYXZlOiBTYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBjdXJyZW50Q2x1c3RlcjogQ2x1c3RlckRhdGEgPSBDTFVTVEVSU1swXTtcbiAgcHJpdmF0ZSBzdGFyczogU3Rhck5vZGVbXSA9IFtdO1xuICBwcml2YXRlIHBoYXNlOiBDbHVzdGVyUGhhc2UgPSAnc2Nhbic7XG4gIHByaXZhdGUgbGVmdE1vZGU6IExlZnRNb2RlID0gJ3JhZGFyJztcbiAgcHJpdmF0ZSBzZWxlY3RlZFR1cm5vZmZJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2hvd1NhcHBoaXJlSGludCA9IHRydWU7XG4gIHByaXZhdGUgZXN0aW1hdGVkQWdlR3lyID0gMC4xNTtcblxuICBwcml2YXRlIHJhZGFyQ2FudmFzITogUmFkYXJDYW52YXM7XG4gIHByaXZhdGUgaHJDYW52YXMhOiBIUkNhbnZhcztcbiAgcHJpdmF0ZSB0aXRsZUJnQ2FudmFzITogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVCZ0N0eCE6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSB0aXRsZVN0YXJzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyOyByOiBudW1iZXI7IHNwZWVkOiBudW1iZXI7IGdvbGQ6IGJvb2xlYW47IHBoYXNlOiBudW1iZXIgfT4gPSBbXTtcblxuICBwcml2YXRlIHJhZklkID0gMDtcbiAgcHJpdmF0ZSBsYXN0VHMgPSAwO1xuICBwcml2YXRlIHRvYXN0VGltZXIgPSAwO1xuICBwcml2YXRlIGJnVGltZSA9IDA7XG5cbiAgLy8gRE9NIEVsZW1lbnRzXG4gIHByaXZhdGUgYXBwRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZVNjcmVlbkVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ2FtZVNoZWxsRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjbHVzdGVyU2VsZWN0RWwhOiBIVE1MU2VsZWN0RWxlbWVudDtcbiAgcHJpdmF0ZSB0eXBlQmFkZ2VFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNjb3JlRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRSYW5rRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWREYXRlZEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZUVsITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgb2JqU3RlcEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgb2JqTXNnRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5BdXRvc3dlZXBFbCE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blRvZ2dsZVNpbUVsITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmFkYXJQYW5lbFRpdGxlRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByYWRhckNvb3Jkc0VsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGFiUmFkYXJFbCE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRhYlNpbUVsITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmFkYXJPdmVybGF5SHVkRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzY2FuUHJvZ3Jlc3NFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNpbUNvbnRyb2xzRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzaW1QcmVzZXRHbG9iRWwhOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBzaW1QcmVzZXRPcGVuRWwhOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBzaW1FdmVudEJhZGdlRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBoclN0YXJSZWFkb3V0RWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5QdWxzZUhpbnRFbCE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGFnZVNsaWRlckVsITogSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBhZ2VSZWFkb3V0RWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Mb2NrQWdlRWwhOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAvLyBNb2RhbHNcbiAgcHJpdmF0ZSB3aXphcmRNb2RhbEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgd2l6YXJkVGFnRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB3aXphcmRUaXRsZUVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgd2l6YXJkQm9keUVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgd2l6YXJkRmFjdEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuV2l6YXJkT2tFbCE6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcmVzdWx0TW9kYWxFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlc3VsdFRpdGxlRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXN1bHRFc3RFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlc3VsdEFjdHVhbEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVzdWx0QWNjRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXN1bHRScEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVzdWx0VGFrZWF3YXlFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlc3VsdE1pbGVzdG9uZUVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVzdWx0U2ltRWwhOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXN1bHROZXh0RWwhOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGdsb3NzYXJ5TW9kYWxFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdsb3NzYXJ5TGlzdEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdm9jYWJQb3BvdmVyRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2b2NhYlBvcFRlcm1FbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZvY2FiUG9wRGVmRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2b2NhYlBvcEFuYWxvZ3lFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRvYXN0RWwhOiBIVE1MRWxlbWVudDtcblxuICBwdWJsaWMgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0aGlzLmNhY2hlRG9tKCk7XG4gICAgdGhpcy5idWlsZFRpdGxlU3RhcmZpZWxkKCk7XG4gICAgdGhpcy5wb3B1bGF0ZUNsdXN0ZXJTZWxlY3QoKTtcbiAgICB0aGlzLnBvcHVsYXRlR2xvc3NhcnkoKTtcblxuICAgIHRoaXMucmFkYXJDYW52YXMgPSBuZXcgUmFkYXJDYW52YXMoXG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmFkYXItY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQsXG4gICAgICB7XG4gICAgICAgIG9uUGxvdFN0YXI6IChzdGFyKSA9PiB0aGlzLmhhbmRsZVBsb3RTdGFyKHN0YXIpLFxuICAgICAgICBvbkhvdmVyU3RhcjogKHN0YXIpID0+IHRoaXMuaGFuZGxlSG92ZXJTdGFyKHN0YXIsICdyYWRhcicpLFxuICAgICAgICBvblNpbUV2ZW50OiAobGFiZWwsIGlzRXhjaGFuZ2UpID0+IHRoaXMuaGFuZGxlU2ltRXZlbnQobGFiZWwsIGlzRXhjaGFuZ2UpLFxuICAgICAgfVxuICAgICk7XG5cbiAgICB0aGlzLmhyQ2FudmFzID0gbmV3IEhSQ2FudmFzKFxuICAgICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hyLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50LFxuICAgICAge1xuICAgICAgICBvblNlbGVjdFN0YXI6IChzdGFyKSA9PiB0aGlzLmhhbmRsZUhSU2VsZWN0U3RhcihzdGFyKSxcbiAgICAgICAgb25Ib3ZlclN0YXI6IChzdGFyKSA9PiB0aGlzLmhhbmRsZUhvdmVyU3RhcihzdGFyLCAnaHInKSxcbiAgICAgIH1cbiAgICApO1xuXG4gICAgdGhpcy5iaW5kVWlFdmVudHMoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG5cbiAgICAvLyBIeWRyYXRlIHNhdmVkIHByb2dyZXNzXG4gICAgYXdhaXQgdGhpcy5oeWRyYXRlU2F2ZSgpO1xuXG4gICAgLy8gUHJlbG9hZCBhdWRpbyBidWZmZXJzXG4gICAgdGhpcy5wcmVsb2FkQXVkaW8oKTtcblxuICAgIC8vIFdhaXQgYnJpZWZseSBmb3Igb2ZmbGluZSBmb250cyBiZWZvcmUgZmlyc3QgY2FudmFzIHRleHQgZHJhd1xuICAgIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtkb2N1bWVudC5mb250cy5yZWFkeSwgbmV3IFByb21pc2UoKHIpID0+IHNldFRpbWVvdXQociwgMzUwKSldKTtcbiAgICB9XG5cbiAgICB0aGlzLmhhbmRsZVJlc2l6ZSgpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB0aGlzLmhhbmRsZVJlc2l6ZSgpKTtcblxuICAgIC8vIFN0YXJ0IG1haW4gcmVuZGVyIGxvb3BcbiAgICB0aGlzLmxhc3RUcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKHRzKSA9PiB0aGlzLmxvb3AodHMpKTtcbiAgfVxuXG4gIHByaXZhdGUgY2FjaGVEb20oKTogdm9pZCB7XG4gICAgY29uc3QgJCA9IDxUIGV4dGVuZHMgSFRNTEVsZW1lbnQ+KGlkOiBzdHJpbmcpID0+IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKSBhcyBUO1xuICAgIHRoaXMuYXBwRWwgPSAkKCdhcHAnKTtcbiAgICB0aGlzLnRpdGxlU2NyZWVuRWwgPSAkKCd0aXRsZS1zY3JlZW4nKTtcbiAgICB0aGlzLmdhbWVTaGVsbEVsID0gJCgnZ2FtZS1zaGVsbCcpO1xuICAgIHRoaXMudGl0bGVCZ0NhbnZhcyA9ICQ8SFRNTENhbnZhc0VsZW1lbnQ+KCdiZy10aXRsZS1jYW52YXMnKTtcbiAgICB0aGlzLnRpdGxlQmdDdHggPSB0aGlzLnRpdGxlQmdDYW52YXMuZ2V0Q29udGV4dCgnMmQnKSE7XG5cbiAgICB0aGlzLmNsdXN0ZXJTZWxlY3RFbCA9ICQ8SFRNTFNlbGVjdEVsZW1lbnQ+KCdjbHVzdGVyLXNlbGVjdCcpO1xuICAgIHRoaXMudHlwZUJhZGdlRWwgPSAkKCdjbHVzdGVyLXR5cGUtYmFkZ2UnKTtcbiAgICB0aGlzLmh1ZFNjb3JlRWwgPSAkKCdodWQtc2NvcmUnKTtcbiAgICB0aGlzLmh1ZFJhbmtFbCA9ICQoJ2h1ZC1yYW5rJyk7XG4gICAgdGhpcy5odWREYXRlZEVsID0gJCgnaHVkLWRhdGVkJyk7XG4gICAgdGhpcy5idG5NdXRlRWwgPSAkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLW11dGUnKTtcblxuICAgIHRoaXMub2JqU3RlcEVsID0gJCgnb2JqZWN0aXZlLXN0ZXAnKTtcbiAgICB0aGlzLm9iak1zZ0VsID0gJCgnb2JqZWN0aXZlLW1zZycpO1xuICAgIHRoaXMuYnRuQXV0b3N3ZWVwRWwgPSAkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLWF1dG9zd2VlcCcpO1xuICAgIHRoaXMuYnRuVG9nZ2xlU2ltRWwgPSAkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXRvZ2dsZS1zaW0nKTtcblxuICAgIHRoaXMucmFkYXJQYW5lbFRpdGxlRWwgPSAkKCdyYWRhci1wYW5lbC10aXRsZScpO1xuICAgIHRoaXMucmFkYXJDb29yZHNFbCA9ICQoJ3JhZGFyLWNvb3JkcycpO1xuICAgIHRoaXMudGFiUmFkYXJFbCA9ICQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCd0YWItcmFkYXInKTtcbiAgICB0aGlzLnRhYlNpbUVsID0gJDxIVE1MQnV0dG9uRWxlbWVudD4oJ3RhYi1zaW0nKTtcbiAgICB0aGlzLnJhZGFyT3ZlcmxheUh1ZEVsID0gJCgncmFkYXItb3ZlcmxheS1odWQnKTtcbiAgICB0aGlzLnNjYW5Qcm9ncmVzc0VsID0gJCgnc2Nhbi1wcm9ncmVzcy10ZXh0Jyk7XG5cbiAgICB0aGlzLnNpbUNvbnRyb2xzRWwgPSAkKCdzaW0tY29udHJvbHMnKTtcbiAgICB0aGlzLnNpbVByZXNldEdsb2JFbCA9ICQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdzaW0tcHJlc2V0LWdsb2J1bGFyJyk7XG4gICAgdGhpcy5zaW1QcmVzZXRPcGVuRWwgPSAkPEhUTUxCdXR0b25FbGVtZW50Pignc2ltLXByZXNldC1vcGVuJyk7XG4gICAgdGhpcy5zaW1FdmVudEJhZGdlRWwgPSAkKCdzaW0tZXZlbnQtYmFkZ2UnKTtcblxuICAgIHRoaXMuaHJTdGFyUmVhZG91dEVsID0gJCgnaHItc3Rhci1yZWFkb3V0Jyk7XG4gICAgdGhpcy5idG5QdWxzZUhpbnRFbCA9ICQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tcHVsc2UtaGludCcpO1xuICAgIHRoaXMuYWdlU2xpZGVyRWwgPSAkPEhUTUxJbnB1dEVsZW1lbnQ+KCdhZ2Utc2xpZGVyJyk7XG4gICAgdGhpcy5hZ2VSZWFkb3V0RWwgPSAkKCdhZ2UtcmVhZG91dCcpO1xuICAgIHRoaXMuYnRuTG9ja0FnZUVsID0gJDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1sb2NrLWFnZScpO1xuXG4gICAgdGhpcy53aXphcmRNb2RhbEVsID0gJCgnd2l6YXJkLW1vZGFsJyk7XG4gICAgdGhpcy53aXphcmRUYWdFbCA9ICQoJ3dpemFyZC10YWcnKTtcbiAgICB0aGlzLndpemFyZFRpdGxlRWwgPSAkKCd3aXphcmQtdGl0bGUnKTtcbiAgICB0aGlzLndpemFyZEJvZHlFbCA9ICQoJ3dpemFyZC1ib2R5Jyk7XG4gICAgdGhpcy53aXphcmRGYWN0RWwgPSAkKCd3aXphcmQtZmFjdCcpO1xuICAgIHRoaXMuYnRuV2l6YXJkT2tFbCA9ICQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4td2l6YXJkLW9rJyk7XG5cbiAgICB0aGlzLnJlc3VsdE1vZGFsRWwgPSAkKCdyZXN1bHQtbW9kYWwnKTtcbiAgICB0aGlzLnJlc3VsdFRpdGxlRWwgPSAkKCdyZXN1bHQtdGl0bGUnKTtcbiAgICB0aGlzLnJlc3VsdEVzdEVsID0gJCgncmVzdWx0LWVzdCcpO1xuICAgIHRoaXMucmVzdWx0QWN0dWFsRWwgPSAkKCdyZXN1bHQtYWN0dWFsJyk7XG4gICAgdGhpcy5yZXN1bHRBY2NFbCA9ICQoJ3Jlc3VsdC1hY2MnKTtcbiAgICB0aGlzLnJlc3VsdFJwRWwgPSAkKCdyZXN1bHQtcnAnKTtcbiAgICB0aGlzLnJlc3VsdFRha2Vhd2F5RWwgPSAkKCdyZXN1bHQtdGFrZWF3YXknKTtcbiAgICB0aGlzLnJlc3VsdE1pbGVzdG9uZUVsID0gJCgncmVzdWx0LW1pbGVzdG9uZS1iYW5uZXInKTtcbiAgICB0aGlzLmJ0blJlc3VsdFNpbUVsID0gJDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1yZXN1bHQtc2ltJyk7XG4gICAgdGhpcy5idG5SZXN1bHROZXh0RWwgPSAkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXJlc3VsdC1uZXh0Jyk7XG5cbiAgICB0aGlzLmdsb3NzYXJ5TW9kYWxFbCA9ICQoJ2dsb3NzYXJ5LW1vZGFsJyk7XG4gICAgdGhpcy5nbG9zc2FyeUxpc3RFbCA9ICQoJ2dsb3NzYXJ5LWxpc3QnKTtcbiAgICB0aGlzLnZvY2FiUG9wb3ZlckVsID0gJCgndm9jYWItcG9wb3ZlcicpO1xuICAgIHRoaXMudm9jYWJQb3BUZXJtRWwgPSAkKCd2b2NhYi1wb3AtdGVybScpO1xuICAgIHRoaXMudm9jYWJQb3BEZWZFbCA9ICQoJ3ZvY2FiLXBvcC1kZWYnKTtcbiAgICB0aGlzLnZvY2FiUG9wQW5hbG9neUVsID0gJCgndm9jYWItcG9wLWFuYWxvZ3knKTtcbiAgICB0aGlzLnRvYXN0RWwgPSAkKCd0b2FzdCcpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlU2F2ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgbG9hZGVkID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVEYXRhPihTQVZFX0tFWSwgc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSkpO1xuICAgICAgaWYgKGxvYWRlZCAmJiB0eXBlb2YgbG9hZGVkID09PSAnb2JqZWN0Jykge1xuICAgICAgICB0aGlzLnNhdmUgPSB7XG4gICAgICAgICAgLi4uc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSksXG4gICAgICAgICAgLi4ubG9hZGVkLFxuICAgICAgICAgIHJlc2VhcmNoUG9pbnRzOiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkLnJlc2VhcmNoUG9pbnRzKSA/IGxvYWRlZC5yZXNlYXJjaFBvaW50cyA6IDAsXG4gICAgICAgICAgZGF0ZWRDbHVzdGVySWRzOiBBcnJheS5pc0FycmF5KGxvYWRlZC5kYXRlZENsdXN0ZXJJZHMpID8gbG9hZGVkLmRhdGVkQ2x1c3RlcklkcyA6IFtdLFxuICAgICAgICAgIHNlZW5XaXphcmRzOiBBcnJheS5pc0FycmF5KGxvYWRlZC5zZWVuV2l6YXJkcykgPyBsb2FkZWQuc2VlbldpemFyZHMgOiBbXSxcbiAgICAgICAgICBzaW1FeGNoYW5nZXNXaXRuZXNzZWQ6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQuc2ltRXhjaGFuZ2VzV2l0bmVzc2VkKVxuICAgICAgICAgICAgPyBsb2FkZWQuc2ltRXhjaGFuZ2VzV2l0bmVzc2VkXG4gICAgICAgICAgICA6IDAsXG4gICAgICAgICAgYmVzdEFjY3VyYWN5QnlDbHVzdGVyOlxuICAgICAgICAgICAgbG9hZGVkLmJlc3RBY2N1cmFjeUJ5Q2x1c3RlciAmJiB0eXBlb2YgbG9hZGVkLmJlc3RBY2N1cmFjeUJ5Q2x1c3RlciA9PT0gJ29iamVjdCdcbiAgICAgICAgICAgICAgPyBsb2FkZWQuYmVzdEFjY3VyYWN5QnlDbHVzdGVyXG4gICAgICAgICAgICAgIDoge30sXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLnNhdmUgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgICB9XG5cbiAgICBjb25zdCBidG5Db250aW51ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29udGludWUnKTtcbiAgICBpZiAoYnRuQ29udGludWUgJiYgKHRoaXMuc2F2ZS5yZXNlYXJjaFBvaW50cyA+IDAgfHwgdGhpcy5zYXZlLmRhdGVkQ2x1c3Rlcklkcy5sZW5ndGggPiAwKSkge1xuICAgICAgYnRuQ29udGludWUuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoeyBbU0FWRV9LRVldOiB0aGlzLnNhdmUgfSksIHsgaW50ZXJ2YWxNczogMTIwMDAgfSk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIHByZWxvYWRBdWRpbygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2Nvc21pY19hbWJpZW50Lm1wMycsXG4gICAgICAgIHBpbmc6ICdhc3NldHMvYXVkaW8vc2Z4X3Bpbmcud2F2JyxcbiAgICAgICAgcGxvdDogJ2Fzc2V0cy9hdWRpby9zZnhfcGxvdC53YXYnLFxuICAgICAgICB0dXJub2ZmOiAnYXNzZXRzL2F1ZGlvL3NmeF90dXJub2ZmLndhdicsXG4gICAgICAgIG9rOiAnYXNzZXRzL2F1ZGlvL3NmeF9jYWxpYnJhdGVfb2sud2F2JyxcbiAgICAgICAgbWlzczogJ2Fzc2V0cy9hdWRpby9zZnhfY2FsaWJyYXRlX21pc3Mud2F2JyxcbiAgICAgICAgc2xpbmdzaG90OiAnYXNzZXRzL2F1ZGlvL3NmeF9zbGluZ3Nob3Qud2F2JyxcbiAgICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgICAgIG1pbGVzdG9uZTogJ2Fzc2V0cy9hdWRpby9zZnhfbWlsZXN0b25lLndhdicsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuYXVkaW9Mb2FkZWQgPSB0cnVlO1xuICAgICAgaWYgKHRoaXMuYXVkaW9VbmxvY2tlZCAmJiAhdGhpcy5hdWRpby5pc011dGVkKCkpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA5MDAgfSk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBBdWRpbyBsb2FkaW5nIGZhaWxlZCBzaWxlbnRseSBpbiBoZWFkbGVzcy9vZmZsaW5lIGVkZ2UgY2FzZXNcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVubG9ja0F1ZGlvT25jZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hdWRpb1VubG9ja2VkKSByZXR1cm47XG4gICAgdGhpcy5hdWRpb1VubG9ja2VkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIGlmICh0aGlzLmF1ZGlvTG9hZGVkICYmICF0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDkwMCB9KTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZVxuICAgIH1cbiAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgfVxuXG4gIHByaXZhdGUgcGxheVNmeChrZXk6IHN0cmluZywgcmF0ZSA9IDEpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYXVkaW9VbmxvY2tlZCB8fCAhdGhpcy5hdWRpb0xvYWRlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoa2V5LCB7IHJhdGUsIGppdHRlcjogMC4wNCB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUJ1dHRvbigpOiB2b2lkIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICAgIHRoaXMuYnRuTXV0ZUVsLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnQXVkaW86IE9GRicgOiAnQXVkaW86IE9OJztcbiAgICB0aGlzLmJ0bk11dGVFbC5zZXRBdHRyaWJ1dGUoJ2FyaWEtcHJlc3NlZCcsIFN0cmluZyhtdXRlZCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRpdGxlU3RhcmZpZWxkKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVTdGFycyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTYwOyBpKyspIHtcbiAgICAgIHRoaXMudGl0bGVTdGFycy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgcjogMC43ICsgTWF0aC5yYW5kb20oKSAqIDIuMSxcbiAgICAgICAgc3BlZWQ6IDAuMDA1ICsgTWF0aC5yYW5kb20oKSAqIDAuMDE0LFxuICAgICAgICBnb2xkOiBpICUgMiA9PT0gMCxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9wdWxhdGVDbHVzdGVyU2VsZWN0KCk6IHZvaWQge1xuICAgIHRoaXMuY2x1c3RlclNlbGVjdEVsLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgYyBvZiBDTFVTVEVSUykge1xuICAgICAgY29uc3Qgb3B0ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnb3B0aW9uJyk7XG4gICAgICBvcHQudmFsdWUgPSBjLmlkO1xuICAgICAgY29uc3QgZG9uZSA9IHRoaXMuc2F2ZS5kYXRlZENsdXN0ZXJJZHMuaW5jbHVkZXMoYy5pZCkgPyAnXHUyNzEzICcgOiAnJztcbiAgICAgIG9wdC50ZXh0Q29udGVudCA9IGAke2RvbmV9JHtjLm5hbWV9YDtcbiAgICAgIHRoaXMuY2x1c3RlclNlbGVjdEVsLmFwcGVuZENoaWxkKG9wdCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwb3B1bGF0ZUdsb3NzYXJ5KCk6IHZvaWQge1xuICAgIHRoaXMuZ2xvc3NhcnlMaXN0RWwuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBpdGVtIG9mIFZPQ0FCX0dMT1NTQVJZKSB7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9ICdnbG9zc2FyeS1pdGVtJztcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktdGVybVwiPiR7aXRlbS50ZXJtfTwvZGl2PlxuICAgICAgICA8cCBjbGFzcz1cImdsb3NzYXJ5LWRlZlwiPiR7aXRlbS5kZWZpbml0aW9ufTwvcD5cbiAgICAgICAgPHAgY2xhc3M9XCJnbG9zc2FyeS1hbmFsb2d5XCI+XHVEODNEXHVEQ0ExIDxzdHJvbmc+VGhpbmsgb2YgaXQgbGlrZTo8L3N0cm9uZz4gJHtpdGVtLmFuYWxvZ3l9PC9wPlxuICAgICAgYDtcbiAgICAgIHRoaXMuZ2xvc3NhcnlMaXN0RWwuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kVWlFdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3QgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykhO1xuICAgIGNvbnN0IGJ0bkNvbnRpbnVlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb250aW51ZScpITtcblxuICAgIGJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy51bmxvY2tBdWRpb09uY2UoKTtcbiAgICAgIHRoaXMucGxheVNmeCgncGluZycpO1xuICAgICAgdGhpcy5zdGFydEV4cGVkaXRpb24oZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgYnRuQ29udGludWUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnVubG9ja0F1ZGlvT25jZSgpO1xuICAgICAgdGhpcy5wbGF5U2Z4KCdwaW5nJyk7XG4gICAgICB0aGlzLnN0YXJ0RXhwZWRpdGlvbih0cnVlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuY2x1c3RlclNlbGVjdEVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NoYW5nZScsICgpID0+IHtcbiAgICAgIHRoaXMucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMubG9hZENsdXN0ZXIodGhpcy5jbHVzdGVyU2VsZWN0RWwudmFsdWUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlRWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnVubG9ja0F1ZGlvT25jZSgpO1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnknKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmdsb3NzYXJ5TW9kYWxFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnktY2xvc2UnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmdsb3NzYXJ5TW9kYWxFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ3VpZGUnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICBpZiAodGhpcy5sZWZ0TW9kZSA9PT0gJ3NpbScpIHtcbiAgICAgICAgdGhpcy5zaG93V2l6YXJkKCdzdGFyX2V4Y2hhbmdlJywgdHJ1ZSk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdzY2FuJykge1xuICAgICAgICB0aGlzLnNob3dXaXphcmQodGhpcy5jdXJyZW50Q2x1c3Rlci50eXBlID09PSAnZ2xvYnVsYXInID8gJ2dsb2J1bGFyX2NsdXN0ZXInIDogJ29wZW5fY2x1c3RlcicsIHRydWUpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAndHVybm9mZicpIHtcbiAgICAgICAgdGhpcy5zaG93V2l6YXJkKCdocl90dXJub2ZmJywgdHJ1ZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNob3dXaXphcmQoJ2lzb2Nocm9uZV9hZ2UnLCB0cnVlKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuYnRuV2l6YXJkT2tFbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMud2l6YXJkTW9kYWxFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQXV0b3N3ZWVwRWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnBsYXlTZngoJ3BpbmcnKTtcbiAgICAgIHRoaXMucGxvdEFsbFN0YXJzKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blRvZ2dsZVNpbUVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5zZXRMZWZ0TW9kZSh0aGlzLmxlZnRNb2RlID09PSAncmFkYXInID8gJ3NpbScgOiAncmFkYXInKTtcbiAgICB9KTtcblxuICAgIHRoaXMudGFiUmFkYXJFbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2V0TGVmdE1vZGUoJ3JhZGFyJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnRhYlNpbUVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5zZXRMZWZ0TW9kZSgnc2ltJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbVByZXNldEdsb2JFbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2V0U2ltUHJlc2V0KCdnbG9idWxhcicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW1QcmVzZXRPcGVuRWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNldFNpbVByZXNldCgnb3BlbicpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NpbS1idG4taW50cnVkZXInKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnBsYXlTZngoJ3NsaW5nc2hvdCcpO1xuICAgICAgdGhpcy5yYWRhckNhbnZhcy5sYXVuY2hJbnRydWRlcigpO1xuICAgICAgdGhpcy5zaW1FdmVudEJhZGdlRWwudGV4dENvbnRlbnQgPSAnSW50cnVkZXIgSW5jb21pbmchIFdhdGNoIHRoZSBiaW5hcnkgcGFpci4uLic7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2ltLWJ0bi1yZXNldCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMucmFkYXJDYW52YXMucmVzZXRTaW0odGhpcy5yYWRhckNhbnZhcy5nZXRTaW1QcmVzZXQoKSk7XG4gICAgICB0aGlzLnNpbUV2ZW50QmFkZ2VFbC50ZXh0Q29udGVudCA9XG4gICAgICAgIHRoaXMucmFkYXJDYW52YXMuZ2V0U2ltUHJlc2V0KCkgPT09ICdnbG9idWxhcidcbiAgICAgICAgICA/ICdEZW5zZSBHbG9idWxhciBDb3JlIFJlc2V0IFx1MDBCNyBCaW5hcnkgT3JiaXRpbmcnXG4gICAgICAgICAgOiAnTG9vc2UgT3BlbiBDbHVzdGVyIFJlc2V0IFx1MDBCNyBTaWJsaW5ncyBEcmlmdGluZyc7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blB1bHNlSGludEVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5zaG93U2FwcGhpcmVIaW50ID0gIXRoaXMuc2hvd1NhcHBoaXJlSGludDtcbiAgICAgIHRoaXMuYnRuUHVsc2VIaW50RWwuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5zaG93U2FwcGhpcmVIaW50KTtcbiAgICAgIHRoaXMuc3luY0hSU3RhdGUoKTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KHRoaXMuc2hvd1NhcHBoaXJlSGludCA/ICdTYXBwaGlyZSBUdXJub2ZmIEhpbnQgT04nIDogJ1NhcHBoaXJlIFR1cm5vZmYgSGludCBPRkYnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYWdlU2xpZGVyRWwuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICBjb25zdCB2YWwgPSBwYXJzZUZsb2F0KHRoaXMuYWdlU2xpZGVyRWwudmFsdWUpO1xuICAgICAgdGhpcy5lc3RpbWF0ZWRBZ2VHeXIgPSBzbGlkZXJUb0FnZUd5cih2YWwpO1xuICAgICAgdGhpcy5hZ2VSZWFkb3V0RWwudGV4dENvbnRlbnQgPSBmb3JtYXRBZ2VHeXIodGhpcy5lc3RpbWF0ZWRBZ2VHeXIpO1xuICAgICAgdGhpcy5zeW5jSFJTdGF0ZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Mb2NrQWdlRWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmxvY2tBZ2UoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVzdWx0TmV4dEVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5yZXN1bHRNb2RhbEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgY29uc3QgaWR4ID0gQ0xVU1RFUlMuZmluZEluZGV4KChjKSA9PiBjLmlkID09PSB0aGlzLmN1cnJlbnRDbHVzdGVyLmlkKTtcbiAgICAgIGNvbnN0IG5leHQgPSBDTFVTVEVSU1soaWR4ICsgMSkgJSBDTFVTVEVSUy5sZW5ndGhdO1xuICAgICAgdGhpcy5sb2FkQ2x1c3RlcihuZXh0LmlkKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVzdWx0U2ltRWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnJlc3VsdE1vZGFsRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNldExlZnRNb2RlKCdzaW0nKTtcbiAgICB9KTtcblxuICAgIC8vIElubGluZSB2b2NhYnVsYXJ5IHBvcC11cCBkZWxlZ2F0aW9uXG4gICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgY29uc3QgdGFyZ2V0ID0gZS50YXJnZXQgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgICAgaWYgKCF0YXJnZXQpIHJldHVybjtcbiAgICAgIGNvbnN0IHZvY2FiRWwgPSB0YXJnZXQuY2xvc2VzdCgnW2RhdGEtdm9jYWJdJykgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgICAgaWYgKHZvY2FiRWwpIHtcbiAgICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgICAgY29uc3Qga2V5ID0gdm9jYWJFbC5nZXRBdHRyaWJ1dGUoJ2RhdGEtdm9jYWInKTtcbiAgICAgICAgaWYgKGtleSkgdGhpcy5vcGVuVm9jYWJQb3BvdmVyKGtleSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICghdGFyZ2V0LmNsb3Nlc3QoJyN2b2NhYi1wb3BvdmVyJykpIHtcbiAgICAgICAgdGhpcy52b2NhYlBvcG92ZXJFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdm9jYWItY2xvc2UnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnZvY2FiUG9wb3ZlckVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgYWNjZXNzaWJpbGl0eTogU3BhY2UvRW50ZXIgc2NhbnMgbmV4dCBzdGFyIG9yIGxhdW5jaGVzIGludHJ1ZGVyOyBMZWZ0L1JpZ2h0IHR1bmVzIGFnZSBzbGlkZXJcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgaWYgKGUua2V5ID09PSAnICcgfHwgZS5rZXkgPT09ICdFbnRlcicpIHtcbiAgICAgICAgaWYgKGRvY3VtZW50LmFjdGl2ZUVsZW1lbnQgJiYgWydCVVRUT04nLCAnU0VMRUNUJywgJ0lOUFVUJ10uaW5jbHVkZXMoZG9jdW1lbnQuYWN0aXZlRWxlbWVudC50YWdOYW1lKSkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMudW5sb2NrQXVkaW9PbmNlKCk7XG4gICAgICAgIGlmICh0aGlzLmxlZnRNb2RlID09PSAnc2ltJykge1xuICAgICAgICAgIHRoaXMucGxheVNmeCgnc2xpbmdzaG90Jyk7XG4gICAgICAgICAgdGhpcy5yYWRhckNhbnZhcy5sYXVuY2hJbnRydWRlcigpO1xuICAgICAgICAgIHRoaXMuc2ltRXZlbnRCYWRnZUVsLnRleHRDb250ZW50ID0gJ0ludHJ1ZGVyIEluY29taW5nISBXYXRjaCB0aGUgYmluYXJ5IHBhaXIuLi4nO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdzY2FuJykge1xuICAgICAgICAgIGNvbnN0IG5leHRVbnBsb3R0ZWQgPSB0aGlzLnN0YXJzLmZpbmQoKHMpID0+ICFzLnBsb3R0ZWQpO1xuICAgICAgICAgIGlmIChuZXh0VW5wbG90dGVkKSB0aGlzLmhhbmRsZVBsb3RTdGFyKG5leHRVbnBsb3R0ZWQpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICd0dXJub2ZmJykge1xuICAgICAgICAgIHRoaXMucGlja1R1cm5vZmZTdGFyKCk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ2NhbGlicmF0ZScpIHtcbiAgICAgICAgICB0aGlzLmxvY2tBZ2UoKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93UmlnaHQnIHx8IGUua2V5ID09PSAnZCcgfHwgZS5rZXkgPT09ICdEJykge1xuICAgICAgICBjb25zdCBuZXh0VmFsID0gTWF0aC5taW4oMTAwLCBwYXJzZUZsb2F0KHRoaXMuYWdlU2xpZGVyRWwudmFsdWUpICsgMyk7XG4gICAgICAgIHRoaXMuYWdlU2xpZGVyRWwudmFsdWUgPSBTdHJpbmcobmV4dFZhbCk7XG4gICAgICAgIHRoaXMuZXN0aW1hdGVkQWdlR3lyID0gc2xpZGVyVG9BZ2VHeXIobmV4dFZhbCk7XG4gICAgICAgIHRoaXMuYWdlUmVhZG91dEVsLnRleHRDb250ZW50ID0gZm9ybWF0QWdlR3lyKHRoaXMuZXN0aW1hdGVkQWdlR3lyKTtcbiAgICAgICAgdGhpcy5zeW5jSFJTdGF0ZSgpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93TGVmdCcgfHwgZS5rZXkgPT09ICdhJyB8fCBlLmtleSA9PT0gJ0EnKSB7XG4gICAgICAgIGNvbnN0IG5leHRWYWwgPSBNYXRoLm1heCgwLCBwYXJzZUZsb2F0KHRoaXMuYWdlU2xpZGVyRWwudmFsdWUpIC0gMyk7XG4gICAgICAgIHRoaXMuYWdlU2xpZGVyRWwudmFsdWUgPSBTdHJpbmcobmV4dFZhbCk7XG4gICAgICAgIHRoaXMuZXN0aW1hdGVkQWdlR3lyID0gc2xpZGVyVG9BZ2VHeXIobmV4dFZhbCk7XG4gICAgICAgIHRoaXMuYWdlUmVhZG91dEVsLnRleHRDb250ZW50ID0gZm9ybWF0QWdlR3lyKHRoaXMuZXN0aW1hdGVkQWdlR3lyKTtcbiAgICAgICAgdGhpcy5zeW5jSFJTdGF0ZSgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuVm9jYWJQb3BvdmVyKGtleTogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgZW50cnkgPSBWT0NBQl9HTE9TU0FSWS5maW5kKCh2KSA9PiB2LmtleSA9PT0ga2V5KTtcbiAgICBpZiAoIWVudHJ5KSByZXR1cm47XG4gICAgdGhpcy5wbGF5U2Z4KCdjbGljaycpO1xuICAgIHRoaXMudm9jYWJQb3BUZXJtRWwudGV4dENvbnRlbnQgPSBlbnRyeS50ZXJtO1xuICAgIHRoaXMudm9jYWJQb3BEZWZFbC50ZXh0Q29udGVudCA9IGVudHJ5LmRlZmluaXRpb247XG4gICAgdGhpcy52b2NhYlBvcEFuYWxvZ3lFbC50ZXh0Q29udGVudCA9IGBcdUQ4M0RcdURDQTEgJHtlbnRyeS5hbmFsb2d5fWA7XG4gICAgdGhpcy52b2NhYlBvcG92ZXJFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRFeHBlZGl0aW9uKGNvbnRpbnVlU2F2ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnRpdGxlU2NyZWVuRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5nYW1lU2hlbGxFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIGlmICghY29udGludWVTYXZlZCkge1xuICAgICAgLy8gRnJlc2ggc3RhcnQgb24gQ2x1c3RlciAxIChQbGVpYWRlcykgd2hpbGUga2VlcGluZyBsaWZldGltZSBSUCBpZiBhbnlcbiAgICAgIHRoaXMubG9hZENsdXN0ZXIoQ0xVU1RFUlNbMF0uaWQpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBleGlzdHMgPSBDTFVTVEVSUy5zb21lKChjKSA9PiBjLmlkID09PSB0aGlzLnNhdmUuY3VycmVudENsdXN0ZXJJZCk7XG4gICAgICB0aGlzLmxvYWRDbHVzdGVyKGV4aXN0cyA/IHRoaXMuc2F2ZS5jdXJyZW50Q2x1c3RlcklkIDogQ0xVU1RFUlNbMF0uaWQpO1xuICAgIH1cblxuICAgIHRoaXMuaGFuZGxlUmVzaXplKCk7XG4gIH1cblxuICBwdWJsaWMgbG9hZENsdXN0ZXIoY2x1c3RlcklkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBjbHVzdGVyID0gQ0xVU1RFUlMuZmluZCgoYykgPT4gYy5pZCA9PT0gY2x1c3RlcklkKSA/PyBDTFVTVEVSU1swXTtcbiAgICB0aGlzLmN1cnJlbnRDbHVzdGVyID0gY2x1c3RlcjtcbiAgICB0aGlzLnNhdmUuY3VycmVudENsdXN0ZXJJZCA9IGNsdXN0ZXIuaWQ7XG4gICAgdGhpcy5zdGFycyA9IGdlbmVyYXRlQ2x1c3RlclN0YXJzKGNsdXN0ZXIpO1xuICAgIHRoaXMucGhhc2UgPSAnc2Nhbic7XG4gICAgdGhpcy5zZWxlY3RlZFR1cm5vZmZJZCA9IG51bGw7XG4gICAgdGhpcy5sZWZ0TW9kZSA9ICdyYWRhcic7XG5cbiAgICAvLyBFbmFibGUgc2FwcGhpcmUgcHVsc2UgaGludCBhdXRvbWF0aWNhbGx5IG9uIGZpcnN0IGNsdXN0ZXIgKHR1dG9yaWFsKVxuICAgIHRoaXMuc2hvd1NhcHBoaXJlSGludCA9IGNsdXN0ZXIuaWQgPT09ICdtNDVfcGxlaWFkZXMnIHx8IHRoaXMuc2F2ZS5kYXRlZENsdXN0ZXJJZHMubGVuZ3RoIDwgMjtcbiAgICB0aGlzLmJ0blB1bHNlSGludEVsLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMuc2hvd1NhcHBoaXJlSGludCk7XG5cbiAgICAvLyBTdGFydCBzbGlkZXIgc2xpZ2h0bHkgYXdheSBmcm9tIHRydXRoIHNvIHBsYXllciBhY3RpdmVseSBjYWxpYnJhdGVzXG4gICAgdGhpcy5lc3RpbWF0ZWRBZ2VHeXIgPSBjbHVzdGVyLnR5cGUgPT09ICdnbG9idWxhcicgPyAyLjUgOiAxLjI7XG4gICAgdGhpcy5hZ2VTbGlkZXJFbC52YWx1ZSA9IFN0cmluZyhhZ2VHeXJUb1NsaWRlcih0aGlzLmVzdGltYXRlZEFnZUd5cikpO1xuICAgIHRoaXMuYWdlUmVhZG91dEVsLnRleHRDb250ZW50ID0gZm9ybWF0QWdlR3lyKHRoaXMuZXN0aW1hdGVkQWdlR3lyKTtcbiAgICB0aGlzLmJ0bkxvY2tBZ2VFbC5kaXNhYmxlZCA9IHRydWU7XG5cbiAgICAvLyBUaGVtZSBzaGlmdDogc2FwcGhpcmUtUGxlaWFkZXMgdnMgZ29sZGVuLWdsb2J1bGFyLXNwaGVyZVxuICAgIGNvbnN0IGlzR2xvYiA9IGNsdXN0ZXIudHlwZSA9PT0gJ2dsb2J1bGFyJztcbiAgICB0aGlzLmFwcEVsLmNsYXNzTGlzdC50b2dnbGUoJ3RoZW1lLWdsb2J1bGFyJywgaXNHbG9iKTtcbiAgICB0aGlzLmFwcEVsLmNsYXNzTGlzdC50b2dnbGUoJ3RoZW1lLXNhcHBoaXJlJywgIWlzR2xvYik7XG5cbiAgICB0aGlzLnR5cGVCYWRnZUVsLnRleHRDb250ZW50ID0gaXNHbG9iID8gJ0dMT0JVTEFSIENMVVNURVInIDogJ09QRU4gQ0xVU1RFUic7XG4gICAgdGhpcy50eXBlQmFkZ2VFbC5jbGFzc05hbWUgPSBgdHlwZS1iYWRnZSAke2lzR2xvYiA/ICdiYWRnZS1nbG9idWxhcicgOiAnYmFkZ2Utb3Blbid9YDtcbiAgICB0aGlzLnJhZGFyQ29vcmRzRWwudGV4dENvbnRlbnQgPSBgJHtjbHVzdGVyLmNvb3Jkc0xhYmVsfSBcdTAwQjcgJHtjbHVzdGVyLnN0YXJDb3VudExhYmVsfWA7XG5cbiAgICB0aGlzLnBvcHVsYXRlQ2x1c3RlclNlbGVjdCgpO1xuICAgIHRoaXMuY2x1c3RlclNlbGVjdEVsLnZhbHVlID0gY2x1c3Rlci5pZDtcblxuICAgIHRoaXMucmFkYXJDYW52YXMuc2V0TW9kZSgncmFkYXInKTtcbiAgICB0aGlzLnJhZGFyQ2FudmFzLnNldENsdXN0ZXIoY2x1c3RlciwgdGhpcy5zdGFycyk7XG4gICAgdGhpcy5zeW5jSFJTdGF0ZSgpO1xuICAgIHRoaXMudXBkYXRlTGVmdE1vZGVVSSgpO1xuICAgIHRoaXMudXBkYXRlSHVkQW5kT2JqZWN0aXZlKCk7XG5cbiAgICAvLyBBdXRvbWF0aWNhbGx5IHRyaWdnZXIgY29uY2VwdCB3aXphcmQgaWYgbmV3IGNvbmNlcHRcbiAgICBpZiAoY2x1c3Rlci5pZCA9PT0gJ200NV9wbGVpYWRlcycgJiYgIXRoaXMuc2F2ZS5zZWVuV2l6YXJkcy5pbmNsdWRlcygnb3Blbl9jbHVzdGVyJykpIHtcbiAgICAgIHRoaXMuc2hvd1dpemFyZCgnb3Blbl9jbHVzdGVyJyk7XG4gICAgfSBlbHNlIGlmIChpc0dsb2IgJiYgIXRoaXMuc2F2ZS5zZWVuV2l6YXJkcy5pbmNsdWRlcygnZ2xvYnVsYXJfY2x1c3RlcicpKSB7XG4gICAgICB0aGlzLnNob3dXaXphcmQoJ2dsb2J1bGFyX2NsdXN0ZXInKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dXaXphcmQoaWQ6IHN0cmluZywgZm9yY2UgPSBmYWxzZSk6IHZvaWQge1xuICAgIGNvbnN0IHdpeiA9IENPTkNFUFRfV0laQVJEU1tpZF07XG4gICAgaWYgKCF3aXopIHJldHVybjtcbiAgICBpZiAoIWZvcmNlICYmIHRoaXMuc2F2ZS5zZWVuV2l6YXJkcy5pbmNsdWRlcyhpZCkpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuc2F2ZS5zZWVuV2l6YXJkcy5pbmNsdWRlcyhpZCkpIHtcbiAgICAgIHRoaXMuc2F2ZS5zZWVuV2l6YXJkcy5wdXNoKGlkKTtcbiAgICAgIHZvaWQgc2F2ZVN0YXRlKFNBVkVfS0VZLCB0aGlzLnNhdmUpO1xuICAgIH1cbiAgICB0aGlzLndpemFyZFRhZ0VsLnRleHRDb250ZW50ID0gd2l6LnRhZztcbiAgICB0aGlzLndpemFyZFRpdGxlRWwudGV4dENvbnRlbnQgPSB3aXoudGl0bGU7XG4gICAgdGhpcy53aXphcmRCb2R5RWwuaW5uZXJIVE1MID0gd2l6LmJvZHlIdG1sO1xuICAgIHRoaXMud2l6YXJkRmFjdEVsLnRleHRDb250ZW50ID0gd2l6LmZhY3Q7XG4gICAgdGhpcy5idG5XaXphcmRPa0VsLnRleHRDb250ZW50ID0gd2l6LmN0YUxhYmVsO1xuICAgIHRoaXMud2l6YXJkTW9kYWxFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUGxvdFN0YXIoc3RhcjogU3Rhck5vZGUpOiB2b2lkIHtcbiAgICBpZiAoc3Rhci5wbG90dGVkKSByZXR1cm47XG4gICAgc3Rhci5wbG90dGVkID0gdHJ1ZTtcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3NjYW4nICYmICF0aGlzLndpemFyZE1vZGFsRWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgdGhpcy53aXphcmRNb2RhbEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgICBjb25zdCBwbG90dGVkID0gdGhpcy5zdGFycy5maWx0ZXIoKHMpID0+IHMucGxvdHRlZCkubGVuZ3RoO1xuICAgIGNvbnN0IHBpdGNoID0gMC44OCArIChwbG90dGVkIC8gTWF0aC5tYXgoMSwgdGhpcy5zdGFycy5sZW5ndGgpKSAqIDAuMzU7XG4gICAgdGhpcy5wbGF5U2Z4KCdwbG90JywgcGl0Y2gpO1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTApO1xuXG4gICAgLy8gQ2hlY2sgaWYgZW5vdWdoIHN0YXJzIGFyZSBwbG90dGVkIHRvIG1vdmUgdG8gVHVybm9mZiBTZWxlY3Rpb25cbiAgICBjb25zdCBuZWVkZWQgPSBNYXRoLmNlaWwodGhpcy5zdGFycy5sZW5ndGggKiBSRVFVSVJFRF9QTE9UX0ZSQUNUSU9OKTtcbiAgICBjb25zdCB0dXJub2ZmU3RhciA9IHRoaXMuc3RhcnMuZmluZCgocykgPT4gcy5yb2xlID09PSAndHVybm9mZicpO1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAnc2NhbicgJiYgcGxvdHRlZCA+PSBuZWVkZWQpIHtcbiAgICAgIC8vIEVuc3VyZSB0dXJub2ZmIHN0YXIgaXMgYWxzbyBwbG90dGVkIHNvIHBsYXllciBjYW4gYWx3YXlzIGZpbmQgaXQgY2xlYW5seVxuICAgICAgaWYgKHR1cm5vZmZTdGFyICYmICF0dXJub2ZmU3Rhci5wbG90dGVkKSB7XG4gICAgICAgIHR1cm5vZmZTdGFyLnBsb3R0ZWQgPSB0cnVlO1xuICAgICAgfVxuICAgICAgdGhpcy5waGFzZSA9ICd0dXJub2ZmJztcbiAgICAgIHRoaXMuc2hvd1dpemFyZCgnaHJfdHVybm9mZicpO1xuICAgIH1cblxuICAgIHRoaXMuc3luY0hSU3RhdGUoKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZEFuZE9iamVjdGl2ZSgpO1xuICB9XG5cbiAgcHVibGljIHBsb3RBbGxTdGFycygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdGFycykge1xuICAgICAgcy5wbG90dGVkID0gdHJ1ZTtcbiAgICB9XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdzY2FuJykge1xuICAgICAgdGhpcy5waGFzZSA9ICd0dXJub2ZmJztcbiAgICAgIHRoaXMuc2hvd1dpemFyZCgnaHJfdHVybm9mZicpO1xuICAgIH1cbiAgICB0aGlzLnN5bmNIUlN0YXRlKCk7XG4gICAgdGhpcy51cGRhdGVIdWRBbmRPYmplY3RpdmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlSG92ZXJTdGFyKHN0YXI6IFN0YXJOb2RlIHwgbnVsbCwgc291cmNlOiAncmFkYXInIHwgJ2hyJyk6IHZvaWQge1xuICAgIGNvbnN0IGlkID0gc3RhciA/IHN0YXIuaWQgOiBudWxsO1xuICAgIGlmIChzb3VyY2UgPT09ICdyYWRhcicpIHtcbiAgICAgIHRoaXMuaHJDYW52YXMuc2V0SG92ZXJlZFN0YXJJZChpZCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucmFkYXJDYW52YXMuc2V0SG92ZXJlZFN0YXJJZChpZCk7XG4gICAgfVxuXG4gICAgaWYgKHN0YXIpIHtcbiAgICAgIGNvbnN0IGx1bVN0ciA9IHN0YXIubHVtID49IDEwID8gTWF0aC5yb3VuZChzdGFyLmx1bSkudG9TdHJpbmcoKSA6IHN0YXIubHVtLnRvRml4ZWQoMik7XG4gICAgICB0aGlzLmhyU3RhclJlYWRvdXRFbC50ZXh0Q29udGVudCA9IGAke3N0YXIubGFiZWx9IFx1MDBCNyAke01hdGgucm91bmQoc3Rhci50ZW1wSyl9SyAoVHlwZSAke3N0YXIuc3BlY3RyYWx9KSBcdTAwQjcgJHtsdW1TdHJ9IExcdTI2MDlgO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmhyU3RhclJlYWRvdXRFbC50ZXh0Q29udGVudCA9ICdIb3ZlciBvciB0YXAgYW55IHN0YXInO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlSFJTZWxlY3RTdGFyKHN0YXI6IFN0YXJOb2RlKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdzY2FuJykge1xuICAgICAgdGhpcy5zaG93VG9hc3QoJ1NjYW4gYSBmZXcgbW9yZSBzdGFycyBvbiB0aGUgUmFkYXIgZmlyc3QhJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnZGF0ZWQnKSByZXR1cm47XG5cbiAgICAvLyBBY2NlcHQgdGhlIHRydWUgdHVybm9mZiBzdGFyIE9SIGEgc3RhciBpbW1lZGlhdGVseSBhZGphY2VudCB0byB0aGUgdHVybm9mZiBrbmVlXG4gICAgY29uc3QgdG8gPSB0aGlzLnN0YXJzLmZpbmQoKHMpID0+IHMucm9sZSA9PT0gJ3R1cm5vZmYnKSE7XG4gICAgY29uc3QgdGVtcFJhdGlvID0gTWF0aC5hYnMoc3Rhci50ZW1wSyAtIHRvLnRlbXBLKSAvIE1hdGgubWF4KDEwMDAsIHRvLnRlbXBLKTtcbiAgICBjb25zdCBsdW1SYXRpbyA9IE1hdGguYWJzKE1hdGgubG9nMTAoc3Rhci5sdW0pIC0gTWF0aC5sb2cxMCh0by5sdW0pKTtcblxuICAgIGlmIChzdGFyLnJvbGUgPT09ICd0dXJub2ZmJyB8fCAodGVtcFJhdGlvIDwgMC4xNCAmJiBsdW1SYXRpbyA8IDAuMzUpKSB7XG4gICAgICB0aGlzLnNlbGVjdGVkVHVybm9mZklkID0gdG8uaWQ7XG4gICAgICB0aGlzLnJhZGFyQ2FudmFzLnNldFNlbGVjdGVkU3RhcklkKHRvLmlkKTtcbiAgICAgIHRoaXMucGhhc2UgPSAnY2FsaWJyYXRlJztcbiAgICAgIHRoaXMuYnRuTG9ja0FnZUVsLmRpc2FibGVkID0gZmFsc2U7XG4gICAgICB0aGlzLnBsYXlTZngoJ3R1cm5vZmYnKTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTgpO1xuICAgICAgdGhpcy5zaG93VG9hc3QoJ1R1cm5vZmYgUG9pbnQgTG9ja2VkISBOb3cgYWxpZ24gdGhlIElzb2Nocm9uZSBBZ2UgU2xpZGVyLicpO1xuICAgICAgdGhpcy5zaG93V2l6YXJkKCdpc29jaHJvbmVfYWdlJyk7XG4gICAgICB0aGlzLnN5bmNIUlN0YXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZUh1ZEFuZE9iamVjdGl2ZSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnBsYXlTZngoJ21pc3MnKTtcbiAgICAgIGlmIChzdGFyLnJvbGUgPT09ICdyZWRfZ2lhbnQnKSB7XG4gICAgICAgIHRoaXMuc2hvd1RvYXN0KCdUaGF0IHN0YXIgaXMgYWxyZWFkeSBhIFJlZCBHaWFudCEgTG9vayB3aGVyZSB0aGUgZGlhZ29uYWwgbGluZSBiZW5kcyBvZmYuJyk7XG4gICAgICB9IGVsc2UgaWYgKHN0YXIucm9sZSA9PT0gJ2JsdWVfc3RyYWdnbGVyJykge1xuICAgICAgICB0aGlzLnNob3dUb2FzdCgnT29oLCBhIEJsdWUgU3RyYWdnbGVyISBGb3JtZWQgYnkgc3RhciBjb2xsaXNpb25zXHUyMDE0bG9vayBsb3dlciBmb3IgdGhlIHRydWUgVHVybm9mZi4nKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2hvd1RvYXN0KCdUb28gbG93IG9uIHRoZSBNYWluIFNlcXVlbmNlXHUyMDE0bG9vayBmb3IgdGhlIHRvcCBiZW5kIChUdXJub2ZmIFBvaW50KSEnKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGlja1R1cm5vZmZTdGFyKCk6IHZvaWQge1xuICAgIGNvbnN0IHRvID0gdGhpcy5zdGFycy5maW5kKChzKSA9PiBzLnJvbGUgPT09ICd0dXJub2ZmJyk7XG4gICAgaWYgKHRvKSB7XG4gICAgICB0by5wbG90dGVkID0gdHJ1ZTtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnc2NhbicpIHRoaXMucGhhc2UgPSAndHVybm9mZic7XG4gICAgICB0aGlzLmhhbmRsZUhSU2VsZWN0U3Rhcih0byk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldEFnZUd5cihhZ2VHeXI6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZXN0aW1hdGVkQWdlR3lyID0gTWF0aC5tYXgoMC4xLCBNYXRoLm1pbigxMy41LCBhZ2VHeXIpKTtcbiAgICB0aGlzLmFnZVNsaWRlckVsLnZhbHVlID0gU3RyaW5nKGFnZUd5clRvU2xpZGVyKHRoaXMuZXN0aW1hdGVkQWdlR3lyKSk7XG4gICAgdGhpcy5hZ2VSZWFkb3V0RWwudGV4dENvbnRlbnQgPSBmb3JtYXRBZ2VHeXIodGhpcy5lc3RpbWF0ZWRBZ2VHeXIpO1xuICAgIHRoaXMuc3luY0hSU3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBsb2NrQWdlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnY2FsaWJyYXRlJykgcmV0dXJuO1xuXG4gICAgY29uc3QgYWN0dWFsID0gdGhpcy5jdXJyZW50Q2x1c3Rlci5hZ2VHeXI7XG4gICAgY29uc3QgZXN0ID0gdGhpcy5lc3RpbWF0ZWRBZ2VHeXI7XG4gICAgLy8gTG9nLXNwYWNlIHJlbGF0aXZlIGFjY3VyYWN5IHNvIGJvdGggMTE1TSB5ciBhbmQgMTNCIHlyIGZlZWwgZmFpciBhbmQgaW50dWl0aXZlXG4gICAgY29uc3QgbG9nRXJyID0gTWF0aC5hYnMoTWF0aC5sb2cxMChlc3QpIC0gTWF0aC5sb2cxMChhY3R1YWwpKTtcbiAgICBjb25zdCBhY2N1cmFjeSA9IE1hdGgubWF4KDI1LCBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoKDEgLSBsb2dFcnIgLyAwLjU1KSAqIDEwMCkpKTtcblxuICAgIGlmIChhY2N1cmFjeSA8IDYyKSB7XG4gICAgICB0aGlzLnBsYXlTZngoJ21pc3MnKTtcbiAgICAgIGNvbnN0IGRpciA9IGVzdCA8IGFjdHVhbCA/ICdPTERFUiAoc2xpZGUgcmlnaHQpJyA6ICdZT1VOR0VSIChzbGlkZSBsZWZ0KSc7XG4gICAgICB0aGlzLnNob3dUb2FzdChgSXNvY2hyb25lIGtuZWUgZG9lc25cdTIwMTl0IG1hdGNoIHlldCEgVHJ5IHNsaWRpbmcgJHtkaXJ9LmApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMucGhhc2UgPSAnZGF0ZWQnO1xuICAgIHRoaXMuYnRuTG9ja0FnZUVsLmRpc2FibGVkID0gdHJ1ZTtcblxuICAgIGNvbnN0IHByZXZSYW5rID0gZ2V0TWlsZXN0b25lRm9yUnAodGhpcy5zYXZlLnJlc2VhcmNoUG9pbnRzKS50aXRsZTtcbiAgICBjb25zdCBmaXJzdFRpbWUgPSAhdGhpcy5zYXZlLmRhdGVkQ2x1c3Rlcklkcy5pbmNsdWRlcyh0aGlzLmN1cnJlbnRDbHVzdGVyLmlkKTtcbiAgICBjb25zdCBlYXJuZWRScCA9IGZpcnN0VGltZSA/IE1hdGgucm91bmQoMTQwICsgYWNjdXJhY3kgKiAxLjQpIDogTWF0aC5yb3VuZChhY2N1cmFjeSAqIDAuNCk7XG4gICAgdGhpcy5zYXZlLnJlc2VhcmNoUG9pbnRzICs9IGVhcm5lZFJwO1xuICAgIGlmIChmaXJzdFRpbWUpIHtcbiAgICAgIHRoaXMuc2F2ZS5kYXRlZENsdXN0ZXJJZHMucHVzaCh0aGlzLmN1cnJlbnRDbHVzdGVyLmlkKTtcbiAgICB9XG4gICAgY29uc3QgcHJldkJlc3QgPSB0aGlzLnNhdmUuYmVzdEFjY3VyYWN5QnlDbHVzdGVyW3RoaXMuY3VycmVudENsdXN0ZXIuaWRdID8/IDA7XG4gICAgdGhpcy5zYXZlLmJlc3RBY2N1cmFjeUJ5Q2x1c3Rlclt0aGlzLmN1cnJlbnRDbHVzdGVyLmlkXSA9IE1hdGgubWF4KHByZXZCZXN0LCBhY2N1cmFjeSk7XG4gICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHRoaXMuc2F2ZSk7XG5cbiAgICBjb25zdCBuZXdNaWxlc3RvbmUgPSBnZXRNaWxlc3RvbmVGb3JScCh0aGlzLnNhdmUucmVzZWFyY2hQb2ludHMpO1xuICAgIGNvbnN0IHJhbmtlZFVwID0gbmV3TWlsZXN0b25lLnRpdGxlICE9PSBwcmV2UmFuaztcblxuICAgIHRoaXMucGxheVNmeChyYW5rZWRVcCA/ICdtaWxlc3RvbmUnIDogJ29rJyk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigyNSk7XG5cbiAgICB0aGlzLnJlc3VsdFRpdGxlRWwudGV4dENvbnRlbnQgPSB0aGlzLmN1cnJlbnRDbHVzdGVyLm5hbWU7XG4gICAgdGhpcy5yZXN1bHRFc3RFbC50ZXh0Q29udGVudCA9IGZvcm1hdEFnZUd5cihlc3QpO1xuICAgIHRoaXMucmVzdWx0QWN0dWFsRWwudGV4dENvbnRlbnQgPSBmb3JtYXRBZ2VHeXIoYWN0dWFsKTtcbiAgICB0aGlzLnJlc3VsdEFjY0VsLnRleHRDb250ZW50ID0gYCR7YWNjdXJhY3l9JWA7XG4gICAgdGhpcy5yZXN1bHRScEVsLnRleHRDb250ZW50ID0gYCske2Vhcm5lZFJwfSBSUGA7XG4gICAgdGhpcy5yZXN1bHRUYWtlYXdheUVsLnRleHRDb250ZW50ID0gdGhpcy5jdXJyZW50Q2x1c3Rlci50YWtlYXdheTtcblxuICAgIGlmIChyYW5rZWRVcCkge1xuICAgICAgdGhpcy5yZXN1bHRNaWxlc3RvbmVFbC50ZXh0Q29udGVudCA9IGBcdTI2MDUgQ09TTUlDIE1JTEVTVE9ORSBVTkxPQ0tFRDogJHtuZXdNaWxlc3RvbmUudGl0bGV9IFx1MjAxNCAke25ld01pbGVzdG9uZS5kZXNjcmlwdGlvbn1gO1xuICAgICAgdGhpcy5yZXN1bHRNaWxlc3RvbmVFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yZXN1bHRNaWxlc3RvbmVFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBTaG93IENvcmUgU2ltIGJ1dHRvbiBwcm9taW5lbnRseSBvbiBHbG9idWxhciBDbHVzdGVyc1xuICAgIHRoaXMuYnRuUmVzdWx0U2ltRWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdGhpcy5jdXJyZW50Q2x1c3Rlci50eXBlICE9PSAnZ2xvYnVsYXInKTtcbiAgICB0aGlzLnJlc3VsdE1vZGFsRWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICB0aGlzLnBvcHVsYXRlQ2x1c3RlclNlbGVjdCgpO1xuICAgIHRoaXMuY2x1c3RlclNlbGVjdEVsLnZhbHVlID0gdGhpcy5jdXJyZW50Q2x1c3Rlci5pZDtcbiAgICB0aGlzLnN5bmNIUlN0YXRlKCk7XG4gICAgdGhpcy51cGRhdGVIdWRBbmRPYmplY3RpdmUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRMZWZ0TW9kZShtb2RlOiBMZWZ0TW9kZSk6IHZvaWQge1xuICAgIHRoaXMubGVmdE1vZGUgPSBtb2RlO1xuICAgIHRoaXMucmFkYXJDYW52YXMuc2V0TW9kZShtb2RlKTtcbiAgICB0aGlzLnVwZGF0ZUxlZnRNb2RlVUkoKTtcbiAgICBpZiAobW9kZSA9PT0gJ3NpbScpIHtcbiAgICAgIHRoaXMuc2hvd1dpemFyZCgnc3Rhcl9leGNoYW5nZScpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRTaW1QcmVzZXQocHJlc2V0OiAnZ2xvYnVsYXInIHwgJ29wZW4nKTogdm9pZCB7XG4gICAgdGhpcy5yYWRhckNhbnZhcy5yZXNldFNpbShwcmVzZXQpO1xuICAgIHRoaXMuc2ltUHJlc2V0R2xvYkVsLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHByZXNldCA9PT0gJ2dsb2J1bGFyJyk7XG4gICAgdGhpcy5zaW1QcmVzZXRPcGVuRWwuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgcHJlc2V0ID09PSAnb3BlbicpO1xuICAgIHRoaXMuc2ltRXZlbnRCYWRnZUVsLnRleHRDb250ZW50ID1cbiAgICAgIHByZXNldCA9PT0gJ2dsb2J1bGFyJ1xuICAgICAgICA/ICdEZW5zZSBHbG9idWxhciBDb3JlIFx1MDBCNyBMYXVuY2ggSW50cnVkZXIhJ1xuICAgICAgICA6ICdMb29zZSBPcGVuIENsdXN0ZXIgXHUwMEI3IFdhdGNoIFNpYmxpbmdzIERpc3BlcnNlJztcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlU2ltRXZlbnQobGFiZWw6IHN0cmluZywgaXNFeGNoYW5nZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc2ltRXZlbnRCYWRnZUVsLnRleHRDb250ZW50ID0gbGFiZWw7XG4gICAgaWYgKGlzRXhjaGFuZ2UpIHtcbiAgICAgIHRoaXMucGxheVNmeCgnc2xpbmdzaG90JywgMS4xNSk7XG4gICAgICB0aGlzLnNhdmUuc2ltRXhjaGFuZ2VzV2l0bmVzc2VkICs9IDE7XG4gICAgICBpZiAodGhpcy5zYXZlLnNpbUV4Y2hhbmdlc1dpdG5lc3NlZCA8PSAzKSB7XG4gICAgICAgIHRoaXMuc2F2ZS5yZXNlYXJjaFBvaW50cyArPSA0NTtcbiAgICAgICAgdGhpcy5zaG93VG9hc3QoJ1N0YXItRXhjaGFuZ2UgV2l0bmVzc2VkISArNDUgUmVzZWFyY2ggUG9pbnRzJyk7XG4gICAgICAgIHZvaWQgc2F2ZVN0YXRlKFNBVkVfS0VZLCB0aGlzLnNhdmUpO1xuICAgICAgICB0aGlzLnVwZGF0ZUh1ZEFuZE9iamVjdGl2ZSgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTGVmdE1vZGVVSSgpOiB2b2lkIHtcbiAgICBjb25zdCBpc1NpbSA9IHRoaXMubGVmdE1vZGUgPT09ICdzaW0nO1xuICAgIHRoaXMudGFiUmFkYXJFbC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCAhaXNTaW0pO1xuICAgIHRoaXMudGFiU2ltRWwuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgaXNTaW0pO1xuICAgIHRoaXMucmFkYXJPdmVybGF5SHVkRWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgaXNTaW0pO1xuICAgIHRoaXMuc2ltQ29udHJvbHNFbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNTaW0pO1xuICAgIHRoaXMucmFkYXJQYW5lbFRpdGxlRWwudGV4dENvbnRlbnQgPSBpc1NpbVxuICAgICAgPyAnU1RBUi1FWENIQU5HRSBDT1JFIFNJTVVMQVRPUidcbiAgICAgIDogJ0NPT1JESU5BVEUgUkFEQVIgUExPVFRFUic7XG4gICAgY29uc3QgcHJlc2V0ID0gdGhpcy5yYWRhckNhbnZhcy5nZXRTaW1QcmVzZXQoKTtcbiAgICB0aGlzLnNpbVByZXNldEdsb2JFbC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBwcmVzZXQgPT09ICdnbG9idWxhcicpO1xuICAgIHRoaXMuc2ltUHJlc2V0T3BlbkVsLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHByZXNldCA9PT0gJ29wZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0hSU3RhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5ockNhbnZhcy5zZXRTdGF0ZSh7XG4gICAgICBzdGFyczogdGhpcy5zdGFycyxcbiAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgc2VsZWN0ZWRUdXJub2ZmSWQ6IHRoaXMuc2VsZWN0ZWRUdXJub2ZmSWQsXG4gICAgICBzaG93U2FwcGhpcmVIaW50OiB0aGlzLnNob3dTYXBwaGlyZUhpbnQsXG4gICAgICBlc3RpbWF0ZWRBZ2VHeXI6IHRoaXMuZXN0aW1hdGVkQWdlR3lyLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIdWRBbmRPYmplY3RpdmUoKTogdm9pZCB7XG4gICAgY29uc3QgcGxvdHRlZCA9IHRoaXMuc3RhcnMuZmlsdGVyKChzKSA9PiBzLnBsb3R0ZWQpLmxlbmd0aDtcbiAgICBjb25zdCB0b3RhbCA9IHRoaXMuc3RhcnMubGVuZ3RoO1xuICAgIGNvbnN0IG1pbGVzdG9uZSA9IGdldE1pbGVzdG9uZUZvclJwKHRoaXMuc2F2ZS5yZXNlYXJjaFBvaW50cyk7XG5cbiAgICB0aGlzLmh1ZFNjb3JlRWwudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zYXZlLnJlc2VhcmNoUG9pbnRzKTtcbiAgICB0aGlzLmh1ZFJhbmtFbC50ZXh0Q29udGVudCA9IG1pbGVzdG9uZS50aXRsZTtcbiAgICB0aGlzLmh1ZERhdGVkRWwudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNhdmUuZGF0ZWRDbHVzdGVySWRzLmxlbmd0aH0vJHtDTFVTVEVSUy5sZW5ndGh9YDtcbiAgICB0aGlzLnNjYW5Qcm9ncmVzc0VsLnRleHRDb250ZW50ID0gYFBsb3R0ZWQ6ICR7cGxvdHRlZH0gLyAke3RvdGFsfWA7XG5cbiAgICAvLyBTaG93IEF1dG8tU3dlZXAgc2hvcnRjdXQgb25jZSBwbGF5ZXIgaGFzIHBsb3R0ZWQgYXQgbGVhc3QgMyBzdGFycyBtYW51YWxseVxuICAgIHRoaXMuYnRuQXV0b3N3ZWVwRWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgISh0aGlzLnBoYXNlID09PSAnc2NhbicgJiYgcGxvdHRlZCA+PSAzICYmIHBsb3R0ZWQgPCB0b3RhbCkpO1xuXG4gICAgLy8gU2hvdyBDb3JlIFNpbSBxdWljayBjaGlwIG9uIEdsb2J1bGFyIENsdXN0ZXJzXG4gICAgdGhpcy5idG5Ub2dnbGVTaW1FbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCB0aGlzLmN1cnJlbnRDbHVzdGVyLnR5cGUgIT09ICdnbG9idWxhcicpO1xuICAgIHRoaXMuYnRuVG9nZ2xlU2ltRWwudGV4dENvbnRlbnQgPSB0aGlzLmxlZnRNb2RlID09PSAnc2ltJyA/ICdCYWNrIHRvIFJhZGFyJyA6ICdDb3JlIFN0YXItRXhjaGFuZ2UgU2ltJztcblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnc2NhbicpIHtcbiAgICAgIHRoaXMub2JqU3RlcEVsLnRleHRDb250ZW50ID0gJ1NURVAgMSBPRiAzIFx1MDBCNyBSQURBUiBTQ0FOJztcbiAgICAgIHRoaXMub2JqTXNnRWwudGV4dENvbnRlbnQgPSBgVGFwIG9yIHN3ZWVwIGdsb3dpbmcgc3RhcnMgb24gdGhlIFJhZGFyICgke3Bsb3R0ZWR9LyR7dG90YWx9IHBsb3R0ZWQpIHRvIG1hcCAke3RoaXMuY3VycmVudENsdXN0ZXIubmFtZX0uYDtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICd0dXJub2ZmJykge1xuICAgICAgdGhpcy5vYmpTdGVwRWwudGV4dENvbnRlbnQgPSAnU1RFUCAyIE9GIDMgXHUwMEI3IE1BSU4tU0VRVUVOQ0UgVFVSTk9GRic7XG4gICAgICB0aGlzLm9iak1zZ0VsLnRleHRDb250ZW50ID0gdGhpcy5zaG93U2FwcGhpcmVIaW50XG4gICAgICAgID8gJ0ZvbGxvdyB0aGUgZ2VudGxlIHNhcHBoaXJlIHB1bHNlIG9uIHRoZSBILVIgRGlhZ3JhbSBhbmQgdGFwIHRoZSBNYWluLVNlcXVlbmNlIFR1cm5vZmYgc3RhciEnXG4gICAgICAgIDogJ0xvY2F0ZSB3aGVyZSB0aGUgTWFpbiBTZXF1ZW5jZSBiZW5kcyB0b3dhcmQgUmVkIEdpYW50cyBhbmQgdGFwIHRoZSBUdXJub2ZmIFBvaW50IHN0YXIuJztcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdjYWxpYnJhdGUnKSB7XG4gICAgICB0aGlzLm9ialN0ZXBFbC50ZXh0Q29udGVudCA9ICdTVEVQIDMgT0YgMyBcdTAwQjcgSVNPQ0hST05FIEFHRSBDTE9DSyc7XG4gICAgICB0aGlzLm9iak1zZ0VsLnRleHRDb250ZW50ID0gJ1NsaWRlIHRoZSBBZ2UgQ2xvY2sgdG8gbWF0Y2ggdGhlIGRhc2hlZCBJc29jaHJvbmUga25lZSB0byB5b3VyIFR1cm5vZmYgc3RhciwgdGhlbiBwcmVzcyBMT0NLIENMVVNURVIgQUdFLic7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMub2JqU3RlcEVsLnRleHRDb250ZW50ID0gJ0NMVVNURVIgQVJDSElWRUQgXHUwMEI3IENPTVBMRVRFJztcbiAgICAgIHRoaXMub2JqTXNnRWwudGV4dENvbnRlbnQgPSBgJHt0aGlzLmN1cnJlbnRDbHVzdGVyLm5hbWV9IGRhdGVkISBDaG9vc2UgdGhlIG5leHQgc3RhciBjbHVzdGVyIGFib3ZlIG9yIHRlc3QgdGhlIFN0YXItRXhjaGFuZ2UgU2ltdWxhdG9yLmA7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93VG9hc3QobXNnOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0RWwudGV4dENvbnRlbnQgPSBtc2c7XG4gICAgdGhpcy50b2FzdEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVyKTtcbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnRvYXN0RWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSwgMzIwMCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBkcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLnRpdGxlQmdDYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHdpbmRvdy5pbm5lcldpZHRoICogZHByKTtcbiAgICB0aGlzLnRpdGxlQmdDYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZCh3aW5kb3cuaW5uZXJIZWlnaHQgKiBkcHIpO1xuICAgIHRoaXMucmFkYXJDYW52YXMucmVzaXplKCk7XG4gICAgdGhpcy5ockNhbnZhcy5yZXNpemUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYmdUaW1lICs9IGR0O1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnJhZGFyQ2FudmFzLnVwZGF0ZShkdCk7XG4gICAgICB0aGlzLmhyQ2FudmFzLnVwZGF0ZShkdCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUaXRsZUJhY2tncm91bmQoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy50aXRsZUJnQ3R4O1xuICAgIGNvbnN0IHcgPSB0aGlzLnRpdGxlQmdDYW52YXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMudGl0bGVCZ0NhbnZhcy5oZWlnaHQ7XG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIFNwbGl0IHNhcHBoaXJlLWxlZnQgLyBnb2xkZW4tcmlnaHQgY29zbWljIGdyYWRpZW50XG4gICAgY29uc3QgZyA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCAwLCB3LCBoKTtcbiAgICBnLmFkZENvbG9yU3RvcCgwLCAnIzA3MTQyYicpO1xuICAgIGcuYWRkQ29sb3JTdG9wKDAuNSwgJyMwOTEwMjInKTtcbiAgICBnLmFkZENvbG9yU3RvcCgxLCAnIzFkMTQwOScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnRpdGxlU3RhcnMpIHtcbiAgICAgIGNvbnN0IHkgPSAocy55ICsgdGhpcy5iZ1RpbWUgKiBzLnNwZWVkKSAlIDE7XG4gICAgICBjb25zdCBhbHBoYSA9IDAuNCArIDAuNTUgKiBNYXRoLnNpbih0aGlzLmJnVGltZSAqIDIgKyBzLnBoYXNlKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBzLmdvbGQgPyBgcmdiYSgyNTUsIDIxMiwgMTI4LCAke2FscGhhfSlgIDogYHJnYmEoMTE2LCAyMTQsIDI1NSwgJHthbHBoYX0pYDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocy54ICogdywgeSAqIGgsIHMuciAqICh3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxKSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxvb3AodHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMC4wMDEsICh0cyAtIHRoaXMubGFzdFRzKSAvIDEwMDApKTtcbiAgICB0aGlzLmxhc3RUcyA9IHRzO1xuXG4gICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnJlbmRlclRpdGxlQmFja2dyb3VuZCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnJhZGFyQ2FudmFzLnJlbmRlcigpO1xuICAgICAgdGhpcy5ockNhbnZhcy5yZW5kZXIoKTtcbiAgICB9XG5cbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKChuZXh0VHMpID0+IHRoaXMubG9vcChuZXh0VHMpKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VsZiA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBnZXQgc3RhdGUoKSB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgc2NyZWVuOiBzZWxmLnNjcmVlbixcbiAgICAgICAgICBzY29yZTogc2VsZi5zYXZlLnJlc2VhcmNoUG9pbnRzLFxuICAgICAgICAgIGxpdmVzOiAzLFxuICAgICAgICAgIHBsYXllcjoge1xuICAgICAgICAgICAgcmFuazogZ2V0TWlsZXN0b25lRm9yUnAoc2VsZi5zYXZlLnJlc2VhcmNoUG9pbnRzKS50aXRsZSxcbiAgICAgICAgICAgIGRhdGVkQ291bnQ6IHNlbGYuc2F2ZS5kYXRlZENsdXN0ZXJJZHMubGVuZ3RoLFxuICAgICAgICAgICAgY3VycmVudENsdXN0ZXJJZDogc2VsZi5jdXJyZW50Q2x1c3Rlci5pZCxcbiAgICAgICAgICAgIHBoYXNlOiBzZWxmLnBoYXNlLFxuICAgICAgICAgICAgbGVmdE1vZGU6IHNlbGYubGVmdE1vZGUsXG4gICAgICAgICAgICBwbG90dGVkQ291bnQ6IHNlbGYuc3RhcnMuZmlsdGVyKChzKSA9PiBzLnBsb3R0ZWQpLmxlbmd0aCxcbiAgICAgICAgICAgIHRvdGFsU3RhcnM6IHNlbGYuc3RhcnMubGVuZ3RoLFxuICAgICAgICAgICAgdHVybm9mZkZvdW5kOiBzZWxmLnNlbGVjdGVkVHVybm9mZklkICE9PSBudWxsLFxuICAgICAgICAgICAgZXN0aW1hdGVkQWdlR3lyOiBOdW1iZXIoc2VsZi5lc3RpbWF0ZWRBZ2VHeXIudG9GaXhlZCgzKSksXG4gICAgICAgICAgICBzaW1FeGNoYW5nZXM6IHNlbGYuc2F2ZS5zaW1FeGNoYW5nZXNXaXRuZXNzZWQsXG4gICAgICAgICAgfSxcbiAgICAgICAgfTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3Qgc3RlcER0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnN0ZXBTaW11bGF0aW9uKHN0ZXBEdCk7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHNlbGYuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgICBzZWxmLnJhZGFyQ2FudmFzLnJlbmRlcigpO1xuICAgICAgICAgIHNlbGYuaHJDYW52YXMucmVuZGVyKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5yZW5kZXJUaXRsZUJhY2tncm91bmQoKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlKCkge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCkge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHNlbGVjdENsdXN0ZXIoY2x1c3RlcklkOiBzdHJpbmcpIHtcbiAgICAgICAgc2VsZi5sb2FkQ2x1c3RlcihjbHVzdGVySWQpO1xuICAgICAgfSxcbiAgICAgIHBsb3RBbGxTdGFycygpIHtcbiAgICAgICAgc2VsZi5wbG90QWxsU3RhcnMoKTtcbiAgICAgIH0sXG4gICAgICBwaWNrVHVybm9mZlN0YXIoKSB7XG4gICAgICAgIHNlbGYucGlja1R1cm5vZmZTdGFyKCk7XG4gICAgICB9LFxuICAgICAgc2V0QWdlR3lyKGFnZUd5cjogbnVtYmVyKSB7XG4gICAgICAgIHNlbGYuc2V0QWdlR3lyKGFnZUd5cik7XG4gICAgICB9LFxuICAgICAgbG9ja0FnZSgpIHtcbiAgICAgICAgc2VsZi5sb2NrQWdlKCk7XG4gICAgICB9LFxuICAgICAgb3BlblNpbU1vZGUocHJlc2V0PzogJ2dsb2J1bGFyJyB8ICdvcGVuJykge1xuICAgICAgICBzZWxmLnNldExlZnRNb2RlKCdzaW0nKTtcbiAgICAgICAgaWYgKHByZXNldCkgc2VsZi5zZXRTaW1QcmVzZXQocHJlc2V0KTtcbiAgICAgIH0sXG4gICAgICBsYXVuY2hJbnRydWRlcigpIHtcbiAgICAgICAgc2VsZi5yYWRhckNhbnZhcy5sYXVuY2hJbnRydWRlcigpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG5cbmNvbnN0IGFwcCA9IG5ldyBTdGFySGl2ZUFwcCgpO1xudm9pZCBhcHAuaW5pdCgpO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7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
