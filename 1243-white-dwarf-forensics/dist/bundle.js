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

  // ../tmp/pf-build-phaser-shim-1fu1ZB/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-1fu1ZB/phaser-global-shim.cjs"(exports, module) {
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
  var LabAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.38,
        sfxVolume: 0.65,
        muteStorageKey: "wd_forensics_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/space_lab_bgm.mp3",
        tick: "assets/audio/sfx_tick.wav",
        click: "assets/audio/sfx_click.wav",
        lock: "assets/audio/sfx_lock.wav",
        flare: "assets/audio/sfx_flare.wav",
        success: "assets/audio/sfx_success.wav",
        fail: "assets/audio/sfx_fail.wav",
        popup: "assets/audio/sfx_popup.wav"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.38, fadeMs: 600 });
      }
    }
    playSfx(key, opts) {
      this.manager.unlock();
      this.manager.playSfx(key, opts);
    }
    toggleMute() {
      this.manager.unlock();
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/scenes/StarScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var StarScene = class extends import_phaser.default.Scene {
    bg;
    starCore;
    starGlow;
    debrisRingInner;
    debrisRingOuter;
    flareWave;
    particleGfx;
    motes = [];
    windStreaks = [];
    elapsedSec = 0;
    starCenterX = 640;
    starCenterY = 360;
    baseRadius = 180;
    currentMix = { Fe: 50, Mg: 50, Si: 50, O: 50 };
    spectrumLocked = false;
    flareIntensity = 0;
    // 0..1
    windUrgency = 0;
    // 0..1 (higher when timer is low)
    isTitleScreen = true;
    resizeHandler;
    constructor() {
      super({ key: "StarScene" });
    }
    preload() {
      if (!this.textures.exists("deep_space")) {
        this.load.image("deep_space", "assets/backgrounds/deep_space.png");
      }
      if (!this.textures.exists("white_dwarf_core")) {
        this.load.image("white_dwarf_core", "assets/sprites/white_dwarf_core.png");
      }
      if (!this.textures.exists("debris_ring")) {
        this.load.image("debris_ring", "assets/sprites/debris_ring.png");
      }
    }
    create() {
      this.elapsedSec = 0;
      this.flareIntensity = 0;
      this.windUrgency = 0;
      this.bg = this.add.image(0, 0, "deep_space").setOrigin(0.5);
      this.starGlow = this.add.circle(0, 0, 120, 10217471, 0.16);
      this.starGlow.setBlendMode(import_phaser.default.BlendModes.ADD);
      this.debrisRingOuter = this.add.image(0, 0, "debris_ring").setOrigin(0.5);
      this.debrisRingOuter.setAlpha(0.45);
      this.debrisRingInner = this.add.image(0, 0, "debris_ring").setOrigin(0.5);
      this.debrisRingInner.setAlpha(0.92);
      this.starCore = this.add.image(0, 0, "white_dwarf_core").setOrigin(0.5);
      this.flareWave = this.add.circle(0, 0, 60, 16752412, 0);
      this.flareWave.setStrokeStyle(4, 16758531, 0);
      this.flareWave.setBlendMode(import_phaser.default.BlendModes.ADD);
      this.particleGfx = this.add.graphics();
      this.initParticles();
      this.layout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
    }
    initParticles() {
      this.motes = [];
      const palette = [16757350, 7399679, 16178810, 7532720, 16777215];
      for (let i = 0; i < 42; i++) {
        this.motes.push({
          angle: Math.PI * 2 * i / 42 + Math.random() * 0.25,
          radiusFrac: 0.56 + Math.random() * 0.62,
          speed: (0.18 + Math.random() * 0.26) * (i % 3 === 0 ? -1 : 1),
          size: 1.4 + Math.random() * 2.4,
          alpha: 0.45 + Math.random() * 0.5,
          color: palette[i % palette.length],
          eccentricity: 0.92 + Math.random() * 0.14
        });
      }
      this.windStreaks = [];
      for (let i = 0; i < 20; i++) {
        this.windStreaks.push({
          angle: Math.random() * Math.PI * 2,
          dist: 0.3 + Math.random() * 1.4,
          speed: 0.35 + Math.random() * 0.45,
          len: 14 + Math.random() * 24,
          alpha: 0.18 + Math.random() * 0.28
        });
      }
    }
    setMode(isTitle) {
      if (this.isTitleScreen !== isTitle) {
        this.isTitleScreen = isTitle;
        if (this.scale) {
          this.layout(this.scale.width, this.scale.height);
        }
      }
    }
    syncLabState(mix, locked, flareIntensity, windUrgency) {
      this.currentMix = mix;
      this.spectrumLocked = locked;
      this.flareIntensity = import_phaser.default.Math.Clamp(flareIntensity, 0, 1);
      this.windUrgency = import_phaser.default.Math.Clamp(windUrgency, 0, 1);
    }
    stepSimulation(dtSec) {
      const dt = Math.min(Math.max(dtSec, 0), 0.1);
      this.elapsedSec += dt;
      if (!this.starCore || !this.debrisRingInner) return;
      const baseStarScale = this.baseRadius * 0.92 / 512;
      const pulse = 1 + Math.sin(this.elapsedSec * 2.4) * 0.025 + this.flareIntensity * 0.08;
      this.starCore.setScale(baseStarScale * pulse);
      this.starCore.rotation = this.elapsedSec * 0.04;
      const glowScale = 1 + Math.sin(this.elapsedSec * 1.8) * 0.08 + this.flareIntensity * 0.35;
      this.starGlow.setScale(glowScale);
      this.starGlow.setFillStyle(
        this.flareIntensity > 0.15 ? 16756275 : this.spectrumLocked ? 6485428 : 10217471,
        0.16 + this.flareIntensity * 0.24 + (this.spectrumLocked ? 0.08 : 0)
      );
      const speedMult = 1 + this.windUrgency * 0.8 + this.flareIntensity * 1.2;
      this.debrisRingInner.rotation += dt * 0.22 * speedMult;
      this.debrisRingOuter.rotation -= dt * 0.11 * speedMult;
      const ringTint = this.computeRingTint();
      this.debrisRingInner.setTint(ringTint);
      this.debrisRingOuter.setTint(ringTint);
      if (this.flareIntensity > 0.02) {
        const wavePhase = this.elapsedSec * 1.4 % 1;
        const waveR = this.baseRadius * (0.42 + wavePhase * 1.15);
        this.flareWave.setPosition(this.starCenterX, this.starCenterY);
        this.flareWave.setRadius(waveR);
        this.flareWave.setStrokeStyle(
          3 + this.flareIntensity * 4,
          16754470,
          (1 - wavePhase) * this.flareIntensity * 0.78
        );
      } else {
        this.flareWave.setStrokeStyle(0, 16754470, 0);
      }
      this.particleGfx.clear();
      for (const m of this.motes) {
        m.angle += dt * m.speed * speedMult;
        const r = this.baseRadius * m.radiusFrac;
        const x = this.starCenterX + Math.cos(m.angle) * r;
        const y = this.starCenterY + Math.sin(m.angle) * r * m.eccentricity;
        const col = this.flareIntensity > 0.25 ? 16757575 : m.color;
        this.particleGfx.fillStyle(col, m.alpha);
        this.particleGfx.fillCircle(x, y, m.size);
      }
      const windAlphaBase = 0.12 + this.windUrgency * 0.35 + this.flareIntensity * 0.35;
      const windColor = this.flareIntensity > 0.2 ? 16755251 : 12119295;
      for (const w of this.windStreaks) {
        w.dist += dt * w.speed * (0.8 + this.windUrgency * 1.8 + this.flareIntensity * 1.6);
        if (w.dist > 1.75) {
          w.dist = 0.32 + Math.random() * 0.12;
          w.angle = Math.random() * Math.PI * 2;
        }
        const r0 = this.baseRadius * w.dist;
        const r1 = r0 + w.len * (1 + this.windUrgency * 0.7);
        const x0 = this.starCenterX + Math.cos(w.angle) * r0;
        const y0 = this.starCenterY + Math.sin(w.angle) * r0;
        const x1 = this.starCenterX + Math.cos(w.angle) * r1;
        const y1 = this.starCenterY + Math.sin(w.angle) * r1;
        const fade = Math.sin(Math.min(1, (w.dist - 0.3) / 1.45) * Math.PI);
        this.particleGfx.lineStyle(1.5, windColor, Math.max(0, fade * w.alpha * windAlphaBase * 2.2));
        this.particleGfx.beginPath();
        this.particleGfx.moveTo(x0, y0);
        this.particleGfx.lineTo(x1, y1);
        this.particleGfx.strokePath();
      }
    }
    computeRingTint() {
      if (this.flareIntensity > 0.2) {
        return 16758876;
      }
      const { Fe, Mg, Si, O } = this.currentMix;
      const total = Math.max(1, Fe + Mg + Si + O);
      const r = Math.min(255, Math.round(185 + (Fe * 70 + Si * 60) / total));
      const g = Math.min(255, Math.round(190 + (Mg * 65 + O * 45 + Si * 40) / total));
      const b = Math.min(255, Math.round(180 + (O * 75 + Mg * 30) / total));
      return r << 16 | g << 8 | b;
    }
    layout(width, height) {
      if (!this.bg || !this.starCore) return;
      const w = Math.max(1, width);
      const h = Math.max(1, height);
      this.bg.setPosition(w * 0.5, h * 0.5);
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setScale(bgScale * 1.03);
      const isPortrait = h > w * 1.05;
      if (this.isTitleScreen) {
        this.starCenterX = w * 0.5;
        this.starCenterY = isPortrait ? h * 0.28 : h * 0.31;
        this.baseRadius = Math.min(w, h) * (isPortrait ? 0.3 : 0.26);
      } else if (isPortrait) {
        this.starCenterX = w * 0.5;
        this.starCenterY = Math.max(132, h * 0.21);
        this.baseRadius = Math.min(w * 0.28, h * 0.13);
      } else {
        const compact = w < 900;
        this.starCenterX = w * (compact ? 0.28 : 0.31);
        this.starCenterY = h * 0.54;
        this.baseRadius = Math.min(w * (compact ? 0.21 : 0.23), h * 0.34);
      }
      this.starCore.setPosition(this.starCenterX, this.starCenterY);
      this.starGlow.setPosition(this.starCenterX, this.starCenterY);
      this.starGlow.setRadius(this.baseRadius * 0.72);
      this.debrisRingInner.setPosition(this.starCenterX, this.starCenterY);
      this.debrisRingInner.setScale(this.baseRadius * 2.08 / 512);
      this.debrisRingOuter.setPosition(this.starCenterX, this.starCenterY);
      this.debrisRingOuter.setScale(this.baseRadius * 2.52 / 512);
      this.flareWave.setPosition(this.starCenterX, this.starCenterY);
    }
    getStarPosition() {
      return { x: Math.round(this.starCenterX), y: Math.round(this.starCenterY) };
    }
    update(_time, delta) {
      this.stepSimulation(delta / 1e3);
    }
  };

  // src/data/cases.ts
  var ELEMENT_ORDER = ["Fe", "Si", "Mg", "O"];
  var ELEMENTS = {
    Fe: {
      key: "Fe",
      name: "Iron",
      wavelengthNm: 382,
      bandPositionPct: 16,
      color: "#ff9e4a",
      glowColor: "rgba(255, 158, 74, 0.55)",
      shortHint: "Heavy core metal"
    },
    Mg: {
      key: "Mg",
      name: "Magnesium",
      wavelengthNm: 517,
      bandPositionPct: 40,
      color: "#5ce6a0",
      glowColor: "rgba(92, 230, 160, 0.55)",
      shortHint: "Deep rocky mantle"
    },
    Si: {
      key: "Si",
      name: "Silicon",
      wavelengthNm: 634,
      bandPositionPct: 64,
      color: "#f5d76e",
      glowColor: "rgba(245, 215, 110, 0.55)",
      shortHint: "Silicate rock mineral"
    },
    O: {
      key: "O",
      name: "Oxygen",
      wavelengthNm: 777,
      bandPositionPct: 86,
      color: "#5cd6ff",
      glowColor: "rgba(92, 214, 255, 0.55)",
      shortHint: "Water ice & oxides"
    }
  };
  var PLANET_TYPES = [
    {
      id: "iron_core",
      title: "Earth-like Iron Core",
      shortRule: "High Iron (Fe), balanced rock",
      iconPath: "assets/sprites/planet_iron.png",
      accentColor: "#ff9e4a",
      description: "A dense rocky world with a large metallic iron core, similar to Earth or Mercury."
    },
    {
      id: "icy_crust",
      title: "Water-Rich Icy Crust",
      shortRule: "Very high Oxygen (O), low Iron",
      iconPath: "assets/sprites/planet_ice.png",
      accentColor: "#5cd6ff",
      description: "An ocean or comet-like world rich in water ice (H\u2082O), leaving huge oxygen spikes."
    },
    {
      id: "exotic_mantle",
      title: "Exotic Rocky Mantle",
      shortRule: "High Magnesium (Mg) & Silicon (Si)",
      iconPath: "assets/sprites/planet_exotic.png",
      accentColor: "#5ce6a0",
      description: "A strange mineral-rich planetary mantle packed with magnesium-silicate rock."
    }
  ];
  var CONCEPT_CARDS = {
    white_dwarf_intro: {
      id: "white_dwarf_intro",
      badge: "LAB BRIEFING 01",
      title: "What Is a Polluted White Dwarf?",
      summary: "A white dwarf is the glowing diamond-dense core left behind when a Sun-like star runs out of fuel. Its extreme gravity should pull all heavy metals down out of sight\u2014leaving only pure hydrogen and helium.",
      bullets: [
        "When we spot heavy Iron (Fe), Silicon (Si), Magnesium (Mg), or Oxygen (O) in its light, it means the dead star just shredded a nearby alien planet!",
        "Using Spectroscopy (splitting starlight into color bands), dark absorption lines reveal exactly how much of each element is floating in the debris ring.",
        "Your mission: match all 4 elemental sliders to the star\u2019s spectrum, then deduce what kind of planet was destroyed."
      ],
      realWorldNote: "Real astrophysicists use space telescopes like Hubble and JWST to read these cosmic fingerprints and learn what distant alien planets are made of inside.",
      ctaLabel: "Begin Guided Analysis"
    },
    solar_flare_intro: {
      id: "solar_flare_intro",
      badge: "HAZARD ALERT 02",
      title: "Solar Flare & Stellar Wind Interference",
      summary: "Active white dwarfs and swirling debris disks occasionally unleash magnetic bursts called Solar Flares, accompanied by steady Stellar Wind pressure.",
      bullets: [
        "Watch for an AMBER PULSE and radio static\u2014a solar flare is hitting your spectrograph sensor!",
        "Flares temporarily scramble your spectrum display and drift 1 or 2 elemental sliders off target.",
        "Stay calm: wait a moment for the static to fade or immediately re-adjust the drifted sliders before the Stellar Wind timer runs out."
      ],
      realWorldNote: "Real astronomers must filter out stellar flares, cosmic rays, and detector noise when calibrating space telescope spectra.",
      ctaLabel: "Calibrate Sensors"
    },
    mantle_chemistry_intro: {
      id: "mantle_chemistry_intro",
      badge: "LAB BRIEFING 03",
      title: "Core vs. Mantle vs. Icy Crust",
      summary: "Different parts of a shredded exoplanet leave dramatically different chemical signatures on a white dwarf:",
      bullets: [
        "Earth-like Iron Core: Strong Iron (Fe) line from a heavy metallic planetary heart.",
        "Water-Rich Icy Crust: Huge Oxygen (O) line left behind after water ice (H\u2082O) vaporizes in the star\u2019s heat.",
        "Exotic Rocky Mantle: High Magnesium (Mg) and Silicon (Si) from deep crystalline silicate rock layers."
      ],
      realWorldNote: "Because gravity sorts heavy iron to a planet\u2019s center and lighter rock and ice to the outside, white dwarf debris lets scientists perform planetary autopsies from light-years away.",
      ctaLabel: "Continue Investigation"
    }
  };
  var GLOSSARY_ENTRIES = [
    {
      term: "White Dwarf",
      definition: "The super-dense, Earth-sized glowing ember left after a medium-sized star dies. Its gravity is hundreds of thousands of times stronger than Earth\u2019s."
    },
    {
      term: "Spectroscopy",
      definition: "Splitting starlight into a rainbow spectrum to read its chemical barcode. Each element absorbs specific wavelengths of light."
    },
    {
      term: "Absorption Lines",
      definition: "Dark or distinct bands at exact wavelengths (measured in nanometers, nm) that tell scientists which elements are present and how abundant they are."
    },
    {
      term: "Solar Flare Interference",
      definition: "Sudden bursts of magnetic energy and radiation that inject amber static noise and cause instrument readings to drift."
    },
    {
      term: "Iron Core / Icy Crust / Rocky Mantle",
      definition: "Three major planetary layers: Iron (Fe) signals a metallic core; Oxygen (O) excess signals vaporized water ice; Magnesium (Mg) + Silicon (Si) signal deep silicate mantle rock."
    }
  ];
  var TUTORIAL_STEPS = [
    {
      id: "step_sliders",
      title: "Step 1 of 2 \u2014 Match the Metal Lines",
      text: "Drag the 4 Elemental Sliders (Fe, Mg, Si, O) until the bottom model lines match the star\u2019s top spectrum lines. Each dot turns GREEN when locked!",
      highlightTarget: "sliders"
    },
    {
      id: "step_deduce",
      title: "Step 2 of 2 \u2014 Identify the Shredded World",
      text: "Spectrum Locked! Notice how high Iron (Fe) is compared to the other elements. Click the matching Exoplanet Type card to file your report.",
      highlightTarget: "deduction"
    }
  ];
  var STAR_CASES = [
    {
      id: "wd_01",
      caseNumber: 1,
      catalogName: "WD 1145-B",
      nickname: "Cinder Heart",
      distanceLy: 52,
      targetMix: { Fe: 80, Mg: 42, Si: 46, O: 50 },
      initialMix: { Fe: 35, Mg: 42, Si: 20, O: 50 },
      tolerance: 7,
      timeLimitSec: 120,
      flareIntervalSec: 0,
      flareStrength: 0,
      expectedCategory: "iron_core",
      isTutorial: true,
      introConceptId: "white_dwarf_intro",
      clueBrief: "Guided Case: Adjust Fe and Si (and verify Mg & O) to align the absorption lines.",
      geochemistryReport: "Strong Iron (80%) paired with balanced Silicon and Magnesium proves this shredded world had a dense, Earth-like metallic iron core.",
      realWorldConnection: "Just like Earth, rocky exoplanets separate into a heavy iron core and silicate mantle while molten\u2014a process called planetary differentiation."
    },
    {
      id: "wd_02",
      caseNumber: 2,
      catalogName: "GD 362-A",
      nickname: "Glacial Shards",
      distanceLy: 84,
      targetMix: { Fe: 18, Mg: 24, Si: 26, O: 88 },
      initialMix: { Fe: 50, Mg: 50, Si: 50, O: 35 },
      tolerance: 7,
      timeLimitSec: 95,
      flareIntervalSec: 22,
      flareStrength: 14,
      expectedCategory: "icy_crust",
      introConceptId: "solar_flare_intro",
      clueBrief: "Watch for amber Solar Flares! Lock all 4 metal lines before the stellar wind peaks.",
      geochemistryReport: "Massive excess Oxygen (88%) with low Iron and Silicon reveals a vaporized water-rich icy crust\u2014like an alien ocean moon or giant comet!",
      realWorldConnection: "When icy worlds fall toward a white dwarf, water (H\u2082O) breaks apart: light hydrogen blends into the star, while extra oxygen stays behind as a forensic clue."
    },
    {
      id: "wd_03",
      caseNumber: 3,
      catalogName: "G 29-38X",
      nickname: "Olivine Forge",
      distanceLy: 57,
      targetMix: { Fe: 26, Mg: 84, Si: 76, O: 52 },
      initialMix: { Fe: 60, Mg: 30, Si: 30, O: 70 },
      tolerance: 6,
      timeLimitSec: 90,
      flareIntervalSec: 20,
      flareStrength: 16,
      expectedCategory: "exotic_mantle",
      introConceptId: "mantle_chemistry_intro",
      clueBrief: "Unusual green-gold mineral lines detected. Watch for flare drift on your sliders.",
      geochemistryReport: "Sky-high Magnesium (84%) and Silicon (76%) with low Iron points to an exotic silicate-rich rocky mantle, packed with minerals like olivine and pyroxene.",
      realWorldConnection: "Some polluted white dwarfs show rock mixes that do not exist anywhere in our Solar System\u2014proof that alien planets can form exotic geological crusts."
    },
    {
      id: "wd_04",
      caseNumber: 4,
      catalogName: "WD 0446-C",
      nickname: "Shattered Super-Earth",
      distanceLy: 118,
      targetMix: { Fe: 88, Mg: 36, Si: 50, O: 42 },
      initialMix: { Fe: 25, Mg: 75, Si: 20, O: 80 },
      tolerance: 6,
      timeLimitSec: 85,
      flareIntervalSec: 17,
      flareStrength: 18,
      expectedCategory: "iron_core",
      clueBrief: "High-gravity debris ring with frequent solar flares. Precision tolerance \xB16%.",
      geochemistryReport: "Extreme Iron abundance (88%) reveals the stripped metallic core of a shattered super-Earth whose outer rocky layers were torn away first.",
      realWorldConnection: "Mercury in our own Solar System has an oversized iron core, likely because a giant impact stripped away much of its rocky mantle billions of years ago."
    },
    {
      id: "wd_05",
      caseNumber: 5,
      catalogName: "PG 1225-D",
      nickname: "Comet Graveyard",
      distanceLy: 142,
      targetMix: { Fe: 14, Mg: 18, Si: 28, O: 92 },
      initialMix: { Fe: 70, Mg: 65, Si: 60, O: 20 },
      tolerance: 5,
      timeLimitSec: 80,
      flareIntervalSec: 15,
      flareStrength: 20,
      expectedCategory: "icy_crust",
      clueBrief: "Volatile debris stream! Tight \xB15% tolerance under strong stellar wind pressure.",
      geochemistryReport: "Overwhelming Oxygen (92%) with trace metals confirms a water-rich icy world from the outer frost line spiraled inward and evaporated.",
      realWorldConnection: "Discovering icy debris on dead stars tells scientists that water\u2014a key ingredient for life\u2014is common around stars across the Milky Way."
    },
    {
      id: "wd_06",
      caseNumber: 6,
      catalogName: "SDSS J1043-E",
      nickname: "Magma Mantle Titan",
      distanceLy: 205,
      targetMix: { Fe: 30, Mg: 88, Si: 82, O: 46 },
      initialMix: { Fe: 80, Mg: 20, Si: 25, O: 85 },
      tolerance: 5,
      timeLimitSec: 75,
      flareIntervalSec: 13,
      flareStrength: 22,
      expectedCategory: "exotic_mantle",
      clueBrief: "Final Forensic Challenge: Intense flare storm & \xB15% precision spectrum calibration!",
      geochemistryReport: "Peak Magnesium (88%) and Silicon (82%) reveal a deeply fractured exotic rocky mantle, completing your six-star exo-geochemistry survey!",
      realWorldConnection: "Modern astronomy surveys track hundreds of polluted white dwarfs to map how planetary systems evolve even billions of years after their host stars die."
    }
  ];

  // src/ui/SpectroscopyLab.ts
  var SpectroscopyLab = class {
    audio;
    callbacks;
    progress;
    screen = "title";
    score = 0;
    lives = 3;
    caseIndex = 0;
    timeRemaining = 120;
    playerMix = { Fe: 50, Mg: 50, Si: 50, O: 50 };
    spectrumLocked = false;
    prevLocked = false;
    // Solar flare state
    flareCooldown = 0;
    flareTimer = 0;
    flareIntensity = 0;
    // 0..1
    flareBannerTimer = 0;
    // Educational & tutorial state
    seenConcepts = /* @__PURE__ */ new Set();
    activeConcept = null;
    glossaryOpen = false;
    tutorialStep = 0;
    paused = false;
    feedbackMsg = "";
    feedbackKind = "info";
    feedbackTimer = 0;
    // DOM references
    root;
    titleOverlay;
    hudLayer;
    starBadge;
    tutorialBanner;
    spectrumCanvas;
    staticCanvas;
    flarePulseEl;
    flareAlertEl;
    modalBackdrop;
    modalContent;
    endOverlay;
    endContent;
    // Cached dynamic HUD nodes
    hudCaseLabel;
    hudScoreVal;
    hudLivesVal;
    hudTimerText;
    hudTimerFill;
    hudMuteBtn;
    matchBadge;
    deductionSection;
    deductionHint;
    feedbackToast;
    sliderInputs = /* @__PURE__ */ new Map();
    sliderValues = /* @__PURE__ */ new Map();
    sliderDots = /* @__PURE__ */ new Map();
    planetButtons = /* @__PURE__ */ new Map();
    noiseSeed = 1;
    constructor(root, audio, initialProgress, callbacks) {
      this.root = root;
      this.audio = audio;
      this.progress = { ...initialProgress };
      this.callbacks = callbacks;
      this.buildDom();
      this.bindKeyboard();
      this.renderTitleScreen();
      this.emitState();
    }
    buildDom() {
      this.root.innerHTML = `
      <!-- Amber Solar Flare Pulse & Static Noise Overlay -->
      <div id="flare-pulse" class="flare-pulse" aria-hidden="true"></div>
      <canvas id="static-canvas" class="static-canvas" aria-hidden="true"></canvas>
      <div id="flare-alert" class="flare-alert hidden" role="status">
        <span class="flare-dot"></span>
        <span>SOLAR FLARE INTERFERENCE \u2014 READINGS DRIFTING!</span>
      </div>

      <!-- Title Screen Overlay -->
      <section id="title-overlay" class="title-overlay">
        <div class="title-card">
          <div class="title-kicker">EXO-GEOCHEMISTRY OBSERVATORY</div>
          <h1 class="title-heading">WHITE DWARF<br/><span>FORENSICS</span></h1>
          <p class="title-tagline">
            Analyze pulverized alien planet debris on dead stars. Match metal absorption lines, survive solar flares, and deduce what kind of world was shredded.
          </p>
          <div id="title-stats" class="title-stats"></div>
          <div class="title-actions">
            <button id="btn-start" class="btn-primary btn-start" type="button">
              START INVESTIGATION
            </button>
            <button id="btn-title-mute" class="btn-ghost" type="button" aria-label="Toggle Sound">
              SOUND: ON
            </button>
          </div>
          <div class="title-footnote">
            K\u201312 Astronomy Lab \u2022 Interactive Tutorial Included
          </div>
        </div>
      </section>

      <!-- Active Gameplay HUD Layer -->
      <div id="hud-layer" class="hud-layer hidden">
        <!-- Top Telemetry Bar -->
        <header class="top-hud">
          <div class="hud-group hud-case-group">
            <span id="hud-case-label" class="hud-case-label">CASE 1 / 6</span>
            <span class="hud-divider">\u2022</span>
            <span class="hud-stat">SCORE <strong id="hud-score-val">0</strong></span>
            <span class="hud-stat hud-probes">PROBES <strong id="hud-lives-val">\u25CF\u25CF\u25CF</strong></span>
          </div>

          <div class="hud-wind-wrap" title="Stellar Wind Countdown">
            <div class="hud-wind-header">
              <span>STELLAR WIND</span>
              <strong id="hud-timer-text">120s</strong>
            </div>
            <div class="hud-wind-track">
              <div id="hud-timer-fill" class="hud-wind-fill"></div>
            </div>
          </div>

          <div class="hud-actions">
            <button id="btn-glossary" class="hud-icon-btn" type="button" title="Field Glossary">
              ? LAB GUIDE
            </button>
            <button id="btn-hud-mute" class="hud-icon-btn" type="button" title="Toggle Sound">
              SFX ON
            </button>
          </div>
        </header>

        <!-- Main Responsive Play Area -->
        <div class="play-grid">
          <!-- Left / Top Viewport Window over the Animated Star -->
          <div class="star-viewport-spacer">
            <div id="tutorial-banner" class="tutorial-banner hidden"></div>
            <div id="feedback-toast" class="feedback-toast hidden" role="status"></div>
            <div id="star-badge" class="star-badge"></div>
          </div>

          <!-- Right / Bottom Spectroscopy Lab Console -->
          <aside class="lab-console" aria-label="Spectroscopy Lab Console">
            <!-- 1. Live Spectroscopy Readout -->
            <section class="panel spectrum-panel">
              <div class="panel-header">
                <div class="panel-title">ABSORPTION SPECTRUM</div>
                <div id="match-badge" class="match-badge">MATCH 0%</div>
              </div>
              <div class="spectrum-canvas-wrap">
                <canvas id="spectrum-canvas" width="520" height="108"></canvas>
              </div>
              <div class="spectrum-legend">
                <span>TOP: Star\u2019s Observed Lines</span>
                <span>BOTTOM: Your Lab Mix</span>
              </div>
            </section>

            <!-- 2. Elemental Sliders -->
            <section class="panel sliders-panel" id="sliders-panel">
              <div class="panel-header">
                <div class="panel-title">ELEMENTAL MIXER</div>
                <div class="panel-subtitle" id="tolerance-hint">Tolerance \xB17%</div>
              </div>
              <div class="sliders-list" id="sliders-list"></div>
            </section>

            <!-- 3. Exoplanet Deduction Cards -->
            <section class="panel deduction-panel" id="deduction-section">
              <div class="panel-header">
                <div class="panel-title">EXOPLANET DEDUCTION</div>
                <div id="deduction-hint" class="panel-subtitle">Match spectrum to unlock</div>
              </div>
              <div class="planet-cards" id="planet-cards"></div>
            </section>
          </aside>
        </div>
      </div>

      <!-- Educational Concept / Glossary / Case Complete Modal -->
      <div id="modal-backdrop" class="modal-backdrop hidden" role="dialog" aria-modal="true">
        <div id="modal-content" class="modal-card"></div>
      </div>

      <!-- Victory / Game Over Overlay -->
      <div id="end-overlay" class="modal-backdrop hidden" role="dialog" aria-modal="true">
        <div id="end-content" class="modal-card end-card"></div>
      </div>
    `;
      this.titleOverlay = this.root.querySelector("#title-overlay");
      this.hudLayer = this.root.querySelector("#hud-layer");
      this.starBadge = this.root.querySelector("#star-badge");
      this.tutorialBanner = this.root.querySelector("#tutorial-banner");
      this.spectrumCanvas = this.root.querySelector("#spectrum-canvas");
      this.staticCanvas = this.root.querySelector("#static-canvas");
      this.flarePulseEl = this.root.querySelector("#flare-pulse");
      this.flareAlertEl = this.root.querySelector("#flare-alert");
      this.modalBackdrop = this.root.querySelector("#modal-backdrop");
      this.modalContent = this.root.querySelector("#modal-content");
      this.endOverlay = this.root.querySelector("#end-overlay");
      this.endContent = this.root.querySelector("#end-content");
      this.hudCaseLabel = this.root.querySelector("#hud-case-label");
      this.hudScoreVal = this.root.querySelector("#hud-score-val");
      this.hudLivesVal = this.root.querySelector("#hud-lives-val");
      this.hudTimerText = this.root.querySelector("#hud-timer-text");
      this.hudTimerFill = this.root.querySelector("#hud-timer-fill");
      this.hudMuteBtn = this.root.querySelector("#btn-hud-mute");
      this.matchBadge = this.root.querySelector("#match-badge");
      this.deductionSection = this.root.querySelector("#deduction-section");
      this.deductionHint = this.root.querySelector("#deduction-hint");
      this.feedbackToast = this.root.querySelector("#feedback-toast");
      const slidersList = this.root.querySelector("#sliders-list");
      for (const key of ELEMENT_ORDER) {
        const meta = ELEMENTS[key];
        const row = document.createElement("div");
        row.className = "slider-row";
        row.innerHTML = `
        <div class="slider-meta">
          <span class="el-chip" style="border-color:${meta.color}; color:${meta.color}">${meta.key}</span>
          <div class="el-name-wrap">
            <span class="el-name">${meta.name}</span>
            <span class="el-wl">${meta.wavelengthNm} nm</span>
          </div>
          <span class="el-val" id="val-${key}">50%</span>
          <span class="el-lock-dot" id="dot-${key}" title="Target Match Status"></span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          step="1"
          value="50"
          class="el-range"
          id="range-${key}"
          aria-label="${meta.name} (${meta.key}) abundance percentage"
          style="--el-color:${meta.color}"
        />
      `;
        slidersList.appendChild(row);
        const input = row.querySelector(`#range-${key}`);
        const valEl = row.querySelector(`#val-${key}`);
        const dotEl = row.querySelector(`#dot-${key}`);
        input.addEventListener("input", () => {
          if (this.screen !== "playing" || this.isModalBlocking()) return;
          const val = Number(input.value);
          this.playerMix[key] = val;
          this.audio.playSfx("tick", {
            volume: 0.4,
            rate: 0.85 + val / 100 * 0.45,
            minGapMs: 55
          });
          this.evaluateSpectrum();
          this.updateSlidersUi();
          this.drawSpectrum();
          this.emitState();
        });
        this.sliderInputs.set(key, input);
        this.sliderValues.set(key, valEl);
        this.sliderDots.set(key, dotEl);
      }
      const planetCardsWrap = this.root.querySelector("#planet-cards");
      for (const pt of PLANET_TYPES) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "planet-card locked";
        btn.dataset.category = pt.id;
        btn.style.setProperty("--card-accent", pt.accentColor);
        btn.innerHTML = `
        <img class="planet-icon" src="${pt.iconPath}" alt="${pt.title}" />
        <div class="planet-card-body">
          <div class="planet-card-title">${pt.title}</div>
          <div class="planet-card-rule">${pt.shortRule}</div>
        </div>
      `;
        btn.addEventListener("click", () => this.handleDeductionClick(pt.id));
        planetCardsWrap.appendChild(btn);
        this.planetButtons.set(pt.id, btn);
      }
      const btnStart = this.root.querySelector("#btn-start");
      btnStart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.startNewRun();
      });
      const btnTitleMute = this.root.querySelector("#btn-title-mute");
      btnTitleMute.addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        this.syncMuteLabels(muted);
      });
      this.hudMuteBtn.addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        this.syncMuteLabels(muted);
      });
      const btnGlossary = this.root.querySelector("#btn-glossary");
      btnGlossary.addEventListener("click", () => {
        this.audio.playSfx("popup");
        this.openGlossary();
      });
      this.syncMuteLabels(this.audio.isMuted());
    }
    bindKeyboard() {
      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && this.glossaryOpen) {
          this.closeModal();
          return;
        }
        if (e.key === "Enter" && this.screen === "title") {
          this.audio.unlockAndStartBgm();
          this.audio.playSfx("click");
          this.startNewRun();
          return;
        }
        if (this.screen === "playing" && !this.isModalBlocking()) {
          if (e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "d" || e.key === "D") {
            this.nudgePrimarySlider(3);
          } else if (e.key === "ArrowLeft" || e.key === "ArrowDown" || e.key === "a" || e.key === "A") {
            this.nudgePrimarySlider(-3);
          }
        }
      });
    }
    nudgePrimarySlider(delta) {
      const star = this.getCurrentCase();
      const targetKey = ELEMENT_ORDER.find((k) => Math.abs(this.playerMix[k] - star.targetMix[k]) > star.tolerance) ?? "Fe";
      const nextVal = Math.max(0, Math.min(100, Math.round(this.playerMix[targetKey] + delta)));
      if (nextVal !== this.playerMix[targetKey]) {
        this.playerMix[targetKey] = nextVal;
        this.audio.playSfx("tick", {
          volume: 0.35,
          rate: 0.85 + nextVal / 100 * 0.45,
          minGapMs: 55
        });
        this.evaluateSpectrum();
        this.updateSlidersUi();
        this.drawSpectrum();
        this.emitState();
      }
    }
    syncMuteLabels(muted) {
      const titleBtn = this.root.querySelector("#btn-title-mute");
      if (titleBtn) titleBtn.textContent = muted ? "SOUND: OFF" : "SOUND: ON";
      this.hudMuteBtn.textContent = muted ? "SFX OFF" : "SFX ON";
    }
    renderTitleScreen() {
      this.screen = "title";
      this.titleOverlay.classList.remove("hidden");
      this.hudLayer.classList.add("hidden");
      this.modalBackdrop.classList.add("hidden");
      this.endOverlay.classList.add("hidden");
      const statsEl = this.root.querySelector("#title-stats");
      if (this.progress.highScore > 0 || this.progress.casesCompleted > 0) {
        statsEl.innerHTML = `
        <span class="stat-pill">BEST SCORE: <strong>${this.progress.highScore}</strong></span>
        <span class="stat-pill">STARS SOLVED: <strong>${this.progress.casesCompleted} / ${STAR_CASES.length}</strong></span>
      `;
      } else {
        statsEl.innerHTML = `
        <span class="stat-pill">6 STAR SYSTEMS</span>
        <span class="stat-pill">4 SPECTRAL ELEMENTS</span>
        <span class="stat-pill">3 EXOPLANET CLASSES</span>
      `;
      }
    }
    startNewRun() {
      this.score = 0;
      this.lives = 3;
      this.caseIndex = 0;
      this.seenConcepts.clear();
      this.titleOverlay.classList.add("hidden");
      this.endOverlay.classList.add("hidden");
      this.hudLayer.classList.remove("hidden");
      this.loadCase(0);
    }
    getCurrentCase() {
      return STAR_CASES[Math.min(this.caseIndex, STAR_CASES.length - 1)];
    }
    loadCase(index) {
      this.caseIndex = index;
      const star = this.getCurrentCase();
      this.screen = "playing";
      this.timeRemaining = star.timeLimitSec;
      this.playerMix = { ...star.initialMix };
      this.spectrumLocked = false;
      this.prevLocked = false;
      this.flareTimer = 0;
      this.flareIntensity = 0;
      this.flareBannerTimer = 0;
      this.flareCooldown = star.flareIntervalSec > 0 ? Math.max(8, star.flareIntervalSec * 0.65) : 0;
      this.tutorialStep = star.isTutorial ? 0 : -1;
      this.feedbackMsg = "";
      this.feedbackTimer = 0;
      this.hudCaseLabel.textContent = `CASE ${star.caseNumber} / ${STAR_CASES.length}`;
      const tolHint = this.root.querySelector("#tolerance-hint");
      if (tolHint) tolHint.textContent = `Tolerance \xB1${star.tolerance}%`;
      this.starBadge.innerHTML = `
      <div class="star-badge-top">
        <span class="star-cat">${star.catalogName}</span>
        <span class="star-dist">${star.distanceLy} ly</span>
      </div>
      <div class="star-nick">${star.nickname}</div>
      <div class="star-clue">${star.clueBrief}</div>
    `;
      this.evaluateSpectrum();
      this.updateSlidersUi();
      this.updateHudUi();
      this.updateTutorialUi();
      this.drawSpectrum();
      if (!star.isTutorial && star.introConceptId && !this.seenConcepts.has(star.introConceptId)) {
        const card = CONCEPT_CARDS[star.introConceptId];
        if (card) {
          this.seenConcepts.add(star.introConceptId);
          this.openConceptModal(card);
        }
      }
      this.emitState();
    }
    isModalBlocking() {
      return Boolean(this.activeConcept || this.glossaryOpen || this.screen !== "playing");
    }
    openConceptModal(card) {
      this.activeConcept = card;
      this.glossaryOpen = false;
      this.audio.playSfx("popup");
      this.hudLayer.classList.add("hidden");
      this.modalBackdrop.classList.remove("hidden");
      this.modalContent.innerHTML = `
      <div class="modal-badge">${card.badge}</div>
      <h2 class="modal-title">${card.title}</h2>
      <p class="modal-summary">${card.summary}</p>
      <ul class="modal-bullets">
        ${card.bullets.map((b) => `<li>${b}</li>`).join("")}
      </ul>
      <div class="modal-realworld">
        <strong>Real-World Astronomy:</strong> ${card.realWorldNote}
      </div>
      <div class="modal-actions">
        <button id="btn-modal-ok" class="btn-primary" type="button">${card.ctaLabel}</button>
      </div>
    `;
      this.modalContent.querySelector("#btn-modal-ok")?.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.closeModal();
      });
      this.emitState();
    }
    openGlossary() {
      this.glossaryOpen = true;
      this.hudLayer.classList.add("hidden");
      this.modalBackdrop.classList.remove("hidden");
      this.modalContent.innerHTML = `
      <div class="modal-badge">K\u201312 FIELD GLOSSARY</div>
      <h2 class="modal-title">Exo-Geochemistry Quick Guide</h2>
      <div class="glossary-list">
        ${GLOSSARY_ENTRIES.map(
        (g) => `
          <div class="glossary-item">
            <div class="glossary-term">${g.term}</div>
            <div class="glossary-def">${g.definition}</div>
          </div>
        `
      ).join("")}
      </div>
      <div class="modal-actions">
        <button id="btn-modal-ok" class="btn-primary" type="button">Return to Lab</button>
      </div>
    `;
      this.modalContent.querySelector("#btn-modal-ok")?.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.closeModal();
      });
      this.emitState();
    }
    closeModal() {
      this.activeConcept = null;
      this.glossaryOpen = false;
      this.modalBackdrop.classList.add("hidden");
      if (this.screen === "playing") {
        this.hudLayer.classList.remove("hidden");
      }
      this.emitState();
    }
    evaluateSpectrum() {
      const star = this.getCurrentCase();
      let allWithin = true;
      let totalDiff = 0;
      for (const key of ELEMENT_ORDER) {
        const diff = Math.abs(this.playerMix[key] - star.targetMix[key]);
        totalDiff += diff;
        if (diff > star.tolerance) {
          allWithin = false;
        }
      }
      this.spectrumLocked = allWithin;
      if (this.spectrumLocked && !this.prevLocked) {
        this.audio.playSfx("lock");
        if (star.isTutorial && this.tutorialStep === 0) {
          this.tutorialStep = 1;
          this.updateTutorialUi();
        }
        this.showFeedback("Spectrum Locked! Select the shredded exoplanet type.", "good", 3.5);
      }
      this.prevLocked = this.spectrumLocked;
      const avgDiff = totalDiff / ELEMENT_ORDER.length;
      const matchPct = Math.max(0, Math.min(100, Math.round(100 - avgDiff * 1.45)));
      this.matchBadge.textContent = this.spectrumLocked ? "LOCKED 100%" : `MATCH ${matchPct}%`;
      this.matchBadge.classList.toggle("locked", this.spectrumLocked);
      this.deductionSection.classList.toggle("unlocked", this.spectrumLocked);
      this.deductionHint.textContent = this.spectrumLocked ? "Ready! Choose the planet class" : "Match all 4 lines to unlock";
      for (const [, btn] of this.planetButtons) {
        btn.classList.toggle("locked", !this.spectrumLocked);
        btn.disabled = !this.spectrumLocked;
      }
    }
    updateSlidersUi() {
      const star = this.getCurrentCase();
      for (const key of ELEMENT_ORDER) {
        const val = Math.round(this.playerMix[key]);
        const input = this.sliderInputs.get(key);
        const valEl = this.sliderValues.get(key);
        const dotEl = this.sliderDots.get(key);
        if (input) input.value = String(val);
        if (valEl) valEl.textContent = `${val}%`;
        if (dotEl) {
          const diff = Math.abs(val - star.targetMix[key]);
          const ok = diff <= star.tolerance;
          dotEl.classList.toggle("ok", ok);
          dotEl.classList.toggle("near", !ok && diff <= star.tolerance * 2.2);
        }
      }
    }
    updateTutorialUi() {
      const star = this.getCurrentCase();
      const slidersPanel = this.root.querySelector("#sliders-panel");
      slidersPanel?.classList.remove("tutorial-highlight");
      this.deductionSection.classList.remove("tutorial-highlight");
      if (!star.isTutorial || this.tutorialStep < 0 || this.tutorialStep >= TUTORIAL_STEPS.length) {
        this.tutorialBanner.classList.add("hidden");
        return;
      }
      const step = TUTORIAL_STEPS[this.tutorialStep];
      this.tutorialBanner.classList.remove("hidden");
      this.tutorialBanner.innerHTML = `
      <div class="tut-title">${step.title}</div>
      <div class="tut-text">${step.text}</div>
      ${this.tutorialStep === 0 ? `<button id="btn-tut-briefing" class="hud-icon-btn" type="button" style="margin-top:7px;">WHAT IS A WHITE DWARF?</button>` : ""}
    `;
      this.tutorialBanner.querySelector("#btn-tut-briefing")?.addEventListener("click", () => {
        const card = CONCEPT_CARDS.white_dwarf_intro;
        if (card) this.openConceptModal(card);
      });
      if (step.highlightTarget === "sliders") {
        slidersPanel?.classList.add("tutorial-highlight");
      } else if (step.highlightTarget === "deduction") {
        this.deductionSection.classList.add("tutorial-highlight");
      }
    }
    handleDeductionClick(category) {
      if (this.screen !== "playing" || !this.spectrumLocked || this.isModalBlocking()) return;
      const star = this.getCurrentCase();
      if (category === star.expectedCategory) {
        this.audio.playSfx("success");
        const timeBonus = Math.round(this.timeRemaining * 8);
        const casePoints = 500 + timeBonus;
        this.score += casePoints;
        const completedSet = new Set(this.progress.completedIds);
        completedSet.add(star.id);
        this.progress = {
          schemaVersion: 1,
          highScore: Math.max(this.progress.highScore, this.score),
          casesCompleted: Math.max(this.progress.casesCompleted, completedSet.size),
          completedIds: Array.from(completedSet)
        };
        this.callbacks.onSaveProgress(this.progress);
        this.openCaseCompleteModal(star, casePoints, timeBonus);
      } else {
        this.audio.playSfx("fail");
        this.lives = Math.max(0, this.lives - 1);
        this.updateHudUi();
        if (this.lives <= 0) {
          this.triggerGameOver("All 3 Forensic Probes lost due to misclassified planetary debris.");
        } else {
          const hint = star.expectedCategory === "iron_core" ? "Look closely: Iron (Fe) is the highest element!" : star.expectedCategory === "icy_crust" ? "Look closely: Oxygen (O) spikes far above the metals!" : "Look closely: Magnesium (Mg) and Silicon (Si) dominate!";
          this.showFeedback(`Incorrect classification (-1 Probe). ${hint}`, "bad", 4.2);
        }
        this.emitState();
      }
    }
    openCaseCompleteModal(star, casePoints, timeBonus) {
      this.screen = "case_complete";
      this.flareIntensity = 0;
      this.flareTimer = 0;
      this.updateFlareOverlay();
      this.hudLayer.classList.add("hidden");
      const matchedType = PLANET_TYPES.find((p) => p.id === star.expectedCategory);
      const isLast = this.caseIndex >= STAR_CASES.length - 1;
      this.modalBackdrop.classList.remove("hidden");
      this.modalContent.innerHTML = `
      <div class="modal-badge modal-badge-good">FORENSIC REPORT CONFIRMED</div>
      <div class="report-hero">
        <img src="${matchedType.iconPath}" alt="${matchedType.title}" class="report-icon" />
        <div>
          <h2 class="modal-title">${matchedType.title}</h2>
          <div class="report-star-line">${star.catalogName} \u2022 ${star.nickname}</div>
        </div>
      </div>
      <p class="modal-summary">${star.geochemistryReport}</p>
      <div class="modal-realworld">
        <strong>Real-World Science:</strong> ${star.realWorldConnection}
      </div>
      <div class="score-breakdown">
        <span>Base Analysis: <strong>+500</strong></span>
        <span>Stellar Wind Bonus: <strong>+${timeBonus}</strong></span>
        <span>Total Earned: <strong>+${casePoints}</strong></span>
      </div>
      <div class="modal-actions">
        <button id="btn-next-case" class="btn-primary" type="button">
          ${isLast ? "VIEW FINAL SURVEY REPORT" : `NEXT STAR: ${STAR_CASES[this.caseIndex + 1].catalogName}`}
        </button>
      </div>
    `;
      this.modalContent.querySelector("#btn-next-case")?.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.modalBackdrop.classList.add("hidden");
        if (isLast) {
          this.triggerVictory();
        } else {
          this.hudLayer.classList.remove("hidden");
          this.loadCase(this.caseIndex + 1);
        }
      });
      this.emitState();
    }
    triggerVictory() {
      this.screen = "victory";
      this.hudLayer.classList.add("hidden");
      this.endOverlay.classList.remove("hidden");
      this.endContent.innerHTML = `
      <div class="modal-badge modal-badge-good">SURVEY COMPLETE</div>
      <h2 class="modal-title">Master Exo-Geochemist!</h2>
      <p class="modal-summary">
        You analyzed all ${STAR_CASES.length} polluted white dwarfs, reading shredded alien iron cores, vaporized icy crusts, and exotic silicate mantles across the galaxy!
      </p>
      <div class="score-breakdown">
        <span>Final Score: <strong>${this.score}</strong></span>
        <span>Best Score: <strong>${this.progress.highScore}</strong></span>
        <span>Probes Left: <strong>${this.lives} / 3</strong></span>
      </div>
      <div class="modal-actions">
        <button id="btn-replay" class="btn-primary" type="button">PLAY AGAIN</button>
        <button id="btn-to-title" class="btn-ghost" type="button">TITLE SCREEN</button>
      </div>
    `;
      this.bindEndButtons();
      this.emitState();
    }
    triggerGameOver(reason) {
      this.screen = "gameover";
      this.flareIntensity = 0;
      this.flareTimer = 0;
      this.updateFlareOverlay();
      this.hudLayer.classList.add("hidden");
      this.modalBackdrop.classList.add("hidden");
      this.endOverlay.classList.remove("hidden");
      this.endContent.innerHTML = `
      <div class="modal-badge modal-badge-warn">MISSION INTERRUPTED</div>
      <h2 class="modal-title">Telemetry Lost</h2>
      <p class="modal-summary">${reason}</p>
      <div class="score-breakdown">
        <span>Score Reached: <strong>${this.score}</strong></span>
        <span>Best Score: <strong>${this.progress.highScore}</strong></span>
        <span>Case Reached: <strong>${this.caseIndex + 1} / ${STAR_CASES.length}</strong></span>
      </div>
      <div class="modal-actions">
        <button id="btn-replay" class="btn-primary" type="button">RETRY MISSION</button>
        <button id="btn-to-title" class="btn-ghost" type="button">TITLE SCREEN</button>
      </div>
    `;
      this.bindEndButtons();
      this.emitState();
    }
    bindEndButtons() {
      this.endContent.querySelector("#btn-replay")?.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.startNewRun();
      });
      this.endContent.querySelector("#btn-to-title")?.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.renderTitleScreen();
        this.emitState();
      });
    }
    triggerSolarFlare() {
      if (this.screen !== "playing") return;
      const star = this.getCurrentCase();
      const strength = Math.max(12, star.flareStrength || 15);
      this.flareTimer = 3.2;
      this.flareIntensity = 1;
      this.flareBannerTimer = 3.2;
      this.audio.playSfx("flare", { volume: 0.72 });
      const keys = [...ELEMENT_ORDER];
      for (let i = 0; i < 2; i++) {
        const pickIdx = Math.floor(Math.random() * keys.length);
        const key = keys.splice(pickIdx, 1)[0];
        const dir = Math.random() < 0.5 ? -1 : 1;
        const delta = Math.round((0.55 + Math.random() * 0.45) * strength) * dir;
        this.playerMix[key] = Math.max(0, Math.min(100, Math.round(this.playerMix[key] + delta)));
      }
      this.evaluateSpectrum();
      this.updateSlidersUi();
      this.updateFlareOverlay();
      this.drawSpectrum();
      this.emitState();
    }
    solveSpectrumForDebug() {
      if (this.screen !== "playing") return;
      const star = this.getCurrentCase();
      this.playerMix = { ...star.targetMix };
      this.evaluateSpectrum();
      this.updateSlidersUi();
      this.drawSpectrum();
      this.emitState();
    }
    setPaused(p) {
      this.paused = p;
    }
    step(dtSec) {
      const dt = Math.min(Math.max(dtSec, 0), 0.1);
      if (this.feedbackTimer > 0) {
        this.feedbackTimer = Math.max(0, this.feedbackTimer - dt);
        if (this.feedbackTimer === 0) {
          this.feedbackToast.classList.add("hidden");
        }
      }
      if (this.screen !== "playing" || this.paused || this.isModalBlocking()) {
        return;
      }
      const star = this.getCurrentCase();
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
      if (this.timeRemaining <= 0) {
        this.audio.playSfx("fail");
        this.triggerGameOver(
          `Stellar wind overwhelmed the spectrograph on ${star.catalogName} before your report was filed.`
        );
        return;
      }
      if (star.flareIntervalSec > 0) {
        this.flareCooldown -= dt;
        if (this.flareCooldown <= 0) {
          this.flareCooldown = star.flareIntervalSec;
          this.triggerSolarFlare();
        }
      }
      if (this.flareTimer > 0) {
        this.flareTimer = Math.max(0, this.flareTimer - dt);
        this.flareIntensity = Math.min(1, this.flareTimer / 2.2);
        this.flareBannerTimer = Math.max(0, this.flareBannerTimer - dt);
        this.updateFlareOverlay();
        this.drawSpectrum();
      } else if (this.flareIntensity > 0) {
        this.flareIntensity = 0;
        this.updateFlareOverlay();
        this.drawSpectrum();
      }
      this.updateHudUi();
      this.emitState();
    }
    updateHudUi() {
      const star = this.getCurrentCase();
      this.hudScoreVal.textContent = String(this.score);
      this.hudLivesVal.textContent = "\u25CF".repeat(this.lives) + "\u25CB".repeat(Math.max(0, 3 - this.lives));
      this.hudTimerText.textContent = `${Math.ceil(this.timeRemaining)}s`;
      const pct = Math.max(0, Math.min(100, this.timeRemaining / star.timeLimitSec * 100));
      this.hudTimerFill.style.width = `${pct}%`;
      this.hudTimerFill.classList.toggle("warn", pct < 35 && pct >= 16);
      this.hudTimerFill.classList.toggle("danger", pct < 16);
    }
    updateFlareOverlay() {
      const active = this.flareIntensity > 0.02;
      this.flarePulseEl.style.opacity = active ? String(0.25 + this.flareIntensity * 0.55) : "0";
      this.flareAlertEl.classList.toggle("hidden", !active);
      const ctx = this.staticCanvas.getContext("2d");
      if (!ctx) return;
      if (!active) {
        this.staticCanvas.style.opacity = "0";
        ctx.clearRect(0, 0, this.staticCanvas.width, this.staticCanvas.height);
        return;
      }
      const w = 240;
      const h = 135;
      if (this.staticCanvas.width !== w || this.staticCanvas.height !== h) {
        this.staticCanvas.width = w;
        this.staticCanvas.height = h;
      }
      this.staticCanvas.style.opacity = String(0.14 + this.flareIntensity * 0.24);
      ctx.clearRect(0, 0, w, h);
      this.noiseSeed = this.noiseSeed * 1664525 + 1013904223 >>> 0;
      let s = this.noiseSeed;
      for (let i = 0; i < 160; i++) {
        s = s * 1664525 + 1013904223 >>> 0;
        const x = s % w;
        s = s * 1664525 + 1013904223 >>> 0;
        const y = s % h;
        const len = 4 + s % 28;
        ctx.fillStyle = i % 3 === 0 ? "rgba(255, 190, 80, 0.7)" : "rgba(255, 240, 210, 0.45)";
        ctx.fillRect(x, y, len, 1.5);
      }
    }
    drawSpectrum() {
      const canvas = this.spectrumCanvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      const star = this.getCurrentCase();
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#070b16";
      ctx.fillRect(0, 0, w, h);
      const topY = 10;
      const botY = 52;
      const bandH = 34;
      const drawRainbowBand = (y) => {
        const grad = ctx.createLinearGradient(0, 0, w, 0);
        grad.addColorStop(0, "#1e2b6b");
        grad.addColorStop(0.2, "#2d72b8");
        grad.addColorStop(0.42, "#2ea888");
        grad.addColorStop(0.66, "#b8a038");
        grad.addColorStop(0.86, "#b84f3c");
        grad.addColorStop(1, "#591b2e");
        ctx.fillStyle = grad;
        ctx.globalAlpha = 0.34;
        ctx.fillRect(10, y, w - 20, bandH);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = "rgba(165, 220, 255, 0.25)";
        ctx.lineWidth = 1;
        ctx.strokeRect(10, y, w - 20, bandH);
      };
      drawRainbowBand(topY);
      drawRainbowBand(botY);
      ctx.font = 'bold 10px "Space Mono", monospace';
      ctx.fillStyle = "rgba(198, 228, 255, 0.72)";
      ctx.fillText("STAR", 14, topY + 12);
      ctx.fillText("LAB", 14, botY + 12);
      for (const key of ELEMENT_ORDER) {
        const meta = ELEMENTS[key];
        const cx = 10 + (w - 20) * meta.bandPositionPct / 100;
        const jitter = this.flareIntensity > 0.05 ? Math.sin(this.noiseSeed * 0.01 + meta.wavelengthNm) * this.flareIntensity * 7 : 0;
        const targetVal = star.targetMix[key];
        const playerVal = this.playerMix[key];
        const matched = Math.abs(playerVal - targetVal) <= star.tolerance;
        const tWidth = 4 + targetVal / 100 * 18;
        const tBarH = Math.max(4, targetVal / 100 * (bandH - 6));
        ctx.fillStyle = "rgba(4, 7, 16, 0.85)";
        ctx.fillRect(cx - tWidth / 2 + jitter, topY + 1, tWidth, bandH - 2);
        ctx.fillStyle = meta.color;
        ctx.fillRect(cx - 2.5 + jitter, topY + bandH - tBarH - 2, 5, tBarH);
        const pWidth = 4 + playerVal / 100 * 18;
        const pBarH = Math.max(4, playerVal / 100 * (bandH - 6));
        ctx.fillStyle = "rgba(4, 7, 16, 0.85)";
        ctx.fillRect(cx - pWidth / 2, botY + 1, pWidth, bandH - 2);
        ctx.fillStyle = matched ? "#66ffb2" : meta.color;
        ctx.fillRect(cx - 2.5, botY + bandH - pBarH - 2, 5, pBarH);
        ctx.strokeStyle = matched ? "rgba(102, 255, 178, 0.65)" : "rgba(255, 255, 255, 0.16)";
        ctx.setLineDash([2, 2]);
        ctx.beginPath();
        ctx.moveTo(cx, topY + bandH);
        ctx.lineTo(cx, botY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = 'bold 11px "Chakra Petch", sans-serif';
        ctx.textAlign = "center";
        ctx.fillStyle = matched ? "#66ffb2" : meta.color;
        ctx.fillText(`${meta.key} ${meta.wavelengthNm}nm`, cx, h - 5);
        ctx.textAlign = "left";
      }
      if (this.flareIntensity > 0.05) {
        ctx.fillStyle = `rgba(255, 174, 48, ${this.flareIntensity * 0.28})`;
        ctx.fillRect(0, 0, w, h);
      }
    }
    showFeedback(msg, kind, durationSec) {
      this.feedbackMsg = msg;
      this.feedbackKind = kind;
      this.feedbackTimer = durationSec;
      this.feedbackToast.textContent = msg;
      this.feedbackToast.className = `feedback-toast toast-${kind}`;
    }
    getSnapshot() {
      const star = this.getCurrentCase();
      let totalDiff = 0;
      for (const key of ELEMENT_ORDER) {
        totalDiff += Math.abs(this.playerMix[key] - star.targetMix[key]);
      }
      const matchScorePct = Math.max(
        0,
        Math.min(100, Math.round(100 - totalDiff / ELEMENT_ORDER.length * 1.45))
      );
      return {
        screen: this.screen,
        score: this.score,
        highScore: this.progress.highScore,
        lives: this.lives,
        caseIndex: this.caseIndex,
        totalCases: STAR_CASES.length,
        caseId: star.id,
        timeRemaining: Math.round(this.timeRemaining * 10) / 10,
        timeLimit: star.timeLimitSec,
        playerMix: { ...this.playerMix },
        targetMix: { ...star.targetMix },
        tolerance: star.tolerance,
        matchScorePct,
        spectrumLocked: this.spectrumLocked,
        flareActive: this.flareIntensity > 0.05,
        flareIntensity: Math.round(this.flareIntensity * 100) / 100,
        modalOpen: this.isModalBlocking(),
        tutorialStep: this.tutorialStep,
        player: this.callbacks.getStarPosition()
      };
    }
    emitState() {
      this.callbacks.onStateChange(this.getSnapshot());
    }
  };

  // src/main.ts
  var DEFAULT_PROGRESS = {
    schemaVersion: 1,
    highScore: 0,
    casesCompleted: 0,
    completedIds: []
  };
  async function hydrateProgress() {
    try {
      const raw = await loadState("wd_forensics_progress", DEFAULT_PROGRESS);
      if (!raw || typeof raw !== "object") return { ...DEFAULT_PROGRESS };
      return {
        schemaVersion: 1,
        highScore: Number.isFinite(raw.highScore) ? Number(raw.highScore) : 0,
        casesCompleted: Number.isFinite(raw.casesCompleted) ? Number(raw.casesCompleted) : 0,
        completedIds: Array.isArray(raw.completedIds) ? raw.completedIds.filter((s) => typeof s === "string") : []
      };
    } catch {
      return { ...DEFAULT_PROGRESS };
    }
  }
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 1200))
        ]);
      } catch {
      }
    }
    const audio = new LabAudio();
    void audio.preload();
    let savedProgress = await hydrateProgress();
    const starScene = new StarScene();
    const canvasHost = document.getElementById("phaser-root");
    const uiRoot = document.getElementById("ui-root");
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: canvasHost,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#050814",
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      scene: [starScene]
    });
    phaserGame.canvas?.addEventListener("webglcontextlost", (ev) => {
      ev.preventDefault();
    });
    let latestSnapshot;
    const lab = new SpectroscopyLab(uiRoot, audio, savedProgress, {
      onStateChange: (snapshot) => {
        latestSnapshot = snapshot;
        starScene.setMode(snapshot.screen === "title");
        const windUrgency = snapshot.timeLimit > 0 ? Math.max(0, 1 - snapshot.timeRemaining / snapshot.timeLimit) : 0;
        starScene.syncLabState(
          snapshot.playerMix,
          snapshot.spectrumLocked,
          snapshot.flareIntensity,
          windUrgency
        );
        if (window.game) {
          window.game.state = snapshot;
        }
      },
      onSaveProgress: (nextProgress) => {
        savedProgress = nextProgress;
        void saveState("wd_forensics_progress", savedProgress);
      },
      getStarPosition: () => starScene.getStarPosition()
    });
    latestSnapshot = lab.getSnapshot();
    registerAutoSave(() => ({ wd_forensics_progress: savedProgress }), {
      intervalMs: 15e3
    });
    let lastTime = performance.now();
    let paused = false;
    function tick(now) {
      const dtSec = Math.min(0.1, Math.max(0, (now - lastTime) / 1e3));
      lastTime = now;
      if (!paused) {
        lab.step(dtSec);
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    window.game = {
      state: latestSnapshot,
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          lab.step(dt);
          starScene.stepSimulation(dt);
        }
        window.game.state = lab.getSnapshot();
      },
      pause() {
        paused = true;
        lab.setPaused(true);
      },
      resume() {
        paused = false;
        lab.setPaused(false);
      },
      triggerFlare() {
        lab.triggerSolarFlare();
      },
      solveSpectrum() {
        lab.solveSpectrumForDebug();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTFmdTFaQi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9TdGFyU2NlbmUudHMiLCAiLi4vc3JjL2RhdGEvY2FzZXMudHMiLCAiLi4vc3JjL3VpL1NwZWN0cm9zY29weUxhYi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgTGFiQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IFN0YXJTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1N0YXJTY2VuZSc7XG5pbXBvcnQgeyBHYW1lU3RhdGVTbmFwc2hvdCwgUGVyc2lzdGVkUHJvZ3Jlc3MgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IFNwZWN0cm9zY29weUxhYiB9IGZyb20gJy4vdWkvU3BlY3Ryb3Njb3B5TGFiJztcblxuY29uc3QgREVGQVVMVF9QUk9HUkVTUzogUGVyc2lzdGVkUHJvZ3Jlc3MgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGhpZ2hTY29yZTogMCxcbiAgY2FzZXNDb21wbGV0ZWQ6IDAsXG4gIGNvbXBsZXRlZElkczogW11cbn07XG5cbmFzeW5jIGZ1bmN0aW9uIGh5ZHJhdGVQcm9ncmVzcygpOiBQcm9taXNlPFBlcnNpc3RlZFByb2dyZXNzPiB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8UGVyc2lzdGVkUHJvZ3Jlc3M+Pignd2RfZm9yZW5zaWNzX3Byb2dyZXNzJywgREVGQVVMVF9QUk9HUkVTUyk7XG4gICAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHJldHVybiB7IC4uLkRFRkFVTFRfUFJPR1JFU1MgfTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdy5oaWdoU2NvcmUpID8gTnVtYmVyKHJhdy5oaWdoU2NvcmUpIDogMCxcbiAgICAgIGNhc2VzQ29tcGxldGVkOiBOdW1iZXIuaXNGaW5pdGUocmF3LmNhc2VzQ29tcGxldGVkKSA/IE51bWJlcihyYXcuY2FzZXNDb21wbGV0ZWQpIDogMCxcbiAgICAgIGNvbXBsZXRlZElkczogQXJyYXkuaXNBcnJheShyYXcuY29tcGxldGVkSWRzKSA/IHJhdy5jb21wbGV0ZWRJZHMuZmlsdGVyKChzKSA9PiB0eXBlb2YgcyA9PT0gJ3N0cmluZycpIDogW11cbiAgICB9O1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1BST0dSRVNTIH07XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3IgYnVuZGxlZCBvZmZsaW5lIE9GTCBmb250cyBzbyBDYW52YXMgJiBET00gdHlwb2dyYXBoeSByZW5kZXIgY3Jpc3BseVxuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDEyMDApKVxuICAgICAgXSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIGV2ZW4gaWYgZm9udCByZWFkaW5lc3MgcmVqZWN0c1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGF1ZGlvID0gbmV3IExhYkF1ZGlvKCk7XG4gIHZvaWQgYXVkaW8ucHJlbG9hZCgpO1xuXG4gIGxldCBzYXZlZFByb2dyZXNzID0gYXdhaXQgaHlkcmF0ZVByb2dyZXNzKCk7XG5cbiAgY29uc3Qgc3RhclNjZW5lID0gbmV3IFN0YXJTY2VuZSgpO1xuICBjb25zdCBjYW52YXNIb3N0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BoYXNlci1yb290JykhO1xuICBjb25zdCB1aVJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktcm9vdCcpITtcblxuICBjb25zdCBwaGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6IGNhbnZhc0hvc3QsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNTA4MTQnLFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInXG4gICAgfSxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVJcbiAgICB9LFxuICAgIHNjZW5lOiBbc3RhclNjZW5lXVxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgcGhhc2VyR2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXYpID0+IHtcbiAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcblxuICBsZXQgbGF0ZXN0U25hcHNob3Q6IEdhbWVTdGF0ZVNuYXBzaG90O1xuXG4gIGNvbnN0IGxhYiA9IG5ldyBTcGVjdHJvc2NvcHlMYWIodWlSb290LCBhdWRpbywgc2F2ZWRQcm9ncmVzcywge1xuICAgIG9uU3RhdGVDaGFuZ2U6IChzbmFwc2hvdCkgPT4ge1xuICAgICAgbGF0ZXN0U25hcHNob3QgPSBzbmFwc2hvdDtcbiAgICAgIHN0YXJTY2VuZS5zZXRNb2RlKHNuYXBzaG90LnNjcmVlbiA9PT0gJ3RpdGxlJyk7XG4gICAgICBjb25zdCB3aW5kVXJnZW5jeSA9XG4gICAgICAgIHNuYXBzaG90LnRpbWVMaW1pdCA+IDAgPyBNYXRoLm1heCgwLCAxIC0gc25hcHNob3QudGltZVJlbWFpbmluZyAvIHNuYXBzaG90LnRpbWVMaW1pdCkgOiAwO1xuICAgICAgc3RhclNjZW5lLnN5bmNMYWJTdGF0ZShcbiAgICAgICAgc25hcHNob3QucGxheWVyTWl4LFxuICAgICAgICBzbmFwc2hvdC5zcGVjdHJ1bUxvY2tlZCxcbiAgICAgICAgc25hcHNob3QuZmxhcmVJbnRlbnNpdHksXG4gICAgICAgIHdpbmRVcmdlbmN5XG4gICAgICApO1xuICAgICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICAgIHdpbmRvdy5nYW1lLnN0YXRlID0gc25hcHNob3Q7XG4gICAgICB9XG4gICAgfSxcbiAgICBvblNhdmVQcm9ncmVzczogKG5leHRQcm9ncmVzcykgPT4ge1xuICAgICAgc2F2ZWRQcm9ncmVzcyA9IG5leHRQcm9ncmVzcztcbiAgICAgIHZvaWQgc2F2ZVN0YXRlKCd3ZF9mb3JlbnNpY3NfcHJvZ3Jlc3MnLCBzYXZlZFByb2dyZXNzKTtcbiAgICB9LFxuICAgIGdldFN0YXJQb3NpdGlvbjogKCkgPT4gc3RhclNjZW5lLmdldFN0YXJQb3NpdGlvbigpXG4gIH0pO1xuXG4gIGxhdGVzdFNuYXBzaG90ID0gbGFiLmdldFNuYXBzaG90KCk7XG5cbiAgLy8gQXV0by1zYXZlIHByb2dyZXNzIG9uIHRhYiBjbG9zZSBvciBwZXJpb2RpYyBpbnRlcnZhbFxuICByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IHdkX2ZvcmVuc2ljc19wcm9ncmVzczogc2F2ZWRQcm9ncmVzcyB9KSwge1xuICAgIGludGVydmFsTXM6IDE1MDAwXG4gIH0pO1xuXG4gIC8vIEZpeGVkLXRpbWVzdGVwIHJBRiBsb29wIGRyaXZpbmcgdGhlIGxhYiB0aW1lciAmIGZsYXJlIGRlY2F5IGNsZWFubHlcbiAgbGV0IGxhc3RUaW1lID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gIGxldCBwYXVzZWQgPSBmYWxzZTtcblxuICBmdW5jdGlvbiB0aWNrKG5vdzogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHRTZWMgPSBNYXRoLm1pbigwLjEsIE1hdGgubWF4KDAsIChub3cgLSBsYXN0VGltZSkgLyAxMDAwKSk7XG4gICAgbGFzdFRpbWUgPSBub3c7XG4gICAgaWYgKCFwYXVzZWQpIHtcbiAgICAgIGxhYi5zdGVwKGR0U2VjKTtcbiAgICB9XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICB9XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyBkZWJ1Zy9wbGF5dGVzdCBoYW5kbGUgb24gd2luZG93LmdhbWVcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgc3RhdGU6IGxhdGVzdFNuYXBzaG90LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAwLjA1KSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBsYWIuc3RlcChkdCk7XG4gICAgICAgIHN0YXJTY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB9XG4gICAgICB3aW5kb3cuZ2FtZSEuc3RhdGUgPSBsYWIuZ2V0U25hcHNob3QoKTtcbiAgICB9LFxuICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgcGF1c2VkID0gdHJ1ZTtcbiAgICAgIGxhYi5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfSxcbiAgICByZXN1bWUoKTogdm9pZCB7XG4gICAgICBwYXVzZWQgPSBmYWxzZTtcbiAgICAgIGxhYi5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0sXG4gICAgdHJpZ2dlckZsYXJlKCk6IHZvaWQge1xuICAgICAgbGFiLnRyaWdnZXJTb2xhckZsYXJlKCk7XG4gICAgfSxcbiAgICBzb2x2ZVNwZWN0cnVtKCk6IHZvaWQge1xuICAgICAgbGFiLnNvbHZlU3BlY3RydW1Gb3JEZWJ1ZygpO1xuICAgIH1cbiAgfTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICd0aWNrJ1xuICB8ICdjbGljaydcbiAgfCAnbG9jaydcbiAgfCAnZmxhcmUnXG4gIHwgJ3N1Y2Nlc3MnXG4gIHwgJ2ZhaWwnXG4gIHwgJ3BvcHVwJztcblxuZXhwb3J0IGNsYXNzIExhYkF1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zOCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnd2RfZm9yZW5zaWNzX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDVcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMubWFuYWdlci5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9zcGFjZV9sYWJfYmdtLm1wMycsXG4gICAgICB0aWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF90aWNrLndhdicsXG4gICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgIGxvY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2xvY2sud2F2JyxcbiAgICAgIGZsYXJlOiAnYXNzZXRzL2F1ZGlvL3NmeF9mbGFyZS53YXYnLFxuICAgICAgc3VjY2VzczogJ2Fzc2V0cy9hdWRpby9zZnhfc3VjY2Vzcy53YXYnLFxuICAgICAgZmFpbDogJ2Fzc2V0cy9hdWRpby9zZnhfZmFpbC53YXYnLFxuICAgICAgcG9wdXA6ICdhc3NldHMvYXVkaW8vc2Z4X3BvcHVwLndhdidcbiAgICB9KTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zOCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheVNmeChrZXk6IFNmeEtleSwgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyByYXRlPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXI7IG1pbkdhcE1zPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoa2V5LCBvcHRzKTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEVsZW1lbnRNaXggfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBEZWJyaXNNb3RlIHtcbiAgYW5nbGU6IG51bWJlcjtcbiAgcmFkaXVzRnJhYzogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGVjY2VudHJpY2l0eTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgV2luZFN0cmVhayB7XG4gIGFuZ2xlOiBudW1iZXI7XG4gIGRpc3Q6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgbGVuOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBTdGFyU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHN0YXJDb3JlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHN0YXJHbG93ITogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgcHJpdmF0ZSBkZWJyaXNSaW5nSW5uZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZGVicmlzUmluZ091dGVyITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGZsYXJlV2F2ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIHByaXZhdGUgcGFydGljbGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSBtb3RlczogRGVicmlzTW90ZVtdID0gW107XG4gIHByaXZhdGUgd2luZFN0cmVha3M6IFdpbmRTdHJlYWtbXSA9IFtdO1xuICBwcml2YXRlIGVsYXBzZWRTZWMgPSAwO1xuXG4gIHByaXZhdGUgc3RhckNlbnRlclggPSA2NDA7XG4gIHByaXZhdGUgc3RhckNlbnRlclkgPSAzNjA7XG4gIHByaXZhdGUgYmFzZVJhZGl1cyA9IDE4MDtcblxuICBwcml2YXRlIGN1cnJlbnRNaXg6IEVsZW1lbnRNaXggPSB7IEZlOiA1MCwgTWc6IDUwLCBTaTogNTAsIE86IDUwIH07XG4gIHByaXZhdGUgc3BlY3RydW1Mb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBmbGFyZUludGVuc2l0eSA9IDA7IC8vIDAuLjFcbiAgcHJpdmF0ZSB3aW5kVXJnZW5jeSA9IDA7IC8vIDAuLjEgKGhpZ2hlciB3aGVuIHRpbWVyIGlzIGxvdylcbiAgcHJpdmF0ZSBpc1RpdGxlU2NyZWVuID0gdHJ1ZTtcblxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdTdGFyU2NlbmUnIH0pO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdkZWVwX3NwYWNlJykpIHtcbiAgICAgIHRoaXMubG9hZC5pbWFnZSgnZGVlcF9zcGFjZScsICdhc3NldHMvYmFja2dyb3VuZHMvZGVlcF9zcGFjZS5wbmcnKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnd2hpdGVfZHdhcmZfY29yZScpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ3doaXRlX2R3YXJmX2NvcmUnLCAnYXNzZXRzL3Nwcml0ZXMvd2hpdGVfZHdhcmZfY29yZS5wbmcnKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnZGVicmlzX3JpbmcnKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCdkZWJyaXNfcmluZycsICdhc3NldHMvc3ByaXRlcy9kZWJyaXNfcmluZy5wbmcnKTtcbiAgICB9XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkU2VjID0gMDtcbiAgICB0aGlzLmZsYXJlSW50ZW5zaXR5ID0gMDtcbiAgICB0aGlzLndpbmRVcmdlbmN5ID0gMDtcblxuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZGVlcF9zcGFjZScpLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gU3VidGxlIHJhZGlhbCBhdG1vc3BoZXJpYyBnbG93IGJlaGluZCB0aGUgd2hpdGUgZHdhcmZcbiAgICB0aGlzLnN0YXJHbG93ID0gdGhpcy5hZGQuY2lyY2xlKDAsIDAsIDEyMCwgMHg5YmU3ZmYsIDAuMTYpO1xuICAgIHRoaXMuc3Rhckdsb3cuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERCk7XG5cbiAgICAvLyBPdXRlciBmYWludCBjb3VudGVyLXJvdGF0aW5nIGRlYnJpcyByaW5nXG4gICAgdGhpcy5kZWJyaXNSaW5nT3V0ZXIgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZGVicmlzX3JpbmcnKS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmRlYnJpc1JpbmdPdXRlci5zZXRBbHBoYSgwLjQ1KTtcblxuICAgIC8vIElubmVyIGJyaWdodCBwbGFuZXRhcnkgYWNjcmV0aW9uIHJpbmdcbiAgICB0aGlzLmRlYnJpc1JpbmdJbm5lciA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdkZWJyaXNfcmluZycpLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuZGVicmlzUmluZ0lubmVyLnNldEFscGhhKDAuOTIpO1xuXG4gICAgLy8gQ2VudHJhbCBibGF6aW5nIGRpYW1vbmQtd2hpdGUgZHdhcmYgc3RhclxuICAgIHRoaXMuc3RhckNvcmUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnd2hpdGVfZHdhcmZfY29yZScpLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gQW1iZXIgc29sYXIgZmxhcmUgc2hvY2t3YXZlIHJpbmdcbiAgICB0aGlzLmZsYXJlV2F2ZSA9IHRoaXMuYWRkLmNpcmNsZSgwLCAwLCA2MCwgMHhmZjlmMWMsIDApO1xuICAgIHRoaXMuZmxhcmVXYXZlLnNldFN0cm9rZVN0eWxlKDQsIDB4ZmZiNzAzLCAwKTtcbiAgICB0aGlzLmZsYXJlV2F2ZS5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKTtcblxuICAgIC8vIFByb2NlZHVyYWwgb3JiaXRpbmcgZHVzdCAmIHN0ZWxsYXIgd2luZCBzdHJlYWsgbGF5ZXJcbiAgICB0aGlzLnBhcnRpY2xlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIHRoaXMuaW5pdFBhcnRpY2xlcygpO1xuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGluaXRQYXJ0aWNsZXMoKTogdm9pZCB7XG4gICAgdGhpcy5tb3RlcyA9IFtdO1xuICAgIGNvbnN0IHBhbGV0dGUgPSBbMHhmZmIyNjYsIDB4NzBlOGZmLCAweGY2ZGU3YSwgMHg3MmYwYjAsIDB4ZmZmZmZmXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQyOyBpKyspIHtcbiAgICAgIHRoaXMubW90ZXMucHVzaCh7XG4gICAgICAgIGFuZ2xlOiAoTWF0aC5QSSAqIDIgKiBpKSAvIDQyICsgTWF0aC5yYW5kb20oKSAqIDAuMjUsXG4gICAgICAgIHJhZGl1c0ZyYWM6IDAuNTYgKyBNYXRoLnJhbmRvbSgpICogMC42MixcbiAgICAgICAgc3BlZWQ6ICgwLjE4ICsgTWF0aC5yYW5kb20oKSAqIDAuMjYpICogKGkgJSAzID09PSAwID8gLTEgOiAxKSxcbiAgICAgICAgc2l6ZTogMS40ICsgTWF0aC5yYW5kb20oKSAqIDIuNCxcbiAgICAgICAgYWxwaGE6IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC41LFxuICAgICAgICBjb2xvcjogcGFsZXR0ZVtpICUgcGFsZXR0ZS5sZW5ndGhdLFxuICAgICAgICBlY2NlbnRyaWNpdHk6IDAuOTIgKyBNYXRoLnJhbmRvbSgpICogMC4xNFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy53aW5kU3RyZWFrcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjA7IGkrKykge1xuICAgICAgdGhpcy53aW5kU3RyZWFrcy5wdXNoKHtcbiAgICAgICAgYW5nbGU6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgZGlzdDogMC4zICsgTWF0aC5yYW5kb20oKSAqIDEuNCxcbiAgICAgICAgc3BlZWQ6IDAuMzUgKyBNYXRoLnJhbmRvbSgpICogMC40NSxcbiAgICAgICAgbGVuOiAxNCArIE1hdGgucmFuZG9tKCkgKiAyNCxcbiAgICAgICAgYWxwaGE6IDAuMTggKyBNYXRoLnJhbmRvbSgpICogMC4yOFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldE1vZGUoaXNUaXRsZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzVGl0bGVTY3JlZW4gIT09IGlzVGl0bGUpIHtcbiAgICAgIHRoaXMuaXNUaXRsZVNjcmVlbiA9IGlzVGl0bGU7XG4gICAgICBpZiAodGhpcy5zY2FsZSkge1xuICAgICAgICB0aGlzLmxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN5bmNMYWJTdGF0ZShcbiAgICBtaXg6IEVsZW1lbnRNaXgsXG4gICAgbG9ja2VkOiBib29sZWFuLFxuICAgIGZsYXJlSW50ZW5zaXR5OiBudW1iZXIsXG4gICAgd2luZFVyZ2VuY3k6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRNaXggPSBtaXg7XG4gICAgdGhpcy5zcGVjdHJ1bUxvY2tlZCA9IGxvY2tlZDtcbiAgICB0aGlzLmZsYXJlSW50ZW5zaXR5ID0gUGhhc2VyLk1hdGguQ2xhbXAoZmxhcmVJbnRlbnNpdHksIDAsIDEpO1xuICAgIHRoaXMud2luZFVyZ2VuY3kgPSBQaGFzZXIuTWF0aC5DbGFtcCh3aW5kVXJnZW5jeSwgMCwgMSk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHRTZWM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oTWF0aC5tYXgoZHRTZWMsIDApLCAwLjEpO1xuICAgIHRoaXMuZWxhcHNlZFNlYyArPSBkdDtcblxuICAgIGlmICghdGhpcy5zdGFyQ29yZSB8fCAhdGhpcy5kZWJyaXNSaW5nSW5uZXIpIHJldHVybjtcblxuICAgIC8vIEdlbnRsZSBzdGFyIHB1bHNlICsgZmxhcmUgc3VyZ2VcbiAgICBjb25zdCBiYXNlU3RhclNjYWxlID0gKHRoaXMuYmFzZVJhZGl1cyAqIDAuOTIpIC8gNTEyO1xuICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMuZWxhcHNlZFNlYyAqIDIuNCkgKiAwLjAyNSArIHRoaXMuZmxhcmVJbnRlbnNpdHkgKiAwLjA4O1xuICAgIHRoaXMuc3RhckNvcmUuc2V0U2NhbGUoYmFzZVN0YXJTY2FsZSAqIHB1bHNlKTtcbiAgICB0aGlzLnN0YXJDb3JlLnJvdGF0aW9uID0gdGhpcy5lbGFwc2VkU2VjICogMC4wNDtcblxuICAgIC8vIEdsb3cgaGFsb1xuICAgIGNvbnN0IGdsb3dTY2FsZSA9IDEgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRTZWMgKiAxLjgpICogMC4wOCArIHRoaXMuZmxhcmVJbnRlbnNpdHkgKiAwLjM1O1xuICAgIHRoaXMuc3Rhckdsb3cuc2V0U2NhbGUoZ2xvd1NjYWxlKTtcbiAgICB0aGlzLnN0YXJHbG93LnNldEZpbGxTdHlsZShcbiAgICAgIHRoaXMuZmxhcmVJbnRlbnNpdHkgPiAwLjE1ID8gMHhmZmFlMzMgOiB0aGlzLnNwZWN0cnVtTG9ja2VkID8gMHg2MmY1YjQgOiAweDliZTdmZixcbiAgICAgIDAuMTYgKyB0aGlzLmZsYXJlSW50ZW5zaXR5ICogMC4yNCArICh0aGlzLnNwZWN0cnVtTG9ja2VkID8gMC4wOCA6IDApXG4gICAgKTtcblxuICAgIC8vIERlYnJpcyByaW5ncyByb3RhdGUgc21vb3RobHk7IHNwZWVkIGluY3JlYXNlcyBzbGlnaHRseSB1bmRlciBzdGVsbGFyIHdpbmQgcHJlc3N1cmVcbiAgICBjb25zdCBzcGVlZE11bHQgPSAxICsgdGhpcy53aW5kVXJnZW5jeSAqIDAuOCArIHRoaXMuZmxhcmVJbnRlbnNpdHkgKiAxLjI7XG4gICAgdGhpcy5kZWJyaXNSaW5nSW5uZXIucm90YXRpb24gKz0gZHQgKiAwLjIyICogc3BlZWRNdWx0O1xuICAgIHRoaXMuZGVicmlzUmluZ091dGVyLnJvdGF0aW9uIC09IGR0ICogMC4xMSAqIHNwZWVkTXVsdDtcblxuICAgIC8vIFRpbnQgZGVicmlzIHJpbmcgc3VidGx5IHRvd2FyZCBkb21pbmFudCBlbGVtZW50YWwgbWl4IG9yIGFtYmVyIGZsYXJlXG4gICAgY29uc3QgcmluZ1RpbnQgPSB0aGlzLmNvbXB1dGVSaW5nVGludCgpO1xuICAgIHRoaXMuZGVicmlzUmluZ0lubmVyLnNldFRpbnQocmluZ1RpbnQpO1xuICAgIHRoaXMuZGVicmlzUmluZ091dGVyLnNldFRpbnQocmluZ1RpbnQpO1xuXG4gICAgLy8gQW1iZXIgZmxhcmUgc2hvY2t3YXZlXG4gICAgaWYgKHRoaXMuZmxhcmVJbnRlbnNpdHkgPiAwLjAyKSB7XG4gICAgICBjb25zdCB3YXZlUGhhc2UgPSAodGhpcy5lbGFwc2VkU2VjICogMS40KSAlIDE7XG4gICAgICBjb25zdCB3YXZlUiA9IHRoaXMuYmFzZVJhZGl1cyAqICgwLjQyICsgd2F2ZVBoYXNlICogMS4xNSk7XG4gICAgICB0aGlzLmZsYXJlV2F2ZS5zZXRQb3NpdGlvbih0aGlzLnN0YXJDZW50ZXJYLCB0aGlzLnN0YXJDZW50ZXJZKTtcbiAgICAgIHRoaXMuZmxhcmVXYXZlLnNldFJhZGl1cyh3YXZlUik7XG4gICAgICB0aGlzLmZsYXJlV2F2ZS5zZXRTdHJva2VTdHlsZShcbiAgICAgICAgMyArIHRoaXMuZmxhcmVJbnRlbnNpdHkgKiA0LFxuICAgICAgICAweGZmYTcyNixcbiAgICAgICAgKDEgLSB3YXZlUGhhc2UpICogdGhpcy5mbGFyZUludGVuc2l0eSAqIDAuNzhcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZmxhcmVXYXZlLnNldFN0cm9rZVN0eWxlKDAsIDB4ZmZhNzI2LCAwKTtcbiAgICB9XG5cbiAgICAvLyBEcmF3IG9yYml0aW5nIGRlYnJpcyBtb3RlcyBhbmQgb3V0d2FyZCBzdGVsbGFyIHdpbmQgc3RyZWFrc1xuICAgIHRoaXMucGFydGljbGVHZnguY2xlYXIoKTtcblxuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vdGVzKSB7XG4gICAgICBtLmFuZ2xlICs9IGR0ICogbS5zcGVlZCAqIHNwZWVkTXVsdDtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLmJhc2VSYWRpdXMgKiBtLnJhZGl1c0ZyYWM7XG4gICAgICBjb25zdCB4ID0gdGhpcy5zdGFyQ2VudGVyWCArIE1hdGguY29zKG0uYW5nbGUpICogcjtcbiAgICAgIGNvbnN0IHkgPSB0aGlzLnN0YXJDZW50ZXJZICsgTWF0aC5zaW4obS5hbmdsZSkgKiByICogbS5lY2NlbnRyaWNpdHk7XG4gICAgICBjb25zdCBjb2wgPSB0aGlzLmZsYXJlSW50ZW5zaXR5ID4gMC4yNSA/IDB4ZmZiMzQ3IDogbS5jb2xvcjtcbiAgICAgIHRoaXMucGFydGljbGVHZnguZmlsbFN0eWxlKGNvbCwgbS5hbHBoYSk7XG4gICAgICB0aGlzLnBhcnRpY2xlR2Z4LmZpbGxDaXJjbGUoeCwgeSwgbS5zaXplKTtcbiAgICB9XG5cbiAgICBjb25zdCB3aW5kQWxwaGFCYXNlID0gMC4xMiArIHRoaXMud2luZFVyZ2VuY3kgKiAwLjM1ICsgdGhpcy5mbGFyZUludGVuc2l0eSAqIDAuMzU7XG4gICAgY29uc3Qgd2luZENvbG9yID0gdGhpcy5mbGFyZUludGVuc2l0eSA+IDAuMiA/IDB4ZmZhYTMzIDogMHhiOGVjZmY7XG4gICAgZm9yIChjb25zdCB3IG9mIHRoaXMud2luZFN0cmVha3MpIHtcbiAgICAgIHcuZGlzdCArPSBkdCAqIHcuc3BlZWQgKiAoMC44ICsgdGhpcy53aW5kVXJnZW5jeSAqIDEuOCArIHRoaXMuZmxhcmVJbnRlbnNpdHkgKiAxLjYpO1xuICAgICAgaWYgKHcuZGlzdCA+IDEuNzUpIHtcbiAgICAgICAgdy5kaXN0ID0gMC4zMiArIE1hdGgucmFuZG9tKCkgKiAwLjEyO1xuICAgICAgICB3LmFuZ2xlID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgfVxuICAgICAgY29uc3QgcjAgPSB0aGlzLmJhc2VSYWRpdXMgKiB3LmRpc3Q7XG4gICAgICBjb25zdCByMSA9IHIwICsgdy5sZW4gKiAoMSArIHRoaXMud2luZFVyZ2VuY3kgKiAwLjcpO1xuICAgICAgY29uc3QgeDAgPSB0aGlzLnN0YXJDZW50ZXJYICsgTWF0aC5jb3Mody5hbmdsZSkgKiByMDtcbiAgICAgIGNvbnN0IHkwID0gdGhpcy5zdGFyQ2VudGVyWSArIE1hdGguc2luKHcuYW5nbGUpICogcjA7XG4gICAgICBjb25zdCB4MSA9IHRoaXMuc3RhckNlbnRlclggKyBNYXRoLmNvcyh3LmFuZ2xlKSAqIHIxO1xuICAgICAgY29uc3QgeTEgPSB0aGlzLnN0YXJDZW50ZXJZICsgTWF0aC5zaW4ody5hbmdsZSkgKiByMTtcbiAgICAgIGNvbnN0IGZhZGUgPSBNYXRoLnNpbihNYXRoLm1pbigxLCAody5kaXN0IC0gMC4zKSAvIDEuNDUpICogTWF0aC5QSSk7XG4gICAgICB0aGlzLnBhcnRpY2xlR2Z4LmxpbmVTdHlsZSgxLjUsIHdpbmRDb2xvciwgTWF0aC5tYXgoMCwgZmFkZSAqIHcuYWxwaGEgKiB3aW5kQWxwaGFCYXNlICogMi4yKSk7XG4gICAgICB0aGlzLnBhcnRpY2xlR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5wYXJ0aWNsZUdmeC5tb3ZlVG8oeDAsIHkwKTtcbiAgICAgIHRoaXMucGFydGljbGVHZngubGluZVRvKHgxLCB5MSk7XG4gICAgICB0aGlzLnBhcnRpY2xlR2Z4LnN0cm9rZVBhdGgoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVSaW5nVGludCgpOiBudW1iZXIge1xuICAgIGlmICh0aGlzLmZsYXJlSW50ZW5zaXR5ID4gMC4yKSB7XG4gICAgICByZXR1cm4gMHhmZmI4NWM7XG4gICAgfVxuICAgIGNvbnN0IHsgRmUsIE1nLCBTaSwgTyB9ID0gdGhpcy5jdXJyZW50TWl4O1xuICAgIGNvbnN0IHRvdGFsID0gTWF0aC5tYXgoMSwgRmUgKyBNZyArIFNpICsgTyk7XG4gICAgLy8gQmxlbmQgc3VidGxlIGVsZW1lbnRhbCBodWVzIHdoaWxlIGtlZXBpbmcgd2hpdGUtc3RhciBicmlnaHRuZXNzIGhpZ2hcbiAgICBjb25zdCByID0gTWF0aC5taW4oMjU1LCBNYXRoLnJvdW5kKDE4NSArIChGZSAqIDcwICsgU2kgKiA2MCkgLyB0b3RhbCkpO1xuICAgIGNvbnN0IGcgPSBNYXRoLm1pbigyNTUsIE1hdGgucm91bmQoMTkwICsgKE1nICogNjUgKyBPICogNDUgKyBTaSAqIDQwKSAvIHRvdGFsKSk7XG4gICAgY29uc3QgYiA9IE1hdGgubWluKDI1NSwgTWF0aC5yb3VuZCgxODAgKyAoTyAqIDc1ICsgTWcgKiAzMCkgLyB0b3RhbCkpO1xuICAgIHJldHVybiAociA8PCAxNikgfCAoZyA8PCA4KSB8IGI7XG4gIH1cblxuICBwcml2YXRlIGxheW91dCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZyB8fCAhdGhpcy5zdGFyQ29yZSkgcmV0dXJuO1xuICAgIGNvbnN0IHcgPSBNYXRoLm1heCgxLCB3aWR0aCk7XG4gICAgY29uc3QgaCA9IE1hdGgubWF4KDEsIGhlaWdodCk7XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kIGNsZWFubHlcbiAgICB0aGlzLmJnLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpO1xuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmcuc2V0U2NhbGUoYmdTY2FsZSAqIDEuMDMpO1xuXG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IGggPiB3ICogMS4wNTtcbiAgICBpZiAodGhpcy5pc1RpdGxlU2NyZWVuKSB7XG4gICAgICB0aGlzLnN0YXJDZW50ZXJYID0gdyAqIDAuNTtcbiAgICAgIHRoaXMuc3RhckNlbnRlclkgPSBpc1BvcnRyYWl0ID8gaCAqIDAuMjggOiBoICogMC4zMTtcbiAgICAgIHRoaXMuYmFzZVJhZGl1cyA9IE1hdGgubWluKHcsIGgpICogKGlzUG9ydHJhaXQgPyAwLjMwIDogMC4yNik7XG4gICAgfSBlbHNlIGlmIChpc1BvcnRyYWl0KSB7XG4gICAgICAvLyBQb3J0cmFpdCBnYW1lcGxheTogc3RhciBmbG9hdHMgY2xlYW5seSBpbiB1cHBlci1taWRkbGUgb2JzZXJ2YXRvcnkgYmFuZFxuICAgICAgdGhpcy5zdGFyQ2VudGVyWCA9IHcgKiAwLjU7XG4gICAgICB0aGlzLnN0YXJDZW50ZXJZID0gTWF0aC5tYXgoMTMyLCBoICogMC4yMSk7XG4gICAgICB0aGlzLmJhc2VSYWRpdXMgPSBNYXRoLm1pbih3ICogMC4yOCwgaCAqIDAuMTMpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBMYW5kc2NhcGUgZ2FtZXBsYXk6IHN0YXIgY2VudGVyZWQgaW4gdGhlIGxlZnQvY2VudGVyIHZpZXdwb3J0IHdpbmRvdyBiZXNpZGUgdGhlIGxhYiBjb25zb2xlXG4gICAgICBjb25zdCBjb21wYWN0ID0gdyA8IDkwMDtcbiAgICAgIHRoaXMuc3RhckNlbnRlclggPSB3ICogKGNvbXBhY3QgPyAwLjI4IDogMC4zMSk7XG4gICAgICB0aGlzLnN0YXJDZW50ZXJZID0gaCAqIDAuNTQ7XG4gICAgICB0aGlzLmJhc2VSYWRpdXMgPSBNYXRoLm1pbih3ICogKGNvbXBhY3QgPyAwLjIxIDogMC4yMyksIGggKiAwLjM0KTtcbiAgICB9XG5cbiAgICB0aGlzLnN0YXJDb3JlLnNldFBvc2l0aW9uKHRoaXMuc3RhckNlbnRlclgsIHRoaXMuc3RhckNlbnRlclkpO1xuICAgIHRoaXMuc3Rhckdsb3cuc2V0UG9zaXRpb24odGhpcy5zdGFyQ2VudGVyWCwgdGhpcy5zdGFyQ2VudGVyWSk7XG4gICAgdGhpcy5zdGFyR2xvdy5zZXRSYWRpdXModGhpcy5iYXNlUmFkaXVzICogMC43Mik7XG5cbiAgICB0aGlzLmRlYnJpc1JpbmdJbm5lci5zZXRQb3NpdGlvbih0aGlzLnN0YXJDZW50ZXJYLCB0aGlzLnN0YXJDZW50ZXJZKTtcbiAgICB0aGlzLmRlYnJpc1JpbmdJbm5lci5zZXRTY2FsZSgodGhpcy5iYXNlUmFkaXVzICogMi4wOCkgLyA1MTIpO1xuXG4gICAgdGhpcy5kZWJyaXNSaW5nT3V0ZXIuc2V0UG9zaXRpb24odGhpcy5zdGFyQ2VudGVyWCwgdGhpcy5zdGFyQ2VudGVyWSk7XG4gICAgdGhpcy5kZWJyaXNSaW5nT3V0ZXIuc2V0U2NhbGUoKHRoaXMuYmFzZVJhZGl1cyAqIDIuNTIpIC8gNTEyKTtcblxuICAgIHRoaXMuZmxhcmVXYXZlLnNldFBvc2l0aW9uKHRoaXMuc3RhckNlbnRlclgsIHRoaXMuc3RhckNlbnRlclkpO1xuICB9XG5cbiAgcHVibGljIGdldFN0YXJQb3NpdGlvbigpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIHJldHVybiB7IHg6IE1hdGgucm91bmQodGhpcy5zdGFyQ2VudGVyWCksIHk6IE1hdGgucm91bmQodGhpcy5zdGFyQ2VudGVyWSkgfTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkZWx0YSAvIDEwMDApO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQ29uY2VwdENhcmQsIEVsZW1lbnRLZXksIEVsZW1lbnRNZXRhLCBQbGFuZXRUeXBlSW5mbywgU3RhckNhc2UsIFR1dG9yaWFsU3RlcCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEVMRU1FTlRfT1JERVI6IEVsZW1lbnRLZXlbXSA9IFsnRmUnLCAnU2knLCAnTWcnLCAnTyddO1xuXG5leHBvcnQgY29uc3QgRUxFTUVOVFM6IFJlY29yZDxFbGVtZW50S2V5LCBFbGVtZW50TWV0YT4gPSB7XG4gIEZlOiB7XG4gICAga2V5OiAnRmUnLFxuICAgIG5hbWU6ICdJcm9uJyxcbiAgICB3YXZlbGVuZ3RoTm06IDM4MixcbiAgICBiYW5kUG9zaXRpb25QY3Q6IDE2LFxuICAgIGNvbG9yOiAnI2ZmOWU0YScsXG4gICAgZ2xvd0NvbG9yOiAncmdiYSgyNTUsIDE1OCwgNzQsIDAuNTUpJyxcbiAgICBzaG9ydEhpbnQ6ICdIZWF2eSBjb3JlIG1ldGFsJ1xuICB9LFxuICBNZzoge1xuICAgIGtleTogJ01nJyxcbiAgICBuYW1lOiAnTWFnbmVzaXVtJyxcbiAgICB3YXZlbGVuZ3RoTm06IDUxNyxcbiAgICBiYW5kUG9zaXRpb25QY3Q6IDQwLFxuICAgIGNvbG9yOiAnIzVjZTZhMCcsXG4gICAgZ2xvd0NvbG9yOiAncmdiYSg5MiwgMjMwLCAxNjAsIDAuNTUpJyxcbiAgICBzaG9ydEhpbnQ6ICdEZWVwIHJvY2t5IG1hbnRsZSdcbiAgfSxcbiAgU2k6IHtcbiAgICBrZXk6ICdTaScsXG4gICAgbmFtZTogJ1NpbGljb24nLFxuICAgIHdhdmVsZW5ndGhObTogNjM0LFxuICAgIGJhbmRQb3NpdGlvblBjdDogNjQsXG4gICAgY29sb3I6ICcjZjVkNzZlJyxcbiAgICBnbG93Q29sb3I6ICdyZ2JhKDI0NSwgMjE1LCAxMTAsIDAuNTUpJyxcbiAgICBzaG9ydEhpbnQ6ICdTaWxpY2F0ZSByb2NrIG1pbmVyYWwnXG4gIH0sXG4gIE86IHtcbiAgICBrZXk6ICdPJyxcbiAgICBuYW1lOiAnT3h5Z2VuJyxcbiAgICB3YXZlbGVuZ3RoTm06IDc3NyxcbiAgICBiYW5kUG9zaXRpb25QY3Q6IDg2LFxuICAgIGNvbG9yOiAnIzVjZDZmZicsXG4gICAgZ2xvd0NvbG9yOiAncmdiYSg5MiwgMjE0LCAyNTUsIDAuNTUpJyxcbiAgICBzaG9ydEhpbnQ6ICdXYXRlciBpY2UgJiBveGlkZXMnXG4gIH1cbn07XG5cbmV4cG9ydCBjb25zdCBQTEFORVRfVFlQRVM6IFBsYW5ldFR5cGVJbmZvW10gPSBbXG4gIHtcbiAgICBpZDogJ2lyb25fY29yZScsXG4gICAgdGl0bGU6ICdFYXJ0aC1saWtlIElyb24gQ29yZScsXG4gICAgc2hvcnRSdWxlOiAnSGlnaCBJcm9uIChGZSksIGJhbGFuY2VkIHJvY2snLFxuICAgIGljb25QYXRoOiAnYXNzZXRzL3Nwcml0ZXMvcGxhbmV0X2lyb24ucG5nJyxcbiAgICBhY2NlbnRDb2xvcjogJyNmZjllNGEnLFxuICAgIGRlc2NyaXB0aW9uOiAnQSBkZW5zZSByb2NreSB3b3JsZCB3aXRoIGEgbGFyZ2UgbWV0YWxsaWMgaXJvbiBjb3JlLCBzaW1pbGFyIHRvIEVhcnRoIG9yIE1lcmN1cnkuJ1xuICB9LFxuICB7XG4gICAgaWQ6ICdpY3lfY3J1c3QnLFxuICAgIHRpdGxlOiAnV2F0ZXItUmljaCBJY3kgQ3J1c3QnLFxuICAgIHNob3J0UnVsZTogJ1ZlcnkgaGlnaCBPeHlnZW4gKE8pLCBsb3cgSXJvbicsXG4gICAgaWNvblBhdGg6ICdhc3NldHMvc3ByaXRlcy9wbGFuZXRfaWNlLnBuZycsXG4gICAgYWNjZW50Q29sb3I6ICcjNWNkNmZmJyxcbiAgICBkZXNjcmlwdGlvbjogJ0FuIG9jZWFuIG9yIGNvbWV0LWxpa2Ugd29ybGQgcmljaCBpbiB3YXRlciBpY2UgKEhcdTIwODJPKSwgbGVhdmluZyBodWdlIG94eWdlbiBzcGlrZXMuJ1xuICB9LFxuICB7XG4gICAgaWQ6ICdleG90aWNfbWFudGxlJyxcbiAgICB0aXRsZTogJ0V4b3RpYyBSb2NreSBNYW50bGUnLFxuICAgIHNob3J0UnVsZTogJ0hpZ2ggTWFnbmVzaXVtIChNZykgJiBTaWxpY29uIChTaSknLFxuICAgIGljb25QYXRoOiAnYXNzZXRzL3Nwcml0ZXMvcGxhbmV0X2V4b3RpYy5wbmcnLFxuICAgIGFjY2VudENvbG9yOiAnIzVjZTZhMCcsXG4gICAgZGVzY3JpcHRpb246ICdBIHN0cmFuZ2UgbWluZXJhbC1yaWNoIHBsYW5ldGFyeSBtYW50bGUgcGFja2VkIHdpdGggbWFnbmVzaXVtLXNpbGljYXRlIHJvY2suJ1xuICB9XG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVF9DQVJEUzogUmVjb3JkPHN0cmluZywgQ29uY2VwdENhcmQ+ID0ge1xuICB3aGl0ZV9kd2FyZl9pbnRybzoge1xuICAgIGlkOiAnd2hpdGVfZHdhcmZfaW50cm8nLFxuICAgIGJhZGdlOiAnTEFCIEJSSUVGSU5HIDAxJyxcbiAgICB0aXRsZTogJ1doYXQgSXMgYSBQb2xsdXRlZCBXaGl0ZSBEd2FyZj8nLFxuICAgIHN1bW1hcnk6XG4gICAgICAnQSB3aGl0ZSBkd2FyZiBpcyB0aGUgZ2xvd2luZyBkaWFtb25kLWRlbnNlIGNvcmUgbGVmdCBiZWhpbmQgd2hlbiBhIFN1bi1saWtlIHN0YXIgcnVucyBvdXQgb2YgZnVlbC4gSXRzIGV4dHJlbWUgZ3Jhdml0eSBzaG91bGQgcHVsbCBhbGwgaGVhdnkgbWV0YWxzIGRvd24gb3V0IG9mIHNpZ2h0XHUyMDE0bGVhdmluZyBvbmx5IHB1cmUgaHlkcm9nZW4gYW5kIGhlbGl1bS4nLFxuICAgIGJ1bGxldHM6IFtcbiAgICAgICdXaGVuIHdlIHNwb3QgaGVhdnkgSXJvbiAoRmUpLCBTaWxpY29uIChTaSksIE1hZ25lc2l1bSAoTWcpLCBvciBPeHlnZW4gKE8pIGluIGl0cyBsaWdodCwgaXQgbWVhbnMgdGhlIGRlYWQgc3RhciBqdXN0IHNocmVkZGVkIGEgbmVhcmJ5IGFsaWVuIHBsYW5ldCEnLFxuICAgICAgJ1VzaW5nIFNwZWN0cm9zY29weSAoc3BsaXR0aW5nIHN0YXJsaWdodCBpbnRvIGNvbG9yIGJhbmRzKSwgZGFyayBhYnNvcnB0aW9uIGxpbmVzIHJldmVhbCBleGFjdGx5IGhvdyBtdWNoIG9mIGVhY2ggZWxlbWVudCBpcyBmbG9hdGluZyBpbiB0aGUgZGVicmlzIHJpbmcuJyxcbiAgICAgICdZb3VyIG1pc3Npb246IG1hdGNoIGFsbCA0IGVsZW1lbnRhbCBzbGlkZXJzIHRvIHRoZSBzdGFyXHUyMDE5cyBzcGVjdHJ1bSwgdGhlbiBkZWR1Y2Ugd2hhdCBraW5kIG9mIHBsYW5ldCB3YXMgZGVzdHJveWVkLidcbiAgICBdLFxuICAgIHJlYWxXb3JsZE5vdGU6XG4gICAgICAnUmVhbCBhc3Ryb3BoeXNpY2lzdHMgdXNlIHNwYWNlIHRlbGVzY29wZXMgbGlrZSBIdWJibGUgYW5kIEpXU1QgdG8gcmVhZCB0aGVzZSBjb3NtaWMgZmluZ2VycHJpbnRzIGFuZCBsZWFybiB3aGF0IGRpc3RhbnQgYWxpZW4gcGxhbmV0cyBhcmUgbWFkZSBvZiBpbnNpZGUuJyxcbiAgICBjdGFMYWJlbDogJ0JlZ2luIEd1aWRlZCBBbmFseXNpcydcbiAgfSxcbiAgc29sYXJfZmxhcmVfaW50cm86IHtcbiAgICBpZDogJ3NvbGFyX2ZsYXJlX2ludHJvJyxcbiAgICBiYWRnZTogJ0hBWkFSRCBBTEVSVCAwMicsXG4gICAgdGl0bGU6ICdTb2xhciBGbGFyZSAmIFN0ZWxsYXIgV2luZCBJbnRlcmZlcmVuY2UnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnQWN0aXZlIHdoaXRlIGR3YXJmcyBhbmQgc3dpcmxpbmcgZGVicmlzIGRpc2tzIG9jY2FzaW9uYWxseSB1bmxlYXNoIG1hZ25ldGljIGJ1cnN0cyBjYWxsZWQgU29sYXIgRmxhcmVzLCBhY2NvbXBhbmllZCBieSBzdGVhZHkgU3RlbGxhciBXaW5kIHByZXNzdXJlLicsXG4gICAgYnVsbGV0czogW1xuICAgICAgJ1dhdGNoIGZvciBhbiBBTUJFUiBQVUxTRSBhbmQgcmFkaW8gc3RhdGljXHUyMDE0YSBzb2xhciBmbGFyZSBpcyBoaXR0aW5nIHlvdXIgc3BlY3Ryb2dyYXBoIHNlbnNvciEnLFxuICAgICAgJ0ZsYXJlcyB0ZW1wb3JhcmlseSBzY3JhbWJsZSB5b3VyIHNwZWN0cnVtIGRpc3BsYXkgYW5kIGRyaWZ0IDEgb3IgMiBlbGVtZW50YWwgc2xpZGVycyBvZmYgdGFyZ2V0LicsXG4gICAgICAnU3RheSBjYWxtOiB3YWl0IGEgbW9tZW50IGZvciB0aGUgc3RhdGljIHRvIGZhZGUgb3IgaW1tZWRpYXRlbHkgcmUtYWRqdXN0IHRoZSBkcmlmdGVkIHNsaWRlcnMgYmVmb3JlIHRoZSBTdGVsbGFyIFdpbmQgdGltZXIgcnVucyBvdXQuJ1xuICAgIF0sXG4gICAgcmVhbFdvcmxkTm90ZTpcbiAgICAgICdSZWFsIGFzdHJvbm9tZXJzIG11c3QgZmlsdGVyIG91dCBzdGVsbGFyIGZsYXJlcywgY29zbWljIHJheXMsIGFuZCBkZXRlY3RvciBub2lzZSB3aGVuIGNhbGlicmF0aW5nIHNwYWNlIHRlbGVzY29wZSBzcGVjdHJhLicsXG4gICAgY3RhTGFiZWw6ICdDYWxpYnJhdGUgU2Vuc29ycydcbiAgfSxcbiAgbWFudGxlX2NoZW1pc3RyeV9pbnRybzoge1xuICAgIGlkOiAnbWFudGxlX2NoZW1pc3RyeV9pbnRybycsXG4gICAgYmFkZ2U6ICdMQUIgQlJJRUZJTkcgMDMnLFxuICAgIHRpdGxlOiAnQ29yZSB2cy4gTWFudGxlIHZzLiBJY3kgQ3J1c3QnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnRGlmZmVyZW50IHBhcnRzIG9mIGEgc2hyZWRkZWQgZXhvcGxhbmV0IGxlYXZlIGRyYW1hdGljYWxseSBkaWZmZXJlbnQgY2hlbWljYWwgc2lnbmF0dXJlcyBvbiBhIHdoaXRlIGR3YXJmOicsXG4gICAgYnVsbGV0czogW1xuICAgICAgJ0VhcnRoLWxpa2UgSXJvbiBDb3JlOiBTdHJvbmcgSXJvbiAoRmUpIGxpbmUgZnJvbSBhIGhlYXZ5IG1ldGFsbGljIHBsYW5ldGFyeSBoZWFydC4nLFxuICAgICAgJ1dhdGVyLVJpY2ggSWN5IENydXN0OiBIdWdlIE94eWdlbiAoTykgbGluZSBsZWZ0IGJlaGluZCBhZnRlciB3YXRlciBpY2UgKEhcdTIwODJPKSB2YXBvcml6ZXMgaW4gdGhlIHN0YXJcdTIwMTlzIGhlYXQuJyxcbiAgICAgICdFeG90aWMgUm9ja3kgTWFudGxlOiBIaWdoIE1hZ25lc2l1bSAoTWcpIGFuZCBTaWxpY29uIChTaSkgZnJvbSBkZWVwIGNyeXN0YWxsaW5lIHNpbGljYXRlIHJvY2sgbGF5ZXJzLidcbiAgICBdLFxuICAgIHJlYWxXb3JsZE5vdGU6XG4gICAgICAnQmVjYXVzZSBncmF2aXR5IHNvcnRzIGhlYXZ5IGlyb24gdG8gYSBwbGFuZXRcdTIwMTlzIGNlbnRlciBhbmQgbGlnaHRlciByb2NrIGFuZCBpY2UgdG8gdGhlIG91dHNpZGUsIHdoaXRlIGR3YXJmIGRlYnJpcyBsZXRzIHNjaWVudGlzdHMgcGVyZm9ybSBwbGFuZXRhcnkgYXV0b3BzaWVzIGZyb20gbGlnaHQteWVhcnMgYXdheS4nLFxuICAgIGN0YUxhYmVsOiAnQ29udGludWUgSW52ZXN0aWdhdGlvbidcbiAgfVxufTtcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZX0VOVFJJRVM6IEFycmF5PHsgdGVybTogc3RyaW5nOyBkZWZpbml0aW9uOiBzdHJpbmcgfT4gPSBbXG4gIHtcbiAgICB0ZXJtOiAnV2hpdGUgRHdhcmYnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnVGhlIHN1cGVyLWRlbnNlLCBFYXJ0aC1zaXplZCBnbG93aW5nIGVtYmVyIGxlZnQgYWZ0ZXIgYSBtZWRpdW0tc2l6ZWQgc3RhciBkaWVzLiBJdHMgZ3Jhdml0eSBpcyBodW5kcmVkcyBvZiB0aG91c2FuZHMgb2YgdGltZXMgc3Ryb25nZXIgdGhhbiBFYXJ0aFx1MjAxOXMuJ1xuICB9LFxuICB7XG4gICAgdGVybTogJ1NwZWN0cm9zY29weScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdTcGxpdHRpbmcgc3RhcmxpZ2h0IGludG8gYSByYWluYm93IHNwZWN0cnVtIHRvIHJlYWQgaXRzIGNoZW1pY2FsIGJhcmNvZGUuIEVhY2ggZWxlbWVudCBhYnNvcmJzIHNwZWNpZmljIHdhdmVsZW5ndGhzIG9mIGxpZ2h0LidcbiAgfSxcbiAge1xuICAgIHRlcm06ICdBYnNvcnB0aW9uIExpbmVzJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0Rhcmsgb3IgZGlzdGluY3QgYmFuZHMgYXQgZXhhY3Qgd2F2ZWxlbmd0aHMgKG1lYXN1cmVkIGluIG5hbm9tZXRlcnMsIG5tKSB0aGF0IHRlbGwgc2NpZW50aXN0cyB3aGljaCBlbGVtZW50cyBhcmUgcHJlc2VudCBhbmQgaG93IGFidW5kYW50IHRoZXkgYXJlLidcbiAgfSxcbiAge1xuICAgIHRlcm06ICdTb2xhciBGbGFyZSBJbnRlcmZlcmVuY2UnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnU3VkZGVuIGJ1cnN0cyBvZiBtYWduZXRpYyBlbmVyZ3kgYW5kIHJhZGlhdGlvbiB0aGF0IGluamVjdCBhbWJlciBzdGF0aWMgbm9pc2UgYW5kIGNhdXNlIGluc3RydW1lbnQgcmVhZGluZ3MgdG8gZHJpZnQuJ1xuICB9LFxuICB7XG4gICAgdGVybTogJ0lyb24gQ29yZSAvIEljeSBDcnVzdCAvIFJvY2t5IE1hbnRsZScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdUaHJlZSBtYWpvciBwbGFuZXRhcnkgbGF5ZXJzOiBJcm9uIChGZSkgc2lnbmFscyBhIG1ldGFsbGljIGNvcmU7IE94eWdlbiAoTykgZXhjZXNzIHNpZ25hbHMgdmFwb3JpemVkIHdhdGVyIGljZTsgTWFnbmVzaXVtIChNZykgKyBTaWxpY29uIChTaSkgc2lnbmFsIGRlZXAgc2lsaWNhdGUgbWFudGxlIHJvY2suJ1xuICB9XG5dO1xuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAgaWQ6ICdzdGVwX3NsaWRlcnMnLFxuICAgIHRpdGxlOiAnU3RlcCAxIG9mIDIgXHUyMDE0IE1hdGNoIHRoZSBNZXRhbCBMaW5lcycsXG4gICAgdGV4dDogJ0RyYWcgdGhlIDQgRWxlbWVudGFsIFNsaWRlcnMgKEZlLCBNZywgU2ksIE8pIHVudGlsIHRoZSBib3R0b20gbW9kZWwgbGluZXMgbWF0Y2ggdGhlIHN0YXJcdTIwMTlzIHRvcCBzcGVjdHJ1bSBsaW5lcy4gRWFjaCBkb3QgdHVybnMgR1JFRU4gd2hlbiBsb2NrZWQhJyxcbiAgICBoaWdobGlnaHRUYXJnZXQ6ICdzbGlkZXJzJ1xuICB9LFxuICB7XG4gICAgaWQ6ICdzdGVwX2RlZHVjZScsXG4gICAgdGl0bGU6ICdTdGVwIDIgb2YgMiBcdTIwMTQgSWRlbnRpZnkgdGhlIFNocmVkZGVkIFdvcmxkJyxcbiAgICB0ZXh0OiAnU3BlY3RydW0gTG9ja2VkISBOb3RpY2UgaG93IGhpZ2ggSXJvbiAoRmUpIGlzIGNvbXBhcmVkIHRvIHRoZSBvdGhlciBlbGVtZW50cy4gQ2xpY2sgdGhlIG1hdGNoaW5nIEV4b3BsYW5ldCBUeXBlIGNhcmQgdG8gZmlsZSB5b3VyIHJlcG9ydC4nLFxuICAgIGhpZ2hsaWdodFRhcmdldDogJ2RlZHVjdGlvbidcbiAgfVxuXTtcblxuZXhwb3J0IGNvbnN0IFNUQVJfQ0FTRVM6IFN0YXJDYXNlW10gPSBbXG4gIHtcbiAgICBpZDogJ3dkXzAxJyxcbiAgICBjYXNlTnVtYmVyOiAxLFxuICAgIGNhdGFsb2dOYW1lOiAnV0QgMTE0NS1CJyxcbiAgICBuaWNrbmFtZTogJ0NpbmRlciBIZWFydCcsXG4gICAgZGlzdGFuY2VMeTogNTIsXG4gICAgdGFyZ2V0TWl4OiB7IEZlOiA4MCwgTWc6IDQyLCBTaTogNDYsIE86IDUwIH0sXG4gICAgaW5pdGlhbE1peDogeyBGZTogMzUsIE1nOiA0MiwgU2k6IDIwLCBPOiA1MCB9LFxuICAgIHRvbGVyYW5jZTogNyxcbiAgICB0aW1lTGltaXRTZWM6IDEyMCxcbiAgICBmbGFyZUludGVydmFsU2VjOiAwLFxuICAgIGZsYXJlU3RyZW5ndGg6IDAsXG4gICAgZXhwZWN0ZWRDYXRlZ29yeTogJ2lyb25fY29yZScsXG4gICAgaXNUdXRvcmlhbDogdHJ1ZSxcbiAgICBpbnRyb0NvbmNlcHRJZDogJ3doaXRlX2R3YXJmX2ludHJvJyxcbiAgICBjbHVlQnJpZWY6ICdHdWlkZWQgQ2FzZTogQWRqdXN0IEZlIGFuZCBTaSAoYW5kIHZlcmlmeSBNZyAmIE8pIHRvIGFsaWduIHRoZSBhYnNvcnB0aW9uIGxpbmVzLicsXG4gICAgZ2VvY2hlbWlzdHJ5UmVwb3J0OlxuICAgICAgJ1N0cm9uZyBJcm9uICg4MCUpIHBhaXJlZCB3aXRoIGJhbGFuY2VkIFNpbGljb24gYW5kIE1hZ25lc2l1bSBwcm92ZXMgdGhpcyBzaHJlZGRlZCB3b3JsZCBoYWQgYSBkZW5zZSwgRWFydGgtbGlrZSBtZXRhbGxpYyBpcm9uIGNvcmUuJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ0p1c3QgbGlrZSBFYXJ0aCwgcm9ja3kgZXhvcGxhbmV0cyBzZXBhcmF0ZSBpbnRvIGEgaGVhdnkgaXJvbiBjb3JlIGFuZCBzaWxpY2F0ZSBtYW50bGUgd2hpbGUgbW9sdGVuXHUyMDE0YSBwcm9jZXNzIGNhbGxlZCBwbGFuZXRhcnkgZGlmZmVyZW50aWF0aW9uLidcbiAgfSxcbiAge1xuICAgIGlkOiAnd2RfMDInLFxuICAgIGNhc2VOdW1iZXI6IDIsXG4gICAgY2F0YWxvZ05hbWU6ICdHRCAzNjItQScsXG4gICAgbmlja25hbWU6ICdHbGFjaWFsIFNoYXJkcycsXG4gICAgZGlzdGFuY2VMeTogODQsXG4gICAgdGFyZ2V0TWl4OiB7IEZlOiAxOCwgTWc6IDI0LCBTaTogMjYsIE86IDg4IH0sXG4gICAgaW5pdGlhbE1peDogeyBGZTogNTAsIE1nOiA1MCwgU2k6IDUwLCBPOiAzNSB9LFxuICAgIHRvbGVyYW5jZTogNyxcbiAgICB0aW1lTGltaXRTZWM6IDk1LFxuICAgIGZsYXJlSW50ZXJ2YWxTZWM6IDIyLFxuICAgIGZsYXJlU3RyZW5ndGg6IDE0LFxuICAgIGV4cGVjdGVkQ2F0ZWdvcnk6ICdpY3lfY3J1c3QnLFxuICAgIGludHJvQ29uY2VwdElkOiAnc29sYXJfZmxhcmVfaW50cm8nLFxuICAgIGNsdWVCcmllZjogJ1dhdGNoIGZvciBhbWJlciBTb2xhciBGbGFyZXMhIExvY2sgYWxsIDQgbWV0YWwgbGluZXMgYmVmb3JlIHRoZSBzdGVsbGFyIHdpbmQgcGVha3MuJyxcbiAgICBnZW9jaGVtaXN0cnlSZXBvcnQ6XG4gICAgICAnTWFzc2l2ZSBleGNlc3MgT3h5Z2VuICg4OCUpIHdpdGggbG93IElyb24gYW5kIFNpbGljb24gcmV2ZWFscyBhIHZhcG9yaXplZCB3YXRlci1yaWNoIGljeSBjcnVzdFx1MjAxNGxpa2UgYW4gYWxpZW4gb2NlYW4gbW9vbiBvciBnaWFudCBjb21ldCEnLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnV2hlbiBpY3kgd29ybGRzIGZhbGwgdG93YXJkIGEgd2hpdGUgZHdhcmYsIHdhdGVyIChIXHUyMDgyTykgYnJlYWtzIGFwYXJ0OiBsaWdodCBoeWRyb2dlbiBibGVuZHMgaW50byB0aGUgc3Rhciwgd2hpbGUgZXh0cmEgb3h5Z2VuIHN0YXlzIGJlaGluZCBhcyBhIGZvcmVuc2ljIGNsdWUuJ1xuICB9LFxuICB7XG4gICAgaWQ6ICd3ZF8wMycsXG4gICAgY2FzZU51bWJlcjogMyxcbiAgICBjYXRhbG9nTmFtZTogJ0cgMjktMzhYJyxcbiAgICBuaWNrbmFtZTogJ09saXZpbmUgRm9yZ2UnLFxuICAgIGRpc3RhbmNlTHk6IDU3LFxuICAgIHRhcmdldE1peDogeyBGZTogMjYsIE1nOiA4NCwgU2k6IDc2LCBPOiA1MiB9LFxuICAgIGluaXRpYWxNaXg6IHsgRmU6IDYwLCBNZzogMzAsIFNpOiAzMCwgTzogNzAgfSxcbiAgICB0b2xlcmFuY2U6IDYsXG4gICAgdGltZUxpbWl0U2VjOiA5MCxcbiAgICBmbGFyZUludGVydmFsU2VjOiAyMCxcbiAgICBmbGFyZVN0cmVuZ3RoOiAxNixcbiAgICBleHBlY3RlZENhdGVnb3J5OiAnZXhvdGljX21hbnRsZScsXG4gICAgaW50cm9Db25jZXB0SWQ6ICdtYW50bGVfY2hlbWlzdHJ5X2ludHJvJyxcbiAgICBjbHVlQnJpZWY6ICdVbnVzdWFsIGdyZWVuLWdvbGQgbWluZXJhbCBsaW5lcyBkZXRlY3RlZC4gV2F0Y2ggZm9yIGZsYXJlIGRyaWZ0IG9uIHlvdXIgc2xpZGVycy4nLFxuICAgIGdlb2NoZW1pc3RyeVJlcG9ydDpcbiAgICAgICdTa3ktaGlnaCBNYWduZXNpdW0gKDg0JSkgYW5kIFNpbGljb24gKDc2JSkgd2l0aCBsb3cgSXJvbiBwb2ludHMgdG8gYW4gZXhvdGljIHNpbGljYXRlLXJpY2ggcm9ja3kgbWFudGxlLCBwYWNrZWQgd2l0aCBtaW5lcmFscyBsaWtlIG9saXZpbmUgYW5kIHB5cm94ZW5lLicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdTb21lIHBvbGx1dGVkIHdoaXRlIGR3YXJmcyBzaG93IHJvY2sgbWl4ZXMgdGhhdCBkbyBub3QgZXhpc3QgYW55d2hlcmUgaW4gb3VyIFNvbGFyIFN5c3RlbVx1MjAxNHByb29mIHRoYXQgYWxpZW4gcGxhbmV0cyBjYW4gZm9ybSBleG90aWMgZ2VvbG9naWNhbCBjcnVzdHMuJ1xuICB9LFxuICB7XG4gICAgaWQ6ICd3ZF8wNCcsXG4gICAgY2FzZU51bWJlcjogNCxcbiAgICBjYXRhbG9nTmFtZTogJ1dEIDA0NDYtQycsXG4gICAgbmlja25hbWU6ICdTaGF0dGVyZWQgU3VwZXItRWFydGgnLFxuICAgIGRpc3RhbmNlTHk6IDExOCxcbiAgICB0YXJnZXRNaXg6IHsgRmU6IDg4LCBNZzogMzYsIFNpOiA1MCwgTzogNDIgfSxcbiAgICBpbml0aWFsTWl4OiB7IEZlOiAyNSwgTWc6IDc1LCBTaTogMjAsIE86IDgwIH0sXG4gICAgdG9sZXJhbmNlOiA2LFxuICAgIHRpbWVMaW1pdFNlYzogODUsXG4gICAgZmxhcmVJbnRlcnZhbFNlYzogMTcsXG4gICAgZmxhcmVTdHJlbmd0aDogMTgsXG4gICAgZXhwZWN0ZWRDYXRlZ29yeTogJ2lyb25fY29yZScsXG4gICAgY2x1ZUJyaWVmOiAnSGlnaC1ncmF2aXR5IGRlYnJpcyByaW5nIHdpdGggZnJlcXVlbnQgc29sYXIgZmxhcmVzLiBQcmVjaXNpb24gdG9sZXJhbmNlIFx1MDBCMTYlLicsXG4gICAgZ2VvY2hlbWlzdHJ5UmVwb3J0OlxuICAgICAgJ0V4dHJlbWUgSXJvbiBhYnVuZGFuY2UgKDg4JSkgcmV2ZWFscyB0aGUgc3RyaXBwZWQgbWV0YWxsaWMgY29yZSBvZiBhIHNoYXR0ZXJlZCBzdXBlci1FYXJ0aCB3aG9zZSBvdXRlciByb2NreSBsYXllcnMgd2VyZSB0b3JuIGF3YXkgZmlyc3QuJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ01lcmN1cnkgaW4gb3VyIG93biBTb2xhciBTeXN0ZW0gaGFzIGFuIG92ZXJzaXplZCBpcm9uIGNvcmUsIGxpa2VseSBiZWNhdXNlIGEgZ2lhbnQgaW1wYWN0IHN0cmlwcGVkIGF3YXkgbXVjaCBvZiBpdHMgcm9ja3kgbWFudGxlIGJpbGxpb25zIG9mIHllYXJzIGFnby4nXG4gIH0sXG4gIHtcbiAgICBpZDogJ3dkXzA1JyxcbiAgICBjYXNlTnVtYmVyOiA1LFxuICAgIGNhdGFsb2dOYW1lOiAnUEcgMTIyNS1EJyxcbiAgICBuaWNrbmFtZTogJ0NvbWV0IEdyYXZleWFyZCcsXG4gICAgZGlzdGFuY2VMeTogMTQyLFxuICAgIHRhcmdldE1peDogeyBGZTogMTQsIE1nOiAxOCwgU2k6IDI4LCBPOiA5MiB9LFxuICAgIGluaXRpYWxNaXg6IHsgRmU6IDcwLCBNZzogNjUsIFNpOiA2MCwgTzogMjAgfSxcbiAgICB0b2xlcmFuY2U6IDUsXG4gICAgdGltZUxpbWl0U2VjOiA4MCxcbiAgICBmbGFyZUludGVydmFsU2VjOiAxNSxcbiAgICBmbGFyZVN0cmVuZ3RoOiAyMCxcbiAgICBleHBlY3RlZENhdGVnb3J5OiAnaWN5X2NydXN0JyxcbiAgICBjbHVlQnJpZWY6ICdWb2xhdGlsZSBkZWJyaXMgc3RyZWFtISBUaWdodCBcdTAwQjE1JSB0b2xlcmFuY2UgdW5kZXIgc3Ryb25nIHN0ZWxsYXIgd2luZCBwcmVzc3VyZS4nLFxuICAgIGdlb2NoZW1pc3RyeVJlcG9ydDpcbiAgICAgICdPdmVyd2hlbG1pbmcgT3h5Z2VuICg5MiUpIHdpdGggdHJhY2UgbWV0YWxzIGNvbmZpcm1zIGEgd2F0ZXItcmljaCBpY3kgd29ybGQgZnJvbSB0aGUgb3V0ZXIgZnJvc3QgbGluZSBzcGlyYWxlZCBpbndhcmQgYW5kIGV2YXBvcmF0ZWQuJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ0Rpc2NvdmVyaW5nIGljeSBkZWJyaXMgb24gZGVhZCBzdGFycyB0ZWxscyBzY2llbnRpc3RzIHRoYXQgd2F0ZXJcdTIwMTRhIGtleSBpbmdyZWRpZW50IGZvciBsaWZlXHUyMDE0aXMgY29tbW9uIGFyb3VuZCBzdGFycyBhY3Jvc3MgdGhlIE1pbGt5IFdheS4nXG4gIH0sXG4gIHtcbiAgICBpZDogJ3dkXzA2JyxcbiAgICBjYXNlTnVtYmVyOiA2LFxuICAgIGNhdGFsb2dOYW1lOiAnU0RTUyBKMTA0My1FJyxcbiAgICBuaWNrbmFtZTogJ01hZ21hIE1hbnRsZSBUaXRhbicsXG4gICAgZGlzdGFuY2VMeTogMjA1LFxuICAgIHRhcmdldE1peDogeyBGZTogMzAsIE1nOiA4OCwgU2k6IDgyLCBPOiA0NiB9LFxuICAgIGluaXRpYWxNaXg6IHsgRmU6IDgwLCBNZzogMjAsIFNpOiAyNSwgTzogODUgfSxcbiAgICB0b2xlcmFuY2U6IDUsXG4gICAgdGltZUxpbWl0U2VjOiA3NSxcbiAgICBmbGFyZUludGVydmFsU2VjOiAxMyxcbiAgICBmbGFyZVN0cmVuZ3RoOiAyMixcbiAgICBleHBlY3RlZENhdGVnb3J5OiAnZXhvdGljX21hbnRsZScsXG4gICAgY2x1ZUJyaWVmOiAnRmluYWwgRm9yZW5zaWMgQ2hhbGxlbmdlOiBJbnRlbnNlIGZsYXJlIHN0b3JtICYgXHUwMEIxNSUgcHJlY2lzaW9uIHNwZWN0cnVtIGNhbGlicmF0aW9uIScsXG4gICAgZ2VvY2hlbWlzdHJ5UmVwb3J0OlxuICAgICAgJ1BlYWsgTWFnbmVzaXVtICg4OCUpIGFuZCBTaWxpY29uICg4MiUpIHJldmVhbCBhIGRlZXBseSBmcmFjdHVyZWQgZXhvdGljIHJvY2t5IG1hbnRsZSwgY29tcGxldGluZyB5b3VyIHNpeC1zdGFyIGV4by1nZW9jaGVtaXN0cnkgc3VydmV5IScsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdNb2Rlcm4gYXN0cm9ub215IHN1cnZleXMgdHJhY2sgaHVuZHJlZHMgb2YgcG9sbHV0ZWQgd2hpdGUgZHdhcmZzIHRvIG1hcCBob3cgcGxhbmV0YXJ5IHN5c3RlbXMgZXZvbHZlIGV2ZW4gYmlsbGlvbnMgb2YgeWVhcnMgYWZ0ZXIgdGhlaXIgaG9zdCBzdGFycyBkaWUuJ1xuICB9XG5dO1xuIiwgImltcG9ydCB7XG4gIENPTkNFUFRfQ0FSRFMsXG4gIEVMRU1FTlRfT1JERVIsXG4gIEVMRU1FTlRTLFxuICBHTE9TU0FSWV9FTlRSSUVTLFxuICBQTEFORVRfVFlQRVMsXG4gIFNUQVJfQ0FTRVMsXG4gIFRVVE9SSUFMX1NURVBTXG59IGZyb20gJy4uL2RhdGEvY2FzZXMnO1xuaW1wb3J0IHsgTGFiQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQge1xuICBDb25jZXB0Q2FyZCxcbiAgRWxlbWVudEtleSxcbiAgRWxlbWVudE1peCxcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFBlcnNpc3RlZFByb2dyZXNzLFxuICBQbGFuZXRDYXRlZ29yeSxcbiAgU3RhckNhc2Vcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIExhYkNhbGxiYWNrcyB7XG4gIG9uU3RhdGVDaGFuZ2U6IChzbmFwc2hvdDogR2FtZVN0YXRlU25hcHNob3QpID0+IHZvaWQ7XG4gIG9uU2F2ZVByb2dyZXNzOiAocHJvZ3Jlc3M6IFBlcnNpc3RlZFByb2dyZXNzKSA9PiB2b2lkO1xuICBnZXRTdGFyUG9zaXRpb246ICgpID0+IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfTtcbn1cblxuZXhwb3J0IGNsYXNzIFNwZWN0cm9zY29weUxhYiB7XG4gIHByaXZhdGUgYXVkaW86IExhYkF1ZGlvO1xuICBwcml2YXRlIGNhbGxiYWNrczogTGFiQ2FsbGJhY2tzO1xuICBwcml2YXRlIHByb2dyZXNzOiBQZXJzaXN0ZWRQcm9ncmVzcztcblxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gMztcbiAgcHJpdmF0ZSBjYXNlSW5kZXggPSAwO1xuICBwcml2YXRlIHRpbWVSZW1haW5pbmcgPSAxMjA7XG4gIHByaXZhdGUgcGxheWVyTWl4OiBFbGVtZW50TWl4ID0geyBGZTogNTAsIE1nOiA1MCwgU2k6IDUwLCBPOiA1MCB9O1xuICBwcml2YXRlIHNwZWN0cnVtTG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgcHJldkxvY2tlZCA9IGZhbHNlO1xuXG4gIC8vIFNvbGFyIGZsYXJlIHN0YXRlXG4gIHByaXZhdGUgZmxhcmVDb29sZG93biA9IDA7XG4gIHByaXZhdGUgZmxhcmVUaW1lciA9IDA7XG4gIHByaXZhdGUgZmxhcmVJbnRlbnNpdHkgPSAwOyAvLyAwLi4xXG4gIHByaXZhdGUgZmxhcmVCYW5uZXJUaW1lciA9IDA7XG5cbiAgLy8gRWR1Y2F0aW9uYWwgJiB0dXRvcmlhbCBzdGF0ZVxuICBwcml2YXRlIHNlZW5Db25jZXB0cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIGFjdGl2ZUNvbmNlcHQ6IENvbmNlcHRDYXJkIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZ2xvc3NhcnlPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwID0gMDtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBmZWVkYmFja01zZyA9ICcnO1xuICBwcml2YXRlIGZlZWRiYWNrS2luZDogJ2luZm8nIHwgJ2dvb2QnIHwgJ3dhcm4nIHwgJ2JhZCcgPSAnaW5mbyc7XG4gIHByaXZhdGUgZmVlZGJhY2tUaW1lciA9IDA7XG5cbiAgLy8gRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSByb290ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkTGF5ZXIhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGFyQmFkZ2UhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRvcmlhbEJhbm5lciE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNwZWN0cnVtQ2FudmFzITogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgc3RhdGljQ2FudmFzITogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgZmxhcmVQdWxzZUVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZmxhcmVBbGVydEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxCYWNrZHJvcCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsQ29udGVudCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZE92ZXJsYXkhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbmRDb250ZW50ITogSFRNTEVsZW1lbnQ7XG5cbiAgLy8gQ2FjaGVkIGR5bmFtaWMgSFVEIG5vZGVzXG4gIHByaXZhdGUgaHVkQ2FzZUxhYmVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU2NvcmVWYWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRMaXZlc1ZhbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFRpbWVyVGV4dCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFRpbWVyRmlsbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZE11dGVCdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBtYXRjaEJhZGdlITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZGVkdWN0aW9uU2VjdGlvbiE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRlZHVjdGlvbkhpbnQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmZWVkYmFja1RvYXN0ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2xpZGVySW5wdXRzID0gbmV3IE1hcDxFbGVtZW50S2V5LCBIVE1MSW5wdXRFbGVtZW50PigpO1xuICBwcml2YXRlIHNsaWRlclZhbHVlcyA9IG5ldyBNYXA8RWxlbWVudEtleSwgSFRNTEVsZW1lbnQ+KCk7XG4gIHByaXZhdGUgc2xpZGVyRG90cyA9IG5ldyBNYXA8RWxlbWVudEtleSwgSFRNTEVsZW1lbnQ+KCk7XG4gIHByaXZhdGUgcGxhbmV0QnV0dG9ucyA9IG5ldyBNYXA8UGxhbmV0Q2F0ZWdvcnksIEhUTUxCdXR0b25FbGVtZW50PigpO1xuXG4gIHByaXZhdGUgbm9pc2VTZWVkID0gMTtcblxuICBjb25zdHJ1Y3RvcihcbiAgICByb290OiBIVE1MRWxlbWVudCxcbiAgICBhdWRpbzogTGFiQXVkaW8sXG4gICAgaW5pdGlhbFByb2dyZXNzOiBQZXJzaXN0ZWRQcm9ncmVzcyxcbiAgICBjYWxsYmFja3M6IExhYkNhbGxiYWNrc1xuICApIHtcbiAgICB0aGlzLnJvb3QgPSByb290O1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLnByb2dyZXNzID0geyAuLi5pbml0aWFsUHJvZ3Jlc3MgfTtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcblxuICAgIHRoaXMuYnVpbGREb20oKTtcbiAgICB0aGlzLmJpbmRLZXlib2FyZCgpO1xuICAgIHRoaXMucmVuZGVyVGl0bGVTY3JlZW4oKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZERvbSgpOiB2b2lkIHtcbiAgICB0aGlzLnJvb3QuaW5uZXJIVE1MID0gYFxuICAgICAgPCEtLSBBbWJlciBTb2xhciBGbGFyZSBQdWxzZSAmIFN0YXRpYyBOb2lzZSBPdmVybGF5IC0tPlxuICAgICAgPGRpdiBpZD1cImZsYXJlLXB1bHNlXCIgY2xhc3M9XCJmbGFyZS1wdWxzZVwiIGFyaWEtaGlkZGVuPVwidHJ1ZVwiPjwvZGl2PlxuICAgICAgPGNhbnZhcyBpZD1cInN0YXRpYy1jYW52YXNcIiBjbGFzcz1cInN0YXRpYy1jYW52YXNcIiBhcmlhLWhpZGRlbj1cInRydWVcIj48L2NhbnZhcz5cbiAgICAgIDxkaXYgaWQ9XCJmbGFyZS1hbGVydFwiIGNsYXNzPVwiZmxhcmUtYWxlcnQgaGlkZGVuXCIgcm9sZT1cInN0YXR1c1wiPlxuICAgICAgICA8c3BhbiBjbGFzcz1cImZsYXJlLWRvdFwiPjwvc3Bhbj5cbiAgICAgICAgPHNwYW4+U09MQVIgRkxBUkUgSU5URVJGRVJFTkNFIFx1MjAxNCBSRUFESU5HUyBEUklGVElORyE8L3NwYW4+XG4gICAgICA8L2Rpdj5cblxuICAgICAgPCEtLSBUaXRsZSBTY3JlZW4gT3ZlcmxheSAtLT5cbiAgICAgIDxzZWN0aW9uIGlkPVwidGl0bGUtb3ZlcmxheVwiIGNsYXNzPVwidGl0bGUtb3ZlcmxheVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtY2FyZFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1raWNrZXJcIj5FWE8tR0VPQ0hFTUlTVFJZIE9CU0VSVkFUT1JZPC9kaXY+XG4gICAgICAgICAgPGgxIGNsYXNzPVwidGl0bGUtaGVhZGluZ1wiPldISVRFIERXQVJGPGJyLz48c3Bhbj5GT1JFTlNJQ1M8L3NwYW4+PC9oMT5cbiAgICAgICAgICA8cCBjbGFzcz1cInRpdGxlLXRhZ2xpbmVcIj5cbiAgICAgICAgICAgIEFuYWx5emUgcHVsdmVyaXplZCBhbGllbiBwbGFuZXQgZGVicmlzIG9uIGRlYWQgc3RhcnMuIE1hdGNoIG1ldGFsIGFic29ycHRpb24gbGluZXMsIHN1cnZpdmUgc29sYXIgZmxhcmVzLCBhbmQgZGVkdWNlIHdoYXQga2luZCBvZiB3b3JsZCB3YXMgc2hyZWRkZWQuXG4gICAgICAgICAgPC9wPlxuICAgICAgICAgIDxkaXYgaWQ9XCJ0aXRsZS1zdGF0c1wiIGNsYXNzPVwidGl0bGUtc3RhdHNcIj48L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtYWN0aW9uc1wiPlxuICAgICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1zdGFydFwiIGNsYXNzPVwiYnRuLXByaW1hcnkgYnRuLXN0YXJ0XCIgdHlwZT1cImJ1dHRvblwiPlxuICAgICAgICAgICAgICBTVEFSVCBJTlZFU1RJR0FUSU9OXG4gICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tdGl0bGUtbXV0ZVwiIGNsYXNzPVwiYnRuLWdob3N0XCIgdHlwZT1cImJ1dHRvblwiIGFyaWEtbGFiZWw9XCJUb2dnbGUgU291bmRcIj5cbiAgICAgICAgICAgICAgU09VTkQ6IE9OXG4gICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtZm9vdG5vdGVcIj5cbiAgICAgICAgICAgIEtcdTIwMTMxMiBBc3Ryb25vbXkgTGFiIFx1MjAyMiBJbnRlcmFjdGl2ZSBUdXRvcmlhbCBJbmNsdWRlZFxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvc2VjdGlvbj5cblxuICAgICAgPCEtLSBBY3RpdmUgR2FtZXBsYXkgSFVEIExheWVyIC0tPlxuICAgICAgPGRpdiBpZD1cImh1ZC1sYXllclwiIGNsYXNzPVwiaHVkLWxheWVyIGhpZGRlblwiPlxuICAgICAgICA8IS0tIFRvcCBUZWxlbWV0cnkgQmFyIC0tPlxuICAgICAgICA8aGVhZGVyIGNsYXNzPVwidG9wLWh1ZFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJodWQtZ3JvdXAgaHVkLWNhc2UtZ3JvdXBcIj5cbiAgICAgICAgICAgIDxzcGFuIGlkPVwiaHVkLWNhc2UtbGFiZWxcIiBjbGFzcz1cImh1ZC1jYXNlLWxhYmVsXCI+Q0FTRSAxIC8gNjwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaHVkLWRpdmlkZXJcIj5cdTIwMjI8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImh1ZC1zdGF0XCI+U0NPUkUgPHN0cm9uZyBpZD1cImh1ZC1zY29yZS12YWxcIj4wPC9zdHJvbmc+PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJodWQtc3RhdCBodWQtcHJvYmVzXCI+UFJPQkVTIDxzdHJvbmcgaWQ9XCJodWQtbGl2ZXMtdmFsXCI+XHUyNUNGXHUyNUNGXHUyNUNGPC9zdHJvbmc+PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC13aW5kLXdyYXBcIiB0aXRsZT1cIlN0ZWxsYXIgV2luZCBDb3VudGRvd25cIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJodWQtd2luZC1oZWFkZXJcIj5cbiAgICAgICAgICAgICAgPHNwYW4+U1RFTExBUiBXSU5EPC9zcGFuPlxuICAgICAgICAgICAgICA8c3Ryb25nIGlkPVwiaHVkLXRpbWVyLXRleHRcIj4xMjBzPC9zdHJvbmc+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJodWQtd2luZC10cmFja1wiPlxuICAgICAgICAgICAgICA8ZGl2IGlkPVwiaHVkLXRpbWVyLWZpbGxcIiBjbGFzcz1cImh1ZC13aW5kLWZpbGxcIj48L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1hY3Rpb25zXCI+XG4gICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWdsb3NzYXJ5XCIgY2xhc3M9XCJodWQtaWNvbi1idG5cIiB0eXBlPVwiYnV0dG9uXCIgdGl0bGU9XCJGaWVsZCBHbG9zc2FyeVwiPlxuICAgICAgICAgICAgICA/IExBQiBHVUlERVxuICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWh1ZC1tdXRlXCIgY2xhc3M9XCJodWQtaWNvbi1idG5cIiB0eXBlPVwiYnV0dG9uXCIgdGl0bGU9XCJUb2dnbGUgU291bmRcIj5cbiAgICAgICAgICAgICAgU0ZYIE9OXG4gICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9oZWFkZXI+XG5cbiAgICAgICAgPCEtLSBNYWluIFJlc3BvbnNpdmUgUGxheSBBcmVhIC0tPlxuICAgICAgICA8ZGl2IGNsYXNzPVwicGxheS1ncmlkXCI+XG4gICAgICAgICAgPCEtLSBMZWZ0IC8gVG9wIFZpZXdwb3J0IFdpbmRvdyBvdmVyIHRoZSBBbmltYXRlZCBTdGFyIC0tPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGFyLXZpZXdwb3J0LXNwYWNlclwiPlxuICAgICAgICAgICAgPGRpdiBpZD1cInR1dG9yaWFsLWJhbm5lclwiIGNsYXNzPVwidHV0b3JpYWwtYmFubmVyIGhpZGRlblwiPjwvZGl2PlxuICAgICAgICAgICAgPGRpdiBpZD1cImZlZWRiYWNrLXRvYXN0XCIgY2xhc3M9XCJmZWVkYmFjay10b2FzdCBoaWRkZW5cIiByb2xlPVwic3RhdHVzXCI+PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGlkPVwic3Rhci1iYWRnZVwiIGNsYXNzPVwic3Rhci1iYWRnZVwiPjwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgPCEtLSBSaWdodCAvIEJvdHRvbSBTcGVjdHJvc2NvcHkgTGFiIENvbnNvbGUgLS0+XG4gICAgICAgICAgPGFzaWRlIGNsYXNzPVwibGFiLWNvbnNvbGVcIiBhcmlhLWxhYmVsPVwiU3BlY3Ryb3Njb3B5IExhYiBDb25zb2xlXCI+XG4gICAgICAgICAgICA8IS0tIDEuIExpdmUgU3BlY3Ryb3Njb3B5IFJlYWRvdXQgLS0+XG4gICAgICAgICAgICA8c2VjdGlvbiBjbGFzcz1cInBhbmVsIHNwZWN0cnVtLXBhbmVsXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwYW5lbC1oZWFkZXJcIj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicGFuZWwtdGl0bGVcIj5BQlNPUlBUSU9OIFNQRUNUUlVNPC9kaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBpZD1cIm1hdGNoLWJhZGdlXCIgY2xhc3M9XCJtYXRjaC1iYWRnZVwiPk1BVENIIDAlPC9kaXY+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3BlY3RydW0tY2FudmFzLXdyYXBcIj5cbiAgICAgICAgICAgICAgICA8Y2FudmFzIGlkPVwic3BlY3RydW0tY2FudmFzXCIgd2lkdGg9XCI1MjBcIiBoZWlnaHQ9XCIxMDhcIj48L2NhbnZhcz5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzcGVjdHJ1bS1sZWdlbmRcIj5cbiAgICAgICAgICAgICAgICA8c3Bhbj5UT1A6IFN0YXJcdTIwMTlzIE9ic2VydmVkIExpbmVzPC9zcGFuPlxuICAgICAgICAgICAgICAgIDxzcGFuPkJPVFRPTTogWW91ciBMYWIgTWl4PC9zcGFuPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDwvc2VjdGlvbj5cblxuICAgICAgICAgICAgPCEtLSAyLiBFbGVtZW50YWwgU2xpZGVycyAtLT5cbiAgICAgICAgICAgIDxzZWN0aW9uIGNsYXNzPVwicGFuZWwgc2xpZGVycy1wYW5lbFwiIGlkPVwic2xpZGVycy1wYW5lbFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicGFuZWwtaGVhZGVyXCI+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBhbmVsLXRpdGxlXCI+RUxFTUVOVEFMIE1JWEVSPC9kaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBhbmVsLXN1YnRpdGxlXCIgaWQ9XCJ0b2xlcmFuY2UtaGludFwiPlRvbGVyYW5jZSBcdTAwQjE3JTwvZGl2PlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlcnMtbGlzdFwiIGlkPVwic2xpZGVycy1saXN0XCI+PC9kaXY+XG4gICAgICAgICAgICA8L3NlY3Rpb24+XG5cbiAgICAgICAgICAgIDwhLS0gMy4gRXhvcGxhbmV0IERlZHVjdGlvbiBDYXJkcyAtLT5cbiAgICAgICAgICAgIDxzZWN0aW9uIGNsYXNzPVwicGFuZWwgZGVkdWN0aW9uLXBhbmVsXCIgaWQ9XCJkZWR1Y3Rpb24tc2VjdGlvblwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicGFuZWwtaGVhZGVyXCI+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBhbmVsLXRpdGxlXCI+RVhPUExBTkVUIERFRFVDVElPTjwvZGl2PlxuICAgICAgICAgICAgICAgIDxkaXYgaWQ9XCJkZWR1Y3Rpb24taGludFwiIGNsYXNzPVwicGFuZWwtc3VidGl0bGVcIj5NYXRjaCBzcGVjdHJ1bSB0byB1bmxvY2s8L2Rpdj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwbGFuZXQtY2FyZHNcIiBpZD1cInBsYW5ldC1jYXJkc1wiPjwvZGl2PlxuICAgICAgICAgICAgPC9zZWN0aW9uPlxuICAgICAgICAgIDwvYXNpZGU+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG5cbiAgICAgIDwhLS0gRWR1Y2F0aW9uYWwgQ29uY2VwdCAvIEdsb3NzYXJ5IC8gQ2FzZSBDb21wbGV0ZSBNb2RhbCAtLT5cbiAgICAgIDxkaXYgaWQ9XCJtb2RhbC1iYWNrZHJvcFwiIGNsYXNzPVwibW9kYWwtYmFja2Ryb3AgaGlkZGVuXCIgcm9sZT1cImRpYWxvZ1wiIGFyaWEtbW9kYWw9XCJ0cnVlXCI+XG4gICAgICAgIDxkaXYgaWQ9XCJtb2RhbC1jb250ZW50XCIgY2xhc3M9XCJtb2RhbC1jYXJkXCI+PC9kaXY+XG4gICAgICA8L2Rpdj5cblxuICAgICAgPCEtLSBWaWN0b3J5IC8gR2FtZSBPdmVyIE92ZXJsYXkgLS0+XG4gICAgICA8ZGl2IGlkPVwiZW5kLW92ZXJsYXlcIiBjbGFzcz1cIm1vZGFsLWJhY2tkcm9wIGhpZGRlblwiIHJvbGU9XCJkaWFsb2dcIiBhcmlhLW1vZGFsPVwidHJ1ZVwiPlxuICAgICAgICA8ZGl2IGlkPVwiZW5kLWNvbnRlbnRcIiBjbGFzcz1cIm1vZGFsLWNhcmQgZW5kLWNhcmRcIj48L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICAvLyBDYWNoZSByZWZlcmVuY2VzXG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI3RpdGxlLW92ZXJsYXknKSE7XG4gICAgdGhpcy5odWRMYXllciA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjaHVkLWxheWVyJykhO1xuICAgIHRoaXMuc3RhckJhZGdlID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNzdGFyLWJhZGdlJykhO1xuICAgIHRoaXMudHV0b3JpYWxCYW5uZXIgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI3R1dG9yaWFsLWJhbm5lcicpITtcbiAgICB0aGlzLnNwZWN0cnVtQ2FudmFzID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNzcGVjdHJ1bS1jYW52YXMnKSE7XG4gICAgdGhpcy5zdGF0aWNDYW52YXMgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI3N0YXRpYy1jYW52YXMnKSE7XG4gICAgdGhpcy5mbGFyZVB1bHNlRWwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2ZsYXJlLXB1bHNlJykhO1xuICAgIHRoaXMuZmxhcmVBbGVydEVsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNmbGFyZS1hbGVydCcpITtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI21vZGFsLWJhY2tkcm9wJykhO1xuICAgIHRoaXMubW9kYWxDb250ZW50ID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNtb2RhbC1jb250ZW50JykhO1xuICAgIHRoaXMuZW5kT3ZlcmxheSA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjZW5kLW92ZXJsYXknKSE7XG4gICAgdGhpcy5lbmRDb250ZW50ID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNlbmQtY29udGVudCcpITtcblxuICAgIHRoaXMuaHVkQ2FzZUxhYmVsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNodWQtY2FzZS1sYWJlbCcpITtcbiAgICB0aGlzLmh1ZFNjb3JlVmFsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNodWQtc2NvcmUtdmFsJykhO1xuICAgIHRoaXMuaHVkTGl2ZXNWYWwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2h1ZC1saXZlcy12YWwnKSE7XG4gICAgdGhpcy5odWRUaW1lclRleHQgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2h1ZC10aW1lci10ZXh0JykhO1xuICAgIHRoaXMuaHVkVGltZXJGaWxsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNodWQtdGltZXItZmlsbCcpITtcbiAgICB0aGlzLmh1ZE11dGVCdG4gPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2J0bi1odWQtbXV0ZScpITtcbiAgICB0aGlzLm1hdGNoQmFkZ2UgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI21hdGNoLWJhZGdlJykhO1xuICAgIHRoaXMuZGVkdWN0aW9uU2VjdGlvbiA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjZGVkdWN0aW9uLXNlY3Rpb24nKSE7XG4gICAgdGhpcy5kZWR1Y3Rpb25IaW50ID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNkZWR1Y3Rpb24taGludCcpITtcbiAgICB0aGlzLmZlZWRiYWNrVG9hc3QgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2ZlZWRiYWNrLXRvYXN0JykhO1xuXG4gICAgLy8gQnVpbGQgZWxlbWVudGFsIHNsaWRlcnNcbiAgICBjb25zdCBzbGlkZXJzTGlzdCA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjc2xpZGVycy1saXN0JykhO1xuICAgIGZvciAoY29uc3Qga2V5IG9mIEVMRU1FTlRfT1JERVIpIHtcbiAgICAgIGNvbnN0IG1ldGEgPSBFTEVNRU5UU1trZXldO1xuICAgICAgY29uc3Qgcm93ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICByb3cuY2xhc3NOYW1lID0gJ3NsaWRlci1yb3cnO1xuICAgICAgcm93LmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1tZXRhXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJlbC1jaGlwXCIgc3R5bGU9XCJib3JkZXItY29sb3I6JHttZXRhLmNvbG9yfTsgY29sb3I6JHttZXRhLmNvbG9yfVwiPiR7bWV0YS5rZXl9PC9zcGFuPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJlbC1uYW1lLXdyYXBcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZWwtbmFtZVwiPiR7bWV0YS5uYW1lfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZWwtd2xcIj4ke21ldGEud2F2ZWxlbmd0aE5tfSBubTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImVsLXZhbFwiIGlkPVwidmFsLSR7a2V5fVwiPjUwJTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImVsLWxvY2stZG90XCIgaWQ9XCJkb3QtJHtrZXl9XCIgdGl0bGU9XCJUYXJnZXQgTWF0Y2ggU3RhdHVzXCI+PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGlucHV0XG4gICAgICAgICAgdHlwZT1cInJhbmdlXCJcbiAgICAgICAgICBtaW49XCIwXCJcbiAgICAgICAgICBtYXg9XCIxMDBcIlxuICAgICAgICAgIHN0ZXA9XCIxXCJcbiAgICAgICAgICB2YWx1ZT1cIjUwXCJcbiAgICAgICAgICBjbGFzcz1cImVsLXJhbmdlXCJcbiAgICAgICAgICBpZD1cInJhbmdlLSR7a2V5fVwiXG4gICAgICAgICAgYXJpYS1sYWJlbD1cIiR7bWV0YS5uYW1lfSAoJHttZXRhLmtleX0pIGFidW5kYW5jZSBwZXJjZW50YWdlXCJcbiAgICAgICAgICBzdHlsZT1cIi0tZWwtY29sb3I6JHttZXRhLmNvbG9yfVwiXG4gICAgICAgIC8+XG4gICAgICBgO1xuICAgICAgc2xpZGVyc0xpc3QuYXBwZW5kQ2hpbGQocm93KTtcblxuICAgICAgY29uc3QgaW5wdXQgPSByb3cucXVlcnlTZWxlY3RvcihgI3JhbmdlLSR7a2V5fWApIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gICAgICBjb25zdCB2YWxFbCA9IHJvdy5xdWVyeVNlbGVjdG9yKGAjdmFsLSR7a2V5fWApIGFzIEhUTUxFbGVtZW50O1xuICAgICAgY29uc3QgZG90RWwgPSByb3cucXVlcnlTZWxlY3RvcihgI2RvdC0ke2tleX1gKSBhcyBIVE1MRWxlbWVudDtcblxuICAgICAgaW5wdXQuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaXNNb2RhbEJsb2NraW5nKCkpIHJldHVybjtcbiAgICAgICAgY29uc3QgdmFsID0gTnVtYmVyKGlucHV0LnZhbHVlKTtcbiAgICAgICAgdGhpcy5wbGF5ZXJNaXhba2V5XSA9IHZhbDtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd0aWNrJywge1xuICAgICAgICAgIHZvbHVtZTogMC40LFxuICAgICAgICAgIHJhdGU6IDAuODUgKyAodmFsIC8gMTAwKSAqIDAuNDUsXG4gICAgICAgICAgbWluR2FwTXM6IDU1XG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLmV2YWx1YXRlU3BlY3RydW0oKTtcbiAgICAgICAgdGhpcy51cGRhdGVTbGlkZXJzVWkoKTtcbiAgICAgICAgdGhpcy5kcmF3U3BlY3RydW0oKTtcbiAgICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLnNsaWRlcklucHV0cy5zZXQoa2V5LCBpbnB1dCk7XG4gICAgICB0aGlzLnNsaWRlclZhbHVlcy5zZXQoa2V5LCB2YWxFbCk7XG4gICAgICB0aGlzLnNsaWRlckRvdHMuc2V0KGtleSwgZG90RWwpO1xuICAgIH1cblxuICAgIC8vIEJ1aWxkIEV4b3BsYW5ldCBEZWR1Y3Rpb24gQ2FyZHNcbiAgICBjb25zdCBwbGFuZXRDYXJkc1dyYXAgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI3BsYW5ldC1jYXJkcycpITtcbiAgICBmb3IgKGNvbnN0IHB0IG9mIFBMQU5FVF9UWVBFUykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdwbGFuZXQtY2FyZCBsb2NrZWQnO1xuICAgICAgYnRuLmRhdGFzZXQuY2F0ZWdvcnkgPSBwdC5pZDtcbiAgICAgIGJ0bi5zdHlsZS5zZXRQcm9wZXJ0eSgnLS1jYXJkLWFjY2VudCcsIHB0LmFjY2VudENvbG9yKTtcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxpbWcgY2xhc3M9XCJwbGFuZXQtaWNvblwiIHNyYz1cIiR7cHQuaWNvblBhdGh9XCIgYWx0PVwiJHtwdC50aXRsZX1cIiAvPlxuICAgICAgICA8ZGl2IGNsYXNzPVwicGxhbmV0LWNhcmQtYm9keVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwbGFuZXQtY2FyZC10aXRsZVwiPiR7cHQudGl0bGV9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInBsYW5ldC1jYXJkLXJ1bGVcIj4ke3B0LnNob3J0UnVsZX08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5oYW5kbGVEZWR1Y3Rpb25DbGljayhwdC5pZCkpO1xuICAgICAgcGxhbmV0Q2FyZHNXcmFwLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB0aGlzLnBsYW5ldEJ1dHRvbnMuc2V0KHB0LmlkLCBidG4pO1xuICAgIH1cblxuICAgIC8vIFdpcmUgVGl0bGUgJiBIVUQgYnV0dG9uc1xuICAgIGNvbnN0IGJ0blN0YXJ0ID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICBidG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuc3RhcnROZXdSdW4oKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGJ0blRpdGxlTXV0ZSA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLXRpdGxlLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICBidG5UaXRsZU11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zeW5jTXV0ZUxhYmVscyhtdXRlZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmh1ZE11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zeW5jTXV0ZUxhYmVscyhtdXRlZCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBidG5HbG9zc2FyeSA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYnRuLWdsb3NzYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgYnRuR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3BvcHVwJyk7XG4gICAgICB0aGlzLm9wZW5HbG9zc2FyeSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zeW5jTXV0ZUxhYmVscyh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRLZXlib2FyZCgpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnICYmIHRoaXMuZ2xvc3NhcnlPcGVuKSB7XG4gICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoZS5rZXkgPT09ICdFbnRlcicgJiYgdGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuc3RhcnROZXdSdW4oKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuaXNNb2RhbEJsb2NraW5nKCkpIHtcbiAgICAgICAgaWYgKGUua2V5ID09PSAnQXJyb3dSaWdodCcgfHwgZS5rZXkgPT09ICdBcnJvd1VwJyB8fCBlLmtleSA9PT0gJ2QnIHx8IGUua2V5ID09PSAnRCcpIHtcbiAgICAgICAgICB0aGlzLm51ZGdlUHJpbWFyeVNsaWRlcigzKTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93TGVmdCcgfHwgZS5rZXkgPT09ICdBcnJvd0Rvd24nIHx8IGUua2V5ID09PSAnYScgfHwgZS5rZXkgPT09ICdBJykge1xuICAgICAgICAgIHRoaXMubnVkZ2VQcmltYXJ5U2xpZGVyKC0zKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBudWRnZVByaW1hcnlTbGlkZXIoZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN0YXIgPSB0aGlzLmdldEN1cnJlbnRDYXNlKCk7XG4gICAgLy8gUGljayBmaXJzdCB1bm1hdGNoZWQgZWxlbWVudCBzbyBrZXlib2FyZCBwbGF5ZXJzIGNhbiBzbW9vdGhseSBjYWxpYnJhdGVcbiAgICBjb25zdCB0YXJnZXRLZXkgPVxuICAgICAgRUxFTUVOVF9PUkRFUi5maW5kKChrKSA9PiBNYXRoLmFicyh0aGlzLnBsYXllck1peFtrXSAtIHN0YXIudGFyZ2V0TWl4W2tdKSA+IHN0YXIudG9sZXJhbmNlKSA/P1xuICAgICAgJ0ZlJztcbiAgICBjb25zdCBuZXh0VmFsID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKHRoaXMucGxheWVyTWl4W3RhcmdldEtleV0gKyBkZWx0YSkpKTtcbiAgICBpZiAobmV4dFZhbCAhPT0gdGhpcy5wbGF5ZXJNaXhbdGFyZ2V0S2V5XSkge1xuICAgICAgdGhpcy5wbGF5ZXJNaXhbdGFyZ2V0S2V5XSA9IG5leHRWYWw7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3RpY2snLCB7XG4gICAgICAgIHZvbHVtZTogMC4zNSxcbiAgICAgICAgcmF0ZTogMC44NSArIChuZXh0VmFsIC8gMTAwKSAqIDAuNDUsXG4gICAgICAgIG1pbkdhcE1zOiA1NVxuICAgICAgfSk7XG4gICAgICB0aGlzLmV2YWx1YXRlU3BlY3RydW0oKTtcbiAgICAgIHRoaXMudXBkYXRlU2xpZGVyc1VpKCk7XG4gICAgICB0aGlzLmRyYXdTcGVjdHJ1bSgpO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNNdXRlTGFiZWxzKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgdGl0bGVCdG4gPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2J0bi10aXRsZS1tdXRlJyk7XG4gICAgaWYgKHRpdGxlQnRuKSB0aXRsZUJ0bi50ZXh0Q29udGVudCA9IG11dGVkID8gJ1NPVU5EOiBPRkYnIDogJ1NPVU5EOiBPTic7XG4gICAgdGhpcy5odWRNdXRlQnRuLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU0ZYIE9GRicgOiAnU0ZYIE9OJztcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVGl0bGVTY3JlZW4oKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkTGF5ZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZW5kT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcblxuICAgIGNvbnN0IHN0YXRzRWwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI3RpdGxlLXN0YXRzJykhO1xuICAgIGlmICh0aGlzLnByb2dyZXNzLmhpZ2hTY29yZSA+IDAgfHwgdGhpcy5wcm9ncmVzcy5jYXNlc0NvbXBsZXRlZCA+IDApIHtcbiAgICAgIHN0YXRzRWwuaW5uZXJIVE1MID0gYFxuICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXQtcGlsbFwiPkJFU1QgU0NPUkU6IDxzdHJvbmc+JHt0aGlzLnByb2dyZXNzLmhpZ2hTY29yZX08L3N0cm9uZz48L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwic3RhdC1waWxsXCI+U1RBUlMgU09MVkVEOiA8c3Ryb25nPiR7dGhpcy5wcm9ncmVzcy5jYXNlc0NvbXBsZXRlZH0gLyAke1NUQVJfQ0FTRVMubGVuZ3RofTwvc3Ryb25nPjwvc3Bhbj5cbiAgICAgIGA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHN0YXRzRWwuaW5uZXJIVE1MID0gYFxuICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXQtcGlsbFwiPjYgU1RBUiBTWVNURU1TPC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXQtcGlsbFwiPjQgU1BFQ1RSQUwgRUxFTUVOVFM8L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwic3RhdC1waWxsXCI+MyBFWE9QTEFORVQgQ0xBU1NFUzwvc3Bhbj5cbiAgICAgIGA7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3UnVuKCk6IHZvaWQge1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSAzO1xuICAgIHRoaXMuY2FzZUluZGV4ID0gMDtcbiAgICB0aGlzLnNlZW5Db25jZXB0cy5jbGVhcigpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZW5kT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZExheWVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMubG9hZENhc2UoMCk7XG4gIH1cblxuICBwcml2YXRlIGdldEN1cnJlbnRDYXNlKCk6IFN0YXJDYXNlIHtcbiAgICByZXR1cm4gU1RBUl9DQVNFU1tNYXRoLm1pbih0aGlzLmNhc2VJbmRleCwgU1RBUl9DQVNFUy5sZW5ndGggLSAxKV07XG4gIH1cblxuICBwcml2YXRlIGxvYWRDYXNlKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmNhc2VJbmRleCA9IGluZGV4O1xuICAgIGNvbnN0IHN0YXIgPSB0aGlzLmdldEN1cnJlbnRDYXNlKCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy50aW1lUmVtYWluaW5nID0gc3Rhci50aW1lTGltaXRTZWM7XG4gICAgdGhpcy5wbGF5ZXJNaXggPSB7IC4uLnN0YXIuaW5pdGlhbE1peCB9O1xuICAgIHRoaXMuc3BlY3RydW1Mb2NrZWQgPSBmYWxzZTtcbiAgICB0aGlzLnByZXZMb2NrZWQgPSBmYWxzZTtcbiAgICB0aGlzLmZsYXJlVGltZXIgPSAwO1xuICAgIHRoaXMuZmxhcmVJbnRlbnNpdHkgPSAwO1xuICAgIHRoaXMuZmxhcmVCYW5uZXJUaW1lciA9IDA7XG4gICAgdGhpcy5mbGFyZUNvb2xkb3duID0gc3Rhci5mbGFyZUludGVydmFsU2VjID4gMCA/IE1hdGgubWF4KDgsIHN0YXIuZmxhcmVJbnRlcnZhbFNlYyAqIDAuNjUpIDogMDtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IHN0YXIuaXNUdXRvcmlhbCA/IDAgOiAtMTtcbiAgICB0aGlzLmZlZWRiYWNrTXNnID0gJyc7XG4gICAgdGhpcy5mZWVkYmFja1RpbWVyID0gMDtcblxuICAgIC8vIFVwZGF0ZSBzdGF0aWMgY2FzZSBtZXRhZGF0YSBpbiBET01cbiAgICB0aGlzLmh1ZENhc2VMYWJlbC50ZXh0Q29udGVudCA9IGBDQVNFICR7c3Rhci5jYXNlTnVtYmVyfSAvICR7U1RBUl9DQVNFUy5sZW5ndGh9YDtcbiAgICBjb25zdCB0b2xIaW50ID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyN0b2xlcmFuY2UtaGludCcpO1xuICAgIGlmICh0b2xIaW50KSB0b2xIaW50LnRleHRDb250ZW50ID0gYFRvbGVyYW5jZSBcdTAwQjEke3N0YXIudG9sZXJhbmNlfSVgO1xuXG4gICAgdGhpcy5zdGFyQmFkZ2UuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInN0YXItYmFkZ2UtdG9wXCI+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwic3Rhci1jYXRcIj4ke3N0YXIuY2F0YWxvZ05hbWV9PC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXItZGlzdFwiPiR7c3Rhci5kaXN0YW5jZUx5fSBseTwvc3Bhbj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInN0YXItbmlja1wiPiR7c3Rhci5uaWNrbmFtZX08L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJzdGFyLWNsdWVcIj4ke3N0YXIuY2x1ZUJyaWVmfTwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLmV2YWx1YXRlU3BlY3RydW0oKTtcbiAgICB0aGlzLnVwZGF0ZVNsaWRlcnNVaSgpO1xuICAgIHRoaXMudXBkYXRlSHVkVWkoKTtcbiAgICB0aGlzLnVwZGF0ZVR1dG9yaWFsVWkoKTtcbiAgICB0aGlzLmRyYXdTcGVjdHJ1bSgpO1xuXG4gICAgLy8gQXV0b21hdGljYWxseSBvcGVuIGVkdWNhdGlvbmFsIGNvbmNlcHQgY2FyZCBvbiBDYXNlcyAyKyB3aGVuIG5ldyBoYXphcmRzL2NvbmNlcHRzIGFwcGVhclxuICAgIC8vIChDYXNlIDEgbGF1bmNoZXMgc3RyYWlnaHQgaW50byB0aGUgaW50ZXJhY3RpdmUgb24tc2NyZWVuIHR1dG9yaWFsIHdpemFyZClcbiAgICBpZiAoIXN0YXIuaXNUdXRvcmlhbCAmJiBzdGFyLmludHJvQ29uY2VwdElkICYmICF0aGlzLnNlZW5Db25jZXB0cy5oYXMoc3Rhci5pbnRyb0NvbmNlcHRJZCkpIHtcbiAgICAgIGNvbnN0IGNhcmQgPSBDT05DRVBUX0NBUkRTW3N0YXIuaW50cm9Db25jZXB0SWRdO1xuICAgICAgaWYgKGNhcmQpIHtcbiAgICAgICAgdGhpcy5zZWVuQ29uY2VwdHMuYWRkKHN0YXIuaW50cm9Db25jZXB0SWQpO1xuICAgICAgICB0aGlzLm9wZW5Db25jZXB0TW9kYWwoY2FyZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgaXNNb2RhbEJsb2NraW5nKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiBCb29sZWFuKHRoaXMuYWN0aXZlQ29uY2VwdCB8fCB0aGlzLmdsb3NzYXJ5T3BlbiB8fCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkNvbmNlcHRNb2RhbChjYXJkOiBDb25jZXB0Q2FyZCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IGNhcmQ7XG4gICAgdGhpcy5nbG9zc2FyeU9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3BvcHVwJyk7XG4gICAgdGhpcy5odWRMYXllci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbENvbnRlbnQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhZGdlXCI+JHtjYXJkLmJhZGdlfTwvZGl2PlxuICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke2NhcmQudGl0bGV9PC9oMj5cbiAgICAgIDxwIGNsYXNzPVwibW9kYWwtc3VtbWFyeVwiPiR7Y2FyZC5zdW1tYXJ5fTwvcD5cbiAgICAgIDx1bCBjbGFzcz1cIm1vZGFsLWJ1bGxldHNcIj5cbiAgICAgICAgJHtjYXJkLmJ1bGxldHMubWFwKChiKSA9PiBgPGxpPiR7Yn08L2xpPmApLmpvaW4oJycpfVxuICAgICAgPC91bD5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1yZWFsd29ybGRcIj5cbiAgICAgICAgPHN0cm9uZz5SZWFsLVdvcmxkIEFzdHJvbm9teTo8L3N0cm9uZz4gJHtjYXJkLnJlYWxXb3JsZE5vdGV9XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1hY3Rpb25zXCI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4tbW9kYWwtb2tcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPiR7Y2FyZC5jdGFMYWJlbH08L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gICAgdGhpcy5tb2RhbENvbnRlbnQucXVlcnlTZWxlY3RvcignI2J0bi1tb2RhbC1vaycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5HbG9zc2FyeSgpOiB2b2lkIHtcbiAgICB0aGlzLmdsb3NzYXJ5T3BlbiA9IHRydWU7XG4gICAgdGhpcy5odWRMYXllci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbENvbnRlbnQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhZGdlXCI+S1x1MjAxMzEyIEZJRUxEIEdMT1NTQVJZPC9kaXY+XG4gICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPkV4by1HZW9jaGVtaXN0cnkgUXVpY2sgR3VpZGU8L2gyPlxuICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWxpc3RcIj5cbiAgICAgICAgJHtHTE9TU0FSWV9FTlRSSUVTLm1hcChcbiAgICAgICAgICAoZykgPT4gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1pdGVtXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktdGVybVwiPiR7Zy50ZXJtfTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWRlZlwiPiR7Zy5kZWZpbml0aW9ufTwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICBgXG4gICAgICAgICkuam9pbignJyl9XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1hY3Rpb25zXCI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4tbW9kYWwtb2tcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiPlJldHVybiB0byBMYWI8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gICAgdGhpcy5tb2RhbENvbnRlbnQucXVlcnlTZWxlY3RvcignI2J0bi1tb2RhbC1vaycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGNsb3NlTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gbnVsbDtcbiAgICB0aGlzLmdsb3NzYXJ5T3BlbiA9IGZhbHNlO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5odWRMYXllci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZXZhbHVhdGVTcGVjdHJ1bSgpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFyID0gdGhpcy5nZXRDdXJyZW50Q2FzZSgpO1xuICAgIGxldCBhbGxXaXRoaW4gPSB0cnVlO1xuICAgIGxldCB0b3RhbERpZmYgPSAwO1xuXG4gICAgZm9yIChjb25zdCBrZXkgb2YgRUxFTUVOVF9PUkRFUikge1xuICAgICAgY29uc3QgZGlmZiA9IE1hdGguYWJzKHRoaXMucGxheWVyTWl4W2tleV0gLSBzdGFyLnRhcmdldE1peFtrZXldKTtcbiAgICAgIHRvdGFsRGlmZiArPSBkaWZmO1xuICAgICAgaWYgKGRpZmYgPiBzdGFyLnRvbGVyYW5jZSkge1xuICAgICAgICBhbGxXaXRoaW4gPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnNwZWN0cnVtTG9ja2VkID0gYWxsV2l0aGluO1xuXG4gICAgaWYgKHRoaXMuc3BlY3RydW1Mb2NrZWQgJiYgIXRoaXMucHJldkxvY2tlZCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdsb2NrJyk7XG4gICAgICBpZiAoc3Rhci5pc1R1dG9yaWFsICYmIHRoaXMudHV0b3JpYWxTdGVwID09PSAwKSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMTtcbiAgICAgICAgdGhpcy51cGRhdGVUdXRvcmlhbFVpKCk7XG4gICAgICB9XG4gICAgICB0aGlzLnNob3dGZWVkYmFjaygnU3BlY3RydW0gTG9ja2VkISBTZWxlY3QgdGhlIHNocmVkZGVkIGV4b3BsYW5ldCB0eXBlLicsICdnb29kJywgMy41KTtcbiAgICB9XG4gICAgdGhpcy5wcmV2TG9ja2VkID0gdGhpcy5zcGVjdHJ1bUxvY2tlZDtcblxuICAgIGNvbnN0IGF2Z0RpZmYgPSB0b3RhbERpZmYgLyBFTEVNRU5UX09SREVSLmxlbmd0aDtcbiAgICBjb25zdCBtYXRjaFBjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgTWF0aC5yb3VuZCgxMDAgLSBhdmdEaWZmICogMS40NSkpKTtcblxuICAgIHRoaXMubWF0Y2hCYWRnZS50ZXh0Q29udGVudCA9IHRoaXMuc3BlY3RydW1Mb2NrZWQgPyAnTE9DS0VEIDEwMCUnIDogYE1BVENIICR7bWF0Y2hQY3R9JWA7XG4gICAgdGhpcy5tYXRjaEJhZGdlLmNsYXNzTGlzdC50b2dnbGUoJ2xvY2tlZCcsIHRoaXMuc3BlY3RydW1Mb2NrZWQpO1xuXG4gICAgdGhpcy5kZWR1Y3Rpb25TZWN0aW9uLmNsYXNzTGlzdC50b2dnbGUoJ3VubG9ja2VkJywgdGhpcy5zcGVjdHJ1bUxvY2tlZCk7XG4gICAgdGhpcy5kZWR1Y3Rpb25IaW50LnRleHRDb250ZW50ID0gdGhpcy5zcGVjdHJ1bUxvY2tlZFxuICAgICAgPyAnUmVhZHkhIENob29zZSB0aGUgcGxhbmV0IGNsYXNzJ1xuICAgICAgOiAnTWF0Y2ggYWxsIDQgbGluZXMgdG8gdW5sb2NrJztcblxuICAgIGZvciAoY29uc3QgWywgYnRuXSBvZiB0aGlzLnBsYW5ldEJ1dHRvbnMpIHtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdsb2NrZWQnLCAhdGhpcy5zcGVjdHJ1bUxvY2tlZCk7XG4gICAgICBidG4uZGlzYWJsZWQgPSAhdGhpcy5zcGVjdHJ1bUxvY2tlZDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVNsaWRlcnNVaSgpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFyID0gdGhpcy5nZXRDdXJyZW50Q2FzZSgpO1xuICAgIGZvciAoY29uc3Qga2V5IG9mIEVMRU1FTlRfT1JERVIpIHtcbiAgICAgIGNvbnN0IHZhbCA9IE1hdGgucm91bmQodGhpcy5wbGF5ZXJNaXhba2V5XSk7XG4gICAgICBjb25zdCBpbnB1dCA9IHRoaXMuc2xpZGVySW5wdXRzLmdldChrZXkpO1xuICAgICAgY29uc3QgdmFsRWwgPSB0aGlzLnNsaWRlclZhbHVlcy5nZXQoa2V5KTtcbiAgICAgIGNvbnN0IGRvdEVsID0gdGhpcy5zbGlkZXJEb3RzLmdldChrZXkpO1xuICAgICAgaWYgKGlucHV0KSBpbnB1dC52YWx1ZSA9IFN0cmluZyh2YWwpO1xuICAgICAgaWYgKHZhbEVsKSB2YWxFbC50ZXh0Q29udGVudCA9IGAke3ZhbH0lYDtcbiAgICAgIGlmIChkb3RFbCkge1xuICAgICAgICBjb25zdCBkaWZmID0gTWF0aC5hYnModmFsIC0gc3Rhci50YXJnZXRNaXhba2V5XSk7XG4gICAgICAgIGNvbnN0IG9rID0gZGlmZiA8PSBzdGFyLnRvbGVyYW5jZTtcbiAgICAgICAgZG90RWwuY2xhc3NMaXN0LnRvZ2dsZSgnb2snLCBvayk7XG4gICAgICAgIGRvdEVsLmNsYXNzTGlzdC50b2dnbGUoJ25lYXInLCAhb2sgJiYgZGlmZiA8PSBzdGFyLnRvbGVyYW5jZSAqIDIuMik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVUdXRvcmlhbFVpKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXIgPSB0aGlzLmdldEN1cnJlbnRDYXNlKCk7XG4gICAgY29uc3Qgc2xpZGVyc1BhbmVsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNzbGlkZXJzLXBhbmVsJyk7XG4gICAgc2xpZGVyc1BhbmVsPy5jbGFzc0xpc3QucmVtb3ZlKCd0dXRvcmlhbC1oaWdobGlnaHQnKTtcbiAgICB0aGlzLmRlZHVjdGlvblNlY3Rpb24uY2xhc3NMaXN0LnJlbW92ZSgndHV0b3JpYWwtaGlnaGxpZ2h0Jyk7XG5cbiAgICBpZiAoIXN0YXIuaXNUdXRvcmlhbCB8fCB0aGlzLnR1dG9yaWFsU3RlcCA8IDAgfHwgdGhpcy50dXRvcmlhbFN0ZXAgPj0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1t0aGlzLnR1dG9yaWFsU3RlcF07XG4gICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJ0dXQtdGl0bGVcIj4ke3N0ZXAudGl0bGV9PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwidHV0LXRleHRcIj4ke3N0ZXAudGV4dH08L2Rpdj5cbiAgICAgICR7XG4gICAgICAgIHRoaXMudHV0b3JpYWxTdGVwID09PSAwXG4gICAgICAgICAgPyBgPGJ1dHRvbiBpZD1cImJ0bi10dXQtYnJpZWZpbmdcIiBjbGFzcz1cImh1ZC1pY29uLWJ0blwiIHR5cGU9XCJidXR0b25cIiBzdHlsZT1cIm1hcmdpbi10b3A6N3B4O1wiPldIQVQgSVMgQSBXSElURSBEV0FSRj88L2J1dHRvbj5gXG4gICAgICAgICAgOiAnJ1xuICAgICAgfVxuICAgIGA7XG4gICAgdGhpcy50dXRvcmlhbEJhbm5lci5xdWVyeVNlbGVjdG9yKCcjYnRuLXR1dC1icmllZmluZycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IGNhcmQgPSBDT05DRVBUX0NBUkRTLndoaXRlX2R3YXJmX2ludHJvO1xuICAgICAgaWYgKGNhcmQpIHRoaXMub3BlbkNvbmNlcHRNb2RhbChjYXJkKTtcbiAgICB9KTtcblxuICAgIGlmIChzdGVwLmhpZ2hsaWdodFRhcmdldCA9PT0gJ3NsaWRlcnMnKSB7XG4gICAgICBzbGlkZXJzUGFuZWw/LmNsYXNzTGlzdC5hZGQoJ3R1dG9yaWFsLWhpZ2hsaWdodCcpO1xuICAgIH0gZWxzZSBpZiAoc3RlcC5oaWdobGlnaHRUYXJnZXQgPT09ICdkZWR1Y3Rpb24nKSB7XG4gICAgICB0aGlzLmRlZHVjdGlvblNlY3Rpb24uY2xhc3NMaXN0LmFkZCgndHV0b3JpYWwtaGlnaGxpZ2h0Jyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVEZWR1Y3Rpb25DbGljayhjYXRlZ29yeTogUGxhbmV0Q2F0ZWdvcnkpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhdGhpcy5zcGVjdHJ1bUxvY2tlZCB8fCB0aGlzLmlzTW9kYWxCbG9ja2luZygpKSByZXR1cm47XG4gICAgY29uc3Qgc3RhciA9IHRoaXMuZ2V0Q3VycmVudENhc2UoKTtcblxuICAgIGlmIChjYXRlZ29yeSA9PT0gc3Rhci5leHBlY3RlZENhdGVnb3J5KSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3N1Y2Nlc3MnKTtcbiAgICAgIGNvbnN0IHRpbWVCb251cyA9IE1hdGgucm91bmQodGhpcy50aW1lUmVtYWluaW5nICogOCk7XG4gICAgICBjb25zdCBjYXNlUG9pbnRzID0gNTAwICsgdGltZUJvbnVzO1xuICAgICAgdGhpcy5zY29yZSArPSBjYXNlUG9pbnRzO1xuXG4gICAgICBjb25zdCBjb21wbGV0ZWRTZXQgPSBuZXcgU2V0KHRoaXMucHJvZ3Jlc3MuY29tcGxldGVkSWRzKTtcbiAgICAgIGNvbXBsZXRlZFNldC5hZGQoc3Rhci5pZCk7XG4gICAgICB0aGlzLnByb2dyZXNzID0ge1xuICAgICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KHRoaXMucHJvZ3Jlc3MuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKSxcbiAgICAgICAgY2FzZXNDb21wbGV0ZWQ6IE1hdGgubWF4KHRoaXMucHJvZ3Jlc3MuY2FzZXNDb21wbGV0ZWQsIGNvbXBsZXRlZFNldC5zaXplKSxcbiAgICAgICAgY29tcGxldGVkSWRzOiBBcnJheS5mcm9tKGNvbXBsZXRlZFNldClcbiAgICAgIH07XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblNhdmVQcm9ncmVzcyh0aGlzLnByb2dyZXNzKTtcblxuICAgICAgdGhpcy5vcGVuQ2FzZUNvbXBsZXRlTW9kYWwoc3RhciwgY2FzZVBvaW50cywgdGltZUJvbnVzKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdmYWlsJyk7XG4gICAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuICAgICAgdGhpcy51cGRhdGVIdWRVaSgpO1xuXG4gICAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKCdBbGwgMyBGb3JlbnNpYyBQcm9iZXMgbG9zdCBkdWUgdG8gbWlzY2xhc3NpZmllZCBwbGFuZXRhcnkgZGVicmlzLicpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgaGludCA9XG4gICAgICAgICAgc3Rhci5leHBlY3RlZENhdGVnb3J5ID09PSAnaXJvbl9jb3JlJ1xuICAgICAgICAgICAgPyAnTG9vayBjbG9zZWx5OiBJcm9uIChGZSkgaXMgdGhlIGhpZ2hlc3QgZWxlbWVudCEnXG4gICAgICAgICAgICA6IHN0YXIuZXhwZWN0ZWRDYXRlZ29yeSA9PT0gJ2ljeV9jcnVzdCdcbiAgICAgICAgICAgICAgPyAnTG9vayBjbG9zZWx5OiBPeHlnZW4gKE8pIHNwaWtlcyBmYXIgYWJvdmUgdGhlIG1ldGFscyEnXG4gICAgICAgICAgICAgIDogJ0xvb2sgY2xvc2VseTogTWFnbmVzaXVtIChNZykgYW5kIFNpbGljb24gKFNpKSBkb21pbmF0ZSEnO1xuICAgICAgICB0aGlzLnNob3dGZWVkYmFjayhgSW5jb3JyZWN0IGNsYXNzaWZpY2F0aW9uICgtMSBQcm9iZSkuICR7aGludH1gLCAnYmFkJywgNC4yKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvcGVuQ2FzZUNvbXBsZXRlTW9kYWwoc3RhcjogU3RhckNhc2UsIGNhc2VQb2ludHM6IG51bWJlciwgdGltZUJvbnVzOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdjYXNlX2NvbXBsZXRlJztcbiAgICB0aGlzLmZsYXJlSW50ZW5zaXR5ID0gMDtcbiAgICB0aGlzLmZsYXJlVGltZXIgPSAwO1xuICAgIHRoaXMudXBkYXRlRmxhcmVPdmVybGF5KCk7XG4gICAgdGhpcy5odWRMYXllci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcblxuICAgIGNvbnN0IG1hdGNoZWRUeXBlID0gUExBTkVUX1RZUEVTLmZpbmQoKHApID0+IHAuaWQgPT09IHN0YXIuZXhwZWN0ZWRDYXRlZ29yeSkhO1xuICAgIGNvbnN0IGlzTGFzdCA9IHRoaXMuY2FzZUluZGV4ID49IFNUQVJfQ0FTRVMubGVuZ3RoIC0gMTtcblxuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1vZGFsQ29udGVudC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFkZ2UgbW9kYWwtYmFkZ2UtZ29vZFwiPkZPUkVOU0lDIFJFUE9SVCBDT05GSVJNRUQ8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJyZXBvcnQtaGVyb1wiPlxuICAgICAgICA8aW1nIHNyYz1cIiR7bWF0Y2hlZFR5cGUuaWNvblBhdGh9XCIgYWx0PVwiJHttYXRjaGVkVHlwZS50aXRsZX1cIiBjbGFzcz1cInJlcG9ydC1pY29uXCIgLz5cbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPiR7bWF0Y2hlZFR5cGUudGl0bGV9PC9oMj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LXN0YXItbGluZVwiPiR7c3Rhci5jYXRhbG9nTmFtZX0gXHUyMDIyICR7c3Rhci5uaWNrbmFtZX08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxwIGNsYXNzPVwibW9kYWwtc3VtbWFyeVwiPiR7c3Rhci5nZW9jaGVtaXN0cnlSZXBvcnR9PC9wPlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLXJlYWx3b3JsZFwiPlxuICAgICAgICA8c3Ryb25nPlJlYWwtV29ybGQgU2NpZW5jZTo8L3N0cm9uZz4gJHtzdGFyLnJlYWxXb3JsZENvbm5lY3Rpb259XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJzY29yZS1icmVha2Rvd25cIj5cbiAgICAgICAgPHNwYW4+QmFzZSBBbmFseXNpczogPHN0cm9uZz4rNTAwPC9zdHJvbmc+PC9zcGFuPlxuICAgICAgICA8c3Bhbj5TdGVsbGFyIFdpbmQgQm9udXM6IDxzdHJvbmc+KyR7dGltZUJvbnVzfTwvc3Ryb25nPjwvc3Bhbj5cbiAgICAgICAgPHNwYW4+VG90YWwgRWFybmVkOiA8c3Ryb25nPiske2Nhc2VQb2ludHN9PC9zdHJvbmc+PC9zcGFuPlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYWN0aW9uc1wiPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLW5leHQtY2FzZVwiIGNsYXNzPVwiYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCI+XG4gICAgICAgICAgJHtpc0xhc3QgPyAnVklFVyBGSU5BTCBTVVJWRVkgUkVQT1JUJyA6IGBORVhUIFNUQVI6ICR7U1RBUl9DQVNFU1t0aGlzLmNhc2VJbmRleCArIDFdLmNhdGFsb2dOYW1lfWB9XG4gICAgICAgIDwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMubW9kYWxDb250ZW50LnF1ZXJ5U2VsZWN0b3IoJyNidG4tbmV4dC1jYXNlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgaWYgKGlzTGFzdCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJWaWN0b3J5KCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmh1ZExheWVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLmxvYWRDYXNlKHRoaXMuY2FzZUluZGV4ICsgMSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyVmljdG9yeSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICd2aWN0b3J5JztcbiAgICB0aGlzLmh1ZExheWVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZW5kT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVuZENvbnRlbnQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhZGdlIG1vZGFsLWJhZGdlLWdvb2RcIj5TVVJWRVkgQ09NUExFVEU8L2Rpdj5cbiAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+TWFzdGVyIEV4by1HZW9jaGVtaXN0ITwvaDI+XG4gICAgICA8cCBjbGFzcz1cIm1vZGFsLXN1bW1hcnlcIj5cbiAgICAgICAgWW91IGFuYWx5emVkIGFsbCAke1NUQVJfQ0FTRVMubGVuZ3RofSBwb2xsdXRlZCB3aGl0ZSBkd2FyZnMsIHJlYWRpbmcgc2hyZWRkZWQgYWxpZW4gaXJvbiBjb3JlcywgdmFwb3JpemVkIGljeSBjcnVzdHMsIGFuZCBleG90aWMgc2lsaWNhdGUgbWFudGxlcyBhY3Jvc3MgdGhlIGdhbGF4eSFcbiAgICAgIDwvcD5cbiAgICAgIDxkaXYgY2xhc3M9XCJzY29yZS1icmVha2Rvd25cIj5cbiAgICAgICAgPHNwYW4+RmluYWwgU2NvcmU6IDxzdHJvbmc+JHt0aGlzLnNjb3JlfTwvc3Ryb25nPjwvc3Bhbj5cbiAgICAgICAgPHNwYW4+QmVzdCBTY29yZTogPHN0cm9uZz4ke3RoaXMucHJvZ3Jlc3MuaGlnaFNjb3JlfTwvc3Ryb25nPjwvc3Bhbj5cbiAgICAgICAgPHNwYW4+UHJvYmVzIExlZnQ6IDxzdHJvbmc+JHt0aGlzLmxpdmVzfSAvIDM8L3N0cm9uZz48L3NwYW4+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1hY3Rpb25zXCI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4tcmVwbGF5XCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiIHR5cGU9XCJidXR0b25cIj5QTEFZIEFHQUlOPC9idXR0b24+XG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4tdG8tdGl0bGVcIiBjbGFzcz1cImJ0bi1naG9zdFwiIHR5cGU9XCJidXR0b25cIj5USVRMRSBTQ1JFRU48L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gICAgdGhpcy5iaW5kRW5kQnV0dG9ucygpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJHYW1lT3ZlcihyZWFzb246IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLmZsYXJlSW50ZW5zaXR5ID0gMDtcbiAgICB0aGlzLmZsYXJlVGltZXIgPSAwO1xuICAgIHRoaXMudXBkYXRlRmxhcmVPdmVybGF5KCk7XG4gICAgdGhpcy5odWRMYXllci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5lbmRPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgdGhpcy5lbmRDb250ZW50LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWRnZSBtb2RhbC1iYWRnZS13YXJuXCI+TUlTU0lPTiBJTlRFUlJVUFRFRDwvZGl2PlxuICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5UZWxlbWV0cnkgTG9zdDwvaDI+XG4gICAgICA8cCBjbGFzcz1cIm1vZGFsLXN1bW1hcnlcIj4ke3JlYXNvbn08L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwic2NvcmUtYnJlYWtkb3duXCI+XG4gICAgICAgIDxzcGFuPlNjb3JlIFJlYWNoZWQ6IDxzdHJvbmc+JHt0aGlzLnNjb3JlfTwvc3Ryb25nPjwvc3Bhbj5cbiAgICAgICAgPHNwYW4+QmVzdCBTY29yZTogPHN0cm9uZz4ke3RoaXMucHJvZ3Jlc3MuaGlnaFNjb3JlfTwvc3Ryb25nPjwvc3Bhbj5cbiAgICAgICAgPHNwYW4+Q2FzZSBSZWFjaGVkOiA8c3Ryb25nPiR7dGhpcy5jYXNlSW5kZXggKyAxfSAvICR7U1RBUl9DQVNFUy5sZW5ndGh9PC9zdHJvbmc+PC9zcGFuPlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYWN0aW9uc1wiPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXJlcGxheVwiIGNsYXNzPVwiYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCI+UkVUUlkgTUlTU0lPTjwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXRvLXRpdGxlXCIgY2xhc3M9XCJidG4tZ2hvc3RcIiB0eXBlPVwiYnV0dG9uXCI+VElUTEUgU0NSRUVOPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICAgIHRoaXMuYmluZEVuZEJ1dHRvbnMoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRW5kQnV0dG9ucygpOiB2b2lkIHtcbiAgICB0aGlzLmVuZENvbnRlbnQucXVlcnlTZWxlY3RvcignI2J0bi1yZXBsYXknKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnN0YXJ0TmV3UnVuKCk7XG4gICAgfSk7XG4gICAgdGhpcy5lbmRDb250ZW50LnF1ZXJ5U2VsZWN0b3IoJyNidG4tdG8tdGl0bGUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnJlbmRlclRpdGxlU2NyZWVuKCk7XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJTb2xhckZsYXJlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3Qgc3RhciA9IHRoaXMuZ2V0Q3VycmVudENhc2UoKTtcbiAgICBjb25zdCBzdHJlbmd0aCA9IE1hdGgubWF4KDEyLCBzdGFyLmZsYXJlU3RyZW5ndGggfHwgMTUpO1xuXG4gICAgdGhpcy5mbGFyZVRpbWVyID0gMy4yO1xuICAgIHRoaXMuZmxhcmVJbnRlbnNpdHkgPSAxLjA7XG4gICAgdGhpcy5mbGFyZUJhbm5lclRpbWVyID0gMy4yO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZmxhcmUnLCB7IHZvbHVtZTogMC43MiB9KTtcblxuICAgIC8vIERyaWZ0IDIgcmFuZG9tIGVsZW1lbnRhbCBzbGlkZXJzIHNsaWdodGx5IG9mZiB0aGVpciBjdXJyZW50IHZhbHVlc1xuICAgIGNvbnN0IGtleXMgPSBbLi4uRUxFTUVOVF9PUkRFUl07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyOyBpKyspIHtcbiAgICAgIGNvbnN0IHBpY2tJZHggPSBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBrZXlzLmxlbmd0aCk7XG4gICAgICBjb25zdCBrZXkgPSBrZXlzLnNwbGljZShwaWNrSWR4LCAxKVswXTtcbiAgICAgIGNvbnN0IGRpciA9IE1hdGgucmFuZG9tKCkgPCAwLjUgPyAtMSA6IDE7XG4gICAgICBjb25zdCBkZWx0YSA9IE1hdGgucm91bmQoKDAuNTUgKyBNYXRoLnJhbmRvbSgpICogMC40NSkgKiBzdHJlbmd0aCkgKiBkaXI7XG4gICAgICB0aGlzLnBsYXllck1peFtrZXldID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKHRoaXMucGxheWVyTWl4W2tleV0gKyBkZWx0YSkpKTtcbiAgICB9XG5cbiAgICB0aGlzLmV2YWx1YXRlU3BlY3RydW0oKTtcbiAgICB0aGlzLnVwZGF0ZVNsaWRlcnNVaSgpO1xuICAgIHRoaXMudXBkYXRlRmxhcmVPdmVybGF5KCk7XG4gICAgdGhpcy5kcmF3U3BlY3RydW0oKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHNvbHZlU3BlY3RydW1Gb3JEZWJ1ZygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IHN0YXIgPSB0aGlzLmdldEN1cnJlbnRDYXNlKCk7XG4gICAgdGhpcy5wbGF5ZXJNaXggPSB7IC4uLnN0YXIudGFyZ2V0TWl4IH07XG4gICAgdGhpcy5ldmFsdWF0ZVNwZWN0cnVtKCk7XG4gICAgdGhpcy51cGRhdGVTbGlkZXJzVWkoKTtcbiAgICB0aGlzLmRyYXdTcGVjdHJ1bSgpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0UGF1c2VkKHA6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHA7XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdFNlYzogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihNYXRoLm1heChkdFNlYywgMCksIDAuMSk7XG5cbiAgICBpZiAodGhpcy5mZWVkYmFja1RpbWVyID4gMCkge1xuICAgICAgdGhpcy5mZWVkYmFja1RpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5mZWVkYmFja1RpbWVyIC0gZHQpO1xuICAgICAgaWYgKHRoaXMuZmVlZGJhY2tUaW1lciA9PT0gMCkge1xuICAgICAgICB0aGlzLmZlZWRiYWNrVG9hc3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQgfHwgdGhpcy5pc01vZGFsQmxvY2tpbmcoKSkge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHN0YXIgPSB0aGlzLmdldEN1cnJlbnRDYXNlKCk7XG5cbiAgICAvLyBDb3VudGRvd24gc3RlbGxhciB3aW5kIHRpbWVyXG4gICAgdGhpcy50aW1lUmVtYWluaW5nID0gTWF0aC5tYXgoMCwgdGhpcy50aW1lUmVtYWluaW5nIC0gZHQpO1xuICAgIGlmICh0aGlzLnRpbWVSZW1haW5pbmcgPD0gMCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdmYWlsJyk7XG4gICAgICB0aGlzLnRyaWdnZXJHYW1lT3ZlcihcbiAgICAgICAgYFN0ZWxsYXIgd2luZCBvdmVyd2hlbG1lZCB0aGUgc3BlY3Ryb2dyYXBoIG9uICR7c3Rhci5jYXRhbG9nTmFtZX0gYmVmb3JlIHlvdXIgcmVwb3J0IHdhcyBmaWxlZC5gXG4gICAgICApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFBlcmlvZGljIHNvbGFyIGZsYXJlc1xuICAgIGlmIChzdGFyLmZsYXJlSW50ZXJ2YWxTZWMgPiAwKSB7XG4gICAgICB0aGlzLmZsYXJlQ29vbGRvd24gLT0gZHQ7XG4gICAgICBpZiAodGhpcy5mbGFyZUNvb2xkb3duIDw9IDApIHtcbiAgICAgICAgdGhpcy5mbGFyZUNvb2xkb3duID0gc3Rhci5mbGFyZUludGVydmFsU2VjO1xuICAgICAgICB0aGlzLnRyaWdnZXJTb2xhckZsYXJlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRGVjYXkgZmxhcmUgcHVsc2UgJiBzdGF0aWNcbiAgICBpZiAodGhpcy5mbGFyZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5mbGFyZVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5mbGFyZVRpbWVyIC0gZHQpO1xuICAgICAgdGhpcy5mbGFyZUludGVuc2l0eSA9IE1hdGgubWluKDEsIHRoaXMuZmxhcmVUaW1lciAvIDIuMik7XG4gICAgICB0aGlzLmZsYXJlQmFubmVyVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmZsYXJlQmFubmVyVGltZXIgLSBkdCk7XG4gICAgICB0aGlzLnVwZGF0ZUZsYXJlT3ZlcmxheSgpO1xuICAgICAgdGhpcy5kcmF3U3BlY3RydW0oKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuZmxhcmVJbnRlbnNpdHkgPiAwKSB7XG4gICAgICB0aGlzLmZsYXJlSW50ZW5zaXR5ID0gMDtcbiAgICAgIHRoaXMudXBkYXRlRmxhcmVPdmVybGF5KCk7XG4gICAgICB0aGlzLmRyYXdTcGVjdHJ1bSgpO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlSHVkVWkoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIdWRVaSgpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFyID0gdGhpcy5nZXRDdXJyZW50Q2FzZSgpO1xuICAgIHRoaXMuaHVkU2NvcmVWYWwudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zY29yZSk7XG4gICAgdGhpcy5odWRMaXZlc1ZhbC50ZXh0Q29udGVudCA9ICdcdTI1Q0YnLnJlcGVhdCh0aGlzLmxpdmVzKSArICdcdTI1Q0InLnJlcGVhdChNYXRoLm1heCgwLCAzIC0gdGhpcy5saXZlcykpO1xuICAgIHRoaXMuaHVkVGltZXJUZXh0LnRleHRDb250ZW50ID0gYCR7TWF0aC5jZWlsKHRoaXMudGltZVJlbWFpbmluZyl9c2A7XG5cbiAgICBjb25zdCBwY3QgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsICh0aGlzLnRpbWVSZW1haW5pbmcgLyBzdGFyLnRpbWVMaW1pdFNlYykgKiAxMDApKTtcbiAgICB0aGlzLmh1ZFRpbWVyRmlsbC5zdHlsZS53aWR0aCA9IGAke3BjdH0lYDtcbiAgICB0aGlzLmh1ZFRpbWVyRmlsbC5jbGFzc0xpc3QudG9nZ2xlKCd3YXJuJywgcGN0IDwgMzUgJiYgcGN0ID49IDE2KTtcbiAgICB0aGlzLmh1ZFRpbWVyRmlsbC5jbGFzc0xpc3QudG9nZ2xlKCdkYW5nZXInLCBwY3QgPCAxNik7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUZsYXJlT3ZlcmxheSgpOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmUgPSB0aGlzLmZsYXJlSW50ZW5zaXR5ID4gMC4wMjtcbiAgICB0aGlzLmZsYXJlUHVsc2VFbC5zdHlsZS5vcGFjaXR5ID0gYWN0aXZlID8gU3RyaW5nKDAuMjUgKyB0aGlzLmZsYXJlSW50ZW5zaXR5ICogMC41NSkgOiAnMCc7XG4gICAgdGhpcy5mbGFyZUFsZXJ0RWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWFjdGl2ZSk7XG5cbiAgICBjb25zdCBjdHggPSB0aGlzLnN0YXRpY0NhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSByZXR1cm47XG5cbiAgICBpZiAoIWFjdGl2ZSkge1xuICAgICAgdGhpcy5zdGF0aWNDYW52YXMuc3R5bGUub3BhY2l0eSA9ICcwJztcbiAgICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgdGhpcy5zdGF0aWNDYW52YXMud2lkdGgsIHRoaXMuc3RhdGljQ2FudmFzLmhlaWdodCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gTGlnaHR3ZWlnaHQgcmV0cm8tc2NpLWZpIGFtYmVyIHN0YXRpYyBzY2FubGluZXNcbiAgICBjb25zdCB3ID0gMjQwO1xuICAgIGNvbnN0IGggPSAxMzU7XG4gICAgaWYgKHRoaXMuc3RhdGljQ2FudmFzLndpZHRoICE9PSB3IHx8IHRoaXMuc3RhdGljQ2FudmFzLmhlaWdodCAhPT0gaCkge1xuICAgICAgdGhpcy5zdGF0aWNDYW52YXMud2lkdGggPSB3O1xuICAgICAgdGhpcy5zdGF0aWNDYW52YXMuaGVpZ2h0ID0gaDtcbiAgICB9XG4gICAgdGhpcy5zdGF0aWNDYW52YXMuc3R5bGUub3BhY2l0eSA9IFN0cmluZygwLjE0ICsgdGhpcy5mbGFyZUludGVuc2l0eSAqIDAuMjQpO1xuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICB0aGlzLm5vaXNlU2VlZCA9ICh0aGlzLm5vaXNlU2VlZCAqIDE2NjQ1MjUgKyAxMDEzOTA0MjIzKSA+Pj4gMDtcbiAgICBsZXQgcyA9IHRoaXMubm9pc2VTZWVkO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTYwOyBpKyspIHtcbiAgICAgIHMgPSAocyAqIDE2NjQ1MjUgKyAxMDEzOTA0MjIzKSA+Pj4gMDtcbiAgICAgIGNvbnN0IHggPSBzICUgdztcbiAgICAgIHMgPSAocyAqIDE2NjQ1MjUgKyAxMDEzOTA0MjIzKSA+Pj4gMDtcbiAgICAgIGNvbnN0IHkgPSBzICUgaDtcbiAgICAgIGNvbnN0IGxlbiA9IDQgKyAocyAlIDI4KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBpICUgMyA9PT0gMCA/ICdyZ2JhKDI1NSwgMTkwLCA4MCwgMC43KScgOiAncmdiYSgyNTUsIDI0MCwgMjEwLCAwLjQ1KSc7XG4gICAgICBjdHguZmlsbFJlY3QoeCwgeSwgbGVuLCAxLjUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NwZWN0cnVtKCk6IHZvaWQge1xuICAgIGNvbnN0IGNhbnZhcyA9IHRoaXMuc3BlY3RydW1DYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHJldHVybjtcblxuICAgIGNvbnN0IHcgPSBjYW52YXMud2lkdGg7XG4gICAgY29uc3QgaCA9IGNhbnZhcy5oZWlnaHQ7XG4gICAgY29uc3Qgc3RhciA9IHRoaXMuZ2V0Q3VycmVudENhc2UoKTtcblxuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBEZWVwIG9ic2lkaWFuIGluc3RydW1lbnQgcGxhdGVcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwNzBiMTYnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIFR3byBob3Jpem9udGFsIHNwZWN0cnVtIGJhbmRzOlxuICAgIC8vIFRvcCBiYW5kICh5OiAxNi4uNTgpID0gU3RhcidzIE9ic2VydmVkIEFic29ycHRpb24gU3BlY3RydW1cbiAgICAvLyBCb3R0b20gYmFuZCAoeTogNjYuLjEwOCkgPSBQbGF5ZXIncyBMYWIgTW9kZWwgU3BlY3RydW1cbiAgICBjb25zdCB0b3BZID0gMTA7XG4gICAgY29uc3QgYm90WSA9IDUyO1xuICAgIGNvbnN0IGJhbmRIID0gMzQ7XG5cbiAgICBjb25zdCBkcmF3UmFpbmJvd0JhbmQgPSAoeTogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIDAsIHcsIDApO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC4wLCAnIzFlMmI2YicpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC4yLCAnIzJkNzJiOCcpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC40MiwgJyMyZWE4ODgnKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNjYsICcjYjhhMDM4Jyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjg2LCAnI2I4NGYzYycpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMS4wLCAnIzU5MWIyZScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjM0O1xuICAgICAgY3R4LmZpbGxSZWN0KDEwLCB5LCB3IC0gMjAsIGJhbmRIKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDE7XG5cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE2NSwgMjIwLCAyNTUsIDAuMjUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgY3R4LnN0cm9rZVJlY3QoMTAsIHksIHcgLSAyMCwgYmFuZEgpO1xuICAgIH07XG5cbiAgICBkcmF3UmFpbmJvd0JhbmQodG9wWSk7XG4gICAgZHJhd1JhaW5ib3dCYW5kKGJvdFkpO1xuXG4gICAgLy8gQmFuZCBsYWJlbHMgb24gbGVmdCBlZGdlXG4gICAgY3R4LmZvbnQgPSAnYm9sZCAxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxOTgsIDIyOCwgMjU1LCAwLjcyKSc7XG4gICAgY3R4LmZpbGxUZXh0KCdTVEFSJywgMTQsIHRvcFkgKyAxMik7XG4gICAgY3R4LmZpbGxUZXh0KCdMQUInLCAxNCwgYm90WSArIDEyKTtcblxuICAgIC8vIERyYXcgZWFjaCBlbGVtZW50J3MgYWJzb3JwdGlvbiBsaW5lICYgaW50ZW5zaXR5IGJhclxuICAgIGZvciAoY29uc3Qga2V5IG9mIEVMRU1FTlRfT1JERVIpIHtcbiAgICAgIGNvbnN0IG1ldGEgPSBFTEVNRU5UU1trZXldO1xuICAgICAgY29uc3QgY3ggPSAxMCArICgodyAtIDIwKSAqIG1ldGEuYmFuZFBvc2l0aW9uUGN0KSAvIDEwMDtcbiAgICAgIGNvbnN0IGppdHRlciA9XG4gICAgICAgIHRoaXMuZmxhcmVJbnRlbnNpdHkgPiAwLjA1XG4gICAgICAgICAgPyBNYXRoLnNpbih0aGlzLm5vaXNlU2VlZCAqIDAuMDEgKyBtZXRhLndhdmVsZW5ndGhObSkgKiB0aGlzLmZsYXJlSW50ZW5zaXR5ICogN1xuICAgICAgICAgIDogMDtcblxuICAgICAgY29uc3QgdGFyZ2V0VmFsID0gc3Rhci50YXJnZXRNaXhba2V5XTtcbiAgICAgIGNvbnN0IHBsYXllclZhbCA9IHRoaXMucGxheWVyTWl4W2tleV07XG4gICAgICBjb25zdCBtYXRjaGVkID0gTWF0aC5hYnMocGxheWVyVmFsIC0gdGFyZ2V0VmFsKSA8PSBzdGFyLnRvbGVyYW5jZTtcblxuICAgICAgLy8gVG9wOiBTdGFyIFRhcmdldCBhYnNvcnB0aW9uIGRpcCAoZGFyayBjb3JlICsgYnJpZ2h0IGNvbG9yZWQgaW50ZW5zaXR5IGJhcilcbiAgICAgIGNvbnN0IHRXaWR0aCA9IDQgKyAodGFyZ2V0VmFsIC8gMTAwKSAqIDE4O1xuICAgICAgY29uc3QgdEJhckggPSBNYXRoLm1heCg0LCAodGFyZ2V0VmFsIC8gMTAwKSAqIChiYW5kSCAtIDYpKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDQsIDcsIDE2LCAwLjg1KSc7XG4gICAgICBjdHguZmlsbFJlY3QoY3ggLSB0V2lkdGggLyAyICsgaml0dGVyLCB0b3BZICsgMSwgdFdpZHRoLCBiYW5kSCAtIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IG1ldGEuY29sb3I7XG4gICAgICBjdHguZmlsbFJlY3QoY3ggLSAyLjUgKyBqaXR0ZXIsIHRvcFkgKyBiYW5kSCAtIHRCYXJIIC0gMiwgNSwgdEJhckgpO1xuXG4gICAgICAvLyBCb3R0b206IFBsYXllciBMYWIgTW9kZWwgYWJzb3JwdGlvbiBkaXBcbiAgICAgIGNvbnN0IHBXaWR0aCA9IDQgKyAocGxheWVyVmFsIC8gMTAwKSAqIDE4O1xuICAgICAgY29uc3QgcEJhckggPSBNYXRoLm1heCg0LCAocGxheWVyVmFsIC8gMTAwKSAqIChiYW5kSCAtIDYpKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDQsIDcsIDE2LCAwLjg1KSc7XG4gICAgICBjdHguZmlsbFJlY3QoY3ggLSBwV2lkdGggLyAyLCBib3RZICsgMSwgcFdpZHRoLCBiYW5kSCAtIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IG1hdGNoZWQgPyAnIzY2ZmZiMicgOiBtZXRhLmNvbG9yO1xuICAgICAgY3R4LmZpbGxSZWN0KGN4IC0gMi41LCBib3RZICsgYmFuZEggLSBwQmFySCAtIDIsIDUsIHBCYXJIKTtcblxuICAgICAgLy8gVmVydGljYWwgYWxpZ25tZW50IGd1aWRlIGJldHdlZW4gdG9wICYgYm90dG9tXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBtYXRjaGVkID8gJ3JnYmEoMTAyLCAyNTUsIDE3OCwgMC42NSknIDogJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC4xNiknO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFsyLCAyXSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGN4LCB0b3BZICsgYmFuZEgpO1xuICAgICAgY3R4LmxpbmVUbyhjeCwgYm90WSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgICAvLyBFbGVtZW50IHN5bWJvbCAmIHdhdmVsZW5ndGggY2FwdGlvbiBhdCBib3R0b21cbiAgICAgIGN0eC5mb250ID0gJ2JvbGQgMTFweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBtYXRjaGVkID8gJyM2NmZmYjInIDogbWV0YS5jb2xvcjtcbiAgICAgIGN0eC5maWxsVGV4dChgJHttZXRhLmtleX0gJHttZXRhLndhdmVsZW5ndGhObX1ubWAsIGN4LCBoIC0gNSk7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIH1cblxuICAgIC8vIEFtYmVyIHN0YXRpYyBiYXJzIGluc2lkZSBzcGVjdHJ1bSBkdXJpbmcgZmxhcmVcbiAgICBpZiAodGhpcy5mbGFyZUludGVuc2l0eSA+IDAuMDUpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyNTUsIDE3NCwgNDgsICR7dGhpcy5mbGFyZUludGVuc2l0eSAqIDAuMjh9KWA7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93RmVlZGJhY2sobXNnOiBzdHJpbmcsIGtpbmQ6ICdpbmZvJyB8ICdnb29kJyB8ICd3YXJuJyB8ICdiYWQnLCBkdXJhdGlvblNlYzogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5mZWVkYmFja01zZyA9IG1zZztcbiAgICB0aGlzLmZlZWRiYWNrS2luZCA9IGtpbmQ7XG4gICAgdGhpcy5mZWVkYmFja1RpbWVyID0gZHVyYXRpb25TZWM7XG4gICAgdGhpcy5mZWVkYmFja1RvYXN0LnRleHRDb250ZW50ID0gbXNnO1xuICAgIHRoaXMuZmVlZGJhY2tUb2FzdC5jbGFzc05hbWUgPSBgZmVlZGJhY2stdG9hc3QgdG9hc3QtJHtraW5kfWA7XG4gIH1cblxuICBwdWJsaWMgZ2V0U25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IHN0YXIgPSB0aGlzLmdldEN1cnJlbnRDYXNlKCk7XG4gICAgbGV0IHRvdGFsRGlmZiA9IDA7XG4gICAgZm9yIChjb25zdCBrZXkgb2YgRUxFTUVOVF9PUkRFUikge1xuICAgICAgdG90YWxEaWZmICs9IE1hdGguYWJzKHRoaXMucGxheWVyTWl4W2tleV0gLSBzdGFyLnRhcmdldE1peFtrZXldKTtcbiAgICB9XG4gICAgY29uc3QgbWF0Y2hTY29yZVBjdCA9IE1hdGgubWF4KFxuICAgICAgMCxcbiAgICAgIE1hdGgubWluKDEwMCwgTWF0aC5yb3VuZCgxMDAgLSAodG90YWxEaWZmIC8gRUxFTUVOVF9PUkRFUi5sZW5ndGgpICogMS40NSkpXG4gICAgKTtcblxuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBoaWdoU2NvcmU6IHRoaXMucHJvZ3Jlc3MuaGlnaFNjb3JlLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBjYXNlSW5kZXg6IHRoaXMuY2FzZUluZGV4LFxuICAgICAgdG90YWxDYXNlczogU1RBUl9DQVNFUy5sZW5ndGgsXG4gICAgICBjYXNlSWQ6IHN0YXIuaWQsXG4gICAgICB0aW1lUmVtYWluaW5nOiBNYXRoLnJvdW5kKHRoaXMudGltZVJlbWFpbmluZyAqIDEwKSAvIDEwLFxuICAgICAgdGltZUxpbWl0OiBzdGFyLnRpbWVMaW1pdFNlYyxcbiAgICAgIHBsYXllck1peDogeyAuLi50aGlzLnBsYXllck1peCB9LFxuICAgICAgdGFyZ2V0TWl4OiB7IC4uLnN0YXIudGFyZ2V0TWl4IH0sXG4gICAgICB0b2xlcmFuY2U6IHN0YXIudG9sZXJhbmNlLFxuICAgICAgbWF0Y2hTY29yZVBjdCxcbiAgICAgIHNwZWN0cnVtTG9ja2VkOiB0aGlzLnNwZWN0cnVtTG9ja2VkLFxuICAgICAgZmxhcmVBY3RpdmU6IHRoaXMuZmxhcmVJbnRlbnNpdHkgPiAwLjA1LFxuICAgICAgZmxhcmVJbnRlbnNpdHk6IE1hdGgucm91bmQodGhpcy5mbGFyZUludGVuc2l0eSAqIDEwMCkgLyAxMDAsXG4gICAgICBtb2RhbE9wZW46IHRoaXMuaXNNb2RhbEJsb2NraW5nKCksXG4gICAgICB0dXRvcmlhbFN0ZXA6IHRoaXMudHV0b3JpYWxTdGVwLFxuICAgICAgcGxheWVyOiB0aGlzLmNhbGxiYWNrcy5nZXRTdGFyUG9zaXRpb24oKVxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGVtaXRTdGF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXRlQ2hhbmdlKHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FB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SUFBSSxLQUFLLElBQUksR0FBRyxJQUFJLFNBQVMsZ0JBQWdCLFNBQVMsU0FBUyxJQUFJO0FBQzFGLGtCQUFVO0FBQUEsVUFDUixTQUFTO0FBQUEsVUFDVCxTQUFTO0FBQUEsVUFDVCxTQUFTO0FBQUEsVUFDVDtBQUFBLFFBQ0Y7QUFDQSxZQUFJLE9BQU8sTUFBTTtBQUNmLGlCQUFPLEtBQUssUUFBUTtBQUFBLFFBQ3RCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsZ0JBQWdCLENBQUMsaUJBQWlCO0FBQ2hDLHdCQUFnQjtBQUNoQixhQUFLLFVBQVUseUJBQXlCLGFBQWE7QUFBQSxNQUN2RDtBQUFBLE1BQ0EsaUJBQWlCLE1BQU0sVUFBVSxnQkFBZ0I7QUFBQSxJQUNuRCxDQUFDO0FBRUQscUJBQWlCLElBQUksWUFBWTtBQUdqQyxxQkFBaUIsT0FBTyxFQUFFLHVCQUF1QixjQUFjLElBQUk7QUFBQSxNQUNqRSxZQUFZO0FBQUEsSUFDZCxDQUFDO0FBR0QsUUFBSSxXQUFXLFlBQVksSUFBSTtBQUMvQixRQUFJLFNBQVM7QUFFYixhQUFTLEtBQUssS0FBbUI7QUFDL0IsWUFBTSxRQUFRLEtBQUssSUFBSSxLQUFLLEtBQUssSUFBSSxJQUFJLE1BQU0sWUFBWSxHQUFJLENBQUM7QUFDaEUsaUJBQVc7QUFDWCxVQUFJLENBQUMsUUFBUTtBQUNYLFlBQUksS0FBSyxLQUFLO0FBQUEsTUFDaEI7QUFDQSw0QkFBc0IsSUFBSTtBQUFBLElBQzVCO0FBQ0EsMEJBQXNCLElBQUk7QUFHMUIsV0FBTyxPQUFPO0FBQUEsTUFDWixPQUFPO0FBQUEsTUFDUCxJQUFJLFNBQXVCO0FBQ3pCLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLEtBQUssVUFBVSxJQUFJLENBQUM7QUFDbkQsY0FBTSxLQUFLLFVBQVU7QUFDckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGNBQUksS0FBSyxFQUFFO0FBQ1gsb0JBQVUsZUFBZSxFQUFFO0FBQUEsUUFDN0I7QUFDQSxlQUFPLEtBQU0sUUFBUSxJQUFJLFlBQVk7QUFBQSxNQUN2QztBQUFBLE1BQ0EsUUFBYztBQUNaLGlCQUFTO0FBQ1QsWUFBSSxVQUFVLElBQUk7QUFBQSxNQUNwQjtBQUFBLE1BQ0EsU0FBZTtBQUNiLGlCQUFTO0FBQ1QsWUFBSSxVQUFVLEtBQUs7QUFBQSxNQUNyQjtBQUFBLE1BQ0EsZUFBcUI7QUFDbkIsWUFBSSxrQkFBa0I7QUFBQSxNQUN4QjtBQUFBLE1BQ0EsZ0JBQXNCO0FBQ3BCLFlBQUksc0JBQXNCO0FBQUEsTUFDNUI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
