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

  // ../tmp/pf-build-phaser-shim-oFpMbQ/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-oFpMbQ/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio/soundManager.ts
  var SoundManager = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "einstein_ring_hunter_muted",
        defaultSfxMinGapMs: 70
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/cosmic_bgm.mp3",
        lock: "assets/audio/sfx_lock.wav",
        einstein_ring: "assets/audio/sfx_einstein_ring.wav",
        confirm: "assets/audio/sfx_confirm.wav",
        hint: "assets/audio/sfx_hint.wav",
        tick: "assets/audio/sfx_tick.wav",
        blip: "assets/audio/sfx_blip.wav",
        unlock: "assets/audio/sfx_unlock.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playSfx(key, volume = 1) {
      this.audio.unlock();
      this.audio.playSfx(key, { volume, jitter: 0.03 });
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/data/curriculum.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    score: 0,
    discoveries: 0,
    tutorialCompleted: false,
    unlockedNeighborhoods: ["galactic_bulge"],
    unlockedTools: [],
    seenConcepts: [],
    currentNeighborhood: "galactic_bulge"
  };
  var NEIGHBORHOODS = {
    galactic_bulge: {
      id: "galactic_bulge",
      name: "Galactic Bulge",
      shortName: "1. Bulge",
      bgKey: "bg_galactic_bulge",
      unlockDiscoveries: 0,
      description: "A bright, crowded region near the Milky Way center\u2014the best place to catch your first Earth-size and Jupiter-size rogue planets.",
      allowedClasses: ["earth_rogue", "jupiter_rogue"],
      starCount: 78,
      driftSpeedMult: 1
    },
    dense_core: {
      id: "dense_core",
      name: "Dense Core",
      shortName: "2. Core",
      bgKey: "bg_dense_core",
      unlockDiscoveries: 2,
      description: "Packed with heavy brown dwarfs and twin-peaked planetary systems that create sharp secondary blips on your oscilloscope!",
      allowedClasses: ["earth_rogue", "jupiter_rogue", "brown_dwarf", "binary_blip"],
      starCount: 96,
      driftSpeedMult: 1.12
    },
    outer_halo: {
      id: "outer_halo",
      name: "Outer Halo",
      shortName: "3. Halo",
      bgKey: "bg_outer_halo",
      unlockDiscoveries: 5,
      description: "Ancient, fast-drifting free-floating worlds gliding across the quiet rim of our galaxy. High precision yields top discovery rewards!",
      allowedClasses: ["earth_rogue", "jupiter_rogue", "brown_dwarf", "binary_blip"],
      starCount: 84,
      driftSpeedMult: 1.25
    }
  };
  var NEIGHBORHOOD_ORDER = [
    "galactic_bulge",
    "dense_core",
    "outer_halo"
  ];
  var LENS_CLASSES = {
    earth_rogue: {
      id: "earth_rogue",
      name: "Earth-Size Rogue Planet",
      shortLabel: "Earth-Size Rogue",
      spriteKey: "rogue_planet_earth",
      durationRangeDays: [0.8, 2.6],
      durationHint: "Short spike (< 3 days), single peak",
      hasBlip: false,
      massLabel: "Rocky World (~0.5\u20134 M\u2295)",
      plainDescription: "A small, dark rocky planet drifting alone in space. Because it has low mass, its gravity bends starlight only briefly\u2014creating a crisp, narrow spike under 3 days wide.",
      points: 150
    },
    jupiter_rogue: {
      id: "jupiter_rogue",
      name: "Jupiter-Size Gas Giant",
      shortLabel: "Jupiter-Size Giant",
      spriteKey: "rogue_planet_jupiter",
      durationRangeDays: [4.2, 10.8],
      durationHint: "Medium curve (3\u201312 days), single peak",
      hasBlip: false,
      massLabel: "Gas Giant (~1\u201310 MJ)",
      plainDescription: "A massive, pitch-black gas giant wandering between stars. Its stronger gravity creates a wider symmetric brightness hill lasting between 3 and 12 days.",
      points: 200
    },
    brown_dwarf: {
      id: "brown_dwarf",
      name: 'Brown Dwarf ("Failed Star")',
      shortLabel: "Brown Dwarf",
      spriteKey: "rogue_brown_dwarf",
      durationRangeDays: [14.5, 28],
      durationHint: "Wide curve (> 12 days), single peak",
      hasBlip: false,
      massLabel: "Substellar Giant (~15\u201365 MJ)",
      plainDescription: "Heavier than Jupiter but not quite heavy enough to shine like a star. Its huge gravitational pull bends background starlight for more than 12 days!",
      points: 260
    },
    binary_blip: {
      id: "binary_blip",
      name: "Rogue Planet + Companion",
      shortLabel: "Twin-Peak Blip",
      spriteKey: "rogue_planet_jupiter",
      durationRangeDays: [5.5, 13.5],
      durationHint: "Twin-peaked curve with sharp blip!",
      hasBlip: true,
      massLabel: "Binary / Exomoon System",
      plainDescription: "A wandering giant carrying an orbiting exomoon or companion planet! The smaller companion adds a sudden, sharp secondary spike\u2014called a planetary blip\u2014on the side of the main curve.",
      points: 320
    }
  };
  var TOOLS = [
    {
      id: "baseline_calibrator",
      name: "Baseline Calibrator",
      shortName: "Calibrator",
      unlockDiscoveries: 2,
      wizardTitle: "Tool Unlocked: Baseline Calibrator!",
      wizardBody: "Real astronomers compare event widths against calibrated time bands. Your Optics Wave Oscilloscope now displays color-coded duration zones (< 3d Earth, 3\u201312d Giant, > 12d Brown Dwarf) and you have unlocked the Dense Core neighborhood!"
    },
    {
      id: "blip_zoom",
      name: "Planetary-Blip Zoom",
      shortName: "Blip Zoom",
      unlockDiscoveries: 5,
      wizardTitle: "Tool Unlocked: Planetary-Blip Zoom!",
      wizardBody: "Tiny orbiting worlds produce brief, razor-sharp blips on a microlensing curve. Your oscilloscope now automatically highlights twin-peaked planetary anomalies\u2014and you have unlocked the Outer Halo neighborhood!"
    },
    {
      id: "mass_estimator",
      name: "Mass Estimator",
      shortName: "Mass Estimator",
      unlockDiscoveries: 8,
      wizardTitle: "Master Rank: Mass Estimator Unlocked!",
      wizardBody: "Congratulations, Master Lensing Astronomer! Your oscilloscope now computes real-world mass estimates in Earth masses (M\u2295) and Jupiter masses (MJ) directly from Einstein crossing time. Keep hunting across all three galactic neighborhoods!"
    }
  ];
  var GLOSSARY = [
    {
      term: "Gravitational Microlensing",
      definition: "When an invisible object (like a rogue planet) passes right in front of a distant star, its gravity bends and focuses the star\u2019s light like a magnifying glass\u2014making the star briefly flash brighter."
    },
    {
      term: "Einstein Ring",
      definition: "When a foreground lens lines up almost perfectly with a background star, gravity warps the starlight into a glowing golden circle called an Einstein Ring."
    },
    {
      term: "Rogue Planet",
      definition: "A free-floating planet that does not orbit any star. Because it gives off no starlight, gravitational microlensing is one of the best ways astronomers can discover and weigh it!"
    },
    {
      term: "Light Curve (Paczy\u0144ski Curve)",
      definition: "A graph showing how a star\u2019s brightness rises and falls over time. Heavier objects bend light over a larger area, making the brightness curve wider (longer duration)."
    },
    {
      term: "Planetary Blip (Twin Peak)",
      definition: "A sudden, sharp extra spike on the side of a smooth light curve\u2014caused by a second smaller body (like an exomoon or companion planet) bending the light beam!"
    }
  ];
  function buildFriendlyHint(guessed, actual, durationDays, hasBlip) {
    const dur = durationDays.toFixed(1);
    if (hasBlip && guessed !== "binary_blip") {
      return `Look closely at the oscilloscope wave! Notice the extra sharp mini-spike on the shoulder of the main peak? That twin-peaked "planetary blip" reveals a companion world. Try again!`;
    }
    if (!hasBlip && guessed === "binary_blip") {
      return `Good eye checking for blips\u2014but this curve is completely smooth and symmetric with only a single peak! Check its duration (${dur} days) instead to weigh this single world.`;
    }
    if (actual === "earth_rogue") {
      return `Check the event duration: ${dur} days is very short (< 3 days). Lighter rocky planets bend light only briefly\u2014try a lighter world!`;
    }
    if (actual === "jupiter_rogue") {
      if (guessed === "earth_rogue") {
        return `Notice the width of the curve: ${dur} days is wider than an Earth-size spike (< 3 days). Heavier gas giants hold the flash for 3\u201312 days!`;
      }
      return `Close! ${dur} days falls right in the middle range (3\u201312 days)\u2014not quite wide enough (> 12 days) for a massive brown dwarf. Try again!`;
    }
    return `Look at how wide that curve is: ${dur} days (> 12 days)! Only a super-heavy Brown Dwarf bends background starlight for that long. Give it another shot!`;
  }

  // src/scenes/ObservatoryScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/physics/microlensing.ts
  function paczynskiMagnification(u) {
    const safeU = Math.max(0.08, Math.abs(u));
    const u2 = safeU * safeU;
    return (u2 + 2) / (safeU * Math.sqrt(u2 + 4));
  }
  function evaluateCurveAt(event, t, alignmentQuality) {
    const effectiveU0 = event.baseU0 + (1 - Math.max(0, Math.min(1, alignmentQuality))) * 0.65;
    const u = Math.sqrt(effectiveU0 * effectiveU0 + t * t * 3.6);
    let amp = paczynskiMagnification(u);
    let isBlip = false;
    if (event.hasBlip) {
      const dt = t - event.blipPhase;
      const gaussian = Math.exp(-(dt * dt) / (2 * event.blipWidth * event.blipWidth));
      const blipAmp = event.blipStrength * gaussian * (0.45 + 0.55 * alignmentQuality);
      if (blipAmp > 0.35) {
        isBlip = true;
      }
      amp += blipAmp;
    }
    return { amp, isBlip };
  }
  function sampleLightCurve(event, alignmentQuality, count = 120) {
    const samples = [];
    const tMin = -1.2;
    const tMax = 1.2;
    for (let i = 0; i < count; i++) {
      const t = tMin + i / (count - 1) * (tMax - tMin);
      const { amp, isBlip } = evaluateCurveAt(event, t, alignmentQuality);
      samples.push({ t, amp, isBlip });
    }
    return samples;
  }
  function estimateRealWorldMass(lensClass, durationDays) {
    if (lensClass === "earth_rogue") {
      const earthMasses = Math.max(0.4, Math.min(4.8, durationDays / 1.5 * (durationDays / 1.5) * 1.4));
      return `~${earthMasses.toFixed(1)} Earth masses (M\u2295)`;
    }
    if (lensClass === "jupiter_rogue") {
      const jupMasses2 = Math.max(0.6, Math.min(11.5, durationDays / 6 * (durationDays / 6) * 2.2));
      return `~${jupMasses2.toFixed(1)} Jupiter masses (MJ)`;
    }
    if (lensClass === "brown_dwarf") {
      const jupMasses2 = Math.max(15, Math.min(68, durationDays * 2.1));
      return `~${Math.round(jupMasses2)} Jupiter masses (Brown Dwarf)`;
    }
    const jupMasses = Math.max(1.2, Math.min(9.5, durationDays * 0.55));
    return `~${jupMasses.toFixed(1)} MJ + ~0.8 M\u2295 companion`;
  }
  var nextEventId = 1;
  function createLensingEvent(starIndex, lensClass, driftSpeedMult, forcedDuration) {
    const def = LENS_CLASSES[lensClass];
    const [minD, maxD] = def.durationRangeDays;
    const durationDays = forcedDuration ?? +(minD + Math.random() * (maxD - minD)).toFixed(1);
    const hasBlip = def.hasBlip;
    const blipSide = Math.random() < 0.5 ? -1 : 1;
    const blipPhase = hasBlip ? blipSide * (0.24 + Math.random() * 0.16) : 0;
    return {
      id: nextEventId++,
      starIndex,
      lensClass,
      durationDays,
      baseU0: 0.16 + Math.random() * 0.08,
      hasBlip,
      blipPhase,
      blipStrength: hasBlip ? 2.1 + Math.random() * 0.8 : 0,
      blipWidth: 0.055,
      progress: -1.05,
      speed: (0.22 + Math.random() * 0.05) * driftSpeedMult,
      locked: false,
      captured: false,
      revealed: false,
      bestAlignmentQuality: 0,
      peakMagnification: 1,
      worldMassText: estimateRealWorldMass(lensClass, durationDays)
    };
  }

  // src/scenes/ObservatoryScene.ts
  var ObservatoryScene = class extends import_phaser.default.Scene {
    deps;
    bgImage;
    stars = [];
    reticle;
    beaconRing;
    einsteinRing;
    revealedPlanet;
    revealedMoon;
    pulseRing;
    lensIndicator;
    phase = "title";
    activeEvent = null;
    tutorialStep = 0;
    reticleX = 640;
    reticleY = 300;
    alignOffset = 0;
    // -1..1
    targetAlignOffset = 0;
    // gentle drift target during tracking
    alignmentQuality = 0.5;
    einsteinChimePlayed = false;
    blipSoundPlayed = false;
    idleTime = 0;
    isPaused = false;
    cursors;
    keysWASD;
    resizeHandler;
    constructor() {
      super({ key: "ObservatoryScene" });
    }
    setDependencies(deps) {
      this.deps = deps;
    }
    preload() {
      this.load.image("bg_galactic_bulge", "assets/backgrounds/galactic_bulge.png");
      this.load.image("bg_dense_core", "assets/backgrounds/dense_core.png");
      this.load.image("bg_outer_halo", "assets/backgrounds/outer_halo.png");
      this.load.image("reticle_ring", "assets/sprites/reticle_ring.png");
      this.load.image("einstein_ring_glow", "assets/sprites/einstein_ring_glow.png");
      this.load.image("rogue_planet_earth", "assets/sprites/rogue_planet_earth.png");
      this.load.image("rogue_planet_jupiter", "assets/sprites/rogue_planet_jupiter.png");
      this.load.image("rogue_brown_dwarf", "assets/sprites/rogue_brown_dwarf.png");
    }
    create() {
      this.ensureStarTexture();
      const w = this.scale.width;
      const h = this.scale.height;
      const currentNeighborhood = this.deps.save.currentNeighborhood;
      const nDef = NEIGHBORHOODS[currentNeighborhood];
      this.bgImage = this.add.image(w / 2, h / 2, nDef.bgKey).setDepth(0);
      this.stars = [];
      this.spawnStarfield(nDef.starCount);
      this.beaconRing = this.add.circle(w / 2, h / 2, 26, 16238940, 0).setStrokeStyle(2.2, 16238940, 0.85).setDepth(5).setVisible(false);
      this.lensIndicator = this.add.circle(w / 2, h / 2, 8, 593439, 0.72).setStrokeStyle(1.4, 6809849, 0.55).setDepth(6).setVisible(false);
      this.einsteinRing = this.add.image(w / 2, h / 2, "einstein_ring_glow").setDepth(7).setBlendMode(import_phaser.default.BlendModes.ADD).setAlpha(0).setScale(0.25);
      this.revealedPlanet = this.add.image(w / 2, h / 2, "rogue_planet_earth").setDepth(8).setAlpha(0).setScale(0.22);
      this.revealedMoon = this.add.circle(w / 2, h / 2, 5, 6809849, 0.95).setStrokeStyle(1.5, 16777215, 0.9).setDepth(9).setVisible(false);
      this.pulseRing = this.add.circle(w / 2, h / 2, 18, 16770713, 0).setStrokeStyle(2.5, 16770713, 0.9).setBlendMode(import_phaser.default.BlendModes.ADD).setDepth(12).setVisible(false);
      this.reticleX = w / 2;
      this.reticleY = h * 0.42;
      this.reticle = this.add.image(this.reticleX, this.reticleY, "reticle_ring").setDepth(10).setScale(0.34).setAlpha(0.92);
      this.layoutViewport(w, h);
      this.input.on("pointerdown", (pointer) => {
        if (this.phase === "title" || this.isPaused) return;
        this.deps.sound.unlockAndStartBgm();
        if (this.phase === "scanning") {
          this.reticleX = pointer.x;
          this.reticleY = pointer.y;
          this.tryLockNear(pointer.x, pointer.y);
        } else if (this.phase === "tracking") {
          this.updateAlignFromPointer(pointer.x);
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (this.phase === "title" || this.isPaused) return;
        if (this.phase === "scanning") {
          if (pointer.isDown || !pointer.wasTouch) {
            this.reticleX = pointer.x;
            this.reticleY = pointer.y;
          }
        } else if (this.phase === "tracking" && pointer.isDown) {
          this.updateAlignFromPointer(pointer.x);
        }
      });
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keysWASD = {
          W: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          A: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          S: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          D: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          SPACE: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE),
          ENTER: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ENTER)
        };
      }
      this.resizeHandler = (gameSize) => {
        this.layoutViewport(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.deps.hud.setMuteLabel(this.deps.sound.isMuted());
      this.syncHudStats();
      this.deps.hud.showTitle();
    }
    ensureStarTexture() {
      if (this.textures.exists("star_dot")) return;
      const size = 64;
      const canvasTex = this.textures.createCanvas("star_dot", size, size);
      if (!canvasTex) return;
      const ctx = canvasTex.getContext();
      const cx = size / 2;
      const grad = ctx.createRadialGradient(cx, cx, 1, cx, cx, cx);
      grad.addColorStop(0, "rgba(255, 255, 255, 1)");
      grad.addColorStop(0.22, "rgba(255, 244, 214, 0.92)");
      grad.addColorStop(0.55, "rgba(247, 201, 92, 0.25)");
      grad.addColorStop(1, "rgba(247, 201, 92, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
      canvasTex.refresh();
    }
    spawnStarfield(count) {
      for (const s of this.stars) {
        s.sprite.destroy();
      }
      this.stars = [];
      const tints = [16774876, 16770211, 14412542, 16708551, 12248829];
      for (let i = 0; i < count; i++) {
        const nx = 0.08 + Math.random() * 0.84;
        const ny = 0.16 + Math.random() * 0.5;
        const baseScale = 0.12 + Math.random() * 0.22;
        const tint = tints[i % tints.length];
        const sprite = this.add.image(nx * this.scale.width, ny * this.scale.height, "star_dot").setDepth(2).setScale(baseScale).setTint(tint).setBlendMode(import_phaser.default.BlendModes.ADD);
        this.stars.push({
          sprite,
          nx,
          ny,
          baseScale,
          baseAlpha: 0.58 + Math.random() * 0.38,
          twinkleSpeed: 1.2 + Math.random() * 2.4,
          twinklePhase: Math.random() * Math.PI * 2,
          tint
        });
      }
    }
    layoutViewport(width, height) {
      if (!this.bgImage) return;
      this.bgImage.setPosition(width / 2, height / 2);
      const scaleX = width / this.bgImage.width;
      const scaleY = height / this.bgImage.height;
      this.bgImage.setScale(Math.max(scaleX, scaleY) * 1.03);
      for (const s of this.stars) {
        s.sprite.setPosition(s.nx * width, s.ny * height);
      }
      const minDim = Math.min(width, height);
      const reticleScale = import_phaser.default.Math.Clamp(minDim / 1800, 0.24, 0.4);
      this.reticle.setScale(reticleScale);
      this.reticleX = import_phaser.default.Math.Clamp(this.reticleX, 40, width - 40);
      this.reticleY = import_phaser.default.Math.Clamp(this.reticleY, 70, height - 150);
    }
    startGame() {
      this.deps.sound.unlockAndStartBgm();
      this.deps.sound.playSfx("tick", 0.8);
      this.deps.hud.showGameplay();
      this.tutorialStep = this.deps.save.tutorialCompleted ? 0 : 1;
      this.phase = "scanning";
      this.spawnNextEvent(this.tutorialStep === 1);
      this.syncAllUI();
    }
    selectNeighborhood(id) {
      if (!this.deps.save.unlockedNeighborhoods.includes(id)) return;
      this.deps.sound.playSfx("tick", 0.8);
      this.deps.save.currentNeighborhood = id;
      this.deps.onSaveChanged();
      const def = NEIGHBORHOODS[id];
      this.bgImage.setTexture(def.bgKey);
      this.layoutViewport(this.scale.width, this.scale.height);
      this.spawnStarfield(def.starCount);
      this.phase = "scanning";
      this.spawnNextEvent(false);
      this.syncHudStats();
      this.syncAllUI();
    }
    replayTutorial() {
      this.deps.sound.playSfx("tick", 0.8);
      this.tutorialStep = 1;
      this.phase = "scanning";
      this.spawnNextEvent(true);
      this.syncAllUI();
    }
    skipTutorial() {
      this.deps.sound.playSfx("tick", 0.7);
      this.tutorialStep = 0;
      this.deps.save.tutorialCompleted = true;
      this.deps.onSaveChanged();
      this.deps.hud.updateTutorialCoach(0, this.phase);
    }
    setAlignFromSlider(normVal) {
      this.alignOffset = import_phaser.default.Math.Clamp(normVal, -1, 1);
    }
    updateAlignFromPointer(pointerX) {
      if (!this.activeEvent) return;
      const star = this.stars[this.activeEvent.starIndex];
      if (!star) return;
      const dx = (pointerX - star.sprite.x) / 110;
      this.alignOffset = import_phaser.default.Math.Clamp(dx, -1, 1);
      this.deps.hud.setAlignSliderValue(this.alignOffset);
    }
    spawnNextEvent(isTutorialEvent) {
      const nDef = NEIGHBORHOODS[this.deps.save.currentNeighborhood];
      const candidates = this.stars.map((s, idx) => ({ s, idx })).filter(({ s }) => s.nx > 0.22 && s.nx < 0.78 && s.ny > 0.22 && s.ny < 0.56);
      const chosen = candidates.length > 0 ? candidates[Math.floor(Math.random() * candidates.length)].idx : 0;
      let lensClass;
      let forcedDuration;
      if (isTutorialEvent) {
        lensClass = "earth_rogue";
        forcedDuration = 1.6;
      } else {
        const pool = nDef.allowedClasses;
        lensClass = pool[Math.floor(Math.random() * pool.length)];
      }
      this.activeEvent = createLensingEvent(
        chosen,
        lensClass,
        nDef.driftSpeedMult,
        forcedDuration
      );
      this.alignOffset = (Math.random() < 0.5 ? -1 : 1) * 0.42;
      this.targetAlignOffset = 0;
      this.alignmentQuality = 0.45;
      this.einsteinChimePlayed = false;
      this.blipSoundPlayed = false;
      this.revealedPlanet.setAlpha(0);
      this.revealedMoon.setVisible(false);
      this.einsteinRing.setAlpha(0);
      this.lensIndicator.setVisible(false);
      this.deps.hud.clearHint();
      this.deps.hud.setAlignSliderValue(this.alignOffset);
    }
    lockActiveEvent() {
      if (!this.activeEvent || this.phase !== "scanning") return false;
      const star = this.stars[this.activeEvent.starIndex];
      if (!star) return false;
      this.activeEvent.locked = true;
      this.activeEvent.progress = -0.95;
      this.phase = "tracking";
      this.reticleX = star.sprite.x;
      this.reticleY = star.sprite.y;
      this.deps.sound.playSfx("lock", 0.9);
      if (this.tutorialStep === 1) {
        this.tutorialStep = 2;
      }
      this.syncAllUI();
      return true;
    }
    tryLockNear(x, y) {
      if (!this.activeEvent || this.phase !== "scanning") return;
      const star = this.stars[this.activeEvent.starIndex];
      if (!star) return;
      const dist = import_phaser.default.Math.Distance.Between(x, y, star.sprite.x, star.sprite.y);
      if (dist <= 78) {
        this.lockActiveEvent();
      } else {
        this.deps.sound.playSfx("tick", 0.45);
      }
    }
    captureCurrentEvent() {
      if (!this.activeEvent || this.phase !== "tracking") return false;
      this.activeEvent.captured = true;
      this.activeEvent.bestAlignmentQuality = Math.max(
        this.activeEvent.bestAlignmentQuality,
        this.alignmentQuality,
        0.82
      );
      const { amp } = evaluateCurveAt(this.activeEvent, 0, this.activeEvent.bestAlignmentQuality);
      this.activeEvent.peakMagnification = Math.max(this.activeEvent.peakMagnification, amp);
      this.phase = "analyzing";
      const star = this.stars[this.activeEvent.starIndex];
      if (star) {
        this.triggerEinsteinPulse(star.sprite.x, star.sprite.y);
      }
      this.deps.sound.playSfx("einstein_ring", 0.95);
      if (this.tutorialStep === 2) {
        this.tutorialStep = 3;
      }
      if (this.activeEvent.hasBlip && !this.deps.save.seenConcepts.includes("planetary_blip")) {
        this.deps.save.seenConcepts.push("planetary_blip");
        this.deps.onSaveChanged();
        this.deps.hud.queueWizard(
          "New Discovery Pattern",
          "Twin-Peaked Planetary Blip!",
          'Look at the oscilloscope wave\u2014there is a sharp extra mini-spike on the side of the main brightness hill! That twin-peaked "planetary blip" happens when a wandering planet has an orbiting moon or companion world bending the starlight too.'
        );
      }
      this.syncAllUI();
      return true;
    }
    submitGuess(guessed) {
      if (!this.activeEvent || this.phase !== "analyzing") return false;
      const ev = this.activeEvent;
      if (guessed !== ev.lensClass) {
        this.deps.sound.playSfx("hint", 0.85);
        const hint = buildFriendlyHint(guessed, ev.lensClass, ev.durationDays, ev.hasBlip);
        this.deps.hud.showHint(hint);
        return false;
      }
      ev.revealed = true;
      this.phase = "celebrating";
      this.deps.hud.clearHint();
      const def = LENS_CLASSES[ev.lensClass];
      const precisionBonus = Math.round(ev.bestAlignmentQuality * 50);
      const pointsEarned = def.points + precisionBonus;
      this.deps.save.score += pointsEarned;
      this.deps.save.discoveries += 1;
      if (this.tutorialStep > 0) {
        this.tutorialStep = 0;
        this.deps.save.tutorialCompleted = true;
      }
      const star = this.stars[ev.starIndex];
      if (star) {
        this.revealedPlanet.setTexture(def.spriteKey).setPosition(star.sprite.x, star.sprite.y).setScale(0.08).setAlpha(0);
        this.tweens.add({
          targets: this.revealedPlanet,
          alpha: 1,
          scale: 0.27,
          duration: 460,
          ease: "Back.easeOut"
        });
        if (ev.hasBlip) {
          this.revealedMoon.setPosition(star.sprite.x + 36, star.sprite.y - 18).setVisible(true);
        }
        this.triggerEinsteinPulse(star.sprite.x, star.sprite.y);
      }
      this.deps.sound.playSfx("confirm", 0.95);
      this.checkMilestonesAndUnlocks();
      this.deps.onSaveChanged();
      this.deps.hud.showDiscoverySuccess(ev, pointsEarned);
      this.syncHudStats();
      this.syncAllUI();
      return true;
    }
    checkMilestonesAndUnlocks() {
      const disc = this.deps.save.discoveries;
      for (const tool of TOOLS) {
        if (disc >= tool.unlockDiscoveries && !this.deps.save.unlockedTools.includes(tool.id)) {
          this.deps.save.unlockedTools.push(tool.id);
          this.deps.sound.playSfx("unlock", 0.95);
          this.deps.hud.queueWizard("Curriculum Milestone", tool.wizardTitle, tool.wizardBody);
        }
      }
      if (disc >= 2 && !this.deps.save.unlockedNeighborhoods.includes("dense_core")) {
        this.deps.save.unlockedNeighborhoods.push("dense_core");
      }
      if (disc >= 5 && !this.deps.save.unlockedNeighborhoods.includes("outer_halo")) {
        this.deps.save.unlockedNeighborhoods.push("outer_halo");
      }
    }
    nextScan() {
      this.deps.sound.playSfx("tick", 0.8);
      this.phase = "scanning";
      this.spawnNextEvent(false);
      this.syncAllUI();
    }
    triggerEinsteinPulse(x, y) {
      this.pulseRing.setPosition(x, y).setScale(0.6).setAlpha(0.95).setVisible(true);
      this.tweens.killTweensOf(this.pulseRing);
      this.tweens.add({
        targets: this.pulseRing,
        scale: 9.5,
        alpha: 0,
        duration: 850,
        ease: "Cubic.easeOut",
        onComplete: () => this.pulseRing.setVisible(false)
      });
    }
    syncHudStats() {
      this.deps.hud.updateStats(
        this.deps.save.score,
        this.deps.save.discoveries,
        this.deps.save.currentNeighborhood,
        this.deps.save.unlockedNeighborhoods,
        this.deps.save.unlockedTools
      );
    }
    syncAllUI() {
      this.deps.hud.updateTutorialCoach(this.tutorialStep, this.phase);
      this.deps.hud.syncPhaseUI(
        this.phase,
        this.activeEvent,
        this.alignmentQuality,
        this.deps.save.currentNeighborhood,
        this.deps.save.unlockedTools
      );
    }
    stepSimulation(dt) {
      if (this.isPaused) return;
      this.idleTime += dt;
      for (let i = 0; i < this.stars.length; i++) {
        const s = this.stars[i];
        const twinkle = 0.82 + 0.18 * Math.sin(this.idleTime * s.twinkleSpeed + s.twinklePhase);
        s.sprite.setAlpha(s.baseAlpha * twinkle);
        s.sprite.setScale(s.baseScale);
      }
      this.handleKeyboard(dt);
      if (this.phase === "title") {
        this.reticle.setVisible(false);
        this.beaconRing.setVisible(false);
        const cx = this.scale.width * 0.5;
        const cy = this.scale.height * 0.44;
        this.einsteinRing.setPosition(cx, cy).setAlpha(0.32 + 0.12 * Math.sin(this.idleTime * 1.6)).setScale(0.68 + 0.04 * Math.sin(this.idleTime * 1.1)).setRotation(this.idleTime * 0.14);
        return;
      }
      this.reticle.setVisible(true);
      const ev = this.activeEvent;
      if (!ev) {
        this.deps.hud.renderOscilloscope(null, 0, this.deps.save.unlockedTools, this.idleTime);
        return;
      }
      const star = this.stars[ev.starIndex];
      if (!star) return;
      if (this.phase === "scanning") {
        this.reticle.x = import_phaser.default.Math.Linear(this.reticle.x, this.reticleX, Math.min(1, dt * 14));
        this.reticle.y = import_phaser.default.Math.Linear(this.reticle.y, this.reticleY, Math.min(1, dt * 14));
        this.reticle.rotation += dt * 0.25;
        const pulse = 0.5 + 0.5 * Math.sin(this.idleTime * 4.2);
        star.sprite.setScale(star.baseScale * (1.5 + pulse * 0.85));
        star.sprite.setAlpha(1);
        this.beaconRing.setVisible(true).setPosition(star.sprite.x, star.sprite.y).setScale(0.8 + pulse * 0.55).setAlpha(0.4 + (1 - pulse) * 0.55);
        this.einsteinRing.setAlpha(0.14 + pulse * 0.14).setPosition(star.sprite.x, star.sprite.y).setScale(0.24);
        this.lensIndicator.setVisible(false);
      } else if (this.phase === "tracking") {
        this.beaconRing.setVisible(false);
        ev.progress += ev.speed * dt;
        this.targetAlignOffset = Math.sin(this.idleTime * 0.9) * 0.12;
        const err = Math.abs(this.alignOffset - this.targetAlignOffset);
        this.alignmentQuality = import_phaser.default.Math.Clamp(1 - err * 1.35, 0.1, 1);
        ev.bestAlignmentQuality = Math.max(ev.bestAlignmentQuality, this.alignmentQuality);
        const { amp, isBlip } = evaluateCurveAt(ev, ev.progress, this.alignmentQuality);
        ev.peakMagnification = Math.max(ev.peakMagnification, amp);
        if (isBlip && !this.blipSoundPlayed) {
          this.blipSoundPlayed = true;
          this.deps.sound.playSfx("blip", 0.8);
        }
        this.reticle.setPosition(
          star.sprite.x + (this.alignOffset - this.targetAlignOffset) * 34,
          star.sprite.y
        );
        this.reticle.rotation += dt * (0.4 + this.alignmentQuality * 0.9);
        this.lensIndicator.setVisible(true).setPosition(star.sprite.x + ev.progress * 44, star.sprite.y + (this.alignOffset - this.targetAlignOffset) * 14);
        const ringIntensity = import_phaser.default.Math.Clamp((amp - 1.15) / 4.2, 0, 1);
        star.sprite.setScale(star.baseScale * (1.3 + ringIntensity * 2.2));
        star.sprite.setAlpha(1);
        this.einsteinRing.setPosition(star.sprite.x, star.sprite.y).setAlpha(0.18 + ringIntensity * 0.82).setScale(0.24 + ringIntensity * 0.36).setRotation(this.idleTime * 0.55);
        if (ringIntensity > 0.72 && !this.einsteinChimePlayed) {
          this.einsteinChimePlayed = true;
          this.deps.sound.playSfx("einstein_ring", 0.72);
        }
        this.syncAllUI();
        if (ev.progress >= 0.88) {
          this.captureCurrentEvent();
        }
      } else if (this.phase === "analyzing" || this.phase === "celebrating") {
        this.beaconRing.setVisible(false);
        this.lensIndicator.setVisible(false);
        this.reticle.setPosition(star.sprite.x, star.sprite.y);
        this.reticle.rotation += dt * 0.3;
        const glowPulse = 0.86 + 0.14 * Math.sin(this.idleTime * 3);
        this.einsteinRing.setPosition(star.sprite.x, star.sprite.y).setAlpha(glowPulse).setScale(0.56 + 0.03 * Math.sin(this.idleTime * 2.2)).setRotation(this.idleTime * 0.38);
        if (this.phase === "celebrating" && ev.hasBlip) {
          const orbitAngle = this.idleTime * 2.1;
          this.revealedMoon.setPosition(
            star.sprite.x + Math.cos(orbitAngle) * 42,
            star.sprite.y + Math.sin(orbitAngle) * 42
          );
        }
      }
      this.deps.hud.renderOscilloscope(
        ev,
        this.alignmentQuality,
        this.deps.save.unlockedTools,
        this.idleTime
      );
    }
    handleKeyboard(dt) {
      if (!this.cursors || !this.keysWASD) return;
      const moveLeft = this.cursors.left.isDown || this.keysWASD.A.isDown;
      const moveRight = this.cursors.right.isDown || this.keysWASD.D.isDown;
      const moveUp = this.cursors.up.isDown || this.keysWASD.W.isDown;
      const moveDown = this.cursors.down.isDown || this.keysWASD.S.isDown;
      if (this.phase === "scanning") {
        const speed = 340 * dt;
        if (moveLeft) this.reticleX -= speed;
        if (moveRight) this.reticleX += speed;
        if (moveUp) this.reticleY -= speed;
        if (moveDown) this.reticleY += speed;
        this.reticleX = import_phaser.default.Math.Clamp(this.reticleX, 40, this.scale.width - 40);
        this.reticleY = import_phaser.default.Math.Clamp(this.reticleY, 70, this.scale.height - 150);
        if (import_phaser.default.Input.Keyboard.JustDown(this.keysWASD.SPACE) || import_phaser.default.Input.Keyboard.JustDown(this.keysWASD.ENTER)) {
          this.tryLockNear(this.reticleX, this.reticleY);
        }
      } else if (this.phase === "tracking") {
        if (moveLeft) {
          this.alignOffset = import_phaser.default.Math.Clamp(this.alignOffset - 1.3 * dt, -1, 1);
          this.deps.hud.setAlignSliderValue(this.alignOffset);
        }
        if (moveRight) {
          this.alignOffset = import_phaser.default.Math.Clamp(this.alignOffset + 1.3 * dt, -1, 1);
          this.deps.hud.setAlignSliderValue(this.alignOffset);
        }
        if ((import_phaser.default.Input.Keyboard.JustDown(this.keysWASD.SPACE) || import_phaser.default.Input.Keyboard.JustDown(this.keysWASD.ENTER)) && this.alignmentQuality >= 0.62 && this.activeEvent && this.activeEvent.progress >= -0.35) {
          this.captureCurrentEvent();
        }
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    setPaused(paused) {
      this.isPaused = paused;
    }
    getStateSnapshot() {
      const ev = this.activeEvent;
      return {
        screen: this.phase === "title" ? "title" : "playing",
        phase: this.phase,
        score: this.deps.save.score,
        lives: 3,
        discoveries: this.deps.save.discoveries,
        neighborhood: this.deps.save.currentNeighborhood,
        tutorialStep: this.tutorialStep,
        player: {
          x: Math.round(this.reticleX),
          y: Math.round(this.reticleY)
        },
        activeEvent: ev ? {
          id: ev.id,
          lensClass: ev.lensClass,
          durationDays: ev.durationDays,
          hasBlip: ev.hasBlip,
          locked: ev.locked,
          captured: ev.captured,
          peakMagnification: +ev.peakMagnification.toFixed(2),
          alignmentQuality: +this.alignmentQuality.toFixed(2)
        } : null
      };
    }
  };

  // src/ui/oscilloscope.ts
  var OpticsOscilloscope = class {
    canvas;
    ctx;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D context for Optics Wave Oscilloscope");
      }
      this.ctx = ctx;
    }
    render(state) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = this.canvas.getBoundingClientRect();
      const cssW = Math.max(120, Math.floor(rect.width));
      const cssH = Math.max(60, Math.floor(rect.height));
      const targetW = Math.floor(cssW * dpr);
      const targetH = Math.floor(cssH * dpr);
      if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
        this.canvas.width = targetW;
        this.canvas.height = targetH;
      }
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(dpr, dpr);
      const bgGrad = ctx.createLinearGradient(0, 0, 0, cssH);
      bgGrad.addColorStop(0, "#040a1a");
      bgGrad.addColorStop(1, "#081329");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, cssW, cssH);
      const padL = 36;
      const padR = 12;
      const padT = 12;
      const padB = 20;
      const plotW = cssW - padL - padR;
      const plotH = cssH - padT - padB;
      ctx.strokeStyle = "rgba(103, 232, 249, 0.13)";
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const y = padT + plotH * i / 4;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(cssW - padR, y);
        ctx.stroke();
      }
      for (let i = 0; i <= 6; i++) {
        const x = padL + plotW * i / 6;
        ctx.beginPath();
        ctx.moveTo(x, padT);
        ctx.lineTo(x, padT + plotH);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(182, 196, 224, 0.72)";
      ctx.font = '10px "Chakra Petch", sans-serif';
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText("7\xD7", padL - 5, padT + 2);
      ctx.fillText("4\xD7", padL - 5, padT + plotH * 0.5);
      ctx.fillText("1\xD7", padL - 5, padT + plotH - 2);
      const hasCalibrator = state.unlockedTools.includes("baseline_calibrator");
      const hasBlipZoom = state.unlockedTools.includes("blip_zoom");
      if (hasCalibrator && state.event && (state.event.locked || state.event.captured)) {
        const d = state.event.durationDays;
        const bandColor = d < 3 ? "rgba(103, 232, 249, 0.14)" : d <= 12 ? "rgba(247, 201, 92, 0.14)" : "rgba(251, 146, 60, 0.14)";
        const bandLabel = d < 3 ? "CAL: <3d (Earth)" : d <= 12 ? "CAL: 3\u201312d (Giant)" : "CAL: >12d (Brown Dwarf)";
        ctx.fillStyle = bandColor;
        ctx.fillRect(padL, padT, plotW, plotH);
        ctx.fillStyle = "rgba(255, 230, 153, 0.85)";
        ctx.font = '10px "Chakra Petch", sans-serif';
        ctx.textAlign = "left";
        ctx.fillText(bandLabel, padL + 6, padT + 9);
      }
      const baseY = padT + plotH - 4;
      ctx.strokeStyle = "rgba(103, 232, 249, 0.35)";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(padL, baseY);
      ctx.lineTo(cssW - padR, baseY);
      ctx.stroke();
      ctx.setLineDash([]);
      const ev = state.event;
      if (!ev || !ev.locked && !ev.captured) {
        ctx.strokeStyle = "rgba(103, 232, 249, 0.65)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let i = 0; i <= 80; i++) {
          const nx = i / 80;
          const x = padL + nx * plotW;
          const jitter = Math.sin(nx * 24 + state.idleTime * 3.8) * 1.6 + Math.sin(nx * 53 - state.idleTime * 6.2) * 0.9;
          const y = baseY - 2 + jitter;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.fillStyle = "rgba(182, 196, 224, 0.78)";
        ctx.font = '11px "Varela Round", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText("Lock onto a pulsing star to trace its microlensing light curve", padL + plotW / 2, padT + plotH * 0.44);
        ctx.restore();
        return;
      }
      const effectiveQuality = ev.captured ? Math.max(0.75, ev.bestAlignmentQuality) : state.alignmentQuality;
      const samples = sampleLightCurve(ev, effectiveQuality, 130);
      const maxAmp = Math.max(7.2, ...samples.map((s) => s.amp * 1.12));
      const ampToY = (amp) => {
        const norm = Math.max(0, Math.min(1, (amp - 1) / (maxAmp - 1)));
        return baseY - norm * (plotH - 8);
      };
      const tToX = (t) => {
        const norm = (t + 1.2) / 2.4;
        return padL + norm * plotW;
      };
      ctx.strokeStyle = "rgba(247, 201, 92, 0.22)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      samples.forEach((s, idx) => {
        const x = tToX(s.t);
        const y = ampToY(s.amp);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      const maxVisibleT = ev.captured ? 1.2 : Math.min(1.2, ev.progress);
      ctx.save();
      ctx.shadowColor = "#f7c95c";
      ctx.shadowBlur = 9;
      ctx.strokeStyle = "#ffe699";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      let started = false;
      for (const s of samples) {
        if (s.t > maxVisibleT) break;
        const x = tToX(s.t);
        const y = ampToY(s.amp);
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
      ctx.restore();
      if (ev.hasBlip && (ev.captured || maxVisibleT >= ev.blipPhase + 0.04)) {
        const blipX = tToX(ev.blipPhase);
        const { amp: blipAmp } = evaluateCurveAt(ev, ev.blipPhase, effectiveQuality);
        const blipY = ampToY(blipAmp);
        if (hasBlipZoom) {
          ctx.save();
          ctx.strokeStyle = "#67e8f9";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(blipX, blipY, 12, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = "#67e8f9";
          ctx.font = '10px "Chakra Petch", sans-serif';
          ctx.textAlign = blipX > padL + plotW * 0.6 ? "right" : "left";
          ctx.fillText("BLIP!", blipX + (blipX > padL + plotW * 0.6 ? -15 : 15), Math.max(padT + 10, blipY - 4));
          ctx.restore();
        }
      }
      if (!ev.captured) {
        const curT = Math.max(-1.2, Math.min(1.2, ev.progress));
        const { amp } = evaluateCurveAt(ev, curT, effectiveQuality);
        const cx = tToX(curT);
        const cy = ampToY(amp);
        ctx.strokeStyle = "rgba(103, 232, 249, 0.45)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx, padT);
        ctx.lineTo(cx, baseY);
        ctx.stroke();
        ctx.fillStyle = "#67e8f9";
        ctx.beginPath();
        ctx.arc(cx, cy, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(182, 196, 224, 0.72)";
      ctx.font = '10px "Chakra Petch", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText(
        `Time Span: ${ev.durationDays.toFixed(1)} days (Einstein Crossing Time)`,
        padL + plotW / 2,
        cssH - 7
      );
      ctx.restore();
    }
  };

  // src/ui/hudController.ts
  var HudController = class {
    callbacks;
    oscilloscope;
    titleOverlay = document.getElementById("title-overlay");
    uiRoot = document.getElementById("ui-root");
    btnStart = document.getElementById("btn-start");
    btnTitleGlossary = document.getElementById("btn-title-glossary");
    hudDiscoveries = document.getElementById("hud-discoveries");
    hudScore = document.getElementById("hud-score");
    sectorBar = document.getElementById("sector-bar");
    btnTutorialReplay = document.getElementById("btn-tutorial-replay");
    btnGlossary = document.getElementById("btn-glossary");
    btnMute = document.getElementById("btn-mute");
    coachBanner = document.getElementById("coach-banner");
    coachStep = document.getElementById("coach-step");
    coachText = document.getElementById("coach-text");
    btnCoachSkip = document.getElementById("btn-coach-skip");
    metricPeak = document.getElementById("metric-peak");
    metricDuration = document.getElementById("metric-duration");
    metricMass = document.getElementById("metric-mass");
    alignControls = document.getElementById("align-controls");
    alignSlider = document.getElementById("align-slider");
    btnCapture = document.getElementById("btn-capture");
    toolsStrip = document.getElementById("tools-strip");
    actionPanel = document.getElementById("action-panel");
    analysisContent = document.getElementById("analysis-content");
    analysisSummary = document.getElementById("analysis-summary");
    choiceGrid = document.getElementById("choice-grid");
    hintBox = document.getElementById("hint-box");
    discoveryContent = document.getElementById("discovery-content");
    discoveryTitle = document.getElementById("discovery-title");
    discoveryBody = document.getElementById("discovery-body");
    btnNextScan = document.getElementById("btn-next-scan");
    wizardModal = document.getElementById("wizard-modal");
    wizardTag = document.getElementById("wizard-tag");
    wizardTitle = document.getElementById("wizard-title");
    wizardBody = document.getElementById("wizard-body");
    btnWizardOk = document.getElementById("btn-wizard-ok");
    glossaryModal = document.getElementById("glossary-modal");
    glossaryList = document.getElementById("glossary-list");
    btnGlossaryClose = document.getElementById("btn-glossary-close");
    wizardQueue = [];
    isCoarsePointer = window.matchMedia?.("(pointer: coarse)").matches ?? false;
    inGameplay = false;
    constructor(callbacks) {
      this.callbacks = callbacks;
      const scopeCanvas = document.getElementById("oscilloscope-canvas");
      this.oscilloscope = new OpticsOscilloscope(scopeCanvas);
      this.populateGlossary();
      this.bindEvents();
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => this.callbacks.onStartGame());
      this.btnTitleGlossary.addEventListener("click", () => this.openGlossary());
      this.btnGlossary.addEventListener("click", () => this.openGlossary());
      this.btnGlossaryClose.addEventListener("click", () => this.closeGlossary());
      this.glossaryModal.addEventListener("click", (e) => {
        if (e.target === this.glossaryModal) this.closeGlossary();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.callbacks.onToggleMute();
        this.setMuteLabel(muted);
      });
      this.btnTutorialReplay.addEventListener("click", () => this.callbacks.onReplayTutorial());
      this.btnCoachSkip.addEventListener("click", () => this.callbacks.onSkipTutorial());
      this.alignSlider.addEventListener("input", () => {
        const val = parseFloat(this.alignSlider.value) / 100;
        this.callbacks.onAlignSliderChange(val);
      });
      this.btnCapture.addEventListener("click", () => this.callbacks.onCaptureClick());
      this.btnNextScan.addEventListener("click", () => this.callbacks.onNextScan());
      this.btnWizardOk.addEventListener("click", () => this.dismissWizard());
      this.wizardModal.addEventListener("click", (e) => {
        if (e.target === this.wizardModal) this.dismissWizard();
      });
    }
    populateGlossary() {
      this.glossaryList.innerHTML = "";
      for (const item of GLOSSARY) {
        const el = document.createElement("div");
        el.className = "glossary-item";
        el.innerHTML = `<div class="glossary-term">${item.term}</div><div class="glossary-def">${item.definition}</div>`;
        this.glossaryList.appendChild(el);
      }
    }
    syncModalHudVisibility() {
      const modalOpen = !this.wizardModal.classList.contains("hidden") || !this.glossaryModal.classList.contains("hidden");
      if (this.inGameplay) {
        this.uiRoot.classList.toggle("hidden", modalOpen);
      }
    }
    openGlossary() {
      this.glossaryModal.classList.remove("hidden");
      this.syncModalHudVisibility();
    }
    closeGlossary() {
      this.glossaryModal.classList.add("hidden");
      this.syncModalHudVisibility();
    }
    queueWizard(tag, title, body) {
      this.wizardQueue.push({ tag, title, body });
      if (this.wizardModal.classList.contains("hidden")) {
        this.showNextWizard();
      }
    }
    showNextWizard() {
      const next = this.wizardQueue.shift();
      if (!next) {
        this.wizardModal.classList.add("hidden");
        this.syncModalHudVisibility();
        return;
      }
      this.wizardTag.textContent = next.tag;
      this.wizardTitle.textContent = next.title;
      this.wizardBody.textContent = next.body;
      this.wizardModal.classList.remove("hidden");
      this.syncModalHudVisibility();
    }
    dismissWizard() {
      this.showNextWizard();
    }
    setMuteLabel(muted) {
      this.btnMute.textContent = muted ? "Sound: Off" : "Sound: On";
      this.btnMute.classList.toggle("active", !muted);
    }
    showTitle() {
      this.inGameplay = false;
      this.titleOverlay.classList.remove("hidden");
      this.uiRoot.classList.add("hidden");
    }
    showGameplay() {
      this.inGameplay = true;
      this.titleOverlay.classList.add("hidden");
      this.syncModalHudVisibility();
    }
    updateStats(score, discoveries, currentNeighborhood, unlockedNeighborhoods, unlockedTools) {
      this.hudScore.textContent = score.toLocaleString();
      this.hudDiscoveries.textContent = `${discoveries} / 8`;
      this.sectorBar.innerHTML = "";
      for (const id of NEIGHBORHOOD_ORDER) {
        const def = NEIGHBORHOODS[id];
        const unlocked = unlockedNeighborhoods.includes(id);
        const btn = document.createElement("button");
        btn.className = `sector-btn${id === currentNeighborhood ? " active" : ""}${unlocked ? "" : " locked"}`;
        btn.textContent = unlocked ? def.shortName : `${def.shortName} (${def.unlockDiscoveries})`;
        btn.disabled = !unlocked;
        btn.title = unlocked ? def.description : `Discover ${def.unlockDiscoveries} worlds to unlock ${def.name}`;
        if (unlocked) {
          btn.addEventListener("click", () => this.callbacks.onSelectNeighborhood(id));
        }
        this.sectorBar.appendChild(btn);
      }
      this.toolsStrip.innerHTML = "";
      for (const tool of TOOLS) {
        const unlocked = unlockedTools.includes(tool.id);
        const chip = document.createElement("span");
        chip.className = `tool-chip${unlocked ? "" : " locked"}`;
        chip.textContent = unlocked ? `\u2713 ${tool.shortName}` : `\u{1F512} ${tool.shortName}`;
        chip.title = unlocked ? tool.name : `Unlocks at ${tool.unlockDiscoveries} discoveries`;
        this.toolsStrip.appendChild(chip);
      }
      this.metricMass.classList.toggle("hidden", !unlockedTools.includes("mass_estimator"));
    }
    updateTutorialCoach(tutorialStep, phase) {
      if (tutorialStep <= 0) {
        this.coachBanner.classList.add("hidden");
        return;
      }
      this.coachBanner.classList.remove("hidden");
      const pointerVerb = this.isCoarsePointer ? "Tap" : "Click";
      if (tutorialStep === 1 || phase === "scanning") {
        this.coachStep.textContent = "Guided Tutorial \u2022 Step 1 of 3";
        this.coachText.textContent = `${pointerVerb} the pulsing golden star in the starfield (or steer with Arrow keys + Space) to lock your telescope onto an invisible rogue planet!`;
      } else if (tutorialStep === 2 || phase === "tracking") {
        this.coachStep.textContent = "Guided Tutorial \u2022 Step 2 of 3";
        this.coachText.textContent = 'Keep the Alignment slider near the golden center as the wave rises! When the Einstein Ring glows bright, tap "Capture Ring" (or hold steady).';
      } else {
        this.coachStep.textContent = "Guided Tutorial \u2022 Step 3 of 3";
        this.coachText.textContent = "Flash captured! Read the Duration (days) and shape on the oscilloscope, then pick the matching invisible world on the right.";
      }
    }
    setAlignSliderValue(normVal) {
      this.alignSlider.value = String(Math.round(normVal * 100));
    }
    syncPhaseUI(phase, event, alignmentQuality, neighborhood, unlockedTools) {
      const isTracking = phase === "tracking" && event !== null;
      this.alignControls.style.opacity = isTracking ? "1" : "0.45";
      this.alignSlider.disabled = !isTracking;
      const canManualCapture = isTracking && event !== null && alignmentQuality >= 0.62 && event.progress >= -0.35;
      this.btnCapture.classList.toggle("hidden", !canManualCapture);
      if (event && (event.locked || event.captured)) {
        this.metricPeak.textContent = `Peak: ${event.peakMagnification.toFixed(1)}\xD7`;
        this.metricDuration.textContent = `Duration: ${event.durationDays.toFixed(1)}d`;
        if (unlockedTools.includes("mass_estimator")) {
          this.metricMass.textContent = `Est: ${event.worldMassText}`;
        }
      } else {
        this.metricPeak.textContent = "Peak: 1.0\xD7";
        this.metricDuration.textContent = "Duration: --";
        this.metricMass.textContent = "Est: --";
      }
      if (phase === "analyzing" && event) {
        this.actionPanel.classList.remove("hidden");
        this.analysisContent.classList.remove("hidden");
        this.discoveryContent.classList.add("hidden");
        this.populateChoices(neighborhood);
      } else if (phase === "celebrating" && event) {
        this.actionPanel.classList.remove("hidden");
        this.analysisContent.classList.add("hidden");
        this.discoveryContent.classList.remove("hidden");
      } else {
        this.actionPanel.classList.add("hidden");
        this.hintBox.classList.add("hidden");
      }
    }
    lastChoiceNeighborhood = null;
    populateChoices(neighborhood) {
      if (this.lastChoiceNeighborhood === neighborhood && this.choiceGrid.children.length > 0) {
        return;
      }
      this.lastChoiceNeighborhood = neighborhood;
      this.choiceGrid.innerHTML = "";
      const classes = neighborhood === "galactic_bulge" ? ["earth_rogue", "jupiter_rogue"] : ["earth_rogue", "jupiter_rogue", "brown_dwarf", "binary_blip"];
      for (const cls of classes) {
        const def = LENS_CLASSES[cls];
        const btn = document.createElement("button");
        btn.className = "choice-btn";
        btn.dataset.lensClass = cls;
        btn.innerHTML = `<span class="choice-title">${def.shortLabel}</span><span class="choice-meta">${def.durationHint}</span>`;
        btn.addEventListener("click", () => this.callbacks.onSubmitGuess(cls));
        this.choiceGrid.appendChild(btn);
      }
    }
    showHint(message) {
      this.hintBox.textContent = message;
      this.hintBox.classList.remove("hidden");
    }
    clearHint() {
      this.hintBox.classList.add("hidden");
    }
    showDiscoverySuccess(event, pointsEarned) {
      const def = LENS_CLASSES[event.lensClass];
      this.discoveryTitle.textContent = `${def.name} Confirmed! (+${pointsEarned} pts)`;
      this.discoveryBody.textContent = `${def.plainDescription} Measured duration: ${event.durationDays.toFixed(1)} days (${event.worldMassText}).`;
    }
    renderOscilloscope(event, alignmentQuality, unlockedTools, idleTime) {
      this.oscilloscope.render({
        event,
        alignmentQuality,
        unlockedTools,
        idleTime
      });
    }
  };

  // src/main.ts
  var SAVE_KEY = "einstein_ring_hunter_save_v1";
  function hydrateSave(raw) {
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const r = raw;
    const unlockedNeighborhoods = Array.isArray(r.unlockedNeighborhoods) ? r.unlockedNeighborhoods.filter((id) => id in NEIGHBORHOODS) : ["galactic_bulge"];
    if (!unlockedNeighborhoods.includes("galactic_bulge")) {
      unlockedNeighborhoods.unshift("galactic_bulge");
    }
    const currentNeighborhood = r.currentNeighborhood && unlockedNeighborhoods.includes(r.currentNeighborhood) ? r.currentNeighborhood : "galactic_bulge";
    return {
      ...structuredClone(DEFAULT_SAVE),
      score: Number.isFinite(r.score) ? Math.max(0, r.score) : 0,
      discoveries: Number.isFinite(r.discoveries) ? Math.max(0, r.discoveries) : 0,
      tutorialCompleted: Boolean(r.tutorialCompleted),
      unlockedNeighborhoods,
      unlockedTools: Array.isArray(r.unlockedTools) ? r.unlockedTools : [],
      seenConcepts: Array.isArray(r.seenConcepts) ? r.seenConcepts.map(String) : [],
      currentNeighborhood
    };
  }
  async function bootstrap() {
    if (document.fonts?.ready) {
      await document.fonts.ready.catch(() => {
      });
    }
    const rawSave = await loadState(SAVE_KEY, DEFAULT_SAVE);
    const save = hydrateSave(rawSave);
    const sound = new SoundManager();
    sound.init().catch(() => {
    });
    const scene = new ObservatoryScene();
    const hud = new HudController({
      onStartGame: () => scene.startGame(),
      onSelectNeighborhood: (id) => scene.selectNeighborhood(id),
      onToggleMute: () => sound.toggleMute(),
      onReplayTutorial: () => scene.replayTutorial(),
      onSkipTutorial: () => scene.skipTutorial(),
      onAlignSliderChange: (val) => scene.setAlignFromSlider(val),
      onCaptureClick: () => scene.captureCurrentEvent(),
      onSubmitGuess: (cls) => scene.submitGuess(cls),
      onNextScan: () => scene.nextScan()
    });
    const persist = () => {
      saveState(SAVE_KEY, save).catch(() => {
      });
    };
    scene.setDependencies({
      sound,
      hud,
      save,
      onSaveChanged: persist
    });
    registerAutoSave(() => ({ [SAVE_KEY]: save }), { intervalMs: 12e3 });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#060916",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    window.game = {
      get state() {
        return scene.getStateSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
      },
      pause() {
        scene.setPaused(true);
      },
      resume() {
        scene.setPaused(false);
      },
      startGame() {
        scene.startGame();
      },
      lockActiveEvent() {
        return scene.lockActiveEvent();
      },
      captureCurrentEvent() {
        return scene.captureCurrentEvent();
      },
      submitGuess(lensClass) {
        return scene.submitGuess(lensClass);
      },
      nextScan() {
        scene.nextScan();
      }
    };
  }
  bootstrap().catch((err) => {
    console.error("Failed to bootstrap Einstein Ring Hunter:", err);
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLW9GcE1iUS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8vc291bmRNYW5hZ2VyLnRzIiwgIi4uL3NyYy9kYXRhL2N1cnJpY3VsdW0udHMiLCAiLi4vc3JjL3NjZW5lcy9PYnNlcnZhdG9yeVNjZW5lLnRzIiwgIi4uL3NyYy9waHlzaWNzL21pY3JvbGVuc2luZy50cyIsICIuLi9zcmMvdWkvb3NjaWxsb3Njb3BlLnRzIiwgIi4uL3NyYy91aS9odWRDb250cm9sbGVyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7XG4gIGxvYWRTdGF0ZSxcbiAgcmVnaXN0ZXJBdXRvU2F2ZSxcbiAgc2F2ZVN0YXRlLFxufSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IFNvdW5kTWFuYWdlciB9IGZyb20gJy4vYXVkaW8vc291bmRNYW5hZ2VyJztcbmltcG9ydCB7IERFRkFVTFRfU0FWRSwgTkVJR0hCT1JIT09EUyB9IGZyb20gJy4vZGF0YS9jdXJyaWN1bHVtJztcbmltcG9ydCB7IE9ic2VydmF0b3J5U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9PYnNlcnZhdG9yeVNjZW5lJztcbmltcG9ydCB7IExlbnNDbGFzcywgTmVpZ2hib3Job29kSWQsIFNhdmVEYXRhLCBUb29sSWQgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL3VpL2h1ZENvbnRyb2xsZXInO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdlaW5zdGVpbl9yaW5nX2h1bnRlcl9zYXZlX3YxJztcblxuZnVuY3Rpb24gaHlkcmF0ZVNhdmUocmF3OiB1bmtub3duKTogU2F2ZURhdGEge1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgfVxuICBjb25zdCByID0gcmF3IGFzIFBhcnRpYWw8U2F2ZURhdGE+O1xuICBjb25zdCB1bmxvY2tlZE5laWdoYm9yaG9vZHMgPSBBcnJheS5pc0FycmF5KHIudW5sb2NrZWROZWlnaGJvcmhvb2RzKVxuICAgID8gKHIudW5sb2NrZWROZWlnaGJvcmhvb2RzLmZpbHRlcigoaWQpOiBpZCBpcyBOZWlnaGJvcmhvb2RJZCA9PiBpZCBpbiBORUlHSEJPUkhPT0RTKSlcbiAgICA6IFsnZ2FsYWN0aWNfYnVsZ2UnIGFzIE5laWdoYm9yaG9vZElkXTtcbiAgaWYgKCF1bmxvY2tlZE5laWdoYm9yaG9vZHMuaW5jbHVkZXMoJ2dhbGFjdGljX2J1bGdlJykpIHtcbiAgICB1bmxvY2tlZE5laWdoYm9yaG9vZHMudW5zaGlmdCgnZ2FsYWN0aWNfYnVsZ2UnKTtcbiAgfVxuICBjb25zdCBjdXJyZW50TmVpZ2hib3Job29kOiBOZWlnaGJvcmhvb2RJZCA9XG4gICAgci5jdXJyZW50TmVpZ2hib3Job29kICYmIHVubG9ja2VkTmVpZ2hib3Job29kcy5pbmNsdWRlcyhyLmN1cnJlbnROZWlnaGJvcmhvb2QpXG4gICAgICA/IHIuY3VycmVudE5laWdoYm9yaG9vZFxuICAgICAgOiAnZ2FsYWN0aWNfYnVsZ2UnO1xuXG4gIHJldHVybiB7XG4gICAgLi4uc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSksXG4gICAgc2NvcmU6IE51bWJlci5pc0Zpbml0ZShyLnNjb3JlKSA/IE1hdGgubWF4KDAsIHIuc2NvcmUgYXMgbnVtYmVyKSA6IDAsXG4gICAgZGlzY292ZXJpZXM6IE51bWJlci5pc0Zpbml0ZShyLmRpc2NvdmVyaWVzKSA/IE1hdGgubWF4KDAsIHIuZGlzY292ZXJpZXMgYXMgbnVtYmVyKSA6IDAsXG4gICAgdHV0b3JpYWxDb21wbGV0ZWQ6IEJvb2xlYW4oci50dXRvcmlhbENvbXBsZXRlZCksXG4gICAgdW5sb2NrZWROZWlnaGJvcmhvb2RzLFxuICAgIHVubG9ja2VkVG9vbHM6IEFycmF5LmlzQXJyYXkoci51bmxvY2tlZFRvb2xzKSA/IChyLnVubG9ja2VkVG9vbHMgYXMgVG9vbElkW10pIDogW10sXG4gICAgc2VlbkNvbmNlcHRzOiBBcnJheS5pc0FycmF5KHIuc2VlbkNvbmNlcHRzKSA/IHIuc2VlbkNvbmNlcHRzLm1hcChTdHJpbmcpIDogW10sXG4gICAgY3VycmVudE5laWdoYm9yaG9vZCxcbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHkuY2F0Y2goKCkgPT4ge30pO1xuICB9XG5cbiAgY29uc3QgcmF3U2F2ZSA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlRGF0YT4oU0FWRV9LRVksIERFRkFVTFRfU0FWRSk7XG4gIGNvbnN0IHNhdmUgPSBoeWRyYXRlU2F2ZShyYXdTYXZlKTtcblxuICBjb25zdCBzb3VuZCA9IG5ldyBTb3VuZE1hbmFnZXIoKTtcbiAgc291bmQuaW5pdCgpLmNhdGNoKCgpID0+IHt9KTtcblxuICBjb25zdCBzY2VuZSA9IG5ldyBPYnNlcnZhdG9yeVNjZW5lKCk7XG5cbiAgY29uc3QgaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIoe1xuICAgIG9uU3RhcnRHYW1lOiAoKSA9PiBzY2VuZS5zdGFydEdhbWUoKSxcbiAgICBvblNlbGVjdE5laWdoYm9yaG9vZDogKGlkKSA9PiBzY2VuZS5zZWxlY3ROZWlnaGJvcmhvb2QoaWQpLFxuICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4gc291bmQudG9nZ2xlTXV0ZSgpLFxuICAgIG9uUmVwbGF5VHV0b3JpYWw6ICgpID0+IHNjZW5lLnJlcGxheVR1dG9yaWFsKCksXG4gICAgb25Ta2lwVHV0b3JpYWw6ICgpID0+IHNjZW5lLnNraXBUdXRvcmlhbCgpLFxuICAgIG9uQWxpZ25TbGlkZXJDaGFuZ2U6ICh2YWwpID0+IHNjZW5lLnNldEFsaWduRnJvbVNsaWRlcih2YWwpLFxuICAgIG9uQ2FwdHVyZUNsaWNrOiAoKSA9PiBzY2VuZS5jYXB0dXJlQ3VycmVudEV2ZW50KCksXG4gICAgb25TdWJtaXRHdWVzczogKGNscykgPT4gc2NlbmUuc3VibWl0R3Vlc3MoY2xzKSxcbiAgICBvbk5leHRTY2FuOiAoKSA9PiBzY2VuZS5uZXh0U2NhbigpLFxuICB9KTtcblxuICBjb25zdCBwZXJzaXN0ID0gKCk6IHZvaWQgPT4ge1xuICAgIHNhdmVTdGF0ZShTQVZFX0tFWSwgc2F2ZSkuY2F0Y2goKCkgPT4ge30pO1xuICB9O1xuXG4gIHNjZW5lLnNldERlcGVuZGVuY2llcyh7XG4gICAgc291bmQsXG4gICAgaHVkLFxuICAgIHNhdmUsXG4gICAgb25TYXZlQ2hhbmdlZDogcGVyc2lzdCxcbiAgfSk7XG5cbiAgcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoeyBbU0FWRV9LRVldOiBzYXZlIH0pLCB7IGludGVydmFsTXM6IDEyMDAwIH0pO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDYwOTE2JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW3NjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBzY2VuZS5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNjZW5lLnNldFBhdXNlZCh0cnVlKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNjZW5lLnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBzY2VuZS5zdGFydEdhbWUoKTtcbiAgICB9LFxuICAgIGxvY2tBY3RpdmVFdmVudCgpIHtcbiAgICAgIHJldHVybiBzY2VuZS5sb2NrQWN0aXZlRXZlbnQoKTtcbiAgICB9LFxuICAgIGNhcHR1cmVDdXJyZW50RXZlbnQoKSB7XG4gICAgICByZXR1cm4gc2NlbmUuY2FwdHVyZUN1cnJlbnRFdmVudCgpO1xuICAgIH0sXG4gICAgc3VibWl0R3Vlc3MobGVuc0NsYXNzOiBMZW5zQ2xhc3MpIHtcbiAgICAgIHJldHVybiBzY2VuZS5zdWJtaXRHdWVzcyhsZW5zQ2xhc3MpO1xuICAgIH0sXG4gICAgbmV4dFNjYW4oKSB7XG4gICAgICBzY2VuZS5uZXh0U2NhbigpO1xuICAgIH0sXG4gIH07XG59XG5cbmJvb3RzdHJhcCgpLmNhdGNoKChlcnIpID0+IHtcbiAgY29uc29sZS5lcnJvcignRmFpbGVkIHRvIGJvb3RzdHJhcCBFaW5zdGVpbiBSaW5nIEh1bnRlcjonLCBlcnIpO1xufSk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdsb2NrJ1xuICB8ICdlaW5zdGVpbl9yaW5nJ1xuICB8ICdjb25maXJtJ1xuICB8ICdoaW50J1xuICB8ICd0aWNrJ1xuICB8ICdibGlwJ1xuICB8ICd1bmxvY2snO1xuXG5leHBvcnQgY2xhc3MgU291bmRNYW5hZ2VyIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdlaW5zdGVpbl9yaW5nX2h1bnRlcl9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDcwLFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9jb3NtaWNfYmdtLm1wMycsXG4gICAgICBsb2NrOiAnYXNzZXRzL2F1ZGlvL3NmeF9sb2NrLndhdicsXG4gICAgICBlaW5zdGVpbl9yaW5nOiAnYXNzZXRzL2F1ZGlvL3NmeF9laW5zdGVpbl9yaW5nLndhdicsXG4gICAgICBjb25maXJtOiAnYXNzZXRzL2F1ZGlvL3NmeF9jb25maXJtLndhdicsXG4gICAgICBoaW50OiAnYXNzZXRzL2F1ZGlvL3NmeF9oaW50LndhdicsXG4gICAgICB0aWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF90aWNrLndhdicsXG4gICAgICBibGlwOiAnYXNzZXRzL2F1ZGlvL3NmeF9ibGlwLndhdicsXG4gICAgICB1bmxvY2s6ICdhc3NldHMvYXVkaW8vc2Z4X3VubG9jay53YXYnLFxuICAgIH0pO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXlTZngoa2V5OiBTZnhLZXksIHZvbHVtZSA9IDEuMCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KGtleSwgeyB2b2x1bWUsIGppdHRlcjogMC4wMyB9KTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIEdsb3NzYXJ5RW50cnksXG4gIExlbnNDbGFzcyxcbiAgTGVuc0NsYXNzRGVmLFxuICBOZWlnaGJvcmhvb2REZWYsXG4gIE5laWdoYm9yaG9vZElkLFxuICBTYXZlRGF0YSxcbiAgVG9vbERlZixcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgc2NvcmU6IDAsXG4gIGRpc2NvdmVyaWVzOiAwLFxuICB0dXRvcmlhbENvbXBsZXRlZDogZmFsc2UsXG4gIHVubG9ja2VkTmVpZ2hib3Job29kczogWydnYWxhY3RpY19idWxnZSddLFxuICB1bmxvY2tlZFRvb2xzOiBbXSxcbiAgc2VlbkNvbmNlcHRzOiBbXSxcbiAgY3VycmVudE5laWdoYm9yaG9vZDogJ2dhbGFjdGljX2J1bGdlJyxcbn07XG5cbmV4cG9ydCBjb25zdCBORUlHSEJPUkhPT0RTOiBSZWNvcmQ8TmVpZ2hib3Job29kSWQsIE5laWdoYm9yaG9vZERlZj4gPSB7XG4gIGdhbGFjdGljX2J1bGdlOiB7XG4gICAgaWQ6ICdnYWxhY3RpY19idWxnZScsXG4gICAgbmFtZTogJ0dhbGFjdGljIEJ1bGdlJyxcbiAgICBzaG9ydE5hbWU6ICcxLiBCdWxnZScsXG4gICAgYmdLZXk6ICdiZ19nYWxhY3RpY19idWxnZScsXG4gICAgdW5sb2NrRGlzY292ZXJpZXM6IDAsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnQSBicmlnaHQsIGNyb3dkZWQgcmVnaW9uIG5lYXIgdGhlIE1pbGt5IFdheSBjZW50ZXJcdTIwMTR0aGUgYmVzdCBwbGFjZSB0byBjYXRjaCB5b3VyIGZpcnN0IEVhcnRoLXNpemUgYW5kIEp1cGl0ZXItc2l6ZSByb2d1ZSBwbGFuZXRzLicsXG4gICAgYWxsb3dlZENsYXNzZXM6IFsnZWFydGhfcm9ndWUnLCAnanVwaXRlcl9yb2d1ZSddLFxuICAgIHN0YXJDb3VudDogNzgsXG4gICAgZHJpZnRTcGVlZE11bHQ6IDEuMCxcbiAgfSxcbiAgZGVuc2VfY29yZToge1xuICAgIGlkOiAnZGVuc2VfY29yZScsXG4gICAgbmFtZTogJ0RlbnNlIENvcmUnLFxuICAgIHNob3J0TmFtZTogJzIuIENvcmUnLFxuICAgIGJnS2V5OiAnYmdfZGVuc2VfY29yZScsXG4gICAgdW5sb2NrRGlzY292ZXJpZXM6IDIsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnUGFja2VkIHdpdGggaGVhdnkgYnJvd24gZHdhcmZzIGFuZCB0d2luLXBlYWtlZCBwbGFuZXRhcnkgc3lzdGVtcyB0aGF0IGNyZWF0ZSBzaGFycCBzZWNvbmRhcnkgYmxpcHMgb24geW91ciBvc2NpbGxvc2NvcGUhJyxcbiAgICBhbGxvd2VkQ2xhc3NlczogWydlYXJ0aF9yb2d1ZScsICdqdXBpdGVyX3JvZ3VlJywgJ2Jyb3duX2R3YXJmJywgJ2JpbmFyeV9ibGlwJ10sXG4gICAgc3RhckNvdW50OiA5NixcbiAgICBkcmlmdFNwZWVkTXVsdDogMS4xMixcbiAgfSxcbiAgb3V0ZXJfaGFsbzoge1xuICAgIGlkOiAnb3V0ZXJfaGFsbycsXG4gICAgbmFtZTogJ091dGVyIEhhbG8nLFxuICAgIHNob3J0TmFtZTogJzMuIEhhbG8nLFxuICAgIGJnS2V5OiAnYmdfb3V0ZXJfaGFsbycsXG4gICAgdW5sb2NrRGlzY292ZXJpZXM6IDUsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnQW5jaWVudCwgZmFzdC1kcmlmdGluZyBmcmVlLWZsb2F0aW5nIHdvcmxkcyBnbGlkaW5nIGFjcm9zcyB0aGUgcXVpZXQgcmltIG9mIG91ciBnYWxheHkuIEhpZ2ggcHJlY2lzaW9uIHlpZWxkcyB0b3AgZGlzY292ZXJ5IHJld2FyZHMhJyxcbiAgICBhbGxvd2VkQ2xhc3NlczogWydlYXJ0aF9yb2d1ZScsICdqdXBpdGVyX3JvZ3VlJywgJ2Jyb3duX2R3YXJmJywgJ2JpbmFyeV9ibGlwJ10sXG4gICAgc3RhckNvdW50OiA4NCxcbiAgICBkcmlmdFNwZWVkTXVsdDogMS4yNSxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBORUlHSEJPUkhPT0RfT1JERVI6IE5laWdoYm9yaG9vZElkW10gPSBbXG4gICdnYWxhY3RpY19idWxnZScsXG4gICdkZW5zZV9jb3JlJyxcbiAgJ291dGVyX2hhbG8nLFxuXTtcblxuZXhwb3J0IGNvbnN0IExFTlNfQ0xBU1NFUzogUmVjb3JkPExlbnNDbGFzcywgTGVuc0NsYXNzRGVmPiA9IHtcbiAgZWFydGhfcm9ndWU6IHtcbiAgICBpZDogJ2VhcnRoX3JvZ3VlJyxcbiAgICBuYW1lOiAnRWFydGgtU2l6ZSBSb2d1ZSBQbGFuZXQnLFxuICAgIHNob3J0TGFiZWw6ICdFYXJ0aC1TaXplIFJvZ3VlJyxcbiAgICBzcHJpdGVLZXk6ICdyb2d1ZV9wbGFuZXRfZWFydGgnLFxuICAgIGR1cmF0aW9uUmFuZ2VEYXlzOiBbMC44LCAyLjZdLFxuICAgIGR1cmF0aW9uSGludDogJ1Nob3J0IHNwaWtlICg8IDMgZGF5cyksIHNpbmdsZSBwZWFrJyxcbiAgICBoYXNCbGlwOiBmYWxzZSxcbiAgICBtYXNzTGFiZWw6ICdSb2NreSBXb3JsZCAofjAuNVx1MjAxMzQgTVx1MjI5NSknLFxuICAgIHBsYWluRGVzY3JpcHRpb246XG4gICAgICAnQSBzbWFsbCwgZGFyayByb2NreSBwbGFuZXQgZHJpZnRpbmcgYWxvbmUgaW4gc3BhY2UuIEJlY2F1c2UgaXQgaGFzIGxvdyBtYXNzLCBpdHMgZ3Jhdml0eSBiZW5kcyBzdGFybGlnaHQgb25seSBicmllZmx5XHUyMDE0Y3JlYXRpbmcgYSBjcmlzcCwgbmFycm93IHNwaWtlIHVuZGVyIDMgZGF5cyB3aWRlLicsXG4gICAgcG9pbnRzOiAxNTAsXG4gIH0sXG4gIGp1cGl0ZXJfcm9ndWU6IHtcbiAgICBpZDogJ2p1cGl0ZXJfcm9ndWUnLFxuICAgIG5hbWU6ICdKdXBpdGVyLVNpemUgR2FzIEdpYW50JyxcbiAgICBzaG9ydExhYmVsOiAnSnVwaXRlci1TaXplIEdpYW50JyxcbiAgICBzcHJpdGVLZXk6ICdyb2d1ZV9wbGFuZXRfanVwaXRlcicsXG4gICAgZHVyYXRpb25SYW5nZURheXM6IFs0LjIsIDEwLjhdLFxuICAgIGR1cmF0aW9uSGludDogJ01lZGl1bSBjdXJ2ZSAoM1x1MjAxMzEyIGRheXMpLCBzaW5nbGUgcGVhaycsXG4gICAgaGFzQmxpcDogZmFsc2UsXG4gICAgbWFzc0xhYmVsOiAnR2FzIEdpYW50ICh+MVx1MjAxMzEwIE1KKScsXG4gICAgcGxhaW5EZXNjcmlwdGlvbjpcbiAgICAgICdBIG1hc3NpdmUsIHBpdGNoLWJsYWNrIGdhcyBnaWFudCB3YW5kZXJpbmcgYmV0d2VlbiBzdGFycy4gSXRzIHN0cm9uZ2VyIGdyYXZpdHkgY3JlYXRlcyBhIHdpZGVyIHN5bW1ldHJpYyBicmlnaHRuZXNzIGhpbGwgbGFzdGluZyBiZXR3ZWVuIDMgYW5kIDEyIGRheXMuJyxcbiAgICBwb2ludHM6IDIwMCxcbiAgfSxcbiAgYnJvd25fZHdhcmY6IHtcbiAgICBpZDogJ2Jyb3duX2R3YXJmJyxcbiAgICBuYW1lOiAnQnJvd24gRHdhcmYgKFwiRmFpbGVkIFN0YXJcIiknLFxuICAgIHNob3J0TGFiZWw6ICdCcm93biBEd2FyZicsXG4gICAgc3ByaXRlS2V5OiAncm9ndWVfYnJvd25fZHdhcmYnLFxuICAgIGR1cmF0aW9uUmFuZ2VEYXlzOiBbMTQuNSwgMjguMF0sXG4gICAgZHVyYXRpb25IaW50OiAnV2lkZSBjdXJ2ZSAoPiAxMiBkYXlzKSwgc2luZ2xlIHBlYWsnLFxuICAgIGhhc0JsaXA6IGZhbHNlLFxuICAgIG1hc3NMYWJlbDogJ1N1YnN0ZWxsYXIgR2lhbnQgKH4xNVx1MjAxMzY1IE1KKScsXG4gICAgcGxhaW5EZXNjcmlwdGlvbjpcbiAgICAgICdIZWF2aWVyIHRoYW4gSnVwaXRlciBidXQgbm90IHF1aXRlIGhlYXZ5IGVub3VnaCB0byBzaGluZSBsaWtlIGEgc3Rhci4gSXRzIGh1Z2UgZ3Jhdml0YXRpb25hbCBwdWxsIGJlbmRzIGJhY2tncm91bmQgc3RhcmxpZ2h0IGZvciBtb3JlIHRoYW4gMTIgZGF5cyEnLFxuICAgIHBvaW50czogMjYwLFxuICB9LFxuICBiaW5hcnlfYmxpcDoge1xuICAgIGlkOiAnYmluYXJ5X2JsaXAnLFxuICAgIG5hbWU6ICdSb2d1ZSBQbGFuZXQgKyBDb21wYW5pb24nLFxuICAgIHNob3J0TGFiZWw6ICdUd2luLVBlYWsgQmxpcCcsXG4gICAgc3ByaXRlS2V5OiAncm9ndWVfcGxhbmV0X2p1cGl0ZXInLFxuICAgIGR1cmF0aW9uUmFuZ2VEYXlzOiBbNS41LCAxMy41XSxcbiAgICBkdXJhdGlvbkhpbnQ6ICdUd2luLXBlYWtlZCBjdXJ2ZSB3aXRoIHNoYXJwIGJsaXAhJyxcbiAgICBoYXNCbGlwOiB0cnVlLFxuICAgIG1hc3NMYWJlbDogJ0JpbmFyeSAvIEV4b21vb24gU3lzdGVtJyxcbiAgICBwbGFpbkRlc2NyaXB0aW9uOlxuICAgICAgJ0Egd2FuZGVyaW5nIGdpYW50IGNhcnJ5aW5nIGFuIG9yYml0aW5nIGV4b21vb24gb3IgY29tcGFuaW9uIHBsYW5ldCEgVGhlIHNtYWxsZXIgY29tcGFuaW9uIGFkZHMgYSBzdWRkZW4sIHNoYXJwIHNlY29uZGFyeSBzcGlrZVx1MjAxNGNhbGxlZCBhIHBsYW5ldGFyeSBibGlwXHUyMDE0b24gdGhlIHNpZGUgb2YgdGhlIG1haW4gY3VydmUuJyxcbiAgICBwb2ludHM6IDMyMCxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBUT09MUzogVG9vbERlZltdID0gW1xuICB7XG4gICAgaWQ6ICdiYXNlbGluZV9jYWxpYnJhdG9yJyxcbiAgICBuYW1lOiAnQmFzZWxpbmUgQ2FsaWJyYXRvcicsXG4gICAgc2hvcnROYW1lOiAnQ2FsaWJyYXRvcicsXG4gICAgdW5sb2NrRGlzY292ZXJpZXM6IDIsXG4gICAgd2l6YXJkVGl0bGU6ICdUb29sIFVubG9ja2VkOiBCYXNlbGluZSBDYWxpYnJhdG9yIScsXG4gICAgd2l6YXJkQm9keTpcbiAgICAgICdSZWFsIGFzdHJvbm9tZXJzIGNvbXBhcmUgZXZlbnQgd2lkdGhzIGFnYWluc3QgY2FsaWJyYXRlZCB0aW1lIGJhbmRzLiBZb3VyIE9wdGljcyBXYXZlIE9zY2lsbG9zY29wZSBub3cgZGlzcGxheXMgY29sb3ItY29kZWQgZHVyYXRpb24gem9uZXMgKDwgM2QgRWFydGgsIDNcdTIwMTMxMmQgR2lhbnQsID4gMTJkIEJyb3duIER3YXJmKSBhbmQgeW91IGhhdmUgdW5sb2NrZWQgdGhlIERlbnNlIENvcmUgbmVpZ2hib3Job29kIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2JsaXBfem9vbScsXG4gICAgbmFtZTogJ1BsYW5ldGFyeS1CbGlwIFpvb20nLFxuICAgIHNob3J0TmFtZTogJ0JsaXAgWm9vbScsXG4gICAgdW5sb2NrRGlzY292ZXJpZXM6IDUsXG4gICAgd2l6YXJkVGl0bGU6ICdUb29sIFVubG9ja2VkOiBQbGFuZXRhcnktQmxpcCBab29tIScsXG4gICAgd2l6YXJkQm9keTpcbiAgICAgICdUaW55IG9yYml0aW5nIHdvcmxkcyBwcm9kdWNlIGJyaWVmLCByYXpvci1zaGFycCBibGlwcyBvbiBhIG1pY3JvbGVuc2luZyBjdXJ2ZS4gWW91ciBvc2NpbGxvc2NvcGUgbm93IGF1dG9tYXRpY2FsbHkgaGlnaGxpZ2h0cyB0d2luLXBlYWtlZCBwbGFuZXRhcnkgYW5vbWFsaWVzXHUyMDE0YW5kIHlvdSBoYXZlIHVubG9ja2VkIHRoZSBPdXRlciBIYWxvIG5laWdoYm9yaG9vZCEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtYXNzX2VzdGltYXRvcicsXG4gICAgbmFtZTogJ01hc3MgRXN0aW1hdG9yJyxcbiAgICBzaG9ydE5hbWU6ICdNYXNzIEVzdGltYXRvcicsXG4gICAgdW5sb2NrRGlzY292ZXJpZXM6IDgsXG4gICAgd2l6YXJkVGl0bGU6ICdNYXN0ZXIgUmFuazogTWFzcyBFc3RpbWF0b3IgVW5sb2NrZWQhJyxcbiAgICB3aXphcmRCb2R5OlxuICAgICAgJ0NvbmdyYXR1bGF0aW9ucywgTWFzdGVyIExlbnNpbmcgQXN0cm9ub21lciEgWW91ciBvc2NpbGxvc2NvcGUgbm93IGNvbXB1dGVzIHJlYWwtd29ybGQgbWFzcyBlc3RpbWF0ZXMgaW4gRWFydGggbWFzc2VzIChNXHUyMjk1KSBhbmQgSnVwaXRlciBtYXNzZXMgKE1KKSBkaXJlY3RseSBmcm9tIEVpbnN0ZWluIGNyb3NzaW5nIHRpbWUuIEtlZXAgaHVudGluZyBhY3Jvc3MgYWxsIHRocmVlIGdhbGFjdGljIG5laWdoYm9yaG9vZHMhJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWTogR2xvc3NhcnlFbnRyeVtdID0gW1xuICB7XG4gICAgdGVybTogJ0dyYXZpdGF0aW9uYWwgTWljcm9sZW5zaW5nJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ1doZW4gYW4gaW52aXNpYmxlIG9iamVjdCAobGlrZSBhIHJvZ3VlIHBsYW5ldCkgcGFzc2VzIHJpZ2h0IGluIGZyb250IG9mIGEgZGlzdGFudCBzdGFyLCBpdHMgZ3Jhdml0eSBiZW5kcyBhbmQgZm9jdXNlcyB0aGUgc3Rhclx1MjAxOXMgbGlnaHQgbGlrZSBhIG1hZ25pZnlpbmcgZ2xhc3NcdTIwMTRtYWtpbmcgdGhlIHN0YXIgYnJpZWZseSBmbGFzaCBicmlnaHRlci4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0VpbnN0ZWluIFJpbmcnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnV2hlbiBhIGZvcmVncm91bmQgbGVucyBsaW5lcyB1cCBhbG1vc3QgcGVyZmVjdGx5IHdpdGggYSBiYWNrZ3JvdW5kIHN0YXIsIGdyYXZpdHkgd2FycHMgdGhlIHN0YXJsaWdodCBpbnRvIGEgZ2xvd2luZyBnb2xkZW4gY2lyY2xlIGNhbGxlZCBhbiBFaW5zdGVpbiBSaW5nLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnUm9ndWUgUGxhbmV0JyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0EgZnJlZS1mbG9hdGluZyBwbGFuZXQgdGhhdCBkb2VzIG5vdCBvcmJpdCBhbnkgc3Rhci4gQmVjYXVzZSBpdCBnaXZlcyBvZmYgbm8gc3RhcmxpZ2h0LCBncmF2aXRhdGlvbmFsIG1pY3JvbGVuc2luZyBpcyBvbmUgb2YgdGhlIGJlc3Qgd2F5cyBhc3Ryb25vbWVycyBjYW4gZGlzY292ZXIgYW5kIHdlaWdoIGl0IScsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnTGlnaHQgQ3VydmUgKFBhY3p5XHUwMTQ0c2tpIEN1cnZlKScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdBIGdyYXBoIHNob3dpbmcgaG93IGEgc3Rhclx1MjAxOXMgYnJpZ2h0bmVzcyByaXNlcyBhbmQgZmFsbHMgb3ZlciB0aW1lLiBIZWF2aWVyIG9iamVjdHMgYmVuZCBsaWdodCBvdmVyIGEgbGFyZ2VyIGFyZWEsIG1ha2luZyB0aGUgYnJpZ2h0bmVzcyBjdXJ2ZSB3aWRlciAobG9uZ2VyIGR1cmF0aW9uKS4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1BsYW5ldGFyeSBCbGlwIChUd2luIFBlYWspJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0Egc3VkZGVuLCBzaGFycCBleHRyYSBzcGlrZSBvbiB0aGUgc2lkZSBvZiBhIHNtb290aCBsaWdodCBjdXJ2ZVx1MjAxNGNhdXNlZCBieSBhIHNlY29uZCBzbWFsbGVyIGJvZHkgKGxpa2UgYW4gZXhvbW9vbiBvciBjb21wYW5pb24gcGxhbmV0KSBiZW5kaW5nIHRoZSBsaWdodCBiZWFtIScsXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gYnVpbGRGcmllbmRseUhpbnQoXG4gIGd1ZXNzZWQ6IExlbnNDbGFzcyxcbiAgYWN0dWFsOiBMZW5zQ2xhc3MsXG4gIGR1cmF0aW9uRGF5czogbnVtYmVyLFxuICBoYXNCbGlwOiBib29sZWFuXG4pOiBzdHJpbmcge1xuICBjb25zdCBkdXIgPSBkdXJhdGlvbkRheXMudG9GaXhlZCgxKTtcbiAgaWYgKGhhc0JsaXAgJiYgZ3Vlc3NlZCAhPT0gJ2JpbmFyeV9ibGlwJykge1xuICAgIHJldHVybiBgTG9vayBjbG9zZWx5IGF0IHRoZSBvc2NpbGxvc2NvcGUgd2F2ZSEgTm90aWNlIHRoZSBleHRyYSBzaGFycCBtaW5pLXNwaWtlIG9uIHRoZSBzaG91bGRlciBvZiB0aGUgbWFpbiBwZWFrPyBUaGF0IHR3aW4tcGVha2VkIFwicGxhbmV0YXJ5IGJsaXBcIiByZXZlYWxzIGEgY29tcGFuaW9uIHdvcmxkLiBUcnkgYWdhaW4hYDtcbiAgfVxuICBpZiAoIWhhc0JsaXAgJiYgZ3Vlc3NlZCA9PT0gJ2JpbmFyeV9ibGlwJykge1xuICAgIHJldHVybiBgR29vZCBleWUgY2hlY2tpbmcgZm9yIGJsaXBzXHUyMDE0YnV0IHRoaXMgY3VydmUgaXMgY29tcGxldGVseSBzbW9vdGggYW5kIHN5bW1ldHJpYyB3aXRoIG9ubHkgYSBzaW5nbGUgcGVhayEgQ2hlY2sgaXRzIGR1cmF0aW9uICgke2R1cn0gZGF5cykgaW5zdGVhZCB0byB3ZWlnaCB0aGlzIHNpbmdsZSB3b3JsZC5gO1xuICB9XG4gIGlmIChhY3R1YWwgPT09ICdlYXJ0aF9yb2d1ZScpIHtcbiAgICByZXR1cm4gYENoZWNrIHRoZSBldmVudCBkdXJhdGlvbjogJHtkdXJ9IGRheXMgaXMgdmVyeSBzaG9ydCAoPCAzIGRheXMpLiBMaWdodGVyIHJvY2t5IHBsYW5ldHMgYmVuZCBsaWdodCBvbmx5IGJyaWVmbHlcdTIwMTR0cnkgYSBsaWdodGVyIHdvcmxkIWA7XG4gIH1cbiAgaWYgKGFjdHVhbCA9PT0gJ2p1cGl0ZXJfcm9ndWUnKSB7XG4gICAgaWYgKGd1ZXNzZWQgPT09ICdlYXJ0aF9yb2d1ZScpIHtcbiAgICAgIHJldHVybiBgTm90aWNlIHRoZSB3aWR0aCBvZiB0aGUgY3VydmU6ICR7ZHVyfSBkYXlzIGlzIHdpZGVyIHRoYW4gYW4gRWFydGgtc2l6ZSBzcGlrZSAoPCAzIGRheXMpLiBIZWF2aWVyIGdhcyBnaWFudHMgaG9sZCB0aGUgZmxhc2ggZm9yIDNcdTIwMTMxMiBkYXlzIWA7XG4gICAgfVxuICAgIHJldHVybiBgQ2xvc2UhICR7ZHVyfSBkYXlzIGZhbGxzIHJpZ2h0IGluIHRoZSBtaWRkbGUgcmFuZ2UgKDNcdTIwMTMxMiBkYXlzKVx1MjAxNG5vdCBxdWl0ZSB3aWRlIGVub3VnaCAoPiAxMiBkYXlzKSBmb3IgYSBtYXNzaXZlIGJyb3duIGR3YXJmLiBUcnkgYWdhaW4hYDtcbiAgfVxuICByZXR1cm4gYExvb2sgYXQgaG93IHdpZGUgdGhhdCBjdXJ2ZSBpczogJHtkdXJ9IGRheXMgKD4gMTIgZGF5cykhIE9ubHkgYSBzdXBlci1oZWF2eSBCcm93biBEd2FyZiBiZW5kcyBiYWNrZ3JvdW5kIHN0YXJsaWdodCBmb3IgdGhhdCBsb25nLiBHaXZlIGl0IGFub3RoZXIgc2hvdCFgO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7XG4gIGJ1aWxkRnJpZW5kbHlIaW50LFxuICBMRU5TX0NMQVNTRVMsXG4gIE5FSUdIQk9SSE9PRFMsXG4gIFRPT0xTLFxufSBmcm9tICcuLi9kYXRhL2N1cnJpY3VsdW0nO1xuaW1wb3J0IHsgY3JlYXRlTGVuc2luZ0V2ZW50LCBldmFsdWF0ZUN1cnZlQXQgfSBmcm9tICcuLi9waHlzaWNzL21pY3JvbGVuc2luZyc7XG5pbXBvcnQgeyBTb3VuZE1hbmFnZXIgfSBmcm9tICcuLi9hdWRpby9zb3VuZE1hbmFnZXInO1xuaW1wb3J0IHtcbiAgR2FtZVBoYXNlLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgTGVuc0NsYXNzLFxuICBMZW5zaW5nRXZlbnQsXG4gIE5laWdoYm9yaG9vZElkLFxuICBTYXZlRGF0YSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4uL3VpL2h1ZENvbnRyb2xsZXInO1xuXG5pbnRlcmZhY2UgU3Rhck5vZGUge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgbng6IG51bWJlcjsgLy8gbm9ybWFsaXplZCBbMC4wOC4uMC45Ml1cbiAgbnk6IG51bWJlcjsgLy8gbm9ybWFsaXplZCBbMC4xNi4uMC43Ml0gKHN0YXlzIGNsZWFyIG9mIHRvcCBIVUQgYW5kIGJvdHRvbSBvc2NpbGxvc2NvcGUpXG4gIGJhc2VTY2FsZTogbnVtYmVyO1xuICBiYXNlQWxwaGE6IG51bWJlcjtcbiAgdHdpbmtsZVNwZWVkOiBudW1iZXI7XG4gIHR3aW5rbGVQaGFzZTogbnVtYmVyO1xuICB0aW50OiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgT2JzZXJ2YXRvcnlEZXBzIHtcbiAgc291bmQ6IFNvdW5kTWFuYWdlcjtcbiAgaHVkOiBIdWRDb250cm9sbGVyO1xuICBzYXZlOiBTYXZlRGF0YTtcbiAgb25TYXZlQ2hhbmdlZDogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIE9ic2VydmF0b3J5U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGRlcHMhOiBPYnNlcnZhdG9yeURlcHM7XG5cbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHN0YXJzOiBTdGFyTm9kZVtdID0gW107XG4gIHByaXZhdGUgcmV0aWNsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBiZWFjb25SaW5nITogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgcHJpdmF0ZSBlaW5zdGVpblJpbmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcmV2ZWFsZWRQbGFuZXQhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcmV2ZWFsZWRNb29uITogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgcHJpdmF0ZSBwdWxzZVJpbmchOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBwcml2YXRlIGxlbnNJbmRpY2F0b3IhOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuXG4gIHByaXZhdGUgcGhhc2U6IEdhbWVQaGFzZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgYWN0aXZlRXZlbnQ6IExlbnNpbmdFdmVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHR1dG9yaWFsU3RlcCA9IDA7XG5cbiAgcHJpdmF0ZSByZXRpY2xlWCA9IDY0MDtcbiAgcHJpdmF0ZSByZXRpY2xlWSA9IDMwMDtcbiAgcHJpdmF0ZSBhbGlnbk9mZnNldCA9IDA7IC8vIC0xLi4xXG4gIHByaXZhdGUgdGFyZ2V0QWxpZ25PZmZzZXQgPSAwOyAvLyBnZW50bGUgZHJpZnQgdGFyZ2V0IGR1cmluZyB0cmFja2luZ1xuICBwcml2YXRlIGFsaWdubWVudFF1YWxpdHkgPSAwLjU7XG4gIHByaXZhdGUgZWluc3RlaW5DaGltZVBsYXllZCA9IGZhbHNlO1xuICBwcml2YXRlIGJsaXBTb3VuZFBsYXllZCA9IGZhbHNlO1xuICBwcml2YXRlIGlkbGVUaW1lID0gMDtcbiAgcHJpdmF0ZSBpc1BhdXNlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgY3Vyc29ycz86IFBoYXNlci5UeXBlcy5JbnB1dC5LZXlib2FyZC5DdXJzb3JLZXlzO1xuICBwcml2YXRlIGtleXNXQVNEPzoge1xuICAgIFc6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgQTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBTOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIEQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgU1BBQ0U6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgRU5URVI6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIH07XG5cbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnT2JzZXJ2YXRvcnlTY2VuZScgfSk7XG4gIH1cblxuICBzZXREZXBlbmRlbmNpZXMoZGVwczogT2JzZXJ2YXRvcnlEZXBzKTogdm9pZCB7XG4gICAgdGhpcy5kZXBzID0gZGVwcztcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZ19nYWxhY3RpY19idWxnZScsICdhc3NldHMvYmFja2dyb3VuZHMvZ2FsYWN0aWNfYnVsZ2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZ19kZW5zZV9jb3JlJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9kZW5zZV9jb3JlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmdfb3V0ZXJfaGFsbycsICdhc3NldHMvYmFja2dyb3VuZHMvb3V0ZXJfaGFsby5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JldGljbGVfcmluZycsICdhc3NldHMvc3ByaXRlcy9yZXRpY2xlX3JpbmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdlaW5zdGVpbl9yaW5nX2dsb3cnLCAnYXNzZXRzL3Nwcml0ZXMvZWluc3RlaW5fcmluZ19nbG93LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncm9ndWVfcGxhbmV0X2VhcnRoJywgJ2Fzc2V0cy9zcHJpdGVzL3JvZ3VlX3BsYW5ldF9lYXJ0aC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JvZ3VlX3BsYW5ldF9qdXBpdGVyJywgJ2Fzc2V0cy9zcHJpdGVzL3JvZ3VlX3BsYW5ldF9qdXBpdGVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncm9ndWVfYnJvd25fZHdhcmYnLCAnYXNzZXRzL3Nwcml0ZXMvcm9ndWVfYnJvd25fZHdhcmYucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5lbnN1cmVTdGFyVGV4dHVyZSgpO1xuXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgY29uc3QgY3VycmVudE5laWdoYm9yaG9vZCA9IHRoaXMuZGVwcy5zYXZlLmN1cnJlbnROZWlnaGJvcmhvb2Q7XG4gICAgY29uc3QgbkRlZiA9IE5FSUdIQk9SSE9PRFNbY3VycmVudE5laWdoYm9yaG9vZF07XG5cbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSh3IC8gMiwgaCAvIDIsIG5EZWYuYmdLZXkpLnNldERlcHRoKDApO1xuICAgIHRoaXMuc3RhcnMgPSBbXTtcbiAgICB0aGlzLnNwYXduU3RhcmZpZWxkKG5EZWYuc3RhckNvdW50KTtcblxuICAgIC8vIE9wdGljYWwgYmVhY29uIHJpbmcgdGhhdCBwdWxzZXMgZ2VudGx5IGFyb3VuZCBhbiBhY3RpdmUgbGVuc2luZyBjYW5kaWRhdGUgc3RhclxuICAgIHRoaXMuYmVhY29uUmluZyA9IHRoaXMuYWRkXG4gICAgICAuY2lyY2xlKHcgLyAyLCBoIC8gMiwgMjYsIDB4ZjdjOTVjLCAwKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIuMiwgMHhmN2M5NWMsIDAuODUpXG4gICAgICAuc2V0RGVwdGgoNSlcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIFN1YnRsZSBmYWludCBzaGFkb3cgaW5kaWNhdG9yIHNob3dpbmcgdGhlIGludmlzaWJsZSBsZW5zIGRyaWZ0aW5nIGNsb3NlciB3aGVuIGxvY2tlZFxuICAgIHRoaXMubGVuc0luZGljYXRvciA9IHRoaXMuYWRkXG4gICAgICAuY2lyY2xlKHcgLyAyLCBoIC8gMiwgOCwgMHgwOTBlMWYsIDAuNzIpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMS40LCAweDY3ZThmOSwgMC41NSlcbiAgICAgIC5zZXREZXB0aCg2KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gQnJpbGxpYW50IEdvbGRlbiBFaW5zdGVpbiBSaW5nIHNwcml0ZVxuICAgIHRoaXMuZWluc3RlaW5SaW5nID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh3IC8gMiwgaCAvIDIsICdlaW5zdGVpbl9yaW5nX2dsb3cnKVxuICAgICAgLnNldERlcHRoKDcpXG4gICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERClcbiAgICAgIC5zZXRBbHBoYSgwKVxuICAgICAgLnNldFNjYWxlKDAuMjUpO1xuXG4gICAgLy8gUmV2ZWFsZWQgUm9ndWUgUGxhbmV0IHNwcml0ZSAoaGlkZGVuIHVudGlsIGNvbmZpcm1lZCEpXG4gICAgdGhpcy5yZXZlYWxlZFBsYW5ldCA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UodyAvIDIsIGggLyAyLCAncm9ndWVfcGxhbmV0X2VhcnRoJylcbiAgICAgIC5zZXREZXB0aCg4KVxuICAgICAgLnNldEFscGhhKDApXG4gICAgICAuc2V0U2NhbGUoMC4yMik7XG5cbiAgICB0aGlzLnJldmVhbGVkTW9vbiA9IHRoaXMuYWRkXG4gICAgICAuY2lyY2xlKHcgLyAyLCBoIC8gMiwgNSwgMHg2N2U4ZjksIDAuOTUpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMS41LCAweGZmZmZmZiwgMC45KVxuICAgICAgLnNldERlcHRoKDkpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBHb2xkZW4gRWluc3RlaW4gUmluZyBwdWxzZSBzY3JlZW4gZWZmZWN0XG4gICAgdGhpcy5wdWxzZVJpbmcgPSB0aGlzLmFkZFxuICAgICAgLmNpcmNsZSh3IC8gMiwgaCAvIDIsIDE4LCAweGZmZTY5OSwgMClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLjUsIDB4ZmZlNjk5LCAwLjkpXG4gICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERClcbiAgICAgIC5zZXREZXB0aCgxMilcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIE9wdGljYWwgVGVsZXNjb3BlIFJldGljbGVcbiAgICB0aGlzLnJldGljbGVYID0gdyAvIDI7XG4gICAgdGhpcy5yZXRpY2xlWSA9IGggKiAwLjQyO1xuICAgIHRoaXMucmV0aWNsZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UodGhpcy5yZXRpY2xlWCwgdGhpcy5yZXRpY2xlWSwgJ3JldGljbGVfcmluZycpXG4gICAgICAuc2V0RGVwdGgoMTApXG4gICAgICAuc2V0U2NhbGUoMC4zNClcbiAgICAgIC5zZXRBbHBoYSgwLjkyKTtcblxuICAgIHRoaXMubGF5b3V0Vmlld3BvcnQodywgaCk7XG5cbiAgICAvLyBQb2ludGVyIGNvbnRyb2xzIChtb3VzZSArIHRvdWNoKVxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3RpdGxlJyB8fCB0aGlzLmlzUGF1c2VkKSByZXR1cm47XG4gICAgICB0aGlzLmRlcHMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnc2Nhbm5pbmcnKSB7XG4gICAgICAgIHRoaXMucmV0aWNsZVggPSBwb2ludGVyLng7XG4gICAgICAgIHRoaXMucmV0aWNsZVkgPSBwb2ludGVyLnk7XG4gICAgICAgIHRoaXMudHJ5TG9ja05lYXIocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAndHJhY2tpbmcnKSB7XG4gICAgICAgIHRoaXMudXBkYXRlQWxpZ25Gcm9tUG9pbnRlcihwb2ludGVyLngpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAndGl0bGUnIHx8IHRoaXMuaXNQYXVzZWQpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnc2Nhbm5pbmcnKSB7XG4gICAgICAgIGlmIChwb2ludGVyLmlzRG93biB8fCAhcG9pbnRlci53YXNUb3VjaCkge1xuICAgICAgICAgIHRoaXMucmV0aWNsZVggPSBwb2ludGVyLng7XG4gICAgICAgICAgdGhpcy5yZXRpY2xlWSA9IHBvaW50ZXIueTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAndHJhY2tpbmcnICYmIHBvaW50ZXIuaXNEb3duKSB7XG4gICAgICAgIHRoaXMudXBkYXRlQWxpZ25Gcm9tUG9pbnRlcihwb2ludGVyLngpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgY29udHJvbHNcbiAgICBpZiAodGhpcy5pbnB1dC5rZXlib2FyZCkge1xuICAgICAgdGhpcy5jdXJzb3JzID0gdGhpcy5pbnB1dC5rZXlib2FyZC5jcmVhdGVDdXJzb3JLZXlzKCk7XG4gICAgICB0aGlzLmtleXNXQVNEID0ge1xuICAgICAgICBXOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVyksXG4gICAgICAgIEE6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5BKSxcbiAgICAgICAgUzogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlMpLFxuICAgICAgICBEOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRCksXG4gICAgICAgIFNQQUNFOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuU1BBQ0UpLFxuICAgICAgICBFTlRFUjogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkVOVEVSKSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgLy8gUmVzaXplIGxpc3RlbmVyIHdpdGggY2xlYW4gdGVhcmRvd25cbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0Vmlld3BvcnQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFN5bmMgaW5pdGlhbCBIVURcbiAgICB0aGlzLmRlcHMuaHVkLnNldE11dGVMYWJlbCh0aGlzLmRlcHMuc291bmQuaXNNdXRlZCgpKTtcbiAgICB0aGlzLnN5bmNIdWRTdGF0cygpO1xuICAgIHRoaXMuZGVwcy5odWQuc2hvd1RpdGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGVuc3VyZVN0YXJUZXh0dXJlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnRleHR1cmVzLmV4aXN0cygnc3Rhcl9kb3QnKSkgcmV0dXJuO1xuICAgIGNvbnN0IHNpemUgPSA2NDtcbiAgICBjb25zdCBjYW52YXNUZXggPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnc3Rhcl9kb3QnLCBzaXplLCBzaXplKTtcbiAgICBpZiAoIWNhbnZhc1RleCkgcmV0dXJuO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhc1RleC5nZXRDb250ZXh0KCk7XG4gICAgY29uc3QgY3ggPSBzaXplIC8gMjtcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCBjeCwgMSwgY3gsIGN4LCBjeCk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMSknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLjIyLCAncmdiYSgyNTUsIDI0NCwgMjE0LCAwLjkyKScpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNTUsICdyZ2JhKDI0NywgMjAxLCA5MiwgMC4yNSknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNDcsIDIwMSwgOTIsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHNpemUsIHNpemUpO1xuICAgIGNhbnZhc1RleC5yZWZyZXNoKCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3RhcmZpZWxkKGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdGFycykge1xuICAgICAgcy5zcHJpdGUuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLnN0YXJzID0gW107XG4gICAgY29uc3QgdGludHMgPSBbMHhmZmY2ZGMsIDB4ZmZlNGEzLCAweGRiZWFmZSwgMHhmZWYzYzcsIDB4YmFlNmZkXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIC8vIEtlZXAgc3RhcnMgZGlzdHJpYnV0ZWQgYWNyb3NzIHZpc2libGUgc2FmZSBwbGF5ZmllbGQgKGNsZWFyIG9mIHRvcCBIVUQgYW5kIGJvdHRvbSBkb2NrKVxuICAgICAgY29uc3QgbnggPSAwLjA4ICsgTWF0aC5yYW5kb20oKSAqIDAuODQ7XG4gICAgICBjb25zdCBueSA9IDAuMTYgKyBNYXRoLnJhbmRvbSgpICogMC41MDtcbiAgICAgIGNvbnN0IGJhc2VTY2FsZSA9IDAuMTIgKyBNYXRoLnJhbmRvbSgpICogMC4yMjtcbiAgICAgIGNvbnN0IHRpbnQgPSB0aW50c1tpICUgdGludHMubGVuZ3RoXTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShueCAqIHRoaXMuc2NhbGUud2lkdGgsIG55ICogdGhpcy5zY2FsZS5oZWlnaHQsICdzdGFyX2RvdCcpXG4gICAgICAgIC5zZXREZXB0aCgyKVxuICAgICAgICAuc2V0U2NhbGUoYmFzZVNjYWxlKVxuICAgICAgICAuc2V0VGludCh0aW50KVxuICAgICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERCk7XG5cbiAgICAgIHRoaXMuc3RhcnMucHVzaCh7XG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgbngsXG4gICAgICAgIG55LFxuICAgICAgICBiYXNlU2NhbGUsXG4gICAgICAgIGJhc2VBbHBoYTogMC41OCArIE1hdGgucmFuZG9tKCkgKiAwLjM4LFxuICAgICAgICB0d2lua2xlU3BlZWQ6IDEuMiArIE1hdGgucmFuZG9tKCkgKiAyLjQsXG4gICAgICAgIHR3aW5rbGVQaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICB0aW50LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRWaWV3cG9ydCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZ0ltYWdlKSByZXR1cm47XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMik7XG4gICAgY29uc3Qgc2NhbGVYID0gd2lkdGggLyB0aGlzLmJnSW1hZ2Uud2lkdGg7XG4gICAgY29uc3Qgc2NhbGVZID0gaGVpZ2h0IC8gdGhpcy5iZ0ltYWdlLmhlaWdodDtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0U2NhbGUoTWF0aC5tYXgoc2NhbGVYLCBzY2FsZVkpICogMS4wMyk7XG5cbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdGFycykge1xuICAgICAgcy5zcHJpdGUuc2V0UG9zaXRpb24ocy5ueCAqIHdpZHRoLCBzLm55ICogaGVpZ2h0KTtcbiAgICB9XG5cbiAgICBjb25zdCBtaW5EaW0gPSBNYXRoLm1pbih3aWR0aCwgaGVpZ2h0KTtcbiAgICBjb25zdCByZXRpY2xlU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChtaW5EaW0gLyAxODAwLCAwLjI0LCAwLjQwKTtcbiAgICB0aGlzLnJldGljbGUuc2V0U2NhbGUocmV0aWNsZVNjYWxlKTtcblxuICAgIHRoaXMucmV0aWNsZVggPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnJldGljbGVYLCA0MCwgd2lkdGggLSA0MCk7XG4gICAgdGhpcy5yZXRpY2xlWSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucmV0aWNsZVksIDcwLCBoZWlnaHQgLSAxNTApO1xuICB9XG5cbiAgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuZGVwcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuZGVwcy5zb3VuZC5wbGF5U2Z4KCd0aWNrJywgMC44KTtcbiAgICB0aGlzLmRlcHMuaHVkLnNob3dHYW1lcGxheSgpO1xuXG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSB0aGlzLmRlcHMuc2F2ZS50dXRvcmlhbENvbXBsZXRlZCA/IDAgOiAxO1xuICAgIHRoaXMucGhhc2UgPSAnc2Nhbm5pbmcnO1xuICAgIHRoaXMuc3Bhd25OZXh0RXZlbnQodGhpcy50dXRvcmlhbFN0ZXAgPT09IDEpO1xuICAgIHRoaXMuc3luY0FsbFVJKCk7XG4gIH1cblxuICBzZWxlY3ROZWlnaGJvcmhvb2QoaWQ6IE5laWdoYm9yaG9vZElkKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmRlcHMuc2F2ZS51bmxvY2tlZE5laWdoYm9yaG9vZHMuaW5jbHVkZXMoaWQpKSByZXR1cm47XG4gICAgdGhpcy5kZXBzLnNvdW5kLnBsYXlTZngoJ3RpY2snLCAwLjgpO1xuICAgIHRoaXMuZGVwcy5zYXZlLmN1cnJlbnROZWlnaGJvcmhvb2QgPSBpZDtcbiAgICB0aGlzLmRlcHMub25TYXZlQ2hhbmdlZCgpO1xuXG4gICAgY29uc3QgZGVmID0gTkVJR0hCT1JIT09EU1tpZF07XG4gICAgdGhpcy5iZ0ltYWdlLnNldFRleHR1cmUoZGVmLmJnS2V5KTtcbiAgICB0aGlzLmxheW91dFZpZXdwb3J0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnNwYXduU3RhcmZpZWxkKGRlZi5zdGFyQ291bnQpO1xuXG4gICAgdGhpcy5waGFzZSA9ICdzY2FubmluZyc7XG4gICAgdGhpcy5zcGF3bk5leHRFdmVudChmYWxzZSk7XG4gICAgdGhpcy5zeW5jSHVkU3RhdHMoKTtcbiAgICB0aGlzLnN5bmNBbGxVSSgpO1xuICB9XG5cbiAgcmVwbGF5VHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy5kZXBzLnNvdW5kLnBsYXlTZngoJ3RpY2snLCAwLjgpO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMTtcbiAgICB0aGlzLnBoYXNlID0gJ3NjYW5uaW5nJztcbiAgICB0aGlzLnNwYXduTmV4dEV2ZW50KHRydWUpO1xuICAgIHRoaXMuc3luY0FsbFVJKCk7XG4gIH1cblxuICBza2lwVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy5kZXBzLnNvdW5kLnBsYXlTZngoJ3RpY2snLCAwLjcpO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICB0aGlzLmRlcHMuc2F2ZS50dXRvcmlhbENvbXBsZXRlZCA9IHRydWU7XG4gICAgdGhpcy5kZXBzLm9uU2F2ZUNoYW5nZWQoKTtcbiAgICB0aGlzLmRlcHMuaHVkLnVwZGF0ZVR1dG9yaWFsQ29hY2goMCwgdGhpcy5waGFzZSk7XG4gIH1cblxuICBzZXRBbGlnbkZyb21TbGlkZXIobm9ybVZhbDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5hbGlnbk9mZnNldCA9IFBoYXNlci5NYXRoLkNsYW1wKG5vcm1WYWwsIC0xLCAxKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQWxpZ25Gcm9tUG9pbnRlcihwb2ludGVyWDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmFjdGl2ZUV2ZW50KSByZXR1cm47XG4gICAgY29uc3Qgc3RhciA9IHRoaXMuc3RhcnNbdGhpcy5hY3RpdmVFdmVudC5zdGFySW5kZXhdO1xuICAgIGlmICghc3RhcikgcmV0dXJuO1xuICAgIGNvbnN0IGR4ID0gKHBvaW50ZXJYIC0gc3Rhci5zcHJpdGUueCkgLyAxMTA7XG4gICAgdGhpcy5hbGlnbk9mZnNldCA9IFBoYXNlci5NYXRoLkNsYW1wKGR4LCAtMSwgMSk7XG4gICAgdGhpcy5kZXBzLmh1ZC5zZXRBbGlnblNsaWRlclZhbHVlKHRoaXMuYWxpZ25PZmZzZXQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bk5leHRFdmVudChpc1R1dG9yaWFsRXZlbnQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBuRGVmID0gTkVJR0hCT1JIT09EU1t0aGlzLmRlcHMuc2F2ZS5jdXJyZW50TmVpZ2hib3Job29kXTtcbiAgICAvLyBQaWNrIGEgd2VsbC1wb3NpdGlvbmVkIGNlbnRyYWwgc3RhciBzbyBpdCBpcyBuZXZlciBoaWRkZW4gYmVoaW5kIEhVRFxuICAgIGNvbnN0IGNhbmRpZGF0ZXMgPSB0aGlzLnN0YXJzXG4gICAgICAubWFwKChzLCBpZHgpID0+ICh7IHMsIGlkeCB9KSlcbiAgICAgIC5maWx0ZXIoKHsgcyB9KSA9PiBzLm54ID4gMC4yMiAmJiBzLm54IDwgMC43OCAmJiBzLm55ID4gMC4yMiAmJiBzLm55IDwgMC41Nik7XG4gICAgY29uc3QgY2hvc2VuID1cbiAgICAgIGNhbmRpZGF0ZXMubGVuZ3RoID4gMFxuICAgICAgICA/IGNhbmRpZGF0ZXNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogY2FuZGlkYXRlcy5sZW5ndGgpXS5pZHhcbiAgICAgICAgOiAwO1xuXG4gICAgbGV0IGxlbnNDbGFzczogTGVuc0NsYXNzO1xuICAgIGxldCBmb3JjZWREdXJhdGlvbjogbnVtYmVyIHwgdW5kZWZpbmVkO1xuICAgIGlmIChpc1R1dG9yaWFsRXZlbnQpIHtcbiAgICAgIGxlbnNDbGFzcyA9ICdlYXJ0aF9yb2d1ZSc7XG4gICAgICBmb3JjZWREdXJhdGlvbiA9IDEuNjtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgcG9vbCA9IG5EZWYuYWxsb3dlZENsYXNzZXM7XG4gICAgICBsZW5zQ2xhc3MgPSBwb29sW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHBvb2wubGVuZ3RoKV07XG4gICAgfVxuXG4gICAgdGhpcy5hY3RpdmVFdmVudCA9IGNyZWF0ZUxlbnNpbmdFdmVudChcbiAgICAgIGNob3NlbixcbiAgICAgIGxlbnNDbGFzcyxcbiAgICAgIG5EZWYuZHJpZnRTcGVlZE11bHQsXG4gICAgICBmb3JjZWREdXJhdGlvblxuICAgICk7XG4gICAgdGhpcy5hbGlnbk9mZnNldCA9IChNYXRoLnJhbmRvbSgpIDwgMC41ID8gLTEgOiAxKSAqIDAuNDI7XG4gICAgdGhpcy50YXJnZXRBbGlnbk9mZnNldCA9IDA7XG4gICAgdGhpcy5hbGlnbm1lbnRRdWFsaXR5ID0gMC40NTtcbiAgICB0aGlzLmVpbnN0ZWluQ2hpbWVQbGF5ZWQgPSBmYWxzZTtcbiAgICB0aGlzLmJsaXBTb3VuZFBsYXllZCA9IGZhbHNlO1xuXG4gICAgdGhpcy5yZXZlYWxlZFBsYW5ldC5zZXRBbHBoYSgwKTtcbiAgICB0aGlzLnJldmVhbGVkTW9vbi5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmVpbnN0ZWluUmluZy5zZXRBbHBoYSgwKTtcbiAgICB0aGlzLmxlbnNJbmRpY2F0b3Iuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5kZXBzLmh1ZC5jbGVhckhpbnQoKTtcbiAgICB0aGlzLmRlcHMuaHVkLnNldEFsaWduU2xpZGVyVmFsdWUodGhpcy5hbGlnbk9mZnNldCk7XG4gIH1cblxuICBsb2NrQWN0aXZlRXZlbnQoKTogYm9vbGVhbiB7XG4gICAgaWYgKCF0aGlzLmFjdGl2ZUV2ZW50IHx8IHRoaXMucGhhc2UgIT09ICdzY2FubmluZycpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBzdGFyID0gdGhpcy5zdGFyc1t0aGlzLmFjdGl2ZUV2ZW50LnN0YXJJbmRleF07XG4gICAgaWYgKCFzdGFyKSByZXR1cm4gZmFsc2U7XG5cbiAgICB0aGlzLmFjdGl2ZUV2ZW50LmxvY2tlZCA9IHRydWU7XG4gICAgdGhpcy5hY3RpdmVFdmVudC5wcm9ncmVzcyA9IC0wLjk1O1xuICAgIHRoaXMucGhhc2UgPSAndHJhY2tpbmcnO1xuICAgIHRoaXMucmV0aWNsZVggPSBzdGFyLnNwcml0ZS54O1xuICAgIHRoaXMucmV0aWNsZVkgPSBzdGFyLnNwcml0ZS55O1xuICAgIHRoaXMuZGVwcy5zb3VuZC5wbGF5U2Z4KCdsb2NrJywgMC45KTtcblxuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMSkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAyO1xuICAgIH1cbiAgICB0aGlzLnN5bmNBbGxVSSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSB0cnlMb2NrTmVhcih4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5hY3RpdmVFdmVudCB8fCB0aGlzLnBoYXNlICE9PSAnc2Nhbm5pbmcnKSByZXR1cm47XG4gICAgY29uc3Qgc3RhciA9IHRoaXMuc3RhcnNbdGhpcy5hY3RpdmVFdmVudC5zdGFySW5kZXhdO1xuICAgIGlmICghc3RhcikgcmV0dXJuO1xuICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHgsIHksIHN0YXIuc3ByaXRlLngsIHN0YXIuc3ByaXRlLnkpO1xuICAgIGlmIChkaXN0IDw9IDc4KSB7XG4gICAgICB0aGlzLmxvY2tBY3RpdmVFdmVudCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmRlcHMuc291bmQucGxheVNmeCgndGljaycsIDAuNDUpO1xuICAgIH1cbiAgfVxuXG4gIGNhcHR1cmVDdXJyZW50RXZlbnQoKTogYm9vbGVhbiB7XG4gICAgaWYgKCF0aGlzLmFjdGl2ZUV2ZW50IHx8IHRoaXMucGhhc2UgIT09ICd0cmFja2luZycpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLmFjdGl2ZUV2ZW50LmNhcHR1cmVkID0gdHJ1ZTtcbiAgICB0aGlzLmFjdGl2ZUV2ZW50LmJlc3RBbGlnbm1lbnRRdWFsaXR5ID0gTWF0aC5tYXgoXG4gICAgICB0aGlzLmFjdGl2ZUV2ZW50LmJlc3RBbGlnbm1lbnRRdWFsaXR5LFxuICAgICAgdGhpcy5hbGlnbm1lbnRRdWFsaXR5LFxuICAgICAgMC44MlxuICAgICk7XG4gICAgY29uc3QgeyBhbXAgfSA9IGV2YWx1YXRlQ3VydmVBdCh0aGlzLmFjdGl2ZUV2ZW50LCAwLCB0aGlzLmFjdGl2ZUV2ZW50LmJlc3RBbGlnbm1lbnRRdWFsaXR5KTtcbiAgICB0aGlzLmFjdGl2ZUV2ZW50LnBlYWtNYWduaWZpY2F0aW9uID0gTWF0aC5tYXgodGhpcy5hY3RpdmVFdmVudC5wZWFrTWFnbmlmaWNhdGlvbiwgYW1wKTtcbiAgICB0aGlzLnBoYXNlID0gJ2FuYWx5emluZyc7XG5cbiAgICBjb25zdCBzdGFyID0gdGhpcy5zdGFyc1t0aGlzLmFjdGl2ZUV2ZW50LnN0YXJJbmRleF07XG4gICAgaWYgKHN0YXIpIHtcbiAgICAgIHRoaXMudHJpZ2dlckVpbnN0ZWluUHVsc2Uoc3Rhci5zcHJpdGUueCwgc3Rhci5zcHJpdGUueSk7XG4gICAgfVxuICAgIHRoaXMuZGVwcy5zb3VuZC5wbGF5U2Z4KCdlaW5zdGVpbl9yaW5nJywgMC45NSk7XG5cbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDIpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMztcbiAgICB9XG5cbiAgICAvLyBFeHBsYWluIHBsYW5ldGFyeSBibGlwIHRoZSBmaXJzdCB0aW1lIHRoZSBwbGF5ZXIgY2FwdHVyZXMgb25lXG4gICAgaWYgKFxuICAgICAgdGhpcy5hY3RpdmVFdmVudC5oYXNCbGlwICYmXG4gICAgICAhdGhpcy5kZXBzLnNhdmUuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKCdwbGFuZXRhcnlfYmxpcCcpXG4gICAgKSB7XG4gICAgICB0aGlzLmRlcHMuc2F2ZS5zZWVuQ29uY2VwdHMucHVzaCgncGxhbmV0YXJ5X2JsaXAnKTtcbiAgICAgIHRoaXMuZGVwcy5vblNhdmVDaGFuZ2VkKCk7XG4gICAgICB0aGlzLmRlcHMuaHVkLnF1ZXVlV2l6YXJkKFxuICAgICAgICAnTmV3IERpc2NvdmVyeSBQYXR0ZXJuJyxcbiAgICAgICAgJ1R3aW4tUGVha2VkIFBsYW5ldGFyeSBCbGlwIScsXG4gICAgICAgICdMb29rIGF0IHRoZSBvc2NpbGxvc2NvcGUgd2F2ZVx1MjAxNHRoZXJlIGlzIGEgc2hhcnAgZXh0cmEgbWluaS1zcGlrZSBvbiB0aGUgc2lkZSBvZiB0aGUgbWFpbiBicmlnaHRuZXNzIGhpbGwhIFRoYXQgdHdpbi1wZWFrZWQgXCJwbGFuZXRhcnkgYmxpcFwiIGhhcHBlbnMgd2hlbiBhIHdhbmRlcmluZyBwbGFuZXQgaGFzIGFuIG9yYml0aW5nIG1vb24gb3IgY29tcGFuaW9uIHdvcmxkIGJlbmRpbmcgdGhlIHN0YXJsaWdodCB0b28uJ1xuICAgICAgKTtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNBbGxVSSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgc3VibWl0R3Vlc3MoZ3Vlc3NlZDogTGVuc0NsYXNzKTogYm9vbGVhbiB7XG4gICAgaWYgKCF0aGlzLmFjdGl2ZUV2ZW50IHx8IHRoaXMucGhhc2UgIT09ICdhbmFseXppbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgZXYgPSB0aGlzLmFjdGl2ZUV2ZW50O1xuXG4gICAgaWYgKGd1ZXNzZWQgIT09IGV2LmxlbnNDbGFzcykge1xuICAgICAgdGhpcy5kZXBzLnNvdW5kLnBsYXlTZngoJ2hpbnQnLCAwLjg1KTtcbiAgICAgIGNvbnN0IGhpbnQgPSBidWlsZEZyaWVuZGx5SGludChndWVzc2VkLCBldi5sZW5zQ2xhc3MsIGV2LmR1cmF0aW9uRGF5cywgZXYuaGFzQmxpcCk7XG4gICAgICB0aGlzLmRlcHMuaHVkLnNob3dIaW50KGhpbnQpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIC8vIENvcnJlY3QgY2xhc3NpZmljYXRpb24hXG4gICAgZXYucmV2ZWFsZWQgPSB0cnVlO1xuICAgIHRoaXMucGhhc2UgPSAnY2VsZWJyYXRpbmcnO1xuICAgIHRoaXMuZGVwcy5odWQuY2xlYXJIaW50KCk7XG5cbiAgICBjb25zdCBkZWYgPSBMRU5TX0NMQVNTRVNbZXYubGVuc0NsYXNzXTtcbiAgICBjb25zdCBwcmVjaXNpb25Cb251cyA9IE1hdGgucm91bmQoZXYuYmVzdEFsaWdubWVudFF1YWxpdHkgKiA1MCk7XG4gICAgY29uc3QgcG9pbnRzRWFybmVkID0gZGVmLnBvaW50cyArIHByZWNpc2lvbkJvbnVzO1xuXG4gICAgdGhpcy5kZXBzLnNhdmUuc2NvcmUgKz0gcG9pbnRzRWFybmVkO1xuICAgIHRoaXMuZGVwcy5zYXZlLmRpc2NvdmVyaWVzICs9IDE7XG5cbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPiAwKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgICB0aGlzLmRlcHMuc2F2ZS50dXRvcmlhbENvbXBsZXRlZCA9IHRydWU7XG4gICAgfVxuXG4gICAgLy8gUmV2ZWFsIHRoZSBwcmV2aW91c2x5IGludmlzaWJsZSByb2d1ZSBwbGFuZXQgaW5zaWRlIHRoZSBFaW5zdGVpbiByaW5nIVxuICAgIGNvbnN0IHN0YXIgPSB0aGlzLnN0YXJzW2V2LnN0YXJJbmRleF07XG4gICAgaWYgKHN0YXIpIHtcbiAgICAgIHRoaXMucmV2ZWFsZWRQbGFuZXRcbiAgICAgICAgLnNldFRleHR1cmUoZGVmLnNwcml0ZUtleSlcbiAgICAgICAgLnNldFBvc2l0aW9uKHN0YXIuc3ByaXRlLngsIHN0YXIuc3ByaXRlLnkpXG4gICAgICAgIC5zZXRTY2FsZSgwLjA4KVxuICAgICAgICAuc2V0QWxwaGEoMCk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0aGlzLnJldmVhbGVkUGxhbmV0LFxuICAgICAgICBhbHBoYTogMSxcbiAgICAgICAgc2NhbGU6IDAuMjcsXG4gICAgICAgIGR1cmF0aW9uOiA0NjAsXG4gICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgfSk7XG4gICAgICBpZiAoZXYuaGFzQmxpcCkge1xuICAgICAgICB0aGlzLnJldmVhbGVkTW9vblxuICAgICAgICAgIC5zZXRQb3NpdGlvbihzdGFyLnNwcml0ZS54ICsgMzYsIHN0YXIuc3ByaXRlLnkgLSAxOClcbiAgICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIH1cbiAgICAgIHRoaXMudHJpZ2dlckVpbnN0ZWluUHVsc2Uoc3Rhci5zcHJpdGUueCwgc3Rhci5zcHJpdGUueSk7XG4gICAgfVxuXG4gICAgdGhpcy5kZXBzLnNvdW5kLnBsYXlTZngoJ2NvbmZpcm0nLCAwLjk1KTtcbiAgICB0aGlzLmNoZWNrTWlsZXN0b25lc0FuZFVubG9ja3MoKTtcbiAgICB0aGlzLmRlcHMub25TYXZlQ2hhbmdlZCgpO1xuXG4gICAgdGhpcy5kZXBzLmh1ZC5zaG93RGlzY292ZXJ5U3VjY2VzcyhldiwgcG9pbnRzRWFybmVkKTtcbiAgICB0aGlzLnN5bmNIdWRTdGF0cygpO1xuICAgIHRoaXMuc3luY0FsbFVJKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrTWlsZXN0b25lc0FuZFVubG9ja3MoKTogdm9pZCB7XG4gICAgY29uc3QgZGlzYyA9IHRoaXMuZGVwcy5zYXZlLmRpc2NvdmVyaWVzO1xuXG4gICAgZm9yIChjb25zdCB0b29sIG9mIFRPT0xTKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGRpc2MgPj0gdG9vbC51bmxvY2tEaXNjb3ZlcmllcyAmJlxuICAgICAgICAhdGhpcy5kZXBzLnNhdmUudW5sb2NrZWRUb29scy5pbmNsdWRlcyh0b29sLmlkKVxuICAgICAgKSB7XG4gICAgICAgIHRoaXMuZGVwcy5zYXZlLnVubG9ja2VkVG9vbHMucHVzaCh0b29sLmlkKTtcbiAgICAgICAgdGhpcy5kZXBzLnNvdW5kLnBsYXlTZngoJ3VubG9jaycsIDAuOTUpO1xuICAgICAgICB0aGlzLmRlcHMuaHVkLnF1ZXVlV2l6YXJkKCdDdXJyaWN1bHVtIE1pbGVzdG9uZScsIHRvb2wud2l6YXJkVGl0bGUsIHRvb2wud2l6YXJkQm9keSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGRpc2MgPj0gMiAmJiAhdGhpcy5kZXBzLnNhdmUudW5sb2NrZWROZWlnaGJvcmhvb2RzLmluY2x1ZGVzKCdkZW5zZV9jb3JlJykpIHtcbiAgICAgIHRoaXMuZGVwcy5zYXZlLnVubG9ja2VkTmVpZ2hib3Job29kcy5wdXNoKCdkZW5zZV9jb3JlJyk7XG4gICAgfVxuICAgIGlmIChkaXNjID49IDUgJiYgIXRoaXMuZGVwcy5zYXZlLnVubG9ja2VkTmVpZ2hib3Job29kcy5pbmNsdWRlcygnb3V0ZXJfaGFsbycpKSB7XG4gICAgICB0aGlzLmRlcHMuc2F2ZS51bmxvY2tlZE5laWdoYm9yaG9vZHMucHVzaCgnb3V0ZXJfaGFsbycpO1xuICAgIH1cbiAgfVxuXG4gIG5leHRTY2FuKCk6IHZvaWQge1xuICAgIHRoaXMuZGVwcy5zb3VuZC5wbGF5U2Z4KCd0aWNrJywgMC44KTtcbiAgICB0aGlzLnBoYXNlID0gJ3NjYW5uaW5nJztcbiAgICB0aGlzLnNwYXduTmV4dEV2ZW50KGZhbHNlKTtcbiAgICB0aGlzLnN5bmNBbGxVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyRWluc3RlaW5QdWxzZSh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucHVsc2VSaW5nXG4gICAgICAuc2V0UG9zaXRpb24oeCwgeSlcbiAgICAgIC5zZXRTY2FsZSgwLjYpXG4gICAgICAuc2V0QWxwaGEoMC45NSlcbiAgICAgIC5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLnB1bHNlUmluZyk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMucHVsc2VSaW5nLFxuICAgICAgc2NhbGU6IDkuNSxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDg1MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHRoaXMucHVsc2VSaW5nLnNldFZpc2libGUoZmFsc2UpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jSHVkU3RhdHMoKTogdm9pZCB7XG4gICAgdGhpcy5kZXBzLmh1ZC51cGRhdGVTdGF0cyhcbiAgICAgIHRoaXMuZGVwcy5zYXZlLnNjb3JlLFxuICAgICAgdGhpcy5kZXBzLnNhdmUuZGlzY292ZXJpZXMsXG4gICAgICB0aGlzLmRlcHMuc2F2ZS5jdXJyZW50TmVpZ2hib3Job29kLFxuICAgICAgdGhpcy5kZXBzLnNhdmUudW5sb2NrZWROZWlnaGJvcmhvb2RzLFxuICAgICAgdGhpcy5kZXBzLnNhdmUudW5sb2NrZWRUb29sc1xuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNBbGxVSSgpOiB2b2lkIHtcbiAgICB0aGlzLmRlcHMuaHVkLnVwZGF0ZVR1dG9yaWFsQ29hY2godGhpcy50dXRvcmlhbFN0ZXAsIHRoaXMucGhhc2UpO1xuICAgIHRoaXMuZGVwcy5odWQuc3luY1BoYXNlVUkoXG4gICAgICB0aGlzLnBoYXNlLFxuICAgICAgdGhpcy5hY3RpdmVFdmVudCxcbiAgICAgIHRoaXMuYWxpZ25tZW50UXVhbGl0eSxcbiAgICAgIHRoaXMuZGVwcy5zYXZlLmN1cnJlbnROZWlnaGJvcmhvb2QsXG4gICAgICB0aGlzLmRlcHMuc2F2ZS51bmxvY2tlZFRvb2xzXG4gICAgKTtcbiAgfVxuXG4gIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc1BhdXNlZCkgcmV0dXJuO1xuICAgIHRoaXMuaWRsZVRpbWUgKz0gZHQ7XG5cbiAgICAvLyBHZW50bGUgc3RhcmZpZWxkIHR3aW5rbGVcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuc3RhcnMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnN0YXJzW2ldO1xuICAgICAgY29uc3QgdHdpbmtsZSA9IDAuODIgKyAwLjE4ICogTWF0aC5zaW4odGhpcy5pZGxlVGltZSAqIHMudHdpbmtsZVNwZWVkICsgcy50d2lua2xlUGhhc2UpO1xuICAgICAgcy5zcHJpdGUuc2V0QWxwaGEocy5iYXNlQWxwaGEgKiB0d2lua2xlKTtcbiAgICAgIHMuc3ByaXRlLnNldFNjYWxlKHMuYmFzZVNjYWxlKTtcbiAgICB9XG5cbiAgICAvLyBLZXlib2FyZCByZXRpY2xlICYgYWxpZ25tZW50IGNvbnRyb2xzXG4gICAgdGhpcy5oYW5kbGVLZXlib2FyZChkdCk7XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3RpdGxlJykge1xuICAgICAgLy8gQW5pbWF0ZSBhIHN1YnRsZSBhbWJpZW50IEVpbnN0ZWluIHJpbmcgc2hpbW1lciBvbiB0aGUgdGl0bGUgc2NyZWVuXG4gICAgICB0aGlzLnJldGljbGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmJlYWNvblJpbmcuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICBjb25zdCBjeCA9IHRoaXMuc2NhbGUud2lkdGggKiAwLjU7XG4gICAgICBjb25zdCBjeSA9IHRoaXMuc2NhbGUuaGVpZ2h0ICogMC40NDtcbiAgICAgIHRoaXMuZWluc3RlaW5SaW5nXG4gICAgICAgIC5zZXRQb3NpdGlvbihjeCwgY3kpXG4gICAgICAgIC5zZXRBbHBoYSgwLjMyICsgMC4xMiAqIE1hdGguc2luKHRoaXMuaWRsZVRpbWUgKiAxLjYpKVxuICAgICAgICAuc2V0U2NhbGUoMC42OCArIDAuMDQgKiBNYXRoLnNpbih0aGlzLmlkbGVUaW1lICogMS4xKSlcbiAgICAgICAgLnNldFJvdGF0aW9uKHRoaXMuaWRsZVRpbWUgKiAwLjE0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnJldGljbGUuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIGNvbnN0IGV2ID0gdGhpcy5hY3RpdmVFdmVudDtcbiAgICBpZiAoIWV2KSB7XG4gICAgICB0aGlzLmRlcHMuaHVkLnJlbmRlck9zY2lsbG9zY29wZShudWxsLCAwLCB0aGlzLmRlcHMuc2F2ZS51bmxvY2tlZFRvb2xzLCB0aGlzLmlkbGVUaW1lKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBzdGFyID0gdGhpcy5zdGFyc1tldi5zdGFySW5kZXhdO1xuICAgIGlmICghc3RhcikgcmV0dXJuO1xuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdzY2FubmluZycpIHtcbiAgICAgIC8vIFNtb290aGx5IG1vdmUgcmV0aWNsZSB0byBjdXJzb3Iva2V5c1xuICAgICAgdGhpcy5yZXRpY2xlLnggPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5yZXRpY2xlLngsIHRoaXMucmV0aWNsZVgsIE1hdGgubWluKDEsIGR0ICogMTQpKTtcbiAgICAgIHRoaXMucmV0aWNsZS55ID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMucmV0aWNsZS55LCB0aGlzLnJldGljbGVZLCBNYXRoLm1pbigxLCBkdCAqIDE0KSk7XG4gICAgICB0aGlzLnJldGljbGUucm90YXRpb24gKz0gZHQgKiAwLjI1O1xuXG4gICAgICAvLyBQdWxzZSB0YXJnZXQgc3RhciAmIGdvbGRlbiBvcHRpY2FsIGJlYWNvbiBzbyBwbGF5ZXIgY2FuIHNwb3QgdGhlIGxlbnNpbmcgZXZlbnRcbiAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5pZGxlVGltZSAqIDQuMik7XG4gICAgICBzdGFyLnNwcml0ZS5zZXRTY2FsZShzdGFyLmJhc2VTY2FsZSAqICgxLjUgKyBwdWxzZSAqIDAuODUpKTtcbiAgICAgIHN0YXIuc3ByaXRlLnNldEFscGhhKDEpO1xuXG4gICAgICB0aGlzLmJlYWNvblJpbmdcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgICAgLnNldFBvc2l0aW9uKHN0YXIuc3ByaXRlLngsIHN0YXIuc3ByaXRlLnkpXG4gICAgICAgIC5zZXRTY2FsZSgwLjggKyBwdWxzZSAqIDAuNTUpXG4gICAgICAgIC5zZXRBbHBoYSgwLjQgKyAoMSAtIHB1bHNlKSAqIDAuNTUpO1xuXG4gICAgICB0aGlzLmVpbnN0ZWluUmluZy5zZXRBbHBoYSgwLjE0ICsgcHVsc2UgKiAwLjE0KS5zZXRQb3NpdGlvbihzdGFyLnNwcml0ZS54LCBzdGFyLnNwcml0ZS55KS5zZXRTY2FsZSgwLjI0KTtcbiAgICAgIHRoaXMubGVuc0luZGljYXRvci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICd0cmFja2luZycpIHtcbiAgICAgIHRoaXMuYmVhY29uUmluZy5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgICAgLy8gQWR2YW5jZSBsZW5zIGNyb3NzaW5nIGFjcm9zcyB0aGUgc3RhclxuICAgICAgZXYucHJvZ3Jlc3MgKz0gZXYuc3BlZWQgKiBkdDtcblxuICAgICAgLy8gR2VudGxlIHRhcmdldCBhbGlnbm1lbnQgZHJpZnQgKHNtb290aCAmIGFwcHJvYWNoYWJsZSBmb3IgSy0xMilcbiAgICAgIHRoaXMudGFyZ2V0QWxpZ25PZmZzZXQgPSBNYXRoLnNpbih0aGlzLmlkbGVUaW1lICogMC45KSAqIDAuMTI7XG4gICAgICBjb25zdCBlcnIgPSBNYXRoLmFicyh0aGlzLmFsaWduT2Zmc2V0IC0gdGhpcy50YXJnZXRBbGlnbk9mZnNldCk7XG4gICAgICB0aGlzLmFsaWdubWVudFF1YWxpdHkgPSBQaGFzZXIuTWF0aC5DbGFtcCgxIC0gZXJyICogMS4zNSwgMC4xLCAxLjApO1xuICAgICAgZXYuYmVzdEFsaWdubWVudFF1YWxpdHkgPSBNYXRoLm1heChldi5iZXN0QWxpZ25tZW50UXVhbGl0eSwgdGhpcy5hbGlnbm1lbnRRdWFsaXR5KTtcblxuICAgICAgY29uc3QgeyBhbXAsIGlzQmxpcCB9ID0gZXZhbHVhdGVDdXJ2ZUF0KGV2LCBldi5wcm9ncmVzcywgdGhpcy5hbGlnbm1lbnRRdWFsaXR5KTtcbiAgICAgIGV2LnBlYWtNYWduaWZpY2F0aW9uID0gTWF0aC5tYXgoZXYucGVha01hZ25pZmljYXRpb24sIGFtcCk7XG5cbiAgICAgIGlmIChpc0JsaXAgJiYgIXRoaXMuYmxpcFNvdW5kUGxheWVkKSB7XG4gICAgICAgIHRoaXMuYmxpcFNvdW5kUGxheWVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5kZXBzLnNvdW5kLnBsYXlTZngoJ2JsaXAnLCAwLjgpO1xuICAgICAgfVxuXG4gICAgICAvLyBQb3NpdGlvbiByZXRpY2xlIHdpdGggc2xpZ2h0IG9mZnNldCBzaG93aW5nIGFsaWdubWVudCBlcnJvclxuICAgICAgdGhpcy5yZXRpY2xlLnNldFBvc2l0aW9uKFxuICAgICAgICBzdGFyLnNwcml0ZS54ICsgKHRoaXMuYWxpZ25PZmZzZXQgLSB0aGlzLnRhcmdldEFsaWduT2Zmc2V0KSAqIDM0LFxuICAgICAgICBzdGFyLnNwcml0ZS55XG4gICAgICApO1xuICAgICAgdGhpcy5yZXRpY2xlLnJvdGF0aW9uICs9IGR0ICogKDAuNCArIHRoaXMuYWxpZ25tZW50UXVhbGl0eSAqIDAuOSk7XG5cbiAgICAgIC8vIFNob3cgZmFpbnQgaW52aXNpYmxlIGxlbnMgdHJhbnNpdCBzaWxob3VldHRlXG4gICAgICB0aGlzLmxlbnNJbmRpY2F0b3JcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgICAgLnNldFBvc2l0aW9uKHN0YXIuc3ByaXRlLnggKyBldi5wcm9ncmVzcyAqIDQ0LCBzdGFyLnNwcml0ZS55ICsgKHRoaXMuYWxpZ25PZmZzZXQgLSB0aGlzLnRhcmdldEFsaWduT2Zmc2V0KSAqIDE0KTtcblxuICAgICAgLy8gU3dlbGwgdGhlIHN0YXIgYW5kIGdvbGRlbiBFaW5zdGVpbiBSaW5nIGFzIG1hZ25pZmljYXRpb24gcGVha3MhXG4gICAgICBjb25zdCByaW5nSW50ZW5zaXR5ID0gUGhhc2VyLk1hdGguQ2xhbXAoKGFtcCAtIDEuMTUpIC8gNC4yLCAwLCAxKTtcbiAgICAgIHN0YXIuc3ByaXRlLnNldFNjYWxlKHN0YXIuYmFzZVNjYWxlICogKDEuMyArIHJpbmdJbnRlbnNpdHkgKiAyLjIpKTtcbiAgICAgIHN0YXIuc3ByaXRlLnNldEFscGhhKDEpO1xuXG4gICAgICB0aGlzLmVpbnN0ZWluUmluZ1xuICAgICAgICAuc2V0UG9zaXRpb24oc3Rhci5zcHJpdGUueCwgc3Rhci5zcHJpdGUueSlcbiAgICAgICAgLnNldEFscGhhKDAuMTggKyByaW5nSW50ZW5zaXR5ICogMC44MilcbiAgICAgICAgLnNldFNjYWxlKDAuMjQgKyByaW5nSW50ZW5zaXR5ICogMC4zNilcbiAgICAgICAgLnNldFJvdGF0aW9uKHRoaXMuaWRsZVRpbWUgKiAwLjU1KTtcblxuICAgICAgaWYgKHJpbmdJbnRlbnNpdHkgPiAwLjcyICYmICF0aGlzLmVpbnN0ZWluQ2hpbWVQbGF5ZWQpIHtcbiAgICAgICAgdGhpcy5laW5zdGVpbkNoaW1lUGxheWVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5kZXBzLnNvdW5kLnBsYXlTZngoJ2VpbnN0ZWluX3JpbmcnLCAwLjcyKTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5zeW5jQWxsVUkoKTtcblxuICAgICAgLy8gQXV0by1jYXB0dXJlIGNsZWFubHkgb25jZSB0aGUgbGVucyBjcm9zc2VzIHBhc3QgdGhlIHBlYWtcbiAgICAgIGlmIChldi5wcm9ncmVzcyA+PSAwLjg4KSB7XG4gICAgICAgIHRoaXMuY2FwdHVyZUN1cnJlbnRFdmVudCgpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ2FuYWx5emluZycgfHwgdGhpcy5waGFzZSA9PT0gJ2NlbGVicmF0aW5nJykge1xuICAgICAgdGhpcy5iZWFjb25SaW5nLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5sZW5zSW5kaWNhdG9yLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5yZXRpY2xlLnNldFBvc2l0aW9uKHN0YXIuc3ByaXRlLngsIHN0YXIuc3ByaXRlLnkpO1xuICAgICAgdGhpcy5yZXRpY2xlLnJvdGF0aW9uICs9IGR0ICogMC4zO1xuXG4gICAgICBjb25zdCBnbG93UHVsc2UgPSAwLjg2ICsgMC4xNCAqIE1hdGguc2luKHRoaXMuaWRsZVRpbWUgKiAzLjApO1xuICAgICAgdGhpcy5laW5zdGVpblJpbmdcbiAgICAgICAgLnNldFBvc2l0aW9uKHN0YXIuc3ByaXRlLngsIHN0YXIuc3ByaXRlLnkpXG4gICAgICAgIC5zZXRBbHBoYShnbG93UHVsc2UpXG4gICAgICAgIC5zZXRTY2FsZSgwLjU2ICsgMC4wMyAqIE1hdGguc2luKHRoaXMuaWRsZVRpbWUgKiAyLjIpKVxuICAgICAgICAuc2V0Um90YXRpb24odGhpcy5pZGxlVGltZSAqIDAuMzgpO1xuXG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2NlbGVicmF0aW5nJyAmJiBldi5oYXNCbGlwKSB7XG4gICAgICAgIGNvbnN0IG9yYml0QW5nbGUgPSB0aGlzLmlkbGVUaW1lICogMi4xO1xuICAgICAgICB0aGlzLnJldmVhbGVkTW9vbi5zZXRQb3NpdGlvbihcbiAgICAgICAgICBzdGFyLnNwcml0ZS54ICsgTWF0aC5jb3Mob3JiaXRBbmdsZSkgKiA0MixcbiAgICAgICAgICBzdGFyLnNwcml0ZS55ICsgTWF0aC5zaW4ob3JiaXRBbmdsZSkgKiA0MlxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuZGVwcy5odWQucmVuZGVyT3NjaWxsb3Njb3BlKFxuICAgICAgZXYsXG4gICAgICB0aGlzLmFsaWdubWVudFF1YWxpdHksXG4gICAgICB0aGlzLmRlcHMuc2F2ZS51bmxvY2tlZFRvb2xzLFxuICAgICAgdGhpcy5pZGxlVGltZVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUtleWJvYXJkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3Vyc29ycyB8fCAhdGhpcy5rZXlzV0FTRCkgcmV0dXJuO1xuICAgIGNvbnN0IG1vdmVMZWZ0ID0gdGhpcy5jdXJzb3JzLmxlZnQuaXNEb3duIHx8IHRoaXMua2V5c1dBU0QuQS5pc0Rvd247XG4gICAgY29uc3QgbW92ZVJpZ2h0ID0gdGhpcy5jdXJzb3JzLnJpZ2h0LmlzRG93biB8fCB0aGlzLmtleXNXQVNELkQuaXNEb3duO1xuICAgIGNvbnN0IG1vdmVVcCA9IHRoaXMuY3Vyc29ycy51cC5pc0Rvd24gfHwgdGhpcy5rZXlzV0FTRC5XLmlzRG93bjtcbiAgICBjb25zdCBtb3ZlRG93biA9IHRoaXMuY3Vyc29ycy5kb3duLmlzRG93biB8fCB0aGlzLmtleXNXQVNELlMuaXNEb3duO1xuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdzY2FubmluZycpIHtcbiAgICAgIGNvbnN0IHNwZWVkID0gMzQwICogZHQ7XG4gICAgICBpZiAobW92ZUxlZnQpIHRoaXMucmV0aWNsZVggLT0gc3BlZWQ7XG4gICAgICBpZiAobW92ZVJpZ2h0KSB0aGlzLnJldGljbGVYICs9IHNwZWVkO1xuICAgICAgaWYgKG1vdmVVcCkgdGhpcy5yZXRpY2xlWSAtPSBzcGVlZDtcbiAgICAgIGlmIChtb3ZlRG93bikgdGhpcy5yZXRpY2xlWSArPSBzcGVlZDtcbiAgICAgIHRoaXMucmV0aWNsZVggPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnJldGljbGVYLCA0MCwgdGhpcy5zY2FsZS53aWR0aCAtIDQwKTtcbiAgICAgIHRoaXMucmV0aWNsZVkgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnJldGljbGVZLCA3MCwgdGhpcy5zY2FsZS5oZWlnaHQgLSAxNTApO1xuXG4gICAgICBpZiAoXG4gICAgICAgIFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLmtleXNXQVNELlNQQUNFKSB8fFxuICAgICAgICBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy5rZXlzV0FTRC5FTlRFUilcbiAgICAgICkge1xuICAgICAgICB0aGlzLnRyeUxvY2tOZWFyKHRoaXMucmV0aWNsZVgsIHRoaXMucmV0aWNsZVkpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3RyYWNraW5nJykge1xuICAgICAgaWYgKG1vdmVMZWZ0KSB7XG4gICAgICAgIHRoaXMuYWxpZ25PZmZzZXQgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmFsaWduT2Zmc2V0IC0gMS4zICogZHQsIC0xLCAxKTtcbiAgICAgICAgdGhpcy5kZXBzLmh1ZC5zZXRBbGlnblNsaWRlclZhbHVlKHRoaXMuYWxpZ25PZmZzZXQpO1xuICAgICAgfVxuICAgICAgaWYgKG1vdmVSaWdodCkge1xuICAgICAgICB0aGlzLmFsaWduT2Zmc2V0ID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5hbGlnbk9mZnNldCArIDEuMyAqIGR0LCAtMSwgMSk7XG4gICAgICAgIHRoaXMuZGVwcy5odWQuc2V0QWxpZ25TbGlkZXJWYWx1ZSh0aGlzLmFsaWduT2Zmc2V0KTtcbiAgICAgIH1cbiAgICAgIGlmIChcbiAgICAgICAgKFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLmtleXNXQVNELlNQQUNFKSB8fFxuICAgICAgICAgIFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLmtleXNXQVNELkVOVEVSKSkgJiZcbiAgICAgICAgdGhpcy5hbGlnbm1lbnRRdWFsaXR5ID49IDAuNjIgJiZcbiAgICAgICAgdGhpcy5hY3RpdmVFdmVudCAmJlxuICAgICAgICB0aGlzLmFjdGl2ZUV2ZW50LnByb2dyZXNzID49IC0wLjM1XG4gICAgICApIHtcbiAgICAgICAgdGhpcy5jYXB0dXJlQ3VycmVudEV2ZW50KCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBzZXRQYXVzZWQocGF1c2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5pc1BhdXNlZCA9IHBhdXNlZDtcbiAgfVxuXG4gIGdldFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IGV2ID0gdGhpcy5hY3RpdmVFdmVudDtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnBoYXNlID09PSAndGl0bGUnID8gJ3RpdGxlJyA6ICdwbGF5aW5nJyxcbiAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgc2NvcmU6IHRoaXMuZGVwcy5zYXZlLnNjb3JlLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBkaXNjb3ZlcmllczogdGhpcy5kZXBzLnNhdmUuZGlzY292ZXJpZXMsXG4gICAgICBuZWlnaGJvcmhvb2Q6IHRoaXMuZGVwcy5zYXZlLmN1cnJlbnROZWlnaGJvcmhvb2QsXG4gICAgICB0dXRvcmlhbFN0ZXA6IHRoaXMudHV0b3JpYWxTdGVwLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5yZXRpY2xlWCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5yZXRpY2xlWSksXG4gICAgICB9LFxuICAgICAgYWN0aXZlRXZlbnQ6IGV2XG4gICAgICAgID8ge1xuICAgICAgICAgICAgaWQ6IGV2LmlkLFxuICAgICAgICAgICAgbGVuc0NsYXNzOiBldi5sZW5zQ2xhc3MsXG4gICAgICAgICAgICBkdXJhdGlvbkRheXM6IGV2LmR1cmF0aW9uRGF5cyxcbiAgICAgICAgICAgIGhhc0JsaXA6IGV2Lmhhc0JsaXAsXG4gICAgICAgICAgICBsb2NrZWQ6IGV2LmxvY2tlZCxcbiAgICAgICAgICAgIGNhcHR1cmVkOiBldi5jYXB0dXJlZCxcbiAgICAgICAgICAgIHBlYWtNYWduaWZpY2F0aW9uOiArZXYucGVha01hZ25pZmljYXRpb24udG9GaXhlZCgyKSxcbiAgICAgICAgICAgIGFsaWdubWVudFF1YWxpdHk6ICt0aGlzLmFsaWdubWVudFF1YWxpdHkudG9GaXhlZCgyKSxcbiAgICAgICAgICB9XG4gICAgICAgIDogbnVsbCxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHsgTEVOU19DTEFTU0VTIH0gZnJvbSAnLi4vZGF0YS9jdXJyaWN1bHVtJztcbmltcG9ydCB7IExlbnNDbGFzcywgTGVuc2luZ0V2ZW50IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG4vKipcbiAqIFN0YW5kYXJkIFBhY3p5XHUwMTQ0c2tpIHBvaW50LXNvdXJjZSBwb2ludC1sZW5zIGdyYXZpdGF0aW9uYWwgbWljcm9sZW5zaW5nIG1hZ25pZmljYXRpb246XG4gKiBBKHUpID0gKHVeMiArIDIpIC8gKHUgKiBzcXJ0KHVeMiArIDQpKVxuICovXG5leHBvcnQgZnVuY3Rpb24gcGFjenluc2tpTWFnbmlmaWNhdGlvbih1OiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBzYWZlVSA9IE1hdGgubWF4KDAuMDgsIE1hdGguYWJzKHUpKTtcbiAgY29uc3QgdTIgPSBzYWZlVSAqIHNhZmVVO1xuICByZXR1cm4gKHUyICsgMikgLyAoc2FmZVUgKiBNYXRoLnNxcnQodTIgKyA0KSk7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ3VydmVTYW1wbGUge1xuICB0OiBudW1iZXI7IC8vIG5vcm1hbGl6ZWQgWy0xLjIsIDEuMl1cbiAgYW1wOiBudW1iZXI7IC8vIG1hZ25pZmljYXRpb24gPj0gMS4wXG4gIGlzQmxpcDogYm9vbGVhbjtcbn1cblxuLyoqXG4gKiBFdmFsdWF0ZXMgdGhlIG1pY3JvbGVuc2luZyBsaWdodCBjdXJ2ZSBhdCBub3JtYWxpemVkIHRpbWUgYHRgICgwID0gcGVhayksXG4gKiBnaXZlbiB0aGUgZXZlbnQgcGFyYW1ldGVycyBhbmQgdGhlIHBsYXllcidzIG9wdGljYWwgYWxpZ25tZW50IHF1YWxpdHkgKDAuLjEpLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZXZhbHVhdGVDdXJ2ZUF0KFxuICBldmVudDogTGVuc2luZ0V2ZW50LFxuICB0OiBudW1iZXIsXG4gIGFsaWdubWVudFF1YWxpdHk6IG51bWJlclxuKTogeyBhbXA6IG51bWJlcjsgaXNCbGlwOiBib29sZWFuIH0ge1xuICAvLyBCZXR0ZXIgYWxpZ25tZW50IC0+IHNtYWxsZXIgZWZmZWN0aXZlIGltcGFjdCBwYXJhbWV0ZXIgdTAgLT4gdGFsbGVyLCBzaGFycGVyIEVpbnN0ZWluIFJpbmcgcGVha1xuICBjb25zdCBlZmZlY3RpdmVVMCA9IGV2ZW50LmJhc2VVMCArICgxIC0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgYWxpZ25tZW50UXVhbGl0eSkpKSAqIDAuNjU7XG4gIGNvbnN0IHUgPSBNYXRoLnNxcnQoZWZmZWN0aXZlVTAgKiBlZmZlY3RpdmVVMCArIHQgKiB0ICogMy42KTtcbiAgbGV0IGFtcCA9IHBhY3p5bnNraU1hZ25pZmljYXRpb24odSk7XG5cbiAgbGV0IGlzQmxpcCA9IGZhbHNlO1xuICBpZiAoZXZlbnQuaGFzQmxpcCkge1xuICAgIGNvbnN0IGR0ID0gdCAtIGV2ZW50LmJsaXBQaGFzZTtcbiAgICBjb25zdCBnYXVzc2lhbiA9IE1hdGguZXhwKC0oZHQgKiBkdCkgLyAoMiAqIGV2ZW50LmJsaXBXaWR0aCAqIGV2ZW50LmJsaXBXaWR0aCkpO1xuICAgIGNvbnN0IGJsaXBBbXAgPSBldmVudC5ibGlwU3RyZW5ndGggKiBnYXVzc2lhbiAqICgwLjQ1ICsgMC41NSAqIGFsaWdubWVudFF1YWxpdHkpO1xuICAgIGlmIChibGlwQW1wID4gMC4zNSkge1xuICAgICAgaXNCbGlwID0gdHJ1ZTtcbiAgICB9XG4gICAgYW1wICs9IGJsaXBBbXA7XG4gIH1cblxuICByZXR1cm4geyBhbXAsIGlzQmxpcCB9O1xufVxuXG4vKipcbiAqIEdlbmVyYXRlcyBhbiBhcnJheSBvZiBjdXJ2ZSBzYW1wbGVzIGZvciBwbG90dGluZyBvbiB0aGUgT3B0aWNzIFdhdmUgT3NjaWxsb3Njb3BlLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2FtcGxlTGlnaHRDdXJ2ZShcbiAgZXZlbnQ6IExlbnNpbmdFdmVudCxcbiAgYWxpZ25tZW50UXVhbGl0eTogbnVtYmVyLFxuICBjb3VudCA9IDEyMFxuKTogQ3VydmVTYW1wbGVbXSB7XG4gIGNvbnN0IHNhbXBsZXM6IEN1cnZlU2FtcGxlW10gPSBbXTtcbiAgY29uc3QgdE1pbiA9IC0xLjI7XG4gIGNvbnN0IHRNYXggPSAxLjI7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgIGNvbnN0IHQgPSB0TWluICsgKGkgLyAoY291bnQgLSAxKSkgKiAodE1heCAtIHRNaW4pO1xuICAgIGNvbnN0IHsgYW1wLCBpc0JsaXAgfSA9IGV2YWx1YXRlQ3VydmVBdChldmVudCwgdCwgYWxpZ25tZW50UXVhbGl0eSk7XG4gICAgc2FtcGxlcy5wdXNoKHsgdCwgYW1wLCBpc0JsaXAgfSk7XG4gIH1cbiAgcmV0dXJuIHNhbXBsZXM7XG59XG5cbi8qKlxuICogRXN0aW1hdGVzIGEgcmVhbGlzdGljLWZlZWxpbmcgSy0xMiBtYXNzIHJlYWRvdXQgZnJvbSBldmVudCBjbGFzcyBhbmQgRWluc3RlaW4gY3Jvc3NpbmcgdGltZSB0X0UuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBlc3RpbWF0ZVJlYWxXb3JsZE1hc3MobGVuc0NsYXNzOiBMZW5zQ2xhc3MsIGR1cmF0aW9uRGF5czogbnVtYmVyKTogc3RyaW5nIHtcbiAgaWYgKGxlbnNDbGFzcyA9PT0gJ2VhcnRoX3JvZ3VlJykge1xuICAgIGNvbnN0IGVhcnRoTWFzc2VzID0gTWF0aC5tYXgoMC40LCBNYXRoLm1pbig0LjgsIChkdXJhdGlvbkRheXMgLyAxLjUpICogKGR1cmF0aW9uRGF5cyAvIDEuNSkgKiAxLjQpKTtcbiAgICByZXR1cm4gYH4ke2VhcnRoTWFzc2VzLnRvRml4ZWQoMSl9IEVhcnRoIG1hc3NlcyAoTVx1MjI5NSlgO1xuICB9XG4gIGlmIChsZW5zQ2xhc3MgPT09ICdqdXBpdGVyX3JvZ3VlJykge1xuICAgIGNvbnN0IGp1cE1hc3NlcyA9IE1hdGgubWF4KDAuNiwgTWF0aC5taW4oMTEuNSwgKGR1cmF0aW9uRGF5cyAvIDYuMCkgKiAoZHVyYXRpb25EYXlzIC8gNi4wKSAqIDIuMikpO1xuICAgIHJldHVybiBgfiR7anVwTWFzc2VzLnRvRml4ZWQoMSl9IEp1cGl0ZXIgbWFzc2VzIChNSilgO1xuICB9XG4gIGlmIChsZW5zQ2xhc3MgPT09ICdicm93bl9kd2FyZicpIHtcbiAgICBjb25zdCBqdXBNYXNzZXMgPSBNYXRoLm1heCgxNSwgTWF0aC5taW4oNjgsIGR1cmF0aW9uRGF5cyAqIDIuMSkpO1xuICAgIHJldHVybiBgfiR7TWF0aC5yb3VuZChqdXBNYXNzZXMpfSBKdXBpdGVyIG1hc3NlcyAoQnJvd24gRHdhcmYpYDtcbiAgfVxuICBjb25zdCBqdXBNYXNzZXMgPSBNYXRoLm1heCgxLjIsIE1hdGgubWluKDkuNSwgZHVyYXRpb25EYXlzICogMC41NSkpO1xuICByZXR1cm4gYH4ke2p1cE1hc3Nlcy50b0ZpeGVkKDEpfSBNSiArIH4wLjggTVx1MjI5NSBjb21wYW5pb25gO1xufVxuXG5sZXQgbmV4dEV2ZW50SWQgPSAxO1xuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlTGVuc2luZ0V2ZW50KFxuICBzdGFySW5kZXg6IG51bWJlcixcbiAgbGVuc0NsYXNzOiBMZW5zQ2xhc3MsXG4gIGRyaWZ0U3BlZWRNdWx0OiBudW1iZXIsXG4gIGZvcmNlZER1cmF0aW9uPzogbnVtYmVyXG4pOiBMZW5zaW5nRXZlbnQge1xuICBjb25zdCBkZWYgPSBMRU5TX0NMQVNTRVNbbGVuc0NsYXNzXTtcbiAgY29uc3QgW21pbkQsIG1heERdID0gZGVmLmR1cmF0aW9uUmFuZ2VEYXlzO1xuICBjb25zdCBkdXJhdGlvbkRheXMgPVxuICAgIGZvcmNlZER1cmF0aW9uID8/ICsobWluRCArIE1hdGgucmFuZG9tKCkgKiAobWF4RCAtIG1pbkQpKS50b0ZpeGVkKDEpO1xuICBjb25zdCBoYXNCbGlwID0gZGVmLmhhc0JsaXA7XG4gIGNvbnN0IGJsaXBTaWRlID0gTWF0aC5yYW5kb20oKSA8IDAuNSA/IC0xIDogMTtcbiAgY29uc3QgYmxpcFBoYXNlID0gaGFzQmxpcCA/IGJsaXBTaWRlICogKDAuMjQgKyBNYXRoLnJhbmRvbSgpICogMC4xNikgOiAwO1xuXG4gIHJldHVybiB7XG4gICAgaWQ6IG5leHRFdmVudElkKyssXG4gICAgc3RhckluZGV4LFxuICAgIGxlbnNDbGFzcyxcbiAgICBkdXJhdGlvbkRheXMsXG4gICAgYmFzZVUwOiAwLjE2ICsgTWF0aC5yYW5kb20oKSAqIDAuMDgsXG4gICAgaGFzQmxpcCxcbiAgICBibGlwUGhhc2UsXG4gICAgYmxpcFN0cmVuZ3RoOiBoYXNCbGlwID8gMi4xICsgTWF0aC5yYW5kb20oKSAqIDAuOCA6IDAsXG4gICAgYmxpcFdpZHRoOiAwLjA1NSxcbiAgICBwcm9ncmVzczogLTEuMDUsXG4gICAgc3BlZWQ6ICgwLjIyICsgTWF0aC5yYW5kb20oKSAqIDAuMDUpICogZHJpZnRTcGVlZE11bHQsXG4gICAgbG9ja2VkOiBmYWxzZSxcbiAgICBjYXB0dXJlZDogZmFsc2UsXG4gICAgcmV2ZWFsZWQ6IGZhbHNlLFxuICAgIGJlc3RBbGlnbm1lbnRRdWFsaXR5OiAwLFxuICAgIHBlYWtNYWduaWZpY2F0aW9uOiAxLjAsXG4gICAgd29ybGRNYXNzVGV4dDogZXN0aW1hdGVSZWFsV29ybGRNYXNzKGxlbnNDbGFzcywgZHVyYXRpb25EYXlzKSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBldmFsdWF0ZUN1cnZlQXQsIHNhbXBsZUxpZ2h0Q3VydmUgfSBmcm9tICcuLi9waHlzaWNzL21pY3JvbGVuc2luZyc7XG5pbXBvcnQgeyBMZW5zaW5nRXZlbnQsIFRvb2xJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBPc2NpbGxvc2NvcGVTdGF0ZSB7XG4gIGV2ZW50OiBMZW5zaW5nRXZlbnQgfCBudWxsO1xuICBhbGlnbm1lbnRRdWFsaXR5OiBudW1iZXI7XG4gIHVubG9ja2VkVG9vbHM6IFRvb2xJZFtdO1xuICBpZGxlVGltZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgT3B0aWNzT3NjaWxsb3Njb3BlIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgaW5pdGlhbGl6ZSAyRCBjb250ZXh0IGZvciBPcHRpY3MgV2F2ZSBPc2NpbGxvc2NvcGUnKTtcbiAgICB9XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gIH1cblxuICByZW5kZXIoc3RhdGU6IE9zY2lsbG9zY29wZVN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IGNzc1cgPSBNYXRoLm1heCgxMjAsIE1hdGguZmxvb3IocmVjdC53aWR0aCkpO1xuICAgIGNvbnN0IGNzc0ggPSBNYXRoLm1heCg2MCwgTWF0aC5mbG9vcihyZWN0LmhlaWdodCkpO1xuICAgIGNvbnN0IHRhcmdldFcgPSBNYXRoLmZsb29yKGNzc1cgKiBkcHIpO1xuICAgIGNvbnN0IHRhcmdldEggPSBNYXRoLmZsb29yKGNzc0ggKiBkcHIpO1xuICAgIGlmICh0aGlzLmNhbnZhcy53aWR0aCAhPT0gdGFyZ2V0VyB8fCB0aGlzLmNhbnZhcy5oZWlnaHQgIT09IHRhcmdldEgpIHtcbiAgICAgIHRoaXMuY2FudmFzLndpZHRoID0gdGFyZ2V0VztcbiAgICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IHRhcmdldEg7XG4gICAgfVxuXG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUoZHByLCBkcHIpO1xuXG4gICAgLy8gRGVlcCBvcHRpY3Mgb3NjaWxsb3Njb3BlIGJhY2tkcm9wXG4gICAgY29uc3QgYmdHcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIDAsIDAsIGNzc0gpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMCwgJyMwNDBhMWEnKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDEsICcjMDgxMzI5Jyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJnR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgY3NzVywgY3NzSCk7XG5cbiAgICBjb25zdCBwYWRMID0gMzY7XG4gICAgY29uc3QgcGFkUiA9IDEyO1xuICAgIGNvbnN0IHBhZFQgPSAxMjtcbiAgICBjb25zdCBwYWRCID0gMjA7XG4gICAgY29uc3QgcGxvdFcgPSBjc3NXIC0gcGFkTCAtIHBhZFI7XG4gICAgY29uc3QgcGxvdEggPSBjc3NIIC0gcGFkVCAtIHBhZEI7XG5cbiAgICAvLyBHcmlkIGxpbmVzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTAzLCAyMzIsIDI0OSwgMC4xMyknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDQ7IGkrKykge1xuICAgICAgY29uc3QgeSA9IHBhZFQgKyAocGxvdEggKiBpKSAvIDQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHBhZEwsIHkpO1xuICAgICAgY3R4LmxpbmVUbyhjc3NXIC0gcGFkUiwgeSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDY7IGkrKykge1xuICAgICAgY29uc3QgeCA9IHBhZEwgKyAocGxvdFcgKiBpKSAvIDY7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHgsIHBhZFQpO1xuICAgICAgY3R4LmxpbmVUbyh4LCBwYWRUICsgcGxvdEgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIFktYXhpcyBsYWJlbHNcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTgyLCAxOTYsIDIyNCwgMC43MiknO1xuICAgIGN0eC5mb250ID0gJzEwcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dCgnN1x1MDBENycsIHBhZEwgLSA1LCBwYWRUICsgMik7XG4gICAgY3R4LmZpbGxUZXh0KCc0XHUwMEQ3JywgcGFkTCAtIDUsIHBhZFQgKyBwbG90SCAqIDAuNSk7XG4gICAgY3R4LmZpbGxUZXh0KCcxXHUwMEQ3JywgcGFkTCAtIDUsIHBhZFQgKyBwbG90SCAtIDIpO1xuXG4gICAgY29uc3QgaGFzQ2FsaWJyYXRvciA9IHN0YXRlLnVubG9ja2VkVG9vbHMuaW5jbHVkZXMoJ2Jhc2VsaW5lX2NhbGlicmF0b3InKTtcbiAgICBjb25zdCBoYXNCbGlwWm9vbSA9IHN0YXRlLnVubG9ja2VkVG9vbHMuaW5jbHVkZXMoJ2JsaXBfem9vbScpO1xuXG4gICAgLy8gQmFzZWxpbmUgQ2FsaWJyYXRvciBiYW5kcyAoVG9vbCAxKVxuICAgIGlmIChoYXNDYWxpYnJhdG9yICYmIHN0YXRlLmV2ZW50ICYmIChzdGF0ZS5ldmVudC5sb2NrZWQgfHwgc3RhdGUuZXZlbnQuY2FwdHVyZWQpKSB7XG4gICAgICBjb25zdCBkID0gc3RhdGUuZXZlbnQuZHVyYXRpb25EYXlzO1xuICAgICAgY29uc3QgYmFuZENvbG9yID1cbiAgICAgICAgZCA8IDNcbiAgICAgICAgICA/ICdyZ2JhKDEwMywgMjMyLCAyNDksIDAuMTQpJ1xuICAgICAgICAgIDogZCA8PSAxMlxuICAgICAgICAgICAgPyAncmdiYSgyNDcsIDIwMSwgOTIsIDAuMTQpJ1xuICAgICAgICAgICAgOiAncmdiYSgyNTEsIDE0NiwgNjAsIDAuMTQpJztcbiAgICAgIGNvbnN0IGJhbmRMYWJlbCA9XG4gICAgICAgIGQgPCAzID8gJ0NBTDogPDNkIChFYXJ0aCknIDogZCA8PSAxMiA/ICdDQUw6IDNcdTIwMTMxMmQgKEdpYW50KScgOiAnQ0FMOiA+MTJkIChCcm93biBEd2FyZiknO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGJhbmRDb2xvcjtcbiAgICAgIGN0eC5maWxsUmVjdChwYWRMLCBwYWRULCBwbG90VywgcGxvdEgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI1NSwgMjMwLCAxNTMsIDAuODUpJztcbiAgICAgIGN0eC5mb250ID0gJzEwcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgICAgY3R4LmZpbGxUZXh0KGJhbmRMYWJlbCwgcGFkTCArIDYsIHBhZFQgKyA5KTtcbiAgICB9XG5cbiAgICAvLyBCYXNlbGluZSAxLjB4IHJlZmVyZW5jZSBsaW5lXG4gICAgY29uc3QgYmFzZVkgPSBwYWRUICsgcGxvdEggLSA0O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDEwMywgMjMyLCAyNDksIDAuMzUpJztcbiAgICBjdHguc2V0TGluZURhc2goWzQsIDRdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhwYWRMLCBiYXNlWSk7XG4gICAgY3R4LmxpbmVUbyhjc3NXIC0gcGFkUiwgYmFzZVkpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgY29uc3QgZXYgPSBzdGF0ZS5ldmVudDtcbiAgICBpZiAoIWV2IHx8ICghZXYubG9ja2VkICYmICFldi5jYXB0dXJlZCkpIHtcbiAgICAgIC8vIElkbGUgc2Nhbm5pbmcgYmFzZWxpbmUgc2hpbW1lclxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTAzLCAyMzIsIDI0OSwgMC42NSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuODtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDgwOyBpKyspIHtcbiAgICAgICAgY29uc3QgbnggPSBpIC8gODA7XG4gICAgICAgIGNvbnN0IHggPSBwYWRMICsgbnggKiBwbG90VztcbiAgICAgICAgY29uc3Qgaml0dGVyID1cbiAgICAgICAgICBNYXRoLnNpbihueCAqIDI0ICsgc3RhdGUuaWRsZVRpbWUgKiAzLjgpICogMS42ICtcbiAgICAgICAgICBNYXRoLnNpbihueCAqIDUzIC0gc3RhdGUuaWRsZVRpbWUgKiA2LjIpICogMC45O1xuICAgICAgICBjb25zdCB5ID0gYmFzZVkgLSAyICsgaml0dGVyO1xuICAgICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgICAgfVxuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTgyLCAxOTYsIDIyNCwgMC43OCknO1xuICAgICAgY3R4LmZvbnQgPSAnMTFweCBcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dCgnTG9jayBvbnRvIGEgcHVsc2luZyBzdGFyIHRvIHRyYWNlIGl0cyBtaWNyb2xlbnNpbmcgbGlnaHQgY3VydmUnLCBwYWRMICsgcGxvdFcgLyAyLCBwYWRUICsgcGxvdEggKiAwLjQ0KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQWN0aXZlIG9yIGNhcHR1cmVkIFBhY3p5XHUwMTQ0c2tpIGxpZ2h0IGN1cnZlXG4gICAgY29uc3QgZWZmZWN0aXZlUXVhbGl0eSA9IGV2LmNhcHR1cmVkXG4gICAgICA/IE1hdGgubWF4KDAuNzUsIGV2LmJlc3RBbGlnbm1lbnRRdWFsaXR5KVxuICAgICAgOiBzdGF0ZS5hbGlnbm1lbnRRdWFsaXR5O1xuICAgIGNvbnN0IHNhbXBsZXMgPSBzYW1wbGVMaWdodEN1cnZlKGV2LCBlZmZlY3RpdmVRdWFsaXR5LCAxMzApO1xuICAgIGNvbnN0IG1heEFtcCA9IE1hdGgubWF4KDcuMiwgLi4uc2FtcGxlcy5tYXAoKHMpID0+IHMuYW1wICogMS4xMikpO1xuXG4gICAgY29uc3QgYW1wVG9ZID0gKGFtcDogbnVtYmVyKTogbnVtYmVyID0+IHtcbiAgICAgIGNvbnN0IG5vcm0gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAoYW1wIC0gMS4wKSAvIChtYXhBbXAgLSAxLjApKSk7XG4gICAgICByZXR1cm4gYmFzZVkgLSBub3JtICogKHBsb3RIIC0gOCk7XG4gICAgfTtcbiAgICBjb25zdCB0VG9YID0gKHQ6IG51bWJlcik6IG51bWJlciA9PiB7XG4gICAgICBjb25zdCBub3JtID0gKHQgKyAxLjIpIC8gMi40O1xuICAgICAgcmV0dXJuIHBhZEwgKyBub3JtICogcGxvdFc7XG4gICAgfTtcblxuICAgIC8vIERyYXcgZmFpbnQgcHJlZGljdGVkIGZ1bGwgY3VydmUgZ3VpZGVcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNDcsIDIwMSwgOTIsIDAuMjIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS40O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBzYW1wbGVzLmZvckVhY2goKHMsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgeCA9IHRUb1gocy50KTtcbiAgICAgIGNvbnN0IHkgPSBhbXBUb1kocy5hbXApO1xuICAgICAgaWYgKGlkeCA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBEcmF3IHJlY29yZGVkIGx1bWlub3VzIGdvbGRlbiB0cmFjZSB1cCB0byBjdXJyZW50IHByb2dyZXNzIChvciBmdWxsIGN1cnZlIGlmIGNhcHR1cmVkKVxuICAgIGNvbnN0IG1heFZpc2libGVUID0gZXYuY2FwdHVyZWQgPyAxLjIgOiBNYXRoLm1pbigxLjIsIGV2LnByb2dyZXNzKTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zaGFkb3dDb2xvciA9ICcjZjdjOTVjJztcbiAgICBjdHguc2hhZG93Qmx1ciA9IDk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZmU2OTknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGxldCBzdGFydGVkID0gZmFsc2U7XG4gICAgZm9yIChjb25zdCBzIG9mIHNhbXBsZXMpIHtcbiAgICAgIGlmIChzLnQgPiBtYXhWaXNpYmxlVCkgYnJlYWs7XG4gICAgICBjb25zdCB4ID0gdFRvWChzLnQpO1xuICAgICAgY29uc3QgeSA9IGFtcFRvWShzLmFtcCk7XG4gICAgICBpZiAoIXN0YXJ0ZWQpIHtcbiAgICAgICAgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgICAgc3RhcnRlZCA9IHRydWU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjdHgubGluZVRvKHgsIHkpO1xuICAgICAgfVxuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIFBsYW5ldGFyeS1CbGlwIFpvb20gaGlnaGxpZ2h0IChUb29sIDIpIG9yIHN1YnRsZSBibGlwIGhpZ2hsaWdodCBvbiBjYXB0dXJlZCBjdXJ2ZVxuICAgIGlmIChldi5oYXNCbGlwICYmIChldi5jYXB0dXJlZCB8fCBtYXhWaXNpYmxlVCA+PSBldi5ibGlwUGhhc2UgKyAwLjA0KSkge1xuICAgICAgY29uc3QgYmxpcFggPSB0VG9YKGV2LmJsaXBQaGFzZSk7XG4gICAgICBjb25zdCB7IGFtcDogYmxpcEFtcCB9ID0gZXZhbHVhdGVDdXJ2ZUF0KGV2LCBldi5ibGlwUGhhc2UsIGVmZmVjdGl2ZVF1YWxpdHkpO1xuICAgICAgY29uc3QgYmxpcFkgPSBhbXBUb1koYmxpcEFtcCk7XG4gICAgICBpZiAoaGFzQmxpcFpvb20pIHtcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyM2N2U4ZjknO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoYmxpcFgsIGJsaXBZLCAxMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzY3ZThmOSc7XG4gICAgICAgIGN0eC5mb250ID0gJzEwcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgICAgIGN0eC50ZXh0QWxpZ24gPSBibGlwWCA+IHBhZEwgKyBwbG90VyAqIDAuNiA/ICdyaWdodCcgOiAnbGVmdCc7XG4gICAgICAgIGN0eC5maWxsVGV4dCgnQkxJUCEnLCBibGlwWCArIChibGlwWCA+IHBhZEwgKyBwbG90VyAqIDAuNiA/IC0xNSA6IDE1KSwgTWF0aC5tYXgocGFkVCArIDEwLCBibGlwWSAtIDQpKTtcbiAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBMaXZlIHN3ZWVwaW5nIGN1cnNvciBkb3QgZHVyaW5nIHRyYWNraW5nXG4gICAgaWYgKCFldi5jYXB0dXJlZCkge1xuICAgICAgY29uc3QgY3VyVCA9IE1hdGgubWF4KC0xLjIsIE1hdGgubWluKDEuMiwgZXYucHJvZ3Jlc3MpKTtcbiAgICAgIGNvbnN0IHsgYW1wIH0gPSBldmFsdWF0ZUN1cnZlQXQoZXYsIGN1clQsIGVmZmVjdGl2ZVF1YWxpdHkpO1xuICAgICAgY29uc3QgY3ggPSB0VG9YKGN1clQpO1xuICAgICAgY29uc3QgY3kgPSBhbXBUb1koYW1wKTtcblxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTAzLCAyMzIsIDI0OSwgMC40NSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGN4LCBwYWRUKTtcbiAgICAgIGN0eC5saW5lVG8oY3gsIGJhc2VZKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjNjdlOGY5JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3gsIGN5LCA0LjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgLy8gVGltZSBheGlzIGxhYmVsXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE4MiwgMTk2LCAyMjQsIDAuNzIpJztcbiAgICBjdHguZm9udCA9ICcxMHB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHguZmlsbFRleHQoXG4gICAgICBgVGltZSBTcGFuOiAke2V2LmR1cmF0aW9uRGF5cy50b0ZpeGVkKDEpfSBkYXlzIChFaW5zdGVpbiBDcm9zc2luZyBUaW1lKWAsXG4gICAgICBwYWRMICsgcGxvdFcgLyAyLFxuICAgICAgY3NzSCAtIDdcbiAgICApO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIEdMT1NTQVJZLFxuICBMRU5TX0NMQVNTRVMsXG4gIE5FSUdIQk9SSE9PRF9PUkRFUixcbiAgTkVJR0hCT1JIT09EUyxcbiAgVE9PTFMsXG59IGZyb20gJy4uL2RhdGEvY3VycmljdWx1bSc7XG5pbXBvcnQge1xuICBHYW1lUGhhc2UsXG4gIExlbnNDbGFzcyxcbiAgTGVuc2luZ0V2ZW50LFxuICBOZWlnaGJvcmhvb2RJZCxcbiAgVG9vbElkLFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBPcHRpY3NPc2NpbGxvc2NvcGUgfSBmcm9tICcuL29zY2lsbG9zY29wZSc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQ2FsbGJhY2tzIHtcbiAgb25TdGFydEdhbWU6ICgpID0+IHZvaWQ7XG4gIG9uU2VsZWN0TmVpZ2hib3Job29kOiAoaWQ6IE5laWdoYm9yaG9vZElkKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IGJvb2xlYW47XG4gIG9uUmVwbGF5VHV0b3JpYWw6ICgpID0+IHZvaWQ7XG4gIG9uU2tpcFR1dG9yaWFsOiAoKSA9PiB2b2lkO1xuICBvbkFsaWduU2xpZGVyQ2hhbmdlOiAobm9ybVZhbHVlOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uQ2FwdHVyZUNsaWNrOiAoKSA9PiB2b2lkO1xuICBvblN1Ym1pdEd1ZXNzOiAobGVuc0NsYXNzOiBMZW5zQ2xhc3MpID0+IHZvaWQ7XG4gIG9uTmV4dFNjYW46ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IEh1ZENhbGxiYWNrcztcbiAgcHJpdmF0ZSBvc2NpbGxvc2NvcGU6IE9wdGljc09zY2lsbG9zY29wZTtcblxuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIHVpUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1yb290JykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blRpdGxlR2xvc3NhcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRpdGxlLWdsb3NzYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBodWREaXNjb3ZlcmllcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZGlzY292ZXJpZXMnKSE7XG4gIHByaXZhdGUgaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICBwcml2YXRlIHNlY3RvckJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzZWN0b3ItYmFyJykhO1xuICBwcml2YXRlIGJ0blR1dG9yaWFsUmVwbGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXRvcmlhbC1yZXBsYXknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5HbG9zc2FyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjb2FjaEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb2FjaC1iYW5uZXInKSE7XG4gIHByaXZhdGUgY29hY2hTdGVwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvYWNoLXN0ZXAnKSE7XG4gIHByaXZhdGUgY29hY2hUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvYWNoLXRleHQnKSE7XG4gIHByaXZhdGUgYnRuQ29hY2hTa2lwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb2FjaC1za2lwJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBtZXRyaWNQZWFrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21ldHJpYy1wZWFrJykhO1xuICBwcml2YXRlIG1ldHJpY0R1cmF0aW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21ldHJpYy1kdXJhdGlvbicpITtcbiAgcHJpdmF0ZSBtZXRyaWNNYXNzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21ldHJpYy1tYXNzJykhO1xuICBwcml2YXRlIGFsaWduQ29udHJvbHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWxpZ24tY29udHJvbHMnKSE7XG4gIHByaXZhdGUgYWxpZ25TbGlkZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWxpZ24tc2xpZGVyJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBidG5DYXB0dXJlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jYXB0dXJlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdG9vbHNTdHJpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b29scy1zdHJpcCcpITtcblxuICBwcml2YXRlIGFjdGlvblBhbmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FjdGlvbi1wYW5lbCcpITtcbiAgcHJpdmF0ZSBhbmFseXNpc0NvbnRlbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYW5hbHlzaXMtY29udGVudCcpITtcbiAgcHJpdmF0ZSBhbmFseXNpc1N1bW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYW5hbHlzaXMtc3VtbWFyeScpITtcbiAgcHJpdmF0ZSBjaG9pY2VHcmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Nob2ljZS1ncmlkJykhO1xuICBwcml2YXRlIGhpbnRCb3ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGludC1ib3gnKSE7XG4gIHByaXZhdGUgZGlzY292ZXJ5Q29udGVudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXNjb3ZlcnktY29udGVudCcpITtcbiAgcHJpdmF0ZSBkaXNjb3ZlcnlUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXNjb3ZlcnktdGl0bGUnKSE7XG4gIHByaXZhdGUgZGlzY292ZXJ5Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXNjb3ZlcnktYm9keScpITtcbiAgcHJpdmF0ZSBidG5OZXh0U2NhbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1zY2FuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB3aXphcmRNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aXphcmQtbW9kYWwnKSE7XG4gIHByaXZhdGUgd2l6YXJkVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dpemFyZC10YWcnKSE7XG4gIHByaXZhdGUgd2l6YXJkVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2l6YXJkLXRpdGxlJykhO1xuICBwcml2YXRlIHdpemFyZEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2l6YXJkLWJvZHknKSE7XG4gIHByaXZhdGUgYnRuV2l6YXJkT2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXdpemFyZC1vaycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZ2xvc3NhcnlNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1tb2RhbCcpITtcbiAgcHJpdmF0ZSBnbG9zc2FyeUxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktbGlzdCcpITtcbiAgcHJpdmF0ZSBidG5HbG9zc2FyeUNsb3NlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeS1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgd2l6YXJkUXVldWU6IEFycmF5PHsgdGFnOiBzdHJpbmc7IHRpdGxlOiBzdHJpbmc7IGJvZHk6IHN0cmluZyB9PiA9IFtdO1xuICBwcml2YXRlIGlzQ29hcnNlUG9pbnRlciA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyA/PyBmYWxzZTtcbiAgcHJpdmF0ZSBpbkdhbWVwbGF5ID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBIdWRDYWxsYmFja3MpIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICBjb25zdCBzY29wZUNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvc2NpbGxvc2NvcGUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy5vc2NpbGxvc2NvcGUgPSBuZXcgT3B0aWNzT3NjaWxsb3Njb3BlKHNjb3BlQ2FudmFzKTtcblxuICAgIHRoaXMucG9wdWxhdGVHbG9zc2FyeSgpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0R2FtZSgpKTtcbiAgICB0aGlzLmJ0blRpdGxlR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLm9wZW5HbG9zc2FyeSgpKTtcbiAgICB0aGlzLmJ0bkdsb3NzYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5vcGVuR2xvc3NhcnkoKSk7XG4gICAgdGhpcy5idG5HbG9zc2FyeUNsb3NlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jbG9zZUdsb3NzYXJ5KCkpO1xuICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMuZ2xvc3NhcnlNb2RhbCkgdGhpcy5jbG9zZUdsb3NzYXJ5KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zZXRNdXRlTGFiZWwobXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5UdXRvcmlhbFJlcGxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uUmVwbGF5VHV0b3JpYWwoKSk7XG4gICAgdGhpcy5idG5Db2FjaFNraXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblNraXBUdXRvcmlhbCgpKTtcblxuICAgIHRoaXMuYWxpZ25TbGlkZXIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICBjb25zdCB2YWwgPSBwYXJzZUZsb2F0KHRoaXMuYWxpZ25TbGlkZXIudmFsdWUpIC8gMTAwO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25BbGlnblNsaWRlckNoYW5nZSh2YWwpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5DYXB0dXJlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25DYXB0dXJlQ2xpY2soKSk7XG4gICAgdGhpcy5idG5OZXh0U2Nhbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uTmV4dFNjYW4oKSk7XG5cbiAgICB0aGlzLmJ0bldpemFyZE9rLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5kaXNtaXNzV2l6YXJkKCkpO1xuICAgIHRoaXMud2l6YXJkTW9kYWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLndpemFyZE1vZGFsKSB0aGlzLmRpc21pc3NXaXphcmQoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcG9wdWxhdGVHbG9zc2FyeSgpOiB2b2lkIHtcbiAgICB0aGlzLmdsb3NzYXJ5TGlzdC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgR0xPU1NBUlkpIHtcbiAgICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBlbC5jbGFzc05hbWUgPSAnZ2xvc3NhcnktaXRlbSc7XG4gICAgICBlbC5pbm5lckhUTUwgPSBgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LXRlcm1cIj4ke2l0ZW0udGVybX08L2Rpdj48ZGl2IGNsYXNzPVwiZ2xvc3NhcnktZGVmXCI+JHtpdGVtLmRlZmluaXRpb259PC9kaXY+YDtcbiAgICAgIHRoaXMuZ2xvc3NhcnlMaXN0LmFwcGVuZENoaWxkKGVsKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNNb2RhbEh1ZFZpc2liaWxpdHkoKTogdm9pZCB7XG4gICAgY29uc3QgbW9kYWxPcGVuID1cbiAgICAgICF0aGlzLndpemFyZE1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgfHxcbiAgICAgICF0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKTtcbiAgICBpZiAodGhpcy5pbkdhbWVwbGF5KSB7XG4gICAgICB0aGlzLnVpUm9vdC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBtb2RhbE9wZW4pO1xuICAgIH1cbiAgfVxuXG4gIG9wZW5HbG9zc2FyeSgpOiB2b2lkIHtcbiAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zeW5jTW9kYWxIdWRWaXNpYmlsaXR5KCk7XG4gIH1cblxuICBjbG9zZUdsb3NzYXJ5KCk6IHZvaWQge1xuICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN5bmNNb2RhbEh1ZFZpc2liaWxpdHkoKTtcbiAgfVxuXG4gIHF1ZXVlV2l6YXJkKHRhZzogc3RyaW5nLCB0aXRsZTogc3RyaW5nLCBib2R5OiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLndpemFyZFF1ZXVlLnB1c2goeyB0YWcsIHRpdGxlLCBib2R5IH0pO1xuICAgIGlmICh0aGlzLndpemFyZE1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgIHRoaXMuc2hvd05leHRXaXphcmQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dOZXh0V2l6YXJkKCk6IHZvaWQge1xuICAgIGNvbnN0IG5leHQgPSB0aGlzLndpemFyZFF1ZXVlLnNoaWZ0KCk7XG4gICAgaWYgKCFuZXh0KSB7XG4gICAgICB0aGlzLndpemFyZE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zeW5jTW9kYWxIdWRWaXNpYmlsaXR5KCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMud2l6YXJkVGFnLnRleHRDb250ZW50ID0gbmV4dC50YWc7XG4gICAgdGhpcy53aXphcmRUaXRsZS50ZXh0Q29udGVudCA9IG5leHQudGl0bGU7XG4gICAgdGhpcy53aXphcmRCb2R5LnRleHRDb250ZW50ID0gbmV4dC5ib2R5O1xuICAgIHRoaXMud2l6YXJkTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zeW5jTW9kYWxIdWRWaXNpYmlsaXR5KCk7XG4gIH1cblxuICBwcml2YXRlIGRpc21pc3NXaXphcmQoKTogdm9pZCB7XG4gICAgdGhpcy5zaG93TmV4dFdpemFyZCgpO1xuICB9XG5cbiAgc2V0TXV0ZUxhYmVsKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU291bmQ6IE9mZicgOiAnU291bmQ6IE9uJztcbiAgICB0aGlzLmJ0bk11dGUuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgIW11dGVkKTtcbiAgfVxuXG4gIHNob3dUaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLmluR2FtZXBsYXkgPSBmYWxzZTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnVpUm9vdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHNob3dHYW1lcGxheSgpOiB2b2lkIHtcbiAgICB0aGlzLmluR2FtZXBsYXkgPSB0cnVlO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3luY01vZGFsSHVkVmlzaWJpbGl0eSgpO1xuICB9XG5cbiAgdXBkYXRlU3RhdHMoXG4gICAgc2NvcmU6IG51bWJlcixcbiAgICBkaXNjb3ZlcmllczogbnVtYmVyLFxuICAgIGN1cnJlbnROZWlnaGJvcmhvb2Q6IE5laWdoYm9yaG9vZElkLFxuICAgIHVubG9ja2VkTmVpZ2hib3Job29kczogTmVpZ2hib3Job29kSWRbXSxcbiAgICB1bmxvY2tlZFRvb2xzOiBUb29sSWRbXVxuICApOiB2b2lkIHtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gc2NvcmUudG9Mb2NhbGVTdHJpbmcoKTtcbiAgICB0aGlzLmh1ZERpc2NvdmVyaWVzLnRleHRDb250ZW50ID0gYCR7ZGlzY292ZXJpZXN9IC8gOGA7XG5cbiAgICAvLyBSZWJ1aWxkIHNlY3RvciBidXR0b25zXG4gICAgdGhpcy5zZWN0b3JCYXIuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBpZCBvZiBORUlHSEJPUkhPT0RfT1JERVIpIHtcbiAgICAgIGNvbnN0IGRlZiA9IE5FSUdIQk9SSE9PRFNbaWRdO1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSB1bmxvY2tlZE5laWdoYm9yaG9vZHMuaW5jbHVkZXMoaWQpO1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYHNlY3Rvci1idG4ke2lkID09PSBjdXJyZW50TmVpZ2hib3Job29kID8gJyBhY3RpdmUnIDogJyd9JHt1bmxvY2tlZCA/ICcnIDogJyBsb2NrZWQnfWA7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSB1bmxvY2tlZCA/IGRlZi5zaG9ydE5hbWUgOiBgJHtkZWYuc2hvcnROYW1lfSAoJHtkZWYudW5sb2NrRGlzY292ZXJpZXN9KWA7XG4gICAgICBidG4uZGlzYWJsZWQgPSAhdW5sb2NrZWQ7XG4gICAgICBidG4udGl0bGUgPSB1bmxvY2tlZCA/IGRlZi5kZXNjcmlwdGlvbiA6IGBEaXNjb3ZlciAke2RlZi51bmxvY2tEaXNjb3Zlcmllc30gd29ybGRzIHRvIHVubG9jayAke2RlZi5uYW1lfWA7XG4gICAgICBpZiAodW5sb2NrZWQpIHtcbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25TZWxlY3ROZWlnaGJvcmhvb2QoaWQpKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2VjdG9yQmFyLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuXG4gICAgLy8gUmVidWlsZCB0b29scyBzdHJpcFxuICAgIHRoaXMudG9vbHNTdHJpcC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHRvb2wgb2YgVE9PTFMpIHtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gdW5sb2NrZWRUb29scy5pbmNsdWRlcyh0b29sLmlkKTtcbiAgICAgIGNvbnN0IGNoaXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBjaGlwLmNsYXNzTmFtZSA9IGB0b29sLWNoaXAke3VubG9ja2VkID8gJycgOiAnIGxvY2tlZCd9YDtcbiAgICAgIGNoaXAudGV4dENvbnRlbnQgPSB1bmxvY2tlZCA/IGBcdTI3MTMgJHt0b29sLnNob3J0TmFtZX1gIDogYFx1RDgzRFx1REQxMiAke3Rvb2wuc2hvcnROYW1lfWA7XG4gICAgICBjaGlwLnRpdGxlID0gdW5sb2NrZWQgPyB0b29sLm5hbWUgOiBgVW5sb2NrcyBhdCAke3Rvb2wudW5sb2NrRGlzY292ZXJpZXN9IGRpc2NvdmVyaWVzYDtcbiAgICAgIHRoaXMudG9vbHNTdHJpcC5hcHBlbmRDaGlsZChjaGlwKTtcbiAgICB9XG5cbiAgICB0aGlzLm1ldHJpY01hc3MuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXVubG9ja2VkVG9vbHMuaW5jbHVkZXMoJ21hc3NfZXN0aW1hdG9yJykpO1xuICB9XG5cbiAgdXBkYXRlVHV0b3JpYWxDb2FjaCh0dXRvcmlhbFN0ZXA6IG51bWJlciwgcGhhc2U6IEdhbWVQaGFzZSk6IHZvaWQge1xuICAgIGlmICh0dXRvcmlhbFN0ZXAgPD0gMCkge1xuICAgICAgdGhpcy5jb2FjaEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5jb2FjaEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBjb25zdCBwb2ludGVyVmVyYiA9IHRoaXMuaXNDb2Fyc2VQb2ludGVyID8gJ1RhcCcgOiAnQ2xpY2snO1xuICAgIGlmICh0dXRvcmlhbFN0ZXAgPT09IDEgfHwgcGhhc2UgPT09ICdzY2FubmluZycpIHtcbiAgICAgIHRoaXMuY29hY2hTdGVwLnRleHRDb250ZW50ID0gJ0d1aWRlZCBUdXRvcmlhbCBcdTIwMjIgU3RlcCAxIG9mIDMnO1xuICAgICAgdGhpcy5jb2FjaFRleHQudGV4dENvbnRlbnQgPVxuICAgICAgICBgJHtwb2ludGVyVmVyYn0gdGhlIHB1bHNpbmcgZ29sZGVuIHN0YXIgaW4gdGhlIHN0YXJmaWVsZCAob3Igc3RlZXIgd2l0aCBBcnJvdyBrZXlzICsgU3BhY2UpIHRvIGxvY2sgeW91ciB0ZWxlc2NvcGUgb250byBhbiBpbnZpc2libGUgcm9ndWUgcGxhbmV0IWA7XG4gICAgfSBlbHNlIGlmICh0dXRvcmlhbFN0ZXAgPT09IDIgfHwgcGhhc2UgPT09ICd0cmFja2luZycpIHtcbiAgICAgIHRoaXMuY29hY2hTdGVwLnRleHRDb250ZW50ID0gJ0d1aWRlZCBUdXRvcmlhbCBcdTIwMjIgU3RlcCAyIG9mIDMnO1xuICAgICAgdGhpcy5jb2FjaFRleHQudGV4dENvbnRlbnQgPVxuICAgICAgICAnS2VlcCB0aGUgQWxpZ25tZW50IHNsaWRlciBuZWFyIHRoZSBnb2xkZW4gY2VudGVyIGFzIHRoZSB3YXZlIHJpc2VzISBXaGVuIHRoZSBFaW5zdGVpbiBSaW5nIGdsb3dzIGJyaWdodCwgdGFwIFwiQ2FwdHVyZSBSaW5nXCIgKG9yIGhvbGQgc3RlYWR5KS4nO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNvYWNoU3RlcC50ZXh0Q29udGVudCA9ICdHdWlkZWQgVHV0b3JpYWwgXHUyMDIyIFN0ZXAgMyBvZiAzJztcbiAgICAgIHRoaXMuY29hY2hUZXh0LnRleHRDb250ZW50ID1cbiAgICAgICAgJ0ZsYXNoIGNhcHR1cmVkISBSZWFkIHRoZSBEdXJhdGlvbiAoZGF5cykgYW5kIHNoYXBlIG9uIHRoZSBvc2NpbGxvc2NvcGUsIHRoZW4gcGljayB0aGUgbWF0Y2hpbmcgaW52aXNpYmxlIHdvcmxkIG9uIHRoZSByaWdodC4nO1xuICAgIH1cbiAgfVxuXG4gIHNldEFsaWduU2xpZGVyVmFsdWUobm9ybVZhbDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5hbGlnblNsaWRlci52YWx1ZSA9IFN0cmluZyhNYXRoLnJvdW5kKG5vcm1WYWwgKiAxMDApKTtcbiAgfVxuXG4gIHN5bmNQaGFzZVVJKFxuICAgIHBoYXNlOiBHYW1lUGhhc2UsXG4gICAgZXZlbnQ6IExlbnNpbmdFdmVudCB8IG51bGwsXG4gICAgYWxpZ25tZW50UXVhbGl0eTogbnVtYmVyLFxuICAgIG5laWdoYm9yaG9vZDogTmVpZ2hib3Job29kSWQsXG4gICAgdW5sb2NrZWRUb29sczogVG9vbElkW11cbiAgKTogdm9pZCB7XG4gICAgY29uc3QgaXNUcmFja2luZyA9IHBoYXNlID09PSAndHJhY2tpbmcnICYmIGV2ZW50ICE9PSBudWxsO1xuICAgIHRoaXMuYWxpZ25Db250cm9scy5zdHlsZS5vcGFjaXR5ID0gaXNUcmFja2luZyA/ICcxJyA6ICcwLjQ1JztcbiAgICB0aGlzLmFsaWduU2xpZGVyLmRpc2FibGVkID0gIWlzVHJhY2tpbmc7XG5cbiAgICBjb25zdCBjYW5NYW51YWxDYXB0dXJlID1cbiAgICAgIGlzVHJhY2tpbmcgJiYgZXZlbnQgIT09IG51bGwgJiYgYWxpZ25tZW50UXVhbGl0eSA+PSAwLjYyICYmIGV2ZW50LnByb2dyZXNzID49IC0wLjM1O1xuICAgIHRoaXMuYnRuQ2FwdHVyZS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhY2FuTWFudWFsQ2FwdHVyZSk7XG5cbiAgICBpZiAoZXZlbnQgJiYgKGV2ZW50LmxvY2tlZCB8fCBldmVudC5jYXB0dXJlZCkpIHtcbiAgICAgIHRoaXMubWV0cmljUGVhay50ZXh0Q29udGVudCA9IGBQZWFrOiAke2V2ZW50LnBlYWtNYWduaWZpY2F0aW9uLnRvRml4ZWQoMSl9XHUwMEQ3YDtcbiAgICAgIHRoaXMubWV0cmljRHVyYXRpb24udGV4dENvbnRlbnQgPSBgRHVyYXRpb246ICR7ZXZlbnQuZHVyYXRpb25EYXlzLnRvRml4ZWQoMSl9ZGA7XG4gICAgICBpZiAodW5sb2NrZWRUb29scy5pbmNsdWRlcygnbWFzc19lc3RpbWF0b3InKSkge1xuICAgICAgICB0aGlzLm1ldHJpY01hc3MudGV4dENvbnRlbnQgPSBgRXN0OiAke2V2ZW50LndvcmxkTWFzc1RleHR9YDtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5tZXRyaWNQZWFrLnRleHRDb250ZW50ID0gJ1BlYWs6IDEuMFx1MDBENyc7XG4gICAgICB0aGlzLm1ldHJpY0R1cmF0aW9uLnRleHRDb250ZW50ID0gJ0R1cmF0aW9uOiAtLSc7XG4gICAgICB0aGlzLm1ldHJpY01hc3MudGV4dENvbnRlbnQgPSAnRXN0OiAtLSc7XG4gICAgfVxuXG4gICAgaWYgKHBoYXNlID09PSAnYW5hbHl6aW5nJyAmJiBldmVudCkge1xuICAgICAgdGhpcy5hY3Rpb25QYW5lbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuYW5hbHlzaXNDb250ZW50LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5kaXNjb3ZlcnlDb250ZW50LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5wb3B1bGF0ZUNob2ljZXMobmVpZ2hib3Job29kKTtcbiAgICB9IGVsc2UgaWYgKHBoYXNlID09PSAnY2VsZWJyYXRpbmcnICYmIGV2ZW50KSB7XG4gICAgICB0aGlzLmFjdGlvblBhbmVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5hbmFseXNpc0NvbnRlbnQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmRpc2NvdmVyeUNvbnRlbnQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYWN0aW9uUGFuZWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmhpbnRCb3guY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsYXN0Q2hvaWNlTmVpZ2hib3Job29kOiBOZWlnaGJvcmhvb2RJZCB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgcG9wdWxhdGVDaG9pY2VzKG5laWdoYm9yaG9vZDogTmVpZ2hib3Job29kSWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5sYXN0Q2hvaWNlTmVpZ2hib3Job29kID09PSBuZWlnaGJvcmhvb2QgJiYgdGhpcy5jaG9pY2VHcmlkLmNoaWxkcmVuLmxlbmd0aCA+IDApIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5sYXN0Q2hvaWNlTmVpZ2hib3Job29kID0gbmVpZ2hib3Job29kO1xuICAgIHRoaXMuY2hvaWNlR3JpZC5pbm5lckhUTUwgPSAnJztcbiAgICBjb25zdCBjbGFzc2VzOiBMZW5zQ2xhc3NbXSA9XG4gICAgICBuZWlnaGJvcmhvb2QgPT09ICdnYWxhY3RpY19idWxnZSdcbiAgICAgICAgPyBbJ2VhcnRoX3JvZ3VlJywgJ2p1cGl0ZXJfcm9ndWUnXVxuICAgICAgICA6IFsnZWFydGhfcm9ndWUnLCAnanVwaXRlcl9yb2d1ZScsICdicm93bl9kd2FyZicsICdiaW5hcnlfYmxpcCddO1xuXG4gICAgZm9yIChjb25zdCBjbHMgb2YgY2xhc3Nlcykge1xuICAgICAgY29uc3QgZGVmID0gTEVOU19DTEFTU0VTW2Nsc107XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnY2hvaWNlLWJ0bic7XG4gICAgICBidG4uZGF0YXNldC5sZW5zQ2xhc3MgPSBjbHM7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYDxzcGFuIGNsYXNzPVwiY2hvaWNlLXRpdGxlXCI+JHtkZWYuc2hvcnRMYWJlbH08L3NwYW4+PHNwYW4gY2xhc3M9XCJjaG9pY2UtbWV0YVwiPiR7ZGVmLmR1cmF0aW9uSGludH08L3NwYW4+YDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uU3VibWl0R3Vlc3MoY2xzKSk7XG4gICAgICB0aGlzLmNob2ljZUdyaWQuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBzaG93SGludChtZXNzYWdlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmhpbnRCb3gudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRoaXMuaGludEJveC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIGNsZWFySGludCgpOiB2b2lkIHtcbiAgICB0aGlzLmhpbnRCb3guY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBzaG93RGlzY292ZXJ5U3VjY2VzcyhldmVudDogTGVuc2luZ0V2ZW50LCBwb2ludHNFYXJuZWQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGRlZiA9IExFTlNfQ0xBU1NFU1tldmVudC5sZW5zQ2xhc3NdO1xuICAgIHRoaXMuZGlzY292ZXJ5VGl0bGUudGV4dENvbnRlbnQgPSBgJHtkZWYubmFtZX0gQ29uZmlybWVkISAoKyR7cG9pbnRzRWFybmVkfSBwdHMpYDtcbiAgICB0aGlzLmRpc2NvdmVyeUJvZHkudGV4dENvbnRlbnQgPSBgJHtkZWYucGxhaW5EZXNjcmlwdGlvbn0gTWVhc3VyZWQgZHVyYXRpb246ICR7ZXZlbnQuZHVyYXRpb25EYXlzLnRvRml4ZWQoMSl9IGRheXMgKCR7ZXZlbnQud29ybGRNYXNzVGV4dH0pLmA7XG4gIH1cblxuICByZW5kZXJPc2NpbGxvc2NvcGUoXG4gICAgZXZlbnQ6IExlbnNpbmdFdmVudCB8IG51bGwsXG4gICAgYWxpZ25tZW50UXVhbGl0eTogbnVtYmVyLFxuICAgIHVubG9ja2VkVG9vbHM6IFRvb2xJZFtdLFxuICAgIGlkbGVUaW1lOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5vc2NpbGxvc2NvcGUucmVuZGVyKHtcbiAgICAgIGV2ZW50LFxuICAgICAgYWxpZ25tZW50UXVhbGl0eSxcbiAgICAgIHVubG9ja2VkVG9vbHMsXG4gICAgICBpZGxlVGltZSxcbiAgICB9KTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFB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QSxNQUN0QjtBQUFBLE1BQ0EsU0FBUztBQUNQLGNBQU0sVUFBVSxLQUFLO0FBQUEsTUFDdkI7QUFBQSxNQUNBLFlBQVk7QUFDVixjQUFNLFVBQVU7QUFBQSxNQUNsQjtBQUFBLE1BQ0Esa0JBQWtCO0FBQ2hCLGVBQU8sTUFBTSxnQkFBZ0I7QUFBQSxNQUMvQjtBQUFBLE1BQ0Esc0JBQXNCO0FBQ3BCLGVBQU8sTUFBTSxvQkFBb0I7QUFBQSxNQUNuQztBQUFBLE1BQ0EsWUFBWSxXQUFzQjtBQUNoQyxlQUFPLE1BQU0sWUFBWSxTQUFTO0FBQUEsTUFDcEM7QUFBQSxNQUNBLFdBQVc7QUFDVCxjQUFNLFNBQVM7QUFBQSxNQUNqQjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsWUFBVSxFQUFFLE1BQU0sQ0FBQyxRQUFRO0FBQ3pCLFlBQVEsTUFBTSw2Q0FBNkMsR0FBRztBQUFBLEVBQ2hFLENBQUM7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAianVwTWFzc2VzIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
