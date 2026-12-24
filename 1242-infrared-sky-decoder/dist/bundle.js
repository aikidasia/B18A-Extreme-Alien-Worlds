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
  var LabAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "infrared_sky_decoder_muted",
        defaultSfxMinGapMs: 60
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        bgm: "assets/audio/ambient_lab.mp3",
        band: "assets/audio/sfx_band.wav",
        match: "assets/audio/sfx_match.wav",
        miss: "assets/audio/sfx_miss.wav",
        calibrate: "assets/audio/sfx_calibrate.wav",
        flare: "assets/audio/sfx_flare.wav",
        shield: "assets/audio/sfx_shield.wav",
        hint: "assets/audio/sfx_hint.wav",
        victory: "assets/audio/sfx_victory.wav"
      });
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    play(key, rate = 1) {
      this.mgr.unlock();
      this.mgr.playSfx(key, { rate, jitter: 0.03 });
    }
    toggleMute() {
      const muted = this.mgr.toggleMute();
      return muted;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // src/data.ts
  var BANDS = {
    optical: {
      id: "optical",
      label: "Optical",
      shortLabel: "OPT",
      rangeLabel: "0.4 \u2013 1.0 \u03BCm",
      minUm: 0.4,
      maxUm: 1,
      color: "#63d2ff",
      rayColor: "rgba(135, 218, 255, 0.55)",
      baseHazeOpacity: 0.94,
      hazeBankPenalty: 0.99,
      summary: "Visible light bounces off tiny haze droplets, flattening the spectrum."
    },
    near_ir: {
      id: "near_ir",
      label: "Near-IR",
      shortLabel: "NIR",
      rangeLabel: "1.0 \u2013 5.2 \u03BCm",
      minUm: 1,
      maxUm: 5.2,
      color: "#ffb74d",
      rayColor: "rgba(255, 196, 94, 0.62)",
      baseHazeOpacity: 0.42,
      hazeBankPenalty: 0.8,
      summary: "Longer waves slip past light mist, revealing H2O, CH4, and strong CO2 dips."
    },
    mid_ir: {
      id: "mid_ir",
      label: "Mid-IR",
      shortLabel: "MIR",
      rangeLabel: "5.2 \u2013 12.0 \u03BCm",
      minUm: 5.2,
      maxUm: 12,
      color: "#ff6b7a",
      rayColor: "rgba(255, 112, 130, 0.68)",
      baseHazeOpacity: 0.11,
      hazeBankPenalty: 0.28,
      summary: "Deep infrared pierces thick silicate clouds to uncover hidden gases like SO2."
    }
  };
  var BAND_ORDER = ["optical", "near_ir", "mid_ir"];
  var MOLECULES = {
    H2O: {
      id: "H2O",
      formula: "H\u2082O",
      name: "Ocean Steam",
      nickname: "Water Vapor",
      color: "#2de2e6",
      peaks: [
        { wavelengthUm: 1.4, widthUm: 0.14, strength: 0.72 },
        { wavelengthUm: 1.9, widthUm: 0.16, strength: 0.82 },
        { wavelengthUm: 2.7, widthUm: 0.2, strength: 0.92 },
        { wavelengthUm: 6.2, widthUm: 0.42, strength: 0.95 }
      ],
      bestBands: ["near_ir", "mid_ir"],
      plainExplanation: "Water vapor absorbs light around 1.4, 1.9, 2.7, and 6.2 \u03BCm. Finding strong steam hints at warm oceans or moist clouds!"
    },
    CO2: {
      id: "CO2",
      formula: "CO\u2082",
      name: "Volcanic Carbon",
      nickname: "Carbon Dioxide",
      color: "#ff9e44",
      peaks: [
        { wavelengthUm: 2.8, widthUm: 0.15, strength: 0.56 },
        { wavelengthUm: 4.3, widthUm: 0.22, strength: 1 },
        { wavelengthUm: 9.6, widthUm: 0.36, strength: 0.78 }
      ],
      bestBands: ["near_ir", "mid_ir"],
      plainExplanation: "Carbon dioxide leaves an unmistakable, towering spike at 4.3 \u03BCm (and 9.6 \u03BCm in Mid-IR), often vented by volcanoes."
    },
    SO2: {
      id: "SO2",
      formula: "SO\u2082",
      name: "Sulfur Plume",
      nickname: "Sulfur Dioxide",
      color: "#f5e663",
      peaks: [
        { wavelengthUm: 4.05, widthUm: 0.13, strength: 0.48 },
        { wavelengthUm: 7.35, widthUm: 0.3, strength: 0.96 },
        { wavelengthUm: 8.65, widthUm: 0.32, strength: 0.88 }
      ],
      bestBands: ["mid_ir"],
      plainExplanation: "Sulfur dioxide shines clearest in Mid-IR with a double peak at 7.35 and 8.65 \u03BCm \u2014 a classic clue of active volcanism or photochemistry!"
    },
    CH4: {
      id: "CH4",
      formula: "CH\u2084",
      name: "Methane Mist",
      nickname: "Methane",
      color: "#c77dff",
      peaks: [
        { wavelengthUm: 2.3, widthUm: 0.15, strength: 0.68 },
        { wavelengthUm: 3.3, widthUm: 0.19, strength: 0.94 },
        { wavelengthUm: 7.7, widthUm: 0.34, strength: 0.86 }
      ],
      bestBands: ["near_ir", "mid_ir"],
      plainExplanation: "Methane creates a crisp needle peak at 3.3 \u03BCm in Near-IR and another at 7.7 \u03BCm in Mid-IR."
    }
  };
  var MOLECULE_ORDER = ["H2O", "CO2", "SO2", "CH4"];
  var MISSIONS = [
    {
      id: "k2-18b",
      index: 0,
      name: "K2-18b",
      subtitle: "Steam Beneath the Mist",
      classification: "Hycean Ocean World",
      classificationSummary: "Beneath the high-altitude haze, strong H\u2082O steam and CH\u2084 methane point to a deep hydrogen-rich ocean world.",
      targetMolecules: ["H2O", "CH4"],
      decoyNoise: 0.03,
      driftRatePerSec: 0,
      flareIntervalSec: 0,
      hazeBankIntervalSec: 0,
      surfaceTint: "#16c9d4",
      isTutorial: true
    },
    {
      id: "trappist-1c",
      index: 1,
      name: "TRAPPIST-1c",
      subtitle: "Volcanic Carbon Sky",
      classification: "Volcanic Greenhouse",
      classificationSummary: "Sharp CO\u2082 and SO\u2082 signatures reveal active volcanic outgassing trapped under a hazy silicate deck.",
      targetMolecules: ["CO2", "SO2"],
      decoyNoise: 0.04,
      driftRatePerSec: 2.6,
      flareIntervalSec: 0,
      hazeBankIntervalSec: 0,
      surfaceTint: "#ff7b39",
      introNoteId: "concept_calibration"
    },
    {
      id: "wasp-39b",
      index: 2,
      name: "WASP-39b",
      subtitle: "Flare Storm Giant",
      classification: "Photochemical Hot Saturn",
      classificationSummary: "Starlight chemistry cooks up SO\u2082 alongside H\u2082O and CO\u2082 \u2014 a real-world breakthrough of infrared space spectroscopy!",
      targetMolecules: ["H2O", "CO2", "SO2"],
      decoyNoise: 0.045,
      driftRatePerSec: 2.8,
      flareIntervalSec: 17,
      hazeBankIntervalSec: 0,
      surfaceTint: "#e69f45",
      introNoteId: "concept_flare"
    },
    {
      id: "gj-1214b",
      index: 3,
      name: "GJ-1214b",
      subtitle: "Thick Silicate Haze Bank",
      classification: "Hazy Sub-Neptune",
      classificationSummary: "Dense mineral clouds blinded optical telescopes for years, but Mid-IR wavelengths cut straight through to H\u2082O, CO\u2082, and CH\u2084.",
      targetMolecules: ["H2O", "CO2", "CH4"],
      decoyNoise: 0.05,
      driftRatePerSec: 3.1,
      flareIntervalSec: 21,
      hazeBankIntervalSec: 16,
      surfaceTint: "#8b7ae8",
      introNoteId: "concept_haze_bank"
    },
    {
      id: "lhs-1140b",
      index: 4,
      name: "LHS-1140b",
      subtitle: "Deep Biosphere Survey",
      classification: "Temperate Water & Volcanic World",
      classificationSummary: "Mastery achieved! You separated ocean steam (H\u2082O) and methane (CH\u2084) from volcanic CO\u2082 and SO\u2082 through flares and silicate haze.",
      targetMolecules: ["H2O", "CO2", "SO2", "CH4"],
      decoyNoise: 0.055,
      driftRatePerSec: 3.5,
      flareIntervalSec: 16,
      hazeBankIntervalSec: 15,
      surfaceTint: "#2de2e6",
      introNoteId: "concept_mastery"
    }
  ];
  var CONCEPTS = {
    concept_transmission: {
      id: "concept_transmission",
      badge: "OPTICS 101",
      title: "Why Is the Optical Line Flat?",
      body: "When starlight passes through a planet\u2019s air, high-altitude clouds block visible (Optical) light like fog on a road. Switching to longer Infrared waves lets light pass right through the haze!",
      scienceTerm: "Transmission Spectrum",
      plainDefinition: "A graph showing which colors of starlight are absorbed by gases in an exoplanet\u2019s atmosphere.",
      tip: "Switch from Optical to Near-IR or Mid-IR to watch the cloud deck turn transparent!"
    },
    concept_calibration: {
      id: "concept_calibration",
      badge: "NEW SYSTEM: INSTRUMENT DRIFT",
      title: "Keep the Spectrometer Tuned!",
      body: "Space telescopes warm and cool in orbit, causing mirrors to drift slightly out of alignment. When Calibration drops, your spectrum gets fuzzy and harder to read.",
      scienceTerm: "Frequency Calibration",
      plainDefinition: "Sorting incoming light waves into their exact wavelengths, just like tuning a radio so the music sounds crystal clear.",
      tip: "Tap CALIBRATE (or press C) whenever Calibration drops below 70%, then slide the wave to match the target!"
    },
    concept_flare: {
      id: "concept_flare",
      badge: "NEW HAZARD: STELLAR FLARE",
      title: "Incoming Starlight Burst!",
      body: "Red dwarf and active stars erupt with sudden Stellar Flares. A flare floods the sensitive infrared detectors with bright noise and damages Signal Integrity.",
      scienceTerm: "Attenuator Shield",
      plainDefinition: "A protective light filter that dims sudden bursts of starlight so the telescope sensors stay safe.",
      tip: "Watch for the amber FLARE WARNING! Tap SHIELD (or press S) before the burst hits."
    },
    concept_haze_bank: {
      id: "concept_haze_bank",
      badge: "NEW HAZARD: SILICATE HAZE BANK",
      title: "Dense Cloud Deck Approaching!",
      body: "Some exoplanets have swirling clouds made of tiny rock-like silicate droplets. Thick Haze Banks can muffle even Near-IR wavelengths!",
      scienceTerm: "Mid-Infrared Window (5\u201312 \u03BCm)",
      plainDefinition: "Extra-long infrared light waves that are much larger than haze particles, letting astronomers peek straight through dense clouds.",
      tip: "When a Thick Haze Bank rolls in, switch to Mid-IR (key 3) to keep reading hidden molecular spikes!"
    },
    concept_mastery: {
      id: "concept_mastery",
      badge: "FINAL RETRIEVAL",
      title: "Full Atmospheric Retrieval",
      body: "This planet hosts all four major gases! Combine everything you learned: switch bands to beat haze banks, calibrate out drift, and shield against stellar flares.",
      scienceTerm: "Atmospheric Retrieval",
      plainDefinition: "Working backward from a planet\u2019s light spectrum to figure out what gases make up its sky.",
      tip: "Use the Hint Wizard anytime if you want the Anomaly Detector to flag the strongest unidentified spike."
    }
  };
  var TUTORIAL_STEPS = [
    {
      id: "observe_flat",
      title: "Step 1 of 3 \u2014 Peer Past the Clouds",
      instruction: "Right now you are in Optical (visible) light. Notice how the silicate haze flattens the spectrum into a straight line! Tap NEAR-IR or MID-IR to make the clouds turn transparent."
    },
    {
      id: "preview_molecule",
      title: "Step 2 of 3 \u2014 Match a Fingerprint",
      instruction: "Look at those sharp spikes! Tap a molecule button below (try H\u2082O Ocean Steam) to overlay its dotted fingerprint on the graph, or tap HINT WIZARD for help."
    },
    {
      id: "confirm_match",
      title: "Step 3 of 3 \u2014 Lock In Your Discovery",
      instruction: "When the dotted template lines up with the live spectrum peaks, tap LOCK MATCH (or press Space) to confirm the gas! Match both gases to classify K2-18b."
    }
  ];

  // src/spectrum.ts
  function gaussian(x, center, width) {
    const z = (x - center) / width;
    return Math.exp(-0.5 * z * z);
  }
  function getEffectiveHazeOpacity(band, hazeBankActive) {
    const cfg = BANDS[band];
    return hazeBankActive ? cfg.hazeBankPenalty : cfg.baseHazeOpacity;
  }
  function evaluateMoleculeTemplate(moleculeId, um) {
    const mol = MOLECULES[moleculeId];
    let sum = 0;
    for (const peak of mol.peaks) {
      sum += peak.strength * gaussian(um, peak.wavelengthUm, peak.widthUm);
    }
    return Math.min(1, sum);
  }
  function evaluateLiveSpectrum(mission, state, um, timeSec) {
    const haze = getEffectiveHazeOpacity(state.band, state.hazeBankActive);
    const clarity = Math.max(0.04, 1 - haze * 0.96);
    const driftFactor = Math.max(0, (100 - state.calibration) / 100);
    const wavelengthShift = driftFactor * 0.18 * Math.sin(timeSec * 1.4);
    let signal = 0;
    for (const molId of mission.targetMolecules) {
      const val = evaluateMoleculeTemplate(molId, um + wavelengthShift);
      signal = Math.max(signal, val * 0.84) + val * 0.14;
    }
    signal = Math.min(1, signal);
    const flatCloudFloor = 0.22 + haze * 0.26;
    let value = flatCloudFloor + signal * clarity * 0.68;
    const baseNoise = (Math.sin(um * 37.3 + timeSec * 5.2) * 0.5 + Math.cos(um * 83.1 - timeSec * 3.7) * 0.5) * (mission.decoyNoise * 0.45 + driftFactor * 0.14);
    value += baseNoise;
    if (state.flarePhase === "active") {
      if (state.shieldActive) {
        value += Math.sin(um * 18 + timeSec * 14) * 0.03;
      } else {
        const surge = 0.36 + 0.16 * Math.sin(um * 11 + timeSec * 22);
        value = Math.min(0.99, value + surge);
      }
    } else if (state.flarePhase === "warning") {
      value += Math.sin(um * 25 + timeSec * 12) * 0.025;
    }
    return Math.max(0.05, Math.min(0.98, value));
  }
  function getMoleculeBandVisibility(moleculeId, band, hazeBankActive) {
    const bandCfg = BANDS[band];
    const mol = MOLECULES[moleculeId];
    let bestPeak = 0;
    for (const peak of mol.peaks) {
      if (peak.wavelengthUm >= bandCfg.minUm && peak.wavelengthUm <= bandCfg.maxUm) {
        bestPeak = Math.max(bestPeak, peak.strength);
      }
    }
    const haze = getEffectiveHazeOpacity(band, hazeBankActive);
    const clarity = Math.max(0.04, 1 - haze * 0.96);
    return bestPeak * clarity;
  }
  function computeAnomalyHint(mission, state) {
    const remaining = mission.targetMolecules.filter(
      (m) => !state.matchedMolecules.includes(m)
    );
    if (remaining.length === 0) return null;
    const needsCalibration = state.calibration < 60;
    let bestMol = remaining[0];
    let bestBand = state.band;
    let bestVis = -1;
    let bestPeakUm = 3;
    const bandsToSearch = [state.band, "mid_ir", "near_ir"];
    for (const molId of remaining) {
      for (const b of bandsToSearch) {
        const vis = getMoleculeBandVisibility(molId, b, state.hazeBankActive);
        const score = vis + (b === state.band && vis >= 0.45 ? 0.15 : 0);
        if (score > bestVis) {
          bestVis = score;
          bestMol = molId;
          bestBand = b;
          const bCfg = BANDS[b];
          const peaksInBand = MOLECULES[molId].peaks.filter(
            (p) => p.wavelengthUm >= bCfg.minUm && p.wavelengthUm <= bCfg.maxUm
          );
          if (peaksInBand.length > 0) {
            peaksInBand.sort((a, c) => c.strength - a.strength);
            bestPeakUm = peaksInBand[0].wavelengthUm;
          }
        }
      }
    }
    const molCfg = MOLECULES[bestMol];
    const bandCfg = BANDS[bestBand];
    const needsBandSwitch = bestBand !== state.band;
    let message;
    if (needsCalibration) {
      message = `Instrument drift is making peaks fuzzy! Tap CALIBRATE first, then look near ${bestPeakUm.toFixed(1)} \u03BCm in ${bandCfg.label} for ${molCfg.formula} (${molCfg.name}).`;
    } else if (needsBandSwitch) {
      message = `Haze is hiding this gas in ${BANDS[state.band].label}. Switch to ${bandCfg.label} (${bandCfg.rangeLabel}) \u2014 there is a strong ${molCfg.formula} (${molCfg.name}) spike near ${bestPeakUm.toFixed(1)} \u03BCm!`;
    } else {
      message = `Anomaly detected near ${bestPeakUm.toFixed(1)} \u03BCm! Try selecting ${molCfg.formula} (${molCfg.name}) to see if its dotted fingerprint lines up, then press LOCK MATCH.`;
    }
    return {
      moleculeId: bestMol,
      recommendedBand: bestBand,
      peakWavelengthUm: bestPeakUm,
      message,
      needsBandSwitch,
      needsCalibration
    };
  }

  // src/renderer.ts
  function loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }
  var ScopeRenderer = class {
    canvas;
    ctx;
    art = {
      starfield: null,
      surface: null,
      haze: null,
      telescope: null
    };
    width = 960;
    height = 540;
    dpr = 1;
    scrollX = 0;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D canvas context unavailable");
      this.ctx = ctx;
    }
    async loadArt() {
      const [starfield, surface, haze, telescope] = await Promise.all([
        loadImage("assets/backgrounds/space_starfield.png"),
        loadImage("assets/backgrounds/exoplanet_surface.png"),
        loadImage("assets/backgrounds/haze_clouds.png"),
        loadImage("assets/sprites/telescope_scope.png")
      ]);
      this.art = { starfield, surface, haze, telescope };
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const w = Math.max(240, Math.floor(rect.width));
      const h = Math.max(200, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (w !== this.width || h !== this.height || dpr !== this.dpr) {
        this.width = w;
        this.height = h;
        this.dpr = dpr;
        this.canvas.width = Math.floor(w * dpr);
        this.canvas.height = Math.floor(h * dpr);
      }
    }
    render(state, dt) {
      this.resize();
      if (!state.paused) {
        this.scrollX += dt * 26;
      }
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      const W = this.width;
      const H = this.height;
      const mission = MISSIONS[state.missionIndex] ?? MISSIONS[0];
      const splitY = Math.round(H * 0.48);
      ctx.fillStyle = "#050a12";
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, splitY);
      ctx.clip();
      this.drawAtmosphericCutaway(ctx, W, splitY, mission, state);
      ctx.restore();
      const divGrad = ctx.createLinearGradient(0, splitY - 2, W, splitY + 2);
      divGrad.addColorStop(0, "#132742");
      divGrad.addColorStop(0.5, BANDS[state.band].color);
      divGrad.addColorStop(1, "#132742");
      ctx.fillStyle = divGrad;
      ctx.fillRect(0, splitY - 1, W, 2);
      ctx.save();
      ctx.translate(0, splitY);
      ctx.beginPath();
      ctx.rect(0, 0, W, H - splitY);
      ctx.clip();
      this.drawOscilloscope(ctx, W, H - splitY, mission, state);
      ctx.restore();
      if (state.matchFlashTimer > 0) {
        ctx.strokeStyle = state.matchFlashColor;
        ctx.globalAlpha = Math.min(0.85, state.matchFlashTimer * 1.6);
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, W - 6, H - 6);
        ctx.globalAlpha = 1;
      } else if (state.missFlashTimer > 0) {
        ctx.strokeStyle = "#ff4d6d";
        ctx.globalAlpha = Math.min(0.85, state.missFlashTimer * 1.8);
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, W - 6, H - 6);
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    }
    drawAtmosphericCutaway(ctx, W, H, mission, state) {
      const t = state.elapsedTime;
      const bandCfg = BANDS[state.band];
      const hazeAlpha = state.hazeOpacityVisual;
      if (this.art.starfield) {
        const img = this.art.starfield;
        const scale = Math.max(W / img.width, H / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, 0, (H - dh) * 0.5, dw, dh);
      } else {
        const bg = ctx.createLinearGradient(0, 0, W, H);
        bg.addColorStop(0, "#091426");
        bg.addColorStop(1, "#040810");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);
      }
      const flareBoost = state.flarePhase === "active" ? 1.7 : state.flarePhase === "warning" ? 1.15 + 0.25 * Math.sin(t * 14) : 0.75 + 0.08 * Math.sin(t * 2.4);
      const starRadius = Math.max(85, H * 0.62) * flareBoost;
      const starGrad = ctx.createRadialGradient(0, H * 0.45, 6, 0, H * 0.45, starRadius);
      if (state.flarePhase === "active") {
        starGrad.addColorStop(0, "rgba(255, 252, 230, 0.98)");
        starGrad.addColorStop(0.35, "rgba(255, 192, 68, 0.75)");
        starGrad.addColorStop(1, "rgba(255, 110, 40, 0)");
      } else if (state.flarePhase === "warning") {
        starGrad.addColorStop(0, "rgba(255, 240, 190, 0.92)");
        starGrad.addColorStop(0.4, "rgba(255, 165, 50, 0.52)");
        starGrad.addColorStop(1, "rgba(255, 120, 40, 0)");
      } else {
        starGrad.addColorStop(0, "rgba(255, 232, 178, 0.85)");
        starGrad.addColorStop(0.4, "rgba(255, 180, 88, 0.28)");
        starGrad.addColorStop(1, "rgba(255, 160, 70, 0)");
      }
      ctx.fillStyle = starGrad;
      ctx.fillRect(0, 0, starRadius * 1.1, H);
      if (this.art.surface) {
        const img = this.art.surface;
        const targetH = Math.max(H * 0.82, 140);
        const scale = targetH / img.height;
        const tileW = Math.max(1, img.width * scale);
        const offset = this.scrollX * 0.55 % tileW;
        const yPos = H - targetH * 0.86;
        ctx.save();
        ctx.globalAlpha = 0.52 + (1 - hazeAlpha) * 0.48;
        for (let x = -offset; x < W; x += tileW) {
          ctx.drawImage(img, x, yPos, tileW + 1, targetH);
        }
        ctx.restore();
      }
      const plumeVisibility = Math.max(0.08, 1 - hazeAlpha * 0.92);
      ctx.save();
      for (let i = 0; i < mission.targetMolecules.length; i++) {
        const molId = mission.targetMolecules[i];
        const mol = MOLECULES[molId];
        const matched = state.matchedMolecules.includes(molId);
        const count = 4;
        for (let j = 0; j < count; j++) {
          const seed = i * 17 + j * 31;
          const px = (seed * 137 + this.scrollX * (0.45 + i * 0.08)) % (W * 0.78) + W * 0.06;
          const cycle = (t * 0.28 + j * 0.25 + i * 0.13) % 1;
          const py = H * 0.92 - cycle * H * 0.58;
          const r = 10 + cycle * 24;
          const grad = ctx.createRadialGradient(px, py, 2, px, py, r);
          grad.addColorStop(0, mol.color);
          grad.addColorStop(1, "rgba(0,0,0,0)");
          ctx.globalAlpha = Math.sin(cycle * Math.PI) * plumeVisibility * (matched ? 0.52 : 0.34);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      const scopeX = W - Math.min(110, W * 0.14);
      const scopeY = H * 0.42;
      ctx.save();
      const rayCount = 5;
      for (let r = 0; r < rayCount; r++) {
        const yStart = H * (0.22 + r * 0.13);
        const waveAmp = state.band === "optical" ? 2.5 : state.band === "near_ir" ? 5.5 : 9;
        const waveFreq = state.band === "optical" ? 0.09 : state.band === "near_ir" ? 0.05 : 0.028;
        ctx.beginPath();
        const beamEndX = state.band === "optical" ? W * (0.42 + r % 2 * 0.12) : scopeX - 24;
        for (let x = 10; x <= beamEndX; x += 12) {
          const frac = x / Math.max(1, beamEndX);
          const yBase = yStart + (scopeY - yStart) * frac * 0.45;
          const y = yBase + Math.sin(x * waveFreq - t * 6 + r) * waveAmp;
          if (x === 10) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = state.flarePhase === "active" && !state.shieldActive ? "rgba(255, 240, 150, 0.85)" : bandCfg.rayColor;
        ctx.lineWidth = state.flarePhase === "active" ? 2.6 : 1.5;
        ctx.stroke();
      }
      ctx.restore();
      if (this.art.haze) {
        const img = this.art.haze;
        const targetH = Math.max(H * 0.78, 130);
        const scale = targetH / img.height;
        const tileW = Math.max(1, img.width * scale);
        const speed = state.hazeBankActive ? 1.55 : 0.85;
        const offset = this.scrollX * speed % tileW;
        const yPos = H * 0.08;
        ctx.save();
        ctx.globalAlpha = Math.max(0.07, Math.min(0.98, hazeAlpha));
        for (let x = -offset; x < W; x += tileW) {
          ctx.drawImage(img, x, yPos, tileW + 1, targetH);
        }
        if (state.hazeBankActive) {
          ctx.globalAlpha = Math.max(0.12, hazeAlpha * 0.62);
          const bankGrad = ctx.createLinearGradient(0, yPos, 0, yPos + targetH * 0.85);
          bankGrad.addColorStop(0, "rgba(180, 130, 75, 0)");
          bankGrad.addColorStop(0.5, "rgba(205, 148, 82, 0.55)");
          bankGrad.addColorStop(1, "rgba(120, 90, 65, 0)");
          ctx.fillStyle = bankGrad;
          ctx.fillRect(0, yPos, W, targetH * 0.85);
        }
        ctx.restore();
      }
      if (this.art.telescope) {
        const bob = Math.sin(t * 1.9) * 3.5;
        const size = Math.max(58, Math.min(112, H * 0.44));
        ctx.save();
        ctx.drawImage(
          this.art.telescope,
          scopeX - size * 0.5,
          scopeY - size * 0.5 + bob,
          size,
          size
        );
        if (state.shieldActive) {
          ctx.strokeStyle = "#38f6ff";
          ctx.lineWidth = 3.5;
          ctx.shadowColor = "#38f6ff";
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.arc(scopeX - size * 0.15, scopeY + bob, size * 0.56, Math.PI * 0.62, Math.PI * 1.38);
          ctx.stroke();
          ctx.shadowBlur = 0;
        }
        ctx.restore();
      }
      if (W >= 680 && H >= 150) {
        ctx.save();
        ctx.font = '700 10px "Space Mono", monospace';
        ctx.shadowColor = "rgba(0, 0, 0, 0.92)";
        ctx.shadowBlur = 4;
        ctx.fillStyle = "rgba(220, 240, 255, 0.85)";
        ctx.fillText("UPPER HAZE DECK", 14, Math.round(H * 0.36));
        ctx.fillText("LOWER TROPOSPHERE", 14, Math.round(H * 0.78));
        ctx.restore();
      }
      const clarityPct = Math.round((1 - hazeAlpha) * 100);
      const pillText = `${bandCfg.label.toUpperCase()} (${bandCfg.rangeLabel})  \u2022  CLOUD CLARITY ${clarityPct}%`;
      ctx.save();
      ctx.font = '700 11px "Space Mono", monospace';
      const textW = ctx.measureText(pillText).width;
      const pillW = Math.min(W - 24, textW + 22);
      const pillX = W - pillW - 12;
      const pillY = 10;
      ctx.fillStyle = "rgba(6, 13, 24, 0.82)";
      ctx.strokeStyle = bandCfg.color;
      ctx.lineWidth = 1.2;
      this.roundRect(ctx, pillX, pillY, pillW, 24, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#eaf6ff";
      ctx.textBaseline = "middle";
      ctx.fillText(pillText, pillX + 11, pillY + 12.5, pillW - 18);
      ctx.restore();
    }
    drawOscilloscope(ctx, W, H, mission, state) {
      const bandCfg = BANDS[state.band];
      const t = state.elapsedTime;
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#07111e");
      bg.addColorStop(1, "#040912");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      const padLeft = W < 500 ? 34 : 52;
      const padRight = 32;
      const padTop = 28;
      const padBottom = 30;
      const plotW = Math.max(120, W - padLeft - padRight);
      const plotH = Math.max(70, H - padTop - padBottom);
      ctx.save();
      ctx.strokeStyle = "rgba(72, 136, 194, 0.16)";
      ctx.lineWidth = 1;
      const hLines = 4;
      for (let i = 0; i <= hLines; i++) {
        const y = padTop + plotH * i / hLines;
        ctx.beginPath();
        ctx.moveTo(padLeft, y);
        ctx.lineTo(padLeft + plotW, y);
        ctx.stroke();
      }
      const vLines = W < 480 ? 5 : 8;
      ctx.font = '700 10px "Space Mono", monospace';
      ctx.fillStyle = "rgba(154, 192, 224, 0.72)";
      ctx.textAlign = "center";
      for (let i = 0; i <= vLines; i++) {
        const frac = i / vLines;
        const x = padLeft + plotW * frac;
        ctx.beginPath();
        ctx.moveTo(x, padTop);
        ctx.lineTo(x, padTop + plotH);
        ctx.stroke();
        const um = bandCfg.minUm + (bandCfg.maxUm - bandCfg.minUm) * frac;
        ctx.fillText(`${um.toFixed(1)} \u03BCm`, x, padTop + plotH + 16);
      }
      ctx.textAlign = "right";
      ctx.fillStyle = "rgba(154, 192, 224, 0.65)";
      ctx.fillText("HIGH", padLeft - 6, padTop + 8);
      ctx.fillText("FLAT", padLeft - 6, padTop + plotH - 2);
      ctx.textAlign = "left";
      ctx.font = '700 11px "Chakra Petch", sans-serif';
      ctx.fillStyle = "#c8e4ff";
      ctx.fillText("LIVE TRANSMISSION SPECTRUM  (ABSORPTION DEPTH)", padLeft, 17);
      if (state.calibration < 70) {
        ctx.textAlign = "right";
        ctx.fillStyle = "#ffb74d";
        ctx.fillText(
          `DRIFT NOISE \u2022 CALIBRATION ${Math.round(state.calibration)}%`,
          padLeft + plotW,
          17
        );
      } else if (state.band === "optical") {
        ctx.textAlign = "right";
        ctx.fillStyle = "#7dd3fc";
        ctx.fillText("FLAT CLOUD LINE \u2014 SWITCH TO IR!", padLeft + plotW, 17);
      }
      ctx.restore();
      const samples = Math.min(240, Math.max(120, Math.floor(plotW / 3)));
      if (state.selectedMolecule) {
        const mol = MOLECULES[state.selectedMolecule];
        ctx.save();
        ctx.beginPath();
        for (let i = 0; i <= samples; i++) {
          const frac = i / samples;
          const um = bandCfg.minUm + (bandCfg.maxUm - bandCfg.minUm) * frac;
          const val = 0.24 + evaluateMoleculeTemplate(mol.id, um) * 0.68;
          const x = padLeft + frac * plotW;
          const y = padTop + (1 - val) * plotH;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = mol.color;
        ctx.lineWidth = 2.4;
        ctx.setLineDash([7, 5]);
        ctx.globalAlpha = 0.92;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '700 10px "Space Mono", monospace';
        ctx.textAlign = "center";
        for (const peak of mol.peaks) {
          if (peak.wavelengthUm >= bandCfg.minUm && peak.wavelengthUm <= bandCfg.maxUm) {
            const frac = (peak.wavelengthUm - bandCfg.minUm) / (bandCfg.maxUm - bandCfg.minUm);
            const x = padLeft + frac * plotW;
            const y = padTop + (1 - (0.24 + peak.strength * 0.68)) * plotH - 8;
            ctx.fillStyle = mol.color;
            ctx.fillText(`${mol.formula} ${peak.wavelengthUm.toFixed(1)}\u03BCm`, x, Math.max(padTop + 10, y));
          }
        }
        ctx.restore();
      }
      ctx.save();
      ctx.beginPath();
      let firstX = padLeft;
      for (let i = 0; i <= samples; i++) {
        const frac = i / samples;
        const um = bandCfg.minUm + (bandCfg.maxUm - bandCfg.minUm) * frac;
        const val = evaluateLiveSpectrum(mission, state, um, t);
        const x = padLeft + frac * plotW;
        const y = padTop + (1 - val) * plotH;
        if (i === 0) {
          firstX = x;
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      const isFlareFlood = state.flarePhase === "active" && !state.shieldActive;
      ctx.strokeStyle = isFlareFlood ? "#ffe066" : bandCfg.color;
      ctx.lineWidth = 2.6;
      ctx.shadowColor = isFlareFlood ? "#ffae00" : bandCfg.color;
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.lineTo(padLeft + plotW, padTop + plotH);
      ctx.lineTo(firstX, padTop + plotH);
      ctx.closePath();
      const fillGrad = ctx.createLinearGradient(0, padTop, 0, padTop + plotH);
      fillGrad.addColorStop(0, isFlareFlood ? "rgba(255, 210, 80, 0.32)" : "rgba(99, 210, 255, 0.20)");
      fillGrad.addColorStop(1, "rgba(9, 20, 38, 0.02)");
      ctx.fillStyle = fillGrad;
      ctx.fill();
      ctx.restore();
      const sweepFrac = t * 0.24 % 1;
      const sweepX = padLeft + sweepFrac * plotW;
      ctx.save();
      const sweepGrad = ctx.createLinearGradient(sweepX - 24, 0, sweepX + 2, 0);
      sweepGrad.addColorStop(0, "rgba(99, 210, 255, 0)");
      sweepGrad.addColorStop(1, "rgba(255, 255, 255, 0.16)");
      ctx.fillStyle = sweepGrad;
      ctx.fillRect(Math.max(padLeft, sweepX - 24), padTop, 26, plotH);
      ctx.restore();
      ctx.save();
      ctx.font = '700 10px "Space Mono", monospace';
      ctx.textAlign = "center";
      for (const molId of state.matchedMolecules) {
        const mol = MOLECULES[molId];
        for (const peak of mol.peaks) {
          if (peak.wavelengthUm >= bandCfg.minUm && peak.wavelengthUm <= bandCfg.maxUm) {
            const frac = (peak.wavelengthUm - bandCfg.minUm) / (bandCfg.maxUm - bandCfg.minUm);
            const x = padLeft + frac * plotW;
            const val = evaluateLiveSpectrum(mission, state, peak.wavelengthUm, t);
            const y = padTop + (1 - val) * plotH;
            ctx.fillStyle = mol.color;
            ctx.beginPath();
            ctx.arc(x, y, 4.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#06101c";
            ctx.fillRect(x - 16, Math.max(padTop + 2, y - 22), 32, 14);
            ctx.strokeStyle = mol.color;
            ctx.lineWidth = 1;
            ctx.strokeRect(x - 16, Math.max(padTop + 2, y - 22), 32, 14);
            ctx.fillStyle = mol.color;
            ctx.fillText(`\u2713${mol.formula}`, x, Math.max(padTop + 12, y - 12));
            break;
          }
        }
      }
      ctx.restore();
      if (state.hintActive && state.activeHint && !state.activeHint.needsBandSwitch) {
        const um = state.activeHint.peakWavelengthUm;
        if (um >= bandCfg.minUm && um <= bandCfg.maxUm) {
          const frac = (um - bandCfg.minUm) / (bandCfg.maxUm - bandCfg.minUm);
          const x = padLeft + frac * plotW;
          const val = evaluateLiveSpectrum(mission, state, um, t);
          const y = padTop + (1 - val) * plotH;
          const pulse = 10 + Math.sin(t * 7) * 4;
          ctx.save();
          ctx.strokeStyle = "#4ef2b8";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(x, y, pulse, 0, Math.PI * 2);
          ctx.stroke();
          ctx.font = '700 10px "Space Mono", monospace';
          ctx.fillStyle = "#4ef2b8";
          ctx.textAlign = "center";
          ctx.fillText(`ANOMALY ${um.toFixed(1)}\u03BCm`, x, Math.max(padTop + 12, y - pulse - 6));
          ctx.restore();
        }
      }
    }
    roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    unlockedMissionIndex: 0,
    completedMissions: [],
    seenConcepts: []
  };
  var STORAGE_KEY = "infrared_sky_decoder_save_v1";
  function createInitialState() {
    return {
      screen: "title",
      score: 0,
      lives: 3,
      maxLives: 3,
      missionIndex: 0,
      band: "optical",
      selectedMolecule: null,
      matchedMolecules: [],
      calibration: 100,
      signalIntegrity: 100,
      flarePhase: "idle",
      flareTimer: 0,
      flareCountdown: 0,
      shieldActive: false,
      shieldTimer: 0,
      shieldCooldown: 0,
      hazeBankActive: false,
      hazeBankTimer: 0,
      hazeBankCountdown: 0,
      calibrating: false,
      calTargetFreq: 50,
      calPlayerFreq: 20,
      hintActive: false,
      activeHint: null,
      tutorialStep: 0,
      activeConceptId: null,
      elapsedTime: 0,
      hazeOpacityVisual: BANDS.optical.baseHazeOpacity,
      matchFlashTimer: 0,
      matchFlashColor: "#2de2e6",
      missFlashTimer: 0,
      statusBanner: "",
      statusBannerTone: "info",
      statusBannerTimer: 0,
      paused: false,
      muted: false,
      player: {
        x: 0,
        y: 0,
        band: "optical",
        calibration: 100,
        matchedCount: 0
      }
    };
  }
  var InfraredSkyDecoder = class {
    state = createInitialState();
    save = structuredClone(DEFAULT_SAVE);
    renderer;
    audio = new LabAudio();
    rafId = 0;
    lastTs = 0;
    calCanvas;
    calCtx;
    // DOM refs
    elTitleOverlay = document.getElementById("titleOverlay");
    elBtnStart = document.getElementById("btnStart");
    elMissionName = document.getElementById("hudMissionName");
    elMissionProgress = document.getElementById("hudMissionProgress");
    elScore = document.getElementById("hudScore");
    elIntegrityFill = document.getElementById("hudIntegrityFill");
    elCalibrationFill = document.getElementById("hudCalibrationFill");
    elCalibrationVal = document.getElementById("hudCalibrationVal");
    elIntegrityVal = document.getElementById("hudIntegrityVal");
    elBtnMute = document.getElementById("btnMute");
    elBtnGuide = document.getElementById("btnGuide");
    elFloatingBanner = document.getElementById("floatingBanner");
    elTutorialBar = document.getElementById("tutorialBar");
    elTutorialTitle = document.getElementById("tutorialTitle");
    elTutorialBody = document.getElementById("tutorialBody");
    elHintCard = document.getElementById("hintCard");
    elHintText = document.getElementById("hintText");
    elBtnCloseHint = document.getElementById("btnCloseHint");
    elBandBtns = {
      optical: document.getElementById("btnBandOptical"),
      near_ir: document.getElementById("btnBandNearIr"),
      mid_ir: document.getElementById("btnBandMidIr")
    };
    elMolBtns = {
      H2O: document.getElementById("btnMolH2O"),
      CO2: document.getElementById("btnMolCO2"),
      SO2: document.getElementById("btnMolSO2"),
      CH4: document.getElementById("btnMolCH4")
    };
    elBtnMatch = document.getElementById("btnLockMatch");
    elBtnCalibrate = document.getElementById("btnCalibrate");
    elBtnShield = document.getElementById("btnShield");
    elBtnHint = document.getElementById("btnHint");
    // Modals
    elConceptModal = document.getElementById("conceptModal");
    elConceptBadge = document.getElementById("conceptBadge");
    elConceptTitle = document.getElementById("conceptTitle");
    elConceptBody = document.getElementById("conceptBody");
    elConceptTerm = document.getElementById("conceptTerm");
    elConceptDef = document.getElementById("conceptDef");
    elConceptTip = document.getElementById("conceptTip");
    elBtnConceptOk = document.getElementById("btnConceptOk");
    elCalModal = document.getElementById("calibrationModal");
    elCalSlider = document.getElementById("calSlider");
    elCalMatchPct = document.getElementById("calMatchPct");
    elBtnCalLock = document.getElementById("btnCalLock");
    elBtnCalCancel = document.getElementById("btnCalCancel");
    elResultModal = document.getElementById("resultModal");
    elResultBadge = document.getElementById("resultBadge");
    elResultTitle = document.getElementById("resultTitle");
    elResultClass = document.getElementById("resultClass");
    elResultSummary = document.getElementById("resultSummary");
    elResultMolecules = document.getElementById("resultMolecules");
    elResultScore = document.getElementById("resultScore");
    elBtnResultNext = document.getElementById("btnResultNext");
    elBtnResultReplay = document.getElementById("btnResultReplay");
    constructor() {
      const canvas = document.getElementById("scopeCanvas");
      this.renderer = new ScopeRenderer(canvas);
      this.calCanvas = document.getElementById("calCanvas");
      this.calCtx = this.calCanvas.getContext("2d");
      this.bindEvents();
      this.exposeWindowGame();
    }
    async init() {
      await Promise.all([
        document.fonts?.ready ?? Promise.resolve(),
        this.renderer.loadArt(),
        this.audio.preload(),
        this.hydrateSave()
      ]);
      this.state.muted = this.audio.isMuted();
      this.syncUi();
      registerAutoSave(
        () => ({
          [STORAGE_KEY]: {
            ...this.save,
            highScore: Math.max(this.save.highScore, this.state.score)
          }
        }),
        { intervalMs: 12e3 }
      );
      this.lastTs = performance.now();
      this.rafId = requestAnimationFrame(this.loop);
    }
    async hydrateSave() {
      const raw = await loadState(STORAGE_KEY, null);
      if (raw && typeof raw === "object") {
        this.save = {
          ...structuredClone(DEFAULT_SAVE),
          ...raw,
          highScore: Number.isFinite(raw.highScore) ? Number(raw.highScore) : 0,
          unlockedMissionIndex: Number.isFinite(raw.unlockedMissionIndex) ? Math.max(0, Math.min(MISSIONS.length - 1, Number(raw.unlockedMissionIndex))) : 0,
          completedMissions: Array.isArray(raw.completedMissions) ? raw.completedMissions : [],
          seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts : []
        };
      }
    }
    persistSave() {
      this.save.highScore = Math.max(this.save.highScore, this.state.score);
      void saveState(STORAGE_KEY, this.save);
    }
    bindEvents() {
      this.elBtnStart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("band");
        this.startMission(0);
      });
      for (const bandId of BAND_ORDER) {
        this.elBandBtns[bandId].addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.setBand(bandId);
        });
      }
      for (const molId of MOLECULE_ORDER) {
        this.elMolBtns[molId].addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.selectMolecule(molId);
        });
      }
      this.elBtnMatch.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.submitMatch();
      });
      this.elBtnCalibrate.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.triggerCalibration();
      });
      this.elBtnShield.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.activateShield();
      });
      this.elBtnHint.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.toggleHint();
      });
      this.elBtnCloseHint.addEventListener("click", () => {
        this.state.hintActive = false;
        this.syncUi();
      });
      this.elBtnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.state.muted = this.audio.toggleMute();
        this.syncUi();
      });
      this.elBtnGuide.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("hint");
        this.openConcept("concept_transmission", true);
      });
      this.elBtnConceptOk.addEventListener("click", () => {
        this.audio.play("band");
        this.state.activeConceptId = null;
        this.syncUi();
      });
      this.elCalSlider.addEventListener("input", () => {
        this.state.calPlayerFreq = Number(this.elCalSlider.value);
        this.renderCalibrationPreview();
      });
      this.elBtnCalLock.addEventListener("click", () => this.completeCalibration());
      this.elBtnCalCancel.addEventListener("click", () => {
        this.state.calibrating = false;
        this.syncUi();
      });
      this.elBtnResultNext.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("band");
        if (this.state.screen === "mission_complete") {
          const nextIdx = this.state.missionIndex + 1;
          if (nextIdx < MISSIONS.length) {
            this.startMission(nextIdx);
          } else {
            this.startMission(0);
          }
        } else {
          this.state.score = 0;
          this.startMission(0);
        }
      });
      this.elBtnResultReplay.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("band");
        this.startMission(this.state.missionIndex);
      });
      window.addEventListener("keydown", (e) => {
        if (e.repeat) return;
        const key = e.key.toLowerCase();
        if (this.state.screen === "title") {
          if (key === "enter" || key === " ") {
            e.preventDefault();
            this.audio.unlockAndStartBgm();
            this.startMission(0);
          }
          return;
        }
        if (this.state.activeConceptId) {
          if (key === "enter" || key === " " || key === "escape") {
            e.preventDefault();
            this.state.activeConceptId = null;
            this.syncUi();
          }
          return;
        }
        if (this.state.calibrating) {
          if (key === "arrowleft" || key === "a") {
            this.state.calPlayerFreq = Math.max(0, this.state.calPlayerFreq - 4);
            this.elCalSlider.value = String(this.state.calPlayerFreq);
            this.renderCalibrationPreview();
          } else if (key === "arrowright" || key === "d") {
            this.state.calPlayerFreq = Math.min(100, this.state.calPlayerFreq + 4);
            this.elCalSlider.value = String(this.state.calPlayerFreq);
            this.renderCalibrationPreview();
          } else if (key === "enter" || key === " ") {
            e.preventDefault();
            this.completeCalibration();
          } else if (key === "escape") {
            this.state.calibrating = false;
            this.syncUi();
          }
          return;
        }
        if (this.state.screen !== "playing") {
          if (key === "enter" || key === " ") {
            e.preventDefault();
            this.elBtnResultNext.click();
          }
          return;
        }
        if (key === "1") this.setBand("optical");
        else if (key === "2") this.setBand("near_ir");
        else if (key === "3") this.setBand("mid_ir");
        else if (key === "q") this.selectMolecule("H2O");
        else if (key === "w") this.selectMolecule("CO2");
        else if (key === "e") this.selectMolecule("SO2");
        else if (key === "r") this.selectMolecule("CH4");
        else if (key === " " || key === "enter") {
          e.preventDefault();
          this.submitMatch();
        } else if (key === "c") this.triggerCalibration();
        else if (key === "s") this.activateShield();
        else if (key === "h") this.toggleHint();
        else if (key === "m") {
          this.state.muted = this.audio.toggleMute();
          this.syncUi();
        }
      });
      window.addEventListener("resize", () => {
        this.renderer.resize();
      });
    }
    startMission(index = 0) {
      const clamped = Math.max(0, Math.min(MISSIONS.length - 1, index));
      const mission = MISSIONS[clamped];
      if (clamped === 0 && (this.state.screen === "victory" || this.state.screen === "gameover")) {
        this.state.score = 0;
      }
      this.state.screen = "playing";
      this.state.missionIndex = clamped;
      this.state.band = "optical";
      this.state.selectedMolecule = null;
      this.state.matchedMolecules = [];
      this.state.calibration = 100;
      this.state.signalIntegrity = 100;
      this.state.lives = 3;
      this.state.flarePhase = "idle";
      this.state.flareTimer = 0;
      this.state.flareCountdown = mission.flareIntervalSec > 0 ? mission.flareIntervalSec * 0.65 : 0;
      this.state.shieldActive = false;
      this.state.shieldTimer = 0;
      this.state.shieldCooldown = 0;
      this.state.hazeBankActive = false;
      this.state.hazeBankTimer = 0;
      this.state.hazeBankCountdown = mission.hazeBankIntervalSec > 0 ? mission.hazeBankIntervalSec * 0.55 : 0;
      this.state.calibrating = false;
      this.state.hintActive = false;
      this.state.activeHint = null;
      this.state.tutorialStep = mission.isTutorial ? 0 : -1;
      this.state.hazeOpacityVisual = BANDS.optical.baseHazeOpacity;
      this.state.matchFlashTimer = 0;
      this.state.missFlashTimer = 0;
      this.showBanner(`Target acquired: ${mission.name} \u2014 ${mission.subtitle}`, "info", 4);
      if (mission.introNoteId && !this.save.seenConcepts.includes(mission.introNoteId)) {
        this.openConcept(mission.introNoteId, false);
      }
      this.updatePlayerTelemetry();
      this.syncUi();
    }
    openConcept(id, force) {
      const note = CONCEPTS[id];
      if (!note) return;
      if (!force && this.save.seenConcepts.includes(id)) return;
      if (!this.save.seenConcepts.includes(id)) {
        this.save.seenConcepts.push(id);
        this.persistSave();
      }
      this.state.activeConceptId = id;
      this.syncUi();
    }
    setBand(band) {
      if (this.state.screen !== "playing") return;
      if (this.state.band === band) return;
      this.state.band = band;
      this.audio.play("band", band === "optical" ? 0.9 : band === "near_ir" ? 1.05 : 1.2);
      if (this.state.tutorialStep === 0 && band !== "optical") {
        this.state.tutorialStep = 1;
      }
      if (this.state.hintActive) {
        this.refreshHint();
      }
      this.showBanner(
        `${BANDS[band].label} (${BANDS[band].rangeLabel}): ${BANDS[band].summary}`,
        "info",
        3.4
      );
      this.updatePlayerTelemetry();
      this.syncUi();
    }
    selectMolecule(mol) {
      if (this.state.screen !== "playing") return;
      if (mol && this.state.matchedMolecules.includes(mol)) {
        this.showBanner(`${MOLECULES[mol].formula} is already confirmed on this world!`, "good", 2.2);
        return;
      }
      this.state.selectedMolecule = this.state.selectedMolecule === mol ? null : mol;
      this.audio.play("band", 1.15);
      if (this.state.tutorialStep === 1 && this.state.selectedMolecule) {
        this.state.tutorialStep = 2;
      }
      this.syncUi();
    }
    submitMatch() {
      if (this.state.screen !== "playing") return false;
      const molId = this.state.selectedMolecule;
      if (!molId) {
        this.showBanner("Select a molecule template (H\u2082O, CO\u2082, SO\u2082, CH\u2084) first!", "warn", 2.6);
        this.audio.play("miss");
        return false;
      }
      const mission = MISSIONS[this.state.missionIndex];
      if (this.state.matchedMolecules.includes(molId)) return false;
      if (this.state.band === "optical") {
        this.showBanner(
          "Optical light is blocked by haze! Switch to Near-IR or Mid-IR to confirm molecules.",
          "warn",
          3.5
        );
        this.audio.play("miss");
        this.state.missFlashTimer = 0.5;
        return false;
      }
      if (this.state.flarePhase === "active" && !this.state.shieldActive) {
        this.showBanner("Stellar Flare is flooding sensors! Engage SHIELD first.", "danger", 3);
        this.audio.play("miss");
        this.state.missFlashTimer = 0.5;
        return false;
      }
      if (this.state.calibration < 40) {
        this.showBanner("Instrument drift is too severe! Tap CALIBRATE to align the spectrum.", "warn", 3.2);
        this.audio.play("miss");
        this.state.missFlashTimer = 0.5;
        return false;
      }
      const isPresent = mission.targetMolecules.includes(molId);
      const visibility = getMoleculeBandVisibility(
        molId,
        this.state.band,
        this.state.hazeBankActive
      );
      if (isPresent && visibility < 0.22) {
        this.showBanner(
          `${MOLECULES[molId].formula} is obscured in ${BANDS[this.state.band].label}! Try Mid-IR to pierce the haze.`,
          "warn",
          3.5
        );
        this.audio.play("miss");
        this.state.missFlashTimer = 0.45;
        return false;
      }
      if (isPresent) {
        this.state.matchedMolecules.push(molId);
        this.state.selectedMolecule = null;
        const bonus = Math.round(150 + this.state.calibration * 1.5);
        this.state.score += bonus;
        this.state.matchFlashTimer = 0.7;
        this.state.matchFlashColor = MOLECULES[molId].color;
        this.audio.play("match");
        navigator.vibrate?.(18);
        const mol = MOLECULES[molId];
        this.showBanner(`Confirmed ${mol.formula} (${mol.name})! +${bonus} pts`, "good", 3.4);
        if (this.state.tutorialStep === 2) {
          this.state.tutorialStep = -1;
        }
        if (this.state.hintActive) {
          this.refreshHint();
        }
        if (this.state.matchedMolecules.length >= mission.targetMolecules.length) {
          this.completeMission();
        }
        this.updatePlayerTelemetry();
        this.syncUi();
        return true;
      } else {
        this.state.signalIntegrity = Math.max(0, this.state.signalIntegrity - 22);
        this.state.lives = Math.max(0, Math.ceil(this.state.signalIntegrity / 34));
        this.state.missFlashTimer = 0.65;
        this.audio.play("miss");
        navigator.vibrate?.([20, 30, 20]);
        this.showBanner(
          `No ${MOLECULES[molId].formula} peaks match this spectrum! Signal Integrity -22%.`,
          "danger",
          3.4
        );
        if (this.state.signalIntegrity <= 0) {
          this.triggerGameOver();
        }
        this.updatePlayerTelemetry();
        this.syncUi();
        return false;
      }
    }
    triggerCalibration() {
      if (this.state.screen !== "playing" || this.state.calibrating) return;
      this.state.calibrating = true;
      this.state.calTargetFreq = Math.round(25 + Math.random() * 53);
      this.state.calPlayerFreq = this.state.calTargetFreq > 50 ? 15 : 85;
      this.elCalSlider.value = String(this.state.calPlayerFreq);
      this.audio.play("hint", 0.9);
      this.syncUi();
      this.renderCalibrationPreview();
    }
    completeCalibration() {
      const diff = Math.abs(this.state.calTargetFreq - this.state.calPlayerFreq);
      if (diff <= 7) {
        this.state.calibration = 100;
        this.state.score += 75;
        this.state.calibrating = false;
        this.state.matchFlashTimer = 0.5;
        this.state.matchFlashColor = "#4ef2b8";
        this.audio.play("calibrate");
        this.showBanner("Spectrometer calibrated to 100%! Sharp light-frequency lock (+75 pts).", "good", 3);
        if (this.state.hintActive) this.refreshHint();
        this.updatePlayerTelemetry();
        this.syncUi();
      } else {
        this.audio.play("miss");
        this.elCalMatchPct.textContent = `Slide closer to align the cyan & gold waves!`;
      }
    }
    activateShield() {
      if (this.state.screen !== "playing") return;
      if (this.state.shieldActive || this.state.shieldCooldown > 0) return;
      this.state.shieldActive = true;
      this.state.shieldTimer = 5.5;
      this.state.shieldCooldown = 9;
      this.audio.play("shield");
      this.showBanner("Flare Attenuator Shield engaged! Starlight burst damped.", "good", 2.6);
      this.syncUi();
    }
    toggleHint() {
      if (this.state.screen !== "playing") return;
      this.state.hintActive = !this.state.hintActive;
      if (this.state.hintActive) {
        this.audio.play("hint");
        this.refreshHint();
      }
      this.syncUi();
    }
    refreshHint() {
      const mission = MISSIONS[this.state.missionIndex];
      this.state.activeHint = computeAnomalyHint(mission, this.state);
    }
    completeMission() {
      const mission = MISSIONS[this.state.missionIndex];
      const integrityBonus = Math.round(this.state.signalIntegrity * 2);
      this.state.score += integrityBonus;
      if (!this.save.completedMissions.includes(mission.id)) {
        this.save.completedMissions.push(mission.id);
      }
      this.save.unlockedMissionIndex = Math.max(
        this.save.unlockedMissionIndex,
        Math.min(MISSIONS.length - 1, this.state.missionIndex + 1)
      );
      this.persistSave();
      this.audio.play("victory");
      this.state.hintActive = false;
      this.state.calibrating = false;
      this.state.screen = this.state.missionIndex >= MISSIONS.length - 1 ? "victory" : "mission_complete";
      this.syncUi();
    }
    triggerGameOver() {
      this.persistSave();
      this.state.calibrating = false;
      this.state.hintActive = false;
      this.state.screen = "gameover";
      this.syncUi();
    }
    showBanner(text, tone, durationSec) {
      this.state.statusBanner = text;
      this.state.statusBannerTone = tone;
      this.state.statusBannerTimer = durationSec;
    }
    updatePlayerTelemetry() {
      this.state.player = {
        x: this.state.missionIndex,
        y: Math.round(this.state.signalIntegrity),
        band: this.state.band,
        calibration: Math.round(this.state.calibration),
        matchedCount: this.state.matchedMolecules.length
      };
    }
    step(dt) {
      const clampedDt = Math.min(0.1, Math.max(0, dt));
      this.state.elapsedTime += clampedDt;
      const targetHaze = getEffectiveHazeOpacity(this.state.band, this.state.hazeBankActive);
      this.state.hazeOpacityVisual += (targetHaze - this.state.hazeOpacityVisual) * Math.min(1, clampedDt * 5.2);
      if (this.state.matchFlashTimer > 0) {
        this.state.matchFlashTimer = Math.max(0, this.state.matchFlashTimer - clampedDt);
      }
      if (this.state.missFlashTimer > 0) {
        this.state.missFlashTimer = Math.max(0, this.state.missFlashTimer - clampedDt);
      }
      if (this.state.statusBannerTimer > 0) {
        this.state.statusBannerTimer = Math.max(0, this.state.statusBannerTimer - clampedDt);
      }
      if (this.state.screen !== "playing" || this.state.paused || this.state.activeConceptId || this.state.calibrating) {
        if (this.state.calibrating) {
          this.renderCalibrationPreview();
        }
        return;
      }
      const mission = MISSIONS[this.state.missionIndex];
      if (mission.driftRatePerSec > 0) {
        this.state.calibration = Math.max(
          12,
          this.state.calibration - mission.driftRatePerSec * clampedDt
        );
      }
      if (this.state.shieldActive) {
        this.state.shieldTimer -= clampedDt;
        if (this.state.shieldTimer <= 0) {
          this.state.shieldActive = false;
          this.state.shieldTimer = 0;
        }
      }
      if (this.state.shieldCooldown > 0) {
        this.state.shieldCooldown = Math.max(0, this.state.shieldCooldown - clampedDt);
      }
      if (mission.flareIntervalSec > 0) {
        if (this.state.flarePhase === "idle") {
          this.state.flareCountdown -= clampedDt;
          if (this.state.flareCountdown <= 0) {
            this.state.flarePhase = "warning";
            this.state.flareTimer = 3.2;
            this.audio.play("flare");
            this.showBanner("\u26A0 STELLAR FLARE INCOMING! Tap SHIELD (S) now!", "warn", 3.2);
          }
        } else if (this.state.flarePhase === "warning") {
          this.state.flareTimer -= clampedDt;
          if (this.state.flareTimer <= 0) {
            this.state.flarePhase = "active";
            this.state.flareTimer = 3.6;
            if (!this.state.shieldActive) {
              this.audio.play("flare", 1.25);
              this.showBanner("\u2600 STELLAR FLARE FLOODING SENSORS! Engage SHIELD!", "danger", 3.4);
            } else {
              this.showBanner("\u{1F6E1} Flare Shield absorbed the starlight burst! (+40 pts)", "good", 2.8);
              this.state.score += 40;
            }
          }
        } else if (this.state.flarePhase === "active") {
          this.state.flareTimer -= clampedDt;
          if (!this.state.shieldActive) {
            this.state.signalIntegrity = Math.max(0, this.state.signalIntegrity - 6.8 * clampedDt);
            this.state.lives = Math.max(0, Math.ceil(this.state.signalIntegrity / 34));
            if (this.state.signalIntegrity <= 0) {
              this.triggerGameOver();
            }
          }
          if (this.state.flareTimer <= 0) {
            this.state.flarePhase = "idle";
            this.state.flareCountdown = mission.flareIntervalSec;
          }
        }
      }
      if (mission.hazeBankIntervalSec > 0) {
        if (!this.state.hazeBankActive) {
          this.state.hazeBankCountdown -= clampedDt;
          if (this.state.hazeBankCountdown <= 0) {
            this.state.hazeBankActive = true;
            this.state.hazeBankTimer = 8.5;
            this.showBanner(
              "\u2601 THICK SILICATE HAZE BANK! Near-IR dimmed \u2014 push into Mid-IR (3)!",
              "warn",
              4.2
            );
          }
        } else {
          this.state.hazeBankTimer -= clampedDt;
          if (this.state.hazeBankTimer <= 0) {
            this.state.hazeBankActive = false;
            this.state.hazeBankCountdown = mission.hazeBankIntervalSec;
            this.showBanner("Silicate haze bank cleared \u2014 Near-IR visibility restored.", "info", 2.8);
          }
        }
      }
      this.updatePlayerTelemetry();
      this.syncLiveMeters();
    }
    renderCalibrationPreview() {
      const ctx = this.calCtx;
      if (!ctx) return;
      const W = this.calCanvas.width;
      const H = this.calCanvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#06101c";
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(110, 170, 220, 0.2)";
      ctx.beginPath();
      ctx.moveTo(0, H / 2);
      ctx.lineTo(W, H / 2);
      ctx.stroke();
      const targetCycles = 2 + this.state.calTargetFreq / 100 * 5;
      const playerCycles = 2 + this.state.calPlayerFreq / 100 * 5;
      const phase = this.state.elapsedTime * 3.5;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 3) {
        const y = H / 2 + Math.sin(x / W * Math.PI * 2 * targetCycles + phase) * (H * 0.34);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "#ffb74d";
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      const diff = Math.abs(this.state.calTargetFreq - this.state.calPlayerFreq);
      const aligned = diff <= 7;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 3) {
        const y = H / 2 + Math.sin(x / W * Math.PI * 2 * playerCycles + phase) * (H * 0.34);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = aligned ? "#4ef2b8" : "#38bdf8";
      ctx.lineWidth = 3;
      ctx.stroke();
      const matchPct = Math.max(0, Math.round(100 - diff * 1.6));
      this.elCalMatchPct.textContent = aligned ? `FREQUENCY LOCKED (${matchPct}%) \u2014 READY!` : `ALIGNMENT: ${matchPct}% \u2014 MATCH THE GOLD WAVE`;
      this.elCalMatchPct.style.color = aligned ? "#4ef2b8" : "#ffb74d";
      this.elBtnCalLock.disabled = !aligned;
    }
    syncLiveMeters() {
      const cal = Math.round(this.state.calibration);
      const sig = Math.round(this.state.signalIntegrity);
      this.elCalibrationFill.style.width = `${cal}%`;
      this.elCalibrationFill.style.background = cal < 50 ? "#ff5c77" : cal < 75 ? "#ffb74d" : "#4ef2b8";
      this.elCalibrationVal.textContent = `${cal}%`;
      this.elIntegrityFill.style.width = `${sig}%`;
      this.elIntegrityFill.style.background = sig < 35 ? "#ff5c77" : sig < 65 ? "#ffb74d" : "#38d9f5";
      this.elIntegrityVal.textContent = `${sig}%`;
      this.elScore.textContent = String(this.state.score);
      this.elBtnCalibrate.classList.toggle("btn-alert", cal < 70);
      if (this.state.shieldActive) {
        this.elBtnShield.textContent = `SHIELD ON (${Math.ceil(this.state.shieldTimer)}s)`;
        this.elBtnShield.classList.add("active");
        this.elBtnShield.classList.remove("btn-alert");
        this.elBtnShield.disabled = true;
      } else if (this.state.shieldCooldown > 0) {
        this.elBtnShield.textContent = `SHIELD (${Math.ceil(this.state.shieldCooldown)}s)`;
        this.elBtnShield.classList.remove("active", "btn-alert");
        this.elBtnShield.disabled = true;
      } else {
        this.elBtnShield.textContent = "SHIELD";
        this.elBtnShield.classList.remove("active");
        this.elBtnShield.classList.toggle(
          "btn-alert",
          this.state.flarePhase === "warning" || this.state.flarePhase === "active"
        );
        this.elBtnShield.disabled = false;
      }
      if (this.state.statusBannerTimer > 0 && this.state.screen === "playing") {
        this.elFloatingBanner.textContent = this.state.statusBanner;
        this.elFloatingBanner.dataset.tone = this.state.statusBannerTone;
        this.elFloatingBanner.classList.remove("hidden");
      } else {
        this.elFloatingBanner.classList.add("hidden");
      }
    }
    syncUi() {
      const mission = MISSIONS[this.state.missionIndex];
      this.elTitleOverlay.classList.toggle("hidden", this.state.screen !== "title");
      this.elMissionName.textContent = `${mission.name} \u2022 ${mission.index + 1}/${MISSIONS.length}`;
      this.elMissionProgress.textContent = `GASES ${this.state.matchedMolecules.length}/${mission.targetMolecules.length}`;
      this.elBtnMute.textContent = this.state.muted ? "\u{1F507}" : "\u{1F50A}";
      for (const bandId of BAND_ORDER) {
        this.elBandBtns[bandId].classList.toggle("active", this.state.band === bandId);
      }
      for (const molId of MOLECULE_ORDER) {
        const btn = this.elMolBtns[molId];
        const matched = this.state.matchedMolecules.includes(molId);
        const selected = this.state.selectedMolecule === molId;
        btn.classList.toggle("active", selected);
        btn.classList.toggle("matched", matched);
      }
      if (this.state.selectedMolecule) {
        const m = MOLECULES[this.state.selectedMolecule];
        this.elBtnMatch.textContent = `LOCK ${m.formula}`;
        this.elBtnMatch.disabled = false;
      } else {
        this.elBtnMatch.textContent = "LOCK MATCH";
        this.elBtnMatch.disabled = true;
      }
      if (this.state.screen === "playing" && this.state.tutorialStep >= 0 && this.state.tutorialStep < TUTORIAL_STEPS.length) {
        const step = TUTORIAL_STEPS[this.state.tutorialStep];
        this.elTutorialTitle.textContent = step.title;
        this.elTutorialBody.textContent = step.instruction;
        this.elTutorialBar.classList.remove("hidden");
      } else {
        this.elTutorialBar.classList.add("hidden");
      }
      if (this.state.screen === "playing" && this.state.hintActive && this.state.activeHint) {
        this.elHintText.textContent = this.state.activeHint.message;
        this.elHintCard.classList.remove("hidden");
        this.elBtnHint.classList.add("active");
      } else {
        this.elHintCard.classList.add("hidden");
        this.elBtnHint.classList.remove("active");
      }
      if (this.state.activeConceptId && CONCEPTS[this.state.activeConceptId]) {
        const note = CONCEPTS[this.state.activeConceptId];
        this.elConceptBadge.textContent = note.badge;
        this.elConceptTitle.textContent = note.title;
        this.elConceptBody.textContent = note.body;
        this.elConceptTerm.textContent = note.scienceTerm;
        this.elConceptDef.textContent = note.plainDefinition;
        this.elConceptTip.textContent = note.tip;
        this.elConceptModal.classList.remove("hidden");
      } else {
        this.elConceptModal.classList.add("hidden");
      }
      this.elCalModal.classList.toggle("hidden", !this.state.calibrating);
      const showResult = this.state.screen === "mission_complete" || this.state.screen === "victory" || this.state.screen === "gameover";
      this.elResultModal.classList.toggle("hidden", !showResult);
      if (showResult) {
        if (this.state.screen === "gameover") {
          this.elResultBadge.textContent = "SIGNAL LOST";
          this.elResultTitle.textContent = `${mission.name} Retrieval Interrupted`;
          this.elResultClass.textContent = "Sensor Integrity Depleted";
          this.elResultSummary.textContent = "Stellar flares or mismatches overwhelmed the spectrometer. Keep your Shield ready and use the Hint Wizard to verify peaks!";
          this.elResultMolecules.textContent = `Confirmed: ${this.state.matchedMolecules.length}/${mission.targetMolecules.length} gases`;
          this.elResultScore.textContent = `Score: ${this.state.score}  \u2022  Best: ${Math.max(this.save.highScore, this.state.score)}`;
          this.elBtnResultNext.textContent = "NEW EXPEDITION";
          this.elBtnResultReplay.textContent = "RETRY PLANET";
        } else if (this.state.screen === "victory") {
          this.elResultBadge.textContent = "ALL 5 EXOPLANETS DECODED!";
          this.elResultTitle.textContent = `${mission.name} Classified!`;
          this.elResultClass.textContent = mission.classification;
          this.elResultSummary.textContent = mission.classificationSummary;
          this.elResultMolecules.textContent = "Detected: " + mission.targetMolecules.map((id) => `${MOLECULES[id].formula} (${MOLECULES[id].name})`).join(" \u2022 ");
          this.elResultScore.textContent = `Final Score: ${this.state.score}  \u2022  Best: ${Math.max(this.save.highScore, this.state.score)}`;
          this.elBtnResultNext.textContent = "PLAY AGAIN";
          this.elBtnResultReplay.textContent = "REPLAY FINAL";
        } else {
          this.elResultBadge.textContent = `EXOPLANET ${mission.index + 1} OF ${MISSIONS.length} DECODED`;
          this.elResultTitle.textContent = `${mission.name} Classified!`;
          this.elResultClass.textContent = mission.classification;
          this.elResultSummary.textContent = mission.classificationSummary;
          this.elResultMolecules.textContent = "Detected: " + mission.targetMolecules.map((id) => `${MOLECULES[id].formula} (${MOLECULES[id].name})`).join(" \u2022 ");
          this.elResultScore.textContent = `Score: ${this.state.score}`;
          this.elBtnResultNext.textContent = `NEXT: ${MISSIONS[mission.index + 1].name}`;
          this.elBtnResultReplay.textContent = "REPLAY";
        }
      }
      this.syncLiveMeters();
    }
    loop = (ts) => {
      const dt = Math.min(0.1, Math.max(0, (ts - this.lastTs) / 1e3));
      this.lastTs = ts;
      this.step(dt);
      this.renderer.render(this.state, dt);
      this.rafId = requestAnimationFrame(this.loop);
    };
    exposeWindowGame() {
      const handle = {
        state: this.state,
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.step(dt);
          }
          this.renderer.render(this.state, dt);
        },
        pause: () => {
          this.state.paused = true;
        },
        resume: () => {
          this.state.paused = false;
        },
        startMission: (index) => this.startMission(index ?? 0),
        setBand: (band) => this.setBand(band),
        selectMolecule: (mol) => this.selectMolecule(mol),
        submitMatch: () => this.submitMatch(),
        triggerCalibration: () => this.triggerCalibration(),
        activateShield: () => this.activateShield(),
        toggleHint: () => this.toggleHint()
      };
      window.game = handle;
    }
  };
  var app = new InfraredSkyDecoder();
  void app.init();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS50cyIsICIuLi9zcmMvc3BlY3RydW0udHMiLCAiLi4vc3JjL3JlbmRlcmVyLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ2JhbmQnXG4gIHwgJ21hdGNoJ1xuICB8ICdtaXNzJ1xuICB8ICdjYWxpYnJhdGUnXG4gIHwgJ2ZsYXJlJ1xuICB8ICdzaGllbGQnXG4gIHwgJ2hpbnQnXG4gIHwgJ3ZpY3RvcnknO1xuXG5leHBvcnQgY2xhc3MgTGFiQXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnaW5mcmFyZWRfc2t5X2RlY29kZXJfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA2MCxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2FtYmllbnRfbGFiLm1wMycsXG4gICAgICBiYW5kOiAnYXNzZXRzL2F1ZGlvL3NmeF9iYW5kLndhdicsXG4gICAgICBtYXRjaDogJ2Fzc2V0cy9hdWRpby9zZnhfbWF0Y2gud2F2JyxcbiAgICAgIG1pc3M6ICdhc3NldHMvYXVkaW8vc2Z4X21pc3Mud2F2JyxcbiAgICAgIGNhbGlicmF0ZTogJ2Fzc2V0cy9hdWRpby9zZnhfY2FsaWJyYXRlLndhdicsXG4gICAgICBmbGFyZTogJ2Fzc2V0cy9hdWRpby9zZnhfZmxhcmUud2F2JyxcbiAgICAgIHNoaWVsZDogJ2Fzc2V0cy9hdWRpby9zZnhfc2hpZWxkLndhdicsXG4gICAgICBoaW50OiAnYXNzZXRzL2F1ZGlvL3NmeF9oaW50LndhdicsXG4gICAgICB2aWN0b3J5OiAnYXNzZXRzL2F1ZGlvL3NmeF92aWN0b3J5LndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDkwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5KGtleTogU2Z4S2V5LCByYXRlID0gMSk6IHZvaWQge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIHRoaXMubWdyLnBsYXlTZngoa2V5LCB7IHJhdGUsIGppdHRlcjogMC4wMyB9KTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUge1xuICBCYW5kQ29uZmlnLFxuICBCYW5kSWQsXG4gIENvbmNlcHROb3RlLFxuICBFeG9wbGFuZXRNaXNzaW9uLFxuICBNb2xlY3VsZUNvbmZpZyxcbiAgTW9sZWN1bGVJZCxcbiAgVHV0b3JpYWxTdGVwLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEJBTkRTOiBSZWNvcmQ8QmFuZElkLCBCYW5kQ29uZmlnPiA9IHtcbiAgb3B0aWNhbDoge1xuICAgIGlkOiAnb3B0aWNhbCcsXG4gICAgbGFiZWw6ICdPcHRpY2FsJyxcbiAgICBzaG9ydExhYmVsOiAnT1BUJyxcbiAgICByYW5nZUxhYmVsOiAnMC40IFx1MjAxMyAxLjAgXHUwM0JDbScsXG4gICAgbWluVW06IDAuNCxcbiAgICBtYXhVbTogMS4wLFxuICAgIGNvbG9yOiAnIzYzZDJmZicsXG4gICAgcmF5Q29sb3I6ICdyZ2JhKDEzNSwgMjE4LCAyNTUsIDAuNTUpJyxcbiAgICBiYXNlSGF6ZU9wYWNpdHk6IDAuOTQsXG4gICAgaGF6ZUJhbmtQZW5hbHR5OiAwLjk5LFxuICAgIHN1bW1hcnk6ICdWaXNpYmxlIGxpZ2h0IGJvdW5jZXMgb2ZmIHRpbnkgaGF6ZSBkcm9wbGV0cywgZmxhdHRlbmluZyB0aGUgc3BlY3RydW0uJyxcbiAgfSxcbiAgbmVhcl9pcjoge1xuICAgIGlkOiAnbmVhcl9pcicsXG4gICAgbGFiZWw6ICdOZWFyLUlSJyxcbiAgICBzaG9ydExhYmVsOiAnTklSJyxcbiAgICByYW5nZUxhYmVsOiAnMS4wIFx1MjAxMyA1LjIgXHUwM0JDbScsXG4gICAgbWluVW06IDEuMCxcbiAgICBtYXhVbTogNS4yLFxuICAgIGNvbG9yOiAnI2ZmYjc0ZCcsXG4gICAgcmF5Q29sb3I6ICdyZ2JhKDI1NSwgMTk2LCA5NCwgMC42MiknLFxuICAgIGJhc2VIYXplT3BhY2l0eTogMC40MixcbiAgICBoYXplQmFua1BlbmFsdHk6IDAuODAsXG4gICAgc3VtbWFyeTogJ0xvbmdlciB3YXZlcyBzbGlwIHBhc3QgbGlnaHQgbWlzdCwgcmV2ZWFsaW5nIEgyTywgQ0g0LCBhbmQgc3Ryb25nIENPMiBkaXBzLicsXG4gIH0sXG4gIG1pZF9pcjoge1xuICAgIGlkOiAnbWlkX2lyJyxcbiAgICBsYWJlbDogJ01pZC1JUicsXG4gICAgc2hvcnRMYWJlbDogJ01JUicsXG4gICAgcmFuZ2VMYWJlbDogJzUuMiBcdTIwMTMgMTIuMCBcdTAzQkNtJyxcbiAgICBtaW5VbTogNS4yLFxuICAgIG1heFVtOiAxMi4wLFxuICAgIGNvbG9yOiAnI2ZmNmI3YScsXG4gICAgcmF5Q29sb3I6ICdyZ2JhKDI1NSwgMTEyLCAxMzAsIDAuNjgpJyxcbiAgICBiYXNlSGF6ZU9wYWNpdHk6IDAuMTEsXG4gICAgaGF6ZUJhbmtQZW5hbHR5OiAwLjI4LFxuICAgIHN1bW1hcnk6ICdEZWVwIGluZnJhcmVkIHBpZXJjZXMgdGhpY2sgc2lsaWNhdGUgY2xvdWRzIHRvIHVuY292ZXIgaGlkZGVuIGdhc2VzIGxpa2UgU08yLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgQkFORF9PUkRFUjogQmFuZElkW10gPSBbJ29wdGljYWwnLCAnbmVhcl9pcicsICdtaWRfaXInXTtcblxuZXhwb3J0IGNvbnN0IE1PTEVDVUxFUzogUmVjb3JkPE1vbGVjdWxlSWQsIE1vbGVjdWxlQ29uZmlnPiA9IHtcbiAgSDJPOiB7XG4gICAgaWQ6ICdIMk8nLFxuICAgIGZvcm11bGE6ICdIXHUyMDgyTycsXG4gICAgbmFtZTogJ09jZWFuIFN0ZWFtJyxcbiAgICBuaWNrbmFtZTogJ1dhdGVyIFZhcG9yJyxcbiAgICBjb2xvcjogJyMyZGUyZTYnLFxuICAgIHBlYWtzOiBbXG4gICAgICB7IHdhdmVsZW5ndGhVbTogMS40LCB3aWR0aFVtOiAwLjE0LCBzdHJlbmd0aDogMC43MiB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDEuOSwgd2lkdGhVbTogMC4xNiwgc3RyZW5ndGg6IDAuODIgfSxcbiAgICAgIHsgd2F2ZWxlbmd0aFVtOiAyLjcsIHdpZHRoVW06IDAuMjAsIHN0cmVuZ3RoOiAwLjkyIH0sXG4gICAgICB7IHdhdmVsZW5ndGhVbTogNi4yLCB3aWR0aFVtOiAwLjQyLCBzdHJlbmd0aDogMC45NSB9LFxuICAgIF0sXG4gICAgYmVzdEJhbmRzOiBbJ25lYXJfaXInLCAnbWlkX2lyJ10sXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdXYXRlciB2YXBvciBhYnNvcmJzIGxpZ2h0IGFyb3VuZCAxLjQsIDEuOSwgMi43LCBhbmQgNi4yIFx1MDNCQ20uIEZpbmRpbmcgc3Ryb25nIHN0ZWFtIGhpbnRzIGF0IHdhcm0gb2NlYW5zIG9yIG1vaXN0IGNsb3VkcyEnLFxuICB9LFxuICBDTzI6IHtcbiAgICBpZDogJ0NPMicsXG4gICAgZm9ybXVsYTogJ0NPXHUyMDgyJyxcbiAgICBuYW1lOiAnVm9sY2FuaWMgQ2FyYm9uJyxcbiAgICBuaWNrbmFtZTogJ0NhcmJvbiBEaW94aWRlJyxcbiAgICBjb2xvcjogJyNmZjllNDQnLFxuICAgIHBlYWtzOiBbXG4gICAgICB7IHdhdmVsZW5ndGhVbTogMi44LCB3aWR0aFVtOiAwLjE1LCBzdHJlbmd0aDogMC41NiB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDQuMywgd2lkdGhVbTogMC4yMiwgc3RyZW5ndGg6IDEuMCB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDkuNiwgd2lkdGhVbTogMC4zNiwgc3RyZW5ndGg6IDAuNzggfSxcbiAgICBdLFxuICAgIGJlc3RCYW5kczogWyduZWFyX2lyJywgJ21pZF9pciddLFxuICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAnQ2FyYm9uIGRpb3hpZGUgbGVhdmVzIGFuIHVubWlzdGFrYWJsZSwgdG93ZXJpbmcgc3Bpa2UgYXQgNC4zIFx1MDNCQ20gKGFuZCA5LjYgXHUwM0JDbSBpbiBNaWQtSVIpLCBvZnRlbiB2ZW50ZWQgYnkgdm9sY2Fub2VzLicsXG4gIH0sXG4gIFNPMjoge1xuICAgIGlkOiAnU08yJyxcbiAgICBmb3JtdWxhOiAnU09cdTIwODInLFxuICAgIG5hbWU6ICdTdWxmdXIgUGx1bWUnLFxuICAgIG5pY2tuYW1lOiAnU3VsZnVyIERpb3hpZGUnLFxuICAgIGNvbG9yOiAnI2Y1ZTY2MycsXG4gICAgcGVha3M6IFtcbiAgICAgIHsgd2F2ZWxlbmd0aFVtOiA0LjA1LCB3aWR0aFVtOiAwLjEzLCBzdHJlbmd0aDogMC40OCB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDcuMzUsIHdpZHRoVW06IDAuMzAsIHN0cmVuZ3RoOiAwLjk2IH0sXG4gICAgICB7IHdhdmVsZW5ndGhVbTogOC42NSwgd2lkdGhVbTogMC4zMiwgc3RyZW5ndGg6IDAuODggfSxcbiAgICBdLFxuICAgIGJlc3RCYW5kczogWydtaWRfaXInXSxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ1N1bGZ1ciBkaW94aWRlIHNoaW5lcyBjbGVhcmVzdCBpbiBNaWQtSVIgd2l0aCBhIGRvdWJsZSBwZWFrIGF0IDcuMzUgYW5kIDguNjUgXHUwM0JDbSBcdTIwMTQgYSBjbGFzc2ljIGNsdWUgb2YgYWN0aXZlIHZvbGNhbmlzbSBvciBwaG90b2NoZW1pc3RyeSEnLFxuICB9LFxuICBDSDQ6IHtcbiAgICBpZDogJ0NINCcsXG4gICAgZm9ybXVsYTogJ0NIXHUyMDg0JyxcbiAgICBuYW1lOiAnTWV0aGFuZSBNaXN0JyxcbiAgICBuaWNrbmFtZTogJ01ldGhhbmUnLFxuICAgIGNvbG9yOiAnI2M3N2RmZicsXG4gICAgcGVha3M6IFtcbiAgICAgIHsgd2F2ZWxlbmd0aFVtOiAyLjMsIHdpZHRoVW06IDAuMTUsIHN0cmVuZ3RoOiAwLjY4IH0sXG4gICAgICB7IHdhdmVsZW5ndGhVbTogMy4zLCB3aWR0aFVtOiAwLjE5LCBzdHJlbmd0aDogMC45NCB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDcuNywgd2lkdGhVbTogMC4zNCwgc3RyZW5ndGg6IDAuODYgfSxcbiAgICBdLFxuICAgIGJlc3RCYW5kczogWyduZWFyX2lyJywgJ21pZF9pciddLFxuICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAnTWV0aGFuZSBjcmVhdGVzIGEgY3Jpc3AgbmVlZGxlIHBlYWsgYXQgMy4zIFx1MDNCQ20gaW4gTmVhci1JUiBhbmQgYW5vdGhlciBhdCA3LjcgXHUwM0JDbSBpbiBNaWQtSVIuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBNT0xFQ1VMRV9PUkRFUjogTW9sZWN1bGVJZFtdID0gWydIMk8nLCAnQ08yJywgJ1NPMicsICdDSDQnXTtcblxuZXhwb3J0IGNvbnN0IE1JU1NJT05TOiBFeG9wbGFuZXRNaXNzaW9uW10gPSBbXG4gIHtcbiAgICBpZDogJ2syLTE4YicsXG4gICAgaW5kZXg6IDAsXG4gICAgbmFtZTogJ0syLTE4YicsXG4gICAgc3VidGl0bGU6ICdTdGVhbSBCZW5lYXRoIHRoZSBNaXN0JyxcbiAgICBjbGFzc2lmaWNhdGlvbjogJ0h5Y2VhbiBPY2VhbiBXb3JsZCcsXG4gICAgY2xhc3NpZmljYXRpb25TdW1tYXJ5OlxuICAgICAgJ0JlbmVhdGggdGhlIGhpZ2gtYWx0aXR1ZGUgaGF6ZSwgc3Ryb25nIEhcdTIwODJPIHN0ZWFtIGFuZCBDSFx1MjA4NCBtZXRoYW5lIHBvaW50IHRvIGEgZGVlcCBoeWRyb2dlbi1yaWNoIG9jZWFuIHdvcmxkLicsXG4gICAgdGFyZ2V0TW9sZWN1bGVzOiBbJ0gyTycsICdDSDQnXSxcbiAgICBkZWNveU5vaXNlOiAwLjAzLFxuICAgIGRyaWZ0UmF0ZVBlclNlYzogMCxcbiAgICBmbGFyZUludGVydmFsU2VjOiAwLFxuICAgIGhhemVCYW5rSW50ZXJ2YWxTZWM6IDAsXG4gICAgc3VyZmFjZVRpbnQ6ICcjMTZjOWQ0JyxcbiAgICBpc1R1dG9yaWFsOiB0cnVlLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0cmFwcGlzdC0xYycsXG4gICAgaW5kZXg6IDEsXG4gICAgbmFtZTogJ1RSQVBQSVNULTFjJyxcbiAgICBzdWJ0aXRsZTogJ1ZvbGNhbmljIENhcmJvbiBTa3knLFxuICAgIGNsYXNzaWZpY2F0aW9uOiAnVm9sY2FuaWMgR3JlZW5ob3VzZScsXG4gICAgY2xhc3NpZmljYXRpb25TdW1tYXJ5OlxuICAgICAgJ1NoYXJwIENPXHUyMDgyIGFuZCBTT1x1MjA4MiBzaWduYXR1cmVzIHJldmVhbCBhY3RpdmUgdm9sY2FuaWMgb3V0Z2Fzc2luZyB0cmFwcGVkIHVuZGVyIGEgaGF6eSBzaWxpY2F0ZSBkZWNrLicsXG4gICAgdGFyZ2V0TW9sZWN1bGVzOiBbJ0NPMicsICdTTzInXSxcbiAgICBkZWNveU5vaXNlOiAwLjA0LFxuICAgIGRyaWZ0UmF0ZVBlclNlYzogMi42LFxuICAgIGZsYXJlSW50ZXJ2YWxTZWM6IDAsXG4gICAgaGF6ZUJhbmtJbnRlcnZhbFNlYzogMCxcbiAgICBzdXJmYWNlVGludDogJyNmZjdiMzknLFxuICAgIGludHJvTm90ZUlkOiAnY29uY2VwdF9jYWxpYnJhdGlvbicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3dhc3AtMzliJyxcbiAgICBpbmRleDogMixcbiAgICBuYW1lOiAnV0FTUC0zOWInLFxuICAgIHN1YnRpdGxlOiAnRmxhcmUgU3Rvcm0gR2lhbnQnLFxuICAgIGNsYXNzaWZpY2F0aW9uOiAnUGhvdG9jaGVtaWNhbCBIb3QgU2F0dXJuJyxcbiAgICBjbGFzc2lmaWNhdGlvblN1bW1hcnk6XG4gICAgICAnU3RhcmxpZ2h0IGNoZW1pc3RyeSBjb29rcyB1cCBTT1x1MjA4MiBhbG9uZ3NpZGUgSFx1MjA4Mk8gYW5kIENPXHUyMDgyIFx1MjAxNCBhIHJlYWwtd29ybGQgYnJlYWt0aHJvdWdoIG9mIGluZnJhcmVkIHNwYWNlIHNwZWN0cm9zY29weSEnLFxuICAgIHRhcmdldE1vbGVjdWxlczogWydIMk8nLCAnQ08yJywgJ1NPMiddLFxuICAgIGRlY295Tm9pc2U6IDAuMDQ1LFxuICAgIGRyaWZ0UmF0ZVBlclNlYzogMi44LFxuICAgIGZsYXJlSW50ZXJ2YWxTZWM6IDE3LFxuICAgIGhhemVCYW5rSW50ZXJ2YWxTZWM6IDAsXG4gICAgc3VyZmFjZVRpbnQ6ICcjZTY5ZjQ1JyxcbiAgICBpbnRyb05vdGVJZDogJ2NvbmNlcHRfZmxhcmUnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdnai0xMjE0YicsXG4gICAgaW5kZXg6IDMsXG4gICAgbmFtZTogJ0dKLTEyMTRiJyxcbiAgICBzdWJ0aXRsZTogJ1RoaWNrIFNpbGljYXRlIEhhemUgQmFuaycsXG4gICAgY2xhc3NpZmljYXRpb246ICdIYXp5IFN1Yi1OZXB0dW5lJyxcbiAgICBjbGFzc2lmaWNhdGlvblN1bW1hcnk6XG4gICAgICAnRGVuc2UgbWluZXJhbCBjbG91ZHMgYmxpbmRlZCBvcHRpY2FsIHRlbGVzY29wZXMgZm9yIHllYXJzLCBidXQgTWlkLUlSIHdhdmVsZW5ndGhzIGN1dCBzdHJhaWdodCB0aHJvdWdoIHRvIEhcdTIwODJPLCBDT1x1MjA4MiwgYW5kIENIXHUyMDg0LicsXG4gICAgdGFyZ2V0TW9sZWN1bGVzOiBbJ0gyTycsICdDTzInLCAnQ0g0J10sXG4gICAgZGVjb3lOb2lzZTogMC4wNSxcbiAgICBkcmlmdFJhdGVQZXJTZWM6IDMuMSxcbiAgICBmbGFyZUludGVydmFsU2VjOiAyMSxcbiAgICBoYXplQmFua0ludGVydmFsU2VjOiAxNixcbiAgICBzdXJmYWNlVGludDogJyM4YjdhZTgnLFxuICAgIGludHJvTm90ZUlkOiAnY29uY2VwdF9oYXplX2JhbmsnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdsaHMtMTE0MGInLFxuICAgIGluZGV4OiA0LFxuICAgIG5hbWU6ICdMSFMtMTE0MGInLFxuICAgIHN1YnRpdGxlOiAnRGVlcCBCaW9zcGhlcmUgU3VydmV5JyxcbiAgICBjbGFzc2lmaWNhdGlvbjogJ1RlbXBlcmF0ZSBXYXRlciAmIFZvbGNhbmljIFdvcmxkJyxcbiAgICBjbGFzc2lmaWNhdGlvblN1bW1hcnk6XG4gICAgICAnTWFzdGVyeSBhY2hpZXZlZCEgWW91IHNlcGFyYXRlZCBvY2VhbiBzdGVhbSAoSFx1MjA4Mk8pIGFuZCBtZXRoYW5lIChDSFx1MjA4NCkgZnJvbSB2b2xjYW5pYyBDT1x1MjA4MiBhbmQgU09cdTIwODIgdGhyb3VnaCBmbGFyZXMgYW5kIHNpbGljYXRlIGhhemUuJyxcbiAgICB0YXJnZXRNb2xlY3VsZXM6IFsnSDJPJywgJ0NPMicsICdTTzInLCAnQ0g0J10sXG4gICAgZGVjb3lOb2lzZTogMC4wNTUsXG4gICAgZHJpZnRSYXRlUGVyU2VjOiAzLjUsXG4gICAgZmxhcmVJbnRlcnZhbFNlYzogMTYsXG4gICAgaGF6ZUJhbmtJbnRlcnZhbFNlYzogMTUsXG4gICAgc3VyZmFjZVRpbnQ6ICcjMmRlMmU2JyxcbiAgICBpbnRyb05vdGVJZDogJ2NvbmNlcHRfbWFzdGVyeScsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVFM6IFJlY29yZDxzdHJpbmcsIENvbmNlcHROb3RlPiA9IHtcbiAgY29uY2VwdF90cmFuc21pc3Npb246IHtcbiAgICBpZDogJ2NvbmNlcHRfdHJhbnNtaXNzaW9uJyxcbiAgICBiYWRnZTogJ09QVElDUyAxMDEnLFxuICAgIHRpdGxlOiAnV2h5IElzIHRoZSBPcHRpY2FsIExpbmUgRmxhdD8nLFxuICAgIGJvZHk6ICdXaGVuIHN0YXJsaWdodCBwYXNzZXMgdGhyb3VnaCBhIHBsYW5ldFx1MjAxOXMgYWlyLCBoaWdoLWFsdGl0dWRlIGNsb3VkcyBibG9jayB2aXNpYmxlIChPcHRpY2FsKSBsaWdodCBsaWtlIGZvZyBvbiBhIHJvYWQuIFN3aXRjaGluZyB0byBsb25nZXIgSW5mcmFyZWQgd2F2ZXMgbGV0cyBsaWdodCBwYXNzIHJpZ2h0IHRocm91Z2ggdGhlIGhhemUhJyxcbiAgICBzY2llbmNlVGVybTogJ1RyYW5zbWlzc2lvbiBTcGVjdHJ1bScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0EgZ3JhcGggc2hvd2luZyB3aGljaCBjb2xvcnMgb2Ygc3RhcmxpZ2h0IGFyZSBhYnNvcmJlZCBieSBnYXNlcyBpbiBhbiBleG9wbGFuZXRcdTIwMTlzIGF0bW9zcGhlcmUuJyxcbiAgICB0aXA6ICdTd2l0Y2ggZnJvbSBPcHRpY2FsIHRvIE5lYXItSVIgb3IgTWlkLUlSIHRvIHdhdGNoIHRoZSBjbG91ZCBkZWNrIHR1cm4gdHJhbnNwYXJlbnQhJyxcbiAgfSxcbiAgY29uY2VwdF9jYWxpYnJhdGlvbjoge1xuICAgIGlkOiAnY29uY2VwdF9jYWxpYnJhdGlvbicsXG4gICAgYmFkZ2U6ICdORVcgU1lTVEVNOiBJTlNUUlVNRU5UIERSSUZUJyxcbiAgICB0aXRsZTogJ0tlZXAgdGhlIFNwZWN0cm9tZXRlciBUdW5lZCEnLFxuICAgIGJvZHk6ICdTcGFjZSB0ZWxlc2NvcGVzIHdhcm0gYW5kIGNvb2wgaW4gb3JiaXQsIGNhdXNpbmcgbWlycm9ycyB0byBkcmlmdCBzbGlnaHRseSBvdXQgb2YgYWxpZ25tZW50LiBXaGVuIENhbGlicmF0aW9uIGRyb3BzLCB5b3VyIHNwZWN0cnVtIGdldHMgZnV6enkgYW5kIGhhcmRlciB0byByZWFkLicsXG4gICAgc2NpZW5jZVRlcm06ICdGcmVxdWVuY3kgQ2FsaWJyYXRpb24nLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdTb3J0aW5nIGluY29taW5nIGxpZ2h0IHdhdmVzIGludG8gdGhlaXIgZXhhY3Qgd2F2ZWxlbmd0aHMsIGp1c3QgbGlrZSB0dW5pbmcgYSByYWRpbyBzbyB0aGUgbXVzaWMgc291bmRzIGNyeXN0YWwgY2xlYXIuJyxcbiAgICB0aXA6ICdUYXAgQ0FMSUJSQVRFIChvciBwcmVzcyBDKSB3aGVuZXZlciBDYWxpYnJhdGlvbiBkcm9wcyBiZWxvdyA3MCUsIHRoZW4gc2xpZGUgdGhlIHdhdmUgdG8gbWF0Y2ggdGhlIHRhcmdldCEnLFxuICB9LFxuICBjb25jZXB0X2ZsYXJlOiB7XG4gICAgaWQ6ICdjb25jZXB0X2ZsYXJlJyxcbiAgICBiYWRnZTogJ05FVyBIQVpBUkQ6IFNURUxMQVIgRkxBUkUnLFxuICAgIHRpdGxlOiAnSW5jb21pbmcgU3RhcmxpZ2h0IEJ1cnN0IScsXG4gICAgYm9keTogJ1JlZCBkd2FyZiBhbmQgYWN0aXZlIHN0YXJzIGVydXB0IHdpdGggc3VkZGVuIFN0ZWxsYXIgRmxhcmVzLiBBIGZsYXJlIGZsb29kcyB0aGUgc2Vuc2l0aXZlIGluZnJhcmVkIGRldGVjdG9ycyB3aXRoIGJyaWdodCBub2lzZSBhbmQgZGFtYWdlcyBTaWduYWwgSW50ZWdyaXR5LicsXG4gICAgc2NpZW5jZVRlcm06ICdBdHRlbnVhdG9yIFNoaWVsZCcsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0EgcHJvdGVjdGl2ZSBsaWdodCBmaWx0ZXIgdGhhdCBkaW1zIHN1ZGRlbiBidXJzdHMgb2Ygc3RhcmxpZ2h0IHNvIHRoZSB0ZWxlc2NvcGUgc2Vuc29ycyBzdGF5IHNhZmUuJyxcbiAgICB0aXA6ICdXYXRjaCBmb3IgdGhlIGFtYmVyIEZMQVJFIFdBUk5JTkchIFRhcCBTSElFTEQgKG9yIHByZXNzIFMpIGJlZm9yZSB0aGUgYnVyc3QgaGl0cy4nLFxuICB9LFxuICBjb25jZXB0X2hhemVfYmFuazoge1xuICAgIGlkOiAnY29uY2VwdF9oYXplX2JhbmsnLFxuICAgIGJhZGdlOiAnTkVXIEhBWkFSRDogU0lMSUNBVEUgSEFaRSBCQU5LJyxcbiAgICB0aXRsZTogJ0RlbnNlIENsb3VkIERlY2sgQXBwcm9hY2hpbmchJyxcbiAgICBib2R5OiAnU29tZSBleG9wbGFuZXRzIGhhdmUgc3dpcmxpbmcgY2xvdWRzIG1hZGUgb2YgdGlueSByb2NrLWxpa2Ugc2lsaWNhdGUgZHJvcGxldHMuIFRoaWNrIEhhemUgQmFua3MgY2FuIG11ZmZsZSBldmVuIE5lYXItSVIgd2F2ZWxlbmd0aHMhJyxcbiAgICBzY2llbmNlVGVybTogJ01pZC1JbmZyYXJlZCBXaW5kb3cgKDVcdTIwMTMxMiBcdTAzQkNtKScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0V4dHJhLWxvbmcgaW5mcmFyZWQgbGlnaHQgd2F2ZXMgdGhhdCBhcmUgbXVjaCBsYXJnZXIgdGhhbiBoYXplIHBhcnRpY2xlcywgbGV0dGluZyBhc3Ryb25vbWVycyBwZWVrIHN0cmFpZ2h0IHRocm91Z2ggZGVuc2UgY2xvdWRzLicsXG4gICAgdGlwOiAnV2hlbiBhIFRoaWNrIEhhemUgQmFuayByb2xscyBpbiwgc3dpdGNoIHRvIE1pZC1JUiAoa2V5IDMpIHRvIGtlZXAgcmVhZGluZyBoaWRkZW4gbW9sZWN1bGFyIHNwaWtlcyEnLFxuICB9LFxuICBjb25jZXB0X21hc3Rlcnk6IHtcbiAgICBpZDogJ2NvbmNlcHRfbWFzdGVyeScsXG4gICAgYmFkZ2U6ICdGSU5BTCBSRVRSSUVWQUwnLFxuICAgIHRpdGxlOiAnRnVsbCBBdG1vc3BoZXJpYyBSZXRyaWV2YWwnLFxuICAgIGJvZHk6ICdUaGlzIHBsYW5ldCBob3N0cyBhbGwgZm91ciBtYWpvciBnYXNlcyEgQ29tYmluZSBldmVyeXRoaW5nIHlvdSBsZWFybmVkOiBzd2l0Y2ggYmFuZHMgdG8gYmVhdCBoYXplIGJhbmtzLCBjYWxpYnJhdGUgb3V0IGRyaWZ0LCBhbmQgc2hpZWxkIGFnYWluc3Qgc3RlbGxhciBmbGFyZXMuJyxcbiAgICBzY2llbmNlVGVybTogJ0F0bW9zcGhlcmljIFJldHJpZXZhbCcsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ1dvcmtpbmcgYmFja3dhcmQgZnJvbSBhIHBsYW5ldFx1MjAxOXMgbGlnaHQgc3BlY3RydW0gdG8gZmlndXJlIG91dCB3aGF0IGdhc2VzIG1ha2UgdXAgaXRzIHNreS4nLFxuICAgIHRpcDogJ1VzZSB0aGUgSGludCBXaXphcmQgYW55dGltZSBpZiB5b3Ugd2FudCB0aGUgQW5vbWFseSBEZXRlY3RvciB0byBmbGFnIHRoZSBzdHJvbmdlc3QgdW5pZGVudGlmaWVkIHNwaWtlLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAgaWQ6ICdvYnNlcnZlX2ZsYXQnLFxuICAgIHRpdGxlOiAnU3RlcCAxIG9mIDMgXHUyMDE0IFBlZXIgUGFzdCB0aGUgQ2xvdWRzJyxcbiAgICBpbnN0cnVjdGlvbjpcbiAgICAgICdSaWdodCBub3cgeW91IGFyZSBpbiBPcHRpY2FsICh2aXNpYmxlKSBsaWdodC4gTm90aWNlIGhvdyB0aGUgc2lsaWNhdGUgaGF6ZSBmbGF0dGVucyB0aGUgc3BlY3RydW0gaW50byBhIHN0cmFpZ2h0IGxpbmUhIFRhcCBORUFSLUlSIG9yIE1JRC1JUiB0byBtYWtlIHRoZSBjbG91ZHMgdHVybiB0cmFuc3BhcmVudC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwcmV2aWV3X21vbGVjdWxlJyxcbiAgICB0aXRsZTogJ1N0ZXAgMiBvZiAzIFx1MjAxNCBNYXRjaCBhIEZpbmdlcnByaW50JyxcbiAgICBpbnN0cnVjdGlvbjpcbiAgICAgICdMb29rIGF0IHRob3NlIHNoYXJwIHNwaWtlcyEgVGFwIGEgbW9sZWN1bGUgYnV0dG9uIGJlbG93ICh0cnkgSFx1MjA4Mk8gT2NlYW4gU3RlYW0pIHRvIG92ZXJsYXkgaXRzIGRvdHRlZCBmaW5nZXJwcmludCBvbiB0aGUgZ3JhcGgsIG9yIHRhcCBISU5UIFdJWkFSRCBmb3IgaGVscC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjb25maXJtX21hdGNoJyxcbiAgICB0aXRsZTogJ1N0ZXAgMyBvZiAzIFx1MjAxNCBMb2NrIEluIFlvdXIgRGlzY292ZXJ5JyxcbiAgICBpbnN0cnVjdGlvbjpcbiAgICAgICdXaGVuIHRoZSBkb3R0ZWQgdGVtcGxhdGUgbGluZXMgdXAgd2l0aCB0aGUgbGl2ZSBzcGVjdHJ1bSBwZWFrcywgdGFwIExPQ0sgTUFUQ0ggKG9yIHByZXNzIFNwYWNlKSB0byBjb25maXJtIHRoZSBnYXMhIE1hdGNoIGJvdGggZ2FzZXMgdG8gY2xhc3NpZnkgSzItMThiLicsXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IEJBTkRTLCBNT0xFQ1VMRVMgfSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHR5cGUgeyBBbm9tYWx5SGludCwgQmFuZElkLCBFeG9wbGFuZXRNaXNzaW9uLCBHYW1lU3RhdGUsIE1vbGVjdWxlSWQgfSBmcm9tICcuL3R5cGVzJztcblxuZnVuY3Rpb24gZ2F1c3NpYW4oeDogbnVtYmVyLCBjZW50ZXI6IG51bWJlciwgd2lkdGg6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IHogPSAoeCAtIGNlbnRlcikgLyB3aWR0aDtcbiAgcmV0dXJuIE1hdGguZXhwKC0wLjUgKiB6ICogeik7XG59XG5cbi8qKiBFZmZlY3RpdmUgaGF6ZSBvcGFjaXR5ICgwLi4xKSBmb3IgdGhlIGFjdGl2ZSBiYW5kICYgaGF6ZSBiYW5rIHN0YXRlICovXG5leHBvcnQgZnVuY3Rpb24gZ2V0RWZmZWN0aXZlSGF6ZU9wYWNpdHkoYmFuZDogQmFuZElkLCBoYXplQmFua0FjdGl2ZTogYm9vbGVhbik6IG51bWJlciB7XG4gIGNvbnN0IGNmZyA9IEJBTkRTW2JhbmRdO1xuICByZXR1cm4gaGF6ZUJhbmtBY3RpdmUgPyBjZmcuaGF6ZUJhbmtQZW5hbHR5IDogY2ZnLmJhc2VIYXplT3BhY2l0eTtcbn1cblxuLyoqXG4gKiBFdmFsdWF0ZXMgYSBzaW5nbGUgbW9sZWN1bGUncyBjbGVhbiByZWZlcmVuY2UgdGVtcGxhdGUgYW1wbGl0dWRlICgwLi4xKVxuICogYXQgd2F2ZWxlbmd0aCBgdW1gLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZXZhbHVhdGVNb2xlY3VsZVRlbXBsYXRlKG1vbGVjdWxlSWQ6IE1vbGVjdWxlSWQsIHVtOiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBtb2wgPSBNT0xFQ1VMRVNbbW9sZWN1bGVJZF07XG4gIGxldCBzdW0gPSAwO1xuICBmb3IgKGNvbnN0IHBlYWsgb2YgbW9sLnBlYWtzKSB7XG4gICAgc3VtICs9IHBlYWsuc3RyZW5ndGggKiBnYXVzc2lhbih1bSwgcGVhay53YXZlbGVuZ3RoVW0sIHBlYWsud2lkdGhVbSk7XG4gIH1cbiAgcmV0dXJuIE1hdGgubWluKDEsIHN1bSk7XG59XG5cbi8qKlxuICogRXZhbHVhdGVzIHRoZSBsaXZlIHRyYW5zbWlzc2lvbiBzcGVjdHJ1bSAobm9ybWFsaXplZCAwLi4xIHRyYW5zaXQgZGVwdGgpXG4gKiBhdCB3YXZlbGVuZ3RoIGB1bWAgZm9yIHRoZSBjdXJyZW50IG1pc3Npb24gYW5kIGluc3RydW1lbnQgY29uZGl0aW9ucy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlTGl2ZVNwZWN0cnVtKFxuICBtaXNzaW9uOiBFeG9wbGFuZXRNaXNzaW9uLFxuICBzdGF0ZTogR2FtZVN0YXRlLFxuICB1bTogbnVtYmVyLFxuICB0aW1lU2VjOiBudW1iZXIsXG4pOiBudW1iZXIge1xuICBjb25zdCBoYXplID0gZ2V0RWZmZWN0aXZlSGF6ZU9wYWNpdHkoc3RhdGUuYmFuZCwgc3RhdGUuaGF6ZUJhbmtBY3RpdmUpO1xuICAvLyBUcmFuc3BhcmVuY3kgZmFjdG9yOiAwID0gY29tcGxldGVseSBvYnNjdXJlZCBieSBmbGF0IGNsb3VkIGRlY2ssIDEgPSBjcnlzdGFsIGNsZWFyXG4gIGNvbnN0IGNsYXJpdHkgPSBNYXRoLm1heCgwLjA0LCAxIC0gaGF6ZSAqIDAuOTYpO1xuXG4gIC8vIEluc3RydW1lbnQgZHJpZnQgc2hpZnRzIHdhdmVsZW5ndGhzIHNsaWdodGx5ICYgYWRkcyBub2lzZVxuICBjb25zdCBkcmlmdEZhY3RvciA9IE1hdGgubWF4KDAsICgxMDAgLSBzdGF0ZS5jYWxpYnJhdGlvbikgLyAxMDApO1xuICBjb25zdCB3YXZlbGVuZ3RoU2hpZnQgPSBkcmlmdEZhY3RvciAqIDAuMTggKiBNYXRoLnNpbih0aW1lU2VjICogMS40KTtcblxuICAvLyBTdW0gbW9sZWN1bGFyIGFic29ycHRpb24gcGVha3MgcHJlc2VudCBvbiB0aGlzIHBsYW5ldFxuICBsZXQgc2lnbmFsID0gMDtcbiAgZm9yIChjb25zdCBtb2xJZCBvZiBtaXNzaW9uLnRhcmdldE1vbGVjdWxlcykge1xuICAgIGNvbnN0IHZhbCA9IGV2YWx1YXRlTW9sZWN1bGVUZW1wbGF0ZShtb2xJZCwgdW0gKyB3YXZlbGVuZ3RoU2hpZnQpO1xuICAgIHNpZ25hbCA9IE1hdGgubWF4KHNpZ25hbCwgdmFsICogMC44NCkgKyB2YWwgKiAwLjE0O1xuICB9XG4gIHNpZ25hbCA9IE1hdGgubWluKDEsIHNpZ25hbCk7XG5cbiAgLy8gRmxhdCBjbG91ZCBkZWNrIGNvbnRpbnV1bSBmbG9vcjogaGlnaCBoYXplIHJhaXNlcyB0aGUgYmFzZWxpbmUgYW5kIHNxdWFzaGVzIHBlYWtzXG4gIGNvbnN0IGZsYXRDbG91ZEZsb29yID0gMC4yMiArIGhhemUgKiAwLjI2O1xuICBsZXQgdmFsdWUgPSBmbGF0Q2xvdWRGbG9vciArIHNpZ25hbCAqIGNsYXJpdHkgKiAwLjY4O1xuXG4gIC8vIEdlbnRsZSBsaXZlIHBob3RvbiBzaG90IG5vaXNlICsgY2FsaWJyYXRpb24gaml0dGVyXG4gIGNvbnN0IGJhc2VOb2lzZSA9XG4gICAgKE1hdGguc2luKHVtICogMzcuMyArIHRpbWVTZWMgKiA1LjIpICogMC41ICtcbiAgICAgIE1hdGguY29zKHVtICogODMuMSAtIHRpbWVTZWMgKiAzLjcpICogMC41KSAqXG4gICAgKG1pc3Npb24uZGVjb3lOb2lzZSAqIDAuNDUgKyBkcmlmdEZhY3RvciAqIDAuMTQpO1xuICB2YWx1ZSArPSBiYXNlTm9pc2U7XG5cbiAgLy8gU3RlbGxhciBmbGFyZSBjaGFubmVsIGZsb29kaW5nIChpZiBhY3RpdmUgYW5kIG5vdCBzaGllbGRlZClcbiAgaWYgKHN0YXRlLmZsYXJlUGhhc2UgPT09ICdhY3RpdmUnKSB7XG4gICAgaWYgKHN0YXRlLnNoaWVsZEFjdGl2ZSkge1xuICAgICAgdmFsdWUgKz0gTWF0aC5zaW4odW0gKiAxOCArIHRpbWVTZWMgKiAxNCkgKiAwLjAzO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBzdXJnZSA9IDAuMzYgKyAwLjE2ICogTWF0aC5zaW4odW0gKiAxMSArIHRpbWVTZWMgKiAyMik7XG4gICAgICB2YWx1ZSA9IE1hdGgubWluKDAuOTksIHZhbHVlICsgc3VyZ2UpO1xuICAgIH1cbiAgfSBlbHNlIGlmIChzdGF0ZS5mbGFyZVBoYXNlID09PSAnd2FybmluZycpIHtcbiAgICB2YWx1ZSArPSBNYXRoLnNpbih1bSAqIDI1ICsgdGltZVNlYyAqIDEyKSAqIDAuMDI1O1xuICB9XG5cbiAgcmV0dXJuIE1hdGgubWF4KDAuMDUsIE1hdGgubWluKDAuOTgsIHZhbHVlKSk7XG59XG5cbi8qKlxuICogUmV0dXJucyBob3cgc3Ryb25nbHkgYG1vbGVjdWxlSWRgIGlzIHZpc2libGUgaW4gdGhlIGFjdGl2ZSBiYW5kIHJpZ2h0IG5vdyAoMC4uMSkuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRNb2xlY3VsZUJhbmRWaXNpYmlsaXR5KFxuICBtb2xlY3VsZUlkOiBNb2xlY3VsZUlkLFxuICBiYW5kOiBCYW5kSWQsXG4gIGhhemVCYW5rQWN0aXZlOiBib29sZWFuLFxuKTogbnVtYmVyIHtcbiAgY29uc3QgYmFuZENmZyA9IEJBTkRTW2JhbmRdO1xuICBjb25zdCBtb2wgPSBNT0xFQ1VMRVNbbW9sZWN1bGVJZF07XG4gIGxldCBiZXN0UGVhayA9IDA7XG4gIGZvciAoY29uc3QgcGVhayBvZiBtb2wucGVha3MpIHtcbiAgICBpZiAocGVhay53YXZlbGVuZ3RoVW0gPj0gYmFuZENmZy5taW5VbSAmJiBwZWFrLndhdmVsZW5ndGhVbSA8PSBiYW5kQ2ZnLm1heFVtKSB7XG4gICAgICBiZXN0UGVhayA9IE1hdGgubWF4KGJlc3RQZWFrLCBwZWFrLnN0cmVuZ3RoKTtcbiAgICB9XG4gIH1cbiAgY29uc3QgaGF6ZSA9IGdldEVmZmVjdGl2ZUhhemVPcGFjaXR5KGJhbmQsIGhhemVCYW5rQWN0aXZlKTtcbiAgY29uc3QgY2xhcml0eSA9IE1hdGgubWF4KDAuMDQsIDEgLSBoYXplICogMC45Nik7XG4gIHJldHVybiBiZXN0UGVhayAqIGNsYXJpdHk7XG59XG5cbi8qKlxuICogU3BlY3RyYWwgQW5vbWFseSBEZXRlY3RvciAoSGludCBXaXphcmQpOlxuICogRmluZHMgdGhlIGNsZWFyZXN0IHVuaWRlbnRpZmllZCBtb2xlY3VsYXIgc3Bpa2UgYW5kIGdpdmVzIHBsYWluIEstMTIgZ3VpZGFuY2UuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlQW5vbWFseUhpbnQoXG4gIG1pc3Npb246IEV4b3BsYW5ldE1pc3Npb24sXG4gIHN0YXRlOiBHYW1lU3RhdGUsXG4pOiBBbm9tYWx5SGludCB8IG51bGwge1xuICBjb25zdCByZW1haW5pbmcgPSBtaXNzaW9uLnRhcmdldE1vbGVjdWxlcy5maWx0ZXIoXG4gICAgKG0pID0+ICFzdGF0ZS5tYXRjaGVkTW9sZWN1bGVzLmluY2x1ZGVzKG0pLFxuICApO1xuICBpZiAocmVtYWluaW5nLmxlbmd0aCA9PT0gMCkgcmV0dXJuIG51bGw7XG5cbiAgY29uc3QgbmVlZHNDYWxpYnJhdGlvbiA9IHN0YXRlLmNhbGlicmF0aW9uIDwgNjA7XG5cbiAgLy8gRmlyc3QgY2hlY2sgaWYgYW55IHJlbWFpbmluZyBtb2xlY3VsZSBoYXMgYSBzdHJvbmcgY2xlYXIgcGVhayBpbiB0aGUgQ1VSUkVOVCBiYW5kXG4gIGxldCBiZXN0TW9sOiBNb2xlY3VsZUlkID0gcmVtYWluaW5nWzBdO1xuICBsZXQgYmVzdEJhbmQ6IEJhbmRJZCA9IHN0YXRlLmJhbmQ7XG4gIGxldCBiZXN0VmlzID0gLTE7XG4gIGxldCBiZXN0UGVha1VtID0gMy4wO1xuXG4gIGNvbnN0IGJhbmRzVG9TZWFyY2g6IEJhbmRJZFtdID0gW3N0YXRlLmJhbmQsICdtaWRfaXInLCAnbmVhcl9pciddO1xuXG4gIGZvciAoY29uc3QgbW9sSWQgb2YgcmVtYWluaW5nKSB7XG4gICAgZm9yIChjb25zdCBiIG9mIGJhbmRzVG9TZWFyY2gpIHtcbiAgICAgIGNvbnN0IHZpcyA9IGdldE1vbGVjdWxlQmFuZFZpc2liaWxpdHkobW9sSWQsIGIsIHN0YXRlLmhhemVCYW5rQWN0aXZlKTtcbiAgICAgIC8vIFNsaWdodCBwcmVmZXJlbmNlIGZvciBzdGF5aW5nIGluIGN1cnJlbnQgYmFuZCBpZiBhbHJlYWR5IHZlcnkgY2xlYXJcbiAgICAgIGNvbnN0IHNjb3JlID0gdmlzICsgKGIgPT09IHN0YXRlLmJhbmQgJiYgdmlzID49IDAuNDUgPyAwLjE1IDogMCk7XG4gICAgICBpZiAoc2NvcmUgPiBiZXN0VmlzKSB7XG4gICAgICAgIGJlc3RWaXMgPSBzY29yZTtcbiAgICAgICAgYmVzdE1vbCA9IG1vbElkO1xuICAgICAgICBiZXN0QmFuZCA9IGI7XG4gICAgICAgIGNvbnN0IGJDZmcgPSBCQU5EU1tiXTtcbiAgICAgICAgY29uc3QgcGVha3NJbkJhbmQgPSBNT0xFQ1VMRVNbbW9sSWRdLnBlYWtzLmZpbHRlcihcbiAgICAgICAgICAocCkgPT4gcC53YXZlbGVuZ3RoVW0gPj0gYkNmZy5taW5VbSAmJiBwLndhdmVsZW5ndGhVbSA8PSBiQ2ZnLm1heFVtLFxuICAgICAgICApO1xuICAgICAgICBpZiAocGVha3NJbkJhbmQubGVuZ3RoID4gMCkge1xuICAgICAgICAgIHBlYWtzSW5CYW5kLnNvcnQoKGEsIGMpID0+IGMuc3RyZW5ndGggLSBhLnN0cmVuZ3RoKTtcbiAgICAgICAgICBiZXN0UGVha1VtID0gcGVha3NJbkJhbmRbMF0ud2F2ZWxlbmd0aFVtO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgbW9sQ2ZnID0gTU9MRUNVTEVTW2Jlc3RNb2xdO1xuICBjb25zdCBiYW5kQ2ZnID0gQkFORFNbYmVzdEJhbmRdO1xuICBjb25zdCBuZWVkc0JhbmRTd2l0Y2ggPSBiZXN0QmFuZCAhPT0gc3RhdGUuYmFuZDtcblxuICBsZXQgbWVzc2FnZTogc3RyaW5nO1xuICBpZiAobmVlZHNDYWxpYnJhdGlvbikge1xuICAgIG1lc3NhZ2UgPSBgSW5zdHJ1bWVudCBkcmlmdCBpcyBtYWtpbmcgcGVha3MgZnV6enkhIFRhcCBDQUxJQlJBVEUgZmlyc3QsIHRoZW4gbG9vayBuZWFyICR7YmVzdFBlYWtVbS50b0ZpeGVkKDEpfSBcdTAzQkNtIGluICR7YmFuZENmZy5sYWJlbH0gZm9yICR7bW9sQ2ZnLmZvcm11bGF9ICgke21vbENmZy5uYW1lfSkuYDtcbiAgfSBlbHNlIGlmIChuZWVkc0JhbmRTd2l0Y2gpIHtcbiAgICBtZXNzYWdlID0gYEhhemUgaXMgaGlkaW5nIHRoaXMgZ2FzIGluICR7QkFORFNbc3RhdGUuYmFuZF0ubGFiZWx9LiBTd2l0Y2ggdG8gJHtiYW5kQ2ZnLmxhYmVsfSAoJHtiYW5kQ2ZnLnJhbmdlTGFiZWx9KSBcdTIwMTQgdGhlcmUgaXMgYSBzdHJvbmcgJHttb2xDZmcuZm9ybXVsYX0gKCR7bW9sQ2ZnLm5hbWV9KSBzcGlrZSBuZWFyICR7YmVzdFBlYWtVbS50b0ZpeGVkKDEpfSBcdTAzQkNtIWA7XG4gIH0gZWxzZSB7XG4gICAgbWVzc2FnZSA9IGBBbm9tYWx5IGRldGVjdGVkIG5lYXIgJHtiZXN0UGVha1VtLnRvRml4ZWQoMSl9IFx1MDNCQ20hIFRyeSBzZWxlY3RpbmcgJHttb2xDZmcuZm9ybXVsYX0gKCR7bW9sQ2ZnLm5hbWV9KSB0byBzZWUgaWYgaXRzIGRvdHRlZCBmaW5nZXJwcmludCBsaW5lcyB1cCwgdGhlbiBwcmVzcyBMT0NLIE1BVENILmA7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIG1vbGVjdWxlSWQ6IGJlc3RNb2wsXG4gICAgcmVjb21tZW5kZWRCYW5kOiBiZXN0QmFuZCxcbiAgICBwZWFrV2F2ZWxlbmd0aFVtOiBiZXN0UGVha1VtLFxuICAgIG1lc3NhZ2UsXG4gICAgbmVlZHNCYW5kU3dpdGNoLFxuICAgIG5lZWRzQ2FsaWJyYXRpb24sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgQkFORFMsIE1JU1NJT05TLCBNT0xFQ1VMRVMgfSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHsgZXZhbHVhdGVMaXZlU3BlY3RydW0sIGV2YWx1YXRlTW9sZWN1bGVUZW1wbGF0ZSB9IGZyb20gJy4vc3BlY3RydW0nO1xuaW1wb3J0IHR5cGUgeyBFeG9wbGFuZXRNaXNzaW9uLCBHYW1lU3RhdGUgfSBmcm9tICcuL3R5cGVzJztcblxuaW50ZXJmYWNlIExvYWRlZEFydCB7XG4gIHN0YXJmaWVsZDogSFRNTEltYWdlRWxlbWVudCB8IG51bGw7XG4gIHN1cmZhY2U6IEhUTUxJbWFnZUVsZW1lbnQgfCBudWxsO1xuICBoYXplOiBIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbDtcbiAgdGVsZXNjb3BlOiBIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbDtcbn1cblxuZnVuY3Rpb24gbG9hZEltYWdlKHNyYzogc3RyaW5nKTogUHJvbWlzZTxIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbD4ge1xuICByZXR1cm4gbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHtcbiAgICBjb25zdCBpbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICBpbWcub25sb2FkID0gKCkgPT4gcmVzb2x2ZShpbWcpO1xuICAgIGltZy5vbmVycm9yID0gKCkgPT4gcmVzb2x2ZShudWxsKTtcbiAgICBpbWcuc3JjID0gc3JjO1xuICB9KTtcbn1cblxuZXhwb3J0IGNsYXNzIFNjb3BlUmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgYXJ0OiBMb2FkZWRBcnQgPSB7XG4gICAgc3RhcmZpZWxkOiBudWxsLFxuICAgIHN1cmZhY2U6IG51bGwsXG4gICAgaGF6ZTogbnVsbCxcbiAgICB0ZWxlc2NvcGU6IG51bGwsXG4gIH07XG4gIHByaXZhdGUgd2lkdGggPSA5NjA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gNTQwO1xuICBwcml2YXRlIGRwciA9IDE7XG4gIHByaXZhdGUgc2Nyb2xsWCA9IDA7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJzJEIGNhbnZhcyBjb250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gIH1cblxuICBhc3luYyBsb2FkQXJ0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IFtzdGFyZmllbGQsIHN1cmZhY2UsIGhhemUsIHRlbGVzY29wZV0gPSBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgICBsb2FkSW1hZ2UoJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9zcGFjZV9zdGFyZmllbGQucG5nJyksXG4gICAgICBsb2FkSW1hZ2UoJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9leG9wbGFuZXRfc3VyZmFjZS5wbmcnKSxcbiAgICAgIGxvYWRJbWFnZSgnYXNzZXRzL2JhY2tncm91bmRzL2hhemVfY2xvdWRzLnBuZycpLFxuICAgICAgbG9hZEltYWdlKCdhc3NldHMvc3ByaXRlcy90ZWxlc2NvcGVfc2NvcGUucG5nJyksXG4gICAgXSk7XG4gICAgdGhpcy5hcnQgPSB7IHN0YXJmaWVsZCwgc3VyZmFjZSwgaGF6ZSwgdGVsZXNjb3BlIH07XG4gIH1cblxuICByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IHcgPSBNYXRoLm1heCgyNDAsIE1hdGguZmxvb3IocmVjdC53aWR0aCkpO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCgyMDAsIE1hdGguZmxvb3IocmVjdC5oZWlnaHQpKTtcbiAgICBjb25zdCBkcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICBpZiAodyAhPT0gdGhpcy53aWR0aCB8fCBoICE9PSB0aGlzLmhlaWdodCB8fCBkcHIgIT09IHRoaXMuZHByKSB7XG4gICAgICB0aGlzLndpZHRoID0gdztcbiAgICAgIHRoaXMuaGVpZ2h0ID0gaDtcbiAgICAgIHRoaXMuZHByID0gZHByO1xuICAgICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLmZsb29yKHcgKiBkcHIpO1xuICAgICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5mbG9vcihoICogZHByKTtcbiAgICB9XG4gIH1cblxuICByZW5kZXIoc3RhdGU6IEdhbWVTdGF0ZSwgZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucmVzaXplKCk7XG4gICAgaWYgKCFzdGF0ZS5wYXVzZWQpIHtcbiAgICAgIHRoaXMuc2Nyb2xsWCArPSBkdCAqIDI2O1xuICAgIH1cblxuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNjYWxlKHRoaXMuZHByLCB0aGlzLmRwcik7XG5cbiAgICBjb25zdCBXID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBIID0gdGhpcy5oZWlnaHQ7XG4gICAgY29uc3QgbWlzc2lvbiA9IE1JU1NJT05TW3N0YXRlLm1pc3Npb25JbmRleF0gPz8gTUlTU0lPTlNbMF07XG5cbiAgICAvLyBTcGxpdCBjYW52YXMgaW50byBVcHBlciBBdG1vc3BoZXJpYyBDdXRhd2F5ICg0OCUpIGFuZCBMb3dlciBPc2NpbGxvc2NvcGUgKDUyJSlcbiAgICBjb25zdCBzcGxpdFkgPSBNYXRoLnJvdW5kKEggKiAwLjQ4KTtcblxuICAgIC8vIENsZWFyIGRhcmsgb2JzaWRpYW4gYmFja2dyb3VuZFxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzA1MGExMic7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIFcsIEgpO1xuXG4gICAgLy8gMS4gRHJhdyBVcHBlciBBdG1vc3BoZXJpYyBDdXRhd2F5IFNjb3BlXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJlY3QoMCwgMCwgVywgc3BsaXRZKTtcbiAgICBjdHguY2xpcCgpO1xuICAgIHRoaXMuZHJhd0F0bW9zcGhlcmljQ3V0YXdheShjdHgsIFcsIHNwbGl0WSwgbWlzc2lvbiwgc3RhdGUpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBDcmlzcCBkaXZpZGVyIGJhciBiZXR3ZWVuIGN1dGF3YXkgYW5kIG9zY2lsbG9zY29wZVxuICAgIGNvbnN0IGRpdkdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgc3BsaXRZIC0gMiwgVywgc3BsaXRZICsgMik7XG4gICAgZGl2R3JhZC5hZGRDb2xvclN0b3AoMCwgJyMxMzI3NDInKTtcbiAgICBkaXZHcmFkLmFkZENvbG9yU3RvcCgwLjUsIEJBTkRTW3N0YXRlLmJhbmRdLmNvbG9yKTtcbiAgICBkaXZHcmFkLmFkZENvbG9yU3RvcCgxLCAnIzEzMjc0MicpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBkaXZHcmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCBzcGxpdFkgLSAxLCBXLCAyKTtcblxuICAgIC8vIDIuIERyYXcgTG93ZXIgVHJhbnNtaXNzaW9uIFNwZWN0cnVtIE9zY2lsbG9zY29wZVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZSgwLCBzcGxpdFkpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgucmVjdCgwLCAwLCBXLCBIIC0gc3BsaXRZKTtcbiAgICBjdHguY2xpcCgpO1xuICAgIHRoaXMuZHJhd09zY2lsbG9zY29wZShjdHgsIFcsIEggLSBzcGxpdFksIG1pc3Npb24sIHN0YXRlKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gU3VidGxlIG1hdGNoL21pc3MgZmVlZGJhY2sgZWRnZSBnbG93XG4gICAgaWYgKHN0YXRlLm1hdGNoRmxhc2hUaW1lciA+IDApIHtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0YXRlLm1hdGNoRmxhc2hDb2xvcjtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IE1hdGgubWluKDAuODUsIHN0YXRlLm1hdGNoRmxhc2hUaW1lciAqIDEuNik7XG4gICAgICBjdHgubGluZVdpZHRoID0gNjtcbiAgICAgIGN0eC5zdHJva2VSZWN0KDMsIDMsIFcgLSA2LCBIIC0gNik7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUubWlzc0ZsYXNoVGltZXIgPiAwKSB7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmNGQ2ZCc7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBNYXRoLm1pbigwLjg1LCBzdGF0ZS5taXNzRmxhc2hUaW1lciAqIDEuOCk7XG4gICAgICBjdHgubGluZVdpZHRoID0gNjtcbiAgICAgIGN0eC5zdHJva2VSZWN0KDMsIDMsIFcgLSA2LCBIIC0gNik7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdBdG1vc3BoZXJpY0N1dGF3YXkoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgVzogbnVtYmVyLFxuICAgIEg6IG51bWJlcixcbiAgICBtaXNzaW9uOiBFeG9wbGFuZXRNaXNzaW9uLFxuICAgIHN0YXRlOiBHYW1lU3RhdGUsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHQgPSBzdGF0ZS5lbGFwc2VkVGltZTtcbiAgICBjb25zdCBiYW5kQ2ZnID0gQkFORFNbc3RhdGUuYmFuZF07XG4gICAgY29uc3QgaGF6ZUFscGhhID0gc3RhdGUuaGF6ZU9wYWNpdHlWaXN1YWw7XG5cbiAgICAvLyBEZWVwIHNwYWNlIHN0YXJmaWVsZCBiYWNrZHJvcFxuICAgIGlmICh0aGlzLmFydC5zdGFyZmllbGQpIHtcbiAgICAgIGNvbnN0IGltZyA9IHRoaXMuYXJ0LnN0YXJmaWVsZDtcbiAgICAgIGNvbnN0IHNjYWxlID0gTWF0aC5tYXgoVyAvIGltZy53aWR0aCwgSCAvIGltZy5oZWlnaHQpO1xuICAgICAgY29uc3QgZHcgPSBpbWcud2lkdGggKiBzY2FsZTtcbiAgICAgIGNvbnN0IGRoID0gaW1nLmhlaWdodCAqIHNjYWxlO1xuICAgICAgY3R4LmRyYXdJbWFnZShpbWcsIDAsIChIIC0gZGgpICogMC41LCBkdywgZGgpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBiZyA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCAwLCBXLCBIKTtcbiAgICAgIGJnLmFkZENvbG9yU3RvcCgwLCAnIzA5MTQyNicpO1xuICAgICAgYmcuYWRkQ29sb3JTdG9wKDEsICcjMDQwODEwJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYmc7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgVywgSCk7XG4gICAgfVxuXG4gICAgLy8gSG9zdCBzdGFyIGZsYXJlIGNvcm9uYSBvbiBmYXIgbGVmdCBlZGdlXG4gICAgY29uc3QgZmxhcmVCb29zdCA9XG4gICAgICBzdGF0ZS5mbGFyZVBoYXNlID09PSAnYWN0aXZlJ1xuICAgICAgICA/IDEuN1xuICAgICAgICA6IHN0YXRlLmZsYXJlUGhhc2UgPT09ICd3YXJuaW5nJ1xuICAgICAgICAgID8gMS4xNSArIDAuMjUgKiBNYXRoLnNpbih0ICogMTQpXG4gICAgICAgICAgOiAwLjc1ICsgMC4wOCAqIE1hdGguc2luKHQgKiAyLjQpO1xuICAgIGNvbnN0IHN0YXJSYWRpdXMgPSBNYXRoLm1heCg4NSwgSCAqIDAuNjIpICogZmxhcmVCb29zdDtcbiAgICBjb25zdCBzdGFyR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgwLCBIICogMC40NSwgNiwgMCwgSCAqIDAuNDUsIHN0YXJSYWRpdXMpO1xuICAgIGlmIChzdGF0ZS5mbGFyZVBoYXNlID09PSAnYWN0aXZlJykge1xuICAgICAgc3RhckdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwgMjUyLCAyMzAsIDAuOTgpJyk7XG4gICAgICBzdGFyR3JhZC5hZGRDb2xvclN0b3AoMC4zNSwgJ3JnYmEoMjU1LCAxOTIsIDY4LCAwLjc1KScpO1xuICAgICAgc3RhckdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwgMTEwLCA0MCwgMCknKTtcbiAgICB9IGVsc2UgaWYgKHN0YXRlLmZsYXJlUGhhc2UgPT09ICd3YXJuaW5nJykge1xuICAgICAgc3RhckdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwgMjQwLCAxOTAsIDAuOTIpJyk7XG4gICAgICBzdGFyR3JhZC5hZGRDb2xvclN0b3AoMC40LCAncmdiYSgyNTUsIDE2NSwgNTAsIDAuNTIpJyk7XG4gICAgICBzdGFyR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LCAxMjAsIDQwLCAwKScpO1xuICAgIH0gZWxzZSB7XG4gICAgICBzdGFyR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyMzIsIDE3OCwgMC44NSknKTtcbiAgICAgIHN0YXJHcmFkLmFkZENvbG9yU3RvcCgwLjQsICdyZ2JhKDI1NSwgMTgwLCA4OCwgMC4yOCknKTtcbiAgICAgIHN0YXJHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsIDE2MCwgNzAsIDApJyk7XG4gICAgfVxuICAgIGN0eC5maWxsU3R5bGUgPSBzdGFyR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgc3RhclJhZGl1cyAqIDEuMSwgSCk7XG5cbiAgICAvLyBTY3JvbGxpbmcgZXhvcGxhbmV0IHN1cmZhY2Uvb2NlYW4vdm9sY2FuaWMgaG9yaXpvbiBsYXllclxuICAgIGlmICh0aGlzLmFydC5zdXJmYWNlKSB7XG4gICAgICBjb25zdCBpbWcgPSB0aGlzLmFydC5zdXJmYWNlO1xuICAgICAgY29uc3QgdGFyZ2V0SCA9IE1hdGgubWF4KEggKiAwLjgyLCAxNDApO1xuICAgICAgY29uc3Qgc2NhbGUgPSB0YXJnZXRIIC8gaW1nLmhlaWdodDtcbiAgICAgIGNvbnN0IHRpbGVXID0gTWF0aC5tYXgoMSwgaW1nLndpZHRoICogc2NhbGUpO1xuICAgICAgY29uc3Qgb2Zmc2V0ID0gKHRoaXMuc2Nyb2xsWCAqIDAuNTUpICUgdGlsZVc7XG4gICAgICBjb25zdCB5UG9zID0gSCAtIHRhcmdldEggKiAwLjg2O1xuICAgICAgLy8gU3VyZmFjZSBiZWNvbWVzIGNyaXNwZXIvYnJpZ2h0ZXIgYXMgaW5mcmFyZWQgY3V0cyB0aHJvdWdoIHRoZSBoYXplXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC41MiArICgxIC0gaGF6ZUFscGhhKSAqIDAuNDg7XG4gICAgICBmb3IgKGxldCB4ID0gLW9mZnNldDsgeCA8IFc7IHggKz0gdGlsZVcpIHtcbiAgICAgICAgY3R4LmRyYXdJbWFnZShpbWcsIHgsIHlQb3MsIHRpbGVXICsgMSwgdGFyZ2V0SCk7XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIFJpc2luZyBtb2xlY3VsYXIgdmFwb3IgcGx1bWVzIGZyb20gbG93ZXIgYXRtb3NwaGVyZSAocmV2ZWFsZWQgaW4gSVIhKVxuICAgIGNvbnN0IHBsdW1lVmlzaWJpbGl0eSA9IE1hdGgubWF4KDAuMDgsIDEgLSBoYXplQWxwaGEgKiAwLjkyKTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbWlzc2lvbi50YXJnZXRNb2xlY3VsZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IG1vbElkID0gbWlzc2lvbi50YXJnZXRNb2xlY3VsZXNbaV07XG4gICAgICBjb25zdCBtb2wgPSBNT0xFQ1VMRVNbbW9sSWRdO1xuICAgICAgY29uc3QgbWF0Y2hlZCA9IHN0YXRlLm1hdGNoZWRNb2xlY3VsZXMuaW5jbHVkZXMobW9sSWQpO1xuICAgICAgY29uc3QgY291bnQgPSA0O1xuICAgICAgZm9yIChsZXQgaiA9IDA7IGogPCBjb3VudDsgaisrKSB7XG4gICAgICAgIGNvbnN0IHNlZWQgPSBpICogMTcgKyBqICogMzE7XG4gICAgICAgIGNvbnN0IHB4ID1cbiAgICAgICAgICAoKHNlZWQgKiAxMzcgKyB0aGlzLnNjcm9sbFggKiAoMC40NSArIGkgKiAwLjA4KSkgJSAoVyAqIDAuNzgpKSArIFcgKiAwLjA2O1xuICAgICAgICBjb25zdCBjeWNsZSA9ICh0ICogMC4yOCArIGogKiAwLjI1ICsgaSAqIDAuMTMpICUgMTtcbiAgICAgICAgY29uc3QgcHkgPSBIICogMC45MiAtIGN5Y2xlICogSCAqIDAuNTg7XG4gICAgICAgIGNvbnN0IHIgPSAxMCArIGN5Y2xlICogMjQ7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQocHgsIHB5LCAyLCBweCwgcHksIHIpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCBtb2wuY29sb3IpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgwLDAsMCwwKScpO1xuICAgICAgICBjdHguZ2xvYmFsQWxwaGEgPVxuICAgICAgICAgIE1hdGguc2luKGN5Y2xlICogTWF0aC5QSSkgKiBwbHVtZVZpc2liaWxpdHkgKiAobWF0Y2hlZCA/IDAuNTIgOiAwLjM0KTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhweCwgcHksIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIFN0YXJsaWdodCB0cmFuc21pc3Npb24gYmVhbXMgcGFzc2luZyB0aHJvdWdoIGF0bW9zcGhlcmUgdG8gdGVsZXNjb3BlIG9uIHJpZ2h0XG4gICAgY29uc3Qgc2NvcGVYID0gVyAtIE1hdGgubWluKDExMCwgVyAqIDAuMTQpO1xuICAgIGNvbnN0IHNjb3BlWSA9IEggKiAwLjQyO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY29uc3QgcmF5Q291bnQgPSA1O1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgcmF5Q291bnQ7IHIrKykge1xuICAgICAgY29uc3QgeVN0YXJ0ID0gSCAqICgwLjIyICsgciAqIDAuMTMpO1xuICAgICAgY29uc3Qgd2F2ZUFtcCA9IHN0YXRlLmJhbmQgPT09ICdvcHRpY2FsJyA/IDIuNSA6IHN0YXRlLmJhbmQgPT09ICduZWFyX2lyJyA/IDUuNSA6IDk7XG4gICAgICBjb25zdCB3YXZlRnJlcSA9IHN0YXRlLmJhbmQgPT09ICdvcHRpY2FsJyA/IDAuMDkgOiBzdGF0ZS5iYW5kID09PSAnbmVhcl9pcicgPyAwLjA1IDogMC4wMjg7XG5cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGNvbnN0IGJlYW1FbmRYID1cbiAgICAgICAgc3RhdGUuYmFuZCA9PT0gJ29wdGljYWwnID8gVyAqICgwLjQyICsgKHIgJSAyKSAqIDAuMTIpIDogc2NvcGVYIC0gMjQ7XG4gICAgICBmb3IgKGxldCB4ID0gMTA7IHggPD0gYmVhbUVuZFg7IHggKz0gMTIpIHtcbiAgICAgICAgY29uc3QgZnJhYyA9IHggLyBNYXRoLm1heCgxLCBiZWFtRW5kWCk7XG4gICAgICAgIGNvbnN0IHlCYXNlID0geVN0YXJ0ICsgKHNjb3BlWSAtIHlTdGFydCkgKiBmcmFjICogMC40NTtcbiAgICAgICAgY29uc3QgeSA9IHlCYXNlICsgTWF0aC5zaW4oeCAqIHdhdmVGcmVxIC0gdCAqIDYgKyByKSAqIHdhdmVBbXA7XG4gICAgICAgIGlmICh4ID09PSAxMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgICAgfVxuICAgICAgY3R4LnN0cm9rZVN0eWxlID1cbiAgICAgICAgc3RhdGUuZmxhcmVQaGFzZSA9PT0gJ2FjdGl2ZScgJiYgIXN0YXRlLnNoaWVsZEFjdGl2ZVxuICAgICAgICAgID8gJ3JnYmEoMjU1LCAyNDAsIDE1MCwgMC44NSknXG4gICAgICAgICAgOiBiYW5kQ2ZnLnJheUNvbG9yO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IHN0YXRlLmZsYXJlUGhhc2UgPT09ICdhY3RpdmUnID8gMi42IDogMS41O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gSGlnaC1hbHRpdHVkZSBzaWxpY2F0ZSBoYXplIGNsb3VkIGRlY2sgXHUyMDE0IHBoeXNpY2FsbHkgZmFkZXMgdHJhbnNwYXJlbnQgaW4gTmVhci1JUiAmIE1pZC1JUiFcbiAgICBpZiAodGhpcy5hcnQuaGF6ZSkge1xuICAgICAgY29uc3QgaW1nID0gdGhpcy5hcnQuaGF6ZTtcbiAgICAgIGNvbnN0IHRhcmdldEggPSBNYXRoLm1heChIICogMC43OCwgMTMwKTtcbiAgICAgIGNvbnN0IHNjYWxlID0gdGFyZ2V0SCAvIGltZy5oZWlnaHQ7XG4gICAgICBjb25zdCB0aWxlVyA9IE1hdGgubWF4KDEsIGltZy53aWR0aCAqIHNjYWxlKTtcbiAgICAgIGNvbnN0IHNwZWVkID0gc3RhdGUuaGF6ZUJhbmtBY3RpdmUgPyAxLjU1IDogMC44NTtcbiAgICAgIGNvbnN0IG9mZnNldCA9ICh0aGlzLnNjcm9sbFggKiBzcGVlZCkgJSB0aWxlVztcbiAgICAgIGNvbnN0IHlQb3MgPSBIICogMC4wODtcblxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IE1hdGgubWF4KDAuMDcsIE1hdGgubWluKDAuOTgsIGhhemVBbHBoYSkpO1xuICAgICAgZm9yIChsZXQgeCA9IC1vZmZzZXQ7IHggPCBXOyB4ICs9IHRpbGVXKSB7XG4gICAgICAgIGN0eC5kcmF3SW1hZ2UoaW1nLCB4LCB5UG9zLCB0aWxlVyArIDEsIHRhcmdldEgpO1xuICAgICAgfVxuXG4gICAgICAvLyBFeHRyYSBkZW5zZSByb2xsaW5nIHNpbGljYXRlIGJhbmsgdGludCB3aGVuIEhhemUgQmFuayBoYXphcmQgaXMgYWN0aXZlXG4gICAgICBpZiAoc3RhdGUuaGF6ZUJhbmtBY3RpdmUpIHtcbiAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gTWF0aC5tYXgoMC4xMiwgaGF6ZUFscGhhICogMC42Mik7XG4gICAgICAgIGNvbnN0IGJhbmtHcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIHlQb3MsIDAsIHlQb3MgKyB0YXJnZXRIICogMC44NSk7XG4gICAgICAgIGJhbmtHcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgxODAsIDEzMCwgNzUsIDApJyk7XG4gICAgICAgIGJhbmtHcmFkLmFkZENvbG9yU3RvcCgwLjUsICdyZ2JhKDIwNSwgMTQ4LCA4MiwgMC41NSknKTtcbiAgICAgICAgYmFua0dyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDEyMCwgOTAsIDY1LCAwKScpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gYmFua0dyYWQ7XG4gICAgICAgIGN0eC5maWxsUmVjdCgwLCB5UG9zLCBXLCB0YXJnZXRIICogMC44NSk7XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIFNwYWNlIFRlbGVzY29wZSBzcHJpdGUgb24gcmlnaHQgZWRnZSBwZWVyaW5nIHRocm91Z2ggdGhlIGF0bW9zcGhlcmVcbiAgICBpZiAodGhpcy5hcnQudGVsZXNjb3BlKSB7XG4gICAgICBjb25zdCBib2IgPSBNYXRoLnNpbih0ICogMS45KSAqIDMuNTtcbiAgICAgIGNvbnN0IHNpemUgPSBNYXRoLm1heCg1OCwgTWF0aC5taW4oMTEyLCBIICogMC40NCkpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5kcmF3SW1hZ2UoXG4gICAgICAgIHRoaXMuYXJ0LnRlbGVzY29wZSxcbiAgICAgICAgc2NvcGVYIC0gc2l6ZSAqIDAuNSxcbiAgICAgICAgc2NvcGVZIC0gc2l6ZSAqIDAuNSArIGJvYixcbiAgICAgICAgc2l6ZSxcbiAgICAgICAgc2l6ZSxcbiAgICAgICk7XG5cbiAgICAgIC8vIEZsYXJlIEF0dGVudWF0b3IgU2hpZWxkIGFyYyBpbiBmcm9udCBvZiB0ZWxlc2NvcGVcbiAgICAgIGlmIChzdGF0ZS5zaGllbGRBY3RpdmUpIHtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMzOGY2ZmYnO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMy41O1xuICAgICAgICBjdHguc2hhZG93Q29sb3IgPSAnIzM4ZjZmZic7XG4gICAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTQ7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhzY29wZVggLSBzaXplICogMC4xNSwgc2NvcGVZICsgYm9iLCBzaXplICogMC41NiwgTWF0aC5QSSAqIDAuNjIsIE1hdGguUEkgKiAxLjM4KTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIENyaXNwIHNjb3BlIGFsdGl0dWRlIG1hcmtlcnMgb24gbGVmdCBlZGdlIChkZXNrdG9wIC8gbGFyZ2VyIHNjcmVlbnMpXG4gICAgaWYgKFcgPj0gNjgwICYmIEggPj0gMTUwKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSAncmdiYSgwLCAwLCAwLCAwLjkyKSc7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDQ7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjIwLCAyNDAsIDI1NSwgMC44NSknO1xuICAgICAgY3R4LmZpbGxUZXh0KCdVUFBFUiBIQVpFIERFQ0snLCAxNCwgTWF0aC5yb3VuZChIICogMC4zNikpO1xuICAgICAgY3R4LmZpbGxUZXh0KCdMT1dFUiBUUk9QT1NQSEVSRScsIDE0LCBNYXRoLnJvdW5kKEggKiAwLjc4KSk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIFRvcC1yaWdodCBiYW5kICYgY2xvdWQgdHJhbnNwYXJlbmN5IHJlYWRvdXQgcGlsbCBpbnNpZGUgY3V0YXdheVxuICAgIGNvbnN0IGNsYXJpdHlQY3QgPSBNYXRoLnJvdW5kKCgxIC0gaGF6ZUFscGhhKSAqIDEwMCk7XG4gICAgY29uc3QgcGlsbFRleHQgPSBgJHtiYW5kQ2ZnLmxhYmVsLnRvVXBwZXJDYXNlKCl9ICgke2JhbmRDZmcucmFuZ2VMYWJlbH0pICBcdTIwMjIgIENMT1VEIENMQVJJVFkgJHtjbGFyaXR5UGN0fSVgO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY29uc3QgdGV4dFcgPSBjdHgubWVhc3VyZVRleHQocGlsbFRleHQpLndpZHRoO1xuICAgIGNvbnN0IHBpbGxXID0gTWF0aC5taW4oVyAtIDI0LCB0ZXh0VyArIDIyKTtcbiAgICBjb25zdCBwaWxsWCA9IFcgLSBwaWxsVyAtIDEyO1xuICAgIGNvbnN0IHBpbGxZID0gMTA7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDYsIDEzLCAyNCwgMC44MiknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGJhbmRDZmcuY29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHBpbGxYLCBwaWxsWSwgcGlsbFcsIDI0LCA2KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNlYWY2ZmYnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQocGlsbFRleHQsIHBpbGxYICsgMTEsIHBpbGxZICsgMTIuNSwgcGlsbFcgLSAxOCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd09zY2lsbG9zY29wZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBXOiBudW1iZXIsXG4gICAgSDogbnVtYmVyLFxuICAgIG1pc3Npb246IEV4b3BsYW5ldE1pc3Npb24sXG4gICAgc3RhdGU6IEdhbWVTdGF0ZSxcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgYmFuZENmZyA9IEJBTkRTW3N0YXRlLmJhbmRdO1xuICAgIGNvbnN0IHQgPSBzdGF0ZS5lbGFwc2VkVGltZTtcblxuICAgIC8vIFN1YnRsZSBkYXJrLXNwZWN0cm9ncmFwaCBwYW5lbCBiYWNrZ3JvdW5kXG4gICAgY29uc3QgYmcgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgMCwgMCwgSCk7XG4gICAgYmcuYWRkQ29sb3JTdG9wKDAsICcjMDcxMTFlJyk7XG4gICAgYmcuYWRkQ29sb3JTdG9wKDEsICcjMDQwOTEyJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCBXLCBIKTtcblxuICAgIGNvbnN0IHBhZExlZnQgPSBXIDwgNTAwID8gMzQgOiA1MjtcbiAgICBjb25zdCBwYWRSaWdodCA9IDMyO1xuICAgIGNvbnN0IHBhZFRvcCA9IDI4O1xuICAgIGNvbnN0IHBhZEJvdHRvbSA9IDMwO1xuICAgIGNvbnN0IHBsb3RXID0gTWF0aC5tYXgoMTIwLCBXIC0gcGFkTGVmdCAtIHBhZFJpZ2h0KTtcbiAgICBjb25zdCBwbG90SCA9IE1hdGgubWF4KDcwLCBIIC0gcGFkVG9wIC0gcGFkQm90dG9tKTtcblxuICAgIC8vIE9zY2lsbG9zY29wZSBncmlkXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg3MiwgMTM2LCAxOTQsIDAuMTYpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjb25zdCBoTGluZXMgPSA0O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IGhMaW5lczsgaSsrKSB7XG4gICAgICBjb25zdCB5ID0gcGFkVG9wICsgKHBsb3RIICogaSkgLyBoTGluZXM7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHBhZExlZnQsIHkpO1xuICAgICAgY3R4LmxpbmVUbyhwYWRMZWZ0ICsgcGxvdFcsIHkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIGNvbnN0IHZMaW5lcyA9IFcgPCA0ODAgPyA1IDogODtcbiAgICBjdHguZm9udCA9ICc3MDAgMTBweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTU0LCAxOTIsIDIyNCwgMC43MiknO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSB2TGluZXM7IGkrKykge1xuICAgICAgY29uc3QgZnJhYyA9IGkgLyB2TGluZXM7XG4gICAgICBjb25zdCB4ID0gcGFkTGVmdCArIHBsb3RXICogZnJhYztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgcGFkVG9wKTtcbiAgICAgIGN0eC5saW5lVG8oeCwgcGFkVG9wICsgcGxvdEgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjb25zdCB1bSA9IGJhbmRDZmcubWluVW0gKyAoYmFuZENmZy5tYXhVbSAtIGJhbmRDZmcubWluVW0pICogZnJhYztcbiAgICAgIGN0eC5maWxsVGV4dChgJHt1bS50b0ZpeGVkKDEpfSBcdTAzQkNtYCwgeCwgcGFkVG9wICsgcGxvdEggKyAxNik7XG4gICAgfVxuXG4gICAgLy8gWS1heGlzIGxhYmVsXG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE1NCwgMTkyLCAyMjQsIDAuNjUpJztcbiAgICBjdHguZmlsbFRleHQoJ0hJR0gnLCBwYWRMZWZ0IC0gNiwgcGFkVG9wICsgOCk7XG4gICAgY3R4LmZpbGxUZXh0KCdGTEFUJywgcGFkTGVmdCAtIDYsIHBhZFRvcCArIHBsb3RIIC0gMik7XG5cbiAgICAvLyBPc2NpbGxvc2NvcGUgaGVhZGVyIGxhYmVsXG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHguZm9udCA9ICc3MDAgMTFweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyNjOGU0ZmYnO1xuICAgIGN0eC5maWxsVGV4dCgnTElWRSBUUkFOU01JU1NJT04gU1BFQ1RSVU0gIChBQlNPUlBUSU9OIERFUFRIKScsIHBhZExlZnQsIDE3KTtcblxuICAgIC8vIElmIGNhbGlicmF0aW9uIGlzIGxvdywgc2hvdyB3YXJuaW5nIGJhZGdlIGluc2lkZSBvc2NpbGxvc2NvcGVcbiAgICBpZiAoc3RhdGUuY2FsaWJyYXRpb24gPCA3MCkge1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmI3NGQnO1xuICAgICAgY3R4LmZpbGxUZXh0KFxuICAgICAgICBgRFJJRlQgTk9JU0UgXHUyMDIyIENBTElCUkFUSU9OICR7TWF0aC5yb3VuZChzdGF0ZS5jYWxpYnJhdGlvbil9JWAsXG4gICAgICAgIHBhZExlZnQgKyBwbG90VyxcbiAgICAgICAgMTcsXG4gICAgICApO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUuYmFuZCA9PT0gJ29wdGljYWwnKSB7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzdkZDNmYyc7XG4gICAgICBjdHguZmlsbFRleHQoJ0ZMQVQgQ0xPVUQgTElORSBcdTIwMTQgU1dJVENIIFRPIElSIScsIHBhZExlZnQgKyBwbG90VywgMTcpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgY29uc3Qgc2FtcGxlcyA9IE1hdGgubWluKDI0MCwgTWF0aC5tYXgoMTIwLCBNYXRoLmZsb29yKHBsb3RXIC8gMykpKTtcblxuICAgIC8vIDEuIERyYXcgRG90dGVkIFJlZmVyZW5jZSBUZW1wbGF0ZSBPdmVybGF5IHdoZW4gYSBtb2xlY3VsZSBpcyBzZWxlY3RlZFxuICAgIGlmIChzdGF0ZS5zZWxlY3RlZE1vbGVjdWxlKSB7XG4gICAgICBjb25zdCBtb2wgPSBNT0xFQ1VMRVNbc3RhdGUuc2VsZWN0ZWRNb2xlY3VsZV07XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc2FtcGxlczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGZyYWMgPSBpIC8gc2FtcGxlcztcbiAgICAgICAgY29uc3QgdW0gPSBiYW5kQ2ZnLm1pblVtICsgKGJhbmRDZmcubWF4VW0gLSBiYW5kQ2ZnLm1pblVtKSAqIGZyYWM7XG4gICAgICAgIGNvbnN0IHZhbCA9IDAuMjQgKyBldmFsdWF0ZU1vbGVjdWxlVGVtcGxhdGUobW9sLmlkLCB1bSkgKiAwLjY4O1xuICAgICAgICBjb25zdCB4ID0gcGFkTGVmdCArIGZyYWMgKiBwbG90VztcbiAgICAgICAgY29uc3QgeSA9IHBhZFRvcCArICgxIC0gdmFsKSAqIHBsb3RIO1xuICAgICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgICAgfVxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gbW9sLmNvbG9yO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNDtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNywgNV0pO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC45MjtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAgIC8vIExhYmVsIHRlbXBsYXRlIHBlYWtzIHRoYXQgZmFsbCBpbnNpZGUgdGhpcyBiYW5kXG4gICAgICBjdHguZm9udCA9ICc3MDAgMTBweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGZvciAoY29uc3QgcGVhayBvZiBtb2wucGVha3MpIHtcbiAgICAgICAgaWYgKHBlYWsud2F2ZWxlbmd0aFVtID49IGJhbmRDZmcubWluVW0gJiYgcGVhay53YXZlbGVuZ3RoVW0gPD0gYmFuZENmZy5tYXhVbSkge1xuICAgICAgICAgIGNvbnN0IGZyYWMgPSAocGVhay53YXZlbGVuZ3RoVW0gLSBiYW5kQ2ZnLm1pblVtKSAvIChiYW5kQ2ZnLm1heFVtIC0gYmFuZENmZy5taW5VbSk7XG4gICAgICAgICAgY29uc3QgeCA9IHBhZExlZnQgKyBmcmFjICogcGxvdFc7XG4gICAgICAgICAgY29uc3QgeSA9IHBhZFRvcCArICgxIC0gKDAuMjQgKyBwZWFrLnN0cmVuZ3RoICogMC42OCkpICogcGxvdEggLSA4O1xuICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSBtb2wuY29sb3I7XG4gICAgICAgICAgY3R4LmZpbGxUZXh0KGAke21vbC5mb3JtdWxhfSAke3BlYWsud2F2ZWxlbmd0aFVtLnRvRml4ZWQoMSl9XHUwM0JDbWAsIHgsIE1hdGgubWF4KHBhZFRvcCArIDEwLCB5KSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gMi4gRHJhdyBMaXZlIFRyYW5zbWlzc2lvbiBTcGVjdHJ1bSBDdXJ2ZVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGxldCBmaXJzdFggPSBwYWRMZWZ0O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHNhbXBsZXM7IGkrKykge1xuICAgICAgY29uc3QgZnJhYyA9IGkgLyBzYW1wbGVzO1xuICAgICAgY29uc3QgdW0gPSBiYW5kQ2ZnLm1pblVtICsgKGJhbmRDZmcubWF4VW0gLSBiYW5kQ2ZnLm1pblVtKSAqIGZyYWM7XG4gICAgICBjb25zdCB2YWwgPSBldmFsdWF0ZUxpdmVTcGVjdHJ1bShtaXNzaW9uLCBzdGF0ZSwgdW0sIHQpO1xuICAgICAgY29uc3QgeCA9IHBhZExlZnQgKyBmcmFjICogcGxvdFc7XG4gICAgICBjb25zdCB5ID0gcGFkVG9wICsgKDEgLSB2YWwpICogcGxvdEg7XG4gICAgICBpZiAoaSA9PT0gMCkge1xuICAgICAgICBmaXJzdFggPSB4O1xuICAgICAgICBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBHbG93IHN0cm9rZVxuICAgIGNvbnN0IGlzRmxhcmVGbG9vZCA9IHN0YXRlLmZsYXJlUGhhc2UgPT09ICdhY3RpdmUnICYmICFzdGF0ZS5zaGllbGRBY3RpdmU7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gaXNGbGFyZUZsb29kID8gJyNmZmUwNjYnIDogYmFuZENmZy5jb2xvcjtcbiAgICBjdHgubGluZVdpZHRoID0gMi42O1xuICAgIGN0eC5zaGFkb3dDb2xvciA9IGlzRmxhcmVGbG9vZCA/ICcjZmZhZTAwJyA6IGJhbmRDZmcuY29sb3I7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAxMDtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuXG4gICAgLy8gU29mdCBwaG9zcGhvciBhcmVhIGZpbGwgdW5kZXIgY3VydmVcbiAgICBjdHgubGluZVRvKHBhZExlZnQgKyBwbG90VywgcGFkVG9wICsgcGxvdEgpO1xuICAgIGN0eC5saW5lVG8oZmlyc3RYLCBwYWRUb3AgKyBwbG90SCk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGNvbnN0IGZpbGxHcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIHBhZFRvcCwgMCwgcGFkVG9wICsgcGxvdEgpO1xuICAgIGZpbGxHcmFkLmFkZENvbG9yU3RvcCgwLCBpc0ZsYXJlRmxvb2QgPyAncmdiYSgyNTUsIDIxMCwgODAsIDAuMzIpJyA6ICdyZ2JhKDk5LCAyMTAsIDI1NSwgMC4yMCknKTtcbiAgICBmaWxsR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoOSwgMjAsIDM4LCAwLjAyKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBmaWxsR3JhZDtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyAzLiBBbmltYXRlZCBzdWJ0bGUgb3NjaWxsb3Njb3BlIHN3ZWVwIGJhclxuICAgIGNvbnN0IHN3ZWVwRnJhYyA9ICh0ICogMC4yNCkgJSAxO1xuICAgIGNvbnN0IHN3ZWVwWCA9IHBhZExlZnQgKyBzd2VlcEZyYWMgKiBwbG90VztcbiAgICBjdHguc2F2ZSgpO1xuICAgIGNvbnN0IHN3ZWVwR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChzd2VlcFggLSAyNCwgMCwgc3dlZXBYICsgMiwgMCk7XG4gICAgc3dlZXBHcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSg5OSwgMjEwLCAyNTUsIDApJyk7XG4gICAgc3dlZXBHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjE2KScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBzd2VlcEdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KE1hdGgubWF4KHBhZExlZnQsIHN3ZWVwWCAtIDI0KSwgcGFkVG9wLCAyNiwgcGxvdEgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyA0LiBQaW4gYWxyZWFkeS1tYXRjaGVkIG1vbGVjdWxlcyBvbiB0aGUgZ3JhcGhcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5mb250ID0gJzcwMCAxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBmb3IgKGNvbnN0IG1vbElkIG9mIHN0YXRlLm1hdGNoZWRNb2xlY3VsZXMpIHtcbiAgICAgIGNvbnN0IG1vbCA9IE1PTEVDVUxFU1ttb2xJZF07XG4gICAgICBmb3IgKGNvbnN0IHBlYWsgb2YgbW9sLnBlYWtzKSB7XG4gICAgICAgIGlmIChwZWFrLndhdmVsZW5ndGhVbSA+PSBiYW5kQ2ZnLm1pblVtICYmIHBlYWsud2F2ZWxlbmd0aFVtIDw9IGJhbmRDZmcubWF4VW0pIHtcbiAgICAgICAgICBjb25zdCBmcmFjID0gKHBlYWsud2F2ZWxlbmd0aFVtIC0gYmFuZENmZy5taW5VbSkgLyAoYmFuZENmZy5tYXhVbSAtIGJhbmRDZmcubWluVW0pO1xuICAgICAgICAgIGNvbnN0IHggPSBwYWRMZWZ0ICsgZnJhYyAqIHBsb3RXO1xuICAgICAgICAgIGNvbnN0IHZhbCA9IGV2YWx1YXRlTGl2ZVNwZWN0cnVtKG1pc3Npb24sIHN0YXRlLCBwZWFrLndhdmVsZW5ndGhVbSwgdCk7XG4gICAgICAgICAgY29uc3QgeSA9IHBhZFRvcCArICgxIC0gdmFsKSAqIHBsb3RIO1xuICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSBtb2wuY29sb3I7XG4gICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGN0eC5hcmMoeCwgeSwgNC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gJyMwNjEwMWMnO1xuICAgICAgICAgIGN0eC5maWxsUmVjdCh4IC0gMTYsIE1hdGgubWF4KHBhZFRvcCArIDIsIHkgLSAyMiksIDMyLCAxNCk7XG4gICAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gbW9sLmNvbG9yO1xuICAgICAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgICAgIGN0eC5zdHJva2VSZWN0KHggLSAxNiwgTWF0aC5tYXgocGFkVG9wICsgMiwgeSAtIDIyKSwgMzIsIDE0KTtcbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gbW9sLmNvbG9yO1xuICAgICAgICAgIGN0eC5maWxsVGV4dChgXHUyNzEzJHttb2wuZm9ybXVsYX1gLCB4LCBNYXRoLm1heChwYWRUb3AgKyAxMiwgeSAtIDEyKSk7XG4gICAgICAgICAgYnJlYWs7IC8vIE9uZSBjbGVhbiBiYWRnZSBwZXIgbWF0Y2hlZCBtb2xlY3VsZSBpbiB2aWV3XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIDUuIFB1bHNpbmcgQW5vbWFseSBEZXRlY3RvciAvIEhpbnQgV2l6YXJkIFJldGljbGVcbiAgICBpZiAoc3RhdGUuaGludEFjdGl2ZSAmJiBzdGF0ZS5hY3RpdmVIaW50ICYmICFzdGF0ZS5hY3RpdmVIaW50Lm5lZWRzQmFuZFN3aXRjaCkge1xuICAgICAgY29uc3QgdW0gPSBzdGF0ZS5hY3RpdmVIaW50LnBlYWtXYXZlbGVuZ3RoVW07XG4gICAgICBpZiAodW0gPj0gYmFuZENmZy5taW5VbSAmJiB1bSA8PSBiYW5kQ2ZnLm1heFVtKSB7XG4gICAgICAgIGNvbnN0IGZyYWMgPSAodW0gLSBiYW5kQ2ZnLm1pblVtKSAvIChiYW5kQ2ZnLm1heFVtIC0gYmFuZENmZy5taW5VbSk7XG4gICAgICAgIGNvbnN0IHggPSBwYWRMZWZ0ICsgZnJhYyAqIHBsb3RXO1xuICAgICAgICBjb25zdCB2YWwgPSBldmFsdWF0ZUxpdmVTcGVjdHJ1bShtaXNzaW9uLCBzdGF0ZSwgdW0sIHQpO1xuICAgICAgICBjb25zdCB5ID0gcGFkVG9wICsgKDEgLSB2YWwpICogcGxvdEg7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMTAgKyBNYXRoLnNpbih0ICogNykgKiA0O1xuICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzRlZjJiOCc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoeCwgeSwgcHVsc2UsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHguZm9udCA9ICc3MDAgMTBweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjNGVmMmI4JztcbiAgICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgICBjdHguZmlsbFRleHQoYEFOT01BTFkgJHt1bS50b0ZpeGVkKDEpfVx1MDNCQ21gLCB4LCBNYXRoLm1heChwYWRUb3AgKyAxMiwgeSAtIHB1bHNlIC0gNikpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcm91bmRSZWN0KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICByOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHggKyByLCB5KTtcbiAgICBjdHgubGluZVRvKHggKyB3IC0gciwgeSk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHksIHggKyB3LCB5ICsgcik7XG4gICAgY3R4LmxpbmVUbyh4ICsgdywgeSArIGggLSByKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4ICsgdywgeSArIGgsIHggKyB3IC0gciwgeSArIGgpO1xuICAgIGN0eC5saW5lVG8oeCArIHIsIHkgKyBoKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4LCB5ICsgaCwgeCwgeSArIGggLSByKTtcbiAgICBjdHgubGluZVRvKHgsIHkgKyByKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4LCB5LCB4ICsgciwgeSk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IExhYkF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQge1xuICBCQU5EUyxcbiAgQkFORF9PUkRFUixcbiAgQ09OQ0VQVFMsXG4gIE1JU1NJT05TLFxuICBNT0xFQ1VMRVMsXG4gIE1PTEVDVUxFX09SREVSLFxuICBUVVRPUklBTF9TVEVQUyxcbn0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB7IFNjb3BlUmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlcmVyJztcbmltcG9ydCB7XG4gIGNvbXB1dGVBbm9tYWx5SGludCxcbiAgZ2V0RWZmZWN0aXZlSGF6ZU9wYWNpdHksXG4gIGdldE1vbGVjdWxlQmFuZFZpc2liaWxpdHksXG59IGZyb20gJy4vc3BlY3RydW0nO1xuaW1wb3J0IHR5cGUgeyBCYW5kSWQsIEdhbWVIYW5kbGUsIEdhbWVTdGF0ZSwgTW9sZWN1bGVJZCwgU2F2ZWRQcm9ncmVzcyB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVkUHJvZ3Jlc3MgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGhpZ2hTY29yZTogMCxcbiAgdW5sb2NrZWRNaXNzaW9uSW5kZXg6IDAsXG4gIGNvbXBsZXRlZE1pc3Npb25zOiBbXSxcbiAgc2VlbkNvbmNlcHRzOiBbXSxcbn07XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ2luZnJhcmVkX3NreV9kZWNvZGVyX3NhdmVfdjEnO1xuXG5mdW5jdGlvbiBjcmVhdGVJbml0aWFsU3RhdGUoKTogR2FtZVN0YXRlIHtcbiAgcmV0dXJuIHtcbiAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgc2NvcmU6IDAsXG4gICAgbGl2ZXM6IDMsXG4gICAgbWF4TGl2ZXM6IDMsXG4gICAgbWlzc2lvbkluZGV4OiAwLFxuICAgIGJhbmQ6ICdvcHRpY2FsJyxcbiAgICBzZWxlY3RlZE1vbGVjdWxlOiBudWxsLFxuICAgIG1hdGNoZWRNb2xlY3VsZXM6IFtdLFxuICAgIGNhbGlicmF0aW9uOiAxMDAsXG4gICAgc2lnbmFsSW50ZWdyaXR5OiAxMDAsXG4gICAgZmxhcmVQaGFzZTogJ2lkbGUnLFxuICAgIGZsYXJlVGltZXI6IDAsXG4gICAgZmxhcmVDb3VudGRvd246IDAsXG4gICAgc2hpZWxkQWN0aXZlOiBmYWxzZSxcbiAgICBzaGllbGRUaW1lcjogMCxcbiAgICBzaGllbGRDb29sZG93bjogMCxcbiAgICBoYXplQmFua0FjdGl2ZTogZmFsc2UsXG4gICAgaGF6ZUJhbmtUaW1lcjogMCxcbiAgICBoYXplQmFua0NvdW50ZG93bjogMCxcbiAgICBjYWxpYnJhdGluZzogZmFsc2UsXG4gICAgY2FsVGFyZ2V0RnJlcTogNTAsXG4gICAgY2FsUGxheWVyRnJlcTogMjAsXG4gICAgaGludEFjdGl2ZTogZmFsc2UsXG4gICAgYWN0aXZlSGludDogbnVsbCxcbiAgICB0dXRvcmlhbFN0ZXA6IDAsXG4gICAgYWN0aXZlQ29uY2VwdElkOiBudWxsLFxuICAgIGVsYXBzZWRUaW1lOiAwLFxuICAgIGhhemVPcGFjaXR5VmlzdWFsOiBCQU5EUy5vcHRpY2FsLmJhc2VIYXplT3BhY2l0eSxcbiAgICBtYXRjaEZsYXNoVGltZXI6IDAsXG4gICAgbWF0Y2hGbGFzaENvbG9yOiAnIzJkZTJlNicsXG4gICAgbWlzc0ZsYXNoVGltZXI6IDAsXG4gICAgc3RhdHVzQmFubmVyOiAnJyxcbiAgICBzdGF0dXNCYW5uZXJUb25lOiAnaW5mbycsXG4gICAgc3RhdHVzQmFubmVyVGltZXI6IDAsXG4gICAgcGF1c2VkOiBmYWxzZSxcbiAgICBtdXRlZDogZmFsc2UsXG4gICAgcGxheWVyOiB7XG4gICAgICB4OiAwLFxuICAgICAgeTogMCxcbiAgICAgIGJhbmQ6ICdvcHRpY2FsJyxcbiAgICAgIGNhbGlicmF0aW9uOiAxMDAsXG4gICAgICBtYXRjaGVkQ291bnQ6IDAsXG4gICAgfSxcbiAgfTtcbn1cblxuY2xhc3MgSW5mcmFyZWRTa3lEZWNvZGVyIHtcbiAgc3RhdGU6IEdhbWVTdGF0ZSA9IGNyZWF0ZUluaXRpYWxTdGF0ZSgpO1xuICBwcml2YXRlIHNhdmU6IFNhdmVkUHJvZ3Jlc3MgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgcHJpdmF0ZSByZW5kZXJlcjogU2NvcGVSZW5kZXJlcjtcbiAgcHJpdmF0ZSBhdWRpbyA9IG5ldyBMYWJBdWRpbygpO1xuICBwcml2YXRlIHJhZklkID0gMDtcbiAgcHJpdmF0ZSBsYXN0VHMgPSAwO1xuICBwcml2YXRlIGNhbENhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY2FsQ3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQgfCBudWxsO1xuXG4gIC8vIERPTSByZWZzXG4gIHByaXZhdGUgZWxUaXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGVPdmVybGF5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG5TdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsTWlzc2lvbk5hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkTWlzc2lvbk5hbWUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbE1pc3Npb25Qcm9ncmVzcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWRNaXNzaW9uUHJvZ3Jlc3MnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZFNjb3JlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxJbnRlZ3JpdHlGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZEludGVncml0eUZpbGwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbENhbGlicmF0aW9uRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWRDYWxpYnJhdGlvbkZpbGwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbENhbGlicmF0aW9uVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZENhbGlicmF0aW9uVmFsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxJbnRlZ3JpdHlWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkSW50ZWdyaXR5VmFsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bk11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJ0bkd1aWRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bkd1aWRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbEZsb2F0aW5nQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Zsb2F0aW5nQmFubmVyJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxUdXRvcmlhbEJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbEJhcicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsVHV0b3JpYWxUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbFRpdGxlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxUdXRvcmlhbEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWxCb2R5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxIaW50Q2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoaW50Q2FyZCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsSGludFRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGludFRleHQnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJ0bkNsb3NlSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG5DbG9zZUhpbnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGVsQmFuZEJ0bnM6IFJlY29yZDxCYW5kSWQsIEhUTUxCdXR0b25FbGVtZW50PiA9IHtcbiAgICBvcHRpY2FsOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuQmFuZE9wdGljYWwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICBuZWFyX2lyOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuQmFuZE5lYXJJcicpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIG1pZF9pcjogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bkJhbmRNaWRJcicpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICB9O1xuICBwcml2YXRlIGVsTW9sQnRuczogUmVjb3JkPE1vbGVjdWxlSWQsIEhUTUxCdXR0b25FbGVtZW50PiA9IHtcbiAgICBIMk86IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG5Nb2xIMk8nKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICBDTzI6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG5Nb2xDTzInKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICBTTzI6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG5Nb2xTTzInKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICBDSDQ6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG5Nb2xDSDQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgfTtcblxuICBwcml2YXRlIGVsQnRuTWF0Y2ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuTG9ja01hdGNoJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5DYWxpYnJhdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuQ2FsaWJyYXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5TaGllbGQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuU2hpZWxkJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5IaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bkhpbnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAvLyBNb2RhbHNcbiAgcHJpdmF0ZSBlbENvbmNlcHRNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0TW9kYWwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbENvbmNlcHRCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0QmFkZ2UnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbENvbmNlcHRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0VGl0bGUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbENvbmNlcHRCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHRCb2R5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxDb25jZXB0VGVybSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0VGVybScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQ29uY2VwdERlZiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0RGVmJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxDb25jZXB0VGlwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHRUaXAnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJ0bkNvbmNlcHRPayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG5Db25jZXB0T2snKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGVsQ2FsTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FsaWJyYXRpb25Nb2RhbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQ2FsU2xpZGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhbFNsaWRlcicpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxDYWxNYXRjaFBjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYWxNYXRjaFBjdCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQnRuQ2FsTG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG5DYWxMb2NrJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5DYWxDYW5jZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuQ2FsQ2FuY2VsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbFJlc3VsdE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdE1vZGFsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxSZXN1bHRCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHRCYWRnZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsUmVzdWx0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0VGl0bGUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFJlc3VsdENsYXNzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdENsYXNzJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxSZXN1bHRTdW1tYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdFN1bW1hcnknKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFJlc3VsdE1vbGVjdWxlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHRNb2xlY3VsZXMnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFJlc3VsdFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdFNjb3JlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5SZXN1bHROZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0blJlc3VsdE5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJ0blJlc3VsdFJlcGxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG5SZXN1bHRSZXBsYXknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2NvcGVDYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLnJlbmRlcmVyID0gbmV3IFNjb3BlUmVuZGVyZXIoY2FudmFzKTtcbiAgICB0aGlzLmNhbENhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYWxDYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLmNhbEN0eCA9IHRoaXMuY2FsQ2FudmFzLmdldENvbnRleHQoJzJkJyk7XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLmV4cG9zZVdpbmRvd0dhbWUoKTtcbiAgfVxuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoW1xuICAgICAgZG9jdW1lbnQuZm9udHM/LnJlYWR5ID8/IFByb21pc2UucmVzb2x2ZSgpLFxuICAgICAgdGhpcy5yZW5kZXJlci5sb2FkQXJ0KCksXG4gICAgICB0aGlzLmF1ZGlvLnByZWxvYWQoKSxcbiAgICAgIHRoaXMuaHlkcmF0ZVNhdmUoKSxcbiAgICBdKTtcblxuICAgIHRoaXMuc3RhdGUubXV0ZWQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgICB0aGlzLnN5bmNVaSgpO1xuXG4gICAgcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAgICgpID0+ICh7XG4gICAgICAgIFtTVE9SQUdFX0tFWV06IHtcbiAgICAgICAgICAuLi50aGlzLnNhdmUsXG4gICAgICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heCh0aGlzLnNhdmUuaGlnaFNjb3JlLCB0aGlzLnN0YXRlLnNjb3JlKSxcbiAgICAgICAgfSxcbiAgICAgIH0pLFxuICAgICAgeyBpbnRlcnZhbE1zOiAxMjAwMCB9LFxuICAgICk7XG5cbiAgICB0aGlzLmxhc3RUcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVNhdmUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZWRQcm9ncmVzcz4gfCBudWxsPihTVE9SQUdFX0tFWSwgbnVsbCk7XG4gICAgaWYgKHJhdyAmJiB0eXBlb2YgcmF3ID09PSAnb2JqZWN0Jykge1xuICAgICAgdGhpcy5zYXZlID0ge1xuICAgICAgICAuLi5zdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKSxcbiAgICAgICAgLi4ucmF3LFxuICAgICAgICBoaWdoU2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXcuaGlnaFNjb3JlKSA/IE51bWJlcihyYXcuaGlnaFNjb3JlKSA6IDAsXG4gICAgICAgIHVubG9ja2VkTWlzc2lvbkluZGV4OiBOdW1iZXIuaXNGaW5pdGUocmF3LnVubG9ja2VkTWlzc2lvbkluZGV4KVxuICAgICAgICAgID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oTUlTU0lPTlMubGVuZ3RoIC0gMSwgTnVtYmVyKHJhdy51bmxvY2tlZE1pc3Npb25JbmRleCkpKVxuICAgICAgICAgIDogMCxcbiAgICAgICAgY29tcGxldGVkTWlzc2lvbnM6IEFycmF5LmlzQXJyYXkocmF3LmNvbXBsZXRlZE1pc3Npb25zKSA/IHJhdy5jb21wbGV0ZWRNaXNzaW9ucyA6IFtdLFxuICAgICAgICBzZWVuQ29uY2VwdHM6IEFycmF5LmlzQXJyYXkocmF3LnNlZW5Db25jZXB0cykgPyByYXcuc2VlbkNvbmNlcHRzIDogW10sXG4gICAgICB9O1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdFNhdmUoKTogdm9pZCB7XG4gICAgdGhpcy5zYXZlLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuc2F2ZS5oaWdoU2NvcmUsIHRoaXMuc3RhdGUuc2NvcmUpO1xuICAgIHZvaWQgc2F2ZVN0YXRlKFNUT1JBR0VfS0VZLCB0aGlzLnNhdmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIC8vIFN0YXJ0IGJ1dHRvbiBvbiB0aXRsZSBvdmVybGF5XG4gICAgdGhpcy5lbEJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdiYW5kJyk7XG4gICAgICB0aGlzLnN0YXJ0TWlzc2lvbigwKTtcbiAgICB9KTtcblxuICAgIC8vIEJhbmQgYnV0dG9uc1xuICAgIGZvciAoY29uc3QgYmFuZElkIG9mIEJBTkRfT1JERVIpIHtcbiAgICAgIHRoaXMuZWxCYW5kQnRuc1tiYW5kSWRdLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc2V0QmFuZChiYW5kSWQpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gTW9sZWN1bGUgYnV0dG9uc1xuICAgIGZvciAoY29uc3QgbW9sSWQgb2YgTU9MRUNVTEVfT1JERVIpIHtcbiAgICAgIHRoaXMuZWxNb2xCdG5zW21vbElkXS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnNlbGVjdE1vbGVjdWxlKG1vbElkKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIEFjdGlvbiBidXR0b25zXG4gICAgdGhpcy5lbEJ0bk1hdGNoLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zdWJtaXRNYXRjaCgpO1xuICAgIH0pO1xuICAgIHRoaXMuZWxCdG5DYWxpYnJhdGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnRyaWdnZXJDYWxpYnJhdGlvbigpO1xuICAgIH0pO1xuICAgIHRoaXMuZWxCdG5TaGllbGQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmFjdGl2YXRlU2hpZWxkKCk7XG4gICAgfSk7XG4gICAgdGhpcy5lbEJ0bkhpbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnRvZ2dsZUhpbnQoKTtcbiAgICB9KTtcbiAgICB0aGlzLmVsQnRuQ2xvc2VIaW50LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zdGF0ZS5oaW50QWN0aXZlID0gZmFsc2U7XG4gICAgICB0aGlzLnN5bmNVaSgpO1xuICAgIH0pO1xuXG4gICAgLy8gVG9wIHV0aWxpdHkgYnV0dG9uc1xuICAgIHRoaXMuZWxCdG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zdGF0ZS5tdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zeW5jVWkoKTtcbiAgICB9KTtcbiAgICB0aGlzLmVsQnRuR3VpZGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2hpbnQnKTtcbiAgICAgIHRoaXMub3BlbkNvbmNlcHQoJ2NvbmNlcHRfdHJhbnNtaXNzaW9uJywgdHJ1ZSk7XG4gICAgfSk7XG5cbiAgICAvLyBDb25jZXB0IG1vZGFsXG4gICAgdGhpcy5lbEJ0bkNvbmNlcHRPay5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnYmFuZCcpO1xuICAgICAgdGhpcy5zdGF0ZS5hY3RpdmVDb25jZXB0SWQgPSBudWxsO1xuICAgICAgdGhpcy5zeW5jVWkoKTtcbiAgICB9KTtcblxuICAgIC8vIENhbGlicmF0aW9uIG1vZGFsXG4gICAgdGhpcy5lbENhbFNsaWRlci5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhdGUuY2FsUGxheWVyRnJlcSA9IE51bWJlcih0aGlzLmVsQ2FsU2xpZGVyLnZhbHVlKTtcbiAgICAgIHRoaXMucmVuZGVyQ2FsaWJyYXRpb25QcmV2aWV3KCk7XG4gICAgfSk7XG4gICAgdGhpcy5lbEJ0bkNhbExvY2suYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNvbXBsZXRlQ2FsaWJyYXRpb24oKSk7XG4gICAgdGhpcy5lbEJ0bkNhbENhbmNlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhdGUuY2FsaWJyYXRpbmcgPSBmYWxzZTtcbiAgICAgIHRoaXMuc3luY1VpKCk7XG4gICAgfSk7XG5cbiAgICAvLyBSZXN1bHQgbW9kYWxcbiAgICB0aGlzLmVsQnRuUmVzdWx0TmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnYmFuZCcpO1xuICAgICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuID09PSAnbWlzc2lvbl9jb21wbGV0ZScpIHtcbiAgICAgICAgY29uc3QgbmV4dElkeCA9IHRoaXMuc3RhdGUubWlzc2lvbkluZGV4ICsgMTtcbiAgICAgICAgaWYgKG5leHRJZHggPCBNSVNTSU9OUy5sZW5ndGgpIHtcbiAgICAgICAgICB0aGlzLnN0YXJ0TWlzc2lvbihuZXh0SWR4KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnN0YXJ0TWlzc2lvbigwKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zdGF0ZS5zY29yZSA9IDA7XG4gICAgICAgIHRoaXMuc3RhcnRNaXNzaW9uKDApO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuZWxCdG5SZXN1bHRSZXBsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2JhbmQnKTtcbiAgICAgIHRoaXMuc3RhcnRNaXNzaW9uKHRoaXMuc3RhdGUubWlzc2lvbkluZGV4KTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnJlcGVhdCkgcmV0dXJuO1xuICAgICAgY29uc3Qga2V5ID0gZS5rZXkudG9Mb3dlckNhc2UoKTtcblxuICAgICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIGlmIChrZXkgPT09ICdlbnRlcicgfHwga2V5ID09PSAnICcpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIHRoaXMuc3RhcnRNaXNzaW9uKDApO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuc3RhdGUuYWN0aXZlQ29uY2VwdElkKSB7XG4gICAgICAgIGlmIChrZXkgPT09ICdlbnRlcicgfHwga2V5ID09PSAnICcgfHwga2V5ID09PSAnZXNjYXBlJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnN0YXRlLmFjdGl2ZUNvbmNlcHRJZCA9IG51bGw7XG4gICAgICAgICAgdGhpcy5zeW5jVWkoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnN0YXRlLmNhbGlicmF0aW5nKSB7XG4gICAgICAgIGlmIChrZXkgPT09ICdhcnJvd2xlZnQnIHx8IGtleSA9PT0gJ2EnKSB7XG4gICAgICAgICAgdGhpcy5zdGF0ZS5jYWxQbGF5ZXJGcmVxID0gTWF0aC5tYXgoMCwgdGhpcy5zdGF0ZS5jYWxQbGF5ZXJGcmVxIC0gNCk7XG4gICAgICAgICAgdGhpcy5lbENhbFNsaWRlci52YWx1ZSA9IFN0cmluZyh0aGlzLnN0YXRlLmNhbFBsYXllckZyZXEpO1xuICAgICAgICAgIHRoaXMucmVuZGVyQ2FsaWJyYXRpb25QcmV2aWV3KCk7XG4gICAgICAgIH0gZWxzZSBpZiAoa2V5ID09PSAnYXJyb3dyaWdodCcgfHwga2V5ID09PSAnZCcpIHtcbiAgICAgICAgICB0aGlzLnN0YXRlLmNhbFBsYXllckZyZXEgPSBNYXRoLm1pbigxMDAsIHRoaXMuc3RhdGUuY2FsUGxheWVyRnJlcSArIDQpO1xuICAgICAgICAgIHRoaXMuZWxDYWxTbGlkZXIudmFsdWUgPSBTdHJpbmcodGhpcy5zdGF0ZS5jYWxQbGF5ZXJGcmVxKTtcbiAgICAgICAgICB0aGlzLnJlbmRlckNhbGlicmF0aW9uUHJldmlldygpO1xuICAgICAgICB9IGVsc2UgaWYgKGtleSA9PT0gJ2VudGVyJyB8fCBrZXkgPT09ICcgJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLmNvbXBsZXRlQ2FsaWJyYXRpb24oKTtcbiAgICAgICAgfSBlbHNlIGlmIChrZXkgPT09ICdlc2NhcGUnKSB7XG4gICAgICAgICAgdGhpcy5zdGF0ZS5jYWxpYnJhdGluZyA9IGZhbHNlO1xuICAgICAgICAgIHRoaXMuc3luY1VpKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgICBpZiAoa2V5ID09PSAnZW50ZXInIHx8IGtleSA9PT0gJyAnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuZWxCdG5SZXN1bHROZXh0LmNsaWNrKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoa2V5ID09PSAnMScpIHRoaXMuc2V0QmFuZCgnb3B0aWNhbCcpO1xuICAgICAgZWxzZSBpZiAoa2V5ID09PSAnMicpIHRoaXMuc2V0QmFuZCgnbmVhcl9pcicpO1xuICAgICAgZWxzZSBpZiAoa2V5ID09PSAnMycpIHRoaXMuc2V0QmFuZCgnbWlkX2lyJyk7XG4gICAgICBlbHNlIGlmIChrZXkgPT09ICdxJykgdGhpcy5zZWxlY3RNb2xlY3VsZSgnSDJPJyk7XG4gICAgICBlbHNlIGlmIChrZXkgPT09ICd3JykgdGhpcy5zZWxlY3RNb2xlY3VsZSgnQ08yJyk7XG4gICAgICBlbHNlIGlmIChrZXkgPT09ICdlJykgdGhpcy5zZWxlY3RNb2xlY3VsZSgnU08yJyk7XG4gICAgICBlbHNlIGlmIChrZXkgPT09ICdyJykgdGhpcy5zZWxlY3RNb2xlY3VsZSgnQ0g0Jyk7XG4gICAgICBlbHNlIGlmIChrZXkgPT09ICcgJyB8fCBrZXkgPT09ICdlbnRlcicpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN1Ym1pdE1hdGNoKCk7XG4gICAgICB9IGVsc2UgaWYgKGtleSA9PT0gJ2MnKSB0aGlzLnRyaWdnZXJDYWxpYnJhdGlvbigpO1xuICAgICAgZWxzZSBpZiAoa2V5ID09PSAncycpIHRoaXMuYWN0aXZhdGVTaGllbGQoKTtcbiAgICAgIGVsc2UgaWYgKGtleSA9PT0gJ2gnKSB0aGlzLnRvZ2dsZUhpbnQoKTtcbiAgICAgIGVsc2UgaWYgKGtleSA9PT0gJ20nKSB7XG4gICAgICAgIHRoaXMuc3RhdGUubXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy5zeW5jVWkoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB7XG4gICAgICB0aGlzLnJlbmRlcmVyLnJlc2l6ZSgpO1xuICAgIH0pO1xuICB9XG5cbiAgc3RhcnRNaXNzaW9uKGluZGV4ID0gMCk6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbihNSVNTSU9OUy5sZW5ndGggLSAxLCBpbmRleCkpO1xuICAgIGNvbnN0IG1pc3Npb24gPSBNSVNTSU9OU1tjbGFtcGVkXTtcblxuICAgIGlmIChjbGFtcGVkID09PSAwICYmICh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3ZpY3RvcnknIHx8IHRoaXMuc3RhdGUuc2NyZWVuID09PSAnZ2FtZW92ZXInKSkge1xuICAgICAgdGhpcy5zdGF0ZS5zY29yZSA9IDA7XG4gICAgfVxuXG4gICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zdGF0ZS5taXNzaW9uSW5kZXggPSBjbGFtcGVkO1xuICAgIHRoaXMuc3RhdGUuYmFuZCA9ICdvcHRpY2FsJztcbiAgICB0aGlzLnN0YXRlLnNlbGVjdGVkTW9sZWN1bGUgPSBudWxsO1xuICAgIHRoaXMuc3RhdGUubWF0Y2hlZE1vbGVjdWxlcyA9IFtdO1xuICAgIHRoaXMuc3RhdGUuY2FsaWJyYXRpb24gPSAxMDA7XG4gICAgdGhpcy5zdGF0ZS5zaWduYWxJbnRlZ3JpdHkgPSAxMDA7XG4gICAgdGhpcy5zdGF0ZS5saXZlcyA9IDM7XG4gICAgdGhpcy5zdGF0ZS5mbGFyZVBoYXNlID0gJ2lkbGUnO1xuICAgIHRoaXMuc3RhdGUuZmxhcmVUaW1lciA9IDA7XG4gICAgdGhpcy5zdGF0ZS5mbGFyZUNvdW50ZG93biA9IG1pc3Npb24uZmxhcmVJbnRlcnZhbFNlYyA+IDAgPyBtaXNzaW9uLmZsYXJlSW50ZXJ2YWxTZWMgKiAwLjY1IDogMDtcbiAgICB0aGlzLnN0YXRlLnNoaWVsZEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuc3RhdGUuc2hpZWxkVGltZXIgPSAwO1xuICAgIHRoaXMuc3RhdGUuc2hpZWxkQ29vbGRvd24gPSAwO1xuICAgIHRoaXMuc3RhdGUuaGF6ZUJhbmtBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnN0YXRlLmhhemVCYW5rVGltZXIgPSAwO1xuICAgIHRoaXMuc3RhdGUuaGF6ZUJhbmtDb3VudGRvd24gPVxuICAgICAgbWlzc2lvbi5oYXplQmFua0ludGVydmFsU2VjID4gMCA/IG1pc3Npb24uaGF6ZUJhbmtJbnRlcnZhbFNlYyAqIDAuNTUgOiAwO1xuICAgIHRoaXMuc3RhdGUuY2FsaWJyYXRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnN0YXRlLmhpbnRBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnN0YXRlLmFjdGl2ZUhpbnQgPSBudWxsO1xuICAgIHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID0gbWlzc2lvbi5pc1R1dG9yaWFsID8gMCA6IC0xO1xuICAgIHRoaXMuc3RhdGUuaGF6ZU9wYWNpdHlWaXN1YWwgPSBCQU5EUy5vcHRpY2FsLmJhc2VIYXplT3BhY2l0eTtcbiAgICB0aGlzLnN0YXRlLm1hdGNoRmxhc2hUaW1lciA9IDA7XG4gICAgdGhpcy5zdGF0ZS5taXNzRmxhc2hUaW1lciA9IDA7XG5cbiAgICB0aGlzLnNob3dCYW5uZXIoYFRhcmdldCBhY3F1aXJlZDogJHttaXNzaW9uLm5hbWV9IFx1MjAxNCAke21pc3Npb24uc3VidGl0bGV9YCwgJ2luZm8nLCA0LjApO1xuXG4gICAgaWYgKG1pc3Npb24uaW50cm9Ob3RlSWQgJiYgIXRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMuaW5jbHVkZXMobWlzc2lvbi5pbnRyb05vdGVJZCkpIHtcbiAgICAgIHRoaXMub3BlbkNvbmNlcHQobWlzc2lvbi5pbnRyb05vdGVJZCwgZmFsc2UpO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlUGxheWVyVGVsZW1ldHJ5KCk7XG4gICAgdGhpcy5zeW5jVWkoKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkNvbmNlcHQoaWQ6IHN0cmluZywgZm9yY2U6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBub3RlID0gQ09OQ0VQVFNbaWRdO1xuICAgIGlmICghbm90ZSkgcmV0dXJuO1xuICAgIGlmICghZm9yY2UgJiYgdGhpcy5zYXZlLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhpZCkpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMuaW5jbHVkZXMoaWQpKSB7XG4gICAgICB0aGlzLnNhdmUuc2VlbkNvbmNlcHRzLnB1c2goaWQpO1xuICAgICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICAgIH1cbiAgICB0aGlzLnN0YXRlLmFjdGl2ZUNvbmNlcHRJZCA9IGlkO1xuICAgIHRoaXMuc3luY1VpKCk7XG4gIH1cblxuICBzZXRCYW5kKGJhbmQ6IEJhbmRJZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKHRoaXMuc3RhdGUuYmFuZCA9PT0gYmFuZCkgcmV0dXJuO1xuICAgIHRoaXMuc3RhdGUuYmFuZCA9IGJhbmQ7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdiYW5kJywgYmFuZCA9PT0gJ29wdGljYWwnID8gMC45IDogYmFuZCA9PT0gJ25lYXJfaXInID8gMS4wNSA6IDEuMik7XG5cbiAgICBpZiAodGhpcy5zdGF0ZS50dXRvcmlhbFN0ZXAgPT09IDAgJiYgYmFuZCAhPT0gJ29wdGljYWwnKSB7XG4gICAgICB0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA9IDE7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc3RhdGUuaGludEFjdGl2ZSkge1xuICAgICAgdGhpcy5yZWZyZXNoSGludCgpO1xuICAgIH1cblxuICAgIHRoaXMuc2hvd0Jhbm5lcihcbiAgICAgIGAke0JBTkRTW2JhbmRdLmxhYmVsfSAoJHtCQU5EU1tiYW5kXS5yYW5nZUxhYmVsfSk6ICR7QkFORFNbYmFuZF0uc3VtbWFyeX1gLFxuICAgICAgJ2luZm8nLFxuICAgICAgMy40LFxuICAgICk7XG4gICAgdGhpcy51cGRhdGVQbGF5ZXJUZWxlbWV0cnkoKTtcbiAgICB0aGlzLnN5bmNVaSgpO1xuICB9XG5cbiAgc2VsZWN0TW9sZWN1bGUobW9sOiBNb2xlY3VsZUlkIHwgbnVsbCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKG1vbCAmJiB0aGlzLnN0YXRlLm1hdGNoZWRNb2xlY3VsZXMuaW5jbHVkZXMobW9sKSkge1xuICAgICAgdGhpcy5zaG93QmFubmVyKGAke01PTEVDVUxFU1ttb2xdLmZvcm11bGF9IGlzIGFscmVhZHkgY29uZmlybWVkIG9uIHRoaXMgd29ybGQhYCwgJ2dvb2QnLCAyLjIpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnN0YXRlLnNlbGVjdGVkTW9sZWN1bGUgPSB0aGlzLnN0YXRlLnNlbGVjdGVkTW9sZWN1bGUgPT09IG1vbCA/IG51bGwgOiBtb2w7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdiYW5kJywgMS4xNSk7XG5cbiAgICBpZiAodGhpcy5zdGF0ZS50dXRvcmlhbFN0ZXAgPT09IDEgJiYgdGhpcy5zdGF0ZS5zZWxlY3RlZE1vbGVjdWxlKSB7XG4gICAgICB0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA9IDI7XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jVWkoKTtcbiAgfVxuXG4gIHN1Ym1pdE1hdGNoKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgbW9sSWQgPSB0aGlzLnN0YXRlLnNlbGVjdGVkTW9sZWN1bGU7XG4gICAgaWYgKCFtb2xJZCkge1xuICAgICAgdGhpcy5zaG93QmFubmVyKCdTZWxlY3QgYSBtb2xlY3VsZSB0ZW1wbGF0ZSAoSFx1MjA4Mk8sIENPXHUyMDgyLCBTT1x1MjA4MiwgQ0hcdTIwODQpIGZpcnN0IScsICd3YXJuJywgMi42KTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnbWlzcycpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIGNvbnN0IG1pc3Npb24gPSBNSVNTSU9OU1t0aGlzLnN0YXRlLm1pc3Npb25JbmRleF07XG4gICAgaWYgKHRoaXMuc3RhdGUubWF0Y2hlZE1vbGVjdWxlcy5pbmNsdWRlcyhtb2xJZCkpIHJldHVybiBmYWxzZTtcblxuICAgIC8vIFJlcXVpcmUgc2VlaW5nIHRoZSBzaWduYWwgY2xlYXJseSAobm90IGJsb2NrZWQgYnkgT3B0aWNhbCBmbGF0IGhhemUgb3Igc2V2ZXJlIGZsYXJlKVxuICAgIGlmICh0aGlzLnN0YXRlLmJhbmQgPT09ICdvcHRpY2FsJykge1xuICAgICAgdGhpcy5zaG93QmFubmVyKFxuICAgICAgICAnT3B0aWNhbCBsaWdodCBpcyBibG9ja2VkIGJ5IGhhemUhIFN3aXRjaCB0byBOZWFyLUlSIG9yIE1pZC1JUiB0byBjb25maXJtIG1vbGVjdWxlcy4nLFxuICAgICAgICAnd2FybicsXG4gICAgICAgIDMuNSxcbiAgICAgICk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ21pc3MnKTtcbiAgICAgIHRoaXMuc3RhdGUubWlzc0ZsYXNoVGltZXIgPSAwLjU7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc3RhdGUuZmxhcmVQaGFzZSA9PT0gJ2FjdGl2ZScgJiYgIXRoaXMuc3RhdGUuc2hpZWxkQWN0aXZlKSB7XG4gICAgICB0aGlzLnNob3dCYW5uZXIoJ1N0ZWxsYXIgRmxhcmUgaXMgZmxvb2Rpbmcgc2Vuc29ycyEgRW5nYWdlIFNISUVMRCBmaXJzdC4nLCAnZGFuZ2VyJywgMy4wKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnbWlzcycpO1xuICAgICAgdGhpcy5zdGF0ZS5taXNzRmxhc2hUaW1lciA9IDAuNTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zdGF0ZS5jYWxpYnJhdGlvbiA8IDQwKSB7XG4gICAgICB0aGlzLnNob3dCYW5uZXIoJ0luc3RydW1lbnQgZHJpZnQgaXMgdG9vIHNldmVyZSEgVGFwIENBTElCUkFURSB0byBhbGlnbiB0aGUgc3BlY3RydW0uJywgJ3dhcm4nLCAzLjIpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdtaXNzJyk7XG4gICAgICB0aGlzLnN0YXRlLm1pc3NGbGFzaFRpbWVyID0gMC41O1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIGNvbnN0IGlzUHJlc2VudCA9IG1pc3Npb24udGFyZ2V0TW9sZWN1bGVzLmluY2x1ZGVzKG1vbElkKTtcbiAgICBjb25zdCB2aXNpYmlsaXR5ID0gZ2V0TW9sZWN1bGVCYW5kVmlzaWJpbGl0eShcbiAgICAgIG1vbElkLFxuICAgICAgdGhpcy5zdGF0ZS5iYW5kLFxuICAgICAgdGhpcy5zdGF0ZS5oYXplQmFua0FjdGl2ZSxcbiAgICApO1xuXG4gICAgaWYgKGlzUHJlc2VudCAmJiB2aXNpYmlsaXR5IDwgMC4yMikge1xuICAgICAgdGhpcy5zaG93QmFubmVyKFxuICAgICAgICBgJHtNT0xFQ1VMRVNbbW9sSWRdLmZvcm11bGF9IGlzIG9ic2N1cmVkIGluICR7QkFORFNbdGhpcy5zdGF0ZS5iYW5kXS5sYWJlbH0hIFRyeSBNaWQtSVIgdG8gcGllcmNlIHRoZSBoYXplLmAsXG4gICAgICAgICd3YXJuJyxcbiAgICAgICAgMy41LFxuICAgICAgKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnbWlzcycpO1xuICAgICAgdGhpcy5zdGF0ZS5taXNzRmxhc2hUaW1lciA9IDAuNDU7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgaWYgKGlzUHJlc2VudCkge1xuICAgICAgdGhpcy5zdGF0ZS5tYXRjaGVkTW9sZWN1bGVzLnB1c2gobW9sSWQpO1xuICAgICAgdGhpcy5zdGF0ZS5zZWxlY3RlZE1vbGVjdWxlID0gbnVsbDtcbiAgICAgIGNvbnN0IGJvbnVzID0gTWF0aC5yb3VuZCgxNTAgKyB0aGlzLnN0YXRlLmNhbGlicmF0aW9uICogMS41KTtcbiAgICAgIHRoaXMuc3RhdGUuc2NvcmUgKz0gYm9udXM7XG4gICAgICB0aGlzLnN0YXRlLm1hdGNoRmxhc2hUaW1lciA9IDAuNztcbiAgICAgIHRoaXMuc3RhdGUubWF0Y2hGbGFzaENvbG9yID0gTU9MRUNVTEVTW21vbElkXS5jb2xvcjtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnbWF0Y2gnKTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTgpO1xuXG4gICAgICBjb25zdCBtb2wgPSBNT0xFQ1VMRVNbbW9sSWRdO1xuICAgICAgdGhpcy5zaG93QmFubmVyKGBDb25maXJtZWQgJHttb2wuZm9ybXVsYX0gKCR7bW9sLm5hbWV9KSEgKyR7Ym9udXN9IHB0c2AsICdnb29kJywgMy40KTtcblxuICAgICAgaWYgKHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID09PSAyKSB7XG4gICAgICAgIHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID0gLTE7XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnN0YXRlLmhpbnRBY3RpdmUpIHtcbiAgICAgICAgdGhpcy5yZWZyZXNoSGludCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBtaXNzaW9uIGNvbXBsZXRlXG4gICAgICBpZiAodGhpcy5zdGF0ZS5tYXRjaGVkTW9sZWN1bGVzLmxlbmd0aCA+PSBtaXNzaW9uLnRhcmdldE1vbGVjdWxlcy5sZW5ndGgpIHtcbiAgICAgICAgdGhpcy5jb21wbGV0ZU1pc3Npb24oKTtcbiAgICAgIH1cblxuICAgICAgdGhpcy51cGRhdGVQbGF5ZXJUZWxlbWV0cnkoKTtcbiAgICAgIHRoaXMuc3luY1VpKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gTWlzbWF0Y2hcbiAgICAgIHRoaXMuc3RhdGUuc2lnbmFsSW50ZWdyaXR5ID0gTWF0aC5tYXgoMCwgdGhpcy5zdGF0ZS5zaWduYWxJbnRlZ3JpdHkgLSAyMik7XG4gICAgICB0aGlzLnN0YXRlLmxpdmVzID0gTWF0aC5tYXgoMCwgTWF0aC5jZWlsKHRoaXMuc3RhdGUuc2lnbmFsSW50ZWdyaXR5IC8gMzQpKTtcbiAgICAgIHRoaXMuc3RhdGUubWlzc0ZsYXNoVGltZXIgPSAwLjY1O1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdtaXNzJyk7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKFsyMCwgMzAsIDIwXSk7XG5cbiAgICAgIHRoaXMuc2hvd0Jhbm5lcihcbiAgICAgICAgYE5vICR7TU9MRUNVTEVTW21vbElkXS5mb3JtdWxhfSBwZWFrcyBtYXRjaCB0aGlzIHNwZWN0cnVtISBTaWduYWwgSW50ZWdyaXR5IC0yMiUuYCxcbiAgICAgICAgJ2RhbmdlcicsXG4gICAgICAgIDMuNCxcbiAgICAgICk7XG5cbiAgICAgIGlmICh0aGlzLnN0YXRlLnNpZ25hbEludGVncml0eSA8PSAwKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKCk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMudXBkYXRlUGxheWVyVGVsZW1ldHJ5KCk7XG4gICAgICB0aGlzLnN5bmNVaSgpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHRyaWdnZXJDYWxpYnJhdGlvbigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0YXRlLmNhbGlicmF0aW5nKSByZXR1cm47XG4gICAgdGhpcy5zdGF0ZS5jYWxpYnJhdGluZyA9IHRydWU7XG4gICAgLy8gUGljayBhIGNyaXNwIHJhbmRvbSB0YXJnZXQgZnJlcXVlbmN5IGJldHdlZW4gMjUgYW5kIDc4XG4gICAgdGhpcy5zdGF0ZS5jYWxUYXJnZXRGcmVxID0gTWF0aC5yb3VuZCgyNSArIE1hdGgucmFuZG9tKCkgKiA1Myk7XG4gICAgdGhpcy5zdGF0ZS5jYWxQbGF5ZXJGcmVxID0gdGhpcy5zdGF0ZS5jYWxUYXJnZXRGcmVxID4gNTAgPyAxNSA6IDg1O1xuICAgIHRoaXMuZWxDYWxTbGlkZXIudmFsdWUgPSBTdHJpbmcodGhpcy5zdGF0ZS5jYWxQbGF5ZXJGcmVxKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2hpbnQnLCAwLjkpO1xuICAgIHRoaXMuc3luY1VpKCk7XG4gICAgdGhpcy5yZW5kZXJDYWxpYnJhdGlvblByZXZpZXcoKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVDYWxpYnJhdGlvbigpOiB2b2lkIHtcbiAgICBjb25zdCBkaWZmID0gTWF0aC5hYnModGhpcy5zdGF0ZS5jYWxUYXJnZXRGcmVxIC0gdGhpcy5zdGF0ZS5jYWxQbGF5ZXJGcmVxKTtcbiAgICBpZiAoZGlmZiA8PSA3KSB7XG4gICAgICB0aGlzLnN0YXRlLmNhbGlicmF0aW9uID0gMTAwO1xuICAgICAgdGhpcy5zdGF0ZS5zY29yZSArPSA3NTtcbiAgICAgIHRoaXMuc3RhdGUuY2FsaWJyYXRpbmcgPSBmYWxzZTtcbiAgICAgIHRoaXMuc3RhdGUubWF0Y2hGbGFzaFRpbWVyID0gMC41O1xuICAgICAgdGhpcy5zdGF0ZS5tYXRjaEZsYXNoQ29sb3IgPSAnIzRlZjJiOCc7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NhbGlicmF0ZScpO1xuICAgICAgdGhpcy5zaG93QmFubmVyKCdTcGVjdHJvbWV0ZXIgY2FsaWJyYXRlZCB0byAxMDAlISBTaGFycCBsaWdodC1mcmVxdWVuY3kgbG9jayAoKzc1IHB0cykuJywgJ2dvb2QnLCAzLjApO1xuICAgICAgaWYgKHRoaXMuc3RhdGUuaGludEFjdGl2ZSkgdGhpcy5yZWZyZXNoSGludCgpO1xuICAgICAgdGhpcy51cGRhdGVQbGF5ZXJUZWxlbWV0cnkoKTtcbiAgICAgIHRoaXMuc3luY1VpKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnbWlzcycpO1xuICAgICAgdGhpcy5lbENhbE1hdGNoUGN0LnRleHRDb250ZW50ID0gYFNsaWRlIGNsb3NlciB0byBhbGlnbiB0aGUgY3lhbiAmIGdvbGQgd2F2ZXMhYDtcbiAgICB9XG4gIH1cblxuICBhY3RpdmF0ZVNoaWVsZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLnN0YXRlLnNoaWVsZEFjdGl2ZSB8fCB0aGlzLnN0YXRlLnNoaWVsZENvb2xkb3duID4gMCkgcmV0dXJuO1xuICAgIHRoaXMuc3RhdGUuc2hpZWxkQWN0aXZlID0gdHJ1ZTtcbiAgICB0aGlzLnN0YXRlLnNoaWVsZFRpbWVyID0gNS41O1xuICAgIHRoaXMuc3RhdGUuc2hpZWxkQ29vbGRvd24gPSA5LjA7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdzaGllbGQnKTtcbiAgICB0aGlzLnNob3dCYW5uZXIoJ0ZsYXJlIEF0dGVudWF0b3IgU2hpZWxkIGVuZ2FnZWQhIFN0YXJsaWdodCBidXJzdCBkYW1wZWQuJywgJ2dvb2QnLCAyLjYpO1xuICAgIHRoaXMuc3luY1VpKCk7XG4gIH1cblxuICB0b2dnbGVIaW50KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5zdGF0ZS5oaW50QWN0aXZlID0gIXRoaXMuc3RhdGUuaGludEFjdGl2ZTtcbiAgICBpZiAodGhpcy5zdGF0ZS5oaW50QWN0aXZlKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2hpbnQnKTtcbiAgICAgIHRoaXMucmVmcmVzaEhpbnQoKTtcbiAgICB9XG4gICAgdGhpcy5zeW5jVWkoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaEhpbnQoKTogdm9pZCB7XG4gICAgY29uc3QgbWlzc2lvbiA9IE1JU1NJT05TW3RoaXMuc3RhdGUubWlzc2lvbkluZGV4XTtcbiAgICB0aGlzLnN0YXRlLmFjdGl2ZUhpbnQgPSBjb21wdXRlQW5vbWFseUhpbnQobWlzc2lvbiwgdGhpcy5zdGF0ZSk7XG4gIH1cblxuICBwcml2YXRlIGNvbXBsZXRlTWlzc2lvbigpOiB2b2lkIHtcbiAgICBjb25zdCBtaXNzaW9uID0gTUlTU0lPTlNbdGhpcy5zdGF0ZS5taXNzaW9uSW5kZXhdO1xuICAgIGNvbnN0IGludGVncml0eUJvbnVzID0gTWF0aC5yb3VuZCh0aGlzLnN0YXRlLnNpZ25hbEludGVncml0eSAqIDIpO1xuICAgIHRoaXMuc3RhdGUuc2NvcmUgKz0gaW50ZWdyaXR5Qm9udXM7XG5cbiAgICBpZiAoIXRoaXMuc2F2ZS5jb21wbGV0ZWRNaXNzaW9ucy5pbmNsdWRlcyhtaXNzaW9uLmlkKSkge1xuICAgICAgdGhpcy5zYXZlLmNvbXBsZXRlZE1pc3Npb25zLnB1c2gobWlzc2lvbi5pZCk7XG4gICAgfVxuICAgIHRoaXMuc2F2ZS51bmxvY2tlZE1pc3Npb25JbmRleCA9IE1hdGgubWF4KFxuICAgICAgdGhpcy5zYXZlLnVubG9ja2VkTWlzc2lvbkluZGV4LFxuICAgICAgTWF0aC5taW4oTUlTU0lPTlMubGVuZ3RoIC0gMSwgdGhpcy5zdGF0ZS5taXNzaW9uSW5kZXggKyAxKSxcbiAgICApO1xuICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcblxuICAgIHRoaXMuYXVkaW8ucGxheSgndmljdG9yeScpO1xuICAgIHRoaXMuc3RhdGUuaGludEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuc3RhdGUuY2FsaWJyYXRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnN0YXRlLnNjcmVlbiA9XG4gICAgICB0aGlzLnN0YXRlLm1pc3Npb25JbmRleCA+PSBNSVNTSU9OUy5sZW5ndGggLSAxID8gJ3ZpY3RvcnknIDogJ21pc3Npb25fY29tcGxldGUnO1xuICAgIHRoaXMuc3luY1VpKCk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJHYW1lT3ZlcigpOiB2b2lkIHtcbiAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgdGhpcy5zdGF0ZS5jYWxpYnJhdGluZyA9IGZhbHNlO1xuICAgIHRoaXMuc3RhdGUuaGludEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLnN5bmNVaSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93QmFubmVyKFxuICAgIHRleHQ6IHN0cmluZyxcbiAgICB0b25lOiAnaW5mbycgfCAnZ29vZCcgfCAnd2FybicgfCAnZGFuZ2VyJyxcbiAgICBkdXJhdGlvblNlYzogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLnN0YXR1c0Jhbm5lciA9IHRleHQ7XG4gICAgdGhpcy5zdGF0ZS5zdGF0dXNCYW5uZXJUb25lID0gdG9uZTtcbiAgICB0aGlzLnN0YXRlLnN0YXR1c0Jhbm5lclRpbWVyID0gZHVyYXRpb25TZWM7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBsYXllclRlbGVtZXRyeSgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLnBsYXllciA9IHtcbiAgICAgIHg6IHRoaXMuc3RhdGUubWlzc2lvbkluZGV4LFxuICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLnN0YXRlLnNpZ25hbEludGVncml0eSksXG4gICAgICBiYW5kOiB0aGlzLnN0YXRlLmJhbmQsXG4gICAgICBjYWxpYnJhdGlvbjogTWF0aC5yb3VuZCh0aGlzLnN0YXRlLmNhbGlicmF0aW9uKSxcbiAgICAgIG1hdGNoZWRDb3VudDogdGhpcy5zdGF0ZS5tYXRjaGVkTW9sZWN1bGVzLmxlbmd0aCxcbiAgICB9O1xuICB9XG5cbiAgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZER0ID0gTWF0aC5taW4oMC4xLCBNYXRoLm1heCgwLCBkdCkpO1xuICAgIHRoaXMuc3RhdGUuZWxhcHNlZFRpbWUgKz0gY2xhbXBlZER0O1xuXG4gICAgLy8gU21vb3RoIHZpc3VhbCBjbG91ZCBkZWNrIGZhZGUgdG93YXJkIGFjdGl2ZSBiYW5kJ3MgZWZmZWN0aXZlIGhhemUgb3BhY2l0eVxuICAgIGNvbnN0IHRhcmdldEhhemUgPSBnZXRFZmZlY3RpdmVIYXplT3BhY2l0eSh0aGlzLnN0YXRlLmJhbmQsIHRoaXMuc3RhdGUuaGF6ZUJhbmtBY3RpdmUpO1xuICAgIHRoaXMuc3RhdGUuaGF6ZU9wYWNpdHlWaXN1YWwgKz0gKHRhcmdldEhhemUgLSB0aGlzLnN0YXRlLmhhemVPcGFjaXR5VmlzdWFsKSAqIE1hdGgubWluKDEsIGNsYW1wZWREdCAqIDUuMik7XG5cbiAgICBpZiAodGhpcy5zdGF0ZS5tYXRjaEZsYXNoVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnN0YXRlLm1hdGNoRmxhc2hUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuc3RhdGUubWF0Y2hGbGFzaFRpbWVyIC0gY2xhbXBlZER0KTtcbiAgICB9XG4gICAgaWYgKHRoaXMuc3RhdGUubWlzc0ZsYXNoVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnN0YXRlLm1pc3NGbGFzaFRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5zdGF0ZS5taXNzRmxhc2hUaW1lciAtIGNsYW1wZWREdCk7XG4gICAgfVxuICAgIGlmICh0aGlzLnN0YXRlLnN0YXR1c0Jhbm5lclRpbWVyID4gMCkge1xuICAgICAgdGhpcy5zdGF0ZS5zdGF0dXNCYW5uZXJUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuc3RhdGUuc3RhdHVzQmFubmVyVGltZXIgLSBjbGFtcGVkRHQpO1xuICAgIH1cblxuICAgIGlmIChcbiAgICAgIHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycgfHxcbiAgICAgIHRoaXMuc3RhdGUucGF1c2VkIHx8XG4gICAgICB0aGlzLnN0YXRlLmFjdGl2ZUNvbmNlcHRJZCB8fFxuICAgICAgdGhpcy5zdGF0ZS5jYWxpYnJhdGluZ1xuICAgICkge1xuICAgICAgaWYgKHRoaXMuc3RhdGUuY2FsaWJyYXRpbmcpIHtcbiAgICAgICAgdGhpcy5yZW5kZXJDYWxpYnJhdGlvblByZXZpZXcoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBtaXNzaW9uID0gTUlTU0lPTlNbdGhpcy5zdGF0ZS5taXNzaW9uSW5kZXhdO1xuXG4gICAgLy8gMS4gSW5zdHJ1bWVudCBEcmlmdFxuICAgIGlmIChtaXNzaW9uLmRyaWZ0UmF0ZVBlclNlYyA+IDApIHtcbiAgICAgIHRoaXMuc3RhdGUuY2FsaWJyYXRpb24gPSBNYXRoLm1heChcbiAgICAgICAgMTIsXG4gICAgICAgIHRoaXMuc3RhdGUuY2FsaWJyYXRpb24gLSBtaXNzaW9uLmRyaWZ0UmF0ZVBlclNlYyAqIGNsYW1wZWREdCxcbiAgICAgICk7XG4gICAgfVxuXG4gICAgLy8gMi4gU2hpZWxkIFRpbWVyc1xuICAgIGlmICh0aGlzLnN0YXRlLnNoaWVsZEFjdGl2ZSkge1xuICAgICAgdGhpcy5zdGF0ZS5zaGllbGRUaW1lciAtPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAodGhpcy5zdGF0ZS5zaGllbGRUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuc3RhdGUuc2hpZWxkQWN0aXZlID0gZmFsc2U7XG4gICAgICAgIHRoaXMuc3RhdGUuc2hpZWxkVGltZXIgPSAwO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAodGhpcy5zdGF0ZS5zaGllbGRDb29sZG93biA+IDApIHtcbiAgICAgIHRoaXMuc3RhdGUuc2hpZWxkQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRlLnNoaWVsZENvb2xkb3duIC0gY2xhbXBlZER0KTtcbiAgICB9XG5cbiAgICAvLyAzLiBTdGVsbGFyIEZsYXJlIEhhemFyZCBDeWNsZVxuICAgIGlmIChtaXNzaW9uLmZsYXJlSW50ZXJ2YWxTZWMgPiAwKSB7XG4gICAgICBpZiAodGhpcy5zdGF0ZS5mbGFyZVBoYXNlID09PSAnaWRsZScpIHtcbiAgICAgICAgdGhpcy5zdGF0ZS5mbGFyZUNvdW50ZG93biAtPSBjbGFtcGVkRHQ7XG4gICAgICAgIGlmICh0aGlzLnN0YXRlLmZsYXJlQ291bnRkb3duIDw9IDApIHtcbiAgICAgICAgICB0aGlzLnN0YXRlLmZsYXJlUGhhc2UgPSAnd2FybmluZyc7XG4gICAgICAgICAgdGhpcy5zdGF0ZS5mbGFyZVRpbWVyID0gMy4yO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgnZmxhcmUnKTtcbiAgICAgICAgICB0aGlzLnNob3dCYW5uZXIoJ1x1MjZBMCBTVEVMTEFSIEZMQVJFIElOQ09NSU5HISBUYXAgU0hJRUxEIChTKSBub3chJywgJ3dhcm4nLCAzLjIpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc3RhdGUuZmxhcmVQaGFzZSA9PT0gJ3dhcm5pbmcnKSB7XG4gICAgICAgIHRoaXMuc3RhdGUuZmxhcmVUaW1lciAtPSBjbGFtcGVkRHQ7XG4gICAgICAgIGlmICh0aGlzLnN0YXRlLmZsYXJlVGltZXIgPD0gMCkge1xuICAgICAgICAgIHRoaXMuc3RhdGUuZmxhcmVQaGFzZSA9ICdhY3RpdmUnO1xuICAgICAgICAgIHRoaXMuc3RhdGUuZmxhcmVUaW1lciA9IDMuNjtcbiAgICAgICAgICBpZiAoIXRoaXMuc3RhdGUuc2hpZWxkQWN0aXZlKSB7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2ZsYXJlJywgMS4yNSk7XG4gICAgICAgICAgICB0aGlzLnNob3dCYW5uZXIoJ1x1MjYwMCBTVEVMTEFSIEZMQVJFIEZMT09ESU5HIFNFTlNPUlMhIEVuZ2FnZSBTSElFTEQhJywgJ2RhbmdlcicsIDMuNCk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHRoaXMuc2hvd0Jhbm5lcignXHVEODNEXHVERUUxIEZsYXJlIFNoaWVsZCBhYnNvcmJlZCB0aGUgc3RhcmxpZ2h0IGJ1cnN0ISAoKzQwIHB0cyknLCAnZ29vZCcsIDIuOCk7XG4gICAgICAgICAgICB0aGlzLnN0YXRlLnNjb3JlICs9IDQwO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0aGlzLnN0YXRlLmZsYXJlUGhhc2UgPT09ICdhY3RpdmUnKSB7XG4gICAgICAgIHRoaXMuc3RhdGUuZmxhcmVUaW1lciAtPSBjbGFtcGVkRHQ7XG4gICAgICAgIGlmICghdGhpcy5zdGF0ZS5zaGllbGRBY3RpdmUpIHtcbiAgICAgICAgICB0aGlzLnN0YXRlLnNpZ25hbEludGVncml0eSA9IE1hdGgubWF4KDAsIHRoaXMuc3RhdGUuc2lnbmFsSW50ZWdyaXR5IC0gNi44ICogY2xhbXBlZER0KTtcbiAgICAgICAgICB0aGlzLnN0YXRlLmxpdmVzID0gTWF0aC5tYXgoMCwgTWF0aC5jZWlsKHRoaXMuc3RhdGUuc2lnbmFsSW50ZWdyaXR5IC8gMzQpKTtcbiAgICAgICAgICBpZiAodGhpcy5zdGF0ZS5zaWduYWxJbnRlZ3JpdHkgPD0gMCkge1xuICAgICAgICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRoaXMuc3RhdGUuZmxhcmVUaW1lciA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5zdGF0ZS5mbGFyZVBoYXNlID0gJ2lkbGUnO1xuICAgICAgICAgIHRoaXMuc3RhdGUuZmxhcmVDb3VudGRvd24gPSBtaXNzaW9uLmZsYXJlSW50ZXJ2YWxTZWM7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBUaGljayBTaWxpY2F0ZSBIYXplIEJhbmsgQ3ljbGVcbiAgICBpZiAobWlzc2lvbi5oYXplQmFua0ludGVydmFsU2VjID4gMCkge1xuICAgICAgaWYgKCF0aGlzLnN0YXRlLmhhemVCYW5rQWN0aXZlKSB7XG4gICAgICAgIHRoaXMuc3RhdGUuaGF6ZUJhbmtDb3VudGRvd24gLT0gY2xhbXBlZER0O1xuICAgICAgICBpZiAodGhpcy5zdGF0ZS5oYXplQmFua0NvdW50ZG93biA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5zdGF0ZS5oYXplQmFua0FjdGl2ZSA9IHRydWU7XG4gICAgICAgICAgdGhpcy5zdGF0ZS5oYXplQmFua1RpbWVyID0gOC41O1xuICAgICAgICAgIHRoaXMuc2hvd0Jhbm5lcihcbiAgICAgICAgICAgICdcdTI2MDEgVEhJQ0sgU0lMSUNBVEUgSEFaRSBCQU5LISBOZWFyLUlSIGRpbW1lZCBcdTIwMTQgcHVzaCBpbnRvIE1pZC1JUiAoMykhJyxcbiAgICAgICAgICAgICd3YXJuJyxcbiAgICAgICAgICAgIDQuMixcbiAgICAgICAgICApO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnN0YXRlLmhhemVCYW5rVGltZXIgLT0gY2xhbXBlZER0O1xuICAgICAgICBpZiAodGhpcy5zdGF0ZS5oYXplQmFua1RpbWVyIDw9IDApIHtcbiAgICAgICAgICB0aGlzLnN0YXRlLmhhemVCYW5rQWN0aXZlID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy5zdGF0ZS5oYXplQmFua0NvdW50ZG93biA9IG1pc3Npb24uaGF6ZUJhbmtJbnRlcnZhbFNlYztcbiAgICAgICAgICB0aGlzLnNob3dCYW5uZXIoJ1NpbGljYXRlIGhhemUgYmFuayBjbGVhcmVkIFx1MjAxNCBOZWFyLUlSIHZpc2liaWxpdHkgcmVzdG9yZWQuJywgJ2luZm8nLCAyLjgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVQbGF5ZXJUZWxlbWV0cnkoKTtcbiAgICB0aGlzLnN5bmNMaXZlTWV0ZXJzKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNhbGlicmF0aW9uUHJldmlldygpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmNhbEN0eDtcbiAgICBpZiAoIWN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IFcgPSB0aGlzLmNhbENhbnZhcy53aWR0aDtcbiAgICBjb25zdCBIID0gdGhpcy5jYWxDYW52YXMuaGVpZ2h0O1xuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgVywgSCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMDYxMDFjJztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgVywgSCk7XG5cbiAgICAvLyBDZW50ZXIgZ3JpZCBsaW5lXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTEwLCAxNzAsIDIyMCwgMC4yKSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oMCwgSCAvIDIpO1xuICAgIGN0eC5saW5lVG8oVywgSCAvIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGNvbnN0IHRhcmdldEN5Y2xlcyA9IDIgKyAodGhpcy5zdGF0ZS5jYWxUYXJnZXRGcmVxIC8gMTAwKSAqIDU7XG4gICAgY29uc3QgcGxheWVyQ3ljbGVzID0gMiArICh0aGlzLnN0YXRlLmNhbFBsYXllckZyZXEgLyAxMDApICogNTtcbiAgICBjb25zdCBwaGFzZSA9IHRoaXMuc3RhdGUuZWxhcHNlZFRpbWUgKiAzLjU7XG5cbiAgICAvLyBHb2xkIHRhcmdldCByZWZlcmVuY2Ugd2F2ZVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCB4ID0gMDsgeCA8PSBXOyB4ICs9IDMpIHtcbiAgICAgIGNvbnN0IHkgPSBIIC8gMiArIE1hdGguc2luKCh4IC8gVykgKiBNYXRoLlBJICogMiAqIHRhcmdldEN5Y2xlcyArIHBoYXNlKSAqIChIICogMC4zNCk7XG4gICAgICBpZiAoeCA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZmI3NGQnO1xuICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNiwgNF0pO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgLy8gQ3lhbiBwbGF5ZXIgd2F2ZVxuICAgIGNvbnN0IGRpZmYgPSBNYXRoLmFicyh0aGlzLnN0YXRlLmNhbFRhcmdldEZyZXEgLSB0aGlzLnN0YXRlLmNhbFBsYXllckZyZXEpO1xuICAgIGNvbnN0IGFsaWduZWQgPSBkaWZmIDw9IDc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IHggPSAwOyB4IDw9IFc7IHggKz0gMykge1xuICAgICAgY29uc3QgeSA9IEggLyAyICsgTWF0aC5zaW4oKHggLyBXKSAqIE1hdGguUEkgKiAyICogcGxheWVyQ3ljbGVzICsgcGhhc2UpICogKEggKiAwLjM0KTtcbiAgICAgIGlmICh4ID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBhbGlnbmVkID8gJyM0ZWYyYjgnIDogJyMzOGJkZjgnO1xuICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGNvbnN0IG1hdGNoUGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5yb3VuZCgxMDAgLSBkaWZmICogMS42KSk7XG4gICAgdGhpcy5lbENhbE1hdGNoUGN0LnRleHRDb250ZW50ID0gYWxpZ25lZFxuICAgICAgPyBgRlJFUVVFTkNZIExPQ0tFRCAoJHttYXRjaFBjdH0lKSBcdTIwMTQgUkVBRFkhYFxuICAgICAgOiBgQUxJR05NRU5UOiAke21hdGNoUGN0fSUgXHUyMDE0IE1BVENIIFRIRSBHT0xEIFdBVkVgO1xuICAgIHRoaXMuZWxDYWxNYXRjaFBjdC5zdHlsZS5jb2xvciA9IGFsaWduZWQgPyAnIzRlZjJiOCcgOiAnI2ZmYjc0ZCc7XG4gICAgdGhpcy5lbEJ0bkNhbExvY2suZGlzYWJsZWQgPSAhYWxpZ25lZDtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0xpdmVNZXRlcnMoKTogdm9pZCB7XG4gICAgY29uc3QgY2FsID0gTWF0aC5yb3VuZCh0aGlzLnN0YXRlLmNhbGlicmF0aW9uKTtcbiAgICBjb25zdCBzaWcgPSBNYXRoLnJvdW5kKHRoaXMuc3RhdGUuc2lnbmFsSW50ZWdyaXR5KTtcbiAgICB0aGlzLmVsQ2FsaWJyYXRpb25GaWxsLnN0eWxlLndpZHRoID0gYCR7Y2FsfSVgO1xuICAgIHRoaXMuZWxDYWxpYnJhdGlvbkZpbGwuc3R5bGUuYmFja2dyb3VuZCA9XG4gICAgICBjYWwgPCA1MCA/ICcjZmY1Yzc3JyA6IGNhbCA8IDc1ID8gJyNmZmI3NGQnIDogJyM0ZWYyYjgnO1xuICAgIHRoaXMuZWxDYWxpYnJhdGlvblZhbC50ZXh0Q29udGVudCA9IGAke2NhbH0lYDtcblxuICAgIHRoaXMuZWxJbnRlZ3JpdHlGaWxsLnN0eWxlLndpZHRoID0gYCR7c2lnfSVgO1xuICAgIHRoaXMuZWxJbnRlZ3JpdHlGaWxsLnN0eWxlLmJhY2tncm91bmQgPVxuICAgICAgc2lnIDwgMzUgPyAnI2ZmNWM3NycgOiBzaWcgPCA2NSA/ICcjZmZiNzRkJyA6ICcjMzhkOWY1JztcbiAgICB0aGlzLmVsSW50ZWdyaXR5VmFsLnRleHRDb250ZW50ID0gYCR7c2lnfSVgO1xuXG4gICAgdGhpcy5lbFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc3RhdGUuc2NvcmUpO1xuXG4gICAgLy8gQ2FsaWJyYXRlIGJ1dHRvbiBwdWxzZSBpZiBjYWxpYnJhdGlvbiBsb3dcbiAgICB0aGlzLmVsQnRuQ2FsaWJyYXRlLmNsYXNzTGlzdC50b2dnbGUoJ2J0bi1hbGVydCcsIGNhbCA8IDcwKTtcblxuICAgIC8vIFNoaWVsZCBidXR0b24gc3RhdHVzXG4gICAgaWYgKHRoaXMuc3RhdGUuc2hpZWxkQWN0aXZlKSB7XG4gICAgICB0aGlzLmVsQnRuU2hpZWxkLnRleHRDb250ZW50ID0gYFNISUVMRCBPTiAoJHtNYXRoLmNlaWwodGhpcy5zdGF0ZS5zaGllbGRUaW1lcil9cylgO1xuICAgICAgdGhpcy5lbEJ0blNoaWVsZC5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICAgIHRoaXMuZWxCdG5TaGllbGQuY2xhc3NMaXN0LnJlbW92ZSgnYnRuLWFsZXJ0Jyk7XG4gICAgICB0aGlzLmVsQnRuU2hpZWxkLmRpc2FibGVkID0gdHJ1ZTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc3RhdGUuc2hpZWxkQ29vbGRvd24gPiAwKSB7XG4gICAgICB0aGlzLmVsQnRuU2hpZWxkLnRleHRDb250ZW50ID0gYFNISUVMRCAoJHtNYXRoLmNlaWwodGhpcy5zdGF0ZS5zaGllbGRDb29sZG93bil9cylgO1xuICAgICAgdGhpcy5lbEJ0blNoaWVsZC5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnLCAnYnRuLWFsZXJ0Jyk7XG4gICAgICB0aGlzLmVsQnRuU2hpZWxkLmRpc2FibGVkID0gdHJ1ZTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbEJ0blNoaWVsZC50ZXh0Q29udGVudCA9ICdTSElFTEQnO1xuICAgICAgdGhpcy5lbEJ0blNoaWVsZC5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICAgIHRoaXMuZWxCdG5TaGllbGQuY2xhc3NMaXN0LnRvZ2dsZShcbiAgICAgICAgJ2J0bi1hbGVydCcsXG4gICAgICAgIHRoaXMuc3RhdGUuZmxhcmVQaGFzZSA9PT0gJ3dhcm5pbmcnIHx8IHRoaXMuc3RhdGUuZmxhcmVQaGFzZSA9PT0gJ2FjdGl2ZScsXG4gICAgICApO1xuICAgICAgdGhpcy5lbEJ0blNoaWVsZC5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIEZsb2F0aW5nIHN0YXR1cyBiYW5uZXJcbiAgICBpZiAodGhpcy5zdGF0ZS5zdGF0dXNCYW5uZXJUaW1lciA+IDAgJiYgdGhpcy5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5lbEZsb2F0aW5nQmFubmVyLnRleHRDb250ZW50ID0gdGhpcy5zdGF0ZS5zdGF0dXNCYW5uZXI7XG4gICAgICB0aGlzLmVsRmxvYXRpbmdCYW5uZXIuZGF0YXNldC50b25lID0gdGhpcy5zdGF0ZS5zdGF0dXNCYW5uZXJUb25lO1xuICAgICAgdGhpcy5lbEZsb2F0aW5nQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsRmxvYXRpbmdCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jVWkoKTogdm9pZCB7XG4gICAgY29uc3QgbWlzc2lvbiA9IE1JU1NJT05TW3RoaXMuc3RhdGUubWlzc2lvbkluZGV4XTtcblxuICAgIC8vIFRpdGxlIG92ZXJsYXlcbiAgICB0aGlzLmVsVGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHRoaXMuc3RhdGUuc2NyZWVuICE9PSAndGl0bGUnKTtcblxuICAgIC8vIFRvcCBIVURcbiAgICB0aGlzLmVsTWlzc2lvbk5hbWUudGV4dENvbnRlbnQgPSBgJHttaXNzaW9uLm5hbWV9IFx1MjAyMiAke21pc3Npb24uaW5kZXggKyAxfS8ke01JU1NJT05TLmxlbmd0aH1gO1xuICAgIHRoaXMuZWxNaXNzaW9uUHJvZ3Jlc3MudGV4dENvbnRlbnQgPSBgR0FTRVMgJHt0aGlzLnN0YXRlLm1hdGNoZWRNb2xlY3VsZXMubGVuZ3RofS8ke21pc3Npb24udGFyZ2V0TW9sZWN1bGVzLmxlbmd0aH1gO1xuICAgIHRoaXMuZWxCdG5NdXRlLnRleHRDb250ZW50ID0gdGhpcy5zdGF0ZS5tdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG5cbiAgICAvLyBCYW5kIGJ1dHRvbnNcbiAgICBmb3IgKGNvbnN0IGJhbmRJZCBvZiBCQU5EX09SREVSKSB7XG4gICAgICB0aGlzLmVsQmFuZEJ0bnNbYmFuZElkXS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0aGlzLnN0YXRlLmJhbmQgPT09IGJhbmRJZCk7XG4gICAgfVxuXG4gICAgLy8gTW9sZWN1bGUgYnV0dG9uc1xuICAgIGZvciAoY29uc3QgbW9sSWQgb2YgTU9MRUNVTEVfT1JERVIpIHtcbiAgICAgIGNvbnN0IGJ0biA9IHRoaXMuZWxNb2xCdG5zW21vbElkXTtcbiAgICAgIGNvbnN0IG1hdGNoZWQgPSB0aGlzLnN0YXRlLm1hdGNoZWRNb2xlY3VsZXMuaW5jbHVkZXMobW9sSWQpO1xuICAgICAgY29uc3Qgc2VsZWN0ZWQgPSB0aGlzLnN0YXRlLnNlbGVjdGVkTW9sZWN1bGUgPT09IG1vbElkO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHNlbGVjdGVkKTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdtYXRjaGVkJywgbWF0Y2hlZCk7XG4gICAgfVxuXG4gICAgLy8gTG9jayBtYXRjaCBidXR0b25cbiAgICBpZiAodGhpcy5zdGF0ZS5zZWxlY3RlZE1vbGVjdWxlKSB7XG4gICAgICBjb25zdCBtID0gTU9MRUNVTEVTW3RoaXMuc3RhdGUuc2VsZWN0ZWRNb2xlY3VsZV07XG4gICAgICB0aGlzLmVsQnRuTWF0Y2gudGV4dENvbnRlbnQgPSBgTE9DSyAke20uZm9ybXVsYX1gO1xuICAgICAgdGhpcy5lbEJ0bk1hdGNoLmRpc2FibGVkID0gZmFsc2U7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZWxCdG5NYXRjaC50ZXh0Q29udGVudCA9ICdMT0NLIE1BVENIJztcbiAgICAgIHRoaXMuZWxCdG5NYXRjaC5kaXNhYmxlZCA9IHRydWU7XG4gICAgfVxuXG4gICAgLy8gVHV0b3JpYWwgYmFyXG4gICAgaWYgKFxuICAgICAgdGhpcy5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJlxuICAgICAgdGhpcy5zdGF0ZS50dXRvcmlhbFN0ZXAgPj0gMCAmJlxuICAgICAgdGhpcy5zdGF0ZS50dXRvcmlhbFN0ZXAgPCBUVVRPUklBTF9TVEVQUy5sZW5ndGhcbiAgICApIHtcbiAgICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1t0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcF07XG4gICAgICB0aGlzLmVsVHV0b3JpYWxUaXRsZS50ZXh0Q29udGVudCA9IHN0ZXAudGl0bGU7XG4gICAgICB0aGlzLmVsVHV0b3JpYWxCb2R5LnRleHRDb250ZW50ID0gc3RlcC5pbnN0cnVjdGlvbjtcbiAgICAgIHRoaXMuZWxUdXRvcmlhbEJhci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbFR1dG9yaWFsQmFyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIEhpbnQgd2l6YXJkIGNhcmRcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnN0YXRlLmhpbnRBY3RpdmUgJiYgdGhpcy5zdGF0ZS5hY3RpdmVIaW50KSB7XG4gICAgICB0aGlzLmVsSGludFRleHQudGV4dENvbnRlbnQgPSB0aGlzLnN0YXRlLmFjdGl2ZUhpbnQubWVzc2FnZTtcbiAgICAgIHRoaXMuZWxIaW50Q2FyZC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZWxCdG5IaW50LmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsSGludENhcmQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmVsQnRuSGludC5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICB9XG5cbiAgICAvLyBDb25jZXB0IG1vZGFsXG4gICAgaWYgKHRoaXMuc3RhdGUuYWN0aXZlQ29uY2VwdElkICYmIENPTkNFUFRTW3RoaXMuc3RhdGUuYWN0aXZlQ29uY2VwdElkXSkge1xuICAgICAgY29uc3Qgbm90ZSA9IENPTkNFUFRTW3RoaXMuc3RhdGUuYWN0aXZlQ29uY2VwdElkXTtcbiAgICAgIHRoaXMuZWxDb25jZXB0QmFkZ2UudGV4dENvbnRlbnQgPSBub3RlLmJhZGdlO1xuICAgICAgdGhpcy5lbENvbmNlcHRUaXRsZS50ZXh0Q29udGVudCA9IG5vdGUudGl0bGU7XG4gICAgICB0aGlzLmVsQ29uY2VwdEJvZHkudGV4dENvbnRlbnQgPSBub3RlLmJvZHk7XG4gICAgICB0aGlzLmVsQ29uY2VwdFRlcm0udGV4dENvbnRlbnQgPSBub3RlLnNjaWVuY2VUZXJtO1xuICAgICAgdGhpcy5lbENvbmNlcHREZWYudGV4dENvbnRlbnQgPSBub3RlLnBsYWluRGVmaW5pdGlvbjtcbiAgICAgIHRoaXMuZWxDb25jZXB0VGlwLnRleHRDb250ZW50ID0gbm90ZS50aXA7XG4gICAgICB0aGlzLmVsQ29uY2VwdE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsQ29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIENhbGlicmF0aW9uIG1vZGFsXG4gICAgdGhpcy5lbENhbE1vZGFsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICF0aGlzLnN0YXRlLmNhbGlicmF0aW5nKTtcblxuICAgIC8vIFJlc3VsdCBtb2RhbCAobWlzc2lvbl9jb21wbGV0ZSAvIHZpY3RvcnkgLyBnYW1lb3ZlcilcbiAgICBjb25zdCBzaG93UmVzdWx0ID1cbiAgICAgIHRoaXMuc3RhdGUuc2NyZWVuID09PSAnbWlzc2lvbl9jb21wbGV0ZScgfHxcbiAgICAgIHRoaXMuc3RhdGUuc2NyZWVuID09PSAndmljdG9yeScgfHxcbiAgICAgIHRoaXMuc3RhdGUuc2NyZWVuID09PSAnZ2FtZW92ZXInO1xuICAgIHRoaXMuZWxSZXN1bHRNb2RhbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc2hvd1Jlc3VsdCk7XG4gICAgaWYgKHNob3dSZXN1bHQpIHtcbiAgICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgICB0aGlzLmVsUmVzdWx0QmFkZ2UudGV4dENvbnRlbnQgPSAnU0lHTkFMIExPU1QnO1xuICAgICAgICB0aGlzLmVsUmVzdWx0VGl0bGUudGV4dENvbnRlbnQgPSBgJHttaXNzaW9uLm5hbWV9IFJldHJpZXZhbCBJbnRlcnJ1cHRlZGA7XG4gICAgICAgIHRoaXMuZWxSZXN1bHRDbGFzcy50ZXh0Q29udGVudCA9ICdTZW5zb3IgSW50ZWdyaXR5IERlcGxldGVkJztcbiAgICAgICAgdGhpcy5lbFJlc3VsdFN1bW1hcnkudGV4dENvbnRlbnQgPVxuICAgICAgICAgICdTdGVsbGFyIGZsYXJlcyBvciBtaXNtYXRjaGVzIG92ZXJ3aGVsbWVkIHRoZSBzcGVjdHJvbWV0ZXIuIEtlZXAgeW91ciBTaGllbGQgcmVhZHkgYW5kIHVzZSB0aGUgSGludCBXaXphcmQgdG8gdmVyaWZ5IHBlYWtzISc7XG4gICAgICAgIHRoaXMuZWxSZXN1bHRNb2xlY3VsZXMudGV4dENvbnRlbnQgPSBgQ29uZmlybWVkOiAke3RoaXMuc3RhdGUubWF0Y2hlZE1vbGVjdWxlcy5sZW5ndGh9LyR7bWlzc2lvbi50YXJnZXRNb2xlY3VsZXMubGVuZ3RofSBnYXNlc2A7XG4gICAgICAgIHRoaXMuZWxSZXN1bHRTY29yZS50ZXh0Q29udGVudCA9IGBTY29yZTogJHt0aGlzLnN0YXRlLnNjb3JlfSAgXHUyMDIyICBCZXN0OiAke01hdGgubWF4KHRoaXMuc2F2ZS5oaWdoU2NvcmUsIHRoaXMuc3RhdGUuc2NvcmUpfWA7XG4gICAgICAgIHRoaXMuZWxCdG5SZXN1bHROZXh0LnRleHRDb250ZW50ID0gJ05FVyBFWFBFRElUSU9OJztcbiAgICAgICAgdGhpcy5lbEJ0blJlc3VsdFJlcGxheS50ZXh0Q29udGVudCA9ICdSRVRSWSBQTEFORVQnO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICAgIHRoaXMuZWxSZXN1bHRCYWRnZS50ZXh0Q29udGVudCA9ICdBTEwgNSBFWE9QTEFORVRTIERFQ09ERUQhJztcbiAgICAgICAgdGhpcy5lbFJlc3VsdFRpdGxlLnRleHRDb250ZW50ID0gYCR7bWlzc2lvbi5uYW1lfSBDbGFzc2lmaWVkIWA7XG4gICAgICAgIHRoaXMuZWxSZXN1bHRDbGFzcy50ZXh0Q29udGVudCA9IG1pc3Npb24uY2xhc3NpZmljYXRpb247XG4gICAgICAgIHRoaXMuZWxSZXN1bHRTdW1tYXJ5LnRleHRDb250ZW50ID0gbWlzc2lvbi5jbGFzc2lmaWNhdGlvblN1bW1hcnk7XG4gICAgICAgIHRoaXMuZWxSZXN1bHRNb2xlY3VsZXMudGV4dENvbnRlbnQgPVxuICAgICAgICAgICdEZXRlY3RlZDogJyArXG4gICAgICAgICAgbWlzc2lvbi50YXJnZXRNb2xlY3VsZXNcbiAgICAgICAgICAgIC5tYXAoKGlkKSA9PiBgJHtNT0xFQ1VMRVNbaWRdLmZvcm11bGF9ICgke01PTEVDVUxFU1tpZF0ubmFtZX0pYClcbiAgICAgICAgICAgIC5qb2luKCcgXHUyMDIyICcpO1xuICAgICAgICB0aGlzLmVsUmVzdWx0U2NvcmUudGV4dENvbnRlbnQgPSBgRmluYWwgU2NvcmU6ICR7dGhpcy5zdGF0ZS5zY29yZX0gIFx1MjAyMiAgQmVzdDogJHtNYXRoLm1heCh0aGlzLnNhdmUuaGlnaFNjb3JlLCB0aGlzLnN0YXRlLnNjb3JlKX1gO1xuICAgICAgICB0aGlzLmVsQnRuUmVzdWx0TmV4dC50ZXh0Q29udGVudCA9ICdQTEFZIEFHQUlOJztcbiAgICAgICAgdGhpcy5lbEJ0blJlc3VsdFJlcGxheS50ZXh0Q29udGVudCA9ICdSRVBMQVkgRklOQUwnO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5lbFJlc3VsdEJhZGdlLnRleHRDb250ZW50ID0gYEVYT1BMQU5FVCAke21pc3Npb24uaW5kZXggKyAxfSBPRiAke01JU1NJT05TLmxlbmd0aH0gREVDT0RFRGA7XG4gICAgICAgIHRoaXMuZWxSZXN1bHRUaXRsZS50ZXh0Q29udGVudCA9IGAke21pc3Npb24ubmFtZX0gQ2xhc3NpZmllZCFgO1xuICAgICAgICB0aGlzLmVsUmVzdWx0Q2xhc3MudGV4dENvbnRlbnQgPSBtaXNzaW9uLmNsYXNzaWZpY2F0aW9uO1xuICAgICAgICB0aGlzLmVsUmVzdWx0U3VtbWFyeS50ZXh0Q29udGVudCA9IG1pc3Npb24uY2xhc3NpZmljYXRpb25TdW1tYXJ5O1xuICAgICAgICB0aGlzLmVsUmVzdWx0TW9sZWN1bGVzLnRleHRDb250ZW50ID1cbiAgICAgICAgICAnRGV0ZWN0ZWQ6ICcgK1xuICAgICAgICAgIG1pc3Npb24udGFyZ2V0TW9sZWN1bGVzXG4gICAgICAgICAgICAubWFwKChpZCkgPT4gYCR7TU9MRUNVTEVTW2lkXS5mb3JtdWxhfSAoJHtNT0xFQ1VMRVNbaWRdLm5hbWV9KWApXG4gICAgICAgICAgICAuam9pbignIFx1MjAyMiAnKTtcbiAgICAgICAgdGhpcy5lbFJlc3VsdFNjb3JlLnRleHRDb250ZW50ID0gYFNjb3JlOiAke3RoaXMuc3RhdGUuc2NvcmV9YDtcbiAgICAgICAgdGhpcy5lbEJ0blJlc3VsdE5leHQudGV4dENvbnRlbnQgPSBgTkVYVDogJHtNSVNTSU9OU1ttaXNzaW9uLmluZGV4ICsgMV0ubmFtZX1gO1xuICAgICAgICB0aGlzLmVsQnRuUmVzdWx0UmVwbGF5LnRleHRDb250ZW50ID0gJ1JFUExBWSc7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jTGl2ZU1ldGVycygpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb29wID0gKHRzOiBudW1iZXIpOiB2b2lkID0+IHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMSwgTWF0aC5tYXgoMCwgKHRzIC0gdGhpcy5sYXN0VHMpIC8gMTAwMCkpO1xuICAgIHRoaXMubGFzdFRzID0gdHM7XG4gICAgdGhpcy5zdGVwKGR0KTtcbiAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcih0aGlzLnN0YXRlLCBkdCk7XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aGlzLmxvb3ApO1xuICB9O1xuXG4gIHByaXZhdGUgZXhwb3NlV2luZG93R2FtZSgpOiB2b2lkIHtcbiAgICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgICBzdGF0ZTogdGhpcy5zdGF0ZSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gKDEgLyA2MCkpKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcChkdCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5yZW5kZXJlci5yZW5kZXIodGhpcy5zdGF0ZSwgZHQpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuc3RhdGUucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zdGF0ZS5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydE1pc3Npb246IChpbmRleD86IG51bWJlcikgPT4gdGhpcy5zdGFydE1pc3Npb24oaW5kZXggPz8gMCksXG4gICAgICBzZXRCYW5kOiAoYmFuZDogQmFuZElkKSA9PiB0aGlzLnNldEJhbmQoYmFuZCksXG4gICAgICBzZWxlY3RNb2xlY3VsZTogKG1vbDogTW9sZWN1bGVJZCB8IG51bGwpID0+IHRoaXMuc2VsZWN0TW9sZWN1bGUobW9sKSxcbiAgICAgIHN1Ym1pdE1hdGNoOiAoKSA9PiB0aGlzLnN1Ym1pdE1hdGNoKCksXG4gICAgICB0cmlnZ2VyQ2FsaWJyYXRpb246ICgpID0+IHRoaXMudHJpZ2dlckNhbGlicmF0aW9uKCksXG4gICAgICBhY3RpdmF0ZVNoaWVsZDogKCkgPT4gdGhpcy5hY3RpdmF0ZVNoaWVsZCgpLFxuICAgICAgdG9nZ2xlSGludDogKCkgPT4gdGhpcy50b2dnbGVIaW50KCksXG4gICAgfTtcbiAgICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbiAgfVxufVxuXG5jb25zdCBhcHAgPSBuZXcgSW5mcmFyZWRTa3lEZWNvZGVyKCk7XG52b2lkIGFwcC5pbml0KCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJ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
