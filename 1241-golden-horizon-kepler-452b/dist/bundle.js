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

  // ../tmp/pf-build-phaser-shim-ufkKY9/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-ufkKY9/phaser-global-shim.cjs"(exports, module) {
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
  var HorizonAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "golden_horizon_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/bgm_golden_horizon.mp3",
        magnetic: "assets/audio/sfx_magnetic_pulse.wav",
        resonant: "assets/audio/sfx_resonant_flash.wav",
        radiator: "assets/audio/sfx_radiator_deploy.wav",
        warning: "assets/audio/sfx_solar_warning.wav",
        deflect: "assets/audio/sfx_solar_deflect.wav",
        hit: "assets/audio/sfx_solar_hit.wav",
        epoch: "assets/audio/sfx_epoch_chime.wav",
        click: "assets/audio/sfx_ui_click.wav"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    play(key, volume = 0.7) {
      this.manager.playSfx(key, { volume, jitter: 0.04 });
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
  var horizonAudio = new HorizonAudio();

  // src/scenes/HorizonScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var HorizonScene = class extends import_phaser.default.Scene {
    bgTile;
    zoneGraphics;
    starGlowGraphics;
    starSprite;
    planetSprite;
    atmosphereGraphics;
    fxGraphics;
    radiatorSprites = [];
    cmeSprites = /* @__PURE__ */ new Map();
    auLabels = [];
    planetLabel;
    starLabel;
    zoneLegendText;
    sparks = [];
    orbitPhase = 0;
    visualTime = 0;
    // Layout geometry computed on create() and resize
    starX = 0;
    centerY = 0;
    pxPerAU = 360;
    planetX = 0;
    planetBaseRadius = 56;
    starBaseRadius = 110;
    getState;
    onStepFrame;
    resizeHandler;
    constructor(getState, onStepFrame) {
      super({ key: "HorizonScene" });
      this.getState = getState;
      this.onStepFrame = onStepFrame;
    }
    preload() {
      this.load.image("bg_horizon", "assets/backgrounds/cosmic_horizon.png");
      this.load.image("star_kepler452", "assets/sprites/star_kepler452.png");
      this.load.image("planet_kepler452b", "assets/sprites/planet_kepler452b.png");
      this.load.image("radiator_array", "assets/sprites/radiator_array.png");
      this.load.image("solar_cme", "assets/sprites/solar_cme.png");
    }
    create() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.bgTile = this.add.tileSprite(0, 0, w, h, "bg_horizon").setOrigin(0, 0).setDepth(0);
      this.zoneGraphics = this.add.graphics().setDepth(2);
      this.starGlowGraphics = this.add.graphics().setDepth(3);
      this.starSprite = this.add.image(0, 0, "star_kepler452").setDepth(4);
      this.atmosphereGraphics = this.add.graphics().setDepth(5);
      this.planetSprite = this.add.image(0, 0, "planet_kepler452b").setDepth(6);
      this.fxGraphics = this.add.graphics().setDepth(9);
      this.radiatorSprites = [];
      for (let i = 0; i < 5; i++) {
        const rad = this.add.image(0, 0, "radiator_array").setDepth(8).setVisible(false);
        this.radiatorSprites.push(rad);
      }
      const labelStyle = {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        color: "#d9e5ff",
        stroke: "#0a0f22",
        strokeThickness: 3
      };
      this.auLabels = [];
      const auTicks = [0.8, 1.3, 1.6, 2];
      for (const au of auTicks) {
        const txt = this.add.text(0, 0, `${au.toFixed(2)} AU`, labelStyle).setOrigin(0.5, 0).setDepth(5).setAlpha(0.75);
        this.auLabels.push(txt);
      }
      this.starLabel = this.add.text(0, 0, "Kepler-452 (G-Type Star)", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#ffe299",
        stroke: "#0a0f22",
        strokeThickness: 4
      }).setOrigin(0, 1).setDepth(10);
      this.planetLabel = this.add.text(0, 0, "Kepler-452b", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#8ee6ff",
        stroke: "#0a0f22",
        strokeThickness: 4
      }).setOrigin(0.5, 0).setDepth(10);
      this.zoneLegendText = this.add.text(0, 0, "Habitable Zone Rings:  \u25CF Runaway   \u25CF Moist Greenhouse   \u25CF Liquid Ocean Zone", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        color: "#d8e3fa",
        stroke: "#0a0f22",
        strokeThickness: 3
      }).setOrigin(0.5, 1).setDepth(10).setAlpha(0.86);
      this.cmeSprites.clear();
      this.sparks = [];
      this.applyLayout(w, h);
      this.resizeHandler = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        this.cmeSprites.clear();
      });
    }
    spawnDeflectionBurst(golden) {
      const colorA = golden ? 16769689 : 6215671;
      const colorB = golden ? 16091709 : 10416383;
      const count = golden ? 28 : 16;
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.25;
        const speed = 75 + Math.random() * 145;
        this.sparks.push({
          x: this.planetX - this.planetBaseRadius * 0.45,
          y: this.centerY + (Math.random() - 0.5) * 26,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.35,
          size: 2.5 + Math.random() * 3.5,
          color: i % 2 === 0 ? colorA : colorB
        });
      }
    }
    spawnImpactBurst() {
      for (let i = 0; i < 20; i++) {
        const angle = -Math.PI * 0.6 + Math.random() * Math.PI * 1.2;
        const speed = 55 + Math.random() * 120;
        this.sparks.push({
          x: this.planetX - this.planetBaseRadius * 0.3,
          y: this.centerY + (Math.random() - 0.5) * 34,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 0.4 + Math.random() * 0.3,
          size: 3 + Math.random() * 3,
          color: i % 2 === 0 ? 16736599 : 16757575
        });
      }
      this.cameras.main.shake(180, 5e-3);
    }
    applyLayout(w, h) {
      if (!this.bgTile) return;
      this.bgTile.setSize(w, h);
      const scaleBg = Math.max(w / 2048, h / 1024);
      this.bgTile.setTileScale(scaleBg, scaleBg);
      const isPortrait = h > w * 1.05;
      const topSafe = isPortrait ? 130 : 84;
      const bottomSafe = isPortrait ? 185 : 108;
      const usableH = Math.max(180, h - topSafe - bottomSafe);
      this.centerY = topSafe + usableH * 0.5;
      this.starX = isPortrait ? w * 0.06 : w * 0.1;
      const orbitSpanPx = Math.max(150, isPortrait ? w * 0.52 : w * 0.46);
      this.pxPerAU = orbitSpanPx / 1.046;
      this.planetX = this.starX + 1.046 * this.pxPerAU;
      this.starBaseRadius = Math.min(usableH * 0.32, isPortrait ? 78 : 118);
      this.planetBaseRadius = Math.min(usableH * 0.16, isPortrait ? 40 : 58);
      this.starSprite.setPosition(this.starX, this.centerY);
      this.planetSprite.setPosition(this.planetX, this.centerY);
      this.starLabel.setPosition(Math.max(14, this.starX + 10), Math.min(h - bottomSafe - 8, this.centerY + this.starBaseRadius + 24));
      this.planetLabel.setPosition(this.planetX, this.centerY + this.planetBaseRadius + 16);
      this.zoneLegendText.setPosition(w * 0.5, h - bottomSafe - 6);
      this.zoneLegendText.setVisible(w >= 540);
    }
    update(_time, deltaMs) {
      const dt = Math.min(0.05, deltaMs / 1e3);
      this.visualTime += dt;
      this.onStepFrame(dt);
      const state = this.getState();
      this.bgTile.tilePositionX += dt * (state.screen === "playing" && !state.paused && !state.modalPaused ? 8 * state.speedMultiplier : 3);
      this.renderHabitableZones(state);
      this.renderStar(state);
      this.renderPlanetAndAtmosphere(state, dt);
      this.renderRadiators(state, dt);
      this.renderCmes(state);
      this.renderShockwavesAndSparks(state, dt);
    }
    drawRingBand(g, cx, cy, innerR, outerR, color, alpha, segments = 64) {
      const rIn = Math.max(4, innerR);
      const rOut = Math.max(rIn + 2, outerR);
      const startA = -Math.PI * 0.58;
      const endA = Math.PI * 0.58;
      g.fillStyle(color, alpha);
      g.beginPath();
      for (let i = 0; i <= segments; i++) {
        const a = startA + (endA - startA) * i / segments;
        const x = cx + Math.cos(a) * rOut;
        const y = cy + Math.sin(a) * rOut;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      for (let i = segments; i >= 0; i--) {
        const a = startA + (endA - startA) * i / segments;
        g.lineTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
      }
      g.closePath();
      g.fillPath();
    }
    drawSmoothArc(g, cx, cy, radius, startAngle, endAngle, lineWidth, color, alpha, segments = 48) {
      if (Math.abs(endAngle - startAngle) < 5e-3) return;
      g.lineStyle(lineWidth, color, alpha);
      g.beginPath();
      for (let i = 0; i <= segments; i++) {
        const a = startAngle + (endAngle - startAngle) * i / segments;
        const x = cx + Math.cos(a) * radius;
        const y = cy + Math.sin(a) * radius;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.strokePath();
    }
    renderHabitableZones(state) {
      const g = this.zoneGraphics;
      g.clear();
      const rRunaway = state.hzInnerRunawayAU * this.pxPerAU;
      const rMoist = state.hzMoistEdgeAU * this.pxPerAU;
      const rOuter = state.hzOuterAU * this.pxPerAU;
      this.drawRingBand(g, this.starX, this.centerY, rMoist, rOuter, 3921043, 0.14);
      this.drawSmoothArc(g, this.starX, this.centerY, rOuter, -Math.PI * 0.56, Math.PI * 0.56, 2, 5429657, 0.62, 64);
      this.drawRingBand(g, this.starX, this.centerY, rRunaway, rMoist, 16096829, 0.2);
      this.drawSmoothArc(g, this.starX, this.centerY, rMoist, -Math.PI * 0.56, Math.PI * 0.56, 2.2, 16237404, 0.78, 64);
      this.drawSmoothArc(g, this.starX, this.centerY, rRunaway, -Math.PI * 0.56, Math.PI * 0.56, 2.2, 16736599, 0.72, 64);
      const trackEnd = this.scale.width - 20;
      g.lineStyle(1.5, 9348827, 0.28);
      g.beginPath();
      g.moveTo(this.starX + this.starBaseRadius * 0.8, this.centerY);
      g.lineTo(trackEnd, this.centerY);
      g.strokePath();
      const auTicks = [0.8, 1.3, 1.6, 2];
      for (let i = 0; i < auTicks.length; i++) {
        const au = auTicks[i];
        const tx = this.starX + au * this.pxPerAU;
        const lbl = this.auLabels[i];
        const visible = tx > this.starX + this.starBaseRadius + 18 && tx < this.scale.width - 36;
        lbl.setVisible(visible);
        if (visible) {
          g.lineStyle(1.5, 12110060, 0.45);
          g.beginPath();
          g.moveTo(tx, this.centerY - 7);
          g.lineTo(tx, this.centerY + 7);
          g.strokePath();
          lbl.setPosition(tx, this.centerY + 12);
        }
      }
    }
    renderStar(state) {
      const lumFactor = 1 + (state.luminosity - 1) * 0.32;
      const pulse = 1 + Math.sin(this.visualTime * 2.1) * 0.018;
      const displayDiam = this.starBaseRadius * 2 * lumFactor * pulse;
      const scale = displayDiam / 512;
      this.starSprite.setScale(scale);
      this.starSprite.setRotation(this.visualTime * 0.035);
      const g = this.starGlowGraphics;
      g.clear();
      const r = displayDiam * 0.5;
      g.fillStyle(16234820, 0.11 + (state.luminosity - 1) * 0.06);
      g.fillCircle(this.starX, this.centerY, r * 1.48);
      g.fillStyle(16765557, 0.16);
      g.fillCircle(this.starX, this.centerY, r * 1.22);
      g.fillStyle(16773314, 0.18);
      g.fillCircle(this.starX, this.centerY, r * 1.06);
    }
    renderPlanetAndAtmosphere(state, dt) {
      const bobY = Math.sin(this.visualTime * 1.3) * 4;
      const py = this.centerY + bobY;
      const displayDiam = this.planetBaseRadius * 2;
      this.planetSprite.setPosition(this.planetX, py);
      this.planetSprite.setScale(displayDiam / 512);
      this.planetSprite.setRotation(Math.sin(this.visualTime * 0.25) * 0.04);
      if (state.zonePhase === "runaway") {
        this.planetSprite.setTint(16758154);
      } else if (state.zonePhase === "moist_greenhouse") {
        this.planetSprite.setTint(16769464);
      } else if (state.zonePhase === "cool") {
        this.planetSprite.setTint(13430527);
      } else {
        this.planetSprite.clearTint();
      }
      this.planetLabel.setPosition(this.planetX, py + this.planetBaseRadius + 16);
      const phaseTag = state.zonePhase === "moist_greenhouse" ? "Moist Greenhouse" : state.zonePhase === "runaway" ? "Runaway Heat!" : state.zonePhase === "cool" ? "Glacial Cool" : "Liquid Oceans";
      this.planetLabel.setText(`Kepler-452b \xB7 ${phaseTag}`);
      const g = this.atmosphereGraphics;
      g.clear();
      const albedoAlpha = Math.max(0.1, (state.albedoPct - 20) / 55 * 0.55);
      this.drawSmoothArc(g, this.planetX, py, this.planetBaseRadius + 6, 0, Math.PI * 2, 2, 15267583, albedoAlpha, 48);
      if (state.vaporLayer > 0.15) {
        const vaporThickness = 3 + state.vaporLayer * 10;
        this.drawSmoothArc(
          g,
          this.planetX,
          py,
          this.planetBaseRadius + 9 + vaporThickness * 0.35,
          0,
          Math.PI * 2,
          vaporThickness,
          16234834,
          state.vaporLayer * 0.3,
          48
        );
      }
      const oceanFrac = Math.max(0, Math.min(1, state.oceanPct / 100));
      const arcRadius = this.planetBaseRadius + 15;
      this.drawSmoothArc(g, this.planetX, py, arcRadius, 0, Math.PI * 2, 3, 1780554, 0.55, 48);
      const oceanColor = oceanFrac > 0.5 ? 6215671 : oceanFrac > 0.25 ? 16237404 : 16736599;
      this.drawSmoothArc(
        g,
        this.planetX,
        py,
        arcRadius,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * oceanFrac,
        3.5,
        oceanColor,
        0.9,
        48
      );
      const magActive = state.magneticTimer > 0;
      const shieldRadius = this.planetBaseRadius + 26;
      const shieldAlpha = magActive ? 0.92 : 0.32;
      const shieldWidth = magActive ? 4.5 : 2.2;
      this.drawSmoothArc(g, this.planetX, py, shieldRadius, Math.PI * 0.62, Math.PI * 1.38, shieldWidth, 6215671, shieldAlpha, 32);
      if (magActive) {
        this.drawSmoothArc(g, this.planetX, py, shieldRadius + 4, Math.PI * 0.58, Math.PI * 1.42, 7, 6215671, 0.18, 32);
      }
      if (state.screen === "playing" && !state.paused && !state.modalPaused && state.vaporLayer > 0.45 && Math.random() < dt * 9) {
        const a = Math.random() * Math.PI * 2;
        this.sparks.push({
          x: this.planetX + Math.cos(a) * (this.planetBaseRadius + 4),
          y: py + Math.sin(a) * (this.planetBaseRadius + 4),
          vx: Math.cos(a) * 18 + 20,
          vy: Math.sin(a) * 18,
          life: 0,
          maxLife: 0.7,
          size: 2.2,
          color: 16765565
        });
      }
    }
    renderRadiators(state, dt) {
      const activeSpeed = state.radiatorOverdrive ? 1.55 : 0.78;
      if (!state.paused && !state.modalPaused) {
        this.orbitPhase += dt * activeSpeed;
      }
      const orbitR = this.planetBaseRadius + 40;
      const py = this.planetSprite.y;
      const radScale = this.planetBaseRadius * 0.54 / 256;
      for (let i = 0; i < this.radiatorSprites.length; i++) {
        const sprite = this.radiatorSprites[i];
        if (i < state.radiators) {
          sprite.setVisible(true);
          const angle = this.orbitPhase + Math.PI * 2 * i / Math.max(1, state.radiators);
          const rx = this.planetX + Math.cos(angle) * orbitR;
          const ry = py + Math.sin(angle) * orbitR * 0.72;
          sprite.setPosition(rx, ry);
          sprite.setScale(radScale);
          sprite.setRotation(angle + Math.PI * 0.5);
          if (state.radiatorOverdrive) {
            sprite.setTint(16773299);
          } else {
            sprite.clearTint();
          }
        } else {
          sprite.setVisible(false);
        }
      }
    }
    renderCmes(state) {
      const activeIds = /* @__PURE__ */ new Set();
      const startX = this.starX + this.starBaseRadius * 0.75;
      const endX = this.planetX - this.planetBaseRadius * 0.5;
      const py = this.planetSprite.y;
      const cmeScale = this.planetBaseRadius * 1.45 / 256;
      for (const cme of state.cmes) {
        activeIds.add(cme.id);
        let sprite = this.cmeSprites.get(cme.id);
        if (!sprite) {
          sprite = this.add.image(startX, py, "solar_cme").setDepth(8);
          this.cmeSprites.set(cme.id, sprite);
        }
        const cx = startX + (endX - startX) * cme.progress;
        const waveY = py + Math.sin(cme.progress * 7 + cme.id) * 10;
        sprite.setPosition(cx, waveY);
        if (cme.state === "incoming") {
          const pulse = 1 + Math.sin(this.visualTime * 14) * 0.06;
          sprite.setScale(cmeScale * (0.75 + cme.progress * 0.35) * pulse);
          sprite.setAlpha(0.96);
          sprite.clearTint();
        } else if (cme.state === "deflected") {
          const t = Math.max(0, cme.resolvedTimer / 0.85);
          sprite.setScale(cmeScale * (1.25 + (1 - t) * 0.55));
          sprite.setAlpha(t * 0.85);
          sprite.setTint(16771494);
        } else {
          const t = Math.max(0, cme.resolvedTimer / 0.7);
          sprite.setScale(cmeScale * (1.1 + (1 - t) * 0.4));
          sprite.setAlpha(t * 0.8);
          sprite.setTint(16736599);
        }
      }
      for (const [id, sprite] of this.cmeSprites.entries()) {
        if (!activeIds.has(id)) {
          sprite.destroy();
          this.cmeSprites.delete(id);
        }
      }
    }
    renderShockwavesAndSparks(state, dt) {
      const g = this.fxGraphics;
      g.clear();
      const py = this.planetSprite.y;
      for (const sw of state.shockwaves) {
        const maxR = sw.kind === "resonant" ? this.planetBaseRadius * 4.4 : this.planetBaseRadius * 2.5;
        const r = this.planetBaseRadius * 0.85 + sw.radiusNorm * maxR;
        const color = sw.kind === "resonant" ? 16767864 : 6215671;
        this.drawSmoothArc(g, this.planetX, py, r, 0, Math.PI * 2, sw.kind === "resonant" ? 5 : 3.2, color, sw.alpha * 0.92, 56);
        if (sw.kind === "resonant") {
          this.drawSmoothArc(g, this.planetX, py, r * 0.92, 0, Math.PI * 2, 10, 16096829, sw.alpha * 0.24, 56);
        }
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const p = this.sparks[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.sparks.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const alpha = 1 - p.life / p.maxLife;
        g.fillStyle(p.color, alpha);
        g.fillCircle(p.x, p.y, p.size * (0.5 + alpha * 0.5));
      }
    }
  };

  // src/simulation.ts
  var MIN_AGE_GYR = 4.5;
  var MAX_AGE_GYR = 10;
  var PLANET_ORBIT_AU = 1.046;
  var RADIATOR_COST = 35;
  var MAGNETIC_COST = 18;
  var MAGNETIC_DURATION = 5;
  var MAGNETIC_COOLDOWN = 8;
  var RESONANT_ACTIVE_DURATION = 1.45;
  function computeLuminosity(ageGyr) {
    const t = Math.max(0, ageGyr - MIN_AGE_GYR);
    return 1 + 0.115 * t + 0.0172 * t * t;
  }
  function computeHabitableZone(luminosity) {
    const sqrtL = Math.sqrt(Math.max(0.5, luminosity));
    return {
      hzInnerRunawayAU: 0.84 * sqrtL,
      hzMoistEdgeAU: 0.96 * sqrtL,
      hzOptimalAU: 1.15 * sqrtL,
      hzOuterAU: 1.55 * sqrtL
    };
  }
  var nextEntityId = 1;
  function createInitialClimateState(skipTutorial = false) {
    const lum = computeLuminosity(MIN_AGE_GYR);
    const hz = computeHabitableZone(lum);
    const state = {
      screen: "title",
      ageGyr: MIN_AGE_GYR,
      luminosity: lum,
      ...hz,
      planetOrbitAU: PLANET_ORBIT_AU,
      albedoPct: 32,
      vaporRetentionPct: 50,
      radiators: 0,
      maxRadiators: 5,
      radiatorOverdrive: false,
      energy: 65,
      maxEnergy: 100,
      magneticTimer: 0,
      magneticCooldown: 0,
      resonantCharge: 100,
      resonantActiveTimer: 0,
      incomingHeat: 50,
      coolingPower: 50,
      balanceDelta: 0,
      surfaceTempK: 288,
      surfaceTempC: 15,
      vaporLayer: 0.08,
      oceanPct: 100,
      zonePhase: "temperate",
      paused: false,
      speedMultiplier: 1,
      modalPaused: false,
      cmes: [],
      shockwaves: [],
      cmeSpawnTimer: 10,
      cmesDeflected: 0,
      cmesHit: 0,
      peakTempC: 15,
      score: 0,
      milestonesReached: [],
      seenConcepts: [],
      tutorialComplete: skipTutorial,
      tutorialStep: 0,
      alertText: "",
      alertKind: "info",
      alertTimer: 0,
      elapsedSimSeconds: 0
    };
    recomputeThermalBalance(state);
    return state;
  }
  function recomputeThermalBalance(state) {
    state.luminosity = computeLuminosity(state.ageGyr);
    const hz = computeHabitableZone(state.luminosity);
    state.hzInnerRunawayAU = hz.hzInnerRunawayAU;
    state.hzMoistEdgeAU = hz.hzMoistEdgeAU;
    state.hzOptimalAU = hz.hzOptimalAU;
    state.hzOuterAU = hz.hzOuterAU;
    const flux = state.luminosity / (state.planetOrbitAU * state.planetOrbitAU);
    const albedo = state.albedoPct / 100;
    const retention = state.vaporRetentionPct / 100;
    const absorbedFlux = flux * (1 - albedo);
    const greenhouseBoost = 0.65 + retention * 0.42 + state.vaporLayer * 0.24;
    state.incomingHeat = absorbedFlux * 78 * greenhouseBoost;
    const radPerUnit = state.radiatorOverdrive && state.energy > 1 ? 10.5 : 6.6;
    const radiatorCooling = state.radiators * radPerUnit;
    const albedoCoolingBonus = Math.max(0, state.albedoPct - 25) * 0.32;
    state.coolingPower = 42.5 + radiatorCooling + albedoCoolingBonus;
    state.balanceDelta = state.incomingHeat - state.coolingPower;
  }
  function triggerConceptOnce(state, conceptId, callbacks) {
    if (state.seenConcepts.includes(conceptId)) return false;
    state.seenConcepts.push(conceptId);
    callbacks.onConceptTriggered?.(conceptId);
    return true;
  }
  function setAlert(state, text, kind = "info", duration = 3.5) {
    state.alertText = text;
    state.alertKind = kind;
    state.alertTimer = duration;
  }
  function deployRadiator(state) {
    if (state.radiators >= state.maxRadiators) return false;
    if (state.energy < RADIATOR_COST) return false;
    state.energy = Math.max(0, state.energy - RADIATOR_COST);
    state.radiators += 1;
    state.score += 120;
    setAlert(state, `Thermal Radiator #${state.radiators} deployed in orbit!`, "info", 2.8);
    recomputeThermalBalance(state);
    return true;
  }
  function toggleRadiatorOverdrive(state) {
    if (state.radiators === 0) {
      setAlert(state, "Deploy at least one Thermal Radiator first!", "warning", 2.5);
      return false;
    }
    state.radiatorOverdrive = !state.radiatorOverdrive;
    setAlert(
      state,
      state.radiatorOverdrive ? "Radiator Cooling Boost ENGAGED" : "Radiator Cooling Boost OFF",
      "info",
      2.2
    );
    recomputeThermalBalance(state);
    return true;
  }
  function triggerMagneticPulse(state) {
    if (state.magneticCooldown > 0 || state.energy < MAGNETIC_COST) return false;
    state.energy = Math.max(0, state.energy - MAGNETIC_COST);
    state.magneticTimer = MAGNETIC_DURATION;
    state.magneticCooldown = MAGNETIC_COOLDOWN;
    state.shockwaves.push({
      id: nextEntityId++,
      kind: "magnetic",
      radiusNorm: 0.05,
      alpha: 0.95
    });
    setAlert(state, "Magnetosphere reinforced! Water stripping reduced.", "info", 2.4);
    return true;
  }
  function triggerResonantFlash(state, callbacks) {
    if (state.resonantCharge < 100) return false;
    state.resonantCharge = 0;
    state.resonantActiveTimer = RESONANT_ACTIVE_DURATION;
    state.shockwaves.push({
      id: nextEntityId++,
      kind: "resonant",
      radiusNorm: 0.02,
      alpha: 1
    });
    let deflectedAny = false;
    for (const cme of state.cmes) {
      if (cme.state === "incoming" && cme.progress >= 0.45 && cme.progress <= 1.06) {
        cme.state = "deflected";
        cme.resolvedTimer = 0.85;
        state.cmesDeflected += 1;
        state.energy = Math.min(state.maxEnergy, state.energy + 18);
        state.score += 250;
        deflectedAny = true;
        callbacks.onCmeDeflected?.(true);
      }
    }
    if (deflectedAny) {
      setAlert(state, "Golden Resonant Flash deflected the Solar Ejection! +18 Energy", "info", 3);
    } else {
      setAlert(state, "Resonant Shockwave rippled across atmospheric shields!", "info", 2);
    }
    return true;
  }
  function stepEpochForward(state, callbacks) {
    if (state.screen !== "playing") return;
    const targetAge = Math.min(MAX_AGE_GYR, Math.round((state.ageGyr + 0.25) * 100) / 100);
    const deltaAge = targetAge - state.ageGyr;
    if (deltaAge <= 0) return;
    state.ageGyr = targetAge;
    state.energy = Math.min(state.maxEnergy, state.energy + 14);
    state.resonantCharge = Math.min(100, state.resonantCharge + 28);
    recomputeThermalBalance(state);
    applyThermalStep(state, 2.2, callbacks);
    checkMilestonesAndConcepts(state, callbacks);
    checkWinLoss(state, callbacks);
  }
  function applyThermalStep(state, dt, callbacks) {
    recomputeThermalBalance(state);
    const targetTempK = Math.max(235, Math.min(430, 288 + state.balanceDelta * 2.15));
    const lerpRate = Math.min(1, dt * 0.72);
    state.surfaceTempK += (targetTempK - state.surfaceTempK) * lerpRate;
    state.surfaceTempC = state.surfaceTempK - 273.15;
    if (state.surfaceTempC > state.peakTempC) {
      state.peakTempC = state.surfaceTempC;
    }
    let phase = "temperate";
    if (state.surfaceTempC < -8) {
      phase = "cool";
    } else if (state.surfaceTempC >= 85) {
      phase = "runaway";
    } else if (state.surfaceTempC >= 55) {
      phase = "moist_greenhouse";
    } else if (state.surfaceTempC >= 35) {
      phase = "warm";
    }
    state.zonePhase = phase;
    const targetVapor = state.surfaceTempC <= 25 ? 0.08 : Math.min(1, 0.08 + (state.surfaceTempC - 25) / 68 * 0.92);
    state.vaporLayer += (targetVapor - state.vaporLayer) * Math.min(1, dt * 0.6);
    const shieldFactor = state.magneticTimer > 0 ? 0.45 : 1;
    const retentionFactor = 1.15 - state.vaporRetentionPct / 100 * 0.45;
    let oceanLossPerSec = 0;
    if (state.surfaceTempC > 52) {
      const excess = state.surfaceTempC - 52;
      oceanLossPerSec = (0.35 + excess * 0.075) * shieldFactor * retentionFactor;
    } else if (state.surfaceTempC > 36) {
      oceanLossPerSec = (state.surfaceTempC - 36) * 0.015 * shieldFactor * retentionFactor;
    }
    if (state.surfaceTempC >= 2 && state.surfaceTempC <= 28 && state.oceanPct < 100) {
      state.oceanPct = Math.min(100, state.oceanPct + dt * 0.22);
    } else {
      state.oceanPct = Math.max(0, state.oceanPct - oceanLossPerSec * dt);
    }
    if (state.zonePhase === "moist_greenhouse" && state.alertTimer <= 0) {
      setAlert(state, "Moist Greenhouse active! Raise Albedo or deploy Radiators.", "warning", 3);
    }
    if (state.surfaceTempC >= 54) {
      triggerConceptOnce(state, "moist_greenhouse", callbacks);
    }
  }
  function checkMilestonesAndConcepts(state, callbacks) {
    if (state.ageGyr >= 5.15) {
      triggerConceptOnce(state, "habitable_zone", callbacks);
    }
    if (state.ageGyr >= 5.55 && state.radiators === 0 && state.energy >= RADIATOR_COST) {
      triggerConceptOnce(state, "radiators", callbacks);
    }
    const milestones = [6, 7.5, 9, 10];
    for (const m of milestones) {
      if (state.ageGyr >= m && !state.milestonesReached.includes(m)) {
        state.milestonesReached.push(m);
        state.score += 300;
        callbacks.onMilestone?.(m);
        if (m === 6) {
          triggerConceptOnce(state, "luminosity", callbacks);
          setAlert(state, "6.0 Gyr Reached \u2014 Kepler-452b\u2019s Present Age (1.5 B yrs ahead of Earth)!", "info", 4);
        } else if (m === 7.5) {
          setAlert(state, "7.5 Gyr Milestone \u2014 Aged-Sun Moist-Greenhouse Horizon!", "info", 3.8);
        } else if (m === 9) {
          setAlert(state, "9.0 Gyr Milestone \u2014 Final Billion Years to the Golden Horizon!", "info", 3.8);
        }
      }
    }
  }
  function checkWinLoss(state, callbacks) {
    if (state.screen !== "playing") return;
    if (state.oceanPct <= 0.01) {
      state.oceanPct = 0;
      state.screen = "gameover";
      callbacks.onGameEnd?.(false);
      return;
    }
    if (state.ageGyr >= MAX_AGE_GYR) {
      state.ageGyr = MAX_AGE_GYR;
      state.score += Math.round(state.oceanPct * 15);
      state.screen = "victory";
      callbacks.onGameEnd?.(true);
    }
  }
  function stepSimulation(state, rawDt, callbacks) {
    const dt = Math.min(0.1, Math.max(0, rawDt));
    for (let i = state.shockwaves.length - 1; i >= 0; i--) {
      const sw = state.shockwaves[i];
      sw.radiusNorm += dt * (sw.kind === "resonant" ? 1.05 : 0.7);
      sw.alpha = Math.max(0, 1 - sw.radiusNorm);
      if (sw.radiusNorm >= 1) {
        state.shockwaves.splice(i, 1);
      }
    }
    if (state.alertTimer > 0) {
      state.alertTimer = Math.max(0, state.alertTimer - dt);
      if (state.alertTimer === 0) {
        state.alertText = "";
      }
    }
    if (state.screen !== "playing" || state.paused || state.modalPaused) {
      return;
    }
    const simDt = dt * state.speedMultiplier;
    state.elapsedSimSeconds += simDt;
    state.ageGyr = Math.min(MAX_AGE_GYR, state.ageGyr + simDt * 0.048);
    const energyIncome = 4.2 + (state.luminosity - 1) * 3.8;
    const overdriveDrain = state.radiatorOverdrive && state.radiators > 0 ? 5.2 + state.radiators * 0.8 : 0;
    state.energy = Math.max(0, Math.min(state.maxEnergy, state.energy + (energyIncome - overdriveDrain) * simDt));
    if (state.energy <= 0.5 && state.radiatorOverdrive) {
      state.radiatorOverdrive = false;
      setAlert(state, "Energy low \u2014 Radiator Cooling Boost paused.", "warning", 2.4);
    }
    if (state.magneticTimer > 0) state.magneticTimer = Math.max(0, state.magneticTimer - simDt);
    if (state.magneticCooldown > 0) state.magneticCooldown = Math.max(0, state.magneticCooldown - simDt);
    if (state.resonantActiveTimer > 0) state.resonantActiveTimer = Math.max(0, state.resonantActiveTimer - simDt);
    state.resonantCharge = Math.min(100, state.resonantCharge + simDt * 12.5);
    state.score += Math.round(simDt * (state.oceanPct * 0.14));
    applyThermalStep(state, simDt, callbacks);
    state.cmeSpawnTimer -= simDt;
    if (state.cmeSpawnTimer <= 0 && state.ageGyr >= 4.75) {
      const intensity = 0.8 + (state.luminosity - 1) * 0.7;
      state.cmes.push({
        id: nextEntityId++,
        progress: 0.05,
        speed: 0.17 + Math.min(0.08, (state.luminosity - 1) * 0.05),
        strength: intensity,
        state: "incoming",
        resolvedTimer: 0
      });
      state.cmeSpawnTimer = Math.max(7.5, 13.5 - (state.ageGyr - MIN_AGE_GYR) * 0.9);
      callbacks.onCmeSpawn?.();
      setAlert(state, "Solar Ejection incoming! Trigger Resonant Flash [Space] as it nears!", "warning", 3.4);
      triggerConceptOnce(state, "solar_ejection", callbacks);
    }
    for (let i = state.cmes.length - 1; i >= 0; i--) {
      const cme = state.cmes[i];
      if (cme.state === "incoming") {
        cme.progress += cme.speed * simDt;
        if (state.resonantActiveTimer > 0 && cme.progress >= 0.45 && cme.progress <= 1.06) {
          cme.state = "deflected";
          cme.resolvedTimer = 0.85;
          state.cmesDeflected += 1;
          state.energy = Math.min(state.maxEnergy, state.energy + 18);
          state.score += 250;
          callbacks.onCmeDeflected?.(true);
          setAlert(state, "Solar Ejection deflected by Resonant Shockwave! +18 Energy", "info", 2.6);
          continue;
        }
        if (cme.progress >= 0.96) {
          if (state.magneticTimer > 0) {
            cme.state = "deflected";
            cme.resolvedTimer = 0.7;
            state.cmesDeflected += 1;
            state.oceanPct = Math.max(0, state.oceanPct - 1.4 * cme.strength);
            state.score += 110;
            callbacks.onCmeDeflected?.(false);
            setAlert(state, "Magnetic Shield absorbed most of the Solar Ejection!", "info", 2.5);
          } else {
            cme.state = "impacted";
            cme.resolvedTimer = 0.7;
            state.cmesHit += 1;
            const oceanDmg = 6.5 * cme.strength;
            state.oceanPct = Math.max(0, state.oceanPct - oceanDmg);
            state.surfaceTempK = Math.min(430, state.surfaceTempK + 8.5 * cme.strength);
            state.surfaceTempC = state.surfaceTempK - 273.15;
            callbacks.onCmeImpact?.();
            setAlert(state, `Solar Ejection stripped ${oceanDmg.toFixed(1)}% ocean water! Use Resonant Flash next time.`, "warning", 3.4);
          }
        }
      } else {
        cme.resolvedTimer -= dt;
        if (cme.resolvedTimer <= 0) {
          state.cmes.splice(i, 1);
        }
      }
    }
    checkMilestonesAndConcepts(state, callbacks);
    checkWinLoss(state, callbacks);
  }

  // src/education.ts
  var TUTORIAL_STEPS = [
    {
      badge: "Step 1 of 4 \xB7 Mission Briefing",
      title: "Welcome to Kepler-452b!",
      body: "You are a Stellar-Climate Futurist observing Kepler-452b\u2014a rocky ocean world orbiting a Sun-like star that is 1.5 billion years older than our Sun. Watch the glowing rings around the star: the green band is the Habitable Zone where liquid oceans can survive.",
      tip: "As the star ages from 4.5 to 10.0 billion years (Gyr), it steadily grows brighter and pushes the Habitable Zone outward!"
    },
    {
      badge: "Step 2 of 4 \xB7 Balance Scale Fulcrum",
      title: "Balance Heat Against Cooling",
      body: "Look at the Thermal Balance bar at the top of your screen. It works like a balance scale: Incoming Stellar Heat pulls left, while Planetary Cooling pulls right. If heat tips too far left, temperatures rise past 67 \xB0C and oceans enter a Moist Greenhouse phase!",
      tip: "Keep the golden marker near the center or toward Cooling to protect liquid water."
    },
    {
      badge: "Step 3 of 4 \xB7 Climate Controls & Radiators",
      body: "Use the Albedo Reflectors slider to bounce extra sunlight back into space, and the Vapor Retention slider to tune how much heat the atmosphere traps. Spend Energy to deploy Thermal Radiators\u2014orbital satellites that shed excess heat into deep space.",
      title: "Tune Climate & Deploy Radiators",
      tip: 'You can advance time smoothly (1\xD7 or 2\xD7), pause to think, or click "+0.25 Gyr" to step forward epoch by epoch.'
    },
    {
      badge: "Step 4 of 4 \xB7 Active Planetary Shields",
      title: "Deflect Solar Ejections!",
      body: "Older stars still unleash bursts of hot plasma called Solar Ejections. Activate Magnetic Pulse to strengthen the blue magnetosphere, and fire a Resonant Flash (Spacebar or button) right as a flare approaches to ripple a golden shockwave that deflects it!",
      tip: "Guide Kepler-452b\u2019s oceans safely to 10.0 Gyr to complete the simulation!"
    }
  ];
  var CONCEPT_CARDS = {
    luminosity: {
      id: "luminosity",
      badge: "Stellar Physics \xB7 6.0 Gyr Milestone",
      title: "Luminosity & Helium Ash",
      plainDefinition: "Luminosity is the total amount of light and heat energy a star radiates every second.",
      howItWorks: 'As a Sun-like star fuses hydrogen into helium, dense "helium ash" packs into its core. That squeezes the core hotter, making the star slowly brighten by about 10% every billion years. At 6.0 Gyr\u2014Kepler-452b\u2019s real age today\u2014the star is already 20% brighter than our Sun!',
      realWorldConnection: "Studying Kepler-452b gives astronomers a real cosmic preview of what Earth will experience roughly 1.5 billion years from now."
    },
    habitable_zone: {
      id: "habitable_zone",
      badge: "Planetary Science \xB7 Shifting Rings",
      title: "The Outward-Marching Habitable Zone",
      plainDefinition: 'The Habitable Zone (or "Goldilocks Zone") is the ring-shaped region around a star where temperatures allow liquid water on a planet\u2019s surface.',
      howItWorks: "Because a brightening star pours out more heat over time, the Habitable Zone does not stay in one place\u2014it slowly marches outward! A planet that starts comfortably inside the green zone eventually finds itself near the hot inner edge.",
      realWorldConnection: "Space telescopes like Kepler and TESS measure star brightness and orbital distance to map Habitable Zones around thousands of distant stars."
    },
    solar_ejection: {
      id: "solar_ejection",
      badge: "Space Weather \xB7 Incoming Plasma",
      title: "Solar Ejection (CME)",
      plainDefinition: "A Solar Ejection (Coronal Mass Ejection) is a huge wave of magnetized hot gas blasted off a star\u2019s surface.",
      howItWorks: "When a Solar Ejection slams into an unprotected planet, it heats the upper atmosphere and strips away light hydrogen atoms from water vapor. Trigger a Resonant Flash when the wave nears Kepler-452b\u2014or raise your Magnetic Pulse\u2014to deflect the blast!",
      realWorldConnection: "Earth\u2019s magnetic field deflects most solar storms, creating colorful auroras near the poles while protecting our atmosphere and satellites."
    },
    moist_greenhouse: {
      id: "moist_greenhouse",
      badge: "Climate Threshold \xB7 Amber Zone",
      title: "Moist Greenhouse Phase",
      plainDefinition: "A Moist Greenhouse happens when warm oceans evaporate so much water vapor that moisture climbs high into the upper atmosphere.",
      howItWorks: "Water vapor is a strong greenhouse gas\u2014it traps even more heat! Once surface temperatures climb past ~60\u201367 \xB0C, sunlight splits high-altitude water molecules and hydrogen escapes to space. Increase Albedo Reflectors and deploy Thermal Radiators to cool the planet down!",
      realWorldConnection: "Climate scientists model water-vapor feedback on Earth and exoplanets using the same energy-balance equations you are managing here."
    },
    radiators: {
      id: "radiators",
      badge: "Climate Engineering \xB7 Cooling Network",
      title: "Orbital Thermal Radiators",
      plainDefinition: "Thermal Radiators are spacecraft panels that glow with infrared heat to dump unwanted warmth into cold deep space.",
      howItWorks: "Space is a vacuum, so heat cannot blow away in the wind\u2014it must be radiated away as infrared light. Deploying more radiator satellites around Kepler-452b tips your Thermal Balance Scale toward Cooling, buying precious billions of years for the oceans.",
      realWorldConnection: "Real spacecraft\u2014including the International Space Station\u2014use large white and gold radiator panels to stay cool in direct sunlight."
    },
    albedo: {
      id: "albedo",
      badge: "Energy Balance \xB7 Reflectivity",
      title: "Planetary Albedo",
      plainDefinition: "Albedo measures how much incoming starlight a planet reflects back into space instead of absorbing as heat.",
      howItWorks: "Bright white clouds, sea ice, and orbital sunshades have high albedo (reflecting heat away). Dark oceans have low albedo (absorbing heat). Raising Albedo helps counter a brightening star\u2014just watch out not to over-cool the planet in early epochs!",
      realWorldConnection: "Earth reflects about 30% of sunlight today. Satellites measure Earth\u2019s albedo every day to track clouds, snow cover, and global energy balance."
    }
  };
  var GLOSSARY_LIST = [
    CONCEPT_CARDS.habitable_zone,
    CONCEPT_CARDS.luminosity,
    CONCEPT_CARDS.moist_greenhouse,
    CONCEPT_CARDS.albedo,
    CONCEPT_CARDS.radiators,
    CONCEPT_CARDS.solar_ejection
  ];

  // src/ui.ts
  var HorizonUI = class {
    actions;
    titleScreen = document.getElementById("title-screen");
    titleBest = document.getElementById("title-best-record");
    uiLayer = document.getElementById("ui-layer");
    modalBackdrop = document.getElementById("edu-modal-backdrop");
    modalCard = document.getElementById("edu-modal-card");
    hudAge = document.getElementById("hud-age");
    hudLum = document.getElementById("hud-lum");
    hudTemp = document.getElementById("hud-temp");
    hudEnergy = document.getElementById("hud-energy");
    hudBalanceLabel = document.getElementById("hud-balance-label");
    hudFulcrumMarker = document.getElementById("hud-fulcrum-marker");
    hudOceanVal = document.getElementById("hud-ocean-val");
    hudOceanFill = document.getElementById("hud-ocean-fill");
    alertBanner = document.getElementById("alert-banner");
    btnPause = document.getElementById("btn-pause");
    btnSpeed1 = document.getElementById("btn-speed-1x");
    btnSpeed2 = document.getElementById("btn-speed-2x");
    btnStepEpoch = document.getElementById("btn-step-epoch");
    btnMute = document.getElementById("btn-mute");
    sliderAlbedo = document.getElementById("slider-albedo");
    lblAlbedo = document.getElementById("lbl-albedo");
    sliderRetention = document.getElementById("slider-retention");
    lblRetention = document.getElementById("lbl-retention");
    btnRadiator = document.getElementById("btn-radiator");
    lblRadiator = document.getElementById("lbl-radiator");
    subRadiator = document.getElementById("sub-radiator");
    btnOverdrive = document.getElementById("btn-overdrive");
    subOverdrive = document.getElementById("sub-overdrive");
    btnMagPulse = document.getElementById("btn-mag-pulse");
    subMagPulse = document.getElementById("sub-mag-pulse");
    btnResonant = document.getElementById("btn-resonant-flash");
    subResonant = document.getElementById("sub-resonant-flash");
    modalOpen = false;
    tutorialIndex = 0;
    constructor(actions) {
      this.actions = actions;
      this.bindEvents();
    }
    bindEvents() {
      document.getElementById("btn-start-game")?.addEventListener("click", () => {
        this.actions.onStartGame();
      });
      document.getElementById("btn-title-glossary")?.addEventListener("click", () => {
        this.openGlossary();
      });
      document.getElementById("btn-glossary")?.addEventListener("click", () => {
        this.openGlossary();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.actions.onToggleMute();
        this.btnMute.textContent = muted ? "Muted" : "Sound";
      });
      this.btnPause.addEventListener("click", () => this.actions.onTogglePause());
      this.btnSpeed1.addEventListener("click", () => this.actions.onSetSpeed(1));
      this.btnSpeed2.addEventListener("click", () => this.actions.onSetSpeed(2));
      this.btnStepEpoch.addEventListener("click", () => this.actions.onStepEpoch());
      this.sliderAlbedo.addEventListener("input", () => {
        const val = Number(this.sliderAlbedo.value);
        this.lblAlbedo.textContent = `${val}%`;
        this.actions.onAlbedoChange(val);
      });
      this.sliderRetention.addEventListener("input", () => {
        const val = Number(this.sliderRetention.value);
        this.lblRetention.textContent = `${val}%`;
        this.actions.onRetentionChange(val);
      });
      this.btnRadiator.addEventListener("click", () => this.actions.onDeployRadiator());
      this.btnOverdrive.addEventListener("click", () => this.actions.onToggleOverdrive());
      this.btnMagPulse.addEventListener("click", () => this.actions.onMagneticPulse());
      this.btnResonant.addEventListener("click", () => this.actions.onResonantFlash());
    }
    setSavedRecord(save) {
      if (save.bestScore > 0) {
        this.titleBest.classList.remove("hidden");
        this.titleBest.textContent = `Best Run: ${save.bestAgeGyr.toFixed(2)} Gyr \xB7 ${Math.round(save.bestOceanPct)}% Ocean Saved \xB7 Score ${save.bestScore}`;
      }
    }
    setMutedLabel(muted) {
      this.btnMute.textContent = muted ? "Muted" : "Sound";
    }
    showTitle() {
      this.titleScreen.classList.remove("hidden");
      this.uiLayer.classList.add("hidden");
      this.closeModal();
    }
    showPlaying() {
      this.titleScreen.classList.add("hidden");
      this.uiLayer.classList.remove("hidden");
    }
    isModalOpen() {
      return this.modalOpen;
    }
    closeModal() {
      this.modalOpen = false;
      this.modalBackdrop.classList.add("hidden");
      this.actions.onModalStateChange(false);
    }
    openTutorial(stepIndex = 0) {
      this.tutorialIndex = Math.max(0, Math.min(TUTORIAL_STEPS.length - 1, stepIndex));
      const step = TUTORIAL_STEPS[this.tutorialIndex];
      const isLast = this.tutorialIndex === TUTORIAL_STEPS.length - 1;
      this.modalCard.innerHTML = `
      <div class="edu-header">
        <img class="edu-portrait" src="assets/sprites/futurist_guide.png" alt="Stellar-Climate Futurist Guide" />
        <div>
          <div class="edu-badge">${step.badge}</div>
          <h2 class="edu-title">${step.title}</h2>
        </div>
      </div>
      <p class="edu-body">${step.body}</p>
      <div class="edu-callout"><strong>Science Tip:</strong> ${step.tip}</div>
      <div class="edu-footer">
        <span class="edu-step-label">Interactive Onboarding (${this.tutorialIndex + 1}/${TUTORIAL_STEPS.length})</span>
        <div class="edu-btn-row">
          <button id="tut-skip" class="btn-secondary" type="button">Skip Tutorial</button>
          <button id="tut-next" class="btn-primary" type="button" style="padding:10px 20px;font-size:15px;">
            ${isLast ? "Begin Mission" : "Next \u2192"}
          </button>
        </div>
      </div>
    `;
      this.modalOpen = true;
      this.modalBackdrop.classList.remove("hidden");
      this.actions.onModalStateChange(true);
      document.getElementById("tut-skip")?.addEventListener("click", () => this.closeModal());
      document.getElementById("tut-next")?.addEventListener("click", () => {
        if (isLast) {
          this.closeModal();
        } else {
          this.openTutorial(this.tutorialIndex + 1);
        }
      });
    }
    openConcept(conceptId) {
      const card = CONCEPT_CARDS[conceptId];
      if (!card) return;
      this.modalCard.innerHTML = `
      <div class="edu-header">
        <img class="edu-portrait" src="assets/sprites/futurist_guide.png" alt="Stellar-Climate Futurist Guide" />
        <div>
          <div class="edu-badge">${card.badge}</div>
          <h2 class="edu-title">${card.title}</h2>
        </div>
      </div>
      <p class="edu-body"><strong>Plain Definition:</strong> ${card.plainDefinition}</p>
      <p class="edu-body">${card.howItWorks}</p>
      <div class="edu-callout"><strong>Real-World Connection:</strong> ${card.realWorldConnection}</div>
      <div class="edu-footer">
        <span class="edu-step-label">Simulation paused while reading</span>
        <div class="edu-btn-row">
          <button id="concept-close" class="btn-primary" type="button" style="padding:10px 22px;font-size:15px;">Got It!</button>
        </div>
      </div>
    `;
      this.modalOpen = true;
      this.modalBackdrop.classList.remove("hidden");
      this.actions.onModalStateChange(true);
      document.getElementById("concept-close")?.addEventListener("click", () => this.closeModal());
    }
    openGlossary() {
      const itemsHtml = GLOSSARY_LIST.map(
        (c) => `
        <div class="glossary-item">
          <strong>${c.title}</strong>
          <p>${c.plainDefinition} ${c.realWorldConnection}</p>
        </div>
      `
      ).join("");
      this.modalCard.innerHTML = `
      <div class="edu-header">
        <img class="edu-portrait" src="assets/sprites/futurist_guide.png" alt="Stellar-Climate Futurist Guide" />
        <div>
          <div class="edu-badge">K\u201312 Science Reference</div>
          <h2 class="edu-title">Stellar-Climate Glossary</h2>
        </div>
      </div>
      <div class="glossary-list">${itemsHtml}</div>
      <div class="edu-footer">
        <span class="edu-step-label">Plain-language terms for students &amp; parents</span>
        <button id="glossary-close" class="btn-primary" type="button" style="padding:10px 22px;font-size:15px;">Close</button>
      </div>
    `;
      this.modalOpen = true;
      this.modalBackdrop.classList.remove("hidden");
      this.actions.onModalStateChange(true);
      document.getElementById("glossary-close")?.addEventListener("click", () => this.closeModal());
    }
    openEndReport(state, victory, bestScore) {
      const grade = !victory ? "Experiment Complete" : state.oceanPct >= 80 ? "S \xB7 Master Climate Futurist" : state.oceanPct >= 55 ? "A \xB7 Horizon Guardian" : "B \xB7 Ocean Preserver";
      const summary = victory ? `Incredible work! You guided Kepler-452b across 5.5 billion years of stellar brightening all the way to the 10.0 Gyr Golden Horizon with ${Math.round(state.oceanPct)}% of its surface oceans intact.` : `At ${state.ageGyr.toFixed(2)} Gyr, Kepler-452b\u2019s oceans evaporated into a Moist Greenhouse runaway. Raising Albedo Reflectors earlier, deploying Thermal Radiators, and deflecting Solar Ejections with Resonant Flashes will help oceans survive much longer!`;
      this.modalCard.innerHTML = `
      <div class="edu-header">
        <img class="edu-portrait" src="assets/sprites/futurist_guide.png" alt="Stellar-Climate Futurist Guide" />
        <div>
          <div class="edu-badge">${victory ? "10.0 Gyr Golden Horizon Reached!" : "Ocean Desiccation Reached"}</div>
          <h2 class="edu-title">${grade}</h2>
        </div>
      </div>
      <p class="edu-body">${summary}</p>
      <div class="report-grid">
        <div class="report-stat"><span>Final Star Age</span><strong>${state.ageGyr.toFixed(2)} Gyr</strong></div>
        <div class="report-stat"><span>Ocean Remaining</span><strong>${Math.round(state.oceanPct)}%</strong></div>
        <div class="report-stat"><span>Solar Ejections Deflected</span><strong>${state.cmesDeflected}</strong></div>
        <div class="report-stat"><span>Mission Score (Best: ${bestScore})</span><strong>${state.score}</strong></div>
      </div>
      <div class="edu-callout">
        <strong>What We Learned:</strong> Even without human greenhouse emissions, every Sun-like star slowly brightens over billions of years. Understanding energy balance\u2014incoming heat versus reflection and cooling\u2014is the key to planetary habitability!
      </div>
      <div class="edu-footer">
        <span class="edu-step-label">Peak Temp: ${Math.round(state.peakTempC)} \xB0C</span>
        <div class="edu-btn-row">
          <button id="end-glossary" class="btn-secondary" type="button">Review Glossary</button>
          <button id="end-restart" class="btn-primary" type="button" style="padding:10px 22px;font-size:15px;">Play Again</button>
        </div>
      </div>
    `;
      this.modalOpen = true;
      this.modalBackdrop.classList.remove("hidden");
      this.actions.onModalStateChange(true);
      document.getElementById("end-glossary")?.addEventListener("click", () => this.openGlossary());
      document.getElementById("end-restart")?.addEventListener("click", () => {
        this.closeModal();
        this.actions.onRestartGame();
      });
    }
    sync(state) {
      if (state.screen === "title") return;
      this.hudAge.textContent = `${state.ageGyr.toFixed(2)} Gyr`;
      this.hudLum.textContent = `${state.luminosity.toFixed(2)} L\u2609`;
      this.hudEnergy.textContent = `${Math.floor(state.energy)}`;
      const tempC = Math.round(state.surfaceTempC);
      this.hudTemp.textContent = `${tempC} \xB0C`;
      this.hudTemp.className = "stat-value " + (tempC >= 80 ? "danger" : tempC >= 52 ? "amber" : tempC < -5 ? "cyan" : "emerald");
      const norm = Math.max(-1, Math.min(1, -state.balanceDelta / 38));
      const pctLeft = 50 + norm * 44;
      this.hudFulcrumMarker.style.left = `${pctLeft.toFixed(1)}%`;
      if (state.balanceDelta > 10) {
        this.hudBalanceLabel.textContent = "Heating Up";
        this.hudBalanceLabel.style.color = "#ff8a5b";
      } else if (state.balanceDelta < -10) {
        this.hudBalanceLabel.textContent = "Cooling Down";
        this.hudBalanceLabel.style.color = "#5ed7f7";
      } else {
        this.hudBalanceLabel.textContent = "Balanced";
        this.hudBalanceLabel.style.color = "#52d999";
      }
      const oceanInt = Math.round(state.oceanPct);
      this.hudOceanVal.textContent = `${oceanInt}%`;
      this.hudOceanFill.style.width = `${oceanInt}%`;
      this.hudOceanFill.style.background = oceanInt > 50 ? "linear-gradient(90deg, #329df7, #5ed7f7)" : oceanInt > 25 ? "linear-gradient(90deg, #f58a3d, #f7c35c)" : "linear-gradient(90deg, #d93b3b, #ff6157)";
      if (Number(this.sliderAlbedo.value) !== state.albedoPct) {
        this.sliderAlbedo.value = String(state.albedoPct);
        this.lblAlbedo.textContent = `${state.albedoPct}%`;
      }
      if (Number(this.sliderRetention.value) !== state.vaporRetentionPct) {
        this.sliderRetention.value = String(state.vaporRetentionPct);
        this.lblRetention.textContent = `${state.vaporRetentionPct}%`;
      }
      this.btnPause.textContent = state.paused ? "Resume" : "Pause";
      this.btnPause.classList.toggle("active", state.paused);
      this.btnSpeed1.classList.toggle("active", !state.paused && state.speedMultiplier === 1);
      this.btnSpeed2.classList.toggle("active", !state.paused && state.speedMultiplier === 2);
      this.lblRadiator.textContent = `Radiator (${state.radiators}/${state.maxRadiators})`;
      const radMaxed = state.radiators >= state.maxRadiators;
      this.btnRadiator.disabled = radMaxed || state.energy < RADIATOR_COST;
      this.subRadiator.innerHTML = radMaxed ? "MAX" : `${RADIATOR_COST} Energy <span class="desktop-key">[R]</span>`;
      this.btnOverdrive.disabled = state.radiators === 0;
      this.btnOverdrive.classList.toggle("active-toggle", state.radiatorOverdrive);
      this.subOverdrive.innerHTML = `${state.radiatorOverdrive ? "ON" : "OFF"} <span class="desktop-key">[T]</span>`;
      const magReady = state.magneticCooldown <= 0 && state.energy >= MAGNETIC_COST;
      this.btnMagPulse.disabled = !magReady;
      this.btnMagPulse.classList.toggle("active-toggle", state.magneticTimer > 0);
      this.subMagPulse.innerHTML = state.magneticTimer > 0 ? `Active ${state.magneticTimer.toFixed(1)}s` : state.magneticCooldown > 0 ? `${Math.ceil(state.magneticCooldown)}s CD` : `${MAGNETIC_COST} Energy <span class="desktop-key">[M]</span>`;
      const resReady = state.resonantCharge >= 100;
      this.btnResonant.disabled = !resReady;
      this.btnResonant.classList.toggle("gold-ready", resReady);
      this.subResonant.innerHTML = resReady ? `READY! <span class="desktop-key">[Space]</span>` : `Charging ${Math.floor(state.resonantCharge)}%`;
      if (state.alertText && state.alertTimer > 0) {
        this.alertBanner.textContent = state.alertText;
        this.alertBanner.className = state.alertKind === "info" ? "info" : "";
      } else {
        this.alertBanner.className = "hidden";
      }
    }
  };

  // src/main.ts
  var SAVE_KEY = "golden_horizon_records_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestScore: 0,
    bestOceanPct: 0,
    bestAgeGyr: 4.5,
    completedRuns: 0
  };
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
      submitter._renderOptions.wrapFrame = !hwRepeat;
      if (hwRepeat) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  var climateState = createInitialClimateState(false);
  var saveData = { ...DEFAULT_SAVE };
  var ui;
  var horizonScene;
  var uiSyncTimer = 0;
  function persistRecords() {
    saveData.bestScore = Math.max(saveData.bestScore, climateState.score);
    saveData.bestAgeGyr = Math.max(saveData.bestAgeGyr, climateState.ageGyr);
    if (climateState.screen === "victory") {
      saveData.bestOceanPct = Math.max(saveData.bestOceanPct, climateState.oceanPct);
      saveData.completedRuns += 1;
    }
    void saveState(SAVE_KEY, saveData);
  }
  var simCallbacks = {
    onConceptTriggered: (conceptId) => {
      if (climateState.screen === "playing" && !ui.isModalOpen()) {
        horizonAudio.play("epoch", 0.55);
        ui.openConcept(conceptId);
      }
    },
    onMilestone: () => {
      horizonAudio.play("epoch", 0.65);
      persistRecords();
    },
    onCmeSpawn: () => {
      horizonAudio.play("warning", 0.6);
    },
    onCmeDeflected: (byResonant) => {
      horizonAudio.play("deflect", 0.72);
      horizonScene?.spawnDeflectionBurst(byResonant);
    },
    onCmeImpact: () => {
      horizonAudio.play("hit", 0.75);
      horizonScene?.spawnImpactBurst();
    },
    onGameEnd: (victory) => {
      horizonAudio.play(victory ? "epoch" : "hit", 0.8);
      persistRecords();
      ui.sync(climateState);
      ui.openEndReport(climateState, victory, saveData.bestScore);
    }
  };
  function startNewRun(showTutorial) {
    horizonAudio.unlockAndStartBgm();
    horizonAudio.play("click", 0.55);
    climateState = createInitialClimateState(!showTutorial);
    climateState.screen = "playing";
    ui.showPlaying();
    ui.sync(climateState);
    if (showTutorial) {
      ui.openTutorial(0);
    }
  }
  function syncWindowGameHandle() {
    const handle = {
      get state() {
        return {
          screen: climateState.screen,
          score: climateState.score,
          lives: Math.ceil(climateState.oceanPct / 20),
          ageGyr: Number(climateState.ageGyr.toFixed(3)),
          luminosity: Number(climateState.luminosity.toFixed(3)),
          oceanPct: Number(climateState.oceanPct.toFixed(2)),
          surfaceTempC: Number(climateState.surfaceTempC.toFixed(1)),
          radiators: climateState.radiators,
          cmesDeflected: climateState.cmesDeflected,
          paused: climateState.paused || climateState.modalPaused,
          player: {
            albedoPct: climateState.albedoPct,
            vaporRetentionPct: climateState.vaporRetentionPct,
            energy: Math.floor(climateState.energy),
            resonantCharge: Math.floor(climateState.resonantCharge)
          }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          stepSimulation(climateState, dt, simCallbacks);
        }
        ui.sync(climateState);
      },
      pause() {
        climateState.paused = true;
        ui.sync(climateState);
      },
      resume() {
        climateState.paused = false;
        climateState.modalPaused = false;
        ui.sync(climateState);
      },
      triggerAction(action) {
        switch (action) {
          case "start":
            startNewRun(false);
            break;
          case "step":
            stepEpochForward(climateState, simCallbacks);
            ui.sync(climateState);
            break;
          case "radiator":
            deployRadiator(climateState);
            ui.sync(climateState);
            break;
          case "overdrive":
            toggleRadiatorOverdrive(climateState);
            ui.sync(climateState);
            break;
          case "magnetic":
            triggerMagneticPulse(climateState);
            ui.sync(climateState);
            break;
          case "resonant":
            triggerResonantFlash(climateState, simCallbacks);
            ui.sync(climateState);
            break;
          case "dismissModal":
            ui.closeModal();
            break;
        }
      }
    };
    window.game = handle;
  }
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const loaded = await loadState(SAVE_KEY, DEFAULT_SAVE);
    if (loaded && typeof loaded === "object") {
      saveData = {
        schemaVersion: 1,
        bestScore: Number.isFinite(loaded.bestScore) ? Number(loaded.bestScore) : 0,
        bestOceanPct: Number.isFinite(loaded.bestOceanPct) ? Number(loaded.bestOceanPct) : 0,
        bestAgeGyr: Number.isFinite(loaded.bestAgeGyr) ? Number(loaded.bestAgeGyr) : 4.5,
        completedRuns: Number.isFinite(loaded.completedRuns) ? Number(loaded.completedRuns) : 0
      };
    }
    void horizonAudio.init();
    ui = new HorizonUI({
      onStartGame: () => startNewRun(true),
      onRestartGame: () => startNewRun(false),
      onTogglePause: () => {
        horizonAudio.play("click", 0.45);
        climateState.paused = !climateState.paused;
        ui.sync(climateState);
      },
      onSetSpeed: (speed) => {
        horizonAudio.play("click", 0.45);
        climateState.paused = false;
        climateState.speedMultiplier = speed;
        ui.sync(climateState);
      },
      onStepEpoch: () => {
        horizonAudio.unlockAndStartBgm();
        horizonAudio.play("epoch", 0.5);
        stepEpochForward(climateState, simCallbacks);
        ui.sync(climateState);
      },
      onAlbedoChange: (val) => {
        climateState.albedoPct = Math.max(20, Math.min(75, val));
        recomputeThermalBalance(climateState);
        ui.sync(climateState);
      },
      onRetentionChange: (val) => {
        climateState.vaporRetentionPct = Math.max(20, Math.min(90, val));
        recomputeThermalBalance(climateState);
        ui.sync(climateState);
      },
      onDeployRadiator: () => {
        horizonAudio.unlockAndStartBgm();
        if (deployRadiator(climateState)) {
          horizonAudio.play("radiator", 0.72);
        }
        ui.sync(climateState);
      },
      onToggleOverdrive: () => {
        horizonAudio.unlockAndStartBgm();
        if (toggleRadiatorOverdrive(climateState)) {
          horizonAudio.play("click", 0.6);
        }
        ui.sync(climateState);
      },
      onMagneticPulse: () => {
        horizonAudio.unlockAndStartBgm();
        if (triggerMagneticPulse(climateState)) {
          horizonAudio.play("magnetic", 0.75);
        }
        ui.sync(climateState);
      },
      onResonantFlash: () => {
        horizonAudio.unlockAndStartBgm();
        if (triggerResonantFlash(climateState, simCallbacks)) {
          horizonAudio.play("resonant", 0.82);
        }
        ui.sync(climateState);
      },
      onToggleMute: () => horizonAudio.toggleMute(),
      onModalStateChange: (open) => {
        climateState.modalPaused = open;
        ui.sync(climateState);
      }
    });
    ui.setSavedRecord(saveData);
    ui.setMutedLabel(horizonAudio.isMuted());
    horizonScene = new HorizonScene(
      () => climateState,
      (dtSec) => {
        stepSimulation(climateState, dtSec, simCallbacks);
        uiSyncTimer += dtSec;
        if (uiSyncTimer >= 0.08) {
          uiSyncTimer = 0;
          ui.sync(climateState);
        }
      }
    );
    const phaserConfig = {
      type: import_phaser2.default.CANVAS,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#0b1024",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: [horizonScene]
    };
    const game = new import_phaser2.default.Game(phaserConfig);
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      climateState.paused = true;
    });
    window.addEventListener("keydown", (e) => {
      if (e.repeat) return;
      if (climateState.screen === "title") {
        if (e.code === "Enter" || e.code === "Space") {
          e.preventDefault();
          startNewRun(true);
        }
        return;
      }
      if (ui.isModalOpen()) {
        if (e.code === "Escape" || e.code === "Enter") {
          e.preventDefault();
          ui.closeModal();
        }
        return;
      }
      if (climateState.screen !== "playing") return;
      switch (e.code) {
        case "Space":
          e.preventDefault();
          horizonAudio.unlockAndStartBgm();
          if (triggerResonantFlash(climateState, simCallbacks)) {
            horizonAudio.play("resonant", 0.82);
          }
          ui.sync(climateState);
          break;
        case "KeyM":
        case "Digit1":
          horizonAudio.unlockAndStartBgm();
          if (triggerMagneticPulse(climateState)) {
            horizonAudio.play("magnetic", 0.75);
          }
          ui.sync(climateState);
          break;
        case "KeyR":
          horizonAudio.unlockAndStartBgm();
          if (deployRadiator(climateState)) {
            horizonAudio.play("radiator", 0.72);
          }
          ui.sync(climateState);
          break;
        case "KeyT":
          if (toggleRadiatorOverdrive(climateState)) {
            horizonAudio.play("click", 0.6);
          }
          ui.sync(climateState);
          break;
        case "KeyE":
          horizonAudio.play("epoch", 0.5);
          stepEpochForward(climateState, simCallbacks);
          ui.sync(climateState);
          break;
        case "KeyP":
          climateState.paused = !climateState.paused;
          ui.sync(climateState);
          break;
        case "KeyG":
          ui.openGlossary();
          break;
        case "ArrowRight":
        case "KeyD":
          climateState.albedoPct = Math.min(75, climateState.albedoPct + 3);
          recomputeThermalBalance(climateState);
          ui.sync(climateState);
          break;
        case "ArrowLeft":
        case "KeyA":
          climateState.albedoPct = Math.max(20, climateState.albedoPct - 3);
          recomputeThermalBalance(climateState);
          ui.sync(climateState);
          break;
      }
    });
    registerAutoSave(
      () => {
        saveData.bestScore = Math.max(saveData.bestScore, climateState.score);
        saveData.bestAgeGyr = Math.max(saveData.bestAgeGyr, climateState.ageGyr);
        return { [SAVE_KEY]: saveData };
      },
      { intervalMs: 15e3 }
    );
    syncWindowGameHandle();
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXVma0tZOS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9Ib3Jpem9uU2NlbmUudHMiLCAiLi4vc3JjL3NpbXVsYXRpb24udHMiLCAiLi4vc3JjL2VkdWNhdGlvbi50cyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IGhvcml6b25BdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgSG9yaXpvblNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvSG9yaXpvblNjZW5lJztcbmltcG9ydCB7XG4gIGNyZWF0ZUluaXRpYWxDbGltYXRlU3RhdGUsXG4gIGRlcGxveVJhZGlhdG9yLFxuICByZWNvbXB1dGVUaGVybWFsQmFsYW5jZSxcbiAgc3RlcEVwb2NoRm9yd2FyZCxcbiAgc3RlcFNpbXVsYXRpb24sXG4gIHRvZ2dsZVJhZGlhdG9yT3ZlcmRyaXZlLFxuICB0cmlnZ2VyTWFnbmV0aWNQdWxzZSxcbiAgdHJpZ2dlclJlc29uYW50Rmxhc2gsXG4gIHR5cGUgU2ltQ2FsbGJhY2tzXG59IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7IENsaW1hdGVTdGF0ZSwgR2FtZUhhbmRsZSwgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IEhvcml6b25VSSB9IGZyb20gJy4vdWknO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdnb2xkZW5faG9yaXpvbl9yZWNvcmRzX3YxJztcbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGJlc3RTY29yZTogMCxcbiAgYmVzdE9jZWFuUGN0OiAwLFxuICBiZXN0QWdlR3lyOiA0LjUsXG4gIGNvbXBsZXRlZFJ1bnM6IDBcbn07XG5cbi8qKlxuICogUGhhc2VyIDQgVGlsZVNwcml0ZSBoYXJkd2FyZS1yZXBlYXQgbWlwbWFwIHNhZmVndWFyZCBzbyBzZWFtbGVzcyBzY3JvbGxpbmdcbiAqIGNvc21pY19ob3Jpem9uLnBuZyBzdGF5cyBjcmlzcCB3aXRob3V0IDFweCBVViBkZXJpdmF0aXZlIHNlYW1zIG9uIFdlYkdMLlxuICovXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyBhbnkpPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKHRoaXM6IGFueSwgY3R4OiBhbnksIGdvOiBhbnksIGVsOiBhbnkpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5sZXQgY2xpbWF0ZVN0YXRlOiBDbGltYXRlU3RhdGUgPSBjcmVhdGVJbml0aWFsQ2xpbWF0ZVN0YXRlKGZhbHNlKTtcbmxldCBzYXZlRGF0YTogU2F2ZURhdGEgPSB7IC4uLkRFRkFVTFRfU0FWRSB9O1xubGV0IHVpITogSG9yaXpvblVJO1xubGV0IGhvcml6b25TY2VuZSE6IEhvcml6b25TY2VuZTtcbmxldCB1aVN5bmNUaW1lciA9IDA7XG5cbmZ1bmN0aW9uIHBlcnNpc3RSZWNvcmRzKCk6IHZvaWQge1xuICBzYXZlRGF0YS5iZXN0U2NvcmUgPSBNYXRoLm1heChzYXZlRGF0YS5iZXN0U2NvcmUsIGNsaW1hdGVTdGF0ZS5zY29yZSk7XG4gIHNhdmVEYXRhLmJlc3RBZ2VHeXIgPSBNYXRoLm1heChzYXZlRGF0YS5iZXN0QWdlR3lyLCBjbGltYXRlU3RhdGUuYWdlR3lyKTtcbiAgaWYgKGNsaW1hdGVTdGF0ZS5zY3JlZW4gPT09ICd2aWN0b3J5Jykge1xuICAgIHNhdmVEYXRhLmJlc3RPY2VhblBjdCA9IE1hdGgubWF4KHNhdmVEYXRhLmJlc3RPY2VhblBjdCwgY2xpbWF0ZVN0YXRlLm9jZWFuUGN0KTtcbiAgICBzYXZlRGF0YS5jb21wbGV0ZWRSdW5zICs9IDE7XG4gIH1cbiAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHNhdmVEYXRhKTtcbn1cblxuY29uc3Qgc2ltQ2FsbGJhY2tzOiBTaW1DYWxsYmFja3MgPSB7XG4gIG9uQ29uY2VwdFRyaWdnZXJlZDogKGNvbmNlcHRJZDogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGNsaW1hdGVTdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdWkuaXNNb2RhbE9wZW4oKSkge1xuICAgICAgaG9yaXpvbkF1ZGlvLnBsYXkoJ2Vwb2NoJywgMC41NSk7XG4gICAgICB1aS5vcGVuQ29uY2VwdChjb25jZXB0SWQpO1xuICAgIH1cbiAgfSxcbiAgb25NaWxlc3RvbmU6ICgpID0+IHtcbiAgICBob3Jpem9uQXVkaW8ucGxheSgnZXBvY2gnLCAwLjY1KTtcbiAgICBwZXJzaXN0UmVjb3JkcygpO1xuICB9LFxuICBvbkNtZVNwYXduOiAoKSA9PiB7XG4gICAgaG9yaXpvbkF1ZGlvLnBsYXkoJ3dhcm5pbmcnLCAwLjYpO1xuICB9LFxuICBvbkNtZURlZmxlY3RlZDogKGJ5UmVzb25hbnQ6IGJvb2xlYW4pID0+IHtcbiAgICBob3Jpem9uQXVkaW8ucGxheSgnZGVmbGVjdCcsIDAuNzIpO1xuICAgIGhvcml6b25TY2VuZT8uc3Bhd25EZWZsZWN0aW9uQnVyc3QoYnlSZXNvbmFudCk7XG4gIH0sXG4gIG9uQ21lSW1wYWN0OiAoKSA9PiB7XG4gICAgaG9yaXpvbkF1ZGlvLnBsYXkoJ2hpdCcsIDAuNzUpO1xuICAgIGhvcml6b25TY2VuZT8uc3Bhd25JbXBhY3RCdXJzdCgpO1xuICB9LFxuICBvbkdhbWVFbmQ6ICh2aWN0b3J5OiBib29sZWFuKSA9PiB7XG4gICAgaG9yaXpvbkF1ZGlvLnBsYXkodmljdG9yeSA/ICdlcG9jaCcgOiAnaGl0JywgMC44KTtcbiAgICBwZXJzaXN0UmVjb3JkcygpO1xuICAgIHVpLnN5bmMoY2xpbWF0ZVN0YXRlKTtcbiAgICB1aS5vcGVuRW5kUmVwb3J0KGNsaW1hdGVTdGF0ZSwgdmljdG9yeSwgc2F2ZURhdGEuYmVzdFNjb3JlKTtcbiAgfVxufTtcblxuZnVuY3Rpb24gc3RhcnROZXdSdW4oc2hvd1R1dG9yaWFsOiBib29sZWFuKTogdm9pZCB7XG4gIGhvcml6b25BdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICBob3Jpem9uQXVkaW8ucGxheSgnY2xpY2snLCAwLjU1KTtcbiAgY2xpbWF0ZVN0YXRlID0gY3JlYXRlSW5pdGlhbENsaW1hdGVTdGF0ZSghc2hvd1R1dG9yaWFsKTtcbiAgY2xpbWF0ZVN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgdWkuc2hvd1BsYXlpbmcoKTtcbiAgdWkuc3luYyhjbGltYXRlU3RhdGUpO1xuICBpZiAoc2hvd1R1dG9yaWFsKSB7XG4gICAgdWkub3BlblR1dG9yaWFsKDApO1xuICB9XG59XG5cbmZ1bmN0aW9uIHN5bmNXaW5kb3dHYW1lSGFuZGxlKCk6IHZvaWQge1xuICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuOiBjbGltYXRlU3RhdGUuc2NyZWVuLFxuICAgICAgICBzY29yZTogY2xpbWF0ZVN0YXRlLnNjb3JlLFxuICAgICAgICBsaXZlczogTWF0aC5jZWlsKGNsaW1hdGVTdGF0ZS5vY2VhblBjdCAvIDIwKSxcbiAgICAgICAgYWdlR3lyOiBOdW1iZXIoY2xpbWF0ZVN0YXRlLmFnZUd5ci50b0ZpeGVkKDMpKSxcbiAgICAgICAgbHVtaW5vc2l0eTogTnVtYmVyKGNsaW1hdGVTdGF0ZS5sdW1pbm9zaXR5LnRvRml4ZWQoMykpLFxuICAgICAgICBvY2VhblBjdDogTnVtYmVyKGNsaW1hdGVTdGF0ZS5vY2VhblBjdC50b0ZpeGVkKDIpKSxcbiAgICAgICAgc3VyZmFjZVRlbXBDOiBOdW1iZXIoY2xpbWF0ZVN0YXRlLnN1cmZhY2VUZW1wQy50b0ZpeGVkKDEpKSxcbiAgICAgICAgcmFkaWF0b3JzOiBjbGltYXRlU3RhdGUucmFkaWF0b3JzLFxuICAgICAgICBjbWVzRGVmbGVjdGVkOiBjbGltYXRlU3RhdGUuY21lc0RlZmxlY3RlZCxcbiAgICAgICAgcGF1c2VkOiBjbGltYXRlU3RhdGUucGF1c2VkIHx8IGNsaW1hdGVTdGF0ZS5tb2RhbFBhdXNlZCxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgYWxiZWRvUGN0OiBjbGltYXRlU3RhdGUuYWxiZWRvUGN0LFxuICAgICAgICAgIHZhcG9yUmV0ZW50aW9uUGN0OiBjbGltYXRlU3RhdGUudmFwb3JSZXRlbnRpb25QY3QsXG4gICAgICAgICAgZW5lcmd5OiBNYXRoLmZsb29yKGNsaW1hdGVTdGF0ZS5lbmVyZ3kpLFxuICAgICAgICAgIHJlc29uYW50Q2hhcmdlOiBNYXRoLmZsb29yKGNsaW1hdGVTdGF0ZS5yZXNvbmFudENoYXJnZSlcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAwLjA1KSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzdGVwU2ltdWxhdGlvbihjbGltYXRlU3RhdGUsIGR0LCBzaW1DYWxsYmFja3MpO1xuICAgICAgfVxuICAgICAgdWkuc3luYyhjbGltYXRlU3RhdGUpO1xuICAgIH0sXG4gICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICBjbGltYXRlU3RhdGUucGF1c2VkID0gdHJ1ZTtcbiAgICAgIHVpLnN5bmMoY2xpbWF0ZVN0YXRlKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpOiB2b2lkIHtcbiAgICAgIGNsaW1hdGVTdGF0ZS5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIGNsaW1hdGVTdGF0ZS5tb2RhbFBhdXNlZCA9IGZhbHNlO1xuICAgICAgdWkuc3luYyhjbGltYXRlU3RhdGUpO1xuICAgIH0sXG4gICAgdHJpZ2dlckFjdGlvbihhY3Rpb24pOiB2b2lkIHtcbiAgICAgIHN3aXRjaCAoYWN0aW9uKSB7XG4gICAgICAgIGNhc2UgJ3N0YXJ0JzpcbiAgICAgICAgICBzdGFydE5ld1J1bihmYWxzZSk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ3N0ZXAnOlxuICAgICAgICAgIHN0ZXBFcG9jaEZvcndhcmQoY2xpbWF0ZVN0YXRlLCBzaW1DYWxsYmFja3MpO1xuICAgICAgICAgIHVpLnN5bmMoY2xpbWF0ZVN0YXRlKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAncmFkaWF0b3InOlxuICAgICAgICAgIGRlcGxveVJhZGlhdG9yKGNsaW1hdGVTdGF0ZSk7XG4gICAgICAgICAgdWkuc3luYyhjbGltYXRlU3RhdGUpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdvdmVyZHJpdmUnOlxuICAgICAgICAgIHRvZ2dsZVJhZGlhdG9yT3ZlcmRyaXZlKGNsaW1hdGVTdGF0ZSk7XG4gICAgICAgICAgdWkuc3luYyhjbGltYXRlU3RhdGUpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdtYWduZXRpYyc6XG4gICAgICAgICAgdHJpZ2dlck1hZ25ldGljUHVsc2UoY2xpbWF0ZVN0YXRlKTtcbiAgICAgICAgICB1aS5zeW5jKGNsaW1hdGVTdGF0ZSk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ3Jlc29uYW50JzpcbiAgICAgICAgICB0cmlnZ2VyUmVzb25hbnRGbGFzaChjbGltYXRlU3RhdGUsIHNpbUNhbGxiYWNrcyk7XG4gICAgICAgICAgdWkuc3luYyhjbGltYXRlU3RhdGUpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdkaXNtaXNzTW9kYWwnOlxuICAgICAgICAgIHVpLmNsb3NlTW9kYWwoKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG4gIH07XG4gIHdpbmRvdy5nYW1lID0gaGFuZGxlO1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICB0cnkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9IGNhdGNoIHtcbiAgICAvLyBmYWxsYmFjayBmb250IGlzIGZpbmUgaWYgZm9udHMucmVhZHkgcmVqZWN0c1xuICB9XG5cbiAgLy8gSHlkcmF0ZSBwZXJzaXN0ZW50IHJlY29yZHMgZGVmZW5zaXZlbHlcbiAgY29uc3QgbG9hZGVkID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+PihTQVZFX0tFWSwgREVGQVVMVF9TQVZFKTtcbiAgaWYgKGxvYWRlZCAmJiB0eXBlb2YgbG9hZGVkID09PSAnb2JqZWN0Jykge1xuICAgIHNhdmVEYXRhID0ge1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIGJlc3RTY29yZTogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC5iZXN0U2NvcmUpID8gTnVtYmVyKGxvYWRlZC5iZXN0U2NvcmUpIDogMCxcbiAgICAgIGJlc3RPY2VhblBjdDogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC5iZXN0T2NlYW5QY3QpID8gTnVtYmVyKGxvYWRlZC5iZXN0T2NlYW5QY3QpIDogMCxcbiAgICAgIGJlc3RBZ2VHeXI6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQuYmVzdEFnZUd5cikgPyBOdW1iZXIobG9hZGVkLmJlc3RBZ2VHeXIpIDogNC41LFxuICAgICAgY29tcGxldGVkUnVuczogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC5jb21wbGV0ZWRSdW5zKSA/IE51bWJlcihsb2FkZWQuY29tcGxldGVkUnVucykgOiAwXG4gICAgfTtcbiAgfVxuXG4gIHZvaWQgaG9yaXpvbkF1ZGlvLmluaXQoKTtcblxuICB1aSA9IG5ldyBIb3Jpem9uVUkoe1xuICAgIG9uU3RhcnRHYW1lOiAoKSA9PiBzdGFydE5ld1J1bih0cnVlKSxcbiAgICBvblJlc3RhcnRHYW1lOiAoKSA9PiBzdGFydE5ld1J1bihmYWxzZSksXG4gICAgb25Ub2dnbGVQYXVzZTogKCkgPT4ge1xuICAgICAgaG9yaXpvbkF1ZGlvLnBsYXkoJ2NsaWNrJywgMC40NSk7XG4gICAgICBjbGltYXRlU3RhdGUucGF1c2VkID0gIWNsaW1hdGVTdGF0ZS5wYXVzZWQ7XG4gICAgICB1aS5zeW5jKGNsaW1hdGVTdGF0ZSk7XG4gICAgfSxcbiAgICBvblNldFNwZWVkOiAoc3BlZWQpID0+IHtcbiAgICAgIGhvcml6b25BdWRpby5wbGF5KCdjbGljaycsIDAuNDUpO1xuICAgICAgY2xpbWF0ZVN0YXRlLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgY2xpbWF0ZVN0YXRlLnNwZWVkTXVsdGlwbGllciA9IHNwZWVkO1xuICAgICAgdWkuc3luYyhjbGltYXRlU3RhdGUpO1xuICAgIH0sXG4gICAgb25TdGVwRXBvY2g6ICgpID0+IHtcbiAgICAgIGhvcml6b25BdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaG9yaXpvbkF1ZGlvLnBsYXkoJ2Vwb2NoJywgMC41KTtcbiAgICAgIHN0ZXBFcG9jaEZvcndhcmQoY2xpbWF0ZVN0YXRlLCBzaW1DYWxsYmFja3MpO1xuICAgICAgdWkuc3luYyhjbGltYXRlU3RhdGUpO1xuICAgIH0sXG4gICAgb25BbGJlZG9DaGFuZ2U6ICh2YWwpID0+IHtcbiAgICAgIGNsaW1hdGVTdGF0ZS5hbGJlZG9QY3QgPSBNYXRoLm1heCgyMCwgTWF0aC5taW4oNzUsIHZhbCkpO1xuICAgICAgcmVjb21wdXRlVGhlcm1hbEJhbGFuY2UoY2xpbWF0ZVN0YXRlKTtcbiAgICAgIHVpLnN5bmMoY2xpbWF0ZVN0YXRlKTtcbiAgICB9LFxuICAgIG9uUmV0ZW50aW9uQ2hhbmdlOiAodmFsKSA9PiB7XG4gICAgICBjbGltYXRlU3RhdGUudmFwb3JSZXRlbnRpb25QY3QgPSBNYXRoLm1heCgyMCwgTWF0aC5taW4oOTAsIHZhbCkpO1xuICAgICAgcmVjb21wdXRlVGhlcm1hbEJhbGFuY2UoY2xpbWF0ZVN0YXRlKTtcbiAgICAgIHVpLnN5bmMoY2xpbWF0ZVN0YXRlKTtcbiAgICB9LFxuICAgIG9uRGVwbG95UmFkaWF0b3I6ICgpID0+IHtcbiAgICAgIGhvcml6b25BdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKGRlcGxveVJhZGlhdG9yKGNsaW1hdGVTdGF0ZSkpIHtcbiAgICAgICAgaG9yaXpvbkF1ZGlvLnBsYXkoJ3JhZGlhdG9yJywgMC43Mik7XG4gICAgICB9XG4gICAgICB1aS5zeW5jKGNsaW1hdGVTdGF0ZSk7XG4gICAgfSxcbiAgICBvblRvZ2dsZU92ZXJkcml2ZTogKCkgPT4ge1xuICAgICAgaG9yaXpvbkF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodG9nZ2xlUmFkaWF0b3JPdmVyZHJpdmUoY2xpbWF0ZVN0YXRlKSkge1xuICAgICAgICBob3Jpem9uQXVkaW8ucGxheSgnY2xpY2snLCAwLjYpO1xuICAgICAgfVxuICAgICAgdWkuc3luYyhjbGltYXRlU3RhdGUpO1xuICAgIH0sXG4gICAgb25NYWduZXRpY1B1bHNlOiAoKSA9PiB7XG4gICAgICBob3Jpem9uQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICh0cmlnZ2VyTWFnbmV0aWNQdWxzZShjbGltYXRlU3RhdGUpKSB7XG4gICAgICAgIGhvcml6b25BdWRpby5wbGF5KCdtYWduZXRpYycsIDAuNzUpO1xuICAgICAgfVxuICAgICAgdWkuc3luYyhjbGltYXRlU3RhdGUpO1xuICAgIH0sXG4gICAgb25SZXNvbmFudEZsYXNoOiAoKSA9PiB7XG4gICAgICBob3Jpem9uQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICh0cmlnZ2VyUmVzb25hbnRGbGFzaChjbGltYXRlU3RhdGUsIHNpbUNhbGxiYWNrcykpIHtcbiAgICAgICAgaG9yaXpvbkF1ZGlvLnBsYXkoJ3Jlc29uYW50JywgMC44Mik7XG4gICAgICB9XG4gICAgICB1aS5zeW5jKGNsaW1hdGVTdGF0ZSk7XG4gICAgfSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IGhvcml6b25BdWRpby50b2dnbGVNdXRlKCksXG4gICAgb25Nb2RhbFN0YXRlQ2hhbmdlOiAob3BlbikgPT4ge1xuICAgICAgY2xpbWF0ZVN0YXRlLm1vZGFsUGF1c2VkID0gb3BlbjtcbiAgICAgIHVpLnN5bmMoY2xpbWF0ZVN0YXRlKTtcbiAgICB9XG4gIH0pO1xuXG4gIHVpLnNldFNhdmVkUmVjb3JkKHNhdmVEYXRhKTtcbiAgdWkuc2V0TXV0ZWRMYWJlbChob3Jpem9uQXVkaW8uaXNNdXRlZCgpKTtcblxuICBob3Jpem9uU2NlbmUgPSBuZXcgSG9yaXpvblNjZW5lKFxuICAgICgpID0+IGNsaW1hdGVTdGF0ZSxcbiAgICAoZHRTZWMpID0+IHtcbiAgICAgIHN0ZXBTaW11bGF0aW9uKGNsaW1hdGVTdGF0ZSwgZHRTZWMsIHNpbUNhbGxiYWNrcyk7XG4gICAgICB1aVN5bmNUaW1lciArPSBkdFNlYztcbiAgICAgIGlmICh1aVN5bmNUaW1lciA+PSAwLjA4KSB7XG4gICAgICAgIHVpU3luY1RpbWVyID0gMDtcbiAgICAgICAgdWkuc3luYyhjbGltYXRlU3RhdGUpO1xuICAgICAgfVxuICAgIH1cbiAgKTtcblxuICBjb25zdCBwaGFzZXJDb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgdHlwZTogUGhhc2VyLkNBTlZBUyxcbiAgICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGIxMDI0JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVJcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXRcbiAgICB9LFxuICAgIHNjZW5lOiBbaG9yaXpvblNjZW5lXVxuICB9O1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUocGhhc2VyQ29uZmlnKTtcblxuICAvLyBHcmFjZWZ1bCBXZWJHTCBjb250ZXh0IGxvc3MgaGFuZGxlclxuICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIGNsaW1hdGVTdGF0ZS5wYXVzZWQgPSB0cnVlO1xuICB9KTtcblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgZm9yIGRlc2t0b3AgYWNjZXNzaWJpbGl0eVxuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgaWYgKGUucmVwZWF0KSByZXR1cm47XG4gICAgaWYgKGNsaW1hdGVTdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIGlmIChlLmNvZGUgPT09ICdFbnRlcicgfHwgZS5jb2RlID09PSAnU3BhY2UnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgc3RhcnROZXdSdW4odHJ1ZSk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHVpLmlzTW9kYWxPcGVuKCkpIHtcbiAgICAgIGlmIChlLmNvZGUgPT09ICdFc2NhcGUnIHx8IGUuY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHVpLmNsb3NlTW9kYWwoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoY2xpbWF0ZVN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBzd2l0Y2ggKGUuY29kZSkge1xuICAgICAgY2FzZSAnU3BhY2UnOlxuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGhvcml6b25BdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBpZiAodHJpZ2dlclJlc29uYW50Rmxhc2goY2xpbWF0ZVN0YXRlLCBzaW1DYWxsYmFja3MpKSB7XG4gICAgICAgICAgaG9yaXpvbkF1ZGlvLnBsYXkoJ3Jlc29uYW50JywgMC44Mik7XG4gICAgICAgIH1cbiAgICAgICAgdWkuc3luYyhjbGltYXRlU3RhdGUpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ0tleU0nOlxuICAgICAgY2FzZSAnRGlnaXQxJzpcbiAgICAgICAgaG9yaXpvbkF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGlmICh0cmlnZ2VyTWFnbmV0aWNQdWxzZShjbGltYXRlU3RhdGUpKSB7XG4gICAgICAgICAgaG9yaXpvbkF1ZGlvLnBsYXkoJ21hZ25ldGljJywgMC43NSk7XG4gICAgICAgIH1cbiAgICAgICAgdWkuc3luYyhjbGltYXRlU3RhdGUpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ0tleVInOlxuICAgICAgICBob3Jpem9uQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgaWYgKGRlcGxveVJhZGlhdG9yKGNsaW1hdGVTdGF0ZSkpIHtcbiAgICAgICAgICBob3Jpem9uQXVkaW8ucGxheSgncmFkaWF0b3InLCAwLjcyKTtcbiAgICAgICAgfVxuICAgICAgICB1aS5zeW5jKGNsaW1hdGVTdGF0ZSk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnS2V5VCc6XG4gICAgICAgIGlmICh0b2dnbGVSYWRpYXRvck92ZXJkcml2ZShjbGltYXRlU3RhdGUpKSB7XG4gICAgICAgICAgaG9yaXpvbkF1ZGlvLnBsYXkoJ2NsaWNrJywgMC42KTtcbiAgICAgICAgfVxuICAgICAgICB1aS5zeW5jKGNsaW1hdGVTdGF0ZSk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnS2V5RSc6XG4gICAgICAgIGhvcml6b25BdWRpby5wbGF5KCdlcG9jaCcsIDAuNSk7XG4gICAgICAgIHN0ZXBFcG9jaEZvcndhcmQoY2xpbWF0ZVN0YXRlLCBzaW1DYWxsYmFja3MpO1xuICAgICAgICB1aS5zeW5jKGNsaW1hdGVTdGF0ZSk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnS2V5UCc6XG4gICAgICAgIGNsaW1hdGVTdGF0ZS5wYXVzZWQgPSAhY2xpbWF0ZVN0YXRlLnBhdXNlZDtcbiAgICAgICAgdWkuc3luYyhjbGltYXRlU3RhdGUpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ0tleUcnOlxuICAgICAgICB1aS5vcGVuR2xvc3NhcnkoKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdBcnJvd1JpZ2h0JzpcbiAgICAgIGNhc2UgJ0tleUQnOlxuICAgICAgICBjbGltYXRlU3RhdGUuYWxiZWRvUGN0ID0gTWF0aC5taW4oNzUsIGNsaW1hdGVTdGF0ZS5hbGJlZG9QY3QgKyAzKTtcbiAgICAgICAgcmVjb21wdXRlVGhlcm1hbEJhbGFuY2UoY2xpbWF0ZVN0YXRlKTtcbiAgICAgICAgdWkuc3luYyhjbGltYXRlU3RhdGUpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ0Fycm93TGVmdCc6XG4gICAgICBjYXNlICdLZXlBJzpcbiAgICAgICAgY2xpbWF0ZVN0YXRlLmFsYmVkb1BjdCA9IE1hdGgubWF4KDIwLCBjbGltYXRlU3RhdGUuYWxiZWRvUGN0IC0gMyk7XG4gICAgICAgIHJlY29tcHV0ZVRoZXJtYWxCYWxhbmNlKGNsaW1hdGVTdGF0ZSk7XG4gICAgICAgIHVpLnN5bmMoY2xpbWF0ZVN0YXRlKTtcbiAgICAgICAgYnJlYWs7XG4gICAgfVxuICB9KTtcblxuICAvLyBQZXJpb2RpYyAmIHRhYi1jbG9zZSBhdXRvLXNhdmUgb2YgbGlmZXRpbWUgcmVjb3Jkc1xuICByZWdpc3RlckF1dG9TYXZlKFxuICAgICgpID0+IHtcbiAgICAgIHNhdmVEYXRhLmJlc3RTY29yZSA9IE1hdGgubWF4KHNhdmVEYXRhLmJlc3RTY29yZSwgY2xpbWF0ZVN0YXRlLnNjb3JlKTtcbiAgICAgIHNhdmVEYXRhLmJlc3RBZ2VHeXIgPSBNYXRoLm1heChzYXZlRGF0YS5iZXN0QWdlR3lyLCBjbGltYXRlU3RhdGUuYWdlR3lyKTtcbiAgICAgIHJldHVybiB7IFtTQVZFX0tFWV06IHNhdmVEYXRhIH07XG4gICAgfSxcbiAgICB7IGludGVydmFsTXM6IDE1MDAwIH1cbiAgKTtcblxuICBzeW5jV2luZG93R2FtZUhhbmRsZSgpO1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ21hZ25ldGljJ1xuICB8ICdyZXNvbmFudCdcbiAgfCAncmFkaWF0b3InXG4gIHwgJ3dhcm5pbmcnXG4gIHwgJ2RlZmxlY3QnXG4gIHwgJ2hpdCdcbiAgfCAnZXBvY2gnXG4gIHwgJ2NsaWNrJztcblxuY2xhc3MgSG9yaXpvbkF1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnZ29sZGVuX2hvcml6b25fbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA1NVxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9nb2xkZW5faG9yaXpvbi5tcDMnLFxuICAgICAgbWFnbmV0aWM6ICdhc3NldHMvYXVkaW8vc2Z4X21hZ25ldGljX3B1bHNlLndhdicsXG4gICAgICByZXNvbmFudDogJ2Fzc2V0cy9hdWRpby9zZnhfcmVzb25hbnRfZmxhc2gud2F2JyxcbiAgICAgIHJhZGlhdG9yOiAnYXNzZXRzL2F1ZGlvL3NmeF9yYWRpYXRvcl9kZXBsb3kud2F2JyxcbiAgICAgIHdhcm5pbmc6ICdhc3NldHMvYXVkaW8vc2Z4X3NvbGFyX3dhcm5pbmcud2F2JyxcbiAgICAgIGRlZmxlY3Q6ICdhc3NldHMvYXVkaW8vc2Z4X3NvbGFyX2RlZmxlY3Qud2F2JyxcbiAgICAgIGhpdDogJ2Fzc2V0cy9hdWRpby9zZnhfc29sYXJfaGl0LndhdicsXG4gICAgICBlcG9jaDogJ2Fzc2V0cy9hdWRpby9zZnhfZXBvY2hfY2hpbWUud2F2JyxcbiAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF91aV9jbGljay53YXYnXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXkoa2V5OiBTZnhLZXksIHZvbHVtZSA9IDAuNyk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KGtleSwgeyB2b2x1bWUsIGppdHRlcjogMC4wNCB9KTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIuZGlzcG9zZSgpO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBob3Jpem9uQXVkaW8gPSBuZXcgSG9yaXpvbkF1ZGlvKCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHR5cGUgeyBDbGltYXRlU3RhdGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBTcGFya1BhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBIb3Jpem9uU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGJnVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIHpvbmVHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzdGFyR2xvd0dyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHN0YXJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcGxhbmV0U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGF0bW9zcGhlcmVHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgcmFkaWF0b3JTcHJpdGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIGNtZVNwcml0ZXMgPSBuZXcgTWFwPG51bWJlciwgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlPigpO1xuICBwcml2YXRlIGF1TGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgcGxhbmV0TGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdGFyTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB6b25lTGVnZW5kVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgc3BhcmtzOiBTcGFya1BhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBvcmJpdFBoYXNlID0gMDtcbiAgcHJpdmF0ZSB2aXN1YWxUaW1lID0gMDtcblxuICAvLyBMYXlvdXQgZ2VvbWV0cnkgY29tcHV0ZWQgb24gY3JlYXRlKCkgYW5kIHJlc2l6ZVxuICBwcml2YXRlIHN0YXJYID0gMDtcbiAgcHJpdmF0ZSBjZW50ZXJZID0gMDtcbiAgcHJpdmF0ZSBweFBlckFVID0gMzYwO1xuICBwcml2YXRlIHBsYW5ldFggPSAwO1xuICBwcml2YXRlIHBsYW5ldEJhc2VSYWRpdXMgPSA1NjtcbiAgcHJpdmF0ZSBzdGFyQmFzZVJhZGl1cyA9IDExMDtcblxuICBwcml2YXRlIGdldFN0YXRlOiAoKSA9PiBDbGltYXRlU3RhdGU7XG4gIHByaXZhdGUgb25TdGVwRnJhbWU6IChkdFNlYzogbnVtYmVyKSA9PiB2b2lkO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoZ2V0U3RhdGU6ICgpID0+IENsaW1hdGVTdGF0ZSwgb25TdGVwRnJhbWU6IChkdFNlYzogbnVtYmVyKSA9PiB2b2lkKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdIb3Jpem9uU2NlbmUnIH0pO1xuICAgIHRoaXMuZ2V0U3RhdGUgPSBnZXRTdGF0ZTtcbiAgICB0aGlzLm9uU3RlcEZyYW1lID0gb25TdGVwRnJhbWU7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmdfaG9yaXpvbicsICdhc3NldHMvYmFja2dyb3VuZHMvY29zbWljX2hvcml6b24ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdGFyX2tlcGxlcjQ1MicsICdhc3NldHMvc3ByaXRlcy9zdGFyX2tlcGxlcjQ1Mi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BsYW5ldF9rZXBsZXI0NTJiJywgJ2Fzc2V0cy9zcHJpdGVzL3BsYW5ldF9rZXBsZXI0NTJiLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncmFkaWF0b3JfYXJyYXknLCAnYXNzZXRzL3Nwcml0ZXMvcmFkaWF0b3JfYXJyYXkucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzb2xhcl9jbWUnLCAnYXNzZXRzL3Nwcml0ZXMvc29sYXJfY21lLnBuZycpO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIHRoaXMuYmdUaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCAwLCB3LCBoLCAnYmdfaG9yaXpvbicpLnNldE9yaWdpbigwLCAwKS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLnpvbmVHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5zdGFyR2xvd0dyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKTtcblxuICAgIHRoaXMuc3RhclNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzdGFyX2tlcGxlcjQ1MicpLnNldERlcHRoKDQpO1xuICAgIHRoaXMuYXRtb3NwaGVyZUdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg1KTtcbiAgICB0aGlzLnBsYW5ldFNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdwbGFuZXRfa2VwbGVyNDUyYicpLnNldERlcHRoKDYpO1xuICAgIHRoaXMuZnhHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOSk7XG5cbiAgICAvLyBQcmUtY3JlYXRlIHVwIHRvIDUgb3JiaXRhbCB0aGVybWFsIHJhZGlhdG9yIHNwcml0ZXNcbiAgICB0aGlzLnJhZGlhdG9yU3ByaXRlcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNTsgaSsrKSB7XG4gICAgICBjb25zdCByYWQgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncmFkaWF0b3JfYXJyYXknKS5zZXREZXB0aCg4KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMucmFkaWF0b3JTcHJpdGVzLnB1c2gocmFkKTtcbiAgICB9XG5cbiAgICAvLyBXb3JsZC1zcGFjZSBlZHVjYXRpb25hbCBsYWJlbHNcbiAgICBjb25zdCBsYWJlbFN0eWxlOiBQaGFzZXIuVHlwZXMuR2FtZU9iamVjdHMuVGV4dC5UZXh0U3R5bGUgPSB7XG4gICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgIGNvbG9yOiAnI2Q5ZTVmZicsXG4gICAgICBzdHJva2U6ICcjMGEwZjIyJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogM1xuICAgIH07XG5cbiAgICB0aGlzLmF1TGFiZWxzID0gW107XG4gICAgY29uc3QgYXVUaWNrcyA9IFswLjgsIDEuMywgMS42LCAyLjBdO1xuICAgIGZvciAoY29uc3QgYXUgb2YgYXVUaWNrcykge1xuICAgICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgYCR7YXUudG9GaXhlZCgyKX0gQVVgLCBsYWJlbFN0eWxlKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMClcbiAgICAgICAgLnNldERlcHRoKDUpXG4gICAgICAgIC5zZXRBbHBoYSgwLjc1KTtcbiAgICAgIHRoaXMuYXVMYWJlbHMucHVzaCh0eHQpO1xuICAgIH1cblxuICAgIHRoaXMuc3RhckxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdLZXBsZXItNDUyIChHLVR5cGUgU3RhciknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmUyOTknLFxuICAgICAgICBzdHJva2U6ICcjMGEwZjIyJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0XG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAxKVxuICAgICAgLnNldERlcHRoKDEwKTtcblxuICAgIHRoaXMucGxhbmV0TGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0tlcGxlci00NTJiJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjOGVlNmZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzBhMGYyMicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgLnNldERlcHRoKDEwKTtcblxuICAgIHRoaXMuem9uZUxlZ2VuZFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0hhYml0YWJsZSBab25lIFJpbmdzOiAgXHUyNUNGIFJ1bmF3YXkgICBcdTI1Q0YgTW9pc3QgR3JlZW5ob3VzZSAgIFx1MjVDRiBMaXF1aWQgT2NlYW4gWm9uZScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZDhlM2ZhJyxcbiAgICAgICAgc3Ryb2tlOiAnIzBhMGYyMicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogM1xuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgLnNldERlcHRoKDEwKVxuICAgICAgLnNldEFscGhhKDAuODYpO1xuXG4gICAgdGhpcy5jbWVTcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5zcGFya3MgPSBbXTtcblxuICAgIHRoaXMuYXBwbHlMYXlvdXQodywgaCk7XG5cbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMuYXBwbHlMYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuY21lU3ByaXRlcy5jbGVhcigpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNwYXduRGVmbGVjdGlvbkJ1cnN0KGdvbGRlbjogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGNvbG9yQSA9IGdvbGRlbiA/IDB4ZmZlMjk5IDogMHg1ZWQ3Zjc7XG4gICAgY29uc3QgY29sb3JCID0gZ29sZGVuID8gMHhmNThhM2QgOiAweDllZjBmZjtcbiAgICBjb25zdCBjb3VudCA9IGdvbGRlbiA/IDI4IDogMTY7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjI1O1xuICAgICAgY29uc3Qgc3BlZWQgPSA3NSArIE1hdGgucmFuZG9tKCkgKiAxNDU7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeDogdGhpcy5wbGFuZXRYIC0gdGhpcy5wbGFuZXRCYXNlUmFkaXVzICogMC40NSxcbiAgICAgICAgeTogdGhpcy5jZW50ZXJZICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjYsXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICAgIHNpemU6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAzLjUsXG4gICAgICAgIGNvbG9yOiBpICUgMiA9PT0gMCA/IGNvbG9yQSA6IGNvbG9yQlxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNwYXduSW1wYWN0QnVyc3QoKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyMDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IC1NYXRoLlBJICogMC42ICsgTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAxLjI7XG4gICAgICBjb25zdCBzcGVlZCA9IDU1ICsgTWF0aC5yYW5kb20oKSAqIDEyMDtcbiAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICB4OiB0aGlzLnBsYW5ldFggLSB0aGlzLnBsYW5ldEJhc2VSYWRpdXMgKiAwLjMsXG4gICAgICAgIHk6IHRoaXMuY2VudGVyWSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDM0LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC40ICsgTWF0aC5yYW5kb20oKSAqIDAuMyxcbiAgICAgICAgc2l6ZTogMyArIE1hdGgucmFuZG9tKCkgKiAzLFxuICAgICAgICBjb2xvcjogaSAlIDIgPT09IDAgPyAweGZmNjE1NyA6IDB4ZmZiMzQ3XG4gICAgICB9KTtcbiAgICB9XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTgwLCAwLjAwNSk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5TGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJnVGlsZSkgcmV0dXJuO1xuICAgIHRoaXMuYmdUaWxlLnNldFNpemUodywgaCk7XG4gICAgY29uc3Qgc2NhbGVCZyA9IE1hdGgubWF4KHcgLyAyMDQ4LCBoIC8gMTAyNCk7XG4gICAgdGhpcy5iZ1RpbGUuc2V0VGlsZVNjYWxlKHNjYWxlQmcsIHNjYWxlQmcpO1xuXG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IGggPiB3ICogMS4wNTtcbiAgICAvLyBLZWVwIGNsZWFyIG9mIHRvcCBIVUQgKH43OHB4KSBhbmQgYm90dG9tIGRvY2sgKH4xMDAtMTM1cHggb24gbW9iaWxlKVxuICAgIGNvbnN0IHRvcFNhZmUgPSBpc1BvcnRyYWl0ID8gMTMwIDogODQ7XG4gICAgY29uc3QgYm90dG9tU2FmZSA9IGlzUG9ydHJhaXQgPyAxODUgOiAxMDg7XG4gICAgY29uc3QgdXNhYmxlSCA9IE1hdGgubWF4KDE4MCwgaCAtIHRvcFNhZmUgLSBib3R0b21TYWZlKTtcbiAgICB0aGlzLmNlbnRlclkgPSB0b3BTYWZlICsgdXNhYmxlSCAqIDAuNTtcblxuICAgIC8vIFN0YXIgYW5jaG9yZWQgY2xlYW5seSBvbiB0aGUgbGVmdCBob3Jpem9uXG4gICAgdGhpcy5zdGFyWCA9IGlzUG9ydHJhaXQgPyB3ICogMC4wNiA6IHcgKiAwLjE7XG4gICAgLy8gS2VwbGVyLTQ1MmIgc2l0cyBjb21mb3J0YWJseSBhdCB+NTYlIHdpZHRoIHNvIG91dGVyIEhaIHJpbmdzIGhhdmUgcm9vbSB0byBtYXJjaCByaWdodFxuICAgIGNvbnN0IG9yYml0U3BhblB4ID0gTWF0aC5tYXgoMTUwLCAoaXNQb3J0cmFpdCA/IHcgKiAwLjUyIDogdyAqIDAuNDYpKTtcbiAgICB0aGlzLnB4UGVyQVUgPSBvcmJpdFNwYW5QeCAvIDEuMDQ2O1xuICAgIHRoaXMucGxhbmV0WCA9IHRoaXMuc3RhclggKyAxLjA0NiAqIHRoaXMucHhQZXJBVTtcblxuICAgIHRoaXMuc3RhckJhc2VSYWRpdXMgPSBNYXRoLm1pbih1c2FibGVIICogMC4zMiwgaXNQb3J0cmFpdCA/IDc4IDogMTE4KTtcbiAgICB0aGlzLnBsYW5ldEJhc2VSYWRpdXMgPSBNYXRoLm1pbih1c2FibGVIICogMC4xNiwgaXNQb3J0cmFpdCA/IDQwIDogNTgpO1xuXG4gICAgdGhpcy5zdGFyU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMuc3RhclgsIHRoaXMuY2VudGVyWSk7XG4gICAgdGhpcy5wbGFuZXRTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5wbGFuZXRYLCB0aGlzLmNlbnRlclkpO1xuXG4gICAgdGhpcy5zdGFyTGFiZWwuc2V0UG9zaXRpb24oTWF0aC5tYXgoMTQsIHRoaXMuc3RhclggKyAxMCksIE1hdGgubWluKGggLSBib3R0b21TYWZlIC0gOCwgdGhpcy5jZW50ZXJZICsgdGhpcy5zdGFyQmFzZVJhZGl1cyArIDI0KSk7XG4gICAgdGhpcy5wbGFuZXRMYWJlbC5zZXRQb3NpdGlvbih0aGlzLnBsYW5ldFgsIHRoaXMuY2VudGVyWSArIHRoaXMucGxhbmV0QmFzZVJhZGl1cyArIDE2KTtcbiAgICB0aGlzLnpvbmVMZWdlbmRUZXh0LnNldFBvc2l0aW9uKHcgKiAwLjUsIGggLSBib3R0b21TYWZlIC0gNik7XG4gICAgdGhpcy56b25lTGVnZW5kVGV4dC5zZXRWaXNpYmxlKHcgPj0gNTQwKTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YU1zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhTXMgLyAxMDAwKTtcbiAgICB0aGlzLnZpc3VhbFRpbWUgKz0gZHQ7XG4gICAgdGhpcy5vblN0ZXBGcmFtZShkdCk7XG5cbiAgICBjb25zdCBzdGF0ZSA9IHRoaXMuZ2V0U3RhdGUoKTtcblxuICAgIC8vIEdlbnRsZSBjb3NtaWMgcGFyYWxsYXggZHJpZnRcbiAgICB0aGlzLmJnVGlsZS50aWxlUG9zaXRpb25YICs9IGR0ICogKHN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICFzdGF0ZS5wYXVzZWQgJiYgIXN0YXRlLm1vZGFsUGF1c2VkID8gOCAqIHN0YXRlLnNwZWVkTXVsdGlwbGllciA6IDMpO1xuXG4gICAgdGhpcy5yZW5kZXJIYWJpdGFibGVab25lcyhzdGF0ZSk7XG4gICAgdGhpcy5yZW5kZXJTdGFyKHN0YXRlKTtcbiAgICB0aGlzLnJlbmRlclBsYW5ldEFuZEF0bW9zcGhlcmUoc3RhdGUsIGR0KTtcbiAgICB0aGlzLnJlbmRlclJhZGlhdG9ycyhzdGF0ZSwgZHQpO1xuICAgIHRoaXMucmVuZGVyQ21lcyhzdGF0ZSk7XG4gICAgdGhpcy5yZW5kZXJTaG9ja3dhdmVzQW5kU3BhcmtzKHN0YXRlLCBkdCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdSaW5nQmFuZChcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIGlubmVyUjogbnVtYmVyLFxuICAgIG91dGVyUjogbnVtYmVyLFxuICAgIGNvbG9yOiBudW1iZXIsXG4gICAgYWxwaGE6IG51bWJlcixcbiAgICBzZWdtZW50cyA9IDY0XG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHJJbiA9IE1hdGgubWF4KDQsIGlubmVyUik7XG4gICAgY29uc3Qgck91dCA9IE1hdGgubWF4KHJJbiArIDIsIG91dGVyUik7XG4gICAgLy8gT25seSBkcmF3IHRoZSB2aXNpYmxlIHJpZ2h0IGhhbGYtYXJjICgtUEkvMiAuLiArUEkvMikgYXJvdW5kIHRoZSBsZWZ0LWFuY2hvcmVkIHN0YXJcbiAgICBjb25zdCBzdGFydEEgPSAtTWF0aC5QSSAqIDAuNTg7XG4gICAgY29uc3QgZW5kQSA9IE1hdGguUEkgKiAwLjU4O1xuICAgIGcuZmlsbFN0eWxlKGNvbG9yLCBhbHBoYSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzZWdtZW50czsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gc3RhcnRBICsgKChlbmRBIC0gc3RhcnRBKSAqIGkpIC8gc2VnbWVudHM7XG4gICAgICBjb25zdCB4ID0gY3ggKyBNYXRoLmNvcyhhKSAqIHJPdXQ7XG4gICAgICBjb25zdCB5ID0gY3kgKyBNYXRoLnNpbihhKSAqIHJPdXQ7XG4gICAgICBpZiAoaSA9PT0gMCkgZy5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIGcubGluZVRvKHgsIHkpO1xuICAgIH1cbiAgICBmb3IgKGxldCBpID0gc2VnbWVudHM7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBhID0gc3RhcnRBICsgKChlbmRBIC0gc3RhcnRBKSAqIGkpIC8gc2VnbWVudHM7XG4gICAgICBnLmxpbmVUbyhjeCArIE1hdGguY29zKGEpICogckluLCBjeSArIE1hdGguc2luKGEpICogckluKTtcbiAgICB9XG4gICAgZy5jbG9zZVBhdGgoKTtcbiAgICBnLmZpbGxQYXRoKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTbW9vdGhBcmMoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICByYWRpdXM6IG51bWJlcixcbiAgICBzdGFydEFuZ2xlOiBudW1iZXIsXG4gICAgZW5kQW5nbGU6IG51bWJlcixcbiAgICBsaW5lV2lkdGg6IG51bWJlcixcbiAgICBjb2xvcjogbnVtYmVyLFxuICAgIGFscGhhOiBudW1iZXIsXG4gICAgc2VnbWVudHMgPSA0OFxuICApOiB2b2lkIHtcbiAgICBpZiAoTWF0aC5hYnMoZW5kQW5nbGUgLSBzdGFydEFuZ2xlKSA8IDAuMDA1KSByZXR1cm47XG4gICAgZy5saW5lU3R5bGUobGluZVdpZHRoLCBjb2xvciwgYWxwaGEpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc2VnbWVudHM7IGkrKykge1xuICAgICAgY29uc3QgYSA9IHN0YXJ0QW5nbGUgKyAoKGVuZEFuZ2xlIC0gc3RhcnRBbmdsZSkgKiBpKSAvIHNlZ21lbnRzO1xuICAgICAgY29uc3QgeCA9IGN4ICsgTWF0aC5jb3MoYSkgKiByYWRpdXM7XG4gICAgICBjb25zdCB5ID0gY3kgKyBNYXRoLnNpbihhKSAqIHJhZGl1cztcbiAgICAgIGlmIChpID09PSAwKSBnLm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgZy5saW5lVG8oeCwgeSk7XG4gICAgfVxuICAgIGcuc3Ryb2tlUGF0aCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJIYWJpdGFibGVab25lcyhzdGF0ZTogQ2xpbWF0ZVN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuem9uZUdyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IHJSdW5hd2F5ID0gc3RhdGUuaHpJbm5lclJ1bmF3YXlBVSAqIHRoaXMucHhQZXJBVTtcbiAgICBjb25zdCByTW9pc3QgPSBzdGF0ZS5oek1vaXN0RWRnZUFVICogdGhpcy5weFBlckFVO1xuICAgIGNvbnN0IHJPdXRlciA9IHN0YXRlLmh6T3V0ZXJBVSAqIHRoaXMucHhQZXJBVTtcblxuICAgIC8vIDEuIFRlbXBlcmF0ZSBIYWJpdGFibGUgWm9uZSAoc2lsa3kgc21vb3RoIGVtZXJhbGQtY3lhbiBiYW5kKVxuICAgIHRoaXMuZHJhd1JpbmdCYW5kKGcsIHRoaXMuc3RhclgsIHRoaXMuY2VudGVyWSwgck1vaXN0LCByT3V0ZXIsIDB4M2JkNDkzLCAwLjE0KTtcbiAgICB0aGlzLmRyYXdTbW9vdGhBcmMoZywgdGhpcy5zdGFyWCwgdGhpcy5jZW50ZXJZLCByT3V0ZXIsIC1NYXRoLlBJICogMC41NiwgTWF0aC5QSSAqIDAuNTYsIDIsIDB4NTJkOTk5LCAwLjYyLCA2NCk7XG5cbiAgICAvLyAyLiBNb2lzdC1HcmVlbmhvdXNlIEhvcml6b24gQmFuZCAod2FybSBnb2xkZW4tYW1iZXIpXG4gICAgdGhpcy5kcmF3UmluZ0JhbmQoZywgdGhpcy5zdGFyWCwgdGhpcy5jZW50ZXJZLCByUnVuYXdheSwgck1vaXN0LCAweGY1OWUzZCwgMC4yKTtcbiAgICB0aGlzLmRyYXdTbW9vdGhBcmMoZywgdGhpcy5zdGFyWCwgdGhpcy5jZW50ZXJZLCByTW9pc3QsIC1NYXRoLlBJICogMC41NiwgTWF0aC5QSSAqIDAuNTYsIDIuMiwgMHhmN2MzNWMsIDAuNzgsIDY0KTtcblxuICAgIC8vIDMuIElubmVyIFJ1bmF3YXkgSGVhdCBFZGdlIChjcmltc29uLW9yYW5nZSlcbiAgICB0aGlzLmRyYXdTbW9vdGhBcmMoZywgdGhpcy5zdGFyWCwgdGhpcy5jZW50ZXJZLCByUnVuYXdheSwgLU1hdGguUEkgKiAwLjU2LCBNYXRoLlBJICogMC41NiwgMi4yLCAweGZmNjE1NywgMC43MiwgNjQpO1xuXG4gICAgLy8gNC4gT3JiaXRhbCB0cmFjayBsaW5lIGZyb20gc3RhciB0aHJvdWdoIEtlcGxlci00NTJiXG4gICAgY29uc3QgdHJhY2tFbmQgPSB0aGlzLnNjYWxlLndpZHRoIC0gMjA7XG4gICAgZy5saW5lU3R5bGUoMS41LCAweDhlYTZkYiwgMC4yOCk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyh0aGlzLnN0YXJYICsgdGhpcy5zdGFyQmFzZVJhZGl1cyAqIDAuOCwgdGhpcy5jZW50ZXJZKTtcbiAgICBnLmxpbmVUbyh0cmFja0VuZCwgdGhpcy5jZW50ZXJZKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIFVwZGF0ZSBBVSBkaXN0YW5jZSB0aWNrIG1hcmtzIGFsb25nIHRoZSBjb3NtaWMgdHJhY2tcbiAgICBjb25zdCBhdVRpY2tzID0gWzAuOCwgMS4zLCAxLjYsIDIuMF07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBhdVRpY2tzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBhdSA9IGF1VGlja3NbaV07XG4gICAgICBjb25zdCB0eCA9IHRoaXMuc3RhclggKyBhdSAqIHRoaXMucHhQZXJBVTtcbiAgICAgIGNvbnN0IGxibCA9IHRoaXMuYXVMYWJlbHNbaV07XG4gICAgICBjb25zdCB2aXNpYmxlID0gdHggPiB0aGlzLnN0YXJYICsgdGhpcy5zdGFyQmFzZVJhZGl1cyArIDE4ICYmIHR4IDwgdGhpcy5zY2FsZS53aWR0aCAtIDM2O1xuICAgICAgbGJsLnNldFZpc2libGUodmlzaWJsZSk7XG4gICAgICBpZiAodmlzaWJsZSkge1xuICAgICAgICBnLmxpbmVTdHlsZSgxLjUsIDB4YjhjOGVjLCAwLjQ1KTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8odHgsIHRoaXMuY2VudGVyWSAtIDcpO1xuICAgICAgICBnLmxpbmVUbyh0eCwgdGhpcy5jZW50ZXJZICsgNyk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgICBsYmwuc2V0UG9zaXRpb24odHgsIHRoaXMuY2VudGVyWSArIDEyKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclN0YXIoc3RhdGU6IENsaW1hdGVTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IGx1bUZhY3RvciA9IDEgKyAoc3RhdGUubHVtaW5vc2l0eSAtIDEuMCkgKiAwLjMyO1xuICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMudmlzdWFsVGltZSAqIDIuMSkgKiAwLjAxODtcbiAgICBjb25zdCBkaXNwbGF5RGlhbSA9IHRoaXMuc3RhckJhc2VSYWRpdXMgKiAyICogbHVtRmFjdG9yICogcHVsc2U7XG4gICAgY29uc3Qgc2NhbGUgPSBkaXNwbGF5RGlhbSAvIDUxMjtcbiAgICB0aGlzLnN0YXJTcHJpdGUuc2V0U2NhbGUoc2NhbGUpO1xuICAgIHRoaXMuc3RhclNwcml0ZS5zZXRSb3RhdGlvbih0aGlzLnZpc3VhbFRpbWUgKiAwLjAzNSk7XG5cbiAgICAvLyBMYXllcmVkIHdhcm0gY29yb25hIGdsb3dcbiAgICBjb25zdCBnID0gdGhpcy5zdGFyR2xvd0dyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCByID0gZGlzcGxheURpYW0gKiAwLjU7XG4gICAgZy5maWxsU3R5bGUoMHhmN2I5NDQsIDAuMTEgKyAoc3RhdGUubHVtaW5vc2l0eSAtIDEpICogMC4wNik7XG4gICAgZy5maWxsQ2lyY2xlKHRoaXMuc3RhclgsIHRoaXMuY2VudGVyWSwgciAqIDEuNDgpO1xuICAgIGcuZmlsbFN0eWxlKDB4ZmZkMjc1LCAwLjE2KTtcbiAgICBnLmZpbGxDaXJjbGUodGhpcy5zdGFyWCwgdGhpcy5jZW50ZXJZLCByICogMS4yMik7XG4gICAgZy5maWxsU3R5bGUoMHhmZmYwYzIsIDAuMTgpO1xuICAgIGcuZmlsbENpcmNsZSh0aGlzLnN0YXJYLCB0aGlzLmNlbnRlclksIHIgKiAxLjA2KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUGxhbmV0QW5kQXRtb3NwaGVyZShzdGF0ZTogQ2xpbWF0ZVN0YXRlLCBkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYm9iWSA9IE1hdGguc2luKHRoaXMudmlzdWFsVGltZSAqIDEuMykgKiA0O1xuICAgIGNvbnN0IHB5ID0gdGhpcy5jZW50ZXJZICsgYm9iWTtcbiAgICBjb25zdCBkaXNwbGF5RGlhbSA9IHRoaXMucGxhbmV0QmFzZVJhZGl1cyAqIDI7XG4gICAgdGhpcy5wbGFuZXRTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5wbGFuZXRYLCBweSk7XG4gICAgdGhpcy5wbGFuZXRTcHJpdGUuc2V0U2NhbGUoZGlzcGxheURpYW0gLyA1MTIpO1xuICAgIHRoaXMucGxhbmV0U3ByaXRlLnNldFJvdGF0aW9uKE1hdGguc2luKHRoaXMudmlzdWFsVGltZSAqIDAuMjUpICogMC4wNCk7XG5cbiAgICAvLyBUaW50IHBsYW5ldCBzdWJ0bHkgd2FybWVyIGFzIG9jZWFucyBoZWF0IHVwIG9yIGRlc2ljY2F0ZVxuICAgIGlmIChzdGF0ZS56b25lUGhhc2UgPT09ICdydW5hd2F5Jykge1xuICAgICAgdGhpcy5wbGFuZXRTcHJpdGUuc2V0VGludCgweGZmYjU4YSk7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS56b25lUGhhc2UgPT09ICdtb2lzdF9ncmVlbmhvdXNlJykge1xuICAgICAgdGhpcy5wbGFuZXRTcHJpdGUuc2V0VGludCgweGZmZTFiOCk7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS56b25lUGhhc2UgPT09ICdjb29sJykge1xuICAgICAgdGhpcy5wbGFuZXRTcHJpdGUuc2V0VGludCgweGNjZWVmZik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucGxhbmV0U3ByaXRlLmNsZWFyVGludCgpO1xuICAgIH1cblxuICAgIHRoaXMucGxhbmV0TGFiZWwuc2V0UG9zaXRpb24odGhpcy5wbGFuZXRYLCBweSArIHRoaXMucGxhbmV0QmFzZVJhZGl1cyArIDE2KTtcbiAgICBjb25zdCBwaGFzZVRhZyA9XG4gICAgICBzdGF0ZS56b25lUGhhc2UgPT09ICdtb2lzdF9ncmVlbmhvdXNlJ1xuICAgICAgICA/ICdNb2lzdCBHcmVlbmhvdXNlJ1xuICAgICAgICA6IHN0YXRlLnpvbmVQaGFzZSA9PT0gJ3J1bmF3YXknXG4gICAgICAgID8gJ1J1bmF3YXkgSGVhdCEnXG4gICAgICAgIDogc3RhdGUuem9uZVBoYXNlID09PSAnY29vbCdcbiAgICAgICAgPyAnR2xhY2lhbCBDb29sJ1xuICAgICAgICA6ICdMaXF1aWQgT2NlYW5zJztcbiAgICB0aGlzLnBsYW5ldExhYmVsLnNldFRleHQoYEtlcGxlci00NTJiIFx1MDBCNyAke3BoYXNlVGFnfWApO1xuXG4gICAgLy8gRHJhdyBhdG1vc3BoZXJpYyB2YXBvciBoYWxvICsgb2NlYW4gbGV2ZWwgcmluZyArIG1hZ25ldG9zcGhlcmUgc2hpZWxkIHVzaW5nIHNtb290aCBwb2x5bGluZXNcbiAgICBjb25zdCBnID0gdGhpcy5hdG1vc3BoZXJlR3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gQWxiZWRvIHJlZmxlY3RvciBzaGltbWVyIHJpbmdcbiAgICBjb25zdCBhbGJlZG9BbHBoYSA9IE1hdGgubWF4KDAuMSwgKChzdGF0ZS5hbGJlZG9QY3QgLSAyMCkgLyA1NSkgKiAwLjU1KTtcbiAgICB0aGlzLmRyYXdTbW9vdGhBcmMoZywgdGhpcy5wbGFuZXRYLCBweSwgdGhpcy5wbGFuZXRCYXNlUmFkaXVzICsgNiwgMCwgTWF0aC5QSSAqIDIsIDIsIDB4ZThmNmZmLCBhbGJlZG9BbHBoYSwgNDgpO1xuXG4gICAgLy8gUmlzaW5nIE1vaXN0LUdyZWVuaG91c2UgZ29sZGVuIHZhcG9yIGhhbG9cbiAgICBpZiAoc3RhdGUudmFwb3JMYXllciA+IDAuMTUpIHtcbiAgICAgIGNvbnN0IHZhcG9yVGhpY2tuZXNzID0gMyArIHN0YXRlLnZhcG9yTGF5ZXIgKiAxMDtcbiAgICAgIHRoaXMuZHJhd1Ntb290aEFyYyhcbiAgICAgICAgZyxcbiAgICAgICAgdGhpcy5wbGFuZXRYLFxuICAgICAgICBweSxcbiAgICAgICAgdGhpcy5wbGFuZXRCYXNlUmFkaXVzICsgOSArIHZhcG9yVGhpY2tuZXNzICogMC4zNSxcbiAgICAgICAgMCxcbiAgICAgICAgTWF0aC5QSSAqIDIsXG4gICAgICAgIHZhcG9yVGhpY2tuZXNzLFxuICAgICAgICAweGY3Yjk1MixcbiAgICAgICAgc3RhdGUudmFwb3JMYXllciAqIDAuMyxcbiAgICAgICAgNDhcbiAgICAgICk7XG4gICAgfVxuXG4gICAgLy8gT2NlYW4gbGV2ZWwgY2lyY3VsYXIgYXJjIGluZGljYXRvciBhcm91bmQgcGxhbmV0XG4gICAgY29uc3Qgb2NlYW5GcmFjID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgc3RhdGUub2NlYW5QY3QgLyAxMDApKTtcbiAgICBjb25zdCBhcmNSYWRpdXMgPSB0aGlzLnBsYW5ldEJhc2VSYWRpdXMgKyAxNTtcbiAgICB0aGlzLmRyYXdTbW9vdGhBcmMoZywgdGhpcy5wbGFuZXRYLCBweSwgYXJjUmFkaXVzLCAwLCBNYXRoLlBJICogMiwgMywgMHgxYjJiNGEsIDAuNTUsIDQ4KTtcbiAgICBjb25zdCBvY2VhbkNvbG9yID0gb2NlYW5GcmFjID4gMC41ID8gMHg1ZWQ3ZjcgOiBvY2VhbkZyYWMgPiAwLjI1ID8gMHhmN2MzNWMgOiAweGZmNjE1NztcbiAgICB0aGlzLmRyYXdTbW9vdGhBcmMoXG4gICAgICBnLFxuICAgICAgdGhpcy5wbGFuZXRYLFxuICAgICAgcHksXG4gICAgICBhcmNSYWRpdXMsXG4gICAgICAtTWF0aC5QSSAvIDIsXG4gICAgICAtTWF0aC5QSSAvIDIgKyBNYXRoLlBJICogMiAqIG9jZWFuRnJhYyxcbiAgICAgIDMuNSxcbiAgICAgIG9jZWFuQ29sb3IsXG4gICAgICAwLjksXG4gICAgICA0OFxuICAgICk7XG5cbiAgICAvLyBNYWduZXRvc3BoZXJlIGJvdy1zaG9jayBzaGllbGQgZmFjaW5nIHRoZSBzdGFyIChsZWZ0IHNpZGUpXG4gICAgY29uc3QgbWFnQWN0aXZlID0gc3RhdGUubWFnbmV0aWNUaW1lciA+IDA7XG4gICAgY29uc3Qgc2hpZWxkUmFkaXVzID0gdGhpcy5wbGFuZXRCYXNlUmFkaXVzICsgMjY7XG4gICAgY29uc3Qgc2hpZWxkQWxwaGEgPSBtYWdBY3RpdmUgPyAwLjkyIDogMC4zMjtcbiAgICBjb25zdCBzaGllbGRXaWR0aCA9IG1hZ0FjdGl2ZSA/IDQuNSA6IDIuMjtcbiAgICB0aGlzLmRyYXdTbW9vdGhBcmMoZywgdGhpcy5wbGFuZXRYLCBweSwgc2hpZWxkUmFkaXVzLCBNYXRoLlBJICogMC42MiwgTWF0aC5QSSAqIDEuMzgsIHNoaWVsZFdpZHRoLCAweDVlZDdmNywgc2hpZWxkQWxwaGEsIDMyKTtcblxuICAgIGlmIChtYWdBY3RpdmUpIHtcbiAgICAgIHRoaXMuZHJhd1Ntb290aEFyYyhnLCB0aGlzLnBsYW5ldFgsIHB5LCBzaGllbGRSYWRpdXMgKyA0LCBNYXRoLlBJICogMC41OCwgTWF0aC5QSSAqIDEuNDIsIDcsIDB4NWVkN2Y3LCAwLjE4LCAzMik7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIHJpc2luZyB2YXBvciBzcGFya3Mgd2hlbiBpbiBNb2lzdCBHcmVlbmhvdXNlXG4gICAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICFzdGF0ZS5wYXVzZWQgJiYgIXN0YXRlLm1vZGFsUGF1c2VkICYmIHN0YXRlLnZhcG9yTGF5ZXIgPiAwLjQ1ICYmIE1hdGgucmFuZG9tKCkgPCBkdCAqIDkpIHtcbiAgICAgIGNvbnN0IGEgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeDogdGhpcy5wbGFuZXRYICsgTWF0aC5jb3MoYSkgKiAodGhpcy5wbGFuZXRCYXNlUmFkaXVzICsgNCksXG4gICAgICAgIHk6IHB5ICsgTWF0aC5zaW4oYSkgKiAodGhpcy5wbGFuZXRCYXNlUmFkaXVzICsgNCksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhKSAqIDE4ICsgMjAsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhKSAqIDE4LFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjcsXG4gICAgICAgIHNpemU6IDIuMixcbiAgICAgICAgY29sb3I6IDB4ZmZkMjdkXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclJhZGlhdG9ycyhzdGF0ZTogQ2xpbWF0ZVN0YXRlLCBkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYWN0aXZlU3BlZWQgPSBzdGF0ZS5yYWRpYXRvck92ZXJkcml2ZSA/IDEuNTUgOiAwLjc4O1xuICAgIGlmICghc3RhdGUucGF1c2VkICYmICFzdGF0ZS5tb2RhbFBhdXNlZCkge1xuICAgICAgdGhpcy5vcmJpdFBoYXNlICs9IGR0ICogYWN0aXZlU3BlZWQ7XG4gICAgfVxuXG4gICAgY29uc3Qgb3JiaXRSID0gdGhpcy5wbGFuZXRCYXNlUmFkaXVzICsgNDA7XG4gICAgY29uc3QgcHkgPSB0aGlzLnBsYW5ldFNwcml0ZS55O1xuICAgIGNvbnN0IHJhZFNjYWxlID0gKHRoaXMucGxhbmV0QmFzZVJhZGl1cyAqIDAuNTQpIC8gMjU2O1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnJhZGlhdG9yU3ByaXRlcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5yYWRpYXRvclNwcml0ZXNbaV07XG4gICAgICBpZiAoaSA8IHN0YXRlLnJhZGlhdG9ycykge1xuICAgICAgICBzcHJpdGUuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgY29uc3QgYW5nbGUgPSB0aGlzLm9yYml0UGhhc2UgKyAoTWF0aC5QSSAqIDIgKiBpKSAvIE1hdGgubWF4KDEsIHN0YXRlLnJhZGlhdG9ycyk7XG4gICAgICAgIGNvbnN0IHJ4ID0gdGhpcy5wbGFuZXRYICsgTWF0aC5jb3MoYW5nbGUpICogb3JiaXRSO1xuICAgICAgICBjb25zdCByeSA9IHB5ICsgTWF0aC5zaW4oYW5nbGUpICogb3JiaXRSICogMC43MjtcbiAgICAgICAgc3ByaXRlLnNldFBvc2l0aW9uKHJ4LCByeSk7XG4gICAgICAgIHNwcml0ZS5zZXRTY2FsZShyYWRTY2FsZSk7XG4gICAgICAgIHNwcml0ZS5zZXRSb3RhdGlvbihhbmdsZSArIE1hdGguUEkgKiAwLjUpO1xuICAgICAgICBpZiAoc3RhdGUucmFkaWF0b3JPdmVyZHJpdmUpIHtcbiAgICAgICAgICBzcHJpdGUuc2V0VGludCgweGZmZjBiMyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc3ByaXRlLmNsZWFyVGludCgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDbWVzKHN0YXRlOiBDbGltYXRlU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmVJZHMgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgICBjb25zdCBzdGFydFggPSB0aGlzLnN0YXJYICsgdGhpcy5zdGFyQmFzZVJhZGl1cyAqIDAuNzU7XG4gICAgY29uc3QgZW5kWCA9IHRoaXMucGxhbmV0WCAtIHRoaXMucGxhbmV0QmFzZVJhZGl1cyAqIDAuNTtcbiAgICBjb25zdCBweSA9IHRoaXMucGxhbmV0U3ByaXRlLnk7XG4gICAgY29uc3QgY21lU2NhbGUgPSAodGhpcy5wbGFuZXRCYXNlUmFkaXVzICogMS40NSkgLyAyNTY7XG5cbiAgICBmb3IgKGNvbnN0IGNtZSBvZiBzdGF0ZS5jbWVzKSB7XG4gICAgICBhY3RpdmVJZHMuYWRkKGNtZS5pZCk7XG4gICAgICBsZXQgc3ByaXRlID0gdGhpcy5jbWVTcHJpdGVzLmdldChjbWUuaWQpO1xuICAgICAgaWYgKCFzcHJpdGUpIHtcbiAgICAgICAgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2Uoc3RhcnRYLCBweSwgJ3NvbGFyX2NtZScpLnNldERlcHRoKDgpO1xuICAgICAgICB0aGlzLmNtZVNwcml0ZXMuc2V0KGNtZS5pZCwgc3ByaXRlKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgY3ggPSBzdGFydFggKyAoZW5kWCAtIHN0YXJ0WCkgKiBjbWUucHJvZ3Jlc3M7XG4gICAgICBjb25zdCB3YXZlWSA9IHB5ICsgTWF0aC5zaW4oY21lLnByb2dyZXNzICogNyArIGNtZS5pZCkgKiAxMDtcbiAgICAgIHNwcml0ZS5zZXRQb3NpdGlvbihjeCwgd2F2ZVkpO1xuXG4gICAgICBpZiAoY21lLnN0YXRlID09PSAnaW5jb21pbmcnKSB7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMudmlzdWFsVGltZSAqIDE0KSAqIDAuMDY7XG4gICAgICAgIHNwcml0ZS5zZXRTY2FsZShjbWVTY2FsZSAqICgwLjc1ICsgY21lLnByb2dyZXNzICogMC4zNSkgKiBwdWxzZSk7XG4gICAgICAgIHNwcml0ZS5zZXRBbHBoYSgwLjk2KTtcbiAgICAgICAgc3ByaXRlLmNsZWFyVGludCgpO1xuICAgICAgfSBlbHNlIGlmIChjbWUuc3RhdGUgPT09ICdkZWZsZWN0ZWQnKSB7XG4gICAgICAgIGNvbnN0IHQgPSBNYXRoLm1heCgwLCBjbWUucmVzb2x2ZWRUaW1lciAvIDAuODUpO1xuICAgICAgICBzcHJpdGUuc2V0U2NhbGUoY21lU2NhbGUgKiAoMS4yNSArICgxIC0gdCkgKiAwLjU1KSk7XG4gICAgICAgIHNwcml0ZS5zZXRBbHBoYSh0ICogMC44NSk7XG4gICAgICAgIHNwcml0ZS5zZXRUaW50KDB4ZmZlOWE2KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHQgPSBNYXRoLm1heCgwLCBjbWUucmVzb2x2ZWRUaW1lciAvIDAuNyk7XG4gICAgICAgIHNwcml0ZS5zZXRTY2FsZShjbWVTY2FsZSAqICgxLjEgKyAoMSAtIHQpICogMC40KSk7XG4gICAgICAgIHNwcml0ZS5zZXRBbHBoYSh0ICogMC44KTtcbiAgICAgICAgc3ByaXRlLnNldFRpbnQoMHhmZjYxNTcpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENsZWFuIHVwIGV4cGlyZWQgQ01FIHNwcml0ZXNcbiAgICBmb3IgKGNvbnN0IFtpZCwgc3ByaXRlXSBvZiB0aGlzLmNtZVNwcml0ZXMuZW50cmllcygpKSB7XG4gICAgICBpZiAoIWFjdGl2ZUlkcy5oYXMoaWQpKSB7XG4gICAgICAgIHNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuY21lU3ByaXRlcy5kZWxldGUoaWQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU2hvY2t3YXZlc0FuZFNwYXJrcyhzdGF0ZTogQ2xpbWF0ZVN0YXRlLCBkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZnhHcmFwaGljcztcbiAgICBnLmNsZWFyKCk7XG4gICAgY29uc3QgcHkgPSB0aGlzLnBsYW5ldFNwcml0ZS55O1xuXG4gICAgLy8gUmVzb25hbnQgZ29sZGVuIHNob2Nrd2F2ZXMgJiBtYWduZXRpYyBwdWxzZSByaXBwbGVzIChkcmF3biBhcyBzbW9vdGggc2VnbWVudGVkIHJpbmdzKVxuICAgIGZvciAoY29uc3Qgc3cgb2Ygc3RhdGUuc2hvY2t3YXZlcykge1xuICAgICAgY29uc3QgbWF4UiA9IHN3LmtpbmQgPT09ICdyZXNvbmFudCcgPyB0aGlzLnBsYW5ldEJhc2VSYWRpdXMgKiA0LjQgOiB0aGlzLnBsYW5ldEJhc2VSYWRpdXMgKiAyLjU7XG4gICAgICBjb25zdCByID0gdGhpcy5wbGFuZXRCYXNlUmFkaXVzICogMC44NSArIHN3LnJhZGl1c05vcm0gKiBtYXhSO1xuICAgICAgY29uc3QgY29sb3IgPSBzdy5raW5kID09PSAncmVzb25hbnQnID8gMHhmZmRiNzggOiAweDVlZDdmNztcbiAgICAgIHRoaXMuZHJhd1Ntb290aEFyYyhnLCB0aGlzLnBsYW5ldFgsIHB5LCByLCAwLCBNYXRoLlBJICogMiwgc3cua2luZCA9PT0gJ3Jlc29uYW50JyA/IDUgOiAzLjIsIGNvbG9yLCBzdy5hbHBoYSAqIDAuOTIsIDU2KTtcbiAgICAgIGlmIChzdy5raW5kID09PSAncmVzb25hbnQnKSB7XG4gICAgICAgIHRoaXMuZHJhd1Ntb290aEFyYyhnLCB0aGlzLnBsYW5ldFgsIHB5LCByICogMC45MiwgMCwgTWF0aC5QSSAqIDIsIDEwLCAweGY1OWUzZCwgc3cuYWxwaGEgKiAwLjI0LCA1Nik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUGFydGljbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5zcGFya3NbaV07XG4gICAgICBwLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBjb25zdCBhbHBoYSA9IDEgLSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgICBnLmZpbGxTdHlsZShwLmNvbG9yLCBhbHBoYSk7XG4gICAgICBnLmZpbGxDaXJjbGUocC54LCBwLnksIHAuc2l6ZSAqICgwLjUgKyBhbHBoYSAqIDAuNSkpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQ2xpbWF0ZVN0YXRlLCBab25lUGhhc2UgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IE1JTl9BR0VfR1lSID0gNC41O1xuZXhwb3J0IGNvbnN0IE1BWF9BR0VfR1lSID0gMTAuMDtcbmV4cG9ydCBjb25zdCBQTEFORVRfT1JCSVRfQVUgPSAxLjA0NjsgLy8gS2VwbGVyLTQ1MmIgYWN0dWFsIHNlbWktbWFqb3IgYXhpcyAofjEuMDQ2IEFVKVxuZXhwb3J0IGNvbnN0IFJBRElBVE9SX0NPU1QgPSAzNTtcbmV4cG9ydCBjb25zdCBNQUdORVRJQ19DT1NUID0gMTg7XG5leHBvcnQgY29uc3QgTUFHTkVUSUNfRFVSQVRJT04gPSA1LjA7XG5leHBvcnQgY29uc3QgTUFHTkVUSUNfQ09PTERPV04gPSA4LjA7XG5leHBvcnQgY29uc3QgUkVTT05BTlRfQUNUSVZFX0RVUkFUSU9OID0gMS40NTtcblxuZXhwb3J0IGludGVyZmFjZSBTaW1DYWxsYmFja3Mge1xuICBvbkNvbmNlcHRUcmlnZ2VyZWQ/OiAoY29uY2VwdElkOiBzdHJpbmcpID0+IHZvaWQ7XG4gIG9uTWlsZXN0b25lPzogKGFnZUd5cjogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkNtZVNwYXduPzogKCkgPT4gdm9pZDtcbiAgb25DbWVEZWZsZWN0ZWQ/OiAoYnlSZXNvbmFudDogYm9vbGVhbikgPT4gdm9pZDtcbiAgb25DbWVJbXBhY3Q/OiAoKSA9PiB2b2lkO1xuICBvbkdhbWVFbmQ/OiAodmljdG9yeTogYm9vbGVhbikgPT4gdm9pZDtcbn1cblxuLyoqXG4gKiBSZWFsaXN0aWMgRy10eXBlIG1haW4tc2VxdWVuY2UgYnJpZ2h0ZW5pbmcgY3VydmU6XG4gKiA0LjUgR3lyIC0+IDEuMDAgTF9zdW4gKEVhcnRoIHByZXNlbnQpXG4gKiA2LjAgR3lyIC0+IDEuMjAgTF9zdW4gKEtlcGxlci00NTJiIHByZXNlbnQpXG4gKiA4LjAgR3lyIC0+IDEuNTYgTF9zdW5cbiAqIDEwLjAgR3lyIC0+IDIuMTUgTF9zdW4gKGFwcHJvYWNoaW5nIHN1YmdpYW50IHR1cm5vZmYpXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlTHVtaW5vc2l0eShhZ2VHeXI6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IHQgPSBNYXRoLm1heCgwLCBhZ2VHeXIgLSBNSU5fQUdFX0dZUik7XG4gIHJldHVybiAxLjAgKyAwLjExNSAqIHQgKyAwLjAxNzIgKiB0ICogdDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVIYWJpdGFibGVab25lKGx1bWlub3NpdHk6IG51bWJlcikge1xuICBjb25zdCBzcXJ0TCA9IE1hdGguc3FydChNYXRoLm1heCgwLjUsIGx1bWlub3NpdHkpKTtcbiAgcmV0dXJuIHtcbiAgICBoeklubmVyUnVuYXdheUFVOiAwLjg0ICogc3FydEwsXG4gICAgaHpNb2lzdEVkZ2VBVTogMC45NiAqIHNxcnRMLFxuICAgIGh6T3B0aW1hbEFVOiAxLjE1ICogc3FydEwsXG4gICAgaHpPdXRlckFVOiAxLjU1ICogc3FydExcbiAgfTtcbn1cblxubGV0IG5leHRFbnRpdHlJZCA9IDE7XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVJbml0aWFsQ2xpbWF0ZVN0YXRlKHNraXBUdXRvcmlhbCA9IGZhbHNlKTogQ2xpbWF0ZVN0YXRlIHtcbiAgY29uc3QgbHVtID0gY29tcHV0ZUx1bWlub3NpdHkoTUlOX0FHRV9HWVIpO1xuICBjb25zdCBoeiA9IGNvbXB1dGVIYWJpdGFibGVab25lKGx1bSk7XG4gIGNvbnN0IHN0YXRlOiBDbGltYXRlU3RhdGUgPSB7XG4gICAgc2NyZWVuOiAndGl0bGUnLFxuICAgIGFnZUd5cjogTUlOX0FHRV9HWVIsXG4gICAgbHVtaW5vc2l0eTogbHVtLFxuICAgIC4uLmh6LFxuICAgIHBsYW5ldE9yYml0QVU6IFBMQU5FVF9PUkJJVF9BVSxcblxuICAgIGFsYmVkb1BjdDogMzIsXG4gICAgdmFwb3JSZXRlbnRpb25QY3Q6IDUwLFxuXG4gICAgcmFkaWF0b3JzOiAwLFxuICAgIG1heFJhZGlhdG9yczogNSxcbiAgICByYWRpYXRvck92ZXJkcml2ZTogZmFsc2UsXG4gICAgZW5lcmd5OiA2NSxcbiAgICBtYXhFbmVyZ3k6IDEwMCxcblxuICAgIG1hZ25ldGljVGltZXI6IDAsXG4gICAgbWFnbmV0aWNDb29sZG93bjogMCxcbiAgICByZXNvbmFudENoYXJnZTogMTAwLFxuICAgIHJlc29uYW50QWN0aXZlVGltZXI6IDAsXG5cbiAgICBpbmNvbWluZ0hlYXQ6IDUwLFxuICAgIGNvb2xpbmdQb3dlcjogNTAsXG4gICAgYmFsYW5jZURlbHRhOiAwLFxuICAgIHN1cmZhY2VUZW1wSzogMjg4LFxuICAgIHN1cmZhY2VUZW1wQzogMTUsXG4gICAgdmFwb3JMYXllcjogMC4wOCxcbiAgICBvY2VhblBjdDogMTAwLFxuICAgIHpvbmVQaGFzZTogJ3RlbXBlcmF0ZScsXG5cbiAgICBwYXVzZWQ6IGZhbHNlLFxuICAgIHNwZWVkTXVsdGlwbGllcjogMSxcbiAgICBtb2RhbFBhdXNlZDogZmFsc2UsXG5cbiAgICBjbWVzOiBbXSxcbiAgICBzaG9ja3dhdmVzOiBbXSxcbiAgICBjbWVTcGF3blRpbWVyOiAxMCxcbiAgICBjbWVzRGVmbGVjdGVkOiAwLFxuICAgIGNtZXNIaXQ6IDAsXG4gICAgcGVha1RlbXBDOiAxNSxcbiAgICBzY29yZTogMCxcbiAgICBtaWxlc3RvbmVzUmVhY2hlZDogW10sXG4gICAgc2VlbkNvbmNlcHRzOiBbXSxcbiAgICB0dXRvcmlhbENvbXBsZXRlOiBza2lwVHV0b3JpYWwsXG4gICAgdHV0b3JpYWxTdGVwOiAwLFxuICAgIGFsZXJ0VGV4dDogJycsXG4gICAgYWxlcnRLaW5kOiAnaW5mbycsXG4gICAgYWxlcnRUaW1lcjogMCxcbiAgICBlbGFwc2VkU2ltU2Vjb25kczogMFxuICB9O1xuICByZWNvbXB1dGVUaGVybWFsQmFsYW5jZShzdGF0ZSk7XG4gIHJldHVybiBzdGF0ZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlY29tcHV0ZVRoZXJtYWxCYWxhbmNlKHN0YXRlOiBDbGltYXRlU3RhdGUpOiB2b2lkIHtcbiAgc3RhdGUubHVtaW5vc2l0eSA9IGNvbXB1dGVMdW1pbm9zaXR5KHN0YXRlLmFnZUd5cik7XG4gIGNvbnN0IGh6ID0gY29tcHV0ZUhhYml0YWJsZVpvbmUoc3RhdGUubHVtaW5vc2l0eSk7XG4gIHN0YXRlLmh6SW5uZXJSdW5hd2F5QVUgPSBoei5oeklubmVyUnVuYXdheUFVO1xuICBzdGF0ZS5oek1vaXN0RWRnZUFVID0gaHouaHpNb2lzdEVkZ2VBVTtcbiAgc3RhdGUuaHpPcHRpbWFsQVUgPSBoei5oek9wdGltYWxBVTtcbiAgc3RhdGUuaHpPdXRlckFVID0gaHouaHpPdXRlckFVO1xuXG4gIC8vIFN0ZWxsYXIgZmx1eCBhdCBLZXBsZXItNDUyYidzIG9yYml0IHJlbGF0aXZlIHRvIEVhcnRoIHRvZGF5XG4gIGNvbnN0IGZsdXggPSBzdGF0ZS5sdW1pbm9zaXR5IC8gKHN0YXRlLnBsYW5ldE9yYml0QVUgKiBzdGF0ZS5wbGFuZXRPcmJpdEFVKTtcbiAgY29uc3QgYWxiZWRvID0gc3RhdGUuYWxiZWRvUGN0IC8gMTAwO1xuICBjb25zdCByZXRlbnRpb24gPSBzdGF0ZS52YXBvclJldGVudGlvblBjdCAvIDEwMDsgLy8gaGlnaGVyIHJldGVudGlvbiA9IG1vcmUgZ3JlZW5ob3VzZSB3YXJtdGgsIGxlc3MgZGlyZWN0IGV2YXBvcmF0aW9uXG5cbiAgLy8gSW5jb21pbmcgYWJzb3JiZWQgc3RlbGxhciBoZWF0IChzY2FsZWQgbmljZWx5IGFyb3VuZCA1MC4uMTMwKVxuICBjb25zdCBhYnNvcmJlZEZsdXggPSBmbHV4ICogKDEgLSBhbGJlZG8pO1xuICAvLyBXYXRlci12YXBvciBncmVlbmhvdXNlIGFtcGxpZmljYXRpb24gYXMgcGxhbmV0IHdhcm1zXG4gIGNvbnN0IGdyZWVuaG91c2VCb29zdCA9IDAuNjUgKyByZXRlbnRpb24gKiAwLjQyICsgc3RhdGUudmFwb3JMYXllciAqIDAuMjQ7XG4gIHN0YXRlLmluY29taW5nSGVhdCA9IGFic29yYmVkRmx1eCAqIDc4ICogZ3JlZW5ob3VzZUJvb3N0O1xuXG4gIC8vIFBsYW5ldGFyeSBjb29saW5nOiBiYXNlbGluZSByYWRpYXRpdmUgY29vbGluZyArIHRoZXJtYWwgcmFkaWF0b3Igc2F0ZWxsaXRlcyArIG92ZXJkcml2ZVxuICBjb25zdCByYWRQZXJVbml0ID0gc3RhdGUucmFkaWF0b3JPdmVyZHJpdmUgJiYgc3RhdGUuZW5lcmd5ID4gMSA/IDEwLjUgOiA2LjY7XG4gIGNvbnN0IHJhZGlhdG9yQ29vbGluZyA9IHN0YXRlLnJhZGlhdG9ycyAqIHJhZFBlclVuaXQ7XG4gIGNvbnN0IGFsYmVkb0Nvb2xpbmdCb251cyA9IE1hdGgubWF4KDAsIHN0YXRlLmFsYmVkb1BjdCAtIDI1KSAqIDAuMzI7XG4gIHN0YXRlLmNvb2xpbmdQb3dlciA9IDQyLjUgKyByYWRpYXRvckNvb2xpbmcgKyBhbGJlZG9Db29saW5nQm9udXM7XG5cbiAgLy8gUG9zaXRpdmUgYmFsYW5jZURlbHRhID0gbmV0IGhlYXRpbmc7IG5lZ2F0aXZlID0gbmV0IGNvb2xpbmdcbiAgc3RhdGUuYmFsYW5jZURlbHRhID0gc3RhdGUuaW5jb21pbmdIZWF0IC0gc3RhdGUuY29vbGluZ1Bvd2VyO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdHJpZ2dlckNvbmNlcHRPbmNlKFxuICBzdGF0ZTogQ2xpbWF0ZVN0YXRlLFxuICBjb25jZXB0SWQ6IHN0cmluZyxcbiAgY2FsbGJhY2tzOiBTaW1DYWxsYmFja3Ncbik6IGJvb2xlYW4ge1xuICBpZiAoc3RhdGUuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKGNvbmNlcHRJZCkpIHJldHVybiBmYWxzZTtcbiAgc3RhdGUuc2VlbkNvbmNlcHRzLnB1c2goY29uY2VwdElkKTtcbiAgY2FsbGJhY2tzLm9uQ29uY2VwdFRyaWdnZXJlZD8uKGNvbmNlcHRJZCk7XG4gIHJldHVybiB0cnVlO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc2V0QWxlcnQoXG4gIHN0YXRlOiBDbGltYXRlU3RhdGUsXG4gIHRleHQ6IHN0cmluZyxcbiAga2luZDogJ3dhcm5pbmcnIHwgJ2luZm8nID0gJ2luZm8nLFxuICBkdXJhdGlvbiA9IDMuNVxuKTogdm9pZCB7XG4gIHN0YXRlLmFsZXJ0VGV4dCA9IHRleHQ7XG4gIHN0YXRlLmFsZXJ0S2luZCA9IGtpbmQ7XG4gIHN0YXRlLmFsZXJ0VGltZXIgPSBkdXJhdGlvbjtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGRlcGxveVJhZGlhdG9yKHN0YXRlOiBDbGltYXRlU3RhdGUpOiBib29sZWFuIHtcbiAgaWYgKHN0YXRlLnJhZGlhdG9ycyA+PSBzdGF0ZS5tYXhSYWRpYXRvcnMpIHJldHVybiBmYWxzZTtcbiAgaWYgKHN0YXRlLmVuZXJneSA8IFJBRElBVE9SX0NPU1QpIHJldHVybiBmYWxzZTtcbiAgc3RhdGUuZW5lcmd5ID0gTWF0aC5tYXgoMCwgc3RhdGUuZW5lcmd5IC0gUkFESUFUT1JfQ09TVCk7XG4gIHN0YXRlLnJhZGlhdG9ycyArPSAxO1xuICBzdGF0ZS5zY29yZSArPSAxMjA7XG4gIHNldEFsZXJ0KHN0YXRlLCBgVGhlcm1hbCBSYWRpYXRvciAjJHtzdGF0ZS5yYWRpYXRvcnN9IGRlcGxveWVkIGluIG9yYml0IWAsICdpbmZvJywgMi44KTtcbiAgcmVjb21wdXRlVGhlcm1hbEJhbGFuY2Uoc3RhdGUpO1xuICByZXR1cm4gdHJ1ZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRvZ2dsZVJhZGlhdG9yT3ZlcmRyaXZlKHN0YXRlOiBDbGltYXRlU3RhdGUpOiBib29sZWFuIHtcbiAgaWYgKHN0YXRlLnJhZGlhdG9ycyA9PT0gMCkge1xuICAgIHNldEFsZXJ0KHN0YXRlLCAnRGVwbG95IGF0IGxlYXN0IG9uZSBUaGVybWFsIFJhZGlhdG9yIGZpcnN0IScsICd3YXJuaW5nJywgMi41KTtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cbiAgc3RhdGUucmFkaWF0b3JPdmVyZHJpdmUgPSAhc3RhdGUucmFkaWF0b3JPdmVyZHJpdmU7XG4gIHNldEFsZXJ0KFxuICAgIHN0YXRlLFxuICAgIHN0YXRlLnJhZGlhdG9yT3ZlcmRyaXZlID8gJ1JhZGlhdG9yIENvb2xpbmcgQm9vc3QgRU5HQUdFRCcgOiAnUmFkaWF0b3IgQ29vbGluZyBCb29zdCBPRkYnLFxuICAgICdpbmZvJyxcbiAgICAyLjJcbiAgKTtcbiAgcmVjb21wdXRlVGhlcm1hbEJhbGFuY2Uoc3RhdGUpO1xuICByZXR1cm4gdHJ1ZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRyaWdnZXJNYWduZXRpY1B1bHNlKHN0YXRlOiBDbGltYXRlU3RhdGUpOiBib29sZWFuIHtcbiAgaWYgKHN0YXRlLm1hZ25ldGljQ29vbGRvd24gPiAwIHx8IHN0YXRlLmVuZXJneSA8IE1BR05FVElDX0NPU1QpIHJldHVybiBmYWxzZTtcbiAgc3RhdGUuZW5lcmd5ID0gTWF0aC5tYXgoMCwgc3RhdGUuZW5lcmd5IC0gTUFHTkVUSUNfQ09TVCk7XG4gIHN0YXRlLm1hZ25ldGljVGltZXIgPSBNQUdORVRJQ19EVVJBVElPTjtcbiAgc3RhdGUubWFnbmV0aWNDb29sZG93biA9IE1BR05FVElDX0NPT0xET1dOO1xuICBzdGF0ZS5zaG9ja3dhdmVzLnB1c2goe1xuICAgIGlkOiBuZXh0RW50aXR5SWQrKyxcbiAgICBraW5kOiAnbWFnbmV0aWMnLFxuICAgIHJhZGl1c05vcm06IDAuMDUsXG4gICAgYWxwaGE6IDAuOTVcbiAgfSk7XG4gIHNldEFsZXJ0KHN0YXRlLCAnTWFnbmV0b3NwaGVyZSByZWluZm9yY2VkISBXYXRlciBzdHJpcHBpbmcgcmVkdWNlZC4nLCAnaW5mbycsIDIuNCk7XG4gIHJldHVybiB0cnVlO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdHJpZ2dlclJlc29uYW50Rmxhc2goc3RhdGU6IENsaW1hdGVTdGF0ZSwgY2FsbGJhY2tzOiBTaW1DYWxsYmFja3MpOiBib29sZWFuIHtcbiAgaWYgKHN0YXRlLnJlc29uYW50Q2hhcmdlIDwgMTAwKSByZXR1cm4gZmFsc2U7XG4gIHN0YXRlLnJlc29uYW50Q2hhcmdlID0gMDtcbiAgc3RhdGUucmVzb25hbnRBY3RpdmVUaW1lciA9IFJFU09OQU5UX0FDVElWRV9EVVJBVElPTjtcbiAgc3RhdGUuc2hvY2t3YXZlcy5wdXNoKHtcbiAgICBpZDogbmV4dEVudGl0eUlkKyssXG4gICAga2luZDogJ3Jlc29uYW50JyxcbiAgICByYWRpdXNOb3JtOiAwLjAyLFxuICAgIGFscGhhOiAxLjBcbiAgfSk7XG5cbiAgLy8gSW1tZWRpYXRlbHkgY2hlY2sgaW5jb21pbmcgQ01FcyBpbiB0aGUgZGVmbGVjdGlvbiB3aW5kb3cgKHByb2dyZXNzIDAuNDguLjEuMDQpXG4gIGxldCBkZWZsZWN0ZWRBbnkgPSBmYWxzZTtcbiAgZm9yIChjb25zdCBjbWUgb2Ygc3RhdGUuY21lcykge1xuICAgIGlmIChjbWUuc3RhdGUgPT09ICdpbmNvbWluZycgJiYgY21lLnByb2dyZXNzID49IDAuNDUgJiYgY21lLnByb2dyZXNzIDw9IDEuMDYpIHtcbiAgICAgIGNtZS5zdGF0ZSA9ICdkZWZsZWN0ZWQnO1xuICAgICAgY21lLnJlc29sdmVkVGltZXIgPSAwLjg1O1xuICAgICAgc3RhdGUuY21lc0RlZmxlY3RlZCArPSAxO1xuICAgICAgc3RhdGUuZW5lcmd5ID0gTWF0aC5taW4oc3RhdGUubWF4RW5lcmd5LCBzdGF0ZS5lbmVyZ3kgKyAxOCk7XG4gICAgICBzdGF0ZS5zY29yZSArPSAyNTA7XG4gICAgICBkZWZsZWN0ZWRBbnkgPSB0cnVlO1xuICAgICAgY2FsbGJhY2tzLm9uQ21lRGVmbGVjdGVkPy4odHJ1ZSk7XG4gICAgfVxuICB9XG5cbiAgaWYgKGRlZmxlY3RlZEFueSkge1xuICAgIHNldEFsZXJ0KHN0YXRlLCAnR29sZGVuIFJlc29uYW50IEZsYXNoIGRlZmxlY3RlZCB0aGUgU29sYXIgRWplY3Rpb24hICsxOCBFbmVyZ3knLCAnaW5mbycsIDMuMCk7XG4gIH0gZWxzZSB7XG4gICAgc2V0QWxlcnQoc3RhdGUsICdSZXNvbmFudCBTaG9ja3dhdmUgcmlwcGxlZCBhY3Jvc3MgYXRtb3NwaGVyaWMgc2hpZWxkcyEnLCAnaW5mbycsIDIuMCk7XG4gIH1cbiAgcmV0dXJuIHRydWU7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzdGVwRXBvY2hGb3J3YXJkKHN0YXRlOiBDbGltYXRlU3RhdGUsIGNhbGxiYWNrczogU2ltQ2FsbGJhY2tzKTogdm9pZCB7XG4gIGlmIChzdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICBjb25zdCB0YXJnZXRBZ2UgPSBNYXRoLm1pbihNQVhfQUdFX0dZUiwgTWF0aC5yb3VuZCgoc3RhdGUuYWdlR3lyICsgMC4yNSkgKiAxMDApIC8gMTAwKTtcbiAgY29uc3QgZGVsdGFBZ2UgPSB0YXJnZXRBZ2UgLSBzdGF0ZS5hZ2VHeXI7XG4gIGlmIChkZWx0YUFnZSA8PSAwKSByZXR1cm47XG5cbiAgc3RhdGUuYWdlR3lyID0gdGFyZ2V0QWdlO1xuICAvLyBHcmFudCBhIGZhaXIgZW5lcmd5ICYgY2hhcmdlIHN0ZXAgc28gZXBvY2gtc3RlcHBpbmcgZmVlbHMgcmV3YXJkaW5nXG4gIHN0YXRlLmVuZXJneSA9IE1hdGgubWluKHN0YXRlLm1heEVuZXJneSwgc3RhdGUuZW5lcmd5ICsgMTQpO1xuICBzdGF0ZS5yZXNvbmFudENoYXJnZSA9IE1hdGgubWluKDEwMCwgc3RhdGUucmVzb25hbnRDaGFyZ2UgKyAyOCk7XG4gIHJlY29tcHV0ZVRoZXJtYWxCYWxhbmNlKHN0YXRlKTtcblxuICAvLyBBcHBseSBhIGNvbnRyb2xsZWQgMi4yLXNlY29uZCB0aGVybWFsL29jZWFuIGVxdWlsaWJyYXRpb24gc3RlcFxuICBhcHBseVRoZXJtYWxTdGVwKHN0YXRlLCAyLjIsIGNhbGxiYWNrcyk7XG4gIGNoZWNrTWlsZXN0b25lc0FuZENvbmNlcHRzKHN0YXRlLCBjYWxsYmFja3MpO1xuICBjaGVja1dpbkxvc3Moc3RhdGUsIGNhbGxiYWNrcyk7XG59XG5cbmZ1bmN0aW9uIGFwcGx5VGhlcm1hbFN0ZXAoc3RhdGU6IENsaW1hdGVTdGF0ZSwgZHQ6IG51bWJlciwgY2FsbGJhY2tzOiBTaW1DYWxsYmFja3MpOiB2b2lkIHtcbiAgcmVjb21wdXRlVGhlcm1hbEJhbGFuY2Uoc3RhdGUpO1xuXG4gIC8vIFRhcmdldCB0ZW1wZXJhdHVyZSBiYXNlZCBvbiBiYWxhbmNlRGVsdGEgKGVxdWlsaWJyaXVtIGF0IDAgLT4gMjg4IEsgLyAxNSBcdTAwQjBDKVxuICBjb25zdCB0YXJnZXRUZW1wSyA9IE1hdGgubWF4KDIzNSwgTWF0aC5taW4oNDMwLCAyODggKyBzdGF0ZS5iYWxhbmNlRGVsdGEgKiAyLjE1KSk7XG4gIGNvbnN0IGxlcnBSYXRlID0gTWF0aC5taW4oMSwgZHQgKiAwLjcyKTtcbiAgc3RhdGUuc3VyZmFjZVRlbXBLICs9ICh0YXJnZXRUZW1wSyAtIHN0YXRlLnN1cmZhY2VUZW1wSykgKiBsZXJwUmF0ZTtcbiAgc3RhdGUuc3VyZmFjZVRlbXBDID0gc3RhdGUuc3VyZmFjZVRlbXBLIC0gMjczLjE1O1xuICBpZiAoc3RhdGUuc3VyZmFjZVRlbXBDID4gc3RhdGUucGVha1RlbXBDKSB7XG4gICAgc3RhdGUucGVha1RlbXBDID0gc3RhdGUuc3VyZmFjZVRlbXBDO1xuICB9XG5cbiAgLy8gQ2xhc3NpZnkgY2xpbWF0ZSB6b25lIHBoYXNlXG4gIGxldCBwaGFzZTogWm9uZVBoYXNlID0gJ3RlbXBlcmF0ZSc7XG4gIGlmIChzdGF0ZS5zdXJmYWNlVGVtcEMgPCAtOCkge1xuICAgIHBoYXNlID0gJ2Nvb2wnO1xuICB9IGVsc2UgaWYgKHN0YXRlLnN1cmZhY2VUZW1wQyA+PSA4NSkge1xuICAgIHBoYXNlID0gJ3J1bmF3YXknO1xuICB9IGVsc2UgaWYgKHN0YXRlLnN1cmZhY2VUZW1wQyA+PSA1NSkge1xuICAgIHBoYXNlID0gJ21vaXN0X2dyZWVuaG91c2UnO1xuICB9IGVsc2UgaWYgKHN0YXRlLnN1cmZhY2VUZW1wQyA+PSAzNSkge1xuICAgIHBoYXNlID0gJ3dhcm0nO1xuICB9XG4gIHN0YXRlLnpvbmVQaGFzZSA9IHBoYXNlO1xuXG4gIC8vIFZhcG9yIGxheWVyIHJpc2VzIHJhcGlkbHkgaW4gTW9pc3QgR3JlZW5ob3VzZSAoPiA1MCBcdTAwQjBDKVxuICBjb25zdCB0YXJnZXRWYXBvciA9XG4gICAgc3RhdGUuc3VyZmFjZVRlbXBDIDw9IDI1XG4gICAgICA/IDAuMDhcbiAgICAgIDogTWF0aC5taW4oMSwgMC4wOCArICgoc3RhdGUuc3VyZmFjZVRlbXBDIC0gMjUpIC8gNjgpICogMC45Mik7XG4gIHN0YXRlLnZhcG9yTGF5ZXIgKz0gKHRhcmdldFZhcG9yIC0gc3RhdGUudmFwb3JMYXllcikgKiBNYXRoLm1pbigxLCBkdCAqIDAuNik7XG5cbiAgLy8gT2NlYW4gZXZhcG9yYXRpb24gJiB1cHBlci1hdG1vc3BoZXJlIHdhdGVyIGxvc3NcbiAgLy8gTWFnbmV0aWMgc2hpZWxkICYgdmFwb3IgcmV0ZW50aW9uIHNsb3cgd2F0ZXIgc3RyaXBwaW5nXG4gIGNvbnN0IHNoaWVsZEZhY3RvciA9IHN0YXRlLm1hZ25ldGljVGltZXIgPiAwID8gMC40NSA6IDEuMDtcbiAgY29uc3QgcmV0ZW50aW9uRmFjdG9yID0gMS4xNSAtIChzdGF0ZS52YXBvclJldGVudGlvblBjdCAvIDEwMCkgKiAwLjQ1O1xuICBsZXQgb2NlYW5Mb3NzUGVyU2VjID0gMDtcbiAgaWYgKHN0YXRlLnN1cmZhY2VUZW1wQyA+IDUyKSB7XG4gICAgY29uc3QgZXhjZXNzID0gc3RhdGUuc3VyZmFjZVRlbXBDIC0gNTI7XG4gICAgb2NlYW5Mb3NzUGVyU2VjID0gKDAuMzUgKyBleGNlc3MgKiAwLjA3NSkgKiBzaGllbGRGYWN0b3IgKiByZXRlbnRpb25GYWN0b3I7XG4gIH0gZWxzZSBpZiAoc3RhdGUuc3VyZmFjZVRlbXBDID4gMzYpIHtcbiAgICBvY2Vhbkxvc3NQZXJTZWMgPSAoc3RhdGUuc3VyZmFjZVRlbXBDIC0gMzYpICogMC4wMTUgKiBzaGllbGRGYWN0b3IgKiByZXRlbnRpb25GYWN0b3I7XG4gIH1cblxuICAvLyBTbGlnaHQgb2NlYW4gY29uZGVuc2F0aW9uIHJlY292ZXJ5IGlmIGtlcHQgY29vbCAmIHRlbXBlcmF0ZSB3aXRoIHJhZGlhdG9yc1xuICBpZiAoc3RhdGUuc3VyZmFjZVRlbXBDID49IDIgJiYgc3RhdGUuc3VyZmFjZVRlbXBDIDw9IDI4ICYmIHN0YXRlLm9jZWFuUGN0IDwgMTAwKSB7XG4gICAgc3RhdGUub2NlYW5QY3QgPSBNYXRoLm1pbigxMDAsIHN0YXRlLm9jZWFuUGN0ICsgZHQgKiAwLjIyKTtcbiAgfSBlbHNlIHtcbiAgICBzdGF0ZS5vY2VhblBjdCA9IE1hdGgubWF4KDAsIHN0YXRlLm9jZWFuUGN0IC0gb2NlYW5Mb3NzUGVyU2VjICogZHQpO1xuICB9XG5cbiAgLy8gQ29udGV4dHVhbCBtb2lzdC1ncmVlbmhvdXNlIGFsZXJ0XG4gIGlmIChzdGF0ZS56b25lUGhhc2UgPT09ICdtb2lzdF9ncmVlbmhvdXNlJyAmJiBzdGF0ZS5hbGVydFRpbWVyIDw9IDApIHtcbiAgICBzZXRBbGVydChzdGF0ZSwgJ01vaXN0IEdyZWVuaG91c2UgYWN0aXZlISBSYWlzZSBBbGJlZG8gb3IgZGVwbG95IFJhZGlhdG9ycy4nLCAnd2FybmluZycsIDMuMCk7XG4gIH1cblxuICAvLyBUcmlnZ2VyIE1vaXN0IEdyZWVuaG91c2UgY29uY2VwdCBjYXJkIHdoZW4gY3Jvc3NpbmcgdGhyZXNob2xkXG4gIGlmIChzdGF0ZS5zdXJmYWNlVGVtcEMgPj0gNTQpIHtcbiAgICB0cmlnZ2VyQ29uY2VwdE9uY2Uoc3RhdGUsICdtb2lzdF9ncmVlbmhvdXNlJywgY2FsbGJhY2tzKTtcbiAgfVxufVxuXG5mdW5jdGlvbiBjaGVja01pbGVzdG9uZXNBbmRDb25jZXB0cyhzdGF0ZTogQ2xpbWF0ZVN0YXRlLCBjYWxsYmFja3M6IFNpbUNhbGxiYWNrcyk6IHZvaWQge1xuICAvLyBIYWJpdGFibGUgem9uZSBpbm5lciBlZGdlIGFwcHJvYWNoaW5nIEtlcGxlci00NTJiICh+NS4yIEd5cilcbiAgaWYgKHN0YXRlLmFnZUd5ciA+PSA1LjE1KSB7XG4gICAgdHJpZ2dlckNvbmNlcHRPbmNlKHN0YXRlLCAnaGFiaXRhYmxlX3pvbmUnLCBjYWxsYmFja3MpO1xuICB9XG4gIC8vIFJhZGlhdG9yIGludHJvZHVjdGlvbiB3aGVuIHBsYXllciBoYXMgZW5vdWdoIGVuZXJneSAofjUuNSBHeXIgb3IgNDUrIGVuZXJneSlcbiAgaWYgKHN0YXRlLmFnZUd5ciA+PSA1LjU1ICYmIHN0YXRlLnJhZGlhdG9ycyA9PT0gMCAmJiBzdGF0ZS5lbmVyZ3kgPj0gUkFESUFUT1JfQ09TVCkge1xuICAgIHRyaWdnZXJDb25jZXB0T25jZShzdGF0ZSwgJ3JhZGlhdG9ycycsIGNhbGxiYWNrcyk7XG4gIH1cbiAgLy8gNi4wIEd5cjogS2VwbGVyLTQ1MmIncyByZWFsIGFnZSB0b2RheSFcbiAgY29uc3QgbWlsZXN0b25lcyA9IFs2LjAsIDcuNSwgOS4wLCAxMC4wXTtcbiAgZm9yIChjb25zdCBtIG9mIG1pbGVzdG9uZXMpIHtcbiAgICBpZiAoc3RhdGUuYWdlR3lyID49IG0gJiYgIXN0YXRlLm1pbGVzdG9uZXNSZWFjaGVkLmluY2x1ZGVzKG0pKSB7XG4gICAgICBzdGF0ZS5taWxlc3RvbmVzUmVhY2hlZC5wdXNoKG0pO1xuICAgICAgc3RhdGUuc2NvcmUgKz0gMzAwO1xuICAgICAgY2FsbGJhY2tzLm9uTWlsZXN0b25lPy4obSk7XG4gICAgICBpZiAobSA9PT0gNi4wKSB7XG4gICAgICAgIHRyaWdnZXJDb25jZXB0T25jZShzdGF0ZSwgJ2x1bWlub3NpdHknLCBjYWxsYmFja3MpO1xuICAgICAgICBzZXRBbGVydChzdGF0ZSwgJzYuMCBHeXIgUmVhY2hlZCBcdTIwMTQgS2VwbGVyLTQ1MmJcdTIwMTlzIFByZXNlbnQgQWdlICgxLjUgQiB5cnMgYWhlYWQgb2YgRWFydGgpIScsICdpbmZvJywgNC4wKTtcbiAgICAgIH0gZWxzZSBpZiAobSA9PT0gNy41KSB7XG4gICAgICAgIHNldEFsZXJ0KHN0YXRlLCAnNy41IEd5ciBNaWxlc3RvbmUgXHUyMDE0IEFnZWQtU3VuIE1vaXN0LUdyZWVuaG91c2UgSG9yaXpvbiEnLCAnaW5mbycsIDMuOCk7XG4gICAgICB9IGVsc2UgaWYgKG0gPT09IDkuMCkge1xuICAgICAgICBzZXRBbGVydChzdGF0ZSwgJzkuMCBHeXIgTWlsZXN0b25lIFx1MjAxNCBGaW5hbCBCaWxsaW9uIFllYXJzIHRvIHRoZSBHb2xkZW4gSG9yaXpvbiEnLCAnaW5mbycsIDMuOCk7XG4gICAgICB9XG4gICAgfVxuICB9XG59XG5cbmZ1bmN0aW9uIGNoZWNrV2luTG9zcyhzdGF0ZTogQ2xpbWF0ZVN0YXRlLCBjYWxsYmFja3M6IFNpbUNhbGxiYWNrcyk6IHZvaWQge1xuICBpZiAoc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgaWYgKHN0YXRlLm9jZWFuUGN0IDw9IDAuMDEpIHtcbiAgICBzdGF0ZS5vY2VhblBjdCA9IDA7XG4gICAgc3RhdGUuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICBjYWxsYmFja3Mub25HYW1lRW5kPy4oZmFsc2UpO1xuICAgIHJldHVybjtcbiAgfVxuICBpZiAoc3RhdGUuYWdlR3lyID49IE1BWF9BR0VfR1lSKSB7XG4gICAgc3RhdGUuYWdlR3lyID0gTUFYX0FHRV9HWVI7XG4gICAgLy8gQm9udXMgc2NvcmUgZm9yIHJlbWFpbmluZyBvY2VhbiBsaWZlc3BhblxuICAgIHN0YXRlLnNjb3JlICs9IE1hdGgucm91bmQoc3RhdGUub2NlYW5QY3QgKiAxNSk7XG4gICAgc3RhdGUuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgIGNhbGxiYWNrcy5vbkdhbWVFbmQ/Lih0cnVlKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gc3RlcFNpbXVsYXRpb24oXG4gIHN0YXRlOiBDbGltYXRlU3RhdGUsXG4gIHJhd0R0OiBudW1iZXIsXG4gIGNhbGxiYWNrczogU2ltQ2FsbGJhY2tzXG4pOiB2b2lkIHtcbiAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjEsIE1hdGgubWF4KDAsIHJhd0R0KSk7XG5cbiAgLy8gQWx3YXlzIGFuaW1hdGUgdmlzdWFsIHNob2Nrd2F2ZXMgJiBhbGVydCBmYWRlIHNtb290aGx5XG4gIGZvciAobGV0IGkgPSBzdGF0ZS5zaG9ja3dhdmVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgY29uc3Qgc3cgPSBzdGF0ZS5zaG9ja3dhdmVzW2ldO1xuICAgIHN3LnJhZGl1c05vcm0gKz0gZHQgKiAoc3cua2luZCA9PT0gJ3Jlc29uYW50JyA/IDEuMDUgOiAwLjcpO1xuICAgIHN3LmFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHN3LnJhZGl1c05vcm0pO1xuICAgIGlmIChzdy5yYWRpdXNOb3JtID49IDEpIHtcbiAgICAgIHN0YXRlLnNob2Nrd2F2ZXMuc3BsaWNlKGksIDEpO1xuICAgIH1cbiAgfVxuICBpZiAoc3RhdGUuYWxlcnRUaW1lciA+IDApIHtcbiAgICBzdGF0ZS5hbGVydFRpbWVyID0gTWF0aC5tYXgoMCwgc3RhdGUuYWxlcnRUaW1lciAtIGR0KTtcbiAgICBpZiAoc3RhdGUuYWxlcnRUaW1lciA9PT0gMCkge1xuICAgICAgc3RhdGUuYWxlcnRUZXh0ID0gJyc7XG4gICAgfVxuICB9XG5cbiAgaWYgKHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHN0YXRlLnBhdXNlZCB8fCBzdGF0ZS5tb2RhbFBhdXNlZCkge1xuICAgIHJldHVybjtcbiAgfVxuXG4gIGNvbnN0IHNpbUR0ID0gZHQgKiBzdGF0ZS5zcGVlZE11bHRpcGxpZXI7XG4gIHN0YXRlLmVsYXBzZWRTaW1TZWNvbmRzICs9IHNpbUR0O1xuXG4gIC8vIEFkdmFuY2Ugc3RlbGxhciBhZ2Ugc21vb3RobHk6IH4wLjA0OCBHeXIgcGVyIHNlY29uZCBhdCAxeCAofjExNXMgZnVsbCBydW4sIGZhc3RlciB3aXRoIDJ4IG9yICswLjI1IEd5ciBzdGVwKVxuICBzdGF0ZS5hZ2VHeXIgPSBNYXRoLm1pbihNQVhfQUdFX0dZUiwgc3RhdGUuYWdlR3lyICsgc2ltRHQgKiAwLjA0OCk7XG5cbiAgLy8gRW5lcmd5IHJlZ2VuZXJhdGlvbiBzY2FsZXMgZ2VudGx5IHdpdGggc3RlbGxhciBsdW1pbm9zaXR5OyBvdmVyZHJpdmUgZHJhd3MgZW5lcmd5XG4gIGNvbnN0IGVuZXJneUluY29tZSA9IDQuMiArIChzdGF0ZS5sdW1pbm9zaXR5IC0gMS4wKSAqIDMuODtcbiAgY29uc3Qgb3ZlcmRyaXZlRHJhaW4gPSBzdGF0ZS5yYWRpYXRvck92ZXJkcml2ZSAmJiBzdGF0ZS5yYWRpYXRvcnMgPiAwID8gNS4yICsgc3RhdGUucmFkaWF0b3JzICogMC44IDogMDtcbiAgc3RhdGUuZW5lcmd5ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oc3RhdGUubWF4RW5lcmd5LCBzdGF0ZS5lbmVyZ3kgKyAoZW5lcmd5SW5jb21lIC0gb3ZlcmRyaXZlRHJhaW4pICogc2ltRHQpKTtcbiAgaWYgKHN0YXRlLmVuZXJneSA8PSAwLjUgJiYgc3RhdGUucmFkaWF0b3JPdmVyZHJpdmUpIHtcbiAgICBzdGF0ZS5yYWRpYXRvck92ZXJkcml2ZSA9IGZhbHNlO1xuICAgIHNldEFsZXJ0KHN0YXRlLCAnRW5lcmd5IGxvdyBcdTIwMTQgUmFkaWF0b3IgQ29vbGluZyBCb29zdCBwYXVzZWQuJywgJ3dhcm5pbmcnLCAyLjQpO1xuICB9XG5cbiAgLy8gQ29vbGRvd25zICYgUmVzb25hbnQgY2hhcmdlXG4gIGlmIChzdGF0ZS5tYWduZXRpY1RpbWVyID4gMCkgc3RhdGUubWFnbmV0aWNUaW1lciA9IE1hdGgubWF4KDAsIHN0YXRlLm1hZ25ldGljVGltZXIgLSBzaW1EdCk7XG4gIGlmIChzdGF0ZS5tYWduZXRpY0Nvb2xkb3duID4gMCkgc3RhdGUubWFnbmV0aWNDb29sZG93biA9IE1hdGgubWF4KDAsIHN0YXRlLm1hZ25ldGljQ29vbGRvd24gLSBzaW1EdCk7XG4gIGlmIChzdGF0ZS5yZXNvbmFudEFjdGl2ZVRpbWVyID4gMCkgc3RhdGUucmVzb25hbnRBY3RpdmVUaW1lciA9IE1hdGgubWF4KDAsIHN0YXRlLnJlc29uYW50QWN0aXZlVGltZXIgLSBzaW1EdCk7XG4gIHN0YXRlLnJlc29uYW50Q2hhcmdlID0gTWF0aC5taW4oMTAwLCBzdGF0ZS5yZXNvbmFudENoYXJnZSArIHNpbUR0ICogMTIuNSk7XG5cbiAgLy8gUGFzc2l2ZSBzY29yZSBmb3Igc3VzdGFpbmluZyBsaXF1aWQgb2NlYW5zXG4gIHN0YXRlLnNjb3JlICs9IE1hdGgucm91bmQoc2ltRHQgKiAoc3RhdGUub2NlYW5QY3QgKiAwLjE0KSk7XG5cbiAgLy8gVGhlcm1hbCAmIG9jZWFuIHVwZGF0ZVxuICBhcHBseVRoZXJtYWxTdGVwKHN0YXRlLCBzaW1EdCwgY2FsbGJhY2tzKTtcblxuICAvLyBTb2xhciBFamVjdGlvbiAoQ01FKSBzcGF3bmluZyAmIHRyYXZlbFxuICBzdGF0ZS5jbWVTcGF3blRpbWVyIC09IHNpbUR0O1xuICBpZiAoc3RhdGUuY21lU3Bhd25UaW1lciA8PSAwICYmIHN0YXRlLmFnZUd5ciA+PSA0Ljc1KSB7XG4gICAgY29uc3QgaW50ZW5zaXR5ID0gMC44ICsgKHN0YXRlLmx1bWlub3NpdHkgLSAxLjApICogMC43O1xuICAgIHN0YXRlLmNtZXMucHVzaCh7XG4gICAgICBpZDogbmV4dEVudGl0eUlkKyssXG4gICAgICBwcm9ncmVzczogMC4wNSxcbiAgICAgIHNwZWVkOiAwLjE3ICsgTWF0aC5taW4oMC4wOCwgKHN0YXRlLmx1bWlub3NpdHkgLSAxLjApICogMC4wNSksXG4gICAgICBzdHJlbmd0aDogaW50ZW5zaXR5LFxuICAgICAgc3RhdGU6ICdpbmNvbWluZycsXG4gICAgICByZXNvbHZlZFRpbWVyOiAwXG4gICAgfSk7XG4gICAgLy8gTmV4dCBDTUUgaW50ZXJ2YWwgc2hvcnRlbnMgc2xpZ2h0bHkgYXMgc3RhciBhZ2VzXG4gICAgc3RhdGUuY21lU3Bhd25UaW1lciA9IE1hdGgubWF4KDcuNSwgMTMuNSAtIChzdGF0ZS5hZ2VHeXIgLSBNSU5fQUdFX0dZUikgKiAwLjkpO1xuICAgIGNhbGxiYWNrcy5vbkNtZVNwYXduPy4oKTtcbiAgICBzZXRBbGVydChzdGF0ZSwgJ1NvbGFyIEVqZWN0aW9uIGluY29taW5nISBUcmlnZ2VyIFJlc29uYW50IEZsYXNoIFtTcGFjZV0gYXMgaXQgbmVhcnMhJywgJ3dhcm5pbmcnLCAzLjQpO1xuICAgIHRyaWdnZXJDb25jZXB0T25jZShzdGF0ZSwgJ3NvbGFyX2VqZWN0aW9uJywgY2FsbGJhY2tzKTtcbiAgfVxuXG4gIGZvciAobGV0IGkgPSBzdGF0ZS5jbWVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgY29uc3QgY21lID0gc3RhdGUuY21lc1tpXTtcbiAgICBpZiAoY21lLnN0YXRlID09PSAnaW5jb21pbmcnKSB7XG4gICAgICBjbWUucHJvZ3Jlc3MgKz0gY21lLnNwZWVkICogc2ltRHQ7XG5cbiAgICAgIC8vIEFjdGl2ZSByZXNvbmFudCBzaG9ja3dhdmUgZGVmbGVjdHMgaW5jb21pbmcgQ01FcyBpbiByYW5nZVxuICAgICAgaWYgKHN0YXRlLnJlc29uYW50QWN0aXZlVGltZXIgPiAwICYmIGNtZS5wcm9ncmVzcyA+PSAwLjQ1ICYmIGNtZS5wcm9ncmVzcyA8PSAxLjA2KSB7XG4gICAgICAgIGNtZS5zdGF0ZSA9ICdkZWZsZWN0ZWQnO1xuICAgICAgICBjbWUucmVzb2x2ZWRUaW1lciA9IDAuODU7XG4gICAgICAgIHN0YXRlLmNtZXNEZWZsZWN0ZWQgKz0gMTtcbiAgICAgICAgc3RhdGUuZW5lcmd5ID0gTWF0aC5taW4oc3RhdGUubWF4RW5lcmd5LCBzdGF0ZS5lbmVyZ3kgKyAxOCk7XG4gICAgICAgIHN0YXRlLnNjb3JlICs9IDI1MDtcbiAgICAgICAgY2FsbGJhY2tzLm9uQ21lRGVmbGVjdGVkPy4odHJ1ZSk7XG4gICAgICAgIHNldEFsZXJ0KHN0YXRlLCAnU29sYXIgRWplY3Rpb24gZGVmbGVjdGVkIGJ5IFJlc29uYW50IFNob2Nrd2F2ZSEgKzE4IEVuZXJneScsICdpbmZvJywgMi42KTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIC8vIEltcGFjdCB3aXRoIEtlcGxlci00NTJiIGF0IHByb2dyZXNzID49IDAuOTZcbiAgICAgIGlmIChjbWUucHJvZ3Jlc3MgPj0gMC45Nikge1xuICAgICAgICBpZiAoc3RhdGUubWFnbmV0aWNUaW1lciA+IDApIHtcbiAgICAgICAgICBjbWUuc3RhdGUgPSAnZGVmbGVjdGVkJztcbiAgICAgICAgICBjbWUucmVzb2x2ZWRUaW1lciA9IDAuNztcbiAgICAgICAgICBzdGF0ZS5jbWVzRGVmbGVjdGVkICs9IDE7XG4gICAgICAgICAgc3RhdGUub2NlYW5QY3QgPSBNYXRoLm1heCgwLCBzdGF0ZS5vY2VhblBjdCAtIDEuNCAqIGNtZS5zdHJlbmd0aCk7XG4gICAgICAgICAgc3RhdGUuc2NvcmUgKz0gMTEwO1xuICAgICAgICAgIGNhbGxiYWNrcy5vbkNtZURlZmxlY3RlZD8uKGZhbHNlKTtcbiAgICAgICAgICBzZXRBbGVydChzdGF0ZSwgJ01hZ25ldGljIFNoaWVsZCBhYnNvcmJlZCBtb3N0IG9mIHRoZSBTb2xhciBFamVjdGlvbiEnLCAnaW5mbycsIDIuNSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY21lLnN0YXRlID0gJ2ltcGFjdGVkJztcbiAgICAgICAgICBjbWUucmVzb2x2ZWRUaW1lciA9IDAuNztcbiAgICAgICAgICBzdGF0ZS5jbWVzSGl0ICs9IDE7XG4gICAgICAgICAgY29uc3Qgb2NlYW5EbWcgPSA2LjUgKiBjbWUuc3RyZW5ndGg7XG4gICAgICAgICAgc3RhdGUub2NlYW5QY3QgPSBNYXRoLm1heCgwLCBzdGF0ZS5vY2VhblBjdCAtIG9jZWFuRG1nKTtcbiAgICAgICAgICBzdGF0ZS5zdXJmYWNlVGVtcEsgPSBNYXRoLm1pbig0MzAsIHN0YXRlLnN1cmZhY2VUZW1wSyArIDguNSAqIGNtZS5zdHJlbmd0aCk7XG4gICAgICAgICAgc3RhdGUuc3VyZmFjZVRlbXBDID0gc3RhdGUuc3VyZmFjZVRlbXBLIC0gMjczLjE1O1xuICAgICAgICAgIGNhbGxiYWNrcy5vbkNtZUltcGFjdD8uKCk7XG4gICAgICAgICAgc2V0QWxlcnQoc3RhdGUsIGBTb2xhciBFamVjdGlvbiBzdHJpcHBlZCAke29jZWFuRG1nLnRvRml4ZWQoMSl9JSBvY2VhbiB3YXRlciEgVXNlIFJlc29uYW50IEZsYXNoIG5leHQgdGltZS5gLCAnd2FybmluZycsIDMuNCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgY21lLnJlc29sdmVkVGltZXIgLT0gZHQ7XG4gICAgICBpZiAoY21lLnJlc29sdmVkVGltZXIgPD0gMCkge1xuICAgICAgICBzdGF0ZS5jbWVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjaGVja01pbGVzdG9uZXNBbmRDb25jZXB0cyhzdGF0ZSwgY2FsbGJhY2tzKTtcbiAgY2hlY2tXaW5Mb3NzKHN0YXRlLCBjYWxsYmFja3MpO1xufVxuIiwgImltcG9ydCB0eXBlIHsgQ29uY2VwdENhcmQsIFR1dG9yaWFsU3RlcCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAgYmFkZ2U6ICdTdGVwIDEgb2YgNCBcdTAwQjcgTWlzc2lvbiBCcmllZmluZycsXG4gICAgdGl0bGU6ICdXZWxjb21lIHRvIEtlcGxlci00NTJiIScsXG4gICAgYm9keTpcbiAgICAgICdZb3UgYXJlIGEgU3RlbGxhci1DbGltYXRlIEZ1dHVyaXN0IG9ic2VydmluZyBLZXBsZXItNDUyYlx1MjAxNGEgcm9ja3kgb2NlYW4gd29ybGQgb3JiaXRpbmcgYSBTdW4tbGlrZSBzdGFyIHRoYXQgaXMgMS41IGJpbGxpb24geWVhcnMgb2xkZXIgdGhhbiBvdXIgU3VuLiBXYXRjaCB0aGUgZ2xvd2luZyByaW5ncyBhcm91bmQgdGhlIHN0YXI6IHRoZSBncmVlbiBiYW5kIGlzIHRoZSBIYWJpdGFibGUgWm9uZSB3aGVyZSBsaXF1aWQgb2NlYW5zIGNhbiBzdXJ2aXZlLicsXG4gICAgdGlwOiAnQXMgdGhlIHN0YXIgYWdlcyBmcm9tIDQuNSB0byAxMC4wIGJpbGxpb24geWVhcnMgKEd5ciksIGl0IHN0ZWFkaWx5IGdyb3dzIGJyaWdodGVyIGFuZCBwdXNoZXMgdGhlIEhhYml0YWJsZSBab25lIG91dHdhcmQhJ1xuICB9LFxuICB7XG4gICAgYmFkZ2U6ICdTdGVwIDIgb2YgNCBcdTAwQjcgQmFsYW5jZSBTY2FsZSBGdWxjcnVtJyxcbiAgICB0aXRsZTogJ0JhbGFuY2UgSGVhdCBBZ2FpbnN0IENvb2xpbmcnLFxuICAgIGJvZHk6XG4gICAgICAnTG9vayBhdCB0aGUgVGhlcm1hbCBCYWxhbmNlIGJhciBhdCB0aGUgdG9wIG9mIHlvdXIgc2NyZWVuLiBJdCB3b3JrcyBsaWtlIGEgYmFsYW5jZSBzY2FsZTogSW5jb21pbmcgU3RlbGxhciBIZWF0IHB1bGxzIGxlZnQsIHdoaWxlIFBsYW5ldGFyeSBDb29saW5nIHB1bGxzIHJpZ2h0LiBJZiBoZWF0IHRpcHMgdG9vIGZhciBsZWZ0LCB0ZW1wZXJhdHVyZXMgcmlzZSBwYXN0IDY3IFx1MDBCMEMgYW5kIG9jZWFucyBlbnRlciBhIE1vaXN0IEdyZWVuaG91c2UgcGhhc2UhJyxcbiAgICB0aXA6ICdLZWVwIHRoZSBnb2xkZW4gbWFya2VyIG5lYXIgdGhlIGNlbnRlciBvciB0b3dhcmQgQ29vbGluZyB0byBwcm90ZWN0IGxpcXVpZCB3YXRlci4nXG4gIH0sXG4gIHtcbiAgICBiYWRnZTogJ1N0ZXAgMyBvZiA0IFx1MDBCNyBDbGltYXRlIENvbnRyb2xzICYgUmFkaWF0b3JzJyxcbiAgICBib2R5OlxuICAgICAgJ1VzZSB0aGUgQWxiZWRvIFJlZmxlY3RvcnMgc2xpZGVyIHRvIGJvdW5jZSBleHRyYSBzdW5saWdodCBiYWNrIGludG8gc3BhY2UsIGFuZCB0aGUgVmFwb3IgUmV0ZW50aW9uIHNsaWRlciB0byB0dW5lIGhvdyBtdWNoIGhlYXQgdGhlIGF0bW9zcGhlcmUgdHJhcHMuIFNwZW5kIEVuZXJneSB0byBkZXBsb3kgVGhlcm1hbCBSYWRpYXRvcnNcdTIwMTRvcmJpdGFsIHNhdGVsbGl0ZXMgdGhhdCBzaGVkIGV4Y2VzcyBoZWF0IGludG8gZGVlcCBzcGFjZS4nLFxuICAgIHRpdGxlOiAnVHVuZSBDbGltYXRlICYgRGVwbG95IFJhZGlhdG9ycycsXG4gICAgdGlwOiAnWW91IGNhbiBhZHZhbmNlIHRpbWUgc21vb3RobHkgKDFcdTAwRDcgb3IgMlx1MDBENyksIHBhdXNlIHRvIHRoaW5rLCBvciBjbGljayBcIiswLjI1IEd5clwiIHRvIHN0ZXAgZm9yd2FyZCBlcG9jaCBieSBlcG9jaC4nXG4gIH0sXG4gIHtcbiAgICBiYWRnZTogJ1N0ZXAgNCBvZiA0IFx1MDBCNyBBY3RpdmUgUGxhbmV0YXJ5IFNoaWVsZHMnLFxuICAgIHRpdGxlOiAnRGVmbGVjdCBTb2xhciBFamVjdGlvbnMhJyxcbiAgICBib2R5OlxuICAgICAgJ09sZGVyIHN0YXJzIHN0aWxsIHVubGVhc2ggYnVyc3RzIG9mIGhvdCBwbGFzbWEgY2FsbGVkIFNvbGFyIEVqZWN0aW9ucy4gQWN0aXZhdGUgTWFnbmV0aWMgUHVsc2UgdG8gc3RyZW5ndGhlbiB0aGUgYmx1ZSBtYWduZXRvc3BoZXJlLCBhbmQgZmlyZSBhIFJlc29uYW50IEZsYXNoIChTcGFjZWJhciBvciBidXR0b24pIHJpZ2h0IGFzIGEgZmxhcmUgYXBwcm9hY2hlcyB0byByaXBwbGUgYSBnb2xkZW4gc2hvY2t3YXZlIHRoYXQgZGVmbGVjdHMgaXQhJyxcbiAgICB0aXA6ICdHdWlkZSBLZXBsZXItNDUyYlx1MjAxOXMgb2NlYW5zIHNhZmVseSB0byAxMC4wIEd5ciB0byBjb21wbGV0ZSB0aGUgc2ltdWxhdGlvbiEnXG4gIH1cbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUX0NBUkRTOiBSZWNvcmQ8c3RyaW5nLCBDb25jZXB0Q2FyZD4gPSB7XG4gIGx1bWlub3NpdHk6IHtcbiAgICBpZDogJ2x1bWlub3NpdHknLFxuICAgIGJhZGdlOiAnU3RlbGxhciBQaHlzaWNzIFx1MDBCNyA2LjAgR3lyIE1pbGVzdG9uZScsXG4gICAgdGl0bGU6ICdMdW1pbm9zaXR5ICYgSGVsaXVtIEFzaCcsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0x1bWlub3NpdHkgaXMgdGhlIHRvdGFsIGFtb3VudCBvZiBsaWdodCBhbmQgaGVhdCBlbmVyZ3kgYSBzdGFyIHJhZGlhdGVzIGV2ZXJ5IHNlY29uZC4nLFxuICAgIGhvd0l0V29ya3M6XG4gICAgICAnQXMgYSBTdW4tbGlrZSBzdGFyIGZ1c2VzIGh5ZHJvZ2VuIGludG8gaGVsaXVtLCBkZW5zZSBcImhlbGl1bSBhc2hcIiBwYWNrcyBpbnRvIGl0cyBjb3JlLiBUaGF0IHNxdWVlemVzIHRoZSBjb3JlIGhvdHRlciwgbWFraW5nIHRoZSBzdGFyIHNsb3dseSBicmlnaHRlbiBieSBhYm91dCAxMCUgZXZlcnkgYmlsbGlvbiB5ZWFycy4gQXQgNi4wIEd5clx1MjAxNEtlcGxlci00NTJiXHUyMDE5cyByZWFsIGFnZSB0b2RheVx1MjAxNHRoZSBzdGFyIGlzIGFscmVhZHkgMjAlIGJyaWdodGVyIHRoYW4gb3VyIFN1biEnLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnU3R1ZHlpbmcgS2VwbGVyLTQ1MmIgZ2l2ZXMgYXN0cm9ub21lcnMgYSByZWFsIGNvc21pYyBwcmV2aWV3IG9mIHdoYXQgRWFydGggd2lsbCBleHBlcmllbmNlIHJvdWdobHkgMS41IGJpbGxpb24geWVhcnMgZnJvbSBub3cuJ1xuICB9LFxuICBoYWJpdGFibGVfem9uZToge1xuICAgIGlkOiAnaGFiaXRhYmxlX3pvbmUnLFxuICAgIGJhZGdlOiAnUGxhbmV0YXJ5IFNjaWVuY2UgXHUwMEI3IFNoaWZ0aW5nIFJpbmdzJyxcbiAgICB0aXRsZTogJ1RoZSBPdXR3YXJkLU1hcmNoaW5nIEhhYml0YWJsZSBab25lJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnVGhlIEhhYml0YWJsZSBab25lIChvciBcIkdvbGRpbG9ja3MgWm9uZVwiKSBpcyB0aGUgcmluZy1zaGFwZWQgcmVnaW9uIGFyb3VuZCBhIHN0YXIgd2hlcmUgdGVtcGVyYXR1cmVzIGFsbG93IGxpcXVpZCB3YXRlciBvbiBhIHBsYW5ldFx1MjAxOXMgc3VyZmFjZS4nLFxuICAgIGhvd0l0V29ya3M6XG4gICAgICAnQmVjYXVzZSBhIGJyaWdodGVuaW5nIHN0YXIgcG91cnMgb3V0IG1vcmUgaGVhdCBvdmVyIHRpbWUsIHRoZSBIYWJpdGFibGUgWm9uZSBkb2VzIG5vdCBzdGF5IGluIG9uZSBwbGFjZVx1MjAxNGl0IHNsb3dseSBtYXJjaGVzIG91dHdhcmQhIEEgcGxhbmV0IHRoYXQgc3RhcnRzIGNvbWZvcnRhYmx5IGluc2lkZSB0aGUgZ3JlZW4gem9uZSBldmVudHVhbGx5IGZpbmRzIGl0c2VsZiBuZWFyIHRoZSBob3QgaW5uZXIgZWRnZS4nLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnU3BhY2UgdGVsZXNjb3BlcyBsaWtlIEtlcGxlciBhbmQgVEVTUyBtZWFzdXJlIHN0YXIgYnJpZ2h0bmVzcyBhbmQgb3JiaXRhbCBkaXN0YW5jZSB0byBtYXAgSGFiaXRhYmxlIFpvbmVzIGFyb3VuZCB0aG91c2FuZHMgb2YgZGlzdGFudCBzdGFycy4nXG4gIH0sXG4gIHNvbGFyX2VqZWN0aW9uOiB7XG4gICAgaWQ6ICdzb2xhcl9lamVjdGlvbicsXG4gICAgYmFkZ2U6ICdTcGFjZSBXZWF0aGVyIFx1MDBCNyBJbmNvbWluZyBQbGFzbWEnLFxuICAgIHRpdGxlOiAnU29sYXIgRWplY3Rpb24gKENNRSknLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdBIFNvbGFyIEVqZWN0aW9uIChDb3JvbmFsIE1hc3MgRWplY3Rpb24pIGlzIGEgaHVnZSB3YXZlIG9mIG1hZ25ldGl6ZWQgaG90IGdhcyBibGFzdGVkIG9mZiBhIHN0YXJcdTIwMTlzIHN1cmZhY2UuJyxcbiAgICBob3dJdFdvcmtzOlxuICAgICAgJ1doZW4gYSBTb2xhciBFamVjdGlvbiBzbGFtcyBpbnRvIGFuIHVucHJvdGVjdGVkIHBsYW5ldCwgaXQgaGVhdHMgdGhlIHVwcGVyIGF0bW9zcGhlcmUgYW5kIHN0cmlwcyBhd2F5IGxpZ2h0IGh5ZHJvZ2VuIGF0b21zIGZyb20gd2F0ZXIgdmFwb3IuIFRyaWdnZXIgYSBSZXNvbmFudCBGbGFzaCB3aGVuIHRoZSB3YXZlIG5lYXJzIEtlcGxlci00NTJiXHUyMDE0b3IgcmFpc2UgeW91ciBNYWduZXRpYyBQdWxzZVx1MjAxNHRvIGRlZmxlY3QgdGhlIGJsYXN0IScsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdFYXJ0aFx1MjAxOXMgbWFnbmV0aWMgZmllbGQgZGVmbGVjdHMgbW9zdCBzb2xhciBzdG9ybXMsIGNyZWF0aW5nIGNvbG9yZnVsIGF1cm9yYXMgbmVhciB0aGUgcG9sZXMgd2hpbGUgcHJvdGVjdGluZyBvdXIgYXRtb3NwaGVyZSBhbmQgc2F0ZWxsaXRlcy4nXG4gIH0sXG4gIG1vaXN0X2dyZWVuaG91c2U6IHtcbiAgICBpZDogJ21vaXN0X2dyZWVuaG91c2UnLFxuICAgIGJhZGdlOiAnQ2xpbWF0ZSBUaHJlc2hvbGQgXHUwMEI3IEFtYmVyIFpvbmUnLFxuICAgIHRpdGxlOiAnTW9pc3QgR3JlZW5ob3VzZSBQaGFzZScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0EgTW9pc3QgR3JlZW5ob3VzZSBoYXBwZW5zIHdoZW4gd2FybSBvY2VhbnMgZXZhcG9yYXRlIHNvIG11Y2ggd2F0ZXIgdmFwb3IgdGhhdCBtb2lzdHVyZSBjbGltYnMgaGlnaCBpbnRvIHRoZSB1cHBlciBhdG1vc3BoZXJlLicsXG4gICAgaG93SXRXb3JrczpcbiAgICAgICdXYXRlciB2YXBvciBpcyBhIHN0cm9uZyBncmVlbmhvdXNlIGdhc1x1MjAxNGl0IHRyYXBzIGV2ZW4gbW9yZSBoZWF0ISBPbmNlIHN1cmZhY2UgdGVtcGVyYXR1cmVzIGNsaW1iIHBhc3QgfjYwXHUyMDEzNjcgXHUwMEIwQywgc3VubGlnaHQgc3BsaXRzIGhpZ2gtYWx0aXR1ZGUgd2F0ZXIgbW9sZWN1bGVzIGFuZCBoeWRyb2dlbiBlc2NhcGVzIHRvIHNwYWNlLiBJbmNyZWFzZSBBbGJlZG8gUmVmbGVjdG9ycyBhbmQgZGVwbG95IFRoZXJtYWwgUmFkaWF0b3JzIHRvIGNvb2wgdGhlIHBsYW5ldCBkb3duIScsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdDbGltYXRlIHNjaWVudGlzdHMgbW9kZWwgd2F0ZXItdmFwb3IgZmVlZGJhY2sgb24gRWFydGggYW5kIGV4b3BsYW5ldHMgdXNpbmcgdGhlIHNhbWUgZW5lcmd5LWJhbGFuY2UgZXF1YXRpb25zIHlvdSBhcmUgbWFuYWdpbmcgaGVyZS4nXG4gIH0sXG4gIHJhZGlhdG9yczoge1xuICAgIGlkOiAncmFkaWF0b3JzJyxcbiAgICBiYWRnZTogJ0NsaW1hdGUgRW5naW5lZXJpbmcgXHUwMEI3IENvb2xpbmcgTmV0d29yaycsXG4gICAgdGl0bGU6ICdPcmJpdGFsIFRoZXJtYWwgUmFkaWF0b3JzJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnVGhlcm1hbCBSYWRpYXRvcnMgYXJlIHNwYWNlY3JhZnQgcGFuZWxzIHRoYXQgZ2xvdyB3aXRoIGluZnJhcmVkIGhlYXQgdG8gZHVtcCB1bndhbnRlZCB3YXJtdGggaW50byBjb2xkIGRlZXAgc3BhY2UuJyxcbiAgICBob3dJdFdvcmtzOlxuICAgICAgJ1NwYWNlIGlzIGEgdmFjdXVtLCBzbyBoZWF0IGNhbm5vdCBibG93IGF3YXkgaW4gdGhlIHdpbmRcdTIwMTRpdCBtdXN0IGJlIHJhZGlhdGVkIGF3YXkgYXMgaW5mcmFyZWQgbGlnaHQuIERlcGxveWluZyBtb3JlIHJhZGlhdG9yIHNhdGVsbGl0ZXMgYXJvdW5kIEtlcGxlci00NTJiIHRpcHMgeW91ciBUaGVybWFsIEJhbGFuY2UgU2NhbGUgdG93YXJkIENvb2xpbmcsIGJ1eWluZyBwcmVjaW91cyBiaWxsaW9ucyBvZiB5ZWFycyBmb3IgdGhlIG9jZWFucy4nLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnUmVhbCBzcGFjZWNyYWZ0XHUyMDE0aW5jbHVkaW5nIHRoZSBJbnRlcm5hdGlvbmFsIFNwYWNlIFN0YXRpb25cdTIwMTR1c2UgbGFyZ2Ugd2hpdGUgYW5kIGdvbGQgcmFkaWF0b3IgcGFuZWxzIHRvIHN0YXkgY29vbCBpbiBkaXJlY3Qgc3VubGlnaHQuJ1xuICB9LFxuICBhbGJlZG86IHtcbiAgICBpZDogJ2FsYmVkbycsXG4gICAgYmFkZ2U6ICdFbmVyZ3kgQmFsYW5jZSBcdTAwQjcgUmVmbGVjdGl2aXR5JyxcbiAgICB0aXRsZTogJ1BsYW5ldGFyeSBBbGJlZG8nLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdBbGJlZG8gbWVhc3VyZXMgaG93IG11Y2ggaW5jb21pbmcgc3RhcmxpZ2h0IGEgcGxhbmV0IHJlZmxlY3RzIGJhY2sgaW50byBzcGFjZSBpbnN0ZWFkIG9mIGFic29yYmluZyBhcyBoZWF0LicsXG4gICAgaG93SXRXb3JrczpcbiAgICAgICdCcmlnaHQgd2hpdGUgY2xvdWRzLCBzZWEgaWNlLCBhbmQgb3JiaXRhbCBzdW5zaGFkZXMgaGF2ZSBoaWdoIGFsYmVkbyAocmVmbGVjdGluZyBoZWF0IGF3YXkpLiBEYXJrIG9jZWFucyBoYXZlIGxvdyBhbGJlZG8gKGFic29yYmluZyBoZWF0KS4gUmFpc2luZyBBbGJlZG8gaGVscHMgY291bnRlciBhIGJyaWdodGVuaW5nIHN0YXJcdTIwMTRqdXN0IHdhdGNoIG91dCBub3QgdG8gb3Zlci1jb29sIHRoZSBwbGFuZXQgaW4gZWFybHkgZXBvY2hzIScsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdFYXJ0aCByZWZsZWN0cyBhYm91dCAzMCUgb2Ygc3VubGlnaHQgdG9kYXkuIFNhdGVsbGl0ZXMgbWVhc3VyZSBFYXJ0aFx1MjAxOXMgYWxiZWRvIGV2ZXJ5IGRheSB0byB0cmFjayBjbG91ZHMsIHNub3cgY292ZXIsIGFuZCBnbG9iYWwgZW5lcmd5IGJhbGFuY2UuJ1xuICB9XG59O1xuXG5leHBvcnQgY29uc3QgR0xPU1NBUllfTElTVDogQ29uY2VwdENhcmRbXSA9IFtcbiAgQ09OQ0VQVF9DQVJEUy5oYWJpdGFibGVfem9uZSxcbiAgQ09OQ0VQVF9DQVJEUy5sdW1pbm9zaXR5LFxuICBDT05DRVBUX0NBUkRTLm1vaXN0X2dyZWVuaG91c2UsXG4gIENPTkNFUFRfQ0FSRFMuYWxiZWRvLFxuICBDT05DRVBUX0NBUkRTLnJhZGlhdG9ycyxcbiAgQ09OQ0VQVF9DQVJEUy5zb2xhcl9lamVjdGlvblxuXTtcbiIsICJpbXBvcnQgeyBDT05DRVBUX0NBUkRTLCBHTE9TU0FSWV9MSVNULCBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4vZWR1Y2F0aW9uJztcbmltcG9ydCB7IFJBRElBVE9SX0NPU1QsIE1BR05FVElDX0NPU1QgfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBDbGltYXRlU3RhdGUsIFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVUlBY3Rpb25zIHtcbiAgb25TdGFydEdhbWU6ICgpID0+IHZvaWQ7XG4gIG9uUmVzdGFydEdhbWU6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlUGF1c2U6ICgpID0+IHZvaWQ7XG4gIG9uU2V0U3BlZWQ6IChzcGVlZDogMSB8IDIpID0+IHZvaWQ7XG4gIG9uU3RlcEVwb2NoOiAoKSA9PiB2b2lkO1xuICBvbkFsYmVkb0NoYW5nZTogKHZhbDogbnVtYmVyKSA9PiB2b2lkO1xuICBvblJldGVudGlvbkNoYW5nZTogKHZhbDogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkRlcGxveVJhZGlhdG9yOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU92ZXJkcml2ZTogKCkgPT4gdm9pZDtcbiAgb25NYWduZXRpY1B1bHNlOiAoKSA9PiB2b2lkO1xuICBvblJlc29uYW50Rmxhc2g6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYm9vbGVhbjtcbiAgb25Nb2RhbFN0YXRlQ2hhbmdlOiAob3BlbjogYm9vbGVhbikgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIEhvcml6b25VSSB7XG4gIHByaXZhdGUgYWN0aW9uczogVUlBY3Rpb25zO1xuXG4gIHByaXZhdGUgdGl0bGVTY3JlZW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtc2NyZWVuJykhO1xuICBwcml2YXRlIHRpdGxlQmVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1iZXN0LXJlY29yZCcpITtcbiAgcHJpdmF0ZSB1aUxheWVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLWxheWVyJykhO1xuICBwcml2YXRlIG1vZGFsQmFja2Ryb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZWR1LW1vZGFsLWJhY2tkcm9wJykhO1xuICBwcml2YXRlIG1vZGFsQ2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlZHUtbW9kYWwtY2FyZCcpITtcblxuICBwcml2YXRlIGh1ZEFnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYWdlJykhO1xuICBwcml2YXRlIGh1ZEx1bSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbHVtJykhO1xuICBwcml2YXRlIGh1ZFRlbXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRlbXAnKSE7XG4gIHByaXZhdGUgaHVkRW5lcmd5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1lbmVyZ3knKSE7XG4gIHByaXZhdGUgaHVkQmFsYW5jZUxhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1iYWxhbmNlLWxhYmVsJykhO1xuICBwcml2YXRlIGh1ZEZ1bGNydW1NYXJrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWZ1bGNydW0tbWFya2VyJykhO1xuICBwcml2YXRlIGh1ZE9jZWFuVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1vY2Vhbi12YWwnKSE7XG4gIHByaXZhdGUgaHVkT2NlYW5GaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1vY2Vhbi1maWxsJykhO1xuICBwcml2YXRlIGFsZXJ0QmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FsZXJ0LWJhbm5lcicpITtcblxuICBwcml2YXRlIGJ0blBhdXNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wYXVzZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blNwZWVkMSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3BlZWQtMXgnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TcGVlZDIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNwZWVkLTJ4JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3RlcEVwb2NoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGVwLWVwb2NoJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgc2xpZGVyQWxiZWRvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1hbGJlZG8nKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIGxibEFsYmVkbyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYmwtYWxiZWRvJykhO1xuICBwcml2YXRlIHNsaWRlclJldGVudGlvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItcmV0ZW50aW9uJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBsYmxSZXRlbnRpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGJsLXJldGVudGlvbicpITtcblxuICBwcml2YXRlIGJ0blJhZGlhdG9yID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yYWRpYXRvcicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGxibFJhZGlhdG9yID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xibC1yYWRpYXRvcicpITtcbiAgcHJpdmF0ZSBzdWJSYWRpYXRvciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdWItcmFkaWF0b3InKSE7XG4gIHByaXZhdGUgYnRuT3ZlcmRyaXZlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1vdmVyZHJpdmUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBzdWJPdmVyZHJpdmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3ViLW92ZXJkcml2ZScpITtcbiAgcHJpdmF0ZSBidG5NYWdQdWxzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbWFnLXB1bHNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgc3ViTWFnUHVsc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3ViLW1hZy1wdWxzZScpITtcbiAgcHJpdmF0ZSBidG5SZXNvbmFudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzb25hbnQtZmxhc2gnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBzdWJSZXNvbmFudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdWItcmVzb25hbnQtZmxhc2gnKSE7XG5cbiAgcHJpdmF0ZSBtb2RhbE9wZW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSB0dXRvcmlhbEluZGV4ID0gMDtcblxuICBjb25zdHJ1Y3RvcihhY3Rpb25zOiBVSUFjdGlvbnMpIHtcbiAgICB0aGlzLmFjdGlvbnMgPSBhY3Rpb25zO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtZ2FtZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYWN0aW9ucy5vblN0YXJ0R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10aXRsZS1nbG9zc2FyeScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMub3Blbkdsb3NzYXJ5KCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5vcGVuR2xvc3NhcnkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hY3Rpb25zLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTXV0ZWQnIDogJ1NvdW5kJztcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUGF1c2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFjdGlvbnMub25Ub2dnbGVQYXVzZSgpKTtcbiAgICB0aGlzLmJ0blNwZWVkMS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWN0aW9ucy5vblNldFNwZWVkKDEpKTtcbiAgICB0aGlzLmJ0blNwZWVkMi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWN0aW9ucy5vblNldFNwZWVkKDIpKTtcbiAgICB0aGlzLmJ0blN0ZXBFcG9jaC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWN0aW9ucy5vblN0ZXBFcG9jaCgpKTtcblxuICAgIHRoaXMuc2xpZGVyQWxiZWRvLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgY29uc3QgdmFsID0gTnVtYmVyKHRoaXMuc2xpZGVyQWxiZWRvLnZhbHVlKTtcbiAgICAgIHRoaXMubGJsQWxiZWRvLnRleHRDb250ZW50ID0gYCR7dmFsfSVgO1xuICAgICAgdGhpcy5hY3Rpb25zLm9uQWxiZWRvQ2hhbmdlKHZhbCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNsaWRlclJldGVudGlvbi5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIGNvbnN0IHZhbCA9IE51bWJlcih0aGlzLnNsaWRlclJldGVudGlvbi52YWx1ZSk7XG4gICAgICB0aGlzLmxibFJldGVudGlvbi50ZXh0Q29udGVudCA9IGAke3ZhbH0lYDtcbiAgICAgIHRoaXMuYWN0aW9ucy5vblJldGVudGlvbkNoYW5nZSh2YWwpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SYWRpYXRvci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWN0aW9ucy5vbkRlcGxveVJhZGlhdG9yKCkpO1xuICAgIHRoaXMuYnRuT3ZlcmRyaXZlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hY3Rpb25zLm9uVG9nZ2xlT3ZlcmRyaXZlKCkpO1xuICAgIHRoaXMuYnRuTWFnUHVsc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFjdGlvbnMub25NYWduZXRpY1B1bHNlKCkpO1xuICAgIHRoaXMuYnRuUmVzb25hbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFjdGlvbnMub25SZXNvbmFudEZsYXNoKCkpO1xuICB9XG5cbiAgcHVibGljIHNldFNhdmVkUmVjb3JkKHNhdmU6IFNhdmVEYXRhKTogdm9pZCB7XG4gICAgaWYgKHNhdmUuYmVzdFNjb3JlID4gMCkge1xuICAgICAgdGhpcy50aXRsZUJlc3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnRpdGxlQmVzdC50ZXh0Q29udGVudCA9IGBCZXN0IFJ1bjogJHtzYXZlLmJlc3RBZ2VHeXIudG9GaXhlZCgyKX0gR3lyIFx1MDBCNyAke01hdGgucm91bmQoc2F2ZS5iZXN0T2NlYW5QY3QpfSUgT2NlYW4gU2F2ZWQgXHUwMEI3IFNjb3JlICR7c2F2ZS5iZXN0U2NvcmV9YDtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWRMYWJlbChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ011dGVkJyA6ICdTb3VuZCc7XG4gIH1cblxuICBwdWJsaWMgc2hvd1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVTY3JlZW4uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy51aUxheWVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICB9XG5cbiAgcHVibGljIHNob3dQbGF5aW5nKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVTY3JlZW4uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy51aUxheWVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIGlzTW9kYWxPcGVuKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1vZGFsT3BlbjtcbiAgfVxuXG4gIHB1YmxpYyBjbG9zZU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuYWN0aW9ucy5vbk1vZGFsU3RhdGVDaGFuZ2UoZmFsc2UpO1xuICB9XG5cbiAgcHVibGljIG9wZW5UdXRvcmlhbChzdGVwSW5kZXggPSAwKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbEluZGV4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSwgc3RlcEluZGV4KSk7XG4gICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3RoaXMudHV0b3JpYWxJbmRleF07XG4gICAgY29uc3QgaXNMYXN0ID0gdGhpcy50dXRvcmlhbEluZGV4ID09PSBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxO1xuXG4gICAgdGhpcy5tb2RhbENhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImVkdS1oZWFkZXJcIj5cbiAgICAgICAgPGltZyBjbGFzcz1cImVkdS1wb3J0cmFpdFwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL2Z1dHVyaXN0X2d1aWRlLnBuZ1wiIGFsdD1cIlN0ZWxsYXItQ2xpbWF0ZSBGdXR1cmlzdCBHdWlkZVwiIC8+XG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImVkdS1iYWRnZVwiPiR7c3RlcC5iYWRnZX08L2Rpdj5cbiAgICAgICAgICA8aDIgY2xhc3M9XCJlZHUtdGl0bGVcIj4ke3N0ZXAudGl0bGV9PC9oMj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxwIGNsYXNzPVwiZWR1LWJvZHlcIj4ke3N0ZXAuYm9keX08L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwiZWR1LWNhbGxvdXRcIj48c3Ryb25nPlNjaWVuY2UgVGlwOjwvc3Ryb25nPiAke3N0ZXAudGlwfTwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImVkdS1mb290ZXJcIj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJlZHUtc3RlcC1sYWJlbFwiPkludGVyYWN0aXZlIE9uYm9hcmRpbmcgKCR7dGhpcy50dXRvcmlhbEluZGV4ICsgMX0vJHtUVVRPUklBTF9TVEVQUy5sZW5ndGh9KTwvc3Bhbj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImVkdS1idG4tcm93XCI+XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cInR1dC1za2lwXCIgY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCIgdHlwZT1cImJ1dHRvblwiPlNraXAgVHV0b3JpYWw8L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIGlkPVwidHV0LW5leHRcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiIHN0eWxlPVwicGFkZGluZzoxMHB4IDIwcHg7Zm9udC1zaXplOjE1cHg7XCI+XG4gICAgICAgICAgICAke2lzTGFzdCA/ICdCZWdpbiBNaXNzaW9uJyA6ICdOZXh0IFx1MjE5Mid9XG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMubW9kYWxPcGVuID0gdHJ1ZTtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5hY3Rpb25zLm9uTW9kYWxTdGF0ZUNoYW5nZSh0cnVlKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtc2tpcCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2xvc2VNb2RhbCgpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LW5leHQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAoaXNMYXN0KSB7XG4gICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5vcGVuVHV0b3JpYWwodGhpcy50dXRvcmlhbEluZGV4ICsgMSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgb3BlbkNvbmNlcHQoY29uY2VwdElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBjYXJkID0gQ09OQ0VQVF9DQVJEU1tjb25jZXB0SWRdO1xuICAgIGlmICghY2FyZCkgcmV0dXJuO1xuXG4gICAgdGhpcy5tb2RhbENhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImVkdS1oZWFkZXJcIj5cbiAgICAgICAgPGltZyBjbGFzcz1cImVkdS1wb3J0cmFpdFwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL2Z1dHVyaXN0X2d1aWRlLnBuZ1wiIGFsdD1cIlN0ZWxsYXItQ2xpbWF0ZSBGdXR1cmlzdCBHdWlkZVwiIC8+XG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImVkdS1iYWRnZVwiPiR7Y2FyZC5iYWRnZX08L2Rpdj5cbiAgICAgICAgICA8aDIgY2xhc3M9XCJlZHUtdGl0bGVcIj4ke2NhcmQudGl0bGV9PC9oMj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxwIGNsYXNzPVwiZWR1LWJvZHlcIj48c3Ryb25nPlBsYWluIERlZmluaXRpb246PC9zdHJvbmc+ICR7Y2FyZC5wbGFpbkRlZmluaXRpb259PC9wPlxuICAgICAgPHAgY2xhc3M9XCJlZHUtYm9keVwiPiR7Y2FyZC5ob3dJdFdvcmtzfTwvcD5cbiAgICAgIDxkaXYgY2xhc3M9XCJlZHUtY2FsbG91dFwiPjxzdHJvbmc+UmVhbC1Xb3JsZCBDb25uZWN0aW9uOjwvc3Ryb25nPiAke2NhcmQucmVhbFdvcmxkQ29ubmVjdGlvbn08L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJlZHUtZm9vdGVyXCI+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiZWR1LXN0ZXAtbGFiZWxcIj5TaW11bGF0aW9uIHBhdXNlZCB3aGlsZSByZWFkaW5nPC9zcGFuPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZWR1LWJ0bi1yb3dcIj5cbiAgICAgICAgICA8YnV0dG9uIGlkPVwiY29uY2VwdC1jbG9zZVwiIGNsYXNzPVwiYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCIgc3R5bGU9XCJwYWRkaW5nOjEwcHggMjJweDtmb250LXNpemU6MTVweDtcIj5Hb3QgSXQhPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMubW9kYWxPcGVuID0gdHJ1ZTtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5hY3Rpb25zLm9uTW9kYWxTdGF0ZUNoYW5nZSh0cnVlKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWNsb3NlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jbG9zZU1vZGFsKCkpO1xuICB9XG5cbiAgcHVibGljIG9wZW5HbG9zc2FyeSgpOiB2b2lkIHtcbiAgICBjb25zdCBpdGVtc0h0bWwgPSBHTE9TU0FSWV9MSVNULm1hcChcbiAgICAgIChjKSA9PiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1pdGVtXCI+XG4gICAgICAgICAgPHN0cm9uZz4ke2MudGl0bGV9PC9zdHJvbmc+XG4gICAgICAgICAgPHA+JHtjLnBsYWluRGVmaW5pdGlvbn0gJHtjLnJlYWxXb3JsZENvbm5lY3Rpb259PC9wPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGBcbiAgICApLmpvaW4oJycpO1xuXG4gICAgdGhpcy5tb2RhbENhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImVkdS1oZWFkZXJcIj5cbiAgICAgICAgPGltZyBjbGFzcz1cImVkdS1wb3J0cmFpdFwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL2Z1dHVyaXN0X2d1aWRlLnBuZ1wiIGFsdD1cIlN0ZWxsYXItQ2xpbWF0ZSBGdXR1cmlzdCBHdWlkZVwiIC8+XG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImVkdS1iYWRnZVwiPktcdTIwMTMxMiBTY2llbmNlIFJlZmVyZW5jZTwvZGl2PlxuICAgICAgICAgIDxoMiBjbGFzcz1cImVkdS10aXRsZVwiPlN0ZWxsYXItQ2xpbWF0ZSBHbG9zc2FyeTwvaDI+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktbGlzdFwiPiR7aXRlbXNIdG1sfTwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImVkdS1mb290ZXJcIj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJlZHUtc3RlcC1sYWJlbFwiPlBsYWluLWxhbmd1YWdlIHRlcm1zIGZvciBzdHVkZW50cyAmYW1wOyBwYXJlbnRzPC9zcGFuPlxuICAgICAgICA8YnV0dG9uIGlkPVwiZ2xvc3NhcnktY2xvc2VcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgdHlwZT1cImJ1dHRvblwiIHN0eWxlPVwicGFkZGluZzoxMHB4IDIycHg7Zm9udC1zaXplOjE1cHg7XCI+Q2xvc2U8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLm1vZGFsT3BlbiA9IHRydWU7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuYWN0aW9ucy5vbk1vZGFsU3RhdGVDaGFuZ2UodHJ1ZSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktY2xvc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNsb3NlTW9kYWwoKSk7XG4gIH1cblxuICBwdWJsaWMgb3BlbkVuZFJlcG9ydChzdGF0ZTogQ2xpbWF0ZVN0YXRlLCB2aWN0b3J5OiBib29sZWFuLCBiZXN0U2NvcmU6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGdyYWRlID0gIXZpY3RvcnlcbiAgICAgID8gJ0V4cGVyaW1lbnQgQ29tcGxldGUnXG4gICAgICA6IHN0YXRlLm9jZWFuUGN0ID49IDgwXG4gICAgICA/ICdTIFx1MDBCNyBNYXN0ZXIgQ2xpbWF0ZSBGdXR1cmlzdCdcbiAgICAgIDogc3RhdGUub2NlYW5QY3QgPj0gNTVcbiAgICAgID8gJ0EgXHUwMEI3IEhvcml6b24gR3VhcmRpYW4nXG4gICAgICA6ICdCIFx1MDBCNyBPY2VhbiBQcmVzZXJ2ZXInO1xuXG4gICAgY29uc3Qgc3VtbWFyeSA9IHZpY3RvcnlcbiAgICAgID8gYEluY3JlZGlibGUgd29yayEgWW91IGd1aWRlZCBLZXBsZXItNDUyYiBhY3Jvc3MgNS41IGJpbGxpb24geWVhcnMgb2Ygc3RlbGxhciBicmlnaHRlbmluZyBhbGwgdGhlIHdheSB0byB0aGUgMTAuMCBHeXIgR29sZGVuIEhvcml6b24gd2l0aCAke01hdGgucm91bmQoc3RhdGUub2NlYW5QY3QpfSUgb2YgaXRzIHN1cmZhY2Ugb2NlYW5zIGludGFjdC5gXG4gICAgICA6IGBBdCAke3N0YXRlLmFnZUd5ci50b0ZpeGVkKDIpfSBHeXIsIEtlcGxlci00NTJiXHUyMDE5cyBvY2VhbnMgZXZhcG9yYXRlZCBpbnRvIGEgTW9pc3QgR3JlZW5ob3VzZSBydW5hd2F5LiBSYWlzaW5nIEFsYmVkbyBSZWZsZWN0b3JzIGVhcmxpZXIsIGRlcGxveWluZyBUaGVybWFsIFJhZGlhdG9ycywgYW5kIGRlZmxlY3RpbmcgU29sYXIgRWplY3Rpb25zIHdpdGggUmVzb25hbnQgRmxhc2hlcyB3aWxsIGhlbHAgb2NlYW5zIHN1cnZpdmUgbXVjaCBsb25nZXIhYDtcblxuICAgIHRoaXMubW9kYWxDYXJkLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJlZHUtaGVhZGVyXCI+XG4gICAgICAgIDxpbWcgY2xhc3M9XCJlZHUtcG9ydHJhaXRcIiBzcmM9XCJhc3NldHMvc3ByaXRlcy9mdXR1cmlzdF9ndWlkZS5wbmdcIiBhbHQ9XCJTdGVsbGFyLUNsaW1hdGUgRnV0dXJpc3QgR3VpZGVcIiAvPlxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJlZHUtYmFkZ2VcIj4ke3ZpY3RvcnkgPyAnMTAuMCBHeXIgR29sZGVuIEhvcml6b24gUmVhY2hlZCEnIDogJ09jZWFuIERlc2ljY2F0aW9uIFJlYWNoZWQnfTwvZGl2PlxuICAgICAgICAgIDxoMiBjbGFzcz1cImVkdS10aXRsZVwiPiR7Z3JhZGV9PC9oMj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxwIGNsYXNzPVwiZWR1LWJvZHlcIj4ke3N1bW1hcnl9PC9wPlxuICAgICAgPGRpdiBjbGFzcz1cInJlcG9ydC1ncmlkXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJyZXBvcnQtc3RhdFwiPjxzcGFuPkZpbmFsIFN0YXIgQWdlPC9zcGFuPjxzdHJvbmc+JHtzdGF0ZS5hZ2VHeXIudG9GaXhlZCgyKX0gR3lyPC9zdHJvbmc+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJyZXBvcnQtc3RhdFwiPjxzcGFuPk9jZWFuIFJlbWFpbmluZzwvc3Bhbj48c3Ryb25nPiR7TWF0aC5yb3VuZChzdGF0ZS5vY2VhblBjdCl9JTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LXN0YXRcIj48c3Bhbj5Tb2xhciBFamVjdGlvbnMgRGVmbGVjdGVkPC9zcGFuPjxzdHJvbmc+JHtzdGF0ZS5jbWVzRGVmbGVjdGVkfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwicmVwb3J0LXN0YXRcIj48c3Bhbj5NaXNzaW9uIFNjb3JlIChCZXN0OiAke2Jlc3RTY29yZX0pPC9zcGFuPjxzdHJvbmc+JHtzdGF0ZS5zY29yZX08L3N0cm9uZz48L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImVkdS1jYWxsb3V0XCI+XG4gICAgICAgIDxzdHJvbmc+V2hhdCBXZSBMZWFybmVkOjwvc3Ryb25nPiBFdmVuIHdpdGhvdXQgaHVtYW4gZ3JlZW5ob3VzZSBlbWlzc2lvbnMsIGV2ZXJ5IFN1bi1saWtlIHN0YXIgc2xvd2x5IGJyaWdodGVucyBvdmVyIGJpbGxpb25zIG9mIHllYXJzLiBVbmRlcnN0YW5kaW5nIGVuZXJneSBiYWxhbmNlXHUyMDE0aW5jb21pbmcgaGVhdCB2ZXJzdXMgcmVmbGVjdGlvbiBhbmQgY29vbGluZ1x1MjAxNGlzIHRoZSBrZXkgdG8gcGxhbmV0YXJ5IGhhYml0YWJpbGl0eSFcbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImVkdS1mb290ZXJcIj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJlZHUtc3RlcC1sYWJlbFwiPlBlYWsgVGVtcDogJHtNYXRoLnJvdW5kKHN0YXRlLnBlYWtUZW1wQyl9IFx1MDBCMEM8L3NwYW4+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJlZHUtYnRuLXJvd1wiPlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJlbmQtZ2xvc3NhcnlcIiBjbGFzcz1cImJ0bi1zZWNvbmRhcnlcIiB0eXBlPVwiYnV0dG9uXCI+UmV2aWV3IEdsb3NzYXJ5PC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvbiBpZD1cImVuZC1yZXN0YXJ0XCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiIHR5cGU9XCJidXR0b25cIiBzdHlsZT1cInBhZGRpbmc6MTBweCAyMnB4O2ZvbnQtc2l6ZToxNXB4O1wiPlBsYXkgQWdhaW48L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy5tb2RhbE9wZW4gPSB0cnVlO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmFjdGlvbnMub25Nb2RhbFN0YXRlQ2hhbmdlKHRydWUpO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1nbG9zc2FyeScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMub3Blbkdsb3NzYXJ5KCkpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtcmVzdGFydCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgdGhpcy5hY3Rpb25zLm9uUmVzdGFydEdhbWUoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzeW5jKHN0YXRlOiBDbGltYXRlU3RhdGUpOiB2b2lkIHtcbiAgICBpZiAoc3RhdGUuc2NyZWVuID09PSAndGl0bGUnKSByZXR1cm47XG5cbiAgICB0aGlzLmh1ZEFnZS50ZXh0Q29udGVudCA9IGAke3N0YXRlLmFnZUd5ci50b0ZpeGVkKDIpfSBHeXJgO1xuICAgIHRoaXMuaHVkTHVtLnRleHRDb250ZW50ID0gYCR7c3RhdGUubHVtaW5vc2l0eS50b0ZpeGVkKDIpfSBMXHUyNjA5YDtcbiAgICB0aGlzLmh1ZEVuZXJneS50ZXh0Q29udGVudCA9IGAke01hdGguZmxvb3Ioc3RhdGUuZW5lcmd5KX1gO1xuXG4gICAgY29uc3QgdGVtcEMgPSBNYXRoLnJvdW5kKHN0YXRlLnN1cmZhY2VUZW1wQyk7XG4gICAgdGhpcy5odWRUZW1wLnRleHRDb250ZW50ID0gYCR7dGVtcEN9IFx1MDBCMENgO1xuICAgIHRoaXMuaHVkVGVtcC5jbGFzc05hbWUgPVxuICAgICAgJ3N0YXQtdmFsdWUgJyArXG4gICAgICAodGVtcEMgPj0gODAgPyAnZGFuZ2VyJyA6IHRlbXBDID49IDUyID8gJ2FtYmVyJyA6IHRlbXBDIDwgLTUgPyAnY3lhbicgOiAnZW1lcmFsZCcpO1xuXG4gICAgLy8gQmFsYW5jZSBTY2FsZSBGdWxjcnVtIG1hcmtlcjogbGVmdCA9IEhlYXQgKCtiYWxhbmNlRGVsdGEpLCByaWdodCA9IENvb2xpbmcgKC1iYWxhbmNlRGVsdGEpXG4gICAgY29uc3Qgbm9ybSA9IE1hdGgubWF4KC0xLCBNYXRoLm1pbigxLCAtc3RhdGUuYmFsYW5jZURlbHRhIC8gMzgpKTtcbiAgICBjb25zdCBwY3RMZWZ0ID0gNTAgKyBub3JtICogNDQ7XG4gICAgdGhpcy5odWRGdWxjcnVtTWFya2VyLnN0eWxlLmxlZnQgPSBgJHtwY3RMZWZ0LnRvRml4ZWQoMSl9JWA7XG4gICAgaWYgKHN0YXRlLmJhbGFuY2VEZWx0YSA+IDEwKSB7XG4gICAgICB0aGlzLmh1ZEJhbGFuY2VMYWJlbC50ZXh0Q29udGVudCA9ICdIZWF0aW5nIFVwJztcbiAgICAgIHRoaXMuaHVkQmFsYW5jZUxhYmVsLnN0eWxlLmNvbG9yID0gJyNmZjhhNWInO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUuYmFsYW5jZURlbHRhIDwgLTEwKSB7XG4gICAgICB0aGlzLmh1ZEJhbGFuY2VMYWJlbC50ZXh0Q29udGVudCA9ICdDb29saW5nIERvd24nO1xuICAgICAgdGhpcy5odWRCYWxhbmNlTGFiZWwuc3R5bGUuY29sb3IgPSAnIzVlZDdmNyc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaHVkQmFsYW5jZUxhYmVsLnRleHRDb250ZW50ID0gJ0JhbGFuY2VkJztcbiAgICAgIHRoaXMuaHVkQmFsYW5jZUxhYmVsLnN0eWxlLmNvbG9yID0gJyM1MmQ5OTknO1xuICAgIH1cblxuICAgIC8vIE9jZWFuIGxpZmVzcGFuIG1ldGVyXG4gICAgY29uc3Qgb2NlYW5JbnQgPSBNYXRoLnJvdW5kKHN0YXRlLm9jZWFuUGN0KTtcbiAgICB0aGlzLmh1ZE9jZWFuVmFsLnRleHRDb250ZW50ID0gYCR7b2NlYW5JbnR9JWA7XG4gICAgdGhpcy5odWRPY2VhbkZpbGwuc3R5bGUud2lkdGggPSBgJHtvY2VhbkludH0lYDtcbiAgICB0aGlzLmh1ZE9jZWFuRmlsbC5zdHlsZS5iYWNrZ3JvdW5kID1cbiAgICAgIG9jZWFuSW50ID4gNTBcbiAgICAgICAgPyAnbGluZWFyLWdyYWRpZW50KDkwZGVnLCAjMzI5ZGY3LCAjNWVkN2Y3KSdcbiAgICAgICAgOiBvY2VhbkludCA+IDI1XG4gICAgICAgID8gJ2xpbmVhci1ncmFkaWVudCg5MGRlZywgI2Y1OGEzZCwgI2Y3YzM1YyknXG4gICAgICAgIDogJ2xpbmVhci1ncmFkaWVudCg5MGRlZywgI2Q5M2IzYiwgI2ZmNjE1NyknO1xuXG4gICAgLy8gU3luYyBzbGlkZXJzIGlmIHVwZGF0ZWQgZXh0ZXJuYWxseVxuICAgIGlmIChOdW1iZXIodGhpcy5zbGlkZXJBbGJlZG8udmFsdWUpICE9PSBzdGF0ZS5hbGJlZG9QY3QpIHtcbiAgICAgIHRoaXMuc2xpZGVyQWxiZWRvLnZhbHVlID0gU3RyaW5nKHN0YXRlLmFsYmVkb1BjdCk7XG4gICAgICB0aGlzLmxibEFsYmVkby50ZXh0Q29udGVudCA9IGAke3N0YXRlLmFsYmVkb1BjdH0lYDtcbiAgICB9XG4gICAgaWYgKE51bWJlcih0aGlzLnNsaWRlclJldGVudGlvbi52YWx1ZSkgIT09IHN0YXRlLnZhcG9yUmV0ZW50aW9uUGN0KSB7XG4gICAgICB0aGlzLnNsaWRlclJldGVudGlvbi52YWx1ZSA9IFN0cmluZyhzdGF0ZS52YXBvclJldGVudGlvblBjdCk7XG4gICAgICB0aGlzLmxibFJldGVudGlvbi50ZXh0Q29udGVudCA9IGAke3N0YXRlLnZhcG9yUmV0ZW50aW9uUGN0fSVgO1xuICAgIH1cblxuICAgIC8vIFRpbWUgYnV0dG9uc1xuICAgIHRoaXMuYnRuUGF1c2UudGV4dENvbnRlbnQgPSBzdGF0ZS5wYXVzZWQgPyAnUmVzdW1lJyA6ICdQYXVzZSc7XG4gICAgdGhpcy5idG5QYXVzZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzdGF0ZS5wYXVzZWQpO1xuICAgIHRoaXMuYnRuU3BlZWQxLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsICFzdGF0ZS5wYXVzZWQgJiYgc3RhdGUuc3BlZWRNdWx0aXBsaWVyID09PSAxKTtcbiAgICB0aGlzLmJ0blNwZWVkMi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCAhc3RhdGUucGF1c2VkICYmIHN0YXRlLnNwZWVkTXVsdGlwbGllciA9PT0gMik7XG5cbiAgICAvLyBBY3Rpb24gYnV0dG9uc1xuICAgIHRoaXMubGJsUmFkaWF0b3IudGV4dENvbnRlbnQgPSBgUmFkaWF0b3IgKCR7c3RhdGUucmFkaWF0b3JzfS8ke3N0YXRlLm1heFJhZGlhdG9yc30pYDtcbiAgICBjb25zdCByYWRNYXhlZCA9IHN0YXRlLnJhZGlhdG9ycyA+PSBzdGF0ZS5tYXhSYWRpYXRvcnM7XG4gICAgdGhpcy5idG5SYWRpYXRvci5kaXNhYmxlZCA9IHJhZE1heGVkIHx8IHN0YXRlLmVuZXJneSA8IFJBRElBVE9SX0NPU1Q7XG4gICAgdGhpcy5zdWJSYWRpYXRvci5pbm5lckhUTUwgPSByYWRNYXhlZFxuICAgICAgPyAnTUFYJ1xuICAgICAgOiBgJHtSQURJQVRPUl9DT1NUfSBFbmVyZ3kgPHNwYW4gY2xhc3M9XCJkZXNrdG9wLWtleVwiPltSXTwvc3Bhbj5gO1xuXG4gICAgdGhpcy5idG5PdmVyZHJpdmUuZGlzYWJsZWQgPSBzdGF0ZS5yYWRpYXRvcnMgPT09IDA7XG4gICAgdGhpcy5idG5PdmVyZHJpdmUuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlLXRvZ2dsZScsIHN0YXRlLnJhZGlhdG9yT3ZlcmRyaXZlKTtcbiAgICB0aGlzLnN1Yk92ZXJkcml2ZS5pbm5lckhUTUwgPSBgJHtzdGF0ZS5yYWRpYXRvck92ZXJkcml2ZSA/ICdPTicgOiAnT0ZGJ30gPHNwYW4gY2xhc3M9XCJkZXNrdG9wLWtleVwiPltUXTwvc3Bhbj5gO1xuXG4gICAgY29uc3QgbWFnUmVhZHkgPSBzdGF0ZS5tYWduZXRpY0Nvb2xkb3duIDw9IDAgJiYgc3RhdGUuZW5lcmd5ID49IE1BR05FVElDX0NPU1Q7XG4gICAgdGhpcy5idG5NYWdQdWxzZS5kaXNhYmxlZCA9ICFtYWdSZWFkeTtcbiAgICB0aGlzLmJ0bk1hZ1B1bHNlLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZS10b2dnbGUnLCBzdGF0ZS5tYWduZXRpY1RpbWVyID4gMCk7XG4gICAgdGhpcy5zdWJNYWdQdWxzZS5pbm5lckhUTUwgPVxuICAgICAgc3RhdGUubWFnbmV0aWNUaW1lciA+IDBcbiAgICAgICAgPyBgQWN0aXZlICR7c3RhdGUubWFnbmV0aWNUaW1lci50b0ZpeGVkKDEpfXNgXG4gICAgICAgIDogc3RhdGUubWFnbmV0aWNDb29sZG93biA+IDBcbiAgICAgICAgPyBgJHtNYXRoLmNlaWwoc3RhdGUubWFnbmV0aWNDb29sZG93bil9cyBDRGBcbiAgICAgICAgOiBgJHtNQUdORVRJQ19DT1NUfSBFbmVyZ3kgPHNwYW4gY2xhc3M9XCJkZXNrdG9wLWtleVwiPltNXTwvc3Bhbj5gO1xuXG4gICAgY29uc3QgcmVzUmVhZHkgPSBzdGF0ZS5yZXNvbmFudENoYXJnZSA+PSAxMDA7XG4gICAgdGhpcy5idG5SZXNvbmFudC5kaXNhYmxlZCA9ICFyZXNSZWFkeTtcbiAgICB0aGlzLmJ0blJlc29uYW50LmNsYXNzTGlzdC50b2dnbGUoJ2dvbGQtcmVhZHknLCByZXNSZWFkeSk7XG4gICAgdGhpcy5zdWJSZXNvbmFudC5pbm5lckhUTUwgPSByZXNSZWFkeVxuICAgICAgPyBgUkVBRFkhIDxzcGFuIGNsYXNzPVwiZGVza3RvcC1rZXlcIj5bU3BhY2VdPC9zcGFuPmBcbiAgICAgIDogYENoYXJnaW5nICR7TWF0aC5mbG9vcihzdGF0ZS5yZXNvbmFudENoYXJnZSl9JWA7XG5cbiAgICAvLyBBbGVydCBiYW5uZXJcbiAgICBpZiAoc3RhdGUuYWxlcnRUZXh0ICYmIHN0YXRlLmFsZXJ0VGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmFsZXJ0QmFubmVyLnRleHRDb250ZW50ID0gc3RhdGUuYWxlcnRUZXh0O1xuICAgICAgdGhpcy5hbGVydEJhbm5lci5jbGFzc05hbWUgPSBzdGF0ZS5hbGVydEtpbmQgPT09ICdpbmZvJyA/ICdpbmZvJyA6ICcnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmFsZXJ0QmFubmVyLmNsYXNzTmFtZSA9ICdoaWRkZW4nO1xuICAgIH1cbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxDQUFDLFFBQVE7QUFDUCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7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
