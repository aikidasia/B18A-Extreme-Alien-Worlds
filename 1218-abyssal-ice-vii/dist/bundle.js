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

  // ../tmp/pf-build-phaser-shim-3g4aJd/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-3g4aJd/phaser-global-shim.cjs"(exports, module) {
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
  var AbyssalAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.65,
        muteStorageKey: "abyssal_ice_vii_muted",
        defaultSfxMinGapMs: 70
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/abyssal_bgm.mp3",
        sonar: "assets/audio/sonar_ping.wav",
        click: "assets/audio/ui_click.wav",
        crystal: "assets/audio/crystal_chime.wav",
        collect: "assets/audio/sample_collect.wav",
        balance: "assets/audio/balance_chime.wav",
        tool: "assets/audio/tool_deploy.wav",
        alert: "assets/audio/alert_pressure.wav"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 900 });
      }
    }
    play(key, rate = 1) {
      this.manager.playSfx(key, { rate, jitter: 0.04 });
    }
    toggleMute() {
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/content.ts
  var TUTORIAL_STEPS = [
    {
      title: "Welcome to a 1,000-km Water World!",
      body: "Earth is only 0.02% water by mass. This rocky exoplanet is 10% water \u2014 creating a global ocean 1,000 km deep! Your mission is to pilot the research probe down to the seafloor and test whether life-essential phosphorus can escape the crushing depths.",
      hint: "Click Next to learn how to pilot your deep-ocean probe."
    },
    {
      title: "Pilot Your High-Pressure Probe",
      body: "Dive deeper into the ocean column using W / S, Up / Down arrow keys, or the on-screen DIVE and ASCEND buttons. Watch the glowing sapphire waters darken as pressure climbs toward 10 Gigapascals (GPa)!",
      hint: "Try diving down to collect glowing golden-emerald Phosphorus Nodes."
    },
    {
      title: "Read the Live P-T Phase Diagram",
      body: "Check the Pressure-Temperature (P-T) chart on the right. The pulsing dot tracks your probe in real time. At extreme pressure, even scorching-hot water freezes solid into exotic cubic Ice VII!",
      hint: "Adjust the Water Mass % and Internal Heat Flux sliders anytime to see the P-T curve shift."
    },
    {
      title: "Balance the Phosphorus Fulcrum",
      body: "Exotic Ice VII can seal mineral nutrients away from the ocean above. Use your unlockable Geophysics Tools (keys 1\u20134) to log samples, scan ice thickness, sample hydrothermal plumes, and trigger ice convection to balance the Phosphorus Scale!",
      hint: "Click Start Exploring to begin your expedition!"
    }
  ];
  var TOOLS = [
    {
      id: "pt_probe",
      name: "P-T Phase Probe",
      shortName: "P-T Probe",
      keyHint: "1",
      unlockXp: 0,
      icon: "\u{1F321}\uFE0F",
      summary: "Logs exact Pressure (GPa) & Temperature (K) at your current depth (+20 XP).",
      realWorldRole: "Deep-sea CTD (Conductivity-Temperature-Depth) sensors used on oceanography landers."
    },
    {
      id: "seismic_scanner",
      name: "Seismic Ice Scanner",
      shortName: "Ice Scanner",
      keyHint: "2",
      unlockXp: 60,
      icon: "\u{1F4E1}",
      summary: "Fires an acoustic sonar wave to measure Ice VI/VII thickness and reveal hidden phosphorus (+25 XP).",
      realWorldRole: "Ice-penetrating radar & seismometers planned for icy ocean moon missions."
    },
    {
      id: "plume_sampler",
      name: "Hydrothermal Plume Sampler",
      shortName: "Plume Sampler",
      keyHint: "3",
      unlockXp: 140,
      icon: "\u{1F9EA}",
      summary: "Captures hot mineral plumes from vents & deep water to boost Phosphorus Supply (+30 XP).",
      realWorldRole: "Titanium isobaric fluid samplers deployed by deep submersibles at black smokers."
    },
    {
      id: "convection_modeler",
      name: "Convection-Current Modeler",
      shortName: "Convection Sim",
      keyHint: "4",
      unlockXp: 240,
      icon: "\u{1F300}",
      summary: "Toggles solid-state ice convection & salty brine channels through Ice VII to deliver nutrients upward!",
      realWorldRole: "Supercomputer planetary interior models testing nutrient transport on ocean exoplanets."
    }
  ];
  var CONCEPTS = {
    water_world: {
      id: "water_world",
      title: "What Is a Water World?",
      badge: "PLANETARY SCALE",
      plainDefinition: "A Water World is a rocky planet with far more water than Earth \u2014 around 10% of its total mass instead of Earth\u2019s tiny 0.02%.",
      scienceDetail: "With 500\xD7 more water by mass, oceans drown every mountain and plunge hundreds of kilometers deep with zero dry continents.",
      realWorldLink: "Astronomers study exoplanets like Kepler-138 d and GJ 1214 b to learn how deep water oceans behave across the galaxy."
    },
    gigapascal: {
      id: "gigapascal",
      title: "Crushing Pressure: Gigapascals (GPa)",
      badge: "PHYSICS UNIT",
      plainDefinition: "A Gigapascal (GPa) is a giant unit of pressure. Just 1 GPa equals nearly 10,000 times Earth\u2019s air pressure at sea level!",
      scienceDetail: "That is about 10\xD7 stronger than the bottom of Earth\u2019s deepest Mariana Trench. Every 100 km you dive adds roughly 1 GPa of squeezing force.",
      realWorldLink: "Scientists recreate multi-GPa pressures in labs using Diamond Anvil Cells that squeeze tiny water droplets between two diamonds."
    },
    ice_vi: {
      id: "ice_vi",
      title: "High-Pressure Ice VI",
      badge: "PHASE TRANSITION",
      plainDefinition: "Normal freezer ice (Ice Ih) floats because its molecules are spaced out. Above 0.63 GPa, pressure packs water molecules tightly into denser Ice VI that sinks!",
      scienceDetail: "Even when deep water is warmer than a summer day, crushing pressure forces molecules to lock into a dense crystal lattice.",
      realWorldLink: "Ice VI is believed to form inside massive icy moons like Jupiter\u2019s Ganymede and Saturn\u2019s Titan."
    },
    ice_vii: {
      id: "ice_vii",
      title: "Exotic Ice VII \u2014 Hot, Rock-Hard Ice",
      badge: "EXOTIC CRYSTAL",
      plainDefinition: "Above 2.2 GPa, water freezes into exotic Ice VII: a super-dense cubic crystal lattice that stays solid even above 300 \xB0C (570 \xB0F)!",
      scienceDetail: "Instead of melting from heat, the immense weight of a 1,000-km ocean locks the seafloor under hundreds of kilometers of shimmering cubic ice.",
      realWorldLink: "Real Ice VII was discovered trapped inside natural diamonds forged deep inside Earth\u2019s mantle!"
    },
    phosphorus_cycle: {
      id: "phosphorus_cycle",
      title: "The Phosphorus Cycle & Balance Fulcrum",
      badge: "ASTROBIOLOGY",
      plainDefinition: "Phosphorus is an essential building block for DNA and cell energy. On Earth, rain washes phosphorus off rocky continents into the sea.",
      scienceDetail: "On a water world with no continents and a thick Ice VII seafloor, phosphorus can get trapped in the rock below \u2014 starving life above unless plumes or convection lift it up.",
      realWorldLink: "Astrobiologists use nutrient-balance models to figure out which ocean exoplanets can support living ecosystems."
    },
    hydrothermal_plume: {
      id: "hydrothermal_plume",
      title: "Hydrothermal Vents & Mineral Plumes",
      badge: "DEEP GEOLOGY",
      plainDefinition: "Hydrothermal vents are underwater hot springs heated by a planet\u2019s rocky core, shooting clouds of dissolved minerals upward.",
      scienceDetail: "If a water world\u2019s interior is hot enough, superheated mineral plumes can melt local pockets at the base of the ice and carry phosphorus toward the liquid ocean.",
      realWorldLink: "On Earth, deep-sea hydrothermal vents support thriving ecosystems completely without sunlight."
    },
    ice_convection: {
      id: "ice_convection",
      title: "Solid-State Ice Convection & Brine Plumes",
      badge: "PLANETARY ENGINE",
      plainDefinition: "Even solid rock-hard ice can slowly flow over millions of years like warm taffy! Warm Ice VII rises while cooler ice sinks.",
      scienceDetail: "Combined with salty brine channels, solid-state convection can ferry trapped phosphorus from the rocky core up through the Ice VII mantle to the liquid ocean!",
      realWorldLink: "Geophysicists model ice convection to predict habitability on Europa, Enceladus, and distant ocean exoplanets."
    }
  };
  var SCENARIOS = [
    {
      id: "classic_water_world",
      name: "10% Water World (1,000 km)",
      waterMassPct: 10,
      heatFlux: 1,
      description: "Deep 1,000-km ocean with a thick exotic Ice VII seafloor barrier locking nutrients away."
    },
    {
      id: "hot_plume_world",
      name: "High-Heat Hydrothermal World",
      waterMassPct: 10,
      heatFlux: 2.1,
      description: "Strong internal core heat thins the Ice VII barrier and fuels powerful mineral plumes."
    },
    {
      id: "super_ocean",
      name: "15% Super-Ocean (1,450 km)",
      waterMassPct: 15,
      heatFlux: 0.9,
      description: "Extreme crushing pressures up to 14+ GPa with a massive Ice VII crystal mantle."
    },
    {
      id: "earth_reference",
      name: "Earth Reference (0.02% H\u2082O)",
      waterMassPct: 0.02,
      heatFlux: 1,
      description: "Compare with Earth: only 11 km deep (~0.1 GPa), zero exotic ice, free rock-water nutrient cycling!"
    }
  ];

  // src/science.ts
  function getMaxDepthKm(waterMassPct) {
    const clamped = Math.max(0.02, Math.min(15, waterMassPct));
    if (clamped <= 0.1) {
      return Math.round(11 + (clamped - 0.02) * 1100);
    }
    return Math.round(100 + clamped * 90);
  }
  function getPressureGPa(depthKm) {
    const z = Math.max(0, depthKm);
    const densityFactor = 1 + 18e-5 * z;
    const p = 1e-4 + z / 100 * 0.85 * densityFactor;
    return Math.min(14.5, Number(p.toFixed(4)));
  }
  function getTemperatureK(depthKm, heatFlux, maxDepthKm) {
    const z = Math.max(0, depthKm);
    const frac = maxDepthKm > 0 ? Math.min(1, z / maxDepthKm) : 0;
    const surfaceK = 280 + (heatFlux - 1) * 14;
    const adiabaticRise = 16 * Math.log1p(z / 25);
    const coreGradient = frac * frac * (135 * heatFlux) + frac * (46 * heatFlux);
    return Math.round(surfaceK + adiabaticRise + coreGradient);
  }
  function iceVIMeltTempK(pressureGPa) {
    return 273 + (pressureGPa - 0.63) * 52;
  }
  function iceVIIMeltTempK(pressureGPa) {
    if (pressureGPa < 2.2) return 0;
    return 355 + Math.pow(pressureGPa - 2.2, 0.86) * 46;
  }
  function getWaterPhase(pressureGPa, tempK) {
    if (pressureGPa < 0.21 && tempK <= 273.15 - pressureGPa * 105) {
      return "Ice Ih";
    }
    if (pressureGPa >= 2.2 && tempK <= iceVIIMeltTempK(pressureGPa)) {
      return "Ice VII";
    }
    if (pressureGPa >= 0.63 && pressureGPa < 2.2 && tempK <= iceVIMeltTempK(pressureGPa)) {
      return "Ice VI";
    }
    return "Liquid Water";
  }
  function getZoneName(depthKm, maxDepthKm, phase) {
    if (phase === "Ice VII") return "Exotic Ice VII Mantle";
    if (phase === "Ice VI") return "High-Pressure Ice VI Shelf";
    if (phase === "Ice Ih") return "Surface Ice Cap (Ice Ih)";
    if (depthKm <= Math.min(25, maxDepthKm * 0.1)) return "Sunlit Surface Ocean";
    if (depthKm <= Math.min(120, maxDepthKm * 0.35)) return "Sapphire Twilight Zone";
    return "Crushing Abyssal Liquid";
  }
  function sampleAtDepth(depthKm, params) {
    const maxDepthKm = getMaxDepthKm(params.waterMassPct);
    const clampedDepth = Math.max(0, Math.min(maxDepthKm, depthKm));
    const pressureGPa = getPressureGPa(clampedDepth);
    const tempK = getTemperatureK(clampedDepth, params.heatFlux, maxDepthKm);
    const tempC = Math.round(tempK - 273.15);
    const phase = getWaterPhase(pressureGPa, tempK);
    const zoneName = getZoneName(clampedDepth, maxDepthKm, phase);
    return {
      depthKm: clampedDepth,
      pressureGPa,
      tempK,
      tempC,
      phase,
      zoneName
    };
  }
  function measureIceBarrier(params) {
    const maxDepthKm = getMaxDepthKm(params.waterMassPct);
    const steps = 80;
    let firstIceKm = -1;
    let lastIceKm = -1;
    for (let i = 0; i <= steps; i++) {
      const z = i / steps * maxDepthKm;
      const p = getPressureGPa(z);
      const t = getTemperatureK(z, params.heatFlux, maxDepthKm);
      const phase = getWaterPhase(p, t);
      if (phase === "Ice VI" || phase === "Ice VII") {
        if (firstIceKm < 0) firstIceKm = z;
        lastIceKm = z;
      }
    }
    if (firstIceKm < 0) {
      return { iceTopKm: maxDepthKm, iceThicknessKm: 0, maxDepthKm };
    }
    return {
      iceTopKm: Math.round(firstIceKm),
      iceThicknessKm: Math.max(0, Math.round(lastIceKm - firstIceKm)),
      maxDepthKm
    };
  }
  function computeBalanceState(params, samplesLogged, plumesSampled) {
    const { iceTopKm, iceThicknessKm, maxDepthKm } = measureIceBarrier(params);
    const thicknessRatio = maxDepthKm > 0 ? iceThicknessKm / Math.max(200, maxDepthKm) : 0;
    let iceLockup = Math.round(Math.min(95, thicknessRatio * 108));
    if (iceThicknessKm <= 5) {
      iceLockup = 6;
    }
    if (params.heatFlux > 1.4 && iceThicknessKm > 0) {
      iceLockup = Math.max(15, Math.round(iceLockup - (params.heatFlux - 1.4) * 18));
    }
    let phosphorusSupply = 18;
    if (iceThicknessKm <= 5) {
      phosphorusSupply += 56;
    } else {
      phosphorusSupply += Math.round((params.heatFlux - 0.5) * 16);
    }
    phosphorusSupply += Math.min(20, samplesLogged * 4);
    phosphorusSupply += Math.min(24, plumesSampled * 8);
    if (params.convectionActive) {
      phosphorusSupply += 28;
    }
    phosphorusSupply = Math.max(5, Math.min(100, phosphorusSupply));
    const diff = phosphorusSupply - iceLockup;
    const tiltDeg = Math.max(-22, Math.min(22, diff * 0.42));
    let status = "LOCKED OUT";
    if (diff >= -6) {
      status = "BALANCED & HABITABLE";
    } else if (diff >= -22) {
      status = "MARGINAL";
    }
    return {
      iceLockup,
      phosphorusSupply,
      tiltDeg,
      status,
      iceThicknessKm,
      iceTopKm
    };
  }

  // src/scenes/OceanScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var OceanScene = class extends import_phaser.default.Scene {
    callbacks;
    params = {
      waterMassPct: 10,
      heatFlux: 1,
      convectionActive: false
    };
    depthKm = 18;
    targetDepthKm = null;
    probeOffsetX = 0;
    // -1 to 1
    diveInput = 0;
    // -1 up, 0 idle, +1 down
    externalDiveInput = 0;
    // from on-screen buttons
    paused = false;
    simTime = 0;
    lastPhase = "Liquid Water";
    // Visual layers
    bgGraphics;
    backdropImage;
    latticeGraphics;
    iceClusters = [];
    vents = [];
    collectibles = [];
    probe;
    probeLight;
    vfxGraphics;
    rulerGraphics;
    rulerLabels = [];
    zoneBannerText;
    particles = [];
    plumeParticles = [];
    sonarRings = [];
    cursors;
    keyW;
    keyS;
    keyA;
    keyD;
    pointerDragging = false;
    dragStartY = 0;
    dragStartDepth = 0;
    constructor() {
      super("OceanScene");
    }
    setCallbacks(cb) {
      this.callbacks = cb;
    }
    preload() {
      this.load.image("backdrop", "assets/backgrounds/abyssal_backdrop.png");
      this.load.image("probe", "assets/sprites/probe.png");
      this.load.image("ice_vii", "assets/sprites/ice_vii_cluster.png");
      this.load.image("vent", "assets/sprites/hydrothermal_vent.png");
      this.load.image("phosphorus", "assets/sprites/phosphorus_node.png");
    }
    create() {
      this.simTime = 0;
      this.paused = false;
      this.pointerDragging = false;
      this.dragStartY = 0;
      this.dragStartDepth = 0;
      this.sonarRings = [];
      this.iceClusters = [];
      this.vents = [];
      this.collectibles = [];
      this.rulerLabels = [];
      this.bgGraphics = this.add.graphics().setDepth(0);
      this.backdropImage = this.add.image(0, 0, "backdrop").setOrigin(0.5, 0).setDepth(1).setAlpha(0.68);
      this.latticeGraphics = this.add.graphics().setDepth(2);
      for (let i = 0; i < 6; i++) {
        const crystal = this.add.image(0, 0, "ice_vii").setOrigin(0.5, 1).setDepth(4).setAlpha(0.92);
        if (i % 2 === 1) crystal.setFlipX(true);
        this.iceClusters.push(crystal);
      }
      for (let i = 0; i < 3; i++) {
        const vent = this.add.image(0, 0, "vent").setOrigin(0.5, 1).setDepth(5);
        if (i === 1) vent.setFlipX(true);
        this.vents.push(vent);
      }
      const nodeSpecs = [
        { depthFrac: 0.14, xFrac: 0.36 },
        { depthFrac: 0.28, xFrac: 0.56 },
        { depthFrac: 0.44, xFrac: 0.42 },
        { depthFrac: 0.62, xFrac: 0.54 },
        { depthFrac: 0.78, xFrac: 0.39 },
        { depthFrac: 0.91, xFrac: 0.5 }
      ];
      nodeSpecs.forEach((spec, idx) => {
        const glow = this.add.circle(0, 0, 26, 3462041, 0.24).setDepth(6);
        const sprite = this.add.image(0, 0, "phosphorus").setDepth(7).setScale(0.24);
        this.collectibles.push({
          id: idx,
          sprite,
          glow,
          depthFrac: spec.depthFrac,
          xFrac: spec.xFrac,
          collected: false,
          bobPhase: idx * 1.15,
          revealed: idx < 4
        });
      });
      this.probeLight = this.add.graphics().setDepth(8);
      this.probe = this.add.image(0, 0, "probe").setDepth(9).setScale(0.25);
      this.vfxGraphics = this.add.graphics().setDepth(10);
      this.rulerGraphics = this.add.graphics().setDepth(11);
      for (let i = 0; i < 6; i++) {
        const label = this.add.text(14, 0, "", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "11px",
          color: "#93c5fd",
          stroke: "#020b18",
          strokeThickness: 3
        }).setDepth(12);
        this.rulerLabels.push(label);
      }
      this.zoneBannerText = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#bae6fd",
        stroke: "#020b18",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(12);
      this.particles = Array.from({ length: 48 }, () => ({
        xFrac: Math.random(),
        yFrac: Math.random(),
        speedY: -8e-3 - Math.random() * 0.018,
        driftPhase: Math.random() * Math.PI * 2,
        radius: 1.4 + Math.random() * 2.6,
        color: Math.random() > 0.35 ? 3718648 : 3462041,
        alpha: 0.25 + Math.random() * 0.55
      }));
      this.plumeParticles = Array.from({ length: 34 }, () => ({
        xFrac: 0.26 + Math.random() * 0.44,
        yFrac: Math.random(),
        speedY: -0.055 - Math.random() * 0.06,
        driftPhase: Math.random() * Math.PI * 2,
        radius: 2 + Math.random() * 3.5,
        color: Math.random() > 0.4 ? 16498468 : 3003583,
        alpha: 0.35 + Math.random() * 0.45
      }));
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keyW = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W);
        this.keyS = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S);
        this.keyA = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A);
        this.keyD = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D);
      }
      this.input.on("pointerdown", (pointer) => {
        this.pointerDragging = true;
        this.dragStartY = pointer.y;
        this.dragStartDepth = this.depthKm;
        this.targetDepthKm = null;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.pointerDragging || this.paused) return;
        const dy = pointer.y - this.dragStartY;
        const maxD = getMaxDepthKm(this.params.waterMassPct);
        const kmPerPx = maxD / Math.max(260, this.scale.height * 0.72);
        this.depthKm = import_phaser.default.Math.Clamp(this.dragStartDepth + dy * kmPerPx, 0, maxD);
      });
      this.input.on("pointerup", () => {
        this.pointerDragging = false;
      });
      const onResize = () => this.layoutAndDraw();
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
      this.layoutAndDraw();
      this.callbacks?.onReady();
    }
    setParams(next) {
      this.params = { ...next };
      const maxD = getMaxDepthKm(this.params.waterMassPct);
      this.depthKm = import_phaser.default.Math.Clamp(this.depthKm, 0, maxD);
      this.layoutAndDraw();
    }
    setDepth(km) {
      const maxD = getMaxDepthKm(this.params.waterMassPct);
      this.depthKm = import_phaser.default.Math.Clamp(km, 0, maxD);
      this.targetDepthKm = null;
    }
    getDepth() {
      return this.depthKm;
    }
    setExternalDiveInput(dir) {
      this.externalDiveInput = dir;
    }
    setPaused(p) {
      this.paused = p;
    }
    triggerToolEffect(tool) {
      const colorMap = {
        pt_probe: 3733759,
        seismic_scanner: 6333946,
        plume_sampler: 16498468,
        convection_modeler: 3462041
      };
      this.sonarRings.push({
        x: this.probe.x,
        y: this.probe.y,
        radius: 18,
        maxRadius: tool === "seismic_scanner" ? 320 : 190,
        alpha: 0.95,
        color: colorMap[tool]
      });
      if (tool === "seismic_scanner") {
        for (const item of this.collectibles) {
          item.revealed = true;
        }
      }
    }
    resetCollectibles() {
      for (let i = 0; i < this.collectibles.length; i++) {
        this.collectibles[i].collected = false;
        this.collectibles[i].revealed = i < 4;
      }
    }
    update(_time, deltaMs) {
      const dt = Math.min(0.05, deltaMs / 1e3);
      this.simStep(dt);
    }
    simStep(dt) {
      this.simTime += dt;
      const maxD = getMaxDepthKm(this.params.waterMassPct);
      if (!this.paused) {
        let vertical = this.externalDiveInput;
        let horiz = 0;
        if (this.cursors?.up.isDown || this.keyW?.isDown) vertical -= 1;
        if (this.cursors?.down.isDown || this.keyS?.isDown) vertical += 1;
        if (this.cursors?.left.isDown || this.keyA?.isDown) horiz -= 1;
        if (this.cursors?.right.isDown || this.keyD?.isDown) horiz += 1;
        const pads = navigator.getGamepads ? navigator.getGamepads() : [];
        const pad = pads[0];
        if (pad) {
          if (Math.abs(pad.axes[1]) > 0.2) vertical += pad.axes[1];
          if (Math.abs(pad.axes[0]) > 0.2) horiz += pad.axes[0];
        }
        this.diveInput = import_phaser.default.Math.Clamp(vertical, -1, 1);
        const speedKmPerSec = Math.max(24, maxD * 0.24);
        if (Math.abs(this.diveInput) > 0.05) {
          this.targetDepthKm = null;
          this.depthKm = import_phaser.default.Math.Clamp(this.depthKm + this.diveInput * speedKmPerSec * dt, 0, maxD);
        } else if (this.targetDepthKm !== null) {
          const diff = this.targetDepthKm - this.depthKm;
          this.depthKm += diff * Math.min(1, dt * 5);
          if (Math.abs(diff) < 0.5) this.targetDepthKm = null;
        }
        if (Math.abs(horiz) > 0.05) {
          this.probeOffsetX = import_phaser.default.Math.Clamp(this.probeOffsetX + horiz * 1.15 * dt, -0.75, 0.75);
          this.probe.setFlipX(horiz < 0);
        }
      }
      for (const p of this.particles) {
        p.yFrac += p.speedY * dt;
        if (p.yFrac < 0) p.yFrac += 1;
      }
      const plumeBoost = this.params.convectionActive ? 1.85 : this.params.heatFlux;
      for (const p of this.plumeParticles) {
        p.yFrac += p.speedY * plumeBoost * dt;
        if (p.yFrac < 0) {
          p.yFrac = 1;
          p.xFrac = 0.26 + Math.random() * 0.44;
        }
      }
      for (let i = this.sonarRings.length - 1; i >= 0; i--) {
        const r = this.sonarRings[i];
        r.radius += 260 * dt;
        r.alpha = Math.max(0, 1 - r.radius / r.maxRadius);
        if (r.radius >= r.maxRadius) {
          this.sonarRings.splice(i, 1);
        }
      }
      this.layoutAndDraw();
      for (const item of this.collectibles) {
        if (item.collected || !item.revealed) continue;
        const dist = import_phaser.default.Math.Distance.Between(this.probe.x, this.probe.y, item.sprite.x, item.sprite.y);
        if (dist < 56) {
          item.collected = true;
          this.sonarRings.push({
            x: item.sprite.x,
            y: item.sprite.y,
            radius: 10,
            maxRadius: 95,
            alpha: 0.9,
            color: 3462041
          });
          this.callbacks?.onCollectPhosphorus(this.depthKm);
        }
      }
      const sample = sampleAtDepth(this.depthKm, this.params);
      if (sample.phase !== this.lastPhase) {
        this.lastPhase = sample.phase;
        this.callbacks?.onPhaseChanged(sample.phase, this.depthKm);
      }
      this.callbacks?.onTelemetry(sample, this.probe.x, this.probe.y);
    }
    layoutAndDraw() {
      const w = this.scale.width;
      const h = this.scale.height;
      if (w <= 0 || h <= 0) return;
      const isDesktop = w >= 860;
      const playLeft = isDesktop ? 52 : 34;
      const playRight = isDesktop ? w - 332 : w - 16;
      const playCenterX = (playLeft + playRight) * 0.5;
      const playW = Math.max(220, playRight - playLeft);
      const topMargin = isDesktop ? 98 : 84;
      const bottomMargin = isDesktop ? 92 : 126;
      const colH = Math.max(220, h - topMargin - bottomMargin);
      const maxD = getMaxDepthKm(this.params.waterMassPct);
      const { iceTopKm, iceThicknessKm } = measureIceBarrier(this.params);
      const depthFrac = maxD > 0 ? this.depthKm / maxD : 0;
      this.bgGraphics.clear();
      const bands = 24;
      for (let i = 0; i < bands; i++) {
        const t0 = i / bands;
        const y0 = i / bands * h;
        const bh = Math.ceil(h / bands) + 1;
        const r = Math.round(import_phaser.default.Math.Linear(8, 3, t0));
        const g = Math.round(import_phaser.default.Math.Linear(76, 14, Math.pow(t0, 0.72)));
        const b = Math.round(import_phaser.default.Math.Linear(145, 42, Math.pow(t0, 0.85)));
        const color = r << 16 | g << 8 | b;
        this.bgGraphics.fillStyle(color, 1);
        this.bgGraphics.fillRect(0, y0, w, bh);
      }
      const bgScale = Math.max(w / 2048, h * 0.58 / 1024);
      this.backdropImage.setPosition(w * 0.5, -depthFrac * h * 0.18).setScale(bgScale).setAlpha(Math.max(0.16, 0.72 - depthFrac * 0.45));
      const iceTopY = topMargin + iceTopKm / Math.max(1, maxD) * colH;
      const coreY = topMargin + colH;
      this.latticeGraphics.clear();
      if (iceThicknessKm > 5) {
        this.latticeGraphics.fillStyle(1982639, 0.24);
        this.latticeGraphics.fillRect(0, iceTopY, w, Math.max(0, coreY - iceTopY));
        const step = 44;
        this.latticeGraphics.lineStyle(1, 3718648, 0.16 + 0.06 * Math.sin(this.simTime * 2));
        for (let y = iceTopY; y < coreY; y += step) {
          this.latticeGraphics.beginPath();
          this.latticeGraphics.moveTo(0, y);
          this.latticeGraphics.lineTo(w, y);
          this.latticeGraphics.strokePath();
        }
        for (let x = playLeft; x < playRight; x += step) {
          this.latticeGraphics.beginPath();
          this.latticeGraphics.moveTo(x, iceTopY);
          this.latticeGraphics.lineTo(x, coreY);
          this.latticeGraphics.strokePath();
        }
        this.latticeGraphics.lineStyle(2, 8246268, 0.75);
        this.latticeGraphics.beginPath();
        this.latticeGraphics.moveTo(playLeft, iceTopY);
        this.latticeGraphics.lineTo(playRight, iceTopY);
        this.latticeGraphics.strokePath();
      }
      this.latticeGraphics.fillStyle(2036763, 0.92);
      this.latticeGraphics.fillRect(0, coreY, w, h - coreY);
      this.latticeGraphics.lineStyle(3, 16096779, 0.65);
      this.latticeGraphics.beginPath();
      this.latticeGraphics.moveTo(0, coreY);
      this.latticeGraphics.lineTo(w, coreY);
      this.latticeGraphics.strokePath();
      if (this.params.convectionActive && iceThicknessKm > 5) {
        for (let c = 0; c < 3; c++) {
          const cx = playLeft + playW * (0.24 + c * 0.26);
          const wave = Math.sin(this.simTime * 2.2 + c) * 14;
          this.latticeGraphics.lineStyle(10, 3462041, 0.16);
          this.latticeGraphics.beginPath();
          this.latticeGraphics.moveTo(cx, coreY);
          this.latticeGraphics.lineTo(cx + wave, (coreY + iceTopY) * 0.5);
          this.latticeGraphics.lineTo(cx - wave * 0.6, iceTopY - 24);
          this.latticeGraphics.strokePath();
          this.latticeGraphics.lineStyle(3, 6220500, 0.58);
          this.latticeGraphics.beginPath();
          this.latticeGraphics.moveTo(cx, coreY);
          this.latticeGraphics.lineTo(cx + wave, (coreY + iceTopY) * 0.5);
          this.latticeGraphics.lineTo(cx - wave * 0.6, iceTopY - 24);
          this.latticeGraphics.strokePath();
        }
      }
      const showIce = iceThicknessKm > 5;
      const iceScale = import_phaser.default.Math.Clamp((coreY - iceTopY) / 420, 0.16, 0.42);
      this.iceClusters.forEach((crystal, idx) => {
        crystal.setVisible(showIce);
        if (!showIce) return;
        const xFrac = (idx + 0.5) / this.iceClusters.length;
        const cx = playLeft + playW * xFrac;
        crystal.setPosition(cx, coreY + 8);
        crystal.setScale(iceScale * (0.85 + idx % 3 * 0.14));
        crystal.setAlpha(0.74 + 0.12 * Math.sin(this.simTime * 1.6 + idx));
      });
      const ventScale = isDesktop ? 0.26 : 0.2;
      this.vents.forEach((vent, idx) => {
        const cx = playLeft + playW * (0.24 + idx * 0.26);
        vent.setPosition(cx, coreY + 12);
        vent.setScale(ventScale * (0.9 + idx % 2 * 0.15));
      });
      for (const item of this.collectibles) {
        const visible = !item.collected && item.revealed;
        item.sprite.setVisible(visible);
        item.glow.setVisible(visible);
        if (!visible) continue;
        const nx = playLeft + playW * item.xFrac;
        const ny = topMargin + item.depthFrac * colH + Math.sin(this.simTime * 2.4 + item.bobPhase) * 6;
        item.sprite.setPosition(nx, ny).setScale(isDesktop ? 0.22 : 0.18);
        item.glow.setPosition(nx, ny).setScale(0.9 + 0.18 * Math.sin(this.simTime * 3.2 + item.bobPhase));
      }
      const probeX = playCenterX + this.probeOffsetX * (playW * 0.34);
      const probeY = topMargin + depthFrac * colH + Math.sin(this.simTime * 2.8) * 3;
      const probeScale = isDesktop ? 0.23 : 0.19;
      this.probe.setPosition(probeX, probeY).setScale(probeScale);
      this.probeLight.clear();
      const dir = this.probe.flipX ? -1 : 1;
      const noseX = probeX + dir * 32;
      const noseY = probeY + 2;
      this.probeLight.fillStyle(16707722, 0.13);
      this.probeLight.fillTriangle(
        noseX,
        noseY,
        noseX + dir * 165,
        noseY - 52,
        noseX + dir * 165,
        noseY + 52
      );
      this.vfxGraphics.clear();
      for (const p of this.particles) {
        const px = playLeft + p.xFrac * playW + Math.sin(this.simTime + p.driftPhase) * 8;
        const py = topMargin + p.yFrac * colH;
        this.vfxGraphics.fillStyle(p.color, p.alpha);
        this.vfxGraphics.fillCircle(px, py, p.radius);
      }
      const plumeTopY = this.params.convectionActive || !showIce ? topMargin + colH * 0.12 : iceTopY - 12;
      for (const p of this.plumeParticles) {
        const px = playLeft + p.xFrac * playW + Math.sin(this.simTime * 2.5 + p.driftPhase) * 10;
        const py = import_phaser.default.Math.Linear(plumeTopY, coreY - 10, p.yFrac);
        const fade = Math.sin(p.yFrac * Math.PI);
        this.vfxGraphics.fillStyle(p.color, p.alpha * fade);
        this.vfxGraphics.fillCircle(px, py, p.radius);
      }
      for (const r of this.sonarRings) {
        this.vfxGraphics.lineStyle(2.5, r.color, r.alpha);
        this.vfxGraphics.strokeCircle(r.x, r.y, r.radius);
      }
      this.rulerGraphics.clear();
      const rulerX = isDesktop ? 42 : 26;
      this.rulerGraphics.lineStyle(1.5, 3718648, 0.4);
      this.rulerGraphics.beginPath();
      this.rulerGraphics.moveTo(rulerX, topMargin);
      this.rulerGraphics.lineTo(rulerX, coreY);
      this.rulerGraphics.strokePath();
      for (let i = 0; i < this.rulerLabels.length; i++) {
        const frac = i / (this.rulerLabels.length - 1);
        const y = topMargin + frac * colH;
        const kmVal = Math.round(frac * maxD);
        this.rulerGraphics.lineStyle(1.5, 8246268, 0.65);
        this.rulerGraphics.beginPath();
        this.rulerGraphics.moveTo(rulerX - 5, y);
        this.rulerGraphics.lineTo(rulerX + 5, y);
        this.rulerGraphics.strokePath();
        this.rulerLabels[i].setPosition(6, y - 7).setText(`${kmVal}km`).setVisible(isDesktop || i % 2 === 0);
      }
      const sample = sampleAtDepth(this.depthKm, this.params);
      this.zoneBannerText.setPosition(playCenterX, topMargin - 16).setText(`${sample.zoneName.toUpperCase()}  \u2022  ${Math.round(sample.depthKm)} KM`);
    }
  };

  // src/phaseDiagram.ts
  var MIN_T = 240;
  var MAX_T = 700;
  var MIN_P = 0;
  var MAX_P = 11;
  var PhaseDiagramRenderer = class {
    canvas;
    ctx;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not acquire 2D context for P-T Phase Diagram");
      this.ctx = ctx;
    }
    render(sample, params, timeSec) {
      const rect = this.canvas.getBoundingClientRect();
      const cssW = Math.max(200, Math.round(rect.width || 270));
      const cssH = Math.max(130, Math.round(rect.height || 168));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (this.canvas.width !== Math.round(cssW * dpr) || this.canvas.height !== Math.round(cssH * dpr)) {
        this.canvas.width = Math.round(cssW * dpr);
        this.canvas.height = Math.round(cssH * dpr);
      }
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(dpr, dpr);
      const padL = 36;
      const padR = 10;
      const padT = 12;
      const padB = 26;
      const plotW = cssW - padL - padR;
      const plotH = cssH - padT - padB;
      const mapT = (tK) => {
        const u = (Math.max(MIN_T, Math.min(MAX_T, tK)) - MIN_T) / (MAX_T - MIN_T);
        return padL + u * plotW;
      };
      const mapP = (pGPa) => {
        const v = (Math.max(MIN_P, Math.min(MAX_P, pGPa)) - MIN_P) / (MAX_P - MIN_P);
        return padT + plotH - v * plotH;
      };
      ctx.fillStyle = "#071429";
      ctx.fillRect(0, 0, cssW, cssH);
      const liqGrad = ctx.createLinearGradient(padL, padT, padL + plotW, padT + plotH);
      liqGrad.addColorStop(0, "rgba(14, 116, 174, 0.42)");
      liqGrad.addColorStop(1, "rgba(8, 56, 112, 0.55)");
      ctx.fillStyle = liqGrad;
      ctx.fillRect(padL, padT, plotW, plotH);
      ctx.beginPath();
      ctx.moveTo(mapT(MIN_T), mapP(0));
      ctx.lineTo(mapT(273.15), mapP(0));
      ctx.lineTo(mapT(251), mapP(0.21));
      ctx.lineTo(mapT(MIN_T), mapP(0.21));
      ctx.closePath();
      ctx.fillStyle = "rgba(186, 230, 253, 0.45)";
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(mapT(MIN_T), mapP(0.63));
      for (let i = 0; i <= 16; i++) {
        const p = 0.63 + i / 16 * (2.2 - 0.63);
        ctx.lineTo(mapT(iceVIMeltTempK(p)), mapP(p));
      }
      ctx.lineTo(mapT(MIN_T), mapP(2.2));
      ctx.closePath();
      ctx.fillStyle = "rgba(99, 179, 237, 0.42)";
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(mapT(MIN_T), mapP(2.2));
      for (let i = 0; i <= 32; i++) {
        const p = 2.2 + i / 32 * (MAX_P - 2.2);
        ctx.lineTo(mapT(iceVIIMeltTempK(p)), mapP(p));
      }
      ctx.lineTo(mapT(MIN_T), mapP(MAX_P));
      ctx.closePath();
      const ice7Grad = ctx.createLinearGradient(padL, padT, padL + plotW * 0.7, padT + plotH);
      ice7Grad.addColorStop(0, "rgba(56, 189, 248, 0.58)");
      ice7Grad.addColorStop(0.5, "rgba(37, 99, 235, 0.54)");
      ice7Grad.addColorStop(1, "rgba(125, 211, 252, 0.35)");
      ctx.fillStyle = ice7Grad;
      ctx.fill();
      ctx.strokeStyle = "rgba(148, 210, 255, 0.14)";
      ctx.lineWidth = 1;
      for (const pTick of [2, 4, 6, 8, 10]) {
        const y = mapP(pTick);
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(padL + plotW, y);
        ctx.stroke();
      }
      for (const tTick of [300, 400, 500, 600]) {
        const x = mapT(tTick);
        ctx.beginPath();
        ctx.moveTo(x, padT);
        ctx.lineTo(x, padT + plotH);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(186, 230, 253, 0.9)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i <= 16; i++) {
        const p = 0.63 + i / 16 * (2.2 - 0.63);
        const x = mapT(iceVIMeltTempK(p));
        const y = mapP(p);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.strokeStyle = "#7dd3fc";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 32; i++) {
        const p = 2.2 + i / 32 * (MAX_P - 2.2);
        const x = mapT(iceVIIMeltTempK(p));
        const y = mapP(p);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.strokeStyle = "rgba(125, 211, 252, 0.55)";
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(mapT(MIN_T), mapP(2.2));
      ctx.lineTo(mapT(355), mapP(2.2));
      ctx.stroke();
      ctx.setLineDash([]);
      const maxDepth = getMaxDepthKm(params.waterMassPct);
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const z = i / 40 * maxDepth;
        const p = Math.min(MAX_P, getPressureGPa(z));
        const t = getTemperatureK(z, params.heatFlux, maxDepth);
        const x = mapT(t);
        const y = mapP(p);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.font = 'bold 10px "ChakraPetch", sans-serif';
      ctx.fillStyle = "#e0f2fe";
      ctx.fillText("EXOTIC ICE VII", mapT(260), mapP(7.5));
      ctx.font = 'bold 9px "ChakraPetch", sans-serif';
      ctx.fillStyle = "#bae6fd";
      ctx.fillText("ICE VI", mapT(250), mapP(1.3));
      ctx.fillStyle = "#7dd3fc";
      ctx.fillText("LIQUID", mapT(520), mapP(2.6));
      ctx.fillText("WATER", mapT(520), mapP(1.6));
      const px = mapT(sample.tempK);
      const py = mapP(Math.min(MAX_P, sample.pressureGPa));
      const pulse = 5 + Math.sin(timeSec * 5) * 2.2;
      ctx.strokeStyle = "rgba(56, 248, 255, 0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padL, py);
      ctx.lineTo(padL + plotW, py);
      ctx.moveTo(px, padT);
      ctx.lineTo(px, padT + plotH);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(px, py, pulse + 2, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(56, 248, 255, 0.28)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px, py, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = "#38f8ff";
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.strokeStyle = "rgba(125, 211, 252, 0.45)";
      ctx.lineWidth = 1;
      ctx.strokeRect(padL, padT, plotW, plotH);
      ctx.fillStyle = "#94c5e8";
      ctx.font = '9px "SpaceMono", monospace';
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (const pTick of [0, 2, 5, 8, 10]) {
        ctx.fillText(`${pTick}`, padL - 4, mapP(pTick));
      }
      ctx.save();
      ctx.translate(10, padT + plotH / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = "center";
      ctx.fillStyle = "#7dd3fc";
      ctx.font = 'bold 9px "ChakraPetch", sans-serif';
      ctx.fillText("PRESSURE (GPa)", 0, 0);
      ctx.restore();
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillStyle = "#94c5e8";
      ctx.font = '9px "SpaceMono", monospace';
      for (const tTick of [300, 450, 600]) {
        ctx.fillText(`${tTick}K`, mapT(tTick), padT + plotH + 4);
      }
      ctx.fillStyle = "#7dd3fc";
      ctx.font = 'bold 9px "ChakraPetch", sans-serif';
      ctx.fillText("TEMP (K)", padL + plotW - 26, padT + plotH + 14);
      ctx.restore();
    }
  };

  // src/ui.ts
  var UIController = class {
    cb;
    phaseDiagram;
    // Core containers
    titleOverlay;
    hudRoot;
    scienceDeck;
    tutorialCard;
    conceptModal;
    glossaryModal;
    victoryModal;
    toastEl;
    toastTimer = 0;
    // Telemetry readouts
    depthEl;
    pressureEl;
    tempEl;
    phaseBadgeEl;
    xpEl;
    muteBtn;
    // Balance scale elements
    scaleBeam;
    lockupValEl;
    supplyValEl;
    balanceStatusEl;
    iceThickEl;
    // Sliders & scenario select
    waterSlider;
    waterValEl;
    heatSlider;
    heatValEl;
    scenarioSelect;
    // Tool buttons
    toolBtns = /* @__PURE__ */ new Map();
    // Tutorial elements
    tutStepEl;
    tutTitleEl;
    tutBodyEl;
    tutHintEl;
    tutNextBtn;
    // Concept modal elements
    conceptBadgeEl;
    conceptTitleEl;
    conceptPlainEl;
    conceptDetailEl;
    conceptRealEl;
    // Glossary list
    glossaryListEl;
    lastTilt = 0;
    mobileDeckOpen = false;
    constructor(cb) {
      this.cb = cb;
      this.titleOverlay = this.req("title-overlay");
      this.hudRoot = this.req("hud-root");
      this.scienceDeck = this.req("science-deck");
      this.tutorialCard = this.req("tutorial-card");
      this.conceptModal = this.req("concept-modal");
      this.glossaryModal = this.req("glossary-modal");
      this.victoryModal = this.req("victory-modal");
      this.toastEl = this.req("hud-toast");
      this.depthEl = this.req("val-depth");
      this.pressureEl = this.req("val-pressure");
      this.tempEl = this.req("val-temp");
      this.phaseBadgeEl = this.req("val-phase");
      this.xpEl = this.req("val-xp");
      this.muteBtn = this.req("btn-mute");
      this.scaleBeam = document.getElementById("scale-beam");
      this.lockupValEl = this.req("val-lockup");
      this.supplyValEl = this.req("val-supply");
      this.balanceStatusEl = this.req("val-balance-status");
      this.iceThickEl = this.req("val-ice-thick");
      this.waterSlider = this.req("slider-water");
      this.waterValEl = this.req("val-water-pct");
      this.heatSlider = this.req("slider-heat");
      this.heatValEl = this.req("val-heat-flux");
      this.scenarioSelect = this.req("select-scenario");
      this.tutStepEl = this.req("tut-step");
      this.tutTitleEl = this.req("tut-title");
      this.tutBodyEl = this.req("tut-body");
      this.tutHintEl = this.req("tut-hint");
      this.tutNextBtn = this.req("btn-tut-next");
      this.conceptBadgeEl = this.req("concept-badge");
      this.conceptTitleEl = this.req("concept-title");
      this.conceptPlainEl = this.req("concept-plain");
      this.conceptDetailEl = this.req("concept-detail");
      this.conceptRealEl = this.req("concept-real");
      this.glossaryListEl = this.req("glossary-list");
      const diagramCanvas = this.req("pt-diagram-canvas");
      this.phaseDiagram = new PhaseDiagramRenderer(diagramCanvas);
      this.buildScenarios();
      this.buildToolDock();
      this.bindEvents();
    }
    req(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing required UI element #${id}`);
      return el;
    }
    buildScenarios() {
      this.scenarioSelect.innerHTML = "";
      for (const sc of SCENARIOS) {
        const opt = document.createElement("option");
        opt.value = sc.id;
        opt.textContent = sc.name;
        this.scenarioSelect.appendChild(opt);
      }
    }
    buildToolDock() {
      const dock = this.req("tool-dock");
      dock.innerHTML = "";
      for (const tool of TOOLS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tool-btn";
        btn.dataset.toolId = tool.id;
        btn.title = `${tool.name}: ${tool.summary}`;
        btn.innerHTML = `
        <span class="tool-key">${tool.keyHint}</span>
        <span class="tool-icon">${tool.icon}</span>
        <span class="tool-label">${tool.shortName}</span>
        <span class="tool-meta" data-meta>Ready</span>
      `;
        btn.addEventListener("click", () => this.cb.onUseTool(tool.id));
        dock.appendChild(btn);
        this.toolBtns.set(tool.id, btn);
      }
    }
    bindEvents() {
      const startBtn = this.req("btn-start");
      startBtn.addEventListener("click", () => this.cb.onStart());
      this.tutNextBtn.addEventListener("click", () => this.cb.onTutorialNext());
      this.req("btn-tut-skip").addEventListener("click", () => this.cb.onTutorialSkip());
      this.req("btn-concept-ok").addEventListener("click", () => this.cb.onDismissConcept());
      this.req("btn-glossary").addEventListener("click", () => {
        this.glossaryModal.classList.toggle("hidden");
      });
      this.req("btn-glossary-close").addEventListener("click", () => {
        this.glossaryModal.classList.add("hidden");
      });
      this.req("btn-deck-toggle").addEventListener("click", () => {
        this.mobileDeckOpen = !this.mobileDeckOpen;
        this.scienceDeck.classList.toggle("mobile-open", this.mobileDeckOpen);
      });
      this.muteBtn.addEventListener("click", () => {
        const muted = this.cb.onToggleMute();
        this.updateMuteButton(muted);
      });
      this.req("btn-victory-continue").addEventListener("click", () => this.cb.onContinueSandbox());
      this.req("btn-victory-restart").addEventListener("click", () => this.cb.onNewExpedition());
      this.waterSlider.addEventListener("input", () => {
        const val = Number(this.waterSlider.value);
        this.cb.onParamsChange({ waterMassPct: val });
      });
      this.heatSlider.addEventListener("input", () => {
        const val = Number(this.heatSlider.value);
        this.cb.onParamsChange({ heatFlux: val });
      });
      this.scenarioSelect.addEventListener("change", () => {
        this.cb.onSelectScenario(this.scenarioSelect.value);
      });
      const bindHoldBtn = (id, dir) => {
        const btn = this.req(id);
        const start = (e) => {
          e.preventDefault();
          this.cb.onDiveHold(dir);
        };
        const end = () => this.cb.onDiveHold(0);
        btn.addEventListener("pointerdown", start);
        btn.addEventListener("pointerup", end);
        btn.addEventListener("pointerleave", end);
        btn.addEventListener("pointercancel", end);
      };
      bindHoldBtn("btn-ascend", -1);
      bindHoldBtn("btn-dive", 1);
    }
    setStartReady(ready) {
      const btn = this.req("btn-start");
      btn.disabled = !ready;
      btn.textContent = ready ? "LAUNCH PROBE" : "INITIALIZING...";
    }
    setScreen(screen) {
      this.titleOverlay.classList.toggle("hidden", screen !== "title");
      this.hudRoot.classList.toggle("hidden", screen === "title");
      this.victoryModal.classList.toggle("hidden", screen !== "victory");
    }
    updateMuteButton(muted) {
      this.muteBtn.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      this.muteBtn.setAttribute("aria-label", muted ? "Unmute audio" : "Mute audio");
    }
    showToast(message) {
      this.toastEl.textContent = message;
      this.toastEl.classList.remove("hidden");
      this.toastTimer = 2.8;
    }
    tickToast(dt) {
      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0) {
          this.toastEl.classList.add("hidden");
        }
      }
    }
    showTutorialStep(stepIndex) {
      if (stepIndex < 0 || stepIndex >= TUTORIAL_STEPS.length) {
        this.tutorialCard.classList.add("hidden");
        return;
      }
      const step = TUTORIAL_STEPS[stepIndex];
      this.tutStepEl.textContent = `STEP ${stepIndex + 1} OF ${TUTORIAL_STEPS.length}`;
      this.tutTitleEl.textContent = step.title;
      this.tutBodyEl.textContent = step.body;
      this.tutHintEl.textContent = step.hint;
      this.tutNextBtn.textContent = stepIndex === TUTORIAL_STEPS.length - 1 ? "Start Exploring" : "Next \u2192";
      this.tutorialCard.classList.remove("hidden");
    }
    showConcept(conceptId) {
      if (!conceptId) {
        this.conceptModal.classList.add("hidden");
        return;
      }
      const def = CONCEPTS[conceptId];
      this.conceptBadgeEl.textContent = def.badge;
      this.conceptTitleEl.textContent = def.title;
      this.conceptPlainEl.textContent = def.plainDefinition;
      this.conceptDetailEl.textContent = def.scienceDetail;
      this.conceptRealEl.textContent = def.realWorldLink;
      this.conceptModal.classList.remove("hidden");
    }
    updateGlossary(seenConcepts) {
      this.glossaryListEl.innerHTML = "";
      const allIds = Object.keys(CONCEPTS);
      for (const id of allIds) {
        const def = CONCEPTS[id];
        const discovered = seenConcepts.includes(id);
        const card = document.createElement("div");
        card.className = `glossary-item ${discovered ? "discovered" : "locked"}`;
        card.innerHTML = discovered ? `
          <div class="glossary-head">
            <span class="glossary-badge">${def.badge}</span>
            <strong>${def.title}</strong>
          </div>
          <p>${def.plainDefinition}</p>
          <p class="glossary-real"><strong>Real World:</strong> ${def.realWorldLink}</p>
        ` : `
          <div class="glossary-head">
            <span class="glossary-badge">UNDISCOVERED</span>
            <strong>Dive & scan to unlock this concept</strong>
          </div>
        `;
        this.glossaryListEl.appendChild(card);
      }
    }
    syncParams(params, scenarioId) {
      this.waterSlider.value = String(params.waterMassPct);
      this.waterValEl.textContent = `${params.waterMassPct.toFixed(params.waterMassPct < 1 ? 2 : 1)}%`;
      this.heatSlider.value = String(params.heatFlux);
      this.heatValEl.textContent = `${params.heatFlux.toFixed(1)}\xD7`;
      if (scenarioId) {
        this.scenarioSelect.value = scenarioId;
      }
    }
    updateHUD(sample, balance, params, xp, unlockedTools, timeSec) {
      this.depthEl.textContent = `${Math.round(sample.depthKm)} km`;
      this.pressureEl.textContent = `${sample.pressureGPa.toFixed(2)} GPa`;
      this.tempEl.textContent = `${sample.tempK} K (${sample.tempC}\xB0C)`;
      this.phaseBadgeEl.textContent = sample.phase;
      this.phaseBadgeEl.className = `phase-badge phase-${sample.phase.toLowerCase().replace(/\s+/g, "-")}`;
      this.xpEl.textContent = `${xp} XP`;
      this.phaseDiagram.render(sample, params, timeSec);
      this.lastTilt += (balance.tiltDeg - this.lastTilt) * 0.14;
      if (this.scaleBeam) {
        this.scaleBeam.setAttribute("transform", `rotate(${this.lastTilt.toFixed(2)} 130 34)`);
      }
      this.lockupValEl.textContent = `${balance.iceLockup}`;
      this.supplyValEl.textContent = `${balance.phosphorusSupply}`;
      this.iceThickEl.textContent = balance.iceThicknessKm > 5 ? `${balance.iceThicknessKm} km Ice Barrier` : "No Ice Barrier (Open Rock)";
      this.balanceStatusEl.textContent = balance.status;
      this.balanceStatusEl.className = `balance-pill status-${balance.status.toLowerCase().replace(/[^a-z]+/g, "-")}`;
      for (const tool of TOOLS) {
        const btn = this.toolBtns.get(tool.id);
        if (!btn) continue;
        const unlocked = unlockedTools.includes(tool.id);
        btn.disabled = !unlocked;
        btn.classList.toggle("locked", !unlocked);
        btn.classList.toggle("active-toggle", tool.id === "convection_modeler" && params.convectionActive);
        const meta = btn.querySelector("[data-meta]");
        if (meta) {
          if (!unlocked) {
            meta.textContent = `${tool.unlockXp} XP`;
          } else if (tool.id === "convection_modeler") {
            meta.textContent = params.convectionActive ? "ACTIVE" : "OFF";
          } else {
            meta.textContent = "USE";
          }
        }
      }
    }
  };

  // src/main.ts
  var SAVE_KEY = "abyssal_ice_vii_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    xp: 0,
    unlockedTools: ["pt_probe"],
    seenConcepts: [],
    samplesLogged: 0,
    plumesSampled: 0,
    phasesDiscovered: ["Liquid Water"],
    victoryAchieved: false
  };
  var AbyssalGameController = class {
    audio = new AbyssalAudio();
    scene;
    ui;
    phaserGame;
    screen = "title";
    xp = 0;
    highScore = 0;
    samplesLogged = 0;
    plumesSampled = 0;
    unlockedTools = ["pt_probe"];
    seenConcepts = [];
    phasesDiscovered = ["Liquid Water"];
    victoryAchieved = false;
    params = {
      waterMassPct: 10,
      heatFlux: 1,
      convectionActive: false
    };
    activeScenarioId = "classic_water_world";
    tutorialStep = -1;
    // -1 = inactive
    activeConcept = null;
    paused = false;
    simTime = 0;
    lastSample = sampleAtDepth(18, this.params);
    probeX = 0;
    probeY = 0;
    lastBalancedState = false;
    conceptQueue = [];
    unsubscribeAutoSave;
    async boot() {
      await document.fonts.ready.catch(() => void 0);
      void this.audio.preload();
      const saved = await this.hydrateSave();
      this.applySavedProgress(saved);
      this.ui = new UIController({
        onStart: () => this.startExpedition(),
        onTutorialNext: () => this.advanceTutorial(),
        onTutorialSkip: () => this.skipTutorial(),
        onDismissConcept: () => this.dismissConcept(),
        onUseTool: (id) => this.useTool(id),
        onParamsChange: (patch) => this.updateParams(patch),
        onSelectScenario: (id) => this.selectScenario(id),
        onDiveHold: (dir) => {
          this.audio.unlockAndStartBgm();
          this.scene?.setExternalDiveInput(dir);
        },
        onToggleMute: () => this.audio.toggleMute(),
        onContinueSandbox: () => {
          this.audio.play("click");
          this.screen = "playing";
          this.ui.setScreen("playing");
          this.scene.setPaused(false);
        },
        onNewExpedition: () => this.resetExpedition()
      });
      this.ui.setStartReady(false);
      this.ui.updateMuteButton(this.audio.isMuted());
      this.ui.syncParams(this.params, this.activeScenarioId);
      this.ui.updateGlossary(this.seenConcepts);
      this.ui.setScreen("title");
      this.scene = new OceanScene();
      this.scene.setCallbacks({
        onTelemetry: (sample, px, py) => this.handleTelemetry(sample, px, py),
        onCollectPhosphorus: (depthKm) => this.handleCollectPhosphorus(depthKm),
        onPhaseChanged: (phase, depthKm) => this.handlePhaseChanged(phase, depthKm),
        onReady: () => {
          this.scene.setParams(this.params);
          this.scene.setPaused(true);
          this.ui.setStartReady(true);
        }
      });
      const container = document.getElementById("game-container");
      this.phaserGame = new import_phaser2.default.Game({
        type: import_phaser2.default.AUTO,
        parent: container,
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#030d1e",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          width: "100%",
          height: "100%"
        },
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        scene: [this.scene]
      });
      this.phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startExpedition();
          return;
        }
        if (this.screen !== "playing") return;
        if (this.activeConcept && (e.key === "Enter" || e.key === " " || e.key === "Escape")) {
          e.preventDefault();
          this.dismissConcept();
          return;
        }
        if (this.tutorialStep >= 0 && e.key === "Enter") {
          e.preventDefault();
          this.advanceTutorial();
          return;
        }
        if (e.key === "1") this.useTool("pt_probe");
        else if (e.key === "2") this.useTool("seismic_scanner");
        else if (e.key === "3") this.useTool("plume_sampler");
        else if (e.key === "4") this.useTool("convection_modeler");
      });
      this.unsubscribeAutoSave = registerAutoSave(() => this.buildSavePayload(), {
        intervalMs: 12e3,
        key: SAVE_KEY
      });
      window.addEventListener("beforeunload", () => {
        this.unsubscribeAutoSave?.();
      });
      this.exposeWindowHandle();
    }
    async hydrateSave() {
      const raw = await loadState(SAVE_KEY, null);
      if (!raw || typeof raw !== "object") {
        return structuredClone(DEFAULT_SAVE);
      }
      return {
        ...structuredClone(DEFAULT_SAVE),
        ...raw,
        xp: Number.isFinite(raw.xp) ? Math.max(0, Number(raw.xp)) : 0,
        highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
        samplesLogged: Number.isFinite(raw.samplesLogged) ? Math.max(0, Number(raw.samplesLogged)) : 0,
        plumesSampled: Number.isFinite(raw.plumesSampled) ? Math.max(0, Number(raw.plumesSampled)) : 0,
        unlockedTools: Array.isArray(raw.unlockedTools) && raw.unlockedTools.length > 0 ? raw.unlockedTools : ["pt_probe"],
        seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts : [],
        phasesDiscovered: Array.isArray(raw.phasesDiscovered) && raw.phasesDiscovered.length > 0 ? raw.phasesDiscovered : ["Liquid Water"],
        victoryAchieved: Boolean(raw.victoryAchieved)
      };
    }
    applySavedProgress(saved) {
      this.xp = saved.xp;
      this.highScore = saved.highScore;
      this.samplesLogged = saved.samplesLogged;
      this.plumesSampled = saved.plumesSampled;
      this.unlockedTools = [...saved.unlockedTools];
      this.seenConcepts = [...saved.seenConcepts];
      this.phasesDiscovered = [...saved.phasesDiscovered];
      this.victoryAchieved = saved.victoryAchieved;
      this.checkToolUnlocks(false);
    }
    buildSavePayload() {
      return {
        schemaVersion: 1,
        highScore: Math.max(this.highScore, this.xp),
        xp: this.xp,
        unlockedTools: [...this.unlockedTools],
        seenConcepts: [...this.seenConcepts],
        samplesLogged: this.samplesLogged,
        plumesSampled: this.plumesSampled,
        phasesDiscovered: [...this.phasesDiscovered],
        victoryAchieved: this.victoryAchieved
      };
    }
    persistCheckpoint() {
      this.highScore = Math.max(this.highScore, this.xp);
      void saveState(SAVE_KEY, this.buildSavePayload());
    }
    startExpedition() {
      this.audio.unlockAndStartBgm();
      this.audio.play("sonar");
      this.screen = "playing";
      this.ui.setScreen("playing");
      this.scene.setPaused(false);
      this.tutorialStep = 0;
      this.ui.showTutorialStep(0);
      this.refreshWindowState();
    }
    resetExpedition() {
      this.audio.play("sonar");
      this.xp = 0;
      this.samplesLogged = 0;
      this.plumesSampled = 0;
      this.unlockedTools = ["pt_probe"];
      this.seenConcepts = [];
      this.phasesDiscovered = ["Liquid Water"];
      this.victoryAchieved = false;
      this.params = { waterMassPct: 10, heatFlux: 1, convectionActive: false };
      this.activeScenarioId = "classic_water_world";
      this.scene.setParams(this.params);
      this.scene.setDepth(18);
      this.scene.resetCollectibles();
      this.ui.syncParams(this.params, this.activeScenarioId);
      this.ui.updateGlossary(this.seenConcepts);
      this.screen = "playing";
      this.ui.setScreen("playing");
      this.scene.setPaused(false);
      this.tutorialStep = 0;
      this.ui.showTutorialStep(0);
      this.persistCheckpoint();
    }
    advanceTutorial() {
      this.audio.play("click");
      this.tutorialStep += 1;
      if (this.tutorialStep >= TUTORIAL_STEPS.length) {
        this.tutorialStep = -1;
        this.ui.showTutorialStep(-1);
        this.triggerConcept("water_world");
      } else {
        this.ui.showTutorialStep(this.tutorialStep);
      }
      this.refreshWindowState();
    }
    skipTutorial() {
      this.audio.play("click");
      this.tutorialStep = -1;
      this.ui.showTutorialStep(-1);
      this.refreshWindowState();
    }
    triggerConcept(id) {
      if (this.seenConcepts.includes(id)) return;
      this.seenConcepts.push(id);
      this.ui.updateGlossary(this.seenConcepts);
      this.persistCheckpoint();
      if (this.activeConcept || this.tutorialStep >= 0) {
        if (!this.conceptQueue.includes(id)) {
          this.conceptQueue.push(id);
        }
        return;
      }
      this.presentConcept(id);
    }
    presentConcept(id) {
      this.activeConcept = id;
      this.scene.setPaused(true);
      this.ui.showConcept(id);
      this.audio.play("crystal", 1.05);
      this.refreshWindowState();
    }
    dismissConcept() {
      if (!this.activeConcept) return;
      this.audio.play("click");
      this.activeConcept = null;
      this.ui.showConcept(null);
      this.awardXp(15, "Concept mastered (+15 XP)");
      const next = this.conceptQueue.shift();
      if (next) {
        this.presentConcept(next);
      } else {
        this.scene.setPaused(false);
      }
      this.refreshWindowState();
    }
    awardXp(amount, toast) {
      this.xp += amount;
      if (toast) this.ui.showToast(toast);
      this.checkToolUnlocks(true);
      this.persistCheckpoint();
    }
    checkToolUnlocks(announce) {
      for (const tool of TOOLS) {
        if (this.xp >= tool.unlockXp && !this.unlockedTools.includes(tool.id)) {
          this.unlockedTools.push(tool.id);
          if (announce) {
            this.audio.play("balance", 1.1);
            this.ui.showToast(`Unlocked ${tool.name}!`);
          }
        }
      }
    }
    useTool(id) {
      if (this.screen !== "playing") return;
      this.audio.unlockAndStartBgm();
      if (!this.unlockedTools.includes(id)) {
        const def = TOOLS.find((t) => t.id === id);
        this.audio.play("alert");
        this.ui.showToast(`Needs ${def?.unlockXp ?? 0} XP to unlock!`);
        return;
      }
      this.scene.triggerToolEffect(id);
      if (id === "pt_probe") {
        this.audio.play("tool");
        this.samplesLogged += 1;
        const s = this.lastSample;
        this.awardXp(
          20,
          `P-T Sample #${this.samplesLogged}: ${s.pressureGPa.toFixed(2)} GPa, ${s.tempK} K (${s.phase})`
        );
        if (s.pressureGPa >= 0.9) this.triggerConcept("gigapascal");
      } else if (id === "seismic_scanner") {
        this.audio.play("sonar");
        const bal = computeBalanceState(this.params, this.samplesLogged, this.plumesSampled);
        this.awardXp(
          25,
          bal.iceThicknessKm > 5 ? `Seismic Scan: ${bal.iceThicknessKm} km Ice Barrier detected! Deep nodes revealed.` : "Seismic Scan: No Ice VII seal! Liquid ocean touches rocky core directly."
        );
        this.triggerConcept("phosphorus_cycle");
      } else if (id === "plume_sampler") {
        this.audio.play("collect");
        this.plumesSampled += 1;
        this.awardXp(30, `Hydrothermal Plume #${this.plumesSampled} sampled! Phosphorus Supply boosted.`);
        this.triggerConcept("hydrothermal_plume");
      } else if (id === "convection_modeler") {
        this.params.convectionActive = !this.params.convectionActive;
        this.scene.setParams(this.params);
        this.audio.play(this.params.convectionActive ? "balance" : "click");
        this.ui.showToast(
          this.params.convectionActive ? "Ice Convection & Brine Channels ACTIVE! Nutrients breaching Ice VII!" : "Ice Convection Modeler paused."
        );
        if (this.params.convectionActive) {
          this.triggerConcept("ice_convection");
        }
      }
      this.checkVictoryCondition();
      this.refreshWindowState();
    }
    updateParams(patch) {
      this.audio.unlockAndStartBgm();
      this.params = { ...this.params, ...patch };
      this.scene.setParams(this.params);
      this.ui.syncParams(this.params);
      this.checkVictoryCondition();
      this.refreshWindowState();
    }
    selectScenario(id) {
      const sc = SCENARIOS.find((s) => s.id === id);
      if (!sc) return;
      this.audio.unlockAndStartBgm();
      this.audio.play("click");
      this.activeScenarioId = sc.id;
      this.params = {
        ...this.params,
        waterMassPct: sc.waterMassPct,
        heatFlux: sc.heatFlux
      };
      this.scene.setParams(this.params);
      this.ui.syncParams(this.params, sc.id);
      this.ui.showToast(`${sc.name}: ${sc.description}`);
      this.checkVictoryCondition();
      this.refreshWindowState();
    }
    handleCollectPhosphorus(depthKm) {
      this.audio.play("collect");
      this.samplesLogged += 1;
      this.awardXp(35, `Phosphorus Node collected at ${Math.round(depthKm)} km! (+35 XP)`);
      this.triggerConcept("phosphorus_cycle");
      this.checkVictoryCondition();
    }
    handlePhaseChanged(phase, _depthKm) {
      if (!this.phasesDiscovered.includes(phase)) {
        this.phasesDiscovered.push(phase);
      }
      if (phase === "Ice VI") {
        this.audio.play("crystal", 0.92);
        this.triggerConcept("ice_vi");
      } else if (phase === "Ice VII") {
        this.audio.play("crystal", 1.12);
        this.triggerConcept("ice_vii");
      }
    }
    handleTelemetry(sample, px, py) {
      this.simTime += 1 / 60;
      this.lastSample = sample;
      this.probeX = px;
      this.probeY = py;
      if (sample.pressureGPa >= 1 && this.screen === "playing") {
        this.triggerConcept("gigapascal");
      }
      const balance = computeBalanceState(this.params, this.samplesLogged, this.plumesSampled);
      const isBalanced = balance.status === "BALANCED & HABITABLE";
      if (isBalanced && !this.lastBalancedState && this.screen === "playing") {
        this.audio.play("balance");
      }
      this.lastBalancedState = isBalanced;
      this.ui.tickToast(1 / 60);
      this.ui.updateHUD(sample, balance, this.params, this.xp, this.unlockedTools, this.simTime);
      this.refreshWindowState();
    }
    checkVictoryCondition() {
      if (this.victoryAchieved || this.screen !== "playing") return;
      const balance = computeBalanceState(this.params, this.samplesLogged, this.plumesSampled);
      const exploredIceVII = this.phasesDiscovered.includes("Ice VII");
      const allTools = this.unlockedTools.length >= TOOLS.length;
      if (exploredIceVII && allTools && balance.status === "BALANCED & HABITABLE") {
        this.victoryAchieved = true;
        this.audio.play("balance", 1);
        this.persistCheckpoint();
        this.screen = "victory";
        this.scene.setPaused(true);
        this.ui.setScreen("victory");
      }
    }
    buildStateSnapshot() {
      const balance = computeBalanceState(this.params, this.samplesLogged, this.plumesSampled);
      return {
        screen: this.screen,
        score: this.xp,
        xp: this.xp,
        lives: 3,
        depthKm: Math.round(this.lastSample.depthKm),
        maxDepthKm: getMaxDepthKm(this.params.waterMassPct),
        pressureGPa: this.lastSample.pressureGPa,
        tempK: this.lastSample.tempK,
        phase: this.lastSample.phase,
        zoneName: this.lastSample.zoneName,
        samplesLogged: this.samplesLogged,
        plumesSampled: this.plumesSampled,
        unlockedTools: [...this.unlockedTools],
        phasesDiscovered: [...this.phasesDiscovered],
        balance,
        params: { ...this.params },
        tutorialStep: this.tutorialStep,
        activeConcept: this.activeConcept,
        player: {
          x: Math.round(this.probeX),
          y: Math.round(this.probeY),
          depthKm: Math.round(this.lastSample.depthKm)
        }
      };
    }
    refreshWindowState() {
      if (window.game) {
        window.game.state = this.buildStateSnapshot();
      }
    }
    exposeWindowHandle() {
      window.game = {
        state: this.buildStateSnapshot(),
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.scene?.simStep(dt);
          }
          this.refreshWindowState();
        },
        pause: () => {
          this.paused = true;
          this.scene?.setPaused(true);
        },
        resume: () => {
          this.paused = false;
          this.scene?.setPaused(false);
        },
        startExpedition: () => this.startExpedition(),
        setDepth: (km) => {
          this.scene?.setDepth(km);
          this.scene?.simStep(1 / 60);
          this.refreshWindowState();
        },
        selectScenario: (id) => this.selectScenario(id),
        useTool: (id) => this.useTool(id),
        dismissOverlay: () => {
          if (this.tutorialStep >= 0) this.skipTutorial();
          if (this.activeConcept) this.dismissConcept();
        }
      };
    }
  };
  var controller = new AbyssalGameController();
  void controller.boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTNnNGFKZC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2NvbnRlbnQudHMiLCAiLi4vc3JjL3NjaWVuY2UudHMiLCAiLi4vc3JjL3NjZW5lcy9PY2VhblNjZW5lLnRzIiwgIi4uL3NyYy9waGFzZURpYWdyYW0udHMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBBYnlzc2FsQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IFNDRU5BUklPUywgVE9PTFMsIFRVVE9SSUFMX1NURVBTIH0gZnJvbSAnLi9jb250ZW50JztcbmltcG9ydCB7IGNvbXB1dGVCYWxhbmNlU3RhdGUsIGdldE1heERlcHRoS20sIHNhbXBsZUF0RGVwdGggfSBmcm9tICcuL3NjaWVuY2UnO1xuaW1wb3J0IHsgT2NlYW5TY2VuZSB9IGZyb20gJy4vc2NlbmVzL09jZWFuU2NlbmUnO1xuaW1wb3J0IHtcbiAgQ29uY2VwdElkLFxuICBEZXB0aFNhbXBsZSxcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFBsYW5ldGFyeVBhcmFtcyxcbiAgU2F2ZWRQcm9ncmVzcyxcbiAgVG9vbElkLFxuICBXYXRlclBoYXNlLFxufSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IFVJQ29udHJvbGxlciB9IGZyb20gJy4vdWknO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdhYnlzc2FsX2ljZV92aWlfc2F2ZV92MSc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZWRQcm9ncmVzcyA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICB4cDogMCxcbiAgdW5sb2NrZWRUb29sczogWydwdF9wcm9iZSddLFxuICBzZWVuQ29uY2VwdHM6IFtdLFxuICBzYW1wbGVzTG9nZ2VkOiAwLFxuICBwbHVtZXNTYW1wbGVkOiAwLFxuICBwaGFzZXNEaXNjb3ZlcmVkOiBbJ0xpcXVpZCBXYXRlciddLFxuICB2aWN0b3J5QWNoaWV2ZWQ6IGZhbHNlLFxufTtcblxuY2xhc3MgQWJ5c3NhbEdhbWVDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBhdWRpbyA9IG5ldyBBYnlzc2FsQXVkaW8oKTtcbiAgcHJpdmF0ZSBzY2VuZSE6IE9jZWFuU2NlbmU7XG4gIHByaXZhdGUgdWkhOiBVSUNvbnRyb2xsZXI7XG4gIHByaXZhdGUgcGhhc2VyR2FtZSE6IFBoYXNlci5HYW1lO1xuXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSB4cCA9IDA7XG4gIHByaXZhdGUgaGlnaFNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzYW1wbGVzTG9nZ2VkID0gMDtcbiAgcHJpdmF0ZSBwbHVtZXNTYW1wbGVkID0gMDtcbiAgcHJpdmF0ZSB1bmxvY2tlZFRvb2xzOiBUb29sSWRbXSA9IFsncHRfcHJvYmUnXTtcbiAgcHJpdmF0ZSBzZWVuQ29uY2VwdHM6IENvbmNlcHRJZFtdID0gW107XG4gIHByaXZhdGUgcGhhc2VzRGlzY292ZXJlZDogV2F0ZXJQaGFzZVtdID0gWydMaXF1aWQgV2F0ZXInXTtcbiAgcHJpdmF0ZSB2aWN0b3J5QWNoaWV2ZWQgPSBmYWxzZTtcblxuICBwcml2YXRlIHBhcmFtczogUGxhbmV0YXJ5UGFyYW1zID0ge1xuICAgIHdhdGVyTWFzc1BjdDogMTAuMCxcbiAgICBoZWF0Rmx1eDogMS4wLFxuICAgIGNvbnZlY3Rpb25BY3RpdmU6IGZhbHNlLFxuICB9O1xuICBwcml2YXRlIGFjdGl2ZVNjZW5hcmlvSWQgPSAnY2xhc3NpY193YXRlcl93b3JsZCc7XG5cbiAgcHJpdmF0ZSB0dXRvcmlhbFN0ZXAgPSAtMTsgLy8gLTEgPSBpbmFjdGl2ZVxuICBwcml2YXRlIGFjdGl2ZUNvbmNlcHQ6IENvbmNlcHRJZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHNpbVRpbWUgPSAwO1xuICBwcml2YXRlIGxhc3RTYW1wbGU6IERlcHRoU2FtcGxlID0gc2FtcGxlQXREZXB0aCgxOCwgdGhpcy5wYXJhbXMpO1xuICBwcml2YXRlIHByb2JlWCA9IDA7XG4gIHByaXZhdGUgcHJvYmVZID0gMDtcbiAgcHJpdmF0ZSBsYXN0QmFsYW5jZWRTdGF0ZSA9IGZhbHNlO1xuICBwcml2YXRlIGNvbmNlcHRRdWV1ZTogQ29uY2VwdElkW10gPSBbXTtcbiAgcHJpdmF0ZSB1bnN1YnNjcmliZUF1dG9TYXZlPzogKCkgPT4gdm9pZDtcblxuICBhc3luYyBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5LmNhdGNoKCgpID0+IHVuZGVmaW5lZCk7XG4gICAgdm9pZCB0aGlzLmF1ZGlvLnByZWxvYWQoKTtcblxuICAgIGNvbnN0IHNhdmVkID0gYXdhaXQgdGhpcy5oeWRyYXRlU2F2ZSgpO1xuICAgIHRoaXMuYXBwbHlTYXZlZFByb2dyZXNzKHNhdmVkKTtcblxuICAgIHRoaXMudWkgPSBuZXcgVUlDb250cm9sbGVyKHtcbiAgICAgIG9uU3RhcnQ6ICgpID0+IHRoaXMuc3RhcnRFeHBlZGl0aW9uKCksXG4gICAgICBvblR1dG9yaWFsTmV4dDogKCkgPT4gdGhpcy5hZHZhbmNlVHV0b3JpYWwoKSxcbiAgICAgIG9uVHV0b3JpYWxTa2lwOiAoKSA9PiB0aGlzLnNraXBUdXRvcmlhbCgpLFxuICAgICAgb25EaXNtaXNzQ29uY2VwdDogKCkgPT4gdGhpcy5kaXNtaXNzQ29uY2VwdCgpLFxuICAgICAgb25Vc2VUb29sOiAoaWQpID0+IHRoaXMudXNlVG9vbChpZCksXG4gICAgICBvblBhcmFtc0NoYW5nZTogKHBhdGNoKSA9PiB0aGlzLnVwZGF0ZVBhcmFtcyhwYXRjaCksXG4gICAgICBvblNlbGVjdFNjZW5hcmlvOiAoaWQpID0+IHRoaXMuc2VsZWN0U2NlbmFyaW8oaWQpLFxuICAgICAgb25EaXZlSG9sZDogKGRpcikgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc2NlbmU/LnNldEV4dGVybmFsRGl2ZUlucHV0KGRpcik7XG4gICAgICB9LFxuICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKSxcbiAgICAgIG9uQ29udGludWVTYW5kYm94OiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICAgIHRoaXMudWkuc2V0U2NyZWVuKCdwbGF5aW5nJyk7XG4gICAgICAgIHRoaXMuc2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICAgIH0sXG4gICAgICBvbk5ld0V4cGVkaXRpb246ICgpID0+IHRoaXMucmVzZXRFeHBlZGl0aW9uKCksXG4gICAgfSk7XG5cbiAgICB0aGlzLnVpLnNldFN0YXJ0UmVhZHkoZmFsc2UpO1xuICAgIHRoaXMudWkudXBkYXRlTXV0ZUJ1dHRvbih0aGlzLmF1ZGlvLmlzTXV0ZWQoKSk7XG4gICAgdGhpcy51aS5zeW5jUGFyYW1zKHRoaXMucGFyYW1zLCB0aGlzLmFjdGl2ZVNjZW5hcmlvSWQpO1xuICAgIHRoaXMudWkudXBkYXRlR2xvc3NhcnkodGhpcy5zZWVuQ29uY2VwdHMpO1xuICAgIHRoaXMudWkuc2V0U2NyZWVuKCd0aXRsZScpO1xuXG4gICAgdGhpcy5zY2VuZSA9IG5ldyBPY2VhblNjZW5lKCk7XG4gICAgdGhpcy5zY2VuZS5zZXRDYWxsYmFja3Moe1xuICAgICAgb25UZWxlbWV0cnk6IChzYW1wbGUsIHB4LCBweSkgPT4gdGhpcy5oYW5kbGVUZWxlbWV0cnkoc2FtcGxlLCBweCwgcHkpLFxuICAgICAgb25Db2xsZWN0UGhvc3Bob3J1czogKGRlcHRoS20pID0+IHRoaXMuaGFuZGxlQ29sbGVjdFBob3NwaG9ydXMoZGVwdGhLbSksXG4gICAgICBvblBoYXNlQ2hhbmdlZDogKHBoYXNlLCBkZXB0aEttKSA9PiB0aGlzLmhhbmRsZVBoYXNlQ2hhbmdlZChwaGFzZSwgZGVwdGhLbSksXG4gICAgICBvblJlYWR5OiAoKSA9PiB7XG4gICAgICAgIHRoaXMuc2NlbmUuc2V0UGFyYW1zKHRoaXMucGFyYW1zKTtcbiAgICAgICAgdGhpcy5zY2VuZS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgICAgIHRoaXMudWkuc2V0U3RhcnRSZWFkeSh0cnVlKTtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICBjb25zdCBjb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jb250YWluZXInKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLnBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgICBwYXJlbnQ6IGNvbnRhaW5lcixcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzAzMGQxZScsXG4gICAgICBzY2FsZToge1xuICAgICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgICB3aWR0aDogJzEwMCUnLFxuICAgICAgICBoZWlnaHQ6ICcxMDAlJyxcbiAgICAgIH0sXG4gICAgICByZW5kZXI6IHtcbiAgICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICB9LFxuICAgICAgc2NlbmU6IFt0aGlzLnNjZW5lXSxcbiAgICB9KTtcblxuICAgIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICAgIHRoaXMucGhhc2VyR2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIGZvciB0b29scyAoMS00KSAmIG1vZGFsIGRpc21pc3NhbCAoRW50ZXIvU3BhY2UpXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnRFeHBlZGl0aW9uKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAgIGlmICh0aGlzLmFjdGl2ZUNvbmNlcHQgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcgfHwgZS5rZXkgPT09ICdFc2NhcGUnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuZGlzbWlzc0NvbmNlcHQoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID49IDAgJiYgZS5rZXkgPT09ICdFbnRlcicpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmFkdmFuY2VUdXRvcmlhbCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoZS5rZXkgPT09ICcxJykgdGhpcy51c2VUb29sKCdwdF9wcm9iZScpO1xuICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICcyJykgdGhpcy51c2VUb29sKCdzZWlzbWljX3NjYW5uZXInKTtcbiAgICAgIGVsc2UgaWYgKGUua2V5ID09PSAnMycpIHRoaXMudXNlVG9vbCgncGx1bWVfc2FtcGxlcicpO1xuICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICc0JykgdGhpcy51c2VUb29sKCdjb252ZWN0aW9uX21vZGVsZXInKTtcbiAgICB9KTtcblxuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gdGhpcy5idWlsZFNhdmVQYXlsb2FkKCksIHtcbiAgICAgIGludGVydmFsTXM6IDEyMDAwLFxuICAgICAga2V5OiBTQVZFX0tFWSxcbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdiZWZvcmV1bmxvYWQnLCAoKSA9PiB7XG4gICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmU/LigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5leHBvc2VXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVNhdmUoKTogUHJvbWlzZTxTYXZlZFByb2dyZXNzPiB7XG4gICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZWRQcm9ncmVzcz4gfCBudWxsPihTQVZFX0tFWSwgbnVsbCk7XG4gICAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICAgIHJldHVybiBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgICB9XG4gICAgcmV0dXJuIHtcbiAgICAgIC4uLnN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpLFxuICAgICAgLi4ucmF3LFxuICAgICAgeHA6IE51bWJlci5pc0Zpbml0ZShyYXcueHApID8gTWF0aC5tYXgoMCwgTnVtYmVyKHJhdy54cCkpIDogMCxcbiAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdy5oaWdoU2NvcmUpID8gTWF0aC5tYXgoMCwgTnVtYmVyKHJhdy5oaWdoU2NvcmUpKSA6IDAsXG4gICAgICBzYW1wbGVzTG9nZ2VkOiBOdW1iZXIuaXNGaW5pdGUocmF3LnNhbXBsZXNMb2dnZWQpID8gTWF0aC5tYXgoMCwgTnVtYmVyKHJhdy5zYW1wbGVzTG9nZ2VkKSkgOiAwLFxuICAgICAgcGx1bWVzU2FtcGxlZDogTnVtYmVyLmlzRmluaXRlKHJhdy5wbHVtZXNTYW1wbGVkKSA/IE1hdGgubWF4KDAsIE51bWJlcihyYXcucGx1bWVzU2FtcGxlZCkpIDogMCxcbiAgICAgIHVubG9ja2VkVG9vbHM6IEFycmF5LmlzQXJyYXkocmF3LnVubG9ja2VkVG9vbHMpICYmIHJhdy51bmxvY2tlZFRvb2xzLmxlbmd0aCA+IDBcbiAgICAgICAgPyAocmF3LnVubG9ja2VkVG9vbHMgYXMgVG9vbElkW10pXG4gICAgICAgIDogWydwdF9wcm9iZSddLFxuICAgICAgc2VlbkNvbmNlcHRzOiBBcnJheS5pc0FycmF5KHJhdy5zZWVuQ29uY2VwdHMpID8gKHJhdy5zZWVuQ29uY2VwdHMgYXMgQ29uY2VwdElkW10pIDogW10sXG4gICAgICBwaGFzZXNEaXNjb3ZlcmVkOiBBcnJheS5pc0FycmF5KHJhdy5waGFzZXNEaXNjb3ZlcmVkKSAmJiByYXcucGhhc2VzRGlzY292ZXJlZC5sZW5ndGggPiAwXG4gICAgICAgID8gKHJhdy5waGFzZXNEaXNjb3ZlcmVkIGFzIFdhdGVyUGhhc2VbXSlcbiAgICAgICAgOiBbJ0xpcXVpZCBXYXRlciddLFxuICAgICAgdmljdG9yeUFjaGlldmVkOiBCb29sZWFuKHJhdy52aWN0b3J5QWNoaWV2ZWQpLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGFwcGx5U2F2ZWRQcm9ncmVzcyhzYXZlZDogU2F2ZWRQcm9ncmVzcyk6IHZvaWQge1xuICAgIHRoaXMueHAgPSBzYXZlZC54cDtcbiAgICB0aGlzLmhpZ2hTY29yZSA9IHNhdmVkLmhpZ2hTY29yZTtcbiAgICB0aGlzLnNhbXBsZXNMb2dnZWQgPSBzYXZlZC5zYW1wbGVzTG9nZ2VkO1xuICAgIHRoaXMucGx1bWVzU2FtcGxlZCA9IHNhdmVkLnBsdW1lc1NhbXBsZWQ7XG4gICAgdGhpcy51bmxvY2tlZFRvb2xzID0gWy4uLnNhdmVkLnVubG9ja2VkVG9vbHNdO1xuICAgIHRoaXMuc2VlbkNvbmNlcHRzID0gWy4uLnNhdmVkLnNlZW5Db25jZXB0c107XG4gICAgdGhpcy5waGFzZXNEaXNjb3ZlcmVkID0gWy4uLnNhdmVkLnBoYXNlc0Rpc2NvdmVyZWRdO1xuICAgIHRoaXMudmljdG9yeUFjaGlldmVkID0gc2F2ZWQudmljdG9yeUFjaGlldmVkO1xuICAgIHRoaXMuY2hlY2tUb29sVW5sb2NrcyhmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU2F2ZVBheWxvYWQoKTogU2F2ZWRQcm9ncmVzcyB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KHRoaXMuaGlnaFNjb3JlLCB0aGlzLnhwKSxcbiAgICAgIHhwOiB0aGlzLnhwLFxuICAgICAgdW5sb2NrZWRUb29sczogWy4uLnRoaXMudW5sb2NrZWRUb29sc10sXG4gICAgICBzZWVuQ29uY2VwdHM6IFsuLi50aGlzLnNlZW5Db25jZXB0c10sXG4gICAgICBzYW1wbGVzTG9nZ2VkOiB0aGlzLnNhbXBsZXNMb2dnZWQsXG4gICAgICBwbHVtZXNTYW1wbGVkOiB0aGlzLnBsdW1lc1NhbXBsZWQsXG4gICAgICBwaGFzZXNEaXNjb3ZlcmVkOiBbLi4udGhpcy5waGFzZXNEaXNjb3ZlcmVkXSxcbiAgICAgIHZpY3RvcnlBY2hpZXZlZDogdGhpcy52aWN0b3J5QWNoaWV2ZWQsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdENoZWNrcG9pbnQoKTogdm9pZCB7XG4gICAgdGhpcy5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgdGhpcy54cCk7XG4gICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHRoaXMuYnVpbGRTYXZlUGF5bG9hZCgpKTtcbiAgfVxuXG4gIHN0YXJ0RXhwZWRpdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdzb25hcicpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudWkuc2V0U2NyZWVuKCdwbGF5aW5nJyk7XG4gICAgdGhpcy5zY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIC8vIFN0YXJ0IGludGVyYWN0aXZlIGludHJvZHVjdG9yeSB0dXRvcmlhbCBvbiBsYXVuY2hcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgdGhpcy51aS5zaG93VHV0b3JpYWxTdGVwKDApO1xuICAgIHRoaXMucmVmcmVzaFdpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlc2V0RXhwZWRpdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NvbmFyJyk7XG4gICAgdGhpcy54cCA9IDA7XG4gICAgdGhpcy5zYW1wbGVzTG9nZ2VkID0gMDtcbiAgICB0aGlzLnBsdW1lc1NhbXBsZWQgPSAwO1xuICAgIHRoaXMudW5sb2NrZWRUb29scyA9IFsncHRfcHJvYmUnXTtcbiAgICB0aGlzLnNlZW5Db25jZXB0cyA9IFtdO1xuICAgIHRoaXMucGhhc2VzRGlzY292ZXJlZCA9IFsnTGlxdWlkIFdhdGVyJ107XG4gICAgdGhpcy52aWN0b3J5QWNoaWV2ZWQgPSBmYWxzZTtcbiAgICB0aGlzLnBhcmFtcyA9IHsgd2F0ZXJNYXNzUGN0OiAxMC4wLCBoZWF0Rmx1eDogMS4wLCBjb252ZWN0aW9uQWN0aXZlOiBmYWxzZSB9O1xuICAgIHRoaXMuYWN0aXZlU2NlbmFyaW9JZCA9ICdjbGFzc2ljX3dhdGVyX3dvcmxkJztcbiAgICB0aGlzLnNjZW5lLnNldFBhcmFtcyh0aGlzLnBhcmFtcyk7XG4gICAgdGhpcy5zY2VuZS5zZXREZXB0aCgxOCk7XG4gICAgdGhpcy5zY2VuZS5yZXNldENvbGxlY3RpYmxlcygpO1xuICAgIHRoaXMudWkuc3luY1BhcmFtcyh0aGlzLnBhcmFtcywgdGhpcy5hY3RpdmVTY2VuYXJpb0lkKTtcbiAgICB0aGlzLnVpLnVwZGF0ZUdsb3NzYXJ5KHRoaXMuc2VlbkNvbmNlcHRzKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnVpLnNldFNjcmVlbigncGxheWluZycpO1xuICAgIHRoaXMuc2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgdGhpcy51aS5zaG93VHV0b3JpYWxTdGVwKDApO1xuICAgIHRoaXMucGVyc2lzdENoZWNrcG9pbnQoKTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZVR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCArPSAxO1xuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA+PSBUVVRPUklBTF9TVEVQUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gLTE7XG4gICAgICB0aGlzLnVpLnNob3dUdXRvcmlhbFN0ZXAoLTEpO1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdCgnd2F0ZXJfd29ybGQnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy51aS5zaG93VHV0b3JpYWxTdGVwKHRoaXMudHV0b3JpYWxTdGVwKTtcbiAgICB9XG4gICAgdGhpcy5yZWZyZXNoV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2tpcFR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IC0xO1xuICAgIHRoaXMudWkuc2hvd1R1dG9yaWFsU3RlcCgtMSk7XG4gICAgdGhpcy5yZWZyZXNoV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckNvbmNlcHQoaWQ6IENvbmNlcHRJZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhpZCkpIHJldHVybjtcbiAgICB0aGlzLnNlZW5Db25jZXB0cy5wdXNoKGlkKTtcbiAgICB0aGlzLnVpLnVwZGF0ZUdsb3NzYXJ5KHRoaXMuc2VlbkNvbmNlcHRzKTtcbiAgICB0aGlzLnBlcnNpc3RDaGVja3BvaW50KCk7XG5cbiAgICBpZiAodGhpcy5hY3RpdmVDb25jZXB0IHx8IHRoaXMudHV0b3JpYWxTdGVwID49IDApIHtcbiAgICAgIGlmICghdGhpcy5jb25jZXB0UXVldWUuaW5jbHVkZXMoaWQpKSB7XG4gICAgICAgIHRoaXMuY29uY2VwdFF1ZXVlLnB1c2goaWQpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnByZXNlbnRDb25jZXB0KGlkKTtcbiAgfVxuXG4gIHByaXZhdGUgcHJlc2VudENvbmNlcHQoaWQ6IENvbmNlcHRJZCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IGlkO1xuICAgIHRoaXMuc2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIHRoaXMudWkuc2hvd0NvbmNlcHQoaWQpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY3J5c3RhbCcsIDEuMDUpO1xuICAgIHRoaXMucmVmcmVzaFdpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGRpc21pc3NDb25jZXB0KCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5hY3RpdmVDb25jZXB0KSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IG51bGw7XG4gICAgdGhpcy51aS5zaG93Q29uY2VwdChudWxsKTtcbiAgICB0aGlzLmF3YXJkWHAoMTUsICdDb25jZXB0IG1hc3RlcmVkICgrMTUgWFApJyk7XG5cbiAgICBjb25zdCBuZXh0ID0gdGhpcy5jb25jZXB0UXVldWUuc2hpZnQoKTtcbiAgICBpZiAobmV4dCkge1xuICAgICAgdGhpcy5wcmVzZW50Q29uY2VwdChuZXh0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH1cbiAgICB0aGlzLnJlZnJlc2hXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhd2FyZFhwKGFtb3VudDogbnVtYmVyLCB0b2FzdD86IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMueHAgKz0gYW1vdW50O1xuICAgIGlmICh0b2FzdCkgdGhpcy51aS5zaG93VG9hc3QodG9hc3QpO1xuICAgIHRoaXMuY2hlY2tUb29sVW5sb2Nrcyh0cnVlKTtcbiAgICB0aGlzLnBlcnNpc3RDaGVja3BvaW50KCk7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrVG9vbFVubG9ja3MoYW5ub3VuY2U6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHRvb2wgb2YgVE9PTFMpIHtcbiAgICAgIGlmICh0aGlzLnhwID49IHRvb2wudW5sb2NrWHAgJiYgIXRoaXMudW5sb2NrZWRUb29scy5pbmNsdWRlcyh0b29sLmlkKSkge1xuICAgICAgICB0aGlzLnVubG9ja2VkVG9vbHMucHVzaCh0b29sLmlkKTtcbiAgICAgICAgaWYgKGFubm91bmNlKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdiYWxhbmNlJywgMS4xKTtcbiAgICAgICAgICB0aGlzLnVpLnNob3dUb2FzdChgVW5sb2NrZWQgJHt0b29sLm5hbWV9IWApO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgdXNlVG9vbChpZDogVG9vbElkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICBpZiAoIXRoaXMudW5sb2NrZWRUb29scy5pbmNsdWRlcyhpZCkpIHtcbiAgICAgIGNvbnN0IGRlZiA9IFRPT0xTLmZpbmQoKHQpID0+IHQuaWQgPT09IGlkKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnYWxlcnQnKTtcbiAgICAgIHRoaXMudWkuc2hvd1RvYXN0KGBOZWVkcyAke2RlZj8udW5sb2NrWHAgPz8gMH0gWFAgdG8gdW5sb2NrIWApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuc2NlbmUudHJpZ2dlclRvb2xFZmZlY3QoaWQpO1xuXG4gICAgaWYgKGlkID09PSAncHRfcHJvYmUnKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3Rvb2wnKTtcbiAgICAgIHRoaXMuc2FtcGxlc0xvZ2dlZCArPSAxO1xuICAgICAgY29uc3QgcyA9IHRoaXMubGFzdFNhbXBsZTtcbiAgICAgIHRoaXMuYXdhcmRYcChcbiAgICAgICAgMjAsXG4gICAgICAgIGBQLVQgU2FtcGxlICMke3RoaXMuc2FtcGxlc0xvZ2dlZH06ICR7cy5wcmVzc3VyZUdQYS50b0ZpeGVkKDIpfSBHUGEsICR7cy50ZW1wS30gSyAoJHtzLnBoYXNlfSlgLFxuICAgICAgKTtcbiAgICAgIGlmIChzLnByZXNzdXJlR1BhID49IDAuOSkgdGhpcy50cmlnZ2VyQ29uY2VwdCgnZ2lnYXBhc2NhbCcpO1xuICAgIH0gZWxzZSBpZiAoaWQgPT09ICdzZWlzbWljX3NjYW5uZXInKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NvbmFyJyk7XG4gICAgICBjb25zdCBiYWwgPSBjb21wdXRlQmFsYW5jZVN0YXRlKHRoaXMucGFyYW1zLCB0aGlzLnNhbXBsZXNMb2dnZWQsIHRoaXMucGx1bWVzU2FtcGxlZCk7XG4gICAgICB0aGlzLmF3YXJkWHAoXG4gICAgICAgIDI1LFxuICAgICAgICBiYWwuaWNlVGhpY2tuZXNzS20gPiA1XG4gICAgICAgICAgPyBgU2Vpc21pYyBTY2FuOiAke2JhbC5pY2VUaGlja25lc3NLbX0ga20gSWNlIEJhcnJpZXIgZGV0ZWN0ZWQhIERlZXAgbm9kZXMgcmV2ZWFsZWQuYFxuICAgICAgICAgIDogJ1NlaXNtaWMgU2NhbjogTm8gSWNlIFZJSSBzZWFsISBMaXF1aWQgb2NlYW4gdG91Y2hlcyByb2NreSBjb3JlIGRpcmVjdGx5LicsXG4gICAgICApO1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdCgncGhvc3Bob3J1c19jeWNsZScpO1xuICAgIH0gZWxzZSBpZiAoaWQgPT09ICdwbHVtZV9zYW1wbGVyJykge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjb2xsZWN0Jyk7XG4gICAgICB0aGlzLnBsdW1lc1NhbXBsZWQgKz0gMTtcbiAgICAgIHRoaXMuYXdhcmRYcCgzMCwgYEh5ZHJvdGhlcm1hbCBQbHVtZSAjJHt0aGlzLnBsdW1lc1NhbXBsZWR9IHNhbXBsZWQhIFBob3NwaG9ydXMgU3VwcGx5IGJvb3N0ZWQuYCk7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0KCdoeWRyb3RoZXJtYWxfcGx1bWUnKTtcbiAgICB9IGVsc2UgaWYgKGlkID09PSAnY29udmVjdGlvbl9tb2RlbGVyJykge1xuICAgICAgdGhpcy5wYXJhbXMuY29udmVjdGlvbkFjdGl2ZSA9ICF0aGlzLnBhcmFtcy5jb252ZWN0aW9uQWN0aXZlO1xuICAgICAgdGhpcy5zY2VuZS5zZXRQYXJhbXModGhpcy5wYXJhbXMpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KHRoaXMucGFyYW1zLmNvbnZlY3Rpb25BY3RpdmUgPyAnYmFsYW5jZScgOiAnY2xpY2snKTtcbiAgICAgIHRoaXMudWkuc2hvd1RvYXN0KFxuICAgICAgICB0aGlzLnBhcmFtcy5jb252ZWN0aW9uQWN0aXZlXG4gICAgICAgICAgPyAnSWNlIENvbnZlY3Rpb24gJiBCcmluZSBDaGFubmVscyBBQ1RJVkUhIE51dHJpZW50cyBicmVhY2hpbmcgSWNlIFZJSSEnXG4gICAgICAgICAgOiAnSWNlIENvbnZlY3Rpb24gTW9kZWxlciBwYXVzZWQuJyxcbiAgICAgICk7XG4gICAgICBpZiAodGhpcy5wYXJhbXMuY29udmVjdGlvbkFjdGl2ZSkge1xuICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0KCdpY2VfY29udmVjdGlvbicpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuY2hlY2tWaWN0b3J5Q29uZGl0aW9uKCk7XG4gICAgdGhpcy5yZWZyZXNoV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGFyYW1zKHBhdGNoOiBQYXJ0aWFsPFBsYW5ldGFyeVBhcmFtcz4pOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5wYXJhbXMgPSB7IC4uLnRoaXMucGFyYW1zLCAuLi5wYXRjaCB9O1xuICAgIHRoaXMuc2NlbmUuc2V0UGFyYW1zKHRoaXMucGFyYW1zKTtcbiAgICB0aGlzLnVpLnN5bmNQYXJhbXModGhpcy5wYXJhbXMpO1xuICAgIHRoaXMuY2hlY2tWaWN0b3J5Q29uZGl0aW9uKCk7XG4gICAgdGhpcy5yZWZyZXNoV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHNlbGVjdFNjZW5hcmlvKGlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBzYyA9IFNDRU5BUklPUy5maW5kKChzKSA9PiBzLmlkID09PSBpZCk7XG4gICAgaWYgKCFzYykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgdGhpcy5hY3RpdmVTY2VuYXJpb0lkID0gc2MuaWQ7XG4gICAgdGhpcy5wYXJhbXMgPSB7XG4gICAgICAuLi50aGlzLnBhcmFtcyxcbiAgICAgIHdhdGVyTWFzc1BjdDogc2Mud2F0ZXJNYXNzUGN0LFxuICAgICAgaGVhdEZsdXg6IHNjLmhlYXRGbHV4LFxuICAgIH07XG4gICAgdGhpcy5zY2VuZS5zZXRQYXJhbXModGhpcy5wYXJhbXMpO1xuICAgIHRoaXMudWkuc3luY1BhcmFtcyh0aGlzLnBhcmFtcywgc2MuaWQpO1xuICAgIHRoaXMudWkuc2hvd1RvYXN0KGAke3NjLm5hbWV9OiAke3NjLmRlc2NyaXB0aW9ufWApO1xuICAgIHRoaXMuY2hlY2tWaWN0b3J5Q29uZGl0aW9uKCk7XG4gICAgdGhpcy5yZWZyZXNoV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQ29sbGVjdFBob3NwaG9ydXMoZGVwdGhLbTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdjb2xsZWN0Jyk7XG4gICAgdGhpcy5zYW1wbGVzTG9nZ2VkICs9IDE7XG4gICAgdGhpcy5hd2FyZFhwKDM1LCBgUGhvc3Bob3J1cyBOb2RlIGNvbGxlY3RlZCBhdCAke01hdGgucm91bmQoZGVwdGhLbSl9IGttISAoKzM1IFhQKWApO1xuICAgIHRoaXMudHJpZ2dlckNvbmNlcHQoJ3Bob3NwaG9ydXNfY3ljbGUnKTtcbiAgICB0aGlzLmNoZWNrVmljdG9yeUNvbmRpdGlvbigpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVQaGFzZUNoYW5nZWQocGhhc2U6IFdhdGVyUGhhc2UsIF9kZXB0aEttOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMucGhhc2VzRGlzY292ZXJlZC5pbmNsdWRlcyhwaGFzZSkpIHtcbiAgICAgIHRoaXMucGhhc2VzRGlzY292ZXJlZC5wdXNoKHBoYXNlKTtcbiAgICB9XG4gICAgaWYgKHBoYXNlID09PSAnSWNlIFZJJykge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjcnlzdGFsJywgMC45Mik7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0KCdpY2VfdmknKTtcbiAgICB9IGVsc2UgaWYgKHBoYXNlID09PSAnSWNlIFZJSScpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY3J5c3RhbCcsIDEuMTIpO1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdCgnaWNlX3ZpaScpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlVGVsZW1ldHJ5KHNhbXBsZTogRGVwdGhTYW1wbGUsIHB4OiBudW1iZXIsIHB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNpbVRpbWUgKz0gMSAvIDYwO1xuICAgIHRoaXMubGFzdFNhbXBsZSA9IHNhbXBsZTtcbiAgICB0aGlzLnByb2JlWCA9IHB4O1xuICAgIHRoaXMucHJvYmVZID0gcHk7XG5cbiAgICBpZiAoc2FtcGxlLnByZXNzdXJlR1BhID49IDEuMCAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0KCdnaWdhcGFzY2FsJyk7XG4gICAgfVxuXG4gICAgY29uc3QgYmFsYW5jZSA9IGNvbXB1dGVCYWxhbmNlU3RhdGUodGhpcy5wYXJhbXMsIHRoaXMuc2FtcGxlc0xvZ2dlZCwgdGhpcy5wbHVtZXNTYW1wbGVkKTtcbiAgICBjb25zdCBpc0JhbGFuY2VkID0gYmFsYW5jZS5zdGF0dXMgPT09ICdCQUxBTkNFRCAmIEhBQklUQUJMRSc7XG4gICAgaWYgKGlzQmFsYW5jZWQgJiYgIXRoaXMubGFzdEJhbGFuY2VkU3RhdGUgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdiYWxhbmNlJyk7XG4gICAgfVxuICAgIHRoaXMubGFzdEJhbGFuY2VkU3RhdGUgPSBpc0JhbGFuY2VkO1xuXG4gICAgdGhpcy51aS50aWNrVG9hc3QoMSAvIDYwKTtcbiAgICB0aGlzLnVpLnVwZGF0ZUhVRChzYW1wbGUsIGJhbGFuY2UsIHRoaXMucGFyYW1zLCB0aGlzLnhwLCB0aGlzLnVubG9ja2VkVG9vbHMsIHRoaXMuc2ltVGltZSk7XG4gICAgdGhpcy5yZWZyZXNoV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tWaWN0b3J5Q29uZGl0aW9uKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnZpY3RvcnlBY2hpZXZlZCB8fCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3QgYmFsYW5jZSA9IGNvbXB1dGVCYWxhbmNlU3RhdGUodGhpcy5wYXJhbXMsIHRoaXMuc2FtcGxlc0xvZ2dlZCwgdGhpcy5wbHVtZXNTYW1wbGVkKTtcbiAgICBjb25zdCBleHBsb3JlZEljZVZJSSA9IHRoaXMucGhhc2VzRGlzY292ZXJlZC5pbmNsdWRlcygnSWNlIFZJSScpO1xuICAgIGNvbnN0IGFsbFRvb2xzID0gdGhpcy51bmxvY2tlZFRvb2xzLmxlbmd0aCA+PSBUT09MUy5sZW5ndGg7XG5cbiAgICBpZiAoZXhwbG9yZWRJY2VWSUkgJiYgYWxsVG9vbHMgJiYgYmFsYW5jZS5zdGF0dXMgPT09ICdCQUxBTkNFRCAmIEhBQklUQUJMRScpIHtcbiAgICAgIHRoaXMudmljdG9yeUFjaGlldmVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnYmFsYW5jZScsIDEuMCk7XG4gICAgICB0aGlzLnBlcnNpc3RDaGVja3BvaW50KCk7XG4gICAgICB0aGlzLnNjcmVlbiA9ICd2aWN0b3J5JztcbiAgICAgIHRoaXMuc2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgICAgdGhpcy51aS5zZXRTY3JlZW4oJ3ZpY3RvcnknKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgYmFsYW5jZSA9IGNvbXB1dGVCYWxhbmNlU3RhdGUodGhpcy5wYXJhbXMsIHRoaXMuc2FtcGxlc0xvZ2dlZCwgdGhpcy5wbHVtZXNTYW1wbGVkKTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnhwLFxuICAgICAgeHA6IHRoaXMueHAsXG4gICAgICBsaXZlczogMyxcbiAgICAgIGRlcHRoS206IE1hdGgucm91bmQodGhpcy5sYXN0U2FtcGxlLmRlcHRoS20pLFxuICAgICAgbWF4RGVwdGhLbTogZ2V0TWF4RGVwdGhLbSh0aGlzLnBhcmFtcy53YXRlck1hc3NQY3QpLFxuICAgICAgcHJlc3N1cmVHUGE6IHRoaXMubGFzdFNhbXBsZS5wcmVzc3VyZUdQYSxcbiAgICAgIHRlbXBLOiB0aGlzLmxhc3RTYW1wbGUudGVtcEssXG4gICAgICBwaGFzZTogdGhpcy5sYXN0U2FtcGxlLnBoYXNlLFxuICAgICAgem9uZU5hbWU6IHRoaXMubGFzdFNhbXBsZS56b25lTmFtZSxcbiAgICAgIHNhbXBsZXNMb2dnZWQ6IHRoaXMuc2FtcGxlc0xvZ2dlZCxcbiAgICAgIHBsdW1lc1NhbXBsZWQ6IHRoaXMucGx1bWVzU2FtcGxlZCxcbiAgICAgIHVubG9ja2VkVG9vbHM6IFsuLi50aGlzLnVubG9ja2VkVG9vbHNdLFxuICAgICAgcGhhc2VzRGlzY292ZXJlZDogWy4uLnRoaXMucGhhc2VzRGlzY292ZXJlZF0sXG4gICAgICBiYWxhbmNlLFxuICAgICAgcGFyYW1zOiB7IC4uLnRoaXMucGFyYW1zIH0sXG4gICAgICB0dXRvcmlhbFN0ZXA6IHRoaXMudHV0b3JpYWxTdGVwLFxuICAgICAgYWN0aXZlQ29uY2VwdDogdGhpcy5hY3RpdmVDb25jZXB0LFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5wcm9iZVgpLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKHRoaXMucHJvYmVZKSxcbiAgICAgICAgZGVwdGhLbTogTWF0aC5yb3VuZCh0aGlzLmxhc3RTYW1wbGUuZGVwdGhLbSksXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hXaW5kb3dTdGF0ZSgpOiB2b2lkIHtcbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlID0gdGhpcy5idWlsZFN0YXRlU25hcHNob3QoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGV4cG9zZVdpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB0aGlzLmJ1aWxkU3RhdGVTbmFwc2hvdCgpLFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc2NlbmU/LnNpbVN0ZXAoZHQpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMucmVmcmVzaFdpbmRvd1N0YXRlKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLnNjZW5lPy5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHRoaXMuc2NlbmU/LnNldFBhdXNlZChmYWxzZSk7XG4gICAgICB9LFxuICAgICAgc3RhcnRFeHBlZGl0aW9uOiAoKSA9PiB0aGlzLnN0YXJ0RXhwZWRpdGlvbigpLFxuICAgICAgc2V0RGVwdGg6IChrbTogbnVtYmVyKSA9PiB7XG4gICAgICAgIHRoaXMuc2NlbmU/LnNldERlcHRoKGttKTtcbiAgICAgICAgdGhpcy5zY2VuZT8uc2ltU3RlcCgxIC8gNjApO1xuICAgICAgICB0aGlzLnJlZnJlc2hXaW5kb3dTdGF0ZSgpO1xuICAgICAgfSxcbiAgICAgIHNlbGVjdFNjZW5hcmlvOiAoaWQ6IHN0cmluZykgPT4gdGhpcy5zZWxlY3RTY2VuYXJpbyhpZCksXG4gICAgICB1c2VUb29sOiAoaWQ6IFRvb2xJZCkgPT4gdGhpcy51c2VUb29sKGlkKSxcbiAgICAgIGRpc21pc3NPdmVybGF5OiAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA+PSAwKSB0aGlzLnNraXBUdXRvcmlhbCgpO1xuICAgICAgICBpZiAodGhpcy5hY3RpdmVDb25jZXB0KSB0aGlzLmRpc21pc3NDb25jZXB0KCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cblxuY29uc3QgY29udHJvbGxlciA9IG5ldyBBYnlzc2FsR2FtZUNvbnRyb2xsZXIoKTtcbnZvaWQgY29udHJvbGxlci5ib290KCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdzb25hcidcbiAgfCAnY2xpY2snXG4gIHwgJ2NyeXN0YWwnXG4gIHwgJ2NvbGxlY3QnXG4gIHwgJ2JhbGFuY2UnXG4gIHwgJ3Rvb2wnXG4gIHwgJ2FsZXJ0JztcblxuZXhwb3J0IGNsYXNzIEFieXNzYWxBdWRpbyB7XG4gIHByaXZhdGUgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzYsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2FieXNzYWxfaWNlX3ZpaV9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDcwLFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2FieXNzYWxfYmdtLm1wMycsXG4gICAgICBzb25hcjogJ2Fzc2V0cy9hdWRpby9zb25hcl9waW5nLndhdicsXG4gICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnLFxuICAgICAgY3J5c3RhbDogJ2Fzc2V0cy9hdWRpby9jcnlzdGFsX2NoaW1lLndhdicsXG4gICAgICBjb2xsZWN0OiAnYXNzZXRzL2F1ZGlvL3NhbXBsZV9jb2xsZWN0LndhdicsXG4gICAgICBiYWxhbmNlOiAnYXNzZXRzL2F1ZGlvL2JhbGFuY2VfY2hpbWUud2F2JyxcbiAgICAgIHRvb2w6ICdhc3NldHMvYXVkaW8vdG9vbF9kZXBsb3kud2F2JyxcbiAgICAgIGFsZXJ0OiAnYXNzZXRzL2F1ZGlvL2FsZXJ0X3ByZXNzdXJlLndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzYsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXkoa2V5OiBTZnhLZXksIHJhdGUgPSAxLjApOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeChrZXksIHsgcmF0ZSwgaml0dGVyOiAwLjA0IH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDb25jZXB0RGVmLCBDb25jZXB0SWQsIFNjZW5hcmlvRGVmLCBUb29sRGVmLCBUdXRvcmlhbFN0ZXAgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBbXSA9IFtcbiAge1xuICAgIHRpdGxlOiAnV2VsY29tZSB0byBhIDEsMDAwLWttIFdhdGVyIFdvcmxkIScsXG4gICAgYm9keTpcbiAgICAgICdFYXJ0aCBpcyBvbmx5IDAuMDIlIHdhdGVyIGJ5IG1hc3MuIFRoaXMgcm9ja3kgZXhvcGxhbmV0IGlzIDEwJSB3YXRlciBcdTIwMTQgY3JlYXRpbmcgYSBnbG9iYWwgb2NlYW4gMSwwMDAga20gZGVlcCEgWW91ciBtaXNzaW9uIGlzIHRvIHBpbG90IHRoZSByZXNlYXJjaCBwcm9iZSBkb3duIHRvIHRoZSBzZWFmbG9vciBhbmQgdGVzdCB3aGV0aGVyIGxpZmUtZXNzZW50aWFsIHBob3NwaG9ydXMgY2FuIGVzY2FwZSB0aGUgY3J1c2hpbmcgZGVwdGhzLicsXG4gICAgaGludDogJ0NsaWNrIE5leHQgdG8gbGVhcm4gaG93IHRvIHBpbG90IHlvdXIgZGVlcC1vY2VhbiBwcm9iZS4nLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICdQaWxvdCBZb3VyIEhpZ2gtUHJlc3N1cmUgUHJvYmUnLFxuICAgIGJvZHk6XG4gICAgICAnRGl2ZSBkZWVwZXIgaW50byB0aGUgb2NlYW4gY29sdW1uIHVzaW5nIFcgLyBTLCBVcCAvIERvd24gYXJyb3cga2V5cywgb3IgdGhlIG9uLXNjcmVlbiBESVZFIGFuZCBBU0NFTkQgYnV0dG9ucy4gV2F0Y2ggdGhlIGdsb3dpbmcgc2FwcGhpcmUgd2F0ZXJzIGRhcmtlbiBhcyBwcmVzc3VyZSBjbGltYnMgdG93YXJkIDEwIEdpZ2FwYXNjYWxzIChHUGEpIScsXG4gICAgaGludDogJ1RyeSBkaXZpbmcgZG93biB0byBjb2xsZWN0IGdsb3dpbmcgZ29sZGVuLWVtZXJhbGQgUGhvc3Bob3J1cyBOb2Rlcy4nLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICdSZWFkIHRoZSBMaXZlIFAtVCBQaGFzZSBEaWFncmFtJyxcbiAgICBib2R5OlxuICAgICAgJ0NoZWNrIHRoZSBQcmVzc3VyZS1UZW1wZXJhdHVyZSAoUC1UKSBjaGFydCBvbiB0aGUgcmlnaHQuIFRoZSBwdWxzaW5nIGRvdCB0cmFja3MgeW91ciBwcm9iZSBpbiByZWFsIHRpbWUuIEF0IGV4dHJlbWUgcHJlc3N1cmUsIGV2ZW4gc2NvcmNoaW5nLWhvdCB3YXRlciBmcmVlemVzIHNvbGlkIGludG8gZXhvdGljIGN1YmljIEljZSBWSUkhJyxcbiAgICBoaW50OiAnQWRqdXN0IHRoZSBXYXRlciBNYXNzICUgYW5kIEludGVybmFsIEhlYXQgRmx1eCBzbGlkZXJzIGFueXRpbWUgdG8gc2VlIHRoZSBQLVQgY3VydmUgc2hpZnQuJyxcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnQmFsYW5jZSB0aGUgUGhvc3Bob3J1cyBGdWxjcnVtJyxcbiAgICBib2R5OlxuICAgICAgJ0V4b3RpYyBJY2UgVklJIGNhbiBzZWFsIG1pbmVyYWwgbnV0cmllbnRzIGF3YXkgZnJvbSB0aGUgb2NlYW4gYWJvdmUuIFVzZSB5b3VyIHVubG9ja2FibGUgR2VvcGh5c2ljcyBUb29scyAoa2V5cyAxXHUyMDEzNCkgdG8gbG9nIHNhbXBsZXMsIHNjYW4gaWNlIHRoaWNrbmVzcywgc2FtcGxlIGh5ZHJvdGhlcm1hbCBwbHVtZXMsIGFuZCB0cmlnZ2VyIGljZSBjb252ZWN0aW9uIHRvIGJhbGFuY2UgdGhlIFBob3NwaG9ydXMgU2NhbGUhJyxcbiAgICBoaW50OiAnQ2xpY2sgU3RhcnQgRXhwbG9yaW5nIHRvIGJlZ2luIHlvdXIgZXhwZWRpdGlvbiEnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFRPT0xTOiBUb29sRGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ3B0X3Byb2JlJyxcbiAgICBuYW1lOiAnUC1UIFBoYXNlIFByb2JlJyxcbiAgICBzaG9ydE5hbWU6ICdQLVQgUHJvYmUnLFxuICAgIGtleUhpbnQ6ICcxJyxcbiAgICB1bmxvY2tYcDogMCxcbiAgICBpY29uOiAnXHVEODNDXHVERjIxXHVGRTBGJyxcbiAgICBzdW1tYXJ5OiAnTG9ncyBleGFjdCBQcmVzc3VyZSAoR1BhKSAmIFRlbXBlcmF0dXJlIChLKSBhdCB5b3VyIGN1cnJlbnQgZGVwdGggKCsyMCBYUCkuJyxcbiAgICByZWFsV29ybGRSb2xlOiAnRGVlcC1zZWEgQ1REIChDb25kdWN0aXZpdHktVGVtcGVyYXR1cmUtRGVwdGgpIHNlbnNvcnMgdXNlZCBvbiBvY2Vhbm9ncmFwaHkgbGFuZGVycy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzZWlzbWljX3NjYW5uZXInLFxuICAgIG5hbWU6ICdTZWlzbWljIEljZSBTY2FubmVyJyxcbiAgICBzaG9ydE5hbWU6ICdJY2UgU2Nhbm5lcicsXG4gICAga2V5SGludDogJzInLFxuICAgIHVubG9ja1hwOiA2MCxcbiAgICBpY29uOiAnXHVEODNEXHVEQ0UxJyxcbiAgICBzdW1tYXJ5OiAnRmlyZXMgYW4gYWNvdXN0aWMgc29uYXIgd2F2ZSB0byBtZWFzdXJlIEljZSBWSS9WSUkgdGhpY2tuZXNzIGFuZCByZXZlYWwgaGlkZGVuIHBob3NwaG9ydXMgKCsyNSBYUCkuJyxcbiAgICByZWFsV29ybGRSb2xlOiAnSWNlLXBlbmV0cmF0aW5nIHJhZGFyICYgc2Vpc21vbWV0ZXJzIHBsYW5uZWQgZm9yIGljeSBvY2VhbiBtb29uIG1pc3Npb25zLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BsdW1lX3NhbXBsZXInLFxuICAgIG5hbWU6ICdIeWRyb3RoZXJtYWwgUGx1bWUgU2FtcGxlcicsXG4gICAgc2hvcnROYW1lOiAnUGx1bWUgU2FtcGxlcicsXG4gICAga2V5SGludDogJzMnLFxuICAgIHVubG9ja1hwOiAxNDAsXG4gICAgaWNvbjogJ1x1RDgzRVx1RERFQScsXG4gICAgc3VtbWFyeTogJ0NhcHR1cmVzIGhvdCBtaW5lcmFsIHBsdW1lcyBmcm9tIHZlbnRzICYgZGVlcCB3YXRlciB0byBib29zdCBQaG9zcGhvcnVzIFN1cHBseSAoKzMwIFhQKS4nLFxuICAgIHJlYWxXb3JsZFJvbGU6ICdUaXRhbml1bSBpc29iYXJpYyBmbHVpZCBzYW1wbGVycyBkZXBsb3llZCBieSBkZWVwIHN1Ym1lcnNpYmxlcyBhdCBibGFjayBzbW9rZXJzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NvbnZlY3Rpb25fbW9kZWxlcicsXG4gICAgbmFtZTogJ0NvbnZlY3Rpb24tQ3VycmVudCBNb2RlbGVyJyxcbiAgICBzaG9ydE5hbWU6ICdDb252ZWN0aW9uIFNpbScsXG4gICAga2V5SGludDogJzQnLFxuICAgIHVubG9ja1hwOiAyNDAsXG4gICAgaWNvbjogJ1x1RDgzQ1x1REYwMCcsXG4gICAgc3VtbWFyeTogJ1RvZ2dsZXMgc29saWQtc3RhdGUgaWNlIGNvbnZlY3Rpb24gJiBzYWx0eSBicmluZSBjaGFubmVscyB0aHJvdWdoIEljZSBWSUkgdG8gZGVsaXZlciBudXRyaWVudHMgdXB3YXJkIScsXG4gICAgcmVhbFdvcmxkUm9sZTogJ1N1cGVyY29tcHV0ZXIgcGxhbmV0YXJ5IGludGVyaW9yIG1vZGVscyB0ZXN0aW5nIG51dHJpZW50IHRyYW5zcG9ydCBvbiBvY2VhbiBleG9wbGFuZXRzLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVFM6IFJlY29yZDxDb25jZXB0SWQsIENvbmNlcHREZWY+ID0ge1xuICB3YXRlcl93b3JsZDoge1xuICAgIGlkOiAnd2F0ZXJfd29ybGQnLFxuICAgIHRpdGxlOiAnV2hhdCBJcyBhIFdhdGVyIFdvcmxkPycsXG4gICAgYmFkZ2U6ICdQTEFORVRBUlkgU0NBTEUnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdBIFdhdGVyIFdvcmxkIGlzIGEgcm9ja3kgcGxhbmV0IHdpdGggZmFyIG1vcmUgd2F0ZXIgdGhhbiBFYXJ0aCBcdTIwMTQgYXJvdW5kIDEwJSBvZiBpdHMgdG90YWwgbWFzcyBpbnN0ZWFkIG9mIEVhcnRoXHUyMDE5cyB0aW55IDAuMDIlLicsXG4gICAgc2NpZW5jZURldGFpbDpcbiAgICAgICdXaXRoIDUwMFx1MDBENyBtb3JlIHdhdGVyIGJ5IG1hc3MsIG9jZWFucyBkcm93biBldmVyeSBtb3VudGFpbiBhbmQgcGx1bmdlIGh1bmRyZWRzIG9mIGtpbG9tZXRlcnMgZGVlcCB3aXRoIHplcm8gZHJ5IGNvbnRpbmVudHMuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ0FzdHJvbm9tZXJzIHN0dWR5IGV4b3BsYW5ldHMgbGlrZSBLZXBsZXItMTM4IGQgYW5kIEdKIDEyMTQgYiB0byBsZWFybiBob3cgZGVlcCB3YXRlciBvY2VhbnMgYmVoYXZlIGFjcm9zcyB0aGUgZ2FsYXh5LicsXG4gIH0sXG4gIGdpZ2FwYXNjYWw6IHtcbiAgICBpZDogJ2dpZ2FwYXNjYWwnLFxuICAgIHRpdGxlOiAnQ3J1c2hpbmcgUHJlc3N1cmU6IEdpZ2FwYXNjYWxzIChHUGEpJyxcbiAgICBiYWRnZTogJ1BIWVNJQ1MgVU5JVCcsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0EgR2lnYXBhc2NhbCAoR1BhKSBpcyBhIGdpYW50IHVuaXQgb2YgcHJlc3N1cmUuIEp1c3QgMSBHUGEgZXF1YWxzIG5lYXJseSAxMCwwMDAgdGltZXMgRWFydGhcdTIwMTlzIGFpciBwcmVzc3VyZSBhdCBzZWEgbGV2ZWwhJyxcbiAgICBzY2llbmNlRGV0YWlsOlxuICAgICAgJ1RoYXQgaXMgYWJvdXQgMTBcdTAwRDcgc3Ryb25nZXIgdGhhbiB0aGUgYm90dG9tIG9mIEVhcnRoXHUyMDE5cyBkZWVwZXN0IE1hcmlhbmEgVHJlbmNoLiBFdmVyeSAxMDAga20geW91IGRpdmUgYWRkcyByb3VnaGx5IDEgR1BhIG9mIHNxdWVlemluZyBmb3JjZS4nLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnU2NpZW50aXN0cyByZWNyZWF0ZSBtdWx0aS1HUGEgcHJlc3N1cmVzIGluIGxhYnMgdXNpbmcgRGlhbW9uZCBBbnZpbCBDZWxscyB0aGF0IHNxdWVlemUgdGlueSB3YXRlciBkcm9wbGV0cyBiZXR3ZWVuIHR3byBkaWFtb25kcy4nLFxuICB9LFxuICBpY2Vfdmk6IHtcbiAgICBpZDogJ2ljZV92aScsXG4gICAgdGl0bGU6ICdIaWdoLVByZXNzdXJlIEljZSBWSScsXG4gICAgYmFkZ2U6ICdQSEFTRSBUUkFOU0lUSU9OJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnTm9ybWFsIGZyZWV6ZXIgaWNlIChJY2UgSWgpIGZsb2F0cyBiZWNhdXNlIGl0cyBtb2xlY3VsZXMgYXJlIHNwYWNlZCBvdXQuIEFib3ZlIDAuNjMgR1BhLCBwcmVzc3VyZSBwYWNrcyB3YXRlciBtb2xlY3VsZXMgdGlnaHRseSBpbnRvIGRlbnNlciBJY2UgVkkgdGhhdCBzaW5rcyEnLFxuICAgIHNjaWVuY2VEZXRhaWw6XG4gICAgICAnRXZlbiB3aGVuIGRlZXAgd2F0ZXIgaXMgd2FybWVyIHRoYW4gYSBzdW1tZXIgZGF5LCBjcnVzaGluZyBwcmVzc3VyZSBmb3JjZXMgbW9sZWN1bGVzIHRvIGxvY2sgaW50byBhIGRlbnNlIGNyeXN0YWwgbGF0dGljZS4nLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnSWNlIFZJIGlzIGJlbGlldmVkIHRvIGZvcm0gaW5zaWRlIG1hc3NpdmUgaWN5IG1vb25zIGxpa2UgSnVwaXRlclx1MjAxOXMgR2FueW1lZGUgYW5kIFNhdHVyblx1MjAxOXMgVGl0YW4uJyxcbiAgfSxcbiAgaWNlX3ZpaToge1xuICAgIGlkOiAnaWNlX3ZpaScsXG4gICAgdGl0bGU6ICdFeG90aWMgSWNlIFZJSSBcdTIwMTQgSG90LCBSb2NrLUhhcmQgSWNlJyxcbiAgICBiYWRnZTogJ0VYT1RJQyBDUllTVEFMJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQWJvdmUgMi4yIEdQYSwgd2F0ZXIgZnJlZXplcyBpbnRvIGV4b3RpYyBJY2UgVklJOiBhIHN1cGVyLWRlbnNlIGN1YmljIGNyeXN0YWwgbGF0dGljZSB0aGF0IHN0YXlzIHNvbGlkIGV2ZW4gYWJvdmUgMzAwIFx1MDBCMEMgKDU3MCBcdTAwQjBGKSEnLFxuICAgIHNjaWVuY2VEZXRhaWw6XG4gICAgICAnSW5zdGVhZCBvZiBtZWx0aW5nIGZyb20gaGVhdCwgdGhlIGltbWVuc2Ugd2VpZ2h0IG9mIGEgMSwwMDAta20gb2NlYW4gbG9ja3MgdGhlIHNlYWZsb29yIHVuZGVyIGh1bmRyZWRzIG9mIGtpbG9tZXRlcnMgb2Ygc2hpbW1lcmluZyBjdWJpYyBpY2UuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ1JlYWwgSWNlIFZJSSB3YXMgZGlzY292ZXJlZCB0cmFwcGVkIGluc2lkZSBuYXR1cmFsIGRpYW1vbmRzIGZvcmdlZCBkZWVwIGluc2lkZSBFYXJ0aFx1MjAxOXMgbWFudGxlIScsXG4gIH0sXG4gIHBob3NwaG9ydXNfY3ljbGU6IHtcbiAgICBpZDogJ3Bob3NwaG9ydXNfY3ljbGUnLFxuICAgIHRpdGxlOiAnVGhlIFBob3NwaG9ydXMgQ3ljbGUgJiBCYWxhbmNlIEZ1bGNydW0nLFxuICAgIGJhZGdlOiAnQVNUUk9CSU9MT0dZJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnUGhvc3Bob3J1cyBpcyBhbiBlc3NlbnRpYWwgYnVpbGRpbmcgYmxvY2sgZm9yIEROQSBhbmQgY2VsbCBlbmVyZ3kuIE9uIEVhcnRoLCByYWluIHdhc2hlcyBwaG9zcGhvcnVzIG9mZiByb2NreSBjb250aW5lbnRzIGludG8gdGhlIHNlYS4nLFxuICAgIHNjaWVuY2VEZXRhaWw6XG4gICAgICAnT24gYSB3YXRlciB3b3JsZCB3aXRoIG5vIGNvbnRpbmVudHMgYW5kIGEgdGhpY2sgSWNlIFZJSSBzZWFmbG9vciwgcGhvc3Bob3J1cyBjYW4gZ2V0IHRyYXBwZWQgaW4gdGhlIHJvY2sgYmVsb3cgXHUyMDE0IHN0YXJ2aW5nIGxpZmUgYWJvdmUgdW5sZXNzIHBsdW1lcyBvciBjb252ZWN0aW9uIGxpZnQgaXQgdXAuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ0FzdHJvYmlvbG9naXN0cyB1c2UgbnV0cmllbnQtYmFsYW5jZSBtb2RlbHMgdG8gZmlndXJlIG91dCB3aGljaCBvY2VhbiBleG9wbGFuZXRzIGNhbiBzdXBwb3J0IGxpdmluZyBlY29zeXN0ZW1zLicsXG4gIH0sXG4gIGh5ZHJvdGhlcm1hbF9wbHVtZToge1xuICAgIGlkOiAnaHlkcm90aGVybWFsX3BsdW1lJyxcbiAgICB0aXRsZTogJ0h5ZHJvdGhlcm1hbCBWZW50cyAmIE1pbmVyYWwgUGx1bWVzJyxcbiAgICBiYWRnZTogJ0RFRVAgR0VPTE9HWScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0h5ZHJvdGhlcm1hbCB2ZW50cyBhcmUgdW5kZXJ3YXRlciBob3Qgc3ByaW5ncyBoZWF0ZWQgYnkgYSBwbGFuZXRcdTIwMTlzIHJvY2t5IGNvcmUsIHNob290aW5nIGNsb3VkcyBvZiBkaXNzb2x2ZWQgbWluZXJhbHMgdXB3YXJkLicsXG4gICAgc2NpZW5jZURldGFpbDpcbiAgICAgICdJZiBhIHdhdGVyIHdvcmxkXHUyMDE5cyBpbnRlcmlvciBpcyBob3QgZW5vdWdoLCBzdXBlcmhlYXRlZCBtaW5lcmFsIHBsdW1lcyBjYW4gbWVsdCBsb2NhbCBwb2NrZXRzIGF0IHRoZSBiYXNlIG9mIHRoZSBpY2UgYW5kIGNhcnJ5IHBob3NwaG9ydXMgdG93YXJkIHRoZSBsaXF1aWQgb2NlYW4uJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ09uIEVhcnRoLCBkZWVwLXNlYSBoeWRyb3RoZXJtYWwgdmVudHMgc3VwcG9ydCB0aHJpdmluZyBlY29zeXN0ZW1zIGNvbXBsZXRlbHkgd2l0aG91dCBzdW5saWdodC4nLFxuICB9LFxuICBpY2VfY29udmVjdGlvbjoge1xuICAgIGlkOiAnaWNlX2NvbnZlY3Rpb24nLFxuICAgIHRpdGxlOiAnU29saWQtU3RhdGUgSWNlIENvbnZlY3Rpb24gJiBCcmluZSBQbHVtZXMnLFxuICAgIGJhZGdlOiAnUExBTkVUQVJZIEVOR0lORScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0V2ZW4gc29saWQgcm9jay1oYXJkIGljZSBjYW4gc2xvd2x5IGZsb3cgb3ZlciBtaWxsaW9ucyBvZiB5ZWFycyBsaWtlIHdhcm0gdGFmZnkhIFdhcm0gSWNlIFZJSSByaXNlcyB3aGlsZSBjb29sZXIgaWNlIHNpbmtzLicsXG4gICAgc2NpZW5jZURldGFpbDpcbiAgICAgICdDb21iaW5lZCB3aXRoIHNhbHR5IGJyaW5lIGNoYW5uZWxzLCBzb2xpZC1zdGF0ZSBjb252ZWN0aW9uIGNhbiBmZXJyeSB0cmFwcGVkIHBob3NwaG9ydXMgZnJvbSB0aGUgcm9ja3kgY29yZSB1cCB0aHJvdWdoIHRoZSBJY2UgVklJIG1hbnRsZSB0byB0aGUgbGlxdWlkIG9jZWFuIScsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdHZW9waHlzaWNpc3RzIG1vZGVsIGljZSBjb252ZWN0aW9uIHRvIHByZWRpY3QgaGFiaXRhYmlsaXR5IG9uIEV1cm9wYSwgRW5jZWxhZHVzLCBhbmQgZGlzdGFudCBvY2VhbiBleG9wbGFuZXRzLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgU0NFTkFSSU9TOiBTY2VuYXJpb0RlZltdID0gW1xuICB7XG4gICAgaWQ6ICdjbGFzc2ljX3dhdGVyX3dvcmxkJyxcbiAgICBuYW1lOiAnMTAlIFdhdGVyIFdvcmxkICgxLDAwMCBrbSknLFxuICAgIHdhdGVyTWFzc1BjdDogMTAuMCxcbiAgICBoZWF0Rmx1eDogMS4wLFxuICAgIGRlc2NyaXB0aW9uOiAnRGVlcCAxLDAwMC1rbSBvY2VhbiB3aXRoIGEgdGhpY2sgZXhvdGljIEljZSBWSUkgc2VhZmxvb3IgYmFycmllciBsb2NraW5nIG51dHJpZW50cyBhd2F5LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2hvdF9wbHVtZV93b3JsZCcsXG4gICAgbmFtZTogJ0hpZ2gtSGVhdCBIeWRyb3RoZXJtYWwgV29ybGQnLFxuICAgIHdhdGVyTWFzc1BjdDogMTAuMCxcbiAgICBoZWF0Rmx1eDogMi4xLFxuICAgIGRlc2NyaXB0aW9uOiAnU3Ryb25nIGludGVybmFsIGNvcmUgaGVhdCB0aGlucyB0aGUgSWNlIFZJSSBiYXJyaWVyIGFuZCBmdWVscyBwb3dlcmZ1bCBtaW5lcmFsIHBsdW1lcy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzdXBlcl9vY2VhbicsXG4gICAgbmFtZTogJzE1JSBTdXBlci1PY2VhbiAoMSw0NTAga20pJyxcbiAgICB3YXRlck1hc3NQY3Q6IDE1LjAsXG4gICAgaGVhdEZsdXg6IDAuOSxcbiAgICBkZXNjcmlwdGlvbjogJ0V4dHJlbWUgY3J1c2hpbmcgcHJlc3N1cmVzIHVwIHRvIDE0KyBHUGEgd2l0aCBhIG1hc3NpdmUgSWNlIFZJSSBjcnlzdGFsIG1hbnRsZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdlYXJ0aF9yZWZlcmVuY2UnLFxuICAgIG5hbWU6ICdFYXJ0aCBSZWZlcmVuY2UgKDAuMDIlIEhcdTIwODJPKScsXG4gICAgd2F0ZXJNYXNzUGN0OiAwLjAyLFxuICAgIGhlYXRGbHV4OiAxLjAsXG4gICAgZGVzY3JpcHRpb246ICdDb21wYXJlIHdpdGggRWFydGg6IG9ubHkgMTEga20gZGVlcCAofjAuMSBHUGEpLCB6ZXJvIGV4b3RpYyBpY2UsIGZyZWUgcm9jay13YXRlciBudXRyaWVudCBjeWNsaW5nIScsXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IEJhbGFuY2VTdGF0ZSwgRGVwdGhTYW1wbGUsIFBsYW5ldGFyeVBhcmFtcywgV2F0ZXJQaGFzZSB9IGZyb20gJy4vdHlwZXMnO1xuXG4vKipcbiAqIENvbXB1dGVzIG1heGltdW0gb2NlYW4gKyBoaWdoLXByZXNzdXJlIGljZSBkZXB0aCBpbiBrbSBmcm9tIHBsYW5ldGFyeSB3YXRlciBtYXNzICUuXG4gKiBFYXJ0aCAoMC4wMiUgd2F0ZXIgYnkgbWFzcykgaGFzIH4xMSBrbSBtYXggb2NlYW4gZGVwdGggKE1hcmlhbmEgVHJlbmNoKS5cbiAqIEEgMTAlIHdhdGVyLW1hc3Mgcm9ja3kgZXhvcGxhbmV0IHBsdW5nZXMgfjEsMDAwIGttIGRlZXAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRNYXhEZXB0aEttKHdhdGVyTWFzc1BjdDogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDAuMDIsIE1hdGgubWluKDE1LCB3YXRlck1hc3NQY3QpKTtcbiAgaWYgKGNsYW1wZWQgPD0gMC4xKSB7XG4gICAgcmV0dXJuIE1hdGgucm91bmQoMTEgKyAoY2xhbXBlZCAtIDAuMDIpICogMTEwMCk7XG4gIH1cbiAgcmV0dXJuIE1hdGgucm91bmQoMTAwICsgY2xhbXBlZCAqIDkwKTtcbn1cblxuLyoqXG4gKiBIeWRyb3N0YXRpYyBwcmVzc3VyZSBpbiBHaWdhcGFzY2FscyAoR1BhKSBhdCBkZXB0aCB6IChrbSkuXG4gKiBBdCAwIGttOiAwLjAwMDEgR1BhICgxIGF0bSkuXG4gKiBBdCAxLDAwMCBrbSBvbiBhIHJvY2t5IHdhdGVyIHdvcmxkOiB+MTAuMCBHUGEuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRQcmVzc3VyZUdQYShkZXB0aEttOiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCB6ID0gTWF0aC5tYXgoMCwgZGVwdGhLbSk7XG4gIC8vIFNsaWdodCBjb21wcmVzc2lvbiBib29zdCBhdCBncmVhdCBkZXB0aHMgd2hlcmUgd2F0ZXIvaWNlIGRlbnNpdHkgcmVhY2hlcyB+MS4zLTEuNSBnL2NtXHUwMEIzXG4gIGNvbnN0IGRlbnNpdHlGYWN0b3IgPSAxICsgMC4wMDAxOCAqIHo7XG4gIGNvbnN0IHAgPSAwLjAwMDEgKyAoeiAvIDEwMCkgKiAwLjg1ICogZGVuc2l0eUZhY3RvcjtcbiAgcmV0dXJuIE1hdGgubWluKDE0LjUsIE51bWJlcihwLnRvRml4ZWQoNCkpKTtcbn1cblxuLyoqXG4gKiBUZW1wZXJhdHVyZSBpbiBLZWx2aW4gKEspIGF0IGRlcHRoIHogKGttKSBhbG9uZyB0aGUgcGxhbmV0J3MgdGhlcm1hbCBwcm9maWxlLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZ2V0VGVtcGVyYXR1cmVLKGRlcHRoS206IG51bWJlciwgaGVhdEZsdXg6IG51bWJlciwgbWF4RGVwdGhLbTogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgeiA9IE1hdGgubWF4KDAsIGRlcHRoS20pO1xuICBjb25zdCBmcmFjID0gbWF4RGVwdGhLbSA+IDAgPyBNYXRoLm1pbigxLCB6IC8gbWF4RGVwdGhLbSkgOiAwO1xuICAvLyBTdXJmYWNlIG9jZWFuIH4yODIgSyAoOSBcdTAwQjBDKSwgcmlzaW5nIHZpYSBhZGlhYmF0aWMgY29tcHJlc3Npb24gKyBnZW90aGVybWFsIGNvcmUgaGVhdFxuICAvLyBBdCAxMCUgd2F0ZXIgKDEsMDAwIGttKSAmIDEuMHggaGVhdCBmbHV4OiB+MzA1IEsgYXQgMTIwIGttIChMaXF1aWQpLCB+MzMwIEsgYXQgMjYwIGttIChJY2UgVkkvVklJKSwgfjQ5NSBLICgyMjIgXHUwMEIwQykgYXQgMSwwMDAga20gKEV4b3RpYyBJY2UgVklJKVxuICAvLyBBdCAyLjN4IGhlYXQgZmx1eDogcmlzZXMgcGFzdCB+NjQwIEsgYXQgMSwwMDAga20sIG1lbHRpbmcgdGhlIGJhc2Ugb2YgSWNlIFZJSSFcbiAgY29uc3Qgc3VyZmFjZUsgPSAyODAgKyAoaGVhdEZsdXggLSAxLjApICogMTQ7XG4gIGNvbnN0IGFkaWFiYXRpY1Jpc2UgPSAxNiAqIE1hdGgubG9nMXAoeiAvIDI1KTtcbiAgY29uc3QgY29yZUdyYWRpZW50ID0gZnJhYyAqIGZyYWMgKiAoMTM1ICogaGVhdEZsdXgpICsgZnJhYyAqICg0NiAqIGhlYXRGbHV4KTtcbiAgcmV0dXJuIE1hdGgucm91bmQoc3VyZmFjZUsgKyBhZGlhYmF0aWNSaXNlICsgY29yZUdyYWRpZW50KTtcbn1cblxuLyoqXG4gKiBNZWx0aW5nIGN1cnZlIGZvciBJY2UgVkkgKDAuNjMgR1BhIHRvIDIuMiBHUGEpIGluIEtlbHZpbi5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGljZVZJTWVsdFRlbXBLKHByZXNzdXJlR1BhOiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gMjczICsgKHByZXNzdXJlR1BhIC0gMC42MykgKiA1Mjtcbn1cblxuLyoqXG4gKiBNZWx0aW5nIGN1cnZlIGZvciBleG90aWMgY3ViaWMgSWNlIFZJSSAoPj0gMi4yIEdQYSkgaW4gS2VsdmluLlxuICogQXQgMi4yIEdQYTogfjM1NSBLICg4MiBcdTAwQjBDKS4gQXQgMTAgR1BhOiB+NjI1IEsgKDM1MiBcdTAwQjBDKS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGljZVZJSU1lbHRUZW1wSyhwcmVzc3VyZUdQYTogbnVtYmVyKTogbnVtYmVyIHtcbiAgaWYgKHByZXNzdXJlR1BhIDwgMi4yKSByZXR1cm4gMDtcbiAgcmV0dXJuIDM1NSArIE1hdGgucG93KHByZXNzdXJlR1BhIC0gMi4yLCAwLjg2KSAqIDQ2O1xufVxuXG4vKipcbiAqIENsYXNzaWZpZXMgdGhlIHdhdGVyIHBoYXNlIGZyb20gUHJlc3N1cmUgKEdQYSkgYW5kIFRlbXBlcmF0dXJlIChLKS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdldFdhdGVyUGhhc2UocHJlc3N1cmVHUGE6IG51bWJlciwgdGVtcEs6IG51bWJlcik6IFdhdGVyUGhhc2Uge1xuICBpZiAocHJlc3N1cmVHUGEgPCAwLjIxICYmIHRlbXBLIDw9IDI3My4xNSAtIHByZXNzdXJlR1BhICogMTA1KSB7XG4gICAgcmV0dXJuICdJY2UgSWgnO1xuICB9XG4gIGlmIChwcmVzc3VyZUdQYSA+PSAyLjIgJiYgdGVtcEsgPD0gaWNlVklJTWVsdFRlbXBLKHByZXNzdXJlR1BhKSkge1xuICAgIHJldHVybiAnSWNlIFZJSSc7XG4gIH1cbiAgaWYgKHByZXNzdXJlR1BhID49IDAuNjMgJiYgcHJlc3N1cmVHUGEgPCAyLjIgJiYgdGVtcEsgPD0gaWNlVklNZWx0VGVtcEsocHJlc3N1cmVHUGEpKSB7XG4gICAgcmV0dXJuICdJY2UgVkknO1xuICB9XG4gIHJldHVybiAnTGlxdWlkIFdhdGVyJztcbn1cblxuLyoqXG4gKiBGcmllbmRseSBLLTEyIG9jZWFub2dyYXBoaWMgem9uZSBsYWJlbCBmb3IgYSBkZXB0aCAmIHBoYXNlLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZ2V0Wm9uZU5hbWUoZGVwdGhLbTogbnVtYmVyLCBtYXhEZXB0aEttOiBudW1iZXIsIHBoYXNlOiBXYXRlclBoYXNlKTogc3RyaW5nIHtcbiAgaWYgKHBoYXNlID09PSAnSWNlIFZJSScpIHJldHVybiAnRXhvdGljIEljZSBWSUkgTWFudGxlJztcbiAgaWYgKHBoYXNlID09PSAnSWNlIFZJJykgcmV0dXJuICdIaWdoLVByZXNzdXJlIEljZSBWSSBTaGVsZic7XG4gIGlmIChwaGFzZSA9PT0gJ0ljZSBJaCcpIHJldHVybiAnU3VyZmFjZSBJY2UgQ2FwIChJY2UgSWgpJztcbiAgaWYgKGRlcHRoS20gPD0gTWF0aC5taW4oMjUsIG1heERlcHRoS20gKiAwLjEpKSByZXR1cm4gJ1N1bmxpdCBTdXJmYWNlIE9jZWFuJztcbiAgaWYgKGRlcHRoS20gPD0gTWF0aC5taW4oMTIwLCBtYXhEZXB0aEttICogMC4zNSkpIHJldHVybiAnU2FwcGhpcmUgVHdpbGlnaHQgWm9uZSc7XG4gIHJldHVybiAnQ3J1c2hpbmcgQWJ5c3NhbCBMaXF1aWQnO1xufVxuXG4vKipcbiAqIEV2YWx1YXRlcyBmdWxsIHRlbGVtZXRyeSBhdCBhIGdpdmVuIGRlcHRoIGZvciB0aGUgY3VycmVudCBwbGFuZXQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzYW1wbGVBdERlcHRoKGRlcHRoS206IG51bWJlciwgcGFyYW1zOiBQbGFuZXRhcnlQYXJhbXMpOiBEZXB0aFNhbXBsZSB7XG4gIGNvbnN0IG1heERlcHRoS20gPSBnZXRNYXhEZXB0aEttKHBhcmFtcy53YXRlck1hc3NQY3QpO1xuICBjb25zdCBjbGFtcGVkRGVwdGggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihtYXhEZXB0aEttLCBkZXB0aEttKSk7XG4gIGNvbnN0IHByZXNzdXJlR1BhID0gZ2V0UHJlc3N1cmVHUGEoY2xhbXBlZERlcHRoKTtcbiAgY29uc3QgdGVtcEsgPSBnZXRUZW1wZXJhdHVyZUsoY2xhbXBlZERlcHRoLCBwYXJhbXMuaGVhdEZsdXgsIG1heERlcHRoS20pO1xuICBjb25zdCB0ZW1wQyA9IE1hdGgucm91bmQodGVtcEsgLSAyNzMuMTUpO1xuICBjb25zdCBwaGFzZSA9IGdldFdhdGVyUGhhc2UocHJlc3N1cmVHUGEsIHRlbXBLKTtcbiAgY29uc3Qgem9uZU5hbWUgPSBnZXRab25lTmFtZShjbGFtcGVkRGVwdGgsIG1heERlcHRoS20sIHBoYXNlKTtcbiAgcmV0dXJuIHtcbiAgICBkZXB0aEttOiBjbGFtcGVkRGVwdGgsXG4gICAgcHJlc3N1cmVHUGEsXG4gICAgdGVtcEssXG4gICAgdGVtcEMsXG4gICAgcGhhc2UsXG4gICAgem9uZU5hbWUsXG4gIH07XG59XG5cbi8qKlxuICogU2NhbnMgdGhlIHBsYW5ldCdzIGZ1bGwgd2F0ZXIgY29sdW1uIHRvIGZpbmQgd2hlcmUgaGlnaC1wcmVzc3VyZSBpY2UgKFZJL1ZJSSkgYmVnaW5zXG4gKiBhbmQgaG93IHRoaWNrIHRoZSBzZWFmbG9vciBpY2Ugc2VhbCBpcy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIG1lYXN1cmVJY2VCYXJyaWVyKHBhcmFtczogUGxhbmV0YXJ5UGFyYW1zKToge1xuICBpY2VUb3BLbTogbnVtYmVyO1xuICBpY2VUaGlja25lc3NLbTogbnVtYmVyO1xuICBtYXhEZXB0aEttOiBudW1iZXI7XG59IHtcbiAgY29uc3QgbWF4RGVwdGhLbSA9IGdldE1heERlcHRoS20ocGFyYW1zLndhdGVyTWFzc1BjdCk7XG4gIGNvbnN0IHN0ZXBzID0gODA7XG4gIGxldCBmaXJzdEljZUttID0gLTE7XG4gIGxldCBsYXN0SWNlS20gPSAtMTtcblxuICBmb3IgKGxldCBpID0gMDsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgY29uc3QgeiA9IChpIC8gc3RlcHMpICogbWF4RGVwdGhLbTtcbiAgICBjb25zdCBwID0gZ2V0UHJlc3N1cmVHUGEoeik7XG4gICAgY29uc3QgdCA9IGdldFRlbXBlcmF0dXJlSyh6LCBwYXJhbXMuaGVhdEZsdXgsIG1heERlcHRoS20pO1xuICAgIGNvbnN0IHBoYXNlID0gZ2V0V2F0ZXJQaGFzZShwLCB0KTtcbiAgICBpZiAocGhhc2UgPT09ICdJY2UgVkknIHx8IHBoYXNlID09PSAnSWNlIFZJSScpIHtcbiAgICAgIGlmIChmaXJzdEljZUttIDwgMCkgZmlyc3RJY2VLbSA9IHo7XG4gICAgICBsYXN0SWNlS20gPSB6O1xuICAgIH1cbiAgfVxuXG4gIGlmIChmaXJzdEljZUttIDwgMCkge1xuICAgIHJldHVybiB7IGljZVRvcEttOiBtYXhEZXB0aEttLCBpY2VUaGlja25lc3NLbTogMCwgbWF4RGVwdGhLbSB9O1xuICB9XG4gIHJldHVybiB7XG4gICAgaWNlVG9wS206IE1hdGgucm91bmQoZmlyc3RJY2VLbSksXG4gICAgaWNlVGhpY2tuZXNzS206IE1hdGgubWF4KDAsIE1hdGgucm91bmQobGFzdEljZUttIC0gZmlyc3RJY2VLbSkpLFxuICAgIG1heERlcHRoS20sXG4gIH07XG59XG5cbi8qKlxuICogQ29tcHV0ZXMgdGhlIEJhbGFuY2UgU2NhbGUgRnVsY3J1bSBzdGF0ZSBjb21wYXJpbmcgSWNlIFZJSSBOdXRyaWVudCBMb2NrdXBcbiAqIHZzLiBQaG9zcGhvcnVzIFN1cHBseSB0byB0aGUgbGlxdWlkIG9jZWFuLlxuICovXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUJhbGFuY2VTdGF0ZShcbiAgcGFyYW1zOiBQbGFuZXRhcnlQYXJhbXMsXG4gIHNhbXBsZXNMb2dnZWQ6IG51bWJlcixcbiAgcGx1bWVzU2FtcGxlZDogbnVtYmVyLFxuKTogQmFsYW5jZVN0YXRlIHtcbiAgY29uc3QgeyBpY2VUb3BLbSwgaWNlVGhpY2tuZXNzS20sIG1heERlcHRoS20gfSA9IG1lYXN1cmVJY2VCYXJyaWVyKHBhcmFtcyk7XG5cbiAgLy8gSWNlIExvY2t1cCAoMC0xMDApOiB0aGlja2VyIGhpZ2gtcHJlc3N1cmUgaWNlIHNlYWxzIHJvY2t5IG1pbmVyYWxzIGF3YXkgZnJvbSB0aGUgb2NlYW5cbiAgY29uc3QgdGhpY2tuZXNzUmF0aW8gPSBtYXhEZXB0aEttID4gMCA/IGljZVRoaWNrbmVzc0ttIC8gTWF0aC5tYXgoMjAwLCBtYXhEZXB0aEttKSA6IDA7XG4gIGxldCBpY2VMb2NrdXAgPSBNYXRoLnJvdW5kKE1hdGgubWluKDk1LCB0aGlja25lc3NSYXRpbyAqIDEwOCkpO1xuICBpZiAoaWNlVGhpY2tuZXNzS20gPD0gNSkge1xuICAgIGljZUxvY2t1cCA9IDY7IC8vIERpcmVjdCByb2NrLXdhdGVyIGNvbnRhY3QgbGlrZSBFYXJ0aCFcbiAgfVxuICAvLyBIaWdoIGludGVybmFsIGhlYXQgc29mdGVucyBhbmQgdGhpbnMgdGhlIHNlYWxcbiAgaWYgKHBhcmFtcy5oZWF0Rmx1eCA+IDEuNCAmJiBpY2VUaGlja25lc3NLbSA+IDApIHtcbiAgICBpY2VMb2NrdXAgPSBNYXRoLm1heCgxNSwgTWF0aC5yb3VuZChpY2VMb2NrdXAgLSAocGFyYW1zLmhlYXRGbHV4IC0gMS40KSAqIDE4KSk7XG4gIH1cblxuICAvLyBQaG9zcGhvcnVzIFN1cHBseSAoMC0xMDApOiB2ZW50cywgc2FtcGxlcywgaGVhdC1kcml2ZW4gcGx1bWVzLCBhbmQgYWN0aXZlIGljZSBjb252ZWN0aW9uXG4gIGxldCBwaG9zcGhvcnVzU3VwcGx5ID0gMTg7IC8vIGJhc2VsaW5lIGRpc3NvbHZlZC9tZXRlb3JpdGljIHBob3NwaG9ydXNcbiAgaWYgKGljZVRoaWNrbmVzc0ttIDw9IDUpIHtcbiAgICBwaG9zcGhvcnVzU3VwcGx5ICs9IDU2OyAvLyBEaXJlY3Qgc2VhZmxvb3Igd2VhdGhlcmluZyB3aGVuIG5vIEljZSBWSUkgYmxvY2tzIHRoZSByb2NrXG4gIH0gZWxzZSB7XG4gICAgcGhvc3Bob3J1c1N1cHBseSArPSBNYXRoLnJvdW5kKChwYXJhbXMuaGVhdEZsdXggLSAwLjUpICogMTYpO1xuICB9XG4gIHBob3NwaG9ydXNTdXBwbHkgKz0gTWF0aC5taW4oMjAsIHNhbXBsZXNMb2dnZWQgKiA0KTtcbiAgcGhvc3Bob3J1c1N1cHBseSArPSBNYXRoLm1pbigyNCwgcGx1bWVzU2FtcGxlZCAqIDgpO1xuICBpZiAocGFyYW1zLmNvbnZlY3Rpb25BY3RpdmUpIHtcbiAgICBwaG9zcGhvcnVzU3VwcGx5ICs9IDI4OyAvLyBTb2xpZC1zdGF0ZSBpY2UgY29udmVjdGlvbiAmIHNhbHR5IGJyaW5lIHBsdW1lcyB0cmFuc3BvcnQgUCB1cHdhcmRcbiAgfVxuICBwaG9zcGhvcnVzU3VwcGx5ID0gTWF0aC5tYXgoNSwgTWF0aC5taW4oMTAwLCBwaG9zcGhvcnVzU3VwcGx5KSk7XG5cbiAgY29uc3QgZGlmZiA9IHBob3NwaG9ydXNTdXBwbHkgLSBpY2VMb2NrdXA7XG4gIGNvbnN0IHRpbHREZWcgPSBNYXRoLm1heCgtMjIsIE1hdGgubWluKDIyLCBkaWZmICogMC40MikpO1xuXG4gIGxldCBzdGF0dXM6IEJhbGFuY2VTdGF0ZVsnc3RhdHVzJ10gPSAnTE9DS0VEIE9VVCc7XG4gIGlmIChkaWZmID49IC02KSB7XG4gICAgc3RhdHVzID0gJ0JBTEFOQ0VEICYgSEFCSVRBQkxFJztcbiAgfSBlbHNlIGlmIChkaWZmID49IC0yMikge1xuICAgIHN0YXR1cyA9ICdNQVJHSU5BTCc7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGljZUxvY2t1cCxcbiAgICBwaG9zcGhvcnVzU3VwcGx5LFxuICAgIHRpbHREZWcsXG4gICAgc3RhdHVzLFxuICAgIGljZVRoaWNrbmVzc0ttLFxuICAgIGljZVRvcEttLFxuICB9O1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGdldE1heERlcHRoS20sIG1lYXN1cmVJY2VCYXJyaWVyLCBzYW1wbGVBdERlcHRoIH0gZnJvbSAnLi4vc2NpZW5jZSc7XG5pbXBvcnQgeyBEZXB0aFNhbXBsZSwgUGxhbmV0YXJ5UGFyYW1zLCBUb29sSWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgT2NlYW5TY2VuZUNhbGxiYWNrcyB7XG4gIG9uVGVsZW1ldHJ5OiAoc2FtcGxlOiBEZXB0aFNhbXBsZSwgcHJvYmVYOiBudW1iZXIsIHByb2JlWTogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkNvbGxlY3RQaG9zcGhvcnVzOiAoZGVwdGhLbTogbnVtYmVyKSA9PiB2b2lkO1xuICBvblBoYXNlQ2hhbmdlZDogKHBoYXNlOiBEZXB0aFNhbXBsZVsncGhhc2UnXSwgZGVwdGhLbTogbnVtYmVyKSA9PiB2b2lkO1xuICBvblJlYWR5OiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdQYXJ0aWNsZSB7XG4gIHhGcmFjOiBudW1iZXI7XG4gIHlGcmFjOiBudW1iZXI7XG4gIHNwZWVkWTogbnVtYmVyO1xuICBkcmlmdFBoYXNlOiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgUGhvc3Bob3J1c0NvbGxlY3RpYmxlIHtcbiAgaWQ6IG51bWJlcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGdsb3c6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIGRlcHRoRnJhYzogbnVtYmVyO1xuICB4RnJhYzogbnVtYmVyO1xuICBjb2xsZWN0ZWQ6IGJvb2xlYW47XG4gIGJvYlBoYXNlOiBudW1iZXI7XG4gIHJldmVhbGVkOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgU29uYXJSaW5nIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBtYXhSYWRpdXM6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIE9jZWFuU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGNhbGxiYWNrcyE6IE9jZWFuU2NlbmVDYWxsYmFja3M7XG4gIHByaXZhdGUgcGFyYW1zOiBQbGFuZXRhcnlQYXJhbXMgPSB7XG4gICAgd2F0ZXJNYXNzUGN0OiAxMC4wLFxuICAgIGhlYXRGbHV4OiAxLjAsXG4gICAgY29udmVjdGlvbkFjdGl2ZTogZmFsc2UsXG4gIH07XG5cbiAgcHJpdmF0ZSBkZXB0aEttID0gMTg7XG4gIHByaXZhdGUgdGFyZ2V0RGVwdGhLbTogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcHJvYmVPZmZzZXRYID0gMDsgLy8gLTEgdG8gMVxuICBwcml2YXRlIGRpdmVJbnB1dCA9IDA7IC8vIC0xIHVwLCAwIGlkbGUsICsxIGRvd25cbiAgcHJpdmF0ZSBleHRlcm5hbERpdmVJbnB1dCA9IDA7IC8vIGZyb20gb24tc2NyZWVuIGJ1dHRvbnNcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBsYXN0UGhhc2U6IERlcHRoU2FtcGxlWydwaGFzZSddID0gJ0xpcXVpZCBXYXRlcic7XG5cbiAgLy8gVmlzdWFsIGxheWVyc1xuICBwcml2YXRlIGJnR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYmFja2Ryb3BJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBsYXR0aWNlR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaWNlQ2x1c3RlcnM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgdmVudHM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgY29sbGVjdGlibGVzOiBQaG9zcGhvcnVzQ29sbGVjdGlibGVbXSA9IFtdO1xuICBwcml2YXRlIHByb2JlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHByb2JlTGlnaHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdmZ4R3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcnVsZXJHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBydWxlckxhYmVsczogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIHpvbmVCYW5uZXJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IEZsb2F0aW5nUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHBsdW1lUGFydGljbGVzOiBGbG9hdGluZ1BhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBzb25hclJpbmdzOiBTb25hclJpbmdbXSA9IFtdO1xuICBwcml2YXRlIGN1cnNvcnM/OiBQaGFzZXIuVHlwZXMuSW5wdXQuS2V5Ym9hcmQuQ3Vyc29yS2V5cztcbiAgcHJpdmF0ZSBrZXlXPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlTPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlBPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlEPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBwb2ludGVyRHJhZ2dpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRZID0gMDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnREZXB0aCA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ09jZWFuU2NlbmUnKTtcbiAgfVxuXG4gIHNldENhbGxiYWNrcyhjYjogT2NlYW5TY2VuZUNhbGxiYWNrcyk6IHZvaWQge1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2I7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmFja2Ryb3AnLCAnYXNzZXRzL2JhY2tncm91bmRzL2FieXNzYWxfYmFja2Ryb3AucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwcm9iZScsICdhc3NldHMvc3ByaXRlcy9wcm9iZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2ljZV92aWknLCAnYXNzZXRzL3Nwcml0ZXMvaWNlX3ZpaV9jbHVzdGVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndmVudCcsICdhc3NldHMvc3ByaXRlcy9oeWRyb3RoZXJtYWxfdmVudC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Bob3NwaG9ydXMnLCAnYXNzZXRzL3Nwcml0ZXMvcGhvc3Bob3J1c19ub2RlLnBuZycpO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc2ltVGltZSA9IDA7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnBvaW50ZXJEcmFnZ2luZyA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZ1N0YXJ0WSA9IDA7XG4gICAgdGhpcy5kcmFnU3RhcnREZXB0aCA9IDA7XG4gICAgdGhpcy5zb25hclJpbmdzID0gW107XG4gICAgdGhpcy5pY2VDbHVzdGVycyA9IFtdO1xuICAgIHRoaXMudmVudHMgPSBbXTtcbiAgICB0aGlzLmNvbGxlY3RpYmxlcyA9IFtdO1xuICAgIHRoaXMucnVsZXJMYWJlbHMgPSBbXTtcblxuICAgIC8vIDEuIER5bmFtaWMgc2FwcGhpcmUtZGVwdGgtZ3JhZGllbnQgYmFja2dyb3VuZCBncmFwaGljc1xuICAgIHRoaXMuYmdHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyAyLiBMdW1pbm91cyBzdW5saXQgc3VyZmFjZSBiYWNrZHJvcCBibGVuZGVkIGF0IHVwcGVyIG9jZWFuXG4gICAgdGhpcy5iYWNrZHJvcEltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2JhY2tkcm9wJykuc2V0T3JpZ2luKDAuNSwgMCkuc2V0RGVwdGgoMSkuc2V0QWxwaGEoMC42OCk7XG5cbiAgICAvLyAzLiBFeG90aWMgY3ViaWMgSWNlIFZJSSBnZW9tZXRyaWMgbGF0dGljZSAmIGh5ZHJvdGhlcm1hbCBjb252ZWN0aW9uIHZlaW5zXG4gICAgdGhpcy5sYXR0aWNlR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuXG4gICAgLy8gNC4gRXhvdGljIEljZSBWSUkgY3J5c3RhbCBjbHVzdGVycyBhbG9uZyB0aGUgaGlnaC1wcmVzc3VyZSBzZWFmbG9vciBtYW50bGVcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgY29uc3QgY3J5c3RhbCA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgwLCAwLCAnaWNlX3ZpaScpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgICAuc2V0RGVwdGgoNClcbiAgICAgICAgLnNldEFscGhhKDAuOTIpO1xuICAgICAgaWYgKGkgJSAyID09PSAxKSBjcnlzdGFsLnNldEZsaXBYKHRydWUpO1xuICAgICAgdGhpcy5pY2VDbHVzdGVycy5wdXNoKGNyeXN0YWwpO1xuICAgIH1cblxuICAgIC8vIDUuIEh5ZHJvdGhlcm1hbCB2ZW50cyBhbmNob3JlZCBhdCB0aGUgcm9ja3kgY29yZSBib3VuZGFyeVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCB2ZW50ID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKDAsIDAsICd2ZW50JylcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAgIC5zZXREZXB0aCg1KTtcbiAgICAgIGlmIChpID09PSAxKSB2ZW50LnNldEZsaXBYKHRydWUpO1xuICAgICAgdGhpcy52ZW50cy5wdXNoKHZlbnQpO1xuICAgIH1cblxuICAgIC8vIDYuIENvbGxlY3RpYmxlIFBob3NwaG9ydXMgbWluZXJhbCBub2RlcyBzY2F0dGVyZWQgYWNyb3NzIG9jZWFuIGRlcHRoc1xuICAgIGNvbnN0IG5vZGVTcGVjcyA9IFtcbiAgICAgIHsgZGVwdGhGcmFjOiAwLjE0LCB4RnJhYzogMC4zNiB9LFxuICAgICAgeyBkZXB0aEZyYWM6IDAuMjgsIHhGcmFjOiAwLjU2IH0sXG4gICAgICB7IGRlcHRoRnJhYzogMC40NCwgeEZyYWM6IDAuNDIgfSxcbiAgICAgIHsgZGVwdGhGcmFjOiAwLjYyLCB4RnJhYzogMC41NCB9LFxuICAgICAgeyBkZXB0aEZyYWM6IDAuNzgsIHhGcmFjOiAwLjM5IH0sXG4gICAgICB7IGRlcHRoRnJhYzogMC45MSwgeEZyYWM6IDAuNTAgfSxcbiAgICBdO1xuICAgIG5vZGVTcGVjcy5mb3JFYWNoKChzcGVjLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGdsb3cgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgMjYsIDB4MzRkMzk5LCAwLjI0KS5zZXREZXB0aCg2KTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdwaG9zcGhvcnVzJykuc2V0RGVwdGgoNykuc2V0U2NhbGUoMC4yNCk7XG4gICAgICB0aGlzLmNvbGxlY3RpYmxlcy5wdXNoKHtcbiAgICAgICAgaWQ6IGlkeCxcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICBnbG93LFxuICAgICAgICBkZXB0aEZyYWM6IHNwZWMuZGVwdGhGcmFjLFxuICAgICAgICB4RnJhYzogc3BlYy54RnJhYyxcbiAgICAgICAgY29sbGVjdGVkOiBmYWxzZSxcbiAgICAgICAgYm9iUGhhc2U6IGlkeCAqIDEuMTUsXG4gICAgICAgIHJldmVhbGVkOiBpZHggPCA0LFxuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyA3LiBQcm9iZSB2b2x1bWV0cmljIGZsb29kbGlnaHQgKyBQcm9iZSBzcHJpdGVcbiAgICB0aGlzLnByb2JlTGlnaHQgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDgpO1xuICAgIHRoaXMucHJvYmUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncHJvYmUnKS5zZXREZXB0aCg5KS5zZXRTY2FsZSgwLjI1KTtcblxuICAgIC8vIDguIFBhcnRpY2xlcyAmIHNvbmFyIHJpbmdzIFZGWCBsYXllclxuICAgIHRoaXMudmZ4R3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEwKTtcblxuICAgIC8vIDkuIERlcHRoIHJ1bGVyICYgcGhhc2UgYm91bmRhcnkgY2FsbG91dHNcbiAgICB0aGlzLnJ1bGVyR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDExKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgxNCwgMCwgJycsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgICAgY29sb3I6ICcjOTNjNWZkJyxcbiAgICAgICAgICBzdHJva2U6ICcjMDIwYjE4JyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXREZXB0aCgxMik7XG4gICAgICB0aGlzLnJ1bGVyTGFiZWxzLnB1c2gobGFiZWwpO1xuICAgIH1cblxuICAgIHRoaXMuem9uZUJhbm5lclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2JhZTZmZCcsXG4gICAgICAgIHN0cm9rZTogJyMwMjBiMTgnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMik7XG5cbiAgICAvLyBTZWVkIGJpb2x1bWluZXNjZW50ICYgaHlkcm90aGVybWFsIHBhcnRpY2xlc1xuICAgIHRoaXMucGFydGljbGVzID0gQXJyYXkuZnJvbSh7IGxlbmd0aDogNDggfSwgKCkgPT4gKHtcbiAgICAgIHhGcmFjOiBNYXRoLnJhbmRvbSgpLFxuICAgICAgeUZyYWM6IE1hdGgucmFuZG9tKCksXG4gICAgICBzcGVlZFk6IC0wLjAwOCAtIE1hdGgucmFuZG9tKCkgKiAwLjAxOCxcbiAgICAgIGRyaWZ0UGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIHJhZGl1czogMS40ICsgTWF0aC5yYW5kb20oKSAqIDIuNixcbiAgICAgIGNvbG9yOiBNYXRoLnJhbmRvbSgpID4gMC4zNSA/IDB4MzhiZGY4IDogMHgzNGQzOTksXG4gICAgICBhbHBoYTogMC4yNSArIE1hdGgucmFuZG9tKCkgKiAwLjU1LFxuICAgIH0pKTtcblxuICAgIHRoaXMucGx1bWVQYXJ0aWNsZXMgPSBBcnJheS5mcm9tKHsgbGVuZ3RoOiAzNCB9LCAoKSA9PiAoe1xuICAgICAgeEZyYWM6IDAuMjYgKyBNYXRoLnJhbmRvbSgpICogMC40NCxcbiAgICAgIHlGcmFjOiBNYXRoLnJhbmRvbSgpLFxuICAgICAgc3BlZWRZOiAtMC4wNTUgLSBNYXRoLnJhbmRvbSgpICogMC4wNixcbiAgICAgIGRyaWZ0UGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIHJhZGl1czogMi4wICsgTWF0aC5yYW5kb20oKSAqIDMuNSxcbiAgICAgIGNvbG9yOiBNYXRoLnJhbmRvbSgpID4gMC40ID8gMHhmYmJmMjQgOiAweDJkZDRiZixcbiAgICAgIGFscGhhOiAwLjM1ICsgTWF0aC5yYW5kb20oKSAqIDAuNDUsXG4gICAgfSkpO1xuXG4gICAgLy8gS2V5Ym9hcmQgaW5wdXRcbiAgICBpZiAodGhpcy5pbnB1dC5rZXlib2FyZCkge1xuICAgICAgdGhpcy5jdXJzb3JzID0gdGhpcy5pbnB1dC5rZXlib2FyZC5jcmVhdGVDdXJzb3JLZXlzKCk7XG4gICAgICB0aGlzLmtleVcgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVyk7XG4gICAgICB0aGlzLmtleVMgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUyk7XG4gICAgICB0aGlzLmtleUEgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSk7XG4gICAgICB0aGlzLmtleUQgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRCk7XG4gICAgfVxuXG4gICAgLy8gRGlyZWN0IHRvdWNoL21vdXNlIHZlcnRpY2FsIGRyYWcgb24gY2FudmFzIHRvIGRpdmUvYXNjZW5kIG5hdHVyYWxseVxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLnBvaW50ZXJEcmFnZ2luZyA9IHRydWU7XG4gICAgICB0aGlzLmRyYWdTdGFydFkgPSBwb2ludGVyLnk7XG4gICAgICB0aGlzLmRyYWdTdGFydERlcHRoID0gdGhpcy5kZXB0aEttO1xuICAgICAgdGhpcy50YXJnZXREZXB0aEttID0gbnVsbDtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLnBvaW50ZXJEcmFnZ2luZyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgZHkgPSBwb2ludGVyLnkgLSB0aGlzLmRyYWdTdGFydFk7XG4gICAgICBjb25zdCBtYXhEID0gZ2V0TWF4RGVwdGhLbSh0aGlzLnBhcmFtcy53YXRlck1hc3NQY3QpO1xuICAgICAgY29uc3Qga21QZXJQeCA9IG1heEQgLyBNYXRoLm1heCgyNjAsIHRoaXMuc2NhbGUuaGVpZ2h0ICogMC43Mik7XG4gICAgICB0aGlzLmRlcHRoS20gPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmRyYWdTdGFydERlcHRoICsgZHkgKiBrbVBlclB4LCAwLCBtYXhEKTtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLnBvaW50ZXJEcmFnZ2luZyA9IGZhbHNlO1xuICAgIH0pO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSByZXNpemUgaGFuZGxlciAoY2xlYW5lZCB1cCBvbiBzaHV0ZG93biEpXG4gICAgY29uc3Qgb25SZXNpemUgPSAoKSA9PiB0aGlzLmxheW91dEFuZERyYXcoKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgb25SZXNpemUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5sYXlvdXRBbmREcmF3KCk7XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uUmVhZHkoKTtcbiAgfVxuXG4gIHNldFBhcmFtcyhuZXh0OiBQbGFuZXRhcnlQYXJhbXMpOiB2b2lkIHtcbiAgICB0aGlzLnBhcmFtcyA9IHsgLi4ubmV4dCB9O1xuICAgIGNvbnN0IG1heEQgPSBnZXRNYXhEZXB0aEttKHRoaXMucGFyYW1zLndhdGVyTWFzc1BjdCk7XG4gICAgdGhpcy5kZXB0aEttID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5kZXB0aEttLCAwLCBtYXhEKTtcbiAgICB0aGlzLmxheW91dEFuZERyYXcoKTtcbiAgfVxuXG4gIHNldERlcHRoKGttOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBtYXhEID0gZ2V0TWF4RGVwdGhLbSh0aGlzLnBhcmFtcy53YXRlck1hc3NQY3QpO1xuICAgIHRoaXMuZGVwdGhLbSA9IFBoYXNlci5NYXRoLkNsYW1wKGttLCAwLCBtYXhEKTtcbiAgICB0aGlzLnRhcmdldERlcHRoS20gPSBudWxsO1xuICB9XG5cbiAgZ2V0RGVwdGgoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5kZXB0aEttO1xuICB9XG5cbiAgc2V0RXh0ZXJuYWxEaXZlSW5wdXQoZGlyOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmV4dGVybmFsRGl2ZUlucHV0ID0gZGlyO1xuICB9XG5cbiAgc2V0UGF1c2VkKHA6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHA7XG4gIH1cblxuICB0cmlnZ2VyVG9vbEVmZmVjdCh0b29sOiBUb29sSWQpOiB2b2lkIHtcbiAgICBjb25zdCBjb2xvck1hcDogUmVjb3JkPFRvb2xJZCwgbnVtYmVyPiA9IHtcbiAgICAgIHB0X3Byb2JlOiAweDM4ZjhmZixcbiAgICAgIHNlaXNtaWNfc2Nhbm5lcjogMHg2MGE1ZmEsXG4gICAgICBwbHVtZV9zYW1wbGVyOiAweGZiYmYyNCxcbiAgICAgIGNvbnZlY3Rpb25fbW9kZWxlcjogMHgzNGQzOTksXG4gICAgfTtcbiAgICB0aGlzLnNvbmFyUmluZ3MucHVzaCh7XG4gICAgICB4OiB0aGlzLnByb2JlLngsXG4gICAgICB5OiB0aGlzLnByb2JlLnksXG4gICAgICByYWRpdXM6IDE4LFxuICAgICAgbWF4UmFkaXVzOiB0b29sID09PSAnc2Vpc21pY19zY2FubmVyJyA/IDMyMCA6IDE5MCxcbiAgICAgIGFscGhhOiAwLjk1LFxuICAgICAgY29sb3I6IGNvbG9yTWFwW3Rvb2xdLFxuICAgIH0pO1xuXG4gICAgaWYgKHRvb2wgPT09ICdzZWlzbWljX3NjYW5uZXInKSB7XG4gICAgICAvLyBSZXZlYWwgYWxsIGRlZXAgcGhvc3Bob3J1cyBwb2NrZXRzIVxuICAgICAgZm9yIChjb25zdCBpdGVtIG9mIHRoaXMuY29sbGVjdGlibGVzKSB7XG4gICAgICAgIGl0ZW0ucmV2ZWFsZWQgPSB0cnVlO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJlc2V0Q29sbGVjdGlibGVzKCk6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5jb2xsZWN0aWJsZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIHRoaXMuY29sbGVjdGlibGVzW2ldLmNvbGxlY3RlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5jb2xsZWN0aWJsZXNbaV0ucmV2ZWFsZWQgPSBpIDwgNDtcbiAgICB9XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGFNczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YU1zIC8gMTAwMCk7XG4gICAgdGhpcy5zaW1TdGVwKGR0KTtcbiAgfVxuXG4gIHNpbVN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2ltVGltZSArPSBkdDtcbiAgICBjb25zdCBtYXhEID0gZ2V0TWF4RGVwdGhLbSh0aGlzLnBhcmFtcy53YXRlck1hc3NQY3QpO1xuXG4gICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgbGV0IHZlcnRpY2FsID0gdGhpcy5leHRlcm5hbERpdmVJbnB1dDtcbiAgICAgIGxldCBob3JpeiA9IDA7XG5cbiAgICAgIGlmICh0aGlzLmN1cnNvcnM/LnVwLmlzRG93biB8fCB0aGlzLmtleVc/LmlzRG93bikgdmVydGljYWwgLT0gMTtcbiAgICAgIGlmICh0aGlzLmN1cnNvcnM/LmRvd24uaXNEb3duIHx8IHRoaXMua2V5Uz8uaXNEb3duKSB2ZXJ0aWNhbCArPSAxO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycz8ubGVmdC5pc0Rvd24gfHwgdGhpcy5rZXlBPy5pc0Rvd24pIGhvcml6IC09IDE7XG4gICAgICBpZiAodGhpcy5jdXJzb3JzPy5yaWdodC5pc0Rvd24gfHwgdGhpcy5rZXlEPy5pc0Rvd24pIGhvcml6ICs9IDE7XG5cbiAgICAgIC8vIEhhcmR3YXJlIGdhbWVwYWQgc3VwcG9ydFxuICAgICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgICBjb25zdCBwYWQgPSBwYWRzWzBdO1xuICAgICAgaWYgKHBhZCkge1xuICAgICAgICBpZiAoTWF0aC5hYnMocGFkLmF4ZXNbMV0pID4gMC4yKSB2ZXJ0aWNhbCArPSBwYWQuYXhlc1sxXTtcbiAgICAgICAgaWYgKE1hdGguYWJzKHBhZC5heGVzWzBdKSA+IDAuMikgaG9yaXogKz0gcGFkLmF4ZXNbMF07XG4gICAgICB9XG5cbiAgICAgIHRoaXMuZGl2ZUlucHV0ID0gUGhhc2VyLk1hdGguQ2xhbXAodmVydGljYWwsIC0xLCAxKTtcbiAgICAgIGNvbnN0IHNwZWVkS21QZXJTZWMgPSBNYXRoLm1heCgyNCwgbWF4RCAqIDAuMjQpO1xuICAgICAgaWYgKE1hdGguYWJzKHRoaXMuZGl2ZUlucHV0KSA+IDAuMDUpIHtcbiAgICAgICAgdGhpcy50YXJnZXREZXB0aEttID0gbnVsbDtcbiAgICAgICAgdGhpcy5kZXB0aEttID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5kZXB0aEttICsgdGhpcy5kaXZlSW5wdXQgKiBzcGVlZEttUGVyU2VjICogZHQsIDAsIG1heEQpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnRhcmdldERlcHRoS20gIT09IG51bGwpIHtcbiAgICAgICAgY29uc3QgZGlmZiA9IHRoaXMudGFyZ2V0RGVwdGhLbSAtIHRoaXMuZGVwdGhLbTtcbiAgICAgICAgdGhpcy5kZXB0aEttICs9IGRpZmYgKiBNYXRoLm1pbigxLCBkdCAqIDUpO1xuICAgICAgICBpZiAoTWF0aC5hYnMoZGlmZikgPCAwLjUpIHRoaXMudGFyZ2V0RGVwdGhLbSA9IG51bGw7XG4gICAgICB9XG5cbiAgICAgIGlmIChNYXRoLmFicyhob3JpeikgPiAwLjA1KSB7XG4gICAgICAgIHRoaXMucHJvYmVPZmZzZXRYID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5wcm9iZU9mZnNldFggKyBob3JpeiAqIDEuMTUgKiBkdCwgLTAuNzUsIDAuNzUpO1xuICAgICAgICB0aGlzLnByb2JlLnNldEZsaXBYKGhvcml6IDwgMCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHBhcnRpY2xlc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgcC55RnJhYyArPSBwLnNwZWVkWSAqIGR0O1xuICAgICAgaWYgKHAueUZyYWMgPCAwKSBwLnlGcmFjICs9IDE7XG4gICAgfVxuICAgIGNvbnN0IHBsdW1lQm9vc3QgPSB0aGlzLnBhcmFtcy5jb252ZWN0aW9uQWN0aXZlID8gMS44NSA6IHRoaXMucGFyYW1zLmhlYXRGbHV4O1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBsdW1lUGFydGljbGVzKSB7XG4gICAgICBwLnlGcmFjICs9IHAuc3BlZWRZICogcGx1bWVCb29zdCAqIGR0O1xuICAgICAgaWYgKHAueUZyYWMgPCAwKSB7XG4gICAgICAgIHAueUZyYWMgPSAxO1xuICAgICAgICBwLnhGcmFjID0gMC4yNiArIE1hdGgucmFuZG9tKCkgKiAwLjQ0O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBzb25hciByaW5nc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnNvbmFyUmluZ3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLnNvbmFyUmluZ3NbaV07XG4gICAgICByLnJhZGl1cyArPSAyNjAgKiBkdDtcbiAgICAgIHIuYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gci5yYWRpdXMgLyByLm1heFJhZGl1cyk7XG4gICAgICBpZiAoci5yYWRpdXMgPj0gci5tYXhSYWRpdXMpIHtcbiAgICAgICAgdGhpcy5zb25hclJpbmdzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmxheW91dEFuZERyYXcoKTtcblxuICAgIC8vIENoZWNrIGNvbGxlY3RpYmxlIHByb3hpbWl0eVxuICAgIGZvciAoY29uc3QgaXRlbSBvZiB0aGlzLmNvbGxlY3RpYmxlcykge1xuICAgICAgaWYgKGl0ZW0uY29sbGVjdGVkIHx8ICFpdGVtLnJldmVhbGVkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHRoaXMucHJvYmUueCwgdGhpcy5wcm9iZS55LCBpdGVtLnNwcml0ZS54LCBpdGVtLnNwcml0ZS55KTtcbiAgICAgIGlmIChkaXN0IDwgNTYpIHtcbiAgICAgICAgaXRlbS5jb2xsZWN0ZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLnNvbmFyUmluZ3MucHVzaCh7XG4gICAgICAgICAgeDogaXRlbS5zcHJpdGUueCxcbiAgICAgICAgICB5OiBpdGVtLnNwcml0ZS55LFxuICAgICAgICAgIHJhZGl1czogMTAsXG4gICAgICAgICAgbWF4UmFkaXVzOiA5NSxcbiAgICAgICAgICBhbHBoYTogMC45LFxuICAgICAgICAgIGNvbG9yOiAweDM0ZDM5OSxcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzPy5vbkNvbGxlY3RQaG9zcGhvcnVzKHRoaXMuZGVwdGhLbSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRW1pdCB0ZWxlbWV0cnlcbiAgICBjb25zdCBzYW1wbGUgPSBzYW1wbGVBdERlcHRoKHRoaXMuZGVwdGhLbSwgdGhpcy5wYXJhbXMpO1xuICAgIGlmIChzYW1wbGUucGhhc2UgIT09IHRoaXMubGFzdFBoYXNlKSB7XG4gICAgICB0aGlzLmxhc3RQaGFzZSA9IHNhbXBsZS5waGFzZTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzPy5vblBoYXNlQ2hhbmdlZChzYW1wbGUucGhhc2UsIHRoaXMuZGVwdGhLbSk7XG4gICAgfVxuICAgIHRoaXMuY2FsbGJhY2tzPy5vblRlbGVtZXRyeShzYW1wbGUsIHRoaXMucHJvYmUueCwgdGhpcy5wcm9iZS55KTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0QW5kRHJhdygpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgaWYgKHcgPD0gMCB8fCBoIDw9IDApIHJldHVybjtcblxuICAgIC8vIFJlc2VydmUgcmlnaHQgZGVjayBzcGFjZSBvbiBkZXNrdG9wIHNvIHRoZSBwcm9iZSAmIG9jZWFuIGNvbHVtbiBzdGF5IGNlbnRlcmVkIGluIHRoZSB2aXNpYmxlIHBsYXlmaWVsZFxuICAgIGNvbnN0IGlzRGVza3RvcCA9IHcgPj0gODYwO1xuICAgIGNvbnN0IHBsYXlMZWZ0ID0gaXNEZXNrdG9wID8gNTIgOiAzNDtcbiAgICBjb25zdCBwbGF5UmlnaHQgPSBpc0Rlc2t0b3AgPyB3IC0gMzMyIDogdyAtIDE2O1xuICAgIGNvbnN0IHBsYXlDZW50ZXJYID0gKHBsYXlMZWZ0ICsgcGxheVJpZ2h0KSAqIDAuNTtcbiAgICBjb25zdCBwbGF5VyA9IE1hdGgubWF4KDIyMCwgcGxheVJpZ2h0IC0gcGxheUxlZnQpO1xuXG4gICAgY29uc3QgdG9wTWFyZ2luID0gaXNEZXNrdG9wID8gOTggOiA4NDtcbiAgICBjb25zdCBib3R0b21NYXJnaW4gPSBpc0Rlc2t0b3AgPyA5MiA6IDEyNjtcbiAgICBjb25zdCBjb2xIID0gTWF0aC5tYXgoMjIwLCBoIC0gdG9wTWFyZ2luIC0gYm90dG9tTWFyZ2luKTtcblxuICAgIGNvbnN0IG1heEQgPSBnZXRNYXhEZXB0aEttKHRoaXMucGFyYW1zLndhdGVyTWFzc1BjdCk7XG4gICAgY29uc3QgeyBpY2VUb3BLbSwgaWNlVGhpY2tuZXNzS20gfSA9IG1lYXN1cmVJY2VCYXJyaWVyKHRoaXMucGFyYW1zKTtcbiAgICBjb25zdCBkZXB0aEZyYWMgPSBtYXhEID4gMCA/IHRoaXMuZGVwdGhLbSAvIG1heEQgOiAwO1xuXG4gICAgLy8gMS4gRHJhdyBkZWVwIHNhcHBoaXJlIHZlcnRpY2FsIG9jZWFuIGdyYWRpZW50XG4gICAgdGhpcy5iZ0dyYXBoaWNzLmNsZWFyKCk7XG4gICAgY29uc3QgYmFuZHMgPSAyNDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJhbmRzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQwID0gaSAvIGJhbmRzO1xuICAgICAgY29uc3QgeTAgPSAoaSAvIGJhbmRzKSAqIGg7XG4gICAgICBjb25zdCBiaCA9IE1hdGguY2VpbChoIC8gYmFuZHMpICsgMTtcbiAgICAgIC8vIEJsZW5kIHN1bmxpdCBjZXJ1bGVhbiAtPiB0d2lsaWdodCBzYXBwaGlyZSAtPiBhYnlzc2FsIGluZGlnbyAtPiBkZWVwIG9ic2lkaWFuIGJsdWVcbiAgICAgIGNvbnN0IHIgPSBNYXRoLnJvdW5kKFBoYXNlci5NYXRoLkxpbmVhcig4LCAzLCB0MCkpO1xuICAgICAgY29uc3QgZyA9IE1hdGgucm91bmQoUGhhc2VyLk1hdGguTGluZWFyKDc2LCAxNCwgTWF0aC5wb3codDAsIDAuNzIpKSk7XG4gICAgICBjb25zdCBiID0gTWF0aC5yb3VuZChQaGFzZXIuTWF0aC5MaW5lYXIoMTQ1LCA0MiwgTWF0aC5wb3codDAsIDAuODUpKSk7XG4gICAgICBjb25zdCBjb2xvciA9IChyIDw8IDE2KSB8IChnIDw8IDgpIHwgYjtcbiAgICAgIHRoaXMuYmdHcmFwaGljcy5maWxsU3R5bGUoY29sb3IsIDEpO1xuICAgICAgdGhpcy5iZ0dyYXBoaWNzLmZpbGxSZWN0KDAsIHkwLCB3LCBiaCk7XG4gICAgfVxuXG4gICAgLy8gMi4gUG9zaXRpb24gc3VubGl0IHN1cmZhY2UgYmFja2Ryb3AgYXQgdG9wLCBnZW50bHkgcGFyYWxsYXhlZCB3aXRoIGRlcHRoXG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyAyMDQ4LCAoaCAqIDAuNTgpIC8gMTAyNCk7XG4gICAgdGhpcy5iYWNrZHJvcEltYWdlXG4gICAgICAuc2V0UG9zaXRpb24odyAqIDAuNSwgLWRlcHRoRnJhYyAqIGggKiAwLjE4KVxuICAgICAgLnNldFNjYWxlKGJnU2NhbGUpXG4gICAgICAuc2V0QWxwaGEoTWF0aC5tYXgoMC4xNiwgMC43MiAtIGRlcHRoRnJhYyAqIDAuNDUpKTtcblxuICAgIC8vIDMuIEljZSBWSUkgc2VhZmxvb3IgbWFudGxlIHpvbmUgJiByb2NreSBjb3JlIGJvdW5kYXJ5XG4gICAgY29uc3QgaWNlVG9wWSA9IHRvcE1hcmdpbiArIChpY2VUb3BLbSAvIE1hdGgubWF4KDEsIG1heEQpKSAqIGNvbEg7XG4gICAgY29uc3QgY29yZVkgPSB0b3BNYXJnaW4gKyBjb2xIO1xuXG4gICAgdGhpcy5sYXR0aWNlR3JhcGhpY3MuY2xlYXIoKTtcbiAgICBpZiAoaWNlVGhpY2tuZXNzS20gPiA1KSB7XG4gICAgICAvLyBTaGltbWVyaW5nIHRyYW5zbHVjZW50IEljZSBWSUkgc2FwcGhpcmUgY3J5c3RhbCBiYW5kXG4gICAgICB0aGlzLmxhdHRpY2VHcmFwaGljcy5maWxsU3R5bGUoMHgxZTQwYWYsIDAuMjQpO1xuICAgICAgdGhpcy5sYXR0aWNlR3JhcGhpY3MuZmlsbFJlY3QoMCwgaWNlVG9wWSwgdywgTWF0aC5tYXgoMCwgY29yZVkgLSBpY2VUb3BZKSk7XG5cbiAgICAgIC8vIEdlb21ldHJpYyBjdWJpYyBJY2UgVklJIGxhdHRpY2UgbGluZXNcbiAgICAgIGNvbnN0IHN0ZXAgPSA0NDtcbiAgICAgIHRoaXMubGF0dGljZUdyYXBoaWNzLmxpbmVTdHlsZSgxLCAweDM4YmRmOCwgMC4xNiArIDAuMDYgKiBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAyKSk7XG4gICAgICBmb3IgKGxldCB5ID0gaWNlVG9wWTsgeSA8IGNvcmVZOyB5ICs9IHN0ZXApIHtcbiAgICAgICAgdGhpcy5sYXR0aWNlR3JhcGhpY3MuYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMubGF0dGljZUdyYXBoaWNzLm1vdmVUbygwLCB5KTtcbiAgICAgICAgdGhpcy5sYXR0aWNlR3JhcGhpY3MubGluZVRvKHcsIHkpO1xuICAgICAgICB0aGlzLmxhdHRpY2VHcmFwaGljcy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgICBmb3IgKGxldCB4ID0gcGxheUxlZnQ7IHggPCBwbGF5UmlnaHQ7IHggKz0gc3RlcCkge1xuICAgICAgICB0aGlzLmxhdHRpY2VHcmFwaGljcy5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5sYXR0aWNlR3JhcGhpY3MubW92ZVRvKHgsIGljZVRvcFkpO1xuICAgICAgICB0aGlzLmxhdHRpY2VHcmFwaGljcy5saW5lVG8oeCwgY29yZVkpO1xuICAgICAgICB0aGlzLmxhdHRpY2VHcmFwaGljcy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEdsb3dpbmcgSWNlIFZJSSBib3VuZGFyeSBsaW5lXG4gICAgICB0aGlzLmxhdHRpY2VHcmFwaGljcy5saW5lU3R5bGUoMiwgMHg3ZGQzZmMsIDAuNzUpO1xuICAgICAgdGhpcy5sYXR0aWNlR3JhcGhpY3MuYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLmxhdHRpY2VHcmFwaGljcy5tb3ZlVG8ocGxheUxlZnQsIGljZVRvcFkpO1xuICAgICAgdGhpcy5sYXR0aWNlR3JhcGhpY3MubGluZVRvKHBsYXlSaWdodCwgaWNlVG9wWSk7XG4gICAgICB0aGlzLmxhdHRpY2VHcmFwaGljcy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gUm9ja3kgcGxhbmV0YXJ5IGNvcmUgZmxvb3JcbiAgICB0aGlzLmxhdHRpY2VHcmFwaGljcy5maWxsU3R5bGUoMHgxZjE0MWIsIDAuOTIpO1xuICAgIHRoaXMubGF0dGljZUdyYXBoaWNzLmZpbGxSZWN0KDAsIGNvcmVZLCB3LCBoIC0gY29yZVkpO1xuICAgIHRoaXMubGF0dGljZUdyYXBoaWNzLmxpbmVTdHlsZSgzLCAweGY1OWUwYiwgMC42NSk7XG4gICAgdGhpcy5sYXR0aWNlR3JhcGhpY3MuYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5sYXR0aWNlR3JhcGhpY3MubW92ZVRvKDAsIGNvcmVZKTtcbiAgICB0aGlzLmxhdHRpY2VHcmFwaGljcy5saW5lVG8odywgY29yZVkpO1xuICAgIHRoaXMubGF0dGljZUdyYXBoaWNzLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIENvbnZlY3Rpb24gY2hhbm5lbHMgd2hlbiBDb252ZWN0aW9uIE1vZGVsZXIgaXMgYWN0aXZlIVxuICAgIGlmICh0aGlzLnBhcmFtcy5jb252ZWN0aW9uQWN0aXZlICYmIGljZVRoaWNrbmVzc0ttID4gNSkge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCAzOyBjKyspIHtcbiAgICAgICAgY29uc3QgY3ggPSBwbGF5TGVmdCArIHBsYXlXICogKDAuMjQgKyBjICogMC4yNik7XG4gICAgICAgIGNvbnN0IHdhdmUgPSBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAyLjIgKyBjKSAqIDE0O1xuICAgICAgICB0aGlzLmxhdHRpY2VHcmFwaGljcy5saW5lU3R5bGUoMTAsIDB4MzRkMzk5LCAwLjE2KTtcbiAgICAgICAgdGhpcy5sYXR0aWNlR3JhcGhpY3MuYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMubGF0dGljZUdyYXBoaWNzLm1vdmVUbyhjeCwgY29yZVkpO1xuICAgICAgICB0aGlzLmxhdHRpY2VHcmFwaGljcy5saW5lVG8oY3ggKyB3YXZlLCAoY29yZVkgKyBpY2VUb3BZKSAqIDAuNSk7XG4gICAgICAgIHRoaXMubGF0dGljZUdyYXBoaWNzLmxpbmVUbyhjeCAtIHdhdmUgKiAwLjYsIGljZVRvcFkgLSAyNCk7XG4gICAgICAgIHRoaXMubGF0dGljZUdyYXBoaWNzLnN0cm9rZVBhdGgoKTtcblxuICAgICAgICB0aGlzLmxhdHRpY2VHcmFwaGljcy5saW5lU3R5bGUoMywgMHg1ZWVhZDQsIDAuNTgpO1xuICAgICAgICB0aGlzLmxhdHRpY2VHcmFwaGljcy5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5sYXR0aWNlR3JhcGhpY3MubW92ZVRvKGN4LCBjb3JlWSk7XG4gICAgICAgIHRoaXMubGF0dGljZUdyYXBoaWNzLmxpbmVUbyhjeCArIHdhdmUsIChjb3JlWSArIGljZVRvcFkpICogMC41KTtcbiAgICAgICAgdGhpcy5sYXR0aWNlR3JhcGhpY3MubGluZVRvKGN4IC0gd2F2ZSAqIDAuNiwgaWNlVG9wWSAtIDI0KTtcbiAgICAgICAgdGhpcy5sYXR0aWNlR3JhcGhpY3Muc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIFBvc2l0aW9uIEV4b3RpYyBJY2UgVklJIGNyeXN0YWwgZm9ybWF0aW9uc1xuICAgIGNvbnN0IHNob3dJY2UgPSBpY2VUaGlja25lc3NLbSA+IDU7XG4gICAgY29uc3QgaWNlU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcCgoY29yZVkgLSBpY2VUb3BZKSAvIDQyMCwgMC4xNiwgMC40Mik7XG4gICAgdGhpcy5pY2VDbHVzdGVycy5mb3JFYWNoKChjcnlzdGFsLCBpZHgpID0+IHtcbiAgICAgIGNyeXN0YWwuc2V0VmlzaWJsZShzaG93SWNlKTtcbiAgICAgIGlmICghc2hvd0ljZSkgcmV0dXJuO1xuICAgICAgY29uc3QgeEZyYWMgPSAoaWR4ICsgMC41KSAvIHRoaXMuaWNlQ2x1c3RlcnMubGVuZ3RoO1xuICAgICAgY29uc3QgY3ggPSBwbGF5TGVmdCArIHBsYXlXICogeEZyYWM7XG4gICAgICBjcnlzdGFsLnNldFBvc2l0aW9uKGN4LCBjb3JlWSArIDgpO1xuICAgICAgY3J5c3RhbC5zZXRTY2FsZShpY2VTY2FsZSAqICgwLjg1ICsgKGlkeCAlIDMpICogMC4xNCkpO1xuICAgICAgY3J5c3RhbC5zZXRBbHBoYSgwLjc0ICsgMC4xMiAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDEuNiArIGlkeCkpO1xuICAgIH0pO1xuXG4gICAgLy8gNS4gUG9zaXRpb24gSHlkcm90aGVybWFsIFZlbnRzIG9uIHRoZSByb2NreSBjb3JlXG4gICAgY29uc3QgdmVudFNjYWxlID0gaXNEZXNrdG9wID8gMC4yNiA6IDAuMjA7XG4gICAgdGhpcy52ZW50cy5mb3JFYWNoKCh2ZW50LCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGN4ID0gcGxheUxlZnQgKyBwbGF5VyAqICgwLjI0ICsgaWR4ICogMC4yNik7XG4gICAgICB2ZW50LnNldFBvc2l0aW9uKGN4LCBjb3JlWSArIDEyKTtcbiAgICAgIHZlbnQuc2V0U2NhbGUodmVudFNjYWxlICogKDAuOSArIChpZHggJSAyKSAqIDAuMTUpKTtcbiAgICB9KTtcblxuICAgIC8vIDYuIFBvc2l0aW9uIENvbGxlY3RpYmxlIFBob3NwaG9ydXMgTm9kZXNcbiAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgdGhpcy5jb2xsZWN0aWJsZXMpIHtcbiAgICAgIGNvbnN0IHZpc2libGUgPSAhaXRlbS5jb2xsZWN0ZWQgJiYgaXRlbS5yZXZlYWxlZDtcbiAgICAgIGl0ZW0uc3ByaXRlLnNldFZpc2libGUodmlzaWJsZSk7XG4gICAgICBpdGVtLmdsb3cuc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICAgIGlmICghdmlzaWJsZSkgY29udGludWU7XG4gICAgICBjb25zdCBueCA9IHBsYXlMZWZ0ICsgcGxheVcgKiBpdGVtLnhGcmFjO1xuICAgICAgY29uc3QgbnkgPSB0b3BNYXJnaW4gKyBpdGVtLmRlcHRoRnJhYyAqIGNvbEggKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAyLjQgKyBpdGVtLmJvYlBoYXNlKSAqIDY7XG4gICAgICBpdGVtLnNwcml0ZS5zZXRQb3NpdGlvbihueCwgbnkpLnNldFNjYWxlKGlzRGVza3RvcCA/IDAuMjIgOiAwLjE4KTtcbiAgICAgIGl0ZW0uZ2xvdy5zZXRQb3NpdGlvbihueCwgbnkpLnNldFNjYWxlKDAuOSArIDAuMTggKiBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAzLjIgKyBpdGVtLmJvYlBoYXNlKSk7XG4gICAgfVxuXG4gICAgLy8gNy4gUG9zaXRpb24gUmVzZWFyY2ggUHJvYmUgJiB2b2x1bWV0cmljIGZsb29kbGlnaHRcbiAgICBjb25zdCBwcm9iZVggPSBwbGF5Q2VudGVyWCArIHRoaXMucHJvYmVPZmZzZXRYICogKHBsYXlXICogMC4zNCk7XG4gICAgY29uc3QgcHJvYmVZID0gdG9wTWFyZ2luICsgZGVwdGhGcmFjICogY29sSCArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDIuOCkgKiAzO1xuICAgIGNvbnN0IHByb2JlU2NhbGUgPSBpc0Rlc2t0b3AgPyAwLjIzIDogMC4xOTtcbiAgICB0aGlzLnByb2JlLnNldFBvc2l0aW9uKHByb2JlWCwgcHJvYmVZKS5zZXRTY2FsZShwcm9iZVNjYWxlKTtcblxuICAgIHRoaXMucHJvYmVMaWdodC5jbGVhcigpO1xuICAgIGNvbnN0IGRpciA9IHRoaXMucHJvYmUuZmxpcFggPyAtMSA6IDE7XG4gICAgY29uc3Qgbm9zZVggPSBwcm9iZVggKyBkaXIgKiAzMjtcbiAgICBjb25zdCBub3NlWSA9IHByb2JlWSArIDI7XG4gICAgdGhpcy5wcm9iZUxpZ2h0LmZpbGxTdHlsZSgweGZlZjA4YSwgMC4xMyk7XG4gICAgdGhpcy5wcm9iZUxpZ2h0LmZpbGxUcmlhbmdsZShcbiAgICAgIG5vc2VYLFxuICAgICAgbm9zZVksXG4gICAgICBub3NlWCArIGRpciAqIDE2NSxcbiAgICAgIG5vc2VZIC0gNTIsXG4gICAgICBub3NlWCArIGRpciAqIDE2NSxcbiAgICAgIG5vc2VZICsgNTIsXG4gICAgKTtcblxuICAgIC8vIDguIERyYXcgYmlvbHVtaW5lc2NlbnQgcGFydGljbGVzLCBoeWRyb3RoZXJtYWwgcGx1bWVzICYgc29uYXIgcmluZ3NcbiAgICB0aGlzLnZmeEdyYXBoaWNzLmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBjb25zdCBweCA9IHBsYXlMZWZ0ICsgcC54RnJhYyAqIHBsYXlXICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICsgcC5kcmlmdFBoYXNlKSAqIDg7XG4gICAgICBjb25zdCBweSA9IHRvcE1hcmdpbiArIHAueUZyYWMgKiBjb2xIO1xuICAgICAgdGhpcy52ZnhHcmFwaGljcy5maWxsU3R5bGUocC5jb2xvciwgcC5hbHBoYSk7XG4gICAgICB0aGlzLnZmeEdyYXBoaWNzLmZpbGxDaXJjbGUocHgsIHB5LCBwLnJhZGl1cyk7XG4gICAgfVxuXG4gICAgLy8gUmlzaW5nIGh5ZHJvdGhlcm1hbCBtaW5lcmFsIHBsdW1lc1xuICAgIGNvbnN0IHBsdW1lVG9wWSA9IHRoaXMucGFyYW1zLmNvbnZlY3Rpb25BY3RpdmUgfHwgIXNob3dJY2UgPyB0b3BNYXJnaW4gKyBjb2xIICogMC4xMiA6IGljZVRvcFkgLSAxMjtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wbHVtZVBhcnRpY2xlcykge1xuICAgICAgY29uc3QgcHggPSBwbGF5TGVmdCArIHAueEZyYWMgKiBwbGF5VyArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDIuNSArIHAuZHJpZnRQaGFzZSkgKiAxMDtcbiAgICAgIGNvbnN0IHB5ID0gUGhhc2VyLk1hdGguTGluZWFyKHBsdW1lVG9wWSwgY29yZVkgLSAxMCwgcC55RnJhYyk7XG4gICAgICBjb25zdCBmYWRlID0gTWF0aC5zaW4ocC55RnJhYyAqIE1hdGguUEkpO1xuICAgICAgdGhpcy52ZnhHcmFwaGljcy5maWxsU3R5bGUocC5jb2xvciwgcC5hbHBoYSAqIGZhZGUpO1xuICAgICAgdGhpcy52ZnhHcmFwaGljcy5maWxsQ2lyY2xlKHB4LCBweSwgcC5yYWRpdXMpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnNvbmFyUmluZ3MpIHtcbiAgICAgIHRoaXMudmZ4R3JhcGhpY3MubGluZVN0eWxlKDIuNSwgci5jb2xvciwgci5hbHBoYSk7XG4gICAgICB0aGlzLnZmeEdyYXBoaWNzLnN0cm9rZUNpcmNsZShyLngsIHIueSwgci5yYWRpdXMpO1xuICAgIH1cblxuICAgIC8vIDkuIERlcHRoIHJ1bGVyIHRpY2tzIGFsb25nIGxlZnQgbWFyZ2luXG4gICAgdGhpcy5ydWxlckdyYXBoaWNzLmNsZWFyKCk7XG4gICAgY29uc3QgcnVsZXJYID0gaXNEZXNrdG9wID8gNDIgOiAyNjtcbiAgICB0aGlzLnJ1bGVyR3JhcGhpY3MubGluZVN0eWxlKDEuNSwgMHgzOGJkZjgsIDAuNCk7XG4gICAgdGhpcy5ydWxlckdyYXBoaWNzLmJlZ2luUGF0aCgpO1xuICAgIHRoaXMucnVsZXJHcmFwaGljcy5tb3ZlVG8ocnVsZXJYLCB0b3BNYXJnaW4pO1xuICAgIHRoaXMucnVsZXJHcmFwaGljcy5saW5lVG8ocnVsZXJYLCBjb3JlWSk7XG4gICAgdGhpcy5ydWxlckdyYXBoaWNzLnN0cm9rZVBhdGgoKTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5ydWxlckxhYmVscy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgZnJhYyA9IGkgLyAodGhpcy5ydWxlckxhYmVscy5sZW5ndGggLSAxKTtcbiAgICAgIGNvbnN0IHkgPSB0b3BNYXJnaW4gKyBmcmFjICogY29sSDtcbiAgICAgIGNvbnN0IGttVmFsID0gTWF0aC5yb3VuZChmcmFjICogbWF4RCk7XG4gICAgICB0aGlzLnJ1bGVyR3JhcGhpY3MubGluZVN0eWxlKDEuNSwgMHg3ZGQzZmMsIDAuNjUpO1xuICAgICAgdGhpcy5ydWxlckdyYXBoaWNzLmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5ydWxlckdyYXBoaWNzLm1vdmVUbyhydWxlclggLSA1LCB5KTtcbiAgICAgIHRoaXMucnVsZXJHcmFwaGljcy5saW5lVG8ocnVsZXJYICsgNSwgeSk7XG4gICAgICB0aGlzLnJ1bGVyR3JhcGhpY3Muc3Ryb2tlUGF0aCgpO1xuXG4gICAgICB0aGlzLnJ1bGVyTGFiZWxzW2ldXG4gICAgICAgIC5zZXRQb3NpdGlvbig2LCB5IC0gNylcbiAgICAgICAgLnNldFRleHQoYCR7a21WYWx9a21gKVxuICAgICAgICAuc2V0VmlzaWJsZShpc0Rlc2t0b3AgfHwgaSAlIDIgPT09IDApO1xuICAgIH1cblxuICAgIC8vIEN1cnJlbnQgem9uZSBjYWxsb3V0IGZsb2F0aW5nIHN1YnRseSBhdCB0b3Agb2YgcGxheWZpZWxkXG4gICAgY29uc3Qgc2FtcGxlID0gc2FtcGxlQXREZXB0aCh0aGlzLmRlcHRoS20sIHRoaXMucGFyYW1zKTtcbiAgICB0aGlzLnpvbmVCYW5uZXJUZXh0XG4gICAgICAuc2V0UG9zaXRpb24ocGxheUNlbnRlclgsIHRvcE1hcmdpbiAtIDE2KVxuICAgICAgLnNldFRleHQoYCR7c2FtcGxlLnpvbmVOYW1lLnRvVXBwZXJDYXNlKCl9ICBcdTIwMjIgICR7TWF0aC5yb3VuZChzYW1wbGUuZGVwdGhLbSl9IEtNYCk7XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBnZXRNYXhEZXB0aEttLFxuICBnZXRQcmVzc3VyZUdQYSxcbiAgZ2V0VGVtcGVyYXR1cmVLLFxuICBpY2VWSUlNZWx0VGVtcEssXG4gIGljZVZJTWVsdFRlbXBLLFxufSBmcm9tICcuL3NjaWVuY2UnO1xuaW1wb3J0IHsgRGVwdGhTYW1wbGUsIFBsYW5ldGFyeVBhcmFtcyB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBNSU5fVCA9IDI0MDtcbmNvbnN0IE1BWF9UID0gNzAwO1xuY29uc3QgTUlOX1AgPSAwO1xuY29uc3QgTUFYX1AgPSAxMTtcblxuZXhwb3J0IGNsYXNzIFBoYXNlRGlhZ3JhbVJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgYWNxdWlyZSAyRCBjb250ZXh0IGZvciBQLVQgUGhhc2UgRGlhZ3JhbScpO1xuICAgIHRoaXMuY3R4ID0gY3R4O1xuICB9XG5cbiAgcmVuZGVyKHNhbXBsZTogRGVwdGhTYW1wbGUsIHBhcmFtczogUGxhbmV0YXJ5UGFyYW1zLCB0aW1lU2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgY3NzVyA9IE1hdGgubWF4KDIwMCwgTWF0aC5yb3VuZChyZWN0LndpZHRoIHx8IDI3MCkpO1xuICAgIGNvbnN0IGNzc0ggPSBNYXRoLm1heCgxMzAsIE1hdGgucm91bmQocmVjdC5oZWlnaHQgfHwgMTY4KSk7XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG5cbiAgICBpZiAodGhpcy5jYW52YXMud2lkdGggIT09IE1hdGgucm91bmQoY3NzVyAqIGRwcikgfHwgdGhpcy5jYW52YXMuaGVpZ2h0ICE9PSBNYXRoLnJvdW5kKGNzc0ggKiBkcHIpKSB7XG4gICAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGgucm91bmQoY3NzVyAqIGRwcik7XG4gICAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLnJvdW5kKGNzc0ggKiBkcHIpO1xuICAgIH1cblxuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNjYWxlKGRwciwgZHByKTtcblxuICAgIGNvbnN0IHBhZEwgPSAzNjtcbiAgICBjb25zdCBwYWRSID0gMTA7XG4gICAgY29uc3QgcGFkVCA9IDEyO1xuICAgIGNvbnN0IHBhZEIgPSAyNjtcbiAgICBjb25zdCBwbG90VyA9IGNzc1cgLSBwYWRMIC0gcGFkUjtcbiAgICBjb25zdCBwbG90SCA9IGNzc0ggLSBwYWRUIC0gcGFkQjtcblxuICAgIGNvbnN0IG1hcFQgPSAodEs6IG51bWJlcik6IG51bWJlciA9PiB7XG4gICAgICBjb25zdCB1ID0gKE1hdGgubWF4KE1JTl9ULCBNYXRoLm1pbihNQVhfVCwgdEspKSAtIE1JTl9UKSAvIChNQVhfVCAtIE1JTl9UKTtcbiAgICAgIHJldHVybiBwYWRMICsgdSAqIHBsb3RXO1xuICAgIH07XG4gICAgY29uc3QgbWFwUCA9IChwR1BhOiBudW1iZXIpOiBudW1iZXIgPT4ge1xuICAgICAgY29uc3QgdiA9IChNYXRoLm1heChNSU5fUCwgTWF0aC5taW4oTUFYX1AsIHBHUGEpKSAtIE1JTl9QKSAvIChNQVhfUCAtIE1JTl9QKTtcbiAgICAgIC8vIEhpZ2hlciBwcmVzc3VyZSBkb3dud2FyZCBvciB1cHdhcmQ/IFN0YW5kYXJkIFAtVCBjaGFydCBwdXRzIFByZXNzdXJlIG9uIFktYXhpcyBpbmNyZWFzaW5nIHVwd2FyZFxuICAgICAgcmV0dXJuIHBhZFQgKyBwbG90SCAtIHYgKiBwbG90SDtcbiAgICB9O1xuXG4gICAgLy8gQmFja2dyb3VuZCBwbGF0ZVxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzA3MTQyOSc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIGNzc1csIGNzc0gpO1xuXG4gICAgLy8gTGlxdWlkIFdhdGVyIHJlZ2lvbiBmaWxsIChiYXNlKVxuICAgIGNvbnN0IGxpcUdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQocGFkTCwgcGFkVCwgcGFkTCArIHBsb3RXLCBwYWRUICsgcGxvdEgpO1xuICAgIGxpcUdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDE0LCAxMTYsIDE3NCwgMC40MiknKTtcbiAgICBsaXFHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg4LCA1NiwgMTEyLCAwLjU1KScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBsaXFHcmFkO1xuICAgIGN0eC5maWxsUmVjdChwYWRMLCBwYWRULCBwbG90VywgcGxvdEgpO1xuXG4gICAgLy8gSWNlIEloIHJlZ2lvbiAobG93IFAgPCAwLjIxLCBsb3cgVCA8IDI3MyBLKVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKG1hcFQoTUlOX1QpLCBtYXBQKDApKTtcbiAgICBjdHgubGluZVRvKG1hcFQoMjczLjE1KSwgbWFwUCgwKSk7XG4gICAgY3R4LmxpbmVUbyhtYXBUKDI1MSksIG1hcFAoMC4yMSkpO1xuICAgIGN0eC5saW5lVG8obWFwVChNSU5fVCksIG1hcFAoMC4yMSkpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTg2LCAyMzAsIDI1MywgMC40NSknO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBJY2UgVkkgcmVnaW9uICgwLjYzIDw9IFAgPD0gMi4yLCBUIDw9IG1lbHQgY3VydmUpXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8obWFwVChNSU5fVCksIG1hcFAoMC42MykpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDE2OyBpKyspIHtcbiAgICAgIGNvbnN0IHAgPSAwLjYzICsgKGkgLyAxNikgKiAoMi4yIC0gMC42Myk7XG4gICAgICBjdHgubGluZVRvKG1hcFQoaWNlVklNZWx0VGVtcEsocCkpLCBtYXBQKHApKTtcbiAgICB9XG4gICAgY3R4LmxpbmVUbyhtYXBUKE1JTl9UKSwgbWFwUCgyLjIpKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDk5LCAxNzksIDIzNywgMC40MiknO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBFeG90aWMgSWNlIFZJSSByZWdpb24gKFAgPj0gMi4yIHVwIHRvIDExIEdQYSwgVCA8PSBJY2UgVklJIG1lbHQgY3VydmUpXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8obWFwVChNSU5fVCksIG1hcFAoMi4yKSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gMzI7IGkrKykge1xuICAgICAgY29uc3QgcCA9IDIuMiArIChpIC8gMzIpICogKE1BWF9QIC0gMi4yKTtcbiAgICAgIGN0eC5saW5lVG8obWFwVChpY2VWSUlNZWx0VGVtcEsocCkpLCBtYXBQKHApKTtcbiAgICB9XG4gICAgY3R4LmxpbmVUbyhtYXBUKE1JTl9UKSwgbWFwUChNQVhfUCkpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjb25zdCBpY2U3R3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChwYWRMLCBwYWRULCBwYWRMICsgcGxvdFcgKiAwLjcsIHBhZFQgKyBwbG90SCk7XG4gICAgaWNlN0dyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDU2LCAxODksIDI0OCwgMC41OCknKTtcbiAgICBpY2U3R3JhZC5hZGRDb2xvclN0b3AoMC41LCAncmdiYSgzNywgOTksIDIzNSwgMC41NCknKTtcbiAgICBpY2U3R3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTI1LCAyMTEsIDI1MiwgMC4zNSknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gaWNlN0dyYWQ7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIFN1YnRsZSBncmlkIGxpbmVzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQ4LCAyMTAsIDI1NSwgMC4xNCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGZvciAoY29uc3QgcFRpY2sgb2YgWzIsIDQsIDYsIDgsIDEwXSkge1xuICAgICAgY29uc3QgeSA9IG1hcFAocFRpY2spO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhwYWRMLCB5KTtcbiAgICAgIGN0eC5saW5lVG8ocGFkTCArIHBsb3RXLCB5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgZm9yIChjb25zdCB0VGljayBvZiBbMzAwLCA0MDAsIDUwMCwgNjAwXSkge1xuICAgICAgY29uc3QgeCA9IG1hcFQodFRpY2spO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh4LCBwYWRUKTtcbiAgICAgIGN0eC5saW5lVG8oeCwgcGFkVCArIHBsb3RIKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBDcmlzcCBwaGFzZSBib3VuZGFyeSBjdXJ2ZXNcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxODYsIDIzMCwgMjUzLCAwLjkpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgIC8vIEljZSBWSSBib3VuZGFyeVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSAxNjsgaSsrKSB7XG4gICAgICBjb25zdCBwID0gMC42MyArIChpIC8gMTYpICogKDIuMiAtIDAuNjMpO1xuICAgICAgY29uc3QgeCA9IG1hcFQoaWNlVklNZWx0VGVtcEsocCkpO1xuICAgICAgY29uc3QgeSA9IG1hcFAocCk7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gSWNlIFZJSSBib3VuZGFyeVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjN2RkM2ZjJztcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gMzI7IGkrKykge1xuICAgICAgY29uc3QgcCA9IDIuMiArIChpIC8gMzIpICogKE1BWF9QIC0gMi4yKTtcbiAgICAgIGNvbnN0IHggPSBtYXBUKGljZVZJSU1lbHRUZW1wSyhwKSk7XG4gICAgICBjb25zdCB5ID0gbWFwUChwKTtcbiAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBIb3Jpem9udGFsIDIuMiBHUGEgSWNlIFZJIC8gVklJIHRyYW5zaXRpb24gbGluZVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDEyNSwgMjExLCAyNTIsIDAuNTUpJztcbiAgICBjdHguc2V0TGluZURhc2goWzMsIDNdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhtYXBUKE1JTl9UKSwgbWFwUCgyLjIpKTtcbiAgICBjdHgubGluZVRvKG1hcFQoMzU1KSwgbWFwUCgyLjIpKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIC8vIFBsYW5ldGFyeSBkZXB0aCBQLVQgcHJvZmlsZSBjdXJ2ZVxuICAgIGNvbnN0IG1heERlcHRoID0gZ2V0TWF4RGVwdGhLbShwYXJhbXMud2F0ZXJNYXNzUGN0KTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZiYmYyNCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gNDA7IGkrKykge1xuICAgICAgY29uc3QgeiA9IChpIC8gNDApICogbWF4RGVwdGg7XG4gICAgICBjb25zdCBwID0gTWF0aC5taW4oTUFYX1AsIGdldFByZXNzdXJlR1BhKHopKTtcbiAgICAgIGNvbnN0IHQgPSBnZXRUZW1wZXJhdHVyZUsoeiwgcGFyYW1zLmhlYXRGbHV4LCBtYXhEZXB0aCk7XG4gICAgICBjb25zdCB4ID0gbWFwVCh0KTtcbiAgICAgIGNvbnN0IHkgPSBtYXBQKHApO1xuICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFJlZ2lvbiBMYWJlbHNcbiAgICBjdHguZm9udCA9ICdib2xkIDEwcHggXCJDaGFrcmFQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyNlMGYyZmUnO1xuICAgIGN0eC5maWxsVGV4dCgnRVhPVElDIElDRSBWSUknLCBtYXBUKDI2MCksIG1hcFAoNy41KSk7XG4gICAgY3R4LmZvbnQgPSAnYm9sZCA5cHggXCJDaGFrcmFQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyNiYWU2ZmQnO1xuICAgIGN0eC5maWxsVGV4dCgnSUNFIFZJJywgbWFwVCgyNTApLCBtYXBQKDEuMykpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzdkZDNmYyc7XG4gICAgY3R4LmZpbGxUZXh0KCdMSVFVSUQnLCBtYXBUKDUyMCksIG1hcFAoMi42KSk7XG4gICAgY3R4LmZpbGxUZXh0KCdXQVRFUicsIG1hcFQoNTIwKSwgbWFwUCgxLjYpKTtcblxuICAgIC8vIExpdmUgUHJvYmUgQ3Jvc3NoYWlyXG4gICAgY29uc3QgcHggPSBtYXBUKHNhbXBsZS50ZW1wSyk7XG4gICAgY29uc3QgcHkgPSBtYXBQKE1hdGgubWluKE1BWF9QLCBzYW1wbGUucHJlc3N1cmVHUGEpKTtcbiAgICBjb25zdCBwdWxzZSA9IDUgKyBNYXRoLnNpbih0aW1lU2VjICogNSkgKiAyLjI7XG5cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMjQ4LCAyNTUsIDAuNDUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhwYWRMLCBweSk7XG4gICAgY3R4LmxpbmVUbyhwYWRMICsgcGxvdFcsIHB5KTtcbiAgICBjdHgubW92ZVRvKHB4LCBwYWRUKTtcbiAgICBjdHgubGluZVRvKHB4LCBwYWRUICsgcGxvdEgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHB4LCBweSwgcHVsc2UgKyAyLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDU2LCAyNDgsIDI1NSwgMC4yOCknO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhweCwgcHksIDQuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzM4ZjhmZic7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBBeGVzIGJvcmRlclxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDEyNSwgMjExLCAyNTIsIDAuNDUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguc3Ryb2tlUmVjdChwYWRMLCBwYWRULCBwbG90VywgcGxvdEgpO1xuXG4gICAgLy8gQXhpcyB0aWNrcyAmIGxhYmVsc1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzk0YzVlOCc7XG4gICAgY3R4LmZvbnQgPSAnOXB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGZvciAoY29uc3QgcFRpY2sgb2YgWzAsIDIsIDUsIDgsIDEwXSkge1xuICAgICAgY3R4LmZpbGxUZXh0KGAke3BUaWNrfWAsIHBhZEwgLSA0LCBtYXBQKHBUaWNrKSk7XG4gICAgfVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZSgxMCwgcGFkVCArIHBsb3RIIC8gMik7XG4gICAgY3R4LnJvdGF0ZSgtTWF0aC5QSSAvIDIpO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyM3ZGQzZmMnO1xuICAgIGN0eC5mb250ID0gJ2JvbGQgOXB4IFwiQ2hha3JhUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LmZpbGxUZXh0KCdQUkVTU1VSRSAoR1BhKScsIDAsIDApO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzk0YzVlOCc7XG4gICAgY3R4LmZvbnQgPSAnOXB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgZm9yIChjb25zdCB0VGljayBvZiBbMzAwLCA0NTAsIDYwMF0pIHtcbiAgICAgIGN0eC5maWxsVGV4dChgJHt0VGlja31LYCwgbWFwVCh0VGljayksIHBhZFQgKyBwbG90SCArIDQpO1xuICAgIH1cbiAgICBjdHguZmlsbFN0eWxlID0gJyM3ZGQzZmMnO1xuICAgIGN0eC5mb250ID0gJ2JvbGQgOXB4IFwiQ2hha3JhUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LmZpbGxUZXh0KCdURU1QIChLKScsIHBhZEwgKyBwbG90VyAtIDI2LCBwYWRUICsgcGxvdEggKyAxNCk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQ09OQ0VQVFMsIFNDRU5BUklPUywgVE9PTFMsIFRVVE9SSUFMX1NURVBTIH0gZnJvbSAnLi9jb250ZW50JztcbmltcG9ydCB7IFBoYXNlRGlhZ3JhbVJlbmRlcmVyIH0gZnJvbSAnLi9waGFzZURpYWdyYW0nO1xuaW1wb3J0IHtcbiAgQmFsYW5jZVN0YXRlLFxuICBDb25jZXB0SWQsXG4gIERlcHRoU2FtcGxlLFxuICBHYW1lU2NyZWVuLFxuICBQbGFuZXRhcnlQYXJhbXMsXG4gIFRvb2xJZCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVUlDYWxsYmFja3Mge1xuICBvblN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblR1dG9yaWFsTmV4dDogKCkgPT4gdm9pZDtcbiAgb25UdXRvcmlhbFNraXA6ICgpID0+IHZvaWQ7XG4gIG9uRGlzbWlzc0NvbmNlcHQ6ICgpID0+IHZvaWQ7XG4gIG9uVXNlVG9vbDogKGlkOiBUb29sSWQpID0+IHZvaWQ7XG4gIG9uUGFyYW1zQ2hhbmdlOiAocGFyYW1zOiBQYXJ0aWFsPFBsYW5ldGFyeVBhcmFtcz4pID0+IHZvaWQ7XG4gIG9uU2VsZWN0U2NlbmFyaW86IChpZDogc3RyaW5nKSA9PiB2b2lkO1xuICBvbkRpdmVIb2xkOiAoZGlyOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYm9vbGVhbjtcbiAgb25Db250aW51ZVNhbmRib3g6ICgpID0+IHZvaWQ7XG4gIG9uTmV3RXhwZWRpdGlvbjogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIFVJQ29udHJvbGxlciB7XG4gIHByaXZhdGUgY2I6IFVJQ2FsbGJhY2tzO1xuICBwcml2YXRlIHBoYXNlRGlhZ3JhbTogUGhhc2VEaWFncmFtUmVuZGVyZXI7XG5cbiAgLy8gQ29yZSBjb250YWluZXJzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRSb290OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzY2llbmNlRGVjazogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxDYXJkOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0TW9kYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdsb3NzYXJ5TW9kYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZpY3RvcnlNb2RhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdG9hc3RFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdG9hc3RUaW1lciA9IDA7XG5cbiAgLy8gVGVsZW1ldHJ5IHJlYWRvdXRzXG4gIHByaXZhdGUgZGVwdGhFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcHJlc3N1cmVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGVtcEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwaGFzZUJhZGdlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHhwRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG11dGVCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIC8vIEJhbGFuY2Ugc2NhbGUgZWxlbWVudHNcbiAgcHJpdmF0ZSBzY2FsZUJlYW06IFNWR0dFbGVtZW50O1xuICBwcml2YXRlIGxvY2t1cFZhbEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdXBwbHlWYWxFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYmFsYW5jZVN0YXR1c0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBpY2VUaGlja0VsOiBIVE1MRWxlbWVudDtcblxuICAvLyBTbGlkZXJzICYgc2NlbmFyaW8gc2VsZWN0XG4gIHByaXZhdGUgd2F0ZXJTbGlkZXI6IEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgd2F0ZXJWYWxFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaGVhdFNsaWRlcjogSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBoZWF0VmFsRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNjZW5hcmlvU2VsZWN0OiBIVE1MU2VsZWN0RWxlbWVudDtcblxuICAvLyBUb29sIGJ1dHRvbnNcbiAgcHJpdmF0ZSB0b29sQnRuczogTWFwPFRvb2xJZCwgSFRNTEJ1dHRvbkVsZW1lbnQ+ID0gbmV3IE1hcCgpO1xuXG4gIC8vIFR1dG9yaWFsIGVsZW1lbnRzXG4gIHByaXZhdGUgdHV0U3RlcEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRUaXRsZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRCb2R5RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHR1dEhpbnRFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0TmV4dEJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgLy8gQ29uY2VwdCBtb2RhbCBlbGVtZW50c1xuICBwcml2YXRlIGNvbmNlcHRCYWRnZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0VGl0bGVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2VwdFBsYWluRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHREZXRhaWxFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2VwdFJlYWxFbDogSFRNTEVsZW1lbnQ7XG5cbiAgLy8gR2xvc3NhcnkgbGlzdFxuICBwcml2YXRlIGdsb3NzYXJ5TGlzdEVsOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGxhc3RUaWx0ID0gMDtcbiAgcHJpdmF0ZSBtb2JpbGVEZWNrT3BlbiA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKGNiOiBVSUNhbGxiYWNrcykge1xuICAgIHRoaXMuY2IgPSBjYjtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gdGhpcy5yZXEoJ3RpdGxlLW92ZXJsYXknKTtcbiAgICB0aGlzLmh1ZFJvb3QgPSB0aGlzLnJlcSgnaHVkLXJvb3QnKTtcbiAgICB0aGlzLnNjaWVuY2VEZWNrID0gdGhpcy5yZXEoJ3NjaWVuY2UtZGVjaycpO1xuICAgIHRoaXMudHV0b3JpYWxDYXJkID0gdGhpcy5yZXEoJ3R1dG9yaWFsLWNhcmQnKTtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbCA9IHRoaXMucmVxKCdjb25jZXB0LW1vZGFsJyk7XG4gICAgdGhpcy5nbG9zc2FyeU1vZGFsID0gdGhpcy5yZXEoJ2dsb3NzYXJ5LW1vZGFsJyk7XG4gICAgdGhpcy52aWN0b3J5TW9kYWwgPSB0aGlzLnJlcSgndmljdG9yeS1tb2RhbCcpO1xuICAgIHRoaXMudG9hc3RFbCA9IHRoaXMucmVxKCdodWQtdG9hc3QnKTtcblxuICAgIHRoaXMuZGVwdGhFbCA9IHRoaXMucmVxKCd2YWwtZGVwdGgnKTtcbiAgICB0aGlzLnByZXNzdXJlRWwgPSB0aGlzLnJlcSgndmFsLXByZXNzdXJlJyk7XG4gICAgdGhpcy50ZW1wRWwgPSB0aGlzLnJlcSgndmFsLXRlbXAnKTtcbiAgICB0aGlzLnBoYXNlQmFkZ2VFbCA9IHRoaXMucmVxKCd2YWwtcGhhc2UnKTtcbiAgICB0aGlzLnhwRWwgPSB0aGlzLnJlcSgndmFsLXhwJyk7XG4gICAgdGhpcy5tdXRlQnRuID0gdGhpcy5yZXEoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLnNjYWxlQmVhbSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY2FsZS1iZWFtJykgYXMgdW5rbm93biBhcyBTVkdHRWxlbWVudDtcbiAgICB0aGlzLmxvY2t1cFZhbEVsID0gdGhpcy5yZXEoJ3ZhbC1sb2NrdXAnKTtcbiAgICB0aGlzLnN1cHBseVZhbEVsID0gdGhpcy5yZXEoJ3ZhbC1zdXBwbHknKTtcbiAgICB0aGlzLmJhbGFuY2VTdGF0dXNFbCA9IHRoaXMucmVxKCd2YWwtYmFsYW5jZS1zdGF0dXMnKTtcbiAgICB0aGlzLmljZVRoaWNrRWwgPSB0aGlzLnJlcSgndmFsLWljZS10aGljaycpO1xuXG4gICAgdGhpcy53YXRlclNsaWRlciA9IHRoaXMucmVxKCdzbGlkZXItd2F0ZXInKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICAgIHRoaXMud2F0ZXJWYWxFbCA9IHRoaXMucmVxKCd2YWwtd2F0ZXItcGN0Jyk7XG4gICAgdGhpcy5oZWF0U2xpZGVyID0gdGhpcy5yZXEoJ3NsaWRlci1oZWF0JykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICB0aGlzLmhlYXRWYWxFbCA9IHRoaXMucmVxKCd2YWwtaGVhdC1mbHV4Jyk7XG4gICAgdGhpcy5zY2VuYXJpb1NlbGVjdCA9IHRoaXMucmVxKCdzZWxlY3Qtc2NlbmFyaW8nKSBhcyBIVE1MU2VsZWN0RWxlbWVudDtcblxuICAgIHRoaXMudHV0U3RlcEVsID0gdGhpcy5yZXEoJ3R1dC1zdGVwJyk7XG4gICAgdGhpcy50dXRUaXRsZUVsID0gdGhpcy5yZXEoJ3R1dC10aXRsZScpO1xuICAgIHRoaXMudHV0Qm9keUVsID0gdGhpcy5yZXEoJ3R1dC1ib2R5Jyk7XG4gICAgdGhpcy50dXRIaW50RWwgPSB0aGlzLnJlcSgndHV0LWhpbnQnKTtcbiAgICB0aGlzLnR1dE5leHRCdG4gPSB0aGlzLnJlcSgnYnRuLXR1dC1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmNvbmNlcHRCYWRnZUVsID0gdGhpcy5yZXEoJ2NvbmNlcHQtYmFkZ2UnKTtcbiAgICB0aGlzLmNvbmNlcHRUaXRsZUVsID0gdGhpcy5yZXEoJ2NvbmNlcHQtdGl0bGUnKTtcbiAgICB0aGlzLmNvbmNlcHRQbGFpbkVsID0gdGhpcy5yZXEoJ2NvbmNlcHQtcGxhaW4nKTtcbiAgICB0aGlzLmNvbmNlcHREZXRhaWxFbCA9IHRoaXMucmVxKCdjb25jZXB0LWRldGFpbCcpO1xuICAgIHRoaXMuY29uY2VwdFJlYWxFbCA9IHRoaXMucmVxKCdjb25jZXB0LXJlYWwnKTtcblxuICAgIHRoaXMuZ2xvc3NhcnlMaXN0RWwgPSB0aGlzLnJlcSgnZ2xvc3NhcnktbGlzdCcpO1xuXG4gICAgY29uc3QgZGlhZ3JhbUNhbnZhcyA9IHRoaXMucmVxKCdwdC1kaWFncmFtLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMucGhhc2VEaWFncmFtID0gbmV3IFBoYXNlRGlhZ3JhbVJlbmRlcmVyKGRpYWdyYW1DYW52YXMpO1xuXG4gICAgdGhpcy5idWlsZFNjZW5hcmlvcygpO1xuICAgIHRoaXMuYnVpbGRUb29sRG9jaygpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXEoaWQ6IHN0cmluZyk6IEhUTUxFbGVtZW50IHtcbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgICBpZiAoIWVsKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgcmVxdWlyZWQgVUkgZWxlbWVudCAjJHtpZH1gKTtcbiAgICByZXR1cm4gZWw7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU2NlbmFyaW9zKCk6IHZvaWQge1xuICAgIHRoaXMuc2NlbmFyaW9TZWxlY3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBzYyBvZiBTQ0VOQVJJT1MpIHtcbiAgICAgIGNvbnN0IG9wdCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ29wdGlvbicpO1xuICAgICAgb3B0LnZhbHVlID0gc2MuaWQ7XG4gICAgICBvcHQudGV4dENvbnRlbnQgPSBzYy5uYW1lO1xuICAgICAgdGhpcy5zY2VuYXJpb1NlbGVjdC5hcHBlbmRDaGlsZChvcHQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUb29sRG9jaygpOiB2b2lkIHtcbiAgICBjb25zdCBkb2NrID0gdGhpcy5yZXEoJ3Rvb2wtZG9jaycpO1xuICAgIGRvY2suaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCB0b29sIG9mIFRPT0xTKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3Rvb2wtYnRuJztcbiAgICAgIGJ0bi5kYXRhc2V0LnRvb2xJZCA9IHRvb2wuaWQ7XG4gICAgICBidG4udGl0bGUgPSBgJHt0b29sLm5hbWV9OiAke3Rvb2wuc3VtbWFyeX1gO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgPHNwYW4gY2xhc3M9XCJ0b29sLWtleVwiPiR7dG9vbC5rZXlIaW50fTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJ0b29sLWljb25cIj4ke3Rvb2wuaWNvbn08L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwidG9vbC1sYWJlbFwiPiR7dG9vbC5zaG9ydE5hbWV9PC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cInRvb2wtbWV0YVwiIGRhdGEtbWV0YT5SZWFkeTwvc3Bhbj5cbiAgICAgIGA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uVXNlVG9vbCh0b29sLmlkKSk7XG4gICAgICBkb2NrLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB0aGlzLnRvb2xCdG5zLnNldCh0b29sLmlkLCBidG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFydEJ0biA9IHRoaXMucmVxKCdidG4tc3RhcnQnKTtcbiAgICBzdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25TdGFydCgpKTtcblxuICAgIHRoaXMudHV0TmV4dEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25UdXRvcmlhbE5leHQoKSk7XG4gICAgdGhpcy5yZXEoJ2J0bi10dXQtc2tpcCcpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblR1dG9yaWFsU2tpcCgpKTtcbiAgICB0aGlzLnJlcSgnYnRuLWNvbmNlcHQtb2snKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25EaXNtaXNzQ29uY2VwdCgpKTtcblxuICAgIHRoaXMucmVxKCdidG4tZ2xvc3NhcnknKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nKTtcbiAgICB9KTtcbiAgICB0aGlzLnJlcSgnYnRuLWdsb3NzYXJ5LWNsb3NlJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlcSgnYnRuLWRlY2stdG9nZ2xlJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLm1vYmlsZURlY2tPcGVuID0gIXRoaXMubW9iaWxlRGVja09wZW47XG4gICAgICB0aGlzLnNjaWVuY2VEZWNrLmNsYXNzTGlzdC50b2dnbGUoJ21vYmlsZS1vcGVuJywgdGhpcy5tb2JpbGVEZWNrT3Blbik7XG4gICAgfSk7XG5cbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuY2Iub25Ub2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24obXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yZXEoJ2J0bi12aWN0b3J5LWNvbnRpbnVlJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uQ29udGludWVTYW5kYm94KCkpO1xuICAgIHRoaXMucmVxKCdidG4tdmljdG9yeS1yZXN0YXJ0JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uTmV3RXhwZWRpdGlvbigpKTtcblxuICAgIC8vIFNsaWRlcnNcbiAgICB0aGlzLndhdGVyU2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgY29uc3QgdmFsID0gTnVtYmVyKHRoaXMud2F0ZXJTbGlkZXIudmFsdWUpO1xuICAgICAgdGhpcy5jYi5vblBhcmFtc0NoYW5nZSh7IHdhdGVyTWFzc1BjdDogdmFsIH0pO1xuICAgIH0pO1xuICAgIHRoaXMuaGVhdFNsaWRlci5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIGNvbnN0IHZhbCA9IE51bWJlcih0aGlzLmhlYXRTbGlkZXIudmFsdWUpO1xuICAgICAgdGhpcy5jYi5vblBhcmFtc0NoYW5nZSh7IGhlYXRGbHV4OiB2YWwgfSk7XG4gICAgfSk7XG4gICAgdGhpcy5zY2VuYXJpb1NlbGVjdC5hZGRFdmVudExpc3RlbmVyKCdjaGFuZ2UnLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uU2VsZWN0U2NlbmFyaW8odGhpcy5zY2VuYXJpb1NlbGVjdC52YWx1ZSk7XG4gICAgfSk7XG5cbiAgICAvLyBBc2NlbmQgJiBEaXZlIGJ1dHRvbnMgKHBvaW50ZXIgaG9sZCArIGNsaWNrIHN1cHBvcnQpXG4gICAgY29uc3QgYmluZEhvbGRCdG4gPSAoaWQ6IHN0cmluZywgZGlyOiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IGJ0biA9IHRoaXMucmVxKGlkKTtcbiAgICAgIGNvbnN0IHN0YXJ0ID0gKGU6IEV2ZW50KSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5jYi5vbkRpdmVIb2xkKGRpcik7XG4gICAgICB9O1xuICAgICAgY29uc3QgZW5kID0gKCkgPT4gdGhpcy5jYi5vbkRpdmVIb2xkKDApO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgc3RhcnQpO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIGVuZCk7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmxlYXZlJywgZW5kKTtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgZW5kKTtcbiAgICB9O1xuICAgIGJpbmRIb2xkQnRuKCdidG4tYXNjZW5kJywgLTEpO1xuICAgIGJpbmRIb2xkQnRuKCdidG4tZGl2ZScsIDEpO1xuICB9XG5cbiAgc2V0U3RhcnRSZWFkeShyZWFkeTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGJ0biA9IHRoaXMucmVxKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICBidG4uZGlzYWJsZWQgPSAhcmVhZHk7XG4gICAgYnRuLnRleHRDb250ZW50ID0gcmVhZHkgPyAnTEFVTkNIIFBST0JFJyA6ICdJTklUSUFMSVpJTkcuLi4nO1xuICB9XG5cbiAgc2V0U2NyZWVuKHNjcmVlbjogR2FtZVNjcmVlbik6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiAhPT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5odWRSb290LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiA9PT0gJ3RpdGxlJyk7XG4gICAgdGhpcy52aWN0b3J5TW9kYWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAndmljdG9yeScpO1xuICB9XG5cbiAgdXBkYXRlTXV0ZUJ1dHRvbihtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZUJ0bi50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcbiAgICB0aGlzLm11dGVCdG4uc2V0QXR0cmlidXRlKCdhcmlhLWxhYmVsJywgbXV0ZWQgPyAnVW5tdXRlIGF1ZGlvJyA6ICdNdXRlIGF1ZGlvJyk7XG4gIH1cblxuICBzaG93VG9hc3QobWVzc2FnZTogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy50b2FzdEVsLnRleHRDb250ZW50ID0gbWVzc2FnZTtcbiAgICB0aGlzLnRvYXN0RWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy50b2FzdFRpbWVyID0gMi44O1xuICB9XG5cbiAgdGlja1RvYXN0KGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50b2FzdFRpbWVyID4gMCkge1xuICAgICAgdGhpcy50b2FzdFRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMudG9hc3RUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMudG9hc3RFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBzaG93VHV0b3JpYWxTdGVwKHN0ZXBJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHN0ZXBJbmRleCA8IDAgfHwgc3RlcEluZGV4ID49IFRVVE9SSUFMX1NURVBTLmxlbmd0aCkge1xuICAgICAgdGhpcy50dXRvcmlhbENhcmQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1tzdGVwSW5kZXhdO1xuICAgIHRoaXMudHV0U3RlcEVsLnRleHRDb250ZW50ID0gYFNURVAgJHtzdGVwSW5kZXggKyAxfSBPRiAke1RVVE9SSUFMX1NURVBTLmxlbmd0aH1gO1xuICAgIHRoaXMudHV0VGl0bGVFbC50ZXh0Q29udGVudCA9IHN0ZXAudGl0bGU7XG4gICAgdGhpcy50dXRCb2R5RWwudGV4dENvbnRlbnQgPSBzdGVwLmJvZHk7XG4gICAgdGhpcy50dXRIaW50RWwudGV4dENvbnRlbnQgPSBzdGVwLmhpbnQ7XG4gICAgdGhpcy50dXROZXh0QnRuLnRleHRDb250ZW50ID0gc3RlcEluZGV4ID09PSBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxID8gJ1N0YXJ0IEV4cGxvcmluZycgOiAnTmV4dCBcdTIxOTInO1xuICAgIHRoaXMudHV0b3JpYWxDYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgc2hvd0NvbmNlcHQoY29uY2VwdElkOiBDb25jZXB0SWQgfCBudWxsKTogdm9pZCB7XG4gICAgaWYgKCFjb25jZXB0SWQpIHtcbiAgICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBkZWYgPSBDT05DRVBUU1tjb25jZXB0SWRdO1xuICAgIHRoaXMuY29uY2VwdEJhZGdlRWwudGV4dENvbnRlbnQgPSBkZWYuYmFkZ2U7XG4gICAgdGhpcy5jb25jZXB0VGl0bGVFbC50ZXh0Q29udGVudCA9IGRlZi50aXRsZTtcbiAgICB0aGlzLmNvbmNlcHRQbGFpbkVsLnRleHRDb250ZW50ID0gZGVmLnBsYWluRGVmaW5pdGlvbjtcbiAgICB0aGlzLmNvbmNlcHREZXRhaWxFbC50ZXh0Q29udGVudCA9IGRlZi5zY2llbmNlRGV0YWlsO1xuICAgIHRoaXMuY29uY2VwdFJlYWxFbC50ZXh0Q29udGVudCA9IGRlZi5yZWFsV29ybGRMaW5rO1xuICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgdXBkYXRlR2xvc3Nhcnkoc2VlbkNvbmNlcHRzOiBDb25jZXB0SWRbXSk6IHZvaWQge1xuICAgIHRoaXMuZ2xvc3NhcnlMaXN0RWwuaW5uZXJIVE1MID0gJyc7XG4gICAgY29uc3QgYWxsSWRzID0gT2JqZWN0LmtleXMoQ09OQ0VQVFMpIGFzIENvbmNlcHRJZFtdO1xuICAgIGZvciAoY29uc3QgaWQgb2YgYWxsSWRzKSB7XG4gICAgICBjb25zdCBkZWYgPSBDT05DRVBUU1tpZF07XG4gICAgICBjb25zdCBkaXNjb3ZlcmVkID0gc2VlbkNvbmNlcHRzLmluY2x1ZGVzKGlkKTtcbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gYGdsb3NzYXJ5LWl0ZW0gJHtkaXNjb3ZlcmVkID8gJ2Rpc2NvdmVyZWQnIDogJ2xvY2tlZCd9YDtcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gZGlzY292ZXJlZFxuICAgICAgICA/IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktaGVhZFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJnbG9zc2FyeS1iYWRnZVwiPiR7ZGVmLmJhZGdlfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzdHJvbmc+JHtkZWYudGl0bGV9PC9zdHJvbmc+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPHA+JHtkZWYucGxhaW5EZWZpbml0aW9ufTwvcD5cbiAgICAgICAgICA8cCBjbGFzcz1cImdsb3NzYXJ5LXJlYWxcIj48c3Ryb25nPlJlYWwgV29ybGQ6PC9zdHJvbmc+ICR7ZGVmLnJlYWxXb3JsZExpbmt9PC9wPlxuICAgICAgICBgXG4gICAgICAgIDogYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1oZWFkXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImdsb3NzYXJ5LWJhZGdlXCI+VU5ESVNDT1ZFUkVEPC9zcGFuPlxuICAgICAgICAgICAgPHN0cm9uZz5EaXZlICYgc2NhbiB0byB1bmxvY2sgdGhpcyBjb25jZXB0PC9zdHJvbmc+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGA7XG4gICAgICB0aGlzLmdsb3NzYXJ5TGlzdEVsLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cbiAgfVxuXG4gIHN5bmNQYXJhbXMocGFyYW1zOiBQbGFuZXRhcnlQYXJhbXMsIHNjZW5hcmlvSWQ/OiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLndhdGVyU2xpZGVyLnZhbHVlID0gU3RyaW5nKHBhcmFtcy53YXRlck1hc3NQY3QpO1xuICAgIHRoaXMud2F0ZXJWYWxFbC50ZXh0Q29udGVudCA9IGAke3BhcmFtcy53YXRlck1hc3NQY3QudG9GaXhlZChwYXJhbXMud2F0ZXJNYXNzUGN0IDwgMSA/IDIgOiAxKX0lYDtcbiAgICB0aGlzLmhlYXRTbGlkZXIudmFsdWUgPSBTdHJpbmcocGFyYW1zLmhlYXRGbHV4KTtcbiAgICB0aGlzLmhlYXRWYWxFbC50ZXh0Q29udGVudCA9IGAke3BhcmFtcy5oZWF0Rmx1eC50b0ZpeGVkKDEpfVx1MDBEN2A7XG4gICAgaWYgKHNjZW5hcmlvSWQpIHtcbiAgICAgIHRoaXMuc2NlbmFyaW9TZWxlY3QudmFsdWUgPSBzY2VuYXJpb0lkO1xuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZUhVRChcbiAgICBzYW1wbGU6IERlcHRoU2FtcGxlLFxuICAgIGJhbGFuY2U6IEJhbGFuY2VTdGF0ZSxcbiAgICBwYXJhbXM6IFBsYW5ldGFyeVBhcmFtcyxcbiAgICB4cDogbnVtYmVyLFxuICAgIHVubG9ja2VkVG9vbHM6IFRvb2xJZFtdLFxuICAgIHRpbWVTZWM6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgLy8gVGVsZW1ldHJ5IGJhclxuICAgIHRoaXMuZGVwdGhFbC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoc2FtcGxlLmRlcHRoS20pfSBrbWA7XG4gICAgdGhpcy5wcmVzc3VyZUVsLnRleHRDb250ZW50ID0gYCR7c2FtcGxlLnByZXNzdXJlR1BhLnRvRml4ZWQoMil9IEdQYWA7XG4gICAgdGhpcy50ZW1wRWwudGV4dENvbnRlbnQgPSBgJHtzYW1wbGUudGVtcEt9IEsgKCR7c2FtcGxlLnRlbXBDfVx1MDBCMEMpYDtcbiAgICB0aGlzLnBoYXNlQmFkZ2VFbC50ZXh0Q29udGVudCA9IHNhbXBsZS5waGFzZTtcbiAgICB0aGlzLnBoYXNlQmFkZ2VFbC5jbGFzc05hbWUgPSBgcGhhc2UtYmFkZ2UgcGhhc2UtJHtzYW1wbGUucGhhc2UudG9Mb3dlckNhc2UoKS5yZXBsYWNlKC9cXHMrL2csICctJyl9YDtcbiAgICB0aGlzLnhwRWwudGV4dENvbnRlbnQgPSBgJHt4cH0gWFBgO1xuXG4gICAgLy8gTGl2ZSBQLVQgUGhhc2UgRGlhZ3JhbVxuICAgIHRoaXMucGhhc2VEaWFncmFtLnJlbmRlcihzYW1wbGUsIHBhcmFtcywgdGltZVNlYyk7XG5cbiAgICAvLyBCYWxhbmNlIFNjYWxlIEZ1bGNydW1cbiAgICB0aGlzLmxhc3RUaWx0ICs9IChiYWxhbmNlLnRpbHREZWcgLSB0aGlzLmxhc3RUaWx0KSAqIDAuMTQ7XG4gICAgaWYgKHRoaXMuc2NhbGVCZWFtKSB7XG4gICAgICB0aGlzLnNjYWxlQmVhbS5zZXRBdHRyaWJ1dGUoJ3RyYW5zZm9ybScsIGByb3RhdGUoJHt0aGlzLmxhc3RUaWx0LnRvRml4ZWQoMil9IDEzMCAzNClgKTtcbiAgICB9XG4gICAgdGhpcy5sb2NrdXBWYWxFbC50ZXh0Q29udGVudCA9IGAke2JhbGFuY2UuaWNlTG9ja3VwfWA7XG4gICAgdGhpcy5zdXBwbHlWYWxFbC50ZXh0Q29udGVudCA9IGAke2JhbGFuY2UucGhvc3Bob3J1c1N1cHBseX1gO1xuICAgIHRoaXMuaWNlVGhpY2tFbC50ZXh0Q29udGVudCA9XG4gICAgICBiYWxhbmNlLmljZVRoaWNrbmVzc0ttID4gNSA/IGAke2JhbGFuY2UuaWNlVGhpY2tuZXNzS219IGttIEljZSBCYXJyaWVyYCA6ICdObyBJY2UgQmFycmllciAoT3BlbiBSb2NrKSc7XG4gICAgdGhpcy5iYWxhbmNlU3RhdHVzRWwudGV4dENvbnRlbnQgPSBiYWxhbmNlLnN0YXR1cztcbiAgICB0aGlzLmJhbGFuY2VTdGF0dXNFbC5jbGFzc05hbWUgPSBgYmFsYW5jZS1waWxsIHN0YXR1cy0ke2JhbGFuY2Uuc3RhdHVzLnRvTG93ZXJDYXNlKCkucmVwbGFjZSgvW15hLXpdKy9nLCAnLScpfWA7XG5cbiAgICAvLyBUb29sIGRvY2sgc3RhdGVcbiAgICBmb3IgKGNvbnN0IHRvb2wgb2YgVE9PTFMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IHRoaXMudG9vbEJ0bnMuZ2V0KHRvb2wuaWQpO1xuICAgICAgaWYgKCFidG4pIGNvbnRpbnVlO1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSB1bmxvY2tlZFRvb2xzLmluY2x1ZGVzKHRvb2wuaWQpO1xuICAgICAgYnRuLmRpc2FibGVkID0gIXVubG9ja2VkO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2xvY2tlZCcsICF1bmxvY2tlZCk7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlLXRvZ2dsZScsIHRvb2wuaWQgPT09ICdjb252ZWN0aW9uX21vZGVsZXInICYmIHBhcmFtcy5jb252ZWN0aW9uQWN0aXZlKTtcbiAgICAgIGNvbnN0IG1ldGEgPSBidG4ucXVlcnlTZWxlY3RvcignW2RhdGEtbWV0YV0nKTtcbiAgICAgIGlmIChtZXRhKSB7XG4gICAgICAgIGlmICghdW5sb2NrZWQpIHtcbiAgICAgICAgICBtZXRhLnRleHRDb250ZW50ID0gYCR7dG9vbC51bmxvY2tYcH0gWFBgO1xuICAgICAgICB9IGVsc2UgaWYgKHRvb2wuaWQgPT09ICdjb252ZWN0aW9uX21vZGVsZXInKSB7XG4gICAgICAgICAgbWV0YS50ZXh0Q29udGVudCA9IHBhcmFtcy5jb252ZWN0aW9uQWN0aXZlID8gJ0FDVElWRScgOiAnT0ZGJztcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBtZXRhLnRleHRDb250ZW50ID0gJ1VTRSc7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFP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LFFBQVEsRUFBRSxHQUFHLEtBQUssT0FBTztBQUFBLFFBQ3pCLGNBQWMsS0FBSztBQUFBLFFBQ25CLGVBQWUsS0FBSztBQUFBLFFBQ3BCLFFBQVE7QUFBQSxVQUNOLEdBQUcsS0FBSyxNQUFNLEtBQUssTUFBTTtBQUFBLFVBQ3pCLEdBQUcsS0FBSyxNQUFNLEtBQUssTUFBTTtBQUFBLFVBQ3pCLFNBQVMsS0FBSyxNQUFNLEtBQUssV0FBVyxPQUFPO0FBQUEsUUFDN0M7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEscUJBQTJCO0FBQ2pDLFVBQUksT0FBTyxNQUFNO0FBQ2YsZUFBTyxLQUFLLFFBQVEsS0FBSyxtQkFBbUI7QUFBQSxNQUM5QztBQUFBLElBQ0Y7QUFBQSxJQUVRLHFCQUEyQjtBQUNqQyxhQUFPLE9BQU87QUFBQSxRQUNaLE9BQU8sS0FBSyxtQkFBbUI7QUFBQSxRQUMvQixLQUFLLENBQUMsWUFBb0I7QUFDeEIsZ0JBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsZ0JBQU0sS0FBSyxVQUFVO0FBQ3JCLG1CQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixpQkFBSyxPQUFPLFFBQVEsRUFBRTtBQUFBLFVBQ3hCO0FBQ0EsZUFBSyxtQkFBbUI7QUFBQSxRQUMxQjtBQUFBLFFBQ0EsT0FBTyxNQUFNO0FBQ1gsZUFBSyxTQUFTO0FBQ2QsZUFBSyxPQUFPLFVBQVUsSUFBSTtBQUFBLFFBQzVCO0FBQUEsUUFDQSxRQUFRLE1BQU07QUFDWixlQUFLLFNBQVM7QUFDZCxlQUFLLE9BQU8sVUFBVSxLQUFLO0FBQUEsUUFDN0I7QUFBQSxRQUNBLGlCQUFpQixNQUFNLEtBQUssZ0JBQWdCO0FBQUEsUUFDNUMsVUFBVSxDQUFDLE9BQWU7QUFDeEIsZUFBSyxPQUFPLFNBQVMsRUFBRTtBQUN2QixlQUFLLE9BQU8sUUFBUSxJQUFJLEVBQUU7QUFDMUIsZUFBSyxtQkFBbUI7QUFBQSxRQUMxQjtBQUFBLFFBQ0EsZ0JBQWdCLENBQUMsT0FBZSxLQUFLLGVBQWUsRUFBRTtBQUFBLFFBQ3RELFNBQVMsQ0FBQyxPQUFlLEtBQUssUUFBUSxFQUFFO0FBQUEsUUFDeEMsZ0JBQWdCLE1BQU07QUFDcEIsY0FBSSxLQUFLLGdCQUFnQixFQUFHLE1BQUssYUFBYTtBQUM5QyxjQUFJLEtBQUssY0FBZSxNQUFLLGVBQWU7QUFBQSxRQUM5QztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE1BQU0sYUFBYSxJQUFJLHNCQUFzQjtBQUM3QyxPQUFLLFdBQVcsS0FBSzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
