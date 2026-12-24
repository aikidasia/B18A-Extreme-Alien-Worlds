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
  var TRACKS = {
    bgm: "assets/audio/hycean_lab_bgm.mp3",
    tick: "assets/audio/sfx_tick.wav",
    click: "assets/audio/sfx_click.wav",
    calibrate: "assets/audio/sfx_calibrate.wav",
    drift: "assets/audio/sfx_drift.wav",
    lock: "assets/audio/sfx_lock.wav",
    unlock: "assets/audio/sfx_unlock.wav",
    error: "assets/audio/sfx_error.wav"
  };
  var LabAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "hycean_k218b_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async unlockAndStart() {
      try {
        await this.mgr.unlock();
        if (!this.loaded) {
          this.loaded = true;
          await this.mgr.load(TRACKS);
        }
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
        }
      } catch {
      }
    }
    playTick(rate = 1) {
      if (!this.loaded) return;
      this.mgr.playSfx("tick", { volume: 0.32, rate, jitter: 0.03, minGapMs: 38 });
    }
    playClick() {
      if (!this.loaded) return;
      this.mgr.playSfx("click", { volume: 0.5, jitter: 0.04, minGapMs: 50 });
    }
    playCalibrate() {
      if (!this.loaded) return;
      this.mgr.playSfx("calibrate", { volume: 0.65, minGapMs: 120 });
    }
    playDrift() {
      if (!this.loaded) return;
      this.mgr.playSfx("drift", { volume: 0.52, minGapMs: 400 });
    }
    playLock() {
      if (!this.loaded) return;
      this.mgr.playSfx("lock", { volume: 0.58, minGapMs: 120 });
    }
    playUnlock() {
      if (!this.loaded) return;
      this.mgr.playSfx("unlock", { volume: 0.72, minGapMs: 250 });
    }
    playError() {
      if (!this.loaded) return;
      this.mgr.playSfx("error", { volume: 0.52, minGapMs: 150 });
    }
    toggleMute() {
      this.mgr.toggleMute();
      return this.mgr.isMuted();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };
  var labAudio = new LabAudio();

  // src/data/scienceData.ts
  var BASELINE_DEPTH_PPM = 2920;
  var ABSORPTION_BANDS = [
    { id: "ch4_1", label: "CH\u2084 1.15\xB5m", molecule: "CH4", center: 1.15, width: 0.12, color: "#ff4d9e", minStage: 1 },
    { id: "ch4_2", label: "CH\u2084 1.40\xB5m", molecule: "CH4", center: 1.4, width: 0.14, color: "#ff4d9e", minStage: 1 },
    { id: "ch4_3", label: "CH\u2084 1.68\xB5m", molecule: "CH4", center: 1.68, width: 0.14, color: "#ff4d9e", minStage: 1 },
    { id: "ch4_4", label: "CH\u2084 2.30\xB5m", molecule: "CH4", center: 2.3, width: 0.22, color: "#ff4d9e", minStage: 1 },
    { id: "co2_1", label: "CO\u2082 2.75\xB5m", molecule: "CO2", center: 2.75, width: 0.16, color: "#ffab2e", minStage: 2 },
    { id: "nh3_1", label: "NH\u2083 3.00\xB5m", molecule: "NH3", center: 3, width: 0.16, color: "#a87dff", minStage: 3 },
    { id: "ch4_5", label: "CH\u2084 3.32\xB5m", molecule: "CH4", center: 3.32, width: 0.24, color: "#ff4d9e", minStage: 1 },
    { id: "co2_2", label: "CO\u2082 4.30\xB5m", molecule: "CO2", center: 4.3, width: 0.26, color: "#ffab2e", minStage: 2 }
  ];
  function gaussian(x, mu, sigma) {
    const z = (x - mu) / sigma;
    return Math.exp(-0.5 * z * z);
  }
  function computeModelDepth(wavelength, params, model) {
    const ch4Norm = Math.max(0, Math.min(1, params.ch4 / 100));
    const co2Norm = Math.max(0, Math.min(1, params.co2 / 100));
    const hazeNorm = Math.max(0, Math.min(1, params.haze / 100));
    const tempK = Math.max(250, Math.min(1200, params.temp));
    const clarity = 1 - 0.78 * hazeNorm;
    const hazeFloorLift = hazeNorm * 46;
    const thermalCh4Factor = tempK <= 450 ? 1 : Math.max(0.16, 1 - (tempK - 450) / 750 * 0.88);
    const scaleHeightFactor = 0.88 + (tempK - 250) / 950 * 0.34;
    let modelCh4Multiplier = 1;
    let modelCo2Multiplier = 1;
    let nh3Peak = 0;
    let magmaCoWing = 0;
    let modelBaselineOffset = 0;
    if (model === "magma") {
      modelCh4Multiplier = 0.32;
      modelCo2Multiplier = 1.22;
      magmaCoWing = 110 * gaussian(wavelength, 4.68, 0.24) + 42 * gaussian(wavelength, 2.35, 0.14);
      modelBaselineOffset = 18;
    } else if (model === "minineptune") {
      modelCh4Multiplier = 0.9;
      modelCo2Multiplier = 0.74;
      nh3Peak = 138 * gaussian(wavelength, 3, 0.16) + 68 * gaussian(wavelength, 1.52, 0.11) + 52 * gaussian(wavelength, 2.02, 0.12);
      modelBaselineOffset = -10;
    }
    const effCh4 = ch4Norm * thermalCh4Factor * modelCh4Multiplier;
    const effCo2 = co2Norm * modelCo2Multiplier;
    const ch4Signal = effCh4 * (86 * gaussian(wavelength, 1.15, 0.085) + 130 * gaussian(wavelength, 1.4, 0.095) + 118 * gaussian(wavelength, 1.68, 0.095) + 172 * gaussian(wavelength, 2.3, 0.145) + 195 * gaussian(wavelength, 3.32, 0.165));
    const co2Signal = effCo2 * (84 * gaussian(wavelength, 2.75, 0.1) + 208 * gaussian(wavelength, 4.3, 0.155));
    const rayleighSlope = 14 * Math.exp(-(wavelength - 0.8) / 0.9);
    const totalSignal = (ch4Signal + co2Signal + nh3Peak + magmaCoWing) * clarity * scaleHeightFactor;
    return BASELINE_DEPTH_PPM + modelBaselineOffset + hazeFloorLift + rayleighSlope + totalSignal;
  }
  function detNoise(seed) {
    const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return (s - Math.floor(s)) * 2 - 1;
  }
  function generateObservations(wavelengths, targetParams, targetModel, stageSeed) {
    return wavelengths.map((wl, idx) => {
      const trueVal = computeModelDepth(wl, targetParams, targetModel);
      const instrument = wl <= 2.8 ? "NIRISS" : "NIRSpec";
      const error = instrument === "NIRISS" ? 16 : 19;
      const jitter = detNoise(stageSeed * 100 + idx * 7.3) * (error * 0.42);
      return {
        wavelength: wl,
        depth: Math.round((trueVal + jitter) * 10) / 10,
        error,
        instrument
      };
    });
  }
  var STAGE1_WAVELENGTHS = [
    0.88,
    1.02,
    1.15,
    1.28,
    1.4,
    1.54,
    1.68,
    1.84,
    2.02,
    2.16,
    2.3,
    2.46,
    2.64
  ];
  var STAGE2_WAVELENGTHS = [
    2.75,
    2.92,
    3.08,
    3.22,
    3.32,
    3.48,
    3.68,
    3.9,
    4.1,
    4.3,
    4.5,
    4.72,
    4.95
  ];
  var STAGE3_WAVELENGTHS = [
    0.95,
    1.15,
    1.4,
    1.68,
    1.98,
    2.3,
    2.55,
    2.75,
    3,
    3.16,
    3.32,
    3.55,
    3.85,
    4.12,
    4.3,
    4.55,
    4.78,
    5.02
  ];
  var STAGES = [
    {
      id: 1,
      code: "OBS-01 // NIRISS SOSS",
      title: "Near-IR Methane Scan",
      subtitle: "Decoding K2-18b\u2019s Hydrogen Sky (0.8 \u2013 2.8 \xB5m)",
      instrumentLabel: "JWST NIRISS (Near-Infrared)",
      wavelengthRange: [0.8, 2.85],
      objectiveText: "Match the NIRISS Methane (CH\u2084) peaks and clear the haze deck to reach \u2265 88% fit.",
      targetModel: "hycean",
      targetParams: { ch4: 74, co2: 65, haze: 18, temp: 310 },
      enabledControls: {
        ch4: true,
        co2: false,
        haze: true,
        temp: false,
        models: ["hycean"]
      },
      driftIntervalSec: 34,
      driftMagnitudePpm: 36,
      fitThreshold: 88,
      conceptIdOnStart: "transmission_spectroscopy",
      databaseEntryId: "db_subneptunes",
      observations: generateObservations(
        STAGE1_WAVELENGTHS,
        { ch4: 74, co2: 65, haze: 18, temp: 310 },
        "hycean",
        1
      )
    },
    {
      id: 2,
      code: "OBS-02 // NIRSPEC G395H",
      title: "CO\u2082 & The Magma Ocean Test",
      subtitle: "Weighing Carbon Balance (2.6 \u2013 5.2 \xB5m)",
      instrumentLabel: "JWST NIRSpec (Mid-Infrared)",
      wavelengthRange: [2.6, 5.2],
      objectiveText: "Fit both CH\u2084 (3.3\xB5m) and CO\u2082 (4.3\xB5m), set temperate conditions, and test Hycean vs. Magma Ocean.",
      targetModel: "hycean",
      targetParams: { ch4: 76, co2: 72, haze: 16, temp: 315 },
      enabledControls: {
        ch4: true,
        co2: true,
        haze: true,
        temp: true,
        models: ["hycean", "magma"]
      },
      driftIntervalSec: 26,
      driftMagnitudePpm: 46,
      fitThreshold: 88,
      conceptIdOnStart: "co2_magma_test",
      databaseEntryId: "db_carbon_balance",
      observations: generateObservations(
        STAGE2_WAVELENGTHS,
        { ch4: 76, co2: 72, haze: 16, temp: 315 },
        "hycean",
        2
      )
    },
    {
      id: 3,
      code: "OBS-03 // FULL SPECTRUM",
      title: "Hycean Interior Verdict",
      subtitle: "Hycean Ocean vs. Magma vs. Mini-Neptune (0.8 \u2013 5.2 \xB5m)",
      instrumentLabel: "JWST NIRISS + NIRSpec Combined",
      wavelengthRange: [0.8, 5.2],
      objectiveText: "Combine all bands, check the missing NH\u2083 (3.0\xB5m) dip, manage sensor drift, and lock in the best interior model!",
      targetModel: "hycean",
      targetParams: { ch4: 78, co2: 74, haze: 15, temp: 305 },
      enabledControls: {
        ch4: true,
        co2: true,
        haze: true,
        temp: true,
        models: ["hycean", "magma", "minineptune"]
      },
      driftIntervalSec: 20,
      driftMagnitudePpm: 54,
      fitThreshold: 90,
      conceptIdOnStart: "nh3_hycean_verdict",
      databaseEntryId: "db_hycean_verdict",
      observations: generateObservations(
        STAGE3_WAVELENGTHS,
        { ch4: 78, co2: 74, haze: 15, temp: 305 },
        "hycean",
        3
      )
    }
  ];
  function computeFitPercent(stage, params, model, sensorDriftPpm) {
    let sumSq = 0;
    for (const pt of stage.observations) {
      const observed = pt.depth + sensorDriftPpm;
      const predicted = computeModelDepth(pt.wavelength, params, model);
      const diff = (observed - predicted) / pt.error;
      sumSq += diff * diff;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, stage.observations.length));
    const raw = 100 * Math.exp(-0.34 * Math.max(0, rms - 0.25) * Math.max(0, rms - 0.25));
    return Math.max(0, Math.min(100, Math.round(raw)));
  }
  var CONCEPT_CARDS = {
    transmission_spectroscopy: {
      id: "transmission_spectroscopy",
      badge: "CONCEPT // SPECTROSCOPY",
      title: "Reading Starlight Through an Alien Sky",
      summary: "When exoplanet K2-18b crosses in front of its star, starlight filters through the planet\u2019s thin outer atmosphere before reaching the James Webb Space Telescope (JWST).",
      analogy: "Think of it like shining a flashlight through colored glass: each gas (like Methane) absorbs specific colors of infrared light, creating tall peaks on our Transit Depth graph!",
      scienceNote: "Higher peaks mean the atmosphere absorbed more light at that wavelength, making the planet look slightly bigger in infrared."
    },
    sensor_drift: {
      id: "sensor_drift",
      badge: "INSTRUMENT // CALIBRATION",
      title: "Managing JWST Sensor Drift",
      summary: "Even in deep space, tiny temperature changes in telescope detectors can slowly slide the whole spectrum baseline up or down\u2014this is called Sensor Drift.",
      analogy: 'It\u2019s just like a kitchen scale that reads +2 grams before you put anything on it. You press "Tare" to zero it back out!',
      scienceNote: 'Click "Recalibrate Sensor" whenever you see an amber drift alert so your atmospheric model compares against clean, zeroed data.'
    },
    co2_magma_test: {
      id: "co2_magma_test",
      badge: "STAGE 2 // CARBON CLUE",
      title: "CO\u2082 & The Scorching Magma Ocean Test",
      summary: "JWST\u2019s NIRSpec instrument sees deeper into the infrared (up to 5.2 \xB5m), revealing a strong Carbon Dioxide (CO\u2082) peak at 4.3 \xB5m right alongside Methane (CH\u2084) at 3.3 \xB5m.",
      analogy: "Methane is fragile in extreme heat\u2014like ice cream in an oven! If K2-18b were a scorching Magma Ocean, heat would break down its Methane.",
      scienceNote: "Try switching between Hycean Ocean and Magma Ocean and adjusting Temperature to see why a cooler world fits both CH\u2084 and CO\u2082!"
    },
    nh3_hycean_verdict: {
      id: "nh3_hycean_verdict",
      badge: "STAGE 3 // INTERIOR VERDICT",
      title: "The Missing Ammonia Clue (Hycean vs. Mini-Neptune)",
      summary: "In a deep gas-only Mini-Neptune, thick hydrogen skies should carry lots of Ammonia (NH\u2083), creating a strong peak at 3.0 \xB5m. Yet JWST saw NO Ammonia!",
      analogy: "Liquid water loves to dissolve ammonia\u2014just like household window cleaner dissolves in water. A global liquid ocean underneath K2-18b\u2019s sky would soak up the ammonia!",
      scienceNote: "Compare all three interior models across the full NIRISS + NIRSpec spectrum to see which model fits K2-18b best."
    }
  };
  var DATABASE_ENTRIES = [
    {
      id: "db_subneptunes",
      stageId: 1,
      code: "ENTRY 01 // PLANET CLASS",
      title: "Sub-Neptunes & Hydrogen Skies",
      tag: "UNLOCKED IN STAGE 1",
      headline: "The galaxy\u2019s most common planet type is missing from our Solar System!",
      body: "K2-18b is 2.6 times wider than Earth and 8.6 times more massive, sitting right between rocky Earth and gassy Neptune. JWST\u2019s NIRISS observations revealed clear Methane (CH\u2084) absorption peaks beneath a thick hydrogen-rich (H\u2082) sky.",
      keyFacts: [
        "Distance: ~124 light-years away in the constellation Leo",
        "Star: K2-18, a cool red dwarf star",
        "Sky: Thick Hydrogen (H\u2082) atmosphere with clear Methane bands"
      ]
    },
    {
      id: "db_carbon_balance",
      stageId: 2,
      code: "ENTRY 02 // CARBON CHEMISTRY",
      title: "The Methane\u2013CO\u2082 Carbon Clue",
      tag: "UNLOCKED IN STAGE 2",
      headline: "Finding both CH\u2084 and CO\u2082 together rules out a super-hot lava world.",
      body: "Using JWST\u2019s NIRSpec G395H spectrograph, astronomers detected Carbon Dioxide (CO\u2082) at 4.3 \xB5m alongside abundant Methane (CH\u2084) at 3.3 \xB5m. A scorching Magma Ocean would destroy methane and boost carbon monoxide (CO), which did not match the data.",
      keyFacts: [
        "CH\u2084 (3.32 \xB5m) + CO\u2082 (4.30 \xB5m) detected at high confidence",
        "Temperate upper atmosphere (~300 K) keeps methane intact",
        "Low cloud/haze deck lets starlight probe deep carbon molecules"
      ]
    },
    {
      id: "db_hycean_verdict",
      stageId: 3,
      code: "ENTRY 03 // HYCEAN CANDIDATE",
      title: "K2-18b: Hycean Ocean Mystery",
      tag: "UNLOCKED IN STAGE 3",
      headline: "Missing Ammonia points toward a deep global ocean\u2014but science stays curious!",
      body: 'A deep gas-only Mini-Neptune would mix Ammonia (NH\u2083) into the upper sky near 3.0 \xB5m. Because JWST saw no ammonia, one leading hypothesis is a "Hycean World" (Hydrogen sky + Ocean) where liquid water dissolves ammonia. Real astronomers continue observing K2-18b to test whether alternative supercritical or hazy mini-Neptune interiors could also explain it!',
      keyFacts: [
        'Hycean = "Hydrogen" + "Ocean"',
        "No NH\u2083 at 3.0 \xB5m supports a liquid water ocean sink",
        "Active JWST research continues to refine K2-18b\u2019s true interior"
      ]
    }
  ];
  var GLOSSARY_ITEMS = [
    {
      term: "Hycean World",
      category: "Planet Type",
      definition: "A planet with a thick Hydrogen (H\u2082) atmosphere covering a deep, planet-wide liquid water ocean.",
      example: 'The word combines "Hydrogen" + "Ocean." K2-18b is one of the most famous Hycean candidates.'
    },
    {
      term: "Sub-Neptune",
      category: "Planet Type",
      definition: "A planet bigger than Earth but smaller than Neptune. They are the most common planets in our galaxy, yet our Solar System has none!",
      example: "K2-18b is about 2.6\xD7 Earth\u2019s radius, right in the Sub-Neptune range."
    },
    {
      term: "Transmission Spectroscopy",
      category: "JWST Method",
      definition: "Measuring tiny dips in starlight at different wavelengths as a planet passes in front of its star.",
      example: 'Each gas molecule blocks its own unique "barcode" of infrared wavelengths.'
    },
    {
      term: "Absorption Band",
      category: "Physics",
      definition: "A specific wavelength range where a gas molecule absorbs infrared light, creating a peak on a transit-depth graph.",
      example: "CO\u2082 creates a huge signature peak at 4.30 microns (\xB5m)."
    },
    {
      term: "JWST NIRISS & NIRSpec",
      category: "Instruments",
      definition: "Two infrared spectrographs aboard the James Webb Space Telescope that split starlight into hundreds of infrared colors.",
      example: "NIRISS covers 0.8\u20132.8 \xB5m (near-infrared) and NIRSpec G395H covers 2.8\u20135.2 \xB5m (mid-infrared)."
    },
    {
      term: "Methane (CH\u2084) & CO\u2082",
      category: "Molecules",
      definition: "Carbon-bearing gases. Finding both together in a hydrogen sky suggests temperate conditions rather than blistering heat.",
      example: "On Earth, methane and carbon dioxide are key parts of the carbon cycle."
    },
    {
      term: "Ammonia (NH\u2083) Non-Detection",
      category: "Clue",
      definition: "When a gas we expected to see is missing! Liquid water dissolves ammonia easily, removing it from the sky.",
      example: "A gas-only Mini-Neptune would show an NH\u2083 peak at 3.0 \xB5m, but K2-18b does not."
    },
    {
      term: "Magma Ocean",
      category: "Competing Model",
      definition: "A scorching surface of molten rock beneath a thick atmosphere. Extreme heat breaks down methane into CO and CO\u2082.",
      example: "Scientists test magma-ocean models against Hycean models to be scientifically rigorous."
    },
    {
      term: "Sensor Drift",
      category: "Calibration",
      definition: "A slow shift in a telescope detector\u2019s baseline reading caused by tiny thermal or electronic changes.",
      example: "Recalibrating the sensor resets the baseline to 0 ppm so measurements stay accurate."
    }
  ];
  var TUTORIAL_STEPS = [
    {
      id: "tut_scope",
      title: "1 / 4 \u2014 Read the Infrared Oscilloscope",
      body: "The glowing white dots are real-inspired JWST measurements of K2-18b. The glowing line is YOUR atmospheric model. Your goal is to line up your curve with the dots!",
      actionHint: "Look at the magenta CH\u2084 peaks on the graph, then press Next.",
      targetSelector: "#scope-canvas"
    },
    {
      id: "tut_ch4",
      title: "2 / 4 \u2014 Tune Methane (CH\u2084) & Haze",
      body: "Drag the Methane (CH\u2084) slider up until your model curve rises to match the peaks at 1.4 \xB5m and 2.3 \xB5m. Lower the Haze slider if the peaks look too flat!",
      actionHint: "Adjust the CH\u2084 slider to see the spectrum respond live.",
      targetSelector: "#ctrl-ch4"
    },
    {
      id: "tut_drift",
      title: "3 / 4 \u2014 Watch for Sensor Drift",
      body: 'Space telescope detectors occasionally drift off-zero, shifting the data dots upward! When the amber alert lights up, press "Recalibrate Sensor" to zero the baseline.',
      actionHint: 'Try pressing "Recalibrate Sensor" below to clear the demo drift.',
      targetSelector: "#btn-recalibrate"
    },
    {
      id: "tut_verify",
      title: "4 / 4 \u2014 Lock In & Unlock Database",
      body: 'Once your Fit Score reaches 88% or higher (and the sensor is calibrated), press "Verify & Lock Model" to log your discovery in the Exoplanet Database!',
      actionHint: 'Press "Start Lab" to begin Stage 1.',
      targetSelector: "#btn-verify"
    }
  ];

  // src/render/visualizer.ts
  var SpectrumVisualizer = class {
    canvas;
    ctx;
    width = 800;
    height = 500;
    dpr = 1;
    stars = [];
    constructor(canvas) {
      this.canvas = canvas;
      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = context;
      for (let i = 0; i < 64; i++) {
        const s1 = Math.sin(i * 12.9898 + 4.1414) * 43758.5453;
        const s2 = Math.sin(i * 78.233 + 1.618) * 43758.5453;
        this.stars.push({
          x: s1 - Math.floor(s1),
          y: s2 - Math.floor(s2),
          r: 0.7 + i % 3 * 0.55,
          phase: i * 1.1,
          speed: 0.6 + i % 5 * 0.25
        });
      }
      this.resize();
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(260, Math.floor(rect.width));
      this.height = Math.max(220, Math.floor(rect.height));
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    render(state) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.clearRect(0, 0, w, h);
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, "#04121b");
      bgGrad.addColorStop(0.55, "#061c29");
      bgGrad.addColorStop(1, "#04141f");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);
      this.drawStarfield(ctx, w, h, state.time);
      if (state.screen === "title") {
        this.renderTitleScene(ctx, w, h, state.time);
        return;
      }
      const compact = h < 340 || w < 480;
      const splitY = Math.floor(h * (compact ? 0.64 : 0.62));
      this.renderOscilloscope(ctx, 0, 0, w, splitY, state, compact);
      this.renderPlanetSection(ctx, 0, splitY, w, h - splitY, state, compact);
    }
    drawStarfield(ctx, w, h, time) {
      ctx.save();
      for (const s of this.stars) {
        const alpha = 0.22 + 0.35 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
        ctx.fillStyle = `rgba(170, 238, 255, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    renderTitleScene(ctx, w, h, time) {
      const cx = w * 0.5;
      const cy = h * 0.46;
      const radius = Math.min(w, h) * 0.26;
      ctx.save();
      for (let wave = 0; wave < 3; wave++) {
        ctx.beginPath();
        const baseY = h * (0.68 + wave * 0.08);
        const color = wave === 0 ? "rgba(34, 230, 255, 0.28)" : wave === 1 ? "rgba(255, 77, 158, 0.22)" : "rgba(255, 171, 46, 0.18)";
        ctx.strokeStyle = color;
        ctx.lineWidth = wave === 0 ? 2.4 : 1.6;
        for (let x = 0; x <= w; x += 6) {
          const nx = x / w;
          const y = baseY - Math.sin(nx * 10 + time * (0.8 + wave * 0.25) + wave) * 14 - Math.exp(-Math.pow((nx - 0.32) / 0.06, 2)) * (wave === 1 ? 48 : 22) - Math.exp(-Math.pow((nx - 0.72) / 0.05, 2)) * (wave === 2 ? 52 : 18);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();
      const halo = ctx.createRadialGradient(cx, cy, radius * 0.85, cx, cy, radius * 1.48);
      halo.addColorStop(0, "rgba(34, 230, 255, 0.42)");
      halo.addColorStop(0.5, "rgba(16, 152, 184, 0.16)");
      halo.addColorStop(1, "rgba(4, 18, 27, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.48, 0, Math.PI * 2);
      ctx.fill();
      const bodyGrad = ctx.createRadialGradient(cx - radius * 0.3, cy - radius * 0.3, radius * 0.1, cx, cy, radius);
      bodyGrad.addColorStop(0, "#1bd4eb");
      bodyGrad.addColorStop(0.45, "#0b5d78");
      bodyGrad.addColorStop(1, "#041f30");
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.clip();
      for (let i = -3; i <= 3; i++) {
        const yOff = cy + i * radius * 0.24;
        ctx.strokeStyle = i % 2 === 0 ? "rgba(130, 245, 255, 0.18)" : "rgba(34, 230, 255, 0.12)";
        ctx.lineWidth = radius * 0.09;
        ctx.beginPath();
        for (let x = cx - radius; x <= cx + radius; x += 8) {
          const y = yOff + Math.sin(x * 0.03 + time * 0.9 + i) * 6;
          if (x === cx - radius) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = "rgba(110, 244, 255, 0.65)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    renderOscilloscope(ctx, ox, oy, w, h, state, compact) {
      const padL = compact ? 44 : 58;
      const padR = compact ? 14 : 22;
      const padT = compact ? 30 : 38;
      const padB = compact ? 26 : 34;
      const plotX = ox + padL;
      const plotY = oy + padT;
      const plotW = Math.max(120, w - padL - padR);
      const plotH = Math.max(80, h - padT - padB);
      const [minWl, maxWl] = state.stage.wavelengthRange;
      const minDepth = 2880;
      const maxDepth = 3180;
      const mapX = (wl) => plotX + (wl - minWl) / (maxWl - minWl) * plotW;
      const mapY = (depth) => plotY + plotH - (depth - minDepth) / (maxDepth - minDepth) * plotH;
      ctx.fillStyle = "rgba(6, 28, 42, 0.82)";
      ctx.fillRect(plotX, plotY, plotW, plotH);
      if (minWl < 2.8 && maxWl > 2.8) {
        const splitX = mapX(2.8);
        ctx.fillStyle = "rgba(34, 230, 255, 0.04)";
        ctx.fillRect(plotX, plotY, splitX - plotX, plotH);
        ctx.fillStyle = "rgba(255, 171, 46, 0.04)";
        ctx.fillRect(splitX, plotY, plotX + plotW - splitX, plotH);
        ctx.strokeStyle = "rgba(130, 220, 240, 0.35)";
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(splitX, plotY);
        ctx.lineTo(splitX, plotY + plotH);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.save();
      ctx.font = `600 ${compact ? 9 : 10}px "SpaceMono", monospace`;
      ctx.textAlign = "center";
      for (const band of ABSORPTION_BANDS) {
        if (band.center < minWl + 0.05 || band.center > maxWl - 0.05) continue;
        if (band.minStage > state.stage.id && band.molecule !== "CH4") continue;
        const bx1 = mapX(band.center - band.width * 0.5);
        const bx2 = mapX(band.center + band.width * 0.5);
        const bx = mapX(band.center);
        ctx.fillStyle = `${band.color}18`;
        ctx.fillRect(bx1, plotY, Math.max(4, bx2 - bx1), plotH);
        ctx.strokeStyle = `${band.color}44`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(bx, plotY);
        ctx.lineTo(bx, plotY + plotH);
        ctx.stroke();
        const shortLabel = compact ? band.molecule : band.label;
        ctx.fillStyle = band.color;
        ctx.fillText(shortLabel, bx, plotY + (compact ? 11 : 13));
      }
      ctx.restore();
      ctx.strokeStyle = "rgba(72, 170, 200, 0.14)";
      ctx.lineWidth = 1;
      const yTicks = [2900, 2950, 3e3, 3050, 3100];
      ctx.font = `${compact ? 9 : 10}px "SpaceMono", monospace`;
      ctx.fillStyle = "#7bb4c7";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (const yt of yTicks) {
        const py = mapY(yt);
        ctx.beginPath();
        ctx.moveTo(plotX, py);
        ctx.lineTo(plotX + plotW, py);
        ctx.stroke();
        ctx.fillText(`${yt}`, plotX - 6, py);
      }
      const stepWl = maxWl - minWl > 3 ? 0.5 : 0.4;
      const firstTick = Math.ceil(minWl / stepWl) * stepWl;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      for (let wl = firstTick; wl <= maxWl + 1e-3; wl += stepWl) {
        const px = mapX(wl);
        ctx.beginPath();
        ctx.moveTo(px, plotY);
        ctx.lineTo(px, plotY + plotH);
        ctx.stroke();
        ctx.fillText(`${wl.toFixed(1)}\xB5m`, px, plotY + plotH + 5);
      }
      ctx.save();
      ctx.font = `700 ${compact ? 10 : 12}px "ChakraPetch", sans-serif`;
      ctx.fillStyle = "#c8f5ff";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      const headerTitle = compact ? `JWST SPECTRUM (ppm)` : `JWST TRANSMISSION SPECTRUM // ${state.stage.instrumentLabel.toUpperCase()}`;
      ctx.fillText(headerTitle, plotX, oy + 9);
      const hasDrift = Math.abs(state.sensorDriftPpm) > 4;
      ctx.textAlign = "right";
      ctx.fillStyle = hasDrift ? "#ffab2e" : "#4ef2a8";
      const statusLabel = hasDrift ? `\u26A0 DRIFT ${state.sensorDriftPpm > 0 ? "+" : ""}${Math.round(state.sensorDriftPpm)}` : compact ? "\u25CF CALIBRATED" : "\u25CF BASELINE CALIBRATED";
      ctx.fillText(statusLabel, plotX + plotW, oy + 9);
      if (!compact) {
        ctx.translate(ox + 12, plotY + plotH * 0.5);
        ctx.rotate(-Math.PI / 2);
        ctx.textAlign = "center";
        ctx.fillStyle = "#7bb4c7";
        ctx.font = `600 10px "SpaceMono", monospace`;
        ctx.fillText("TRANSIT DEPTH (ppm)", 0, 0);
      }
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.rect(plotX, plotY, plotW, plotH);
      ctx.clip();
      const modelColor = state.selectedModel === "hycean" ? "#22e6ff" : state.selectedModel === "magma" ? "#ff7d3b" : "#b48bff";
      const samples = 140;
      const pts = [];
      for (let i = 0; i <= samples; i++) {
        const wl = minWl + i / samples * (maxWl - minWl);
        const d = computeModelDepth(wl, state.params, state.selectedModel);
        pts.push({ x: mapX(wl), y: mapY(d) });
      }
      const areaGrad = ctx.createLinearGradient(0, plotY, 0, plotY + plotH);
      areaGrad.addColorStop(0, `${modelColor}33`);
      areaGrad.addColorStop(1, `${modelColor}02`);
      ctx.fillStyle = areaGrad;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, plotY + plotH);
      for (const p of pts) ctx.lineTo(p.x, p.y);
      ctx.lineTo(pts[pts.length - 1].x, plotY + plotH);
      ctx.closePath();
      ctx.fill();
      for (const obs of state.stage.observations) {
        const px = mapX(obs.wavelength);
        const obsY = mapY(obs.depth + state.sensorDriftPpm);
        const modY = mapY(computeModelDepth(obs.wavelength, state.params, state.selectedModel));
        const errPx = Math.abs(obsY - modY);
        const good = errPx < 14;
        ctx.strokeStyle = good ? "rgba(78, 242, 168, 0.45)" : "rgba(255, 110, 140, 0.45)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px, obsY);
        ctx.lineTo(px, modY);
        ctx.stroke();
      }
      ctx.strokeStyle = modelColor;
      ctx.lineWidth = 2.6;
      ctx.shadowColor = modelColor;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
        else ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
      const scanX = plotX + state.time * 0.16 % 1 * plotW;
      const scanGrad = ctx.createLinearGradient(scanX - 28, 0, scanX + 4, 0);
      scanGrad.addColorStop(0, "rgba(34, 230, 255, 0)");
      scanGrad.addColorStop(1, "rgba(34, 230, 255, 0.16)");
      ctx.fillStyle = scanGrad;
      ctx.fillRect(scanX - 28, plotY, 32, plotH);
      if (state.calibrationFlash > 0.01) {
        ctx.fillStyle = `rgba(78, 242, 168, ${(state.calibrationFlash * 0.25).toFixed(3)})`;
        ctx.fillRect(plotX, plotY, plotW, plotH);
      }
      for (const obs of state.stage.observations) {
        const px = mapX(obs.wavelength);
        const py = mapY(obs.depth + state.sensorDriftPpm);
        const pyTop = mapY(obs.depth + state.sensorDriftPpm + obs.error);
        const pyBot = mapY(obs.depth + state.sensorDriftPpm - obs.error);
        ctx.strokeStyle = hasDrift ? "rgba(255, 185, 76, 0.78)" : "rgba(218, 248, 255, 0.72)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(px, pyTop);
        ctx.lineTo(px, pyBot);
        ctx.moveTo(px - 3, pyTop);
        ctx.lineTo(px + 3, pyTop);
        ctx.moveTo(px - 3, pyBot);
        ctx.lineTo(px + 3, pyBot);
        ctx.stroke();
        ctx.fillStyle = hasDrift ? "#ffbe4f" : "#ffffff";
        ctx.beginPath();
        ctx.arc(px, py, compact ? 3.2 : 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#04141f";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = hasDrift ? "rgba(255, 171, 46, 0.75)" : "rgba(56, 198, 224, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(plotX, plotY, plotW, plotH);
    }
    renderPlanetSection(ctx, ox, oy, w, h, state, compact) {
      ctx.strokeStyle = "rgba(56, 198, 224, 0.28)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ox + 14, oy + 2);
      ctx.lineTo(ox + w - 14, oy + 2);
      ctx.stroke();
      const cy = oy + h * 0.54;
      const planetX = ox + w * (compact ? 0.39 : 0.48);
      const radius = Math.max(28, Math.min(h * 0.34, w * 0.135));
      const starX = ox + Math.max(20, w * 0.08);
      const starR = radius * 0.62;
      const starGlow = ctx.createRadialGradient(starX, cy, starR * 0.2, starX, cy, starR * 2.1);
      starGlow.addColorStop(0, "#ffd4a3");
      starGlow.addColorStop(0.35, "#ff6d3b");
      starGlow.addColorStop(1, "rgba(255, 70, 30, 0)");
      ctx.fillStyle = starGlow;
      ctx.beginPath();
      ctx.arc(starX, cy, starR * 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      for (let i = -2; i <= 2; i++) {
        const rayY = cy + i * radius * 0.44;
        const isLimb = Math.abs(i) === 2;
        const rayGrad = ctx.createLinearGradient(starX + starR * 0.6, rayY, planetX + radius * 1.65, rayY);
        rayGrad.addColorStop(0, "rgba(255, 178, 110, 0.55)");
        rayGrad.addColorStop(0.55, isLimb ? "rgba(34, 230, 255, 0.5)" : "rgba(255, 140, 80, 0.18)");
        rayGrad.addColorStop(1, isLimb ? "rgba(255, 77, 158, 0.08)" : "rgba(4, 20, 31, 0)");
        ctx.strokeStyle = rayGrad;
        ctx.lineWidth = isLimb ? 2 : 1.2;
        ctx.beginPath();
        ctx.moveTo(starX + starR * 0.5, rayY);
        ctx.lineTo(isLimb ? planetX + radius * 1.65 : planetX - radius * 0.8, rayY);
        ctx.stroke();
        if (isLimb) {
          const t = (state.time * 0.55 + (i > 0 ? 0.5 : 0)) % 1;
          const px = starX + starR * 0.6 + t * (planetX + radius * 1.5 - (starX + starR * 0.6));
          ctx.fillStyle = t > 0.55 ? "#ff4d9e" : "#ffcf87";
          ctx.beginPath();
          ctx.arc(px, rayY, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      const tempScale = 1 + (state.params.temp - 250) / 950 * 0.16;
      const atmoR = radius * 1.28 * tempScale;
      const atmoGrad = ctx.createRadialGradient(planetX, cy, radius * 0.9, planetX, cy, atmoR);
      if (state.selectedModel === "hycean") {
        atmoGrad.addColorStop(0, "rgba(34, 230, 255, 0.52)");
        atmoGrad.addColorStop(1, "rgba(34, 230, 255, 0)");
      } else if (state.selectedModel === "magma") {
        atmoGrad.addColorStop(0, "rgba(255, 130, 60, 0.54)");
        atmoGrad.addColorStop(1, "rgba(255, 90, 40, 0)");
      } else {
        atmoGrad.addColorStop(0, "rgba(168, 125, 255, 0.55)");
        atmoGrad.addColorStop(1, "rgba(130, 90, 235, 0)");
      }
      ctx.fillStyle = atmoGrad;
      ctx.beginPath();
      ctx.arc(planetX, cy, atmoR, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.arc(planetX, cy, radius, 0, Math.PI * 2);
      ctx.clip();
      if (state.selectedModel === "hycean") {
        const oceanGrad = ctx.createRadialGradient(planetX, cy, radius * 0.45, planetX, cy, radius);
        oceanGrad.addColorStop(0, "#0a7d9e");
        oceanGrad.addColorStop(0.7, "#0d9ec2");
        oceanGrad.addColorStop(1, "#22e6ff");
        ctx.fillStyle = oceanGrad;
        ctx.fillRect(planetX - radius, cy - radius, radius * 2, radius * 2);
        ctx.strokeStyle = "rgba(180, 250, 255, 0.35)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let a = 0; a <= Math.PI * 2; a += 0.12) {
          const rr = radius * 0.88 + Math.sin(a * 8 + state.time * 2.5) * 1.8;
          const wx = planetX + Math.cos(a) * rr;
          const wy = cy + Math.sin(a) * rr;
          if (a === 0) ctx.moveTo(wx, wy);
          else ctx.lineTo(wx, wy);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.fillStyle = "#1b496b";
        ctx.beginPath();
        ctx.arc(planetX, cy, radius * 0.62, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#5c4b43";
        ctx.beginPath();
        ctx.arc(planetX, cy, radius * 0.34, 0, Math.PI * 2);
        ctx.fill();
      } else if (state.selectedModel === "magma") {
        const magmaGrad = ctx.createRadialGradient(planetX, cy, radius * 0.3, planetX, cy, radius);
        magmaGrad.addColorStop(0, "#ffe07d");
        magmaGrad.addColorStop(0.55, "#ff5d2e");
        magmaGrad.addColorStop(1, "#991b1b");
        ctx.fillStyle = magmaGrad;
        ctx.fillRect(planetX - radius, cy - radius, radius * 2, radius * 2);
        ctx.strokeStyle = "rgba(255, 226, 130, 0.45)";
        ctx.lineWidth = 2;
        for (let k = 0; k < 4; k++) {
          const ang = state.time * 0.5 + k * Math.PI / 2;
          ctx.beginPath();
          ctx.arc(planetX, cy, radius * 0.78, ang, ang + 0.9);
          ctx.stroke();
        }
        ctx.fillStyle = "#4a1d19";
        ctx.beginPath();
        ctx.arc(planetX, cy, radius * 0.44, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const gasGrad = ctx.createRadialGradient(planetX, cy, radius * 0.25, planetX, cy, radius);
        gasGrad.addColorStop(0, "#2a2259");
        gasGrad.addColorStop(0.55, "#4c3a94");
        gasGrad.addColorStop(1, "#8c6eff");
        ctx.fillStyle = gasGrad;
        ctx.fillRect(planetX - radius, cy - radius, radius * 2, radius * 2);
        ctx.strokeStyle = "rgba(216, 198, 255, 0.26)";
        ctx.lineWidth = 3;
        for (let b = -2; b <= 2; b++) {
          const yOff = cy + b * radius * 0.28;
          ctx.beginPath();
          for (let x = planetX - radius; x <= planetX + radius; x += 6) {
            const y = yOff + Math.sin(x * 0.08 + state.time * 1.8 + b) * 3;
            if (x === planetX - radius) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.fillStyle = "#1b1a33";
        ctx.beginPath();
        ctx.arc(planetX, cy, radius * 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
      const hazeAlpha = state.params.haze / 100 * 0.65;
      if (hazeAlpha > 0.03) {
        ctx.strokeStyle = `rgba(215, 245, 255, ${hazeAlpha.toFixed(2)})`;
        ctx.lineWidth = Math.max(2, radius * 0.14);
        ctx.beginPath();
        ctx.arc(planetX, cy, radius * 0.96, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = state.selectedModel === "hycean" ? "#58f2ff" : state.selectedModel === "magma" ? "#ff9852" : "#c2a6ff";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(planetX, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
      const infoX = planetX + radius + (compact ? 14 : 26);
      const maxInfoW = w - infoX - 10;
      if (maxInfoW > 95) {
        ctx.save();
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        const titleY = oy + (compact ? 12 : 16);
        const modelTitle = state.selectedModel === "hycean" ? compact ? "HYCEAN OCEAN" : "HYCEAN OCEAN MODEL" : state.selectedModel === "magma" ? compact ? "MAGMA OCEAN" : "MAGMA OCEAN MODEL" : compact ? "MINI-NEPTUNE" : "MINI-NEPTUNE MODEL";
        const accent = state.selectedModel === "hycean" ? "#22e6ff" : state.selectedModel === "magma" ? "#ff8547" : "#b48bff";
        ctx.font = `700 ${compact ? 11 : 13}px "ChakraPetch", sans-serif`;
        ctx.fillStyle = accent;
        ctx.fillText(modelTitle, infoX, titleY);
        ctx.font = `${compact ? 9.5 : 11}px "SpaceMono", monospace`;
        ctx.fillStyle = "#c2e8f5";
        const lineGap = compact ? 14 : 18;
        const layer1 = `SKY: H\u2082 + ${state.params.ch4}% CH\u2084`;
        const layer2 = state.selectedModel === "hycean" ? compact ? "LAYER: Liquid H\u2082O" : "INTERIOR: Liquid H\u2082O Ocean" : state.selectedModel === "magma" ? compact ? "LAYER: Molten Rock" : "INTERIOR: Molten Silicate" : compact ? "LAYER: Gas + NH\u2083" : "INTERIOR: Deep Gas + NH\u2083";
        const layer3 = `TEMP: ${Math.round(state.params.temp)}K  HZ:${Math.round(state.params.haze)}%`;
        ctx.fillText(layer1, infoX, titleY + lineGap);
        ctx.fillText(layer2, infoX, titleY + lineGap * 2);
        ctx.fillText(layer3, infoX, titleY + lineGap * 3);
        ctx.restore();
      }
      ctx.save();
      ctx.font = `600 ${compact ? 9 : 10}px "SpaceMono", monospace`;
      ctx.fillStyle = "#ffb88c";
      ctx.textAlign = "center";
      ctx.fillText("K2-18 STAR", starX, Math.min(oy + h - 10, cy + starR + 14));
      ctx.restore();
    }
  };

  // src/main.ts
  var SAVE_KEY = "hycean_k218b_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highestStage: 0,
    unlockedDbIds: [],
    seenConceptIds: [],
    tutorialCompleted: false,
    bestScore: 0
  };
  var INITIAL_PARAMS_BY_STAGE = [
    { ch4: 22, co2: 65, haze: 54, temp: 310 },
    { ch4: 30, co2: 24, haze: 45, temp: 760 },
    { ch4: 34, co2: 28, haze: 42, temp: 580 }
  ];
  var HyceanGameApp = class {
    visualizer;
    screen = "title";
    paused = false;
    time = 0;
    lastFrameMs = 0;
    rafId = 0;
    stageIndex = 0;
    selectedModel = "hycean";
    params = { ...INITIAL_PARAMS_BY_STAGE[0] };
    sensorDriftPpm = 0;
    driftTimerSec = 18;
    calibrationFlash = 0;
    lockFlash = 0;
    fitPercent = 0;
    score = 0;
    recalibrationsCount = 0;
    tutorialActive = false;
    tutorialStep = 0;
    saveData = structuredClone(DEFAULT_SAVE);
    unsubscribeAutoSave = null;
    activeModal = "none";
    hasTriggeredDriftConcept = false;
    // Cached DOM references
    titleOverlay = document.getElementById("title-overlay");
    hudRoot = document.getElementById("game-shell");
    stageBadge = document.getElementById("hud-stage-badge");
    stageTitleEl = document.getElementById("hud-stage-title");
    fitValueEl = document.getElementById("hud-fit-value");
    fitBarFill = document.getElementById("hud-fit-fill");
    dbCountEl = document.getElementById("hud-db-count");
    objectiveEl = document.getElementById("objective-text");
    feedbackEl = document.getElementById("verify-feedback");
    // Sliders & readouts
    sliderCh4 = document.getElementById("slider-ch4");
    sliderCo2 = document.getElementById("slider-co2");
    sliderHaze = document.getElementById("slider-haze");
    sliderTemp = document.getElementById("slider-temp");
    valCh4 = document.getElementById("val-ch4");
    valCo2 = document.getElementById("val-co2");
    valHaze = document.getElementById("val-haze");
    valTemp = document.getElementById("val-temp");
    rowCh4 = document.getElementById("ctrl-ch4");
    rowCo2 = document.getElementById("ctrl-co2");
    rowHaze = document.getElementById("ctrl-haze");
    rowTemp = document.getElementById("ctrl-temp");
    // Model buttons
    modelButtons = {
      hycean: document.getElementById("model-hycean"),
      magma: document.getElementById("model-magma"),
      minineptune: document.getElementById("model-minineptune")
    };
    // Drift & verify controls
    driftStatusEl = document.getElementById("drift-status-text");
    btnRecalibrate = document.getElementById("btn-recalibrate");
    btnVerify = document.getElementById("btn-verify");
    btnMute = document.getElementById("btn-mute");
    // Tutorial banner
    tutorialCard = document.getElementById("tutorial-card");
    tutorialTitle = document.getElementById("tut-title");
    tutorialBody = document.getElementById("tut-body");
    tutorialHint = document.getElementById("tut-hint");
    btnTutNext = document.getElementById("btn-tut-next");
    // Modal dialog
    modalBackdrop = document.getElementById("modal-backdrop");
    modalContent = document.getElementById("modal-content");
    constructor() {
      const canvas = document.getElementById("scope-canvas");
      this.visualizer = new SpectrumVisualizer(canvas);
      this.bindEvents();
      this.registerWindowHandle();
      this.hydrateSave();
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          this.visualizer.resize();
        });
      }
      this.recomputeFit();
      this.syncUI();
      this.startLoop();
    }
    async hydrateSave() {
      try {
        const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
        if (raw && typeof raw === "object") {
          this.saveData = {
            ...structuredClone(DEFAULT_SAVE),
            ...raw,
            highestStage: Number.isFinite(raw.highestStage) ? Math.max(0, Math.min(STAGES.length - 1, Number(raw.highestStage))) : 0,
            bestScore: Number.isFinite(raw.bestScore) ? Number(raw.bestScore) : 0,
            unlockedDbIds: Array.isArray(raw.unlockedDbIds) ? raw.unlockedDbIds : [],
            seenConceptIds: Array.isArray(raw.seenConceptIds) ? raw.seenConceptIds : [],
            tutorialCompleted: Boolean(raw.tutorialCompleted)
          };
        }
      } catch {
        this.saveData = structuredClone(DEFAULT_SAVE);
      }
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({
          [SAVE_KEY]: {
            ...this.saveData,
            bestScore: Math.max(this.saveData.bestScore, this.score)
          }
        }),
        { intervalMs: 12e3 }
      );
      this.syncUI();
    }
    persistSave() {
      this.saveData.bestScore = Math.max(this.saveData.bestScore, this.score);
      void saveState(SAVE_KEY, this.saveData);
    }
    bindEvents() {
      const onResize = () => this.visualizer.resize();
      window.addEventListener("resize", onResize);
      window.addEventListener("orientationchange", onResize);
      const btnStart = document.getElementById("btn-start");
      btnStart.addEventListener("click", () => {
        void labAudio.unlockAndStart();
        labAudio.playClick();
        this.startGameplay(0, !this.saveData.tutorialCompleted);
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          void labAudio.unlockAndStart();
          labAudio.playClick();
          this.startGameplay(0, !this.saveData.tutorialCompleted);
        } else if (this.screen === "playing") {
          if (e.key === "r" || e.key === "R") {
            this.recalibrateSensor();
          } else if (e.key === "Escape" && this.activeModal !== "none") {
            this.closeModal();
          }
        }
      });
      const bindSlider = (el, key, min, max) => {
        el.addEventListener("input", () => {
          void labAudio.unlockAndStart();
          const val = Math.max(min, Math.min(max, Number(el.value)));
          this.params[key] = val;
          const rate = 0.85 + (val - min) / (max - min) * 0.45;
          labAudio.playTick(rate);
          this.recomputeFit();
          this.syncUI();
          if (this.tutorialActive && this.tutorialStep === 1 && key === "ch4" && val >= 55) {
            this.tutorialHint.textContent = "Nice! Look how the magenta peaks rose. Press Next to continue!";
          }
        });
      };
      bindSlider(this.sliderCh4, "ch4", 0, 100);
      bindSlider(this.sliderCo2, "co2", 0, 100);
      bindSlider(this.sliderHaze, "haze", 0, 100);
      bindSlider(this.sliderTemp, "temp", 250, 1200);
      ["hycean", "magma", "minineptune"].forEach((m) => {
        this.modelButtons[m].addEventListener("click", () => {
          void labAudio.unlockAndStart();
          const stage = STAGES[this.stageIndex];
          if (!stage.enabledControls.models.includes(m)) {
            labAudio.playError();
            this.showFeedback(`Unlocked in Stage ${m === "magma" ? 2 : 3}!`, "warn");
            return;
          }
          labAudio.playClick();
          this.selectedModel = m;
          this.recomputeFit();
          this.syncUI();
        });
      });
      this.btnRecalibrate.addEventListener("click", () => {
        void labAudio.unlockAndStart();
        this.recalibrateSensor();
      });
      this.btnVerify.addEventListener("click", () => {
        void labAudio.unlockAndStart();
        this.submitVerification();
      });
      document.getElementById("btn-database")?.addEventListener("click", () => {
        void labAudio.unlockAndStart();
        labAudio.playClick();
        this.openDatabaseModal();
      });
      document.getElementById("btn-glossary")?.addEventListener("click", () => {
        void labAudio.unlockAndStart();
        labAudio.playClick();
        this.openGlossaryModal();
      });
      this.btnMute.addEventListener("click", () => {
        void labAudio.unlockAndStart();
        const muted = labAudio.toggleMute();
        this.btnMute.textContent = muted ? "\u{1F507} Muted" : "\u{1F50A} Audio";
        this.btnMute.setAttribute("aria-pressed", String(muted));
      });
      document.getElementById("btn-stage-cycle")?.addEventListener("click", () => {
        void labAudio.unlockAndStart();
        labAudio.playClick();
        const next = (this.stageIndex + 1) % STAGES.length;
        this.loadStage(next, false);
      });
      this.btnTutNext.addEventListener("click", () => {
        void labAudio.unlockAndStart();
        labAudio.playClick();
        this.advanceTutorial();
      });
      document.getElementById("btn-tut-skip")?.addEventListener("click", () => {
        void labAudio.unlockAndStart();
        labAudio.playClick();
        this.finishTutorial();
      });
      this.modalBackdrop.addEventListener("click", (e) => {
        if (e.target === this.modalBackdrop) {
          this.closeModal();
        }
      });
    }
    startGameplay(stageIdx = 0, runTutorial = true) {
      this.screen = "playing";
      this.titleOverlay.classList.add("hidden");
      this.hudRoot.classList.remove("title-mode");
      this.loadStage(stageIdx, !runTutorial);
      if (runTutorial) {
        this.tutorialActive = true;
        this.tutorialStep = 0;
        this.syncTutorialUI();
      } else {
        this.tutorialActive = false;
        this.tutorialCard.classList.add("hidden");
      }
      requestAnimationFrame(() => this.visualizer.resize());
      this.syncUI();
    }
    loadStage(idx, showConceptIfNew = true) {
      this.stageIndex = Math.max(0, Math.min(STAGES.length - 1, idx));
      const stage = STAGES[this.stageIndex];
      this.params = { ...INITIAL_PARAMS_BY_STAGE[this.stageIndex] };
      this.selectedModel = stage.enabledControls.models.includes("magma") && this.stageIndex === 1 ? "magma" : stage.enabledControls.models.includes("minineptune") && this.stageIndex === 2 ? "minineptune" : "hycean";
      this.sensorDriftPpm = 0;
      this.driftTimerSec = stage.driftIntervalSec;
      this.showFeedback("", "neutral");
      this.recomputeFit();
      this.syncUI();
      if (showConceptIfNew && !this.saveData.seenConceptIds.includes(stage.conceptIdOnStart)) {
        this.saveData.seenConceptIds.push(stage.conceptIdOnStart);
        this.persistSave();
        this.openConceptModal(stage.conceptIdOnStart);
      }
    }
    syncTutorialUI() {
      document.querySelectorAll(".tut-highlight").forEach((el) => el.classList.remove("tut-highlight"));
      if (!this.tutorialActive) {
        this.tutorialCard.classList.add("hidden");
        return;
      }
      const step = TUTORIAL_STEPS[this.tutorialStep];
      this.tutorialCard.classList.remove("hidden");
      this.tutorialTitle.textContent = step.title;
      this.tutorialBody.textContent = step.body;
      this.tutorialHint.textContent = step.actionHint;
      this.btnTutNext.textContent = this.tutorialStep === TUTORIAL_STEPS.length - 1 ? "Start Lab" : "Next Step \u2192";
      const target = document.querySelector(step.targetSelector);
      if (target) target.classList.add("tut-highlight");
      if (this.tutorialStep === 2 && Math.abs(this.sensorDriftPpm) < 5) {
        this.triggerDrift(34, false);
      }
    }
    advanceTutorial() {
      if (!this.tutorialActive) return;
      if (this.tutorialStep < TUTORIAL_STEPS.length - 1) {
        this.tutorialStep += 1;
        this.syncTutorialUI();
      } else {
        this.finishTutorial();
      }
    }
    finishTutorial() {
      this.tutorialActive = false;
      this.saveData.tutorialCompleted = true;
      this.persistSave();
      document.querySelectorAll(".tut-highlight").forEach((el) => el.classList.remove("tut-highlight"));
      this.tutorialCard.classList.add("hidden");
      const stage = STAGES[this.stageIndex];
      if (!this.saveData.seenConceptIds.includes(stage.conceptIdOnStart)) {
        this.saveData.seenConceptIds.push(stage.conceptIdOnStart);
        this.persistSave();
        this.openConceptModal(stage.conceptIdOnStart);
      }
    }
    triggerDrift(customPpm, allowPopup = true) {
      const stage = STAGES[this.stageIndex];
      const dir = Math.sin(this.time * 3.7 + this.stageIndex) >= 0 ? 1 : -1;
      this.sensorDriftPpm = customPpm !== void 0 ? customPpm : dir * stage.driftMagnitudePpm;
      labAudio.playDrift();
      this.recomputeFit();
      this.syncUI();
      if (allowPopup && !this.tutorialActive && !this.hasTriggeredDriftConcept && !this.saveData.seenConceptIds.includes("sensor_drift") && this.activeModal === "none") {
        this.hasTriggeredDriftConcept = true;
        this.saveData.seenConceptIds.push("sensor_drift");
        this.persistSave();
        this.openConceptModal("sensor_drift");
      }
    }
    recalibrateSensor() {
      const hadDrift = Math.abs(this.sensorDriftPpm) > 4;
      this.sensorDriftPpm = 0;
      this.calibrationFlash = 1;
      const stage = STAGES[this.stageIndex];
      this.driftTimerSec = stage.driftIntervalSec;
      if (hadDrift) {
        this.recalibrationsCount += 1;
        this.score += 50;
        labAudio.playCalibrate();
        this.showFeedback("Sensor baseline zeroed (+50 pts)!", "good");
        if (this.tutorialActive && this.tutorialStep === 2) {
          this.tutorialHint.textContent = "Baseline calibrated! Press Next Step to continue.";
        }
      } else {
        labAudio.playClick();
        this.showFeedback("Sensor baseline already nominal (0 ppm).", "neutral");
      }
      this.recomputeFit();
      this.syncUI();
    }
    submitVerification() {
      const stage = STAGES[this.stageIndex];
      if (Math.abs(this.sensorDriftPpm) > 5) {
        labAudio.playError();
        this.showFeedback('Sensor drift detected! Press "Recalibrate Sensor" before locking in.', "warn");
        return false;
      }
      if (this.selectedModel !== stage.targetModel) {
        labAudio.playError();
        if (this.selectedModel === "magma") {
          this.showFeedback(
            "Magma Ocean destroys CH\u2084! Compare how Hycean Ocean fits both 3.3\xB5m CH\u2084 and 4.3\xB5m CO\u2082.",
            "warn"
          );
        } else if (this.selectedModel === "minineptune") {
          this.showFeedback(
            "Mini-Neptune predicts an NH\u2083 peak at 3.0\xB5m that JWST did NOT see! Try Hycean Ocean.",
            "warn"
          );
        } else {
          this.showFeedback("Check which interior model best matches the absorption peaks.", "warn");
        }
        return false;
      }
      if (this.fitPercent < stage.fitThreshold) {
        labAudio.playError();
        this.showFeedback(
          `Current spectral fit is ${this.fitPercent}% \u2014 reach at least ${stage.fitThreshold}% to verify!`,
          "warn"
        );
        return false;
      }
      this.lockFlash = 1;
      const stageBonus = 250 + this.fitPercent * 3;
      this.score += stageBonus;
      if (!this.saveData.unlockedDbIds.includes(stage.databaseEntryId)) {
        this.saveData.unlockedDbIds.push(stage.databaseEntryId);
      }
      if (this.stageIndex + 1 > this.saveData.highestStage) {
        this.saveData.highestStage = Math.min(STAGES.length - 1, this.stageIndex + 1);
      }
      this.persistSave();
      labAudio.playUnlock();
      this.showFeedback(`Verified! ${this.fitPercent}% match (+${stageBonus} pts).`, "good");
      this.syncUI();
      if (this.stageIndex < STAGES.length - 1) {
        this.openStageClearModal(stage.databaseEntryId, stageBonus);
      } else {
        this.screen = "gameover";
        this.openVictoryModal(stage.databaseEntryId, stageBonus);
      }
      return true;
    }
    showFeedback(msg, tone) {
      this.feedbackEl.textContent = msg;
      this.feedbackEl.className = `feedback-line ${tone}`;
    }
    recomputeFit() {
      const stage = STAGES[this.stageIndex];
      this.fitPercent = computeFitPercent(stage, this.params, this.selectedModel, this.sensorDriftPpm);
    }
    syncUI() {
      const stage = STAGES[this.stageIndex];
      this.stageBadge.textContent = `STAGE ${stage.id}/${STAGES.length}`;
      this.stageTitleEl.textContent = stage.title;
      this.fitValueEl.textContent = `${this.fitPercent}%`;
      this.fitBarFill.style.width = `${this.fitPercent}%`;
      this.fitBarFill.className = this.fitPercent >= stage.fitThreshold ? "fit-fill ready" : this.fitPercent >= 65 ? "fit-fill close" : "fit-fill low";
      this.dbCountEl.textContent = `${this.saveData.unlockedDbIds.length}/${DATABASE_ENTRIES.length}`;
      this.objectiveEl.textContent = stage.objectiveText;
      this.sliderCh4.value = String(this.params.ch4);
      this.sliderCo2.value = String(this.params.co2);
      this.sliderHaze.value = String(this.params.haze);
      this.sliderTemp.value = String(this.params.temp);
      this.valCh4.textContent = `${Math.round(this.params.ch4)}%`;
      this.valCo2.textContent = `${Math.round(this.params.co2)}%`;
      this.valHaze.textContent = `${Math.round(this.params.haze)}%`;
      this.valTemp.textContent = `${Math.round(this.params.temp)} K`;
      this.rowCh4.classList.toggle("locked", !stage.enabledControls.ch4);
      this.rowCo2.classList.toggle("locked", !stage.enabledControls.co2);
      this.rowHaze.classList.toggle("locked", !stage.enabledControls.haze);
      this.rowTemp.classList.toggle("locked", !stage.enabledControls.temp);
      this.sliderCh4.disabled = !stage.enabledControls.ch4;
      this.sliderCo2.disabled = !stage.enabledControls.co2;
      this.sliderHaze.disabled = !stage.enabledControls.haze;
      this.sliderTemp.disabled = !stage.enabledControls.temp;
      ["hycean", "magma", "minineptune"].forEach((m) => {
        const btn = this.modelButtons[m];
        const unlocked = stage.enabledControls.models.includes(m);
        btn.classList.toggle("active", this.selectedModel === m);
        btn.classList.toggle("locked", !unlocked);
      });
      const hasDrift = Math.abs(this.sensorDriftPpm) > 4;
      this.driftStatusEl.textContent = hasDrift ? `DRIFT: ${this.sensorDriftPpm > 0 ? "+" : ""}${Math.round(this.sensorDriftPpm)} ppm` : "NOMINAL (\xB10 ppm)";
      this.driftStatusEl.className = hasDrift ? "drift-status alert" : "drift-status nominal";
      this.btnRecalibrate.classList.toggle("pulse-alert", hasDrift);
      const canVerify = !hasDrift && this.selectedModel === stage.targetModel && this.fitPercent >= stage.fitThreshold;
      this.btnVerify.classList.toggle("ready", canVerify);
    }
    openConceptModal(conceptId) {
      const card = CONCEPT_CARDS[conceptId];
      if (!card) return;
      this.activeModal = "concept";
      this.modalContent.innerHTML = `
      <div class="modal-badge">${card.badge}</div>
      <h2 class="modal-title">${card.title}</h2>
      <p class="modal-body">${card.summary}</p>
      <div class="modal-callout analogy">
        <strong>Everyday Analogy:</strong> ${card.analogy}
      </div>
      <div class="modal-callout science">
        <strong>Lab Tip:</strong> ${card.scienceNote}
      </div>
      <div class="modal-actions">
        <button id="modal-close-btn" class="btn-primary">Got It \u2014 Back to Scope</button>
      </div>
    `;
      this.modalBackdrop.classList.remove("hidden");
      document.getElementById("modal-close-btn")?.addEventListener("click", () => {
        labAudio.playClick();
        this.closeModal();
      });
    }
    openStageClearModal(dbId, bonus) {
      const entry = DATABASE_ENTRIES.find((d) => d.id === dbId);
      this.activeModal = "stage_clear";
      this.modalContent.innerHTML = `
      <div class="modal-badge emerald">STAGE ${this.stageIndex + 1} VERIFIED // +${bonus} PTS</div>
      <h2 class="modal-title">Database Entry Unlocked!</h2>
      ${entry ? `
        <div class="db-card unlocked">
          <div class="db-code">${entry.code}</div>
          <h3>${entry.title}</h3>
          <p class="db-headline">${entry.headline}</p>
          <p>${entry.body}</p>
          <ul class="db-facts">${entry.keyFacts.map((f) => `<li>${f}</li>`).join("")}</ul>
        </div>
      ` : ""}
      <div class="modal-actions">
        <button id="btn-next-stage" class="btn-primary">Advance to Stage ${this.stageIndex + 2} \u2192</button>
      </div>
    `;
      this.modalBackdrop.classList.remove("hidden");
      document.getElementById("btn-next-stage")?.addEventListener("click", () => {
        labAudio.playClick();
        this.closeModal();
        this.loadStage(this.stageIndex + 1, true);
      });
    }
    openVictoryModal(dbId, bonus) {
      const entry = DATABASE_ENTRIES.find((d) => d.id === dbId);
      this.activeModal = "victory";
      this.modalContent.innerHTML = `
      <div class="modal-badge emerald">MISSION COMPLETE // ALL 3 STAGES DECODED</div>
      <h2 class="modal-title">K2-18b Spectral Report Complete!</h2>
      <p class="modal-body">
        Final Score: <strong>${this.score} pts</strong> \xB7 Sensor Recalibrations: <strong>${this.recalibrationsCount}</strong> \xB7 Database: <strong>${this.saveData.unlockedDbIds.length}/${DATABASE_ENTRIES.length} Unlocked</strong>
      </p>
      ${entry ? `
        <div class="db-card unlocked">
          <div class="db-code">${entry.code}</div>
          <h3>${entry.title}</h3>
          <p class="db-headline">${entry.headline}</p>
          <p>${entry.body}</p>
        </div>
      ` : ""}
      <div class="modal-actions">
        <button id="btn-open-db-end" class="btn-secondary">View Full Database</button>
        <button id="btn-replay-all" class="btn-primary">Play Again (Stage 1)</button>
      </div>
    `;
      this.modalBackdrop.classList.remove("hidden");
      document.getElementById("btn-open-db-end")?.addEventListener("click", () => {
        labAudio.playClick();
        this.openDatabaseModal();
      });
      document.getElementById("btn-replay-all")?.addEventListener("click", () => {
        labAudio.playClick();
        this.closeModal();
        this.score = 0;
        this.recalibrationsCount = 0;
        this.startGameplay(0, false);
      });
    }
    openDatabaseModal() {
      this.activeModal = "database";
      const cardsHtml = DATABASE_ENTRIES.map((entry) => {
        const unlocked = this.saveData.unlockedDbIds.includes(entry.id);
        if (!unlocked) {
          return `
          <div class="db-card locked-entry">
            <div class="db-code">${entry.code} // LOCKED</div>
            <h3>${entry.title}</h3>
            <p>Complete Stage ${entry.stageId} to decrypt this JWST exoplanet record.</p>
          </div>
        `;
        }
        return `
        <div class="db-card unlocked">
          <div class="db-code">${entry.code} // DECRYPTED</div>
          <h3>${entry.title}</h3>
          <p class="db-headline">${entry.headline}</p>
          <p>${entry.body}</p>
          <ul class="db-facts">${entry.keyFacts.map((f) => `<li>${f}</li>`).join("")}</ul>
        </div>
      `;
      }).join("");
      this.modalContent.innerHTML = `
      <div class="modal-badge">EXOPLANET DATABASE // K2-18b</div>
      <h2 class="modal-title">Decrypted Science Records (${this.saveData.unlockedDbIds.length}/${DATABASE_ENTRIES.length})</h2>
      <div class="modal-scroll">${cardsHtml}</div>
      <div class="modal-actions">
        <button id="modal-close-btn" class="btn-primary">Close Database</button>
      </div>
    `;
      this.modalBackdrop.classList.remove("hidden");
      document.getElementById("modal-close-btn")?.addEventListener("click", () => {
        labAudio.playClick();
        this.closeModal();
      });
    }
    openGlossaryModal() {
      this.activeModal = "glossary";
      const itemsHtml = GLOSSARY_ITEMS.map(
        (g) => `
      <div class="glossary-item">
        <div class="glossary-head">
          <strong>${g.term}</strong>
          <span class="glossary-cat">${g.category}</span>
        </div>
        <p>${g.definition}</p>
        <p class="glossary-ex"><em>Example:</em> ${g.example}</p>
      </div>
    `
      ).join("");
      this.modalContent.innerHTML = `
      <div class="modal-badge">FIELD GUIDE // K-12 GLOSSARY</div>
      <h2 class="modal-title">Spectroscopy &amp; Exoplanet Terms</h2>
      <div class="modal-scroll">${itemsHtml}</div>
      <div class="modal-actions">
        <button id="modal-close-btn" class="btn-primary">Close Field Guide</button>
      </div>
    `;
      this.modalBackdrop.classList.remove("hidden");
      document.getElementById("modal-close-btn")?.addEventListener("click", () => {
        labAudio.playClick();
        this.closeModal();
      });
    }
    closeModal() {
      this.activeModal = "none";
      this.modalBackdrop.classList.add("hidden");
      if (this.screen === "gameover") {
        this.screen = "playing";
      }
    }
    stepSimulation(dt) {
      const clampedDt = Math.min(0.1, Math.max(0, dt));
      this.time += clampedDt;
      if (this.calibrationFlash > 0) {
        this.calibrationFlash = Math.max(0, this.calibrationFlash - clampedDt * 2.4);
      }
      if (this.lockFlash > 0) {
        this.lockFlash = Math.max(0, this.lockFlash - clampedDt * 1.8);
      }
      if (this.screen === "playing" && !this.tutorialActive && this.activeModal === "none") {
        if (Math.abs(this.sensorDriftPpm) < 1) {
          this.driftTimerSec -= clampedDt;
          if (this.driftTimerSec <= 0) {
            this.triggerDrift();
          }
        }
      }
    }
    renderFrame() {
      this.visualizer.render({
        screen: this.screen,
        time: this.time,
        stage: STAGES[this.stageIndex],
        params: this.params,
        selectedModel: this.selectedModel,
        sensorDriftPpm: this.sensorDriftPpm,
        fitPercent: this.fitPercent,
        calibrationFlash: this.calibrationFlash,
        lockFlash: this.lockFlash
      });
    }
    startLoop() {
      this.lastFrameMs = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.05, Math.max(0, (now - this.lastFrameMs) / 1e3));
        this.lastFrameMs = now;
        if (!this.paused) {
          this.stepSimulation(dt);
        }
        this.renderFrame();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    getSnapshot() {
      const stage = STAGES[this.stageIndex];
      return {
        screen: this.screen,
        score: this.score,
        lives: 3,
        stageIndex: this.stageIndex,
        stageTitle: stage.title,
        fitPercent: this.fitPercent,
        sensorDriftPpm: this.sensorDriftPpm,
        selectedModel: this.selectedModel,
        params: { ...this.params },
        unlockedDbCount: this.saveData.unlockedDbIds.length,
        tutorialActive: this.tutorialActive,
        tutorialStep: this.tutorialStep,
        player: {
          stage: stage.id,
          fitPercent: this.fitPercent,
          calibrated: Math.abs(this.sensorDriftPpm) < 4
        }
      };
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(dt);
          }
          self.renderFrame();
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        setParams(partial) {
          self.params = { ...self.params, ...partial };
          self.recomputeFit();
          self.syncUI();
          self.renderFrame();
        },
        selectModel(model) {
          self.selectedModel = model;
          self.recomputeFit();
          self.syncUI();
          self.renderFrame();
        },
        recalibrate() {
          self.recalibrateSensor();
        },
        triggerDrift(ppm) {
          self.triggerDrift(ppm, false);
        },
        submitVerification() {
          return self.submitVerification();
        },
        skipTutorial() {
          self.finishTutorial();
        },
        dismissModal() {
          self.closeModal();
        }
      };
    }
  };
  window.addEventListener("DOMContentLoaded", () => {
    new HyceanGameApp();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS9zY2llbmNlRGF0YS50cyIsICIuLi9zcmMvcmVuZGVyL3Zpc3VhbGl6ZXIudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vaHljZWFuX2xhYl9iZ20ubXAzJyxcbiAgdGljazogJ2Fzc2V0cy9hdWRpby9zZnhfdGljay53YXYnLFxuICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgY2FsaWJyYXRlOiAnYXNzZXRzL2F1ZGlvL3NmeF9jYWxpYnJhdGUud2F2JyxcbiAgZHJpZnQ6ICdhc3NldHMvYXVkaW8vc2Z4X2RyaWZ0LndhdicsXG4gIGxvY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2xvY2sud2F2JyxcbiAgdW5sb2NrOiAnYXNzZXRzL2F1ZGlvL3NmeF91bmxvY2sud2F2JyxcbiAgZXJyb3I6ICdhc3NldHMvYXVkaW8vc2Z4X2Vycm9yLndhdicsXG59O1xuXG5jbGFzcyBMYWJBdWRpbyB7XG4gIHByaXZhdGUgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdoeWNlYW5fazIxOGJfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyB1bmxvY2tBbmRTdGFydCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgICBpZiAoIXRoaXMubG9hZGVkKSB7XG4gICAgICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICAgICAgYXdhaXQgdGhpcy5tZ3IubG9hZChUUkFDS1MpO1xuICAgICAgfVxuICAgICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5tZ3IucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogOTAwIH0pO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGF1ZGlvIGVycm9ycyBpbiBoZWFkbGVzcyBlbnZpcm9ubWVudHNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVRpY2socmF0ZSA9IDEuMCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCd0aWNrJywgeyB2b2x1bWU6IDAuMzIsIHJhdGUsIGppdHRlcjogMC4wMywgbWluR2FwTXM6IDM4IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlDbGljaygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC41LCBqaXR0ZXI6IDAuMDQsIG1pbkdhcE1zOiA1MCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q2FsaWJyYXRlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdjYWxpYnJhdGUnLCB7IHZvbHVtZTogMC42NSwgbWluR2FwTXM6IDEyMCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RHJpZnQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2RyaWZ0JywgeyB2b2x1bWU6IDAuNTIsIG1pbkdhcE1zOiA0MDAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUxvY2soKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2xvY2snLCB7IHZvbHVtZTogMC41OCwgbWluR2FwTXM6IDEyMCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5VW5sb2NrKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCd1bmxvY2snLCB7IHZvbHVtZTogMC43MiwgbWluR2FwTXM6IDI1MCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RXJyb3IoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2Vycm9yJywgeyB2b2x1bWU6IDAuNTIsIG1pbkdhcE1zOiAxNTAgfSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IGxhYkF1ZGlvID0gbmV3IExhYkF1ZGlvKCk7XG4iLCAiaW1wb3J0IHR5cGUge1xuICBBYnNvcnB0aW9uQmFuZCxcbiAgQXRtb3NwaGVyZVBhcmFtcyxcbiAgQ29uY2VwdENhcmQsXG4gIERhdGFiYXNlRW50cnksXG4gIEdsb3NzYXJ5SXRlbSxcbiAgSW50ZXJpb3JNb2RlbElkLFxuICBTcGVjdHJhbFBvaW50LFxuICBTdGFnZUNvbmZpZyxcbiAgVHV0b3JpYWxTdGVwLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBCQVNFTElORV9ERVBUSF9QUE0gPSAyOTIwO1xuXG5leHBvcnQgY29uc3QgQUJTT1JQVElPTl9CQU5EUzogQWJzb3JwdGlvbkJhbmRbXSA9IFtcbiAgeyBpZDogJ2NoNF8xJywgbGFiZWw6ICdDSFx1MjA4NCAxLjE1XHUwMEI1bScsIG1vbGVjdWxlOiAnQ0g0JywgY2VudGVyOiAxLjE1LCB3aWR0aDogMC4xMiwgY29sb3I6ICcjZmY0ZDllJywgbWluU3RhZ2U6IDEgfSxcbiAgeyBpZDogJ2NoNF8yJywgbGFiZWw6ICdDSFx1MjA4NCAxLjQwXHUwMEI1bScsIG1vbGVjdWxlOiAnQ0g0JywgY2VudGVyOiAxLjQwLCB3aWR0aDogMC4xNCwgY29sb3I6ICcjZmY0ZDllJywgbWluU3RhZ2U6IDEgfSxcbiAgeyBpZDogJ2NoNF8zJywgbGFiZWw6ICdDSFx1MjA4NCAxLjY4XHUwMEI1bScsIG1vbGVjdWxlOiAnQ0g0JywgY2VudGVyOiAxLjY4LCB3aWR0aDogMC4xNCwgY29sb3I6ICcjZmY0ZDllJywgbWluU3RhZ2U6IDEgfSxcbiAgeyBpZDogJ2NoNF80JywgbGFiZWw6ICdDSFx1MjA4NCAyLjMwXHUwMEI1bScsIG1vbGVjdWxlOiAnQ0g0JywgY2VudGVyOiAyLjMwLCB3aWR0aDogMC4yMiwgY29sb3I6ICcjZmY0ZDllJywgbWluU3RhZ2U6IDEgfSxcbiAgeyBpZDogJ2NvMl8xJywgbGFiZWw6ICdDT1x1MjA4MiAyLjc1XHUwMEI1bScsIG1vbGVjdWxlOiAnQ08yJywgY2VudGVyOiAyLjc1LCB3aWR0aDogMC4xNiwgY29sb3I6ICcjZmZhYjJlJywgbWluU3RhZ2U6IDIgfSxcbiAgeyBpZDogJ25oM18xJywgbGFiZWw6ICdOSFx1MjA4MyAzLjAwXHUwMEI1bScsIG1vbGVjdWxlOiAnTkgzJywgY2VudGVyOiAzLjAwLCB3aWR0aDogMC4xNiwgY29sb3I6ICcjYTg3ZGZmJywgbWluU3RhZ2U6IDMgfSxcbiAgeyBpZDogJ2NoNF81JywgbGFiZWw6ICdDSFx1MjA4NCAzLjMyXHUwMEI1bScsIG1vbGVjdWxlOiAnQ0g0JywgY2VudGVyOiAzLjMyLCB3aWR0aDogMC4yNCwgY29sb3I6ICcjZmY0ZDllJywgbWluU3RhZ2U6IDEgfSxcbiAgeyBpZDogJ2NvMl8yJywgbGFiZWw6ICdDT1x1MjA4MiA0LjMwXHUwMEI1bScsIG1vbGVjdWxlOiAnQ08yJywgY2VudGVyOiA0LjMwLCB3aWR0aDogMC4yNiwgY29sb3I6ICcjZmZhYjJlJywgbWluU3RhZ2U6IDIgfSxcbl07XG5cbmZ1bmN0aW9uIGdhdXNzaWFuKHg6IG51bWJlciwgbXU6IG51bWJlciwgc2lnbWE6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IHogPSAoeCAtIG11KSAvIHNpZ21hO1xuICByZXR1cm4gTWF0aC5leHAoLTAuNSAqIHogKiB6KTtcbn1cblxuLyoqXG4gKiBDb21wdXRlcyBzeW50aGV0aWMgSldTVCB0cmFuc21pc3Npb24gZGVwdGggKGluIHBwbSkgYXQgYSBnaXZlbiB3YXZlbGVuZ3RoIChtaWNyb25zKVxuICogZm9yIGEgZ2l2ZW4gYXRtb3NwaGVyaWMgcGFyYW1ldGVyIHNldCBhbmQgaW50ZXJpb3IgaHlwb3RoZXNpcy5cbiAqXG4gKiBQaHlzaWNhbGx5IGluc3BpcmVkIGJ5IE1hZGh1c3VkaGFuIGV0IGFsLiAoMjAyMykgSldTVCBOSVJJU1MgKyBOSVJTcGVjIG9ic2VydmF0aW9ucyBvZiBLMi0xOGI6XG4gKiAtIFN0cm9uZyBDSDQgYWJzb3JwdGlvbiBmZWF0dXJlcyBhdCAxLjE1LCAxLjQwLCAxLjY4LCAyLjMwLCBhbmQgMy4zMiBtaWNyb25zLlxuICogLSBEaXN0aW5jdCBDTzIgYWJzb3JwdGlvbiBmZWF0dXJlIGF0IDIuNzUgYW5kIGVzcGVjaWFsbHkgNC4zMCBtaWNyb25zLlxuICogLSBIaWdoIGNsb3VkL2hhemUgZGVjayBtdXRlcyBhbGwgYWJzb3JwdGlvbiBhbXBsaXR1ZGVzIGFuZCBhZGRzIGEgZmxhdCBjb250aW51dW0gbGlmdC5cbiAqIC0gTWFnbWEgT2NlYW4gaW50ZXJpb3I6IGhpZ2ggbG93ZXItYXRtb3NwaGVyZSB0ZW1wZXJhdHVyZXMgYnJlYWsgZG93biBDSDQgaW50byBDTy9DTzIsXG4gKiAgIHN1cHByZXNzaW5nIENINCBwZWFrcyBhbmQgcmFpc2luZyBhIGJyb2FkIENPL0NPMiB3aW5nIG5lYXIgNC42NSBtaWNyb25zLlxuICogLSBNaW5pLU5lcHR1bmUgaW50ZXJpb3I6IGRlZXAgZ2FzIGVudmVsb3BlIG1peGVzIHVwIEFtbW9uaWEgKE5IMykgYXQgMy4wMCBtaWNyb25zIGFuZFxuICogICBpbmNyZWFzZXMgbWVhbiBtb2xlY3VsYXIgd2VpZ2h0IC8gYWx0ZXJzIHNjYWxlIGhlaWdodCwgcHJvZHVjaW5nIGFuIE5IMyBzcGlrZSBKV1NUIGRpZCBub3Qgc2VlLlxuICovXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZU1vZGVsRGVwdGgoXG4gIHdhdmVsZW5ndGg6IG51bWJlcixcbiAgcGFyYW1zOiBBdG1vc3BoZXJlUGFyYW1zLFxuICBtb2RlbDogSW50ZXJpb3JNb2RlbElkLFxuKTogbnVtYmVyIHtcbiAgY29uc3QgY2g0Tm9ybSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHBhcmFtcy5jaDQgLyAxMDApKTtcbiAgY29uc3QgY28yTm9ybSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHBhcmFtcy5jbzIgLyAxMDApKTtcbiAgY29uc3QgaGF6ZU5vcm0gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBwYXJhbXMuaGF6ZSAvIDEwMCkpO1xuICBjb25zdCB0ZW1wSyA9IE1hdGgubWF4KDI1MCwgTWF0aC5taW4oMTIwMCwgcGFyYW1zLnRlbXApKTtcblxuICAvLyBIYXplIG11dGVzIHNwZWN0cmFsIHBlYWtzIChjbG91ZHMgYmxvY2sgc3RhcmxpZ2h0IGZyb20gcHJvYmluZyBkZWVwIGNsZWFyIGdhcylcbiAgY29uc3QgY2xhcml0eSA9IDEgLSAwLjc4ICogaGF6ZU5vcm07XG4gIGNvbnN0IGhhemVGbG9vckxpZnQgPSBoYXplTm9ybSAqIDQ2O1xuXG4gIC8vIFRlbXBlcmF0dXJlIGVmZmVjdDogbmVhciB+MzAwLTM1MEsgKEh5Y2VhbiB0ZW1wZXJhdGUgcmFuZ2UpIENINCBpcyBzdGFibGUuXG4gIC8vIEFib3ZlIH42NTBLLCBtZXRoYW5lIHRoZXJtYWxseSBkaXNzb2NpYXRlcyBpbnRvIENPL0NPMiFcbiAgY29uc3QgdGhlcm1hbENoNEZhY3RvciA9XG4gICAgdGVtcEsgPD0gNDUwXG4gICAgICA/IDEuMFxuICAgICAgOiBNYXRoLm1heCgwLjE2LCAxLjAgLSAoKHRlbXBLIC0gNDUwKSAvIDc1MCkgKiAwLjg4KTtcblxuICAvLyBTY2FsZSBoZWlnaHQgc3VidGx5IGluY3JlYXNlcyB3aXRoIHRlbXBlcmF0dXJlLCBsaWZ0aW5nIGJhc2VsaW5lIHNsaWdodGx5XG4gIGNvbnN0IHNjYWxlSGVpZ2h0RmFjdG9yID0gMC44OCArICgodGVtcEsgLSAyNTApIC8gOTUwKSAqIDAuMzQ7XG5cbiAgLy8gTW9kZWwtc3BlY2lmaWMgY2hlbWljYWwgc2lnbmF0dXJlc1xuICBsZXQgbW9kZWxDaDRNdWx0aXBsaWVyID0gMS4wO1xuICBsZXQgbW9kZWxDbzJNdWx0aXBsaWVyID0gMS4wO1xuICBsZXQgbmgzUGVhayA9IDA7XG4gIGxldCBtYWdtYUNvV2luZyA9IDA7XG4gIGxldCBtb2RlbEJhc2VsaW5lT2Zmc2V0ID0gMDtcblxuICBpZiAobW9kZWwgPT09ICdtYWdtYScpIHtcbiAgICAvLyBTY29yY2hpbmcgbWFnbWEgb2NlYW4gZGVzdHJveXMgbXVjaCBvZiB0aGUgQ0g0IGFuZCBjcmVhdGVzIGEgYnJvYWQgQ08gZmVhdHVyZSBhcm91bmQgNC42NSB1bVxuICAgIG1vZGVsQ2g0TXVsdGlwbGllciA9IDAuMzI7XG4gICAgbW9kZWxDbzJNdWx0aXBsaWVyID0gMS4yMjtcbiAgICBtYWdtYUNvV2luZyA9IDExMCAqIGdhdXNzaWFuKHdhdmVsZW5ndGgsIDQuNjgsIDAuMjQpICsgNDIgKiBnYXVzc2lhbih3YXZlbGVuZ3RoLCAyLjM1LCAwLjE0KTtcbiAgICBtb2RlbEJhc2VsaW5lT2Zmc2V0ID0gMTg7XG4gIH0gZWxzZSBpZiAobW9kZWwgPT09ICdtaW5pbmVwdHVuZScpIHtcbiAgICAvLyBEZWVwIGh5ZHJvZ2VuIGVudmVsb3BlIHdpdGggbm8gbGlxdWlkIHdhdGVyIG9jZWFuIGxlYXZlcyBBbW1vbmlhIChOSDMpIGluIHRoZSB1cHBlciBhaXJcbiAgICBtb2RlbENoNE11bHRpcGxpZXIgPSAwLjkwO1xuICAgIG1vZGVsQ28yTXVsdGlwbGllciA9IDAuNzQ7XG4gICAgbmgzUGVhayA9XG4gICAgICAxMzggKiBnYXVzc2lhbih3YXZlbGVuZ3RoLCAzLjAwLCAwLjE2KSArXG4gICAgICA2OCAqIGdhdXNzaWFuKHdhdmVsZW5ndGgsIDEuNTIsIDAuMTEpICtcbiAgICAgIDUyICogZ2F1c3NpYW4od2F2ZWxlbmd0aCwgMi4wMiwgMC4xMik7XG4gICAgbW9kZWxCYXNlbGluZU9mZnNldCA9IC0xMDtcbiAgfVxuXG4gIGNvbnN0IGVmZkNoNCA9IGNoNE5vcm0gKiB0aGVybWFsQ2g0RmFjdG9yICogbW9kZWxDaDRNdWx0aXBsaWVyO1xuICBjb25zdCBlZmZDbzIgPSBjbzJOb3JtICogbW9kZWxDbzJNdWx0aXBsaWVyO1xuXG4gIC8vIE1ldGhhbmUgKENINCkgYWJzb3JwdGlvbiBiYW5kc1xuICBjb25zdCBjaDRTaWduYWwgPVxuICAgIGVmZkNoNCAqXG4gICAgKDg2ICogZ2F1c3NpYW4od2F2ZWxlbmd0aCwgMS4xNSwgMC4wODUpICtcbiAgICAgIDEzMCAqIGdhdXNzaWFuKHdhdmVsZW5ndGgsIDEuNDAsIDAuMDk1KSArXG4gICAgICAxMTggKiBnYXVzc2lhbih3YXZlbGVuZ3RoLCAxLjY4LCAwLjA5NSkgK1xuICAgICAgMTcyICogZ2F1c3NpYW4od2F2ZWxlbmd0aCwgMi4zMCwgMC4xNDUpICtcbiAgICAgIDE5NSAqIGdhdXNzaWFuKHdhdmVsZW5ndGgsIDMuMzIsIDAuMTY1KSk7XG5cbiAgLy8gQ2FyYm9uIERpb3hpZGUgKENPMikgYWJzb3JwdGlvbiBiYW5kc1xuICBjb25zdCBjbzJTaWduYWwgPVxuICAgIGVmZkNvMiAqXG4gICAgKDg0ICogZ2F1c3NpYW4od2F2ZWxlbmd0aCwgMi43NSwgMC4xMCkgK1xuICAgICAgMjA4ICogZ2F1c3NpYW4od2F2ZWxlbmd0aCwgNC4zMCwgMC4xNTUpKTtcblxuICAvLyBTdWJ0bGUgUmF5bGVpZ2ggLyBIMi1IMiBjb2xsaXNpb24taW5kdWNlZCBzbG9wZVxuICBjb25zdCByYXlsZWlnaFNsb3BlID0gMTQgKiBNYXRoLmV4cCgtKHdhdmVsZW5ndGggLSAwLjgpIC8gMC45KTtcblxuICBjb25zdCB0b3RhbFNpZ25hbCA9XG4gICAgKGNoNFNpZ25hbCArIGNvMlNpZ25hbCArIG5oM1BlYWsgKyBtYWdtYUNvV2luZykgKiBjbGFyaXR5ICogc2NhbGVIZWlnaHRGYWN0b3I7XG5cbiAgcmV0dXJuIEJBU0VMSU5FX0RFUFRIX1BQTSArIG1vZGVsQmFzZWxpbmVPZmZzZXQgKyBoYXplRmxvb3JMaWZ0ICsgcmF5bGVpZ2hTbG9wZSArIHRvdGFsU2lnbmFsO1xufVxuXG4vKiogRGV0ZXJtaW5pc3RpYyBwc2V1ZG8tbm9pc2UgZm9yIHJlYWxpc3RpYyBKV1NUIG9ic2VydmF0aW9uIHNjYXR0ZXIgKi9cbmZ1bmN0aW9uIGRldE5vaXNlKHNlZWQ6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IHMgPSBNYXRoLnNpbihzZWVkICogMTIuOTg5OCArIDc4LjIzMykgKiA0Mzc1OC41NDUzO1xuICByZXR1cm4gKHMgLSBNYXRoLmZsb29yKHMpKSAqIDIgLSAxO1xufVxuXG5mdW5jdGlvbiBnZW5lcmF0ZU9ic2VydmF0aW9ucyhcbiAgd2F2ZWxlbmd0aHM6IG51bWJlcltdLFxuICB0YXJnZXRQYXJhbXM6IEF0bW9zcGhlcmVQYXJhbXMsXG4gIHRhcmdldE1vZGVsOiBJbnRlcmlvck1vZGVsSWQsXG4gIHN0YWdlU2VlZDogbnVtYmVyLFxuKTogU3BlY3RyYWxQb2ludFtdIHtcbiAgcmV0dXJuIHdhdmVsZW5ndGhzLm1hcCgod2wsIGlkeCkgPT4ge1xuICAgIGNvbnN0IHRydWVWYWwgPSBjb21wdXRlTW9kZWxEZXB0aCh3bCwgdGFyZ2V0UGFyYW1zLCB0YXJnZXRNb2RlbCk7XG4gICAgY29uc3QgaW5zdHJ1bWVudDogJ05JUklTUycgfCAnTklSU3BlYycgPSB3bCA8PSAyLjggPyAnTklSSVNTJyA6ICdOSVJTcGVjJztcbiAgICBjb25zdCBlcnJvciA9IGluc3RydW1lbnQgPT09ICdOSVJJU1MnID8gMTYgOiAxOTtcbiAgICBjb25zdCBqaXR0ZXIgPSBkZXROb2lzZShzdGFnZVNlZWQgKiAxMDAgKyBpZHggKiA3LjMpICogKGVycm9yICogMC40Mik7XG4gICAgcmV0dXJuIHtcbiAgICAgIHdhdmVsZW5ndGg6IHdsLFxuICAgICAgZGVwdGg6IE1hdGgucm91bmQoKHRydWVWYWwgKyBqaXR0ZXIpICogMTApIC8gMTAsXG4gICAgICBlcnJvcixcbiAgICAgIGluc3RydW1lbnQsXG4gICAgfTtcbiAgfSk7XG59XG5cbmNvbnN0IFNUQUdFMV9XQVZFTEVOR1RIUyA9IFtcbiAgMC44OCwgMS4wMiwgMS4xNSwgMS4yOCwgMS40MCwgMS41NCwgMS42OCwgMS44NCwgMi4wMiwgMi4xNiwgMi4zMCwgMi40NiwgMi42NCxcbl07XG5cbmNvbnN0IFNUQUdFMl9XQVZFTEVOR1RIUyA9IFtcbiAgMi43NSwgMi45MiwgMy4wOCwgMy4yMiwgMy4zMiwgMy40OCwgMy42OCwgMy45MCwgNC4xMCwgNC4zMCwgNC41MCwgNC43MiwgNC45NSxcbl07XG5cbmNvbnN0IFNUQUdFM19XQVZFTEVOR1RIUyA9IFtcbiAgMC45NSwgMS4xNSwgMS40MCwgMS42OCwgMS45OCwgMi4zMCwgMi41NSwgMi43NSwgMy4wMCwgMy4xNiwgMy4zMiwgMy41NSwgMy44NSwgNC4xMiwgNC4zMCwgNC41NSwgNC43OCwgNS4wMixcbl07XG5cbmV4cG9ydCBjb25zdCBTVEFHRVM6IFN0YWdlQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICBjb2RlOiAnT0JTLTAxIC8vIE5JUklTUyBTT1NTJyxcbiAgICB0aXRsZTogJ05lYXItSVIgTWV0aGFuZSBTY2FuJyxcbiAgICBzdWJ0aXRsZTogJ0RlY29kaW5nIEsyLTE4Ylx1MjAxOXMgSHlkcm9nZW4gU2t5ICgwLjggXHUyMDEzIDIuOCBcdTAwQjVtKScsXG4gICAgaW5zdHJ1bWVudExhYmVsOiAnSldTVCBOSVJJU1MgKE5lYXItSW5mcmFyZWQpJyxcbiAgICB3YXZlbGVuZ3RoUmFuZ2U6IFswLjgsIDIuODVdLFxuICAgIG9iamVjdGl2ZVRleHQ6ICdNYXRjaCB0aGUgTklSSVNTIE1ldGhhbmUgKENIXHUyMDg0KSBwZWFrcyBhbmQgY2xlYXIgdGhlIGhhemUgZGVjayB0byByZWFjaCBcdTIyNjUgODglIGZpdC4nLFxuICAgIHRhcmdldE1vZGVsOiAnaHljZWFuJyxcbiAgICB0YXJnZXRQYXJhbXM6IHsgY2g0OiA3NCwgY28yOiA2NSwgaGF6ZTogMTgsIHRlbXA6IDMxMCB9LFxuICAgIGVuYWJsZWRDb250cm9sczoge1xuICAgICAgY2g0OiB0cnVlLFxuICAgICAgY28yOiBmYWxzZSxcbiAgICAgIGhhemU6IHRydWUsXG4gICAgICB0ZW1wOiBmYWxzZSxcbiAgICAgIG1vZGVsczogWydoeWNlYW4nXSxcbiAgICB9LFxuICAgIGRyaWZ0SW50ZXJ2YWxTZWM6IDM0LFxuICAgIGRyaWZ0TWFnbml0dWRlUHBtOiAzNixcbiAgICBmaXRUaHJlc2hvbGQ6IDg4LFxuICAgIGNvbmNlcHRJZE9uU3RhcnQ6ICd0cmFuc21pc3Npb25fc3BlY3Ryb3Njb3B5JyxcbiAgICBkYXRhYmFzZUVudHJ5SWQ6ICdkYl9zdWJuZXB0dW5lcycsXG4gICAgb2JzZXJ2YXRpb25zOiBnZW5lcmF0ZU9ic2VydmF0aW9ucyhcbiAgICAgIFNUQUdFMV9XQVZFTEVOR1RIUyxcbiAgICAgIHsgY2g0OiA3NCwgY28yOiA2NSwgaGF6ZTogMTgsIHRlbXA6IDMxMCB9LFxuICAgICAgJ2h5Y2VhbicsXG4gICAgICAxLFxuICAgICksXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBjb2RlOiAnT0JTLTAyIC8vIE5JUlNQRUMgRzM5NUgnLFxuICAgIHRpdGxlOiAnQ09cdTIwODIgJiBUaGUgTWFnbWEgT2NlYW4gVGVzdCcsXG4gICAgc3VidGl0bGU6ICdXZWlnaGluZyBDYXJib24gQmFsYW5jZSAoMi42IFx1MjAxMyA1LjIgXHUwMEI1bSknLFxuICAgIGluc3RydW1lbnRMYWJlbDogJ0pXU1QgTklSU3BlYyAoTWlkLUluZnJhcmVkKScsXG4gICAgd2F2ZWxlbmd0aFJhbmdlOiBbMi42LCA1LjJdLFxuICAgIG9iamVjdGl2ZVRleHQ6ICdGaXQgYm90aCBDSFx1MjA4NCAoMy4zXHUwMEI1bSkgYW5kIENPXHUyMDgyICg0LjNcdTAwQjVtKSwgc2V0IHRlbXBlcmF0ZSBjb25kaXRpb25zLCBhbmQgdGVzdCBIeWNlYW4gdnMuIE1hZ21hIE9jZWFuLicsXG4gICAgdGFyZ2V0TW9kZWw6ICdoeWNlYW4nLFxuICAgIHRhcmdldFBhcmFtczogeyBjaDQ6IDc2LCBjbzI6IDcyLCBoYXplOiAxNiwgdGVtcDogMzE1IH0sXG4gICAgZW5hYmxlZENvbnRyb2xzOiB7XG4gICAgICBjaDQ6IHRydWUsXG4gICAgICBjbzI6IHRydWUsXG4gICAgICBoYXplOiB0cnVlLFxuICAgICAgdGVtcDogdHJ1ZSxcbiAgICAgIG1vZGVsczogWydoeWNlYW4nLCAnbWFnbWEnXSxcbiAgICB9LFxuICAgIGRyaWZ0SW50ZXJ2YWxTZWM6IDI2LFxuICAgIGRyaWZ0TWFnbml0dWRlUHBtOiA0NixcbiAgICBmaXRUaHJlc2hvbGQ6IDg4LFxuICAgIGNvbmNlcHRJZE9uU3RhcnQ6ICdjbzJfbWFnbWFfdGVzdCcsXG4gICAgZGF0YWJhc2VFbnRyeUlkOiAnZGJfY2FyYm9uX2JhbGFuY2UnLFxuICAgIG9ic2VydmF0aW9uczogZ2VuZXJhdGVPYnNlcnZhdGlvbnMoXG4gICAgICBTVEFHRTJfV0FWRUxFTkdUSFMsXG4gICAgICB7IGNoNDogNzYsIGNvMjogNzIsIGhhemU6IDE2LCB0ZW1wOiAzMTUgfSxcbiAgICAgICdoeWNlYW4nLFxuICAgICAgMixcbiAgICApLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgY29kZTogJ09CUy0wMyAvLyBGVUxMIFNQRUNUUlVNJyxcbiAgICB0aXRsZTogJ0h5Y2VhbiBJbnRlcmlvciBWZXJkaWN0JyxcbiAgICBzdWJ0aXRsZTogJ0h5Y2VhbiBPY2VhbiB2cy4gTWFnbWEgdnMuIE1pbmktTmVwdHVuZSAoMC44IFx1MjAxMyA1LjIgXHUwMEI1bSknLFxuICAgIGluc3RydW1lbnRMYWJlbDogJ0pXU1QgTklSSVNTICsgTklSU3BlYyBDb21iaW5lZCcsXG4gICAgd2F2ZWxlbmd0aFJhbmdlOiBbMC44LCA1LjJdLFxuICAgIG9iamVjdGl2ZVRleHQ6ICdDb21iaW5lIGFsbCBiYW5kcywgY2hlY2sgdGhlIG1pc3NpbmcgTkhcdTIwODMgKDMuMFx1MDBCNW0pIGRpcCwgbWFuYWdlIHNlbnNvciBkcmlmdCwgYW5kIGxvY2sgaW4gdGhlIGJlc3QgaW50ZXJpb3IgbW9kZWwhJyxcbiAgICB0YXJnZXRNb2RlbDogJ2h5Y2VhbicsXG4gICAgdGFyZ2V0UGFyYW1zOiB7IGNoNDogNzgsIGNvMjogNzQsIGhhemU6IDE1LCB0ZW1wOiAzMDUgfSxcbiAgICBlbmFibGVkQ29udHJvbHM6IHtcbiAgICAgIGNoNDogdHJ1ZSxcbiAgICAgIGNvMjogdHJ1ZSxcbiAgICAgIGhhemU6IHRydWUsXG4gICAgICB0ZW1wOiB0cnVlLFxuICAgICAgbW9kZWxzOiBbJ2h5Y2VhbicsICdtYWdtYScsICdtaW5pbmVwdHVuZSddLFxuICAgIH0sXG4gICAgZHJpZnRJbnRlcnZhbFNlYzogMjAsXG4gICAgZHJpZnRNYWduaXR1ZGVQcG06IDU0LFxuICAgIGZpdFRocmVzaG9sZDogOTAsXG4gICAgY29uY2VwdElkT25TdGFydDogJ25oM19oeWNlYW5fdmVyZGljdCcsXG4gICAgZGF0YWJhc2VFbnRyeUlkOiAnZGJfaHljZWFuX3ZlcmRpY3QnLFxuICAgIG9ic2VydmF0aW9uczogZ2VuZXJhdGVPYnNlcnZhdGlvbnMoXG4gICAgICBTVEFHRTNfV0FWRUxFTkdUSFMsXG4gICAgICB7IGNoNDogNzgsIGNvMjogNzQsIGhhemU6IDE1LCB0ZW1wOiAzMDUgfSxcbiAgICAgICdoeWNlYW4nLFxuICAgICAgMyxcbiAgICApLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVGaXRQZXJjZW50KFxuICBzdGFnZTogU3RhZ2VDb25maWcsXG4gIHBhcmFtczogQXRtb3NwaGVyZVBhcmFtcyxcbiAgbW9kZWw6IEludGVyaW9yTW9kZWxJZCxcbiAgc2Vuc29yRHJpZnRQcG06IG51bWJlcixcbik6IG51bWJlciB7XG4gIGxldCBzdW1TcSA9IDA7XG4gIGZvciAoY29uc3QgcHQgb2Ygc3RhZ2Uub2JzZXJ2YXRpb25zKSB7XG4gICAgY29uc3Qgb2JzZXJ2ZWQgPSBwdC5kZXB0aCArIHNlbnNvckRyaWZ0UHBtO1xuICAgIGNvbnN0IHByZWRpY3RlZCA9IGNvbXB1dGVNb2RlbERlcHRoKHB0LndhdmVsZW5ndGgsIHBhcmFtcywgbW9kZWwpO1xuICAgIGNvbnN0IGRpZmYgPSAob2JzZXJ2ZWQgLSBwcmVkaWN0ZWQpIC8gcHQuZXJyb3I7XG4gICAgc3VtU3EgKz0gZGlmZiAqIGRpZmY7XG4gIH1cbiAgY29uc3Qgcm1zID0gTWF0aC5zcXJ0KHN1bVNxIC8gTWF0aC5tYXgoMSwgc3RhZ2Uub2JzZXJ2YXRpb25zLmxlbmd0aCkpO1xuICAvLyBybXMgPD0gMC40MiAtPiB+OTktMTAwJTsgcm1zID09IDAuOTAgLT4gfjg3JTsgcm1zID49IDIuMiAtPiB+MjUtNDAlXG4gIGNvbnN0IHJhdyA9IDEwMCAqIE1hdGguZXhwKC0wLjM0ICogTWF0aC5tYXgoMCwgcm1zIC0gMC4yNSkgKiBNYXRoLm1heCgwLCBybXMgLSAwLjI1KSk7XG4gIHJldHVybiBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQocmF3KSkpO1xufVxuXG5leHBvcnQgY29uc3QgQ09OQ0VQVF9DQVJEUzogUmVjb3JkPHN0cmluZywgQ29uY2VwdENhcmQ+ID0ge1xuICB0cmFuc21pc3Npb25fc3BlY3Ryb3Njb3B5OiB7XG4gICAgaWQ6ICd0cmFuc21pc3Npb25fc3BlY3Ryb3Njb3B5JyxcbiAgICBiYWRnZTogJ0NPTkNFUFQgLy8gU1BFQ1RST1NDT1BZJyxcbiAgICB0aXRsZTogJ1JlYWRpbmcgU3RhcmxpZ2h0IFRocm91Z2ggYW4gQWxpZW4gU2t5JyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ1doZW4gZXhvcGxhbmV0IEsyLTE4YiBjcm9zc2VzIGluIGZyb250IG9mIGl0cyBzdGFyLCBzdGFybGlnaHQgZmlsdGVycyB0aHJvdWdoIHRoZSBwbGFuZXRcdTIwMTlzIHRoaW4gb3V0ZXIgYXRtb3NwaGVyZSBiZWZvcmUgcmVhY2hpbmcgdGhlIEphbWVzIFdlYmIgU3BhY2UgVGVsZXNjb3BlIChKV1NUKS4nLFxuICAgIGFuYWxvZ3k6XG4gICAgICAnVGhpbmsgb2YgaXQgbGlrZSBzaGluaW5nIGEgZmxhc2hsaWdodCB0aHJvdWdoIGNvbG9yZWQgZ2xhc3M6IGVhY2ggZ2FzIChsaWtlIE1ldGhhbmUpIGFic29yYnMgc3BlY2lmaWMgY29sb3JzIG9mIGluZnJhcmVkIGxpZ2h0LCBjcmVhdGluZyB0YWxsIHBlYWtzIG9uIG91ciBUcmFuc2l0IERlcHRoIGdyYXBoIScsXG4gICAgc2NpZW5jZU5vdGU6XG4gICAgICAnSGlnaGVyIHBlYWtzIG1lYW4gdGhlIGF0bW9zcGhlcmUgYWJzb3JiZWQgbW9yZSBsaWdodCBhdCB0aGF0IHdhdmVsZW5ndGgsIG1ha2luZyB0aGUgcGxhbmV0IGxvb2sgc2xpZ2h0bHkgYmlnZ2VyIGluIGluZnJhcmVkLicsXG4gIH0sXG4gIHNlbnNvcl9kcmlmdDoge1xuICAgIGlkOiAnc2Vuc29yX2RyaWZ0JyxcbiAgICBiYWRnZTogJ0lOU1RSVU1FTlQgLy8gQ0FMSUJSQVRJT04nLFxuICAgIHRpdGxlOiAnTWFuYWdpbmcgSldTVCBTZW5zb3IgRHJpZnQnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnRXZlbiBpbiBkZWVwIHNwYWNlLCB0aW55IHRlbXBlcmF0dXJlIGNoYW5nZXMgaW4gdGVsZXNjb3BlIGRldGVjdG9ycyBjYW4gc2xvd2x5IHNsaWRlIHRoZSB3aG9sZSBzcGVjdHJ1bSBiYXNlbGluZSB1cCBvciBkb3duXHUyMDE0dGhpcyBpcyBjYWxsZWQgU2Vuc29yIERyaWZ0LicsXG4gICAgYW5hbG9neTpcbiAgICAgICdJdFx1MjAxOXMganVzdCBsaWtlIGEga2l0Y2hlbiBzY2FsZSB0aGF0IHJlYWRzICsyIGdyYW1zIGJlZm9yZSB5b3UgcHV0IGFueXRoaW5nIG9uIGl0LiBZb3UgcHJlc3MgXCJUYXJlXCIgdG8gemVybyBpdCBiYWNrIG91dCEnLFxuICAgIHNjaWVuY2VOb3RlOlxuICAgICAgJ0NsaWNrIFwiUmVjYWxpYnJhdGUgU2Vuc29yXCIgd2hlbmV2ZXIgeW91IHNlZSBhbiBhbWJlciBkcmlmdCBhbGVydCBzbyB5b3VyIGF0bW9zcGhlcmljIG1vZGVsIGNvbXBhcmVzIGFnYWluc3QgY2xlYW4sIHplcm9lZCBkYXRhLicsXG4gIH0sXG4gIGNvMl9tYWdtYV90ZXN0OiB7XG4gICAgaWQ6ICdjbzJfbWFnbWFfdGVzdCcsXG4gICAgYmFkZ2U6ICdTVEFHRSAyIC8vIENBUkJPTiBDTFVFJyxcbiAgICB0aXRsZTogJ0NPXHUyMDgyICYgVGhlIFNjb3JjaGluZyBNYWdtYSBPY2VhbiBUZXN0JyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0pXU1RcdTIwMTlzIE5JUlNwZWMgaW5zdHJ1bWVudCBzZWVzIGRlZXBlciBpbnRvIHRoZSBpbmZyYXJlZCAodXAgdG8gNS4yIFx1MDBCNW0pLCByZXZlYWxpbmcgYSBzdHJvbmcgQ2FyYm9uIERpb3hpZGUgKENPXHUyMDgyKSBwZWFrIGF0IDQuMyBcdTAwQjVtIHJpZ2h0IGFsb25nc2lkZSBNZXRoYW5lIChDSFx1MjA4NCkgYXQgMy4zIFx1MDBCNW0uJyxcbiAgICBhbmFsb2d5OlxuICAgICAgJ01ldGhhbmUgaXMgZnJhZ2lsZSBpbiBleHRyZW1lIGhlYXRcdTIwMTRsaWtlIGljZSBjcmVhbSBpbiBhbiBvdmVuISBJZiBLMi0xOGIgd2VyZSBhIHNjb3JjaGluZyBNYWdtYSBPY2VhbiwgaGVhdCB3b3VsZCBicmVhayBkb3duIGl0cyBNZXRoYW5lLicsXG4gICAgc2NpZW5jZU5vdGU6XG4gICAgICAnVHJ5IHN3aXRjaGluZyBiZXR3ZWVuIEh5Y2VhbiBPY2VhbiBhbmQgTWFnbWEgT2NlYW4gYW5kIGFkanVzdGluZyBUZW1wZXJhdHVyZSB0byBzZWUgd2h5IGEgY29vbGVyIHdvcmxkIGZpdHMgYm90aCBDSFx1MjA4NCBhbmQgQ09cdTIwODIhJyxcbiAgfSxcbiAgbmgzX2h5Y2Vhbl92ZXJkaWN0OiB7XG4gICAgaWQ6ICduaDNfaHljZWFuX3ZlcmRpY3QnLFxuICAgIGJhZGdlOiAnU1RBR0UgMyAvLyBJTlRFUklPUiBWRVJESUNUJyxcbiAgICB0aXRsZTogJ1RoZSBNaXNzaW5nIEFtbW9uaWEgQ2x1ZSAoSHljZWFuIHZzLiBNaW5pLU5lcHR1bmUpJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0luIGEgZGVlcCBnYXMtb25seSBNaW5pLU5lcHR1bmUsIHRoaWNrIGh5ZHJvZ2VuIHNraWVzIHNob3VsZCBjYXJyeSBsb3RzIG9mIEFtbW9uaWEgKE5IXHUyMDgzKSwgY3JlYXRpbmcgYSBzdHJvbmcgcGVhayBhdCAzLjAgXHUwMEI1bS4gWWV0IEpXU1Qgc2F3IE5PIEFtbW9uaWEhJyxcbiAgICBhbmFsb2d5OlxuICAgICAgJ0xpcXVpZCB3YXRlciBsb3ZlcyB0byBkaXNzb2x2ZSBhbW1vbmlhXHUyMDE0anVzdCBsaWtlIGhvdXNlaG9sZCB3aW5kb3cgY2xlYW5lciBkaXNzb2x2ZXMgaW4gd2F0ZXIuIEEgZ2xvYmFsIGxpcXVpZCBvY2VhbiB1bmRlcm5lYXRoIEsyLTE4Ylx1MjAxOXMgc2t5IHdvdWxkIHNvYWsgdXAgdGhlIGFtbW9uaWEhJyxcbiAgICBzY2llbmNlTm90ZTpcbiAgICAgICdDb21wYXJlIGFsbCB0aHJlZSBpbnRlcmlvciBtb2RlbHMgYWNyb3NzIHRoZSBmdWxsIE5JUklTUyArIE5JUlNwZWMgc3BlY3RydW0gdG8gc2VlIHdoaWNoIG1vZGVsIGZpdHMgSzItMThiIGJlc3QuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBEQVRBQkFTRV9FTlRSSUVTOiBEYXRhYmFzZUVudHJ5W10gPSBbXG4gIHtcbiAgICBpZDogJ2RiX3N1Ym5lcHR1bmVzJyxcbiAgICBzdGFnZUlkOiAxLFxuICAgIGNvZGU6ICdFTlRSWSAwMSAvLyBQTEFORVQgQ0xBU1MnLFxuICAgIHRpdGxlOiAnU3ViLU5lcHR1bmVzICYgSHlkcm9nZW4gU2tpZXMnLFxuICAgIHRhZzogJ1VOTE9DS0VEIElOIFNUQUdFIDEnLFxuICAgIGhlYWRsaW5lOiAnVGhlIGdhbGF4eVx1MjAxOXMgbW9zdCBjb21tb24gcGxhbmV0IHR5cGUgaXMgbWlzc2luZyBmcm9tIG91ciBTb2xhciBTeXN0ZW0hJyxcbiAgICBib2R5OiAnSzItMThiIGlzIDIuNiB0aW1lcyB3aWRlciB0aGFuIEVhcnRoIGFuZCA4LjYgdGltZXMgbW9yZSBtYXNzaXZlLCBzaXR0aW5nIHJpZ2h0IGJldHdlZW4gcm9ja3kgRWFydGggYW5kIGdhc3N5IE5lcHR1bmUuIEpXU1RcdTIwMTlzIE5JUklTUyBvYnNlcnZhdGlvbnMgcmV2ZWFsZWQgY2xlYXIgTWV0aGFuZSAoQ0hcdTIwODQpIGFic29ycHRpb24gcGVha3MgYmVuZWF0aCBhIHRoaWNrIGh5ZHJvZ2VuLXJpY2ggKEhcdTIwODIpIHNreS4nLFxuICAgIGtleUZhY3RzOiBbXG4gICAgICAnRGlzdGFuY2U6IH4xMjQgbGlnaHQteWVhcnMgYXdheSBpbiB0aGUgY29uc3RlbGxhdGlvbiBMZW8nLFxuICAgICAgJ1N0YXI6IEsyLTE4LCBhIGNvb2wgcmVkIGR3YXJmIHN0YXInLFxuICAgICAgJ1NreTogVGhpY2sgSHlkcm9nZW4gKEhcdTIwODIpIGF0bW9zcGhlcmUgd2l0aCBjbGVhciBNZXRoYW5lIGJhbmRzJyxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdkYl9jYXJib25fYmFsYW5jZScsXG4gICAgc3RhZ2VJZDogMixcbiAgICBjb2RlOiAnRU5UUlkgMDIgLy8gQ0FSQk9OIENIRU1JU1RSWScsXG4gICAgdGl0bGU6ICdUaGUgTWV0aGFuZVx1MjAxM0NPXHUyMDgyIENhcmJvbiBDbHVlJyxcbiAgICB0YWc6ICdVTkxPQ0tFRCBJTiBTVEFHRSAyJyxcbiAgICBoZWFkbGluZTogJ0ZpbmRpbmcgYm90aCBDSFx1MjA4NCBhbmQgQ09cdTIwODIgdG9nZXRoZXIgcnVsZXMgb3V0IGEgc3VwZXItaG90IGxhdmEgd29ybGQuJyxcbiAgICBib2R5OiAnVXNpbmcgSldTVFx1MjAxOXMgTklSU3BlYyBHMzk1SCBzcGVjdHJvZ3JhcGgsIGFzdHJvbm9tZXJzIGRldGVjdGVkIENhcmJvbiBEaW94aWRlIChDT1x1MjA4MikgYXQgNC4zIFx1MDBCNW0gYWxvbmdzaWRlIGFidW5kYW50IE1ldGhhbmUgKENIXHUyMDg0KSBhdCAzLjMgXHUwMEI1bS4gQSBzY29yY2hpbmcgTWFnbWEgT2NlYW4gd291bGQgZGVzdHJveSBtZXRoYW5lIGFuZCBib29zdCBjYXJib24gbW9ub3hpZGUgKENPKSwgd2hpY2ggZGlkIG5vdCBtYXRjaCB0aGUgZGF0YS4nLFxuICAgIGtleUZhY3RzOiBbXG4gICAgICAnQ0hcdTIwODQgKDMuMzIgXHUwMEI1bSkgKyBDT1x1MjA4MiAoNC4zMCBcdTAwQjVtKSBkZXRlY3RlZCBhdCBoaWdoIGNvbmZpZGVuY2UnLFxuICAgICAgJ1RlbXBlcmF0ZSB1cHBlciBhdG1vc3BoZXJlICh+MzAwIEspIGtlZXBzIG1ldGhhbmUgaW50YWN0JyxcbiAgICAgICdMb3cgY2xvdWQvaGF6ZSBkZWNrIGxldHMgc3RhcmxpZ2h0IHByb2JlIGRlZXAgY2FyYm9uIG1vbGVjdWxlcycsXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZGJfaHljZWFuX3ZlcmRpY3QnLFxuICAgIHN0YWdlSWQ6IDMsXG4gICAgY29kZTogJ0VOVFJZIDAzIC8vIEhZQ0VBTiBDQU5ESURBVEUnLFxuICAgIHRpdGxlOiAnSzItMThiOiBIeWNlYW4gT2NlYW4gTXlzdGVyeScsXG4gICAgdGFnOiAnVU5MT0NLRUQgSU4gU1RBR0UgMycsXG4gICAgaGVhZGxpbmU6ICdNaXNzaW5nIEFtbW9uaWEgcG9pbnRzIHRvd2FyZCBhIGRlZXAgZ2xvYmFsIG9jZWFuXHUyMDE0YnV0IHNjaWVuY2Ugc3RheXMgY3VyaW91cyEnLFxuICAgIGJvZHk6ICdBIGRlZXAgZ2FzLW9ubHkgTWluaS1OZXB0dW5lIHdvdWxkIG1peCBBbW1vbmlhIChOSFx1MjA4MykgaW50byB0aGUgdXBwZXIgc2t5IG5lYXIgMy4wIFx1MDBCNW0uIEJlY2F1c2UgSldTVCBzYXcgbm8gYW1tb25pYSwgb25lIGxlYWRpbmcgaHlwb3RoZXNpcyBpcyBhIFwiSHljZWFuIFdvcmxkXCIgKEh5ZHJvZ2VuIHNreSArIE9jZWFuKSB3aGVyZSBsaXF1aWQgd2F0ZXIgZGlzc29sdmVzIGFtbW9uaWEuIFJlYWwgYXN0cm9ub21lcnMgY29udGludWUgb2JzZXJ2aW5nIEsyLTE4YiB0byB0ZXN0IHdoZXRoZXIgYWx0ZXJuYXRpdmUgc3VwZXJjcml0aWNhbCBvciBoYXp5IG1pbmktTmVwdHVuZSBpbnRlcmlvcnMgY291bGQgYWxzbyBleHBsYWluIGl0IScsXG4gICAga2V5RmFjdHM6IFtcbiAgICAgICdIeWNlYW4gPSBcIkh5ZHJvZ2VuXCIgKyBcIk9jZWFuXCInLFxuICAgICAgJ05vIE5IXHUyMDgzIGF0IDMuMCBcdTAwQjVtIHN1cHBvcnRzIGEgbGlxdWlkIHdhdGVyIG9jZWFuIHNpbmsnLFxuICAgICAgJ0FjdGl2ZSBKV1NUIHJlc2VhcmNoIGNvbnRpbnVlcyB0byByZWZpbmUgSzItMThiXHUyMDE5cyB0cnVlIGludGVyaW9yJyxcbiAgICBdLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZX0lURU1TOiBHbG9zc2FyeUl0ZW1bXSA9IFtcbiAge1xuICAgIHRlcm06ICdIeWNlYW4gV29ybGQnLFxuICAgIGNhdGVnb3J5OiAnUGxhbmV0IFR5cGUnLFxuICAgIGRlZmluaXRpb246ICdBIHBsYW5ldCB3aXRoIGEgdGhpY2sgSHlkcm9nZW4gKEhcdTIwODIpIGF0bW9zcGhlcmUgY292ZXJpbmcgYSBkZWVwLCBwbGFuZXQtd2lkZSBsaXF1aWQgd2F0ZXIgb2NlYW4uJyxcbiAgICBleGFtcGxlOiAnVGhlIHdvcmQgY29tYmluZXMgXCJIeWRyb2dlblwiICsgXCJPY2Vhbi5cIiBLMi0xOGIgaXMgb25lIG9mIHRoZSBtb3N0IGZhbW91cyBIeWNlYW4gY2FuZGlkYXRlcy4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1N1Yi1OZXB0dW5lJyxcbiAgICBjYXRlZ29yeTogJ1BsYW5ldCBUeXBlJyxcbiAgICBkZWZpbml0aW9uOiAnQSBwbGFuZXQgYmlnZ2VyIHRoYW4gRWFydGggYnV0IHNtYWxsZXIgdGhhbiBOZXB0dW5lLiBUaGV5IGFyZSB0aGUgbW9zdCBjb21tb24gcGxhbmV0cyBpbiBvdXIgZ2FsYXh5LCB5ZXQgb3VyIFNvbGFyIFN5c3RlbSBoYXMgbm9uZSEnLFxuICAgIGV4YW1wbGU6ICdLMi0xOGIgaXMgYWJvdXQgMi42XHUwMEQ3IEVhcnRoXHUyMDE5cyByYWRpdXMsIHJpZ2h0IGluIHRoZSBTdWItTmVwdHVuZSByYW5nZS4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1RyYW5zbWlzc2lvbiBTcGVjdHJvc2NvcHknLFxuICAgIGNhdGVnb3J5OiAnSldTVCBNZXRob2QnLFxuICAgIGRlZmluaXRpb246ICdNZWFzdXJpbmcgdGlueSBkaXBzIGluIHN0YXJsaWdodCBhdCBkaWZmZXJlbnQgd2F2ZWxlbmd0aHMgYXMgYSBwbGFuZXQgcGFzc2VzIGluIGZyb250IG9mIGl0cyBzdGFyLicsXG4gICAgZXhhbXBsZTogJ0VhY2ggZ2FzIG1vbGVjdWxlIGJsb2NrcyBpdHMgb3duIHVuaXF1ZSBcImJhcmNvZGVcIiBvZiBpbmZyYXJlZCB3YXZlbGVuZ3Rocy4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0Fic29ycHRpb24gQmFuZCcsXG4gICAgY2F0ZWdvcnk6ICdQaHlzaWNzJyxcbiAgICBkZWZpbml0aW9uOiAnQSBzcGVjaWZpYyB3YXZlbGVuZ3RoIHJhbmdlIHdoZXJlIGEgZ2FzIG1vbGVjdWxlIGFic29yYnMgaW5mcmFyZWQgbGlnaHQsIGNyZWF0aW5nIGEgcGVhayBvbiBhIHRyYW5zaXQtZGVwdGggZ3JhcGguJyxcbiAgICBleGFtcGxlOiAnQ09cdTIwODIgY3JlYXRlcyBhIGh1Z2Ugc2lnbmF0dXJlIHBlYWsgYXQgNC4zMCBtaWNyb25zIChcdTAwQjVtKS4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0pXU1QgTklSSVNTICYgTklSU3BlYycsXG4gICAgY2F0ZWdvcnk6ICdJbnN0cnVtZW50cycsXG4gICAgZGVmaW5pdGlvbjogJ1R3byBpbmZyYXJlZCBzcGVjdHJvZ3JhcGhzIGFib2FyZCB0aGUgSmFtZXMgV2ViYiBTcGFjZSBUZWxlc2NvcGUgdGhhdCBzcGxpdCBzdGFybGlnaHQgaW50byBodW5kcmVkcyBvZiBpbmZyYXJlZCBjb2xvcnMuJyxcbiAgICBleGFtcGxlOiAnTklSSVNTIGNvdmVycyAwLjhcdTIwMTMyLjggXHUwMEI1bSAobmVhci1pbmZyYXJlZCkgYW5kIE5JUlNwZWMgRzM5NUggY292ZXJzIDIuOFx1MjAxMzUuMiBcdTAwQjVtIChtaWQtaW5mcmFyZWQpLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnTWV0aGFuZSAoQ0hcdTIwODQpICYgQ09cdTIwODInLFxuICAgIGNhdGVnb3J5OiAnTW9sZWN1bGVzJyxcbiAgICBkZWZpbml0aW9uOiAnQ2FyYm9uLWJlYXJpbmcgZ2FzZXMuIEZpbmRpbmcgYm90aCB0b2dldGhlciBpbiBhIGh5ZHJvZ2VuIHNreSBzdWdnZXN0cyB0ZW1wZXJhdGUgY29uZGl0aW9ucyByYXRoZXIgdGhhbiBibGlzdGVyaW5nIGhlYXQuJyxcbiAgICBleGFtcGxlOiAnT24gRWFydGgsIG1ldGhhbmUgYW5kIGNhcmJvbiBkaW94aWRlIGFyZSBrZXkgcGFydHMgb2YgdGhlIGNhcmJvbiBjeWNsZS4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0FtbW9uaWEgKE5IXHUyMDgzKSBOb24tRGV0ZWN0aW9uJyxcbiAgICBjYXRlZ29yeTogJ0NsdWUnLFxuICAgIGRlZmluaXRpb246ICdXaGVuIGEgZ2FzIHdlIGV4cGVjdGVkIHRvIHNlZSBpcyBtaXNzaW5nISBMaXF1aWQgd2F0ZXIgZGlzc29sdmVzIGFtbW9uaWEgZWFzaWx5LCByZW1vdmluZyBpdCBmcm9tIHRoZSBza3kuJyxcbiAgICBleGFtcGxlOiAnQSBnYXMtb25seSBNaW5pLU5lcHR1bmUgd291bGQgc2hvdyBhbiBOSFx1MjA4MyBwZWFrIGF0IDMuMCBcdTAwQjVtLCBidXQgSzItMThiIGRvZXMgbm90LicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnTWFnbWEgT2NlYW4nLFxuICAgIGNhdGVnb3J5OiAnQ29tcGV0aW5nIE1vZGVsJyxcbiAgICBkZWZpbml0aW9uOiAnQSBzY29yY2hpbmcgc3VyZmFjZSBvZiBtb2x0ZW4gcm9jayBiZW5lYXRoIGEgdGhpY2sgYXRtb3NwaGVyZS4gRXh0cmVtZSBoZWF0IGJyZWFrcyBkb3duIG1ldGhhbmUgaW50byBDTyBhbmQgQ09cdTIwODIuJyxcbiAgICBleGFtcGxlOiAnU2NpZW50aXN0cyB0ZXN0IG1hZ21hLW9jZWFuIG1vZGVscyBhZ2FpbnN0IEh5Y2VhbiBtb2RlbHMgdG8gYmUgc2NpZW50aWZpY2FsbHkgcmlnb3JvdXMuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdTZW5zb3IgRHJpZnQnLFxuICAgIGNhdGVnb3J5OiAnQ2FsaWJyYXRpb24nLFxuICAgIGRlZmluaXRpb246ICdBIHNsb3cgc2hpZnQgaW4gYSB0ZWxlc2NvcGUgZGV0ZWN0b3JcdTIwMTlzIGJhc2VsaW5lIHJlYWRpbmcgY2F1c2VkIGJ5IHRpbnkgdGhlcm1hbCBvciBlbGVjdHJvbmljIGNoYW5nZXMuJyxcbiAgICBleGFtcGxlOiAnUmVjYWxpYnJhdGluZyB0aGUgc2Vuc29yIHJlc2V0cyB0aGUgYmFzZWxpbmUgdG8gMCBwcG0gc28gbWVhc3VyZW1lbnRzIHN0YXkgYWNjdXJhdGUuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICBpZDogJ3R1dF9zY29wZScsXG4gICAgdGl0bGU6ICcxIC8gNCBcdTIwMTQgUmVhZCB0aGUgSW5mcmFyZWQgT3NjaWxsb3Njb3BlJyxcbiAgICBib2R5OiAnVGhlIGdsb3dpbmcgd2hpdGUgZG90cyBhcmUgcmVhbC1pbnNwaXJlZCBKV1NUIG1lYXN1cmVtZW50cyBvZiBLMi0xOGIuIFRoZSBnbG93aW5nIGxpbmUgaXMgWU9VUiBhdG1vc3BoZXJpYyBtb2RlbC4gWW91ciBnb2FsIGlzIHRvIGxpbmUgdXAgeW91ciBjdXJ2ZSB3aXRoIHRoZSBkb3RzIScsXG4gICAgYWN0aW9uSGludDogJ0xvb2sgYXQgdGhlIG1hZ2VudGEgQ0hcdTIwODQgcGVha3Mgb24gdGhlIGdyYXBoLCB0aGVuIHByZXNzIE5leHQuJyxcbiAgICB0YXJnZXRTZWxlY3RvcjogJyNzY29wZS1jYW52YXMnLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0dXRfY2g0JyxcbiAgICB0aXRsZTogJzIgLyA0IFx1MjAxNCBUdW5lIE1ldGhhbmUgKENIXHUyMDg0KSAmIEhhemUnLFxuICAgIGJvZHk6ICdEcmFnIHRoZSBNZXRoYW5lIChDSFx1MjA4NCkgc2xpZGVyIHVwIHVudGlsIHlvdXIgbW9kZWwgY3VydmUgcmlzZXMgdG8gbWF0Y2ggdGhlIHBlYWtzIGF0IDEuNCBcdTAwQjVtIGFuZCAyLjMgXHUwMEI1bS4gTG93ZXIgdGhlIEhhemUgc2xpZGVyIGlmIHRoZSBwZWFrcyBsb29rIHRvbyBmbGF0IScsXG4gICAgYWN0aW9uSGludDogJ0FkanVzdCB0aGUgQ0hcdTIwODQgc2xpZGVyIHRvIHNlZSB0aGUgc3BlY3RydW0gcmVzcG9uZCBsaXZlLicsXG4gICAgdGFyZ2V0U2VsZWN0b3I6ICcjY3RybC1jaDQnLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0dXRfZHJpZnQnLFxuICAgIHRpdGxlOiAnMyAvIDQgXHUyMDE0IFdhdGNoIGZvciBTZW5zb3IgRHJpZnQnLFxuICAgIGJvZHk6ICdTcGFjZSB0ZWxlc2NvcGUgZGV0ZWN0b3JzIG9jY2FzaW9uYWxseSBkcmlmdCBvZmYtemVybywgc2hpZnRpbmcgdGhlIGRhdGEgZG90cyB1cHdhcmQhIFdoZW4gdGhlIGFtYmVyIGFsZXJ0IGxpZ2h0cyB1cCwgcHJlc3MgXCJSZWNhbGlicmF0ZSBTZW5zb3JcIiB0byB6ZXJvIHRoZSBiYXNlbGluZS4nLFxuICAgIGFjdGlvbkhpbnQ6ICdUcnkgcHJlc3NpbmcgXCJSZWNhbGlicmF0ZSBTZW5zb3JcIiBiZWxvdyB0byBjbGVhciB0aGUgZGVtbyBkcmlmdC4nLFxuICAgIHRhcmdldFNlbGVjdG9yOiAnI2J0bi1yZWNhbGlicmF0ZScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3R1dF92ZXJpZnknLFxuICAgIHRpdGxlOiAnNCAvIDQgXHUyMDE0IExvY2sgSW4gJiBVbmxvY2sgRGF0YWJhc2UnLFxuICAgIGJvZHk6ICdPbmNlIHlvdXIgRml0IFNjb3JlIHJlYWNoZXMgODglIG9yIGhpZ2hlciAoYW5kIHRoZSBzZW5zb3IgaXMgY2FsaWJyYXRlZCksIHByZXNzIFwiVmVyaWZ5ICYgTG9jayBNb2RlbFwiIHRvIGxvZyB5b3VyIGRpc2NvdmVyeSBpbiB0aGUgRXhvcGxhbmV0IERhdGFiYXNlIScsXG4gICAgYWN0aW9uSGludDogJ1ByZXNzIFwiU3RhcnQgTGFiXCIgdG8gYmVnaW4gU3RhZ2UgMS4nLFxuICAgIHRhcmdldFNlbGVjdG9yOiAnI2J0bi12ZXJpZnknLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgeyBBQlNPUlBUSU9OX0JBTkRTLCBjb21wdXRlTW9kZWxEZXB0aCB9IGZyb20gJy4uL2RhdGEvc2NpZW5jZURhdGEnO1xuaW1wb3J0IHR5cGUgeyBBdG1vc3BoZXJlUGFyYW1zLCBJbnRlcmlvck1vZGVsSWQsIFNjcmVlblN0YXRlLCBTdGFnZUNvbmZpZyB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBSZW5kZXJDb250ZXh0U3RhdGUge1xuICBzY3JlZW46IFNjcmVlblN0YXRlO1xuICB0aW1lOiBudW1iZXI7XG4gIHN0YWdlOiBTdGFnZUNvbmZpZztcbiAgcGFyYW1zOiBBdG1vc3BoZXJlUGFyYW1zO1xuICBzZWxlY3RlZE1vZGVsOiBJbnRlcmlvck1vZGVsSWQ7XG4gIHNlbnNvckRyaWZ0UHBtOiBudW1iZXI7XG4gIGZpdFBlcmNlbnQ6IG51bWJlcjtcbiAgY2FsaWJyYXRpb25GbGFzaDogbnVtYmVyOyAvLyAwLi4xIGRlY2F5cyBhZnRlciByZWNhbGlicmF0ZVxuICBsb2NrRmxhc2g6IG51bWJlcjsgICAgICAgIC8vIDAuLjEgZGVjYXlzIGFmdGVyIHN0YWdlIHVubG9ja1xufVxuXG5pbnRlcmZhY2UgU3RhciB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBTcGVjdHJ1bVZpc3VhbGl6ZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgd2lkdGggPSA4MDA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gNTAwO1xuICBwcml2YXRlIGRwciA9IDE7XG4gIHByaXZhdGUgc3RhcnM6IFN0YXJbXSA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjb250ZXh0ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjb250ZXh0KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBpbml0aWFsaXplIDJEIGNhbnZhcyBjb250ZXh0Jyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY29udGV4dDtcblxuICAgIC8vIERldGVybWluaXN0aWMgc3RhcmZpZWxkXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2NDsgaSsrKSB7XG4gICAgICBjb25zdCBzMSA9IE1hdGguc2luKGkgKiAxMi45ODk4ICsgNC4xNDE0KSAqIDQzNzU4LjU0NTM7XG4gICAgICBjb25zdCBzMiA9IE1hdGguc2luKGkgKiA3OC4yMzMgKyAxLjYxOCkgKiA0Mzc1OC41NDUzO1xuICAgICAgdGhpcy5zdGFycy5wdXNoKHtcbiAgICAgICAgeDogczEgLSBNYXRoLmZsb29yKHMxKSxcbiAgICAgICAgeTogczIgLSBNYXRoLmZsb29yKHMyKSxcbiAgICAgICAgcjogMC43ICsgKGkgJSAzKSAqIDAuNTUsXG4gICAgICAgIHBoYXNlOiBpICogMS4xLFxuICAgICAgICBzcGVlZDogMC42ICsgKGkgJSA1KSAqIDAuMjUsXG4gICAgICB9KTtcbiAgICB9XG4gICAgdGhpcy5yZXNpemUoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGlmIChyZWN0LndpZHRoIDw9IDAgfHwgcmVjdC5oZWlnaHQgPD0gMCkgcmV0dXJuO1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IE1hdGgubWF4KDI2MCwgTWF0aC5mbG9vcihyZWN0LndpZHRoKSk7XG4gICAgdGhpcy5oZWlnaHQgPSBNYXRoLm1heCgyMjAsIE1hdGguZmxvb3IocmVjdC5oZWlnaHQpKTtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGguZmxvb3IodGhpcy53aWR0aCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLmZsb29yKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY3R4LnNldFRyYW5zZm9ybSh0aGlzLmRwciwgMCwgMCwgdGhpcy5kcHIsIDAsIDApO1xuICB9XG5cbiAgcHVibGljIHJlbmRlcihzdGF0ZTogUmVuZGVyQ29udGV4dFN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgdyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuaGVpZ2h0O1xuXG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIERlZXAgYWJ5c3NhbCB0ZWFsLW5hdnkgYmFja2Ryb3BcbiAgICBjb25zdCBiZ0dyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgMCwgMCwgaCk7XG4gICAgYmdHcmFkLmFkZENvbG9yU3RvcCgwLCAnIzA0MTIxYicpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMC41NSwgJyMwNjFjMjknKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDEsICcjMDQxNDFmJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJnR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICB0aGlzLmRyYXdTdGFyZmllbGQoY3R4LCB3LCBoLCBzdGF0ZS50aW1lKTtcblxuICAgIGlmIChzdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMucmVuZGVyVGl0bGVTY2VuZShjdHgsIHcsIGgsIHN0YXRlLnRpbWUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgMzQwIHx8IHcgPCA0ODA7XG4gICAgY29uc3Qgc3BsaXRZID0gTWF0aC5mbG9vcihoICogKGNvbXBhY3QgPyAwLjY0IDogMC42MikpO1xuXG4gICAgdGhpcy5yZW5kZXJPc2NpbGxvc2NvcGUoY3R4LCAwLCAwLCB3LCBzcGxpdFksIHN0YXRlLCBjb21wYWN0KTtcbiAgICB0aGlzLnJlbmRlclBsYW5ldFNlY3Rpb24oY3R4LCAwLCBzcGxpdFksIHcsIGggLSBzcGxpdFksIHN0YXRlLCBjb21wYWN0KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N0YXJmaWVsZChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgdzogbnVtYmVyLCBoOiBudW1iZXIsIHRpbWU6IG51bWJlcik6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3RhcnMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gMC4yMiArIDAuMzUgKiAoMC41ICsgMC41ICogTWF0aC5zaW4odGltZSAqIHMuc3BlZWQgKyBzLnBoYXNlKSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMTcwLCAyMzgsIDI1NSwgJHthbHBoYS50b0ZpeGVkKDMpfSlgO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzLnggKiB3LCBzLnkgKiBoLCBzLnIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRpdGxlU2NlbmUoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHc6IG51bWJlciwgaDogbnVtYmVyLCB0aW1lOiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBBdG1vc3BoZXJpYyBnbG93IGJlaGluZCBwbGFuZXRcbiAgICBjb25zdCBjeCA9IHcgKiAwLjU7XG4gICAgY29uc3QgY3kgPSBoICogMC40NjtcbiAgICBjb25zdCByYWRpdXMgPSBNYXRoLm1pbih3LCBoKSAqIDAuMjY7XG5cbiAgICAvLyBBbmltYXRlZCBpbmZyYXJlZCB3YXZlcyBzd2VlcGluZyBhY3Jvc3MgYmFja2dyb3VuZFxuICAgIGN0eC5zYXZlKCk7XG4gICAgZm9yIChsZXQgd2F2ZSA9IDA7IHdhdmUgPCAzOyB3YXZlKyspIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGNvbnN0IGJhc2VZID0gaCAqICgwLjY4ICsgd2F2ZSAqIDAuMDgpO1xuICAgICAgY29uc3QgY29sb3IgPSB3YXZlID09PSAwID8gJ3JnYmEoMzQsIDIzMCwgMjU1LCAwLjI4KScgOiB3YXZlID09PSAxID8gJ3JnYmEoMjU1LCA3NywgMTU4LCAwLjIyKScgOiAncmdiYSgyNTUsIDE3MSwgNDYsIDAuMTgpJztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IHdhdmUgPT09IDAgPyAyLjQgOiAxLjY7XG4gICAgICBmb3IgKGxldCB4ID0gMDsgeCA8PSB3OyB4ICs9IDYpIHtcbiAgICAgICAgY29uc3QgbnggPSB4IC8gdztcbiAgICAgICAgY29uc3QgeSA9XG4gICAgICAgICAgYmFzZVkgLVxuICAgICAgICAgIE1hdGguc2luKG54ICogMTAgKyB0aW1lICogKDAuOCArIHdhdmUgKiAwLjI1KSArIHdhdmUpICogMTQgLVxuICAgICAgICAgIE1hdGguZXhwKC1NYXRoLnBvdygobnggLSAwLjMyKSAvIDAuMDYsIDIpKSAqICh3YXZlID09PSAxID8gNDggOiAyMikgLVxuICAgICAgICAgIE1hdGguZXhwKC1NYXRoLnBvdygobnggLSAwLjcyKSAvIDAuMDUsIDIpKSAqICh3YXZlID09PSAyID8gNTIgOiAxOCk7XG4gICAgICAgIGlmICh4ID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBHbG93aW5nIEsyLTE4YiBwbGFuZXQgc2lsaG91ZXR0ZSAmIG9jZWFuIGhvcml6b25cbiAgICBjb25zdCBoYWxvID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCBjeSwgcmFkaXVzICogMC44NSwgY3gsIGN5LCByYWRpdXMgKiAxLjQ4KTtcbiAgICBoYWxvLmFkZENvbG9yU3RvcCgwLCAncmdiYSgzNCwgMjMwLCAyNTUsIDAuNDIpJyk7XG4gICAgaGFsby5hZGRDb2xvclN0b3AoMC41LCAncmdiYSgxNiwgMTUyLCAxODQsIDAuMTYpJyk7XG4gICAgaGFsby5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNCwgMTgsIDI3LCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBoYWxvO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgcmFkaXVzICogMS40OCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBQbGFuZXQgYm9keVxuICAgIGNvbnN0IGJvZHlHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4IC0gcmFkaXVzICogMC4zLCBjeSAtIHJhZGl1cyAqIDAuMywgcmFkaXVzICogMC4xLCBjeCwgY3ksIHJhZGl1cyk7XG4gICAgYm9keUdyYWQuYWRkQ29sb3JTdG9wKDAsICcjMWJkNGViJyk7XG4gICAgYm9keUdyYWQuYWRkQ29sb3JTdG9wKDAuNDUsICcjMGI1ZDc4Jyk7XG4gICAgYm9keUdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMDQxZjMwJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJvZHlHcmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgcmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIEFuaW1hdGVkIGh5ZHJvZ2VuIGNsb3VkIHJpYmJvbnMgY2xpcHBlZCB0byBzcGhlcmVcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgcmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmNsaXAoKTtcbiAgICBmb3IgKGxldCBpID0gLTM7IGkgPD0gMzsgaSsrKSB7XG4gICAgICBjb25zdCB5T2ZmID0gY3kgKyBpICogcmFkaXVzICogMC4yNDtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGkgJSAyID09PSAwID8gJ3JnYmEoMTMwLCAyNDUsIDI1NSwgMC4xOCknIDogJ3JnYmEoMzQsIDIzMCwgMjU1LCAwLjEyKSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gcmFkaXVzICogMC4wOTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IHggPSBjeCAtIHJhZGl1czsgeCA8PSBjeCArIHJhZGl1czsgeCArPSA4KSB7XG4gICAgICAgIGNvbnN0IHkgPSB5T2ZmICsgTWF0aC5zaW4oeCAqIDAuMDMgKyB0aW1lICogMC45ICsgaSkgKiA2O1xuICAgICAgICBpZiAoeCA9PT0gY3ggLSByYWRpdXMpIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICAgIH1cbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIENyaXNwIHJpbSBoaWdobGlnaHRcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMTAsIDI0NCwgMjU1LCAwLjY1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCByYWRpdXMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlck9zY2lsbG9zY29wZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBveDogbnVtYmVyLFxuICAgIG95OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICBzdGF0ZTogUmVuZGVyQ29udGV4dFN0YXRlLFxuICAgIGNvbXBhY3Q6IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHBhZEwgPSBjb21wYWN0ID8gNDQgOiA1ODtcbiAgICBjb25zdCBwYWRSID0gY29tcGFjdCA/IDE0IDogMjI7XG4gICAgY29uc3QgcGFkVCA9IGNvbXBhY3QgPyAzMCA6IDM4O1xuICAgIGNvbnN0IHBhZEIgPSBjb21wYWN0ID8gMjYgOiAzNDtcblxuICAgIGNvbnN0IHBsb3RYID0gb3ggKyBwYWRMO1xuICAgIGNvbnN0IHBsb3RZID0gb3kgKyBwYWRUO1xuICAgIGNvbnN0IHBsb3RXID0gTWF0aC5tYXgoMTIwLCB3IC0gcGFkTCAtIHBhZFIpO1xuICAgIGNvbnN0IHBsb3RIID0gTWF0aC5tYXgoODAsIGggLSBwYWRUIC0gcGFkQik7XG5cbiAgICBjb25zdCBbbWluV2wsIG1heFdsXSA9IHN0YXRlLnN0YWdlLndhdmVsZW5ndGhSYW5nZTtcbiAgICBjb25zdCBtaW5EZXB0aCA9IDI4ODA7XG4gICAgY29uc3QgbWF4RGVwdGggPSAzMTgwO1xuXG4gICAgY29uc3QgbWFwWCA9ICh3bDogbnVtYmVyKSA9PiBwbG90WCArICgod2wgLSBtaW5XbCkgLyAobWF4V2wgLSBtaW5XbCkpICogcGxvdFc7XG4gICAgY29uc3QgbWFwWSA9IChkZXB0aDogbnVtYmVyKSA9PlxuICAgICAgcGxvdFkgKyBwbG90SCAtICgoZGVwdGggLSBtaW5EZXB0aCkgLyAobWF4RGVwdGggLSBtaW5EZXB0aCkpICogcGxvdEg7XG5cbiAgICAvLyBTdWJ0bGUgb3NjaWxsb3Njb3BlIGZyYW1lIHBsYXRlXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDYsIDI4LCA0MiwgMC44MiknO1xuICAgIGN0eC5maWxsUmVjdChwbG90WCwgcGxvdFksIHBsb3RXLCBwbG90SCk7XG5cbiAgICAvLyBJbnN0cnVtZW50IHpvbmUgc2hhZGluZyAoTklSSVNTIDw9IDIuOCB1bSwgTklSU3BlYyA+IDIuOCB1bSlcbiAgICBpZiAobWluV2wgPCAyLjggJiYgbWF4V2wgPiAyLjgpIHtcbiAgICAgIGNvbnN0IHNwbGl0WCA9IG1hcFgoMi44KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgzNCwgMjMwLCAyNTUsIDAuMDQpJztcbiAgICAgIGN0eC5maWxsUmVjdChwbG90WCwgcGxvdFksIHNwbGl0WCAtIHBsb3RYLCBwbG90SCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCAxNzEsIDQ2LCAwLjA0KSc7XG4gICAgICBjdHguZmlsbFJlY3Qoc3BsaXRYLCBwbG90WSwgcGxvdFggKyBwbG90VyAtIHNwbGl0WCwgcGxvdEgpO1xuXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMzAsIDIyMCwgMjQwLCAwLjM1KSc7XG4gICAgICBjdHguc2V0TGluZURhc2goWzQsIDRdKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oc3BsaXRYLCBwbG90WSk7XG4gICAgICBjdHgubGluZVRvKHNwbGl0WCwgcGxvdFkgKyBwbG90SCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgIH1cblxuICAgIC8vIEFic29ycHRpb24gYmFuZCB2ZXJ0aWNhbCBoaWdobGlnaHRzXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZm9udCA9IGA2MDAgJHtjb21wYWN0ID8gOSA6IDEwfXB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGZvciAoY29uc3QgYmFuZCBvZiBBQlNPUlBUSU9OX0JBTkRTKSB7XG4gICAgICBpZiAoYmFuZC5jZW50ZXIgPCBtaW5XbCArIDAuMDUgfHwgYmFuZC5jZW50ZXIgPiBtYXhXbCAtIDAuMDUpIGNvbnRpbnVlO1xuICAgICAgaWYgKGJhbmQubWluU3RhZ2UgPiBzdGF0ZS5zdGFnZS5pZCAmJiBiYW5kLm1vbGVjdWxlICE9PSAnQ0g0JykgY29udGludWU7XG4gICAgICBjb25zdCBieDEgPSBtYXBYKGJhbmQuY2VudGVyIC0gYmFuZC53aWR0aCAqIDAuNSk7XG4gICAgICBjb25zdCBieDIgPSBtYXBYKGJhbmQuY2VudGVyICsgYmFuZC53aWR0aCAqIDAuNSk7XG4gICAgICBjb25zdCBieCA9IG1hcFgoYmFuZC5jZW50ZXIpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gYCR7YmFuZC5jb2xvcn0xOGA7XG4gICAgICBjdHguZmlsbFJlY3QoYngxLCBwbG90WSwgTWF0aC5tYXgoNCwgYngyIC0gYngxKSwgcGxvdEgpO1xuXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgJHtiYW5kLmNvbG9yfTQ0YDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhieCwgcGxvdFkpO1xuICAgICAgY3R4LmxpbmVUbyhieCwgcGxvdFkgKyBwbG90SCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIExhYmVsIHBpbGwgYXQgdG9wIG9mIGJhbmRcbiAgICAgIGNvbnN0IHNob3J0TGFiZWwgPSBjb21wYWN0ID8gYmFuZC5tb2xlY3VsZSA6IGJhbmQubGFiZWw7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYmFuZC5jb2xvcjtcbiAgICAgIGN0eC5maWxsVGV4dChzaG9ydExhYmVsLCBieCwgcGxvdFkgKyAoY29tcGFjdCA/IDExIDogMTMpKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIEdyaWQgbGluZXNcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg3MiwgMTcwLCAyMDAsIDAuMTQpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjb25zdCB5VGlja3MgPSBbMjkwMCwgMjk1MCwgMzAwMCwgMzA1MCwgMzEwMF07XG4gICAgY3R4LmZvbnQgPSBgJHtjb21wYWN0ID8gOSA6IDEwfXB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjN2JiNGM3JztcbiAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgZm9yIChjb25zdCB5dCBvZiB5VGlja3MpIHtcbiAgICAgIGNvbnN0IHB5ID0gbWFwWSh5dCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHBsb3RYLCBweSk7XG4gICAgICBjdHgubGluZVRvKHBsb3RYICsgcGxvdFcsIHB5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsVGV4dChgJHt5dH1gLCBwbG90WCAtIDYsIHB5KTtcbiAgICB9XG5cbiAgICAvLyBYIHRpY2tzXG4gICAgY29uc3Qgc3RlcFdsID0gbWF4V2wgLSBtaW5XbCA+IDMgPyAwLjUgOiAwLjQ7XG4gICAgY29uc3QgZmlyc3RUaWNrID0gTWF0aC5jZWlsKG1pbldsIC8gc3RlcFdsKSAqIHN0ZXBXbDtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgIGZvciAobGV0IHdsID0gZmlyc3RUaWNrOyB3bCA8PSBtYXhXbCArIDAuMDAxOyB3bCArPSBzdGVwV2wpIHtcbiAgICAgIGNvbnN0IHB4ID0gbWFwWCh3bCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHB4LCBwbG90WSk7XG4gICAgICBjdHgubGluZVRvKHB4LCBwbG90WSArIHBsb3RIKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsVGV4dChgJHt3bC50b0ZpeGVkKDEpfVx1MDBCNW1gLCBweCwgcGxvdFkgKyBwbG90SCArIDUpO1xuICAgIH1cblxuICAgIC8vIEF4aXMgdGl0bGVzICYgaW5zdHJ1bWVudCBiYW5uZXJcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAxMCA6IDEyfXB4IFwiQ2hha3JhUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjYzhmNWZmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgICBjb25zdCBoZWFkZXJUaXRsZSA9IGNvbXBhY3RcbiAgICAgID8gYEpXU1QgU1BFQ1RSVU0gKHBwbSlgXG4gICAgICA6IGBKV1NUIFRSQU5TTUlTU0lPTiBTUEVDVFJVTSAvLyAke3N0YXRlLnN0YWdlLmluc3RydW1lbnRMYWJlbC50b1VwcGVyQ2FzZSgpfWA7XG4gICAgY3R4LmZpbGxUZXh0KGhlYWRlclRpdGxlLCBwbG90WCwgb3kgKyA5KTtcblxuICAgIC8vIERyaWZ0IG9yIE5vbWluYWwgc3RhdHVzIGJhZGdlIG9uIHRvcC1yaWdodCBvZiBwbG90XG4gICAgY29uc3QgaGFzRHJpZnQgPSBNYXRoLmFicyhzdGF0ZS5zZW5zb3JEcmlmdFBwbSkgPiA0O1xuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC5maWxsU3R5bGUgPSBoYXNEcmlmdCA/ICcjZmZhYjJlJyA6ICcjNGVmMmE4JztcbiAgICBjb25zdCBzdGF0dXNMYWJlbCA9IGhhc0RyaWZ0XG4gICAgICA/IGBcdTI2QTAgRFJJRlQgJHtzdGF0ZS5zZW5zb3JEcmlmdFBwbSA+IDAgPyAnKycgOiAnJ30ke01hdGgucm91bmQoc3RhdGUuc2Vuc29yRHJpZnRQcG0pfWBcbiAgICAgIDogY29tcGFjdFxuICAgICAgICA/ICdcdTI1Q0YgQ0FMSUJSQVRFRCdcbiAgICAgICAgOiAnXHUyNUNGIEJBU0VMSU5FIENBTElCUkFURUQnO1xuICAgIGN0eC5maWxsVGV4dChzdGF0dXNMYWJlbCwgcGxvdFggKyBwbG90Vywgb3kgKyA5KTtcblxuICAgIC8vIFZlcnRpY2FsIFktYXhpcyB1bml0IGxhYmVsIChkZXNrdG9wL3dpZGUgdmlld3BvcnRzIG9ubHkgc28gaXQgbmV2ZXIgb3ZlcmxhcHMgdGlja3MpXG4gICAgaWYgKCFjb21wYWN0KSB7XG4gICAgICBjdHgudHJhbnNsYXRlKG94ICsgMTIsIHBsb3RZICsgcGxvdEggKiAwLjUpO1xuICAgICAgY3R4LnJvdGF0ZSgtTWF0aC5QSSAvIDIpO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjN2JiNGM3JztcbiAgICAgIGN0eC5mb250ID0gYDYwMCAxMHB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgICBjdHguZmlsbFRleHQoJ1RSQU5TSVQgREVQVEggKHBwbSknLCAwLCAwKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIENsaXAgdG8gcGxvdCBhcmVhIGZvciBjdXJ2ZXMgYW5kIG9ic2VydmF0aW9uc1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5yZWN0KHBsb3RYLCBwbG90WSwgcGxvdFcsIHBsb3RIKTtcbiAgICBjdHguY2xpcCgpO1xuXG4gICAgLy8gTW9kZWwgY3VydmUgY29sb3IgYnkgc2VsZWN0ZWQgaW50ZXJpb3JcbiAgICBjb25zdCBtb2RlbENvbG9yID1cbiAgICAgIHN0YXRlLnNlbGVjdGVkTW9kZWwgPT09ICdoeWNlYW4nXG4gICAgICAgID8gJyMyMmU2ZmYnXG4gICAgICAgIDogc3RhdGUuc2VsZWN0ZWRNb2RlbCA9PT0gJ21hZ21hJ1xuICAgICAgICAgID8gJyNmZjdkM2InXG4gICAgICAgICAgOiAnI2I0OGJmZic7XG5cbiAgICAvLyBTYW1wbGUgbGl2ZSBtb2RlbCBjdXJ2ZVxuICAgIGNvbnN0IHNhbXBsZXMgPSAxNDA7XG4gICAgY29uc3QgcHRzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+ID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc2FtcGxlczsgaSsrKSB7XG4gICAgICBjb25zdCB3bCA9IG1pbldsICsgKGkgLyBzYW1wbGVzKSAqIChtYXhXbCAtIG1pbldsKTtcbiAgICAgIGNvbnN0IGQgPSBjb21wdXRlTW9kZWxEZXB0aCh3bCwgc3RhdGUucGFyYW1zLCBzdGF0ZS5zZWxlY3RlZE1vZGVsKTtcbiAgICAgIHB0cy5wdXNoKHsgeDogbWFwWCh3bCksIHk6IG1hcFkoZCkgfSk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGFyZWEgZmlsbCB1bmRlciBtb2RlbCBjdXJ2ZVxuICAgIGNvbnN0IGFyZWFHcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIHBsb3RZLCAwLCBwbG90WSArIHBsb3RIKTtcbiAgICBhcmVhR3JhZC5hZGRDb2xvclN0b3AoMCwgYCR7bW9kZWxDb2xvcn0zM2ApO1xuICAgIGFyZWFHcmFkLmFkZENvbG9yU3RvcCgxLCBgJHttb2RlbENvbG9yfTAyYCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGFyZWFHcmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHB0c1swXS54LCBwbG90WSArIHBsb3RIKTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgcHRzKSBjdHgubGluZVRvKHAueCwgcC55KTtcbiAgICBjdHgubGluZVRvKHB0c1twdHMubGVuZ3RoIC0gMV0ueCwgcGxvdFkgKyBwbG90SCk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBSZXNpZHVhbCBjb25uZWN0b3JzIGJldHdlZW4gb2JzZXJ2ZWQgcG9pbnRzIGFuZCBtb2RlbCBjdXJ2ZVxuICAgIGZvciAoY29uc3Qgb2JzIG9mIHN0YXRlLnN0YWdlLm9ic2VydmF0aW9ucykge1xuICAgICAgY29uc3QgcHggPSBtYXBYKG9icy53YXZlbGVuZ3RoKTtcbiAgICAgIGNvbnN0IG9ic1kgPSBtYXBZKG9icy5kZXB0aCArIHN0YXRlLnNlbnNvckRyaWZ0UHBtKTtcbiAgICAgIGNvbnN0IG1vZFkgPSBtYXBZKGNvbXB1dGVNb2RlbERlcHRoKG9icy53YXZlbGVuZ3RoLCBzdGF0ZS5wYXJhbXMsIHN0YXRlLnNlbGVjdGVkTW9kZWwpKTtcbiAgICAgIGNvbnN0IGVyclB4ID0gTWF0aC5hYnMob2JzWSAtIG1vZFkpO1xuICAgICAgY29uc3QgZ29vZCA9IGVyclB4IDwgMTQ7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBnb29kID8gJ3JnYmEoNzgsIDI0MiwgMTY4LCAwLjQ1KScgOiAncmdiYSgyNTUsIDExMCwgMTQwLCAwLjQ1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocHgsIG9ic1kpO1xuICAgICAgY3R4LmxpbmVUbyhweCwgbW9kWSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gR2xvd2luZyBsaXZlIG1vZGVsIGN1cnZlXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gbW9kZWxDb2xvcjtcbiAgICBjdHgubGluZVdpZHRoID0gMi42O1xuICAgIGN0eC5zaGFkb3dDb2xvciA9IG1vZGVsQ29sb3I7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAxMDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHB0c1tpXS54LCBwdHNbaV0ueSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8ocHRzW2ldLngsIHB0c1tpXS55KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcblxuICAgIC8vIEFuaW1hdGVkIG9zY2lsbG9zY29wZSBzY2FubGluZVxuICAgIGNvbnN0IHNjYW5YID0gcGxvdFggKyAoKHN0YXRlLnRpbWUgKiAwLjE2KSAlIDEpICogcGxvdFc7XG4gICAgY29uc3Qgc2NhbkdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoc2NhblggLSAyOCwgMCwgc2NhblggKyA0LCAwKTtcbiAgICBzY2FuR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMzQsIDIzMCwgMjU1LCAwKScpO1xuICAgIHNjYW5HcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgzNCwgMjMwLCAyNTUsIDAuMTYpJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHNjYW5HcmFkO1xuICAgIGN0eC5maWxsUmVjdChzY2FuWCAtIDI4LCBwbG90WSwgMzIsIHBsb3RIKTtcblxuICAgIC8vIENhbGlicmF0aW9uIHN3ZWVwIGZsYXNoXG4gICAgaWYgKHN0YXRlLmNhbGlicmF0aW9uRmxhc2ggPiAwLjAxKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoNzgsIDI0MiwgMTY4LCAkeyhzdGF0ZS5jYWxpYnJhdGlvbkZsYXNoICogMC4yNSkudG9GaXhlZCgzKX0pYDtcbiAgICAgIGN0eC5maWxsUmVjdChwbG90WCwgcGxvdFksIHBsb3RXLCBwbG90SCk7XG4gICAgfVxuXG4gICAgLy8gSldTVCBPYnNlcnZlZCBEYXRhIFBvaW50cyB3aXRoIGVycm9yIGJhcnNcbiAgICBmb3IgKGNvbnN0IG9icyBvZiBzdGF0ZS5zdGFnZS5vYnNlcnZhdGlvbnMpIHtcbiAgICAgIGNvbnN0IHB4ID0gbWFwWChvYnMud2F2ZWxlbmd0aCk7XG4gICAgICBjb25zdCBweSA9IG1hcFkob2JzLmRlcHRoICsgc3RhdGUuc2Vuc29yRHJpZnRQcG0pO1xuICAgICAgY29uc3QgcHlUb3AgPSBtYXBZKG9icy5kZXB0aCArIHN0YXRlLnNlbnNvckRyaWZ0UHBtICsgb2JzLmVycm9yKTtcbiAgICAgIGNvbnN0IHB5Qm90ID0gbWFwWShvYnMuZGVwdGggKyBzdGF0ZS5zZW5zb3JEcmlmdFBwbSAtIG9icy5lcnJvcik7XG5cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGhhc0RyaWZ0ID8gJ3JnYmEoMjU1LCAxODUsIDc2LCAwLjc4KScgOiAncmdiYSgyMTgsIDI0OCwgMjU1LCAwLjcyKSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS40O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhweCwgcHlUb3ApO1xuICAgICAgY3R4LmxpbmVUbyhweCwgcHlCb3QpO1xuICAgICAgY3R4Lm1vdmVUbyhweCAtIDMsIHB5VG9wKTtcbiAgICAgIGN0eC5saW5lVG8ocHggKyAzLCBweVRvcCk7XG4gICAgICBjdHgubW92ZVRvKHB4IC0gMywgcHlCb3QpO1xuICAgICAgY3R4LmxpbmVUbyhweCArIDMsIHB5Qm90KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9IGhhc0RyaWZ0ID8gJyNmZmJlNGYnIDogJyNmZmZmZmYnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhweCwgcHksIGNvbXBhY3QgPyAzLjIgOiA0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzA0MTQxZic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gQ3Jpc3Agb3V0ZXIgYm9yZGVyXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gaGFzRHJpZnQgPyAncmdiYSgyNTUsIDE3MSwgNDYsIDAuNzUpJyA6ICdyZ2JhKDU2LCAxOTgsIDIyNCwgMC40NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY3R4LnN0cm9rZVJlY3QocGxvdFgsIHBsb3RZLCBwbG90VywgcGxvdEgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJQbGFuZXRTZWN0aW9uKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIG94OiBudW1iZXIsXG4gICAgb3k6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIHN0YXRlOiBSZW5kZXJDb250ZXh0U3RhdGUsXG4gICAgY29tcGFjdDogYm9vbGVhbixcbiAgKTogdm9pZCB7XG4gICAgLy8gRGl2aWRlciBsaW5lXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE5OCwgMjI0LCAwLjI4KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ob3ggKyAxNCwgb3kgKyAyKTtcbiAgICBjdHgubGluZVRvKG94ICsgdyAtIDE0LCBveSArIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGNvbnN0IGN5ID0gb3kgKyBoICogMC41NDtcbiAgICBjb25zdCBwbGFuZXRYID0gb3ggKyB3ICogKGNvbXBhY3QgPyAwLjM5IDogMC40OCk7XG4gICAgY29uc3QgcmFkaXVzID0gTWF0aC5tYXgoMjgsIE1hdGgubWluKGggKiAwLjM0LCB3ICogMC4xMzUpKTtcblxuICAgIC8vIExlZnQ6IFJlZCBkd2FyZiBzdGFyIEsyLTE4ICYgaG9yaXpvbnRhbCBpbmZyYXJlZCBsaWdodCByYXlzXG4gICAgY29uc3Qgc3RhclggPSBveCArIE1hdGgubWF4KDIwLCB3ICogMC4wOCk7XG4gICAgY29uc3Qgc3RhclIgPSByYWRpdXMgKiAwLjYyO1xuICAgIGNvbnN0IHN0YXJHbG93ID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHN0YXJYLCBjeSwgc3RhclIgKiAwLjIsIHN0YXJYLCBjeSwgc3RhclIgKiAyLjEpO1xuICAgIHN0YXJHbG93LmFkZENvbG9yU3RvcCgwLCAnI2ZmZDRhMycpO1xuICAgIHN0YXJHbG93LmFkZENvbG9yU3RvcCgwLjM1LCAnI2ZmNmQzYicpO1xuICAgIHN0YXJHbG93LmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsIDcwLCAzMCwgMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gc3Rhckdsb3c7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoc3RhclgsIGN5LCBzdGFyUiAqIDIuMSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBBbmltYXRlZCBzdGFybGlnaHQgcmF5cyBncmF6aW5nIGF0bW9zcGhlcmUgbGltYlxuICAgIGN0eC5zYXZlKCk7XG4gICAgZm9yIChsZXQgaSA9IC0yOyBpIDw9IDI7IGkrKykge1xuICAgICAgY29uc3QgcmF5WSA9IGN5ICsgaSAqIHJhZGl1cyAqIDAuNDQ7XG4gICAgICBjb25zdCBpc0xpbWIgPSBNYXRoLmFicyhpKSA9PT0gMjtcbiAgICAgIGNvbnN0IHJheUdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoc3RhclggKyBzdGFyUiAqIDAuNiwgcmF5WSwgcGxhbmV0WCArIHJhZGl1cyAqIDEuNjUsIHJheVkpO1xuICAgICAgcmF5R3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAxNzgsIDExMCwgMC41NSknKTtcbiAgICAgIHJheUdyYWQuYWRkQ29sb3JTdG9wKDAuNTUsIGlzTGltYiA/ICdyZ2JhKDM0LCAyMzAsIDI1NSwgMC41KScgOiAncmdiYSgyNTUsIDE0MCwgODAsIDAuMTgpJyk7XG4gICAgICByYXlHcmFkLmFkZENvbG9yU3RvcCgxLCBpc0xpbWIgPyAncmdiYSgyNTUsIDc3LCAxNTgsIDAuMDgpJyA6ICdyZ2JhKDQsIDIwLCAzMSwgMCknKTtcblxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gcmF5R3JhZDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSBpc0xpbWIgPyAyIDogMS4yO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhzdGFyWCArIHN0YXJSICogMC41LCByYXlZKTtcbiAgICAgIGN0eC5saW5lVG8oaXNMaW1iID8gcGxhbmV0WCArIHJhZGl1cyAqIDEuNjUgOiBwbGFuZXRYIC0gcmFkaXVzICogMC44LCByYXlZKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gTW92aW5nIHBob3RvbiBwdWxzZSBhbG9uZyBncmF6aW5nIHJheXNcbiAgICAgIGlmIChpc0xpbWIpIHtcbiAgICAgICAgY29uc3QgdCA9IChzdGF0ZS50aW1lICogMC41NSArIChpID4gMCA/IDAuNSA6IDApKSAlIDE7XG4gICAgICAgIGNvbnN0IHB4ID0gc3RhclggKyBzdGFyUiAqIDAuNiArIHQgKiAocGxhbmV0WCArIHJhZGl1cyAqIDEuNSAtIChzdGFyWCArIHN0YXJSICogMC42KSk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSB0ID4gMC41NSA/ICcjZmY0ZDllJyA6ICcjZmZjZjg3JztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHB4LCByYXlZLCAyLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIE91dGVyIEgyIGF0bW9zcGhlcmUgaGFsbyAoZXhwYW5kcyBzbGlnaHRseSB3aXRoIHRlbXApXG4gICAgY29uc3QgdGVtcFNjYWxlID0gMSArICgoc3RhdGUucGFyYW1zLnRlbXAgLSAyNTApIC8gOTUwKSAqIDAuMTY7XG4gICAgY29uc3QgYXRtb1IgPSByYWRpdXMgKiAxLjI4ICogdGVtcFNjYWxlO1xuICAgIGNvbnN0IGF0bW9HcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHBsYW5ldFgsIGN5LCByYWRpdXMgKiAwLjksIHBsYW5ldFgsIGN5LCBhdG1vUik7XG4gICAgaWYgKHN0YXRlLnNlbGVjdGVkTW9kZWwgPT09ICdoeWNlYW4nKSB7XG4gICAgICBhdG1vR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMzQsIDIzMCwgMjU1LCAwLjUyKScpO1xuICAgICAgYXRtb0dyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDM0LCAyMzAsIDI1NSwgMCknKTtcbiAgICB9IGVsc2UgaWYgKHN0YXRlLnNlbGVjdGVkTW9kZWwgPT09ICdtYWdtYScpIHtcbiAgICAgIGF0bW9HcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDEzMCwgNjAsIDAuNTQpJyk7XG4gICAgICBhdG1vR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LCA5MCwgNDAsIDApJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGF0bW9HcmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgxNjgsIDEyNSwgMjU1LCAwLjU1KScpO1xuICAgICAgYXRtb0dyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDEzMCwgOTAsIDIzNSwgMCknKTtcbiAgICB9XG4gICAgY3R4LmZpbGxTdHlsZSA9IGF0bW9HcmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHBsYW5ldFgsIGN5LCBhdG1vUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBQbGFuZXQgQ3V0YXdheSBJbnRlcmlvclxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMocGxhbmV0WCwgY3ksIHJhZGl1cywgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICBpZiAoc3RhdGUuc2VsZWN0ZWRNb2RlbCA9PT0gJ2h5Y2VhbicpIHtcbiAgICAgIC8vIERlZXAgZ2xvYmFsIG9jZWFuIG91dGVyIGxheWVyXG4gICAgICBjb25zdCBvY2VhbkdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQocGxhbmV0WCwgY3ksIHJhZGl1cyAqIDAuNDUsIHBsYW5ldFgsIGN5LCByYWRpdXMpO1xuICAgICAgb2NlYW5HcmFkLmFkZENvbG9yU3RvcCgwLCAnIzBhN2Q5ZScpO1xuICAgICAgb2NlYW5HcmFkLmFkZENvbG9yU3RvcCgwLjcsICcjMGQ5ZWMyJyk7XG4gICAgICBvY2VhbkdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMjJlNmZmJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gb2NlYW5HcmFkO1xuICAgICAgY3R4LmZpbGxSZWN0KHBsYW5ldFggLSByYWRpdXMsIGN5IC0gcmFkaXVzLCByYWRpdXMgKiAyLCByYWRpdXMgKiAyKTtcblxuICAgICAgLy8gQW5pbWF0ZWQgd2F0ZXIgd2F2ZSByaW5nc1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTgwLCAyNTAsIDI1NSwgMC4zNSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGEgPSAwOyBhIDw9IE1hdGguUEkgKiAyOyBhICs9IDAuMTIpIHtcbiAgICAgICAgY29uc3QgcnIgPSByYWRpdXMgKiAwLjg4ICsgTWF0aC5zaW4oYSAqIDggKyBzdGF0ZS50aW1lICogMi41KSAqIDEuODtcbiAgICAgICAgY29uc3Qgd3ggPSBwbGFuZXRYICsgTWF0aC5jb3MoYSkgKiBycjtcbiAgICAgICAgY29uc3Qgd3kgPSBjeSArIE1hdGguc2luKGEpICogcnI7XG4gICAgICAgIGlmIChhID09PSAwKSBjdHgubW92ZVRvKHd4LCB3eSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyh3eCwgd3kpO1xuICAgICAgfVxuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBIaWdoLXByZXNzdXJlIGljZSBtYW50bGVcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzFiNDk2Yic7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHBsYW5ldFgsIGN5LCByYWRpdXMgKiAwLjYyLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBSb2NreSBzaWxpY2F0ZSBjb3JlXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM1YzRiNDMnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwbGFuZXRYLCBjeSwgcmFkaXVzICogMC4zNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9IGVsc2UgaWYgKHN0YXRlLnNlbGVjdGVkTW9kZWwgPT09ICdtYWdtYScpIHtcbiAgICAgIC8vIFNjb3JjaGluZyBtYWdtYSBvY2VhblxuICAgICAgY29uc3QgbWFnbWFHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHBsYW5ldFgsIGN5LCByYWRpdXMgKiAwLjMsIHBsYW5ldFgsIGN5LCByYWRpdXMpO1xuICAgICAgbWFnbWFHcmFkLmFkZENvbG9yU3RvcCgwLCAnI2ZmZTA3ZCcpO1xuICAgICAgbWFnbWFHcmFkLmFkZENvbG9yU3RvcCgwLjU1LCAnI2ZmNWQyZScpO1xuICAgICAgbWFnbWFHcmFkLmFkZENvbG9yU3RvcCgxLCAnIzk5MWIxYicpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IG1hZ21hR3JhZDtcbiAgICAgIGN0eC5maWxsUmVjdChwbGFuZXRYIC0gcmFkaXVzLCBjeSAtIHJhZGl1cywgcmFkaXVzICogMiwgcmFkaXVzICogMik7XG5cbiAgICAgIC8vIEFuaW1hdGVkIG1hZ21hIGNvbnZlY3Rpb24gcGx1bWVzXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDIyNiwgMTMwLCAwLjQ1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGZvciAobGV0IGsgPSAwOyBrIDwgNDsgaysrKSB7XG4gICAgICAgIGNvbnN0IGFuZyA9IHN0YXRlLnRpbWUgKiAwLjUgKyAoayAqIE1hdGguUEkpIC8gMjtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHBsYW5ldFgsIGN5LCByYWRpdXMgKiAwLjc4LCBhbmcsIGFuZyArIDAuOSk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cblxuICAgICAgLy8gU3VwZXJoZWF0ZWQgc2lsaWNhdGUgY29yZVxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjNGExZDE5JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocGxhbmV0WCwgY3ksIHJhZGl1cyAqIDAuNDQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIE1pbmktTmVwdHVuZSBkZWVwIGdhcyBlbnZlbG9wZVxuICAgICAgY29uc3QgZ2FzR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChwbGFuZXRYLCBjeSwgcmFkaXVzICogMC4yNSwgcGxhbmV0WCwgY3ksIHJhZGl1cyk7XG4gICAgICBnYXNHcmFkLmFkZENvbG9yU3RvcCgwLCAnIzJhMjI1OScpO1xuICAgICAgZ2FzR3JhZC5hZGRDb2xvclN0b3AoMC41NSwgJyM0YzNhOTQnKTtcbiAgICAgIGdhc0dyYWQuYWRkQ29sb3JTdG9wKDEsICcjOGM2ZWZmJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ2FzR3JhZDtcbiAgICAgIGN0eC5maWxsUmVjdChwbGFuZXRYIC0gcmFkaXVzLCBjeSAtIHJhZGl1cywgcmFkaXVzICogMiwgcmFkaXVzICogMik7XG5cbiAgICAgIC8vIFN3aXJsaW5nIGdhcyBiYW5kc1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjE2LCAxOTgsIDI1NSwgMC4yNiknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBmb3IgKGxldCBiID0gLTI7IGIgPD0gMjsgYisrKSB7XG4gICAgICAgIGNvbnN0IHlPZmYgPSBjeSArIGIgKiByYWRpdXMgKiAwLjI4O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGZvciAobGV0IHggPSBwbGFuZXRYIC0gcmFkaXVzOyB4IDw9IHBsYW5ldFggKyByYWRpdXM7IHggKz0gNikge1xuICAgICAgICAgIGNvbnN0IHkgPSB5T2ZmICsgTWF0aC5zaW4oeCAqIDAuMDggKyBzdGF0ZS50aW1lICogMS44ICsgYikgKiAzO1xuICAgICAgICAgIGlmICh4ID09PSBwbGFuZXRYIC0gcmFkaXVzKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICAgICAgfVxuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENvbXBhY3Qgc3VwZXJjcml0aWNhbCBjb3JlXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMxYjFhMzMnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwbGFuZXRYLCBjeSwgcmFkaXVzICogMC4zLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIEhhemUgLyBDbG91ZCBkZWNrIG92ZXJsYXkgcmluZyBjb250cm9sbGVkIGJ5IEhhemUgc2xpZGVyXG4gICAgY29uc3QgaGF6ZUFscGhhID0gKHN0YXRlLnBhcmFtcy5oYXplIC8gMTAwKSAqIDAuNjU7XG4gICAgaWYgKGhhemVBbHBoYSA+IDAuMDMpIHtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDIxNSwgMjQ1LCAyNTUsICR7aGF6ZUFscGhhLnRvRml4ZWQoMil9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gTWF0aC5tYXgoMiwgcmFkaXVzICogMC4xNCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHBsYW5ldFgsIGN5LCByYWRpdXMgKiAwLjk2LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIENyaXNwIHJpbVxuICAgIGN0eC5zdHJva2VTdHlsZSA9XG4gICAgICBzdGF0ZS5zZWxlY3RlZE1vZGVsID09PSAnaHljZWFuJ1xuICAgICAgICA/ICcjNThmMmZmJ1xuICAgICAgICA6IHN0YXRlLnNlbGVjdGVkTW9kZWwgPT09ICdtYWdtYSdcbiAgICAgICAgICA/ICcjZmY5ODUyJ1xuICAgICAgICAgIDogJyNjMmE2ZmYnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjg7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMocGxhbmV0WCwgY3ksIHJhZGl1cywgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIENyaXNwIG5vbi1vdmVybGFwcGluZyBjYWxsb3V0cyBvbiByaWdodCBzaWRlXG4gICAgY29uc3QgaW5mb1ggPSBwbGFuZXRYICsgcmFkaXVzICsgKGNvbXBhY3QgPyAxNCA6IDI2KTtcbiAgICBjb25zdCBtYXhJbmZvVyA9IHcgLSBpbmZvWCAtIDEwO1xuICAgIGlmIChtYXhJbmZvVyA+IDk1KSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgICAgIGNvbnN0IHRpdGxlWSA9IG95ICsgKGNvbXBhY3QgPyAxMiA6IDE2KTtcblxuICAgICAgY29uc3QgbW9kZWxUaXRsZSA9XG4gICAgICAgIHN0YXRlLnNlbGVjdGVkTW9kZWwgPT09ICdoeWNlYW4nXG4gICAgICAgICAgPyBjb21wYWN0ID8gJ0hZQ0VBTiBPQ0VBTicgOiAnSFlDRUFOIE9DRUFOIE1PREVMJ1xuICAgICAgICAgIDogc3RhdGUuc2VsZWN0ZWRNb2RlbCA9PT0gJ21hZ21hJ1xuICAgICAgICAgICAgPyBjb21wYWN0ID8gJ01BR01BIE9DRUFOJyA6ICdNQUdNQSBPQ0VBTiBNT0RFTCdcbiAgICAgICAgICAgIDogY29tcGFjdCA/ICdNSU5JLU5FUFRVTkUnIDogJ01JTkktTkVQVFVORSBNT0RFTCc7XG4gICAgICBjb25zdCBhY2NlbnQgPVxuICAgICAgICBzdGF0ZS5zZWxlY3RlZE1vZGVsID09PSAnaHljZWFuJ1xuICAgICAgICAgID8gJyMyMmU2ZmYnXG4gICAgICAgICAgOiBzdGF0ZS5zZWxlY3RlZE1vZGVsID09PSAnbWFnbWEnXG4gICAgICAgICAgICA/ICcjZmY4NTQ3J1xuICAgICAgICAgICAgOiAnI2I0OGJmZic7XG5cbiAgICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAxMSA6IDEzfXB4IFwiQ2hha3JhUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYWNjZW50O1xuICAgICAgY3R4LmZpbGxUZXh0KG1vZGVsVGl0bGUsIGluZm9YLCB0aXRsZVkpO1xuXG4gICAgICBjdHguZm9udCA9IGAke2NvbXBhY3QgPyA5LjUgOiAxMX1weCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjYzJlOGY1JztcbiAgICAgIGNvbnN0IGxpbmVHYXAgPSBjb21wYWN0ID8gMTQgOiAxODtcbiAgICAgIGNvbnN0IGxheWVyMSA9IGBTS1k6IEhcdTIwODIgKyAke3N0YXRlLnBhcmFtcy5jaDR9JSBDSFx1MjA4NGA7XG4gICAgICBjb25zdCBsYXllcjIgPVxuICAgICAgICBzdGF0ZS5zZWxlY3RlZE1vZGVsID09PSAnaHljZWFuJ1xuICAgICAgICAgID8gY29tcGFjdCA/ICdMQVlFUjogTGlxdWlkIEhcdTIwODJPJyA6ICdJTlRFUklPUjogTGlxdWlkIEhcdTIwODJPIE9jZWFuJ1xuICAgICAgICAgIDogc3RhdGUuc2VsZWN0ZWRNb2RlbCA9PT0gJ21hZ21hJ1xuICAgICAgICAgICAgPyBjb21wYWN0ID8gJ0xBWUVSOiBNb2x0ZW4gUm9jaycgOiAnSU5URVJJT1I6IE1vbHRlbiBTaWxpY2F0ZSdcbiAgICAgICAgICAgIDogY29tcGFjdCA/ICdMQVlFUjogR2FzICsgTkhcdTIwODMnIDogJ0lOVEVSSU9SOiBEZWVwIEdhcyArIE5IXHUyMDgzJztcbiAgICAgIGNvbnN0IGxheWVyMyA9IGBURU1QOiAke01hdGgucm91bmQoc3RhdGUucGFyYW1zLnRlbXApfUsgIEhaOiR7TWF0aC5yb3VuZChzdGF0ZS5wYXJhbXMuaGF6ZSl9JWA7XG5cbiAgICAgIGN0eC5maWxsVGV4dChsYXllcjEsIGluZm9YLCB0aXRsZVkgKyBsaW5lR2FwKTtcbiAgICAgIGN0eC5maWxsVGV4dChsYXllcjIsIGluZm9YLCB0aXRsZVkgKyBsaW5lR2FwICogMik7XG4gICAgICBjdHguZmlsbFRleHQobGF5ZXIzLCBpbmZvWCwgdGl0bGVZICsgbGluZUdhcCAqIDMpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBTdGFyIGxhYmVsIGJvdHRvbS1sZWZ0XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZm9udCA9IGA2MDAgJHtjb21wYWN0ID8gOSA6IDEwfXB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZiODhjJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KCdLMi0xOCBTVEFSJywgc3RhclgsIE1hdGgubWluKG95ICsgaCAtIDEwLCBjeSArIHN0YXJSICsgMTQpKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IGxhYkF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQge1xuICBDT05DRVBUX0NBUkRTLFxuICBEQVRBQkFTRV9FTlRSSUVTLFxuICBHTE9TU0FSWV9JVEVNUyxcbiAgU1RBR0VTLFxuICBUVVRPUklBTF9TVEVQUyxcbiAgY29tcHV0ZUZpdFBlcmNlbnQsXG59IGZyb20gJy4vZGF0YS9zY2llbmNlRGF0YSc7XG5pbXBvcnQgeyBTcGVjdHJ1bVZpc3VhbGl6ZXIgfSBmcm9tICcuL3JlbmRlci92aXN1YWxpemVyJztcbmltcG9ydCB0eXBlIHtcbiAgQXRtb3NwaGVyZVBhcmFtcyxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIEludGVyaW9yTW9kZWxJZCxcbiAgU2F2ZURhdGEsXG4gIFNjcmVlblN0YXRlLFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnaHljZWFuX2syMThiX3NhdmVfdjEnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoZXN0U3RhZ2U6IDAsXG4gIHVubG9ja2VkRGJJZHM6IFtdLFxuICBzZWVuQ29uY2VwdElkczogW10sXG4gIHR1dG9yaWFsQ29tcGxldGVkOiBmYWxzZSxcbiAgYmVzdFNjb3JlOiAwLFxufTtcblxuY29uc3QgSU5JVElBTF9QQVJBTVNfQllfU1RBR0U6IEF0bW9zcGhlcmVQYXJhbXNbXSA9IFtcbiAgeyBjaDQ6IDIyLCBjbzI6IDY1LCBoYXplOiA1NCwgdGVtcDogMzEwIH0sXG4gIHsgY2g0OiAzMCwgY28yOiAyNCwgaGF6ZTogNDUsIHRlbXA6IDc2MCB9LFxuICB7IGNoNDogMzQsIGNvMjogMjgsIGhhemU6IDQyLCB0ZW1wOiA1ODAgfSxcbl07XG5cbmNsYXNzIEh5Y2VhbkdhbWVBcHAge1xuICBwcml2YXRlIHZpc3VhbGl6ZXI6IFNwZWN0cnVtVmlzdWFsaXplcjtcbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB0aW1lID0gMDtcbiAgcHJpdmF0ZSBsYXN0RnJhbWVNcyA9IDA7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuXG4gIHByaXZhdGUgc3RhZ2VJbmRleCA9IDA7XG4gIHByaXZhdGUgc2VsZWN0ZWRNb2RlbDogSW50ZXJpb3JNb2RlbElkID0gJ2h5Y2Vhbic7XG4gIHByaXZhdGUgcGFyYW1zOiBBdG1vc3BoZXJlUGFyYW1zID0geyAuLi5JTklUSUFMX1BBUkFNU19CWV9TVEFHRVswXSB9O1xuICBwcml2YXRlIHNlbnNvckRyaWZ0UHBtID0gMDtcbiAgcHJpdmF0ZSBkcmlmdFRpbWVyU2VjID0gMTg7XG4gIHByaXZhdGUgY2FsaWJyYXRpb25GbGFzaCA9IDA7XG4gIHByaXZhdGUgbG9ja0ZsYXNoID0gMDtcbiAgcHJpdmF0ZSBmaXRQZXJjZW50ID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgcmVjYWxpYnJhdGlvbnNDb3VudCA9IDA7XG5cbiAgcHJpdmF0ZSB0dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIHR1dG9yaWFsU3RlcCA9IDA7XG4gIHByaXZhdGUgc2F2ZURhdGE6IFNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYWN0aXZlTW9kYWw6ICdub25lJyB8ICdjb25jZXB0JyB8ICdkYXRhYmFzZScgfCAnZ2xvc3NhcnknIHwgJ3N0YWdlX2NsZWFyJyB8ICd2aWN0b3J5JyA9ICdub25lJztcbiAgcHJpdmF0ZSBoYXNUcmlnZ2VyZWREcmlmdENvbmNlcHQgPSBmYWxzZTtcblxuICAvLyBDYWNoZWQgRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1zaGVsbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YWdlQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0YWdlLWJhZGdlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhZ2VUaXRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdGFnZS10aXRsZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZpdFZhbHVlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWZpdC12YWx1ZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZpdEJhckZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWZpdC1maWxsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZGJDb3VudEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1kYi1jb3VudCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG9iamVjdGl2ZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29iamVjdGl2ZS10ZXh0JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZmVlZGJhY2tFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2ZXJpZnktZmVlZGJhY2snKSBhcyBIVE1MRWxlbWVudDtcblxuICAvLyBTbGlkZXJzICYgcmVhZG91dHNcbiAgcHJpdmF0ZSBzbGlkZXJDaDQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLWNoNCcpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgc2xpZGVyQ28yID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1jbzInKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHNsaWRlckhhemUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLWhhemUnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHNsaWRlclRlbXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLXRlbXAnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHZhbENoNCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtY2g0JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsQ28yID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1jbzInKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxIYXplID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1oYXplJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsVGVtcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtdGVtcCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgcm93Q2g0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2N0cmwtY2g0JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcm93Q28yID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2N0cmwtY28yJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcm93SGF6ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjdHJsLWhhemUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByb3dUZW1wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2N0cmwtdGVtcCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gIC8vIE1vZGVsIGJ1dHRvbnNcbiAgcHJpdmF0ZSBtb2RlbEJ1dHRvbnM6IFJlY29yZDxJbnRlcmlvck1vZGVsSWQsIEhUTUxCdXR0b25FbGVtZW50PiA9IHtcbiAgICBoeWNlYW46IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RlbC1oeWNlYW4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICBtYWdtYTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGVsLW1hZ21hJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgbWluaW5lcHR1bmU6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RlbC1taW5pbmVwdHVuZScpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICB9O1xuXG4gIC8vIERyaWZ0ICYgdmVyaWZ5IGNvbnRyb2xzXG4gIHByaXZhdGUgZHJpZnRTdGF0dXNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkcmlmdC1zdGF0dXMtdGV4dCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0blJlY2FsaWJyYXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZWNhbGlicmF0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blZlcmlmeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdmVyaWZ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIC8vIFR1dG9yaWFsIGJhbm5lclxuICBwcml2YXRlIHR1dG9yaWFsQ2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1jYXJkJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtdGl0bGUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRvcmlhbEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LWJvZHknKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRvcmlhbEhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LWhpbnQnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5UdXROZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIC8vIE1vZGFsIGRpYWxvZ1xuICBwcml2YXRlIG1vZGFsQmFja2Ryb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYmFja2Ryb3AnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbENvbnRlbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY29udGVudCcpIGFzIEhUTUxFbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY29wZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLnZpc3VhbGl6ZXIgPSBuZXcgU3BlY3RydW1WaXN1YWxpemVyKGNhbnZhcyk7XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gICAgdGhpcy5oeWRyYXRlU2F2ZSgpO1xuXG4gICAgLy8gV2FpdCBmb3IgZm9udHMgc28gY2FudmFzIGxhYmVscyByZW5kZXIgY2xlYW5seVxuICAgIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHkudGhlbigoKSA9PiB7XG4gICAgICAgIHRoaXMudmlzdWFsaXplci5yZXNpemUoKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMucmVjb21wdXRlRml0KCk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgICB0aGlzLnN0YXJ0TG9vcCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlU2F2ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+PihTQVZFX0tFWSwgREVGQVVMVF9TQVZFKTtcbiAgICAgIGlmIChyYXcgJiYgdHlwZW9mIHJhdyA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgdGhpcy5zYXZlRGF0YSA9IHtcbiAgICAgICAgICAuLi5zdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKSxcbiAgICAgICAgICAuLi5yYXcsXG4gICAgICAgICAgaGlnaGVzdFN0YWdlOiBOdW1iZXIuaXNGaW5pdGUocmF3LmhpZ2hlc3RTdGFnZSlcbiAgICAgICAgICAgID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oU1RBR0VTLmxlbmd0aCAtIDEsIE51bWJlcihyYXcuaGlnaGVzdFN0YWdlKSkpXG4gICAgICAgICAgICA6IDAsXG4gICAgICAgICAgYmVzdFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LmJlc3RTY29yZSkgPyBOdW1iZXIocmF3LmJlc3RTY29yZSkgOiAwLFxuICAgICAgICAgIHVubG9ja2VkRGJJZHM6IEFycmF5LmlzQXJyYXkocmF3LnVubG9ja2VkRGJJZHMpID8gcmF3LnVubG9ja2VkRGJJZHMgOiBbXSxcbiAgICAgICAgICBzZWVuQ29uY2VwdElkczogQXJyYXkuaXNBcnJheShyYXcuc2VlbkNvbmNlcHRJZHMpID8gcmF3LnNlZW5Db25jZXB0SWRzIDogW10sXG4gICAgICAgICAgdHV0b3JpYWxDb21wbGV0ZWQ6IEJvb2xlYW4ocmF3LnR1dG9yaWFsQ29tcGxldGVkKSxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgICB9XG5cbiAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSByZWdpc3RlckF1dG9TYXZlKFxuICAgICAgKCkgPT4gKHtcbiAgICAgICAgW1NBVkVfS0VZXToge1xuICAgICAgICAgIC4uLnRoaXMuc2F2ZURhdGEsXG4gICAgICAgICAgYmVzdFNjb3JlOiBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmJlc3RTY29yZSwgdGhpcy5zY29yZSksXG4gICAgICAgIH0sXG4gICAgICB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfSxcbiAgICApO1xuXG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdFNhdmUoKTogdm9pZCB7XG4gICAgdGhpcy5zYXZlRGF0YS5iZXN0U2NvcmUgPSBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmJlc3RTY29yZSwgdGhpcy5zY29yZSk7XG4gICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHRoaXMuc2F2ZURhdGEpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IG9uUmVzaXplID0gKCkgPT4gdGhpcy52aXN1YWxpemVyLnJlc2l6ZSgpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ29yaWVudGF0aW9uY2hhbmdlJywgb25SZXNpemUpO1xuXG4gICAgLy8gU3RhcnQgQ1RBIChUaXRsZSBzY3JlZW4pXG4gICAgY29uc3QgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIGxhYkF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICBsYWJBdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc3RhcnRHYW1lcGxheSgwLCAhdGhpcy5zYXZlRGF0YS50dXRvcmlhbENvbXBsZXRlZCk7XG4gICAgfSk7XG5cbiAgICAvLyBBbHNvIGFsbG93IHByZXNzaW5nIEVudGVyL1NwYWNlIG9uIHRpdGxlIHNjcmVlblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB2b2lkIGxhYkF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICAgIGxhYkF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZXBsYXkoMCwgIXRoaXMuc2F2ZURhdGEudHV0b3JpYWxDb21wbGV0ZWQpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGlmIChlLmtleSA9PT0gJ3InIHx8IGUua2V5ID09PSAnUicpIHtcbiAgICAgICAgICB0aGlzLnJlY2FsaWJyYXRlU2Vuc29yKCk7XG4gICAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdFc2NhcGUnICYmIHRoaXMuYWN0aXZlTW9kYWwgIT09ICdub25lJykge1xuICAgICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBTbGlkZXJzXG4gICAgY29uc3QgYmluZFNsaWRlciA9IChcbiAgICAgIGVsOiBIVE1MSW5wdXRFbGVtZW50LFxuICAgICAga2V5OiBrZXlvZiBBdG1vc3BoZXJlUGFyYW1zLFxuICAgICAgbWluOiBudW1iZXIsXG4gICAgICBtYXg6IG51bWJlcixcbiAgICApID0+IHtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgICB2b2lkIGxhYkF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICAgIGNvbnN0IHZhbCA9IE1hdGgubWF4KG1pbiwgTWF0aC5taW4obWF4LCBOdW1iZXIoZWwudmFsdWUpKSk7XG4gICAgICAgIHRoaXMucGFyYW1zW2tleV0gPSB2YWw7XG4gICAgICAgIGNvbnN0IHJhdGUgPSAwLjg1ICsgKCh2YWwgLSBtaW4pIC8gKG1heCAtIG1pbikpICogMC40NTtcbiAgICAgICAgbGFiQXVkaW8ucGxheVRpY2socmF0ZSk7XG4gICAgICAgIHRoaXMucmVjb21wdXRlRml0KCk7XG4gICAgICAgIHRoaXMuc3luY1VJKCk7XG5cbiAgICAgICAgLy8gQWR2YW5jZSB0dXRvcmlhbCBzdGVwIDIgYXV0b21hdGljYWxseSB3aGVuIENINCBpcyB0dW5lZCBjbG9zZSB0byB0YXJnZXRcbiAgICAgICAgaWYgKHRoaXMudHV0b3JpYWxBY3RpdmUgJiYgdGhpcy50dXRvcmlhbFN0ZXAgPT09IDEgJiYga2V5ID09PSAnY2g0JyAmJiB2YWwgPj0gNTUpIHtcbiAgICAgICAgICB0aGlzLnR1dG9yaWFsSGludC50ZXh0Q29udGVudCA9ICdOaWNlISBMb29rIGhvdyB0aGUgbWFnZW50YSBwZWFrcyByb3NlLiBQcmVzcyBOZXh0IHRvIGNvbnRpbnVlISc7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH07XG5cbiAgICBiaW5kU2xpZGVyKHRoaXMuc2xpZGVyQ2g0LCAnY2g0JywgMCwgMTAwKTtcbiAgICBiaW5kU2xpZGVyKHRoaXMuc2xpZGVyQ28yLCAnY28yJywgMCwgMTAwKTtcbiAgICBiaW5kU2xpZGVyKHRoaXMuc2xpZGVySGF6ZSwgJ2hhemUnLCAwLCAxMDApO1xuICAgIGJpbmRTbGlkZXIodGhpcy5zbGlkZXJUZW1wLCAndGVtcCcsIDI1MCwgMTIwMCk7XG5cbiAgICAvLyBJbnRlcmlvciBNb2RlbCBzZWxlY3RvciBidXR0b25zXG4gICAgKFsnaHljZWFuJywgJ21hZ21hJywgJ21pbmluZXB0dW5lJ10gYXMgSW50ZXJpb3JNb2RlbElkW10pLmZvckVhY2goKG0pID0+IHtcbiAgICAgIHRoaXMubW9kZWxCdXR0b25zW21dLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB2b2lkIGxhYkF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICAgIGNvbnN0IHN0YWdlID0gU1RBR0VTW3RoaXMuc3RhZ2VJbmRleF07XG4gICAgICAgIGlmICghc3RhZ2UuZW5hYmxlZENvbnRyb2xzLm1vZGVscy5pbmNsdWRlcyhtKSkge1xuICAgICAgICAgIGxhYkF1ZGlvLnBsYXlFcnJvcigpO1xuICAgICAgICAgIHRoaXMuc2hvd0ZlZWRiYWNrKGBVbmxvY2tlZCBpbiBTdGFnZSAke20gPT09ICdtYWdtYScgPyAyIDogM30hYCwgJ3dhcm4nKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgbGFiQXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRNb2RlbCA9IG07XG4gICAgICAgIHRoaXMucmVjb21wdXRlRml0KCk7XG4gICAgICAgIHRoaXMuc3luY1VJKCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIFJlY2FsaWJyYXRlIHNlbnNvciBidXR0b25cbiAgICB0aGlzLmJ0blJlY2FsaWJyYXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCBsYWJBdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgdGhpcy5yZWNhbGlicmF0ZVNlbnNvcigpO1xuICAgIH0pO1xuXG4gICAgLy8gVmVyaWZ5ICYgTG9jayBNb2RlbCBidXR0b25cbiAgICB0aGlzLmJ0blZlcmlmeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgbGFiQXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIHRoaXMuc3VibWl0VmVyaWZpY2F0aW9uKCk7XG4gICAgfSk7XG5cbiAgICAvLyBUb3AgSFVEIGFjdGlvbnNcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWRhdGFiYXNlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCBsYWJBdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgbGFiQXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLm9wZW5EYXRhYmFzZU1vZGFsKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCBsYWJBdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgbGFiQXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLm9wZW5HbG9zc2FyeU1vZGFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIGxhYkF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICBjb25zdCBtdXRlZCA9IGxhYkF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1RDgzRFx1REQwNyBNdXRlZCcgOiAnXHVEODNEXHVERDBBIEF1ZGlvJztcbiAgICAgIHRoaXMuYnRuTXV0ZS5zZXRBdHRyaWJ1dGUoJ2FyaWEtcHJlc3NlZCcsIFN0cmluZyhtdXRlZCkpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFnZS1jeWNsZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgbGFiQXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIGxhYkF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgY29uc3QgbmV4dCA9ICh0aGlzLnN0YWdlSW5kZXggKyAxKSAlIFNUQUdFUy5sZW5ndGg7XG4gICAgICB0aGlzLmxvYWRTdGFnZShuZXh0LCBmYWxzZSk7XG4gICAgfSk7XG5cbiAgICAvLyBUdXRvcmlhbCBidXR0b25zXG4gICAgdGhpcy5idG5UdXROZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCBsYWJBdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgbGFiQXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmFkdmFuY2VUdXRvcmlhbCgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtc2tpcCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgbGFiQXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIGxhYkF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5maW5pc2hUdXRvcmlhbCgpO1xuICAgIH0pO1xuXG4gICAgLy8gTW9kYWwgYmFja2Ryb3AgY2xpY2tcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLm1vZGFsQmFja2Ryb3ApIHtcbiAgICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lcGxheShzdGFnZUlkeCA9IDAsIHJ1blR1dG9yaWFsID0gdHJ1ZSk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkUm9vdC5jbGFzc0xpc3QucmVtb3ZlKCd0aXRsZS1tb2RlJyk7XG4gICAgdGhpcy5sb2FkU3RhZ2Uoc3RhZ2VJZHgsICFydW5UdXRvcmlhbCk7XG5cbiAgICBpZiAocnVuVHV0b3JpYWwpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxBY3RpdmUgPSB0cnVlO1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAwO1xuICAgICAgdGhpcy5zeW5jVHV0b3JpYWxVSSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgICB0aGlzLnR1dG9yaWFsQ2FyZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBSZXNpemUgY2FudmFzIGFmdGVyIGxheW91dCB0cmFuc2l0aW9uXG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCgpID0+IHRoaXMudmlzdWFsaXplci5yZXNpemUoKSk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZFN0YWdlKGlkeDogbnVtYmVyLCBzaG93Q29uY2VwdElmTmV3ID0gdHJ1ZSk6IHZvaWQge1xuICAgIHRoaXMuc3RhZ2VJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKFNUQUdFUy5sZW5ndGggLSAxLCBpZHgpKTtcbiAgICBjb25zdCBzdGFnZSA9IFNUQUdFU1t0aGlzLnN0YWdlSW5kZXhdO1xuICAgIHRoaXMucGFyYW1zID0geyAuLi5JTklUSUFMX1BBUkFNU19CWV9TVEFHRVt0aGlzLnN0YWdlSW5kZXhdIH07XG4gICAgdGhpcy5zZWxlY3RlZE1vZGVsID0gc3RhZ2UuZW5hYmxlZENvbnRyb2xzLm1vZGVscy5pbmNsdWRlcygnbWFnbWEnKSAmJiB0aGlzLnN0YWdlSW5kZXggPT09IDFcbiAgICAgID8gJ21hZ21hJ1xuICAgICAgOiBzdGFnZS5lbmFibGVkQ29udHJvbHMubW9kZWxzLmluY2x1ZGVzKCdtaW5pbmVwdHVuZScpICYmIHRoaXMuc3RhZ2VJbmRleCA9PT0gMlxuICAgICAgICA/ICdtaW5pbmVwdHVuZSdcbiAgICAgICAgOiAnaHljZWFuJztcbiAgICB0aGlzLnNlbnNvckRyaWZ0UHBtID0gMDtcbiAgICB0aGlzLmRyaWZ0VGltZXJTZWMgPSBzdGFnZS5kcmlmdEludGVydmFsU2VjO1xuICAgIHRoaXMuc2hvd0ZlZWRiYWNrKCcnLCAnbmV1dHJhbCcpO1xuICAgIHRoaXMucmVjb21wdXRlRml0KCk7XG4gICAgdGhpcy5zeW5jVUkoKTtcblxuICAgIGlmIChzaG93Q29uY2VwdElmTmV3ICYmICF0aGlzLnNhdmVEYXRhLnNlZW5Db25jZXB0SWRzLmluY2x1ZGVzKHN0YWdlLmNvbmNlcHRJZE9uU3RhcnQpKSB7XG4gICAgICB0aGlzLnNhdmVEYXRhLnNlZW5Db25jZXB0SWRzLnB1c2goc3RhZ2UuY29uY2VwdElkT25TdGFydCk7XG4gICAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgICB0aGlzLm9wZW5Db25jZXB0TW9kYWwoc3RhZ2UuY29uY2VwdElkT25TdGFydCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jVHV0b3JpYWxVSSgpOiB2b2lkIHtcbiAgICAvLyBDbGVhciBwcmV2aW91cyBoaWdobGlnaHRzXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnLnR1dC1oaWdobGlnaHQnKS5mb3JFYWNoKChlbCkgPT4gZWwuY2xhc3NMaXN0LnJlbW92ZSgndHV0LWhpZ2hsaWdodCcpKTtcblxuICAgIGlmICghdGhpcy50dXRvcmlhbEFjdGl2ZSkge1xuICAgICAgdGhpcy50dXRvcmlhbENhcmQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3RoaXMudHV0b3JpYWxTdGVwXTtcbiAgICB0aGlzLnR1dG9yaWFsQ2FyZC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnR1dG9yaWFsVGl0bGUudGV4dENvbnRlbnQgPSBzdGVwLnRpdGxlO1xuICAgIHRoaXMudHV0b3JpYWxCb2R5LnRleHRDb250ZW50ID0gc3RlcC5ib2R5O1xuICAgIHRoaXMudHV0b3JpYWxIaW50LnRleHRDb250ZW50ID0gc3RlcC5hY3Rpb25IaW50O1xuICAgIHRoaXMuYnRuVHV0TmV4dC50ZXh0Q29udGVudCA9XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9PT0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSA/ICdTdGFydCBMYWInIDogJ05leHQgU3RlcCBcdTIxOTInO1xuXG4gICAgY29uc3QgdGFyZ2V0ID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvcihzdGVwLnRhcmdldFNlbGVjdG9yKTtcbiAgICBpZiAodGFyZ2V0KSB0YXJnZXQuY2xhc3NMaXN0LmFkZCgndHV0LWhpZ2hsaWdodCcpO1xuXG4gICAgLy8gRGVtbyBkcmlmdCBvbiBTdGVwIDMgc28gcGxheWVyIGNhbiBwcmFjdGljZSByZWNhbGlicmF0aW5nIVxuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMiAmJiBNYXRoLmFicyh0aGlzLnNlbnNvckRyaWZ0UHBtKSA8IDUpIHtcbiAgICAgIHRoaXMudHJpZ2dlckRyaWZ0KDM0LCBmYWxzZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnR1dG9yaWFsQWN0aXZlKSByZXR1cm47XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwIDwgVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSkge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgKz0gMTtcbiAgICAgIHRoaXMuc3luY1R1dG9yaWFsVUkoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5maW5pc2hUdXRvcmlhbCgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBmaW5pc2hUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5zYXZlRGF0YS50dXRvcmlhbENvbXBsZXRlZCA9IHRydWU7XG4gICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoJy50dXQtaGlnaGxpZ2h0JykuZm9yRWFjaCgoZWwpID0+IGVsLmNsYXNzTGlzdC5yZW1vdmUoJ3R1dC1oaWdobGlnaHQnKSk7XG4gICAgdGhpcy50dXRvcmlhbENhcmQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG5cbiAgICAvLyBTaG93IFN0YWdlIDEgY29uY2VwdCBjYXJkIGlmIG5vdCB5ZXQgc2VlblxuICAgIGNvbnN0IHN0YWdlID0gU1RBR0VTW3RoaXMuc3RhZ2VJbmRleF07XG4gICAgaWYgKCF0aGlzLnNhdmVEYXRhLnNlZW5Db25jZXB0SWRzLmluY2x1ZGVzKHN0YWdlLmNvbmNlcHRJZE9uU3RhcnQpKSB7XG4gICAgICB0aGlzLnNhdmVEYXRhLnNlZW5Db25jZXB0SWRzLnB1c2goc3RhZ2UuY29uY2VwdElkT25TdGFydCk7XG4gICAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgICB0aGlzLm9wZW5Db25jZXB0TW9kYWwoc3RhZ2UuY29uY2VwdElkT25TdGFydCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRyaWdnZXJEcmlmdChjdXN0b21QcG0/OiBudW1iZXIsIGFsbG93UG9wdXAgPSB0cnVlKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhZ2UgPSBTVEFHRVNbdGhpcy5zdGFnZUluZGV4XTtcbiAgICBjb25zdCBkaXIgPSBNYXRoLnNpbih0aGlzLnRpbWUgKiAzLjcgKyB0aGlzLnN0YWdlSW5kZXgpID49IDAgPyAxIDogLTE7XG4gICAgdGhpcy5zZW5zb3JEcmlmdFBwbSA9IGN1c3RvbVBwbSAhPT0gdW5kZWZpbmVkID8gY3VzdG9tUHBtIDogZGlyICogc3RhZ2UuZHJpZnRNYWduaXR1ZGVQcG07XG4gICAgbGFiQXVkaW8ucGxheURyaWZ0KCk7XG4gICAgdGhpcy5yZWNvbXB1dGVGaXQoKTtcbiAgICB0aGlzLnN5bmNVSSgpO1xuXG4gICAgaWYgKFxuICAgICAgYWxsb3dQb3B1cCAmJlxuICAgICAgIXRoaXMudHV0b3JpYWxBY3RpdmUgJiZcbiAgICAgICF0aGlzLmhhc1RyaWdnZXJlZERyaWZ0Q29uY2VwdCAmJlxuICAgICAgIXRoaXMuc2F2ZURhdGEuc2VlbkNvbmNlcHRJZHMuaW5jbHVkZXMoJ3NlbnNvcl9kcmlmdCcpICYmXG4gICAgICB0aGlzLmFjdGl2ZU1vZGFsID09PSAnbm9uZSdcbiAgICApIHtcbiAgICAgIHRoaXMuaGFzVHJpZ2dlcmVkRHJpZnRDb25jZXB0ID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2F2ZURhdGEuc2VlbkNvbmNlcHRJZHMucHVzaCgnc2Vuc29yX2RyaWZ0Jyk7XG4gICAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgICB0aGlzLm9wZW5Db25jZXB0TW9kYWwoJ3NlbnNvcl9kcmlmdCcpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZWNhbGlicmF0ZVNlbnNvcigpOiB2b2lkIHtcbiAgICBjb25zdCBoYWREcmlmdCA9IE1hdGguYWJzKHRoaXMuc2Vuc29yRHJpZnRQcG0pID4gNDtcbiAgICB0aGlzLnNlbnNvckRyaWZ0UHBtID0gMDtcbiAgICB0aGlzLmNhbGlicmF0aW9uRmxhc2ggPSAxLjA7XG4gICAgY29uc3Qgc3RhZ2UgPSBTVEFHRVNbdGhpcy5zdGFnZUluZGV4XTtcbiAgICB0aGlzLmRyaWZ0VGltZXJTZWMgPSBzdGFnZS5kcmlmdEludGVydmFsU2VjO1xuXG4gICAgaWYgKGhhZERyaWZ0KSB7XG4gICAgICB0aGlzLnJlY2FsaWJyYXRpb25zQ291bnQgKz0gMTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gNTA7XG4gICAgICBsYWJBdWRpby5wbGF5Q2FsaWJyYXRlKCk7XG4gICAgICB0aGlzLnNob3dGZWVkYmFjaygnU2Vuc29yIGJhc2VsaW5lIHplcm9lZCAoKzUwIHB0cykhJywgJ2dvb2QnKTtcbiAgICAgIGlmICh0aGlzLnR1dG9yaWFsQWN0aXZlICYmIHRoaXMudHV0b3JpYWxTdGVwID09PSAyKSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxIaW50LnRleHRDb250ZW50ID0gJ0Jhc2VsaW5lIGNhbGlicmF0ZWQhIFByZXNzIE5leHQgU3RlcCB0byBjb250aW51ZS4nO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBsYWJBdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc2hvd0ZlZWRiYWNrKCdTZW5zb3IgYmFzZWxpbmUgYWxyZWFkeSBub21pbmFsICgwIHBwbSkuJywgJ25ldXRyYWwnKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlY29tcHV0ZUZpdCgpO1xuICAgIHRoaXMuc3luY1VJKCk7XG4gIH1cblxuICBwdWJsaWMgc3VibWl0VmVyaWZpY2F0aW9uKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHN0YWdlID0gU1RBR0VTW3RoaXMuc3RhZ2VJbmRleF07XG5cbiAgICBpZiAoTWF0aC5hYnModGhpcy5zZW5zb3JEcmlmdFBwbSkgPiA1KSB7XG4gICAgICBsYWJBdWRpby5wbGF5RXJyb3IoKTtcbiAgICAgIHRoaXMuc2hvd0ZlZWRiYWNrKCdTZW5zb3IgZHJpZnQgZGV0ZWN0ZWQhIFByZXNzIFwiUmVjYWxpYnJhdGUgU2Vuc29yXCIgYmVmb3JlIGxvY2tpbmcgaW4uJywgJ3dhcm4nKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zZWxlY3RlZE1vZGVsICE9PSBzdGFnZS50YXJnZXRNb2RlbCkge1xuICAgICAgbGFiQXVkaW8ucGxheUVycm9yKCk7XG4gICAgICBpZiAodGhpcy5zZWxlY3RlZE1vZGVsID09PSAnbWFnbWEnKSB7XG4gICAgICAgIHRoaXMuc2hvd0ZlZWRiYWNrKFxuICAgICAgICAgICdNYWdtYSBPY2VhbiBkZXN0cm95cyBDSFx1MjA4NCEgQ29tcGFyZSBob3cgSHljZWFuIE9jZWFuIGZpdHMgYm90aCAzLjNcdTAwQjVtIENIXHUyMDg0IGFuZCA0LjNcdTAwQjVtIENPXHUyMDgyLicsXG4gICAgICAgICAgJ3dhcm4nLFxuICAgICAgICApO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNlbGVjdGVkTW9kZWwgPT09ICdtaW5pbmVwdHVuZScpIHtcbiAgICAgICAgdGhpcy5zaG93RmVlZGJhY2soXG4gICAgICAgICAgJ01pbmktTmVwdHVuZSBwcmVkaWN0cyBhbiBOSFx1MjA4MyBwZWFrIGF0IDMuMFx1MDBCNW0gdGhhdCBKV1NUIGRpZCBOT1Qgc2VlISBUcnkgSHljZWFuIE9jZWFuLicsXG4gICAgICAgICAgJ3dhcm4nLFxuICAgICAgICApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zaG93RmVlZGJhY2soJ0NoZWNrIHdoaWNoIGludGVyaW9yIG1vZGVsIGJlc3QgbWF0Y2hlcyB0aGUgYWJzb3JwdGlvbiBwZWFrcy4nLCAnd2FybicpO1xuICAgICAgfVxuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmZpdFBlcmNlbnQgPCBzdGFnZS5maXRUaHJlc2hvbGQpIHtcbiAgICAgIGxhYkF1ZGlvLnBsYXlFcnJvcigpO1xuICAgICAgdGhpcy5zaG93RmVlZGJhY2soXG4gICAgICAgIGBDdXJyZW50IHNwZWN0cmFsIGZpdCBpcyAke3RoaXMuZml0UGVyY2VudH0lIFx1MjAxNCByZWFjaCBhdCBsZWFzdCAke3N0YWdlLmZpdFRocmVzaG9sZH0lIHRvIHZlcmlmeSFgLFxuICAgICAgICAnd2FybicsXG4gICAgICApO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIC8vIFN1Y2Nlc3MhXG4gICAgdGhpcy5sb2NrRmxhc2ggPSAxLjA7XG4gICAgY29uc3Qgc3RhZ2VCb251cyA9IDI1MCArIHRoaXMuZml0UGVyY2VudCAqIDM7XG4gICAgdGhpcy5zY29yZSArPSBzdGFnZUJvbnVzO1xuXG4gICAgaWYgKCF0aGlzLnNhdmVEYXRhLnVubG9ja2VkRGJJZHMuaW5jbHVkZXMoc3RhZ2UuZGF0YWJhc2VFbnRyeUlkKSkge1xuICAgICAgdGhpcy5zYXZlRGF0YS51bmxvY2tlZERiSWRzLnB1c2goc3RhZ2UuZGF0YWJhc2VFbnRyeUlkKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuc3RhZ2VJbmRleCArIDEgPiB0aGlzLnNhdmVEYXRhLmhpZ2hlc3RTdGFnZSkge1xuICAgICAgdGhpcy5zYXZlRGF0YS5oaWdoZXN0U3RhZ2UgPSBNYXRoLm1pbihTVEFHRVMubGVuZ3RoIC0gMSwgdGhpcy5zdGFnZUluZGV4ICsgMSk7XG4gICAgfVxuICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcblxuICAgIGxhYkF1ZGlvLnBsYXlVbmxvY2soKTtcbiAgICB0aGlzLnNob3dGZWVkYmFjayhgVmVyaWZpZWQhICR7dGhpcy5maXRQZXJjZW50fSUgbWF0Y2ggKCske3N0YWdlQm9udXN9IHB0cykuYCwgJ2dvb2QnKTtcbiAgICB0aGlzLnN5bmNVSSgpO1xuXG4gICAgaWYgKHRoaXMuc3RhZ2VJbmRleCA8IFNUQUdFUy5sZW5ndGggLSAxKSB7XG4gICAgICB0aGlzLm9wZW5TdGFnZUNsZWFyTW9kYWwoc3RhZ2UuZGF0YWJhc2VFbnRyeUlkLCBzdGFnZUJvbnVzKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5vcGVuVmljdG9yeU1vZGFsKHN0YWdlLmRhdGFiYXNlRW50cnlJZCwgc3RhZ2VCb251cyk7XG4gICAgfVxuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93RmVlZGJhY2sobXNnOiBzdHJpbmcsIHRvbmU6ICduZXV0cmFsJyB8ICdnb29kJyB8ICd3YXJuJyk6IHZvaWQge1xuICAgIHRoaXMuZmVlZGJhY2tFbC50ZXh0Q29udGVudCA9IG1zZztcbiAgICB0aGlzLmZlZWRiYWNrRWwuY2xhc3NOYW1lID0gYGZlZWRiYWNrLWxpbmUgJHt0b25lfWA7XG4gIH1cblxuICBwcml2YXRlIHJlY29tcHV0ZUZpdCgpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFnZSA9IFNUQUdFU1t0aGlzLnN0YWdlSW5kZXhdO1xuICAgIHRoaXMuZml0UGVyY2VudCA9IGNvbXB1dGVGaXRQZXJjZW50KHN0YWdlLCB0aGlzLnBhcmFtcywgdGhpcy5zZWxlY3RlZE1vZGVsLCB0aGlzLnNlbnNvckRyaWZ0UHBtKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1VJKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YWdlID0gU1RBR0VTW3RoaXMuc3RhZ2VJbmRleF07XG5cbiAgICB0aGlzLnN0YWdlQmFkZ2UudGV4dENvbnRlbnQgPSBgU1RBR0UgJHtzdGFnZS5pZH0vJHtTVEFHRVMubGVuZ3RofWA7XG4gICAgdGhpcy5zdGFnZVRpdGxlRWwudGV4dENvbnRlbnQgPSBzdGFnZS50aXRsZTtcbiAgICB0aGlzLmZpdFZhbHVlRWwudGV4dENvbnRlbnQgPSBgJHt0aGlzLmZpdFBlcmNlbnR9JWA7XG4gICAgdGhpcy5maXRCYXJGaWxsLnN0eWxlLndpZHRoID0gYCR7dGhpcy5maXRQZXJjZW50fSVgO1xuICAgIHRoaXMuZml0QmFyRmlsbC5jbGFzc05hbWUgPVxuICAgICAgdGhpcy5maXRQZXJjZW50ID49IHN0YWdlLmZpdFRocmVzaG9sZFxuICAgICAgICA/ICdmaXQtZmlsbCByZWFkeSdcbiAgICAgICAgOiB0aGlzLmZpdFBlcmNlbnQgPj0gNjVcbiAgICAgICAgICA/ICdmaXQtZmlsbCBjbG9zZSdcbiAgICAgICAgICA6ICdmaXQtZmlsbCBsb3cnO1xuXG4gICAgdGhpcy5kYkNvdW50RWwudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNhdmVEYXRhLnVubG9ja2VkRGJJZHMubGVuZ3RofS8ke0RBVEFCQVNFX0VOVFJJRVMubGVuZ3RofWA7XG4gICAgdGhpcy5vYmplY3RpdmVFbC50ZXh0Q29udGVudCA9IHN0YWdlLm9iamVjdGl2ZVRleHQ7XG5cbiAgICAvLyBTbGlkZXJzXG4gICAgdGhpcy5zbGlkZXJDaDQudmFsdWUgPSBTdHJpbmcodGhpcy5wYXJhbXMuY2g0KTtcbiAgICB0aGlzLnNsaWRlckNvMi52YWx1ZSA9IFN0cmluZyh0aGlzLnBhcmFtcy5jbzIpO1xuICAgIHRoaXMuc2xpZGVySGF6ZS52YWx1ZSA9IFN0cmluZyh0aGlzLnBhcmFtcy5oYXplKTtcbiAgICB0aGlzLnNsaWRlclRlbXAudmFsdWUgPSBTdHJpbmcodGhpcy5wYXJhbXMudGVtcCk7XG5cbiAgICB0aGlzLnZhbENoNC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQodGhpcy5wYXJhbXMuY2g0KX0lYDtcbiAgICB0aGlzLnZhbENvMi50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQodGhpcy5wYXJhbXMuY28yKX0lYDtcbiAgICB0aGlzLnZhbEhhemUudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHRoaXMucGFyYW1zLmhhemUpfSVgO1xuICAgIHRoaXMudmFsVGVtcC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQodGhpcy5wYXJhbXMudGVtcCl9IEtgO1xuXG4gICAgdGhpcy5yb3dDaDQuY2xhc3NMaXN0LnRvZ2dsZSgnbG9ja2VkJywgIXN0YWdlLmVuYWJsZWRDb250cm9scy5jaDQpO1xuICAgIHRoaXMucm93Q28yLmNsYXNzTGlzdC50b2dnbGUoJ2xvY2tlZCcsICFzdGFnZS5lbmFibGVkQ29udHJvbHMuY28yKTtcbiAgICB0aGlzLnJvd0hhemUuY2xhc3NMaXN0LnRvZ2dsZSgnbG9ja2VkJywgIXN0YWdlLmVuYWJsZWRDb250cm9scy5oYXplKTtcbiAgICB0aGlzLnJvd1RlbXAuY2xhc3NMaXN0LnRvZ2dsZSgnbG9ja2VkJywgIXN0YWdlLmVuYWJsZWRDb250cm9scy50ZW1wKTtcblxuICAgIHRoaXMuc2xpZGVyQ2g0LmRpc2FibGVkID0gIXN0YWdlLmVuYWJsZWRDb250cm9scy5jaDQ7XG4gICAgdGhpcy5zbGlkZXJDbzIuZGlzYWJsZWQgPSAhc3RhZ2UuZW5hYmxlZENvbnRyb2xzLmNvMjtcbiAgICB0aGlzLnNsaWRlckhhemUuZGlzYWJsZWQgPSAhc3RhZ2UuZW5hYmxlZENvbnRyb2xzLmhhemU7XG4gICAgdGhpcy5zbGlkZXJUZW1wLmRpc2FibGVkID0gIXN0YWdlLmVuYWJsZWRDb250cm9scy50ZW1wO1xuXG4gICAgLy8gTW9kZWwgY2FyZHNcbiAgICAoWydoeWNlYW4nLCAnbWFnbWEnLCAnbWluaW5lcHR1bmUnXSBhcyBJbnRlcmlvck1vZGVsSWRbXSkuZm9yRWFjaCgobSkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gdGhpcy5tb2RlbEJ1dHRvbnNbbV07XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IHN0YWdlLmVuYWJsZWRDb250cm9scy5tb2RlbHMuaW5jbHVkZXMobSk7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5zZWxlY3RlZE1vZGVsID09PSBtKTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdsb2NrZWQnLCAhdW5sb2NrZWQpO1xuICAgIH0pO1xuXG4gICAgLy8gRHJpZnQgbW9kdWxlXG4gICAgY29uc3QgaGFzRHJpZnQgPSBNYXRoLmFicyh0aGlzLnNlbnNvckRyaWZ0UHBtKSA+IDQ7XG4gICAgdGhpcy5kcmlmdFN0YXR1c0VsLnRleHRDb250ZW50ID0gaGFzRHJpZnRcbiAgICAgID8gYERSSUZUOiAke3RoaXMuc2Vuc29yRHJpZnRQcG0gPiAwID8gJysnIDogJyd9JHtNYXRoLnJvdW5kKHRoaXMuc2Vuc29yRHJpZnRQcG0pfSBwcG1gXG4gICAgICA6ICdOT01JTkFMIChcdTAwQjEwIHBwbSknO1xuICAgIHRoaXMuZHJpZnRTdGF0dXNFbC5jbGFzc05hbWUgPSBoYXNEcmlmdCA/ICdkcmlmdC1zdGF0dXMgYWxlcnQnIDogJ2RyaWZ0LXN0YXR1cyBub21pbmFsJztcbiAgICB0aGlzLmJ0blJlY2FsaWJyYXRlLmNsYXNzTGlzdC50b2dnbGUoJ3B1bHNlLWFsZXJ0JywgaGFzRHJpZnQpO1xuXG4gICAgLy8gVmVyaWZ5IGJ1dHRvbiByZWFkaW5lc3NcbiAgICBjb25zdCBjYW5WZXJpZnkgPVxuICAgICAgIWhhc0RyaWZ0ICYmXG4gICAgICB0aGlzLnNlbGVjdGVkTW9kZWwgPT09IHN0YWdlLnRhcmdldE1vZGVsICYmXG4gICAgICB0aGlzLmZpdFBlcmNlbnQgPj0gc3RhZ2UuZml0VGhyZXNob2xkO1xuICAgIHRoaXMuYnRuVmVyaWZ5LmNsYXNzTGlzdC50b2dnbGUoJ3JlYWR5JywgY2FuVmVyaWZ5KTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkNvbmNlcHRNb2RhbChjb25jZXB0SWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGNhcmQgPSBDT05DRVBUX0NBUkRTW2NvbmNlcHRJZF07XG4gICAgaWYgKCFjYXJkKSByZXR1cm47XG4gICAgdGhpcy5hY3RpdmVNb2RhbCA9ICdjb25jZXB0JztcbiAgICB0aGlzLm1vZGFsQ29udGVudC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFkZ2VcIj4ke2NhcmQuYmFkZ2V9PC9kaXY+XG4gICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPiR7Y2FyZC50aXRsZX08L2gyPlxuICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCI+JHtjYXJkLnN1bW1hcnl9PC9wPlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWNhbGxvdXQgYW5hbG9neVwiPlxuICAgICAgICA8c3Ryb25nPkV2ZXJ5ZGF5IEFuYWxvZ3k6PC9zdHJvbmc+ICR7Y2FyZC5hbmFsb2d5fVxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FsbG91dCBzY2llbmNlXCI+XG4gICAgICAgIDxzdHJvbmc+TGFiIFRpcDo8L3N0cm9uZz4gJHtjYXJkLnNjaWVuY2VOb3RlfVxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYWN0aW9uc1wiPlxuICAgICAgICA8YnV0dG9uIGlkPVwibW9kYWwtY2xvc2UtYnRuXCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiPkdvdCBJdCBcdTIwMTQgQmFjayB0byBTY29wZTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWNsb3NlLWJ0bicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGxhYkF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5TdGFnZUNsZWFyTW9kYWwoZGJJZDogc3RyaW5nLCBib251czogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZW50cnkgPSBEQVRBQkFTRV9FTlRSSUVTLmZpbmQoKGQpID0+IGQuaWQgPT09IGRiSWQpO1xuICAgIHRoaXMuYWN0aXZlTW9kYWwgPSAnc3RhZ2VfY2xlYXInO1xuICAgIHRoaXMubW9kYWxDb250ZW50LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWRnZSBlbWVyYWxkXCI+U1RBR0UgJHt0aGlzLnN0YWdlSW5kZXggKyAxfSBWRVJJRklFRCAvLyArJHtib251c30gUFRTPC9kaXY+XG4gICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPkRhdGFiYXNlIEVudHJ5IFVubG9ja2VkITwvaDI+XG4gICAgICAke1xuICAgICAgICBlbnRyeVxuICAgICAgICAgID8gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZGItY2FyZCB1bmxvY2tlZFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJkYi1jb2RlXCI+JHtlbnRyeS5jb2RlfTwvZGl2PlxuICAgICAgICAgIDxoMz4ke2VudHJ5LnRpdGxlfTwvaDM+XG4gICAgICAgICAgPHAgY2xhc3M9XCJkYi1oZWFkbGluZVwiPiR7ZW50cnkuaGVhZGxpbmV9PC9wPlxuICAgICAgICAgIDxwPiR7ZW50cnkuYm9keX08L3A+XG4gICAgICAgICAgPHVsIGNsYXNzPVwiZGItZmFjdHNcIj4ke2VudHJ5LmtleUZhY3RzLm1hcCgoZikgPT4gYDxsaT4ke2Z9PC9saT5gKS5qb2luKCcnKX08L3VsPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGBcbiAgICAgICAgICA6ICcnXG4gICAgICB9XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYWN0aW9uc1wiPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLW5leHQtc3RhZ2VcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCI+QWR2YW5jZSB0byBTdGFnZSAke3RoaXMuc3RhZ2VJbmRleCArIDJ9IFx1MjE5MjwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LXN0YWdlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgbGFiQXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIHRoaXMubG9hZFN0YWdlKHRoaXMuc3RhZ2VJbmRleCArIDEsIHRydWUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuVmljdG9yeU1vZGFsKGRiSWQ6IHN0cmluZywgYm9udXM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGVudHJ5ID0gREFUQUJBU0VfRU5UUklFUy5maW5kKChkKSA9PiBkLmlkID09PSBkYklkKTtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsID0gJ3ZpY3RvcnknO1xuICAgIHRoaXMubW9kYWxDb250ZW50LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWRnZSBlbWVyYWxkXCI+TUlTU0lPTiBDT01QTEVURSAvLyBBTEwgMyBTVEFHRVMgREVDT0RFRDwvZGl2PlxuICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5LMi0xOGIgU3BlY3RyYWwgUmVwb3J0IENvbXBsZXRlITwvaDI+XG4gICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj5cbiAgICAgICAgRmluYWwgU2NvcmU6IDxzdHJvbmc+JHt0aGlzLnNjb3JlfSBwdHM8L3N0cm9uZz4gXHUwMEI3IFNlbnNvciBSZWNhbGlicmF0aW9uczogPHN0cm9uZz4ke3RoaXMucmVjYWxpYnJhdGlvbnNDb3VudH08L3N0cm9uZz4gXHUwMEI3IERhdGFiYXNlOiA8c3Ryb25nPiR7dGhpcy5zYXZlRGF0YS51bmxvY2tlZERiSWRzLmxlbmd0aH0vJHtEQVRBQkFTRV9FTlRSSUVTLmxlbmd0aH0gVW5sb2NrZWQ8L3N0cm9uZz5cbiAgICAgIDwvcD5cbiAgICAgICR7XG4gICAgICAgIGVudHJ5XG4gICAgICAgICAgPyBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJkYi1jYXJkIHVubG9ja2VkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImRiLWNvZGVcIj4ke2VudHJ5LmNvZGV9PC9kaXY+XG4gICAgICAgICAgPGgzPiR7ZW50cnkudGl0bGV9PC9oMz5cbiAgICAgICAgICA8cCBjbGFzcz1cImRiLWhlYWRsaW5lXCI+JHtlbnRyeS5oZWFkbGluZX08L3A+XG4gICAgICAgICAgPHA+JHtlbnRyeS5ib2R5fTwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgXG4gICAgICAgICAgOiAnJ1xuICAgICAgfVxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWFjdGlvbnNcIj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1vcGVuLWRiLWVuZFwiIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiPlZpZXcgRnVsbCBEYXRhYmFzZTwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXJlcGxheS1hbGxcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCI+UGxheSBBZ2FpbiAoU3RhZ2UgMSk8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tb3Blbi1kYi1lbmQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBsYWJBdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMub3BlbkRhdGFiYXNlTW9kYWwoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcGxheS1hbGwnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBsYWJBdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgdGhpcy5zY29yZSA9IDA7XG4gICAgICB0aGlzLnJlY2FsaWJyYXRpb25zQ291bnQgPSAwO1xuICAgICAgdGhpcy5zdGFydEdhbWVwbGF5KDAsIGZhbHNlKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkRhdGFiYXNlTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVNb2RhbCA9ICdkYXRhYmFzZSc7XG4gICAgY29uc3QgY2FyZHNIdG1sID0gREFUQUJBU0VfRU5UUklFUy5tYXAoKGVudHJ5KSA9PiB7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMuc2F2ZURhdGEudW5sb2NrZWREYklkcy5pbmNsdWRlcyhlbnRyeS5pZCk7XG4gICAgICBpZiAoIXVubG9ja2VkKSB7XG4gICAgICAgIHJldHVybiBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cImRiLWNhcmQgbG9ja2VkLWVudHJ5XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGItY29kZVwiPiR7ZW50cnkuY29kZX0gLy8gTE9DS0VEPC9kaXY+XG4gICAgICAgICAgICA8aDM+JHtlbnRyeS50aXRsZX08L2gzPlxuICAgICAgICAgICAgPHA+Q29tcGxldGUgU3RhZ2UgJHtlbnRyeS5zdGFnZUlkfSB0byBkZWNyeXB0IHRoaXMgSldTVCBleG9wbGFuZXQgcmVjb3JkLjwvcD5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgIH1cbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJkYi1jYXJkIHVubG9ja2VkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImRiLWNvZGVcIj4ke2VudHJ5LmNvZGV9IC8vIERFQ1JZUFRFRDwvZGl2PlxuICAgICAgICAgIDxoMz4ke2VudHJ5LnRpdGxlfTwvaDM+XG4gICAgICAgICAgPHAgY2xhc3M9XCJkYi1oZWFkbGluZVwiPiR7ZW50cnkuaGVhZGxpbmV9PC9wPlxuICAgICAgICAgIDxwPiR7ZW50cnkuYm9keX08L3A+XG4gICAgICAgICAgPHVsIGNsYXNzPVwiZGItZmFjdHNcIj4ke2VudHJ5LmtleUZhY3RzLm1hcCgoZikgPT4gYDxsaT4ke2Z9PC9saT5gKS5qb2luKCcnKX08L3VsPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfSkuam9pbignJyk7XG5cbiAgICB0aGlzLm1vZGFsQ29udGVudC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFkZ2VcIj5FWE9QTEFORVQgREFUQUJBU0UgLy8gSzItMThiPC9kaXY+XG4gICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPkRlY3J5cHRlZCBTY2llbmNlIFJlY29yZHMgKCR7dGhpcy5zYXZlRGF0YS51bmxvY2tlZERiSWRzLmxlbmd0aH0vJHtEQVRBQkFTRV9FTlRSSUVTLmxlbmd0aH0pPC9oMj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1zY3JvbGxcIj4ke2NhcmRzSHRtbH08L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1hY3Rpb25zXCI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJtb2RhbC1jbG9zZS1idG5cIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCI+Q2xvc2UgRGF0YWJhc2U8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1jbG9zZS1idG4nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBsYWJBdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuR2xvc3NhcnlNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsID0gJ2dsb3NzYXJ5JztcbiAgICBjb25zdCBpdGVtc0h0bWwgPSBHTE9TU0FSWV9JVEVNUy5tYXAoXG4gICAgICAoZykgPT4gYFxuICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWl0ZW1cIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWhlYWRcIj5cbiAgICAgICAgICA8c3Ryb25nPiR7Zy50ZXJtfTwvc3Ryb25nPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZ2xvc3NhcnktY2F0XCI+JHtnLmNhdGVnb3J5fTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxwPiR7Zy5kZWZpbml0aW9ufTwvcD5cbiAgICAgICAgPHAgY2xhc3M9XCJnbG9zc2FyeS1leFwiPjxlbT5FeGFtcGxlOjwvZW0+ICR7Zy5leGFtcGxlfTwvcD5cbiAgICAgIDwvZGl2PlxuICAgIGAsXG4gICAgKS5qb2luKCcnKTtcblxuICAgIHRoaXMubW9kYWxDb250ZW50LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWRnZVwiPkZJRUxEIEdVSURFIC8vIEstMTIgR0xPU1NBUlk8L2Rpdj5cbiAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+U3BlY3Ryb3Njb3B5ICZhbXA7IEV4b3BsYW5ldCBUZXJtczwvaDI+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtc2Nyb2xsXCI+JHtpdGVtc0h0bWx9PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYWN0aW9uc1wiPlxuICAgICAgICA8YnV0dG9uIGlkPVwibW9kYWwtY2xvc2UtYnRuXCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiPkNsb3NlIEZpZWxkIEd1aWRlPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY2xvc2UtYnRuJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgbGFiQXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjbG9zZU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlTW9kYWwgPSAnbm9uZSc7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZER0ID0gTWF0aC5taW4oMC4xLCBNYXRoLm1heCgwLCBkdCkpO1xuICAgIHRoaXMudGltZSArPSBjbGFtcGVkRHQ7XG5cbiAgICBpZiAodGhpcy5jYWxpYnJhdGlvbkZsYXNoID4gMCkge1xuICAgICAgdGhpcy5jYWxpYnJhdGlvbkZsYXNoID0gTWF0aC5tYXgoMCwgdGhpcy5jYWxpYnJhdGlvbkZsYXNoIC0gY2xhbXBlZER0ICogMi40KTtcbiAgICB9XG4gICAgaWYgKHRoaXMubG9ja0ZsYXNoID4gMCkge1xuICAgICAgdGhpcy5sb2NrRmxhc2ggPSBNYXRoLm1heCgwLCB0aGlzLmxvY2tGbGFzaCAtIGNsYW1wZWREdCAqIDEuOCk7XG4gICAgfVxuXG4gICAgLy8gSW50ZXJtaXR0ZW50IHNlbnNvciBkcmlmdCBkdXJpbmcgYWN0aXZlIGdhbWVwbGF5IChwYXVzZWQgd2hpbGUgcmVhZGluZyBtb2RhbHMgb3IgdHV0b3JpYWwpXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMudHV0b3JpYWxBY3RpdmUgJiYgdGhpcy5hY3RpdmVNb2RhbCA9PT0gJ25vbmUnKSB7XG4gICAgICBpZiAoTWF0aC5hYnModGhpcy5zZW5zb3JEcmlmdFBwbSkgPCAxKSB7XG4gICAgICAgIHRoaXMuZHJpZnRUaW1lclNlYyAtPSBjbGFtcGVkRHQ7XG4gICAgICAgIGlmICh0aGlzLmRyaWZ0VGltZXJTZWMgPD0gMCkge1xuICAgICAgICAgIHRoaXMudHJpZ2dlckRyaWZ0KCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckZyYW1lKCk6IHZvaWQge1xuICAgIHRoaXMudmlzdWFsaXplci5yZW5kZXIoe1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHRpbWU6IHRoaXMudGltZSxcbiAgICAgIHN0YWdlOiBTVEFHRVNbdGhpcy5zdGFnZUluZGV4XSxcbiAgICAgIHBhcmFtczogdGhpcy5wYXJhbXMsXG4gICAgICBzZWxlY3RlZE1vZGVsOiB0aGlzLnNlbGVjdGVkTW9kZWwsXG4gICAgICBzZW5zb3JEcmlmdFBwbTogdGhpcy5zZW5zb3JEcmlmdFBwbSxcbiAgICAgIGZpdFBlcmNlbnQ6IHRoaXMuZml0UGVyY2VudCxcbiAgICAgIGNhbGlicmF0aW9uRmxhc2g6IHRoaXMuY2FsaWJyYXRpb25GbGFzaCxcbiAgICAgIGxvY2tGbGFzaDogdGhpcy5sb2NrRmxhc2gsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0TG9vcCgpOiB2b2lkIHtcbiAgICB0aGlzLmxhc3RGcmFtZU1zID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgY29uc3QgdGljayA9IChub3c6IG51bWJlcikgPT4ge1xuICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCAobm93IC0gdGhpcy5sYXN0RnJhbWVNcykgLyAxMDAwKSk7XG4gICAgICB0aGlzLmxhc3RGcmFtZU1zID0gbm93O1xuICAgICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICAgIHRoaXMucmVuZGVyRnJhbWUoKTtcbiAgICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gICAgfTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBzdGFnZSA9IFNUQUdFU1t0aGlzLnN0YWdlSW5kZXhdO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogMyxcbiAgICAgIHN0YWdlSW5kZXg6IHRoaXMuc3RhZ2VJbmRleCxcbiAgICAgIHN0YWdlVGl0bGU6IHN0YWdlLnRpdGxlLFxuICAgICAgZml0UGVyY2VudDogdGhpcy5maXRQZXJjZW50LFxuICAgICAgc2Vuc29yRHJpZnRQcG06IHRoaXMuc2Vuc29yRHJpZnRQcG0sXG4gICAgICBzZWxlY3RlZE1vZGVsOiB0aGlzLnNlbGVjdGVkTW9kZWwsXG4gICAgICBwYXJhbXM6IHsgLi4udGhpcy5wYXJhbXMgfSxcbiAgICAgIHVubG9ja2VkRGJDb3VudDogdGhpcy5zYXZlRGF0YS51bmxvY2tlZERiSWRzLmxlbmd0aCxcbiAgICAgIHR1dG9yaWFsQWN0aXZlOiB0aGlzLnR1dG9yaWFsQWN0aXZlLFxuICAgICAgdHV0b3JpYWxTdGVwOiB0aGlzLnR1dG9yaWFsU3RlcCxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBzdGFnZTogc3RhZ2UuaWQsXG4gICAgICAgIGZpdFBlcmNlbnQ6IHRoaXMuZml0UGVyY2VudCxcbiAgICAgICAgY2FsaWJyYXRlZDogTWF0aC5hYnModGhpcy5zZW5zb3JEcmlmdFBwbSkgPCA0LFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuZ2V0U25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAoMSAvIDYwKSkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2VsZi5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgIH1cbiAgICAgICAgc2VsZi5yZW5kZXJGcmFtZSgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlKCkge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCkge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHNldFBhcmFtcyhwYXJ0aWFsOiBQYXJ0aWFsPEF0bW9zcGhlcmVQYXJhbXM+KSB7XG4gICAgICAgIHNlbGYucGFyYW1zID0geyAuLi5zZWxmLnBhcmFtcywgLi4ucGFydGlhbCB9O1xuICAgICAgICBzZWxmLnJlY29tcHV0ZUZpdCgpO1xuICAgICAgICBzZWxmLnN5bmNVSSgpO1xuICAgICAgICBzZWxmLnJlbmRlckZyYW1lKCk7XG4gICAgICB9LFxuICAgICAgc2VsZWN0TW9kZWwobW9kZWw6IEludGVyaW9yTW9kZWxJZCkge1xuICAgICAgICBzZWxmLnNlbGVjdGVkTW9kZWwgPSBtb2RlbDtcbiAgICAgICAgc2VsZi5yZWNvbXB1dGVGaXQoKTtcbiAgICAgICAgc2VsZi5zeW5jVUkoKTtcbiAgICAgICAgc2VsZi5yZW5kZXJGcmFtZSgpO1xuICAgICAgfSxcbiAgICAgIHJlY2FsaWJyYXRlKCkge1xuICAgICAgICBzZWxmLnJlY2FsaWJyYXRlU2Vuc29yKCk7XG4gICAgICB9LFxuICAgICAgdHJpZ2dlckRyaWZ0KHBwbT86IG51bWJlcikge1xuICAgICAgICBzZWxmLnRyaWdnZXJEcmlmdChwcG0sIGZhbHNlKTtcbiAgICAgIH0sXG4gICAgICBzdWJtaXRWZXJpZmljYXRpb24oKSB7XG4gICAgICAgIHJldHVybiBzZWxmLnN1Ym1pdFZlcmlmaWNhdGlvbigpO1xuICAgICAgfSxcbiAgICAgIHNraXBUdXRvcmlhbCgpIHtcbiAgICAgICAgc2VsZi5maW5pc2hUdXRvcmlhbCgpO1xuICAgICAgfSxcbiAgICAgIGRpc21pc3NNb2RhbCgpIHtcbiAgICAgICAgc2VsZi5jbG9zZU1vZGFsKCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cblxud2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ0RPTUNvbnRlbnRMb2FkZWQnLCAoKSA9PiB7XG4gIG5ldyBIeWNlYW5HYW1lQXBwKCk7XG59KTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FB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Y0FBYztBQUFBLFFBQzdDLGdCQUFnQixLQUFLO0FBQUEsUUFDckIsY0FBYyxLQUFLO0FBQUEsUUFDbkIsUUFBUTtBQUFBLFVBQ04sT0FBTyxNQUFNO0FBQUEsVUFDYixZQUFZLEtBQUs7QUFBQSxVQUNqQixZQUFZLEtBQUssSUFBSSxLQUFLLGNBQWMsSUFBSTtBQUFBLFFBQzlDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLHVCQUE2QjtBQUNuQyxZQUFNLE9BQU87QUFDYixhQUFPLE9BQU87QUFBQSxRQUNaLElBQUksUUFBUTtBQUNWLGlCQUFPLEtBQUssWUFBWTtBQUFBLFFBQzFCO0FBQUEsUUFDQSxJQUFJLFNBQWlCO0FBQ25CLGdCQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxLQUFLLFdBQVcsSUFBSSxHQUFHLENBQUM7QUFDdkQsZ0JBQU0sS0FBSyxVQUFVO0FBQ3JCLG1CQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixpQkFBSyxlQUFlLEVBQUU7QUFBQSxVQUN4QjtBQUNBLGVBQUssWUFBWTtBQUFBLFFBQ25CO0FBQUEsUUFDQSxRQUFRO0FBQ04sZUFBSyxTQUFTO0FBQUEsUUFDaEI7QUFBQSxRQUNBLFNBQVM7QUFDUCxlQUFLLFNBQVM7QUFBQSxRQUNoQjtBQUFBLFFBQ0EsVUFBVSxTQUFvQztBQUM1QyxlQUFLLFNBQVMsRUFBRSxHQUFHLEtBQUssUUFBUSxHQUFHLFFBQVE7QUFDM0MsZUFBSyxhQUFhO0FBQ2xCLGVBQUssT0FBTztBQUNaLGVBQUssWUFBWTtBQUFBLFFBQ25CO0FBQUEsUUFDQSxZQUFZLE9BQXdCO0FBQ2xDLGVBQUssZ0JBQWdCO0FBQ3JCLGVBQUssYUFBYTtBQUNsQixlQUFLLE9BQU87QUFDWixlQUFLLFlBQVk7QUFBQSxRQUNuQjtBQUFBLFFBQ0EsY0FBYztBQUNaLGVBQUssa0JBQWtCO0FBQUEsUUFDekI7QUFBQSxRQUNBLGFBQWEsS0FBYztBQUN6QixlQUFLLGFBQWEsS0FBSyxLQUFLO0FBQUEsUUFDOUI7QUFBQSxRQUNBLHFCQUFxQjtBQUNuQixpQkFBTyxLQUFLLG1CQUFtQjtBQUFBLFFBQ2pDO0FBQUEsUUFDQSxlQUFlO0FBQ2IsZUFBSyxlQUFlO0FBQUEsUUFDdEI7QUFBQSxRQUNBLGVBQWU7QUFDYixlQUFLLFdBQVc7QUFBQSxRQUNsQjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLFNBQU8saUJBQWlCLG9CQUFvQixNQUFNO0FBQ2hELFFBQUksY0FBYztBQUFBLEVBQ3BCLENBQUM7IiwKICAibmFtZXMiOiBbXQp9Cg==
