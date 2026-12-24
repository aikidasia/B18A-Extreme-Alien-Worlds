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

  // src/data/systems.ts
  var MERCURY_ORBIT_AU = 0.387;
  var EARTH_ORBIT_AU = 1;
  var JUPITER_ORBIT_AU = 5.204;
  var KNOWN_RESONANCES = [
    { ratio: 4 / 3, label: "4:3" },
    { ratio: 3 / 2, label: "3:2" },
    { ratio: 5 / 3, label: "5:3" },
    { ratio: 2 / 1, label: "2:1" },
    { ratio: 5 / 2, label: "5:2" },
    { ratio: 3 / 1, label: "3:1" }
  ];
  function detectResonance(periodRatio) {
    for (const r of KNOWN_RESONANCES) {
      if (Math.abs(periodRatio - r.ratio) / r.ratio < 0.045) {
        return r.label;
      }
    }
    return null;
  }
  function computeMetrics(planets) {
    const sorted = [...planets].sort((a, b) => a.distanceAU - b.distanceAU);
    const insideMercuryCount = sorted.filter((p) => p.distanceAU <= MERCURY_ORBIT_AU + 5e-3).length;
    const hasOuterGiant = sorted.some((p) => p.massEarth >= 45 && p.distanceAU >= 0.45);
    if (sorted.length < 2) {
      return {
        massUniformity: sorted.length === 1 ? 100 : 0,
        spacingRegularity: 0,
        hasOuterGiant,
        peasInAPodScore: 0,
        insideMercuryCount,
        resonances: []
      };
    }
    const logMasses = sorted.map((p) => Math.log10(Math.max(0.05, p.massEarth)));
    const meanLogM = logMasses.reduce((a, b) => a + b, 0) / logMasses.length;
    const stdLogM = Math.sqrt(
      logMasses.reduce((acc, v) => acc + (v - meanLogM) ** 2, 0) / logMasses.length
    );
    const massUniformity = Math.round(Math.max(8, Math.min(99, 100 - stdLogM * 64)));
    const logGaps = [];
    const resonances = [];
    for (let i = 0; i < sorted.length - 1; i++) {
      const a1 = sorted[i].distanceAU;
      const a2 = sorted[i + 1].distanceAU;
      logGaps.push(Math.log(Math.max(1.05, a2 / Math.max(5e-3, a1))));
      const p1 = sorted[i].periodDays || Math.pow(a1, 1.5) * 365.25;
      const p2 = sorted[i + 1].periodDays || Math.pow(a2, 1.5) * 365.25;
      const res = detectResonance(p2 / Math.max(0.1, p1));
      if (res && !resonances.includes(res)) {
        resonances.push(res);
      }
    }
    let spacingRegularity = 82;
    if (logGaps.length >= 2) {
      const meanGap = logGaps.reduce((a, b) => a + b, 0) / logGaps.length;
      const stdGap = Math.sqrt(
        logGaps.reduce((acc, v) => acc + (v - meanGap) ** 2, 0) / logGaps.length
      );
      const cv = stdGap / Math.max(0.1, meanGap);
      spacingRegularity = Math.round(Math.max(20, Math.min(98, 100 - cv * 85)));
    } else if (logGaps.length === 1) {
      spacingRegularity = 78;
    }
    const compactnessBonus = insideMercuryCount / sorted.length * 18;
    const giantPenalty = hasOuterGiant ? -18 : 8;
    const peasInAPodScore = Math.round(
      Math.max(
        5,
        Math.min(
          99,
          massUniformity * 0.48 + spacingRegularity * 0.42 + compactnessBonus + giantPenalty
        )
      )
    );
    return {
      massUniformity,
      spacingRegularity,
      hasOuterGiant,
      peasInAPodScore,
      insideMercuryCount,
      resonances
    };
  }
  function makeSystem(base) {
    return {
      ...base,
      metrics: computeMetrics(base.planets)
    };
  }
  var PRACTICE_SYSTEM = makeSystem({
    id: "nova-4",
    name: "Nova-4 (Practice)",
    starType: "K3V Training Star",
    starColor: "#ffb366",
    starMassSolar: 0.78,
    distanceLightYears: 42,
    archetype: "peas-in-a-pod",
    archetypeLabel: "Training Pod",
    tagline: "A slow, clear practice system to learn orbital blueprints.",
    summary: "Four nearly identical Super-Earths orbit neatly inside Mercury's orbit. Watch how evenly spaced they are!",
    diskMassNote: "Moderate early disk with no outer gas giant to scatter the inner worlds.",
    isPractice: true,
    planets: [
      { id: "n4b", name: "Nova-4 b", distanceAU: 0.06, massEarth: 2.8, radiusEarth: 1.45, periodDays: 6.1, type: "super-earth", phase: 0.4, fact: "A warm rocky Super-Earth\u2014almost 3\xD7 Earth's mass." },
      { id: "n4c", name: "Nova-4 c", distanceAU: 0.11, massEarth: 3.1, radiusEarth: 1.52, periodDays: 15.2, type: "super-earth", phase: 2.1, fact: "Nearly identical in size to its inner neighbor!" },
      { id: "n4d", name: "Nova-4 d", distanceAU: 0.19, massEarth: 3.4, radiusEarth: 1.58, periodDays: 34.4, type: "super-earth", phase: 4, fact: "Spaced in a smooth geometric pattern." },
      { id: "n4e", name: "Nova-4 e", distanceAU: 0.33, massEarth: 3.2, radiusEarth: 1.54, periodDays: 78.6, type: "super-earth", phase: 5.5, fact: "Still closer to its star than Mercury is to our Sun!" }
    ]
  });
  var REAL_SYSTEMS = [
    makeSystem({
      id: "solar-system",
      name: "Solar System",
      starType: "G2V Yellow Dwarf",
      starColor: "#ffd978",
      starMassSolar: 1,
      distanceLightYears: 0,
      archetype: "wide-giant-shielded",
      archetypeLabel: "Wide Giant-Shielded",
      tagline: "Our home! Small rocky inner worlds shielded by huge outer gas giants.",
      summary: "Unlike most known star systems, nothing orbits inside Mercury's track (0.39 AU). Jupiter's massive gravity acted like a cosmic dam, starving the inner system of extra rock and keeping Earth small and stable.",
      diskMassNote: "Rich outer disk formed Jupiter early, blocking pebbles from flooding inward.",
      conceptTrigger: "outer_giant_shield",
      isSolarReference: true,
      planets: [
        { id: "sol-me", name: "Mercury", distanceAU: 0.387, massEarth: 0.055, radiusEarth: 0.38, periodDays: 88, type: "rocky", phase: 0.3, fact: "Our innermost planet\u2014sets the 0.39 AU benchmark line!" },
        { id: "sol-ve", name: "Venus", distanceAU: 0.723, massEarth: 0.815, radiusEarth: 0.95, periodDays: 225, type: "rocky", phase: 1.8, fact: "Earth's twin in size, wrapped in thick clouds." },
        { id: "sol-ea", name: "Earth", distanceAU: 1, massEarth: 1, radiusEarth: 1, periodDays: 365.25, type: "rocky", phase: 3.1, fact: "1.0 AU from the Sun\u2014our home world!" },
        { id: "sol-ma", name: "Mars", distanceAU: 1.524, massEarth: 0.107, radiusEarth: 0.53, periodDays: 687, type: "rocky", phase: 4.7, fact: "A small, dusty red world just beyond Earth." },
        { id: "sol-ju", name: "Jupiter", distanceAU: 5.204, massEarth: 317.8, radiusEarth: 11.2, periodDays: 4333, type: "gas-giant", phase: 0.9, fact: "318\xD7 Earth's mass! Its gravity shaped the entire Solar System." },
        { id: "sol-sa", name: "Saturn", distanceAU: 9.58, massEarth: 95.2, radiusEarth: 9.45, periodDays: 10759, type: "gas-giant", phase: 2.5, fact: "Ringed gas giant that helped keep Jupiter from migrating inward." },
        { id: "sol-ur", name: "Uranus", distanceAU: 19.2, massEarth: 14.5, radiusEarth: 4, periodDays: 30687, type: "ice-giant", phase: 4.2, fact: "Tilted ice giant in the chilly outer reaches." },
        { id: "sol-ne", name: "Neptune", distanceAU: 30.05, massEarth: 17.1, radiusEarth: 3.88, periodDays: 60190, type: "ice-giant", phase: 5.7, fact: "30\xD7 farther from the Sun than Earth!" }
      ]
    }),
    makeSystem({
      id: "trappist-1",
      name: "TRAPPIST-1",
      starType: "M8V Ultra-Cool Dwarf",
      starColor: "#ff6b57",
      starMassSolar: 0.09,
      distanceLightYears: 40.7,
      archetype: "peas-in-a-pod",
      archetypeLabel: "Compact Peas-in-a-Pod",
      tagline: "7 Earth-sized worlds packed tighter than Jupiter's moons!",
      summary: "All seven rocky planets fit way inside Mercury's orbit! They are locked in a musical orbital resonance chain, like synchronized clock gears around a tiny red star.",
      diskMassNote: "Compact, low-mass disk around an ultra-cool dwarf star\u2014no gas giants formed.",
      conceptTrigger: "peas_in_a_pod",
      planets: [
        { id: "t1b", name: "TRAPPIST-1 b", distanceAU: 0.0115, massEarth: 1.37, radiusEarth: 1.12, periodDays: 1.51, type: "rocky", phase: 0.2, fact: "Completes a full year in just 36 hours!" },
        { id: "t1c", name: "TRAPPIST-1 c", distanceAU: 0.0158, massEarth: 1.31, radiusEarth: 1.1, periodDays: 2.42, type: "rocky", phase: 1.4, fact: "Almost identical in size to planet b." },
        { id: "t1d", name: "TRAPPIST-1 d", distanceAU: 0.0223, massEarth: 0.39, radiusEarth: 0.79, periodDays: 4.05, type: "rocky", phase: 2.6, fact: "On the warm inner edge of the habitable zone." },
        { id: "t1e", name: "TRAPPIST-1 e", distanceAU: 0.0293, massEarth: 0.69, radiusEarth: 0.92, periodDays: 6.1, type: "rocky", phase: 3.8, fact: "A prime candidate for liquid surface water!" },
        { id: "t1f", name: "TRAPPIST-1 f", distanceAU: 0.0385, massEarth: 1.04, radiusEarth: 1.04, periodDays: 9.21, type: "rocky", phase: 4.9, fact: "In a 3:2 resonance rhythm with planet e." },
        { id: "t1g", name: "TRAPPIST-1 g", distanceAU: 0.0468, massEarth: 1.32, radiusEarth: 1.13, periodDays: 12.35, type: "rocky", phase: 0.9, fact: "Largest of the seven sister worlds." },
        { id: "t1h", name: "TRAPPIST-1 h", distanceAU: 0.0619, massEarth: 0.33, radiusEarth: 0.76, periodDays: 18.77, type: "rocky", phase: 5.5, fact: "Still 6\xD7 closer to its star than Mercury is to our Sun!" }
      ]
    }),
    makeSystem({
      id: "kepler-11",
      name: "Kepler-11",
      starType: "G6V Sun-Like Star",
      starColor: "#ffe18c",
      starMassSolar: 0.96,
      distanceLightYears: 2150,
      archetype: "peas-in-a-pod",
      archetypeLabel: "Compact Peas-in-a-Pod",
      tagline: "6 puffy Super-Earths crammed around a Sun-like star!",
      summary: "Kepler-11 proved that even Sun-like stars can pack five planets inside Mercury's orbit! Without an outer Jupiter blocking material, pebbles drifted inward to build a tight row of Super-Earths.",
      diskMassNote: "Steady inward pebble drift with no outer giant dam.",
      conceptTrigger: "super_earth",
      planets: [
        { id: "k11b", name: "Kepler-11 b", distanceAU: 0.091, massEarth: 1.9, radiusEarth: 1.8, periodDays: 10.3, type: "super-earth", phase: 0.5, fact: "A puffy low-density Super-Earth." },
        { id: "k11c", name: "Kepler-11 c", distanceAU: 0.107, massEarth: 2.9, radiusEarth: 2.87, periodDays: 13, type: "sub-neptune", phase: 2, fact: "Orbits astonishingly close to planet b!" },
        { id: "k11d", name: "Kepler-11 d", distanceAU: 0.155, massEarth: 7.3, radiusEarth: 3.12, periodDays: 22.7, type: "sub-neptune", phase: 3.6, fact: "Wrapped in a thick hydrogen-helium envelope." },
        { id: "k11e", name: "Kepler-11 e", distanceAU: 0.195, massEarth: 8, radiusEarth: 4.19, periodDays: 32, type: "sub-neptune", phase: 5.1, fact: "Lower density than water!" },
        { id: "k11f", name: "Kepler-11 f", distanceAU: 0.25, massEarth: 2, radiusEarth: 2.49, periodDays: 46.7, type: "sub-neptune", phase: 1.1, fact: "Fifth planet still comfortably inside Mercury's orbit." },
        { id: "k11g", name: "Kepler-11 g", distanceAU: 0.466, massEarth: 7.5, radiusEarth: 3.33, periodDays: 118.4, type: "sub-neptune", phase: 4.2, fact: "Just past Mercury's orbit distance." }
      ]
    }),
    makeSystem({
      id: "hd-110067",
      name: "HD 110067",
      starType: "K0V Orange Dwarf",
      starColor: "#ffc27a",
      starMassSolar: 0.8,
      distanceLightYears: 105,
      archetype: "peas-in-a-pod",
      archetypeLabel: "Pristine Resonant Pod",
      tagline: "6 nearly identical Sub-Neptunes in a flawless mathematical rhythm!",
      summary: 'Every single pair of planets in HD 110067 is locked in a 3:2 or 4:3 orbital resonance. Astronomers call it a "fossil" system because nothing\u2014not even a rogue giant\u2014has disturbed it in billions of years.',
      diskMassNote: "Calm, undisturbed protoplanetary disk that gently parked planets in resonance.",
      conceptTrigger: "orbital_resonance",
      planets: [
        { id: "hd1b", name: "HD 110067 b", distanceAU: 0.079, massEarth: 5.7, radiusEarth: 2.2, periodDays: 9.11, type: "sub-neptune", phase: 0.1, fact: "3 orbits for every 2 orbits of planet c." },
        { id: "hd1c", name: "HD 110067 c", distanceAU: 0.104, massEarth: 6.3, radiusEarth: 2.39, periodDays: 13.67, type: "sub-neptune", phase: 1.2, fact: "Locked in a 3:2 beat with both neighbors!" },
        { id: "hd1d", name: "HD 110067 d", distanceAU: 0.136, massEarth: 8.5, radiusEarth: 2.85, periodDays: 20.52, type: "sub-neptune", phase: 2.4, fact: "Slightly larger Sub-Neptune." },
        { id: "hd1e", name: "HD 110067 e", distanceAU: 0.178, massEarth: 3.9, radiusEarth: 1.94, periodDays: 30.79, type: "sub-neptune", phase: 3.5, fact: "Continues the 3:2 resonance chain." },
        { id: "hd1f", name: "HD 110067 f", distanceAU: 0.216, massEarth: 5, radiusEarth: 2.6, periodDays: 41.06, type: "sub-neptune", phase: 4.7, fact: "Switches smoothly to a 4:3 rhythm!" },
        { id: "hd1g", name: "HD 110067 g", distanceAU: 0.262, massEarth: 8.4, radiusEarth: 2.61, periodDays: 54.77, type: "sub-neptune", phase: 5.8, fact: "Completes the 6-planet cosmic symphony." }
      ]
    }),
    makeSystem({
      id: "toi-178",
      name: "TOI-178",
      starType: "K7V Orange Dwarf",
      starColor: "#ffa964",
      starMassSolar: 0.65,
      distanceLightYears: 205,
      archetype: "peas-in-a-pod",
      archetypeLabel: "Resonant Peas-in-a-Pod",
      tagline: "A 2:4:6:9:12 orbital dance with surprising density swings!",
      summary: "Five outer planets of TOI-178 march in a strict resonance chain inside 0.13 AU. Even though their sizes and spacing look orderly, dense rocky worlds sit right next to fluffy gas-rich ones!",
      diskMassNote: "Compact inner disk with rapid migration into resonant locks.",
      planets: [
        { id: "t178b", name: "TOI-178 b", distanceAU: 0.026, massEarth: 1.5, radiusEarth: 1.15, periodDays: 1.91, type: "rocky", phase: 0.6, fact: "A scorching dense rocky world." },
        { id: "t178c", name: "TOI-178 c", distanceAU: 0.037, massEarth: 4.8, radiusEarth: 1.67, periodDays: 3.24, type: "super-earth", phase: 1.9, fact: "Begins the 5-planet resonance chain." },
        { id: "t178d", name: "TOI-178 d", distanceAU: 0.059, massEarth: 3, radiusEarth: 2.57, periodDays: 6.56, type: "sub-neptune", phase: 3.2, fact: "Very fluffy despite being near dense c!" },
        { id: "t178e", name: "TOI-178 e", distanceAU: 0.078, massEarth: 3.9, radiusEarth: 2.21, periodDays: 9.96, type: "sub-neptune", phase: 4.4, fact: "3:2 resonance with planet d." },
        { id: "t178f", name: "TOI-178 f", distanceAU: 0.104, massEarth: 7.7, radiusEarth: 2.29, periodDays: 15.23, type: "super-earth", phase: 5.5, fact: "Surprisingly dense rocky giant!" },
        { id: "t178g", name: "TOI-178 g", distanceAU: 0.127, massEarth: 3.9, radiusEarth: 2.87, periodDays: 20.71, type: "sub-neptune", phase: 0.3, fact: "Puffy Sub-Neptune on the outer edge of the pod." }
      ]
    }),
    makeSystem({
      id: "kepler-90",
      name: "Kepler-90",
      starType: "G0V Yellow-White Star",
      starColor: "#fff0b3",
      starMassSolar: 1.2,
      distanceLightYears: 2840,
      archetype: "hybrid-giant",
      archetypeLabel: "Compact Hybrid (8 Worlds)",
      tagline: "A mini Solar System with 8 planets crammed inside Earth's orbit!",
      summary: "Kepler-90 ties our Solar System for 8 planets\u2014small rocky worlds inside and two gas giants outside\u2014yet ALL EIGHT fit inside 1.01 AU! Its outer giants migrated much closer than Jupiter.",
      diskMassNote: "High-mass disk built both inner Super-Earths and close-in Gas Giants.",
      conceptTrigger: "disk_mass",
      planets: [
        { id: "k90b", name: "Kepler-90 b", distanceAU: 0.074, massEarth: 2.4, radiusEarth: 1.31, periodDays: 7.01, type: "super-earth", phase: 0.2, fact: "Hot rocky Super-Earth." },
        { id: "k90c", name: "Kepler-90 c", distanceAU: 0.089, massEarth: 2, radiusEarth: 1.19, periodDays: 8.72, type: "super-earth", phase: 1.5, fact: "Tightly paired with planet b." },
        { id: "k90i", name: "Kepler-90 i", distanceAU: 0.123, massEarth: 2.5, radiusEarth: 1.32, periodDays: 14.45, type: "super-earth", phase: 2.7, fact: "Discovered using machine learning!" },
        { id: "k90d", name: "Kepler-90 d", distanceAU: 0.32, massEarth: 8.8, radiusEarth: 2.88, periodDays: 59.74, type: "sub-neptune", phase: 3.9, fact: "Marks the shift to larger Sub-Neptunes." },
        { id: "k90e", name: "Kepler-90 e", distanceAU: 0.42, massEarth: 7.5, radiusEarth: 2.66, periodDays: 91.94, type: "sub-neptune", phase: 5, fact: "Orbits right around Mercury's distance." },
        { id: "k90f", name: "Kepler-90 f", distanceAU: 0.48, massEarth: 8.5, radiusEarth: 2.88, periodDays: 124.9, type: "sub-neptune", phase: 0.9, fact: "Third Sub-Neptune in the middle zone." },
        { id: "k90g", name: "Kepler-90 g", distanceAU: 0.71, massEarth: 15, radiusEarth: 8.1, periodDays: 210.6, type: "gas-giant", phase: 2.1, fact: "Super-puffy gas giant near Venus's distance!" },
        { id: "k90h", name: "Kepler-90 h", distanceAU: 1.01, massEarth: 203, radiusEarth: 11.3, periodDays: 331.6, type: "gas-giant", phase: 4.5, fact: "A Jupiter-sized giant sitting right at Earth's 1 AU track!" }
      ]
    }),
    makeSystem({
      id: "kepler-20",
      name: "Kepler-20",
      starType: "G8V Yellow Dwarf",
      starColor: "#ffd87a",
      starMassSolar: 0.91,
      distanceLightYears: 929,
      archetype: "peas-in-a-pod",
      archetypeLabel: "Alternating Compact",
      tagline: "6 worlds alternating small rocky planets and puffy Sub-Neptunes!",
      summary: "Every planet in Kepler-20 fits inside Mercury's orbit, but instead of small-inside/big-outside like our Solar System, it alternates rocky worlds and mini-Neptunes like beads on a bracelet.",
      diskMassNote: "Compact inner disk with mixed core sizes and no outer giant.",
      planets: [
        { id: "k20b", name: "Kepler-20 b", distanceAU: 0.045, massEarth: 9.7, radiusEarth: 1.87, periodDays: 3.7, type: "super-earth", phase: 0.4, fact: "Heavy rocky Super-Earth close to its star." },
        { id: "k20e", name: "Kepler-20 e", distanceAU: 0.063, massEarth: 0.65, radiusEarth: 0.87, periodDays: 6.1, type: "rocky", phase: 1.8, fact: "Smaller than Earth\u2014sandwiched between bigger worlds!" },
        { id: "k20c", name: "Kepler-20 c", distanceAU: 0.093, massEarth: 12.8, radiusEarth: 3.05, periodDays: 10.85, type: "sub-neptune", phase: 3, fact: "Puffy Sub-Neptune." },
        { id: "k20f", name: "Kepler-20 f", distanceAU: 0.137, massEarth: 1.1, radiusEarth: 1, periodDays: 19.58, type: "rocky", phase: 4.3, fact: "Earth-sized rocky world!" },
        { id: "k20g", name: "Kepler-20 g", distanceAU: 0.205, massEarth: 20, radiusEarth: 3.5, periodDays: 34.94, type: "sub-neptune", phase: 5.5, fact: "Heavy non-transiting Sub-Neptune." },
        { id: "k20d", name: "Kepler-20 d", distanceAU: 0.345, massEarth: 10.1, radiusEarth: 2.74, periodDays: 77.61, type: "sub-neptune", phase: 1, fact: "Outer Sub-Neptune just inside Mercury's orbit." }
      ]
    }),
    makeSystem({
      id: "55-cancri",
      name: "55 Cancri",
      starType: "G8V Yellow Dwarf",
      starColor: "#ffd470",
      starMassSolar: 0.91,
      distanceLightYears: 41,
      archetype: "hybrid-giant",
      archetypeLabel: "Giant-Dominated",
      tagline: "A lava Super-Earth plus 4 gas giants\u2014including a Jupiter twin!",
      summary: "55 Cancri has huge mass contrasts: from blazing lava-covered 55 Cancri e at 0.015 AU all the way out to 55 Cancri d, a giant 3.8\xD7 heavier than Jupiter at 5.95 AU!",
      diskMassNote: "Massive, metal-rich early disk spawned multiple gas giants.",
      planets: [
        { id: "55e", name: "55 Cancri e", distanceAU: 0.0154, massEarth: 8, radiusEarth: 1.88, periodDays: 0.74, type: "super-earth", phase: 0.2, fact: "A molten lava Super-Earth with an 18-hour year!" },
        { id: "55b", name: "55 Cancri b", distanceAU: 0.115, massEarth: 264, radiusEarth: 11, periodDays: 14.65, type: "gas-giant", phase: 1.7, fact: `A "Warm Jupiter" orbiting well inside Mercury's track.` },
        { id: "55c", name: "55 Cancri c", distanceAU: 0.241, massEarth: 54, radiusEarth: 6.5, periodDays: 44.34, type: "gas-giant", phase: 3.3, fact: "Half Saturn's mass, orbiting in a 3:1 beat with b." },
        { id: "55f", name: "55 Cancri f", distanceAU: 0.785, massEarth: 47, radiusEarth: 6.2, periodDays: 260, type: "gas-giant", phase: 4.8, fact: "A warm Saturn-class giant in the habitable zone." },
        { id: "55d", name: "55 Cancri d", distanceAU: 5.95, massEarth: 1210, radiusEarth: 12.2, periodDays: 5574, type: "gas-giant", phase: 0.9, fact: "A massive outer Super-Jupiter near Jupiter's distance!" }
      ]
    }),
    makeSystem({
      id: "hr-8799",
      name: "HR 8799",
      starType: "A5V Young White Star",
      starColor: "#cce6ff",
      starMassSolar: 1.47,
      distanceLightYears: 133,
      archetype: "wide-giant-shielded",
      archetypeLabel: "Wide Giant Chain",
      tagline: "4 colossal Super-Jupiters photographed directly at huge distances!",
      summary: `HR 8799 is like a giant-scale version of "peas in a pod": four enormous gas giants (5\u201310\xD7 Jupiter's mass) spaced cleanly between 16 AU and 68 AU\u2014far beyond Jupiter's orbit!`,
      diskMassNote: "Enormous, young protoplanetary disk formed huge outer giants rapidly.",
      planets: [
        { id: "hr-e", name: "HR 8799 e", distanceAU: 16.4, massEarth: 2350, radiusEarth: 13, periodDays: 18e3, type: "gas-giant", phase: 0.5, fact: "7\xD7 Jupiter's mass\u2014still glowing hot from birth!" },
        { id: "hr-d", name: "HR 8799 d", distanceAU: 27, massEarth: 2860, radiusEarth: 13.4, periodDays: 36500, type: "gas-giant", phase: 2.1, fact: "Roughly 2:1 orbital rhythm with planet e." },
        { id: "hr-c", name: "HR 8799 c", distanceAU: 42.9, massEarth: 2480, radiusEarth: 13.2, periodDays: 69e3, type: "gas-giant", phase: 3.9, fact: "Water vapor detected in its giant atmosphere." },
        { id: "hr-b", name: "HR 8799 b", distanceAU: 68, massEarth: 1840, radiusEarth: 12.6, periodDays: 168e3, type: "gas-giant", phase: 5.4, fact: "Over twice as far from its star as Neptune!" }
      ]
    }),
    makeSystem({
      id: "gliese-667c",
      name: "Gliese 667C",
      starType: "M1.5V Red Dwarf",
      starColor: "#ff7e5f",
      starMassSolar: 0.33,
      distanceLightYears: 23.6,
      archetype: "peas-in-a-pod",
      archetypeLabel: "Compact Habitable Pod",
      tagline: "Super-Earths packed cozy inside a red dwarf's warm zone!",
      summary: `Because red dwarf stars are dimmer and cooler than our Sun, their "habitable zone" sits well inside Mercury's orbit. Gliese 667C packs several evenly matched Super-Earths right in that sweet spot.`,
      diskMassNote: "Low-mass red-dwarf disk\u2014ideal for tight chains of Super-Earths.",
      planets: [
        { id: "g667b", name: "Gliese 667C b", distanceAU: 0.0505, massEarth: 5.6, radiusEarth: 1.75, periodDays: 7.2, type: "super-earth", phase: 0.3, fact: "Warm inner Super-Earth." },
        { id: "g667c", name: "Gliese 667C c", distanceAU: 0.125, massEarth: 3.8, radiusEarth: 1.54, periodDays: 28.14, type: "super-earth", phase: 2, fact: "Receives about 90% as much starlight as Earth!" },
        { id: "g667f", name: "Gliese 667C f", distanceAU: 0.156, massEarth: 2.7, radiusEarth: 1.4, periodDays: 39.03, type: "super-earth", phase: 3.7, fact: "Cooler Super-Earth in the habitable band." },
        { id: "g667e", name: "Gliese 667C e", distanceAU: 0.213, massEarth: 2.7, radiusEarth: 1.4, periodDays: 62.24, type: "super-earth", phase: 5.1, fact: "Matches planet f's mass like twin peas!" }
      ]
    }),
    makeSystem({
      id: "kepler-62",
      name: "Kepler-62",
      starType: "K2V Orange Dwarf",
      starColor: "#ffba6e",
      starMassSolar: 0.69,
      distanceLightYears: 980,
      archetype: "peas-in-a-pod",
      archetypeLabel: "Compact Peas-in-a-Pod",
      tagline: "5 tidy worlds capped by two ocean-covered Super-Earths!",
      summary: "Kepler-62 shows a classic compact architecture: three small inner planets inside Mercury's orbit, followed by two slightly larger water-world Super-Earths (e & f) in the habitable zone, with no giant planets.",
      diskMassNote: "Moderate disk mass without enough outer gas to create a Jupiter.",
      planets: [
        { id: "k62b", name: "Kepler-62 b", distanceAU: 0.055, massEarth: 2.1, radiusEarth: 1.31, periodDays: 5.71, type: "super-earth", phase: 0.7, fact: "Tightly orbiting rocky Super-Earth." },
        { id: "k62c", name: "Kepler-62 c", distanceAU: 0.093, massEarth: 0.4, radiusEarth: 0.54, periodDays: 12.44, type: "rocky", phase: 2.1, fact: "Mars-sized tiny rocky neighbor." },
        { id: "k62d", name: "Kepler-62 d", distanceAU: 0.12, massEarth: 5.5, radiusEarth: 1.95, periodDays: 18.16, type: "super-earth", phase: 3.5, fact: "Hot Super-Earth just inside Mercury's track." },
        { id: "k62e", name: "Kepler-62 e", distanceAU: 0.427, massEarth: 4.5, radiusEarth: 1.61, periodDays: 122.4, type: "super-earth", phase: 4.8, fact: "Possibly covered by a deep global ocean!" },
        { id: "k62f", name: "Kepler-62 f", distanceAU: 0.718, massEarth: 2.8, radiusEarth: 1.41, periodDays: 267.3, type: "super-earth", phase: 1.3, fact: "Cool, rocky Super-Earth in the habitable zone." }
      ]
    })
  ];
  function getSystemById(id) {
    if (id === PRACTICE_SYSTEM.id) return PRACTICE_SYSTEM;
    return REAL_SYSTEMS.find((s) => s.id === id) ?? REAL_SYSTEMS[0];
  }

  // src/data/concepts.ts
  var CONCEPTS = {
    peas_in_a_pod: {
      id: "peas_in_a_pod",
      title: "Peas in a Pod",
      badge: "Core Discovery",
      plainDefinition: "Astronomers using the Kepler space telescope noticed a surprising rule: in most multi-planet systems, neighboring planets are nearly the same size and evenly spaced\u2014just like peas inside a pea pod!",
      realWorldLink: "Our Solar System breaks this rule: tiny Mercury sits next to bigger Earth, and giant Jupiter is 318\xD7 heavier than Earth.",
      quickTip: "Look for high Mass Uniformity (75%+) AND high Spacing Regularity (75%+) with planets packed inside Mercury's orbit."
    },
    mercury_orbit: {
      id: "mercury_orbit",
      title: "Mercury's Orbit (0.39 AU)",
      badge: "Scale Benchmark",
      plainDefinition: "1 AU (Astronomical Unit) is the distance from Earth to the Sun. Mercury is our closest planet at 0.39 AU. Inside that dashed amber line, our Solar System is completely empty!",
      realWorldLink: "In systems like TRAPPIST-1 and Kepler-11, entire families of 5 to 7 planets are packed inside that tiny 0.39 AU zone.",
      quickTip: "Use the amber 0.39 AU line to spot compact systems instantly."
    },
    super_earth: {
      id: "super_earth",
      title: "Super-Earth & Sub-Neptune",
      badge: "Planet Types",
      plainDefinition: "A Super-Earth is a rocky world bigger than Earth (about 1.2\u20132\xD7 Earth's width). A Sub-Neptune is a bit bigger (2\u20134\xD7 Earth's width) with a puffy gas blanket.",
      realWorldLink: "Even though Super-Earths are the most common planet type in the Milky Way, our Solar System doesn't have a single one!",
      quickTip: "Glowing cyan nodes are Super-Earths; bright violet-blue nodes are puffy Sub-Neptunes."
    },
    log_scale: {
      id: "log_scale",
      title: "Log Scale vs. Linear Scale",
      badge: "Astronomer Tool",
      plainDefinition: "Space is HUGE! On a Linear scale, inner planets squish right on top of the star. A Logarithmic (Log) scale multiplies distance by 10 at each major step (0.01 \u2192 0.1 \u2192 1 \u2192 10 AU) so you can see both tight inner orbits and wide outer giants clearly.",
      realWorldLink: "Real astrophysicists use log-scale charts to compare planetary spacing patterns across wildly different star systems.",
      quickTip: "Toggle between LOG and LINEAR to feel how unimaginably tiny compact systems are compared to Jupiter's orbit!"
    },
    orbital_resonance: {
      id: "orbital_resonance",
      title: "Orbital Resonance",
      badge: "Cosmic Rhythm",
      plainDefinition: "When two neighboring planets orbit in a simple whole-number beat\u2014like 3:2 (the inner planet circles 3 times while the outer circles 2 times)\u2014their gentle gravity nudges keep them synchronized like clockwork.",
      realWorldLink: "HD 110067 and TRAPPIST-1 are locked in multi-planet resonance chains that have stayed stable for billions of years!",
      quickTip: "Watch for glowing harmonic tags (3:2, 2:1, 4:3) connecting resonant planet pairs."
    },
    outer_giant_shield: {
      id: "outer_giant_shield",
      title: "The Jupiter Shield (Outer Giant)",
      badge: "Solar System Clue",
      plainDefinition: "A massive outer gas giant (like Jupiter at 5.2 AU) acts like a gravitational dam during a star system's birth. It blocks icy pebbles from drifting inward, starving the inner zone so Super-Earths never form.",
      realWorldLink: "This is a leading reason why our Solar System has small, widely spaced rocky planets instead of a packed pod of Super-Earths!",
      quickTip: "In the System Builder, raise Disk Mass high enough to unlock a Gas Giant and test the Jupiter Shield yourself."
    },
    disk_mass: {
      id: "disk_mass",
      title: "Protoplanetary Disk Mass",
      badge: "System Origin",
      plainDefinition: "Every star system starts as a swirling pancake of gas and dust called a protoplanetary disk. Low-mass disks usually build compact rocky worlds; high-mass disks have enough material to build giant planets too.",
      realWorldLink: "Different early disk masses explain why star systems diverge into compact pods, giant-dominated systems, or hybrids like Kepler-90.",
      quickTip: "Adjust the Disk Mass slider in System Builder to balance your planet budget!"
    },
    hill_radius: {
      id: "hill_radius",
      title: "Hill Sphere & Safe Spacing",
      badge: "Stability Rule",
      plainDefinition: "Every planet controls a bubble of gravity around itself called its Hill Sphere. If two planets orbit too close, their gravity bubbles tug on each other until their orbits cross, causing collisions or ejections!",
      realWorldLink: 'Astronomers measure the gap in "Mutual Hill Radii" (\u0394). Gaps under \u0394 = 3.5 destabilize fast; gaps above \u0394 = 10 stay safe for millions of years.',
      quickTip: "If you see red warning rings in System Builder, drag planets farther apart or lower their mass."
    }
  };
  var TUTORIAL_STEPS = [
    {
      stepIndex: 0,
      title: "Welcome, Exoplanet Architect!",
      body: "Each horizontal row on this blueprint is a real star system. The glowing dots are planets orbiting from left (close to their star) to right (far out). Notice the dashed amber line: that is Mercury's Orbit (0.39 AU)\u2014nothing orbits inside it in our Solar System!",
      actionPrompt: "Click or tap any glowing planet on Nova-4 to inspect it.",
      conceptId: "mercury_orbit",
      targetHighlight: "planet"
    },
    {
      stepIndex: 1,
      title: 'Spotting "Peas in a Pod"',
      body: "Look at Nova-4's four planets: they are nearly identical in size (high Mass Uniformity) and evenly spaced (high Spacing Regularity)\u2014all packed inside Mercury's orbit! Most real exoplanet systems look like this.",
      actionPrompt: "Toggle the Scale switch (LOG \u2194 LINEAR) in the top bar to see the true scale difference.",
      conceptId: "log_scale",
      targetHighlight: "scale"
    },
    {
      stepIndex: 2,
      title: "Side-by-Side Comparison",
      body: 'Real astronomers compare systems side-by-side to uncover how early disk mass and giant planets shape orbits. You can drag any row onto another row\u2014or click "Compare Side-by-Side"\u2014to line up their orbits directly!',
      actionPrompt: 'Click "Open Side-by-Side Compare" below to stack Nova-4 against our Solar System.',
      targetHighlight: "compare"
    },
    {
      stepIndex: 3,
      title: "Ready to Map 10 Real Systems!",
      body: "Great work! You now have full access to the 10-System Blueprint Chart, Side-by-Side Comparison Lab, and the Stable System Builder where you can design your own star systems.",
      actionPrompt: 'Click "Launch Full Observatory" to begin your mission!',
      targetHighlight: "builder"
    }
  ];
  var BUILDER_CONTRACTS = [
    {
      id: "contract-pod",
      title: "Contract 1: Compact Peas-in-a-Pod",
      description: "Build a stable system with 4+ planets packed inside Mercury's orbit (0.39 AU) and Mass Uniformity \u2265 80%.",
      hint: "Use Super-Earths or Rocky planets of similar mass, spaced neatly between 0.04 AU and 0.36 AU.",
      reward: 250,
      check: (planets, report) => report.overall === "stable" && planets.length >= 4 && report.metrics.insideMercuryCount >= 4 && report.metrics.massUniformity >= 80
    },
    {
      id: "contract-jupiter-shield",
      title: "Contract 2: The Jupiter Shield",
      description: "Build a stable Solar-like system: at least 2 inner rocky worlds (0.3\u20131.8 AU) plus a Gas Giant beyond 3.5 AU.",
      hint: "Raise Disk Mass to High (\u2265 500 M\u2295), place Rocky worlds near 0.5\u20131.5 AU, then place a Gas Giant at 4\u20138 AU.",
      reward: 300,
      check: (planets, report) => {
        if (report.overall !== "stable") return false;
        const innerRocky = planets.filter(
          (p) => (p.type === "rocky" || p.type === "super-earth") && p.distanceAU >= 0.25 && p.distanceAU <= 2
        ).length;
        const outerGiant = planets.some((p) => p.type === "gas-giant" && p.distanceAU >= 3.5);
        return innerRocky >= 2 && outerGiant;
      }
    },
    {
      id: "contract-resonance",
      title: "Contract 3: Resonant Harmony",
      description: "Build a stable 4+ planet system with Spacing Regularity \u2265 82% and at least one Orbital Resonance (3:2 or 2:1).",
      hint: "Place 4 planets where each orbit is ~1.31\xD7 (3:2 resonance) or ~1.59\xD7 (2:1 resonance) wider than the previous one!",
      reward: 350,
      check: (planets, report) => report.overall === "stable" && planets.length >= 4 && report.metrics.spacingRegularity >= 82 && report.metrics.resonances.length >= 1 && planets.every((p) => p.distanceAU <= 15 && p.distanceAU >= 0.02)
    }
  ];
  var PLANET_PALETTE = [
    {
      type: "rocky",
      label: "Rocky World",
      massEarth: 1,
      radiusEarth: 1,
      color: "#e8a86b",
      desc: "Earth-sized (1 M\u2295). Light and easy to pack safely."
    },
    {
      type: "super-earth",
      label: "Super-Earth",
      massEarth: 4,
      radiusEarth: 1.6,
      color: "#4de1ff",
      desc: "Heavy rocky world (4 M\u2295). Classic pea-in-a-pod size!"
    },
    {
      type: "sub-neptune",
      label: "Sub-Neptune",
      massEarth: 10,
      radiusEarth: 2.7,
      color: "#7f8cff",
      desc: "Puffy gas-wrapped world (10 M\u2295). Needs wider spacing."
    },
    {
      type: "gas-giant",
      label: "Gas Giant",
      massEarth: 300,
      radiusEarth: 11,
      color: "#ff9457",
      desc: "Jupiter-class (300 M\u2295). Needs High Disk Mass & huge clearance!"
    }
  ];
  var SYSTEM_CLASS_OPTIONS = [
    {
      value: "peas-in-a-pod",
      label: "Compact Peas-in-a-Pod",
      shortDesc: "Similar sizes, even spacing, mostly inside Mercury's orbit, no outer giant."
    },
    {
      value: "wide-giant-shielded",
      label: "Wide Giant-Shielded",
      shortDesc: "Wide spacing beyond Mercury's orbit with massive outer gas giants."
    },
    {
      value: "hybrid-giant",
      label: "Giant-Dominated / Hybrid",
      shortDesc: "Mix of inner compact worlds AND gas giants with large mass contrasts."
    }
  ];

  // src/render/blueprintCanvas.ts
  var PLANET_COLORS = {
    rocky: { fill: "#f2b880", glow: "rgba(242, 184, 128, 0.55)" },
    "super-earth": { fill: "#4de1ff", glow: "rgba(77, 225, 255, 0.6)" },
    "sub-neptune": { fill: "#8e9aff", glow: "rgba(142, 154, 255, 0.6)" },
    "ice-giant": { fill: "#7ef2e8", glow: "rgba(126, 242, 232, 0.55)" },
    "gas-giant": { fill: "#ff965a", glow: "rgba(255, 150, 90, 0.65)" }
  };
  var MIN_LOG_AU = 8e-3;
  var MAX_LOG_AU = 85;
  var MAX_LINEAR_AU = 6.2;
  function auToNormalized(au, logBlend) {
    const clamped = Math.max(MIN_LOG_AU, au);
    const logNorm = (Math.log10(clamped) - Math.log10(MIN_LOG_AU)) / (Math.log10(MAX_LOG_AU) - Math.log10(MIN_LOG_AU));
    const linNorm = Math.min(1.03, clamped / MAX_LINEAR_AU);
    return linNorm * (1 - logBlend) + logNorm * logBlend;
  }
  function normalizedToBuilderAU(norm) {
    const clamped = Math.max(0.03, Math.min(0.97, norm));
    const minLog = Math.log10(0.02);
    const maxLog = Math.log10(14);
    return Math.pow(10, minLog + clamped * (maxLog - minLog));
  }
  function builderAUToNormalized(au) {
    const minLog = Math.log10(0.02);
    const maxLog = Math.log10(14);
    const clamped = Math.max(0.02, Math.min(14, au));
    return (Math.log10(clamped) - minLog) / (maxLog - minLog);
  }
  function planetDisplayRadius(radiusEarth, compact = false) {
    const base = 3.8 + Math.log2(Math.max(0.4, radiusEarth) + 0.6) * 3.1;
    return compact ? Math.max(3.5, Math.min(13.5, base * 0.88)) : Math.max(4.5, Math.min(18, base));
  }
  var BlueprintCanvasRenderer = class {
    canvas;
    ctx;
    stars = [];
    width = 1280;
    height = 720;
    dpr = 1;
    // Hitboxes cached each frame for pointer interaction
    chartRowRects = [];
    planetHits = [];
    builderCenter = { x: 640, y: 360, maxRadius: 240 };
    builderPlanetHits = [];
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not acquire 2D canvas context");
      }
      this.ctx = ctx;
      this.initStars();
    }
    initStars() {
      this.stars = [];
      for (let i = 0; i < 85; i++) {
        this.stars.push({
          x: Math.random(),
          y: Math.random(),
          r: 0.6 + Math.random() * 1.4,
          alpha: 0.15 + Math.random() * 0.45,
          speed: 0.4 + Math.random() * 1.4,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    resize(width, height) {
      this.width = Math.max(320, width);
      this.height = Math.max(240, height);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
    }
    render(state) {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      this.chartRowRects = [];
      this.planetHits = [];
      this.builderPlanetHits = [];
      this.drawBackdrop(ctx, state.simTime);
      if (state.screen === "title" || state.mode === "chart" || state.mode === "tutorial") {
        this.drawMultiRowChart(ctx, state);
      } else if (state.mode === "compare") {
        this.drawCompareView(ctx, state);
      } else if (state.mode === "builder") {
        this.drawBuilderView(ctx, state);
      }
      ctx.restore();
    }
    drawBackdrop(ctx, simTime) {
      const w = this.width;
      const h = this.height;
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.35, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
      grad.addColorStop(0, "#0d1b33");
      grad.addColorStop(0.55, "#081122");
      grad.addColorStop(1, "#040914");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      const gridStep = w < 600 ? 36 : 48;
      ctx.strokeStyle = "rgba(77, 225, 255, 0.045)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= w; x += gridStep) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, h);
      }
      for (let y = 0; y <= h; y += gridStep) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(w, y + 0.5);
      }
      ctx.stroke();
      for (const st of this.stars) {
        const a = st.alpha * (0.65 + 0.35 * Math.sin(simTime * st.speed + st.phase));
        ctx.fillStyle = `rgba(210, 238, 255, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(st.x * w, st.y * h, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawMultiRowChart(ctx, state) {
      const isNarrow = this.width < 680;
      const topY = state.topInset + 32;
      const bottomY = this.height - state.bottomInset;
      const availH = Math.max(180, bottomY - topY);
      const padX = isNarrow ? 12 : 24;
      const labelW = isNarrow ? 112 : 185;
      const metricW = this.width >= 960 ? 185 : 0;
      const trackX = padX + labelW;
      const trackW = Math.max(160, this.width - padX * 2 - labelW - metricW);
      const markers = state.logBlend > 0.5 ? [
        { au: 0.02, label: "0.02 AU", major: false },
        { au: 0.1, label: "0.1 AU", major: false },
        { au: MERCURY_ORBIT_AU, label: "MERCURY 0.39", major: true },
        { au: EARTH_ORBIT_AU, label: "1 AU", major: false },
        { au: JUPITER_ORBIT_AU, label: "JUPITER 5.2 AU", major: false },
        { au: 30, label: "30 AU", major: false }
      ] : [
        { au: MERCURY_ORBIT_AU, label: "MERCURY 0.39", major: true },
        { au: EARTH_ORBIT_AU, label: "1 AU", major: false },
        { au: 2.5, label: "2.5 AU", major: false },
        { au: JUPITER_ORBIT_AU, label: "JUPITER 5.2 AU", major: false }
      ];
      ctx.save();
      for (const m of markers) {
        const norm = auToNormalized(m.au, state.logBlend);
        if (norm < 0 || norm > 1) continue;
        const mx = trackX + norm * trackW;
        ctx.beginPath();
        if (m.major) {
          ctx.setLineDash([6, 5]);
          ctx.strokeStyle = state.tutorialHighlight === "mercury" ? "rgba(255, 200, 75, 0.95)" : "rgba(255, 184, 77, 0.65)";
          ctx.lineWidth = state.tutorialHighlight === "mercury" ? 2.5 : 1.6;
        } else {
          ctx.setLineDash([2, 6]);
          ctx.strokeStyle = "rgba(110, 175, 225, 0.18)";
          ctx.lineWidth = 1;
        }
        ctx.moveTo(mx, topY - 8);
        ctx.lineTo(mx, bottomY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = m.major ? '700 10px "SpaceMono", monospace' : '400 10px "SpaceMono", monospace';
        ctx.textAlign = "center";
        if (m.major) {
          const pillW = isNarrow ? 94 : 104;
          ctx.fillStyle = "rgba(255, 174, 58, 0.18)";
          this.roundRect(ctx, mx - pillW / 2, topY - 26, pillW, 18, 6);
          ctx.fill();
          ctx.strokeStyle = "rgba(255, 184, 77, 0.7)";
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = "#ffd080";
          ctx.fillText(m.label, mx, topY - 13);
        } else {
          ctx.fillStyle = "rgba(155, 198, 232, 0.78)";
          ctx.fillText(m.label, mx, topY - 13);
        }
      }
      ctx.restore();
      const systems = state.systems;
      const baseRowH = state.mode === "tutorial" ? Math.min(104, availH / 2 - 12) : isNarrow ? 54 : 56;
      const gap = state.mode === "tutorial" ? 14 : 6;
      const totalContentH = systems.length * (baseRowH + gap);
      state.maxScrollY = Math.max(0, totalContentH - availH + 16);
      const scrollY = Math.max(0, Math.min(state.scrollY, state.maxScrollY));
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, topY - 2, this.width, availH + 4);
      ctx.clip();
      systems.forEach((sys, idx) => {
        const y = topY + idx * (baseRowH + gap) - scrollY;
        if (y + baseRowH < topY - 10 || y > bottomY + 10) return;
        const isSelected = sys.id === state.selectedSystemId && state.screen === "playing";
        const isDragging = state.dragRowIndex === idx;
        const isDropTarget = state.dragHoverIndex === idx && state.dragRowIndex !== null && state.dragRowIndex !== idx;
        this.chartRowRects.push({
          index: idx,
          systemId: sys.id,
          x: padX,
          y,
          w: this.width - padX * 2,
          h: baseRowH
        });
        this.drawSystemRow(ctx, sys, {
          x: padX,
          y,
          w: this.width - padX * 2,
          h: baseRowH,
          labelW,
          trackX,
          trackW,
          metricW,
          isSelected,
          isDragging,
          isDropTarget,
          isClassified: Boolean(state.classifiedSystems[sys.id]),
          logBlend: state.logBlend,
          simTime: state.simTime,
          selectedPlanetId: state.selectedPlanetId,
          highlightPlanets: state.tutorialHighlight === "planet" && Boolean(sys.isPractice),
          isNarrow,
          interactive: state.screen === "playing"
        });
      });
      if (state.dragRowIndex !== null && systems[state.dragRowIndex]) {
        const sys = systems[state.dragRowIndex];
        const ghostY = Math.max(topY, Math.min(bottomY - baseRowH, state.dragPointerY - baseRowH / 2));
        ctx.save();
        ctx.globalAlpha = 0.92;
        ctx.shadowColor = "rgba(77, 225, 255, 0.45)";
        ctx.shadowBlur = 18;
        this.drawSystemRow(ctx, sys, {
          x: padX + 4,
          y: ghostY,
          w: this.width - padX * 2 - 8,
          h: baseRowH,
          labelW,
          trackX,
          trackW,
          metricW,
          isSelected: true,
          isDragging: false,
          isDropTarget: false,
          isClassified: Boolean(state.classifiedSystems[sys.id]),
          logBlend: state.logBlend,
          simTime: state.simTime,
          selectedPlanetId: null,
          highlightPlanets: false,
          isNarrow,
          interactive: false
        });
        ctx.restore();
      }
      ctx.restore();
      if (state.maxScrollY > 4 && state.screen === "playing") {
        const barH = Math.max(32, availH / totalContentH * availH);
        const barY = topY + scrollY / state.maxScrollY * (availH - barH);
        ctx.fillStyle = "rgba(77, 225, 255, 0.28)";
        this.roundRect(ctx, this.width - 8, barY, 4, barH, 2);
        ctx.fill();
      }
    }
    drawSystemRow(ctx, sys, opts) {
      const { x, y, w, h, trackX, trackW, metricW } = opts;
      const midY = y + h * 0.5;
      ctx.save();
      if (opts.isDragging) ctx.globalAlpha = 0.25;
      ctx.fillStyle = opts.isDropTarget ? "rgba(77, 225, 255, 0.2)" : opts.isSelected ? "rgba(24, 52, 92, 0.78)" : sys.isSolarReference ? "rgba(34, 46, 74, 0.66)" : "rgba(13, 25, 48, 0.62)";
      this.roundRect(ctx, x, y, w, h, 10);
      ctx.fill();
      ctx.strokeStyle = opts.isDropTarget ? "#4de1ff" : opts.isSelected ? "rgba(77, 225, 255, 0.8)" : sys.isSolarReference ? "rgba(255, 200, 95, 0.45)" : "rgba(92, 154, 214, 0.22)";
      ctx.lineWidth = opts.isDropTarget || opts.isSelected ? 1.6 : 1;
      ctx.stroke();
      if (opts.interactive) {
        ctx.fillStyle = "rgba(140, 185, 225, 0.45)";
        for (let gy = -6; gy <= 6; gy += 6) {
          ctx.fillRect(x + 8, midY + gy - 1, 2, 2);
          ctx.fillRect(x + 12, midY + gy - 1, 2, 2);
        }
      }
      const starX = x + (opts.isNarrow ? 24 : 30);
      const starGrad = ctx.createRadialGradient(starX, midY, 1, starX, midY, 11);
      starGrad.addColorStop(0, "#ffffff");
      starGrad.addColorStop(0.35, sys.starColor);
      starGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = starGrad;
      ctx.beginPath();
      ctx.arc(starX, midY, 11, 0, Math.PI * 2);
      ctx.fill();
      const textX = starX + 14;
      ctx.textAlign = "left";
      ctx.font = opts.isNarrow ? '700 12px "ChakraPetch", sans-serif' : '700 14px "ChakraPetch", sans-serif';
      ctx.fillStyle = sys.isSolarReference ? "#ffe099" : "#eaf4ff";
      ctx.fillText(sys.name, textX, midY - 3);
      ctx.font = '400 10px "SpaceMono", monospace';
      ctx.fillStyle = opts.isClassified ? "#63f5b2" : "rgba(155, 195, 232, 0.72)";
      const subLabel = opts.isClassified ? `\u2713 ${sys.planets.length} planets` : sys.isSolarReference ? `REF \u2022 ${sys.planets.length} planets` : `${sys.planets.length} planets`;
      ctx.fillText(subLabel, textX, midY + 12);
      ctx.strokeStyle = "rgba(125, 185, 235, 0.25)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(trackX, midY);
      ctx.lineTo(trackX + trackW, midY);
      ctx.stroke();
      for (let i = 0; i < sys.planets.length - 1; i++) {
        const p1 = sys.planets[i];
        const p2 = sys.planets[i + 1];
        const n1 = auToNormalized(p1.distanceAU, opts.logBlend);
        const n2 = auToNormalized(p2.distanceAU, opts.logBlend);
        if (n1 > 1 || n2 > 1) continue;
        const ratio = p2.periodDays / Math.max(0.1, p1.periodDays);
        if (Math.abs(ratio - 1.5) < 0.06 || Math.abs(ratio - 1.333) < 0.05 || Math.abs(ratio - 2) < 0.08) {
          const x1 = trackX + n1 * trackW;
          const x2 = trackX + n2 * trackW;
          ctx.strokeStyle = "rgba(99, 245, 178, 0.38)";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(x1, midY - 5);
          ctx.quadraticCurveTo((x1 + x2) * 0.5, midY - 18, x2, midY - 5);
          ctx.stroke();
        }
      }
      let offscaleCount = 0;
      for (const p of sys.planets) {
        const norm = auToNormalized(p.distanceAU, opts.logBlend);
        if (norm > 1) {
          offscaleCount++;
          continue;
        }
        const px = trackX + norm * trackW;
        const speed = Math.min(2.8, 0.45 / Math.pow(Math.max(0.02, p.distanceAU), 0.35));
        const py = midY + Math.sin(opts.simTime * speed + p.phase) * Math.min(7, h * 0.12);
        const pr = planetDisplayRadius(p.radiusEarth, h < 60);
        const col = PLANET_COLORS[p.type];
        const isPlanetSelected = opts.selectedPlanetId === p.id;
        if (opts.highlightPlanets) {
          const pulse = 0.5 + 0.5 * Math.sin(opts.simTime * 5);
          ctx.strokeStyle = `rgba(77, 225, 255, ${(0.35 + pulse * 0.55).toFixed(2)})`;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(px, py, pr + 5 + pulse * 4, 0, Math.PI * 2);
          ctx.stroke();
        }
        const glow = ctx.createRadialGradient(px, py, pr * 0.2, px, py, pr * 2.1);
        glow.addColorStop(0, col.glow);
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(px, py, pr * 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = col.fill;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.45)";
        ctx.beginPath();
        ctx.arc(px - pr * 0.28, py - pr * 0.28, pr * 0.32, 0, Math.PI * 2);
        ctx.fill();
        if (isPlanetSelected) {
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(px, py, pr + 4, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (opts.interactive) {
          this.planetHits.push({ systemId: sys.id, planet: p, x: px, y: py });
        }
      }
      if (offscaleCount > 0) {
        ctx.font = '700 10px "SpaceMono", monospace';
        ctx.fillStyle = "#ffb85c";
        ctx.textAlign = "right";
        ctx.fillText(`+${offscaleCount} outer \u2192`, trackX + trackW - 4, midY - 10);
      }
      if (metricW > 0) {
        const mx = trackX + trackW + 14;
        const barW = 72;
        ctx.textAlign = "left";
        ctx.font = '400 10px "SpaceMono", monospace';
        ctx.fillStyle = "rgba(170, 206, 238, 0.85)";
        ctx.fillText("MASS", mx, midY - 6);
        ctx.fillText("SPACE", mx, midY + 12);
        this.drawMiniBar(ctx, mx + 38, midY - 14, barW, 8, sys.metrics.massUniformity, "#4de1ff");
        this.drawMiniBar(ctx, mx + 38, midY + 4, barW, 8, sys.metrics.spacingRegularity, "#63f5b2");
        const shieldX = mx + 122;
        ctx.font = '700 10px "SpaceMono", monospace';
        ctx.fillStyle = sys.metrics.hasOuterGiant ? "#ffb85c" : "rgba(130, 165, 200, 0.45)";
        ctx.fillText(sys.metrics.hasOuterGiant ? "GIANT" : "NO GNT", shieldX, midY + 3);
      }
      if (opts.isDropTarget) {
        ctx.font = '700 12px "ChakraPetch", sans-serif';
        ctx.fillStyle = "#4de1ff";
        ctx.textAlign = "center";
        ctx.fillText("DROP TO COMPARE SIDE-BY-SIDE", trackX + trackW * 0.5, midY + 4);
      }
      ctx.restore();
    }
    drawCompareView(ctx, state) {
      const topY = state.topInset + 10;
      const bottomY = this.height - state.bottomInset;
      const availH = Math.max(220, bottomY - topY);
      const isPortrait = this.width < 720;
      const rulerH = isPortrait ? 108 : 118;
      const orreryAreaH = Math.max(135, availH - rulerH - 26);
      const panelW = isPortrait ? this.width - 24 : (this.width - 48) * 0.5;
      const panelH = isPortrait ? (orreryAreaH - 10) * 0.5 : orreryAreaH;
      const ax = isPortrait ? 12 : 16;
      const ay = topY;
      const bx = isPortrait ? 12 : 32 + panelW;
      const by = isPortrait ? topY + panelH + 10 : topY;
      this.drawOrreryPanel(ctx, state.compareA, ax, ay, panelW, panelH, state, "SYSTEM A");
      this.drawOrreryPanel(ctx, state.compareB, bx, by, panelW, panelH, state, "SYSTEM B");
      const rulerY = topY + orreryAreaH + 22;
      const padX = isPortrait ? 12 : 24;
      const labelW = isPortrait ? 96 : 150;
      const trackX = padX + labelW;
      const trackW = Math.max(150, this.width - padX * 2 - labelW);
      const mercNorm = auToNormalized(MERCURY_ORBIT_AU, state.logBlend);
      if (mercNorm >= 0 && mercNorm <= 1) {
        const mx = trackX + mercNorm * trackW;
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = "rgba(255, 184, 77, 0.78)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(mx, rulerY - 2);
        ctx.lineTo(mx, rulerY + rulerH);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(10, 20, 40, 0.9)";
        this.roundRect(ctx, mx - 54, rulerY - 19, 108, 16, 5);
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 184, 77, 0.65)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.font = '700 10px "SpaceMono", monospace';
        ctx.fillStyle = "#ffd080";
        ctx.textAlign = "center";
        ctx.fillText("MERCURY 0.39 AU", mx, rulerY - 8);
        ctx.restore();
      }
      const rowH = Math.floor((rulerH - 8) / 2);
      this.drawSystemRow(ctx, state.compareA, {
        x: padX,
        y: rulerY,
        w: this.width - padX * 2,
        h: rowH,
        labelW,
        trackX,
        trackW,
        metricW: 0,
        isSelected: true,
        isDragging: false,
        isDropTarget: false,
        isClassified: Boolean(state.classifiedSystems[state.compareA.id]),
        logBlend: state.logBlend,
        simTime: state.simTime,
        selectedPlanetId: state.selectedPlanetId,
        highlightPlanets: false,
        isNarrow: isPortrait,
        interactive: true
      });
      this.drawSystemRow(ctx, state.compareB, {
        x: padX,
        y: rulerY + rowH + 6,
        w: this.width - padX * 2,
        h: rowH,
        labelW,
        trackX,
        trackW,
        metricW: 0,
        isSelected: false,
        isDragging: false,
        isDropTarget: false,
        isClassified: Boolean(state.classifiedSystems[state.compareB.id]),
        logBlend: state.logBlend,
        simTime: state.simTime,
        selectedPlanetId: state.selectedPlanetId,
        highlightPlanets: false,
        isNarrow: isPortrait,
        interactive: true
      });
    }
    drawOrreryPanel(ctx, sys, x, y, w, h, state, slotTag) {
      ctx.save();
      ctx.fillStyle = "rgba(10, 20, 40, 0.72)";
      this.roundRect(ctx, x, y, w, h, 14);
      ctx.fill();
      ctx.strokeStyle = sys.isSolarReference ? "rgba(255, 200, 95, 0.5)" : "rgba(77, 225, 255, 0.35)";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.beginPath();
      this.roundRect(ctx, x + 1, y + 1, w - 2, h - 2, 13);
      ctx.clip();
      ctx.textAlign = "left";
      ctx.font = '700 10px "SpaceMono", monospace';
      ctx.fillStyle = "#4de1ff";
      ctx.fillText(slotTag, x + 12, y + 18);
      ctx.font = '700 15px "ChakraPetch", sans-serif';
      ctx.fillStyle = "#eef6ff";
      ctx.fillText(sys.name, x + 12, y + 36);
      ctx.font = '400 11px "SpaceMono", monospace';
      ctx.fillStyle = "rgba(170, 210, 240, 0.8)";
      ctx.fillText(
        `Uniformity ${sys.metrics.massUniformity}% \u2022 Spacing ${sys.metrics.spacingRegularity}%`,
        x + 12,
        y + 52
      );
      const cx = x + w * 0.5;
      const cy = y + h * 0.56;
      const maxR = Math.min(w * 0.44, h * 0.38);
      const mercR = auToNormalized(MERCURY_ORBIT_AU, state.logBlend) * maxR;
      if (mercR > 4 && mercR <= maxR * 1.05) {
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = "rgba(255, 184, 77, 0.65)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(cx, cy, mercR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '700 9px "SpaceMono", monospace';
        ctx.fillStyle = "#ffd080";
        ctx.textAlign = "center";
        ctx.fillText("0.39 AU", cx, cy - mercR - 4);
        ctx.restore();
      }
      const starGlow = ctx.createRadialGradient(cx, cy, 1, cx, cy, 16);
      starGlow.addColorStop(0, "#ffffff");
      starGlow.addColorStop(0.35, sys.starColor);
      starGlow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = starGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, 16, 0, Math.PI * 2);
      ctx.fill();
      for (const p of sys.planets) {
        const norm = auToNormalized(p.distanceAU, state.logBlend);
        if (norm > 1.04) continue;
        const r = Math.max(12, norm * maxR);
        ctx.strokeStyle = "rgba(115, 180, 235, 0.24)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
        const omega = Math.min(2.6, 0.55 / Math.pow(Math.max(0.02, p.distanceAU), 0.42));
        const ang = p.phase + state.simTime * omega;
        const px = cx + Math.cos(ang) * r;
        const py = cy + Math.sin(ang) * r;
        const pr = planetDisplayRadius(p.radiusEarth, true);
        const col = PLANET_COLORS[p.type];
        ctx.fillStyle = col.fill;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
        this.planetHits.push({ systemId: sys.id, planet: p, x: px, y: py });
      }
      ctx.restore();
    }
    drawBuilderView(ctx, state) {
      const availW = this.width - state.leftInset - state.rightInset;
      const availH = this.height - state.topInset - state.bottomInset;
      const cx = state.leftInset + availW * 0.5;
      const cy = state.topInset + availH * 0.5;
      const maxR = Math.max(105, Math.min(availW, availH) * 0.45);
      this.builderCenter = { x: cx, y: cy, maxRadius: maxR };
      const diskIntensity = Math.min(1, state.builderDiskMass / 700);
      const diskGrad = ctx.createRadialGradient(cx, cy, 18, cx, cy, maxR * 1.06);
      diskGrad.addColorStop(0, `rgba(255, 200, 120, ${(0.08 + diskIntensity * 0.14).toFixed(3)})`);
      diskGrad.addColorStop(0.45, `rgba(77, 225, 255, ${(0.05 + diskIntensity * 0.12).toFixed(3)})`);
      diskGrad.addColorStop(0.85, `rgba(110, 120, 255, ${(0.03 + diskIntensity * 0.08).toFixed(3)})`);
      diskGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = diskGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, maxR * 1.06, 0, Math.PI * 2);
      ctx.fill();
      const rings = [
        { au: 0.05, label: "0.05 AU", mercury: false },
        { au: 0.15, label: "0.15 AU", mercury: false },
        { au: MERCURY_ORBIT_AU, label: "MERCURY 0.39 AU", mercury: true },
        { au: 1, label: "EARTH 1.0 AU", mercury: false },
        { au: 5.2, label: "JUPITER 5.2 AU", mercury: false },
        { au: 12, label: "12 AU", mercury: false }
      ];
      for (const rg of rings) {
        const r = builderAUToNormalized(rg.au) * maxR;
        ctx.save();
        ctx.beginPath();
        if (rg.mercury) {
          ctx.setLineDash([6, 5]);
          ctx.strokeStyle = "rgba(255, 184, 77, 0.7)";
          ctx.lineWidth = 1.6;
        } else {
          ctx.setLineDash([2, 6]);
          ctx.strokeStyle = "rgba(110, 180, 235, 0.22)";
          ctx.lineWidth = 1;
        }
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = rg.mercury ? '700 10px "SpaceMono", monospace' : '400 10px "SpaceMono", monospace';
        ctx.fillStyle = rg.mercury ? "#ffd080" : "rgba(155, 200, 235, 0.65)";
        ctx.textAlign = "center";
        ctx.fillText(rg.label, cx, cy - r - 4);
        ctx.restore();
      }
      if (state.builderHoverAU !== null && state.builderDraggingId === null) {
        const hr = builderAUToNormalized(state.builderHoverAU) * maxR;
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = "rgba(77, 225, 255, 0.55)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, hr, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '700 11px "SpaceMono", monospace';
        ctx.fillStyle = "#4de1ff";
        ctx.textAlign = "center";
        ctx.fillText(`Place at ${state.builderHoverAU.toFixed(2)} AU`, cx, cy + hr + 16);
        ctx.restore();
      }
      if (state.builderSimTestProgress > 0 && state.builderSimTestProgress < 1) {
        const sweepR = state.builderSimTestProgress * maxR;
        ctx.strokeStyle = state.builderReport.overall === "unstable" ? "rgba(255, 92, 114, 0.7)" : "rgba(99, 245, 178, 0.75)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy, sweepR, 0, Math.PI * 2);
        ctx.stroke();
      }
      const starGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 22);
      starGrad.addColorStop(0, "#ffffff");
      starGrad.addColorStop(0.38, "#ffe08a");
      starGrad.addColorStop(1, "rgba(255, 180, 70, 0)");
      ctx.fillStyle = starGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.fill();
      const sorted = [...state.builderPlanets].sort((a, b) => a.distanceAU - b.distanceAU);
      for (const pair of state.builderReport.pairs) {
        const p1 = sorted[pair.innerIndex];
        const p2 = sorted[pair.outerIndex];
        if (!p1 || !p2) continue;
        const r1 = builderAUToNormalized(p1.distanceAU) * maxR;
        const r2 = builderAUToNormalized(p2.distanceAU) * maxR;
        const rMid = (r1 + r2) * 0.5;
        if (pair.status === "unstable") {
          const pulse = 0.5 + 0.5 * Math.sin(state.simTime * 8);
          ctx.strokeStyle = `rgba(255, 86, 110, ${(0.22 + pulse * 0.28).toFixed(2)})`;
          ctx.lineWidth = Math.max(3, r2 - r1);
          ctx.beginPath();
          ctx.arc(cx, cy, rMid, 0, Math.PI * 2);
          ctx.stroke();
        } else if (pair.resonanceLabel) {
          ctx.strokeStyle = "rgba(99, 245, 178, 0.55)";
          ctx.lineWidth = 1.5;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.arc(cx, cy, rMid, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.font = '700 10px "SpaceMono", monospace';
          ctx.fillStyle = "#63f5b2";
          ctx.textAlign = "left";
          ctx.fillText(`\u266A ${pair.resonanceLabel}`, cx + rMid * 0.72, cy - rMid * 0.72);
        }
      }
      for (const p of sorted) {
        const rBase = builderAUToNormalized(p.distanceAU) * maxR;
        const wobble = p.perturbation > 0 ? Math.sin(state.simTime * 16 + p.angle) * p.perturbation * 12 : 0;
        const r = Math.max(18, rBase + wobble);
        const isSelected = p.id === state.builderSelectedPlanetId;
        const isDragging = p.id === state.builderDraggingId;
        ctx.strokeStyle = isSelected || isDragging ? "rgba(77, 225, 255, 0.85)" : p.collided ? "rgba(255, 86, 110, 0.85)" : "rgba(130, 195, 245, 0.42)";
        ctx.lineWidth = isSelected || isDragging ? 2 : 1.3;
        ctx.beginPath();
        ctx.arc(cx, cy, rBase, 0, Math.PI * 2);
        ctx.stroke();
        const px = cx + Math.cos(p.angle) * r;
        const py = cy + Math.sin(p.angle) * r;
        const pr = planetDisplayRadius(p.radiusEarth, false);
        const col = PLANET_COLORS[p.type];
        const glow = ctx.createRadialGradient(px, py, pr * 0.2, px, py, pr * 2.2);
        glow.addColorStop(0, col.glow);
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(px, py, pr * 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = p.collided ? "#ff566e" : col.fill;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
        if (isSelected || isDragging) {
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(px, py, pr + 4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.font = '700 11px "SpaceMono", monospace';
          ctx.fillStyle = "#ffffff";
          ctx.textAlign = "center";
          ctx.fillText(`${p.distanceAU.toFixed(2)} AU`, px, py - pr - 9);
        }
        this.builderPlanetHits.push({ id: p.id, x: px, y: py, r: Math.max(18, pr + 8) });
      }
      for (const sp of state.builderSparks) {
        const a = Math.max(0, sp.life / sp.maxLife);
        ctx.fillStyle = sp.color;
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 2.5 + a * 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    drawMiniBar(ctx, x, y, w, h, pct, color) {
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      this.roundRect(ctx, x, y, w, h, 3);
      ctx.fill();
      ctx.fillStyle = color;
      this.roundRect(ctx, x, y, Math.max(3, w * Math.min(100, pct) / 100), h, 3);
      ctx.fill();
    }
    roundRect(ctx, x, y, w, h, r) {
      const radius = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.arcTo(x + w, y, x + w, y + h, radius);
      ctx.arcTo(x + w, y + h, x, y + h, radius);
      ctx.arcTo(x, y + h, x, y, radius);
      ctx.arcTo(x, y, x + w, y, radius);
      ctx.closePath();
    }
  };

  // src/simulation/stability.ts
  var SOLAR_MASS_IN_EARTHS = 332946;
  function evaluateSystemStability(planets, diskMassBudget) {
    const sorted = [...planets].sort((a, b) => a.distanceAU - b.distanceAU);
    const diskMassUsed = sorted.reduce((sum, p) => sum + p.massEarth, 0);
    const metrics = computeMetrics(
      sorted.map((p) => ({
        distanceAU: p.distanceAU,
        massEarth: p.massEarth,
        radiusEarth: p.radiusEarth,
        periodDays: Math.pow(p.distanceAU, 1.5) * 365.25
      }))
    );
    if (sorted.length === 0) {
      return {
        overall: "empty",
        score: 0,
        diskMassUsed: 0,
        diskMassBudget,
        metrics,
        pairs: [],
        headline: "Empty Protoplanetary Disk",
        advice: "Tap anywhere on the blueprint rings to place your first planet!"
      };
    }
    const pairs = [];
    let minDelta = Infinity;
    let unstableCount = 0;
    let tightCount = 0;
    for (let i = 0; i < sorted.length - 1; i++) {
      const p1 = sorted[i];
      const p2 = sorted[i + 1];
      const a1 = p1.distanceAU;
      const a2 = p2.distanceAU;
      const massRatio = (p1.massEarth + p2.massEarth) / (3 * SOLAR_MASS_IN_EARTHS);
      const mutualHillRadius = Math.cbrt(massRatio) * ((a1 + a2) * 0.5);
      const delta = (a2 - a1) / Math.max(1e-6, mutualHillRadius);
      minDelta = Math.min(minDelta, delta);
      const periodRatio = Math.pow(a2 / Math.max(5e-3, a1), 1.5);
      const resonanceLabel = detectResonance(periodRatio);
      let status = "stable";
      if (delta < 4.5) {
        status = "unstable";
        unstableCount++;
      } else if (delta < 9.5) {
        status = "tight";
        tightCount++;
      }
      pairs.push({
        innerIndex: i,
        outerIndex: i + 1,
        mutualHillDelta: Number(delta.toFixed(1)),
        periodRatio: Number(periodRatio.toFixed(2)),
        resonanceLabel,
        status
      });
    }
    const overBudget = diskMassUsed > diskMassBudget + 0.01;
    if (overBudget) {
      return {
        overall: "unstable",
        score: 18,
        diskMassUsed,
        diskMassBudget,
        metrics,
        pairs,
        headline: "Disk Mass Exceeded!",
        advice: `Your planets need ${Math.round(diskMassUsed)} M\u2295, but your early disk only holds ${Math.round(diskMassBudget)} M\u2295. Raise Disk Mass or remove a heavy planet.`
      };
    }
    if (unstableCount > 0) {
      return {
        overall: "unstable",
        score: Math.max(10, Math.round(minDelta * 8)),
        diskMassUsed,
        diskMassBudget,
        metrics,
        pairs,
        headline: "Unstable Orbits \u2014 Collision Risk!",
        advice: `Neighboring planets are too close (\u0394 = ${minDelta.toFixed(1)} Hill radii). Drag them farther apart\u2014giant planets need much wider clearance!`
      };
    }
    if (tightCount > 0) {
      return {
        overall: "caution",
        score: Math.min(82, Math.round(52 + minDelta * 3)),
        diskMassUsed,
        diskMassBudget,
        metrics,
        pairs,
        headline: "Tight Packing \u2014 Borderline Stable",
        advice: `Closest pair is \u0394 = ${minDelta.toFixed(1)} Hill radii. Spread them slightly wider (\u0394 \u2265 10) for guaranteed 10-million-year stability.`
      };
    }
    const resonanceBonus = metrics.resonances.length > 0 ? " Bonus: Orbital resonance detected!" : "";
    return {
      overall: "stable",
      score: sorted.length === 1 ? 85 : Math.min(100, Math.round(84 + Math.min(16, minDelta))),
      diskMassUsed,
      diskMassBudget,
      metrics,
      pairs,
      headline: "Stable Orbital Architecture!",
      advice: sorted.length === 1 ? "Add more planets to test spacing regularity and build a complete star system." : `All adjacent orbits are safely separated (min \u0394 = ${minDelta.toFixed(1)}).${resonanceBonus} Hit "Run Stability Test" to verify!`
    };
  }

  // src/ui/hud.ts
  var HudController = class {
    root;
    cb;
    lastSignature = "";
    constructor(root, callbacks) {
      this.root = root;
      this.cb = callbacks;
    }
    render(state, force = false) {
      const sig = JSON.stringify({
        s: state.screen,
        m: state.mode,
        sc: state.scaleMode,
        mu: state.muted,
        pt: state.score,
        cc: state.classifiedCount,
        ss: state.selectedSystem.id,
        sp: state.selectedPlanet?.id ?? null,
        ca: state.compareA.id,
        cb: state.compareB.id,
        cf: state.classifyFeedback?.message ?? null,
        ts: state.tutorialStep,
        tc: state.tutorialCompleted,
        dm: state.builderDiskMass,
        bp: state.builderPaletteType,
        bpc: state.builderPlanets.length,
        br: state.builderReport.headline + state.builderReport.score + Math.round(state.builderReport.diskMassUsed),
        bs: state.builderSelectedPlanetId,
        bsr: state.builderSimRunning,
        bc: state.completedContracts.join(","),
        ac: state.activeConcept?.id ?? null,
        go: state.glossaryOpen,
        uc: state.unlockedConcepts.length,
        tm: state.toastMessage
      });
      if (!force && sig === this.lastSignature) return;
      this.lastSignature = sig;
      if (state.screen === "title") {
        this.renderTitleScreen();
        return;
      }
      const html = `
      <div class="hud-topbar">
        <div class="hud-brand">
          <span class="brand-dot"></span>
          <span class="brand-title">STAR SYSTEM BLUEPRINTS</span>
          <span class="hud-pill score-pill">${state.score} PTS \u2022 ${state.classifiedCount}/${state.totalRealExoSystems} MAPPED</span>
        </div>
        <div class="hud-nav" role="tablist">
          <button class="nav-btn ${state.mode === "chart" ? "active" : ""}" data-action="mode" data-mode="chart">Chart</button>
          <button class="nav-btn ${state.mode === "compare" ? "active" : ""}" data-action="mode" data-mode="compare">Compare</button>
          <button class="nav-btn ${state.mode === "builder" ? "active" : ""}" data-action="mode" data-mode="builder">Builder</button>
        </div>
        <div class="hud-tools">
          ${state.mode !== "builder" ? `<button class="tool-btn scale-btn" data-action="scale" title="Toggle Logarithmic or Linear AU Scale">
                  Scale: <strong>${state.scaleMode === "log" ? "LOG" : "LINEAR"}</strong>
                </button>` : ""}
          <button class="tool-btn" data-action="glossary">Glossary (${state.unlockedConcepts.length})</button>
          <button class="tool-btn" data-action="tutorial">Guide</button>
          <button class="tool-btn icon-btn" data-action="mute" aria-label="Toggle Audio">${state.muted ? "\u{1F507}" : "\u{1F50A}"}</button>
        </div>
      </div>

      ${state.toastMessage ? `<div class="hud-toast">${state.toastMessage}</div>` : ""}

      ${state.mode === "tutorial" ? this.renderTutorialPanel(state) : ""}
      ${state.mode === "chart" ? this.renderChartInspector(state) : ""}
      ${state.mode === "compare" ? this.renderCompareBar(state) : ""}
      ${state.mode === "builder" ? this.renderBuilderPanel(state) : ""}

      ${state.activeConcept ? this.renderConceptModal(state.activeConcept) : ""}
      ${state.glossaryOpen ? this.renderGlossaryModal(state.unlockedConcepts) : ""}
    `;
      this.root.innerHTML = html;
      this.bindEvents();
    }
    renderTitleScreen() {
      this.root.innerHTML = `
      <div class="title-overlay">
        <div class="title-card">
          <div class="title-eyebrow">COMPARATIVE EXOPLANET OBSERVATORY</div>
          <h1 class="title-heading">STAR SYSTEM BLUEPRINTS</h1>
          <p class="title-subtitle">
            Most star systems look like compact <strong>"peas in a pod"</strong> packed inside Mercury's orbit.
            Map 10 real exoplanet systems, compare them side-by-side against our Solar System, and build your own stable planetary blueprint!
          </p>
          <div class="title-badges">
            <span>10 Real Exoplanet Systems</span>
            <span>Interactive Orbit Comparison</span>
            <span>Stable System Builder</span>
          </div>
          <div class="title-actions">
            <button class="primary-btn" id="start-mission-btn" data-action="start">START GUIDED MISSION</button>
            <button class="secondary-btn" data-action="jump-builder">OPEN SYSTEM BUILDER</button>
          </div>
        </div>
      </div>
    `;
      this.bindEvents();
    }
    renderTutorialPanel(state) {
      const step = TUTORIAL_STEPS[Math.min(state.tutorialStep, TUTORIAL_STEPS.length - 1)];
      const planetNote = state.selectedPlanet ? `<div class="inline-planet-chip">Inspecting <strong>${state.selectedPlanet.name}</strong>: ${state.selectedPlanet.distanceAU} AU \u2022 ${state.selectedPlanet.massEarth} M\u2295 \u2014 ${state.selectedPlanet.fact}</div>` : "";
      return `
      <div class="bottom-dock tutorial-dock">
        <div class="dock-header">
          <span class="step-badge">GUIDED DRY RUN \u2022 STEP ${step.stepIndex + 1} / ${TUTORIAL_STEPS.length}</span>
          <button class="ghost-btn" data-action="tutorial-skip">Skip Tutorial</button>
        </div>
        <h2 class="dock-title">${step.title}</h2>
        <p class="dock-body">${step.body}</p>
        ${planetNote}
        <div class="dock-footer">
          <span class="action-hint">\u{1F449} ${step.actionPrompt}</span>
          <button class="primary-btn sm-btn" data-action="tutorial-next">
            ${step.stepIndex === TUTORIAL_STEPS.length - 1 ? "Launch Full Observatory" : step.stepIndex === 2 ? "Open Side-by-Side Compare" : "Next Step \u2192"}
          </button>
        </div>
      </div>
    `;
    }
    renderChartInspector(state) {
      const sys = state.selectedSystem;
      const isClassified = Boolean(state.classifiedSystems[sys.id]);
      const canClassify = !sys.isSolarReference && !sys.isPractice && !isClassified;
      const planetLine = state.selectedPlanet ? `<div class="inspector-planet">
          <strong>${state.selectedPlanet.name}</strong> (${state.selectedPlanet.distanceAU} AU \u2022 ${state.selectedPlanet.massEarth} M\u2295 \u2022 ${state.selectedPlanet.radiusEarth} R\u2295): ${state.selectedPlanet.fact}
         </div>` : `<div class="inspector-planet muted-note">Tip: Drag any row onto another row to compare side-by-side, or tap any glowing planet dot to inspect it.</div>`;
      const classifyBlock = canClassify ? `
        <div class="classify-row">
          <span class="classify-label">Classify Blueprint (+100 pts):</span>
          <div class="classify-btns">
            ${SYSTEM_CLASS_OPTIONS.map(
        (opt) => `<button class="chip-btn" data-action="classify" data-sys="${sys.id}" data-guess="${opt.value}" title="${opt.shortDesc}">${opt.label}</button>`
      ).join("")}
          </div>
        </div>
      ` : "";
      const feedbackBlock = state.classifyFeedback ? `<div class="classify-feedback ${state.classifyFeedback.correct ? "ok" : "warn"}">${state.classifyFeedback.message}</div>` : "";
      return `
      <div class="bottom-dock chart-dock">
        <div class="inspector-top">
          <div class="inspector-info">
            <div class="inspector-title-row">
              <strong>${sys.name}</strong>
              <span class="tag-pill">${sys.starType}</span>
              <span class="tag-pill accent">${isClassified || sys.isSolarReference ? sys.archetypeLabel : "Unclassified"}</span>
              <span class="tag-pill">${sys.metrics.insideMercuryCount}/${sys.planets.length} inside Mercury</span>
            </div>
            <p class="inspector-summary">${sys.summary}</p>
          </div>
          <div class="inspector-metrics">
            <div class="metric-chip"><span>Mass Uniformity</span><strong>${sys.metrics.massUniformity}%</strong></div>
            <div class="metric-chip"><span>Spacing Regularity</span><strong>${sys.metrics.spacingRegularity}%</strong></div>
            <div class="metric-chip"><span>Outer Giant</span><strong>${sys.metrics.hasOuterGiant ? "YES" : "NO"}</strong></div>
            <button class="primary-btn sm-btn" data-action="pin-compare" data-sys="${sys.id}">Compare vs Solar</button>
          </div>
        </div>
        ${planetLine}
        ${classifyBlock}
        ${feedbackBlock}
      </div>
    `;
    }
    renderCompareBar(state) {
      const optionsA = REAL_SYSTEMS.map(
        (s) => `<option value="${s.id}" ${s.id === state.compareA.id ? "selected" : ""}>${s.name}</option>`
      ).join("");
      const optionsB = REAL_SYSTEMS.map(
        (s) => `<option value="${s.id}" ${s.id === state.compareB.id ? "selected" : ""}>${s.name}</option>`
      ).join("");
      const a = state.compareA;
      const b = state.compareB;
      const insight = a.metrics.hasOuterGiant !== b.metrics.hasOuterGiant ? `${a.metrics.hasOuterGiant ? a.name : b.name} has an outer gas giant shaping wider orbits, while ${a.metrics.hasOuterGiant ? b.name : a.name} packs uniform worlds tightly inside Mercury's orbit.` : `Notice how both systems compare on the 0.39 AU Mercury benchmark! Toggle LOG \u2194 LINEAR to feel the true distance contrast.`;
      return `
      <div class="bottom-dock compare-dock">
        <div class="compare-selectors">
          <label class="select-group">
            <span>System A</span>
            <select data-action="compare-a">${optionsA}</select>
          </label>
          <span class="vs-badge">VS</span>
          <label class="select-group">
            <span>System B</span>
            <select data-action="compare-b">${optionsB}</select>
          </label>
          <button class="secondary-btn sm-btn" data-action="mode" data-mode="chart">Back to Chart</button>
        </div>
        <div class="compare-insight">
          <span>${insight}</span>
          ${state.selectedPlanet ? `<span class="inline-tag">Selected: ${state.selectedPlanet.name} (${state.selectedPlanet.distanceAU} AU, ${state.selectedPlanet.massEarth} M\u2295)</span>` : ""}
        </div>
      </div>
    `;
    }
    renderBuilderPanel(state) {
      const rep = state.builderReport;
      const statusClass = rep.overall === "stable" ? "status-ok" : rep.overall === "caution" ? "status-warn" : rep.overall === "unstable" ? "status-bad" : "status-idle";
      const contractsHtml = BUILDER_CONTRACTS.map((c) => {
        const done = state.completedContracts.includes(c.id);
        return `
        <div class="contract-item ${done ? "done" : ""}">
          <div class="contract-head">
            <span>${done ? "\u2713" : "\u25CB"} ${c.title}</span>
            <strong>+${c.reward}</strong>
          </div>
          <div class="contract-desc">${c.description}</div>
        </div>
      `;
      }).join("");
      return `
      <div class="builder-sidebar">
        <div class="builder-section">
          <div class="section-label">1. EARLY DISK MASS BUDGET</div>
          <div class="slider-row">
            <input type="range" min="40" max="750" step="10" value="${state.builderDiskMass}" data-action="disk-mass" />
            <span class="mono-val">${Math.round(rep.diskMassUsed)} / ${state.builderDiskMass} M\u2295</span>
          </div>
          <div class="tiny-hint">Low disk \u2192 rocky pods. High disk (\u2265350 M\u2295) \u2192 unlocks Jupiter-class Gas Giants!</div>
        </div>

        <div class="builder-section">
          <div class="section-label">2. TAP RING TO PLACE PLANET (DRAG TO MOVE)</div>
          <div class="palette-grid">
            ${PLANET_PALETTE.map((item) => {
        const active = state.builderPaletteType === item.type;
        return `
                <button class="palette-btn ${active ? "active" : ""}" data-action="palette" data-type="${item.type}" title="${item.desc}">
                  <span class="palette-dot" style="background:${item.color}"></span>
                  <span class="palette-name">${item.label}</span>
                  <span class="palette-mass">${item.massEarth} M\u2295</span>
                </button>
              `;
      }).join("")}
          </div>
        </div>

        <div class="builder-section stability-box ${statusClass}">
          <div class="stability-head">
            <strong>${rep.headline}</strong>
            <span class="mono-val">${rep.score}%</span>
          </div>
          <p class="stability-advice">${rep.advice}</p>
          <div class="mini-metrics-row">
            <span>Uniformity: <strong>${rep.metrics.massUniformity}%</strong></span>
            <span>Spacing: <strong>${rep.metrics.spacingRegularity}%</strong></span>
            <span>Giant: <strong>${rep.metrics.hasOuterGiant ? "YES" : "NO"}</strong></span>
          </div>
        </div>

        <div class="builder-actions">
          <button class="primary-btn sm-btn" data-action="run-test" ${state.builderPlanets.length === 0 ? "disabled" : ""}>
            ${state.builderSimRunning ? "Testing Orbits..." : "Run Stability Test"}
          </button>
          ${state.builderSelectedPlanetId ? `<button class="danger-btn sm-btn" data-action="remove-planet">Remove Selected</button>` : ""}
          <button class="secondary-btn sm-btn" data-action="preset-pod">Pod Preset</button>
          <button class="secondary-btn sm-btn" data-action="preset-solar">Solar Preset</button>
          <button class="ghost-btn sm-btn" data-action="clear-builder">Clear</button>
        </div>

        <div class="builder-section contracts-list">
          <div class="section-label">ARCHITECT CONTRACTS</div>
          ${contractsHtml}
        </div>
      </div>
    `;
    }
    renderConceptModal(concept) {
      return `
      <div class="modal-backdrop" data-action="close-modal">
        <div class="modal-card" onclick="event.stopPropagation()">
          <div class="modal-badge">${concept.badge}</div>
          <h2 class="modal-title">${concept.title}</h2>
          <p class="modal-body">${concept.plainDefinition}</p>
          <div class="modal-callout">
            <strong>Real-World Astronomy Connection:</strong> ${concept.realWorldLink}
          </div>
          <div class="modal-tip">
            <strong>Architect Tip:</strong> ${concept.quickTip}
          </div>
          <div class="modal-footer">
            <button class="primary-btn" data-action="close-modal">Got It!</button>
          </div>
        </div>
      </div>
    `;
    }
    renderGlossaryModal(unlockedIds) {
      const entries = Object.values(CONCEPTS);
      return `
      <div class="modal-backdrop" data-action="close-modal">
        <div class="modal-card glossary-card" onclick="event.stopPropagation()">
          <div class="modal-header-row">
            <div>
              <div class="modal-badge">K-12 ASTRONOMY HANDBOOK</div>
              <h2 class="modal-title">Blueprint Glossary</h2>
            </div>
            <button class="secondary-btn sm-btn" data-action="close-modal">Close</button>
          </div>
          <div class="glossary-grid">
            ${entries.map((c) => {
        const seen = unlockedIds.includes(c.id);
        return `
                  <div class="glossary-item ${seen ? "seen" : ""}">
                    <div class="glossary-item-head">
                      <strong>${c.title}</strong>
                      <span class="tag-pill">${c.badge}</span>
                    </div>
                    <p>${c.plainDefinition}</p>
                    <div class="glossary-link">${c.realWorldLink}</div>
                  </div>
                `;
      }).join("")}
          </div>
        </div>
      </div>
    `;
    }
    bindEvents() {
      this.root.querySelectorAll("[data-action]").forEach((el) => {
        const action = el.dataset.action;
        if (el.tagName === "SELECT") {
          el.addEventListener("change", (ev) => {
            const val = ev.target.value;
            if (action === "compare-a") this.cb.onCompareSelect("A", val);
            if (action === "compare-b") this.cb.onCompareSelect("B", val);
          });
          return;
        }
        if (el.tagName === "INPUT") {
          el.addEventListener("input", (ev) => {
            const val = Number(ev.target.value);
            if (action === "disk-mass") this.cb.onBuilderDiskMass(val);
          });
          return;
        }
        el.addEventListener("click", (ev) => {
          ev.stopPropagation();
          switch (action) {
            case "start":
              this.cb.onStartMission();
              break;
            case "jump-builder":
              this.cb.onJumpBuilder();
              break;
            case "mode":
              this.cb.onSetMode(el.dataset.mode ?? "chart");
              break;
            case "scale":
              this.cb.onToggleScale();
              break;
            case "mute":
              this.cb.onToggleMute();
              break;
            case "glossary":
              this.cb.onOpenGlossary();
              break;
            case "tutorial":
              this.cb.onSetMode("tutorial");
              break;
            case "close-modal":
              this.cb.onCloseModal();
              break;
            case "tutorial-next":
              this.cb.onTutorialNext();
              break;
            case "tutorial-skip":
              this.cb.onTutorialSkip();
              break;
            case "pin-compare":
              if (el.dataset.sys) this.cb.onPinToCompare(el.dataset.sys);
              break;
            case "classify":
              if (el.dataset.sys && el.dataset.guess) {
                this.cb.onClassifySystem(el.dataset.sys, el.dataset.guess);
              }
              break;
            case "palette":
              if (el.dataset.type) {
                this.cb.onBuilderSelectPalette(el.dataset.type);
              }
              break;
            case "run-test":
              this.cb.onBuilderRunTest();
              break;
            case "clear-builder":
              this.cb.onBuilderClear();
              break;
            case "preset-pod":
              this.cb.onBuilderLoadPreset("pod");
              break;
            case "preset-solar":
              this.cb.onBuilderLoadPreset("solar");
              break;
            case "remove-planet":
              this.cb.onBuilderRemoveSelected();
              break;
          }
        });
      });
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    score: 0,
    tutorialCompleted: false,
    classifiedSystems: {},
    unlockedConcepts: ["mercury_orbit"],
    completedContracts: [],
    inspectedSystems: []
  };
  var AUDIO_TRACKS = {
    bgm: "assets/audio/bgm_blueprint.mp3",
    click: "assets/audio/sfx_click.wav",
    snap: "assets/audio/sfx_snap.wav",
    unlock: "assets/audio/sfx_unlock.wav",
    place: "assets/audio/sfx_place.wav",
    stable: "assets/audio/sfx_stable.wav",
    warn: "assets/audio/sfx_warn.wav",
    collide: "assets/audio/sfx_collide.wav",
    toggle: "assets/audio/sfx_toggle.wav"
  };
  function computeRank(score) {
    if (score >= 1500) return "Lead Exoplanet Architect";
    if (score >= 900) return "Senior Orbital Analyst";
    if (score >= 450) return "System Cartographer";
    if (score >= 150) return "Observatory Fellow";
    return "Junior Star Mapper";
  }
  var StarSystemBlueprintsGame = class {
    canvas;
    renderer;
    hud;
    audio = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.55,
      muteStorageKey: "ssb_muted_v1"
    });
    audioReady = false;
    bgmStarted = false;
    // Core game state
    screen = "title";
    mode = "tutorial";
    scaleMode = "log";
    logBlend = 1;
    simTime = 0;
    paused = false;
    // Saveable progress
    save = structuredClone(DEFAULT_SAVE);
    // Chart & Compare state
    systemOrder = [...REAL_SYSTEMS];
    selectedSystemId = "trappist-1";
    selectedPlanet = null;
    compareAId = "trappist-1";
    compareBId = "solar-system";
    scrollY = 0;
    maxScrollY = 0;
    classifyFeedback = null;
    // Tutorial state
    tutorialStep = 0;
    // Drag state (chart rows & builder planets)
    pointerDownPos = null;
    pointerDownRowIndex = null;
    dragRowIndex = null;
    dragPointerY = 0;
    dragHoverIndex = null;
    scrollDragStartY = null;
    scrollStartOffset = 0;
    // Builder state
    builderDiskMass = 120;
    builderPaletteType = "super-earth";
    builderPlanets = [];
    builderSelectedPlanetId = null;
    builderDraggingId = null;
    builderHoverAU = null;
    builderSimTestProgress = 0;
    builderSimRunning = false;
    builderSparks = [];
    builderNextNum = 1;
    // Modals & Toasts
    activeConcept = null;
    glossaryOpen = false;
    toastMessage = null;
    toastTimer = 0;
    lastTimestamp = 0;
    rafId = 0;
    unsubscribeAutoSave = null;
    constructor() {
      const canvas = document.getElementById("game-canvas");
      const hudRoot = document.getElementById("hud-root");
      if (!canvas || !hudRoot) {
        throw new Error("Missing #game-canvas or #hud-root in index.html");
      }
      this.canvas = canvas;
      this.renderer = new BlueprintCanvasRenderer(canvas);
      this.hud = new HudController(hudRoot, {
        onStartMission: () => this.startMission(),
        onJumpBuilder: () => {
          this.unlockAudio();
          this.screen = "playing";
          this.setMode("builder");
        },
        onSetMode: (m) => this.setMode(m),
        onToggleScale: () => this.toggleScale(),
        onToggleMute: () => this.toggleMute(),
        onOpenGlossary: () => {
          this.playSfx("click");
          this.activeConcept = null;
          this.glossaryOpen = true;
          this.syncHud();
        },
        onCloseModal: () => {
          this.playSfx("click");
          this.activeConcept = null;
          this.glossaryOpen = false;
          this.syncHud();
        },
        onTutorialNext: () => this.advanceTutorial(),
        onTutorialSkip: () => this.completeTutorial(),
        onCompareSelect: (slot, id) => {
          this.playSfx("snap");
          if (slot === "A") this.compareAId = id;
          else this.compareBId = id;
          this.selectedPlanet = null;
          this.syncHud();
        },
        onPinToCompare: (id) => {
          this.playSfx("snap");
          this.compareAId = id === "solar-system" ? "trappist-1" : id;
          this.compareBId = "solar-system";
          this.setMode("compare");
        },
        onClassifySystem: (id, guess) => this.handleClassifySystem(id, guess),
        onBuilderDiskMass: (mass) => {
          this.builderDiskMass = mass;
          if (mass >= 350) this.maybeTriggerConcept("outer_giant_shield");
          this.syncHud();
        },
        onBuilderSelectPalette: (type) => {
          this.playSfx("click");
          this.builderPaletteType = type;
          if (type === "gas-giant" && this.builderDiskMass < 350) {
            this.showToast("Tip: Raise Early Disk Mass to \u2265 350 M\u2295 to afford a Gas Giant!");
          }
          this.syncHud();
        },
        onBuilderRunTest: () => this.startBuilderStabilityTest(),
        onBuilderClear: () => {
          this.playSfx("click");
          this.builderPlanets = [];
          this.builderSelectedPlanetId = null;
          this.builderSimRunning = false;
          this.builderSimTestProgress = 0;
          this.syncHud();
        },
        onBuilderLoadPreset: (preset) => this.loadBuilderPreset(preset),
        onBuilderRemoveSelected: () => {
          if (!this.builderSelectedPlanetId) return;
          this.playSfx("click");
          this.builderPlanets = this.builderPlanets.filter(
            (p) => p.id !== this.builderSelectedPlanetId
          );
          this.builderSelectedPlanetId = null;
          this.syncHud();
        }
      });
      this.loadBuilderPreset("pod", true);
      this.bindInputs();
      this.registerGameHandle();
      this.handleResize();
      this.syncHud(true);
      void this.initAsync();
      this.rafId = requestAnimationFrame((ts) => this.loop(ts));
    }
    async initAsync() {
      try {
        await document.fonts.ready;
      } catch {
      }
      const raw = await loadState("ssb_save_v1", DEFAULT_SAVE);
      if (raw && typeof raw === "object") {
        this.save = {
          schemaVersion: 1,
          score: Number.isFinite(raw.score) ? Number(raw.score) : 0,
          tutorialCompleted: Boolean(raw.tutorialCompleted),
          classifiedSystems: raw.classifiedSystems && typeof raw.classifiedSystems === "object" ? { ...raw.classifiedSystems } : {},
          unlockedConcepts: Array.isArray(raw.unlockedConcepts) ? Array.from(/* @__PURE__ */ new Set([...DEFAULT_SAVE.unlockedConcepts, ...raw.unlockedConcepts])) : [...DEFAULT_SAVE.unlockedConcepts],
          completedContracts: Array.isArray(raw.completedContracts) ? [...raw.completedContracts] : [],
          inspectedSystems: Array.isArray(raw.inspectedSystems) ? [...raw.inspectedSystems] : []
        };
      }
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({ ssb_save_v1: this.save }),
        { intervalMs: 12e3 }
      );
      await this.audio.load(AUDIO_TRACKS);
      this.audioReady = true;
      this.syncHud(true);
    }
    persistSave() {
      void saveState("ssb_save_v1", this.save);
    }
    unlockAudio() {
      this.audio.unlock();
      if (this.audioReady && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 1200 });
      } else if (!this.bgmStarted) {
        const check = () => {
          if (this.audioReady && !this.bgmStarted) {
            this.bgmStarted = true;
            this.audio.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 1200 });
          } else if (!this.bgmStarted) {
            setTimeout(check, 250);
          }
        };
        setTimeout(check, 250);
      }
    }
    playSfx(key) {
      if (!this.audioReady) return;
      this.audio.playSfx(key, { volume: 0.55, jitter: 0.04 });
    }
    startMission() {
      this.unlockAudio();
      this.playSfx("unlock");
      this.screen = "playing";
      if (this.save.tutorialCompleted) {
        this.mode = "chart";
      } else {
        this.mode = "tutorial";
        this.tutorialStep = 0;
        this.selectedSystemId = PRACTICE_SYSTEM.id;
        this.selectedPlanet = null;
      }
      this.syncHud(true);
    }
    setMode(mode) {
      this.unlockAudio();
      this.playSfx("click");
      this.mode = mode;
      this.classifyFeedback = null;
      this.selectedPlanet = null;
      this.scrollY = 0;
      this.dragRowIndex = null;
      this.dragHoverIndex = null;
      if (mode === "tutorial") {
        this.tutorialStep = 0;
        this.selectedSystemId = PRACTICE_SYSTEM.id;
      } else if (mode === "chart") {
        if (this.selectedSystemId === PRACTICE_SYSTEM.id) {
          this.selectedSystemId = "trappist-1";
        }
        this.maybeTriggerConcept("peas_in_a_pod");
      } else if (mode === "compare") {
        if (this.compareAId === this.compareBId) {
          this.compareAId = "trappist-1";
          this.compareBId = "solar-system";
        }
      } else if (mode === "builder") {
        this.maybeTriggerConcept("disk_mass");
      }
      this.syncHud(true);
    }
    toggleScale() {
      this.unlockAudio();
      this.playSfx("toggle");
      this.scaleMode = this.scaleMode === "log" ? "linear" : "log";
      this.maybeTriggerConcept("log_scale");
      if (this.mode === "tutorial" && this.tutorialStep === 1) {
        this.tutorialStep = 2;
        this.playSfx("snap");
      }
      this.syncHud();
    }
    toggleMute() {
      this.unlockAudio();
      this.audio.toggleMute();
      this.syncHud();
    }
    advanceTutorial() {
      this.unlockAudio();
      this.playSfx("click");
      if (this.tutorialStep === 2) {
        this.tutorialStep = 3;
        this.compareAId = PRACTICE_SYSTEM.id;
        this.compareBId = "solar-system";
        this.playSfx("snap");
        this.syncHud();
        return;
      }
      if (this.tutorialStep >= TUTORIAL_STEPS.length - 1) {
        this.completeTutorial();
        return;
      }
      this.tutorialStep++;
      const step = TUTORIAL_STEPS[this.tutorialStep];
      if (step?.conceptId) {
        this.unlockConceptSilently(step.conceptId);
      }
      this.syncHud();
    }
    completeTutorial() {
      this.unlockAudio();
      this.playSfx("unlock");
      this.save.tutorialCompleted = true;
      this.save.score = Math.max(this.save.score, 50);
      this.persistSave();
      this.compareAId = "trappist-1";
      this.compareBId = "solar-system";
      this.mode = "chart";
      this.selectedSystemId = "trappist-1";
      this.showToast("Tutorial Complete! +50 PTS \u2014 Explore all 10 real exoplanet systems.");
      this.syncHud(true);
    }
    handleClassifySystem(systemId, guess) {
      this.unlockAudio();
      const sys = getSystemById(systemId);
      if (sys.archetype === guess) {
        this.playSfx("unlock");
        if (!this.save.classifiedSystems[systemId]) {
          this.save.classifiedSystems[systemId] = true;
          this.save.score += 100;
          this.persistSave();
        }
        this.classifyFeedback = {
          correct: true,
          message: `Spot on! ${sys.name} is a ${sys.archetypeLabel}. (+100 PTS)`
        };
        if (sys.conceptTrigger) {
          this.maybeTriggerConcept(sys.conceptTrigger);
        }
        navigator.vibrate?.(15);
      } else {
        this.playSfx("warn");
        const hint = sys.metrics.hasOuterGiant && sys.metrics.insideMercuryCount >= 2 ? "Hint: Look closely\u2014it has BOTH inner compact planets AND gas giants!" : sys.metrics.hasOuterGiant ? "Hint: Notice its wide orbits and massive outer giant(s)!" : "Hint: Look at its high Mass Uniformity, even spacing, and lack of outer giants.";
        this.classifyFeedback = {
          correct: false,
          message: `Not quite! ${hint}`
        };
      }
      this.syncHud();
    }
    unlockConceptSilently(conceptId) {
      if (!this.save.unlockedConcepts.includes(conceptId)) {
        this.save.unlockedConcepts.push(conceptId);
        this.persistSave();
      }
    }
    maybeTriggerConcept(conceptId) {
      const entry = CONCEPTS[conceptId];
      if (!entry) return;
      if (this.save.unlockedConcepts.includes(conceptId)) return;
      this.save.unlockedConcepts.push(conceptId);
      this.save.score += 25;
      this.persistSave();
      if (!this.activeConcept && !this.glossaryOpen) {
        this.activeConcept = entry;
        this.playSfx("unlock");
      }
      this.syncHud();
    }
    showToast(msg) {
      this.toastMessage = msg;
      this.toastTimer = 3.6;
      this.syncHud();
    }
    // ---- Builder Logic ----
    loadBuilderPreset(preset, silent = false) {
      if (!silent) this.playSfx("snap");
      this.builderPlanets = [];
      this.builderSelectedPlanetId = null;
      this.builderSimRunning = false;
      this.builderSimTestProgress = 0;
      if (preset === "pod") {
        this.builderDiskMass = 120;
        const distances = [0.06, 0.11, 0.19, 0.31];
        distances.forEach((au, i) => {
          this.builderPlanets.push(this.createBuilderPlanet("super-earth", au, i * 1.5 + 0.4));
        });
      } else {
        this.builderDiskMass = 550;
        this.builderPlanets.push(this.createBuilderPlanet("rocky", 0.42, 0.5));
        this.builderPlanets.push(this.createBuilderPlanet("rocky", 1, 2.2));
        this.builderPlanets.push(this.createBuilderPlanet("gas-giant", 5.2, 4.1));
      }
      if (!silent) this.syncHud();
    }
    createBuilderPlanet(type, distanceAU, angle) {
      const pal = PLANET_PALETTE.find((p) => p.type === type) ?? PLANET_PALETTE[1];
      const num = this.builderNextNum++;
      return {
        id: `bp-${num}`,
        name: `Planet ${num}`,
        distanceAU: Number(distanceAU.toFixed(3)),
        massEarth: pal.massEarth,
        radiusEarth: pal.radiusEarth,
        type,
        angle: angle ?? Math.random() * Math.PI * 2,
        angularSpeed: Math.min(2.8, 0.55 / Math.pow(Math.max(0.02, distanceAU), 0.48)),
        perturbation: 0,
        collided: false
      };
    }
    startBuilderStabilityTest() {
      this.unlockAudio();
      if (this.builderPlanets.length === 0) return;
      this.playSfx("toggle");
      this.builderSimRunning = true;
      this.builderSimTestProgress = 0.01;
      for (const p of this.builderPlanets) {
        p.perturbation = 0;
        p.collided = false;
      }
      this.syncHud();
    }
    finishBuilderStabilityTest() {
      this.builderSimRunning = false;
      this.builderSimTestProgress = 0;
      const report = evaluateSystemStability(this.builderPlanets, this.builderDiskMass);
      if (report.overall === "unstable") {
        this.playSfx("collide");
        navigator.vibrate?.(35);
        const sorted = [...this.builderPlanets].sort((a, b) => a.distanceAU - b.distanceAU);
        const badPair = report.pairs.find((pr) => pr.status === "unstable");
        if (badPair && sorted[badPair.innerIndex] && sorted[badPair.outerIndex]) {
          sorted[badPair.innerIndex].collided = true;
          sorted[badPair.outerIndex].collided = true;
          const hit = this.renderer.builderPlanetHits.find(
            (h) => h.id === sorted[badPair.innerIndex].id
          );
          if (hit) {
            this.spawnBuilderSparks(hit.x, hit.y, "#ff566e", 24);
          }
        }
        this.maybeTriggerConcept("hill_radius");
        this.showToast("Destabilized! Orbits crossed\u2014spread planets wider or check Disk Mass.");
      } else if (report.overall === "caution") {
        this.playSfx("warn");
        this.showToast("Borderline stability! Give neighboring planets slightly more breathing room.");
      } else {
        this.playSfx("stable");
        navigator.vibrate?.(20);
        let newContract = false;
        for (const c of BUILDER_CONTRACTS) {
          if (!this.save.completedContracts.includes(c.id) && c.check(this.builderPlanets, report)) {
            this.save.completedContracts.push(c.id);
            this.save.score += c.reward;
            this.persistSave();
            newContract = true;
            this.showToast(`Contract Complete: ${c.title} (+${c.reward} PTS!)`);
          }
        }
        if (!newContract) {
          this.showToast("10-Million-Year Stability Test PASSED! Try completing an Architect Contract.");
        }
      }
      this.syncHud(true);
    }
    spawnBuilderSparks(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 45 + Math.random() * 140;
        this.builderSparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.7 + Math.random() * 0.5,
          maxLife: 1.2,
          color
        });
      }
    }
    // ---- Input Handling ----
    bindInputs() {
      window.addEventListener("resize", () => this.handleResize());
      this.canvas.addEventListener("pointerdown", (e) => this.onPointerDown(e));
      window.addEventListener("pointermove", (e) => this.onPointerMove(e));
      window.addEventListener("pointerup", (e) => this.onPointerUp(e));
      this.canvas.addEventListener(
        "wheel",
        (e) => {
          if (this.screen === "playing" && (this.mode === "chart" || this.mode === "tutorial")) {
            e.preventDefault();
            this.scrollY = Math.max(0, Math.min(this.maxScrollY, this.scrollY + e.deltaY * 0.7));
          }
        },
        { passive: false }
      );
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.code === "Space" || e.code === "Enter")) {
          e.preventDefault();
          this.startMission();
          return;
        }
        if (e.code === "Escape" && (this.activeConcept || this.glossaryOpen)) {
          this.activeConcept = null;
          this.glossaryOpen = false;
          this.syncHud();
          return;
        }
        if (this.screen !== "playing") return;
        if (e.key === "1") this.setMode("chart");
        else if (e.key === "2") this.setMode("compare");
        else if (e.key === "3") this.setMode("builder");
        else if (e.key === "l" || e.key === "L") this.toggleScale();
        else if (e.key === "m" || e.key === "M") this.toggleMute();
      });
    }
    getCanvasPos(e) {
      const rect = this.canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }
    onPointerDown(e) {
      if (this.screen !== "playing" || this.activeConcept || this.glossaryOpen) return;
      this.unlockAudio();
      const pos = this.getCanvasPos(e);
      this.pointerDownPos = pos;
      if (this.mode === "builder") {
        this.handleBuilderPointerDown(pos.x, pos.y);
        return;
      }
      for (const hit of this.renderer.planetHits) {
        const dist = Math.hypot(pos.x - hit.x, pos.y - hit.y);
        if (dist <= 18) {
          this.playSfx("click");
          this.selectedSystemId = hit.systemId;
          this.selectedPlanet = hit.planet;
          if (this.mode === "tutorial" && this.tutorialStep === 0) {
            this.tutorialStep = 1;
            this.playSfx("snap");
          }
          const sys = getSystemById(hit.systemId);
          if (sys.conceptTrigger && !this.save.inspectedSystems.includes(sys.id)) {
            this.save.inspectedSystems.push(sys.id);
            this.maybeTriggerConcept(sys.conceptTrigger);
          }
          this.syncHud();
          return;
        }
      }
      if (this.mode === "chart" || this.mode === "tutorial") {
        const row = this.renderer.chartRowRects.find(
          (r) => pos.x >= r.x && pos.x <= r.x + r.w && pos.y >= r.y && pos.y <= r.y + r.h
        );
        if (row) {
          const isDragHandleArea = pos.x < row.x + 190 || e.pointerType === "mouse";
          if (isDragHandleArea && this.mode === "chart") {
            this.pointerDownRowIndex = row.index;
            this.dragPointerY = pos.y;
          } else {
            this.scrollDragStartY = pos.y;
            this.scrollStartOffset = this.scrollY;
          }
          this.selectedSystemId = row.systemId;
          this.selectedPlanet = null;
          this.classifyFeedback = null;
          this.playSfx("click");
          this.syncHud();
        }
      }
    }
    onPointerMove(e) {
      if (this.screen !== "playing") return;
      const pos = this.getCanvasPos(e);
      if (this.mode === "builder") {
        const { x: cx, y: cy, maxRadius } = this.renderer.builderCenter;
        const dist = Math.hypot(pos.x - cx, pos.y - cy);
        if (this.builderDraggingId) {
          const p = this.builderPlanets.find((bp) => bp.id === this.builderDraggingId);
          if (p) {
            const norm = Math.max(0.03, Math.min(0.97, dist / maxRadius));
            p.distanceAU = Number(normalizedToBuilderAU(norm).toFixed(3));
            p.angle = Math.atan2(pos.y - cy, pos.x - cx);
            p.angularSpeed = Math.min(2.8, 0.55 / Math.pow(Math.max(0.02, p.distanceAU), 0.48));
            p.collided = false;
            this.syncHud();
          }
          return;
        }
        if (dist >= 16 && dist <= maxRadius * 1.02) {
          this.builderHoverAU = normalizedToBuilderAU(dist / maxRadius);
        } else {
          this.builderHoverAU = null;
        }
        return;
      }
      if (this.pointerDownRowIndex !== null && this.pointerDownPos) {
        if (Math.abs(pos.y - this.pointerDownPos.y) > 10) {
          this.dragRowIndex = this.pointerDownRowIndex;
        }
        if (this.dragRowIndex !== null) {
          this.dragPointerY = pos.y;
          const hover = this.renderer.chartRowRects.find(
            (r) => pos.y >= r.y && pos.y <= r.y + r.h
          );
          this.dragHoverIndex = hover ? hover.index : null;
        }
      } else if (this.scrollDragStartY !== null) {
        const dy = this.scrollDragStartY - pos.y;
        this.scrollY = Math.max(0, Math.min(this.maxScrollY, this.scrollStartOffset + dy));
      }
    }
    onPointerUp(_e) {
      if (this.builderDraggingId) {
        this.playSfx("snap");
        this.builderDraggingId = null;
        this.syncHud();
      }
      if (this.dragRowIndex !== null && this.dragHoverIndex !== null && this.dragRowIndex !== this.dragHoverIndex) {
        const sysA = this.systemOrder[this.dragRowIndex];
        const sysB = this.systemOrder[this.dragHoverIndex];
        if (sysA && sysB) {
          this.playSfx("snap");
          this.compareAId = sysA.id;
          this.compareBId = sysB.id;
          this.setMode("compare");
          this.showToast(`Comparing ${sysA.name} vs ${sysB.name} side-by-side!`);
        }
      }
      this.pointerDownPos = null;
      this.pointerDownRowIndex = null;
      this.dragRowIndex = null;
      this.dragHoverIndex = null;
      this.scrollDragStartY = null;
    }
    handleBuilderPointerDown(x, y) {
      for (const hit of this.renderer.builderPlanetHits) {
        if (Math.hypot(x - hit.x, y - hit.y) <= hit.r) {
          this.playSfx("click");
          this.builderSelectedPlanetId = hit.id;
          this.builderDraggingId = hit.id;
          this.syncHud();
          return;
        }
      }
      const { x: cx, y: cy, maxRadius } = this.renderer.builderCenter;
      const dist = Math.hypot(x - cx, y - cy);
      if (dist < 18 || dist > maxRadius * 1.03) return;
      if (this.builderPlanets.length >= 9) {
        this.playSfx("warn");
        this.showToast("Max 9 planets in the builder! Remove one to add another.");
        return;
      }
      const au = normalizedToBuilderAU(dist / maxRadius);
      const angle = Math.atan2(y - cy, x - cx);
      const planet = this.createBuilderPlanet(this.builderPaletteType, au, angle);
      this.builderPlanets.push(planet);
      this.builderSelectedPlanetId = planet.id;
      this.playSfx("place");
      navigator.vibrate?.(12);
      const report = evaluateSystemStability(this.builderPlanets, this.builderDiskMass);
      if (report.overall === "unstable") {
        this.playSfx("warn");
      }
      this.syncHud();
    }
    // ---- Layout & Loop ----
    handleResize() {
      this.renderer.resize(window.innerWidth, window.innerHeight);
    }
    getCanvasInsets() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (this.screen === "title") {
        return { topInset: 20, bottomInset: 20, leftInset: 16, rightInset: 16 };
      }
      const topInset = w < 720 ? 96 : 62;
      if (this.mode === "builder") {
        if (w >= 860) {
          return { topInset, bottomInset: 16, leftInset: 16, rightInset: 332 };
        }
        return { topInset, bottomInset: Math.min(270, h * 0.42), leftInset: 12, rightInset: 12 };
      }
      if (this.mode === "tutorial") {
        return { topInset, bottomInset: w < 640 ? 215 : 175, leftInset: 16, rightInset: 16 };
      }
      if (this.mode === "compare") {
        return { topInset, bottomInset: w < 640 ? 128 : 98, leftInset: 16, rightInset: 16 };
      }
      return { topInset, bottomInset: w < 640 ? 205 : 168, leftInset: 16, rightInset: 16 };
    }
    stepSimulation(dt) {
      if (this.paused) return;
      const clampedDt = Math.min(0.1, Math.max(0, dt));
      this.simTime += clampedDt;
      const targetBlend = this.scaleMode === "log" ? 1 : 0;
      this.logBlend += (targetBlend - this.logBlend) * Math.min(1, clampedDt * 8);
      if (this.toastTimer > 0) {
        this.toastTimer -= clampedDt;
        if (this.toastTimer <= 0) {
          this.toastMessage = null;
          this.syncHud();
        }
      }
      const speedMult = this.builderSimRunning ? 4.8 : 0.7;
      const report = evaluateSystemStability(this.builderPlanets, this.builderDiskMass);
      for (const p of this.builderPlanets) {
        if (p.id !== this.builderDraggingId) {
          p.angle += p.angularSpeed * clampedDt * speedMult;
        }
        if (this.builderSimRunning && report.overall === "unstable") {
          p.perturbation = Math.min(1, p.perturbation + clampedDt * 0.9);
        } else {
          p.perturbation = Math.max(0, p.perturbation - clampedDt * 2.5);
        }
      }
      if (this.builderSimRunning) {
        this.builderSimTestProgress += clampedDt * 0.55;
        if (this.builderSimTestProgress >= 1) {
          this.finishBuilderStabilityTest();
        }
      }
      for (let i = this.builderSparks.length - 1; i >= 0; i--) {
        const sp = this.builderSparks[i];
        sp.x += sp.vx * clampedDt;
        sp.y += sp.vy * clampedDt;
        sp.life -= clampedDt;
        if (sp.life <= 0) this.builderSparks.splice(i, 1);
      }
      this.pollGamepad();
    }
    pollGamepad() {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads[0];
      if (!pad) return;
      if (this.screen === "title" && pad.buttons[0]?.pressed) {
        this.startMission();
      }
    }
    renderFrame() {
      const activeSystems = this.screen === "playing" && this.mode === "tutorial" ? [PRACTICE_SYSTEM, getSystemById("solar-system")] : this.systemOrder;
      const insets = this.getCanvasInsets();
      const builderReport = evaluateSystemStability(this.builderPlanets, this.builderDiskMass);
      const step = TUTORIAL_STEPS[Math.min(this.tutorialStep, TUTORIAL_STEPS.length - 1)];
      const ctxState = {
        screen: this.screen,
        mode: this.mode,
        scaleMode: this.scaleMode,
        logBlend: this.logBlend,
        simTime: this.simTime,
        systems: activeSystems,
        selectedSystemId: this.selectedSystemId,
        selectedPlanetId: this.selectedPlanet?.id ?? null,
        compareA: getSystemById(this.compareAId),
        compareB: getSystemById(this.compareBId),
        classifiedSystems: this.save.classifiedSystems,
        scrollY: this.scrollY,
        maxScrollY: this.maxScrollY,
        dragRowIndex: this.dragRowIndex,
        dragPointerY: this.dragPointerY,
        dragHoverIndex: this.dragHoverIndex,
        tutorialHighlight: this.mode === "tutorial" ? step?.targetHighlight ?? null : null,
        builderPlanets: this.builderPlanets,
        builderDiskMass: this.builderDiskMass,
        builderReport,
        builderSelectedPlanetId: this.builderSelectedPlanetId,
        builderHoverAU: this.builderHoverAU,
        builderDraggingId: this.builderDraggingId,
        builderSimTestProgress: this.builderSimTestProgress,
        builderSparks: this.builderSparks,
        ...insets
      };
      this.renderer.render(ctxState);
      this.maxScrollY = ctxState.maxScrollY;
    }
    syncHud(force = false) {
      const builderReport = evaluateSystemStability(this.builderPlanets, this.builderDiskMass);
      const classifiedCount = Object.values(this.save.classifiedSystems).filter(Boolean).length;
      this.hud.render(
        {
          screen: this.screen,
          mode: this.mode,
          scaleMode: this.scaleMode,
          muted: this.audio.isMuted(),
          score: this.save.score,
          rank: computeRank(this.save.score),
          classifiedCount,
          totalRealExoSystems: REAL_SYSTEMS.length - 1,
          // 10 real exoplanet systems
          selectedSystem: getSystemById(this.selectedSystemId),
          selectedPlanet: this.selectedPlanet,
          compareA: getSystemById(this.compareAId),
          compareB: getSystemById(this.compareBId),
          classifiedSystems: this.save.classifiedSystems,
          classifyFeedback: this.classifyFeedback,
          tutorialStep: this.tutorialStep,
          tutorialCompleted: this.save.tutorialCompleted,
          builderDiskMass: this.builderDiskMass,
          builderPaletteType: this.builderPaletteType,
          builderPlanets: this.builderPlanets,
          builderReport,
          builderSelectedPlanetId: this.builderSelectedPlanetId,
          builderSimRunning: this.builderSimRunning,
          completedContracts: this.save.completedContracts,
          activeConcept: this.activeConcept,
          glossaryOpen: this.glossaryOpen,
          unlockedConcepts: this.save.unlockedConcepts,
          toastMessage: this.toastMessage
        },
        force
      );
      this.updateWindowGameState();
    }
    updateWindowGameState() {
      if (!window.game) return;
      const builderReport = evaluateSystemStability(this.builderPlanets, this.builderDiskMass);
      const classifiedCount = Object.values(this.save.classifiedSystems).filter(Boolean).length;
      window.game.state = {
        screen: this.screen,
        mode: this.mode,
        score: this.save.score,
        lives: 3,
        player: {
          rank: computeRank(this.save.score),
          classifiedCount,
          contractsCompleted: this.save.completedContracts.length,
          conceptsUnlocked: this.save.unlockedConcepts.length
        },
        scaleMode: this.scaleMode,
        compareA: this.compareAId,
        compareB: this.compareBId,
        tutorialStep: this.tutorialStep,
        builderDiskMass: this.builderDiskMass,
        builderPlanetCount: this.builderPlanets.length,
        builderStability: builderReport.overall,
        muted: this.audio.isMuted(),
        activeModal: this.activeConcept ? this.activeConcept.id : this.glossaryOpen ? "glossary" : null
      };
    }
    registerGameHandle() {
      window.game = {
        state: {
          screen: this.screen,
          mode: this.mode,
          score: 0,
          lives: 3,
          player: {
            rank: computeRank(0),
            classifiedCount: 0,
            contractsCompleted: 0,
            conceptsUnlocked: 1
          },
          scaleMode: this.scaleMode,
          compareA: this.compareAId,
          compareB: this.compareBId,
          tutorialStep: this.tutorialStep,
          builderDiskMass: this.builderDiskMass,
          builderPlanetCount: this.builderPlanets.length,
          builderStability: "stable",
          muted: false,
          activeModal: null
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(dt);
          }
          this.renderFrame();
          this.updateWindowGameState();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        setMode: (mode) => {
          if (this.screen === "title") this.screen = "playing";
          this.setMode(mode);
        },
        startMission: () => this.startMission()
      };
    }
    loop(ts) {
      const dt = this.lastTimestamp ? (ts - this.lastTimestamp) / 1e3 : 1 / 60;
      this.lastTimestamp = ts;
      this.stepSimulation(dt);
      this.renderFrame();
      this.rafId = requestAnimationFrame((nextTs) => this.loop(nextTs));
    }
    dispose() {
      cancelAnimationFrame(this.rafId);
      this.unsubscribeAutoSave?.();
      this.audio.dispose();
    }
  };
  window.addEventListener("DOMContentLoaded", () => {
    new StarSystemBlueprintsGame();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9kYXRhL3N5c3RlbXMudHMiLCAiLi4vc3JjL2RhdGEvY29uY2VwdHMudHMiLCAiLi4vc3JjL3JlbmRlci9ibHVlcHJpbnRDYW52YXMudHMiLCAiLi4vc3JjL3NpbXVsYXRpb24vc3RhYmlsaXR5LnRzIiwgIi4uL3NyYy91aS9odWQudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgdHlwZSB7XG4gIEFyY2hpdGVjdHVyZU1ldHJpY3MsXG4gIFBsYW5ldERhdGEsXG4gIFN0YXJTeXN0ZW1EYXRhLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBNRVJDVVJZX09SQklUX0FVID0gMC4zODc7XG5leHBvcnQgY29uc3QgRUFSVEhfT1JCSVRfQVUgPSAxLjA7XG5leHBvcnQgY29uc3QgSlVQSVRFUl9PUkJJVF9BVSA9IDUuMjA0O1xuXG5jb25zdCBLTk9XTl9SRVNPTkFOQ0VTOiBBcnJheTx7IHJhdGlvOiBudW1iZXI7IGxhYmVsOiBzdHJpbmcgfT4gPSBbXG4gIHsgcmF0aW86IDQgLyAzLCBsYWJlbDogJzQ6MycgfSxcbiAgeyByYXRpbzogMyAvIDIsIGxhYmVsOiAnMzoyJyB9LFxuICB7IHJhdGlvOiA1IC8gMywgbGFiZWw6ICc1OjMnIH0sXG4gIHsgcmF0aW86IDIgLyAxLCBsYWJlbDogJzI6MScgfSxcbiAgeyByYXRpbzogNSAvIDIsIGxhYmVsOiAnNToyJyB9LFxuICB7IHJhdGlvOiAzIC8gMSwgbGFiZWw6ICczOjEnIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZGV0ZWN0UmVzb25hbmNlKHBlcmlvZFJhdGlvOiBudW1iZXIpOiBzdHJpbmcgfCBudWxsIHtcbiAgZm9yIChjb25zdCByIG9mIEtOT1dOX1JFU09OQU5DRVMpIHtcbiAgICBpZiAoTWF0aC5hYnMocGVyaW9kUmF0aW8gLSByLnJhdGlvKSAvIHIucmF0aW8gPCAwLjA0NSkge1xuICAgICAgcmV0dXJuIHIubGFiZWw7XG4gICAgfVxuICB9XG4gIHJldHVybiBudWxsO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZU1ldHJpY3MoXG4gIHBsYW5ldHM6IEFycmF5PFBpY2s8UGxhbmV0RGF0YSwgJ2Rpc3RhbmNlQVUnIHwgJ21hc3NFYXJ0aCcgfCAncmFkaXVzRWFydGgnIHwgJ3BlcmlvZERheXMnPj5cbik6IEFyY2hpdGVjdHVyZU1ldHJpY3Mge1xuICBjb25zdCBzb3J0ZWQgPSBbLi4ucGxhbmV0c10uc29ydCgoYSwgYikgPT4gYS5kaXN0YW5jZUFVIC0gYi5kaXN0YW5jZUFVKTtcbiAgY29uc3QgaW5zaWRlTWVyY3VyeUNvdW50ID0gc29ydGVkLmZpbHRlcigocCkgPT4gcC5kaXN0YW5jZUFVIDw9IE1FUkNVUllfT1JCSVRfQVUgKyAwLjAwNSkubGVuZ3RoO1xuICBjb25zdCBoYXNPdXRlckdpYW50ID0gc29ydGVkLnNvbWUoKHApID0+IHAubWFzc0VhcnRoID49IDQ1ICYmIHAuZGlzdGFuY2VBVSA+PSAwLjQ1KTtcblxuICBpZiAoc29ydGVkLmxlbmd0aCA8IDIpIHtcbiAgICByZXR1cm4ge1xuICAgICAgbWFzc1VuaWZvcm1pdHk6IHNvcnRlZC5sZW5ndGggPT09IDEgPyAxMDAgOiAwLFxuICAgICAgc3BhY2luZ1JlZ3VsYXJpdHk6IDAsXG4gICAgICBoYXNPdXRlckdpYW50LFxuICAgICAgcGVhc0luQVBvZFNjb3JlOiAwLFxuICAgICAgaW5zaWRlTWVyY3VyeUNvdW50LFxuICAgICAgcmVzb25hbmNlczogW10sXG4gICAgfTtcbiAgfVxuXG4gIC8vIE1hc3MgdW5pZm9ybWl0eSBiYXNlZCBvbiBkaXNwZXJzaW9uIG9mIGxvZzEwKG1hc3MpIFx1MjAxNCBjbGFzc2ljIFdlaXNzIGV0IGFsLiBcInBlYXMgaW4gYSBwb2RcIiBtZXRyaWNcbiAgY29uc3QgbG9nTWFzc2VzID0gc29ydGVkLm1hcCgocCkgPT4gTWF0aC5sb2cxMChNYXRoLm1heCgwLjA1LCBwLm1hc3NFYXJ0aCkpKTtcbiAgY29uc3QgbWVhbkxvZ00gPSBsb2dNYXNzZXMucmVkdWNlKChhLCBiKSA9PiBhICsgYiwgMCkgLyBsb2dNYXNzZXMubGVuZ3RoO1xuICBjb25zdCBzdGRMb2dNID0gTWF0aC5zcXJ0KFxuICAgIGxvZ01hc3Nlcy5yZWR1Y2UoKGFjYywgdikgPT4gYWNjICsgKHYgLSBtZWFuTG9nTSkgKiogMiwgMCkgLyBsb2dNYXNzZXMubGVuZ3RoXG4gICk7XG4gIC8vIHN0ZExvZ00gfiAwLjEgLT4gfjk1JSwgc3RkTG9nTSB+IDEuMyAoU29sYXIgU3lzdGVtKSAtPiB+MTglXG4gIGNvbnN0IG1hc3NVbmlmb3JtaXR5ID0gTWF0aC5yb3VuZChNYXRoLm1heCg4LCBNYXRoLm1pbig5OSwgMTAwIC0gc3RkTG9nTSAqIDY0KSkpO1xuXG4gIC8vIFNwYWNpbmcgcmVndWxhcml0eSBiYXNlZCBvbiBjb25zaXN0ZW5jeSBvZiBhZGphY2VudCBwZXJpb2QvZGlzdGFuY2UgcmF0aW9zXG4gIGNvbnN0IGxvZ0dhcHM6IG51bWJlcltdID0gW107XG4gIGNvbnN0IHJlc29uYW5jZXM6IHN0cmluZ1tdID0gW107XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgc29ydGVkLmxlbmd0aCAtIDE7IGkrKykge1xuICAgIGNvbnN0IGExID0gc29ydGVkW2ldLmRpc3RhbmNlQVU7XG4gICAgY29uc3QgYTIgPSBzb3J0ZWRbaSArIDFdLmRpc3RhbmNlQVU7XG4gICAgbG9nR2Fwcy5wdXNoKE1hdGgubG9nKE1hdGgubWF4KDEuMDUsIGEyIC8gTWF0aC5tYXgoMC4wMDUsIGExKSkpKTtcblxuICAgIGNvbnN0IHAxID0gc29ydGVkW2ldLnBlcmlvZERheXMgfHwgTWF0aC5wb3coYTEsIDEuNSkgKiAzNjUuMjU7XG4gICAgY29uc3QgcDIgPSBzb3J0ZWRbaSArIDFdLnBlcmlvZERheXMgfHwgTWF0aC5wb3coYTIsIDEuNSkgKiAzNjUuMjU7XG4gICAgY29uc3QgcmVzID0gZGV0ZWN0UmVzb25hbmNlKHAyIC8gTWF0aC5tYXgoMC4xLCBwMSkpO1xuICAgIGlmIChyZXMgJiYgIXJlc29uYW5jZXMuaW5jbHVkZXMocmVzKSkge1xuICAgICAgcmVzb25hbmNlcy5wdXNoKHJlcyk7XG4gICAgfVxuICB9XG5cbiAgbGV0IHNwYWNpbmdSZWd1bGFyaXR5ID0gODI7XG4gIGlmIChsb2dHYXBzLmxlbmd0aCA+PSAyKSB7XG4gICAgY29uc3QgbWVhbkdhcCA9IGxvZ0dhcHMucmVkdWNlKChhLCBiKSA9PiBhICsgYiwgMCkgLyBsb2dHYXBzLmxlbmd0aDtcbiAgICBjb25zdCBzdGRHYXAgPSBNYXRoLnNxcnQoXG4gICAgICBsb2dHYXBzLnJlZHVjZSgoYWNjLCB2KSA9PiBhY2MgKyAodiAtIG1lYW5HYXApICoqIDIsIDApIC8gbG9nR2Fwcy5sZW5ndGhcbiAgICApO1xuICAgIGNvbnN0IGN2ID0gc3RkR2FwIC8gTWF0aC5tYXgoMC4xLCBtZWFuR2FwKTtcbiAgICBzcGFjaW5nUmVndWxhcml0eSA9IE1hdGgucm91bmQoTWF0aC5tYXgoMjAsIE1hdGgubWluKDk4LCAxMDAgLSBjdiAqIDg1KSkpO1xuICB9IGVsc2UgaWYgKGxvZ0dhcHMubGVuZ3RoID09PSAxKSB7XG4gICAgc3BhY2luZ1JlZ3VsYXJpdHkgPSA3ODtcbiAgfVxuXG4gIGNvbnN0IGNvbXBhY3RuZXNzQm9udXMgPSAoaW5zaWRlTWVyY3VyeUNvdW50IC8gc29ydGVkLmxlbmd0aCkgKiAxODtcbiAgY29uc3QgZ2lhbnRQZW5hbHR5ID0gaGFzT3V0ZXJHaWFudCA/IC0xOCA6IDg7XG4gIGNvbnN0IHBlYXNJbkFQb2RTY29yZSA9IE1hdGgucm91bmQoXG4gICAgTWF0aC5tYXgoXG4gICAgICA1LFxuICAgICAgTWF0aC5taW4oXG4gICAgICAgIDk5LFxuICAgICAgICBtYXNzVW5pZm9ybWl0eSAqIDAuNDggKyBzcGFjaW5nUmVndWxhcml0eSAqIDAuNDIgKyBjb21wYWN0bmVzc0JvbnVzICsgZ2lhbnRQZW5hbHR5XG4gICAgICApXG4gICAgKVxuICApO1xuXG4gIHJldHVybiB7XG4gICAgbWFzc1VuaWZvcm1pdHksXG4gICAgc3BhY2luZ1JlZ3VsYXJpdHksXG4gICAgaGFzT3V0ZXJHaWFudCxcbiAgICBwZWFzSW5BUG9kU2NvcmUsXG4gICAgaW5zaWRlTWVyY3VyeUNvdW50LFxuICAgIHJlc29uYW5jZXMsXG4gIH07XG59XG5cbmZ1bmN0aW9uIG1ha2VTeXN0ZW0oXG4gIGJhc2U6IE9taXQ8U3RhclN5c3RlbURhdGEsICdtZXRyaWNzJz5cbik6IFN0YXJTeXN0ZW1EYXRhIHtcbiAgcmV0dXJuIHtcbiAgICAuLi5iYXNlLFxuICAgIG1ldHJpY3M6IGNvbXB1dGVNZXRyaWNzKGJhc2UucGxhbmV0cyksXG4gIH07XG59XG5cbmV4cG9ydCBjb25zdCBQUkFDVElDRV9TWVNURU06IFN0YXJTeXN0ZW1EYXRhID0gbWFrZVN5c3RlbSh7XG4gIGlkOiAnbm92YS00JyxcbiAgbmFtZTogJ05vdmEtNCAoUHJhY3RpY2UpJyxcbiAgc3RhclR5cGU6ICdLM1YgVHJhaW5pbmcgU3RhcicsXG4gIHN0YXJDb2xvcjogJyNmZmIzNjYnLFxuICBzdGFyTWFzc1NvbGFyOiAwLjc4LFxuICBkaXN0YW5jZUxpZ2h0WWVhcnM6IDQyLFxuICBhcmNoZXR5cGU6ICdwZWFzLWluLWEtcG9kJyxcbiAgYXJjaGV0eXBlTGFiZWw6ICdUcmFpbmluZyBQb2QnLFxuICB0YWdsaW5lOiAnQSBzbG93LCBjbGVhciBwcmFjdGljZSBzeXN0ZW0gdG8gbGVhcm4gb3JiaXRhbCBibHVlcHJpbnRzLicsXG4gIHN1bW1hcnk6XG4gICAgJ0ZvdXIgbmVhcmx5IGlkZW50aWNhbCBTdXBlci1FYXJ0aHMgb3JiaXQgbmVhdGx5IGluc2lkZSBNZXJjdXJ5XFwncyBvcmJpdC4gV2F0Y2ggaG93IGV2ZW5seSBzcGFjZWQgdGhleSBhcmUhJyxcbiAgZGlza01hc3NOb3RlOiAnTW9kZXJhdGUgZWFybHkgZGlzayB3aXRoIG5vIG91dGVyIGdhcyBnaWFudCB0byBzY2F0dGVyIHRoZSBpbm5lciB3b3JsZHMuJyxcbiAgaXNQcmFjdGljZTogdHJ1ZSxcbiAgcGxhbmV0czogW1xuICAgIHsgaWQ6ICduNGInLCBuYW1lOiAnTm92YS00IGInLCBkaXN0YW5jZUFVOiAwLjA2LCBtYXNzRWFydGg6IDIuOCwgcmFkaXVzRWFydGg6IDEuNDUsIHBlcmlvZERheXM6IDYuMSwgdHlwZTogJ3N1cGVyLWVhcnRoJywgcGhhc2U6IDAuNCwgZmFjdDogJ0Egd2FybSByb2NreSBTdXBlci1FYXJ0aFx1MjAxNGFsbW9zdCAzXHUwMEQ3IEVhcnRoXFwncyBtYXNzLicgfSxcbiAgICB7IGlkOiAnbjRjJywgbmFtZTogJ05vdmEtNCBjJywgZGlzdGFuY2VBVTogMC4xMSwgbWFzc0VhcnRoOiAzLjEsIHJhZGl1c0VhcnRoOiAxLjUyLCBwZXJpb2REYXlzOiAxNS4yLCB0eXBlOiAnc3VwZXItZWFydGgnLCBwaGFzZTogMi4xLCBmYWN0OiAnTmVhcmx5IGlkZW50aWNhbCBpbiBzaXplIHRvIGl0cyBpbm5lciBuZWlnaGJvciEnIH0sXG4gICAgeyBpZDogJ240ZCcsIG5hbWU6ICdOb3ZhLTQgZCcsIGRpc3RhbmNlQVU6IDAuMTksIG1hc3NFYXJ0aDogMy40LCByYWRpdXNFYXJ0aDogMS41OCwgcGVyaW9kRGF5czogMzQuNCwgdHlwZTogJ3N1cGVyLWVhcnRoJywgcGhhc2U6IDQuMCwgZmFjdDogJ1NwYWNlZCBpbiBhIHNtb290aCBnZW9tZXRyaWMgcGF0dGVybi4nIH0sXG4gICAgeyBpZDogJ240ZScsIG5hbWU6ICdOb3ZhLTQgZScsIGRpc3RhbmNlQVU6IDAuMzMsIG1hc3NFYXJ0aDogMy4yLCByYWRpdXNFYXJ0aDogMS41NCwgcGVyaW9kRGF5czogNzguNiwgdHlwZTogJ3N1cGVyLWVhcnRoJywgcGhhc2U6IDUuNSwgZmFjdDogJ1N0aWxsIGNsb3NlciB0byBpdHMgc3RhciB0aGFuIE1lcmN1cnkgaXMgdG8gb3VyIFN1biEnIH0sXG4gIF0sXG59KTtcblxuZXhwb3J0IGNvbnN0IFJFQUxfU1lTVEVNUzogU3RhclN5c3RlbURhdGFbXSA9IFtcbiAgbWFrZVN5c3RlbSh7XG4gICAgaWQ6ICdzb2xhci1zeXN0ZW0nLFxuICAgIG5hbWU6ICdTb2xhciBTeXN0ZW0nLFxuICAgIHN0YXJUeXBlOiAnRzJWIFllbGxvdyBEd2FyZicsXG4gICAgc3RhckNvbG9yOiAnI2ZmZDk3OCcsXG4gICAgc3Rhck1hc3NTb2xhcjogMS4wLFxuICAgIGRpc3RhbmNlTGlnaHRZZWFyczogMCxcbiAgICBhcmNoZXR5cGU6ICd3aWRlLWdpYW50LXNoaWVsZGVkJyxcbiAgICBhcmNoZXR5cGVMYWJlbDogJ1dpZGUgR2lhbnQtU2hpZWxkZWQnLFxuICAgIHRhZ2xpbmU6ICdPdXIgaG9tZSEgU21hbGwgcm9ja3kgaW5uZXIgd29ybGRzIHNoaWVsZGVkIGJ5IGh1Z2Ugb3V0ZXIgZ2FzIGdpYW50cy4nLFxuICAgIHN1bW1hcnk6XG4gICAgICAnVW5saWtlIG1vc3Qga25vd24gc3RhciBzeXN0ZW1zLCBub3RoaW5nIG9yYml0cyBpbnNpZGUgTWVyY3VyeVxcJ3MgdHJhY2sgKDAuMzkgQVUpLiBKdXBpdGVyXFwncyBtYXNzaXZlIGdyYXZpdHkgYWN0ZWQgbGlrZSBhIGNvc21pYyBkYW0sIHN0YXJ2aW5nIHRoZSBpbm5lciBzeXN0ZW0gb2YgZXh0cmEgcm9jayBhbmQga2VlcGluZyBFYXJ0aCBzbWFsbCBhbmQgc3RhYmxlLicsXG4gICAgZGlza01hc3NOb3RlOiAnUmljaCBvdXRlciBkaXNrIGZvcm1lZCBKdXBpdGVyIGVhcmx5LCBibG9ja2luZyBwZWJibGVzIGZyb20gZmxvb2RpbmcgaW53YXJkLicsXG4gICAgY29uY2VwdFRyaWdnZXI6ICdvdXRlcl9naWFudF9zaGllbGQnLFxuICAgIGlzU29sYXJSZWZlcmVuY2U6IHRydWUsXG4gICAgcGxhbmV0czogW1xuICAgICAgeyBpZDogJ3NvbC1tZScsIG5hbWU6ICdNZXJjdXJ5JywgZGlzdGFuY2VBVTogMC4zODcsIG1hc3NFYXJ0aDogMC4wNTUsIHJhZGl1c0VhcnRoOiAwLjM4LCBwZXJpb2REYXlzOiA4OCwgdHlwZTogJ3JvY2t5JywgcGhhc2U6IDAuMywgZmFjdDogJ091ciBpbm5lcm1vc3QgcGxhbmV0XHUyMDE0c2V0cyB0aGUgMC4zOSBBVSBiZW5jaG1hcmsgbGluZSEnIH0sXG4gICAgICB7IGlkOiAnc29sLXZlJywgbmFtZTogJ1ZlbnVzJywgZGlzdGFuY2VBVTogMC43MjMsIG1hc3NFYXJ0aDogMC44MTUsIHJhZGl1c0VhcnRoOiAwLjk1LCBwZXJpb2REYXlzOiAyMjUsIHR5cGU6ICdyb2NreScsIHBoYXNlOiAxLjgsIGZhY3Q6ICdFYXJ0aFxcJ3MgdHdpbiBpbiBzaXplLCB3cmFwcGVkIGluIHRoaWNrIGNsb3Vkcy4nIH0sXG4gICAgICB7IGlkOiAnc29sLWVhJywgbmFtZTogJ0VhcnRoJywgZGlzdGFuY2VBVTogMS4wLCBtYXNzRWFydGg6IDEuMCwgcmFkaXVzRWFydGg6IDEuMCwgcGVyaW9kRGF5czogMzY1LjI1LCB0eXBlOiAncm9ja3knLCBwaGFzZTogMy4xLCBmYWN0OiAnMS4wIEFVIGZyb20gdGhlIFN1blx1MjAxNG91ciBob21lIHdvcmxkIScgfSxcbiAgICAgIHsgaWQ6ICdzb2wtbWEnLCBuYW1lOiAnTWFycycsIGRpc3RhbmNlQVU6IDEuNTI0LCBtYXNzRWFydGg6IDAuMTA3LCByYWRpdXNFYXJ0aDogMC41MywgcGVyaW9kRGF5czogNjg3LCB0eXBlOiAncm9ja3knLCBwaGFzZTogNC43LCBmYWN0OiAnQSBzbWFsbCwgZHVzdHkgcmVkIHdvcmxkIGp1c3QgYmV5b25kIEVhcnRoLicgfSxcbiAgICAgIHsgaWQ6ICdzb2wtanUnLCBuYW1lOiAnSnVwaXRlcicsIGRpc3RhbmNlQVU6IDUuMjA0LCBtYXNzRWFydGg6IDMxNy44LCByYWRpdXNFYXJ0aDogMTEuMiwgcGVyaW9kRGF5czogNDMzMywgdHlwZTogJ2dhcy1naWFudCcsIHBoYXNlOiAwLjksIGZhY3Q6ICczMThcdTAwRDcgRWFydGhcXCdzIG1hc3MhIEl0cyBncmF2aXR5IHNoYXBlZCB0aGUgZW50aXJlIFNvbGFyIFN5c3RlbS4nIH0sXG4gICAgICB7IGlkOiAnc29sLXNhJywgbmFtZTogJ1NhdHVybicsIGRpc3RhbmNlQVU6IDkuNTgsIG1hc3NFYXJ0aDogOTUuMiwgcmFkaXVzRWFydGg6IDkuNDUsIHBlcmlvZERheXM6IDEwNzU5LCB0eXBlOiAnZ2FzLWdpYW50JywgcGhhc2U6IDIuNSwgZmFjdDogJ1JpbmdlZCBnYXMgZ2lhbnQgdGhhdCBoZWxwZWQga2VlcCBKdXBpdGVyIGZyb20gbWlncmF0aW5nIGlud2FyZC4nIH0sXG4gICAgICB7IGlkOiAnc29sLXVyJywgbmFtZTogJ1VyYW51cycsIGRpc3RhbmNlQVU6IDE5LjIsIG1hc3NFYXJ0aDogMTQuNSwgcmFkaXVzRWFydGg6IDQuMCwgcGVyaW9kRGF5czogMzA2ODcsIHR5cGU6ICdpY2UtZ2lhbnQnLCBwaGFzZTogNC4yLCBmYWN0OiAnVGlsdGVkIGljZSBnaWFudCBpbiB0aGUgY2hpbGx5IG91dGVyIHJlYWNoZXMuJyB9LFxuICAgICAgeyBpZDogJ3NvbC1uZScsIG5hbWU6ICdOZXB0dW5lJywgZGlzdGFuY2VBVTogMzAuMDUsIG1hc3NFYXJ0aDogMTcuMSwgcmFkaXVzRWFydGg6IDMuODgsIHBlcmlvZERheXM6IDYwMTkwLCB0eXBlOiAnaWNlLWdpYW50JywgcGhhc2U6IDUuNywgZmFjdDogJzMwXHUwMEQ3IGZhcnRoZXIgZnJvbSB0aGUgU3VuIHRoYW4gRWFydGghJyB9LFxuICAgIF0sXG4gIH0pLFxuXG4gIG1ha2VTeXN0ZW0oe1xuICAgIGlkOiAndHJhcHBpc3QtMScsXG4gICAgbmFtZTogJ1RSQVBQSVNULTEnLFxuICAgIHN0YXJUeXBlOiAnTThWIFVsdHJhLUNvb2wgRHdhcmYnLFxuICAgIHN0YXJDb2xvcjogJyNmZjZiNTcnLFxuICAgIHN0YXJNYXNzU29sYXI6IDAuMDksXG4gICAgZGlzdGFuY2VMaWdodFllYXJzOiA0MC43LFxuICAgIGFyY2hldHlwZTogJ3BlYXMtaW4tYS1wb2QnLFxuICAgIGFyY2hldHlwZUxhYmVsOiAnQ29tcGFjdCBQZWFzLWluLWEtUG9kJyxcbiAgICB0YWdsaW5lOiAnNyBFYXJ0aC1zaXplZCB3b3JsZHMgcGFja2VkIHRpZ2h0ZXIgdGhhbiBKdXBpdGVyXFwncyBtb29ucyEnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnQWxsIHNldmVuIHJvY2t5IHBsYW5ldHMgZml0IHdheSBpbnNpZGUgTWVyY3VyeVxcJ3Mgb3JiaXQhIFRoZXkgYXJlIGxvY2tlZCBpbiBhIG11c2ljYWwgb3JiaXRhbCByZXNvbmFuY2UgY2hhaW4sIGxpa2Ugc3luY2hyb25pemVkIGNsb2NrIGdlYXJzIGFyb3VuZCBhIHRpbnkgcmVkIHN0YXIuJyxcbiAgICBkaXNrTWFzc05vdGU6ICdDb21wYWN0LCBsb3ctbWFzcyBkaXNrIGFyb3VuZCBhbiB1bHRyYS1jb29sIGR3YXJmIHN0YXJcdTIwMTRubyBnYXMgZ2lhbnRzIGZvcm1lZC4nLFxuICAgIGNvbmNlcHRUcmlnZ2VyOiAncGVhc19pbl9hX3BvZCcsXG4gICAgcGxhbmV0czogW1xuICAgICAgeyBpZDogJ3QxYicsIG5hbWU6ICdUUkFQUElTVC0xIGInLCBkaXN0YW5jZUFVOiAwLjAxMTUsIG1hc3NFYXJ0aDogMS4zNywgcmFkaXVzRWFydGg6IDEuMTIsIHBlcmlvZERheXM6IDEuNTEsIHR5cGU6ICdyb2NreScsIHBoYXNlOiAwLjIsIGZhY3Q6ICdDb21wbGV0ZXMgYSBmdWxsIHllYXIgaW4ganVzdCAzNiBob3VycyEnIH0sXG4gICAgICB7IGlkOiAndDFjJywgbmFtZTogJ1RSQVBQSVNULTEgYycsIGRpc3RhbmNlQVU6IDAuMDE1OCwgbWFzc0VhcnRoOiAxLjMxLCByYWRpdXNFYXJ0aDogMS4xMCwgcGVyaW9kRGF5czogMi40MiwgdHlwZTogJ3JvY2t5JywgcGhhc2U6IDEuNCwgZmFjdDogJ0FsbW9zdCBpZGVudGljYWwgaW4gc2l6ZSB0byBwbGFuZXQgYi4nIH0sXG4gICAgICB7IGlkOiAndDFkJywgbmFtZTogJ1RSQVBQSVNULTEgZCcsIGRpc3RhbmNlQVU6IDAuMDIyMywgbWFzc0VhcnRoOiAwLjM5LCByYWRpdXNFYXJ0aDogMC43OSwgcGVyaW9kRGF5czogNC4wNSwgdHlwZTogJ3JvY2t5JywgcGhhc2U6IDIuNiwgZmFjdDogJ09uIHRoZSB3YXJtIGlubmVyIGVkZ2Ugb2YgdGhlIGhhYml0YWJsZSB6b25lLicgfSxcbiAgICAgIHsgaWQ6ICd0MWUnLCBuYW1lOiAnVFJBUFBJU1QtMSBlJywgZGlzdGFuY2VBVTogMC4wMjkzLCBtYXNzRWFydGg6IDAuNjksIHJhZGl1c0VhcnRoOiAwLjkyLCBwZXJpb2REYXlzOiA2LjEwLCB0eXBlOiAncm9ja3knLCBwaGFzZTogMy44LCBmYWN0OiAnQSBwcmltZSBjYW5kaWRhdGUgZm9yIGxpcXVpZCBzdXJmYWNlIHdhdGVyIScgfSxcbiAgICAgIHsgaWQ6ICd0MWYnLCBuYW1lOiAnVFJBUFBJU1QtMSBmJywgZGlzdGFuY2VBVTogMC4wMzg1LCBtYXNzRWFydGg6IDEuMDQsIHJhZGl1c0VhcnRoOiAxLjA0LCBwZXJpb2REYXlzOiA5LjIxLCB0eXBlOiAncm9ja3knLCBwaGFzZTogNC45LCBmYWN0OiAnSW4gYSAzOjIgcmVzb25hbmNlIHJoeXRobSB3aXRoIHBsYW5ldCBlLicgfSxcbiAgICAgIHsgaWQ6ICd0MWcnLCBuYW1lOiAnVFJBUFBJU1QtMSBnJywgZGlzdGFuY2VBVTogMC4wNDY4LCBtYXNzRWFydGg6IDEuMzIsIHJhZGl1c0VhcnRoOiAxLjEzLCBwZXJpb2REYXlzOiAxMi4zNSwgdHlwZTogJ3JvY2t5JywgcGhhc2U6IDAuOSwgZmFjdDogJ0xhcmdlc3Qgb2YgdGhlIHNldmVuIHNpc3RlciB3b3JsZHMuJyB9LFxuICAgICAgeyBpZDogJ3QxaCcsIG5hbWU6ICdUUkFQUElTVC0xIGgnLCBkaXN0YW5jZUFVOiAwLjA2MTksIG1hc3NFYXJ0aDogMC4zMywgcmFkaXVzRWFydGg6IDAuNzYsIHBlcmlvZERheXM6IDE4Ljc3LCB0eXBlOiAncm9ja3knLCBwaGFzZTogNS41LCBmYWN0OiAnU3RpbGwgNlx1MDBENyBjbG9zZXIgdG8gaXRzIHN0YXIgdGhhbiBNZXJjdXJ5IGlzIHRvIG91ciBTdW4hJyB9LFxuICAgIF0sXG4gIH0pLFxuXG4gIG1ha2VTeXN0ZW0oe1xuICAgIGlkOiAna2VwbGVyLTExJyxcbiAgICBuYW1lOiAnS2VwbGVyLTExJyxcbiAgICBzdGFyVHlwZTogJ0c2ViBTdW4tTGlrZSBTdGFyJyxcbiAgICBzdGFyQ29sb3I6ICcjZmZlMThjJyxcbiAgICBzdGFyTWFzc1NvbGFyOiAwLjk2LFxuICAgIGRpc3RhbmNlTGlnaHRZZWFyczogMjE1MCxcbiAgICBhcmNoZXR5cGU6ICdwZWFzLWluLWEtcG9kJyxcbiAgICBhcmNoZXR5cGVMYWJlbDogJ0NvbXBhY3QgUGVhcy1pbi1hLVBvZCcsXG4gICAgdGFnbGluZTogJzYgcHVmZnkgU3VwZXItRWFydGhzIGNyYW1tZWQgYXJvdW5kIGEgU3VuLWxpa2Ugc3RhciEnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnS2VwbGVyLTExIHByb3ZlZCB0aGF0IGV2ZW4gU3VuLWxpa2Ugc3RhcnMgY2FuIHBhY2sgZml2ZSBwbGFuZXRzIGluc2lkZSBNZXJjdXJ5XFwncyBvcmJpdCEgV2l0aG91dCBhbiBvdXRlciBKdXBpdGVyIGJsb2NraW5nIG1hdGVyaWFsLCBwZWJibGVzIGRyaWZ0ZWQgaW53YXJkIHRvIGJ1aWxkIGEgdGlnaHQgcm93IG9mIFN1cGVyLUVhcnRocy4nLFxuICAgIGRpc2tNYXNzTm90ZTogJ1N0ZWFkeSBpbndhcmQgcGViYmxlIGRyaWZ0IHdpdGggbm8gb3V0ZXIgZ2lhbnQgZGFtLicsXG4gICAgY29uY2VwdFRyaWdnZXI6ICdzdXBlcl9lYXJ0aCcsXG4gICAgcGxhbmV0czogW1xuICAgICAgeyBpZDogJ2sxMWInLCBuYW1lOiAnS2VwbGVyLTExIGInLCBkaXN0YW5jZUFVOiAwLjA5MSwgbWFzc0VhcnRoOiAxLjksIHJhZGl1c0VhcnRoOiAxLjgwLCBwZXJpb2REYXlzOiAxMC4zLCB0eXBlOiAnc3VwZXItZWFydGgnLCBwaGFzZTogMC41LCBmYWN0OiAnQSBwdWZmeSBsb3ctZGVuc2l0eSBTdXBlci1FYXJ0aC4nIH0sXG4gICAgICB7IGlkOiAnazExYycsIG5hbWU6ICdLZXBsZXItMTEgYycsIGRpc3RhbmNlQVU6IDAuMTA3LCBtYXNzRWFydGg6IDIuOSwgcmFkaXVzRWFydGg6IDIuODcsIHBlcmlvZERheXM6IDEzLjAsIHR5cGU6ICdzdWItbmVwdHVuZScsIHBoYXNlOiAyLjAsIGZhY3Q6ICdPcmJpdHMgYXN0b25pc2hpbmdseSBjbG9zZSB0byBwbGFuZXQgYiEnIH0sXG4gICAgICB7IGlkOiAnazExZCcsIG5hbWU6ICdLZXBsZXItMTEgZCcsIGRpc3RhbmNlQVU6IDAuMTU1LCBtYXNzRWFydGg6IDcuMywgcmFkaXVzRWFydGg6IDMuMTIsIHBlcmlvZERheXM6IDIyLjcsIHR5cGU6ICdzdWItbmVwdHVuZScsIHBoYXNlOiAzLjYsIGZhY3Q6ICdXcmFwcGVkIGluIGEgdGhpY2sgaHlkcm9nZW4taGVsaXVtIGVudmVsb3BlLicgfSxcbiAgICAgIHsgaWQ6ICdrMTFlJywgbmFtZTogJ0tlcGxlci0xMSBlJywgZGlzdGFuY2VBVTogMC4xOTUsIG1hc3NFYXJ0aDogOC4wLCByYWRpdXNFYXJ0aDogNC4xOSwgcGVyaW9kRGF5czogMzIuMCwgdHlwZTogJ3N1Yi1uZXB0dW5lJywgcGhhc2U6IDUuMSwgZmFjdDogJ0xvd2VyIGRlbnNpdHkgdGhhbiB3YXRlciEnIH0sXG4gICAgICB7IGlkOiAnazExZicsIG5hbWU6ICdLZXBsZXItMTEgZicsIGRpc3RhbmNlQVU6IDAuMjUwLCBtYXNzRWFydGg6IDIuMCwgcmFkaXVzRWFydGg6IDIuNDksIHBlcmlvZERheXM6IDQ2LjcsIHR5cGU6ICdzdWItbmVwdHVuZScsIHBoYXNlOiAxLjEsIGZhY3Q6ICdGaWZ0aCBwbGFuZXQgc3RpbGwgY29tZm9ydGFibHkgaW5zaWRlIE1lcmN1cnlcXCdzIG9yYml0LicgfSxcbiAgICAgIHsgaWQ6ICdrMTFnJywgbmFtZTogJ0tlcGxlci0xMSBnJywgZGlzdGFuY2VBVTogMC40NjYsIG1hc3NFYXJ0aDogNy41LCByYWRpdXNFYXJ0aDogMy4zMywgcGVyaW9kRGF5czogMTE4LjQsIHR5cGU6ICdzdWItbmVwdHVuZScsIHBoYXNlOiA0LjIsIGZhY3Q6ICdKdXN0IHBhc3QgTWVyY3VyeVxcJ3Mgb3JiaXQgZGlzdGFuY2UuJyB9LFxuICAgIF0sXG4gIH0pLFxuXG4gIG1ha2VTeXN0ZW0oe1xuICAgIGlkOiAnaGQtMTEwMDY3JyxcbiAgICBuYW1lOiAnSEQgMTEwMDY3JyxcbiAgICBzdGFyVHlwZTogJ0swViBPcmFuZ2UgRHdhcmYnLFxuICAgIHN0YXJDb2xvcjogJyNmZmMyN2EnLFxuICAgIHN0YXJNYXNzU29sYXI6IDAuODAsXG4gICAgZGlzdGFuY2VMaWdodFllYXJzOiAxMDUsXG4gICAgYXJjaGV0eXBlOiAncGVhcy1pbi1hLXBvZCcsXG4gICAgYXJjaGV0eXBlTGFiZWw6ICdQcmlzdGluZSBSZXNvbmFudCBQb2QnLFxuICAgIHRhZ2xpbmU6ICc2IG5lYXJseSBpZGVudGljYWwgU3ViLU5lcHR1bmVzIGluIGEgZmxhd2xlc3MgbWF0aGVtYXRpY2FsIHJoeXRobSEnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnRXZlcnkgc2luZ2xlIHBhaXIgb2YgcGxhbmV0cyBpbiBIRCAxMTAwNjcgaXMgbG9ja2VkIGluIGEgMzoyIG9yIDQ6MyBvcmJpdGFsIHJlc29uYW5jZS4gQXN0cm9ub21lcnMgY2FsbCBpdCBhIFwiZm9zc2lsXCIgc3lzdGVtIGJlY2F1c2Ugbm90aGluZ1x1MjAxNG5vdCBldmVuIGEgcm9ndWUgZ2lhbnRcdTIwMTRoYXMgZGlzdHVyYmVkIGl0IGluIGJpbGxpb25zIG9mIHllYXJzLicsXG4gICAgZGlza01hc3NOb3RlOiAnQ2FsbSwgdW5kaXN0dXJiZWQgcHJvdG9wbGFuZXRhcnkgZGlzayB0aGF0IGdlbnRseSBwYXJrZWQgcGxhbmV0cyBpbiByZXNvbmFuY2UuJyxcbiAgICBjb25jZXB0VHJpZ2dlcjogJ29yYml0YWxfcmVzb25hbmNlJyxcbiAgICBwbGFuZXRzOiBbXG4gICAgICB7IGlkOiAnaGQxYicsIG5hbWU6ICdIRCAxMTAwNjcgYicsIGRpc3RhbmNlQVU6IDAuMDc5LCBtYXNzRWFydGg6IDUuNywgcmFkaXVzRWFydGg6IDIuMjAsIHBlcmlvZERheXM6IDkuMTEsIHR5cGU6ICdzdWItbmVwdHVuZScsIHBoYXNlOiAwLjEsIGZhY3Q6ICczIG9yYml0cyBmb3IgZXZlcnkgMiBvcmJpdHMgb2YgcGxhbmV0IGMuJyB9LFxuICAgICAgeyBpZDogJ2hkMWMnLCBuYW1lOiAnSEQgMTEwMDY3IGMnLCBkaXN0YW5jZUFVOiAwLjEwNCwgbWFzc0VhcnRoOiA2LjMsIHJhZGl1c0VhcnRoOiAyLjM5LCBwZXJpb2REYXlzOiAxMy42NywgdHlwZTogJ3N1Yi1uZXB0dW5lJywgcGhhc2U6IDEuMiwgZmFjdDogJ0xvY2tlZCBpbiBhIDM6MiBiZWF0IHdpdGggYm90aCBuZWlnaGJvcnMhJyB9LFxuICAgICAgeyBpZDogJ2hkMWQnLCBuYW1lOiAnSEQgMTEwMDY3IGQnLCBkaXN0YW5jZUFVOiAwLjEzNiwgbWFzc0VhcnRoOiA4LjUsIHJhZGl1c0VhcnRoOiAyLjg1LCBwZXJpb2REYXlzOiAyMC41MiwgdHlwZTogJ3N1Yi1uZXB0dW5lJywgcGhhc2U6IDIuNCwgZmFjdDogJ1NsaWdodGx5IGxhcmdlciBTdWItTmVwdHVuZS4nIH0sXG4gICAgICB7IGlkOiAnaGQxZScsIG5hbWU6ICdIRCAxMTAwNjcgZScsIGRpc3RhbmNlQVU6IDAuMTc4LCBtYXNzRWFydGg6IDMuOSwgcmFkaXVzRWFydGg6IDEuOTQsIHBlcmlvZERheXM6IDMwLjc5LCB0eXBlOiAnc3ViLW5lcHR1bmUnLCBwaGFzZTogMy41LCBmYWN0OiAnQ29udGludWVzIHRoZSAzOjIgcmVzb25hbmNlIGNoYWluLicgfSxcbiAgICAgIHsgaWQ6ICdoZDFmJywgbmFtZTogJ0hEIDExMDA2NyBmJywgZGlzdGFuY2VBVTogMC4yMTYsIG1hc3NFYXJ0aDogNS4wLCByYWRpdXNFYXJ0aDogMi42MCwgcGVyaW9kRGF5czogNDEuMDYsIHR5cGU6ICdzdWItbmVwdHVuZScsIHBoYXNlOiA0LjcsIGZhY3Q6ICdTd2l0Y2hlcyBzbW9vdGhseSB0byBhIDQ6MyByaHl0aG0hJyB9LFxuICAgICAgeyBpZDogJ2hkMWcnLCBuYW1lOiAnSEQgMTEwMDY3IGcnLCBkaXN0YW5jZUFVOiAwLjI2MiwgbWFzc0VhcnRoOiA4LjQsIHJhZGl1c0VhcnRoOiAyLjYxLCBwZXJpb2REYXlzOiA1NC43NywgdHlwZTogJ3N1Yi1uZXB0dW5lJywgcGhhc2U6IDUuOCwgZmFjdDogJ0NvbXBsZXRlcyB0aGUgNi1wbGFuZXQgY29zbWljIHN5bXBob255LicgfSxcbiAgICBdLFxuICB9KSxcblxuICBtYWtlU3lzdGVtKHtcbiAgICBpZDogJ3RvaS0xNzgnLFxuICAgIG5hbWU6ICdUT0ktMTc4JyxcbiAgICBzdGFyVHlwZTogJ0s3ViBPcmFuZ2UgRHdhcmYnLFxuICAgIHN0YXJDb2xvcjogJyNmZmE5NjQnLFxuICAgIHN0YXJNYXNzU29sYXI6IDAuNjUsXG4gICAgZGlzdGFuY2VMaWdodFllYXJzOiAyMDUsXG4gICAgYXJjaGV0eXBlOiAncGVhcy1pbi1hLXBvZCcsXG4gICAgYXJjaGV0eXBlTGFiZWw6ICdSZXNvbmFudCBQZWFzLWluLWEtUG9kJyxcbiAgICB0YWdsaW5lOiAnQSAyOjQ6Njo5OjEyIG9yYml0YWwgZGFuY2Ugd2l0aCBzdXJwcmlzaW5nIGRlbnNpdHkgc3dpbmdzIScsXG4gICAgc3VtbWFyeTpcbiAgICAgICdGaXZlIG91dGVyIHBsYW5ldHMgb2YgVE9JLTE3OCBtYXJjaCBpbiBhIHN0cmljdCByZXNvbmFuY2UgY2hhaW4gaW5zaWRlIDAuMTMgQVUuIEV2ZW4gdGhvdWdoIHRoZWlyIHNpemVzIGFuZCBzcGFjaW5nIGxvb2sgb3JkZXJseSwgZGVuc2Ugcm9ja3kgd29ybGRzIHNpdCByaWdodCBuZXh0IHRvIGZsdWZmeSBnYXMtcmljaCBvbmVzIScsXG4gICAgZGlza01hc3NOb3RlOiAnQ29tcGFjdCBpbm5lciBkaXNrIHdpdGggcmFwaWQgbWlncmF0aW9uIGludG8gcmVzb25hbnQgbG9ja3MuJyxcbiAgICBwbGFuZXRzOiBbXG4gICAgICB7IGlkOiAndDE3OGInLCBuYW1lOiAnVE9JLTE3OCBiJywgZGlzdGFuY2VBVTogMC4wMjYsIG1hc3NFYXJ0aDogMS41LCByYWRpdXNFYXJ0aDogMS4xNSwgcGVyaW9kRGF5czogMS45MSwgdHlwZTogJ3JvY2t5JywgcGhhc2U6IDAuNiwgZmFjdDogJ0Egc2NvcmNoaW5nIGRlbnNlIHJvY2t5IHdvcmxkLicgfSxcbiAgICAgIHsgaWQ6ICd0MTc4YycsIG5hbWU6ICdUT0ktMTc4IGMnLCBkaXN0YW5jZUFVOiAwLjAzNywgbWFzc0VhcnRoOiA0LjgsIHJhZGl1c0VhcnRoOiAxLjY3LCBwZXJpb2REYXlzOiAzLjI0LCB0eXBlOiAnc3VwZXItZWFydGgnLCBwaGFzZTogMS45LCBmYWN0OiAnQmVnaW5zIHRoZSA1LXBsYW5ldCByZXNvbmFuY2UgY2hhaW4uJyB9LFxuICAgICAgeyBpZDogJ3QxNzhkJywgbmFtZTogJ1RPSS0xNzggZCcsIGRpc3RhbmNlQVU6IDAuMDU5LCBtYXNzRWFydGg6IDMuMCwgcmFkaXVzRWFydGg6IDIuNTcsIHBlcmlvZERheXM6IDYuNTYsIHR5cGU6ICdzdWItbmVwdHVuZScsIHBoYXNlOiAzLjIsIGZhY3Q6ICdWZXJ5IGZsdWZmeSBkZXNwaXRlIGJlaW5nIG5lYXIgZGVuc2UgYyEnIH0sXG4gICAgICB7IGlkOiAndDE3OGUnLCBuYW1lOiAnVE9JLTE3OCBlJywgZGlzdGFuY2VBVTogMC4wNzgsIG1hc3NFYXJ0aDogMy45LCByYWRpdXNFYXJ0aDogMi4yMSwgcGVyaW9kRGF5czogOS45NiwgdHlwZTogJ3N1Yi1uZXB0dW5lJywgcGhhc2U6IDQuNCwgZmFjdDogJzM6MiByZXNvbmFuY2Ugd2l0aCBwbGFuZXQgZC4nIH0sXG4gICAgICB7IGlkOiAndDE3OGYnLCBuYW1lOiAnVE9JLTE3OCBmJywgZGlzdGFuY2VBVTogMC4xMDQsIG1hc3NFYXJ0aDogNy43LCByYWRpdXNFYXJ0aDogMi4yOSwgcGVyaW9kRGF5czogMTUuMjMsIHR5cGU6ICdzdXBlci1lYXJ0aCcsIHBoYXNlOiA1LjUsIGZhY3Q6ICdTdXJwcmlzaW5nbHkgZGVuc2Ugcm9ja3kgZ2lhbnQhJyB9LFxuICAgICAgeyBpZDogJ3QxNzhnJywgbmFtZTogJ1RPSS0xNzggZycsIGRpc3RhbmNlQVU6IDAuMTI3LCBtYXNzRWFydGg6IDMuOSwgcmFkaXVzRWFydGg6IDIuODcsIHBlcmlvZERheXM6IDIwLjcxLCB0eXBlOiAnc3ViLW5lcHR1bmUnLCBwaGFzZTogMC4zLCBmYWN0OiAnUHVmZnkgU3ViLU5lcHR1bmUgb24gdGhlIG91dGVyIGVkZ2Ugb2YgdGhlIHBvZC4nIH0sXG4gICAgXSxcbiAgfSksXG5cbiAgbWFrZVN5c3RlbSh7XG4gICAgaWQ6ICdrZXBsZXItOTAnLFxuICAgIG5hbWU6ICdLZXBsZXItOTAnLFxuICAgIHN0YXJUeXBlOiAnRzBWIFllbGxvdy1XaGl0ZSBTdGFyJyxcbiAgICBzdGFyQ29sb3I6ICcjZmZmMGIzJyxcbiAgICBzdGFyTWFzc1NvbGFyOiAxLjIsXG4gICAgZGlzdGFuY2VMaWdodFllYXJzOiAyODQwLFxuICAgIGFyY2hldHlwZTogJ2h5YnJpZC1naWFudCcsXG4gICAgYXJjaGV0eXBlTGFiZWw6ICdDb21wYWN0IEh5YnJpZCAoOCBXb3JsZHMpJyxcbiAgICB0YWdsaW5lOiAnQSBtaW5pIFNvbGFyIFN5c3RlbSB3aXRoIDggcGxhbmV0cyBjcmFtbWVkIGluc2lkZSBFYXJ0aFxcJ3Mgb3JiaXQhJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0tlcGxlci05MCB0aWVzIG91ciBTb2xhciBTeXN0ZW0gZm9yIDggcGxhbmV0c1x1MjAxNHNtYWxsIHJvY2t5IHdvcmxkcyBpbnNpZGUgYW5kIHR3byBnYXMgZ2lhbnRzIG91dHNpZGVcdTIwMTR5ZXQgQUxMIEVJR0hUIGZpdCBpbnNpZGUgMS4wMSBBVSEgSXRzIG91dGVyIGdpYW50cyBtaWdyYXRlZCBtdWNoIGNsb3NlciB0aGFuIEp1cGl0ZXIuJyxcbiAgICBkaXNrTWFzc05vdGU6ICdIaWdoLW1hc3MgZGlzayBidWlsdCBib3RoIGlubmVyIFN1cGVyLUVhcnRocyBhbmQgY2xvc2UtaW4gR2FzIEdpYW50cy4nLFxuICAgIGNvbmNlcHRUcmlnZ2VyOiAnZGlza19tYXNzJyxcbiAgICBwbGFuZXRzOiBbXG4gICAgICB7IGlkOiAnazkwYicsIG5hbWU6ICdLZXBsZXItOTAgYicsIGRpc3RhbmNlQVU6IDAuMDc0LCBtYXNzRWFydGg6IDIuNCwgcmFkaXVzRWFydGg6IDEuMzEsIHBlcmlvZERheXM6IDcuMDEsIHR5cGU6ICdzdXBlci1lYXJ0aCcsIHBoYXNlOiAwLjIsIGZhY3Q6ICdIb3Qgcm9ja3kgU3VwZXItRWFydGguJyB9LFxuICAgICAgeyBpZDogJ2s5MGMnLCBuYW1lOiAnS2VwbGVyLTkwIGMnLCBkaXN0YW5jZUFVOiAwLjA4OSwgbWFzc0VhcnRoOiAyLjAsIHJhZGl1c0VhcnRoOiAxLjE5LCBwZXJpb2REYXlzOiA4LjcyLCB0eXBlOiAnc3VwZXItZWFydGgnLCBwaGFzZTogMS41LCBmYWN0OiAnVGlnaHRseSBwYWlyZWQgd2l0aCBwbGFuZXQgYi4nIH0sXG4gICAgICB7IGlkOiAnazkwaScsIG5hbWU6ICdLZXBsZXItOTAgaScsIGRpc3RhbmNlQVU6IDAuMTIzLCBtYXNzRWFydGg6IDIuNSwgcmFkaXVzRWFydGg6IDEuMzIsIHBlcmlvZERheXM6IDE0LjQ1LCB0eXBlOiAnc3VwZXItZWFydGgnLCBwaGFzZTogMi43LCBmYWN0OiAnRGlzY292ZXJlZCB1c2luZyBtYWNoaW5lIGxlYXJuaW5nIScgfSxcbiAgICAgIHsgaWQ6ICdrOTBkJywgbmFtZTogJ0tlcGxlci05MCBkJywgZGlzdGFuY2VBVTogMC4zMjAsIG1hc3NFYXJ0aDogOC44LCByYWRpdXNFYXJ0aDogMi44OCwgcGVyaW9kRGF5czogNTkuNzQsIHR5cGU6ICdzdWItbmVwdHVuZScsIHBoYXNlOiAzLjksIGZhY3Q6ICdNYXJrcyB0aGUgc2hpZnQgdG8gbGFyZ2VyIFN1Yi1OZXB0dW5lcy4nIH0sXG4gICAgICB7IGlkOiAnazkwZScsIG5hbWU6ICdLZXBsZXItOTAgZScsIGRpc3RhbmNlQVU6IDAuNDIwLCBtYXNzRWFydGg6IDcuNSwgcmFkaXVzRWFydGg6IDIuNjYsIHBlcmlvZERheXM6IDkxLjk0LCB0eXBlOiAnc3ViLW5lcHR1bmUnLCBwaGFzZTogNS4wLCBmYWN0OiAnT3JiaXRzIHJpZ2h0IGFyb3VuZCBNZXJjdXJ5XFwncyBkaXN0YW5jZS4nIH0sXG4gICAgICB7IGlkOiAnazkwZicsIG5hbWU6ICdLZXBsZXItOTAgZicsIGRpc3RhbmNlQVU6IDAuNDgwLCBtYXNzRWFydGg6IDguNSwgcmFkaXVzRWFydGg6IDIuODgsIHBlcmlvZERheXM6IDEyNC45LCB0eXBlOiAnc3ViLW5lcHR1bmUnLCBwaGFzZTogMC45LCBmYWN0OiAnVGhpcmQgU3ViLU5lcHR1bmUgaW4gdGhlIG1pZGRsZSB6b25lLicgfSxcbiAgICAgIHsgaWQ6ICdrOTBnJywgbmFtZTogJ0tlcGxlci05MCBnJywgZGlzdGFuY2VBVTogMC43MTAsIG1hc3NFYXJ0aDogMTUuMCwgcmFkaXVzRWFydGg6IDguMSwgcGVyaW9kRGF5czogMjEwLjYsIHR5cGU6ICdnYXMtZ2lhbnQnLCBwaGFzZTogMi4xLCBmYWN0OiAnU3VwZXItcHVmZnkgZ2FzIGdpYW50IG5lYXIgVmVudXNcXCdzIGRpc3RhbmNlIScgfSxcbiAgICAgIHsgaWQ6ICdrOTBoJywgbmFtZTogJ0tlcGxlci05MCBoJywgZGlzdGFuY2VBVTogMS4wMTAsIG1hc3NFYXJ0aDogMjAzLjAsIHJhZGl1c0VhcnRoOiAxMS4zLCBwZXJpb2REYXlzOiAzMzEuNiwgdHlwZTogJ2dhcy1naWFudCcsIHBoYXNlOiA0LjUsIGZhY3Q6ICdBIEp1cGl0ZXItc2l6ZWQgZ2lhbnQgc2l0dGluZyByaWdodCBhdCBFYXJ0aFxcJ3MgMSBBVSB0cmFjayEnIH0sXG4gICAgXSxcbiAgfSksXG5cbiAgbWFrZVN5c3RlbSh7XG4gICAgaWQ6ICdrZXBsZXItMjAnLFxuICAgIG5hbWU6ICdLZXBsZXItMjAnLFxuICAgIHN0YXJUeXBlOiAnRzhWIFllbGxvdyBEd2FyZicsXG4gICAgc3RhckNvbG9yOiAnI2ZmZDg3YScsXG4gICAgc3Rhck1hc3NTb2xhcjogMC45MSxcbiAgICBkaXN0YW5jZUxpZ2h0WWVhcnM6IDkyOSxcbiAgICBhcmNoZXR5cGU6ICdwZWFzLWluLWEtcG9kJyxcbiAgICBhcmNoZXR5cGVMYWJlbDogJ0FsdGVybmF0aW5nIENvbXBhY3QnLFxuICAgIHRhZ2xpbmU6ICc2IHdvcmxkcyBhbHRlcm5hdGluZyBzbWFsbCByb2NreSBwbGFuZXRzIGFuZCBwdWZmeSBTdWItTmVwdHVuZXMhJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0V2ZXJ5IHBsYW5ldCBpbiBLZXBsZXItMjAgZml0cyBpbnNpZGUgTWVyY3VyeVxcJ3Mgb3JiaXQsIGJ1dCBpbnN0ZWFkIG9mIHNtYWxsLWluc2lkZS9iaWctb3V0c2lkZSBsaWtlIG91ciBTb2xhciBTeXN0ZW0sIGl0IGFsdGVybmF0ZXMgcm9ja3kgd29ybGRzIGFuZCBtaW5pLU5lcHR1bmVzIGxpa2UgYmVhZHMgb24gYSBicmFjZWxldC4nLFxuICAgIGRpc2tNYXNzTm90ZTogJ0NvbXBhY3QgaW5uZXIgZGlzayB3aXRoIG1peGVkIGNvcmUgc2l6ZXMgYW5kIG5vIG91dGVyIGdpYW50LicsXG4gICAgcGxhbmV0czogW1xuICAgICAgeyBpZDogJ2syMGInLCBuYW1lOiAnS2VwbGVyLTIwIGInLCBkaXN0YW5jZUFVOiAwLjA0NSwgbWFzc0VhcnRoOiA5LjcsIHJhZGl1c0VhcnRoOiAxLjg3LCBwZXJpb2REYXlzOiAzLjcwLCB0eXBlOiAnc3VwZXItZWFydGgnLCBwaGFzZTogMC40LCBmYWN0OiAnSGVhdnkgcm9ja3kgU3VwZXItRWFydGggY2xvc2UgdG8gaXRzIHN0YXIuJyB9LFxuICAgICAgeyBpZDogJ2syMGUnLCBuYW1lOiAnS2VwbGVyLTIwIGUnLCBkaXN0YW5jZUFVOiAwLjA2MywgbWFzc0VhcnRoOiAwLjY1LCByYWRpdXNFYXJ0aDogMC44NywgcGVyaW9kRGF5czogNi4xMCwgdHlwZTogJ3JvY2t5JywgcGhhc2U6IDEuOCwgZmFjdDogJ1NtYWxsZXIgdGhhbiBFYXJ0aFx1MjAxNHNhbmR3aWNoZWQgYmV0d2VlbiBiaWdnZXIgd29ybGRzIScgfSxcbiAgICAgIHsgaWQ6ICdrMjBjJywgbmFtZTogJ0tlcGxlci0yMCBjJywgZGlzdGFuY2VBVTogMC4wOTMsIG1hc3NFYXJ0aDogMTIuOCwgcmFkaXVzRWFydGg6IDMuMDUsIHBlcmlvZERheXM6IDEwLjg1LCB0eXBlOiAnc3ViLW5lcHR1bmUnLCBwaGFzZTogMy4wLCBmYWN0OiAnUHVmZnkgU3ViLU5lcHR1bmUuJyB9LFxuICAgICAgeyBpZDogJ2syMGYnLCBuYW1lOiAnS2VwbGVyLTIwIGYnLCBkaXN0YW5jZUFVOiAwLjEzNywgbWFzc0VhcnRoOiAxLjEsIHJhZGl1c0VhcnRoOiAxLjAwLCBwZXJpb2REYXlzOiAxOS41OCwgdHlwZTogJ3JvY2t5JywgcGhhc2U6IDQuMywgZmFjdDogJ0VhcnRoLXNpemVkIHJvY2t5IHdvcmxkIScgfSxcbiAgICAgIHsgaWQ6ICdrMjBnJywgbmFtZTogJ0tlcGxlci0yMCBnJywgZGlzdGFuY2VBVTogMC4yMDUsIG1hc3NFYXJ0aDogMjAuMCwgcmFkaXVzRWFydGg6IDMuNSwgcGVyaW9kRGF5czogMzQuOTQsIHR5cGU6ICdzdWItbmVwdHVuZScsIHBoYXNlOiA1LjUsIGZhY3Q6ICdIZWF2eSBub24tdHJhbnNpdGluZyBTdWItTmVwdHVuZS4nIH0sXG4gICAgICB7IGlkOiAnazIwZCcsIG5hbWU6ICdLZXBsZXItMjAgZCcsIGRpc3RhbmNlQVU6IDAuMzQ1LCBtYXNzRWFydGg6IDEwLjEsIHJhZGl1c0VhcnRoOiAyLjc0LCBwZXJpb2REYXlzOiA3Ny42MSwgdHlwZTogJ3N1Yi1uZXB0dW5lJywgcGhhc2U6IDEuMCwgZmFjdDogJ091dGVyIFN1Yi1OZXB0dW5lIGp1c3QgaW5zaWRlIE1lcmN1cnlcXCdzIG9yYml0LicgfSxcbiAgICBdLFxuICB9KSxcblxuICBtYWtlU3lzdGVtKHtcbiAgICBpZDogJzU1LWNhbmNyaScsXG4gICAgbmFtZTogJzU1IENhbmNyaScsXG4gICAgc3RhclR5cGU6ICdHOFYgWWVsbG93IER3YXJmJyxcbiAgICBzdGFyQ29sb3I6ICcjZmZkNDcwJyxcbiAgICBzdGFyTWFzc1NvbGFyOiAwLjkxLFxuICAgIGRpc3RhbmNlTGlnaHRZZWFyczogNDEsXG4gICAgYXJjaGV0eXBlOiAnaHlicmlkLWdpYW50JyxcbiAgICBhcmNoZXR5cGVMYWJlbDogJ0dpYW50LURvbWluYXRlZCcsXG4gICAgdGFnbGluZTogJ0EgbGF2YSBTdXBlci1FYXJ0aCBwbHVzIDQgZ2FzIGdpYW50c1x1MjAxNGluY2x1ZGluZyBhIEp1cGl0ZXIgdHdpbiEnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnNTUgQ2FuY3JpIGhhcyBodWdlIG1hc3MgY29udHJhc3RzOiBmcm9tIGJsYXppbmcgbGF2YS1jb3ZlcmVkIDU1IENhbmNyaSBlIGF0IDAuMDE1IEFVIGFsbCB0aGUgd2F5IG91dCB0byA1NSBDYW5jcmkgZCwgYSBnaWFudCAzLjhcdTAwRDcgaGVhdmllciB0aGFuIEp1cGl0ZXIgYXQgNS45NSBBVSEnLFxuICAgIGRpc2tNYXNzTm90ZTogJ01hc3NpdmUsIG1ldGFsLXJpY2ggZWFybHkgZGlzayBzcGF3bmVkIG11bHRpcGxlIGdhcyBnaWFudHMuJyxcbiAgICBwbGFuZXRzOiBbXG4gICAgICB7IGlkOiAnNTVlJywgbmFtZTogJzU1IENhbmNyaSBlJywgZGlzdGFuY2VBVTogMC4wMTU0LCBtYXNzRWFydGg6IDguMCwgcmFkaXVzRWFydGg6IDEuODgsIHBlcmlvZERheXM6IDAuNzQsIHR5cGU6ICdzdXBlci1lYXJ0aCcsIHBoYXNlOiAwLjIsIGZhY3Q6ICdBIG1vbHRlbiBsYXZhIFN1cGVyLUVhcnRoIHdpdGggYW4gMTgtaG91ciB5ZWFyIScgfSxcbiAgICAgIHsgaWQ6ICc1NWInLCBuYW1lOiAnNTUgQ2FuY3JpIGInLCBkaXN0YW5jZUFVOiAwLjExNSwgbWFzc0VhcnRoOiAyNjQsIHJhZGl1c0VhcnRoOiAxMS4wLCBwZXJpb2REYXlzOiAxNC42NSwgdHlwZTogJ2dhcy1naWFudCcsIHBoYXNlOiAxLjcsIGZhY3Q6ICdBIFwiV2FybSBKdXBpdGVyXCIgb3JiaXRpbmcgd2VsbCBpbnNpZGUgTWVyY3VyeVxcJ3MgdHJhY2suJyB9LFxuICAgICAgeyBpZDogJzU1YycsIG5hbWU6ICc1NSBDYW5jcmkgYycsIGRpc3RhbmNlQVU6IDAuMjQxLCBtYXNzRWFydGg6IDU0LCByYWRpdXNFYXJ0aDogNi41LCBwZXJpb2REYXlzOiA0NC4zNCwgdHlwZTogJ2dhcy1naWFudCcsIHBoYXNlOiAzLjMsIGZhY3Q6ICdIYWxmIFNhdHVyblxcJ3MgbWFzcywgb3JiaXRpbmcgaW4gYSAzOjEgYmVhdCB3aXRoIGIuJyB9LFxuICAgICAgeyBpZDogJzU1ZicsIG5hbWU6ICc1NSBDYW5jcmkgZicsIGRpc3RhbmNlQVU6IDAuNzg1LCBtYXNzRWFydGg6IDQ3LCByYWRpdXNFYXJ0aDogNi4yLCBwZXJpb2REYXlzOiAyNjAuMCwgdHlwZTogJ2dhcy1naWFudCcsIHBoYXNlOiA0LjgsIGZhY3Q6ICdBIHdhcm0gU2F0dXJuLWNsYXNzIGdpYW50IGluIHRoZSBoYWJpdGFibGUgem9uZS4nIH0sXG4gICAgICB7IGlkOiAnNTVkJywgbmFtZTogJzU1IENhbmNyaSBkJywgZGlzdGFuY2VBVTogNS45NSwgbWFzc0VhcnRoOiAxMjEwLCByYWRpdXNFYXJ0aDogMTIuMiwgcGVyaW9kRGF5czogNTU3NCwgdHlwZTogJ2dhcy1naWFudCcsIHBoYXNlOiAwLjksIGZhY3Q6ICdBIG1hc3NpdmUgb3V0ZXIgU3VwZXItSnVwaXRlciBuZWFyIEp1cGl0ZXJcXCdzIGRpc3RhbmNlIScgfSxcbiAgICBdLFxuICB9KSxcblxuICBtYWtlU3lzdGVtKHtcbiAgICBpZDogJ2hyLTg3OTknLFxuICAgIG5hbWU6ICdIUiA4Nzk5JyxcbiAgICBzdGFyVHlwZTogJ0E1ViBZb3VuZyBXaGl0ZSBTdGFyJyxcbiAgICBzdGFyQ29sb3I6ICcjY2NlNmZmJyxcbiAgICBzdGFyTWFzc1NvbGFyOiAxLjQ3LFxuICAgIGRpc3RhbmNlTGlnaHRZZWFyczogMTMzLFxuICAgIGFyY2hldHlwZTogJ3dpZGUtZ2lhbnQtc2hpZWxkZWQnLFxuICAgIGFyY2hldHlwZUxhYmVsOiAnV2lkZSBHaWFudCBDaGFpbicsXG4gICAgdGFnbGluZTogJzQgY29sb3NzYWwgU3VwZXItSnVwaXRlcnMgcGhvdG9ncmFwaGVkIGRpcmVjdGx5IGF0IGh1Z2UgZGlzdGFuY2VzIScsXG4gICAgc3VtbWFyeTpcbiAgICAgICdIUiA4Nzk5IGlzIGxpa2UgYSBnaWFudC1zY2FsZSB2ZXJzaW9uIG9mIFwicGVhcyBpbiBhIHBvZFwiOiBmb3VyIGVub3Jtb3VzIGdhcyBnaWFudHMgKDVcdTIwMTMxMFx1MDBENyBKdXBpdGVyXFwncyBtYXNzKSBzcGFjZWQgY2xlYW5seSBiZXR3ZWVuIDE2IEFVIGFuZCA2OCBBVVx1MjAxNGZhciBiZXlvbmQgSnVwaXRlclxcJ3Mgb3JiaXQhJyxcbiAgICBkaXNrTWFzc05vdGU6ICdFbm9ybW91cywgeW91bmcgcHJvdG9wbGFuZXRhcnkgZGlzayBmb3JtZWQgaHVnZSBvdXRlciBnaWFudHMgcmFwaWRseS4nLFxuICAgIHBsYW5ldHM6IFtcbiAgICAgIHsgaWQ6ICdoci1lJywgbmFtZTogJ0hSIDg3OTkgZScsIGRpc3RhbmNlQVU6IDE2LjQsIG1hc3NFYXJ0aDogMjM1MCwgcmFkaXVzRWFydGg6IDEzLjAsIHBlcmlvZERheXM6IDE4MDAwLCB0eXBlOiAnZ2FzLWdpYW50JywgcGhhc2U6IDAuNSwgZmFjdDogJzdcdTAwRDcgSnVwaXRlclxcJ3MgbWFzc1x1MjAxNHN0aWxsIGdsb3dpbmcgaG90IGZyb20gYmlydGghJyB9LFxuICAgICAgeyBpZDogJ2hyLWQnLCBuYW1lOiAnSFIgODc5OSBkJywgZGlzdGFuY2VBVTogMjcuMCwgbWFzc0VhcnRoOiAyODYwLCByYWRpdXNFYXJ0aDogMTMuNCwgcGVyaW9kRGF5czogMzY1MDAsIHR5cGU6ICdnYXMtZ2lhbnQnLCBwaGFzZTogMi4xLCBmYWN0OiAnUm91Z2hseSAyOjEgb3JiaXRhbCByaHl0aG0gd2l0aCBwbGFuZXQgZS4nIH0sXG4gICAgICB7IGlkOiAnaHItYycsIG5hbWU6ICdIUiA4Nzk5IGMnLCBkaXN0YW5jZUFVOiA0Mi45LCBtYXNzRWFydGg6IDI0ODAsIHJhZGl1c0VhcnRoOiAxMy4yLCBwZXJpb2REYXlzOiA2OTAwMCwgdHlwZTogJ2dhcy1naWFudCcsIHBoYXNlOiAzLjksIGZhY3Q6ICdXYXRlciB2YXBvciBkZXRlY3RlZCBpbiBpdHMgZ2lhbnQgYXRtb3NwaGVyZS4nIH0sXG4gICAgICB7IGlkOiAnaHItYicsIG5hbWU6ICdIUiA4Nzk5IGInLCBkaXN0YW5jZUFVOiA2OC4wLCBtYXNzRWFydGg6IDE4NDAsIHJhZGl1c0VhcnRoOiAxMi42LCBwZXJpb2REYXlzOiAxNjgwMDAsIHR5cGU6ICdnYXMtZ2lhbnQnLCBwaGFzZTogNS40LCBmYWN0OiAnT3ZlciB0d2ljZSBhcyBmYXIgZnJvbSBpdHMgc3RhciBhcyBOZXB0dW5lIScgfSxcbiAgICBdLFxuICB9KSxcblxuICBtYWtlU3lzdGVtKHtcbiAgICBpZDogJ2dsaWVzZS02NjdjJyxcbiAgICBuYW1lOiAnR2xpZXNlIDY2N0MnLFxuICAgIHN0YXJUeXBlOiAnTTEuNVYgUmVkIER3YXJmJyxcbiAgICBzdGFyQ29sb3I6ICcjZmY3ZTVmJyxcbiAgICBzdGFyTWFzc1NvbGFyOiAwLjMzLFxuICAgIGRpc3RhbmNlTGlnaHRZZWFyczogMjMuNixcbiAgICBhcmNoZXR5cGU6ICdwZWFzLWluLWEtcG9kJyxcbiAgICBhcmNoZXR5cGVMYWJlbDogJ0NvbXBhY3QgSGFiaXRhYmxlIFBvZCcsXG4gICAgdGFnbGluZTogJ1N1cGVyLUVhcnRocyBwYWNrZWQgY296eSBpbnNpZGUgYSByZWQgZHdhcmZcXCdzIHdhcm0gem9uZSEnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnQmVjYXVzZSByZWQgZHdhcmYgc3RhcnMgYXJlIGRpbW1lciBhbmQgY29vbGVyIHRoYW4gb3VyIFN1biwgdGhlaXIgXCJoYWJpdGFibGUgem9uZVwiIHNpdHMgd2VsbCBpbnNpZGUgTWVyY3VyeVxcJ3Mgb3JiaXQuIEdsaWVzZSA2NjdDIHBhY2tzIHNldmVyYWwgZXZlbmx5IG1hdGNoZWQgU3VwZXItRWFydGhzIHJpZ2h0IGluIHRoYXQgc3dlZXQgc3BvdC4nLFxuICAgIGRpc2tNYXNzTm90ZTogJ0xvdy1tYXNzIHJlZC1kd2FyZiBkaXNrXHUyMDE0aWRlYWwgZm9yIHRpZ2h0IGNoYWlucyBvZiBTdXBlci1FYXJ0aHMuJyxcbiAgICBwbGFuZXRzOiBbXG4gICAgICB7IGlkOiAnZzY2N2InLCBuYW1lOiAnR2xpZXNlIDY2N0MgYicsIGRpc3RhbmNlQVU6IDAuMDUwNSwgbWFzc0VhcnRoOiA1LjYsIHJhZGl1c0VhcnRoOiAxLjc1LCBwZXJpb2REYXlzOiA3LjIwLCB0eXBlOiAnc3VwZXItZWFydGgnLCBwaGFzZTogMC4zLCBmYWN0OiAnV2FybSBpbm5lciBTdXBlci1FYXJ0aC4nIH0sXG4gICAgICB7IGlkOiAnZzY2N2MnLCBuYW1lOiAnR2xpZXNlIDY2N0MgYycsIGRpc3RhbmNlQVU6IDAuMTI1LCBtYXNzRWFydGg6IDMuOCwgcmFkaXVzRWFydGg6IDEuNTQsIHBlcmlvZERheXM6IDI4LjE0LCB0eXBlOiAnc3VwZXItZWFydGgnLCBwaGFzZTogMi4wLCBmYWN0OiAnUmVjZWl2ZXMgYWJvdXQgOTAlIGFzIG11Y2ggc3RhcmxpZ2h0IGFzIEVhcnRoIScgfSxcbiAgICAgIHsgaWQ6ICdnNjY3ZicsIG5hbWU6ICdHbGllc2UgNjY3QyBmJywgZGlzdGFuY2VBVTogMC4xNTYsIG1hc3NFYXJ0aDogMi43LCByYWRpdXNFYXJ0aDogMS40MCwgcGVyaW9kRGF5czogMzkuMDMsIHR5cGU6ICdzdXBlci1lYXJ0aCcsIHBoYXNlOiAzLjcsIGZhY3Q6ICdDb29sZXIgU3VwZXItRWFydGggaW4gdGhlIGhhYml0YWJsZSBiYW5kLicgfSxcbiAgICAgIHsgaWQ6ICdnNjY3ZScsIG5hbWU6ICdHbGllc2UgNjY3QyBlJywgZGlzdGFuY2VBVTogMC4yMTMsIG1hc3NFYXJ0aDogMi43LCByYWRpdXNFYXJ0aDogMS40MCwgcGVyaW9kRGF5czogNjIuMjQsIHR5cGU6ICdzdXBlci1lYXJ0aCcsIHBoYXNlOiA1LjEsIGZhY3Q6ICdNYXRjaGVzIHBsYW5ldCBmXFwncyBtYXNzIGxpa2UgdHdpbiBwZWFzIScgfSxcbiAgICBdLFxuICB9KSxcblxuICBtYWtlU3lzdGVtKHtcbiAgICBpZDogJ2tlcGxlci02MicsXG4gICAgbmFtZTogJ0tlcGxlci02MicsXG4gICAgc3RhclR5cGU6ICdLMlYgT3JhbmdlIER3YXJmJyxcbiAgICBzdGFyQ29sb3I6ICcjZmZiYTZlJyxcbiAgICBzdGFyTWFzc1NvbGFyOiAwLjY5LFxuICAgIGRpc3RhbmNlTGlnaHRZZWFyczogOTgwLFxuICAgIGFyY2hldHlwZTogJ3BlYXMtaW4tYS1wb2QnLFxuICAgIGFyY2hldHlwZUxhYmVsOiAnQ29tcGFjdCBQZWFzLWluLWEtUG9kJyxcbiAgICB0YWdsaW5lOiAnNSB0aWR5IHdvcmxkcyBjYXBwZWQgYnkgdHdvIG9jZWFuLWNvdmVyZWQgU3VwZXItRWFydGhzIScsXG4gICAgc3VtbWFyeTpcbiAgICAgICdLZXBsZXItNjIgc2hvd3MgYSBjbGFzc2ljIGNvbXBhY3QgYXJjaGl0ZWN0dXJlOiB0aHJlZSBzbWFsbCBpbm5lciBwbGFuZXRzIGluc2lkZSBNZXJjdXJ5XFwncyBvcmJpdCwgZm9sbG93ZWQgYnkgdHdvIHNsaWdodGx5IGxhcmdlciB3YXRlci13b3JsZCBTdXBlci1FYXJ0aHMgKGUgJiBmKSBpbiB0aGUgaGFiaXRhYmxlIHpvbmUsIHdpdGggbm8gZ2lhbnQgcGxhbmV0cy4nLFxuICAgIGRpc2tNYXNzTm90ZTogJ01vZGVyYXRlIGRpc2sgbWFzcyB3aXRob3V0IGVub3VnaCBvdXRlciBnYXMgdG8gY3JlYXRlIGEgSnVwaXRlci4nLFxuICAgIHBsYW5ldHM6IFtcbiAgICAgIHsgaWQ6ICdrNjJiJywgbmFtZTogJ0tlcGxlci02MiBiJywgZGlzdGFuY2VBVTogMC4wNTUsIG1hc3NFYXJ0aDogMi4xLCByYWRpdXNFYXJ0aDogMS4zMSwgcGVyaW9kRGF5czogNS43MSwgdHlwZTogJ3N1cGVyLWVhcnRoJywgcGhhc2U6IDAuNywgZmFjdDogJ1RpZ2h0bHkgb3JiaXRpbmcgcm9ja3kgU3VwZXItRWFydGguJyB9LFxuICAgICAgeyBpZDogJ2s2MmMnLCBuYW1lOiAnS2VwbGVyLTYyIGMnLCBkaXN0YW5jZUFVOiAwLjA5MywgbWFzc0VhcnRoOiAwLjQsIHJhZGl1c0VhcnRoOiAwLjU0LCBwZXJpb2REYXlzOiAxMi40NCwgdHlwZTogJ3JvY2t5JywgcGhhc2U6IDIuMSwgZmFjdDogJ01hcnMtc2l6ZWQgdGlueSByb2NreSBuZWlnaGJvci4nIH0sXG4gICAgICB7IGlkOiAnazYyZCcsIG5hbWU6ICdLZXBsZXItNjIgZCcsIGRpc3RhbmNlQVU6IDAuMTIwLCBtYXNzRWFydGg6IDUuNSwgcmFkaXVzRWFydGg6IDEuOTUsIHBlcmlvZERheXM6IDE4LjE2LCB0eXBlOiAnc3VwZXItZWFydGgnLCBwaGFzZTogMy41LCBmYWN0OiAnSG90IFN1cGVyLUVhcnRoIGp1c3QgaW5zaWRlIE1lcmN1cnlcXCdzIHRyYWNrLicgfSxcbiAgICAgIHsgaWQ6ICdrNjJlJywgbmFtZTogJ0tlcGxlci02MiBlJywgZGlzdGFuY2VBVTogMC40MjcsIG1hc3NFYXJ0aDogNC41LCByYWRpdXNFYXJ0aDogMS42MSwgcGVyaW9kRGF5czogMTIyLjQsIHR5cGU6ICdzdXBlci1lYXJ0aCcsIHBoYXNlOiA0LjgsIGZhY3Q6ICdQb3NzaWJseSBjb3ZlcmVkIGJ5IGEgZGVlcCBnbG9iYWwgb2NlYW4hJyB9LFxuICAgICAgeyBpZDogJ2s2MmYnLCBuYW1lOiAnS2VwbGVyLTYyIGYnLCBkaXN0YW5jZUFVOiAwLjcxOCwgbWFzc0VhcnRoOiAyLjgsIHJhZGl1c0VhcnRoOiAxLjQxLCBwZXJpb2REYXlzOiAyNjcuMywgdHlwZTogJ3N1cGVyLWVhcnRoJywgcGhhc2U6IDEuMywgZmFjdDogJ0Nvb2wsIHJvY2t5IFN1cGVyLUVhcnRoIGluIHRoZSBoYWJpdGFibGUgem9uZS4nIH0sXG4gICAgXSxcbiAgfSksXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0U3lzdGVtQnlJZChpZDogc3RyaW5nKTogU3RhclN5c3RlbURhdGEge1xuICBpZiAoaWQgPT09IFBSQUNUSUNFX1NZU1RFTS5pZCkgcmV0dXJuIFBSQUNUSUNFX1NZU1RFTTtcbiAgcmV0dXJuIFJFQUxfU1lTVEVNUy5maW5kKChzKSA9PiBzLmlkID09PSBpZCkgPz8gUkVBTF9TWVNURU1TWzBdO1xufVxuIiwgImltcG9ydCB0eXBlIHsgQnVpbGRlckNvbnRyYWN0LCBDb25jZXB0RW50cnksIFR1dG9yaWFsU3RlcCB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IE1FUkNVUllfT1JCSVRfQVUgfSBmcm9tICcuL3N5c3RlbXMnO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVFM6IFJlY29yZDxzdHJpbmcsIENvbmNlcHRFbnRyeT4gPSB7XG4gIHBlYXNfaW5fYV9wb2Q6IHtcbiAgICBpZDogJ3BlYXNfaW5fYV9wb2QnLFxuICAgIHRpdGxlOiAnUGVhcyBpbiBhIFBvZCcsXG4gICAgYmFkZ2U6ICdDb3JlIERpc2NvdmVyeScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0FzdHJvbm9tZXJzIHVzaW5nIHRoZSBLZXBsZXIgc3BhY2UgdGVsZXNjb3BlIG5vdGljZWQgYSBzdXJwcmlzaW5nIHJ1bGU6IGluIG1vc3QgbXVsdGktcGxhbmV0IHN5c3RlbXMsIG5laWdoYm9yaW5nIHBsYW5ldHMgYXJlIG5lYXJseSB0aGUgc2FtZSBzaXplIGFuZCBldmVubHkgc3BhY2VkXHUyMDE0anVzdCBsaWtlIHBlYXMgaW5zaWRlIGEgcGVhIHBvZCEnLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnT3VyIFNvbGFyIFN5c3RlbSBicmVha3MgdGhpcyBydWxlOiB0aW55IE1lcmN1cnkgc2l0cyBuZXh0IHRvIGJpZ2dlciBFYXJ0aCwgYW5kIGdpYW50IEp1cGl0ZXIgaXMgMzE4XHUwMEQ3IGhlYXZpZXIgdGhhbiBFYXJ0aC4nLFxuICAgIHF1aWNrVGlwOlxuICAgICAgJ0xvb2sgZm9yIGhpZ2ggTWFzcyBVbmlmb3JtaXR5ICg3NSUrKSBBTkQgaGlnaCBTcGFjaW5nIFJlZ3VsYXJpdHkgKDc1JSspIHdpdGggcGxhbmV0cyBwYWNrZWQgaW5zaWRlIE1lcmN1cnlcXCdzIG9yYml0LicsXG4gIH0sXG4gIG1lcmN1cnlfb3JiaXQ6IHtcbiAgICBpZDogJ21lcmN1cnlfb3JiaXQnLFxuICAgIHRpdGxlOiBcIk1lcmN1cnkncyBPcmJpdCAoMC4zOSBBVSlcIixcbiAgICBiYWRnZTogJ1NjYWxlIEJlbmNobWFyaycsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJzEgQVUgKEFzdHJvbm9taWNhbCBVbml0KSBpcyB0aGUgZGlzdGFuY2UgZnJvbSBFYXJ0aCB0byB0aGUgU3VuLiBNZXJjdXJ5IGlzIG91ciBjbG9zZXN0IHBsYW5ldCBhdCAwLjM5IEFVLiBJbnNpZGUgdGhhdCBkYXNoZWQgYW1iZXIgbGluZSwgb3VyIFNvbGFyIFN5c3RlbSBpcyBjb21wbGV0ZWx5IGVtcHR5IScsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdJbiBzeXN0ZW1zIGxpa2UgVFJBUFBJU1QtMSBhbmQgS2VwbGVyLTExLCBlbnRpcmUgZmFtaWxpZXMgb2YgNSB0byA3IHBsYW5ldHMgYXJlIHBhY2tlZCBpbnNpZGUgdGhhdCB0aW55IDAuMzkgQVUgem9uZS4nLFxuICAgIHF1aWNrVGlwOlxuICAgICAgJ1VzZSB0aGUgYW1iZXIgMC4zOSBBVSBsaW5lIHRvIHNwb3QgY29tcGFjdCBzeXN0ZW1zIGluc3RhbnRseS4nLFxuICB9LFxuICBzdXBlcl9lYXJ0aDoge1xuICAgIGlkOiAnc3VwZXJfZWFydGgnLFxuICAgIHRpdGxlOiAnU3VwZXItRWFydGggJiBTdWItTmVwdHVuZScsXG4gICAgYmFkZ2U6ICdQbGFuZXQgVHlwZXMnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdBIFN1cGVyLUVhcnRoIGlzIGEgcm9ja3kgd29ybGQgYmlnZ2VyIHRoYW4gRWFydGggKGFib3V0IDEuMlx1MjAxMzJcdTAwRDcgRWFydGhcXCdzIHdpZHRoKS4gQSBTdWItTmVwdHVuZSBpcyBhIGJpdCBiaWdnZXIgKDJcdTIwMTM0XHUwMEQ3IEVhcnRoXFwncyB3aWR0aCkgd2l0aCBhIHB1ZmZ5IGdhcyBibGFua2V0LicsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdFdmVuIHRob3VnaCBTdXBlci1FYXJ0aHMgYXJlIHRoZSBtb3N0IGNvbW1vbiBwbGFuZXQgdHlwZSBpbiB0aGUgTWlsa3kgV2F5LCBvdXIgU29sYXIgU3lzdGVtIGRvZXNuXFwndCBoYXZlIGEgc2luZ2xlIG9uZSEnLFxuICAgIHF1aWNrVGlwOlxuICAgICAgJ0dsb3dpbmcgY3lhbiBub2RlcyBhcmUgU3VwZXItRWFydGhzOyBicmlnaHQgdmlvbGV0LWJsdWUgbm9kZXMgYXJlIHB1ZmZ5IFN1Yi1OZXB0dW5lcy4nLFxuICB9LFxuICBsb2dfc2NhbGU6IHtcbiAgICBpZDogJ2xvZ19zY2FsZScsXG4gICAgdGl0bGU6ICdMb2cgU2NhbGUgdnMuIExpbmVhciBTY2FsZScsXG4gICAgYmFkZ2U6ICdBc3Ryb25vbWVyIFRvb2wnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdTcGFjZSBpcyBIVUdFISBPbiBhIExpbmVhciBzY2FsZSwgaW5uZXIgcGxhbmV0cyBzcXVpc2ggcmlnaHQgb24gdG9wIG9mIHRoZSBzdGFyLiBBIExvZ2FyaXRobWljIChMb2cpIHNjYWxlIG11bHRpcGxpZXMgZGlzdGFuY2UgYnkgMTAgYXQgZWFjaCBtYWpvciBzdGVwICgwLjAxIFx1MjE5MiAwLjEgXHUyMTkyIDEgXHUyMTkyIDEwIEFVKSBzbyB5b3UgY2FuIHNlZSBib3RoIHRpZ2h0IGlubmVyIG9yYml0cyBhbmQgd2lkZSBvdXRlciBnaWFudHMgY2xlYXJseS4nLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnUmVhbCBhc3Ryb3BoeXNpY2lzdHMgdXNlIGxvZy1zY2FsZSBjaGFydHMgdG8gY29tcGFyZSBwbGFuZXRhcnkgc3BhY2luZyBwYXR0ZXJucyBhY3Jvc3Mgd2lsZGx5IGRpZmZlcmVudCBzdGFyIHN5c3RlbXMuJyxcbiAgICBxdWlja1RpcDpcbiAgICAgICdUb2dnbGUgYmV0d2VlbiBMT0cgYW5kIExJTkVBUiB0byBmZWVsIGhvdyB1bmltYWdpbmFibHkgdGlueSBjb21wYWN0IHN5c3RlbXMgYXJlIGNvbXBhcmVkIHRvIEp1cGl0ZXJcXCdzIG9yYml0IScsXG4gIH0sXG4gIG9yYml0YWxfcmVzb25hbmNlOiB7XG4gICAgaWQ6ICdvcmJpdGFsX3Jlc29uYW5jZScsXG4gICAgdGl0bGU6ICdPcmJpdGFsIFJlc29uYW5jZScsXG4gICAgYmFkZ2U6ICdDb3NtaWMgUmh5dGhtJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnV2hlbiB0d28gbmVpZ2hib3JpbmcgcGxhbmV0cyBvcmJpdCBpbiBhIHNpbXBsZSB3aG9sZS1udW1iZXIgYmVhdFx1MjAxNGxpa2UgMzoyICh0aGUgaW5uZXIgcGxhbmV0IGNpcmNsZXMgMyB0aW1lcyB3aGlsZSB0aGUgb3V0ZXIgY2lyY2xlcyAyIHRpbWVzKVx1MjAxNHRoZWlyIGdlbnRsZSBncmF2aXR5IG51ZGdlcyBrZWVwIHRoZW0gc3luY2hyb25pemVkIGxpa2UgY2xvY2t3b3JrLicsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdIRCAxMTAwNjcgYW5kIFRSQVBQSVNULTEgYXJlIGxvY2tlZCBpbiBtdWx0aS1wbGFuZXQgcmVzb25hbmNlIGNoYWlucyB0aGF0IGhhdmUgc3RheWVkIHN0YWJsZSBmb3IgYmlsbGlvbnMgb2YgeWVhcnMhJyxcbiAgICBxdWlja1RpcDpcbiAgICAgICdXYXRjaCBmb3IgZ2xvd2luZyBoYXJtb25pYyB0YWdzICgzOjIsIDI6MSwgNDozKSBjb25uZWN0aW5nIHJlc29uYW50IHBsYW5ldCBwYWlycy4nLFxuICB9LFxuICBvdXRlcl9naWFudF9zaGllbGQ6IHtcbiAgICBpZDogJ291dGVyX2dpYW50X3NoaWVsZCcsXG4gICAgdGl0bGU6ICdUaGUgSnVwaXRlciBTaGllbGQgKE91dGVyIEdpYW50KScsXG4gICAgYmFkZ2U6ICdTb2xhciBTeXN0ZW0gQ2x1ZScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0EgbWFzc2l2ZSBvdXRlciBnYXMgZ2lhbnQgKGxpa2UgSnVwaXRlciBhdCA1LjIgQVUpIGFjdHMgbGlrZSBhIGdyYXZpdGF0aW9uYWwgZGFtIGR1cmluZyBhIHN0YXIgc3lzdGVtXFwncyBiaXJ0aC4gSXQgYmxvY2tzIGljeSBwZWJibGVzIGZyb20gZHJpZnRpbmcgaW53YXJkLCBzdGFydmluZyB0aGUgaW5uZXIgem9uZSBzbyBTdXBlci1FYXJ0aHMgbmV2ZXIgZm9ybS4nLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnVGhpcyBpcyBhIGxlYWRpbmcgcmVhc29uIHdoeSBvdXIgU29sYXIgU3lzdGVtIGhhcyBzbWFsbCwgd2lkZWx5IHNwYWNlZCByb2NreSBwbGFuZXRzIGluc3RlYWQgb2YgYSBwYWNrZWQgcG9kIG9mIFN1cGVyLUVhcnRocyEnLFxuICAgIHF1aWNrVGlwOlxuICAgICAgJ0luIHRoZSBTeXN0ZW0gQnVpbGRlciwgcmFpc2UgRGlzayBNYXNzIGhpZ2ggZW5vdWdoIHRvIHVubG9jayBhIEdhcyBHaWFudCBhbmQgdGVzdCB0aGUgSnVwaXRlciBTaGllbGQgeW91cnNlbGYuJyxcbiAgfSxcbiAgZGlza19tYXNzOiB7XG4gICAgaWQ6ICdkaXNrX21hc3MnLFxuICAgIHRpdGxlOiAnUHJvdG9wbGFuZXRhcnkgRGlzayBNYXNzJyxcbiAgICBiYWRnZTogJ1N5c3RlbSBPcmlnaW4nLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdFdmVyeSBzdGFyIHN5c3RlbSBzdGFydHMgYXMgYSBzd2lybGluZyBwYW5jYWtlIG9mIGdhcyBhbmQgZHVzdCBjYWxsZWQgYSBwcm90b3BsYW5ldGFyeSBkaXNrLiBMb3ctbWFzcyBkaXNrcyB1c3VhbGx5IGJ1aWxkIGNvbXBhY3Qgcm9ja3kgd29ybGRzOyBoaWdoLW1hc3MgZGlza3MgaGF2ZSBlbm91Z2ggbWF0ZXJpYWwgdG8gYnVpbGQgZ2lhbnQgcGxhbmV0cyB0b28uJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ0RpZmZlcmVudCBlYXJseSBkaXNrIG1hc3NlcyBleHBsYWluIHdoeSBzdGFyIHN5c3RlbXMgZGl2ZXJnZSBpbnRvIGNvbXBhY3QgcG9kcywgZ2lhbnQtZG9taW5hdGVkIHN5c3RlbXMsIG9yIGh5YnJpZHMgbGlrZSBLZXBsZXItOTAuJyxcbiAgICBxdWlja1RpcDpcbiAgICAgICdBZGp1c3QgdGhlIERpc2sgTWFzcyBzbGlkZXIgaW4gU3lzdGVtIEJ1aWxkZXIgdG8gYmFsYW5jZSB5b3VyIHBsYW5ldCBidWRnZXQhJyxcbiAgfSxcbiAgaGlsbF9yYWRpdXM6IHtcbiAgICBpZDogJ2hpbGxfcmFkaXVzJyxcbiAgICB0aXRsZTogJ0hpbGwgU3BoZXJlICYgU2FmZSBTcGFjaW5nJyxcbiAgICBiYWRnZTogJ1N0YWJpbGl0eSBSdWxlJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnRXZlcnkgcGxhbmV0IGNvbnRyb2xzIGEgYnViYmxlIG9mIGdyYXZpdHkgYXJvdW5kIGl0c2VsZiBjYWxsZWQgaXRzIEhpbGwgU3BoZXJlLiBJZiB0d28gcGxhbmV0cyBvcmJpdCB0b28gY2xvc2UsIHRoZWlyIGdyYXZpdHkgYnViYmxlcyB0dWcgb24gZWFjaCBvdGhlciB1bnRpbCB0aGVpciBvcmJpdHMgY3Jvc3MsIGNhdXNpbmcgY29sbGlzaW9ucyBvciBlamVjdGlvbnMhJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ0FzdHJvbm9tZXJzIG1lYXN1cmUgdGhlIGdhcCBpbiBcIk11dHVhbCBIaWxsIFJhZGlpXCIgKFx1MDM5NCkuIEdhcHMgdW5kZXIgXHUwMzk0ID0gMy41IGRlc3RhYmlsaXplIGZhc3Q7IGdhcHMgYWJvdmUgXHUwMzk0ID0gMTAgc3RheSBzYWZlIGZvciBtaWxsaW9ucyBvZiB5ZWFycy4nLFxuICAgIHF1aWNrVGlwOlxuICAgICAgJ0lmIHlvdSBzZWUgcmVkIHdhcm5pbmcgcmluZ3MgaW4gU3lzdGVtIEJ1aWxkZXIsIGRyYWcgcGxhbmV0cyBmYXJ0aGVyIGFwYXJ0IG9yIGxvd2VyIHRoZWlyIG1hc3MuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICBzdGVwSW5kZXg6IDAsXG4gICAgdGl0bGU6ICdXZWxjb21lLCBFeG9wbGFuZXQgQXJjaGl0ZWN0IScsXG4gICAgYm9keTogJ0VhY2ggaG9yaXpvbnRhbCByb3cgb24gdGhpcyBibHVlcHJpbnQgaXMgYSByZWFsIHN0YXIgc3lzdGVtLiBUaGUgZ2xvd2luZyBkb3RzIGFyZSBwbGFuZXRzIG9yYml0aW5nIGZyb20gbGVmdCAoY2xvc2UgdG8gdGhlaXIgc3RhcikgdG8gcmlnaHQgKGZhciBvdXQpLiBOb3RpY2UgdGhlIGRhc2hlZCBhbWJlciBsaW5lOiB0aGF0IGlzIE1lcmN1cnlcXCdzIE9yYml0ICgwLjM5IEFVKVx1MjAxNG5vdGhpbmcgb3JiaXRzIGluc2lkZSBpdCBpbiBvdXIgU29sYXIgU3lzdGVtIScsXG4gICAgYWN0aW9uUHJvbXB0OiAnQ2xpY2sgb3IgdGFwIGFueSBnbG93aW5nIHBsYW5ldCBvbiBOb3ZhLTQgdG8gaW5zcGVjdCBpdC4nLFxuICAgIGNvbmNlcHRJZDogJ21lcmN1cnlfb3JiaXQnLFxuICAgIHRhcmdldEhpZ2hsaWdodDogJ3BsYW5ldCcsXG4gIH0sXG4gIHtcbiAgICBzdGVwSW5kZXg6IDEsXG4gICAgdGl0bGU6ICdTcG90dGluZyBcIlBlYXMgaW4gYSBQb2RcIicsXG4gICAgYm9keTogJ0xvb2sgYXQgTm92YS00XFwncyBmb3VyIHBsYW5ldHM6IHRoZXkgYXJlIG5lYXJseSBpZGVudGljYWwgaW4gc2l6ZSAoaGlnaCBNYXNzIFVuaWZvcm1pdHkpIGFuZCBldmVubHkgc3BhY2VkIChoaWdoIFNwYWNpbmcgUmVndWxhcml0eSlcdTIwMTRhbGwgcGFja2VkIGluc2lkZSBNZXJjdXJ5XFwncyBvcmJpdCEgTW9zdCByZWFsIGV4b3BsYW5ldCBzeXN0ZW1zIGxvb2sgbGlrZSB0aGlzLicsXG4gICAgYWN0aW9uUHJvbXB0OiAnVG9nZ2xlIHRoZSBTY2FsZSBzd2l0Y2ggKExPRyBcdTIxOTQgTElORUFSKSBpbiB0aGUgdG9wIGJhciB0byBzZWUgdGhlIHRydWUgc2NhbGUgZGlmZmVyZW5jZS4nLFxuICAgIGNvbmNlcHRJZDogJ2xvZ19zY2FsZScsXG4gICAgdGFyZ2V0SGlnaGxpZ2h0OiAnc2NhbGUnLFxuICB9LFxuICB7XG4gICAgc3RlcEluZGV4OiAyLFxuICAgIHRpdGxlOiAnU2lkZS1ieS1TaWRlIENvbXBhcmlzb24nLFxuICAgIGJvZHk6ICdSZWFsIGFzdHJvbm9tZXJzIGNvbXBhcmUgc3lzdGVtcyBzaWRlLWJ5LXNpZGUgdG8gdW5jb3ZlciBob3cgZWFybHkgZGlzayBtYXNzIGFuZCBnaWFudCBwbGFuZXRzIHNoYXBlIG9yYml0cy4gWW91IGNhbiBkcmFnIGFueSByb3cgb250byBhbm90aGVyIHJvd1x1MjAxNG9yIGNsaWNrIFwiQ29tcGFyZSBTaWRlLWJ5LVNpZGVcIlx1MjAxNHRvIGxpbmUgdXAgdGhlaXIgb3JiaXRzIGRpcmVjdGx5IScsXG4gICAgYWN0aW9uUHJvbXB0OiAnQ2xpY2sgXCJPcGVuIFNpZGUtYnktU2lkZSBDb21wYXJlXCIgYmVsb3cgdG8gc3RhY2sgTm92YS00IGFnYWluc3Qgb3VyIFNvbGFyIFN5c3RlbS4nLFxuICAgIHRhcmdldEhpZ2hsaWdodDogJ2NvbXBhcmUnLFxuICB9LFxuICB7XG4gICAgc3RlcEluZGV4OiAzLFxuICAgIHRpdGxlOiAnUmVhZHkgdG8gTWFwIDEwIFJlYWwgU3lzdGVtcyEnLFxuICAgIGJvZHk6ICdHcmVhdCB3b3JrISBZb3Ugbm93IGhhdmUgZnVsbCBhY2Nlc3MgdG8gdGhlIDEwLVN5c3RlbSBCbHVlcHJpbnQgQ2hhcnQsIFNpZGUtYnktU2lkZSBDb21wYXJpc29uIExhYiwgYW5kIHRoZSBTdGFibGUgU3lzdGVtIEJ1aWxkZXIgd2hlcmUgeW91IGNhbiBkZXNpZ24geW91ciBvd24gc3RhciBzeXN0ZW1zLicsXG4gICAgYWN0aW9uUHJvbXB0OiAnQ2xpY2sgXCJMYXVuY2ggRnVsbCBPYnNlcnZhdG9yeVwiIHRvIGJlZ2luIHlvdXIgbWlzc2lvbiEnLFxuICAgIHRhcmdldEhpZ2hsaWdodDogJ2J1aWxkZXInLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEJVSUxERVJfQ09OVFJBQ1RTOiBCdWlsZGVyQ29udHJhY3RbXSA9IFtcbiAge1xuICAgIGlkOiAnY29udHJhY3QtcG9kJyxcbiAgICB0aXRsZTogJ0NvbnRyYWN0IDE6IENvbXBhY3QgUGVhcy1pbi1hLVBvZCcsXG4gICAgZGVzY3JpcHRpb246ICdCdWlsZCBhIHN0YWJsZSBzeXN0ZW0gd2l0aCA0KyBwbGFuZXRzIHBhY2tlZCBpbnNpZGUgTWVyY3VyeVxcJ3Mgb3JiaXQgKDAuMzkgQVUpIGFuZCBNYXNzIFVuaWZvcm1pdHkgXHUyMjY1IDgwJS4nLFxuICAgIGhpbnQ6ICdVc2UgU3VwZXItRWFydGhzIG9yIFJvY2t5IHBsYW5ldHMgb2Ygc2ltaWxhciBtYXNzLCBzcGFjZWQgbmVhdGx5IGJldHdlZW4gMC4wNCBBVSBhbmQgMC4zNiBBVS4nLFxuICAgIHJld2FyZDogMjUwLFxuICAgIGNoZWNrOiAocGxhbmV0cywgcmVwb3J0KSA9PlxuICAgICAgcmVwb3J0Lm92ZXJhbGwgPT09ICdzdGFibGUnICYmXG4gICAgICBwbGFuZXRzLmxlbmd0aCA+PSA0ICYmXG4gICAgICByZXBvcnQubWV0cmljcy5pbnNpZGVNZXJjdXJ5Q291bnQgPj0gNCAmJlxuICAgICAgcmVwb3J0Lm1ldHJpY3MubWFzc1VuaWZvcm1pdHkgPj0gODAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NvbnRyYWN0LWp1cGl0ZXItc2hpZWxkJyxcbiAgICB0aXRsZTogJ0NvbnRyYWN0IDI6IFRoZSBKdXBpdGVyIFNoaWVsZCcsXG4gICAgZGVzY3JpcHRpb246ICdCdWlsZCBhIHN0YWJsZSBTb2xhci1saWtlIHN5c3RlbTogYXQgbGVhc3QgMiBpbm5lciByb2NreSB3b3JsZHMgKDAuM1x1MjAxMzEuOCBBVSkgcGx1cyBhIEdhcyBHaWFudCBiZXlvbmQgMy41IEFVLicsXG4gICAgaGludDogJ1JhaXNlIERpc2sgTWFzcyB0byBIaWdoIChcdTIyNjUgNTAwIE1cdTIyOTUpLCBwbGFjZSBSb2NreSB3b3JsZHMgbmVhciAwLjVcdTIwMTMxLjUgQVUsIHRoZW4gcGxhY2UgYSBHYXMgR2lhbnQgYXQgNFx1MjAxMzggQVUuJyxcbiAgICByZXdhcmQ6IDMwMCxcbiAgICBjaGVjazogKHBsYW5ldHMsIHJlcG9ydCkgPT4ge1xuICAgICAgaWYgKHJlcG9ydC5vdmVyYWxsICE9PSAnc3RhYmxlJykgcmV0dXJuIGZhbHNlO1xuICAgICAgY29uc3QgaW5uZXJSb2NreSA9IHBsYW5ldHMuZmlsdGVyKFxuICAgICAgICAocCkgPT4gKHAudHlwZSA9PT0gJ3JvY2t5JyB8fCBwLnR5cGUgPT09ICdzdXBlci1lYXJ0aCcpICYmIHAuZGlzdGFuY2VBVSA+PSAwLjI1ICYmIHAuZGlzdGFuY2VBVSA8PSAyLjBcbiAgICAgICkubGVuZ3RoO1xuICAgICAgY29uc3Qgb3V0ZXJHaWFudCA9IHBsYW5ldHMuc29tZSgocCkgPT4gcC50eXBlID09PSAnZ2FzLWdpYW50JyAmJiBwLmRpc3RhbmNlQVUgPj0gMy41KTtcbiAgICAgIHJldHVybiBpbm5lclJvY2t5ID49IDIgJiYgb3V0ZXJHaWFudDtcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdjb250cmFjdC1yZXNvbmFuY2UnLFxuICAgIHRpdGxlOiAnQ29udHJhY3QgMzogUmVzb25hbnQgSGFybW9ueScsXG4gICAgZGVzY3JpcHRpb246ICdCdWlsZCBhIHN0YWJsZSA0KyBwbGFuZXQgc3lzdGVtIHdpdGggU3BhY2luZyBSZWd1bGFyaXR5IFx1MjI2NSA4MiUgYW5kIGF0IGxlYXN0IG9uZSBPcmJpdGFsIFJlc29uYW5jZSAoMzoyIG9yIDI6MSkuJyxcbiAgICBoaW50OiAnUGxhY2UgNCBwbGFuZXRzIHdoZXJlIGVhY2ggb3JiaXQgaXMgfjEuMzFcdTAwRDcgKDM6MiByZXNvbmFuY2UpIG9yIH4xLjU5XHUwMEQ3ICgyOjEgcmVzb25hbmNlKSB3aWRlciB0aGFuIHRoZSBwcmV2aW91cyBvbmUhJyxcbiAgICByZXdhcmQ6IDM1MCxcbiAgICBjaGVjazogKHBsYW5ldHMsIHJlcG9ydCkgPT5cbiAgICAgIHJlcG9ydC5vdmVyYWxsID09PSAnc3RhYmxlJyAmJlxuICAgICAgcGxhbmV0cy5sZW5ndGggPj0gNCAmJlxuICAgICAgcmVwb3J0Lm1ldHJpY3Muc3BhY2luZ1JlZ3VsYXJpdHkgPj0gODIgJiZcbiAgICAgIHJlcG9ydC5tZXRyaWNzLnJlc29uYW5jZXMubGVuZ3RoID49IDEgJiZcbiAgICAgIHBsYW5ldHMuZXZlcnkoKHApID0+IHAuZGlzdGFuY2VBVSA8PSAxNSAmJiBwLmRpc3RhbmNlQVUgPj0gMC4wMiksXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgUExBTkVUX1BBTEVUVEU6IEFycmF5PHtcbiAgdHlwZTogJ3JvY2t5JyB8ICdzdXBlci1lYXJ0aCcgfCAnc3ViLW5lcHR1bmUnIHwgJ2dhcy1naWFudCc7XG4gIGxhYmVsOiBzdHJpbmc7XG4gIG1hc3NFYXJ0aDogbnVtYmVyO1xuICByYWRpdXNFYXJ0aDogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xuICBkZXNjOiBzdHJpbmc7XG59PiA9IFtcbiAge1xuICAgIHR5cGU6ICdyb2NreScsXG4gICAgbGFiZWw6ICdSb2NreSBXb3JsZCcsXG4gICAgbWFzc0VhcnRoOiAxLjAsXG4gICAgcmFkaXVzRWFydGg6IDEuMCxcbiAgICBjb2xvcjogJyNlOGE4NmInLFxuICAgIGRlc2M6ICdFYXJ0aC1zaXplZCAoMSBNXHUyMjk1KS4gTGlnaHQgYW5kIGVhc3kgdG8gcGFjayBzYWZlbHkuJyxcbiAgfSxcbiAge1xuICAgIHR5cGU6ICdzdXBlci1lYXJ0aCcsXG4gICAgbGFiZWw6ICdTdXBlci1FYXJ0aCcsXG4gICAgbWFzc0VhcnRoOiA0LjAsXG4gICAgcmFkaXVzRWFydGg6IDEuNixcbiAgICBjb2xvcjogJyM0ZGUxZmYnLFxuICAgIGRlc2M6ICdIZWF2eSByb2NreSB3b3JsZCAoNCBNXHUyMjk1KS4gQ2xhc3NpYyBwZWEtaW4tYS1wb2Qgc2l6ZSEnLFxuICB9LFxuICB7XG4gICAgdHlwZTogJ3N1Yi1uZXB0dW5lJyxcbiAgICBsYWJlbDogJ1N1Yi1OZXB0dW5lJyxcbiAgICBtYXNzRWFydGg6IDEwLjAsXG4gICAgcmFkaXVzRWFydGg6IDIuNyxcbiAgICBjb2xvcjogJyM3ZjhjZmYnLFxuICAgIGRlc2M6ICdQdWZmeSBnYXMtd3JhcHBlZCB3b3JsZCAoMTAgTVx1MjI5NSkuIE5lZWRzIHdpZGVyIHNwYWNpbmcuJyxcbiAgfSxcbiAge1xuICAgIHR5cGU6ICdnYXMtZ2lhbnQnLFxuICAgIGxhYmVsOiAnR2FzIEdpYW50JyxcbiAgICBtYXNzRWFydGg6IDMwMC4wLFxuICAgIHJhZGl1c0VhcnRoOiAxMS4wLFxuICAgIGNvbG9yOiAnI2ZmOTQ1NycsXG4gICAgZGVzYzogJ0p1cGl0ZXItY2xhc3MgKDMwMCBNXHUyMjk1KS4gTmVlZHMgSGlnaCBEaXNrIE1hc3MgJiBodWdlIGNsZWFyYW5jZSEnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFNZU1RFTV9DTEFTU19PUFRJT05TOiBBcnJheTx7XG4gIHZhbHVlOiAncGVhcy1pbi1hLXBvZCcgfCAnd2lkZS1naWFudC1zaGllbGRlZCcgfCAnaHlicmlkLWdpYW50JztcbiAgbGFiZWw6IHN0cmluZztcbiAgc2hvcnREZXNjOiBzdHJpbmc7XG59PiA9IFtcbiAge1xuICAgIHZhbHVlOiAncGVhcy1pbi1hLXBvZCcsXG4gICAgbGFiZWw6ICdDb21wYWN0IFBlYXMtaW4tYS1Qb2QnLFxuICAgIHNob3J0RGVzYzogJ1NpbWlsYXIgc2l6ZXMsIGV2ZW4gc3BhY2luZywgbW9zdGx5IGluc2lkZSBNZXJjdXJ5XFwncyBvcmJpdCwgbm8gb3V0ZXIgZ2lhbnQuJyxcbiAgfSxcbiAge1xuICAgIHZhbHVlOiAnd2lkZS1naWFudC1zaGllbGRlZCcsXG4gICAgbGFiZWw6ICdXaWRlIEdpYW50LVNoaWVsZGVkJyxcbiAgICBzaG9ydERlc2M6ICdXaWRlIHNwYWNpbmcgYmV5b25kIE1lcmN1cnlcXCdzIG9yYml0IHdpdGggbWFzc2l2ZSBvdXRlciBnYXMgZ2lhbnRzLicsXG4gIH0sXG4gIHtcbiAgICB2YWx1ZTogJ2h5YnJpZC1naWFudCcsXG4gICAgbGFiZWw6ICdHaWFudC1Eb21pbmF0ZWQgLyBIeWJyaWQnLFxuICAgIHNob3J0RGVzYzogJ01peCBvZiBpbm5lciBjb21wYWN0IHdvcmxkcyBBTkQgZ2FzIGdpYW50cyB3aXRoIGxhcmdlIG1hc3MgY29udHJhc3RzLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgeyBNRVJDVVJZX09SQklUX0FVIH07XG4iLCAiaW1wb3J0IHtcbiAgRUFSVEhfT1JCSVRfQVUsXG4gIEpVUElURVJfT1JCSVRfQVUsXG4gIE1FUkNVUllfT1JCSVRfQVUsXG59IGZyb20gJy4uL2RhdGEvc3lzdGVtcyc7XG5pbXBvcnQgdHlwZSB7XG4gIEJ1aWxkZXJQbGFuZXQsXG4gIEdhbWVNb2RlLFxuICBHYW1lU2NyZWVuLFxuICBQbGFuZXREYXRhLFxuICBQbGFuZXRUeXBlLFxuICBTY2FsZU1vZGUsXG4gIFN0YWJpbGl0eVJlcG9ydCxcbiAgU3RhclN5c3RlbURhdGEsXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBQbGFuZXRIaXQge1xuICBzeXN0ZW1JZDogc3RyaW5nO1xuICBwbGFuZXQ6IFBsYW5ldERhdGE7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEJ1aWxkZXJTcGFyayB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBSZW5kZXJDb250ZXh0U3RhdGUge1xuICBzY3JlZW46IEdhbWVTY3JlZW47XG4gIG1vZGU6IEdhbWVNb2RlO1xuICBzY2FsZU1vZGU6IFNjYWxlTW9kZTtcbiAgbG9nQmxlbmQ6IG51bWJlcjtcbiAgc2ltVGltZTogbnVtYmVyO1xuICBzeXN0ZW1zOiBTdGFyU3lzdGVtRGF0YVtdO1xuICBzZWxlY3RlZFN5c3RlbUlkOiBzdHJpbmc7XG4gIHNlbGVjdGVkUGxhbmV0SWQ6IHN0cmluZyB8IG51bGw7XG4gIGNvbXBhcmVBOiBTdGFyU3lzdGVtRGF0YTtcbiAgY29tcGFyZUI6IFN0YXJTeXN0ZW1EYXRhO1xuICBjbGFzc2lmaWVkU3lzdGVtczogUmVjb3JkPHN0cmluZywgYm9vbGVhbj47XG4gIHNjcm9sbFk6IG51bWJlcjtcbiAgbWF4U2Nyb2xsWTogbnVtYmVyO1xuICBkcmFnUm93SW5kZXg6IG51bWJlciB8IG51bGw7XG4gIGRyYWdQb2ludGVyWTogbnVtYmVyO1xuICBkcmFnSG92ZXJJbmRleDogbnVtYmVyIHwgbnVsbDtcbiAgdHV0b3JpYWxIaWdobGlnaHQ6IHN0cmluZyB8IG51bGw7XG4gIC8vIEJ1aWxkZXJcbiAgYnVpbGRlclBsYW5ldHM6IEJ1aWxkZXJQbGFuZXRbXTtcbiAgYnVpbGRlckRpc2tNYXNzOiBudW1iZXI7XG4gIGJ1aWxkZXJSZXBvcnQ6IFN0YWJpbGl0eVJlcG9ydDtcbiAgYnVpbGRlclNlbGVjdGVkUGxhbmV0SWQ6IHN0cmluZyB8IG51bGw7XG4gIGJ1aWxkZXJIb3ZlckFVOiBudW1iZXIgfCBudWxsO1xuICBidWlsZGVyRHJhZ2dpbmdJZDogc3RyaW5nIHwgbnVsbDtcbiAgYnVpbGRlclNpbVRlc3RQcm9ncmVzczogbnVtYmVyOyAvLyAwIHdoZW4gaWRsZSwgMC4uMSB3aGVuIHJ1bm5pbmcgc3RhYmlsaXR5IHRlc3RcbiAgYnVpbGRlclNwYXJrczogQnVpbGRlclNwYXJrW107XG4gIC8vIEluc2V0cyByZXNlcnZlZCBmb3IgSFVEIG92ZXJsYXlcbiAgdG9wSW5zZXQ6IG51bWJlcjtcbiAgYm90dG9tSW5zZXQ6IG51bWJlcjtcbiAgbGVmdEluc2V0OiBudW1iZXI7XG4gIHJpZ2h0SW5zZXQ6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNvbnN0IFBMQU5FVF9DT0xPUlM6IFJlY29yZDxQbGFuZXRUeXBlLCB7IGZpbGw6IHN0cmluZzsgZ2xvdzogc3RyaW5nIH0+ID0ge1xuICByb2NreTogeyBmaWxsOiAnI2YyYjg4MCcsIGdsb3c6ICdyZ2JhKDI0MiwgMTg0LCAxMjgsIDAuNTUpJyB9LFxuICAnc3VwZXItZWFydGgnOiB7IGZpbGw6ICcjNGRlMWZmJywgZ2xvdzogJ3JnYmEoNzcsIDIyNSwgMjU1LCAwLjYpJyB9LFxuICAnc3ViLW5lcHR1bmUnOiB7IGZpbGw6ICcjOGU5YWZmJywgZ2xvdzogJ3JnYmEoMTQyLCAxNTQsIDI1NSwgMC42KScgfSxcbiAgJ2ljZS1naWFudCc6IHsgZmlsbDogJyM3ZWYyZTgnLCBnbG93OiAncmdiYSgxMjYsIDI0MiwgMjMyLCAwLjU1KScgfSxcbiAgJ2dhcy1naWFudCc6IHsgZmlsbDogJyNmZjk2NWEnLCBnbG93OiAncmdiYSgyNTUsIDE1MCwgOTAsIDAuNjUpJyB9LFxufTtcblxuY29uc3QgTUlOX0xPR19BVSA9IDAuMDA4O1xuY29uc3QgTUFYX0xPR19BVSA9IDg1O1xuY29uc3QgTUFYX0xJTkVBUl9BVSA9IDYuMjtcblxuZXhwb3J0IGZ1bmN0aW9uIGF1VG9Ob3JtYWxpemVkKGF1OiBudW1iZXIsIGxvZ0JsZW5kOiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoTUlOX0xPR19BVSwgYXUpO1xuICBjb25zdCBsb2dOb3JtID1cbiAgICAoTWF0aC5sb2cxMChjbGFtcGVkKSAtIE1hdGgubG9nMTAoTUlOX0xPR19BVSkpIC9cbiAgICAoTWF0aC5sb2cxMChNQVhfTE9HX0FVKSAtIE1hdGgubG9nMTAoTUlOX0xPR19BVSkpO1xuICBjb25zdCBsaW5Ob3JtID0gTWF0aC5taW4oMS4wMywgY2xhbXBlZCAvIE1BWF9MSU5FQVJfQVUpO1xuICByZXR1cm4gbGluTm9ybSAqICgxIC0gbG9nQmxlbmQpICsgbG9nTm9ybSAqIGxvZ0JsZW5kO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbm9ybWFsaXplZFRvQnVpbGRlckFVKG5vcm06IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLjAzLCBNYXRoLm1pbigwLjk3LCBub3JtKSk7XG4gIGNvbnN0IG1pbkxvZyA9IE1hdGgubG9nMTAoMC4wMik7XG4gIGNvbnN0IG1heExvZyA9IE1hdGgubG9nMTAoMTQuMCk7XG4gIHJldHVybiBNYXRoLnBvdygxMCwgbWluTG9nICsgY2xhbXBlZCAqIChtYXhMb2cgLSBtaW5Mb2cpKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJ1aWxkZXJBVVRvTm9ybWFsaXplZChhdTogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgbWluTG9nID0gTWF0aC5sb2cxMCgwLjAyKTtcbiAgY29uc3QgbWF4TG9nID0gTWF0aC5sb2cxMCgxNC4wKTtcbiAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDAuMDIsIE1hdGgubWluKDE0LjAsIGF1KSk7XG4gIHJldHVybiAoTWF0aC5sb2cxMChjbGFtcGVkKSAtIG1pbkxvZykgLyAobWF4TG9nIC0gbWluTG9nKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBsYW5ldERpc3BsYXlSYWRpdXMocmFkaXVzRWFydGg6IG51bWJlciwgY29tcGFjdCA9IGZhbHNlKTogbnVtYmVyIHtcbiAgY29uc3QgYmFzZSA9IDMuOCArIE1hdGgubG9nMihNYXRoLm1heCgwLjQsIHJhZGl1c0VhcnRoKSArIDAuNikgKiAzLjE7XG4gIHJldHVybiBjb21wYWN0ID8gTWF0aC5tYXgoMy41LCBNYXRoLm1pbigxMy41LCBiYXNlICogMC44OCkpIDogTWF0aC5tYXgoNC41LCBNYXRoLm1pbigxOCwgYmFzZSkpO1xufVxuXG5pbnRlcmZhY2UgU3RhckRvdCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBCbHVlcHJpbnRDYW52YXNSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBzdGFyczogU3RhckRvdFtdID0gW107XG4gIHB1YmxpYyB3aWR0aCA9IDEyODA7XG4gIHB1YmxpYyBoZWlnaHQgPSA3MjA7XG4gIHB1YmxpYyBkcHIgPSAxO1xuXG4gIC8vIEhpdGJveGVzIGNhY2hlZCBlYWNoIGZyYW1lIGZvciBwb2ludGVyIGludGVyYWN0aW9uXG4gIHB1YmxpYyBjaGFydFJvd1JlY3RzOiBBcnJheTx7XG4gICAgaW5kZXg6IG51bWJlcjtcbiAgICBzeXN0ZW1JZDogc3RyaW5nO1xuICAgIHg6IG51bWJlcjtcbiAgICB5OiBudW1iZXI7XG4gICAgdzogbnVtYmVyO1xuICAgIGg6IG51bWJlcjtcbiAgfT4gPSBbXTtcbiAgcHVibGljIHBsYW5ldEhpdHM6IFBsYW5ldEhpdFtdID0gW107XG4gIHB1YmxpYyBidWlsZGVyQ2VudGVyID0geyB4OiA2NDAsIHk6IDM2MCwgbWF4UmFkaXVzOiAyNDAgfTtcbiAgcHVibGljIGJ1aWxkZXJQbGFuZXRIaXRzOiBBcnJheTx7IGlkOiBzdHJpbmc7IHg6IG51bWJlcjsgeTogbnVtYmVyOyByOiBudW1iZXIgfT4gPSBbXTtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGFjcXVpcmUgMkQgY2FudmFzIGNvbnRleHQnKTtcbiAgICB9XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gICAgdGhpcy5pbml0U3RhcnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdFN0YXJzKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDg1OyBpKyspIHtcbiAgICAgIHRoaXMuc3RhcnMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHI6IDAuNiArIE1hdGgucmFuZG9tKCkgKiAxLjQsXG4gICAgICAgIGFscGhhOiAwLjE1ICsgTWF0aC5yYW5kb20oKSAqIDAuNDUsXG4gICAgICAgIHNwZWVkOiAwLjQgKyBNYXRoLnJhbmRvbSgpICogMS40LFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlc2l6ZSh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMud2lkdGggPSBNYXRoLm1heCgzMjAsIHdpZHRoKTtcbiAgICB0aGlzLmhlaWdodCA9IE1hdGgubWF4KDI0MCwgaGVpZ2h0KTtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuc3R5bGUud2lkdGggPSBgJHt0aGlzLndpZHRofXB4YDtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS5oZWlnaHQgPSBgJHt0aGlzLmhlaWdodH1weGA7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKHN0YXRlOiBSZW5kZXJDb250ZXh0U3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zY2FsZSh0aGlzLmRwciwgdGhpcy5kcHIpO1xuXG4gICAgdGhpcy5jaGFydFJvd1JlY3RzID0gW107XG4gICAgdGhpcy5wbGFuZXRIaXRzID0gW107XG4gICAgdGhpcy5idWlsZGVyUGxhbmV0SGl0cyA9IFtdO1xuXG4gICAgdGhpcy5kcmF3QmFja2Ryb3AoY3R4LCBzdGF0ZS5zaW1UaW1lKTtcblxuICAgIGlmIChzdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScgfHwgc3RhdGUubW9kZSA9PT0gJ2NoYXJ0JyB8fCBzdGF0ZS5tb2RlID09PSAndHV0b3JpYWwnKSB7XG4gICAgICB0aGlzLmRyYXdNdWx0aVJvd0NoYXJ0KGN0eCwgc3RhdGUpO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUubW9kZSA9PT0gJ2NvbXBhcmUnKSB7XG4gICAgICB0aGlzLmRyYXdDb21wYXJlVmlldyhjdHgsIHN0YXRlKTtcbiAgICB9IGVsc2UgaWYgKHN0YXRlLm1vZGUgPT09ICdidWlsZGVyJykge1xuICAgICAgdGhpcy5kcmF3QnVpbGRlclZpZXcoY3R4LCBzdGF0ZSk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JhY2tkcm9wKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzaW1UaW1lOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5oZWlnaHQ7XG4gICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCh3ICogMC41LCBoICogMC4zNSwgNDAsIHcgKiAwLjUsIGggKiAwLjUsIE1hdGgubWF4KHcsIGgpICogMC44NSk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJyMwZDFiMzMnKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLjU1LCAnIzA4MTEyMicpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMDQwOTE0Jyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gU3VidGxlIGJsdWVwcmludCBncmlkXG4gICAgY29uc3QgZ3JpZFN0ZXAgPSB3IDwgNjAwID8gMzYgOiA0ODtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg3NywgMjI1LCAyNTUsIDAuMDQ1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IHggPSAwOyB4IDw9IHc7IHggKz0gZ3JpZFN0ZXApIHtcbiAgICAgIGN0eC5tb3ZlVG8oeCArIDAuNSwgMCk7XG4gICAgICBjdHgubGluZVRvKHggKyAwLjUsIGgpO1xuICAgIH1cbiAgICBmb3IgKGxldCB5ID0gMDsgeSA8PSBoOyB5ICs9IGdyaWRTdGVwKSB7XG4gICAgICBjdHgubW92ZVRvKDAsIHkgKyAwLjUpO1xuICAgICAgY3R4LmxpbmVUbyh3LCB5ICsgMC41KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gVHdpbmtsaW5nIGRpc3RhbnQgc3RhcnNcbiAgICBmb3IgKGNvbnN0IHN0IG9mIHRoaXMuc3RhcnMpIHtcbiAgICAgIGNvbnN0IGEgPSBzdC5hbHBoYSAqICgwLjY1ICsgMC4zNSAqIE1hdGguc2luKHNpbVRpbWUgKiBzdC5zcGVlZCArIHN0LnBoYXNlKSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjEwLCAyMzgsIDI1NSwgJHthLnRvRml4ZWQoMyl9KWA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHN0LnggKiB3LCBzdC55ICogaCwgc3QuciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdNdWx0aVJvd0NoYXJ0KGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzdGF0ZTogUmVuZGVyQ29udGV4dFN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgaXNOYXJyb3cgPSB0aGlzLndpZHRoIDwgNjgwO1xuICAgIGNvbnN0IHRvcFkgPSBzdGF0ZS50b3BJbnNldCArIDMyO1xuICAgIGNvbnN0IGJvdHRvbVkgPSB0aGlzLmhlaWdodCAtIHN0YXRlLmJvdHRvbUluc2V0O1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDE4MCwgYm90dG9tWSAtIHRvcFkpO1xuXG4gICAgY29uc3QgcGFkWCA9IGlzTmFycm93ID8gMTIgOiAyNDtcbiAgICBjb25zdCBsYWJlbFcgPSBpc05hcnJvdyA/IDExMiA6IDE4NTtcbiAgICBjb25zdCBtZXRyaWNXID0gdGhpcy53aWR0aCA+PSA5NjAgPyAxODUgOiAwO1xuICAgIGNvbnN0IHRyYWNrWCA9IHBhZFggKyBsYWJlbFc7XG4gICAgY29uc3QgdHJhY2tXID0gTWF0aC5tYXgoMTYwLCB0aGlzLndpZHRoIC0gcGFkWCAqIDIgLSBsYWJlbFcgLSBtZXRyaWNXKTtcblxuICAgIC8vIEF4aXMgbWFya2VycyBhdCB0b3Agb2YgY2hhcnRcbiAgICBjb25zdCBtYXJrZXJzID1cbiAgICAgIHN0YXRlLmxvZ0JsZW5kID4gMC41XG4gICAgICAgID8gW1xuICAgICAgICAgICAgeyBhdTogMC4wMiwgbGFiZWw6ICcwLjAyIEFVJywgbWFqb3I6IGZhbHNlIH0sXG4gICAgICAgICAgICB7IGF1OiAwLjEsIGxhYmVsOiAnMC4xIEFVJywgbWFqb3I6IGZhbHNlIH0sXG4gICAgICAgICAgICB7IGF1OiBNRVJDVVJZX09SQklUX0FVLCBsYWJlbDogJ01FUkNVUlkgMC4zOScsIG1ham9yOiB0cnVlIH0sXG4gICAgICAgICAgICB7IGF1OiBFQVJUSF9PUkJJVF9BVSwgbGFiZWw6ICcxIEFVJywgbWFqb3I6IGZhbHNlIH0sXG4gICAgICAgICAgICB7IGF1OiBKVVBJVEVSX09SQklUX0FVLCBsYWJlbDogJ0pVUElURVIgNS4yIEFVJywgbWFqb3I6IGZhbHNlIH0sXG4gICAgICAgICAgICB7IGF1OiAzMCwgbGFiZWw6ICczMCBBVScsIG1ham9yOiBmYWxzZSB9LFxuICAgICAgICAgIF1cbiAgICAgICAgOiBbXG4gICAgICAgICAgICB7IGF1OiBNRVJDVVJZX09SQklUX0FVLCBsYWJlbDogJ01FUkNVUlkgMC4zOScsIG1ham9yOiB0cnVlIH0sXG4gICAgICAgICAgICB7IGF1OiBFQVJUSF9PUkJJVF9BVSwgbGFiZWw6ICcxIEFVJywgbWFqb3I6IGZhbHNlIH0sXG4gICAgICAgICAgICB7IGF1OiAyLjUsIGxhYmVsOiAnMi41IEFVJywgbWFqb3I6IGZhbHNlIH0sXG4gICAgICAgICAgICB7IGF1OiBKVVBJVEVSX09SQklUX0FVLCBsYWJlbDogJ0pVUElURVIgNS4yIEFVJywgbWFqb3I6IGZhbHNlIH0sXG4gICAgICAgICAgXTtcblxuICAgIC8vIERyYXcgdmVydGljYWwgZ3JpZCByZWZlcmVuY2UgbGluZXMgYWNyb3NzIGNoYXJ0IGFyZWFcbiAgICBjdHguc2F2ZSgpO1xuICAgIGZvciAoY29uc3QgbSBvZiBtYXJrZXJzKSB7XG4gICAgICBjb25zdCBub3JtID0gYXVUb05vcm1hbGl6ZWQobS5hdSwgc3RhdGUubG9nQmxlbmQpO1xuICAgICAgaWYgKG5vcm0gPCAwIHx8IG5vcm0gPiAxKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IG14ID0gdHJhY2tYICsgbm9ybSAqIHRyYWNrVztcblxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgaWYgKG0ubWFqb3IpIHtcbiAgICAgICAgY3R4LnNldExpbmVEYXNoKFs2LCA1XSk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9XG4gICAgICAgICAgc3RhdGUudHV0b3JpYWxIaWdobGlnaHQgPT09ICdtZXJjdXJ5J1xuICAgICAgICAgICAgPyAncmdiYSgyNTUsIDIwMCwgNzUsIDAuOTUpJ1xuICAgICAgICAgICAgOiAncmdiYSgyNTUsIDE4NCwgNzcsIDAuNjUpJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IHN0YXRlLnR1dG9yaWFsSGlnaGxpZ2h0ID09PSAnbWVyY3VyeScgPyAyLjUgOiAxLjY7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjdHguc2V0TGluZURhc2goWzIsIDZdKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTEwLCAxNzUsIDIyNSwgMC4xOCknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAgIH1cbiAgICAgIGN0eC5tb3ZlVG8obXgsIHRvcFkgLSA4KTtcbiAgICAgIGN0eC5saW5lVG8obXgsIGJvdHRvbVkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgICAgLy8gVG9wIGF4aXMgbGFiZWxcbiAgICAgIGN0eC5mb250ID0gbS5tYWpvclxuICAgICAgICA/ICc3MDAgMTBweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnXG4gICAgICAgIDogJzQwMCAxMHB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBpZiAobS5tYWpvcikge1xuICAgICAgICBjb25zdCBwaWxsVyA9IGlzTmFycm93ID8gOTQgOiAxMDQ7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTUsIDE3NCwgNTgsIDAuMTgpJztcbiAgICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBteCAtIHBpbGxXIC8gMiwgdG9wWSAtIDI2LCBwaWxsVywgMTgsIDYpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDE4NCwgNzcsIDAuNyknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmQwODAnO1xuICAgICAgICBjdHguZmlsbFRleHQobS5sYWJlbCwgbXgsIHRvcFkgLSAxMyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTU1LCAxOTgsIDIzMiwgMC43OCknO1xuICAgICAgICBjdHguZmlsbFRleHQobS5sYWJlbCwgbXgsIHRvcFkgLSAxMyk7XG4gICAgICB9XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBDb21wdXRlIHJvdyBsYXlvdXRcbiAgICBjb25zdCBzeXN0ZW1zID0gc3RhdGUuc3lzdGVtcztcbiAgICBjb25zdCBiYXNlUm93SCA9IHN0YXRlLm1vZGUgPT09ICd0dXRvcmlhbCcgPyBNYXRoLm1pbigxMDQsIGF2YWlsSCAvIDIgLSAxMikgOiBpc05hcnJvdyA/IDU0IDogNTY7XG4gICAgY29uc3QgZ2FwID0gc3RhdGUubW9kZSA9PT0gJ3R1dG9yaWFsJyA/IDE0IDogNjtcbiAgICBjb25zdCB0b3RhbENvbnRlbnRIID0gc3lzdGVtcy5sZW5ndGggKiAoYmFzZVJvd0ggKyBnYXApO1xuICAgIHN0YXRlLm1heFNjcm9sbFkgPSBNYXRoLm1heCgwLCB0b3RhbENvbnRlbnRIIC0gYXZhaWxIICsgMTYpO1xuICAgIGNvbnN0IHNjcm9sbFkgPSBNYXRoLm1heCgwLCBNYXRoLm1pbihzdGF0ZS5zY3JvbGxZLCBzdGF0ZS5tYXhTY3JvbGxZKSk7XG5cbiAgICAvLyBDbGlwIHJvd3MgcmVnaW9uXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJlY3QoMCwgdG9wWSAtIDIsIHRoaXMud2lkdGgsIGF2YWlsSCArIDQpO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICBzeXN0ZW1zLmZvckVhY2goKHN5cywgaWR4KSA9PiB7XG4gICAgICBjb25zdCB5ID0gdG9wWSArIGlkeCAqIChiYXNlUm93SCArIGdhcCkgLSBzY3JvbGxZO1xuICAgICAgaWYgKHkgKyBiYXNlUm93SCA8IHRvcFkgLSAxMCB8fCB5ID4gYm90dG9tWSArIDEwKSByZXR1cm47XG5cbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSBzeXMuaWQgPT09IHN0YXRlLnNlbGVjdGVkU3lzdGVtSWQgJiYgc3RhdGUuc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgICBjb25zdCBpc0RyYWdnaW5nID0gc3RhdGUuZHJhZ1Jvd0luZGV4ID09PSBpZHg7XG4gICAgICBjb25zdCBpc0Ryb3BUYXJnZXQgPSBzdGF0ZS5kcmFnSG92ZXJJbmRleCA9PT0gaWR4ICYmIHN0YXRlLmRyYWdSb3dJbmRleCAhPT0gbnVsbCAmJiBzdGF0ZS5kcmFnUm93SW5kZXggIT09IGlkeDtcblxuICAgICAgdGhpcy5jaGFydFJvd1JlY3RzLnB1c2goe1xuICAgICAgICBpbmRleDogaWR4LFxuICAgICAgICBzeXN0ZW1JZDogc3lzLmlkLFxuICAgICAgICB4OiBwYWRYLFxuICAgICAgICB5LFxuICAgICAgICB3OiB0aGlzLndpZHRoIC0gcGFkWCAqIDIsXG4gICAgICAgIGg6IGJhc2VSb3dILFxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuZHJhd1N5c3RlbVJvdyhjdHgsIHN5cywge1xuICAgICAgICB4OiBwYWRYLFxuICAgICAgICB5LFxuICAgICAgICB3OiB0aGlzLndpZHRoIC0gcGFkWCAqIDIsXG4gICAgICAgIGg6IGJhc2VSb3dILFxuICAgICAgICBsYWJlbFcsXG4gICAgICAgIHRyYWNrWCxcbiAgICAgICAgdHJhY2tXLFxuICAgICAgICBtZXRyaWNXLFxuICAgICAgICBpc1NlbGVjdGVkLFxuICAgICAgICBpc0RyYWdnaW5nLFxuICAgICAgICBpc0Ryb3BUYXJnZXQsXG4gICAgICAgIGlzQ2xhc3NpZmllZDogQm9vbGVhbihzdGF0ZS5jbGFzc2lmaWVkU3lzdGVtc1tzeXMuaWRdKSxcbiAgICAgICAgbG9nQmxlbmQ6IHN0YXRlLmxvZ0JsZW5kLFxuICAgICAgICBzaW1UaW1lOiBzdGF0ZS5zaW1UaW1lLFxuICAgICAgICBzZWxlY3RlZFBsYW5ldElkOiBzdGF0ZS5zZWxlY3RlZFBsYW5ldElkLFxuICAgICAgICBoaWdobGlnaHRQbGFuZXRzOiBzdGF0ZS50dXRvcmlhbEhpZ2hsaWdodCA9PT0gJ3BsYW5ldCcgJiYgQm9vbGVhbihzeXMuaXNQcmFjdGljZSksXG4gICAgICAgIGlzTmFycm93LFxuICAgICAgICBpbnRlcmFjdGl2ZTogc3RhdGUuc2NyZWVuID09PSAncGxheWluZycsXG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIERyYXcgZmxvYXRpbmcgZ2hvc3Qgcm93IGlmIGRyYWdnaW5nXG4gICAgaWYgKHN0YXRlLmRyYWdSb3dJbmRleCAhPT0gbnVsbCAmJiBzeXN0ZW1zW3N0YXRlLmRyYWdSb3dJbmRleF0pIHtcbiAgICAgIGNvbnN0IHN5cyA9IHN5c3RlbXNbc3RhdGUuZHJhZ1Jvd0luZGV4XTtcbiAgICAgIGNvbnN0IGdob3N0WSA9IE1hdGgubWF4KHRvcFksIE1hdGgubWluKGJvdHRvbVkgLSBiYXNlUm93SCwgc3RhdGUuZHJhZ1BvaW50ZXJZIC0gYmFzZVJvd0ggLyAyKSk7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC45MjtcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9ICdyZ2JhKDc3LCAyMjUsIDI1NSwgMC40NSknO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxODtcbiAgICAgIHRoaXMuZHJhd1N5c3RlbVJvdyhjdHgsIHN5cywge1xuICAgICAgICB4OiBwYWRYICsgNCxcbiAgICAgICAgeTogZ2hvc3RZLFxuICAgICAgICB3OiB0aGlzLndpZHRoIC0gcGFkWCAqIDIgLSA4LFxuICAgICAgICBoOiBiYXNlUm93SCxcbiAgICAgICAgbGFiZWxXLFxuICAgICAgICB0cmFja1gsXG4gICAgICAgIHRyYWNrVyxcbiAgICAgICAgbWV0cmljVyxcbiAgICAgICAgaXNTZWxlY3RlZDogdHJ1ZSxcbiAgICAgICAgaXNEcmFnZ2luZzogZmFsc2UsXG4gICAgICAgIGlzRHJvcFRhcmdldDogZmFsc2UsXG4gICAgICAgIGlzQ2xhc3NpZmllZDogQm9vbGVhbihzdGF0ZS5jbGFzc2lmaWVkU3lzdGVtc1tzeXMuaWRdKSxcbiAgICAgICAgbG9nQmxlbmQ6IHN0YXRlLmxvZ0JsZW5kLFxuICAgICAgICBzaW1UaW1lOiBzdGF0ZS5zaW1UaW1lLFxuICAgICAgICBzZWxlY3RlZFBsYW5ldElkOiBudWxsLFxuICAgICAgICBoaWdobGlnaHRQbGFuZXRzOiBmYWxzZSxcbiAgICAgICAgaXNOYXJyb3csXG4gICAgICAgIGludGVyYWN0aXZlOiBmYWxzZSxcbiAgICAgIH0pO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gU3VidGxlIHNjcm9sbCBpbmRpY2F0b3IgaWYgc2Nyb2xsYWJsZVxuICAgIGlmIChzdGF0ZS5tYXhTY3JvbGxZID4gNCAmJiBzdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3QgYmFySCA9IE1hdGgubWF4KDMyLCAoYXZhaWxIIC8gdG90YWxDb250ZW50SCkgKiBhdmFpbEgpO1xuICAgICAgY29uc3QgYmFyWSA9IHRvcFkgKyAoc2Nyb2xsWSAvIHN0YXRlLm1heFNjcm9sbFkpICogKGF2YWlsSCAtIGJhckgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDc3LCAyMjUsIDI1NSwgMC4yOCknO1xuICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCB0aGlzLndpZHRoIC0gOCwgYmFyWSwgNCwgYmFySCwgMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N5c3RlbVJvdyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzeXM6IFN0YXJTeXN0ZW1EYXRhLFxuICAgIG9wdHM6IHtcbiAgICAgIHg6IG51bWJlcjtcbiAgICAgIHk6IG51bWJlcjtcbiAgICAgIHc6IG51bWJlcjtcbiAgICAgIGg6IG51bWJlcjtcbiAgICAgIGxhYmVsVzogbnVtYmVyO1xuICAgICAgdHJhY2tYOiBudW1iZXI7XG4gICAgICB0cmFja1c6IG51bWJlcjtcbiAgICAgIG1ldHJpY1c6IG51bWJlcjtcbiAgICAgIGlzU2VsZWN0ZWQ6IGJvb2xlYW47XG4gICAgICBpc0RyYWdnaW5nOiBib29sZWFuO1xuICAgICAgaXNEcm9wVGFyZ2V0OiBib29sZWFuO1xuICAgICAgaXNDbGFzc2lmaWVkOiBib29sZWFuO1xuICAgICAgbG9nQmxlbmQ6IG51bWJlcjtcbiAgICAgIHNpbVRpbWU6IG51bWJlcjtcbiAgICAgIHNlbGVjdGVkUGxhbmV0SWQ6IHN0cmluZyB8IG51bGw7XG4gICAgICBoaWdobGlnaHRQbGFuZXRzOiBib29sZWFuO1xuICAgICAgaXNOYXJyb3c6IGJvb2xlYW47XG4gICAgICBpbnRlcmFjdGl2ZTogYm9vbGVhbjtcbiAgICB9XG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHsgeCwgeSwgdywgaCwgdHJhY2tYLCB0cmFja1csIG1ldHJpY1cgfSA9IG9wdHM7XG4gICAgY29uc3QgbWlkWSA9IHkgKyBoICogMC41O1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBpZiAob3B0cy5pc0RyYWdnaW5nKSBjdHguZ2xvYmFsQWxwaGEgPSAwLjI1O1xuXG4gICAgLy8gUm93IGNhcmQgYmFja2dyb3VuZFxuICAgIGN0eC5maWxsU3R5bGUgPSBvcHRzLmlzRHJvcFRhcmdldFxuICAgICAgPyAncmdiYSg3NywgMjI1LCAyNTUsIDAuMiknXG4gICAgICA6IG9wdHMuaXNTZWxlY3RlZFxuICAgICAgPyAncmdiYSgyNCwgNTIsIDkyLCAwLjc4KSdcbiAgICAgIDogc3lzLmlzU29sYXJSZWZlcmVuY2VcbiAgICAgID8gJ3JnYmEoMzQsIDQ2LCA3NCwgMC42NiknXG4gICAgICA6ICdyZ2JhKDEzLCAyNSwgNDgsIDAuNjIpJztcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHgsIHksIHcsIGgsIDEwKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gb3B0cy5pc0Ryb3BUYXJnZXRcbiAgICAgID8gJyM0ZGUxZmYnXG4gICAgICA6IG9wdHMuaXNTZWxlY3RlZFxuICAgICAgPyAncmdiYSg3NywgMjI1LCAyNTUsIDAuOCknXG4gICAgICA6IHN5cy5pc1NvbGFyUmVmZXJlbmNlXG4gICAgICA/ICdyZ2JhKDI1NSwgMjAwLCA5NSwgMC40NSknXG4gICAgICA6ICdyZ2JhKDkyLCAxNTQsIDIxNCwgMC4yMiknO1xuICAgIGN0eC5saW5lV2lkdGggPSBvcHRzLmlzRHJvcFRhcmdldCB8fCBvcHRzLmlzU2VsZWN0ZWQgPyAxLjYgOiAxO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIERyYWcgZ3JpcCBkb3RzXG4gICAgaWYgKG9wdHMuaW50ZXJhY3RpdmUpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNDAsIDE4NSwgMjI1LCAwLjQ1KSc7XG4gICAgICBmb3IgKGxldCBneSA9IC02OyBneSA8PSA2OyBneSArPSA2KSB7XG4gICAgICAgIGN0eC5maWxsUmVjdCh4ICsgOCwgbWlkWSArIGd5IC0gMSwgMiwgMik7XG4gICAgICAgIGN0eC5maWxsUmVjdCh4ICsgMTIsIG1pZFkgKyBneSAtIDEsIDIsIDIpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFN0YXIgZ2xvdyBpY29uXG4gICAgY29uc3Qgc3RhclggPSB4ICsgKG9wdHMuaXNOYXJyb3cgPyAyNCA6IDMwKTtcbiAgICBjb25zdCBzdGFyR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChzdGFyWCwgbWlkWSwgMSwgc3RhclgsIG1pZFksIDExKTtcbiAgICBzdGFyR3JhZC5hZGRDb2xvclN0b3AoMCwgJyNmZmZmZmYnKTtcbiAgICBzdGFyR3JhZC5hZGRDb2xvclN0b3AoMC4zNSwgc3lzLnN0YXJDb2xvcik7XG4gICAgc3RhckdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDAsMCwwLDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHN0YXJHcmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHN0YXJYLCBtaWRZLCAxMSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBTeXN0ZW0gTmFtZSAmIFN1YnRpdGxlXG4gICAgY29uc3QgdGV4dFggPSBzdGFyWCArIDE0O1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LmZvbnQgPSBvcHRzLmlzTmFycm93XG4gICAgICA/ICc3MDAgMTJweCBcIkNoYWtyYVBldGNoXCIsIHNhbnMtc2VyaWYnXG4gICAgICA6ICc3MDAgMTRweCBcIkNoYWtyYVBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC5maWxsU3R5bGUgPSBzeXMuaXNTb2xhclJlZmVyZW5jZSA/ICcjZmZlMDk5JyA6ICcjZWFmNGZmJztcbiAgICBjdHguZmlsbFRleHQoc3lzLm5hbWUsIHRleHRYLCBtaWRZIC0gMyk7XG5cbiAgICBjdHguZm9udCA9ICc0MDAgMTBweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSBvcHRzLmlzQ2xhc3NpZmllZCA/ICcjNjNmNWIyJyA6ICdyZ2JhKDE1NSwgMTk1LCAyMzIsIDAuNzIpJztcbiAgICBjb25zdCBzdWJMYWJlbCA9IG9wdHMuaXNDbGFzc2lmaWVkXG4gICAgICA/IGBcdTI3MTMgJHtzeXMucGxhbmV0cy5sZW5ndGh9IHBsYW5ldHNgXG4gICAgICA6IHN5cy5pc1NvbGFyUmVmZXJlbmNlXG4gICAgICA/IGBSRUYgXHUyMDIyICR7c3lzLnBsYW5ldHMubGVuZ3RofSBwbGFuZXRzYFxuICAgICAgOiBgJHtzeXMucGxhbmV0cy5sZW5ndGh9IHBsYW5ldHNgO1xuICAgIGN0eC5maWxsVGV4dChzdWJMYWJlbCwgdGV4dFgsIG1pZFkgKyAxMik7XG5cbiAgICAvLyBIb3Jpem9udGFsIG9yYml0YWwgcnVsZXIgYmFzZWxpbmVcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMjUsIDE4NSwgMjM1LCAwLjI1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh0cmFja1gsIG1pZFkpO1xuICAgIGN0eC5saW5lVG8odHJhY2tYICsgdHJhY2tXLCBtaWRZKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBSZXNvbmFuY2UgYXJjcyBiZXR3ZWVuIGFkamFjZW50IHJlc29uYW50IHBsYW5ldHNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN5cy5wbGFuZXRzLmxlbmd0aCAtIDE7IGkrKykge1xuICAgICAgY29uc3QgcDEgPSBzeXMucGxhbmV0c1tpXTtcbiAgICAgIGNvbnN0IHAyID0gc3lzLnBsYW5ldHNbaSArIDFdO1xuICAgICAgY29uc3QgbjEgPSBhdVRvTm9ybWFsaXplZChwMS5kaXN0YW5jZUFVLCBvcHRzLmxvZ0JsZW5kKTtcbiAgICAgIGNvbnN0IG4yID0gYXVUb05vcm1hbGl6ZWQocDIuZGlzdGFuY2VBVSwgb3B0cy5sb2dCbGVuZCk7XG4gICAgICBpZiAobjEgPiAxIHx8IG4yID4gMSkgY29udGludWU7XG4gICAgICBjb25zdCByYXRpbyA9IHAyLnBlcmlvZERheXMgLyBNYXRoLm1heCgwLjEsIHAxLnBlcmlvZERheXMpO1xuICAgICAgaWYgKE1hdGguYWJzKHJhdGlvIC0gMS41KSA8IDAuMDYgfHwgTWF0aC5hYnMocmF0aW8gLSAxLjMzMykgPCAwLjA1IHx8IE1hdGguYWJzKHJhdGlvIC0gMi4wKSA8IDAuMDgpIHtcbiAgICAgICAgY29uc3QgeDEgPSB0cmFja1ggKyBuMSAqIHRyYWNrVztcbiAgICAgICAgY29uc3QgeDIgPSB0cmFja1ggKyBuMiAqIHRyYWNrVztcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoOTksIDI0NSwgMTc4LCAwLjM4KSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyh4MSwgbWlkWSAtIDUpO1xuICAgICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygoeDEgKyB4MikgKiAwLjUsIG1pZFkgLSAxOCwgeDIsIG1pZFkgLSA1KTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERyYXcgcGxhbmV0cyBhbG9uZyB0cmFja1xuICAgIGxldCBvZmZzY2FsZUNvdW50ID0gMDtcbiAgICBmb3IgKGNvbnN0IHAgb2Ygc3lzLnBsYW5ldHMpIHtcbiAgICAgIGNvbnN0IG5vcm0gPSBhdVRvTm9ybWFsaXplZChwLmRpc3RhbmNlQVUsIG9wdHMubG9nQmxlbmQpO1xuICAgICAgaWYgKG5vcm0gPiAxLjApIHtcbiAgICAgICAgb2Zmc2NhbGVDb3VudCsrO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHB4ID0gdHJhY2tYICsgbm9ybSAqIHRyYWNrVztcbiAgICAgIC8vIFN1YnRsZSBvcmJpdGFsIGJvYmJpbmcgdG8gc2hvdyBsaXZlIG1vdGlvbiB3aXRob3V0IGxvc2luZyBBVSBwb3NpdGlvblxuICAgICAgY29uc3Qgc3BlZWQgPSBNYXRoLm1pbigyLjgsIDAuNDUgLyBNYXRoLnBvdyhNYXRoLm1heCgwLjAyLCBwLmRpc3RhbmNlQVUpLCAwLjM1KSk7XG4gICAgICBjb25zdCBweSA9IG1pZFkgKyBNYXRoLnNpbihvcHRzLnNpbVRpbWUgKiBzcGVlZCArIHAucGhhc2UpICogTWF0aC5taW4oNywgaCAqIDAuMTIpO1xuICAgICAgY29uc3QgcHIgPSBwbGFuZXREaXNwbGF5UmFkaXVzKHAucmFkaXVzRWFydGgsIGggPCA2MCk7XG4gICAgICBjb25zdCBjb2wgPSBQTEFORVRfQ09MT1JTW3AudHlwZV07XG4gICAgICBjb25zdCBpc1BsYW5ldFNlbGVjdGVkID0gb3B0cy5zZWxlY3RlZFBsYW5ldElkID09PSBwLmlkO1xuXG4gICAgICAvLyBIaWdobGlnaHQgcHVsc2UgZHVyaW5nIHR1dG9yaWFsXG4gICAgICBpZiAob3B0cy5oaWdobGlnaHRQbGFuZXRzKSB7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4ob3B0cy5zaW1UaW1lICogNSk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDc3LCAyMjUsIDI1NSwgJHsoMC4zNSArIHB1bHNlICogMC41NSkudG9GaXhlZCgyKX0pYDtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuODtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHB4LCBweSwgcHIgKyA1ICsgcHVsc2UgKiA0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cblxuICAgICAgLy8gT3V0ZXIgZ2xvd1xuICAgICAgY29uc3QgZ2xvdyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChweCwgcHksIHByICogMC4yLCBweCwgcHksIHByICogMi4xKTtcbiAgICAgIGdsb3cuYWRkQ29sb3JTdG9wKDAsIGNvbC5nbG93KTtcbiAgICAgIGdsb3cuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDAsMCwwLDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ2xvdztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHgsIHB5LCBwciAqIDIuMSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gQ29yZSBwbGFuZXQgY2lyY2xlXG4gICAgICBjdHguZmlsbFN0eWxlID0gY29sLmZpbGw7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHB4LCBweSwgcHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIENyaXNwIHNwZWN1bGFyIHJpbVxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI1NSwyNTUsMjU1LDAuNDUpJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHggLSBwciAqIDAuMjgsIHB5IC0gcHIgKiAwLjI4LCBwciAqIDAuMzIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIGlmIChpc1BsYW5ldFNlbGVjdGVkKSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmZmZmZmJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhweCwgcHksIHByICsgNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG5cbiAgICAgIGlmIChvcHRzLmludGVyYWN0aXZlKSB7XG4gICAgICAgIHRoaXMucGxhbmV0SGl0cy5wdXNoKHsgc3lzdGVtSWQ6IHN5cy5pZCwgcGxhbmV0OiBwLCB4OiBweCwgeTogcHkgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKG9mZnNjYWxlQ291bnQgPiAwKSB7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTBweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZiODVjJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgICAgY3R4LmZpbGxUZXh0KGArJHtvZmZzY2FsZUNvdW50fSBvdXRlciBcdTIxOTJgLCB0cmFja1ggKyB0cmFja1cgLSA0LCBtaWRZIC0gMTApO1xuICAgIH1cblxuICAgIC8vIFJpZ2h0LWhhbmQgbWluaSBhcmNoaXRlY3R1cmUgbWV0cmljcyAob24gZGVza3RvcClcbiAgICBpZiAobWV0cmljVyA+IDApIHtcbiAgICAgIGNvbnN0IG14ID0gdHJhY2tYICsgdHJhY2tXICsgMTQ7XG4gICAgICBjb25zdCBiYXJXID0gNzI7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgICAgY3R4LmZvbnQgPSAnNDAwIDEwcHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNzAsIDIwNiwgMjM4LCAwLjg1KSc7XG4gICAgICBjdHguZmlsbFRleHQoJ01BU1MnLCBteCwgbWlkWSAtIDYpO1xuICAgICAgY3R4LmZpbGxUZXh0KCdTUEFDRScsIG14LCBtaWRZICsgMTIpO1xuXG4gICAgICAvLyBNYXNzIHVuaWZvcm1pdHkgYmFyXG4gICAgICB0aGlzLmRyYXdNaW5pQmFyKGN0eCwgbXggKyAzOCwgbWlkWSAtIDE0LCBiYXJXLCA4LCBzeXMubWV0cmljcy5tYXNzVW5pZm9ybWl0eSwgJyM0ZGUxZmYnKTtcbiAgICAgIC8vIFNwYWNpbmcgcmVndWxhcml0eSBiYXJcbiAgICAgIHRoaXMuZHJhd01pbmlCYXIoY3R4LCBteCArIDM4LCBtaWRZICsgNCwgYmFyVywgOCwgc3lzLm1ldHJpY3Muc3BhY2luZ1JlZ3VsYXJpdHksICcjNjNmNWIyJyk7XG5cbiAgICAgIC8vIE91dGVyIGdpYW50IHNoaWVsZCBpbmRpY2F0b3JcbiAgICAgIGNvbnN0IHNoaWVsZFggPSBteCArIDEyMjtcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMHB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICBjdHguZmlsbFN0eWxlID0gc3lzLm1ldHJpY3MuaGFzT3V0ZXJHaWFudCA/ICcjZmZiODVjJyA6ICdyZ2JhKDEzMCwgMTY1LCAyMDAsIDAuNDUpJztcbiAgICAgIGN0eC5maWxsVGV4dChzeXMubWV0cmljcy5oYXNPdXRlckdpYW50ID8gJ0dJQU5UJyA6ICdOTyBHTlQnLCBzaGllbGRYLCBtaWRZICsgMyk7XG4gICAgfVxuXG4gICAgaWYgKG9wdHMuaXNEcm9wVGFyZ2V0KSB7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTJweCBcIkNoYWtyYVBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjNGRlMWZmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dCgnRFJPUCBUTyBDT01QQVJFIFNJREUtQlktU0lERScsIHRyYWNrWCArIHRyYWNrVyAqIDAuNSwgbWlkWSArIDQpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDb21wYXJlVmlldyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc3RhdGU6IFJlbmRlckNvbnRleHRTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IHRvcFkgPSBzdGF0ZS50b3BJbnNldCArIDEwO1xuICAgIGNvbnN0IGJvdHRvbVkgPSB0aGlzLmhlaWdodCAtIHN0YXRlLmJvdHRvbUluc2V0O1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDIyMCwgYm90dG9tWSAtIHRvcFkpO1xuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSB0aGlzLndpZHRoIDwgNzIwO1xuXG4gICAgLy8gUmVzZXJ2ZSBsb3dlciBzdHJpcCBmb3IgYWxpZ25lZCBkdWFsIGJsdWVwcmludCBydWxlclxuICAgIGNvbnN0IHJ1bGVySCA9IGlzUG9ydHJhaXQgPyAxMDggOiAxMTg7XG4gICAgY29uc3Qgb3JyZXJ5QXJlYUggPSBNYXRoLm1heCgxMzUsIGF2YWlsSCAtIHJ1bGVySCAtIDI2KTtcblxuICAgIGNvbnN0IHBhbmVsVyA9IGlzUG9ydHJhaXQgPyB0aGlzLndpZHRoIC0gMjQgOiAodGhpcy53aWR0aCAtIDQ4KSAqIDAuNTtcbiAgICBjb25zdCBwYW5lbEggPSBpc1BvcnRyYWl0ID8gKG9ycmVyeUFyZWFIIC0gMTApICogMC41IDogb3JyZXJ5QXJlYUg7XG5cbiAgICBjb25zdCBheCA9IGlzUG9ydHJhaXQgPyAxMiA6IDE2O1xuICAgIGNvbnN0IGF5ID0gdG9wWTtcbiAgICBjb25zdCBieCA9IGlzUG9ydHJhaXQgPyAxMiA6IDMyICsgcGFuZWxXO1xuICAgIGNvbnN0IGJ5ID0gaXNQb3J0cmFpdCA/IHRvcFkgKyBwYW5lbEggKyAxMCA6IHRvcFk7XG5cbiAgICB0aGlzLmRyYXdPcnJlcnlQYW5lbChjdHgsIHN0YXRlLmNvbXBhcmVBLCBheCwgYXksIHBhbmVsVywgcGFuZWxILCBzdGF0ZSwgJ1NZU1RFTSBBJyk7XG4gICAgdGhpcy5kcmF3T3JyZXJ5UGFuZWwoY3R4LCBzdGF0ZS5jb21wYXJlQiwgYngsIGJ5LCBwYW5lbFcsIHBhbmVsSCwgc3RhdGUsICdTWVNURU0gQicpO1xuXG4gICAgLy8gQWxpZ25lZCBob3Jpem9udGFsIGNvbXBhcmlzb24gdHJhY2tzIGF0IGJvdHRvbSBvZiBjYW52YXNcbiAgICBjb25zdCBydWxlclkgPSB0b3BZICsgb3JyZXJ5QXJlYUggKyAyMjtcbiAgICBjb25zdCBwYWRYID0gaXNQb3J0cmFpdCA/IDEyIDogMjQ7XG4gICAgY29uc3QgbGFiZWxXID0gaXNQb3J0cmFpdCA/IDk2IDogMTUwO1xuICAgIGNvbnN0IHRyYWNrWCA9IHBhZFggKyBsYWJlbFc7XG4gICAgY29uc3QgdHJhY2tXID0gTWF0aC5tYXgoMTUwLCB0aGlzLndpZHRoIC0gcGFkWCAqIDIgLSBsYWJlbFcpO1xuXG4gICAgLy8gRHJhdyBNZXJjdXJ5IGxpbmUgYWNyb3NzIGJvdGggYWxpZ25lZCByb3dzXG4gICAgY29uc3QgbWVyY05vcm0gPSBhdVRvTm9ybWFsaXplZChNRVJDVVJZX09SQklUX0FVLCBzdGF0ZS5sb2dCbGVuZCk7XG4gICAgaWYgKG1lcmNOb3JtID49IDAgJiYgbWVyY05vcm0gPD0gMSkge1xuICAgICAgY29uc3QgbXggPSB0cmFja1ggKyBtZXJjTm9ybSAqIHRyYWNrVztcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goWzUsIDRdKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMTg0LCA3NywgMC43OCknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8obXgsIHJ1bGVyWSAtIDIpO1xuICAgICAgY3R4LmxpbmVUbyhteCwgcnVsZXJZICsgcnVsZXJIKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTAsIDIwLCA0MCwgMC45KSc7XG4gICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIG14IC0gNTQsIHJ1bGVyWSAtIDE5LCAxMDgsIDE2LCA1KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDE4NCwgNzcsIDAuNjUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZDA4MCc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFRleHQoJ01FUkNVUlkgMC4zOSBBVScsIG14LCBydWxlclkgLSA4KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgY29uc3Qgcm93SCA9IE1hdGguZmxvb3IoKHJ1bGVySCAtIDgpIC8gMik7XG4gICAgdGhpcy5kcmF3U3lzdGVtUm93KGN0eCwgc3RhdGUuY29tcGFyZUEsIHtcbiAgICAgIHg6IHBhZFgsXG4gICAgICB5OiBydWxlclksXG4gICAgICB3OiB0aGlzLndpZHRoIC0gcGFkWCAqIDIsXG4gICAgICBoOiByb3dILFxuICAgICAgbGFiZWxXLFxuICAgICAgdHJhY2tYLFxuICAgICAgdHJhY2tXLFxuICAgICAgbWV0cmljVzogMCxcbiAgICAgIGlzU2VsZWN0ZWQ6IHRydWUsXG4gICAgICBpc0RyYWdnaW5nOiBmYWxzZSxcbiAgICAgIGlzRHJvcFRhcmdldDogZmFsc2UsXG4gICAgICBpc0NsYXNzaWZpZWQ6IEJvb2xlYW4oc3RhdGUuY2xhc3NpZmllZFN5c3RlbXNbc3RhdGUuY29tcGFyZUEuaWRdKSxcbiAgICAgIGxvZ0JsZW5kOiBzdGF0ZS5sb2dCbGVuZCxcbiAgICAgIHNpbVRpbWU6IHN0YXRlLnNpbVRpbWUsXG4gICAgICBzZWxlY3RlZFBsYW5ldElkOiBzdGF0ZS5zZWxlY3RlZFBsYW5ldElkLFxuICAgICAgaGlnaGxpZ2h0UGxhbmV0czogZmFsc2UsXG4gICAgICBpc05hcnJvdzogaXNQb3J0cmFpdCxcbiAgICAgIGludGVyYWN0aXZlOiB0cnVlLFxuICAgIH0pO1xuICAgIHRoaXMuZHJhd1N5c3RlbVJvdyhjdHgsIHN0YXRlLmNvbXBhcmVCLCB7XG4gICAgICB4OiBwYWRYLFxuICAgICAgeTogcnVsZXJZICsgcm93SCArIDYsXG4gICAgICB3OiB0aGlzLndpZHRoIC0gcGFkWCAqIDIsXG4gICAgICBoOiByb3dILFxuICAgICAgbGFiZWxXLFxuICAgICAgdHJhY2tYLFxuICAgICAgdHJhY2tXLFxuICAgICAgbWV0cmljVzogMCxcbiAgICAgIGlzU2VsZWN0ZWQ6IGZhbHNlLFxuICAgICAgaXNEcmFnZ2luZzogZmFsc2UsXG4gICAgICBpc0Ryb3BUYXJnZXQ6IGZhbHNlLFxuICAgICAgaXNDbGFzc2lmaWVkOiBCb29sZWFuKHN0YXRlLmNsYXNzaWZpZWRTeXN0ZW1zW3N0YXRlLmNvbXBhcmVCLmlkXSksXG4gICAgICBsb2dCbGVuZDogc3RhdGUubG9nQmxlbmQsXG4gICAgICBzaW1UaW1lOiBzdGF0ZS5zaW1UaW1lLFxuICAgICAgc2VsZWN0ZWRQbGFuZXRJZDogc3RhdGUuc2VsZWN0ZWRQbGFuZXRJZCxcbiAgICAgIGhpZ2hsaWdodFBsYW5ldHM6IGZhbHNlLFxuICAgICAgaXNOYXJyb3c6IGlzUG9ydHJhaXQsXG4gICAgICBpbnRlcmFjdGl2ZTogdHJ1ZSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd09ycmVyeVBhbmVsKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHN5czogU3RhclN5c3RlbURhdGEsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIHN0YXRlOiBSZW5kZXJDb250ZXh0U3RhdGUsXG4gICAgc2xvdFRhZzogc3RyaW5nXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDEwLCAyMCwgNDAsIDAuNzIpJztcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHgsIHksIHcsIGgsIDE0KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHN5cy5pc1NvbGFyUmVmZXJlbmNlXG4gICAgICA/ICdyZ2JhKDI1NSwgMjAwLCA5NSwgMC41KSdcbiAgICAgIDogJ3JnYmEoNzcsIDIyNSwgMjU1LCAwLjM1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCB4ICsgMSwgeSArIDEsIHcgLSAyLCBoIC0gMiwgMTMpO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICAvLyBIZWFkZXIgdGV4dCBpbnNpZGUgb3JyZXJ5IGJveFxuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyM0ZGUxZmYnO1xuICAgIGN0eC5maWxsVGV4dChzbG90VGFnLCB4ICsgMTIsIHkgKyAxOCk7XG5cbiAgICBjdHguZm9udCA9ICc3MDAgMTVweCBcIkNoYWtyYVBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2VlZjZmZic7XG4gICAgY3R4LmZpbGxUZXh0KHN5cy5uYW1lLCB4ICsgMTIsIHkgKyAzNik7XG5cbiAgICBjdHguZm9udCA9ICc0MDAgMTFweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNzAsIDIxMCwgMjQwLCAwLjgpJztcbiAgICBjdHguZmlsbFRleHQoXG4gICAgICBgVW5pZm9ybWl0eSAke3N5cy5tZXRyaWNzLm1hc3NVbmlmb3JtaXR5fSUgXHUyMDIyIFNwYWNpbmcgJHtzeXMubWV0cmljcy5zcGFjaW5nUmVndWxhcml0eX0lYCxcbiAgICAgIHggKyAxMixcbiAgICAgIHkgKyA1MlxuICAgICk7XG5cbiAgICBjb25zdCBjeCA9IHggKyB3ICogMC41O1xuICAgIGNvbnN0IGN5ID0geSArIGggKiAwLjU2O1xuICAgIGNvbnN0IG1heFIgPSBNYXRoLm1pbih3ICogMC40NCwgaCAqIDAuMzgpO1xuXG4gICAgLy8gUmVmZXJlbmNlIE1lcmN1cnkgT3JiaXQgcmluZ1xuICAgIGNvbnN0IG1lcmNSID0gYXVUb05vcm1hbGl6ZWQoTUVSQ1VSWV9PUkJJVF9BVSwgc3RhdGUubG9nQmxlbmQpICogbWF4UjtcbiAgICBpZiAobWVyY1IgPiA0ICYmIG1lcmNSIDw9IG1heFIgKiAxLjA1KSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFs1LCA0XSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDE4NCwgNzcsIDAuNjUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgbWVyY1IsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgICBjdHguZm9udCA9ICc3MDAgOXB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmQwODAnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LmZpbGxUZXh0KCcwLjM5IEFVJywgY3gsIGN5IC0gbWVyY1IgLSA0KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gQ2VudHJhbCBTdGFyXG4gICAgY29uc3Qgc3Rhckdsb3cgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY3gsIGN5LCAxLCBjeCwgY3ksIDE2KTtcbiAgICBzdGFyR2xvdy5hZGRDb2xvclN0b3AoMCwgJyNmZmZmZmYnKTtcbiAgICBzdGFyR2xvdy5hZGRDb2xvclN0b3AoMC4zNSwgc3lzLnN0YXJDb2xvcik7XG4gICAgc3Rhckdsb3cuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDAsMCwwLDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHN0YXJHbG93O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgMTYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gUGxhbmV0IG9yYml0cyArIG9yYml0aW5nIHBsYW5ldHNcbiAgICBmb3IgKGNvbnN0IHAgb2Ygc3lzLnBsYW5ldHMpIHtcbiAgICAgIGNvbnN0IG5vcm0gPSBhdVRvTm9ybWFsaXplZChwLmRpc3RhbmNlQVUsIHN0YXRlLmxvZ0JsZW5kKTtcbiAgICAgIGlmIChub3JtID4gMS4wNCkgY29udGludWU7XG4gICAgICBjb25zdCByID0gTWF0aC5tYXgoMTIsIG5vcm0gKiBtYXhSKTtcblxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTE1LCAxODAsIDIzNSwgMC4yNCknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjb25zdCBvbWVnYSA9IE1hdGgubWluKDIuNiwgMC41NSAvIE1hdGgucG93KE1hdGgubWF4KDAuMDIsIHAuZGlzdGFuY2VBVSksIDAuNDIpKTtcbiAgICAgIGNvbnN0IGFuZyA9IHAucGhhc2UgKyBzdGF0ZS5zaW1UaW1lICogb21lZ2E7XG4gICAgICBjb25zdCBweCA9IGN4ICsgTWF0aC5jb3MoYW5nKSAqIHI7XG4gICAgICBjb25zdCBweSA9IGN5ICsgTWF0aC5zaW4oYW5nKSAqIHI7XG4gICAgICBjb25zdCBwciA9IHBsYW5ldERpc3BsYXlSYWRpdXMocC5yYWRpdXNFYXJ0aCwgdHJ1ZSk7XG4gICAgICBjb25zdCBjb2wgPSBQTEFORVRfQ09MT1JTW3AudHlwZV07XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSBjb2wuZmlsbDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHgsIHB5LCBwciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgdGhpcy5wbGFuZXRIaXRzLnB1c2goeyBzeXN0ZW1JZDogc3lzLmlkLCBwbGFuZXQ6IHAsIHg6IHB4LCB5OiBweSB9KTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QnVpbGRlclZpZXcoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHN0YXRlOiBSZW5kZXJDb250ZXh0U3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBhdmFpbFcgPSB0aGlzLndpZHRoIC0gc3RhdGUubGVmdEluc2V0IC0gc3RhdGUucmlnaHRJbnNldDtcbiAgICBjb25zdCBhdmFpbEggPSB0aGlzLmhlaWdodCAtIHN0YXRlLnRvcEluc2V0IC0gc3RhdGUuYm90dG9tSW5zZXQ7XG4gICAgY29uc3QgY3ggPSBzdGF0ZS5sZWZ0SW5zZXQgKyBhdmFpbFcgKiAwLjU7XG4gICAgY29uc3QgY3kgPSBzdGF0ZS50b3BJbnNldCArIGF2YWlsSCAqIDAuNTtcbiAgICBjb25zdCBtYXhSID0gTWF0aC5tYXgoMTA1LCBNYXRoLm1pbihhdmFpbFcsIGF2YWlsSCkgKiAwLjQ1KTtcbiAgICB0aGlzLmJ1aWxkZXJDZW50ZXIgPSB7IHg6IGN4LCB5OiBjeSwgbWF4UmFkaXVzOiBtYXhSIH07XG5cbiAgICAvLyBQcm90b3BsYW5ldGFyeSBkaXNrIGdsb3cgc2NhbGluZyB3aXRoIGRpc2tNYXNzICg0MCAuLiA4MDAgTVx1MjI5NSlcbiAgICBjb25zdCBkaXNrSW50ZW5zaXR5ID0gTWF0aC5taW4oMSwgc3RhdGUuYnVpbGRlckRpc2tNYXNzIC8gNzAwKTtcbiAgICBjb25zdCBkaXNrR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgY3ksIDE4LCBjeCwgY3ksIG1heFIgKiAxLjA2KTtcbiAgICBkaXNrR3JhZC5hZGRDb2xvclN0b3AoMCwgYHJnYmEoMjU1LCAyMDAsIDEyMCwgJHsoMC4wOCArIGRpc2tJbnRlbnNpdHkgKiAwLjE0KS50b0ZpeGVkKDMpfSlgKTtcbiAgICBkaXNrR3JhZC5hZGRDb2xvclN0b3AoMC40NSwgYHJnYmEoNzcsIDIyNSwgMjU1LCAkeygwLjA1ICsgZGlza0ludGVuc2l0eSAqIDAuMTIpLnRvRml4ZWQoMyl9KWApO1xuICAgIGRpc2tHcmFkLmFkZENvbG9yU3RvcCgwLjg1LCBgcmdiYSgxMTAsIDEyMCwgMjU1LCAkeygwLjAzICsgZGlza0ludGVuc2l0eSAqIDAuMDgpLnRvRml4ZWQoMyl9KWApO1xuICAgIGRpc2tHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgwLCAwLCAwLCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBkaXNrR3JhZDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIG1heFIgKiAxLjA2LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIENvbmNlbnRyaWMgQVUgZ3VpZGUgcmluZ3NcbiAgICBjb25zdCByaW5ncyA9IFtcbiAgICAgIHsgYXU6IDAuMDUsIGxhYmVsOiAnMC4wNSBBVScsIG1lcmN1cnk6IGZhbHNlIH0sXG4gICAgICB7IGF1OiAwLjE1LCBsYWJlbDogJzAuMTUgQVUnLCBtZXJjdXJ5OiBmYWxzZSB9LFxuICAgICAgeyBhdTogTUVSQ1VSWV9PUkJJVF9BVSwgbGFiZWw6ICdNRVJDVVJZIDAuMzkgQVUnLCBtZXJjdXJ5OiB0cnVlIH0sXG4gICAgICB7IGF1OiAxLjAsIGxhYmVsOiAnRUFSVEggMS4wIEFVJywgbWVyY3VyeTogZmFsc2UgfSxcbiAgICAgIHsgYXU6IDUuMiwgbGFiZWw6ICdKVVBJVEVSIDUuMiBBVScsIG1lcmN1cnk6IGZhbHNlIH0sXG4gICAgICB7IGF1OiAxMi4wLCBsYWJlbDogJzEyIEFVJywgbWVyY3VyeTogZmFsc2UgfSxcbiAgICBdO1xuXG4gICAgZm9yIChjb25zdCByZyBvZiByaW5ncykge1xuICAgICAgY29uc3QgciA9IGJ1aWxkZXJBVVRvTm9ybWFsaXplZChyZy5hdSkgKiBtYXhSO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGlmIChyZy5tZXJjdXJ5KSB7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbNiwgNV0pO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDE4NCwgNzcsIDAuNyknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY3R4LnNldExpbmVEYXNoKFsyLCA2XSk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDExMCwgMTgwLCAyMzUsIDAuMjIpJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICB9XG4gICAgICBjdHguYXJjKGN4LCBjeSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgICAgY3R4LmZvbnQgPSByZy5tZXJjdXJ5XG4gICAgICAgID8gJzcwMCAxMHB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZSdcbiAgICAgICAgOiAnNDAwIDEwcHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSByZy5tZXJjdXJ5ID8gJyNmZmQwODAnIDogJ3JnYmEoMTU1LCAyMDAsIDIzNSwgMC42NSknO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LmZpbGxUZXh0KHJnLmxhYmVsLCBjeCwgY3kgLSByIC0gNCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIEhvdmVyIHBsYWNlbWVudCBwcmV2aWV3IHJpbmdcbiAgICBpZiAoc3RhdGUuYnVpbGRlckhvdmVyQVUgIT09IG51bGwgJiYgc3RhdGUuYnVpbGRlckRyYWdnaW5nSWQgPT09IG51bGwpIHtcbiAgICAgIGNvbnN0IGhyID0gYnVpbGRlckFVVG9Ob3JtYWxpemVkKHN0YXRlLmJ1aWxkZXJIb3ZlckFVKSAqIG1heFI7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFs0LCA0XSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg3NywgMjI1LCAyNTUsIDAuNTUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgaHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTFweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjNGRlMWZmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dChgUGxhY2UgYXQgJHtzdGF0ZS5idWlsZGVySG92ZXJBVS50b0ZpeGVkKDIpfSBBVWAsIGN4LCBjeSArIGhyICsgMTYpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBTdGFiaWxpdHkgc3dlZXAgcmFkYXIgd2F2ZSB3aGVuIHJ1bm5pbmcgc3RhYmlsaXR5IHRlc3RcbiAgICBpZiAoc3RhdGUuYnVpbGRlclNpbVRlc3RQcm9ncmVzcyA+IDAgJiYgc3RhdGUuYnVpbGRlclNpbVRlc3RQcm9ncmVzcyA8IDEpIHtcbiAgICAgIGNvbnN0IHN3ZWVwUiA9IHN0YXRlLmJ1aWxkZXJTaW1UZXN0UHJvZ3Jlc3MgKiBtYXhSO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID1cbiAgICAgICAgc3RhdGUuYnVpbGRlclJlcG9ydC5vdmVyYWxsID09PSAndW5zdGFibGUnXG4gICAgICAgICAgPyAncmdiYSgyNTUsIDkyLCAxMTQsIDAuNyknXG4gICAgICAgICAgOiAncmdiYSg5OSwgMjQ1LCAxNzgsIDAuNzUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgc3dlZXBSLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gQ2VudHJhbCBTdGFyXG4gICAgY29uc3Qgc3RhckdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY3gsIGN5LCAyLCBjeCwgY3ksIDIyKTtcbiAgICBzdGFyR3JhZC5hZGRDb2xvclN0b3AoMCwgJyNmZmZmZmYnKTtcbiAgICBzdGFyR3JhZC5hZGRDb2xvclN0b3AoMC4zOCwgJyNmZmUwOGEnKTtcbiAgICBzdGFyR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LCAxODAsIDcwLCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBzdGFyR3JhZDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIDIyLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIFBhaXIgc3RhYmlsaXR5IGFyY3MgLyBiYW5kc1xuICAgIGNvbnN0IHNvcnRlZCA9IFsuLi5zdGF0ZS5idWlsZGVyUGxhbmV0c10uc29ydCgoYSwgYikgPT4gYS5kaXN0YW5jZUFVIC0gYi5kaXN0YW5jZUFVKTtcbiAgICBmb3IgKGNvbnN0IHBhaXIgb2Ygc3RhdGUuYnVpbGRlclJlcG9ydC5wYWlycykge1xuICAgICAgY29uc3QgcDEgPSBzb3J0ZWRbcGFpci5pbm5lckluZGV4XTtcbiAgICAgIGNvbnN0IHAyID0gc29ydGVkW3BhaXIub3V0ZXJJbmRleF07XG4gICAgICBpZiAoIXAxIHx8ICFwMikgY29udGludWU7XG4gICAgICBjb25zdCByMSA9IGJ1aWxkZXJBVVRvTm9ybWFsaXplZChwMS5kaXN0YW5jZUFVKSAqIG1heFI7XG4gICAgICBjb25zdCByMiA9IGJ1aWxkZXJBVVRvTm9ybWFsaXplZChwMi5kaXN0YW5jZUFVKSAqIG1heFI7XG4gICAgICBjb25zdCByTWlkID0gKHIxICsgcjIpICogMC41O1xuXG4gICAgICBpZiAocGFpci5zdGF0dXMgPT09ICd1bnN0YWJsZScpIHtcbiAgICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbihzdGF0ZS5zaW1UaW1lICogOCk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDI1NSwgODYsIDExMCwgJHsoMC4yMiArIHB1bHNlICogMC4yOCkudG9GaXhlZCgyKX0pYDtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IE1hdGgubWF4KDMsIHIyIC0gcjEpO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoY3gsIGN5LCByTWlkLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH0gZWxzZSBpZiAocGFpci5yZXNvbmFuY2VMYWJlbCkge1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg5OSwgMjQ1LCAxNzgsIDAuNTUpJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgICAgY3R4LnNldExpbmVEYXNoKFszLCAzXSk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhjeCwgY3ksIHJNaWQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgICAgICBjdHguZm9udCA9ICc3MDAgMTBweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyM2M2Y1YjInO1xuICAgICAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgICAgICBjdHguZmlsbFRleHQoYFx1MjY2QSAke3BhaXIucmVzb25hbmNlTGFiZWx9YCwgY3ggKyByTWlkICogMC43MiwgY3kgLSByTWlkICogMC43Mik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRHJhdyBlYWNoIHBsYWNlZCBwbGFuZXRcbiAgICBmb3IgKGNvbnN0IHAgb2Ygc29ydGVkKSB7XG4gICAgICBjb25zdCByQmFzZSA9IGJ1aWxkZXJBVVRvTm9ybWFsaXplZChwLmRpc3RhbmNlQVUpICogbWF4UjtcbiAgICAgIGNvbnN0IHdvYmJsZSA9IHAucGVydHVyYmF0aW9uID4gMCA/IE1hdGguc2luKHN0YXRlLnNpbVRpbWUgKiAxNiArIHAuYW5nbGUpICogcC5wZXJ0dXJiYXRpb24gKiAxMiA6IDA7XG4gICAgICBjb25zdCByID0gTWF0aC5tYXgoMTgsIHJCYXNlICsgd29iYmxlKTtcblxuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IHAuaWQgPT09IHN0YXRlLmJ1aWxkZXJTZWxlY3RlZFBsYW5ldElkO1xuICAgICAgY29uc3QgaXNEcmFnZ2luZyA9IHAuaWQgPT09IHN0YXRlLmJ1aWxkZXJEcmFnZ2luZ0lkO1xuXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc1NlbGVjdGVkIHx8IGlzRHJhZ2dpbmdcbiAgICAgICAgPyAncmdiYSg3NywgMjI1LCAyNTUsIDAuODUpJ1xuICAgICAgICA6IHAuY29sbGlkZWRcbiAgICAgICAgPyAncmdiYSgyNTUsIDg2LCAxMTAsIDAuODUpJ1xuICAgICAgICA6ICdyZ2JhKDEzMCwgMTk1LCAyNDUsIDAuNDIpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBpc1NlbGVjdGVkIHx8IGlzRHJhZ2dpbmcgPyAyIDogMS4zO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIHJCYXNlLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGNvbnN0IHB4ID0gY3ggKyBNYXRoLmNvcyhwLmFuZ2xlKSAqIHI7XG4gICAgICBjb25zdCBweSA9IGN5ICsgTWF0aC5zaW4ocC5hbmdsZSkgKiByO1xuICAgICAgY29uc3QgcHIgPSBwbGFuZXREaXNwbGF5UmFkaXVzKHAucmFkaXVzRWFydGgsIGZhbHNlKTtcbiAgICAgIGNvbnN0IGNvbCA9IFBMQU5FVF9DT0xPUlNbcC50eXBlXTtcblxuICAgICAgY29uc3QgZ2xvdyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChweCwgcHksIHByICogMC4yLCBweCwgcHksIHByICogMi4yKTtcbiAgICAgIGdsb3cuYWRkQ29sb3JTdG9wKDAsIGNvbC5nbG93KTtcbiAgICAgIGdsb3cuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDAsMCwwLDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ2xvdztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHgsIHB5LCBwciAqIDIuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuY29sbGlkZWQgPyAnI2ZmNTY2ZScgOiBjb2wuZmlsbDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHgsIHB5LCBwciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgaWYgKGlzU2VsZWN0ZWQgfHwgaXNEcmFnZ2luZykge1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocHgsIHB5LCBwciArIDQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KGAke3AuZGlzdGFuY2VBVS50b0ZpeGVkKDIpfSBBVWAsIHB4LCBweSAtIHByIC0gOSk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuYnVpbGRlclBsYW5ldEhpdHMucHVzaCh7IGlkOiBwLmlkLCB4OiBweCwgeTogcHksIHI6IE1hdGgubWF4KDE4LCBwciArIDgpIH0pO1xuICAgIH1cblxuICAgIC8vIFNwYXJrcyBmcm9tIGNvbGxpc2lvbnNcbiAgICBmb3IgKGNvbnN0IHNwIG9mIHN0YXRlLmJ1aWxkZXJTcGFya3MpIHtcbiAgICAgIGNvbnN0IGEgPSBNYXRoLm1heCgwLCBzcC5saWZlIC8gc3AubWF4TGlmZSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gc3AuY29sb3I7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBhO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzcC54LCBzcC55LCAyLjUgKyBhICogMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd01pbmlCYXIoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIHBjdDogbnVtYmVyLFxuICAgIGNvbG9yOiBzdHJpbmdcbiAgKTogdm9pZCB7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI1NSwyNTUsMjU1LDAuMDgpJztcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHgsIHksIHcsIGgsIDMpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGNvbG9yO1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgeCwgeSwgTWF0aC5tYXgoMywgKHcgKiBNYXRoLm1pbigxMDAsIHBjdCkpIC8gMTAwKSwgaCwgMyk7XG4gICAgY3R4LmZpbGwoKTtcbiAgfVxuXG4gIHByaXZhdGUgcm91bmRSZWN0KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICByOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgcmFkaXVzID0gTWF0aC5taW4ociwgdyAvIDIsIGggLyAyKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh4ICsgcmFkaXVzLCB5KTtcbiAgICBjdHguYXJjVG8oeCArIHcsIHksIHggKyB3LCB5ICsgaCwgcmFkaXVzKTtcbiAgICBjdHguYXJjVG8oeCArIHcsIHkgKyBoLCB4LCB5ICsgaCwgcmFkaXVzKTtcbiAgICBjdHguYXJjVG8oeCwgeSArIGgsIHgsIHksIHJhZGl1cyk7XG4gICAgY3R4LmFyY1RvKHgsIHksIHggKyB3LCB5LCByYWRpdXMpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGNvbXB1dGVNZXRyaWNzLCBkZXRlY3RSZXNvbmFuY2UgfSBmcm9tICcuLi9kYXRhL3N5c3RlbXMnO1xuaW1wb3J0IHR5cGUgeyBCdWlsZGVyUGxhbmV0LCBQYWlyU3RhYmlsaXR5LCBTdGFiaWxpdHlSZXBvcnQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IFNPTEFSX01BU1NfSU5fRUFSVEhTID0gMzMyOTQ2O1xuXG4vKipcbiAqIENvbXB1dGVzIHJlYWwtdGltZSBvcmJpdGFsIHN0YWJpbGl0eSBmb3IgdGhlIFN5c3RlbSBCdWlsZGVyIHVzaW5nXG4gKiBtdXR1YWwgSGlsbCByYWRpdXMgc3BhY2luZyAoR2xhZG1hbiAxOTkzIC8gQ2hhbWJlcnMgZXQgYWwuIDE5OTYpLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZXZhbHVhdGVTeXN0ZW1TdGFiaWxpdHkoXG4gIHBsYW5ldHM6IEJ1aWxkZXJQbGFuZXRbXSxcbiAgZGlza01hc3NCdWRnZXQ6IG51bWJlclxuKTogU3RhYmlsaXR5UmVwb3J0IHtcbiAgY29uc3Qgc29ydGVkID0gWy4uLnBsYW5ldHNdLnNvcnQoKGEsIGIpID0+IGEuZGlzdGFuY2VBVSAtIGIuZGlzdGFuY2VBVSk7XG4gIGNvbnN0IGRpc2tNYXNzVXNlZCA9IHNvcnRlZC5yZWR1Y2UoKHN1bSwgcCkgPT4gc3VtICsgcC5tYXNzRWFydGgsIDApO1xuXG4gIGNvbnN0IG1ldHJpY3MgPSBjb21wdXRlTWV0cmljcyhcbiAgICBzb3J0ZWQubWFwKChwKSA9PiAoe1xuICAgICAgZGlzdGFuY2VBVTogcC5kaXN0YW5jZUFVLFxuICAgICAgbWFzc0VhcnRoOiBwLm1hc3NFYXJ0aCxcbiAgICAgIHJhZGl1c0VhcnRoOiBwLnJhZGl1c0VhcnRoLFxuICAgICAgcGVyaW9kRGF5czogTWF0aC5wb3cocC5kaXN0YW5jZUFVLCAxLjUpICogMzY1LjI1LFxuICAgIH0pKVxuICApO1xuXG4gIGlmIChzb3J0ZWQubGVuZ3RoID09PSAwKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIG92ZXJhbGw6ICdlbXB0eScsXG4gICAgICBzY29yZTogMCxcbiAgICAgIGRpc2tNYXNzVXNlZDogMCxcbiAgICAgIGRpc2tNYXNzQnVkZ2V0LFxuICAgICAgbWV0cmljcyxcbiAgICAgIHBhaXJzOiBbXSxcbiAgICAgIGhlYWRsaW5lOiAnRW1wdHkgUHJvdG9wbGFuZXRhcnkgRGlzaycsXG4gICAgICBhZHZpY2U6ICdUYXAgYW55d2hlcmUgb24gdGhlIGJsdWVwcmludCByaW5ncyB0byBwbGFjZSB5b3VyIGZpcnN0IHBsYW5ldCEnLFxuICAgIH07XG4gIH1cblxuICBjb25zdCBwYWlyczogUGFpclN0YWJpbGl0eVtdID0gW107XG4gIGxldCBtaW5EZWx0YSA9IEluZmluaXR5O1xuICBsZXQgdW5zdGFibGVDb3VudCA9IDA7XG4gIGxldCB0aWdodENvdW50ID0gMDtcblxuICBmb3IgKGxldCBpID0gMDsgaSA8IHNvcnRlZC5sZW5ndGggLSAxOyBpKyspIHtcbiAgICBjb25zdCBwMSA9IHNvcnRlZFtpXTtcbiAgICBjb25zdCBwMiA9IHNvcnRlZFtpICsgMV07XG4gICAgY29uc3QgYTEgPSBwMS5kaXN0YW5jZUFVO1xuICAgIGNvbnN0IGEyID0gcDIuZGlzdGFuY2VBVTtcblxuICAgIGNvbnN0IG1hc3NSYXRpbyA9IChwMS5tYXNzRWFydGggKyBwMi5tYXNzRWFydGgpIC8gKDMgKiBTT0xBUl9NQVNTX0lOX0VBUlRIUyk7XG4gICAgY29uc3QgbXV0dWFsSGlsbFJhZGl1cyA9IE1hdGguY2JydChtYXNzUmF0aW8pICogKChhMSArIGEyKSAqIDAuNSk7XG4gICAgY29uc3QgZGVsdGEgPSAoYTIgLSBhMSkgLyBNYXRoLm1heCgxZS02LCBtdXR1YWxIaWxsUmFkaXVzKTtcbiAgICBtaW5EZWx0YSA9IE1hdGgubWluKG1pbkRlbHRhLCBkZWx0YSk7XG5cbiAgICBjb25zdCBwZXJpb2RSYXRpbyA9IE1hdGgucG93KGEyIC8gTWF0aC5tYXgoMC4wMDUsIGExKSwgMS41KTtcbiAgICBjb25zdCByZXNvbmFuY2VMYWJlbCA9IGRldGVjdFJlc29uYW5jZShwZXJpb2RSYXRpbyk7XG5cbiAgICBsZXQgc3RhdHVzOiAnc3RhYmxlJyB8ICd0aWdodCcgfCAndW5zdGFibGUnID0gJ3N0YWJsZSc7XG4gICAgaWYgKGRlbHRhIDwgNC41KSB7XG4gICAgICBzdGF0dXMgPSAndW5zdGFibGUnO1xuICAgICAgdW5zdGFibGVDb3VudCsrO1xuICAgIH0gZWxzZSBpZiAoZGVsdGEgPCA5LjUpIHtcbiAgICAgIHN0YXR1cyA9ICd0aWdodCc7XG4gICAgICB0aWdodENvdW50Kys7XG4gICAgfVxuXG4gICAgcGFpcnMucHVzaCh7XG4gICAgICBpbm5lckluZGV4OiBpLFxuICAgICAgb3V0ZXJJbmRleDogaSArIDEsXG4gICAgICBtdXR1YWxIaWxsRGVsdGE6IE51bWJlcihkZWx0YS50b0ZpeGVkKDEpKSxcbiAgICAgIHBlcmlvZFJhdGlvOiBOdW1iZXIocGVyaW9kUmF0aW8udG9GaXhlZCgyKSksXG4gICAgICByZXNvbmFuY2VMYWJlbCxcbiAgICAgIHN0YXR1cyxcbiAgICB9KTtcbiAgfVxuXG4gIGNvbnN0IG92ZXJCdWRnZXQgPSBkaXNrTWFzc1VzZWQgPiBkaXNrTWFzc0J1ZGdldCArIDAuMDE7XG5cbiAgaWYgKG92ZXJCdWRnZXQpIHtcbiAgICByZXR1cm4ge1xuICAgICAgb3ZlcmFsbDogJ3Vuc3RhYmxlJyxcbiAgICAgIHNjb3JlOiAxOCxcbiAgICAgIGRpc2tNYXNzVXNlZCxcbiAgICAgIGRpc2tNYXNzQnVkZ2V0LFxuICAgICAgbWV0cmljcyxcbiAgICAgIHBhaXJzLFxuICAgICAgaGVhZGxpbmU6ICdEaXNrIE1hc3MgRXhjZWVkZWQhJyxcbiAgICAgIGFkdmljZTogYFlvdXIgcGxhbmV0cyBuZWVkICR7TWF0aC5yb3VuZChkaXNrTWFzc1VzZWQpfSBNXHUyMjk1LCBidXQgeW91ciBlYXJseSBkaXNrIG9ubHkgaG9sZHMgJHtNYXRoLnJvdW5kKGRpc2tNYXNzQnVkZ2V0KX0gTVx1MjI5NS4gUmFpc2UgRGlzayBNYXNzIG9yIHJlbW92ZSBhIGhlYXZ5IHBsYW5ldC5gLFxuICAgIH07XG4gIH1cblxuICBpZiAodW5zdGFibGVDb3VudCA+IDApIHtcbiAgICByZXR1cm4ge1xuICAgICAgb3ZlcmFsbDogJ3Vuc3RhYmxlJyxcbiAgICAgIHNjb3JlOiBNYXRoLm1heCgxMCwgTWF0aC5yb3VuZChtaW5EZWx0YSAqIDgpKSxcbiAgICAgIGRpc2tNYXNzVXNlZCxcbiAgICAgIGRpc2tNYXNzQnVkZ2V0LFxuICAgICAgbWV0cmljcyxcbiAgICAgIHBhaXJzLFxuICAgICAgaGVhZGxpbmU6ICdVbnN0YWJsZSBPcmJpdHMgXHUyMDE0IENvbGxpc2lvbiBSaXNrIScsXG4gICAgICBhZHZpY2U6IGBOZWlnaGJvcmluZyBwbGFuZXRzIGFyZSB0b28gY2xvc2UgKFx1MDM5NCA9ICR7bWluRGVsdGEudG9GaXhlZCgxKX0gSGlsbCByYWRpaSkuIERyYWcgdGhlbSBmYXJ0aGVyIGFwYXJ0XHUyMDE0Z2lhbnQgcGxhbmV0cyBuZWVkIG11Y2ggd2lkZXIgY2xlYXJhbmNlIWAsXG4gICAgfTtcbiAgfVxuXG4gIGlmICh0aWdodENvdW50ID4gMCkge1xuICAgIHJldHVybiB7XG4gICAgICBvdmVyYWxsOiAnY2F1dGlvbicsXG4gICAgICBzY29yZTogTWF0aC5taW4oODIsIE1hdGgucm91bmQoNTIgKyBtaW5EZWx0YSAqIDMpKSxcbiAgICAgIGRpc2tNYXNzVXNlZCxcbiAgICAgIGRpc2tNYXNzQnVkZ2V0LFxuICAgICAgbWV0cmljcyxcbiAgICAgIHBhaXJzLFxuICAgICAgaGVhZGxpbmU6ICdUaWdodCBQYWNraW5nIFx1MjAxNCBCb3JkZXJsaW5lIFN0YWJsZScsXG4gICAgICBhZHZpY2U6IGBDbG9zZXN0IHBhaXIgaXMgXHUwMzk0ID0gJHttaW5EZWx0YS50b0ZpeGVkKDEpfSBIaWxsIHJhZGlpLiBTcHJlYWQgdGhlbSBzbGlnaHRseSB3aWRlciAoXHUwMzk0IFx1MjI2NSAxMCkgZm9yIGd1YXJhbnRlZWQgMTAtbWlsbGlvbi15ZWFyIHN0YWJpbGl0eS5gLFxuICAgIH07XG4gIH1cblxuICBjb25zdCByZXNvbmFuY2VCb251cyA9IG1ldHJpY3MucmVzb25hbmNlcy5sZW5ndGggPiAwID8gJyBCb251czogT3JiaXRhbCByZXNvbmFuY2UgZGV0ZWN0ZWQhJyA6ICcnO1xuICByZXR1cm4ge1xuICAgIG92ZXJhbGw6ICdzdGFibGUnLFxuICAgIHNjb3JlOiBzb3J0ZWQubGVuZ3RoID09PSAxID8gODUgOiBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoODQgKyBNYXRoLm1pbigxNiwgbWluRGVsdGEpKSksXG4gICAgZGlza01hc3NVc2VkLFxuICAgIGRpc2tNYXNzQnVkZ2V0LFxuICAgIG1ldHJpY3MsXG4gICAgcGFpcnMsXG4gICAgaGVhZGxpbmU6ICdTdGFibGUgT3JiaXRhbCBBcmNoaXRlY3R1cmUhJyxcbiAgICBhZHZpY2U6XG4gICAgICBzb3J0ZWQubGVuZ3RoID09PSAxXG4gICAgICAgID8gJ0FkZCBtb3JlIHBsYW5ldHMgdG8gdGVzdCBzcGFjaW5nIHJlZ3VsYXJpdHkgYW5kIGJ1aWxkIGEgY29tcGxldGUgc3RhciBzeXN0ZW0uJ1xuICAgICAgICA6IGBBbGwgYWRqYWNlbnQgb3JiaXRzIGFyZSBzYWZlbHkgc2VwYXJhdGVkIChtaW4gXHUwMzk0ID0gJHttaW5EZWx0YS50b0ZpeGVkKDEpfSkuJHtyZXNvbmFuY2VCb251c30gSGl0IFwiUnVuIFN0YWJpbGl0eSBUZXN0XCIgdG8gdmVyaWZ5IWAsXG4gIH07XG59XG4iLCAiaW1wb3J0IHtcbiAgQlVJTERFUl9DT05UUkFDVFMsXG4gIENPTkNFUFRTLFxuICBQTEFORVRfUEFMRVRURSxcbiAgU1lTVEVNX0NMQVNTX09QVElPTlMsXG4gIFRVVE9SSUFMX1NURVBTLFxufSBmcm9tICcuLi9kYXRhL2NvbmNlcHRzJztcbmltcG9ydCB7IFJFQUxfU1lTVEVNUyB9IGZyb20gJy4uL2RhdGEvc3lzdGVtcyc7XG5pbXBvcnQgdHlwZSB7XG4gIEFyY2hpdGVjdHVyZUNsYXNzLFxuICBCdWlsZGVyUGxhbmV0LFxuICBDb25jZXB0RW50cnksXG4gIEdhbWVNb2RlLFxuICBHYW1lU2NyZWVuLFxuICBQbGFuZXREYXRhLFxuICBQbGFuZXRUeXBlLFxuICBTY2FsZU1vZGUsXG4gIFN0YWJpbGl0eVJlcG9ydCxcbiAgU3RhclN5c3RlbURhdGEsXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBIdWRDYWxsYmFja3Mge1xuICBvblN0YXJ0TWlzc2lvbjogKCkgPT4gdm9pZDtcbiAgb25KdW1wQnVpbGRlcjogKCkgPT4gdm9pZDtcbiAgb25TZXRNb2RlOiAobW9kZTogR2FtZU1vZGUpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlU2NhbGU6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdm9pZDtcbiAgb25PcGVuR2xvc3Nhcnk6ICgpID0+IHZvaWQ7XG4gIG9uQ2xvc2VNb2RhbDogKCkgPT4gdm9pZDtcbiAgb25UdXRvcmlhbE5leHQ6ICgpID0+IHZvaWQ7XG4gIG9uVHV0b3JpYWxTa2lwOiAoKSA9PiB2b2lkO1xuICBvbkNvbXBhcmVTZWxlY3Q6IChzbG90OiAnQScgfCAnQicsIHN5c3RlbUlkOiBzdHJpbmcpID0+IHZvaWQ7XG4gIG9uUGluVG9Db21wYXJlOiAoc3lzdGVtSWQ6IHN0cmluZykgPT4gdm9pZDtcbiAgb25DbGFzc2lmeVN5c3RlbTogKHN5c3RlbUlkOiBzdHJpbmcsIGd1ZXNzOiBBcmNoaXRlY3R1cmVDbGFzcykgPT4gdm9pZDtcbiAgb25CdWlsZGVyRGlza01hc3M6IChtYXNzOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uQnVpbGRlclNlbGVjdFBhbGV0dGU6ICh0eXBlOiBQbGFuZXRUeXBlKSA9PiB2b2lkO1xuICBvbkJ1aWxkZXJSdW5UZXN0OiAoKSA9PiB2b2lkO1xuICBvbkJ1aWxkZXJDbGVhcjogKCkgPT4gdm9pZDtcbiAgb25CdWlsZGVyTG9hZFByZXNldDogKHByZXNldDogJ3BvZCcgfCAnc29sYXInKSA9PiB2b2lkO1xuICBvbkJ1aWxkZXJSZW1vdmVTZWxlY3RlZDogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBIdWRSZW5kZXJTdGF0ZSB7XG4gIHNjcmVlbjogR2FtZVNjcmVlbjtcbiAgbW9kZTogR2FtZU1vZGU7XG4gIHNjYWxlTW9kZTogU2NhbGVNb2RlO1xuICBtdXRlZDogYm9vbGVhbjtcbiAgc2NvcmU6IG51bWJlcjtcbiAgcmFuazogc3RyaW5nO1xuICBjbGFzc2lmaWVkQ291bnQ6IG51bWJlcjtcbiAgdG90YWxSZWFsRXhvU3lzdGVtczogbnVtYmVyO1xuICBzZWxlY3RlZFN5c3RlbTogU3RhclN5c3RlbURhdGE7XG4gIHNlbGVjdGVkUGxhbmV0OiBQbGFuZXREYXRhIHwgbnVsbDtcbiAgY29tcGFyZUE6IFN0YXJTeXN0ZW1EYXRhO1xuICBjb21wYXJlQjogU3RhclN5c3RlbURhdGE7XG4gIGNsYXNzaWZpZWRTeXN0ZW1zOiBSZWNvcmQ8c3RyaW5nLCBib29sZWFuPjtcbiAgY2xhc3NpZnlGZWVkYmFjazogeyBjb3JyZWN0OiBib29sZWFuOyBtZXNzYWdlOiBzdHJpbmcgfSB8IG51bGw7XG4gIHR1dG9yaWFsU3RlcDogbnVtYmVyO1xuICB0dXRvcmlhbENvbXBsZXRlZDogYm9vbGVhbjtcbiAgLy8gQnVpbGRlclxuICBidWlsZGVyRGlza01hc3M6IG51bWJlcjtcbiAgYnVpbGRlclBhbGV0dGVUeXBlOiBQbGFuZXRUeXBlO1xuICBidWlsZGVyUGxhbmV0czogQnVpbGRlclBsYW5ldFtdO1xuICBidWlsZGVyUmVwb3J0OiBTdGFiaWxpdHlSZXBvcnQ7XG4gIGJ1aWxkZXJTZWxlY3RlZFBsYW5ldElkOiBzdHJpbmcgfCBudWxsO1xuICBidWlsZGVyU2ltUnVubmluZzogYm9vbGVhbjtcbiAgY29tcGxldGVkQ29udHJhY3RzOiBzdHJpbmdbXTtcbiAgLy8gTW9kYWxzXG4gIGFjdGl2ZUNvbmNlcHQ6IENvbmNlcHRFbnRyeSB8IG51bGw7XG4gIGdsb3NzYXJ5T3BlbjogYm9vbGVhbjtcbiAgdW5sb2NrZWRDb25jZXB0czogc3RyaW5nW107XG4gIHRvYXN0TWVzc2FnZTogc3RyaW5nIHwgbnVsbDtcbn1cblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIHJvb3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNiOiBIdWRDYWxsYmFja3M7XG4gIHByaXZhdGUgbGFzdFNpZ25hdHVyZSA9ICcnO1xuXG4gIGNvbnN0cnVjdG9yKHJvb3Q6IEhUTUxFbGVtZW50LCBjYWxsYmFja3M6IEh1ZENhbGxiYWNrcykge1xuICAgIHRoaXMucm9vdCA9IHJvb3Q7XG4gICAgdGhpcy5jYiA9IGNhbGxiYWNrcztcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoc3RhdGU6IEh1ZFJlbmRlclN0YXRlLCBmb3JjZSA9IGZhbHNlKTogdm9pZCB7XG4gICAgY29uc3Qgc2lnID0gSlNPTi5zdHJpbmdpZnkoe1xuICAgICAgczogc3RhdGUuc2NyZWVuLFxuICAgICAgbTogc3RhdGUubW9kZSxcbiAgICAgIHNjOiBzdGF0ZS5zY2FsZU1vZGUsXG4gICAgICBtdTogc3RhdGUubXV0ZWQsXG4gICAgICBwdDogc3RhdGUuc2NvcmUsXG4gICAgICBjYzogc3RhdGUuY2xhc3NpZmllZENvdW50LFxuICAgICAgc3M6IHN0YXRlLnNlbGVjdGVkU3lzdGVtLmlkLFxuICAgICAgc3A6IHN0YXRlLnNlbGVjdGVkUGxhbmV0Py5pZCA/PyBudWxsLFxuICAgICAgY2E6IHN0YXRlLmNvbXBhcmVBLmlkLFxuICAgICAgY2I6IHN0YXRlLmNvbXBhcmVCLmlkLFxuICAgICAgY2Y6IHN0YXRlLmNsYXNzaWZ5RmVlZGJhY2s/Lm1lc3NhZ2UgPz8gbnVsbCxcbiAgICAgIHRzOiBzdGF0ZS50dXRvcmlhbFN0ZXAsXG4gICAgICB0Yzogc3RhdGUudHV0b3JpYWxDb21wbGV0ZWQsXG4gICAgICBkbTogc3RhdGUuYnVpbGRlckRpc2tNYXNzLFxuICAgICAgYnA6IHN0YXRlLmJ1aWxkZXJQYWxldHRlVHlwZSxcbiAgICAgIGJwYzogc3RhdGUuYnVpbGRlclBsYW5ldHMubGVuZ3RoLFxuICAgICAgYnI6IHN0YXRlLmJ1aWxkZXJSZXBvcnQuaGVhZGxpbmUgKyBzdGF0ZS5idWlsZGVyUmVwb3J0LnNjb3JlICsgTWF0aC5yb3VuZChzdGF0ZS5idWlsZGVyUmVwb3J0LmRpc2tNYXNzVXNlZCksXG4gICAgICBiczogc3RhdGUuYnVpbGRlclNlbGVjdGVkUGxhbmV0SWQsXG4gICAgICBic3I6IHN0YXRlLmJ1aWxkZXJTaW1SdW5uaW5nLFxuICAgICAgYmM6IHN0YXRlLmNvbXBsZXRlZENvbnRyYWN0cy5qb2luKCcsJyksXG4gICAgICBhYzogc3RhdGUuYWN0aXZlQ29uY2VwdD8uaWQgPz8gbnVsbCxcbiAgICAgIGdvOiBzdGF0ZS5nbG9zc2FyeU9wZW4sXG4gICAgICB1Yzogc3RhdGUudW5sb2NrZWRDb25jZXB0cy5sZW5ndGgsXG4gICAgICB0bTogc3RhdGUudG9hc3RNZXNzYWdlLFxuICAgIH0pO1xuICAgIGlmICghZm9yY2UgJiYgc2lnID09PSB0aGlzLmxhc3RTaWduYXR1cmUpIHJldHVybjtcbiAgICB0aGlzLmxhc3RTaWduYXR1cmUgPSBzaWc7XG5cbiAgICBpZiAoc3RhdGUuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnJlbmRlclRpdGxlU2NyZWVuKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgaHRtbCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJodWQtdG9wYmFyXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJodWQtYnJhbmRcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImJyYW5kLWRvdFwiPjwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImJyYW5kLXRpdGxlXCI+U1RBUiBTWVNURU0gQkxVRVBSSU5UUzwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImh1ZC1waWxsIHNjb3JlLXBpbGxcIj4ke3N0YXRlLnNjb3JlfSBQVFMgXHUyMDIyICR7c3RhdGUuY2xhc3NpZmllZENvdW50fS8ke3N0YXRlLnRvdGFsUmVhbEV4b1N5c3RlbXN9IE1BUFBFRDwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJodWQtbmF2XCIgcm9sZT1cInRhYmxpc3RcIj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwibmF2LWJ0biAke3N0YXRlLm1vZGUgPT09ICdjaGFydCcgPyAnYWN0aXZlJyA6ICcnfVwiIGRhdGEtYWN0aW9uPVwibW9kZVwiIGRhdGEtbW9kZT1cImNoYXJ0XCI+Q2hhcnQ8L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwibmF2LWJ0biAke3N0YXRlLm1vZGUgPT09ICdjb21wYXJlJyA/ICdhY3RpdmUnIDogJyd9XCIgZGF0YS1hY3Rpb249XCJtb2RlXCIgZGF0YS1tb2RlPVwiY29tcGFyZVwiPkNvbXBhcmU8L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwibmF2LWJ0biAke3N0YXRlLm1vZGUgPT09ICdidWlsZGVyJyA/ICdhY3RpdmUnIDogJyd9XCIgZGF0YS1hY3Rpb249XCJtb2RlXCIgZGF0YS1tb2RlPVwiYnVpbGRlclwiPkJ1aWxkZXI8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJodWQtdG9vbHNcIj5cbiAgICAgICAgICAke1xuICAgICAgICAgICAgc3RhdGUubW9kZSAhPT0gJ2J1aWxkZXInXG4gICAgICAgICAgICAgID8gYDxidXR0b24gY2xhc3M9XCJ0b29sLWJ0biBzY2FsZS1idG5cIiBkYXRhLWFjdGlvbj1cInNjYWxlXCIgdGl0bGU9XCJUb2dnbGUgTG9nYXJpdGhtaWMgb3IgTGluZWFyIEFVIFNjYWxlXCI+XG4gICAgICAgICAgICAgICAgICBTY2FsZTogPHN0cm9uZz4ke3N0YXRlLnNjYWxlTW9kZSA9PT0gJ2xvZycgPyAnTE9HJyA6ICdMSU5FQVInfTwvc3Ryb25nPlxuICAgICAgICAgICAgICAgIDwvYnV0dG9uPmBcbiAgICAgICAgICAgICAgOiAnJ1xuICAgICAgICAgIH1cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwidG9vbC1idG5cIiBkYXRhLWFjdGlvbj1cImdsb3NzYXJ5XCI+R2xvc3NhcnkgKCR7c3RhdGUudW5sb2NrZWRDb25jZXB0cy5sZW5ndGh9KTwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJ0b29sLWJ0blwiIGRhdGEtYWN0aW9uPVwidHV0b3JpYWxcIj5HdWlkZTwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJ0b29sLWJ0biBpY29uLWJ0blwiIGRhdGEtYWN0aW9uPVwibXV0ZVwiIGFyaWEtbGFiZWw9XCJUb2dnbGUgQXVkaW9cIj4ke3N0YXRlLm11dGVkID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJ308L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cblxuICAgICAgJHtzdGF0ZS50b2FzdE1lc3NhZ2UgPyBgPGRpdiBjbGFzcz1cImh1ZC10b2FzdFwiPiR7c3RhdGUudG9hc3RNZXNzYWdlfTwvZGl2PmAgOiAnJ31cblxuICAgICAgJHtzdGF0ZS5tb2RlID09PSAndHV0b3JpYWwnID8gdGhpcy5yZW5kZXJUdXRvcmlhbFBhbmVsKHN0YXRlKSA6ICcnfVxuICAgICAgJHtzdGF0ZS5tb2RlID09PSAnY2hhcnQnID8gdGhpcy5yZW5kZXJDaGFydEluc3BlY3RvcihzdGF0ZSkgOiAnJ31cbiAgICAgICR7c3RhdGUubW9kZSA9PT0gJ2NvbXBhcmUnID8gdGhpcy5yZW5kZXJDb21wYXJlQmFyKHN0YXRlKSA6ICcnfVxuICAgICAgJHtzdGF0ZS5tb2RlID09PSAnYnVpbGRlcicgPyB0aGlzLnJlbmRlckJ1aWxkZXJQYW5lbChzdGF0ZSkgOiAnJ31cblxuICAgICAgJHtzdGF0ZS5hY3RpdmVDb25jZXB0ID8gdGhpcy5yZW5kZXJDb25jZXB0TW9kYWwoc3RhdGUuYWN0aXZlQ29uY2VwdCkgOiAnJ31cbiAgICAgICR7c3RhdGUuZ2xvc3NhcnlPcGVuID8gdGhpcy5yZW5kZXJHbG9zc2FyeU1vZGFsKHN0YXRlLnVubG9ja2VkQ29uY2VwdHMpIDogJyd9XG4gICAgYDtcblxuICAgIHRoaXMucm9vdC5pbm5lckhUTUwgPSBodG1sO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUaXRsZVNjcmVlbigpOiB2b2lkIHtcbiAgICB0aGlzLnJvb3QuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLW92ZXJsYXlcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWNhcmRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtZXllYnJvd1wiPkNPTVBBUkFUSVZFIEVYT1BMQU5FVCBPQlNFUlZBVE9SWTwvZGl2PlxuICAgICAgICAgIDxoMSBjbGFzcz1cInRpdGxlLWhlYWRpbmdcIj5TVEFSIFNZU1RFTSBCTFVFUFJJTlRTPC9oMT5cbiAgICAgICAgICA8cCBjbGFzcz1cInRpdGxlLXN1YnRpdGxlXCI+XG4gICAgICAgICAgICBNb3N0IHN0YXIgc3lzdGVtcyBsb29rIGxpa2UgY29tcGFjdCA8c3Ryb25nPlwicGVhcyBpbiBhIHBvZFwiPC9zdHJvbmc+IHBhY2tlZCBpbnNpZGUgTWVyY3VyeSdzIG9yYml0LlxuICAgICAgICAgICAgTWFwIDEwIHJlYWwgZXhvcGxhbmV0IHN5c3RlbXMsIGNvbXBhcmUgdGhlbSBzaWRlLWJ5LXNpZGUgYWdhaW5zdCBvdXIgU29sYXIgU3lzdGVtLCBhbmQgYnVpbGQgeW91ciBvd24gc3RhYmxlIHBsYW5ldGFyeSBibHVlcHJpbnQhXG4gICAgICAgICAgPC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1iYWRnZXNcIj5cbiAgICAgICAgICAgIDxzcGFuPjEwIFJlYWwgRXhvcGxhbmV0IFN5c3RlbXM8L3NwYW4+XG4gICAgICAgICAgICA8c3Bhbj5JbnRlcmFjdGl2ZSBPcmJpdCBDb21wYXJpc29uPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4+U3RhYmxlIFN5c3RlbSBCdWlsZGVyPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1hY3Rpb25zXCI+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwicHJpbWFyeS1idG5cIiBpZD1cInN0YXJ0LW1pc3Npb24tYnRuXCIgZGF0YS1hY3Rpb249XCJzdGFydFwiPlNUQVJUIEdVSURFRCBNSVNTSU9OPC9idXR0b24+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwic2Vjb25kYXJ5LWJ0blwiIGRhdGEtYWN0aW9uPVwianVtcC1idWlsZGVyXCI+T1BFTiBTWVNURU0gQlVJTERFUjwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclR1dG9yaWFsUGFuZWwoc3RhdGU6IEh1ZFJlbmRlclN0YXRlKTogc3RyaW5nIHtcbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbTWF0aC5taW4oc3RhdGUudHV0b3JpYWxTdGVwLCBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxKV07XG4gICAgY29uc3QgcGxhbmV0Tm90ZSA9IHN0YXRlLnNlbGVjdGVkUGxhbmV0XG4gICAgICA/IGA8ZGl2IGNsYXNzPVwiaW5saW5lLXBsYW5ldC1jaGlwXCI+SW5zcGVjdGluZyA8c3Ryb25nPiR7c3RhdGUuc2VsZWN0ZWRQbGFuZXQubmFtZX08L3N0cm9uZz46ICR7c3RhdGUuc2VsZWN0ZWRQbGFuZXQuZGlzdGFuY2VBVX0gQVUgXHUyMDIyICR7c3RhdGUuc2VsZWN0ZWRQbGFuZXQubWFzc0VhcnRofSBNXHUyMjk1IFx1MjAxNCAke3N0YXRlLnNlbGVjdGVkUGxhbmV0LmZhY3R9PC9kaXY+YFxuICAgICAgOiAnJztcblxuICAgIHJldHVybiBgXG4gICAgICA8ZGl2IGNsYXNzPVwiYm90dG9tLWRvY2sgdHV0b3JpYWwtZG9ja1wiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZG9jay1oZWFkZXJcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0ZXAtYmFkZ2VcIj5HVUlERUQgRFJZIFJVTiBcdTIwMjIgU1RFUCAke3N0ZXAuc3RlcEluZGV4ICsgMX0gLyAke1RVVE9SSUFMX1NURVBTLmxlbmd0aH08L3NwYW4+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImdob3N0LWJ0blwiIGRhdGEtYWN0aW9uPVwidHV0b3JpYWwtc2tpcFwiPlNraXAgVHV0b3JpYWw8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxoMiBjbGFzcz1cImRvY2stdGl0bGVcIj4ke3N0ZXAudGl0bGV9PC9oMj5cbiAgICAgICAgPHAgY2xhc3M9XCJkb2NrLWJvZHlcIj4ke3N0ZXAuYm9keX08L3A+XG4gICAgICAgICR7cGxhbmV0Tm90ZX1cbiAgICAgICAgPGRpdiBjbGFzcz1cImRvY2stZm9vdGVyXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJhY3Rpb24taGludFwiPlx1RDgzRFx1REM0OSAke3N0ZXAuYWN0aW9uUHJvbXB0fTwvc3Bhbj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwicHJpbWFyeS1idG4gc20tYnRuXCIgZGF0YS1hY3Rpb249XCJ0dXRvcmlhbC1uZXh0XCI+XG4gICAgICAgICAgICAke3N0ZXAuc3RlcEluZGV4ID09PSBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxID8gJ0xhdW5jaCBGdWxsIE9ic2VydmF0b3J5JyA6IHN0ZXAuc3RlcEluZGV4ID09PSAyID8gJ09wZW4gU2lkZS1ieS1TaWRlIENvbXBhcmUnIDogJ05leHQgU3RlcCBcdTIxOTInfVxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNoYXJ0SW5zcGVjdG9yKHN0YXRlOiBIdWRSZW5kZXJTdGF0ZSk6IHN0cmluZyB7XG4gICAgY29uc3Qgc3lzID0gc3RhdGUuc2VsZWN0ZWRTeXN0ZW07XG4gICAgY29uc3QgaXNDbGFzc2lmaWVkID0gQm9vbGVhbihzdGF0ZS5jbGFzc2lmaWVkU3lzdGVtc1tzeXMuaWRdKTtcbiAgICBjb25zdCBjYW5DbGFzc2lmeSA9ICFzeXMuaXNTb2xhclJlZmVyZW5jZSAmJiAhc3lzLmlzUHJhY3RpY2UgJiYgIWlzQ2xhc3NpZmllZDtcblxuICAgIGNvbnN0IHBsYW5ldExpbmUgPSBzdGF0ZS5zZWxlY3RlZFBsYW5ldFxuICAgICAgPyBgPGRpdiBjbGFzcz1cImluc3BlY3Rvci1wbGFuZXRcIj5cbiAgICAgICAgICA8c3Ryb25nPiR7c3RhdGUuc2VsZWN0ZWRQbGFuZXQubmFtZX08L3N0cm9uZz4gKCR7c3RhdGUuc2VsZWN0ZWRQbGFuZXQuZGlzdGFuY2VBVX0gQVUgXHUyMDIyICR7c3RhdGUuc2VsZWN0ZWRQbGFuZXQubWFzc0VhcnRofSBNXHUyMjk1IFx1MjAyMiAke3N0YXRlLnNlbGVjdGVkUGxhbmV0LnJhZGl1c0VhcnRofSBSXHUyMjk1KTogJHtzdGF0ZS5zZWxlY3RlZFBsYW5ldC5mYWN0fVxuICAgICAgICAgPC9kaXY+YFxuICAgICAgOiBgPGRpdiBjbGFzcz1cImluc3BlY3Rvci1wbGFuZXQgbXV0ZWQtbm90ZVwiPlRpcDogRHJhZyBhbnkgcm93IG9udG8gYW5vdGhlciByb3cgdG8gY29tcGFyZSBzaWRlLWJ5LXNpZGUsIG9yIHRhcCBhbnkgZ2xvd2luZyBwbGFuZXQgZG90IHRvIGluc3BlY3QgaXQuPC9kaXY+YDtcblxuICAgIGNvbnN0IGNsYXNzaWZ5QmxvY2sgPSBjYW5DbGFzc2lmeVxuICAgICAgPyBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJjbGFzc2lmeS1yb3dcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImNsYXNzaWZ5LWxhYmVsXCI+Q2xhc3NpZnkgQmx1ZXByaW50ICgrMTAwIHB0cyk6PC9zcGFuPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjbGFzc2lmeS1idG5zXCI+XG4gICAgICAgICAgICAke1NZU1RFTV9DTEFTU19PUFRJT05TLm1hcChcbiAgICAgICAgICAgICAgKG9wdCkgPT5cbiAgICAgICAgICAgICAgICBgPGJ1dHRvbiBjbGFzcz1cImNoaXAtYnRuXCIgZGF0YS1hY3Rpb249XCJjbGFzc2lmeVwiIGRhdGEtc3lzPVwiJHtzeXMuaWR9XCIgZGF0YS1ndWVzcz1cIiR7b3B0LnZhbHVlfVwiIHRpdGxlPVwiJHtvcHQuc2hvcnREZXNjfVwiPiR7b3B0LmxhYmVsfTwvYnV0dG9uPmBcbiAgICAgICAgICAgICkuam9pbignJyl9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYFxuICAgICAgOiAnJztcblxuICAgIGNvbnN0IGZlZWRiYWNrQmxvY2sgPSBzdGF0ZS5jbGFzc2lmeUZlZWRiYWNrXG4gICAgICA/IGA8ZGl2IGNsYXNzPVwiY2xhc3NpZnktZmVlZGJhY2sgJHtzdGF0ZS5jbGFzc2lmeUZlZWRiYWNrLmNvcnJlY3QgPyAnb2snIDogJ3dhcm4nfVwiPiR7c3RhdGUuY2xhc3NpZnlGZWVkYmFjay5tZXNzYWdlfTwvZGl2PmBcbiAgICAgIDogJyc7XG5cbiAgICByZXR1cm4gYFxuICAgICAgPGRpdiBjbGFzcz1cImJvdHRvbS1kb2NrIGNoYXJ0LWRvY2tcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImluc3BlY3Rvci10b3BcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaW5zcGVjdG9yLWluZm9cIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJpbnNwZWN0b3ItdGl0bGUtcm93XCI+XG4gICAgICAgICAgICAgIDxzdHJvbmc+JHtzeXMubmFtZX08L3N0cm9uZz5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0YWctcGlsbFwiPiR7c3lzLnN0YXJUeXBlfTwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0YWctcGlsbCBhY2NlbnRcIj4ke2lzQ2xhc3NpZmllZCB8fCBzeXMuaXNTb2xhclJlZmVyZW5jZSA/IHN5cy5hcmNoZXR5cGVMYWJlbCA6ICdVbmNsYXNzaWZpZWQnfTwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0YWctcGlsbFwiPiR7c3lzLm1ldHJpY3MuaW5zaWRlTWVyY3VyeUNvdW50fS8ke3N5cy5wbGFuZXRzLmxlbmd0aH0gaW5zaWRlIE1lcmN1cnk8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxwIGNsYXNzPVwiaW5zcGVjdG9yLXN1bW1hcnlcIj4ke3N5cy5zdW1tYXJ5fTwvcD5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaW5zcGVjdG9yLW1ldHJpY3NcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtY2hpcFwiPjxzcGFuPk1hc3MgVW5pZm9ybWl0eTwvc3Bhbj48c3Ryb25nPiR7c3lzLm1ldHJpY3MubWFzc1VuaWZvcm1pdHl9JTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy1jaGlwXCI+PHNwYW4+U3BhY2luZyBSZWd1bGFyaXR5PC9zcGFuPjxzdHJvbmc+JHtzeXMubWV0cmljcy5zcGFjaW5nUmVndWxhcml0eX0lPC9zdHJvbmc+PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWNoaXBcIj48c3Bhbj5PdXRlciBHaWFudDwvc3Bhbj48c3Ryb25nPiR7c3lzLm1ldHJpY3MuaGFzT3V0ZXJHaWFudCA/ICdZRVMnIDogJ05PJ308L3N0cm9uZz48L2Rpdj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJwcmltYXJ5LWJ0biBzbS1idG5cIiBkYXRhLWFjdGlvbj1cInBpbi1jb21wYXJlXCIgZGF0YS1zeXM9XCIke3N5cy5pZH1cIj5Db21wYXJlIHZzIFNvbGFyPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICAke3BsYW5ldExpbmV9XG4gICAgICAgICR7Y2xhc3NpZnlCbG9ja31cbiAgICAgICAgJHtmZWVkYmFja0Jsb2NrfVxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ29tcGFyZUJhcihzdGF0ZTogSHVkUmVuZGVyU3RhdGUpOiBzdHJpbmcge1xuICAgIGNvbnN0IG9wdGlvbnNBID0gUkVBTF9TWVNURU1TLm1hcChcbiAgICAgIChzKSA9PiBgPG9wdGlvbiB2YWx1ZT1cIiR7cy5pZH1cIiAke3MuaWQgPT09IHN0YXRlLmNvbXBhcmVBLmlkID8gJ3NlbGVjdGVkJyA6ICcnfT4ke3MubmFtZX08L29wdGlvbj5gXG4gICAgKS5qb2luKCcnKTtcbiAgICBjb25zdCBvcHRpb25zQiA9IFJFQUxfU1lTVEVNUy5tYXAoXG4gICAgICAocykgPT4gYDxvcHRpb24gdmFsdWU9XCIke3MuaWR9XCIgJHtzLmlkID09PSBzdGF0ZS5jb21wYXJlQi5pZCA/ICdzZWxlY3RlZCcgOiAnJ30+JHtzLm5hbWV9PC9vcHRpb24+YFxuICAgICkuam9pbignJyk7XG5cbiAgICBjb25zdCBhID0gc3RhdGUuY29tcGFyZUE7XG4gICAgY29uc3QgYiA9IHN0YXRlLmNvbXBhcmVCO1xuICAgIGNvbnN0IGluc2lnaHQgPVxuICAgICAgYS5tZXRyaWNzLmhhc091dGVyR2lhbnQgIT09IGIubWV0cmljcy5oYXNPdXRlckdpYW50XG4gICAgICAgID8gYCR7YS5tZXRyaWNzLmhhc091dGVyR2lhbnQgPyBhLm5hbWUgOiBiLm5hbWV9IGhhcyBhbiBvdXRlciBnYXMgZ2lhbnQgc2hhcGluZyB3aWRlciBvcmJpdHMsIHdoaWxlICR7XG4gICAgICAgICAgICBhLm1ldHJpY3MuaGFzT3V0ZXJHaWFudCA/IGIubmFtZSA6IGEubmFtZVxuICAgICAgICAgIH0gcGFja3MgdW5pZm9ybSB3b3JsZHMgdGlnaHRseSBpbnNpZGUgTWVyY3VyeSdzIG9yYml0LmBcbiAgICAgICAgOiBgTm90aWNlIGhvdyBib3RoIHN5c3RlbXMgY29tcGFyZSBvbiB0aGUgMC4zOSBBVSBNZXJjdXJ5IGJlbmNobWFyayEgVG9nZ2xlIExPRyBcdTIxOTQgTElORUFSIHRvIGZlZWwgdGhlIHRydWUgZGlzdGFuY2UgY29udHJhc3QuYDtcblxuICAgIHJldHVybiBgXG4gICAgICA8ZGl2IGNsYXNzPVwiYm90dG9tLWRvY2sgY29tcGFyZS1kb2NrXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjb21wYXJlLXNlbGVjdG9yc1wiPlxuICAgICAgICAgIDxsYWJlbCBjbGFzcz1cInNlbGVjdC1ncm91cFwiPlxuICAgICAgICAgICAgPHNwYW4+U3lzdGVtIEE8L3NwYW4+XG4gICAgICAgICAgICA8c2VsZWN0IGRhdGEtYWN0aW9uPVwiY29tcGFyZS1hXCI+JHtvcHRpb25zQX08L3NlbGVjdD5cbiAgICAgICAgICA8L2xhYmVsPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwidnMtYmFkZ2VcIj5WUzwvc3Bhbj5cbiAgICAgICAgICA8bGFiZWwgY2xhc3M9XCJzZWxlY3QtZ3JvdXBcIj5cbiAgICAgICAgICAgIDxzcGFuPlN5c3RlbSBCPC9zcGFuPlxuICAgICAgICAgICAgPHNlbGVjdCBkYXRhLWFjdGlvbj1cImNvbXBhcmUtYlwiPiR7b3B0aW9uc0J9PC9zZWxlY3Q+XG4gICAgICAgICAgPC9sYWJlbD5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwic2Vjb25kYXJ5LWJ0biBzbS1idG5cIiBkYXRhLWFjdGlvbj1cIm1vZGVcIiBkYXRhLW1vZGU9XCJjaGFydFwiPkJhY2sgdG8gQ2hhcnQ8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjb21wYXJlLWluc2lnaHRcIj5cbiAgICAgICAgICA8c3Bhbj4ke2luc2lnaHR9PC9zcGFuPlxuICAgICAgICAgICR7XG4gICAgICAgICAgICBzdGF0ZS5zZWxlY3RlZFBsYW5ldFxuICAgICAgICAgICAgICA/IGA8c3BhbiBjbGFzcz1cImlubGluZS10YWdcIj5TZWxlY3RlZDogJHtzdGF0ZS5zZWxlY3RlZFBsYW5ldC5uYW1lfSAoJHtzdGF0ZS5zZWxlY3RlZFBsYW5ldC5kaXN0YW5jZUFVfSBBVSwgJHtzdGF0ZS5zZWxlY3RlZFBsYW5ldC5tYXNzRWFydGh9IE1cdTIyOTUpPC9zcGFuPmBcbiAgICAgICAgICAgICAgOiAnJ1xuICAgICAgICAgIH1cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJCdWlsZGVyUGFuZWwoc3RhdGU6IEh1ZFJlbmRlclN0YXRlKTogc3RyaW5nIHtcbiAgICBjb25zdCByZXAgPSBzdGF0ZS5idWlsZGVyUmVwb3J0O1xuICAgIGNvbnN0IHN0YXR1c0NsYXNzID1cbiAgICAgIHJlcC5vdmVyYWxsID09PSAnc3RhYmxlJ1xuICAgICAgICA/ICdzdGF0dXMtb2snXG4gICAgICAgIDogcmVwLm92ZXJhbGwgPT09ICdjYXV0aW9uJ1xuICAgICAgICA/ICdzdGF0dXMtd2FybidcbiAgICAgICAgOiByZXAub3ZlcmFsbCA9PT0gJ3Vuc3RhYmxlJ1xuICAgICAgICA/ICdzdGF0dXMtYmFkJ1xuICAgICAgICA6ICdzdGF0dXMtaWRsZSc7XG5cbiAgICBjb25zdCBjb250cmFjdHNIdG1sID0gQlVJTERFUl9DT05UUkFDVFMubWFwKChjKSA9PiB7XG4gICAgICBjb25zdCBkb25lID0gc3RhdGUuY29tcGxldGVkQ29udHJhY3RzLmluY2x1ZGVzKGMuaWQpO1xuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImNvbnRyYWN0LWl0ZW0gJHtkb25lID8gJ2RvbmUnIDogJyd9XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNvbnRyYWN0LWhlYWRcIj5cbiAgICAgICAgICAgIDxzcGFuPiR7ZG9uZSA/ICdcdTI3MTMnIDogJ1x1MjVDQid9ICR7Yy50aXRsZX08L3NwYW4+XG4gICAgICAgICAgICA8c3Ryb25nPiske2MucmV3YXJkfTwvc3Ryb25nPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjb250cmFjdC1kZXNjXCI+JHtjLmRlc2NyaXB0aW9ufTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfSkuam9pbignJyk7XG5cbiAgICByZXR1cm4gYFxuICAgICAgPGRpdiBjbGFzcz1cImJ1aWxkZXItc2lkZWJhclwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiYnVpbGRlci1zZWN0aW9uXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNlY3Rpb24tbGFiZWxcIj4xLiBFQVJMWSBESVNLIE1BU1MgQlVER0VUPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1yb3dcIj5cbiAgICAgICAgICAgIDxpbnB1dCB0eXBlPVwicmFuZ2VcIiBtaW49XCI0MFwiIG1heD1cIjc1MFwiIHN0ZXA9XCIxMFwiIHZhbHVlPVwiJHtzdGF0ZS5idWlsZGVyRGlza01hc3N9XCIgZGF0YS1hY3Rpb249XCJkaXNrLW1hc3NcIiAvPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtb25vLXZhbFwiPiR7TWF0aC5yb3VuZChyZXAuZGlza01hc3NVc2VkKX0gLyAke3N0YXRlLmJ1aWxkZXJEaXNrTWFzc30gTVx1MjI5NTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGlueS1oaW50XCI+TG93IGRpc2sgXHUyMTkyIHJvY2t5IHBvZHMuIEhpZ2ggZGlzayAoXHUyMjY1MzUwIE1cdTIyOTUpIFx1MjE5MiB1bmxvY2tzIEp1cGl0ZXItY2xhc3MgR2FzIEdpYW50cyE8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cImJ1aWxkZXItc2VjdGlvblwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzZWN0aW9uLWxhYmVsXCI+Mi4gVEFQIFJJTkcgVE8gUExBQ0UgUExBTkVUIChEUkFHIFRPIE1PVkUpPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInBhbGV0dGUtZ3JpZFwiPlxuICAgICAgICAgICAgJHtQTEFORVRfUEFMRVRURS5tYXAoKGl0ZW0pID0+IHtcbiAgICAgICAgICAgICAgY29uc3QgYWN0aXZlID0gc3RhdGUuYnVpbGRlclBhbGV0dGVUeXBlID09PSBpdGVtLnR5cGU7XG4gICAgICAgICAgICAgIHJldHVybiBgXG4gICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInBhbGV0dGUtYnRuICR7YWN0aXZlID8gJ2FjdGl2ZScgOiAnJ31cIiBkYXRhLWFjdGlvbj1cInBhbGV0dGVcIiBkYXRhLXR5cGU9XCIke2l0ZW0udHlwZX1cIiB0aXRsZT1cIiR7aXRlbS5kZXNjfVwiPlxuICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJwYWxldHRlLWRvdFwiIHN0eWxlPVwiYmFja2dyb3VuZDoke2l0ZW0uY29sb3J9XCI+PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJwYWxldHRlLW5hbWVcIj4ke2l0ZW0ubGFiZWx9PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJwYWxldHRlLW1hc3NcIj4ke2l0ZW0ubWFzc0VhcnRofSBNXHUyMjk1PC9zcGFuPlxuICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICBgO1xuICAgICAgICAgICAgfSkuam9pbignJyl9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJidWlsZGVyLXNlY3Rpb24gc3RhYmlsaXR5LWJveCAke3N0YXR1c0NsYXNzfVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGFiaWxpdHktaGVhZFwiPlxuICAgICAgICAgICAgPHN0cm9uZz4ke3JlcC5oZWFkbGluZX08L3N0cm9uZz5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibW9uby12YWxcIj4ke3JlcC5zY29yZX0lPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxwIGNsYXNzPVwic3RhYmlsaXR5LWFkdmljZVwiPiR7cmVwLmFkdmljZX08L3A+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1pbmktbWV0cmljcy1yb3dcIj5cbiAgICAgICAgICAgIDxzcGFuPlVuaWZvcm1pdHk6IDxzdHJvbmc+JHtyZXAubWV0cmljcy5tYXNzVW5pZm9ybWl0eX0lPC9zdHJvbmc+PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4+U3BhY2luZzogPHN0cm9uZz4ke3JlcC5tZXRyaWNzLnNwYWNpbmdSZWd1bGFyaXR5fSU8L3N0cm9uZz48L3NwYW4+XG4gICAgICAgICAgICA8c3Bhbj5HaWFudDogPHN0cm9uZz4ke3JlcC5tZXRyaWNzLmhhc091dGVyR2lhbnQgPyAnWUVTJyA6ICdOTyd9PC9zdHJvbmc+PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwiYnVpbGRlci1hY3Rpb25zXCI+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInByaW1hcnktYnRuIHNtLWJ0blwiIGRhdGEtYWN0aW9uPVwicnVuLXRlc3RcIiAke3N0YXRlLmJ1aWxkZXJQbGFuZXRzLmxlbmd0aCA9PT0gMCA/ICdkaXNhYmxlZCcgOiAnJ30+XG4gICAgICAgICAgICAke3N0YXRlLmJ1aWxkZXJTaW1SdW5uaW5nID8gJ1Rlc3RpbmcgT3JiaXRzLi4uJyA6ICdSdW4gU3RhYmlsaXR5IFRlc3QnfVxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICR7XG4gICAgICAgICAgICBzdGF0ZS5idWlsZGVyU2VsZWN0ZWRQbGFuZXRJZFxuICAgICAgICAgICAgICA/IGA8YnV0dG9uIGNsYXNzPVwiZGFuZ2VyLWJ0biBzbS1idG5cIiBkYXRhLWFjdGlvbj1cInJlbW92ZS1wbGFuZXRcIj5SZW1vdmUgU2VsZWN0ZWQ8L2J1dHRvbj5gXG4gICAgICAgICAgICAgIDogJydcbiAgICAgICAgICB9XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInNlY29uZGFyeS1idG4gc20tYnRuXCIgZGF0YS1hY3Rpb249XCJwcmVzZXQtcG9kXCI+UG9kIFByZXNldDwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJzZWNvbmRhcnktYnRuIHNtLWJ0blwiIGRhdGEtYWN0aW9uPVwicHJlc2V0LXNvbGFyXCI+U29sYXIgUHJlc2V0PC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImdob3N0LWJ0biBzbS1idG5cIiBkYXRhLWFjdGlvbj1cImNsZWFyLWJ1aWxkZXJcIj5DbGVhcjwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwiYnVpbGRlci1zZWN0aW9uIGNvbnRyYWN0cy1saXN0XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNlY3Rpb24tbGFiZWxcIj5BUkNISVRFQ1QgQ09OVFJBQ1RTPC9kaXY+XG4gICAgICAgICAgJHtjb250cmFjdHNIdG1sfVxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNvbmNlcHRNb2RhbChjb25jZXB0OiBDb25jZXB0RW50cnkpOiBzdHJpbmcge1xuICAgIHJldHVybiBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3BcIiBkYXRhLWFjdGlvbj1cImNsb3NlLW1vZGFsXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkXCIgb25jbGljaz1cImV2ZW50LnN0b3BQcm9wYWdhdGlvbigpXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhZGdlXCI+JHtjb25jZXB0LmJhZGdlfTwvZGl2PlxuICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtjb25jZXB0LnRpdGxlfTwvaDI+XG4gICAgICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCI+JHtjb25jZXB0LnBsYWluRGVmaW5pdGlvbn08L3A+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhbGxvdXRcIj5cbiAgICAgICAgICAgIDxzdHJvbmc+UmVhbC1Xb3JsZCBBc3Ryb25vbXkgQ29ubmVjdGlvbjo8L3N0cm9uZz4gJHtjb25jZXB0LnJlYWxXb3JsZExpbmt9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLXRpcFwiPlxuICAgICAgICAgICAgPHN0cm9uZz5BcmNoaXRlY3QgVGlwOjwvc3Ryb25nPiAke2NvbmNlcHQucXVpY2tUaXB9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInByaW1hcnktYnRuXCIgZGF0YS1hY3Rpb249XCJjbG9zZS1tb2RhbFwiPkdvdCBJdCE8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJHbG9zc2FyeU1vZGFsKHVubG9ja2VkSWRzOiBzdHJpbmdbXSk6IHN0cmluZyB7XG4gICAgY29uc3QgZW50cmllcyA9IE9iamVjdC52YWx1ZXMoQ09OQ0VQVFMpO1xuICAgIHJldHVybiBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3BcIiBkYXRhLWFjdGlvbj1cImNsb3NlLW1vZGFsXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkIGdsb3NzYXJ5LWNhcmRcIiBvbmNsaWNrPVwiZXZlbnQuc3RvcFByb3BhZ2F0aW9uKClcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyLXJvd1wiPlxuICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhZGdlXCI+Sy0xMiBBU1RST05PTVkgSEFOREJPT0s8L2Rpdj5cbiAgICAgICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5CbHVlcHJpbnQgR2xvc3Nhcnk8L2gyPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwic2Vjb25kYXJ5LWJ0biBzbS1idG5cIiBkYXRhLWFjdGlvbj1cImNsb3NlLW1vZGFsXCI+Q2xvc2U8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktZ3JpZFwiPlxuICAgICAgICAgICAgJHtlbnRyaWVzXG4gICAgICAgICAgICAgIC5tYXAoKGMpID0+IHtcbiAgICAgICAgICAgICAgICBjb25zdCBzZWVuID0gdW5sb2NrZWRJZHMuaW5jbHVkZXMoYy5pZCk7XG4gICAgICAgICAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1pdGVtICR7c2VlbiA/ICdzZWVuJyA6ICcnfVwiPlxuICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktaXRlbS1oZWFkXCI+XG4gICAgICAgICAgICAgICAgICAgICAgPHN0cm9uZz4ke2MudGl0bGV9PC9zdHJvbmc+XG4gICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0YWctcGlsbFwiPiR7Yy5iYWRnZX08L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICA8cD4ke2MucGxhaW5EZWZpbml0aW9ufTwvcD5cbiAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWxpbmtcIj4ke2MucmVhbFdvcmxkTGlua308L2Rpdj5cbiAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgIGA7XG4gICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgIC5qb2luKCcnKX1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignW2RhdGEtYWN0aW9uXScpLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICBjb25zdCBhY3Rpb24gPSBlbC5kYXRhc2V0LmFjdGlvbjtcbiAgICAgIGlmIChlbC50YWdOYW1lID09PSAnU0VMRUNUJykge1xuICAgICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdjaGFuZ2UnLCAoZXYpID0+IHtcbiAgICAgICAgICBjb25zdCB2YWwgPSAoZXYudGFyZ2V0IGFzIEhUTUxTZWxlY3RFbGVtZW50KS52YWx1ZTtcbiAgICAgICAgICBpZiAoYWN0aW9uID09PSAnY29tcGFyZS1hJykgdGhpcy5jYi5vbkNvbXBhcmVTZWxlY3QoJ0EnLCB2YWwpO1xuICAgICAgICAgIGlmIChhY3Rpb24gPT09ICdjb21wYXJlLWInKSB0aGlzLmNiLm9uQ29tcGFyZVNlbGVjdCgnQicsIHZhbCk7XG4gICAgICAgIH0pO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoZWwudGFnTmFtZSA9PT0gJ0lOUFVUJykge1xuICAgICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsIChldikgPT4ge1xuICAgICAgICAgIGNvbnN0IHZhbCA9IE51bWJlcigoZXYudGFyZ2V0IGFzIEhUTUxJbnB1dEVsZW1lbnQpLnZhbHVlKTtcbiAgICAgICAgICBpZiAoYWN0aW9uID09PSAnZGlzay1tYXNzJykgdGhpcy5jYi5vbkJ1aWxkZXJEaXNrTWFzcyh2YWwpO1xuICAgICAgICB9KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChldikgPT4ge1xuICAgICAgICBldi5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgICAgc3dpdGNoIChhY3Rpb24pIHtcbiAgICAgICAgICBjYXNlICdzdGFydCc6XG4gICAgICAgICAgICB0aGlzLmNiLm9uU3RhcnRNaXNzaW9uKCk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICBjYXNlICdqdW1wLWJ1aWxkZXInOlxuICAgICAgICAgICAgdGhpcy5jYi5vbkp1bXBCdWlsZGVyKCk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICBjYXNlICdtb2RlJzpcbiAgICAgICAgICAgIHRoaXMuY2Iub25TZXRNb2RlKChlbC5kYXRhc2V0Lm1vZGUgYXMgR2FtZU1vZGUpID8/ICdjaGFydCcpO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgY2FzZSAnc2NhbGUnOlxuICAgICAgICAgICAgdGhpcy5jYi5vblRvZ2dsZVNjYWxlKCk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICBjYXNlICdtdXRlJzpcbiAgICAgICAgICAgIHRoaXMuY2Iub25Ub2dnbGVNdXRlKCk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICBjYXNlICdnbG9zc2FyeSc6XG4gICAgICAgICAgICB0aGlzLmNiLm9uT3Blbkdsb3NzYXJ5KCk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICBjYXNlICd0dXRvcmlhbCc6XG4gICAgICAgICAgICB0aGlzLmNiLm9uU2V0TW9kZSgndHV0b3JpYWwnKTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIGNhc2UgJ2Nsb3NlLW1vZGFsJzpcbiAgICAgICAgICAgIHRoaXMuY2Iub25DbG9zZU1vZGFsKCk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICBjYXNlICd0dXRvcmlhbC1uZXh0JzpcbiAgICAgICAgICAgIHRoaXMuY2Iub25UdXRvcmlhbE5leHQoKTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIGNhc2UgJ3R1dG9yaWFsLXNraXAnOlxuICAgICAgICAgICAgdGhpcy5jYi5vblR1dG9yaWFsU2tpcCgpO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgY2FzZSAncGluLWNvbXBhcmUnOlxuICAgICAgICAgICAgaWYgKGVsLmRhdGFzZXQuc3lzKSB0aGlzLmNiLm9uUGluVG9Db21wYXJlKGVsLmRhdGFzZXQuc3lzKTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIGNhc2UgJ2NsYXNzaWZ5JzpcbiAgICAgICAgICAgIGlmIChlbC5kYXRhc2V0LnN5cyAmJiBlbC5kYXRhc2V0Lmd1ZXNzKSB7XG4gICAgICAgICAgICAgIHRoaXMuY2Iub25DbGFzc2lmeVN5c3RlbShlbC5kYXRhc2V0LnN5cywgZWwuZGF0YXNldC5ndWVzcyBhcyBBcmNoaXRlY3R1cmVDbGFzcyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICBjYXNlICdwYWxldHRlJzpcbiAgICAgICAgICAgIGlmIChlbC5kYXRhc2V0LnR5cGUpIHtcbiAgICAgICAgICAgICAgdGhpcy5jYi5vbkJ1aWxkZXJTZWxlY3RQYWxldHRlKGVsLmRhdGFzZXQudHlwZSBhcyBQbGFuZXRUeXBlKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIGNhc2UgJ3J1bi10ZXN0JzpcbiAgICAgICAgICAgIHRoaXMuY2Iub25CdWlsZGVyUnVuVGVzdCgpO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgY2FzZSAnY2xlYXItYnVpbGRlcic6XG4gICAgICAgICAgICB0aGlzLmNiLm9uQnVpbGRlckNsZWFyKCk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICBjYXNlICdwcmVzZXQtcG9kJzpcbiAgICAgICAgICAgIHRoaXMuY2Iub25CdWlsZGVyTG9hZFByZXNldCgncG9kJyk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICBjYXNlICdwcmVzZXQtc29sYXInOlxuICAgICAgICAgICAgdGhpcy5jYi5vbkJ1aWxkZXJMb2FkUHJlc2V0KCdzb2xhcicpO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgY2FzZSAncmVtb3ZlLXBsYW5ldCc6XG4gICAgICAgICAgICB0aGlzLmNiLm9uQnVpbGRlclJlbW92ZVNlbGVjdGVkKCk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbyB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuaW1wb3J0IHtcbiAgbG9hZFN0YXRlLFxuICByZWdpc3RlckF1dG9TYXZlLFxuICBzYXZlU3RhdGUsXG59IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHtcbiAgQlVJTERFUl9DT05UUkFDVFMsXG4gIENPTkNFUFRTLFxuICBQTEFORVRfUEFMRVRURSxcbiAgVFVUT1JJQUxfU1RFUFMsXG59IGZyb20gJy4vZGF0YS9jb25jZXB0cyc7XG5pbXBvcnQge1xuICBnZXRTeXN0ZW1CeUlkLFxuICBQUkFDVElDRV9TWVNURU0sXG4gIFJFQUxfU1lTVEVNUyxcbn0gZnJvbSAnLi9kYXRhL3N5c3RlbXMnO1xuaW1wb3J0IHtcbiAgQmx1ZXByaW50Q2FudmFzUmVuZGVyZXIsXG4gIEJ1aWxkZXJTcGFyayxcbiAgbm9ybWFsaXplZFRvQnVpbGRlckFVLFxuICBSZW5kZXJDb250ZXh0U3RhdGUsXG59IGZyb20gJy4vcmVuZGVyL2JsdWVwcmludENhbnZhcyc7XG5pbXBvcnQgeyBldmFsdWF0ZVN5c3RlbVN0YWJpbGl0eSB9IGZyb20gJy4vc2ltdWxhdGlvbi9zdGFiaWxpdHknO1xuaW1wb3J0IHR5cGUge1xuICBBcmNoaXRlY3R1cmVDbGFzcyxcbiAgQnVpbGRlclBsYW5ldCxcbiAgQ29uY2VwdEVudHJ5LFxuICBHYW1lTW9kZSxcbiAgR2FtZVNjcmVlbixcbiAgUGxhbmV0RGF0YSxcbiAgUGxhbmV0VHlwZSxcbiAgU2F2ZURhdGEsXG4gIFNjYWxlTW9kZSxcbiAgU3RhclN5c3RlbURhdGEsXG59IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vdWkvaHVkJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgc2NvcmU6IDAsXG4gIHR1dG9yaWFsQ29tcGxldGVkOiBmYWxzZSxcbiAgY2xhc3NpZmllZFN5c3RlbXM6IHt9LFxuICB1bmxvY2tlZENvbmNlcHRzOiBbJ21lcmN1cnlfb3JiaXQnXSxcbiAgY29tcGxldGVkQ29udHJhY3RzOiBbXSxcbiAgaW5zcGVjdGVkU3lzdGVtczogW10sXG59O1xuXG5jb25zdCBBVURJT19UUkFDS1MgPSB7XG4gIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fYmx1ZXByaW50Lm1wMycsXG4gIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICBzbmFwOiAnYXNzZXRzL2F1ZGlvL3NmeF9zbmFwLndhdicsXG4gIHVubG9jazogJ2Fzc2V0cy9hdWRpby9zZnhfdW5sb2NrLndhdicsXG4gIHBsYWNlOiAnYXNzZXRzL2F1ZGlvL3NmeF9wbGFjZS53YXYnLFxuICBzdGFibGU6ICdhc3NldHMvYXVkaW8vc2Z4X3N0YWJsZS53YXYnLFxuICB3YXJuOiAnYXNzZXRzL2F1ZGlvL3NmeF93YXJuLndhdicsXG4gIGNvbGxpZGU6ICdhc3NldHMvYXVkaW8vc2Z4X2NvbGxpZGUud2F2JyxcbiAgdG9nZ2xlOiAnYXNzZXRzL2F1ZGlvL3NmeF90b2dnbGUud2F2Jyxcbn07XG5cbmZ1bmN0aW9uIGNvbXB1dGVSYW5rKHNjb3JlOiBudW1iZXIpOiBzdHJpbmcge1xuICBpZiAoc2NvcmUgPj0gMTUwMCkgcmV0dXJuICdMZWFkIEV4b3BsYW5ldCBBcmNoaXRlY3QnO1xuICBpZiAoc2NvcmUgPj0gOTAwKSByZXR1cm4gJ1NlbmlvciBPcmJpdGFsIEFuYWx5c3QnO1xuICBpZiAoc2NvcmUgPj0gNDUwKSByZXR1cm4gJ1N5c3RlbSBDYXJ0b2dyYXBoZXInO1xuICBpZiAoc2NvcmUgPj0gMTUwKSByZXR1cm4gJ09ic2VydmF0b3J5IEZlbGxvdyc7XG4gIHJldHVybiAnSnVuaW9yIFN0YXIgTWFwcGVyJztcbn1cblxuY2xhc3MgU3RhclN5c3RlbUJsdWVwcmludHNHYW1lIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIHJlbmRlcmVyOiBCbHVlcHJpbnRDYW52YXNSZW5kZXJlcjtcbiAgcHJpdmF0ZSBodWQ6IEh1ZENvbnRyb2xsZXI7XG4gIHByaXZhdGUgYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgYmdtVm9sdW1lOiAwLjI4LFxuICAgIHNmeFZvbHVtZTogMC41NSxcbiAgICBtdXRlU3RvcmFnZUtleTogJ3NzYl9tdXRlZF92MScsXG4gIH0pO1xuICBwcml2YXRlIGF1ZGlvUmVhZHkgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgLy8gQ29yZSBnYW1lIHN0YXRlXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBtb2RlOiBHYW1lTW9kZSA9ICd0dXRvcmlhbCc7XG4gIHByaXZhdGUgc2NhbGVNb2RlOiBTY2FsZU1vZGUgPSAnbG9nJztcbiAgcHJpdmF0ZSBsb2dCbGVuZCA9IDE7XG4gIHByaXZhdGUgc2ltVGltZSA9IDA7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgLy8gU2F2ZWFibGUgcHJvZ3Jlc3NcbiAgcHJpdmF0ZSBzYXZlOiBTYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuXG4gIC8vIENoYXJ0ICYgQ29tcGFyZSBzdGF0ZVxuICBwcml2YXRlIHN5c3RlbU9yZGVyOiBTdGFyU3lzdGVtRGF0YVtdID0gWy4uLlJFQUxfU1lTVEVNU107XG4gIHByaXZhdGUgc2VsZWN0ZWRTeXN0ZW1JZCA9ICd0cmFwcGlzdC0xJztcbiAgcHJpdmF0ZSBzZWxlY3RlZFBsYW5ldDogUGxhbmV0RGF0YSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGNvbXBhcmVBSWQgPSAndHJhcHBpc3QtMSc7XG4gIHByaXZhdGUgY29tcGFyZUJJZCA9ICdzb2xhci1zeXN0ZW0nO1xuICBwcml2YXRlIHNjcm9sbFkgPSAwO1xuICBwcml2YXRlIG1heFNjcm9sbFkgPSAwO1xuICBwcml2YXRlIGNsYXNzaWZ5RmVlZGJhY2s6IHsgY29ycmVjdDogYm9vbGVhbjsgbWVzc2FnZTogc3RyaW5nIH0gfCBudWxsID0gbnVsbDtcblxuICAvLyBUdXRvcmlhbCBzdGF0ZVxuICBwcml2YXRlIHR1dG9yaWFsU3RlcCA9IDA7XG5cbiAgLy8gRHJhZyBzdGF0ZSAoY2hhcnQgcm93cyAmIGJ1aWxkZXIgcGxhbmV0cylcbiAgcHJpdmF0ZSBwb2ludGVyRG93blBvczogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcG9pbnRlckRvd25Sb3dJbmRleDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ1Jvd0luZGV4OiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnUG9pbnRlclkgPSAwO1xuICBwcml2YXRlIGRyYWdIb3ZlckluZGV4OiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzY3JvbGxEcmFnU3RhcnRZOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzY3JvbGxTdGFydE9mZnNldCA9IDA7XG5cbiAgLy8gQnVpbGRlciBzdGF0ZVxuICBwcml2YXRlIGJ1aWxkZXJEaXNrTWFzcyA9IDEyMDtcbiAgcHJpdmF0ZSBidWlsZGVyUGFsZXR0ZVR5cGU6IFBsYW5ldFR5cGUgPSAnc3VwZXItZWFydGgnO1xuICBwcml2YXRlIGJ1aWxkZXJQbGFuZXRzOiBCdWlsZGVyUGxhbmV0W10gPSBbXTtcbiAgcHJpdmF0ZSBidWlsZGVyU2VsZWN0ZWRQbGFuZXRJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYnVpbGRlckRyYWdnaW5nSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJ1aWxkZXJIb3ZlckFVOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBidWlsZGVyU2ltVGVzdFByb2dyZXNzID0gMDtcbiAgcHJpdmF0ZSBidWlsZGVyU2ltUnVubmluZyA9IGZhbHNlO1xuICBwcml2YXRlIGJ1aWxkZXJTcGFya3M6IEJ1aWxkZXJTcGFya1tdID0gW107XG4gIHByaXZhdGUgYnVpbGRlck5leHROdW0gPSAxO1xuXG4gIC8vIE1vZGFscyAmIFRvYXN0c1xuICBwcml2YXRlIGFjdGl2ZUNvbmNlcHQ6IENvbmNlcHRFbnRyeSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGdsb3NzYXJ5T3BlbiA9IGZhbHNlO1xuICBwcml2YXRlIHRvYXN0TWVzc2FnZTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdG9hc3RUaW1lciA9IDA7XG5cbiAgcHJpdmF0ZSBsYXN0VGltZXN0YW1wID0gMDtcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQgfCBudWxsO1xuICAgIGNvbnN0IGh1ZFJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJvb3QnKSBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgaWYgKCFjYW52YXMgfHwgIWh1ZFJvb3QpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignTWlzc2luZyAjZ2FtZS1jYW52YXMgb3IgI2h1ZC1yb290IGluIGluZGV4Lmh0bWwnKTtcbiAgICB9XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgdGhpcy5yZW5kZXJlciA9IG5ldyBCbHVlcHJpbnRDYW52YXNSZW5kZXJlcihjYW52YXMpO1xuICAgIHRoaXMuaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIoaHVkUm9vdCwge1xuICAgICAgb25TdGFydE1pc3Npb246ICgpID0+IHRoaXMuc3RhcnRNaXNzaW9uKCksXG4gICAgICBvbkp1bXBCdWlsZGVyOiAoKSA9PiB7XG4gICAgICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICAgIHRoaXMuc2V0TW9kZSgnYnVpbGRlcicpO1xuICAgICAgfSxcbiAgICAgIG9uU2V0TW9kZTogKG0pID0+IHRoaXMuc2V0TW9kZShtKSxcbiAgICAgIG9uVG9nZ2xlU2NhbGU6ICgpID0+IHRoaXMudG9nZ2xlU2NhbGUoKSxcbiAgICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdGhpcy50b2dnbGVNdXRlKCksXG4gICAgICBvbk9wZW5HbG9zc2FyeTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IG51bGw7XG4gICAgICAgIHRoaXMuZ2xvc3NhcnlPcGVuID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgICB9LFxuICAgICAgb25DbG9zZU1vZGFsOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gbnVsbDtcbiAgICAgICAgdGhpcy5nbG9zc2FyeU9wZW4gPSBmYWxzZTtcbiAgICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgICB9LFxuICAgICAgb25UdXRvcmlhbE5leHQ6ICgpID0+IHRoaXMuYWR2YW5jZVR1dG9yaWFsKCksXG4gICAgICBvblR1dG9yaWFsU2tpcDogKCkgPT4gdGhpcy5jb21wbGV0ZVR1dG9yaWFsKCksXG4gICAgICBvbkNvbXBhcmVTZWxlY3Q6IChzbG90LCBpZCkgPT4ge1xuICAgICAgICB0aGlzLnBsYXlTZngoJ3NuYXAnKTtcbiAgICAgICAgaWYgKHNsb3QgPT09ICdBJykgdGhpcy5jb21wYXJlQUlkID0gaWQ7XG4gICAgICAgIGVsc2UgdGhpcy5jb21wYXJlQklkID0gaWQ7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRQbGFuZXQgPSBudWxsO1xuICAgICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICAgIH0sXG4gICAgICBvblBpblRvQ29tcGFyZTogKGlkKSA9PiB7XG4gICAgICAgIHRoaXMucGxheVNmeCgnc25hcCcpO1xuICAgICAgICB0aGlzLmNvbXBhcmVBSWQgPSBpZCA9PT0gJ3NvbGFyLXN5c3RlbScgPyAndHJhcHBpc3QtMScgOiBpZDtcbiAgICAgICAgdGhpcy5jb21wYXJlQklkID0gJ3NvbGFyLXN5c3RlbSc7XG4gICAgICAgIHRoaXMuc2V0TW9kZSgnY29tcGFyZScpO1xuICAgICAgfSxcbiAgICAgIG9uQ2xhc3NpZnlTeXN0ZW06IChpZCwgZ3Vlc3MpID0+IHRoaXMuaGFuZGxlQ2xhc3NpZnlTeXN0ZW0oaWQsIGd1ZXNzKSxcbiAgICAgIG9uQnVpbGRlckRpc2tNYXNzOiAobWFzcykgPT4ge1xuICAgICAgICB0aGlzLmJ1aWxkZXJEaXNrTWFzcyA9IG1hc3M7XG4gICAgICAgIGlmIChtYXNzID49IDM1MCkgdGhpcy5tYXliZVRyaWdnZXJDb25jZXB0KCdvdXRlcl9naWFudF9zaGllbGQnKTtcbiAgICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgICB9LFxuICAgICAgb25CdWlsZGVyU2VsZWN0UGFsZXR0ZTogKHR5cGUpID0+IHtcbiAgICAgICAgdGhpcy5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICB0aGlzLmJ1aWxkZXJQYWxldHRlVHlwZSA9IHR5cGU7XG4gICAgICAgIGlmICh0eXBlID09PSAnZ2FzLWdpYW50JyAmJiB0aGlzLmJ1aWxkZXJEaXNrTWFzcyA8IDM1MCkge1xuICAgICAgICAgIHRoaXMuc2hvd1RvYXN0KCdUaXA6IFJhaXNlIEVhcmx5IERpc2sgTWFzcyB0byBcdTIyNjUgMzUwIE1cdTIyOTUgdG8gYWZmb3JkIGEgR2FzIEdpYW50IScpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgICAgfSxcbiAgICAgIG9uQnVpbGRlclJ1blRlc3Q6ICgpID0+IHRoaXMuc3RhcnRCdWlsZGVyU3RhYmlsaXR5VGVzdCgpLFxuICAgICAgb25CdWlsZGVyQ2xlYXI6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICB0aGlzLmJ1aWxkZXJQbGFuZXRzID0gW107XG4gICAgICAgIHRoaXMuYnVpbGRlclNlbGVjdGVkUGxhbmV0SWQgPSBudWxsO1xuICAgICAgICB0aGlzLmJ1aWxkZXJTaW1SdW5uaW5nID0gZmFsc2U7XG4gICAgICAgIHRoaXMuYnVpbGRlclNpbVRlc3RQcm9ncmVzcyA9IDA7XG4gICAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgICAgfSxcbiAgICAgIG9uQnVpbGRlckxvYWRQcmVzZXQ6IChwcmVzZXQpID0+IHRoaXMubG9hZEJ1aWxkZXJQcmVzZXQocHJlc2V0KSxcbiAgICAgIG9uQnVpbGRlclJlbW92ZVNlbGVjdGVkOiAoKSA9PiB7XG4gICAgICAgIGlmICghdGhpcy5idWlsZGVyU2VsZWN0ZWRQbGFuZXRJZCkgcmV0dXJuO1xuICAgICAgICB0aGlzLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuYnVpbGRlclBsYW5ldHMgPSB0aGlzLmJ1aWxkZXJQbGFuZXRzLmZpbHRlcihcbiAgICAgICAgICAocCkgPT4gcC5pZCAhPT0gdGhpcy5idWlsZGVyU2VsZWN0ZWRQbGFuZXRJZFxuICAgICAgICApO1xuICAgICAgICB0aGlzLmJ1aWxkZXJTZWxlY3RlZFBsYW5ldElkID0gbnVsbDtcbiAgICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgdGhpcy5sb2FkQnVpbGRlclByZXNldCgncG9kJywgdHJ1ZSk7XG4gICAgdGhpcy5iaW5kSW5wdXRzKCk7XG4gICAgdGhpcy5yZWdpc3RlckdhbWVIYW5kbGUoKTtcbiAgICB0aGlzLmhhbmRsZVJlc2l6ZSgpO1xuICAgIHRoaXMuc3luY0h1ZCh0cnVlKTtcblxuICAgIHZvaWQgdGhpcy5pbml0QXN5bmMoKTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCh0cykgPT4gdGhpcy5sb29wKHRzKSk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGluaXRBc3luYygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgZm9udCByZWFkaW5lc3MgZXJyb3JzXG4gICAgfVxuXG4gICAgLy8gSHlkcmF0ZSBzYXZlIGRhdGEgc2FmZWx5XG4gICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+Pignc3NiX3NhdmVfdjEnLCBERUZBVUxUX1NBVkUpO1xuICAgIGlmIChyYXcgJiYgdHlwZW9mIHJhdyA9PT0gJ29iamVjdCcpIHtcbiAgICAgIHRoaXMuc2F2ZSA9IHtcbiAgICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgICAgc2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXcuc2NvcmUpID8gTnVtYmVyKHJhdy5zY29yZSkgOiAwLFxuICAgICAgICB0dXRvcmlhbENvbXBsZXRlZDogQm9vbGVhbihyYXcudHV0b3JpYWxDb21wbGV0ZWQpLFxuICAgICAgICBjbGFzc2lmaWVkU3lzdGVtczpcbiAgICAgICAgICByYXcuY2xhc3NpZmllZFN5c3RlbXMgJiYgdHlwZW9mIHJhdy5jbGFzc2lmaWVkU3lzdGVtcyA9PT0gJ29iamVjdCdcbiAgICAgICAgICAgID8geyAuLi5yYXcuY2xhc3NpZmllZFN5c3RlbXMgfVxuICAgICAgICAgICAgOiB7fSxcbiAgICAgICAgdW5sb2NrZWRDb25jZXB0czogQXJyYXkuaXNBcnJheShyYXcudW5sb2NrZWRDb25jZXB0cylcbiAgICAgICAgICA/IEFycmF5LmZyb20obmV3IFNldChbLi4uREVGQVVMVF9TQVZFLnVubG9ja2VkQ29uY2VwdHMsIC4uLnJhdy51bmxvY2tlZENvbmNlcHRzXSkpXG4gICAgICAgICAgOiBbLi4uREVGQVVMVF9TQVZFLnVubG9ja2VkQ29uY2VwdHNdLFxuICAgICAgICBjb21wbGV0ZWRDb250cmFjdHM6IEFycmF5LmlzQXJyYXkocmF3LmNvbXBsZXRlZENvbnRyYWN0cylcbiAgICAgICAgICA/IFsuLi5yYXcuY29tcGxldGVkQ29udHJhY3RzXVxuICAgICAgICAgIDogW10sXG4gICAgICAgIGluc3BlY3RlZFN5c3RlbXM6IEFycmF5LmlzQXJyYXkocmF3Lmluc3BlY3RlZFN5c3RlbXMpXG4gICAgICAgICAgPyBbLi4ucmF3Lmluc3BlY3RlZFN5c3RlbXNdXG4gICAgICAgICAgOiBbXSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAgICgpID0+ICh7IHNzYl9zYXZlX3YxOiB0aGlzLnNhdmUgfSksXG4gICAgICB7IGludGVydmFsTXM6IDEyMDAwIH1cbiAgICApO1xuXG4gICAgLy8gUHJlbG9hZCBhdWRpbyBidWZmZXJzXG4gICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKEFVRElPX1RSQUNLUyk7XG4gICAgdGhpcy5hdWRpb1JlYWR5ID0gdHJ1ZTtcbiAgICB0aGlzLnN5bmNIdWQodHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3RTYXZlKCk6IHZvaWQge1xuICAgIHZvaWQgc2F2ZVN0YXRlKCdzc2Jfc2F2ZV92MScsIHRoaXMuc2F2ZSk7XG4gIH1cblxuICBwcml2YXRlIHVubG9ja0F1ZGlvKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKHRoaXMuYXVkaW9SZWFkeSAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yOCwgZmFkZU1zOiAxMjAwIH0pO1xuICAgIH0gZWxzZSBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgLy8gUmV0cnkgb25jZSBhdWRpbyBmaW5pc2hlcyBsb2FkaW5nXG4gICAgICBjb25zdCBjaGVjayA9ICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuYXVkaW9SZWFkeSAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjI4LCBmYWRlTXM6IDEyMDAgfSk7XG4gICAgICAgIH0gZWxzZSBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgICAgIHNldFRpbWVvdXQoY2hlY2ssIDI1MCk7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzZXRUaW1lb3V0KGNoZWNrLCAyNTApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGxheVNmeChrZXk6IGtleW9mIHR5cGVvZiBBVURJT19UUkFDS1MpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYXVkaW9SZWFkeSkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChrZXksIHsgdm9sdW1lOiAwLjU1LCBqaXR0ZXI6IDAuMDQgfSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRNaXNzaW9uKCk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICB0aGlzLnBsYXlTZngoJ3VubG9jaycpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIGlmICh0aGlzLnNhdmUudHV0b3JpYWxDb21wbGV0ZWQpIHtcbiAgICAgIHRoaXMubW9kZSA9ICdjaGFydCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubW9kZSA9ICd0dXRvcmlhbCc7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgICB0aGlzLnNlbGVjdGVkU3lzdGVtSWQgPSBQUkFDVElDRV9TWVNURU0uaWQ7XG4gICAgICB0aGlzLnNlbGVjdGVkUGxhbmV0ID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5zeW5jSHVkKHRydWUpO1xuICB9XG5cbiAgcHVibGljIHNldE1vZGUobW9kZTogR2FtZU1vZGUpOiB2b2lkIHtcbiAgICB0aGlzLnVubG9ja0F1ZGlvKCk7XG4gICAgdGhpcy5wbGF5U2Z4KCdjbGljaycpO1xuICAgIHRoaXMubW9kZSA9IG1vZGU7XG4gICAgdGhpcy5jbGFzc2lmeUZlZWRiYWNrID0gbnVsbDtcbiAgICB0aGlzLnNlbGVjdGVkUGxhbmV0ID0gbnVsbDtcbiAgICB0aGlzLnNjcm9sbFkgPSAwO1xuICAgIHRoaXMuZHJhZ1Jvd0luZGV4ID0gbnVsbDtcbiAgICB0aGlzLmRyYWdIb3ZlckluZGV4ID0gbnVsbDtcblxuICAgIGlmIChtb2RlID09PSAndHV0b3JpYWwnKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgICB0aGlzLnNlbGVjdGVkU3lzdGVtSWQgPSBQUkFDVElDRV9TWVNURU0uaWQ7XG4gICAgfSBlbHNlIGlmIChtb2RlID09PSAnY2hhcnQnKSB7XG4gICAgICBpZiAodGhpcy5zZWxlY3RlZFN5c3RlbUlkID09PSBQUkFDVElDRV9TWVNURU0uaWQpIHtcbiAgICAgICAgdGhpcy5zZWxlY3RlZFN5c3RlbUlkID0gJ3RyYXBwaXN0LTEnO1xuICAgICAgfVxuICAgICAgdGhpcy5tYXliZVRyaWdnZXJDb25jZXB0KCdwZWFzX2luX2FfcG9kJyk7XG4gICAgfSBlbHNlIGlmIChtb2RlID09PSAnY29tcGFyZScpIHtcbiAgICAgIGlmICh0aGlzLmNvbXBhcmVBSWQgPT09IHRoaXMuY29tcGFyZUJJZCkge1xuICAgICAgICB0aGlzLmNvbXBhcmVBSWQgPSAndHJhcHBpc3QtMSc7XG4gICAgICAgIHRoaXMuY29tcGFyZUJJZCA9ICdzb2xhci1zeXN0ZW0nO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAobW9kZSA9PT0gJ2J1aWxkZXInKSB7XG4gICAgICB0aGlzLm1heWJlVHJpZ2dlckNvbmNlcHQoJ2Rpc2tfbWFzcycpO1xuICAgIH1cblxuICAgIHRoaXMuc3luY0h1ZCh0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlU2NhbGUoKTogdm9pZCB7XG4gICAgdGhpcy51bmxvY2tBdWRpbygpO1xuICAgIHRoaXMucGxheVNmeCgndG9nZ2xlJyk7XG4gICAgdGhpcy5zY2FsZU1vZGUgPSB0aGlzLnNjYWxlTW9kZSA9PT0gJ2xvZycgPyAnbGluZWFyJyA6ICdsb2cnO1xuICAgIHRoaXMubWF5YmVUcmlnZ2VyQ29uY2VwdCgnbG9nX3NjYWxlJyk7XG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ3R1dG9yaWFsJyAmJiB0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMSkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAyO1xuICAgICAgdGhpcy5wbGF5U2Z4KCdzbmFwJyk7XG4gICAgfVxuICAgIHRoaXMuc3luY0h1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVNdXRlKCk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICB0aGlzLnN5bmNIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZVR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICB0aGlzLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAyKSB7XG4gICAgICAvLyBKdW1wIGJyaWVmbHkgaW50byBDb21wYXJlIG9yIHN0ZXAgM1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAzO1xuICAgICAgdGhpcy5jb21wYXJlQUlkID0gUFJBQ1RJQ0VfU1lTVEVNLmlkO1xuICAgICAgdGhpcy5jb21wYXJlQklkID0gJ3NvbGFyLXN5c3RlbSc7XG4gICAgICB0aGlzLnBsYXlTZngoJ3NuYXAnKTtcbiAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPj0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSkge1xuICAgICAgdGhpcy5jb21wbGV0ZVR1dG9yaWFsKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMudHV0b3JpYWxTdGVwKys7XG4gICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3RoaXMudHV0b3JpYWxTdGVwXTtcbiAgICBpZiAoc3RlcD8uY29uY2VwdElkKSB7XG4gICAgICB0aGlzLnVubG9ja0NvbmNlcHRTaWxlbnRseShzdGVwLmNvbmNlcHRJZCk7XG4gICAgfVxuICAgIHRoaXMuc3luY0h1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZVR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICB0aGlzLnBsYXlTZngoJ3VubG9jaycpO1xuICAgIHRoaXMuc2F2ZS50dXRvcmlhbENvbXBsZXRlZCA9IHRydWU7XG4gICAgdGhpcy5zYXZlLnNjb3JlID0gTWF0aC5tYXgodGhpcy5zYXZlLnNjb3JlLCA1MCk7XG4gICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICAgIHRoaXMuY29tcGFyZUFJZCA9ICd0cmFwcGlzdC0xJztcbiAgICB0aGlzLmNvbXBhcmVCSWQgPSAnc29sYXItc3lzdGVtJztcbiAgICB0aGlzLm1vZGUgPSAnY2hhcnQnO1xuICAgIHRoaXMuc2VsZWN0ZWRTeXN0ZW1JZCA9ICd0cmFwcGlzdC0xJztcbiAgICB0aGlzLnNob3dUb2FzdCgnVHV0b3JpYWwgQ29tcGxldGUhICs1MCBQVFMgXHUyMDE0IEV4cGxvcmUgYWxsIDEwIHJlYWwgZXhvcGxhbmV0IHN5c3RlbXMuJyk7XG4gICAgdGhpcy5zeW5jSHVkKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVDbGFzc2lmeVN5c3RlbShzeXN0ZW1JZDogc3RyaW5nLCBndWVzczogQXJjaGl0ZWN0dXJlQ2xhc3MpOiB2b2lkIHtcbiAgICB0aGlzLnVubG9ja0F1ZGlvKCk7XG4gICAgY29uc3Qgc3lzID0gZ2V0U3lzdGVtQnlJZChzeXN0ZW1JZCk7XG4gICAgaWYgKHN5cy5hcmNoZXR5cGUgPT09IGd1ZXNzKSB7XG4gICAgICB0aGlzLnBsYXlTZngoJ3VubG9jaycpO1xuICAgICAgaWYgKCF0aGlzLnNhdmUuY2xhc3NpZmllZFN5c3RlbXNbc3lzdGVtSWRdKSB7XG4gICAgICAgIHRoaXMuc2F2ZS5jbGFzc2lmaWVkU3lzdGVtc1tzeXN0ZW1JZF0gPSB0cnVlO1xuICAgICAgICB0aGlzLnNhdmUuc2NvcmUgKz0gMTAwO1xuICAgICAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgICB9XG4gICAgICB0aGlzLmNsYXNzaWZ5RmVlZGJhY2sgPSB7XG4gICAgICAgIGNvcnJlY3Q6IHRydWUsXG4gICAgICAgIG1lc3NhZ2U6IGBTcG90IG9uISAke3N5cy5uYW1lfSBpcyBhICR7c3lzLmFyY2hldHlwZUxhYmVsfS4gKCsxMDAgUFRTKWAsXG4gICAgICB9O1xuICAgICAgaWYgKHN5cy5jb25jZXB0VHJpZ2dlcikge1xuICAgICAgICB0aGlzLm1heWJlVHJpZ2dlckNvbmNlcHQoc3lzLmNvbmNlcHRUcmlnZ2VyKTtcbiAgICAgIH1cbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnBsYXlTZngoJ3dhcm4nKTtcbiAgICAgIGNvbnN0IGhpbnQgPVxuICAgICAgICBzeXMubWV0cmljcy5oYXNPdXRlckdpYW50ICYmIHN5cy5tZXRyaWNzLmluc2lkZU1lcmN1cnlDb3VudCA+PSAyXG4gICAgICAgICAgPyAnSGludDogTG9vayBjbG9zZWx5XHUyMDE0aXQgaGFzIEJPVEggaW5uZXIgY29tcGFjdCBwbGFuZXRzIEFORCBnYXMgZ2lhbnRzISdcbiAgICAgICAgICA6IHN5cy5tZXRyaWNzLmhhc091dGVyR2lhbnRcbiAgICAgICAgICA/ICdIaW50OiBOb3RpY2UgaXRzIHdpZGUgb3JiaXRzIGFuZCBtYXNzaXZlIG91dGVyIGdpYW50KHMpISdcbiAgICAgICAgICA6ICdIaW50OiBMb29rIGF0IGl0cyBoaWdoIE1hc3MgVW5pZm9ybWl0eSwgZXZlbiBzcGFjaW5nLCBhbmQgbGFjayBvZiBvdXRlciBnaWFudHMuJztcbiAgICAgIHRoaXMuY2xhc3NpZnlGZWVkYmFjayA9IHtcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIG1lc3NhZ2U6IGBOb3QgcXVpdGUhICR7aGludH1gLFxuICAgICAgfTtcbiAgICB9XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIHVubG9ja0NvbmNlcHRTaWxlbnRseShjb25jZXB0SWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zYXZlLnVubG9ja2VkQ29uY2VwdHMuaW5jbHVkZXMoY29uY2VwdElkKSkge1xuICAgICAgdGhpcy5zYXZlLnVubG9ja2VkQ29uY2VwdHMucHVzaChjb25jZXB0SWQpO1xuICAgICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbWF5YmVUcmlnZ2VyQ29uY2VwdChjb25jZXB0SWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGVudHJ5ID0gQ09OQ0VQVFNbY29uY2VwdElkXTtcbiAgICBpZiAoIWVudHJ5KSByZXR1cm47XG4gICAgaWYgKHRoaXMuc2F2ZS51bmxvY2tlZENvbmNlcHRzLmluY2x1ZGVzKGNvbmNlcHRJZCkpIHJldHVybjtcbiAgICB0aGlzLnNhdmUudW5sb2NrZWRDb25jZXB0cy5wdXNoKGNvbmNlcHRJZCk7XG4gICAgdGhpcy5zYXZlLnNjb3JlICs9IDI1O1xuICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcbiAgICBpZiAoIXRoaXMuYWN0aXZlQ29uY2VwdCAmJiAhdGhpcy5nbG9zc2FyeU9wZW4pIHtcbiAgICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IGVudHJ5O1xuICAgICAgdGhpcy5wbGF5U2Z4KCd1bmxvY2snKTtcbiAgICB9XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIHNob3dUb2FzdChtc2c6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RNZXNzYWdlID0gbXNnO1xuICAgIHRoaXMudG9hc3RUaW1lciA9IDMuNjtcbiAgICB0aGlzLnN5bmNIdWQoKTtcbiAgfVxuXG4gIC8vIC0tLS0gQnVpbGRlciBMb2dpYyAtLS0tXG5cbiAgcHJpdmF0ZSBsb2FkQnVpbGRlclByZXNldChwcmVzZXQ6ICdwb2QnIHwgJ3NvbGFyJywgc2lsZW50ID0gZmFsc2UpOiB2b2lkIHtcbiAgICBpZiAoIXNpbGVudCkgdGhpcy5wbGF5U2Z4KCdzbmFwJyk7XG4gICAgdGhpcy5idWlsZGVyUGxhbmV0cyA9IFtdO1xuICAgIHRoaXMuYnVpbGRlclNlbGVjdGVkUGxhbmV0SWQgPSBudWxsO1xuICAgIHRoaXMuYnVpbGRlclNpbVJ1bm5pbmcgPSBmYWxzZTtcbiAgICB0aGlzLmJ1aWxkZXJTaW1UZXN0UHJvZ3Jlc3MgPSAwO1xuXG4gICAgaWYgKHByZXNldCA9PT0gJ3BvZCcpIHtcbiAgICAgIHRoaXMuYnVpbGRlckRpc2tNYXNzID0gMTIwO1xuICAgICAgY29uc3QgZGlzdGFuY2VzID0gWzAuMDYsIDAuMTEsIDAuMTksIDAuMzFdO1xuICAgICAgZGlzdGFuY2VzLmZvckVhY2goKGF1LCBpKSA9PiB7XG4gICAgICAgIHRoaXMuYnVpbGRlclBsYW5ldHMucHVzaCh0aGlzLmNyZWF0ZUJ1aWxkZXJQbGFuZXQoJ3N1cGVyLWVhcnRoJywgYXUsIGkgKiAxLjUgKyAwLjQpKTtcbiAgICAgIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmJ1aWxkZXJEaXNrTWFzcyA9IDU1MDtcbiAgICAgIHRoaXMuYnVpbGRlclBsYW5ldHMucHVzaCh0aGlzLmNyZWF0ZUJ1aWxkZXJQbGFuZXQoJ3JvY2t5JywgMC40MiwgMC41KSk7XG4gICAgICB0aGlzLmJ1aWxkZXJQbGFuZXRzLnB1c2godGhpcy5jcmVhdGVCdWlsZGVyUGxhbmV0KCdyb2NreScsIDEuMCwgMi4yKSk7XG4gICAgICB0aGlzLmJ1aWxkZXJQbGFuZXRzLnB1c2godGhpcy5jcmVhdGVCdWlsZGVyUGxhbmV0KCdnYXMtZ2lhbnQnLCA1LjIsIDQuMSkpO1xuICAgIH1cbiAgICBpZiAoIXNpbGVudCkgdGhpcy5zeW5jSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUJ1aWxkZXJQbGFuZXQodHlwZTogUGxhbmV0VHlwZSwgZGlzdGFuY2VBVTogbnVtYmVyLCBhbmdsZT86IG51bWJlcik6IEJ1aWxkZXJQbGFuZXQge1xuICAgIGNvbnN0IHBhbCA9IFBMQU5FVF9QQUxFVFRFLmZpbmQoKHApID0+IHAudHlwZSA9PT0gdHlwZSkgPz8gUExBTkVUX1BBTEVUVEVbMV07XG4gICAgY29uc3QgbnVtID0gdGhpcy5idWlsZGVyTmV4dE51bSsrO1xuICAgIHJldHVybiB7XG4gICAgICBpZDogYGJwLSR7bnVtfWAsXG4gICAgICBuYW1lOiBgUGxhbmV0ICR7bnVtfWAsXG4gICAgICBkaXN0YW5jZUFVOiBOdW1iZXIoZGlzdGFuY2VBVS50b0ZpeGVkKDMpKSxcbiAgICAgIG1hc3NFYXJ0aDogcGFsLm1hc3NFYXJ0aCxcbiAgICAgIHJhZGl1c0VhcnRoOiBwYWwucmFkaXVzRWFydGgsXG4gICAgICB0eXBlLFxuICAgICAgYW5nbGU6IGFuZ2xlID8/IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIGFuZ3VsYXJTcGVlZDogTWF0aC5taW4oMi44LCAwLjU1IC8gTWF0aC5wb3coTWF0aC5tYXgoMC4wMiwgZGlzdGFuY2VBVSksIDAuNDgpKSxcbiAgICAgIHBlcnR1cmJhdGlvbjogMCxcbiAgICAgIGNvbGxpZGVkOiBmYWxzZSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydEJ1aWxkZXJTdGFiaWxpdHlUZXN0KCk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQXVkaW8oKTtcbiAgICBpZiAodGhpcy5idWlsZGVyUGxhbmV0cy5sZW5ndGggPT09IDApIHJldHVybjtcbiAgICB0aGlzLnBsYXlTZngoJ3RvZ2dsZScpO1xuICAgIHRoaXMuYnVpbGRlclNpbVJ1bm5pbmcgPSB0cnVlO1xuICAgIHRoaXMuYnVpbGRlclNpbVRlc3RQcm9ncmVzcyA9IDAuMDE7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMuYnVpbGRlclBsYW5ldHMpIHtcbiAgICAgIHAucGVydHVyYmF0aW9uID0gMDtcbiAgICAgIHAuY29sbGlkZWQgPSBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaEJ1aWxkZXJTdGFiaWxpdHlUZXN0KCk6IHZvaWQge1xuICAgIHRoaXMuYnVpbGRlclNpbVJ1bm5pbmcgPSBmYWxzZTtcbiAgICB0aGlzLmJ1aWxkZXJTaW1UZXN0UHJvZ3Jlc3MgPSAwO1xuICAgIGNvbnN0IHJlcG9ydCA9IGV2YWx1YXRlU3lzdGVtU3RhYmlsaXR5KHRoaXMuYnVpbGRlclBsYW5ldHMsIHRoaXMuYnVpbGRlckRpc2tNYXNzKTtcblxuICAgIGlmIChyZXBvcnQub3ZlcmFsbCA9PT0gJ3Vuc3RhYmxlJykge1xuICAgICAgdGhpcy5wbGF5U2Z4KCdjb2xsaWRlJyk7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDM1KTtcbiAgICAgIC8vIFNwYXduIHZpc3VhbCBzcGFya3Mgb24gdW5zdGFibGUgcGFpclxuICAgICAgY29uc3Qgc29ydGVkID0gWy4uLnRoaXMuYnVpbGRlclBsYW5ldHNdLnNvcnQoKGEsIGIpID0+IGEuZGlzdGFuY2VBVSAtIGIuZGlzdGFuY2VBVSk7XG4gICAgICBjb25zdCBiYWRQYWlyID0gcmVwb3J0LnBhaXJzLmZpbmQoKHByKSA9PiBwci5zdGF0dXMgPT09ICd1bnN0YWJsZScpO1xuICAgICAgaWYgKGJhZFBhaXIgJiYgc29ydGVkW2JhZFBhaXIuaW5uZXJJbmRleF0gJiYgc29ydGVkW2JhZFBhaXIub3V0ZXJJbmRleF0pIHtcbiAgICAgICAgc29ydGVkW2JhZFBhaXIuaW5uZXJJbmRleF0uY29sbGlkZWQgPSB0cnVlO1xuICAgICAgICBzb3J0ZWRbYmFkUGFpci5vdXRlckluZGV4XS5jb2xsaWRlZCA9IHRydWU7XG4gICAgICAgIGNvbnN0IGhpdCA9IHRoaXMucmVuZGVyZXIuYnVpbGRlclBsYW5ldEhpdHMuZmluZChcbiAgICAgICAgICAoaCkgPT4gaC5pZCA9PT0gc29ydGVkW2JhZFBhaXIuaW5uZXJJbmRleF0uaWRcbiAgICAgICAgKTtcbiAgICAgICAgaWYgKGhpdCkge1xuICAgICAgICAgIHRoaXMuc3Bhd25CdWlsZGVyU3BhcmtzKGhpdC54LCBoaXQueSwgJyNmZjU2NmUnLCAyNCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMubWF5YmVUcmlnZ2VyQ29uY2VwdCgnaGlsbF9yYWRpdXMnKTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KCdEZXN0YWJpbGl6ZWQhIE9yYml0cyBjcm9zc2VkXHUyMDE0c3ByZWFkIHBsYW5ldHMgd2lkZXIgb3IgY2hlY2sgRGlzayBNYXNzLicpO1xuICAgIH0gZWxzZSBpZiAocmVwb3J0Lm92ZXJhbGwgPT09ICdjYXV0aW9uJykge1xuICAgICAgdGhpcy5wbGF5U2Z4KCd3YXJuJyk7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnQm9yZGVybGluZSBzdGFiaWxpdHkhIEdpdmUgbmVpZ2hib3JpbmcgcGxhbmV0cyBzbGlnaHRseSBtb3JlIGJyZWF0aGluZyByb29tLicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnBsYXlTZngoJ3N0YWJsZScpO1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LigyMCk7XG4gICAgICAvLyBDaGVjayBjb250cmFjdHMhXG4gICAgICBsZXQgbmV3Q29udHJhY3QgPSBmYWxzZTtcbiAgICAgIGZvciAoY29uc3QgYyBvZiBCVUlMREVSX0NPTlRSQUNUUykge1xuICAgICAgICBpZiAoIXRoaXMuc2F2ZS5jb21wbGV0ZWRDb250cmFjdHMuaW5jbHVkZXMoYy5pZCkgJiYgYy5jaGVjayh0aGlzLmJ1aWxkZXJQbGFuZXRzLCByZXBvcnQpKSB7XG4gICAgICAgICAgdGhpcy5zYXZlLmNvbXBsZXRlZENvbnRyYWN0cy5wdXNoKGMuaWQpO1xuICAgICAgICAgIHRoaXMuc2F2ZS5zY29yZSArPSBjLnJld2FyZDtcbiAgICAgICAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgICAgICAgbmV3Q29udHJhY3QgPSB0cnVlO1xuICAgICAgICAgIHRoaXMuc2hvd1RvYXN0KGBDb250cmFjdCBDb21wbGV0ZTogJHtjLnRpdGxlfSAoKyR7Yy5yZXdhcmR9IFBUUyEpYCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmICghbmV3Q29udHJhY3QpIHtcbiAgICAgICAgdGhpcy5zaG93VG9hc3QoJzEwLU1pbGxpb24tWWVhciBTdGFiaWxpdHkgVGVzdCBQQVNTRUQhIFRyeSBjb21wbGV0aW5nIGFuIEFyY2hpdGVjdCBDb250cmFjdC4nKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5zeW5jSHVkKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkJ1aWxkZXJTcGFya3MoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBzdHJpbmcsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZCA9IDQ1ICsgTWF0aC5yYW5kb20oKSAqIDE0MDtcbiAgICAgIHRoaXMuYnVpbGRlclNwYXJrcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkLFxuICAgICAgICBsaWZlOiAwLjcgKyBNYXRoLnJhbmRvbSgpICogMC41LFxuICAgICAgICBtYXhMaWZlOiAxLjIsXG4gICAgICAgIGNvbG9yLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgLy8gLS0tLSBJbnB1dCBIYW5kbGluZyAtLS0tXG5cbiAgcHJpdmF0ZSBiaW5kSW5wdXRzKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB0aGlzLmhhbmRsZVJlc2l6ZSgpKTtcblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHRoaXMub25Qb2ludGVyRG93bihlKSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHRoaXMub25Qb2ludGVyTW92ZShlKSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIChlKSA9PiB0aGlzLm9uUG9pbnRlclVwKGUpKTtcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKFxuICAgICAgJ3doZWVsJyxcbiAgICAgIChlKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICh0aGlzLm1vZGUgPT09ICdjaGFydCcgfHwgdGhpcy5tb2RlID09PSAndHV0b3JpYWwnKSkge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnNjcm9sbFkgPSBNYXRoLm1heCgwLCBNYXRoLm1pbih0aGlzLm1heFNjcm9sbFksIHRoaXMuc2Nyb2xsWSArIGUuZGVsdGFZICogMC43KSk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICB7IHBhc3NpdmU6IGZhbHNlIH1cbiAgICApO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnRNaXNzaW9uKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChlLmNvZGUgPT09ICdFc2NhcGUnICYmICh0aGlzLmFjdGl2ZUNvbmNlcHQgfHwgdGhpcy5nbG9zc2FyeU9wZW4pKSB7XG4gICAgICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IG51bGw7XG4gICAgICAgIHRoaXMuZ2xvc3NhcnlPcGVuID0gZmFsc2U7XG4gICAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgaWYgKGUua2V5ID09PSAnMScpIHRoaXMuc2V0TW9kZSgnY2hhcnQnKTtcbiAgICAgIGVsc2UgaWYgKGUua2V5ID09PSAnMicpIHRoaXMuc2V0TW9kZSgnY29tcGFyZScpO1xuICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICczJykgdGhpcy5zZXRNb2RlKCdidWlsZGVyJyk7XG4gICAgICBlbHNlIGlmIChlLmtleSA9PT0gJ2wnIHx8IGUua2V5ID09PSAnTCcpIHRoaXMudG9nZ2xlU2NhbGUoKTtcbiAgICAgIGVsc2UgaWYgKGUua2V5ID09PSAnbScgfHwgZS5rZXkgPT09ICdNJykgdGhpcy50b2dnbGVNdXRlKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGdldENhbnZhc1BvcyhlOiBQb2ludGVyRXZlbnQpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICByZXR1cm4geyB4OiBlLmNsaWVudFggLSByZWN0LmxlZnQsIHk6IGUuY2xpZW50WSAtIHJlY3QudG9wIH07XG4gIH1cblxuICBwcml2YXRlIG9uUG9pbnRlckRvd24oZTogUG9pbnRlckV2ZW50KTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5hY3RpdmVDb25jZXB0IHx8IHRoaXMuZ2xvc3NhcnlPcGVuKSByZXR1cm47XG4gICAgdGhpcy51bmxvY2tBdWRpbygpO1xuICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0Q2FudmFzUG9zKGUpO1xuICAgIHRoaXMucG9pbnRlckRvd25Qb3MgPSBwb3M7XG5cbiAgICBpZiAodGhpcy5tb2RlID09PSAnYnVpbGRlcicpIHtcbiAgICAgIHRoaXMuaGFuZGxlQnVpbGRlclBvaW50ZXJEb3duKHBvcy54LCBwb3MueSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgcGxhbmV0IGhpdCBmaXJzdCAoQ2hhcnQsIFR1dG9yaWFsLCBDb21wYXJlKVxuICAgIGZvciAoY29uc3QgaGl0IG9mIHRoaXMucmVuZGVyZXIucGxhbmV0SGl0cykge1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QocG9zLnggLSBoaXQueCwgcG9zLnkgLSBoaXQueSk7XG4gICAgICBpZiAoZGlzdCA8PSAxOCkge1xuICAgICAgICB0aGlzLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRTeXN0ZW1JZCA9IGhpdC5zeXN0ZW1JZDtcbiAgICAgICAgdGhpcy5zZWxlY3RlZFBsYW5ldCA9IGhpdC5wbGFuZXQ7XG4gICAgICAgIGlmICh0aGlzLm1vZGUgPT09ICd0dXRvcmlhbCcgJiYgdGhpcy50dXRvcmlhbFN0ZXAgPT09IDApIHtcbiAgICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDE7XG4gICAgICAgICAgdGhpcy5wbGF5U2Z4KCdzbmFwJyk7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3Qgc3lzID0gZ2V0U3lzdGVtQnlJZChoaXQuc3lzdGVtSWQpO1xuICAgICAgICBpZiAoc3lzLmNvbmNlcHRUcmlnZ2VyICYmICF0aGlzLnNhdmUuaW5zcGVjdGVkU3lzdGVtcy5pbmNsdWRlcyhzeXMuaWQpKSB7XG4gICAgICAgICAgdGhpcy5zYXZlLmluc3BlY3RlZFN5c3RlbXMucHVzaChzeXMuaWQpO1xuICAgICAgICAgIHRoaXMubWF5YmVUcmlnZ2VyQ29uY2VwdChzeXMuY29uY2VwdFRyaWdnZXIpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgcm93IGhpdCBpbiBjaGFydCBtb2RlIChwcmVwYXJlIGRyYWctdG8tY29tcGFyZSBvciBzY3JvbGwpXG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ2NoYXJ0JyB8fCB0aGlzLm1vZGUgPT09ICd0dXRvcmlhbCcpIHtcbiAgICAgIGNvbnN0IHJvdyA9IHRoaXMucmVuZGVyZXIuY2hhcnRSb3dSZWN0cy5maW5kKFxuICAgICAgICAocikgPT4gcG9zLnggPj0gci54ICYmIHBvcy54IDw9IHIueCArIHIudyAmJiBwb3MueSA+PSByLnkgJiYgcG9zLnkgPD0gci55ICsgci5oXG4gICAgICApO1xuICAgICAgaWYgKHJvdykge1xuICAgICAgICAvLyBMZWZ0IDIwMHB4IG9yIGdyaXAgdHJpZ2dlcnMgcm93IGRyYWctdG8tY29tcGFyZTsgcmlnaHQgc2lkZSBhbGxvd3Mgc21vb3RoIHZlcnRpY2FsIHNjcm9sbCBvbiB0b3VjaFxuICAgICAgICBjb25zdCBpc0RyYWdIYW5kbGVBcmVhID0gcG9zLnggPCByb3cueCArIDE5MCB8fCBlLnBvaW50ZXJUeXBlID09PSAnbW91c2UnO1xuICAgICAgICBpZiAoaXNEcmFnSGFuZGxlQXJlYSAmJiB0aGlzLm1vZGUgPT09ICdjaGFydCcpIHtcbiAgICAgICAgICB0aGlzLnBvaW50ZXJEb3duUm93SW5kZXggPSByb3cuaW5kZXg7XG4gICAgICAgICAgdGhpcy5kcmFnUG9pbnRlclkgPSBwb3MueTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnNjcm9sbERyYWdTdGFydFkgPSBwb3MueTtcbiAgICAgICAgICB0aGlzLnNjcm9sbFN0YXJ0T2Zmc2V0ID0gdGhpcy5zY3JvbGxZO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRTeXN0ZW1JZCA9IHJvdy5zeXN0ZW1JZDtcbiAgICAgICAgdGhpcy5zZWxlY3RlZFBsYW5ldCA9IG51bGw7XG4gICAgICAgIHRoaXMuY2xhc3NpZnlGZWVkYmFjayA9IG51bGw7XG4gICAgICAgIHRoaXMucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvblBvaW50ZXJNb3ZlKGU6IFBvaW50ZXJFdmVudCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3QgcG9zID0gdGhpcy5nZXRDYW52YXNQb3MoZSk7XG5cbiAgICBpZiAodGhpcy5tb2RlID09PSAnYnVpbGRlcicpIHtcbiAgICAgIGNvbnN0IHsgeDogY3gsIHk6IGN5LCBtYXhSYWRpdXMgfSA9IHRoaXMucmVuZGVyZXIuYnVpbGRlckNlbnRlcjtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KHBvcy54IC0gY3gsIHBvcy55IC0gY3kpO1xuICAgICAgaWYgKHRoaXMuYnVpbGRlckRyYWdnaW5nSWQpIHtcbiAgICAgICAgY29uc3QgcCA9IHRoaXMuYnVpbGRlclBsYW5ldHMuZmluZCgoYnApID0+IGJwLmlkID09PSB0aGlzLmJ1aWxkZXJEcmFnZ2luZ0lkKTtcbiAgICAgICAgaWYgKHApIHtcbiAgICAgICAgICBjb25zdCBub3JtID0gTWF0aC5tYXgoMC4wMywgTWF0aC5taW4oMC45NywgZGlzdCAvIG1heFJhZGl1cykpO1xuICAgICAgICAgIHAuZGlzdGFuY2VBVSA9IE51bWJlcihub3JtYWxpemVkVG9CdWlsZGVyQVUobm9ybSkudG9GaXhlZCgzKSk7XG4gICAgICAgICAgcC5hbmdsZSA9IE1hdGguYXRhbjIocG9zLnkgLSBjeSwgcG9zLnggLSBjeCk7XG4gICAgICAgICAgcC5hbmd1bGFyU3BlZWQgPSBNYXRoLm1pbigyLjgsIDAuNTUgLyBNYXRoLnBvdyhNYXRoLm1heCgwLjAyLCBwLmRpc3RhbmNlQVUpLCAwLjQ4KSk7XG4gICAgICAgICAgcC5jb2xsaWRlZCA9IGZhbHNlO1xuICAgICAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChkaXN0ID49IDE2ICYmIGRpc3QgPD0gbWF4UmFkaXVzICogMS4wMikge1xuICAgICAgICB0aGlzLmJ1aWxkZXJIb3ZlckFVID0gbm9ybWFsaXplZFRvQnVpbGRlckFVKGRpc3QgLyBtYXhSYWRpdXMpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5idWlsZGVySG92ZXJBVSA9IG51bGw7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucG9pbnRlckRvd25Sb3dJbmRleCAhPT0gbnVsbCAmJiB0aGlzLnBvaW50ZXJEb3duUG9zKSB7XG4gICAgICBpZiAoTWF0aC5hYnMocG9zLnkgLSB0aGlzLnBvaW50ZXJEb3duUG9zLnkpID4gMTApIHtcbiAgICAgICAgdGhpcy5kcmFnUm93SW5kZXggPSB0aGlzLnBvaW50ZXJEb3duUm93SW5kZXg7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5kcmFnUm93SW5kZXggIT09IG51bGwpIHtcbiAgICAgICAgdGhpcy5kcmFnUG9pbnRlclkgPSBwb3MueTtcbiAgICAgICAgY29uc3QgaG92ZXIgPSB0aGlzLnJlbmRlcmVyLmNoYXJ0Um93UmVjdHMuZmluZChcbiAgICAgICAgICAocikgPT4gcG9zLnkgPj0gci55ICYmIHBvcy55IDw9IHIueSArIHIuaFxuICAgICAgICApO1xuICAgICAgICB0aGlzLmRyYWdIb3ZlckluZGV4ID0gaG92ZXIgPyBob3Zlci5pbmRleCA6IG51bGw7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcm9sbERyYWdTdGFydFkgIT09IG51bGwpIHtcbiAgICAgIGNvbnN0IGR5ID0gdGhpcy5zY3JvbGxEcmFnU3RhcnRZIC0gcG9zLnk7XG4gICAgICB0aGlzLnNjcm9sbFkgPSBNYXRoLm1heCgwLCBNYXRoLm1pbih0aGlzLm1heFNjcm9sbFksIHRoaXMuc2Nyb2xsU3RhcnRPZmZzZXQgKyBkeSkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb25Qb2ludGVyVXAoX2U6IFBvaW50ZXJFdmVudCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmJ1aWxkZXJEcmFnZ2luZ0lkKSB7XG4gICAgICB0aGlzLnBsYXlTZngoJ3NuYXAnKTtcbiAgICAgIHRoaXMuYnVpbGRlckRyYWdnaW5nSWQgPSBudWxsO1xuICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgfVxuXG4gICAgaWYgKFxuICAgICAgdGhpcy5kcmFnUm93SW5kZXggIT09IG51bGwgJiZcbiAgICAgIHRoaXMuZHJhZ0hvdmVySW5kZXggIT09IG51bGwgJiZcbiAgICAgIHRoaXMuZHJhZ1Jvd0luZGV4ICE9PSB0aGlzLmRyYWdIb3ZlckluZGV4XG4gICAgKSB7XG4gICAgICBjb25zdCBzeXNBID0gdGhpcy5zeXN0ZW1PcmRlclt0aGlzLmRyYWdSb3dJbmRleF07XG4gICAgICBjb25zdCBzeXNCID0gdGhpcy5zeXN0ZW1PcmRlclt0aGlzLmRyYWdIb3ZlckluZGV4XTtcbiAgICAgIGlmIChzeXNBICYmIHN5c0IpIHtcbiAgICAgICAgdGhpcy5wbGF5U2Z4KCdzbmFwJyk7XG4gICAgICAgIHRoaXMuY29tcGFyZUFJZCA9IHN5c0EuaWQ7XG4gICAgICAgIHRoaXMuY29tcGFyZUJJZCA9IHN5c0IuaWQ7XG4gICAgICAgIHRoaXMuc2V0TW9kZSgnY29tcGFyZScpO1xuICAgICAgICB0aGlzLnNob3dUb2FzdChgQ29tcGFyaW5nICR7c3lzQS5uYW1lfSB2cyAke3N5c0IubmFtZX0gc2lkZS1ieS1zaWRlIWApO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucG9pbnRlckRvd25Qb3MgPSBudWxsO1xuICAgIHRoaXMucG9pbnRlckRvd25Sb3dJbmRleCA9IG51bGw7XG4gICAgdGhpcy5kcmFnUm93SW5kZXggPSBudWxsO1xuICAgIHRoaXMuZHJhZ0hvdmVySW5kZXggPSBudWxsO1xuICAgIHRoaXMuc2Nyb2xsRHJhZ1N0YXJ0WSA9IG51bGw7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUJ1aWxkZXJQb2ludGVyRG93bih4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIDEuIENoZWNrIGlmIGNsaWNraW5nIGFuIGV4aXN0aW5nIHBsYW5ldCB0byBzZWxlY3QgJiBkcmFnXG4gICAgZm9yIChjb25zdCBoaXQgb2YgdGhpcy5yZW5kZXJlci5idWlsZGVyUGxhbmV0SGl0cykge1xuICAgICAgaWYgKE1hdGguaHlwb3QoeCAtIGhpdC54LCB5IC0gaGl0LnkpIDw9IGhpdC5yKSB7XG4gICAgICAgIHRoaXMucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5idWlsZGVyU2VsZWN0ZWRQbGFuZXRJZCA9IGhpdC5pZDtcbiAgICAgICAgdGhpcy5idWlsZGVyRHJhZ2dpbmdJZCA9IGhpdC5pZDtcbiAgICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBPdGhlcndpc2UgcGxhY2UgYSBuZXcgcGxhbmV0IGF0IGNsaWNrZWQgb3JiaXRhbCByaW5nXG4gICAgY29uc3QgeyB4OiBjeCwgeTogY3ksIG1heFJhZGl1cyB9ID0gdGhpcy5yZW5kZXJlci5idWlsZGVyQ2VudGVyO1xuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KHggLSBjeCwgeSAtIGN5KTtcbiAgICBpZiAoZGlzdCA8IDE4IHx8IGRpc3QgPiBtYXhSYWRpdXMgKiAxLjAzKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5idWlsZGVyUGxhbmV0cy5sZW5ndGggPj0gOSkge1xuICAgICAgdGhpcy5wbGF5U2Z4KCd3YXJuJyk7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnTWF4IDkgcGxhbmV0cyBpbiB0aGUgYnVpbGRlciEgUmVtb3ZlIG9uZSB0byBhZGQgYW5vdGhlci4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBhdSA9IG5vcm1hbGl6ZWRUb0J1aWxkZXJBVShkaXN0IC8gbWF4UmFkaXVzKTtcbiAgICBjb25zdCBhbmdsZSA9IE1hdGguYXRhbjIoeSAtIGN5LCB4IC0gY3gpO1xuICAgIGNvbnN0IHBsYW5ldCA9IHRoaXMuY3JlYXRlQnVpbGRlclBsYW5ldCh0aGlzLmJ1aWxkZXJQYWxldHRlVHlwZSwgYXUsIGFuZ2xlKTtcbiAgICB0aGlzLmJ1aWxkZXJQbGFuZXRzLnB1c2gocGxhbmV0KTtcbiAgICB0aGlzLmJ1aWxkZXJTZWxlY3RlZFBsYW5ldElkID0gcGxhbmV0LmlkO1xuICAgIHRoaXMucGxheVNmeCgncGxhY2UnKTtcbiAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDEyKTtcblxuICAgIGNvbnN0IHJlcG9ydCA9IGV2YWx1YXRlU3lzdGVtU3RhYmlsaXR5KHRoaXMuYnVpbGRlclBsYW5ldHMsIHRoaXMuYnVpbGRlckRpc2tNYXNzKTtcbiAgICBpZiAocmVwb3J0Lm92ZXJhbGwgPT09ICd1bnN0YWJsZScpIHtcbiAgICAgIHRoaXMucGxheVNmeCgnd2FybicpO1xuICAgIH1cbiAgICB0aGlzLnN5bmNIdWQoKTtcbiAgfVxuXG4gIC8vIC0tLS0gTGF5b3V0ICYgTG9vcCAtLS0tXG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUoKTogdm9pZCB7XG4gICAgdGhpcy5yZW5kZXJlci5yZXNpemUod2luZG93LmlubmVyV2lkdGgsIHdpbmRvdy5pbm5lckhlaWdodCk7XG4gIH1cblxuICBwcml2YXRlIGdldENhbnZhc0luc2V0cygpOiB7XG4gICAgdG9wSW5zZXQ6IG51bWJlcjtcbiAgICBib3R0b21JbnNldDogbnVtYmVyO1xuICAgIGxlZnRJbnNldDogbnVtYmVyO1xuICAgIHJpZ2h0SW5zZXQ6IG51bWJlcjtcbiAgfSB7XG4gICAgY29uc3QgdyA9IHdpbmRvdy5pbm5lcldpZHRoO1xuICAgIGNvbnN0IGggPSB3aW5kb3cuaW5uZXJIZWlnaHQ7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICByZXR1cm4geyB0b3BJbnNldDogMjAsIGJvdHRvbUluc2V0OiAyMCwgbGVmdEluc2V0OiAxNiwgcmlnaHRJbnNldDogMTYgfTtcbiAgICB9XG4gICAgY29uc3QgdG9wSW5zZXQgPSB3IDwgNzIwID8gOTYgOiA2MjtcbiAgICBpZiAodGhpcy5tb2RlID09PSAnYnVpbGRlcicpIHtcbiAgICAgIGlmICh3ID49IDg2MCkge1xuICAgICAgICByZXR1cm4geyB0b3BJbnNldCwgYm90dG9tSW5zZXQ6IDE2LCBsZWZ0SW5zZXQ6IDE2LCByaWdodEluc2V0OiAzMzIgfTtcbiAgICAgIH1cbiAgICAgIHJldHVybiB7IHRvcEluc2V0LCBib3R0b21JbnNldDogTWF0aC5taW4oMjcwLCBoICogMC40MiksIGxlZnRJbnNldDogMTIsIHJpZ2h0SW5zZXQ6IDEyIH07XG4gICAgfVxuICAgIGlmICh0aGlzLm1vZGUgPT09ICd0dXRvcmlhbCcpIHtcbiAgICAgIHJldHVybiB7IHRvcEluc2V0LCBib3R0b21JbnNldDogdyA8IDY0MCA/IDIxNSA6IDE3NSwgbGVmdEluc2V0OiAxNiwgcmlnaHRJbnNldDogMTYgfTtcbiAgICB9XG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ2NvbXBhcmUnKSB7XG4gICAgICByZXR1cm4geyB0b3BJbnNldCwgYm90dG9tSW5zZXQ6IHcgPCA2NDAgPyAxMjggOiA5OCwgbGVmdEluc2V0OiAxNiwgcmlnaHRJbnNldDogMTYgfTtcbiAgICB9XG4gICAgLy8gQ2hhcnQgbW9kZVxuICAgIHJldHVybiB7IHRvcEluc2V0LCBib3R0b21JbnNldDogdyA8IDY0MCA/IDIwNSA6IDE2OCwgbGVmdEluc2V0OiAxNiwgcmlnaHRJbnNldDogMTYgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKDAuMSwgTWF0aC5tYXgoMCwgZHQpKTtcbiAgICB0aGlzLnNpbVRpbWUgKz0gY2xhbXBlZER0O1xuXG4gICAgLy8gU21vb3RobHkgaW50ZXJwb2xhdGUgTG9nIDwtPiBMaW5lYXIgc2NhbGVcbiAgICBjb25zdCB0YXJnZXRCbGVuZCA9IHRoaXMuc2NhbGVNb2RlID09PSAnbG9nJyA/IDEgOiAwO1xuICAgIHRoaXMubG9nQmxlbmQgKz0gKHRhcmdldEJsZW5kIC0gdGhpcy5sb2dCbGVuZCkgKiBNYXRoLm1pbigxLCBjbGFtcGVkRHQgKiA4KTtcblxuICAgIC8vIFRvYXN0IHRpbWVyXG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciA+IDApIHtcbiAgICAgIHRoaXMudG9hc3RUaW1lciAtPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAodGhpcy50b2FzdFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy50b2FzdE1lc3NhZ2UgPSBudWxsO1xuICAgICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBCdWlsZGVyIG9yYml0YWwgbW90aW9uXG4gICAgY29uc3Qgc3BlZWRNdWx0ID0gdGhpcy5idWlsZGVyU2ltUnVubmluZyA/IDQuOCA6IDAuNztcbiAgICBjb25zdCByZXBvcnQgPSBldmFsdWF0ZVN5c3RlbVN0YWJpbGl0eSh0aGlzLmJ1aWxkZXJQbGFuZXRzLCB0aGlzLmJ1aWxkZXJEaXNrTWFzcyk7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMuYnVpbGRlclBsYW5ldHMpIHtcbiAgICAgIGlmIChwLmlkICE9PSB0aGlzLmJ1aWxkZXJEcmFnZ2luZ0lkKSB7XG4gICAgICAgIHAuYW5nbGUgKz0gcC5hbmd1bGFyU3BlZWQgKiBjbGFtcGVkRHQgKiBzcGVlZE11bHQ7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5idWlsZGVyU2ltUnVubmluZyAmJiByZXBvcnQub3ZlcmFsbCA9PT0gJ3Vuc3RhYmxlJykge1xuICAgICAgICBwLnBlcnR1cmJhdGlvbiA9IE1hdGgubWluKDEsIHAucGVydHVyYmF0aW9uICsgY2xhbXBlZER0ICogMC45KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHAucGVydHVyYmF0aW9uID0gTWF0aC5tYXgoMCwgcC5wZXJ0dXJiYXRpb24gLSBjbGFtcGVkRHQgKiAyLjUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLmJ1aWxkZXJTaW1SdW5uaW5nKSB7XG4gICAgICB0aGlzLmJ1aWxkZXJTaW1UZXN0UHJvZ3Jlc3MgKz0gY2xhbXBlZER0ICogMC41NTtcbiAgICAgIGlmICh0aGlzLmJ1aWxkZXJTaW1UZXN0UHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICB0aGlzLmZpbmlzaEJ1aWxkZXJTdGFiaWxpdHlUZXN0KCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGNvbGxpc2lvbiBzcGFya3NcbiAgICBmb3IgKGxldCBpID0gdGhpcy5idWlsZGVyU3BhcmtzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzcCA9IHRoaXMuYnVpbGRlclNwYXJrc1tpXTtcbiAgICAgIHNwLnggKz0gc3AudnggKiBjbGFtcGVkRHQ7XG4gICAgICBzcC55ICs9IHNwLnZ5ICogY2xhbXBlZER0O1xuICAgICAgc3AubGlmZSAtPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAoc3AubGlmZSA8PSAwKSB0aGlzLmJ1aWxkZXJTcGFya3Muc3BsaWNlKGksIDEpO1xuICAgIH1cblxuICAgIHRoaXMucG9sbEdhbWVwYWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoKTogdm9pZCB7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKCFwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkID0gcGFkc1swXTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiBwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCkge1xuICAgICAgdGhpcy5zdGFydE1pc3Npb24oKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckZyYW1lKCk6IHZvaWQge1xuICAgIGNvbnN0IGFjdGl2ZVN5c3RlbXMgPVxuICAgICAgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLm1vZGUgPT09ICd0dXRvcmlhbCdcbiAgICAgICAgPyBbUFJBQ1RJQ0VfU1lTVEVNLCBnZXRTeXN0ZW1CeUlkKCdzb2xhci1zeXN0ZW0nKV1cbiAgICAgICAgOiB0aGlzLnN5c3RlbU9yZGVyO1xuXG4gICAgY29uc3QgaW5zZXRzID0gdGhpcy5nZXRDYW52YXNJbnNldHMoKTtcbiAgICBjb25zdCBidWlsZGVyUmVwb3J0ID0gZXZhbHVhdGVTeXN0ZW1TdGFiaWxpdHkodGhpcy5idWlsZGVyUGxhbmV0cywgdGhpcy5idWlsZGVyRGlza01hc3MpO1xuICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1tNYXRoLm1pbih0aGlzLnR1dG9yaWFsU3RlcCwgVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSldO1xuXG4gICAgY29uc3QgY3R4U3RhdGU6IFJlbmRlckNvbnRleHRTdGF0ZSA9IHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBtb2RlOiB0aGlzLm1vZGUsXG4gICAgICBzY2FsZU1vZGU6IHRoaXMuc2NhbGVNb2RlLFxuICAgICAgbG9nQmxlbmQ6IHRoaXMubG9nQmxlbmQsXG4gICAgICBzaW1UaW1lOiB0aGlzLnNpbVRpbWUsXG4gICAgICBzeXN0ZW1zOiBhY3RpdmVTeXN0ZW1zLFxuICAgICAgc2VsZWN0ZWRTeXN0ZW1JZDogdGhpcy5zZWxlY3RlZFN5c3RlbUlkLFxuICAgICAgc2VsZWN0ZWRQbGFuZXRJZDogdGhpcy5zZWxlY3RlZFBsYW5ldD8uaWQgPz8gbnVsbCxcbiAgICAgIGNvbXBhcmVBOiBnZXRTeXN0ZW1CeUlkKHRoaXMuY29tcGFyZUFJZCksXG4gICAgICBjb21wYXJlQjogZ2V0U3lzdGVtQnlJZCh0aGlzLmNvbXBhcmVCSWQpLFxuICAgICAgY2xhc3NpZmllZFN5c3RlbXM6IHRoaXMuc2F2ZS5jbGFzc2lmaWVkU3lzdGVtcyxcbiAgICAgIHNjcm9sbFk6IHRoaXMuc2Nyb2xsWSxcbiAgICAgIG1heFNjcm9sbFk6IHRoaXMubWF4U2Nyb2xsWSxcbiAgICAgIGRyYWdSb3dJbmRleDogdGhpcy5kcmFnUm93SW5kZXgsXG4gICAgICBkcmFnUG9pbnRlclk6IHRoaXMuZHJhZ1BvaW50ZXJZLFxuICAgICAgZHJhZ0hvdmVySW5kZXg6IHRoaXMuZHJhZ0hvdmVySW5kZXgsXG4gICAgICB0dXRvcmlhbEhpZ2hsaWdodDogdGhpcy5tb2RlID09PSAndHV0b3JpYWwnID8gc3RlcD8udGFyZ2V0SGlnaGxpZ2h0ID8/IG51bGwgOiBudWxsLFxuICAgICAgYnVpbGRlclBsYW5ldHM6IHRoaXMuYnVpbGRlclBsYW5ldHMsXG4gICAgICBidWlsZGVyRGlza01hc3M6IHRoaXMuYnVpbGRlckRpc2tNYXNzLFxuICAgICAgYnVpbGRlclJlcG9ydCxcbiAgICAgIGJ1aWxkZXJTZWxlY3RlZFBsYW5ldElkOiB0aGlzLmJ1aWxkZXJTZWxlY3RlZFBsYW5ldElkLFxuICAgICAgYnVpbGRlckhvdmVyQVU6IHRoaXMuYnVpbGRlckhvdmVyQVUsXG4gICAgICBidWlsZGVyRHJhZ2dpbmdJZDogdGhpcy5idWlsZGVyRHJhZ2dpbmdJZCxcbiAgICAgIGJ1aWxkZXJTaW1UZXN0UHJvZ3Jlc3M6IHRoaXMuYnVpbGRlclNpbVRlc3RQcm9ncmVzcyxcbiAgICAgIGJ1aWxkZXJTcGFya3M6IHRoaXMuYnVpbGRlclNwYXJrcyxcbiAgICAgIC4uLmluc2V0cyxcbiAgICB9O1xuXG4gICAgdGhpcy5yZW5kZXJlci5yZW5kZXIoY3R4U3RhdGUpO1xuICAgIHRoaXMubWF4U2Nyb2xsWSA9IGN0eFN0YXRlLm1heFNjcm9sbFk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNIdWQoZm9yY2UgPSBmYWxzZSk6IHZvaWQge1xuICAgIGNvbnN0IGJ1aWxkZXJSZXBvcnQgPSBldmFsdWF0ZVN5c3RlbVN0YWJpbGl0eSh0aGlzLmJ1aWxkZXJQbGFuZXRzLCB0aGlzLmJ1aWxkZXJEaXNrTWFzcyk7XG4gICAgY29uc3QgY2xhc3NpZmllZENvdW50ID0gT2JqZWN0LnZhbHVlcyh0aGlzLnNhdmUuY2xhc3NpZmllZFN5c3RlbXMpLmZpbHRlcihCb29sZWFuKS5sZW5ndGg7XG5cbiAgICB0aGlzLmh1ZC5yZW5kZXIoXG4gICAgICB7XG4gICAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICAgIG1vZGU6IHRoaXMubW9kZSxcbiAgICAgICAgc2NhbGVNb2RlOiB0aGlzLnNjYWxlTW9kZSxcbiAgICAgICAgbXV0ZWQ6IHRoaXMuYXVkaW8uaXNNdXRlZCgpLFxuICAgICAgICBzY29yZTogdGhpcy5zYXZlLnNjb3JlLFxuICAgICAgICByYW5rOiBjb21wdXRlUmFuayh0aGlzLnNhdmUuc2NvcmUpLFxuICAgICAgICBjbGFzc2lmaWVkQ291bnQsXG4gICAgICAgIHRvdGFsUmVhbEV4b1N5c3RlbXM6IFJFQUxfU1lTVEVNUy5sZW5ndGggLSAxLCAvLyAxMCByZWFsIGV4b3BsYW5ldCBzeXN0ZW1zXG4gICAgICAgIHNlbGVjdGVkU3lzdGVtOiBnZXRTeXN0ZW1CeUlkKHRoaXMuc2VsZWN0ZWRTeXN0ZW1JZCksXG4gICAgICAgIHNlbGVjdGVkUGxhbmV0OiB0aGlzLnNlbGVjdGVkUGxhbmV0LFxuICAgICAgICBjb21wYXJlQTogZ2V0U3lzdGVtQnlJZCh0aGlzLmNvbXBhcmVBSWQpLFxuICAgICAgICBjb21wYXJlQjogZ2V0U3lzdGVtQnlJZCh0aGlzLmNvbXBhcmVCSWQpLFxuICAgICAgICBjbGFzc2lmaWVkU3lzdGVtczogdGhpcy5zYXZlLmNsYXNzaWZpZWRTeXN0ZW1zLFxuICAgICAgICBjbGFzc2lmeUZlZWRiYWNrOiB0aGlzLmNsYXNzaWZ5RmVlZGJhY2ssXG4gICAgICAgIHR1dG9yaWFsU3RlcDogdGhpcy50dXRvcmlhbFN0ZXAsXG4gICAgICAgIHR1dG9yaWFsQ29tcGxldGVkOiB0aGlzLnNhdmUudHV0b3JpYWxDb21wbGV0ZWQsXG4gICAgICAgIGJ1aWxkZXJEaXNrTWFzczogdGhpcy5idWlsZGVyRGlza01hc3MsXG4gICAgICAgIGJ1aWxkZXJQYWxldHRlVHlwZTogdGhpcy5idWlsZGVyUGFsZXR0ZVR5cGUsXG4gICAgICAgIGJ1aWxkZXJQbGFuZXRzOiB0aGlzLmJ1aWxkZXJQbGFuZXRzLFxuICAgICAgICBidWlsZGVyUmVwb3J0LFxuICAgICAgICBidWlsZGVyU2VsZWN0ZWRQbGFuZXRJZDogdGhpcy5idWlsZGVyU2VsZWN0ZWRQbGFuZXRJZCxcbiAgICAgICAgYnVpbGRlclNpbVJ1bm5pbmc6IHRoaXMuYnVpbGRlclNpbVJ1bm5pbmcsXG4gICAgICAgIGNvbXBsZXRlZENvbnRyYWN0czogdGhpcy5zYXZlLmNvbXBsZXRlZENvbnRyYWN0cyxcbiAgICAgICAgYWN0aXZlQ29uY2VwdDogdGhpcy5hY3RpdmVDb25jZXB0LFxuICAgICAgICBnbG9zc2FyeU9wZW46IHRoaXMuZ2xvc3NhcnlPcGVuLFxuICAgICAgICB1bmxvY2tlZENvbmNlcHRzOiB0aGlzLnNhdmUudW5sb2NrZWRDb25jZXB0cyxcbiAgICAgICAgdG9hc3RNZXNzYWdlOiB0aGlzLnRvYXN0TWVzc2FnZSxcbiAgICAgIH0sXG4gICAgICBmb3JjZVxuICAgICk7XG4gICAgdGhpcy51cGRhdGVXaW5kb3dHYW1lU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlV2luZG93R2FtZVN0YXRlKCk6IHZvaWQge1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICBjb25zdCBidWlsZGVyUmVwb3J0ID0gZXZhbHVhdGVTeXN0ZW1TdGFiaWxpdHkodGhpcy5idWlsZGVyUGxhbmV0cywgdGhpcy5idWlsZGVyRGlza01hc3MpO1xuICAgIGNvbnN0IGNsYXNzaWZpZWRDb3VudCA9IE9iamVjdC52YWx1ZXModGhpcy5zYXZlLmNsYXNzaWZpZWRTeXN0ZW1zKS5maWx0ZXIoQm9vbGVhbikubGVuZ3RoO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlID0ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIG1vZGU6IHRoaXMubW9kZSxcbiAgICAgIHNjb3JlOiB0aGlzLnNhdmUuc2NvcmUsXG4gICAgICBsaXZlczogMyxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICByYW5rOiBjb21wdXRlUmFuayh0aGlzLnNhdmUuc2NvcmUpLFxuICAgICAgICBjbGFzc2lmaWVkQ291bnQsXG4gICAgICAgIGNvbnRyYWN0c0NvbXBsZXRlZDogdGhpcy5zYXZlLmNvbXBsZXRlZENvbnRyYWN0cy5sZW5ndGgsXG4gICAgICAgIGNvbmNlcHRzVW5sb2NrZWQ6IHRoaXMuc2F2ZS51bmxvY2tlZENvbmNlcHRzLmxlbmd0aCxcbiAgICAgIH0sXG4gICAgICBzY2FsZU1vZGU6IHRoaXMuc2NhbGVNb2RlLFxuICAgICAgY29tcGFyZUE6IHRoaXMuY29tcGFyZUFJZCxcbiAgICAgIGNvbXBhcmVCOiB0aGlzLmNvbXBhcmVCSWQsXG4gICAgICB0dXRvcmlhbFN0ZXA6IHRoaXMudHV0b3JpYWxTdGVwLFxuICAgICAgYnVpbGRlckRpc2tNYXNzOiB0aGlzLmJ1aWxkZXJEaXNrTWFzcyxcbiAgICAgIGJ1aWxkZXJQbGFuZXRDb3VudDogdGhpcy5idWlsZGVyUGxhbmV0cy5sZW5ndGgsXG4gICAgICBidWlsZGVyU3RhYmlsaXR5OiBidWlsZGVyUmVwb3J0Lm92ZXJhbGwsXG4gICAgICBtdXRlZDogdGhpcy5hdWRpby5pc011dGVkKCksXG4gICAgICBhY3RpdmVNb2RhbDogdGhpcy5hY3RpdmVDb25jZXB0XG4gICAgICAgID8gdGhpcy5hY3RpdmVDb25jZXB0LmlkXG4gICAgICAgIDogdGhpcy5nbG9zc2FyeU9wZW5cbiAgICAgICAgPyAnZ2xvc3NhcnknXG4gICAgICAgIDogbnVsbCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlckdhbWVIYW5kbGUoKTogdm9pZCB7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZToge1xuICAgICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgICBtb2RlOiB0aGlzLm1vZGUsXG4gICAgICAgIHNjb3JlOiAwLFxuICAgICAgICBsaXZlczogMyxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgcmFuazogY29tcHV0ZVJhbmsoMCksXG4gICAgICAgICAgY2xhc3NpZmllZENvdW50OiAwLFxuICAgICAgICAgIGNvbnRyYWN0c0NvbXBsZXRlZDogMCxcbiAgICAgICAgICBjb25jZXB0c1VubG9ja2VkOiAxLFxuICAgICAgICB9LFxuICAgICAgICBzY2FsZU1vZGU6IHRoaXMuc2NhbGVNb2RlLFxuICAgICAgICBjb21wYXJlQTogdGhpcy5jb21wYXJlQUlkLFxuICAgICAgICBjb21wYXJlQjogdGhpcy5jb21wYXJlQklkLFxuICAgICAgICB0dXRvcmlhbFN0ZXA6IHRoaXMudHV0b3JpYWxTdGVwLFxuICAgICAgICBidWlsZGVyRGlza01hc3M6IHRoaXMuYnVpbGRlckRpc2tNYXNzLFxuICAgICAgICBidWlsZGVyUGxhbmV0Q291bnQ6IHRoaXMuYnVpbGRlclBsYW5ldHMubGVuZ3RoLFxuICAgICAgICBidWlsZGVyU3RhYmlsaXR5OiAnc3RhYmxlJyxcbiAgICAgICAgbXV0ZWQ6IGZhbHNlLFxuICAgICAgICBhY3RpdmVNb2RhbDogbnVsbCxcbiAgICAgIH0sXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvICgxIC8gNjApKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnJlbmRlckZyYW1lKCk7XG4gICAgICAgIHRoaXMudXBkYXRlV2luZG93R2FtZVN0YXRlKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHNldE1vZGU6IChtb2RlOiBHYW1lTW9kZSkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgICB0aGlzLnNldE1vZGUobW9kZSk7XG4gICAgICB9LFxuICAgICAgc3RhcnRNaXNzaW9uOiAoKSA9PiB0aGlzLnN0YXJ0TWlzc2lvbigpLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGxvb3AodHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gdGhpcy5sYXN0VGltZXN0YW1wID8gKHRzIC0gdGhpcy5sYXN0VGltZXN0YW1wKSAvIDEwMDAgOiAxIC8gNjA7XG4gICAgdGhpcy5sYXN0VGltZXN0YW1wID0gdHM7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgdGhpcy5yZW5kZXJGcmFtZSgpO1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKG5leHRUcykgPT4gdGhpcy5sb29wKG5leHRUcykpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgY2FuY2VsQW5pbWF0aW9uRnJhbWUodGhpcy5yYWZJZCk7XG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlPy4oKTtcbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuXG53aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcignRE9NQ29udGVudExvYWRlZCcsICgpID0+IHtcbiAgbmV3IFN0YXJTeXN0ZW1CbHVlcHJpbnRzR2FtZSgpO1xufSk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFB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
