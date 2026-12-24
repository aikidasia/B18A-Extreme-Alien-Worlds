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

  // ../tmp/pf-build-phaser-shim-6MBk9y/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-6MBk9y/phaser-global-shim.cjs"(exports, module) {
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

  // src/levels.ts
  var CONCEPTS = {
    light_curve: {
      id: "light_curve",
      eyebrow: "Concept 1 \xB7 Transit Photometry",
      title: "Reading a 56-Day Stellar Eclipse",
      body: "When a giant ringed planet passes in front of its star, the star looks dimmer from Earth. A <b>light curve</b> is a graph that tracks the star's brightness (0% to 100%) across 56 days. Deep dips mean thick ring dust is blocking starlight!",
      realWorld: "<b>Real-World Astronomy:</b> In 2007, the SuperWASP telescope survey watched star J1407 flicker wildly for 56 straight days\u2014revealing a ring system 200 times wider than Saturn's!"
    },
    optical_density: {
      id: "optical_density",
      eyebrow: "Concept 2 \xB7 Optical Density",
      title: "How Thick Are Alien Rings?",
      body: "<b>Optical density</b> measures how much starlight a ring band blocks. A wispy, dusty ring (low density) lets most starlight pass through. A packed, dense ring (high density) casts a deep shadow and creates a steep drop on the light curve.",
      realWorld: "<b>Detective Tip:</b> Watch the golden ring around the planet as you slide Optical Density\u2014denser rings glow brighter with dust and pull your golden model curve deeper!"
    },
    exomoon_gap: {
      id: "exomoon_gap",
      eyebrow: "Concept 3 \xB7 Exomoon Gaps",
      title: "Hidden Moons Carve Clear Lanes",
      body: "Why does the star suddenly brighten in the middle of a dark eclipse? A forming <b>exomoon</b> acts like a cosmic snowplow, sweeping ring dust out of its orbit to carve a clean gap. Starlight shines straight through that gap!",
      realWorld: "<b>Real-World Discovery:</b> Astronomers spotted a crisp brightening inside J1407b's eclipse\u2014strong evidence of a Mars-to-Earth-sized exomoon clearing a 4-million-km wide lane!"
    },
    multi_band: {
      id: "multi_band",
      eyebrow: "Concept 4 \xB7 Concentric Ring Bands",
      title: "Decoding Layered Proto-Rings",
      body: "Colossal ring systems have multiple concentric zones: outer rings cross the star first (near Days 4\u201318 and Days 38\u201352), while inner rings cross near the middle of the eclipse (Days 20\u201336). Match each zone one band at a time!",
      realWorld: "<b>Observatory Workflow:</b> Scientists break complex light curves into inner, middle, and outer radial rings\u2014just like decoding tree rings in space."
    },
    dust_storms: {
      id: "dust_storms",
      eyebrow: "Concept 5 \xB7 Signal Noise & Dust Storms",
      title: "Micrometeorite Dust Storms",
      body: "Swirling <b>micrometeorite dust storms</b> periodically sweep across the star system, adding jittery static noise to your telescope's light curve. Press <b>Filter Storm</b> to engage your observatory's noise stabilizer and restore a clean signal!",
      realWorld: "<b>Real-World Workflow:</b> Real telescopes use digital noise filters and multi-night calibration to separate true planetary transits from atmospheric or cosmic static."
    },
    j1407b_finale: {
      id: "j1407b_finale",
      eyebrow: "Final Mission \xB7 120-Million-km Disk",
      title: "The Full J1407b Super-Saturn System",
      body: "You are ready to reconstruct the complete 56-day flickering eclipse of <b>J1407b</b>: three gigantic concentric golden ring bands spanning 120 million kilometers, carved by two orbiting exomoons while battling micrometeorite dust storms.",
      realWorld: "<b>Mind-Blowing Scale:</b> If J1407b replaced Saturn in our Solar System, its rings would stretch wider than the distance from the Sun to Venus and appear larger than the full Moon in Earth's sky!"
    }
  };
  var GLOSSARY_ITEMS = [
    {
      term: "Light Curve",
      definition: "A graph showing how a star's brightness changes over time as rings or planets cross in front of it."
    },
    {
      term: "Transit Photometry",
      definition: "Measuring tiny dips in starlight to discover planets, ring bands, and moons too far away to photograph directly."
    },
    {
      term: "Optical Density",
      definition: "How much light a ring band blocks. 0% is completely transparent; 100% blocks nearly all starlight."
    },
    {
      term: "Exomoon Gap",
      definition: "A cleared circular lane inside a ring system carved by the gravity of a forming moon, creating a bright spike during an eclipse."
    },
    {
      term: "Circumplanetary Disk",
      definition: "A giant flat pancake of gas, ice, and dust orbiting a young planet where rings and moons are born."
    },
    {
      term: "Signal Noise (Dust Storm)",
      definition: "Random jitter in telescope brightness readings caused by swirling cosmic dust or sensor interference."
    }
  ];
  var UPGRADES = [
    {
      id: "band_tracer",
      name: "Band Highlight Tracer",
      cost: 40,
      description: "Highlights the exact days on the light curve affected by whichever ring slider you adjust."
    },
    {
      id: "auto_plotter",
      name: "Auto-Plotter Assist",
      cost: 70,
      description: "Unlocks the Auto-Plotter button to scan and nudge your most off-target ring slider closer to the telescope data."
    },
    {
      id: "dust_filter",
      name: "Adaptive Dust Filter",
      cost: 90,
      description: "Cuts micrometeorite dust storm noise by 60% and recharges the Filter Storm stabilizer twice as fast."
    },
    {
      id: "precision_lock",
      name: "Precision Error Readout",
      cost: 110,
      description: "Displays live match indicators (LOCK / ADJUST) on every ring and exomoon slider for Ace-level accuracy."
    }
  ];
  var LEVELS = [
    {
      id: 1,
      shortName: "L1: First Ring",
      title: "Mission 1: Single Ring & Exomoon Gap",
      subtitle: "Tutorial \u2014 Decode your first golden ring band and hidden exomoon lane.",
      passThreshold: 82,
      impactParam: 0.08,
      hasDustStorms: false,
      stormIntervalSec: 999,
      stormDurationSec: 0,
      bands: [
        {
          id: "main_ring",
          name: "Primary Golden Ring",
          innerRadius: 0.22,
          outerRadius: 0.88,
          targetDensity: 0.72,
          initialDensity: 0.25,
          colorHex: 16172115,
          rippleFreq: 26,
          rippleAmp: 0.09
        }
      ],
      gaps: [
        {
          id: "gap_alpha",
          name: "Exomoon Gap Alpha",
          centerRadius: 0.56,
          maxHalfWidth: 0.12,
          targetWidth: 0.68,
          initialWidth: 0.15,
          orbitSpeed: 0.75
        }
      ],
      introConceptIds: [],
      scienceTakeaway: "Great detective work! Notice how a single circular ring creates symmetric dips on both sides of Day 28, and the orbiting exomoon carves two matching bright spikes.",
      creditReward: 55
    },
    {
      id: 2,
      shortName: "L2: Twin Disk",
      title: "Mission 2: Twin-Band Proto-Disk",
      subtitle: "Decode an inner dense ring and a wide outer halo with one exomoon gap.",
      passThreshold: 85,
      impactParam: 0.06,
      hasDustStorms: false,
      stormIntervalSec: 999,
      stormDurationSec: 0,
      bands: [
        {
          id: "inner_band",
          name: "Inner Dense Belt",
          innerRadius: 0.18,
          outerRadius: 0.54,
          targetDensity: 0.84,
          initialDensity: 0.35,
          colorHex: 16757575,
          rippleFreq: 32,
          rippleAmp: 0.08
        },
        {
          id: "outer_band",
          name: "Outer Dusty Halo",
          innerRadius: 0.56,
          outerRadius: 0.94,
          targetDensity: 0.44,
          initialDensity: 0.75,
          colorHex: 16175973,
          rippleFreq: 22,
          rippleAmp: 0.11
        }
      ],
      gaps: [
        {
          id: "gap_beta",
          name: "Outer Exomoon Lane",
          centerRadius: 0.74,
          maxHalfWidth: 0.11,
          targetWidth: 0.74,
          initialWidth: 0.2,
          orbitSpeed: 0.55
        }
      ],
      introConceptIds: ["multi_band"],
      scienceTakeaway: "You decoded a two-tier disk! Outer rings cause the early and late dimming near Days 2\u201316 and 40\u201354, while inner rings govern the deep eclipse core near Day 28.",
      creditReward: 75
    },
    {
      id: 3,
      shortName: "L3: Storm Zone",
      title: "Mission 3: Exomoon Resonance & Dust Storms",
      subtitle: "Filter sudden micrometeorite dust storms while decoding twin exomoon gaps.",
      passThreshold: 86,
      impactParam: 0.05,
      hasDustStorms: true,
      stormIntervalSec: 13,
      stormDurationSec: 7.5,
      bands: [
        {
          id: "inner_core",
          name: "Inner Core Ring",
          innerRadius: 0.17,
          outerRadius: 0.52,
          targetDensity: 0.78,
          initialDensity: 0.3,
          colorHex: 16754491,
          rippleFreq: 34,
          rippleAmp: 0.1
        },
        {
          id: "outer_veil",
          name: "Outer Golden Veil",
          innerRadius: 0.54,
          outerRadius: 0.95,
          targetDensity: 0.58,
          initialDensity: 0.2,
          colorHex: 16172115,
          rippleFreq: 28,
          rippleAmp: 0.12
        }
      ],
      gaps: [
        {
          id: "gap_inner",
          name: "Inner Moon Gap",
          centerRadius: 0.36,
          maxHalfWidth: 0.095,
          targetWidth: 0.62,
          initialWidth: 0.1,
          orbitSpeed: 1.05
        },
        {
          id: "gap_outer",
          name: "Outer Moon Gap",
          centerRadius: 0.76,
          maxHalfWidth: 0.11,
          targetWidth: 0.82,
          initialWidth: 0.25,
          orbitSpeed: 0.52
        }
      ],
      introConceptIds: ["dust_storms"],
      scienceTakeaway: "Excellent signal filtering! Real exoplanet astronomers deal with stellar flares and cosmic dust noise every night\u2014stabilizing the data reveals the hidden moons.",
      creditReward: 95
    },
    {
      id: 4,
      shortName: "L4: J1407b Full",
      title: "Mission 4: Full 56-Day J1407b Super-Saturn",
      subtitle: "Reconstruct the iconic 120-million-km 3-band proto-ring system & twin exomoons.",
      passThreshold: 88,
      impactParam: 0.04,
      hasDustStorms: true,
      stormIntervalSec: 11,
      stormDurationSec: 8,
      bands: [
        {
          id: "j1407_inner",
          name: "Inner Core Disk (0\u201340M km)",
          innerRadius: 0.16,
          outerRadius: 0.42,
          targetDensity: 0.9,
          initialDensity: 0.35,
          colorHex: 16751158,
          rippleFreq: 38,
          rippleAmp: 0.09
        },
        {
          id: "j1407_mid",
          name: "Mid Golden Belt (40\u201380M km)",
          innerRadius: 0.43,
          outerRadius: 0.72,
          targetDensity: 0.66,
          initialDensity: 0.22,
          colorHex: 16172115,
          rippleFreq: 30,
          rippleAmp: 0.13
        },
        {
          id: "j1407_outer",
          name: "Outer 120M-km Halo",
          innerRadius: 0.73,
          outerRadius: 0.98,
          targetDensity: 0.38,
          initialDensity: 0.7,
          colorHex: 16769162,
          rippleFreq: 24,
          rippleAmp: 0.11
        }
      ],
      gaps: [
        {
          id: "j1407_gap_1",
          name: "J1407b Major Exomoon Gap",
          centerRadius: 0.58,
          maxHalfWidth: 0.105,
          targetWidth: 0.78,
          initialWidth: 0.15,
          orbitSpeed: 0.72
        },
        {
          id: "j1407_gap_2",
          name: "Outer Shepherd Moon Lane",
          centerRadius: 0.85,
          maxHalfWidth: 0.085,
          targetWidth: 0.56,
          initialWidth: 0.1,
          orbitSpeed: 0.44
        }
      ],
      introConceptIds: ["j1407b_finale"],
      scienceTakeaway: "Mission accomplished! You reconstructed the colossal J1407b super-ring system\u2014over 30 concentric rings and 120 million km across\u2014using the exact transit photometry principles astronomers use today.",
      creditReward: 140
    }
  ];

  // src/simulation.ts
  var TOTAL_DAYS = 56;
  var CURVE_SAMPLES = 113;
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / Math.max(1e-5, edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function evaluateOpticalDepthAtRadius(level, densities, gapWidths, r) {
    if (r < 0.13) {
      return 0.94;
    }
    let depth = 0;
    for (let i = 0; i < level.bands.length; i++) {
      const band = level.bands[i];
      const density = clamp(densities[i] ?? band.initialDensity, 0, 1);
      const innerFade = smoothstep(band.innerRadius - 0.025, band.innerRadius + 0.02, r);
      const outerFade = 1 - smoothstep(band.outerRadius - 0.02, band.outerRadius + 0.025, r);
      const mask = innerFade * outerFade;
      if (mask > 1e-3) {
        const ripple = 1 + band.rippleAmp * Math.sin(r * band.rippleFreq * Math.PI * 2 + i * 1.7) + band.rippleAmp * 0.55 * Math.cos(r * band.rippleFreq * 1.9 * Math.PI * 2 + 0.9);
        const localDepth = clamp(density * ripple, 0, 0.96);
        depth = Math.max(depth, localDepth * mask);
      }
    }
    for (let g = 0; g < level.gaps.length; g++) {
      const gap = level.gaps[g];
      const widthNorm = clamp(gapWidths[g] ?? gap.initialWidth, 0, 1);
      const halfWidth = widthNorm * gap.maxHalfWidth;
      if (halfWidth > 4e-3) {
        const dist = Math.abs(r - gap.centerRadius);
        if (dist < halfWidth + 0.022) {
          const carve = 1 - smoothstep(Math.max(1e-3, halfWidth - 0.016), halfWidth + 0.02, dist);
          depth *= 1 - 0.93 * carve;
        }
      }
    }
    return clamp(depth, 0, 0.96);
  }
  function dayToDiskRadius(day, impactParam) {
    const x = (day - TOTAL_DAYS / 2) / (TOTAL_DAYS / 2) * 1.06;
    return Math.hypot(x, impactParam);
  }
  function computeLightCurve(level, densities, gapWidths) {
    const curve = new Array(CURVE_SAMPLES);
    for (let i = 0; i < CURVE_SAMPLES; i++) {
      const day = i / (CURVE_SAMPLES - 1) * TOTAL_DAYS;
      const r = dayToDiskRadius(day, level.impactParam);
      const tau = evaluateOpticalDepthAtRadius(level, densities, gapWidths, r);
      curve[i] = clamp((1 - tau) * 100, 4, 100);
    }
    return curve;
  }
  function applyStormNoise(cleanCurve, storm, hasAdaptiveFilter) {
    if (!storm.active || storm.intensity <= 0.01) {
      return cleanCurve.slice();
    }
    const amp = (hasAdaptiveFilter ? 7.5 : 19.5) * storm.intensity;
    const out = new Array(cleanCurve.length);
    for (let i = 0; i < cleanCurve.length; i++) {
      const phase = i * 1.37 + storm.seed * 13.7;
      const jitter = Math.sin(phase) * 0.55 + Math.cos(phase * 2.31 + storm.seed * 7.1) * 0.3 + Math.sin(phase * 4.73 - storm.seed * 3.3) * 0.15;
      out[i] = clamp(cleanCurve[i] + jitter * amp, 3, 100);
    }
    return out;
  }
  function getBadgeTier(accuracy) {
    if (accuracy >= 97.5) return "ace";
    if (accuracy >= 93.5) return "gold";
    if (accuracy >= 87.5) return "silver";
    if (accuracy >= 78) return "bronze";
    return "none";
  }
  function getBadgeLabel(tier) {
    switch (tier) {
      case "ace":
        return "Astronomer Ace";
      case "gold":
        return "Gold Badge";
      case "silver":
        return "Silver Badge";
      case "bronze":
        return "Bronze Badge";
      default:
        return "Calibrating";
    }
  }
  function evaluateSimulation(level, model, storm, hasAdaptiveFilter) {
    const targetDensities = level.bands.map((b) => b.targetDensity);
    const targetGaps = level.gaps.map((g) => g.targetWidth);
    const targetCurve = computeLightCurve(level, targetDensities, targetGaps);
    const observedCurve = applyStormNoise(targetCurve, storm, hasAdaptiveFilter);
    const modelCurve = computeLightCurve(level, model.densities, model.gapWidths);
    let sumAbsErr = 0;
    for (let i = 0; i < CURVE_SAMPLES; i++) {
      sumAbsErr += Math.abs(targetCurve[i] - modelCurve[i]);
    }
    const meanErr = sumAbsErr / CURVE_SAMPLES;
    const curveAccuracy = clamp(100 - meanErr * 2.65, 0, 100);
    const bandErrors = level.bands.map(
      (b, i) => Math.abs((model.densities[i] ?? b.initialDensity) - b.targetDensity)
    );
    const gapErrors = level.gaps.map(
      (g, i) => Math.abs((model.gapWidths[i] ?? g.initialWidth) - g.targetWidth)
    );
    const allParamErrors = [...bandErrors, ...gapErrors];
    const avgParamErr = allParamErrors.length > 0 ? allParamErrors.reduce((a, b) => a + b, 0) / allParamErrors.length : 0;
    const paramAccuracy = clamp(100 - avgParamErr * 120, 0, 100);
    const accuracy = Math.round((curveAccuracy * 0.75 + paramAccuracy * 0.25) * 10) / 10;
    return {
      targetCurve,
      observedCurve,
      modelCurve,
      accuracy,
      bandErrors,
      gapErrors,
      badgeTier: getBadgeTier(accuracy)
    };
  }
  function getAffectedDayIndices(impactParam, rInner, rOuter) {
    const flags = new Array(CURVE_SAMPLES);
    for (let i = 0; i < CURVE_SAMPLES; i++) {
      const day = i / (CURVE_SAMPLES - 1) * TOTAL_DAYS;
      const r = dayToDiskRadius(day, impactParam);
      flags[i] = r >= rInner && r <= rOuter;
    }
    return flags;
  }

  // src/lightCurveChart.ts
  var LightCurveChart = class {
    canvas;
    ctx;
    dpr = 1;
    cssWidth = 400;
    cssHeight = 160;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D context for light curve chart");
      }
      this.ctx = ctx;
      this.resize();
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const w = Math.max(220, Math.floor(rect.width));
      const h = Math.max(96, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (w === this.cssWidth && h === this.cssHeight && dpr === this.dpr) {
        return;
      }
      this.cssWidth = w;
      this.cssHeight = h;
      this.dpr = dpr;
      this.canvas.width = Math.floor(w * dpr);
      this.canvas.height = Math.floor(h * dpr);
    }
    render(level, metrics, transitDay, storm, highlight, showBandTracer) {
      this.resize();
      const ctx = this.ctx;
      const w = this.cssWidth;
      const h = this.cssHeight;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      ctx.fillStyle = "#050916";
      ctx.fillRect(0, 0, w, h);
      const padL = 42;
      const padR = 14;
      const padT = 12;
      const padB = 24;
      const plotW = Math.max(80, w - padL - padR);
      const plotH = Math.max(40, h - padT - padB);
      const xForIndex = (idx) => padL + idx / (CURVE_SAMPLES - 1) * plotW;
      const xForDay = (day) => padL + day / TOTAL_DAYS * plotW;
      const yForBrightness = (pct) => padT + (1 - pct / 100) * plotH;
      if (showBandTracer && highlight) {
        let rMin = 0;
        let rMax = 0;
        let fill = "rgba(246, 196, 83, 0.14)";
        if (highlight.type === "band" && level.bands[highlight.index]) {
          const b = level.bands[highlight.index];
          rMin = b.innerRadius;
          rMax = b.outerRadius;
        } else if (highlight.type === "gap" && level.gaps[highlight.index]) {
          const g = level.gaps[highlight.index];
          rMin = Math.max(0.12, g.centerRadius - g.maxHalfWidth);
          rMax = Math.min(1, g.centerRadius + g.maxHalfWidth);
          fill = "rgba(92, 225, 255, 0.16)";
        }
        const flags = getAffectedDayIndices(level.impactParam, rMin, rMax);
        ctx.fillStyle = fill;
        const stepW = plotW / (CURVE_SAMPLES - 1) + 0.8;
        for (let i = 0; i < CURVE_SAMPLES; i++) {
          if (flags[i]) {
            ctx.fillRect(xForIndex(i) - stepW * 0.5, padT, stepW, plotH);
          }
        }
      }
      ctx.font = '10px "Space Mono", monospace';
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      const yTicks = [100, 75, 50, 25, 0];
      for (const val of yTicks) {
        const y = yForBrightness(val);
        ctx.strokeStyle = val === 100 ? "rgba(92, 225, 255, 0.25)" : "rgba(130, 160, 210, 0.14)";
        ctx.lineWidth = val === 100 ? 1.2 : 1;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(padL + plotW, y);
        ctx.stroke();
        ctx.fillStyle = val === 100 ? "#8be8ff" : "#7f93ba";
        ctx.fillText(`${val}%`, padL - 6, y);
      }
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      const dayTicks = [0, 14, 28, 42, 56];
      for (const d of dayTicks) {
        const x = xForDay(d);
        ctx.strokeStyle = d === 28 ? "rgba(246, 196, 83, 0.26)" : "rgba(130, 160, 210, 0.12)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, padT);
        ctx.lineTo(x, padT + plotH);
        ctx.stroke();
        ctx.fillStyle = d === 28 ? "#f6c453" : "#7f93ba";
        ctx.fillText(`D${d}`, x, padT + plotH + 5);
      }
      ctx.beginPath();
      for (let i = 0; i < CURVE_SAMPLES; i++) {
        const x = xForIndex(i);
        const y = yForBrightness(metrics.observedCurve[i]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let i = CURVE_SAMPLES - 1; i >= 0; i--) {
        const x = xForIndex(i);
        const y = yForBrightness(metrics.modelCurve[i]);
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = metrics.accuracy >= level.passThreshold ? "rgba(92, 242, 162, 0.12)" : "rgba(255, 130, 70, 0.14)";
      ctx.fill();
      ctx.save();
      ctx.strokeStyle = storm.active ? "rgba(255, 160, 96, 0.92)" : "#5ce1ff";
      ctx.lineWidth = 2.1;
      ctx.lineJoin = "round";
      ctx.beginPath();
      for (let i = 0; i < CURVE_SAMPLES; i++) {
        const x = xForIndex(i);
        const y = yForBrightness(metrics.observedCurve[i]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = "#f6c453";
      ctx.lineWidth = 2.4;
      ctx.lineJoin = "round";
      ctx.beginPath();
      for (let i = 0; i < CURVE_SAMPLES; i++) {
        const x = xForIndex(i);
        const y = yForBrightness(metrics.modelCurve[i]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
      const scanX = xForDay(transitDay);
      const sampleIdx = Math.min(
        CURVE_SAMPLES - 1,
        Math.max(0, Math.round(transitDay / TOTAL_DAYS * (CURVE_SAMPLES - 1)))
      );
      const scanY = yForBrightness(metrics.modelCurve[sampleIdx]);
      ctx.strokeStyle = "rgba(255, 226, 138, 0.55)";
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(scanX, padT);
      ctx.lineTo(scanX, padT + plotH);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#ffe28a";
      ctx.beginPath();
      ctx.arc(scanX, scanY, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#090e1c";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      if (storm.active && storm.intensity > 0.05) {
        ctx.fillStyle = `rgba(255, 138, 60, ${0.09 * storm.intensity})`;
        ctx.fillRect(padL, padT, plotW, plotH);
        ctx.fillStyle = `rgba(255, 210, 150, ${0.42 * storm.intensity})`;
        for (let s = 0; s < 26; s++) {
          const sx = padL + (s * 43 + storm.seed * 190) % plotW;
          const sy = padT + (s * 29 + storm.seed * 110) % plotH;
          ctx.fillRect(sx, sy, 2.2, 2.2);
        }
      }
      ctx.strokeStyle = "rgba(92, 225, 255, 0.28)";
      ctx.lineWidth = 1;
      ctx.strokeRect(padL, padT, plotW, plotH);
      ctx.restore();
    }
  };

  // src/orbitalScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var OrbitalScene = class extends import_phaser.default.Scene {
    bg;
    starSprite;
    starGlow;
    orbitGuideGfx;
    ringGfx;
    planetSprite;
    exomoonSprites = [];
    dustGfx;
    // Rotating trophy zoom badge floating above the star system
    trophyContainer;
    trophyHalo;
    trophySprite;
    trophyAccText;
    trophyRankText;
    // Ambient twinkling stars + dust storm particles
    ambientStars = [];
    dustParticles = [];
    state = null;
    elapsed = 0;
    lastBadgeTier = "none";
    badgeZoomPulse = 0;
    onResizeBound;
    // Cached layout geometry
    centerX = 640;
    centerY = 260;
    diskMaxPx = 155;
    starX = 640;
    starY = 260;
    constructor() {
      super({ key: "OrbitalScene" });
    }
    preload() {
      this.load.image("deep_space", "assets/backgrounds/deep_space.png");
      this.load.image("young_star", "assets/sprites/young_star.png");
      this.load.image("super_saturn_core", "assets/sprites/super_saturn_core.png");
      this.load.image("exomoon", "assets/sprites/exomoon.png");
      this.load.image("trophy_badge", "assets/sprites/trophy_badge.png");
    }
    create() {
      this.exomoonSprites = [];
      this.elapsed = 0;
      this.bg = this.add.image(0, 0, "deep_space").setOrigin(0.5);
      this.ambientStars = [];
      for (let i = 0; i < 65; i++) {
        this.ambientStars.push({
          x: import_phaser.default.Math.FloatBetween(0, 1),
          y: import_phaser.default.Math.FloatBetween(0, 1),
          r: import_phaser.default.Math.FloatBetween(0.7, 2),
          phase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2)
        });
      }
      this.orbitGuideGfx = this.add.graphics();
      this.starGlow = this.add.graphics();
      this.starSprite = this.add.image(0, 0, "young_star").setOrigin(0.5);
      this.ringGfx = this.add.graphics();
      this.planetSprite = this.add.image(0, 0, "super_saturn_core").setOrigin(0.5);
      for (let i = 0; i < 3; i++) {
        const m = this.add.image(0, 0, "exomoon").setOrigin(0.5).setVisible(false);
        this.exomoonSprites.push(m);
      }
      this.dustGfx = this.add.graphics();
      this.dustParticles = [];
      for (let i = 0; i < 90; i++) {
        this.dustParticles.push({
          x: Math.random(),
          y: Math.random(),
          vx: import_phaser.default.Math.FloatBetween(0.18, 0.48),
          vy: import_phaser.default.Math.FloatBetween(-0.06, 0.08),
          size: import_phaser.default.Math.FloatBetween(1.4, 3.6),
          alpha: import_phaser.default.Math.FloatBetween(0.35, 0.9)
        });
      }
      this.trophyHalo = this.add.graphics();
      this.trophySprite = this.add.image(0, 0, "trophy_badge").setOrigin(0.5);
      this.trophyAccText = this.add.text(0, 34, "0.0%", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "13px",
        color: "#ffe28a",
        stroke: "#050916",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.trophyRankText = this.add.text(0, 49, "CALIBRATING", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "10px",
        color: "#5ce1ff",
        stroke: "#050916",
        strokeThickness: 3
      }).setOrigin(0.5);
      this.trophyContainer = this.add.container(0, 0, [
        this.trophyHalo,
        this.trophySprite,
        this.trophyAccText,
        this.trophyRankText
      ]);
      this.trophyContainer.setDepth(20);
      this.layout();
      this.onResizeBound = () => this.layout();
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
      });
      this.game.events.emit("orbital-ready");
    }
    setRenderState(next) {
      if (next.badgeTier !== this.lastBadgeTier && next.badgeTier !== "none") {
        this.badgeZoomPulse = 1;
      }
      this.lastBadgeTier = next.badgeTier;
      this.state = next;
    }
    getPlanetScreenPos() {
      return {
        x: Math.round(this.planetSprite ? this.planetSprite.x : this.centerX),
        y: Math.round(this.planetSprite ? this.planetSprite.y : this.centerY)
      };
    }
    layout() {
      const w = this.scale.width;
      const h = this.scale.height;
      const scaleX = w / this.bg.width;
      const scaleY = h / this.bg.height;
      const cover = Math.max(scaleX, scaleY);
      this.bg.setPosition(w * 0.5, h * 0.5).setScale(cover);
      const isPortrait = h > w;
      const isShortLandscape = h < 460;
      const stageTop = isShortLandscape ? 54 : 74;
      const consoleReserve = this.state?.isTitle ? Math.min(220, h * 0.34) : isPortrait ? Math.min(350, h * 0.45) : isShortLandscape ? Math.min(185, h * 0.48) : Math.min(250, h * 0.37);
      const usableH = Math.max(120, h - stageTop - consoleReserve);
      this.centerX = w * 0.5;
      this.centerY = stageTop + usableH * 0.54;
      this.starX = this.centerX;
      this.starY = this.centerY;
      this.diskMaxPx = Math.max(64, Math.min(usableH * 0.44, w * 0.24, 175));
      const starDisplaySize = Math.max(42, this.diskMaxPx * 0.42);
      this.starSprite.setPosition(this.starX, this.starY).setScale(starDisplaySize / 256);
      const planetDisplaySize = Math.max(24, this.diskMaxPx * 0.27);
      this.planetSprite.setScale(planetDisplaySize / 256);
      const moonDisplaySize = Math.max(12, this.diskMaxPx * 0.11);
      for (const m of this.exomoonSprites) {
        m.setScale(moonDisplaySize / 256);
      }
      const trophyScale = isShortLandscape ? 0.19 : 0.24;
      this.trophySprite.setScale(trophyScale);
      const trophyX = Math.min(w - 72, this.centerX + this.diskMaxPx * 1.48);
      const trophyY = Math.max(stageTop + 34, this.centerY - this.diskMaxPx * 0.62);
      this.trophyContainer.setPosition(
        isPortrait ? w - 64 : trophyX,
        isPortrait ? stageTop + 42 : trophyY
      );
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.elapsed += dt;
      if (this.badgeZoomPulse > 0) {
        this.badgeZoomPulse = Math.max(0, this.badgeZoomPulse - dt * 1.6);
      }
      if (!this.state) return;
      this.layout();
      const { level, model, transitDay, accuracy, badgeTier, storm, isTitle } = this.state;
      const normX = (transitDay - TOTAL_DAYS / 2) / (TOTAL_DAYS / 2) * 1.06;
      const planetX = this.starX + normX * this.diskMaxPx;
      const planetY = this.starY - level.impactParam * this.diskMaxPx;
      const rNow = dayToDiskRadius(transitDay, level.impactParam);
      const currentTau = evaluateOpticalDepthAtRadius(
        level,
        model.densities,
        model.gapWidths,
        rNow
      );
      const starBrightness = 1 - currentTau;
      this.orbitGuideGfx.clear();
      const w = this.scale.width;
      const h = this.scale.height;
      for (const s of this.ambientStars) {
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(this.elapsed * 1.4 + s.phase));
        this.orbitGuideGfx.fillStyle(14674687, tw * 0.55);
        this.orbitGuideGfx.fillCircle(s.x * w, s.y * h, s.r);
      }
      this.orbitGuideGfx.lineStyle(1.2, 6087167, 0.22);
      this.orbitGuideGfx.beginPath();
      this.orbitGuideGfx.moveTo(this.starX - this.diskMaxPx * 1.35, planetY);
      this.orbitGuideGfx.lineTo(this.starX + this.diskMaxPx * 1.35, planetY);
      this.orbitGuideGfx.strokePath();
      this.starGlow.clear();
      const maxGlowR = this.diskMaxPx * (0.48 + 0.16 * starBrightness);
      const glowLayers = 10;
      for (let i = glowLayers; i >= 1; i--) {
        const t = i / glowLayers;
        const r = maxGlowR * t;
        const alpha = (1 - t) * (1 - t) * (0.09 + 0.16 * starBrightness);
        const col = t > 0.55 ? 16756290 : 16770723;
        this.starGlow.fillStyle(col, alpha);
        this.starGlow.fillCircle(this.starX, this.starY, r);
      }
      this.starSprite.setAlpha(0.45 + 0.55 * starBrightness);
      this.starSprite.rotation += dt * 0.08;
      this.ringGfx.clear();
      const ringsCount = 46;
      const rStart = 0.15;
      const rEnd = 0.99;
      const dr = (rEnd - rStart) / ringsCount;
      for (let i = 0; i < ringsCount; i++) {
        const rMid = rStart + (i + 0.5) * dr;
        const tau = evaluateOpticalDepthAtRadius(
          level,
          model.densities,
          model.gapWidths,
          rMid
        );
        if (tau <= 0.025) continue;
        let color = 16172115;
        let isHighlighted = false;
        for (let b = 0; b < level.bands.length; b++) {
          const band = level.bands[b];
          if (rMid >= band.innerRadius && rMid <= band.outerRadius) {
            color = band.colorHex;
            if (this.state.highlightedBand === b) {
              isHighlighted = true;
            }
            break;
          }
        }
        const pxRadius = rMid * this.diskMaxPx;
        const strokeW = Math.max(1.8, dr * this.diskMaxPx * 1.18);
        const alpha = import_phaser.default.Math.Clamp(tau * 0.88, 0.06, 0.92);
        this.ringGfx.lineStyle(
          strokeW,
          isHighlighted ? 16773286 : color,
          isHighlighted ? Math.min(1, alpha + 0.22) : alpha
        );
        this.ringGfx.strokeCircle(planetX, planetY, pxRadius);
      }
      if (this.state.highlightedGap !== null) {
        const g = level.gaps[this.state.highlightedGap];
        if (g) {
          const gRadius = g.centerRadius * this.diskMaxPx;
          this.ringGfx.lineStyle(1.6, 6087167, 0.65);
          this.ringGfx.strokeCircle(planetX, planetY, gRadius);
        }
      }
      this.planetSprite.setPosition(planetX, planetY);
      this.planetSprite.rotation -= dt * 0.12;
      for (let i = 0; i < this.exomoonSprites.length; i++) {
        const sprite = this.exomoonSprites[i];
        const gap = level.gaps[i];
        if (!gap) {
          sprite.setVisible(false);
          continue;
        }
        sprite.setVisible(true);
        const angle = this.elapsed * gap.orbitSpeed + i * 2.1;
        const orbitR = gap.centerRadius * this.diskMaxPx;
        sprite.setPosition(
          planetX + Math.cos(angle) * orbitR,
          planetY + Math.sin(angle) * orbitR
        );
        const widthFactor = 0.72 + 0.45 * (model.gapWidths[i] ?? gap.initialWidth);
        const baseScale = Math.max(12, this.diskMaxPx * 0.11) / 256;
        sprite.setScale(baseScale * widthFactor);
      }
      this.trophyContainer.setVisible(!isTitle);
      if (!isTitle) {
        this.trophySprite.rotation = Math.sin(this.elapsed * 0.9) * 0.25 + this.elapsed * 0.32;
        const pulseScale = 1 + Math.sin(this.elapsed * 2.2) * 0.03 + this.badgeZoomPulse * 0.26;
        this.trophyContainer.setScale(pulseScale);
        this.trophyHalo.clear();
        const haloColor = badgeTier === "ace" ? 6091426 : badgeTier === "gold" ? 16769674 : badgeTier === "silver" ? 10217471 : 16172115;
        this.trophyHalo.lineStyle(2, haloColor, 0.5 + 0.25 * Math.sin(this.elapsed * 3));
        this.trophyHalo.strokeCircle(0, 0, 32);
        this.trophyHalo.fillStyle(haloColor, 0.12);
        this.trophyHalo.fillCircle(0, 0, 30);
        this.trophyAccText.setText(`${accuracy.toFixed(1)}%`);
        this.trophyRankText.setText(getBadgeLabel(badgeTier).toUpperCase());
      }
      this.dustGfx.clear();
      if (storm.active && storm.intensity > 0.02) {
        for (const p of this.dustParticles) {
          p.x = (p.x + p.vx * dt * (0.6 + storm.intensity)) % 1;
          p.y = (p.y + p.vy * dt + 1) % 1;
          this.dustGfx.fillStyle(16755036, p.alpha * storm.intensity * 0.8);
          this.dustGfx.fillCircle(p.x * w, p.y * h, p.size);
          this.dustGfx.lineStyle(1, 16766366, p.alpha * storm.intensity * 0.45);
          this.dustGfx.lineBetween(
            p.x * w,
            p.y * h,
            p.x * w - p.vx * 36,
            p.y * h - p.vy * 36
          );
        }
      }
    }
  };

  // src/ui.ts
  var TUTORIAL_STEPS = [
    "Watch the glowing star and golden ring planet above. Slide Primary Golden Ring Optical Density until the gold curve matches the deep cyan eclipse dips!",
    "Notice the two bright cyan spikes inside the eclipse! Slide Exomoon Gap Alpha wider to carve a clear lane and match those spikes.",
    "Great! Watch the rotating Trophy Zoom Badge and Match Accuracy at top-left climb as your ring model locks in.",
    "When your Match Accuracy reaches 82% or higher, press LOCK IN MODEL to earn your Astronomy Badge and Data Credits!"
  ];
  var ObservatoryUI = class {
    actions;
    titleOverlay;
    uiRoot;
    hudLevelName;
    hudAccuracy;
    hudCredits;
    hudDayReadout;
    hudTargetBadge;
    controlsList;
    btnAutoPlotter;
    btnSubmit;
    btnAudio;
    stormBanner;
    btnStabilizeStorm;
    tutorialStrip;
    tutorialStepTag;
    tutorialText;
    // Modals
    conceptModal;
    conceptEyebrow;
    conceptTitle;
    conceptBody;
    conceptRealWorld;
    resultModal;
    resultTitle;
    resultPct;
    resultTier;
    resultSummary;
    resultCredits;
    resultScience;
    btnResultNext;
    drawerModal;
    drawerEyebrow;
    drawerTitle;
    drawerContent;
    conceptQueue = [];
    sliderInputs = /* @__PURE__ */ new Map();
    sliderValues = /* @__PURE__ */ new Map();
    sliderErrBadges = /* @__PURE__ */ new Map();
    constructor(actions) {
      this.actions = actions;
      this.titleOverlay = this.byId("title-overlay");
      this.uiRoot = this.byId("ui-root");
      this.hudLevelName = this.byId("hud-level-name");
      this.hudAccuracy = this.byId("hud-accuracy");
      this.hudCredits = this.byId("hud-credits");
      this.hudDayReadout = this.byId("hud-day-readout");
      this.hudTargetBadge = this.byId("hud-target-badge");
      this.controlsList = this.byId("controls-list");
      this.btnAutoPlotter = this.byId("btn-auto-plotter");
      this.btnSubmit = this.byId("btn-submit-model");
      this.btnAudio = this.byId("btn-audio");
      this.stormBanner = this.byId("storm-banner");
      this.btnStabilizeStorm = this.byId("btn-stabilize-storm");
      this.tutorialStrip = this.byId("tutorial-strip");
      this.tutorialStepTag = this.byId("tutorial-step-tag");
      this.tutorialText = this.byId("tutorial-text");
      this.conceptModal = this.byId("concept-modal");
      this.conceptEyebrow = this.byId("concept-eyebrow");
      this.conceptTitle = this.byId("concept-title");
      this.conceptBody = this.byId("concept-body");
      this.conceptRealWorld = this.byId("concept-realworld");
      this.resultModal = this.byId("result-modal");
      this.resultTitle = this.byId("result-title");
      this.resultPct = this.byId("result-pct");
      this.resultTier = this.byId("result-tier");
      this.resultSummary = this.byId("result-summary");
      this.resultCredits = this.byId("result-credits");
      this.resultScience = this.byId("result-science");
      this.btnResultNext = this.byId("btn-result-next");
      this.drawerModal = this.byId("drawer-modal");
      this.drawerEyebrow = this.byId("drawer-eyebrow");
      this.drawerTitle = this.byId("drawer-title");
      this.drawerContent = this.byId("drawer-content");
      this.bindStaticEvents();
    }
    byId(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing required element #${id}`);
      return el;
    }
    bindStaticEvents() {
      const startBtn = this.byId("btn-start-mission");
      startBtn.addEventListener("click", () => this.actions.onStartMission());
      this.titleOverlay.addEventListener("click", (ev) => {
        if (ev.target === this.titleOverlay) {
          this.actions.onStartMission();
        }
      });
      this.btnSubmit.addEventListener("click", () => this.actions.onSubmitModel());
      this.btnStabilizeStorm.addEventListener("click", () => this.actions.onStabilizeStorm());
      this.btnAutoPlotter.addEventListener("click", () => this.actions.onAutoPlotter());
      this.btnAudio.addEventListener("click", () => this.actions.onToggleAudio());
      this.byId("btn-tutorial-next").addEventListener(
        "click",
        () => this.actions.onAdvanceTutorial()
      );
      this.byId("btn-concept-ok").addEventListener("click", () => this.popNextConcept());
      this.byId("btn-result-retry").addEventListener("click", () => {
        this.resultModal.classList.add("hidden");
        this.syncModalVisibility();
        this.actions.onRetryLevel();
      });
      this.btnResultNext.addEventListener("click", () => {
        this.resultModal.classList.add("hidden");
        this.syncModalVisibility();
        this.actions.onNextLevel();
      });
      this.byId("btn-drawer-close").addEventListener("click", () => {
        this.drawerModal.classList.add("hidden");
        this.syncModalVisibility();
      });
      this.byId("btn-levels").addEventListener("click", () => this.openMissionsDrawer());
      this.byId("btn-upgrades").addEventListener("click", () => this.openUpgradesDrawer());
      this.byId("btn-glossary").addEventListener("click", () => this.openGlossaryDrawer());
    }
    syncModalVisibility() {
      const anyOpen = !this.conceptModal.classList.contains("hidden") || !this.resultModal.classList.contains("hidden") || !this.drawerModal.classList.contains("hidden");
      this.uiRoot.classList.toggle("modal-active", anyOpen);
    }
    latestSave = null;
    latestLevelIndex = 0;
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.uiRoot.classList.add("hidden");
    }
    showGameplay() {
      this.titleOverlay.classList.add("hidden");
      this.uiRoot.classList.remove("hidden");
    }
    setAudioMuted(muted) {
      this.btnAudio.textContent = muted ? "Sound: OFF" : "Sound: ON";
    }
    buildControlsForLevel(level, model) {
      this.controlsList.innerHTML = "";
      this.sliderInputs.clear();
      this.sliderValues.clear();
      this.sliderErrBadges.clear();
      this.hudLevelName.textContent = level.shortName;
      this.hudTargetBadge.textContent = `Goal: ${level.passThreshold}%+`;
      level.bands.forEach((band, idx) => {
        const key = `band_${idx}`;
        const row = document.createElement("div");
        row.className = "slider-row";
        const pct = Math.round((model.densities[idx] ?? band.initialDensity) * 100);
        row.innerHTML = `
        <div class="slider-top">
          <div>
            <span class="slider-name">${band.name}</span>
            <span class="slider-tag density">Density</span>
          </div>
          <div>
            <span class="slider-val" id="val-${key}">${pct}%</span>
            <span class="slider-err hidden" id="err-${key}"></span>
          </div>
        </div>
        <input type="range" min="0" max="100" step="1" value="${pct}" class="ring-slider" id="input-${key}" aria-label="${band.name} optical density" />
      `;
        this.controlsList.appendChild(row);
        const input = row.querySelector(`#input-${key}`);
        const valEl = row.querySelector(`#val-${key}`);
        const errEl = row.querySelector(`#err-${key}`);
        this.sliderInputs.set(key, input);
        this.sliderValues.set(key, valEl);
        this.sliderErrBadges.set(key, errEl);
        input.addEventListener("input", () => {
          const v = Number(input.value) / 100;
          valEl.textContent = `${input.value}%`;
          this.actions.onBandChange(idx, v);
        });
        input.addEventListener("pointerdown", () => {
          row.classList.add("highlight");
          this.actions.onHighlightChange({ type: "band", index: idx });
        });
        input.addEventListener("pointerup", () => {
          row.classList.remove("highlight");
        });
        input.addEventListener("blur", () => {
          row.classList.remove("highlight");
          this.actions.onHighlightChange(null);
        });
      });
      level.gaps.forEach((gap, idx) => {
        const key = `gap_${idx}`;
        const row = document.createElement("div");
        row.className = "slider-row";
        const pct = Math.round((model.gapWidths[idx] ?? gap.initialWidth) * 100);
        row.innerHTML = `
        <div class="slider-top">
          <div>
            <span class="slider-name">${gap.name}</span>
            <span class="slider-tag gap">Exomoon Gap</span>
          </div>
          <div>
            <span class="slider-val" id="val-${key}" style="color:#5ce1ff;">${pct}%</span>
            <span class="slider-err hidden" id="err-${key}"></span>
          </div>
        </div>
        <input type="range" min="0" max="100" step="1" value="${pct}" class="ring-slider gap-slider" id="input-${key}" aria-label="${gap.name} width" />
      `;
        this.controlsList.appendChild(row);
        const input = row.querySelector(`#input-${key}`);
        const valEl = row.querySelector(`#val-${key}`);
        const errEl = row.querySelector(`#err-${key}`);
        this.sliderInputs.set(key, input);
        this.sliderValues.set(key, valEl);
        this.sliderErrBadges.set(key, errEl);
        input.addEventListener("input", () => {
          const v = Number(input.value) / 100;
          valEl.textContent = `${input.value}%`;
          this.actions.onGapChange(idx, v);
        });
        input.addEventListener("pointerdown", () => {
          row.classList.add("highlight");
          this.actions.onHighlightChange({ type: "gap", index: idx });
        });
        input.addEventListener("pointerup", () => {
          row.classList.remove("highlight");
        });
        input.addEventListener("blur", () => {
          row.classList.remove("highlight");
          this.actions.onHighlightChange(null);
        });
      });
    }
    syncSliderValues(model) {
      model.densities.forEach((d, idx) => {
        const key = `band_${idx}`;
        const pct = Math.round(d * 100);
        const input = this.sliderInputs.get(key);
        const valEl = this.sliderValues.get(key);
        if (input && Number(input.value) !== pct) input.value = String(pct);
        if (valEl) valEl.textContent = `${pct}%`;
      });
      model.gapWidths.forEach((g, idx) => {
        const key = `gap_${idx}`;
        const pct = Math.round(g * 100);
        const input = this.sliderInputs.get(key);
        const valEl = this.sliderValues.get(key);
        if (input && Number(input.value) !== pct) input.value = String(pct);
        if (valEl) valEl.textContent = `${pct}%`;
      });
    }
    updateHUD(level, levelIndex, metrics, transitDay, storm, save, tutorialStep, autoPlotterCooldown) {
      this.latestSave = save;
      this.latestLevelIndex = levelIndex;
      this.hudAccuracy.textContent = `${metrics.accuracy.toFixed(1)}%`;
      this.hudAccuracy.className = metrics.accuracy >= level.passThreshold ? "hud-value good" : "hud-value cyan";
      this.hudCredits.textContent = String(save.credits);
      this.hudDayReadout.textContent = `Day ${transitDay.toFixed(1)}`;
      if (metrics.accuracy >= level.passThreshold) {
        this.btnSubmit.classList.add("ready-glow");
      } else {
        this.btnSubmit.classList.remove("ready-glow");
      }
      const hasAutoPlotter = save.upgrades.includes("auto_plotter");
      this.btnAutoPlotter.classList.toggle("hidden", !hasAutoPlotter);
      if (hasAutoPlotter) {
        this.btnAutoPlotter.disabled = autoPlotterCooldown > 0.1;
        this.btnAutoPlotter.textContent = autoPlotterCooldown > 0.1 ? `Plotter (${Math.ceil(autoPlotterCooldown)}s)` : "Auto-Plotter";
      }
      const hasPrecision = save.upgrades.includes("precision_lock");
      metrics.bandErrors.forEach((err, idx) => {
        const el = this.sliderErrBadges.get(`band_${idx}`);
        if (!el) return;
        el.classList.toggle("hidden", !hasPrecision);
        if (hasPrecision) {
          const locked = err < 0.055;
          el.textContent = locked ? "LOCK" : "ADJUST";
          el.className = `slider-err ${locked ? "ok" : "warn"}`;
        }
      });
      metrics.gapErrors.forEach((err, idx) => {
        const el = this.sliderErrBadges.get(`gap_${idx}`);
        if (!el) return;
        el.classList.toggle("hidden", !hasPrecision);
        if (hasPrecision) {
          const locked = err < 0.065;
          el.textContent = locked ? "LOCK" : "ADJUST";
          el.className = `slider-err ${locked ? "ok" : "warn"}`;
        }
      });
      this.stormBanner.classList.toggle("hidden", !storm.active);
      if (storm.active) {
        this.btnStabilizeStorm.disabled = storm.filterCooldown > 0.1;
        this.btnStabilizeStorm.textContent = storm.filterCooldown > 0.1 ? `Recharging (${Math.ceil(storm.filterCooldown)}s)` : "Filter Storm";
      }
      const showTutorial = levelIndex === 0 && !save.tutorialCompleted && tutorialStep < TUTORIAL_STEPS.length;
      this.tutorialStrip.classList.toggle("hidden", !showTutorial);
      if (showTutorial) {
        this.tutorialStepTag.textContent = `Step ${tutorialStep + 1}/${TUTORIAL_STEPS.length}`;
        this.tutorialText.textContent = TUTORIAL_STEPS[tutorialStep];
      }
    }
    queueConcepts(conceptIds) {
      for (const id of conceptIds) {
        const c = CONCEPTS[id];
        if (c && !this.conceptQueue.some((q) => q.id === id)) {
          this.conceptQueue.push(c);
        }
      }
      if (this.conceptModal.classList.contains("hidden") && this.conceptQueue.length > 0) {
        this.showCurrentConcept();
      }
    }
    showCurrentConcept() {
      const next = this.conceptQueue[0];
      if (!next) {
        this.conceptModal.classList.add("hidden");
        this.syncModalVisibility();
        this.actions.onConceptDismissed();
        return;
      }
      this.conceptEyebrow.textContent = next.eyebrow;
      this.conceptTitle.textContent = next.title;
      this.conceptBody.innerHTML = next.body;
      this.conceptRealWorld.innerHTML = next.realWorld;
      this.conceptModal.classList.remove("hidden");
      this.syncModalVisibility();
    }
    popNextConcept() {
      this.conceptQueue.shift();
      if (this.conceptQueue.length > 0) {
        this.showCurrentConcept();
      } else {
        this.conceptModal.classList.add("hidden");
        this.syncModalVisibility();
        this.actions.onConceptDismissed();
      }
    }
    showLevelResult(level, accuracy, tier, passed, creditsEarned, hasNextLevel) {
      this.resultTitle.textContent = passed ? `${level.shortName} Decoded!` : "Keep Calibrating!";
      this.resultPct.textContent = `${accuracy.toFixed(1)}%`;
      this.resultTier.textContent = getBadgeLabel(tier).toUpperCase();
      this.resultSummary.textContent = passed ? `Your ring & exomoon model matched the 56-day telescope light curve with ${accuracy.toFixed(1)}% accuracy.` : `You reached ${accuracy.toFixed(1)}%. Reach at least ${level.passThreshold}% to unlock the next star system!`;
      this.resultCredits.textContent = creditsEarned > 0 ? `+${creditsEarned} Data Credits Earned` : passed ? "Mission Completed \u2014 Replay anytime to reach Astronomer Ace (97.5%+)!" : "Tip: Match outer ring dips first, then fine-tune exomoon gaps.";
      this.resultScience.innerHTML = `<b>Discovery Log:</b> ${level.scienceTakeaway}`;
      this.btnResultNext.classList.toggle("hidden", !passed || !hasNextLevel);
      this.resultModal.classList.remove("hidden");
      this.syncModalVisibility();
    }
    openMissionsDrawer() {
      if (!this.latestSave) return;
      this.drawerEyebrow.textContent = "Observatory Star Chart";
      this.drawerTitle.textContent = "Select Mission";
      this.drawerContent.innerHTML = "";
      LEVELS.forEach((lvl, idx) => {
        const unlocked = idx <= this.latestSave.unlockedLevel;
        const best = this.latestSave.bestAccuracyByLevel[lvl.id];
        const badge = this.latestSave.bestBadgeByLevel[lvl.id];
        const card = document.createElement("div");
        card.className = "upgrade-item";
        card.innerHTML = `
        <div class="upgrade-info">
          <h4>${lvl.title}</h4>
          <p>${lvl.subtitle}</p>
          <p style="color:#5ce1ff;margin-top:4px;">
            ${best !== void 0 ? `Best: ${best.toFixed(1)}% (${getBadgeLabel(badge ?? "none")})` : unlocked ? "Ready to decode" : "Complete previous mission to unlock"}
          </p>
        </div>
        <button class="secondary-btn" ${unlocked ? "" : "disabled"}>
          ${idx === this.latestLevelIndex ? "Active" : unlocked ? "Launch" : "Locked"}
        </button>
      `;
        const btn = card.querySelector("button");
        btn.addEventListener("click", () => {
          this.drawerModal.classList.add("hidden");
          this.syncModalVisibility();
          this.actions.onSelectLevel(idx);
        });
        this.drawerContent.appendChild(card);
      });
      this.drawerModal.classList.remove("hidden");
      this.syncModalVisibility();
    }
    openUpgradesDrawer() {
      if (!this.latestSave) return;
      this.drawerEyebrow.textContent = `Data Credits Available: ${this.latestSave.credits}`;
      this.drawerTitle.textContent = "Observatory Upgrades";
      this.drawerContent.innerHTML = "";
      UPGRADES.forEach((upg) => {
        const owned = this.latestSave.upgrades.includes(upg.id);
        const canAfford = this.latestSave.credits >= upg.cost;
        const card = document.createElement("div");
        card.className = "upgrade-item";
        card.innerHTML = `
        <div class="upgrade-info">
          <h4>${upg.name}</h4>
          <p>${upg.description}</p>
        </div>
        <button class="secondary-btn" ${owned || !canAfford ? "disabled" : ""}>
          ${owned ? "Installed" : `${upg.cost} Cr`}
        </button>
      `;
        const btn = card.querySelector("button");
        btn.addEventListener("click", () => {
          this.actions.onBuyUpgrade(upg.id);
          this.openUpgradesDrawer();
        });
        this.drawerContent.appendChild(card);
      });
      this.drawerModal.classList.remove("hidden");
      this.syncModalVisibility();
    }
    openGlossaryDrawer() {
      this.drawerEyebrow.textContent = "K\u201312 Astronomy Field Guide";
      this.drawerTitle.textContent = "Ring-Eclipse Glossary";
      this.drawerContent.innerHTML = "";
      GLOSSARY_ITEMS.forEach((item) => {
        const card = document.createElement("div");
        card.className = "glossary-item";
        card.innerHTML = `
        <h4>${item.term}</h4>
        <p>${item.definition}</p>
      `;
        this.drawerContent.appendChild(card);
      });
      this.drawerModal.classList.remove("hidden");
      this.syncModalVisibility();
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedLevel: 0,
    credits: 0,
    bestAccuracyByLevel: {},
    bestBadgeByLevel: {},
    upgrades: [],
    seenConcepts: [],
    tutorialCompleted: false
  };
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const r = raw;
    return {
      schemaVersion: 1,
      unlockedLevel: Number.isFinite(r.unlockedLevel) && r.unlockedLevel >= 0 ? Math.min(LEVELS.length - 1, Math.floor(r.unlockedLevel)) : 0,
      credits: Number.isFinite(r.credits) && r.credits >= 0 ? Math.floor(r.credits) : 0,
      bestAccuracyByLevel: r.bestAccuracyByLevel && typeof r.bestAccuracyByLevel === "object" ? { ...r.bestAccuracyByLevel } : {},
      bestBadgeByLevel: r.bestBadgeByLevel && typeof r.bestBadgeByLevel === "object" ? { ...r.bestBadgeByLevel } : {},
      upgrades: Array.isArray(r.upgrades) ? [...r.upgrades] : [],
      seenConcepts: Array.isArray(r.seenConcepts) ? [...r.seenConcepts] : [],
      tutorialCompleted: Boolean(r.tutorialCompleted)
    };
  }
  var RingDecoderApp = class {
    phaserGame;
    orbitalScene;
    chart;
    ui;
    audio = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.65,
      muteStorageKey: "super_saturn_muted",
      defaultSfxMinGapMs: 45
    });
    save = structuredClone(DEFAULT_SAVE);
    screen = "title";
    levelIndex = 0;
    model = { densities: [0.25], gapWidths: [0.15] };
    transitDay = 14;
    paused = false;
    tutorialStep = 0;
    highlight = null;
    autoPlotterCooldown = 0;
    storm = {
      active: false,
      intensity: 0,
      timeRemaining: 0,
      cooldownRemaining: 12,
      filterCooldown: 0,
      seed: 1
    };
    metrics;
    lastTickTime = performance.now();
    audioLoaded = false;
    constructor() {
      this.orbitalScene = new OrbitalScene();
      const lcCanvas = document.getElementById("light-curve-canvas");
      this.chart = new LightCurveChart(lcCanvas);
      this.ui = new ObservatoryUI({
        onStartMission: () => this.startMission(),
        onBandChange: (idx, val) => this.setBandDensity(idx, val),
        onGapChange: (idx, val) => this.setGapWidth(idx, val),
        onHighlightChange: (h) => {
          this.highlight = h;
        },
        onSubmitModel: () => this.submitAnalysis(),
        onStabilizeStorm: () => this.stabilizeStorm(),
        onAutoPlotter: () => this.useAutoPlotter(),
        onToggleAudio: () => this.toggleAudio(),
        onSelectLevel: (idx) => this.selectLevel(idx),
        onBuyUpgrade: (id) => this.buyUpgrade(id),
        onAdvanceTutorial: () => this.advanceTutorial(),
        onRetryLevel: () => {
          this.screen = "playing";
        },
        onNextLevel: () => this.selectLevel(Math.min(LEVELS.length - 1, this.levelIndex + 1)),
        onConceptDismissed: () => {
          this.audio.playSfx("click");
        }
      });
      this.metrics = evaluateSimulation(
        LEVELS[0],
        this.model,
        this.storm,
        false
      );
      this.phaserGame = new import_phaser2.default.Game({
        type: import_phaser2.default.AUTO,
        parent: "game-container",
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#040712",
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          width: "100%",
          height: "100%"
        },
        scene: [this.orbitalScene]
      });
      this.initAsync();
      this.registerWindowHandle();
      this.startLoop();
    }
    async initAsync() {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      const loaded = await loadState("super_saturn_save_v1", DEFAULT_SAVE);
      this.save = sanitizeSave(loaded);
      this.ui.setAudioMuted(this.audio.isMuted());
      registerAutoSave(() => this.save, {
        intervalMs: 12e3,
        key: "super_saturn_save_v1"
      });
      await this.audio.load({
        bgm: "assets/audio/space_bgm.mp3",
        tick: "assets/audio/sfx_tick.wav",
        click: "assets/audio/sfx_click.wav",
        lockin: "assets/audio/sfx_lockin.wav",
        storm: "assets/audio/sfx_storm.wav",
        stabilize: "assets/audio/sfx_stabilize.wav",
        fanfare: "assets/audio/sfx_fanfare.wav"
      });
      this.audioLoaded = true;
      this.loadLevelState(0, false);
      this.ui.showTitle();
    }
    unlockAudioOnGesture() {
      this.audio.unlock();
      if (this.audioLoaded && !this.audio.isMuted()) {
        this.audio.playBgm("bgm", { loop: true, fadeMs: 600 });
      }
    }
    startMission() {
      this.unlockAudioOnGesture();
      this.audio.playSfx("click");
      this.screen = "playing";
      this.ui.showGameplay();
      this.loadLevelState(this.levelIndex, true);
    }
    selectLevel(idx) {
      const clamped = Math.max(0, Math.min(LEVELS.length - 1, idx));
      this.unlockAudioOnGesture();
      this.audio.playSfx("click");
      this.levelIndex = clamped;
      this.screen = "playing";
      this.ui.showGameplay();
      this.loadLevelState(clamped, true);
    }
    loadLevelState(idx, triggerConcepts) {
      this.levelIndex = idx;
      const level = LEVELS[idx];
      this.model = {
        densities: level.bands.map((b) => b.initialDensity),
        gapWidths: level.gaps.map((g) => g.initialWidth)
      };
      this.transitDay = 8;
      this.highlight = null;
      this.autoPlotterCooldown = 0;
      this.storm = {
        active: false,
        intensity: 0,
        timeRemaining: 0,
        cooldownRemaining: level.hasDustStorms ? level.stormIntervalSec * 0.65 : 999,
        filterCooldown: 0,
        seed: 1
      };
      this.ui.buildControlsForLevel(level, this.model);
      this.recomputeMetrics();
      if (triggerConcepts) {
        const unseen = level.introConceptIds.filter((id) => !this.save.seenConcepts.includes(id));
        if (unseen.length > 0) {
          this.save.seenConcepts.push(...unseen);
          this.ui.queueConcepts(unseen);
          void saveState("super_saturn_save_v1", this.save);
        }
      }
    }
    setBandDensity(index, value) {
      const level = LEVELS[this.levelIndex];
      if (!level.bands[index]) return;
      this.unlockAudioOnGesture();
      this.model.densities[index] = Math.max(0, Math.min(1, value));
      this.audio.playSfx("tick", { minGapMs: 55, jitter: 0.04 });
      this.recomputeMetrics();
      this.ui.syncSliderValues(this.model);
      if (this.levelIndex === 0 && !this.save.tutorialCompleted && this.tutorialStep === 0) {
        if (this.metrics.bandErrors[0] < 0.12) {
          this.tutorialStep = 1;
          this.maybeShowConcept("exomoon_gap");
        }
      }
    }
    setGapWidth(index, value) {
      const level = LEVELS[this.levelIndex];
      if (!level.gaps[index]) return;
      this.unlockAudioOnGesture();
      this.model.gapWidths[index] = Math.max(0, Math.min(1, value));
      this.audio.playSfx("tick", { minGapMs: 55, jitter: 0.05 });
      this.recomputeMetrics();
      this.ui.syncSliderValues(this.model);
      if (this.levelIndex === 0 && !this.save.tutorialCompleted && this.tutorialStep === 1) {
        if (this.metrics.gapErrors[0] < 0.14) {
          this.tutorialStep = 2;
        }
      }
    }
    maybeShowConcept(conceptId) {
      if (!this.save.seenConcepts.includes(conceptId)) {
        this.save.seenConcepts.push(conceptId);
        this.ui.queueConcepts([conceptId]);
        void saveState("super_saturn_save_v1", this.save);
      }
    }
    advanceTutorial() {
      this.audio.playSfx("click");
      if (this.tutorialStep === 0) {
        this.maybeShowConcept("optical_density");
      } else if (this.tutorialStep === 1) {
        this.maybeShowConcept("exomoon_gap");
      }
      this.tutorialStep++;
      if (this.tutorialStep >= 4) {
        this.save.tutorialCompleted = true;
        void saveState("super_saturn_save_v1", this.save);
      }
    }
    triggerStorm() {
      const level = LEVELS[this.levelIndex];
      this.storm.active = true;
      this.storm.intensity = 1;
      this.storm.timeRemaining = Math.max(6, level.stormDurationSec || 7.5);
      this.storm.seed += 1.37;
      this.audio.playSfx("storm");
      this.recomputeMetrics();
    }
    stabilizeStorm() {
      if (!this.storm.active || this.storm.filterCooldown > 0.1) return;
      this.unlockAudioOnGesture();
      this.audio.playSfx("stabilize");
      this.storm.active = false;
      this.storm.intensity = 0;
      this.storm.timeRemaining = 0;
      const hasFilter = this.save.upgrades.includes("dust_filter");
      this.storm.filterCooldown = hasFilter ? 4.5 : 9;
      this.storm.cooldownRemaining = LEVELS[this.levelIndex].stormIntervalSec;
      this.recomputeMetrics();
    }
    useAutoPlotter() {
      if (!this.save.upgrades.includes("auto_plotter") || this.autoPlotterCooldown > 0.1) return;
      this.unlockAudioOnGesture();
      const level = LEVELS[this.levelIndex];
      let bestType = "band";
      let bestIdx = 0;
      let maxErr = -1;
      this.metrics.bandErrors.forEach((e, i) => {
        if (e > maxErr) {
          maxErr = e;
          bestType = "band";
          bestIdx = i;
        }
      });
      this.metrics.gapErrors.forEach((e, i) => {
        if (e > maxErr) {
          maxErr = e;
          bestType = "gap";
          bestIdx = i;
        }
      });
      if (bestType === "band") {
        const target = level.bands[bestIdx].targetDensity;
        const cur = this.model.densities[bestIdx];
        this.model.densities[bestIdx] = cur + (target - cur) * 0.6;
        this.highlight = { type: "band", index: bestIdx };
      } else {
        const target = level.gaps[bestIdx].targetWidth;
        const cur = this.model.gapWidths[bestIdx];
        this.model.gapWidths[bestIdx] = cur + (target - cur) * 0.6;
        this.highlight = { type: "gap", index: bestIdx };
      }
      this.autoPlotterCooldown = 5;
      this.audio.playSfx("stabilize");
      this.recomputeMetrics();
      this.ui.syncSliderValues(this.model);
    }
    buyUpgrade(id) {
      const def = UPGRADES.find((u) => u.id === id);
      if (!def) return;
      if (this.save.upgrades.includes(id) || this.save.credits < def.cost) return;
      this.save.credits -= def.cost;
      this.save.upgrades.push(id);
      this.audio.playSfx("lockin");
      void saveState("super_saturn_save_v1", this.save);
    }
    submitAnalysis() {
      this.unlockAudioOnGesture();
      const level = LEVELS[this.levelIndex];
      this.recomputeMetrics();
      const passed = this.metrics.accuracy >= level.passThreshold;
      let creditsEarned = 0;
      if (passed) {
        this.screen = "levelComplete";
        const prevBest = this.save.bestAccuracyByLevel[level.id] ?? 0;
        if (prevBest < level.passThreshold) {
          creditsEarned = level.creditReward;
        } else if (this.metrics.accuracy > prevBest + 2) {
          creditsEarned = Math.round(level.creditReward * 0.35);
        }
        if (this.metrics.accuracy > prevBest) {
          this.save.bestAccuracyByLevel[level.id] = this.metrics.accuracy;
          this.save.bestBadgeByLevel[level.id] = this.metrics.badgeTier;
        }
        this.save.credits += creditsEarned;
        if (this.levelIndex + 1 > this.save.unlockedLevel && this.levelIndex + 1 < LEVELS.length) {
          this.save.unlockedLevel = this.levelIndex + 1;
        }
        if (this.levelIndex === 0) {
          this.save.tutorialCompleted = true;
        }
        this.audio.playSfx("fanfare");
        void saveState("super_saturn_save_v1", this.save);
      } else {
        this.audio.playSfx("click");
      }
      this.ui.showLevelResult(
        level,
        this.metrics.accuracy,
        this.metrics.badgeTier,
        passed,
        creditsEarned,
        this.levelIndex + 1 < LEVELS.length
      );
    }
    toggleAudio() {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      this.ui.setAudioMuted(muted);
      if (!muted && this.audioLoaded) {
        this.audio.playBgm("bgm", { loop: true, fadeMs: 300 });
      }
    }
    recomputeMetrics() {
      const level = LEVELS[this.levelIndex];
      const hasFilter = this.save.upgrades.includes("dust_filter");
      this.metrics = evaluateSimulation(level, this.model, this.storm, hasFilter);
    }
    stepSimulation(dt) {
      if (this.paused) return;
      const level = LEVELS[this.levelIndex];
      this.transitDay = (this.transitDay + dt * 3.5) % TOTAL_DAYS;
      if (this.autoPlotterCooldown > 0) {
        this.autoPlotterCooldown = Math.max(0, this.autoPlotterCooldown - dt);
      }
      if (this.storm.filterCooldown > 0) {
        this.storm.filterCooldown = Math.max(0, this.storm.filterCooldown - dt);
      }
      if (this.screen === "playing" && level.hasDustStorms) {
        if (this.storm.active) {
          this.storm.timeRemaining -= dt;
          this.storm.seed += dt * 4.5;
          if (this.storm.timeRemaining <= 0) {
            this.storm.active = false;
            this.storm.intensity = 0;
            this.storm.cooldownRemaining = level.stormIntervalSec;
          }
          this.recomputeMetrics();
        } else {
          this.storm.cooldownRemaining -= dt;
          if (this.storm.cooldownRemaining <= 0) {
            this.triggerStorm();
          }
        }
      }
      this.orbitalScene.setRenderState({
        level,
        model: this.model,
        transitDay: this.transitDay,
        accuracy: this.metrics.accuracy,
        badgeTier: this.metrics.badgeTier,
        storm: this.storm,
        highlightedBand: this.highlight?.type === "band" ? this.highlight.index : null,
        highlightedGap: this.highlight?.type === "gap" ? this.highlight.index : null,
        isTitle: this.screen === "title"
      });
      if (this.screen !== "title") {
        const showTracer = this.save.upgrades.includes("band_tracer") || this.levelIndex === 0;
        this.chart.render(
          level,
          this.metrics,
          this.transitDay,
          this.storm,
          this.highlight,
          showTracer
        );
        this.ui.updateHUD(
          level,
          this.levelIndex,
          this.metrics,
          this.transitDay,
          this.storm,
          this.save,
          this.tutorialStep,
          this.autoPlotterCooldown
        );
      }
      this.syncWindowState();
    }
    startLoop() {
      const tick = (now) => {
        const dt = Math.min((now - this.lastTickTime) / 1e3, 0.05);
        this.lastTickTime = now;
        this.stepSimulation(dt);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
    syncWindowState() {
      if (!window.game) return;
      window.game.state = {
        screen: this.screen,
        levelIndex: this.levelIndex,
        score: Math.round(this.metrics.accuracy * 10),
        accuracy: this.metrics.accuracy,
        credits: this.save.credits,
        badgeTier: this.metrics.badgeTier,
        transitDay: Math.round(this.transitDay * 10) / 10,
        stormActive: this.storm.active,
        tutorialStep: this.tutorialStep,
        player: this.orbitalScene.getPlanetScreenPos()
      };
    }
    registerWindowHandle() {
      window.game = {
        state: {
          screen: this.screen,
          levelIndex: this.levelIndex,
          score: 0,
          accuracy: 0,
          credits: 0,
          badgeTier: "none",
          transitDay: this.transitDay,
          stormActive: false,
          tutorialStep: 0,
          player: { x: 0, y: 0 }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(dt);
          }
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        startMission: () => this.startMission(),
        setBandDensity: (i, v) => this.setBandDensity(i, v),
        setGapWidth: (i, v) => this.setGapWidth(i, v),
        triggerStorm: () => this.triggerStorm(),
        stabilizeStorm: () => this.stabilizeStorm(),
        submitAnalysis: () => this.submitAnalysis(),
        selectLevel: (i) => this.selectLevel(i)
      };
    }
  };
  window.addEventListener("DOMContentLoaded", () => {
    new RingDecoderApp();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTZNQms5eS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uL3NyYy9zaW11bGF0aW9uLnRzIiwgIi4uL3NyYy9saWdodEN1cnZlQ2hhcnQudHMiLCAiLi4vc3JjL29yYml0YWxTY2VuZS50cyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgY3JlYXRlQXVkaW8gfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBMRVZFTFMsIFVQR1JBREVTIH0gZnJvbSAnLi9sZXZlbHMnO1xuaW1wb3J0IHsgVE9UQUxfREFZUywgZXZhbHVhdGVTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IExpZ2h0Q3VydmVDaGFydCwgQ2hhcnRIaWdobGlnaHQgfSBmcm9tICcuL2xpZ2h0Q3VydmVDaGFydCc7XG5pbXBvcnQgeyBPcmJpdGFsU2NlbmUgfSBmcm9tICcuL29yYml0YWxTY2VuZSc7XG5pbXBvcnQgeyBPYnNlcnZhdG9yeVVJIH0gZnJvbSAnLi91aSc7XG5pbXBvcnQge1xuICBEdXN0U3Rvcm1TdGF0ZSxcbiAgUGxheWVyTW9kZWxTdGF0ZSxcbiAgU2F2ZURhdGEsXG4gIFNjcmVlblN0YXRlLFxuICBTaW11bGF0aW9uTWV0cmljcyxcbiAgVXBncmFkZUlkXG59IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICB1bmxvY2tlZExldmVsOiAwLFxuICBjcmVkaXRzOiAwLFxuICBiZXN0QWNjdXJhY3lCeUxldmVsOiB7fSxcbiAgYmVzdEJhZGdlQnlMZXZlbDoge30sXG4gIHVwZ3JhZGVzOiBbXSxcbiAgc2VlbkNvbmNlcHRzOiBbXSxcbiAgdHV0b3JpYWxDb21wbGV0ZWQ6IGZhbHNlXG59O1xuXG5mdW5jdGlvbiBzYW5pdGl6ZVNhdmUocmF3OiB1bmtub3duKTogU2F2ZURhdGEge1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgfVxuICBjb25zdCByID0gcmF3IGFzIFBhcnRpYWw8U2F2ZURhdGE+O1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgdW5sb2NrZWRMZXZlbDpcbiAgICAgIE51bWJlci5pc0Zpbml0ZShyLnVubG9ja2VkTGV2ZWwpICYmIChyLnVubG9ja2VkTGV2ZWwgYXMgbnVtYmVyKSA+PSAwXG4gICAgICAgID8gTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIE1hdGguZmxvb3Ioci51bmxvY2tlZExldmVsIGFzIG51bWJlcikpXG4gICAgICAgIDogMCxcbiAgICBjcmVkaXRzOiBOdW1iZXIuaXNGaW5pdGUoci5jcmVkaXRzKSAmJiAoci5jcmVkaXRzIGFzIG51bWJlcikgPj0gMCA/IE1hdGguZmxvb3Ioci5jcmVkaXRzIGFzIG51bWJlcikgOiAwLFxuICAgIGJlc3RBY2N1cmFjeUJ5TGV2ZWw6XG4gICAgICByLmJlc3RBY2N1cmFjeUJ5TGV2ZWwgJiYgdHlwZW9mIHIuYmVzdEFjY3VyYWN5QnlMZXZlbCA9PT0gJ29iamVjdCdcbiAgICAgICAgPyB7IC4uLnIuYmVzdEFjY3VyYWN5QnlMZXZlbCB9XG4gICAgICAgIDoge30sXG4gICAgYmVzdEJhZGdlQnlMZXZlbDpcbiAgICAgIHIuYmVzdEJhZGdlQnlMZXZlbCAmJiB0eXBlb2Ygci5iZXN0QmFkZ2VCeUxldmVsID09PSAnb2JqZWN0J1xuICAgICAgICA/IHsgLi4uci5iZXN0QmFkZ2VCeUxldmVsIH1cbiAgICAgICAgOiB7fSxcbiAgICB1cGdyYWRlczogQXJyYXkuaXNBcnJheShyLnVwZ3JhZGVzKSA/IFsuLi5yLnVwZ3JhZGVzXSA6IFtdLFxuICAgIHNlZW5Db25jZXB0czogQXJyYXkuaXNBcnJheShyLnNlZW5Db25jZXB0cykgPyBbLi4uci5zZWVuQ29uY2VwdHNdIDogW10sXG4gICAgdHV0b3JpYWxDb21wbGV0ZWQ6IEJvb2xlYW4oci50dXRvcmlhbENvbXBsZXRlZClcbiAgfTtcbn1cblxuY2xhc3MgUmluZ0RlY29kZXJBcHAge1xuICBwcml2YXRlIHBoYXNlckdhbWU6IFBoYXNlci5HYW1lO1xuICBwcml2YXRlIG9yYml0YWxTY2VuZTogT3JiaXRhbFNjZW5lO1xuICBwcml2YXRlIGNoYXJ0OiBMaWdodEN1cnZlQ2hhcnQ7XG4gIHByaXZhdGUgdWk6IE9ic2VydmF0b3J5VUk7XG4gIHByaXZhdGUgYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgYmdtVm9sdW1lOiAwLjM2LFxuICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICBtdXRlU3RvcmFnZUtleTogJ3N1cGVyX3NhdHVybl9tdXRlZCcsXG4gICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NVxuICB9KTtcblxuICBwcml2YXRlIHNhdmU6IFNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgbGV2ZWxJbmRleCA9IDA7XG4gIHByaXZhdGUgbW9kZWw6IFBsYXllck1vZGVsU3RhdGUgPSB7IGRlbnNpdGllczogWzAuMjVdLCBnYXBXaWR0aHM6IFswLjE1XSB9O1xuICBwcml2YXRlIHRyYW5zaXREYXkgPSAxNDtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB0dXRvcmlhbFN0ZXAgPSAwO1xuICBwcml2YXRlIGhpZ2hsaWdodDogQ2hhcnRIaWdobGlnaHQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBhdXRvUGxvdHRlckNvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBzdG9ybTogRHVzdFN0b3JtU3RhdGUgPSB7XG4gICAgYWN0aXZlOiBmYWxzZSxcbiAgICBpbnRlbnNpdHk6IDAsXG4gICAgdGltZVJlbWFpbmluZzogMCxcbiAgICBjb29sZG93blJlbWFpbmluZzogMTIsXG4gICAgZmlsdGVyQ29vbGRvd246IDAsXG4gICAgc2VlZDogMVxuICB9O1xuICBwcml2YXRlIG1ldHJpY3M6IFNpbXVsYXRpb25NZXRyaWNzO1xuICBwcml2YXRlIGxhc3RUaWNrVGltZSA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICBwcml2YXRlIGF1ZGlvTG9hZGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5vcmJpdGFsU2NlbmUgPSBuZXcgT3JiaXRhbFNjZW5lKCk7XG4gICAgY29uc3QgbGNDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGlnaHQtY3VydmUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy5jaGFydCA9IG5ldyBMaWdodEN1cnZlQ2hhcnQobGNDYW52YXMpO1xuXG4gICAgdGhpcy51aSA9IG5ldyBPYnNlcnZhdG9yeVVJKHtcbiAgICAgIG9uU3RhcnRNaXNzaW9uOiAoKSA9PiB0aGlzLnN0YXJ0TWlzc2lvbigpLFxuICAgICAgb25CYW5kQ2hhbmdlOiAoaWR4LCB2YWwpID0+IHRoaXMuc2V0QmFuZERlbnNpdHkoaWR4LCB2YWwpLFxuICAgICAgb25HYXBDaGFuZ2U6IChpZHgsIHZhbCkgPT4gdGhpcy5zZXRHYXBXaWR0aChpZHgsIHZhbCksXG4gICAgICBvbkhpZ2hsaWdodENoYW5nZTogKGgpID0+IHtcbiAgICAgICAgdGhpcy5oaWdobGlnaHQgPSBoO1xuICAgICAgfSxcbiAgICAgIG9uU3VibWl0TW9kZWw6ICgpID0+IHRoaXMuc3VibWl0QW5hbHlzaXMoKSxcbiAgICAgIG9uU3RhYmlsaXplU3Rvcm06ICgpID0+IHRoaXMuc3RhYmlsaXplU3Rvcm0oKSxcbiAgICAgIG9uQXV0b1Bsb3R0ZXI6ICgpID0+IHRoaXMudXNlQXV0b1Bsb3R0ZXIoKSxcbiAgICAgIG9uVG9nZ2xlQXVkaW86ICgpID0+IHRoaXMudG9nZ2xlQXVkaW8oKSxcbiAgICAgIG9uU2VsZWN0TGV2ZWw6IChpZHgpID0+IHRoaXMuc2VsZWN0TGV2ZWwoaWR4KSxcbiAgICAgIG9uQnV5VXBncmFkZTogKGlkKSA9PiB0aGlzLmJ1eVVwZ3JhZGUoaWQpLFxuICAgICAgb25BZHZhbmNlVHV0b3JpYWw6ICgpID0+IHRoaXMuYWR2YW5jZVR1dG9yaWFsKCksXG4gICAgICBvblJldHJ5TGV2ZWw6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB9LFxuICAgICAgb25OZXh0TGV2ZWw6ICgpID0+IHRoaXMuc2VsZWN0TGV2ZWwoTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIHRoaXMubGV2ZWxJbmRleCArIDEpKSxcbiAgICAgIG9uQ29uY2VwdERpc21pc3NlZDogKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLm1ldHJpY3MgPSBldmFsdWF0ZVNpbXVsYXRpb24oXG4gICAgICBMRVZFTFNbMF0sXG4gICAgICB0aGlzLm1vZGVsLFxuICAgICAgdGhpcy5zdG9ybSxcbiAgICAgIGZhbHNlXG4gICAgKTtcblxuICAgIHRoaXMucGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzA0MDcxMicsXG4gICAgICByZW5kZXI6IHtcbiAgICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUidcbiAgICAgIH0sXG4gICAgICBzY2FsZToge1xuICAgICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgICB3aWR0aDogJzEwMCUnLFxuICAgICAgICBoZWlnaHQ6ICcxMDAlJ1xuICAgICAgfSxcbiAgICAgIHNjZW5lOiBbdGhpcy5vcmJpdGFsU2NlbmVdXG4gICAgfSk7XG5cbiAgICB0aGlzLmluaXRBc3luYygpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgICB0aGlzLnN0YXJ0TG9vcCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBpbml0QXN5bmMoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfVxuXG4gICAgY29uc3QgbG9hZGVkID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVEYXRhPignc3VwZXJfc2F0dXJuX3NhdmVfdjEnLCBERUZBVUxUX1NBVkUpO1xuICAgIHRoaXMuc2F2ZSA9IHNhbml0aXplU2F2ZShsb2FkZWQpO1xuICAgIHRoaXMudWkuc2V0QXVkaW9NdXRlZCh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSk7XG5cbiAgICByZWdpc3RlckF1dG9TYXZlKCgpID0+IHRoaXMuc2F2ZSwge1xuICAgICAgaW50ZXJ2YWxNczogMTIwMDAsXG4gICAgICBrZXk6ICdzdXBlcl9zYXR1cm5fc2F2ZV92MSdcbiAgICB9KTtcblxuICAgIC8vIFByZWxvYWQgYXVkaW8gYXNzZXRzIChwbGF5YmFjayBzdGFydHMgb25seSBhZnRlciB1c2VyIGdlc3R1cmUpXG4gICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9zcGFjZV9iZ20ubXAzJyxcbiAgICAgIHRpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X3RpY2sud2F2JyxcbiAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICAgICAgbG9ja2luOiAnYXNzZXRzL2F1ZGlvL3NmeF9sb2NraW4ud2F2JyxcbiAgICAgIHN0b3JtOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdG9ybS53YXYnLFxuICAgICAgc3RhYmlsaXplOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdGFiaWxpemUud2F2JyxcbiAgICAgIGZhbmZhcmU6ICdhc3NldHMvYXVkaW8vc2Z4X2ZhbmZhcmUud2F2J1xuICAgIH0pO1xuICAgIHRoaXMuYXVkaW9Mb2FkZWQgPSB0cnVlO1xuXG4gICAgdGhpcy5sb2FkTGV2ZWxTdGF0ZSgwLCBmYWxzZSk7XG4gICAgdGhpcy51aS5zaG93VGl0bGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdW5sb2NrQXVkaW9Pbkdlc3R1cmUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAodGhpcy5hdWRpb0xvYWRlZCAmJiAhdGhpcy5hdWRpby5pc011dGVkKCkpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RhcnRNaXNzaW9uKCk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQXVkaW9Pbkdlc3R1cmUoKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy51aS5zaG93R2FtZXBsYXkoKTtcbiAgICB0aGlzLmxvYWRMZXZlbFN0YXRlKHRoaXMubGV2ZWxJbmRleCwgdHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0TGV2ZWwoaWR4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIGlkeCkpO1xuICAgIHRoaXMudW5sb2NrQXVkaW9Pbkdlc3R1cmUoKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgdGhpcy5sZXZlbEluZGV4ID0gY2xhbXBlZDtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnVpLnNob3dHYW1lcGxheSgpO1xuICAgIHRoaXMubG9hZExldmVsU3RhdGUoY2xhbXBlZCwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGxvYWRMZXZlbFN0YXRlKGlkeDogbnVtYmVyLCB0cmlnZ2VyQ29uY2VwdHM6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmxldmVsSW5kZXggPSBpZHg7XG4gICAgY29uc3QgbGV2ZWwgPSBMRVZFTFNbaWR4XTtcbiAgICB0aGlzLm1vZGVsID0ge1xuICAgICAgZGVuc2l0aWVzOiBsZXZlbC5iYW5kcy5tYXAoKGIpID0+IGIuaW5pdGlhbERlbnNpdHkpLFxuICAgICAgZ2FwV2lkdGhzOiBsZXZlbC5nYXBzLm1hcCgoZykgPT4gZy5pbml0aWFsV2lkdGgpXG4gICAgfTtcbiAgICB0aGlzLnRyYW5zaXREYXkgPSA4O1xuICAgIHRoaXMuaGlnaGxpZ2h0ID0gbnVsbDtcbiAgICB0aGlzLmF1dG9QbG90dGVyQ29vbGRvd24gPSAwO1xuICAgIHRoaXMuc3Rvcm0gPSB7XG4gICAgICBhY3RpdmU6IGZhbHNlLFxuICAgICAgaW50ZW5zaXR5OiAwLFxuICAgICAgdGltZVJlbWFpbmluZzogMCxcbiAgICAgIGNvb2xkb3duUmVtYWluaW5nOiBsZXZlbC5oYXNEdXN0U3Rvcm1zID8gbGV2ZWwuc3Rvcm1JbnRlcnZhbFNlYyAqIDAuNjUgOiA5OTksXG4gICAgICBmaWx0ZXJDb29sZG93bjogMCxcbiAgICAgIHNlZWQ6IDFcbiAgICB9O1xuXG4gICAgdGhpcy51aS5idWlsZENvbnRyb2xzRm9yTGV2ZWwobGV2ZWwsIHRoaXMubW9kZWwpO1xuICAgIHRoaXMucmVjb21wdXRlTWV0cmljcygpO1xuXG4gICAgaWYgKHRyaWdnZXJDb25jZXB0cykge1xuICAgICAgY29uc3QgdW5zZWVuID0gbGV2ZWwuaW50cm9Db25jZXB0SWRzLmZpbHRlcigoaWQpID0+ICF0aGlzLnNhdmUuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKGlkKSk7XG4gICAgICBpZiAodW5zZWVuLmxlbmd0aCA+IDApIHtcbiAgICAgICAgdGhpcy5zYXZlLnNlZW5Db25jZXB0cy5wdXNoKC4uLnVuc2Vlbik7XG4gICAgICAgIHRoaXMudWkucXVldWVDb25jZXB0cyh1bnNlZW4pO1xuICAgICAgICB2b2lkIHNhdmVTdGF0ZSgnc3VwZXJfc2F0dXJuX3NhdmVfdjEnLCB0aGlzLnNhdmUpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRCYW5kRGVuc2l0eShpbmRleDogbnVtYmVyLCB2YWx1ZTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgbGV2ZWwgPSBMRVZFTFNbdGhpcy5sZXZlbEluZGV4XTtcbiAgICBpZiAoIWxldmVsLmJhbmRzW2luZGV4XSkgcmV0dXJuO1xuICAgIHRoaXMudW5sb2NrQXVkaW9Pbkdlc3R1cmUoKTtcbiAgICB0aGlzLm1vZGVsLmRlbnNpdGllc1tpbmRleF0gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCB2YWx1ZSkpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndGljaycsIHsgbWluR2FwTXM6IDU1LCBqaXR0ZXI6IDAuMDQgfSk7XG4gICAgdGhpcy5yZWNvbXB1dGVNZXRyaWNzKCk7XG4gICAgdGhpcy51aS5zeW5jU2xpZGVyVmFsdWVzKHRoaXMubW9kZWwpO1xuXG4gICAgLy8gSW50ZXJhY3RpdmUgdHV0b3JpYWwgcHJvZ3Jlc3Npb25cbiAgICBpZiAodGhpcy5sZXZlbEluZGV4ID09PSAwICYmICF0aGlzLnNhdmUudHV0b3JpYWxDb21wbGV0ZWQgJiYgdGhpcy50dXRvcmlhbFN0ZXAgPT09IDApIHtcbiAgICAgIGlmICh0aGlzLm1ldHJpY3MuYmFuZEVycm9yc1swXSA8IDAuMTIpIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAxO1xuICAgICAgICB0aGlzLm1heWJlU2hvd0NvbmNlcHQoJ2V4b21vb25fZ2FwJyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldEdhcFdpZHRoKGluZGV4OiBudW1iZXIsIHZhbHVlOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBsZXZlbCA9IExFVkVMU1t0aGlzLmxldmVsSW5kZXhdO1xuICAgIGlmICghbGV2ZWwuZ2Fwc1tpbmRleF0pIHJldHVybjtcbiAgICB0aGlzLnVubG9ja0F1ZGlvT25HZXN0dXJlKCk7XG4gICAgdGhpcy5tb2RlbC5nYXBXaWR0aHNbaW5kZXhdID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgdmFsdWUpKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3RpY2snLCB7IG1pbkdhcE1zOiA1NSwgaml0dGVyOiAwLjA1IH0pO1xuICAgIHRoaXMucmVjb21wdXRlTWV0cmljcygpO1xuICAgIHRoaXMudWkuc3luY1NsaWRlclZhbHVlcyh0aGlzLm1vZGVsKTtcblxuICAgIGlmICh0aGlzLmxldmVsSW5kZXggPT09IDAgJiYgIXRoaXMuc2F2ZS50dXRvcmlhbENvbXBsZXRlZCAmJiB0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMSkge1xuICAgICAgaWYgKHRoaXMubWV0cmljcy5nYXBFcnJvcnNbMF0gPCAwLjE0KSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMjtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG1heWJlU2hvd0NvbmNlcHQoY29uY2VwdElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMuaW5jbHVkZXMoY29uY2VwdElkKSkge1xuICAgICAgdGhpcy5zYXZlLnNlZW5Db25jZXB0cy5wdXNoKGNvbmNlcHRJZCk7XG4gICAgICB0aGlzLnVpLnF1ZXVlQ29uY2VwdHMoW2NvbmNlcHRJZF0pO1xuICAgICAgdm9pZCBzYXZlU3RhdGUoJ3N1cGVyX3NhdHVybl9zYXZlX3YxJywgdGhpcy5zYXZlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAwKSB7XG4gICAgICB0aGlzLm1heWJlU2hvd0NvbmNlcHQoJ29wdGljYWxfZGVuc2l0eScpO1xuICAgIH0gZWxzZSBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDEpIHtcbiAgICAgIHRoaXMubWF5YmVTaG93Q29uY2VwdCgnZXhvbW9vbl9nYXAnKTtcbiAgICB9XG4gICAgdGhpcy50dXRvcmlhbFN0ZXArKztcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPj0gNCkge1xuICAgICAgdGhpcy5zYXZlLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICAgIHZvaWQgc2F2ZVN0YXRlKCdzdXBlcl9zYXR1cm5fc2F2ZV92MScsIHRoaXMuc2F2ZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRyaWdnZXJTdG9ybSgpOiB2b2lkIHtcbiAgICBjb25zdCBsZXZlbCA9IExFVkVMU1t0aGlzLmxldmVsSW5kZXhdO1xuICAgIHRoaXMuc3Rvcm0uYWN0aXZlID0gdHJ1ZTtcbiAgICB0aGlzLnN0b3JtLmludGVuc2l0eSA9IDEuMDtcbiAgICB0aGlzLnN0b3JtLnRpbWVSZW1haW5pbmcgPSBNYXRoLm1heCg2LCBsZXZlbC5zdG9ybUR1cmF0aW9uU2VjIHx8IDcuNSk7XG4gICAgdGhpcy5zdG9ybS5zZWVkICs9IDEuMzc7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzdG9ybScpO1xuICAgIHRoaXMucmVjb21wdXRlTWV0cmljcygpO1xuICB9XG5cbiAgcHVibGljIHN0YWJpbGl6ZVN0b3JtKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zdG9ybS5hY3RpdmUgfHwgdGhpcy5zdG9ybS5maWx0ZXJDb29sZG93biA+IDAuMSkgcmV0dXJuO1xuICAgIHRoaXMudW5sb2NrQXVkaW9Pbkdlc3R1cmUoKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3N0YWJpbGl6ZScpO1xuICAgIHRoaXMuc3Rvcm0uYWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5zdG9ybS5pbnRlbnNpdHkgPSAwO1xuICAgIHRoaXMuc3Rvcm0udGltZVJlbWFpbmluZyA9IDA7XG4gICAgY29uc3QgaGFzRmlsdGVyID0gdGhpcy5zYXZlLnVwZ3JhZGVzLmluY2x1ZGVzKCdkdXN0X2ZpbHRlcicpO1xuICAgIHRoaXMuc3Rvcm0uZmlsdGVyQ29vbGRvd24gPSBoYXNGaWx0ZXIgPyA0LjUgOiA5LjA7XG4gICAgdGhpcy5zdG9ybS5jb29sZG93blJlbWFpbmluZyA9IExFVkVMU1t0aGlzLmxldmVsSW5kZXhdLnN0b3JtSW50ZXJ2YWxTZWM7XG4gICAgdGhpcy5yZWNvbXB1dGVNZXRyaWNzKCk7XG4gIH1cblxuICBwcml2YXRlIHVzZUF1dG9QbG90dGVyKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zYXZlLnVwZ3JhZGVzLmluY2x1ZGVzKCdhdXRvX3Bsb3R0ZXInKSB8fCB0aGlzLmF1dG9QbG90dGVyQ29vbGRvd24gPiAwLjEpIHJldHVybjtcbiAgICB0aGlzLnVubG9ja0F1ZGlvT25HZXN0dXJlKCk7XG4gICAgY29uc3QgbGV2ZWwgPSBMRVZFTFNbdGhpcy5sZXZlbEluZGV4XTtcblxuICAgIC8vIEZpbmQgd2hpY2hldmVyIGJhbmQgb3IgZ2FwIGhhcyB0aGUgbGFyZ2VzdCBlcnJvciBhbmQgbnVkZ2UgaXQgNTUlIGNsb3NlclxuICAgIGxldCBiZXN0VHlwZTogJ2JhbmQnIHwgJ2dhcCcgPSAnYmFuZCc7XG4gICAgbGV0IGJlc3RJZHggPSAwO1xuICAgIGxldCBtYXhFcnIgPSAtMTtcblxuICAgIHRoaXMubWV0cmljcy5iYW5kRXJyb3JzLmZvckVhY2goKGUsIGkpID0+IHtcbiAgICAgIGlmIChlID4gbWF4RXJyKSB7XG4gICAgICAgIG1heEVyciA9IGU7XG4gICAgICAgIGJlc3RUeXBlID0gJ2JhbmQnO1xuICAgICAgICBiZXN0SWR4ID0gaTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLm1ldHJpY3MuZ2FwRXJyb3JzLmZvckVhY2goKGUsIGkpID0+IHtcbiAgICAgIGlmIChlID4gbWF4RXJyKSB7XG4gICAgICAgIG1heEVyciA9IGU7XG4gICAgICAgIGJlc3RUeXBlID0gJ2dhcCc7XG4gICAgICAgIGJlc3RJZHggPSBpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgaWYgKGJlc3RUeXBlID09PSAnYmFuZCcpIHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IGxldmVsLmJhbmRzW2Jlc3RJZHhdLnRhcmdldERlbnNpdHk7XG4gICAgICBjb25zdCBjdXIgPSB0aGlzLm1vZGVsLmRlbnNpdGllc1tiZXN0SWR4XTtcbiAgICAgIHRoaXMubW9kZWwuZGVuc2l0aWVzW2Jlc3RJZHhdID0gY3VyICsgKHRhcmdldCAtIGN1cikgKiAwLjY7XG4gICAgICB0aGlzLmhpZ2hsaWdodCA9IHsgdHlwZTogJ2JhbmQnLCBpbmRleDogYmVzdElkeCB9O1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCB0YXJnZXQgPSBsZXZlbC5nYXBzW2Jlc3RJZHhdLnRhcmdldFdpZHRoO1xuICAgICAgY29uc3QgY3VyID0gdGhpcy5tb2RlbC5nYXBXaWR0aHNbYmVzdElkeF07XG4gICAgICB0aGlzLm1vZGVsLmdhcFdpZHRoc1tiZXN0SWR4XSA9IGN1ciArICh0YXJnZXQgLSBjdXIpICogMC42O1xuICAgICAgdGhpcy5oaWdobGlnaHQgPSB7IHR5cGU6ICdnYXAnLCBpbmRleDogYmVzdElkeCB9O1xuICAgIH1cblxuICAgIHRoaXMuYXV0b1Bsb3R0ZXJDb29sZG93biA9IDUuMDtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3N0YWJpbGl6ZScpO1xuICAgIHRoaXMucmVjb21wdXRlTWV0cmljcygpO1xuICAgIHRoaXMudWkuc3luY1NsaWRlclZhbHVlcyh0aGlzLm1vZGVsKTtcbiAgfVxuXG4gIHByaXZhdGUgYnV5VXBncmFkZShpZDogVXBncmFkZUlkKTogdm9pZCB7XG4gICAgY29uc3QgZGVmID0gVVBHUkFERVMuZmluZCgodSkgPT4gdS5pZCA9PT0gaWQpO1xuICAgIGlmICghZGVmKSByZXR1cm47XG4gICAgaWYgKHRoaXMuc2F2ZS51cGdyYWRlcy5pbmNsdWRlcyhpZCkgfHwgdGhpcy5zYXZlLmNyZWRpdHMgPCBkZWYuY29zdCkgcmV0dXJuO1xuICAgIHRoaXMuc2F2ZS5jcmVkaXRzIC09IGRlZi5jb3N0O1xuICAgIHRoaXMuc2F2ZS51cGdyYWRlcy5wdXNoKGlkKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2xvY2tpbicpO1xuICAgIHZvaWQgc2F2ZVN0YXRlKCdzdXBlcl9zYXR1cm5fc2F2ZV92MScsIHRoaXMuc2F2ZSk7XG4gIH1cblxuICBwdWJsaWMgc3VibWl0QW5hbHlzaXMoKTogdm9pZCB7XG4gICAgdGhpcy51bmxvY2tBdWRpb09uR2VzdHVyZSgpO1xuICAgIGNvbnN0IGxldmVsID0gTEVWRUxTW3RoaXMubGV2ZWxJbmRleF07XG4gICAgdGhpcy5yZWNvbXB1dGVNZXRyaWNzKCk7XG5cbiAgICBjb25zdCBwYXNzZWQgPSB0aGlzLm1ldHJpY3MuYWNjdXJhY3kgPj0gbGV2ZWwucGFzc1RocmVzaG9sZDtcbiAgICBsZXQgY3JlZGl0c0Vhcm5lZCA9IDA7XG5cbiAgICBpZiAocGFzc2VkKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdsZXZlbENvbXBsZXRlJztcbiAgICAgIGNvbnN0IHByZXZCZXN0ID0gdGhpcy5zYXZlLmJlc3RBY2N1cmFjeUJ5TGV2ZWxbbGV2ZWwuaWRdID8/IDA7XG4gICAgICBpZiAocHJldkJlc3QgPCBsZXZlbC5wYXNzVGhyZXNob2xkKSB7XG4gICAgICAgIGNyZWRpdHNFYXJuZWQgPSBsZXZlbC5jcmVkaXRSZXdhcmQ7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMubWV0cmljcy5hY2N1cmFjeSA+IHByZXZCZXN0ICsgMikge1xuICAgICAgICBjcmVkaXRzRWFybmVkID0gTWF0aC5yb3VuZChsZXZlbC5jcmVkaXRSZXdhcmQgKiAwLjM1KTtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMubWV0cmljcy5hY2N1cmFjeSA+IHByZXZCZXN0KSB7XG4gICAgICAgIHRoaXMuc2F2ZS5iZXN0QWNjdXJhY3lCeUxldmVsW2xldmVsLmlkXSA9IHRoaXMubWV0cmljcy5hY2N1cmFjeTtcbiAgICAgICAgdGhpcy5zYXZlLmJlc3RCYWRnZUJ5TGV2ZWxbbGV2ZWwuaWRdID0gdGhpcy5tZXRyaWNzLmJhZGdlVGllcjtcbiAgICAgIH1cblxuICAgICAgdGhpcy5zYXZlLmNyZWRpdHMgKz0gY3JlZGl0c0Vhcm5lZDtcbiAgICAgIGlmICh0aGlzLmxldmVsSW5kZXggKyAxID4gdGhpcy5zYXZlLnVubG9ja2VkTGV2ZWwgJiYgdGhpcy5sZXZlbEluZGV4ICsgMSA8IExFVkVMUy5sZW5ndGgpIHtcbiAgICAgICAgdGhpcy5zYXZlLnVubG9ja2VkTGV2ZWwgPSB0aGlzLmxldmVsSW5kZXggKyAxO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMubGV2ZWxJbmRleCA9PT0gMCkge1xuICAgICAgICB0aGlzLnNhdmUudHV0b3JpYWxDb21wbGV0ZWQgPSB0cnVlO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2ZhbmZhcmUnKTtcbiAgICAgIHZvaWQgc2F2ZVN0YXRlKCdzdXBlcl9zYXR1cm5fc2F2ZV92MScsIHRoaXMuc2F2ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICB9XG5cbiAgICB0aGlzLnVpLnNob3dMZXZlbFJlc3VsdChcbiAgICAgIGxldmVsLFxuICAgICAgdGhpcy5tZXRyaWNzLmFjY3VyYWN5LFxuICAgICAgdGhpcy5tZXRyaWNzLmJhZGdlVGllcixcbiAgICAgIHBhc3NlZCxcbiAgICAgIGNyZWRpdHNFYXJuZWQsXG4gICAgICB0aGlzLmxldmVsSW5kZXggKyAxIDwgTEVWRUxTLmxlbmd0aFxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZUF1ZGlvKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICB0aGlzLnVpLnNldEF1ZGlvTXV0ZWQobXV0ZWQpO1xuICAgIGlmICghbXV0ZWQgJiYgdGhpcy5hdWRpb0xvYWRlZCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIGZhZGVNczogMzAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlTWV0cmljcygpOiB2b2lkIHtcbiAgICBjb25zdCBsZXZlbCA9IExFVkVMU1t0aGlzLmxldmVsSW5kZXhdO1xuICAgIGNvbnN0IGhhc0ZpbHRlciA9IHRoaXMuc2F2ZS51cGdyYWRlcy5pbmNsdWRlcygnZHVzdF9maWx0ZXInKTtcbiAgICB0aGlzLm1ldHJpY3MgPSBldmFsdWF0ZVNpbXVsYXRpb24obGV2ZWwsIHRoaXMubW9kZWwsIHRoaXMuc3Rvcm0sIGhhc0ZpbHRlcik7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGxldmVsID0gTEVWRUxTW3RoaXMubGV2ZWxJbmRleF07XG5cbiAgICAvLyBBZHZhbmNlIG9yYml0YWwgdHJhbnNpdCBzbW9vdGhseSBhY3Jvc3MgdGhlIDU2LWRheSBjeWNsZSAofjE2IHNlY29uZHMgcGVyIGZ1bGwgdHJhbnNpdClcbiAgICB0aGlzLnRyYW5zaXREYXkgPSAodGhpcy50cmFuc2l0RGF5ICsgZHQgKiAzLjUpICUgVE9UQUxfREFZUztcblxuICAgIGlmICh0aGlzLmF1dG9QbG90dGVyQ29vbGRvd24gPiAwKSB7XG4gICAgICB0aGlzLmF1dG9QbG90dGVyQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLmF1dG9QbG90dGVyQ29vbGRvd24gLSBkdCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc3Rvcm0uZmlsdGVyQ29vbGRvd24gPiAwKSB7XG4gICAgICB0aGlzLnN0b3JtLmZpbHRlckNvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5zdG9ybS5maWx0ZXJDb29sZG93biAtIGR0KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiBsZXZlbC5oYXNEdXN0U3Rvcm1zKSB7XG4gICAgICBpZiAodGhpcy5zdG9ybS5hY3RpdmUpIHtcbiAgICAgICAgdGhpcy5zdG9ybS50aW1lUmVtYWluaW5nIC09IGR0O1xuICAgICAgICB0aGlzLnN0b3JtLnNlZWQgKz0gZHQgKiA0LjU7XG4gICAgICAgIGlmICh0aGlzLnN0b3JtLnRpbWVSZW1haW5pbmcgPD0gMCkge1xuICAgICAgICAgIHRoaXMuc3Rvcm0uYWN0aXZlID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy5zdG9ybS5pbnRlbnNpdHkgPSAwO1xuICAgICAgICAgIHRoaXMuc3Rvcm0uY29vbGRvd25SZW1haW5pbmcgPSBsZXZlbC5zdG9ybUludGVydmFsU2VjO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMucmVjb21wdXRlTWV0cmljcygpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zdG9ybS5jb29sZG93blJlbWFpbmluZyAtPSBkdDtcbiAgICAgICAgaWYgKHRoaXMuc3Rvcm0uY29vbGRvd25SZW1haW5pbmcgPD0gMCkge1xuICAgICAgICAgIHRoaXMudHJpZ2dlclN0b3JtKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBQdXNoIHN0YXRlIHRvIFBoYXNlciBvcmJpdGFsIHNjZW5lXG4gICAgdGhpcy5vcmJpdGFsU2NlbmUuc2V0UmVuZGVyU3RhdGUoe1xuICAgICAgbGV2ZWwsXG4gICAgICBtb2RlbDogdGhpcy5tb2RlbCxcbiAgICAgIHRyYW5zaXREYXk6IHRoaXMudHJhbnNpdERheSxcbiAgICAgIGFjY3VyYWN5OiB0aGlzLm1ldHJpY3MuYWNjdXJhY3ksXG4gICAgICBiYWRnZVRpZXI6IHRoaXMubWV0cmljcy5iYWRnZVRpZXIsXG4gICAgICBzdG9ybTogdGhpcy5zdG9ybSxcbiAgICAgIGhpZ2hsaWdodGVkQmFuZDogdGhpcy5oaWdobGlnaHQ/LnR5cGUgPT09ICdiYW5kJyA/IHRoaXMuaGlnaGxpZ2h0LmluZGV4IDogbnVsbCxcbiAgICAgIGhpZ2hsaWdodGVkR2FwOiB0aGlzLmhpZ2hsaWdodD8udHlwZSA9PT0gJ2dhcCcgPyB0aGlzLmhpZ2hsaWdodC5pbmRleCA6IG51bGwsXG4gICAgICBpc1RpdGxlOiB0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJ1xuICAgIH0pO1xuXG4gICAgLy8gVXBkYXRlIExpZ2h0IEN1cnZlIGNhbnZhcyArIE9ic2VydmF0b3J5IEhVRCB3aGVuIHBsYXlpbmdcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICd0aXRsZScpIHtcbiAgICAgIGNvbnN0IHNob3dUcmFjZXIgPVxuICAgICAgICB0aGlzLnNhdmUudXBncmFkZXMuaW5jbHVkZXMoJ2JhbmRfdHJhY2VyJykgfHwgdGhpcy5sZXZlbEluZGV4ID09PSAwO1xuICAgICAgdGhpcy5jaGFydC5yZW5kZXIoXG4gICAgICAgIGxldmVsLFxuICAgICAgICB0aGlzLm1ldHJpY3MsXG4gICAgICAgIHRoaXMudHJhbnNpdERheSxcbiAgICAgICAgdGhpcy5zdG9ybSxcbiAgICAgICAgdGhpcy5oaWdobGlnaHQsXG4gICAgICAgIHNob3dUcmFjZXJcbiAgICAgICk7XG4gICAgICB0aGlzLnVpLnVwZGF0ZUhVRChcbiAgICAgICAgbGV2ZWwsXG4gICAgICAgIHRoaXMubGV2ZWxJbmRleCxcbiAgICAgICAgdGhpcy5tZXRyaWNzLFxuICAgICAgICB0aGlzLnRyYW5zaXREYXksXG4gICAgICAgIHRoaXMuc3Rvcm0sXG4gICAgICAgIHRoaXMuc2F2ZSxcbiAgICAgICAgdGhpcy50dXRvcmlhbFN0ZXAsXG4gICAgICAgIHRoaXMuYXV0b1Bsb3R0ZXJDb29sZG93blxuICAgICAgKTtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydExvb3AoKTogdm9pZCB7XG4gICAgY29uc3QgdGljayA9IChub3c6IG51bWJlcikgPT4ge1xuICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbigobm93IC0gdGhpcy5sYXN0VGlja1RpbWUpIC8gMTAwMCwgMC4wNSk7XG4gICAgICB0aGlzLmxhc3RUaWNrVGltZSA9IG5vdztcbiAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICAgIH07XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93U3RhdGUoKTogdm9pZCB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlID0ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIGxldmVsSW5kZXg6IHRoaXMubGV2ZWxJbmRleCxcbiAgICAgIHNjb3JlOiBNYXRoLnJvdW5kKHRoaXMubWV0cmljcy5hY2N1cmFjeSAqIDEwKSxcbiAgICAgIGFjY3VyYWN5OiB0aGlzLm1ldHJpY3MuYWNjdXJhY3ksXG4gICAgICBjcmVkaXRzOiB0aGlzLnNhdmUuY3JlZGl0cyxcbiAgICAgIGJhZGdlVGllcjogdGhpcy5tZXRyaWNzLmJhZGdlVGllcixcbiAgICAgIHRyYW5zaXREYXk6IE1hdGgucm91bmQodGhpcy50cmFuc2l0RGF5ICogMTApIC8gMTAsXG4gICAgICBzdG9ybUFjdGl2ZTogdGhpcy5zdG9ybS5hY3RpdmUsXG4gICAgICB0dXRvcmlhbFN0ZXA6IHRoaXMudHV0b3JpYWxTdGVwLFxuICAgICAgcGxheWVyOiB0aGlzLm9yYml0YWxTY2VuZS5nZXRQbGFuZXRTY3JlZW5Qb3MoKVxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHtcbiAgICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgICAgbGV2ZWxJbmRleDogdGhpcy5sZXZlbEluZGV4LFxuICAgICAgICBzY29yZTogMCxcbiAgICAgICAgYWNjdXJhY3k6IDAsXG4gICAgICAgIGNyZWRpdHM6IDAsXG4gICAgICAgIGJhZGdlVGllcjogJ25vbmUnLFxuICAgICAgICB0cmFuc2l0RGF5OiB0aGlzLnRyYW5zaXREYXksXG4gICAgICAgIHN0b3JtQWN0aXZlOiBmYWxzZSxcbiAgICAgICAgdHV0b3JpYWxTdGVwOiAwLFxuICAgICAgICBwbGF5ZXI6IHsgeDogMCwgeTogMCB9XG4gICAgICB9LFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAoMSAvIDYwKSkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRNaXNzaW9uOiAoKSA9PiB0aGlzLnN0YXJ0TWlzc2lvbigpLFxuICAgICAgc2V0QmFuZERlbnNpdHk6IChpOiBudW1iZXIsIHY6IG51bWJlcikgPT4gdGhpcy5zZXRCYW5kRGVuc2l0eShpLCB2KSxcbiAgICAgIHNldEdhcFdpZHRoOiAoaTogbnVtYmVyLCB2OiBudW1iZXIpID0+IHRoaXMuc2V0R2FwV2lkdGgoaSwgdiksXG4gICAgICB0cmlnZ2VyU3Rvcm06ICgpID0+IHRoaXMudHJpZ2dlclN0b3JtKCksXG4gICAgICBzdGFiaWxpemVTdG9ybTogKCkgPT4gdGhpcy5zdGFiaWxpemVTdG9ybSgpLFxuICAgICAgc3VibWl0QW5hbHlzaXM6ICgpID0+IHRoaXMuc3VibWl0QW5hbHlzaXMoKSxcbiAgICAgIHNlbGVjdExldmVsOiAoaTogbnVtYmVyKSA9PiB0aGlzLnNlbGVjdExldmVsKGkpXG4gICAgfTtcbiAgfVxufVxuXG53aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcignRE9NQ29udGVudExvYWRlZCcsICgpID0+IHtcbiAgbmV3IFJpbmdEZWNvZGVyQXBwKCk7XG59KTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgQ29uY2VwdEJyaWVmaW5nLCBMZXZlbENvbmZpZywgVXBncmFkZURlZiB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVFM6IFJlY29yZDxzdHJpbmcsIENvbmNlcHRCcmllZmluZz4gPSB7XG4gIGxpZ2h0X2N1cnZlOiB7XG4gICAgaWQ6ICdsaWdodF9jdXJ2ZScsXG4gICAgZXllYnJvdzogJ0NvbmNlcHQgMSBcdTAwQjcgVHJhbnNpdCBQaG90b21ldHJ5JyxcbiAgICB0aXRsZTogJ1JlYWRpbmcgYSA1Ni1EYXkgU3RlbGxhciBFY2xpcHNlJyxcbiAgICBib2R5OlxuICAgICAgJ1doZW4gYSBnaWFudCByaW5nZWQgcGxhbmV0IHBhc3NlcyBpbiBmcm9udCBvZiBpdHMgc3RhciwgdGhlIHN0YXIgbG9va3MgZGltbWVyIGZyb20gRWFydGguIEEgPGI+bGlnaHQgY3VydmU8L2I+IGlzIGEgZ3JhcGggdGhhdCB0cmFja3MgdGhlIHN0YXJcXCdzIGJyaWdodG5lc3MgKDAlIHRvIDEwMCUpIGFjcm9zcyA1NiBkYXlzLiBEZWVwIGRpcHMgbWVhbiB0aGljayByaW5nIGR1c3QgaXMgYmxvY2tpbmcgc3RhcmxpZ2h0IScsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJzxiPlJlYWwtV29ybGQgQXN0cm9ub215OjwvYj4gSW4gMjAwNywgdGhlIFN1cGVyV0FTUCB0ZWxlc2NvcGUgc3VydmV5IHdhdGNoZWQgc3RhciBKMTQwNyBmbGlja2VyIHdpbGRseSBmb3IgNTYgc3RyYWlnaHQgZGF5c1x1MjAxNHJldmVhbGluZyBhIHJpbmcgc3lzdGVtIDIwMCB0aW1lcyB3aWRlciB0aGFuIFNhdHVyblxcJ3MhJ1xuICB9LFxuICBvcHRpY2FsX2RlbnNpdHk6IHtcbiAgICBpZDogJ29wdGljYWxfZGVuc2l0eScsXG4gICAgZXllYnJvdzogJ0NvbmNlcHQgMiBcdTAwQjcgT3B0aWNhbCBEZW5zaXR5JyxcbiAgICB0aXRsZTogJ0hvdyBUaGljayBBcmUgQWxpZW4gUmluZ3M/JyxcbiAgICBib2R5OlxuICAgICAgJzxiPk9wdGljYWwgZGVuc2l0eTwvYj4gbWVhc3VyZXMgaG93IG11Y2ggc3RhcmxpZ2h0IGEgcmluZyBiYW5kIGJsb2Nrcy4gQSB3aXNweSwgZHVzdHkgcmluZyAobG93IGRlbnNpdHkpIGxldHMgbW9zdCBzdGFybGlnaHQgcGFzcyB0aHJvdWdoLiBBIHBhY2tlZCwgZGVuc2UgcmluZyAoaGlnaCBkZW5zaXR5KSBjYXN0cyBhIGRlZXAgc2hhZG93IGFuZCBjcmVhdGVzIGEgc3RlZXAgZHJvcCBvbiB0aGUgbGlnaHQgY3VydmUuJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnPGI+RGV0ZWN0aXZlIFRpcDo8L2I+IFdhdGNoIHRoZSBnb2xkZW4gcmluZyBhcm91bmQgdGhlIHBsYW5ldCBhcyB5b3Ugc2xpZGUgT3B0aWNhbCBEZW5zaXR5XHUyMDE0ZGVuc2VyIHJpbmdzIGdsb3cgYnJpZ2h0ZXIgd2l0aCBkdXN0IGFuZCBwdWxsIHlvdXIgZ29sZGVuIG1vZGVsIGN1cnZlIGRlZXBlciEnXG4gIH0sXG4gIGV4b21vb25fZ2FwOiB7XG4gICAgaWQ6ICdleG9tb29uX2dhcCcsXG4gICAgZXllYnJvdzogJ0NvbmNlcHQgMyBcdTAwQjcgRXhvbW9vbiBHYXBzJyxcbiAgICB0aXRsZTogJ0hpZGRlbiBNb29ucyBDYXJ2ZSBDbGVhciBMYW5lcycsXG4gICAgYm9keTpcbiAgICAgICdXaHkgZG9lcyB0aGUgc3RhciBzdWRkZW5seSBicmlnaHRlbiBpbiB0aGUgbWlkZGxlIG9mIGEgZGFyayBlY2xpcHNlPyBBIGZvcm1pbmcgPGI+ZXhvbW9vbjwvYj4gYWN0cyBsaWtlIGEgY29zbWljIHNub3dwbG93LCBzd2VlcGluZyByaW5nIGR1c3Qgb3V0IG9mIGl0cyBvcmJpdCB0byBjYXJ2ZSBhIGNsZWFuIGdhcC4gU3RhcmxpZ2h0IHNoaW5lcyBzdHJhaWdodCB0aHJvdWdoIHRoYXQgZ2FwIScsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJzxiPlJlYWwtV29ybGQgRGlzY292ZXJ5OjwvYj4gQXN0cm9ub21lcnMgc3BvdHRlZCBhIGNyaXNwIGJyaWdodGVuaW5nIGluc2lkZSBKMTQwN2JcXCdzIGVjbGlwc2VcdTIwMTRzdHJvbmcgZXZpZGVuY2Ugb2YgYSBNYXJzLXRvLUVhcnRoLXNpemVkIGV4b21vb24gY2xlYXJpbmcgYSA0LW1pbGxpb24ta20gd2lkZSBsYW5lISdcbiAgfSxcbiAgbXVsdGlfYmFuZDoge1xuICAgIGlkOiAnbXVsdGlfYmFuZCcsXG4gICAgZXllYnJvdzogJ0NvbmNlcHQgNCBcdTAwQjcgQ29uY2VudHJpYyBSaW5nIEJhbmRzJyxcbiAgICB0aXRsZTogJ0RlY29kaW5nIExheWVyZWQgUHJvdG8tUmluZ3MnLFxuICAgIGJvZHk6XG4gICAgICAnQ29sb3NzYWwgcmluZyBzeXN0ZW1zIGhhdmUgbXVsdGlwbGUgY29uY2VudHJpYyB6b25lczogb3V0ZXIgcmluZ3MgY3Jvc3MgdGhlIHN0YXIgZmlyc3QgKG5lYXIgRGF5cyA0XHUyMDEzMTggYW5kIERheXMgMzhcdTIwMTM1MiksIHdoaWxlIGlubmVyIHJpbmdzIGNyb3NzIG5lYXIgdGhlIG1pZGRsZSBvZiB0aGUgZWNsaXBzZSAoRGF5cyAyMFx1MjAxMzM2KS4gTWF0Y2ggZWFjaCB6b25lIG9uZSBiYW5kIGF0IGEgdGltZSEnLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICc8Yj5PYnNlcnZhdG9yeSBXb3JrZmxvdzo8L2I+IFNjaWVudGlzdHMgYnJlYWsgY29tcGxleCBsaWdodCBjdXJ2ZXMgaW50byBpbm5lciwgbWlkZGxlLCBhbmQgb3V0ZXIgcmFkaWFsIHJpbmdzXHUyMDE0anVzdCBsaWtlIGRlY29kaW5nIHRyZWUgcmluZ3MgaW4gc3BhY2UuJ1xuICB9LFxuICBkdXN0X3N0b3Jtczoge1xuICAgIGlkOiAnZHVzdF9zdG9ybXMnLFxuICAgIGV5ZWJyb3c6ICdDb25jZXB0IDUgXHUwMEI3IFNpZ25hbCBOb2lzZSAmIER1c3QgU3Rvcm1zJyxcbiAgICB0aXRsZTogJ01pY3JvbWV0ZW9yaXRlIER1c3QgU3Rvcm1zJyxcbiAgICBib2R5OlxuICAgICAgJ1N3aXJsaW5nIDxiPm1pY3JvbWV0ZW9yaXRlIGR1c3Qgc3Rvcm1zPC9iPiBwZXJpb2RpY2FsbHkgc3dlZXAgYWNyb3NzIHRoZSBzdGFyIHN5c3RlbSwgYWRkaW5nIGppdHRlcnkgc3RhdGljIG5vaXNlIHRvIHlvdXIgdGVsZXNjb3BlXFwncyBsaWdodCBjdXJ2ZS4gUHJlc3MgPGI+RmlsdGVyIFN0b3JtPC9iPiB0byBlbmdhZ2UgeW91ciBvYnNlcnZhdG9yeVxcJ3Mgbm9pc2Ugc3RhYmlsaXplciBhbmQgcmVzdG9yZSBhIGNsZWFuIHNpZ25hbCEnLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICc8Yj5SZWFsLVdvcmxkIFdvcmtmbG93OjwvYj4gUmVhbCB0ZWxlc2NvcGVzIHVzZSBkaWdpdGFsIG5vaXNlIGZpbHRlcnMgYW5kIG11bHRpLW5pZ2h0IGNhbGlicmF0aW9uIHRvIHNlcGFyYXRlIHRydWUgcGxhbmV0YXJ5IHRyYW5zaXRzIGZyb20gYXRtb3NwaGVyaWMgb3IgY29zbWljIHN0YXRpYy4nXG4gIH0sXG4gIGoxNDA3Yl9maW5hbGU6IHtcbiAgICBpZDogJ2oxNDA3Yl9maW5hbGUnLFxuICAgIGV5ZWJyb3c6ICdGaW5hbCBNaXNzaW9uIFx1MDBCNyAxMjAtTWlsbGlvbi1rbSBEaXNrJyxcbiAgICB0aXRsZTogJ1RoZSBGdWxsIEoxNDA3YiBTdXBlci1TYXR1cm4gU3lzdGVtJyxcbiAgICBib2R5OlxuICAgICAgJ1lvdSBhcmUgcmVhZHkgdG8gcmVjb25zdHJ1Y3QgdGhlIGNvbXBsZXRlIDU2LWRheSBmbGlja2VyaW5nIGVjbGlwc2Ugb2YgPGI+SjE0MDdiPC9iPjogdGhyZWUgZ2lnYW50aWMgY29uY2VudHJpYyBnb2xkZW4gcmluZyBiYW5kcyBzcGFubmluZyAxMjAgbWlsbGlvbiBraWxvbWV0ZXJzLCBjYXJ2ZWQgYnkgdHdvIG9yYml0aW5nIGV4b21vb25zIHdoaWxlIGJhdHRsaW5nIG1pY3JvbWV0ZW9yaXRlIGR1c3Qgc3Rvcm1zLicsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJzxiPk1pbmQtQmxvd2luZyBTY2FsZTo8L2I+IElmIEoxNDA3YiByZXBsYWNlZCBTYXR1cm4gaW4gb3VyIFNvbGFyIFN5c3RlbSwgaXRzIHJpbmdzIHdvdWxkIHN0cmV0Y2ggd2lkZXIgdGhhbiB0aGUgZGlzdGFuY2UgZnJvbSB0aGUgU3VuIHRvIFZlbnVzIGFuZCBhcHBlYXIgbGFyZ2VyIHRoYW4gdGhlIGZ1bGwgTW9vbiBpbiBFYXJ0aFxcJ3Mgc2t5ISdcbiAgfVxufTtcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZX0lURU1TOiBBcnJheTx7IHRlcm06IHN0cmluZzsgZGVmaW5pdGlvbjogc3RyaW5nIH0+ID0gW1xuICB7XG4gICAgdGVybTogJ0xpZ2h0IEN1cnZlJyxcbiAgICBkZWZpbml0aW9uOiAnQSBncmFwaCBzaG93aW5nIGhvdyBhIHN0YXJcXCdzIGJyaWdodG5lc3MgY2hhbmdlcyBvdmVyIHRpbWUgYXMgcmluZ3Mgb3IgcGxhbmV0cyBjcm9zcyBpbiBmcm9udCBvZiBpdC4nXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnVHJhbnNpdCBQaG90b21ldHJ5JyxcbiAgICBkZWZpbml0aW9uOiAnTWVhc3VyaW5nIHRpbnkgZGlwcyBpbiBzdGFybGlnaHQgdG8gZGlzY292ZXIgcGxhbmV0cywgcmluZyBiYW5kcywgYW5kIG1vb25zIHRvbyBmYXIgYXdheSB0byBwaG90b2dyYXBoIGRpcmVjdGx5LidcbiAgfSxcbiAge1xuICAgIHRlcm06ICdPcHRpY2FsIERlbnNpdHknLFxuICAgIGRlZmluaXRpb246ICdIb3cgbXVjaCBsaWdodCBhIHJpbmcgYmFuZCBibG9ja3MuIDAlIGlzIGNvbXBsZXRlbHkgdHJhbnNwYXJlbnQ7IDEwMCUgYmxvY2tzIG5lYXJseSBhbGwgc3RhcmxpZ2h0LidcbiAgfSxcbiAge1xuICAgIHRlcm06ICdFeG9tb29uIEdhcCcsXG4gICAgZGVmaW5pdGlvbjogJ0EgY2xlYXJlZCBjaXJjdWxhciBsYW5lIGluc2lkZSBhIHJpbmcgc3lzdGVtIGNhcnZlZCBieSB0aGUgZ3Jhdml0eSBvZiBhIGZvcm1pbmcgbW9vbiwgY3JlYXRpbmcgYSBicmlnaHQgc3Bpa2UgZHVyaW5nIGFuIGVjbGlwc2UuJ1xuICB9LFxuICB7XG4gICAgdGVybTogJ0NpcmN1bXBsYW5ldGFyeSBEaXNrJyxcbiAgICBkZWZpbml0aW9uOiAnQSBnaWFudCBmbGF0IHBhbmNha2Ugb2YgZ2FzLCBpY2UsIGFuZCBkdXN0IG9yYml0aW5nIGEgeW91bmcgcGxhbmV0IHdoZXJlIHJpbmdzIGFuZCBtb29ucyBhcmUgYm9ybi4nXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnU2lnbmFsIE5vaXNlIChEdXN0IFN0b3JtKScsXG4gICAgZGVmaW5pdGlvbjogJ1JhbmRvbSBqaXR0ZXIgaW4gdGVsZXNjb3BlIGJyaWdodG5lc3MgcmVhZGluZ3MgY2F1c2VkIGJ5IHN3aXJsaW5nIGNvc21pYyBkdXN0IG9yIHNlbnNvciBpbnRlcmZlcmVuY2UuJ1xuICB9XG5dO1xuXG5leHBvcnQgY29uc3QgVVBHUkFERVM6IFVwZ3JhZGVEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAnYmFuZF90cmFjZXInLFxuICAgIG5hbWU6ICdCYW5kIEhpZ2hsaWdodCBUcmFjZXInLFxuICAgIGNvc3Q6IDQwLFxuICAgIGRlc2NyaXB0aW9uOiAnSGlnaGxpZ2h0cyB0aGUgZXhhY3QgZGF5cyBvbiB0aGUgbGlnaHQgY3VydmUgYWZmZWN0ZWQgYnkgd2hpY2hldmVyIHJpbmcgc2xpZGVyIHlvdSBhZGp1c3QuJ1xuICB9LFxuICB7XG4gICAgaWQ6ICdhdXRvX3Bsb3R0ZXInLFxuICAgIG5hbWU6ICdBdXRvLVBsb3R0ZXIgQXNzaXN0JyxcbiAgICBjb3N0OiA3MCxcbiAgICBkZXNjcmlwdGlvbjogJ1VubG9ja3MgdGhlIEF1dG8tUGxvdHRlciBidXR0b24gdG8gc2NhbiBhbmQgbnVkZ2UgeW91ciBtb3N0IG9mZi10YXJnZXQgcmluZyBzbGlkZXIgY2xvc2VyIHRvIHRoZSB0ZWxlc2NvcGUgZGF0YS4nXG4gIH0sXG4gIHtcbiAgICBpZDogJ2R1c3RfZmlsdGVyJyxcbiAgICBuYW1lOiAnQWRhcHRpdmUgRHVzdCBGaWx0ZXInLFxuICAgIGNvc3Q6IDkwLFxuICAgIGRlc2NyaXB0aW9uOiAnQ3V0cyBtaWNyb21ldGVvcml0ZSBkdXN0IHN0b3JtIG5vaXNlIGJ5IDYwJSBhbmQgcmVjaGFyZ2VzIHRoZSBGaWx0ZXIgU3Rvcm0gc3RhYmlsaXplciB0d2ljZSBhcyBmYXN0LidcbiAgfSxcbiAge1xuICAgIGlkOiAncHJlY2lzaW9uX2xvY2snLFxuICAgIG5hbWU6ICdQcmVjaXNpb24gRXJyb3IgUmVhZG91dCcsXG4gICAgY29zdDogMTEwLFxuICAgIGRlc2NyaXB0aW9uOiAnRGlzcGxheXMgbGl2ZSBtYXRjaCBpbmRpY2F0b3JzIChMT0NLIC8gQURKVVNUKSBvbiBldmVyeSByaW5nIGFuZCBleG9tb29uIHNsaWRlciBmb3IgQWNlLWxldmVsIGFjY3VyYWN5LidcbiAgfVxuXTtcblxuZXhwb3J0IGNvbnN0IExFVkVMUzogTGV2ZWxDb25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIHNob3J0TmFtZTogJ0wxOiBGaXJzdCBSaW5nJyxcbiAgICB0aXRsZTogJ01pc3Npb24gMTogU2luZ2xlIFJpbmcgJiBFeG9tb29uIEdhcCcsXG4gICAgc3VidGl0bGU6ICdUdXRvcmlhbCBcdTIwMTQgRGVjb2RlIHlvdXIgZmlyc3QgZ29sZGVuIHJpbmcgYmFuZCBhbmQgaGlkZGVuIGV4b21vb24gbGFuZS4nLFxuICAgIHBhc3NUaHJlc2hvbGQ6IDgyLFxuICAgIGltcGFjdFBhcmFtOiAwLjA4LFxuICAgIGhhc0R1c3RTdG9ybXM6IGZhbHNlLFxuICAgIHN0b3JtSW50ZXJ2YWxTZWM6IDk5OSxcbiAgICBzdG9ybUR1cmF0aW9uU2VjOiAwLFxuICAgIGJhbmRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbWFpbl9yaW5nJyxcbiAgICAgICAgbmFtZTogJ1ByaW1hcnkgR29sZGVuIFJpbmcnLFxuICAgICAgICBpbm5lclJhZGl1czogMC4yMixcbiAgICAgICAgb3V0ZXJSYWRpdXM6IDAuODgsXG4gICAgICAgIHRhcmdldERlbnNpdHk6IDAuNzIsXG4gICAgICAgIGluaXRpYWxEZW5zaXR5OiAwLjI1LFxuICAgICAgICBjb2xvckhleDogMHhmNmM0NTMsXG4gICAgICAgIHJpcHBsZUZyZXE6IDI2LFxuICAgICAgICByaXBwbGVBbXA6IDAuMDlcbiAgICAgIH1cbiAgICBdLFxuICAgIGdhcHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdnYXBfYWxwaGEnLFxuICAgICAgICBuYW1lOiAnRXhvbW9vbiBHYXAgQWxwaGEnLFxuICAgICAgICBjZW50ZXJSYWRpdXM6IDAuNTYsXG4gICAgICAgIG1heEhhbGZXaWR0aDogMC4xMixcbiAgICAgICAgdGFyZ2V0V2lkdGg6IDAuNjgsXG4gICAgICAgIGluaXRpYWxXaWR0aDogMC4xNSxcbiAgICAgICAgb3JiaXRTcGVlZDogMC43NVxuICAgICAgfVxuICAgIF0sXG4gICAgaW50cm9Db25jZXB0SWRzOiBbXSxcbiAgICBzY2llbmNlVGFrZWF3YXk6XG4gICAgICAnR3JlYXQgZGV0ZWN0aXZlIHdvcmshIE5vdGljZSBob3cgYSBzaW5nbGUgY2lyY3VsYXIgcmluZyBjcmVhdGVzIHN5bW1ldHJpYyBkaXBzIG9uIGJvdGggc2lkZXMgb2YgRGF5IDI4LCBhbmQgdGhlIG9yYml0aW5nIGV4b21vb24gY2FydmVzIHR3byBtYXRjaGluZyBicmlnaHQgc3Bpa2VzLicsXG4gICAgY3JlZGl0UmV3YXJkOiA1NVxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgc2hvcnROYW1lOiAnTDI6IFR3aW4gRGlzaycsXG4gICAgdGl0bGU6ICdNaXNzaW9uIDI6IFR3aW4tQmFuZCBQcm90by1EaXNrJyxcbiAgICBzdWJ0aXRsZTogJ0RlY29kZSBhbiBpbm5lciBkZW5zZSByaW5nIGFuZCBhIHdpZGUgb3V0ZXIgaGFsbyB3aXRoIG9uZSBleG9tb29uIGdhcC4nLFxuICAgIHBhc3NUaHJlc2hvbGQ6IDg1LFxuICAgIGltcGFjdFBhcmFtOiAwLjA2LFxuICAgIGhhc0R1c3RTdG9ybXM6IGZhbHNlLFxuICAgIHN0b3JtSW50ZXJ2YWxTZWM6IDk5OSxcbiAgICBzdG9ybUR1cmF0aW9uU2VjOiAwLFxuICAgIGJhbmRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnaW5uZXJfYmFuZCcsXG4gICAgICAgIG5hbWU6ICdJbm5lciBEZW5zZSBCZWx0JyxcbiAgICAgICAgaW5uZXJSYWRpdXM6IDAuMTgsXG4gICAgICAgIG91dGVyUmFkaXVzOiAwLjU0LFxuICAgICAgICB0YXJnZXREZW5zaXR5OiAwLjg0LFxuICAgICAgICBpbml0aWFsRGVuc2l0eTogMC4zNSxcbiAgICAgICAgY29sb3JIZXg6IDB4ZmZiMzQ3LFxuICAgICAgICByaXBwbGVGcmVxOiAzMixcbiAgICAgICAgcmlwcGxlQW1wOiAwLjA4XG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ291dGVyX2JhbmQnLFxuICAgICAgICBuYW1lOiAnT3V0ZXIgRHVzdHkgSGFsbycsXG4gICAgICAgIGlubmVyUmFkaXVzOiAwLjU2LFxuICAgICAgICBvdXRlclJhZGl1czogMC45NCxcbiAgICAgICAgdGFyZ2V0RGVuc2l0eTogMC40NCxcbiAgICAgICAgaW5pdGlhbERlbnNpdHk6IDAuNzUsXG4gICAgICAgIGNvbG9ySGV4OiAweGY2ZDM2NSxcbiAgICAgICAgcmlwcGxlRnJlcTogMjIsXG4gICAgICAgIHJpcHBsZUFtcDogMC4xMVxuICAgICAgfVxuICAgIF0sXG4gICAgZ2FwczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2dhcF9iZXRhJyxcbiAgICAgICAgbmFtZTogJ091dGVyIEV4b21vb24gTGFuZScsXG4gICAgICAgIGNlbnRlclJhZGl1czogMC43NCxcbiAgICAgICAgbWF4SGFsZldpZHRoOiAwLjExLFxuICAgICAgICB0YXJnZXRXaWR0aDogMC43NCxcbiAgICAgICAgaW5pdGlhbFdpZHRoOiAwLjIsXG4gICAgICAgIG9yYml0U3BlZWQ6IDAuNTVcbiAgICAgIH1cbiAgICBdLFxuICAgIGludHJvQ29uY2VwdElkczogWydtdWx0aV9iYW5kJ10sXG4gICAgc2NpZW5jZVRha2Vhd2F5OlxuICAgICAgJ1lvdSBkZWNvZGVkIGEgdHdvLXRpZXIgZGlzayEgT3V0ZXIgcmluZ3MgY2F1c2UgdGhlIGVhcmx5IGFuZCBsYXRlIGRpbW1pbmcgbmVhciBEYXlzIDJcdTIwMTMxNiBhbmQgNDBcdTIwMTM1NCwgd2hpbGUgaW5uZXIgcmluZ3MgZ292ZXJuIHRoZSBkZWVwIGVjbGlwc2UgY29yZSBuZWFyIERheSAyOC4nLFxuICAgIGNyZWRpdFJld2FyZDogNzVcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIHNob3J0TmFtZTogJ0wzOiBTdG9ybSBab25lJyxcbiAgICB0aXRsZTogJ01pc3Npb24gMzogRXhvbW9vbiBSZXNvbmFuY2UgJiBEdXN0IFN0b3JtcycsXG4gICAgc3VidGl0bGU6ICdGaWx0ZXIgc3VkZGVuIG1pY3JvbWV0ZW9yaXRlIGR1c3Qgc3Rvcm1zIHdoaWxlIGRlY29kaW5nIHR3aW4gZXhvbW9vbiBnYXBzLicsXG4gICAgcGFzc1RocmVzaG9sZDogODYsXG4gICAgaW1wYWN0UGFyYW06IDAuMDUsXG4gICAgaGFzRHVzdFN0b3JtczogdHJ1ZSxcbiAgICBzdG9ybUludGVydmFsU2VjOiAxMyxcbiAgICBzdG9ybUR1cmF0aW9uU2VjOiA3LjUsXG4gICAgYmFuZHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdpbm5lcl9jb3JlJyxcbiAgICAgICAgbmFtZTogJ0lubmVyIENvcmUgUmluZycsXG4gICAgICAgIGlubmVyUmFkaXVzOiAwLjE3LFxuICAgICAgICBvdXRlclJhZGl1czogMC41MixcbiAgICAgICAgdGFyZ2V0RGVuc2l0eTogMC43OCxcbiAgICAgICAgaW5pdGlhbERlbnNpdHk6IDAuMyxcbiAgICAgICAgY29sb3JIZXg6IDB4ZmZhNzNiLFxuICAgICAgICByaXBwbGVGcmVxOiAzNCxcbiAgICAgICAgcmlwcGxlQW1wOiAwLjFcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnb3V0ZXJfdmVpbCcsXG4gICAgICAgIG5hbWU6ICdPdXRlciBHb2xkZW4gVmVpbCcsXG4gICAgICAgIGlubmVyUmFkaXVzOiAwLjU0LFxuICAgICAgICBvdXRlclJhZGl1czogMC45NSxcbiAgICAgICAgdGFyZ2V0RGVuc2l0eTogMC41OCxcbiAgICAgICAgaW5pdGlhbERlbnNpdHk6IDAuMixcbiAgICAgICAgY29sb3JIZXg6IDB4ZjZjNDUzLFxuICAgICAgICByaXBwbGVGcmVxOiAyOCxcbiAgICAgICAgcmlwcGxlQW1wOiAwLjEyXG4gICAgICB9XG4gICAgXSxcbiAgICBnYXBzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZ2FwX2lubmVyJyxcbiAgICAgICAgbmFtZTogJ0lubmVyIE1vb24gR2FwJyxcbiAgICAgICAgY2VudGVyUmFkaXVzOiAwLjM2LFxuICAgICAgICBtYXhIYWxmV2lkdGg6IDAuMDk1LFxuICAgICAgICB0YXJnZXRXaWR0aDogMC42MixcbiAgICAgICAgaW5pdGlhbFdpZHRoOiAwLjEsXG4gICAgICAgIG9yYml0U3BlZWQ6IDEuMDVcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZ2FwX291dGVyJyxcbiAgICAgICAgbmFtZTogJ091dGVyIE1vb24gR2FwJyxcbiAgICAgICAgY2VudGVyUmFkaXVzOiAwLjc2LFxuICAgICAgICBtYXhIYWxmV2lkdGg6IDAuMTEsXG4gICAgICAgIHRhcmdldFdpZHRoOiAwLjgyLFxuICAgICAgICBpbml0aWFsV2lkdGg6IDAuMjUsXG4gICAgICAgIG9yYml0U3BlZWQ6IDAuNTJcbiAgICAgIH1cbiAgICBdLFxuICAgIGludHJvQ29uY2VwdElkczogWydkdXN0X3N0b3JtcyddLFxuICAgIHNjaWVuY2VUYWtlYXdheTpcbiAgICAgICdFeGNlbGxlbnQgc2lnbmFsIGZpbHRlcmluZyEgUmVhbCBleG9wbGFuZXQgYXN0cm9ub21lcnMgZGVhbCB3aXRoIHN0ZWxsYXIgZmxhcmVzIGFuZCBjb3NtaWMgZHVzdCBub2lzZSBldmVyeSBuaWdodFx1MjAxNHN0YWJpbGl6aW5nIHRoZSBkYXRhIHJldmVhbHMgdGhlIGhpZGRlbiBtb29ucy4nLFxuICAgIGNyZWRpdFJld2FyZDogOTVcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIHNob3J0TmFtZTogJ0w0OiBKMTQwN2IgRnVsbCcsXG4gICAgdGl0bGU6ICdNaXNzaW9uIDQ6IEZ1bGwgNTYtRGF5IEoxNDA3YiBTdXBlci1TYXR1cm4nLFxuICAgIHN1YnRpdGxlOiAnUmVjb25zdHJ1Y3QgdGhlIGljb25pYyAxMjAtbWlsbGlvbi1rbSAzLWJhbmQgcHJvdG8tcmluZyBzeXN0ZW0gJiB0d2luIGV4b21vb25zLicsXG4gICAgcGFzc1RocmVzaG9sZDogODgsXG4gICAgaW1wYWN0UGFyYW06IDAuMDQsXG4gICAgaGFzRHVzdFN0b3JtczogdHJ1ZSxcbiAgICBzdG9ybUludGVydmFsU2VjOiAxMSxcbiAgICBzdG9ybUR1cmF0aW9uU2VjOiA4LFxuICAgIGJhbmRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnajE0MDdfaW5uZXInLFxuICAgICAgICBuYW1lOiAnSW5uZXIgQ29yZSBEaXNrICgwXHUyMDEzNDBNIGttKScsXG4gICAgICAgIGlubmVyUmFkaXVzOiAwLjE2LFxuICAgICAgICBvdXRlclJhZGl1czogMC40MixcbiAgICAgICAgdGFyZ2V0RGVuc2l0eTogMC45LFxuICAgICAgICBpbml0aWFsRGVuc2l0eTogMC4zNSxcbiAgICAgICAgY29sb3JIZXg6IDB4ZmY5YTM2LFxuICAgICAgICByaXBwbGVGcmVxOiAzOCxcbiAgICAgICAgcmlwcGxlQW1wOiAwLjA5XG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2oxNDA3X21pZCcsXG4gICAgICAgIG5hbWU6ICdNaWQgR29sZGVuIEJlbHQgKDQwXHUyMDEzODBNIGttKScsXG4gICAgICAgIGlubmVyUmFkaXVzOiAwLjQzLFxuICAgICAgICBvdXRlclJhZGl1czogMC43MixcbiAgICAgICAgdGFyZ2V0RGVuc2l0eTogMC42NixcbiAgICAgICAgaW5pdGlhbERlbnNpdHk6IDAuMjIsXG4gICAgICAgIGNvbG9ySGV4OiAweGY2YzQ1MyxcbiAgICAgICAgcmlwcGxlRnJlcTogMzAsXG4gICAgICAgIHJpcHBsZUFtcDogMC4xM1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdqMTQwN19vdXRlcicsXG4gICAgICAgIG5hbWU6ICdPdXRlciAxMjBNLWttIEhhbG8nLFxuICAgICAgICBpbm5lclJhZGl1czogMC43MyxcbiAgICAgICAgb3V0ZXJSYWRpdXM6IDAuOTgsXG4gICAgICAgIHRhcmdldERlbnNpdHk6IDAuMzgsXG4gICAgICAgIGluaXRpYWxEZW5zaXR5OiAwLjcsXG4gICAgICAgIGNvbG9ySGV4OiAweGZmZTA4YSxcbiAgICAgICAgcmlwcGxlRnJlcTogMjQsXG4gICAgICAgIHJpcHBsZUFtcDogMC4xMVxuICAgICAgfVxuICAgIF0sXG4gICAgZ2FwczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2oxNDA3X2dhcF8xJyxcbiAgICAgICAgbmFtZTogJ0oxNDA3YiBNYWpvciBFeG9tb29uIEdhcCcsXG4gICAgICAgIGNlbnRlclJhZGl1czogMC41OCxcbiAgICAgICAgbWF4SGFsZldpZHRoOiAwLjEwNSxcbiAgICAgICAgdGFyZ2V0V2lkdGg6IDAuNzgsXG4gICAgICAgIGluaXRpYWxXaWR0aDogMC4xNSxcbiAgICAgICAgb3JiaXRTcGVlZDogMC43MlxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdqMTQwN19nYXBfMicsXG4gICAgICAgIG5hbWU6ICdPdXRlciBTaGVwaGVyZCBNb29uIExhbmUnLFxuICAgICAgICBjZW50ZXJSYWRpdXM6IDAuODUsXG4gICAgICAgIG1heEhhbGZXaWR0aDogMC4wODUsXG4gICAgICAgIHRhcmdldFdpZHRoOiAwLjU2LFxuICAgICAgICBpbml0aWFsV2lkdGg6IDAuMSxcbiAgICAgICAgb3JiaXRTcGVlZDogMC40NFxuICAgICAgfVxuICAgIF0sXG4gICAgaW50cm9Db25jZXB0SWRzOiBbJ2oxNDA3Yl9maW5hbGUnXSxcbiAgICBzY2llbmNlVGFrZWF3YXk6XG4gICAgICAnTWlzc2lvbiBhY2NvbXBsaXNoZWQhIFlvdSByZWNvbnN0cnVjdGVkIHRoZSBjb2xvc3NhbCBKMTQwN2Igc3VwZXItcmluZyBzeXN0ZW1cdTIwMTRvdmVyIDMwIGNvbmNlbnRyaWMgcmluZ3MgYW5kIDEyMCBtaWxsaW9uIGttIGFjcm9zc1x1MjAxNHVzaW5nIHRoZSBleGFjdCB0cmFuc2l0IHBob3RvbWV0cnkgcHJpbmNpcGxlcyBhc3Ryb25vbWVycyB1c2UgdG9kYXkuJyxcbiAgICBjcmVkaXRSZXdhcmQ6IDE0MFxuICB9XG5dO1xuIiwgImltcG9ydCB7XG4gIEJhZGdlVGllcixcbiAgRHVzdFN0b3JtU3RhdGUsXG4gIExldmVsQ29uZmlnLFxuICBQbGF5ZXJNb2RlbFN0YXRlLFxuICBTaW11bGF0aW9uTWV0cmljc1xufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFRPVEFMX0RBWVMgPSA1NjtcbmV4cG9ydCBjb25zdCBDVVJWRV9TQU1QTEVTID0gMTEzOyAvLyAwLjAgdG8gNTYuMCBpbiAwLjUtZGF5IGluY3JlbWVudHNcblxuZnVuY3Rpb24gY2xhbXAodjogbnVtYmVyLCBtaW46IG51bWJlciwgbWF4OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5tYXgobWluLCBNYXRoLm1pbihtYXgsIHYpKTtcbn1cblxuZnVuY3Rpb24gc21vb3Roc3RlcChlZGdlMDogbnVtYmVyLCBlZGdlMTogbnVtYmVyLCB4OiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCB0ID0gY2xhbXAoKHggLSBlZGdlMCkgLyBNYXRoLm1heCgxZS01LCBlZGdlMSAtIGVkZ2UwKSwgMCwgMSk7XG4gIHJldHVybiB0ICogdCAqICgzIC0gMiAqIHQpO1xufVxuXG4vKipcbiAqIENvbXB1dGVzIHRoZSBvcHRpY2FsIGRlcHRoICgwID0gY2xlYXIsIH4wLjk1ID0gbmVhcmx5IG9wYXF1ZSkgYXQgYSBnaXZlblxuICogbm9ybWFsaXplZCBkaXNrIHJhZGl1cyBgcmAgKDAgPSBwbGFuZXQgY2VudGVyLCAxLjAgPSBvdXRlciByaW5nIGVkZ2UpLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZXZhbHVhdGVPcHRpY2FsRGVwdGhBdFJhZGl1cyhcbiAgbGV2ZWw6IExldmVsQ29uZmlnLFxuICBkZW5zaXRpZXM6IG51bWJlcltdLFxuICBnYXBXaWR0aHM6IG51bWJlcltdLFxuICByOiBudW1iZXJcbik6IG51bWJlciB7XG4gIC8vIENlbnRyYWwgZ2FzIGdpYW50IHBsYW5ldCBjb3JlIGJsb2NrcyB+OTQlIG9mIHN0YXJsaWdodFxuICBpZiAociA8IDAuMTMpIHtcbiAgICByZXR1cm4gMC45NDtcbiAgfVxuXG4gIGxldCBkZXB0aCA9IDA7XG5cbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBsZXZlbC5iYW5kcy5sZW5ndGg7IGkrKykge1xuICAgIGNvbnN0IGJhbmQgPSBsZXZlbC5iYW5kc1tpXTtcbiAgICBjb25zdCBkZW5zaXR5ID0gY2xhbXAoZGVuc2l0aWVzW2ldID8/IGJhbmQuaW5pdGlhbERlbnNpdHksIDAsIDEpO1xuXG4gICAgY29uc3QgaW5uZXJGYWRlID0gc21vb3Roc3RlcChiYW5kLmlubmVyUmFkaXVzIC0gMC4wMjUsIGJhbmQuaW5uZXJSYWRpdXMgKyAwLjAyLCByKTtcbiAgICBjb25zdCBvdXRlckZhZGUgPSAxIC0gc21vb3Roc3RlcChiYW5kLm91dGVyUmFkaXVzIC0gMC4wMiwgYmFuZC5vdXRlclJhZGl1cyArIDAuMDI1LCByKTtcbiAgICBjb25zdCBtYXNrID0gaW5uZXJGYWRlICogb3V0ZXJGYWRlO1xuXG4gICAgaWYgKG1hc2sgPiAwLjAwMSkge1xuICAgICAgLy8gRmluZSBzdWItcmluZ2xldCBqYWdnZWRuZXNzIGdpdmVzIHRoZSBhdXRoZW50aWMgZmxpY2tlcmluZyBKMTQwN2IgZWNsaXBzZSB0ZXh0dXJlXG4gICAgICBjb25zdCByaXBwbGUgPVxuICAgICAgICAxICtcbiAgICAgICAgYmFuZC5yaXBwbGVBbXAgKiBNYXRoLnNpbihyICogYmFuZC5yaXBwbGVGcmVxICogTWF0aC5QSSAqIDIgKyBpICogMS43KSArXG4gICAgICAgIGJhbmQucmlwcGxlQW1wICogMC41NSAqIE1hdGguY29zKHIgKiBiYW5kLnJpcHBsZUZyZXEgKiAxLjkgKiBNYXRoLlBJICogMiArIDAuOSk7XG4gICAgICBjb25zdCBsb2NhbERlcHRoID0gY2xhbXAoZGVuc2l0eSAqIHJpcHBsZSwgMCwgMC45Nik7XG4gICAgICBkZXB0aCA9IE1hdGgubWF4KGRlcHRoLCBsb2NhbERlcHRoICogbWFzayk7XG4gICAgfVxuICB9XG5cbiAgLy8gRXhvbW9vbiBnYXBzIGNhcnZlIGNsZWFuIHRyYW5zcGFyZW50IGxhbmVzIHRocm91Z2ggdGhlIHJpbmcgZHVzdFxuICBmb3IgKGxldCBnID0gMDsgZyA8IGxldmVsLmdhcHMubGVuZ3RoOyBnKyspIHtcbiAgICBjb25zdCBnYXAgPSBsZXZlbC5nYXBzW2ddO1xuICAgIGNvbnN0IHdpZHRoTm9ybSA9IGNsYW1wKGdhcFdpZHRoc1tnXSA/PyBnYXAuaW5pdGlhbFdpZHRoLCAwLCAxKTtcbiAgICBjb25zdCBoYWxmV2lkdGggPSB3aWR0aE5vcm0gKiBnYXAubWF4SGFsZldpZHRoO1xuICAgIGlmIChoYWxmV2lkdGggPiAwLjAwNCkge1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguYWJzKHIgLSBnYXAuY2VudGVyUmFkaXVzKTtcbiAgICAgIGlmIChkaXN0IDwgaGFsZldpZHRoICsgMC4wMjIpIHtcbiAgICAgICAgY29uc3QgY2FydmUgPSAxIC0gc21vb3Roc3RlcChNYXRoLm1heCgwLjAwMSwgaGFsZldpZHRoIC0gMC4wMTYpLCBoYWxmV2lkdGggKyAwLjAyLCBkaXN0KTtcbiAgICAgICAgLy8gQW4gZXhvbW9vbiBjbGVhcnMgfjkzJSBvZiBkdXN0IGluc2lkZSBpdHMgZ2FwXG4gICAgICAgIGRlcHRoICo9IDEgLSAwLjkzICogY2FydmU7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIGNsYW1wKGRlcHRoLCAwLCAwLjk2KTtcbn1cblxuLyoqXG4gKiBNYXBzIGEgZGF5IGluIFswLCA1Nl0gdG8gdGhlIG5vcm1hbGl6ZWQgcmFkaXVzIGByYCB3aGVyZSB0aGUgc3RhciBzaXRzIGJlaGluZCB0aGUgcmluZyBkaXNrLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZGF5VG9EaXNrUmFkaXVzKGRheTogbnVtYmVyLCBpbXBhY3RQYXJhbTogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgeCA9ICgoZGF5IC0gVE9UQUxfREFZUyAvIDIpIC8gKFRPVEFMX0RBWVMgLyAyKSkgKiAxLjA2O1xuICByZXR1cm4gTWF0aC5oeXBvdCh4LCBpbXBhY3RQYXJhbSk7XG59XG5cbi8qKlxuICogR2VuZXJhdGVzIGEgZnVsbCA1Ni1kYXkgc3RhciBicmlnaHRuZXNzIGN1cnZlICh2YWx1ZXMgMC4uMTAwJSkuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlTGlnaHRDdXJ2ZShcbiAgbGV2ZWw6IExldmVsQ29uZmlnLFxuICBkZW5zaXRpZXM6IG51bWJlcltdLFxuICBnYXBXaWR0aHM6IG51bWJlcltdXG4pOiBudW1iZXJbXSB7XG4gIGNvbnN0IGN1cnZlID0gbmV3IEFycmF5PG51bWJlcj4oQ1VSVkVfU0FNUExFUyk7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgQ1VSVkVfU0FNUExFUzsgaSsrKSB7XG4gICAgY29uc3QgZGF5ID0gKGkgLyAoQ1VSVkVfU0FNUExFUyAtIDEpKSAqIFRPVEFMX0RBWVM7XG4gICAgY29uc3QgciA9IGRheVRvRGlza1JhZGl1cyhkYXksIGxldmVsLmltcGFjdFBhcmFtKTtcbiAgICBjb25zdCB0YXUgPSBldmFsdWF0ZU9wdGljYWxEZXB0aEF0UmFkaXVzKGxldmVsLCBkZW5zaXRpZXMsIGdhcFdpZHRocywgcik7XG4gICAgY3VydmVbaV0gPSBjbGFtcCgoMSAtIHRhdSkgKiAxMDAsIDQsIDEwMCk7XG4gIH1cbiAgcmV0dXJuIGN1cnZlO1xufVxuXG4vKipcbiAqIERldGVybWluaXN0aWMgcHNldWRvLW5vaXNlIGZvciBtaWNyb21ldGVvcml0ZSBkdXN0IHN0b3Jtcy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGFwcGx5U3Rvcm1Ob2lzZShcbiAgY2xlYW5DdXJ2ZTogbnVtYmVyW10sXG4gIHN0b3JtOiBEdXN0U3Rvcm1TdGF0ZSxcbiAgaGFzQWRhcHRpdmVGaWx0ZXI6IGJvb2xlYW5cbik6IG51bWJlcltdIHtcbiAgaWYgKCFzdG9ybS5hY3RpdmUgfHwgc3Rvcm0uaW50ZW5zaXR5IDw9IDAuMDEpIHtcbiAgICByZXR1cm4gY2xlYW5DdXJ2ZS5zbGljZSgpO1xuICB9XG4gIGNvbnN0IGFtcCA9IChoYXNBZGFwdGl2ZUZpbHRlciA/IDcuNSA6IDE5LjUpICogc3Rvcm0uaW50ZW5zaXR5O1xuICBjb25zdCBvdXQgPSBuZXcgQXJyYXk8bnVtYmVyPihjbGVhbkN1cnZlLmxlbmd0aCk7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgY2xlYW5DdXJ2ZS5sZW5ndGg7IGkrKykge1xuICAgIGNvbnN0IHBoYXNlID0gaSAqIDEuMzcgKyBzdG9ybS5zZWVkICogMTMuNztcbiAgICBjb25zdCBqaXR0ZXIgPVxuICAgICAgTWF0aC5zaW4ocGhhc2UpICogMC41NSArXG4gICAgICBNYXRoLmNvcyhwaGFzZSAqIDIuMzEgKyBzdG9ybS5zZWVkICogNy4xKSAqIDAuMyArXG4gICAgICBNYXRoLnNpbihwaGFzZSAqIDQuNzMgLSBzdG9ybS5zZWVkICogMy4zKSAqIDAuMTU7XG4gICAgb3V0W2ldID0gY2xhbXAoY2xlYW5DdXJ2ZVtpXSArIGppdHRlciAqIGFtcCwgMywgMTAwKTtcbiAgfVxuICByZXR1cm4gb3V0O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0QmFkZ2VUaWVyKGFjY3VyYWN5OiBudW1iZXIpOiBCYWRnZVRpZXIge1xuICBpZiAoYWNjdXJhY3kgPj0gOTcuNSkgcmV0dXJuICdhY2UnO1xuICBpZiAoYWNjdXJhY3kgPj0gOTMuNSkgcmV0dXJuICdnb2xkJztcbiAgaWYgKGFjY3VyYWN5ID49IDg3LjUpIHJldHVybiAnc2lsdmVyJztcbiAgaWYgKGFjY3VyYWN5ID49IDc4LjApIHJldHVybiAnYnJvbnplJztcbiAgcmV0dXJuICdub25lJztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldEJhZGdlTGFiZWwodGllcjogQmFkZ2VUaWVyKTogc3RyaW5nIHtcbiAgc3dpdGNoICh0aWVyKSB7XG4gICAgY2FzZSAnYWNlJzpcbiAgICAgIHJldHVybiAnQXN0cm9ub21lciBBY2UnO1xuICAgIGNhc2UgJ2dvbGQnOlxuICAgICAgcmV0dXJuICdHb2xkIEJhZGdlJztcbiAgICBjYXNlICdzaWx2ZXInOlxuICAgICAgcmV0dXJuICdTaWx2ZXIgQmFkZ2UnO1xuICAgIGNhc2UgJ2Jyb256ZSc6XG4gICAgICByZXR1cm4gJ0Jyb256ZSBCYWRnZSc7XG4gICAgZGVmYXVsdDpcbiAgICAgIHJldHVybiAnQ2FsaWJyYXRpbmcnO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZVNpbXVsYXRpb24oXG4gIGxldmVsOiBMZXZlbENvbmZpZyxcbiAgbW9kZWw6IFBsYXllck1vZGVsU3RhdGUsXG4gIHN0b3JtOiBEdXN0U3Rvcm1TdGF0ZSxcbiAgaGFzQWRhcHRpdmVGaWx0ZXI6IGJvb2xlYW5cbik6IFNpbXVsYXRpb25NZXRyaWNzIHtcbiAgY29uc3QgdGFyZ2V0RGVuc2l0aWVzID0gbGV2ZWwuYmFuZHMubWFwKChiKSA9PiBiLnRhcmdldERlbnNpdHkpO1xuICBjb25zdCB0YXJnZXRHYXBzID0gbGV2ZWwuZ2Fwcy5tYXAoKGcpID0+IGcudGFyZ2V0V2lkdGgpO1xuXG4gIGNvbnN0IHRhcmdldEN1cnZlID0gY29tcHV0ZUxpZ2h0Q3VydmUobGV2ZWwsIHRhcmdldERlbnNpdGllcywgdGFyZ2V0R2Fwcyk7XG4gIGNvbnN0IG9ic2VydmVkQ3VydmUgPSBhcHBseVN0b3JtTm9pc2UodGFyZ2V0Q3VydmUsIHN0b3JtLCBoYXNBZGFwdGl2ZUZpbHRlcik7XG4gIGNvbnN0IG1vZGVsQ3VydmUgPSBjb21wdXRlTGlnaHRDdXJ2ZShsZXZlbCwgbW9kZWwuZGVuc2l0aWVzLCBtb2RlbC5nYXBXaWR0aHMpO1xuXG4gIC8vIE1lYW4gYWJzb2x1dGUgYnJpZ2h0bmVzcyBlcnJvciBhY3Jvc3MgdGhlIDU2LWRheSB0cmFuc2l0XG4gIGxldCBzdW1BYnNFcnIgPSAwO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IENVUlZFX1NBTVBMRVM7IGkrKykge1xuICAgIHN1bUFic0VyciArPSBNYXRoLmFicyh0YXJnZXRDdXJ2ZVtpXSAtIG1vZGVsQ3VydmVbaV0pO1xuICB9XG4gIGNvbnN0IG1lYW5FcnIgPSBzdW1BYnNFcnIgLyBDVVJWRV9TQU1QTEVTO1xuICAvLyBTY2FsZSBzbyAwIGVycm9yID0gMTAwJSwgMzUlIG1lYW4gYnJpZ2h0bmVzcyBlcnJvciA9IDAlXG4gIGNvbnN0IGN1cnZlQWNjdXJhY3kgPSBjbGFtcCgxMDAgLSBtZWFuRXJyICogMi42NSwgMCwgMTAwKTtcblxuICBjb25zdCBiYW5kRXJyb3JzID0gbGV2ZWwuYmFuZHMubWFwKChiLCBpKSA9PlxuICAgIE1hdGguYWJzKChtb2RlbC5kZW5zaXRpZXNbaV0gPz8gYi5pbml0aWFsRGVuc2l0eSkgLSBiLnRhcmdldERlbnNpdHkpXG4gICk7XG4gIGNvbnN0IGdhcEVycm9ycyA9IGxldmVsLmdhcHMubWFwKChnLCBpKSA9PlxuICAgIE1hdGguYWJzKChtb2RlbC5nYXBXaWR0aHNbaV0gPz8gZy5pbml0aWFsV2lkdGgpIC0gZy50YXJnZXRXaWR0aClcbiAgKTtcblxuICAvLyBCbGVuZCBjdXJ2ZSBtYXRjaCAoNzUlKSB3aXRoIGRpcmVjdCBwYXJhbWV0ZXIgcHJlY2lzaW9uICgyNSUpIGZvciBmYWlyIHNjb3JpbmdcbiAgY29uc3QgYWxsUGFyYW1FcnJvcnMgPSBbLi4uYmFuZEVycm9ycywgLi4uZ2FwRXJyb3JzXTtcbiAgY29uc3QgYXZnUGFyYW1FcnIgPVxuICAgIGFsbFBhcmFtRXJyb3JzLmxlbmd0aCA+IDBcbiAgICAgID8gYWxsUGFyYW1FcnJvcnMucmVkdWNlKChhLCBiKSA9PiBhICsgYiwgMCkgLyBhbGxQYXJhbUVycm9ycy5sZW5ndGhcbiAgICAgIDogMDtcbiAgY29uc3QgcGFyYW1BY2N1cmFjeSA9IGNsYW1wKDEwMCAtIGF2Z1BhcmFtRXJyICogMTIwLCAwLCAxMDApO1xuICBjb25zdCBhY2N1cmFjeSA9IE1hdGgucm91bmQoKGN1cnZlQWNjdXJhY3kgKiAwLjc1ICsgcGFyYW1BY2N1cmFjeSAqIDAuMjUpICogMTApIC8gMTA7XG5cbiAgcmV0dXJuIHtcbiAgICB0YXJnZXRDdXJ2ZSxcbiAgICBvYnNlcnZlZEN1cnZlLFxuICAgIG1vZGVsQ3VydmUsXG4gICAgYWNjdXJhY3ksXG4gICAgYmFuZEVycm9ycyxcbiAgICBnYXBFcnJvcnMsXG4gICAgYmFkZ2VUaWVyOiBnZXRCYWRnZVRpZXIoYWNjdXJhY3kpXG4gIH07XG59XG5cbi8qKlxuICogUmV0dXJucyB0aGUgZGF5IHJhbmdlcyBbc3RhcnREYXksIGVuZERheV0gYWZmZWN0ZWQgYnkgYSByYWRpYWwgaW50ZXJ2YWwgW3JJbm5lciwgck91dGVyXS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdldEFmZmVjdGVkRGF5SW5kaWNlcyhcbiAgaW1wYWN0UGFyYW06IG51bWJlcixcbiAgcklubmVyOiBudW1iZXIsXG4gIHJPdXRlcjogbnVtYmVyXG4pOiBib29sZWFuW10ge1xuICBjb25zdCBmbGFncyA9IG5ldyBBcnJheTxib29sZWFuPihDVVJWRV9TQU1QTEVTKTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBDVVJWRV9TQU1QTEVTOyBpKyspIHtcbiAgICBjb25zdCBkYXkgPSAoaSAvIChDVVJWRV9TQU1QTEVTIC0gMSkpICogVE9UQUxfREFZUztcbiAgICBjb25zdCByID0gZGF5VG9EaXNrUmFkaXVzKGRheSwgaW1wYWN0UGFyYW0pO1xuICAgIGZsYWdzW2ldID0gciA+PSBySW5uZXIgJiYgciA8PSByT3V0ZXI7XG4gIH1cbiAgcmV0dXJuIGZsYWdzO1xufVxuIiwgImltcG9ydCB7IENVUlZFX1NBTVBMRVMsIFRPVEFMX0RBWVMsIGdldEFmZmVjdGVkRGF5SW5kaWNlcyB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBEdXN0U3Rvcm1TdGF0ZSwgTGV2ZWxDb25maWcsIFNpbXVsYXRpb25NZXRyaWNzIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ2hhcnRIaWdobGlnaHQge1xuICB0eXBlOiAnYmFuZCcgfCAnZ2FwJztcbiAgaW5kZXg6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIExpZ2h0Q3VydmVDaGFydCB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuICBwcml2YXRlIGNzc1dpZHRoID0gNDAwO1xuICBwcml2YXRlIGNzc0hlaWdodCA9IDE2MDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGluaXRpYWxpemUgMkQgY29udGV4dCBmb3IgbGlnaHQgY3VydmUgY2hhcnQnKTtcbiAgICB9XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gICAgdGhpcy5yZXNpemUoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IHcgPSBNYXRoLm1heCgyMjAsIE1hdGguZmxvb3IocmVjdC53aWR0aCkpO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCg5NiwgTWF0aC5mbG9vcihyZWN0LmhlaWdodCkpO1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuXG4gICAgaWYgKHcgPT09IHRoaXMuY3NzV2lkdGggJiYgaCA9PT0gdGhpcy5jc3NIZWlnaHQgJiYgZHByID09PSB0aGlzLmRwcikge1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmNzc1dpZHRoID0gdztcbiAgICB0aGlzLmNzc0hlaWdodCA9IGg7XG4gICAgdGhpcy5kcHIgPSBkcHI7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLmZsb29yKHcgKiBkcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGguZmxvb3IoaCAqIGRwcik7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKFxuICAgIGxldmVsOiBMZXZlbENvbmZpZyxcbiAgICBtZXRyaWNzOiBTaW11bGF0aW9uTWV0cmljcyxcbiAgICB0cmFuc2l0RGF5OiBudW1iZXIsXG4gICAgc3Rvcm06IER1c3RTdG9ybVN0YXRlLFxuICAgIGhpZ2hsaWdodDogQ2hhcnRIaWdobGlnaHQgfCBudWxsLFxuICAgIHNob3dCYW5kVHJhY2VyOiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIHRoaXMucmVzaXplKCk7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgdyA9IHRoaXMuY3NzV2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuY3NzSGVpZ2h0O1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUodGhpcy5kcHIsIHRoaXMuZHByKTtcblxuICAgIC8vIENsZWFyIGJhY2tncm91bmRcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwNTA5MTYnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIFBsb3QgYXJlYSBtYXJnaW5zIGZvciBwcmVjaXNpb24gYXhlc1xuICAgIGNvbnN0IHBhZEwgPSA0MjtcbiAgICBjb25zdCBwYWRSID0gMTQ7XG4gICAgY29uc3QgcGFkVCA9IDEyO1xuICAgIGNvbnN0IHBhZEIgPSAyNDtcbiAgICBjb25zdCBwbG90VyA9IE1hdGgubWF4KDgwLCB3IC0gcGFkTCAtIHBhZFIpO1xuICAgIGNvbnN0IHBsb3RIID0gTWF0aC5tYXgoNDAsIGggLSBwYWRUIC0gcGFkQik7XG5cbiAgICBjb25zdCB4Rm9ySW5kZXggPSAoaWR4OiBudW1iZXIpOiBudW1iZXIgPT5cbiAgICAgIHBhZEwgKyAoaWR4IC8gKENVUlZFX1NBTVBMRVMgLSAxKSkgKiBwbG90VztcbiAgICBjb25zdCB4Rm9yRGF5ID0gKGRheTogbnVtYmVyKTogbnVtYmVyID0+XG4gICAgICBwYWRMICsgKGRheSAvIFRPVEFMX0RBWVMpICogcGxvdFc7XG4gICAgY29uc3QgeUZvckJyaWdodG5lc3MgPSAocGN0OiBudW1iZXIpOiBudW1iZXIgPT5cbiAgICAgIHBhZFQgKyAoMSAtIHBjdCAvIDEwMCkgKiBwbG90SDtcblxuICAgIC8vIE9wdGlvbmFsIEJhbmQvR2FwIEhpZ2hsaWdodCBUcmFjZXIgem9uZVxuICAgIGlmIChzaG93QmFuZFRyYWNlciAmJiBoaWdobGlnaHQpIHtcbiAgICAgIGxldCByTWluID0gMDtcbiAgICAgIGxldCByTWF4ID0gMDtcbiAgICAgIGxldCBmaWxsID0gJ3JnYmEoMjQ2LCAxOTYsIDgzLCAwLjE0KSc7XG4gICAgICBpZiAoaGlnaGxpZ2h0LnR5cGUgPT09ICdiYW5kJyAmJiBsZXZlbC5iYW5kc1toaWdobGlnaHQuaW5kZXhdKSB7XG4gICAgICAgIGNvbnN0IGIgPSBsZXZlbC5iYW5kc1toaWdobGlnaHQuaW5kZXhdO1xuICAgICAgICByTWluID0gYi5pbm5lclJhZGl1cztcbiAgICAgICAgck1heCA9IGIub3V0ZXJSYWRpdXM7XG4gICAgICB9IGVsc2UgaWYgKGhpZ2hsaWdodC50eXBlID09PSAnZ2FwJyAmJiBsZXZlbC5nYXBzW2hpZ2hsaWdodC5pbmRleF0pIHtcbiAgICAgICAgY29uc3QgZyA9IGxldmVsLmdhcHNbaGlnaGxpZ2h0LmluZGV4XTtcbiAgICAgICAgck1pbiA9IE1hdGgubWF4KDAuMTIsIGcuY2VudGVyUmFkaXVzIC0gZy5tYXhIYWxmV2lkdGgpO1xuICAgICAgICByTWF4ID0gTWF0aC5taW4oMS4wLCBnLmNlbnRlclJhZGl1cyArIGcubWF4SGFsZldpZHRoKTtcbiAgICAgICAgZmlsbCA9ICdyZ2JhKDkyLCAyMjUsIDI1NSwgMC4xNiknO1xuICAgICAgfVxuICAgICAgY29uc3QgZmxhZ3MgPSBnZXRBZmZlY3RlZERheUluZGljZXMobGV2ZWwuaW1wYWN0UGFyYW0sIHJNaW4sIHJNYXgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGZpbGw7XG4gICAgICBjb25zdCBzdGVwVyA9IHBsb3RXIC8gKENVUlZFX1NBTVBMRVMgLSAxKSArIDAuODtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgQ1VSVkVfU0FNUExFUzsgaSsrKSB7XG4gICAgICAgIGlmIChmbGFnc1tpXSkge1xuICAgICAgICAgIGN0eC5maWxsUmVjdCh4Rm9ySW5kZXgoaSkgLSBzdGVwVyAqIDAuNSwgcGFkVCwgc3RlcFcsIHBsb3RIKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEhvcml6b250YWwgYnJpZ2h0bmVzcyBtYXJrZXJzICgxMDAlLCA3NSUsIDUwJSwgMjUlLCAwJSlcbiAgICBjdHguZm9udCA9ICcxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjb25zdCB5VGlja3MgPSBbMTAwLCA3NSwgNTAsIDI1LCAwXTtcbiAgICBmb3IgKGNvbnN0IHZhbCBvZiB5VGlja3MpIHtcbiAgICAgIGNvbnN0IHkgPSB5Rm9yQnJpZ2h0bmVzcyh2YWwpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gdmFsID09PSAxMDAgPyAncmdiYSg5MiwgMjI1LCAyNTUsIDAuMjUpJyA6ICdyZ2JhKDEzMCwgMTYwLCAyMTAsIDAuMTQpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSB2YWwgPT09IDEwMCA/IDEuMiA6IDE7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHBhZEwsIHkpO1xuICAgICAgY3R4LmxpbmVUbyhwYWRMICsgcGxvdFcsIHkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gdmFsID09PSAxMDAgPyAnIzhiZThmZicgOiAnIzdmOTNiYSc7XG4gICAgICBjdHguZmlsbFRleHQoYCR7dmFsfSVgLCBwYWRMIC0gNiwgeSk7XG4gICAgfVxuXG4gICAgLy8gVmVydGljYWwgZGF5IG1hcmtlcnMgKDAsIDE0LCAyOCwgNDIsIDU2KVxuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ3RvcCc7XG4gICAgY29uc3QgZGF5VGlja3MgPSBbMCwgMTQsIDI4LCA0MiwgNTZdO1xuICAgIGZvciAoY29uc3QgZCBvZiBkYXlUaWNrcykge1xuICAgICAgY29uc3QgeCA9IHhGb3JEYXkoZCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBkID09PSAyOCA/ICdyZ2JhKDI0NiwgMTk2LCA4MywgMC4yNiknIDogJ3JnYmEoMTMwLCAxNjAsIDIxMCwgMC4xMiknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHgsIHBhZFQpO1xuICAgICAgY3R4LmxpbmVUbyh4LCBwYWRUICsgcGxvdEgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gZCA9PT0gMjggPyAnI2Y2YzQ1MycgOiAnIzdmOTNiYSc7XG4gICAgICBjdHguZmlsbFRleHQoYEQke2R9YCwgeCwgcGFkVCArIHBsb3RIICsgNSk7XG4gICAgfVxuXG4gICAgLy8gU2hhZGVkIG1pc21hdGNoIGJhbmQgYmV0d2VlbiBvYnNlcnZlZCBhbmQgbW9kZWwgY3VydmVzXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgQ1VSVkVfU0FNUExFUzsgaSsrKSB7XG4gICAgICBjb25zdCB4ID0geEZvckluZGV4KGkpO1xuICAgICAgY29uc3QgeSA9IHlGb3JCcmlnaHRuZXNzKG1ldHJpY3Mub2JzZXJ2ZWRDdXJ2ZVtpXSk7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IENVUlZFX1NBTVBMRVMgLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgeCA9IHhGb3JJbmRleChpKTtcbiAgICAgIGNvbnN0IHkgPSB5Rm9yQnJpZ2h0bmVzcyhtZXRyaWNzLm1vZGVsQ3VydmVbaV0pO1xuICAgICAgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsU3R5bGUgPVxuICAgICAgbWV0cmljcy5hY2N1cmFjeSA+PSBsZXZlbC5wYXNzVGhyZXNob2xkXG4gICAgICAgID8gJ3JnYmEoOTIsIDI0MiwgMTYyLCAwLjEyKSdcbiAgICAgICAgOiAncmdiYSgyNTUsIDEzMCwgNzAsIDAuMTQpJztcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gT2JzZXJ2ZWQgdGVsZXNjb3BlIGxpZ2h0IGN1cnZlIChlbGVjdHJpYyBjeWFuKVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3Rvcm0uYWN0aXZlID8gJ3JnYmEoMjU1LCAxNjAsIDk2LCAwLjkyKScgOiAnIzVjZTFmZic7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuMTtcbiAgICBjdHgubGluZUpvaW4gPSAncm91bmQnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IENVUlZFX1NBTVBMRVM7IGkrKykge1xuICAgICAgY29uc3QgeCA9IHhGb3JJbmRleChpKTtcbiAgICAgIGNvbnN0IHkgPSB5Rm9yQnJpZ2h0bmVzcyhtZXRyaWNzLm9ic2VydmVkQ3VydmVbaV0pO1xuICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gUGxheWVyIHJpbmcgbW9kZWwgbGlnaHQgY3VydmUgKHJhZGlhbnQgZ29sZClcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZjZjNDUzJztcbiAgICBjdHgubGluZVdpZHRoID0gMi40O1xuICAgIGN0eC5saW5lSm9pbiA9ICdyb3VuZCc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgQ1VSVkVfU0FNUExFUzsgaSsrKSB7XG4gICAgICBjb25zdCB4ID0geEZvckluZGV4KGkpO1xuICAgICAgY29uc3QgeSA9IHlGb3JCcmlnaHRuZXNzKG1ldHJpY3MubW9kZWxDdXJ2ZVtpXSk7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBMaXZlIHZlcnRpY2FsIHRyYW5zaXQgc2NhbmhlYWQgc3luY2VkIHRvIG9yYml0YWwgc2ltdWxhdGlvbiBkYXlcbiAgICBjb25zdCBzY2FuWCA9IHhGb3JEYXkodHJhbnNpdERheSk7XG4gICAgY29uc3Qgc2FtcGxlSWR4ID0gTWF0aC5taW4oXG4gICAgICBDVVJWRV9TQU1QTEVTIC0gMSxcbiAgICAgIE1hdGgubWF4KDAsIE1hdGgucm91bmQoKHRyYW5zaXREYXkgLyBUT1RBTF9EQVlTKSAqIChDVVJWRV9TQU1QTEVTIC0gMSkpKVxuICAgICk7XG4gICAgY29uc3Qgc2NhblkgPSB5Rm9yQnJpZ2h0bmVzcyhtZXRyaWNzLm1vZGVsQ3VydmVbc2FtcGxlSWR4XSk7XG5cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDIyNiwgMTM4LCAwLjU1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICBjdHguc2V0TGluZURhc2goWzMsIDNdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhzY2FuWCwgcGFkVCk7XG4gICAgY3R4LmxpbmVUbyhzY2FuWCwgcGFkVCArIHBsb3RIKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIC8vIEdsb3dpbmcgc2NhbmhlYWQgZG90XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZlMjhhJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhzY2FuWCwgc2NhblksIDQuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyMwOTBlMWMnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gRHVzdCBzdG9ybSB2aXN1YWwgc3RhdGljIGhhemUgb3ZlcmxheVxuICAgIGlmIChzdG9ybS5hY3RpdmUgJiYgc3Rvcm0uaW50ZW5zaXR5ID4gMC4wNSkge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDI1NSwgMTM4LCA2MCwgJHswLjA5ICogc3Rvcm0uaW50ZW5zaXR5fSlgO1xuICAgICAgY3R4LmZpbGxSZWN0KHBhZEwsIHBhZFQsIHBsb3RXLCBwbG90SCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjU1LCAyMTAsIDE1MCwgJHswLjQyICogc3Rvcm0uaW50ZW5zaXR5fSlgO1xuICAgICAgZm9yIChsZXQgcyA9IDA7IHMgPCAyNjsgcysrKSB7XG4gICAgICAgIGNvbnN0IHN4ID0gcGFkTCArICgocyAqIDQzICsgc3Rvcm0uc2VlZCAqIDE5MCkgJSBwbG90Vyk7XG4gICAgICAgIGNvbnN0IHN5ID0gcGFkVCArICgocyAqIDI5ICsgc3Rvcm0uc2VlZCAqIDExMCkgJSBwbG90SCk7XG4gICAgICAgIGN0eC5maWxsUmVjdChzeCwgc3ksIDIuMiwgMi4yKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDcmlzcCBvdXRlciBwbG90IGJvcmRlclxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDkyLCAyMjUsIDI1NSwgMC4yOCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5zdHJva2VSZWN0KHBhZEwsIHBhZFQsIHBsb3RXLCBwbG90SCk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHtcbiAgQmFkZ2VUaWVyLFxuICBEdXN0U3Rvcm1TdGF0ZSxcbiAgTGV2ZWxDb25maWcsXG4gIFBsYXllck1vZGVsU3RhdGVcbn0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQge1xuICBUT1RBTF9EQVlTLFxuICBkYXlUb0Rpc2tSYWRpdXMsXG4gIGV2YWx1YXRlT3B0aWNhbERlcHRoQXRSYWRpdXMsXG4gIGdldEJhZGdlTGFiZWxcbn0gZnJvbSAnLi9zaW11bGF0aW9uJztcblxuZXhwb3J0IGludGVyZmFjZSBPcmJpdGFsUmVuZGVyU3RhdGUge1xuICBsZXZlbDogTGV2ZWxDb25maWc7XG4gIG1vZGVsOiBQbGF5ZXJNb2RlbFN0YXRlO1xuICB0cmFuc2l0RGF5OiBudW1iZXI7XG4gIGFjY3VyYWN5OiBudW1iZXI7XG4gIGJhZGdlVGllcjogQmFkZ2VUaWVyO1xuICBzdG9ybTogRHVzdFN0b3JtU3RhdGU7XG4gIGhpZ2hsaWdodGVkQmFuZDogbnVtYmVyIHwgbnVsbDtcbiAgaGlnaGxpZ2h0ZWRHYXA6IG51bWJlciB8IG51bGw7XG4gIGlzVGl0bGU6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBEdXN0UGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgT3JiaXRhbFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBiZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzdGFyU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHN0YXJHbG93ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG9yYml0R3VpZGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcmluZ0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwbGFuZXRTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZXhvbW9vblNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgZHVzdEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICAvLyBSb3RhdGluZyB0cm9waHkgem9vbSBiYWRnZSBmbG9hdGluZyBhYm92ZSB0aGUgc3RhciBzeXN0ZW1cbiAgcHJpdmF0ZSB0cm9waHlDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRyb3BoeUhhbG8hOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdHJvcGh5U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHRyb3BoeUFjY1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0cm9waHlSYW5rVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIEFtYmllbnQgdHdpbmtsaW5nIHN0YXJzICsgZHVzdCBzdG9ybSBwYXJ0aWNsZXNcbiAgcHJpdmF0ZSBhbWJpZW50U3RhcnM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHI6IG51bWJlcjsgcGhhc2U6IG51bWJlciB9PiA9IFtdO1xuICBwcml2YXRlIGR1c3RQYXJ0aWNsZXM6IER1c3RQYXJ0aWNsZVtdID0gW107XG5cbiAgcHJpdmF0ZSBzdGF0ZTogT3JiaXRhbFJlbmRlclN0YXRlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgbGFzdEJhZGdlVGllcjogQmFkZ2VUaWVyID0gJ25vbmUnO1xuICBwcml2YXRlIGJhZGdlWm9vbVB1bHNlID0gMDtcbiAgcHJpdmF0ZSBvblJlc2l6ZUJvdW5kPzogKCkgPT4gdm9pZDtcblxuICAvLyBDYWNoZWQgbGF5b3V0IGdlb21ldHJ5XG4gIHByaXZhdGUgY2VudGVyWCA9IDY0MDtcbiAgcHJpdmF0ZSBjZW50ZXJZID0gMjYwO1xuICBwcml2YXRlIGRpc2tNYXhQeCA9IDE1NTtcbiAgcHJpdmF0ZSBzdGFyWCA9IDY0MDtcbiAgcHJpdmF0ZSBzdGFyWSA9IDI2MDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ09yYml0YWxTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2RlZXBfc3BhY2UnLCAnYXNzZXRzL2JhY2tncm91bmRzL2RlZXBfc3BhY2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd5b3VuZ19zdGFyJywgJ2Fzc2V0cy9zcHJpdGVzL3lvdW5nX3N0YXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdXBlcl9zYXR1cm5fY29yZScsICdhc3NldHMvc3ByaXRlcy9zdXBlcl9zYXR1cm5fY29yZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2V4b21vb24nLCAnYXNzZXRzL3Nwcml0ZXMvZXhvbW9vbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Ryb3BoeV9iYWRnZScsICdhc3NldHMvc3ByaXRlcy90cm9waHlfYmFkZ2UucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuZXhvbW9vblNwcml0ZXMgPSBbXTtcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuXG4gICAgLy8gQmFja2dyb3VuZFxuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZGVlcF9zcGFjZScpLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gU3VidGxlIHByb2NlZHVyYWwgc3RhcmZpZWxkIHR3aW5rbGUgbGF5ZXJcbiAgICB0aGlzLmFtYmllbnRTdGFycyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjU7IGkrKykge1xuICAgICAgdGhpcy5hbWJpZW50U3RhcnMucHVzaCh7XG4gICAgICAgIHg6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLCAxKSxcbiAgICAgICAgeTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAsIDEpLFxuICAgICAgICByOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC43LCAyLjApLFxuICAgICAgICBwaGFzZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAsIE1hdGguUEkgKiAyKVxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gR3JhcGhpY3MgbGF5ZXJzIGluIHByb3BlciBkZXB0aCBvcmRlclxuICAgIHRoaXMub3JiaXRHdWlkZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5zdGFyR2xvdyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICAvLyBHbG93aW5nIHlvdW5nIHN0YXIgSjE0MDdcbiAgICB0aGlzLnN0YXJTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAneW91bmdfc3RhcicpLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gQ29uY2VudHJpYyBnb2xkZW4gcmluZyBzeXN0ZW0gKGRyYXduIGR5bmFtaWNhbGx5IGluIGZyb250IG9mIHN0YXIpXG4gICAgdGhpcy5yaW5nR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIC8vIENlbnRyYWwgZ2FzIGdpYW50IHBsYW5ldCBjb3JlXG4gICAgdGhpcy5wbGFuZXRTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc3VwZXJfc2F0dXJuX2NvcmUnKS5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIEV4b21vb24gcG9vbCAodXAgdG8gMylcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgbSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdleG9tb29uJykuc2V0T3JpZ2luKDAuNSkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmV4b21vb25TcHJpdGVzLnB1c2gobSk7XG4gICAgfVxuXG4gICAgLy8gTWljcm9tZXRlb3JpdGUgZHVzdCBzdG9ybSBwYXJ0aWNsZXNcbiAgICB0aGlzLmR1c3RHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZHVzdFBhcnRpY2xlcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgOTA7IGkrKykge1xuICAgICAgdGhpcy5kdXN0UGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB2eDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuMTgsIDAuNDgpLFxuICAgICAgICB2eTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0wLjA2LCAwLjA4KSxcbiAgICAgICAgc2l6ZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDEuNCwgMy42KSxcbiAgICAgICAgYWxwaGE6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjM1LCAwLjkpXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBSb3RhdGluZyBUcm9waHkgWm9vbSBCYWRnZSBmbG9hdGluZyBhYm92ZSB0aGUgc3RhciBzeXN0ZW1cbiAgICB0aGlzLnRyb3BoeUhhbG8gPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudHJvcGh5U3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3Ryb3BoeV9iYWRnZScpLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudHJvcGh5QWNjVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAzNCwgJzAuMCUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZmZlMjhhJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA1MDkxNicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnRyb3BoeVJhbmtUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDQ5LCAnQ0FMSUJSQVRJTkcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMHB4JyxcbiAgICAgICAgY29sb3I6ICcjNWNlMWZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA1MDkxNicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogM1xuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMudHJvcGh5Q29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDAsIFtcbiAgICAgIHRoaXMudHJvcGh5SGFsbyxcbiAgICAgIHRoaXMudHJvcGh5U3ByaXRlLFxuICAgICAgdGhpcy50cm9waHlBY2NUZXh0LFxuICAgICAgdGhpcy50cm9waHlSYW5rVGV4dFxuICAgIF0pO1xuICAgIHRoaXMudHJvcGh5Q29udGFpbmVyLnNldERlcHRoKDIwKTtcblxuICAgIHRoaXMubGF5b3V0KCk7XG4gICAgdGhpcy5vblJlc2l6ZUJvdW5kID0gKCkgPT4gdGhpcy5sYXlvdXQoKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMub25SZXNpemVCb3VuZCkge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuZ2FtZS5ldmVudHMuZW1pdCgnb3JiaXRhbC1yZWFkeScpO1xuICB9XG5cbiAgcHVibGljIHNldFJlbmRlclN0YXRlKG5leHQ6IE9yYml0YWxSZW5kZXJTdGF0ZSk6IHZvaWQge1xuICAgIGlmIChuZXh0LmJhZGdlVGllciAhPT0gdGhpcy5sYXN0QmFkZ2VUaWVyICYmIG5leHQuYmFkZ2VUaWVyICE9PSAnbm9uZScpIHtcbiAgICAgIHRoaXMuYmFkZ2Vab29tUHVsc2UgPSAxLjA7XG4gICAgfVxuICAgIHRoaXMubGFzdEJhZGdlVGllciA9IG5leHQuYmFkZ2VUaWVyO1xuICAgIHRoaXMuc3RhdGUgPSBuZXh0O1xuICB9XG5cbiAgcHVibGljIGdldFBsYW5ldFNjcmVlblBvcygpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIHJldHVybiB7XG4gICAgICB4OiBNYXRoLnJvdW5kKHRoaXMucGxhbmV0U3ByaXRlID8gdGhpcy5wbGFuZXRTcHJpdGUueCA6IHRoaXMuY2VudGVyWCksXG4gICAgICB5OiBNYXRoLnJvdW5kKHRoaXMucGxhbmV0U3ByaXRlID8gdGhpcy5wbGFuZXRTcHJpdGUueSA6IHRoaXMuY2VudGVyWSlcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgLy8gQ292ZXItc2NhbGUgZGVlcCBzcGFjZSBiYWNrZ3JvdW5kXG4gICAgY29uc3Qgc2NhbGVYID0gdyAvIHRoaXMuYmcud2lkdGg7XG4gICAgY29uc3Qgc2NhbGVZID0gaCAvIHRoaXMuYmcuaGVpZ2h0O1xuICAgIGNvbnN0IGNvdmVyID0gTWF0aC5tYXgoc2NhbGVYLCBzY2FsZVkpO1xuICAgIHRoaXMuYmcuc2V0UG9zaXRpb24odyAqIDAuNSwgaCAqIDAuNSkuc2V0U2NhbGUoY292ZXIpO1xuXG4gICAgLy8gUG9zaXRpb24gb3JiaXRhbCBzdGFnZSBpbiB0aGUgb3BlbiB1cHBlci1jZW50ZXIgYmFuZCBhYm92ZSB0aGUgYm90dG9tIGNvbnNvbGVcbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gaCA+IHc7XG4gICAgY29uc3QgaXNTaG9ydExhbmRzY2FwZSA9IGggPCA0NjA7XG4gICAgY29uc3Qgc3RhZ2VUb3AgPSBpc1Nob3J0TGFuZHNjYXBlID8gNTQgOiA3NDtcbiAgICBjb25zdCBjb25zb2xlUmVzZXJ2ZSA9IHRoaXMuc3RhdGU/LmlzVGl0bGVcbiAgICAgID8gTWF0aC5taW4oMjIwLCBoICogMC4zNClcbiAgICAgIDogaXNQb3J0cmFpdFxuICAgICAgICA/IE1hdGgubWluKDM1MCwgaCAqIDAuNDUpXG4gICAgICAgIDogaXNTaG9ydExhbmRzY2FwZVxuICAgICAgICAgID8gTWF0aC5taW4oMTg1LCBoICogMC40OClcbiAgICAgICAgICA6IE1hdGgubWluKDI1MCwgaCAqIDAuMzcpO1xuXG4gICAgY29uc3QgdXNhYmxlSCA9IE1hdGgubWF4KDEyMCwgaCAtIHN0YWdlVG9wIC0gY29uc29sZVJlc2VydmUpO1xuICAgIHRoaXMuY2VudGVyWCA9IHcgKiAwLjU7XG4gICAgdGhpcy5jZW50ZXJZID0gc3RhZ2VUb3AgKyB1c2FibGVIICogMC41NDtcbiAgICB0aGlzLnN0YXJYID0gdGhpcy5jZW50ZXJYO1xuICAgIHRoaXMuc3RhclkgPSB0aGlzLmNlbnRlclk7XG5cbiAgICAvLyBTY2FsZSByaW5nIGRpc2sgY2xlYW5seSB0byBhdmFpbGFibGUgc3RhZ2UgaGVpZ2h0ICYgd2lkdGhcbiAgICB0aGlzLmRpc2tNYXhQeCA9IE1hdGgubWF4KDY0LCBNYXRoLm1pbih1c2FibGVIICogMC40NCwgdyAqIDAuMjQsIDE3NSkpO1xuXG4gICAgLy8gU2NhbGUgY2VsZXN0aWFsIHNwcml0ZXMgY29uc2lzdGVudGx5XG4gICAgY29uc3Qgc3RhckRpc3BsYXlTaXplID0gTWF0aC5tYXgoNDIsIHRoaXMuZGlza01heFB4ICogMC40Mik7XG4gICAgdGhpcy5zdGFyU3ByaXRlXG4gICAgICAuc2V0UG9zaXRpb24odGhpcy5zdGFyWCwgdGhpcy5zdGFyWSlcbiAgICAgIC5zZXRTY2FsZShzdGFyRGlzcGxheVNpemUgLyAyNTYpO1xuXG4gICAgY29uc3QgcGxhbmV0RGlzcGxheVNpemUgPSBNYXRoLm1heCgyNCwgdGhpcy5kaXNrTWF4UHggKiAwLjI3KTtcbiAgICB0aGlzLnBsYW5ldFNwcml0ZS5zZXRTY2FsZShwbGFuZXREaXNwbGF5U2l6ZSAvIDI1Nik7XG5cbiAgICBjb25zdCBtb29uRGlzcGxheVNpemUgPSBNYXRoLm1heCgxMiwgdGhpcy5kaXNrTWF4UHggKiAwLjExKTtcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5leG9tb29uU3ByaXRlcykge1xuICAgICAgbS5zZXRTY2FsZShtb29uRGlzcGxheVNpemUgLyAyNTYpO1xuICAgIH1cblxuICAgIC8vIEZsb2F0IHJvdGF0aW5nIHRyb3BoeSB6b29tIGJhZGdlIGFib3ZlIHRoZSBzdGFyIHN5c3RlbSAodG9wLXJpZ2h0IG9mIG9yYml0YWwgc3RhZ2UpXG4gICAgY29uc3QgdHJvcGh5U2NhbGUgPSBpc1Nob3J0TGFuZHNjYXBlID8gMC4xOSA6IDAuMjQ7XG4gICAgdGhpcy50cm9waHlTcHJpdGUuc2V0U2NhbGUodHJvcGh5U2NhbGUpO1xuICAgIGNvbnN0IHRyb3BoeVggPSBNYXRoLm1pbih3IC0gNzIsIHRoaXMuY2VudGVyWCArIHRoaXMuZGlza01heFB4ICogMS40OCk7XG4gICAgY29uc3QgdHJvcGh5WSA9IE1hdGgubWF4KHN0YWdlVG9wICsgMzQsIHRoaXMuY2VudGVyWSAtIHRoaXMuZGlza01heFB4ICogMC42Mik7XG4gICAgdGhpcy50cm9waHlDb250YWluZXIuc2V0UG9zaXRpb24oXG4gICAgICBpc1BvcnRyYWl0ID8gdyAtIDY0IDogdHJvcGh5WCxcbiAgICAgIGlzUG9ydHJhaXQgPyBzdGFnZVRvcCArIDQyIDogdHJvcGh5WVxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuICAgIGlmICh0aGlzLmJhZGdlWm9vbVB1bHNlID4gMCkge1xuICAgICAgdGhpcy5iYWRnZVpvb21QdWxzZSA9IE1hdGgubWF4KDAsIHRoaXMuYmFkZ2Vab29tUHVsc2UgLSBkdCAqIDEuNik7XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLnN0YXRlKSByZXR1cm47XG5cbiAgICB0aGlzLmxheW91dCgpO1xuXG4gICAgY29uc3QgeyBsZXZlbCwgbW9kZWwsIHRyYW5zaXREYXksIGFjY3VyYWN5LCBiYWRnZVRpZXIsIHN0b3JtLCBpc1RpdGxlIH0gPSB0aGlzLnN0YXRlO1xuXG4gICAgLy8gUGxhbmV0IGhvcml6b250YWwgdHJhbnNpdCBvZmZzZXQgcmVsYXRpdmUgdG8gc3RhciAoRGF5IDAgPSBsZWZ0LCBEYXkgMjggPSBjZW50ZXJlZCwgRGF5IDU2ID0gcmlnaHQpXG4gICAgY29uc3Qgbm9ybVggPSAoKHRyYW5zaXREYXkgLSBUT1RBTF9EQVlTIC8gMikgLyAoVE9UQUxfREFZUyAvIDIpKSAqIDEuMDY7XG4gICAgY29uc3QgcGxhbmV0WCA9IHRoaXMuc3RhclggKyBub3JtWCAqIHRoaXMuZGlza01heFB4O1xuICAgIGNvbnN0IHBsYW5ldFkgPSB0aGlzLnN0YXJZIC0gbGV2ZWwuaW1wYWN0UGFyYW0gKiB0aGlzLmRpc2tNYXhQeDtcblxuICAgIC8vIEN1cnJlbnQgc3RhciBhdHRlbnVhdGlvbiBmcm9tIHRoZSByaW5nIGRpc2tcbiAgICBjb25zdCByTm93ID0gZGF5VG9EaXNrUmFkaXVzKHRyYW5zaXREYXksIGxldmVsLmltcGFjdFBhcmFtKTtcbiAgICBjb25zdCBjdXJyZW50VGF1ID0gZXZhbHVhdGVPcHRpY2FsRGVwdGhBdFJhZGl1cyhcbiAgICAgIGxldmVsLFxuICAgICAgbW9kZWwuZGVuc2l0aWVzLFxuICAgICAgbW9kZWwuZ2FwV2lkdGhzLFxuICAgICAgck5vd1xuICAgICk7XG4gICAgY29uc3Qgc3RhckJyaWdodG5lc3MgPSAxIC0gY3VycmVudFRhdTtcblxuICAgIC8vIDEuIERyYXcgYW1iaWVudCB0d2lua2xpbmcgc3RhcnMgKyBvcmJpdGFsIHRyYW5zaXQgdHJhY2tcbiAgICB0aGlzLm9yYml0R3VpZGVHZnguY2xlYXIoKTtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuYW1iaWVudFN0YXJzKSB7XG4gICAgICBjb25zdCB0dyA9IDAuMzUgKyAwLjY1ICogTWF0aC5hYnMoTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMS40ICsgcy5waGFzZSkpO1xuICAgICAgdGhpcy5vcmJpdEd1aWRlR2Z4LmZpbGxTdHlsZSgweGRmZWFmZiwgdHcgKiAwLjU1KTtcbiAgICAgIHRoaXMub3JiaXRHdWlkZUdmeC5maWxsQ2lyY2xlKHMueCAqIHcsIHMueSAqIGgsIHMucik7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGRhc2hlZCBvcmJpdGFsIHRyYW5zaXQgcGF0aCBsaW5lXG4gICAgdGhpcy5vcmJpdEd1aWRlR2Z4LmxpbmVTdHlsZSgxLjIsIDB4NWNlMWZmLCAwLjIyKTtcbiAgICB0aGlzLm9yYml0R3VpZGVHZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5vcmJpdEd1aWRlR2Z4Lm1vdmVUbyh0aGlzLnN0YXJYIC0gdGhpcy5kaXNrTWF4UHggKiAxLjM1LCBwbGFuZXRZKTtcbiAgICB0aGlzLm9yYml0R3VpZGVHZngubGluZVRvKHRoaXMuc3RhclggKyB0aGlzLmRpc2tNYXhQeCAqIDEuMzUsIHBsYW5ldFkpO1xuICAgIHRoaXMub3JiaXRHdWlkZUdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyAyLiBEcmF3IHlvdW5nIHN0YXIgY29yb25hIGdsb3cgKHNvZnQgZmVhdGhlcmVkIGdyYWRpZW50LCBkaW1zIGxpdmUgZHVyaW5nIGVjbGlwc2UhKVxuICAgIHRoaXMuc3Rhckdsb3cuY2xlYXIoKTtcbiAgICBjb25zdCBtYXhHbG93UiA9IHRoaXMuZGlza01heFB4ICogKDAuNDggKyAwLjE2ICogc3RhckJyaWdodG5lc3MpO1xuICAgIGNvbnN0IGdsb3dMYXllcnMgPSAxMDtcbiAgICBmb3IgKGxldCBpID0gZ2xvd0xheWVyczsgaSA+PSAxOyBpLS0pIHtcbiAgICAgIGNvbnN0IHQgPSBpIC8gZ2xvd0xheWVycztcbiAgICAgIGNvbnN0IHIgPSBtYXhHbG93UiAqIHQ7XG4gICAgICBjb25zdCBhbHBoYSA9ICgxIC0gdCkgKiAoMSAtIHQpICogKDAuMDkgKyAwLjE2ICogc3RhckJyaWdodG5lc3MpO1xuICAgICAgY29uc3QgY29sID0gdCA+IDAuNTUgPyAweGZmYWU0MiA6IDB4ZmZlNmEzO1xuICAgICAgdGhpcy5zdGFyR2xvdy5maWxsU3R5bGUoY29sLCBhbHBoYSk7XG4gICAgICB0aGlzLnN0YXJHbG93LmZpbGxDaXJjbGUodGhpcy5zdGFyWCwgdGhpcy5zdGFyWSwgcik7XG4gICAgfVxuXG4gICAgdGhpcy5zdGFyU3ByaXRlLnNldEFscGhhKDAuNDUgKyAwLjU1ICogc3RhckJyaWdodG5lc3MpO1xuICAgIHRoaXMuc3RhclNwcml0ZS5yb3RhdGlvbiArPSBkdCAqIDAuMDg7XG5cbiAgICAvLyAzLiBEcmF3IGNvbG9zc2FsIGNvbmNlbnRyaWMgZ29sZGVuIHJpbmcgZGlza1xuICAgIHRoaXMucmluZ0dmeC5jbGVhcigpO1xuICAgIGNvbnN0IHJpbmdzQ291bnQgPSA0NjtcbiAgICBjb25zdCByU3RhcnQgPSAwLjE1O1xuICAgIGNvbnN0IHJFbmQgPSAwLjk5O1xuICAgIGNvbnN0IGRyID0gKHJFbmQgLSByU3RhcnQpIC8gcmluZ3NDb3VudDtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcmluZ3NDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCByTWlkID0gclN0YXJ0ICsgKGkgKyAwLjUpICogZHI7XG4gICAgICBjb25zdCB0YXUgPSBldmFsdWF0ZU9wdGljYWxEZXB0aEF0UmFkaXVzKFxuICAgICAgICBsZXZlbCxcbiAgICAgICAgbW9kZWwuZGVuc2l0aWVzLFxuICAgICAgICBtb2RlbC5nYXBXaWR0aHMsXG4gICAgICAgIHJNaWRcbiAgICAgICk7XG4gICAgICBpZiAodGF1IDw9IDAuMDI1KSBjb250aW51ZTtcblxuICAgICAgLy8gRGV0ZXJtaW5lIGJhbmQgY29sb3IgKyBoaWdobGlnaHQgZ2xvd1xuICAgICAgbGV0IGNvbG9yID0gMHhmNmM0NTM7XG4gICAgICBsZXQgaXNIaWdobGlnaHRlZCA9IGZhbHNlO1xuICAgICAgZm9yIChsZXQgYiA9IDA7IGIgPCBsZXZlbC5iYW5kcy5sZW5ndGg7IGIrKykge1xuICAgICAgICBjb25zdCBiYW5kID0gbGV2ZWwuYmFuZHNbYl07XG4gICAgICAgIGlmIChyTWlkID49IGJhbmQuaW5uZXJSYWRpdXMgJiYgck1pZCA8PSBiYW5kLm91dGVyUmFkaXVzKSB7XG4gICAgICAgICAgY29sb3IgPSBiYW5kLmNvbG9ySGV4O1xuICAgICAgICAgIGlmICh0aGlzLnN0YXRlLmhpZ2hsaWdodGVkQmFuZCA9PT0gYikge1xuICAgICAgICAgICAgaXNIaWdobGlnaHRlZCA9IHRydWU7XG4gICAgICAgICAgfVxuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHB4UmFkaXVzID0gck1pZCAqIHRoaXMuZGlza01heFB4O1xuICAgICAgY29uc3Qgc3Ryb2tlVyA9IE1hdGgubWF4KDEuOCwgZHIgKiB0aGlzLmRpc2tNYXhQeCAqIDEuMTgpO1xuICAgICAgY29uc3QgYWxwaGEgPSBQaGFzZXIuTWF0aC5DbGFtcCh0YXUgKiAwLjg4LCAwLjA2LCAwLjkyKTtcblxuICAgICAgdGhpcy5yaW5nR2Z4LmxpbmVTdHlsZShcbiAgICAgICAgc3Ryb2tlVyxcbiAgICAgICAgaXNIaWdobGlnaHRlZCA/IDB4ZmZmMGE2IDogY29sb3IsXG4gICAgICAgIGlzSGlnaGxpZ2h0ZWQgPyBNYXRoLm1pbigxLCBhbHBoYSArIDAuMjIpIDogYWxwaGFcbiAgICAgICk7XG4gICAgICB0aGlzLnJpbmdHZnguc3Ryb2tlQ2lyY2xlKHBsYW5ldFgsIHBsYW5ldFksIHB4UmFkaXVzKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgY3lhbiBvdXRsaW5lIG9uIGhpZ2hsaWdodGVkIGV4b21vb24gZ2FwXG4gICAgaWYgKHRoaXMuc3RhdGUuaGlnaGxpZ2h0ZWRHYXAgIT09IG51bGwpIHtcbiAgICAgIGNvbnN0IGcgPSBsZXZlbC5nYXBzW3RoaXMuc3RhdGUuaGlnaGxpZ2h0ZWRHYXBdO1xuICAgICAgaWYgKGcpIHtcbiAgICAgICAgY29uc3QgZ1JhZGl1cyA9IGcuY2VudGVyUmFkaXVzICogdGhpcy5kaXNrTWF4UHg7XG4gICAgICAgIHRoaXMucmluZ0dmeC5saW5lU3R5bGUoMS42LCAweDVjZTFmZiwgMC42NSk7XG4gICAgICAgIHRoaXMucmluZ0dmeC5zdHJva2VDaXJjbGUocGxhbmV0WCwgcGxhbmV0WSwgZ1JhZGl1cyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUG9zaXRpb24gcGxhbmV0IGNvcmVcbiAgICB0aGlzLnBsYW5ldFNwcml0ZS5zZXRQb3NpdGlvbihwbGFuZXRYLCBwbGFuZXRZKTtcbiAgICB0aGlzLnBsYW5ldFNwcml0ZS5yb3RhdGlvbiAtPSBkdCAqIDAuMTI7XG5cbiAgICAvLyBQb3NpdGlvbiBvcmJpdGluZyBleG9tb29ucyBpbnNpZGUgZWFjaCBjYXJ2ZWQgZ2FwXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmV4b21vb25TcHJpdGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmV4b21vb25TcHJpdGVzW2ldO1xuICAgICAgY29uc3QgZ2FwID0gbGV2ZWwuZ2Fwc1tpXTtcbiAgICAgIGlmICghZ2FwKSB7XG4gICAgICAgIHNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBzcHJpdGUuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIGNvbnN0IGFuZ2xlID0gdGhpcy5lbGFwc2VkICogZ2FwLm9yYml0U3BlZWQgKyBpICogMi4xO1xuICAgICAgY29uc3Qgb3JiaXRSID0gZ2FwLmNlbnRlclJhZGl1cyAqIHRoaXMuZGlza01heFB4O1xuICAgICAgc3ByaXRlLnNldFBvc2l0aW9uKFxuICAgICAgICBwbGFuZXRYICsgTWF0aC5jb3MoYW5nbGUpICogb3JiaXRSLFxuICAgICAgICBwbGFuZXRZICsgTWF0aC5zaW4oYW5nbGUpICogb3JiaXRSXG4gICAgICApO1xuICAgICAgLy8gU2NhbGUgZXhvbW9vbiBzdWJ0bHkgd2l0aCBwbGF5ZXIncyBnYXAgd2lkdGggc2xpZGVyIHNvIGNhcnZpbmcgZmVlbHMgdGFuZ2libGVcbiAgICAgIGNvbnN0IHdpZHRoRmFjdG9yID0gMC43MiArIDAuNDUgKiAobW9kZWwuZ2FwV2lkdGhzW2ldID8/IGdhcC5pbml0aWFsV2lkdGgpO1xuICAgICAgY29uc3QgYmFzZVNjYWxlID0gTWF0aC5tYXgoMTIsIHRoaXMuZGlza01heFB4ICogMC4xMSkgLyAyNTY7XG4gICAgICBzcHJpdGUuc2V0U2NhbGUoYmFzZVNjYWxlICogd2lkdGhGYWN0b3IpO1xuICAgIH1cblxuICAgIC8vIDQuIFVwZGF0ZSBSb3RhdGluZyBUcm9waHkgWm9vbSBCYWRnZSBmbG9hdGluZyBhYm92ZSB0aGUgc3RhciBzeXN0ZW1cbiAgICB0aGlzLnRyb3BoeUNvbnRhaW5lci5zZXRWaXNpYmxlKCFpc1RpdGxlKTtcbiAgICBpZiAoIWlzVGl0bGUpIHtcbiAgICAgIHRoaXMudHJvcGh5U3ByaXRlLnJvdGF0aW9uID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMC45KSAqIDAuMjUgKyB0aGlzLmVsYXBzZWQgKiAwLjMyO1xuICAgICAgY29uc3QgcHVsc2VTY2FsZSA9IDEgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyLjIpICogMC4wMyArIHRoaXMuYmFkZ2Vab29tUHVsc2UgKiAwLjI2O1xuICAgICAgdGhpcy50cm9waHlDb250YWluZXIuc2V0U2NhbGUocHVsc2VTY2FsZSk7XG5cbiAgICAgIHRoaXMudHJvcGh5SGFsby5jbGVhcigpO1xuICAgICAgY29uc3QgaGFsb0NvbG9yID1cbiAgICAgICAgYmFkZ2VUaWVyID09PSAnYWNlJ1xuICAgICAgICAgID8gMHg1Y2YyYTJcbiAgICAgICAgICA6IGJhZGdlVGllciA9PT0gJ2dvbGQnXG4gICAgICAgICAgICA/IDB4ZmZlMjhhXG4gICAgICAgICAgICA6IGJhZGdlVGllciA9PT0gJ3NpbHZlcidcbiAgICAgICAgICAgICAgPyAweDliZTdmZlxuICAgICAgICAgICAgICA6IDB4ZjZjNDUzO1xuICAgICAgdGhpcy50cm9waHlIYWxvLmxpbmVTdHlsZSgyLCBoYWxvQ29sb3IsIDAuNSArIDAuMjUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAzKSk7XG4gICAgICB0aGlzLnRyb3BoeUhhbG8uc3Ryb2tlQ2lyY2xlKDAsIDAsIDMyKTtcbiAgICAgIHRoaXMudHJvcGh5SGFsby5maWxsU3R5bGUoaGFsb0NvbG9yLCAwLjEyKTtcbiAgICAgIHRoaXMudHJvcGh5SGFsby5maWxsQ2lyY2xlKDAsIDAsIDMwKTtcblxuICAgICAgdGhpcy50cm9waHlBY2NUZXh0LnNldFRleHQoYCR7YWNjdXJhY3kudG9GaXhlZCgxKX0lYCk7XG4gICAgICB0aGlzLnRyb3BoeVJhbmtUZXh0LnNldFRleHQoZ2V0QmFkZ2VMYWJlbChiYWRnZVRpZXIpLnRvVXBwZXJDYXNlKCkpO1xuICAgIH1cblxuICAgIC8vIDUuIFJlbmRlciBNaWNyb21ldGVvcml0ZSBEdXN0IFN0b3JtIHBhcnRpY2xlcyB3aGVuIGFjdGl2ZVxuICAgIHRoaXMuZHVzdEdmeC5jbGVhcigpO1xuICAgIGlmIChzdG9ybS5hY3RpdmUgJiYgc3Rvcm0uaW50ZW5zaXR5ID4gMC4wMikge1xuICAgICAgZm9yIChjb25zdCBwIG9mIHRoaXMuZHVzdFBhcnRpY2xlcykge1xuICAgICAgICBwLnggPSAocC54ICsgcC52eCAqIGR0ICogKDAuNiArIHN0b3JtLmludGVuc2l0eSkpICUgMTtcbiAgICAgICAgcC55ID0gKHAueSArIHAudnkgKiBkdCArIDEpICUgMTtcbiAgICAgICAgdGhpcy5kdXN0R2Z4LmZpbGxTdHlsZSgweGZmYTk1YywgcC5hbHBoYSAqIHN0b3JtLmludGVuc2l0eSAqIDAuOCk7XG4gICAgICAgIHRoaXMuZHVzdEdmeC5maWxsQ2lyY2xlKHAueCAqIHcsIHAueSAqIGgsIHAuc2l6ZSk7XG4gICAgICAgIHRoaXMuZHVzdEdmeC5saW5lU3R5bGUoMSwgMHhmZmQ1OWUsIHAuYWxwaGEgKiBzdG9ybS5pbnRlbnNpdHkgKiAwLjQ1KTtcbiAgICAgICAgdGhpcy5kdXN0R2Z4LmxpbmVCZXR3ZWVuKFxuICAgICAgICAgIHAueCAqIHcsXG4gICAgICAgICAgcC55ICogaCxcbiAgICAgICAgICBwLnggKiB3IC0gcC52eCAqIDM2LFxuICAgICAgICAgIHAueSAqIGggLSBwLnZ5ICogMzZcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDT05DRVBUUywgR0xPU1NBUllfSVRFTVMsIExFVkVMUywgVVBHUkFERVMgfSBmcm9tICcuL2xldmVscyc7XG5pbXBvcnQgeyBnZXRCYWRnZUxhYmVsIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7XG4gIEJhZGdlVGllcixcbiAgQ29uY2VwdEJyaWVmaW5nLFxuICBEdXN0U3Rvcm1TdGF0ZSxcbiAgTGV2ZWxDb25maWcsXG4gIFBsYXllck1vZGVsU3RhdGUsXG4gIFNhdmVEYXRhLFxuICBTaW11bGF0aW9uTWV0cmljcyxcbiAgVXBncmFkZUlkXG59IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgQ2hhcnRIaWdobGlnaHQgfSBmcm9tICcuL2xpZ2h0Q3VydmVDaGFydCc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVUlBY3Rpb25zIHtcbiAgb25TdGFydE1pc3Npb246ICgpID0+IHZvaWQ7XG4gIG9uQmFuZENoYW5nZTogKGJhbmRJbmRleDogbnVtYmVyLCB2YWx1ZTogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkdhcENoYW5nZTogKGdhcEluZGV4OiBudW1iZXIsIHZhbHVlOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uSGlnaGxpZ2h0Q2hhbmdlOiAoaGlnaGxpZ2h0OiBDaGFydEhpZ2hsaWdodCB8IG51bGwpID0+IHZvaWQ7XG4gIG9uU3VibWl0TW9kZWw6ICgpID0+IHZvaWQ7XG4gIG9uU3RhYmlsaXplU3Rvcm06ICgpID0+IHZvaWQ7XG4gIG9uQXV0b1Bsb3R0ZXI6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlQXVkaW86ICgpID0+IHZvaWQ7XG4gIG9uU2VsZWN0TGV2ZWw6IChsZXZlbEluZGV4OiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uQnV5VXBncmFkZTogKHVwZ3JhZGVJZDogVXBncmFkZUlkKSA9PiB2b2lkO1xuICBvbkFkdmFuY2VUdXRvcmlhbDogKCkgPT4gdm9pZDtcbiAgb25SZXRyeUxldmVsOiAoKSA9PiB2b2lkO1xuICBvbk5leHRMZXZlbDogKCkgPT4gdm9pZDtcbiAgb25Db25jZXB0RGlzbWlzc2VkOiAoKSA9PiB2b2lkO1xufVxuXG5jb25zdCBUVVRPUklBTF9TVEVQUyA9IFtcbiAgJ1dhdGNoIHRoZSBnbG93aW5nIHN0YXIgYW5kIGdvbGRlbiByaW5nIHBsYW5ldCBhYm92ZS4gU2xpZGUgUHJpbWFyeSBHb2xkZW4gUmluZyBPcHRpY2FsIERlbnNpdHkgdW50aWwgdGhlIGdvbGQgY3VydmUgbWF0Y2hlcyB0aGUgZGVlcCBjeWFuIGVjbGlwc2UgZGlwcyEnLFxuICAnTm90aWNlIHRoZSB0d28gYnJpZ2h0IGN5YW4gc3Bpa2VzIGluc2lkZSB0aGUgZWNsaXBzZSEgU2xpZGUgRXhvbW9vbiBHYXAgQWxwaGEgd2lkZXIgdG8gY2FydmUgYSBjbGVhciBsYW5lIGFuZCBtYXRjaCB0aG9zZSBzcGlrZXMuJyxcbiAgJ0dyZWF0ISBXYXRjaCB0aGUgcm90YXRpbmcgVHJvcGh5IFpvb20gQmFkZ2UgYW5kIE1hdGNoIEFjY3VyYWN5IGF0IHRvcC1sZWZ0IGNsaW1iIGFzIHlvdXIgcmluZyBtb2RlbCBsb2NrcyBpbi4nLFxuICAnV2hlbiB5b3VyIE1hdGNoIEFjY3VyYWN5IHJlYWNoZXMgODIlIG9yIGhpZ2hlciwgcHJlc3MgTE9DSyBJTiBNT0RFTCB0byBlYXJuIHlvdXIgQXN0cm9ub215IEJhZGdlIGFuZCBEYXRhIENyZWRpdHMhJ1xuXTtcblxuZXhwb3J0IGNsYXNzIE9ic2VydmF0b3J5VUkge1xuICBwcml2YXRlIGFjdGlvbnM6IFVJQWN0aW9ucztcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHVpUm9vdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkTGV2ZWxOYW1lOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRBY2N1cmFjeTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkQ3JlZGl0czogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkRGF5UmVhZG91dDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkVGFyZ2V0QmFkZ2U6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbnRyb2xzTGlzdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQXV0b1Bsb3R0ZXI6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blN1Ym1pdDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQXVkaW86IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHN0b3JtQmFubmVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TdGFiaWxpemVTdG9ybTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxTdHJpcDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwVGFnOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRvcmlhbFRleHQ6IEhUTUxFbGVtZW50O1xuXG4gIC8vIE1vZGFsc1xuICBwcml2YXRlIGNvbmNlcHRNb2RhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2VwdEV5ZWJyb3c6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2VwdEJvZHk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRSZWFsV29ybGQ6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgcmVzdWx0TW9kYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlc3VsdFRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXN1bHRQY3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlc3VsdFRpZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlc3VsdFN1bW1hcnk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlc3VsdENyZWRpdHM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlc3VsdFNjaWVuY2U6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0blJlc3VsdE5leHQ6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZHJhd2VyTW9kYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRyYXdlckV5ZWJyb3c6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRyYXdlclRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkcmF3ZXJDb250ZW50OiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGNvbmNlcHRRdWV1ZTogQ29uY2VwdEJyaWVmaW5nW10gPSBbXTtcbiAgcHJpdmF0ZSBzbGlkZXJJbnB1dHM6IE1hcDxzdHJpbmcsIEhUTUxJbnB1dEVsZW1lbnQ+ID0gbmV3IE1hcCgpO1xuICBwcml2YXRlIHNsaWRlclZhbHVlczogTWFwPHN0cmluZywgSFRNTEVsZW1lbnQ+ID0gbmV3IE1hcCgpO1xuICBwcml2YXRlIHNsaWRlckVyckJhZGdlczogTWFwPHN0cmluZywgSFRNTEVsZW1lbnQ+ID0gbmV3IE1hcCgpO1xuXG4gIGNvbnN0cnVjdG9yKGFjdGlvbnM6IFVJQWN0aW9ucykge1xuICAgIHRoaXMuYWN0aW9ucyA9IGFjdGlvbnM7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHRoaXMuYnlJZCgndGl0bGUtb3ZlcmxheScpO1xuICAgIHRoaXMudWlSb290ID0gdGhpcy5ieUlkKCd1aS1yb290Jyk7XG4gICAgdGhpcy5odWRMZXZlbE5hbWUgPSB0aGlzLmJ5SWQoJ2h1ZC1sZXZlbC1uYW1lJyk7XG4gICAgdGhpcy5odWRBY2N1cmFjeSA9IHRoaXMuYnlJZCgnaHVkLWFjY3VyYWN5Jyk7XG4gICAgdGhpcy5odWRDcmVkaXRzID0gdGhpcy5ieUlkKCdodWQtY3JlZGl0cycpO1xuICAgIHRoaXMuaHVkRGF5UmVhZG91dCA9IHRoaXMuYnlJZCgnaHVkLWRheS1yZWFkb3V0Jyk7XG4gICAgdGhpcy5odWRUYXJnZXRCYWRnZSA9IHRoaXMuYnlJZCgnaHVkLXRhcmdldC1iYWRnZScpO1xuICAgIHRoaXMuY29udHJvbHNMaXN0ID0gdGhpcy5ieUlkKCdjb250cm9scy1saXN0Jyk7XG4gICAgdGhpcy5idG5BdXRvUGxvdHRlciA9IHRoaXMuYnlJZCgnYnRuLWF1dG8tcGxvdHRlcicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuU3VibWl0ID0gdGhpcy5ieUlkKCdidG4tc3VibWl0LW1vZGVsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5BdWRpbyA9IHRoaXMuYnlJZCgnYnRuLWF1ZGlvJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5zdG9ybUJhbm5lciA9IHRoaXMuYnlJZCgnc3Rvcm0tYmFubmVyJyk7XG4gICAgdGhpcy5idG5TdGFiaWxpemVTdG9ybSA9IHRoaXMuYnlJZCgnYnRuLXN0YWJpbGl6ZS1zdG9ybScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMudHV0b3JpYWxTdHJpcCA9IHRoaXMuYnlJZCgndHV0b3JpYWwtc3RyaXAnKTtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcFRhZyA9IHRoaXMuYnlJZCgndHV0b3JpYWwtc3RlcC10YWcnKTtcbiAgICB0aGlzLnR1dG9yaWFsVGV4dCA9IHRoaXMuYnlJZCgndHV0b3JpYWwtdGV4dCcpO1xuXG4gICAgdGhpcy5jb25jZXB0TW9kYWwgPSB0aGlzLmJ5SWQoJ2NvbmNlcHQtbW9kYWwnKTtcbiAgICB0aGlzLmNvbmNlcHRFeWVicm93ID0gdGhpcy5ieUlkKCdjb25jZXB0LWV5ZWJyb3cnKTtcbiAgICB0aGlzLmNvbmNlcHRUaXRsZSA9IHRoaXMuYnlJZCgnY29uY2VwdC10aXRsZScpO1xuICAgIHRoaXMuY29uY2VwdEJvZHkgPSB0aGlzLmJ5SWQoJ2NvbmNlcHQtYm9keScpO1xuICAgIHRoaXMuY29uY2VwdFJlYWxXb3JsZCA9IHRoaXMuYnlJZCgnY29uY2VwdC1yZWFsd29ybGQnKTtcblxuICAgIHRoaXMucmVzdWx0TW9kYWwgPSB0aGlzLmJ5SWQoJ3Jlc3VsdC1tb2RhbCcpO1xuICAgIHRoaXMucmVzdWx0VGl0bGUgPSB0aGlzLmJ5SWQoJ3Jlc3VsdC10aXRsZScpO1xuICAgIHRoaXMucmVzdWx0UGN0ID0gdGhpcy5ieUlkKCdyZXN1bHQtcGN0Jyk7XG4gICAgdGhpcy5yZXN1bHRUaWVyID0gdGhpcy5ieUlkKCdyZXN1bHQtdGllcicpO1xuICAgIHRoaXMucmVzdWx0U3VtbWFyeSA9IHRoaXMuYnlJZCgncmVzdWx0LXN1bW1hcnknKTtcbiAgICB0aGlzLnJlc3VsdENyZWRpdHMgPSB0aGlzLmJ5SWQoJ3Jlc3VsdC1jcmVkaXRzJyk7XG4gICAgdGhpcy5yZXN1bHRTY2llbmNlID0gdGhpcy5ieUlkKCdyZXN1bHQtc2NpZW5jZScpO1xuICAgIHRoaXMuYnRuUmVzdWx0TmV4dCA9IHRoaXMuYnlJZCgnYnRuLXJlc3VsdC1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmRyYXdlck1vZGFsID0gdGhpcy5ieUlkKCdkcmF3ZXItbW9kYWwnKTtcbiAgICB0aGlzLmRyYXdlckV5ZWJyb3cgPSB0aGlzLmJ5SWQoJ2RyYXdlci1leWVicm93Jyk7XG4gICAgdGhpcy5kcmF3ZXJUaXRsZSA9IHRoaXMuYnlJZCgnZHJhd2VyLXRpdGxlJyk7XG4gICAgdGhpcy5kcmF3ZXJDb250ZW50ID0gdGhpcy5ieUlkKCdkcmF3ZXItY29udGVudCcpO1xuXG4gICAgdGhpcy5iaW5kU3RhdGljRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIGJ5SWQoaWQ6IHN0cmluZyk6IEhUTUxFbGVtZW50IHtcbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgICBpZiAoIWVsKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgcmVxdWlyZWQgZWxlbWVudCAjJHtpZH1gKTtcbiAgICByZXR1cm4gZWw7XG4gIH1cblxuICBwcml2YXRlIGJpbmRTdGF0aWNFdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRCdG4gPSB0aGlzLmJ5SWQoJ2J0bi1zdGFydC1taXNzaW9uJyk7XG4gICAgc3RhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFjdGlvbnMub25TdGFydE1pc3Npb24oKSk7XG5cbiAgICAvLyBBbHNvIGFsbG93IHRhcHBpbmcgYW55d2hlcmUgb24gdGhlIHRpdGxlIGJhY2tkcm9wIHRvIHN0YXJ0XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZXYpID0+IHtcbiAgICAgIGlmIChldi50YXJnZXQgPT09IHRoaXMudGl0bGVPdmVybGF5KSB7XG4gICAgICAgIHRoaXMuYWN0aW9ucy5vblN0YXJ0TWlzc2lvbigpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TdWJtaXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFjdGlvbnMub25TdWJtaXRNb2RlbCgpKTtcbiAgICB0aGlzLmJ0blN0YWJpbGl6ZVN0b3JtLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hY3Rpb25zLm9uU3RhYmlsaXplU3Rvcm0oKSk7XG4gICAgdGhpcy5idG5BdXRvUGxvdHRlci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWN0aW9ucy5vbkF1dG9QbG90dGVyKCkpO1xuICAgIHRoaXMuYnRuQXVkaW8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFjdGlvbnMub25Ub2dnbGVBdWRpbygpKTtcblxuICAgIHRoaXMuYnlJZCgnYnRuLXR1dG9yaWFsLW5leHQnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+XG4gICAgICB0aGlzLmFjdGlvbnMub25BZHZhbmNlVHV0b3JpYWwoKVxuICAgICk7XG4gICAgdGhpcy5ieUlkKCdidG4tY29uY2VwdC1vaycpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5wb3BOZXh0Q29uY2VwdCgpKTtcbiAgICB0aGlzLmJ5SWQoJ2J0bi1yZXN1bHQtcmV0cnknKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMucmVzdWx0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnN5bmNNb2RhbFZpc2liaWxpdHkoKTtcbiAgICAgIHRoaXMuYWN0aW9ucy5vblJldHJ5TGV2ZWwoKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0blJlc3VsdE5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnJlc3VsdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zeW5jTW9kYWxWaXNpYmlsaXR5KCk7XG4gICAgICB0aGlzLmFjdGlvbnMub25OZXh0TGV2ZWwoKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ5SWQoJ2J0bi1kcmF3ZXItY2xvc2UnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZHJhd2VyTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnN5bmNNb2RhbFZpc2liaWxpdHkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnlJZCgnYnRuLWxldmVscycpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5vcGVuTWlzc2lvbnNEcmF3ZXIoKSk7XG4gICAgdGhpcy5ieUlkKCdidG4tdXBncmFkZXMnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMub3BlblVwZ3JhZGVzRHJhd2VyKCkpO1xuICAgIHRoaXMuYnlJZCgnYnRuLWdsb3NzYXJ5JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLm9wZW5HbG9zc2FyeURyYXdlcigpKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY01vZGFsVmlzaWJpbGl0eSgpOiB2b2lkIHtcbiAgICBjb25zdCBhbnlPcGVuID1cbiAgICAgICF0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpIHx8XG4gICAgICAhdGhpcy5yZXN1bHRNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpIHx8XG4gICAgICAhdGhpcy5kcmF3ZXJNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpO1xuICAgIHRoaXMudWlSb290LmNsYXNzTGlzdC50b2dnbGUoJ21vZGFsLWFjdGl2ZScsIGFueU9wZW4pO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXRlc3RTYXZlOiBTYXZlRGF0YSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhdGVzdExldmVsSW5kZXggPSAwO1xuXG4gIHB1YmxpYyBzaG93VGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy51aVJvb3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0dhbWVwbGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudWlSb290LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHNldEF1ZGlvTXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bkF1ZGlvLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU291bmQ6IE9GRicgOiAnU291bmQ6IE9OJztcbiAgfVxuXG4gIHB1YmxpYyBidWlsZENvbnRyb2xzRm9yTGV2ZWwobGV2ZWw6IExldmVsQ29uZmlnLCBtb2RlbDogUGxheWVyTW9kZWxTdGF0ZSk6IHZvaWQge1xuICAgIHRoaXMuY29udHJvbHNMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIHRoaXMuc2xpZGVySW5wdXRzLmNsZWFyKCk7XG4gICAgdGhpcy5zbGlkZXJWYWx1ZXMuY2xlYXIoKTtcbiAgICB0aGlzLnNsaWRlckVyckJhZGdlcy5jbGVhcigpO1xuXG4gICAgdGhpcy5odWRMZXZlbE5hbWUudGV4dENvbnRlbnQgPSBsZXZlbC5zaG9ydE5hbWU7XG4gICAgdGhpcy5odWRUYXJnZXRCYWRnZS50ZXh0Q29udGVudCA9IGBHb2FsOiAke2xldmVsLnBhc3NUaHJlc2hvbGR9JStgO1xuXG4gICAgbGV2ZWwuYmFuZHMuZm9yRWFjaCgoYmFuZCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBrZXkgPSBgYmFuZF8ke2lkeH1gO1xuICAgICAgY29uc3Qgcm93ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICByb3cuY2xhc3NOYW1lID0gJ3NsaWRlci1yb3cnO1xuXG4gICAgICBjb25zdCBwY3QgPSBNYXRoLnJvdW5kKChtb2RlbC5kZW5zaXRpZXNbaWR4XSA/PyBiYW5kLmluaXRpYWxEZW5zaXR5KSAqIDEwMCk7XG4gICAgICByb3cuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLXRvcFwiPlxuICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNsaWRlci1uYW1lXCI+JHtiYW5kLm5hbWV9PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzbGlkZXItdGFnIGRlbnNpdHlcIj5EZW5zaXR5PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNsaWRlci12YWxcIiBpZD1cInZhbC0ke2tleX1cIj4ke3BjdH0lPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzbGlkZXItZXJyIGhpZGRlblwiIGlkPVwiZXJyLSR7a2V5fVwiPjwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxpbnB1dCB0eXBlPVwicmFuZ2VcIiBtaW49XCIwXCIgbWF4PVwiMTAwXCIgc3RlcD1cIjFcIiB2YWx1ZT1cIiR7cGN0fVwiIGNsYXNzPVwicmluZy1zbGlkZXJcIiBpZD1cImlucHV0LSR7a2V5fVwiIGFyaWEtbGFiZWw9XCIke2JhbmQubmFtZX0gb3B0aWNhbCBkZW5zaXR5XCIgLz5cbiAgICAgIGA7XG4gICAgICB0aGlzLmNvbnRyb2xzTGlzdC5hcHBlbmRDaGlsZChyb3cpO1xuXG4gICAgICBjb25zdCBpbnB1dCA9IHJvdy5xdWVyeVNlbGVjdG9yKGAjaW5wdXQtJHtrZXl9YCkgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICAgIGNvbnN0IHZhbEVsID0gcm93LnF1ZXJ5U2VsZWN0b3IoYCN2YWwtJHtrZXl9YCkgYXMgSFRNTEVsZW1lbnQ7XG4gICAgICBjb25zdCBlcnJFbCA9IHJvdy5xdWVyeVNlbGVjdG9yKGAjZXJyLSR7a2V5fWApIGFzIEhUTUxFbGVtZW50O1xuICAgICAgdGhpcy5zbGlkZXJJbnB1dHMuc2V0KGtleSwgaW5wdXQpO1xuICAgICAgdGhpcy5zbGlkZXJWYWx1ZXMuc2V0KGtleSwgdmFsRWwpO1xuICAgICAgdGhpcy5zbGlkZXJFcnJCYWRnZXMuc2V0KGtleSwgZXJyRWwpO1xuXG4gICAgICBpbnB1dC5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgICAgY29uc3QgdiA9IE51bWJlcihpbnB1dC52YWx1ZSkgLyAxMDA7XG4gICAgICAgIHZhbEVsLnRleHRDb250ZW50ID0gYCR7aW5wdXQudmFsdWV9JWA7XG4gICAgICAgIHRoaXMuYWN0aW9ucy5vbkJhbmRDaGFuZ2UoaWR4LCB2KTtcbiAgICAgIH0pO1xuICAgICAgaW5wdXQuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIHJvdy5jbGFzc0xpc3QuYWRkKCdoaWdobGlnaHQnKTtcbiAgICAgICAgdGhpcy5hY3Rpb25zLm9uSGlnaGxpZ2h0Q2hhbmdlKHsgdHlwZTogJ2JhbmQnLCBpbmRleDogaWR4IH0pO1xuICAgICAgfSk7XG4gICAgICBpbnB1dC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICAgIHJvdy5jbGFzc0xpc3QucmVtb3ZlKCdoaWdobGlnaHQnKTtcbiAgICAgIH0pO1xuICAgICAgaW5wdXQuYWRkRXZlbnRMaXN0ZW5lcignYmx1cicsICgpID0+IHtcbiAgICAgICAgcm93LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZ2hsaWdodCcpO1xuICAgICAgICB0aGlzLmFjdGlvbnMub25IaWdobGlnaHRDaGFuZ2UobnVsbCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIGxldmVsLmdhcHMuZm9yRWFjaCgoZ2FwLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGtleSA9IGBnYXBfJHtpZHh9YDtcbiAgICAgIGNvbnN0IHJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgcm93LmNsYXNzTmFtZSA9ICdzbGlkZXItcm93JztcblxuICAgICAgY29uc3QgcGN0ID0gTWF0aC5yb3VuZCgobW9kZWwuZ2FwV2lkdGhzW2lkeF0gPz8gZ2FwLmluaXRpYWxXaWR0aCkgKiAxMDApO1xuICAgICAgcm93LmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci10b3BcIj5cbiAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzbGlkZXItbmFtZVwiPiR7Z2FwLm5hbWV9PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzbGlkZXItdGFnIGdhcFwiPkV4b21vb24gR2FwPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNsaWRlci12YWxcIiBpZD1cInZhbC0ke2tleX1cIiBzdHlsZT1cImNvbG9yOiM1Y2UxZmY7XCI+JHtwY3R9JTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2xpZGVyLWVyciBoaWRkZW5cIiBpZD1cImVyci0ke2tleX1cIj48L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8aW5wdXQgdHlwZT1cInJhbmdlXCIgbWluPVwiMFwiIG1heD1cIjEwMFwiIHN0ZXA9XCIxXCIgdmFsdWU9XCIke3BjdH1cIiBjbGFzcz1cInJpbmctc2xpZGVyIGdhcC1zbGlkZXJcIiBpZD1cImlucHV0LSR7a2V5fVwiIGFyaWEtbGFiZWw9XCIke2dhcC5uYW1lfSB3aWR0aFwiIC8+XG4gICAgICBgO1xuICAgICAgdGhpcy5jb250cm9sc0xpc3QuYXBwZW5kQ2hpbGQocm93KTtcblxuICAgICAgY29uc3QgaW5wdXQgPSByb3cucXVlcnlTZWxlY3RvcihgI2lucHV0LSR7a2V5fWApIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gICAgICBjb25zdCB2YWxFbCA9IHJvdy5xdWVyeVNlbGVjdG9yKGAjdmFsLSR7a2V5fWApIGFzIEhUTUxFbGVtZW50O1xuICAgICAgY29uc3QgZXJyRWwgPSByb3cucXVlcnlTZWxlY3RvcihgI2Vyci0ke2tleX1gKSBhcyBIVE1MRWxlbWVudDtcbiAgICAgIHRoaXMuc2xpZGVySW5wdXRzLnNldChrZXksIGlucHV0KTtcbiAgICAgIHRoaXMuc2xpZGVyVmFsdWVzLnNldChrZXksIHZhbEVsKTtcbiAgICAgIHRoaXMuc2xpZGVyRXJyQmFkZ2VzLnNldChrZXksIGVyckVsKTtcblxuICAgICAgaW5wdXQuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IHYgPSBOdW1iZXIoaW5wdXQudmFsdWUpIC8gMTAwO1xuICAgICAgICB2YWxFbC50ZXh0Q29udGVudCA9IGAke2lucHV0LnZhbHVlfSVgO1xuICAgICAgICB0aGlzLmFjdGlvbnMub25HYXBDaGFuZ2UoaWR4LCB2KTtcbiAgICAgIH0pO1xuICAgICAgaW5wdXQuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIHJvdy5jbGFzc0xpc3QuYWRkKCdoaWdobGlnaHQnKTtcbiAgICAgICAgdGhpcy5hY3Rpb25zLm9uSGlnaGxpZ2h0Q2hhbmdlKHsgdHlwZTogJ2dhcCcsIGluZGV4OiBpZHggfSk7XG4gICAgICB9KTtcbiAgICAgIGlucHV0LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgICAgcm93LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZ2hsaWdodCcpO1xuICAgICAgfSk7XG4gICAgICBpbnB1dC5hZGRFdmVudExpc3RlbmVyKCdibHVyJywgKCkgPT4ge1xuICAgICAgICByb3cuY2xhc3NMaXN0LnJlbW92ZSgnaGlnaGxpZ2h0Jyk7XG4gICAgICAgIHRoaXMuYWN0aW9ucy5vbkhpZ2hsaWdodENoYW5nZShudWxsKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHN5bmNTbGlkZXJWYWx1ZXMobW9kZWw6IFBsYXllck1vZGVsU3RhdGUpOiB2b2lkIHtcbiAgICBtb2RlbC5kZW5zaXRpZXMuZm9yRWFjaCgoZCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBrZXkgPSBgYmFuZF8ke2lkeH1gO1xuICAgICAgY29uc3QgcGN0ID0gTWF0aC5yb3VuZChkICogMTAwKTtcbiAgICAgIGNvbnN0IGlucHV0ID0gdGhpcy5zbGlkZXJJbnB1dHMuZ2V0KGtleSk7XG4gICAgICBjb25zdCB2YWxFbCA9IHRoaXMuc2xpZGVyVmFsdWVzLmdldChrZXkpO1xuICAgICAgaWYgKGlucHV0ICYmIE51bWJlcihpbnB1dC52YWx1ZSkgIT09IHBjdCkgaW5wdXQudmFsdWUgPSBTdHJpbmcocGN0KTtcbiAgICAgIGlmICh2YWxFbCkgdmFsRWwudGV4dENvbnRlbnQgPSBgJHtwY3R9JWA7XG4gICAgfSk7XG4gICAgbW9kZWwuZ2FwV2lkdGhzLmZvckVhY2goKGcsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qga2V5ID0gYGdhcF8ke2lkeH1gO1xuICAgICAgY29uc3QgcGN0ID0gTWF0aC5yb3VuZChnICogMTAwKTtcbiAgICAgIGNvbnN0IGlucHV0ID0gdGhpcy5zbGlkZXJJbnB1dHMuZ2V0KGtleSk7XG4gICAgICBjb25zdCB2YWxFbCA9IHRoaXMuc2xpZGVyVmFsdWVzLmdldChrZXkpO1xuICAgICAgaWYgKGlucHV0ICYmIE51bWJlcihpbnB1dC52YWx1ZSkgIT09IHBjdCkgaW5wdXQudmFsdWUgPSBTdHJpbmcocGN0KTtcbiAgICAgIGlmICh2YWxFbCkgdmFsRWwudGV4dENvbnRlbnQgPSBgJHtwY3R9JWA7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlSFVEKFxuICAgIGxldmVsOiBMZXZlbENvbmZpZyxcbiAgICBsZXZlbEluZGV4OiBudW1iZXIsXG4gICAgbWV0cmljczogU2ltdWxhdGlvbk1ldHJpY3MsXG4gICAgdHJhbnNpdERheTogbnVtYmVyLFxuICAgIHN0b3JtOiBEdXN0U3Rvcm1TdGF0ZSxcbiAgICBzYXZlOiBTYXZlRGF0YSxcbiAgICB0dXRvcmlhbFN0ZXA6IG51bWJlcixcbiAgICBhdXRvUGxvdHRlckNvb2xkb3duOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5sYXRlc3RTYXZlID0gc2F2ZTtcbiAgICB0aGlzLmxhdGVzdExldmVsSW5kZXggPSBsZXZlbEluZGV4O1xuXG4gICAgdGhpcy5odWRBY2N1cmFjeS50ZXh0Q29udGVudCA9IGAke21ldHJpY3MuYWNjdXJhY3kudG9GaXhlZCgxKX0lYDtcbiAgICB0aGlzLmh1ZEFjY3VyYWN5LmNsYXNzTmFtZSA9XG4gICAgICBtZXRyaWNzLmFjY3VyYWN5ID49IGxldmVsLnBhc3NUaHJlc2hvbGQgPyAnaHVkLXZhbHVlIGdvb2QnIDogJ2h1ZC12YWx1ZSBjeWFuJztcbiAgICB0aGlzLmh1ZENyZWRpdHMudGV4dENvbnRlbnQgPSBTdHJpbmcoc2F2ZS5jcmVkaXRzKTtcbiAgICB0aGlzLmh1ZERheVJlYWRvdXQudGV4dENvbnRlbnQgPSBgRGF5ICR7dHJhbnNpdERheS50b0ZpeGVkKDEpfWA7XG5cbiAgICAvLyBIaWdobGlnaHQgTG9jayBJbiBidXR0b24gd2hlbiBwYXNzaW5nIHRocmVzaG9sZCBpcyByZWFjaGVkXG4gICAgaWYgKG1ldHJpY3MuYWNjdXJhY3kgPj0gbGV2ZWwucGFzc1RocmVzaG9sZCkge1xuICAgICAgdGhpcy5idG5TdWJtaXQuY2xhc3NMaXN0LmFkZCgncmVhZHktZ2xvdycpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmJ0blN1Ym1pdC5jbGFzc0xpc3QucmVtb3ZlKCdyZWFkeS1nbG93Jyk7XG4gICAgfVxuXG4gICAgLy8gQXV0by1QbG90dGVyIHVwZ3JhZGUgYnV0dG9uIHZpc2liaWxpdHlcbiAgICBjb25zdCBoYXNBdXRvUGxvdHRlciA9IHNhdmUudXBncmFkZXMuaW5jbHVkZXMoJ2F1dG9fcGxvdHRlcicpO1xuICAgIHRoaXMuYnRuQXV0b1Bsb3R0ZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWhhc0F1dG9QbG90dGVyKTtcbiAgICBpZiAoaGFzQXV0b1Bsb3R0ZXIpIHtcbiAgICAgIHRoaXMuYnRuQXV0b1Bsb3R0ZXIuZGlzYWJsZWQgPSBhdXRvUGxvdHRlckNvb2xkb3duID4gMC4xO1xuICAgICAgdGhpcy5idG5BdXRvUGxvdHRlci50ZXh0Q29udGVudCA9XG4gICAgICAgIGF1dG9QbG90dGVyQ29vbGRvd24gPiAwLjFcbiAgICAgICAgICA/IGBQbG90dGVyICgke01hdGguY2VpbChhdXRvUGxvdHRlckNvb2xkb3duKX1zKWBcbiAgICAgICAgICA6ICdBdXRvLVBsb3R0ZXInO1xuICAgIH1cblxuICAgIC8vIFByZWNpc2lvbiBFcnJvciBSZWFkb3V0IHVwZ3JhZGUgYmFkZ2VzXG4gICAgY29uc3QgaGFzUHJlY2lzaW9uID0gc2F2ZS51cGdyYWRlcy5pbmNsdWRlcygncHJlY2lzaW9uX2xvY2snKTtcbiAgICBtZXRyaWNzLmJhbmRFcnJvcnMuZm9yRWFjaCgoZXJyLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGVsID0gdGhpcy5zbGlkZXJFcnJCYWRnZXMuZ2V0KGBiYW5kXyR7aWR4fWApO1xuICAgICAgaWYgKCFlbCkgcmV0dXJuO1xuICAgICAgZWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWhhc1ByZWNpc2lvbik7XG4gICAgICBpZiAoaGFzUHJlY2lzaW9uKSB7XG4gICAgICAgIGNvbnN0IGxvY2tlZCA9IGVyciA8IDAuMDU1O1xuICAgICAgICBlbC50ZXh0Q29udGVudCA9IGxvY2tlZCA/ICdMT0NLJyA6ICdBREpVU1QnO1xuICAgICAgICBlbC5jbGFzc05hbWUgPSBgc2xpZGVyLWVyciAke2xvY2tlZCA/ICdvaycgOiAnd2Fybid9YDtcbiAgICAgIH1cbiAgICB9KTtcbiAgICBtZXRyaWNzLmdhcEVycm9ycy5mb3JFYWNoKChlcnIsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgZWwgPSB0aGlzLnNsaWRlckVyckJhZGdlcy5nZXQoYGdhcF8ke2lkeH1gKTtcbiAgICAgIGlmICghZWwpIHJldHVybjtcbiAgICAgIGVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFoYXNQcmVjaXNpb24pO1xuICAgICAgaWYgKGhhc1ByZWNpc2lvbikge1xuICAgICAgICBjb25zdCBsb2NrZWQgPSBlcnIgPCAwLjA2NTtcbiAgICAgICAgZWwudGV4dENvbnRlbnQgPSBsb2NrZWQgPyAnTE9DSycgOiAnQURKVVNUJztcbiAgICAgICAgZWwuY2xhc3NOYW1lID0gYHNsaWRlci1lcnIgJHtsb2NrZWQgPyAnb2snIDogJ3dhcm4nfWA7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBEdXN0IFN0b3JtIEJhbm5lclxuICAgIHRoaXMuc3Rvcm1CYW5uZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXN0b3JtLmFjdGl2ZSk7XG4gICAgaWYgKHN0b3JtLmFjdGl2ZSkge1xuICAgICAgdGhpcy5idG5TdGFiaWxpemVTdG9ybS5kaXNhYmxlZCA9IHN0b3JtLmZpbHRlckNvb2xkb3duID4gMC4xO1xuICAgICAgdGhpcy5idG5TdGFiaWxpemVTdG9ybS50ZXh0Q29udGVudCA9XG4gICAgICAgIHN0b3JtLmZpbHRlckNvb2xkb3duID4gMC4xXG4gICAgICAgICAgPyBgUmVjaGFyZ2luZyAoJHtNYXRoLmNlaWwoc3Rvcm0uZmlsdGVyQ29vbGRvd24pfXMpYFxuICAgICAgICAgIDogJ0ZpbHRlciBTdG9ybSc7XG4gICAgfVxuXG4gICAgLy8gR3VpZGVkIFR1dG9yaWFsIFN0cmlwIChMZXZlbCAxIG9ubHksIHdoaWxlIHR1dG9yaWFsIGFjdGl2ZSlcbiAgICBjb25zdCBzaG93VHV0b3JpYWwgPVxuICAgICAgbGV2ZWxJbmRleCA9PT0gMCAmJiAhc2F2ZS50dXRvcmlhbENvbXBsZXRlZCAmJiB0dXRvcmlhbFN0ZXAgPCBUVVRPUklBTF9TVEVQUy5sZW5ndGg7XG4gICAgdGhpcy50dXRvcmlhbFN0cmlwLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzaG93VHV0b3JpYWwpO1xuICAgIGlmIChzaG93VHV0b3JpYWwpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwVGFnLnRleHRDb250ZW50ID0gYFN0ZXAgJHt0dXRvcmlhbFN0ZXAgKyAxfS8ke1RVVE9SSUFMX1NURVBTLmxlbmd0aH1gO1xuICAgICAgdGhpcy50dXRvcmlhbFRleHQudGV4dENvbnRlbnQgPSBUVVRPUklBTF9TVEVQU1t0dXRvcmlhbFN0ZXBdO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBxdWV1ZUNvbmNlcHRzKGNvbmNlcHRJZHM6IHN0cmluZ1tdKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBpZCBvZiBjb25jZXB0SWRzKSB7XG4gICAgICBjb25zdCBjID0gQ09OQ0VQVFNbaWRdO1xuICAgICAgaWYgKGMgJiYgIXRoaXMuY29uY2VwdFF1ZXVlLnNvbWUoKHEpID0+IHEuaWQgPT09IGlkKSkge1xuICAgICAgICB0aGlzLmNvbmNlcHRRdWV1ZS5wdXNoKGMpO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAodGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSAmJiB0aGlzLmNvbmNlcHRRdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgICB0aGlzLnNob3dDdXJyZW50Q29uY2VwdCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hvd0N1cnJlbnRDb25jZXB0KCk6IHZvaWQge1xuICAgIGNvbnN0IG5leHQgPSB0aGlzLmNvbmNlcHRRdWV1ZVswXTtcbiAgICBpZiAoIW5leHQpIHtcbiAgICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zeW5jTW9kYWxWaXNpYmlsaXR5KCk7XG4gICAgICB0aGlzLmFjdGlvbnMub25Db25jZXB0RGlzbWlzc2VkKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuY29uY2VwdEV5ZWJyb3cudGV4dENvbnRlbnQgPSBuZXh0LmV5ZWJyb3c7XG4gICAgdGhpcy5jb25jZXB0VGl0bGUudGV4dENvbnRlbnQgPSBuZXh0LnRpdGxlO1xuICAgIHRoaXMuY29uY2VwdEJvZHkuaW5uZXJIVE1MID0gbmV4dC5ib2R5O1xuICAgIHRoaXMuY29uY2VwdFJlYWxXb3JsZC5pbm5lckhUTUwgPSBuZXh0LnJlYWxXb3JsZDtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN5bmNNb2RhbFZpc2liaWxpdHkoKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9wTmV4dENvbmNlcHQoKTogdm9pZCB7XG4gICAgdGhpcy5jb25jZXB0UXVldWUuc2hpZnQoKTtcbiAgICBpZiAodGhpcy5jb25jZXB0UXVldWUubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy5zaG93Q3VycmVudENvbmNlcHQoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnN5bmNNb2RhbFZpc2liaWxpdHkoKTtcbiAgICAgIHRoaXMuYWN0aW9ucy5vbkNvbmNlcHREaXNtaXNzZWQoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2hvd0xldmVsUmVzdWx0KFxuICAgIGxldmVsOiBMZXZlbENvbmZpZyxcbiAgICBhY2N1cmFjeTogbnVtYmVyLFxuICAgIHRpZXI6IEJhZGdlVGllcixcbiAgICBwYXNzZWQ6IGJvb2xlYW4sXG4gICAgY3JlZGl0c0Vhcm5lZDogbnVtYmVyLFxuICAgIGhhc05leHRMZXZlbDogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICB0aGlzLnJlc3VsdFRpdGxlLnRleHRDb250ZW50ID0gcGFzc2VkXG4gICAgICA/IGAke2xldmVsLnNob3J0TmFtZX0gRGVjb2RlZCFgXG4gICAgICA6ICdLZWVwIENhbGlicmF0aW5nISc7XG4gICAgdGhpcy5yZXN1bHRQY3QudGV4dENvbnRlbnQgPSBgJHthY2N1cmFjeS50b0ZpeGVkKDEpfSVgO1xuICAgIHRoaXMucmVzdWx0VGllci50ZXh0Q29udGVudCA9IGdldEJhZGdlTGFiZWwodGllcikudG9VcHBlckNhc2UoKTtcbiAgICB0aGlzLnJlc3VsdFN1bW1hcnkudGV4dENvbnRlbnQgPSBwYXNzZWRcbiAgICAgID8gYFlvdXIgcmluZyAmIGV4b21vb24gbW9kZWwgbWF0Y2hlZCB0aGUgNTYtZGF5IHRlbGVzY29wZSBsaWdodCBjdXJ2ZSB3aXRoICR7YWNjdXJhY3kudG9GaXhlZCgxKX0lIGFjY3VyYWN5LmBcbiAgICAgIDogYFlvdSByZWFjaGVkICR7YWNjdXJhY3kudG9GaXhlZCgxKX0lLiBSZWFjaCBhdCBsZWFzdCAke2xldmVsLnBhc3NUaHJlc2hvbGR9JSB0byB1bmxvY2sgdGhlIG5leHQgc3RhciBzeXN0ZW0hYDtcbiAgICB0aGlzLnJlc3VsdENyZWRpdHMudGV4dENvbnRlbnQgPVxuICAgICAgY3JlZGl0c0Vhcm5lZCA+IDBcbiAgICAgICAgPyBgKyR7Y3JlZGl0c0Vhcm5lZH0gRGF0YSBDcmVkaXRzIEVhcm5lZGBcbiAgICAgICAgOiBwYXNzZWRcbiAgICAgICAgICA/ICdNaXNzaW9uIENvbXBsZXRlZCBcdTIwMTQgUmVwbGF5IGFueXRpbWUgdG8gcmVhY2ggQXN0cm9ub21lciBBY2UgKDk3LjUlKykhJ1xuICAgICAgICAgIDogJ1RpcDogTWF0Y2ggb3V0ZXIgcmluZyBkaXBzIGZpcnN0LCB0aGVuIGZpbmUtdHVuZSBleG9tb29uIGdhcHMuJztcbiAgICB0aGlzLnJlc3VsdFNjaWVuY2UuaW5uZXJIVE1MID0gYDxiPkRpc2NvdmVyeSBMb2c6PC9iPiAke2xldmVsLnNjaWVuY2VUYWtlYXdheX1gO1xuXG4gICAgdGhpcy5idG5SZXN1bHROZXh0LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFwYXNzZWQgfHwgIWhhc05leHRMZXZlbCk7XG4gICAgdGhpcy5yZXN1bHRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN5bmNNb2RhbFZpc2liaWxpdHkoKTtcbiAgfVxuXG4gIHB1YmxpYyBvcGVuTWlzc2lvbnNEcmF3ZXIoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxhdGVzdFNhdmUpIHJldHVybjtcbiAgICB0aGlzLmRyYXdlckV5ZWJyb3cudGV4dENvbnRlbnQgPSAnT2JzZXJ2YXRvcnkgU3RhciBDaGFydCc7XG4gICAgdGhpcy5kcmF3ZXJUaXRsZS50ZXh0Q29udGVudCA9ICdTZWxlY3QgTWlzc2lvbic7XG4gICAgdGhpcy5kcmF3ZXJDb250ZW50LmlubmVySFRNTCA9ICcnO1xuXG4gICAgTEVWRUxTLmZvckVhY2goKGx2bCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IGlkeCA8PSB0aGlzLmxhdGVzdFNhdmUhLnVubG9ja2VkTGV2ZWw7XG4gICAgICBjb25zdCBiZXN0ID0gdGhpcy5sYXRlc3RTYXZlIS5iZXN0QWNjdXJhY3lCeUxldmVsW2x2bC5pZF07XG4gICAgICBjb25zdCBiYWRnZSA9IHRoaXMubGF0ZXN0U2F2ZSEuYmVzdEJhZGdlQnlMZXZlbFtsdmwuaWRdO1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAndXBncmFkZS1pdGVtJztcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwidXBncmFkZS1pbmZvXCI+XG4gICAgICAgICAgPGg0PiR7bHZsLnRpdGxlfTwvaDQ+XG4gICAgICAgICAgPHA+JHtsdmwuc3VidGl0bGV9PC9wPlxuICAgICAgICAgIDxwIHN0eWxlPVwiY29sb3I6IzVjZTFmZjttYXJnaW4tdG9wOjRweDtcIj5cbiAgICAgICAgICAgICR7YmVzdCAhPT0gdW5kZWZpbmVkID8gYEJlc3Q6ICR7YmVzdC50b0ZpeGVkKDEpfSUgKCR7Z2V0QmFkZ2VMYWJlbChiYWRnZSA/PyAnbm9uZScpfSlgIDogdW5sb2NrZWQgPyAnUmVhZHkgdG8gZGVjb2RlJyA6ICdDb21wbGV0ZSBwcmV2aW91cyBtaXNzaW9uIHRvIHVubG9jayd9XG4gICAgICAgICAgPC9wPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInNlY29uZGFyeS1idG5cIiAke3VubG9ja2VkID8gJycgOiAnZGlzYWJsZWQnfT5cbiAgICAgICAgICAke2lkeCA9PT0gdGhpcy5sYXRlc3RMZXZlbEluZGV4ID8gJ0FjdGl2ZScgOiB1bmxvY2tlZCA/ICdMYXVuY2gnIDogJ0xvY2tlZCd9XG4gICAgICAgIDwvYnV0dG9uPlxuICAgICAgYDtcbiAgICAgIGNvbnN0IGJ0biA9IGNhcmQucXVlcnlTZWxlY3RvcignYnV0dG9uJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuZHJhd2VyTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIHRoaXMuc3luY01vZGFsVmlzaWJpbGl0eSgpO1xuICAgICAgICB0aGlzLmFjdGlvbnMub25TZWxlY3RMZXZlbChpZHgpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmRyYXdlckNvbnRlbnQuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmRyYXdlck1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3luY01vZGFsVmlzaWJpbGl0eSgpO1xuICB9XG5cbiAgcHVibGljIG9wZW5VcGdyYWRlc0RyYXdlcigpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubGF0ZXN0U2F2ZSkgcmV0dXJuO1xuICAgIHRoaXMuZHJhd2VyRXllYnJvdy50ZXh0Q29udGVudCA9IGBEYXRhIENyZWRpdHMgQXZhaWxhYmxlOiAke3RoaXMubGF0ZXN0U2F2ZS5jcmVkaXRzfWA7XG4gICAgdGhpcy5kcmF3ZXJUaXRsZS50ZXh0Q29udGVudCA9ICdPYnNlcnZhdG9yeSBVcGdyYWRlcyc7XG4gICAgdGhpcy5kcmF3ZXJDb250ZW50LmlubmVySFRNTCA9ICcnO1xuXG4gICAgVVBHUkFERVMuZm9yRWFjaCgodXBnKSA9PiB7XG4gICAgICBjb25zdCBvd25lZCA9IHRoaXMubGF0ZXN0U2F2ZSEudXBncmFkZXMuaW5jbHVkZXModXBnLmlkKTtcbiAgICAgIGNvbnN0IGNhbkFmZm9yZCA9IHRoaXMubGF0ZXN0U2F2ZSEuY3JlZGl0cyA+PSB1cGcuY29zdDtcbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gJ3VwZ3JhZGUtaXRlbSc7XG4gICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cInVwZ3JhZGUtaW5mb1wiPlxuICAgICAgICAgIDxoND4ke3VwZy5uYW1lfTwvaDQ+XG4gICAgICAgICAgPHA+JHt1cGcuZGVzY3JpcHRpb259PC9wPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInNlY29uZGFyeS1idG5cIiAke293bmVkIHx8ICFjYW5BZmZvcmQgPyAnZGlzYWJsZWQnIDogJyd9PlxuICAgICAgICAgICR7b3duZWQgPyAnSW5zdGFsbGVkJyA6IGAke3VwZy5jb3N0fSBDcmB9XG4gICAgICAgIDwvYnV0dG9uPlxuICAgICAgYDtcbiAgICAgIGNvbnN0IGJ0biA9IGNhcmQucXVlcnlTZWxlY3RvcignYnV0dG9uJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYWN0aW9ucy5vbkJ1eVVwZ3JhZGUodXBnLmlkKTtcbiAgICAgICAgdGhpcy5vcGVuVXBncmFkZXNEcmF3ZXIoKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5kcmF3ZXJDb250ZW50LmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5kcmF3ZXJNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN5bmNNb2RhbFZpc2liaWxpdHkoKTtcbiAgfVxuXG4gIHB1YmxpYyBvcGVuR2xvc3NhcnlEcmF3ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5kcmF3ZXJFeWVicm93LnRleHRDb250ZW50ID0gJ0tcdTIwMTMxMiBBc3Ryb25vbXkgRmllbGQgR3VpZGUnO1xuICAgIHRoaXMuZHJhd2VyVGl0bGUudGV4dENvbnRlbnQgPSAnUmluZy1FY2xpcHNlIEdsb3NzYXJ5JztcbiAgICB0aGlzLmRyYXdlckNvbnRlbnQuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBHTE9TU0FSWV9JVEVNUy5mb3JFYWNoKChpdGVtKSA9PiB7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9ICdnbG9zc2FyeS1pdGVtJztcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8aDQ+JHtpdGVtLnRlcm19PC9oND5cbiAgICAgICAgPHA+JHtpdGVtLmRlZmluaXRpb259PC9wPlxuICAgICAgYDtcbiAgICAgIHRoaXMuZHJhd2VyQ29udGVudC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZHJhd2VyTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zeW5jTW9kYWxWaXNpYmlsaXR5KCk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQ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LFFBQ0Y7QUFBQSxRQUNBLE9BQU8sTUFBTTtBQUNYLGVBQUssU0FBUztBQUFBLFFBQ2hCO0FBQUEsUUFDQSxRQUFRLE1BQU07QUFDWixlQUFLLFNBQVM7QUFBQSxRQUNoQjtBQUFBLFFBQ0EsY0FBYyxNQUFNLEtBQUssYUFBYTtBQUFBLFFBQ3RDLGdCQUFnQixDQUFDLEdBQVcsTUFBYyxLQUFLLGVBQWUsR0FBRyxDQUFDO0FBQUEsUUFDbEUsYUFBYSxDQUFDLEdBQVcsTUFBYyxLQUFLLFlBQVksR0FBRyxDQUFDO0FBQUEsUUFDNUQsY0FBYyxNQUFNLEtBQUssYUFBYTtBQUFBLFFBQ3RDLGdCQUFnQixNQUFNLEtBQUssZUFBZTtBQUFBLFFBQzFDLGdCQUFnQixNQUFNLEtBQUssZUFBZTtBQUFBLFFBQzFDLGFBQWEsQ0FBQyxNQUFjLEtBQUssWUFBWSxDQUFDO0FBQUEsTUFDaEQ7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLFNBQU8saUJBQWlCLG9CQUFvQixNQUFNO0FBQ2hELFFBQUksZUFBZTtBQUFBLEVBQ3JCLENBQUM7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
