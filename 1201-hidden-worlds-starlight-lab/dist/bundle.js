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

  // src/audio.ts
  var ObservatoryAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.55,
        muteStorageKey: "starlight_lab_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.mgr.load({
          bgm: "assets/audio/observatory_bgm.mp3",
          click: "assets/audio/click.wav",
          switch: "assets/audio/switch.wav",
          lock: "assets/audio/lock.wav",
          discover: "assets/audio/discover.wav",
          grant: "assets/audio/grant.wav",
          alert: "assets/audio/alert.wav",
          scan: "assets/audio/scan.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    playSfx(name, rate = 1) {
      this.mgr.unlock();
      this.mgr.playSfx(name, { rate, jitter: 0.03 });
    }
    toggleMute() {
      this.mgr.unlock();
      return this.mgr.toggleMute();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };
  var sound = new ObservatoryAudio();

  // src/data.ts
  var INSTRUMENT_META = {
    transit: {
      name: "Transit Photometry",
      shortName: "Transit",
      tagline: "Spot tiny rhythmic dips in starlight brightness",
      accent: "#38bdf8",
      bestFor: "Close-in Hot Jupiters & rocky worlds crossing edge-on",
      glossaryId: "transit"
    },
    radial: {
      name: "Radial Velocity",
      shortName: "Doppler RV",
      tagline: "Measure rhythmic star wobble in spectral lines",
      accent: "#f59e0b",
      bestFor: "Measuring planet mass & confirming transit candidates",
      glossaryId: "radial_velocity"
    },
    imaging: {
      name: "Direct Imaging",
      shortName: "Coronagraph",
      tagline: "Block central glare to photograph faint wide-orbit worlds",
      accent: "#34d399",
      bestFor: "Young, glowing gas giants orbiting far from their star",
      glossaryId: "coronagraph"
    },
    microlensing: {
      name: "Gravitational Microlensing",
      shortName: "Microlensing",
      tagline: "Catch brief gravity-lens flashes from distant or rogue worlds",
      accent: "#c084fc",
      bestFor: "Distant cold planets & free-floating rogue worlds",
      glossaryId: "microlensing"
    }
  };
  var GLOSSARY_TERMS = [
    {
      id: "transit",
      term: "Transit",
      shortDef: "When a planet passes directly in front of its star from our view, blocking a tiny fraction of starlight.",
      kidFriendlyAnalogy: "Like a moth flying across a bright porch light\u2014the light dims just a tiny bit for a moment!",
      realWorldNote: "NASA\u2019s Kepler and TESS space telescopes discovered thousands of exoplanets using the transit method.",
      category: "instrument"
    },
    {
      id: "light_curve",
      term: "Light Curve",
      shortDef: "A graph showing how a star\u2019s brightness changes over time.",
      kidFriendlyAnalogy: "Think of it like a heartbeat monitor for a star\u2014steady when calm, with tiny dips when a planet crosses!",
      realWorldNote: "Astronomers measure brightness dips as small as 0.01% to spot Earth-sized worlds.",
      category: "concept"
    },
    {
      id: "period_folding",
      term: "Period Folding",
      shortDef: "Stacking repeated orbits on top of each other so a faint, repeating dip stands out clearly from random static.",
      kidFriendlyAnalogy: "Like tracing the same faint drawing on clear sheets and stacking them\u2014the real shape pops out!",
      realWorldNote: "Phase-folding lets scientists measure a planet\u2019s orbital year down to the minute.",
      category: "concept"
    },
    {
      id: "false_positive",
      term: "False Positive",
      shortDef: "A signal that looks like a planet at first, but is actually caused by starspots or a pair of eclipsing stars.",
      kidFriendlyAnalogy: "A space look-alike! Just like a shadow puppet can look like a dog until you check closer.",
      realWorldNote: "Planet transits have flat-bottomed U-shaped dips; eclipsing binary stars often make sharp V-shaped dips.",
      category: "concept"
    },
    {
      id: "radial_velocity",
      term: "Radial Velocity",
      shortDef: "Measuring how fast a star wobbles toward and away from Earth due to an orbiting planet\u2019s gravity.",
      kidFriendlyAnalogy: "Like a parent swinging a child around in a circle\u2014the parent leans back and wobbles too!",
      realWorldNote: "The very first exoplanet around a Sun-like star (51 Pegasi b) was discovered this way in 1995.",
      category: "instrument"
    },
    {
      id: "doppler_shift",
      term: "Doppler Shift",
      shortDef: "The stretching (redder) or squeezing (bluer) of light waves as a star moves away from or toward us.",
      kidFriendlyAnalogy: "Just like a siren sounds higher-pitched coming toward you and lower moving away\u2014light shifts color!",
      realWorldNote: "Spectrographs track dark absorption lines in starlight shifting by just a few meters per second.",
      category: "concept"
    },
    {
      id: "coronagraph",
      term: "Coronagraph",
      shortDef: "A precision optical mask placed inside a telescope to block a star\u2019s blinding glare.",
      kidFriendlyAnalogy: "Like holding up your thumb to block the Sun so you can spot a faint airplane flying nearby.",
      realWorldNote: "Used on the James Webb Space Telescope (JWST) and ground observatories to snap real photos of exoplanets.",
      category: "instrument"
    },
    {
      id: "direct_imaging",
      term: "Direct Imaging",
      shortDef: "Capturing actual light photons reflected or emitted by an exoplanet itself.",
      kidFriendlyAnalogy: "Trying to photograph a firefly buzzing next to a giant stadium spotlight miles away!",
      realWorldNote: "Works best for young, warm giant planets orbiting far from their host star in infrared light.",
      category: "instrument"
    },
    {
      id: "microlensing",
      term: "Gravitational Microlensing",
      shortDef: "A temporary brightening of a distant background star when a foreground star and planet bend its light with gravity.",
      kidFriendlyAnalogy: "Gravity acts like an invisible magnifying glass drifting across the sky!",
      realWorldNote: "Even dark rogue planets with no star at all can be detected when they briefly magnify a background star.",
      category: "instrument"
    },
    {
      id: "einstein_ring",
      term: "Einstein Ring",
      shortDef: "The glowing ring or warped arcs of light formed when a massive object aligns directly in front of a background star.",
      kidFriendlyAnalogy: "Like looking at a candle flame through the curved stem of a glass\u2014the light bends into a halo.",
      realWorldNote: "Predicted by Albert Einstein\u2019s General Relativity; the upcoming Nancy Grace Roman Space Telescope will hunt thousands of these events.",
      category: "concept"
    },
    {
      id: "cross_validation",
      term: "Cross-Validation",
      shortDef: "Confirming a planet candidate using two independent instruments (like Transit + Radial Velocity).",
      kidFriendlyAnalogy: "Double-checking a mystery clue with two different detective tools to be 100% sure!",
      realWorldNote: "Combining Transit (gives radius) and Radial Velocity (gives mass) reveals a planet\u2019s density\u2014rocky or gaseous!",
      category: "concept"
    },
    {
      id: "hot_jupiter",
      term: "Hot Jupiter",
      shortDef: "A massive gas giant orbiting extremely close to its star, completing a full year in just a few Earth days.",
      kidFriendlyAnalogy: "Imagine Jupiter pulled closer to the Sun than Mercury\u2014scorching hot and whipping around fast!",
      realWorldNote: "Because they are huge and orbit close, Hot Jupiters create strong transit dips and big Doppler wobbles.",
      category: "world"
    },
    {
      id: "super_earth",
      term: "Super-Earth",
      shortDef: "A rocky exoplanet larger than Earth (up to ~2\xD7 Earth\u2019s radius) but smaller than ice giants like Neptune.",
      kidFriendlyAnalogy: "A bigger, heavier cousin of Earth\u2014some may have deep oceans and thick atmospheres.",
      realWorldNote: "Super-Earths are one of the most common types of planets in our galaxy, even though our Solar System has none!",
      category: "world"
    },
    {
      id: "rogue_world",
      term: "Rogue Planet",
      shortDef: "A planet-mass world drifting freely through interstellar space without orbiting any star.",
      kidFriendlyAnalogy: "A cosmic wanderer ejected from its home solar system, cruising silently through the dark.",
      realWorldNote: "Microlensing surveys suggest there may be billions of rogue planets wandering the Milky Way.",
      category: "world"
    }
  ];
  var STAR_TARGETS = [
    {
      id: "cyg-101",
      code: "CYG-101",
      starName: "Cygnus-101",
      planetName: "Pyros-b",
      sector: 1,
      mapX: 0.22,
      mapY: 0.42,
      starColor: "#fef08a",
      starType: "G2V Yellow Dwarf",
      distanceLy: 142,
      archetype: "hot_jupiter",
      isFalsePositive: false,
      primaryInstrument: "transit",
      rewardGrants: 90,
      orbitalPeriodDays: 3.6,
      transitDepthPct: 1.85,
      rvAmplitudeMs: 165,
      rvPhaseDeg: 60,
      planetRadiusEarth: 12.4,
      planetMassEarth: 290,
      imagingAngleRad: 0.8,
      imagingDistNorm: 0.35,
      imagingOptimalMask: 0.24,
      imagingOptimalExposure: 0.72,
      lensPeakDay: 50,
      lensTimescaleDays: 14,
      lensAnomalyDay: 56,
      lensAnomalyStrength: 0.6,
      missionBrief: "Photometer sensors flagged a possible repeating brightness dip around this Sun-like star. Use Transit Photometry to filter static and fold the light curve!",
      realWorldContext: "Just like HD 209458 b (the first transiting exoplanet ever seen), a large close-in gas giant blocks nearly 2% of its star\u2019s light every few days.",
      discoverySummary: "Confirmed Hot Jupiter! Orbiting in just 3.6 days, Pyros-b produces a crisp U-shaped transit dip."
    },
    {
      id: "cyg-204",
      code: "CYG-204",
      starName: "Solara-204",
      planetName: "Starspot Impostor",
      sector: 1,
      mapX: 0.34,
      mapY: 0.68,
      starColor: "#fb923c",
      starType: "K4V Active Orange Dwarf",
      distanceLy: 88,
      archetype: "false_positive",
      isFalsePositive: true,
      falsePositiveKind: "starspot",
      primaryInstrument: "transit",
      rewardGrants: 85,
      orbitalPeriodDays: 5.2,
      transitDepthPct: 1.2,
      rvAmplitudeMs: 12,
      rvPhaseDeg: 110,
      planetRadiusEarth: 0,
      planetMassEarth: 0,
      imagingAngleRad: 2.1,
      imagingDistNorm: 0.4,
      imagingOptimalMask: 0.25,
      imagingOptimalExposure: 0.65,
      lensPeakDay: 45,
      lensTimescaleDays: 12,
      lensAnomalyDay: 49,
      lensAnomalyStrength: 0.4,
      missionBrief: "Warning: This active orange star shows slow, rolling waves rather than a sharp flat-bottomed dip. Inspect the light curve and decide if it is a real planet or a False Positive!",
      realWorldContext: "Cool stars often have giant dark magnetic starspots that rotate in and out of view, mimicking gentle brightness dips.",
      discoverySummary: "False Positive correctly rejected! Ruling out magnetic starspots saves precious telescope time."
    },
    {
      id: "cyg-308",
      code: "CYG-308",
      starName: "Veridia-308",
      planetName: "Veridia-c",
      sector: 1,
      mapX: 0.38,
      mapY: 0.26,
      starColor: "#fde68a",
      starType: "M1V Red-Orange Dwarf",
      distanceLy: 34,
      archetype: "rocky_earth",
      isFalsePositive: false,
      primaryInstrument: "radial",
      rewardGrants: 110,
      orbitalPeriodDays: 6.4,
      transitDepthPct: 0.14,
      rvAmplitudeMs: 95,
      rvPhaseDeg: 140,
      planetRadiusEarth: 1.65,
      planetMassEarth: 4.8,
      imagingAngleRad: 4.2,
      imagingDistNorm: 0.32,
      imagingOptimalMask: 0.22,
      imagingOptimalExposure: 0.78,
      lensPeakDay: 55,
      lensTimescaleDays: 15,
      lensAnomalyDay: 61,
      lensAnomalyStrength: 0.5,
      missionBrief: "This nearby dwarf star\u2019s orbit is tilted, so no planet transits in front of it. Switch to Radial Velocity to measure its Doppler wobble!",
      realWorldContext: "Even when a planet never crosses its star\u2019s face, its gravity tugs the star back and forth\u2014revealing rocky Super-Earths like Proxima Centauri b.",
      discoverySummary: "Confirmed Temperate Super-Earth! At 4.8 Earth masses, Veridia-c orbits inside its star\u2019s mild zone."
    },
    {
      id: "vel-412",
      code: "VEL-412",
      starName: "Vela-412",
      planetName: "Aurelia-d",
      sector: 2,
      mapX: 0.56,
      mapY: 0.34,
      starColor: "#bae6fd",
      starType: "A5V Young Blue-White Star",
      distanceLy: 129,
      archetype: "wide_giant",
      isFalsePositive: false,
      primaryInstrument: "imaging",
      rewardGrants: 130,
      orbitalPeriodDays: 10.5,
      transitDepthPct: 0.05,
      rvAmplitudeMs: 18,
      rvPhaseDeg: 20,
      planetRadiusEarth: 10.8,
      planetMassEarth: 380,
      imagingAngleRad: 0.65,
      imagingDistNorm: 0.54,
      imagingOptimalMask: 0.24,
      imagingOptimalExposure: 0.76,
      lensPeakDay: 48,
      lensTimescaleDays: 16,
      lensAnomalyDay: 52,
      lensAnomalyStrength: 0.6,
      missionBrief: "A young star only 30 million years old\u2014any wide-orbit giant planet here will still glow warmly in infrared. Use Direct Imaging with the Coronagraph mask!",
      realWorldContext: "Systems like HR 8799 were directly photographed by blocking the star\u2019s glare with a coronagraph mask and capturing infrared glow.",
      discoverySummary: "Directly Imaged Ringed Giant! Blocking 99.9% of Vela-412\u2019s glare revealed Aurelia-d\u2019s icy rings."
    },
    {
      id: "vel-519",
      code: "VEL-519",
      starName: "Ignis-519",
      planetName: "Ignis-b",
      sector: 2,
      mapX: 0.62,
      mapY: 0.62,
      starColor: "#fef3c7",
      starType: "F8V Warm Star",
      distanceLy: 215,
      archetype: "hot_jupiter",
      isFalsePositive: false,
      primaryInstrument: "transit",
      secondaryInstrument: "radial",
      rewardGrants: 160,
      orbitalPeriodDays: 4.8,
      transitDepthPct: 1.45,
      rvAmplitudeMs: 195,
      rvPhaseDeg: 220,
      planetRadiusEarth: 11.2,
      planetMassEarth: 420,
      imagingAngleRad: 3.1,
      imagingDistNorm: 0.3,
      imagingOptimalMask: 0.25,
      imagingOptimalExposure: 0.7,
      lensPeakDay: 50,
      lensTimescaleDays: 14,
      lensAnomalyDay: 55,
      lensAnomalyStrength: 0.5,
      missionBrief: "Cross-Validation Mission! First catch the transit dip with Transit Photometry to find radius, then confirm its mass with Radial Velocity.",
      realWorldContext: "Combining Transit radius with Radial Velocity mass lets astronomers calculate density\u2014proving whether a world is rocky iron or puffy gas!",
      discoverySummary: "Cross-Validated Hot Jupiter! Dual-instrument density confirmed a scorching gas giant."
    },
    {
      id: "vel-603",
      code: "VEL-603",
      starName: "Geminus-603",
      planetName: "Eclipsing Binary Pair",
      sector: 2,
      mapX: 0.5,
      mapY: 0.78,
      starColor: "#e0f2fe",
      starType: "F2V + M0V Binary",
      distanceLy: 310,
      archetype: "false_positive",
      isFalsePositive: true,
      falsePositiveKind: "eclipsing_binary",
      primaryInstrument: "transit",
      rewardGrants: 110,
      orbitalPeriodDays: 2.9,
      transitDepthPct: 3.6,
      rvAmplitudeMs: 240,
      rvPhaseDeg: 45,
      planetRadiusEarth: 0,
      planetMassEarth: 0,
      imagingAngleRad: 1.5,
      imagingDistNorm: 0.4,
      imagingOptimalMask: 0.25,
      imagingOptimalExposure: 0.7,
      lensPeakDay: 50,
      lensTimescaleDays: 14,
      lensAnomalyDay: 55,
      lensAnomalyStrength: 0.5,
      missionBrief: "Deep periodic dips detected! Look closely at the dip shape\u2014is it a flat U-shaped planet transit, or sharp alternating V-shaped eclipses from a companion star?",
      realWorldContext: "Eclipsing binary stars are the #1 impostor in transit surveys: their grazing V-shaped dips and secondary dips give them away.",
      discoverySummary: "Eclipsing Binary False Positive logged! Your sharp eye caught the V-shaped primary & secondary eclipses."
    },
    {
      id: "bul-701",
      code: "BUL-701",
      starName: "Bulge-701",
      planetName: "Mirage-L1",
      sector: 3,
      mapX: 0.78,
      mapY: 0.3,
      starColor: "#e9d5ff",
      starType: "K2III Bulge Giant (Source)",
      distanceLy: 14500,
      archetype: "rocky_earth",
      isFalsePositive: false,
      primaryInstrument: "microlensing",
      rewardGrants: 150,
      orbitalPeriodDays: 8.2,
      transitDepthPct: 0.02,
      rvAmplitudeMs: 8,
      rvPhaseDeg: 90,
      planetRadiusEarth: 2.1,
      planetMassEarth: 5.5,
      imagingAngleRad: 2.4,
      imagingDistNorm: 0.45,
      imagingOptimalMask: 0.25,
      imagingOptimalExposure: 0.7,
      lensPeakDay: 48,
      lensTimescaleDays: 15,
      lensAnomalyDay: 57,
      lensAnomalyStrength: 0.85,
      missionBrief: "A distant star toward the Galactic Bulge is brightening smoothly due to gravitational lensing. Tune the Microlensing window to isolate the brief planetary spike!",
      realWorldContext: "Microlensing can spot icy Super-Earths 15,000+ light-years away\u2014far beyond where normal transits or direct imaging can reach.",
      discoverySummary: "Microlensing Super-Earth detected! A crisp caustic flash betrayed Mirage-L1 riding its host star\u2019s gravity lens."
    },
    {
      id: "bul-815",
      code: "BUL-815",
      starName: "Zephyra-815",
      planetName: "Zephyra-e",
      sector: 3,
      mapX: 0.84,
      mapY: 0.56,
      starColor: "#cffafe",
      starType: "A2V Luminous Star",
      distanceLy: 175,
      archetype: "wide_giant",
      isFalsePositive: false,
      primaryInstrument: "imaging",
      rewardGrants: 165,
      orbitalPeriodDays: 11.4,
      transitDepthPct: 0.03,
      rvAmplitudeMs: 14,
      rvPhaseDeg: 10,
      planetRadiusEarth: 9.6,
      planetMassEarth: 260,
      imagingAngleRad: 3.85,
      imagingDistNorm: 0.42,
      imagingOptimalMask: 0.21,
      imagingOptimalExposure: 0.84,
      lensPeakDay: 50,
      lensTimescaleDays: 14,
      lensAnomalyDay: 55,
      lensAnomalyStrength: 0.5,
      missionBrief: "A very bright star with a suspected planet tucked closer to the glare halo. Center the Coronagraph carefully and dial in high infrared exposure!",
      realWorldContext: "Adaptive Optics mirrors flex hundreds of times per second to cancel Earth\u2019s twinkling atmosphere and reveal faint planets close to their star.",
      discoverySummary: "Directly Imaged Ice Giant! Precision glare masking unveiled Zephyra-e glowing in the outer halo."
    },
    {
      id: "bul-909",
      code: "BUL-909",
      starName: "Deep Field 909",
      planetName: "Nyx-0 (Rogue)",
      sector: 3,
      mapX: 0.76,
      mapY: 0.78,
      starColor: "#ddd6fe",
      starType: "Background Field Star",
      distanceLy: 9800,
      archetype: "rogue_world",
      isFalsePositive: false,
      primaryInstrument: "microlensing",
      rewardGrants: 190,
      orbitalPeriodDays: 0,
      transitDepthPct: 0,
      rvAmplitudeMs: 0,
      rvPhaseDeg: 0,
      planetRadiusEarth: 4.2,
      planetMassEarth: 18,
      imagingAngleRad: 1,
      imagingDistNorm: 0.5,
      imagingOptimalMask: 0.25,
      imagingOptimalExposure: 0.7,
      lensPeakDay: 62,
      lensTimescaleDays: 6.5,
      lensAnomalyDay: 62,
      lensAnomalyStrength: 0.95,
      isRogueLens: true,
      missionBrief: "A sudden, ultra-brief brightening spike with no host star curve! Narrow your Microlensing time window to capture a free-floating Rogue Planet!",
      realWorldContext: "Rogue planets emit almost no light, so a brief 1\u20132 day gravitational microlensing flash is often the only way humans can ever detect them.",
      discoverySummary: "Confirmed Rogue World! Nyx-0 drifts alone through the dark Milky Way, revealed only by Einstein\u2019s gravity lens."
    }
  ];
  var UPGRADES = [
    {
      id: "denoise_boost",
      name: "Cryogenic Noise Filter",
      cost: 120,
      icon: "\u2744\uFE0F",
      description: "Cools observatory CCD sensors to cut random photon static by 35% on Transit & Microlensing curves.",
      effectLabel: "+35% Signal Clarity"
    },
    {
      id: "sector_2",
      name: "Vela Deep Survey Permit",
      cost: 150,
      icon: "\u{1F5FA}\uFE0F",
      description: "Unlocks Sector 2 stars, including Direct Imaging coronagraph targets and dual-instrument cross-validation.",
      effectLabel: "Unlocks Sector 2 (3 Stars)"
    },
    {
      id: "spectro_lock",
      name: "Laser Frequency Comb",
      cost: 140,
      icon: "\u{1F308}",
      description: "Calibrates the Radial Velocity spectrograph for ultra-sharp Doppler lines and wider signal lock.",
      effectLabel: "+30% Doppler Lock Assist"
    },
    {
      id: "adaptive_optics",
      name: "Adaptive Optics Mirror",
      cost: 160,
      icon: "\u{1F52D}",
      description: "Deformable mirror cancels starlight speckle noise, making faint directly-imaged planets shine brighter.",
      effectLabel: "Boosts Coronagraph Contrast",
      requires: "sector_2"
    },
    {
      id: "sector_3",
      name: "Galactic Bulge Grant",
      cost: 280,
      icon: "\u2728",
      description: "Unlocks Sector 3 deep-field targets, including Gravitational Microlensing and Rogue Planet hunting.",
      effectLabel: "Unlocks Sector 3 (3 Stars)",
      requires: "sector_2"
    }
  ];
  var TUTORIAL_STEPS = [
    {
      id: "tut_1",
      title: "Welcome to Starlight Lab!",
      badge: "ONBOARDING 1 / 3",
      body: "I\u2019m Dr. Orion Vance. Distant exoplanets are too small and faint to see with ordinary telescopes\u2014so astronomers become cosmic detectives, reading tiny clues hidden in starlight!",
      tip: "Right now we\u2019re aiming at Cygnus-101 using Transit Photometry. Notice the glowing light curve graph below: it tracks the star\u2019s brightness over time.",
      highlightTerms: ["transit", "light_curve"],
      actionLabel: "Next: Read the Dip"
    },
    {
      id: "tut_2",
      title: "Filter Static & Fold the Orbit",
      badge: "ONBOARDING 2 / 3",
      body: 'Raw telescope data is noisy! Slide "Noise Filter" up to calm the static, then tune "Period Fold" until the repeating brightness dips stack cleanly into one crisp U-shaped valley.',
      tip: "Watch the Signal Lock bar at the top of the console\u2014when it turns glowing emerald (\u2265 85%), you have a confirmed match!",
      highlightTerms: ["period_folding", "hot_jupiter"],
      actionLabel: "Next: Log Your Discovery"
    },
    {
      id: "tut_3",
      title: "Confirm, Earn Grants & Explore!",
      badge: "ONBOARDING 3 / 3",
      body: 'Once Signal Lock hits emerald, press "Confirm Exoplanet" to log it in your Discovery Catalog and earn Research Grants. Spend Grants to unlock new Star Sectors and real observatory upgrades!',
      tip: "Tap any glowing underlined term\u2014or open the Glossary anytime\u2014for kid-friendly explanations. Ready to find your first hidden world?",
      highlightTerms: ["false_positive", "cross_validation"],
      actionLabel: "Start Observing!"
    }
  ];
  var CONCEPT_POPUPS = {
    radial: {
      id: "concept_radial",
      title: "New Instrument: Radial Velocity",
      badge: "DOPPLER SPECTROGRAPH",
      body: "Gravity pulls both ways! As a planet orbits, it tugs its star in a tiny rhythmic wobble. When the star moves toward us, its light shifts slightly blue; moving away, it shifts red.",
      tip: "Tune Period, Wobble Speed, and Phase so your dashed amber curve matches the glowing starlight measurements!",
      highlightTerms: ["radial_velocity", "doppler_shift"],
      actionLabel: "Calibrate Spectrograph"
    },
    imaging: {
      id: "concept_imaging",
      title: "New Instrument: Direct Imaging",
      badge: "CORONAGRAPH OPTICS",
      body: "A star is millions of times brighter than its planets. A Coronagraph places a precision circular mask right over the star to block its blinding glare!",
      tip: "Drag the dark circular mask directly onto the center of the star, adjust Mask Size & Infrared Exposure, then tap the glowing faint planet to lock it!",
      highlightTerms: ["coronagraph", "direct_imaging"],
      actionLabel: "Activate Coronagraph"
    },
    microlensing: {
      id: "concept_microlensing",
      title: "New Instrument: Microlensing",
      badge: "GRAVITY LENS SURVEY",
      body: "When a foreground star or planet drifts in front of a distant background star, its gravity bends light like a magnifying glass\u2014creating a temporary brightness flash!",
      tip: "Scrub the Time Window to center the main brightening curve, narrow the Zoom Span, and boost Anomaly Sensitivity to catch the sharp planetary spike!",
      highlightTerms: ["microlensing", "einstein_ring", "rogue_world"],
      actionLabel: "Monitor Gravity Lens"
    },
    false_positive: {
      id: "concept_fp",
      title: "Watch Out for False Positives!",
      badge: "DATA VERIFICATION",
      body: "Not every brightness dip is a planet! Rotating magnetic starspots create rolling waves, and Eclipsing Binary stars make sharp V-shaped dips with alternating depths.",
      tip: 'If the folded curve shows rolling waves or sharp V-shaped eclipses instead of a flat-bottomed U-shaped dip, press "Flag False Positive" to earn your grant!',
      highlightTerms: ["false_positive", "transit"],
      actionLabel: "Inspect Carefully"
    },
    cross_validation: {
      id: "concept_cv",
      title: "Real-World Cross-Validation!",
      badge: "DUAL-INSTRUMENT WORKFLOW",
      body: "Professional astronomers rarely rely on just one clue. Transit Photometry tells us a planet\u2019s size (radius), while Radial Velocity reveals its mass!",
      tip: "For Ignis-519, lock the signal in Transit Photometry AND confirm it in Radial Velocity to publish the discovery!",
      highlightTerms: ["cross_validation", "hot_jupiter"],
      actionLabel: "Begin Cross-Check"
    }
  };

  // src/simulation.ts
  function hashNoise(seed) {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
    return (x - Math.floor(x)) * 2 - 1;
  }
  function isInstrumentRelevant(target, inst) {
    return target.primaryInstrument === inst || target.secondaryInstrument === inst;
  }
  function computeTransitFlux(target, phase) {
    if (!isInstrumentRelevant(target, "transit")) {
      return 1;
    }
    const depth = target.transitDepthPct / 100;
    const dist = Math.abs(phase - 0.5);
    if (target.isFalsePositive && target.falsePositiveKind === "starspot") {
      return 1 - depth * 0.55 * (0.5 + 0.5 * Math.cos((phase - 0.5) * Math.PI * 2));
    }
    if (target.isFalsePositive && target.falsePositiveKind === "eclipsing_binary") {
      const primaryV = dist < 0.085 ? depth * (1 - dist / 0.085) : 0;
      const secDist = Math.min(phase, 1 - phase);
      const secondaryV = secDist < 0.07 ? depth * 0.42 * (1 - secDist / 0.07) : 0;
      return 1 - primaryV - secondaryV;
    }
    const halfWidth = 0.088;
    const flatHalf = 0.056;
    if (dist <= flatHalf) {
      return 1 - depth;
    }
    if (dist < halfWidth) {
      const t = (dist - flatHalf) / (halfWidth - flatHalf);
      const smooth = 0.5 * (1 + Math.cos(t * Math.PI));
      return 1 - depth * smooth;
    }
    return 1;
  }
  function computeRadialVelocity(periodDays, amplitudeMs, phaseDeg, tDays) {
    if (periodDays <= 0 || amplitudeMs <= 0) return 0;
    const rad = 2 * Math.PI * tDays / periodDays + phaseDeg * Math.PI / 180;
    return amplitudeMs * Math.sin(rad);
  }
  function computeMicrolensingMag(target, day) {
    if (!isInstrumentRelevant(target, "microlensing")) {
      return { totalMag: 1, baseMag: 1, anomalyMag: 0 };
    }
    const t0 = target.lensPeakDay;
    const tE = Math.max(2, target.lensTimescaleDays);
    const u0 = target.isRogueLens ? 0.28 : 0.35;
    const tau = (day - t0) / tE;
    const u = Math.sqrt(u0 * u0 + tau * tau);
    const baseMag = (u * u + 2) / (u * Math.sqrt(u * u + 4));
    if (target.isRogueLens) {
      return { totalMag: baseMag, baseMag: 1, anomalyMag: baseMag - 1 };
    }
    const dt = day - target.lensAnomalyDay;
    const sigma = 1.45;
    const anomalyMag = target.lensAnomalyStrength * 1.45 * Math.exp(-(dt * dt) / (2 * sigma * sigma));
    return {
      totalMag: baseMag + anomalyMag,
      baseMag,
      anomalyMag
    };
  }
  function evaluateInstrument(target, inst, transit, radial, imaging, micro, upgrades) {
    const relevant = isInstrumentRelevant(target, inst);
    const hasDenoise = upgrades.includes("denoise_boost");
    const hasSpectro = upgrades.includes("spectro_lock");
    const hasAO = upgrades.includes("adaptive_optics");
    if (!relevant) {
      return {
        matchPct: 12,
        locked: false,
        statusText: "NO SIGNAL DETECTED",
        hintText: `This instrument cannot detect ${target.starName}'s hidden world. Try switching to another console!`,
        isWrongInstrument: true,
        planetVisibility: 0,
        measuredValueLabel: "Flat baseline"
      };
    }
    if (inst === "transit") {
      const periodErr = Math.abs(transit.periodFold - target.orbitalPeriodDays);
      const periodTolerance = hasDenoise ? 0.42 : 0.3;
      const periodScore = Math.max(0, 1 - periodErr / 2.2);
      const denoiseScore = Math.min(1, (transit.denoise + (hasDenoise ? 22 : 0)) / 78);
      const rawMatch = (periodScore * 0.72 + denoiseScore * 0.28) * 100;
      const matchPct2 = Math.round(Math.min(100, Math.max(0, rawMatch)));
      const locked2 = periodErr <= periodTolerance && transit.denoise >= (hasDenoise ? 35 : 52);
      let hint2 = "Raise Noise Filter to calm static, then tune Period Fold until dips align at center.";
      if (transit.denoise < (hasDenoise ? 35 : 52)) {
        hint2 = "Increase Noise Filter to clear telescope photon static.";
      } else if (periodErr > periodTolerance) {
        hint2 = transit.periodFold < target.orbitalPeriodDays ? "Folded dips are misaligned\u2014try a slightly LONGER orbital period." : "Folded dips are misaligned\u2014try a slightly SHORTER orbital period.";
      } else if (target.isFalsePositive) {
        hint2 = target.falsePositiveKind === "starspot" ? "Notice the rolling sine wave (not a flat U-dip)! Flag this as a False Positive." : "Notice the sharp V-shaped primary & secondary eclipses! Flag this as a False Positive.";
      } else {
        hint2 = "Crisp flat-bottomed U-dip locked! Confirm your exoplanet discovery.";
      }
      return {
        matchPct: locked2 ? Math.max(matchPct2, 92) : Math.min(matchPct2, 84),
        locked: locked2,
        statusText: locked2 ? target.isFalsePositive ? "ANOMALY RESOLVED \u2014 INSPECT SHAPE" : "TRANSIT SIGNAL LOCKED" : "TUNING PHOTOMETER...",
        hintText: hint2,
        isWrongInstrument: false,
        planetVisibility: 0,
        measuredValueLabel: `Dip: ${target.transitDepthPct.toFixed(2)}% | P \u2248 ${transit.periodFold.toFixed(1)}d`
      };
    }
    if (inst === "radial") {
      const pTol = hasSpectro ? 0.5 : 0.36;
      const aTol = hasSpectro ? 28 : 20;
      const phTol = hasSpectro ? 34 : 24;
      const pErr = Math.abs(radial.periodMatch - target.orbitalPeriodDays);
      const aErr = Math.abs(radial.amplitudeMatch - target.rvAmplitudeMs);
      let phDiff = Math.abs(radial.phaseShift - target.rvPhaseDeg) % 360;
      if (phDiff > 180) phDiff = 360 - phDiff;
      const pScore = Math.max(0, 1 - pErr / 3);
      const aScore = Math.max(0, 1 - aErr / 110);
      const phScore = Math.max(0, 1 - phDiff / 120);
      const matchPct2 = Math.round((pScore * 0.42 + aScore * 0.32 + phScore * 0.26) * 100);
      const locked2 = pErr <= pTol && aErr <= aTol && phDiff <= phTol;
      let hint2 = "Match the amber dashed curve to the cyan starlight wobble dots.";
      if (pErr > pTol) {
        hint2 = radial.periodMatch < target.orbitalPeriodDays ? "Your wave cycles too fast\u2014increase Period (days)." : "Your wave cycles too slow\u2014decrease Period (days).";
      } else if (aErr > aTol) {
        hint2 = radial.amplitudeMatch < target.rvAmplitudeMs ? "Wobble peaks are taller\u2014increase Wobble Speed (m/s)." : "Wobble peaks are shorter\u2014decrease Wobble Speed (m/s).";
      } else if (phDiff > phTol) {
        hint2 = "Period & height look great! Slide Phase Shift to align the peaks left/right.";
      } else {
        hint2 = "Doppler wobble locked! Confirm the planet\u2019s gravitational signature.";
      }
      return {
        matchPct: locked2 ? Math.max(matchPct2, 93) : Math.min(matchPct2, 84),
        locked: locked2,
        statusText: locked2 ? "DOPPLER WOBBLE LOCKED" : "ALIGNING SPECTRAL MODEL...",
        hintText: hint2,
        isWrongInstrument: false,
        planetVisibility: 0,
        measuredValueLabel: `K \u2248 ${Math.round(radial.amplitudeMatch)} m/s | P \u2248 ${radial.periodMatch.toFixed(1)}d`
      };
    }
    if (inst === "imaging") {
      const centerDist = Math.hypot(imaging.maskX, imaging.maskY);
      const alignScore = Math.max(0, 1 - centerDist / 0.22);
      const radErr = Math.abs(imaging.maskRadius - target.imagingOptimalMask);
      const radScore = Math.max(0, 1 - radErr / 0.16);
      const expNorm = imaging.exposure / 100;
      const expErr = Math.abs(expNorm - target.imagingOptimalExposure);
      const expScore = Math.max(0, 1 - expErr / 0.45);
      const aoBonus = hasAO ? 0.16 : 0;
      const planetVisibility = Math.min(
        1,
        Math.max(0, alignScore * 0.55 + radScore * 0.25 + expScore * 0.2 + aoBonus - (centerDist > 0.14 ? 0.35 : 0))
      );
      const readyToClick = planetVisibility >= 0.76;
      const locked2 = readyToClick && imaging.planetClicked;
      const matchPct2 = locked2 ? 98 : Math.round(Math.min(84, planetVisibility * 84));
      let hint2 = "Drag the dark Coronagraph Mask directly onto the bright star center!";
      if (centerDist > 0.08) {
        hint2 = "Center the circular Coronagraph Mask right over the host star to kill its glare.";
      } else if (radErr > 0.07) {
        hint2 = imaging.maskRadius < target.imagingOptimalMask ? "Starlight is still leaking\u2014slightly enlarge Mask Radius." : "Mask is too huge and may hide the planet\u2014reduce Mask Radius.";
      } else if (expNorm < target.imagingOptimalExposure - 0.14) {
        hint2 = "Glare suppressed! Raise Infrared Exposure to bring out the faint glowing planet.";
      } else if (!imaging.planetClicked) {
        hint2 = "Planet spotted in the field! Tap or click directly on the glowing exoplanet to lock!";
      } else {
        hint2 = "Direct optical lock acquired! Confirm your photographed exoplanet.";
      }
      return {
        matchPct: matchPct2,
        locked: locked2,
        statusText: locked2 ? "DIRECT IMAGING LOCKED" : readyToClick ? "FAINT PLANET VISIBLE \u2014 TAP TO LOCK" : "ADJUSTING CORONAGRAPH...",
        hintText: hint2,
        isWrongInstrument: false,
        planetVisibility,
        measuredValueLabel: `Glare Cut: ${Math.round(alignScore * 99.9)}% | Exp: ${Math.round(imaging.exposure)}%`
      };
    }
    const targetFocusDay = target.isRogueLens ? target.lensPeakDay : target.lensAnomalyDay;
    const timeErr = Math.abs(micro.timeWindow - targetFocusDay);
    const timeScore = Math.max(0, 1 - timeErr / 24);
    const optimalZoom = target.isRogueLens ? 18 : 26;
    const zoomErr = Math.abs(micro.zoomSpan - optimalZoom);
    const zoomScore = Math.max(0, 1 - zoomErr / 28);
    const sensScore = Math.min(1, (micro.sensitivity + (hasDenoise ? 18 : 0)) / 75);
    const matchPct = Math.round((timeScore * 0.5 + zoomScore * 0.25 + sensScore * 0.25) * 100);
    const locked = timeErr <= (hasDenoise ? 5.5 : 4.2) && micro.zoomSpan <= optimalZoom + 12 && micro.sensitivity >= (hasDenoise ? 45 : 60);
    let hint = "Scrub Time Window to center the brightening flash, then zoom in on the sharp spike.";
    if (timeErr > 5) {
      hint = micro.timeWindow < targetFocusDay ? "Scrub Time Window LATER (to the right) to center the gravity-lens peak." : "Scrub Time Window EARLIER (to the left) to center the gravity-lens peak.";
    } else if (micro.zoomSpan > optimalZoom + 12) {
      hint = "Narrow the Time Zoom slider to inspect the brief planetary caustic spike clearly.";
    } else if (micro.sensitivity < (hasDenoise ? 45 : 60)) {
      hint = "Increase Anomaly Detector Sensitivity to lock onto the sharp magnification spike.";
    } else {
      hint = target.isRogueLens ? "Isolated rogue-world microlensing flash locked! Confirm your discovery." : "Planetary caustic anomaly locked! Confirm this distant lensed exoplanet.";
    }
    return {
      matchPct: locked ? Math.max(matchPct, 94) : Math.min(matchPct, 84),
      locked,
      statusText: locked ? "MICROLENSING SPIKE LOCKED" : "SCANNING GRAVITY CURVE...",
      hintText: hint,
      isWrongInstrument: false,
      planetVisibility: 0,
      measuredValueLabel: `Day ${micro.timeWindow.toFixed(0)} \xB1 ${(micro.zoomSpan / 2).toFixed(0)}d`
    };
  }

  // src/renderer.ts
  var ObservatoryRenderer = class {
    bgCanvas;
    bgCtx;
    mainCanvas;
    mainCtx;
    bgImage = null;
    planetImages = {};
    stars = [];
    // Cached screen-space positions for pointer hit-testing
    starNodePositions = [];
    imagingFieldRect = { cx: 0, cy: 0, radius: 100 };
    imagingPlanetScreenPos = { x: 0, y: 0, r: 16, visible: false };
    constructor(bgCanvas, mainCanvas) {
      this.bgCanvas = bgCanvas;
      this.bgCtx = bgCanvas.getContext("2d");
      this.mainCanvas = mainCanvas;
      this.mainCtx = mainCanvas.getContext("2d");
      for (let i = 0; i < 110; i++) {
        this.stars.push({
          x: Math.sin(i * 91.7) * 0.5 + 0.5,
          y: Math.cos(i * 47.3) * 0.5 + 0.5,
          r: 0.7 + i % 4 * 0.45,
          speed: 0.4 + i % 5 * 0.25,
          phase: i * 1.3
        });
      }
      this.loadAssets();
    }
    loadAssets() {
      const loadImg = (src, onLoad) => {
        const img = new Image();
        img.onload = () => onLoad(img);
        img.src = src;
      };
      loadImg("assets/backgrounds/observatory_space.png", (img) => {
        this.bgImage = img;
      });
      loadImg("assets/sprites/planet_hot_jupiter.png", (img) => {
        this.planetImages.hot_jupiter = img;
      });
      loadImg("assets/sprites/planet_rocky_earth.png", (img) => {
        this.planetImages.rocky_earth = img;
      });
      loadImg("assets/sprites/planet_wide_giant.png", (img) => {
        this.planetImages.wide_giant = img;
      });
      loadImg("assets/sprites/planet_rogue_world.png", (img) => {
        this.planetImages.rogue_world = img;
      });
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const bw = Math.max(1, window.innerWidth);
      const bh = Math.max(1, window.innerHeight);
      if (this.bgCanvas.width !== Math.round(bw * dpr) || this.bgCanvas.height !== Math.round(bh * dpr)) {
        this.bgCanvas.width = Math.round(bw * dpr);
        this.bgCanvas.height = Math.round(bh * dpr);
      }
      const rect = this.mainCanvas.getBoundingClientRect();
      const mw = Math.max(1, Math.round(rect.width));
      const mh = Math.max(1, Math.round(rect.height));
      if (this.mainCanvas.width !== Math.round(mw * dpr) || this.mainCanvas.height !== Math.round(mh * dpr)) {
        this.mainCanvas.width = Math.round(mw * dpr);
        this.mainCanvas.height = Math.round(mh * dpr);
      }
    }
    renderBackground(time) {
      const ctx = this.bgCtx;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = this.bgCanvas.width / dpr;
      const h = this.bgCanvas.height / dpr;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = "#060c1a";
      ctx.fillRect(0, 0, w, h);
      if (this.bgImage) {
        const iw = this.bgImage.width;
        const ih = this.bgImage.height;
        const scale = Math.max((w + 30) / iw, (h + 30) / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        const ox = (w - dw) * 0.5 + Math.sin(time * 0.08) * 10;
        const oy = (h - dh) * 0.5 + Math.cos(time * 0.06) * 8;
        ctx.globalAlpha = 0.72;
        ctx.drawImage(this.bgImage, ox, oy, dw, dh);
        ctx.globalAlpha = 1;
      }
      for (const s of this.stars) {
        const sx = ((s.x * w + time * s.speed * 2.2) % w + w) % w;
        const sy = s.y * h;
        const alpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(time * 1.8 + s.phase));
        ctx.fillStyle = `rgba(210, 238, 255, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    renderMain(state) {
      const ctx = this.mainCtx;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = this.mainCanvas.width / dpr;
      const h = this.mainCanvas.height / dpr;
      if (w < 10 || h < 10) return;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      grad.addColorStop(0, "rgba(13, 25, 48, 0.86)");
      grad.addColorStop(1, "rgba(5, 11, 24, 0.94)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      if (state.viewMode === "starmap") {
        this.renderStarMap(ctx, w, h, state);
      } else if (state.instrument === "transit") {
        this.renderTransit(ctx, w, h, state);
      } else if (state.instrument === "radial") {
        this.renderRadial(ctx, w, h, state);
      } else if (state.instrument === "imaging") {
        this.renderImaging(ctx, w, h, state);
      } else {
        this.renderMicrolensing(ctx, w, h, state);
      }
      ctx.restore();
    }
    drawOscilloscopeGrid(ctx, x, y, w, h, cols = 8, rows = 4) {
      ctx.save();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.13)";
      ctx.lineWidth = 1;
      for (let i = 0; i <= cols; i++) {
        const gx = x + w * i / cols;
        ctx.beginPath();
        ctx.moveTo(gx, y);
        ctx.lineTo(gx, y + h);
        ctx.stroke();
      }
      for (let j = 0; j <= rows; j++) {
        const gy = y + h * j / rows;
        ctx.beginPath();
        ctx.moveTo(x, gy);
        ctx.lineTo(x + w, gy);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
      ctx.strokeRect(x, y, w, h);
      ctx.restore();
    }
    renderStarMap(ctx, w, h, state) {
      const s2Unlocked = state.unlockedUpgrades.includes("sector_2");
      const s3Unlocked = state.unlockedUpgrades.includes("sector_3");
      const zones = [
        { sector: 1, x0: 0.04, x1: 0.44, label: "SECTOR 1: CYGNUS NEAR-FIELD", unlocked: true, color: "#38bdf8" },
        { sector: 2, x0: 0.45, x1: 0.69, label: "SECTOR 2: VELA SURVEY", unlocked: s2Unlocked, color: "#34d399" },
        { sector: 3, x0: 0.7, x1: 0.96, label: "SECTOR 3: GALACTIC BULGE", unlocked: s3Unlocked, color: "#c084fc" }
      ];
      for (const z of zones) {
        const zx = z.x0 * w;
        const zw = (z.x1 - z.x0) * w;
        ctx.save();
        ctx.fillStyle = z.unlocked ? "rgba(15, 30, 58, 0.34)" : "rgba(15, 20, 34, 0.65)";
        ctx.strokeStyle = z.unlocked ? `${z.color}44` : "rgba(148, 163, 184, 0.22)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(zx, 14, zw, h - 28, 10);
        ctx.fill();
        ctx.stroke();
        ctx.font = `700 ${w < 540 ? 10 : 12}px "Chakra Petch", sans-serif`;
        ctx.fillStyle = z.unlocked ? z.color : "#94a3b8";
        ctx.textAlign = "center";
        ctx.fillText(z.unlocked ? z.label : `\u{1F512} ${z.label}`, zx + zw * 0.5, 34);
        ctx.restore();
      }
      ctx.save();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.16)";
      ctx.setLineDash([4, 6]);
      for (const sector of [1, 2, 3]) {
        const nodes = STAR_TARGETS.filter((t) => t.sector === sector);
        ctx.beginPath();
        nodes.forEach((n, idx) => {
          const nx = n.mapX * w;
          const ny = n.mapY * h;
          if (idx === 0) ctx.moveTo(nx, ny);
          else ctx.lineTo(nx, ny);
        });
        ctx.stroke();
      }
      ctx.restore();
      this.starNodePositions = [];
      for (const t of STAR_TARGETS) {
        const unlocked = t.sector === 1 || t.sector === 2 && s2Unlocked || t.sector === 3 && s3Unlocked;
        const prog = state.progress[t.id];
        const done = Boolean(prog?.fullyLogged || prog?.flaggedFalsePositive);
        const isSelected = state.target.id === t.id;
        const isHovered = state.hoveredTargetId === t.id;
        const nx = t.mapX * w;
        const ny = t.mapY * h;
        const baseR = w < 540 ? 14 : 18;
        this.starNodePositions.push({ id: t.id, x: nx, y: ny, r: baseR + 10 });
        ctx.save();
        if (isSelected || isHovered) {
          ctx.strokeStyle = isSelected ? "#38bdf8" : "rgba(56, 189, 248, 0.6)";
          ctx.lineWidth = isSelected ? 2.2 : 1.4;
          ctx.beginPath();
          ctx.arc(nx, ny, baseR + 8 + Math.sin(state.time * 4) * 2, 0, Math.PI * 2);
          ctx.stroke();
        }
        const glow = ctx.createRadialGradient(nx, ny, 2, nx, ny, baseR * 1.8);
        glow.addColorStop(0, unlocked ? t.starColor : "#64748b");
        glow.addColorStop(0.45, unlocked ? `${t.starColor}66` : "rgba(100,116,139,0.25)");
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(nx, ny, baseR * 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = unlocked ? "#ffffff" : "#94a3b8";
        ctx.beginPath();
        ctx.arc(nx, ny, unlocked ? 6 : 4.5, 0, Math.PI * 2);
        ctx.fill();
        if (done) {
          ctx.fillStyle = t.isFalsePositive ? "#f59e0b" : "#10b981";
          ctx.beginPath();
          ctx.arc(nx + baseR * 0.72, ny - baseR * 0.72, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#04101d";
          ctx.font = '700 10px "Space Mono", monospace';
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(t.isFalsePositive ? "!" : "\u2713", nx + baseR * 0.72, ny - baseR * 0.72 + 0.5);
        }
        ctx.font = `700 ${w < 540 ? 11 : 12}px "Chakra Petch", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillStyle = "rgba(5, 12, 26, 0.82)";
        const labelText = unlocked ? t.code : `${t.code} \u{1F512}`;
        const tw = ctx.measureText(labelText).width + 12;
        ctx.beginPath();
        ctx.roundRect(nx - tw * 0.5, ny + baseR + 4, tw, 19, 4);
        ctx.fill();
        ctx.fillStyle = isSelected ? "#38bdf8" : unlocked ? "#e2e8f0" : "#94a3b8";
        ctx.fillText(labelText, nx, ny + baseR + 7);
        ctx.restore();
      }
    }
    renderTransit(ctx, w, h, state) {
      const padL = w < 520 ? 44 : 62;
      const padR = 18;
      const padT = 38;
      const padB = 34;
      const plotW = Math.max(80, w - padL - padR);
      const plotH = Math.max(80, h - padT - padB);
      this.drawOscilloscopeGrid(ctx, padL, padT, plotW, plotH, 8, 4);
      ctx.save();
      ctx.font = '600 11px "Space Mono", monospace';
      ctx.fillStyle = "#94a3b8";
      ctx.textAlign = "left";
      ctx.fillText("RELATIVE STAR BRIGHTNESS (FLUX)", padL, 22);
      ctx.textAlign = "right";
      ctx.fillStyle = state.evaluation.locked ? "#34d399" : "#38bdf8";
      ctx.fillText(`FOLDED PHASE  \u2022  P = ${state.transit.periodFold.toFixed(1)} DAYS`, padL + plotW, 22);
      ctx.fillStyle = "#64748b";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      const minFlux = 0.955;
      const maxFlux = 1.012;
      const yTicks = [1, 0.99, 0.98, 0.97, 0.96];
      for (const v of yTicks) {
        const py = padT + (maxFlux - v) / (maxFlux - minFlux) * plotH;
        if (py >= padT && py <= padT + plotH) {
          ctx.fillText(`${(v * 100).toFixed(0)}%`, padL - 8, py);
        }
      }
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText("-0.5", padL, padT + plotH + 8);
      ctx.fillText("MID-TRANSIT (0.0)", padL + plotW * 0.5, padT + plotH + 8);
      ctx.fillText("+0.5", padL + plotW, padT + plotH + 8);
      const hasDenoise = state.unlockedUpgrades.includes("denoise_boost");
      const effDenoise = Math.min(100, state.transit.denoise + (hasDenoise ? 22 : 0));
      const noiseAmp = 0.015 * (1 - effDenoise / 115) + 12e-4;
      const periodDiff = Math.abs(state.transit.periodFold - state.target.orbitalPeriodDays);
      const numPoints = 150;
      const samples = [];
      for (let i = 0; i < numPoints; i++) {
        const phase = i / (numPoints - 1);
        const orbitIdx = i % 3;
        const shiftedPhase = ((phase + (orbitIdx - 1) * periodDiff * 0.24) % 1 + 1) % 1;
        const baseFlux = computeTransitFlux(state.target, shiftedPhase);
        const jitter = hashNoise(i * 1.73 + Math.floor(state.time * 6) * 0.07) * noiseAmp;
        const flux = Math.max(minFlux, Math.min(maxFlux, baseFlux + jitter));
        const px = padL + phase * plotW;
        const py = padT + (maxFlux - flux) / (maxFlux - minFlux) * plotH;
        samples.push({ x: px, y: py, flux });
        ctx.fillStyle = state.evaluation.locked ? "rgba(52, 211, 153, 0.55)" : "rgba(56, 189, 248, 0.55)";
        ctx.beginPath();
        ctx.arc(px, py, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = state.evaluation.locked ? state.target.isFalsePositive ? "#f59e0b" : "#34d399" : "#38bdf8";
      ctx.lineWidth = 2.6;
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      const smoothWin = Math.max(1, Math.round(1 + effDenoise / 100 * 2.2));
      for (let i = 0; i < samples.length; i++) {
        let sumY = 0;
        let count = 0;
        for (let k = -smoothWin; k <= smoothWin; k++) {
          const idx = i + k;
          if (idx >= 0 && idx < samples.length) {
            sumY += samples[idx].y;
            count++;
          }
        }
        const avgY = sumY / count;
        if (i === 0) ctx.moveTo(samples[i].x, avgY);
        else ctx.lineTo(samples[i].x, avgY);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
      if (plotW > 260 && plotH > 150) {
        const boxW = 114;
        const boxH = 52;
        const bx = padL + plotW - boxW - 10;
        const by = padT + 10;
        ctx.fillStyle = "rgba(5, 11, 24, 0.84)";
        ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(bx, by, boxW, boxH, 6);
        ctx.fill();
        ctx.stroke();
        const scx = bx + boxW * 0.5;
        const scy = by + boxH * 0.54;
        const starR = 14;
        const sGrad = ctx.createRadialGradient(scx, scy, 2, scx, scy, starR * 1.4);
        sGrad.addColorStop(0, "#ffffff");
        sGrad.addColorStop(0.55, state.target.starColor);
        sGrad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = sGrad;
        ctx.beginPath();
        ctx.arc(scx, scy, starR * 1.4, 0, Math.PI * 2);
        ctx.fill();
        if (isInstrumentRelevant(state.target, "transit") && !state.target.isFalsePositive) {
          const orbitPhase = state.time * 0.32 % 1;
          const px = scx + Math.cos(orbitPhase * Math.PI * 2) * 40;
          const inFront = Math.sin(orbitPhase * Math.PI * 2) > 0;
          if (inFront) {
            ctx.fillStyle = "#090d16";
            ctx.strokeStyle = "#38bdf8";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(px, scy, 4.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }
        ctx.font = '600 9px "Space Mono", monospace';
        ctx.fillStyle = "#94a3b8";
        ctx.textAlign = "center";
        ctx.fillText("TRANSIT VIEW", scx, by + 4);
      }
      ctx.restore();
    }
    renderRadial(ctx, w, h, state) {
      const padL = w < 520 ? 46 : 62;
      const padR = 18;
      const specH = Math.min(46, Math.max(30, h * 0.16));
      const specY = 28;
      const plotY = specY + specH + 28;
      const plotW = Math.max(80, w - padL - padR);
      const plotH = Math.max(80, h - plotY - 34);
      ctx.save();
      ctx.font = '600 11px "Space Mono", monospace';
      ctx.fillStyle = "#94a3b8";
      ctx.textAlign = "left";
      ctx.fillText("LIVE DOPPLER SPECTRUM (BLUE-SHIFT \u2190 \u2192 RED-SHIFT)", padL, 18);
      const specGrad = ctx.createLinearGradient(padL, specY, padL + plotW, specY);
      specGrad.addColorStop(0, "#3b82f6");
      specGrad.addColorStop(0.25, "#06b6d4");
      specGrad.addColorStop(0.5, "#22c55e");
      specGrad.addColorStop(0.75, "#f59e0b");
      specGrad.addColorStop(1, "#ef4444");
      ctx.fillStyle = specGrad;
      ctx.beginPath();
      ctx.roundRect(padL, specY, plotW, specH, 6);
      ctx.fill();
      const relevant = isInstrumentRelevant(state.target, "radial");
      const liveVel = relevant ? computeRadialVelocity(
        state.target.orbitalPeriodDays,
        state.target.rvAmplitudeMs,
        state.target.rvPhaseDeg,
        state.time * 1.4
      ) : 0;
      const shiftPx = liveVel / 220 * (plotW * 0.055);
      const restLines = [0.16, 0.34, 0.52, 0.71, 0.86];
      for (const frac of restLines) {
        const rx = padL + frac * plotW;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 2]);
        ctx.beginPath();
        ctx.moveTo(rx, specY);
        ctx.lineTo(rx, specY + specH);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(4, 9, 20, 0.92)";
        ctx.fillRect(rx + shiftPx - 2.5, specY + 1, 5, specH - 2);
      }
      ctx.strokeStyle = "rgba(245, 158, 11, 0.55)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(padL, specY, plotW, specH, 6);
      ctx.stroke();
      ctx.font = '700 11px "Space Mono", monospace';
      ctx.textAlign = "right";
      ctx.fillStyle = liveVel >= 0 ? "#fca5a5" : "#7dd3fc";
      ctx.fillText(
        liveVel >= 0 ? `RED-SHIFT +${Math.round(liveVel)} m/s` : `BLUE-SHIFT ${Math.round(liveVel)} m/s`,
        padL + plotW,
        18
      );
      this.drawOscilloscopeGrid(ctx, padL, plotY, plotW, plotH, 8, 4);
      const maxV = 260;
      const midY = plotY + plotH * 0.5;
      ctx.strokeStyle = "rgba(148, 163, 184, 0.4)";
      ctx.beginPath();
      ctx.moveTo(padL, midY);
      ctx.lineTo(padL + plotW, midY);
      ctx.stroke();
      ctx.font = '600 10px "Space Mono", monospace';
      ctx.fillStyle = "#64748b";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText("+250", padL - 6, plotY + 6);
      ctx.fillText("0 m/s", padL - 6, midY);
      ctx.fillText("-250", padL - 6, plotY + plotH - 6);
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText("OBSERVATION TIME (0 \u2192 16 DAYS)", padL + plotW * 0.5, plotY + plotH + 8);
      const spanDays = 16;
      const hasSpectro = state.unlockedUpgrades.includes("spectro_lock");
      const noiseMs = hasSpectro ? 7 : 15;
      for (let i = 0; i < 48; i++) {
        const tDay = i / 47 * spanDays;
        const trueV = relevant ? computeRadialVelocity(
          state.target.orbitalPeriodDays,
          state.target.rvAmplitudeMs,
          state.target.rvPhaseDeg,
          tDay
        ) : 0;
        const noisyV = trueV + hashNoise(i * 3.17) * noiseMs;
        const px = padL + tDay / spanDays * plotW;
        const py = midY - noisyV / maxV * (plotH * 0.46);
        ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px, py - 6);
        ctx.lineTo(px, py + 6);
        ctx.stroke();
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(px, py, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = state.evaluation.locked ? "#34d399" : "#f59e0b";
      ctx.lineWidth = 2.8;
      ctx.setLineDash(state.evaluation.locked ? [] : [7, 5]);
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      for (let i = 0; i <= 140; i++) {
        const tDay = i / 140 * spanDays;
        const modelV = computeRadialVelocity(
          state.radial.periodMatch,
          state.radial.amplitudeMatch,
          state.radial.phaseShift,
          tDay
        );
        const px = padL + tDay / spanDays * plotW;
        const py = midY - modelV / maxV * (plotH * 0.46);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.shadowBlur = 0;
      ctx.restore();
    }
    renderImaging(ctx, w, h, state) {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const fieldR = Math.min(w, h) * 0.42;
      this.imagingFieldRect = { cx, cy, radius: fieldR };
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, fieldR, 0, Math.PI * 2);
      ctx.fillStyle = "#030712";
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = "rgba(52, 211, 153, 0.14)";
      ctx.lineWidth = 1;
      for (const frac of [0.33, 0.66, 1]) {
        ctx.beginPath();
        ctx.arc(cx, cy, fieldR * frac, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx - fieldR, cy);
      ctx.lineTo(cx + fieldR, cy);
      ctx.moveTo(cx, cy - fieldR);
      ctx.lineTo(cx, cy + fieldR);
      ctx.stroke();
      const maskPxX = cx + state.imaging.maskX * fieldR * 2;
      const maskPxY = cy + state.imaging.maskY * fieldR * 2;
      const maskPxR = state.imaging.maskRadius * fieldR;
      const distToStar = Math.hypot(state.imaging.maskX, state.imaging.maskY);
      const hasAO = state.unlockedUpgrades.includes("adaptive_optics");
      const glareLeak = Math.min(1, distToStar / 0.14 + Math.max(0, 0.18 - state.imaging.maskRadius) * 4);
      const expBoost = 0.5 + state.imaging.exposure / 100 * 1.1;
      const glareAlpha = Math.min(1, (0.28 + glareLeak * 0.85) * expBoost);
      const glareR = fieldR * (0.45 + glareLeak * 0.65);
      const starGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, glareR);
      starGrad.addColorStop(0, `rgba(255, 255, 255, ${glareAlpha.toFixed(2)})`);
      starGrad.addColorStop(0.25, `rgba(186, 230, 253, ${(glareAlpha * 0.72).toFixed(2)})`);
      starGrad.addColorStop(0.6, `rgba(56, 189, 248, ${(glareAlpha * 0.22).toFixed(2)})`);
      starGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = starGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, glareR, 0, Math.PI * 2);
      ctx.fill();
      if (glareLeak > 0.12) {
        ctx.strokeStyle = `rgba(224, 242, 254, ${(glareLeak * 0.55).toFixed(2)})`;
        ctx.lineWidth = 2;
        const spikeLen = fieldR * (0.45 + glareLeak * 0.5);
        for (const ang of [0, Math.PI * 0.5, Math.PI * 0.25, Math.PI * 0.75]) {
          ctx.beginPath();
          ctx.moveTo(cx - Math.cos(ang) * spikeLen, cy - Math.sin(ang) * spikeLen);
          ctx.lineTo(cx + Math.cos(ang) * spikeLen, cy + Math.sin(ang) * spikeLen);
          ctx.stroke();
        }
      }
      const speckleCount = hasAO ? 14 : 38;
      for (let i = 0; i < speckleCount; i++) {
        const a = hashNoise(i * 5.3 + Math.floor(state.time * 4) * 0.03) * Math.PI;
        const r = (0.15 + Math.abs(hashNoise(i * 9.1)) * 0.62) * fieldR;
        const sx = cx + Math.cos(a) * r;
        const sy = cy + Math.sin(a) * r;
        ctx.fillStyle = `rgba(148, 197, 255, ${(0.06 + glareLeak * 0.16).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      const relevant = isInstrumentRelevant(state.target, "imaging");
      const vis = state.evaluation.planetVisibility;
      if (relevant && vis > 0.22) {
        const pAngle = state.target.imagingAngleRad + Math.sin(state.time * 0.25) * 0.03;
        const pDist = state.target.imagingDistNorm * fieldR;
        const px = cx + Math.cos(pAngle) * pDist;
        const py = cy + Math.sin(pAngle) * pDist;
        const pr = Math.max(13, fieldR * 0.11);
        this.imagingPlanetScreenPos = { x: px, y: py, r: pr + 12, visible: vis >= 0.72 };
        ctx.save();
        ctx.globalAlpha = Math.min(1, (vis - 0.18) / 0.75);
        const pHalo = ctx.createRadialGradient(px, py, 2, px, py, pr * 2.1);
        pHalo.addColorStop(0, "rgba(52, 211, 153, 0.85)");
        pHalo.addColorStop(0.45, "rgba(56, 189, 248, 0.35)");
        pHalo.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = pHalo;
        ctx.beginPath();
        ctx.arc(px, py, pr * 2.1, 0, Math.PI * 2);
        ctx.fill();
        const sprite = this.planetImages[state.target.archetype] || this.planetImages.wide_giant;
        if (sprite) {
          ctx.drawImage(sprite, px - pr, py - pr, pr * 2, pr * 2);
        } else {
          ctx.fillStyle = "#34d399";
          ctx.beginPath();
          ctx.arc(px, py, pr * 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
        if (vis >= 0.72) {
          ctx.strokeStyle = state.imaging.planetClicked ? "#34d399" : "#fbbf24";
          ctx.lineWidth = 2;
          ctx.setLineDash(state.imaging.planetClicked ? [] : [5, 4]);
          ctx.beginPath();
          ctx.arc(px, py, pr + 6 + Math.sin(state.time * 5) * 2, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.font = '700 10px "Space Mono", monospace';
          ctx.fillStyle = state.imaging.planetClicked ? "#34d399" : "#fbbf24";
          ctx.textAlign = "center";
          ctx.fillText(state.imaging.planetClicked ? "LOCKED" : "TAP PLANET", px, py + pr + 19);
        }
        ctx.restore();
      } else {
        this.imagingPlanetScreenPos.visible = false;
      }
      ctx.fillStyle = "#070d1c";
      ctx.strokeStyle = distToStar <= 0.08 ? "#34d399" : "#38bdf8";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(maskPxX, maskPxY, maskPxR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(maskPxX - 10, maskPxY);
      ctx.lineTo(maskPxX + 10, maskPxY);
      ctx.moveTo(maskPxX, maskPxY - 10);
      ctx.lineTo(maskPxX, maskPxY + 10);
      ctx.stroke();
      ctx.font = '700 10px "Space Mono", monospace';
      ctx.fillStyle = "#94a3b8";
      ctx.textAlign = "center";
      ctx.fillText("DRAG MASK", maskPxX, maskPxY + maskPxR - 10);
      ctx.restore();
      ctx.strokeStyle = state.evaluation.locked ? "#34d399" : "rgba(52, 211, 153, 0.5)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, fieldR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = '600 11px "Space Mono", monospace';
      ctx.fillStyle = "#34d399";
      ctx.textAlign = "left";
      ctx.fillText("INFRARED CORONAGRAPH FIELD", 18, 22);
      ctx.restore();
    }
    renderMicrolensing(ctx, w, h, state) {
      const padL = w < 520 ? 44 : 62;
      const padR = 18;
      const padT = 38;
      const padB = 34;
      const plotW = Math.max(80, w - padL - padR);
      const plotH = Math.max(80, h - padT - padB);
      this.drawOscilloscopeGrid(ctx, padL, padT, plotW, plotH, 8, 4);
      const startDay = state.micro.timeWindow - state.micro.zoomSpan * 0.5;
      const endDay = state.micro.timeWindow + state.micro.zoomSpan * 0.5;
      const minMag = 0.8;
      const maxMag = 4.5;
      ctx.save();
      ctx.font = '600 11px "Space Mono", monospace';
      ctx.fillStyle = "#c084fc";
      ctx.textAlign = "left";
      ctx.fillText("GRAVITATIONAL MAGNIFICATION (\xD7 BRIGHTNESS)", padL, 22);
      ctx.textAlign = "right";
      ctx.fillStyle = "#94a3b8";
      ctx.fillText(`WINDOW: DAY ${Math.round(startDay)} \u2013 ${Math.round(endDay)}`, padL + plotW, 22);
      ctx.fillStyle = "#64748b";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (const m of [1, 2, 3, 4]) {
        const py = padT + (maxMag - m) / (maxMag - minMag) * plotH;
        ctx.fillText(`${m}.0\xD7`, padL - 8, py);
      }
      ctx.textBaseline = "top";
      ctx.textAlign = "left";
      ctx.fillText(`Day ${Math.round(startDay)}`, padL, padT + plotH + 8);
      ctx.textAlign = "center";
      ctx.fillText(`Day ${Math.round(state.micro.timeWindow)}`, padL + plotW * 0.5, padT + plotH + 8);
      ctx.textAlign = "right";
      ctx.fillText(`Day ${Math.round(endDay)}`, padL + plotW, padT + plotH + 8);
      const hasDenoise = state.unlockedUpgrades.includes("denoise_boost");
      const noiseScale = (hasDenoise ? 0.08 : 0.15) * (1.2 - state.micro.sensitivity / 140);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      for (let i = 0; i <= 140; i++) {
        const d = startDay + i / 140 * (endDay - startDay);
        const { baseMag } = computeMicrolensingMag(state.target, d);
        const px = padL + i / 140 * plotW;
        const py = padT + (maxMag - Math.min(maxMag, baseMag)) / (maxMag - minMag) * plotH;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = state.evaluation.locked ? "#34d399" : "#c084fc";
      ctx.lineWidth = 2.8;
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      let peakX = padL + plotW * 0.5;
      let peakY = padT + plotH * 0.5;
      let maxAnom = 0;
      for (let i = 0; i <= 160; i++) {
        const d = startDay + i / 160 * (endDay - startDay);
        const { totalMag, anomalyMag } = computeMicrolensingMag(state.target, d);
        const noisy = totalMag + hashNoise(i * 2.41 + Math.floor(state.time * 5) * 0.05) * noiseScale;
        const clamped = Math.max(minMag, Math.min(maxMag, noisy));
        const px = padL + i / 160 * plotW;
        const py = padT + (maxMag - clamped) / (maxMag - minMag) * plotH;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
        if (anomalyMag > maxAnom) {
          maxAnom = anomalyMag;
          peakX = px;
          peakY = py;
        }
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
      if (maxAnom > 0.25 && state.micro.sensitivity >= 45) {
        ctx.strokeStyle = state.evaluation.locked ? "#34d399" : "#fbbf24";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(peakX, peakY, 10 + Math.sin(state.time * 6) * 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.font = '700 10px "Space Mono", monospace';
        ctx.fillStyle = state.evaluation.locked ? "#34d399" : "#fbbf24";
        ctx.textAlign = "center";
        ctx.fillText(
          state.target.isRogueLens ? "ROGUE FLASH" : "PLANET SPIKE",
          Math.min(padL + plotW - 44, Math.max(padL + 44, peakX)),
          Math.max(padT + 14, peakY - 16)
        );
      }
      if (plotW > 260 && plotH > 150) {
        const rBox = 64;
        const bx = padL + 10;
        const by = padT + 10;
        ctx.fillStyle = "rgba(5, 11, 24, 0.85)";
        ctx.strokeStyle = "rgba(192, 132, 252, 0.4)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(bx, by, rBox, rBox, 8);
        ctx.fill();
        ctx.stroke();
        const ecx = bx + rBox * 0.5;
        const ecy = by + rBox * 0.54;
        const pulse = 0.5 + 0.5 * Math.sin(state.time * 2.2);
        ctx.strokeStyle = `rgba(192, 132, 252, ${(0.45 + pulse * 0.5).toFixed(2)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(ecx, ecy, 15 + pulse * 2.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#090d16";
        ctx.beginPath();
        ctx.arc(ecx, ecy, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '600 8px "Space Mono", monospace';
        ctx.fillStyle = "#c084fc";
        ctx.textAlign = "center";
        ctx.fillText("EINSTEIN RING", ecx, by + 3);
      }
      ctx.restore();
    }
  };

  // src/main.ts
  var SAVE_KEY = "starlight_lab_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    grants: 0,
    score: 0,
    unlockedUpgrades: [],
    progress: {},
    seenConcepts: [],
    tutorialCompleted: false
  };
  function archetypeSpritePath(arch) {
    switch (arch) {
      case "hot_jupiter":
        return "assets/sprites/planet_hot_jupiter.png";
      case "rocky_earth":
        return "assets/sprites/planet_rocky_earth.png";
      case "wide_giant":
        return "assets/sprites/planet_wide_giant.png";
      case "rogue_world":
        return "assets/sprites/planet_rogue_world.png";
      default:
        return "assets/sprites/mentor_aria.png";
    }
  }
  var StarlightLabApp = class {
    renderer;
    save = structuredClone(DEFAULT_SAVE);
    screen = "title";
    viewMode = "console";
    instrument = "transit";
    targetId = STAR_TARGETS[0].id;
    hoveredTargetId = null;
    transit = { denoise: 18, periodFold: 5.4 };
    radial = { periodMatch: 4, amplitudeMatch: 140, phaseShift: 40 };
    imaging = {
      maskX: 0.26,
      maskY: -0.22,
      maskRadius: 0.16,
      exposure: 40,
      planetClicked: false
    };
    micro = { timeWindow: 30, zoomSpan: 52, sensitivity: 30 };
    lastEvaluation;
    wasLocked = false;
    tutorialStep = 0;
    // 0 = not active, 1..3 = steps
    simTime = 0;
    paused = false;
    lastRafMs = 0;
    draggingMask = false;
    // DOM refs
    titleOverlay = document.getElementById("title-overlay");
    appShell = document.getElementById("app-shell");
    tutorialBanner = document.getElementById("tutorial-banner");
    tutBadge = document.getElementById("tut-badge");
    tutHeading = document.getElementById("tut-heading");
    tutBody = document.getElementById("tut-body");
    tutSkip = document.getElementById("tut-skip");
    tutNext = document.getElementById("tut-next");
    mainCanvas = document.getElementById("main-canvas");
    bgCanvas = document.getElementById("bg-canvas");
    hudLogged = document.getElementById("hud-logged");
    hudGrants = document.getElementById("hud-grants");
    hudScore = document.getElementById("hud-score");
    btnViewConsole = document.getElementById("btn-view-console");
    btnViewMap = document.getElementById("btn-view-map");
    btnMute = document.getElementById("btn-mute");
    signalStatus = document.getElementById("signal-status");
    signalPct = document.getElementById("signal-pct");
    signalBarFill = document.getElementById("signal-bar-fill");
    signalHint = document.getElementById("signal-hint");
    targetCode = document.getElementById("target-code");
    targetDist = document.getElementById("target-dist");
    targetName = document.getElementById("target-name");
    targetType = document.getElementById("target-type");
    targetBrief = document.getElementById("target-brief");
    crossValBadges = document.getElementById("cross-val-badges");
    controlsContainer = document.getElementById("instrument-controls");
    inlineTerms = document.getElementById("inline-terms");
    btnConfirm = document.getElementById("btn-confirm");
    btnFlagFp = document.getElementById("btn-flag-fp");
    modalBackdrop = document.getElementById("modal-backdrop");
    modalTitle = document.getElementById("modal-title");
    modalBody = document.getElementById("modal-body");
    modalFooter = document.getElementById("modal-footer");
    constructor() {
      this.renderer = new ObservatoryRenderer(this.bgCanvas, this.mainCanvas);
      this.lastEvaluation = evaluateInstrument(
        this.getTarget(),
        this.instrument,
        this.transit,
        this.radial,
        this.imaging,
        this.micro,
        this.save.unlockedUpgrades
      );
      this.bindEvents();
      this.registerWindowHandle();
      void this.initAsync();
    }
    async initAsync() {
      await Promise.all([
        sound.preload(),
        document.fonts?.ready?.catch(() => void 0),
        this.hydrateSave()
      ]);
      this.renderer.resize();
      this.renderUI();
      this.updateMuteButton();
      registerAutoSave(() => ({ [SAVE_KEY]: this.save }), { intervalMs: 12e3, key: SAVE_KEY });
      this.lastRafMs = performance.now();
      requestAnimationFrame((now) => this.loop(now));
    }
    async hydrateSave() {
      try {
        const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
        if (raw && typeof raw === "object") {
          this.save = {
            ...structuredClone(DEFAULT_SAVE),
            ...raw,
            grants: Number.isFinite(raw.grants) ? Number(raw.grants) : 0,
            score: Number.isFinite(raw.score) ? Number(raw.score) : 0,
            unlockedUpgrades: Array.isArray(raw.unlockedUpgrades) ? raw.unlockedUpgrades : [],
            progress: raw.progress && typeof raw.progress === "object" ? raw.progress : {},
            seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts : [],
            tutorialCompleted: Boolean(raw.tutorialCompleted)
          };
        }
      } catch {
        this.save = structuredClone(DEFAULT_SAVE);
      }
    }
    persistSave() {
      void saveState(SAVE_KEY, this.save);
    }
    getTarget() {
      return STAR_TARGETS.find((t) => t.id === this.targetId) || STAR_TARGETS[0];
    }
    isSectorUnlocked(sector) {
      if (sector === 1) return true;
      if (sector === 2) return this.save.unlockedUpgrades.includes("sector_2");
      return this.save.unlockedUpgrades.includes("sector_3");
    }
    getLoggedCount() {
      return STAR_TARGETS.filter((t) => {
        const p = this.save.progress[t.id];
        return Boolean(p?.fullyLogged || p?.flaggedFalsePositive);
      }).length;
    }
    registerWindowHandle() {
      window.game = {
        state: {
          screen: this.screen,
          viewMode: this.viewMode,
          instrument: this.instrument,
          targetId: this.targetId,
          score: this.save.score,
          grants: this.save.grants,
          discoveriesCount: this.getLoggedCount(),
          totalTargets: STAR_TARGETS.length,
          signalMatch: this.lastEvaluation.matchPct,
          tutorialStep: this.tutorialStep,
          lives: 3,
          player: { x: 0, y: 0 }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.simTime += dt;
          }
          this.syncHandleState();
          this.renderFrame();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        selectTarget: (id) => {
          this.selectTarget(id, true);
        },
        selectInstrument: (inst) => {
          this.selectInstrument(inst);
        },
        autoTuneCurrent: () => {
          const t = this.getTarget();
          if (this.instrument === "transit") {
            this.transit.denoise = 82;
            this.transit.periodFold = t.orbitalPeriodDays;
          } else if (this.instrument === "radial") {
            this.radial.periodMatch = t.orbitalPeriodDays;
            this.radial.amplitudeMatch = t.rvAmplitudeMs;
            this.radial.phaseShift = t.rvPhaseDeg;
          } else if (this.instrument === "imaging") {
            this.imaging.maskX = 0;
            this.imaging.maskY = 0;
            this.imaging.maskRadius = t.imagingOptimalMask;
            this.imaging.exposure = Math.round(t.imagingOptimalExposure * 100);
            this.imaging.planetClicked = true;
          } else {
            this.micro.timeWindow = t.isRogueLens ? t.lensPeakDay : t.lensAnomalyDay;
            this.micro.zoomSpan = t.isRogueLens ? 18 : 26;
            this.micro.sensitivity = 84;
          }
          this.renderUI();
        }
      };
    }
    syncHandleState() {
      if (!window.game) return;
      window.game.state.screen = this.screen;
      window.game.state.viewMode = this.viewMode;
      window.game.state.instrument = this.instrument;
      window.game.state.targetId = this.targetId;
      window.game.state.score = this.save.score;
      window.game.state.grants = this.save.grants;
      window.game.state.discoveriesCount = this.getLoggedCount();
      window.game.state.signalMatch = this.lastEvaluation.matchPct;
      window.game.state.tutorialStep = this.tutorialStep;
      if (this.instrument === "transit") {
        window.game.state.player = { x: this.transit.periodFold, y: this.transit.denoise };
      } else if (this.instrument === "radial") {
        window.game.state.player = { x: this.radial.periodMatch, y: this.radial.amplitudeMatch };
      } else if (this.instrument === "imaging") {
        window.game.state.player = { x: Math.round(this.imaging.maskX * 100), y: this.imaging.exposure };
      } else {
        window.game.state.player = { x: this.micro.timeWindow, y: this.micro.sensitivity };
      }
    }
    nudgeInstrument(dx, dy) {
      if (this.viewMode !== "console") return;
      if (this.instrument === "transit") {
        this.transit.periodFold = Number(Math.max(1.2, Math.min(11, this.transit.periodFold + dx * 0.2)).toFixed(1));
        this.transit.denoise = Math.max(0, Math.min(100, this.transit.denoise + dy * 6));
      } else if (this.instrument === "radial") {
        this.radial.periodMatch = Number(Math.max(1.2, Math.min(11.5, this.radial.periodMatch + dx * 0.2)).toFixed(1));
        this.radial.amplitudeMatch = Math.max(10, Math.min(250, this.radial.amplitudeMatch + dy * 10));
      } else if (this.instrument === "imaging") {
        this.imaging.maskX = Math.max(-0.45, Math.min(0.45, this.imaging.maskX + dx * 0.04));
        this.imaging.maskY = Math.max(-0.45, Math.min(0.45, this.imaging.maskY - dy * 0.04));
      } else {
        this.micro.timeWindow = Math.max(15, Math.min(85, this.micro.timeWindow + dx * 2));
        this.micro.sensitivity = Math.max(10, Math.min(100, this.micro.sensitivity + dy * 5));
      }
      this.renderUI();
    }
    bindEvents() {
      window.addEventListener("resize", () => {
        this.renderer.resize();
        this.renderFrame();
      });
      document.getElementById("btn-start").addEventListener("click", () => {
        this.startObservatory();
      });
      this.tutSkip.addEventListener("click", () => {
        sound.playSfx("click");
        this.tutorialStep = 0;
        this.save.tutorialCompleted = true;
        this.tutorialBanner.classList.add("hidden");
        this.persistSave();
        this.syncHandleState();
        this.renderer.resize();
      });
      this.tutNext.addEventListener("click", () => {
        sound.playSfx("click");
        if (this.tutorialStep > 0 && this.tutorialStep < TUTORIAL_STEPS.length) {
          this.showTutorialStep(this.tutorialStep + 1);
        } else {
          this.tutorialStep = 0;
          this.save.tutorialCompleted = true;
          this.tutorialBanner.classList.add("hidden");
          this.persistSave();
          this.syncHandleState();
          this.renderer.resize();
        }
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startObservatory();
          return;
        }
        if (this.screen !== "playing") return;
        if (e.key === "Escape" && !this.modalBackdrop.classList.contains("hidden")) {
          this.closeModal();
          return;
        }
        if (!this.modalBackdrop.classList.contains("hidden")) return;
        if (e.key === "1") this.selectInstrument("transit");
        else if (e.key === "2") this.selectInstrument("radial");
        else if (e.key === "3") this.selectInstrument("imaging");
        else if (e.key === "4") this.selectInstrument("microlensing");
        else if (e.key.toLowerCase() === "m") this.setViewMode(this.viewMode === "starmap" ? "console" : "starmap");
        else if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") {
          e.preventDefault();
          this.nudgeInstrument(1, 0);
        } else if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") {
          e.preventDefault();
          this.nudgeInstrument(-1, 0);
        } else if (e.key === "ArrowUp" || e.key.toLowerCase() === "w") {
          e.preventDefault();
          this.nudgeInstrument(0, 1);
        } else if (e.key === "ArrowDown" || e.key.toLowerCase() === "s") {
          e.preventDefault();
          this.nudgeInstrument(0, -1);
        }
      });
      this.btnViewConsole.addEventListener("click", () => {
        sound.playSfx("click");
        this.setViewMode("console");
      });
      this.btnViewMap.addEventListener("click", () => {
        sound.playSfx("click");
        this.setViewMode("starmap");
      });
      document.getElementById("btn-catalog").addEventListener("click", () => {
        sound.playSfx("click");
        this.openCatalogModal();
      });
      document.getElementById("btn-grants").addEventListener("click", () => {
        sound.playSfx("click");
        this.openGrantsModal();
      });
      document.getElementById("btn-glossary").addEventListener("click", () => {
        sound.playSfx("click");
        this.openGlossaryModal();
      });
      this.btnMute.addEventListener("click", () => {
        sound.toggleMute();
        this.updateMuteButton();
      });
      document.querySelectorAll(".inst-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          const inst = btn.dataset.inst;
          this.selectInstrument(inst);
        });
      });
      this.btnConfirm.addEventListener("click", () => this.handleConfirm(false));
      this.btnFlagFp.addEventListener("click", () => this.handleConfirm(true));
      document.getElementById("btn-mentor-help").addEventListener("click", () => {
        sound.playSfx("click");
        this.openContextHelp();
      });
      document.getElementById("modal-close").addEventListener("click", () => {
        sound.playSfx("click");
        this.closeModal();
      });
      this.modalBackdrop.addEventListener("click", (e) => {
        if (e.target === this.modalBackdrop) {
          sound.playSfx("click");
          this.closeModal();
        }
      });
      const getCanvasPos = (e) => {
        const rect = this.mainCanvas.getBoundingClientRect();
        return { x: e.clientX - rect.left, y: e.clientY - rect.top };
      };
      this.mainCanvas.addEventListener("pointerdown", (e) => {
        sound.unlockAndStartBgm();
        const pos = getCanvasPos(e);
        if (this.viewMode === "starmap") {
          for (const node of this.renderer.starNodePositions) {
            if (Math.hypot(pos.x - node.x, pos.y - node.y) <= node.r) {
              this.selectTarget(node.id);
              return;
            }
          }
          return;
        }
        if (this.instrument === "imaging") {
          const p = this.renderer.imagingPlanetScreenPos;
          if (p.visible && Math.hypot(pos.x - p.x, pos.y - p.y) <= p.r) {
            this.imaging.planetClicked = true;
            sound.playSfx("lock");
            this.evaluateAndUpdateUI();
            return;
          }
          this.draggingMask = true;
          this.mainCanvas.setPointerCapture(e.pointerId);
          this.updateMaskFromPointer(pos.x, pos.y);
        }
      });
      this.mainCanvas.addEventListener("pointermove", (e) => {
        const pos = getCanvasPos(e);
        if (this.viewMode === "starmap") {
          let hovered = null;
          for (const node of this.renderer.starNodePositions) {
            if (Math.hypot(pos.x - node.x, pos.y - node.y) <= node.r) {
              hovered = node.id;
              break;
            }
          }
          this.hoveredTargetId = hovered;
          this.mainCanvas.style.cursor = hovered ? "pointer" : "default";
          return;
        }
        if (this.instrument === "imaging") {
          if (this.draggingMask) {
            this.updateMaskFromPointer(pos.x, pos.y);
          }
          const p = this.renderer.imagingPlanetScreenPos;
          if (p.visible && Math.hypot(pos.x - p.x, pos.y - p.y) <= p.r) {
            this.mainCanvas.style.cursor = "pointer";
          } else {
            this.mainCanvas.style.cursor = this.draggingMask ? "grabbing" : "grab";
          }
        } else {
          this.mainCanvas.style.cursor = "crosshair";
        }
      });
      const endDrag = () => {
        this.draggingMask = false;
      };
      this.mainCanvas.addEventListener("pointerup", endDrag);
      this.mainCanvas.addEventListener("pointercancel", endDrag);
    }
    updateMaskFromPointer(x, y) {
      const field = this.renderer.imagingFieldRect;
      if (field.radius <= 0) return;
      const nx = Math.max(-0.45, Math.min(0.45, (x - field.cx) / (field.radius * 2)));
      const ny = Math.max(-0.45, Math.min(0.45, (y - field.cy) / (field.radius * 2)));
      this.imaging.maskX = nx;
      this.imaging.maskY = ny;
      this.evaluateAndUpdateUI();
    }
    startObservatory() {
      sound.unlockAndStartBgm();
      sound.playSfx("discover");
      this.screen = "playing";
      this.titleOverlay.classList.add("hidden");
      this.appShell.classList.remove("hidden");
      this.renderer.resize();
      this.renderUI();
      this.syncHandleState();
      if (!this.save.tutorialCompleted) {
        this.tutorialStep = 1;
        this.showTutorialStep(1);
      }
    }
    updateMuteButton() {
      this.btnMute.textContent = sound.isMuted() ? "\u{1F507}" : "\u{1F50A}";
    }
    setViewMode(mode) {
      this.viewMode = mode;
      this.btnViewConsole.classList.toggle("active", mode === "console");
      this.btnViewMap.classList.toggle("active", mode === "starmap");
      this.renderUI();
      this.syncHandleState();
    }
    selectInstrument(inst) {
      if (this.instrument !== inst) {
        sound.playSfx("switch");
      }
      this.instrument = inst;
      this.viewMode = "console";
      this.wasLocked = false;
      this.renderUI();
      this.syncHandleState();
      if (inst !== "transit" && !this.save.seenConcepts.includes(inst)) {
        this.save.seenConcepts.push(inst);
        this.persistSave();
        const msg = CONCEPT_POPUPS[inst];
        if (msg) this.showMentorModal(msg);
      }
    }
    selectTarget(id, force = false) {
      const target = STAR_TARGETS.find((t) => t.id === id);
      if (!target) return;
      if (!force && !this.isSectorUnlocked(target.sector)) {
        sound.playSfx("alert");
        this.showMentorModal({
          id: "locked_sector",
          title: `Sector ${target.sector} Locked`,
          badge: "RESEARCH GRANT REQUIRED",
          body: `${target.starName} lies in Sector ${target.sector}. Confirm exoplanets or flag False Positives in unlocked sectors to earn Grant Credits, then open the Grants panel to unlock this region!`,
          tip: 'Tip: Open the "Grants" button in the top bar to see available observatory permits and upgrades.',
          highlightTerms: ["transit", "radial_velocity"],
          actionLabel: "Open Grants"
        }, () => this.openGrantsModal());
        return;
      }
      sound.playSfx("scan");
      this.targetId = target.id;
      this.viewMode = "console";
      this.wasLocked = false;
      this.transit = { denoise: 20, periodFold: Number(Math.max(1.4, (target.orbitalPeriodDays + 2.1) % 10.5 + 1.2).toFixed(1)) };
      this.radial = {
        periodMatch: Number(Math.max(1.5, (target.orbitalPeriodDays + 2.4) % 10 + 1.4).toFixed(1)),
        amplitudeMatch: Math.max(30, Math.min(240, Math.round(target.rvAmplitudeMs * 0.55 + 40))),
        phaseShift: (target.rvPhaseDeg + 115) % 360
      };
      this.imaging = {
        maskX: 0.25,
        maskY: -0.22,
        maskRadius: 0.16,
        exposure: 38,
        planetClicked: false
      };
      this.micro = {
        timeWindow: target.lensPeakDay > 50 ? 28 : 74,
        zoomSpan: 54,
        sensitivity: 28
      };
      if (!isInstrumentRelevant(target, this.instrument)) {
        this.instrument = target.primaryInstrument;
      }
      this.renderUI();
      this.syncHandleState();
      if (this.instrument !== "transit" && !this.save.seenConcepts.includes(this.instrument)) {
        this.save.seenConcepts.push(this.instrument);
        this.persistSave();
        const msg = CONCEPT_POPUPS[this.instrument];
        if (msg) {
          this.showMentorModal(msg);
          return;
        }
      }
      if (target.isFalsePositive && !this.save.seenConcepts.includes("false_positive")) {
        this.save.seenConcepts.push("false_positive");
        this.persistSave();
        this.showMentorModal(CONCEPT_POPUPS.false_positive);
      } else if (target.secondaryInstrument && !this.save.seenConcepts.includes("cross_validation")) {
        this.save.seenConcepts.push("cross_validation");
        this.persistSave();
        this.showMentorModal(CONCEPT_POPUPS.cross_validation);
      }
    }
    handleConfirm(asFalsePositive) {
      const target = this.getTarget();
      const ev = this.lastEvaluation;
      if (!ev.locked) return;
      const prog = this.save.progress[target.id] || {
        primaryConfirmed: false,
        secondaryConfirmed: false,
        fullyLogged: false,
        flaggedFalsePositive: false
      };
      if (asFalsePositive !== target.isFalsePositive) {
        sound.playSfx("alert");
        this.showMentorModal({
          id: "wrong_verdict",
          title: asFalsePositive ? "Wait\u2014That\u2019s a Real Exoplanet!" : "Careful\u2014Check for a False Positive!",
          badge: "PEER REVIEW ALERT",
          body: asFalsePositive ? `Look closely at the signal for ${target.starName}: it shows a genuine planetary signature, not an impostor! Try pressing "Confirm Exoplanet" instead.` : `Look closely at ${target.starName}\u2019s light curve! Instead of a crisp, flat-bottomed U-shaped planet transit, this signal is a ${target.falsePositiveKind === "starspot" ? "rolling magnetic starspot wave" : "sharp V-shaped eclipsing binary star"}. Press "Flag False Positive" to reject it!`,
          tip: "Real astronomers always inspect the dip shape before publishing a discovery.",
          highlightTerms: ["false_positive", "transit"],
          actionLabel: "Got It"
        });
        return;
      }
      if (target.isFalsePositive) {
        const firstTime2 = !prog.flaggedFalsePositive;
        prog.flaggedFalsePositive = true;
        this.save.progress[target.id] = prog;
        if (firstTime2) {
          this.save.grants += target.rewardGrants;
          this.save.score += target.rewardGrants * 10;
        }
        sound.playSfx("discover");
        this.persistSave();
        this.renderUI();
        this.showDiscoveryModal(target, firstTime2);
        return;
      }
      if (this.instrument === target.primaryInstrument) {
        prog.primaryConfirmed = true;
      }
      if (target.secondaryInstrument && this.instrument === target.secondaryInstrument) {
        prog.secondaryConfirmed = true;
      }
      const needsSecond = Boolean(target.secondaryInstrument) && !(prog.primaryConfirmed && prog.secondaryConfirmed);
      this.save.progress[target.id] = prog;
      if (needsSecond) {
        sound.playSfx("lock");
        this.persistSave();
        this.renderUI();
        const nextInst = prog.primaryConfirmed ? target.secondaryInstrument : target.primaryInstrument;
        const nextName = INSTRUMENT_META[nextInst].name;
        this.showMentorModal(
          {
            id: "cv_step_done",
            title: "Step 1 of 2 Verified!",
            badge: "CROSS-VALIDATION IN PROGRESS",
            body: `Awesome! You locked ${target.starName} on ${INSTRUMENT_META[this.instrument].name}. Now switch to ${nextName} to confirm the second independent measurement and publish the planet!`,
            tip: "Combining two instruments confirms both size and mass\u2014just like NASA\u2019s TESS + ground spectrograph teams.",
            highlightTerms: ["cross_validation"],
            actionLabel: `Switch to ${INSTRUMENT_META[nextInst].shortName}`
          },
          () => this.selectInstrument(nextInst)
        );
        return;
      }
      const firstTime = !prog.fullyLogged;
      prog.fullyLogged = true;
      this.save.progress[target.id] = prog;
      if (firstTime) {
        this.save.grants += target.rewardGrants;
        this.save.score += target.rewardGrants * 12;
      }
      sound.playSfx("discover");
      this.persistSave();
      this.renderUI();
      this.showDiscoveryModal(target, firstTime);
    }
    renderUI() {
      const target = this.getTarget();
      const prog = this.save.progress[target.id];
      this.hudLogged.textContent = `${this.getLoggedCount()}/${STAR_TARGETS.length}`;
      this.hudGrants.textContent = `${this.save.grants} GC`;
      this.hudScore.textContent = String(this.save.score);
      this.btnViewConsole.classList.toggle("active", this.viewMode === "console");
      this.btnViewMap.classList.toggle("active", this.viewMode === "starmap");
      document.querySelectorAll(".inst-tab").forEach((btn) => {
        const inst = btn.dataset.inst;
        btn.classList.toggle("active", this.viewMode === "console" && this.instrument === inst);
        btn.classList.toggle("recommended", isInstrumentRelevant(target, inst));
      });
      this.targetCode.textContent = `${target.code} \u2022 SECTOR ${target.sector}`;
      this.targetDist.textContent = `${target.distanceLy.toLocaleString()} ly`;
      this.targetName.textContent = target.starName;
      this.targetType.textContent = target.starType;
      this.targetBrief.textContent = target.missionBrief;
      const badges = [];
      if (target.isFalsePositive) {
        badges.push(
          `<span class="cv-pill ${prog?.flaggedFalsePositive ? "done" : ""}">${prog?.flaggedFalsePositive ? "\u2713 False Positive Logged" : "Inspect Dip Shape"}</span>`
        );
      } else if (target.secondaryInstrument) {
        const p1 = INSTRUMENT_META[target.primaryInstrument].shortName;
        const p2 = INSTRUMENT_META[target.secondaryInstrument].shortName;
        badges.push(`<span class="cv-pill ${prog?.primaryConfirmed ? "done" : ""}">${prog?.primaryConfirmed ? "\u2713" : "\u25CB"} ${p1}</span>`);
        badges.push(`<span class="cv-pill ${prog?.secondaryConfirmed ? "done" : ""}">${prog?.secondaryConfirmed ? "\u2713" : "\u25CB"} ${p2}</span>`);
      } else {
        badges.push(
          `<span class="cv-pill ${prog?.fullyLogged ? "done" : ""}">${prog?.fullyLogged ? `\u2713 Logged: ${target.planetName}` : `Reward: +${target.rewardGrants} GC`}</span>`
        );
      }
      this.crossValBadges.innerHTML = badges.join("");
      this.renderInstrumentControls();
      const termIds = this.instrument === "transit" ? ["transit", "light_curve", "period_folding", "false_positive"] : this.instrument === "radial" ? ["radial_velocity", "doppler_shift", "cross_validation"] : this.instrument === "imaging" ? ["coronagraph", "direct_imaging", "hot_jupiter"] : ["microlensing", "einstein_ring", "rogue_world"];
      this.inlineTerms.innerHTML = termIds.map((tid) => {
        const g = GLOSSARY_TERMS.find((t) => t.id === tid);
        return g ? `<button class="term-chip" data-term="${g.id}" type="button">${g.term} ?</button>` : "";
      }).join("");
      this.inlineTerms.querySelectorAll(".term-chip").forEach((chip) => {
        chip.addEventListener("click", () => {
          sound.playSfx("click");
          this.openGlossaryModal(chip.dataset.term);
        });
      });
      this.evaluateAndUpdateUI();
    }
    renderInstrumentControls() {
      const meta = INSTRUMENT_META[this.instrument];
      let html = `<div class="section-kicker"><span>${meta.name.toUpperCase()} CONTROLS</span></div>`;
      if (this.instrument === "transit") {
        html += `
        <div class="slider-group">
          <div class="slider-label"><span>Noise Filter</span><span class="slider-val" id="val-denoise">${Math.round(this.transit.denoise)}%</span></div>
          <input id="sl-denoise" type="range" min="0" max="100" step="1" value="${this.transit.denoise}" />
        </div>
        <div class="slider-group">
          <div class="slider-label"><span>Period Fold</span><span class="slider-val" id="val-period">${this.transit.periodFold.toFixed(1)} d</span></div>
          <input id="sl-period" type="range" min="1.2" max="11.0" step="0.1" value="${this.transit.periodFold}" />
        </div>
      `;
      } else if (this.instrument === "radial") {
        html += `
        <div class="slider-group">
          <div class="slider-label"><span>Orbital Period</span><span class="slider-val" id="val-rv-period">${this.radial.periodMatch.toFixed(1)} d</span></div>
          <input id="sl-rv-period" type="range" min="1.2" max="11.5" step="0.1" value="${this.radial.periodMatch}" />
        </div>
        <div class="slider-group">
          <div class="slider-label"><span>Wobble Speed (K)</span><span class="slider-val" id="val-rv-amp">${Math.round(this.radial.amplitudeMatch)} m/s</span></div>
          <input id="sl-rv-amp" type="range" min="10" max="250" step="5" value="${this.radial.amplitudeMatch}" />
        </div>
        <div class="slider-group">
          <div class="slider-label"><span>Orbit Phase Shift</span><span class="slider-val" id="val-rv-phase">${Math.round(this.radial.phaseShift)}\xB0</span></div>
          <input id="sl-rv-phase" type="range" min="0" max="355" step="5" value="${this.radial.phaseShift}" />
        </div>
      `;
      } else if (this.instrument === "imaging") {
        html += `
        <div class="slider-group">
          <div class="slider-label"><span>Coronagraph Radius</span><span class="slider-val" id="val-img-rad">${Math.round(this.imaging.maskRadius * 100)}%</span></div>
          <input id="sl-img-rad" type="range" min="12" max="40" step="1" value="${Math.round(this.imaging.maskRadius * 100)}" />
        </div>
        <div class="slider-group">
          <div class="slider-label"><span>Infrared Exposure</span><span class="slider-val" id="val-img-exp">${Math.round(this.imaging.exposure)}%</span></div>
          <input id="sl-img-exp" type="range" min="10" max="100" step="1" value="${this.imaging.exposure}" />
        </div>
        <button id="btn-center-mask" class="btn-secondary" style="width:100%;margin-top:4px" type="button">
          Auto-Center Mask on Star
        </button>
      `;
      } else {
        html += `
        <div class="slider-group">
          <div class="slider-label"><span>Time Window</span><span class="slider-val" id="val-ml-time">Day ${Math.round(this.micro.timeWindow)}</span></div>
          <input id="sl-ml-time" type="range" min="15" max="85" step="1" value="${this.micro.timeWindow}" />
        </div>
        <div class="slider-group">
          <div class="slider-label"><span>Time Zoom Span</span><span class="slider-val" id="val-ml-zoom">${Math.round(this.micro.zoomSpan)} d</span></div>
          <input id="sl-ml-zoom" type="range" min="12" max="60" step="1" value="${this.micro.zoomSpan}" />
        </div>
        <div class="slider-group">
          <div class="slider-label"><span>Spike Sensitivity</span><span class="slider-val" id="val-ml-sens">${Math.round(this.micro.sensitivity)}%</span></div>
          <input id="sl-ml-sens" type="range" min="10" max="100" step="1" value="${this.micro.sensitivity}" />
        </div>
      `;
      }
      this.controlsContainer.innerHTML = html;
      const bindRange = (id, cb) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener("input", () => {
          cb(Number(el.value));
          this.evaluateAndUpdateUI();
        });
      };
      bindRange("sl-denoise", (v) => {
        this.transit.denoise = v;
        const out = document.getElementById("val-denoise");
        if (out) out.textContent = `${Math.round(v)}%`;
      });
      bindRange("sl-period", (v) => {
        this.transit.periodFold = v;
        const out = document.getElementById("val-period");
        if (out) out.textContent = `${v.toFixed(1)} d`;
      });
      bindRange("sl-rv-period", (v) => {
        this.radial.periodMatch = v;
        const out = document.getElementById("val-rv-period");
        if (out) out.textContent = `${v.toFixed(1)} d`;
      });
      bindRange("sl-rv-amp", (v) => {
        this.radial.amplitudeMatch = v;
        const out = document.getElementById("val-rv-amp");
        if (out) out.textContent = `${Math.round(v)} m/s`;
      });
      bindRange("sl-rv-phase", (v) => {
        this.radial.phaseShift = v;
        const out = document.getElementById("val-rv-phase");
        if (out) out.textContent = `${Math.round(v)}\xB0`;
      });
      bindRange("sl-img-rad", (v) => {
        this.imaging.maskRadius = v / 100;
        const out = document.getElementById("val-img-rad");
        if (out) out.textContent = `${Math.round(v)}%`;
      });
      bindRange("sl-img-exp", (v) => {
        this.imaging.exposure = v;
        const out = document.getElementById("val-img-exp");
        if (out) out.textContent = `${Math.round(v)}%`;
      });
      const centerBtn = document.getElementById("btn-center-mask");
      if (centerBtn) {
        centerBtn.addEventListener("click", () => {
          sound.playSfx("click");
          this.imaging.maskX = 0;
          this.imaging.maskY = 0;
          this.evaluateAndUpdateUI();
        });
      }
      bindRange("sl-ml-time", (v) => {
        this.micro.timeWindow = v;
        const out = document.getElementById("val-ml-time");
        if (out) out.textContent = `Day ${Math.round(v)}`;
      });
      bindRange("sl-ml-zoom", (v) => {
        this.micro.zoomSpan = v;
        const out = document.getElementById("val-ml-zoom");
        if (out) out.textContent = `${Math.round(v)} d`;
      });
      bindRange("sl-ml-sens", (v) => {
        this.micro.sensitivity = v;
        const out = document.getElementById("val-ml-sens");
        if (out) out.textContent = `${Math.round(v)}%`;
      });
    }
    evaluateAndUpdateUI() {
      const target = this.getTarget();
      const ev = evaluateInstrument(
        target,
        this.instrument,
        this.transit,
        this.radial,
        this.imaging,
        this.micro,
        this.save.unlockedUpgrades
      );
      this.lastEvaluation = ev;
      if (ev.locked && !this.wasLocked) {
        sound.playSfx("lock");
      }
      this.wasLocked = ev.locked;
      this.signalStatus.textContent = this.viewMode === "starmap" ? "SELECT A STAR NODE TO OBSERVE" : ev.statusText;
      this.signalPct.textContent = this.viewMode === "starmap" ? `${this.getLoggedCount()}/${STAR_TARGETS.length}` : `${ev.matchPct}%`;
      this.signalBarFill.style.width = `${this.viewMode === "starmap" ? Math.round(this.getLoggedCount() / STAR_TARGETS.length * 100) : ev.matchPct}%`;
      this.signalBarFill.classList.toggle("locked", ev.locked && !target.isFalsePositive);
      this.signalBarFill.classList.toggle("warn", ev.locked && target.isFalsePositive);
      this.signalHint.textContent = this.viewMode === "starmap" ? "Tap any unlocked star on the Star Map to point your observatory telescopes at it." : ev.hintText;
      this.btnConfirm.disabled = !ev.locked || this.viewMode === "starmap";
      this.btnFlagFp.disabled = !ev.locked || this.viewMode === "starmap";
      this.syncHandleState();
    }
    // ---- Modals ----
    openModal(title, bodyHtml, footerHtml) {
      this.modalTitle.textContent = title;
      this.modalBody.innerHTML = bodyHtml;
      this.modalFooter.innerHTML = footerHtml;
      this.modalBackdrop.classList.remove("hidden");
      this.modalBody.querySelectorAll(".term-chip").forEach((chip) => {
        chip.addEventListener("click", () => {
          sound.playSfx("click");
          this.openGlossaryModal(chip.dataset.term);
        });
      });
    }
    closeModal() {
      this.modalBackdrop.classList.add("hidden");
    }
    showTutorialStep(stepIndex) {
      const step = TUTORIAL_STEPS[stepIndex - 1];
      if (!step) {
        this.tutorialStep = 0;
        this.save.tutorialCompleted = true;
        this.tutorialBanner.classList.add("hidden");
        this.persistSave();
        this.syncHandleState();
        this.renderer.resize();
        return;
      }
      this.tutorialStep = stepIndex;
      this.tutBadge.textContent = step.badge;
      this.tutHeading.textContent = step.title;
      this.tutBody.textContent = `${step.body} ${step.tip}`;
      this.tutNext.textContent = step.actionLabel || "Next";
      this.tutorialBanner.classList.remove("hidden");
      this.syncHandleState();
      this.renderer.resize();
    }
    showMentorModal(msg, onAction) {
      const chips = msg.highlightTerms.map((tid) => {
        const g = GLOSSARY_TERMS.find((t) => t.id === tid);
        return g ? `<button class="term-chip" data-term="${g.id}" type="button">${g.term} ?</button>` : "";
      }).join("");
      const body = `
      <div class="mentor-row">
        <img class="mentor-avatar" src="assets/sprites/mentor_aria.png" alt="Dr. Orion Vance" />
        <div>
          <div class="mentor-badge">${msg.badge}</div>
          <p class="mentor-text">${msg.body}</p>
          <div class="mentor-tip">${msg.tip}</div>
          <div style="margin-top:8px">${chips}</div>
        </div>
      </div>
    `;
      const footer = `<button id="mentor-ok" class="btn-primary" type="button">${msg.actionLabel || "Understood"}</button>`;
      this.openModal(msg.title, body, footer);
      document.getElementById("mentor-ok")?.addEventListener("click", () => {
        sound.playSfx("click");
        this.closeModal();
        if (onAction) onAction();
      });
    }
    openContextHelp() {
      const target = this.getTarget();
      const meta = INSTRUMENT_META[this.instrument];
      const hintMsg = {
        id: "ctx_help",
        title: `Dr. Orion\u2019s Tip \u2014 ${target.starName}`,
        badge: meta.name.toUpperCase(),
        body: this.lastEvaluation.isWrongInstrument ? `${target.starName}\u2019s hidden world is best detected with ${INSTRUMENT_META[target.primaryInstrument].name}. Notice the \u2605 icon on the instrument tabs above!` : `${target.missionBrief}`,
        tip: this.lastEvaluation.hintText,
        highlightTerms: [meta.glossaryId, "light_curve", "false_positive"],
        actionLabel: "Back to Console"
      };
      this.showMentorModal(hintMsg);
    }
    showDiscoveryModal(target, firstTime) {
      const imgSrc = archetypeSpritePath(target.archetype);
      const statsHtml = target.isFalsePositive ? `<div style="font-family:var(--font-mono);font-size:12px;color:#fcd34d">VERDICT: FALSE POSITIVE (${target.falsePositiveKind === "starspot" ? "MAGNETIC STARSPOT" : "ECLIPSING BINARY"})</div>` : `<div style="font-family:var(--font-mono);font-size:12px;color:#6ee7b7">
          RADIUS: ${target.planetRadiusEarth} R\u2295 &nbsp;|&nbsp; MASS: ${target.planetMassEarth} M\u2295 &nbsp;|&nbsp;
          ${target.orbitalPeriodDays > 0 ? `PERIOD: ${target.orbitalPeriodDays} DAYS` : "FREE-FLOATING ORBIT"}
         </div>`;
      const body = `
      <div class="discovery-hero">
        <img src="${imgSrc}" alt="${target.planetName}" />
        <div>
          <div class="mentor-badge" style="color:#34d399;border-color:#34d399;background:rgba(16,185,129,0.16)">
            ${firstTime ? `+${target.rewardGrants} GRANT CREDITS EARNED!` : "ALREADY LOGGED IN CATALOG"}
          </div>
          <h4 style="margin:4px 0;font-size:20px;color:#fff">${target.planetName}</h4>
          ${statsHtml}
        </div>
      </div>
      <p class="mentor-text">${target.discoverySummary}</p>
      <div class="mentor-tip"><strong>Real-World Astronomy:</strong> ${target.realWorldContext}</div>
    `;
      const footer = `
      <button id="disc-grants" class="btn-secondary" type="button">Spend Grants</button>
      <button id="disc-map" class="btn-primary" type="button">Next Star (Star Map)</button>
    `;
      this.openModal(target.isFalsePositive ? "False Positive Verified!" : "New Exoplanet Confirmed!", body, footer);
      document.getElementById("disc-grants")?.addEventListener("click", () => {
        sound.playSfx("click");
        this.openGrantsModal();
      });
      document.getElementById("disc-map")?.addEventListener("click", () => {
        sound.playSfx("click");
        this.closeModal();
        this.setViewMode("starmap");
      });
    }
    openCatalogModal() {
      const cards = STAR_TARGETS.map((t) => {
        const p = this.save.progress[t.id];
        const done = Boolean(p?.fullyLogged || p?.flaggedFalsePositive);
        const img = done ? archetypeSpritePath(t.archetype) : "assets/sprites/mentor_aria.png";
        return `
        <div class="info-card ${done ? "unlocked" : ""}">
          <div class="planet-card-top">
            <img class="planet-thumb" src="${img}" alt="${done ? t.planetName : "Undiscovered"}" style="${done ? "" : "filter:brightness(0.25) contrast(1.4);opacity:0.5"}" />
            <div>
              <div style="font-family:var(--font-mono);font-size:11px;color:#38bdf8">${t.code} \u2022 SECTOR ${t.sector}</div>
              <div style="font-size:16px;font-weight:700;color:#fff">${done ? t.planetName : "Unconfirmed Target"}</div>
              <div style="font-size:12px;color:#94a3b8">${t.starName} (${t.distanceLy} ly)</div>
            </div>
          </div>
          <div style="font-size:12px;color:#cbd5e1;line-height:1.4">
            ${done ? t.realWorldContext : `Use ${INSTRUMENT_META[t.primaryInstrument].name} to investigate this star.`}
          </div>
        </div>
      `;
      }).join("");
      this.openModal(
        `Exoplanet Discovery Catalog (${this.getLoggedCount()}/${STAR_TARGETS.length})`,
        `<div class="card-grid">${cards}</div>`,
        `<button id="cat-close" class="btn-primary" type="button">Close Catalog</button>`
      );
      document.getElementById("cat-close")?.addEventListener("click", () => {
        sound.playSfx("click");
        this.closeModal();
      });
    }
    openGrantsModal() {
      const cards = UPGRADES.map((u) => {
        const owned = this.save.unlockedUpgrades.includes(u.id);
        const reqMet = !u.requires || this.save.unlockedUpgrades.includes(u.requires);
        const canAfford = this.save.grants >= u.cost;
        return `
        <div class="info-card ${owned ? "unlocked" : ""}">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <strong style="font-size:15px;color:#fff">${u.icon} ${u.name}</strong>
            <span style="font-family:var(--font-mono);font-size:12px;color:${owned ? "#34d399" : "#f59e0b"}">
              ${owned ? "OWNED" : `${u.cost} GC`}
            </span>
          </div>
          <div style="font-size:12px;color:#cbd5e1;line-height:1.4">${u.description}</div>
          <div style="font-family:var(--font-mono);font-size:11px;color:#38bdf8">${u.effectLabel}</div>
          ${owned ? "" : `<button class="btn-secondary btn-buy-upgrade" data-upg="${u.id}" type="button" ${!canAfford || !reqMet ? "disabled" : ""} style="margin-top:4px">${!reqMet ? "Requires Sector 2 Permit" : canAfford ? `Unlock (${u.cost} GC)` : `Need ${u.cost - this.save.grants} more GC`}</button>`}
        </div>
      `;
      }).join("");
      this.openModal(
        `Research Grants & Upgrades \u2014 Balance: ${this.save.grants} GC`,
        `<div class="card-grid">${cards}</div>`,
        `<button id="gr-close" class="btn-primary" type="button">Done</button>`
      );
      this.modalBody.querySelectorAll(".btn-buy-upgrade").forEach((btn) => {
        btn.addEventListener("click", () => {
          const upgId = btn.dataset.upg;
          const def = UPGRADES.find((u) => u.id === upgId);
          if (!def || this.save.grants < def.cost || this.save.unlockedUpgrades.includes(upgId)) return;
          this.save.grants -= def.cost;
          this.save.unlockedUpgrades.push(upgId);
          sound.playSfx("grant");
          this.persistSave();
          this.renderUI();
          this.openGrantsModal();
        });
      });
      document.getElementById("gr-close")?.addEventListener("click", () => {
        sound.playSfx("click");
        this.closeModal();
      });
    }
    openGlossaryModal(focusTermId) {
      const sorted = focusTermId ? [
        ...GLOSSARY_TERMS.filter((t) => t.id === focusTermId),
        ...GLOSSARY_TERMS.filter((t) => t.id !== focusTermId)
      ] : GLOSSARY_TERMS;
      const cards = sorted.map(
        (g) => `
      <div class="info-card ${g.id === focusTermId ? "unlocked" : ""}">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <strong style="font-size:15px;color:#38bdf8">${g.term}</strong>
          <span style="font-family:var(--font-mono);font-size:10px;color:#94a3b8;text-transform:uppercase">${g.category}</span>
        </div>
        <div style="font-size:13px;color:#f1f5f9;line-height:1.4">${g.shortDef}</div>
        <div style="font-size:12px;color:#fde68a;line-height:1.35">\u{1F4A1} <em>${g.kidFriendlyAnalogy}</em></div>
        <div style="font-size:11px;color:#94a3b8;line-height:1.35">\u{1F52D} ${g.realWorldNote}</div>
      </div>
    `
      ).join("");
      this.openModal(
        "Astronomy Glossary (K\u201312 Plain Language)",
        `<div class="card-grid">${cards}</div>`,
        `<button id="gl-close" class="btn-primary" type="button">Back to Lab</button>`
      );
      document.getElementById("gl-close")?.addEventListener("click", () => {
        sound.playSfx("click");
        this.closeModal();
      });
    }
    // ---- Main Render Loop ----
    loop(nowMs) {
      const dt = Math.min(0.05, Math.max(1e-3, (nowMs - this.lastRafMs) / 1e3));
      this.lastRafMs = nowMs;
      if (!this.paused) {
        this.simTime += dt;
      }
      this.renderFrame();
      requestAnimationFrame((t) => this.loop(t));
    }
    renderFrame() {
      this.renderer.resize();
      this.renderer.renderBackground(this.simTime);
      this.renderer.renderMain({
        time: this.simTime,
        viewMode: this.viewMode,
        instrument: this.instrument,
        target: this.getTarget(),
        progress: this.save.progress,
        unlockedUpgrades: this.save.unlockedUpgrades,
        transit: this.transit,
        radial: this.radial,
        imaging: this.imaging,
        micro: this.micro,
        evaluation: this.lastEvaluation,
        hoveredTargetId: this.hoveredTargetId
      });
    }
  };
  new StarlightLabApp();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvcmVuZGVyZXIudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4TmFtZSA9ICdjbGljaycgfCAnc3dpdGNoJyB8ICdsb2NrJyB8ICdkaXNjb3ZlcicgfCAnZ3JhbnQnIHwgJ2FsZXJ0JyB8ICdzY2FuJztcblxuY2xhc3MgT2JzZXJ2YXRvcnlBdWRpbyB7XG4gIHByaXZhdGUgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjU1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdzdGFybGlnaHRfbGFiX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vb2JzZXJ2YXRvcnlfYmdtLm1wMycsXG4gICAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL2NsaWNrLndhdicsXG4gICAgICAgIHN3aXRjaDogJ2Fzc2V0cy9hdWRpby9zd2l0Y2gud2F2JyxcbiAgICAgICAgbG9jazogJ2Fzc2V0cy9hdWRpby9sb2NrLndhdicsXG4gICAgICAgIGRpc2NvdmVyOiAnYXNzZXRzL2F1ZGlvL2Rpc2NvdmVyLndhdicsXG4gICAgICAgIGdyYW50OiAnYXNzZXRzL2F1ZGlvL2dyYW50LndhdicsXG4gICAgICAgIGFsZXJ0OiAnYXNzZXRzL2F1ZGlvL2FsZXJ0LndhdicsXG4gICAgICAgIHNjYW46ICdhc3NldHMvYXVkaW8vc2Nhbi53YXYnLFxuICAgICAgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBOb24tZmF0YWwgaW4gaGVhZGxlc3Mgb3IgYXVkaW8tcmVzdHJpY3RlZCBjb250ZXh0c1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDkwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChuYW1lOiBTZnhOYW1lLCByYXRlID0gMS4wKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgdGhpcy5tZ3IucGxheVNmeChuYW1lLCB7IHJhdGUsIGppdHRlcjogMC4wMyB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIHJldHVybiB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBzb3VuZCA9IG5ldyBPYnNlcnZhdG9yeUF1ZGlvKCk7XG4iLCAiaW1wb3J0IHR5cGUgeyBHbG9zc2FyeVRlcm0sIEluc3RydW1lbnRJZCwgTWVudG9yTWVzc2FnZSwgU3RhclRhcmdldCwgVXBncmFkZURlZiB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgSU5TVFJVTUVOVF9NRVRBOiBSZWNvcmQ8XG4gIEluc3RydW1lbnRJZCxcbiAge1xuICAgIG5hbWU6IHN0cmluZztcbiAgICBzaG9ydE5hbWU6IHN0cmluZztcbiAgICB0YWdsaW5lOiBzdHJpbmc7XG4gICAgYWNjZW50OiBzdHJpbmc7XG4gICAgYmVzdEZvcjogc3RyaW5nO1xuICAgIGdsb3NzYXJ5SWQ6IHN0cmluZztcbiAgfVxuPiA9IHtcbiAgdHJhbnNpdDoge1xuICAgIG5hbWU6ICdUcmFuc2l0IFBob3RvbWV0cnknLFxuICAgIHNob3J0TmFtZTogJ1RyYW5zaXQnLFxuICAgIHRhZ2xpbmU6ICdTcG90IHRpbnkgcmh5dGhtaWMgZGlwcyBpbiBzdGFybGlnaHQgYnJpZ2h0bmVzcycsXG4gICAgYWNjZW50OiAnIzM4YmRmOCcsXG4gICAgYmVzdEZvcjogJ0Nsb3NlLWluIEhvdCBKdXBpdGVycyAmIHJvY2t5IHdvcmxkcyBjcm9zc2luZyBlZGdlLW9uJyxcbiAgICBnbG9zc2FyeUlkOiAndHJhbnNpdCcsXG4gIH0sXG4gIHJhZGlhbDoge1xuICAgIG5hbWU6ICdSYWRpYWwgVmVsb2NpdHknLFxuICAgIHNob3J0TmFtZTogJ0RvcHBsZXIgUlYnLFxuICAgIHRhZ2xpbmU6ICdNZWFzdXJlIHJoeXRobWljIHN0YXIgd29iYmxlIGluIHNwZWN0cmFsIGxpbmVzJyxcbiAgICBhY2NlbnQ6ICcjZjU5ZTBiJyxcbiAgICBiZXN0Rm9yOiAnTWVhc3VyaW5nIHBsYW5ldCBtYXNzICYgY29uZmlybWluZyB0cmFuc2l0IGNhbmRpZGF0ZXMnLFxuICAgIGdsb3NzYXJ5SWQ6ICdyYWRpYWxfdmVsb2NpdHknLFxuICB9LFxuICBpbWFnaW5nOiB7XG4gICAgbmFtZTogJ0RpcmVjdCBJbWFnaW5nJyxcbiAgICBzaG9ydE5hbWU6ICdDb3JvbmFncmFwaCcsXG4gICAgdGFnbGluZTogJ0Jsb2NrIGNlbnRyYWwgZ2xhcmUgdG8gcGhvdG9ncmFwaCBmYWludCB3aWRlLW9yYml0IHdvcmxkcycsXG4gICAgYWNjZW50OiAnIzM0ZDM5OScsXG4gICAgYmVzdEZvcjogJ1lvdW5nLCBnbG93aW5nIGdhcyBnaWFudHMgb3JiaXRpbmcgZmFyIGZyb20gdGhlaXIgc3RhcicsXG4gICAgZ2xvc3NhcnlJZDogJ2Nvcm9uYWdyYXBoJyxcbiAgfSxcbiAgbWljcm9sZW5zaW5nOiB7XG4gICAgbmFtZTogJ0dyYXZpdGF0aW9uYWwgTWljcm9sZW5zaW5nJyxcbiAgICBzaG9ydE5hbWU6ICdNaWNyb2xlbnNpbmcnLFxuICAgIHRhZ2xpbmU6ICdDYXRjaCBicmllZiBncmF2aXR5LWxlbnMgZmxhc2hlcyBmcm9tIGRpc3RhbnQgb3Igcm9ndWUgd29ybGRzJyxcbiAgICBhY2NlbnQ6ICcjYzA4NGZjJyxcbiAgICBiZXN0Rm9yOiAnRGlzdGFudCBjb2xkIHBsYW5ldHMgJiBmcmVlLWZsb2F0aW5nIHJvZ3VlIHdvcmxkcycsXG4gICAgZ2xvc3NhcnlJZDogJ21pY3JvbGVuc2luZycsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgR0xPU1NBUllfVEVSTVM6IEdsb3NzYXJ5VGVybVtdID0gW1xuICB7XG4gICAgaWQ6ICd0cmFuc2l0JyxcbiAgICB0ZXJtOiAnVHJhbnNpdCcsXG4gICAgc2hvcnREZWY6ICdXaGVuIGEgcGxhbmV0IHBhc3NlcyBkaXJlY3RseSBpbiBmcm9udCBvZiBpdHMgc3RhciBmcm9tIG91ciB2aWV3LCBibG9ja2luZyBhIHRpbnkgZnJhY3Rpb24gb2Ygc3RhcmxpZ2h0LicsXG4gICAga2lkRnJpZW5kbHlBbmFsb2d5OiAnTGlrZSBhIG1vdGggZmx5aW5nIGFjcm9zcyBhIGJyaWdodCBwb3JjaCBsaWdodFx1MjAxNHRoZSBsaWdodCBkaW1zIGp1c3QgYSB0aW55IGJpdCBmb3IgYSBtb21lbnQhJyxcbiAgICByZWFsV29ybGROb3RlOiAnTkFTQVx1MjAxOXMgS2VwbGVyIGFuZCBURVNTIHNwYWNlIHRlbGVzY29wZXMgZGlzY292ZXJlZCB0aG91c2FuZHMgb2YgZXhvcGxhbmV0cyB1c2luZyB0aGUgdHJhbnNpdCBtZXRob2QuJyxcbiAgICBjYXRlZ29yeTogJ2luc3RydW1lbnQnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdsaWdodF9jdXJ2ZScsXG4gICAgdGVybTogJ0xpZ2h0IEN1cnZlJyxcbiAgICBzaG9ydERlZjogJ0EgZ3JhcGggc2hvd2luZyBob3cgYSBzdGFyXHUyMDE5cyBicmlnaHRuZXNzIGNoYW5nZXMgb3ZlciB0aW1lLicsXG4gICAga2lkRnJpZW5kbHlBbmFsb2d5OiAnVGhpbmsgb2YgaXQgbGlrZSBhIGhlYXJ0YmVhdCBtb25pdG9yIGZvciBhIHN0YXJcdTIwMTRzdGVhZHkgd2hlbiBjYWxtLCB3aXRoIHRpbnkgZGlwcyB3aGVuIGEgcGxhbmV0IGNyb3NzZXMhJyxcbiAgICByZWFsV29ybGROb3RlOiAnQXN0cm9ub21lcnMgbWVhc3VyZSBicmlnaHRuZXNzIGRpcHMgYXMgc21hbGwgYXMgMC4wMSUgdG8gc3BvdCBFYXJ0aC1zaXplZCB3b3JsZHMuJyxcbiAgICBjYXRlZ29yeTogJ2NvbmNlcHQnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwZXJpb2RfZm9sZGluZycsXG4gICAgdGVybTogJ1BlcmlvZCBGb2xkaW5nJyxcbiAgICBzaG9ydERlZjogJ1N0YWNraW5nIHJlcGVhdGVkIG9yYml0cyBvbiB0b3Agb2YgZWFjaCBvdGhlciBzbyBhIGZhaW50LCByZXBlYXRpbmcgZGlwIHN0YW5kcyBvdXQgY2xlYXJseSBmcm9tIHJhbmRvbSBzdGF0aWMuJyxcbiAgICBraWRGcmllbmRseUFuYWxvZ3k6ICdMaWtlIHRyYWNpbmcgdGhlIHNhbWUgZmFpbnQgZHJhd2luZyBvbiBjbGVhciBzaGVldHMgYW5kIHN0YWNraW5nIHRoZW1cdTIwMTR0aGUgcmVhbCBzaGFwZSBwb3BzIG91dCEnLFxuICAgIHJlYWxXb3JsZE5vdGU6ICdQaGFzZS1mb2xkaW5nIGxldHMgc2NpZW50aXN0cyBtZWFzdXJlIGEgcGxhbmV0XHUyMDE5cyBvcmJpdGFsIHllYXIgZG93biB0byB0aGUgbWludXRlLicsXG4gICAgY2F0ZWdvcnk6ICdjb25jZXB0JyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZmFsc2VfcG9zaXRpdmUnLFxuICAgIHRlcm06ICdGYWxzZSBQb3NpdGl2ZScsXG4gICAgc2hvcnREZWY6ICdBIHNpZ25hbCB0aGF0IGxvb2tzIGxpa2UgYSBwbGFuZXQgYXQgZmlyc3QsIGJ1dCBpcyBhY3R1YWxseSBjYXVzZWQgYnkgc3RhcnNwb3RzIG9yIGEgcGFpciBvZiBlY2xpcHNpbmcgc3RhcnMuJyxcbiAgICBraWRGcmllbmRseUFuYWxvZ3k6ICdBIHNwYWNlIGxvb2stYWxpa2UhIEp1c3QgbGlrZSBhIHNoYWRvdyBwdXBwZXQgY2FuIGxvb2sgbGlrZSBhIGRvZyB1bnRpbCB5b3UgY2hlY2sgY2xvc2VyLicsXG4gICAgcmVhbFdvcmxkTm90ZTogJ1BsYW5ldCB0cmFuc2l0cyBoYXZlIGZsYXQtYm90dG9tZWQgVS1zaGFwZWQgZGlwczsgZWNsaXBzaW5nIGJpbmFyeSBzdGFycyBvZnRlbiBtYWtlIHNoYXJwIFYtc2hhcGVkIGRpcHMuJyxcbiAgICBjYXRlZ29yeTogJ2NvbmNlcHQnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdyYWRpYWxfdmVsb2NpdHknLFxuICAgIHRlcm06ICdSYWRpYWwgVmVsb2NpdHknLFxuICAgIHNob3J0RGVmOiAnTWVhc3VyaW5nIGhvdyBmYXN0IGEgc3RhciB3b2JibGVzIHRvd2FyZCBhbmQgYXdheSBmcm9tIEVhcnRoIGR1ZSB0byBhbiBvcmJpdGluZyBwbGFuZXRcdTIwMTlzIGdyYXZpdHkuJyxcbiAgICBraWRGcmllbmRseUFuYWxvZ3k6ICdMaWtlIGEgcGFyZW50IHN3aW5naW5nIGEgY2hpbGQgYXJvdW5kIGluIGEgY2lyY2xlXHUyMDE0dGhlIHBhcmVudCBsZWFucyBiYWNrIGFuZCB3b2JibGVzIHRvbyEnLFxuICAgIHJlYWxXb3JsZE5vdGU6ICdUaGUgdmVyeSBmaXJzdCBleG9wbGFuZXQgYXJvdW5kIGEgU3VuLWxpa2Ugc3RhciAoNTEgUGVnYXNpIGIpIHdhcyBkaXNjb3ZlcmVkIHRoaXMgd2F5IGluIDE5OTUuJyxcbiAgICBjYXRlZ29yeTogJ2luc3RydW1lbnQnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdkb3BwbGVyX3NoaWZ0JyxcbiAgICB0ZXJtOiAnRG9wcGxlciBTaGlmdCcsXG4gICAgc2hvcnREZWY6ICdUaGUgc3RyZXRjaGluZyAocmVkZGVyKSBvciBzcXVlZXppbmcgKGJsdWVyKSBvZiBsaWdodCB3YXZlcyBhcyBhIHN0YXIgbW92ZXMgYXdheSBmcm9tIG9yIHRvd2FyZCB1cy4nLFxuICAgIGtpZEZyaWVuZGx5QW5hbG9neTogJ0p1c3QgbGlrZSBhIHNpcmVuIHNvdW5kcyBoaWdoZXItcGl0Y2hlZCBjb21pbmcgdG93YXJkIHlvdSBhbmQgbG93ZXIgbW92aW5nIGF3YXlcdTIwMTRsaWdodCBzaGlmdHMgY29sb3IhJyxcbiAgICByZWFsV29ybGROb3RlOiAnU3BlY3Ryb2dyYXBocyB0cmFjayBkYXJrIGFic29ycHRpb24gbGluZXMgaW4gc3RhcmxpZ2h0IHNoaWZ0aW5nIGJ5IGp1c3QgYSBmZXcgbWV0ZXJzIHBlciBzZWNvbmQuJyxcbiAgICBjYXRlZ29yeTogJ2NvbmNlcHQnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjb3JvbmFncmFwaCcsXG4gICAgdGVybTogJ0Nvcm9uYWdyYXBoJyxcbiAgICBzaG9ydERlZjogJ0EgcHJlY2lzaW9uIG9wdGljYWwgbWFzayBwbGFjZWQgaW5zaWRlIGEgdGVsZXNjb3BlIHRvIGJsb2NrIGEgc3Rhclx1MjAxOXMgYmxpbmRpbmcgZ2xhcmUuJyxcbiAgICBraWRGcmllbmRseUFuYWxvZ3k6ICdMaWtlIGhvbGRpbmcgdXAgeW91ciB0aHVtYiB0byBibG9jayB0aGUgU3VuIHNvIHlvdSBjYW4gc3BvdCBhIGZhaW50IGFpcnBsYW5lIGZseWluZyBuZWFyYnkuJyxcbiAgICByZWFsV29ybGROb3RlOiAnVXNlZCBvbiB0aGUgSmFtZXMgV2ViYiBTcGFjZSBUZWxlc2NvcGUgKEpXU1QpIGFuZCBncm91bmQgb2JzZXJ2YXRvcmllcyB0byBzbmFwIHJlYWwgcGhvdG9zIG9mIGV4b3BsYW5ldHMuJyxcbiAgICBjYXRlZ29yeTogJ2luc3RydW1lbnQnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdkaXJlY3RfaW1hZ2luZycsXG4gICAgdGVybTogJ0RpcmVjdCBJbWFnaW5nJyxcbiAgICBzaG9ydERlZjogJ0NhcHR1cmluZyBhY3R1YWwgbGlnaHQgcGhvdG9ucyByZWZsZWN0ZWQgb3IgZW1pdHRlZCBieSBhbiBleG9wbGFuZXQgaXRzZWxmLicsXG4gICAga2lkRnJpZW5kbHlBbmFsb2d5OiAnVHJ5aW5nIHRvIHBob3RvZ3JhcGggYSBmaXJlZmx5IGJ1enppbmcgbmV4dCB0byBhIGdpYW50IHN0YWRpdW0gc3BvdGxpZ2h0IG1pbGVzIGF3YXkhJyxcbiAgICByZWFsV29ybGROb3RlOiAnV29ya3MgYmVzdCBmb3IgeW91bmcsIHdhcm0gZ2lhbnQgcGxhbmV0cyBvcmJpdGluZyBmYXIgZnJvbSB0aGVpciBob3N0IHN0YXIgaW4gaW5mcmFyZWQgbGlnaHQuJyxcbiAgICBjYXRlZ29yeTogJ2luc3RydW1lbnQnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtaWNyb2xlbnNpbmcnLFxuICAgIHRlcm06ICdHcmF2aXRhdGlvbmFsIE1pY3JvbGVuc2luZycsXG4gICAgc2hvcnREZWY6ICdBIHRlbXBvcmFyeSBicmlnaHRlbmluZyBvZiBhIGRpc3RhbnQgYmFja2dyb3VuZCBzdGFyIHdoZW4gYSBmb3JlZ3JvdW5kIHN0YXIgYW5kIHBsYW5ldCBiZW5kIGl0cyBsaWdodCB3aXRoIGdyYXZpdHkuJyxcbiAgICBraWRGcmllbmRseUFuYWxvZ3k6ICdHcmF2aXR5IGFjdHMgbGlrZSBhbiBpbnZpc2libGUgbWFnbmlmeWluZyBnbGFzcyBkcmlmdGluZyBhY3Jvc3MgdGhlIHNreSEnLFxuICAgIHJlYWxXb3JsZE5vdGU6ICdFdmVuIGRhcmsgcm9ndWUgcGxhbmV0cyB3aXRoIG5vIHN0YXIgYXQgYWxsIGNhbiBiZSBkZXRlY3RlZCB3aGVuIHRoZXkgYnJpZWZseSBtYWduaWZ5IGEgYmFja2dyb3VuZCBzdGFyLicsXG4gICAgY2F0ZWdvcnk6ICdpbnN0cnVtZW50JyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZWluc3RlaW5fcmluZycsXG4gICAgdGVybTogJ0VpbnN0ZWluIFJpbmcnLFxuICAgIHNob3J0RGVmOiAnVGhlIGdsb3dpbmcgcmluZyBvciB3YXJwZWQgYXJjcyBvZiBsaWdodCBmb3JtZWQgd2hlbiBhIG1hc3NpdmUgb2JqZWN0IGFsaWducyBkaXJlY3RseSBpbiBmcm9udCBvZiBhIGJhY2tncm91bmQgc3Rhci4nLFxuICAgIGtpZEZyaWVuZGx5QW5hbG9neTogJ0xpa2UgbG9va2luZyBhdCBhIGNhbmRsZSBmbGFtZSB0aHJvdWdoIHRoZSBjdXJ2ZWQgc3RlbSBvZiBhIGdsYXNzXHUyMDE0dGhlIGxpZ2h0IGJlbmRzIGludG8gYSBoYWxvLicsXG4gICAgcmVhbFdvcmxkTm90ZTogJ1ByZWRpY3RlZCBieSBBbGJlcnQgRWluc3RlaW5cdTIwMTlzIEdlbmVyYWwgUmVsYXRpdml0eTsgdGhlIHVwY29taW5nIE5hbmN5IEdyYWNlIFJvbWFuIFNwYWNlIFRlbGVzY29wZSB3aWxsIGh1bnQgdGhvdXNhbmRzIG9mIHRoZXNlIGV2ZW50cy4nLFxuICAgIGNhdGVnb3J5OiAnY29uY2VwdCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Nyb3NzX3ZhbGlkYXRpb24nLFxuICAgIHRlcm06ICdDcm9zcy1WYWxpZGF0aW9uJyxcbiAgICBzaG9ydERlZjogJ0NvbmZpcm1pbmcgYSBwbGFuZXQgY2FuZGlkYXRlIHVzaW5nIHR3byBpbmRlcGVuZGVudCBpbnN0cnVtZW50cyAobGlrZSBUcmFuc2l0ICsgUmFkaWFsIFZlbG9jaXR5KS4nLFxuICAgIGtpZEZyaWVuZGx5QW5hbG9neTogJ0RvdWJsZS1jaGVja2luZyBhIG15c3RlcnkgY2x1ZSB3aXRoIHR3byBkaWZmZXJlbnQgZGV0ZWN0aXZlIHRvb2xzIHRvIGJlIDEwMCUgc3VyZSEnLFxuICAgIHJlYWxXb3JsZE5vdGU6ICdDb21iaW5pbmcgVHJhbnNpdCAoZ2l2ZXMgcmFkaXVzKSBhbmQgUmFkaWFsIFZlbG9jaXR5IChnaXZlcyBtYXNzKSByZXZlYWxzIGEgcGxhbmV0XHUyMDE5cyBkZW5zaXR5XHUyMDE0cm9ja3kgb3IgZ2FzZW91cyEnLFxuICAgIGNhdGVnb3J5OiAnY29uY2VwdCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2hvdF9qdXBpdGVyJyxcbiAgICB0ZXJtOiAnSG90IEp1cGl0ZXInLFxuICAgIHNob3J0RGVmOiAnQSBtYXNzaXZlIGdhcyBnaWFudCBvcmJpdGluZyBleHRyZW1lbHkgY2xvc2UgdG8gaXRzIHN0YXIsIGNvbXBsZXRpbmcgYSBmdWxsIHllYXIgaW4ganVzdCBhIGZldyBFYXJ0aCBkYXlzLicsXG4gICAga2lkRnJpZW5kbHlBbmFsb2d5OiAnSW1hZ2luZSBKdXBpdGVyIHB1bGxlZCBjbG9zZXIgdG8gdGhlIFN1biB0aGFuIE1lcmN1cnlcdTIwMTRzY29yY2hpbmcgaG90IGFuZCB3aGlwcGluZyBhcm91bmQgZmFzdCEnLFxuICAgIHJlYWxXb3JsZE5vdGU6ICdCZWNhdXNlIHRoZXkgYXJlIGh1Z2UgYW5kIG9yYml0IGNsb3NlLCBIb3QgSnVwaXRlcnMgY3JlYXRlIHN0cm9uZyB0cmFuc2l0IGRpcHMgYW5kIGJpZyBEb3BwbGVyIHdvYmJsZXMuJyxcbiAgICBjYXRlZ29yeTogJ3dvcmxkJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3VwZXJfZWFydGgnLFxuICAgIHRlcm06ICdTdXBlci1FYXJ0aCcsXG4gICAgc2hvcnREZWY6ICdBIHJvY2t5IGV4b3BsYW5ldCBsYXJnZXIgdGhhbiBFYXJ0aCAodXAgdG8gfjJcdTAwRDcgRWFydGhcdTIwMTlzIHJhZGl1cykgYnV0IHNtYWxsZXIgdGhhbiBpY2UgZ2lhbnRzIGxpa2UgTmVwdHVuZS4nLFxuICAgIGtpZEZyaWVuZGx5QW5hbG9neTogJ0EgYmlnZ2VyLCBoZWF2aWVyIGNvdXNpbiBvZiBFYXJ0aFx1MjAxNHNvbWUgbWF5IGhhdmUgZGVlcCBvY2VhbnMgYW5kIHRoaWNrIGF0bW9zcGhlcmVzLicsXG4gICAgcmVhbFdvcmxkTm90ZTogJ1N1cGVyLUVhcnRocyBhcmUgb25lIG9mIHRoZSBtb3N0IGNvbW1vbiB0eXBlcyBvZiBwbGFuZXRzIGluIG91ciBnYWxheHksIGV2ZW4gdGhvdWdoIG91ciBTb2xhciBTeXN0ZW0gaGFzIG5vbmUhJyxcbiAgICBjYXRlZ29yeTogJ3dvcmxkJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncm9ndWVfd29ybGQnLFxuICAgIHRlcm06ICdSb2d1ZSBQbGFuZXQnLFxuICAgIHNob3J0RGVmOiAnQSBwbGFuZXQtbWFzcyB3b3JsZCBkcmlmdGluZyBmcmVlbHkgdGhyb3VnaCBpbnRlcnN0ZWxsYXIgc3BhY2Ugd2l0aG91dCBvcmJpdGluZyBhbnkgc3Rhci4nLFxuICAgIGtpZEZyaWVuZGx5QW5hbG9neTogJ0EgY29zbWljIHdhbmRlcmVyIGVqZWN0ZWQgZnJvbSBpdHMgaG9tZSBzb2xhciBzeXN0ZW0sIGNydWlzaW5nIHNpbGVudGx5IHRocm91Z2ggdGhlIGRhcmsuJyxcbiAgICByZWFsV29ybGROb3RlOiAnTWljcm9sZW5zaW5nIHN1cnZleXMgc3VnZ2VzdCB0aGVyZSBtYXkgYmUgYmlsbGlvbnMgb2Ygcm9ndWUgcGxhbmV0cyB3YW5kZXJpbmcgdGhlIE1pbGt5IFdheS4nLFxuICAgIGNhdGVnb3J5OiAnd29ybGQnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFNUQVJfVEFSR0VUUzogU3RhclRhcmdldFtdID0gW1xuICB7XG4gICAgaWQ6ICdjeWctMTAxJyxcbiAgICBjb2RlOiAnQ1lHLTEwMScsXG4gICAgc3Rhck5hbWU6ICdDeWdudXMtMTAxJyxcbiAgICBwbGFuZXROYW1lOiAnUHlyb3MtYicsXG4gICAgc2VjdG9yOiAxLFxuICAgIG1hcFg6IDAuMjIsXG4gICAgbWFwWTogMC40MixcbiAgICBzdGFyQ29sb3I6ICcjZmVmMDhhJyxcbiAgICBzdGFyVHlwZTogJ0cyViBZZWxsb3cgRHdhcmYnLFxuICAgIGRpc3RhbmNlTHk6IDE0MixcbiAgICBhcmNoZXR5cGU6ICdob3RfanVwaXRlcicsXG4gICAgaXNGYWxzZVBvc2l0aXZlOiBmYWxzZSxcbiAgICBwcmltYXJ5SW5zdHJ1bWVudDogJ3RyYW5zaXQnLFxuICAgIHJld2FyZEdyYW50czogOTAsXG4gICAgb3JiaXRhbFBlcmlvZERheXM6IDMuNixcbiAgICB0cmFuc2l0RGVwdGhQY3Q6IDEuODUsXG4gICAgcnZBbXBsaXR1ZGVNczogMTY1LFxuICAgIHJ2UGhhc2VEZWc6IDYwLFxuICAgIHBsYW5ldFJhZGl1c0VhcnRoOiAxMi40LFxuICAgIHBsYW5ldE1hc3NFYXJ0aDogMjkwLFxuICAgIGltYWdpbmdBbmdsZVJhZDogMC44LFxuICAgIGltYWdpbmdEaXN0Tm9ybTogMC4zNSxcbiAgICBpbWFnaW5nT3B0aW1hbE1hc2s6IDAuMjQsXG4gICAgaW1hZ2luZ09wdGltYWxFeHBvc3VyZTogMC43MixcbiAgICBsZW5zUGVha0RheTogNTAsXG4gICAgbGVuc1RpbWVzY2FsZURheXM6IDE0LFxuICAgIGxlbnNBbm9tYWx5RGF5OiA1NixcbiAgICBsZW5zQW5vbWFseVN0cmVuZ3RoOiAwLjYsXG4gICAgbWlzc2lvbkJyaWVmOlxuICAgICAgJ1Bob3RvbWV0ZXIgc2Vuc29ycyBmbGFnZ2VkIGEgcG9zc2libGUgcmVwZWF0aW5nIGJyaWdodG5lc3MgZGlwIGFyb3VuZCB0aGlzIFN1bi1saWtlIHN0YXIuIFVzZSBUcmFuc2l0IFBob3RvbWV0cnkgdG8gZmlsdGVyIHN0YXRpYyBhbmQgZm9sZCB0aGUgbGlnaHQgY3VydmUhJyxcbiAgICByZWFsV29ybGRDb250ZXh0OlxuICAgICAgJ0p1c3QgbGlrZSBIRCAyMDk0NTggYiAodGhlIGZpcnN0IHRyYW5zaXRpbmcgZXhvcGxhbmV0IGV2ZXIgc2VlbiksIGEgbGFyZ2UgY2xvc2UtaW4gZ2FzIGdpYW50IGJsb2NrcyBuZWFybHkgMiUgb2YgaXRzIHN0YXJcdTIwMTlzIGxpZ2h0IGV2ZXJ5IGZldyBkYXlzLicsXG4gICAgZGlzY292ZXJ5U3VtbWFyeTpcbiAgICAgICdDb25maXJtZWQgSG90IEp1cGl0ZXIhIE9yYml0aW5nIGluIGp1c3QgMy42IGRheXMsIFB5cm9zLWIgcHJvZHVjZXMgYSBjcmlzcCBVLXNoYXBlZCB0cmFuc2l0IGRpcC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjeWctMjA0JyxcbiAgICBjb2RlOiAnQ1lHLTIwNCcsXG4gICAgc3Rhck5hbWU6ICdTb2xhcmEtMjA0JyxcbiAgICBwbGFuZXROYW1lOiAnU3RhcnNwb3QgSW1wb3N0b3InLFxuICAgIHNlY3RvcjogMSxcbiAgICBtYXBYOiAwLjM0LFxuICAgIG1hcFk6IDAuNjgsXG4gICAgc3RhckNvbG9yOiAnI2ZiOTIzYycsXG4gICAgc3RhclR5cGU6ICdLNFYgQWN0aXZlIE9yYW5nZSBEd2FyZicsXG4gICAgZGlzdGFuY2VMeTogODgsXG4gICAgYXJjaGV0eXBlOiAnZmFsc2VfcG9zaXRpdmUnLFxuICAgIGlzRmFsc2VQb3NpdGl2ZTogdHJ1ZSxcbiAgICBmYWxzZVBvc2l0aXZlS2luZDogJ3N0YXJzcG90JyxcbiAgICBwcmltYXJ5SW5zdHJ1bWVudDogJ3RyYW5zaXQnLFxuICAgIHJld2FyZEdyYW50czogODUsXG4gICAgb3JiaXRhbFBlcmlvZERheXM6IDUuMixcbiAgICB0cmFuc2l0RGVwdGhQY3Q6IDEuMixcbiAgICBydkFtcGxpdHVkZU1zOiAxMixcbiAgICBydlBoYXNlRGVnOiAxMTAsXG4gICAgcGxhbmV0UmFkaXVzRWFydGg6IDAsXG4gICAgcGxhbmV0TWFzc0VhcnRoOiAwLFxuICAgIGltYWdpbmdBbmdsZVJhZDogMi4xLFxuICAgIGltYWdpbmdEaXN0Tm9ybTogMC40LFxuICAgIGltYWdpbmdPcHRpbWFsTWFzazogMC4yNSxcbiAgICBpbWFnaW5nT3B0aW1hbEV4cG9zdXJlOiAwLjY1LFxuICAgIGxlbnNQZWFrRGF5OiA0NSxcbiAgICBsZW5zVGltZXNjYWxlRGF5czogMTIsXG4gICAgbGVuc0Fub21hbHlEYXk6IDQ5LFxuICAgIGxlbnNBbm9tYWx5U3RyZW5ndGg6IDAuNCxcbiAgICBtaXNzaW9uQnJpZWY6XG4gICAgICAnV2FybmluZzogVGhpcyBhY3RpdmUgb3JhbmdlIHN0YXIgc2hvd3Mgc2xvdywgcm9sbGluZyB3YXZlcyByYXRoZXIgdGhhbiBhIHNoYXJwIGZsYXQtYm90dG9tZWQgZGlwLiBJbnNwZWN0IHRoZSBsaWdodCBjdXJ2ZSBhbmQgZGVjaWRlIGlmIGl0IGlzIGEgcmVhbCBwbGFuZXQgb3IgYSBGYWxzZSBQb3NpdGl2ZSEnLFxuICAgIHJlYWxXb3JsZENvbnRleHQ6XG4gICAgICAnQ29vbCBzdGFycyBvZnRlbiBoYXZlIGdpYW50IGRhcmsgbWFnbmV0aWMgc3RhcnNwb3RzIHRoYXQgcm90YXRlIGluIGFuZCBvdXQgb2YgdmlldywgbWltaWNraW5nIGdlbnRsZSBicmlnaHRuZXNzIGRpcHMuJyxcbiAgICBkaXNjb3ZlcnlTdW1tYXJ5OlxuICAgICAgJ0ZhbHNlIFBvc2l0aXZlIGNvcnJlY3RseSByZWplY3RlZCEgUnVsaW5nIG91dCBtYWduZXRpYyBzdGFyc3BvdHMgc2F2ZXMgcHJlY2lvdXMgdGVsZXNjb3BlIHRpbWUuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY3lnLTMwOCcsXG4gICAgY29kZTogJ0NZRy0zMDgnLFxuICAgIHN0YXJOYW1lOiAnVmVyaWRpYS0zMDgnLFxuICAgIHBsYW5ldE5hbWU6ICdWZXJpZGlhLWMnLFxuICAgIHNlY3RvcjogMSxcbiAgICBtYXBYOiAwLjM4LFxuICAgIG1hcFk6IDAuMjYsXG4gICAgc3RhckNvbG9yOiAnI2ZkZTY4YScsXG4gICAgc3RhclR5cGU6ICdNMVYgUmVkLU9yYW5nZSBEd2FyZicsXG4gICAgZGlzdGFuY2VMeTogMzQsXG4gICAgYXJjaGV0eXBlOiAncm9ja3lfZWFydGgnLFxuICAgIGlzRmFsc2VQb3NpdGl2ZTogZmFsc2UsXG4gICAgcHJpbWFyeUluc3RydW1lbnQ6ICdyYWRpYWwnLFxuICAgIHJld2FyZEdyYW50czogMTEwLFxuICAgIG9yYml0YWxQZXJpb2REYXlzOiA2LjQsXG4gICAgdHJhbnNpdERlcHRoUGN0OiAwLjE0LFxuICAgIHJ2QW1wbGl0dWRlTXM6IDk1LFxuICAgIHJ2UGhhc2VEZWc6IDE0MCxcbiAgICBwbGFuZXRSYWRpdXNFYXJ0aDogMS42NSxcbiAgICBwbGFuZXRNYXNzRWFydGg6IDQuOCxcbiAgICBpbWFnaW5nQW5nbGVSYWQ6IDQuMixcbiAgICBpbWFnaW5nRGlzdE5vcm06IDAuMzIsXG4gICAgaW1hZ2luZ09wdGltYWxNYXNrOiAwLjIyLFxuICAgIGltYWdpbmdPcHRpbWFsRXhwb3N1cmU6IDAuNzgsXG4gICAgbGVuc1BlYWtEYXk6IDU1LFxuICAgIGxlbnNUaW1lc2NhbGVEYXlzOiAxNSxcbiAgICBsZW5zQW5vbWFseURheTogNjEsXG4gICAgbGVuc0Fub21hbHlTdHJlbmd0aDogMC41LFxuICAgIG1pc3Npb25CcmllZjpcbiAgICAgICdUaGlzIG5lYXJieSBkd2FyZiBzdGFyXHUyMDE5cyBvcmJpdCBpcyB0aWx0ZWQsIHNvIG5vIHBsYW5ldCB0cmFuc2l0cyBpbiBmcm9udCBvZiBpdC4gU3dpdGNoIHRvIFJhZGlhbCBWZWxvY2l0eSB0byBtZWFzdXJlIGl0cyBEb3BwbGVyIHdvYmJsZSEnLFxuICAgIHJlYWxXb3JsZENvbnRleHQ6XG4gICAgICAnRXZlbiB3aGVuIGEgcGxhbmV0IG5ldmVyIGNyb3NzZXMgaXRzIHN0YXJcdTIwMTlzIGZhY2UsIGl0cyBncmF2aXR5IHR1Z3MgdGhlIHN0YXIgYmFjayBhbmQgZm9ydGhcdTIwMTRyZXZlYWxpbmcgcm9ja3kgU3VwZXItRWFydGhzIGxpa2UgUHJveGltYSBDZW50YXVyaSBiLicsXG4gICAgZGlzY292ZXJ5U3VtbWFyeTpcbiAgICAgICdDb25maXJtZWQgVGVtcGVyYXRlIFN1cGVyLUVhcnRoISBBdCA0LjggRWFydGggbWFzc2VzLCBWZXJpZGlhLWMgb3JiaXRzIGluc2lkZSBpdHMgc3Rhclx1MjAxOXMgbWlsZCB6b25lLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3ZlbC00MTInLFxuICAgIGNvZGU6ICdWRUwtNDEyJyxcbiAgICBzdGFyTmFtZTogJ1ZlbGEtNDEyJyxcbiAgICBwbGFuZXROYW1lOiAnQXVyZWxpYS1kJyxcbiAgICBzZWN0b3I6IDIsXG4gICAgbWFwWDogMC41NixcbiAgICBtYXBZOiAwLjM0LFxuICAgIHN0YXJDb2xvcjogJyNiYWU2ZmQnLFxuICAgIHN0YXJUeXBlOiAnQTVWIFlvdW5nIEJsdWUtV2hpdGUgU3RhcicsXG4gICAgZGlzdGFuY2VMeTogMTI5LFxuICAgIGFyY2hldHlwZTogJ3dpZGVfZ2lhbnQnLFxuICAgIGlzRmFsc2VQb3NpdGl2ZTogZmFsc2UsXG4gICAgcHJpbWFyeUluc3RydW1lbnQ6ICdpbWFnaW5nJyxcbiAgICByZXdhcmRHcmFudHM6IDEzMCxcbiAgICBvcmJpdGFsUGVyaW9kRGF5czogMTAuNSxcbiAgICB0cmFuc2l0RGVwdGhQY3Q6IDAuMDUsXG4gICAgcnZBbXBsaXR1ZGVNczogMTgsXG4gICAgcnZQaGFzZURlZzogMjAsXG4gICAgcGxhbmV0UmFkaXVzRWFydGg6IDEwLjgsXG4gICAgcGxhbmV0TWFzc0VhcnRoOiAzODAsXG4gICAgaW1hZ2luZ0FuZ2xlUmFkOiAwLjY1LFxuICAgIGltYWdpbmdEaXN0Tm9ybTogMC41NCxcbiAgICBpbWFnaW5nT3B0aW1hbE1hc2s6IDAuMjQsXG4gICAgaW1hZ2luZ09wdGltYWxFeHBvc3VyZTogMC43NixcbiAgICBsZW5zUGVha0RheTogNDgsXG4gICAgbGVuc1RpbWVzY2FsZURheXM6IDE2LFxuICAgIGxlbnNBbm9tYWx5RGF5OiA1MixcbiAgICBsZW5zQW5vbWFseVN0cmVuZ3RoOiAwLjYsXG4gICAgbWlzc2lvbkJyaWVmOlxuICAgICAgJ0EgeW91bmcgc3RhciBvbmx5IDMwIG1pbGxpb24geWVhcnMgb2xkXHUyMDE0YW55IHdpZGUtb3JiaXQgZ2lhbnQgcGxhbmV0IGhlcmUgd2lsbCBzdGlsbCBnbG93IHdhcm1seSBpbiBpbmZyYXJlZC4gVXNlIERpcmVjdCBJbWFnaW5nIHdpdGggdGhlIENvcm9uYWdyYXBoIG1hc2shJyxcbiAgICByZWFsV29ybGRDb250ZXh0OlxuICAgICAgJ1N5c3RlbXMgbGlrZSBIUiA4Nzk5IHdlcmUgZGlyZWN0bHkgcGhvdG9ncmFwaGVkIGJ5IGJsb2NraW5nIHRoZSBzdGFyXHUyMDE5cyBnbGFyZSB3aXRoIGEgY29yb25hZ3JhcGggbWFzayBhbmQgY2FwdHVyaW5nIGluZnJhcmVkIGdsb3cuJyxcbiAgICBkaXNjb3ZlcnlTdW1tYXJ5OlxuICAgICAgJ0RpcmVjdGx5IEltYWdlZCBSaW5nZWQgR2lhbnQhIEJsb2NraW5nIDk5LjklIG9mIFZlbGEtNDEyXHUyMDE5cyBnbGFyZSByZXZlYWxlZCBBdXJlbGlhLWRcdTIwMTlzIGljeSByaW5ncy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICd2ZWwtNTE5JyxcbiAgICBjb2RlOiAnVkVMLTUxOScsXG4gICAgc3Rhck5hbWU6ICdJZ25pcy01MTknLFxuICAgIHBsYW5ldE5hbWU6ICdJZ25pcy1iJyxcbiAgICBzZWN0b3I6IDIsXG4gICAgbWFwWDogMC42MixcbiAgICBtYXBZOiAwLjYyLFxuICAgIHN0YXJDb2xvcjogJyNmZWYzYzcnLFxuICAgIHN0YXJUeXBlOiAnRjhWIFdhcm0gU3RhcicsXG4gICAgZGlzdGFuY2VMeTogMjE1LFxuICAgIGFyY2hldHlwZTogJ2hvdF9qdXBpdGVyJyxcbiAgICBpc0ZhbHNlUG9zaXRpdmU6IGZhbHNlLFxuICAgIHByaW1hcnlJbnN0cnVtZW50OiAndHJhbnNpdCcsXG4gICAgc2Vjb25kYXJ5SW5zdHJ1bWVudDogJ3JhZGlhbCcsXG4gICAgcmV3YXJkR3JhbnRzOiAxNjAsXG4gICAgb3JiaXRhbFBlcmlvZERheXM6IDQuOCxcbiAgICB0cmFuc2l0RGVwdGhQY3Q6IDEuNDUsXG4gICAgcnZBbXBsaXR1ZGVNczogMTk1LFxuICAgIHJ2UGhhc2VEZWc6IDIyMCxcbiAgICBwbGFuZXRSYWRpdXNFYXJ0aDogMTEuMixcbiAgICBwbGFuZXRNYXNzRWFydGg6IDQyMCxcbiAgICBpbWFnaW5nQW5nbGVSYWQ6IDMuMSxcbiAgICBpbWFnaW5nRGlzdE5vcm06IDAuMyxcbiAgICBpbWFnaW5nT3B0aW1hbE1hc2s6IDAuMjUsXG4gICAgaW1hZ2luZ09wdGltYWxFeHBvc3VyZTogMC43LFxuICAgIGxlbnNQZWFrRGF5OiA1MCxcbiAgICBsZW5zVGltZXNjYWxlRGF5czogMTQsXG4gICAgbGVuc0Fub21hbHlEYXk6IDU1LFxuICAgIGxlbnNBbm9tYWx5U3RyZW5ndGg6IDAuNSxcbiAgICBtaXNzaW9uQnJpZWY6XG4gICAgICAnQ3Jvc3MtVmFsaWRhdGlvbiBNaXNzaW9uISBGaXJzdCBjYXRjaCB0aGUgdHJhbnNpdCBkaXAgd2l0aCBUcmFuc2l0IFBob3RvbWV0cnkgdG8gZmluZCByYWRpdXMsIHRoZW4gY29uZmlybSBpdHMgbWFzcyB3aXRoIFJhZGlhbCBWZWxvY2l0eS4nLFxuICAgIHJlYWxXb3JsZENvbnRleHQ6XG4gICAgICAnQ29tYmluaW5nIFRyYW5zaXQgcmFkaXVzIHdpdGggUmFkaWFsIFZlbG9jaXR5IG1hc3MgbGV0cyBhc3Ryb25vbWVycyBjYWxjdWxhdGUgZGVuc2l0eVx1MjAxNHByb3Zpbmcgd2hldGhlciBhIHdvcmxkIGlzIHJvY2t5IGlyb24gb3IgcHVmZnkgZ2FzIScsXG4gICAgZGlzY292ZXJ5U3VtbWFyeTpcbiAgICAgICdDcm9zcy1WYWxpZGF0ZWQgSG90IEp1cGl0ZXIhIER1YWwtaW5zdHJ1bWVudCBkZW5zaXR5IGNvbmZpcm1lZCBhIHNjb3JjaGluZyBnYXMgZ2lhbnQuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAndmVsLTYwMycsXG4gICAgY29kZTogJ1ZFTC02MDMnLFxuICAgIHN0YXJOYW1lOiAnR2VtaW51cy02MDMnLFxuICAgIHBsYW5ldE5hbWU6ICdFY2xpcHNpbmcgQmluYXJ5IFBhaXInLFxuICAgIHNlY3RvcjogMixcbiAgICBtYXBYOiAwLjUwLFxuICAgIG1hcFk6IDAuNzgsXG4gICAgc3RhckNvbG9yOiAnI2UwZjJmZScsXG4gICAgc3RhclR5cGU6ICdGMlYgKyBNMFYgQmluYXJ5JyxcbiAgICBkaXN0YW5jZUx5OiAzMTAsXG4gICAgYXJjaGV0eXBlOiAnZmFsc2VfcG9zaXRpdmUnLFxuICAgIGlzRmFsc2VQb3NpdGl2ZTogdHJ1ZSxcbiAgICBmYWxzZVBvc2l0aXZlS2luZDogJ2VjbGlwc2luZ19iaW5hcnknLFxuICAgIHByaW1hcnlJbnN0cnVtZW50OiAndHJhbnNpdCcsXG4gICAgcmV3YXJkR3JhbnRzOiAxMTAsXG4gICAgb3JiaXRhbFBlcmlvZERheXM6IDIuOSxcbiAgICB0cmFuc2l0RGVwdGhQY3Q6IDMuNixcbiAgICBydkFtcGxpdHVkZU1zOiAyNDAsXG4gICAgcnZQaGFzZURlZzogNDUsXG4gICAgcGxhbmV0UmFkaXVzRWFydGg6IDAsXG4gICAgcGxhbmV0TWFzc0VhcnRoOiAwLFxuICAgIGltYWdpbmdBbmdsZVJhZDogMS41LFxuICAgIGltYWdpbmdEaXN0Tm9ybTogMC40LFxuICAgIGltYWdpbmdPcHRpbWFsTWFzazogMC4yNSxcbiAgICBpbWFnaW5nT3B0aW1hbEV4cG9zdXJlOiAwLjcsXG4gICAgbGVuc1BlYWtEYXk6IDUwLFxuICAgIGxlbnNUaW1lc2NhbGVEYXlzOiAxNCxcbiAgICBsZW5zQW5vbWFseURheTogNTUsXG4gICAgbGVuc0Fub21hbHlTdHJlbmd0aDogMC41LFxuICAgIG1pc3Npb25CcmllZjpcbiAgICAgICdEZWVwIHBlcmlvZGljIGRpcHMgZGV0ZWN0ZWQhIExvb2sgY2xvc2VseSBhdCB0aGUgZGlwIHNoYXBlXHUyMDE0aXMgaXQgYSBmbGF0IFUtc2hhcGVkIHBsYW5ldCB0cmFuc2l0LCBvciBzaGFycCBhbHRlcm5hdGluZyBWLXNoYXBlZCBlY2xpcHNlcyBmcm9tIGEgY29tcGFuaW9uIHN0YXI/JyxcbiAgICByZWFsV29ybGRDb250ZXh0OlxuICAgICAgJ0VjbGlwc2luZyBiaW5hcnkgc3RhcnMgYXJlIHRoZSAjMSBpbXBvc3RvciBpbiB0cmFuc2l0IHN1cnZleXM6IHRoZWlyIGdyYXppbmcgVi1zaGFwZWQgZGlwcyBhbmQgc2Vjb25kYXJ5IGRpcHMgZ2l2ZSB0aGVtIGF3YXkuJyxcbiAgICBkaXNjb3ZlcnlTdW1tYXJ5OlxuICAgICAgJ0VjbGlwc2luZyBCaW5hcnkgRmFsc2UgUG9zaXRpdmUgbG9nZ2VkISBZb3VyIHNoYXJwIGV5ZSBjYXVnaHQgdGhlIFYtc2hhcGVkIHByaW1hcnkgJiBzZWNvbmRhcnkgZWNsaXBzZXMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYnVsLTcwMScsXG4gICAgY29kZTogJ0JVTC03MDEnLFxuICAgIHN0YXJOYW1lOiAnQnVsZ2UtNzAxJyxcbiAgICBwbGFuZXROYW1lOiAnTWlyYWdlLUwxJyxcbiAgICBzZWN0b3I6IDMsXG4gICAgbWFwWDogMC43OCxcbiAgICBtYXBZOiAwLjMwLFxuICAgIHN0YXJDb2xvcjogJyNlOWQ1ZmYnLFxuICAgIHN0YXJUeXBlOiAnSzJJSUkgQnVsZ2UgR2lhbnQgKFNvdXJjZSknLFxuICAgIGRpc3RhbmNlTHk6IDE0NTAwLFxuICAgIGFyY2hldHlwZTogJ3JvY2t5X2VhcnRoJyxcbiAgICBpc0ZhbHNlUG9zaXRpdmU6IGZhbHNlLFxuICAgIHByaW1hcnlJbnN0cnVtZW50OiAnbWljcm9sZW5zaW5nJyxcbiAgICByZXdhcmRHcmFudHM6IDE1MCxcbiAgICBvcmJpdGFsUGVyaW9kRGF5czogOC4yLFxuICAgIHRyYW5zaXREZXB0aFBjdDogMC4wMixcbiAgICBydkFtcGxpdHVkZU1zOiA4LFxuICAgIHJ2UGhhc2VEZWc6IDkwLFxuICAgIHBsYW5ldFJhZGl1c0VhcnRoOiAyLjEsXG4gICAgcGxhbmV0TWFzc0VhcnRoOiA1LjUsXG4gICAgaW1hZ2luZ0FuZ2xlUmFkOiAyLjQsXG4gICAgaW1hZ2luZ0Rpc3ROb3JtOiAwLjQ1LFxuICAgIGltYWdpbmdPcHRpbWFsTWFzazogMC4yNSxcbiAgICBpbWFnaW5nT3B0aW1hbEV4cG9zdXJlOiAwLjcsXG4gICAgbGVuc1BlYWtEYXk6IDQ4LFxuICAgIGxlbnNUaW1lc2NhbGVEYXlzOiAxNSxcbiAgICBsZW5zQW5vbWFseURheTogNTcsXG4gICAgbGVuc0Fub21hbHlTdHJlbmd0aDogMC44NSxcbiAgICBtaXNzaW9uQnJpZWY6XG4gICAgICAnQSBkaXN0YW50IHN0YXIgdG93YXJkIHRoZSBHYWxhY3RpYyBCdWxnZSBpcyBicmlnaHRlbmluZyBzbW9vdGhseSBkdWUgdG8gZ3Jhdml0YXRpb25hbCBsZW5zaW5nLiBUdW5lIHRoZSBNaWNyb2xlbnNpbmcgd2luZG93IHRvIGlzb2xhdGUgdGhlIGJyaWVmIHBsYW5ldGFyeSBzcGlrZSEnLFxuICAgIHJlYWxXb3JsZENvbnRleHQ6XG4gICAgICAnTWljcm9sZW5zaW5nIGNhbiBzcG90IGljeSBTdXBlci1FYXJ0aHMgMTUsMDAwKyBsaWdodC15ZWFycyBhd2F5XHUyMDE0ZmFyIGJleW9uZCB3aGVyZSBub3JtYWwgdHJhbnNpdHMgb3IgZGlyZWN0IGltYWdpbmcgY2FuIHJlYWNoLicsXG4gICAgZGlzY292ZXJ5U3VtbWFyeTpcbiAgICAgICdNaWNyb2xlbnNpbmcgU3VwZXItRWFydGggZGV0ZWN0ZWQhIEEgY3Jpc3AgY2F1c3RpYyBmbGFzaCBiZXRyYXllZCBNaXJhZ2UtTDEgcmlkaW5nIGl0cyBob3N0IHN0YXJcdTIwMTlzIGdyYXZpdHkgbGVucy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdidWwtODE1JyxcbiAgICBjb2RlOiAnQlVMLTgxNScsXG4gICAgc3Rhck5hbWU6ICdaZXBoeXJhLTgxNScsXG4gICAgcGxhbmV0TmFtZTogJ1plcGh5cmEtZScsXG4gICAgc2VjdG9yOiAzLFxuICAgIG1hcFg6IDAuODQsXG4gICAgbWFwWTogMC41NixcbiAgICBzdGFyQ29sb3I6ICcjY2ZmYWZlJyxcbiAgICBzdGFyVHlwZTogJ0EyViBMdW1pbm91cyBTdGFyJyxcbiAgICBkaXN0YW5jZUx5OiAxNzUsXG4gICAgYXJjaGV0eXBlOiAnd2lkZV9naWFudCcsXG4gICAgaXNGYWxzZVBvc2l0aXZlOiBmYWxzZSxcbiAgICBwcmltYXJ5SW5zdHJ1bWVudDogJ2ltYWdpbmcnLFxuICAgIHJld2FyZEdyYW50czogMTY1LFxuICAgIG9yYml0YWxQZXJpb2REYXlzOiAxMS40LFxuICAgIHRyYW5zaXREZXB0aFBjdDogMC4wMyxcbiAgICBydkFtcGxpdHVkZU1zOiAxNCxcbiAgICBydlBoYXNlRGVnOiAxMCxcbiAgICBwbGFuZXRSYWRpdXNFYXJ0aDogOS42LFxuICAgIHBsYW5ldE1hc3NFYXJ0aDogMjYwLFxuICAgIGltYWdpbmdBbmdsZVJhZDogMy44NSxcbiAgICBpbWFnaW5nRGlzdE5vcm06IDAuNDIsXG4gICAgaW1hZ2luZ09wdGltYWxNYXNrOiAwLjIxLFxuICAgIGltYWdpbmdPcHRpbWFsRXhwb3N1cmU6IDAuODQsXG4gICAgbGVuc1BlYWtEYXk6IDUwLFxuICAgIGxlbnNUaW1lc2NhbGVEYXlzOiAxNCxcbiAgICBsZW5zQW5vbWFseURheTogNTUsXG4gICAgbGVuc0Fub21hbHlTdHJlbmd0aDogMC41LFxuICAgIG1pc3Npb25CcmllZjpcbiAgICAgICdBIHZlcnkgYnJpZ2h0IHN0YXIgd2l0aCBhIHN1c3BlY3RlZCBwbGFuZXQgdHVja2VkIGNsb3NlciB0byB0aGUgZ2xhcmUgaGFsby4gQ2VudGVyIHRoZSBDb3JvbmFncmFwaCBjYXJlZnVsbHkgYW5kIGRpYWwgaW4gaGlnaCBpbmZyYXJlZCBleHBvc3VyZSEnLFxuICAgIHJlYWxXb3JsZENvbnRleHQ6XG4gICAgICAnQWRhcHRpdmUgT3B0aWNzIG1pcnJvcnMgZmxleCBodW5kcmVkcyBvZiB0aW1lcyBwZXIgc2Vjb25kIHRvIGNhbmNlbCBFYXJ0aFx1MjAxOXMgdHdpbmtsaW5nIGF0bW9zcGhlcmUgYW5kIHJldmVhbCBmYWludCBwbGFuZXRzIGNsb3NlIHRvIHRoZWlyIHN0YXIuJyxcbiAgICBkaXNjb3ZlcnlTdW1tYXJ5OlxuICAgICAgJ0RpcmVjdGx5IEltYWdlZCBJY2UgR2lhbnQhIFByZWNpc2lvbiBnbGFyZSBtYXNraW5nIHVudmVpbGVkIFplcGh5cmEtZSBnbG93aW5nIGluIHRoZSBvdXRlciBoYWxvLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2J1bC05MDknLFxuICAgIGNvZGU6ICdCVUwtOTA5JyxcbiAgICBzdGFyTmFtZTogJ0RlZXAgRmllbGQgOTA5JyxcbiAgICBwbGFuZXROYW1lOiAnTnl4LTAgKFJvZ3VlKScsXG4gICAgc2VjdG9yOiAzLFxuICAgIG1hcFg6IDAuNzYsXG4gICAgbWFwWTogMC43OCxcbiAgICBzdGFyQ29sb3I6ICcjZGRkNmZlJyxcbiAgICBzdGFyVHlwZTogJ0JhY2tncm91bmQgRmllbGQgU3RhcicsXG4gICAgZGlzdGFuY2VMeTogOTgwMCxcbiAgICBhcmNoZXR5cGU6ICdyb2d1ZV93b3JsZCcsXG4gICAgaXNGYWxzZVBvc2l0aXZlOiBmYWxzZSxcbiAgICBwcmltYXJ5SW5zdHJ1bWVudDogJ21pY3JvbGVuc2luZycsXG4gICAgcmV3YXJkR3JhbnRzOiAxOTAsXG4gICAgb3JiaXRhbFBlcmlvZERheXM6IDAsXG4gICAgdHJhbnNpdERlcHRoUGN0OiAwLFxuICAgIHJ2QW1wbGl0dWRlTXM6IDAsXG4gICAgcnZQaGFzZURlZzogMCxcbiAgICBwbGFuZXRSYWRpdXNFYXJ0aDogNC4yLFxuICAgIHBsYW5ldE1hc3NFYXJ0aDogMTgsXG4gICAgaW1hZ2luZ0FuZ2xlUmFkOiAxLjAsXG4gICAgaW1hZ2luZ0Rpc3ROb3JtOiAwLjUsXG4gICAgaW1hZ2luZ09wdGltYWxNYXNrOiAwLjI1LFxuICAgIGltYWdpbmdPcHRpbWFsRXhwb3N1cmU6IDAuNyxcbiAgICBsZW5zUGVha0RheTogNjIsXG4gICAgbGVuc1RpbWVzY2FsZURheXM6IDYuNSxcbiAgICBsZW5zQW5vbWFseURheTogNjIsXG4gICAgbGVuc0Fub21hbHlTdHJlbmd0aDogMC45NSxcbiAgICBpc1JvZ3VlTGVuczogdHJ1ZSxcbiAgICBtaXNzaW9uQnJpZWY6XG4gICAgICAnQSBzdWRkZW4sIHVsdHJhLWJyaWVmIGJyaWdodGVuaW5nIHNwaWtlIHdpdGggbm8gaG9zdCBzdGFyIGN1cnZlISBOYXJyb3cgeW91ciBNaWNyb2xlbnNpbmcgdGltZSB3aW5kb3cgdG8gY2FwdHVyZSBhIGZyZWUtZmxvYXRpbmcgUm9ndWUgUGxhbmV0IScsXG4gICAgcmVhbFdvcmxkQ29udGV4dDpcbiAgICAgICdSb2d1ZSBwbGFuZXRzIGVtaXQgYWxtb3N0IG5vIGxpZ2h0LCBzbyBhIGJyaWVmIDFcdTIwMTMyIGRheSBncmF2aXRhdGlvbmFsIG1pY3JvbGVuc2luZyBmbGFzaCBpcyBvZnRlbiB0aGUgb25seSB3YXkgaHVtYW5zIGNhbiBldmVyIGRldGVjdCB0aGVtLicsXG4gICAgZGlzY292ZXJ5U3VtbWFyeTpcbiAgICAgICdDb25maXJtZWQgUm9ndWUgV29ybGQhIE55eC0wIGRyaWZ0cyBhbG9uZSB0aHJvdWdoIHRoZSBkYXJrIE1pbGt5IFdheSwgcmV2ZWFsZWQgb25seSBieSBFaW5zdGVpblx1MjAxOXMgZ3Jhdml0eSBsZW5zLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgVVBHUkFERVM6IFVwZ3JhZGVEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAnZGVub2lzZV9ib29zdCcsXG4gICAgbmFtZTogJ0NyeW9nZW5pYyBOb2lzZSBGaWx0ZXInLFxuICAgIGNvc3Q6IDEyMCxcbiAgICBpY29uOiAnXHUyNzQ0XHVGRTBGJyxcbiAgICBkZXNjcmlwdGlvbjogJ0Nvb2xzIG9ic2VydmF0b3J5IENDRCBzZW5zb3JzIHRvIGN1dCByYW5kb20gcGhvdG9uIHN0YXRpYyBieSAzNSUgb24gVHJhbnNpdCAmIE1pY3JvbGVuc2luZyBjdXJ2ZXMuJyxcbiAgICBlZmZlY3RMYWJlbDogJyszNSUgU2lnbmFsIENsYXJpdHknLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzZWN0b3JfMicsXG4gICAgbmFtZTogJ1ZlbGEgRGVlcCBTdXJ2ZXkgUGVybWl0JyxcbiAgICBjb3N0OiAxNTAsXG4gICAgaWNvbjogJ1x1RDgzRFx1RERGQVx1RkUwRicsXG4gICAgZGVzY3JpcHRpb246ICdVbmxvY2tzIFNlY3RvciAyIHN0YXJzLCBpbmNsdWRpbmcgRGlyZWN0IEltYWdpbmcgY29yb25hZ3JhcGggdGFyZ2V0cyBhbmQgZHVhbC1pbnN0cnVtZW50IGNyb3NzLXZhbGlkYXRpb24uJyxcbiAgICBlZmZlY3RMYWJlbDogJ1VubG9ja3MgU2VjdG9yIDIgKDMgU3RhcnMpJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3BlY3Ryb19sb2NrJyxcbiAgICBuYW1lOiAnTGFzZXIgRnJlcXVlbmN5IENvbWInLFxuICAgIGNvc3Q6IDE0MCxcbiAgICBpY29uOiAnXHVEODNDXHVERjA4JyxcbiAgICBkZXNjcmlwdGlvbjogJ0NhbGlicmF0ZXMgdGhlIFJhZGlhbCBWZWxvY2l0eSBzcGVjdHJvZ3JhcGggZm9yIHVsdHJhLXNoYXJwIERvcHBsZXIgbGluZXMgYW5kIHdpZGVyIHNpZ25hbCBsb2NrLicsXG4gICAgZWZmZWN0TGFiZWw6ICcrMzAlIERvcHBsZXIgTG9jayBBc3Npc3QnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhZGFwdGl2ZV9vcHRpY3MnLFxuICAgIG5hbWU6ICdBZGFwdGl2ZSBPcHRpY3MgTWlycm9yJyxcbiAgICBjb3N0OiAxNjAsXG4gICAgaWNvbjogJ1x1RDgzRFx1REQyRCcsXG4gICAgZGVzY3JpcHRpb246ICdEZWZvcm1hYmxlIG1pcnJvciBjYW5jZWxzIHN0YXJsaWdodCBzcGVja2xlIG5vaXNlLCBtYWtpbmcgZmFpbnQgZGlyZWN0bHktaW1hZ2VkIHBsYW5ldHMgc2hpbmUgYnJpZ2h0ZXIuJyxcbiAgICBlZmZlY3RMYWJlbDogJ0Jvb3N0cyBDb3JvbmFncmFwaCBDb250cmFzdCcsXG4gICAgcmVxdWlyZXM6ICdzZWN0b3JfMicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NlY3Rvcl8zJyxcbiAgICBuYW1lOiAnR2FsYWN0aWMgQnVsZ2UgR3JhbnQnLFxuICAgIGNvc3Q6IDI4MCxcbiAgICBpY29uOiAnXHUyNzI4JyxcbiAgICBkZXNjcmlwdGlvbjogJ1VubG9ja3MgU2VjdG9yIDMgZGVlcC1maWVsZCB0YXJnZXRzLCBpbmNsdWRpbmcgR3Jhdml0YXRpb25hbCBNaWNyb2xlbnNpbmcgYW5kIFJvZ3VlIFBsYW5ldCBodW50aW5nLicsXG4gICAgZWZmZWN0TGFiZWw6ICdVbmxvY2tzIFNlY3RvciAzICgzIFN0YXJzKScsXG4gICAgcmVxdWlyZXM6ICdzZWN0b3JfMicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IE1lbnRvck1lc3NhZ2VbXSA9IFtcbiAge1xuICAgIGlkOiAndHV0XzEnLFxuICAgIHRpdGxlOiAnV2VsY29tZSB0byBTdGFybGlnaHQgTGFiIScsXG4gICAgYmFkZ2U6ICdPTkJPQVJESU5HIDEgLyAzJyxcbiAgICBib2R5OiAnSVx1MjAxOW0gRHIuIE9yaW9uIFZhbmNlLiBEaXN0YW50IGV4b3BsYW5ldHMgYXJlIHRvbyBzbWFsbCBhbmQgZmFpbnQgdG8gc2VlIHdpdGggb3JkaW5hcnkgdGVsZXNjb3Blc1x1MjAxNHNvIGFzdHJvbm9tZXJzIGJlY29tZSBjb3NtaWMgZGV0ZWN0aXZlcywgcmVhZGluZyB0aW55IGNsdWVzIGhpZGRlbiBpbiBzdGFybGlnaHQhJyxcbiAgICB0aXA6ICdSaWdodCBub3cgd2VcdTIwMTlyZSBhaW1pbmcgYXQgQ3lnbnVzLTEwMSB1c2luZyBUcmFuc2l0IFBob3RvbWV0cnkuIE5vdGljZSB0aGUgZ2xvd2luZyBsaWdodCBjdXJ2ZSBncmFwaCBiZWxvdzogaXQgdHJhY2tzIHRoZSBzdGFyXHUyMDE5cyBicmlnaHRuZXNzIG92ZXIgdGltZS4nLFxuICAgIGhpZ2hsaWdodFRlcm1zOiBbJ3RyYW5zaXQnLCAnbGlnaHRfY3VydmUnXSxcbiAgICBhY3Rpb25MYWJlbDogJ05leHQ6IFJlYWQgdGhlIERpcCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3R1dF8yJyxcbiAgICB0aXRsZTogJ0ZpbHRlciBTdGF0aWMgJiBGb2xkIHRoZSBPcmJpdCcsXG4gICAgYmFkZ2U6ICdPTkJPQVJESU5HIDIgLyAzJyxcbiAgICBib2R5OiAnUmF3IHRlbGVzY29wZSBkYXRhIGlzIG5vaXN5ISBTbGlkZSBcIk5vaXNlIEZpbHRlclwiIHVwIHRvIGNhbG0gdGhlIHN0YXRpYywgdGhlbiB0dW5lIFwiUGVyaW9kIEZvbGRcIiB1bnRpbCB0aGUgcmVwZWF0aW5nIGJyaWdodG5lc3MgZGlwcyBzdGFjayBjbGVhbmx5IGludG8gb25lIGNyaXNwIFUtc2hhcGVkIHZhbGxleS4nLFxuICAgIHRpcDogJ1dhdGNoIHRoZSBTaWduYWwgTG9jayBiYXIgYXQgdGhlIHRvcCBvZiB0aGUgY29uc29sZVx1MjAxNHdoZW4gaXQgdHVybnMgZ2xvd2luZyBlbWVyYWxkIChcdTIyNjUgODUlKSwgeW91IGhhdmUgYSBjb25maXJtZWQgbWF0Y2ghJyxcbiAgICBoaWdobGlnaHRUZXJtczogWydwZXJpb2RfZm9sZGluZycsICdob3RfanVwaXRlciddLFxuICAgIGFjdGlvbkxhYmVsOiAnTmV4dDogTG9nIFlvdXIgRGlzY292ZXJ5JyxcbiAgfSxcbiAge1xuICAgIGlkOiAndHV0XzMnLFxuICAgIHRpdGxlOiAnQ29uZmlybSwgRWFybiBHcmFudHMgJiBFeHBsb3JlIScsXG4gICAgYmFkZ2U6ICdPTkJPQVJESU5HIDMgLyAzJyxcbiAgICBib2R5OiAnT25jZSBTaWduYWwgTG9jayBoaXRzIGVtZXJhbGQsIHByZXNzIFwiQ29uZmlybSBFeG9wbGFuZXRcIiB0byBsb2cgaXQgaW4geW91ciBEaXNjb3ZlcnkgQ2F0YWxvZyBhbmQgZWFybiBSZXNlYXJjaCBHcmFudHMuIFNwZW5kIEdyYW50cyB0byB1bmxvY2sgbmV3IFN0YXIgU2VjdG9ycyBhbmQgcmVhbCBvYnNlcnZhdG9yeSB1cGdyYWRlcyEnLFxuICAgIHRpcDogJ1RhcCBhbnkgZ2xvd2luZyB1bmRlcmxpbmVkIHRlcm1cdTIwMTRvciBvcGVuIHRoZSBHbG9zc2FyeSBhbnl0aW1lXHUyMDE0Zm9yIGtpZC1mcmllbmRseSBleHBsYW5hdGlvbnMuIFJlYWR5IHRvIGZpbmQgeW91ciBmaXJzdCBoaWRkZW4gd29ybGQ/JyxcbiAgICBoaWdobGlnaHRUZXJtczogWydmYWxzZV9wb3NpdGl2ZScsICdjcm9zc192YWxpZGF0aW9uJ10sXG4gICAgYWN0aW9uTGFiZWw6ICdTdGFydCBPYnNlcnZpbmchJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUX1BPUFVQUzogUmVjb3JkPHN0cmluZywgTWVudG9yTWVzc2FnZT4gPSB7XG4gIHJhZGlhbDoge1xuICAgIGlkOiAnY29uY2VwdF9yYWRpYWwnLFxuICAgIHRpdGxlOiAnTmV3IEluc3RydW1lbnQ6IFJhZGlhbCBWZWxvY2l0eScsXG4gICAgYmFkZ2U6ICdET1BQTEVSIFNQRUNUUk9HUkFQSCcsXG4gICAgYm9keTogJ0dyYXZpdHkgcHVsbHMgYm90aCB3YXlzISBBcyBhIHBsYW5ldCBvcmJpdHMsIGl0IHR1Z3MgaXRzIHN0YXIgaW4gYSB0aW55IHJoeXRobWljIHdvYmJsZS4gV2hlbiB0aGUgc3RhciBtb3ZlcyB0b3dhcmQgdXMsIGl0cyBsaWdodCBzaGlmdHMgc2xpZ2h0bHkgYmx1ZTsgbW92aW5nIGF3YXksIGl0IHNoaWZ0cyByZWQuJyxcbiAgICB0aXA6ICdUdW5lIFBlcmlvZCwgV29iYmxlIFNwZWVkLCBhbmQgUGhhc2Ugc28geW91ciBkYXNoZWQgYW1iZXIgY3VydmUgbWF0Y2hlcyB0aGUgZ2xvd2luZyBzdGFybGlnaHQgbWVhc3VyZW1lbnRzIScsXG4gICAgaGlnaGxpZ2h0VGVybXM6IFsncmFkaWFsX3ZlbG9jaXR5JywgJ2RvcHBsZXJfc2hpZnQnXSxcbiAgICBhY3Rpb25MYWJlbDogJ0NhbGlicmF0ZSBTcGVjdHJvZ3JhcGgnLFxuICB9LFxuICBpbWFnaW5nOiB7XG4gICAgaWQ6ICdjb25jZXB0X2ltYWdpbmcnLFxuICAgIHRpdGxlOiAnTmV3IEluc3RydW1lbnQ6IERpcmVjdCBJbWFnaW5nJyxcbiAgICBiYWRnZTogJ0NPUk9OQUdSQVBIIE9QVElDUycsXG4gICAgYm9keTogJ0Egc3RhciBpcyBtaWxsaW9ucyBvZiB0aW1lcyBicmlnaHRlciB0aGFuIGl0cyBwbGFuZXRzLiBBIENvcm9uYWdyYXBoIHBsYWNlcyBhIHByZWNpc2lvbiBjaXJjdWxhciBtYXNrIHJpZ2h0IG92ZXIgdGhlIHN0YXIgdG8gYmxvY2sgaXRzIGJsaW5kaW5nIGdsYXJlIScsXG4gICAgdGlwOiAnRHJhZyB0aGUgZGFyayBjaXJjdWxhciBtYXNrIGRpcmVjdGx5IG9udG8gdGhlIGNlbnRlciBvZiB0aGUgc3RhciwgYWRqdXN0IE1hc2sgU2l6ZSAmIEluZnJhcmVkIEV4cG9zdXJlLCB0aGVuIHRhcCB0aGUgZ2xvd2luZyBmYWludCBwbGFuZXQgdG8gbG9jayBpdCEnLFxuICAgIGhpZ2hsaWdodFRlcm1zOiBbJ2Nvcm9uYWdyYXBoJywgJ2RpcmVjdF9pbWFnaW5nJ10sXG4gICAgYWN0aW9uTGFiZWw6ICdBY3RpdmF0ZSBDb3JvbmFncmFwaCcsXG4gIH0sXG4gIG1pY3JvbGVuc2luZzoge1xuICAgIGlkOiAnY29uY2VwdF9taWNyb2xlbnNpbmcnLFxuICAgIHRpdGxlOiAnTmV3IEluc3RydW1lbnQ6IE1pY3JvbGVuc2luZycsXG4gICAgYmFkZ2U6ICdHUkFWSVRZIExFTlMgU1VSVkVZJyxcbiAgICBib2R5OiAnV2hlbiBhIGZvcmVncm91bmQgc3RhciBvciBwbGFuZXQgZHJpZnRzIGluIGZyb250IG9mIGEgZGlzdGFudCBiYWNrZ3JvdW5kIHN0YXIsIGl0cyBncmF2aXR5IGJlbmRzIGxpZ2h0IGxpa2UgYSBtYWduaWZ5aW5nIGdsYXNzXHUyMDE0Y3JlYXRpbmcgYSB0ZW1wb3JhcnkgYnJpZ2h0bmVzcyBmbGFzaCEnLFxuICAgIHRpcDogJ1NjcnViIHRoZSBUaW1lIFdpbmRvdyB0byBjZW50ZXIgdGhlIG1haW4gYnJpZ2h0ZW5pbmcgY3VydmUsIG5hcnJvdyB0aGUgWm9vbSBTcGFuLCBhbmQgYm9vc3QgQW5vbWFseSBTZW5zaXRpdml0eSB0byBjYXRjaCB0aGUgc2hhcnAgcGxhbmV0YXJ5IHNwaWtlIScsXG4gICAgaGlnaGxpZ2h0VGVybXM6IFsnbWljcm9sZW5zaW5nJywgJ2VpbnN0ZWluX3JpbmcnLCAncm9ndWVfd29ybGQnXSxcbiAgICBhY3Rpb25MYWJlbDogJ01vbml0b3IgR3Jhdml0eSBMZW5zJyxcbiAgfSxcbiAgZmFsc2VfcG9zaXRpdmU6IHtcbiAgICBpZDogJ2NvbmNlcHRfZnAnLFxuICAgIHRpdGxlOiAnV2F0Y2ggT3V0IGZvciBGYWxzZSBQb3NpdGl2ZXMhJyxcbiAgICBiYWRnZTogJ0RBVEEgVkVSSUZJQ0FUSU9OJyxcbiAgICBib2R5OiAnTm90IGV2ZXJ5IGJyaWdodG5lc3MgZGlwIGlzIGEgcGxhbmV0ISBSb3RhdGluZyBtYWduZXRpYyBzdGFyc3BvdHMgY3JlYXRlIHJvbGxpbmcgd2F2ZXMsIGFuZCBFY2xpcHNpbmcgQmluYXJ5IHN0YXJzIG1ha2Ugc2hhcnAgVi1zaGFwZWQgZGlwcyB3aXRoIGFsdGVybmF0aW5nIGRlcHRocy4nLFxuICAgIHRpcDogJ0lmIHRoZSBmb2xkZWQgY3VydmUgc2hvd3Mgcm9sbGluZyB3YXZlcyBvciBzaGFycCBWLXNoYXBlZCBlY2xpcHNlcyBpbnN0ZWFkIG9mIGEgZmxhdC1ib3R0b21lZCBVLXNoYXBlZCBkaXAsIHByZXNzIFwiRmxhZyBGYWxzZSBQb3NpdGl2ZVwiIHRvIGVhcm4geW91ciBncmFudCEnLFxuICAgIGhpZ2hsaWdodFRlcm1zOiBbJ2ZhbHNlX3Bvc2l0aXZlJywgJ3RyYW5zaXQnXSxcbiAgICBhY3Rpb25MYWJlbDogJ0luc3BlY3QgQ2FyZWZ1bGx5JyxcbiAgfSxcbiAgY3Jvc3NfdmFsaWRhdGlvbjoge1xuICAgIGlkOiAnY29uY2VwdF9jdicsXG4gICAgdGl0bGU6ICdSZWFsLVdvcmxkIENyb3NzLVZhbGlkYXRpb24hJyxcbiAgICBiYWRnZTogJ0RVQUwtSU5TVFJVTUVOVCBXT1JLRkxPVycsXG4gICAgYm9keTogJ1Byb2Zlc3Npb25hbCBhc3Ryb25vbWVycyByYXJlbHkgcmVseSBvbiBqdXN0IG9uZSBjbHVlLiBUcmFuc2l0IFBob3RvbWV0cnkgdGVsbHMgdXMgYSBwbGFuZXRcdTIwMTlzIHNpemUgKHJhZGl1cyksIHdoaWxlIFJhZGlhbCBWZWxvY2l0eSByZXZlYWxzIGl0cyBtYXNzIScsXG4gICAgdGlwOiAnRm9yIElnbmlzLTUxOSwgbG9jayB0aGUgc2lnbmFsIGluIFRyYW5zaXQgUGhvdG9tZXRyeSBBTkQgY29uZmlybSBpdCBpbiBSYWRpYWwgVmVsb2NpdHkgdG8gcHVibGlzaCB0aGUgZGlzY292ZXJ5IScsXG4gICAgaGlnaGxpZ2h0VGVybXM6IFsnY3Jvc3NfdmFsaWRhdGlvbicsICdob3RfanVwaXRlciddLFxuICAgIGFjdGlvbkxhYmVsOiAnQmVnaW4gQ3Jvc3MtQ2hlY2snLFxuICB9LFxufTtcbiIsICJpbXBvcnQgdHlwZSB7XG4gIEltYWdpbmdDb250cm9scyxcbiAgSW5zdHJ1bWVudElkLFxuICBNaWNyb2xlbnNpbmdDb250cm9scyxcbiAgUmFkaWFsQ29udHJvbHMsXG4gIFN0YXJUYXJnZXQsXG4gIFRyYW5zaXRDb250cm9scyxcbiAgVXBncmFkZUlkLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTaWduYWxFdmFsdWF0aW9uIHtcbiAgbWF0Y2hQY3Q6IG51bWJlcjsgLy8gMC4uMTAwXG4gIGxvY2tlZDogYm9vbGVhbjtcbiAgc3RhdHVzVGV4dDogc3RyaW5nO1xuICBoaW50VGV4dDogc3RyaW5nO1xuICBpc1dyb25nSW5zdHJ1bWVudDogYm9vbGVhbjtcbiAgcGxhbmV0VmlzaWJpbGl0eTogbnVtYmVyOyAvLyAwLi4xIGZvciBpbWFnaW5nXG4gIG1lYXN1cmVkVmFsdWVMYWJlbDogc3RyaW5nO1xufVxuXG4vLyBEZXRlcm1pbmlzdGljIHBzZXVkby1yYW5kb20gbm9pc2Ugc28gY3VydmVzIHNoaW1tZXIgc21vb3RobHkgd2l0aG91dCBjaGFvdGljIGp1bXBpbmdcbmV4cG9ydCBmdW5jdGlvbiBoYXNoTm9pc2Uoc2VlZDogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgeCA9IE1hdGguc2luKHNlZWQgKiAxMjcuMSArIDMxMS43KSAqIDQzNzU4LjU0NTMxMjM7XG4gIHJldHVybiAoeCAtIE1hdGguZmxvb3IoeCkpICogMiAtIDE7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0luc3RydW1lbnRSZWxldmFudCh0YXJnZXQ6IFN0YXJUYXJnZXQsIGluc3Q6IEluc3RydW1lbnRJZCk6IGJvb2xlYW4ge1xuICByZXR1cm4gdGFyZ2V0LnByaW1hcnlJbnN0cnVtZW50ID09PSBpbnN0IHx8IHRhcmdldC5zZWNvbmRhcnlJbnN0cnVtZW50ID09PSBpbnN0O1xufVxuXG4vKipcbiAqIENvbXB1dGUgdHJhbnNpdCBmbHV4IGF0IG9yYml0YWwgcGhhc2UgcGhpIGluIFswLCAxKSAoMC41ID0gbWlkLXRyYW5zaXQpLlxuICogUmV0dXJucyBub3JtYWxpemVkIGZsdXggYXJvdW5kIDEuMCAoZS5nLiAwLjk4NSBkdXJpbmcgZGlwKS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVUcmFuc2l0Rmx1eCh0YXJnZXQ6IFN0YXJUYXJnZXQsIHBoYXNlOiBudW1iZXIpOiBudW1iZXIge1xuICBpZiAoIWlzSW5zdHJ1bWVudFJlbGV2YW50KHRhcmdldCwgJ3RyYW5zaXQnKSkge1xuICAgIHJldHVybiAxLjA7XG4gIH1cbiAgY29uc3QgZGVwdGggPSB0YXJnZXQudHJhbnNpdERlcHRoUGN0IC8gMTAwO1xuICBjb25zdCBkaXN0ID0gTWF0aC5hYnMocGhhc2UgLSAwLjUpO1xuXG4gIGlmICh0YXJnZXQuaXNGYWxzZVBvc2l0aXZlICYmIHRhcmdldC5mYWxzZVBvc2l0aXZlS2luZCA9PT0gJ3N0YXJzcG90Jykge1xuICAgIC8vIFNsb3cgcm9sbGluZyBzaW51c29pZGFsIG1vZHVsYXRpb24gZnJvbSByb3RhdGluZyBzdGFyc3BvdHMgKG5vdCBhIGNyaXNwIGZsYXQtYm90dG9tIFUpXG4gICAgcmV0dXJuIDEuMCAtIGRlcHRoICogMC41NSAqICgwLjUgKyAwLjUgKiBNYXRoLmNvcygocGhhc2UgLSAwLjUpICogTWF0aC5QSSAqIDIpKTtcbiAgfVxuXG4gIGlmICh0YXJnZXQuaXNGYWxzZVBvc2l0aXZlICYmIHRhcmdldC5mYWxzZVBvc2l0aXZlS2luZCA9PT0gJ2VjbGlwc2luZ19iaW5hcnknKSB7XG4gICAgLy8gU2hhcnAgVi1zaGFwZWQgcHJpbWFyeSBlY2xpcHNlIGF0IDAuNSArIHNoYWxsb3dlciBWLXNoYXBlZCBzZWNvbmRhcnkgZWNsaXBzZSBhdCAwLjAvMS4wXG4gICAgY29uc3QgcHJpbWFyeVYgPSBkaXN0IDwgMC4wODUgPyBkZXB0aCAqICgxIC0gZGlzdCAvIDAuMDg1KSA6IDA7XG4gICAgY29uc3Qgc2VjRGlzdCA9IE1hdGgubWluKHBoYXNlLCAxIC0gcGhhc2UpO1xuICAgIGNvbnN0IHNlY29uZGFyeVYgPSBzZWNEaXN0IDwgMC4wNyA/IGRlcHRoICogMC40MiAqICgxIC0gc2VjRGlzdCAvIDAuMDcpIDogMDtcbiAgICByZXR1cm4gMS4wIC0gcHJpbWFyeVYgLSBzZWNvbmRhcnlWO1xuICB9XG5cbiAgLy8gUmVhbCBleG9wbGFuZXQ6IGNyaXNwIGZsYXQtYm90dG9tZWQgVS1zaGFwZWQgZGlwIChpbmdyZXNzL2VncmVzcyArIGZsYXQgZmxvb3IpXG4gIGNvbnN0IGhhbGZXaWR0aCA9IDAuMDg4O1xuICBjb25zdCBmbGF0SGFsZiA9IDAuMDU2O1xuICBpZiAoZGlzdCA8PSBmbGF0SGFsZikge1xuICAgIHJldHVybiAxLjAgLSBkZXB0aDtcbiAgfVxuICBpZiAoZGlzdCA8IGhhbGZXaWR0aCkge1xuICAgIGNvbnN0IHQgPSAoZGlzdCAtIGZsYXRIYWxmKSAvIChoYWxmV2lkdGggLSBmbGF0SGFsZik7XG4gICAgLy8gU21vb3RoIGNvc2luZSBsaW1iIGRhcmtlbmluZyBpbmdyZXNzL2VncmVzc1xuICAgIGNvbnN0IHNtb290aCA9IDAuNSAqICgxICsgTWF0aC5jb3ModCAqIE1hdGguUEkpKTtcbiAgICByZXR1cm4gMS4wIC0gZGVwdGggKiBzbW9vdGg7XG4gIH1cbiAgcmV0dXJuIDEuMDtcbn1cblxuLyoqXG4gKiBDb21wdXRlIFJhZGlhbCBWZWxvY2l0eSAobS9zKSBhdCB0aW1lIHQgKGluIGRheXMpLlxuICovXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZVJhZGlhbFZlbG9jaXR5KFxuICBwZXJpb2REYXlzOiBudW1iZXIsXG4gIGFtcGxpdHVkZU1zOiBudW1iZXIsXG4gIHBoYXNlRGVnOiBudW1iZXIsXG4gIHREYXlzOiBudW1iZXIsXG4pOiBudW1iZXIge1xuICBpZiAocGVyaW9kRGF5cyA8PSAwIHx8IGFtcGxpdHVkZU1zIDw9IDApIHJldHVybiAwO1xuICBjb25zdCByYWQgPSAoMiAqIE1hdGguUEkgKiB0RGF5cykgLyBwZXJpb2REYXlzICsgKHBoYXNlRGVnICogTWF0aC5QSSkgLyAxODA7XG4gIHJldHVybiBhbXBsaXR1ZGVNcyAqIE1hdGguc2luKHJhZCk7XG59XG5cbi8qKlxuICogQ29tcHV0ZSBQYWN6eW5za2kgR3Jhdml0YXRpb25hbCBNaWNyb2xlbnNpbmcgbWFnbmlmaWNhdGlvbiBjdXJ2ZSArIHBsYW5ldGFyeSBjYXVzdGljIHNwaWtlLlxuICovXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZU1pY3JvbGVuc2luZ01hZyh0YXJnZXQ6IFN0YXJUYXJnZXQsIGRheTogbnVtYmVyKToge1xuICB0b3RhbE1hZzogbnVtYmVyO1xuICBiYXNlTWFnOiBudW1iZXI7XG4gIGFub21hbHlNYWc6IG51bWJlcjtcbn0ge1xuICBpZiAoIWlzSW5zdHJ1bWVudFJlbGV2YW50KHRhcmdldCwgJ21pY3JvbGVuc2luZycpKSB7XG4gICAgcmV0dXJuIHsgdG90YWxNYWc6IDEuMCwgYmFzZU1hZzogMS4wLCBhbm9tYWx5TWFnOiAwIH07XG4gIH1cbiAgY29uc3QgdDAgPSB0YXJnZXQubGVuc1BlYWtEYXk7XG4gIGNvbnN0IHRFID0gTWF0aC5tYXgoMiwgdGFyZ2V0LmxlbnNUaW1lc2NhbGVEYXlzKTtcbiAgY29uc3QgdTAgPSB0YXJnZXQuaXNSb2d1ZUxlbnMgPyAwLjI4IDogMC4zNTtcbiAgY29uc3QgdGF1ID0gKGRheSAtIHQwKSAvIHRFO1xuICBjb25zdCB1ID0gTWF0aC5zcXJ0KHUwICogdTAgKyB0YXUgKiB0YXUpO1xuICBjb25zdCBiYXNlTWFnID0gKHUgKiB1ICsgMikgLyAodSAqIE1hdGguc3FydCh1ICogdSArIDQpKTtcblxuICBpZiAodGFyZ2V0LmlzUm9ndWVMZW5zKSB7XG4gICAgLy8gUm9ndWUgd29ybGQgSVMgdGhlIHNob3J0IHNoYXJwIHNpbmdsZS1sZW5zIGZsYXNoIGl0c2VsZlxuICAgIHJldHVybiB7IHRvdGFsTWFnOiBiYXNlTWFnLCBiYXNlTWFnOiAxLjAsIGFub21hbHlNYWc6IGJhc2VNYWcgLSAxLjAgfTtcbiAgfVxuXG4gIC8vIFBsYW5ldGFyeSBjYXVzdGljIHBlcnR1cmJhdGlvbiByaWRpbmcgb24gdGhlIGhvc3Qgc3RhcidzIHNtb290aCBsZW5zIGN1cnZlXG4gIGNvbnN0IGR0ID0gZGF5IC0gdGFyZ2V0LmxlbnNBbm9tYWx5RGF5O1xuICBjb25zdCBzaWdtYSA9IDEuNDU7XG4gIGNvbnN0IGFub21hbHlNYWcgPSB0YXJnZXQubGVuc0Fub21hbHlTdHJlbmd0aCAqIDEuNDUgKiBNYXRoLmV4cCgtKGR0ICogZHQpIC8gKDIgKiBzaWdtYSAqIHNpZ21hKSk7XG4gIHJldHVybiB7XG4gICAgdG90YWxNYWc6IGJhc2VNYWcgKyBhbm9tYWx5TWFnLFxuICAgIGJhc2VNYWcsXG4gICAgYW5vbWFseU1hZyxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlSW5zdHJ1bWVudChcbiAgdGFyZ2V0OiBTdGFyVGFyZ2V0LFxuICBpbnN0OiBJbnN0cnVtZW50SWQsXG4gIHRyYW5zaXQ6IFRyYW5zaXRDb250cm9scyxcbiAgcmFkaWFsOiBSYWRpYWxDb250cm9scyxcbiAgaW1hZ2luZzogSW1hZ2luZ0NvbnRyb2xzLFxuICBtaWNybzogTWljcm9sZW5zaW5nQ29udHJvbHMsXG4gIHVwZ3JhZGVzOiBVcGdyYWRlSWRbXSxcbik6IFNpZ25hbEV2YWx1YXRpb24ge1xuICBjb25zdCByZWxldmFudCA9IGlzSW5zdHJ1bWVudFJlbGV2YW50KHRhcmdldCwgaW5zdCk7XG4gIGNvbnN0IGhhc0Rlbm9pc2UgPSB1cGdyYWRlcy5pbmNsdWRlcygnZGVub2lzZV9ib29zdCcpO1xuICBjb25zdCBoYXNTcGVjdHJvID0gdXBncmFkZXMuaW5jbHVkZXMoJ3NwZWN0cm9fbG9jaycpO1xuICBjb25zdCBoYXNBTyA9IHVwZ3JhZGVzLmluY2x1ZGVzKCdhZGFwdGl2ZV9vcHRpY3MnKTtcblxuICBpZiAoIXJlbGV2YW50KSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIG1hdGNoUGN0OiAxMixcbiAgICAgIGxvY2tlZDogZmFsc2UsXG4gICAgICBzdGF0dXNUZXh0OiAnTk8gU0lHTkFMIERFVEVDVEVEJyxcbiAgICAgIGhpbnRUZXh0OiBgVGhpcyBpbnN0cnVtZW50IGNhbm5vdCBkZXRlY3QgJHt0YXJnZXQuc3Rhck5hbWV9J3MgaGlkZGVuIHdvcmxkLiBUcnkgc3dpdGNoaW5nIHRvIGFub3RoZXIgY29uc29sZSFgLFxuICAgICAgaXNXcm9uZ0luc3RydW1lbnQ6IHRydWUsXG4gICAgICBwbGFuZXRWaXNpYmlsaXR5OiAwLFxuICAgICAgbWVhc3VyZWRWYWx1ZUxhYmVsOiAnRmxhdCBiYXNlbGluZScsXG4gICAgfTtcbiAgfVxuXG4gIGlmIChpbnN0ID09PSAndHJhbnNpdCcpIHtcbiAgICBjb25zdCBwZXJpb2RFcnIgPSBNYXRoLmFicyh0cmFuc2l0LnBlcmlvZEZvbGQgLSB0YXJnZXQub3JiaXRhbFBlcmlvZERheXMpO1xuICAgIGNvbnN0IHBlcmlvZFRvbGVyYW5jZSA9IGhhc0Rlbm9pc2UgPyAwLjQyIDogMC4zO1xuICAgIGNvbnN0IHBlcmlvZFNjb3JlID0gTWF0aC5tYXgoMCwgMSAtIHBlcmlvZEVyciAvIDIuMik7XG4gICAgY29uc3QgZGVub2lzZVNjb3JlID0gTWF0aC5taW4oMSwgKHRyYW5zaXQuZGVub2lzZSArIChoYXNEZW5vaXNlID8gMjIgOiAwKSkgLyA3OCk7XG4gICAgY29uc3QgcmF3TWF0Y2ggPSAocGVyaW9kU2NvcmUgKiAwLjcyICsgZGVub2lzZVNjb3JlICogMC4yOCkgKiAxMDA7XG4gICAgY29uc3QgbWF0Y2hQY3QgPSBNYXRoLnJvdW5kKE1hdGgubWluKDEwMCwgTWF0aC5tYXgoMCwgcmF3TWF0Y2gpKSk7XG4gICAgY29uc3QgbG9ja2VkID0gcGVyaW9kRXJyIDw9IHBlcmlvZFRvbGVyYW5jZSAmJiB0cmFuc2l0LmRlbm9pc2UgPj0gKGhhc0Rlbm9pc2UgPyAzNSA6IDUyKTtcblxuICAgIGxldCBoaW50ID0gJ1JhaXNlIE5vaXNlIEZpbHRlciB0byBjYWxtIHN0YXRpYywgdGhlbiB0dW5lIFBlcmlvZCBGb2xkIHVudGlsIGRpcHMgYWxpZ24gYXQgY2VudGVyLic7XG4gICAgaWYgKHRyYW5zaXQuZGVub2lzZSA8IChoYXNEZW5vaXNlID8gMzUgOiA1MikpIHtcbiAgICAgIGhpbnQgPSAnSW5jcmVhc2UgTm9pc2UgRmlsdGVyIHRvIGNsZWFyIHRlbGVzY29wZSBwaG90b24gc3RhdGljLic7XG4gICAgfSBlbHNlIGlmIChwZXJpb2RFcnIgPiBwZXJpb2RUb2xlcmFuY2UpIHtcbiAgICAgIGhpbnQgPVxuICAgICAgICB0cmFuc2l0LnBlcmlvZEZvbGQgPCB0YXJnZXQub3JiaXRhbFBlcmlvZERheXNcbiAgICAgICAgICA/ICdGb2xkZWQgZGlwcyBhcmUgbWlzYWxpZ25lZFx1MjAxNHRyeSBhIHNsaWdodGx5IExPTkdFUiBvcmJpdGFsIHBlcmlvZC4nXG4gICAgICAgICAgOiAnRm9sZGVkIGRpcHMgYXJlIG1pc2FsaWduZWRcdTIwMTR0cnkgYSBzbGlnaHRseSBTSE9SVEVSIG9yYml0YWwgcGVyaW9kLic7XG4gICAgfSBlbHNlIGlmICh0YXJnZXQuaXNGYWxzZVBvc2l0aXZlKSB7XG4gICAgICBoaW50ID1cbiAgICAgICAgdGFyZ2V0LmZhbHNlUG9zaXRpdmVLaW5kID09PSAnc3RhcnNwb3QnXG4gICAgICAgICAgPyAnTm90aWNlIHRoZSByb2xsaW5nIHNpbmUgd2F2ZSAobm90IGEgZmxhdCBVLWRpcCkhIEZsYWcgdGhpcyBhcyBhIEZhbHNlIFBvc2l0aXZlLidcbiAgICAgICAgICA6ICdOb3RpY2UgdGhlIHNoYXJwIFYtc2hhcGVkIHByaW1hcnkgJiBzZWNvbmRhcnkgZWNsaXBzZXMhIEZsYWcgdGhpcyBhcyBhIEZhbHNlIFBvc2l0aXZlLic7XG4gICAgfSBlbHNlIHtcbiAgICAgIGhpbnQgPSAnQ3Jpc3AgZmxhdC1ib3R0b21lZCBVLWRpcCBsb2NrZWQhIENvbmZpcm0geW91ciBleG9wbGFuZXQgZGlzY292ZXJ5Lic7XG4gICAgfVxuXG4gICAgcmV0dXJuIHtcbiAgICAgIG1hdGNoUGN0OiBsb2NrZWQgPyBNYXRoLm1heChtYXRjaFBjdCwgOTIpIDogTWF0aC5taW4obWF0Y2hQY3QsIDg0KSxcbiAgICAgIGxvY2tlZCxcbiAgICAgIHN0YXR1c1RleHQ6IGxvY2tlZFxuICAgICAgICA/IHRhcmdldC5pc0ZhbHNlUG9zaXRpdmVcbiAgICAgICAgICA/ICdBTk9NQUxZIFJFU09MVkVEIFx1MjAxNCBJTlNQRUNUIFNIQVBFJ1xuICAgICAgICAgIDogJ1RSQU5TSVQgU0lHTkFMIExPQ0tFRCdcbiAgICAgICAgOiAnVFVOSU5HIFBIT1RPTUVURVIuLi4nLFxuICAgICAgaGludFRleHQ6IGhpbnQsXG4gICAgICBpc1dyb25nSW5zdHJ1bWVudDogZmFsc2UsXG4gICAgICBwbGFuZXRWaXNpYmlsaXR5OiAwLFxuICAgICAgbWVhc3VyZWRWYWx1ZUxhYmVsOiBgRGlwOiAke3RhcmdldC50cmFuc2l0RGVwdGhQY3QudG9GaXhlZCgyKX0lIHwgUCBcdTIyNDggJHt0cmFuc2l0LnBlcmlvZEZvbGQudG9GaXhlZCgxKX1kYCxcbiAgICB9O1xuICB9XG5cbiAgaWYgKGluc3QgPT09ICdyYWRpYWwnKSB7XG4gICAgY29uc3QgcFRvbCA9IGhhc1NwZWN0cm8gPyAwLjUgOiAwLjM2O1xuICAgIGNvbnN0IGFUb2wgPSBoYXNTcGVjdHJvID8gMjggOiAyMDtcbiAgICBjb25zdCBwaFRvbCA9IGhhc1NwZWN0cm8gPyAzNCA6IDI0O1xuXG4gICAgY29uc3QgcEVyciA9IE1hdGguYWJzKHJhZGlhbC5wZXJpb2RNYXRjaCAtIHRhcmdldC5vcmJpdGFsUGVyaW9kRGF5cyk7XG4gICAgY29uc3QgYUVyciA9IE1hdGguYWJzKHJhZGlhbC5hbXBsaXR1ZGVNYXRjaCAtIHRhcmdldC5ydkFtcGxpdHVkZU1zKTtcbiAgICBsZXQgcGhEaWZmID0gTWF0aC5hYnMocmFkaWFsLnBoYXNlU2hpZnQgLSB0YXJnZXQucnZQaGFzZURlZykgJSAzNjA7XG4gICAgaWYgKHBoRGlmZiA+IDE4MCkgcGhEaWZmID0gMzYwIC0gcGhEaWZmO1xuXG4gICAgY29uc3QgcFNjb3JlID0gTWF0aC5tYXgoMCwgMSAtIHBFcnIgLyAzLjApO1xuICAgIGNvbnN0IGFTY29yZSA9IE1hdGgubWF4KDAsIDEgLSBhRXJyIC8gMTEwKTtcbiAgICBjb25zdCBwaFNjb3JlID0gTWF0aC5tYXgoMCwgMSAtIHBoRGlmZiAvIDEyMCk7XG5cbiAgICBjb25zdCBtYXRjaFBjdCA9IE1hdGgucm91bmQoKHBTY29yZSAqIDAuNDIgKyBhU2NvcmUgKiAwLjMyICsgcGhTY29yZSAqIDAuMjYpICogMTAwKTtcbiAgICBjb25zdCBsb2NrZWQgPSBwRXJyIDw9IHBUb2wgJiYgYUVyciA8PSBhVG9sICYmIHBoRGlmZiA8PSBwaFRvbDtcblxuICAgIGxldCBoaW50ID0gJ01hdGNoIHRoZSBhbWJlciBkYXNoZWQgY3VydmUgdG8gdGhlIGN5YW4gc3RhcmxpZ2h0IHdvYmJsZSBkb3RzLic7XG4gICAgaWYgKHBFcnIgPiBwVG9sKSB7XG4gICAgICBoaW50ID1cbiAgICAgICAgcmFkaWFsLnBlcmlvZE1hdGNoIDwgdGFyZ2V0Lm9yYml0YWxQZXJpb2REYXlzXG4gICAgICAgICAgPyAnWW91ciB3YXZlIGN5Y2xlcyB0b28gZmFzdFx1MjAxNGluY3JlYXNlIFBlcmlvZCAoZGF5cykuJ1xuICAgICAgICAgIDogJ1lvdXIgd2F2ZSBjeWNsZXMgdG9vIHNsb3dcdTIwMTRkZWNyZWFzZSBQZXJpb2QgKGRheXMpLic7XG4gICAgfSBlbHNlIGlmIChhRXJyID4gYVRvbCkge1xuICAgICAgaGludCA9XG4gICAgICAgIHJhZGlhbC5hbXBsaXR1ZGVNYXRjaCA8IHRhcmdldC5ydkFtcGxpdHVkZU1zXG4gICAgICAgICAgPyAnV29iYmxlIHBlYWtzIGFyZSB0YWxsZXJcdTIwMTRpbmNyZWFzZSBXb2JibGUgU3BlZWQgKG0vcykuJ1xuICAgICAgICAgIDogJ1dvYmJsZSBwZWFrcyBhcmUgc2hvcnRlclx1MjAxNGRlY3JlYXNlIFdvYmJsZSBTcGVlZCAobS9zKS4nO1xuICAgIH0gZWxzZSBpZiAocGhEaWZmID4gcGhUb2wpIHtcbiAgICAgIGhpbnQgPSAnUGVyaW9kICYgaGVpZ2h0IGxvb2sgZ3JlYXQhIFNsaWRlIFBoYXNlIFNoaWZ0IHRvIGFsaWduIHRoZSBwZWFrcyBsZWZ0L3JpZ2h0Lic7XG4gICAgfSBlbHNlIHtcbiAgICAgIGhpbnQgPSAnRG9wcGxlciB3b2JibGUgbG9ja2VkISBDb25maXJtIHRoZSBwbGFuZXRcdTIwMTlzIGdyYXZpdGF0aW9uYWwgc2lnbmF0dXJlLic7XG4gICAgfVxuXG4gICAgcmV0dXJuIHtcbiAgICAgIG1hdGNoUGN0OiBsb2NrZWQgPyBNYXRoLm1heChtYXRjaFBjdCwgOTMpIDogTWF0aC5taW4obWF0Y2hQY3QsIDg0KSxcbiAgICAgIGxvY2tlZCxcbiAgICAgIHN0YXR1c1RleHQ6IGxvY2tlZCA/ICdET1BQTEVSIFdPQkJMRSBMT0NLRUQnIDogJ0FMSUdOSU5HIFNQRUNUUkFMIE1PREVMLi4uJyxcbiAgICAgIGhpbnRUZXh0OiBoaW50LFxuICAgICAgaXNXcm9uZ0luc3RydW1lbnQ6IGZhbHNlLFxuICAgICAgcGxhbmV0VmlzaWJpbGl0eTogMCxcbiAgICAgIG1lYXN1cmVkVmFsdWVMYWJlbDogYEsgXHUyMjQ4ICR7TWF0aC5yb3VuZChyYWRpYWwuYW1wbGl0dWRlTWF0Y2gpfSBtL3MgfCBQIFx1MjI0OCAke3JhZGlhbC5wZXJpb2RNYXRjaC50b0ZpeGVkKDEpfWRgLFxuICAgIH07XG4gIH1cblxuICBpZiAoaW5zdCA9PT0gJ2ltYWdpbmcnKSB7XG4gICAgY29uc3QgY2VudGVyRGlzdCA9IE1hdGguaHlwb3QoaW1hZ2luZy5tYXNrWCwgaW1hZ2luZy5tYXNrWSk7XG4gICAgY29uc3QgYWxpZ25TY29yZSA9IE1hdGgubWF4KDAsIDEgLSBjZW50ZXJEaXN0IC8gMC4yMik7XG4gICAgY29uc3QgcmFkRXJyID0gTWF0aC5hYnMoaW1hZ2luZy5tYXNrUmFkaXVzIC0gdGFyZ2V0LmltYWdpbmdPcHRpbWFsTWFzayk7XG4gICAgY29uc3QgcmFkU2NvcmUgPSBNYXRoLm1heCgwLCAxIC0gcmFkRXJyIC8gMC4xNik7XG4gICAgY29uc3QgZXhwTm9ybSA9IGltYWdpbmcuZXhwb3N1cmUgLyAxMDA7XG4gICAgY29uc3QgZXhwRXJyID0gTWF0aC5hYnMoZXhwTm9ybSAtIHRhcmdldC5pbWFnaW5nT3B0aW1hbEV4cG9zdXJlKTtcbiAgICBjb25zdCBleHBTY29yZSA9IE1hdGgubWF4KDAsIDEgLSBleHBFcnIgLyAwLjQ1KTtcblxuICAgIGNvbnN0IGFvQm9udXMgPSBoYXNBTyA/IDAuMTYgOiAwO1xuICAgIGNvbnN0IHBsYW5ldFZpc2liaWxpdHkgPSBNYXRoLm1pbihcbiAgICAgIDEsXG4gICAgICBNYXRoLm1heCgwLCBhbGlnblNjb3JlICogMC41NSArIHJhZFNjb3JlICogMC4yNSArIGV4cFNjb3JlICogMC4yICsgYW9Cb251cyAtIChjZW50ZXJEaXN0ID4gMC4xNCA/IDAuMzUgOiAwKSksXG4gICAgKTtcblxuICAgIGNvbnN0IHJlYWR5VG9DbGljayA9IHBsYW5ldFZpc2liaWxpdHkgPj0gMC43NjtcbiAgICBjb25zdCBsb2NrZWQgPSByZWFkeVRvQ2xpY2sgJiYgaW1hZ2luZy5wbGFuZXRDbGlja2VkO1xuICAgIGNvbnN0IG1hdGNoUGN0ID0gbG9ja2VkXG4gICAgICA/IDk4XG4gICAgICA6IE1hdGgucm91bmQoTWF0aC5taW4oODQsIHBsYW5ldFZpc2liaWxpdHkgKiA4NCkpO1xuXG4gICAgbGV0IGhpbnQgPSAnRHJhZyB0aGUgZGFyayBDb3JvbmFncmFwaCBNYXNrIGRpcmVjdGx5IG9udG8gdGhlIGJyaWdodCBzdGFyIGNlbnRlciEnO1xuICAgIGlmIChjZW50ZXJEaXN0ID4gMC4wOCkge1xuICAgICAgaGludCA9ICdDZW50ZXIgdGhlIGNpcmN1bGFyIENvcm9uYWdyYXBoIE1hc2sgcmlnaHQgb3ZlciB0aGUgaG9zdCBzdGFyIHRvIGtpbGwgaXRzIGdsYXJlLic7XG4gICAgfSBlbHNlIGlmIChyYWRFcnIgPiAwLjA3KSB7XG4gICAgICBoaW50ID1cbiAgICAgICAgaW1hZ2luZy5tYXNrUmFkaXVzIDwgdGFyZ2V0LmltYWdpbmdPcHRpbWFsTWFza1xuICAgICAgICAgID8gJ1N0YXJsaWdodCBpcyBzdGlsbCBsZWFraW5nXHUyMDE0c2xpZ2h0bHkgZW5sYXJnZSBNYXNrIFJhZGl1cy4nXG4gICAgICAgICAgOiAnTWFzayBpcyB0b28gaHVnZSBhbmQgbWF5IGhpZGUgdGhlIHBsYW5ldFx1MjAxNHJlZHVjZSBNYXNrIFJhZGl1cy4nO1xuICAgIH0gZWxzZSBpZiAoZXhwTm9ybSA8IHRhcmdldC5pbWFnaW5nT3B0aW1hbEV4cG9zdXJlIC0gMC4xNCkge1xuICAgICAgaGludCA9ICdHbGFyZSBzdXBwcmVzc2VkISBSYWlzZSBJbmZyYXJlZCBFeHBvc3VyZSB0byBicmluZyBvdXQgdGhlIGZhaW50IGdsb3dpbmcgcGxhbmV0Lic7XG4gICAgfSBlbHNlIGlmICghaW1hZ2luZy5wbGFuZXRDbGlja2VkKSB7XG4gICAgICBoaW50ID0gJ1BsYW5ldCBzcG90dGVkIGluIHRoZSBmaWVsZCEgVGFwIG9yIGNsaWNrIGRpcmVjdGx5IG9uIHRoZSBnbG93aW5nIGV4b3BsYW5ldCB0byBsb2NrISc7XG4gICAgfSBlbHNlIHtcbiAgICAgIGhpbnQgPSAnRGlyZWN0IG9wdGljYWwgbG9jayBhY3F1aXJlZCEgQ29uZmlybSB5b3VyIHBob3RvZ3JhcGhlZCBleG9wbGFuZXQuJztcbiAgICB9XG5cbiAgICByZXR1cm4ge1xuICAgICAgbWF0Y2hQY3QsXG4gICAgICBsb2NrZWQsXG4gICAgICBzdGF0dXNUZXh0OiBsb2NrZWRcbiAgICAgICAgPyAnRElSRUNUIElNQUdJTkcgTE9DS0VEJ1xuICAgICAgICA6IHJlYWR5VG9DbGlja1xuICAgICAgICAgID8gJ0ZBSU5UIFBMQU5FVCBWSVNJQkxFIFx1MjAxNCBUQVAgVE8gTE9DSydcbiAgICAgICAgICA6ICdBREpVU1RJTkcgQ09ST05BR1JBUEguLi4nLFxuICAgICAgaGludFRleHQ6IGhpbnQsXG4gICAgICBpc1dyb25nSW5zdHJ1bWVudDogZmFsc2UsXG4gICAgICBwbGFuZXRWaXNpYmlsaXR5LFxuICAgICAgbWVhc3VyZWRWYWx1ZUxhYmVsOiBgR2xhcmUgQ3V0OiAke01hdGgucm91bmQoYWxpZ25TY29yZSAqIDk5LjkpfSUgfCBFeHA6ICR7TWF0aC5yb3VuZChpbWFnaW5nLmV4cG9zdXJlKX0lYCxcbiAgICB9O1xuICB9XG5cbiAgLy8gTWljcm9sZW5zaW5nXG4gIGNvbnN0IHRhcmdldEZvY3VzRGF5ID0gdGFyZ2V0LmlzUm9ndWVMZW5zID8gdGFyZ2V0LmxlbnNQZWFrRGF5IDogdGFyZ2V0LmxlbnNBbm9tYWx5RGF5O1xuICBjb25zdCB0aW1lRXJyID0gTWF0aC5hYnMobWljcm8udGltZVdpbmRvdyAtIHRhcmdldEZvY3VzRGF5KTtcbiAgY29uc3QgdGltZVNjb3JlID0gTWF0aC5tYXgoMCwgMSAtIHRpbWVFcnIgLyAyNCk7XG4gIGNvbnN0IG9wdGltYWxab29tID0gdGFyZ2V0LmlzUm9ndWVMZW5zID8gMTggOiAyNjtcbiAgY29uc3Qgem9vbUVyciA9IE1hdGguYWJzKG1pY3JvLnpvb21TcGFuIC0gb3B0aW1hbFpvb20pO1xuICBjb25zdCB6b29tU2NvcmUgPSBNYXRoLm1heCgwLCAxIC0gem9vbUVyciAvIDI4KTtcbiAgY29uc3Qgc2Vuc1Njb3JlID0gTWF0aC5taW4oMSwgKG1pY3JvLnNlbnNpdGl2aXR5ICsgKGhhc0Rlbm9pc2UgPyAxOCA6IDApKSAvIDc1KTtcblxuICBjb25zdCBtYXRjaFBjdCA9IE1hdGgucm91bmQoKHRpbWVTY29yZSAqIDAuNSArIHpvb21TY29yZSAqIDAuMjUgKyBzZW5zU2NvcmUgKiAwLjI1KSAqIDEwMCk7XG4gIGNvbnN0IGxvY2tlZCA9IHRpbWVFcnIgPD0gKGhhc0Rlbm9pc2UgPyA1LjUgOiA0LjIpICYmIG1pY3JvLnpvb21TcGFuIDw9IG9wdGltYWxab29tICsgMTIgJiYgbWljcm8uc2Vuc2l0aXZpdHkgPj0gKGhhc0Rlbm9pc2UgPyA0NSA6IDYwKTtcblxuICBsZXQgaGludCA9ICdTY3J1YiBUaW1lIFdpbmRvdyB0byBjZW50ZXIgdGhlIGJyaWdodGVuaW5nIGZsYXNoLCB0aGVuIHpvb20gaW4gb24gdGhlIHNoYXJwIHNwaWtlLic7XG4gIGlmICh0aW1lRXJyID4gNSkge1xuICAgIGhpbnQgPVxuICAgICAgbWljcm8udGltZVdpbmRvdyA8IHRhcmdldEZvY3VzRGF5XG4gICAgICAgID8gJ1NjcnViIFRpbWUgV2luZG93IExBVEVSICh0byB0aGUgcmlnaHQpIHRvIGNlbnRlciB0aGUgZ3Jhdml0eS1sZW5zIHBlYWsuJ1xuICAgICAgICA6ICdTY3J1YiBUaW1lIFdpbmRvdyBFQVJMSUVSICh0byB0aGUgbGVmdCkgdG8gY2VudGVyIHRoZSBncmF2aXR5LWxlbnMgcGVhay4nO1xuICB9IGVsc2UgaWYgKG1pY3JvLnpvb21TcGFuID4gb3B0aW1hbFpvb20gKyAxMikge1xuICAgIGhpbnQgPSAnTmFycm93IHRoZSBUaW1lIFpvb20gc2xpZGVyIHRvIGluc3BlY3QgdGhlIGJyaWVmIHBsYW5ldGFyeSBjYXVzdGljIHNwaWtlIGNsZWFybHkuJztcbiAgfSBlbHNlIGlmIChtaWNyby5zZW5zaXRpdml0eSA8IChoYXNEZW5vaXNlID8gNDUgOiA2MCkpIHtcbiAgICBoaW50ID0gJ0luY3JlYXNlIEFub21hbHkgRGV0ZWN0b3IgU2Vuc2l0aXZpdHkgdG8gbG9jayBvbnRvIHRoZSBzaGFycCBtYWduaWZpY2F0aW9uIHNwaWtlLic7XG4gIH0gZWxzZSB7XG4gICAgaGludCA9IHRhcmdldC5pc1JvZ3VlTGVuc1xuICAgICAgPyAnSXNvbGF0ZWQgcm9ndWUtd29ybGQgbWljcm9sZW5zaW5nIGZsYXNoIGxvY2tlZCEgQ29uZmlybSB5b3VyIGRpc2NvdmVyeS4nXG4gICAgICA6ICdQbGFuZXRhcnkgY2F1c3RpYyBhbm9tYWx5IGxvY2tlZCEgQ29uZmlybSB0aGlzIGRpc3RhbnQgbGVuc2VkIGV4b3BsYW5ldC4nO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBtYXRjaFBjdDogbG9ja2VkID8gTWF0aC5tYXgobWF0Y2hQY3QsIDk0KSA6IE1hdGgubWluKG1hdGNoUGN0LCA4NCksXG4gICAgbG9ja2VkLFxuICAgIHN0YXR1c1RleHQ6IGxvY2tlZCA/ICdNSUNST0xFTlNJTkcgU1BJS0UgTE9DS0VEJyA6ICdTQ0FOTklORyBHUkFWSVRZIENVUlZFLi4uJyxcbiAgICBoaW50VGV4dDogaGludCxcbiAgICBpc1dyb25nSW5zdHJ1bWVudDogZmFsc2UsXG4gICAgcGxhbmV0VmlzaWJpbGl0eTogMCxcbiAgICBtZWFzdXJlZFZhbHVlTGFiZWw6IGBEYXkgJHttaWNyby50aW1lV2luZG93LnRvRml4ZWQoMCl9IFx1MDBCMSAkeyhtaWNyby56b29tU3BhbiAvIDIpLnRvRml4ZWQoMCl9ZGAsXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgU1RBUl9UQVJHRVRTIH0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB7XG4gIGNvbXB1dGVNaWNyb2xlbnNpbmdNYWcsXG4gIGNvbXB1dGVSYWRpYWxWZWxvY2l0eSxcbiAgY29tcHV0ZVRyYW5zaXRGbHV4LFxuICBoYXNoTm9pc2UsXG4gIGlzSW5zdHJ1bWVudFJlbGV2YW50LFxuICB0eXBlIFNpZ25hbEV2YWx1YXRpb24sXG59IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7XG4gIEltYWdpbmdDb250cm9scyxcbiAgSW5zdHJ1bWVudElkLFxuICBNaWNyb2xlbnNpbmdDb250cm9scyxcbiAgUGxhbmV0QXJjaGV0eXBlLFxuICBSYWRpYWxDb250cm9scyxcbiAgU3RhclRhcmdldCxcbiAgVGFyZ2V0UHJvZ3Jlc3MsXG4gIFRyYW5zaXRDb250cm9scyxcbiAgVXBncmFkZUlkLFxuICBWaWV3TW9kZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgUmVuZGVyQ29udGV4dFN0YXRlIHtcbiAgdGltZTogbnVtYmVyO1xuICB2aWV3TW9kZTogVmlld01vZGU7XG4gIGluc3RydW1lbnQ6IEluc3RydW1lbnRJZDtcbiAgdGFyZ2V0OiBTdGFyVGFyZ2V0O1xuICBwcm9ncmVzczogUmVjb3JkPHN0cmluZywgVGFyZ2V0UHJvZ3Jlc3M+O1xuICB1bmxvY2tlZFVwZ3JhZGVzOiBVcGdyYWRlSWRbXTtcbiAgdHJhbnNpdDogVHJhbnNpdENvbnRyb2xzO1xuICByYWRpYWw6IFJhZGlhbENvbnRyb2xzO1xuICBpbWFnaW5nOiBJbWFnaW5nQ29udHJvbHM7XG4gIG1pY3JvOiBNaWNyb2xlbnNpbmdDb250cm9scztcbiAgZXZhbHVhdGlvbjogU2lnbmFsRXZhbHVhdGlvbjtcbiAgaG92ZXJlZFRhcmdldElkOiBzdHJpbmcgfCBudWxsO1xufVxuXG5leHBvcnQgY2xhc3MgT2JzZXJ2YXRvcnlSZW5kZXJlciB7XG4gIHByaXZhdGUgYmdDYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGJnQ3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgbWFpbkNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgbWFpbkN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuXG4gIHByaXZhdGUgYmdJbWFnZTogSFRNTEltYWdlRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHBsYW5ldEltYWdlczogUGFydGlhbDxSZWNvcmQ8UGxhbmV0QXJjaGV0eXBlLCBIVE1MSW1hZ2VFbGVtZW50Pj4gPSB7fTtcbiAgcHJpdmF0ZSBzdGFyczogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlcjsgcjogbnVtYmVyOyBzcGVlZDogbnVtYmVyOyBwaGFzZTogbnVtYmVyIH0+ID0gW107XG5cbiAgLy8gQ2FjaGVkIHNjcmVlbi1zcGFjZSBwb3NpdGlvbnMgZm9yIHBvaW50ZXIgaGl0LXRlc3RpbmdcbiAgcHVibGljIHN0YXJOb2RlUG9zaXRpb25zOiBBcnJheTx7IGlkOiBzdHJpbmc7IHg6IG51bWJlcjsgeTogbnVtYmVyOyByOiBudW1iZXIgfT4gPSBbXTtcbiAgcHVibGljIGltYWdpbmdGaWVsZFJlY3QgPSB7IGN4OiAwLCBjeTogMCwgcmFkaXVzOiAxMDAgfTtcbiAgcHVibGljIGltYWdpbmdQbGFuZXRTY3JlZW5Qb3MgPSB7IHg6IDAsIHk6IDAsIHI6IDE2LCB2aXNpYmxlOiBmYWxzZSB9O1xuXG4gIGNvbnN0cnVjdG9yKGJnQ2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCwgbWFpbkNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmJnQ2FudmFzID0gYmdDYW52YXM7XG4gICAgdGhpcy5iZ0N0eCA9IGJnQ2FudmFzLmdldENvbnRleHQoJzJkJykhO1xuICAgIHRoaXMubWFpbkNhbnZhcyA9IG1haW5DYW52YXM7XG4gICAgdGhpcy5tYWluQ3R4ID0gbWFpbkNhbnZhcy5nZXRDb250ZXh0KCcyZCcpITtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTEwOyBpKyspIHtcbiAgICAgIHRoaXMuc3RhcnMucHVzaCh7XG4gICAgICAgIHg6IChNYXRoLnNpbihpICogOTEuNykgKiAwLjUgKyAwLjUpLFxuICAgICAgICB5OiAoTWF0aC5jb3MoaSAqIDQ3LjMpICogMC41ICsgMC41KSxcbiAgICAgICAgcjogMC43ICsgKGkgJSA0KSAqIDAuNDUsXG4gICAgICAgIHNwZWVkOiAwLjQgKyAoaSAlIDUpICogMC4yNSxcbiAgICAgICAgcGhhc2U6IGkgKiAxLjMsXG4gICAgICB9KTtcbiAgICB9XG4gICAgdGhpcy5sb2FkQXNzZXRzKCk7XG4gIH1cblxuICBwcml2YXRlIGxvYWRBc3NldHMoKTogdm9pZCB7XG4gICAgY29uc3QgbG9hZEltZyA9IChzcmM6IHN0cmluZywgb25Mb2FkOiAoaW1nOiBIVE1MSW1hZ2VFbGVtZW50KSA9PiB2b2lkKSA9PiB7XG4gICAgICBjb25zdCBpbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICAgIGltZy5vbmxvYWQgPSAoKSA9PiBvbkxvYWQoaW1nKTtcbiAgICAgIGltZy5zcmMgPSBzcmM7XG4gICAgfTtcbiAgICBsb2FkSW1nKCdhc3NldHMvYmFja2dyb3VuZHMvb2JzZXJ2YXRvcnlfc3BhY2UucG5nJywgKGltZykgPT4ge1xuICAgICAgdGhpcy5iZ0ltYWdlID0gaW1nO1xuICAgIH0pO1xuICAgIGxvYWRJbWcoJ2Fzc2V0cy9zcHJpdGVzL3BsYW5ldF9ob3RfanVwaXRlci5wbmcnLCAoaW1nKSA9PiB7XG4gICAgICB0aGlzLnBsYW5ldEltYWdlcy5ob3RfanVwaXRlciA9IGltZztcbiAgICB9KTtcbiAgICBsb2FkSW1nKCdhc3NldHMvc3ByaXRlcy9wbGFuZXRfcm9ja3lfZWFydGgucG5nJywgKGltZykgPT4ge1xuICAgICAgdGhpcy5wbGFuZXRJbWFnZXMucm9ja3lfZWFydGggPSBpbWc7XG4gICAgfSk7XG4gICAgbG9hZEltZygnYXNzZXRzL3Nwcml0ZXMvcGxhbmV0X3dpZGVfZ2lhbnQucG5nJywgKGltZykgPT4ge1xuICAgICAgdGhpcy5wbGFuZXRJbWFnZXMud2lkZV9naWFudCA9IGltZztcbiAgICB9KTtcbiAgICBsb2FkSW1nKCdhc3NldHMvc3ByaXRlcy9wbGFuZXRfcm9ndWVfd29ybGQucG5nJywgKGltZykgPT4ge1xuICAgICAgdGhpcy5wbGFuZXRJbWFnZXMucm9ndWVfd29ybGQgPSBpbWc7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIGNvbnN0IGJ3ID0gTWF0aC5tYXgoMSwgd2luZG93LmlubmVyV2lkdGgpO1xuICAgIGNvbnN0IGJoID0gTWF0aC5tYXgoMSwgd2luZG93LmlubmVySGVpZ2h0KTtcbiAgICBpZiAodGhpcy5iZ0NhbnZhcy53aWR0aCAhPT0gTWF0aC5yb3VuZChidyAqIGRwcikgfHwgdGhpcy5iZ0NhbnZhcy5oZWlnaHQgIT09IE1hdGgucm91bmQoYmggKiBkcHIpKSB7XG4gICAgICB0aGlzLmJnQ2FudmFzLndpZHRoID0gTWF0aC5yb3VuZChidyAqIGRwcik7XG4gICAgICB0aGlzLmJnQ2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQoYmggKiBkcHIpO1xuICAgIH1cblxuICAgIGNvbnN0IHJlY3QgPSB0aGlzLm1haW5DYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgbXcgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHJlY3Qud2lkdGgpKTtcbiAgICBjb25zdCBtaCA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQocmVjdC5oZWlnaHQpKTtcbiAgICBpZiAodGhpcy5tYWluQ2FudmFzLndpZHRoICE9PSBNYXRoLnJvdW5kKG13ICogZHByKSB8fCB0aGlzLm1haW5DYW52YXMuaGVpZ2h0ICE9PSBNYXRoLnJvdW5kKG1oICogZHByKSkge1xuICAgICAgdGhpcy5tYWluQ2FudmFzLndpZHRoID0gTWF0aC5yb3VuZChtdyAqIGRwcik7XG4gICAgICB0aGlzLm1haW5DYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZChtaCAqIGRwcik7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlckJhY2tncm91bmQodGltZTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5iZ0N0eDtcbiAgICBjb25zdCBkcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICBjb25zdCB3ID0gdGhpcy5iZ0NhbnZhcy53aWR0aCAvIGRwcjtcbiAgICBjb25zdCBoID0gdGhpcy5iZ0NhbnZhcy5oZWlnaHQgLyBkcHI7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUoZHByLCBkcHIpO1xuXG4gICAgLy8gRGVlcCBvYnNlcnZhdG9yeSBuYXZ5IGZpbGxcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwNjBjMWEnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIENvdmVyLWRyYXcgZGVlcC1zcGFjZSBuZWJ1bGEgYmFja2Ryb3Agd2l0aCBnZW50bGUgcGFyYWxsYXggZHJpZnRcbiAgICBpZiAodGhpcy5iZ0ltYWdlKSB7XG4gICAgICBjb25zdCBpdyA9IHRoaXMuYmdJbWFnZS53aWR0aDtcbiAgICAgIGNvbnN0IGloID0gdGhpcy5iZ0ltYWdlLmhlaWdodDtcbiAgICAgIGNvbnN0IHNjYWxlID0gTWF0aC5tYXgoKHcgKyAzMCkgLyBpdywgKGggKyAzMCkgLyBpaCk7XG4gICAgICBjb25zdCBkdyA9IGl3ICogc2NhbGU7XG4gICAgICBjb25zdCBkaCA9IGloICogc2NhbGU7XG4gICAgICBjb25zdCBveCA9ICh3IC0gZHcpICogMC41ICsgTWF0aC5zaW4odGltZSAqIDAuMDgpICogMTA7XG4gICAgICBjb25zdCBveSA9IChoIC0gZGgpICogMC41ICsgTWF0aC5jb3ModGltZSAqIDAuMDYpICogODtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuNzI7XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMuYmdJbWFnZSwgb3gsIG95LCBkdywgZGgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcbiAgICB9XG5cbiAgICAvLyBQYXJhbGxheCB0d2lua2xpbmcgc3RhcmZpZWxkXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3RhcnMpIHtcbiAgICAgIGNvbnN0IHN4ID0gKChzLnggKiB3ICsgdGltZSAqIHMuc3BlZWQgKiAyLjIpICUgdyArIHcpICUgdztcbiAgICAgIGNvbnN0IHN5ID0gcy55ICogaDtcbiAgICAgIGNvbnN0IGFscGhhID0gMC4zNSArIDAuNTUgKiAoMC41ICsgMC41ICogTWF0aC5zaW4odGltZSAqIDEuOCArIHMucGhhc2UpKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyMTAsIDIzOCwgMjU1LCAke2FscGhhLnRvRml4ZWQoMil9KWA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHN4LCBzeSwgcy5yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyTWFpbihzdGF0ZTogUmVuZGVyQ29udGV4dFN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYWluQ3R4O1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIGNvbnN0IHcgPSB0aGlzLm1haW5DYW52YXMud2lkdGggLyBkcHI7XG4gICAgY29uc3QgaCA9IHRoaXMubWFpbkNhbnZhcy5oZWlnaHQgLyBkcHI7XG4gICAgaWYgKHcgPCAxMCB8fCBoIDwgMTApIHJldHVybjtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNjYWxlKGRwciwgZHByKTtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gU3VidGxlIGRhcmsgaW5zdHJ1bWVudCBnbGFzcyBiYWNrZHJvcFxuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQodyAqIDAuNSwgaCAqIDAuNSwgMjAsIHcgKiAwLjUsIGggKiAwLjUsIE1hdGgubWF4KHcsIGgpICogMC43Mik7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMTMsIDI1LCA0OCwgMC44NiknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg1LCAxMSwgMjQsIDAuOTQpJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgaWYgKHN0YXRlLnZpZXdNb2RlID09PSAnc3Rhcm1hcCcpIHtcbiAgICAgIHRoaXMucmVuZGVyU3Rhck1hcChjdHgsIHcsIGgsIHN0YXRlKTtcbiAgICB9IGVsc2UgaWYgKHN0YXRlLmluc3RydW1lbnQgPT09ICd0cmFuc2l0Jykge1xuICAgICAgdGhpcy5yZW5kZXJUcmFuc2l0KGN0eCwgdywgaCwgc3RhdGUpO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUuaW5zdHJ1bWVudCA9PT0gJ3JhZGlhbCcpIHtcbiAgICAgIHRoaXMucmVuZGVyUmFkaWFsKGN0eCwgdywgaCwgc3RhdGUpO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUuaW5zdHJ1bWVudCA9PT0gJ2ltYWdpbmcnKSB7XG4gICAgICB0aGlzLnJlbmRlckltYWdpbmcoY3R4LCB3LCBoLCBzdGF0ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucmVuZGVyTWljcm9sZW5zaW5nKGN0eCwgdywgaCwgc3RhdGUpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdPc2NpbGxvc2NvcGVHcmlkKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICBjb2xzID0gOCxcbiAgICByb3dzID0gNCxcbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMTMpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBjb2xzOyBpKyspIHtcbiAgICAgIGNvbnN0IGd4ID0geCArICh3ICogaSkgLyBjb2xzO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhneCwgeSk7XG4gICAgICBjdHgubGluZVRvKGd4LCB5ICsgaCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGZvciAobGV0IGogPSAwOyBqIDw9IHJvd3M7IGorKykge1xuICAgICAgY29uc3QgZ3kgPSB5ICsgKGggKiBqKSAvIHJvd3M7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHgsIGd5KTtcbiAgICAgIGN0eC5saW5lVG8oeCArIHcsIGd5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjM1KSc7XG4gICAgY3R4LnN0cm9rZVJlY3QoeCwgeSwgdywgaCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU3Rhck1hcChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgdzogbnVtYmVyLCBoOiBudW1iZXIsIHN0YXRlOiBSZW5kZXJDb250ZXh0U3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBzMlVubG9ja2VkID0gc3RhdGUudW5sb2NrZWRVcGdyYWRlcy5pbmNsdWRlcygnc2VjdG9yXzInKTtcbiAgICBjb25zdCBzM1VubG9ja2VkID0gc3RhdGUudW5sb2NrZWRVcGdyYWRlcy5pbmNsdWRlcygnc2VjdG9yXzMnKTtcblxuICAgIC8vIFNlY3RvciB2ZXJ0aWNhbCBkaXZpZGVyIHpvbmVzXG4gICAgY29uc3Qgem9uZXMgPSBbXG4gICAgICB7IHNlY3RvcjogMSwgeDA6IDAuMDQsIHgxOiAwLjQ0LCBsYWJlbDogJ1NFQ1RPUiAxOiBDWUdOVVMgTkVBUi1GSUVMRCcsIHVubG9ja2VkOiB0cnVlLCBjb2xvcjogJyMzOGJkZjgnIH0sXG4gICAgICB7IHNlY3RvcjogMiwgeDA6IDAuNDUsIHgxOiAwLjY5LCBsYWJlbDogJ1NFQ1RPUiAyOiBWRUxBIFNVUlZFWScsIHVubG9ja2VkOiBzMlVubG9ja2VkLCBjb2xvcjogJyMzNGQzOTknIH0sXG4gICAgICB7IHNlY3RvcjogMywgeDA6IDAuNzAsIHgxOiAwLjk2LCBsYWJlbDogJ1NFQ1RPUiAzOiBHQUxBQ1RJQyBCVUxHRScsIHVubG9ja2VkOiBzM1VubG9ja2VkLCBjb2xvcjogJyNjMDg0ZmMnIH0sXG4gICAgXTtcblxuICAgIGZvciAoY29uc3QgeiBvZiB6b25lcykge1xuICAgICAgY29uc3QgenggPSB6LngwICogdztcbiAgICAgIGNvbnN0IHp3ID0gKHoueDEgLSB6LngwKSAqIHc7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHoudW5sb2NrZWQgPyAncmdiYSgxNSwgMzAsIDU4LCAwLjM0KScgOiAncmdiYSgxNSwgMjAsIDM0LCAwLjY1KSc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSB6LnVubG9ja2VkID8gYCR7ei5jb2xvcn00NGAgOiAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjIyKSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5yb3VuZFJlY3QoengsIDE0LCB6dywgaCAtIDI4LCAxMCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZm9udCA9IGA3MDAgJHt3IDwgNTQwID8gMTAgOiAxMn1weCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSB6LnVubG9ja2VkID8gei5jb2xvciA6ICcjOTRhM2I4JztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dCh6LnVubG9ja2VkID8gei5sYWJlbCA6IGBcdUQ4M0RcdUREMTIgJHt6LmxhYmVsfWAsIHp4ICsgencgKiAwLjUsIDM0KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gQ29uc3RlbGxhdGlvbiBndWlkZSBsaW5lcyB3aXRoaW4gc2VjdG9yc1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjE2KSc7XG4gICAgY3R4LnNldExpbmVEYXNoKFs0LCA2XSk7XG4gICAgZm9yIChjb25zdCBzZWN0b3Igb2YgWzEsIDIsIDNdIGFzIGNvbnN0KSB7XG4gICAgICBjb25zdCBub2RlcyA9IFNUQVJfVEFSR0VUUy5maWx0ZXIoKHQpID0+IHQuc2VjdG9yID09PSBzZWN0b3IpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgbm9kZXMuZm9yRWFjaCgobiwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IG54ID0gbi5tYXBYICogdztcbiAgICAgICAgY29uc3QgbnkgPSBuLm1hcFkgKiBoO1xuICAgICAgICBpZiAoaWR4ID09PSAwKSBjdHgubW92ZVRvKG54LCBueSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyhueCwgbnkpO1xuICAgICAgfSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBEcmF3IHN0YXIgbm9kZXNcbiAgICB0aGlzLnN0YXJOb2RlUG9zaXRpb25zID0gW107XG4gICAgZm9yIChjb25zdCB0IG9mIFNUQVJfVEFSR0VUUykge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSB0LnNlY3RvciA9PT0gMSB8fCAodC5zZWN0b3IgPT09IDIgJiYgczJVbmxvY2tlZCkgfHwgKHQuc2VjdG9yID09PSAzICYmIHMzVW5sb2NrZWQpO1xuICAgICAgY29uc3QgcHJvZyA9IHN0YXRlLnByb2dyZXNzW3QuaWRdO1xuICAgICAgY29uc3QgZG9uZSA9IEJvb2xlYW4ocHJvZz8uZnVsbHlMb2dnZWQgfHwgcHJvZz8uZmxhZ2dlZEZhbHNlUG9zaXRpdmUpO1xuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IHN0YXRlLnRhcmdldC5pZCA9PT0gdC5pZDtcbiAgICAgIGNvbnN0IGlzSG92ZXJlZCA9IHN0YXRlLmhvdmVyZWRUYXJnZXRJZCA9PT0gdC5pZDtcblxuICAgICAgY29uc3QgbnggPSB0Lm1hcFggKiB3O1xuICAgICAgY29uc3QgbnkgPSB0Lm1hcFkgKiBoO1xuICAgICAgY29uc3QgYmFzZVIgPSB3IDwgNTQwID8gMTQgOiAxODtcbiAgICAgIHRoaXMuc3Rhck5vZGVQb3NpdGlvbnMucHVzaCh7IGlkOiB0LmlkLCB4OiBueCwgeTogbnksIHI6IGJhc2VSICsgMTAgfSk7XG5cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAvLyBPcmJpdCBzZWxlY3Rpb24gcmluZ1xuICAgICAgaWYgKGlzU2VsZWN0ZWQgfHwgaXNIb3ZlcmVkKSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGlzU2VsZWN0ZWQgPyAnIzM4YmRmOCcgOiAncmdiYSg1NiwgMTg5LCAyNDgsIDAuNiknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gaXNTZWxlY3RlZCA/IDIuMiA6IDEuNDtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKG54LCBueSwgYmFzZVIgKyA4ICsgTWF0aC5zaW4oc3RhdGUudGltZSAqIDQpICogMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFN0YXIgZ2xvd1xuICAgICAgY29uc3QgZ2xvdyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChueCwgbnksIDIsIG54LCBueSwgYmFzZVIgKiAxLjgpO1xuICAgICAgZ2xvdy5hZGRDb2xvclN0b3AoMCwgdW5sb2NrZWQgPyB0LnN0YXJDb2xvciA6ICcjNjQ3NDhiJyk7XG4gICAgICBnbG93LmFkZENvbG9yU3RvcCgwLjQ1LCB1bmxvY2tlZCA/IGAke3Quc3RhckNvbG9yfTY2YCA6ICdyZ2JhKDEwMCwxMTYsMTM5LDAuMjUpJyk7XG4gICAgICBnbG93LmFkZENvbG9yU3RvcCgxLCAncmdiYSgwLDAsMCwwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdsb3c7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKG54LCBueSwgYmFzZVIgKiAxLjgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIENvcmUgc3RhclxuICAgICAgY3R4LmZpbGxTdHlsZSA9IHVubG9ja2VkID8gJyNmZmZmZmYnIDogJyM5NGEzYjgnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhueCwgbnksIHVubG9ja2VkID8gNiA6IDQuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gU3RhdHVzIGJhZGdlXG4gICAgICBpZiAoZG9uZSkge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gdC5pc0ZhbHNlUG9zaXRpdmUgPyAnI2Y1OWUwYicgOiAnIzEwYjk4MSc7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhueCArIGJhc2VSICogMC43MiwgbnkgLSBiYXNlUiAqIDAuNzIsIDcsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMDQxMDFkJztcbiAgICAgICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgICBjdHguZmlsbFRleHQodC5pc0ZhbHNlUG9zaXRpdmUgPyAnIScgOiAnXHUyNzEzJywgbnggKyBiYXNlUiAqIDAuNzIsIG55IC0gYmFzZVIgKiAwLjcyICsgMC41KTtcbiAgICAgIH1cblxuICAgICAgLy8gTGFiZWwgcGxhdGVcbiAgICAgIGN0eC5mb250ID0gYDcwMCAke3cgPCA1NDAgPyAxMSA6IDEyfXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWZgO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDUsIDEyLCAyNiwgMC44MiknO1xuICAgICAgY29uc3QgbGFiZWxUZXh0ID0gdW5sb2NrZWQgPyB0LmNvZGUgOiBgJHt0LmNvZGV9IFx1RDgzRFx1REQxMmA7XG4gICAgICBjb25zdCB0dyA9IGN0eC5tZWFzdXJlVGV4dChsYWJlbFRleHQpLndpZHRoICsgMTI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgucm91bmRSZWN0KG54IC0gdHcgKiAwLjUsIG55ICsgYmFzZVIgKyA0LCB0dywgMTksIDQpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBpc1NlbGVjdGVkID8gJyMzOGJkZjgnIDogdW5sb2NrZWQgPyAnI2UyZThmMCcgOiAnIzk0YTNiOCc7XG4gICAgICBjdHguZmlsbFRleHQobGFiZWxUZXh0LCBueCwgbnkgKyBiYXNlUiArIDcpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRyYW5zaXQoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHc6IG51bWJlciwgaDogbnVtYmVyLCBzdGF0ZTogUmVuZGVyQ29udGV4dFN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgcGFkTCA9IHcgPCA1MjAgPyA0NCA6IDYyO1xuICAgIGNvbnN0IHBhZFIgPSAxODtcbiAgICBjb25zdCBwYWRUID0gMzg7XG4gICAgY29uc3QgcGFkQiA9IDM0O1xuICAgIGNvbnN0IHBsb3RXID0gTWF0aC5tYXgoODAsIHcgLSBwYWRMIC0gcGFkUik7XG4gICAgY29uc3QgcGxvdEggPSBNYXRoLm1heCg4MCwgaCAtIHBhZFQgLSBwYWRCKTtcblxuICAgIHRoaXMuZHJhd09zY2lsbG9zY29wZUdyaWQoY3R4LCBwYWRMLCBwYWRULCBwbG90VywgcGxvdEgsIDgsIDQpO1xuXG4gICAgLy8gQXhpcyB0aXRsZXNcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5mb250ID0gJzYwMCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzk0YTNiOCc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHguZmlsbFRleHQoJ1JFTEFUSVZFIFNUQVIgQlJJR0hUTkVTUyAoRkxVWCknLCBwYWRMLCAyMik7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHN0YXRlLmV2YWx1YXRpb24ubG9ja2VkID8gJyMzNGQzOTknIDogJyMzOGJkZjgnO1xuICAgIGN0eC5maWxsVGV4dChgRk9MREVEIFBIQVNFICBcdTIwMjIgIFAgPSAke3N0YXRlLnRyYW5zaXQucGVyaW9kRm9sZC50b0ZpeGVkKDEpfSBEQVlTYCwgcGFkTCArIHBsb3RXLCAyMik7XG5cbiAgICAvLyBZIGF4aXMgdGlja3NcbiAgICBjdHguZmlsbFN0eWxlID0gJyM2NDc0OGInO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjb25zdCBtaW5GbHV4ID0gMC45NTU7XG4gICAgY29uc3QgbWF4Rmx1eCA9IDEuMDEyO1xuICAgIGNvbnN0IHlUaWNrcyA9IFsxLjAsIDAuOTksIDAuOTgsIDAuOTcsIDAuOTZdO1xuICAgIGZvciAoY29uc3QgdiBvZiB5VGlja3MpIHtcbiAgICAgIGNvbnN0IHB5ID0gcGFkVCArICgobWF4Rmx1eCAtIHYpIC8gKG1heEZsdXggLSBtaW5GbHV4KSkgKiBwbG90SDtcbiAgICAgIGlmIChweSA+PSBwYWRUICYmIHB5IDw9IHBhZFQgKyBwbG90SCkge1xuICAgICAgICBjdHguZmlsbFRleHQoYCR7KHYgKiAxMDApLnRvRml4ZWQoMCl9JWAsIHBhZEwgLSA4LCBweSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gWCBheGlzIGxhYmVsc1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ3RvcCc7XG4gICAgY3R4LmZpbGxUZXh0KCctMC41JywgcGFkTCwgcGFkVCArIHBsb3RIICsgOCk7XG4gICAgY3R4LmZpbGxUZXh0KCdNSUQtVFJBTlNJVCAoMC4wKScsIHBhZEwgKyBwbG90VyAqIDAuNSwgcGFkVCArIHBsb3RIICsgOCk7XG4gICAgY3R4LmZpbGxUZXh0KCcrMC41JywgcGFkTCArIHBsb3RXLCBwYWRUICsgcGxvdEggKyA4KTtcblxuICAgIC8vIENvbXB1dGUgbm9pc2UgJiBwaGFzZS1zbWVhciBiYXNlZCBvbiBjb250cm9sc1xuICAgIGNvbnN0IGhhc0Rlbm9pc2UgPSBzdGF0ZS51bmxvY2tlZFVwZ3JhZGVzLmluY2x1ZGVzKCdkZW5vaXNlX2Jvb3N0Jyk7XG4gICAgY29uc3QgZWZmRGVub2lzZSA9IE1hdGgubWluKDEwMCwgc3RhdGUudHJhbnNpdC5kZW5vaXNlICsgKGhhc0Rlbm9pc2UgPyAyMiA6IDApKTtcbiAgICBjb25zdCBub2lzZUFtcCA9IDAuMDE1ICogKDEgLSBlZmZEZW5vaXNlIC8gMTE1KSArIDAuMDAxMjtcbiAgICBjb25zdCBwZXJpb2REaWZmID0gTWF0aC5hYnMoc3RhdGUudHJhbnNpdC5wZXJpb2RGb2xkIC0gc3RhdGUudGFyZ2V0Lm9yYml0YWxQZXJpb2REYXlzKTtcblxuICAgIC8vIERyYXcgcmF3IG5vaXN5IHBob3RvbiBkYXRhIHBvaW50cyAoMyBzdGFja2VkIG9yYml0YWwgY3ljbGVzKVxuICAgIGNvbnN0IG51bVBvaW50cyA9IDE1MDtcbiAgICBjb25zdCBzYW1wbGVzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBmbHV4OiBudW1iZXIgfT4gPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IG51bVBvaW50czsgaSsrKSB7XG4gICAgICBjb25zdCBwaGFzZSA9IGkgLyAobnVtUG9pbnRzIC0gMSk7XG4gICAgICAvLyBXaGVuIHBlcmlvZCBkb2Vzbid0IG1hdGNoLCBtdWx0aXBsZSBvcmJpdHMgZHJpZnQgb3V0IG9mIGFsaWdubWVudCFcbiAgICAgIGNvbnN0IG9yYml0SWR4ID0gaSAlIDM7XG4gICAgICBjb25zdCBzaGlmdGVkUGhhc2UgPSAoKHBoYXNlICsgKG9yYml0SWR4IC0gMSkgKiBwZXJpb2REaWZmICogMC4yNCkgJSAxICsgMSkgJSAxO1xuICAgICAgY29uc3QgYmFzZUZsdXggPSBjb21wdXRlVHJhbnNpdEZsdXgoc3RhdGUudGFyZ2V0LCBzaGlmdGVkUGhhc2UpO1xuICAgICAgY29uc3Qgaml0dGVyID0gaGFzaE5vaXNlKGkgKiAxLjczICsgTWF0aC5mbG9vcihzdGF0ZS50aW1lICogNikgKiAwLjA3KSAqIG5vaXNlQW1wO1xuICAgICAgY29uc3QgZmx1eCA9IE1hdGgubWF4KG1pbkZsdXgsIE1hdGgubWluKG1heEZsdXgsIGJhc2VGbHV4ICsgaml0dGVyKSk7XG4gICAgICBjb25zdCBweCA9IHBhZEwgKyBwaGFzZSAqIHBsb3RXO1xuICAgICAgY29uc3QgcHkgPSBwYWRUICsgKChtYXhGbHV4IC0gZmx1eCkgLyAobWF4Rmx1eCAtIG1pbkZsdXgpKSAqIHBsb3RIO1xuICAgICAgc2FtcGxlcy5wdXNoKHsgeDogcHgsIHk6IHB5LCBmbHV4IH0pO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gc3RhdGUuZXZhbHVhdGlvbi5sb2NrZWQgPyAncmdiYSg1MiwgMjExLCAxNTMsIDAuNTUpJyA6ICdyZ2JhKDU2LCAxODksIDI0OCwgMC41NSknO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhweCwgcHksIDIuMywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyBEcmF3IHNtb290aGVkIGJpbm5lZCBsaWdodC1jdXJ2ZSBnbG93IGxpbmVcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBzdGF0ZS5ldmFsdWF0aW9uLmxvY2tlZFxuICAgICAgPyBzdGF0ZS50YXJnZXQuaXNGYWxzZVBvc2l0aXZlXG4gICAgICAgID8gJyNmNTllMGInXG4gICAgICAgIDogJyMzNGQzOTknXG4gICAgICA6ICcjMzhiZGY4JztcbiAgICBjdHgubGluZVdpZHRoID0gMi42O1xuICAgIGN0eC5zaGFkb3dDb2xvciA9IGN0eC5zdHJva2VTdHlsZTtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDEwO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjb25zdCBzbW9vdGhXaW4gPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKDEgKyAoZWZmRGVub2lzZSAvIDEwMCkgKiAyLjIpKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNhbXBsZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGxldCBzdW1ZID0gMDtcbiAgICAgIGxldCBjb3VudCA9IDA7XG4gICAgICBmb3IgKGxldCBrID0gLXNtb290aFdpbjsgayA8PSBzbW9vdGhXaW47IGsrKykge1xuICAgICAgICBjb25zdCBpZHggPSBpICsgaztcbiAgICAgICAgaWYgKGlkeCA+PSAwICYmIGlkeCA8IHNhbXBsZXMubGVuZ3RoKSB7XG4gICAgICAgICAgc3VtWSArPSBzYW1wbGVzW2lkeF0ueTtcbiAgICAgICAgICBjb3VudCsrO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBjb25zdCBhdmdZID0gc3VtWSAvIGNvdW50O1xuICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oc2FtcGxlc1tpXS54LCBhdmdZKTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyhzYW1wbGVzW2ldLngsIGF2Z1kpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuXG4gICAgLy8gQW5pbWF0ZWQgbWluaSBvcmJpdGFsIHRyYW5zaXQgcHJldmlldyBpbiB0b3AtcmlnaHQgY29ybmVyIG9mIHBsb3RcbiAgICBpZiAocGxvdFcgPiAyNjAgJiYgcGxvdEggPiAxNTApIHtcbiAgICAgIGNvbnN0IGJveFcgPSAxMTQ7XG4gICAgICBjb25zdCBib3hIID0gNTI7XG4gICAgICBjb25zdCBieCA9IHBhZEwgKyBwbG90VyAtIGJveFcgLSAxMDtcbiAgICAgIGNvbnN0IGJ5ID0gcGFkVCArIDEwO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDUsIDExLCAyNCwgMC44NCknO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjM1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5yb3VuZFJlY3QoYngsIGJ5LCBib3hXLCBib3hILCA2KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGNvbnN0IHNjeCA9IGJ4ICsgYm94VyAqIDAuNTtcbiAgICAgIGNvbnN0IHNjeSA9IGJ5ICsgYm94SCAqIDAuNTQ7XG4gICAgICBjb25zdCBzdGFyUiA9IDE0O1xuICAgICAgY29uc3Qgc0dyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoc2N4LCBzY3ksIDIsIHNjeCwgc2N5LCBzdGFyUiAqIDEuNCk7XG4gICAgICBzR3JhZC5hZGRDb2xvclN0b3AoMCwgJyNmZmZmZmYnKTtcbiAgICAgIHNHcmFkLmFkZENvbG9yU3RvcCgwLjU1LCBzdGF0ZS50YXJnZXQuc3RhckNvbG9yKTtcbiAgICAgIHNHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgwLDAsMCwwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHNHcmFkO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzY3gsIHNjeSwgc3RhclIgKiAxLjQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIGlmIChpc0luc3RydW1lbnRSZWxldmFudChzdGF0ZS50YXJnZXQsICd0cmFuc2l0JykgJiYgIXN0YXRlLnRhcmdldC5pc0ZhbHNlUG9zaXRpdmUpIHtcbiAgICAgICAgY29uc3Qgb3JiaXRQaGFzZSA9IChzdGF0ZS50aW1lICogMC4zMikgJSAxO1xuICAgICAgICBjb25zdCBweCA9IHNjeCArIE1hdGguY29zKG9yYml0UGhhc2UgKiBNYXRoLlBJICogMikgKiA0MDtcbiAgICAgICAgY29uc3QgaW5Gcm9udCA9IE1hdGguc2luKG9yYml0UGhhc2UgKiBNYXRoLlBJICogMikgPiAwO1xuICAgICAgICBpZiAoaW5Gcm9udCkge1xuICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzA5MGQxNic7XG4gICAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMzOGJkZjgnO1xuICAgICAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICBjdHguYXJjKHB4LCBzY3ksIDQuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBjdHguZm9udCA9ICc2MDAgOXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjOTRhM2I4JztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dCgnVFJBTlNJVCBWSUVXJywgc2N4LCBieSArIDQpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclJhZGlhbChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgdzogbnVtYmVyLCBoOiBudW1iZXIsIHN0YXRlOiBSZW5kZXJDb250ZXh0U3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBwYWRMID0gdyA8IDUyMCA/IDQ2IDogNjI7XG4gICAgY29uc3QgcGFkUiA9IDE4O1xuICAgIGNvbnN0IHNwZWNIID0gTWF0aC5taW4oNDYsIE1hdGgubWF4KDMwLCBoICogMC4xNikpO1xuICAgIGNvbnN0IHNwZWNZID0gMjg7XG4gICAgY29uc3QgcGxvdFkgPSBzcGVjWSArIHNwZWNIICsgMjg7XG4gICAgY29uc3QgcGxvdFcgPSBNYXRoLm1heCg4MCwgdyAtIHBhZEwgLSBwYWRSKTtcbiAgICBjb25zdCBwbG90SCA9IE1hdGgubWF4KDgwLCBoIC0gcGxvdFkgLSAzNCk7XG5cbiAgICAvLyAxLiBMaXZlIERvcHBsZXIgQWJzb3JwdGlvbiBTcGVjdHJ1bSBCYXJcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5mb250ID0gJzYwMCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzk0YTNiOCc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHguZmlsbFRleHQoJ0xJVkUgRE9QUExFUiBTUEVDVFJVTSAoQkxVRS1TSElGVCBcdTIxOTAgXHUyMTkyIFJFRC1TSElGVCknLCBwYWRMLCAxOCk7XG5cbiAgICBjb25zdCBzcGVjR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChwYWRMLCBzcGVjWSwgcGFkTCArIHBsb3RXLCBzcGVjWSk7XG4gICAgc3BlY0dyYWQuYWRkQ29sb3JTdG9wKDAsICcjM2I4MmY2Jyk7XG4gICAgc3BlY0dyYWQuYWRkQ29sb3JTdG9wKDAuMjUsICcjMDZiNmQ0Jyk7XG4gICAgc3BlY0dyYWQuYWRkQ29sb3JTdG9wKDAuNSwgJyMyMmM1NWUnKTtcbiAgICBzcGVjR3JhZC5hZGRDb2xvclN0b3AoMC43NSwgJyNmNTllMGInKTtcbiAgICBzcGVjR3JhZC5hZGRDb2xvclN0b3AoMSwgJyNlZjQ0NDQnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gc3BlY0dyYWQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5yb3VuZFJlY3QocGFkTCwgc3BlY1ksIHBsb3RXLCBzcGVjSCwgNik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIEFuaW1hdGVkIHN0YXIgdmVsb2NpdHkgYXQgY3VycmVudCBvYnNlcnZhdGlvbiB0aW1lXG4gICAgY29uc3QgcmVsZXZhbnQgPSBpc0luc3RydW1lbnRSZWxldmFudChzdGF0ZS50YXJnZXQsICdyYWRpYWwnKTtcbiAgICBjb25zdCBsaXZlVmVsID0gcmVsZXZhbnRcbiAgICAgID8gY29tcHV0ZVJhZGlhbFZlbG9jaXR5KFxuICAgICAgICAgIHN0YXRlLnRhcmdldC5vcmJpdGFsUGVyaW9kRGF5cyxcbiAgICAgICAgICBzdGF0ZS50YXJnZXQucnZBbXBsaXR1ZGVNcyxcbiAgICAgICAgICBzdGF0ZS50YXJnZXQucnZQaGFzZURlZyxcbiAgICAgICAgICBzdGF0ZS50aW1lICogMS40LFxuICAgICAgICApXG4gICAgICA6IDA7XG4gICAgY29uc3Qgc2hpZnRQeCA9IChsaXZlVmVsIC8gMjIwKSAqIChwbG90VyAqIDAuMDU1KTtcbiAgICBjb25zdCByZXN0TGluZXMgPSBbMC4xNiwgMC4zNCwgMC41MiwgMC43MSwgMC44Nl07XG5cbiAgICBmb3IgKGNvbnN0IGZyYWMgb2YgcmVzdExpbmVzKSB7XG4gICAgICBjb25zdCByeCA9IHBhZEwgKyBmcmFjICogcGxvdFc7XG4gICAgICAvLyBSZXN0IHJlZmVyZW5jZSBkYXNoZWQgdGlja1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC40NSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICBjdHguc2V0TGluZURhc2goWzIsIDJdKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocngsIHNwZWNZKTtcbiAgICAgIGN0eC5saW5lVG8ocngsIHNwZWNZICsgc3BlY0gpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgICAgLy8gU2hpZnRlZCBkYXJrIGFic29ycHRpb24gbGluZVxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDQsIDksIDIwLCAwLjkyKSc7XG4gICAgICBjdHguZmlsbFJlY3QocnggKyBzaGlmdFB4IC0gMi41LCBzcGVjWSArIDEsIDUsIHNwZWNIIC0gMik7XG4gICAgfVxuXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjQ1LCAxNTgsIDExLCAwLjU1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdChwYWRMLCBzcGVjWSwgcGxvdFcsIHNwZWNILCA2KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBTaGlmdCByZWFkb3V0IGJhZGdlXG4gICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGxpdmVWZWwgPj0gMCA/ICcjZmNhNWE1JyA6ICcjN2RkM2ZjJztcbiAgICBjdHguZmlsbFRleHQoXG4gICAgICBsaXZlVmVsID49IDAgPyBgUkVELVNISUZUICske01hdGgucm91bmQobGl2ZVZlbCl9IG0vc2AgOiBgQkxVRS1TSElGVCAke01hdGgucm91bmQobGl2ZVZlbCl9IG0vc2AsXG4gICAgICBwYWRMICsgcGxvdFcsXG4gICAgICAxOCxcbiAgICApO1xuXG4gICAgLy8gMi4gUmFkaWFsIFZlbG9jaXR5IFRpbWUtU2VyaWVzIEdyYXBoXG4gICAgdGhpcy5kcmF3T3NjaWxsb3Njb3BlR3JpZChjdHgsIHBhZEwsIHBsb3RZLCBwbG90VywgcGxvdEgsIDgsIDQpO1xuICAgIGNvbnN0IG1heFYgPSAyNjA7XG4gICAgY29uc3QgbWlkWSA9IHBsb3RZICsgcGxvdEggKiAwLjU7XG5cbiAgICAvLyBaZXJvIGJhc2VsaW5lXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC40KSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ocGFkTCwgbWlkWSk7XG4gICAgY3R4LmxpbmVUbyhwYWRMICsgcGxvdFcsIG1pZFkpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5mb250ID0gJzYwMCAxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzY0NzQ4Yic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dCgnKzI1MCcsIHBhZEwgLSA2LCBwbG90WSArIDYpO1xuICAgIGN0eC5maWxsVGV4dCgnMCBtL3MnLCBwYWRMIC0gNiwgbWlkWSk7XG4gICAgY3R4LmZpbGxUZXh0KCctMjUwJywgcGFkTCAtIDYsIHBsb3RZICsgcGxvdEggLSA2KTtcblxuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ3RvcCc7XG4gICAgY3R4LmZpbGxUZXh0KCdPQlNFUlZBVElPTiBUSU1FICgwIFx1MjE5MiAxNiBEQVlTKScsIHBhZEwgKyBwbG90VyAqIDAuNSwgcGxvdFkgKyBwbG90SCArIDgpO1xuXG4gICAgY29uc3Qgc3BhbkRheXMgPSAxNjtcbiAgICBjb25zdCBoYXNTcGVjdHJvID0gc3RhdGUudW5sb2NrZWRVcGdyYWRlcy5pbmNsdWRlcygnc3BlY3Ryb19sb2NrJyk7XG4gICAgY29uc3Qgbm9pc2VNcyA9IGhhc1NwZWN0cm8gPyA3IDogMTU7XG5cbiAgICAvLyBPYnNlcnZlZCBzdGFybGlnaHQgdmVsb2NpdHkgZGF0YSBwb2ludHNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ4OyBpKyspIHtcbiAgICAgIGNvbnN0IHREYXkgPSAoaSAvIDQ3KSAqIHNwYW5EYXlzO1xuICAgICAgY29uc3QgdHJ1ZVYgPSByZWxldmFudFxuICAgICAgICA/IGNvbXB1dGVSYWRpYWxWZWxvY2l0eShcbiAgICAgICAgICAgIHN0YXRlLnRhcmdldC5vcmJpdGFsUGVyaW9kRGF5cyxcbiAgICAgICAgICAgIHN0YXRlLnRhcmdldC5ydkFtcGxpdHVkZU1zLFxuICAgICAgICAgICAgc3RhdGUudGFyZ2V0LnJ2UGhhc2VEZWcsXG4gICAgICAgICAgICB0RGF5LFxuICAgICAgICAgIClcbiAgICAgICAgOiAwO1xuICAgICAgY29uc3Qgbm9pc3lWID0gdHJ1ZVYgKyBoYXNoTm9pc2UoaSAqIDMuMTcpICogbm9pc2VNcztcbiAgICAgIGNvbnN0IHB4ID0gcGFkTCArICh0RGF5IC8gc3BhbkRheXMpICogcGxvdFc7XG4gICAgICBjb25zdCBweSA9IG1pZFkgLSAobm9pc3lWIC8gbWF4VikgKiAocGxvdEggKiAwLjQ2KTtcblxuICAgICAgLy8gRXJyb3IgYmFyXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMzUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhweCwgcHkgLSA2KTtcbiAgICAgIGN0eC5saW5lVG8ocHgsIHB5ICsgNik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzM4YmRmOCc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHB4LCBweSwgMy4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIFBsYXllcidzIHR1bmVkIHNpbmUgbW9kZWwgb3ZlcmxheVxuICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0YXRlLmV2YWx1YXRpb24ubG9ja2VkID8gJyMzNGQzOTknIDogJyNmNTllMGInO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjg7XG4gICAgY3R4LnNldExpbmVEYXNoKHN0YXRlLmV2YWx1YXRpb24ubG9ja2VkID8gW10gOiBbNywgNV0pO1xuICAgIGN0eC5zaGFkb3dDb2xvciA9IGN0eC5zdHJva2VTdHlsZTtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDEwO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSAxNDA7IGkrKykge1xuICAgICAgY29uc3QgdERheSA9IChpIC8gMTQwKSAqIHNwYW5EYXlzO1xuICAgICAgY29uc3QgbW9kZWxWID0gY29tcHV0ZVJhZGlhbFZlbG9jaXR5KFxuICAgICAgICBzdGF0ZS5yYWRpYWwucGVyaW9kTWF0Y2gsXG4gICAgICAgIHN0YXRlLnJhZGlhbC5hbXBsaXR1ZGVNYXRjaCxcbiAgICAgICAgc3RhdGUucmFkaWFsLnBoYXNlU2hpZnQsXG4gICAgICAgIHREYXksXG4gICAgICApO1xuICAgICAgY29uc3QgcHggPSBwYWRMICsgKHREYXkgLyBzcGFuRGF5cykgKiBwbG90VztcbiAgICAgIGNvbnN0IHB5ID0gbWlkWSAtIChtb2RlbFYgLyBtYXhWKSAqIChwbG90SCAqIDAuNDYpO1xuICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVySW1hZ2luZyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgdzogbnVtYmVyLCBoOiBudW1iZXIsIHN0YXRlOiBSZW5kZXJDb250ZXh0U3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9IHcgKiAwLjU7XG4gICAgY29uc3QgY3kgPSBoICogMC41O1xuICAgIGNvbnN0IGZpZWxkUiA9IE1hdGgubWluKHcsIGgpICogMC40MjtcbiAgICB0aGlzLmltYWdpbmdGaWVsZFJlY3QgPSB7IGN4LCBjeSwgcmFkaXVzOiBmaWVsZFIgfTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgLy8gQ2lyY3VsYXIgdGVsZXNjb3BlIGFwZXJ0dXJlIGNsaXBcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIGZpZWxkUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzAzMDcxMic7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICAvLyBQb2xhciByZXRpY2xlIHJpbmdzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTIsIDIxMSwgMTUzLCAwLjE0KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgZm9yIChjb25zdCBmcmFjIG9mIFswLjMzLCAwLjY2LCAxLjBdKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgZmllbGRSICogZnJhYywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhjeCAtIGZpZWxkUiwgY3kpO1xuICAgIGN0eC5saW5lVG8oY3ggKyBmaWVsZFIsIGN5KTtcbiAgICBjdHgubW92ZVRvKGN4LCBjeSAtIGZpZWxkUik7XG4gICAgY3R4LmxpbmVUbyhjeCwgY3kgKyBmaWVsZFIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIENhbGN1bGF0ZSBnbGFyZSBzdXBwcmVzc2lvbiBiYXNlZCBvbiBob3cgd2VsbCB0aGUgY29yb25hZ3JhcGggbWFzayBjb3ZlcnMgdGhlIHN0YXJcbiAgICBjb25zdCBtYXNrUHhYID0gY3ggKyBzdGF0ZS5pbWFnaW5nLm1hc2tYICogZmllbGRSICogMjtcbiAgICBjb25zdCBtYXNrUHhZID0gY3kgKyBzdGF0ZS5pbWFnaW5nLm1hc2tZICogZmllbGRSICogMjtcbiAgICBjb25zdCBtYXNrUHhSID0gc3RhdGUuaW1hZ2luZy5tYXNrUmFkaXVzICogZmllbGRSO1xuICAgIGNvbnN0IGRpc3RUb1N0YXIgPSBNYXRoLmh5cG90KHN0YXRlLmltYWdpbmcubWFza1gsIHN0YXRlLmltYWdpbmcubWFza1kpO1xuICAgIGNvbnN0IGhhc0FPID0gc3RhdGUudW5sb2NrZWRVcGdyYWRlcy5pbmNsdWRlcygnYWRhcHRpdmVfb3B0aWNzJyk7XG5cbiAgICAvLyBHbGFyZSBsZWFrcyBzdHJvbmdseSBpZiBtYXNrIGlzbid0IGNlbnRlcmVkIG92ZXIgc3RhclxuICAgIGNvbnN0IGdsYXJlTGVhayA9IE1hdGgubWluKDEsIGRpc3RUb1N0YXIgLyAwLjE0ICsgTWF0aC5tYXgoMCwgMC4xOCAtIHN0YXRlLmltYWdpbmcubWFza1JhZGl1cykgKiA0KTtcbiAgICBjb25zdCBleHBCb29zdCA9IDAuNSArIChzdGF0ZS5pbWFnaW5nLmV4cG9zdXJlIC8gMTAwKSAqIDEuMTtcblxuICAgIC8vIERyYXcgYmxpbmRpbmcgaG9zdCBzdGFyIGdsYXJlICsgZGlmZnJhY3Rpb24gc3Bpa2VzXG4gICAgY29uc3QgZ2xhcmVBbHBoYSA9IE1hdGgubWluKDEsICgwLjI4ICsgZ2xhcmVMZWFrICogMC44NSkgKiBleHBCb29zdCk7XG4gICAgY29uc3QgZ2xhcmVSID0gZmllbGRSICogKDAuNDUgKyBnbGFyZUxlYWsgKiAwLjY1KTtcbiAgICBjb25zdCBzdGFyR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgY3ksIDQsIGN4LCBjeSwgZ2xhcmVSKTtcbiAgICBzdGFyR3JhZC5hZGRDb2xvclN0b3AoMCwgYHJnYmEoMjU1LCAyNTUsIDI1NSwgJHtnbGFyZUFscGhhLnRvRml4ZWQoMil9KWApO1xuICAgIHN0YXJHcmFkLmFkZENvbG9yU3RvcCgwLjI1LCBgcmdiYSgxODYsIDIzMCwgMjUzLCAkeyhnbGFyZUFscGhhICogMC43MikudG9GaXhlZCgyKX0pYCk7XG4gICAgc3RhckdyYWQuYWRkQ29sb3JTdG9wKDAuNiwgYHJnYmEoNTYsIDE4OSwgMjQ4LCAkeyhnbGFyZUFscGhhICogMC4yMikudG9GaXhlZCgyKX0pYCk7XG4gICAgc3RhckdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDAsIDAsIDAsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHN0YXJHcmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgZ2xhcmVSLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIFRlbGVzY29wZSBkaWZmcmFjdGlvbiBzcGlrZXNcbiAgICBpZiAoZ2xhcmVMZWFrID4gMC4xMikge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjI0LCAyNDIsIDI1NCwgJHsoZ2xhcmVMZWFrICogMC41NSkudG9GaXhlZCgyKX0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgY29uc3Qgc3Bpa2VMZW4gPSBmaWVsZFIgKiAoMC40NSArIGdsYXJlTGVhayAqIDAuNSk7XG4gICAgICBmb3IgKGNvbnN0IGFuZyBvZiBbMCwgTWF0aC5QSSAqIDAuNSwgTWF0aC5QSSAqIDAuMjUsIE1hdGguUEkgKiAwLjc1XSkge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oY3ggLSBNYXRoLmNvcyhhbmcpICogc3Bpa2VMZW4sIGN5IC0gTWF0aC5zaW4oYW5nKSAqIHNwaWtlTGVuKTtcbiAgICAgICAgY3R4LmxpbmVUbyhjeCArIE1hdGguY29zKGFuZykgKiBzcGlrZUxlbiwgY3kgKyBNYXRoLnNpbihhbmcpICogc3Bpa2VMZW4pO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGF0bW9zcGhlcmljIHNwZWNrbGUgbm9pc2UgKHJlZHVjZWQgYnkgQWRhcHRpdmUgT3B0aWNzIHVwZ3JhZGUpXG4gICAgY29uc3Qgc3BlY2tsZUNvdW50ID0gaGFzQU8gPyAxNCA6IDM4O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3BlY2tsZUNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSBoYXNoTm9pc2UoaSAqIDUuMyArIE1hdGguZmxvb3Ioc3RhdGUudGltZSAqIDQpICogMC4wMykgKiBNYXRoLlBJO1xuICAgICAgY29uc3QgciA9ICgwLjE1ICsgTWF0aC5hYnMoaGFzaE5vaXNlKGkgKiA5LjEpKSAqIDAuNjIpICogZmllbGRSO1xuICAgICAgY29uc3Qgc3ggPSBjeCArIE1hdGguY29zKGEpICogcjtcbiAgICAgIGNvbnN0IHN5ID0gY3kgKyBNYXRoLnNpbihhKSAqIHI7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMTQ4LCAxOTcsIDI1NSwgJHsoMC4wNiArIGdsYXJlTGVhayAqIDAuMTYpLnRvRml4ZWQoMil9KWA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHN4LCBzeSwgMi4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIERyYXcgZmFpbnQgZGlyZWN0bHktaW1hZ2VkIGV4b3BsYW5ldCBpZiB0aGlzIHN0YXIgaGFzIG9uZSFcbiAgICBjb25zdCByZWxldmFudCA9IGlzSW5zdHJ1bWVudFJlbGV2YW50KHN0YXRlLnRhcmdldCwgJ2ltYWdpbmcnKTtcbiAgICBjb25zdCB2aXMgPSBzdGF0ZS5ldmFsdWF0aW9uLnBsYW5ldFZpc2liaWxpdHk7XG4gICAgaWYgKHJlbGV2YW50ICYmIHZpcyA+IDAuMjIpIHtcbiAgICAgIGNvbnN0IHBBbmdsZSA9IHN0YXRlLnRhcmdldC5pbWFnaW5nQW5nbGVSYWQgKyBNYXRoLnNpbihzdGF0ZS50aW1lICogMC4yNSkgKiAwLjAzO1xuICAgICAgY29uc3QgcERpc3QgPSBzdGF0ZS50YXJnZXQuaW1hZ2luZ0Rpc3ROb3JtICogZmllbGRSO1xuICAgICAgY29uc3QgcHggPSBjeCArIE1hdGguY29zKHBBbmdsZSkgKiBwRGlzdDtcbiAgICAgIGNvbnN0IHB5ID0gY3kgKyBNYXRoLnNpbihwQW5nbGUpICogcERpc3Q7XG4gICAgICBjb25zdCBwciA9IE1hdGgubWF4KDEzLCBmaWVsZFIgKiAwLjExKTtcblxuICAgICAgdGhpcy5pbWFnaW5nUGxhbmV0U2NyZWVuUG9zID0geyB4OiBweCwgeTogcHksIHI6IHByICsgMTIsIHZpc2libGU6IHZpcyA+PSAwLjcyIH07XG5cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBNYXRoLm1pbigxLCAodmlzIC0gMC4xOCkgLyAwLjc1KTtcbiAgICAgIC8vIFdhcm0gaW5mcmFyZWQgZ2xvdyBoYWxvXG4gICAgICBjb25zdCBwSGFsbyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChweCwgcHksIDIsIHB4LCBweSwgcHIgKiAyLjEpO1xuICAgICAgcEhhbG8uYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDUyLCAyMTEsIDE1MywgMC44NSknKTtcbiAgICAgIHBIYWxvLmFkZENvbG9yU3RvcCgwLjQ1LCAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMzUpJyk7XG4gICAgICBwSGFsby5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMCwgMCwgMCwgMCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBwSGFsbztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHgsIHB5LCBwciAqIDIuMSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5wbGFuZXRJbWFnZXNbc3RhdGUudGFyZ2V0LmFyY2hldHlwZV0gfHwgdGhpcy5wbGFuZXRJbWFnZXMud2lkZV9naWFudDtcbiAgICAgIGlmIChzcHJpdGUpIHtcbiAgICAgICAgY3R4LmRyYXdJbWFnZShzcHJpdGUsIHB4IC0gcHIsIHB5IC0gcHIsIHByICogMiwgcHIgKiAyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzM0ZDM5OSc7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhweCwgcHksIHByICogMC42LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFRhcmdldCBsb2NrIHJldGljbGUgYXJvdW5kIHZpc2libGUgcGxhbmV0XG4gICAgICBpZiAodmlzID49IDAuNzIpIHtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gc3RhdGUuaW1hZ2luZy5wbGFuZXRDbGlja2VkID8gJyMzNGQzOTknIDogJyNmYmJmMjQnO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgICAgY3R4LnNldExpbmVEYXNoKHN0YXRlLmltYWdpbmcucGxhbmV0Q2xpY2tlZCA/IFtdIDogWzUsIDRdKTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHB4LCBweSwgcHIgKyA2ICsgTWF0aC5zaW4oc3RhdGUudGltZSAqIDUpICogMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAgICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBzdGF0ZS5pbWFnaW5nLnBsYW5ldENsaWNrZWQgPyAnIzM0ZDM5OScgOiAnI2ZiYmYyNCc7XG4gICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KHN0YXRlLmltYWdpbmcucGxhbmV0Q2xpY2tlZCA/ICdMT0NLRUQnIDogJ1RBUCBQTEFORVQnLCBweCwgcHkgKyBwciArIDE5KTtcbiAgICAgIH1cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaW1hZ2luZ1BsYW5ldFNjcmVlblBvcy52aXNpYmxlID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gRHJhdyBkcmFnZ2FibGUgQ29yb25hZ3JhcGggTWFzayAob2NjdWx0aW5nIGRpc2spXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMDcwZDFjJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBkaXN0VG9TdGFyIDw9IDAuMDggPyAnIzM0ZDM5OScgOiAnIzM4YmRmOCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhtYXNrUHhYLCBtYXNrUHhZLCBtYXNrUHhSLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBDcm9zc2hhaXIgaW5zaWRlIG1hc2tcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKG1hc2tQeFggLSAxMCwgbWFza1B4WSk7XG4gICAgY3R4LmxpbmVUbyhtYXNrUHhYICsgMTAsIG1hc2tQeFkpO1xuICAgIGN0eC5tb3ZlVG8obWFza1B4WCwgbWFza1B4WSAtIDEwKTtcbiAgICBjdHgubGluZVRvKG1hc2tQeFgsIG1hc2tQeFkgKyAxMCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjOTRhM2I4JztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KCdEUkFHIE1BU0snLCBtYXNrUHhYLCBtYXNrUHhZICsgbWFza1B4UiAtIDEwKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7IC8vIGVuZCBhcGVydHVyZSBjbGlwXG5cbiAgICAvLyBPdXRlciBhcGVydHVyZSBiZXplbFxuICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0YXRlLmV2YWx1YXRpb24ubG9ja2VkID8gJyMzNGQzOTknIDogJ3JnYmEoNTIsIDIxMSwgMTUzLCAwLjUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgZmllbGRSLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gTGFiZWwgdG9wLWxlZnRcbiAgICBjdHguZm9udCA9ICc2MDAgMTFweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyMzNGQzOTknO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LmZpbGxUZXh0KCdJTkZSQVJFRCBDT1JPTkFHUkFQSCBGSUVMRCcsIDE4LCAyMik7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTWljcm9sZW5zaW5nKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCB3OiBudW1iZXIsIGg6IG51bWJlciwgc3RhdGU6IFJlbmRlckNvbnRleHRTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IHBhZEwgPSB3IDwgNTIwID8gNDQgOiA2MjtcbiAgICBjb25zdCBwYWRSID0gMTg7XG4gICAgY29uc3QgcGFkVCA9IDM4O1xuICAgIGNvbnN0IHBhZEIgPSAzNDtcbiAgICBjb25zdCBwbG90VyA9IE1hdGgubWF4KDgwLCB3IC0gcGFkTCAtIHBhZFIpO1xuICAgIGNvbnN0IHBsb3RIID0gTWF0aC5tYXgoODAsIGggLSBwYWRUIC0gcGFkQik7XG5cbiAgICB0aGlzLmRyYXdPc2NpbGxvc2NvcGVHcmlkKGN0eCwgcGFkTCwgcGFkVCwgcGxvdFcsIHBsb3RILCA4LCA0KTtcblxuICAgIGNvbnN0IHN0YXJ0RGF5ID0gc3RhdGUubWljcm8udGltZVdpbmRvdyAtIHN0YXRlLm1pY3JvLnpvb21TcGFuICogMC41O1xuICAgIGNvbnN0IGVuZERheSA9IHN0YXRlLm1pY3JvLnRpbWVXaW5kb3cgKyBzdGF0ZS5taWNyby56b29tU3BhbiAqIDAuNTtcbiAgICBjb25zdCBtaW5NYWcgPSAwLjg7XG4gICAgY29uc3QgbWF4TWFnID0gNC41O1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZm9udCA9ICc2MDAgMTFweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyNjMDg0ZmMnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LmZpbGxUZXh0KCdHUkFWSVRBVElPTkFMIE1BR05JRklDQVRJT04gKFx1MDBENyBCUklHSFRORVNTKScsIHBhZEwsIDIyKTtcbiAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICBjdHguZmlsbFN0eWxlID0gJyM5NGEzYjgnO1xuICAgIGN0eC5maWxsVGV4dChgV0lORE9XOiBEQVkgJHtNYXRoLnJvdW5kKHN0YXJ0RGF5KX0gXHUyMDEzICR7TWF0aC5yb3VuZChlbmREYXkpfWAsIHBhZEwgKyBwbG90VywgMjIpO1xuXG4gICAgLy8gWSB0aWNrc1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzY0NzQ4Yic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGZvciAoY29uc3QgbSBvZiBbMSwgMiwgMywgNF0pIHtcbiAgICAgIGNvbnN0IHB5ID0gcGFkVCArICgobWF4TWFnIC0gbSkgLyAobWF4TWFnIC0gbWluTWFnKSkgKiBwbG90SDtcbiAgICAgIGN0eC5maWxsVGV4dChgJHttfS4wXHUwMEQ3YCwgcGFkTCAtIDgsIHB5KTtcbiAgICB9XG5cbiAgICAvLyBYIHRpY2tzXG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LmZpbGxUZXh0KGBEYXkgJHtNYXRoLnJvdW5kKHN0YXJ0RGF5KX1gLCBwYWRMLCBwYWRUICsgcGxvdEggKyA4KTtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KGBEYXkgJHtNYXRoLnJvdW5kKHN0YXRlLm1pY3JvLnRpbWVXaW5kb3cpfWAsIHBhZEwgKyBwbG90VyAqIDAuNSwgcGFkVCArIHBsb3RIICsgOCk7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LmZpbGxUZXh0KGBEYXkgJHtNYXRoLnJvdW5kKGVuZERheSl9YCwgcGFkTCArIHBsb3RXLCBwYWRUICsgcGxvdEggKyA4KTtcblxuICAgIGNvbnN0IGhhc0Rlbm9pc2UgPSBzdGF0ZS51bmxvY2tlZFVwZ3JhZGVzLmluY2x1ZGVzKCdkZW5vaXNlX2Jvb3N0Jyk7XG4gICAgY29uc3Qgbm9pc2VTY2FsZSA9IChoYXNEZW5vaXNlID8gMC4wOCA6IDAuMTUpICogKDEuMiAtIHN0YXRlLm1pY3JvLnNlbnNpdGl2aXR5IC8gMTQwKTtcblxuICAgIC8vIFNtb290aCBzaW5nbGUtbGVucyByZWZlcmVuY2UgY3VydmUgKGRhc2hlZClcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjQ1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICBjdHguc2V0TGluZURhc2goWzUsIDVdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gMTQwOyBpKyspIHtcbiAgICAgIGNvbnN0IGQgPSBzdGFydERheSArIChpIC8gMTQwKSAqIChlbmREYXkgLSBzdGFydERheSk7XG4gICAgICBjb25zdCB7IGJhc2VNYWcgfSA9IGNvbXB1dGVNaWNyb2xlbnNpbmdNYWcoc3RhdGUudGFyZ2V0LCBkKTtcbiAgICAgIGNvbnN0IHB4ID0gcGFkTCArIChpIC8gMTQwKSAqIHBsb3RXO1xuICAgICAgY29uc3QgcHkgPSBwYWRUICsgKChtYXhNYWcgLSBNYXRoLm1pbihtYXhNYWcsIGJhc2VNYWcpKSAvIChtYXhNYWcgLSBtaW5NYWcpKSAqIHBsb3RIO1xuICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIC8vIEZ1bGwgZ3Jhdml0YXRpb25hbCBsZW5zaW5nIHNpZ25hbCArIGFub21hbHkgc3Bpa2VcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBzdGF0ZS5ldmFsdWF0aW9uLmxvY2tlZCA/ICcjMzRkMzk5JyA6ICcjYzA4NGZjJztcbiAgICBjdHgubGluZVdpZHRoID0gMi44O1xuICAgIGN0eC5zaGFkb3dDb2xvciA9IGN0eC5zdHJva2VTdHlsZTtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDEyO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBsZXQgcGVha1ggPSBwYWRMICsgcGxvdFcgKiAwLjU7XG4gICAgbGV0IHBlYWtZID0gcGFkVCArIHBsb3RIICogMC41O1xuICAgIGxldCBtYXhBbm9tID0gMDtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDE2MDsgaSsrKSB7XG4gICAgICBjb25zdCBkID0gc3RhcnREYXkgKyAoaSAvIDE2MCkgKiAoZW5kRGF5IC0gc3RhcnREYXkpO1xuICAgICAgY29uc3QgeyB0b3RhbE1hZywgYW5vbWFseU1hZyB9ID0gY29tcHV0ZU1pY3JvbGVuc2luZ01hZyhzdGF0ZS50YXJnZXQsIGQpO1xuICAgICAgY29uc3Qgbm9pc3kgPSB0b3RhbE1hZyArIGhhc2hOb2lzZShpICogMi40MSArIE1hdGguZmxvb3Ioc3RhdGUudGltZSAqIDUpICogMC4wNSkgKiBub2lzZVNjYWxlO1xuICAgICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KG1pbk1hZywgTWF0aC5taW4obWF4TWFnLCBub2lzeSkpO1xuICAgICAgY29uc3QgcHggPSBwYWRMICsgKGkgLyAxNjApICogcGxvdFc7XG4gICAgICBjb25zdCBweSA9IHBhZFQgKyAoKG1heE1hZyAtIGNsYW1wZWQpIC8gKG1heE1hZyAtIG1pbk1hZykpICogcGxvdEg7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyhweCwgcHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHB4LCBweSk7XG5cbiAgICAgIGlmIChhbm9tYWx5TWFnID4gbWF4QW5vbSkge1xuICAgICAgICBtYXhBbm9tID0gYW5vbWFseU1hZztcbiAgICAgICAgcGVha1ggPSBweDtcbiAgICAgICAgcGVha1kgPSBweTtcbiAgICAgIH1cbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcblxuICAgIC8vIEhpZ2hsaWdodCBkZXRlY3RlZCBwbGFuZXRhcnkgY2F1c3RpYyBzcGlrZVxuICAgIGlmIChtYXhBbm9tID4gMC4yNSAmJiBzdGF0ZS5taWNyby5zZW5zaXRpdml0eSA+PSA0NSkge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gc3RhdGUuZXZhbHVhdGlvbi5sb2NrZWQgPyAnIzM0ZDM5OScgOiAnI2ZiYmYyNCc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocGVha1gsIHBlYWtZLCAxMCArIE1hdGguc2luKHN0YXRlLnRpbWUgKiA2KSAqIDIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHN0YXRlLmV2YWx1YXRpb24ubG9ja2VkID8gJyMzNGQzOTknIDogJyNmYmJmMjQnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LmZpbGxUZXh0KFxuICAgICAgICBzdGF0ZS50YXJnZXQuaXNSb2d1ZUxlbnMgPyAnUk9HVUUgRkxBU0gnIDogJ1BMQU5FVCBTUElLRScsXG4gICAgICAgIE1hdGgubWluKHBhZEwgKyBwbG90VyAtIDQ0LCBNYXRoLm1heChwYWRMICsgNDQsIHBlYWtYKSksXG4gICAgICAgIE1hdGgubWF4KHBhZFQgKyAxNCwgcGVha1kgLSAxNiksXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIEFuaW1hdGVkIEVpbnN0ZWluIFJpbmcgaW5zZXQgaW4gdG9wLWxlZnQgb2YgcGxvdFxuICAgIGlmIChwbG90VyA+IDI2MCAmJiBwbG90SCA+IDE1MCkge1xuICAgICAgY29uc3QgckJveCA9IDY0O1xuICAgICAgY29uc3QgYnggPSBwYWRMICsgMTA7XG4gICAgICBjb25zdCBieSA9IHBhZFQgKyAxMDtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg1LCAxMSwgMjQsIDAuODUpJztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE5MiwgMTMyLCAyNTIsIDAuNCknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgucm91bmRSZWN0KGJ4LCBieSwgckJveCwgckJveCwgOCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjb25zdCBlY3ggPSBieCArIHJCb3ggKiAwLjU7XG4gICAgICBjb25zdCBlY3kgPSBieSArIHJCb3ggKiAwLjU0O1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbihzdGF0ZS50aW1lICogMi4yKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDE5MiwgMTMyLCAyNTIsICR7KDAuNDUgKyBwdWxzZSAqIDAuNSkudG9GaXhlZCgyKX0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGVjeCwgZWN5LCAxNSArIHB1bHNlICogMi41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzA5MGQxNic7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGVjeCwgZWN5LCA1LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICBjdHguZm9udCA9ICc2MDAgOHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjYzA4NGZjJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dCgnRUlOU1RFSU4gUklORycsIGVjeCwgYnkgKyAzKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IHNvdW5kIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQge1xuICBDT05DRVBUX1BPUFVQUyxcbiAgR0xPU1NBUllfVEVSTVMsXG4gIElOU1RSVU1FTlRfTUVUQSxcbiAgU1RBUl9UQVJHRVRTLFxuICBUVVRPUklBTF9TVEVQUyxcbiAgVVBHUkFERVMsXG59IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgeyBPYnNlcnZhdG9yeVJlbmRlcmVyIH0gZnJvbSAnLi9yZW5kZXJlcic7XG5pbXBvcnQgeyBldmFsdWF0ZUluc3RydW1lbnQsIGlzSW5zdHJ1bWVudFJlbGV2YW50LCB0eXBlIFNpZ25hbEV2YWx1YXRpb24gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUge1xuICBJbWFnaW5nQ29udHJvbHMsXG4gIEluc3RydW1lbnRJZCxcbiAgTWVudG9yTWVzc2FnZSxcbiAgTWljcm9sZW5zaW5nQ29udHJvbHMsXG4gIFBsYW5ldEFyY2hldHlwZSxcbiAgUmFkaWFsQ29udHJvbHMsXG4gIFNhdmVEYXRhLFxuICBTY3JlZW5TdGF0ZSxcbiAgU3RhclRhcmdldCxcbiAgVHJhbnNpdENvbnRyb2xzLFxuICBVcGdyYWRlSWQsXG4gIFZpZXdNb2RlLFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnc3RhcmxpZ2h0X2xhYl9zYXZlX3YxJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgZ3JhbnRzOiAwLFxuICBzY29yZTogMCxcbiAgdW5sb2NrZWRVcGdyYWRlczogW10sXG4gIHByb2dyZXNzOiB7fSxcbiAgc2VlbkNvbmNlcHRzOiBbXSxcbiAgdHV0b3JpYWxDb21wbGV0ZWQ6IGZhbHNlLFxufTtcblxuZnVuY3Rpb24gYXJjaGV0eXBlU3ByaXRlUGF0aChhcmNoOiBQbGFuZXRBcmNoZXR5cGUpOiBzdHJpbmcge1xuICBzd2l0Y2ggKGFyY2gpIHtcbiAgICBjYXNlICdob3RfanVwaXRlcic6XG4gICAgICByZXR1cm4gJ2Fzc2V0cy9zcHJpdGVzL3BsYW5ldF9ob3RfanVwaXRlci5wbmcnO1xuICAgIGNhc2UgJ3JvY2t5X2VhcnRoJzpcbiAgICAgIHJldHVybiAnYXNzZXRzL3Nwcml0ZXMvcGxhbmV0X3JvY2t5X2VhcnRoLnBuZyc7XG4gICAgY2FzZSAnd2lkZV9naWFudCc6XG4gICAgICByZXR1cm4gJ2Fzc2V0cy9zcHJpdGVzL3BsYW5ldF93aWRlX2dpYW50LnBuZyc7XG4gICAgY2FzZSAncm9ndWVfd29ybGQnOlxuICAgICAgcmV0dXJuICdhc3NldHMvc3ByaXRlcy9wbGFuZXRfcm9ndWVfd29ybGQucG5nJztcbiAgICBkZWZhdWx0OlxuICAgICAgcmV0dXJuICdhc3NldHMvc3ByaXRlcy9tZW50b3JfYXJpYS5wbmcnO1xuICB9XG59XG5cbmNsYXNzIFN0YXJsaWdodExhYkFwcCB7XG4gIHByaXZhdGUgcmVuZGVyZXI6IE9ic2VydmF0b3J5UmVuZGVyZXI7XG4gIHByaXZhdGUgc2F2ZTogU2F2ZURhdGEgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcblxuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHZpZXdNb2RlOiBWaWV3TW9kZSA9ICdjb25zb2xlJztcbiAgcHJpdmF0ZSBpbnN0cnVtZW50OiBJbnN0cnVtZW50SWQgPSAndHJhbnNpdCc7XG4gIHByaXZhdGUgdGFyZ2V0SWQ6IHN0cmluZyA9IFNUQVJfVEFSR0VUU1swXS5pZDtcbiAgcHJpdmF0ZSBob3ZlcmVkVGFyZ2V0SWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgdHJhbnNpdDogVHJhbnNpdENvbnRyb2xzID0geyBkZW5vaXNlOiAxOCwgcGVyaW9kRm9sZDogNS40IH07XG4gIHByaXZhdGUgcmFkaWFsOiBSYWRpYWxDb250cm9scyA9IHsgcGVyaW9kTWF0Y2g6IDQuMCwgYW1wbGl0dWRlTWF0Y2g6IDE0MCwgcGhhc2VTaGlmdDogNDAgfTtcbiAgcHJpdmF0ZSBpbWFnaW5nOiBJbWFnaW5nQ29udHJvbHMgPSB7XG4gICAgbWFza1g6IDAuMjYsXG4gICAgbWFza1k6IC0wLjIyLFxuICAgIG1hc2tSYWRpdXM6IDAuMTYsXG4gICAgZXhwb3N1cmU6IDQwLFxuICAgIHBsYW5ldENsaWNrZWQ6IGZhbHNlLFxuICB9O1xuICBwcml2YXRlIG1pY3JvOiBNaWNyb2xlbnNpbmdDb250cm9scyA9IHsgdGltZVdpbmRvdzogMzAsIHpvb21TcGFuOiA1Miwgc2Vuc2l0aXZpdHk6IDMwIH07XG5cbiAgcHJpdmF0ZSBsYXN0RXZhbHVhdGlvbjogU2lnbmFsRXZhbHVhdGlvbjtcbiAgcHJpdmF0ZSB3YXNMb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB0dXRvcmlhbFN0ZXAgPSAwOyAvLyAwID0gbm90IGFjdGl2ZSwgMS4uMyA9IHN0ZXBzXG4gIHByaXZhdGUgc2ltVGltZSA9IDA7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFJhZk1zID0gMDtcbiAgcHJpdmF0ZSBkcmFnZ2luZ01hc2sgPSBmYWxzZTtcblxuICAvLyBET00gcmVmc1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGFwcFNoZWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FwcC1zaGVsbCcpITtcbiAgcHJpdmF0ZSB0dXRvcmlhbEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1iYW5uZXInKSE7XG4gIHByaXZhdGUgdHV0QmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LWJhZGdlJykhO1xuICBwcml2YXRlIHR1dEhlYWRpbmcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LWhlYWRpbmcnKSE7XG4gIHByaXZhdGUgdHV0Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtYm9keScpITtcbiAgcHJpdmF0ZSB0dXRTa2lwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1za2lwJykhO1xuICBwcml2YXRlIHR1dE5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LW5leHQnKSE7XG4gIHByaXZhdGUgbWFpbkNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtYWluLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGJnQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JnLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGh1ZExvZ2dlZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbG9nZ2VkJykhO1xuICBwcml2YXRlIGh1ZEdyYW50cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZ3JhbnRzJykhO1xuICBwcml2YXRlIGh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgcHJpdmF0ZSBidG5WaWV3Q29uc29sZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdmlldy1jb25zb2xlJykhO1xuICBwcml2YXRlIGJ0blZpZXdNYXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXZpZXctbWFwJykhO1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSE7XG4gIHByaXZhdGUgc2lnbmFsU3RhdHVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NpZ25hbC1zdGF0dXMnKSE7XG4gIHByaXZhdGUgc2lnbmFsUGN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NpZ25hbC1wY3QnKSE7XG4gIHByaXZhdGUgc2lnbmFsQmFyRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzaWduYWwtYmFyLWZpbGwnKSE7XG4gIHByaXZhdGUgc2lnbmFsSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzaWduYWwtaGludCcpITtcbiAgcHJpdmF0ZSB0YXJnZXRDb2RlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhcmdldC1jb2RlJykhO1xuICBwcml2YXRlIHRhcmdldERpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFyZ2V0LWRpc3QnKSE7XG4gIHByaXZhdGUgdGFyZ2V0TmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YXJnZXQtbmFtZScpITtcbiAgcHJpdmF0ZSB0YXJnZXRUeXBlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhcmdldC10eXBlJykhO1xuICBwcml2YXRlIHRhcmdldEJyaWVmID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhcmdldC1icmllZicpITtcbiAgcHJpdmF0ZSBjcm9zc1ZhbEJhZGdlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjcm9zcy12YWwtYmFkZ2VzJykhO1xuICBwcml2YXRlIGNvbnRyb2xzQ29udGFpbmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3RydW1lbnQtY29udHJvbHMnKSE7XG4gIHByaXZhdGUgaW5saW5lVGVybXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5saW5lLXRlcm1zJykhO1xuICBwcml2YXRlIGJ0bkNvbmZpcm0gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbmZpcm0nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5GbGFnRnAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWZsYWctZnAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbEJhY2tkcm9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWJhY2tkcm9wJykhO1xuICBwcml2YXRlIG1vZGFsVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtdGl0bGUnKSE7XG4gIHByaXZhdGUgbW9kYWxCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWJvZHknKSE7XG4gIHByaXZhdGUgbW9kYWxGb290ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtZm9vdGVyJykhO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMucmVuZGVyZXIgPSBuZXcgT2JzZXJ2YXRvcnlSZW5kZXJlcih0aGlzLmJnQ2FudmFzLCB0aGlzLm1haW5DYW52YXMpO1xuICAgIHRoaXMubGFzdEV2YWx1YXRpb24gPSBldmFsdWF0ZUluc3RydW1lbnQoXG4gICAgICB0aGlzLmdldFRhcmdldCgpLFxuICAgICAgdGhpcy5pbnN0cnVtZW50LFxuICAgICAgdGhpcy50cmFuc2l0LFxuICAgICAgdGhpcy5yYWRpYWwsXG4gICAgICB0aGlzLmltYWdpbmcsXG4gICAgICB0aGlzLm1pY3JvLFxuICAgICAgdGhpcy5zYXZlLnVubG9ja2VkVXBncmFkZXMsXG4gICAgKTtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgICB2b2lkIHRoaXMuaW5pdEFzeW5jKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGluaXRBc3luYygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgICBzb3VuZC5wcmVsb2FkKCksXG4gICAgICBkb2N1bWVudC5mb250cz8ucmVhZHk/LmNhdGNoKCgpID0+IHVuZGVmaW5lZCksXG4gICAgICB0aGlzLmh5ZHJhdGVTYXZlKCksXG4gICAgXSk7XG4gICAgdGhpcy5yZW5kZXJlci5yZXNpemUoKTtcbiAgICB0aGlzLnJlbmRlclVJKCk7XG4gICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG5cbiAgICByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IFtTQVZFX0tFWV06IHRoaXMuc2F2ZSB9KSwgeyBpbnRlcnZhbE1zOiAxMjAwMCwga2V5OiBTQVZFX0tFWSB9KTtcbiAgICB0aGlzLmxhc3RSYWZNcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgobm93KSA9PiB0aGlzLmxvb3Aobm93KSk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4+KFNBVkVfS0VZLCBERUZBVUxUX1NBVkUpO1xuICAgICAgaWYgKHJhdyAmJiB0eXBlb2YgcmF3ID09PSAnb2JqZWN0Jykge1xuICAgICAgICB0aGlzLnNhdmUgPSB7XG4gICAgICAgICAgLi4uc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSksXG4gICAgICAgICAgLi4ucmF3LFxuICAgICAgICAgIGdyYW50czogTnVtYmVyLmlzRmluaXRlKHJhdy5ncmFudHMpID8gTnVtYmVyKHJhdy5ncmFudHMpIDogMCxcbiAgICAgICAgICBzY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdy5zY29yZSkgPyBOdW1iZXIocmF3LnNjb3JlKSA6IDAsXG4gICAgICAgICAgdW5sb2NrZWRVcGdyYWRlczogQXJyYXkuaXNBcnJheShyYXcudW5sb2NrZWRVcGdyYWRlcykgPyByYXcudW5sb2NrZWRVcGdyYWRlcyA6IFtdLFxuICAgICAgICAgIHByb2dyZXNzOiByYXcucHJvZ3Jlc3MgJiYgdHlwZW9mIHJhdy5wcm9ncmVzcyA9PT0gJ29iamVjdCcgPyByYXcucHJvZ3Jlc3MgOiB7fSxcbiAgICAgICAgICBzZWVuQ29uY2VwdHM6IEFycmF5LmlzQXJyYXkocmF3LnNlZW5Db25jZXB0cykgPyByYXcuc2VlbkNvbmNlcHRzIDogW10sXG4gICAgICAgICAgdHV0b3JpYWxDb21wbGV0ZWQ6IEJvb2xlYW4ocmF3LnR1dG9yaWFsQ29tcGxldGVkKSxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuc2F2ZSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdFNhdmUoKTogdm9pZCB7XG4gICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHRoaXMuc2F2ZSk7XG4gIH1cblxuICBwcml2YXRlIGdldFRhcmdldCgpOiBTdGFyVGFyZ2V0IHtcbiAgICByZXR1cm4gU1RBUl9UQVJHRVRTLmZpbmQoKHQpID0+IHQuaWQgPT09IHRoaXMudGFyZ2V0SWQpIHx8IFNUQVJfVEFSR0VUU1swXTtcbiAgfVxuXG4gIHByaXZhdGUgaXNTZWN0b3JVbmxvY2tlZChzZWN0b3I6IDEgfCAyIHwgMyk6IGJvb2xlYW4ge1xuICAgIGlmIChzZWN0b3IgPT09IDEpIHJldHVybiB0cnVlO1xuICAgIGlmIChzZWN0b3IgPT09IDIpIHJldHVybiB0aGlzLnNhdmUudW5sb2NrZWRVcGdyYWRlcy5pbmNsdWRlcygnc2VjdG9yXzInKTtcbiAgICByZXR1cm4gdGhpcy5zYXZlLnVubG9ja2VkVXBncmFkZXMuaW5jbHVkZXMoJ3NlY3Rvcl8zJyk7XG4gIH1cblxuICBwcml2YXRlIGdldExvZ2dlZENvdW50KCk6IG51bWJlciB7XG4gICAgcmV0dXJuIFNUQVJfVEFSR0VUUy5maWx0ZXIoKHQpID0+IHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnNhdmUucHJvZ3Jlc3NbdC5pZF07XG4gICAgICByZXR1cm4gQm9vbGVhbihwPy5mdWxseUxvZ2dlZCB8fCBwPy5mbGFnZ2VkRmFsc2VQb3NpdGl2ZSk7XG4gICAgfSkubGVuZ3RoO1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB7XG4gICAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICAgIHZpZXdNb2RlOiB0aGlzLnZpZXdNb2RlLFxuICAgICAgICBpbnN0cnVtZW50OiB0aGlzLmluc3RydW1lbnQsXG4gICAgICAgIHRhcmdldElkOiB0aGlzLnRhcmdldElkLFxuICAgICAgICBzY29yZTogdGhpcy5zYXZlLnNjb3JlLFxuICAgICAgICBncmFudHM6IHRoaXMuc2F2ZS5ncmFudHMsXG4gICAgICAgIGRpc2NvdmVyaWVzQ291bnQ6IHRoaXMuZ2V0TG9nZ2VkQ291bnQoKSxcbiAgICAgICAgdG90YWxUYXJnZXRzOiBTVEFSX1RBUkdFVFMubGVuZ3RoLFxuICAgICAgICBzaWduYWxNYXRjaDogdGhpcy5sYXN0RXZhbHVhdGlvbi5tYXRjaFBjdCxcbiAgICAgICAgdHV0b3JpYWxTdGVwOiB0aGlzLnR1dG9yaWFsU3RlcCxcbiAgICAgICAgbGl2ZXM6IDMsXG4gICAgICAgIHBsYXllcjogeyB4OiAwLCB5OiAwIH0sXG4gICAgICB9LFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc2ltVGltZSArPSBkdDtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuICAgICAgICB0aGlzLnJlbmRlckZyYW1lKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHNlbGVjdFRhcmdldDogKGlkOiBzdHJpbmcpID0+IHtcbiAgICAgICAgdGhpcy5zZWxlY3RUYXJnZXQoaWQsIHRydWUpO1xuICAgICAgfSxcbiAgICAgIHNlbGVjdEluc3RydW1lbnQ6IChpbnN0OiBJbnN0cnVtZW50SWQpID0+IHtcbiAgICAgICAgdGhpcy5zZWxlY3RJbnN0cnVtZW50KGluc3QpO1xuICAgICAgfSxcbiAgICAgIGF1dG9UdW5lQ3VycmVudDogKCkgPT4ge1xuICAgICAgICBjb25zdCB0ID0gdGhpcy5nZXRUYXJnZXQoKTtcbiAgICAgICAgaWYgKHRoaXMuaW5zdHJ1bWVudCA9PT0gJ3RyYW5zaXQnKSB7XG4gICAgICAgICAgdGhpcy50cmFuc2l0LmRlbm9pc2UgPSA4MjtcbiAgICAgICAgICB0aGlzLnRyYW5zaXQucGVyaW9kRm9sZCA9IHQub3JiaXRhbFBlcmlvZERheXM7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5pbnN0cnVtZW50ID09PSAncmFkaWFsJykge1xuICAgICAgICAgIHRoaXMucmFkaWFsLnBlcmlvZE1hdGNoID0gdC5vcmJpdGFsUGVyaW9kRGF5cztcbiAgICAgICAgICB0aGlzLnJhZGlhbC5hbXBsaXR1ZGVNYXRjaCA9IHQucnZBbXBsaXR1ZGVNcztcbiAgICAgICAgICB0aGlzLnJhZGlhbC5waGFzZVNoaWZ0ID0gdC5ydlBoYXNlRGVnO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuaW5zdHJ1bWVudCA9PT0gJ2ltYWdpbmcnKSB7XG4gICAgICAgICAgdGhpcy5pbWFnaW5nLm1hc2tYID0gMDtcbiAgICAgICAgICB0aGlzLmltYWdpbmcubWFza1kgPSAwO1xuICAgICAgICAgIHRoaXMuaW1hZ2luZy5tYXNrUmFkaXVzID0gdC5pbWFnaW5nT3B0aW1hbE1hc2s7XG4gICAgICAgICAgdGhpcy5pbWFnaW5nLmV4cG9zdXJlID0gTWF0aC5yb3VuZCh0LmltYWdpbmdPcHRpbWFsRXhwb3N1cmUgKiAxMDApO1xuICAgICAgICAgIHRoaXMuaW1hZ2luZy5wbGFuZXRDbGlja2VkID0gdHJ1ZTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLm1pY3JvLnRpbWVXaW5kb3cgPSB0LmlzUm9ndWVMZW5zID8gdC5sZW5zUGVha0RheSA6IHQubGVuc0Fub21hbHlEYXk7XG4gICAgICAgICAgdGhpcy5taWNyby56b29tU3BhbiA9IHQuaXNSb2d1ZUxlbnMgPyAxOCA6IDI2O1xuICAgICAgICAgIHRoaXMubWljcm8uc2Vuc2l0aXZpdHkgPSA4NDtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnJlbmRlclVJKCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHN5bmNIYW5kbGVTdGF0ZSgpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2NyZWVuID0gdGhpcy5zY3JlZW47XG4gICAgd2luZG93LmdhbWUuc3RhdGUudmlld01vZGUgPSB0aGlzLnZpZXdNb2RlO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmluc3RydW1lbnQgPSB0aGlzLmluc3RydW1lbnQ7XG4gICAgd2luZG93LmdhbWUuc3RhdGUudGFyZ2V0SWQgPSB0aGlzLnRhcmdldElkO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjb3JlID0gdGhpcy5zYXZlLnNjb3JlO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmdyYW50cyA9IHRoaXMuc2F2ZS5ncmFudHM7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuZGlzY292ZXJpZXNDb3VudCA9IHRoaXMuZ2V0TG9nZ2VkQ291bnQoKTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zaWduYWxNYXRjaCA9IHRoaXMubGFzdEV2YWx1YXRpb24ubWF0Y2hQY3Q7XG4gICAgd2luZG93LmdhbWUuc3RhdGUudHV0b3JpYWxTdGVwID0gdGhpcy50dXRvcmlhbFN0ZXA7XG4gICAgaWYgKHRoaXMuaW5zdHJ1bWVudCA9PT0gJ3RyYW5zaXQnKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5wbGF5ZXIgPSB7IHg6IHRoaXMudHJhbnNpdC5wZXJpb2RGb2xkLCB5OiB0aGlzLnRyYW5zaXQuZGVub2lzZSB9O1xuICAgIH0gZWxzZSBpZiAodGhpcy5pbnN0cnVtZW50ID09PSAncmFkaWFsJykge1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUucGxheWVyID0geyB4OiB0aGlzLnJhZGlhbC5wZXJpb2RNYXRjaCwgeTogdGhpcy5yYWRpYWwuYW1wbGl0dWRlTWF0Y2ggfTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuaW5zdHJ1bWVudCA9PT0gJ2ltYWdpbmcnKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5wbGF5ZXIgPSB7IHg6IE1hdGgucm91bmQodGhpcy5pbWFnaW5nLm1hc2tYICogMTAwKSwgeTogdGhpcy5pbWFnaW5nLmV4cG9zdXJlIH07XG4gICAgfSBlbHNlIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLnBsYXllciA9IHsgeDogdGhpcy5taWNyby50aW1lV2luZG93LCB5OiB0aGlzLm1pY3JvLnNlbnNpdGl2aXR5IH07XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBudWRnZUluc3RydW1lbnQoZHg6IG51bWJlciwgZHk6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnZpZXdNb2RlICE9PSAnY29uc29sZScpIHJldHVybjtcbiAgICBpZiAodGhpcy5pbnN0cnVtZW50ID09PSAndHJhbnNpdCcpIHtcbiAgICAgIHRoaXMudHJhbnNpdC5wZXJpb2RGb2xkID0gTnVtYmVyKE1hdGgubWF4KDEuMiwgTWF0aC5taW4oMTEuMCwgdGhpcy50cmFuc2l0LnBlcmlvZEZvbGQgKyBkeCAqIDAuMikpLnRvRml4ZWQoMSkpO1xuICAgICAgdGhpcy50cmFuc2l0LmRlbm9pc2UgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHRoaXMudHJhbnNpdC5kZW5vaXNlICsgZHkgKiA2KSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmluc3RydW1lbnQgPT09ICdyYWRpYWwnKSB7XG4gICAgICB0aGlzLnJhZGlhbC5wZXJpb2RNYXRjaCA9IE51bWJlcihNYXRoLm1heCgxLjIsIE1hdGgubWluKDExLjUsIHRoaXMucmFkaWFsLnBlcmlvZE1hdGNoICsgZHggKiAwLjIpKS50b0ZpeGVkKDEpKTtcbiAgICAgIHRoaXMucmFkaWFsLmFtcGxpdHVkZU1hdGNoID0gTWF0aC5tYXgoMTAsIE1hdGgubWluKDI1MCwgdGhpcy5yYWRpYWwuYW1wbGl0dWRlTWF0Y2ggKyBkeSAqIDEwKSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmluc3RydW1lbnQgPT09ICdpbWFnaW5nJykge1xuICAgICAgdGhpcy5pbWFnaW5nLm1hc2tYID0gTWF0aC5tYXgoLTAuNDUsIE1hdGgubWluKDAuNDUsIHRoaXMuaW1hZ2luZy5tYXNrWCArIGR4ICogMC4wNCkpO1xuICAgICAgdGhpcy5pbWFnaW5nLm1hc2tZID0gTWF0aC5tYXgoLTAuNDUsIE1hdGgubWluKDAuNDUsIHRoaXMuaW1hZ2luZy5tYXNrWSAtIGR5ICogMC4wNCkpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm1pY3JvLnRpbWVXaW5kb3cgPSBNYXRoLm1heCgxNSwgTWF0aC5taW4oODUsIHRoaXMubWljcm8udGltZVdpbmRvdyArIGR4ICogMikpO1xuICAgICAgdGhpcy5taWNyby5zZW5zaXRpdml0eSA9IE1hdGgubWF4KDEwLCBNYXRoLm1pbigxMDAsIHRoaXMubWljcm8uc2Vuc2l0aXZpdHkgKyBkeSAqIDUpKTtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB7XG4gICAgICB0aGlzLnJlbmRlcmVyLnJlc2l6ZSgpO1xuICAgICAgdGhpcy5yZW5kZXJGcmFtZSgpO1xuICAgIH0pO1xuXG4gICAgLy8gU3RhcnQgT2JzZXJ2YXRvcnkgQ1RBXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRPYnNlcnZhdG9yeSgpO1xuICAgIH0pO1xuXG4gICAgLy8gSW5saW5lIHR1dG9yaWFsIGJhbm5lciBidXR0b25zXG4gICAgdGhpcy50dXRTa2lwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICAgIHRoaXMuc2F2ZS50dXRvcmlhbENvbXBsZXRlZCA9IHRydWU7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICAgICAgdGhpcy5zeW5jSGFuZGxlU3RhdGUoKTtcbiAgICAgIHRoaXMucmVuZGVyZXIucmVzaXplKCk7XG4gICAgfSk7XG4gICAgdGhpcy50dXROZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA+IDAgJiYgdGhpcy50dXRvcmlhbFN0ZXAgPCBUVVRPUklBTF9TVEVQUy5sZW5ndGgpIHtcbiAgICAgICAgdGhpcy5zaG93VHV0b3JpYWxTdGVwKHRoaXMudHV0b3JpYWxTdGVwICsgMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgICAgIHRoaXMuc2F2ZS50dXRvcmlhbENvbXBsZXRlZCA9IHRydWU7XG4gICAgICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcbiAgICAgICAgdGhpcy5zeW5jSGFuZGxlU3RhdGUoKTtcbiAgICAgICAgdGhpcy5yZW5kZXJlci5yZXNpemUoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0cyAoMS00IGluc3RydW1lbnRzLCBNIHN0YXIgbWFwLCBBcnJvdy9XQVNEIHR1bmluZylcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydE9ic2VydmF0b3J5KCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnICYmICF0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKCF0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkgcmV0dXJuO1xuICAgICAgaWYgKGUua2V5ID09PSAnMScpIHRoaXMuc2VsZWN0SW5zdHJ1bWVudCgndHJhbnNpdCcpO1xuICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICcyJykgdGhpcy5zZWxlY3RJbnN0cnVtZW50KCdyYWRpYWwnKTtcbiAgICAgIGVsc2UgaWYgKGUua2V5ID09PSAnMycpIHRoaXMuc2VsZWN0SW5zdHJ1bWVudCgnaW1hZ2luZycpO1xuICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICc0JykgdGhpcy5zZWxlY3RJbnN0cnVtZW50KCdtaWNyb2xlbnNpbmcnKTtcbiAgICAgIGVsc2UgaWYgKGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdtJykgdGhpcy5zZXRWaWV3TW9kZSh0aGlzLnZpZXdNb2RlID09PSAnc3Rhcm1hcCcgPyAnY29uc29sZScgOiAnc3Rhcm1hcCcpO1xuICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd1JpZ2h0JyB8fCBlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnZCcpIHsgZS5wcmV2ZW50RGVmYXVsdCgpOyB0aGlzLm51ZGdlSW5zdHJ1bWVudCgxLCAwKTsgfVxuICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd0xlZnQnIHx8IGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdhJykgeyBlLnByZXZlbnREZWZhdWx0KCk7IHRoaXMubnVkZ2VJbnN0cnVtZW50KC0xLCAwKTsgfVxuICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd1VwJyB8fCBlLmtleS50b0xvd2VyQ2FzZSgpID09PSAndycpIHsgZS5wcmV2ZW50RGVmYXVsdCgpOyB0aGlzLm51ZGdlSW5zdHJ1bWVudCgwLCAxKTsgfVxuICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd0Rvd24nIHx8IGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdzJykgeyBlLnByZXZlbnREZWZhdWx0KCk7IHRoaXMubnVkZ2VJbnN0cnVtZW50KDAsIC0xKTsgfVxuICAgIH0pO1xuXG4gICAgLy8gVG9wIG5hdiBidXR0b25zXG4gICAgdGhpcy5idG5WaWV3Q29uc29sZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNldFZpZXdNb2RlKCdjb25zb2xlJyk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5WaWV3TWFwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2V0Vmlld01vZGUoJ3N0YXJtYXAnKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNhdGFsb2cnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuQ2F0YWxvZ01vZGFsKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ncmFudHMnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuR3JhbnRzTW9kYWwoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMub3Blbkdsb3NzYXJ5TW9kYWwoKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICB9KTtcblxuICAgIC8vIEluc3RydW1lbnQgdGFic1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuaW5zdC10YWInKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgaW5zdCA9IGJ0bi5kYXRhc2V0Lmluc3QgYXMgSW5zdHJ1bWVudElkO1xuICAgICAgICB0aGlzLnNlbGVjdEluc3RydW1lbnQoaW5zdCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIEFjdGlvbiBidXR0b25zXG4gICAgdGhpcy5idG5Db25maXJtLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5oYW5kbGVDb25maXJtKGZhbHNlKSk7XG4gICAgdGhpcy5idG5GbGFnRnAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZUNvbmZpcm0odHJ1ZSkpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbWVudG9yLWhlbHAnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuQ29udGV4dEhlbHAoKTtcbiAgICB9KTtcblxuICAgIC8vIE1vZGFsIGNsb3NlXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWNsb3NlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMubW9kYWxCYWNrZHJvcCkge1xuICAgICAgICBzb3VuZC5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIE1haW4gQ2FudmFzIHBvaW50ZXIgZXZlbnRzIChTdGFyIE1hcCBjbGlja3MgKyBDb3JvbmFncmFwaCBNYXNrIGRyYWcgJiBQbGFuZXQgdGFwKVxuICAgIGNvbnN0IGdldENhbnZhc1BvcyA9IChlOiBQb2ludGVyRXZlbnQpID0+IHtcbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLm1haW5DYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICByZXR1cm4geyB4OiBlLmNsaWVudFggLSByZWN0LmxlZnQsIHk6IGUuY2xpZW50WSAtIHJlY3QudG9wIH07XG4gICAgfTtcblxuICAgIHRoaXMubWFpbkNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgcG9zID0gZ2V0Q2FudmFzUG9zKGUpO1xuXG4gICAgICBpZiAodGhpcy52aWV3TW9kZSA9PT0gJ3N0YXJtYXAnKSB7XG4gICAgICAgIGZvciAoY29uc3Qgbm9kZSBvZiB0aGlzLnJlbmRlcmVyLnN0YXJOb2RlUG9zaXRpb25zKSB7XG4gICAgICAgICAgaWYgKE1hdGguaHlwb3QocG9zLnggLSBub2RlLngsIHBvcy55IC0gbm9kZS55KSA8PSBub2RlLnIpIHtcbiAgICAgICAgICAgIHRoaXMuc2VsZWN0VGFyZ2V0KG5vZGUuaWQpO1xuICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLmluc3RydW1lbnQgPT09ICdpbWFnaW5nJykge1xuICAgICAgICAvLyBDaGVjayBpZiBjbGlja2luZyB0aGUgdmlzaWJsZSBmYWludCBwbGFuZXQgZmlyc3QhXG4gICAgICAgIGNvbnN0IHAgPSB0aGlzLnJlbmRlcmVyLmltYWdpbmdQbGFuZXRTY3JlZW5Qb3M7XG4gICAgICAgIGlmIChwLnZpc2libGUgJiYgTWF0aC5oeXBvdChwb3MueCAtIHAueCwgcG9zLnkgLSBwLnkpIDw9IHAucikge1xuICAgICAgICAgIHRoaXMuaW1hZ2luZy5wbGFuZXRDbGlja2VkID0gdHJ1ZTtcbiAgICAgICAgICBzb3VuZC5wbGF5U2Z4KCdsb2NrJyk7XG4gICAgICAgICAgdGhpcy5ldmFsdWF0ZUFuZFVwZGF0ZVVJKCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIC8vIE90aGVyd2lzZSBkcmFnIHRoZSBjb3JvbmFncmFwaCBtYXNrXG4gICAgICAgIHRoaXMuZHJhZ2dpbmdNYXNrID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5tYWluQ2FudmFzLnNldFBvaW50ZXJDYXB0dXJlKGUucG9pbnRlcklkKTtcbiAgICAgICAgdGhpcy51cGRhdGVNYXNrRnJvbVBvaW50ZXIocG9zLngsIHBvcy55KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMubWFpbkNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB7XG4gICAgICBjb25zdCBwb3MgPSBnZXRDYW52YXNQb3MoZSk7XG4gICAgICBpZiAodGhpcy52aWV3TW9kZSA9PT0gJ3N0YXJtYXAnKSB7XG4gICAgICAgIGxldCBob3ZlcmVkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgICAgICAgZm9yIChjb25zdCBub2RlIG9mIHRoaXMucmVuZGVyZXIuc3Rhck5vZGVQb3NpdGlvbnMpIHtcbiAgICAgICAgICBpZiAoTWF0aC5oeXBvdChwb3MueCAtIG5vZGUueCwgcG9zLnkgLSBub2RlLnkpIDw9IG5vZGUucikge1xuICAgICAgICAgICAgaG92ZXJlZCA9IG5vZGUuaWQ7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5ob3ZlcmVkVGFyZ2V0SWQgPSBob3ZlcmVkO1xuICAgICAgICB0aGlzLm1haW5DYW52YXMuc3R5bGUuY3Vyc29yID0gaG92ZXJlZCA/ICdwb2ludGVyJyA6ICdkZWZhdWx0JztcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5pbnN0cnVtZW50ID09PSAnaW1hZ2luZycpIHtcbiAgICAgICAgaWYgKHRoaXMuZHJhZ2dpbmdNYXNrKSB7XG4gICAgICAgICAgdGhpcy51cGRhdGVNYXNrRnJvbVBvaW50ZXIocG9zLngsIHBvcy55KTtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBwID0gdGhpcy5yZW5kZXJlci5pbWFnaW5nUGxhbmV0U2NyZWVuUG9zO1xuICAgICAgICBpZiAocC52aXNpYmxlICYmIE1hdGguaHlwb3QocG9zLnggLSBwLngsIHBvcy55IC0gcC55KSA8PSBwLnIpIHtcbiAgICAgICAgICB0aGlzLm1haW5DYW52YXMuc3R5bGUuY3Vyc29yID0gJ3BvaW50ZXInO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMubWFpbkNhbnZhcy5zdHlsZS5jdXJzb3IgPSB0aGlzLmRyYWdnaW5nTWFzayA/ICdncmFiYmluZycgOiAnZ3JhYic7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMubWFpbkNhbnZhcy5zdHlsZS5jdXJzb3IgPSAnY3Jvc3NoYWlyJztcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGNvbnN0IGVuZERyYWcgPSAoKSA9PiB7XG4gICAgICB0aGlzLmRyYWdnaW5nTWFzayA9IGZhbHNlO1xuICAgIH07XG4gICAgdGhpcy5tYWluQ2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIGVuZERyYWcpO1xuICAgIHRoaXMubWFpbkNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgZW5kRHJhZyk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU1hc2tGcm9tUG9pbnRlcih4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGZpZWxkID0gdGhpcy5yZW5kZXJlci5pbWFnaW5nRmllbGRSZWN0O1xuICAgIGlmIChmaWVsZC5yYWRpdXMgPD0gMCkgcmV0dXJuO1xuICAgIGNvbnN0IG54ID0gTWF0aC5tYXgoLTAuNDUsIE1hdGgubWluKDAuNDUsICh4IC0gZmllbGQuY3gpIC8gKGZpZWxkLnJhZGl1cyAqIDIpKSk7XG4gICAgY29uc3QgbnkgPSBNYXRoLm1heCgtMC40NSwgTWF0aC5taW4oMC40NSwgKHkgLSBmaWVsZC5jeSkgLyAoZmllbGQucmFkaXVzICogMikpKTtcbiAgICB0aGlzLmltYWdpbmcubWFza1ggPSBueDtcbiAgICB0aGlzLmltYWdpbmcubWFza1kgPSBueTtcbiAgICB0aGlzLmV2YWx1YXRlQW5kVXBkYXRlVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRPYnNlcnZhdG9yeSgpOiB2b2lkIHtcbiAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHNvdW5kLnBsYXlTZngoJ2Rpc2NvdmVyJyk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5hcHBTaGVsbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnJlbmRlcmVyLnJlc2l6ZSgpO1xuICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuXG4gICAgaWYgKCF0aGlzLnNhdmUudHV0b3JpYWxDb21wbGV0ZWQpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMTtcbiAgICAgIHRoaXMuc2hvd1R1dG9yaWFsU3RlcCgxKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVCdXR0b24oKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gc291bmQuaXNNdXRlZCgpID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcbiAgfVxuXG4gIHByaXZhdGUgc2V0Vmlld01vZGUobW9kZTogVmlld01vZGUpOiB2b2lkIHtcbiAgICB0aGlzLnZpZXdNb2RlID0gbW9kZTtcbiAgICB0aGlzLmJ0blZpZXdDb25zb2xlLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIG1vZGUgPT09ICdjb25zb2xlJyk7XG4gICAgdGhpcy5idG5WaWV3TWFwLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIG1vZGUgPT09ICdzdGFybWFwJyk7XG4gICAgdGhpcy5yZW5kZXJVSSgpO1xuICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHNlbGVjdEluc3RydW1lbnQoaW5zdDogSW5zdHJ1bWVudElkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaW5zdHJ1bWVudCAhPT0gaW5zdCkge1xuICAgICAgc291bmQucGxheVNmeCgnc3dpdGNoJyk7XG4gICAgfVxuICAgIHRoaXMuaW5zdHJ1bWVudCA9IGluc3Q7XG4gICAgdGhpcy52aWV3TW9kZSA9ICdjb25zb2xlJztcbiAgICB0aGlzLndhc0xvY2tlZCA9IGZhbHNlO1xuICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuXG4gICAgLy8gQXV0by10cmlnZ2VyIGVkdWNhdGlvbmFsIGV4cGxhbmF0aW9uIHRoZSBmaXJzdCB0aW1lIGEgcGxheWVyIG9wZW5zIFJhZGlhbCwgSW1hZ2luZywgb3IgTWljcm9sZW5zaW5nXG4gICAgaWYgKGluc3QgIT09ICd0cmFuc2l0JyAmJiAhdGhpcy5zYXZlLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhpbnN0KSkge1xuICAgICAgdGhpcy5zYXZlLnNlZW5Db25jZXB0cy5wdXNoKGluc3QpO1xuICAgICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICAgICAgY29uc3QgbXNnID0gQ09OQ0VQVF9QT1BVUFNbaW5zdF07XG4gICAgICBpZiAobXNnKSB0aGlzLnNob3dNZW50b3JNb2RhbChtc2cpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2VsZWN0VGFyZ2V0KGlkOiBzdHJpbmcsIGZvcmNlID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCB0YXJnZXQgPSBTVEFSX1RBUkdFVFMuZmluZCgodCkgPT4gdC5pZCA9PT0gaWQpO1xuICAgIGlmICghdGFyZ2V0KSByZXR1cm47XG4gICAgaWYgKCFmb3JjZSAmJiAhdGhpcy5pc1NlY3RvclVubG9ja2VkKHRhcmdldC5zZWN0b3IpKSB7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCdhbGVydCcpO1xuICAgICAgdGhpcy5zaG93TWVudG9yTW9kYWwoe1xuICAgICAgICBpZDogJ2xvY2tlZF9zZWN0b3InLFxuICAgICAgICB0aXRsZTogYFNlY3RvciAke3RhcmdldC5zZWN0b3J9IExvY2tlZGAsXG4gICAgICAgIGJhZGdlOiAnUkVTRUFSQ0ggR1JBTlQgUkVRVUlSRUQnLFxuICAgICAgICBib2R5OiBgJHt0YXJnZXQuc3Rhck5hbWV9IGxpZXMgaW4gU2VjdG9yICR7dGFyZ2V0LnNlY3Rvcn0uIENvbmZpcm0gZXhvcGxhbmV0cyBvciBmbGFnIEZhbHNlIFBvc2l0aXZlcyBpbiB1bmxvY2tlZCBzZWN0b3JzIHRvIGVhcm4gR3JhbnQgQ3JlZGl0cywgdGhlbiBvcGVuIHRoZSBHcmFudHMgcGFuZWwgdG8gdW5sb2NrIHRoaXMgcmVnaW9uIWAsXG4gICAgICAgIHRpcDogJ1RpcDogT3BlbiB0aGUgXCJHcmFudHNcIiBidXR0b24gaW4gdGhlIHRvcCBiYXIgdG8gc2VlIGF2YWlsYWJsZSBvYnNlcnZhdG9yeSBwZXJtaXRzIGFuZCB1cGdyYWRlcy4nLFxuICAgICAgICBoaWdobGlnaHRUZXJtczogWyd0cmFuc2l0JywgJ3JhZGlhbF92ZWxvY2l0eSddLFxuICAgICAgICBhY3Rpb25MYWJlbDogJ09wZW4gR3JhbnRzJyxcbiAgICAgIH0sICgpID0+IHRoaXMub3BlbkdyYW50c01vZGFsKCkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHNvdW5kLnBsYXlTZngoJ3NjYW4nKTtcbiAgICB0aGlzLnRhcmdldElkID0gdGFyZ2V0LmlkO1xuICAgIHRoaXMudmlld01vZGUgPSAnY29uc29sZSc7XG4gICAgdGhpcy53YXNMb2NrZWQgPSBmYWxzZTtcblxuICAgIC8vIFJlc2V0IGluc3RydW1lbnQgdHVuaW5nIHRvIHJlYWxpc3RpYyBzdGFydGluZyBvZmZzZXRzIHNvIGVhY2ggc3RhciBpcyBhIGZyZXNoIHB1enpsZVxuICAgIHRoaXMudHJhbnNpdCA9IHsgZGVub2lzZTogMjAsIHBlcmlvZEZvbGQ6IE51bWJlcihNYXRoLm1heCgxLjQsICh0YXJnZXQub3JiaXRhbFBlcmlvZERheXMgKyAyLjEpICUgMTAuNSArIDEuMikudG9GaXhlZCgxKSkgfTtcbiAgICB0aGlzLnJhZGlhbCA9IHtcbiAgICAgIHBlcmlvZE1hdGNoOiBOdW1iZXIoTWF0aC5tYXgoMS41LCAodGFyZ2V0Lm9yYml0YWxQZXJpb2REYXlzICsgMi40KSAlIDEwICsgMS40KS50b0ZpeGVkKDEpKSxcbiAgICAgIGFtcGxpdHVkZU1hdGNoOiBNYXRoLm1heCgzMCwgTWF0aC5taW4oMjQwLCBNYXRoLnJvdW5kKHRhcmdldC5ydkFtcGxpdHVkZU1zICogMC41NSArIDQwKSkpLFxuICAgICAgcGhhc2VTaGlmdDogKHRhcmdldC5ydlBoYXNlRGVnICsgMTE1KSAlIDM2MCxcbiAgICB9O1xuICAgIHRoaXMuaW1hZ2luZyA9IHtcbiAgICAgIG1hc2tYOiAwLjI1LFxuICAgICAgbWFza1k6IC0wLjIyLFxuICAgICAgbWFza1JhZGl1czogMC4xNixcbiAgICAgIGV4cG9zdXJlOiAzOCxcbiAgICAgIHBsYW5ldENsaWNrZWQ6IGZhbHNlLFxuICAgIH07XG4gICAgdGhpcy5taWNybyA9IHtcbiAgICAgIHRpbWVXaW5kb3c6IHRhcmdldC5sZW5zUGVha0RheSA+IDUwID8gMjggOiA3NCxcbiAgICAgIHpvb21TcGFuOiA1NCxcbiAgICAgIHNlbnNpdGl2aXR5OiAyOCxcbiAgICB9O1xuXG4gICAgLy8gS2VlcCBjdXJyZW50IGluc3RydW1lbnQgaWYgcmVsZXZhbnQsIG90aGVyd2lzZSBzd2l0Y2ggY2xlYW5seSB0byBwcmltYXJ5IGluc3RydW1lbnRcbiAgICBpZiAoIWlzSW5zdHJ1bWVudFJlbGV2YW50KHRhcmdldCwgdGhpcy5pbnN0cnVtZW50KSkge1xuICAgICAgdGhpcy5pbnN0cnVtZW50ID0gdGFyZ2V0LnByaW1hcnlJbnN0cnVtZW50O1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuXG4gICAgLy8gQXV0by10cmlnZ2VyIGNvbmNlcHQgZXhwbGFuYXRpb25zIGZvciBuZXcgaW5zdHJ1bWVudHMsIGZhbHNlIHBvc2l0aXZlcywgb3IgY3Jvc3MtdmFsaWRhdGlvblxuICAgIGlmICh0aGlzLmluc3RydW1lbnQgIT09ICd0cmFuc2l0JyAmJiAhdGhpcy5zYXZlLnNlZW5Db25jZXB0cy5pbmNsdWRlcyh0aGlzLmluc3RydW1lbnQpKSB7XG4gICAgICB0aGlzLnNhdmUuc2VlbkNvbmNlcHRzLnB1c2godGhpcy5pbnN0cnVtZW50KTtcbiAgICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcbiAgICAgIGNvbnN0IG1zZyA9IENPTkNFUFRfUE9QVVBTW3RoaXMuaW5zdHJ1bWVudF07XG4gICAgICBpZiAobXNnKSB7XG4gICAgICAgIHRoaXMuc2hvd01lbnRvck1vZGFsKG1zZyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHRhcmdldC5pc0ZhbHNlUG9zaXRpdmUgJiYgIXRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMuaW5jbHVkZXMoJ2ZhbHNlX3Bvc2l0aXZlJykpIHtcbiAgICAgIHRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMucHVzaCgnZmFsc2VfcG9zaXRpdmUnKTtcbiAgICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcbiAgICAgIHRoaXMuc2hvd01lbnRvck1vZGFsKENPTkNFUFRfUE9QVVBTLmZhbHNlX3Bvc2l0aXZlKTtcbiAgICB9IGVsc2UgaWYgKHRhcmdldC5zZWNvbmRhcnlJbnN0cnVtZW50ICYmICF0aGlzLnNhdmUuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKCdjcm9zc192YWxpZGF0aW9uJykpIHtcbiAgICAgIHRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMucHVzaCgnY3Jvc3NfdmFsaWRhdGlvbicpO1xuICAgICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICAgICAgdGhpcy5zaG93TWVudG9yTW9kYWwoQ09OQ0VQVF9QT1BVUFMuY3Jvc3NfdmFsaWRhdGlvbik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVDb25maXJtKGFzRmFsc2VQb3NpdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuZ2V0VGFyZ2V0KCk7XG4gICAgY29uc3QgZXYgPSB0aGlzLmxhc3RFdmFsdWF0aW9uO1xuICAgIGlmICghZXYubG9ja2VkKSByZXR1cm47XG5cbiAgICBjb25zdCBwcm9nID0gdGhpcy5zYXZlLnByb2dyZXNzW3RhcmdldC5pZF0gfHwge1xuICAgICAgcHJpbWFyeUNvbmZpcm1lZDogZmFsc2UsXG4gICAgICBzZWNvbmRhcnlDb25maXJtZWQ6IGZhbHNlLFxuICAgICAgZnVsbHlMb2dnZWQ6IGZhbHNlLFxuICAgICAgZmxhZ2dlZEZhbHNlUG9zaXRpdmU6IGZhbHNlLFxuICAgIH07XG5cbiAgICAvLyBDaGVjayBpZiBwbGF5ZXIgY2hvc2UgdGhlIHJpZ2h0IHZlcmRpY3QgKFJlYWwgUGxhbmV0IHZzIEZhbHNlIFBvc2l0aXZlKVxuICAgIGlmIChhc0ZhbHNlUG9zaXRpdmUgIT09IHRhcmdldC5pc0ZhbHNlUG9zaXRpdmUpIHtcbiAgICAgIHNvdW5kLnBsYXlTZngoJ2FsZXJ0Jyk7XG4gICAgICB0aGlzLnNob3dNZW50b3JNb2RhbCh7XG4gICAgICAgIGlkOiAnd3JvbmdfdmVyZGljdCcsXG4gICAgICAgIHRpdGxlOiBhc0ZhbHNlUG9zaXRpdmUgPyAnV2FpdFx1MjAxNFRoYXRcdTIwMTlzIGEgUmVhbCBFeG9wbGFuZXQhJyA6ICdDYXJlZnVsXHUyMDE0Q2hlY2sgZm9yIGEgRmFsc2UgUG9zaXRpdmUhJyxcbiAgICAgICAgYmFkZ2U6ICdQRUVSIFJFVklFVyBBTEVSVCcsXG4gICAgICAgIGJvZHk6IGFzRmFsc2VQb3NpdGl2ZVxuICAgICAgICAgID8gYExvb2sgY2xvc2VseSBhdCB0aGUgc2lnbmFsIGZvciAke3RhcmdldC5zdGFyTmFtZX06IGl0IHNob3dzIGEgZ2VudWluZSBwbGFuZXRhcnkgc2lnbmF0dXJlLCBub3QgYW4gaW1wb3N0b3IhIFRyeSBwcmVzc2luZyBcIkNvbmZpcm0gRXhvcGxhbmV0XCIgaW5zdGVhZC5gXG4gICAgICAgICAgOiBgTG9vayBjbG9zZWx5IGF0ICR7dGFyZ2V0LnN0YXJOYW1lfVx1MjAxOXMgbGlnaHQgY3VydmUhIEluc3RlYWQgb2YgYSBjcmlzcCwgZmxhdC1ib3R0b21lZCBVLXNoYXBlZCBwbGFuZXQgdHJhbnNpdCwgdGhpcyBzaWduYWwgaXMgYSAke1xuICAgICAgICAgICAgICB0YXJnZXQuZmFsc2VQb3NpdGl2ZUtpbmQgPT09ICdzdGFyc3BvdCcgPyAncm9sbGluZyBtYWduZXRpYyBzdGFyc3BvdCB3YXZlJyA6ICdzaGFycCBWLXNoYXBlZCBlY2xpcHNpbmcgYmluYXJ5IHN0YXInXG4gICAgICAgICAgICB9LiBQcmVzcyBcIkZsYWcgRmFsc2UgUG9zaXRpdmVcIiB0byByZWplY3QgaXQhYCxcbiAgICAgICAgdGlwOiAnUmVhbCBhc3Ryb25vbWVycyBhbHdheXMgaW5zcGVjdCB0aGUgZGlwIHNoYXBlIGJlZm9yZSBwdWJsaXNoaW5nIGEgZGlzY292ZXJ5LicsXG4gICAgICAgIGhpZ2hsaWdodFRlcm1zOiBbJ2ZhbHNlX3Bvc2l0aXZlJywgJ3RyYW5zaXQnXSxcbiAgICAgICAgYWN0aW9uTGFiZWw6ICdHb3QgSXQnLFxuICAgICAgfSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRhcmdldC5pc0ZhbHNlUG9zaXRpdmUpIHtcbiAgICAgIGNvbnN0IGZpcnN0VGltZSA9ICFwcm9nLmZsYWdnZWRGYWxzZVBvc2l0aXZlO1xuICAgICAgcHJvZy5mbGFnZ2VkRmFsc2VQb3NpdGl2ZSA9IHRydWU7XG4gICAgICB0aGlzLnNhdmUucHJvZ3Jlc3NbdGFyZ2V0LmlkXSA9IHByb2c7XG4gICAgICBpZiAoZmlyc3RUaW1lKSB7XG4gICAgICAgIHRoaXMuc2F2ZS5ncmFudHMgKz0gdGFyZ2V0LnJld2FyZEdyYW50cztcbiAgICAgICAgdGhpcy5zYXZlLnNjb3JlICs9IHRhcmdldC5yZXdhcmRHcmFudHMgKiAxMDtcbiAgICAgIH1cbiAgICAgIHNvdW5kLnBsYXlTZngoJ2Rpc2NvdmVyJyk7XG4gICAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgICB0aGlzLnJlbmRlclVJKCk7XG4gICAgICB0aGlzLnNob3dEaXNjb3ZlcnlNb2RhbCh0YXJnZXQsIGZpcnN0VGltZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gUmVhbCBleG9wbGFuZXQgY29uZmlybWF0aW9uIChoYW5kbGUgc2luZ2xlLWluc3RydW1lbnQgYW5kIGNyb3NzLXZhbGlkYXRpb24pXG4gICAgaWYgKHRoaXMuaW5zdHJ1bWVudCA9PT0gdGFyZ2V0LnByaW1hcnlJbnN0cnVtZW50KSB7XG4gICAgICBwcm9nLnByaW1hcnlDb25maXJtZWQgPSB0cnVlO1xuICAgIH1cbiAgICBpZiAodGFyZ2V0LnNlY29uZGFyeUluc3RydW1lbnQgJiYgdGhpcy5pbnN0cnVtZW50ID09PSB0YXJnZXQuc2Vjb25kYXJ5SW5zdHJ1bWVudCkge1xuICAgICAgcHJvZy5zZWNvbmRhcnlDb25maXJtZWQgPSB0cnVlO1xuICAgIH1cblxuICAgIGNvbnN0IG5lZWRzU2Vjb25kID0gQm9vbGVhbih0YXJnZXQuc2Vjb25kYXJ5SW5zdHJ1bWVudCkgJiYgIShwcm9nLnByaW1hcnlDb25maXJtZWQgJiYgcHJvZy5zZWNvbmRhcnlDb25maXJtZWQpO1xuICAgIHRoaXMuc2F2ZS5wcm9ncmVzc1t0YXJnZXQuaWRdID0gcHJvZztcblxuICAgIGlmIChuZWVkc1NlY29uZCkge1xuICAgICAgc291bmQucGxheVNmeCgnbG9jaycpO1xuICAgICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICAgICAgdGhpcy5yZW5kZXJVSSgpO1xuICAgICAgY29uc3QgbmV4dEluc3QgPSBwcm9nLnByaW1hcnlDb25maXJtZWQgPyB0YXJnZXQuc2Vjb25kYXJ5SW5zdHJ1bWVudCEgOiB0YXJnZXQucHJpbWFyeUluc3RydW1lbnQ7XG4gICAgICBjb25zdCBuZXh0TmFtZSA9IElOU1RSVU1FTlRfTUVUQVtuZXh0SW5zdF0ubmFtZTtcbiAgICAgIHRoaXMuc2hvd01lbnRvck1vZGFsKFxuICAgICAgICB7XG4gICAgICAgICAgaWQ6ICdjdl9zdGVwX2RvbmUnLFxuICAgICAgICAgIHRpdGxlOiAnU3RlcCAxIG9mIDIgVmVyaWZpZWQhJyxcbiAgICAgICAgICBiYWRnZTogJ0NST1NTLVZBTElEQVRJT04gSU4gUFJPR1JFU1MnLFxuICAgICAgICAgIGJvZHk6IGBBd2Vzb21lISBZb3UgbG9ja2VkICR7dGFyZ2V0LnN0YXJOYW1lfSBvbiAke0lOU1RSVU1FTlRfTUVUQVt0aGlzLmluc3RydW1lbnRdLm5hbWV9LiBOb3cgc3dpdGNoIHRvICR7bmV4dE5hbWV9IHRvIGNvbmZpcm0gdGhlIHNlY29uZCBpbmRlcGVuZGVudCBtZWFzdXJlbWVudCBhbmQgcHVibGlzaCB0aGUgcGxhbmV0IWAsXG4gICAgICAgICAgdGlwOiAnQ29tYmluaW5nIHR3byBpbnN0cnVtZW50cyBjb25maXJtcyBib3RoIHNpemUgYW5kIG1hc3NcdTIwMTRqdXN0IGxpa2UgTkFTQVx1MjAxOXMgVEVTUyArIGdyb3VuZCBzcGVjdHJvZ3JhcGggdGVhbXMuJyxcbiAgICAgICAgICBoaWdobGlnaHRUZXJtczogWydjcm9zc192YWxpZGF0aW9uJ10sXG4gICAgICAgICAgYWN0aW9uTGFiZWw6IGBTd2l0Y2ggdG8gJHtJTlNUUlVNRU5UX01FVEFbbmV4dEluc3RdLnNob3J0TmFtZX1gLFxuICAgICAgICB9LFxuICAgICAgICAoKSA9PiB0aGlzLnNlbGVjdEluc3RydW1lbnQobmV4dEluc3QpLFxuICAgICAgKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBGdWxseSBjb25maXJtZWQhXG4gICAgY29uc3QgZmlyc3RUaW1lID0gIXByb2cuZnVsbHlMb2dnZWQ7XG4gICAgcHJvZy5mdWxseUxvZ2dlZCA9IHRydWU7XG4gICAgdGhpcy5zYXZlLnByb2dyZXNzW3RhcmdldC5pZF0gPSBwcm9nO1xuICAgIGlmIChmaXJzdFRpbWUpIHtcbiAgICAgIHRoaXMuc2F2ZS5ncmFudHMgKz0gdGFyZ2V0LnJld2FyZEdyYW50cztcbiAgICAgIHRoaXMuc2F2ZS5zY29yZSArPSB0YXJnZXQucmV3YXJkR3JhbnRzICogMTI7XG4gICAgfVxuICAgIHNvdW5kLnBsYXlTZngoJ2Rpc2NvdmVyJyk7XG4gICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICB0aGlzLnNob3dEaXNjb3ZlcnlNb2RhbCh0YXJnZXQsIGZpcnN0VGltZSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclVJKCk6IHZvaWQge1xuICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuZ2V0VGFyZ2V0KCk7XG4gICAgY29uc3QgcHJvZyA9IHRoaXMuc2F2ZS5wcm9ncmVzc1t0YXJnZXQuaWRdO1xuXG4gICAgLy8gSGVhZGVyIGNvdW50ZXJzXG4gICAgdGhpcy5odWRMb2dnZWQudGV4dENvbnRlbnQgPSBgJHt0aGlzLmdldExvZ2dlZENvdW50KCl9LyR7U1RBUl9UQVJHRVRTLmxlbmd0aH1gO1xuICAgIHRoaXMuaHVkR3JhbnRzLnRleHRDb250ZW50ID0gYCR7dGhpcy5zYXZlLmdyYW50c30gR0NgO1xuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zYXZlLnNjb3JlKTtcblxuICAgIHRoaXMuYnRuVmlld0NvbnNvbGUuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy52aWV3TW9kZSA9PT0gJ2NvbnNvbGUnKTtcbiAgICB0aGlzLmJ0blZpZXdNYXAuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy52aWV3TW9kZSA9PT0gJ3N0YXJtYXAnKTtcblxuICAgIC8vIEluc3RydW1lbnQgdGFicyBhY3RpdmUgKyByZWNvbW1lbmRlZCBzdGFyIGluZGljYXRvclxuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuaW5zdC10YWInKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGNvbnN0IGluc3QgPSBidG4uZGF0YXNldC5pbnN0IGFzIEluc3RydW1lbnRJZDtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0aGlzLnZpZXdNb2RlID09PSAnY29uc29sZScgJiYgdGhpcy5pbnN0cnVtZW50ID09PSBpbnN0KTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdyZWNvbW1lbmRlZCcsIGlzSW5zdHJ1bWVudFJlbGV2YW50KHRhcmdldCwgaW5zdCkpO1xuICAgIH0pO1xuXG4gICAgLy8gVGFyZ2V0IGNhcmRcbiAgICB0aGlzLnRhcmdldENvZGUudGV4dENvbnRlbnQgPSBgJHt0YXJnZXQuY29kZX0gXHUyMDIyIFNFQ1RPUiAke3RhcmdldC5zZWN0b3J9YDtcbiAgICB0aGlzLnRhcmdldERpc3QudGV4dENvbnRlbnQgPSBgJHt0YXJnZXQuZGlzdGFuY2VMeS50b0xvY2FsZVN0cmluZygpfSBseWA7XG4gICAgdGhpcy50YXJnZXROYW1lLnRleHRDb250ZW50ID0gdGFyZ2V0LnN0YXJOYW1lO1xuICAgIHRoaXMudGFyZ2V0VHlwZS50ZXh0Q29udGVudCA9IHRhcmdldC5zdGFyVHlwZTtcbiAgICB0aGlzLnRhcmdldEJyaWVmLnRleHRDb250ZW50ID0gdGFyZ2V0Lm1pc3Npb25CcmllZjtcblxuICAgIC8vIENyb3NzLXZhbGlkYXRpb24gLyBjb21wbGV0aW9uIGJhZGdlc1xuICAgIGNvbnN0IGJhZGdlczogc3RyaW5nW10gPSBbXTtcbiAgICBpZiAodGFyZ2V0LmlzRmFsc2VQb3NpdGl2ZSkge1xuICAgICAgYmFkZ2VzLnB1c2goXG4gICAgICAgIGA8c3BhbiBjbGFzcz1cImN2LXBpbGwgJHtwcm9nPy5mbGFnZ2VkRmFsc2VQb3NpdGl2ZSA/ICdkb25lJyA6ICcnfVwiPiR7XG4gICAgICAgICAgcHJvZz8uZmxhZ2dlZEZhbHNlUG9zaXRpdmUgPyAnXHUyNzEzIEZhbHNlIFBvc2l0aXZlIExvZ2dlZCcgOiAnSW5zcGVjdCBEaXAgU2hhcGUnXG4gICAgICAgIH08L3NwYW4+YCxcbiAgICAgICk7XG4gICAgfSBlbHNlIGlmICh0YXJnZXQuc2Vjb25kYXJ5SW5zdHJ1bWVudCkge1xuICAgICAgY29uc3QgcDEgPSBJTlNUUlVNRU5UX01FVEFbdGFyZ2V0LnByaW1hcnlJbnN0cnVtZW50XS5zaG9ydE5hbWU7XG4gICAgICBjb25zdCBwMiA9IElOU1RSVU1FTlRfTUVUQVt0YXJnZXQuc2Vjb25kYXJ5SW5zdHJ1bWVudF0uc2hvcnROYW1lO1xuICAgICAgYmFkZ2VzLnB1c2goYDxzcGFuIGNsYXNzPVwiY3YtcGlsbCAke3Byb2c/LnByaW1hcnlDb25maXJtZWQgPyAnZG9uZScgOiAnJ31cIj4ke3Byb2c/LnByaW1hcnlDb25maXJtZWQgPyAnXHUyNzEzJyA6ICdcdTI1Q0InfSAke3AxfTwvc3Bhbj5gKTtcbiAgICAgIGJhZGdlcy5wdXNoKGA8c3BhbiBjbGFzcz1cImN2LXBpbGwgJHtwcm9nPy5zZWNvbmRhcnlDb25maXJtZWQgPyAnZG9uZScgOiAnJ31cIj4ke3Byb2c/LnNlY29uZGFyeUNvbmZpcm1lZCA/ICdcdTI3MTMnIDogJ1x1MjVDQid9ICR7cDJ9PC9zcGFuPmApO1xuICAgIH0gZWxzZSB7XG4gICAgICBiYWRnZXMucHVzaChcbiAgICAgICAgYDxzcGFuIGNsYXNzPVwiY3YtcGlsbCAke3Byb2c/LmZ1bGx5TG9nZ2VkID8gJ2RvbmUnIDogJyd9XCI+JHtcbiAgICAgICAgICBwcm9nPy5mdWxseUxvZ2dlZCA/IGBcdTI3MTMgTG9nZ2VkOiAke3RhcmdldC5wbGFuZXROYW1lfWAgOiBgUmV3YXJkOiArJHt0YXJnZXQucmV3YXJkR3JhbnRzfSBHQ2BcbiAgICAgICAgfTwvc3Bhbj5gLFxuICAgICAgKTtcbiAgICB9XG4gICAgdGhpcy5jcm9zc1ZhbEJhZGdlcy5pbm5lckhUTUwgPSBiYWRnZXMuam9pbignJyk7XG5cbiAgICAvLyBCdWlsZCBpbnN0cnVtZW50IHNsaWRlcnNcbiAgICB0aGlzLnJlbmRlckluc3RydW1lbnRDb250cm9scygpO1xuXG4gICAgLy8gSW5saW5lIGNsaWNrYWJsZSB2b2NhYnVsYXJ5IGNoaXBzIHJlbGV2YW50IHRvIGN1cnJlbnQgaW5zdHJ1bWVudFxuICAgIGNvbnN0IHRlcm1JZHMgPVxuICAgICAgdGhpcy5pbnN0cnVtZW50ID09PSAndHJhbnNpdCdcbiAgICAgICAgPyBbJ3RyYW5zaXQnLCAnbGlnaHRfY3VydmUnLCAncGVyaW9kX2ZvbGRpbmcnLCAnZmFsc2VfcG9zaXRpdmUnXVxuICAgICAgICA6IHRoaXMuaW5zdHJ1bWVudCA9PT0gJ3JhZGlhbCdcbiAgICAgICAgICA/IFsncmFkaWFsX3ZlbG9jaXR5JywgJ2RvcHBsZXJfc2hpZnQnLCAnY3Jvc3NfdmFsaWRhdGlvbiddXG4gICAgICAgICAgOiB0aGlzLmluc3RydW1lbnQgPT09ICdpbWFnaW5nJ1xuICAgICAgICAgICAgPyBbJ2Nvcm9uYWdyYXBoJywgJ2RpcmVjdF9pbWFnaW5nJywgJ2hvdF9qdXBpdGVyJ11cbiAgICAgICAgICAgIDogWydtaWNyb2xlbnNpbmcnLCAnZWluc3RlaW5fcmluZycsICdyb2d1ZV93b3JsZCddO1xuXG4gICAgdGhpcy5pbmxpbmVUZXJtcy5pbm5lckhUTUwgPSB0ZXJtSWRzXG4gICAgICAubWFwKCh0aWQpID0+IHtcbiAgICAgICAgY29uc3QgZyA9IEdMT1NTQVJZX1RFUk1TLmZpbmQoKHQpID0+IHQuaWQgPT09IHRpZCk7XG4gICAgICAgIHJldHVybiBnID8gYDxidXR0b24gY2xhc3M9XCJ0ZXJtLWNoaXBcIiBkYXRhLXRlcm09XCIke2cuaWR9XCIgdHlwZT1cImJ1dHRvblwiPiR7Zy50ZXJtfSA/PC9idXR0b24+YCA6ICcnO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcnKTtcbiAgICB0aGlzLmlubGluZVRlcm1zLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcudGVybS1jaGlwJykuZm9yRWFjaCgoY2hpcCkgPT4ge1xuICAgICAgY2hpcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgc291bmQucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5vcGVuR2xvc3NhcnlNb2RhbChjaGlwLmRhdGFzZXQudGVybSk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuZXZhbHVhdGVBbmRVcGRhdGVVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJJbnN0cnVtZW50Q29udHJvbHMoKTogdm9pZCB7XG4gICAgY29uc3QgbWV0YSA9IElOU1RSVU1FTlRfTUVUQVt0aGlzLmluc3RydW1lbnRdO1xuICAgIGxldCBodG1sID0gYDxkaXYgY2xhc3M9XCJzZWN0aW9uLWtpY2tlclwiPjxzcGFuPiR7bWV0YS5uYW1lLnRvVXBwZXJDYXNlKCl9IENPTlRST0xTPC9zcGFuPjwvZGl2PmA7XG5cbiAgICBpZiAodGhpcy5pbnN0cnVtZW50ID09PSAndHJhbnNpdCcpIHtcbiAgICAgIGh0bWwgKz0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLWdyb3VwXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1sYWJlbFwiPjxzcGFuPk5vaXNlIEZpbHRlcjwvc3Bhbj48c3BhbiBjbGFzcz1cInNsaWRlci12YWxcIiBpZD1cInZhbC1kZW5vaXNlXCI+JHtNYXRoLnJvdW5kKHRoaXMudHJhbnNpdC5kZW5vaXNlKX0lPC9zcGFuPjwvZGl2PlxuICAgICAgICAgIDxpbnB1dCBpZD1cInNsLWRlbm9pc2VcIiB0eXBlPVwicmFuZ2VcIiBtaW49XCIwXCIgbWF4PVwiMTAwXCIgc3RlcD1cIjFcIiB2YWx1ZT1cIiR7dGhpcy50cmFuc2l0LmRlbm9pc2V9XCIgLz5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItZ3JvdXBcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLWxhYmVsXCI+PHNwYW4+UGVyaW9kIEZvbGQ8L3NwYW4+PHNwYW4gY2xhc3M9XCJzbGlkZXItdmFsXCIgaWQ9XCJ2YWwtcGVyaW9kXCI+JHt0aGlzLnRyYW5zaXQucGVyaW9kRm9sZC50b0ZpeGVkKDEpfSBkPC9zcGFuPjwvZGl2PlxuICAgICAgICAgIDxpbnB1dCBpZD1cInNsLXBlcmlvZFwiIHR5cGU9XCJyYW5nZVwiIG1pbj1cIjEuMlwiIG1heD1cIjExLjBcIiBzdGVwPVwiMC4xXCIgdmFsdWU9XCIke3RoaXMudHJhbnNpdC5wZXJpb2RGb2xkfVwiIC8+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9IGVsc2UgaWYgKHRoaXMuaW5zdHJ1bWVudCA9PT0gJ3JhZGlhbCcpIHtcbiAgICAgIGh0bWwgKz0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLWdyb3VwXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1sYWJlbFwiPjxzcGFuPk9yYml0YWwgUGVyaW9kPC9zcGFuPjxzcGFuIGNsYXNzPVwic2xpZGVyLXZhbFwiIGlkPVwidmFsLXJ2LXBlcmlvZFwiPiR7dGhpcy5yYWRpYWwucGVyaW9kTWF0Y2gudG9GaXhlZCgxKX0gZDwvc3Bhbj48L2Rpdj5cbiAgICAgICAgICA8aW5wdXQgaWQ9XCJzbC1ydi1wZXJpb2RcIiB0eXBlPVwicmFuZ2VcIiBtaW49XCIxLjJcIiBtYXg9XCIxMS41XCIgc3RlcD1cIjAuMVwiIHZhbHVlPVwiJHt0aGlzLnJhZGlhbC5wZXJpb2RNYXRjaH1cIiAvPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1ncm91cFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItbGFiZWxcIj48c3Bhbj5Xb2JibGUgU3BlZWQgKEspPC9zcGFuPjxzcGFuIGNsYXNzPVwic2xpZGVyLXZhbFwiIGlkPVwidmFsLXJ2LWFtcFwiPiR7TWF0aC5yb3VuZCh0aGlzLnJhZGlhbC5hbXBsaXR1ZGVNYXRjaCl9IG0vczwvc3Bhbj48L2Rpdj5cbiAgICAgICAgICA8aW5wdXQgaWQ9XCJzbC1ydi1hbXBcIiB0eXBlPVwicmFuZ2VcIiBtaW49XCIxMFwiIG1heD1cIjI1MFwiIHN0ZXA9XCI1XCIgdmFsdWU9XCIke3RoaXMucmFkaWFsLmFtcGxpdHVkZU1hdGNofVwiIC8+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLWdyb3VwXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1sYWJlbFwiPjxzcGFuPk9yYml0IFBoYXNlIFNoaWZ0PC9zcGFuPjxzcGFuIGNsYXNzPVwic2xpZGVyLXZhbFwiIGlkPVwidmFsLXJ2LXBoYXNlXCI+JHtNYXRoLnJvdW5kKHRoaXMucmFkaWFsLnBoYXNlU2hpZnQpfVx1MDBCMDwvc3Bhbj48L2Rpdj5cbiAgICAgICAgICA8aW5wdXQgaWQ9XCJzbC1ydi1waGFzZVwiIHR5cGU9XCJyYW5nZVwiIG1pbj1cIjBcIiBtYXg9XCIzNTVcIiBzdGVwPVwiNVwiIHZhbHVlPVwiJHt0aGlzLnJhZGlhbC5waGFzZVNoaWZ0fVwiIC8+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9IGVsc2UgaWYgKHRoaXMuaW5zdHJ1bWVudCA9PT0gJ2ltYWdpbmcnKSB7XG4gICAgICBodG1sICs9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1ncm91cFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItbGFiZWxcIj48c3Bhbj5Db3JvbmFncmFwaCBSYWRpdXM8L3NwYW4+PHNwYW4gY2xhc3M9XCJzbGlkZXItdmFsXCIgaWQ9XCJ2YWwtaW1nLXJhZFwiPiR7TWF0aC5yb3VuZCh0aGlzLmltYWdpbmcubWFza1JhZGl1cyAqIDEwMCl9JTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgICA8aW5wdXQgaWQ9XCJzbC1pbWctcmFkXCIgdHlwZT1cInJhbmdlXCIgbWluPVwiMTJcIiBtYXg9XCI0MFwiIHN0ZXA9XCIxXCIgdmFsdWU9XCIke01hdGgucm91bmQodGhpcy5pbWFnaW5nLm1hc2tSYWRpdXMgKiAxMDApfVwiIC8+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLWdyb3VwXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1sYWJlbFwiPjxzcGFuPkluZnJhcmVkIEV4cG9zdXJlPC9zcGFuPjxzcGFuIGNsYXNzPVwic2xpZGVyLXZhbFwiIGlkPVwidmFsLWltZy1leHBcIj4ke01hdGgucm91bmQodGhpcy5pbWFnaW5nLmV4cG9zdXJlKX0lPC9zcGFuPjwvZGl2PlxuICAgICAgICAgIDxpbnB1dCBpZD1cInNsLWltZy1leHBcIiB0eXBlPVwicmFuZ2VcIiBtaW49XCIxMFwiIG1heD1cIjEwMFwiIHN0ZXA9XCIxXCIgdmFsdWU9XCIke3RoaXMuaW1hZ2luZy5leHBvc3VyZX1cIiAvPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1jZW50ZXItbWFza1wiIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiIHN0eWxlPVwid2lkdGg6MTAwJTttYXJnaW4tdG9wOjRweFwiIHR5cGU9XCJidXR0b25cIj5cbiAgICAgICAgICBBdXRvLUNlbnRlciBNYXNrIG9uIFN0YXJcbiAgICAgICAgPC9idXR0b24+XG4gICAgICBgO1xuICAgIH0gZWxzZSB7XG4gICAgICBodG1sICs9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1ncm91cFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItbGFiZWxcIj48c3Bhbj5UaW1lIFdpbmRvdzwvc3Bhbj48c3BhbiBjbGFzcz1cInNsaWRlci12YWxcIiBpZD1cInZhbC1tbC10aW1lXCI+RGF5ICR7TWF0aC5yb3VuZCh0aGlzLm1pY3JvLnRpbWVXaW5kb3cpfTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgICA8aW5wdXQgaWQ9XCJzbC1tbC10aW1lXCIgdHlwZT1cInJhbmdlXCIgbWluPVwiMTVcIiBtYXg9XCI4NVwiIHN0ZXA9XCIxXCIgdmFsdWU9XCIke3RoaXMubWljcm8udGltZVdpbmRvd31cIiAvPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1ncm91cFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItbGFiZWxcIj48c3Bhbj5UaW1lIFpvb20gU3Bhbjwvc3Bhbj48c3BhbiBjbGFzcz1cInNsaWRlci12YWxcIiBpZD1cInZhbC1tbC16b29tXCI+JHtNYXRoLnJvdW5kKHRoaXMubWljcm8uem9vbVNwYW4pfSBkPC9zcGFuPjwvZGl2PlxuICAgICAgICAgIDxpbnB1dCBpZD1cInNsLW1sLXpvb21cIiB0eXBlPVwicmFuZ2VcIiBtaW49XCIxMlwiIG1heD1cIjYwXCIgc3RlcD1cIjFcIiB2YWx1ZT1cIiR7dGhpcy5taWNyby56b29tU3Bhbn1cIiAvPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1ncm91cFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItbGFiZWxcIj48c3Bhbj5TcGlrZSBTZW5zaXRpdml0eTwvc3Bhbj48c3BhbiBjbGFzcz1cInNsaWRlci12YWxcIiBpZD1cInZhbC1tbC1zZW5zXCI+JHtNYXRoLnJvdW5kKHRoaXMubWljcm8uc2Vuc2l0aXZpdHkpfSU8L3NwYW4+PC9kaXY+XG4gICAgICAgICAgPGlucHV0IGlkPVwic2wtbWwtc2Vuc1wiIHR5cGU9XCJyYW5nZVwiIG1pbj1cIjEwXCIgbWF4PVwiMTAwXCIgc3RlcD1cIjFcIiB2YWx1ZT1cIiR7dGhpcy5taWNyby5zZW5zaXRpdml0eX1cIiAvPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfVxuXG4gICAgdGhpcy5jb250cm9sc0NvbnRhaW5lci5pbm5lckhUTUwgPSBodG1sO1xuXG4gICAgLy8gQmluZCBzbGlkZXIgbGlzdGVuZXJzXG4gICAgY29uc3QgYmluZFJhbmdlID0gKGlkOiBzdHJpbmcsIGNiOiAodmFsOiBudW1iZXIpID0+IHZvaWQpID0+IHtcbiAgICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpIGFzIEhUTUxJbnB1dEVsZW1lbnQgfCBudWxsO1xuICAgICAgaWYgKCFlbCkgcmV0dXJuO1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICAgIGNiKE51bWJlcihlbC52YWx1ZSkpO1xuICAgICAgICB0aGlzLmV2YWx1YXRlQW5kVXBkYXRlVUkoKTtcbiAgICAgIH0pO1xuICAgIH07XG5cbiAgICBiaW5kUmFuZ2UoJ3NsLWRlbm9pc2UnLCAodikgPT4ge1xuICAgICAgdGhpcy50cmFuc2l0LmRlbm9pc2UgPSB2O1xuICAgICAgY29uc3Qgb3V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1kZW5vaXNlJyk7XG4gICAgICBpZiAob3V0KSBvdXQudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHYpfSVgO1xuICAgIH0pO1xuICAgIGJpbmRSYW5nZSgnc2wtcGVyaW9kJywgKHYpID0+IHtcbiAgICAgIHRoaXMudHJhbnNpdC5wZXJpb2RGb2xkID0gdjtcbiAgICAgIGNvbnN0IG91dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtcGVyaW9kJyk7XG4gICAgICBpZiAob3V0KSBvdXQudGV4dENvbnRlbnQgPSBgJHt2LnRvRml4ZWQoMSl9IGRgO1xuICAgIH0pO1xuICAgIGJpbmRSYW5nZSgnc2wtcnYtcGVyaW9kJywgKHYpID0+IHtcbiAgICAgIHRoaXMucmFkaWFsLnBlcmlvZE1hdGNoID0gdjtcbiAgICAgIGNvbnN0IG91dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtcnYtcGVyaW9kJyk7XG4gICAgICBpZiAob3V0KSBvdXQudGV4dENvbnRlbnQgPSBgJHt2LnRvRml4ZWQoMSl9IGRgO1xuICAgIH0pO1xuICAgIGJpbmRSYW5nZSgnc2wtcnYtYW1wJywgKHYpID0+IHtcbiAgICAgIHRoaXMucmFkaWFsLmFtcGxpdHVkZU1hdGNoID0gdjtcbiAgICAgIGNvbnN0IG91dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtcnYtYW1wJyk7XG4gICAgICBpZiAob3V0KSBvdXQudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHYpfSBtL3NgO1xuICAgIH0pO1xuICAgIGJpbmRSYW5nZSgnc2wtcnYtcGhhc2UnLCAodikgPT4ge1xuICAgICAgdGhpcy5yYWRpYWwucGhhc2VTaGlmdCA9IHY7XG4gICAgICBjb25zdCBvdXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXJ2LXBoYXNlJyk7XG4gICAgICBpZiAob3V0KSBvdXQudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHYpfVx1MDBCMGA7XG4gICAgfSk7XG4gICAgYmluZFJhbmdlKCdzbC1pbWctcmFkJywgKHYpID0+IHtcbiAgICAgIHRoaXMuaW1hZ2luZy5tYXNrUmFkaXVzID0gdiAvIDEwMDtcbiAgICAgIGNvbnN0IG91dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtaW1nLXJhZCcpO1xuICAgICAgaWYgKG91dCkgb3V0LnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZCh2KX0lYDtcbiAgICB9KTtcbiAgICBiaW5kUmFuZ2UoJ3NsLWltZy1leHAnLCAodikgPT4ge1xuICAgICAgdGhpcy5pbWFnaW5nLmV4cG9zdXJlID0gdjtcbiAgICAgIGNvbnN0IG91dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtaW1nLWV4cCcpO1xuICAgICAgaWYgKG91dCkgb3V0LnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZCh2KX0lYDtcbiAgICB9KTtcbiAgICBjb25zdCBjZW50ZXJCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNlbnRlci1tYXNrJyk7XG4gICAgaWYgKGNlbnRlckJ0bikge1xuICAgICAgY2VudGVyQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBzb3VuZC5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICB0aGlzLmltYWdpbmcubWFza1ggPSAwO1xuICAgICAgICB0aGlzLmltYWdpbmcubWFza1kgPSAwO1xuICAgICAgICB0aGlzLmV2YWx1YXRlQW5kVXBkYXRlVUkoKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgICBiaW5kUmFuZ2UoJ3NsLW1sLXRpbWUnLCAodikgPT4ge1xuICAgICAgdGhpcy5taWNyby50aW1lV2luZG93ID0gdjtcbiAgICAgIGNvbnN0IG91dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtbWwtdGltZScpO1xuICAgICAgaWYgKG91dCkgb3V0LnRleHRDb250ZW50ID0gYERheSAke01hdGgucm91bmQodil9YDtcbiAgICB9KTtcbiAgICBiaW5kUmFuZ2UoJ3NsLW1sLXpvb20nLCAodikgPT4ge1xuICAgICAgdGhpcy5taWNyby56b29tU3BhbiA9IHY7XG4gICAgICBjb25zdCBvdXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLW1sLXpvb20nKTtcbiAgICAgIGlmIChvdXQpIG91dC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQodil9IGRgO1xuICAgIH0pO1xuICAgIGJpbmRSYW5nZSgnc2wtbWwtc2VucycsICh2KSA9PiB7XG4gICAgICB0aGlzLm1pY3JvLnNlbnNpdGl2aXR5ID0gdjtcbiAgICAgIGNvbnN0IG91dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtbWwtc2VucycpO1xuICAgICAgaWYgKG91dCkgb3V0LnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZCh2KX0lYDtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZXZhbHVhdGVBbmRVcGRhdGVVSSgpOiB2b2lkIHtcbiAgICBjb25zdCB0YXJnZXQgPSB0aGlzLmdldFRhcmdldCgpO1xuICAgIGNvbnN0IGV2ID0gZXZhbHVhdGVJbnN0cnVtZW50KFxuICAgICAgdGFyZ2V0LFxuICAgICAgdGhpcy5pbnN0cnVtZW50LFxuICAgICAgdGhpcy50cmFuc2l0LFxuICAgICAgdGhpcy5yYWRpYWwsXG4gICAgICB0aGlzLmltYWdpbmcsXG4gICAgICB0aGlzLm1pY3JvLFxuICAgICAgdGhpcy5zYXZlLnVubG9ja2VkVXBncmFkZXMsXG4gICAgKTtcbiAgICB0aGlzLmxhc3RFdmFsdWF0aW9uID0gZXY7XG5cbiAgICBpZiAoZXYubG9ja2VkICYmICF0aGlzLndhc0xvY2tlZCkge1xuICAgICAgc291bmQucGxheVNmeCgnbG9jaycpO1xuICAgIH1cbiAgICB0aGlzLndhc0xvY2tlZCA9IGV2LmxvY2tlZDtcblxuICAgIHRoaXMuc2lnbmFsU3RhdHVzLnRleHRDb250ZW50ID0gdGhpcy52aWV3TW9kZSA9PT0gJ3N0YXJtYXAnID8gJ1NFTEVDVCBBIFNUQVIgTk9ERSBUTyBPQlNFUlZFJyA6IGV2LnN0YXR1c1RleHQ7XG4gICAgdGhpcy5zaWduYWxQY3QudGV4dENvbnRlbnQgPSB0aGlzLnZpZXdNb2RlID09PSAnc3Rhcm1hcCcgPyBgJHt0aGlzLmdldExvZ2dlZENvdW50KCl9LyR7U1RBUl9UQVJHRVRTLmxlbmd0aH1gIDogYCR7ZXYubWF0Y2hQY3R9JWA7XG4gICAgdGhpcy5zaWduYWxCYXJGaWxsLnN0eWxlLndpZHRoID0gYCR7dGhpcy52aWV3TW9kZSA9PT0gJ3N0YXJtYXAnID8gTWF0aC5yb3VuZCgodGhpcy5nZXRMb2dnZWRDb3VudCgpIC8gU1RBUl9UQVJHRVRTLmxlbmd0aCkgKiAxMDApIDogZXYubWF0Y2hQY3R9JWA7XG4gICAgdGhpcy5zaWduYWxCYXJGaWxsLmNsYXNzTGlzdC50b2dnbGUoJ2xvY2tlZCcsIGV2LmxvY2tlZCAmJiAhdGFyZ2V0LmlzRmFsc2VQb3NpdGl2ZSk7XG4gICAgdGhpcy5zaWduYWxCYXJGaWxsLmNsYXNzTGlzdC50b2dnbGUoJ3dhcm4nLCBldi5sb2NrZWQgJiYgdGFyZ2V0LmlzRmFsc2VQb3NpdGl2ZSk7XG5cbiAgICB0aGlzLnNpZ25hbEhpbnQudGV4dENvbnRlbnQgPVxuICAgICAgdGhpcy52aWV3TW9kZSA9PT0gJ3N0YXJtYXAnXG4gICAgICAgID8gJ1RhcCBhbnkgdW5sb2NrZWQgc3RhciBvbiB0aGUgU3RhciBNYXAgdG8gcG9pbnQgeW91ciBvYnNlcnZhdG9yeSB0ZWxlc2NvcGVzIGF0IGl0LidcbiAgICAgICAgOiBldi5oaW50VGV4dDtcblxuICAgIHRoaXMuYnRuQ29uZmlybS5kaXNhYmxlZCA9ICFldi5sb2NrZWQgfHwgdGhpcy52aWV3TW9kZSA9PT0gJ3N0YXJtYXAnO1xuICAgIHRoaXMuYnRuRmxhZ0ZwLmRpc2FibGVkID0gIWV2LmxvY2tlZCB8fCB0aGlzLnZpZXdNb2RlID09PSAnc3Rhcm1hcCc7XG4gICAgdGhpcy5zeW5jSGFuZGxlU3RhdGUoKTtcbiAgfVxuXG4gIC8vIC0tLS0gTW9kYWxzIC0tLS1cblxuICBwcml2YXRlIG9wZW5Nb2RhbCh0aXRsZTogc3RyaW5nLCBib2R5SHRtbDogc3RyaW5nLCBmb290ZXJIdG1sOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsVGl0bGUudGV4dENvbnRlbnQgPSB0aXRsZTtcbiAgICB0aGlzLm1vZGFsQm9keS5pbm5lckhUTUwgPSBib2R5SHRtbDtcbiAgICB0aGlzLm1vZGFsRm9vdGVyLmlubmVySFRNTCA9IGZvb3Rlckh0bWw7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgdGhpcy5tb2RhbEJvZHkucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy50ZXJtLWNoaXAnKS5mb3JFYWNoKChjaGlwKSA9PiB7XG4gICAgICBjaGlwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBzb3VuZC5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICB0aGlzLm9wZW5HbG9zc2FyeU1vZGFsKGNoaXAuZGF0YXNldC50ZXJtKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjbG9zZU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1R1dG9yaWFsU3RlcChzdGVwSW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1tzdGVwSW5kZXggLSAxXTtcbiAgICBpZiAoIXN0ZXApIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICAgIHRoaXMuc2F2ZS50dXRvcmlhbENvbXBsZXRlZCA9IHRydWU7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICAgICAgdGhpcy5zeW5jSGFuZGxlU3RhdGUoKTtcbiAgICAgIHRoaXMucmVuZGVyZXIucmVzaXplKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gc3RlcEluZGV4O1xuICAgIHRoaXMudHV0QmFkZ2UudGV4dENvbnRlbnQgPSBzdGVwLmJhZGdlO1xuICAgIHRoaXMudHV0SGVhZGluZy50ZXh0Q29udGVudCA9IHN0ZXAudGl0bGU7XG4gICAgdGhpcy50dXRCb2R5LnRleHRDb250ZW50ID0gYCR7c3RlcC5ib2R5fSAke3N0ZXAudGlwfWA7XG4gICAgdGhpcy50dXROZXh0LnRleHRDb250ZW50ID0gc3RlcC5hY3Rpb25MYWJlbCB8fCAnTmV4dCc7XG4gICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuICAgIHRoaXMucmVuZGVyZXIucmVzaXplKCk7XG4gIH1cblxuICBwcml2YXRlIHNob3dNZW50b3JNb2RhbChtc2c6IE1lbnRvck1lc3NhZ2UsIG9uQWN0aW9uPzogKCkgPT4gdm9pZCk6IHZvaWQge1xuICAgIGNvbnN0IGNoaXBzID0gbXNnLmhpZ2hsaWdodFRlcm1zXG4gICAgICAubWFwKCh0aWQpID0+IHtcbiAgICAgICAgY29uc3QgZyA9IEdMT1NTQVJZX1RFUk1TLmZpbmQoKHQpID0+IHQuaWQgPT09IHRpZCk7XG4gICAgICAgIHJldHVybiBnID8gYDxidXR0b24gY2xhc3M9XCJ0ZXJtLWNoaXBcIiBkYXRhLXRlcm09XCIke2cuaWR9XCIgdHlwZT1cImJ1dHRvblwiPiR7Zy50ZXJtfSA/PC9idXR0b24+YCA6ICcnO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIGNvbnN0IGJvZHkgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibWVudG9yLXJvd1wiPlxuICAgICAgICA8aW1nIGNsYXNzPVwibWVudG9yLWF2YXRhclwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL21lbnRvcl9hcmlhLnBuZ1wiIGFsdD1cIkRyLiBPcmlvbiBWYW5jZVwiIC8+XG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1lbnRvci1iYWRnZVwiPiR7bXNnLmJhZGdlfTwvZGl2PlxuICAgICAgICAgIDxwIGNsYXNzPVwibWVudG9yLXRleHRcIj4ke21zZy5ib2R5fTwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWVudG9yLXRpcFwiPiR7bXNnLnRpcH08L2Rpdj5cbiAgICAgICAgICA8ZGl2IHN0eWxlPVwibWFyZ2luLXRvcDo4cHhcIj4ke2NoaXBzfTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gICAgY29uc3QgZm9vdGVyID0gYDxidXR0b24gaWQ9XCJtZW50b3Itb2tcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPiR7bXNnLmFjdGlvbkxhYmVsIHx8ICdVbmRlcnN0b29kJ308L2J1dHRvbj5gO1xuICAgIHRoaXMub3Blbk1vZGFsKG1zZy50aXRsZSwgYm9keSwgZm9vdGVyKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtZW50b3Itb2snKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICBpZiAob25BY3Rpb24pIG9uQWN0aW9uKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5Db250ZXh0SGVscCgpOiB2b2lkIHtcbiAgICBjb25zdCB0YXJnZXQgPSB0aGlzLmdldFRhcmdldCgpO1xuICAgIGNvbnN0IG1ldGEgPSBJTlNUUlVNRU5UX01FVEFbdGhpcy5pbnN0cnVtZW50XTtcbiAgICBjb25zdCBoaW50TXNnOiBNZW50b3JNZXNzYWdlID0ge1xuICAgICAgaWQ6ICdjdHhfaGVscCcsXG4gICAgICB0aXRsZTogYERyLiBPcmlvblx1MjAxOXMgVGlwIFx1MjAxNCAke3RhcmdldC5zdGFyTmFtZX1gLFxuICAgICAgYmFkZ2U6IG1ldGEubmFtZS50b1VwcGVyQ2FzZSgpLFxuICAgICAgYm9keTogdGhpcy5sYXN0RXZhbHVhdGlvbi5pc1dyb25nSW5zdHJ1bWVudFxuICAgICAgICA/IGAke3RhcmdldC5zdGFyTmFtZX1cdTIwMTlzIGhpZGRlbiB3b3JsZCBpcyBiZXN0IGRldGVjdGVkIHdpdGggJHtJTlNUUlVNRU5UX01FVEFbdGFyZ2V0LnByaW1hcnlJbnN0cnVtZW50XS5uYW1lfS4gTm90aWNlIHRoZSBcdTI2MDUgaWNvbiBvbiB0aGUgaW5zdHJ1bWVudCB0YWJzIGFib3ZlIWBcbiAgICAgICAgOiBgJHt0YXJnZXQubWlzc2lvbkJyaWVmfWAsXG4gICAgICB0aXA6IHRoaXMubGFzdEV2YWx1YXRpb24uaGludFRleHQsXG4gICAgICBoaWdobGlnaHRUZXJtczogW21ldGEuZ2xvc3NhcnlJZCwgJ2xpZ2h0X2N1cnZlJywgJ2ZhbHNlX3Bvc2l0aXZlJ10sXG4gICAgICBhY3Rpb25MYWJlbDogJ0JhY2sgdG8gQ29uc29sZScsXG4gICAgfTtcbiAgICB0aGlzLnNob3dNZW50b3JNb2RhbChoaW50TXNnKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0Rpc2NvdmVyeU1vZGFsKHRhcmdldDogU3RhclRhcmdldCwgZmlyc3RUaW1lOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgaW1nU3JjID0gYXJjaGV0eXBlU3ByaXRlUGF0aCh0YXJnZXQuYXJjaGV0eXBlKTtcbiAgICBjb25zdCBzdGF0c0h0bWwgPSB0YXJnZXQuaXNGYWxzZVBvc2l0aXZlXG4gICAgICA/IGA8ZGl2IHN0eWxlPVwiZm9udC1mYW1pbHk6dmFyKC0tZm9udC1tb25vKTtmb250LXNpemU6MTJweDtjb2xvcjojZmNkMzRkXCI+VkVSRElDVDogRkFMU0UgUE9TSVRJVkUgKCR7dGFyZ2V0LmZhbHNlUG9zaXRpdmVLaW5kID09PSAnc3RhcnNwb3QnID8gJ01BR05FVElDIFNUQVJTUE9UJyA6ICdFQ0xJUFNJTkcgQklOQVJZJ30pPC9kaXY+YFxuICAgICAgOiBgPGRpdiBzdHlsZT1cImZvbnQtZmFtaWx5OnZhcigtLWZvbnQtbW9ubyk7Zm9udC1zaXplOjEycHg7Y29sb3I6IzZlZTdiN1wiPlxuICAgICAgICAgIFJBRElVUzogJHt0YXJnZXQucGxhbmV0UmFkaXVzRWFydGh9IFJcdTIyOTUgJm5ic3A7fCZuYnNwOyBNQVNTOiAke3RhcmdldC5wbGFuZXRNYXNzRWFydGh9IE1cdTIyOTUgJm5ic3A7fCZuYnNwO1xuICAgICAgICAgICR7dGFyZ2V0Lm9yYml0YWxQZXJpb2REYXlzID4gMCA/IGBQRVJJT0Q6ICR7dGFyZ2V0Lm9yYml0YWxQZXJpb2REYXlzfSBEQVlTYCA6ICdGUkVFLUZMT0FUSU5HIE9SQklUJ31cbiAgICAgICAgIDwvZGl2PmA7XG5cbiAgICBjb25zdCBib2R5ID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImRpc2NvdmVyeS1oZXJvXCI+XG4gICAgICAgIDxpbWcgc3JjPVwiJHtpbWdTcmN9XCIgYWx0PVwiJHt0YXJnZXQucGxhbmV0TmFtZX1cIiAvPlxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZW50b3ItYmFkZ2VcIiBzdHlsZT1cImNvbG9yOiMzNGQzOTk7Ym9yZGVyLWNvbG9yOiMzNGQzOTk7YmFja2dyb3VuZDpyZ2JhKDE2LDE4NSwxMjksMC4xNilcIj5cbiAgICAgICAgICAgICR7Zmlyc3RUaW1lID8gYCske3RhcmdldC5yZXdhcmRHcmFudHN9IEdSQU5UIENSRURJVFMgRUFSTkVEIWAgOiAnQUxSRUFEWSBMT0dHRUQgSU4gQ0FUQUxPRyd9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGg0IHN0eWxlPVwibWFyZ2luOjRweCAwO2ZvbnQtc2l6ZToyMHB4O2NvbG9yOiNmZmZcIj4ke3RhcmdldC5wbGFuZXROYW1lfTwvaDQ+XG4gICAgICAgICAgJHtzdGF0c0h0bWx9XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8cCBjbGFzcz1cIm1lbnRvci10ZXh0XCI+JHt0YXJnZXQuZGlzY292ZXJ5U3VtbWFyeX08L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwibWVudG9yLXRpcFwiPjxzdHJvbmc+UmVhbC1Xb3JsZCBBc3Ryb25vbXk6PC9zdHJvbmc+ICR7dGFyZ2V0LnJlYWxXb3JsZENvbnRleHR9PC9kaXY+XG4gICAgYDtcbiAgICBjb25zdCBmb290ZXIgPSBgXG4gICAgICA8YnV0dG9uIGlkPVwiZGlzYy1ncmFudHNcIiBjbGFzcz1cImJ0bi1zZWNvbmRhcnlcIiB0eXBlPVwiYnV0dG9uXCI+U3BlbmQgR3JhbnRzPC9idXR0b24+XG4gICAgICA8YnV0dG9uIGlkPVwiZGlzYy1tYXBcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPk5leHQgU3RhciAoU3RhciBNYXApPC9idXR0b24+XG4gICAgYDtcbiAgICB0aGlzLm9wZW5Nb2RhbCh0YXJnZXQuaXNGYWxzZVBvc2l0aXZlID8gJ0ZhbHNlIFBvc2l0aXZlIFZlcmlmaWVkIScgOiAnTmV3IEV4b3BsYW5ldCBDb25maXJtZWQhJywgYm9keSwgZm9vdGVyKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXNjLWdyYW50cycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLm9wZW5HcmFudHNNb2RhbCgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXNjLW1hcCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIHRoaXMuc2V0Vmlld01vZGUoJ3N0YXJtYXAnKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkNhdGFsb2dNb2RhbCgpOiB2b2lkIHtcbiAgICBjb25zdCBjYXJkcyA9IFNUQVJfVEFSR0VUUy5tYXAoKHQpID0+IHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnNhdmUucHJvZ3Jlc3NbdC5pZF07XG4gICAgICBjb25zdCBkb25lID0gQm9vbGVhbihwPy5mdWxseUxvZ2dlZCB8fCBwPy5mbGFnZ2VkRmFsc2VQb3NpdGl2ZSk7XG4gICAgICBjb25zdCBpbWcgPSBkb25lID8gYXJjaGV0eXBlU3ByaXRlUGF0aCh0LmFyY2hldHlwZSkgOiAnYXNzZXRzL3Nwcml0ZXMvbWVudG9yX2FyaWEucG5nJztcbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJpbmZvLWNhcmQgJHtkb25lID8gJ3VubG9ja2VkJyA6ICcnfVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwbGFuZXQtY2FyZC10b3BcIj5cbiAgICAgICAgICAgIDxpbWcgY2xhc3M9XCJwbGFuZXQtdGh1bWJcIiBzcmM9XCIke2ltZ31cIiBhbHQ9XCIke2RvbmUgPyB0LnBsYW5ldE5hbWUgOiAnVW5kaXNjb3ZlcmVkJ31cIiBzdHlsZT1cIiR7ZG9uZSA/ICcnIDogJ2ZpbHRlcjpicmlnaHRuZXNzKDAuMjUpIGNvbnRyYXN0KDEuNCk7b3BhY2l0eTowLjUnfVwiIC8+XG4gICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1mYW1pbHk6dmFyKC0tZm9udC1tb25vKTtmb250LXNpemU6MTFweDtjb2xvcjojMzhiZGY4XCI+JHt0LmNvZGV9IFx1MjAyMiBTRUNUT1IgJHt0LnNlY3Rvcn08L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtc2l6ZToxNnB4O2ZvbnQtd2VpZ2h0OjcwMDtjb2xvcjojZmZmXCI+JHtkb25lID8gdC5wbGFuZXROYW1lIDogJ1VuY29uZmlybWVkIFRhcmdldCd9PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXNpemU6MTJweDtjb2xvcjojOTRhM2I4XCI+JHt0LnN0YXJOYW1lfSAoJHt0LmRpc3RhbmNlTHl9IGx5KTwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtc2l6ZToxMnB4O2NvbG9yOiNjYmQ1ZTE7bGluZS1oZWlnaHQ6MS40XCI+XG4gICAgICAgICAgICAke2RvbmUgPyB0LnJlYWxXb3JsZENvbnRleHQgOiBgVXNlICR7SU5TVFJVTUVOVF9NRVRBW3QucHJpbWFyeUluc3RydW1lbnRdLm5hbWV9IHRvIGludmVzdGlnYXRlIHRoaXMgc3Rhci5gfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfSkuam9pbignJyk7XG5cbiAgICB0aGlzLm9wZW5Nb2RhbChcbiAgICAgIGBFeG9wbGFuZXQgRGlzY292ZXJ5IENhdGFsb2cgKCR7dGhpcy5nZXRMb2dnZWRDb3VudCgpfS8ke1NUQVJfVEFSR0VUUy5sZW5ndGh9KWAsXG4gICAgICBgPGRpdiBjbGFzcz1cImNhcmQtZ3JpZFwiPiR7Y2FyZHN9PC9kaXY+YCxcbiAgICAgIGA8YnV0dG9uIGlkPVwiY2F0LWNsb3NlXCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiIHR5cGU9XCJidXR0b25cIj5DbG9zZSBDYXRhbG9nPC9idXR0b24+YCxcbiAgICApO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXQtY2xvc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5HcmFudHNNb2RhbCgpOiB2b2lkIHtcbiAgICBjb25zdCBjYXJkcyA9IFVQR1JBREVTLm1hcCgodSkgPT4ge1xuICAgICAgY29uc3Qgb3duZWQgPSB0aGlzLnNhdmUudW5sb2NrZWRVcGdyYWRlcy5pbmNsdWRlcyh1LmlkKTtcbiAgICAgIGNvbnN0IHJlcU1ldCA9ICF1LnJlcXVpcmVzIHx8IHRoaXMuc2F2ZS51bmxvY2tlZFVwZ3JhZGVzLmluY2x1ZGVzKHUucmVxdWlyZXMpO1xuICAgICAgY29uc3QgY2FuQWZmb3JkID0gdGhpcy5zYXZlLmdyYW50cyA+PSB1LmNvc3Q7XG4gICAgICByZXR1cm4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiaW5mby1jYXJkICR7b3duZWQgPyAndW5sb2NrZWQnIDogJyd9XCI+XG4gICAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDtqdXN0aWZ5LWNvbnRlbnQ6c3BhY2UtYmV0d2VlbjthbGlnbi1pdGVtczpjZW50ZXJcIj5cbiAgICAgICAgICAgIDxzdHJvbmcgc3R5bGU9XCJmb250LXNpemU6MTVweDtjb2xvcjojZmZmXCI+JHt1Lmljb259ICR7dS5uYW1lfTwvc3Ryb25nPlxuICAgICAgICAgICAgPHNwYW4gc3R5bGU9XCJmb250LWZhbWlseTp2YXIoLS1mb250LW1vbm8pO2ZvbnQtc2l6ZToxMnB4O2NvbG9yOiR7b3duZWQgPyAnIzM0ZDM5OScgOiAnI2Y1OWUwYid9XCI+XG4gICAgICAgICAgICAgICR7b3duZWQgPyAnT1dORUQnIDogYCR7dS5jb3N0fSBHQ2B9XG4gICAgICAgICAgICA8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtc2l6ZToxMnB4O2NvbG9yOiNjYmQ1ZTE7bGluZS1oZWlnaHQ6MS40XCI+JHt1LmRlc2NyaXB0aW9ufTwvZGl2PlxuICAgICAgICAgIDxkaXYgc3R5bGU9XCJmb250LWZhbWlseTp2YXIoLS1mb250LW1vbm8pO2ZvbnQtc2l6ZToxMXB4O2NvbG9yOiMzOGJkZjhcIj4ke3UuZWZmZWN0TGFiZWx9PC9kaXY+XG4gICAgICAgICAgJHtcbiAgICAgICAgICAgIG93bmVkXG4gICAgICAgICAgICAgID8gJydcbiAgICAgICAgICAgICAgOiBgPGJ1dHRvbiBjbGFzcz1cImJ0bi1zZWNvbmRhcnkgYnRuLWJ1eS11cGdyYWRlXCIgZGF0YS11cGc9XCIke3UuaWR9XCIgdHlwZT1cImJ1dHRvblwiICR7XG4gICAgICAgICAgICAgICAgICAhY2FuQWZmb3JkIHx8ICFyZXFNZXQgPyAnZGlzYWJsZWQnIDogJydcbiAgICAgICAgICAgICAgICB9IHN0eWxlPVwibWFyZ2luLXRvcDo0cHhcIj4ke1xuICAgICAgICAgICAgICAgICAgIXJlcU1ldCA/ICdSZXF1aXJlcyBTZWN0b3IgMiBQZXJtaXQnIDogY2FuQWZmb3JkID8gYFVubG9jayAoJHt1LmNvc3R9IEdDKWAgOiBgTmVlZCAke3UuY29zdCAtIHRoaXMuc2F2ZS5ncmFudHN9IG1vcmUgR0NgXG4gICAgICAgICAgICAgICAgfTwvYnV0dG9uPmBcbiAgICAgICAgICB9XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9KS5qb2luKCcnKTtcblxuICAgIHRoaXMub3Blbk1vZGFsKFxuICAgICAgYFJlc2VhcmNoIEdyYW50cyAmIFVwZ3JhZGVzIFx1MjAxNCBCYWxhbmNlOiAke3RoaXMuc2F2ZS5ncmFudHN9IEdDYCxcbiAgICAgIGA8ZGl2IGNsYXNzPVwiY2FyZC1ncmlkXCI+JHtjYXJkc308L2Rpdj5gLFxuICAgICAgYDxidXR0b24gaWQ9XCJnci1jbG9zZVwiIGNsYXNzPVwiYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCI+RG9uZTwvYnV0dG9uPmAsXG4gICAgKTtcblxuICAgIHRoaXMubW9kYWxCb2R5LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuYnRuLWJ1eS11cGdyYWRlJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IHVwZ0lkID0gYnRuLmRhdGFzZXQudXBnIGFzIFVwZ3JhZGVJZDtcbiAgICAgICAgY29uc3QgZGVmID0gVVBHUkFERVMuZmluZCgodSkgPT4gdS5pZCA9PT0gdXBnSWQpO1xuICAgICAgICBpZiAoIWRlZiB8fCB0aGlzLnNhdmUuZ3JhbnRzIDwgZGVmLmNvc3QgfHwgdGhpcy5zYXZlLnVubG9ja2VkVXBncmFkZXMuaW5jbHVkZXModXBnSWQpKSByZXR1cm47XG4gICAgICAgIHRoaXMuc2F2ZS5ncmFudHMgLT0gZGVmLmNvc3Q7XG4gICAgICAgIHRoaXMuc2F2ZS51bmxvY2tlZFVwZ3JhZGVzLnB1c2godXBnSWQpO1xuICAgICAgICBzb3VuZC5wbGF5U2Z4KCdncmFudCcpO1xuICAgICAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICAgICAgdGhpcy5vcGVuR3JhbnRzTW9kYWwoKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dyLWNsb3NlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuR2xvc3NhcnlNb2RhbChmb2N1c1Rlcm1JZD86IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHNvcnRlZCA9IGZvY3VzVGVybUlkXG4gICAgICA/IFtcbiAgICAgICAgICAuLi5HTE9TU0FSWV9URVJNUy5maWx0ZXIoKHQpID0+IHQuaWQgPT09IGZvY3VzVGVybUlkKSxcbiAgICAgICAgICAuLi5HTE9TU0FSWV9URVJNUy5maWx0ZXIoKHQpID0+IHQuaWQgIT09IGZvY3VzVGVybUlkKSxcbiAgICAgICAgXVxuICAgICAgOiBHTE9TU0FSWV9URVJNUztcblxuICAgIGNvbnN0IGNhcmRzID0gc29ydGVkXG4gICAgICAubWFwKFxuICAgICAgICAoZykgPT4gYFxuICAgICAgPGRpdiBjbGFzcz1cImluZm8tY2FyZCAke2cuaWQgPT09IGZvY3VzVGVybUlkID8gJ3VubG9ja2VkJyA6ICcnfVwiPlxuICAgICAgICA8ZGl2IHN0eWxlPVwiZGlzcGxheTpmbGV4O2p1c3RpZnktY29udGVudDpzcGFjZS1iZXR3ZWVuO2FsaWduLWl0ZW1zOmNlbnRlclwiPlxuICAgICAgICAgIDxzdHJvbmcgc3R5bGU9XCJmb250LXNpemU6MTVweDtjb2xvcjojMzhiZGY4XCI+JHtnLnRlcm19PC9zdHJvbmc+XG4gICAgICAgICAgPHNwYW4gc3R5bGU9XCJmb250LWZhbWlseTp2YXIoLS1mb250LW1vbm8pO2ZvbnQtc2l6ZToxMHB4O2NvbG9yOiM5NGEzYjg7dGV4dC10cmFuc2Zvcm06dXBwZXJjYXNlXCI+JHtnLmNhdGVnb3J5fTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXNpemU6MTNweDtjb2xvcjojZjFmNWY5O2xpbmUtaGVpZ2h0OjEuNFwiPiR7Zy5zaG9ydERlZn08L2Rpdj5cbiAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtc2l6ZToxMnB4O2NvbG9yOiNmZGU2OGE7bGluZS1oZWlnaHQ6MS4zNVwiPlx1RDgzRFx1RENBMSA8ZW0+JHtnLmtpZEZyaWVuZGx5QW5hbG9neX08L2VtPjwvZGl2PlxuICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOjExcHg7Y29sb3I6Izk0YTNiODtsaW5lLWhlaWdodDoxLjM1XCI+XHVEODNEXHVERDJEICR7Zy5yZWFsV29ybGROb3RlfTwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYCxcbiAgICAgIClcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIHRoaXMub3Blbk1vZGFsKFxuICAgICAgJ0FzdHJvbm9teSBHbG9zc2FyeSAoS1x1MjAxMzEyIFBsYWluIExhbmd1YWdlKScsXG4gICAgICBgPGRpdiBjbGFzcz1cImNhcmQtZ3JpZFwiPiR7Y2FyZHN9PC9kaXY+YCxcbiAgICAgIGA8YnV0dG9uIGlkPVwiZ2wtY2xvc2VcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPkJhY2sgdG8gTGFiPC9idXR0b24+YCxcbiAgICApO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbC1jbG9zZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vIC0tLS0gTWFpbiBSZW5kZXIgTG9vcCAtLS0tXG5cbiAgcHJpdmF0ZSBsb29wKG5vd01zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAuMDAxLCAobm93TXMgLSB0aGlzLmxhc3RSYWZNcykgLyAxMDAwKSk7XG4gICAgdGhpcy5sYXN0UmFmTXMgPSBub3dNcztcbiAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICB0aGlzLnNpbVRpbWUgKz0gZHQ7XG4gICAgfVxuICAgIHRoaXMucmVuZGVyRnJhbWUoKTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKHQpID0+IHRoaXMubG9vcCh0KSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckZyYW1lKCk6IHZvaWQge1xuICAgIHRoaXMucmVuZGVyZXIucmVzaXplKCk7XG4gICAgdGhpcy5yZW5kZXJlci5yZW5kZXJCYWNrZ3JvdW5kKHRoaXMuc2ltVGltZSk7XG4gICAgdGhpcy5yZW5kZXJlci5yZW5kZXJNYWluKHtcbiAgICAgIHRpbWU6IHRoaXMuc2ltVGltZSxcbiAgICAgIHZpZXdNb2RlOiB0aGlzLnZpZXdNb2RlLFxuICAgICAgaW5zdHJ1bWVudDogdGhpcy5pbnN0cnVtZW50LFxuICAgICAgdGFyZ2V0OiB0aGlzLmdldFRhcmdldCgpLFxuICAgICAgcHJvZ3Jlc3M6IHRoaXMuc2F2ZS5wcm9ncmVzcyxcbiAgICAgIHVubG9ja2VkVXBncmFkZXM6IHRoaXMuc2F2ZS51bmxvY2tlZFVwZ3JhZGVzLFxuICAgICAgdHJhbnNpdDogdGhpcy50cmFuc2l0LFxuICAgICAgcmFkaWFsOiB0aGlzLnJhZGlhbCxcbiAgICAgIGltYWdpbmc6IHRoaXMuaW1hZ2luZyxcbiAgICAgIG1pY3JvOiB0aGlzLm1pY3JvLFxuICAgICAgZXZhbHVhdGlvbjogdGhpcy5sYXN0RXZhbHVhdGlvbixcbiAgICAgIGhvdmVyZWRUYXJnZXRJZDogdGhpcy5ob3ZlcmVkVGFyZ2V0SWQsXG4gICAgfSk7XG4gIH1cbn1cblxubmV3IFN0YXJsaWdodExhYkFwcCgpO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixvQkFBUSxLQUFLO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLENBQUMsUUFBUTtBQUNQLHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG1CQUFPLEdBQUc7QUFBQSxVQUNaO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNKLENBQUM7QUFBQSxFQUNIO0FBRUEsV0FBUyxpQkFBb0IsS0FBYSxjQUFvQjtBQUM1RCxRQUFJO0FBQ0YsWUFBTSxNQUFNLFdBQVcsY0FBYyxRQUFRLEdBQUc7QUFDaEQsVUFBSSxRQUFRLFFBQVEsUUFBUSxPQUFXLFFBQU87QUFDOUMsYUFBTyxLQUFLLE1BQU0sR0FBRztBQUFBLElBQ3ZCLFFBQVE7QUFDTixhQUFPO0FBQUEsSUFDVDtBQUFBLEVBQ0Y7QUFFQSxXQUFTLGtCQUFrQixLQUFhLE9BQXNCO0FBQzVELFFBQUk7QUFDRixVQUFJLFVBQVUsUUFBVztBQUN2QixtQkFBVyxjQUFjLFdBQVcsR0FBRztBQUN2QztBQUFBLE1BQ0Y7QUFDQSxZQUFNLGFBQWEsS0FBSyxVQUFVLEtBQUs7QUFDdkMsVUFBSSxlQUFlLFFBQVc7QUFDNUIsbUJBQVcsY0FBYyxRQUFRLEtBQUssVUFBVTtBQUFBLE1BQ2xEO0FBQUEsSUFDRixRQUFRO0FBQUEsSUFFUjtBQUFBLEVBQ0Y7QUFNQSxpQkFBc0IsVUFBYSxLQUFhLGNBQTZCO0FBQzNFLFVBQU0sVUFBVSxjQUFjLEdBQUc7QUFDakMsUUFBSSxTQUFTLEtBQUs7QUFDaEIsVUFBSTtBQUNGLGNBQU0sUUFBUSxNQUFNO0FBQUEsVUFBZ0I7QUFBQSxVQUFTLE1BQzNDLFFBQVEsSUFBTyxLQUFLLFlBQVk7QUFBQSxRQUNsQztBQUNBLGVBQU8sVUFBVSxRQUFRLFVBQVUsU0FBWSxlQUFlO0FBQUEsTUFDaEUsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQ0EsV0FBTyxpQkFBaUIsS0FBSyxZQUFZO0FBQUEsRUFDM0M7QUFNQSxpQkFBc0IsVUFBYSxLQUFhLE9BQXNCO0FBQ3BFLFVBQU0sVUFBVSxjQUFjLEdBQUc7QUFDakMsUUFBSSxTQUFTLEtBQUs7QUFDaEIsVUFBSTtBQUNGLGVBQU8sTUFBTSxnQkFBZ0IsU0FBUyxNQUFNLFFBQVEsSUFBSSxLQUFLLEtBQUssQ0FBQztBQUFBLE1BQ3JFLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUNBLHNCQUFrQixLQUFLLEtBQUs7QUFDNUIsV0FBTztBQUFBLEVBQ1Q7QUFvQkEsV0FBUyw2QkFDUCxNQUNBLFNBQ007QUFDTixRQUFJLFNBQVMsVUFBYSxTQUFTLEtBQU07QUFDekMsUUFBSSxRQUFRLEtBQUs7QUFDZix3QkFBa0IsUUFBUSxLQUFLLElBQUk7QUFBQSxJQUNyQyxXQUFXLE9BQU8sU0FBUyxZQUFZLENBQUMsTUFBTSxRQUFRLElBQUksR0FBRztBQUMzRCxpQkFBVyxDQUFDLEdBQUcsQ0FBQyxLQUFLLE9BQU8sUUFBUSxJQUErQixHQUFHO0FBQ3BFLFlBQUksTUFBTSxPQUFXLG1CQUFrQixHQUFHLENBQUM7QUFBQSxNQUM3QztBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsaUJBQWUsc0JBQ2IsTUFDQSxTQUNlO0FBQ2YsUUFBSSxTQUFTLFVBQWEsU0FBUyxLQUFNO0FBQ3pDLFFBQUksUUFBUSxLQUFLO0FBQ2YsWUFBTSxVQUFVLFFBQVEsS0FBSyxJQUFJO0FBQUEsSUFDbkMsV0FBVyxPQUFPLFNBQVMsWUFBWSxDQUFDLE1BQU0sUUFBUSxJQUFJLEdBQUc7QUFDM0QsWUFBTSxRQUFRO0FBQUEsUUFDWixPQUFPLFFBQVEsSUFBK0IsRUFDM0MsT0FBTyxDQUFDLENBQUMsRUFBRSxDQUFDLE1BQU0sTUFBTSxNQUFTLEVBQ2pDLElBQUksQ0FBQyxDQUFDLEdBQUcsQ0FBQyxNQUFNLFVBQVUsR0FBRyxDQUFDLENBQUM7QUFBQSxNQUNwQztBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBT08sV0FBUyxpQkFDZCxVQUNBLFVBQTJCLENBQUMsR0FDaEI7QUFDWixVQUFNLFVBQVUsY0FBYyxHQUFHO0FBQ2pDLFFBQUksU0FBUyxjQUFjLENBQUMsaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ3pELGFBQU8sUUFBUSxXQUFXLE9BQU8sV0FBVztBQUMxQyxjQUFNLE9BQU8sTUFBTSxTQUFTLE1BQU07QUFDbEMsWUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsZ0JBQU0sc0JBQXNCLE1BQU0sT0FBTztBQUN6QyxpQkFBTztBQUFBLFFBQ1Q7QUFJQSxxQ0FBNkIsTUFBTSxPQUFPO0FBQzFDLGVBQU87QUFBQSxNQUNULEdBQUcsT0FBTztBQUFBLElBQ1o7QUFFQSxRQUFJLFdBQVc7QUFDZixVQUFNLE1BQU0sT0FBTyxXQUFtQjtBQUNwQyxVQUFJLFNBQVU7QUFDZCxVQUFJO0FBQ0YsY0FBTSxPQUFPLE1BQU0sU0FBUyxNQUFNO0FBQ2xDLGNBQU0sc0JBQXNCLE1BQU0sT0FBTztBQUFBLE1BQzNDLFNBQVMsT0FBTztBQUNkLGdCQUFRLE1BQU0sd0JBQXdCLEtBQUs7QUFBQSxNQUM3QztBQUFBLElBQ0Y7QUFFQSxVQUFNLFFBQVEsSUFBSSxnQkFBZ0I7QUFDbEMsVUFBTSxlQUFlLEVBQUMsUUFBUSxNQUFNLE9BQU07QUFDMUMsVUFBTSxNQUFPLFdBQXFDO0FBQ2xELFVBQU0sTUFBTyxXQUFpQztBQUM5QyxTQUFLO0FBQUEsTUFDSDtBQUFBLE1BQ0EsTUFBTTtBQUNKLFlBQUksS0FBSyxvQkFBb0IsU0FBVSxNQUFLLElBQUksa0JBQWtCO0FBQUEsTUFDcEU7QUFBQSxNQUNBO0FBQUEsSUFDRjtBQUNBLFNBQUssaUJBQWlCLFlBQVksTUFBTSxLQUFLLElBQUksVUFBVSxHQUFHLFlBQVk7QUFFMUUsVUFBTSxjQUFjLFFBQVEsY0FBYztBQUMxQyxRQUFJLFFBQStDO0FBQ25ELFFBQUksT0FBTyxTQUFTLFdBQVcsS0FBSyxjQUFjLEdBQUc7QUFDbkQsWUFBTSxZQUFZLEtBQUssSUFBSSxLQUFNLFdBQVc7QUFDNUMsY0FBUSxZQUFZLE1BQU0sS0FBSyxJQUFJLFVBQVUsR0FBRyxTQUFTO0FBQUEsSUFDM0Q7QUFFQSxXQUFPLE1BQU07QUFDWCxpQkFBVztBQUNYLFlBQU0sTUFBTTtBQUNaLFVBQUksVUFBVSxLQUFNLGVBQWMsS0FBSztBQUFBLElBQ3pDO0FBQUEsRUFDRjs7O0FDdk1BLFdBQVMsUUFBUSxHQUFtQjtBQUNsQyxXQUFPLE9BQU8sU0FBUyxDQUFDLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEdBQUcsQ0FBQyxDQUFDLElBQUk7QUFBQSxFQUM1RDtBQUVBLGlCQUFlLGNBQWMsS0FBc0M7QUFDakUsVUFBTSxNQUFNLE1BQU0sVUFBMEIsS0FBSyxJQUFJO0FBQ3JELFdBQU8sT0FBTyxRQUFRLFlBQVksTUFBTTtBQUFBLEVBQzFDO0FBRUEsV0FBUyxlQUFlLEtBQWEsT0FBc0I7QUFDekQsU0FBSyxVQUFVLEtBQUssS0FBSztBQUFBLEVBQzNCO0FBR08sV0FBUyxZQUFZLFVBQXdCLENBQUMsR0FBaUI7QUFDcEUsUUFBSSxZQUFZLFFBQVEsUUFBUSxhQUFhLEdBQUc7QUFDaEQsUUFBSSxZQUFZLFFBQVEsUUFBUSxhQUFhLEdBQUc7QUFDaEQsUUFBSSxRQUFRLFFBQVEsUUFBUSxTQUFTLEtBQUs7QUFDMUMsVUFBTSxpQkFBaUIsUUFBUTtBQUMvQixVQUFNLHFCQUFxQixLQUFLLElBQUksR0FBRyxRQUFRLHNCQUFzQixFQUFFO0FBQ3ZFLFVBQU0sTUFBTSxRQUFRLFFBQVEsTUFBTSxZQUFZLElBQUk7QUFFbEQsUUFBSSxNQUEyQjtBQUMvQixRQUFJLGFBQThCO0FBQ2xDLFFBQUksVUFBMkI7QUFDL0IsUUFBSSxVQUEyQjtBQUMvQixRQUFJLFdBQVc7QUFDZixRQUFJLG9CQUFvQjtBQUV4QixVQUFNLFdBQVcsb0JBQUksSUFBeUI7QUFDOUMsVUFBTSxVQUFVLG9CQUFJLElBQXlCO0FBQzdDLFVBQU0sZUFBZSxvQkFBSSxJQUEyQjtBQUNwRCxVQUFNLGlCQUFpQixvQkFBSSxJQUFZO0FBQ3ZDLFVBQU0saUJBQWlCLG9CQUFJLElBQXlDO0FBQ3BFLFVBQU0sWUFBWSxvQkFBSSxJQUFvQjtBQUUxQyxRQUFJLGFBSU87QUFDWCxRQUFJLGFBQXlEO0FBQzdELFFBQUksZ0JBQStCO0FBQ25DLFFBQUksZ0JBQWdCO0FBRXBCLFFBQUksZ0JBQWdCO0FBQ2xCLFdBQUssY0FBYyxjQUFjLEVBQUUsS0FBSyxDQUFDLFVBQVU7QUFDakQsWUFBSSxDQUFDLFlBQVksQ0FBQyxxQkFBcUIsVUFBVSxNQUFNO0FBQ3JELGtCQUFRO0FBQ1Isb0JBQVU7QUFBQSxRQUNaO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUVBLGFBQVMsWUFBa0I7QUFDekIsVUFBSSxXQUFZLFlBQVcsS0FBSyxRQUFRLFFBQVEsSUFBSTtBQUNwRCxVQUFJLFFBQVMsU0FBUSxLQUFLLFFBQVE7QUFDbEMsVUFBSSxRQUFTLFNBQVEsS0FBSyxRQUFRO0FBQUEsSUFDcEM7QUFFQSxhQUFTLGdCQUFxQztBQUM1QyxVQUFJLFNBQVUsUUFBTztBQUNyQixVQUFJLElBQUssUUFBTztBQUNoQixZQUFNLE9BQ0osUUFBUSxrQkFDUCxNQUFNO0FBQ0wsY0FBTSxXQUNKLFdBQVcsZ0JBQ1YsV0FDRTtBQUNMLFlBQUksQ0FBQyxTQUFVLE9BQU0sSUFBSSxNQUFNLDBCQUEwQjtBQUN6RCxlQUFPLElBQUksU0FBUztBQUFBLE1BQ3RCO0FBQ0YsVUFBSTtBQUNGLGNBQU0sS0FBSztBQUNYLHFCQUFhLElBQUksV0FBVztBQUM1QixrQkFBVSxJQUFJLFdBQVc7QUFDekIsa0JBQVUsSUFBSSxXQUFXO0FBQ3pCLGdCQUFRLFFBQVEsVUFBVTtBQUMxQixnQkFBUSxRQUFRLFVBQVU7QUFDMUIsbUJBQVcsUUFBUSxJQUFJLFdBQVc7QUFDbEMsa0JBQVU7QUFDVixlQUFPO0FBQUEsTUFDVCxRQUFRO0FBQ04sY0FBTTtBQUNOLGVBQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUVBLG1CQUFlLFdBQVcsS0FBZ0Q7QUFDeEUsVUFBSTtBQUVGLGNBQU0sTUFBTSxNQUFNLE1BQU0sT0FBTyxHQUFHLENBQUM7QUFDbkMsWUFBSSxDQUFDLElBQUksR0FBSSxRQUFPO0FBQ3BCLGVBQU8sTUFBTSxJQUFJLFlBQVk7QUFBQSxNQUMvQixRQUFRO0FBQ04sZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBRUEsbUJBQWUsY0FBYyxVQUErQztBQUMxRSxVQUFJLFNBQVUsUUFBTztBQUNyQixZQUFNLFNBQVMsUUFBUSxJQUFJLFFBQVE7QUFDbkMsVUFBSSxPQUFRLFFBQU87QUFDbkIsWUFBTSxXQUFXLGVBQWUsSUFBSSxRQUFRO0FBQzVDLFVBQUksU0FBVSxRQUFPO0FBRXJCLFlBQU0sUUFBUSxZQUFZO0FBQ3hCLFlBQUk7QUFDRixnQkFBTSxjQUFjLGFBQWEsSUFBSSxRQUFRO0FBQzdDLGNBQUksYUFBYTtBQUNmLGtCQUFNO0FBQ04sZ0JBQUksU0FBVSxRQUFPO0FBQ3JCLGtCQUFNLFlBQVksUUFBUSxJQUFJLFFBQVE7QUFDdEMsZ0JBQUksVUFBVyxRQUFPO0FBQUEsVUFDeEI7QUFDQSxnQkFBTSxXQUFXLGNBQWM7QUFDL0IsY0FBSSxDQUFDLFNBQVUsUUFBTztBQUN0QixjQUFJLFFBQVEsU0FBUyxJQUFJLFFBQVE7QUFDakMsY0FBSSxDQUFDLE9BQU87QUFDVixnQkFBSSxlQUFlLElBQUksUUFBUSxFQUFHLFFBQU87QUFDekMsa0JBQU0sVUFBVSxNQUFNLFdBQVcsUUFBUTtBQUN6QyxnQkFBSSxDQUFDLFdBQVcsU0FBVSxRQUFPO0FBQ2pDLG9CQUFRO0FBQUEsVUFDVjtBQUVBLGdCQUFNLE1BQU0sTUFBTSxTQUFTLGdCQUFnQixNQUFNLE1BQU0sQ0FBQyxDQUFDO0FBQ3pELGNBQUksU0FBVSxRQUFPO0FBQ3JCLG1CQUFTLE9BQU8sUUFBUTtBQUN4QixrQkFBUSxJQUFJLFVBQVUsR0FBRztBQUN6QixpQkFBTztBQUFBLFFBQ1QsUUFBUTtBQUNOLG1CQUFTLE9BQU8sUUFBUTtBQUN4QixpQkFBTztBQUFBLFFBQ1QsVUFBRTtBQUNBLHlCQUFlLE9BQU8sUUFBUTtBQUFBLFFBQ2hDO0FBQUEsTUFDRixHQUFHO0FBQ0gscUJBQWUsSUFBSSxVQUFVLElBQUk7QUFDakMsYUFBTztBQUFBLElBQ1Q7QUFFQSxhQUFTLFFBQVEsU0FBUyxHQUFTO0FBQ2pDO0FBQ0EsbUJBQWE7QUFDYixzQkFBZ0I7QUFDaEIsVUFBSSxDQUFDLFdBQVk7QUFDakIsWUFBTSxTQUFTO0FBQ2YsbUJBQWE7QUFDYixVQUFJO0FBQ0YsWUFBSSxTQUFTLEtBQUssT0FBTyxPQUFPLEtBQUssS0FBSyx5QkFBeUI7QUFDakUsZ0JBQU0sSUFBSSxJQUFJO0FBQ2QsaUJBQU8sS0FBSyxLQUFLLHdCQUF3QixDQUFDO0FBQzFDLGlCQUFPLEtBQUssS0FBSyxpQkFBaUIsT0FBTyxLQUFLLEtBQUssT0FBTyxDQUFDO0FBQzNELGlCQUFPLEtBQUssS0FBSyx3QkFBd0IsR0FBRyxJQUFJLFNBQVMsR0FBSTtBQUM3RCxpQkFBTyxPQUFPLEtBQUssSUFBSSxTQUFTLEdBQUk7QUFBQSxRQUN0QyxPQUFPO0FBQ0wsaUJBQU8sT0FBTyxLQUFLO0FBQUEsUUFDckI7QUFBQSxNQUNGLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUVBLGFBQVMsWUFBWSxLQUFhLE1BQXNCLEtBQW1CO0FBQ3pFLHNCQUFnQjtBQUNoQixXQUFLLGNBQWMsR0FBRyxFQUFFLEtBQUssQ0FBQyxXQUFXO0FBQ3ZDLFlBQUksUUFBUSxpQkFBaUIsa0JBQWtCLEtBQUs7QUFDbEQsMEJBQWdCO0FBQUEsUUFDbEI7QUFDQSxZQUFJLFlBQVksUUFBUSxpQkFBaUIsQ0FBQyxVQUFVLENBQUMsT0FBTyxDQUFDLFNBQVM7QUFDcEU7QUFBQSxRQUNGO0FBQ0EsWUFBSSxJQUFJLFVBQVUsYUFBYTtBQUM3Qix1QkFBYSxFQUFDLEtBQUssS0FBSTtBQUN2QjtBQUFBLFFBQ0Y7QUFDQSxjQUFNLFNBQVMsSUFBSSxtQkFBbUI7QUFDdEMsY0FBTSxPQUFPLElBQUksV0FBVztBQUM1QixjQUFNLFlBQVksUUFBUSxLQUFLLFVBQVUsQ0FBQztBQUMxQyxlQUFPLFNBQVM7QUFDaEIsZUFBTyxPQUFPLEtBQUssUUFBUTtBQUMzQixlQUFPLFFBQVEsSUFBSTtBQUNuQixhQUFLLFFBQVEsT0FBTztBQUNwQixjQUFNLFNBQVMsS0FBSyxJQUFJLEdBQUcsS0FBSyxVQUFVLENBQUM7QUFDM0MsWUFBSSxTQUFTLEtBQUssS0FBSyxLQUFLLHlCQUF5QjtBQUNuRCxnQkFBTSxJQUFJLElBQUk7QUFDZCxlQUFLLEtBQUssaUJBQWlCLEdBQUcsQ0FBQztBQUMvQixlQUFLLEtBQUssd0JBQXdCLFdBQVcsSUFBSSxTQUFTLEdBQUk7QUFBQSxRQUNoRSxPQUFPO0FBQ0wsZUFBSyxLQUFLLFFBQVE7QUFBQSxRQUNwQjtBQUNBLGVBQU8sVUFBVSxNQUFNO0FBQ3JCLGNBQUksWUFBWSxXQUFXLFFBQVE7QUFDakMseUJBQWE7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUNBLGVBQU8sTUFBTTtBQUNiLHFCQUFhLEVBQUMsS0FBSyxRQUFRLEtBQUk7QUFBQSxNQUNqQyxDQUFDO0FBQUEsSUFDSDtBQUVBLGFBQVMsUUFBUSxVQUFrQixPQUF1QixDQUFDLEdBQVM7QUFDbEUsVUFBSSxTQUFVO0FBQ2QsVUFBSSxZQUFZLFFBQVEsWUFBWSxrQkFBa0IsU0FBVTtBQUNoRSxjQUFRLEtBQUssVUFBVSxDQUFDO0FBQ3hCLFlBQU0sTUFBTSxFQUFFO0FBQ2QsWUFBTSxXQUFXLGNBQWM7QUFDL0IsVUFBSSxDQUFDLFlBQVksU0FBUyxVQUFVLGFBQWE7QUFDL0MscUJBQWEsRUFBQyxLQUFLLFVBQVUsS0FBSTtBQUNqQztBQUFBLE1BQ0Y7QUFDQSxrQkFBWSxVQUFVLE1BQU0sR0FBRztBQUFBLElBQ2pDO0FBRUEsbUJBQWUsU0FBd0I7QUFDckMsVUFBSSxTQUFVO0FBQ2QsWUFBTSxXQUFXLGNBQWM7QUFDL0IsVUFBSSxDQUFDLFNBQVU7QUFDZixVQUFJLFNBQVMsVUFBVSxhQUFhO0FBQ2xDLFlBQUk7QUFDRixnQkFBTSxTQUFTLE9BQU87QUFBQSxRQUN4QixRQUFRO0FBQ047QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUNBLFVBQUksU0FBUyxVQUFVLFdBQVc7QUFDaEMsY0FBTSxNQUFNO0FBQ1osWUFBSSxjQUFjLENBQUMsVUFBVTtBQUMzQixnQkFBTSxFQUFDLEtBQUssS0FBSSxJQUFJO0FBQ3BCLHVCQUFhO0FBQ2Isc0JBQVksS0FBSyxNQUFNLGFBQWE7QUFBQSxRQUN0QztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBRUEsVUFBTSxRQUFRLElBQUksZ0JBQWdCO0FBQ2xDLFVBQU0sTUFBTyxXQUFpQztBQUM5QyxRQUFJLEtBQUssa0JBQWtCO0FBQ3pCLFlBQU0sWUFBWSxNQUFNO0FBQ3RCLGFBQUssT0FBTztBQUFBLE1BQ2Q7QUFDQSxVQUFJLGlCQUFpQixlQUFlLFdBQVcsRUFBQyxRQUFRLE1BQU0sT0FBTSxDQUFDO0FBQ3JFLFVBQUksaUJBQWlCLFdBQVcsV0FBVyxFQUFDLFFBQVEsTUFBTSxPQUFNLENBQUM7QUFBQSxJQUNuRTtBQUVBLFdBQU87QUFBQSxNQUNMLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBO0FBQUEsTUFDQSxNQUFNLEtBQUssUUFBUTtBQUNqQixZQUFJLFNBQVUsUUFBTyxFQUFDLFFBQVEsQ0FBQyxHQUFHLFFBQVEsT0FBTyxLQUFLLE1BQU0sRUFBQztBQUM3RCxjQUFNLFNBQW1CLENBQUM7QUFDMUIsY0FBTSxTQUFtQixDQUFDO0FBQzFCLGNBQU0sUUFBUTtBQUFBLFVBQ1osT0FBTyxRQUFRLE1BQU0sRUFBRSxJQUFJLENBQUMsQ0FBQyxLQUFLLEdBQUcsTUFBTTtBQUN6QywyQkFBZSxJQUFJLEdBQUc7QUFDdEIsa0JBQU0sUUFBUSxZQUFZO0FBQ3hCLG9CQUFNLFFBQVEsTUFBTSxXQUFXLEdBQUc7QUFDbEMsa0JBQUksQ0FBQyxTQUFTLFVBQVU7QUFDdEIsdUJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxjQUNGO0FBQ0Esa0JBQUksS0FBSztBQUNQLG9CQUFJO0FBQ0Ysd0JBQU0sTUFBTSxNQUFNLElBQUksZ0JBQWdCLE1BQU0sTUFBTSxDQUFDLENBQUM7QUFDcEQsc0JBQUksVUFBVTtBQUNaLDJCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsa0JBQ0Y7QUFDQSwwQkFBUSxJQUFJLEtBQUssR0FBRztBQUNwQix5QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGdCQUNGLFFBQVE7QUFDTix5QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGdCQUNGO0FBQUEsY0FDRjtBQUNBLHVCQUFTLElBQUksS0FBSyxLQUFLO0FBQ3ZCLHFCQUFPLEtBQUssR0FBRztBQUFBLFlBQ2pCLEdBQUc7QUFDSCxrQkFBTSxVQUFVLEtBQUssUUFBUSxNQUFNO0FBQ2pDLGtCQUFJLGFBQWEsSUFBSSxHQUFHLE1BQU0sU0FBUztBQUNyQyw2QkFBYSxPQUFPLEdBQUc7QUFBQSxjQUN6QjtBQUFBLFlBQ0YsQ0FBQztBQUNELHlCQUFhLElBQUksS0FBSyxPQUFPO0FBQzdCLG1CQUFPO0FBQUEsVUFDVCxDQUFDO0FBQUEsUUFDSDtBQUNBLGVBQU8sRUFBQyxRQUFRLE9BQU07QUFBQSxNQUN4QjtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQSxRQUFRLFVBQVUsT0FBTyxDQUFDLEdBQUc7QUFDM0IsWUFBSSxZQUFZLE1BQU87QUFDdkIsY0FBTSxXQUFXLGNBQWM7QUFDL0IsWUFBSSxDQUFDLFlBQVksU0FBUyxVQUFVLGVBQWUsQ0FBQyxRQUFTO0FBQzdELGNBQU0sU0FBUyxLQUFLLFlBQVk7QUFDaEMsY0FBTSxJQUFJLElBQUk7QUFDZCxjQUFNLE9BQU8sVUFBVSxJQUFJLFFBQVE7QUFDbkMsWUFBSSxTQUFTLEtBQUssU0FBUyxVQUFhLElBQUksT0FBTyxPQUFRO0FBQzNELGtCQUFVLElBQUksVUFBVSxDQUFDO0FBRXpCLGFBQUssY0FBYyxRQUFRLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDNUMsY0FBSSxZQUFZLFNBQVMsQ0FBQyxVQUFVLENBQUMsT0FBTyxDQUFDLFFBQVM7QUFDdEQsZ0JBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxnQkFBTSxPQUFPLElBQUksV0FBVztBQUM1QixpQkFBTyxTQUFTO0FBQ2hCLGdCQUFNLFdBQVcsS0FBSyxRQUFRO0FBQzlCLGdCQUFNLFNBQVMsS0FBSyxVQUFVO0FBQzlCLGNBQUksT0FBTyxjQUFjO0FBQ3ZCLG1CQUFPLGFBQWEsUUFDbEIsU0FBUyxJQUNMLEtBQUssSUFBSSxNQUFNLFlBQVksS0FBSyxPQUFPLElBQUksSUFBSSxLQUFLLE1BQU0sSUFDMUQ7QUFBQSxVQUNSO0FBQ0EsZUFBSyxLQUFLLFFBQVEsUUFBUSxLQUFLLFVBQVUsQ0FBQztBQUMxQyxpQkFBTyxRQUFRLElBQUk7QUFDbkIsZUFBSyxRQUFRLE9BQU87QUFDcEIsaUJBQU8sTUFBTTtBQUFBLFFBQ2YsQ0FBQztBQUFBLE1BQ0g7QUFBQSxNQUNBLFNBQVMsTUFBTTtBQUNiLDRCQUFvQjtBQUNwQixnQkFBUSxRQUFRLElBQUk7QUFDcEIsa0JBQVU7QUFDVixZQUFJLGVBQWdCLGdCQUFlLGdCQUFnQixLQUFLO0FBQUEsTUFDMUQ7QUFBQSxNQUNBLGFBQWE7QUFDWCw0QkFBb0I7QUFDcEIsZ0JBQVEsQ0FBQztBQUNULGtCQUFVO0FBQ1YsWUFBSSxlQUFnQixnQkFBZSxnQkFBZ0IsS0FBSztBQUN4RCxlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsU0FBUyxNQUFNO0FBQUEsTUFDZixhQUFhLFFBQVE7QUFDbkIsb0JBQVksUUFBUSxNQUFNO0FBQzFCLGtCQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsYUFBYSxRQUFRO0FBQ25CLG9CQUFZLFFBQVEsTUFBTTtBQUMxQixrQkFBVTtBQUFBLE1BQ1o7QUFBQSxNQUNBLFVBQVU7QUFDUixtQkFBVztBQUNYLGdCQUFRO0FBQ1IsY0FBTSxNQUFNO0FBQ1osY0FBTSxVQUFVO0FBQ2hCLGNBQU07QUFDTixxQkFBYTtBQUNiLGtCQUFVO0FBQ1Ysa0JBQVU7QUFDVixhQUFLLFNBQVMsUUFBUSxFQUFFLE1BQU0sTUFBTTtBQUFBLFFBQUMsQ0FBQztBQUFBLE1BQ3hDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBQ3hiQSxNQUFNLG1CQUFOLE1BQXVCO0FBQUEsSUFDYjtBQUFBLElBQ0EsU0FBUztBQUFBLElBQ1QsYUFBYTtBQUFBLElBRXJCLGNBQWM7QUFDWixXQUFLLE1BQU0sWUFBWTtBQUFBLFFBQ3JCLFdBQVc7QUFBQSxRQUNYLFdBQVc7QUFBQSxRQUNYLGdCQUFnQjtBQUFBLFFBQ2hCLG9CQUFvQjtBQUFBLE1BQ3RCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFQSxNQUFhLFVBQXlCO0FBQ3BDLFVBQUksS0FBSyxPQUFRO0FBQ2pCLFdBQUssU0FBUztBQUNkLFVBQUk7QUFDRixjQUFNLEtBQUssSUFBSSxLQUFLO0FBQUEsVUFDbEIsS0FBSztBQUFBLFVBQ0wsT0FBTztBQUFBLFVBQ1AsUUFBUTtBQUFBLFVBQ1IsTUFBTTtBQUFBLFVBQ04sVUFBVTtBQUFBLFVBQ1YsT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsTUFBTTtBQUFBLFFBQ1IsQ0FBQztBQUFBLE1BQ0gsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQUEsSUFFTyxvQkFBMEI7QUFDL0IsV0FBSyxJQUFJLE9BQU87QUFDaEIsVUFBSSxDQUFDLEtBQUssWUFBWTtBQUNwQixhQUFLLGFBQWE7QUFDbEIsYUFBSyxJQUFJLFFBQVEsT0FBTyxFQUFFLE1BQU0sTUFBTSxRQUFRLE1BQU0sUUFBUSxJQUFJLENBQUM7QUFBQSxNQUNuRTtBQUFBLElBQ0Y7QUFBQSxJQUVPLFFBQVEsTUFBZSxPQUFPLEdBQVc7QUFDOUMsV0FBSyxJQUFJLE9BQU87QUFDaEIsV0FBSyxJQUFJLFFBQVEsTUFBTSxFQUFFLE1BQU0sUUFBUSxLQUFLLENBQUM7QUFBQSxJQUMvQztBQUFBLElBRU8sYUFBc0I7QUFDM0IsV0FBSyxJQUFJLE9BQU87QUFDaEIsYUFBTyxLQUFLLElBQUksV0FBVztBQUFBLElBQzdCO0FBQUEsSUFFTyxVQUFtQjtBQUN4QixhQUFPLEtBQUssSUFBSSxRQUFRO0FBQUEsSUFDMUI7QUFBQSxFQUNGO0FBRU8sTUFBTSxRQUFRLElBQUksaUJBQWlCOzs7QUMxRG5DLE1BQU0sa0JBVVQ7QUFBQSxJQUNGLFNBQVM7QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFNBQVM7QUFBQSxNQUNULFFBQVE7QUFBQSxNQUNSLFNBQVM7QUFBQSxNQUNULFlBQVk7QUFBQSxJQUNkO0FBQUEsSUFDQSxRQUFRO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxTQUFTO0FBQUEsTUFDVCxRQUFRO0FBQUEsTUFDUixTQUFTO0FBQUEsTUFDVCxZQUFZO0FBQUEsSUFDZDtBQUFBLElBQ0EsU0FBUztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsU0FBUztBQUFBLE1BQ1QsUUFBUTtBQUFBLE1BQ1IsU0FBUztBQUFBLE1BQ1QsWUFBWTtBQUFBLElBQ2Q7QUFBQSxJQUNBLGNBQWM7QUFBQSxNQUNaLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFNBQVM7QUFBQSxNQUNULFFBQVE7QUFBQSxNQUNSLFNBQVM7QUFBQSxNQUNULFlBQVk7QUFBQSxJQUNkO0FBQUEsRUFDRjtBQUVPLE1BQU0saUJBQWlDO0FBQUEsSUFDNUM7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLG9CQUFvQjtBQUFBLE1BQ3BCLGVBQWU7QUFBQSxNQUNmLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1Ysb0JBQW9CO0FBQUEsTUFDcEIsZUFBZTtBQUFBLE1BQ2YsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixvQkFBb0I7QUFBQSxNQUNwQixlQUFlO0FBQUEsTUFDZixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLG9CQUFvQjtBQUFBLE1BQ3BCLGVBQWU7QUFBQSxNQUNmLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1Ysb0JBQW9CO0FBQUEsTUFDcEIsZUFBZTtBQUFBLE1BQ2YsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixvQkFBb0I7QUFBQSxNQUNwQixlQUFlO0FBQUEsTUFDZixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLG9CQUFvQjtBQUFBLE1BQ3BCLGVBQWU7QUFBQSxNQUNmLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1Ysb0JBQW9CO0FBQUEsTUFDcEIsZUFBZTtBQUFBLE1BQ2YsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixvQkFBb0I7QUFBQSxNQUNwQixlQUFlO0FBQUEsTUFDZixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLG9CQUFvQjtBQUFBLE1BQ3BCLGVBQWU7QUFBQSxNQUNmLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1Ysb0JBQW9CO0FBQUEsTUFDcEIsZUFBZTtBQUFBLE1BQ2YsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixvQkFBb0I7QUFBQSxNQUNwQixlQUFlO0FBQUEsTUFDZixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLG9CQUFvQjtBQUFBLE1BQ3BCLGVBQWU7QUFBQSxNQUNmLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1Ysb0JBQW9CO0FBQUEsTUFDcEIsZUFBZTtBQUFBLE1BQ2YsVUFBVTtBQUFBLElBQ1o7QUFBQSxFQUNGO0FBRU8sTUFBTSxlQUE2QjtBQUFBLElBQ3hDO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixZQUFZO0FBQUEsTUFDWixRQUFRO0FBQUEsTUFDUixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsTUFDVixZQUFZO0FBQUEsTUFDWixXQUFXO0FBQUEsTUFDWCxpQkFBaUI7QUFBQSxNQUNqQixtQkFBbUI7QUFBQSxNQUNuQixjQUFjO0FBQUEsTUFDZCxtQkFBbUI7QUFBQSxNQUNuQixpQkFBaUI7QUFBQSxNQUNqQixlQUFlO0FBQUEsTUFDZixZQUFZO0FBQUEsTUFDWixtQkFBbUI7QUFBQSxNQUNuQixpQkFBaUI7QUFBQSxNQUNqQixpQkFBaUI7QUFBQSxNQUNqQixpQkFBaUI7QUFBQSxNQUNqQixvQkFBb0I7QUFBQSxNQUNwQix3QkFBd0I7QUFBQSxNQUN4QixhQUFhO0FBQUEsTUFDYixtQkFBbUI7QUFBQSxNQUNuQixnQkFBZ0I7QUFBQSxNQUNoQixxQkFBcUI7QUFBQSxNQUNyQixjQUNFO0FBQUEsTUFDRixrQkFDRTtBQUFBLE1BQ0Ysa0JBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osV0FBVztBQUFBLE1BQ1gsaUJBQWlCO0FBQUEsTUFDakIsbUJBQW1CO0FBQUEsTUFDbkIsbUJBQW1CO0FBQUEsTUFDbkIsY0FBYztBQUFBLE1BQ2QsbUJBQW1CO0FBQUEsTUFDbkIsaUJBQWlCO0FBQUEsTUFDakIsZUFBZTtBQUFBLE1BQ2YsWUFBWTtBQUFBLE1BQ1osbUJBQW1CO0FBQUEsTUFDbkIsaUJBQWlCO0FBQUEsTUFDakIsaUJBQWlCO0FBQUEsTUFDakIsaUJBQWlCO0FBQUEsTUFDakIsb0JBQW9CO0FBQUEsTUFDcEIsd0JBQXdCO0FBQUEsTUFDeEIsYUFBYTtBQUFBLE1BQ2IsbUJBQW1CO0FBQUEsTUFDbkIsZ0JBQWdCO0FBQUEsTUFDaEIscUJBQXFCO0FBQUEsTUFDckIsY0FDRTtBQUFBLE1BQ0Ysa0JBQ0U7QUFBQSxNQUNGLGtCQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxNQUNaLFFBQVE7QUFBQSxNQUNSLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxNQUNaLFdBQVc7QUFBQSxNQUNYLGlCQUFpQjtBQUFBLE1BQ2pCLG1CQUFtQjtBQUFBLE1BQ25CLGNBQWM7QUFBQSxNQUNkLG1CQUFtQjtBQUFBLE1BQ25CLGlCQUFpQjtBQUFBLE1BQ2pCLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxNQUNaLG1CQUFtQjtBQUFBLE1BQ25CLGlCQUFpQjtBQUFBLE1BQ2pCLGlCQUFpQjtBQUFBLE1BQ2pCLGlCQUFpQjtBQUFBLE1BQ2pCLG9CQUFvQjtBQUFBLE1BQ3BCLHdCQUF3QjtBQUFBLE1BQ3hCLGFBQWE7QUFBQSxNQUNiLG1CQUFtQjtBQUFBLE1BQ25CLGdCQUFnQjtBQUFBLE1BQ2hCLHFCQUFxQjtBQUFBLE1BQ3JCLGNBQ0U7QUFBQSxNQUNGLGtCQUNFO0FBQUEsTUFDRixrQkFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixZQUFZO0FBQUEsTUFDWixRQUFRO0FBQUEsTUFDUixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsTUFDVixZQUFZO0FBQUEsTUFDWixXQUFXO0FBQUEsTUFDWCxpQkFBaUI7QUFBQSxNQUNqQixtQkFBbUI7QUFBQSxNQUNuQixjQUFjO0FBQUEsTUFDZCxtQkFBbUI7QUFBQSxNQUNuQixpQkFBaUI7QUFBQSxNQUNqQixlQUFlO0FBQUEsTUFDZixZQUFZO0FBQUEsTUFDWixtQkFBbUI7QUFBQSxNQUNuQixpQkFBaUI7QUFBQSxNQUNqQixpQkFBaUI7QUFBQSxNQUNqQixpQkFBaUI7QUFBQSxNQUNqQixvQkFBb0I7QUFBQSxNQUNwQix3QkFBd0I7QUFBQSxNQUN4QixhQUFhO0FBQUEsTUFDYixtQkFBbUI7QUFBQSxNQUNuQixnQkFBZ0I7QUFBQSxNQUNoQixxQkFBcUI7QUFBQSxNQUNyQixjQUNFO0FBQUEsTUFDRixrQkFDRTtBQUFBLE1BQ0Ysa0JBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osV0FBVztBQUFBLE1BQ1gsaUJBQWlCO0FBQUEsTUFDakIsbUJBQW1CO0FBQUEsTUFDbkIscUJBQXFCO0FBQUEsTUFDckIsY0FBYztBQUFBLE1BQ2QsbUJBQW1CO0FBQUEsTUFDbkIsaUJBQWlCO0FBQUEsTUFDakIsZUFBZTtBQUFBLE1BQ2YsWUFBWTtBQUFBLE1BQ1osbUJBQW1CO0FBQUEsTUFDbkIsaUJBQWlCO0FBQUEsTUFDakIsaUJBQWlCO0FBQUEsTUFDakIsaUJBQWlCO0FBQUEsTUFDakIsb0JBQW9CO0FBQUEsTUFDcEIsd0JBQXdCO0FBQUEsTUFDeEIsYUFBYTtBQUFBLE1BQ2IsbUJBQW1CO0FBQUEsTUFDbkIsZ0JBQWdCO0FBQUEsTUFDaEIscUJBQXFCO0FBQUEsTUFDckIsY0FDRTtBQUFBLE1BQ0Ysa0JBQ0U7QUFBQSxNQUNGLGtCQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxNQUNaLFFBQVE7QUFBQSxNQUNSLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxNQUNaLFdBQVc7QUFBQSxNQUNYLGlCQUFpQjtBQUFBLE1BQ2pCLG1CQUFtQjtBQUFBLE1BQ25CLG1CQUFtQjtBQUFBLE1BQ25CLGNBQWM7QUFBQSxNQUNkLG1CQUFtQjtBQUFBLE1BQ25CLGlCQUFpQjtBQUFBLE1BQ2pCLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxNQUNaLG1CQUFtQjtBQUFBLE1BQ25CLGlCQUFpQjtBQUFBLE1BQ2pCLGlCQUFpQjtBQUFBLE1BQ2pCLGlCQUFpQjtBQUFBLE1BQ2pCLG9CQUFvQjtBQUFBLE1BQ3BCLHdCQUF3QjtBQUFBLE1BQ3hCLGFBQWE7QUFBQSxNQUNiLG1CQUFtQjtBQUFBLE1BQ25CLGdCQUFnQjtBQUFBLE1BQ2hCLHFCQUFxQjtBQUFBLE1BQ3JCLGNBQ0U7QUFBQSxNQUNGLGtCQUNFO0FBQUEsTUFDRixrQkFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixZQUFZO0FBQUEsTUFDWixRQUFRO0FBQUEsTUFDUixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsTUFDVixZQUFZO0FBQUEsTUFDWixXQUFXO0FBQUEsTUFDWCxpQkFBaUI7QUFBQSxNQUNqQixtQkFBbUI7QUFBQSxNQUNuQixjQUFjO0FBQUEsTUFDZCxtQkFBbUI7QUFBQSxNQUNuQixpQkFBaUI7QUFBQSxNQUNqQixlQUFlO0FBQUEsTUFDZixZQUFZO0FBQUEsTUFDWixtQkFBbUI7QUFBQSxNQUNuQixpQkFBaUI7QUFBQSxNQUNqQixpQkFBaUI7QUFBQSxNQUNqQixpQkFBaUI7QUFBQSxNQUNqQixvQkFBb0I7QUFBQSxNQUNwQix3QkFBd0I7QUFBQSxNQUN4QixhQUFhO0FBQUEsTUFDYixtQkFBbUI7QUFBQSxNQUNuQixnQkFBZ0I7QUFBQSxNQUNoQixxQkFBcUI7QUFBQSxNQUNyQixjQUNFO0FBQUEsTUFDRixrQkFDRTtBQUFBLE1BQ0Ysa0JBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osV0FBVztBQUFBLE1BQ1gsaUJBQWlCO0FBQUEsTUFDakIsbUJBQW1CO0FBQUEsTUFDbkIsY0FBYztBQUFBLE1BQ2QsbUJBQW1CO0FBQUEsTUFDbkIsaUJBQWlCO0FBQUEsTUFDakIsZUFBZTtBQUFBLE1BQ2YsWUFBWTtBQUFBLE1BQ1osbUJBQW1CO0FBQUEsTUFDbkIsaUJBQWlCO0FBQUEsTUFDakIsaUJBQWlCO0FBQUEsTUFDakIsaUJBQWlCO0FBQUEsTUFDakIsb0JBQW9CO0FBQUEsTUFDcEIsd0JBQXdCO0FBQUEsTUFDeEIsYUFBYTtBQUFBLE1BQ2IsbUJBQW1CO0FBQUEsTUFDbkIsZ0JBQWdCO0FBQUEsTUFDaEIscUJBQXFCO0FBQUEsTUFDckIsY0FDRTtBQUFBLE1BQ0Ysa0JBQ0U7QUFBQSxNQUNGLGtCQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxNQUNaLFFBQVE7QUFBQSxNQUNSLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxNQUNaLFdBQVc7QUFBQSxNQUNYLGlCQUFpQjtBQUFBLE1BQ2pCLG1CQUFtQjtBQUFBLE1BQ25CLGNBQWM7QUFBQSxNQUNkLG1CQUFtQjtBQUFBLE1BQ25CLGlCQUFpQjtBQUFBLE1BQ2pCLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxNQUNaLG1CQUFtQjtBQUFBLE1BQ25CLGlCQUFpQjtBQUFBLE1BQ2pCLGlCQUFpQjtBQUFBLE1BQ2pCLGlCQUFpQjtBQUFBLE1BQ2pCLG9CQUFvQjtBQUFBLE1BQ3BCLHdCQUF3QjtBQUFBLE1BQ3hCLGFBQWE7QUFBQSxNQUNiLG1CQUFtQjtBQUFBLE1BQ25CLGdCQUFnQjtBQUFBLE1BQ2hCLHFCQUFxQjtBQUFBLE1BQ3JCLGFBQWE7QUFBQSxNQUNiLGNBQ0U7QUFBQSxNQUNGLGtCQUNFO0FBQUEsTUFDRixrQkFDRTtBQUFBLElBQ0o7QUFBQSxFQUNGO0FBRU8sTUFBTSxXQUF5QjtBQUFBLElBQ3BDO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixhQUFhO0FBQUEsTUFDYixhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxJQUNmO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sYUFBYTtBQUFBLE1BQ2IsYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixhQUFhO0FBQUEsTUFDYixhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxJQUNaO0FBQUEsRUFDRjtBQUVPLE1BQU0saUJBQWtDO0FBQUEsSUFDN0M7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLEtBQUs7QUFBQSxNQUNMLGdCQUFnQixDQUFDLFdBQVcsYUFBYTtBQUFBLE1BQ3pDLGFBQWE7QUFBQSxJQUNmO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sS0FBSztBQUFBLE1BQ0wsZ0JBQWdCLENBQUMsa0JBQWtCLGFBQWE7QUFBQSxNQUNoRCxhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLEtBQUs7QUFBQSxNQUNMLGdCQUFnQixDQUFDLGtCQUFrQixrQkFBa0I7QUFBQSxNQUNyRCxhQUFhO0FBQUEsSUFDZjtBQUFBLEVBQ0Y7QUFFTyxNQUFNLGlCQUFnRDtBQUFBLElBQzNELFFBQVE7QUFBQSxNQUNOLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLEtBQUs7QUFBQSxNQUNMLGdCQUFnQixDQUFDLG1CQUFtQixlQUFlO0FBQUEsTUFDbkQsYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBLFNBQVM7QUFBQSxNQUNQLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLEtBQUs7QUFBQSxNQUNMLGdCQUFnQixDQUFDLGVBQWUsZ0JBQWdCO0FBQUEsTUFDaEQsYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBLGNBQWM7QUFBQSxNQUNaLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLEtBQUs7QUFBQSxNQUNMLGdCQUFnQixDQUFDLGdCQUFnQixpQkFBaUIsYUFBYTtBQUFBLE1BQy9ELGFBQWE7QUFBQSxJQUNmO0FBQUEsSUFDQSxnQkFBZ0I7QUFBQSxNQUNkLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLEtBQUs7QUFBQSxNQUNMLGdCQUFnQixDQUFDLGtCQUFrQixTQUFTO0FBQUEsTUFDNUMsYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBLGtCQUFrQjtBQUFBLE1BQ2hCLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLEtBQUs7QUFBQSxNQUNMLGdCQUFnQixDQUFDLG9CQUFvQixhQUFhO0FBQUEsTUFDbEQsYUFBYTtBQUFBLElBQ2Y7QUFBQSxFQUNGOzs7QUNqbEJPLFdBQVMsVUFBVSxNQUFzQjtBQUM5QyxVQUFNLElBQUksS0FBSyxJQUFJLE9BQU8sUUFBUSxLQUFLLElBQUk7QUFDM0MsWUFBUSxJQUFJLEtBQUssTUFBTSxDQUFDLEtBQUssSUFBSTtBQUFBLEVBQ25DO0FBRU8sV0FBUyxxQkFBcUIsUUFBb0IsTUFBNkI7QUFDcEYsV0FBTyxPQUFPLHNCQUFzQixRQUFRLE9BQU8sd0JBQXdCO0FBQUEsRUFDN0U7QUFNTyxXQUFTLG1CQUFtQixRQUFvQixPQUF1QjtBQUM1RSxRQUFJLENBQUMscUJBQXFCLFFBQVEsU0FBUyxHQUFHO0FBQzVDLGFBQU87QUFBQSxJQUNUO0FBQ0EsVUFBTSxRQUFRLE9BQU8sa0JBQWtCO0FBQ3ZDLFVBQU0sT0FBTyxLQUFLLElBQUksUUFBUSxHQUFHO0FBRWpDLFFBQUksT0FBTyxtQkFBbUIsT0FBTyxzQkFBc0IsWUFBWTtBQUVyRSxhQUFPLElBQU0sUUFBUSxRQUFRLE1BQU0sTUFBTSxLQUFLLEtBQUssUUFBUSxPQUFPLEtBQUssS0FBSyxDQUFDO0FBQUEsSUFDL0U7QUFFQSxRQUFJLE9BQU8sbUJBQW1CLE9BQU8sc0JBQXNCLG9CQUFvQjtBQUU3RSxZQUFNLFdBQVcsT0FBTyxRQUFRLFNBQVMsSUFBSSxPQUFPLFNBQVM7QUFDN0QsWUFBTSxVQUFVLEtBQUssSUFBSSxPQUFPLElBQUksS0FBSztBQUN6QyxZQUFNLGFBQWEsVUFBVSxPQUFPLFFBQVEsUUFBUSxJQUFJLFVBQVUsUUFBUTtBQUMxRSxhQUFPLElBQU0sV0FBVztBQUFBLElBQzFCO0FBR0EsVUFBTSxZQUFZO0FBQ2xCLFVBQU0sV0FBVztBQUNqQixRQUFJLFFBQVEsVUFBVTtBQUNwQixhQUFPLElBQU07QUFBQSxJQUNmO0FBQ0EsUUFBSSxPQUFPLFdBQVc7QUFDcEIsWUFBTSxLQUFLLE9BQU8sYUFBYSxZQUFZO0FBRTNDLFlBQU0sU0FBUyxPQUFPLElBQUksS0FBSyxJQUFJLElBQUksS0FBSyxFQUFFO0FBQzlDLGFBQU8sSUFBTSxRQUFRO0FBQUEsSUFDdkI7QUFDQSxXQUFPO0FBQUEsRUFDVDtBQUtPLFdBQVMsc0JBQ2QsWUFDQSxhQUNBLFVBQ0EsT0FDUTtBQUNSLFFBQUksY0FBYyxLQUFLLGVBQWUsRUFBRyxRQUFPO0FBQ2hELFVBQU0sTUFBTyxJQUFJLEtBQUssS0FBSyxRQUFTLGFBQWMsV0FBVyxLQUFLLEtBQU07QUFDeEUsV0FBTyxjQUFjLEtBQUssSUFBSSxHQUFHO0FBQUEsRUFDbkM7QUFLTyxXQUFTLHVCQUF1QixRQUFvQixLQUl6RDtBQUNBLFFBQUksQ0FBQyxxQkFBcUIsUUFBUSxjQUFjLEdBQUc7QUFDakQsYUFBTyxFQUFFLFVBQVUsR0FBSyxTQUFTLEdBQUssWUFBWSxFQUFFO0FBQUEsSUFDdEQ7QUFDQSxVQUFNLEtBQUssT0FBTztBQUNsQixVQUFNLEtBQUssS0FBSyxJQUFJLEdBQUcsT0FBTyxpQkFBaUI7QUFDL0MsVUFBTSxLQUFLLE9BQU8sY0FBYyxPQUFPO0FBQ3ZDLFVBQU0sT0FBTyxNQUFNLE1BQU07QUFDekIsVUFBTSxJQUFJLEtBQUssS0FBSyxLQUFLLEtBQUssTUFBTSxHQUFHO0FBQ3ZDLFVBQU0sV0FBVyxJQUFJLElBQUksTUFBTSxJQUFJLEtBQUssS0FBSyxJQUFJLElBQUksQ0FBQztBQUV0RCxRQUFJLE9BQU8sYUFBYTtBQUV0QixhQUFPLEVBQUUsVUFBVSxTQUFTLFNBQVMsR0FBSyxZQUFZLFVBQVUsRUFBSTtBQUFBLElBQ3RFO0FBR0EsVUFBTSxLQUFLLE1BQU0sT0FBTztBQUN4QixVQUFNLFFBQVE7QUFDZCxVQUFNLGFBQWEsT0FBTyxzQkFBc0IsT0FBTyxLQUFLLElBQUksRUFBRSxLQUFLLE9BQU8sSUFBSSxRQUFRLE1BQU07QUFDaEcsV0FBTztBQUFBLE1BQ0wsVUFBVSxVQUFVO0FBQUEsTUFDcEI7QUFBQSxNQUNBO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFTyxXQUFTLG1CQUNkLFFBQ0EsTUFDQSxTQUNBLFFBQ0EsU0FDQSxPQUNBLFVBQ2tCO0FBQ2xCLFVBQU0sV0FBVyxxQkFBcUIsUUFBUSxJQUFJO0FBQ2xELFVBQU0sYUFBYSxTQUFTLFNBQVMsZUFBZTtBQUNwRCxVQUFNLGFBQWEsU0FBUyxTQUFTLGNBQWM7QUFDbkQsVUFBTSxRQUFRLFNBQVMsU0FBUyxpQkFBaUI7QUFFakQsUUFBSSxDQUFDLFVBQVU7QUFDYixhQUFPO0FBQUEsUUFDTCxVQUFVO0FBQUEsUUFDVixRQUFRO0FBQUEsUUFDUixZQUFZO0FBQUEsUUFDWixVQUFVLGlDQUFpQyxPQUFPLFFBQVE7QUFBQSxRQUMxRCxtQkFBbUI7QUFBQSxRQUNuQixrQkFBa0I7QUFBQSxRQUNsQixvQkFBb0I7QUFBQSxNQUN0QjtBQUFBLElBQ0Y7QUFFQSxRQUFJLFNBQVMsV0FBVztBQUN0QixZQUFNLFlBQVksS0FBSyxJQUFJLFFBQVEsYUFBYSxPQUFPLGlCQUFpQjtBQUN4RSxZQUFNLGtCQUFrQixhQUFhLE9BQU87QUFDNUMsWUFBTSxjQUFjLEtBQUssSUFBSSxHQUFHLElBQUksWUFBWSxHQUFHO0FBQ25ELFlBQU0sZUFBZSxLQUFLLElBQUksSUFBSSxRQUFRLFdBQVcsYUFBYSxLQUFLLE1BQU0sRUFBRTtBQUMvRSxZQUFNLFlBQVksY0FBYyxPQUFPLGVBQWUsUUFBUTtBQUM5RCxZQUFNQSxZQUFXLEtBQUssTUFBTSxLQUFLLElBQUksS0FBSyxLQUFLLElBQUksR0FBRyxRQUFRLENBQUMsQ0FBQztBQUNoRSxZQUFNQyxVQUFTLGFBQWEsbUJBQW1CLFFBQVEsWUFBWSxhQUFhLEtBQUs7QUFFckYsVUFBSUMsUUFBTztBQUNYLFVBQUksUUFBUSxXQUFXLGFBQWEsS0FBSyxLQUFLO0FBQzVDLFFBQUFBLFFBQU87QUFBQSxNQUNULFdBQVcsWUFBWSxpQkFBaUI7QUFDdEMsUUFBQUEsUUFDRSxRQUFRLGFBQWEsT0FBTyxvQkFDeEIsMEVBQ0E7QUFBQSxNQUNSLFdBQVcsT0FBTyxpQkFBaUI7QUFDakMsUUFBQUEsUUFDRSxPQUFPLHNCQUFzQixhQUN6QixvRkFDQTtBQUFBLE1BQ1IsT0FBTztBQUNMLFFBQUFBLFFBQU87QUFBQSxNQUNUO0FBRUEsYUFBTztBQUFBLFFBQ0wsVUFBVUQsVUFBUyxLQUFLLElBQUlELFdBQVUsRUFBRSxJQUFJLEtBQUssSUFBSUEsV0FBVSxFQUFFO0FBQUEsUUFDakUsUUFBQUM7QUFBQSxRQUNBLFlBQVlBLFVBQ1IsT0FBTyxrQkFDTCwwQ0FDQSwwQkFDRjtBQUFBLFFBQ0osVUFBVUM7QUFBQSxRQUNWLG1CQUFtQjtBQUFBLFFBQ25CLGtCQUFrQjtBQUFBLFFBQ2xCLG9CQUFvQixRQUFRLE9BQU8sZ0JBQWdCLFFBQVEsQ0FBQyxDQUFDLGdCQUFXLFFBQVEsV0FBVyxRQUFRLENBQUMsQ0FBQztBQUFBLE1BQ3ZHO0FBQUEsSUFDRjtBQUVBLFFBQUksU0FBUyxVQUFVO0FBQ3JCLFlBQU0sT0FBTyxhQUFhLE1BQU07QUFDaEMsWUFBTSxPQUFPLGFBQWEsS0FBSztBQUMvQixZQUFNLFFBQVEsYUFBYSxLQUFLO0FBRWhDLFlBQU0sT0FBTyxLQUFLLElBQUksT0FBTyxjQUFjLE9BQU8saUJBQWlCO0FBQ25FLFlBQU0sT0FBTyxLQUFLLElBQUksT0FBTyxpQkFBaUIsT0FBTyxhQUFhO0FBQ2xFLFVBQUksU0FBUyxLQUFLLElBQUksT0FBTyxhQUFhLE9BQU8sVUFBVSxJQUFJO0FBQy9ELFVBQUksU0FBUyxJQUFLLFVBQVMsTUFBTTtBQUVqQyxZQUFNLFNBQVMsS0FBSyxJQUFJLEdBQUcsSUFBSSxPQUFPLENBQUc7QUFDekMsWUFBTSxTQUFTLEtBQUssSUFBSSxHQUFHLElBQUksT0FBTyxHQUFHO0FBQ3pDLFlBQU0sVUFBVSxLQUFLLElBQUksR0FBRyxJQUFJLFNBQVMsR0FBRztBQUU1QyxZQUFNRixZQUFXLEtBQUssT0FBTyxTQUFTLE9BQU8sU0FBUyxPQUFPLFVBQVUsUUFBUSxHQUFHO0FBQ2xGLFlBQU1DLFVBQVMsUUFBUSxRQUFRLFFBQVEsUUFBUSxVQUFVO0FBRXpELFVBQUlDLFFBQU87QUFDWCxVQUFJLE9BQU8sTUFBTTtBQUNmLFFBQUFBLFFBQ0UsT0FBTyxjQUFjLE9BQU8sb0JBQ3hCLDJEQUNBO0FBQUEsTUFDUixXQUFXLE9BQU8sTUFBTTtBQUN0QixRQUFBQSxRQUNFLE9BQU8saUJBQWlCLE9BQU8sZ0JBQzNCLDhEQUNBO0FBQUEsTUFDUixXQUFXLFNBQVMsT0FBTztBQUN6QixRQUFBQSxRQUFPO0FBQUEsTUFDVCxPQUFPO0FBQ0wsUUFBQUEsUUFBTztBQUFBLE1BQ1Q7QUFFQSxhQUFPO0FBQUEsUUFDTCxVQUFVRCxVQUFTLEtBQUssSUFBSUQsV0FBVSxFQUFFLElBQUksS0FBSyxJQUFJQSxXQUFVLEVBQUU7QUFBQSxRQUNqRSxRQUFBQztBQUFBLFFBQ0EsWUFBWUEsVUFBUywwQkFBMEI7QUFBQSxRQUMvQyxVQUFVQztBQUFBLFFBQ1YsbUJBQW1CO0FBQUEsUUFDbkIsa0JBQWtCO0FBQUEsUUFDbEIsb0JBQW9CLFlBQU8sS0FBSyxNQUFNLE9BQU8sY0FBYyxDQUFDLG1CQUFjLE9BQU8sWUFBWSxRQUFRLENBQUMsQ0FBQztBQUFBLE1BQ3pHO0FBQUEsSUFDRjtBQUVBLFFBQUksU0FBUyxXQUFXO0FBQ3RCLFlBQU0sYUFBYSxLQUFLLE1BQU0sUUFBUSxPQUFPLFFBQVEsS0FBSztBQUMxRCxZQUFNLGFBQWEsS0FBSyxJQUFJLEdBQUcsSUFBSSxhQUFhLElBQUk7QUFDcEQsWUFBTSxTQUFTLEtBQUssSUFBSSxRQUFRLGFBQWEsT0FBTyxrQkFBa0I7QUFDdEUsWUFBTSxXQUFXLEtBQUssSUFBSSxHQUFHLElBQUksU0FBUyxJQUFJO0FBQzlDLFlBQU0sVUFBVSxRQUFRLFdBQVc7QUFDbkMsWUFBTSxTQUFTLEtBQUssSUFBSSxVQUFVLE9BQU8sc0JBQXNCO0FBQy9ELFlBQU0sV0FBVyxLQUFLLElBQUksR0FBRyxJQUFJLFNBQVMsSUFBSTtBQUU5QyxZQUFNLFVBQVUsUUFBUSxPQUFPO0FBQy9CLFlBQU0sbUJBQW1CLEtBQUs7QUFBQSxRQUM1QjtBQUFBLFFBQ0EsS0FBSyxJQUFJLEdBQUcsYUFBYSxPQUFPLFdBQVcsT0FBTyxXQUFXLE1BQU0sV0FBVyxhQUFhLE9BQU8sT0FBTyxFQUFFO0FBQUEsTUFDN0c7QUFFQSxZQUFNLGVBQWUsb0JBQW9CO0FBQ3pDLFlBQU1ELFVBQVMsZ0JBQWdCLFFBQVE7QUFDdkMsWUFBTUQsWUFBV0MsVUFDYixLQUNBLEtBQUssTUFBTSxLQUFLLElBQUksSUFBSSxtQkFBbUIsRUFBRSxDQUFDO0FBRWxELFVBQUlDLFFBQU87QUFDWCxVQUFJLGFBQWEsTUFBTTtBQUNyQixRQUFBQSxRQUFPO0FBQUEsTUFDVCxXQUFXLFNBQVMsTUFBTTtBQUN4QixRQUFBQSxRQUNFLFFBQVEsYUFBYSxPQUFPLHFCQUN4QixrRUFDQTtBQUFBLE1BQ1IsV0FBVyxVQUFVLE9BQU8seUJBQXlCLE1BQU07QUFDekQsUUFBQUEsUUFBTztBQUFBLE1BQ1QsV0FBVyxDQUFDLFFBQVEsZUFBZTtBQUNqQyxRQUFBQSxRQUFPO0FBQUEsTUFDVCxPQUFPO0FBQ0wsUUFBQUEsUUFBTztBQUFBLE1BQ1Q7QUFFQSxhQUFPO0FBQUEsUUFDTCxVQUFBRjtBQUFBLFFBQ0EsUUFBQUM7QUFBQSxRQUNBLFlBQVlBLFVBQ1IsMEJBQ0EsZUFDRSw0Q0FDQTtBQUFBLFFBQ04sVUFBVUM7QUFBQSxRQUNWLG1CQUFtQjtBQUFBLFFBQ25CO0FBQUEsUUFDQSxvQkFBb0IsY0FBYyxLQUFLLE1BQU0sYUFBYSxJQUFJLENBQUMsWUFBWSxLQUFLLE1BQU0sUUFBUSxRQUFRLENBQUM7QUFBQSxNQUN6RztBQUFBLElBQ0Y7QUFHQSxVQUFNLGlCQUFpQixPQUFPLGNBQWMsT0FBTyxjQUFjLE9BQU87QUFDeEUsVUFBTSxVQUFVLEtBQUssSUFBSSxNQUFNLGFBQWEsY0FBYztBQUMxRCxVQUFNLFlBQVksS0FBSyxJQUFJLEdBQUcsSUFBSSxVQUFVLEVBQUU7QUFDOUMsVUFBTSxjQUFjLE9BQU8sY0FBYyxLQUFLO0FBQzlDLFVBQU0sVUFBVSxLQUFLLElBQUksTUFBTSxXQUFXLFdBQVc7QUFDckQsVUFBTSxZQUFZLEtBQUssSUFBSSxHQUFHLElBQUksVUFBVSxFQUFFO0FBQzlDLFVBQU0sWUFBWSxLQUFLLElBQUksSUFBSSxNQUFNLGVBQWUsYUFBYSxLQUFLLE1BQU0sRUFBRTtBQUU5RSxVQUFNLFdBQVcsS0FBSyxPQUFPLFlBQVksTUFBTSxZQUFZLE9BQU8sWUFBWSxRQUFRLEdBQUc7QUFDekYsVUFBTSxTQUFTLFlBQVksYUFBYSxNQUFNLFFBQVEsTUFBTSxZQUFZLGNBQWMsTUFBTSxNQUFNLGdCQUFnQixhQUFhLEtBQUs7QUFFcEksUUFBSSxPQUFPO0FBQ1gsUUFBSSxVQUFVLEdBQUc7QUFDZixhQUNFLE1BQU0sYUFBYSxpQkFDZiw0RUFDQTtBQUFBLElBQ1IsV0FBVyxNQUFNLFdBQVcsY0FBYyxJQUFJO0FBQzVDLGFBQU87QUFBQSxJQUNULFdBQVcsTUFBTSxlQUFlLGFBQWEsS0FBSyxLQUFLO0FBQ3JELGFBQU87QUFBQSxJQUNULE9BQU87QUFDTCxhQUFPLE9BQU8sY0FDViw0RUFDQTtBQUFBLElBQ047QUFFQSxXQUFPO0FBQUEsTUFDTCxVQUFVLFNBQVMsS0FBSyxJQUFJLFVBQVUsRUFBRSxJQUFJLEtBQUssSUFBSSxVQUFVLEVBQUU7QUFBQSxNQUNqRTtBQUFBLE1BQ0EsWUFBWSxTQUFTLDhCQUE4QjtBQUFBLE1BQ25ELFVBQVU7QUFBQSxNQUNWLG1CQUFtQjtBQUFBLE1BQ25CLGtCQUFrQjtBQUFBLE1BQ2xCLG9CQUFvQixPQUFPLE1BQU0sV0FBVyxRQUFRLENBQUMsQ0FBQyxVQUFPLE1BQU0sV0FBVyxHQUFHLFFBQVEsQ0FBQyxDQUFDO0FBQUEsSUFDN0Y7QUFBQSxFQUNGOzs7QUN6Uk8sTUFBTSxzQkFBTixNQUEwQjtBQUFBLElBQ3ZCO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFQSxVQUFtQztBQUFBLElBQ25DLGVBQW1FLENBQUM7QUFBQSxJQUNwRSxRQUFrRixDQUFDO0FBQUE7QUFBQSxJQUdwRixvQkFBNEUsQ0FBQztBQUFBLElBQzdFLG1CQUFtQixFQUFFLElBQUksR0FBRyxJQUFJLEdBQUcsUUFBUSxJQUFJO0FBQUEsSUFDL0MseUJBQXlCLEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLElBQUksU0FBUyxNQUFNO0FBQUEsSUFFcEUsWUFBWSxVQUE2QixZQUErQjtBQUN0RSxXQUFLLFdBQVc7QUFDaEIsV0FBSyxRQUFRLFNBQVMsV0FBVyxJQUFJO0FBQ3JDLFdBQUssYUFBYTtBQUNsQixXQUFLLFVBQVUsV0FBVyxXQUFXLElBQUk7QUFFekMsZUFBUyxJQUFJLEdBQUcsSUFBSSxLQUFLLEtBQUs7QUFDNUIsYUFBSyxNQUFNLEtBQUs7QUFBQSxVQUNkLEdBQUksS0FBSyxJQUFJLElBQUksSUFBSSxJQUFJLE1BQU07QUFBQSxVQUMvQixHQUFJLEtBQUssSUFBSSxJQUFJLElBQUksSUFBSSxNQUFNO0FBQUEsVUFDL0IsR0FBRyxNQUFPLElBQUksSUFBSztBQUFBLFVBQ25CLE9BQU8sTUFBTyxJQUFJLElBQUs7QUFBQSxVQUN2QixPQUFPLElBQUk7QUFBQSxRQUNiLENBQUM7QUFBQSxNQUNIO0FBQ0EsV0FBSyxXQUFXO0FBQUEsSUFDbEI7QUFBQSxJQUVRLGFBQW1CO0FBQ3pCLFlBQU0sVUFBVSxDQUFDLEtBQWEsV0FBNEM7QUFDeEUsY0FBTSxNQUFNLElBQUksTUFBTTtBQUN0QixZQUFJLFNBQVMsTUFBTSxPQUFPLEdBQUc7QUFDN0IsWUFBSSxNQUFNO0FBQUEsTUFDWjtBQUNBLGNBQVEsNENBQTRDLENBQUMsUUFBUTtBQUMzRCxhQUFLLFVBQVU7QUFBQSxNQUNqQixDQUFDO0FBQ0QsY0FBUSx5Q0FBeUMsQ0FBQyxRQUFRO0FBQ3hELGFBQUssYUFBYSxjQUFjO0FBQUEsTUFDbEMsQ0FBQztBQUNELGNBQVEseUNBQXlDLENBQUMsUUFBUTtBQUN4RCxhQUFLLGFBQWEsY0FBYztBQUFBLE1BQ2xDLENBQUM7QUFDRCxjQUFRLHdDQUF3QyxDQUFDLFFBQVE7QUFDdkQsYUFBSyxhQUFhLGFBQWE7QUFBQSxNQUNqQyxDQUFDO0FBQ0QsY0FBUSx5Q0FBeUMsQ0FBQyxRQUFRO0FBQ3hELGFBQUssYUFBYSxjQUFjO0FBQUEsTUFDbEMsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVPLFNBQWU7QUFDcEIsWUFBTSxNQUFNLEtBQUssSUFBSSxPQUFPLG9CQUFvQixHQUFHLENBQUM7QUFDcEQsWUFBTSxLQUFLLEtBQUssSUFBSSxHQUFHLE9BQU8sVUFBVTtBQUN4QyxZQUFNLEtBQUssS0FBSyxJQUFJLEdBQUcsT0FBTyxXQUFXO0FBQ3pDLFVBQUksS0FBSyxTQUFTLFVBQVUsS0FBSyxNQUFNLEtBQUssR0FBRyxLQUFLLEtBQUssU0FBUyxXQUFXLEtBQUssTUFBTSxLQUFLLEdBQUcsR0FBRztBQUNqRyxhQUFLLFNBQVMsUUFBUSxLQUFLLE1BQU0sS0FBSyxHQUFHO0FBQ3pDLGFBQUssU0FBUyxTQUFTLEtBQUssTUFBTSxLQUFLLEdBQUc7QUFBQSxNQUM1QztBQUVBLFlBQU0sT0FBTyxLQUFLLFdBQVcsc0JBQXNCO0FBQ25ELFlBQU0sS0FBSyxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sS0FBSyxLQUFLLENBQUM7QUFDN0MsWUFBTSxLQUFLLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxLQUFLLE1BQU0sQ0FBQztBQUM5QyxVQUFJLEtBQUssV0FBVyxVQUFVLEtBQUssTUFBTSxLQUFLLEdBQUcsS0FBSyxLQUFLLFdBQVcsV0FBVyxLQUFLLE1BQU0sS0FBSyxHQUFHLEdBQUc7QUFDckcsYUFBSyxXQUFXLFFBQVEsS0FBSyxNQUFNLEtBQUssR0FBRztBQUMzQyxhQUFLLFdBQVcsU0FBUyxLQUFLLE1BQU0sS0FBSyxHQUFHO0FBQUEsTUFDOUM7QUFBQSxJQUNGO0FBQUEsSUFFTyxpQkFBaUIsTUFBb0I7QUFDMUMsWUFBTSxNQUFNLEtBQUs7QUFDakIsWUFBTSxNQUFNLEtBQUssSUFBSSxPQUFPLG9CQUFvQixHQUFHLENBQUM7QUFDcEQsWUFBTSxJQUFJLEtBQUssU0FBUyxRQUFRO0FBQ2hDLFlBQU0sSUFBSSxLQUFLLFNBQVMsU0FBUztBQUNqQyxVQUFJLEtBQUs7QUFDVCxVQUFJLE1BQU0sS0FBSyxHQUFHO0FBR2xCLFVBQUksWUFBWTtBQUNoQixVQUFJLFNBQVMsR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUd2QixVQUFJLEtBQUssU0FBUztBQUNoQixjQUFNLEtBQUssS0FBSyxRQUFRO0FBQ3hCLGNBQU0sS0FBSyxLQUFLLFFBQVE7QUFDeEIsY0FBTSxRQUFRLEtBQUssS0FBSyxJQUFJLE1BQU0sS0FBSyxJQUFJLE1BQU0sRUFBRTtBQUNuRCxjQUFNLEtBQUssS0FBSztBQUNoQixjQUFNLEtBQUssS0FBSztBQUNoQixjQUFNLE1BQU0sSUFBSSxNQUFNLE1BQU0sS0FBSyxJQUFJLE9BQU8sSUFBSSxJQUFJO0FBQ3BELGNBQU0sTUFBTSxJQUFJLE1BQU0sTUFBTSxLQUFLLElBQUksT0FBTyxJQUFJLElBQUk7QUFDcEQsWUFBSSxjQUFjO0FBQ2xCLFlBQUksVUFBVSxLQUFLLFNBQVMsSUFBSSxJQUFJLElBQUksRUFBRTtBQUMxQyxZQUFJLGNBQWM7QUFBQSxNQUNwQjtBQUdBLGlCQUFXLEtBQUssS0FBSyxPQUFPO0FBQzFCLGNBQU0sT0FBTyxFQUFFLElBQUksSUFBSSxPQUFPLEVBQUUsUUFBUSxPQUFPLElBQUksS0FBSztBQUN4RCxjQUFNLEtBQUssRUFBRSxJQUFJO0FBQ2pCLGNBQU0sUUFBUSxPQUFPLFFBQVEsTUFBTSxNQUFNLEtBQUssSUFBSSxPQUFPLE1BQU0sRUFBRSxLQUFLO0FBQ3RFLFlBQUksWUFBWSx1QkFBdUIsTUFBTSxRQUFRLENBQUMsQ0FBQztBQUN2RCxZQUFJLFVBQVU7QUFDZCxZQUFJLElBQUksSUFBSSxJQUFJLEVBQUUsR0FBRyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ25DLFlBQUksS0FBSztBQUFBLE1BQ1g7QUFFQSxVQUFJLFFBQVE7QUFBQSxJQUNkO0FBQUEsSUFFTyxXQUFXLE9BQWlDO0FBQ2pELFlBQU0sTUFBTSxLQUFLO0FBQ2pCLFlBQU0sTUFBTSxLQUFLLElBQUksT0FBTyxvQkFBb0IsR0FBRyxDQUFDO0FBQ3BELFlBQU0sSUFBSSxLQUFLLFdBQVcsUUFBUTtBQUNsQyxZQUFNLElBQUksS0FBSyxXQUFXLFNBQVM7QUFDbkMsVUFBSSxJQUFJLE1BQU0sSUFBSSxHQUFJO0FBRXRCLFVBQUksS0FBSztBQUNULFVBQUksTUFBTSxLQUFLLEdBQUc7QUFDbEIsVUFBSSxVQUFVLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFHeEIsWUFBTSxPQUFPLElBQUkscUJBQXFCLElBQUksS0FBSyxJQUFJLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxLQUFLLEtBQUssSUFBSSxHQUFHLENBQUMsSUFBSSxJQUFJO0FBQ25HLFdBQUssYUFBYSxHQUFHLHdCQUF3QjtBQUM3QyxXQUFLLGFBQWEsR0FBRyx1QkFBdUI7QUFDNUMsVUFBSSxZQUFZO0FBQ2hCLFVBQUksU0FBUyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBRXZCLFVBQUksTUFBTSxhQUFhLFdBQVc7QUFDaEMsYUFBSyxjQUFjLEtBQUssR0FBRyxHQUFHLEtBQUs7QUFBQSxNQUNyQyxXQUFXLE1BQU0sZUFBZSxXQUFXO0FBQ3pDLGFBQUssY0FBYyxLQUFLLEdBQUcsR0FBRyxLQUFLO0FBQUEsTUFDckMsV0FBVyxNQUFNLGVBQWUsVUFBVTtBQUN4QyxhQUFLLGFBQWEsS0FBSyxHQUFHLEdBQUcsS0FBSztBQUFBLE1BQ3BDLFdBQVcsTUFBTSxlQUFlLFdBQVc7QUFDekMsYUFBSyxjQUFjLEtBQUssR0FBRyxHQUFHLEtBQUs7QUFBQSxNQUNyQyxPQUFPO0FBQ0wsYUFBSyxtQkFBbUIsS0FBSyxHQUFHLEdBQUcsS0FBSztBQUFBLE1BQzFDO0FBRUEsVUFBSSxRQUFRO0FBQUEsSUFDZDtBQUFBLElBRVEscUJBQ04sS0FDQSxHQUNBLEdBQ0EsR0FDQSxHQUNBLE9BQU8sR0FDUCxPQUFPLEdBQ0Q7QUFDTixVQUFJLEtBQUs7QUFDVCxVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLGVBQVMsSUFBSSxHQUFHLEtBQUssTUFBTSxLQUFLO0FBQzlCLGNBQU0sS0FBSyxJQUFLLElBQUksSUFBSztBQUN6QixZQUFJLFVBQVU7QUFDZCxZQUFJLE9BQU8sSUFBSSxDQUFDO0FBQ2hCLFlBQUksT0FBTyxJQUFJLElBQUksQ0FBQztBQUNwQixZQUFJLE9BQU87QUFBQSxNQUNiO0FBQ0EsZUFBUyxJQUFJLEdBQUcsS0FBSyxNQUFNLEtBQUs7QUFDOUIsY0FBTSxLQUFLLElBQUssSUFBSSxJQUFLO0FBQ3pCLFlBQUksVUFBVTtBQUNkLFlBQUksT0FBTyxHQUFHLEVBQUU7QUFDaEIsWUFBSSxPQUFPLElBQUksR0FBRyxFQUFFO0FBQ3BCLFlBQUksT0FBTztBQUFBLE1BQ2I7QUFDQSxVQUFJLGNBQWM7QUFDbEIsVUFBSSxXQUFXLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFDekIsVUFBSSxRQUFRO0FBQUEsSUFDZDtBQUFBLElBRVEsY0FBYyxLQUErQixHQUFXLEdBQVcsT0FBaUM7QUFDMUcsWUFBTSxhQUFhLE1BQU0saUJBQWlCLFNBQVMsVUFBVTtBQUM3RCxZQUFNLGFBQWEsTUFBTSxpQkFBaUIsU0FBUyxVQUFVO0FBRzdELFlBQU0sUUFBUTtBQUFBLFFBQ1osRUFBRSxRQUFRLEdBQUcsSUFBSSxNQUFNLElBQUksTUFBTSxPQUFPLCtCQUErQixVQUFVLE1BQU0sT0FBTyxVQUFVO0FBQUEsUUFDeEcsRUFBRSxRQUFRLEdBQUcsSUFBSSxNQUFNLElBQUksTUFBTSxPQUFPLHlCQUF5QixVQUFVLFlBQVksT0FBTyxVQUFVO0FBQUEsUUFDeEcsRUFBRSxRQUFRLEdBQUcsSUFBSSxLQUFNLElBQUksTUFBTSxPQUFPLDRCQUE0QixVQUFVLFlBQVksT0FBTyxVQUFVO0FBQUEsTUFDN0c7QUFFQSxpQkFBVyxLQUFLLE9BQU87QUFDckIsY0FBTSxLQUFLLEVBQUUsS0FBSztBQUNsQixjQUFNLE1BQU0sRUFBRSxLQUFLLEVBQUUsTUFBTTtBQUMzQixZQUFJLEtBQUs7QUFDVCxZQUFJLFlBQVksRUFBRSxXQUFXLDJCQUEyQjtBQUN4RCxZQUFJLGNBQWMsRUFBRSxXQUFXLEdBQUcsRUFBRSxLQUFLLE9BQU87QUFDaEQsWUFBSSxZQUFZO0FBQ2hCLFlBQUksVUFBVTtBQUNkLFlBQUksVUFBVSxJQUFJLElBQUksSUFBSSxJQUFJLElBQUksRUFBRTtBQUNwQyxZQUFJLEtBQUs7QUFDVCxZQUFJLE9BQU87QUFFWCxZQUFJLE9BQU8sT0FBTyxJQUFJLE1BQU0sS0FBSyxFQUFFO0FBQ25DLFlBQUksWUFBWSxFQUFFLFdBQVcsRUFBRSxRQUFRO0FBQ3ZDLFlBQUksWUFBWTtBQUNoQixZQUFJLFNBQVMsRUFBRSxXQUFXLEVBQUUsUUFBUSxhQUFNLEVBQUUsS0FBSyxJQUFJLEtBQUssS0FBSyxLQUFLLEVBQUU7QUFDdEUsWUFBSSxRQUFRO0FBQUEsTUFDZDtBQUdBLFVBQUksS0FBSztBQUNULFVBQUksY0FBYztBQUNsQixVQUFJLFlBQVksQ0FBQyxHQUFHLENBQUMsQ0FBQztBQUN0QixpQkFBVyxVQUFVLENBQUMsR0FBRyxHQUFHLENBQUMsR0FBWTtBQUN2QyxjQUFNLFFBQVEsYUFBYSxPQUFPLENBQUMsTUFBTSxFQUFFLFdBQVcsTUFBTTtBQUM1RCxZQUFJLFVBQVU7QUFDZCxjQUFNLFFBQVEsQ0FBQyxHQUFHLFFBQVE7QUFDeEIsZ0JBQU0sS0FBSyxFQUFFLE9BQU87QUFDcEIsZ0JBQU0sS0FBSyxFQUFFLE9BQU87QUFDcEIsY0FBSSxRQUFRLEVBQUcsS0FBSSxPQUFPLElBQUksRUFBRTtBQUFBLGNBQzNCLEtBQUksT0FBTyxJQUFJLEVBQUU7QUFBQSxRQUN4QixDQUFDO0FBQ0QsWUFBSSxPQUFPO0FBQUEsTUFDYjtBQUNBLFVBQUksUUFBUTtBQUdaLFdBQUssb0JBQW9CLENBQUM7QUFDMUIsaUJBQVcsS0FBSyxjQUFjO0FBQzVCLGNBQU0sV0FBVyxFQUFFLFdBQVcsS0FBTSxFQUFFLFdBQVcsS0FBSyxjQUFnQixFQUFFLFdBQVcsS0FBSztBQUN4RixjQUFNLE9BQU8sTUFBTSxTQUFTLEVBQUUsRUFBRTtBQUNoQyxjQUFNLE9BQU8sUUFBUSxNQUFNLGVBQWUsTUFBTSxvQkFBb0I7QUFDcEUsY0FBTSxhQUFhLE1BQU0sT0FBTyxPQUFPLEVBQUU7QUFDekMsY0FBTSxZQUFZLE1BQU0sb0JBQW9CLEVBQUU7QUFFOUMsY0FBTSxLQUFLLEVBQUUsT0FBTztBQUNwQixjQUFNLEtBQUssRUFBRSxPQUFPO0FBQ3BCLGNBQU0sUUFBUSxJQUFJLE1BQU0sS0FBSztBQUM3QixhQUFLLGtCQUFrQixLQUFLLEVBQUUsSUFBSSxFQUFFLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLFFBQVEsR0FBRyxDQUFDO0FBRXJFLFlBQUksS0FBSztBQUVULFlBQUksY0FBYyxXQUFXO0FBQzNCLGNBQUksY0FBYyxhQUFhLFlBQVk7QUFDM0MsY0FBSSxZQUFZLGFBQWEsTUFBTTtBQUNuQyxjQUFJLFVBQVU7QUFDZCxjQUFJLElBQUksSUFBSSxJQUFJLFFBQVEsSUFBSSxLQUFLLElBQUksTUFBTSxPQUFPLENBQUMsSUFBSSxHQUFHLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDeEUsY0FBSSxPQUFPO0FBQUEsUUFDYjtBQUdBLGNBQU0sT0FBTyxJQUFJLHFCQUFxQixJQUFJLElBQUksR0FBRyxJQUFJLElBQUksUUFBUSxHQUFHO0FBQ3BFLGFBQUssYUFBYSxHQUFHLFdBQVcsRUFBRSxZQUFZLFNBQVM7QUFDdkQsYUFBSyxhQUFhLE1BQU0sV0FBVyxHQUFHLEVBQUUsU0FBUyxPQUFPLHdCQUF3QjtBQUNoRixhQUFLLGFBQWEsR0FBRyxlQUFlO0FBQ3BDLFlBQUksWUFBWTtBQUNoQixZQUFJLFVBQVU7QUFDZCxZQUFJLElBQUksSUFBSSxJQUFJLFFBQVEsS0FBSyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQzNDLFlBQUksS0FBSztBQUdULFlBQUksWUFBWSxXQUFXLFlBQVk7QUFDdkMsWUFBSSxVQUFVO0FBQ2QsWUFBSSxJQUFJLElBQUksSUFBSSxXQUFXLElBQUksS0FBSyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ2xELFlBQUksS0FBSztBQUdULFlBQUksTUFBTTtBQUNSLGNBQUksWUFBWSxFQUFFLGtCQUFrQixZQUFZO0FBQ2hELGNBQUksVUFBVTtBQUNkLGNBQUksSUFBSSxLQUFLLFFBQVEsTUFBTSxLQUFLLFFBQVEsTUFBTSxHQUFHLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDL0QsY0FBSSxLQUFLO0FBQ1QsY0FBSSxZQUFZO0FBQ2hCLGNBQUksT0FBTztBQUNYLGNBQUksWUFBWTtBQUNoQixjQUFJLGVBQWU7QUFDbkIsY0FBSSxTQUFTLEVBQUUsa0JBQWtCLE1BQU0sVUFBSyxLQUFLLFFBQVEsTUFBTSxLQUFLLFFBQVEsT0FBTyxHQUFHO0FBQUEsUUFDeEY7QUFHQSxZQUFJLE9BQU8sT0FBTyxJQUFJLE1BQU0sS0FBSyxFQUFFO0FBQ25DLFlBQUksWUFBWTtBQUNoQixZQUFJLGVBQWU7QUFDbkIsWUFBSSxZQUFZO0FBQ2hCLGNBQU0sWUFBWSxXQUFXLEVBQUUsT0FBTyxHQUFHLEVBQUUsSUFBSTtBQUMvQyxjQUFNLEtBQUssSUFBSSxZQUFZLFNBQVMsRUFBRSxRQUFRO0FBQzlDLFlBQUksVUFBVTtBQUNkLFlBQUksVUFBVSxLQUFLLEtBQUssS0FBSyxLQUFLLFFBQVEsR0FBRyxJQUFJLElBQUksQ0FBQztBQUN0RCxZQUFJLEtBQUs7QUFDVCxZQUFJLFlBQVksYUFBYSxZQUFZLFdBQVcsWUFBWTtBQUNoRSxZQUFJLFNBQVMsV0FBVyxJQUFJLEtBQUssUUFBUSxDQUFDO0FBQzFDLFlBQUksUUFBUTtBQUFBLE1BQ2Q7QUFBQSxJQUNGO0FBQUEsSUFFUSxjQUFjLEtBQStCLEdBQVcsR0FBVyxPQUFpQztBQUMxRyxZQUFNLE9BQU8sSUFBSSxNQUFNLEtBQUs7QUFDNUIsWUFBTSxPQUFPO0FBQ2IsWUFBTSxPQUFPO0FBQ2IsWUFBTSxPQUFPO0FBQ2IsWUFBTSxRQUFRLEtBQUssSUFBSSxJQUFJLElBQUksT0FBTyxJQUFJO0FBQzFDLFlBQU0sUUFBUSxLQUFLLElBQUksSUFBSSxJQUFJLE9BQU8sSUFBSTtBQUUxQyxXQUFLLHFCQUFxQixLQUFLLE1BQU0sTUFBTSxPQUFPLE9BQU8sR0FBRyxDQUFDO0FBRzdELFVBQUksS0FBSztBQUNULFVBQUksT0FBTztBQUNYLFVBQUksWUFBWTtBQUNoQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxTQUFTLG1DQUFtQyxNQUFNLEVBQUU7QUFDeEQsVUFBSSxZQUFZO0FBQ2hCLFVBQUksWUFBWSxNQUFNLFdBQVcsU0FBUyxZQUFZO0FBQ3RELFVBQUksU0FBUyw2QkFBd0IsTUFBTSxRQUFRLFdBQVcsUUFBUSxDQUFDLENBQUMsU0FBUyxPQUFPLE9BQU8sRUFBRTtBQUdqRyxVQUFJLFlBQVk7QUFDaEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksZUFBZTtBQUNuQixZQUFNLFVBQVU7QUFDaEIsWUFBTSxVQUFVO0FBQ2hCLFlBQU0sU0FBUyxDQUFDLEdBQUssTUFBTSxNQUFNLE1BQU0sSUFBSTtBQUMzQyxpQkFBVyxLQUFLLFFBQVE7QUFDdEIsY0FBTSxLQUFLLFFBQVMsVUFBVSxNQUFNLFVBQVUsV0FBWTtBQUMxRCxZQUFJLE1BQU0sUUFBUSxNQUFNLE9BQU8sT0FBTztBQUNwQyxjQUFJLFNBQVMsSUFBSSxJQUFJLEtBQUssUUFBUSxDQUFDLENBQUMsS0FBSyxPQUFPLEdBQUcsRUFBRTtBQUFBLFFBQ3ZEO0FBQUEsTUFDRjtBQUdBLFVBQUksWUFBWTtBQUNoQixVQUFJLGVBQWU7QUFDbkIsVUFBSSxTQUFTLFFBQVEsTUFBTSxPQUFPLFFBQVEsQ0FBQztBQUMzQyxVQUFJLFNBQVMscUJBQXFCLE9BQU8sUUFBUSxLQUFLLE9BQU8sUUFBUSxDQUFDO0FBQ3RFLFVBQUksU0FBUyxRQUFRLE9BQU8sT0FBTyxPQUFPLFFBQVEsQ0FBQztBQUduRCxZQUFNLGFBQWEsTUFBTSxpQkFBaUIsU0FBUyxlQUFlO0FBQ2xFLFlBQU0sYUFBYSxLQUFLLElBQUksS0FBSyxNQUFNLFFBQVEsV0FBVyxhQUFhLEtBQUssRUFBRTtBQUM5RSxZQUFNLFdBQVcsU0FBUyxJQUFJLGFBQWEsT0FBTztBQUNsRCxZQUFNLGFBQWEsS0FBSyxJQUFJLE1BQU0sUUFBUSxhQUFhLE1BQU0sT0FBTyxpQkFBaUI7QUFHckYsWUFBTSxZQUFZO0FBQ2xCLFlBQU0sVUFBeUQsQ0FBQztBQUNoRSxlQUFTLElBQUksR0FBRyxJQUFJLFdBQVcsS0FBSztBQUNsQyxjQUFNLFFBQVEsS0FBSyxZQUFZO0FBRS9CLGNBQU0sV0FBVyxJQUFJO0FBQ3JCLGNBQU0saUJBQWlCLFNBQVMsV0FBVyxLQUFLLGFBQWEsUUFBUSxJQUFJLEtBQUs7QUFDOUUsY0FBTSxXQUFXLG1CQUFtQixNQUFNLFFBQVEsWUFBWTtBQUM5RCxjQUFNLFNBQVMsVUFBVSxJQUFJLE9BQU8sS0FBSyxNQUFNLE1BQU0sT0FBTyxDQUFDLElBQUksSUFBSSxJQUFJO0FBQ3pFLGNBQU0sT0FBTyxLQUFLLElBQUksU0FBUyxLQUFLLElBQUksU0FBUyxXQUFXLE1BQU0sQ0FBQztBQUNuRSxjQUFNLEtBQUssT0FBTyxRQUFRO0FBQzFCLGNBQU0sS0FBSyxRQUFTLFVBQVUsU0FBUyxVQUFVLFdBQVk7QUFDN0QsZ0JBQVEsS0FBSyxFQUFFLEdBQUcsSUFBSSxHQUFHLElBQUksS0FBSyxDQUFDO0FBRW5DLFlBQUksWUFBWSxNQUFNLFdBQVcsU0FBUyw2QkFBNkI7QUFDdkUsWUFBSSxVQUFVO0FBQ2QsWUFBSSxJQUFJLElBQUksSUFBSSxLQUFLLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDbkMsWUFBSSxLQUFLO0FBQUEsTUFDWDtBQUdBLFVBQUksY0FBYyxNQUFNLFdBQVcsU0FDL0IsTUFBTSxPQUFPLGtCQUNYLFlBQ0EsWUFDRjtBQUNKLFVBQUksWUFBWTtBQUNoQixVQUFJLGNBQWMsSUFBSTtBQUN0QixVQUFJLGFBQWE7QUFDakIsVUFBSSxVQUFVO0FBQ2QsWUFBTSxZQUFZLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxJQUFLLGFBQWEsTUFBTyxHQUFHLENBQUM7QUFDdEUsZUFBUyxJQUFJLEdBQUcsSUFBSSxRQUFRLFFBQVEsS0FBSztBQUN2QyxZQUFJLE9BQU87QUFDWCxZQUFJLFFBQVE7QUFDWixpQkFBUyxJQUFJLENBQUMsV0FBVyxLQUFLLFdBQVcsS0FBSztBQUM1QyxnQkFBTSxNQUFNLElBQUk7QUFDaEIsY0FBSSxPQUFPLEtBQUssTUFBTSxRQUFRLFFBQVE7QUFDcEMsb0JBQVEsUUFBUSxHQUFHLEVBQUU7QUFDckI7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUNBLGNBQU0sT0FBTyxPQUFPO0FBQ3BCLFlBQUksTUFBTSxFQUFHLEtBQUksT0FBTyxRQUFRLENBQUMsRUFBRSxHQUFHLElBQUk7QUFBQSxZQUNyQyxLQUFJLE9BQU8sUUFBUSxDQUFDLEVBQUUsR0FBRyxJQUFJO0FBQUEsTUFDcEM7QUFDQSxVQUFJLE9BQU87QUFDWCxVQUFJLGFBQWE7QUFHakIsVUFBSSxRQUFRLE9BQU8sUUFBUSxLQUFLO0FBQzlCLGNBQU0sT0FBTztBQUNiLGNBQU0sT0FBTztBQUNiLGNBQU0sS0FBSyxPQUFPLFFBQVEsT0FBTztBQUNqQyxjQUFNLEtBQUssT0FBTztBQUNsQixZQUFJLFlBQVk7QUFDaEIsWUFBSSxjQUFjO0FBQ2xCLFlBQUksWUFBWTtBQUNoQixZQUFJLFVBQVU7QUFDZCxZQUFJLFVBQVUsSUFBSSxJQUFJLE1BQU0sTUFBTSxDQUFDO0FBQ25DLFlBQUksS0FBSztBQUNULFlBQUksT0FBTztBQUVYLGNBQU0sTUFBTSxLQUFLLE9BQU87QUFDeEIsY0FBTSxNQUFNLEtBQUssT0FBTztBQUN4QixjQUFNLFFBQVE7QUFDZCxjQUFNLFFBQVEsSUFBSSxxQkFBcUIsS0FBSyxLQUFLLEdBQUcsS0FBSyxLQUFLLFFBQVEsR0FBRztBQUN6RSxjQUFNLGFBQWEsR0FBRyxTQUFTO0FBQy9CLGNBQU0sYUFBYSxNQUFNLE1BQU0sT0FBTyxTQUFTO0FBQy9DLGNBQU0sYUFBYSxHQUFHLGVBQWU7QUFDckMsWUFBSSxZQUFZO0FBQ2hCLFlBQUksVUFBVTtBQUNkLFlBQUksSUFBSSxLQUFLLEtBQUssUUFBUSxLQUFLLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDN0MsWUFBSSxLQUFLO0FBRVQsWUFBSSxxQkFBcUIsTUFBTSxRQUFRLFNBQVMsS0FBSyxDQUFDLE1BQU0sT0FBTyxpQkFBaUI7QUFDbEYsZ0JBQU0sYUFBYyxNQUFNLE9BQU8sT0FBUTtBQUN6QyxnQkFBTSxLQUFLLE1BQU0sS0FBSyxJQUFJLGFBQWEsS0FBSyxLQUFLLENBQUMsSUFBSTtBQUN0RCxnQkFBTSxVQUFVLEtBQUssSUFBSSxhQUFhLEtBQUssS0FBSyxDQUFDLElBQUk7QUFDckQsY0FBSSxTQUFTO0FBQ1gsZ0JBQUksWUFBWTtBQUNoQixnQkFBSSxjQUFjO0FBQ2xCLGdCQUFJLFlBQVk7QUFDaEIsZ0JBQUksVUFBVTtBQUNkLGdCQUFJLElBQUksSUFBSSxLQUFLLEtBQUssR0FBRyxLQUFLLEtBQUssQ0FBQztBQUNwQyxnQkFBSSxLQUFLO0FBQ1QsZ0JBQUksT0FBTztBQUFBLFVBQ2I7QUFBQSxRQUNGO0FBQ0EsWUFBSSxPQUFPO0FBQ1gsWUFBSSxZQUFZO0FBQ2hCLFlBQUksWUFBWTtBQUNoQixZQUFJLFNBQVMsZ0JBQWdCLEtBQUssS0FBSyxDQUFDO0FBQUEsTUFDMUM7QUFFQSxVQUFJLFFBQVE7QUFBQSxJQUNkO0FBQUEsSUFFUSxhQUFhLEtBQStCLEdBQVcsR0FBVyxPQUFpQztBQUN6RyxZQUFNLE9BQU8sSUFBSSxNQUFNLEtBQUs7QUFDNUIsWUFBTSxPQUFPO0FBQ2IsWUFBTSxRQUFRLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxJQUFJLElBQUksSUFBSSxDQUFDO0FBQ2pELFlBQU0sUUFBUTtBQUNkLFlBQU0sUUFBUSxRQUFRLFFBQVE7QUFDOUIsWUFBTSxRQUFRLEtBQUssSUFBSSxJQUFJLElBQUksT0FBTyxJQUFJO0FBQzFDLFlBQU0sUUFBUSxLQUFLLElBQUksSUFBSSxJQUFJLFFBQVEsRUFBRTtBQUd6QyxVQUFJLEtBQUs7QUFDVCxVQUFJLE9BQU87QUFDWCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksU0FBUyw4REFBb0QsTUFBTSxFQUFFO0FBRXpFLFlBQU0sV0FBVyxJQUFJLHFCQUFxQixNQUFNLE9BQU8sT0FBTyxPQUFPLEtBQUs7QUFDMUUsZUFBUyxhQUFhLEdBQUcsU0FBUztBQUNsQyxlQUFTLGFBQWEsTUFBTSxTQUFTO0FBQ3JDLGVBQVMsYUFBYSxLQUFLLFNBQVM7QUFDcEMsZUFBUyxhQUFhLE1BQU0sU0FBUztBQUNyQyxlQUFTLGFBQWEsR0FBRyxTQUFTO0FBQ2xDLFVBQUksWUFBWTtBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJLFVBQVUsTUFBTSxPQUFPLE9BQU8sT0FBTyxDQUFDO0FBQzFDLFVBQUksS0FBSztBQUdULFlBQU0sV0FBVyxxQkFBcUIsTUFBTSxRQUFRLFFBQVE7QUFDNUQsWUFBTSxVQUFVLFdBQ1o7QUFBQSxRQUNFLE1BQU0sT0FBTztBQUFBLFFBQ2IsTUFBTSxPQUFPO0FBQUEsUUFDYixNQUFNLE9BQU87QUFBQSxRQUNiLE1BQU0sT0FBTztBQUFBLE1BQ2YsSUFDQTtBQUNKLFlBQU0sVUFBVyxVQUFVLE9BQVEsUUFBUTtBQUMzQyxZQUFNLFlBQVksQ0FBQyxNQUFNLE1BQU0sTUFBTSxNQUFNLElBQUk7QUFFL0MsaUJBQVcsUUFBUSxXQUFXO0FBQzVCLGNBQU0sS0FBSyxPQUFPLE9BQU87QUFFekIsWUFBSSxjQUFjO0FBQ2xCLFlBQUksWUFBWTtBQUNoQixZQUFJLFlBQVksQ0FBQyxHQUFHLENBQUMsQ0FBQztBQUN0QixZQUFJLFVBQVU7QUFDZCxZQUFJLE9BQU8sSUFBSSxLQUFLO0FBQ3BCLFlBQUksT0FBTyxJQUFJLFFBQVEsS0FBSztBQUM1QixZQUFJLE9BQU87QUFDWCxZQUFJLFlBQVksQ0FBQyxDQUFDO0FBR2xCLFlBQUksWUFBWTtBQUNoQixZQUFJLFNBQVMsS0FBSyxVQUFVLEtBQUssUUFBUSxHQUFHLEdBQUcsUUFBUSxDQUFDO0FBQUEsTUFDMUQ7QUFFQSxVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksVUFBVTtBQUNkLFVBQUksVUFBVSxNQUFNLE9BQU8sT0FBTyxPQUFPLENBQUM7QUFDMUMsVUFBSSxPQUFPO0FBR1gsVUFBSSxPQUFPO0FBQ1gsVUFBSSxZQUFZO0FBQ2hCLFVBQUksWUFBWSxXQUFXLElBQUksWUFBWTtBQUMzQyxVQUFJO0FBQUEsUUFDRixXQUFXLElBQUksY0FBYyxLQUFLLE1BQU0sT0FBTyxDQUFDLFNBQVMsY0FBYyxLQUFLLE1BQU0sT0FBTyxDQUFDO0FBQUEsUUFDMUYsT0FBTztBQUFBLFFBQ1A7QUFBQSxNQUNGO0FBR0EsV0FBSyxxQkFBcUIsS0FBSyxNQUFNLE9BQU8sT0FBTyxPQUFPLEdBQUcsQ0FBQztBQUM5RCxZQUFNLE9BQU87QUFDYixZQUFNLE9BQU8sUUFBUSxRQUFRO0FBRzdCLFVBQUksY0FBYztBQUNsQixVQUFJLFVBQVU7QUFDZCxVQUFJLE9BQU8sTUFBTSxJQUFJO0FBQ3JCLFVBQUksT0FBTyxPQUFPLE9BQU8sSUFBSTtBQUM3QixVQUFJLE9BQU87QUFFWCxVQUFJLE9BQU87QUFDWCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksZUFBZTtBQUNuQixVQUFJLFNBQVMsUUFBUSxPQUFPLEdBQUcsUUFBUSxDQUFDO0FBQ3hDLFVBQUksU0FBUyxTQUFTLE9BQU8sR0FBRyxJQUFJO0FBQ3BDLFVBQUksU0FBUyxRQUFRLE9BQU8sR0FBRyxRQUFRLFFBQVEsQ0FBQztBQUVoRCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxlQUFlO0FBQ25CLFVBQUksU0FBUyx1Q0FBa0MsT0FBTyxRQUFRLEtBQUssUUFBUSxRQUFRLENBQUM7QUFFcEYsWUFBTSxXQUFXO0FBQ2pCLFlBQU0sYUFBYSxNQUFNLGlCQUFpQixTQUFTLGNBQWM7QUFDakUsWUFBTSxVQUFVLGFBQWEsSUFBSTtBQUdqQyxlQUFTLElBQUksR0FBRyxJQUFJLElBQUksS0FBSztBQUMzQixjQUFNLE9BQVEsSUFBSSxLQUFNO0FBQ3hCLGNBQU0sUUFBUSxXQUNWO0FBQUEsVUFDRSxNQUFNLE9BQU87QUFBQSxVQUNiLE1BQU0sT0FBTztBQUFBLFVBQ2IsTUFBTSxPQUFPO0FBQUEsVUFDYjtBQUFBLFFBQ0YsSUFDQTtBQUNKLGNBQU0sU0FBUyxRQUFRLFVBQVUsSUFBSSxJQUFJLElBQUk7QUFDN0MsY0FBTSxLQUFLLE9BQVEsT0FBTyxXQUFZO0FBQ3RDLGNBQU0sS0FBSyxPQUFRLFNBQVMsUUFBUyxRQUFRO0FBRzdDLFlBQUksY0FBYztBQUNsQixZQUFJLFlBQVk7QUFDaEIsWUFBSSxVQUFVO0FBQ2QsWUFBSSxPQUFPLElBQUksS0FBSyxDQUFDO0FBQ3JCLFlBQUksT0FBTyxJQUFJLEtBQUssQ0FBQztBQUNyQixZQUFJLE9BQU87QUFFWCxZQUFJLFlBQVk7QUFDaEIsWUFBSSxVQUFVO0FBQ2QsWUFBSSxJQUFJLElBQUksSUFBSSxLQUFLLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDbkMsWUFBSSxLQUFLO0FBQUEsTUFDWDtBQUdBLFVBQUksY0FBYyxNQUFNLFdBQVcsU0FBUyxZQUFZO0FBQ3hELFVBQUksWUFBWTtBQUNoQixVQUFJLFlBQVksTUFBTSxXQUFXLFNBQVMsQ0FBQyxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUM7QUFDckQsVUFBSSxjQUFjLElBQUk7QUFDdEIsVUFBSSxhQUFhO0FBQ2pCLFVBQUksVUFBVTtBQUNkLGVBQVMsSUFBSSxHQUFHLEtBQUssS0FBSyxLQUFLO0FBQzdCLGNBQU0sT0FBUSxJQUFJLE1BQU87QUFDekIsY0FBTSxTQUFTO0FBQUEsVUFDYixNQUFNLE9BQU87QUFBQSxVQUNiLE1BQU0sT0FBTztBQUFBLFVBQ2IsTUFBTSxPQUFPO0FBQUEsVUFDYjtBQUFBLFFBQ0Y7QUFDQSxjQUFNLEtBQUssT0FBUSxPQUFPLFdBQVk7QUFDdEMsY0FBTSxLQUFLLE9BQVEsU0FBUyxRQUFTLFFBQVE7QUFDN0MsWUFBSSxNQUFNLEVBQUcsS0FBSSxPQUFPLElBQUksRUFBRTtBQUFBLFlBQ3pCLEtBQUksT0FBTyxJQUFJLEVBQUU7QUFBQSxNQUN4QjtBQUNBLFVBQUksT0FBTztBQUNYLFVBQUksWUFBWSxDQUFDLENBQUM7QUFDbEIsVUFBSSxhQUFhO0FBQ2pCLFVBQUksUUFBUTtBQUFBLElBQ2Q7QUFBQSxJQUVRLGNBQWMsS0FBK0IsR0FBVyxHQUFXLE9BQWlDO0FBQzFHLFlBQU0sS0FBSyxJQUFJO0FBQ2YsWUFBTSxLQUFLLElBQUk7QUFDZixZQUFNLFNBQVMsS0FBSyxJQUFJLEdBQUcsQ0FBQyxJQUFJO0FBQ2hDLFdBQUssbUJBQW1CLEVBQUUsSUFBSSxJQUFJLFFBQVEsT0FBTztBQUVqRCxVQUFJLEtBQUs7QUFFVCxVQUFJLFVBQVU7QUFDZCxVQUFJLElBQUksSUFBSSxJQUFJLFFBQVEsR0FBRyxLQUFLLEtBQUssQ0FBQztBQUN0QyxVQUFJLFlBQVk7QUFDaEIsVUFBSSxLQUFLO0FBQ1QsVUFBSSxLQUFLO0FBQ1QsVUFBSSxLQUFLO0FBR1QsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixpQkFBVyxRQUFRLENBQUMsTUFBTSxNQUFNLENBQUcsR0FBRztBQUNwQyxZQUFJLFVBQVU7QUFDZCxZQUFJLElBQUksSUFBSSxJQUFJLFNBQVMsTUFBTSxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQzdDLFlBQUksT0FBTztBQUFBLE1BQ2I7QUFDQSxVQUFJLFVBQVU7QUFDZCxVQUFJLE9BQU8sS0FBSyxRQUFRLEVBQUU7QUFDMUIsVUFBSSxPQUFPLEtBQUssUUFBUSxFQUFFO0FBQzFCLFVBQUksT0FBTyxJQUFJLEtBQUssTUFBTTtBQUMxQixVQUFJLE9BQU8sSUFBSSxLQUFLLE1BQU07QUFDMUIsVUFBSSxPQUFPO0FBR1gsWUFBTSxVQUFVLEtBQUssTUFBTSxRQUFRLFFBQVEsU0FBUztBQUNwRCxZQUFNLFVBQVUsS0FBSyxNQUFNLFFBQVEsUUFBUSxTQUFTO0FBQ3BELFlBQU0sVUFBVSxNQUFNLFFBQVEsYUFBYTtBQUMzQyxZQUFNLGFBQWEsS0FBSyxNQUFNLE1BQU0sUUFBUSxPQUFPLE1BQU0sUUFBUSxLQUFLO0FBQ3RFLFlBQU0sUUFBUSxNQUFNLGlCQUFpQixTQUFTLGlCQUFpQjtBQUcvRCxZQUFNLFlBQVksS0FBSyxJQUFJLEdBQUcsYUFBYSxPQUFPLEtBQUssSUFBSSxHQUFHLE9BQU8sTUFBTSxRQUFRLFVBQVUsSUFBSSxDQUFDO0FBQ2xHLFlBQU0sV0FBVyxNQUFPLE1BQU0sUUFBUSxXQUFXLE1BQU87QUFHeEQsWUFBTSxhQUFhLEtBQUssSUFBSSxJQUFJLE9BQU8sWUFBWSxRQUFRLFFBQVE7QUFDbkUsWUFBTSxTQUFTLFVBQVUsT0FBTyxZQUFZO0FBQzVDLFlBQU0sV0FBVyxJQUFJLHFCQUFxQixJQUFJLElBQUksR0FBRyxJQUFJLElBQUksTUFBTTtBQUNuRSxlQUFTLGFBQWEsR0FBRyx1QkFBdUIsV0FBVyxRQUFRLENBQUMsQ0FBQyxHQUFHO0FBQ3hFLGVBQVMsYUFBYSxNQUFNLHdCQUF3QixhQUFhLE1BQU0sUUFBUSxDQUFDLENBQUMsR0FBRztBQUNwRixlQUFTLGFBQWEsS0FBSyx1QkFBdUIsYUFBYSxNQUFNLFFBQVEsQ0FBQyxDQUFDLEdBQUc7QUFDbEYsZUFBUyxhQUFhLEdBQUcsa0JBQWtCO0FBQzNDLFVBQUksWUFBWTtBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJLElBQUksSUFBSSxJQUFJLFFBQVEsR0FBRyxLQUFLLEtBQUssQ0FBQztBQUN0QyxVQUFJLEtBQUs7QUFHVCxVQUFJLFlBQVksTUFBTTtBQUNwQixZQUFJLGNBQWMsd0JBQXdCLFlBQVksTUFBTSxRQUFRLENBQUMsQ0FBQztBQUN0RSxZQUFJLFlBQVk7QUFDaEIsY0FBTSxXQUFXLFVBQVUsT0FBTyxZQUFZO0FBQzlDLG1CQUFXLE9BQU8sQ0FBQyxHQUFHLEtBQUssS0FBSyxLQUFLLEtBQUssS0FBSyxNQUFNLEtBQUssS0FBSyxJQUFJLEdBQUc7QUFDcEUsY0FBSSxVQUFVO0FBQ2QsY0FBSSxPQUFPLEtBQUssS0FBSyxJQUFJLEdBQUcsSUFBSSxVQUFVLEtBQUssS0FBSyxJQUFJLEdBQUcsSUFBSSxRQUFRO0FBQ3ZFLGNBQUksT0FBTyxLQUFLLEtBQUssSUFBSSxHQUFHLElBQUksVUFBVSxLQUFLLEtBQUssSUFBSSxHQUFHLElBQUksUUFBUTtBQUN2RSxjQUFJLE9BQU87QUFBQSxRQUNiO0FBQUEsTUFDRjtBQUdBLFlBQU0sZUFBZSxRQUFRLEtBQUs7QUFDbEMsZUFBUyxJQUFJLEdBQUcsSUFBSSxjQUFjLEtBQUs7QUFDckMsY0FBTSxJQUFJLFVBQVUsSUFBSSxNQUFNLEtBQUssTUFBTSxNQUFNLE9BQU8sQ0FBQyxJQUFJLElBQUksSUFBSSxLQUFLO0FBQ3hFLGNBQU0sS0FBSyxPQUFPLEtBQUssSUFBSSxVQUFVLElBQUksR0FBRyxDQUFDLElBQUksUUFBUTtBQUN6RCxjQUFNLEtBQUssS0FBSyxLQUFLLElBQUksQ0FBQyxJQUFJO0FBQzlCLGNBQU0sS0FBSyxLQUFLLEtBQUssSUFBSSxDQUFDLElBQUk7QUFDOUIsWUFBSSxZQUFZLHdCQUF3QixPQUFPLFlBQVksTUFBTSxRQUFRLENBQUMsQ0FBQztBQUMzRSxZQUFJLFVBQVU7QUFDZCxZQUFJLElBQUksSUFBSSxJQUFJLEtBQUssR0FBRyxLQUFLLEtBQUssQ0FBQztBQUNuQyxZQUFJLEtBQUs7QUFBQSxNQUNYO0FBR0EsWUFBTSxXQUFXLHFCQUFxQixNQUFNLFFBQVEsU0FBUztBQUM3RCxZQUFNLE1BQU0sTUFBTSxXQUFXO0FBQzdCLFVBQUksWUFBWSxNQUFNLE1BQU07QUFDMUIsY0FBTSxTQUFTLE1BQU0sT0FBTyxrQkFBa0IsS0FBSyxJQUFJLE1BQU0sT0FBTyxJQUFJLElBQUk7QUFDNUUsY0FBTSxRQUFRLE1BQU0sT0FBTyxrQkFBa0I7QUFDN0MsY0FBTSxLQUFLLEtBQUssS0FBSyxJQUFJLE1BQU0sSUFBSTtBQUNuQyxjQUFNLEtBQUssS0FBSyxLQUFLLElBQUksTUFBTSxJQUFJO0FBQ25DLGNBQU0sS0FBSyxLQUFLLElBQUksSUFBSSxTQUFTLElBQUk7QUFFckMsYUFBSyx5QkFBeUIsRUFBRSxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSyxJQUFJLFNBQVMsT0FBTyxLQUFLO0FBRS9FLFlBQUksS0FBSztBQUNULFlBQUksY0FBYyxLQUFLLElBQUksSUFBSSxNQUFNLFFBQVEsSUFBSTtBQUVqRCxjQUFNLFFBQVEsSUFBSSxxQkFBcUIsSUFBSSxJQUFJLEdBQUcsSUFBSSxJQUFJLEtBQUssR0FBRztBQUNsRSxjQUFNLGFBQWEsR0FBRywwQkFBMEI7QUFDaEQsY0FBTSxhQUFhLE1BQU0sMEJBQTBCO0FBQ25ELGNBQU0sYUFBYSxHQUFHLGtCQUFrQjtBQUN4QyxZQUFJLFlBQVk7QUFDaEIsWUFBSSxVQUFVO0FBQ2QsWUFBSSxJQUFJLElBQUksSUFBSSxLQUFLLEtBQUssR0FBRyxLQUFLLEtBQUssQ0FBQztBQUN4QyxZQUFJLEtBQUs7QUFFVCxjQUFNLFNBQVMsS0FBSyxhQUFhLE1BQU0sT0FBTyxTQUFTLEtBQUssS0FBSyxhQUFhO0FBQzlFLFlBQUksUUFBUTtBQUNWLGNBQUksVUFBVSxRQUFRLEtBQUssSUFBSSxLQUFLLElBQUksS0FBSyxHQUFHLEtBQUssQ0FBQztBQUFBLFFBQ3hELE9BQU87QUFDTCxjQUFJLFlBQVk7QUFDaEIsY0FBSSxVQUFVO0FBQ2QsY0FBSSxJQUFJLElBQUksSUFBSSxLQUFLLEtBQUssR0FBRyxLQUFLLEtBQUssQ0FBQztBQUN4QyxjQUFJLEtBQUs7QUFBQSxRQUNYO0FBR0EsWUFBSSxPQUFPLE1BQU07QUFDZixjQUFJLGNBQWMsTUFBTSxRQUFRLGdCQUFnQixZQUFZO0FBQzVELGNBQUksWUFBWTtBQUNoQixjQUFJLFlBQVksTUFBTSxRQUFRLGdCQUFnQixDQUFDLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQztBQUN6RCxjQUFJLFVBQVU7QUFDZCxjQUFJLElBQUksSUFBSSxJQUFJLEtBQUssSUFBSSxLQUFLLElBQUksTUFBTSxPQUFPLENBQUMsSUFBSSxHQUFHLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDckUsY0FBSSxPQUFPO0FBQ1gsY0FBSSxZQUFZLENBQUMsQ0FBQztBQUVsQixjQUFJLE9BQU87QUFDWCxjQUFJLFlBQVksTUFBTSxRQUFRLGdCQUFnQixZQUFZO0FBQzFELGNBQUksWUFBWTtBQUNoQixjQUFJLFNBQVMsTUFBTSxRQUFRLGdCQUFnQixXQUFXLGNBQWMsSUFBSSxLQUFLLEtBQUssRUFBRTtBQUFBLFFBQ3RGO0FBQ0EsWUFBSSxRQUFRO0FBQUEsTUFDZCxPQUFPO0FBQ0wsYUFBSyx1QkFBdUIsVUFBVTtBQUFBLE1BQ3hDO0FBR0EsVUFBSSxZQUFZO0FBQ2hCLFVBQUksY0FBYyxjQUFjLE9BQU8sWUFBWTtBQUNuRCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxJQUFJLFNBQVMsU0FBUyxTQUFTLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDakQsVUFBSSxLQUFLO0FBQ1QsVUFBSSxPQUFPO0FBR1gsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJLE9BQU8sVUFBVSxJQUFJLE9BQU87QUFDaEMsVUFBSSxPQUFPLFVBQVUsSUFBSSxPQUFPO0FBQ2hDLFVBQUksT0FBTyxTQUFTLFVBQVUsRUFBRTtBQUNoQyxVQUFJLE9BQU8sU0FBUyxVQUFVLEVBQUU7QUFDaEMsVUFBSSxPQUFPO0FBRVgsVUFBSSxPQUFPO0FBQ1gsVUFBSSxZQUFZO0FBQ2hCLFVBQUksWUFBWTtBQUNoQixVQUFJLFNBQVMsYUFBYSxTQUFTLFVBQVUsVUFBVSxFQUFFO0FBRXpELFVBQUksUUFBUTtBQUdaLFVBQUksY0FBYyxNQUFNLFdBQVcsU0FBUyxZQUFZO0FBQ3hELFVBQUksWUFBWTtBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJLElBQUksSUFBSSxJQUFJLFFBQVEsR0FBRyxLQUFLLEtBQUssQ0FBQztBQUN0QyxVQUFJLE9BQU87QUFHWCxVQUFJLE9BQU87QUFDWCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksU0FBUyw4QkFBOEIsSUFBSSxFQUFFO0FBQ2pELFVBQUksUUFBUTtBQUFBLElBQ2Q7QUFBQSxJQUVRLG1CQUFtQixLQUErQixHQUFXLEdBQVcsT0FBaUM7QUFDL0csWUFBTSxPQUFPLElBQUksTUFBTSxLQUFLO0FBQzVCLFlBQU0sT0FBTztBQUNiLFlBQU0sT0FBTztBQUNiLFlBQU0sT0FBTztBQUNiLFlBQU0sUUFBUSxLQUFLLElBQUksSUFBSSxJQUFJLE9BQU8sSUFBSTtBQUMxQyxZQUFNLFFBQVEsS0FBSyxJQUFJLElBQUksSUFBSSxPQUFPLElBQUk7QUFFMUMsV0FBSyxxQkFBcUIsS0FBSyxNQUFNLE1BQU0sT0FBTyxPQUFPLEdBQUcsQ0FBQztBQUU3RCxZQUFNLFdBQVcsTUFBTSxNQUFNLGFBQWEsTUFBTSxNQUFNLFdBQVc7QUFDakUsWUFBTSxTQUFTLE1BQU0sTUFBTSxhQUFhLE1BQU0sTUFBTSxXQUFXO0FBQy9ELFlBQU0sU0FBUztBQUNmLFlBQU0sU0FBUztBQUVmLFVBQUksS0FBSztBQUNULFVBQUksT0FBTztBQUNYLFVBQUksWUFBWTtBQUNoQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxTQUFTLGlEQUE4QyxNQUFNLEVBQUU7QUFDbkUsVUFBSSxZQUFZO0FBQ2hCLFVBQUksWUFBWTtBQUNoQixVQUFJLFNBQVMsZUFBZSxLQUFLLE1BQU0sUUFBUSxDQUFDLFdBQU0sS0FBSyxNQUFNLE1BQU0sQ0FBQyxJQUFJLE9BQU8sT0FBTyxFQUFFO0FBRzVGLFVBQUksWUFBWTtBQUNoQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxlQUFlO0FBQ25CLGlCQUFXLEtBQUssQ0FBQyxHQUFHLEdBQUcsR0FBRyxDQUFDLEdBQUc7QUFDNUIsY0FBTSxLQUFLLFFBQVMsU0FBUyxNQUFNLFNBQVMsVUFBVztBQUN2RCxZQUFJLFNBQVMsR0FBRyxDQUFDLFVBQU8sT0FBTyxHQUFHLEVBQUU7QUFBQSxNQUN0QztBQUdBLFVBQUksZUFBZTtBQUNuQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxTQUFTLE9BQU8sS0FBSyxNQUFNLFFBQVEsQ0FBQyxJQUFJLE1BQU0sT0FBTyxRQUFRLENBQUM7QUFDbEUsVUFBSSxZQUFZO0FBQ2hCLFVBQUksU0FBUyxPQUFPLEtBQUssTUFBTSxNQUFNLE1BQU0sVUFBVSxDQUFDLElBQUksT0FBTyxRQUFRLEtBQUssT0FBTyxRQUFRLENBQUM7QUFDOUYsVUFBSSxZQUFZO0FBQ2hCLFVBQUksU0FBUyxPQUFPLEtBQUssTUFBTSxNQUFNLENBQUMsSUFBSSxPQUFPLE9BQU8sT0FBTyxRQUFRLENBQUM7QUFFeEUsWUFBTSxhQUFhLE1BQU0saUJBQWlCLFNBQVMsZUFBZTtBQUNsRSxZQUFNLGNBQWMsYUFBYSxPQUFPLFNBQVMsTUFBTSxNQUFNLE1BQU0sY0FBYztBQUdqRixVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksWUFBWSxDQUFDLEdBQUcsQ0FBQyxDQUFDO0FBQ3RCLFVBQUksVUFBVTtBQUNkLGVBQVMsSUFBSSxHQUFHLEtBQUssS0FBSyxLQUFLO0FBQzdCLGNBQU0sSUFBSSxXQUFZLElBQUksT0FBUSxTQUFTO0FBQzNDLGNBQU0sRUFBRSxRQUFRLElBQUksdUJBQXVCLE1BQU0sUUFBUSxDQUFDO0FBQzFELGNBQU0sS0FBSyxPQUFRLElBQUksTUFBTztBQUM5QixjQUFNLEtBQUssUUFBUyxTQUFTLEtBQUssSUFBSSxRQUFRLE9BQU8sTUFBTSxTQUFTLFVBQVc7QUFDL0UsWUFBSSxNQUFNLEVBQUcsS0FBSSxPQUFPLElBQUksRUFBRTtBQUFBLFlBQ3pCLEtBQUksT0FBTyxJQUFJLEVBQUU7QUFBQSxNQUN4QjtBQUNBLFVBQUksT0FBTztBQUNYLFVBQUksWUFBWSxDQUFDLENBQUM7QUFHbEIsVUFBSSxjQUFjLE1BQU0sV0FBVyxTQUFTLFlBQVk7QUFDeEQsVUFBSSxZQUFZO0FBQ2hCLFVBQUksY0FBYyxJQUFJO0FBQ3RCLFVBQUksYUFBYTtBQUNqQixVQUFJLFVBQVU7QUFDZCxVQUFJLFFBQVEsT0FBTyxRQUFRO0FBQzNCLFVBQUksUUFBUSxPQUFPLFFBQVE7QUFDM0IsVUFBSSxVQUFVO0FBRWQsZUFBUyxJQUFJLEdBQUcsS0FBSyxLQUFLLEtBQUs7QUFDN0IsY0FBTSxJQUFJLFdBQVksSUFBSSxPQUFRLFNBQVM7QUFDM0MsY0FBTSxFQUFFLFVBQVUsV0FBVyxJQUFJLHVCQUF1QixNQUFNLFFBQVEsQ0FBQztBQUN2RSxjQUFNLFFBQVEsV0FBVyxVQUFVLElBQUksT0FBTyxLQUFLLE1BQU0sTUFBTSxPQUFPLENBQUMsSUFBSSxJQUFJLElBQUk7QUFDbkYsY0FBTSxVQUFVLEtBQUssSUFBSSxRQUFRLEtBQUssSUFBSSxRQUFRLEtBQUssQ0FBQztBQUN4RCxjQUFNLEtBQUssT0FBUSxJQUFJLE1BQU87QUFDOUIsY0FBTSxLQUFLLFFBQVMsU0FBUyxZQUFZLFNBQVMsVUFBVztBQUM3RCxZQUFJLE1BQU0sRUFBRyxLQUFJLE9BQU8sSUFBSSxFQUFFO0FBQUEsWUFDekIsS0FBSSxPQUFPLElBQUksRUFBRTtBQUV0QixZQUFJLGFBQWEsU0FBUztBQUN4QixvQkFBVTtBQUNWLGtCQUFRO0FBQ1Isa0JBQVE7QUFBQSxRQUNWO0FBQUEsTUFDRjtBQUNBLFVBQUksT0FBTztBQUNYLFVBQUksYUFBYTtBQUdqQixVQUFJLFVBQVUsUUFBUSxNQUFNLE1BQU0sZUFBZSxJQUFJO0FBQ25ELFlBQUksY0FBYyxNQUFNLFdBQVcsU0FBUyxZQUFZO0FBQ3hELFlBQUksWUFBWTtBQUNoQixZQUFJLFVBQVU7QUFDZCxZQUFJLElBQUksT0FBTyxPQUFPLEtBQUssS0FBSyxJQUFJLE1BQU0sT0FBTyxDQUFDLElBQUksR0FBRyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ3ZFLFlBQUksT0FBTztBQUNYLFlBQUksT0FBTztBQUNYLFlBQUksWUFBWSxNQUFNLFdBQVcsU0FBUyxZQUFZO0FBQ3RELFlBQUksWUFBWTtBQUNoQixZQUFJO0FBQUEsVUFDRixNQUFNLE9BQU8sY0FBYyxnQkFBZ0I7QUFBQSxVQUMzQyxLQUFLLElBQUksT0FBTyxRQUFRLElBQUksS0FBSyxJQUFJLE9BQU8sSUFBSSxLQUFLLENBQUM7QUFBQSxVQUN0RCxLQUFLLElBQUksT0FBTyxJQUFJLFFBQVEsRUFBRTtBQUFBLFFBQ2hDO0FBQUEsTUFDRjtBQUdBLFVBQUksUUFBUSxPQUFPLFFBQVEsS0FBSztBQUM5QixjQUFNLE9BQU87QUFDYixjQUFNLEtBQUssT0FBTztBQUNsQixjQUFNLEtBQUssT0FBTztBQUNsQixZQUFJLFlBQVk7QUFDaEIsWUFBSSxjQUFjO0FBQ2xCLFlBQUksWUFBWTtBQUNoQixZQUFJLFVBQVU7QUFDZCxZQUFJLFVBQVUsSUFBSSxJQUFJLE1BQU0sTUFBTSxDQUFDO0FBQ25DLFlBQUksS0FBSztBQUNULFlBQUksT0FBTztBQUVYLGNBQU0sTUFBTSxLQUFLLE9BQU87QUFDeEIsY0FBTSxNQUFNLEtBQUssT0FBTztBQUN4QixjQUFNLFFBQVEsTUFBTSxNQUFNLEtBQUssSUFBSSxNQUFNLE9BQU8sR0FBRztBQUNuRCxZQUFJLGNBQWMsd0JBQXdCLE9BQU8sUUFBUSxLQUFLLFFBQVEsQ0FBQyxDQUFDO0FBQ3hFLFlBQUksWUFBWTtBQUNoQixZQUFJLFVBQVU7QUFDZCxZQUFJLElBQUksS0FBSyxLQUFLLEtBQUssUUFBUSxLQUFLLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDbEQsWUFBSSxPQUFPO0FBRVgsWUFBSSxZQUFZO0FBQ2hCLFlBQUksVUFBVTtBQUNkLFlBQUksSUFBSSxLQUFLLEtBQUssR0FBRyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ25DLFlBQUksS0FBSztBQUVULFlBQUksT0FBTztBQUNYLFlBQUksWUFBWTtBQUNoQixZQUFJLFlBQVk7QUFDaEIsWUFBSSxTQUFTLGlCQUFpQixLQUFLLEtBQUssQ0FBQztBQUFBLE1BQzNDO0FBRUEsVUFBSSxRQUFRO0FBQUEsSUFDZDtBQUFBLEVBQ0Y7OztBQzE1QkEsTUFBTSxXQUFXO0FBRWpCLE1BQU0sZUFBeUI7QUFBQSxJQUM3QixlQUFlO0FBQUEsSUFDZixRQUFRO0FBQUEsSUFDUixPQUFPO0FBQUEsSUFDUCxrQkFBa0IsQ0FBQztBQUFBLElBQ25CLFVBQVUsQ0FBQztBQUFBLElBQ1gsY0FBYyxDQUFDO0FBQUEsSUFDZixtQkFBbUI7QUFBQSxFQUNyQjtBQUVBLFdBQVMsb0JBQW9CLE1BQStCO0FBQzFELFlBQVEsTUFBTTtBQUFBLE1BQ1osS0FBSztBQUNILGVBQU87QUFBQSxNQUNULEtBQUs7QUFDSCxlQUFPO0FBQUEsTUFDVCxLQUFLO0FBQ0gsZUFBTztBQUFBLE1BQ1QsS0FBSztBQUNILGVBQU87QUFBQSxNQUNUO0FBQ0UsZUFBTztBQUFBLElBQ1g7QUFBQSxFQUNGO0FBRUEsTUFBTSxrQkFBTixNQUFzQjtBQUFBLElBQ1o7QUFBQSxJQUNBLE9BQWlCLGdCQUFnQixZQUFZO0FBQUEsSUFFN0MsU0FBc0I7QUFBQSxJQUN0QixXQUFxQjtBQUFBLElBQ3JCLGFBQTJCO0FBQUEsSUFDM0IsV0FBbUIsYUFBYSxDQUFDLEVBQUU7QUFBQSxJQUNuQyxrQkFBaUM7QUFBQSxJQUVqQyxVQUEyQixFQUFFLFNBQVMsSUFBSSxZQUFZLElBQUk7QUFBQSxJQUMxRCxTQUF5QixFQUFFLGFBQWEsR0FBSyxnQkFBZ0IsS0FBSyxZQUFZLEdBQUc7QUFBQSxJQUNqRixVQUEyQjtBQUFBLE1BQ2pDLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLFlBQVk7QUFBQSxNQUNaLFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxJQUNqQjtBQUFBLElBQ1EsUUFBOEIsRUFBRSxZQUFZLElBQUksVUFBVSxJQUFJLGFBQWEsR0FBRztBQUFBLElBRTlFO0FBQUEsSUFDQSxZQUFZO0FBQUEsSUFDWixlQUFlO0FBQUE7QUFBQSxJQUNmLFVBQVU7QUFBQSxJQUNWLFNBQVM7QUFBQSxJQUNULFlBQVk7QUFBQSxJQUNaLGVBQWU7QUFBQTtBQUFBLElBR2YsZUFBZSxTQUFTLGVBQWUsZUFBZTtBQUFBLElBQ3RELFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFBQSxJQUM5QyxpQkFBaUIsU0FBUyxlQUFlLGlCQUFpQjtBQUFBLElBQzFELFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFBQSxJQUM5QyxhQUFhLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFDbEQsVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUFBLElBQzVDLFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUM1QyxVQUFVLFNBQVMsZUFBZSxVQUFVO0FBQUEsSUFDNUMsYUFBYSxTQUFTLGVBQWUsYUFBYTtBQUFBLElBQ2xELFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFBQSxJQUM5QyxZQUFZLFNBQVMsZUFBZSxZQUFZO0FBQUEsSUFDaEQsWUFBWSxTQUFTLGVBQWUsWUFBWTtBQUFBLElBQ2hELFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFBQSxJQUM5QyxpQkFBaUIsU0FBUyxlQUFlLGtCQUFrQjtBQUFBLElBQzNELGFBQWEsU0FBUyxlQUFlLGNBQWM7QUFBQSxJQUNuRCxVQUFVLFNBQVMsZUFBZSxVQUFVO0FBQUEsSUFDNUMsZUFBZSxTQUFTLGVBQWUsZUFBZTtBQUFBLElBQ3RELFlBQVksU0FBUyxlQUFlLFlBQVk7QUFBQSxJQUNoRCxnQkFBZ0IsU0FBUyxlQUFlLGlCQUFpQjtBQUFBLElBQ3pELGFBQWEsU0FBUyxlQUFlLGFBQWE7QUFBQSxJQUNsRCxhQUFhLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFDbEQsYUFBYSxTQUFTLGVBQWUsYUFBYTtBQUFBLElBQ2xELGFBQWEsU0FBUyxlQUFlLGFBQWE7QUFBQSxJQUNsRCxhQUFhLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFDbEQsY0FBYyxTQUFTLGVBQWUsY0FBYztBQUFBLElBQ3BELGlCQUFpQixTQUFTLGVBQWUsa0JBQWtCO0FBQUEsSUFDM0Qsb0JBQW9CLFNBQVMsZUFBZSxxQkFBcUI7QUFBQSxJQUNqRSxjQUFjLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDcEQsYUFBYSxTQUFTLGVBQWUsYUFBYTtBQUFBLElBQ2xELFlBQVksU0FBUyxlQUFlLGFBQWE7QUFBQSxJQUNqRCxnQkFBZ0IsU0FBUyxlQUFlLGdCQUFnQjtBQUFBLElBQ3hELGFBQWEsU0FBUyxlQUFlLGFBQWE7QUFBQSxJQUNsRCxZQUFZLFNBQVMsZUFBZSxZQUFZO0FBQUEsSUFDaEQsY0FBYyxTQUFTLGVBQWUsY0FBYztBQUFBLElBRTVELGNBQWM7QUFDWixXQUFLLFdBQVcsSUFBSSxvQkFBb0IsS0FBSyxVQUFVLEtBQUssVUFBVTtBQUN0RSxXQUFLLGlCQUFpQjtBQUFBLFFBQ3BCLEtBQUssVUFBVTtBQUFBLFFBQ2YsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSyxLQUFLO0FBQUEsTUFDWjtBQUVBLFdBQUssV0FBVztBQUNoQixXQUFLLHFCQUFxQjtBQUMxQixXQUFLLEtBQUssVUFBVTtBQUFBLElBQ3RCO0FBQUEsSUFFQSxNQUFjLFlBQTJCO0FBQ3ZDLFlBQU0sUUFBUSxJQUFJO0FBQUEsUUFDaEIsTUFBTSxRQUFRO0FBQUEsUUFDZCxTQUFTLE9BQU8sT0FBTyxNQUFNLE1BQU0sTUFBUztBQUFBLFFBQzVDLEtBQUssWUFBWTtBQUFBLE1BQ25CLENBQUM7QUFDRCxXQUFLLFNBQVMsT0FBTztBQUNyQixXQUFLLFNBQVM7QUFDZCxXQUFLLGlCQUFpQjtBQUV0Qix1QkFBaUIsT0FBTyxFQUFFLENBQUMsUUFBUSxHQUFHLEtBQUssS0FBSyxJQUFJLEVBQUUsWUFBWSxNQUFPLEtBQUssU0FBUyxDQUFDO0FBQ3hGLFdBQUssWUFBWSxZQUFZLElBQUk7QUFDakMsNEJBQXNCLENBQUMsUUFBUSxLQUFLLEtBQUssR0FBRyxDQUFDO0FBQUEsSUFDL0M7QUFBQSxJQUVBLE1BQWMsY0FBNkI7QUFDekMsVUFBSTtBQUNGLGNBQU0sTUFBTSxNQUFNLFVBQTZCLFVBQVUsWUFBWTtBQUNyRSxZQUFJLE9BQU8sT0FBTyxRQUFRLFVBQVU7QUFDbEMsZUFBSyxPQUFPO0FBQUEsWUFDVixHQUFHLGdCQUFnQixZQUFZO0FBQUEsWUFDL0IsR0FBRztBQUFBLFlBQ0gsUUFBUSxPQUFPLFNBQVMsSUFBSSxNQUFNLElBQUksT0FBTyxJQUFJLE1BQU0sSUFBSTtBQUFBLFlBQzNELE9BQU8sT0FBTyxTQUFTLElBQUksS0FBSyxJQUFJLE9BQU8sSUFBSSxLQUFLLElBQUk7QUFBQSxZQUN4RCxrQkFBa0IsTUFBTSxRQUFRLElBQUksZ0JBQWdCLElBQUksSUFBSSxtQkFBbUIsQ0FBQztBQUFBLFlBQ2hGLFVBQVUsSUFBSSxZQUFZLE9BQU8sSUFBSSxhQUFhLFdBQVcsSUFBSSxXQUFXLENBQUM7QUFBQSxZQUM3RSxjQUFjLE1BQU0sUUFBUSxJQUFJLFlBQVksSUFBSSxJQUFJLGVBQWUsQ0FBQztBQUFBLFlBQ3BFLG1CQUFtQixRQUFRLElBQUksaUJBQWlCO0FBQUEsVUFDbEQ7QUFBQSxRQUNGO0FBQUEsTUFDRixRQUFRO0FBQ04sYUFBSyxPQUFPLGdCQUFnQixZQUFZO0FBQUEsTUFDMUM7QUFBQSxJQUNGO0FBQUEsSUFFUSxjQUFvQjtBQUMxQixXQUFLLFVBQVUsVUFBVSxLQUFLLElBQUk7QUFBQSxJQUNwQztBQUFBLElBRVEsWUFBd0I7QUFDOUIsYUFBTyxhQUFhLEtBQUssQ0FBQyxNQUFNLEVBQUUsT0FBTyxLQUFLLFFBQVEsS0FBSyxhQUFhLENBQUM7QUFBQSxJQUMzRTtBQUFBLElBRVEsaUJBQWlCLFFBQTRCO0FBQ25ELFVBQUksV0FBVyxFQUFHLFFBQU87QUFDekIsVUFBSSxXQUFXLEVBQUcsUUFBTyxLQUFLLEtBQUssaUJBQWlCLFNBQVMsVUFBVTtBQUN2RSxhQUFPLEtBQUssS0FBSyxpQkFBaUIsU0FBUyxVQUFVO0FBQUEsSUFDdkQ7QUFBQSxJQUVRLGlCQUF5QjtBQUMvQixhQUFPLGFBQWEsT0FBTyxDQUFDLE1BQU07QUFDaEMsY0FBTSxJQUFJLEtBQUssS0FBSyxTQUFTLEVBQUUsRUFBRTtBQUNqQyxlQUFPLFFBQVEsR0FBRyxlQUFlLEdBQUcsb0JBQW9CO0FBQUEsTUFDMUQsQ0FBQyxFQUFFO0FBQUEsSUFDTDtBQUFBLElBRVEsdUJBQTZCO0FBQ25DLGFBQU8sT0FBTztBQUFBLFFBQ1osT0FBTztBQUFBLFVBQ0wsUUFBUSxLQUFLO0FBQUEsVUFDYixVQUFVLEtBQUs7QUFBQSxVQUNmLFlBQVksS0FBSztBQUFBLFVBQ2pCLFVBQVUsS0FBSztBQUFBLFVBQ2YsT0FBTyxLQUFLLEtBQUs7QUFBQSxVQUNqQixRQUFRLEtBQUssS0FBSztBQUFBLFVBQ2xCLGtCQUFrQixLQUFLLGVBQWU7QUFBQSxVQUN0QyxjQUFjLGFBQWE7QUFBQSxVQUMzQixhQUFhLEtBQUssZUFBZTtBQUFBLFVBQ2pDLGNBQWMsS0FBSztBQUFBLFVBQ25CLE9BQU87QUFBQSxVQUNQLFFBQVEsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsUUFDdkI7QUFBQSxRQUNBLEtBQUssQ0FBQyxZQUFvQjtBQUN4QixnQkFBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxnQkFBTSxLQUFLLFVBQVU7QUFDckIsbUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGlCQUFLLFdBQVc7QUFBQSxVQUNsQjtBQUNBLGVBQUssZ0JBQWdCO0FBQ3JCLGVBQUssWUFBWTtBQUFBLFFBQ25CO0FBQUEsUUFDQSxPQUFPLE1BQU07QUFDWCxlQUFLLFNBQVM7QUFBQSxRQUNoQjtBQUFBLFFBQ0EsUUFBUSxNQUFNO0FBQ1osZUFBSyxTQUFTO0FBQUEsUUFDaEI7QUFBQSxRQUNBLGNBQWMsQ0FBQyxPQUFlO0FBQzVCLGVBQUssYUFBYSxJQUFJLElBQUk7QUFBQSxRQUM1QjtBQUFBLFFBQ0Esa0JBQWtCLENBQUMsU0FBdUI7QUFDeEMsZUFBSyxpQkFBaUIsSUFBSTtBQUFBLFFBQzVCO0FBQUEsUUFDQSxpQkFBaUIsTUFBTTtBQUNyQixnQkFBTSxJQUFJLEtBQUssVUFBVTtBQUN6QixjQUFJLEtBQUssZUFBZSxXQUFXO0FBQ2pDLGlCQUFLLFFBQVEsVUFBVTtBQUN2QixpQkFBSyxRQUFRLGFBQWEsRUFBRTtBQUFBLFVBQzlCLFdBQVcsS0FBSyxlQUFlLFVBQVU7QUFDdkMsaUJBQUssT0FBTyxjQUFjLEVBQUU7QUFDNUIsaUJBQUssT0FBTyxpQkFBaUIsRUFBRTtBQUMvQixpQkFBSyxPQUFPLGFBQWEsRUFBRTtBQUFBLFVBQzdCLFdBQVcsS0FBSyxlQUFlLFdBQVc7QUFDeEMsaUJBQUssUUFBUSxRQUFRO0FBQ3JCLGlCQUFLLFFBQVEsUUFBUTtBQUNyQixpQkFBSyxRQUFRLGFBQWEsRUFBRTtBQUM1QixpQkFBSyxRQUFRLFdBQVcsS0FBSyxNQUFNLEVBQUUseUJBQXlCLEdBQUc7QUFDakUsaUJBQUssUUFBUSxnQkFBZ0I7QUFBQSxVQUMvQixPQUFPO0FBQ0wsaUJBQUssTUFBTSxhQUFhLEVBQUUsY0FBYyxFQUFFLGNBQWMsRUFBRTtBQUMxRCxpQkFBSyxNQUFNLFdBQVcsRUFBRSxjQUFjLEtBQUs7QUFDM0MsaUJBQUssTUFBTSxjQUFjO0FBQUEsVUFDM0I7QUFDQSxlQUFLLFNBQVM7QUFBQSxRQUNoQjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxrQkFBd0I7QUFDOUIsVUFBSSxDQUFDLE9BQU8sS0FBTTtBQUNsQixhQUFPLEtBQUssTUFBTSxTQUFTLEtBQUs7QUFDaEMsYUFBTyxLQUFLLE1BQU0sV0FBVyxLQUFLO0FBQ2xDLGFBQU8sS0FBSyxNQUFNLGFBQWEsS0FBSztBQUNwQyxhQUFPLEtBQUssTUFBTSxXQUFXLEtBQUs7QUFDbEMsYUFBTyxLQUFLLE1BQU0sUUFBUSxLQUFLLEtBQUs7QUFDcEMsYUFBTyxLQUFLLE1BQU0sU0FBUyxLQUFLLEtBQUs7QUFDckMsYUFBTyxLQUFLLE1BQU0sbUJBQW1CLEtBQUssZUFBZTtBQUN6RCxhQUFPLEtBQUssTUFBTSxjQUFjLEtBQUssZUFBZTtBQUNwRCxhQUFPLEtBQUssTUFBTSxlQUFlLEtBQUs7QUFDdEMsVUFBSSxLQUFLLGVBQWUsV0FBVztBQUNqQyxlQUFPLEtBQUssTUFBTSxTQUFTLEVBQUUsR0FBRyxLQUFLLFFBQVEsWUFBWSxHQUFHLEtBQUssUUFBUSxRQUFRO0FBQUEsTUFDbkYsV0FBVyxLQUFLLGVBQWUsVUFBVTtBQUN2QyxlQUFPLEtBQUssTUFBTSxTQUFTLEVBQUUsR0FBRyxLQUFLLE9BQU8sYUFBYSxHQUFHLEtBQUssT0FBTyxlQUFlO0FBQUEsTUFDekYsV0FBVyxLQUFLLGVBQWUsV0FBVztBQUN4QyxlQUFPLEtBQUssTUFBTSxTQUFTLEVBQUUsR0FBRyxLQUFLLE1BQU0sS0FBSyxRQUFRLFFBQVEsR0FBRyxHQUFHLEdBQUcsS0FBSyxRQUFRLFNBQVM7QUFBQSxNQUNqRyxPQUFPO0FBQ0wsZUFBTyxLQUFLLE1BQU0sU0FBUyxFQUFFLEdBQUcsS0FBSyxNQUFNLFlBQVksR0FBRyxLQUFLLE1BQU0sWUFBWTtBQUFBLE1BQ25GO0FBQUEsSUFDRjtBQUFBLElBRVEsZ0JBQWdCLElBQVksSUFBa0I7QUFDcEQsVUFBSSxLQUFLLGFBQWEsVUFBVztBQUNqQyxVQUFJLEtBQUssZUFBZSxXQUFXO0FBQ2pDLGFBQUssUUFBUSxhQUFhLE9BQU8sS0FBSyxJQUFJLEtBQUssS0FBSyxJQUFJLElBQU0sS0FBSyxRQUFRLGFBQWEsS0FBSyxHQUFHLENBQUMsRUFBRSxRQUFRLENBQUMsQ0FBQztBQUM3RyxhQUFLLFFBQVEsVUFBVSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksS0FBSyxLQUFLLFFBQVEsVUFBVSxLQUFLLENBQUMsQ0FBQztBQUFBLE1BQ2pGLFdBQVcsS0FBSyxlQUFlLFVBQVU7QUFDdkMsYUFBSyxPQUFPLGNBQWMsT0FBTyxLQUFLLElBQUksS0FBSyxLQUFLLElBQUksTUFBTSxLQUFLLE9BQU8sY0FBYyxLQUFLLEdBQUcsQ0FBQyxFQUFFLFFBQVEsQ0FBQyxDQUFDO0FBQzdHLGFBQUssT0FBTyxpQkFBaUIsS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJLEtBQUssS0FBSyxPQUFPLGlCQUFpQixLQUFLLEVBQUUsQ0FBQztBQUFBLE1BQy9GLFdBQVcsS0FBSyxlQUFlLFdBQVc7QUFDeEMsYUFBSyxRQUFRLFFBQVEsS0FBSyxJQUFJLE9BQU8sS0FBSyxJQUFJLE1BQU0sS0FBSyxRQUFRLFFBQVEsS0FBSyxJQUFJLENBQUM7QUFDbkYsYUFBSyxRQUFRLFFBQVEsS0FBSyxJQUFJLE9BQU8sS0FBSyxJQUFJLE1BQU0sS0FBSyxRQUFRLFFBQVEsS0FBSyxJQUFJLENBQUM7QUFBQSxNQUNyRixPQUFPO0FBQ0wsYUFBSyxNQUFNLGFBQWEsS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJLElBQUksS0FBSyxNQUFNLGFBQWEsS0FBSyxDQUFDLENBQUM7QUFDakYsYUFBSyxNQUFNLGNBQWMsS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJLEtBQUssS0FBSyxNQUFNLGNBQWMsS0FBSyxDQUFDLENBQUM7QUFBQSxNQUN0RjtBQUNBLFdBQUssU0FBUztBQUFBLElBQ2hCO0FBQUEsSUFFUSxhQUFtQjtBQUN6QixhQUFPLGlCQUFpQixVQUFVLE1BQU07QUFDdEMsYUFBSyxTQUFTLE9BQU87QUFDckIsYUFBSyxZQUFZO0FBQUEsTUFDbkIsQ0FBQztBQUdELGVBQVMsZUFBZSxXQUFXLEVBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUNwRSxhQUFLLGlCQUFpQjtBQUFBLE1BQ3hCLENBQUM7QUFHRCxXQUFLLFFBQVEsaUJBQWlCLFNBQVMsTUFBTTtBQUMzQyxjQUFNLFFBQVEsT0FBTztBQUNyQixhQUFLLGVBQWU7QUFDcEIsYUFBSyxLQUFLLG9CQUFvQjtBQUM5QixhQUFLLGVBQWUsVUFBVSxJQUFJLFFBQVE7QUFDMUMsYUFBSyxZQUFZO0FBQ2pCLGFBQUssZ0JBQWdCO0FBQ3JCLGFBQUssU0FBUyxPQUFPO0FBQUEsTUFDdkIsQ0FBQztBQUNELFdBQUssUUFBUSxpQkFBaUIsU0FBUyxNQUFNO0FBQzNDLGNBQU0sUUFBUSxPQUFPO0FBQ3JCLFlBQUksS0FBSyxlQUFlLEtBQUssS0FBSyxlQUFlLGVBQWUsUUFBUTtBQUN0RSxlQUFLLGlCQUFpQixLQUFLLGVBQWUsQ0FBQztBQUFBLFFBQzdDLE9BQU87QUFDTCxlQUFLLGVBQWU7QUFDcEIsZUFBSyxLQUFLLG9CQUFvQjtBQUM5QixlQUFLLGVBQWUsVUFBVSxJQUFJLFFBQVE7QUFDMUMsZUFBSyxZQUFZO0FBQ2pCLGVBQUssZ0JBQWdCO0FBQ3JCLGVBQUssU0FBUyxPQUFPO0FBQUEsUUFDdkI7QUFBQSxNQUNGLENBQUM7QUFHRCxhQUFPLGlCQUFpQixXQUFXLENBQUMsTUFBTTtBQUN4QyxZQUFJLEtBQUssV0FBVyxZQUFZLEVBQUUsUUFBUSxXQUFXLEVBQUUsUUFBUSxNQUFNO0FBQ25FLFlBQUUsZUFBZTtBQUNqQixlQUFLLGlCQUFpQjtBQUN0QjtBQUFBLFFBQ0Y7QUFDQSxZQUFJLEtBQUssV0FBVyxVQUFXO0FBQy9CLFlBQUksRUFBRSxRQUFRLFlBQVksQ0FBQyxLQUFLLGNBQWMsVUFBVSxTQUFTLFFBQVEsR0FBRztBQUMxRSxlQUFLLFdBQVc7QUFDaEI7QUFBQSxRQUNGO0FBQ0EsWUFBSSxDQUFDLEtBQUssY0FBYyxVQUFVLFNBQVMsUUFBUSxFQUFHO0FBQ3RELFlBQUksRUFBRSxRQUFRLElBQUssTUFBSyxpQkFBaUIsU0FBUztBQUFBLGlCQUN6QyxFQUFFLFFBQVEsSUFBSyxNQUFLLGlCQUFpQixRQUFRO0FBQUEsaUJBQzdDLEVBQUUsUUFBUSxJQUFLLE1BQUssaUJBQWlCLFNBQVM7QUFBQSxpQkFDOUMsRUFBRSxRQUFRLElBQUssTUFBSyxpQkFBaUIsY0FBYztBQUFBLGlCQUNuRCxFQUFFLElBQUksWUFBWSxNQUFNLElBQUssTUFBSyxZQUFZLEtBQUssYUFBYSxZQUFZLFlBQVksU0FBUztBQUFBLGlCQUNqRyxFQUFFLFFBQVEsZ0JBQWdCLEVBQUUsSUFBSSxZQUFZLE1BQU0sS0FBSztBQUFFLFlBQUUsZUFBZTtBQUFHLGVBQUssZ0JBQWdCLEdBQUcsQ0FBQztBQUFBLFFBQUcsV0FDekcsRUFBRSxRQUFRLGVBQWUsRUFBRSxJQUFJLFlBQVksTUFBTSxLQUFLO0FBQUUsWUFBRSxlQUFlO0FBQUcsZUFBSyxnQkFBZ0IsSUFBSSxDQUFDO0FBQUEsUUFBRyxXQUN6RyxFQUFFLFFBQVEsYUFBYSxFQUFFLElBQUksWUFBWSxNQUFNLEtBQUs7QUFBRSxZQUFFLGVBQWU7QUFBRyxlQUFLLGdCQUFnQixHQUFHLENBQUM7QUFBQSxRQUFHLFdBQ3RHLEVBQUUsUUFBUSxlQUFlLEVBQUUsSUFBSSxZQUFZLE1BQU0sS0FBSztBQUFFLFlBQUUsZUFBZTtBQUFHLGVBQUssZ0JBQWdCLEdBQUcsRUFBRTtBQUFBLFFBQUc7QUFBQSxNQUNwSCxDQUFDO0FBR0QsV0FBSyxlQUFlLGlCQUFpQixTQUFTLE1BQU07QUFDbEQsY0FBTSxRQUFRLE9BQU87QUFDckIsYUFBSyxZQUFZLFNBQVM7QUFBQSxNQUM1QixDQUFDO0FBQ0QsV0FBSyxXQUFXLGlCQUFpQixTQUFTLE1BQU07QUFDOUMsY0FBTSxRQUFRLE9BQU87QUFDckIsYUFBSyxZQUFZLFNBQVM7QUFBQSxNQUM1QixDQUFDO0FBQ0QsZUFBUyxlQUFlLGFBQWEsRUFBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQ3RFLGNBQU0sUUFBUSxPQUFPO0FBQ3JCLGFBQUssaUJBQWlCO0FBQUEsTUFDeEIsQ0FBQztBQUNELGVBQVMsZUFBZSxZQUFZLEVBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUNyRSxjQUFNLFFBQVEsT0FBTztBQUNyQixhQUFLLGdCQUFnQjtBQUFBLE1BQ3ZCLENBQUM7QUFDRCxlQUFTLGVBQWUsY0FBYyxFQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDdkUsY0FBTSxRQUFRLE9BQU87QUFDckIsYUFBSyxrQkFBa0I7QUFBQSxNQUN6QixDQUFDO0FBQ0QsV0FBSyxRQUFRLGlCQUFpQixTQUFTLE1BQU07QUFDM0MsY0FBTSxXQUFXO0FBQ2pCLGFBQUssaUJBQWlCO0FBQUEsTUFDeEIsQ0FBQztBQUdELGVBQVMsaUJBQW9DLFdBQVcsRUFBRSxRQUFRLENBQUMsUUFBUTtBQUN6RSxZQUFJLGlCQUFpQixTQUFTLE1BQU07QUFDbEMsZ0JBQU0sT0FBTyxJQUFJLFFBQVE7QUFDekIsZUFBSyxpQkFBaUIsSUFBSTtBQUFBLFFBQzVCLENBQUM7QUFBQSxNQUNILENBQUM7QUFHRCxXQUFLLFdBQVcsaUJBQWlCLFNBQVMsTUFBTSxLQUFLLGNBQWMsS0FBSyxDQUFDO0FBQ3pFLFdBQUssVUFBVSxpQkFBaUIsU0FBUyxNQUFNLEtBQUssY0FBYyxJQUFJLENBQUM7QUFDdkUsZUFBUyxlQUFlLGlCQUFpQixFQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDMUUsY0FBTSxRQUFRLE9BQU87QUFDckIsYUFBSyxnQkFBZ0I7QUFBQSxNQUN2QixDQUFDO0FBR0QsZUFBUyxlQUFlLGFBQWEsRUFBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQ3RFLGNBQU0sUUFBUSxPQUFPO0FBQ3JCLGFBQUssV0FBVztBQUFBLE1BQ2xCLENBQUM7QUFDRCxXQUFLLGNBQWMsaUJBQWlCLFNBQVMsQ0FBQyxNQUFNO0FBQ2xELFlBQUksRUFBRSxXQUFXLEtBQUssZUFBZTtBQUNuQyxnQkFBTSxRQUFRLE9BQU87QUFDckIsZUFBSyxXQUFXO0FBQUEsUUFDbEI7QUFBQSxNQUNGLENBQUM7QUFHRCxZQUFNLGVBQWUsQ0FBQyxNQUFvQjtBQUN4QyxjQUFNLE9BQU8sS0FBSyxXQUFXLHNCQUFzQjtBQUNuRCxlQUFPLEVBQUUsR0FBRyxFQUFFLFVBQVUsS0FBSyxNQUFNLEdBQUcsRUFBRSxVQUFVLEtBQUssSUFBSTtBQUFBLE1BQzdEO0FBRUEsV0FBSyxXQUFXLGlCQUFpQixlQUFlLENBQUMsTUFBTTtBQUNyRCxjQUFNLGtCQUFrQjtBQUN4QixjQUFNLE1BQU0sYUFBYSxDQUFDO0FBRTFCLFlBQUksS0FBSyxhQUFhLFdBQVc7QUFDL0IscUJBQVcsUUFBUSxLQUFLLFNBQVMsbUJBQW1CO0FBQ2xELGdCQUFJLEtBQUssTUFBTSxJQUFJLElBQUksS0FBSyxHQUFHLElBQUksSUFBSSxLQUFLLENBQUMsS0FBSyxLQUFLLEdBQUc7QUFDeEQsbUJBQUssYUFBYSxLQUFLLEVBQUU7QUFDekI7QUFBQSxZQUNGO0FBQUEsVUFDRjtBQUNBO0FBQUEsUUFDRjtBQUVBLFlBQUksS0FBSyxlQUFlLFdBQVc7QUFFakMsZ0JBQU0sSUFBSSxLQUFLLFNBQVM7QUFDeEIsY0FBSSxFQUFFLFdBQVcsS0FBSyxNQUFNLElBQUksSUFBSSxFQUFFLEdBQUcsSUFBSSxJQUFJLEVBQUUsQ0FBQyxLQUFLLEVBQUUsR0FBRztBQUM1RCxpQkFBSyxRQUFRLGdCQUFnQjtBQUM3QixrQkFBTSxRQUFRLE1BQU07QUFDcEIsaUJBQUssb0JBQW9CO0FBQ3pCO0FBQUEsVUFDRjtBQUVBLGVBQUssZUFBZTtBQUNwQixlQUFLLFdBQVcsa0JBQWtCLEVBQUUsU0FBUztBQUM3QyxlQUFLLHNCQUFzQixJQUFJLEdBQUcsSUFBSSxDQUFDO0FBQUEsUUFDekM7QUFBQSxNQUNGLENBQUM7QUFFRCxXQUFLLFdBQVcsaUJBQWlCLGVBQWUsQ0FBQyxNQUFNO0FBQ3JELGNBQU0sTUFBTSxhQUFhLENBQUM7QUFDMUIsWUFBSSxLQUFLLGFBQWEsV0FBVztBQUMvQixjQUFJLFVBQXlCO0FBQzdCLHFCQUFXLFFBQVEsS0FBSyxTQUFTLG1CQUFtQjtBQUNsRCxnQkFBSSxLQUFLLE1BQU0sSUFBSSxJQUFJLEtBQUssR0FBRyxJQUFJLElBQUksS0FBSyxDQUFDLEtBQUssS0FBSyxHQUFHO0FBQ3hELHdCQUFVLEtBQUs7QUFDZjtBQUFBLFlBQ0Y7QUFBQSxVQUNGO0FBQ0EsZUFBSyxrQkFBa0I7QUFDdkIsZUFBSyxXQUFXLE1BQU0sU0FBUyxVQUFVLFlBQVk7QUFDckQ7QUFBQSxRQUNGO0FBRUEsWUFBSSxLQUFLLGVBQWUsV0FBVztBQUNqQyxjQUFJLEtBQUssY0FBYztBQUNyQixpQkFBSyxzQkFBc0IsSUFBSSxHQUFHLElBQUksQ0FBQztBQUFBLFVBQ3pDO0FBQ0EsZ0JBQU0sSUFBSSxLQUFLLFNBQVM7QUFDeEIsY0FBSSxFQUFFLFdBQVcsS0FBSyxNQUFNLElBQUksSUFBSSxFQUFFLEdBQUcsSUFBSSxJQUFJLEVBQUUsQ0FBQyxLQUFLLEVBQUUsR0FBRztBQUM1RCxpQkFBSyxXQUFXLE1BQU0sU0FBUztBQUFBLFVBQ2pDLE9BQU87QUFDTCxpQkFBSyxXQUFXLE1BQU0sU0FBUyxLQUFLLGVBQWUsYUFBYTtBQUFBLFVBQ2xFO0FBQUEsUUFDRixPQUFPO0FBQ0wsZUFBSyxXQUFXLE1BQU0sU0FBUztBQUFBLFFBQ2pDO0FBQUEsTUFDRixDQUFDO0FBRUQsWUFBTSxVQUFVLE1BQU07QUFDcEIsYUFBSyxlQUFlO0FBQUEsTUFDdEI7QUFDQSxXQUFLLFdBQVcsaUJBQWlCLGFBQWEsT0FBTztBQUNyRCxXQUFLLFdBQVcsaUJBQWlCLGlCQUFpQixPQUFPO0FBQUEsSUFDM0Q7QUFBQSxJQUVRLHNCQUFzQixHQUFXLEdBQWlCO0FBQ3hELFlBQU0sUUFBUSxLQUFLLFNBQVM7QUFDNUIsVUFBSSxNQUFNLFVBQVUsRUFBRztBQUN2QixZQUFNLEtBQUssS0FBSyxJQUFJLE9BQU8sS0FBSyxJQUFJLE9BQU8sSUFBSSxNQUFNLE9BQU8sTUFBTSxTQUFTLEVBQUUsQ0FBQztBQUM5RSxZQUFNLEtBQUssS0FBSyxJQUFJLE9BQU8sS0FBSyxJQUFJLE9BQU8sSUFBSSxNQUFNLE9BQU8sTUFBTSxTQUFTLEVBQUUsQ0FBQztBQUM5RSxXQUFLLFFBQVEsUUFBUTtBQUNyQixXQUFLLFFBQVEsUUFBUTtBQUNyQixXQUFLLG9CQUFvQjtBQUFBLElBQzNCO0FBQUEsSUFFUSxtQkFBeUI7QUFDL0IsWUFBTSxrQkFBa0I7QUFDeEIsWUFBTSxRQUFRLFVBQVU7QUFDeEIsV0FBSyxTQUFTO0FBQ2QsV0FBSyxhQUFhLFVBQVUsSUFBSSxRQUFRO0FBQ3hDLFdBQUssU0FBUyxVQUFVLE9BQU8sUUFBUTtBQUN2QyxXQUFLLFNBQVMsT0FBTztBQUNyQixXQUFLLFNBQVM7QUFDZCxXQUFLLGdCQUFnQjtBQUVyQixVQUFJLENBQUMsS0FBSyxLQUFLLG1CQUFtQjtBQUNoQyxhQUFLLGVBQWU7QUFDcEIsYUFBSyxpQkFBaUIsQ0FBQztBQUFBLE1BQ3pCO0FBQUEsSUFDRjtBQUFBLElBRVEsbUJBQXlCO0FBQy9CLFdBQUssUUFBUSxjQUFjLE1BQU0sUUFBUSxJQUFJLGNBQU87QUFBQSxJQUN0RDtBQUFBLElBRVEsWUFBWSxNQUFzQjtBQUN4QyxXQUFLLFdBQVc7QUFDaEIsV0FBSyxlQUFlLFVBQVUsT0FBTyxVQUFVLFNBQVMsU0FBUztBQUNqRSxXQUFLLFdBQVcsVUFBVSxPQUFPLFVBQVUsU0FBUyxTQUFTO0FBQzdELFdBQUssU0FBUztBQUNkLFdBQUssZ0JBQWdCO0FBQUEsSUFDdkI7QUFBQSxJQUVRLGlCQUFpQixNQUEwQjtBQUNqRCxVQUFJLEtBQUssZUFBZSxNQUFNO0FBQzVCLGNBQU0sUUFBUSxRQUFRO0FBQUEsTUFDeEI7QUFDQSxXQUFLLGFBQWE7QUFDbEIsV0FBSyxXQUFXO0FBQ2hCLFdBQUssWUFBWTtBQUNqQixXQUFLLFNBQVM7QUFDZCxXQUFLLGdCQUFnQjtBQUdyQixVQUFJLFNBQVMsYUFBYSxDQUFDLEtBQUssS0FBSyxhQUFhLFNBQVMsSUFBSSxHQUFHO0FBQ2hFLGFBQUssS0FBSyxhQUFhLEtBQUssSUFBSTtBQUNoQyxhQUFLLFlBQVk7QUFDakIsY0FBTSxNQUFNLGVBQWUsSUFBSTtBQUMvQixZQUFJLElBQUssTUFBSyxnQkFBZ0IsR0FBRztBQUFBLE1BQ25DO0FBQUEsSUFDRjtBQUFBLElBRVEsYUFBYSxJQUFZLFFBQVEsT0FBYTtBQUNwRCxZQUFNLFNBQVMsYUFBYSxLQUFLLENBQUMsTUFBTSxFQUFFLE9BQU8sRUFBRTtBQUNuRCxVQUFJLENBQUMsT0FBUTtBQUNiLFVBQUksQ0FBQyxTQUFTLENBQUMsS0FBSyxpQkFBaUIsT0FBTyxNQUFNLEdBQUc7QUFDbkQsY0FBTSxRQUFRLE9BQU87QUFDckIsYUFBSyxnQkFBZ0I7QUFBQSxVQUNuQixJQUFJO0FBQUEsVUFDSixPQUFPLFVBQVUsT0FBTyxNQUFNO0FBQUEsVUFDOUIsT0FBTztBQUFBLFVBQ1AsTUFBTSxHQUFHLE9BQU8sUUFBUSxtQkFBbUIsT0FBTyxNQUFNO0FBQUEsVUFDeEQsS0FBSztBQUFBLFVBQ0wsZ0JBQWdCLENBQUMsV0FBVyxpQkFBaUI7QUFBQSxVQUM3QyxhQUFhO0FBQUEsUUFDZixHQUFHLE1BQU0sS0FBSyxnQkFBZ0IsQ0FBQztBQUMvQjtBQUFBLE1BQ0Y7QUFFQSxZQUFNLFFBQVEsTUFBTTtBQUNwQixXQUFLLFdBQVcsT0FBTztBQUN2QixXQUFLLFdBQVc7QUFDaEIsV0FBSyxZQUFZO0FBR2pCLFdBQUssVUFBVSxFQUFFLFNBQVMsSUFBSSxZQUFZLE9BQU8sS0FBSyxJQUFJLE1BQU0sT0FBTyxvQkFBb0IsT0FBTyxPQUFPLEdBQUcsRUFBRSxRQUFRLENBQUMsQ0FBQyxFQUFFO0FBQzFILFdBQUssU0FBUztBQUFBLFFBQ1osYUFBYSxPQUFPLEtBQUssSUFBSSxNQUFNLE9BQU8sb0JBQW9CLE9BQU8sS0FBSyxHQUFHLEVBQUUsUUFBUSxDQUFDLENBQUM7QUFBQSxRQUN6RixnQkFBZ0IsS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJLEtBQUssS0FBSyxNQUFNLE9BQU8sZ0JBQWdCLE9BQU8sRUFBRSxDQUFDLENBQUM7QUFBQSxRQUN4RixhQUFhLE9BQU8sYUFBYSxPQUFPO0FBQUEsTUFDMUM7QUFDQSxXQUFLLFVBQVU7QUFBQSxRQUNiLE9BQU87QUFBQSxRQUNQLE9BQU87QUFBQSxRQUNQLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLGVBQWU7QUFBQSxNQUNqQjtBQUNBLFdBQUssUUFBUTtBQUFBLFFBQ1gsWUFBWSxPQUFPLGNBQWMsS0FBSyxLQUFLO0FBQUEsUUFDM0MsVUFBVTtBQUFBLFFBQ1YsYUFBYTtBQUFBLE1BQ2Y7QUFHQSxVQUFJLENBQUMscUJBQXFCLFFBQVEsS0FBSyxVQUFVLEdBQUc7QUFDbEQsYUFBSyxhQUFhLE9BQU87QUFBQSxNQUMzQjtBQUVBLFdBQUssU0FBUztBQUNkLFdBQUssZ0JBQWdCO0FBR3JCLFVBQUksS0FBSyxlQUFlLGFBQWEsQ0FBQyxLQUFLLEtBQUssYUFBYSxTQUFTLEtBQUssVUFBVSxHQUFHO0FBQ3RGLGFBQUssS0FBSyxhQUFhLEtBQUssS0FBSyxVQUFVO0FBQzNDLGFBQUssWUFBWTtBQUNqQixjQUFNLE1BQU0sZUFBZSxLQUFLLFVBQVU7QUFDMUMsWUFBSSxLQUFLO0FBQ1AsZUFBSyxnQkFBZ0IsR0FBRztBQUN4QjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQ0EsVUFBSSxPQUFPLG1CQUFtQixDQUFDLEtBQUssS0FBSyxhQUFhLFNBQVMsZ0JBQWdCLEdBQUc7QUFDaEYsYUFBSyxLQUFLLGFBQWEsS0FBSyxnQkFBZ0I7QUFDNUMsYUFBSyxZQUFZO0FBQ2pCLGFBQUssZ0JBQWdCLGVBQWUsY0FBYztBQUFBLE1BQ3BELFdBQVcsT0FBTyx1QkFBdUIsQ0FBQyxLQUFLLEtBQUssYUFBYSxTQUFTLGtCQUFrQixHQUFHO0FBQzdGLGFBQUssS0FBSyxhQUFhLEtBQUssa0JBQWtCO0FBQzlDLGFBQUssWUFBWTtBQUNqQixhQUFLLGdCQUFnQixlQUFlLGdCQUFnQjtBQUFBLE1BQ3REO0FBQUEsSUFDRjtBQUFBLElBRVEsY0FBYyxpQkFBZ0M7QUFDcEQsWUFBTSxTQUFTLEtBQUssVUFBVTtBQUM5QixZQUFNLEtBQUssS0FBSztBQUNoQixVQUFJLENBQUMsR0FBRyxPQUFRO0FBRWhCLFlBQU0sT0FBTyxLQUFLLEtBQUssU0FBUyxPQUFPLEVBQUUsS0FBSztBQUFBLFFBQzVDLGtCQUFrQjtBQUFBLFFBQ2xCLG9CQUFvQjtBQUFBLFFBQ3BCLGFBQWE7QUFBQSxRQUNiLHNCQUFzQjtBQUFBLE1BQ3hCO0FBR0EsVUFBSSxvQkFBb0IsT0FBTyxpQkFBaUI7QUFDOUMsY0FBTSxRQUFRLE9BQU87QUFDckIsYUFBSyxnQkFBZ0I7QUFBQSxVQUNuQixJQUFJO0FBQUEsVUFDSixPQUFPLGtCQUFrQiw0Q0FBa0M7QUFBQSxVQUMzRCxPQUFPO0FBQUEsVUFDUCxNQUFNLGtCQUNGLGtDQUFrQyxPQUFPLFFBQVEseUdBQ2pELG1CQUFtQixPQUFPLFFBQVEsb0dBQ2hDLE9BQU8sc0JBQXNCLGFBQWEsbUNBQW1DLHNDQUMvRTtBQUFBLFVBQ0osS0FBSztBQUFBLFVBQ0wsZ0JBQWdCLENBQUMsa0JBQWtCLFNBQVM7QUFBQSxVQUM1QyxhQUFhO0FBQUEsUUFDZixDQUFDO0FBQ0Q7QUFBQSxNQUNGO0FBRUEsVUFBSSxPQUFPLGlCQUFpQjtBQUMxQixjQUFNQyxhQUFZLENBQUMsS0FBSztBQUN4QixhQUFLLHVCQUF1QjtBQUM1QixhQUFLLEtBQUssU0FBUyxPQUFPLEVBQUUsSUFBSTtBQUNoQyxZQUFJQSxZQUFXO0FBQ2IsZUFBSyxLQUFLLFVBQVUsT0FBTztBQUMzQixlQUFLLEtBQUssU0FBUyxPQUFPLGVBQWU7QUFBQSxRQUMzQztBQUNBLGNBQU0sUUFBUSxVQUFVO0FBQ3hCLGFBQUssWUFBWTtBQUNqQixhQUFLLFNBQVM7QUFDZCxhQUFLLG1CQUFtQixRQUFRQSxVQUFTO0FBQ3pDO0FBQUEsTUFDRjtBQUdBLFVBQUksS0FBSyxlQUFlLE9BQU8sbUJBQW1CO0FBQ2hELGFBQUssbUJBQW1CO0FBQUEsTUFDMUI7QUFDQSxVQUFJLE9BQU8sdUJBQXVCLEtBQUssZUFBZSxPQUFPLHFCQUFxQjtBQUNoRixhQUFLLHFCQUFxQjtBQUFBLE1BQzVCO0FBRUEsWUFBTSxjQUFjLFFBQVEsT0FBTyxtQkFBbUIsS0FBSyxFQUFFLEtBQUssb0JBQW9CLEtBQUs7QUFDM0YsV0FBSyxLQUFLLFNBQVMsT0FBTyxFQUFFLElBQUk7QUFFaEMsVUFBSSxhQUFhO0FBQ2YsY0FBTSxRQUFRLE1BQU07QUFDcEIsYUFBSyxZQUFZO0FBQ2pCLGFBQUssU0FBUztBQUNkLGNBQU0sV0FBVyxLQUFLLG1CQUFtQixPQUFPLHNCQUF1QixPQUFPO0FBQzlFLGNBQU0sV0FBVyxnQkFBZ0IsUUFBUSxFQUFFO0FBQzNDLGFBQUs7QUFBQSxVQUNIO0FBQUEsWUFDRSxJQUFJO0FBQUEsWUFDSixPQUFPO0FBQUEsWUFDUCxPQUFPO0FBQUEsWUFDUCxNQUFNLHVCQUF1QixPQUFPLFFBQVEsT0FBTyxnQkFBZ0IsS0FBSyxVQUFVLEVBQUUsSUFBSSxtQkFBbUIsUUFBUTtBQUFBLFlBQ25ILEtBQUs7QUFBQSxZQUNMLGdCQUFnQixDQUFDLGtCQUFrQjtBQUFBLFlBQ25DLGFBQWEsYUFBYSxnQkFBZ0IsUUFBUSxFQUFFLFNBQVM7QUFBQSxVQUMvRDtBQUFBLFVBQ0EsTUFBTSxLQUFLLGlCQUFpQixRQUFRO0FBQUEsUUFDdEM7QUFDQTtBQUFBLE1BQ0Y7QUFHQSxZQUFNLFlBQVksQ0FBQyxLQUFLO0FBQ3hCLFdBQUssY0FBYztBQUNuQixXQUFLLEtBQUssU0FBUyxPQUFPLEVBQUUsSUFBSTtBQUNoQyxVQUFJLFdBQVc7QUFDYixhQUFLLEtBQUssVUFBVSxPQUFPO0FBQzNCLGFBQUssS0FBSyxTQUFTLE9BQU8sZUFBZTtBQUFBLE1BQzNDO0FBQ0EsWUFBTSxRQUFRLFVBQVU7QUFDeEIsV0FBSyxZQUFZO0FBQ2pCLFdBQUssU0FBUztBQUNkLFdBQUssbUJBQW1CLFFBQVEsU0FBUztBQUFBLElBQzNDO0FBQUEsSUFFUSxXQUFpQjtBQUN2QixZQUFNLFNBQVMsS0FBSyxVQUFVO0FBQzlCLFlBQU0sT0FBTyxLQUFLLEtBQUssU0FBUyxPQUFPLEVBQUU7QUFHekMsV0FBSyxVQUFVLGNBQWMsR0FBRyxLQUFLLGVBQWUsQ0FBQyxJQUFJLGFBQWEsTUFBTTtBQUM1RSxXQUFLLFVBQVUsY0FBYyxHQUFHLEtBQUssS0FBSyxNQUFNO0FBQ2hELFdBQUssU0FBUyxjQUFjLE9BQU8sS0FBSyxLQUFLLEtBQUs7QUFFbEQsV0FBSyxlQUFlLFVBQVUsT0FBTyxVQUFVLEtBQUssYUFBYSxTQUFTO0FBQzFFLFdBQUssV0FBVyxVQUFVLE9BQU8sVUFBVSxLQUFLLGFBQWEsU0FBUztBQUd0RSxlQUFTLGlCQUFvQyxXQUFXLEVBQUUsUUFBUSxDQUFDLFFBQVE7QUFDekUsY0FBTSxPQUFPLElBQUksUUFBUTtBQUN6QixZQUFJLFVBQVUsT0FBTyxVQUFVLEtBQUssYUFBYSxhQUFhLEtBQUssZUFBZSxJQUFJO0FBQ3RGLFlBQUksVUFBVSxPQUFPLGVBQWUscUJBQXFCLFFBQVEsSUFBSSxDQUFDO0FBQUEsTUFDeEUsQ0FBQztBQUdELFdBQUssV0FBVyxjQUFjLEdBQUcsT0FBTyxJQUFJLGtCQUFhLE9BQU8sTUFBTTtBQUN0RSxXQUFLLFdBQVcsY0FBYyxHQUFHLE9BQU8sV0FBVyxlQUFlLENBQUM7QUFDbkUsV0FBSyxXQUFXLGNBQWMsT0FBTztBQUNyQyxXQUFLLFdBQVcsY0FBYyxPQUFPO0FBQ3JDLFdBQUssWUFBWSxjQUFjLE9BQU87QUFHdEMsWUFBTSxTQUFtQixDQUFDO0FBQzFCLFVBQUksT0FBTyxpQkFBaUI7QUFDMUIsZUFBTztBQUFBLFVBQ0wsd0JBQXdCLE1BQU0sdUJBQXVCLFNBQVMsRUFBRSxLQUM5RCxNQUFNLHVCQUF1QixpQ0FBNEIsbUJBQzNEO0FBQUEsUUFDRjtBQUFBLE1BQ0YsV0FBVyxPQUFPLHFCQUFxQjtBQUNyQyxjQUFNLEtBQUssZ0JBQWdCLE9BQU8saUJBQWlCLEVBQUU7QUFDckQsY0FBTSxLQUFLLGdCQUFnQixPQUFPLG1CQUFtQixFQUFFO0FBQ3ZELGVBQU8sS0FBSyx3QkFBd0IsTUFBTSxtQkFBbUIsU0FBUyxFQUFFLEtBQUssTUFBTSxtQkFBbUIsV0FBTSxRQUFHLElBQUksRUFBRSxTQUFTO0FBQzlILGVBQU8sS0FBSyx3QkFBd0IsTUFBTSxxQkFBcUIsU0FBUyxFQUFFLEtBQUssTUFBTSxxQkFBcUIsV0FBTSxRQUFHLElBQUksRUFBRSxTQUFTO0FBQUEsTUFDcEksT0FBTztBQUNMLGVBQU87QUFBQSxVQUNMLHdCQUF3QixNQUFNLGNBQWMsU0FBUyxFQUFFLEtBQ3JELE1BQU0sY0FBYyxrQkFBYSxPQUFPLFVBQVUsS0FBSyxZQUFZLE9BQU8sWUFBWSxLQUN4RjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQ0EsV0FBSyxlQUFlLFlBQVksT0FBTyxLQUFLLEVBQUU7QUFHOUMsV0FBSyx5QkFBeUI7QUFHOUIsWUFBTSxVQUNKLEtBQUssZUFBZSxZQUNoQixDQUFDLFdBQVcsZUFBZSxrQkFBa0IsZ0JBQWdCLElBQzdELEtBQUssZUFBZSxXQUNsQixDQUFDLG1CQUFtQixpQkFBaUIsa0JBQWtCLElBQ3ZELEtBQUssZUFBZSxZQUNsQixDQUFDLGVBQWUsa0JBQWtCLGFBQWEsSUFDL0MsQ0FBQyxnQkFBZ0IsaUJBQWlCLGFBQWE7QUFFekQsV0FBSyxZQUFZLFlBQVksUUFDMUIsSUFBSSxDQUFDLFFBQVE7QUFDWixjQUFNLElBQUksZUFBZSxLQUFLLENBQUMsTUFBTSxFQUFFLE9BQU8sR0FBRztBQUNqRCxlQUFPLElBQUksd0NBQXdDLEVBQUUsRUFBRSxtQkFBbUIsRUFBRSxJQUFJLGdCQUFnQjtBQUFBLE1BQ2xHLENBQUMsRUFDQSxLQUFLLEVBQUU7QUFDVixXQUFLLFlBQVksaUJBQW9DLFlBQVksRUFBRSxRQUFRLENBQUMsU0FBUztBQUNuRixhQUFLLGlCQUFpQixTQUFTLE1BQU07QUFDbkMsZ0JBQU0sUUFBUSxPQUFPO0FBQ3JCLGVBQUssa0JBQWtCLEtBQUssUUFBUSxJQUFJO0FBQUEsUUFDMUMsQ0FBQztBQUFBLE1BQ0gsQ0FBQztBQUVELFdBQUssb0JBQW9CO0FBQUEsSUFDM0I7QUFBQSxJQUVRLDJCQUFpQztBQUN2QyxZQUFNLE9BQU8sZ0JBQWdCLEtBQUssVUFBVTtBQUM1QyxVQUFJLE9BQU8scUNBQXFDLEtBQUssS0FBSyxZQUFZLENBQUM7QUFFdkUsVUFBSSxLQUFLLGVBQWUsV0FBVztBQUNqQyxnQkFBUTtBQUFBO0FBQUEseUdBRTJGLEtBQUssTUFBTSxLQUFLLFFBQVEsT0FBTyxDQUFDO0FBQUEsa0ZBQ3ZELEtBQUssUUFBUSxPQUFPO0FBQUE7QUFBQTtBQUFBLHVHQUdDLEtBQUssUUFBUSxXQUFXLFFBQVEsQ0FBQyxDQUFDO0FBQUEsc0ZBQ25ELEtBQUssUUFBUSxVQUFVO0FBQUE7QUFBQTtBQUFBLE1BR3pHLFdBQVcsS0FBSyxlQUFlLFVBQVU7QUFDdkMsZ0JBQVE7QUFBQTtBQUFBLDZHQUUrRixLQUFLLE9BQU8sWUFBWSxRQUFRLENBQUMsQ0FBQztBQUFBLHlGQUN0RCxLQUFLLE9BQU8sV0FBVztBQUFBO0FBQUE7QUFBQSw0R0FHSixLQUFLLE1BQU0sS0FBSyxPQUFPLGNBQWMsQ0FBQztBQUFBLGtGQUNoRSxLQUFLLE9BQU8sY0FBYztBQUFBO0FBQUE7QUFBQSwrR0FHRyxLQUFLLE1BQU0sS0FBSyxPQUFPLFVBQVUsQ0FBQztBQUFBLG1GQUM5RCxLQUFLLE9BQU8sVUFBVTtBQUFBO0FBQUE7QUFBQSxNQUdyRyxXQUFXLEtBQUssZUFBZSxXQUFXO0FBQ3hDLGdCQUFRO0FBQUE7QUFBQSwrR0FFaUcsS0FBSyxNQUFNLEtBQUssUUFBUSxhQUFhLEdBQUcsQ0FBQztBQUFBLGtGQUN0RSxLQUFLLE1BQU0sS0FBSyxRQUFRLGFBQWEsR0FBRyxDQUFDO0FBQUE7QUFBQTtBQUFBLDhHQUdiLEtBQUssTUFBTSxLQUFLLFFBQVEsUUFBUSxDQUFDO0FBQUEsbUZBQzVELEtBQUssUUFBUSxRQUFRO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLE1BTXBHLE9BQU87QUFDTCxnQkFBUTtBQUFBO0FBQUEsNEdBRThGLEtBQUssTUFBTSxLQUFLLE1BQU0sVUFBVSxDQUFDO0FBQUEsa0ZBQzNELEtBQUssTUFBTSxVQUFVO0FBQUE7QUFBQTtBQUFBLDJHQUdJLEtBQUssTUFBTSxLQUFLLE1BQU0sUUFBUSxDQUFDO0FBQUEsa0ZBQ3hELEtBQUssTUFBTSxRQUFRO0FBQUE7QUFBQTtBQUFBLDhHQUdTLEtBQUssTUFBTSxLQUFLLE1BQU0sV0FBVyxDQUFDO0FBQUEsbUZBQzdELEtBQUssTUFBTSxXQUFXO0FBQUE7QUFBQTtBQUFBLE1BR3JHO0FBRUEsV0FBSyxrQkFBa0IsWUFBWTtBQUduQyxZQUFNLFlBQVksQ0FBQyxJQUFZLE9BQThCO0FBQzNELGNBQU0sS0FBSyxTQUFTLGVBQWUsRUFBRTtBQUNyQyxZQUFJLENBQUMsR0FBSTtBQUNULFdBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUNqQyxhQUFHLE9BQU8sR0FBRyxLQUFLLENBQUM7QUFDbkIsZUFBSyxvQkFBb0I7QUFBQSxRQUMzQixDQUFDO0FBQUEsTUFDSDtBQUVBLGdCQUFVLGNBQWMsQ0FBQyxNQUFNO0FBQzdCLGFBQUssUUFBUSxVQUFVO0FBQ3ZCLGNBQU0sTUFBTSxTQUFTLGVBQWUsYUFBYTtBQUNqRCxZQUFJLElBQUssS0FBSSxjQUFjLEdBQUcsS0FBSyxNQUFNLENBQUMsQ0FBQztBQUFBLE1BQzdDLENBQUM7QUFDRCxnQkFBVSxhQUFhLENBQUMsTUFBTTtBQUM1QixhQUFLLFFBQVEsYUFBYTtBQUMxQixjQUFNLE1BQU0sU0FBUyxlQUFlLFlBQVk7QUFDaEQsWUFBSSxJQUFLLEtBQUksY0FBYyxHQUFHLEVBQUUsUUFBUSxDQUFDLENBQUM7QUFBQSxNQUM1QyxDQUFDO0FBQ0QsZ0JBQVUsZ0JBQWdCLENBQUMsTUFBTTtBQUMvQixhQUFLLE9BQU8sY0FBYztBQUMxQixjQUFNLE1BQU0sU0FBUyxlQUFlLGVBQWU7QUFDbkQsWUFBSSxJQUFLLEtBQUksY0FBYyxHQUFHLEVBQUUsUUFBUSxDQUFDLENBQUM7QUFBQSxNQUM1QyxDQUFDO0FBQ0QsZ0JBQVUsYUFBYSxDQUFDLE1BQU07QUFDNUIsYUFBSyxPQUFPLGlCQUFpQjtBQUM3QixjQUFNLE1BQU0sU0FBUyxlQUFlLFlBQVk7QUFDaEQsWUFBSSxJQUFLLEtBQUksY0FBYyxHQUFHLEtBQUssTUFBTSxDQUFDLENBQUM7QUFBQSxNQUM3QyxDQUFDO0FBQ0QsZ0JBQVUsZUFBZSxDQUFDLE1BQU07QUFDOUIsYUFBSyxPQUFPLGFBQWE7QUFDekIsY0FBTSxNQUFNLFNBQVMsZUFBZSxjQUFjO0FBQ2xELFlBQUksSUFBSyxLQUFJLGNBQWMsR0FBRyxLQUFLLE1BQU0sQ0FBQyxDQUFDO0FBQUEsTUFDN0MsQ0FBQztBQUNELGdCQUFVLGNBQWMsQ0FBQyxNQUFNO0FBQzdCLGFBQUssUUFBUSxhQUFhLElBQUk7QUFDOUIsY0FBTSxNQUFNLFNBQVMsZUFBZSxhQUFhO0FBQ2pELFlBQUksSUFBSyxLQUFJLGNBQWMsR0FBRyxLQUFLLE1BQU0sQ0FBQyxDQUFDO0FBQUEsTUFDN0MsQ0FBQztBQUNELGdCQUFVLGNBQWMsQ0FBQyxNQUFNO0FBQzdCLGFBQUssUUFBUSxXQUFXO0FBQ3hCLGNBQU0sTUFBTSxTQUFTLGVBQWUsYUFBYTtBQUNqRCxZQUFJLElBQUssS0FBSSxjQUFjLEdBQUcsS0FBSyxNQUFNLENBQUMsQ0FBQztBQUFBLE1BQzdDLENBQUM7QUFDRCxZQUFNLFlBQVksU0FBUyxlQUFlLGlCQUFpQjtBQUMzRCxVQUFJLFdBQVc7QUFDYixrQkFBVSxpQkFBaUIsU0FBUyxNQUFNO0FBQ3hDLGdCQUFNLFFBQVEsT0FBTztBQUNyQixlQUFLLFFBQVEsUUFBUTtBQUNyQixlQUFLLFFBQVEsUUFBUTtBQUNyQixlQUFLLG9CQUFvQjtBQUFBLFFBQzNCLENBQUM7QUFBQSxNQUNIO0FBQ0EsZ0JBQVUsY0FBYyxDQUFDLE1BQU07QUFDN0IsYUFBSyxNQUFNLGFBQWE7QUFDeEIsY0FBTSxNQUFNLFNBQVMsZUFBZSxhQUFhO0FBQ2pELFlBQUksSUFBSyxLQUFJLGNBQWMsT0FBTyxLQUFLLE1BQU0sQ0FBQyxDQUFDO0FBQUEsTUFDakQsQ0FBQztBQUNELGdCQUFVLGNBQWMsQ0FBQyxNQUFNO0FBQzdCLGFBQUssTUFBTSxXQUFXO0FBQ3RCLGNBQU0sTUFBTSxTQUFTLGVBQWUsYUFBYTtBQUNqRCxZQUFJLElBQUssS0FBSSxjQUFjLEdBQUcsS0FBSyxNQUFNLENBQUMsQ0FBQztBQUFBLE1BQzdDLENBQUM7QUFDRCxnQkFBVSxjQUFjLENBQUMsTUFBTTtBQUM3QixhQUFLLE1BQU0sY0FBYztBQUN6QixjQUFNLE1BQU0sU0FBUyxlQUFlLGFBQWE7QUFDakQsWUFBSSxJQUFLLEtBQUksY0FBYyxHQUFHLEtBQUssTUFBTSxDQUFDLENBQUM7QUFBQSxNQUM3QyxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsc0JBQTRCO0FBQ2xDLFlBQU0sU0FBUyxLQUFLLFVBQVU7QUFDOUIsWUFBTSxLQUFLO0FBQUEsUUFDVDtBQUFBLFFBQ0EsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSyxLQUFLO0FBQUEsTUFDWjtBQUNBLFdBQUssaUJBQWlCO0FBRXRCLFVBQUksR0FBRyxVQUFVLENBQUMsS0FBSyxXQUFXO0FBQ2hDLGNBQU0sUUFBUSxNQUFNO0FBQUEsTUFDdEI7QUFDQSxXQUFLLFlBQVksR0FBRztBQUVwQixXQUFLLGFBQWEsY0FBYyxLQUFLLGFBQWEsWUFBWSxrQ0FBa0MsR0FBRztBQUNuRyxXQUFLLFVBQVUsY0FBYyxLQUFLLGFBQWEsWUFBWSxHQUFHLEtBQUssZUFBZSxDQUFDLElBQUksYUFBYSxNQUFNLEtBQUssR0FBRyxHQUFHLFFBQVE7QUFDN0gsV0FBSyxjQUFjLE1BQU0sUUFBUSxHQUFHLEtBQUssYUFBYSxZQUFZLEtBQUssTUFBTyxLQUFLLGVBQWUsSUFBSSxhQUFhLFNBQVUsR0FBRyxJQUFJLEdBQUcsUUFBUTtBQUMvSSxXQUFLLGNBQWMsVUFBVSxPQUFPLFVBQVUsR0FBRyxVQUFVLENBQUMsT0FBTyxlQUFlO0FBQ2xGLFdBQUssY0FBYyxVQUFVLE9BQU8sUUFBUSxHQUFHLFVBQVUsT0FBTyxlQUFlO0FBRS9FLFdBQUssV0FBVyxjQUNkLEtBQUssYUFBYSxZQUNkLHNGQUNBLEdBQUc7QUFFVCxXQUFLLFdBQVcsV0FBVyxDQUFDLEdBQUcsVUFBVSxLQUFLLGFBQWE7QUFDM0QsV0FBSyxVQUFVLFdBQVcsQ0FBQyxHQUFHLFVBQVUsS0FBSyxhQUFhO0FBQzFELFdBQUssZ0JBQWdCO0FBQUEsSUFDdkI7QUFBQTtBQUFBLElBSVEsVUFBVSxPQUFlLFVBQWtCLFlBQTBCO0FBQzNFLFdBQUssV0FBVyxjQUFjO0FBQzlCLFdBQUssVUFBVSxZQUFZO0FBQzNCLFdBQUssWUFBWSxZQUFZO0FBQzdCLFdBQUssY0FBYyxVQUFVLE9BQU8sUUFBUTtBQUU1QyxXQUFLLFVBQVUsaUJBQW9DLFlBQVksRUFBRSxRQUFRLENBQUMsU0FBUztBQUNqRixhQUFLLGlCQUFpQixTQUFTLE1BQU07QUFDbkMsZ0JBQU0sUUFBUSxPQUFPO0FBQ3JCLGVBQUssa0JBQWtCLEtBQUssUUFBUSxJQUFJO0FBQUEsUUFDMUMsQ0FBQztBQUFBLE1BQ0gsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLGFBQW1CO0FBQ3pCLFdBQUssY0FBYyxVQUFVLElBQUksUUFBUTtBQUFBLElBQzNDO0FBQUEsSUFFUSxpQkFBaUIsV0FBeUI7QUFDaEQsWUFBTSxPQUFPLGVBQWUsWUFBWSxDQUFDO0FBQ3pDLFVBQUksQ0FBQyxNQUFNO0FBQ1QsYUFBSyxlQUFlO0FBQ3BCLGFBQUssS0FBSyxvQkFBb0I7QUFDOUIsYUFBSyxlQUFlLFVBQVUsSUFBSSxRQUFRO0FBQzFDLGFBQUssWUFBWTtBQUNqQixhQUFLLGdCQUFnQjtBQUNyQixhQUFLLFNBQVMsT0FBTztBQUNyQjtBQUFBLE1BQ0Y7QUFDQSxXQUFLLGVBQWU7QUFDcEIsV0FBSyxTQUFTLGNBQWMsS0FBSztBQUNqQyxXQUFLLFdBQVcsY0FBYyxLQUFLO0FBQ25DLFdBQUssUUFBUSxjQUFjLEdBQUcsS0FBSyxJQUFJLElBQUksS0FBSyxHQUFHO0FBQ25ELFdBQUssUUFBUSxjQUFjLEtBQUssZUFBZTtBQUMvQyxXQUFLLGVBQWUsVUFBVSxPQUFPLFFBQVE7QUFDN0MsV0FBSyxnQkFBZ0I7QUFDckIsV0FBSyxTQUFTLE9BQU87QUFBQSxJQUN2QjtBQUFBLElBRVEsZ0JBQWdCLEtBQW9CLFVBQTZCO0FBQ3ZFLFlBQU0sUUFBUSxJQUFJLGVBQ2YsSUFBSSxDQUFDLFFBQVE7QUFDWixjQUFNLElBQUksZUFBZSxLQUFLLENBQUMsTUFBTSxFQUFFLE9BQU8sR0FBRztBQUNqRCxlQUFPLElBQUksd0NBQXdDLEVBQUUsRUFBRSxtQkFBbUIsRUFBRSxJQUFJLGdCQUFnQjtBQUFBLE1BQ2xHLENBQUMsRUFDQSxLQUFLLEVBQUU7QUFFVixZQUFNLE9BQU87QUFBQTtBQUFBO0FBQUE7QUFBQSxzQ0FJcUIsSUFBSSxLQUFLO0FBQUEsbUNBQ1osSUFBSSxJQUFJO0FBQUEsb0NBQ1AsSUFBSSxHQUFHO0FBQUEsd0NBQ0gsS0FBSztBQUFBO0FBQUE7QUFBQTtBQUl6QyxZQUFNLFNBQVMsNERBQTRELElBQUksZUFBZSxZQUFZO0FBQzFHLFdBQUssVUFBVSxJQUFJLE9BQU8sTUFBTSxNQUFNO0FBRXRDLGVBQVMsZUFBZSxXQUFXLEdBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUNwRSxjQUFNLFFBQVEsT0FBTztBQUNyQixhQUFLLFdBQVc7QUFDaEIsWUFBSSxTQUFVLFVBQVM7QUFBQSxNQUN6QixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsa0JBQXdCO0FBQzlCLFlBQU0sU0FBUyxLQUFLLFVBQVU7QUFDOUIsWUFBTSxPQUFPLGdCQUFnQixLQUFLLFVBQVU7QUFDNUMsWUFBTSxVQUF5QjtBQUFBLFFBQzdCLElBQUk7QUFBQSxRQUNKLE9BQU8sK0JBQXFCLE9BQU8sUUFBUTtBQUFBLFFBQzNDLE9BQU8sS0FBSyxLQUFLLFlBQVk7QUFBQSxRQUM3QixNQUFNLEtBQUssZUFBZSxvQkFDdEIsR0FBRyxPQUFPLFFBQVEsOENBQXlDLGdCQUFnQixPQUFPLGlCQUFpQixFQUFFLElBQUksMkRBQ3pHLEdBQUcsT0FBTyxZQUFZO0FBQUEsUUFDMUIsS0FBSyxLQUFLLGVBQWU7QUFBQSxRQUN6QixnQkFBZ0IsQ0FBQyxLQUFLLFlBQVksZUFBZSxnQkFBZ0I7QUFBQSxRQUNqRSxhQUFhO0FBQUEsTUFDZjtBQUNBLFdBQUssZ0JBQWdCLE9BQU87QUFBQSxJQUM5QjtBQUFBLElBRVEsbUJBQW1CLFFBQW9CLFdBQTBCO0FBQ3ZFLFlBQU0sU0FBUyxvQkFBb0IsT0FBTyxTQUFTO0FBQ25ELFlBQU0sWUFBWSxPQUFPLGtCQUNyQixtR0FBbUcsT0FBTyxzQkFBc0IsYUFBYSxzQkFBc0Isa0JBQWtCLFlBQ3JMO0FBQUEsb0JBQ1ksT0FBTyxpQkFBaUIsZ0NBQTJCLE9BQU8sZUFBZTtBQUFBLFlBQ2pGLE9BQU8sb0JBQW9CLElBQUksV0FBVyxPQUFPLGlCQUFpQixVQUFVLHFCQUFxQjtBQUFBO0FBR3pHLFlBQU0sT0FBTztBQUFBO0FBQUEsb0JBRUcsTUFBTSxVQUFVLE9BQU8sVUFBVTtBQUFBO0FBQUE7QUFBQSxjQUd2QyxZQUFZLElBQUksT0FBTyxZQUFZLDJCQUEyQiwyQkFBMkI7QUFBQTtBQUFBLCtEQUV4QyxPQUFPLFVBQVU7QUFBQSxZQUNwRSxTQUFTO0FBQUE7QUFBQTtBQUFBLCtCQUdVLE9BQU8sZ0JBQWdCO0FBQUEsdUVBQ2lCLE9BQU8sZ0JBQWdCO0FBQUE7QUFFMUYsWUFBTSxTQUFTO0FBQUE7QUFBQTtBQUFBO0FBSWYsV0FBSyxVQUFVLE9BQU8sa0JBQWtCLDZCQUE2Qiw0QkFBNEIsTUFBTSxNQUFNO0FBRTdHLGVBQVMsZUFBZSxhQUFhLEdBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUN0RSxjQUFNLFFBQVEsT0FBTztBQUNyQixhQUFLLGdCQUFnQjtBQUFBLE1BQ3ZCLENBQUM7QUFDRCxlQUFTLGVBQWUsVUFBVSxHQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDbkUsY0FBTSxRQUFRLE9BQU87QUFDckIsYUFBSyxXQUFXO0FBQ2hCLGFBQUssWUFBWSxTQUFTO0FBQUEsTUFDNUIsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLG1CQUF5QjtBQUMvQixZQUFNLFFBQVEsYUFBYSxJQUFJLENBQUMsTUFBTTtBQUNwQyxjQUFNLElBQUksS0FBSyxLQUFLLFNBQVMsRUFBRSxFQUFFO0FBQ2pDLGNBQU0sT0FBTyxRQUFRLEdBQUcsZUFBZSxHQUFHLG9CQUFvQjtBQUM5RCxjQUFNLE1BQU0sT0FBTyxvQkFBb0IsRUFBRSxTQUFTLElBQUk7QUFDdEQsZUFBTztBQUFBLGdDQUNtQixPQUFPLGFBQWEsRUFBRTtBQUFBO0FBQUEsNkNBRVQsR0FBRyxVQUFVLE9BQU8sRUFBRSxhQUFhLGNBQWMsWUFBWSxPQUFPLEtBQUssbURBQW1EO0FBQUE7QUFBQSx1RkFFbEYsRUFBRSxJQUFJLGtCQUFhLEVBQUUsTUFBTTtBQUFBLHVFQUMzQyxPQUFPLEVBQUUsYUFBYSxvQkFBb0I7QUFBQSwwREFDdkQsRUFBRSxRQUFRLEtBQUssRUFBRSxVQUFVO0FBQUE7QUFBQTtBQUFBO0FBQUEsY0FJdkUsT0FBTyxFQUFFLG1CQUFtQixPQUFPLGdCQUFnQixFQUFFLGlCQUFpQixFQUFFLElBQUksNEJBQTRCO0FBQUE7QUFBQTtBQUFBO0FBQUEsTUFJbEgsQ0FBQyxFQUFFLEtBQUssRUFBRTtBQUVWLFdBQUs7QUFBQSxRQUNILGdDQUFnQyxLQUFLLGVBQWUsQ0FBQyxJQUFJLGFBQWEsTUFBTTtBQUFBLFFBQzVFLDBCQUEwQixLQUFLO0FBQUEsUUFDL0I7QUFBQSxNQUNGO0FBQ0EsZUFBUyxlQUFlLFdBQVcsR0FBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQ3BFLGNBQU0sUUFBUSxPQUFPO0FBQ3JCLGFBQUssV0FBVztBQUFBLE1BQ2xCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxrQkFBd0I7QUFDOUIsWUFBTSxRQUFRLFNBQVMsSUFBSSxDQUFDLE1BQU07QUFDaEMsY0FBTSxRQUFRLEtBQUssS0FBSyxpQkFBaUIsU0FBUyxFQUFFLEVBQUU7QUFDdEQsY0FBTSxTQUFTLENBQUMsRUFBRSxZQUFZLEtBQUssS0FBSyxpQkFBaUIsU0FBUyxFQUFFLFFBQVE7QUFDNUUsY0FBTSxZQUFZLEtBQUssS0FBSyxVQUFVLEVBQUU7QUFDeEMsZUFBTztBQUFBLGdDQUNtQixRQUFRLGFBQWEsRUFBRTtBQUFBO0FBQUEsd0RBRUMsRUFBRSxJQUFJLElBQUksRUFBRSxJQUFJO0FBQUEsNkVBQ0ssUUFBUSxZQUFZLFNBQVM7QUFBQSxnQkFDMUYsUUFBUSxVQUFVLEdBQUcsRUFBRSxJQUFJLEtBQUs7QUFBQTtBQUFBO0FBQUEsc0VBR3NCLEVBQUUsV0FBVztBQUFBLG1GQUNBLEVBQUUsV0FBVztBQUFBLFlBRXBGLFFBQ0ksS0FDQSwyREFBMkQsRUFBRSxFQUFFLG1CQUM3RCxDQUFDLGFBQWEsQ0FBQyxTQUFTLGFBQWEsRUFDdkMsMkJBQ0UsQ0FBQyxTQUFTLDZCQUE2QixZQUFZLFdBQVcsRUFBRSxJQUFJLFNBQVMsUUFBUSxFQUFFLE9BQU8sS0FBSyxLQUFLLE1BQU0sVUFDaEgsV0FDTjtBQUFBO0FBQUE7QUFBQSxNQUdOLENBQUMsRUFBRSxLQUFLLEVBQUU7QUFFVixXQUFLO0FBQUEsUUFDSCw4Q0FBeUMsS0FBSyxLQUFLLE1BQU07QUFBQSxRQUN6RCwwQkFBMEIsS0FBSztBQUFBLFFBQy9CO0FBQUEsTUFDRjtBQUVBLFdBQUssVUFBVSxpQkFBb0Msa0JBQWtCLEVBQUUsUUFBUSxDQUFDLFFBQVE7QUFDdEYsWUFBSSxpQkFBaUIsU0FBUyxNQUFNO0FBQ2xDLGdCQUFNLFFBQVEsSUFBSSxRQUFRO0FBQzFCLGdCQUFNLE1BQU0sU0FBUyxLQUFLLENBQUMsTUFBTSxFQUFFLE9BQU8sS0FBSztBQUMvQyxjQUFJLENBQUMsT0FBTyxLQUFLLEtBQUssU0FBUyxJQUFJLFFBQVEsS0FBSyxLQUFLLGlCQUFpQixTQUFTLEtBQUssRUFBRztBQUN2RixlQUFLLEtBQUssVUFBVSxJQUFJO0FBQ3hCLGVBQUssS0FBSyxpQkFBaUIsS0FBSyxLQUFLO0FBQ3JDLGdCQUFNLFFBQVEsT0FBTztBQUNyQixlQUFLLFlBQVk7QUFDakIsZUFBSyxTQUFTO0FBQ2QsZUFBSyxnQkFBZ0I7QUFBQSxRQUN2QixDQUFDO0FBQUEsTUFDSCxDQUFDO0FBRUQsZUFBUyxlQUFlLFVBQVUsR0FBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQ25FLGNBQU0sUUFBUSxPQUFPO0FBQ3JCLGFBQUssV0FBVztBQUFBLE1BQ2xCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxrQkFBa0IsYUFBNEI7QUFDcEQsWUFBTSxTQUFTLGNBQ1g7QUFBQSxRQUNFLEdBQUcsZUFBZSxPQUFPLENBQUMsTUFBTSxFQUFFLE9BQU8sV0FBVztBQUFBLFFBQ3BELEdBQUcsZUFBZSxPQUFPLENBQUMsTUFBTSxFQUFFLE9BQU8sV0FBVztBQUFBLE1BQ3RELElBQ0E7QUFFSixZQUFNLFFBQVEsT0FDWDtBQUFBLFFBQ0MsQ0FBQyxNQUFNO0FBQUEsOEJBQ2UsRUFBRSxPQUFPLGNBQWMsYUFBYSxFQUFFO0FBQUE7QUFBQSx5REFFWCxFQUFFLElBQUk7QUFBQSw2R0FDOEMsRUFBRSxRQUFRO0FBQUE7QUFBQSxvRUFFbkQsRUFBRSxRQUFRO0FBQUEsbUZBQ0YsRUFBRSxrQkFBa0I7QUFBQSwrRUFDeEIsRUFBRSxhQUFhO0FBQUE7QUFBQTtBQUFBLE1BR2pGLEVBQ0MsS0FBSyxFQUFFO0FBRVYsV0FBSztBQUFBLFFBQ0g7QUFBQSxRQUNBLDBCQUEwQixLQUFLO0FBQUEsUUFDL0I7QUFBQSxNQUNGO0FBQ0EsZUFBUyxlQUFlLFVBQVUsR0FBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQ25FLGNBQU0sUUFBUSxPQUFPO0FBQ3JCLGFBQUssV0FBVztBQUFBLE1BQ2xCLENBQUM7QUFBQSxJQUNIO0FBQUE7QUFBQSxJQUlRLEtBQUssT0FBcUI7QUFDaEMsWUFBTSxLQUFLLEtBQUssSUFBSSxNQUFNLEtBQUssSUFBSSxPQUFRLFFBQVEsS0FBSyxhQUFhLEdBQUksQ0FBQztBQUMxRSxXQUFLLFlBQVk7QUFDakIsVUFBSSxDQUFDLEtBQUssUUFBUTtBQUNoQixhQUFLLFdBQVc7QUFBQSxNQUNsQjtBQUNBLFdBQUssWUFBWTtBQUNqQiw0QkFBc0IsQ0FBQyxNQUFNLEtBQUssS0FBSyxDQUFDLENBQUM7QUFBQSxJQUMzQztBQUFBLElBRVEsY0FBb0I7QUFDMUIsV0FBSyxTQUFTLE9BQU87QUFDckIsV0FBSyxTQUFTLGlCQUFpQixLQUFLLE9BQU87QUFDM0MsV0FBSyxTQUFTLFdBQVc7QUFBQSxRQUN2QixNQUFNLEtBQUs7QUFBQSxRQUNYLFVBQVUsS0FBSztBQUFBLFFBQ2YsWUFBWSxLQUFLO0FBQUEsUUFDakIsUUFBUSxLQUFLLFVBQVU7QUFBQSxRQUN2QixVQUFVLEtBQUssS0FBSztBQUFBLFFBQ3BCLGtCQUFrQixLQUFLLEtBQUs7QUFBQSxRQUM1QixTQUFTLEtBQUs7QUFBQSxRQUNkLFFBQVEsS0FBSztBQUFBLFFBQ2IsU0FBUyxLQUFLO0FBQUEsUUFDZCxPQUFPLEtBQUs7QUFBQSxRQUNaLFlBQVksS0FBSztBQUFBLFFBQ2pCLGlCQUFpQixLQUFLO0FBQUEsTUFDeEIsQ0FBQztBQUFBLElBQ0g7QUFBQSxFQUNGO0FBRUEsTUFBSSxnQkFBZ0I7IiwKICAibmFtZXMiOiBbIm1hdGNoUGN0IiwgImxvY2tlZCIsICJoaW50IiwgImZpcnN0VGltZSJdCn0K
