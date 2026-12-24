(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-i1OfvF/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-i1OfvF/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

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
  var SoundController = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.55,
        muteStorageKey: "dust_tail_forensics_muted",
        defaultSfxMinGapMs: 60
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/ambient_space.mp3",
        click: "assets/audio/sfx_click.wav",
        chime: "assets/audio/sfx_chime.wav",
        transit: "assets/audio/sfx_transit.wav",
        scan: "assets/audio/sfx_scan.wav",
        success: "assets/audio/sfx_success.wav",
        error: "assets/audio/sfx_error.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    play(key, volume = 0.6) {
      this.audio.playSfx(key, { volume });
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/data/cases.ts
  var MINERALS = [
    {
      id: "iron",
      name: "Iron (Fe)",
      formula: "Fe I / Fe II",
      layer: "Deep Planetary Core",
      color: "#fb7185",
      linesNm: [438, 527, 615],
      plainDesc: "Heavy metallic iron from the very heart of a rocky planet\u2014just like Earth\u2019s iron core!",
      realWorldNote: "Finding strong iron dust means the planet has already boiled away its outer crust and mantle."
    },
    {
      id: "olivine",
      name: "Olivine Silicate (Mg-Si)",
      formula: "Mg\u2082SiO\u2084",
      layer: "Rocky Mantle",
      color: "#34d399",
      linesNm: [518, 589, 670],
      plainDesc: "A bright olive-green volcanic rock mineral that makes up most of a rocky planet\u2019s middle mantle.",
      realWorldNote: "On Earth, olivine crystals are brought to the surface by deep volcanoes like those in Hawaii."
    },
    {
      id: "calcium",
      name: "Calcium-Aluminum (Ca-Al)",
      formula: "Ca II / AlO",
      layer: "Refractory Outer Crust",
      color: "#fbbf24",
      linesNm: [397, 484, 649],
      plainDesc: "Heat-resistant rocky minerals found in a planet\u2019s outer crust that survive until extreme temperatures.",
      realWorldNote: "Astronomers look for Ca and Al oxides to tell when a planet\u2019s outermost rock shell is vaporizing."
    },
    {
      id: "sodium",
      name: "Sodium Vapor (Na)",
      formula: "Na I Doublet",
      layer: "Volatile Surface Gas",
      color: "#38bdf8",
      linesNm: [466, 589, 632],
      plainDesc: "A light, fast-evaporating element that boils off hot planetary surfaces into a glowing gas trail.",
      realWorldNote: "Sodium is the same element that gives classic golden streetlights their bright glow!"
    }
  ];
  var EXOPLANET_CASES = [
    {
      id: "pyro-1b",
      caseNumber: 1,
      name: "Pyro-1b",
      subtitle: "Boiling Iron Core",
      planetSpriteKey: "planet_pyro",
      orbitalPeriodHours: 8.4,
      periodBucket: "under_10",
      surfaceTempK: 2450,
      starTempK: 4900,
      trueDepthPct: 1.15,
      trueAsymmetry: 2.8,
      trueMassLossTonsPerSec: 32200,
      dominantMineral: "iron",
      requiresMassLossAccuracy: false,
      requiresSecondaryMineral: false,
      requiresPeriodBucket: false,
      tailColorHex: 16734774,
      tailCoreHex: 16757575,
      orbitRadiusFactor: 0.72,
      briefing: "Pyro-1b whips around its orange star every 8.4 hours! Measure its asymmetric transit dip and match its dust spectrum to identify what layer is boiling away.",
      discoveryFact: "Pyro-1b has lost so much rock over millions of years that its heavy metallic iron core is now exposed to space!"
    },
    {
      id: "magma-4c",
      caseNumber: 2,
      name: "Magma-4c",
      subtitle: "Stripped Silicate Mantle",
      planetSpriteKey: "planet_magma",
      orbitalPeriodHours: 12.1,
      periodBucket: "10_to_14",
      surfaceTempK: 2180,
      starTempK: 5250,
      trueDepthPct: 0.9,
      trueAsymmetry: 3.6,
      trueMassLossTonsPerSec: 32400,
      dominantMineral: "olivine",
      requiresMassLossAccuracy: true,
      requiresSecondaryMineral: false,
      requiresPeriodBucket: false,
      tailColorHex: 3462041,
      tailCoreHex: 16486972,
      orbitRadiusFactor: 0.84,
      briefing: "Magma-4c trails a sweeping, luminous dust plume. Now use both calipers accurately to weigh its Mass-Loss Rate in tons/second, then read its mantle chemistry!",
      discoveryFact: "Magma-4c\u2019s glowing dust tail is rich in magnesium-silicate olivine\u2014giving telescopes a direct window into a rocky planet\u2019s mantle!"
    },
    {
      id: "cinder-9d",
      caseNumber: 3,
      name: "Cinder-9d",
      subtitle: "Vaporizing Volatile Crust",
      planetSpriteKey: "planet_cinder",
      orbitalPeriodHours: 15.6,
      periodBucket: "14_to_16",
      surfaceTempK: 1960,
      starTempK: 5600,
      trueDepthPct: 1.4,
      trueAsymmetry: 4.4,
      trueMassLossTonsPerSec: 61600,
      dominantMineral: "calcium",
      secondaryMineral: "sodium",
      requiresMassLossAccuracy: true,
      requiresSecondaryMineral: true,
      requiresPeriodBucket: true,
      tailColorHex: 16498468,
      tailCoreHex: 8246268,
      orbitRadiusFactor: 0.96,
      briefing: "Full Forensic Mode! Cinder-9d has a colossal dust tail with TWO overlapping mineral signatures. Measure its mass-loss rate, identify both minerals, and classify its orbital period.",
      discoveryFact: "Cinder-9d is in an earlier stage of disintegration\u2014its refractory Calcium-Aluminum crust and volatile Sodium gas are actively boiling into space!"
    }
  ];
  var CONCEPT_POPUPS = {
    welcome_orbit: {
      id: "welcome_orbit",
      kicker: "Exoplanet Forensics 101",
      title: "Why Is This Planet Turning Into a Comet?",
      body: 'Most rocky planets orbit safely far from their stars. Ultra-Short-Period (USP) worlds orbit so close that a full "year" lasts under 16 hours! Intense starlight heats their rock above 2,000 Kelvin, boiling solid lava into a glowing comet-like dust tail.',
      callout: "Watch the planet cross the bottom of the star (toward Earth\u2019s telescope) to see its shadow and trailing dust cloud block starlight!"
    },
    light_curve: {
      id: "light_curve",
      kicker: "Real-World Telescope Tool",
      title: "What Is a Transit Light Curve?",
      body: "Even our biggest space telescopes cannot zoom in to see a tiny exoplanet directly. Instead, astronomers measure the star\u2019s total brightness over time. When a planet crosses in front of its star (a transit), the star\u2019s brightness dips slightly!",
      callout: "Drag on the graph or move the sliders to measure how deep the dip goes (Transit Depth) and how long the dust tail stretches."
    },
    asymmetry: {
      id: "asymmetry",
      kicker: "Forensic Clue",
      title: "Why Is the Starlight Dip Asymmetric?",
      body: "A normal, dust-free planet makes a neat, symmetrical U-shaped dip (shown as the faint dashed curve). A disintegrating planet drops sharply when the solid world enters (Ingress), then climbs back slowly as its huge trailing dust tail finishes crossing the star (Egress)!",
      callout: "The longer the slow recovery tail on the right side of the dip, the bigger the planet\u2019s rocky dust cloud."
    },
    mass_loss: {
      id: "mass_loss",
      kicker: "Quantitative Astronomy",
      title: "Weighing a Planet\u2019s Dust Tail",
      body: "In Case 2 and Case 3, your calipers calculate the planet\u2019s Mass-Loss Rate in tons per second! Deeper dips mean thicker dust, and higher asymmetry means a longer tail. Multiplying both reveals how fast the planet is evaporating into space.",
      callout: "Formula used in our lab: Mass-Loss Rate \u2248 Depth (%) \xD7 Asymmetry \xD7 10,000 tons/sec."
    },
    spectroscopy: {
      id: "spectroscopy",
      kicker: "Reading Starlight Barcodes",
      title: "How Do We Read Interior Chemistry?",
      body: 'When starlight shines through the planet\u2019s boiling dust tail, different minerals absorb very specific colors (wavelengths) of light\u2014leaving dark "barcode" lines in the rainbow spectrum.',
      callout: "Tap each mineral in the Reference Guide to overlay its barcode lines. When every line matches a dark dip, you\u2019ve discovered what layer of the planet is boiling away!"
    },
    multi_mineral: {
      id: "multi_mineral",
      kicker: "Advanced Case 3 Workflow",
      title: "Multi-Mineral & Orbital Period Analysis",
      body: "Real space telescopes like JWST often detect multiple elements boiling off a dying planet at the same time! In Case 3, look for BOTH the dominant rocky crust mineral and a secondary volatile trace gas, plus verify the planet\u2019s orbital period zone.",
      callout: "Tip: Overlay one mineral at a time on the spectrum to spot which two minerals explain ALL of the dark absorption lines."
    }
  };
  var GLOSSARY = [
    {
      id: "usp",
      term: "Ultra-Short-Period (USP) Planet",
      plain: 'A rocky exoplanet orbiting so close to its host star that one full orbit ("year") takes less than 16 hours\u2014sometimes even less than a school day!',
      example: "Example: Pyro-1b completes an entire orbit in just 8.4 hours."
    },
    {
      id: "transit",
      term: "Transit",
      plain: "The moment a planet passes directly between its host star and Earth\u2019s telescopes, casting a tiny shadow that dims the star.",
      example: "Astronomers have discovered thousands of exoplanets using the Transit Method."
    },
    {
      id: "light_curve",
      term: "Light Curve",
      plain: "A graph showing how bright a star looks over time. A flat line at 100% means normal brightness; a dip means something crossed in front of the star.",
      example: "Depth tells us how big the planet or dust cloud is."
    },
    {
      id: "asymmetry",
      term: "Asymmetry (Ingress vs. Egress)",
      plain: "When the two sides of a transit dip don\u2019t match! Ingress is the sharp drop when the planet enters; Egress is the slow climb back as the trailing dust tail exits.",
      example: "An asymmetry of 3.0x means the dust tail takes 3 times longer to exit than the planet took to enter."
    },
    {
      id: "mass_loss",
      term: "Mass-Loss Rate",
      plain: "How many metric tons of vaporized rock and dust are boiling off the planet every single second.",
      example: "Disintegrating worlds can lose tens of thousands of tons of rock every second\u2014like an entire mountain evaporating every few minutes!"
    },
    {
      id: "spectroscopy",
      term: "Spectroscopy",
      plain: 'Splitting starlight into a rainbow to read dark absorption "barcodes." Each chemical element leaves its own unique fingerprint.',
      example: "Iron, Olivine, and Calcium each absorb different wavelengths measured in nanometers (nm)."
    },
    {
      id: "roche_limit",
      term: "Roche Limit",
      plain: "The danger zone close to a star where the star\u2019s gravity pulls so unevenly on a planet that it helps rip rock and lava away from the surface.",
      example: "Planets orbiting inside 10 hours are dangerously close to their Roche Limit."
    },
    {
      id: "mantle_core",
      term: "Crust, Mantle & Core",
      plain: "Rocky planets have layers like a peach: a thin outer crust (calcium/aluminum), a thick rocky middle mantle (olivine silicate), and a dense metal core (iron).",
      example: "Reading a disintegrating planet\u2019s dust tail lets scientists peek straight inside another world!"
    }
  ];
  function computeMassLossTonsPerSec(depthPct, asymmetry) {
    return Math.round(depthPct * asymmetry * 1e4);
  }
  function getAstronomerRank(completedCount) {
    if (completedCount >= 3) return "Chief Exoplanet Detective";
    if (completedCount === 2) return "Lead Spectroscopist";
    if (completedCount === 1) return "Transit Analyst";
    return "Junior Observer";
  }

  // src/scenes/OrbitalScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  function computeAsymmetricFlux(phase, planetCase) {
    let d = phase - 0.25;
    if (d > 0.5) d -= 1;
    if (d < -0.5) d += 1;
    const ingressWidth = 0.036;
    const egressWidth = ingressWidth * planetCase.trueAsymmetry;
    const depth = planetCase.trueDepthPct;
    let dip = 0;
    if (d < 0) {
      const u = d / ingressWidth;
      dip = depth * Math.exp(-u * u * 2.2);
    } else {
      const u = d / egressWidth;
      const coreDip = 0.35 * depth * Math.exp(-(d / ingressWidth) * (d / ingressWidth) * 2.4);
      const tailDip = 0.65 * depth * Math.exp(-u * 1.95) * (1 / (1 + Math.pow(u, 3.2) * 0.6));
      dip = coreDip + tailDip;
    }
    return Math.max(96, Math.min(100, 100 - dip));
  }
  function computeSymmetricReferenceFlux(phase, planetCase) {
    let d = phase - 0.25;
    if (d > 0.5) d -= 1;
    if (d < -0.5) d += 1;
    const width = 0.036;
    const u = d / width;
    const dip = planetCase.trueDepthPct * Math.exp(-u * u * 2.2);
    return Math.max(96, Math.min(100, 100 - dip));
  }
  var OrbitalScene = class extends import_phaser.default.Scene {
    bgImage;
    starCoronaOuter;
    starCoronaInner;
    starSprite;
    orbitGraphics;
    sightLabel;
    planetGlow;
    planetSprite;
    dustPool = [];
    dustCursor = 0;
    emitAccum = 0;
    activeCase = EXOPLANET_CASES[0];
    phase = 0.14;
    // Start just before transit so players see the action quickly!
    speedMultiplier = 1;
    simPaused = false;
    wasInTransit = false;
    elapsedVisual = 0;
    // Computed responsive orbital geometry
    centerX = 400;
    centerY = 360;
    orbitRx = 200;
    orbitRy = 86;
    starDisplaySize = 148;
    planetDisplaySize = 46;
    onSnapshot;
    onTransitStart;
    onReady;
    resizeHandler;
    constructor() {
      super({ key: "OrbitalScene" });
    }
    setCallbacks(cbs) {
      this.onSnapshot = cbs.onSnapshot;
      this.onTransitStart = cbs.onTransitStart;
      this.onReady = cbs.onReady;
    }
    preload() {
      this.load.image("space_backdrop", "assets/backgrounds/space_backdrop.png");
      this.load.image("star_host", "assets/sprites/star_host.png");
      this.load.image("planet_pyro", "assets/sprites/planet_pyro.png");
      this.load.image("planet_magma", "assets/sprites/planet_magma.png");
      this.load.image("planet_cinder", "assets/sprites/planet_cinder.png");
    }
    create() {
      this.createGlowTexture();
      this.dustPool = [];
      this.dustCursor = 0;
      this.emitAccum = 0;
      this.phase = 0.14;
      this.wasInTransit = false;
      this.elapsedVisual = 0;
      this.bgImage = this.add.image(0, 0, "space_backdrop").setOrigin(0.5, 0.5).setDepth(0);
      this.orbitGraphics = this.add.graphics().setDepth(2);
      this.sightLabel = this.add.text(0, 0, "\u25BC TO EARTH TELESCOPES (TRANSIT LINE OF SIGHT) \u25BC", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#38bdf8",
        backgroundColor: "rgba(6, 11, 24, 0.65)",
        padding: { x: 8, y: 3 }
      }).setOrigin(0.5, 0.5).setDepth(3).setAlpha(0.85);
      this.starCoronaOuter = this.add.image(0, 0, "soft_glow").setBlendMode(import_phaser.default.BlendModes.ADD).setTint(16739115).setAlpha(0.45).setDepth(4);
      this.starCoronaInner = this.add.image(0, 0, "soft_glow").setBlendMode(import_phaser.default.BlendModes.ADD).setTint(16765565).setAlpha(0.55).setDepth(5);
      this.starSprite = this.add.image(0, 0, "star_host").setDepth(6);
      for (let i = 0; i < 96; i++) {
        const sp = this.add.image(-9999, -9999, "soft_glow").setBlendMode(import_phaser.default.BlendModes.ADD).setAlpha(0).setDepth(7);
        this.dustPool.push({
          sprite: sp,
          x: -9999,
          y: -9999,
          vx: 0,
          vy: 0,
          age: 999,
          life: 1,
          baseScale: 0.4,
          isCore: i % 3 === 0
        });
      }
      this.planetGlow = this.add.image(0, 0, "soft_glow").setBlendMode(import_phaser.default.BlendModes.ADD).setTint(this.activeCase.tailColorHex).setAlpha(0.6).setDepth(8);
      this.planetSprite = this.add.image(0, 0, this.activeCase.planetSpriteKey).setDepth(9);
      this.layoutViewport(this.scale.width, this.scale.height);
      this.prewarmDustTail();
      this.resizeHandler = (gameSize) => {
        this.layoutViewport(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.onReady?.();
      this.emitSnapshot();
    }
    createGlowTexture() {
      if (this.textures.exists("soft_glow")) return;
      const size = 64;
      const canvasTex = this.textures.createCanvas("soft_glow", size, size);
      if (!canvasTex) return;
      const ctx = canvasTex.getContext();
      const g = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
      g.addColorStop(0, "rgba(255, 255, 255, 1)");
      g.addColorStop(0.35, "rgba(255, 235, 200, 0.65)");
      g.addColorStop(0.7, "rgba(255, 160, 80, 0.18)");
      g.addColorStop(1, "rgba(255, 100, 30, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);
      canvasTex.refresh();
    }
    setCase(planetCase) {
      this.activeCase = planetCase;
      this.phase = 0.14;
      this.wasInTransit = false;
      if (this.planetSprite && this.textures.exists(planetCase.planetSpriteKey)) {
        this.planetSprite.setTexture(planetCase.planetSpriteKey);
      }
      if (this.planetGlow) {
        this.planetGlow.setTint(planetCase.tailColorHex);
      }
      this.layoutViewport(this.scale.width, this.scale.height);
      this.prewarmDustTail();
      this.emitSnapshot();
    }
    setSpeed(mult) {
      this.speedMultiplier = mult;
    }
    setPaused(paused) {
      this.simPaused = paused;
    }
    isPaused() {
      return this.simPaused;
    }
    getSpeed() {
      return this.speedMultiplier;
    }
    jumpToTransit() {
      this.phase = 0.19;
      this.wasInTransit = false;
      this.prewarmDustTail();
      this.emitSnapshot();
    }
    stepSimulation(dtSeconds) {
      const dt = Math.min(0.1, Math.max(0, dtSeconds));
      this.elapsedVisual += dt;
      const baseOrbitsPerSec = 1 / 24 * (10 / this.activeCase.orbitalPeriodHours);
      const effectiveSpeed = this.simPaused ? 0 : this.speedMultiplier;
      if (effectiveSpeed > 0) {
        this.phase = (this.phase + dt * baseOrbitsPerSec * effectiveSpeed) % 1;
      }
      this.updateOrbitVisuals(dt, effectiveSpeed);
      this.emitSnapshot();
    }
    update(_time, delta) {
      this.stepSimulation(delta / 1e3);
    }
    getPlanetPosAtPhase(p) {
      const angle = p * Math.PI * 2;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      return {
        x: this.centerX + cosA * this.orbitRx,
        y: this.centerY + sinA * this.orbitRy,
        sinA,
        cosA
      };
    }
    prewarmDustTail() {
      for (let i = 0; i < this.dustPool.length; i++) {
        const frac = i / this.dustPool.length;
        const pastPhase = (this.phase - frac * 0.22 * (this.activeCase.trueAsymmetry / 2.8) + 1) % 1;
        const pos = this.getPlanetPosAtPhase(pastPhase);
        const dx = pos.x - this.centerX;
        const dy = pos.y - this.centerY;
        const dist = Math.hypot(dx, dy) || 1;
        const outwardPush = frac * frac * (38 + this.activeCase.trueAsymmetry * 9);
        const spread = Math.sin(i * 17.3) * 0.5 * (4 + frac * 18);
        const p = this.dustPool[i];
        p.x = pos.x + dx / dist * outwardPush + -dy / dist * spread;
        p.y = pos.y + dy / dist * outwardPush + dx / dist * spread;
        p.vx = dx / dist * 26;
        p.vy = dy / dist * 26;
        p.life = 1.4;
        p.age = frac * p.life;
        p.baseScale = 0.26 + frac * 0.62;
      }
      this.updateOrbitVisuals(0.016, 0);
    }
    updateOrbitVisuals(dt, effectiveSpeed) {
      if (!this.starSprite || !this.planetSprite || !this.planetGlow) return;
      const pulse = 1 + Math.sin(this.elapsedVisual * 2.4) * 0.035;
      this.starSprite.setRotation(this.elapsedVisual * 0.04);
      this.starCoronaOuter?.setDisplaySize(this.starDisplaySize * 2.15 * pulse, this.starDisplaySize * 2.15 * pulse);
      this.starCoronaInner?.setDisplaySize(this.starDisplaySize * 1.48 * pulse, this.starDisplaySize * 1.48 * pulse);
      const pos = this.getPlanetPosAtPhase(this.phase);
      const inFront = pos.sinA >= 0;
      const planetDepth = inFront ? 9 : 3.5;
      this.planetSprite.setDepth(planetDepth);
      this.planetGlow.setDepth(planetDepth - 0.1);
      const depthScale = 0.88 + (pos.sinA + 1) * 0.12;
      const pSize = this.planetDisplaySize * depthScale;
      this.planetSprite.setPosition(pos.x, pos.y).setDisplaySize(pSize, pSize);
      this.planetSprite.setRotation(this.elapsedVisual * 0.4);
      this.planetGlow.setPosition(pos.x, pos.y).setDisplaySize(pSize * 2.1, pSize * 2.1).setAlpha(inFront ? 0.65 : 0.35);
      if (effectiveSpeed > 0) {
        const rate = 55 * Math.min(4, Math.max(1, effectiveSpeed * 0.5));
        this.emitAccum += dt * rate;
        while (this.emitAccum >= 1) {
          this.emitAccum -= 1;
          this.spawnDustParticle(pos.x, pos.y, effectiveSpeed);
        }
      }
      const stepDt = effectiveSpeed > 0 ? dt * Math.min(3.5, Math.max(0.8, effectiveSpeed * 0.45)) : 0;
      for (let i = 0; i < this.dustPool.length; i++) {
        const p = this.dustPool[i];
        if (stepDt > 0) {
          p.age += stepDt;
          p.x += p.vx * stepDt;
          p.y += p.vy * stepDt;
        }
        const t = p.age / p.life;
        if (t >= 1) {
          p.sprite.setAlpha(0);
        } else {
          const alpha = (1 - t) * (1 - t) * (p.isCore ? 0.78 : 0.45);
          const sc = p.baseScale * (0.65 + t * 0.95) * (this.planetDisplaySize / 46);
          p.sprite.setPosition(p.x, p.y).setScale(sc).setTint(p.isCore ? this.activeCase.tailCoreHex : this.activeCase.tailColorHex).setAlpha(alpha).setDepth(inFront ? 7.5 : 3.2);
        }
      }
    }
    spawnDustParticle(px, py, effectiveSpeed) {
      const p = this.dustPool[this.dustCursor];
      this.dustCursor = (this.dustCursor + 1) % this.dustPool.length;
      const dx = px - this.centerX;
      const dy = py - this.centerY;
      const dist = Math.hypot(dx, dy) || 1;
      const outX = dx / dist;
      const outY = dy / dist;
      const tanX = -outY;
      const tanY = outX;
      const jitter = (Math.random() - 0.5) * 14;
      p.x = px + (Math.random() - 0.5) * 8;
      p.y = py + (Math.random() - 0.5) * 8;
      const windSpeed = 28 + this.activeCase.trueAsymmetry * 10 + Math.random() * 14;
      const dragBack = -18 - Math.random() * 14;
      p.vx = outX * windSpeed + tanX * (dragBack + jitter);
      p.vy = outY * windSpeed + tanY * (dragBack + jitter);
      p.age = 0;
      p.life = (0.95 + this.activeCase.trueAsymmetry * 0.22) / Math.max(1, Math.sqrt(effectiveSpeed * 0.45));
      p.baseScale = p.isCore ? 0.28 + Math.random() * 0.16 : 0.42 + Math.random() * 0.34;
    }
    layoutViewport(w, h) {
      if (this.bgImage) {
        const scale = Math.max(w / 2048, h / 1024);
        this.bgImage.setPosition(w / 2, h / 2).setScale(scale);
      }
      const isPortrait = h > w && w <= 700;
      let availW = w;
      let availH = h;
      let offsetX = 0;
      let offsetY = 0;
      if (isPortrait) {
        offsetX = 0;
        offsetY = 92;
        availW = w;
        availH = Math.max(170, Math.min(280, h * 0.33));
      } else {
        const dockW = w <= 960 ? 350 : 426;
        offsetX = 0;
        offsetY = 54;
        availW = Math.max(260, w - dockW);
        availH = Math.max(200, h - 118);
      }
      this.centerX = offsetX + availW * 0.5;
      this.centerY = offsetY + availH * 0.5;
      const minDim = Math.min(availW, availH);
      const radiusFactor = this.activeCase.orbitRadiusFactor;
      this.orbitRx = Math.min(availW * 0.41, minDim * 0.48) * (0.85 + radiusFactor * 0.15);
      this.orbitRy = Math.min(availH * 0.33, this.orbitRx * 0.42);
      this.starDisplaySize = Math.max(66, Math.min(168, minDim * 0.34));
      this.planetDisplaySize = Math.max(24, Math.min(54, this.starDisplaySize * 0.32));
      this.starSprite?.setPosition(this.centerX, this.centerY).setDisplaySize(this.starDisplaySize, this.starDisplaySize);
      this.starCoronaOuter?.setPosition(this.centerX, this.centerY);
      this.starCoronaInner?.setPosition(this.centerX, this.centerY);
      if (this.orbitGraphics) {
        this.orbitGraphics.clear();
        this.orbitGraphics.lineStyle(1.5, 3718648, 0.3);
        this.orbitGraphics.strokeEllipse(this.centerX, this.centerY, this.orbitRx * 2, this.orbitRy * 2);
        this.orbitGraphics.lineStyle(2.5, 16486972, 0.55);
        this.orbitGraphics.beginPath();
        for (let i = 0; i <= 24; i++) {
          const p = 0.21 + i / 24 * 0.08;
          const pt = this.getPlanetPosAtPhase(p);
          if (i === 0) this.orbitGraphics.moveTo(pt.x, pt.y);
          else this.orbitGraphics.lineTo(pt.x, pt.y);
        }
        this.orbitGraphics.strokePath();
      }
      if (this.sightLabel) {
        this.sightLabel.setPosition(this.centerX, this.centerY + this.orbitRy + 24);
        this.sightLabel.setVisible(!isPortrait || availH >= 200);
      }
    }
    emitSnapshot() {
      const fluxPct = computeAsymmetricFlux(this.phase, this.activeCase);
      const inTransit = fluxPct < 99.92;
      if (inTransit && !this.wasInTransit) {
        this.onTransitStart?.();
      }
      this.wasInTransit = inTransit;
      const pos = this.getPlanetPosAtPhase(this.phase);
      this.onSnapshot?.({
        phase: this.phase,
        hoursElapsed: this.phase * this.activeCase.orbitalPeriodHours,
        fluxPct,
        inTransit,
        planetX: Math.round(pos.x),
        planetY: Math.round(pos.y)
      });
    }
  };

  // src/storage.ts
  var SAVE_KEY = "dust_tail_forensics_progress_v1";
  var DEFAULT_PROGRESS = {
    schemaVersion: 1,
    completedCaseIds: [],
    bestScore: 0,
    caseScores: {},
    seenPopups: [],
    tutorialCompleted: false
  };
  async function hydrateProgress() {
    const raw = await loadState(SAVE_KEY, null);
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_PROGRESS);
    }
    return {
      schemaVersion: 1,
      completedCaseIds: Array.isArray(raw.completedCaseIds) ? raw.completedCaseIds.filter((v) => typeof v === "string") : [],
      bestScore: Number.isFinite(raw.bestScore) ? raw.bestScore : 0,
      caseScores: raw.caseScores && typeof raw.caseScores === "object" ? { ...raw.caseScores } : {},
      seenPopups: Array.isArray(raw.seenPopups) ? raw.seenPopups.filter((v) => typeof v === "string") : [],
      tutorialCompleted: Boolean(raw.tutorialCompleted)
    };
  }
  async function persistProgress(progress) {
    await saveState(SAVE_KEY, progress);
  }
  function bindAutoSave(getSnapshot) {
    return registerAutoSave(() => ({ [SAVE_KEY]: getSnapshot() }), { intervalMs: 12e3 });
  }

  // src/ui/LightCurveWidget.ts
  var LightCurveWidget = class {
    constructor(canvas, onCaliperChange) {
      this.onCaliperChange = onCaliperChange;
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable for LightCurveWidget");
      this.ctx = ctx;
      this.bindPointer();
    }
    onCaliperChange;
    canvas;
    ctx;
    dragging = false;
    bindPointer() {
      const updateFromClient = (clientX, clientY) => {
        const rect = this.canvas.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const padL = 44;
        const padR = 12;
        const padT = 16;
        const padB = 24;
        const x = clientX - rect.left;
        const y = clientY - rect.top;
        const plotH = rect.height - padT - padB;
        const normY = Math.max(0, Math.min(1, (y - padT) / plotH));
        const flux = 100.1 - normY * 2.2;
        const depthPct = Math.round(Math.max(0.2, Math.min(2, 100 - flux)) * 20) / 20;
        const plotW = rect.width - padL - padR;
        const normX = Math.max(0, Math.min(1, (x - padL) / plotW));
        const phase = 0.1 + normX * 0.45;
        const deltaAfterCenter = Math.max(0.036, phase - 0.25);
        const asym = Math.round(Math.max(1, Math.min(5.5, deltaAfterCenter / 0.036)) * 10) / 10;
        this.onCaliperChange(depthPct, asym);
      };
      this.canvas.addEventListener("pointerdown", (e) => {
        this.dragging = true;
        this.canvas.setPointerCapture?.(e.pointerId);
        updateFromClient(e.clientX, e.clientY);
      });
      this.canvas.addEventListener("pointermove", (e) => {
        if (!this.dragging) return;
        updateFromClient(e.clientX, e.clientY);
      });
      const endDrag = () => {
        this.dragging = false;
      };
      this.canvas.addEventListener("pointerup", endDrag);
      this.canvas.addEventListener("pointercancel", endDrag);
    }
    render(planetCase, currentPhase, measurement) {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
        this.canvas.width = targetW;
        this.canvas.height = targetH;
      }
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(dpr, dpr);
      const w = rect.width;
      const h = rect.height;
      const padL = 44;
      const padR = 12;
      const padT = 16;
      const padB = 24;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;
      const phaseMin = 0.1;
      const phaseMax = 0.55;
      const fluxMax = 100.1;
      const fluxMin = 97.9;
      const toX = (p) => padL + (p - phaseMin) / (phaseMax - phaseMin) * plotW;
      const toY = (f) => padT + (fluxMax - f) / (fluxMax - fluxMin) * plotH;
      ctx.fillStyle = "#050914";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
      ctx.lineWidth = 1;
      ctx.font = "10px SpaceMono, monospace";
      ctx.fillStyle = "#94a3b8";
      for (const fTick of [100, 99.5, 99, 98.5, 98]) {
        const y = toY(fTick);
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(w - padR, y);
        ctx.stroke();
        ctx.fillText(`${fTick.toFixed(1)}%`, 4, y + 3);
      }
      const centerX = toX(0.25);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(centerX, padT);
      ctx.lineTo(centerX, h - padB);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      for (let i = 0; i <= 120; i++) {
        const p = phaseMin + i / 120 * (phaseMax - phaseMin);
        const f = computeSymmetricReferenceFlux(p, planetCase);
        const x = toX(p);
        const y = toY(f);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(251, 146, 60, 0.14)";
      ctx.beginPath();
      ctx.moveTo(toX(phaseMin), toY(100));
      for (let i = 0; i <= 140; i++) {
        const p = phaseMin + i / 140 * (phaseMax - phaseMin);
        const f = computeAsymmetricFlux(p, planetCase);
        ctx.lineTo(toX(p), toY(f));
      }
      ctx.lineTo(toX(phaseMax), toY(100));
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#fb923c";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i <= 140; i++) {
        const p = phaseMin + i / 140 * (phaseMax - phaseMin);
        const f = computeAsymmetricFlux(p, planetCase);
        const x = toX(p);
        const y = toY(f);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      const caliperY = toY(100 - measurement.depthPct);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(padL, caliperY);
      ctx.lineTo(w - padR, caliperY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#38bdf8";
      ctx.fillText(`Depth ${measurement.depthPct.toFixed(2)}%`, padL + 6, Math.max(padT + 10, caliperY - 4));
      const egressPhase = Math.min(phaseMax - 0.01, 0.25 + 0.036 * measurement.asymmetry);
      const egressX = toX(egressPhase);
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 3]);
      ctx.beginPath();
      ctx.moveTo(egressX, padT);
      ctx.lineTo(egressX, h - padB);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#34d399";
      ctx.textAlign = "left";
      ctx.fillText(`Tail ${measurement.asymmetry.toFixed(1)}x`, Math.min(w - 72, egressX + 5), padT + 28);
      if (currentPhase >= phaseMin && currentPhase <= phaseMax) {
        const liveFlux = computeAsymmetricFlux(currentPhase, planetCase);
        const lx = toX(currentPhase);
        const ly = toY(liveFlux);
        ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
        ctx.beginPath();
        ctx.arc(lx, ly, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(lx, ly, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#94a3b8";
      ctx.font = "10px SpaceMono, monospace";
      ctx.textAlign = "right";
      ctx.fillText("\u2190 Ingress", Math.max(padL + 58, centerX - 10), h - 7);
      ctx.textAlign = "left";
      ctx.fillText("Dust Tail Egress \u2192", Math.min(w - 118, centerX + 10), h - 7);
      ctx.restore();
    }
  };

  // src/ui/SpectrumWidget.ts
  var SpectrumWidget = class {
    canvas;
    ctx;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable for SpectrumWidget");
      this.ctx = ctx;
    }
    render(planetCase, previewMineralId) {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
        this.canvas.width = targetW;
        this.canvas.height = targetH;
      }
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(dpr, dpr);
      const w = rect.width;
      const h = rect.height;
      const padL = 12;
      const padR = 12;
      const barTop = 22;
      const barH = 54;
      const barW = w - padL - padR;
      const nmMin = 380;
      const nmMax = 700;
      const toX = (nm) => padL + (nm - nmMin) / (nmMax - nmMin) * barW;
      ctx.fillStyle = "#040710";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "10px SpaceMono, monospace";
      ctx.fillText(`OBSERVED DUST SPECTRUM: ${planetCase.name.toUpperCase()}`, padL, 14);
      const grad = ctx.createLinearGradient(padL, 0, padL + barW, 0);
      grad.addColorStop(0, "#4c1d95");
      grad.addColorStop(0.16, "#2563eb");
      grad.addColorStop(0.34, "#06b6d4");
      grad.addColorStop(0.5, "#22c55e");
      grad.addColorStop(0.68, "#eab308");
      grad.addColorStop(0.84, "#f97316");
      grad.addColorStop(1, "#b91c1c");
      ctx.fillStyle = grad;
      ctx.fillRect(padL, barTop, barW, barH);
      const domSpec = MINERALS.find((m) => m.id === planetCase.dominantMineral);
      const secSpec = planetCase.secondaryMineral ? MINERALS.find((m) => m.id === planetCase.secondaryMineral) : void 0;
      const drawAbsorptionLine = (nm, strength) => {
        const x = toX(nm);
        const width = strength > 0.8 ? 5 : 3.5;
        ctx.fillStyle = `rgba(4, 7, 16, ${strength})`;
        ctx.fillRect(x - width / 2, barTop, width, barH);
        ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
        ctx.fillRect(x - 0.75, barTop + barH, 1.5, 6);
      };
      domSpec?.linesNm.forEach((nm) => drawAbsorptionLine(nm, 0.92));
      secSpec?.linesNm.forEach((nm) => drawAbsorptionLine(nm, 0.78));
      if (previewMineralId) {
        const refSpec = MINERALS.find((m) => m.id === previewMineralId);
        if (refSpec) {
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 3]);
          refSpec.linesNm.forEach((nm) => {
            const x = toX(nm);
            ctx.beginPath();
            ctx.moveTo(x, barTop - 4);
            ctx.lineTo(x, barTop + barH + 10);
            ctx.stroke();
            ctx.fillStyle = refSpec.color;
            ctx.beginPath();
            ctx.arc(x, barTop - 4, 3.5, 0, Math.PI * 2);
            ctx.fill();
          });
          ctx.setLineDash([]);
          ctx.fillStyle = refSpec.color;
          ctx.font = "bold 10px SpaceMono, monospace";
          ctx.fillText(`REF: ${refSpec.name}`, Math.max(padL, w - 150), 14);
        }
      }
      ctx.fillStyle = "#94a3b8";
      ctx.font = "10px SpaceMono, monospace";
      for (const nm of [400, 480, 560, 640, 700]) {
        const x = toX(nm);
        ctx.fillText(`${nm}nm`, Math.min(w - 36, Math.max(padL, x - 14)), h - 6);
      }
      ctx.restore();
    }
  };

  // src/ui/HudController.ts
  var TUTORIAL_STEPS = [
    {
      title: "1. Watch the Boiling Comet-Planet",
      body: 'Pyro-1b orbits its star in just 8.4 hours! Intense starlight boils its rocky crust into a sweeping dust tail. Tap "Jump to Transit" or speed controls to watch it cross the front of the star.',
      hint: "Tip: Watch the orange planet cross the bottom arc.",
      tab: "lightcurve"
    },
    {
      title: "2. Measure the Asymmetric Dip",
      body: "Unlike a normal planet, the trailing dust tail creates a slow, stretched recovery on the right side of the graph. Drag on the Light Curve or slide the Depth & Asymmetry calipers to match the dip!",
      hint: "Tip: Line up the cyan Depth line with the bottom of the dip.",
      tab: "lightcurve"
    },
    {
      title: "3. Identify the Boiling Mineral",
      body: "Open the Spectrum tab and tap minerals in the Reference Guide until the dashed white lines match every dark barcode dip. Then head to the Report tab to submit your forensic findings!",
      hint: "Tip: Try tapping Iron (Fe) in the Spectrum tab!",
      tab: "spectrum"
    }
  ];
  var HudController = class {
    constructor(scene, sound, progress, onSaveProgress) {
      this.scene = scene;
      this.sound = sound;
      this.progress = progress;
      this.onSaveProgress = onSaveProgress;
      const lcCanvas = document.getElementById("light-curve-canvas");
      const specCanvas = document.getElementById("spectrum-canvas");
      this.lightCurveWidget = new LightCurveWidget(lcCanvas, (depthPct, asym) => {
        this.setCalipers(depthPct, asym);
      });
      this.spectrumWidget = new SpectrumWidget(specCanvas);
      this.populateMineralSelects();
      this.bindEvents();
      this.updateRankUI();
      this.loadCase(0, false);
    }
    scene;
    sound;
    progress;
    onSaveProgress;
    screen = "title";
    caseIndex = 0;
    activeTab = "lightcurve";
    tutorialStepIndex = -1;
    lastSnapshot = {
      phase: 0.14,
      hoursElapsed: 1.18,
      fluxPct: 100,
      inTransit: false,
      planetX: 0,
      planetY: 0
    };
    measurement = {
      depthPct: 0.8,
      asymmetry: 2,
      estimatedMassLoss: 16e3,
      selectedMineral: "",
      secondaryMineral: "",
      selectedPeriodBucket: "",
      previewMineral: null
    };
    lightCurveWidget;
    spectrumWidget;
    // Cached DOM references
    titleScreen = document.getElementById("title-screen");
    hudShell = document.getElementById("hud-shell");
    modalBackdrop = document.getElementById("modal-backdrop");
    modalCard = document.getElementById("modal-card");
    tutorialBanner = document.getElementById("tutorial-banner");
    hudCaseTag = document.getElementById("hud-case-tag");
    hudCaseName = document.getElementById("hud-case-name");
    hudCaseMeta = document.getElementById("hud-case-meta");
    hudRank = document.getElementById("hud-rank");
    transitBadge = document.getElementById("transit-badge");
    orbitClock = document.getElementById("orbit-clock");
    sliderDepth = document.getElementById("slider-depth");
    sliderAsym = document.getElementById("slider-asymmetry");
    valDepth = document.getElementById("val-depth");
    valAsym = document.getElementById("val-asymmetry");
    valMassLoss = document.getElementById("val-massloss");
    valTransitFit = document.getElementById("val-transit-fit");
    mineralListEl = document.getElementById("mineral-list");
    repPlanetName = document.getElementById("rep-planet-name");
    repDepth = document.getElementById("rep-depth");
    repMassLoss = document.getElementById("rep-massloss");
    repMineralSelect = document.getElementById("rep-mineral-select");
    repSecondaryRow = document.getElementById("rep-secondary-row");
    repSecondarySelect = document.getElementById("rep-secondary-select");
    repPeriodRow = document.getElementById("rep-period-row");
    repPeriodSelect = document.getElementById("rep-period-select");
    getActiveCase() {
      return EXOPLANET_CASES[this.caseIndex];
    }
    getScreen() {
      return this.screen;
    }
    getCaseIndex() {
      return this.caseIndex;
    }
    getActiveTab() {
      return this.activeTab;
    }
    getLastSnapshot() {
      return this.lastSnapshot;
    }
    getProgress() {
      return this.progress;
    }
    bindEvents() {
      document.getElementById("btn-start-game")?.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.play("chime", 0.65);
        this.startInvestigation();
      });
      document.getElementById("btn-title-glossary")?.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.play("click");
        this.openGlossaryModal();
      });
      document.getElementById("btn-cases")?.addEventListener("click", () => {
        this.sound.play("click");
        this.openCaseSelectorModal();
      });
      document.getElementById("btn-glossary")?.addEventListener("click", () => {
        this.sound.play("click");
        this.openGlossaryModal();
      });
      const muteBtn = document.getElementById("btn-mute");
      const syncMuteLabel = () => {
        muteBtn.textContent = this.sound.isMuted() ? "Sound: OFF" : "Sound: ON";
      };
      syncMuteLabel();
      muteBtn.addEventListener("click", () => {
        this.sound.toggleMute();
        syncMuteLabel();
      });
      const playPauseBtn = document.getElementById("btn-play-pause");
      playPauseBtn.addEventListener("click", () => {
        this.sound.play("click");
        const nextPaused = !this.scene.isPaused();
        this.scene.setPaused(nextPaused);
        playPauseBtn.textContent = nextPaused ? "Play" : "Pause";
      });
      const speedButtons = [
        { id: "btn-speed-1", mult: 1 },
        { id: "btn-speed-5", mult: 5 },
        { id: "btn-speed-20", mult: 20 }
      ];
      speedButtons.forEach(({ id, mult }) => {
        document.getElementById(id)?.addEventListener("click", () => {
          this.sound.play("click");
          this.scene.setSpeed(mult);
          this.scene.setPaused(false);
          playPauseBtn.textContent = "Pause";
          speedButtons.forEach((b) => {
            document.getElementById(b.id)?.classList.toggle("btn-active", b.mult === mult);
          });
        });
      });
      document.getElementById("btn-jump-transit")?.addEventListener("click", () => {
        this.sound.play("scan", 0.5);
        this.scene.jumpToTransit();
      });
      document.querySelectorAll(".dock-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          const tab = btn.dataset.tab;
          this.sound.play("click");
          this.switchTab(tab);
        });
      });
      document.getElementById("btn-to-spectrum")?.addEventListener("click", () => {
        this.sound.play("click");
        this.switchTab("spectrum");
      });
      document.getElementById("btn-to-report")?.addEventListener("click", () => {
        this.sound.play("click");
        this.switchTab("report");
      });
      this.sliderDepth.addEventListener("input", () => {
        this.setCalipers(parseFloat(this.sliderDepth.value), this.measurement.asymmetry);
      });
      this.sliderAsym.addEventListener("input", () => {
        this.setCalipers(this.measurement.depthPct, parseFloat(this.sliderAsym.value));
      });
      document.querySelectorAll(".term-chip").forEach((chip) => {
        chip.addEventListener("click", () => {
          this.sound.play("click");
          const termKey = chip.dataset.term || "asymmetry";
          this.showConceptPopup(termKey, true);
        });
      });
      this.repMineralSelect.addEventListener("change", () => {
        this.measurement.selectedMineral = this.repMineralSelect.value;
        this.renderMineralCards();
      });
      this.repSecondarySelect.addEventListener("change", () => {
        this.measurement.secondaryMineral = this.repSecondarySelect.value;
      });
      this.repPeriodSelect.addEventListener("change", () => {
        this.measurement.selectedPeriodBucket = this.repPeriodSelect.value;
      });
      document.getElementById("btn-submit-report")?.addEventListener("click", () => {
        this.submitForensicReport();
      });
      document.getElementById("btn-tut-skip")?.addEventListener("click", () => {
        this.sound.play("click");
        this.finishTutorial();
      });
      document.getElementById("btn-tut-next")?.addEventListener("click", () => {
        this.sound.play("click");
        this.advanceTutorial();
      });
      this.modalBackdrop.addEventListener("click", (e) => {
        if (e.target === this.modalBackdrop) {
          this.closeModal();
        }
      });
    }
    startInvestigation() {
      this.screen = "playing";
      this.titleScreen.classList.add("hidden");
      this.hudShell.classList.remove("hidden");
      this.loadCase(this.caseIndex, true);
      if (!this.progress.tutorialCompleted) {
        this.tutorialStepIndex = 0;
        this.renderTutorialBanner();
      } else {
        this.maybeTriggerConcept("welcome_orbit");
      }
    }
    loadCase(index, triggerPopups) {
      this.caseIndex = Math.max(0, Math.min(EXOPLANET_CASES.length - 1, index));
      const c = this.getActiveCase();
      this.scene.setCase(c);
      this.measurement = {
        depthPct: 0.65,
        asymmetry: 1.6,
        estimatedMassLoss: computeMassLossTonsPerSec(0.65, 1.6),
        selectedMineral: "",
        secondaryMineral: "",
        selectedPeriodBucket: "",
        previewMineral: null
      };
      this.sliderDepth.value = String(this.measurement.depthPct);
      this.sliderAsym.value = String(this.measurement.asymmetry);
      this.repMineralSelect.value = "";
      this.repSecondarySelect.value = "";
      this.repPeriodSelect.value = "";
      this.hudCaseTag.textContent = `CASE ${c.caseNumber} / ${EXOPLANET_CASES.length}`;
      this.hudCaseName.textContent = `${c.name} \u2014 ${c.subtitle}`;
      this.hudCaseMeta.innerHTML = `<span>Period: ${c.orbitalPeriodHours.toFixed(1)}h</span><span>Temp: ${c.surfaceTempK.toLocaleString()} K</span>`;
      this.repPlanetName.textContent = c.name;
      this.repSecondaryRow.classList.toggle("hidden", !c.requiresSecondaryMineral);
      this.repPeriodRow.classList.toggle("hidden", !c.requiresPeriodBucket);
      this.switchTab("lightcurve");
      this.syncCaliperReadouts();
      this.renderMineralCards();
      if (triggerPopups && this.screen === "playing") {
        if (c.caseNumber === 2) {
          this.maybeTriggerConcept("mass_loss");
        } else if (c.caseNumber === 3) {
          this.maybeTriggerConcept("multi_mineral");
        }
      }
    }
    onOrbitalSnapshot(snap) {
      this.lastSnapshot = snap;
      if (this.screen !== "playing") return;
      this.orbitClock.textContent = `Phase: ${snap.hoursElapsed.toFixed(2)}h | Flux: ${snap.fluxPct.toFixed(2)}%`;
      if (snap.inTransit) {
        this.transitBadge.textContent = `TRANSIT IN PROGRESS \u2014 DIP ${(100 - snap.fluxPct).toFixed(2)}%`;
        this.transitBadge.classList.remove("idle");
      } else {
        this.transitBadge.textContent = "ORBITING \u2014 AWAITING TRANSIT";
        this.transitBadge.classList.add("idle");
      }
      if (this.activeTab === "lightcurve") {
        this.lightCurveWidget.render(this.getActiveCase(), snap.phase, this.measurement);
      }
    }
    onTransitStart() {
      if (this.screen !== "playing") return;
      this.sound.play("transit", 0.45);
      if (this.progress.tutorialCompleted) {
        this.maybeTriggerConcept("asymmetry");
      }
    }
    switchTab(tab) {
      this.activeTab = tab;
      document.querySelectorAll(".dock-tab").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.tab === tab);
      });
      document.getElementById("tab-lightcurve")?.classList.toggle("hidden", tab !== "lightcurve");
      document.getElementById("tab-spectrum")?.classList.toggle("hidden", tab !== "spectrum");
      document.getElementById("tab-report")?.classList.toggle("hidden", tab !== "report");
      if (tab === "lightcurve") {
        this.lightCurveWidget.render(this.getActiveCase(), this.lastSnapshot.phase, this.measurement);
        if (this.progress.tutorialCompleted) {
          this.maybeTriggerConcept("light_curve");
        }
      } else if (tab === "spectrum") {
        this.spectrumWidget.render(this.getActiveCase(), this.measurement.previewMineral);
        this.maybeTriggerConcept("spectroscopy");
      } else if (tab === "report") {
        this.syncCaliperReadouts();
      }
    }
    setCalipers(depthPct, asymmetry) {
      this.measurement.depthPct = depthPct;
      this.measurement.asymmetry = asymmetry;
      this.measurement.estimatedMassLoss = computeMassLossTonsPerSec(depthPct, asymmetry);
      this.sliderDepth.value = String(depthPct);
      this.sliderAsym.value = String(asymmetry);
      this.syncCaliperReadouts();
      if (this.activeTab === "lightcurve") {
        this.lightCurveWidget.render(this.getActiveCase(), this.lastSnapshot.phase, this.measurement);
      }
    }
    syncCaliperReadouts() {
      const c = this.getActiveCase();
      this.valDepth.textContent = `${this.measurement.depthPct.toFixed(2)}%`;
      this.valAsym.textContent = `${this.measurement.asymmetry.toFixed(1)}x`;
      const mlText = `${this.measurement.estimatedMassLoss.toLocaleString()} t/s`;
      this.valMassLoss.textContent = mlText;
      this.repDepth.textContent = `${this.measurement.depthPct.toFixed(2)}%`;
      this.repMassLoss.textContent = mlText;
      const depthErr = Math.abs(this.measurement.depthPct - c.trueDepthPct);
      const asymErr = Math.abs(this.measurement.asymmetry - c.trueAsymmetry);
      if (depthErr <= 0.15 && asymErr <= 0.45) {
        this.valTransitFit.textContent = "Locked On!";
        this.valTransitFit.style.color = "var(--emerald)";
      } else if (depthErr <= 0.3 || asymErr <= 0.8) {
        this.valTransitFit.textContent = "Getting Close";
        this.valTransitFit.style.color = "var(--amber)";
      } else {
        this.valTransitFit.textContent = "Adjust Calipers";
        this.valTransitFit.style.color = "var(--cyan)";
      }
    }
    populateMineralSelects() {
      const opts = [
        '<option value="">Select mineral...</option>',
        ...MINERALS.map((m) => `<option value="${m.id}">${m.name} (${m.layer})</option>`)
      ].join("");
      this.repMineralSelect.innerHTML = opts;
      this.repSecondarySelect.innerHTML = opts;
    }
    renderMineralCards() {
      this.mineralListEl.innerHTML = "";
      for (const m of MINERALS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mineral-card";
        if (this.measurement.previewMineral === m.id) btn.classList.add("previewing");
        if (this.measurement.selectedMineral === m.id) btn.classList.add("selected");
        btn.innerHTML = `
        <div class="mineral-top">
          <span class="mineral-title">
            <span class="mineral-dot" style="background:${m.color}"></span>
            ${m.name}
          </span>
          <span class="mineral-layer">${m.layer}</span>
        </div>
        <p class="mineral-desc">${m.plainDesc}</p>
      `;
        btn.addEventListener("click", () => {
          this.sound.play("scan", 0.45);
          this.measurement.previewMineral = m.id;
          this.measurement.selectedMineral = m.id;
          this.repMineralSelect.value = m.id;
          this.renderMineralCards();
          this.spectrumWidget.render(this.getActiveCase(), m.id);
        });
        this.mineralListEl.appendChild(btn);
      }
    }
    submitForensicReport() {
      const c = this.getActiveCase();
      const feedback = [];
      let score = 0;
      const depthErr = Math.abs(this.measurement.depthPct - c.trueDepthPct);
      const asymErr = Math.abs(this.measurement.asymmetry - c.trueAsymmetry);
      const depthTol = c.requiresMassLossAccuracy ? 0.2 : 0.35;
      const asymTol = c.requiresMassLossAccuracy ? 0.65 : 1;
      const massLossPass = depthErr <= depthTol && asymErr <= asymTol;
      if (massLossPass) {
        score += 45;
        feedback.push({
          pass: true,
          text: `Transit Calipers Accurate! Measured ${this.measurement.estimatedMassLoss.toLocaleString()} t/s (True: ~${c.trueMassLossTonsPerSec.toLocaleString()} t/s).`
        });
      } else {
        feedback.push({
          pass: false,
          text: `Calipers need tuning: True dip is ~${c.trueDepthPct.toFixed(2)}% with ${c.trueAsymmetry.toFixed(1)}x tail asymmetry. Re-check the Light Curve tab!`
        });
      }
      const mineralPass = this.measurement.selectedMineral === c.dominantMineral;
      if (mineralPass) {
        score += 45;
        const spec = MINERALS.find((m) => m.id === c.dominantMineral);
        feedback.push({
          pass: true,
          text: `Dominant Mineral Confirmed: ${spec.name} (${spec.layer}).`
        });
      } else {
        feedback.push({
          pass: false,
          text: `Dominant mineral doesn't match the spectrum barcode. Open the Spectrum tab and compare each mineral's dashed reference lines.`
        });
      }
      let secondaryPass = true;
      if (c.requiresSecondaryMineral) {
        secondaryPass = this.measurement.secondaryMineral === c.secondaryMineral;
        if (secondaryPass) {
          score += 15;
          feedback.push({
            pass: true,
            text: `Secondary Volatile Gas Identified: Sodium Vapor (Na) detected in the outer plume!`
          });
        } else {
          feedback.push({
            pass: false,
            text: `Missing trace mineral: Look at the remaining dark absorption lines in Cinder-9d's spectrum (hint: check Sodium Vapor!).`
          });
        }
      }
      let periodPass = true;
      if (c.requiresPeriodBucket) {
        periodPass = this.measurement.selectedPeriodBucket === c.periodBucket;
        if (periodPass) {
          score += 15;
          feedback.push({
            pass: true,
            text: `Orbital Period Zone Verified: ${c.orbitalPeriodHours.toFixed(1)} hours falls in the 14\u201316 hour Outer Evaporation Zone.`
          });
        } else {
          feedback.push({
            pass: false,
            text: `Check the planet's orbital period (${c.orbitalPeriodHours.toFixed(1)} hours) in the top telemetry bar.`
          });
        }
      }
      const allPassed = massLossPass && mineralPass && secondaryPass && periodPass;
      if (allPassed) {
        this.sound.play("success", 0.7);
        if (!this.progress.completedCaseIds.includes(c.id)) {
          this.progress.completedCaseIds.push(c.id);
        }
        this.progress.caseScores[c.id] = Math.max(this.progress.caseScores[c.id] || 0, score + 10);
        this.progress.bestScore = Object.values(this.progress.caseScores).reduce((a, b) => a + b, 0);
        this.updateRankUI();
        this.onSaveProgress();
        this.finishTutorial();
      } else {
        this.sound.play("error", 0.55);
      }
      const hasNextCase = this.caseIndex < EXOPLANET_CASES.length - 1;
      const rank = getAstronomerRank(this.progress.completedCaseIds.length);
      this.modalCard.innerHTML = `
      <div class="modal-kicker">${allPassed ? "Forensic Case Solved!" : "Needs More Evidence"}</div>
      <h2 class="modal-title">${c.name}: ${allPassed ? c.subtitle : "Review Your Measurements"}</h2>
      <div class="feedback-list">
        ${feedback.map((f) => `<div class="feedback-item ${f.pass ? "pass" : "warn"}">${f.pass ? "\u2713" : "!"} ${f.text}</div>`).join("")}
      </div>
      ${allPassed ? `<div class="modal-callout"><strong>Astronomer Discovery:</strong> ${c.discoveryFact}<br><br><strong>Current Rank:</strong> ${rank}</div>` : ""}
      <div style="display:flex; gap:10px; justify-content:flex-end; flex-wrap:wrap;">
        <button id="btn-modal-close" class="btn btn-ghost" type="button">${allPassed ? "Stay on Case" : "Back to Lab"}</button>
        ${allPassed && hasNextCase ? `<button id="btn-next-case" class="btn btn-primary" type="button">Investigate Next Planet \u2192</button>` : ""}
      </div>
    `;
      this.openModal();
      document.getElementById("btn-modal-close")?.addEventListener("click", () => {
        this.sound.play("click");
        this.closeModal();
      });
      document.getElementById("btn-next-case")?.addEventListener("click", () => {
        this.sound.play("chime", 0.6);
        this.closeModal();
        this.loadCase(this.caseIndex + 1, true);
      });
    }
    renderTutorialBanner() {
      if (this.tutorialStepIndex < 0 || this.tutorialStepIndex >= TUTORIAL_STEPS.length) {
        this.tutorialBanner.classList.add("hidden");
        return;
      }
      const step = TUTORIAL_STEPS[this.tutorialStepIndex];
      this.tutorialBanner.classList.remove("hidden");
      document.getElementById("tut-step-label").textContent = `TUTORIAL ${this.tutorialStepIndex + 1} / ${TUTORIAL_STEPS.length}`;
      document.getElementById("tut-title").textContent = step.title;
      document.getElementById("tut-body").textContent = step.body;
      document.getElementById("tut-hint").textContent = step.hint;
      document.getElementById("btn-tut-next").textContent = this.tutorialStepIndex === TUTORIAL_STEPS.length - 1 ? "Start Investigating!" : "Next Step \u2192";
      this.switchTab(step.tab);
    }
    advanceTutorial() {
      if (this.tutorialStepIndex < TUTORIAL_STEPS.length - 1) {
        this.tutorialStepIndex += 1;
        this.renderTutorialBanner();
      } else {
        this.finishTutorial();
      }
    }
    finishTutorial() {
      this.tutorialStepIndex = -1;
      this.tutorialBanner.classList.add("hidden");
      if (!this.progress.tutorialCompleted) {
        this.progress.tutorialCompleted = true;
        this.onSaveProgress();
      }
    }
    maybeTriggerConcept(id) {
      if (this.progress.seenPopups.includes(id)) return;
      if (!this.modalBackdrop.classList.contains("hidden")) return;
      this.progress.seenPopups.push(id);
      this.onSaveProgress();
      this.showConceptPopup(id, false);
    }
    showConceptPopup(id, force) {
      const popup = CONCEPT_POPUPS[id];
      if (!popup) return;
      if (!force && !this.modalBackdrop.classList.contains("hidden")) return;
      this.modalCard.innerHTML = `
      <div class="modal-kicker">${popup.kicker}</div>
      <h2 class="modal-title">${popup.title}</h2>
      <p class="modal-text">${popup.body}</p>
      <div class="modal-callout">${popup.callout}</div>
      <div style="display:flex; justify-content:flex-end;">
        <button id="btn-concept-ok" class="btn btn-primary" type="button">Got It!</button>
      </div>
    `;
      this.openModal();
      document.getElementById("btn-concept-ok")?.addEventListener("click", () => {
        this.sound.play("click");
        this.closeModal();
      });
    }
    openGlossaryModal() {
      this.modalCard.innerHTML = `
      <div class="modal-kicker">K\u201312 Plain-English Field Guide</div>
      <h2 class="modal-title">Astronomy Glossary</h2>
      <div>
        ${GLOSSARY.map(
        (g) => `
          <div class="glossary-item">
            <div class="glossary-term">${g.term}</div>
            <p class="glossary-plain">${g.plain}</p>
            <p class="glossary-example">${g.example}</p>
          </div>
        `
      ).join("")}
      </div>
      <div style="display:flex; justify-content:flex-end; margin-top:14px;">
        <button id="btn-glossary-close" class="btn btn-cyan" type="button">Close Guide</button>
      </div>
    `;
      this.openModal();
      document.getElementById("btn-glossary-close")?.addEventListener("click", () => {
        this.sound.play("click");
        this.closeModal();
      });
    }
    openCaseSelectorModal() {
      const completed = this.progress.completedCaseIds;
      this.modalCard.innerHTML = `
      <div class="modal-kicker">Observatory Target Queue</div>
      <h2 class="modal-title">Select Disintegrating Exoplanet</h2>
      <div>
        ${EXOPLANET_CASES.map((c, idx) => {
        const isSolved = completed.includes(c.id);
        const isUnlocked = idx === 0 || completed.includes(EXOPLANET_CASES[idx - 1].id);
        const isCurrent = idx === this.caseIndex;
        return `
            <button
              class="case-option ${isCurrent ? "active" : ""} ${!isUnlocked ? "locked" : ""}"
              data-case-idx="${idx}"
              ${!isUnlocked ? "disabled" : ""}
              type="button"
            >
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                <strong>Case ${c.caseNumber}: ${c.name} \u2014 ${c.subtitle}</strong>
                <span style="font-family:var(--font-mono); font-size:12px; color:${isSolved ? "var(--emerald)" : isUnlocked ? "var(--amber)" : "var(--text-dim)"}">
                  ${isSolved ? "\u2713 SOLVED" : isUnlocked ? "OPEN" : "LOCKED"}
                </span>
              </div>
              <div style="font-size:12px; color:#cbd5e1; line-height:1.4;">${c.briefing}</div>
            </button>
          `;
      }).join("")}
      </div>
      <div style="display:flex; justify-content:flex-end;">
        <button id="btn-cases-close" class="btn btn-ghost" type="button">Close</button>
      </div>
    `;
      this.openModal();
      this.modalCard.querySelectorAll(".case-option:not([disabled])").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.caseIdx);
          this.sound.play("chime", 0.55);
          this.closeModal();
          this.loadCase(idx, true);
        });
      });
      document.getElementById("btn-cases-close")?.addEventListener("click", () => {
        this.sound.play("click");
        this.closeModal();
      });
    }
    updateRankUI() {
      const rank = getAstronomerRank(this.progress.completedCaseIds.length);
      this.hudRank.textContent = `Rank: ${rank}`;
    }
    openModal() {
      this.modalBackdrop.classList.remove("hidden");
    }
    closeModal() {
      this.modalBackdrop.classList.add("hidden");
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const sound = new SoundController();
    void sound.init();
    const progress = await hydrateProgress();
    const orbitalScene = new OrbitalScene();
    let hud = null;
    const saveProgress = () => {
      void persistProgress(progress);
    };
    bindAutoSave(() => progress);
    const hostEl = document.getElementById("game-canvas-host");
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: hostEl,
      backgroundColor: "#060913",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [orbitalScene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    orbitalScene.setCallbacks({
      onReady: () => {
        if (!hud) {
          hud = new HudController(orbitalScene, sound, progress, saveProgress);
        }
      },
      onSnapshot: (snap) => {
        hud?.onOrbitalSnapshot(snap);
      },
      onTransitStart: () => {
        hud?.onTransitStart();
      }
    });
    window.game = {
      get state() {
        const snap = hud?.getLastSnapshot();
        const activeCase = hud?.getActiveCase();
        const completedCount = progress.completedCaseIds.length;
        return {
          screen: hud?.getScreen() ?? "title",
          score: progress.bestScore,
          lives: 3,
          caseIndex: hud?.getCaseIndex() ?? 0,
          caseId: activeCase?.id ?? "pyro-1b",
          activeTab: hud?.getActiveTab() ?? "lightcurve",
          orbitalPhase: snap?.phase ?? 0,
          fluxPct: snap?.fluxPct ?? 100,
          inTransit: snap?.inTransit ?? false,
          speedMultiplier: orbitalScene.getSpeed(),
          paused: orbitalScene.isPaused(),
          completedCases: completedCount,
          player: {
            x: snap?.planetX ?? 0,
            y: snap?.planetY ?? 0,
            rank: getAstronomerRank(completedCount)
          }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          orbitalScene.stepSimulation(dt);
        }
      },
      pause() {
        orbitalScene.setPaused(true);
      },
      resume() {
        orbitalScene.setPaused(false);
      },
      selectCase(index) {
        hud?.loadCase(index, false);
      },
      jumpToTransit() {
        orbitalScene.jumpToTransit();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWkxT2Z2Ri9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2RhdGEvY2FzZXMudHMiLCAiLi4vc3JjL3NjZW5lcy9PcmJpdGFsU2NlbmUudHMiLCAiLi4vc3JjL3N0b3JhZ2UudHMiLCAiLi4vc3JjL3VpL0xpZ2h0Q3VydmVXaWRnZXQudHMiLCAiLi4vc3JjL3VpL1NwZWN0cnVtV2lkZ2V0LnRzIiwgIi4uL3NyYy91aS9IdWRDb250cm9sbGVyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFNvdW5kQ29udHJvbGxlciB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgZ2V0QXN0cm9ub21lclJhbmsgfSBmcm9tICcuL2RhdGEvY2FzZXMnO1xuaW1wb3J0IHsgT3JiaXRhbFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvT3JiaXRhbFNjZW5lJztcbmltcG9ydCB7IGJpbmRBdXRvU2F2ZSwgaHlkcmF0ZVByb2dyZXNzLCBwZXJzaXN0UHJvZ3Jlc3MgfSBmcm9tICcuL3N0b3JhZ2UnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vdWkvSHVkQ29udHJvbGxlcic7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3IgbG9jYWwgb2ZmbGluZSBPRkwgZm9udHMgYmVmb3JlIHJlbmRlcmluZyBjYW52YXMgbGFiZWxzXG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgZ3JhY2VmdWxseSBpZiBmb250IEFQSSBmYWlsc1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IHNvdW5kID0gbmV3IFNvdW5kQ29udHJvbGxlcigpO1xuICB2b2lkIHNvdW5kLmluaXQoKTtcblxuICBjb25zdCBwcm9ncmVzcyA9IGF3YWl0IGh5ZHJhdGVQcm9ncmVzcygpO1xuICBjb25zdCBvcmJpdGFsU2NlbmUgPSBuZXcgT3JiaXRhbFNjZW5lKCk7XG4gIGxldCBodWQ6IEh1ZENvbnRyb2xsZXIgfCBudWxsID0gbnVsbDtcblxuICBjb25zdCBzYXZlUHJvZ3Jlc3MgPSAoKSA9PiB7XG4gICAgdm9pZCBwZXJzaXN0UHJvZ3Jlc3MocHJvZ3Jlc3MpO1xuICB9O1xuICBiaW5kQXV0b1NhdmUoKCkgPT4gcHJvZ3Jlc3MpO1xuXG4gIGNvbnN0IGhvc3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNhbnZhcy1ob3N0JykhO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogaG9zdEVsLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNjA5MTMnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbb3JiaXRhbFNjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIG9yYml0YWxTY2VuZS5zZXRDYWxsYmFja3Moe1xuICAgIG9uUmVhZHk6ICgpID0+IHtcbiAgICAgIGlmICghaHVkKSB7XG4gICAgICAgIGh1ZCA9IG5ldyBIdWRDb250cm9sbGVyKG9yYml0YWxTY2VuZSwgc291bmQsIHByb2dyZXNzLCBzYXZlUHJvZ3Jlc3MpO1xuICAgICAgfVxuICAgIH0sXG4gICAgb25TbmFwc2hvdDogKHNuYXApID0+IHtcbiAgICAgIGh1ZD8ub25PcmJpdGFsU25hcHNob3Qoc25hcCk7XG4gICAgfSxcbiAgICBvblRyYW5zaXRTdGFydDogKCkgPT4ge1xuICAgICAgaHVkPy5vblRyYW5zaXRTdGFydCgpO1xuICAgIH0sXG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgYW5kIGluc3BlY3Rpb25cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgY29uc3Qgc25hcCA9IGh1ZD8uZ2V0TGFzdFNuYXBzaG90KCk7XG4gICAgICBjb25zdCBhY3RpdmVDYXNlID0gaHVkPy5nZXRBY3RpdmVDYXNlKCk7XG4gICAgICBjb25zdCBjb21wbGV0ZWRDb3VudCA9IHByb2dyZXNzLmNvbXBsZXRlZENhc2VJZHMubGVuZ3RoO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuOiBodWQ/LmdldFNjcmVlbigpID8/ICd0aXRsZScsXG4gICAgICAgIHNjb3JlOiBwcm9ncmVzcy5iZXN0U2NvcmUsXG4gICAgICAgIGxpdmVzOiAzLFxuICAgICAgICBjYXNlSW5kZXg6IGh1ZD8uZ2V0Q2FzZUluZGV4KCkgPz8gMCxcbiAgICAgICAgY2FzZUlkOiBhY3RpdmVDYXNlPy5pZCA/PyAncHlyby0xYicsXG4gICAgICAgIGFjdGl2ZVRhYjogaHVkPy5nZXRBY3RpdmVUYWIoKSA/PyAnbGlnaHRjdXJ2ZScsXG4gICAgICAgIG9yYml0YWxQaGFzZTogc25hcD8ucGhhc2UgPz8gMCxcbiAgICAgICAgZmx1eFBjdDogc25hcD8uZmx1eFBjdCA/PyAxMDAsXG4gICAgICAgIGluVHJhbnNpdDogc25hcD8uaW5UcmFuc2l0ID8/IGZhbHNlLFxuICAgICAgICBzcGVlZE11bHRpcGxpZXI6IG9yYml0YWxTY2VuZS5nZXRTcGVlZCgpLFxuICAgICAgICBwYXVzZWQ6IG9yYml0YWxTY2VuZS5pc1BhdXNlZCgpLFxuICAgICAgICBjb21wbGV0ZWRDYXNlczogY29tcGxldGVkQ291bnQsXG4gICAgICAgIHBsYXllcjoge1xuICAgICAgICAgIHg6IHNuYXA/LnBsYW5ldFggPz8gMCxcbiAgICAgICAgICB5OiBzbmFwPy5wbGFuZXRZID8/IDAsXG4gICAgICAgICAgcmFuazogZ2V0QXN0cm9ub21lclJhbmsoY29tcGxldGVkQ291bnQpLFxuICAgICAgICB9LFxuICAgICAgfTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAwLjA1KSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBvcmJpdGFsU2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBvcmJpdGFsU2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgb3JiaXRhbFNjZW5lLnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSxcbiAgICBzZWxlY3RDYXNlKGluZGV4OiBudW1iZXIpIHtcbiAgICAgIGh1ZD8ubG9hZENhc2UoaW5kZXgsIGZhbHNlKTtcbiAgICB9LFxuICAgIGp1bXBUb1RyYW5zaXQoKSB7XG4gICAgICBvcmJpdGFsU2NlbmUuanVtcFRvVHJhbnNpdCgpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdHN0cmFwKCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgU291bmRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjU1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdkdXN0X3RhaWxfZm9yZW5zaWNzX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNjAsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2FtYmllbnRfc3BhY2UubXAzJyxcbiAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICAgICAgY2hpbWU6ICdhc3NldHMvYXVkaW8vc2Z4X2NoaW1lLndhdicsXG4gICAgICB0cmFuc2l0OiAnYXNzZXRzL2F1ZGlvL3NmeF90cmFuc2l0LndhdicsXG4gICAgICBzY2FuOiAnYXNzZXRzL2F1ZGlvL3NmeF9zY2FuLndhdicsXG4gICAgICBzdWNjZXNzOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdWNjZXNzLndhdicsXG4gICAgICBlcnJvcjogJ2Fzc2V0cy9hdWRpby9zZnhfZXJyb3Iud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDkwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5KGtleTogJ2NsaWNrJyB8ICdjaGltZScgfCAndHJhbnNpdCcgfCAnc2NhbicgfCAnc3VjY2VzcycgfCAnZXJyb3InLCB2b2x1bWUgPSAwLjYpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoa2V5LCB7IHZvbHVtZSB9KTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IENvbmNlcHRQb3B1cCwgRXhvcGxhbmV0Q2FzZSwgR2xvc3NhcnlFbnRyeSwgTWluZXJhbFNwZWMgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBNSU5FUkFMUzogTWluZXJhbFNwZWNbXSA9IFtcbiAge1xuICAgIGlkOiAnaXJvbicsXG4gICAgbmFtZTogJ0lyb24gKEZlKScsXG4gICAgZm9ybXVsYTogJ0ZlIEkgLyBGZSBJSScsXG4gICAgbGF5ZXI6ICdEZWVwIFBsYW5ldGFyeSBDb3JlJyxcbiAgICBjb2xvcjogJyNmYjcxODUnLFxuICAgIGxpbmVzTm06IFs0MzgsIDUyNywgNjE1XSxcbiAgICBwbGFpbkRlc2M6ICdIZWF2eSBtZXRhbGxpYyBpcm9uIGZyb20gdGhlIHZlcnkgaGVhcnQgb2YgYSByb2NreSBwbGFuZXRcdTIwMTRqdXN0IGxpa2UgRWFydGhcdTIwMTlzIGlyb24gY29yZSEnLFxuICAgIHJlYWxXb3JsZE5vdGU6ICdGaW5kaW5nIHN0cm9uZyBpcm9uIGR1c3QgbWVhbnMgdGhlIHBsYW5ldCBoYXMgYWxyZWFkeSBib2lsZWQgYXdheSBpdHMgb3V0ZXIgY3J1c3QgYW5kIG1hbnRsZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdvbGl2aW5lJyxcbiAgICBuYW1lOiAnT2xpdmluZSBTaWxpY2F0ZSAoTWctU2kpJyxcbiAgICBmb3JtdWxhOiAnTWdcdTIwODJTaU9cdTIwODQnLFxuICAgIGxheWVyOiAnUm9ja3kgTWFudGxlJyxcbiAgICBjb2xvcjogJyMzNGQzOTknLFxuICAgIGxpbmVzTm06IFs1MTgsIDU4OSwgNjcwXSxcbiAgICBwbGFpbkRlc2M6ICdBIGJyaWdodCBvbGl2ZS1ncmVlbiB2b2xjYW5pYyByb2NrIG1pbmVyYWwgdGhhdCBtYWtlcyB1cCBtb3N0IG9mIGEgcm9ja3kgcGxhbmV0XHUyMDE5cyBtaWRkbGUgbWFudGxlLicsXG4gICAgcmVhbFdvcmxkTm90ZTogJ09uIEVhcnRoLCBvbGl2aW5lIGNyeXN0YWxzIGFyZSBicm91Z2h0IHRvIHRoZSBzdXJmYWNlIGJ5IGRlZXAgdm9sY2Fub2VzIGxpa2UgdGhvc2UgaW4gSGF3YWlpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NhbGNpdW0nLFxuICAgIG5hbWU6ICdDYWxjaXVtLUFsdW1pbnVtIChDYS1BbCknLFxuICAgIGZvcm11bGE6ICdDYSBJSSAvIEFsTycsXG4gICAgbGF5ZXI6ICdSZWZyYWN0b3J5IE91dGVyIENydXN0JyxcbiAgICBjb2xvcjogJyNmYmJmMjQnLFxuICAgIGxpbmVzTm06IFszOTcsIDQ4NCwgNjQ5XSxcbiAgICBwbGFpbkRlc2M6ICdIZWF0LXJlc2lzdGFudCByb2NreSBtaW5lcmFscyBmb3VuZCBpbiBhIHBsYW5ldFx1MjAxOXMgb3V0ZXIgY3J1c3QgdGhhdCBzdXJ2aXZlIHVudGlsIGV4dHJlbWUgdGVtcGVyYXR1cmVzLicsXG4gICAgcmVhbFdvcmxkTm90ZTogJ0FzdHJvbm9tZXJzIGxvb2sgZm9yIENhIGFuZCBBbCBveGlkZXMgdG8gdGVsbCB3aGVuIGEgcGxhbmV0XHUyMDE5cyBvdXRlcm1vc3Qgcm9jayBzaGVsbCBpcyB2YXBvcml6aW5nLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NvZGl1bScsXG4gICAgbmFtZTogJ1NvZGl1bSBWYXBvciAoTmEpJyxcbiAgICBmb3JtdWxhOiAnTmEgSSBEb3VibGV0JyxcbiAgICBsYXllcjogJ1ZvbGF0aWxlIFN1cmZhY2UgR2FzJyxcbiAgICBjb2xvcjogJyMzOGJkZjgnLFxuICAgIGxpbmVzTm06IFs0NjYsIDU4OSwgNjMyXSxcbiAgICBwbGFpbkRlc2M6ICdBIGxpZ2h0LCBmYXN0LWV2YXBvcmF0aW5nIGVsZW1lbnQgdGhhdCBib2lscyBvZmYgaG90IHBsYW5ldGFyeSBzdXJmYWNlcyBpbnRvIGEgZ2xvd2luZyBnYXMgdHJhaWwuJyxcbiAgICByZWFsV29ybGROb3RlOiAnU29kaXVtIGlzIHRoZSBzYW1lIGVsZW1lbnQgdGhhdCBnaXZlcyBjbGFzc2ljIGdvbGRlbiBzdHJlZXRsaWdodHMgdGhlaXIgYnJpZ2h0IGdsb3chJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBFWE9QTEFORVRfQ0FTRVM6IEV4b3BsYW5ldENhc2VbXSA9IFtcbiAge1xuICAgIGlkOiAncHlyby0xYicsXG4gICAgY2FzZU51bWJlcjogMSxcbiAgICBuYW1lOiAnUHlyby0xYicsXG4gICAgc3VidGl0bGU6ICdCb2lsaW5nIElyb24gQ29yZScsXG4gICAgcGxhbmV0U3ByaXRlS2V5OiAncGxhbmV0X3B5cm8nLFxuICAgIG9yYml0YWxQZXJpb2RIb3VyczogOC40LFxuICAgIHBlcmlvZEJ1Y2tldDogJ3VuZGVyXzEwJyxcbiAgICBzdXJmYWNlVGVtcEs6IDI0NTAsXG4gICAgc3RhclRlbXBLOiA0OTAwLFxuICAgIHRydWVEZXB0aFBjdDogMS4xNSxcbiAgICB0cnVlQXN5bW1ldHJ5OiAyLjgsXG4gICAgdHJ1ZU1hc3NMb3NzVG9uc1BlclNlYzogMzIyMDAsXG4gICAgZG9taW5hbnRNaW5lcmFsOiAnaXJvbicsXG4gICAgcmVxdWlyZXNNYXNzTG9zc0FjY3VyYWN5OiBmYWxzZSxcbiAgICByZXF1aXJlc1NlY29uZGFyeU1pbmVyYWw6IGZhbHNlLFxuICAgIHJlcXVpcmVzUGVyaW9kQnVja2V0OiBmYWxzZSxcbiAgICB0YWlsQ29sb3JIZXg6IDB4ZmY1YTM2LFxuICAgIHRhaWxDb3JlSGV4OiAweGZmYjM0NyxcbiAgICBvcmJpdFJhZGl1c0ZhY3RvcjogMC43MixcbiAgICBicmllZmluZzogJ1B5cm8tMWIgd2hpcHMgYXJvdW5kIGl0cyBvcmFuZ2Ugc3RhciBldmVyeSA4LjQgaG91cnMhIE1lYXN1cmUgaXRzIGFzeW1tZXRyaWMgdHJhbnNpdCBkaXAgYW5kIG1hdGNoIGl0cyBkdXN0IHNwZWN0cnVtIHRvIGlkZW50aWZ5IHdoYXQgbGF5ZXIgaXMgYm9pbGluZyBhd2F5LicsXG4gICAgZGlzY292ZXJ5RmFjdDogJ1B5cm8tMWIgaGFzIGxvc3Qgc28gbXVjaCByb2NrIG92ZXIgbWlsbGlvbnMgb2YgeWVhcnMgdGhhdCBpdHMgaGVhdnkgbWV0YWxsaWMgaXJvbiBjb3JlIGlzIG5vdyBleHBvc2VkIHRvIHNwYWNlIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21hZ21hLTRjJyxcbiAgICBjYXNlTnVtYmVyOiAyLFxuICAgIG5hbWU6ICdNYWdtYS00YycsXG4gICAgc3VidGl0bGU6ICdTdHJpcHBlZCBTaWxpY2F0ZSBNYW50bGUnLFxuICAgIHBsYW5ldFNwcml0ZUtleTogJ3BsYW5ldF9tYWdtYScsXG4gICAgb3JiaXRhbFBlcmlvZEhvdXJzOiAxMi4xLFxuICAgIHBlcmlvZEJ1Y2tldDogJzEwX3RvXzE0JyxcbiAgICBzdXJmYWNlVGVtcEs6IDIxODAsXG4gICAgc3RhclRlbXBLOiA1MjUwLFxuICAgIHRydWVEZXB0aFBjdDogMC45MCxcbiAgICB0cnVlQXN5bW1ldHJ5OiAzLjYsXG4gICAgdHJ1ZU1hc3NMb3NzVG9uc1BlclNlYzogMzI0MDAsXG4gICAgZG9taW5hbnRNaW5lcmFsOiAnb2xpdmluZScsXG4gICAgcmVxdWlyZXNNYXNzTG9zc0FjY3VyYWN5OiB0cnVlLFxuICAgIHJlcXVpcmVzU2Vjb25kYXJ5TWluZXJhbDogZmFsc2UsXG4gICAgcmVxdWlyZXNQZXJpb2RCdWNrZXQ6IGZhbHNlLFxuICAgIHRhaWxDb2xvckhleDogMHgzNGQzOTksXG4gICAgdGFpbENvcmVIZXg6IDB4ZmI5MjNjLFxuICAgIG9yYml0UmFkaXVzRmFjdG9yOiAwLjg0LFxuICAgIGJyaWVmaW5nOiAnTWFnbWEtNGMgdHJhaWxzIGEgc3dlZXBpbmcsIGx1bWlub3VzIGR1c3QgcGx1bWUuIE5vdyB1c2UgYm90aCBjYWxpcGVycyBhY2N1cmF0ZWx5IHRvIHdlaWdoIGl0cyBNYXNzLUxvc3MgUmF0ZSBpbiB0b25zL3NlY29uZCwgdGhlbiByZWFkIGl0cyBtYW50bGUgY2hlbWlzdHJ5IScsXG4gICAgZGlzY292ZXJ5RmFjdDogJ01hZ21hLTRjXHUyMDE5cyBnbG93aW5nIGR1c3QgdGFpbCBpcyByaWNoIGluIG1hZ25lc2l1bS1zaWxpY2F0ZSBvbGl2aW5lXHUyMDE0Z2l2aW5nIHRlbGVzY29wZXMgYSBkaXJlY3Qgd2luZG93IGludG8gYSByb2NreSBwbGFuZXRcdTIwMTlzIG1hbnRsZSEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjaW5kZXItOWQnLFxuICAgIGNhc2VOdW1iZXI6IDMsXG4gICAgbmFtZTogJ0NpbmRlci05ZCcsXG4gICAgc3VidGl0bGU6ICdWYXBvcml6aW5nIFZvbGF0aWxlIENydXN0JyxcbiAgICBwbGFuZXRTcHJpdGVLZXk6ICdwbGFuZXRfY2luZGVyJyxcbiAgICBvcmJpdGFsUGVyaW9kSG91cnM6IDE1LjYsXG4gICAgcGVyaW9kQnVja2V0OiAnMTRfdG9fMTYnLFxuICAgIHN1cmZhY2VUZW1wSzogMTk2MCxcbiAgICBzdGFyVGVtcEs6IDU2MDAsXG4gICAgdHJ1ZURlcHRoUGN0OiAxLjQwLFxuICAgIHRydWVBc3ltbWV0cnk6IDQuNCxcbiAgICB0cnVlTWFzc0xvc3NUb25zUGVyU2VjOiA2MTYwMCxcbiAgICBkb21pbmFudE1pbmVyYWw6ICdjYWxjaXVtJyxcbiAgICBzZWNvbmRhcnlNaW5lcmFsOiAnc29kaXVtJyxcbiAgICByZXF1aXJlc01hc3NMb3NzQWNjdXJhY3k6IHRydWUsXG4gICAgcmVxdWlyZXNTZWNvbmRhcnlNaW5lcmFsOiB0cnVlLFxuICAgIHJlcXVpcmVzUGVyaW9kQnVja2V0OiB0cnVlLFxuICAgIHRhaWxDb2xvckhleDogMHhmYmJmMjQsXG4gICAgdGFpbENvcmVIZXg6IDB4N2RkM2ZjLFxuICAgIG9yYml0UmFkaXVzRmFjdG9yOiAwLjk2LFxuICAgIGJyaWVmaW5nOiAnRnVsbCBGb3JlbnNpYyBNb2RlISBDaW5kZXItOWQgaGFzIGEgY29sb3NzYWwgZHVzdCB0YWlsIHdpdGggVFdPIG92ZXJsYXBwaW5nIG1pbmVyYWwgc2lnbmF0dXJlcy4gTWVhc3VyZSBpdHMgbWFzcy1sb3NzIHJhdGUsIGlkZW50aWZ5IGJvdGggbWluZXJhbHMsIGFuZCBjbGFzc2lmeSBpdHMgb3JiaXRhbCBwZXJpb2QuJyxcbiAgICBkaXNjb3ZlcnlGYWN0OiAnQ2luZGVyLTlkIGlzIGluIGFuIGVhcmxpZXIgc3RhZ2Ugb2YgZGlzaW50ZWdyYXRpb25cdTIwMTRpdHMgcmVmcmFjdG9yeSBDYWxjaXVtLUFsdW1pbnVtIGNydXN0IGFuZCB2b2xhdGlsZSBTb2RpdW0gZ2FzIGFyZSBhY3RpdmVseSBib2lsaW5nIGludG8gc3BhY2UhJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUX1BPUFVQUzogUmVjb3JkPHN0cmluZywgQ29uY2VwdFBvcHVwPiA9IHtcbiAgd2VsY29tZV9vcmJpdDoge1xuICAgIGlkOiAnd2VsY29tZV9vcmJpdCcsXG4gICAga2lja2VyOiAnRXhvcGxhbmV0IEZvcmVuc2ljcyAxMDEnLFxuICAgIHRpdGxlOiAnV2h5IElzIFRoaXMgUGxhbmV0IFR1cm5pbmcgSW50byBhIENvbWV0PycsXG4gICAgYm9keTogJ01vc3Qgcm9ja3kgcGxhbmV0cyBvcmJpdCBzYWZlbHkgZmFyIGZyb20gdGhlaXIgc3RhcnMuIFVsdHJhLVNob3J0LVBlcmlvZCAoVVNQKSB3b3JsZHMgb3JiaXQgc28gY2xvc2UgdGhhdCBhIGZ1bGwgXCJ5ZWFyXCIgbGFzdHMgdW5kZXIgMTYgaG91cnMhIEludGVuc2Ugc3RhcmxpZ2h0IGhlYXRzIHRoZWlyIHJvY2sgYWJvdmUgMiwwMDAgS2VsdmluLCBib2lsaW5nIHNvbGlkIGxhdmEgaW50byBhIGdsb3dpbmcgY29tZXQtbGlrZSBkdXN0IHRhaWwuJyxcbiAgICBjYWxsb3V0OiAnV2F0Y2ggdGhlIHBsYW5ldCBjcm9zcyB0aGUgYm90dG9tIG9mIHRoZSBzdGFyICh0b3dhcmQgRWFydGhcdTIwMTlzIHRlbGVzY29wZSkgdG8gc2VlIGl0cyBzaGFkb3cgYW5kIHRyYWlsaW5nIGR1c3QgY2xvdWQgYmxvY2sgc3RhcmxpZ2h0IScsXG4gIH0sXG4gIGxpZ2h0X2N1cnZlOiB7XG4gICAgaWQ6ICdsaWdodF9jdXJ2ZScsXG4gICAga2lja2VyOiAnUmVhbC1Xb3JsZCBUZWxlc2NvcGUgVG9vbCcsXG4gICAgdGl0bGU6ICdXaGF0IElzIGEgVHJhbnNpdCBMaWdodCBDdXJ2ZT8nLFxuICAgIGJvZHk6ICdFdmVuIG91ciBiaWdnZXN0IHNwYWNlIHRlbGVzY29wZXMgY2Fubm90IHpvb20gaW4gdG8gc2VlIGEgdGlueSBleG9wbGFuZXQgZGlyZWN0bHkuIEluc3RlYWQsIGFzdHJvbm9tZXJzIG1lYXN1cmUgdGhlIHN0YXJcdTIwMTlzIHRvdGFsIGJyaWdodG5lc3Mgb3ZlciB0aW1lLiBXaGVuIGEgcGxhbmV0IGNyb3NzZXMgaW4gZnJvbnQgb2YgaXRzIHN0YXIgKGEgdHJhbnNpdCksIHRoZSBzdGFyXHUyMDE5cyBicmlnaHRuZXNzIGRpcHMgc2xpZ2h0bHkhJyxcbiAgICBjYWxsb3V0OiAnRHJhZyBvbiB0aGUgZ3JhcGggb3IgbW92ZSB0aGUgc2xpZGVycyB0byBtZWFzdXJlIGhvdyBkZWVwIHRoZSBkaXAgZ29lcyAoVHJhbnNpdCBEZXB0aCkgYW5kIGhvdyBsb25nIHRoZSBkdXN0IHRhaWwgc3RyZXRjaGVzLicsXG4gIH0sXG4gIGFzeW1tZXRyeToge1xuICAgIGlkOiAnYXN5bW1ldHJ5JyxcbiAgICBraWNrZXI6ICdGb3JlbnNpYyBDbHVlJyxcbiAgICB0aXRsZTogJ1doeSBJcyB0aGUgU3RhcmxpZ2h0IERpcCBBc3ltbWV0cmljPycsXG4gICAgYm9keTogJ0Egbm9ybWFsLCBkdXN0LWZyZWUgcGxhbmV0IG1ha2VzIGEgbmVhdCwgc3ltbWV0cmljYWwgVS1zaGFwZWQgZGlwIChzaG93biBhcyB0aGUgZmFpbnQgZGFzaGVkIGN1cnZlKS4gQSBkaXNpbnRlZ3JhdGluZyBwbGFuZXQgZHJvcHMgc2hhcnBseSB3aGVuIHRoZSBzb2xpZCB3b3JsZCBlbnRlcnMgKEluZ3Jlc3MpLCB0aGVuIGNsaW1icyBiYWNrIHNsb3dseSBhcyBpdHMgaHVnZSB0cmFpbGluZyBkdXN0IHRhaWwgZmluaXNoZXMgY3Jvc3NpbmcgdGhlIHN0YXIgKEVncmVzcykhJyxcbiAgICBjYWxsb3V0OiAnVGhlIGxvbmdlciB0aGUgc2xvdyByZWNvdmVyeSB0YWlsIG9uIHRoZSByaWdodCBzaWRlIG9mIHRoZSBkaXAsIHRoZSBiaWdnZXIgdGhlIHBsYW5ldFx1MjAxOXMgcm9ja3kgZHVzdCBjbG91ZC4nLFxuICB9LFxuICBtYXNzX2xvc3M6IHtcbiAgICBpZDogJ21hc3NfbG9zcycsXG4gICAga2lja2VyOiAnUXVhbnRpdGF0aXZlIEFzdHJvbm9teScsXG4gICAgdGl0bGU6ICdXZWlnaGluZyBhIFBsYW5ldFx1MjAxOXMgRHVzdCBUYWlsJyxcbiAgICBib2R5OiAnSW4gQ2FzZSAyIGFuZCBDYXNlIDMsIHlvdXIgY2FsaXBlcnMgY2FsY3VsYXRlIHRoZSBwbGFuZXRcdTIwMTlzIE1hc3MtTG9zcyBSYXRlIGluIHRvbnMgcGVyIHNlY29uZCEgRGVlcGVyIGRpcHMgbWVhbiB0aGlja2VyIGR1c3QsIGFuZCBoaWdoZXIgYXN5bW1ldHJ5IG1lYW5zIGEgbG9uZ2VyIHRhaWwuIE11bHRpcGx5aW5nIGJvdGggcmV2ZWFscyBob3cgZmFzdCB0aGUgcGxhbmV0IGlzIGV2YXBvcmF0aW5nIGludG8gc3BhY2UuJyxcbiAgICBjYWxsb3V0OiAnRm9ybXVsYSB1c2VkIGluIG91ciBsYWI6IE1hc3MtTG9zcyBSYXRlIFx1MjI0OCBEZXB0aCAoJSkgXHUwMEQ3IEFzeW1tZXRyeSBcdTAwRDcgMTAsMDAwIHRvbnMvc2VjLicsXG4gIH0sXG4gIHNwZWN0cm9zY29weToge1xuICAgIGlkOiAnc3BlY3Ryb3Njb3B5JyxcbiAgICBraWNrZXI6ICdSZWFkaW5nIFN0YXJsaWdodCBCYXJjb2RlcycsXG4gICAgdGl0bGU6ICdIb3cgRG8gV2UgUmVhZCBJbnRlcmlvciBDaGVtaXN0cnk/JyxcbiAgICBib2R5OiAnV2hlbiBzdGFybGlnaHQgc2hpbmVzIHRocm91Z2ggdGhlIHBsYW5ldFx1MjAxOXMgYm9pbGluZyBkdXN0IHRhaWwsIGRpZmZlcmVudCBtaW5lcmFscyBhYnNvcmIgdmVyeSBzcGVjaWZpYyBjb2xvcnMgKHdhdmVsZW5ndGhzKSBvZiBsaWdodFx1MjAxNGxlYXZpbmcgZGFyayBcImJhcmNvZGVcIiBsaW5lcyBpbiB0aGUgcmFpbmJvdyBzcGVjdHJ1bS4nLFxuICAgIGNhbGxvdXQ6ICdUYXAgZWFjaCBtaW5lcmFsIGluIHRoZSBSZWZlcmVuY2UgR3VpZGUgdG8gb3ZlcmxheSBpdHMgYmFyY29kZSBsaW5lcy4gV2hlbiBldmVyeSBsaW5lIG1hdGNoZXMgYSBkYXJrIGRpcCwgeW91XHUyMDE5dmUgZGlzY292ZXJlZCB3aGF0IGxheWVyIG9mIHRoZSBwbGFuZXQgaXMgYm9pbGluZyBhd2F5IScsXG4gIH0sXG4gIG11bHRpX21pbmVyYWw6IHtcbiAgICBpZDogJ211bHRpX21pbmVyYWwnLFxuICAgIGtpY2tlcjogJ0FkdmFuY2VkIENhc2UgMyBXb3JrZmxvdycsXG4gICAgdGl0bGU6ICdNdWx0aS1NaW5lcmFsICYgT3JiaXRhbCBQZXJpb2QgQW5hbHlzaXMnLFxuICAgIGJvZHk6ICdSZWFsIHNwYWNlIHRlbGVzY29wZXMgbGlrZSBKV1NUIG9mdGVuIGRldGVjdCBtdWx0aXBsZSBlbGVtZW50cyBib2lsaW5nIG9mZiBhIGR5aW5nIHBsYW5ldCBhdCB0aGUgc2FtZSB0aW1lISBJbiBDYXNlIDMsIGxvb2sgZm9yIEJPVEggdGhlIGRvbWluYW50IHJvY2t5IGNydXN0IG1pbmVyYWwgYW5kIGEgc2Vjb25kYXJ5IHZvbGF0aWxlIHRyYWNlIGdhcywgcGx1cyB2ZXJpZnkgdGhlIHBsYW5ldFx1MjAxOXMgb3JiaXRhbCBwZXJpb2Qgem9uZS4nLFxuICAgIGNhbGxvdXQ6ICdUaXA6IE92ZXJsYXkgb25lIG1pbmVyYWwgYXQgYSB0aW1lIG9uIHRoZSBzcGVjdHJ1bSB0byBzcG90IHdoaWNoIHR3byBtaW5lcmFscyBleHBsYWluIEFMTCBvZiB0aGUgZGFyayBhYnNvcnB0aW9uIGxpbmVzLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgR0xPU1NBUlk6IEdsb3NzYXJ5RW50cnlbXSA9IFtcbiAge1xuICAgIGlkOiAndXNwJyxcbiAgICB0ZXJtOiAnVWx0cmEtU2hvcnQtUGVyaW9kIChVU1ApIFBsYW5ldCcsXG4gICAgcGxhaW46ICdBIHJvY2t5IGV4b3BsYW5ldCBvcmJpdGluZyBzbyBjbG9zZSB0byBpdHMgaG9zdCBzdGFyIHRoYXQgb25lIGZ1bGwgb3JiaXQgKFwieWVhclwiKSB0YWtlcyBsZXNzIHRoYW4gMTYgaG91cnNcdTIwMTRzb21ldGltZXMgZXZlbiBsZXNzIHRoYW4gYSBzY2hvb2wgZGF5IScsXG4gICAgZXhhbXBsZTogJ0V4YW1wbGU6IFB5cm8tMWIgY29tcGxldGVzIGFuIGVudGlyZSBvcmJpdCBpbiBqdXN0IDguNCBob3Vycy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0cmFuc2l0JyxcbiAgICB0ZXJtOiAnVHJhbnNpdCcsXG4gICAgcGxhaW46ICdUaGUgbW9tZW50IGEgcGxhbmV0IHBhc3NlcyBkaXJlY3RseSBiZXR3ZWVuIGl0cyBob3N0IHN0YXIgYW5kIEVhcnRoXHUyMDE5cyB0ZWxlc2NvcGVzLCBjYXN0aW5nIGEgdGlueSBzaGFkb3cgdGhhdCBkaW1zIHRoZSBzdGFyLicsXG4gICAgZXhhbXBsZTogJ0FzdHJvbm9tZXJzIGhhdmUgZGlzY292ZXJlZCB0aG91c2FuZHMgb2YgZXhvcGxhbmV0cyB1c2luZyB0aGUgVHJhbnNpdCBNZXRob2QuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbGlnaHRfY3VydmUnLFxuICAgIHRlcm06ICdMaWdodCBDdXJ2ZScsXG4gICAgcGxhaW46ICdBIGdyYXBoIHNob3dpbmcgaG93IGJyaWdodCBhIHN0YXIgbG9va3Mgb3ZlciB0aW1lLiBBIGZsYXQgbGluZSBhdCAxMDAlIG1lYW5zIG5vcm1hbCBicmlnaHRuZXNzOyBhIGRpcCBtZWFucyBzb21ldGhpbmcgY3Jvc3NlZCBpbiBmcm9udCBvZiB0aGUgc3Rhci4nLFxuICAgIGV4YW1wbGU6ICdEZXB0aCB0ZWxscyB1cyBob3cgYmlnIHRoZSBwbGFuZXQgb3IgZHVzdCBjbG91ZCBpcy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhc3ltbWV0cnknLFxuICAgIHRlcm06ICdBc3ltbWV0cnkgKEluZ3Jlc3MgdnMuIEVncmVzcyknLFxuICAgIHBsYWluOiAnV2hlbiB0aGUgdHdvIHNpZGVzIG9mIGEgdHJhbnNpdCBkaXAgZG9uXHUyMDE5dCBtYXRjaCEgSW5ncmVzcyBpcyB0aGUgc2hhcnAgZHJvcCB3aGVuIHRoZSBwbGFuZXQgZW50ZXJzOyBFZ3Jlc3MgaXMgdGhlIHNsb3cgY2xpbWIgYmFjayBhcyB0aGUgdHJhaWxpbmcgZHVzdCB0YWlsIGV4aXRzLicsXG4gICAgZXhhbXBsZTogJ0FuIGFzeW1tZXRyeSBvZiAzLjB4IG1lYW5zIHRoZSBkdXN0IHRhaWwgdGFrZXMgMyB0aW1lcyBsb25nZXIgdG8gZXhpdCB0aGFuIHRoZSBwbGFuZXQgdG9vayB0byBlbnRlci4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtYXNzX2xvc3MnLFxuICAgIHRlcm06ICdNYXNzLUxvc3MgUmF0ZScsXG4gICAgcGxhaW46ICdIb3cgbWFueSBtZXRyaWMgdG9ucyBvZiB2YXBvcml6ZWQgcm9jayBhbmQgZHVzdCBhcmUgYm9pbGluZyBvZmYgdGhlIHBsYW5ldCBldmVyeSBzaW5nbGUgc2Vjb25kLicsXG4gICAgZXhhbXBsZTogJ0Rpc2ludGVncmF0aW5nIHdvcmxkcyBjYW4gbG9zZSB0ZW5zIG9mIHRob3VzYW5kcyBvZiB0b25zIG9mIHJvY2sgZXZlcnkgc2Vjb25kXHUyMDE0bGlrZSBhbiBlbnRpcmUgbW91bnRhaW4gZXZhcG9yYXRpbmcgZXZlcnkgZmV3IG1pbnV0ZXMhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3BlY3Ryb3Njb3B5JyxcbiAgICB0ZXJtOiAnU3BlY3Ryb3Njb3B5JyxcbiAgICBwbGFpbjogJ1NwbGl0dGluZyBzdGFybGlnaHQgaW50byBhIHJhaW5ib3cgdG8gcmVhZCBkYXJrIGFic29ycHRpb24gXCJiYXJjb2Rlcy5cIiBFYWNoIGNoZW1pY2FsIGVsZW1lbnQgbGVhdmVzIGl0cyBvd24gdW5pcXVlIGZpbmdlcnByaW50LicsXG4gICAgZXhhbXBsZTogJ0lyb24sIE9saXZpbmUsIGFuZCBDYWxjaXVtIGVhY2ggYWJzb3JiIGRpZmZlcmVudCB3YXZlbGVuZ3RocyBtZWFzdXJlZCBpbiBuYW5vbWV0ZXJzIChubSkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncm9jaGVfbGltaXQnLFxuICAgIHRlcm06ICdSb2NoZSBMaW1pdCcsXG4gICAgcGxhaW46ICdUaGUgZGFuZ2VyIHpvbmUgY2xvc2UgdG8gYSBzdGFyIHdoZXJlIHRoZSBzdGFyXHUyMDE5cyBncmF2aXR5IHB1bGxzIHNvIHVuZXZlbmx5IG9uIGEgcGxhbmV0IHRoYXQgaXQgaGVscHMgcmlwIHJvY2sgYW5kIGxhdmEgYXdheSBmcm9tIHRoZSBzdXJmYWNlLicsXG4gICAgZXhhbXBsZTogJ1BsYW5ldHMgb3JiaXRpbmcgaW5zaWRlIDEwIGhvdXJzIGFyZSBkYW5nZXJvdXNseSBjbG9zZSB0byB0aGVpciBSb2NoZSBMaW1pdC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtYW50bGVfY29yZScsXG4gICAgdGVybTogJ0NydXN0LCBNYW50bGUgJiBDb3JlJyxcbiAgICBwbGFpbjogJ1JvY2t5IHBsYW5ldHMgaGF2ZSBsYXllcnMgbGlrZSBhIHBlYWNoOiBhIHRoaW4gb3V0ZXIgY3J1c3QgKGNhbGNpdW0vYWx1bWludW0pLCBhIHRoaWNrIHJvY2t5IG1pZGRsZSBtYW50bGUgKG9saXZpbmUgc2lsaWNhdGUpLCBhbmQgYSBkZW5zZSBtZXRhbCBjb3JlIChpcm9uKS4nLFxuICAgIGV4YW1wbGU6ICdSZWFkaW5nIGEgZGlzaW50ZWdyYXRpbmcgcGxhbmV0XHUyMDE5cyBkdXN0IHRhaWwgbGV0cyBzY2llbnRpc3RzIHBlZWsgc3RyYWlnaHQgaW5zaWRlIGFub3RoZXIgd29ybGQhJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlTWFzc0xvc3NUb25zUGVyU2VjKGRlcHRoUGN0OiBudW1iZXIsIGFzeW1tZXRyeTogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgucm91bmQoZGVwdGhQY3QgKiBhc3ltbWV0cnkgKiAxMDAwMCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRBc3Ryb25vbWVyUmFuayhjb21wbGV0ZWRDb3VudDogbnVtYmVyKTogc3RyaW5nIHtcbiAgaWYgKGNvbXBsZXRlZENvdW50ID49IDMpIHJldHVybiAnQ2hpZWYgRXhvcGxhbmV0IERldGVjdGl2ZSc7XG4gIGlmIChjb21wbGV0ZWRDb3VudCA9PT0gMikgcmV0dXJuICdMZWFkIFNwZWN0cm9zY29waXN0JztcbiAgaWYgKGNvbXBsZXRlZENvdW50ID09PSAxKSByZXR1cm4gJ1RyYW5zaXQgQW5hbHlzdCc7XG4gIHJldHVybiAnSnVuaW9yIE9ic2VydmVyJztcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBFWE9QTEFORVRfQ0FTRVMgfSBmcm9tICcuLi9kYXRhL2Nhc2VzJztcbmltcG9ydCB7IEV4b3BsYW5ldENhc2UgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgT3JiaXRhbFNuYXBzaG90IHtcbiAgcGhhc2U6IG51bWJlcjsgICAgICAgIC8vIDAuLjEsIHdoZXJlIDAuMjUgaXMgdHJhbnNpdCBjZW50ZXIgKGZyb250IG9mIHN0YXIsIGJvdHRvbSBvZiBlbGxpcHNlKVxuICBob3Vyc0VsYXBzZWQ6IG51bWJlcjtcbiAgZmx1eFBjdDogbnVtYmVyOyAgICAgIC8vIGUuZy4gOTguODUuLjEwMC4wXG4gIGluVHJhbnNpdDogYm9vbGVhbjtcbiAgcGxhbmV0WDogbnVtYmVyO1xuICBwbGFuZXRZOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBEdXN0UGFydGljbGUge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGFnZTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIGJhc2VTY2FsZTogbnVtYmVyO1xuICBpc0NvcmU6IGJvb2xlYW47XG59XG5cbi8qKlxuICogQ29tcHV0ZXMgYW4gYXN5bW1ldHJpYyB0cmFuc2l0IGxpZ2h0LWN1cnZlIGZsdXggKCUpIGZvciBhIGdpdmVuIG9yYml0YWwgcGhhc2UuXG4gKiBUcmFuc2l0IGNlbnRlciBpcyBhdCBwaGFzZSA9IDAuMjUgKHBsYW5ldCBjcm9zc2luZyBkaXJlY3RseSBiZXR3ZWVuIHN0YXIgYW5kIEVhcnRoJ3MgdGVsZXNjb3BlKS5cbiAqIC0gSW5ncmVzcyAocGxhbmV0IGVudGVyaW5nIHN0ZWxsYXIgZGlzayk6IHNoYXJwLCBzdGVlcCBkcm9wLlxuICogLSBFZ3Jlc3MgKHRyYWlsaW5nIHJvY2t5IGR1c3QgdGFpbCBleGl0aW5nKTogbG9uZywgZ3JhZHVhbCwgYXN5bW1ldHJpYyByZWNvdmVyeSFcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVBc3ltbWV0cmljRmx1eChwaGFzZTogbnVtYmVyLCBwbGFuZXRDYXNlOiBFeG9wbGFuZXRDYXNlKTogbnVtYmVyIHtcbiAgbGV0IGQgPSBwaGFzZSAtIDAuMjU7XG4gIGlmIChkID4gMC41KSBkIC09IDE7XG4gIGlmIChkIDwgLTAuNSkgZCArPSAxO1xuXG4gIGNvbnN0IGluZ3Jlc3NXaWR0aCA9IDAuMDM2O1xuICBjb25zdCBlZ3Jlc3NXaWR0aCA9IGluZ3Jlc3NXaWR0aCAqIHBsYW5ldENhc2UudHJ1ZUFzeW1tZXRyeTtcbiAgY29uc3QgZGVwdGggPSBwbGFuZXRDYXNlLnRydWVEZXB0aFBjdDtcblxuICBsZXQgZGlwID0gMDtcbiAgaWYgKGQgPCAwKSB7XG4gICAgLy8gU2hhcnAgcGxhbmV0IGluZ3Jlc3NcbiAgICBjb25zdCB1ID0gZCAvIGluZ3Jlc3NXaWR0aDtcbiAgICBkaXAgPSBkZXB0aCAqIE1hdGguZXhwKC11ICogdSAqIDIuMik7XG4gIH0gZWxzZSB7XG4gICAgLy8gR3JhZHVhbCB0cmFpbGluZyBkdXN0IHRhaWwgZWdyZXNzXG4gICAgY29uc3QgdSA9IGQgLyBlZ3Jlc3NXaWR0aDtcbiAgICAvLyBDb21iaW5lIHNvbGlkIHBsYW5ldCBjb3JlICsgZXhwb25lbnRpYWwgZHVzdC10YWlsIGRlY2F5XG4gICAgY29uc3QgY29yZURpcCA9IDAuMzUgKiBkZXB0aCAqIE1hdGguZXhwKC0oZCAvIGluZ3Jlc3NXaWR0aCkgKiAoZCAvIGluZ3Jlc3NXaWR0aCkgKiAyLjQpO1xuICAgIGNvbnN0IHRhaWxEaXAgPSAwLjY1ICogZGVwdGggKiBNYXRoLmV4cCgtdSAqIDEuOTUpICogKDEgLyAoMSArIE1hdGgucG93KHUsIDMuMikgKiAwLjYpKTtcbiAgICBkaXAgPSBjb3JlRGlwICsgdGFpbERpcDtcbiAgfVxuXG4gIHJldHVybiBNYXRoLm1heCg5Ni4wLCBNYXRoLm1pbigxMDAuMCwgMTAwLjAgLSBkaXApKTtcbn1cblxuLyoqXG4gKiBTeW1tZXRyaWNhbCBkdXN0LWZyZWUgcmVmZXJlbmNlIGN1cnZlIGZvciB2aXN1YWwgY29tcGFyaXNvbiBvbiB0aGUgTGlnaHQgQ3VydmUgZ3JhcGguXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlU3ltbWV0cmljUmVmZXJlbmNlRmx1eChwaGFzZTogbnVtYmVyLCBwbGFuZXRDYXNlOiBFeG9wbGFuZXRDYXNlKTogbnVtYmVyIHtcbiAgbGV0IGQgPSBwaGFzZSAtIDAuMjU7XG4gIGlmIChkID4gMC41KSBkIC09IDE7XG4gIGlmIChkIDwgLTAuNSkgZCArPSAxO1xuICBjb25zdCB3aWR0aCA9IDAuMDM2O1xuICBjb25zdCB1ID0gZCAvIHdpZHRoO1xuICBjb25zdCBkaXAgPSBwbGFuZXRDYXNlLnRydWVEZXB0aFBjdCAqIE1hdGguZXhwKC11ICogdSAqIDIuMik7XG4gIHJldHVybiBNYXRoLm1heCg5Ni4wLCBNYXRoLm1pbigxMDAuMCwgMTAwLjAgLSBkaXApKTtcbn1cblxuZXhwb3J0IGNsYXNzIE9yYml0YWxTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmdJbWFnZT86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzdGFyQ29yb25hT3V0ZXI/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc3RhckNvcm9uYUlubmVyPzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHN0YXJTcHJpdGU/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgb3JiaXRHcmFwaGljcz86IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzaWdodExhYmVsPzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcGxhbmV0R2xvdz86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwbGFuZXRTcHJpdGU/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG5cbiAgcHJpdmF0ZSBkdXN0UG9vbDogRHVzdFBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBkdXN0Q3Vyc29yID0gMDtcbiAgcHJpdmF0ZSBlbWl0QWNjdW0gPSAwO1xuXG4gIHByaXZhdGUgYWN0aXZlQ2FzZTogRXhvcGxhbmV0Q2FzZSA9IEVYT1BMQU5FVF9DQVNFU1swXTtcbiAgcHJpdmF0ZSBwaGFzZSA9IDAuMTQ7IC8vIFN0YXJ0IGp1c3QgYmVmb3JlIHRyYW5zaXQgc28gcGxheWVycyBzZWUgdGhlIGFjdGlvbiBxdWlja2x5IVxuICBwcml2YXRlIHNwZWVkTXVsdGlwbGllciA9IDE7XG4gIHByaXZhdGUgc2ltUGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgd2FzSW5UcmFuc2l0ID0gZmFsc2U7XG4gIHByaXZhdGUgZWxhcHNlZFZpc3VhbCA9IDA7XG5cbiAgLy8gQ29tcHV0ZWQgcmVzcG9uc2l2ZSBvcmJpdGFsIGdlb21ldHJ5XG4gIHByaXZhdGUgY2VudGVyWCA9IDQwMDtcbiAgcHJpdmF0ZSBjZW50ZXJZID0gMzYwO1xuICBwcml2YXRlIG9yYml0UnggPSAyMDA7XG4gIHByaXZhdGUgb3JiaXRSeSA9IDg2O1xuICBwcml2YXRlIHN0YXJEaXNwbGF5U2l6ZSA9IDE0ODtcbiAgcHJpdmF0ZSBwbGFuZXREaXNwbGF5U2l6ZSA9IDQ2O1xuXG4gIHByaXZhdGUgb25TbmFwc2hvdD86IChzbmFwOiBPcmJpdGFsU25hcHNob3QpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25UcmFuc2l0U3RhcnQ/OiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uUmVhZHk/OiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdPcmJpdGFsU2NlbmUnIH0pO1xuICB9XG5cbiAgc2V0Q2FsbGJhY2tzKGNiczoge1xuICAgIG9uU25hcHNob3Q/OiAoc25hcDogT3JiaXRhbFNuYXBzaG90KSA9PiB2b2lkO1xuICAgIG9uVHJhbnNpdFN0YXJ0PzogKCkgPT4gdm9pZDtcbiAgICBvblJlYWR5PzogKCkgPT4gdm9pZDtcbiAgfSk6IHZvaWQge1xuICAgIHRoaXMub25TbmFwc2hvdCA9IGNicy5vblNuYXBzaG90O1xuICAgIHRoaXMub25UcmFuc2l0U3RhcnQgPSBjYnMub25UcmFuc2l0U3RhcnQ7XG4gICAgdGhpcy5vblJlYWR5ID0gY2JzLm9uUmVhZHk7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3BhY2VfYmFja2Ryb3AnLCAnYXNzZXRzL2JhY2tncm91bmRzL3NwYWNlX2JhY2tkcm9wLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3Rhcl9ob3N0JywgJ2Fzc2V0cy9zcHJpdGVzL3N0YXJfaG9zdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BsYW5ldF9weXJvJywgJ2Fzc2V0cy9zcHJpdGVzL3BsYW5ldF9weXJvLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGxhbmV0X21hZ21hJywgJ2Fzc2V0cy9zcHJpdGVzL3BsYW5ldF9tYWdtYS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BsYW5ldF9jaW5kZXInLCAnYXNzZXRzL3Nwcml0ZXMvcGxhbmV0X2NpbmRlci5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNyZWF0ZUdsb3dUZXh0dXJlKCk7XG4gICAgdGhpcy5kdXN0UG9vbCA9IFtdO1xuICAgIHRoaXMuZHVzdEN1cnNvciA9IDA7XG4gICAgdGhpcy5lbWl0QWNjdW0gPSAwO1xuICAgIHRoaXMucGhhc2UgPSAwLjE0O1xuICAgIHRoaXMud2FzSW5UcmFuc2l0ID0gZmFsc2U7XG4gICAgdGhpcy5lbGFwc2VkVmlzdWFsID0gMDtcblxuICAgIC8vIEZ1bGwtYmxlZWQgc3BhY2UgYmFja2Ryb3BcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc3BhY2VfYmFja2Ryb3AnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuXG4gICAgLy8gT3JiaXRhbCB0cmFjayArIGxpbmUtb2Ytc2lnaHQgZ3VpZGUgZ3JhcGhpY3NcbiAgICB0aGlzLm9yYml0R3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuXG4gICAgLy8gU3VidGxlIHRlbGVzY29wZSBsaW5lLW9mLXNpZ2h0IGxhYmVsXG4gICAgdGhpcy5zaWdodExhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdcdTI1QkMgVE8gRUFSVEggVEVMRVNDT1BFUyAoVFJBTlNJVCBMSU5FIE9GIFNJR0hUKSBcdTI1QkMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGNvbG9yOiAnIzM4YmRmOCcsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoNiwgMTEsIDI0LCAwLjY1KScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogOCwgeTogMyB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMylcbiAgICAgIC5zZXRBbHBoYSgwLjg1KTtcblxuICAgIC8vIEhvc3QgU3RhciArIExheWVyZWQgQWRkaXRpdmUgQ29yb25hXG4gICAgdGhpcy5zdGFyQ29yb25hT3V0ZXIgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdzb2Z0X2dsb3cnKVxuICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpXG4gICAgICAuc2V0VGludCgweGZmNmIyYilcbiAgICAgIC5zZXRBbHBoYSgwLjQ1KVxuICAgICAgLnNldERlcHRoKDQpO1xuXG4gICAgdGhpcy5zdGFyQ29yb25hSW5uZXIgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdzb2Z0X2dsb3cnKVxuICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpXG4gICAgICAuc2V0VGludCgweGZmZDI3ZClcbiAgICAgIC5zZXRBbHBoYSgwLjU1KVxuICAgICAgLnNldERlcHRoKDUpO1xuXG4gICAgdGhpcy5zdGFyU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3N0YXJfaG9zdCcpLnNldERlcHRoKDYpO1xuXG4gICAgLy8gUHJlLWFsbG9jYXRlIGR1c3QgdGFpbCBwYXJ0aWNsZSBwb29sICg5NiBnbG93aW5nIHJvY2t5IGR1c3QgJiBlbWJlciBwYXJ0aWNsZXMpXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA5NjsgaSsrKSB7XG4gICAgICBjb25zdCBzcCA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgtOTk5OSwgLTk5OTksICdzb2Z0X2dsb3cnKVxuICAgICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERClcbiAgICAgICAgLnNldEFscGhhKDApXG4gICAgICAgIC5zZXREZXB0aCg3KTtcbiAgICAgIHRoaXMuZHVzdFBvb2wucHVzaCh7XG4gICAgICAgIHNwcml0ZTogc3AsXG4gICAgICAgIHg6IC05OTk5LFxuICAgICAgICB5OiAtOTk5OSxcbiAgICAgICAgdng6IDAsXG4gICAgICAgIHZ5OiAwLFxuICAgICAgICBhZ2U6IDk5OSxcbiAgICAgICAgbGlmZTogMSxcbiAgICAgICAgYmFzZVNjYWxlOiAwLjQsXG4gICAgICAgIGlzQ29yZTogaSAlIDMgPT09IDAsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBQbGFuZXQgZGF5c2lkZSB0aGVybWFsIGdsb3cgKyBwbGFuZXQgc3ByaXRlXG4gICAgdGhpcy5wbGFuZXRHbG93ID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnc29mdF9nbG93JylcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgLnNldFRpbnQodGhpcy5hY3RpdmVDYXNlLnRhaWxDb2xvckhleClcbiAgICAgIC5zZXRBbHBoYSgwLjYpXG4gICAgICAuc2V0RGVwdGgoOCk7XG5cbiAgICB0aGlzLnBsYW5ldFNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsIHRoaXMuYWN0aXZlQ2FzZS5wbGFuZXRTcHJpdGVLZXkpLnNldERlcHRoKDkpO1xuXG4gICAgdGhpcy5sYXlvdXRWaWV3cG9ydCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5wcmV3YXJtRHVzdFRhaWwoKTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRWaWV3cG9ydChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5vblJlYWR5Py4oKTtcbiAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVHbG93VGV4dHVyZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50ZXh0dXJlcy5leGlzdHMoJ3NvZnRfZ2xvdycpKSByZXR1cm47XG4gICAgY29uc3Qgc2l6ZSA9IDY0O1xuICAgIGNvbnN0IGNhbnZhc1RleCA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCdzb2Z0X2dsb3cnLCBzaXplLCBzaXplKTtcbiAgICBpZiAoIWNhbnZhc1RleCkgcmV0dXJuO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhc1RleC5nZXRDb250ZXh0KCk7XG4gICAgY29uc3QgZyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChzaXplIC8gMiwgc2l6ZSAvIDIsIDIsIHNpemUgLyAyLCBzaXplIC8gMiwgc2l6ZSAvIDIpO1xuICAgIGcuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDEpJyk7XG4gICAgZy5hZGRDb2xvclN0b3AoMC4zNSwgJ3JnYmEoMjU1LCAyMzUsIDIwMCwgMC42NSknKTtcbiAgICBnLmFkZENvbG9yU3RvcCgwLjcsICdyZ2JhKDI1NSwgMTYwLCA4MCwgMC4xOCknKTtcbiAgICBnLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsIDEwMCwgMzAsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHNpemUsIHNpemUpO1xuICAgIGNhbnZhc1RleC5yZWZyZXNoKCk7XG4gIH1cblxuICBzZXRDYXNlKHBsYW5ldENhc2U6IEV4b3BsYW5ldENhc2UpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZUNhc2UgPSBwbGFuZXRDYXNlO1xuICAgIHRoaXMucGhhc2UgPSAwLjE0O1xuICAgIHRoaXMud2FzSW5UcmFuc2l0ID0gZmFsc2U7XG4gICAgaWYgKHRoaXMucGxhbmV0U3ByaXRlICYmIHRoaXMudGV4dHVyZXMuZXhpc3RzKHBsYW5ldENhc2UucGxhbmV0U3ByaXRlS2V5KSkge1xuICAgICAgdGhpcy5wbGFuZXRTcHJpdGUuc2V0VGV4dHVyZShwbGFuZXRDYXNlLnBsYW5ldFNwcml0ZUtleSk7XG4gICAgfVxuICAgIGlmICh0aGlzLnBsYW5ldEdsb3cpIHtcbiAgICAgIHRoaXMucGxhbmV0R2xvdy5zZXRUaW50KHBsYW5ldENhc2UudGFpbENvbG9ySGV4KTtcbiAgICB9XG4gICAgdGhpcy5sYXlvdXRWaWV3cG9ydCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5wcmV3YXJtRHVzdFRhaWwoKTtcbiAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICB9XG5cbiAgc2V0U3BlZWQobXVsdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zcGVlZE11bHRpcGxpZXIgPSBtdWx0O1xuICB9XG5cbiAgc2V0UGF1c2VkKHBhdXNlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc2ltUGF1c2VkID0gcGF1c2VkO1xuICB9XG5cbiAgaXNQYXVzZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuc2ltUGF1c2VkO1xuICB9XG5cbiAgZ2V0U3BlZWQoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5zcGVlZE11bHRpcGxpZXI7XG4gIH1cblxuICBqdW1wVG9UcmFuc2l0KCk6IHZvaWQge1xuICAgIHRoaXMucGhhc2UgPSAwLjE5O1xuICAgIHRoaXMud2FzSW5UcmFuc2l0ID0gZmFsc2U7XG4gICAgdGhpcy5wcmV3YXJtRHVzdFRhaWwoKTtcbiAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICB9XG5cbiAgc3RlcFNpbXVsYXRpb24oZHRTZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMSwgTWF0aC5tYXgoMCwgZHRTZWNvbmRzKSk7XG4gICAgdGhpcy5lbGFwc2VkVmlzdWFsICs9IGR0O1xuXG4gICAgLy8gQmFzZSBvcmJpdGFsIHJhdGU6IDEgZnVsbCBvcmJpdCBpbiB+MjQgc2Vjb25kcyBhdCAxeCBzcGVlZCAoc28gcGxheWVycyBlbmpveSB3YXRjaGluZyB0cmFuc2l0cyEpXG4gICAgY29uc3QgYmFzZU9yYml0c1BlclNlYyA9ICgxIC8gMjQpICogKDEwIC8gdGhpcy5hY3RpdmVDYXNlLm9yYml0YWxQZXJpb2RIb3Vycyk7XG4gICAgY29uc3QgZWZmZWN0aXZlU3BlZWQgPSB0aGlzLnNpbVBhdXNlZCA/IDAgOiB0aGlzLnNwZWVkTXVsdGlwbGllcjtcblxuICAgIGlmIChlZmZlY3RpdmVTcGVlZCA+IDApIHtcbiAgICAgIHRoaXMucGhhc2UgPSAodGhpcy5waGFzZSArIGR0ICogYmFzZU9yYml0c1BlclNlYyAqIGVmZmVjdGl2ZVNwZWVkKSAlIDE7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVPcmJpdFZpc3VhbHMoZHQsIGVmZmVjdGl2ZVNwZWVkKTtcbiAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGRlbHRhIC8gMTAwMCk7XG4gIH1cblxuICBwcml2YXRlIGdldFBsYW5ldFBvc0F0UGhhc2UocDogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgc2luQTogbnVtYmVyOyBjb3NBOiBudW1iZXIgfSB7XG4gICAgY29uc3QgYW5nbGUgPSBwICogTWF0aC5QSSAqIDI7XG4gICAgY29uc3QgY29zQSA9IE1hdGguY29zKGFuZ2xlKTtcbiAgICBjb25zdCBzaW5BID0gTWF0aC5zaW4oYW5nbGUpO1xuICAgIHJldHVybiB7XG4gICAgICB4OiB0aGlzLmNlbnRlclggKyBjb3NBICogdGhpcy5vcmJpdFJ4LFxuICAgICAgeTogdGhpcy5jZW50ZXJZICsgc2luQSAqIHRoaXMub3JiaXRSeSxcbiAgICAgIHNpbkEsXG4gICAgICBjb3NBLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHByZXdhcm1EdXN0VGFpbCgpOiB2b2lkIHtcbiAgICAvLyBTZWVkIGEgdmlzaWJsZSBzd2VlcGluZyBjdXJ2ZWQgZHVzdCB0YWlsIGltbWVkaWF0ZWx5IHNvIHRoZSBzY2VuZSBsb29rcyBkcmFtYXRpYyBvbiBmcmFtZSAxIVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5kdXN0UG9vbC5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgZnJhYyA9IGkgLyB0aGlzLmR1c3RQb29sLmxlbmd0aDtcbiAgICAgIGNvbnN0IHBhc3RQaGFzZSA9ICh0aGlzLnBoYXNlIC0gZnJhYyAqIDAuMjIgKiAodGhpcy5hY3RpdmVDYXNlLnRydWVBc3ltbWV0cnkgLyAyLjgpICsgMSkgJSAxO1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5nZXRQbGFuZXRQb3NBdFBoYXNlKHBhc3RQaGFzZSk7XG4gICAgICBjb25zdCBkeCA9IHBvcy54IC0gdGhpcy5jZW50ZXJYO1xuICAgICAgY29uc3QgZHkgPSBwb3MueSAtIHRoaXMuY2VudGVyWTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSkgfHwgMTtcbiAgICAgIC8vIFJhZGlhdGlvbiBwcmVzc3VyZSBjdXJ2ZXMgdGhlIGR1c3QgdGFpbCBvdXR3YXJkIGF3YXkgZnJvbSB0aGUgc3RhciFcbiAgICAgIGNvbnN0IG91dHdhcmRQdXNoID0gZnJhYyAqIGZyYWMgKiAoMzggKyB0aGlzLmFjdGl2ZUNhc2UudHJ1ZUFzeW1tZXRyeSAqIDkpO1xuICAgICAgY29uc3Qgc3ByZWFkID0gKE1hdGguc2luKGkgKiAxNy4zKSAqIDAuNSkgKiAoNCArIGZyYWMgKiAxOCk7XG5cbiAgICAgIGNvbnN0IHAgPSB0aGlzLmR1c3RQb29sW2ldO1xuICAgICAgcC54ID0gcG9zLnggKyAoZHggLyBkaXN0KSAqIG91dHdhcmRQdXNoICsgKC1keSAvIGRpc3QpICogc3ByZWFkO1xuICAgICAgcC55ID0gcG9zLnkgKyAoZHkgLyBkaXN0KSAqIG91dHdhcmRQdXNoICsgKGR4IC8gZGlzdCkgKiBzcHJlYWQ7XG4gICAgICBwLnZ4ID0gKGR4IC8gZGlzdCkgKiAyNjtcbiAgICAgIHAudnkgPSAoZHkgLyBkaXN0KSAqIDI2O1xuICAgICAgcC5saWZlID0gMS40O1xuICAgICAgcC5hZ2UgPSBmcmFjICogcC5saWZlO1xuICAgICAgcC5iYXNlU2NhbGUgPSAwLjI2ICsgZnJhYyAqIDAuNjI7XG4gICAgfVxuICAgIHRoaXMudXBkYXRlT3JiaXRWaXN1YWxzKDAuMDE2LCAwKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlT3JiaXRWaXN1YWxzKGR0OiBudW1iZXIsIGVmZmVjdGl2ZVNwZWVkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc3RhclNwcml0ZSB8fCAhdGhpcy5wbGFuZXRTcHJpdGUgfHwgIXRoaXMucGxhbmV0R2xvdykgcmV0dXJuO1xuXG4gICAgLy8gR2VudGxlIHN0YXIgY29yb25hIGJyZWF0aGluZ1xuICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMuZWxhcHNlZFZpc3VhbCAqIDIuNCkgKiAwLjAzNTtcbiAgICB0aGlzLnN0YXJTcHJpdGUuc2V0Um90YXRpb24odGhpcy5lbGFwc2VkVmlzdWFsICogMC4wNCk7XG4gICAgdGhpcy5zdGFyQ29yb25hT3V0ZXI/LnNldERpc3BsYXlTaXplKHRoaXMuc3RhckRpc3BsYXlTaXplICogMi4xNSAqIHB1bHNlLCB0aGlzLnN0YXJEaXNwbGF5U2l6ZSAqIDIuMTUgKiBwdWxzZSk7XG4gICAgdGhpcy5zdGFyQ29yb25hSW5uZXI/LnNldERpc3BsYXlTaXplKHRoaXMuc3RhckRpc3BsYXlTaXplICogMS40OCAqIHB1bHNlLCB0aGlzLnN0YXJEaXNwbGF5U2l6ZSAqIDEuNDggKiBwdWxzZSk7XG5cbiAgICBjb25zdCBwb3MgPSB0aGlzLmdldFBsYW5ldFBvc0F0UGhhc2UodGhpcy5waGFzZSk7XG4gICAgY29uc3QgaW5Gcm9udCA9IHBvcy5zaW5BID49IDA7XG5cbiAgICAvLyBEZXB0aCBvcmRlcmluZzogcGxhbmV0IHBhc3NlcyBJTiBGUk9OVCBvZiB0aGUgc3RhciBhdCBib3R0b20gb2YgZWxsaXBzZSAoc2luQSA+IDApIGFuZCBCRUhJTkQgYXQgdG9wIChzaW5BIDwgMClcbiAgICBjb25zdCBwbGFuZXREZXB0aCA9IGluRnJvbnQgPyA5IDogMy41O1xuICAgIHRoaXMucGxhbmV0U3ByaXRlLnNldERlcHRoKHBsYW5ldERlcHRoKTtcbiAgICB0aGlzLnBsYW5ldEdsb3cuc2V0RGVwdGgocGxhbmV0RGVwdGggLSAwLjEpO1xuXG4gICAgLy8gU3VidGxlIDNEIHBlcnNwZWN0aXZlIHNjYWxlIGN1ZVxuICAgIGNvbnN0IGRlcHRoU2NhbGUgPSAwLjg4ICsgKHBvcy5zaW5BICsgMSkgKiAwLjEyO1xuICAgIGNvbnN0IHBTaXplID0gdGhpcy5wbGFuZXREaXNwbGF5U2l6ZSAqIGRlcHRoU2NhbGU7XG4gICAgdGhpcy5wbGFuZXRTcHJpdGUuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KS5zZXREaXNwbGF5U2l6ZShwU2l6ZSwgcFNpemUpO1xuICAgIHRoaXMucGxhbmV0U3ByaXRlLnNldFJvdGF0aW9uKHRoaXMuZWxhcHNlZFZpc3VhbCAqIDAuNCk7XG4gICAgdGhpcy5wbGFuZXRHbG93XG4gICAgICAuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KVxuICAgICAgLnNldERpc3BsYXlTaXplKHBTaXplICogMi4xLCBwU2l6ZSAqIDIuMSlcbiAgICAgIC5zZXRBbHBoYShpbkZyb250ID8gMC42NSA6IDAuMzUpO1xuXG4gICAgLy8gRW1pdCBuZXcgZHVzdCBwYXJ0aWNsZXMgYWxvbmcgcGxhbmV0J3Mgd2FrZVxuICAgIGlmIChlZmZlY3RpdmVTcGVlZCA+IDApIHtcbiAgICAgIGNvbnN0IHJhdGUgPSA1NSAqIE1hdGgubWluKDQsIE1hdGgubWF4KDEsIGVmZmVjdGl2ZVNwZWVkICogMC41KSk7XG4gICAgICB0aGlzLmVtaXRBY2N1bSArPSBkdCAqIHJhdGU7XG4gICAgICB3aGlsZSAodGhpcy5lbWl0QWNjdW0gPj0gMSkge1xuICAgICAgICB0aGlzLmVtaXRBY2N1bSAtPSAxO1xuICAgICAgICB0aGlzLnNwYXduRHVzdFBhcnRpY2xlKHBvcy54LCBwb3MueSwgZWZmZWN0aXZlU3BlZWQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBkdXN0IHRhaWwgcGFydGljbGVzXG4gICAgY29uc3Qgc3RlcER0ID0gZWZmZWN0aXZlU3BlZWQgPiAwID8gZHQgKiBNYXRoLm1pbigzLjUsIE1hdGgubWF4KDAuOCwgZWZmZWN0aXZlU3BlZWQgKiAwLjQ1KSkgOiAwO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5kdXN0UG9vbC5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgcCA9IHRoaXMuZHVzdFBvb2xbaV07XG4gICAgICBpZiAoc3RlcER0ID4gMCkge1xuICAgICAgICBwLmFnZSArPSBzdGVwRHQ7XG4gICAgICAgIHAueCArPSBwLnZ4ICogc3RlcER0O1xuICAgICAgICBwLnkgKz0gcC52eSAqIHN0ZXBEdDtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHQgPSBwLmFnZSAvIHAubGlmZTtcbiAgICAgIGlmICh0ID49IDEpIHtcbiAgICAgICAgcC5zcHJpdGUuc2V0QWxwaGEoMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBhbHBoYSA9ICgxIC0gdCkgKiAoMSAtIHQpICogKHAuaXNDb3JlID8gMC43OCA6IDAuNDUpO1xuICAgICAgICBjb25zdCBzYyA9IHAuYmFzZVNjYWxlICogKDAuNjUgKyB0ICogMC45NSkgKiAodGhpcy5wbGFuZXREaXNwbGF5U2l6ZSAvIDQ2KTtcbiAgICAgICAgcC5zcHJpdGVcbiAgICAgICAgICAuc2V0UG9zaXRpb24ocC54LCBwLnkpXG4gICAgICAgICAgLnNldFNjYWxlKHNjKVxuICAgICAgICAgIC5zZXRUaW50KHAuaXNDb3JlID8gdGhpcy5hY3RpdmVDYXNlLnRhaWxDb3JlSGV4IDogdGhpcy5hY3RpdmVDYXNlLnRhaWxDb2xvckhleClcbiAgICAgICAgICAuc2V0QWxwaGEoYWxwaGEpXG4gICAgICAgICAgLnNldERlcHRoKGluRnJvbnQgPyA3LjUgOiAzLjIpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25EdXN0UGFydGljbGUocHg6IG51bWJlciwgcHk6IG51bWJlciwgZWZmZWN0aXZlU3BlZWQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHAgPSB0aGlzLmR1c3RQb29sW3RoaXMuZHVzdEN1cnNvcl07XG4gICAgdGhpcy5kdXN0Q3Vyc29yID0gKHRoaXMuZHVzdEN1cnNvciArIDEpICUgdGhpcy5kdXN0UG9vbC5sZW5ndGg7XG5cbiAgICBjb25zdCBkeCA9IHB4IC0gdGhpcy5jZW50ZXJYO1xuICAgIGNvbnN0IGR5ID0gcHkgLSB0aGlzLmNlbnRlclk7XG4gICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KSB8fCAxO1xuICAgIC8vIE91dHdhcmQgc3RlbGxhciB3aW5kICsgc2xpZ2h0IHRyYWlsaW5nIHRhbmdlbnRcbiAgICBjb25zdCBvdXRYID0gZHggLyBkaXN0O1xuICAgIGNvbnN0IG91dFkgPSBkeSAvIGRpc3Q7XG4gICAgY29uc3QgdGFuWCA9IC1vdXRZO1xuICAgIGNvbnN0IHRhblkgPSBvdXRYO1xuXG4gICAgY29uc3Qgaml0dGVyID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTQ7XG4gICAgcC54ID0gcHggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA4O1xuICAgIHAueSA9IHB5ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogODtcbiAgICBjb25zdCB3aW5kU3BlZWQgPSAyOCArIHRoaXMuYWN0aXZlQ2FzZS50cnVlQXN5bW1ldHJ5ICogMTAgKyBNYXRoLnJhbmRvbSgpICogMTQ7XG4gICAgY29uc3QgZHJhZ0JhY2sgPSAtMTggLSBNYXRoLnJhbmRvbSgpICogMTQ7XG4gICAgcC52eCA9IG91dFggKiB3aW5kU3BlZWQgKyB0YW5YICogKGRyYWdCYWNrICsgaml0dGVyKTtcbiAgICBwLnZ5ID0gb3V0WSAqIHdpbmRTcGVlZCArIHRhblkgKiAoZHJhZ0JhY2sgKyBqaXR0ZXIpO1xuICAgIHAuYWdlID0gMDtcbiAgICBwLmxpZmUgPSAoMC45NSArIHRoaXMuYWN0aXZlQ2FzZS50cnVlQXN5bW1ldHJ5ICogMC4yMikgLyBNYXRoLm1heCgxLCBNYXRoLnNxcnQoZWZmZWN0aXZlU3BlZWQgKiAwLjQ1KSk7XG4gICAgcC5iYXNlU2NhbGUgPSBwLmlzQ29yZSA/IDAuMjggKyBNYXRoLnJhbmRvbSgpICogMC4xNiA6IDAuNDIgKyBNYXRoLnJhbmRvbSgpICogMC4zNDtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0Vmlld3BvcnQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBDb3ZlciBiYWNrZHJvcCBjbGVhbmx5IHdpdGhvdXQgZGlzdG9ydGlvblxuICAgIGlmICh0aGlzLmJnSW1hZ2UpIHtcbiAgICAgIGNvbnN0IHNjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNjYWxlKHNjYWxlKTtcbiAgICB9XG5cbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gaCA+IHcgJiYgdyA8PSA3MDA7XG4gICAgbGV0IGF2YWlsVyA9IHc7XG4gICAgbGV0IGF2YWlsSCA9IGg7XG4gICAgbGV0IG9mZnNldFggPSAwO1xuICAgIGxldCBvZmZzZXRZID0gMDtcblxuICAgIGlmIChpc1BvcnRyYWl0KSB7XG4gICAgICAvLyBQb3J0cmFpdCBwaG9uZTogb3JiaXRhbCB2aWV3cG9ydCBzaXRzIGNsZWFubHkgaW4gdGhlIHVwcGVyIHNwYWNlIGJhbmQgYmVsb3cgdGhlIHRvcCBoZWFkZXJcbiAgICAgIG9mZnNldFggPSAwO1xuICAgICAgb2Zmc2V0WSA9IDkyO1xuICAgICAgYXZhaWxXID0gdztcbiAgICAgIGF2YWlsSCA9IE1hdGgubWF4KDE3MCwgTWF0aC5taW4oMjgwLCBoICogMC4zMykpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBEZXNrdG9wIC8gRWRpdG9yIFBhbmUgLyBMYW5kc2NhcGUgcGhvbmU6IHJpZ2h0IGNvbHVtbiBob2xkcyB0aGUgSW5zdHJ1bWVudCBEb2NrXG4gICAgICBjb25zdCBkb2NrVyA9IHcgPD0gOTYwID8gMzUwIDogNDI2O1xuICAgICAgb2Zmc2V0WCA9IDA7XG4gICAgICBvZmZzZXRZID0gNTQ7XG4gICAgICBhdmFpbFcgPSBNYXRoLm1heCgyNjAsIHcgLSBkb2NrVyk7XG4gICAgICBhdmFpbEggPSBNYXRoLm1heCgyMDAsIGggLSAxMTgpO1xuICAgIH1cblxuICAgIHRoaXMuY2VudGVyWCA9IG9mZnNldFggKyBhdmFpbFcgKiAwLjU7XG4gICAgdGhpcy5jZW50ZXJZID0gb2Zmc2V0WSArIGF2YWlsSCAqIDAuNTtcblxuICAgIGNvbnN0IG1pbkRpbSA9IE1hdGgubWluKGF2YWlsVywgYXZhaWxIKTtcbiAgICBjb25zdCByYWRpdXNGYWN0b3IgPSB0aGlzLmFjdGl2ZUNhc2Uub3JiaXRSYWRpdXNGYWN0b3I7XG4gICAgdGhpcy5vcmJpdFJ4ID0gTWF0aC5taW4oYXZhaWxXICogMC40MSwgbWluRGltICogMC40OCkgKiAoMC44NSArIHJhZGl1c0ZhY3RvciAqIDAuMTUpO1xuICAgIHRoaXMub3JiaXRSeSA9IE1hdGgubWluKGF2YWlsSCAqIDAuMzMsIHRoaXMub3JiaXRSeCAqIDAuNDIpO1xuICAgIHRoaXMuc3RhckRpc3BsYXlTaXplID0gTWF0aC5tYXgoNjYsIE1hdGgubWluKDE2OCwgbWluRGltICogMC4zNCkpO1xuICAgIHRoaXMucGxhbmV0RGlzcGxheVNpemUgPSBNYXRoLm1heCgyNCwgTWF0aC5taW4oNTQsIHRoaXMuc3RhckRpc3BsYXlTaXplICogMC4zMikpO1xuXG4gICAgdGhpcy5zdGFyU3ByaXRlPy5zZXRQb3NpdGlvbih0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSkuc2V0RGlzcGxheVNpemUodGhpcy5zdGFyRGlzcGxheVNpemUsIHRoaXMuc3RhckRpc3BsYXlTaXplKTtcbiAgICB0aGlzLnN0YXJDb3JvbmFPdXRlcj8uc2V0UG9zaXRpb24odGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclkpO1xuICAgIHRoaXMuc3RhckNvcm9uYUlubmVyPy5zZXRQb3NpdGlvbih0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSk7XG5cbiAgICAvLyBSZWRyYXcgb3JiaXRhbCB0cmFjayBlbGxpcHNlICsgdGVsZXNjb3BlIHNpZ2h0bGluZVxuICAgIGlmICh0aGlzLm9yYml0R3JhcGhpY3MpIHtcbiAgICAgIHRoaXMub3JiaXRHcmFwaGljcy5jbGVhcigpO1xuICAgICAgdGhpcy5vcmJpdEdyYXBoaWNzLmxpbmVTdHlsZSgxLjUsIDB4MzhiZGY4LCAwLjMpO1xuICAgICAgdGhpcy5vcmJpdEdyYXBoaWNzLnN0cm9rZUVsbGlwc2UodGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclksIHRoaXMub3JiaXRSeCAqIDIsIHRoaXMub3JiaXRSeSAqIDIpO1xuXG4gICAgICAvLyBIaWdobGlnaHQgdHJhbnNpdCBhcmMgYWNyb3NzIHRoZSBmcm9udCBvZiB0aGUgc3RhclxuICAgICAgdGhpcy5vcmJpdEdyYXBoaWNzLmxpbmVTdHlsZSgyLjUsIDB4ZmI5MjNjLCAwLjU1KTtcbiAgICAgIHRoaXMub3JiaXRHcmFwaGljcy5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDI0OyBpKyspIHtcbiAgICAgICAgY29uc3QgcCA9IDAuMjEgKyAoaSAvIDI0KSAqIDAuMDg7XG4gICAgICAgIGNvbnN0IHB0ID0gdGhpcy5nZXRQbGFuZXRQb3NBdFBoYXNlKHApO1xuICAgICAgICBpZiAoaSA9PT0gMCkgdGhpcy5vcmJpdEdyYXBoaWNzLm1vdmVUbyhwdC54LCBwdC55KTtcbiAgICAgICAgZWxzZSB0aGlzLm9yYml0R3JhcGhpY3MubGluZVRvKHB0LngsIHB0LnkpO1xuICAgICAgfVxuICAgICAgdGhpcy5vcmJpdEdyYXBoaWNzLnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zaWdodExhYmVsKSB7XG4gICAgICB0aGlzLnNpZ2h0TGFiZWwuc2V0UG9zaXRpb24odGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclkgKyB0aGlzLm9yYml0UnkgKyAyNCk7XG4gICAgICB0aGlzLnNpZ2h0TGFiZWwuc2V0VmlzaWJsZSghaXNQb3J0cmFpdCB8fCBhdmFpbEggPj0gMjAwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGVtaXRTbmFwc2hvdCgpOiB2b2lkIHtcbiAgICBjb25zdCBmbHV4UGN0ID0gY29tcHV0ZUFzeW1tZXRyaWNGbHV4KHRoaXMucGhhc2UsIHRoaXMuYWN0aXZlQ2FzZSk7XG4gICAgY29uc3QgaW5UcmFuc2l0ID0gZmx1eFBjdCA8IDk5LjkyO1xuICAgIGlmIChpblRyYW5zaXQgJiYgIXRoaXMud2FzSW5UcmFuc2l0KSB7XG4gICAgICB0aGlzLm9uVHJhbnNpdFN0YXJ0Py4oKTtcbiAgICB9XG4gICAgdGhpcy53YXNJblRyYW5zaXQgPSBpblRyYW5zaXQ7XG5cbiAgICBjb25zdCBwb3MgPSB0aGlzLmdldFBsYW5ldFBvc0F0UGhhc2UodGhpcy5waGFzZSk7XG4gICAgdGhpcy5vblNuYXBzaG90Py4oe1xuICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICBob3Vyc0VsYXBzZWQ6IHRoaXMucGhhc2UgKiB0aGlzLmFjdGl2ZUNhc2Uub3JiaXRhbFBlcmlvZEhvdXJzLFxuICAgICAgZmx1eFBjdCxcbiAgICAgIGluVHJhbnNpdCxcbiAgICAgIHBsYW5ldFg6IE1hdGgucm91bmQocG9zLngpLFxuICAgICAgcGxhbmV0WTogTWF0aC5yb3VuZChwb3MueSksXG4gICAgfSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgUGxheWVyUHJvZ3Jlc3MgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnZHVzdF90YWlsX2ZvcmVuc2ljc19wcm9ncmVzc192MSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1BST0dSRVNTOiBQbGF5ZXJQcm9ncmVzcyA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgY29tcGxldGVkQ2FzZUlkczogW10sXG4gIGJlc3RTY29yZTogMCxcbiAgY2FzZVNjb3Jlczoge30sXG4gIHNlZW5Qb3B1cHM6IFtdLFxuICB0dXRvcmlhbENvbXBsZXRlZDogZmFsc2UsXG59O1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gaHlkcmF0ZVByb2dyZXNzKCk6IFByb21pc2U8UGxheWVyUHJvZ3Jlc3M+IHtcbiAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8UGxheWVyUHJvZ3Jlc3M+IHwgbnVsbD4oU0FWRV9LRVksIG51bGwpO1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9QUk9HUkVTUyk7XG4gIH1cbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGNvbXBsZXRlZENhc2VJZHM6IEFycmF5LmlzQXJyYXkocmF3LmNvbXBsZXRlZENhc2VJZHMpXG4gICAgICA/IHJhdy5jb21wbGV0ZWRDYXNlSWRzLmZpbHRlcigodik6IHYgaXMgc3RyaW5nID0+IHR5cGVvZiB2ID09PSAnc3RyaW5nJylcbiAgICAgIDogW10sXG4gICAgYmVzdFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LmJlc3RTY29yZSkgPyAocmF3LmJlc3RTY29yZSBhcyBudW1iZXIpIDogMCxcbiAgICBjYXNlU2NvcmVzOiByYXcuY2FzZVNjb3JlcyAmJiB0eXBlb2YgcmF3LmNhc2VTY29yZXMgPT09ICdvYmplY3QnID8geyAuLi5yYXcuY2FzZVNjb3JlcyB9IDoge30sXG4gICAgc2VlblBvcHVwczogQXJyYXkuaXNBcnJheShyYXcuc2VlblBvcHVwcylcbiAgICAgID8gcmF3LnNlZW5Qb3B1cHMuZmlsdGVyKCh2KTogdiBpcyBzdHJpbmcgPT4gdHlwZW9mIHYgPT09ICdzdHJpbmcnKVxuICAgICAgOiBbXSxcbiAgICB0dXRvcmlhbENvbXBsZXRlZDogQm9vbGVhbihyYXcudHV0b3JpYWxDb21wbGV0ZWQpLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gcGVyc2lzdFByb2dyZXNzKHByb2dyZXNzOiBQbGF5ZXJQcm9ncmVzcyk6IFByb21pc2U8dm9pZD4ge1xuICBhd2FpdCBzYXZlU3RhdGUoU0FWRV9LRVksIHByb2dyZXNzKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRBdXRvU2F2ZShnZXRTbmFwc2hvdDogKCkgPT4gUGxheWVyUHJvZ3Jlc3MpOiAoKSA9PiB2b2lkIHtcbiAgcmV0dXJuIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHsgW1NBVkVfS0VZXTogZ2V0U25hcHNob3QoKSB9KSwgeyBpbnRlcnZhbE1zOiAxMjAwMCB9KTtcbn1cbiIsICJpbXBvcnQgeyBFeG9wbGFuZXRDYXNlLCBNZWFzdXJlbWVudFN0YXRlIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgY29tcHV0ZUFzeW1tZXRyaWNGbHV4LCBjb21wdXRlU3ltbWV0cmljUmVmZXJlbmNlRmx1eCB9IGZyb20gJy4uL3NjZW5lcy9PcmJpdGFsU2NlbmUnO1xuXG5leHBvcnQgY2xhc3MgTGlnaHRDdXJ2ZVdpZGdldCB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBkcmFnZ2luZyA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsXG4gICAgcHJpdmF0ZSBvbkNhbGlwZXJDaGFuZ2U6IChkZXB0aFBjdDogbnVtYmVyLCBhc3ltbWV0cnk6IG51bWJlcikgPT4gdm9pZCxcbiAgKSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignMkQgY29udGV4dCB1bmF2YWlsYWJsZSBmb3IgTGlnaHRDdXJ2ZVdpZGdldCcpO1xuICAgIHRoaXMuY3R4ID0gY3R4O1xuXG4gICAgdGhpcy5iaW5kUG9pbnRlcigpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kUG9pbnRlcigpOiB2b2lkIHtcbiAgICBjb25zdCB1cGRhdGVGcm9tQ2xpZW50ID0gKGNsaWVudFg6IG51bWJlciwgY2xpZW50WTogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBpZiAocmVjdC53aWR0aCA8PSAwIHx8IHJlY3QuaGVpZ2h0IDw9IDApIHJldHVybjtcbiAgICAgIGNvbnN0IHBhZEwgPSA0NDtcbiAgICAgIGNvbnN0IHBhZFIgPSAxMjtcbiAgICAgIGNvbnN0IHBhZFQgPSAxNjtcbiAgICAgIGNvbnN0IHBhZEIgPSAyNDtcblxuICAgICAgY29uc3QgeCA9IGNsaWVudFggLSByZWN0LmxlZnQ7XG4gICAgICBjb25zdCB5ID0gY2xpZW50WSAtIHJlY3QudG9wO1xuXG4gICAgICAvLyBNYXAgWSB0byBEZXB0aCAoMC4yJSAuLiAyLjAlKVxuICAgICAgY29uc3QgcGxvdEggPSByZWN0LmhlaWdodCAtIHBhZFQgLSBwYWRCO1xuICAgICAgY29uc3Qgbm9ybVkgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAoeSAtIHBhZFQpIC8gcGxvdEgpKTtcbiAgICAgIC8vIEZsdXggZ29lcyBmcm9tIDEwMC4xJSBhdCB0b3AgdG8gOTcuOSUgYXQgYm90dG9tID0+IGRlcHRoIDAuLjIuMCVcbiAgICAgIGNvbnN0IGZsdXggPSAxMDAuMSAtIG5vcm1ZICogMi4yO1xuICAgICAgY29uc3QgZGVwdGhQY3QgPSBNYXRoLnJvdW5kKE1hdGgubWF4KDAuMiwgTWF0aC5taW4oMi4wLCAxMDAuMCAtIGZsdXgpKSAqIDIwKSAvIDIwO1xuXG4gICAgICAvLyBNYXAgWCAocmlnaHQgb2YgdHJhbnNpdCBjZW50ZXIgYXQgcGhhc2UgMC4yNSkgdG8gQXN5bW1ldHJ5ICgxLjB4IC4uIDUuNXgpXG4gICAgICBjb25zdCBwbG90VyA9IHJlY3Qud2lkdGggLSBwYWRMIC0gcGFkUjtcbiAgICAgIGNvbnN0IG5vcm1YID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgKHggLSBwYWRMKSAvIHBsb3RXKSk7XG4gICAgICAvLyBQaGFzZSB3aW5kb3cgaXMgWzAuMTAgLi4gMC41NV0sIHRyYW5zaXQgY2VudGVyIGF0IDAuMjUgPT4gbm9ybUNlbnRlciA9ICgwLjI1LTAuMTApLzAuNDUgPSAwLjMzM1xuICAgICAgY29uc3QgcGhhc2UgPSAwLjEwICsgbm9ybVggKiAwLjQ1O1xuICAgICAgY29uc3QgZGVsdGFBZnRlckNlbnRlciA9IE1hdGgubWF4KDAuMDM2LCBwaGFzZSAtIDAuMjUpO1xuICAgICAgY29uc3QgYXN5bSA9IE1hdGgucm91bmQoTWF0aC5tYXgoMS4wLCBNYXRoLm1pbig1LjUsIGRlbHRhQWZ0ZXJDZW50ZXIgLyAwLjAzNikpICogMTApIC8gMTA7XG5cbiAgICAgIHRoaXMub25DYWxpcGVyQ2hhbmdlKGRlcHRoUGN0LCBhc3ltKTtcbiAgICB9O1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgdGhpcy5kcmFnZ2luZyA9IHRydWU7XG4gICAgICB0aGlzLmNhbnZhcy5zZXRQb2ludGVyQ2FwdHVyZT8uKGUucG9pbnRlcklkKTtcbiAgICAgIHVwZGF0ZUZyb21DbGllbnQoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgIH0pO1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICAgIGlmICghdGhpcy5kcmFnZ2luZykgcmV0dXJuO1xuICAgICAgdXBkYXRlRnJvbUNsaWVudChlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgfSk7XG4gICAgY29uc3QgZW5kRHJhZyA9ICgpID0+IHtcbiAgICAgIHRoaXMuZHJhZ2dpbmcgPSBmYWxzZTtcbiAgICB9O1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIGVuZERyYWcpO1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCBlbmREcmFnKTtcbiAgfVxuXG4gIHJlbmRlcihwbGFuZXRDYXNlOiBFeG9wbGFuZXRDYXNlLCBjdXJyZW50UGhhc2U6IG51bWJlciwgbWVhc3VyZW1lbnQ6IE1lYXN1cmVtZW50U3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgaWYgKHJlY3Qud2lkdGggPCAxMCB8fCByZWN0LmhlaWdodCA8IDEwKSByZXR1cm47XG5cbiAgICBjb25zdCBkcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICBjb25zdCB0YXJnZXRXID0gTWF0aC5yb3VuZChyZWN0LndpZHRoICogZHByKTtcbiAgICBjb25zdCB0YXJnZXRIID0gTWF0aC5yb3VuZChyZWN0LmhlaWdodCAqIGRwcik7XG4gICAgaWYgKHRoaXMuY2FudmFzLndpZHRoICE9PSB0YXJnZXRXIHx8IHRoaXMuY2FudmFzLmhlaWdodCAhPT0gdGFyZ2V0SCkge1xuICAgICAgdGhpcy5jYW52YXMud2lkdGggPSB0YXJnZXRXO1xuICAgICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gdGFyZ2V0SDtcbiAgICB9XG5cbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zY2FsZShkcHIsIGRwcik7XG5cbiAgICBjb25zdCB3ID0gcmVjdC53aWR0aDtcbiAgICBjb25zdCBoID0gcmVjdC5oZWlnaHQ7XG4gICAgY29uc3QgcGFkTCA9IDQ0O1xuICAgIGNvbnN0IHBhZFIgPSAxMjtcbiAgICBjb25zdCBwYWRUID0gMTY7XG4gICAgY29uc3QgcGFkQiA9IDI0O1xuICAgIGNvbnN0IHBsb3RXID0gdyAtIHBhZEwgLSBwYWRSO1xuICAgIGNvbnN0IHBsb3RIID0gaCAtIHBhZFQgLSBwYWRCO1xuXG4gICAgY29uc3QgcGhhc2VNaW4gPSAwLjEwO1xuICAgIGNvbnN0IHBoYXNlTWF4ID0gMC41NTtcbiAgICBjb25zdCBmbHV4TWF4ID0gMTAwLjE7XG4gICAgY29uc3QgZmx1eE1pbiA9IDk3Ljk7XG5cbiAgICBjb25zdCB0b1ggPSAocDogbnVtYmVyKSA9PiBwYWRMICsgKChwIC0gcGhhc2VNaW4pIC8gKHBoYXNlTWF4IC0gcGhhc2VNaW4pKSAqIHBsb3RXO1xuICAgIGNvbnN0IHRvWSA9IChmOiBudW1iZXIpID0+IHBhZFQgKyAoKGZsdXhNYXggLSBmKSAvIChmbHV4TWF4IC0gZmx1eE1pbikpICogcGxvdEg7XG5cbiAgICAvLyBCYWNrZ3JvdW5kXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMDUwOTE0JztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBHcmlkbGluZXNcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjE0KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LmZvbnQgPSAnMTBweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjOTRhM2I4JztcblxuICAgIGZvciAoY29uc3QgZlRpY2sgb2YgWzEwMC4wLCA5OS41LCA5OS4wLCA5OC41LCA5OC4wXSkge1xuICAgICAgY29uc3QgeSA9IHRvWShmVGljayk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHBhZEwsIHkpO1xuICAgICAgY3R4LmxpbmVUbyh3IC0gcGFkUiwgeSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFRleHQoYCR7ZlRpY2sudG9GaXhlZCgxKX0lYCwgNCwgeSArIDMpO1xuICAgIH1cblxuICAgIC8vIFRyYW5zaXQgY2VudGVyIHZlcnRpY2FsIGd1aWRlXG4gICAgY29uc3QgY2VudGVyWCA9IHRvWCgwLjI1KTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjIyKSc7XG4gICAgY3R4LnNldExpbmVEYXNoKFszLCAzXSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oY2VudGVyWCwgcGFkVCk7XG4gICAgY3R4LmxpbmVUbyhjZW50ZXJYLCBoIC0gcGFkQik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAvLyBTeW1tZXRyaWNhbCBkdXN0LWZyZWUgcGxhbmV0IHJlZmVyZW5jZSBjdXJ2ZSAoZmFpbnQgZGFzaGVkIHNsYXRlKVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuNDUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS40O1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNF0pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSAxMjA7IGkrKykge1xuICAgICAgY29uc3QgcCA9IHBoYXNlTWluICsgKGkgLyAxMjApICogKHBoYXNlTWF4IC0gcGhhc2VNaW4pO1xuICAgICAgY29uc3QgZiA9IGNvbXB1dGVTeW1tZXRyaWNSZWZlcmVuY2VGbHV4KHAsIHBsYW5ldENhc2UpO1xuICAgICAgY29uc3QgeCA9IHRvWChwKTtcbiAgICAgIGNvbnN0IHkgPSB0b1koZik7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAvLyBBc3ltbWV0cmljIER1c3QgVGFpbCBmaWxsIGFyZWFcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjUxLCAxNDYsIDYwLCAwLjE0KSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8odG9YKHBoYXNlTWluKSwgdG9ZKDEwMCkpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDE0MDsgaSsrKSB7XG4gICAgICBjb25zdCBwID0gcGhhc2VNaW4gKyAoaSAvIDE0MCkgKiAocGhhc2VNYXggLSBwaGFzZU1pbik7XG4gICAgICBjb25zdCBmID0gY29tcHV0ZUFzeW1tZXRyaWNGbHV4KHAsIHBsYW5ldENhc2UpO1xuICAgICAgY3R4LmxpbmVUbyh0b1gocCksIHRvWShmKSk7XG4gICAgfVxuICAgIGN0eC5saW5lVG8odG9YKHBoYXNlTWF4KSwgdG9ZKDEwMCkpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gQWN0dWFsIG9ic2VydmVkIEFzeW1tZXRyaWMgTGlnaHQgQ3VydmVcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZiOTIzYyc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuNDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gMTQwOyBpKyspIHtcbiAgICAgIGNvbnN0IHAgPSBwaGFzZU1pbiArIChpIC8gMTQwKSAqIChwaGFzZU1heCAtIHBoYXNlTWluKTtcbiAgICAgIGNvbnN0IGYgPSBjb21wdXRlQXN5bW1ldHJpY0ZsdXgocCwgcGxhbmV0Q2FzZSk7XG4gICAgICBjb25zdCB4ID0gdG9YKHApO1xuICAgICAgY29uc3QgeSA9IHRvWShmKTtcbiAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBJbnRlcmFjdGl2ZSBEZXB0aCBDYWxpcGVyIChob3Jpem9udGFsIGN5YW4gZGFzaGVkIGxpbmUpXG4gICAgY29uc3QgY2FsaXBlclkgPSB0b1koMTAwLjAgLSBtZWFzdXJlbWVudC5kZXB0aFBjdCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyMzOGJkZjgnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgY3R4LnNldExpbmVEYXNoKFs2LCA0XSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ocGFkTCwgY2FsaXBlclkpO1xuICAgIGN0eC5saW5lVG8odyAtIHBhZFIsIGNhbGlwZXJZKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyMzOGJkZjgnO1xuICAgIGN0eC5maWxsVGV4dChgRGVwdGggJHttZWFzdXJlbWVudC5kZXB0aFBjdC50b0ZpeGVkKDIpfSVgLCBwYWRMICsgNiwgTWF0aC5tYXgocGFkVCArIDEwLCBjYWxpcGVyWSAtIDQpKTtcblxuICAgIC8vIEludGVyYWN0aXZlIEVncmVzcyBBc3ltbWV0cnkgTWFya2VyICh2ZXJ0aWNhbCBlbWVyYWxkIGRhc2hlZCBsaW5lKVxuICAgIGNvbnN0IGVncmVzc1BoYXNlID0gTWF0aC5taW4ocGhhc2VNYXggLSAwLjAxLCAwLjI1ICsgMC4wMzYgKiBtZWFzdXJlbWVudC5hc3ltbWV0cnkpO1xuICAgIGNvbnN0IGVncmVzc1ggPSB0b1goZWdyZXNzUGhhc2UpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMzRkMzk5JztcbiAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNSwgM10pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGVncmVzc1gsIHBhZFQpO1xuICAgIGN0eC5saW5lVG8oZWdyZXNzWCwgaCAtIHBhZEIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzM0ZDM5OSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHguZmlsbFRleHQoYFRhaWwgJHttZWFzdXJlbWVudC5hc3ltbWV0cnkudG9GaXhlZCgxKX14YCwgTWF0aC5taW4odyAtIDcyLCBlZ3Jlc3NYICsgNSksIHBhZFQgKyAyOCk7XG5cbiAgICAvLyBMaXZlIHRlbGVzY29wZSByZWNvcmRpbmcgbWFya2VyIGlmIGN1cnJlbnQgcGhhc2UgaXMgaW5zaWRlIHRoZSBwbG90IHdpbmRvd1xuICAgIGlmIChjdXJyZW50UGhhc2UgPj0gcGhhc2VNaW4gJiYgY3VycmVudFBoYXNlIDw9IHBoYXNlTWF4KSB7XG4gICAgICBjb25zdCBsaXZlRmx1eCA9IGNvbXB1dGVBc3ltbWV0cmljRmx1eChjdXJyZW50UGhhc2UsIHBsYW5ldENhc2UpO1xuICAgICAgY29uc3QgbHggPSB0b1goY3VycmVudFBoYXNlKTtcbiAgICAgIGNvbnN0IGx5ID0gdG9ZKGxpdmVGbHV4KTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4zNSknO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhseCwgbHksIDcsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGx4LCBseSwgMy4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIEJvdHRvbSBYLWF4aXMgbGFiZWxzIGNsZWFubHkgc2VwYXJhdGVkIGFyb3VuZCB0cmFuc2l0IGNlbnRlclxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzk0YTNiOCc7XG4gICAgY3R4LmZvbnQgPSAnMTBweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LmZpbGxUZXh0KCdcdTIxOTAgSW5ncmVzcycsIE1hdGgubWF4KHBhZEwgKyA1OCwgY2VudGVyWCAtIDEwKSwgaCAtIDcpO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LmZpbGxUZXh0KCdEdXN0IFRhaWwgRWdyZXNzIFx1MjE5MicsIE1hdGgubWluKHcgLSAxMTgsIGNlbnRlclggKyAxMCksIGggLSA3KTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBNSU5FUkFMUyB9IGZyb20gJy4uL2RhdGEvY2FzZXMnO1xuaW1wb3J0IHsgRXhvcGxhbmV0Q2FzZSwgTWluZXJhbElkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgU3BlY3RydW1XaWRnZXQge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJzJEIGNvbnRleHQgdW5hdmFpbGFibGUgZm9yIFNwZWN0cnVtV2lkZ2V0Jyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gIH1cblxuICByZW5kZXIocGxhbmV0Q2FzZTogRXhvcGxhbmV0Q2FzZSwgcHJldmlld01pbmVyYWxJZDogTWluZXJhbElkIHwgbnVsbCk6IHZvaWQge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBpZiAocmVjdC53aWR0aCA8IDEwIHx8IHJlY3QuaGVpZ2h0IDwgMTApIHJldHVybjtcblxuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIGNvbnN0IHRhcmdldFcgPSBNYXRoLnJvdW5kKHJlY3Qud2lkdGggKiBkcHIpO1xuICAgIGNvbnN0IHRhcmdldEggPSBNYXRoLnJvdW5kKHJlY3QuaGVpZ2h0ICogZHByKTtcbiAgICBpZiAodGhpcy5jYW52YXMud2lkdGggIT09IHRhcmdldFcgfHwgdGhpcy5jYW52YXMuaGVpZ2h0ICE9PSB0YXJnZXRIKSB7XG4gICAgICB0aGlzLmNhbnZhcy53aWR0aCA9IHRhcmdldFc7XG4gICAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSB0YXJnZXRIO1xuICAgIH1cblxuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNjYWxlKGRwciwgZHByKTtcblxuICAgIGNvbnN0IHcgPSByZWN0LndpZHRoO1xuICAgIGNvbnN0IGggPSByZWN0LmhlaWdodDtcbiAgICBjb25zdCBwYWRMID0gMTI7XG4gICAgY29uc3QgcGFkUiA9IDEyO1xuICAgIGNvbnN0IGJhclRvcCA9IDIyO1xuICAgIGNvbnN0IGJhckggPSA1NDtcbiAgICBjb25zdCBiYXJXID0gdyAtIHBhZEwgLSBwYWRSO1xuXG4gICAgY29uc3Qgbm1NaW4gPSAzODA7XG4gICAgY29uc3Qgbm1NYXggPSA3MDA7XG4gICAgY29uc3QgdG9YID0gKG5tOiBudW1iZXIpID0+IHBhZEwgKyAoKG5tIC0gbm1NaW4pIC8gKG5tTWF4IC0gbm1NaW4pKSAqIGJhclc7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyMwNDA3MTAnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIEhlYWRlciBsYWJlbFxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzk0YTNiOCc7XG4gICAgY3R4LmZvbnQgPSAnMTBweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxUZXh0KGBPQlNFUlZFRCBEVVNUIFNQRUNUUlVNOiAke3BsYW5ldENhc2UubmFtZS50b1VwcGVyQ2FzZSgpfWAsIHBhZEwsIDE0KTtcblxuICAgIC8vIENvbnRpbnVvdXMgdmlzaWJsZSBsaWdodCByYWluYm93IGdyYWRpZW50ICgzODBubSB2aW9sZXQgLT4gNzAwbm0gZGVlcCByZWQpXG4gICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChwYWRMLCAwLCBwYWRMICsgYmFyVywgMCk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC4wLCAnIzRjMWQ5NScpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuMTYsICcjMjU2M2ViJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC4zNCwgJyMwNmI2ZDQnKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLjUwLCAnIzIyYzU1ZScpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNjgsICcjZWFiMzA4Jyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC44NCwgJyNmOTczMTYnKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLjAsICcjYjkxYzFjJyk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICBjdHguZmlsbFJlY3QocGFkTCwgYmFyVG9wLCBiYXJXLCBiYXJIKTtcblxuICAgIC8vIENvbGxlY3Qgb2JzZXJ2ZWQgYWJzb3JwdGlvbiBsaW5lcyBmb3IgdGhpcyBwbGFuZXQgKGRvbWluYW50ICsgb3B0aW9uYWwgc2Vjb25kYXJ5KVxuICAgIGNvbnN0IGRvbVNwZWMgPSBNSU5FUkFMUy5maW5kKChtKSA9PiBtLmlkID09PSBwbGFuZXRDYXNlLmRvbWluYW50TWluZXJhbCk7XG4gICAgY29uc3Qgc2VjU3BlYyA9IHBsYW5ldENhc2Uuc2Vjb25kYXJ5TWluZXJhbFxuICAgICAgPyBNSU5FUkFMUy5maW5kKChtKSA9PiBtLmlkID09PSBwbGFuZXRDYXNlLnNlY29uZGFyeU1pbmVyYWwpXG4gICAgICA6IHVuZGVmaW5lZDtcblxuICAgIGNvbnN0IGRyYXdBYnNvcnB0aW9uTGluZSA9IChubTogbnVtYmVyLCBzdHJlbmd0aDogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCB4ID0gdG9YKG5tKTtcbiAgICAgIGNvbnN0IHdpZHRoID0gc3RyZW5ndGggPiAwLjggPyA1IDogMy41O1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDQsIDcsIDE2LCAke3N0cmVuZ3RofSlgO1xuICAgICAgY3R4LmZpbGxSZWN0KHggLSB3aWR0aCAvIDIsIGJhclRvcCwgd2lkdGgsIGJhckgpO1xuICAgICAgLy8gQ3Jpc3AgYnJpZ2h0IGJvdHRvbSB0aWNrIHNvIGxpbmVzIGFyZSBvYnZpb3VzXG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC43NSknO1xuICAgICAgY3R4LmZpbGxSZWN0KHggLSAwLjc1LCBiYXJUb3AgKyBiYXJILCAxLjUsIDYpO1xuICAgIH07XG5cbiAgICBkb21TcGVjPy5saW5lc05tLmZvckVhY2goKG5tKSA9PiBkcmF3QWJzb3JwdGlvbkxpbmUobm0sIDAuOTIpKTtcbiAgICBzZWNTcGVjPy5saW5lc05tLmZvckVhY2goKG5tKSA9PiBkcmF3QWJzb3JwdGlvbkxpbmUobm0sIDAuNzgpKTtcblxuICAgIC8vIE92ZXJsYXkgcGxheWVyJ3MgY3VycmVudGx5IHByZXZpZXdlZCBNaW5lcmFsIFJlZmVyZW5jZSBiYXJjb2RlXG4gICAgaWYgKHByZXZpZXdNaW5lcmFsSWQpIHtcbiAgICAgIGNvbnN0IHJlZlNwZWMgPSBNSU5FUkFMUy5maW5kKChtKSA9PiBtLmlkID09PSBwcmV2aWV3TWluZXJhbElkKTtcbiAgICAgIGlmIChyZWZTcGVjKSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmZmZmZmJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgM10pO1xuICAgICAgICByZWZTcGVjLmxpbmVzTm0uZm9yRWFjaCgobm0pID0+IHtcbiAgICAgICAgICBjb25zdCB4ID0gdG9YKG5tKTtcbiAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgY3R4Lm1vdmVUbyh4LCBiYXJUb3AgLSA0KTtcbiAgICAgICAgICBjdHgubGluZVRvKHgsIGJhclRvcCArIGJhckggKyAxMCk7XG4gICAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgICAgLy8gU21hbGwgY29sb3JlZCBkaWFtb25kIG1hcmtlciBhdCB0b3BcbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gcmVmU3BlYy5jb2xvcjtcbiAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgY3R4LmFyYyh4LCBiYXJUb3AgLSA0LCAzLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICB9KTtcbiAgICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgICAgICBjdHguZmlsbFN0eWxlID0gcmVmU3BlYy5jb2xvcjtcbiAgICAgICAgY3R4LmZvbnQgPSAnYm9sZCAxMHB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KGBSRUY6ICR7cmVmU3BlYy5uYW1lfWAsIE1hdGgubWF4KHBhZEwsIHcgLSAxNTApLCAxNCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gV2F2ZWxlbmd0aCBheGlzIHRpY2tzXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjOTRhM2I4JztcbiAgICBjdHguZm9udCA9ICcxMHB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICBmb3IgKGNvbnN0IG5tIG9mIFs0MDAsIDQ4MCwgNTYwLCA2NDAsIDcwMF0pIHtcbiAgICAgIGNvbnN0IHggPSB0b1gobm0pO1xuICAgICAgY3R4LmZpbGxUZXh0KGAke25tfW5tYCwgTWF0aC5taW4odyAtIDM2LCBNYXRoLm1heChwYWRMLCB4IC0gMTQpKSwgaCAtIDYpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBDT05DRVBUX1BPUFVQUyxcbiAgRVhPUExBTkVUX0NBU0VTLFxuICBHTE9TU0FSWSxcbiAgTUlORVJBTFMsXG4gIGNvbXB1dGVNYXNzTG9zc1RvbnNQZXJTZWMsXG4gIGdldEFzdHJvbm9tZXJSYW5rLFxufSBmcm9tICcuLi9kYXRhL2Nhc2VzJztcbmltcG9ydCB7IFNvdW5kQ29udHJvbGxlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IE9yYml0YWxTY2VuZSwgT3JiaXRhbFNuYXBzaG90IH0gZnJvbSAnLi4vc2NlbmVzL09yYml0YWxTY2VuZSc7XG5pbXBvcnQge1xuICBFeG9wbGFuZXRDYXNlLFxuICBNZWFzdXJlbWVudFN0YXRlLFxuICBNaW5lcmFsSWQsXG4gIFBlcmlvZEJ1Y2tldCxcbiAgUGxheWVyUHJvZ3Jlc3MsXG4gIFRhYklkLFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBMaWdodEN1cnZlV2lkZ2V0IH0gZnJvbSAnLi9MaWdodEN1cnZlV2lkZ2V0JztcbmltcG9ydCB7IFNwZWN0cnVtV2lkZ2V0IH0gZnJvbSAnLi9TcGVjdHJ1bVdpZGdldCc7XG5cbmludGVyZmFjZSBUdXRvcmlhbFN0ZXAge1xuICB0aXRsZTogc3RyaW5nO1xuICBib2R5OiBzdHJpbmc7XG4gIGhpbnQ6IHN0cmluZztcbiAgdGFiOiBUYWJJZDtcbn1cblxuY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAgdGl0bGU6ICcxLiBXYXRjaCB0aGUgQm9pbGluZyBDb21ldC1QbGFuZXQnLFxuICAgIGJvZHk6ICdQeXJvLTFiIG9yYml0cyBpdHMgc3RhciBpbiBqdXN0IDguNCBob3VycyEgSW50ZW5zZSBzdGFybGlnaHQgYm9pbHMgaXRzIHJvY2t5IGNydXN0IGludG8gYSBzd2VlcGluZyBkdXN0IHRhaWwuIFRhcCBcIkp1bXAgdG8gVHJhbnNpdFwiIG9yIHNwZWVkIGNvbnRyb2xzIHRvIHdhdGNoIGl0IGNyb3NzIHRoZSBmcm9udCBvZiB0aGUgc3Rhci4nLFxuICAgIGhpbnQ6ICdUaXA6IFdhdGNoIHRoZSBvcmFuZ2UgcGxhbmV0IGNyb3NzIHRoZSBib3R0b20gYXJjLicsXG4gICAgdGFiOiAnbGlnaHRjdXJ2ZScsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJzIuIE1lYXN1cmUgdGhlIEFzeW1tZXRyaWMgRGlwJyxcbiAgICBib2R5OiAnVW5saWtlIGEgbm9ybWFsIHBsYW5ldCwgdGhlIHRyYWlsaW5nIGR1c3QgdGFpbCBjcmVhdGVzIGEgc2xvdywgc3RyZXRjaGVkIHJlY292ZXJ5IG9uIHRoZSByaWdodCBzaWRlIG9mIHRoZSBncmFwaC4gRHJhZyBvbiB0aGUgTGlnaHQgQ3VydmUgb3Igc2xpZGUgdGhlIERlcHRoICYgQXN5bW1ldHJ5IGNhbGlwZXJzIHRvIG1hdGNoIHRoZSBkaXAhJyxcbiAgICBoaW50OiAnVGlwOiBMaW5lIHVwIHRoZSBjeWFuIERlcHRoIGxpbmUgd2l0aCB0aGUgYm90dG9tIG9mIHRoZSBkaXAuJyxcbiAgICB0YWI6ICdsaWdodGN1cnZlJyxcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnMy4gSWRlbnRpZnkgdGhlIEJvaWxpbmcgTWluZXJhbCcsXG4gICAgYm9keTogJ09wZW4gdGhlIFNwZWN0cnVtIHRhYiBhbmQgdGFwIG1pbmVyYWxzIGluIHRoZSBSZWZlcmVuY2UgR3VpZGUgdW50aWwgdGhlIGRhc2hlZCB3aGl0ZSBsaW5lcyBtYXRjaCBldmVyeSBkYXJrIGJhcmNvZGUgZGlwLiBUaGVuIGhlYWQgdG8gdGhlIFJlcG9ydCB0YWIgdG8gc3VibWl0IHlvdXIgZm9yZW5zaWMgZmluZGluZ3MhJyxcbiAgICBoaW50OiAnVGlwOiBUcnkgdGFwcGluZyBJcm9uIChGZSkgaW4gdGhlIFNwZWN0cnVtIHRhYiEnLFxuICAgIHRhYjogJ3NwZWN0cnVtJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBjYXNlSW5kZXggPSAwO1xuICBwcml2YXRlIGFjdGl2ZVRhYjogVGFiSWQgPSAnbGlnaHRjdXJ2ZSc7XG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwSW5kZXggPSAtMTtcbiAgcHJpdmF0ZSBsYXN0U25hcHNob3Q6IE9yYml0YWxTbmFwc2hvdCA9IHtcbiAgICBwaGFzZTogMC4xNCxcbiAgICBob3Vyc0VsYXBzZWQ6IDEuMTgsXG4gICAgZmx1eFBjdDogMTAwLFxuICAgIGluVHJhbnNpdDogZmFsc2UsXG4gICAgcGxhbmV0WDogMCxcbiAgICBwbGFuZXRZOiAwLFxuICB9O1xuXG4gIHByaXZhdGUgbWVhc3VyZW1lbnQ6IE1lYXN1cmVtZW50U3RhdGUgPSB7XG4gICAgZGVwdGhQY3Q6IDAuOCxcbiAgICBhc3ltbWV0cnk6IDIuMCxcbiAgICBlc3RpbWF0ZWRNYXNzTG9zczogMTYwMDAsXG4gICAgc2VsZWN0ZWRNaW5lcmFsOiAnJyxcbiAgICBzZWNvbmRhcnlNaW5lcmFsOiAnJyxcbiAgICBzZWxlY3RlZFBlcmlvZEJ1Y2tldDogJycsXG4gICAgcHJldmlld01pbmVyYWw6IG51bGwsXG4gIH07XG5cbiAgcHJpdmF0ZSBsaWdodEN1cnZlV2lkZ2V0OiBMaWdodEN1cnZlV2lkZ2V0O1xuICBwcml2YXRlIHNwZWN0cnVtV2lkZ2V0OiBTcGVjdHJ1bVdpZGdldDtcblxuICAvLyBDYWNoZWQgRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSB0aXRsZVNjcmVlbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1zY3JlZW4nKSE7XG4gIHByaXZhdGUgaHVkU2hlbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNoZWxsJykhO1xuICBwcml2YXRlIG1vZGFsQmFja2Ryb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYmFja2Ryb3AnKSE7XG4gIHByaXZhdGUgbW9kYWxDYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWNhcmQnKSE7XG4gIHByaXZhdGUgdHV0b3JpYWxCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYmFubmVyJykhO1xuXG4gIHByaXZhdGUgaHVkQ2FzZVRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY2FzZS10YWcnKSE7XG4gIHByaXZhdGUgaHVkQ2FzZU5hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNhc2UtbmFtZScpITtcbiAgcHJpdmF0ZSBodWRDYXNlTWV0YSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY2FzZS1tZXRhJykhO1xuICBwcml2YXRlIGh1ZFJhbmsgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJhbmsnKSE7XG4gIHByaXZhdGUgdHJhbnNpdEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RyYW5zaXQtYmFkZ2UnKSE7XG4gIHByaXZhdGUgb3JiaXRDbG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvcmJpdC1jbG9jaycpITtcblxuICBwcml2YXRlIHNsaWRlckRlcHRoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1kZXB0aCcpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgc2xpZGVyQXN5bSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItYXN5bW1ldHJ5JykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxEZXB0aCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtZGVwdGgnKSE7XG4gIHByaXZhdGUgdmFsQXN5bSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtYXN5bW1ldHJ5JykhO1xuICBwcml2YXRlIHZhbE1hc3NMb3NzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1tYXNzbG9zcycpITtcbiAgcHJpdmF0ZSB2YWxUcmFuc2l0Rml0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC10cmFuc2l0LWZpdCcpITtcblxuICBwcml2YXRlIG1pbmVyYWxMaXN0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWluZXJhbC1saXN0JykhO1xuICBwcml2YXRlIHJlcFBsYW5ldE5hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwLXBsYW5ldC1uYW1lJykhO1xuICBwcml2YXRlIHJlcERlcHRoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcC1kZXB0aCcpITtcbiAgcHJpdmF0ZSByZXBNYXNzTG9zcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXAtbWFzc2xvc3MnKSE7XG4gIHByaXZhdGUgcmVwTWluZXJhbFNlbGVjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXAtbWluZXJhbC1zZWxlY3QnKSBhcyBIVE1MU2VsZWN0RWxlbWVudDtcbiAgcHJpdmF0ZSByZXBTZWNvbmRhcnlSb3cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwLXNlY29uZGFyeS1yb3cnKSE7XG4gIHByaXZhdGUgcmVwU2Vjb25kYXJ5U2VsZWN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcC1zZWNvbmRhcnktc2VsZWN0JykgYXMgSFRNTFNlbGVjdEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVwUGVyaW9kUm93ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcC1wZXJpb2Qtcm93JykhO1xuICBwcml2YXRlIHJlcFBlcmlvZFNlbGVjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXAtcGVyaW9kLXNlbGVjdCcpIGFzIEhUTUxTZWxlY3RFbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIHByaXZhdGUgc2NlbmU6IE9yYml0YWxTY2VuZSxcbiAgICBwcml2YXRlIHNvdW5kOiBTb3VuZENvbnRyb2xsZXIsXG4gICAgcHJpdmF0ZSBwcm9ncmVzczogUGxheWVyUHJvZ3Jlc3MsXG4gICAgcHJpdmF0ZSBvblNhdmVQcm9ncmVzczogKCkgPT4gdm9pZCxcbiAgKSB7XG4gICAgY29uc3QgbGNDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGlnaHQtY3VydmUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgY29uc3Qgc3BlY0NhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzcGVjdHJ1bS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcblxuICAgIHRoaXMubGlnaHRDdXJ2ZVdpZGdldCA9IG5ldyBMaWdodEN1cnZlV2lkZ2V0KGxjQ2FudmFzLCAoZGVwdGhQY3QsIGFzeW0pID0+IHtcbiAgICAgIHRoaXMuc2V0Q2FsaXBlcnMoZGVwdGhQY3QsIGFzeW0pO1xuICAgIH0pO1xuICAgIHRoaXMuc3BlY3RydW1XaWRnZXQgPSBuZXcgU3BlY3RydW1XaWRnZXQoc3BlY0NhbnZhcyk7XG5cbiAgICB0aGlzLnBvcHVsYXRlTWluZXJhbFNlbGVjdHMoKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnVwZGF0ZVJhbmtVSSgpO1xuICAgIHRoaXMubG9hZENhc2UoMCwgZmFsc2UpO1xuICB9XG5cbiAgZ2V0QWN0aXZlQ2FzZSgpOiBFeG9wbGFuZXRDYXNlIHtcbiAgICByZXR1cm4gRVhPUExBTkVUX0NBU0VTW3RoaXMuY2FzZUluZGV4XTtcbiAgfVxuXG4gIGdldFNjcmVlbigpOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJyB7XG4gICAgcmV0dXJuIHRoaXMuc2NyZWVuO1xuICB9XG5cbiAgZ2V0Q2FzZUluZGV4KCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMuY2FzZUluZGV4O1xuICB9XG5cbiAgZ2V0QWN0aXZlVGFiKCk6IFRhYklkIHtcbiAgICByZXR1cm4gdGhpcy5hY3RpdmVUYWI7XG4gIH1cblxuICBnZXRMYXN0U25hcHNob3QoKTogT3JiaXRhbFNuYXBzaG90IHtcbiAgICByZXR1cm4gdGhpcy5sYXN0U25hcHNob3Q7XG4gIH1cblxuICBnZXRQcm9ncmVzcygpOiBQbGF5ZXJQcm9ncmVzcyB7XG4gICAgcmV0dXJuIHRoaXMucHJvZ3Jlc3M7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgLy8gVGl0bGUgc2NyZWVuIENUQVxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtZ2FtZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc291bmQucGxheSgnY2hpbWUnLCAwLjY1KTtcbiAgICAgIHRoaXMuc3RhcnRJbnZlc3RpZ2F0aW9uKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRpdGxlLWdsb3NzYXJ5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuR2xvc3NhcnlNb2RhbCgpO1xuICAgIH0pO1xuXG4gICAgLy8gVG9wIGJhciBhY3Rpb25zXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jYXNlcycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMub3BlbkNhc2VTZWxlY3Rvck1vZGFsKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuR2xvc3NhcnlNb2RhbCgpO1xuICAgIH0pO1xuXG4gICAgY29uc3QgbXV0ZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpITtcbiAgICBjb25zdCBzeW5jTXV0ZUxhYmVsID0gKCkgPT4ge1xuICAgICAgbXV0ZUJ0bi50ZXh0Q29udGVudCA9IHRoaXMuc291bmQuaXNNdXRlZCgpID8gJ1NvdW5kOiBPRkYnIDogJ1NvdW5kOiBPTic7XG4gICAgfTtcbiAgICBzeW5jTXV0ZUxhYmVsKCk7XG4gICAgbXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgICAgc3luY011dGVMYWJlbCgpO1xuICAgIH0pO1xuXG4gICAgLy8gVGltZSBjb250cm9sc1xuICAgIGNvbnN0IHBsYXlQYXVzZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGxheS1wYXVzZScpITtcbiAgICBwbGF5UGF1c2VCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ2NsaWNrJyk7XG4gICAgICBjb25zdCBuZXh0UGF1c2VkID0gIXRoaXMuc2NlbmUuaXNQYXVzZWQoKTtcbiAgICAgIHRoaXMuc2NlbmUuc2V0UGF1c2VkKG5leHRQYXVzZWQpO1xuICAgICAgcGxheVBhdXNlQnRuLnRleHRDb250ZW50ID0gbmV4dFBhdXNlZCA/ICdQbGF5JyA6ICdQYXVzZSc7XG4gICAgfSk7XG5cbiAgICBjb25zdCBzcGVlZEJ1dHRvbnMgPSBbXG4gICAgICB7IGlkOiAnYnRuLXNwZWVkLTEnLCBtdWx0OiAxIH0sXG4gICAgICB7IGlkOiAnYnRuLXNwZWVkLTUnLCBtdWx0OiA1IH0sXG4gICAgICB7IGlkOiAnYnRuLXNwZWVkLTIwJywgbXVsdDogMjAgfSxcbiAgICBdO1xuICAgIHNwZWVkQnV0dG9ucy5mb3JFYWNoKCh7IGlkLCBtdWx0IH0pID0+IHtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5zY2VuZS5zZXRTcGVlZChtdWx0KTtcbiAgICAgICAgdGhpcy5zY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgICAgICBwbGF5UGF1c2VCdG4udGV4dENvbnRlbnQgPSAnUGF1c2UnO1xuICAgICAgICBzcGVlZEJ1dHRvbnMuZm9yRWFjaCgoYikgPT4ge1xuICAgICAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGIuaWQpPy5jbGFzc0xpc3QudG9nZ2xlKCdidG4tYWN0aXZlJywgYi5tdWx0ID09PSBtdWx0KTtcbiAgICAgICAgfSk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tanVtcC10cmFuc2l0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdzY2FuJywgMC41KTtcbiAgICAgIHRoaXMuc2NlbmUuanVtcFRvVHJhbnNpdCgpO1xuICAgIH0pO1xuXG4gICAgLy8gSW5zdHJ1bWVudCBEb2NrIFRhYnNcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmRvY2stdGFiJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IHRhYiA9IGJ0bi5kYXRhc2V0LnRhYiBhcyBUYWJJZDtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5KCdjbGljaycpO1xuICAgICAgICB0aGlzLnN3aXRjaFRhYih0YWIpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRvLXNwZWN0cnVtJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5zd2l0Y2hUYWIoJ3NwZWN0cnVtJyk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRvLXJlcG9ydCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuc3dpdGNoVGFiKCdyZXBvcnQnKTtcbiAgICB9KTtcblxuICAgIC8vIENhbGlwZXIgU2xpZGVyc1xuICAgIHRoaXMuc2xpZGVyRGVwdGguYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLnNldENhbGlwZXJzKHBhcnNlRmxvYXQodGhpcy5zbGlkZXJEZXB0aC52YWx1ZSksIHRoaXMubWVhc3VyZW1lbnQuYXN5bW1ldHJ5KTtcbiAgICB9KTtcbiAgICB0aGlzLnNsaWRlckFzeW0uYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLnNldENhbGlwZXJzKHRoaXMubWVhc3VyZW1lbnQuZGVwdGhQY3QsIHBhcnNlRmxvYXQodGhpcy5zbGlkZXJBc3ltLnZhbHVlKSk7XG4gICAgfSk7XG5cbiAgICAvLyBJbmxpbmUgXCJXaHkgQXN5bW1ldHJpYz9cIiAvIFwiSG93IEl0IFdvcmtzXCIgY2hpcHNcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnRlcm0tY2hpcCcpLmZvckVhY2goKGNoaXApID0+IHtcbiAgICAgIGNoaXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgICAgY29uc3QgdGVybUtleSA9IGNoaXAuZGF0YXNldC50ZXJtIHx8ICdhc3ltbWV0cnknO1xuICAgICAgICB0aGlzLnNob3dDb25jZXB0UG9wdXAodGVybUtleSwgdHJ1ZSk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIFJlcG9ydCBzZWxlY3RzXG4gICAgdGhpcy5yZXBNaW5lcmFsU2VsZWN0LmFkZEV2ZW50TGlzdGVuZXIoJ2NoYW5nZScsICgpID0+IHtcbiAgICAgIHRoaXMubWVhc3VyZW1lbnQuc2VsZWN0ZWRNaW5lcmFsID0gdGhpcy5yZXBNaW5lcmFsU2VsZWN0LnZhbHVlIGFzIE1pbmVyYWxJZCB8ICcnO1xuICAgICAgdGhpcy5yZW5kZXJNaW5lcmFsQ2FyZHMoKTtcbiAgICB9KTtcbiAgICB0aGlzLnJlcFNlY29uZGFyeVNlbGVjdC5hZGRFdmVudExpc3RlbmVyKCdjaGFuZ2UnLCAoKSA9PiB7XG4gICAgICB0aGlzLm1lYXN1cmVtZW50LnNlY29uZGFyeU1pbmVyYWwgPSB0aGlzLnJlcFNlY29uZGFyeVNlbGVjdC52YWx1ZSBhcyBNaW5lcmFsSWQgfCAnJztcbiAgICB9KTtcbiAgICB0aGlzLnJlcFBlcmlvZFNlbGVjdC5hZGRFdmVudExpc3RlbmVyKCdjaGFuZ2UnLCAoKSA9PiB7XG4gICAgICB0aGlzLm1lYXN1cmVtZW50LnNlbGVjdGVkUGVyaW9kQnVja2V0ID0gdGhpcy5yZXBQZXJpb2RTZWxlY3QudmFsdWUgYXMgUGVyaW9kQnVja2V0IHwgJyc7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN1Ym1pdC1yZXBvcnQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnN1Ym1pdEZvcmVuc2ljUmVwb3J0KCk7XG4gICAgfSk7XG5cbiAgICAvLyBUdXRvcmlhbCBXaXphcmQgYnV0dG9uc1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LXNraXAnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmZpbmlzaFR1dG9yaWFsKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtbmV4dCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuYWR2YW5jZVR1dG9yaWFsKCk7XG4gICAgfSk7XG5cbiAgICAvLyBNb2RhbCBiYWNrZHJvcCBjbGljayB0byBkaXNtaXNzXG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy5tb2RhbEJhY2tkcm9wKSB7XG4gICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgc3RhcnRJbnZlc3RpZ2F0aW9uKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudGl0bGVTY3JlZW4uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRTaGVsbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmxvYWRDYXNlKHRoaXMuY2FzZUluZGV4LCB0cnVlKTtcblxuICAgIGlmICghdGhpcy5wcm9ncmVzcy50dXRvcmlhbENvbXBsZXRlZCkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXBJbmRleCA9IDA7XG4gICAgICB0aGlzLnJlbmRlclR1dG9yaWFsQmFubmVyKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubWF5YmVUcmlnZ2VyQ29uY2VwdCgnd2VsY29tZV9vcmJpdCcpO1xuICAgIH1cbiAgfVxuXG4gIGxvYWRDYXNlKGluZGV4OiBudW1iZXIsIHRyaWdnZXJQb3B1cHM6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmNhc2VJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKEVYT1BMQU5FVF9DQVNFUy5sZW5ndGggLSAxLCBpbmRleCkpO1xuICAgIGNvbnN0IGMgPSB0aGlzLmdldEFjdGl2ZUNhc2UoKTtcbiAgICB0aGlzLnNjZW5lLnNldENhc2UoYyk7XG5cbiAgICAvLyBSZXNldCBtZWFzdXJlbWVudHMgdG8gbmV1dHJhbCBzdGFydGluZyBjYWxpcGVyc1xuICAgIHRoaXMubWVhc3VyZW1lbnQgPSB7XG4gICAgICBkZXB0aFBjdDogMC42NSxcbiAgICAgIGFzeW1tZXRyeTogMS42LFxuICAgICAgZXN0aW1hdGVkTWFzc0xvc3M6IGNvbXB1dGVNYXNzTG9zc1RvbnNQZXJTZWMoMC42NSwgMS42KSxcbiAgICAgIHNlbGVjdGVkTWluZXJhbDogJycsXG4gICAgICBzZWNvbmRhcnlNaW5lcmFsOiAnJyxcbiAgICAgIHNlbGVjdGVkUGVyaW9kQnVja2V0OiAnJyxcbiAgICAgIHByZXZpZXdNaW5lcmFsOiBudWxsLFxuICAgIH07XG5cbiAgICB0aGlzLnNsaWRlckRlcHRoLnZhbHVlID0gU3RyaW5nKHRoaXMubWVhc3VyZW1lbnQuZGVwdGhQY3QpO1xuICAgIHRoaXMuc2xpZGVyQXN5bS52YWx1ZSA9IFN0cmluZyh0aGlzLm1lYXN1cmVtZW50LmFzeW1tZXRyeSk7XG4gICAgdGhpcy5yZXBNaW5lcmFsU2VsZWN0LnZhbHVlID0gJyc7XG4gICAgdGhpcy5yZXBTZWNvbmRhcnlTZWxlY3QudmFsdWUgPSAnJztcbiAgICB0aGlzLnJlcFBlcmlvZFNlbGVjdC52YWx1ZSA9ICcnO1xuXG4gICAgLy8gVXBkYXRlIHRvcCB0ZWxlbWV0cnkgcGxhdGVcbiAgICB0aGlzLmh1ZENhc2VUYWcudGV4dENvbnRlbnQgPSBgQ0FTRSAke2MuY2FzZU51bWJlcn0gLyAke0VYT1BMQU5FVF9DQVNFUy5sZW5ndGh9YDtcbiAgICB0aGlzLmh1ZENhc2VOYW1lLnRleHRDb250ZW50ID0gYCR7Yy5uYW1lfSBcdTIwMTQgJHtjLnN1YnRpdGxlfWA7XG4gICAgdGhpcy5odWRDYXNlTWV0YS5pbm5lckhUTUwgPSBgPHNwYW4+UGVyaW9kOiAke2Mub3JiaXRhbFBlcmlvZEhvdXJzLnRvRml4ZWQoMSl9aDwvc3Bhbj48c3Bhbj5UZW1wOiAke2Muc3VyZmFjZVRlbXBLLnRvTG9jYWxlU3RyaW5nKCl9IEs8L3NwYW4+YDtcblxuICAgIC8vIFByb2dyZXNzaXZlIFJlYWwtV29ybGQgSW50ZWdyYXRpb24gZmllbGRzIG9uIFJlcG9ydCB0YWJcbiAgICB0aGlzLnJlcFBsYW5ldE5hbWUudGV4dENvbnRlbnQgPSBjLm5hbWU7XG4gICAgdGhpcy5yZXBTZWNvbmRhcnlSb3cuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWMucmVxdWlyZXNTZWNvbmRhcnlNaW5lcmFsKTtcbiAgICB0aGlzLnJlcFBlcmlvZFJvdy5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhYy5yZXF1aXJlc1BlcmlvZEJ1Y2tldCk7XG5cbiAgICB0aGlzLnN3aXRjaFRhYignbGlnaHRjdXJ2ZScpO1xuICAgIHRoaXMuc3luY0NhbGlwZXJSZWFkb3V0cygpO1xuICAgIHRoaXMucmVuZGVyTWluZXJhbENhcmRzKCk7XG5cbiAgICBpZiAodHJpZ2dlclBvcHVwcyAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBpZiAoYy5jYXNlTnVtYmVyID09PSAyKSB7XG4gICAgICAgIHRoaXMubWF5YmVUcmlnZ2VyQ29uY2VwdCgnbWFzc19sb3NzJyk7XG4gICAgICB9IGVsc2UgaWYgKGMuY2FzZU51bWJlciA9PT0gMykge1xuICAgICAgICB0aGlzLm1heWJlVHJpZ2dlckNvbmNlcHQoJ211bHRpX21pbmVyYWwnKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBvbk9yYml0YWxTbmFwc2hvdChzbmFwOiBPcmJpdGFsU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLmxhc3RTbmFwc2hvdCA9IHNuYXA7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIHRoaXMub3JiaXRDbG9jay50ZXh0Q29udGVudCA9IGBQaGFzZTogJHtzbmFwLmhvdXJzRWxhcHNlZC50b0ZpeGVkKDIpfWggfCBGbHV4OiAke3NuYXAuZmx1eFBjdC50b0ZpeGVkKDIpfSVgO1xuXG4gICAgaWYgKHNuYXAuaW5UcmFuc2l0KSB7XG4gICAgICB0aGlzLnRyYW5zaXRCYWRnZS50ZXh0Q29udGVudCA9IGBUUkFOU0lUIElOIFBST0dSRVNTIFx1MjAxNCBESVAgJHsoMTAwIC0gc25hcC5mbHV4UGN0KS50b0ZpeGVkKDIpfSVgO1xuICAgICAgdGhpcy50cmFuc2l0QmFkZ2UuY2xhc3NMaXN0LnJlbW92ZSgnaWRsZScpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRyYW5zaXRCYWRnZS50ZXh0Q29udGVudCA9ICdPUkJJVElORyBcdTIwMTQgQVdBSVRJTkcgVFJBTlNJVCc7XG4gICAgICB0aGlzLnRyYW5zaXRCYWRnZS5jbGFzc0xpc3QuYWRkKCdpZGxlJyk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuYWN0aXZlVGFiID09PSAnbGlnaHRjdXJ2ZScpIHtcbiAgICAgIHRoaXMubGlnaHRDdXJ2ZVdpZGdldC5yZW5kZXIodGhpcy5nZXRBY3RpdmVDYXNlKCksIHNuYXAucGhhc2UsIHRoaXMubWVhc3VyZW1lbnQpO1xuICAgIH1cbiAgfVxuXG4gIG9uVHJhbnNpdFN0YXJ0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5zb3VuZC5wbGF5KCd0cmFuc2l0JywgMC40NSk7XG4gICAgaWYgKHRoaXMucHJvZ3Jlc3MudHV0b3JpYWxDb21wbGV0ZWQpIHtcbiAgICAgIHRoaXMubWF5YmVUcmlnZ2VyQ29uY2VwdCgnYXN5bW1ldHJ5Jyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzd2l0Y2hUYWIodGFiOiBUYWJJZCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlVGFiID0gdGFiO1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuZG9jay10YWInKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBidG4uZGF0YXNldC50YWIgPT09IHRhYik7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhYi1saWdodGN1cnZlJyk/LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHRhYiAhPT0gJ2xpZ2h0Y3VydmUnKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFiLXNwZWN0cnVtJyk/LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHRhYiAhPT0gJ3NwZWN0cnVtJyk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhYi1yZXBvcnQnKT8uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdGFiICE9PSAncmVwb3J0Jyk7XG5cbiAgICBpZiAodGFiID09PSAnbGlnaHRjdXJ2ZScpIHtcbiAgICAgIHRoaXMubGlnaHRDdXJ2ZVdpZGdldC5yZW5kZXIodGhpcy5nZXRBY3RpdmVDYXNlKCksIHRoaXMubGFzdFNuYXBzaG90LnBoYXNlLCB0aGlzLm1lYXN1cmVtZW50KTtcbiAgICAgIGlmICh0aGlzLnByb2dyZXNzLnR1dG9yaWFsQ29tcGxldGVkKSB7XG4gICAgICAgIHRoaXMubWF5YmVUcmlnZ2VyQ29uY2VwdCgnbGlnaHRfY3VydmUnKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRhYiA9PT0gJ3NwZWN0cnVtJykge1xuICAgICAgdGhpcy5zcGVjdHJ1bVdpZGdldC5yZW5kZXIodGhpcy5nZXRBY3RpdmVDYXNlKCksIHRoaXMubWVhc3VyZW1lbnQucHJldmlld01pbmVyYWwpO1xuICAgICAgdGhpcy5tYXliZVRyaWdnZXJDb25jZXB0KCdzcGVjdHJvc2NvcHknKTtcbiAgICB9IGVsc2UgaWYgKHRhYiA9PT0gJ3JlcG9ydCcpIHtcbiAgICAgIHRoaXMuc3luY0NhbGlwZXJSZWFkb3V0cygpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2V0Q2FsaXBlcnMoZGVwdGhQY3Q6IG51bWJlciwgYXN5bW1ldHJ5OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLm1lYXN1cmVtZW50LmRlcHRoUGN0ID0gZGVwdGhQY3Q7XG4gICAgdGhpcy5tZWFzdXJlbWVudC5hc3ltbWV0cnkgPSBhc3ltbWV0cnk7XG4gICAgdGhpcy5tZWFzdXJlbWVudC5lc3RpbWF0ZWRNYXNzTG9zcyA9IGNvbXB1dGVNYXNzTG9zc1RvbnNQZXJTZWMoZGVwdGhQY3QsIGFzeW1tZXRyeSk7XG4gICAgdGhpcy5zbGlkZXJEZXB0aC52YWx1ZSA9IFN0cmluZyhkZXB0aFBjdCk7XG4gICAgdGhpcy5zbGlkZXJBc3ltLnZhbHVlID0gU3RyaW5nKGFzeW1tZXRyeSk7XG4gICAgdGhpcy5zeW5jQ2FsaXBlclJlYWRvdXRzKCk7XG4gICAgaWYgKHRoaXMuYWN0aXZlVGFiID09PSAnbGlnaHRjdXJ2ZScpIHtcbiAgICAgIHRoaXMubGlnaHRDdXJ2ZVdpZGdldC5yZW5kZXIodGhpcy5nZXRBY3RpdmVDYXNlKCksIHRoaXMubGFzdFNuYXBzaG90LnBoYXNlLCB0aGlzLm1lYXN1cmVtZW50KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNDYWxpcGVyUmVhZG91dHMoKTogdm9pZCB7XG4gICAgY29uc3QgYyA9IHRoaXMuZ2V0QWN0aXZlQ2FzZSgpO1xuICAgIHRoaXMudmFsRGVwdGgudGV4dENvbnRlbnQgPSBgJHt0aGlzLm1lYXN1cmVtZW50LmRlcHRoUGN0LnRvRml4ZWQoMil9JWA7XG4gICAgdGhpcy52YWxBc3ltLnRleHRDb250ZW50ID0gYCR7dGhpcy5tZWFzdXJlbWVudC5hc3ltbWV0cnkudG9GaXhlZCgxKX14YDtcbiAgICBjb25zdCBtbFRleHQgPSBgJHt0aGlzLm1lYXN1cmVtZW50LmVzdGltYXRlZE1hc3NMb3NzLnRvTG9jYWxlU3RyaW5nKCl9IHQvc2A7XG4gICAgdGhpcy52YWxNYXNzTG9zcy50ZXh0Q29udGVudCA9IG1sVGV4dDtcblxuICAgIHRoaXMucmVwRGVwdGgudGV4dENvbnRlbnQgPSBgJHt0aGlzLm1lYXN1cmVtZW50LmRlcHRoUGN0LnRvRml4ZWQoMil9JWA7XG4gICAgdGhpcy5yZXBNYXNzTG9zcy50ZXh0Q29udGVudCA9IG1sVGV4dDtcblxuICAgIGNvbnN0IGRlcHRoRXJyID0gTWF0aC5hYnModGhpcy5tZWFzdXJlbWVudC5kZXB0aFBjdCAtIGMudHJ1ZURlcHRoUGN0KTtcbiAgICBjb25zdCBhc3ltRXJyID0gTWF0aC5hYnModGhpcy5tZWFzdXJlbWVudC5hc3ltbWV0cnkgLSBjLnRydWVBc3ltbWV0cnkpO1xuXG4gICAgaWYgKGRlcHRoRXJyIDw9IDAuMTUgJiYgYXN5bUVyciA8PSAwLjQ1KSB7XG4gICAgICB0aGlzLnZhbFRyYW5zaXRGaXQudGV4dENvbnRlbnQgPSAnTG9ja2VkIE9uISc7XG4gICAgICB0aGlzLnZhbFRyYW5zaXRGaXQuc3R5bGUuY29sb3IgPSAndmFyKC0tZW1lcmFsZCknO1xuICAgIH0gZWxzZSBpZiAoZGVwdGhFcnIgPD0gMC4zIHx8IGFzeW1FcnIgPD0gMC44KSB7XG4gICAgICB0aGlzLnZhbFRyYW5zaXRGaXQudGV4dENvbnRlbnQgPSAnR2V0dGluZyBDbG9zZSc7XG4gICAgICB0aGlzLnZhbFRyYW5zaXRGaXQuc3R5bGUuY29sb3IgPSAndmFyKC0tYW1iZXIpJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy52YWxUcmFuc2l0Rml0LnRleHRDb250ZW50ID0gJ0FkanVzdCBDYWxpcGVycyc7XG4gICAgICB0aGlzLnZhbFRyYW5zaXRGaXQuc3R5bGUuY29sb3IgPSAndmFyKC0tY3lhbiknO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9wdWxhdGVNaW5lcmFsU2VsZWN0cygpOiB2b2lkIHtcbiAgICBjb25zdCBvcHRzID0gW1xuICAgICAgJzxvcHRpb24gdmFsdWU9XCJcIj5TZWxlY3QgbWluZXJhbC4uLjwvb3B0aW9uPicsXG4gICAgICAuLi5NSU5FUkFMUy5tYXAoKG0pID0+IGA8b3B0aW9uIHZhbHVlPVwiJHttLmlkfVwiPiR7bS5uYW1lfSAoJHttLmxheWVyfSk8L29wdGlvbj5gKSxcbiAgICBdLmpvaW4oJycpO1xuICAgIHRoaXMucmVwTWluZXJhbFNlbGVjdC5pbm5lckhUTUwgPSBvcHRzO1xuICAgIHRoaXMucmVwU2Vjb25kYXJ5U2VsZWN0LmlubmVySFRNTCA9IG9wdHM7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlck1pbmVyYWxDYXJkcygpOiB2b2lkIHtcbiAgICB0aGlzLm1pbmVyYWxMaXN0RWwuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBtIG9mIE1JTkVSQUxTKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ21pbmVyYWwtY2FyZCc7XG4gICAgICBpZiAodGhpcy5tZWFzdXJlbWVudC5wcmV2aWV3TWluZXJhbCA9PT0gbS5pZCkgYnRuLmNsYXNzTGlzdC5hZGQoJ3ByZXZpZXdpbmcnKTtcbiAgICAgIGlmICh0aGlzLm1lYXN1cmVtZW50LnNlbGVjdGVkTWluZXJhbCA9PT0gbS5pZCkgYnRuLmNsYXNzTGlzdC5hZGQoJ3NlbGVjdGVkJyk7XG5cbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJtaW5lcmFsLXRvcFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWluZXJhbC10aXRsZVwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtaW5lcmFsLWRvdFwiIHN0eWxlPVwiYmFja2dyb3VuZDoke20uY29sb3J9XCI+PC9zcGFuPlxuICAgICAgICAgICAgJHttLm5hbWV9XG4gICAgICAgICAgPC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWluZXJhbC1sYXllclwiPiR7bS5sYXllcn08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8cCBjbGFzcz1cIm1pbmVyYWwtZGVzY1wiPiR7bS5wbGFpbkRlc2N9PC9wPlxuICAgICAgYDtcblxuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXkoJ3NjYW4nLCAwLjQ1KTtcbiAgICAgICAgdGhpcy5tZWFzdXJlbWVudC5wcmV2aWV3TWluZXJhbCA9IG0uaWQ7XG4gICAgICAgIHRoaXMubWVhc3VyZW1lbnQuc2VsZWN0ZWRNaW5lcmFsID0gbS5pZDtcbiAgICAgICAgdGhpcy5yZXBNaW5lcmFsU2VsZWN0LnZhbHVlID0gbS5pZDtcbiAgICAgICAgdGhpcy5yZW5kZXJNaW5lcmFsQ2FyZHMoKTtcbiAgICAgICAgdGhpcy5zcGVjdHJ1bVdpZGdldC5yZW5kZXIodGhpcy5nZXRBY3RpdmVDYXNlKCksIG0uaWQpO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMubWluZXJhbExpc3RFbC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3VibWl0Rm9yZW5zaWNSZXBvcnQoKTogdm9pZCB7XG4gICAgY29uc3QgYyA9IHRoaXMuZ2V0QWN0aXZlQ2FzZSgpO1xuICAgIGNvbnN0IGZlZWRiYWNrOiB7IHBhc3M6IGJvb2xlYW47IHRleHQ6IHN0cmluZyB9W10gPSBbXTtcbiAgICBsZXQgc2NvcmUgPSAwO1xuXG4gICAgLy8gMS4gVHJhbnNpdCBEZXB0aCAmIEFzeW1tZXRyeSAvIE1hc3MtTG9zcyBldmFsdWF0aW9uXG4gICAgY29uc3QgZGVwdGhFcnIgPSBNYXRoLmFicyh0aGlzLm1lYXN1cmVtZW50LmRlcHRoUGN0IC0gYy50cnVlRGVwdGhQY3QpO1xuICAgIGNvbnN0IGFzeW1FcnIgPSBNYXRoLmFicyh0aGlzLm1lYXN1cmVtZW50LmFzeW1tZXRyeSAtIGMudHJ1ZUFzeW1tZXRyeSk7XG4gICAgY29uc3QgZGVwdGhUb2wgPSBjLnJlcXVpcmVzTWFzc0xvc3NBY2N1cmFjeSA/IDAuMiA6IDAuMzU7XG4gICAgY29uc3QgYXN5bVRvbCA9IGMucmVxdWlyZXNNYXNzTG9zc0FjY3VyYWN5ID8gMC42NSA6IDEuMDtcblxuICAgIGNvbnN0IG1hc3NMb3NzUGFzcyA9IGRlcHRoRXJyIDw9IGRlcHRoVG9sICYmIGFzeW1FcnIgPD0gYXN5bVRvbDtcbiAgICBpZiAobWFzc0xvc3NQYXNzKSB7XG4gICAgICBzY29yZSArPSA0NTtcbiAgICAgIGZlZWRiYWNrLnB1c2goe1xuICAgICAgICBwYXNzOiB0cnVlLFxuICAgICAgICB0ZXh0OiBgVHJhbnNpdCBDYWxpcGVycyBBY2N1cmF0ZSEgTWVhc3VyZWQgJHt0aGlzLm1lYXN1cmVtZW50LmVzdGltYXRlZE1hc3NMb3NzLnRvTG9jYWxlU3RyaW5nKCl9IHQvcyAoVHJ1ZTogfiR7Yy50cnVlTWFzc0xvc3NUb25zUGVyU2VjLnRvTG9jYWxlU3RyaW5nKCl9IHQvcykuYCxcbiAgICAgIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICBmZWVkYmFjay5wdXNoKHtcbiAgICAgICAgcGFzczogZmFsc2UsXG4gICAgICAgIHRleHQ6IGBDYWxpcGVycyBuZWVkIHR1bmluZzogVHJ1ZSBkaXAgaXMgfiR7Yy50cnVlRGVwdGhQY3QudG9GaXhlZCgyKX0lIHdpdGggJHtjLnRydWVBc3ltbWV0cnkudG9GaXhlZCgxKX14IHRhaWwgYXN5bW1ldHJ5LiBSZS1jaGVjayB0aGUgTGlnaHQgQ3VydmUgdGFiIWAsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyAyLiBEb21pbmFudCBNaW5lcmFsIGV2YWx1YXRpb25cbiAgICBjb25zdCBtaW5lcmFsUGFzcyA9IHRoaXMubWVhc3VyZW1lbnQuc2VsZWN0ZWRNaW5lcmFsID09PSBjLmRvbWluYW50TWluZXJhbDtcbiAgICBpZiAobWluZXJhbFBhc3MpIHtcbiAgICAgIHNjb3JlICs9IDQ1O1xuICAgICAgY29uc3Qgc3BlYyA9IE1JTkVSQUxTLmZpbmQoKG0pID0+IG0uaWQgPT09IGMuZG9taW5hbnRNaW5lcmFsKSE7XG4gICAgICBmZWVkYmFjay5wdXNoKHtcbiAgICAgICAgcGFzczogdHJ1ZSxcbiAgICAgICAgdGV4dDogYERvbWluYW50IE1pbmVyYWwgQ29uZmlybWVkOiAke3NwZWMubmFtZX0gKCR7c3BlYy5sYXllcn0pLmAsXG4gICAgICB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgZmVlZGJhY2sucHVzaCh7XG4gICAgICAgIHBhc3M6IGZhbHNlLFxuICAgICAgICB0ZXh0OiBgRG9taW5hbnQgbWluZXJhbCBkb2Vzbid0IG1hdGNoIHRoZSBzcGVjdHJ1bSBiYXJjb2RlLiBPcGVuIHRoZSBTcGVjdHJ1bSB0YWIgYW5kIGNvbXBhcmUgZWFjaCBtaW5lcmFsJ3MgZGFzaGVkIHJlZmVyZW5jZSBsaW5lcy5gLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gMy4gQ2FzZSAzIEFkdmFuY2VkIENoZWNrcyAoU2Vjb25kYXJ5IFRyYWNlIE1pbmVyYWwgKyBPcmJpdGFsIFBlcmlvZCBDYXRlZ29yeSlcbiAgICBsZXQgc2Vjb25kYXJ5UGFzcyA9IHRydWU7XG4gICAgaWYgKGMucmVxdWlyZXNTZWNvbmRhcnlNaW5lcmFsKSB7XG4gICAgICBzZWNvbmRhcnlQYXNzID0gdGhpcy5tZWFzdXJlbWVudC5zZWNvbmRhcnlNaW5lcmFsID09PSBjLnNlY29uZGFyeU1pbmVyYWw7XG4gICAgICBpZiAoc2Vjb25kYXJ5UGFzcykge1xuICAgICAgICBzY29yZSArPSAxNTtcbiAgICAgICAgZmVlZGJhY2sucHVzaCh7XG4gICAgICAgICAgcGFzczogdHJ1ZSxcbiAgICAgICAgICB0ZXh0OiBgU2Vjb25kYXJ5IFZvbGF0aWxlIEdhcyBJZGVudGlmaWVkOiBTb2RpdW0gVmFwb3IgKE5hKSBkZXRlY3RlZCBpbiB0aGUgb3V0ZXIgcGx1bWUhYCxcbiAgICAgICAgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBmZWVkYmFjay5wdXNoKHtcbiAgICAgICAgICBwYXNzOiBmYWxzZSxcbiAgICAgICAgICB0ZXh0OiBgTWlzc2luZyB0cmFjZSBtaW5lcmFsOiBMb29rIGF0IHRoZSByZW1haW5pbmcgZGFyayBhYnNvcnB0aW9uIGxpbmVzIGluIENpbmRlci05ZCdzIHNwZWN0cnVtIChoaW50OiBjaGVjayBTb2RpdW0gVmFwb3IhKS5gLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBsZXQgcGVyaW9kUGFzcyA9IHRydWU7XG4gICAgaWYgKGMucmVxdWlyZXNQZXJpb2RCdWNrZXQpIHtcbiAgICAgIHBlcmlvZFBhc3MgPSB0aGlzLm1lYXN1cmVtZW50LnNlbGVjdGVkUGVyaW9kQnVja2V0ID09PSBjLnBlcmlvZEJ1Y2tldDtcbiAgICAgIGlmIChwZXJpb2RQYXNzKSB7XG4gICAgICAgIHNjb3JlICs9IDE1O1xuICAgICAgICBmZWVkYmFjay5wdXNoKHtcbiAgICAgICAgICBwYXNzOiB0cnVlLFxuICAgICAgICAgIHRleHQ6IGBPcmJpdGFsIFBlcmlvZCBab25lIFZlcmlmaWVkOiAke2Mub3JiaXRhbFBlcmlvZEhvdXJzLnRvRml4ZWQoMSl9IGhvdXJzIGZhbGxzIGluIHRoZSAxNFx1MjAxMzE2IGhvdXIgT3V0ZXIgRXZhcG9yYXRpb24gWm9uZS5gLFxuICAgICAgICB9KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGZlZWRiYWNrLnB1c2goe1xuICAgICAgICAgIHBhc3M6IGZhbHNlLFxuICAgICAgICAgIHRleHQ6IGBDaGVjayB0aGUgcGxhbmV0J3Mgb3JiaXRhbCBwZXJpb2QgKCR7Yy5vcmJpdGFsUGVyaW9kSG91cnMudG9GaXhlZCgxKX0gaG91cnMpIGluIHRoZSB0b3AgdGVsZW1ldHJ5IGJhci5gLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBhbGxQYXNzZWQgPSBtYXNzTG9zc1Bhc3MgJiYgbWluZXJhbFBhc3MgJiYgc2Vjb25kYXJ5UGFzcyAmJiBwZXJpb2RQYXNzO1xuICAgIGlmIChhbGxQYXNzZWQpIHtcbiAgICAgIHRoaXMuc291bmQucGxheSgnc3VjY2VzcycsIDAuNyk7XG4gICAgICBpZiAoIXRoaXMucHJvZ3Jlc3MuY29tcGxldGVkQ2FzZUlkcy5pbmNsdWRlcyhjLmlkKSkge1xuICAgICAgICB0aGlzLnByb2dyZXNzLmNvbXBsZXRlZENhc2VJZHMucHVzaChjLmlkKTtcbiAgICAgIH1cbiAgICAgIHRoaXMucHJvZ3Jlc3MuY2FzZVNjb3Jlc1tjLmlkXSA9IE1hdGgubWF4KHRoaXMucHJvZ3Jlc3MuY2FzZVNjb3Jlc1tjLmlkXSB8fCAwLCBzY29yZSArIDEwKTtcbiAgICAgIHRoaXMucHJvZ3Jlc3MuYmVzdFNjb3JlID0gT2JqZWN0LnZhbHVlcyh0aGlzLnByb2dyZXNzLmNhc2VTY29yZXMpLnJlZHVjZSgoYSwgYikgPT4gYSArIGIsIDApO1xuICAgICAgdGhpcy51cGRhdGVSYW5rVUkoKTtcbiAgICAgIHRoaXMub25TYXZlUHJvZ3Jlc3MoKTtcbiAgICAgIHRoaXMuZmluaXNoVHV0b3JpYWwoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdlcnJvcicsIDAuNTUpO1xuICAgIH1cblxuICAgIGNvbnN0IGhhc05leHRDYXNlID0gdGhpcy5jYXNlSW5kZXggPCBFWE9QTEFORVRfQ0FTRVMubGVuZ3RoIC0gMTtcbiAgICBjb25zdCByYW5rID0gZ2V0QXN0cm9ub21lclJhbmsodGhpcy5wcm9ncmVzcy5jb21wbGV0ZWRDYXNlSWRzLmxlbmd0aCk7XG5cbiAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwta2lja2VyXCI+JHthbGxQYXNzZWQgPyAnRm9yZW5zaWMgQ2FzZSBTb2x2ZWQhJyA6ICdOZWVkcyBNb3JlIEV2aWRlbmNlJ308L2Rpdj5cbiAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtjLm5hbWV9OiAke2FsbFBhc3NlZCA/IGMuc3VidGl0bGUgOiAnUmV2aWV3IFlvdXIgTWVhc3VyZW1lbnRzJ308L2gyPlxuICAgICAgPGRpdiBjbGFzcz1cImZlZWRiYWNrLWxpc3RcIj5cbiAgICAgICAgJHtmZWVkYmFja1xuICAgICAgICAgIC5tYXAoKGYpID0+IGA8ZGl2IGNsYXNzPVwiZmVlZGJhY2staXRlbSAke2YucGFzcyA/ICdwYXNzJyA6ICd3YXJuJ31cIj4ke2YucGFzcyA/ICdcdTI3MTMnIDogJyEnfSAke2YudGV4dH08L2Rpdj5gKVxuICAgICAgICAgIC5qb2luKCcnKX1cbiAgICAgIDwvZGl2PlxuICAgICAgJHtcbiAgICAgICAgYWxsUGFzc2VkXG4gICAgICAgICAgPyBgPGRpdiBjbGFzcz1cIm1vZGFsLWNhbGxvdXRcIj48c3Ryb25nPkFzdHJvbm9tZXIgRGlzY292ZXJ5Ojwvc3Ryb25nPiAke2MuZGlzY292ZXJ5RmFjdH08YnI+PGJyPjxzdHJvbmc+Q3VycmVudCBSYW5rOjwvc3Ryb25nPiAke3Jhbmt9PC9kaXY+YFxuICAgICAgICAgIDogJydcbiAgICAgIH1cbiAgICAgIDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7IGdhcDoxMHB4OyBqdXN0aWZ5LWNvbnRlbnQ6ZmxleC1lbmQ7IGZsZXgtd3JhcDp3cmFwO1wiPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLW1vZGFsLWNsb3NlXCIgY2xhc3M9XCJidG4gYnRuLWdob3N0XCIgdHlwZT1cImJ1dHRvblwiPiR7YWxsUGFzc2VkID8gJ1N0YXkgb24gQ2FzZScgOiAnQmFjayB0byBMYWInfTwvYnV0dG9uPlxuICAgICAgICAke1xuICAgICAgICAgIGFsbFBhc3NlZCAmJiBoYXNOZXh0Q2FzZVxuICAgICAgICAgICAgPyBgPGJ1dHRvbiBpZD1cImJ0bi1uZXh0LWNhc2VcIiBjbGFzcz1cImJ0biBidG4tcHJpbWFyeVwiIHR5cGU9XCJidXR0b25cIj5JbnZlc3RpZ2F0ZSBOZXh0IFBsYW5ldCBcdTIxOTI8L2J1dHRvbj5gXG4gICAgICAgICAgICA6ICcnXG4gICAgICAgIH1cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLm9wZW5Nb2RhbCgpO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tb2RhbC1jbG9zZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1jYXNlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdjaGltZScsIDAuNik7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIHRoaXMubG9hZENhc2UodGhpcy5jYXNlSW5kZXggKyAxLCB0cnVlKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVHV0b3JpYWxCYW5uZXIoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwSW5kZXggPCAwIHx8IHRoaXMudHV0b3JpYWxTdGVwSW5kZXggPj0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbdGhpcy50dXRvcmlhbFN0ZXBJbmRleF07XG4gICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXN0ZXAtbGFiZWwnKSEudGV4dENvbnRlbnQgPSBgVFVUT1JJQUwgJHt0aGlzLnR1dG9yaWFsU3RlcEluZGV4ICsgMX0gLyAke1RVVE9SSUFMX1NURVBTLmxlbmd0aH1gO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtdGl0bGUnKSEudGV4dENvbnRlbnQgPSBzdGVwLnRpdGxlO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtYm9keScpIS50ZXh0Q29udGVudCA9IHN0ZXAuYm9keTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LWhpbnQnKSEudGV4dENvbnRlbnQgPSBzdGVwLmhpbnQ7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtbmV4dCcpIS50ZXh0Q29udGVudCA9XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcEluZGV4ID09PSBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxID8gJ1N0YXJ0IEludmVzdGlnYXRpbmchJyA6ICdOZXh0IFN0ZXAgXHUyMTkyJztcblxuICAgIHRoaXMuc3dpdGNoVGFiKHN0ZXAudGFiKTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZVR1dG9yaWFsKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcEluZGV4IDwgVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXBJbmRleCArPSAxO1xuICAgICAgdGhpcy5yZW5kZXJUdXRvcmlhbEJhbm5lcigpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmZpbmlzaFR1dG9yaWFsKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcEluZGV4ID0gLTE7XG4gICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBpZiAoIXRoaXMucHJvZ3Jlc3MudHV0b3JpYWxDb21wbGV0ZWQpIHtcbiAgICAgIHRoaXMucHJvZ3Jlc3MudHV0b3JpYWxDb21wbGV0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5vblNhdmVQcm9ncmVzcygpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbWF5YmVUcmlnZ2VyQ29uY2VwdChpZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucHJvZ3Jlc3Muc2VlblBvcHVwcy5pbmNsdWRlcyhpZCkpIHJldHVybjtcbiAgICBpZiAoIXRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSByZXR1cm47XG4gICAgdGhpcy5wcm9ncmVzcy5zZWVuUG9wdXBzLnB1c2goaWQpO1xuICAgIHRoaXMub25TYXZlUHJvZ3Jlc3MoKTtcbiAgICB0aGlzLnNob3dDb25jZXB0UG9wdXAoaWQsIGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0NvbmNlcHRQb3B1cChpZDogc3RyaW5nLCBmb3JjZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHBvcHVwID0gQ09OQ0VQVF9QT1BVUFNbaWRdO1xuICAgIGlmICghcG9wdXApIHJldHVybjtcbiAgICBpZiAoIWZvcmNlICYmICF0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkgcmV0dXJuO1xuXG4gICAgdGhpcy5tb2RhbENhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPiR7cG9wdXAua2lja2VyfTwvZGl2PlxuICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke3BvcHVwLnRpdGxlfTwvaDI+XG4gICAgICA8cCBjbGFzcz1cIm1vZGFsLXRleHRcIj4ke3BvcHVwLmJvZHl9PC9wPlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhbGxvdXRcIj4ke3BvcHVwLmNhbGxvdXR9PC9kaXY+XG4gICAgICA8ZGl2IHN0eWxlPVwiZGlzcGxheTpmbGV4OyBqdXN0aWZ5LWNvbnRlbnQ6ZmxleC1lbmQ7XCI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4tY29uY2VwdC1va1wiIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPkdvdCBJdCE8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gICAgdGhpcy5vcGVuTW9kYWwoKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbmNlcHQtb2snKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb3Blbkdsb3NzYXJ5TW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbENhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPktcdTIwMTMxMiBQbGFpbi1FbmdsaXNoIEZpZWxkIEd1aWRlPC9kaXY+XG4gICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPkFzdHJvbm9teSBHbG9zc2FyeTwvaDI+XG4gICAgICA8ZGl2PlxuICAgICAgICAke0dMT1NTQVJZLm1hcChcbiAgICAgICAgICAoZykgPT4gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1pdGVtXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktdGVybVwiPiR7Zy50ZXJtfTwvZGl2PlxuICAgICAgICAgICAgPHAgY2xhc3M9XCJnbG9zc2FyeS1wbGFpblwiPiR7Zy5wbGFpbn08L3A+XG4gICAgICAgICAgICA8cCBjbGFzcz1cImdsb3NzYXJ5LWV4YW1wbGVcIj4ke2cuZXhhbXBsZX08L3A+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGAsXG4gICAgICAgICkuam9pbignJyl9XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7IGp1c3RpZnktY29udGVudDpmbGV4LWVuZDsgbWFyZ2luLXRvcDoxNHB4O1wiPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWdsb3NzYXJ5LWNsb3NlXCIgY2xhc3M9XCJidG4gYnRuLWN5YW5cIiB0eXBlPVwiYnV0dG9uXCI+Q2xvc2UgR3VpZGU8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gICAgdGhpcy5vcGVuTW9kYWwoKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5LWNsb3NlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5DYXNlU2VsZWN0b3JNb2RhbCgpOiB2b2lkIHtcbiAgICBjb25zdCBjb21wbGV0ZWQgPSB0aGlzLnByb2dyZXNzLmNvbXBsZXRlZENhc2VJZHM7XG4gICAgdGhpcy5tb2RhbENhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPk9ic2VydmF0b3J5IFRhcmdldCBRdWV1ZTwvZGl2PlxuICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5TZWxlY3QgRGlzaW50ZWdyYXRpbmcgRXhvcGxhbmV0PC9oMj5cbiAgICAgIDxkaXY+XG4gICAgICAgICR7RVhPUExBTkVUX0NBU0VTLm1hcCgoYywgaWR4KSA9PiB7XG4gICAgICAgICAgY29uc3QgaXNTb2x2ZWQgPSBjb21wbGV0ZWQuaW5jbHVkZXMoYy5pZCk7XG4gICAgICAgICAgY29uc3QgaXNVbmxvY2tlZCA9IGlkeCA9PT0gMCB8fCBjb21wbGV0ZWQuaW5jbHVkZXMoRVhPUExBTkVUX0NBU0VTW2lkeCAtIDFdLmlkKTtcbiAgICAgICAgICBjb25zdCBpc0N1cnJlbnQgPSBpZHggPT09IHRoaXMuY2FzZUluZGV4O1xuICAgICAgICAgIHJldHVybiBgXG4gICAgICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgICAgIGNsYXNzPVwiY2FzZS1vcHRpb24gJHtpc0N1cnJlbnQgPyAnYWN0aXZlJyA6ICcnfSAkeyFpc1VubG9ja2VkID8gJ2xvY2tlZCcgOiAnJ31cIlxuICAgICAgICAgICAgICBkYXRhLWNhc2UtaWR4PVwiJHtpZHh9XCJcbiAgICAgICAgICAgICAgJHshaXNVbmxvY2tlZCA/ICdkaXNhYmxlZCcgOiAnJ31cbiAgICAgICAgICAgICAgdHlwZT1cImJ1dHRvblwiXG4gICAgICAgICAgICA+XG4gICAgICAgICAgICAgIDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7IGp1c3RpZnktY29udGVudDpzcGFjZS1iZXR3ZWVuOyBhbGlnbi1pdGVtczpjZW50ZXI7IG1hcmdpbi1ib3R0b206NHB4O1wiPlxuICAgICAgICAgICAgICAgIDxzdHJvbmc+Q2FzZSAke2MuY2FzZU51bWJlcn06ICR7Yy5uYW1lfSBcdTIwMTQgJHtjLnN1YnRpdGxlfTwvc3Ryb25nPlxuICAgICAgICAgICAgICAgIDxzcGFuIHN0eWxlPVwiZm9udC1mYW1pbHk6dmFyKC0tZm9udC1tb25vKTsgZm9udC1zaXplOjEycHg7IGNvbG9yOiR7aXNTb2x2ZWQgPyAndmFyKC0tZW1lcmFsZCknIDogaXNVbmxvY2tlZCA/ICd2YXIoLS1hbWJlciknIDogJ3ZhcigtLXRleHQtZGltKSd9XCI+XG4gICAgICAgICAgICAgICAgICAke2lzU29sdmVkID8gJ1x1MjcxMyBTT0xWRUQnIDogaXNVbmxvY2tlZCA/ICdPUEVOJyA6ICdMT0NLRUQnfVxuICAgICAgICAgICAgICAgIDwvc3Bhbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXNpemU6MTJweDsgY29sb3I6I2NiZDVlMTsgbGluZS1oZWlnaHQ6MS40O1wiPiR7Yy5icmllZmluZ308L2Rpdj5cbiAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgIGA7XG4gICAgICAgIH0pLmpvaW4oJycpfVxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IHN0eWxlPVwiZGlzcGxheTpmbGV4OyBqdXN0aWZ5LWNvbnRlbnQ6ZmxleC1lbmQ7XCI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4tY2FzZXMtY2xvc2VcIiBjbGFzcz1cImJ0biBidG4tZ2hvc3RcIiB0eXBlPVwiYnV0dG9uXCI+Q2xvc2U8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLm9wZW5Nb2RhbCgpO1xuICAgIHRoaXMubW9kYWxDYXJkLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuY2FzZS1vcHRpb246bm90KFtkaXNhYmxlZF0pJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGlkeCA9IE51bWJlcihidG4uZGF0YXNldC5jYXNlSWR4KTtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5KCdjaGltZScsIDAuNTUpO1xuICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgICAgdGhpcy5sb2FkQ2FzZShpZHgsIHRydWUpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jYXNlcy1jbG9zZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVSYW5rVUkoKTogdm9pZCB7XG4gICAgY29uc3QgcmFuayA9IGdldEFzdHJvbm9tZXJSYW5rKHRoaXMucHJvZ3Jlc3MuY29tcGxldGVkQ2FzZUlkcy5sZW5ndGgpO1xuICAgIHRoaXMuaHVkUmFuay50ZXh0Q29udGVudCA9IGBSYW5rOiAke3Jhbmt9YDtcbiAgfVxuXG4gIHByaXZhdGUgb3Blbk1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xvc2VNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFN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
