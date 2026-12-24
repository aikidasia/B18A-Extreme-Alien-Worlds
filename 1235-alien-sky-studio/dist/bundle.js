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
  var StudioAudio = class {
    audio;
    unlocked = false;
    loaded = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.58,
        muteStorageKey: "alien_sky_sim_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/ambient_studio.mp3",
        tick: "assets/audio/sfx_tick.wav",
        toggle: "assets/audio/sfx_toggle.wav",
        planet: "assets/audio/sfx_planet.wav",
        success: "assets/audio/sfx_success.wav",
        close: "assets/audio/sfx_close.wav",
        popup: "assets/audio/sfx_popup.wav",
        click: "assets/audio/sfx_click.wav"
      });
    }
    unlockAndStartBgm() {
      if (this.unlocked) return;
      this.unlocked = true;
      this.audio.unlock();
      void this.preload().then(() => {
        this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 1200 });
      });
    }
    play(name, opts) {
      if (!this.unlocked) return;
      const minGapMs = name === "tick" ? 55 : opts?.minGapMs ?? 45;
      this.audio.playSfx(name, {
        volume: name === "tick" ? 0.35 : 0.6,
        rate: opts?.rate ?? 1,
        jitter: opts?.jitter ?? (name === "tick" ? 0.04 : 0.02),
        minGapMs
      });
    }
    toggleMute() {
      this.unlockAndStartBgm();
      const muted = this.audio.toggleMute();
      if (!muted) {
        this.play("click");
      }
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/optics.ts
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  function lerp(a, b, t) {
    return a + (b - a) * clamp(t, 0, 1);
  }
  function rgbToCss(c, alpha = 1) {
    const r = Math.round(clamp(c.r, 0, 255));
    const g = Math.round(clamp(c.g, 0, 255));
    const b = Math.round(clamp(c.b, 0, 255));
    return alpha >= 0.999 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
  }
  function mixRgb(a, b, t) {
    const k = clamp(t, 0, 1);
    return {
      r: a.r + (b.r - a.r) * k,
      g: a.g + (b.g - a.g) * k,
      b: a.b + (b.b - a.b) * k
    };
  }
  function planckRadiance(wavelengthNm, tempK) {
    const lambdaM = wavelengthNm * 1e-9;
    const h = 662607015e-42;
    const c = 299792458;
    const kB = 1380649e-29;
    const exponent = h * c / (lambdaM * kB * tempK);
    return 1 / (Math.pow(lambdaM, 5) * (Math.exp(Math.min(exponent, 80)) - 1));
  }
  function computeBlackbodySpectrum(tempK) {
    const t = clamp(tempK, 2500, 14e3);
    const rRaw = planckRadiance(650, t);
    const gRaw = planckRadiance(550, t);
    const bRaw = planckRadiance(450, t);
    const maxVal = Math.max(rRaw, gRaw, bRaw, 1e-30);
    return [
      Math.pow(rRaw / maxVal, 0.72),
      Math.pow(gRaw / maxVal, 0.72),
      Math.pow(bRaw / maxVal, 0.72)
    ];
  }
  function getStarSpectralClass(tempK) {
    if (tempK < 3700) return "M-Dwarf";
    if (tempK < 5200) return "K-Star";
    if (tempK < 6100) return "G-Star";
    if (tempK < 7600) return "F-Star";
    if (tempK < 9800) return "A-Star";
    return "B-Giant";
  }
  var AEROSOL_LABELS = {
    clear: "Clear Air",
    iron_dust: "Iron-Oxide Dust",
    tholin_haze: "Orange Tholin Haze",
    sulfuric_cloud: "Sulfuric Clouds",
    sodium_silicate: "Sodium-Silicate",
    methane_ice: "Methane Ice Haze",
    volcanic_ash: "Volcanic Sulfur Ash"
  };
  var AEROSOL_PROFILES = {
    clear: {
      scatterTint: [0.96, 0.98, 1],
      absorption: [0.16, 0.22, 0.3],
      sunsetAureoleBias: [1, 0.78, 0.52],
      diffusion: 0.15
    },
    iron_dust: {
      // Mars: fine ~1.5um iron dust absorbs blue at wide angles (butterscotch day),
      // but forward-scatters blue around the low sun (eerie blue Martian sunset!)
      scatterTint: [1.08, 0.68, 0.42],
      absorption: [0.18, 0.45, 0.92],
      sunsetAureoleBias: [0.46, 0.74, 1.25],
      diffusion: 0.48
    },
    tholin_haze: {
      // Titan: dense organic tholin haze strongly absorbs blue/violet -> deep tangerine-amber
      scatterTint: [1.12, 0.56, 0.14],
      absorption: [0.12, 0.52, 1.55],
      sunsetAureoleBias: [1.12, 0.66, 0.22],
      diffusion: 0.82
    },
    sulfuric_cloud: {
      // Venus: ultra-dense pale yellow-ochre sulfuric cloud deck
      scatterTint: [1.04, 0.92, 0.58],
      absorption: [0.15, 0.24, 0.62],
      sunsetAureoleBias: [1.05, 0.85, 0.48],
      diffusion: 0.95
    },
    sodium_silicate: {
      // Hot Jupiter: sodium D-line absorbs yellow-green, leaving deep indigo-magenta
      scatterTint: [0.76, 0.34, 0.96],
      absorption: [0.35, 0.95, 0.28],
      sunsetAureoleBias: [1.05, 0.45, 0.95],
      diffusion: 0.52
    },
    methane_ice: {
      // Cold outer world: methane strongly absorbs red -> glowing teal-emerald haze
      scatterTint: [0.22, 0.92, 0.84],
      absorption: [1.35, 0.22, 0.24],
      sunsetAureoleBias: [0.34, 0.98, 0.94],
      diffusion: 0.65
    },
    volcanic_ash: {
      // Active volcanic sulfur & ash: smoky amber-crimson
      scatterTint: [1.02, 0.44, 0.24],
      absorption: [0.25, 0.72, 1.25],
      sunsetAureoleBias: [1.15, 0.46, 0.22],
      diffusion: 0.7
    }
  };
  function computeSkyOptics(params) {
    const starSpec = computeBlackbodySpectrum(params.starTempK);
    const rayNorm = clamp(params.rayleigh / 100, 0, 1);
    const aerNorm = clamp(params.aerosol / 100, 0, 1);
    const elevDeg = clamp(params.solarElevation, 1, 85);
    const elevRad = elevDeg * Math.PI / 180;
    const airmass = clamp(1 / (Math.sin(elevRad) + 0.085), 1, 11.5);
    const sunsetFactor = clamp((24 - elevDeg) / 21, 0, 1);
    const sigmaR = [0.16, 0.56, 1.72];
    const profile = AEROSOL_PROFILES[params.aerosolType];
    const rayDepth = rayNorm * 1.65;
    const aerDepth = aerNorm * 1.65;
    const tauSun = [
      (rayDepth * sigmaR[0] + aerDepth * profile.absorption[0]) * (airmass * 0.23),
      (rayDepth * sigmaR[1] + aerDepth * profile.absorption[1]) * (airmass * 0.23),
      (rayDepth * sigmaR[2] + aerDepth * profile.absorption[2]) * (airmass * 0.23)
    ];
    const transmittedSun = [
      starSpec[0] * Math.exp(-tauSun[0]),
      starSpec[1] * Math.exp(-tauSun[1]),
      starSpec[2] * Math.exp(-tauSun[2])
    ];
    const rayWeight = Math.pow(rayNorm, 0.82);
    const aerWeight = Math.pow(aerNorm, 1.05);
    const twilightDim = 1 - sunsetFactor * 0.54;
    const zenithLin = [0, 0, 0];
    const midLin = [0, 0, 0];
    const horizonLin = [0, 0, 0];
    for (let i = 0; i < 3; i++) {
      const rayScatter = starSpec[i] * sigmaR[i] * rayWeight * 1.05;
      const aerScatter = starSpec[i] * profile.scatterTint[i] * aerWeight * 0.82;
      const absorbZenith = Math.exp(-aerDepth * profile.absorption[i] * 0.62);
      const zBase = (rayScatter * (1 - aerWeight * 0.52) + aerScatter) * absorbZenith * twilightDim;
      zenithLin[i] = clamp(zBase, 0.012, 1.65);
      const longPathLight = lerp(starSpec[i], transmittedSun[i], sunsetFactor * 0.68);
      const mRay = longPathLight * sigmaR[i] * rayWeight * 1.08;
      const mAer = longPathLight * profile.scatterTint[i] * aerWeight * 1.02;
      const absorbMid = Math.exp(-aerDepth * profile.absorption[i] * 0.42);
      midLin[i] = clamp((mRay * (1 - aerWeight * 0.52) + mAer) * absorbMid * (1 - sunsetFactor * 0.24), 0.015, 1.65);
      const hTrans = transmittedSun[i];
      const hRayGlow = hTrans * (0.58 + sigmaR[i] * 0.48 * (1 - sunsetFactor * 0.82)) * (0.3 + rayWeight * 1.05);
      const hAerGlow = lerp(starSpec[i], hTrans, 0.45) * profile.scatterTint[i] * aerWeight * (1.08 + sunsetFactor * 0.28);
      const atmoPresence = clamp(rayNorm * 1.5 + aerNorm * 1.5, 0, 1);
      horizonLin[i] = clamp((hRayGlow * (1 - aerWeight * 0.44) + hAerGlow) * atmoPresence, 0.015, 1.75);
    }
    if (sunsetFactor > 0.12 && rayNorm > 0.2 && params.aerosolType === "clear") {
      const warmBoost = sunsetFactor * clamp(rayNorm * 1.15, 0, 1) * (1 - aerNorm * 0.45);
      horizonLin[0] = clamp(horizonLin[0] + warmBoost * starSpec[0] * 0.88, 0, 1.85);
      horizonLin[1] = clamp(horizonLin[1] + warmBoost * starSpec[1] * 0.28, 0, 1.85);
      horizonLin[2] = clamp(horizonLin[2] * (1 - warmBoost * 0.58), 0.015, 1.85);
      midLin[0] = clamp(midLin[0] + warmBoost * starSpec[0] * 0.24, 0, 1.65);
    }
    const toRgb = (lin) => {
      const map = (v) => {
        const mapped = v / (0.56 + v);
        return clamp(Math.pow(mapped, 0.84), 0, 1);
      };
      let r = map(lin[0]);
      let g = map(lin[1]);
      let b = map(lin[2]);
      const avg = (r + g + b) / 3;
      const sat = 1.24;
      r = clamp(avg + (r - avg) * sat, 0, 1);
      g = clamp(avg + (g - avg) * sat, 0, 1);
      b = clamp(avg + (b - avg) * sat, 0, 1);
      return { r: r * 255, g: g * 255, b: b * 255 };
    };
    const zenith = toRgb(zenithLin);
    const midSky = toRgb(midLin);
    const horizon = toRgb(horizonLin);
    const sunMax = Math.max(transmittedSun[0], transmittedSun[1], transmittedSun[2], 0.08);
    const sunDisc = {
      r: clamp(Math.pow(transmittedSun[0] / sunMax, 0.65) * 255, 40, 255),
      g: clamp(Math.pow(transmittedSun[1] / sunMax, 0.65) * 255, 35, 255),
      b: clamp(Math.pow(transmittedSun[2] / sunMax, 0.65) * 255, 35, 255)
    };
    const aureoleLin = [
      lerp(sunDisc.r / 255, starSpec[0] * profile.sunsetAureoleBias[0], sunsetFactor * (0.35 + aerNorm * 0.65)),
      lerp(sunDisc.g / 255, starSpec[1] * profile.sunsetAureoleBias[1], sunsetFactor * (0.35 + aerNorm * 0.65)),
      lerp(sunDisc.b / 255, starSpec[2] * profile.sunsetAureoleBias[2], sunsetFactor * (0.35 + aerNorm * 0.65))
    ];
    const aureoleMax = Math.max(aureoleLin[0], aureoleLin[1], aureoleLin[2], 0.1);
    const aureole = {
      r: clamp(aureoleLin[0] / aureoleMax * 255, 0, 255),
      g: clamp(aureoleLin[1] / aureoleMax * 255, 0, 255),
      b: clamp(aureoleLin[2] / aureoleMax * 255, 0, 255)
    };
    const starlight = {
      r: Math.round(starSpec[0] * 255),
      g: Math.round(starSpec[1] * 255),
      b: Math.round(starSpec[2] * 255)
    };
    const groundRim = mixRgb(horizon, aureole, 0.45);
    const zenithLuma = (zenith.r * 0.299 + zenith.g * 0.587 + zenith.b * 0.114) / 255;
    const starVisibility = clamp((0.46 - zenithLuma) * 2.4, 0, 0.95);
    const scatMax = Math.max(midLin[0], midLin[1], midLin[2], 0.28);
    const scatteredWaves = [
      clamp(midLin[0] / scatMax, 0.05, 1),
      clamp(midLin[1] / scatMax, 0.05, 1),
      clamp(midLin[2] / scatMax, 0.05, 1)
    ];
    const peakWavelengthNm = Math.round(2897771 / clamp(params.starTempK, 2500, 14e3));
    return {
      zenith,
      midSky,
      horizon,
      sunDisc,
      aureole,
      starlight,
      groundRim,
      peakWavelengthNm,
      starSpectralClass: getStarSpectralClass(params.starTempK),
      airmass,
      incomingWaves: starSpec,
      scatteredWaves,
      starVisibility
    };
  }
  function evaluateWorldMatch(params, world) {
    const tempDiff = (params.starTempK - world.target.starTempK) / 1450;
    const rayDiff = (params.rayleigh - world.target.rayleigh) / 22;
    const aerDiff = (params.aerosol - world.target.aerosol) / 22;
    const paramDist = Math.sqrt(
      tempDiff * tempDiff * 0.36 + rayDiff * rayDiff * 0.32 + aerDiff * aerDiff * 0.32
    );
    const paramScore = clamp(Math.exp(-paramDist * paramDist * 0.62), 0, 1);
    const liveDay = computeSkyOptics({
      ...params,
      aerosolType: world.aerosolType,
      solarElevation: 55
    });
    const targetDay = computeSkyOptics({
      ...world.target,
      aerosolType: world.aerosolType,
      solarElevation: 55
    });
    const liveSunset = computeSkyOptics({
      ...params,
      aerosolType: world.aerosolType,
      solarElevation: 5
    });
    const targetSunset = computeSkyOptics({
      ...world.target,
      aerosolType: world.aerosolType,
      solarElevation: 5
    });
    const colorSimilarity = (a, b) => {
      const dr = (a.r - b.r) / 255;
      const dg = (a.g - b.g) / 255;
      const db = (a.b - b.b) / 255;
      const dist = Math.sqrt(dr * dr + dg * dg + db * db) / Math.sqrt(3);
      return clamp(1 - dist * 1.45, 0, 1);
    };
    const dayMatch = (colorSimilarity(liveDay.midSky, targetDay.midSky) + colorSimilarity(liveDay.horizon, targetDay.horizon)) * 0.5;
    const sunsetMatch = (colorSimilarity(liveSunset.horizon, targetSunset.horizon) + colorSimilarity(liveSunset.aureole, targetSunset.aureole)) * 0.5;
    const combined = paramScore * 0.65 + (dayMatch * 0.5 + sunsetMatch * 0.5) * 0.35;
    const percent = Math.round(clamp(combined * 100, 0, 100));
    let stars = 0;
    if (percent >= 96) stars = 3;
    else if (percent >= 92) stars = 2;
    else if (percent >= 88) stars = 1;
    let hint = "Spot on! Click Submit Sky to verify your render.";
    if (percent < 88) {
      const absTemp = Math.abs(tempDiff);
      const absRay = Math.abs(rayDiff);
      const absAer = Math.abs(aerDiff);
      if (absTemp >= absRay && absTemp >= absAer) {
        hint = params.starTempK < world.target.starTempK ? "Starlight is too cool \u2014 slide Host-Star Temperature higher." : "Starlight is too hot \u2014 slide Host-Star Temperature lower.";
      } else if (absRay >= absAer) {
        hint = params.rayleigh < world.target.rayleigh ? "Atmosphere is too thin \u2014 increase Rayleigh Scattering." : "Too much gas scattering \u2014 lower Rayleigh Scattering.";
      } else {
        hint = params.aerosol < world.target.aerosol ? "Sky is too clear \u2014 add more Aerosols & Dust Haze." : "Too hazy \u2014 reduce Aerosols & Dust Haze.";
      }
    } else if (percent < 96) {
      hint = "Great match! Fine-tune for 3 stars, or click Submit Sky now.";
    }
    return {
      percent,
      stars,
      passed: percent >= 88,
      hint,
      dayMatch: Math.round(dayMatch * 100),
      sunsetMatch: Math.round(sunsetMatch * 100)
    };
  }

  // src/oscilloscope.ts
  var OpticsOscilloscope = class {
    canvas;
    ctx;
    width = 280;
    height = 112;
    dpr = 1;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D context for oscilloscope");
      }
      this.ctx = ctx;
      this.resize();
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      this.width = Math.max(120, Math.round(rect.width || 280));
      this.height = Math.max(60, Math.round(rect.height || 110));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
    }
    render(timeSec, optics) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.fillStyle = "#060c18";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.13)";
      ctx.lineWidth = 1;
      const cols = 6;
      const rows = 4;
      for (let c = 1; c < cols; c++) {
        const x = Math.round(w / cols * c) + 0.5;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let r = 1; r < rows; r++) {
        const y = Math.round(h / rows * r) + 0.5;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      const midY = h * 0.5;
      ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(w, midY);
      ctx.stroke();
      const maxAmp = h * 0.38;
      const channels = [
        { idx: 0, color: "#f87171", glow: "rgba(248, 113, 113, 0.45)", freq: 2.2, speed: 2.3 },
        // 650nm Red (longer wave)
        { idx: 1, color: "#4ade80", glow: "rgba(74, 222, 128, 0.45)", freq: 3.1, speed: 3.1 },
        // 550nm Green (medium wave)
        { idx: 2, color: "#60a5fa", glow: "rgba(96, 165, 250, 0.55)", freq: 4.3, speed: 4.1 }
        // 450nm Blue (short wave)
      ];
      ctx.save();
      ctx.setLineDash([3, 4]);
      ctx.lineWidth = 1;
      for (const ch of channels) {
        const amp = optics.incomingWaves[ch.idx] * maxAmp * 0.85;
        ctx.strokeStyle = ch.glow;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 4) {
          const t = x / w;
          const y = midY + Math.sin(t * Math.PI * 2 * ch.freq - timeSec * ch.speed) * amp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();
      ctx.save();
      for (const ch of channels) {
        const amp = optics.scatteredWaves[ch.idx] * maxAmp;
        ctx.strokeStyle = ch.color;
        ctx.lineWidth = 2.2;
        ctx.shadowColor = ch.color;
        ctx.shadowBlur = 7;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 3) {
          const t = x / w;
          const env = 0.85 + 0.15 * Math.sin(t * Math.PI);
          const y = midY + Math.sin(t * Math.PI * 2 * ch.freq - timeSec * ch.speed) * amp * env;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = "rgba(186, 230, 253, 0.72)";
      ctx.font = "9px SpaceMono, monospace";
      ctx.fillText("SOLID: SKY   DASH: STAR", 6, 12);
    }
  };

  // src/skyRenderer.ts
  var SkyRenderer = class {
    canvas;
    ctx;
    grainCanvas;
    width = 1280;
    height = 720;
    dpr = 1;
    stars = [];
    dust = [];
    clouds = [];
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) {
        throw new Error("Could not initialize 2D context for sky canvas");
      }
      this.ctx = ctx;
      this.grainCanvas = this.createPainterlyGrainTexture();
      this.initAmbientElements();
      this.resize();
    }
    createPainterlyGrainTexture() {
      const c = document.createElement("canvas");
      c.width = 256;
      c.height = 256;
      const g = c.getContext("2d");
      if (!g) return c;
      g.clearRect(0, 0, 256, 256);
      let seed = 1337;
      const rand = () => {
        seed = seed * 16807 % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let i = 0; i < 420; i++) {
        const x = rand() * 256;
        const y = rand() * 256;
        const w = 18 + rand() * 54;
        const h = 1.5 + rand() * 3.5;
        const bright = rand() > 0.5 ? 255 : 0;
        g.fillStyle = `rgba(${bright},${bright},${bright},${(0.015 + rand() * 0.025).toFixed(3)})`;
        g.fillRect(x, y, w, h);
      }
      return c;
    }
    initAmbientElements() {
      let seed = 4201;
      const rand = () => {
        seed = seed * 16807 % 2147483647;
        return (seed - 1) / 2147483646;
      };
      const starTints = ["#ffffff", "#dbeafe", "#fef3c7", "#e0f2fe", "#fde68a"];
      for (let i = 0; i < 150; i++) {
        this.stars.push({
          nx: rand(),
          ny: rand() * 0.62,
          size: 0.7 + rand() * 1.8,
          phase: rand() * Math.PI * 2,
          tint: starTints[Math.floor(rand() * starTints.length)]
        });
      }
      for (let i = 0; i < 65; i++) {
        this.dust.push({
          nx: rand(),
          ny: 0.15 + rand() * 0.65,
          vx: 8e-3 + rand() * 0.022,
          vy: (rand() - 0.5) * 4e-3,
          radius: 1 + rand() * 2.4,
          alpha: 0.15 + rand() * 0.45
        });
      }
      for (let i = 0; i < 14; i++) {
        this.clouds.push({
          nx: rand(),
          ny: 0.14 + rand() * 0.36,
          w: 0.14 + rand() * 0.24,
          h: 0.024 + rand() * 0.042,
          speed: 3e-3 + rand() * 7e-3,
          opacity: 0.16 + rand() * 0.26
        });
      }
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      this.width = Math.max(1, Math.round(rect.width || window.innerWidth));
      this.height = Math.max(1, Math.round(rect.height || window.innerHeight));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
    }
    render(timeSec, params, optics, world) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      const horizonY = h < 460 ? h * 0.64 : h * 0.66;
      const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
      skyGrad.addColorStop(0, rgbToCss(optics.zenith));
      skyGrad.addColorStop(0.46, rgbToCss(optics.midSky));
      skyGrad.addColorStop(0.84, rgbToCss(mixRgb(optics.midSky, optics.horizon, 0.72)));
      skyGrad.addColorStop(1, rgbToCss(optics.horizon));
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);
      if (optics.starVisibility > 0.03) {
        ctx.save();
        for (const s of this.stars) {
          const twinkle = 0.65 + 0.35 * Math.sin(timeSec * 2.2 + s.phase);
          const verticalFade = Math.max(0, 1 - s.ny / 0.62);
          const alpha = optics.starVisibility * twinkle * verticalFade;
          if (alpha <= 0.02) continue;
          ctx.globalAlpha = alpha;
          ctx.fillStyle = s.tint;
          ctx.beginPath();
          ctx.arc(s.nx * w, s.ny * horizonY, s.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      if (world.hasRings) {
        this.drawPlanetaryRings(ctx, w, horizonY, optics);
      }
      if (world.hasMoons) {
        this.drawCompanionMoon(ctx, w, horizonY, optics);
      }
      const elevNorm = Math.max(0, Math.min(1, (params.solarElevation - 1) / 79));
      const sunX = w * (0.28 + (1 - elevNorm) * 0.24);
      const sunY = horizonY - elevNorm * (horizonY * 0.74) - 8;
      this.drawSunAndAureole(ctx, sunX, sunY, w, h, params, optics);
      this.drawCloudsAndHaze(ctx, w, horizonY, timeSec, params, optics, world);
      ctx.save();
      ctx.globalAlpha = 0.38;
      const pat = ctx.createPattern(this.grainCanvas, "repeat");
      if (pat) {
        ctx.fillStyle = pat;
        ctx.fillRect(0, 0, w, horizonY);
      }
      ctx.restore();
      this.drawPlanetaryHorizon(ctx, w, h, horizonY, sunX, timeSec, params, optics, world);
      if (params.aerosol > 22) {
        this.drawDustMotes(ctx, w, horizonY, timeSec, params, optics);
      }
    }
    drawPlanetaryRings(ctx, w, horizonY, optics) {
      ctx.save();
      ctx.translate(w * 0.62, horizonY * 1.15);
      ctx.rotate(-0.24);
      const rx = Math.max(w * 0.65, 420);
      const ry = horizonY * 0.62;
      const ringAlpha = 0.14 + optics.starVisibility * 0.18;
      ctx.strokeStyle = rgbToCss(mixRgb(optics.horizon, { r: 235, g: 225, b: 210 }, 0.5), ringAlpha);
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = rgbToCss(mixRgb(optics.midSky, { r: 255, g: 245, b: 230 }, 0.6), ringAlpha * 0.65);
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * 0.92, ry * 0.92, 0, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    drawCompanionMoon(ctx, w, horizonY, optics) {
      const mx = w * 0.78;
      const my = horizonY * 0.28;
      const r = Math.min(w, horizonY) * 0.045;
      ctx.save();
      ctx.globalAlpha = 0.32 + optics.starVisibility * 0.45;
      ctx.fillStyle = rgbToCss(mixRgb(optics.starlight, { r: 240, g: 245, b: 255 }, 0.5));
      ctx.beginPath();
      ctx.arc(mx, my, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = rgbToCss(optics.zenith);
      ctx.beginPath();
      ctx.arc(mx + r * 0.42, my - r * 0.12, r * 0.92, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawSunAndAureole(ctx, sunX, sunY, w, h, params, optics) {
      const baseRadius = Math.max(14, Math.min(w, h) * 0.032);
      const sizeScale = params.starTempK < 4e3 ? 1.45 : params.starTempK > 8e3 ? 0.9 : 1.05;
      const sunR = baseRadius * sizeScale;
      const aerNorm = params.aerosol / 100;
      const sunsetFactor = Math.max(0, Math.min(1, (22 - params.solarElevation) / 20));
      const aureoleR = sunR * (5.5 + aerNorm * 5.5 + sunsetFactor * 3);
      const aurGrad = ctx.createRadialGradient(sunX, sunY, sunR * 0.5, sunX, sunY, aureoleR);
      const aureoleStrength = params.aerosolType === "iron_dust" && sunsetFactor > 0.2 ? 0.68 : 0.42 + aerNorm * 0.24;
      aurGrad.addColorStop(0, rgbToCss(optics.aureole, aureoleStrength));
      aurGrad.addColorStop(0.35, rgbToCss(optics.aureole, aureoleStrength * 0.48));
      aurGrad.addColorStop(1, rgbToCss(optics.aureole, 0));
      ctx.fillStyle = aurGrad;
      ctx.beginPath();
      ctx.arc(sunX, sunY, aureoleR, 0, Math.PI * 2);
      ctx.fill();
      const coronaR = sunR * (2.2 + aerNorm * 1.6);
      const corGrad = ctx.createRadialGradient(sunX, sunY, sunR * 0.25, sunX, sunY, coronaR);
      corGrad.addColorStop(0, rgbToCss(optics.sunDisc, 0.95));
      corGrad.addColorStop(0.45, rgbToCss(optics.aureole, 0.5));
      corGrad.addColorStop(1, rgbToCss(optics.aureole, 0));
      ctx.fillStyle = corGrad;
      ctx.beginPath();
      ctx.arc(sunX, sunY, coronaR, 0, Math.PI * 2);
      ctx.fill();
      const discAlpha = params.aerosolType === "sulfuric_cloud" ? Math.max(0.18, 1 - aerNorm * 0.8) : params.aerosolType === "tholin_haze" ? Math.max(0.32, 1 - aerNorm * 0.62) : 0.98;
      ctx.save();
      ctx.globalAlpha = discAlpha;
      ctx.fillStyle = rgbToCss(mixRgb(optics.sunDisc, { r: 255, g: 255, b: 255 }, 0.35));
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR * (1 + aerNorm * 0.25), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawCloudsAndHaze(ctx, w, horizonY, timeSec, params, optics, world) {
      const aerNorm = params.aerosol / 100;
      const cloudVisibility = Math.min(1, 0.2 + aerNorm * 0.85);
      const cloudColor = mixRgb(optics.horizon, optics.aureole, 0.38);
      ctx.save();
      for (const c of this.clouds) {
        const x = ((c.nx + timeSec * c.speed) % 1.35 - 0.175) * w;
        const y = c.ny * horizonY;
        const cw = c.w * w;
        const ch = c.h * horizonY * (world.terrainType === "gas_giant_deck" ? 1.5 : 1);
        const grad = ctx.createRadialGradient(x, y, ch * 0.15, x, y, cw * 0.55);
        const alpha = c.opacity * cloudVisibility * (0.55 + aerNorm * 0.45);
        grad.addColorStop(0, rgbToCss(cloudColor, alpha));
        grad.addColorStop(1, rgbToCss(cloudColor, 0));
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(x, y, cw * 0.55, ch * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      const hazeH = horizonY * (0.18 + aerNorm * 0.26);
      const hazeGrad = ctx.createLinearGradient(0, horizonY - hazeH, 0, horizonY + 8);
      hazeGrad.addColorStop(0, rgbToCss(optics.horizon, 0));
      hazeGrad.addColorStop(1, rgbToCss(optics.horizon, 0.28 + aerNorm * 0.45));
      ctx.fillStyle = hazeGrad;
      ctx.fillRect(0, horizonY - hazeH, w, hazeH + 8);
      ctx.restore();
    }
    drawPlanetaryHorizon(ctx, w, h, horizonY, sunX, timeSec, params, optics, world) {
      const baseTint = {
        r: world.surfaceTint[0],
        g: world.surfaceTint[1],
        b: world.surfaceTint[2]
      };
      const farColor = mixRgb(baseTint, optics.horizon, 0.58);
      this.drawRidgeLayer(ctx, w, h, horizonY - 4, 42, world.terrainType, 0, farColor, optics.groundRim, 0.28);
      if (world.hasWater) {
        this.drawReflectiveWater(ctx, w, h, horizonY, sunX, timeSec, optics, world);
      }
      const midColor = mixRgb(baseTint, optics.midSky, 0.26);
      this.drawRidgeLayer(ctx, w, h, horizonY + 14, 34, world.terrainType, 1, midColor, optics.groundRim, 0.42);
      const nearColor = mixRgb(baseTint, { r: 8, g: 10, b: 16 }, 0.55);
      this.drawRidgeLayer(ctx, w, h, horizonY + 34, 28, world.terrainType, 2, nearColor, optics.groundRim, 0.55);
      if (world.terrainType === "volcanic_caldera") {
        this.drawLavaGlow(ctx, w, h, horizonY, timeSec);
      } else if (world.terrainType === "methane_geysers") {
        this.drawCryoGeysers(ctx, w, horizonY, timeSec, optics);
      } else if (world.terrainType === "gas_giant_deck") {
        this.drawCloudDeckSwirls(ctx, w, h, horizonY, timeSec, optics);
      }
      const floorGrad = ctx.createLinearGradient(0, horizonY + 32, 0, h);
      floorGrad.addColorStop(0, rgbToCss(nearColor, 0.2));
      floorGrad.addColorStop(0.5, rgbToCss(mixRgb(nearColor, { r: 5, g: 8, b: 14 }, 0.7), 0.94));
      floorGrad.addColorStop(1, "#060912");
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, horizonY + 36, w, h - horizonY);
      const bounceGrad = ctx.createRadialGradient(sunX, horizonY + 8, 8, sunX, horizonY + 24, w * 0.35);
      bounceGrad.addColorStop(0, rgbToCss(optics.aureole, 0.14 + params.aerosol / 100 * 0.08));
      bounceGrad.addColorStop(1, rgbToCss(optics.aureole, 0));
      ctx.fillStyle = bounceGrad;
      ctx.fillRect(0, horizonY - 6, w, h - horizonY + 6);
    }
    drawRidgeLayer(ctx, w, h, baseY, amp, terrain, layerIdx, fillColor, rimColor, rimAlpha) {
      const steps = 64;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, h);
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = t * w;
        const dy = this.sampleTerrainHeight(t, terrain, layerIdx) * amp;
        const y = baseY - dy;
        pts.push({ x, y });
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = rgbToCss(fillColor);
      ctx.fill();
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
        else ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.strokeStyle = rgbToCss(rimColor, rimAlpha);
      ctx.lineWidth = layerIdx === 2 ? 2.2 : 1.4;
      ctx.stroke();
      ctx.restore();
    }
    sampleTerrainHeight(t, terrain, layer) {
      const p = layer * 2.17 + 0.5;
      switch (terrain) {
        case "earth_coast": {
          const bay = Math.exp(-Math.pow((t - 0.56) * 4.2, 2));
          const peaks = 0.55 * Math.sin(t * 9.5 + p) + 0.32 * Math.sin(t * 21 + p * 1.7) + 0.2 * Math.cos(t * 37 + p);
          return Math.max(0.02, (peaks * 0.5 + 0.65) * (1 - bay * 0.82));
        }
        case "mars_craters": {
          const crater = Math.sin(t * 11 + p) * 0.45 + Math.cos(t * 24 + p) * 0.22;
          const rim = Math.exp(-Math.pow((t - 0.28 - layer * 0.14) * 9, 2)) * 0.85;
          return Math.max(0.05, 0.45 + crater * 0.5 + rim);
        }
        case "titan_lakes": {
          const lake = Math.exp(-Math.pow((t - 0.52) * 3.6, 2));
          const dunes = 0.5 + 0.38 * Math.sin(t * 8 + p) + 0.15 * Math.sin(t * 19 + p);
          return Math.max(0.01, dunes * (1 - lake * 0.92));
        }
        case "red_dwarf_mesas": {
          const raw = 0.5 + 0.45 * Math.sin(t * 8.5 + p) + 0.2 * Math.sin(t * 17 + p);
          return Math.round(Math.max(0.05, raw) * 4) / 4;
        }
        case "venus_basalt": {
          return Math.max(
            0.08,
            0.42 + 0.35 * Math.sin(t * 7.2 + p) + 0.25 * Math.abs(Math.sin(t * 19 + p))
          );
        }
        case "ocean_archipelago": {
          const island1 = Math.exp(-Math.pow((t - 0.16) * 10, 2)) * 1.1;
          const island2 = Math.exp(-Math.pow((t - 0.84) * 9, 2)) * 0.95;
          const reef = Math.exp(-Math.pow((t - 0.36 - layer * 0.08) * 16, 2)) * 0.4;
          return Math.max(0.01, island1 + island2 + reef);
        }
        case "gas_giant_deck": {
          return Math.max(
            0.05,
            0.38 + 0.3 * Math.sin(t * 12 + p) + 0.22 * Math.sin(t * 25 + p * 1.3) + 0.12 * Math.cos(t * 40 + p)
          );
        }
        case "ice_spires": {
          const s1 = Math.abs(Math.sin(t * 13 + p));
          const s2 = Math.abs(Math.sin(t * 29 + p * 1.9));
          return Math.max(0.05, Math.pow(s1, 2.2) * 0.95 + Math.pow(s2, 3) * 0.55);
        }
        case "methane_geysers": {
          return Math.max(0.06, 0.35 + 0.28 * Math.sin(t * 10 + p) + 0.18 * Math.cos(t * 23 + p));
        }
        case "volcanic_caldera": {
          const cone1 = Math.exp(-Math.pow((t - 0.22) * 7.5, 2)) * 1.25;
          const cone2 = Math.exp(-Math.pow((t - 0.78) * 8, 2)) * 1.1;
          const crag = 0.22 * Math.abs(Math.sin(t * 26 + p));
          return Math.max(0.08, 0.22 + cone1 + cone2 + crag);
        }
      }
    }
    drawReflectiveWater(ctx, w, h, horizonY, sunX, timeSec, optics, world) {
      const waterTop = horizonY - 2;
      const waterH = h - waterTop;
      const waterGrad = ctx.createLinearGradient(0, waterTop, 0, h);
      const surfTint = world.id === "titan" ? mixRgb(optics.horizon, { r: 78, g: 38, b: 14 }, 0.45) : mixRgb(optics.horizon, optics.zenith, 0.45);
      waterGrad.addColorStop(0, rgbToCss(mixRgb(optics.horizon, surfTint, 0.35), 0.92));
      waterGrad.addColorStop(0.5, rgbToCss(mixRgb(surfTint, { r: 10, g: 20, b: 36 }, 0.55), 0.96));
      waterGrad.addColorStop(1, "#050a14");
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, waterTop, w, waterH);
      ctx.save();
      for (let i = 0; i < 18; i++) {
        const f = i / 18;
        const y = waterTop + 5 + f * (waterH * 0.45);
        const shimmerW = (18 + f * 95) * (0.75 + 0.25 * Math.sin(timeSec * 3.1 + i * 1.7));
        const drift = Math.sin(timeSec * 2 + i * 2.3) * (4 + f * 12);
        ctx.fillStyle = rgbToCss(optics.aureole, (1 - f) * 0.55);
        ctx.fillRect(sunX - shimmerW * 0.5 + drift, y, shimmerW, 2 + f * 2);
      }
      ctx.restore();
    }
    drawLavaGlow(ctx, w, h, horizonY, timeSec) {
      ctx.save();
      const pulse = 0.65 + 0.35 * Math.sin(timeSec * 2.4);
      const fissures = [0.22, 0.52, 0.78];
      for (const fx of fissures) {
        const gx = w * fx;
        const gy = horizonY + 38;
        const grad = ctx.createRadialGradient(gx, gy, 2, gx, gy, 90);
        grad.addColorStop(0, `rgba(255, 115, 25, ${(0.55 * pulse).toFixed(3)})`);
        grad.addColorStop(0.5, `rgba(220, 38, 38, ${(0.22 * pulse).toFixed(3)})`);
        grad.addColorStop(1, "rgba(220, 38, 38, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(gx - 95, gy - 60, 190, h - gy + 60);
      }
      ctx.restore();
    }
    drawCryoGeysers(ctx, w, horizonY, timeSec, optics) {
      ctx.save();
      const vents = [0.34, 0.68];
      for (let idx = 0; idx < vents.length; idx++) {
        const vx = w * vents[idx];
        const vy = horizonY + 12;
        const plumeH = 48 + 14 * Math.sin(timeSec * 1.6 + idx * 2.1);
        const grad = ctx.createLinearGradient(vx, vy, vx + 16, vy - plumeH);
        grad.addColorStop(0, rgbToCss(mixRgb(optics.horizon, { r: 210, g: 255, b: 250 }, 0.5), 0.35));
        grad.addColorStop(1, rgbToCss(optics.horizon, 0));
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(vx - 5, vy);
        ctx.quadraticCurveTo(vx + 6, vy - plumeH * 0.5, vx + 22, vy - plumeH);
        ctx.quadraticCurveTo(vx - 10, vy - plumeH * 0.5, vx + 5, vy);
        ctx.fill();
      }
      ctx.restore();
    }
    drawCloudDeckSwirls(ctx, w, h, horizonY, timeSec, optics) {
      ctx.save();
      for (let i = 0; i < 6; i++) {
        const y = horizonY + 26 + i * 18;
        const offset = timeSec * (10 + i * 3) % (w + 200) - 100;
        ctx.strokeStyle = rgbToCss(mixRgb(optics.aureole, optics.midSky, 0.4), 0.16);
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(offset - 120, y);
        ctx.bezierCurveTo(offset - 40, y - 8, offset + 40, y + 8, offset + 140, y);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawDustMotes(ctx, w, horizonY, timeSec, params, optics) {
      const intensity = Math.max(0, (params.aerosol - 22) / 78);
      const moteColor = mixRgb(optics.aureole, optics.horizon, 0.45);
      ctx.save();
      for (const d of this.dust) {
        const x = (d.nx + timeSec * d.vx) % 1 * w;
        const y = (d.ny + Math.sin(timeSec * 0.8 + d.nx * 10) * 0.015 + 1) % 0.92 * horizonY;
        ctx.globalAlpha = d.alpha * intensity * 0.65;
        ctx.fillStyle = rgbToCss(moteColor);
        ctx.beginPath();
        ctx.arc(x, y, d.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  };

  // src/worlds.ts
  var CONCEPTS = {
    rayleigh: {
      id: "rayleigh",
      title: "Rayleigh Scattering",
      shortTag: "Why Skies Turn Blue",
      plainEnglish: "Tiny gas molecules like nitrogen and oxygen bounce short blue light waves in every direction much more strongly than long red waves.",
      howItWorks: "Sunlight contains every rainbow color mixed together. Because blue waves are shorter and choppier (~450 nm), they collide with air molecules about 4 to 6 times more often than red waves (~650 nm), filling the daytime sky with blue light.",
      realWorldExample: "On Earth, our nitrogen-oxygen air scatters blue sunlight overhead while letting longer yellow and red rays shine straight down from the Sun."
    },
    blackbody: {
      id: "blackbody",
      title: "Starlight & Blackbody Color",
      shortTag: "Stars Come in Colors",
      plainEnglish: "A star\u2019s surface temperature sets its color \u2014 cooler stars glow warm red-orange, medium stars glow white, and super-hot stars blaze blue-white.",
      howItWorks: "Just like a metal poker heating up from glowing red to white-hot, stars emit light based on temperature (measured in Kelvin). Cool Red Dwarfs (~3,200 K) emit very little blue light, so even an Earth-like atmosphere around one looks warm copper-peach!",
      realWorldExample: "Our Sun is a 5,778 K G-star (white light). Proxima Centauri is a ~3,040 K Red Dwarf, while Rigel is a blistering 11,000+ K Blue Supergiant."
    },
    aerosol_mie: {
      id: "aerosol_mie",
      title: "Dust, Haze & Mie Scattering",
      shortTag: "Particles Paint the Sky",
      plainEnglish: "Larger floating particles \u2014 like iron dust, volcanic ash, or thick clouds \u2014 scatter light differently than gas molecules, often turning skies butterscotch, orange, or smoky.",
      howItWorks: "When particles are roughly the size of light waves or bigger, Mie scattering takes over. On Mars, fine iron-oxide dust absorbs blue light across most of the sky (creating a butterscotch daytime), while forward-scattering blue light right around the setting Sun!",
      realWorldExample: "NASA\u2019s Curiosity and Perseverance rovers captured real photographs of Mars\u2019s butterscotch daytime sky and its eerie blue sunset halo."
    },
    path_length: {
      id: "path_length",
      title: "Optical Path Length at Sunset",
      shortTag: "Why Sunsets Change Color",
      plainEnglish: "When the Sun sits low near the horizon, its light travels through much more atmosphere to reach your eyes, filtering out colors along the way.",
      howItWorks: "At noon, starlight takes a short vertical path (Airmass ~1\xD7). At sunset, light slices sideways through 10\xD7 more air! On Earth, almost all blue light scatters away before reaching you, leaving rich crimson, orange, and gold.",
      realWorldExample: "Use the Daytime / Sunset toggle on every world \u2014 notice how Earth flips from blue to crimson-gold, while Mars flips from butterscotch to an eerie blue halo!"
    },
    tholin_haze: {
      id: "tholin_haze",
      title: "Organic Tholin Haze",
      shortTag: "Titan\u2019s Orange Fog",
      plainEnglish: "Sunlight breaking apart methane and nitrogen high in a cold moon\u2019s sky creates golden-orange organic smog called tholins.",
      howItWorks: "Tholin particles absorb blue and violet wavelengths completely while scattering rich tangerine and amber light. The haze is so thick that the Sun looks like a soft glowing smudge.",
      realWorldExample: "Saturn\u2019s largest moon, Titan, is wrapped in a deep orange tholin haze that hides its liquid methane lakes from space."
    },
    absorption: {
      id: "absorption",
      title: "Atmospheric Gas Absorption",
      shortTag: "Gases Act Like Color Filters",
      plainEnglish: "Some alien gases act like tinted sunglasses, soaking up specific colors of starlight and leaving exotic magenta, teal, or ochre skies behind.",
      howItWorks: "Methane gas strongly absorbs red light, leaving outer-system worlds glowing teal-emerald. On ultra-hot gas giants, glowing sodium vapor absorbs yellow-orange light, turning the sky deep indigo-magenta.",
      realWorldExample: "Astronomers use space telescopes to study which wavelengths an exoplanet\u2019s atmosphere absorbs, revealing what its alien sky is made of!"
    }
  };
  var WORLDS = [
    {
      id: "earth",
      index: 0,
      name: "Earth",
      subtitle: "Nitrogen-Oxygen \u2022 G-Star",
      starClass: "5,778 K G-Star",
      atmosphereSummary: "Balanced N\u2082/O\u2082 air, low dust",
      terrainType: "earth_coast",
      aerosolType: "clear",
      target: { starTempK: 5780, rayleigh: 62, aerosol: 14 },
      startParams: { starTempK: 4200, rayleigh: 28, aerosol: 36 },
      unlockConceptId: "rayleigh",
      dayDescription: "Crisp azure-blue daytime sky from strong Rayleigh scattering of white sunlight.",
      sunsetDescription: "Crimson-gold sunset as long-path air scatters away blue light near the horizon.",
      realWorldFact: "Earth\u2019s atmosphere is 78% nitrogen and 21% oxygen \u2014 tiny molecules that scatter short blue waves (~450 nm) across the whole dome of the sky.",
      hasWater: true,
      hasMoons: true,
      surfaceTint: [22, 36, 48]
    },
    {
      id: "mars",
      index: 1,
      name: "Mars",
      subtitle: "Thin CO\u2082 + Iron Dust \u2022 G-Star",
      starClass: "5,778 K G-Star",
      atmosphereSummary: "Very thin gas, heavy fine iron-oxide dust",
      terrainType: "mars_craters",
      aerosolType: "iron_dust",
      target: { starTempK: 5780, rayleigh: 12, aerosol: 68 },
      startParams: { starTempK: 5780, rayleigh: 55, aerosol: 15 },
      unlockConceptId: "aerosol_mie",
      dayDescription: "Warm butterscotch-tan daytime sky painted by suspended rust-colored iron dust.",
      sunsetDescription: "Eerie steel-blue sunset glow around the low Sun caused by forward Mie scattering.",
      realWorldFact: "Mars has less than 1% of Earth\u2019s air pressure, so fine iron-oxide dust dominates its sky \u2014 reversing Earth\u2019s pattern with a warm day and a blue sunset!",
      surfaceTint: [72, 34, 24]
    },
    {
      id: "titan",
      index: 2,
      name: "Titan",
      subtitle: "Thick N\u2082 + Orange Tholins \u2022 G-Star",
      starClass: "5,778 K G-Star",
      atmosphereSummary: "Dense nitrogen + thick tangerine tholin smog",
      terrainType: "titan_lakes",
      aerosolType: "tholin_haze",
      target: { starTempK: 5780, rayleigh: 78, aerosol: 90 },
      startParams: { starTempK: 5780, rayleigh: 40, aerosol: 35 },
      unlockConceptId: "tholin_haze",
      dayDescription: "Deep tangerine-amber sky where thick organic haze diffuses the distant Sun.",
      sunsetDescription: "Smoldering burnt-orange twilight reflecting across calm liquid methane lakes.",
      realWorldFact: "Titan\u2019s atmosphere is 1.5 times denser than Earth\u2019s at the surface, wrapped in golden organic haze droplets that glow like endless autumn dusk.",
      hasWater: true,
      hasRings: true,
      surfaceTint: [56, 30, 14]
    },
    {
      id: "red_dwarf_earth",
      index: 3,
      name: "Red Dwarf Earth",
      subtitle: "N\u2082/O\u2082 Air \u2022 Cool M-Dwarf",
      starClass: "3,200 K M-Dwarf",
      atmosphereSummary: "Earth-like air lit by cool red-orange starlight",
      terrainType: "red_dwarf_mesas",
      aerosolType: "clear",
      target: { starTempK: 3200, rayleigh: 65, aerosol: 18 },
      startParams: { starTempK: 6500, rayleigh: 65, aerosol: 18 },
      unlockConceptId: "blackbody",
      dayDescription: "Warm copper-peach sky \u2014 even Earth-like air cannot scatter blue light that the star barely emits!",
      sunsetDescription: "Deep scarlet and ember-gold horizon beneath a looming red sun.",
      realWorldFact: "Over 70% of stars in our Milky Way are cool Red Dwarfs (~3,000 K). Habitable planets around them enjoy cozy amber-peach skies and dark-leafed plants.",
      hasMoons: true,
      surfaceTint: [54, 28, 22]
    },
    {
      id: "venus",
      index: 4,
      name: "Venus",
      subtitle: "Crushing CO\u2082 + Sulfuric Clouds",
      starClass: "5,778 K G-Star",
      atmosphereSummary: "Extreme gas pressure + unbroken yellow cloud deck",
      terrainType: "venus_basalt",
      aerosolType: "sulfuric_cloud",
      target: { starTempK: 5780, rayleigh: 95, aerosol: 94 },
      startParams: { starTempK: 5780, rayleigh: 45, aerosol: 35 },
      unlockConceptId: "path_length",
      dayDescription: "Muted ochre and pale butter-yellow overcast where the Sun is a diffused bright patch.",
      sunsetDescription: "Heavy golden-bronze twilight under 90\xD7 Earth\u2019s atmospheric pressure.",
      realWorldFact: "Soviet Venera landers photographed Venus\u2019s basalt plains glowing under a thick yellow-ochre sky filtered through miles of sulfuric acid clouds.",
      surfaceTint: [58, 42, 18]
    },
    {
      id: "kepler_oceanus",
      index: 5,
      name: "Kepler-Oceanus",
      subtitle: "Deep-Ocean Exoplanet \u2022 F-Star",
      starClass: "7,200 K F-Star",
      atmosphereSummary: "Rich humid atmosphere under a bright cool-white star",
      terrainType: "ocean_archipelago",
      aerosolType: "clear",
      target: { starTempK: 7200, rayleigh: 74, aerosol: 20 },
      startParams: { starTempK: 4800, rayleigh: 35, aerosol: 55 },
      unlockConceptId: "rayleigh",
      dayDescription: "Vivid cyan-cobalt sky beaming over an endless shimmering exoplanet ocean.",
      sunsetDescription: "Electric coral and rose-gold horizon mirrored on rolling waves.",
      realWorldFact: "Hotter F-type stars radiate abundant blue and violet light, supercharging Rayleigh scattering into dazzling tropical cyan-cobalt skies.",
      hasWater: true,
      surfaceTint: [14, 34, 52]
    },
    {
      id: "hot_jupiter",
      index: 6,
      name: "Hot Jupiter",
      subtitle: "H\u2082/He + Sodium Haze \u2022 F-Star",
      starClass: "6,400 K F-Star",
      atmosphereSummary: "Deep hydrogen-helium + sodium-silicate clouds",
      terrainType: "gas_giant_deck",
      aerosolType: "sodium_silicate",
      target: { starTempK: 6400, rayleigh: 82, aerosol: 58 },
      startParams: { starTempK: 4e3, rayleigh: 30, aerosol: 20 },
      unlockConceptId: "absorption",
      dayDescription: "Deep indigo-magenta upper cloud deck where sodium vapor eats away yellow light.",
      sunsetDescription: "Violet-fuchsia twilight storm bands crackling over a bottomless gas horizon.",
      realWorldFact: "Close-orbiting Hot Jupiters have superheated silicate clouds and sodium gas that absorb yellow wavelengths, painting exotic purple-magenta skies.",
      hasRings: true,
      surfaceTint: [34, 18, 52]
    },
    {
      id: "blue_giant_world",
      index: 7,
      name: "Blue Giant World",
      subtitle: "Glacial Peaks \u2022 Hot B-Star",
      starClass: "10,200 K B-Giant",
      atmosphereSummary: "Crisp nitrogen air blasted by intense blue-white starlight",
      terrainType: "ice_spires",
      aerosolType: "clear",
      target: { starTempK: 10200, rayleigh: 70, aerosol: 16 },
      startParams: { starTempK: 5500, rayleigh: 40, aerosol: 45 },
      unlockConceptId: "blackbody",
      dayDescription: "Electric sapphire-violet sky blazing over crystalline glacial spires.",
      sunsetDescription: "Neon lavender-amber twilight with razor-sharp shadows on ice.",
      realWorldFact: "Hot B-type stars exceed 10,000 K and peak in ultraviolet-blue light, turning planetary skies electric sapphire with intense starlight.",
      surfaceTint: [20, 32, 62]
    },
    {
      id: "methane_dwarf",
      index: 8,
      name: "Methane-Ammonia Dwarf",
      subtitle: "Frozen Outer World \u2022 K-Star",
      starClass: "4,800 K K-Star",
      atmosphereSummary: "Dense methane-ammonia ice haze that absorbs red light",
      terrainType: "methane_geysers",
      aerosolType: "methane_ice",
      target: { starTempK: 4800, rayleigh: 68, aerosol: 74 },
      startParams: { starTempK: 7500, rayleigh: 25, aerosol: 20 },
      unlockConceptId: "absorption",
      dayDescription: "Glowing teal-emerald sky as methane gas filters out incoming red wavelengths.",
      sunsetDescription: "Eerie jade-aqua horizon over frosted nitrogen plains and cryo-geysers.",
      realWorldFact: "Just like Uranus and Neptune look cyan-blue from space, methane-rich atmospheres swallow red light and leave dreamy teal-emerald skies.",
      hasRings: true,
      surfaceTint: [16, 44, 44]
    },
    {
      id: "volcanic_sulfur",
      index: 9,
      name: "Volcanic Sulfur World",
      subtitle: "Active Ash & Sulfur \u2022 K-Star",
      starClass: "4,200 K K-Star",
      atmosphereSummary: "Moderate volcanic gas + thick sulfur & ash plumes",
      terrainType: "volcanic_caldera",
      aerosolType: "volcanic_ash",
      target: { starTempK: 4200, rayleigh: 42, aerosol: 84 },
      startParams: { starTempK: 7e3, rayleigh: 75, aerosol: 20 },
      unlockConceptId: "aerosol_mie",
      dayDescription: "Smoky amber-crimson sky choked with drifting volcanic sulfur and ash.",
      sunsetDescription: "Blood-orange twilight glowing above molten caldera fissures.",
      realWorldFact: "Volcanically active worlds like Jupiter\u2019s moon Io or young rocky exoplanets loft sulfur aerosols that turn skies smoky amber and crimson.",
      surfaceTint: [48, 20, 16]
    }
  ];

  // src/main.ts
  var SAVE_KEY = "alien_sky_studio_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    tutorialDone: false,
    currentWorldIndex: 0,
    completedWorlds: {},
    bestPercents: {},
    seenConcepts: [],
    score: 0
  };
  var TUTORIAL_STEPS = [
    {
      title: "Welcome to Alien Sky Studio!",
      body: "You are an atmospheric-optics artist. Combine starlight color, Rayleigh gas scattering, and cosmic dust to paint scientifically faithful skies for 10 worlds.",
      prompt: "Watch the live Optics Wave Oscilloscope react as you paint.",
      buttonLabel: "Let\u2019s Begin"
    },
    {
      title: "1. Tune the Host-Star Temperature",
      body: "Every star shines a different color based on temperature. Slide Host-Star Temperature toward ~5,780 K (our white G-star Sun) to match Earth\u2019s starlight!",
      prompt: "Try dragging the Host-Star Temperature slider.",
      highlightId: "ctrl-star",
      buttonLabel: "Next Step"
    },
    {
      title: "2. Scatter Blue Light (Rayleigh)",
      body: "Earth\u2019s nitrogen-oxygen air scatters short blue light waves across the sky. Raise Rayleigh Scattering near ~62% and lower Aerosols near ~14% for crisp blue air.",
      prompt: "Watch the Blue 450nm wave grow on the oscilloscope!",
      highlightId: "ctrl-rayleigh",
      buttonLabel: "Next Step"
    },
    {
      title: "3. Compare Daytime & Sunset",
      body: "Tap Sunset to lower the Sun near the horizon. Light travels through 10\xD7 more air, turning Earth\u2019s blue sky crimson-gold (and Mars\u2019s butterscotch sky eerie blue!).",
      prompt: "Tap the Sunset button to see optical path length in action.",
      highlightId: "ctrl-elevation",
      buttonLabel: "Next Step"
    },
    {
      title: "4. Submit Your Verified Sky",
      body: "When your Sky Accuracy meter reaches 88% or higher, click Submit Sky to earn stars and explore all 10 worlds \u2014 or switch to Sandbox Mode anytime!",
      prompt: "Click Finish Tour, match Earth, and hit Submit Sky!",
      highlightId: "challenge-panel",
      buttonLabel: "Finish Tour"
    }
  ];
  var AlienSkyStudioApp = class {
    skyRenderer;
    osc;
    audio = new StudioAudio();
    screen = "title";
    mode = "challenge";
    worldIndex = 0;
    params = {
      starTempK: 5780,
      rayleigh: 62,
      aerosol: 14,
      aerosolType: "clear",
      solarElevation: 55
    };
    saveData = structuredClone(DEFAULT_SAVE);
    tutorialStep = -1;
    // -1 = inactive
    paused = false;
    timeSec = 0;
    lastRafMs = 0;
    lastEval;
    // DOM references
    titleOverlay = document.getElementById("title-overlay");
    titleProgressNote = document.getElementById("title-progress-note");
    hud = document.getElementById("hud");
    challengePanel = document.getElementById("challenge-panel");
    worldIndexBadge = document.getElementById("world-index-badge");
    hudWorldName = document.getElementById("hud-world-name");
    hudWorldSub = document.getElementById("hud-world-sub");
    hudWorldsCleared = document.getElementById("hud-worlds-cleared");
    hudStarsCount = document.getElementById("hud-stars-count");
    btnModeChallenge = document.getElementById("btn-mode-challenge");
    btnModeSandbox = document.getElementById("btn-mode-sandbox");
    muteGlyph = document.getElementById("mute-glyph");
    matchPercentEl = document.getElementById("match-percent");
    matchBarFill = document.getElementById("match-bar-fill");
    challengeHintEl = document.getElementById("challenge-hint");
    swatchTargetDay = document.getElementById("swatch-target-day");
    swatchTargetSunset = document.getElementById("swatch-target-sunset");
    swatchLiveDay = document.getElementById("swatch-live-day");
    swatchLiveSunset = document.getElementById("swatch-live-sunset");
    btnSubmitSky = document.getElementById("btn-submit-sky");
    btnNextWorld = document.getElementById("btn-next-world");
    oscPeakReadout = document.getElementById("osc-peak-readout");
    oscAirmass = document.getElementById("osc-airmass");
    sliderTemp = document.getElementById("slider-temp");
    sliderRayleigh = document.getElementById("slider-rayleigh");
    sliderAerosol = document.getElementById("slider-aerosol");
    sliderElevation = document.getElementById("slider-elevation");
    valTemp = document.getElementById("val-temp");
    valRayleigh = document.getElementById("val-rayleigh");
    valAerosol = document.getElementById("val-aerosol");
    valElevation = document.getElementById("val-elevation");
    btnDaytime = document.getElementById("btn-daytime");
    btnSunset = document.getElementById("btn-sunset");
    sandboxAerosolRow = document.getElementById("sandbox-aerosol-row");
    aerosolChipList = document.getElementById("aerosol-chip-list");
    studioDock = document.getElementById("studio-dock");
    dockToggleLabel = document.getElementById("dock-toggle-label");
    tutorialCard = document.getElementById("tutorial-card");
    tutorialStepBadge = document.getElementById("tutorial-step-badge");
    tutorialTitle = document.getElementById("tutorial-title");
    tutorialBody = document.getElementById("tutorial-body");
    tutorialPrompt = document.getElementById("tutorial-prompt");
    btnTutorialNext = document.getElementById("btn-tutorial-next");
    worldModal = document.getElementById("world-modal");
    worldGrid = document.getElementById("world-grid");
    conceptModal = document.getElementById("concept-modal");
    conceptKicker = document.getElementById("concept-kicker");
    conceptModalTitle = document.getElementById("concept-modal-title");
    conceptTabs = document.getElementById("concept-tabs");
    conceptBody = document.getElementById("concept-body");
    resultModal = document.getElementById("result-modal");
    resultKicker = document.getElementById("result-kicker");
    resultModalTitle = document.getElementById("result-modal-title");
    resultStars = document.getElementById("result-stars");
    resultScoreLine = document.getElementById("result-score-line");
    resultScience = document.getElementById("result-science");
    resultDayBox = document.getElementById("result-day-box");
    resultSunsetBox = document.getElementById("result-sunset-box");
    btnResultNext = document.getElementById("btn-result-next");
    constructor() {
      const skyCanvas = document.getElementById("sky-canvas");
      const oscCanvas = document.getElementById("osc-canvas");
      this.skyRenderer = new SkyRenderer(skyCanvas);
      this.osc = new OpticsOscilloscope(oscCanvas);
      this.lastEval = evaluateWorldMatch(this.params, this.currentWorld());
      this.buildAerosolChips();
      this.bindEvents();
      this.registerWindowGame();
      void this.hydrateSave();
      this.lastRafMs = performance.now();
      requestAnimationFrame((now) => this.loop(now));
    }
    currentWorld() {
      return WORLDS[this.worldIndex] ?? WORLDS[0];
    }
    async hydrateSave() {
      const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
      this.saveData = {
        ...structuredClone(DEFAULT_SAVE),
        ...raw,
        currentWorldIndex: typeof raw.currentWorldIndex === "number" && raw.currentWorldIndex >= 0 && raw.currentWorldIndex < WORLDS.length ? raw.currentWorldIndex : 0,
        completedWorlds: raw.completedWorlds && typeof raw.completedWorlds === "object" ? { ...raw.completedWorlds } : {},
        bestPercents: raw.bestPercents && typeof raw.bestPercents === "object" ? { ...raw.bestPercents } : {},
        seenConcepts: Array.isArray(raw.seenConcepts) ? [...raw.seenConcepts] : [],
        score: Number.isFinite(raw.score) ? Number(raw.score) : 0
      };
      const cleared = Object.keys(this.saveData.completedWorlds).length;
      if (cleared > 0) {
        this.titleProgressNote.textContent = `Saved Progress: ${cleared}/10 Worlds Cleared \u2022 ${this.totalStars()} \u2605 Earned`;
      }
      this.updateMuteIcon();
      registerAutoSave(() => this.saveData, { intervalMs: 12e3, key: SAVE_KEY });
    }
    persistSave() {
      this.saveData.currentWorldIndex = this.worldIndex;
      void saveState(SAVE_KEY, this.saveData);
    }
    totalStars() {
      return Object.values(this.saveData.completedWorlds).reduce((sum, s) => sum + s, 0);
    }
    buildAerosolChips() {
      this.aerosolChipList.innerHTML = "";
      const types = Object.keys(AEROSOL_LABELS);
      for (const type of types) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "aerosol-chip";
        btn.dataset.type = type;
        btn.textContent = AEROSOL_LABELS[type];
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.play("toggle");
          this.params.aerosolType = type;
          this.syncControlsUI();
        });
        this.aerosolChipList.appendChild(btn);
      }
    }
    bindEvents() {
      window.addEventListener("resize", () => {
        this.skyRenderer.resize();
        this.osc.resize();
      });
      document.getElementById("btn-start").addEventListener("click", () => {
        this.startGame("challenge");
      });
      document.getElementById("btn-start-sandbox").addEventListener("click", () => {
        this.startGame("sandbox");
      });
      this.btnModeChallenge.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("toggle");
        this.setMode("challenge");
      });
      this.btnModeSandbox.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("toggle");
        this.setMode("sandbox");
      });
      document.getElementById("btn-world-picker").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("click");
        this.openWorldModal();
      });
      document.getElementById("btn-close-worlds").addEventListener("click", () => {
        this.audio.play("click");
        this.worldModal.classList.add("hidden");
      });
      document.getElementById("btn-field-guide").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("popup");
        this.openConceptModal("rayleigh", true);
      });
      document.querySelectorAll(".info-dot").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.audio.unlockAndStartBgm();
          this.audio.play("popup");
          const id = btn.dataset.concept || "rayleigh";
          this.openConceptModal(id, true);
        });
      });
      document.getElementById("btn-close-concept").addEventListener("click", () => {
        this.audio.play("click");
        this.conceptModal.classList.add("hidden");
      });
      document.getElementById("btn-concept-ok").addEventListener("click", () => {
        this.audio.play("click");
        this.conceptModal.classList.add("hidden");
      });
      document.getElementById("btn-tutorial").addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("click");
        this.startTutorial();
      });
      document.getElementById("btn-tutorial-skip").addEventListener("click", () => {
        this.audio.play("click");
        this.endTutorial();
      });
      this.btnTutorialNext.addEventListener("click", () => {
        this.audio.play("click");
        if (this.tutorialStep + 1 >= TUTORIAL_STEPS.length) {
          this.endTutorial();
        } else {
          this.tutorialStep++;
          this.renderTutorialStep();
        }
      });
      document.getElementById("btn-mute").addEventListener("click", () => {
        this.audio.toggleMute();
        this.updateMuteIcon();
      });
      document.getElementById("btn-dock-toggle").addEventListener("click", () => {
        this.audio.play("click");
        const collapsed = this.studioDock.classList.toggle("collapsed");
        this.dockToggleLabel.innerHTML = collapsed ? "&#9652; Controls" : "&#9662; Controls";
        if (!collapsed) {
          requestAnimationFrame(() => this.osc.resize());
        }
      });
      this.sliderTemp.addEventListener("input", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("tick");
        this.params.starTempK = Number(this.sliderTemp.value);
        this.syncControlsUI();
      });
      this.sliderRayleigh.addEventListener("input", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("tick");
        this.params.rayleigh = Number(this.sliderRayleigh.value);
        this.syncControlsUI();
      });
      this.sliderAerosol.addEventListener("input", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("tick");
        this.params.aerosol = Number(this.sliderAerosol.value);
        this.syncControlsUI();
      });
      this.sliderElevation.addEventListener("input", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("tick");
        this.params.solarElevation = Number(this.sliderElevation.value);
        this.syncControlsUI();
      });
      this.btnDaytime.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("toggle");
        this.params.solarElevation = 55;
        this.syncControlsUI();
      });
      this.btnSunset.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("toggle");
        this.params.solarElevation = 5;
        this.syncControlsUI();
      });
      this.btnSubmitSky.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.submitSky();
      });
      this.btnNextWorld.addEventListener("click", () => {
        this.audio.play("planet");
        this.selectWorld((this.worldIndex + 1) % WORLDS.length);
      });
      document.getElementById("btn-result-stay").addEventListener("click", () => {
        this.audio.play("click");
        this.resultModal.classList.add("hidden");
      });
      this.btnResultNext.addEventListener("click", () => {
        this.audio.play("planet");
        this.resultModal.classList.add("hidden");
        this.selectWorld((this.worldIndex + 1) % WORLDS.length);
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title") {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this.startGame("challenge");
          }
          return;
        }
        if (e.key === "Escape") {
          this.worldModal.classList.add("hidden");
          this.conceptModal.classList.add("hidden");
          this.resultModal.classList.add("hidden");
          return;
        }
        if (e.key === "d" || e.key === "D") {
          this.params.solarElevation = 55;
          this.audio.play("toggle");
          this.syncControlsUI();
        } else if (e.key === "s" || e.key === "S") {
          this.params.solarElevation = 5;
          this.audio.play("toggle");
          this.syncControlsUI();
        } else if (e.key === "m" || e.key === "M") {
          this.audio.toggleMute();
          this.updateMuteIcon();
        }
      });
    }
    startGame(mode) {
      this.audio.unlockAndStartBgm();
      this.audio.play("planet");
      this.screen = "playing";
      this.titleOverlay.classList.add("hidden");
      this.hud.classList.remove("hidden");
      this.setMode(mode);
      this.selectWorld(this.saveData.currentWorldIndex, true);
      requestAnimationFrame(() => {
        this.skyRenderer.resize();
        this.osc.resize();
      });
      if (mode === "challenge" && !this.saveData.tutorialDone) {
        this.startTutorial();
      }
    }
    setMode(mode) {
      this.mode = mode;
      this.btnModeChallenge.classList.toggle("active", mode === "challenge");
      this.btnModeSandbox.classList.toggle("active", mode === "sandbox");
      this.challengePanel.classList.toggle("hidden", mode !== "challenge");
      this.sandboxAerosolRow.classList.toggle("hidden", mode !== "sandbox");
      if (mode === "challenge") {
        this.params.aerosolType = this.currentWorld().aerosolType;
      }
      this.syncControlsUI();
    }
    selectWorld(index, silentConcept = false) {
      const safeIdx = (index % WORLDS.length + WORLDS.length) % WORLDS.length;
      this.worldIndex = safeIdx;
      const world = this.currentWorld();
      if (this.mode === "challenge") {
        this.params = {
          starTempK: world.startParams.starTempK,
          rayleigh: world.startParams.rayleigh,
          aerosol: world.startParams.aerosol,
          aerosolType: world.aerosolType,
          solarElevation: 55
        };
      } else {
        this.params = {
          starTempK: world.target.starTempK,
          rayleigh: world.target.rayleigh,
          aerosol: world.target.aerosol,
          aerosolType: world.aerosolType,
          solarElevation: 55
        };
      }
      this.updateWorldHeader();
      this.updateTargetSwatches();
      this.syncControlsUI();
      this.persistSave();
      if (!silentConcept && this.tutorialStep === -1 && !this.saveData.seenConcepts.includes(world.unlockConceptId)) {
        this.saveData.seenConcepts.push(world.unlockConceptId);
        this.persistSave();
        this.audio.play("popup");
        this.openConceptModal(world.unlockConceptId, false);
      }
    }
    updateWorldHeader() {
      const w = this.currentWorld();
      this.worldIndexBadge.textContent = String(w.index + 1).padStart(2, "0");
      this.hudWorldName.textContent = w.name;
      this.hudWorldSub.textContent = w.subtitle;
      const cleared = Object.keys(this.saveData.completedWorlds).length;
      this.hudWorldsCleared.textContent = `${cleared}/${WORLDS.length}`;
      this.hudStarsCount.innerHTML = `&#9733; ${this.totalStars()}`;
    }
    updateTargetSwatches() {
      const w = this.currentWorld();
      const targetDay = computeSkyOptics({
        ...w.target,
        aerosolType: w.aerosolType,
        solarElevation: 55
      });
      const targetSunset = computeSkyOptics({
        ...w.target,
        aerosolType: w.aerosolType,
        solarElevation: 5
      });
      this.swatchTargetDay.style.background = `linear-gradient(180deg, ${rgbToCss(targetDay.zenith)}, ${rgbToCss(targetDay.horizon)})`;
      this.swatchTargetSunset.style.background = `linear-gradient(180deg, ${rgbToCss(targetSunset.midSky)}, ${rgbToCss(targetSunset.horizon)})`;
    }
    syncControlsUI() {
      const w = this.currentWorld();
      this.sliderTemp.value = String(Math.round(this.params.starTempK));
      this.sliderRayleigh.value = String(Math.round(this.params.rayleigh));
      this.sliderAerosol.value = String(Math.round(this.params.aerosol));
      this.sliderElevation.value = String(Math.round(this.params.solarElevation));
      const optics = computeSkyOptics(this.params);
      this.valTemp.textContent = `${Math.round(this.params.starTempK).toLocaleString()} K \u2022 ${optics.starSpectralClass}`;
      this.valRayleigh.textContent = `${Math.round(this.params.rayleigh)}%`;
      this.valAerosol.textContent = `${Math.round(this.params.aerosol)}% \u2022 ${AEROSOL_LABELS[this.params.aerosolType]}`;
      this.valElevation.textContent = `${Math.round(this.params.solarElevation)}\xB0`;
      this.oscPeakReadout.textContent = `Peak ${optics.peakWavelengthNm} nm`;
      this.oscAirmass.textContent = `AM ${optics.airmass.toFixed(1)}\xD7`;
      const isSunset = this.params.solarElevation <= 18;
      this.btnDaytime.classList.toggle("active", !isSunset);
      this.btnSunset.classList.toggle("active", isSunset);
      this.aerosolChipList.querySelectorAll(".aerosol-chip").forEach((chip) => {
        chip.classList.toggle("active", chip.dataset.type === this.params.aerosolType);
      });
      const liveDay = computeSkyOptics({ ...this.params, solarElevation: 55 });
      const liveSunset = computeSkyOptics({ ...this.params, solarElevation: 5 });
      this.swatchLiveDay.style.background = `linear-gradient(180deg, ${rgbToCss(liveDay.zenith)}, ${rgbToCss(liveDay.horizon)})`;
      this.swatchLiveSunset.style.background = `linear-gradient(180deg, ${rgbToCss(liveSunset.midSky)}, ${rgbToCss(liveSunset.horizon)})`;
      this.lastEval = evaluateWorldMatch(this.params, w);
      this.matchPercentEl.textContent = `${this.lastEval.percent}%`;
      this.matchPercentEl.classList.toggle("good", this.lastEval.passed);
      this.matchBarFill.style.width = `${this.lastEval.percent}%`;
      this.challengeHintEl.textContent = this.lastEval.hint;
      this.btnSubmitSky.classList.toggle("pulse-ready", this.lastEval.passed);
      this.btnNextWorld.classList.toggle(
        "hidden",
        !this.saveData.completedWorlds[w.id]
      );
    }
    submitSky() {
      const w = this.currentWorld();
      const res = evaluateWorldMatch(this.params, w);
      this.lastEval = res;
      if (!res.passed) {
        this.audio.play("close");
        this.challengeHintEl.textContent = `${res.percent}% (need 88%): ${res.hint}`;
        return res;
      }
      const prevStars = this.saveData.completedWorlds[w.id] ?? 0;
      const bestStars = Math.max(prevStars, res.stars);
      this.saveData.completedWorlds[w.id] = bestStars;
      this.saveData.bestPercents[w.id] = Math.max(this.saveData.bestPercents[w.id] ?? 0, res.percent);
      this.saveData.score = Object.values(this.saveData.bestPercents).reduce((s, p) => s + p * 10, 0) + this.totalStars() * 150;
      if (!this.saveData.seenConcepts.includes(w.unlockConceptId)) {
        this.saveData.seenConcepts.push(w.unlockConceptId);
      }
      this.persistSave();
      this.updateWorldHeader();
      this.syncControlsUI();
      this.audio.play("success");
      const daySky = computeSkyOptics({ ...this.params, solarElevation: 55 });
      const sunsetSky = computeSkyOptics({ ...this.params, solarElevation: 5 });
      const allCleared = Object.keys(this.saveData.completedWorlds).length === WORLDS.length;
      this.resultKicker.textContent = allCleared ? "ALL 10 ALIEN SKIES MASTERED!" : "SKY RENDER VERIFIED";
      this.resultModalTitle.textContent = `${w.name} Complete!`;
      this.resultStars.textContent = "\u2605".repeat(res.stars) + "\u2606".repeat(3 - res.stars);
      this.resultScoreLine.textContent = `${res.percent}% Accuracy (Day ${res.dayMatch}% \u2022 Sunset ${res.sunsetMatch}%)`;
      this.resultScience.textContent = `${w.dayDescription} ${w.sunsetDescription} ${w.realWorldFact}`;
      this.resultDayBox.style.background = `linear-gradient(180deg, ${rgbToCss(daySky.zenith)}, ${rgbToCss(daySky.horizon)})`;
      this.resultSunsetBox.style.background = `linear-gradient(180deg, ${rgbToCss(sunsetSky.midSky)}, ${rgbToCss(sunsetSky.horizon)})`;
      this.btnResultNext.textContent = w.index === WORLDS.length - 1 ? "Explore World 1 \u2192" : `Next: ${WORLDS[w.index + 1].name} \u2192`;
      this.resultModal.classList.remove("hidden");
      return res;
    }
    openWorldModal() {
      this.worldGrid.innerHTML = "";
      for (const w of WORLDS) {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "world-card" + (w.index === this.worldIndex ? " active" : "");
        const dayOpt = computeSkyOptics({ ...w.target, aerosolType: w.aerosolType, solarElevation: 55 });
        const sunOpt = computeSkyOptics({ ...w.target, aerosolType: w.aerosolType, solarElevation: 5 });
        const stars = this.saveData.completedWorlds[w.id] ?? 0;
        const starText = stars > 0 ? "\u2605".repeat(stars) + "\u2606".repeat(3 - stars) : "Uncharted";
        card.innerHTML = `
        <div class="world-card-top">
          <span class="world-card-title">${w.index + 1}. ${w.name}</span>
          <span class="world-card-stars">${starText}</span>
        </div>
        <div class="world-card-strip" style="background: linear-gradient(90deg, ${rgbToCss(dayOpt.zenith)}, ${rgbToCss(dayOpt.midSky)}, ${rgbToCss(sunOpt.horizon)})"></div>
        <div class="world-card-sub">${w.subtitle}</div>
      `;
        card.addEventListener("click", () => {
          this.audio.play("planet");
          this.worldModal.classList.add("hidden");
          this.selectWorld(w.index);
        });
        this.worldGrid.appendChild(card);
      }
      this.worldModal.classList.remove("hidden");
    }
    openConceptModal(conceptId, showAllTabs) {
      const concept = CONCEPTS[conceptId] ?? CONCEPTS.rayleigh;
      this.conceptKicker.textContent = showAllTabs ? "K\u201312 ATMOSPHERIC OPTICS FIELD GUIDE" : "NEW OPTICS CONCEPT";
      this.conceptModalTitle.textContent = concept.title;
      if (showAllTabs) {
        this.conceptTabs.classList.remove("hidden");
        this.conceptTabs.innerHTML = "";
        for (const c of Object.values(CONCEPTS)) {
          const tab = document.createElement("button");
          tab.type = "button";
          tab.className = "concept-tab" + (c.id === concept.id ? " active" : "");
          tab.textContent = c.title;
          tab.addEventListener("click", () => {
            this.audio.play("click");
            this.openConceptModal(c.id, true);
          });
          this.conceptTabs.appendChild(tab);
        }
      } else {
        this.conceptTabs.classList.add("hidden");
      }
      this.conceptBody.innerHTML = `
      <div class="concept-section">
        <h4>In Plain Words \u2014 ${concept.shortTag}</h4>
        <p>${concept.plainEnglish}</p>
      </div>
      <div class="concept-section">
        <h4>How the Physics Works</h4>
        <p>${concept.howItWorks}</p>
      </div>
      <div class="concept-section">
        <h4>Real-World Connection</h4>
        <p>${concept.realWorldExample}</p>
      </div>
    `;
      this.conceptModal.classList.remove("hidden");
    }
    startTutorial() {
      this.tutorialStep = 0;
      this.renderTutorialStep();
    }
    clearTutorialHighlights() {
      document.querySelectorAll(".highlight-pulse").forEach((el) => {
        el.classList.remove("highlight-pulse");
      });
    }
    renderTutorialStep() {
      this.clearTutorialHighlights();
      if (this.tutorialStep < 0 || this.tutorialStep >= TUTORIAL_STEPS.length) {
        this.tutorialCard.classList.add("hidden");
        return;
      }
      const step = TUTORIAL_STEPS[this.tutorialStep];
      this.tutorialStepBadge.textContent = `STEP ${this.tutorialStep + 1} / ${TUTORIAL_STEPS.length}`;
      this.tutorialTitle.textContent = step.title;
      this.tutorialBody.textContent = step.body;
      this.tutorialPrompt.textContent = step.prompt;
      this.btnTutorialNext.textContent = step.buttonLabel;
      this.tutorialCard.classList.remove("hidden");
      if (step.highlightId) {
        document.getElementById(step.highlightId)?.classList.add("highlight-pulse");
      }
    }
    endTutorial() {
      this.clearTutorialHighlights();
      this.tutorialStep = -1;
      this.tutorialCard.classList.add("hidden");
      this.saveData.tutorialDone = true;
      this.persistSave();
    }
    updateMuteIcon() {
      this.muteGlyph.innerHTML = this.audio.isMuted() ? "&#128263;" : "&#128266;";
    }
    stepSimulation(dtSec) {
      if (this.paused) return;
      this.timeSec += dtSec;
      let renderParams = this.params;
      let renderWorld = this.currentWorld();
      if (this.screen === "title") {
        const cycle = (Math.sin(this.timeSec * 0.28 - 0.9) + 1) * 0.5;
        renderWorld = WORLDS[0];
        renderParams = {
          starTempK: 5780,
          rayleigh: 70,
          aerosol: 14,
          aerosolType: "clear",
          solarElevation: 5 + cycle * 42
        };
      }
      const optics = computeSkyOptics(renderParams);
      this.skyRenderer.render(this.timeSec, renderParams, optics, renderWorld);
      if (this.screen === "playing") {
        this.osc.render(this.timeSec, optics);
      }
    }
    loop(nowMs) {
      const dtSec = Math.min(0.1, Math.max(0, (nowMs - this.lastRafMs) / 1e3));
      this.lastRafMs = nowMs;
      this.stepSimulation(dtSec);
      requestAnimationFrame((t) => this.loop(t));
    }
    registerWindowGame() {
      const self = this;
      window.game = {
        get state() {
          return {
            screen: self.screen,
            mode: self.mode,
            score: self.saveData.score,
            lives: 3,
            worldId: self.currentWorld().id,
            worldIndex: self.worldIndex,
            worldsCleared: Object.keys(self.saveData.completedWorlds).length,
            totalStars: self.totalStars(),
            matchPercent: self.lastEval.percent,
            tutorialStep: self.tutorialStep,
            params: { ...self.params },
            player: { x: Math.round(self.params.starTempK), y: Math.round(self.params.rayleigh) }
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(dt);
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        selectWorld(index) {
          self.selectWorld(index, true);
        },
        setParams(partial) {
          self.params = { ...self.params, ...partial };
          self.syncControlsUI();
        },
        submitSky() {
          return self.submitSky();
        }
      };
    }
  };
  async function boot() {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    new AlienSkyStudioApp();
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvb3B0aWNzLnRzIiwgIi4uL3NyYy9vc2NpbGxvc2NvcGUudHMiLCAiLi4vc3JjL3NreVJlbmRlcmVyLnRzIiwgIi4uL3NyYy93b3JsZHMudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4TmFtZSA9XG4gIHwgJ3RpY2snXG4gIHwgJ3RvZ2dsZSdcbiAgfCAncGxhbmV0J1xuICB8ICdzdWNjZXNzJ1xuICB8ICdjbG9zZSdcbiAgfCAncG9wdXAnXG4gIHwgJ2NsaWNrJztcblxuZXhwb3J0IGNsYXNzIFN0dWRpb0F1ZGlvIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNixcbiAgICAgIHNmeFZvbHVtZTogMC41OCxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnYWxpZW5fc2t5X3NpbV9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vYW1iaWVudF9zdHVkaW8ubXAzJyxcbiAgICAgIHRpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X3RpY2sud2F2JyxcbiAgICAgIHRvZ2dsZTogJ2Fzc2V0cy9hdWRpby9zZnhfdG9nZ2xlLndhdicsXG4gICAgICBwbGFuZXQ6ICdhc3NldHMvYXVkaW8vc2Z4X3BsYW5ldC53YXYnLFxuICAgICAgc3VjY2VzczogJ2Fzc2V0cy9hdWRpby9zZnhfc3VjY2Vzcy53YXYnLFxuICAgICAgY2xvc2U6ICdhc3NldHMvYXVkaW8vc2Z4X2Nsb3NlLndhdicsXG4gICAgICBwb3B1cDogJ2Fzc2V0cy9hdWRpby9zZnhfcG9wdXAud2F2JyxcbiAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB2b2lkIHRoaXMucHJlbG9hZCgpLnRoZW4oKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiAxMjAwIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXkobmFtZTogU2Z4TmFtZSwgb3B0cz86IHsgcmF0ZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyOyBtaW5HYXBNcz86IG51bWJlciB9KTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgY29uc3QgbWluR2FwTXMgPSBuYW1lID09PSAndGljaycgPyA1NSA6IG9wdHM/Lm1pbkdhcE1zID8/IDQ1O1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChuYW1lLCB7XG4gICAgICB2b2x1bWU6IG5hbWUgPT09ICd0aWNrJyA/IDAuMzUgOiAwLjYsXG4gICAgICByYXRlOiBvcHRzPy5yYXRlID8/IDEsXG4gICAgICBqaXR0ZXI6IG9wdHM/LmppdHRlciA/PyAobmFtZSA9PT0gJ3RpY2snID8gMC4wNCA6IDAuMDIpLFxuICAgICAgbWluR2FwTXMsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW11dGVkKSB7XG4gICAgICB0aGlzLnBsYXkoJ2NsaWNrJyk7XG4gICAgfVxuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHtcbiAgQWVyb3NvbFR5cGUsXG4gIEF0bW9zcGhlcmVQYXJhbXMsXG4gIE1hdGNoRXZhbHVhdGlvbixcbiAgUkdCLFxuICBTa3lPcHRpY2FsU3RhdGUsXG4gIFdvcmxkRGVmLFxufSBmcm9tICcuL3R5cGVzJztcblxuZnVuY3Rpb24gY2xhbXAodjogbnVtYmVyLCBtaW46IG51bWJlciwgbWF4OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5tYXgobWluLCBNYXRoLm1pbihtYXgsIHYpKTtcbn1cblxuZnVuY3Rpb24gbGVycChhOiBudW1iZXIsIGI6IG51bWJlciwgdDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIGEgKyAoYiAtIGEpICogY2xhbXAodCwgMCwgMSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZ2JUb0NzcyhjOiBSR0IsIGFscGhhID0gMSk6IHN0cmluZyB7XG4gIGNvbnN0IHIgPSBNYXRoLnJvdW5kKGNsYW1wKGMuciwgMCwgMjU1KSk7XG4gIGNvbnN0IGcgPSBNYXRoLnJvdW5kKGNsYW1wKGMuZywgMCwgMjU1KSk7XG4gIGNvbnN0IGIgPSBNYXRoLnJvdW5kKGNsYW1wKGMuYiwgMCwgMjU1KSk7XG4gIHJldHVybiBhbHBoYSA+PSAwLjk5OSA/IGByZ2IoJHtyfSwgJHtnfSwgJHtifSlgIDogYHJnYmEoJHtyfSwgJHtnfSwgJHtifSwgJHthbHBoYS50b0ZpeGVkKDMpfSlgO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbWl4UmdiKGE6IFJHQiwgYjogUkdCLCB0OiBudW1iZXIpOiBSR0Ige1xuICBjb25zdCBrID0gY2xhbXAodCwgMCwgMSk7XG4gIHJldHVybiB7XG4gICAgcjogYS5yICsgKGIuciAtIGEucikgKiBrLFxuICAgIGc6IGEuZyArIChiLmcgLSBhLmcpICogayxcbiAgICBiOiBhLmIgKyAoYi5iIC0gYS5iKSAqIGssXG4gIH07XG59XG5cbi8qKlxuICogUGxhbmNrIGJsYWNrYm9keSBzcGVjdHJhbCByYWRpYW5jZSBhdCB3YXZlbGVuZ3RoIChubSkgYW5kIHRlbXBlcmF0dXJlIChLKSxcbiAqIG5vcm1hbGl6ZWQgYWNyb3NzIHZpc2libGUgUig2NTBubSksIEcoNTUwbm0pLCBCKDQ1MG5tKSBmb3IgZGlzcGxheS5cbiAqL1xuZnVuY3Rpb24gcGxhbmNrUmFkaWFuY2Uod2F2ZWxlbmd0aE5tOiBudW1iZXIsIHRlbXBLOiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBsYW1iZGFNID0gd2F2ZWxlbmd0aE5tICogMWUtOTtcbiAgY29uc3QgaCA9IDYuNjI2MDcwMTVlLTM0O1xuICBjb25zdCBjID0gMi45OTc5MjQ1OGU4O1xuICBjb25zdCBrQiA9IDEuMzgwNjQ5ZS0yMztcbiAgY29uc3QgZXhwb25lbnQgPSAoaCAqIGMpIC8gKGxhbWJkYU0gKiBrQiAqIHRlbXBLKTtcbiAgcmV0dXJuIDEgLyAoTWF0aC5wb3cobGFtYmRhTSwgNSkgKiAoTWF0aC5leHAoTWF0aC5taW4oZXhwb25lbnQsIDgwKSkgLSAxKSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlQmxhY2tib2R5U3BlY3RydW0odGVtcEs6IG51bWJlcik6IFtudW1iZXIsIG51bWJlciwgbnVtYmVyXSB7XG4gIGNvbnN0IHQgPSBjbGFtcCh0ZW1wSywgMjUwMCwgMTQwMDApO1xuICBjb25zdCByUmF3ID0gcGxhbmNrUmFkaWFuY2UoNjUwLCB0KTtcbiAgY29uc3QgZ1JhdyA9IHBsYW5ja1JhZGlhbmNlKDU1MCwgdCk7XG4gIGNvbnN0IGJSYXcgPSBwbGFuY2tSYWRpYW5jZSg0NTAsIHQpO1xuICBjb25zdCBtYXhWYWwgPSBNYXRoLm1heChyUmF3LCBnUmF3LCBiUmF3LCAxZS0zMCk7XG4gIC8vIEFwcGx5IGdlbnRsZSBwZXJjZXB0dWFsIGdhbW1hIHNvIDUsNzc4SyByZWFkcyBhcyBjcmlzcCB3aGl0ZS13YXJtIHN1bmxpZ2h0XG4gIHJldHVybiBbXG4gICAgTWF0aC5wb3coclJhdyAvIG1heFZhbCwgMC43MiksXG4gICAgTWF0aC5wb3coZ1JhdyAvIG1heFZhbCwgMC43MiksXG4gICAgTWF0aC5wb3coYlJhdyAvIG1heFZhbCwgMC43MiksXG4gIF07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRTdGFyU3BlY3RyYWxDbGFzcyh0ZW1wSzogbnVtYmVyKTogc3RyaW5nIHtcbiAgaWYgKHRlbXBLIDwgMzcwMCkgcmV0dXJuICdNLUR3YXJmJztcbiAgaWYgKHRlbXBLIDwgNTIwMCkgcmV0dXJuICdLLVN0YXInO1xuICBpZiAodGVtcEsgPCA2MTAwKSByZXR1cm4gJ0ctU3Rhcic7XG4gIGlmICh0ZW1wSyA8IDc2MDApIHJldHVybiAnRi1TdGFyJztcbiAgaWYgKHRlbXBLIDwgOTgwMCkgcmV0dXJuICdBLVN0YXInO1xuICByZXR1cm4gJ0ItR2lhbnQnO1xufVxuXG5leHBvcnQgY29uc3QgQUVST1NPTF9MQUJFTFM6IFJlY29yZDxBZXJvc29sVHlwZSwgc3RyaW5nPiA9IHtcbiAgY2xlYXI6ICdDbGVhciBBaXInLFxuICBpcm9uX2R1c3Q6ICdJcm9uLU94aWRlIER1c3QnLFxuICB0aG9saW5faGF6ZTogJ09yYW5nZSBUaG9saW4gSGF6ZScsXG4gIHN1bGZ1cmljX2Nsb3VkOiAnU3VsZnVyaWMgQ2xvdWRzJyxcbiAgc29kaXVtX3NpbGljYXRlOiAnU29kaXVtLVNpbGljYXRlJyxcbiAgbWV0aGFuZV9pY2U6ICdNZXRoYW5lIEljZSBIYXplJyxcbiAgdm9sY2FuaWNfYXNoOiAnVm9sY2FuaWMgU3VsZnVyIEFzaCcsXG59O1xuXG5pbnRlcmZhY2UgQWVyb3NvbFByb2ZpbGUge1xuICAvKiogV2lkZS1hbmdsZSBzY2F0dGVyZWQgY29sb3IgdGludCBbUiwgRywgQl0gKi9cbiAgc2NhdHRlclRpbnQ6IFtudW1iZXIsIG51bWJlciwgbnVtYmVyXTtcbiAgLyoqIEV4dGluY3Rpb24vYWJzb3JwdGlvbiBmYWN0b3JzIFtSLCBHLCBCXSAqL1xuICBhYnNvcnB0aW9uOiBbbnVtYmVyLCBudW1iZXIsIG51bWJlcl07XG4gIC8qKiBGb3J3YXJkLXNjYXR0ZXJpbmcgYXVyZW9sZSBjb2xvciBtdWx0aXBsaWVyIGF0IHN1bnNldCBbUiwgRywgQl0gKi9cbiAgc3Vuc2V0QXVyZW9sZUJpYXM6IFtudW1iZXIsIG51bWJlciwgbnVtYmVyXTtcbiAgLyoqIEhvdyBzdHJvbmdseSBpdCBkaWZmdXNlcy9zb2Z0ZW5zIHRoZSBzdW4gZGlzYyAoMC4uMSkgKi9cbiAgZGlmZnVzaW9uOiBudW1iZXI7XG59XG5cbmNvbnN0IEFFUk9TT0xfUFJPRklMRVM6IFJlY29yZDxBZXJvc29sVHlwZSwgQWVyb3NvbFByb2ZpbGU+ID0ge1xuICBjbGVhcjoge1xuICAgIHNjYXR0ZXJUaW50OiBbMC45NiwgMC45OCwgMS4wXSxcbiAgICBhYnNvcnB0aW9uOiBbMC4xNiwgMC4yMiwgMC4zXSxcbiAgICBzdW5zZXRBdXJlb2xlQmlhczogWzEuMCwgMC43OCwgMC41Ml0sXG4gICAgZGlmZnVzaW9uOiAwLjE1LFxuICB9LFxuICBpcm9uX2R1c3Q6IHtcbiAgICAvLyBNYXJzOiBmaW5lIH4xLjV1bSBpcm9uIGR1c3QgYWJzb3JicyBibHVlIGF0IHdpZGUgYW5nbGVzIChidXR0ZXJzY290Y2ggZGF5KSxcbiAgICAvLyBidXQgZm9yd2FyZC1zY2F0dGVycyBibHVlIGFyb3VuZCB0aGUgbG93IHN1biAoZWVyaWUgYmx1ZSBNYXJ0aWFuIHN1bnNldCEpXG4gICAgc2NhdHRlclRpbnQ6IFsxLjA4LCAwLjY4LCAwLjQyXSxcbiAgICBhYnNvcnB0aW9uOiBbMC4xOCwgMC40NSwgMC45Ml0sXG4gICAgc3Vuc2V0QXVyZW9sZUJpYXM6IFswLjQ2LCAwLjc0LCAxLjI1XSxcbiAgICBkaWZmdXNpb246IDAuNDgsXG4gIH0sXG4gIHRob2xpbl9oYXplOiB7XG4gICAgLy8gVGl0YW46IGRlbnNlIG9yZ2FuaWMgdGhvbGluIGhhemUgc3Ryb25nbHkgYWJzb3JicyBibHVlL3Zpb2xldCAtPiBkZWVwIHRhbmdlcmluZS1hbWJlclxuICAgIHNjYXR0ZXJUaW50OiBbMS4xMiwgMC41NiwgMC4xNF0sXG4gICAgYWJzb3JwdGlvbjogWzAuMTIsIDAuNTIsIDEuNTVdLFxuICAgIHN1bnNldEF1cmVvbGVCaWFzOiBbMS4xMiwgMC42NiwgMC4yMl0sXG4gICAgZGlmZnVzaW9uOiAwLjgyLFxuICB9LFxuICBzdWxmdXJpY19jbG91ZDoge1xuICAgIC8vIFZlbnVzOiB1bHRyYS1kZW5zZSBwYWxlIHllbGxvdy1vY2hyZSBzdWxmdXJpYyBjbG91ZCBkZWNrXG4gICAgc2NhdHRlclRpbnQ6IFsxLjA0LCAwLjkyLCAwLjU4XSxcbiAgICBhYnNvcnB0aW9uOiBbMC4xNSwgMC4yNCwgMC42Ml0sXG4gICAgc3Vuc2V0QXVyZW9sZUJpYXM6IFsxLjA1LCAwLjg1LCAwLjQ4XSxcbiAgICBkaWZmdXNpb246IDAuOTUsXG4gIH0sXG4gIHNvZGl1bV9zaWxpY2F0ZToge1xuICAgIC8vIEhvdCBKdXBpdGVyOiBzb2RpdW0gRC1saW5lIGFic29yYnMgeWVsbG93LWdyZWVuLCBsZWF2aW5nIGRlZXAgaW5kaWdvLW1hZ2VudGFcbiAgICBzY2F0dGVyVGludDogWzAuNzYsIDAuMzQsIDAuOTZdLFxuICAgIGFic29ycHRpb246IFswLjM1LCAwLjk1LCAwLjI4XSxcbiAgICBzdW5zZXRBdXJlb2xlQmlhczogWzEuMDUsIDAuNDUsIDAuOTVdLFxuICAgIGRpZmZ1c2lvbjogMC41MixcbiAgfSxcbiAgbWV0aGFuZV9pY2U6IHtcbiAgICAvLyBDb2xkIG91dGVyIHdvcmxkOiBtZXRoYW5lIHN0cm9uZ2x5IGFic29yYnMgcmVkIC0+IGdsb3dpbmcgdGVhbC1lbWVyYWxkIGhhemVcbiAgICBzY2F0dGVyVGludDogWzAuMjIsIDAuOTIsIDAuODRdLFxuICAgIGFic29ycHRpb246IFsxLjM1LCAwLjIyLCAwLjI0XSxcbiAgICBzdW5zZXRBdXJlb2xlQmlhczogWzAuMzQsIDAuOTgsIDAuOTRdLFxuICAgIGRpZmZ1c2lvbjogMC42NSxcbiAgfSxcbiAgdm9sY2FuaWNfYXNoOiB7XG4gICAgLy8gQWN0aXZlIHZvbGNhbmljIHN1bGZ1ciAmIGFzaDogc21va3kgYW1iZXItY3JpbXNvblxuICAgIHNjYXR0ZXJUaW50OiBbMS4wMiwgMC40NCwgMC4yNF0sXG4gICAgYWJzb3JwdGlvbjogWzAuMjUsIDAuNzIsIDEuMjVdLFxuICAgIHN1bnNldEF1cmVvbGVCaWFzOiBbMS4xNSwgMC40NiwgMC4yMl0sXG4gICAgZGlmZnVzaW9uOiAwLjcsXG4gIH0sXG59O1xuXG4vKipcbiAqIENvbXB1dGVzIHNjaWVudGlmaWNhbGx5IGluc3BpcmVkIGF0bW9zcGhlcmljIHNreSBjb2xvcnMsIHN1biBkaXNjLCBhdXJlb2xlLFxuICogYW5kIGxpdmUgc3BlY3RyYWwgd2F2ZSBpbnRlbnNpdGllcyBmb3IgdGhlIHBhbm9yYW1hICsgb3NjaWxsb3Njb3BlLlxuICovXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZVNreU9wdGljcyhwYXJhbXM6IEF0bW9zcGhlcmVQYXJhbXMpOiBTa3lPcHRpY2FsU3RhdGUge1xuICBjb25zdCBzdGFyU3BlYyA9IGNvbXB1dGVCbGFja2JvZHlTcGVjdHJ1bShwYXJhbXMuc3RhclRlbXBLKTtcbiAgY29uc3QgcmF5Tm9ybSA9IGNsYW1wKHBhcmFtcy5yYXlsZWlnaCAvIDEwMCwgMCwgMSk7XG4gIGNvbnN0IGFlck5vcm0gPSBjbGFtcChwYXJhbXMuYWVyb3NvbCAvIDEwMCwgMCwgMSk7XG4gIGNvbnN0IGVsZXZEZWcgPSBjbGFtcChwYXJhbXMuc29sYXJFbGV2YXRpb24sIDEsIDg1KTtcbiAgY29uc3QgZWxldlJhZCA9IChlbGV2RGVnICogTWF0aC5QSSkgLyAxODA7XG5cbiAgLy8gS2FzdGVuLVlvdW5nIGFwcHJveGltYXRlIGF0bW9zcGhlcmljIGFpcm1hc3MgKDEuMCBhdCB6ZW5pdGgsIH4xMSBhdCBzdW5zZXQpXG4gIGNvbnN0IGFpcm1hc3MgPSBjbGFtcCgxIC8gKE1hdGguc2luKGVsZXZSYWQpICsgMC4wODUpLCAxLjAsIDExLjUpO1xuICBjb25zdCBzdW5zZXRGYWN0b3IgPSBjbGFtcCgoMjQgLSBlbGV2RGVnKSAvIDIxLCAwLCAxKTtcblxuICAvLyBSYXlsZWlnaCBzY2F0dGVyaW5nIGNyb3NzLXNlY3Rpb25zIChzdHJvbmcgbGFtYmRhXi00IHNlcGFyYXRpb24gZm9yIHZpdmlkIGJsdWUgc2tpZXMpXG4gIGNvbnN0IHNpZ21hUjogW251bWJlciwgbnVtYmVyLCBudW1iZXJdID0gWzAuMTYsIDAuNTYsIDEuNzJdO1xuICBjb25zdCBwcm9maWxlID0gQUVST1NPTF9QUk9GSUxFU1twYXJhbXMuYWVyb3NvbFR5cGVdO1xuXG4gIC8vIE9wdGljYWwgZGVwdGggYWxvbmcgc3VubGlnaHQgcGF0aFxuICBjb25zdCByYXlEZXB0aCA9IHJheU5vcm0gKiAxLjY1O1xuICBjb25zdCBhZXJEZXB0aCA9IGFlck5vcm0gKiAxLjY1O1xuXG4gIC8vIFRyYW5zbWl0dGVkIGRpcmVjdCBzdW5saWdodCB0aHJvdWdoIGF0bW9zcGhlcmUgKEJlZXItTGFtYmVydCBsYXcpXG4gIGNvbnN0IHRhdVN1bjogW251bWJlciwgbnVtYmVyLCBudW1iZXJdID0gW1xuICAgIChyYXlEZXB0aCAqIHNpZ21hUlswXSArIGFlckRlcHRoICogcHJvZmlsZS5hYnNvcnB0aW9uWzBdKSAqIChhaXJtYXNzICogMC4yMyksXG4gICAgKHJheURlcHRoICogc2lnbWFSWzFdICsgYWVyRGVwdGggKiBwcm9maWxlLmFic29ycHRpb25bMV0pICogKGFpcm1hc3MgKiAwLjIzKSxcbiAgICAocmF5RGVwdGggKiBzaWdtYVJbMl0gKyBhZXJEZXB0aCAqIHByb2ZpbGUuYWJzb3JwdGlvblsyXSkgKiAoYWlybWFzcyAqIDAuMjMpLFxuICBdO1xuXG4gIGNvbnN0IHRyYW5zbWl0dGVkU3VuOiBbbnVtYmVyLCBudW1iZXIsIG51bWJlcl0gPSBbXG4gICAgc3RhclNwZWNbMF0gKiBNYXRoLmV4cCgtdGF1U3VuWzBdKSxcbiAgICBzdGFyU3BlY1sxXSAqIE1hdGguZXhwKC10YXVTdW5bMV0pLFxuICAgIHN0YXJTcGVjWzJdICogTWF0aC5leHAoLXRhdVN1blsyXSksXG4gIF07XG5cbiAgLy8gWmVuaXRoIHNreTogZG9taW5hdGVkIGJ5IFJheWxlaWdoIHNjYXR0ZXJpbmcgb2YgdXBwZXItYXRtb3NwaGVyZSBzdGFybGlnaHQgKyBhZXJvc29sIHZlaWxcbiAgY29uc3QgcmF5V2VpZ2h0ID0gTWF0aC5wb3cocmF5Tm9ybSwgMC44Mik7XG4gIGNvbnN0IGFlcldlaWdodCA9IE1hdGgucG93KGFlck5vcm0sIDEuMDUpO1xuICBjb25zdCB0d2lsaWdodERpbSA9IDEgLSBzdW5zZXRGYWN0b3IgKiAwLjU0O1xuXG4gIGNvbnN0IHplbml0aExpbjogW251bWJlciwgbnVtYmVyLCBudW1iZXJdID0gWzAsIDAsIDBdO1xuICBjb25zdCBtaWRMaW46IFtudW1iZXIsIG51bWJlciwgbnVtYmVyXSA9IFswLCAwLCAwXTtcbiAgY29uc3QgaG9yaXpvbkxpbjogW251bWJlciwgbnVtYmVyLCBudW1iZXJdID0gWzAsIDAsIDBdO1xuXG4gIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgLy8gVXBwZXIgc2t5IHNjYXR0ZXJlZCBsaWdodFxuICAgIGNvbnN0IHJheVNjYXR0ZXIgPSBzdGFyU3BlY1tpXSAqIHNpZ21hUltpXSAqIHJheVdlaWdodCAqIDEuMDU7XG4gICAgY29uc3QgYWVyU2NhdHRlciA9IHN0YXJTcGVjW2ldICogcHJvZmlsZS5zY2F0dGVyVGludFtpXSAqIGFlcldlaWdodCAqIDAuODI7XG4gICAgLy8gQWJzb3JwdGlvbiBkaW1zIHplbml0aCB3aGVuIGRlbnNlIGFlcm9zb2xzIGFic29yYiB0aGF0IGJhbmRcbiAgICBjb25zdCBhYnNvcmJaZW5pdGggPSBNYXRoLmV4cCgtYWVyRGVwdGggKiBwcm9maWxlLmFic29ycHRpb25baV0gKiAwLjYyKTtcblxuICAgIGNvbnN0IHpCYXNlID0gKHJheVNjYXR0ZXIgKiAoMSAtIGFlcldlaWdodCAqIDAuNTIpICsgYWVyU2NhdHRlcikgKiBhYnNvcmJaZW5pdGggKiB0d2lsaWdodERpbTtcbiAgICB6ZW5pdGhMaW5baV0gPSBjbGFtcCh6QmFzZSwgMC4wMTIsIDEuNjUpO1xuXG4gICAgLy8gTWlkLXNreSBibGVuZHMgemVuaXRoIGFuZCBsb25nZXItcGF0aCBzY2F0dGVyZWQgbGlnaHRcbiAgICBjb25zdCBsb25nUGF0aExpZ2h0ID0gbGVycChzdGFyU3BlY1tpXSwgdHJhbnNtaXR0ZWRTdW5baV0sIHN1bnNldEZhY3RvciAqIDAuNjgpO1xuICAgIGNvbnN0IG1SYXkgPSBsb25nUGF0aExpZ2h0ICogc2lnbWFSW2ldICogcmF5V2VpZ2h0ICogMS4wODtcbiAgICBjb25zdCBtQWVyID0gbG9uZ1BhdGhMaWdodCAqIHByb2ZpbGUuc2NhdHRlclRpbnRbaV0gKiBhZXJXZWlnaHQgKiAxLjAyO1xuICAgIGNvbnN0IGFic29yYk1pZCA9IE1hdGguZXhwKC1hZXJEZXB0aCAqIHByb2ZpbGUuYWJzb3JwdGlvbltpXSAqIDAuNDIpO1xuICAgIG1pZExpbltpXSA9IGNsYW1wKChtUmF5ICogKDEgLSBhZXJXZWlnaHQgKiAwLjUyKSArIG1BZXIpICogYWJzb3JiTWlkICogKDEgLSBzdW5zZXRGYWN0b3IgKiAwLjI0KSwgMC4wMTUsIDEuNjUpO1xuXG4gICAgLy8gSG9yaXpvbjogbG9uZ2VzdCBvcHRpY2FsIHBhdGggLT4gZmllcnkgc3Vuc2V0IHJlZHMgb24gRWFydGgsIGJ1dHRlcnNjb3RjaCBvbiBNYXJzLCB0YW5nZXJpbmUgb24gVGl0YW5cbiAgICBjb25zdCBoVHJhbnMgPSB0cmFuc21pdHRlZFN1bltpXTtcbiAgICBjb25zdCBoUmF5R2xvdyA9IGhUcmFucyAqICgwLjU4ICsgc2lnbWFSW2ldICogMC40OCAqICgxIC0gc3Vuc2V0RmFjdG9yICogMC44MikpICogKDAuMyArIHJheVdlaWdodCAqIDEuMDUpO1xuICAgIGNvbnN0IGhBZXJHbG93ID1cbiAgICAgIGxlcnAoc3RhclNwZWNbaV0sIGhUcmFucywgMC40NSkgKiBwcm9maWxlLnNjYXR0ZXJUaW50W2ldICogYWVyV2VpZ2h0ICogKDEuMDggKyBzdW5zZXRGYWN0b3IgKiAwLjI4KTtcblxuICAgIC8vIFdoZW4gYm90aCBSYXlsZWlnaCBhbmQgQWVyb3NvbCBhcmUgbmVhciAwIChhaXJsZXNzIG1vb24vdmFjdXVtKSwgc2t5IHN0YXlzIHNwYWNlLWJsYWNrXG4gICAgY29uc3QgYXRtb1ByZXNlbmNlID0gY2xhbXAocmF5Tm9ybSAqIDEuNSArIGFlck5vcm0gKiAxLjUsIDAsIDEpO1xuICAgIGhvcml6b25MaW5baV0gPSBjbGFtcCgoaFJheUdsb3cgKiAoMSAtIGFlcldlaWdodCAqIDAuNDQpICsgaEFlckdsb3cpICogYXRtb1ByZXNlbmNlLCAwLjAxNSwgMS43NSk7XG4gIH1cblxuICAvLyBFYXJ0aC1saWtlIHN1bnNldCB3YXJtIGNyaW1zb24tZ29sZCBob3Jpem9uIGJhbmQgd2hlbiBSYXlsZWlnaCBpcyBhY3RpdmUgJiBhZXJvc29sIGlzIGNsZWFyXG4gIGlmIChzdW5zZXRGYWN0b3IgPiAwLjEyICYmIHJheU5vcm0gPiAwLjIgJiYgcGFyYW1zLmFlcm9zb2xUeXBlID09PSAnY2xlYXInKSB7XG4gICAgY29uc3Qgd2FybUJvb3N0ID0gc3Vuc2V0RmFjdG9yICogY2xhbXAocmF5Tm9ybSAqIDEuMTUsIDAsIDEpICogKDEgLSBhZXJOb3JtICogMC40NSk7XG4gICAgaG9yaXpvbkxpblswXSA9IGNsYW1wKGhvcml6b25MaW5bMF0gKyB3YXJtQm9vc3QgKiBzdGFyU3BlY1swXSAqIDAuODgsIDAsIDEuODUpO1xuICAgIGhvcml6b25MaW5bMV0gPSBjbGFtcChob3Jpem9uTGluWzFdICsgd2FybUJvb3N0ICogc3RhclNwZWNbMV0gKiAwLjI4LCAwLCAxLjg1KTtcbiAgICBob3Jpem9uTGluWzJdID0gY2xhbXAoaG9yaXpvbkxpblsyXSAqICgxIC0gd2FybUJvb3N0ICogMC41OCksIDAuMDE1LCAxLjg1KTtcbiAgICAvLyBSb3NlLXZpb2xldCB0cmFuc2l0aW9uIGluIG1pZC1za3lcbiAgICBtaWRMaW5bMF0gPSBjbGFtcChtaWRMaW5bMF0gKyB3YXJtQm9vc3QgKiBzdGFyU3BlY1swXSAqIDAuMjQsIDAsIDEuNjUpO1xuICB9XG5cbiAgLy8gRmlsbWljIHRvbmUtbWFwcGluZyArIHN1YnRsZSBwYWludGVybHkgdmlicmFuY2UgbGlmdCBpbnRvIHNSR0IgKDAuLjI1NSlcbiAgY29uc3QgdG9SZ2IgPSAobGluOiBbbnVtYmVyLCBudW1iZXIsIG51bWJlcl0pOiBSR0IgPT4ge1xuICAgIGNvbnN0IG1hcCA9ICh2OiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IG1hcHBlZCA9IHYgLyAoMC41NiArIHYpO1xuICAgICAgcmV0dXJuIGNsYW1wKE1hdGgucG93KG1hcHBlZCwgMC44NCksIDAsIDEpO1xuICAgIH07XG4gICAgbGV0IHIgPSBtYXAobGluWzBdKTtcbiAgICBsZXQgZyA9IG1hcChsaW5bMV0pO1xuICAgIGxldCBiID0gbWFwKGxpblsyXSk7XG4gICAgLy8gR2VudGxlIGNocm9tYSB2aWJyYW5jZSBzbyBza2llcyBmZWVsIHBhaW50ZXJseSAmIGx1bWlub3VzXG4gICAgY29uc3QgYXZnID0gKHIgKyBnICsgYikgLyAzO1xuICAgIGNvbnN0IHNhdCA9IDEuMjQ7XG4gICAgciA9IGNsYW1wKGF2ZyArIChyIC0gYXZnKSAqIHNhdCwgMCwgMSk7XG4gICAgZyA9IGNsYW1wKGF2ZyArIChnIC0gYXZnKSAqIHNhdCwgMCwgMSk7XG4gICAgYiA9IGNsYW1wKGF2ZyArIChiIC0gYXZnKSAqIHNhdCwgMCwgMSk7XG4gICAgcmV0dXJuIHsgcjogciAqIDI1NSwgZzogZyAqIDI1NSwgYjogYiAqIDI1NSB9O1xuICB9O1xuXG4gIGNvbnN0IHplbml0aCA9IHRvUmdiKHplbml0aExpbik7XG4gIGNvbnN0IG1pZFNreSA9IHRvUmdiKG1pZExpbik7XG4gIGNvbnN0IGhvcml6b24gPSB0b1JnYihob3Jpem9uTGluKTtcblxuICAvLyBTdW4gZGlzYyBjb2xvclxuICBjb25zdCBzdW5NYXggPSBNYXRoLm1heCh0cmFuc21pdHRlZFN1blswXSwgdHJhbnNtaXR0ZWRTdW5bMV0sIHRyYW5zbWl0dGVkU3VuWzJdLCAwLjA4KTtcbiAgY29uc3Qgc3VuRGlzYzogUkdCID0ge1xuICAgIHI6IGNsYW1wKE1hdGgucG93KHRyYW5zbWl0dGVkU3VuWzBdIC8gc3VuTWF4LCAwLjY1KSAqIDI1NSwgNDAsIDI1NSksXG4gICAgZzogY2xhbXAoTWF0aC5wb3codHJhbnNtaXR0ZWRTdW5bMV0gLyBzdW5NYXgsIDAuNjUpICogMjU1LCAzNSwgMjU1KSxcbiAgICBiOiBjbGFtcChNYXRoLnBvdyh0cmFuc21pdHRlZFN1blsyXSAvIHN1bk1heCwgMC42NSkgKiAyNTUsIDM1LCAyNTUpLFxuICB9O1xuXG4gIC8vIEZvcndhcmQtc2NhdHRlcmluZyBzb2xhciBhdXJlb2xlIChjcnVjaWFsIGZvciBNYXJzJ3MgaWNvbmljIGVlcmllIGJsdWUgc3Vuc2V0ISlcbiAgY29uc3QgYXVyZW9sZUxpbjogW251bWJlciwgbnVtYmVyLCBudW1iZXJdID0gW1xuICAgIGxlcnAoc3VuRGlzYy5yIC8gMjU1LCAoc3RhclNwZWNbMF0gKiBwcm9maWxlLnN1bnNldEF1cmVvbGVCaWFzWzBdKSwgc3Vuc2V0RmFjdG9yICogKDAuMzUgKyBhZXJOb3JtICogMC42NSkpLFxuICAgIGxlcnAoc3VuRGlzYy5nIC8gMjU1LCAoc3RhclNwZWNbMV0gKiBwcm9maWxlLnN1bnNldEF1cmVvbGVCaWFzWzFdKSwgc3Vuc2V0RmFjdG9yICogKDAuMzUgKyBhZXJOb3JtICogMC42NSkpLFxuICAgIGxlcnAoc3VuRGlzYy5iIC8gMjU1LCAoc3RhclNwZWNbMl0gKiBwcm9maWxlLnN1bnNldEF1cmVvbGVCaWFzWzJdKSwgc3Vuc2V0RmFjdG9yICogKDAuMzUgKyBhZXJOb3JtICogMC42NSkpLFxuICBdO1xuICBjb25zdCBhdXJlb2xlTWF4ID0gTWF0aC5tYXgoYXVyZW9sZUxpblswXSwgYXVyZW9sZUxpblsxXSwgYXVyZW9sZUxpblsyXSwgMC4xKTtcbiAgY29uc3QgYXVyZW9sZTogUkdCID0ge1xuICAgIHI6IGNsYW1wKChhdXJlb2xlTGluWzBdIC8gYXVyZW9sZU1heCkgKiAyNTUsIDAsIDI1NSksXG4gICAgZzogY2xhbXAoKGF1cmVvbGVMaW5bMV0gLyBhdXJlb2xlTWF4KSAqIDI1NSwgMCwgMjU1KSxcbiAgICBiOiBjbGFtcCgoYXVyZW9sZUxpblsyXSAvIGF1cmVvbGVNYXgpICogMjU1LCAwLCAyNTUpLFxuICB9O1xuXG4gIGNvbnN0IHN0YXJsaWdodDogUkdCID0ge1xuICAgIHI6IE1hdGgucm91bmQoc3RhclNwZWNbMF0gKiAyNTUpLFxuICAgIGc6IE1hdGgucm91bmQoc3RhclNwZWNbMV0gKiAyNTUpLFxuICAgIGI6IE1hdGgucm91bmQoc3RhclNwZWNbMl0gKiAyNTUpLFxuICB9O1xuXG4gIC8vIFJpbSBsaWdodCBvbiB0ZXJyYWluIHJpZGdlc1xuICBjb25zdCBncm91bmRSaW0gPSBtaXhSZ2IoaG9yaXpvbiwgYXVyZW9sZSwgMC40NSk7XG5cbiAgLy8gU3RhcnMgYXBwZWFyIGlmIGF0bW9zcGhlcmUgaXMgdGhpbiBPUiB6ZW5pdGggaXMgZGFyayBkdXJpbmcgdHdpbGlnaHQvc3Vuc2V0XG4gIGNvbnN0IHplbml0aEx1bWEgPSAoemVuaXRoLnIgKiAwLjI5OSArIHplbml0aC5nICogMC41ODcgKyB6ZW5pdGguYiAqIDAuMTE0KSAvIDI1NTtcbiAgY29uc3Qgc3RhclZpc2liaWxpdHkgPSBjbGFtcCgoMC40NiAtIHplbml0aEx1bWEpICogMi40LCAwLCAwLjk1KTtcblxuICAvLyBMaXZlIG9zY2lsbG9zY29wZSB3YXZlIGFtcGxpdHVkZXMgKDAuMDYuLjEuMClcbiAgY29uc3Qgc2NhdE1heCA9IE1hdGgubWF4KG1pZExpblswXSwgbWlkTGluWzFdLCBtaWRMaW5bMl0sIDAuMjgpO1xuICBjb25zdCBzY2F0dGVyZWRXYXZlczogW251bWJlciwgbnVtYmVyLCBudW1iZXJdID0gW1xuICAgIGNsYW1wKG1pZExpblswXSAvIHNjYXRNYXgsIDAuMDUsIDEpLFxuICAgIGNsYW1wKG1pZExpblsxXSAvIHNjYXRNYXgsIDAuMDUsIDEpLFxuICAgIGNsYW1wKG1pZExpblsyXSAvIHNjYXRNYXgsIDAuMDUsIDEpLFxuICBdO1xuXG4gIGNvbnN0IHBlYWtXYXZlbGVuZ3RoTm0gPSBNYXRoLnJvdW5kKDI4OTc3NzEgLyBjbGFtcChwYXJhbXMuc3RhclRlbXBLLCAyNTAwLCAxNDAwMCkpO1xuXG4gIHJldHVybiB7XG4gICAgemVuaXRoLFxuICAgIG1pZFNreSxcbiAgICBob3Jpem9uLFxuICAgIHN1bkRpc2MsXG4gICAgYXVyZW9sZSxcbiAgICBzdGFybGlnaHQsXG4gICAgZ3JvdW5kUmltLFxuICAgIHBlYWtXYXZlbGVuZ3RoTm0sXG4gICAgc3RhclNwZWN0cmFsQ2xhc3M6IGdldFN0YXJTcGVjdHJhbENsYXNzKHBhcmFtcy5zdGFyVGVtcEspLFxuICAgIGFpcm1hc3MsXG4gICAgaW5jb21pbmdXYXZlczogc3RhclNwZWMsXG4gICAgc2NhdHRlcmVkV2F2ZXMsXG4gICAgc3RhclZpc2liaWxpdHksXG4gIH07XG59XG5cbi8qKlxuICogRXZhbHVhdGVzIGhvdyBhY2N1cmF0ZWx5IHRoZSBwbGF5ZXIncyBhdG1vc3BoZXJpYyBwYXJhbWV0ZXJzIG1hdGNoIGEgdGFyZ2V0IHdvcmxkXG4gKiBhY3Jvc3MgYm90aCBEYXl0aW1lICg1NVx1MDBCMCkgYW5kIFN1bnNldCAoNVx1MDBCMCkgc2tpZXMuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZVdvcmxkTWF0Y2goXG4gIHBhcmFtczogQXRtb3NwaGVyZVBhcmFtcyxcbiAgd29ybGQ6IFdvcmxkRGVmLFxuKTogTWF0Y2hFdmFsdWF0aW9uIHtcbiAgY29uc3QgdGVtcERpZmYgPSAocGFyYW1zLnN0YXJUZW1wSyAtIHdvcmxkLnRhcmdldC5zdGFyVGVtcEspIC8gMTQ1MDtcbiAgY29uc3QgcmF5RGlmZiA9IChwYXJhbXMucmF5bGVpZ2ggLSB3b3JsZC50YXJnZXQucmF5bGVpZ2gpIC8gMjI7XG4gIGNvbnN0IGFlckRpZmYgPSAocGFyYW1zLmFlcm9zb2wgLSB3b3JsZC50YXJnZXQuYWVyb3NvbCkgLyAyMjtcblxuICBjb25zdCBwYXJhbURpc3QgPSBNYXRoLnNxcnQoXG4gICAgdGVtcERpZmYgKiB0ZW1wRGlmZiAqIDAuMzYgKyByYXlEaWZmICogcmF5RGlmZiAqIDAuMzIgKyBhZXJEaWZmICogYWVyRGlmZiAqIDAuMzIsXG4gICk7XG4gIGNvbnN0IHBhcmFtU2NvcmUgPSBjbGFtcChNYXRoLmV4cCgtcGFyYW1EaXN0ICogcGFyYW1EaXN0ICogMC42MiksIDAsIDEpO1xuXG4gIC8vIEFsc28gY29tcGFyZSBhY3R1YWwgcmVuZGVyZWQgRGF5ICYgU3Vuc2V0IHNreSBjb2xvcnNcbiAgY29uc3QgbGl2ZURheSA9IGNvbXB1dGVTa3lPcHRpY3Moe1xuICAgIC4uLnBhcmFtcyxcbiAgICBhZXJvc29sVHlwZTogd29ybGQuYWVyb3NvbFR5cGUsXG4gICAgc29sYXJFbGV2YXRpb246IDU1LFxuICB9KTtcbiAgY29uc3QgdGFyZ2V0RGF5ID0gY29tcHV0ZVNreU9wdGljcyh7XG4gICAgLi4ud29ybGQudGFyZ2V0LFxuICAgIGFlcm9zb2xUeXBlOiB3b3JsZC5hZXJvc29sVHlwZSxcbiAgICBzb2xhckVsZXZhdGlvbjogNTUsXG4gIH0pO1xuXG4gIGNvbnN0IGxpdmVTdW5zZXQgPSBjb21wdXRlU2t5T3B0aWNzKHtcbiAgICAuLi5wYXJhbXMsXG4gICAgYWVyb3NvbFR5cGU6IHdvcmxkLmFlcm9zb2xUeXBlLFxuICAgIHNvbGFyRWxldmF0aW9uOiA1LFxuICB9KTtcbiAgY29uc3QgdGFyZ2V0U3Vuc2V0ID0gY29tcHV0ZVNreU9wdGljcyh7XG4gICAgLi4ud29ybGQudGFyZ2V0LFxuICAgIGFlcm9zb2xUeXBlOiB3b3JsZC5hZXJvc29sVHlwZSxcbiAgICBzb2xhckVsZXZhdGlvbjogNSxcbiAgfSk7XG5cbiAgY29uc3QgY29sb3JTaW1pbGFyaXR5ID0gKGE6IFJHQiwgYjogUkdCKTogbnVtYmVyID0+IHtcbiAgICBjb25zdCBkciA9IChhLnIgLSBiLnIpIC8gMjU1O1xuICAgIGNvbnN0IGRnID0gKGEuZyAtIGIuZykgLyAyNTU7XG4gICAgY29uc3QgZGIgPSAoYS5iIC0gYi5iKSAvIDI1NTtcbiAgICBjb25zdCBkaXN0ID0gTWF0aC5zcXJ0KGRyICogZHIgKyBkZyAqIGRnICsgZGIgKiBkYikgLyBNYXRoLnNxcnQoMyk7XG4gICAgcmV0dXJuIGNsYW1wKDEgLSBkaXN0ICogMS40NSwgMCwgMSk7XG4gIH07XG5cbiAgY29uc3QgZGF5TWF0Y2ggPVxuICAgIChjb2xvclNpbWlsYXJpdHkobGl2ZURheS5taWRTa3ksIHRhcmdldERheS5taWRTa3kpICtcbiAgICAgIGNvbG9yU2ltaWxhcml0eShsaXZlRGF5Lmhvcml6b24sIHRhcmdldERheS5ob3Jpem9uKSkgKlxuICAgIDAuNTtcbiAgY29uc3Qgc3Vuc2V0TWF0Y2ggPVxuICAgIChjb2xvclNpbWlsYXJpdHkobGl2ZVN1bnNldC5ob3Jpem9uLCB0YXJnZXRTdW5zZXQuaG9yaXpvbikgK1xuICAgICAgY29sb3JTaW1pbGFyaXR5KGxpdmVTdW5zZXQuYXVyZW9sZSwgdGFyZ2V0U3Vuc2V0LmF1cmVvbGUpKSAqXG4gICAgMC41O1xuXG4gIGNvbnN0IGNvbWJpbmVkID0gcGFyYW1TY29yZSAqIDAuNjUgKyAoZGF5TWF0Y2ggKiAwLjUgKyBzdW5zZXRNYXRjaCAqIDAuNSkgKiAwLjM1O1xuICBjb25zdCBwZXJjZW50ID0gTWF0aC5yb3VuZChjbGFtcChjb21iaW5lZCAqIDEwMCwgMCwgMTAwKSk7XG5cbiAgbGV0IHN0YXJzOiAwIHwgMSB8IDIgfCAzID0gMDtcbiAgaWYgKHBlcmNlbnQgPj0gOTYpIHN0YXJzID0gMztcbiAgZWxzZSBpZiAocGVyY2VudCA+PSA5Mikgc3RhcnMgPSAyO1xuICBlbHNlIGlmIChwZXJjZW50ID49IDg4KSBzdGFycyA9IDE7XG5cbiAgLy8gSGVscGZ1bCBwbGFpbi1FbmdsaXNoIGd1aWRhbmNlIHBvaW50aW5nIHRvIHRoZSBiaWdnZXN0IGRpc2NyZXBhbmN5XG4gIGxldCBoaW50ID0gJ1Nwb3Qgb24hIENsaWNrIFN1Ym1pdCBTa3kgdG8gdmVyaWZ5IHlvdXIgcmVuZGVyLic7XG4gIGlmIChwZXJjZW50IDwgODgpIHtcbiAgICBjb25zdCBhYnNUZW1wID0gTWF0aC5hYnModGVtcERpZmYpO1xuICAgIGNvbnN0IGFic1JheSA9IE1hdGguYWJzKHJheURpZmYpO1xuICAgIGNvbnN0IGFic0FlciA9IE1hdGguYWJzKGFlckRpZmYpO1xuICAgIGlmIChhYnNUZW1wID49IGFic1JheSAmJiBhYnNUZW1wID49IGFic0Flcikge1xuICAgICAgaGludCA9XG4gICAgICAgIHBhcmFtcy5zdGFyVGVtcEsgPCB3b3JsZC50YXJnZXQuc3RhclRlbXBLXG4gICAgICAgICAgPyAnU3RhcmxpZ2h0IGlzIHRvbyBjb29sIFx1MjAxNCBzbGlkZSBIb3N0LVN0YXIgVGVtcGVyYXR1cmUgaGlnaGVyLidcbiAgICAgICAgICA6ICdTdGFybGlnaHQgaXMgdG9vIGhvdCBcdTIwMTQgc2xpZGUgSG9zdC1TdGFyIFRlbXBlcmF0dXJlIGxvd2VyLic7XG4gICAgfSBlbHNlIGlmIChhYnNSYXkgPj0gYWJzQWVyKSB7XG4gICAgICBoaW50ID1cbiAgICAgICAgcGFyYW1zLnJheWxlaWdoIDwgd29ybGQudGFyZ2V0LnJheWxlaWdoXG4gICAgICAgICAgPyAnQXRtb3NwaGVyZSBpcyB0b28gdGhpbiBcdTIwMTQgaW5jcmVhc2UgUmF5bGVpZ2ggU2NhdHRlcmluZy4nXG4gICAgICAgICAgOiAnVG9vIG11Y2ggZ2FzIHNjYXR0ZXJpbmcgXHUyMDE0IGxvd2VyIFJheWxlaWdoIFNjYXR0ZXJpbmcuJztcbiAgICB9IGVsc2Uge1xuICAgICAgaGludCA9XG4gICAgICAgIHBhcmFtcy5hZXJvc29sIDwgd29ybGQudGFyZ2V0LmFlcm9zb2xcbiAgICAgICAgICA/ICdTa3kgaXMgdG9vIGNsZWFyIFx1MjAxNCBhZGQgbW9yZSBBZXJvc29scyAmIER1c3QgSGF6ZS4nXG4gICAgICAgICAgOiAnVG9vIGhhenkgXHUyMDE0IHJlZHVjZSBBZXJvc29scyAmIER1c3QgSGF6ZS4nO1xuICAgIH1cbiAgfSBlbHNlIGlmIChwZXJjZW50IDwgOTYpIHtcbiAgICBoaW50ID0gJ0dyZWF0IG1hdGNoISBGaW5lLXR1bmUgZm9yIDMgc3RhcnMsIG9yIGNsaWNrIFN1Ym1pdCBTa3kgbm93Lic7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIHBlcmNlbnQsXG4gICAgc3RhcnMsXG4gICAgcGFzc2VkOiBwZXJjZW50ID49IDg4LFxuICAgIGhpbnQsXG4gICAgZGF5TWF0Y2g6IE1hdGgucm91bmQoZGF5TWF0Y2ggKiAxMDApLFxuICAgIHN1bnNldE1hdGNoOiBNYXRoLnJvdW5kKHN1bnNldE1hdGNoICogMTAwKSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgdHlwZSB7IFNreU9wdGljYWxTdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuXG4vKipcbiAqIExpdmUgT3B0aWNzIFdhdmUgT3NjaWxsb3Njb3BlIHNob3dpbmcgaW5jb21pbmcgc3RhcmxpZ2h0IHZzLiBzY2F0dGVyZWQgc2t5IHdhdmVzXG4gKiBhY3Jvc3MgQmx1ZSAoNDUwIG5tKSwgR3JlZW4gKDU1MCBubSksIGFuZCBSZWQgKDY1MCBubSkgd2F2ZWxlbmd0aHMuXG4gKi9cbmV4cG9ydCBjbGFzcyBPcHRpY3NPc2NpbGxvc2NvcGUge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgd2lkdGggPSAyODA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gMTEyO1xuICBwcml2YXRlIGRwciA9IDE7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBpbml0aWFsaXplIDJEIGNvbnRleHQgZm9yIG9zY2lsbG9zY29wZScpO1xuICAgIH1cbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHVibGljIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgdGhpcy53aWR0aCA9IE1hdGgubWF4KDEyMCwgTWF0aC5yb3VuZChyZWN0LndpZHRoIHx8IDI4MCkpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5tYXgoNjAsIE1hdGgucm91bmQocmVjdC5oZWlnaHQgfHwgMTEwKSk7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGgucm91bmQodGhpcy53aWR0aCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLnJvdW5kKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpO1xuICB9XG5cbiAgcHVibGljIHJlbmRlcih0aW1lU2VjOiBudW1iZXIsIG9wdGljczogU2t5T3B0aWNhbFN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgdyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuaGVpZ2h0O1xuICAgIGN0eC5zZXRUcmFuc2Zvcm0odGhpcy5kcHIsIDAsIDAsIHRoaXMuZHByLCAwLCAwKTtcblxuICAgIC8vIERhcmsgb2JzZXJ2YXRvcnkgQ1JUIGJhY2tncm91bmRcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwNjBjMTgnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIFN1YnRsZSBwaG9zcGhvciByZXRpY2xlIGdyaWRcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMTMpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjb25zdCBjb2xzID0gNjtcbiAgICBjb25zdCByb3dzID0gNDtcbiAgICBmb3IgKGxldCBjID0gMTsgYyA8IGNvbHM7IGMrKykge1xuICAgICAgY29uc3QgeCA9IE1hdGgucm91bmQoKHcgLyBjb2xzKSAqIGMpICsgMC41O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh4LCAwKTtcbiAgICAgIGN0eC5saW5lVG8oeCwgaCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGZvciAobGV0IHIgPSAxOyByIDwgcm93czsgcisrKSB7XG4gICAgICBjb25zdCB5ID0gTWF0aC5yb3VuZCgoaCAvIHJvd3MpICogcikgKyAwLjU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDAsIHkpO1xuICAgICAgY3R4LmxpbmVUbyh3LCB5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBDZW50ZXIgemVyby1heGlzXG4gICAgY29uc3QgbWlkWSA9IGggKiAwLjU7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC4yNSknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDAsIG1pZFkpO1xuICAgIGN0eC5saW5lVG8odywgbWlkWSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY29uc3QgbWF4QW1wID0gaCAqIDAuMzg7XG5cbiAgICAvLyAxLiBJbmNvbWluZyBTdGFybGlnaHQgcmVmZXJlbmNlIHdhdmVzIChzdWJ0bGUgZGFzaGVkIGxpbmVzKVxuICAgIGNvbnN0IGNoYW5uZWxzOiBBcnJheTx7XG4gICAgICBpZHg6IDAgfCAxIHwgMjtcbiAgICAgIGNvbG9yOiBzdHJpbmc7XG4gICAgICBnbG93OiBzdHJpbmc7XG4gICAgICBmcmVxOiBudW1iZXI7XG4gICAgICBzcGVlZDogbnVtYmVyO1xuICAgIH0+ID0gW1xuICAgICAgeyBpZHg6IDAsIGNvbG9yOiAnI2Y4NzE3MScsIGdsb3c6ICdyZ2JhKDI0OCwgMTEzLCAxMTMsIDAuNDUpJywgZnJlcTogMi4yLCBzcGVlZDogMi4zIH0sIC8vIDY1MG5tIFJlZCAobG9uZ2VyIHdhdmUpXG4gICAgICB7IGlkeDogMSwgY29sb3I6ICcjNGFkZTgwJywgZ2xvdzogJ3JnYmEoNzQsIDIyMiwgMTI4LCAwLjQ1KScsIGZyZXE6IDMuMSwgc3BlZWQ6IDMuMSB9LCAvLyA1NTBubSBHcmVlbiAobWVkaXVtIHdhdmUpXG4gICAgICB7IGlkeDogMiwgY29sb3I6ICcjNjBhNWZhJywgZ2xvdzogJ3JnYmEoOTYsIDE2NSwgMjUwLCAwLjU1KScsIGZyZXE6IDQuMywgc3BlZWQ6IDQuMSB9LCAvLyA0NTBubSBCbHVlIChzaG9ydCB3YXZlKVxuICAgIF07XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbMywgNF0pO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGZvciAoY29uc3QgY2ggb2YgY2hhbm5lbHMpIHtcbiAgICAgIGNvbnN0IGFtcCA9IG9wdGljcy5pbmNvbWluZ1dhdmVzW2NoLmlkeF0gKiBtYXhBbXAgKiAwLjg1O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gY2guZ2xvdztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IHggPSAwOyB4IDw9IHc7IHggKz0gNCkge1xuICAgICAgICBjb25zdCB0ID0geCAvIHc7XG4gICAgICAgIGNvbnN0IHkgPSBtaWRZICsgTWF0aC5zaW4odCAqIE1hdGguUEkgKiAyICogY2guZnJlcSAtIHRpbWVTZWMgKiBjaC5zcGVlZCkgKiBhbXA7XG4gICAgICAgIGlmICh4ID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyAyLiBMaXZlIFNjYXR0ZXJlZCBTa3kgV2F2ZXMgKGJyaWdodCBnbG93aW5nIHNvbGlkIGN1cnZlcylcbiAgICBjdHguc2F2ZSgpO1xuICAgIGZvciAoY29uc3QgY2ggb2YgY2hhbm5lbHMpIHtcbiAgICAgIGNvbnN0IGFtcCA9IG9wdGljcy5zY2F0dGVyZWRXYXZlc1tjaC5pZHhdICogbWF4QW1wO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gY2guY29sb3I7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi4yO1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gY2guY29sb3I7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBmb3IgKGxldCB4ID0gMDsgeCA8PSB3OyB4ICs9IDMpIHtcbiAgICAgICAgY29uc3QgdCA9IHggLyB3O1xuICAgICAgICBjb25zdCBlbnYgPSAwLjg1ICsgMC4xNSAqIE1hdGguc2luKHQgKiBNYXRoLlBJKTtcbiAgICAgICAgY29uc3QgeSA9IG1pZFkgKyBNYXRoLnNpbih0ICogTWF0aC5QSSAqIDIgKiBjaC5mcmVxIC0gdGltZVNlYyAqIGNoLnNwZWVkKSAqIGFtcCAqIGVudjtcbiAgICAgICAgaWYgKHggPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICAgIH1cbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIENvbXBhY3QgY29ybmVyIGxhYmVsOiBEYXNoZWQgPSBTdGFybGlnaHQsIFNvbGlkID0gU2NhdHRlcmVkIFNreVxuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxODYsIDIzMCwgMjUzLCAwLjcyKSc7XG4gICAgY3R4LmZvbnQgPSAnOXB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICBjdHguZmlsbFRleHQoJ1NPTElEOiBTS1kgICBEQVNIOiBTVEFSJywgNiwgMTIpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbWl4UmdiLCByZ2JUb0NzcyB9IGZyb20gJy4vb3B0aWNzJztcbmltcG9ydCB0eXBlIHsgQXRtb3NwaGVyZVBhcmFtcywgUkdCLCBTa3lPcHRpY2FsU3RhdGUsIFRlcnJhaW5UeXBlLCBXb3JsZERlZiB9IGZyb20gJy4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgU3RhclBvaW50IHtcbiAgbng6IG51bWJlcjsgLy8gMC4uMVxuICBueTogbnVtYmVyOyAvLyAwLi4wLjYyXG4gIHNpemU6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbiAgdGludDogc3RyaW5nO1xufVxuXG5pbnRlcmZhY2UgRHVzdFBhcnRpY2xlIHtcbiAgbng6IG51bWJlcjtcbiAgbnk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBDbG91ZFB1ZmYge1xuICBueDogbnVtYmVyO1xuICBueTogbnVtYmVyO1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgb3BhY2l0eTogbnVtYmVyO1xufVxuXG4vKipcbiAqIFBhaW50ZXJseSAyRCBwbGFuZXRhcnktaG9yaXpvbiBwYW5vcmFtYSByZW5kZXJlci5cbiAqIERyYXdzIG11bHRpLXN0b3AgYXRtb3NwaGVyaWMgZ3JhZGllbnRzLCBzdGFyZmllbGQsIHJpbmdzL21vb25zLCBzb2xhciBkaXNjICsgTWllIGF1cmVvbGUsXG4gKiBkcmlmdGluZyBjbG91ZHMvZHVzdCwgYW5kIDEwIGN1c3RvbSBtdWx0aS1sYXllcmVkIHBsYW5ldGFyeSBob3Jpem9ucyB3aXRoIGxpdmUgcmltLWxpZ2h0aW5nLlxuICovXG5leHBvcnQgY2xhc3MgU2t5UmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgZ3JhaW5DYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcblxuICBwcml2YXRlIHN0YXJzOiBTdGFyUG9pbnRbXSA9IFtdO1xuICBwcml2YXRlIGR1c3Q6IER1c3RQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgY2xvdWRzOiBDbG91ZFB1ZmZbXSA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnLCB7IGFscGhhOiBmYWxzZSB9KTtcbiAgICBpZiAoIWN0eCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgaW5pdGlhbGl6ZSAyRCBjb250ZXh0IGZvciBza3kgY2FudmFzJyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY3R4O1xuICAgIHRoaXMuZ3JhaW5DYW52YXMgPSB0aGlzLmNyZWF0ZVBhaW50ZXJseUdyYWluVGV4dHVyZSgpO1xuICAgIHRoaXMuaW5pdEFtYmllbnRFbGVtZW50cygpO1xuICAgIHRoaXMucmVzaXplKCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVBhaW50ZXJseUdyYWluVGV4dHVyZSgpOiBIVE1MQ2FudmFzRWxlbWVudCB7XG4gICAgY29uc3QgYyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2NhbnZhcycpO1xuICAgIGMud2lkdGggPSAyNTY7XG4gICAgYy5oZWlnaHQgPSAyNTY7XG4gICAgY29uc3QgZyA9IGMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWcpIHJldHVybiBjO1xuICAgIC8vIFNvZnQgaG9yaXpvbnRhbCBwYWludGVybHkgYnJ1c2hzdHJva2VzICsgZmluZSBwYXBlciBncmFpblxuICAgIGcuY2xlYXJSZWN0KDAsIDAsIDI1NiwgMjU2KTtcbiAgICBsZXQgc2VlZCA9IDEzMzc7XG4gICAgY29uc3QgcmFuZCA9ICgpID0+IHtcbiAgICAgIHNlZWQgPSAoc2VlZCAqIDE2ODA3KSAlIDIxNDc0ODM2NDc7XG4gICAgICByZXR1cm4gKHNlZWQgLSAxKSAvIDIxNDc0ODM2NDY7XG4gICAgfTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQyMDsgaSsrKSB7XG4gICAgICBjb25zdCB4ID0gcmFuZCgpICogMjU2O1xuICAgICAgY29uc3QgeSA9IHJhbmQoKSAqIDI1NjtcbiAgICAgIGNvbnN0IHcgPSAxOCArIHJhbmQoKSAqIDU0O1xuICAgICAgY29uc3QgaCA9IDEuNSArIHJhbmQoKSAqIDMuNTtcbiAgICAgIGNvbnN0IGJyaWdodCA9IHJhbmQoKSA+IDAuNSA/IDI1NSA6IDA7XG4gICAgICBnLmZpbGxTdHlsZSA9IGByZ2JhKCR7YnJpZ2h0fSwke2JyaWdodH0sJHticmlnaHR9LCR7KDAuMDE1ICsgcmFuZCgpICogMC4wMjUpLnRvRml4ZWQoMyl9KWA7XG4gICAgICBnLmZpbGxSZWN0KHgsIHksIHcsIGgpO1xuICAgIH1cbiAgICByZXR1cm4gYztcbiAgfVxuXG4gIHByaXZhdGUgaW5pdEFtYmllbnRFbGVtZW50cygpOiB2b2lkIHtcbiAgICBsZXQgc2VlZCA9IDQyMDE7XG4gICAgY29uc3QgcmFuZCA9ICgpID0+IHtcbiAgICAgIHNlZWQgPSAoc2VlZCAqIDE2ODA3KSAlIDIxNDc0ODM2NDc7XG4gICAgICByZXR1cm4gKHNlZWQgLSAxKSAvIDIxNDc0ODM2NDY7XG4gICAgfTtcblxuICAgIGNvbnN0IHN0YXJUaW50cyA9IFsnI2ZmZmZmZicsICcjZGJlYWZlJywgJyNmZWYzYzcnLCAnI2UwZjJmZScsICcjZmRlNjhhJ107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNTA7IGkrKykge1xuICAgICAgdGhpcy5zdGFycy5wdXNoKHtcbiAgICAgICAgbng6IHJhbmQoKSxcbiAgICAgICAgbnk6IHJhbmQoKSAqIDAuNjIsXG4gICAgICAgIHNpemU6IDAuNyArIHJhbmQoKSAqIDEuOCxcbiAgICAgICAgcGhhc2U6IHJhbmQoKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICB0aW50OiBzdGFyVGludHNbTWF0aC5mbG9vcihyYW5kKCkgKiBzdGFyVGludHMubGVuZ3RoKV0sXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY1OyBpKyspIHtcbiAgICAgIHRoaXMuZHVzdC5wdXNoKHtcbiAgICAgICAgbng6IHJhbmQoKSxcbiAgICAgICAgbnk6IDAuMTUgKyByYW5kKCkgKiAwLjY1LFxuICAgICAgICB2eDogMC4wMDggKyByYW5kKCkgKiAwLjAyMixcbiAgICAgICAgdnk6IChyYW5kKCkgLSAwLjUpICogMC4wMDQsXG4gICAgICAgIHJhZGl1czogMSArIHJhbmQoKSAqIDIuNCxcbiAgICAgICAgYWxwaGE6IDAuMTUgKyByYW5kKCkgKiAwLjQ1LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNDsgaSsrKSB7XG4gICAgICB0aGlzLmNsb3Vkcy5wdXNoKHtcbiAgICAgICAgbng6IHJhbmQoKSxcbiAgICAgICAgbnk6IDAuMTQgKyByYW5kKCkgKiAwLjM2LFxuICAgICAgICB3OiAwLjE0ICsgcmFuZCgpICogMC4yNCxcbiAgICAgICAgaDogMC4wMjQgKyByYW5kKCkgKiAwLjA0MixcbiAgICAgICAgc3BlZWQ6IDAuMDAzICsgcmFuZCgpICogMC4wMDcsXG4gICAgICAgIG9wYWNpdHk6IDAuMTYgKyByYW5kKCkgKiAwLjI2LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgdGhpcy53aWR0aCA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQocmVjdC53aWR0aCB8fCB3aW5kb3cuaW5uZXJXaWR0aCkpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChyZWN0LmhlaWdodCB8fCB3aW5kb3cuaW5uZXJIZWlnaHQpKTtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKFxuICAgIHRpbWVTZWM6IG51bWJlcixcbiAgICBwYXJhbXM6IEF0bW9zcGhlcmVQYXJhbXMsXG4gICAgb3B0aWNzOiBTa3lPcHRpY2FsU3RhdGUsXG4gICAgd29ybGQ6IFdvcmxkRGVmLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCB3ID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5oZWlnaHQ7XG4gICAgY3R4LnNldFRyYW5zZm9ybSh0aGlzLmRwciwgMCwgMCwgdGhpcy5kcHIsIDAsIDApO1xuXG4gICAgLy8gSG9yaXpvbiBzaXRzIGNvbWZvcnRhYmx5IGFib3ZlIHRoZSBib3R0b20gY29uc29sZSBkb2NrXG4gICAgY29uc3QgaG9yaXpvblkgPSBoIDwgNDYwID8gaCAqIDAuNjQgOiBoICogMC42NjtcblxuICAgIC8vIDEuIE11bHRpLXN0b3AgUGFpbnRlcmx5IFNreSBHcmFkaWVudFxuICAgIGNvbnN0IHNreUdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgMCwgMCwgaG9yaXpvblkpO1xuICAgIHNreUdyYWQuYWRkQ29sb3JTdG9wKDAuMCwgcmdiVG9Dc3Mob3B0aWNzLnplbml0aCkpO1xuICAgIHNreUdyYWQuYWRkQ29sb3JTdG9wKDAuNDYsIHJnYlRvQ3NzKG9wdGljcy5taWRTa3kpKTtcbiAgICBza3lHcmFkLmFkZENvbG9yU3RvcCgwLjg0LCByZ2JUb0NzcyhtaXhSZ2Iob3B0aWNzLm1pZFNreSwgb3B0aWNzLmhvcml6b24sIDAuNzIpKSk7XG4gICAgc2t5R3JhZC5hZGRDb2xvclN0b3AoMS4wLCByZ2JUb0NzcyhvcHRpY3MuaG9yaXpvbikpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBza3lHcmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIDIuIFN0YXJzICh2aXNpYmxlIGluIHRoaW4gYXRtb3NwaGVyZXMgb3IgdHdpbGlnaHQpXG4gICAgaWYgKG9wdGljcy5zdGFyVmlzaWJpbGl0eSA+IDAuMDMpIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdGFycykge1xuICAgICAgICBjb25zdCB0d2lua2xlID0gMC42NSArIDAuMzUgKiBNYXRoLnNpbih0aW1lU2VjICogMi4yICsgcy5waGFzZSk7XG4gICAgICAgIGNvbnN0IHZlcnRpY2FsRmFkZSA9IE1hdGgubWF4KDAsIDEgLSBzLm55IC8gMC42Mik7XG4gICAgICAgIGNvbnN0IGFscGhhID0gb3B0aWNzLnN0YXJWaXNpYmlsaXR5ICogdHdpbmtsZSAqIHZlcnRpY2FsRmFkZTtcbiAgICAgICAgaWYgKGFscGhhIDw9IDAuMDIpIGNvbnRpbnVlO1xuICAgICAgICBjdHguZ2xvYmFsQWxwaGEgPSBhbHBoYTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IHMudGludDtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHMubnggKiB3LCBzLm55ICogaG9yaXpvblksIHMuc2l6ZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyAzLiBPcHRpb25hbCBQbGFuZXRhcnkgUmluZ3Mgb3IgQ29tcGFuaW9uIE1vb24gaW4gdXBwZXIgc2t5XG4gICAgaWYgKHdvcmxkLmhhc1JpbmdzKSB7XG4gICAgICB0aGlzLmRyYXdQbGFuZXRhcnlSaW5ncyhjdHgsIHcsIGhvcml6b25ZLCBvcHRpY3MpO1xuICAgIH1cbiAgICBpZiAod29ybGQuaGFzTW9vbnMpIHtcbiAgICAgIHRoaXMuZHJhd0NvbXBhbmlvbk1vb24oY3R4LCB3LCBob3Jpem9uWSwgb3B0aWNzKTtcbiAgICB9XG5cbiAgICAvLyA0LiBTdW4gUG9zaXRpb24gJiBTb2xhciBDb3JvbmEgKyBNaWUgRm9yd2FyZC1TY2F0dGVyaW5nIEF1cmVvbGVcbiAgICBjb25zdCBlbGV2Tm9ybSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIChwYXJhbXMuc29sYXJFbGV2YXRpb24gLSAxKSAvIDc5KSk7XG4gICAgY29uc3Qgc3VuWCA9IHcgKiAoMC4yOCArICgxIC0gZWxldk5vcm0pICogMC4yNCk7XG4gICAgY29uc3Qgc3VuWSA9IGhvcml6b25ZIC0gZWxldk5vcm0gKiAoaG9yaXpvblkgKiAwLjc0KSAtIDg7XG4gICAgdGhpcy5kcmF3U3VuQW5kQXVyZW9sZShjdHgsIHN1blgsIHN1blksIHcsIGgsIHBhcmFtcywgb3B0aWNzKTtcblxuICAgIC8vIDUuIFBhaW50ZXJseSBDbG91ZHMgLyBBdG1vc3BoZXJpYyBIYXplIEJhbmRzXG4gICAgdGhpcy5kcmF3Q2xvdWRzQW5kSGF6ZShjdHgsIHcsIGhvcml6b25ZLCB0aW1lU2VjLCBwYXJhbXMsIG9wdGljcywgd29ybGQpO1xuXG4gICAgLy8gNi4gU3VidGxlIFBhaW50ZXJseSBCcnVzaHdvcmsgR3JhaW4gT3ZlcmxheSBhY3Jvc3MgdGhlIHNreVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gMC4zODtcbiAgICBjb25zdCBwYXQgPSBjdHguY3JlYXRlUGF0dGVybih0aGlzLmdyYWluQ2FudmFzLCAncmVwZWF0Jyk7XG4gICAgaWYgKHBhdCkge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHBhdDtcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBob3Jpem9uWSk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyA3LiBXb3JsZC1zcGVjaWZpYyBNdWx0aS1MYXllcmVkIEhvcml6b24gTGFuZHNjYXBlICsgV2F0ZXIvSWNlL0xhdmEgRWZmZWN0c1xuICAgIHRoaXMuZHJhd1BsYW5ldGFyeUhvcml6b24oY3R4LCB3LCBoLCBob3Jpem9uWSwgc3VuWCwgdGltZVNlYywgcGFyYW1zLCBvcHRpY3MsIHdvcmxkKTtcblxuICAgIC8vIDguIERyaWZ0aW5nIEF0bW9zcGhlcmljIER1c3QgTW90ZXMgLyBWb2xjYW5pYyBFbWJlcnNcbiAgICBpZiAocGFyYW1zLmFlcm9zb2wgPiAyMikge1xuICAgICAgdGhpcy5kcmF3RHVzdE1vdGVzKGN0eCwgdywgaG9yaXpvblksIHRpbWVTZWMsIHBhcmFtcywgb3B0aWNzKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdQbGFuZXRhcnlSaW5ncyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB3OiBudW1iZXIsXG4gICAgaG9yaXpvblk6IG51bWJlcixcbiAgICBvcHRpY3M6IFNreU9wdGljYWxTdGF0ZSxcbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKHcgKiAwLjYyLCBob3Jpem9uWSAqIDEuMTUpO1xuICAgIGN0eC5yb3RhdGUoLTAuMjQpO1xuICAgIGNvbnN0IHJ4ID0gTWF0aC5tYXgodyAqIDAuNjUsIDQyMCk7XG4gICAgY29uc3QgcnkgPSBob3Jpem9uWSAqIDAuNjI7XG4gICAgY29uc3QgcmluZ0FscGhhID0gMC4xNCArIG9wdGljcy5zdGFyVmlzaWJpbGl0eSAqIDAuMTg7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gcmdiVG9Dc3MobWl4UmdiKG9wdGljcy5ob3Jpem9uLCB7IHI6IDIzNSwgZzogMjI1LCBiOiAyMTAgfSwgMC41KSwgcmluZ0FscGhhKTtcbiAgICBjdHgubGluZVdpZHRoID0gMTg7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5lbGxpcHNlKDAsIDAsIHJ4LCByeSwgMCwgTWF0aC5QSSwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5zdHJva2VTdHlsZSA9IHJnYlRvQ3NzKG1peFJnYihvcHRpY3MubWlkU2t5LCB7IHI6IDI1NSwgZzogMjQ1LCBiOiAyMzAgfSwgMC42KSwgcmluZ0FscGhhICogMC42NSk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDY7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5lbGxpcHNlKDAsIDAsIHJ4ICogMC45MiwgcnkgKiAwLjkyLCAwLCBNYXRoLlBJLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDb21wYW5pb25Nb29uKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHc6IG51bWJlcixcbiAgICBob3Jpem9uWTogbnVtYmVyLFxuICAgIG9wdGljczogU2t5T3B0aWNhbFN0YXRlLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBteCA9IHcgKiAwLjc4O1xuICAgIGNvbnN0IG15ID0gaG9yaXpvblkgKiAwLjI4O1xuICAgIGNvbnN0IHIgPSBNYXRoLm1pbih3LCBob3Jpem9uWSkgKiAwLjA0NTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuMzIgKyBvcHRpY3Muc3RhclZpc2liaWxpdHkgKiAwLjQ1O1xuICAgIGN0eC5maWxsU3R5bGUgPSByZ2JUb0NzcyhtaXhSZ2Iob3B0aWNzLnN0YXJsaWdodCwgeyByOiAyNDAsIGc6IDI0NSwgYjogMjU1IH0sIDAuNSkpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKG14LCBteSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgLy8gQ3Jlc2NlbnQgc2hhZG93XG4gICAgY3R4LmZpbGxTdHlsZSA9IHJnYlRvQ3NzKG9wdGljcy56ZW5pdGgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKG14ICsgciAqIDAuNDIsIG15IC0gciAqIDAuMTIsIHIgKiAwLjkyLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3VuQW5kQXVyZW9sZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBzdW5YOiBudW1iZXIsXG4gICAgc3VuWTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgcGFyYW1zOiBBdG1vc3BoZXJlUGFyYW1zLFxuICAgIG9wdGljczogU2t5T3B0aWNhbFN0YXRlLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBiYXNlUmFkaXVzID0gTWF0aC5tYXgoMTQsIE1hdGgubWluKHcsIGgpICogMC4wMzIpO1xuICAgIC8vIENvb2wgcmVkIGR3YXJmcyBhcHBlYXIgbGFyZ2VyIGluIGhhYml0YWJsZS16b25lIHNraWVzOyBob3Qgc3RhcnMgc21hbGxlciAmIGJyaWdodGVyXG4gICAgY29uc3Qgc2l6ZVNjYWxlID0gcGFyYW1zLnN0YXJUZW1wSyA8IDQwMDAgPyAxLjQ1IDogcGFyYW1zLnN0YXJUZW1wSyA+IDgwMDAgPyAwLjkgOiAxLjA1O1xuICAgIGNvbnN0IHN1blIgPSBiYXNlUmFkaXVzICogc2l6ZVNjYWxlO1xuICAgIGNvbnN0IGFlck5vcm0gPSBwYXJhbXMuYWVyb3NvbCAvIDEwMDtcbiAgICBjb25zdCBzdW5zZXRGYWN0b3IgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAoMjIgLSBwYXJhbXMuc29sYXJFbGV2YXRpb24pIC8gMjApKTtcblxuICAgIC8vIFdpZGUgYXRtb3NwaGVyaWMgTWllIGZvcndhcmQtc2NhdHRlcmluZyBhdXJlb2xlIChjcmVhdGVzIE1hcnMncyBibHVlIHN1bnNldCBoYWxvISlcbiAgICBjb25zdCBhdXJlb2xlUiA9IHN1blIgKiAoNS41ICsgYWVyTm9ybSAqIDUuNSArIHN1bnNldEZhY3RvciAqIDMuMCk7XG4gICAgY29uc3QgYXVyR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChzdW5YLCBzdW5ZLCBzdW5SICogMC41LCBzdW5YLCBzdW5ZLCBhdXJlb2xlUik7XG4gICAgY29uc3QgYXVyZW9sZVN0cmVuZ3RoID0gcGFyYW1zLmFlcm9zb2xUeXBlID09PSAnaXJvbl9kdXN0JyAmJiBzdW5zZXRGYWN0b3IgPiAwLjIgPyAwLjY4IDogMC40MiArIGFlck5vcm0gKiAwLjI0O1xuICAgIGF1ckdyYWQuYWRkQ29sb3JTdG9wKDAsIHJnYlRvQ3NzKG9wdGljcy5hdXJlb2xlLCBhdXJlb2xlU3RyZW5ndGgpKTtcbiAgICBhdXJHcmFkLmFkZENvbG9yU3RvcCgwLjM1LCByZ2JUb0NzcyhvcHRpY3MuYXVyZW9sZSwgYXVyZW9sZVN0cmVuZ3RoICogMC40OCkpO1xuICAgIGF1ckdyYWQuYWRkQ29sb3JTdG9wKDEsIHJnYlRvQ3NzKG9wdGljcy5hdXJlb2xlLCAwKSk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGF1ckdyYWQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoc3VuWCwgc3VuWSwgYXVyZW9sZVIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gSW5uZXIgc29sYXIgY29yb25hXG4gICAgY29uc3QgY29yb25hUiA9IHN1blIgKiAoMi4yICsgYWVyTm9ybSAqIDEuNik7XG4gICAgY29uc3QgY29yR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChzdW5YLCBzdW5ZLCBzdW5SICogMC4yNSwgc3VuWCwgc3VuWSwgY29yb25hUik7XG4gICAgY29yR3JhZC5hZGRDb2xvclN0b3AoMCwgcmdiVG9Dc3Mob3B0aWNzLnN1bkRpc2MsIDAuOTUpKTtcbiAgICBjb3JHcmFkLmFkZENvbG9yU3RvcCgwLjQ1LCByZ2JUb0NzcyhvcHRpY3MuYXVyZW9sZSwgMC41KSk7XG4gICAgY29yR3JhZC5hZGRDb2xvclN0b3AoMSwgcmdiVG9Dc3Mob3B0aWNzLmF1cmVvbGUsIDApKTtcbiAgICBjdHguZmlsbFN0eWxlID0gY29yR3JhZDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhzdW5YLCBzdW5ZLCBjb3JvbmFSLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIENyaXNwIHN1biBkaXNjIChzb2Z0ZW5lZCB3aGVuIHRoaWNrIHN1bGZ1cmljIGNsb3VkcyAvIHRob2xpbiBoYXplIGRpZmZ1c2UgaXQpXG4gICAgY29uc3QgZGlzY0FscGhhID1cbiAgICAgIHBhcmFtcy5hZXJvc29sVHlwZSA9PT0gJ3N1bGZ1cmljX2Nsb3VkJ1xuICAgICAgICA/IE1hdGgubWF4KDAuMTgsIDEgLSBhZXJOb3JtICogMC44KVxuICAgICAgICA6IHBhcmFtcy5hZXJvc29sVHlwZSA9PT0gJ3Rob2xpbl9oYXplJ1xuICAgICAgICAgID8gTWF0aC5tYXgoMC4zMiwgMSAtIGFlck5vcm0gKiAwLjYyKVxuICAgICAgICAgIDogMC45ODtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxBbHBoYSA9IGRpc2NBbHBoYTtcbiAgICBjdHguZmlsbFN0eWxlID0gcmdiVG9Dc3MobWl4UmdiKG9wdGljcy5zdW5EaXNjLCB7IHI6IDI1NSwgZzogMjU1LCBiOiAyNTUgfSwgMC4zNSkpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHN1blgsIHN1blksIHN1blIgKiAoMSArIGFlck5vcm0gKiAwLjI1KSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Nsb3Vkc0FuZEhhemUoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgdzogbnVtYmVyLFxuICAgIGhvcml6b25ZOiBudW1iZXIsXG4gICAgdGltZVNlYzogbnVtYmVyLFxuICAgIHBhcmFtczogQXRtb3NwaGVyZVBhcmFtcyxcbiAgICBvcHRpY3M6IFNreU9wdGljYWxTdGF0ZSxcbiAgICB3b3JsZDogV29ybGREZWYsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGFlck5vcm0gPSBwYXJhbXMuYWVyb3NvbCAvIDEwMDtcbiAgICBjb25zdCBjbG91ZFZpc2liaWxpdHkgPSBNYXRoLm1pbigxLCAwLjIgKyBhZXJOb3JtICogMC44NSk7XG4gICAgY29uc3QgY2xvdWRDb2xvciA9IG1peFJnYihvcHRpY3MuaG9yaXpvbiwgb3B0aWNzLmF1cmVvbGUsIDAuMzgpO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jbG91ZHMpIHtcbiAgICAgIGNvbnN0IHggPSAoKGMubnggKyB0aW1lU2VjICogYy5zcGVlZCkgJSAxLjM1IC0gMC4xNzUpICogdztcbiAgICAgIGNvbnN0IHkgPSBjLm55ICogaG9yaXpvblk7XG4gICAgICBjb25zdCBjdyA9IGMudyAqIHc7XG4gICAgICBjb25zdCBjaCA9IGMuaCAqIGhvcml6b25ZICogKHdvcmxkLnRlcnJhaW5UeXBlID09PSAnZ2FzX2dpYW50X2RlY2snID8gMS41IDogMS4wKTtcblxuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCh4LCB5LCBjaCAqIDAuMTUsIHgsIHksIGN3ICogMC41NSk7XG4gICAgICBjb25zdCBhbHBoYSA9IGMub3BhY2l0eSAqIGNsb3VkVmlzaWJpbGl0eSAqICgwLjU1ICsgYWVyTm9ybSAqIDAuNDUpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgcmdiVG9Dc3MoY2xvdWRDb2xvciwgYWxwaGEpKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsIHJnYlRvQ3NzKGNsb3VkQ29sb3IsIDApKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSh4LCB5LCBjdyAqIDAuNTUsIGNoICogMC41NSwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyBUaGljayBsb3dlciBob3Jpem9uIGF0bW9zcGhlcmljIGhhemUgdmVpbFxuICAgIGNvbnN0IGhhemVIID0gaG9yaXpvblkgKiAoMC4xOCArIGFlck5vcm0gKiAwLjI2KTtcbiAgICBjb25zdCBoYXplR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCBob3Jpem9uWSAtIGhhemVILCAwLCBob3Jpem9uWSArIDgpO1xuICAgIGhhemVHcmFkLmFkZENvbG9yU3RvcCgwLCByZ2JUb0NzcyhvcHRpY3MuaG9yaXpvbiwgMCkpO1xuICAgIGhhemVHcmFkLmFkZENvbG9yU3RvcCgxLCByZ2JUb0NzcyhvcHRpY3MuaG9yaXpvbiwgMC4yOCArIGFlck5vcm0gKiAwLjQ1KSk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGhhemVHcmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCBob3Jpem9uWSAtIGhhemVILCB3LCBoYXplSCArIDgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdQbGFuZXRhcnlIb3Jpem9uKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgaG9yaXpvblk6IG51bWJlcixcbiAgICBzdW5YOiBudW1iZXIsXG4gICAgdGltZVNlYzogbnVtYmVyLFxuICAgIHBhcmFtczogQXRtb3NwaGVyZVBhcmFtcyxcbiAgICBvcHRpY3M6IFNreU9wdGljYWxTdGF0ZSxcbiAgICB3b3JsZDogV29ybGREZWYsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGJhc2VUaW50OiBSR0IgPSB7XG4gICAgICByOiB3b3JsZC5zdXJmYWNlVGludFswXSxcbiAgICAgIGc6IHdvcmxkLnN1cmZhY2VUaW50WzFdLFxuICAgICAgYjogd29ybGQuc3VyZmFjZVRpbnRbMl0sXG4gICAgfTtcblxuICAgIC8vIEZhciBzaWxob3VldHRlIChzdHJvbmcgYWVyaWFsIHBlcnNwZWN0aXZlIGJsZW5kaW5nIGludG8gaG9yaXpvbiBza3kpXG4gICAgY29uc3QgZmFyQ29sb3IgPSBtaXhSZ2IoYmFzZVRpbnQsIG9wdGljcy5ob3Jpem9uLCAwLjU4KTtcbiAgICB0aGlzLmRyYXdSaWRnZUxheWVyKGN0eCwgdywgaCwgaG9yaXpvblkgLSA0LCA0Miwgd29ybGQudGVycmFpblR5cGUsIDAsIGZhckNvbG9yLCBvcHRpY3MuZ3JvdW5kUmltLCAwLjI4KTtcblxuICAgIC8vIE9wdGlvbmFsIHJlZmxlY3RpdmUgb2NlYW4gb3IgbWV0aGFuZSBsYWtlIGJhbmQgYmV0d2VlbiBmYXIgYW5kIG5lYXIgdGVycmFpblxuICAgIGlmICh3b3JsZC5oYXNXYXRlcikge1xuICAgICAgdGhpcy5kcmF3UmVmbGVjdGl2ZVdhdGVyKGN0eCwgdywgaCwgaG9yaXpvblksIHN1blgsIHRpbWVTZWMsIG9wdGljcywgd29ybGQpO1xuICAgIH1cblxuICAgIC8vIE1pZCBzaWxob3VldHRlXG4gICAgY29uc3QgbWlkQ29sb3IgPSBtaXhSZ2IoYmFzZVRpbnQsIG9wdGljcy5taWRTa3ksIDAuMjYpO1xuICAgIHRoaXMuZHJhd1JpZGdlTGF5ZXIoY3R4LCB3LCBoLCBob3Jpem9uWSArIDE0LCAzNCwgd29ybGQudGVycmFpblR5cGUsIDEsIG1pZENvbG9yLCBvcHRpY3MuZ3JvdW5kUmltLCAwLjQyKTtcblxuICAgIC8vIE5lYXIgZm9yZWdyb3VuZCBzaWxob3VldHRlIChkYXJrZXN0LCBjcmlzcGVzdCBwYWludGVybHkgYW5jaG9yKVxuICAgIGNvbnN0IG5lYXJDb2xvciA9IG1peFJnYihiYXNlVGludCwgeyByOiA4LCBnOiAxMCwgYjogMTYgfSwgMC41NSk7XG4gICAgdGhpcy5kcmF3UmlkZ2VMYXllcihjdHgsIHcsIGgsIGhvcml6b25ZICsgMzQsIDI4LCB3b3JsZC50ZXJyYWluVHlwZSwgMiwgbmVhckNvbG9yLCBvcHRpY3MuZ3JvdW5kUmltLCAwLjU1KTtcblxuICAgIC8vIFdvcmxkLXNwZWNpZmljIHNwZWNpYWwgc3VyZmFjZSBkZXRhaWxzXG4gICAgaWYgKHdvcmxkLnRlcnJhaW5UeXBlID09PSAndm9sY2FuaWNfY2FsZGVyYScpIHtcbiAgICAgIHRoaXMuZHJhd0xhdmFHbG93KGN0eCwgdywgaCwgaG9yaXpvblksIHRpbWVTZWMpO1xuICAgIH0gZWxzZSBpZiAod29ybGQudGVycmFpblR5cGUgPT09ICdtZXRoYW5lX2dleXNlcnMnKSB7XG4gICAgICB0aGlzLmRyYXdDcnlvR2V5c2VycyhjdHgsIHcsIGhvcml6b25ZLCB0aW1lU2VjLCBvcHRpY3MpO1xuICAgIH0gZWxzZSBpZiAod29ybGQudGVycmFpblR5cGUgPT09ICdnYXNfZ2lhbnRfZGVjaycpIHtcbiAgICAgIHRoaXMuZHJhd0Nsb3VkRGVja1N3aXJscyhjdHgsIHcsIGgsIGhvcml6b25ZLCB0aW1lU2VjLCBvcHRpY3MpO1xuICAgIH1cblxuICAgIC8vIEdyb3VuZCBmbG9vciBmaWxsIGJlbG93IG5lYXIgcmlkZ2VcbiAgICBjb25zdCBmbG9vckdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgaG9yaXpvblkgKyAzMiwgMCwgaCk7XG4gICAgZmxvb3JHcmFkLmFkZENvbG9yU3RvcCgwLCByZ2JUb0NzcyhuZWFyQ29sb3IsIDAuMikpO1xuICAgIGZsb29yR3JhZC5hZGRDb2xvclN0b3AoMC41LCByZ2JUb0NzcyhtaXhSZ2IobmVhckNvbG9yLCB7IHI6IDUsIGc6IDgsIGI6IDE0IH0sIDAuNyksIDAuOTQpKTtcbiAgICBmbG9vckdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMDYwOTEyJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGZsb29yR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgaG9yaXpvblkgKyAzNiwgdywgaCAtIGhvcml6b25ZKTtcblxuICAgIC8vIFN1YnRsZSBzdW5saWdodCByZWZsZWN0aW9uIGJvdW5jZSBvbiB0ZXJyYWluIG5lYXIgaG9yaXpvblxuICAgIGNvbnN0IGJvdW5jZUdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoc3VuWCwgaG9yaXpvblkgKyA4LCA4LCBzdW5YLCBob3Jpem9uWSArIDI0LCB3ICogMC4zNSk7XG4gICAgYm91bmNlR3JhZC5hZGRDb2xvclN0b3AoMCwgcmdiVG9Dc3Mob3B0aWNzLmF1cmVvbGUsIDAuMTQgKyAocGFyYW1zLmFlcm9zb2wgLyAxMDApICogMC4wOCkpO1xuICAgIGJvdW5jZUdyYWQuYWRkQ29sb3JTdG9wKDEsIHJnYlRvQ3NzKG9wdGljcy5hdXJlb2xlLCAwKSk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJvdW5jZUdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIGhvcml6b25ZIC0gNiwgdywgaCAtIGhvcml6b25ZICsgNik7XG4gIH1cblxuICBwcml2YXRlIGRyYXdSaWRnZUxheWVyKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgYmFzZVk6IG51bWJlcixcbiAgICBhbXA6IG51bWJlcixcbiAgICB0ZXJyYWluOiBUZXJyYWluVHlwZSxcbiAgICBsYXllcklkeDogbnVtYmVyLFxuICAgIGZpbGxDb2xvcjogUkdCLFxuICAgIHJpbUNvbG9yOiBSR0IsXG4gICAgcmltQWxwaGE6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcHMgPSA2NDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDAsIGgpO1xuXG4gICAgY29uc3QgcHRzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+ID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc3RlcHM7IGkrKykge1xuICAgICAgY29uc3QgdCA9IGkgLyBzdGVwcztcbiAgICAgIGNvbnN0IHggPSB0ICogdztcbiAgICAgIGNvbnN0IGR5ID0gdGhpcy5zYW1wbGVUZXJyYWluSGVpZ2h0KHQsIHRlcnJhaW4sIGxheWVySWR4KSAqIGFtcDtcbiAgICAgIGNvbnN0IHkgPSBiYXNlWSAtIGR5O1xuICAgICAgcHRzLnB1c2goeyB4LCB5IH0pO1xuICAgICAgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG5cbiAgICBjdHgubGluZVRvKHcsIGgpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gcmdiVG9Dc3MoZmlsbENvbG9yKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gUGFpbnRlcmx5IHN1bmxpdCByaW0gYWxvbmcgdGhlIHJpZGdlIGNyZXN0XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyhwdHNbaV0ueCwgcHRzW2ldLnkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHB0c1tpXS54LCBwdHNbaV0ueSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2VTdHlsZSA9IHJnYlRvQ3NzKHJpbUNvbG9yLCByaW1BbHBoYSk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IGxheWVySWR4ID09PSAyID8gMi4yIDogMS40O1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzYW1wbGVUZXJyYWluSGVpZ2h0KHQ6IG51bWJlciwgdGVycmFpbjogVGVycmFpblR5cGUsIGxheWVyOiBudW1iZXIpOiBudW1iZXIge1xuICAgIGNvbnN0IHAgPSBsYXllciAqIDIuMTcgKyAwLjU7XG4gICAgc3dpdGNoICh0ZXJyYWluKSB7XG4gICAgICBjYXNlICdlYXJ0aF9jb2FzdCc6IHtcbiAgICAgICAgLy8gQ29hc3RhbCBtb3VudGFpbiByYW5nZSBkaXBwaW5nIHRvIG9jZWFuIGluIGNlbnRlci1yaWdodFxuICAgICAgICBjb25zdCBiYXkgPSBNYXRoLmV4cCgtTWF0aC5wb3coKHQgLSAwLjU2KSAqIDQuMiwgMikpO1xuICAgICAgICBjb25zdCBwZWFrcyA9XG4gICAgICAgICAgMC41NSAqIE1hdGguc2luKHQgKiA5LjUgKyBwKSArXG4gICAgICAgICAgMC4zMiAqIE1hdGguc2luKHQgKiAyMSArIHAgKiAxLjcpICtcbiAgICAgICAgICAwLjIgKiBNYXRoLmNvcyh0ICogMzcgKyBwKTtcbiAgICAgICAgcmV0dXJuIE1hdGgubWF4KDAuMDIsIChwZWFrcyAqIDAuNSArIDAuNjUpICogKDEgLSBiYXkgKiAwLjgyKSk7XG4gICAgICB9XG4gICAgICBjYXNlICdtYXJzX2NyYXRlcnMnOiB7XG4gICAgICAgIC8vIEJyb2FkIE1hcnRpYW4gY3JhdGVyIHJpbXMgYW5kIGVyb2RlZCBtZXNhc1xuICAgICAgICBjb25zdCBjcmF0ZXIgPSBNYXRoLnNpbih0ICogMTEgKyBwKSAqIDAuNDUgKyBNYXRoLmNvcyh0ICogMjQgKyBwKSAqIDAuMjI7XG4gICAgICAgIGNvbnN0IHJpbSA9IE1hdGguZXhwKC1NYXRoLnBvdygodCAtIDAuMjggLSBsYXllciAqIDAuMTQpICogOSwgMikpICogMC44NTtcbiAgICAgICAgcmV0dXJuIE1hdGgubWF4KDAuMDUsIDAuNDUgKyBjcmF0ZXIgKiAwLjUgKyByaW0pO1xuICAgICAgfVxuICAgICAgY2FzZSAndGl0YW5fbGFrZXMnOiB7XG4gICAgICAgIC8vIFNvZnQgcm9sbGluZyBoeWRyb2NhcmJvbiBkdW5lcyBkaXBwaW5nIGludG8gZmxhdCBtZXRoYW5lIGxha2VzXG4gICAgICAgIGNvbnN0IGxha2UgPSBNYXRoLmV4cCgtTWF0aC5wb3coKHQgLSAwLjUyKSAqIDMuNiwgMikpO1xuICAgICAgICBjb25zdCBkdW5lcyA9IDAuNSArIDAuMzggKiBNYXRoLnNpbih0ICogOCArIHApICsgMC4xNSAqIE1hdGguc2luKHQgKiAxOSArIHApO1xuICAgICAgICByZXR1cm4gTWF0aC5tYXgoMC4wMSwgZHVuZXMgKiAoMSAtIGxha2UgKiAwLjkyKSk7XG4gICAgICB9XG4gICAgICBjYXNlICdyZWRfZHdhcmZfbWVzYXMnOiB7XG4gICAgICAgIC8vIFN0ZXBwZWQgZmxhdC10b3AgY2FueW9uIG1lc2FzXG4gICAgICAgIGNvbnN0IHJhdyA9IDAuNSArIDAuNDUgKiBNYXRoLnNpbih0ICogOC41ICsgcCkgKyAwLjIgKiBNYXRoLnNpbih0ICogMTcgKyBwKTtcbiAgICAgICAgcmV0dXJuIE1hdGgucm91bmQoTWF0aC5tYXgoMC4wNSwgcmF3KSAqIDQpIC8gNDtcbiAgICAgIH1cbiAgICAgIGNhc2UgJ3ZlbnVzX2Jhc2FsdCc6IHtcbiAgICAgICAgLy8gTG93IGphZ2dlZCB2b2xjYW5pYyBiYXNhbHQgc2hpZWxkc1xuICAgICAgICByZXR1cm4gTWF0aC5tYXgoXG4gICAgICAgICAgMC4wOCxcbiAgICAgICAgICAwLjQyICsgMC4zNSAqIE1hdGguc2luKHQgKiA3LjIgKyBwKSArIDAuMjUgKiBNYXRoLmFicyhNYXRoLnNpbih0ICogMTkgKyBwKSksXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgICBjYXNlICdvY2Vhbl9hcmNoaXBlbGFnbyc6IHtcbiAgICAgICAgLy8gTW9zdGx5IG9wZW4gb2NlYW4gd2l0aCBzaGFycCB2b2xjYW5pYyBpc2xhbmQgc3BpcmVzIGF0IHRoZSBzaWRlc1xuICAgICAgICBjb25zdCBpc2xhbmQxID0gTWF0aC5leHAoLU1hdGgucG93KCh0IC0gMC4xNikgKiAxMCwgMikpICogMS4xO1xuICAgICAgICBjb25zdCBpc2xhbmQyID0gTWF0aC5leHAoLU1hdGgucG93KCh0IC0gMC44NCkgKiA5LCAyKSkgKiAwLjk1O1xuICAgICAgICBjb25zdCByZWVmID0gTWF0aC5leHAoLU1hdGgucG93KCh0IC0gMC4zNiAtIGxheWVyICogMC4wOCkgKiAxNiwgMikpICogMC40O1xuICAgICAgICByZXR1cm4gTWF0aC5tYXgoMC4wMSwgaXNsYW5kMSArIGlzbGFuZDIgKyByZWVmKTtcbiAgICAgIH1cbiAgICAgIGNhc2UgJ2dhc19naWFudF9kZWNrJzoge1xuICAgICAgICAvLyBCaWxsb3dpbmcgbGF5ZXJlZCB1cHBlciBjbG91ZCB0b3BzXG4gICAgICAgIHJldHVybiBNYXRoLm1heChcbiAgICAgICAgICAwLjA1LFxuICAgICAgICAgIDAuMzggK1xuICAgICAgICAgICAgMC4zICogTWF0aC5zaW4odCAqIDEyICsgcCkgK1xuICAgICAgICAgICAgMC4yMiAqIE1hdGguc2luKHQgKiAyNSArIHAgKiAxLjMpICtcbiAgICAgICAgICAgIDAuMTIgKiBNYXRoLmNvcyh0ICogNDAgKyBwKSxcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICAgIGNhc2UgJ2ljZV9zcGlyZXMnOiB7XG4gICAgICAgIC8vIFJhem9yLXNoYXJwIGNyeXN0YWxsaW5lIGdsYWNpYWwgcGVha3NcbiAgICAgICAgY29uc3QgczEgPSBNYXRoLmFicyhNYXRoLnNpbih0ICogMTMgKyBwKSk7XG4gICAgICAgIGNvbnN0IHMyID0gTWF0aC5hYnMoTWF0aC5zaW4odCAqIDI5ICsgcCAqIDEuOSkpO1xuICAgICAgICByZXR1cm4gTWF0aC5tYXgoMC4wNSwgTWF0aC5wb3coczEsIDIuMikgKiAwLjk1ICsgTWF0aC5wb3coczIsIDMpICogMC41NSk7XG4gICAgICB9XG4gICAgICBjYXNlICdtZXRoYW5lX2dleXNlcnMnOiB7XG4gICAgICAgIC8vIEZyb3N0ZWQgdW5kdWxhdGluZyB0dW5kcmEgcmlkZ2VzXG4gICAgICAgIHJldHVybiBNYXRoLm1heCgwLjA2LCAwLjM1ICsgMC4yOCAqIE1hdGguc2luKHQgKiAxMCArIHApICsgMC4xOCAqIE1hdGguY29zKHQgKiAyMyArIHApKTtcbiAgICAgIH1cbiAgICAgIGNhc2UgJ3ZvbGNhbmljX2NhbGRlcmEnOiB7XG4gICAgICAgIC8vIEphZ2dlZCB0d2luIHZvbGNhbmljIGNvbmVzICYgY2FsZGVyYSBiYXNpblxuICAgICAgICBjb25zdCBjb25lMSA9IE1hdGguZXhwKC1NYXRoLnBvdygodCAtIDAuMjIpICogNy41LCAyKSkgKiAxLjI1O1xuICAgICAgICBjb25zdCBjb25lMiA9IE1hdGguZXhwKC1NYXRoLnBvdygodCAtIDAuNzgpICogOC4wLCAyKSkgKiAxLjE7XG4gICAgICAgIGNvbnN0IGNyYWcgPSAwLjIyICogTWF0aC5hYnMoTWF0aC5zaW4odCAqIDI2ICsgcCkpO1xuICAgICAgICByZXR1cm4gTWF0aC5tYXgoMC4wOCwgMC4yMiArIGNvbmUxICsgY29uZTIgKyBjcmFnKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdSZWZsZWN0aXZlV2F0ZXIoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICBob3Jpem9uWTogbnVtYmVyLFxuICAgIHN1blg6IG51bWJlcixcbiAgICB0aW1lU2VjOiBudW1iZXIsXG4gICAgb3B0aWNzOiBTa3lPcHRpY2FsU3RhdGUsXG4gICAgd29ybGQ6IFdvcmxkRGVmLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCB3YXRlclRvcCA9IGhvcml6b25ZIC0gMjtcbiAgICBjb25zdCB3YXRlckggPSBoIC0gd2F0ZXJUb3A7XG4gICAgY29uc3Qgd2F0ZXJHcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIHdhdGVyVG9wLCAwLCBoKTtcbiAgICBjb25zdCBzdXJmVGludDogUkdCID1cbiAgICAgIHdvcmxkLmlkID09PSAndGl0YW4nXG4gICAgICAgID8gbWl4UmdiKG9wdGljcy5ob3Jpem9uLCB7IHI6IDc4LCBnOiAzOCwgYjogMTQgfSwgMC40NSlcbiAgICAgICAgOiBtaXhSZ2Iob3B0aWNzLmhvcml6b24sIG9wdGljcy56ZW5pdGgsIDAuNDUpO1xuICAgIHdhdGVyR3JhZC5hZGRDb2xvclN0b3AoMCwgcmdiVG9Dc3MobWl4UmdiKG9wdGljcy5ob3Jpem9uLCBzdXJmVGludCwgMC4zNSksIDAuOTIpKTtcbiAgICB3YXRlckdyYWQuYWRkQ29sb3JTdG9wKDAuNSwgcmdiVG9Dc3MobWl4UmdiKHN1cmZUaW50LCB7IHI6IDEwLCBnOiAyMCwgYjogMzYgfSwgMC41NSksIDAuOTYpKTtcbiAgICB3YXRlckdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMDUwYTE0Jyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHdhdGVyR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgd2F0ZXJUb3AsIHcsIHdhdGVySCk7XG5cbiAgICAvLyBTaGltbWVyaW5nIHN1biByZWZsZWN0aW9uIHJpYmJvbnNcbiAgICBjdHguc2F2ZSgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTg7IGkrKykge1xuICAgICAgY29uc3QgZiA9IGkgLyAxODtcbiAgICAgIGNvbnN0IHkgPSB3YXRlclRvcCArIDUgKyBmICogKHdhdGVySCAqIDAuNDUpO1xuICAgICAgY29uc3Qgc2hpbW1lclcgPSAoMTggKyBmICogOTUpICogKDAuNzUgKyAwLjI1ICogTWF0aC5zaW4odGltZVNlYyAqIDMuMSArIGkgKiAxLjcpKTtcbiAgICAgIGNvbnN0IGRyaWZ0ID0gTWF0aC5zaW4odGltZVNlYyAqIDIuMCArIGkgKiAyLjMpICogKDQgKyBmICogMTIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHJnYlRvQ3NzKG9wdGljcy5hdXJlb2xlLCAoMSAtIGYpICogMC41NSk7XG4gICAgICBjdHguZmlsbFJlY3Qoc3VuWCAtIHNoaW1tZXJXICogMC41ICsgZHJpZnQsIHksIHNoaW1tZXJXLCAyICsgZiAqIDIpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TGF2YUdsb3coXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICBob3Jpem9uWTogbnVtYmVyLFxuICAgIHRpbWVTZWM6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjb25zdCBwdWxzZSA9IDAuNjUgKyAwLjM1ICogTWF0aC5zaW4odGltZVNlYyAqIDIuNCk7XG4gICAgY29uc3QgZmlzc3VyZXMgPSBbMC4yMiwgMC41MiwgMC43OF07XG4gICAgZm9yIChjb25zdCBmeCBvZiBmaXNzdXJlcykge1xuICAgICAgY29uc3QgZ3ggPSB3ICogZng7XG4gICAgICBjb25zdCBneSA9IGhvcml6b25ZICsgMzg7XG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGd4LCBneSwgMiwgZ3gsIGd5LCA5MCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgyNTUsIDExNSwgMjUsICR7KDAuNTUgKiBwdWxzZSkudG9GaXhlZCgzKX0pYCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjUsIGByZ2JhKDIyMCwgMzgsIDM4LCAkeygwLjIyICogcHVsc2UpLnRvRml4ZWQoMyl9KWApO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjIwLCAzOCwgMzgsIDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5maWxsUmVjdChneCAtIDk1LCBneSAtIDYwLCAxOTAsIGggLSBneSArIDYwKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NyeW9HZXlzZXJzKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHc6IG51bWJlcixcbiAgICBob3Jpem9uWTogbnVtYmVyLFxuICAgIHRpbWVTZWM6IG51bWJlcixcbiAgICBvcHRpY3M6IFNreU9wdGljYWxTdGF0ZSxcbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjb25zdCB2ZW50cyA9IFswLjM0LCAwLjY4XTtcbiAgICBmb3IgKGxldCBpZHggPSAwOyBpZHggPCB2ZW50cy5sZW5ndGg7IGlkeCsrKSB7XG4gICAgICBjb25zdCB2eCA9IHcgKiB2ZW50c1tpZHhdO1xuICAgICAgY29uc3QgdnkgPSBob3Jpem9uWSArIDEyO1xuICAgICAgY29uc3QgcGx1bWVIID0gNDggKyAxNCAqIE1hdGguc2luKHRpbWVTZWMgKiAxLjYgKyBpZHggKiAyLjEpO1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCh2eCwgdnksIHZ4ICsgMTYsIHZ5IC0gcGx1bWVIKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIHJnYlRvQ3NzKG1peFJnYihvcHRpY3MuaG9yaXpvbiwgeyByOiAyMTAsIGc6IDI1NSwgYjogMjUwIH0sIDAuNSksIDAuMzUpKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsIHJnYlRvQ3NzKG9wdGljcy5ob3Jpem9uLCAwKSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8odnggLSA1LCB2eSk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh2eCArIDYsIHZ5IC0gcGx1bWVIICogMC41LCB2eCArIDIyLCB2eSAtIHBsdW1lSCk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh2eCAtIDEwLCB2eSAtIHBsdW1lSCAqIDAuNSwgdnggKyA1LCB2eSk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q2xvdWREZWNrU3dpcmxzKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgaG9yaXpvblk6IG51bWJlcixcbiAgICB0aW1lU2VjOiBudW1iZXIsXG4gICAgb3B0aWNzOiBTa3lPcHRpY2FsU3RhdGUsXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIGNvbnN0IHkgPSBob3Jpem9uWSArIDI2ICsgaSAqIDE4O1xuICAgICAgY29uc3Qgb2Zmc2V0ID0gKCh0aW1lU2VjICogKDEwICsgaSAqIDMpKSAlICh3ICsgMjAwKSkgLSAxMDA7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSByZ2JUb0NzcyhtaXhSZ2Iob3B0aWNzLmF1cmVvbGUsIG9wdGljcy5taWRTa3ksIDAuNCksIDAuMTYpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKG9mZnNldCAtIDEyMCwgeSk7XG4gICAgICBjdHguYmV6aWVyQ3VydmVUbyhvZmZzZXQgLSA0MCwgeSAtIDgsIG9mZnNldCArIDQwLCB5ICsgOCwgb2Zmc2V0ICsgMTQwLCB5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0R1c3RNb3RlcyhcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB3OiBudW1iZXIsXG4gICAgaG9yaXpvblk6IG51bWJlcixcbiAgICB0aW1lU2VjOiBudW1iZXIsXG4gICAgcGFyYW1zOiBBdG1vc3BoZXJlUGFyYW1zLFxuICAgIG9wdGljczogU2t5T3B0aWNhbFN0YXRlLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBpbnRlbnNpdHkgPSBNYXRoLm1heCgwLCAocGFyYW1zLmFlcm9zb2wgLSAyMikgLyA3OCk7XG4gICAgY29uc3QgbW90ZUNvbG9yID0gbWl4UmdiKG9wdGljcy5hdXJlb2xlLCBvcHRpY3MuaG9yaXpvbiwgMC40NSk7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy5kdXN0KSB7XG4gICAgICBjb25zdCB4ID0gKChkLm54ICsgdGltZVNlYyAqIGQudngpICUgMSkgKiB3O1xuICAgICAgY29uc3QgeSA9ICgoZC5ueSArIE1hdGguc2luKHRpbWVTZWMgKiAwLjggKyBkLm54ICogMTApICogMC4wMTUgKyAxKSAlIDAuOTIpICogaG9yaXpvblk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBkLmFscGhhICogaW50ZW5zaXR5ICogMC42NTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSByZ2JUb0Nzcyhtb3RlQ29sb3IpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyh4LCB5LCBkLnJhZGl1cywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQ29uY2VwdERlZiwgV29ybGREZWYgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRTOiBSZWNvcmQ8c3RyaW5nLCBDb25jZXB0RGVmPiA9IHtcbiAgcmF5bGVpZ2g6IHtcbiAgICBpZDogJ3JheWxlaWdoJyxcbiAgICB0aXRsZTogJ1JheWxlaWdoIFNjYXR0ZXJpbmcnLFxuICAgIHNob3J0VGFnOiAnV2h5IFNraWVzIFR1cm4gQmx1ZScsXG4gICAgcGxhaW5FbmdsaXNoOlxuICAgICAgJ1RpbnkgZ2FzIG1vbGVjdWxlcyBsaWtlIG5pdHJvZ2VuIGFuZCBveHlnZW4gYm91bmNlIHNob3J0IGJsdWUgbGlnaHQgd2F2ZXMgaW4gZXZlcnkgZGlyZWN0aW9uIG11Y2ggbW9yZSBzdHJvbmdseSB0aGFuIGxvbmcgcmVkIHdhdmVzLicsXG4gICAgaG93SXRXb3JrczpcbiAgICAgICdTdW5saWdodCBjb250YWlucyBldmVyeSByYWluYm93IGNvbG9yIG1peGVkIHRvZ2V0aGVyLiBCZWNhdXNlIGJsdWUgd2F2ZXMgYXJlIHNob3J0ZXIgYW5kIGNob3BwaWVyICh+NDUwIG5tKSwgdGhleSBjb2xsaWRlIHdpdGggYWlyIG1vbGVjdWxlcyBhYm91dCA0IHRvIDYgdGltZXMgbW9yZSBvZnRlbiB0aGFuIHJlZCB3YXZlcyAofjY1MCBubSksIGZpbGxpbmcgdGhlIGRheXRpbWUgc2t5IHdpdGggYmx1ZSBsaWdodC4nLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6XG4gICAgICAnT24gRWFydGgsIG91ciBuaXRyb2dlbi1veHlnZW4gYWlyIHNjYXR0ZXJzIGJsdWUgc3VubGlnaHQgb3ZlcmhlYWQgd2hpbGUgbGV0dGluZyBsb25nZXIgeWVsbG93IGFuZCByZWQgcmF5cyBzaGluZSBzdHJhaWdodCBkb3duIGZyb20gdGhlIFN1bi4nLFxuICB9LFxuICBibGFja2JvZHk6IHtcbiAgICBpZDogJ2JsYWNrYm9keScsXG4gICAgdGl0bGU6ICdTdGFybGlnaHQgJiBCbGFja2JvZHkgQ29sb3InLFxuICAgIHNob3J0VGFnOiAnU3RhcnMgQ29tZSBpbiBDb2xvcnMnLFxuICAgIHBsYWluRW5nbGlzaDpcbiAgICAgICdBIHN0YXJcdTIwMTlzIHN1cmZhY2UgdGVtcGVyYXR1cmUgc2V0cyBpdHMgY29sb3IgXHUyMDE0IGNvb2xlciBzdGFycyBnbG93IHdhcm0gcmVkLW9yYW5nZSwgbWVkaXVtIHN0YXJzIGdsb3cgd2hpdGUsIGFuZCBzdXBlci1ob3Qgc3RhcnMgYmxhemUgYmx1ZS13aGl0ZS4nLFxuICAgIGhvd0l0V29ya3M6XG4gICAgICAnSnVzdCBsaWtlIGEgbWV0YWwgcG9rZXIgaGVhdGluZyB1cCBmcm9tIGdsb3dpbmcgcmVkIHRvIHdoaXRlLWhvdCwgc3RhcnMgZW1pdCBsaWdodCBiYXNlZCBvbiB0ZW1wZXJhdHVyZSAobWVhc3VyZWQgaW4gS2VsdmluKS4gQ29vbCBSZWQgRHdhcmZzICh+MywyMDAgSykgZW1pdCB2ZXJ5IGxpdHRsZSBibHVlIGxpZ2h0LCBzbyBldmVuIGFuIEVhcnRoLWxpa2UgYXRtb3NwaGVyZSBhcm91bmQgb25lIGxvb2tzIHdhcm0gY29wcGVyLXBlYWNoIScsXG4gICAgcmVhbFdvcmxkRXhhbXBsZTpcbiAgICAgICdPdXIgU3VuIGlzIGEgNSw3NzggSyBHLXN0YXIgKHdoaXRlIGxpZ2h0KS4gUHJveGltYSBDZW50YXVyaSBpcyBhIH4zLDA0MCBLIFJlZCBEd2FyZiwgd2hpbGUgUmlnZWwgaXMgYSBibGlzdGVyaW5nIDExLDAwMCsgSyBCbHVlIFN1cGVyZ2lhbnQuJyxcbiAgfSxcbiAgYWVyb3NvbF9taWU6IHtcbiAgICBpZDogJ2Flcm9zb2xfbWllJyxcbiAgICB0aXRsZTogJ0R1c3QsIEhhemUgJiBNaWUgU2NhdHRlcmluZycsXG4gICAgc2hvcnRUYWc6ICdQYXJ0aWNsZXMgUGFpbnQgdGhlIFNreScsXG4gICAgcGxhaW5FbmdsaXNoOlxuICAgICAgJ0xhcmdlciBmbG9hdGluZyBwYXJ0aWNsZXMgXHUyMDE0IGxpa2UgaXJvbiBkdXN0LCB2b2xjYW5pYyBhc2gsIG9yIHRoaWNrIGNsb3VkcyBcdTIwMTQgc2NhdHRlciBsaWdodCBkaWZmZXJlbnRseSB0aGFuIGdhcyBtb2xlY3VsZXMsIG9mdGVuIHR1cm5pbmcgc2tpZXMgYnV0dGVyc2NvdGNoLCBvcmFuZ2UsIG9yIHNtb2t5LicsXG4gICAgaG93SXRXb3JrczpcbiAgICAgICdXaGVuIHBhcnRpY2xlcyBhcmUgcm91Z2hseSB0aGUgc2l6ZSBvZiBsaWdodCB3YXZlcyBvciBiaWdnZXIsIE1pZSBzY2F0dGVyaW5nIHRha2VzIG92ZXIuIE9uIE1hcnMsIGZpbmUgaXJvbi1veGlkZSBkdXN0IGFic29yYnMgYmx1ZSBsaWdodCBhY3Jvc3MgbW9zdCBvZiB0aGUgc2t5IChjcmVhdGluZyBhIGJ1dHRlcnNjb3RjaCBkYXl0aW1lKSwgd2hpbGUgZm9yd2FyZC1zY2F0dGVyaW5nIGJsdWUgbGlnaHQgcmlnaHQgYXJvdW5kIHRoZSBzZXR0aW5nIFN1biEnLFxuICAgIHJlYWxXb3JsZEV4YW1wbGU6XG4gICAgICAnTkFTQVx1MjAxOXMgQ3VyaW9zaXR5IGFuZCBQZXJzZXZlcmFuY2Ugcm92ZXJzIGNhcHR1cmVkIHJlYWwgcGhvdG9ncmFwaHMgb2YgTWFyc1x1MjAxOXMgYnV0dGVyc2NvdGNoIGRheXRpbWUgc2t5IGFuZCBpdHMgZWVyaWUgYmx1ZSBzdW5zZXQgaGFsby4nLFxuICB9LFxuICBwYXRoX2xlbmd0aDoge1xuICAgIGlkOiAncGF0aF9sZW5ndGgnLFxuICAgIHRpdGxlOiAnT3B0aWNhbCBQYXRoIExlbmd0aCBhdCBTdW5zZXQnLFxuICAgIHNob3J0VGFnOiAnV2h5IFN1bnNldHMgQ2hhbmdlIENvbG9yJyxcbiAgICBwbGFpbkVuZ2xpc2g6XG4gICAgICAnV2hlbiB0aGUgU3VuIHNpdHMgbG93IG5lYXIgdGhlIGhvcml6b24sIGl0cyBsaWdodCB0cmF2ZWxzIHRocm91Z2ggbXVjaCBtb3JlIGF0bW9zcGhlcmUgdG8gcmVhY2ggeW91ciBleWVzLCBmaWx0ZXJpbmcgb3V0IGNvbG9ycyBhbG9uZyB0aGUgd2F5LicsXG4gICAgaG93SXRXb3JrczpcbiAgICAgICdBdCBub29uLCBzdGFybGlnaHQgdGFrZXMgYSBzaG9ydCB2ZXJ0aWNhbCBwYXRoIChBaXJtYXNzIH4xXHUwMEQ3KS4gQXQgc3Vuc2V0LCBsaWdodCBzbGljZXMgc2lkZXdheXMgdGhyb3VnaCAxMFx1MDBENyBtb3JlIGFpciEgT24gRWFydGgsIGFsbW9zdCBhbGwgYmx1ZSBsaWdodCBzY2F0dGVycyBhd2F5IGJlZm9yZSByZWFjaGluZyB5b3UsIGxlYXZpbmcgcmljaCBjcmltc29uLCBvcmFuZ2UsIGFuZCBnb2xkLicsXG4gICAgcmVhbFdvcmxkRXhhbXBsZTpcbiAgICAgICdVc2UgdGhlIERheXRpbWUgLyBTdW5zZXQgdG9nZ2xlIG9uIGV2ZXJ5IHdvcmxkIFx1MjAxNCBub3RpY2UgaG93IEVhcnRoIGZsaXBzIGZyb20gYmx1ZSB0byBjcmltc29uLWdvbGQsIHdoaWxlIE1hcnMgZmxpcHMgZnJvbSBidXR0ZXJzY290Y2ggdG8gYW4gZWVyaWUgYmx1ZSBoYWxvIScsXG4gIH0sXG4gIHRob2xpbl9oYXplOiB7XG4gICAgaWQ6ICd0aG9saW5faGF6ZScsXG4gICAgdGl0bGU6ICdPcmdhbmljIFRob2xpbiBIYXplJyxcbiAgICBzaG9ydFRhZzogJ1RpdGFuXHUyMDE5cyBPcmFuZ2UgRm9nJyxcbiAgICBwbGFpbkVuZ2xpc2g6XG4gICAgICAnU3VubGlnaHQgYnJlYWtpbmcgYXBhcnQgbWV0aGFuZSBhbmQgbml0cm9nZW4gaGlnaCBpbiBhIGNvbGQgbW9vblx1MjAxOXMgc2t5IGNyZWF0ZXMgZ29sZGVuLW9yYW5nZSBvcmdhbmljIHNtb2cgY2FsbGVkIHRob2xpbnMuJyxcbiAgICBob3dJdFdvcmtzOlxuICAgICAgJ1Rob2xpbiBwYXJ0aWNsZXMgYWJzb3JiIGJsdWUgYW5kIHZpb2xldCB3YXZlbGVuZ3RocyBjb21wbGV0ZWx5IHdoaWxlIHNjYXR0ZXJpbmcgcmljaCB0YW5nZXJpbmUgYW5kIGFtYmVyIGxpZ2h0LiBUaGUgaGF6ZSBpcyBzbyB0aGljayB0aGF0IHRoZSBTdW4gbG9va3MgbGlrZSBhIHNvZnQgZ2xvd2luZyBzbXVkZ2UuJyxcbiAgICByZWFsV29ybGRFeGFtcGxlOlxuICAgICAgJ1NhdHVyblx1MjAxOXMgbGFyZ2VzdCBtb29uLCBUaXRhbiwgaXMgd3JhcHBlZCBpbiBhIGRlZXAgb3JhbmdlIHRob2xpbiBoYXplIHRoYXQgaGlkZXMgaXRzIGxpcXVpZCBtZXRoYW5lIGxha2VzIGZyb20gc3BhY2UuJyxcbiAgfSxcbiAgYWJzb3JwdGlvbjoge1xuICAgIGlkOiAnYWJzb3JwdGlvbicsXG4gICAgdGl0bGU6ICdBdG1vc3BoZXJpYyBHYXMgQWJzb3JwdGlvbicsXG4gICAgc2hvcnRUYWc6ICdHYXNlcyBBY3QgTGlrZSBDb2xvciBGaWx0ZXJzJyxcbiAgICBwbGFpbkVuZ2xpc2g6XG4gICAgICAnU29tZSBhbGllbiBnYXNlcyBhY3QgbGlrZSB0aW50ZWQgc3VuZ2xhc3Nlcywgc29ha2luZyB1cCBzcGVjaWZpYyBjb2xvcnMgb2Ygc3RhcmxpZ2h0IGFuZCBsZWF2aW5nIGV4b3RpYyBtYWdlbnRhLCB0ZWFsLCBvciBvY2hyZSBza2llcyBiZWhpbmQuJyxcbiAgICBob3dJdFdvcmtzOlxuICAgICAgJ01ldGhhbmUgZ2FzIHN0cm9uZ2x5IGFic29yYnMgcmVkIGxpZ2h0LCBsZWF2aW5nIG91dGVyLXN5c3RlbSB3b3JsZHMgZ2xvd2luZyB0ZWFsLWVtZXJhbGQuIE9uIHVsdHJhLWhvdCBnYXMgZ2lhbnRzLCBnbG93aW5nIHNvZGl1bSB2YXBvciBhYnNvcmJzIHllbGxvdy1vcmFuZ2UgbGlnaHQsIHR1cm5pbmcgdGhlIHNreSBkZWVwIGluZGlnby1tYWdlbnRhLicsXG4gICAgcmVhbFdvcmxkRXhhbXBsZTpcbiAgICAgICdBc3Ryb25vbWVycyB1c2Ugc3BhY2UgdGVsZXNjb3BlcyB0byBzdHVkeSB3aGljaCB3YXZlbGVuZ3RocyBhbiBleG9wbGFuZXRcdTIwMTlzIGF0bW9zcGhlcmUgYWJzb3JicywgcmV2ZWFsaW5nIHdoYXQgaXRzIGFsaWVuIHNreSBpcyBtYWRlIG9mIScsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgV09STERTOiBXb3JsZERlZltdID0gW1xuICB7XG4gICAgaWQ6ICdlYXJ0aCcsXG4gICAgaW5kZXg6IDAsXG4gICAgbmFtZTogJ0VhcnRoJyxcbiAgICBzdWJ0aXRsZTogJ05pdHJvZ2VuLU94eWdlbiBcdTIwMjIgRy1TdGFyJyxcbiAgICBzdGFyQ2xhc3M6ICc1LDc3OCBLIEctU3RhcicsXG4gICAgYXRtb3NwaGVyZVN1bW1hcnk6ICdCYWxhbmNlZCBOXHUyMDgyL09cdTIwODIgYWlyLCBsb3cgZHVzdCcsXG4gICAgdGVycmFpblR5cGU6ICdlYXJ0aF9jb2FzdCcsXG4gICAgYWVyb3NvbFR5cGU6ICdjbGVhcicsXG4gICAgdGFyZ2V0OiB7IHN0YXJUZW1wSzogNTc4MCwgcmF5bGVpZ2g6IDYyLCBhZXJvc29sOiAxNCB9LFxuICAgIHN0YXJ0UGFyYW1zOiB7IHN0YXJUZW1wSzogNDIwMCwgcmF5bGVpZ2g6IDI4LCBhZXJvc29sOiAzNiB9LFxuICAgIHVubG9ja0NvbmNlcHRJZDogJ3JheWxlaWdoJyxcbiAgICBkYXlEZXNjcmlwdGlvbjogJ0NyaXNwIGF6dXJlLWJsdWUgZGF5dGltZSBza3kgZnJvbSBzdHJvbmcgUmF5bGVpZ2ggc2NhdHRlcmluZyBvZiB3aGl0ZSBzdW5saWdodC4nLFxuICAgIHN1bnNldERlc2NyaXB0aW9uOiAnQ3JpbXNvbi1nb2xkIHN1bnNldCBhcyBsb25nLXBhdGggYWlyIHNjYXR0ZXJzIGF3YXkgYmx1ZSBsaWdodCBuZWFyIHRoZSBob3Jpem9uLicsXG4gICAgcmVhbFdvcmxkRmFjdDpcbiAgICAgICdFYXJ0aFx1MjAxOXMgYXRtb3NwaGVyZSBpcyA3OCUgbml0cm9nZW4gYW5kIDIxJSBveHlnZW4gXHUyMDE0IHRpbnkgbW9sZWN1bGVzIHRoYXQgc2NhdHRlciBzaG9ydCBibHVlIHdhdmVzICh+NDUwIG5tKSBhY3Jvc3MgdGhlIHdob2xlIGRvbWUgb2YgdGhlIHNreS4nLFxuICAgIGhhc1dhdGVyOiB0cnVlLFxuICAgIGhhc01vb25zOiB0cnVlLFxuICAgIHN1cmZhY2VUaW50OiBbMjIsIDM2LCA0OF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ21hcnMnLFxuICAgIGluZGV4OiAxLFxuICAgIG5hbWU6ICdNYXJzJyxcbiAgICBzdWJ0aXRsZTogJ1RoaW4gQ09cdTIwODIgKyBJcm9uIER1c3QgXHUyMDIyIEctU3RhcicsXG4gICAgc3RhckNsYXNzOiAnNSw3NzggSyBHLVN0YXInLFxuICAgIGF0bW9zcGhlcmVTdW1tYXJ5OiAnVmVyeSB0aGluIGdhcywgaGVhdnkgZmluZSBpcm9uLW94aWRlIGR1c3QnLFxuICAgIHRlcnJhaW5UeXBlOiAnbWFyc19jcmF0ZXJzJyxcbiAgICBhZXJvc29sVHlwZTogJ2lyb25fZHVzdCcsXG4gICAgdGFyZ2V0OiB7IHN0YXJUZW1wSzogNTc4MCwgcmF5bGVpZ2g6IDEyLCBhZXJvc29sOiA2OCB9LFxuICAgIHN0YXJ0UGFyYW1zOiB7IHN0YXJUZW1wSzogNTc4MCwgcmF5bGVpZ2g6IDU1LCBhZXJvc29sOiAxNSB9LFxuICAgIHVubG9ja0NvbmNlcHRJZDogJ2Flcm9zb2xfbWllJyxcbiAgICBkYXlEZXNjcmlwdGlvbjogJ1dhcm0gYnV0dGVyc2NvdGNoLXRhbiBkYXl0aW1lIHNreSBwYWludGVkIGJ5IHN1c3BlbmRlZCBydXN0LWNvbG9yZWQgaXJvbiBkdXN0LicsXG4gICAgc3Vuc2V0RGVzY3JpcHRpb246ICdFZXJpZSBzdGVlbC1ibHVlIHN1bnNldCBnbG93IGFyb3VuZCB0aGUgbG93IFN1biBjYXVzZWQgYnkgZm9yd2FyZCBNaWUgc2NhdHRlcmluZy4nLFxuICAgIHJlYWxXb3JsZEZhY3Q6XG4gICAgICAnTWFycyBoYXMgbGVzcyB0aGFuIDElIG9mIEVhcnRoXHUyMDE5cyBhaXIgcHJlc3N1cmUsIHNvIGZpbmUgaXJvbi1veGlkZSBkdXN0IGRvbWluYXRlcyBpdHMgc2t5IFx1MjAxNCByZXZlcnNpbmcgRWFydGhcdTIwMTlzIHBhdHRlcm4gd2l0aCBhIHdhcm0gZGF5IGFuZCBhIGJsdWUgc3Vuc2V0IScsXG4gICAgc3VyZmFjZVRpbnQ6IFs3MiwgMzQsIDI0XSxcbiAgfSxcbiAge1xuICAgIGlkOiAndGl0YW4nLFxuICAgIGluZGV4OiAyLFxuICAgIG5hbWU6ICdUaXRhbicsXG4gICAgc3VidGl0bGU6ICdUaGljayBOXHUyMDgyICsgT3JhbmdlIFRob2xpbnMgXHUyMDIyIEctU3RhcicsXG4gICAgc3RhckNsYXNzOiAnNSw3NzggSyBHLVN0YXInLFxuICAgIGF0bW9zcGhlcmVTdW1tYXJ5OiAnRGVuc2Ugbml0cm9nZW4gKyB0aGljayB0YW5nZXJpbmUgdGhvbGluIHNtb2cnLFxuICAgIHRlcnJhaW5UeXBlOiAndGl0YW5fbGFrZXMnLFxuICAgIGFlcm9zb2xUeXBlOiAndGhvbGluX2hhemUnLFxuICAgIHRhcmdldDogeyBzdGFyVGVtcEs6IDU3ODAsIHJheWxlaWdoOiA3OCwgYWVyb3NvbDogOTAgfSxcbiAgICBzdGFydFBhcmFtczogeyBzdGFyVGVtcEs6IDU3ODAsIHJheWxlaWdoOiA0MCwgYWVyb3NvbDogMzUgfSxcbiAgICB1bmxvY2tDb25jZXB0SWQ6ICd0aG9saW5faGF6ZScsXG4gICAgZGF5RGVzY3JpcHRpb246ICdEZWVwIHRhbmdlcmluZS1hbWJlciBza3kgd2hlcmUgdGhpY2sgb3JnYW5pYyBoYXplIGRpZmZ1c2VzIHRoZSBkaXN0YW50IFN1bi4nLFxuICAgIHN1bnNldERlc2NyaXB0aW9uOiAnU21vbGRlcmluZyBidXJudC1vcmFuZ2UgdHdpbGlnaHQgcmVmbGVjdGluZyBhY3Jvc3MgY2FsbSBsaXF1aWQgbWV0aGFuZSBsYWtlcy4nLFxuICAgIHJlYWxXb3JsZEZhY3Q6XG4gICAgICAnVGl0YW5cdTIwMTlzIGF0bW9zcGhlcmUgaXMgMS41IHRpbWVzIGRlbnNlciB0aGFuIEVhcnRoXHUyMDE5cyBhdCB0aGUgc3VyZmFjZSwgd3JhcHBlZCBpbiBnb2xkZW4gb3JnYW5pYyBoYXplIGRyb3BsZXRzIHRoYXQgZ2xvdyBsaWtlIGVuZGxlc3MgYXV0dW1uIGR1c2suJyxcbiAgICBoYXNXYXRlcjogdHJ1ZSxcbiAgICBoYXNSaW5nczogdHJ1ZSxcbiAgICBzdXJmYWNlVGludDogWzU2LCAzMCwgMTRdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdyZWRfZHdhcmZfZWFydGgnLFxuICAgIGluZGV4OiAzLFxuICAgIG5hbWU6ICdSZWQgRHdhcmYgRWFydGgnLFxuICAgIHN1YnRpdGxlOiAnTlx1MjA4Mi9PXHUyMDgyIEFpciBcdTIwMjIgQ29vbCBNLUR3YXJmJyxcbiAgICBzdGFyQ2xhc3M6ICczLDIwMCBLIE0tRHdhcmYnLFxuICAgIGF0bW9zcGhlcmVTdW1tYXJ5OiAnRWFydGgtbGlrZSBhaXIgbGl0IGJ5IGNvb2wgcmVkLW9yYW5nZSBzdGFybGlnaHQnLFxuICAgIHRlcnJhaW5UeXBlOiAncmVkX2R3YXJmX21lc2FzJyxcbiAgICBhZXJvc29sVHlwZTogJ2NsZWFyJyxcbiAgICB0YXJnZXQ6IHsgc3RhclRlbXBLOiAzMjAwLCByYXlsZWlnaDogNjUsIGFlcm9zb2w6IDE4IH0sXG4gICAgc3RhcnRQYXJhbXM6IHsgc3RhclRlbXBLOiA2NTAwLCByYXlsZWlnaDogNjUsIGFlcm9zb2w6IDE4IH0sXG4gICAgdW5sb2NrQ29uY2VwdElkOiAnYmxhY2tib2R5JyxcbiAgICBkYXlEZXNjcmlwdGlvbjogJ1dhcm0gY29wcGVyLXBlYWNoIHNreSBcdTIwMTQgZXZlbiBFYXJ0aC1saWtlIGFpciBjYW5ub3Qgc2NhdHRlciBibHVlIGxpZ2h0IHRoYXQgdGhlIHN0YXIgYmFyZWx5IGVtaXRzIScsXG4gICAgc3Vuc2V0RGVzY3JpcHRpb246ICdEZWVwIHNjYXJsZXQgYW5kIGVtYmVyLWdvbGQgaG9yaXpvbiBiZW5lYXRoIGEgbG9vbWluZyByZWQgc3VuLicsXG4gICAgcmVhbFdvcmxkRmFjdDpcbiAgICAgICdPdmVyIDcwJSBvZiBzdGFycyBpbiBvdXIgTWlsa3kgV2F5IGFyZSBjb29sIFJlZCBEd2FyZnMgKH4zLDAwMCBLKS4gSGFiaXRhYmxlIHBsYW5ldHMgYXJvdW5kIHRoZW0gZW5qb3kgY296eSBhbWJlci1wZWFjaCBza2llcyBhbmQgZGFyay1sZWFmZWQgcGxhbnRzLicsXG4gICAgaGFzTW9vbnM6IHRydWUsXG4gICAgc3VyZmFjZVRpbnQ6IFs1NCwgMjgsIDIyXSxcbiAgfSxcbiAge1xuICAgIGlkOiAndmVudXMnLFxuICAgIGluZGV4OiA0LFxuICAgIG5hbWU6ICdWZW51cycsXG4gICAgc3VidGl0bGU6ICdDcnVzaGluZyBDT1x1MjA4MiArIFN1bGZ1cmljIENsb3VkcycsXG4gICAgc3RhckNsYXNzOiAnNSw3NzggSyBHLVN0YXInLFxuICAgIGF0bW9zcGhlcmVTdW1tYXJ5OiAnRXh0cmVtZSBnYXMgcHJlc3N1cmUgKyB1bmJyb2tlbiB5ZWxsb3cgY2xvdWQgZGVjaycsXG4gICAgdGVycmFpblR5cGU6ICd2ZW51c19iYXNhbHQnLFxuICAgIGFlcm9zb2xUeXBlOiAnc3VsZnVyaWNfY2xvdWQnLFxuICAgIHRhcmdldDogeyBzdGFyVGVtcEs6IDU3ODAsIHJheWxlaWdoOiA5NSwgYWVyb3NvbDogOTQgfSxcbiAgICBzdGFydFBhcmFtczogeyBzdGFyVGVtcEs6IDU3ODAsIHJheWxlaWdoOiA0NSwgYWVyb3NvbDogMzUgfSxcbiAgICB1bmxvY2tDb25jZXB0SWQ6ICdwYXRoX2xlbmd0aCcsXG4gICAgZGF5RGVzY3JpcHRpb246ICdNdXRlZCBvY2hyZSBhbmQgcGFsZSBidXR0ZXIteWVsbG93IG92ZXJjYXN0IHdoZXJlIHRoZSBTdW4gaXMgYSBkaWZmdXNlZCBicmlnaHQgcGF0Y2guJyxcbiAgICBzdW5zZXREZXNjcmlwdGlvbjogJ0hlYXZ5IGdvbGRlbi1icm9uemUgdHdpbGlnaHQgdW5kZXIgOTBcdTAwRDcgRWFydGhcdTIwMTlzIGF0bW9zcGhlcmljIHByZXNzdXJlLicsXG4gICAgcmVhbFdvcmxkRmFjdDpcbiAgICAgICdTb3ZpZXQgVmVuZXJhIGxhbmRlcnMgcGhvdG9ncmFwaGVkIFZlbnVzXHUyMDE5cyBiYXNhbHQgcGxhaW5zIGdsb3dpbmcgdW5kZXIgYSB0aGljayB5ZWxsb3ctb2NocmUgc2t5IGZpbHRlcmVkIHRocm91Z2ggbWlsZXMgb2Ygc3VsZnVyaWMgYWNpZCBjbG91ZHMuJyxcbiAgICBzdXJmYWNlVGludDogWzU4LCA0MiwgMThdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdrZXBsZXJfb2NlYW51cycsXG4gICAgaW5kZXg6IDUsXG4gICAgbmFtZTogJ0tlcGxlci1PY2VhbnVzJyxcbiAgICBzdWJ0aXRsZTogJ0RlZXAtT2NlYW4gRXhvcGxhbmV0IFx1MjAyMiBGLVN0YXInLFxuICAgIHN0YXJDbGFzczogJzcsMjAwIEsgRi1TdGFyJyxcbiAgICBhdG1vc3BoZXJlU3VtbWFyeTogJ1JpY2ggaHVtaWQgYXRtb3NwaGVyZSB1bmRlciBhIGJyaWdodCBjb29sLXdoaXRlIHN0YXInLFxuICAgIHRlcnJhaW5UeXBlOiAnb2NlYW5fYXJjaGlwZWxhZ28nLFxuICAgIGFlcm9zb2xUeXBlOiAnY2xlYXInLFxuICAgIHRhcmdldDogeyBzdGFyVGVtcEs6IDcyMDAsIHJheWxlaWdoOiA3NCwgYWVyb3NvbDogMjAgfSxcbiAgICBzdGFydFBhcmFtczogeyBzdGFyVGVtcEs6IDQ4MDAsIHJheWxlaWdoOiAzNSwgYWVyb3NvbDogNTUgfSxcbiAgICB1bmxvY2tDb25jZXB0SWQ6ICdyYXlsZWlnaCcsXG4gICAgZGF5RGVzY3JpcHRpb246ICdWaXZpZCBjeWFuLWNvYmFsdCBza3kgYmVhbWluZyBvdmVyIGFuIGVuZGxlc3Mgc2hpbW1lcmluZyBleG9wbGFuZXQgb2NlYW4uJyxcbiAgICBzdW5zZXREZXNjcmlwdGlvbjogJ0VsZWN0cmljIGNvcmFsIGFuZCByb3NlLWdvbGQgaG9yaXpvbiBtaXJyb3JlZCBvbiByb2xsaW5nIHdhdmVzLicsXG4gICAgcmVhbFdvcmxkRmFjdDpcbiAgICAgICdIb3R0ZXIgRi10eXBlIHN0YXJzIHJhZGlhdGUgYWJ1bmRhbnQgYmx1ZSBhbmQgdmlvbGV0IGxpZ2h0LCBzdXBlcmNoYXJnaW5nIFJheWxlaWdoIHNjYXR0ZXJpbmcgaW50byBkYXp6bGluZyB0cm9waWNhbCBjeWFuLWNvYmFsdCBza2llcy4nLFxuICAgIGhhc1dhdGVyOiB0cnVlLFxuICAgIHN1cmZhY2VUaW50OiBbMTQsIDM0LCA1Ml0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2hvdF9qdXBpdGVyJyxcbiAgICBpbmRleDogNixcbiAgICBuYW1lOiAnSG90IEp1cGl0ZXInLFxuICAgIHN1YnRpdGxlOiAnSFx1MjA4Mi9IZSArIFNvZGl1bSBIYXplIFx1MjAyMiBGLVN0YXInLFxuICAgIHN0YXJDbGFzczogJzYsNDAwIEsgRi1TdGFyJyxcbiAgICBhdG1vc3BoZXJlU3VtbWFyeTogJ0RlZXAgaHlkcm9nZW4taGVsaXVtICsgc29kaXVtLXNpbGljYXRlIGNsb3VkcycsXG4gICAgdGVycmFpblR5cGU6ICdnYXNfZ2lhbnRfZGVjaycsXG4gICAgYWVyb3NvbFR5cGU6ICdzb2RpdW1fc2lsaWNhdGUnLFxuICAgIHRhcmdldDogeyBzdGFyVGVtcEs6IDY0MDAsIHJheWxlaWdoOiA4MiwgYWVyb3NvbDogNTggfSxcbiAgICBzdGFydFBhcmFtczogeyBzdGFyVGVtcEs6IDQwMDAsIHJheWxlaWdoOiAzMCwgYWVyb3NvbDogMjAgfSxcbiAgICB1bmxvY2tDb25jZXB0SWQ6ICdhYnNvcnB0aW9uJyxcbiAgICBkYXlEZXNjcmlwdGlvbjogJ0RlZXAgaW5kaWdvLW1hZ2VudGEgdXBwZXIgY2xvdWQgZGVjayB3aGVyZSBzb2RpdW0gdmFwb3IgZWF0cyBhd2F5IHllbGxvdyBsaWdodC4nLFxuICAgIHN1bnNldERlc2NyaXB0aW9uOiAnVmlvbGV0LWZ1Y2hzaWEgdHdpbGlnaHQgc3Rvcm0gYmFuZHMgY3JhY2tsaW5nIG92ZXIgYSBib3R0b21sZXNzIGdhcyBob3Jpem9uLicsXG4gICAgcmVhbFdvcmxkRmFjdDpcbiAgICAgICdDbG9zZS1vcmJpdGluZyBIb3QgSnVwaXRlcnMgaGF2ZSBzdXBlcmhlYXRlZCBzaWxpY2F0ZSBjbG91ZHMgYW5kIHNvZGl1bSBnYXMgdGhhdCBhYnNvcmIgeWVsbG93IHdhdmVsZW5ndGhzLCBwYWludGluZyBleG90aWMgcHVycGxlLW1hZ2VudGEgc2tpZXMuJyxcbiAgICBoYXNSaW5nczogdHJ1ZSxcbiAgICBzdXJmYWNlVGludDogWzM0LCAxOCwgNTJdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdibHVlX2dpYW50X3dvcmxkJyxcbiAgICBpbmRleDogNyxcbiAgICBuYW1lOiAnQmx1ZSBHaWFudCBXb3JsZCcsXG4gICAgc3VidGl0bGU6ICdHbGFjaWFsIFBlYWtzIFx1MjAyMiBIb3QgQi1TdGFyJyxcbiAgICBzdGFyQ2xhc3M6ICcxMCwyMDAgSyBCLUdpYW50JyxcbiAgICBhdG1vc3BoZXJlU3VtbWFyeTogJ0NyaXNwIG5pdHJvZ2VuIGFpciBibGFzdGVkIGJ5IGludGVuc2UgYmx1ZS13aGl0ZSBzdGFybGlnaHQnLFxuICAgIHRlcnJhaW5UeXBlOiAnaWNlX3NwaXJlcycsXG4gICAgYWVyb3NvbFR5cGU6ICdjbGVhcicsXG4gICAgdGFyZ2V0OiB7IHN0YXJUZW1wSzogMTAyMDAsIHJheWxlaWdoOiA3MCwgYWVyb3NvbDogMTYgfSxcbiAgICBzdGFydFBhcmFtczogeyBzdGFyVGVtcEs6IDU1MDAsIHJheWxlaWdoOiA0MCwgYWVyb3NvbDogNDUgfSxcbiAgICB1bmxvY2tDb25jZXB0SWQ6ICdibGFja2JvZHknLFxuICAgIGRheURlc2NyaXB0aW9uOiAnRWxlY3RyaWMgc2FwcGhpcmUtdmlvbGV0IHNreSBibGF6aW5nIG92ZXIgY3J5c3RhbGxpbmUgZ2xhY2lhbCBzcGlyZXMuJyxcbiAgICBzdW5zZXREZXNjcmlwdGlvbjogJ05lb24gbGF2ZW5kZXItYW1iZXIgdHdpbGlnaHQgd2l0aCByYXpvci1zaGFycCBzaGFkb3dzIG9uIGljZS4nLFxuICAgIHJlYWxXb3JsZEZhY3Q6XG4gICAgICAnSG90IEItdHlwZSBzdGFycyBleGNlZWQgMTAsMDAwIEsgYW5kIHBlYWsgaW4gdWx0cmF2aW9sZXQtYmx1ZSBsaWdodCwgdHVybmluZyBwbGFuZXRhcnkgc2tpZXMgZWxlY3RyaWMgc2FwcGhpcmUgd2l0aCBpbnRlbnNlIHN0YXJsaWdodC4nLFxuICAgIHN1cmZhY2VUaW50OiBbMjAsIDMyLCA2Ml0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ21ldGhhbmVfZHdhcmYnLFxuICAgIGluZGV4OiA4LFxuICAgIG5hbWU6ICdNZXRoYW5lLUFtbW9uaWEgRHdhcmYnLFxuICAgIHN1YnRpdGxlOiAnRnJvemVuIE91dGVyIFdvcmxkIFx1MjAyMiBLLVN0YXInLFxuICAgIHN0YXJDbGFzczogJzQsODAwIEsgSy1TdGFyJyxcbiAgICBhdG1vc3BoZXJlU3VtbWFyeTogJ0RlbnNlIG1ldGhhbmUtYW1tb25pYSBpY2UgaGF6ZSB0aGF0IGFic29yYnMgcmVkIGxpZ2h0JyxcbiAgICB0ZXJyYWluVHlwZTogJ21ldGhhbmVfZ2V5c2VycycsXG4gICAgYWVyb3NvbFR5cGU6ICdtZXRoYW5lX2ljZScsXG4gICAgdGFyZ2V0OiB7IHN0YXJUZW1wSzogNDgwMCwgcmF5bGVpZ2g6IDY4LCBhZXJvc29sOiA3NCB9LFxuICAgIHN0YXJ0UGFyYW1zOiB7IHN0YXJUZW1wSzogNzUwMCwgcmF5bGVpZ2g6IDI1LCBhZXJvc29sOiAyMCB9LFxuICAgIHVubG9ja0NvbmNlcHRJZDogJ2Fic29ycHRpb24nLFxuICAgIGRheURlc2NyaXB0aW9uOiAnR2xvd2luZyB0ZWFsLWVtZXJhbGQgc2t5IGFzIG1ldGhhbmUgZ2FzIGZpbHRlcnMgb3V0IGluY29taW5nIHJlZCB3YXZlbGVuZ3Rocy4nLFxuICAgIHN1bnNldERlc2NyaXB0aW9uOiAnRWVyaWUgamFkZS1hcXVhIGhvcml6b24gb3ZlciBmcm9zdGVkIG5pdHJvZ2VuIHBsYWlucyBhbmQgY3J5by1nZXlzZXJzLicsXG4gICAgcmVhbFdvcmxkRmFjdDpcbiAgICAgICdKdXN0IGxpa2UgVXJhbnVzIGFuZCBOZXB0dW5lIGxvb2sgY3lhbi1ibHVlIGZyb20gc3BhY2UsIG1ldGhhbmUtcmljaCBhdG1vc3BoZXJlcyBzd2FsbG93IHJlZCBsaWdodCBhbmQgbGVhdmUgZHJlYW15IHRlYWwtZW1lcmFsZCBza2llcy4nLFxuICAgIGhhc1JpbmdzOiB0cnVlLFxuICAgIHN1cmZhY2VUaW50OiBbMTYsIDQ0LCA0NF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3ZvbGNhbmljX3N1bGZ1cicsXG4gICAgaW5kZXg6IDksXG4gICAgbmFtZTogJ1ZvbGNhbmljIFN1bGZ1ciBXb3JsZCcsXG4gICAgc3VidGl0bGU6ICdBY3RpdmUgQXNoICYgU3VsZnVyIFx1MjAyMiBLLVN0YXInLFxuICAgIHN0YXJDbGFzczogJzQsMjAwIEsgSy1TdGFyJyxcbiAgICBhdG1vc3BoZXJlU3VtbWFyeTogJ01vZGVyYXRlIHZvbGNhbmljIGdhcyArIHRoaWNrIHN1bGZ1ciAmIGFzaCBwbHVtZXMnLFxuICAgIHRlcnJhaW5UeXBlOiAndm9sY2FuaWNfY2FsZGVyYScsXG4gICAgYWVyb3NvbFR5cGU6ICd2b2xjYW5pY19hc2gnLFxuICAgIHRhcmdldDogeyBzdGFyVGVtcEs6IDQyMDAsIHJheWxlaWdoOiA0MiwgYWVyb3NvbDogODQgfSxcbiAgICBzdGFydFBhcmFtczogeyBzdGFyVGVtcEs6IDcwMDAsIHJheWxlaWdoOiA3NSwgYWVyb3NvbDogMjAgfSxcbiAgICB1bmxvY2tDb25jZXB0SWQ6ICdhZXJvc29sX21pZScsXG4gICAgZGF5RGVzY3JpcHRpb246ICdTbW9reSBhbWJlci1jcmltc29uIHNreSBjaG9rZWQgd2l0aCBkcmlmdGluZyB2b2xjYW5pYyBzdWxmdXIgYW5kIGFzaC4nLFxuICAgIHN1bnNldERlc2NyaXB0aW9uOiAnQmxvb2Qtb3JhbmdlIHR3aWxpZ2h0IGdsb3dpbmcgYWJvdmUgbW9sdGVuIGNhbGRlcmEgZmlzc3VyZXMuJyxcbiAgICByZWFsV29ybGRGYWN0OlxuICAgICAgJ1ZvbGNhbmljYWxseSBhY3RpdmUgd29ybGRzIGxpa2UgSnVwaXRlclx1MjAxOXMgbW9vbiBJbyBvciB5b3VuZyByb2NreSBleG9wbGFuZXRzIGxvZnQgc3VsZnVyIGFlcm9zb2xzIHRoYXQgdHVybiBza2llcyBzbW9reSBhbWJlciBhbmQgY3JpbXNvbi4nLFxuICAgIHN1cmZhY2VUaW50OiBbNDgsIDIwLCAxNl0sXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTdHVkaW9BdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHtcbiAgQUVST1NPTF9MQUJFTFMsXG4gIGNvbXB1dGVTa3lPcHRpY3MsXG4gIGV2YWx1YXRlV29ybGRNYXRjaCxcbiAgcmdiVG9Dc3MsXG59IGZyb20gJy4vb3B0aWNzJztcbmltcG9ydCB7IE9wdGljc09zY2lsbG9zY29wZSB9IGZyb20gJy4vb3NjaWxsb3Njb3BlJztcbmltcG9ydCB7IFNreVJlbmRlcmVyIH0gZnJvbSAnLi9za3lSZW5kZXJlcic7XG5pbXBvcnQgdHlwZSB7XG4gIEFlcm9zb2xUeXBlLFxuICBBdG1vc3BoZXJlUGFyYW1zLFxuICBHYW1lTW9kZSxcbiAgR2FtZVNjcmVlbixcbiAgTWF0Y2hFdmFsdWF0aW9uLFxuICBTYXZlRGF0YSxcbiAgV29ybGREZWYsXG59IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgQ09OQ0VQVFMsIFdPUkxEUyB9IGZyb20gJy4vd29ybGRzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnYWxpZW5fc2t5X3N0dWRpb192MSc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIHR1dG9yaWFsRG9uZTogZmFsc2UsXG4gIGN1cnJlbnRXb3JsZEluZGV4OiAwLFxuICBjb21wbGV0ZWRXb3JsZHM6IHt9LFxuICBiZXN0UGVyY2VudHM6IHt9LFxuICBzZWVuQ29uY2VwdHM6IFtdLFxuICBzY29yZTogMCxcbn07XG5cbmludGVyZmFjZSBUdXRvcmlhbFN0ZXAge1xuICB0aXRsZTogc3RyaW5nO1xuICBib2R5OiBzdHJpbmc7XG4gIHByb21wdDogc3RyaW5nO1xuICBoaWdobGlnaHRJZD86IHN0cmluZztcbiAgYnV0dG9uTGFiZWw6IHN0cmluZztcbn1cblxuY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAgdGl0bGU6ICdXZWxjb21lIHRvIEFsaWVuIFNreSBTdHVkaW8hJyxcbiAgICBib2R5OiAnWW91IGFyZSBhbiBhdG1vc3BoZXJpYy1vcHRpY3MgYXJ0aXN0LiBDb21iaW5lIHN0YXJsaWdodCBjb2xvciwgUmF5bGVpZ2ggZ2FzIHNjYXR0ZXJpbmcsIGFuZCBjb3NtaWMgZHVzdCB0byBwYWludCBzY2llbnRpZmljYWxseSBmYWl0aGZ1bCBza2llcyBmb3IgMTAgd29ybGRzLicsXG4gICAgcHJvbXB0OiAnV2F0Y2ggdGhlIGxpdmUgT3B0aWNzIFdhdmUgT3NjaWxsb3Njb3BlIHJlYWN0IGFzIHlvdSBwYWludC4nLFxuICAgIGJ1dHRvbkxhYmVsOiAnTGV0XHUyMDE5cyBCZWdpbicsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJzEuIFR1bmUgdGhlIEhvc3QtU3RhciBUZW1wZXJhdHVyZScsXG4gICAgYm9keTogJ0V2ZXJ5IHN0YXIgc2hpbmVzIGEgZGlmZmVyZW50IGNvbG9yIGJhc2VkIG9uIHRlbXBlcmF0dXJlLiBTbGlkZSBIb3N0LVN0YXIgVGVtcGVyYXR1cmUgdG93YXJkIH41LDc4MCBLIChvdXIgd2hpdGUgRy1zdGFyIFN1bikgdG8gbWF0Y2ggRWFydGhcdTIwMTlzIHN0YXJsaWdodCEnLFxuICAgIHByb21wdDogJ1RyeSBkcmFnZ2luZyB0aGUgSG9zdC1TdGFyIFRlbXBlcmF0dXJlIHNsaWRlci4nLFxuICAgIGhpZ2hsaWdodElkOiAnY3RybC1zdGFyJyxcbiAgICBidXR0b25MYWJlbDogJ05leHQgU3RlcCcsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJzIuIFNjYXR0ZXIgQmx1ZSBMaWdodCAoUmF5bGVpZ2gpJyxcbiAgICBib2R5OiAnRWFydGhcdTIwMTlzIG5pdHJvZ2VuLW94eWdlbiBhaXIgc2NhdHRlcnMgc2hvcnQgYmx1ZSBsaWdodCB3YXZlcyBhY3Jvc3MgdGhlIHNreS4gUmFpc2UgUmF5bGVpZ2ggU2NhdHRlcmluZyBuZWFyIH42MiUgYW5kIGxvd2VyIEFlcm9zb2xzIG5lYXIgfjE0JSBmb3IgY3Jpc3AgYmx1ZSBhaXIuJyxcbiAgICBwcm9tcHQ6ICdXYXRjaCB0aGUgQmx1ZSA0NTBubSB3YXZlIGdyb3cgb24gdGhlIG9zY2lsbG9zY29wZSEnLFxuICAgIGhpZ2hsaWdodElkOiAnY3RybC1yYXlsZWlnaCcsXG4gICAgYnV0dG9uTGFiZWw6ICdOZXh0IFN0ZXAnLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICczLiBDb21wYXJlIERheXRpbWUgJiBTdW5zZXQnLFxuICAgIGJvZHk6ICdUYXAgU3Vuc2V0IHRvIGxvd2VyIHRoZSBTdW4gbmVhciB0aGUgaG9yaXpvbi4gTGlnaHQgdHJhdmVscyB0aHJvdWdoIDEwXHUwMEQ3IG1vcmUgYWlyLCB0dXJuaW5nIEVhcnRoXHUyMDE5cyBibHVlIHNreSBjcmltc29uLWdvbGQgKGFuZCBNYXJzXHUyMDE5cyBidXR0ZXJzY290Y2ggc2t5IGVlcmllIGJsdWUhKS4nLFxuICAgIHByb21wdDogJ1RhcCB0aGUgU3Vuc2V0IGJ1dHRvbiB0byBzZWUgb3B0aWNhbCBwYXRoIGxlbmd0aCBpbiBhY3Rpb24uJyxcbiAgICBoaWdobGlnaHRJZDogJ2N0cmwtZWxldmF0aW9uJyxcbiAgICBidXR0b25MYWJlbDogJ05leHQgU3RlcCcsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJzQuIFN1Ym1pdCBZb3VyIFZlcmlmaWVkIFNreScsXG4gICAgYm9keTogJ1doZW4geW91ciBTa3kgQWNjdXJhY3kgbWV0ZXIgcmVhY2hlcyA4OCUgb3IgaGlnaGVyLCBjbGljayBTdWJtaXQgU2t5IHRvIGVhcm4gc3RhcnMgYW5kIGV4cGxvcmUgYWxsIDEwIHdvcmxkcyBcdTIwMTQgb3Igc3dpdGNoIHRvIFNhbmRib3ggTW9kZSBhbnl0aW1lIScsXG4gICAgcHJvbXB0OiAnQ2xpY2sgRmluaXNoIFRvdXIsIG1hdGNoIEVhcnRoLCBhbmQgaGl0IFN1Ym1pdCBTa3khJyxcbiAgICBoaWdobGlnaHRJZDogJ2NoYWxsZW5nZS1wYW5lbCcsXG4gICAgYnV0dG9uTGFiZWw6ICdGaW5pc2ggVG91cicsXG4gIH0sXG5dO1xuXG5jbGFzcyBBbGllblNreVN0dWRpb0FwcCB7XG4gIHByaXZhdGUgc2t5UmVuZGVyZXI6IFNreVJlbmRlcmVyO1xuICBwcml2YXRlIG9zYzogT3B0aWNzT3NjaWxsb3Njb3BlO1xuICBwcml2YXRlIGF1ZGlvID0gbmV3IFN0dWRpb0F1ZGlvKCk7XG5cbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIG1vZGU6IEdhbWVNb2RlID0gJ2NoYWxsZW5nZSc7XG4gIHByaXZhdGUgd29ybGRJbmRleCA9IDA7XG4gIHByaXZhdGUgcGFyYW1zOiBBdG1vc3BoZXJlUGFyYW1zID0ge1xuICAgIHN0YXJUZW1wSzogNTc4MCxcbiAgICByYXlsZWlnaDogNjIsXG4gICAgYWVyb3NvbDogMTQsXG4gICAgYWVyb3NvbFR5cGU6ICdjbGVhcicsXG4gICAgc29sYXJFbGV2YXRpb246IDU1LFxuICB9O1xuXG4gIHByaXZhdGUgc2F2ZURhdGE6IFNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwID0gLTE7IC8vIC0xID0gaW5hY3RpdmVcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB0aW1lU2VjID0gMDtcbiAgcHJpdmF0ZSBsYXN0UmFmTXMgPSAwO1xuICBwcml2YXRlIGxhc3RFdmFsOiBNYXRjaEV2YWx1YXRpb247XG5cbiAgLy8gRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSB0aXRsZVByb2dyZXNzTm90ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1wcm9ncmVzcy1ub3RlJykhO1xuICBwcml2YXRlIGh1ZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQnKSE7XG4gIHByaXZhdGUgY2hhbGxlbmdlUGFuZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2hhbGxlbmdlLXBhbmVsJykhO1xuXG4gIHByaXZhdGUgd29ybGRJbmRleEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dvcmxkLWluZGV4LWJhZGdlJykhO1xuICBwcml2YXRlIGh1ZFdvcmxkTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtd29ybGQtbmFtZScpITtcbiAgcHJpdmF0ZSBodWRXb3JsZFN1YiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtd29ybGQtc3ViJykhO1xuICBwcml2YXRlIGh1ZFdvcmxkc0NsZWFyZWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXdvcmxkcy1jbGVhcmVkJykhO1xuICBwcml2YXRlIGh1ZFN0YXJzQ291bnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0YXJzLWNvdW50JykhO1xuXG4gIHByaXZhdGUgYnRuTW9kZUNoYWxsZW5nZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbW9kZS1jaGFsbGVuZ2UnKSE7XG4gIHByaXZhdGUgYnRuTW9kZVNhbmRib3ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW1vZGUtc2FuZGJveCcpITtcbiAgcHJpdmF0ZSBtdXRlR2x5cGggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXV0ZS1nbHlwaCcpITtcblxuICBwcml2YXRlIG1hdGNoUGVyY2VudEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21hdGNoLXBlcmNlbnQnKSE7XG4gIHByaXZhdGUgbWF0Y2hCYXJGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21hdGNoLWJhci1maWxsJykhO1xuICBwcml2YXRlIGNoYWxsZW5nZUhpbnRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaGFsbGVuZ2UtaGludCcpITtcbiAgcHJpdmF0ZSBzd2F0Y2hUYXJnZXREYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3dhdGNoLXRhcmdldC1kYXknKSE7XG4gIHByaXZhdGUgc3dhdGNoVGFyZ2V0U3Vuc2V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N3YXRjaC10YXJnZXQtc3Vuc2V0JykhO1xuICBwcml2YXRlIHN3YXRjaExpdmVEYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3dhdGNoLWxpdmUtZGF5JykhO1xuICBwcml2YXRlIHN3YXRjaExpdmVTdW5zZXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3dhdGNoLWxpdmUtc3Vuc2V0JykhO1xuICBwcml2YXRlIGJ0blN1Ym1pdFNreSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3VibWl0LXNreScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk5leHRXb3JsZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC13b3JsZCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgb3NjUGVha1JlYWRvdXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3NjLXBlYWstcmVhZG91dCcpITtcbiAgcHJpdmF0ZSBvc2NBaXJtYXNzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29zYy1haXJtYXNzJykhO1xuXG4gIHByaXZhdGUgc2xpZGVyVGVtcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItdGVtcCcpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgc2xpZGVyUmF5bGVpZ2ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLXJheWxlaWdoJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBzbGlkZXJBZXJvc29sID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1hZXJvc29sJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBzbGlkZXJFbGV2YXRpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLWVsZXZhdGlvbicpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB2YWxUZW1wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC10ZW1wJykhO1xuICBwcml2YXRlIHZhbFJheWxlaWdoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1yYXlsZWlnaCcpITtcbiAgcHJpdmF0ZSB2YWxBZXJvc29sID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1hZXJvc29sJykhO1xuICBwcml2YXRlIHZhbEVsZXZhdGlvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtZWxldmF0aW9uJykhO1xuICBwcml2YXRlIGJ0bkRheXRpbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWRheXRpbWUnKSE7XG4gIHByaXZhdGUgYnRuU3Vuc2V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdW5zZXQnKSE7XG5cbiAgcHJpdmF0ZSBzYW5kYm94QWVyb3NvbFJvdyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzYW5kYm94LWFlcm9zb2wtcm93JykhO1xuICBwcml2YXRlIGFlcm9zb2xDaGlwTGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhZXJvc29sLWNoaXAtbGlzdCcpITtcbiAgcHJpdmF0ZSBzdHVkaW9Eb2NrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0dWRpby1kb2NrJykhO1xuICBwcml2YXRlIGRvY2tUb2dnbGVMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkb2NrLXRvZ2dsZS1sYWJlbCcpITtcblxuICBwcml2YXRlIHR1dG9yaWFsQ2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1jYXJkJykhO1xuICBwcml2YXRlIHR1dG9yaWFsU3RlcEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLXN0ZXAtYmFkZ2UnKSE7XG4gIHByaXZhdGUgdHV0b3JpYWxUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC10aXRsZScpITtcbiAgcHJpdmF0ZSB0dXRvcmlhbEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYm9keScpITtcbiAgcHJpdmF0ZSB0dXRvcmlhbFByb21wdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1wcm9tcHQnKSE7XG4gIHByaXZhdGUgYnRuVHV0b3JpYWxOZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXRvcmlhbC1uZXh0JykhO1xuXG4gIHByaXZhdGUgd29ybGRNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3b3JsZC1tb2RhbCcpITtcbiAgcHJpdmF0ZSB3b3JsZEdyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd29ybGQtZ3JpZCcpITtcblxuICBwcml2YXRlIGNvbmNlcHRNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LW1vZGFsJykhO1xuICBwcml2YXRlIGNvbmNlcHRLaWNrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1raWNrZXInKSE7XG4gIHByaXZhdGUgY29uY2VwdE1vZGFsVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1tb2RhbC10aXRsZScpITtcbiAgcHJpdmF0ZSBjb25jZXB0VGFicyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXRhYnMnKSE7XG4gIHByaXZhdGUgY29uY2VwdEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1ib2R5JykhO1xuXG4gIHByaXZhdGUgcmVzdWx0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LW1vZGFsJykhO1xuICBwcml2YXRlIHJlc3VsdEtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQta2lja2VyJykhO1xuICBwcml2YXRlIHJlc3VsdE1vZGFsVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LW1vZGFsLXRpdGxlJykhO1xuICBwcml2YXRlIHJlc3VsdFN0YXJzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1zdGFycycpITtcbiAgcHJpdmF0ZSByZXN1bHRTY29yZUxpbmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXNjb3JlLWxpbmUnKSE7XG4gIHByaXZhdGUgcmVzdWx0U2NpZW5jZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtc2NpZW5jZScpITtcbiAgcHJpdmF0ZSByZXN1bHREYXlCb3ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LWRheS1ib3gnKSE7XG4gIHByaXZhdGUgcmVzdWx0U3Vuc2V0Qm94ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1zdW5zZXQtYm94JykhO1xuICBwcml2YXRlIGJ0blJlc3VsdE5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3VsdC1uZXh0JykhO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIGNvbnN0IHNreUNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdza3ktY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgY29uc3Qgb3NjQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29zYy1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLnNreVJlbmRlcmVyID0gbmV3IFNreVJlbmRlcmVyKHNreUNhbnZhcyk7XG4gICAgdGhpcy5vc2MgPSBuZXcgT3B0aWNzT3NjaWxsb3Njb3BlKG9zY0NhbnZhcyk7XG5cbiAgICB0aGlzLmxhc3RFdmFsID0gZXZhbHVhdGVXb3JsZE1hdGNoKHRoaXMucGFyYW1zLCB0aGlzLmN1cnJlbnRXb3JsZCgpKTtcblxuICAgIHRoaXMuYnVpbGRBZXJvc29sQ2hpcHMoKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93R2FtZSgpO1xuICAgIHZvaWQgdGhpcy5oeWRyYXRlU2F2ZSgpO1xuXG4gICAgLy8gU3RhcnQgbGl2ZSBhbmltYXRpb24gbG9vcCAocG93ZXJzIGJvdGggdGl0bGUgYmFja2Ryb3AgJiBnYW1lcGxheSlcbiAgICB0aGlzLmxhc3RSYWZNcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgobm93KSA9PiB0aGlzLmxvb3Aobm93KSk7XG4gIH1cblxuICBwcml2YXRlIGN1cnJlbnRXb3JsZCgpOiBXb3JsZERlZiB7XG4gICAgcmV0dXJuIFdPUkxEU1t0aGlzLndvcmxkSW5kZXhdID8/IFdPUkxEU1swXTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVNhdmUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+PihTQVZFX0tFWSwgREVGQVVMVF9TQVZFKTtcbiAgICB0aGlzLnNhdmVEYXRhID0ge1xuICAgICAgLi4uc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSksXG4gICAgICAuLi5yYXcsXG4gICAgICBjdXJyZW50V29ybGRJbmRleDpcbiAgICAgICAgdHlwZW9mIHJhdy5jdXJyZW50V29ybGRJbmRleCA9PT0gJ251bWJlcicgJiZcbiAgICAgICAgcmF3LmN1cnJlbnRXb3JsZEluZGV4ID49IDAgJiZcbiAgICAgICAgcmF3LmN1cnJlbnRXb3JsZEluZGV4IDwgV09STERTLmxlbmd0aFxuICAgICAgICAgID8gcmF3LmN1cnJlbnRXb3JsZEluZGV4XG4gICAgICAgICAgOiAwLFxuICAgICAgY29tcGxldGVkV29ybGRzOlxuICAgICAgICByYXcuY29tcGxldGVkV29ybGRzICYmIHR5cGVvZiByYXcuY29tcGxldGVkV29ybGRzID09PSAnb2JqZWN0J1xuICAgICAgICAgID8geyAuLi5yYXcuY29tcGxldGVkV29ybGRzIH1cbiAgICAgICAgICA6IHt9LFxuICAgICAgYmVzdFBlcmNlbnRzOlxuICAgICAgICByYXcuYmVzdFBlcmNlbnRzICYmIHR5cGVvZiByYXcuYmVzdFBlcmNlbnRzID09PSAnb2JqZWN0JyA/IHsgLi4ucmF3LmJlc3RQZXJjZW50cyB9IDoge30sXG4gICAgICBzZWVuQ29uY2VwdHM6IEFycmF5LmlzQXJyYXkocmF3LnNlZW5Db25jZXB0cykgPyBbLi4ucmF3LnNlZW5Db25jZXB0c10gOiBbXSxcbiAgICAgIHNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LnNjb3JlKSA/IE51bWJlcihyYXcuc2NvcmUpIDogMCxcbiAgICB9O1xuXG4gICAgY29uc3QgY2xlYXJlZCA9IE9iamVjdC5rZXlzKHRoaXMuc2F2ZURhdGEuY29tcGxldGVkV29ybGRzKS5sZW5ndGg7XG4gICAgaWYgKGNsZWFyZWQgPiAwKSB7XG4gICAgICB0aGlzLnRpdGxlUHJvZ3Jlc3NOb3RlLnRleHRDb250ZW50ID0gYFNhdmVkIFByb2dyZXNzOiAke2NsZWFyZWR9LzEwIFdvcmxkcyBDbGVhcmVkIFx1MjAyMiAke3RoaXMudG90YWxTdGFycygpfSBcdTI2MDUgRWFybmVkYDtcbiAgICB9XG4gICAgdGhpcy51cGRhdGVNdXRlSWNvbigpO1xuXG4gICAgcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiB0aGlzLnNhdmVEYXRhLCB7IGludGVydmFsTXM6IDEyMDAwLCBrZXk6IFNBVkVfS0VZIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBwZXJzaXN0U2F2ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNhdmVEYXRhLmN1cnJlbnRXb3JsZEluZGV4ID0gdGhpcy53b3JsZEluZGV4O1xuICAgIHZvaWQgc2F2ZVN0YXRlKFNBVkVfS0VZLCB0aGlzLnNhdmVEYXRhKTtcbiAgfVxuXG4gIHByaXZhdGUgdG90YWxTdGFycygpOiBudW1iZXIge1xuICAgIHJldHVybiBPYmplY3QudmFsdWVzKHRoaXMuc2F2ZURhdGEuY29tcGxldGVkV29ybGRzKS5yZWR1Y2UoKHN1bSwgcykgPT4gc3VtICsgcywgMCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQWVyb3NvbENoaXBzKCk6IHZvaWQge1xuICAgIHRoaXMuYWVyb3NvbENoaXBMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGNvbnN0IHR5cGVzID0gT2JqZWN0LmtleXMoQUVST1NPTF9MQUJFTFMpIGFzIEFlcm9zb2xUeXBlW107XG4gICAgZm9yIChjb25zdCB0eXBlIG9mIHR5cGVzKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2Flcm9zb2wtY2hpcCc7XG4gICAgICBidG4uZGF0YXNldC50eXBlID0gdHlwZTtcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IEFFUk9TT0xfTEFCRUxTW3R5cGVdO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgndG9nZ2xlJyk7XG4gICAgICAgIHRoaXMucGFyYW1zLmFlcm9zb2xUeXBlID0gdHlwZTtcbiAgICAgICAgdGhpcy5zeW5jQ29udHJvbHNVSSgpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmFlcm9zb2xDaGlwTGlzdC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4ge1xuICAgICAgdGhpcy5za3lSZW5kZXJlci5yZXNpemUoKTtcbiAgICAgIHRoaXMub3NjLnJlc2l6ZSgpO1xuICAgIH0pO1xuXG4gICAgLy8gVGl0bGUgYnV0dG9uc1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnN0YXJ0R2FtZSgnY2hhbGxlbmdlJyk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1zYW5kYm94JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zdGFydEdhbWUoJ3NhbmRib3gnKTtcbiAgICB9KTtcblxuICAgIC8vIE1vZGUgc3dpdGNoXG4gICAgdGhpcy5idG5Nb2RlQ2hhbGxlbmdlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd0b2dnbGUnKTtcbiAgICAgIHRoaXMuc2V0TW9kZSgnY2hhbGxlbmdlJyk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5Nb2RlU2FuZGJveC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndG9nZ2xlJyk7XG4gICAgICB0aGlzLnNldE1vZGUoJ3NhbmRib3gnKTtcbiAgICB9KTtcblxuICAgIC8vIFdvcmxkIHBpY2tlclxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4td29ybGQtcGlja2VyJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuV29ybGRNb2RhbCgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2Utd29ybGRzJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy53b3JsZE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgLy8gRmllbGQgR3VpZGUgJiBjb25jZXB0IGluZm8gZG90c1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZmllbGQtZ3VpZGUnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3BvcHVwJyk7XG4gICAgICB0aGlzLm9wZW5Db25jZXB0TW9kYWwoJ3JheWxlaWdoJywgdHJ1ZSk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5pbmZvLWRvdCcpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3BvcHVwJyk7XG4gICAgICAgIGNvbnN0IGlkID0gYnRuLmRhdGFzZXQuY29uY2VwdCB8fCAncmF5bGVpZ2gnO1xuICAgICAgICB0aGlzLm9wZW5Db25jZXB0TW9kYWwoaWQsIHRydWUpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1jb25jZXB0JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb25jZXB0LW9rJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICAvLyBUdXRvcmlhbCByZXBsYXkgJiBuYXZpZ2F0aW9uXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXRvcmlhbCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuc3RhcnRUdXRvcmlhbCgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0b3JpYWwtc2tpcCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuZW5kVHV0b3JpYWwoKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0blR1dG9yaWFsTmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCArIDEgPj0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoKSB7XG4gICAgICAgIHRoaXMuZW5kVHV0b3JpYWwoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxTdGVwKys7XG4gICAgICAgIHRoaXMucmVuZGVyVHV0b3JpYWxTdGVwKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBNdXRlIGJ1dHRvblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlSWNvbigpO1xuICAgIH0pO1xuXG4gICAgLy8gTW9iaWxlIGRvY2sgY29sbGFwc2UgdG9nZ2xlXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1kb2NrLXRvZ2dsZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIGNvbnN0IGNvbGxhcHNlZCA9IHRoaXMuc3R1ZGlvRG9jay5jbGFzc0xpc3QudG9nZ2xlKCdjb2xsYXBzZWQnKTtcbiAgICAgIHRoaXMuZG9ja1RvZ2dsZUxhYmVsLmlubmVySFRNTCA9IGNvbGxhcHNlZCA/ICcmIzk2NTI7IENvbnRyb2xzJyA6ICcmIzk2NjI7IENvbnRyb2xzJztcbiAgICAgIGlmICghY29sbGFwc2VkKSB7XG4gICAgICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgoKSA9PiB0aGlzLm9zYy5yZXNpemUoKSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBTbGlkZXJzXG4gICAgdGhpcy5zbGlkZXJUZW1wLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd0aWNrJyk7XG4gICAgICB0aGlzLnBhcmFtcy5zdGFyVGVtcEsgPSBOdW1iZXIodGhpcy5zbGlkZXJUZW1wLnZhbHVlKTtcbiAgICAgIHRoaXMuc3luY0NvbnRyb2xzVUkoKTtcbiAgICB9KTtcbiAgICB0aGlzLnNsaWRlclJheWxlaWdoLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd0aWNrJyk7XG4gICAgICB0aGlzLnBhcmFtcy5yYXlsZWlnaCA9IE51bWJlcih0aGlzLnNsaWRlclJheWxlaWdoLnZhbHVlKTtcbiAgICAgIHRoaXMuc3luY0NvbnRyb2xzVUkoKTtcbiAgICB9KTtcbiAgICB0aGlzLnNsaWRlckFlcm9zb2wuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3RpY2snKTtcbiAgICAgIHRoaXMucGFyYW1zLmFlcm9zb2wgPSBOdW1iZXIodGhpcy5zbGlkZXJBZXJvc29sLnZhbHVlKTtcbiAgICAgIHRoaXMuc3luY0NvbnRyb2xzVUkoKTtcbiAgICB9KTtcbiAgICB0aGlzLnNsaWRlckVsZXZhdGlvbi5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndGljaycpO1xuICAgICAgdGhpcy5wYXJhbXMuc29sYXJFbGV2YXRpb24gPSBOdW1iZXIodGhpcy5zbGlkZXJFbGV2YXRpb24udmFsdWUpO1xuICAgICAgdGhpcy5zeW5jQ29udHJvbHNVSSgpO1xuICAgIH0pO1xuXG4gICAgLy8gRGF5dGltZSAvIFN1bnNldCBwcmVzZXRzXG4gICAgdGhpcy5idG5EYXl0aW1lLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd0b2dnbGUnKTtcbiAgICAgIHRoaXMucGFyYW1zLnNvbGFyRWxldmF0aW9uID0gNTU7XG4gICAgICB0aGlzLnN5bmNDb250cm9sc1VJKCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5TdW5zZXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3RvZ2dsZScpO1xuICAgICAgdGhpcy5wYXJhbXMuc29sYXJFbGV2YXRpb24gPSA1O1xuICAgICAgdGhpcy5zeW5jQ29udHJvbHNVSSgpO1xuICAgIH0pO1xuXG4gICAgLy8gU3VibWl0IFNreSAmIE5leHQgV29ybGRcbiAgICB0aGlzLmJ0blN1Ym1pdFNreS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc3VibWl0U2t5KCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5OZXh0V29ybGQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3BsYW5ldCcpO1xuICAgICAgdGhpcy5zZWxlY3RXb3JsZCgodGhpcy53b3JsZEluZGV4ICsgMSkgJSBXT1JMRFMubGVuZ3RoKTtcbiAgICB9KTtcblxuICAgIC8vIFJlc3VsdCBtb2RhbCBidXR0b25zXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN1bHQtc3RheScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMucmVzdWx0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5SZXN1bHROZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdwbGFuZXQnKTtcbiAgICAgIHRoaXMucmVzdWx0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNlbGVjdFdvcmxkKCh0aGlzLndvcmxkSW5kZXggKyAxKSAlIFdPUkxEUy5sZW5ndGgpO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIGZvciBkZXNrdG9wIGFjY2Vzc2liaWxpdHlcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zdGFydEdhbWUoJ2NoYWxsZW5nZScpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChlLmtleSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgICAgdGhpcy53b3JsZE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgdGhpcy5yZXN1bHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGUua2V5ID09PSAnZCcgfHwgZS5rZXkgPT09ICdEJykge1xuICAgICAgICB0aGlzLnBhcmFtcy5zb2xhckVsZXZhdGlvbiA9IDU1O1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3RvZ2dsZScpO1xuICAgICAgICB0aGlzLnN5bmNDb250cm9sc1VJKCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAncycgfHwgZS5rZXkgPT09ICdTJykge1xuICAgICAgICB0aGlzLnBhcmFtcy5zb2xhckVsZXZhdGlvbiA9IDU7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgndG9nZ2xlJyk7XG4gICAgICAgIHRoaXMuc3luY0NvbnRyb2xzVUkoKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdtJyB8fCBlLmtleSA9PT0gJ00nKSB7XG4gICAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnVwZGF0ZU11dGVJY29uKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0R2FtZShtb2RlOiBHYW1lTW9kZSk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3BsYW5ldCcpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgdGhpcy5zZXRNb2RlKG1vZGUpO1xuICAgIHRoaXMuc2VsZWN0V29ybGQodGhpcy5zYXZlRGF0YS5jdXJyZW50V29ybGRJbmRleCwgdHJ1ZSk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCgpID0+IHtcbiAgICAgIHRoaXMuc2t5UmVuZGVyZXIucmVzaXplKCk7XG4gICAgICB0aGlzLm9zYy5yZXNpemUoKTtcbiAgICB9KTtcblxuICAgIGlmIChtb2RlID09PSAnY2hhbGxlbmdlJyAmJiAhdGhpcy5zYXZlRGF0YS50dXRvcmlhbERvbmUpIHtcbiAgICAgIHRoaXMuc3RhcnRUdXRvcmlhbCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2V0TW9kZShtb2RlOiBHYW1lTW9kZSk6IHZvaWQge1xuICAgIHRoaXMubW9kZSA9IG1vZGU7XG4gICAgdGhpcy5idG5Nb2RlQ2hhbGxlbmdlLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIG1vZGUgPT09ICdjaGFsbGVuZ2UnKTtcbiAgICB0aGlzLmJ0bk1vZGVTYW5kYm94LmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIG1vZGUgPT09ICdzYW5kYm94Jyk7XG4gICAgdGhpcy5jaGFsbGVuZ2VQYW5lbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBtb2RlICE9PSAnY2hhbGxlbmdlJyk7XG4gICAgdGhpcy5zYW5kYm94QWVyb3NvbFJvdy5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBtb2RlICE9PSAnc2FuZGJveCcpO1xuICAgIGlmIChtb2RlID09PSAnY2hhbGxlbmdlJykge1xuICAgICAgdGhpcy5wYXJhbXMuYWVyb3NvbFR5cGUgPSB0aGlzLmN1cnJlbnRXb3JsZCgpLmFlcm9zb2xUeXBlO1xuICAgIH1cbiAgICB0aGlzLnN5bmNDb250cm9sc1VJKCk7XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0V29ybGQoaW5kZXg6IG51bWJlciwgc2lsZW50Q29uY2VwdCA9IGZhbHNlKTogdm9pZCB7XG4gICAgY29uc3Qgc2FmZUlkeCA9ICgoaW5kZXggJSBXT1JMRFMubGVuZ3RoKSArIFdPUkxEUy5sZW5ndGgpICUgV09STERTLmxlbmd0aDtcbiAgICB0aGlzLndvcmxkSW5kZXggPSBzYWZlSWR4O1xuICAgIGNvbnN0IHdvcmxkID0gdGhpcy5jdXJyZW50V29ybGQoKTtcblxuICAgIGlmICh0aGlzLm1vZGUgPT09ICdjaGFsbGVuZ2UnKSB7XG4gICAgICB0aGlzLnBhcmFtcyA9IHtcbiAgICAgICAgc3RhclRlbXBLOiB3b3JsZC5zdGFydFBhcmFtcy5zdGFyVGVtcEssXG4gICAgICAgIHJheWxlaWdoOiB3b3JsZC5zdGFydFBhcmFtcy5yYXlsZWlnaCxcbiAgICAgICAgYWVyb3NvbDogd29ybGQuc3RhcnRQYXJhbXMuYWVyb3NvbCxcbiAgICAgICAgYWVyb3NvbFR5cGU6IHdvcmxkLmFlcm9zb2xUeXBlLFxuICAgICAgICBzb2xhckVsZXZhdGlvbjogNTUsXG4gICAgICB9O1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBJbiBTYW5kYm94LCBsb2FkIHRoZSBzY2llbnRpZmljYWxseSBhY2N1cmF0ZSB0YXJnZXQgc2t5IGltbWVkaWF0ZWx5IHNvIHBsYXllcnMgY2FuIGluc3BlY3QgJiB0d2VhayFcbiAgICAgIHRoaXMucGFyYW1zID0ge1xuICAgICAgICBzdGFyVGVtcEs6IHdvcmxkLnRhcmdldC5zdGFyVGVtcEssXG4gICAgICAgIHJheWxlaWdoOiB3b3JsZC50YXJnZXQucmF5bGVpZ2gsXG4gICAgICAgIGFlcm9zb2w6IHdvcmxkLnRhcmdldC5hZXJvc29sLFxuICAgICAgICBhZXJvc29sVHlwZTogd29ybGQuYWVyb3NvbFR5cGUsXG4gICAgICAgIHNvbGFyRWxldmF0aW9uOiA1NSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVXb3JsZEhlYWRlcigpO1xuICAgIHRoaXMudXBkYXRlVGFyZ2V0U3dhdGNoZXMoKTtcbiAgICB0aGlzLnN5bmNDb250cm9sc1VJKCk7XG4gICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuXG4gICAgLy8gQXV0by10cmlnZ2VyIGNvbmNlcHQgZXhwbGFuYXRpb24gcG9wdXAgdGhlIGZpcnN0IHRpbWUgYSB3b3JsZCdzIG5ldyBwaHlzaWNzIGNvbmNlcHQgYXBwZWFyc1xuICAgIGlmIChcbiAgICAgICFzaWxlbnRDb25jZXB0ICYmXG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9PT0gLTEgJiZcbiAgICAgICF0aGlzLnNhdmVEYXRhLnNlZW5Db25jZXB0cy5pbmNsdWRlcyh3b3JsZC51bmxvY2tDb25jZXB0SWQpXG4gICAgKSB7XG4gICAgICB0aGlzLnNhdmVEYXRhLnNlZW5Db25jZXB0cy5wdXNoKHdvcmxkLnVubG9ja0NvbmNlcHRJZCk7XG4gICAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3BvcHVwJyk7XG4gICAgICB0aGlzLm9wZW5Db25jZXB0TW9kYWwod29ybGQudW5sb2NrQ29uY2VwdElkLCBmYWxzZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVXb3JsZEhlYWRlcigpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5jdXJyZW50V29ybGQoKTtcbiAgICB0aGlzLndvcmxkSW5kZXhCYWRnZS50ZXh0Q29udGVudCA9IFN0cmluZyh3LmluZGV4ICsgMSkucGFkU3RhcnQoMiwgJzAnKTtcbiAgICB0aGlzLmh1ZFdvcmxkTmFtZS50ZXh0Q29udGVudCA9IHcubmFtZTtcbiAgICB0aGlzLmh1ZFdvcmxkU3ViLnRleHRDb250ZW50ID0gdy5zdWJ0aXRsZTtcblxuICAgIGNvbnN0IGNsZWFyZWQgPSBPYmplY3Qua2V5cyh0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZFdvcmxkcykubGVuZ3RoO1xuICAgIHRoaXMuaHVkV29ybGRzQ2xlYXJlZC50ZXh0Q29udGVudCA9IGAke2NsZWFyZWR9LyR7V09STERTLmxlbmd0aH1gO1xuICAgIHRoaXMuaHVkU3RhcnNDb3VudC5pbm5lckhUTUwgPSBgJiM5NzMzOyAke3RoaXMudG90YWxTdGFycygpfWA7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVRhcmdldFN3YXRjaGVzKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLmN1cnJlbnRXb3JsZCgpO1xuICAgIGNvbnN0IHRhcmdldERheSA9IGNvbXB1dGVTa3lPcHRpY3Moe1xuICAgICAgLi4udy50YXJnZXQsXG4gICAgICBhZXJvc29sVHlwZTogdy5hZXJvc29sVHlwZSxcbiAgICAgIHNvbGFyRWxldmF0aW9uOiA1NSxcbiAgICB9KTtcbiAgICBjb25zdCB0YXJnZXRTdW5zZXQgPSBjb21wdXRlU2t5T3B0aWNzKHtcbiAgICAgIC4uLncudGFyZ2V0LFxuICAgICAgYWVyb3NvbFR5cGU6IHcuYWVyb3NvbFR5cGUsXG4gICAgICBzb2xhckVsZXZhdGlvbjogNSxcbiAgICB9KTtcbiAgICB0aGlzLnN3YXRjaFRhcmdldERheS5zdHlsZS5iYWNrZ3JvdW5kID0gYGxpbmVhci1ncmFkaWVudCgxODBkZWcsICR7cmdiVG9Dc3ModGFyZ2V0RGF5Lnplbml0aCl9LCAke3JnYlRvQ3NzKHRhcmdldERheS5ob3Jpem9uKX0pYDtcbiAgICB0aGlzLnN3YXRjaFRhcmdldFN1bnNldC5zdHlsZS5iYWNrZ3JvdW5kID0gYGxpbmVhci1ncmFkaWVudCgxODBkZWcsICR7cmdiVG9Dc3ModGFyZ2V0U3Vuc2V0Lm1pZFNreSl9LCAke3JnYlRvQ3NzKHRhcmdldFN1bnNldC5ob3Jpem9uKX0pYDtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0NvbnRyb2xzVUkoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuY3VycmVudFdvcmxkKCk7XG4gICAgdGhpcy5zbGlkZXJUZW1wLnZhbHVlID0gU3RyaW5nKE1hdGgucm91bmQodGhpcy5wYXJhbXMuc3RhclRlbXBLKSk7XG4gICAgdGhpcy5zbGlkZXJSYXlsZWlnaC52YWx1ZSA9IFN0cmluZyhNYXRoLnJvdW5kKHRoaXMucGFyYW1zLnJheWxlaWdoKSk7XG4gICAgdGhpcy5zbGlkZXJBZXJvc29sLnZhbHVlID0gU3RyaW5nKE1hdGgucm91bmQodGhpcy5wYXJhbXMuYWVyb3NvbCkpO1xuICAgIHRoaXMuc2xpZGVyRWxldmF0aW9uLnZhbHVlID0gU3RyaW5nKE1hdGgucm91bmQodGhpcy5wYXJhbXMuc29sYXJFbGV2YXRpb24pKTtcblxuICAgIGNvbnN0IG9wdGljcyA9IGNvbXB1dGVTa3lPcHRpY3ModGhpcy5wYXJhbXMpO1xuICAgIHRoaXMudmFsVGVtcC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQodGhpcy5wYXJhbXMuc3RhclRlbXBLKS50b0xvY2FsZVN0cmluZygpfSBLIFx1MjAyMiAke29wdGljcy5zdGFyU3BlY3RyYWxDbGFzc31gO1xuICAgIHRoaXMudmFsUmF5bGVpZ2gudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHRoaXMucGFyYW1zLnJheWxlaWdoKX0lYDtcbiAgICB0aGlzLnZhbEFlcm9zb2wudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHRoaXMucGFyYW1zLmFlcm9zb2wpfSUgXHUyMDIyICR7QUVST1NPTF9MQUJFTFNbdGhpcy5wYXJhbXMuYWVyb3NvbFR5cGVdfWA7XG4gICAgdGhpcy52YWxFbGV2YXRpb24udGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHRoaXMucGFyYW1zLnNvbGFyRWxldmF0aW9uKX1cdTAwQjBgO1xuXG4gICAgdGhpcy5vc2NQZWFrUmVhZG91dC50ZXh0Q29udGVudCA9IGBQZWFrICR7b3B0aWNzLnBlYWtXYXZlbGVuZ3RoTm19IG5tYDtcbiAgICB0aGlzLm9zY0Fpcm1hc3MudGV4dENvbnRlbnQgPSBgQU0gJHtvcHRpY3MuYWlybWFzcy50b0ZpeGVkKDEpfVx1MDBEN2A7XG5cbiAgICBjb25zdCBpc1N1bnNldCA9IHRoaXMucGFyYW1zLnNvbGFyRWxldmF0aW9uIDw9IDE4O1xuICAgIHRoaXMuYnRuRGF5dGltZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCAhaXNTdW5zZXQpO1xuICAgIHRoaXMuYnRuU3Vuc2V0LmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGlzU3Vuc2V0KTtcblxuICAgIC8vIFVwZGF0ZSBzYW5kYm94IGFlcm9zb2wgY2hpcHMgYWN0aXZlIHN0YXRlXG4gICAgdGhpcy5hZXJvc29sQ2hpcExpc3QucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5hZXJvc29sLWNoaXAnKS5mb3JFYWNoKChjaGlwKSA9PiB7XG4gICAgICBjaGlwLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGNoaXAuZGF0YXNldC50eXBlID09PSB0aGlzLnBhcmFtcy5hZXJvc29sVHlwZSk7XG4gICAgfSk7XG5cbiAgICAvLyBMaXZlIHN3YXRjaGVzICYgbWF0Y2ggYWNjdXJhY3lcbiAgICBjb25zdCBsaXZlRGF5ID0gY29tcHV0ZVNreU9wdGljcyh7IC4uLnRoaXMucGFyYW1zLCBzb2xhckVsZXZhdGlvbjogNTUgfSk7XG4gICAgY29uc3QgbGl2ZVN1bnNldCA9IGNvbXB1dGVTa3lPcHRpY3MoeyAuLi50aGlzLnBhcmFtcywgc29sYXJFbGV2YXRpb246IDUgfSk7XG4gICAgdGhpcy5zd2F0Y2hMaXZlRGF5LnN0eWxlLmJhY2tncm91bmQgPSBgbGluZWFyLWdyYWRpZW50KDE4MGRlZywgJHtyZ2JUb0NzcyhsaXZlRGF5Lnplbml0aCl9LCAke3JnYlRvQ3NzKGxpdmVEYXkuaG9yaXpvbil9KWA7XG4gICAgdGhpcy5zd2F0Y2hMaXZlU3Vuc2V0LnN0eWxlLmJhY2tncm91bmQgPSBgbGluZWFyLWdyYWRpZW50KDE4MGRlZywgJHtyZ2JUb0NzcyhsaXZlU3Vuc2V0Lm1pZFNreSl9LCAke3JnYlRvQ3NzKGxpdmVTdW5zZXQuaG9yaXpvbil9KWA7XG5cbiAgICB0aGlzLmxhc3RFdmFsID0gZXZhbHVhdGVXb3JsZE1hdGNoKHRoaXMucGFyYW1zLCB3KTtcbiAgICB0aGlzLm1hdGNoUGVyY2VudEVsLnRleHRDb250ZW50ID0gYCR7dGhpcy5sYXN0RXZhbC5wZXJjZW50fSVgO1xuICAgIHRoaXMubWF0Y2hQZXJjZW50RWwuY2xhc3NMaXN0LnRvZ2dsZSgnZ29vZCcsIHRoaXMubGFzdEV2YWwucGFzc2VkKTtcbiAgICB0aGlzLm1hdGNoQmFyRmlsbC5zdHlsZS53aWR0aCA9IGAke3RoaXMubGFzdEV2YWwucGVyY2VudH0lYDtcbiAgICB0aGlzLmNoYWxsZW5nZUhpbnRFbC50ZXh0Q29udGVudCA9IHRoaXMubGFzdEV2YWwuaGludDtcbiAgICB0aGlzLmJ0blN1Ym1pdFNreS5jbGFzc0xpc3QudG9nZ2xlKCdwdWxzZS1yZWFkeScsIHRoaXMubGFzdEV2YWwucGFzc2VkKTtcbiAgICB0aGlzLmJ0bk5leHRXb3JsZC5jbGFzc0xpc3QudG9nZ2xlKFxuICAgICAgJ2hpZGRlbicsXG4gICAgICAhdGhpcy5zYXZlRGF0YS5jb21wbGV0ZWRXb3JsZHNbdy5pZF0sXG4gICAgKTtcbiAgfVxuXG4gIHB1YmxpYyBzdWJtaXRTa3koKTogTWF0Y2hFdmFsdWF0aW9uIHtcbiAgICBjb25zdCB3ID0gdGhpcy5jdXJyZW50V29ybGQoKTtcbiAgICBjb25zdCByZXMgPSBldmFsdWF0ZVdvcmxkTWF0Y2godGhpcy5wYXJhbXMsIHcpO1xuICAgIHRoaXMubGFzdEV2YWwgPSByZXM7XG5cbiAgICBpZiAoIXJlcy5wYXNzZWQpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xvc2UnKTtcbiAgICAgIHRoaXMuY2hhbGxlbmdlSGludEVsLnRleHRDb250ZW50ID0gYCR7cmVzLnBlcmNlbnR9JSAobmVlZCA4OCUpOiAke3Jlcy5oaW50fWA7XG4gICAgICByZXR1cm4gcmVzO1xuICAgIH1cblxuICAgIC8vIFZlcmlmaWVkIHNreSEgUmVjb3JkIGJlc3Qgc3RhcnMgJiBzY29yZVxuICAgIGNvbnN0IHByZXZTdGFycyA9IHRoaXMuc2F2ZURhdGEuY29tcGxldGVkV29ybGRzW3cuaWRdID8/IDA7XG4gICAgY29uc3QgYmVzdFN0YXJzID0gTWF0aC5tYXgocHJldlN0YXJzLCByZXMuc3RhcnMpO1xuICAgIHRoaXMuc2F2ZURhdGEuY29tcGxldGVkV29ybGRzW3cuaWRdID0gYmVzdFN0YXJzO1xuICAgIHRoaXMuc2F2ZURhdGEuYmVzdFBlcmNlbnRzW3cuaWRdID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5iZXN0UGVyY2VudHNbdy5pZF0gPz8gMCwgcmVzLnBlcmNlbnQpO1xuICAgIHRoaXMuc2F2ZURhdGEuc2NvcmUgPVxuICAgICAgT2JqZWN0LnZhbHVlcyh0aGlzLnNhdmVEYXRhLmJlc3RQZXJjZW50cykucmVkdWNlKChzLCBwKSA9PiBzICsgcCAqIDEwLCAwKSArXG4gICAgICB0aGlzLnRvdGFsU3RhcnMoKSAqIDE1MDtcblxuICAgIGlmICghdGhpcy5zYXZlRGF0YS5zZWVuQ29uY2VwdHMuaW5jbHVkZXMody51bmxvY2tDb25jZXB0SWQpKSB7XG4gICAgICB0aGlzLnNhdmVEYXRhLnNlZW5Db25jZXB0cy5wdXNoKHcudW5sb2NrQ29uY2VwdElkKTtcbiAgICB9XG5cbiAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgdGhpcy51cGRhdGVXb3JsZEhlYWRlcigpO1xuICAgIHRoaXMuc3luY0NvbnRyb2xzVUkoKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3N1Y2Nlc3MnKTtcblxuICAgIC8vIFBvcHVsYXRlIGNlbGVicmF0aW9uIG1vZGFsXG4gICAgY29uc3QgZGF5U2t5ID0gY29tcHV0ZVNreU9wdGljcyh7IC4uLnRoaXMucGFyYW1zLCBzb2xhckVsZXZhdGlvbjogNTUgfSk7XG4gICAgY29uc3Qgc3Vuc2V0U2t5ID0gY29tcHV0ZVNreU9wdGljcyh7IC4uLnRoaXMucGFyYW1zLCBzb2xhckVsZXZhdGlvbjogNSB9KTtcblxuICAgIGNvbnN0IGFsbENsZWFyZWQgPSBPYmplY3Qua2V5cyh0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZFdvcmxkcykubGVuZ3RoID09PSBXT1JMRFMubGVuZ3RoO1xuICAgIHRoaXMucmVzdWx0S2lja2VyLnRleHRDb250ZW50ID0gYWxsQ2xlYXJlZCA/ICdBTEwgMTAgQUxJRU4gU0tJRVMgTUFTVEVSRUQhJyA6ICdTS1kgUkVOREVSIFZFUklGSUVEJztcbiAgICB0aGlzLnJlc3VsdE1vZGFsVGl0bGUudGV4dENvbnRlbnQgPSBgJHt3Lm5hbWV9IENvbXBsZXRlIWA7XG4gICAgdGhpcy5yZXN1bHRTdGFycy50ZXh0Q29udGVudCA9ICdcdTI2MDUnLnJlcGVhdChyZXMuc3RhcnMpICsgJ1x1MjYwNicucmVwZWF0KDMgLSByZXMuc3RhcnMpO1xuICAgIHRoaXMucmVzdWx0U2NvcmVMaW5lLnRleHRDb250ZW50ID0gYCR7cmVzLnBlcmNlbnR9JSBBY2N1cmFjeSAoRGF5ICR7cmVzLmRheU1hdGNofSUgXHUyMDIyIFN1bnNldCAke3Jlcy5zdW5zZXRNYXRjaH0lKWA7XG4gICAgdGhpcy5yZXN1bHRTY2llbmNlLnRleHRDb250ZW50ID0gYCR7dy5kYXlEZXNjcmlwdGlvbn0gJHt3LnN1bnNldERlc2NyaXB0aW9ufSAke3cucmVhbFdvcmxkRmFjdH1gO1xuICAgIHRoaXMucmVzdWx0RGF5Qm94LnN0eWxlLmJhY2tncm91bmQgPSBgbGluZWFyLWdyYWRpZW50KDE4MGRlZywgJHtyZ2JUb0NzcyhkYXlTa3kuemVuaXRoKX0sICR7cmdiVG9Dc3MoZGF5U2t5Lmhvcml6b24pfSlgO1xuICAgIHRoaXMucmVzdWx0U3Vuc2V0Qm94LnN0eWxlLmJhY2tncm91bmQgPSBgbGluZWFyLWdyYWRpZW50KDE4MGRlZywgJHtyZ2JUb0NzcyhzdW5zZXRTa3kubWlkU2t5KX0sICR7cmdiVG9Dc3Moc3Vuc2V0U2t5Lmhvcml6b24pfSlgO1xuICAgIHRoaXMuYnRuUmVzdWx0TmV4dC50ZXh0Q29udGVudCA9XG4gICAgICB3LmluZGV4ID09PSBXT1JMRFMubGVuZ3RoIC0gMSA/ICdFeHBsb3JlIFdvcmxkIDEgXHUyMTkyJyA6IGBOZXh0OiAke1dPUkxEU1t3LmluZGV4ICsgMV0ubmFtZX0gXHUyMTkyYDtcblxuICAgIHRoaXMucmVzdWx0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgcmV0dXJuIHJlcztcbiAgfVxuXG4gIHByaXZhdGUgb3BlbldvcmxkTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy53b3JsZEdyaWQuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCB3IG9mIFdPUkxEUykge1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgY2FyZC50eXBlID0gJ2J1dHRvbic7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9ICd3b3JsZC1jYXJkJyArICh3LmluZGV4ID09PSB0aGlzLndvcmxkSW5kZXggPyAnIGFjdGl2ZScgOiAnJyk7XG5cbiAgICAgIGNvbnN0IGRheU9wdCA9IGNvbXB1dGVTa3lPcHRpY3MoeyAuLi53LnRhcmdldCwgYWVyb3NvbFR5cGU6IHcuYWVyb3NvbFR5cGUsIHNvbGFyRWxldmF0aW9uOiA1NSB9KTtcbiAgICAgIGNvbnN0IHN1bk9wdCA9IGNvbXB1dGVTa3lPcHRpY3MoeyAuLi53LnRhcmdldCwgYWVyb3NvbFR5cGU6IHcuYWVyb3NvbFR5cGUsIHNvbGFyRWxldmF0aW9uOiA1IH0pO1xuICAgICAgY29uc3Qgc3RhcnMgPSB0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZFdvcmxkc1t3LmlkXSA/PyAwO1xuICAgICAgY29uc3Qgc3RhclRleHQgPSBzdGFycyA+IDAgPyAnXHUyNjA1Jy5yZXBlYXQoc3RhcnMpICsgJ1x1MjYwNicucmVwZWF0KDMgLSBzdGFycykgOiAnVW5jaGFydGVkJztcblxuICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJ3b3JsZC1jYXJkLXRvcFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwid29ybGQtY2FyZC10aXRsZVwiPiR7dy5pbmRleCArIDF9LiAke3cubmFtZX08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJ3b3JsZC1jYXJkLXN0YXJzXCI+JHtzdGFyVGV4dH08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwid29ybGQtY2FyZC1zdHJpcFwiIHN0eWxlPVwiYmFja2dyb3VuZDogbGluZWFyLWdyYWRpZW50KDkwZGVnLCAke3JnYlRvQ3NzKGRheU9wdC56ZW5pdGgpfSwgJHtyZ2JUb0NzcyhkYXlPcHQubWlkU2t5KX0sICR7cmdiVG9Dc3Moc3VuT3B0Lmhvcml6b24pfSlcIj48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIndvcmxkLWNhcmQtc3ViXCI+JHt3LnN1YnRpdGxlfTwvZGl2PlxuICAgICAgYDtcblxuICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdwbGFuZXQnKTtcbiAgICAgICAgdGhpcy53b3JsZE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLnNlbGVjdFdvcmxkKHcuaW5kZXgpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLndvcmxkR3JpZC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG4gICAgdGhpcy53b3JsZE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuQ29uY2VwdE1vZGFsKGNvbmNlcHRJZDogc3RyaW5nLCBzaG93QWxsVGFiczogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGNvbmNlcHQgPSBDT05DRVBUU1tjb25jZXB0SWRdID8/IENPTkNFUFRTLnJheWxlaWdoO1xuICAgIHRoaXMuY29uY2VwdEtpY2tlci50ZXh0Q29udGVudCA9IHNob3dBbGxUYWJzID8gJ0tcdTIwMTMxMiBBVE1PU1BIRVJJQyBPUFRJQ1MgRklFTEQgR1VJREUnIDogJ05FVyBPUFRJQ1MgQ09OQ0VQVCc7XG4gICAgdGhpcy5jb25jZXB0TW9kYWxUaXRsZS50ZXh0Q29udGVudCA9IGNvbmNlcHQudGl0bGU7XG5cbiAgICBpZiAoc2hvd0FsbFRhYnMpIHtcbiAgICAgIHRoaXMuY29uY2VwdFRhYnMuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmNvbmNlcHRUYWJzLmlubmVySFRNTCA9ICcnO1xuICAgICAgZm9yIChjb25zdCBjIG9mIE9iamVjdC52YWx1ZXMoQ09OQ0VQVFMpKSB7XG4gICAgICAgIGNvbnN0IHRhYiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICB0YWIudHlwZSA9ICdidXR0b24nO1xuICAgICAgICB0YWIuY2xhc3NOYW1lID0gJ2NvbmNlcHQtdGFiJyArIChjLmlkID09PSBjb25jZXB0LmlkID8gJyBhY3RpdmUnIDogJycpO1xuICAgICAgICB0YWIudGV4dENvbnRlbnQgPSBjLnRpdGxlO1xuICAgICAgICB0YWIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgICAgIHRoaXMub3BlbkNvbmNlcHRNb2RhbChjLmlkLCB0cnVlKTtcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuY29uY2VwdFRhYnMuYXBwZW5kQ2hpbGQodGFiKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jb25jZXB0VGFicy5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICB0aGlzLmNvbmNlcHRCb2R5LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJjb25jZXB0LXNlY3Rpb25cIj5cbiAgICAgICAgPGg0PkluIFBsYWluIFdvcmRzIFx1MjAxNCAke2NvbmNlcHQuc2hvcnRUYWd9PC9oND5cbiAgICAgICAgPHA+JHtjb25jZXB0LnBsYWluRW5nbGlzaH08L3A+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJjb25jZXB0LXNlY3Rpb25cIj5cbiAgICAgICAgPGg0PkhvdyB0aGUgUGh5c2ljcyBXb3JrczwvaDQ+XG4gICAgICAgIDxwPiR7Y29uY2VwdC5ob3dJdFdvcmtzfTwvcD5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImNvbmNlcHQtc2VjdGlvblwiPlxuICAgICAgICA8aDQ+UmVhbC1Xb3JsZCBDb25uZWN0aW9uPC9oND5cbiAgICAgICAgPHA+JHtjb25jZXB0LnJlYWxXb3JsZEV4YW1wbGV9PC9wPlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgdGhpcy5yZW5kZXJUdXRvcmlhbFN0ZXAoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJUdXRvcmlhbEhpZ2hsaWdodHMoKTogdm9pZCB7XG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnLmhpZ2hsaWdodC1wdWxzZScpLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICBlbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWdobGlnaHQtcHVsc2UnKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVHV0b3JpYWxTdGVwKCk6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJUdXRvcmlhbEhpZ2hsaWdodHMoKTtcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPCAwIHx8IHRoaXMudHV0b3JpYWxTdGVwID49IFRVVE9SSUFMX1NURVBTLmxlbmd0aCkge1xuICAgICAgdGhpcy50dXRvcmlhbENhcmQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1t0aGlzLnR1dG9yaWFsU3RlcF07XG4gICAgdGhpcy50dXRvcmlhbFN0ZXBCYWRnZS50ZXh0Q29udGVudCA9IGBTVEVQICR7dGhpcy50dXRvcmlhbFN0ZXAgKyAxfSAvICR7VFVUT1JJQUxfU1RFUFMubGVuZ3RofWA7XG4gICAgdGhpcy50dXRvcmlhbFRpdGxlLnRleHRDb250ZW50ID0gc3RlcC50aXRsZTtcbiAgICB0aGlzLnR1dG9yaWFsQm9keS50ZXh0Q29udGVudCA9IHN0ZXAuYm9keTtcbiAgICB0aGlzLnR1dG9yaWFsUHJvbXB0LnRleHRDb250ZW50ID0gc3RlcC5wcm9tcHQ7XG4gICAgdGhpcy5idG5UdXRvcmlhbE5leHQudGV4dENvbnRlbnQgPSBzdGVwLmJ1dHRvbkxhYmVsO1xuICAgIHRoaXMudHV0b3JpYWxDYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgaWYgKHN0ZXAuaGlnaGxpZ2h0SWQpIHtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKHN0ZXAuaGlnaGxpZ2h0SWQpPy5jbGFzc0xpc3QuYWRkKCdoaWdobGlnaHQtcHVsc2UnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGVuZFR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJUdXRvcmlhbEhpZ2hsaWdodHMoKTtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IC0xO1xuICAgIHRoaXMudHV0b3JpYWxDYXJkLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc2F2ZURhdGEudHV0b3JpYWxEb25lID0gdHJ1ZTtcbiAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVJY29uKCk6IHZvaWQge1xuICAgIHRoaXMubXV0ZUdseXBoLmlubmVySFRNTCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJyYjMTI4MjYzOycgOiAnJiMxMjgyNjY7JztcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHRTZWM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIHRoaXMudGltZVNlYyArPSBkdFNlYztcblxuICAgIC8vIE9uIHRoZSB0aXRsZSBzY3JlZW4sIHNob3djYXNlIGEgbHVtaW5vdXMgZ29sZGVuLWhvdXIgc3VucmlzZS9zdW5zZXQgY3ljbGVcbiAgICBsZXQgcmVuZGVyUGFyYW1zID0gdGhpcy5wYXJhbXM7XG4gICAgbGV0IHJlbmRlcldvcmxkID0gdGhpcy5jdXJyZW50V29ybGQoKTtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIGNvbnN0IGN5Y2xlID0gKE1hdGguc2luKHRoaXMudGltZVNlYyAqIDAuMjggLSAwLjkpICsgMSkgKiAwLjU7IC8vIHN0YXJ0cyBuZWFyIHZpdmlkIGdvbGRlbiBob3VyXG4gICAgICByZW5kZXJXb3JsZCA9IFdPUkxEU1swXTtcbiAgICAgIHJlbmRlclBhcmFtcyA9IHtcbiAgICAgICAgc3RhclRlbXBLOiA1NzgwLFxuICAgICAgICByYXlsZWlnaDogNzAsXG4gICAgICAgIGFlcm9zb2w6IDE0LFxuICAgICAgICBhZXJvc29sVHlwZTogJ2NsZWFyJyxcbiAgICAgICAgc29sYXJFbGV2YXRpb246IDUgKyBjeWNsZSAqIDQyLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICBjb25zdCBvcHRpY3MgPSBjb21wdXRlU2t5T3B0aWNzKHJlbmRlclBhcmFtcyk7XG4gICAgdGhpcy5za3lSZW5kZXJlci5yZW5kZXIodGhpcy50aW1lU2VjLCByZW5kZXJQYXJhbXMsIG9wdGljcywgcmVuZGVyV29ybGQpO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLm9zYy5yZW5kZXIodGhpcy50aW1lU2VjLCBvcHRpY3MpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbG9vcChub3dNczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHRTZWMgPSBNYXRoLm1pbigwLjEsIE1hdGgubWF4KDAsIChub3dNcyAtIHRoaXMubGFzdFJhZk1zKSAvIDEwMDApKTtcbiAgICB0aGlzLmxhc3RSYWZNcyA9IG5vd01zO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHRTZWMpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgodCkgPT4gdGhpcy5sb29wKHQpKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dHYW1lKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCkge1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHNjcmVlbjogc2VsZi5zY3JlZW4sXG4gICAgICAgICAgbW9kZTogc2VsZi5tb2RlLFxuICAgICAgICAgIHNjb3JlOiBzZWxmLnNhdmVEYXRhLnNjb3JlLFxuICAgICAgICAgIGxpdmVzOiAzLFxuICAgICAgICAgIHdvcmxkSWQ6IHNlbGYuY3VycmVudFdvcmxkKCkuaWQsXG4gICAgICAgICAgd29ybGRJbmRleDogc2VsZi53b3JsZEluZGV4LFxuICAgICAgICAgIHdvcmxkc0NsZWFyZWQ6IE9iamVjdC5rZXlzKHNlbGYuc2F2ZURhdGEuY29tcGxldGVkV29ybGRzKS5sZW5ndGgsXG4gICAgICAgICAgdG90YWxTdGFyczogc2VsZi50b3RhbFN0YXJzKCksXG4gICAgICAgICAgbWF0Y2hQZXJjZW50OiBzZWxmLmxhc3RFdmFsLnBlcmNlbnQsXG4gICAgICAgICAgdHV0b3JpYWxTdGVwOiBzZWxmLnR1dG9yaWFsU3RlcCxcbiAgICAgICAgICBwYXJhbXM6IHsgLi4uc2VsZi5wYXJhbXMgfSxcbiAgICAgICAgICBwbGF5ZXI6IHsgeDogTWF0aC5yb3VuZChzZWxmLnBhcmFtcy5zdGFyVGVtcEspLCB5OiBNYXRoLnJvdW5kKHNlbGYucGFyYW1zLnJheWxlaWdoKSB9LFxuICAgICAgICB9O1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2VsZi5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzZWxlY3RXb3JsZChpbmRleDogbnVtYmVyKSB7XG4gICAgICAgIHNlbGYuc2VsZWN0V29ybGQoaW5kZXgsIHRydWUpO1xuICAgICAgfSxcbiAgICAgIHNldFBhcmFtcyhwYXJ0aWFsOiBQYXJ0aWFsPEF0bW9zcGhlcmVQYXJhbXM+KSB7XG4gICAgICAgIHNlbGYucGFyYW1zID0geyAuLi5zZWxmLnBhcmFtcywgLi4ucGFydGlhbCB9O1xuICAgICAgICBzZWxmLnN5bmNDb250cm9sc1VJKCk7XG4gICAgICB9LFxuICAgICAgc3VibWl0U2t5KCkge1xuICAgICAgICByZXR1cm4gc2VsZi5zdWJtaXRTa3koKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH1cbiAgbmV3IEFsaWVuU2t5U3R1ZGlvQXBwKCk7XG59XG5cbnZvaWQgYm9vdCgpO1xuIl0sCiAgIm1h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
