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

  // ../tmp/pf-build-phaser-shim-3tgAo8/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-3tgAo8/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio/soundEngine.ts
  var SoundEngine = class {
    audio;
    bgmLoaded = false;
    bgmStarted = false;
    lastTickTime = 0;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.55,
        muteStorageKey: "deep-time-thermostat-mute",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      try {
        const res = await this.audio.load({
          bgm: "assets/audio/cosmic_thermostat_bgm.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    toggleMute() {
      this.audio.unlock();
      const nextMuted = this.audio.toggleMute();
      if (!nextMuted && this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
      return nextMuted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    playTick(pitchFactor = 1) {
      if (this.audio.isMuted()) return;
      const now = performance.now();
      if (now - this.lastTickTime < 45) return;
      this.lastTickTime = now;
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520 * pitchFactor, t);
      osc.frequency.exponentialRampToValueAtTime(760 * pitchFactor, t + 0.035);
      gain.gain.setValueAtTime(1e-3, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 8e-3);
      gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.055);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.06);
    }
    playClick() {
      if (this.audio.isMuted()) return;
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(420, t);
      osc.frequency.exponentialRampToValueAtTime(640, t + 0.05);
      gain.gain.setValueAtTime(1e-3, t);
      gain.gain.linearRampToValueAtTime(0.15, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.08);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.09);
    }
    playPopupChime() {
      if (this.audio.isMuted()) return;
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out) return;
      const t = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t + idx * 0.06);
        gain.gain.setValueAtTime(1e-3, t + idx * 0.06);
        gain.gain.linearRampToValueAtTime(0.13, t + idx * 0.06 + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + idx * 0.06 + 0.32);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t + idx * 0.06);
        osc.stop(t + idx * 0.06 + 0.34);
      });
    }
    playWarning(isHot) {
      if (this.audio.isMuted()) return;
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out) return;
      const t = ctx.currentTime;
      const base = isHot ? 330 : 260;
      for (let i = 0; i < 2; i++) {
        const start = t + i * 0.14;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(base, start);
        osc.frequency.linearRampToValueAtTime(isHot ? base * 1.15 : base * 0.85, start + 0.1);
        gain.gain.setValueAtTime(1e-3, start);
        gain.gain.linearRampToValueAtTime(0.16, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, start + 0.12);
        osc.connect(gain);
        gain.connect(out);
        osc.start(start);
        osc.stop(start + 0.13);
      }
    }
    playMilestoneFanfare() {
      if (this.audio.isMuted()) return;
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out) return;
      const t = ctx.currentTime;
      const notes = [392, 523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const start = t + idx * 0.085;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(1e-3, start);
        gain.gain.linearRampToValueAtTime(0.14, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, start + 0.52);
        osc.connect(gain);
        gain.connect(out);
        osc.start(start);
        osc.stop(start + 0.55);
      });
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/scenes/PlanetScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var PlanetScene = class extends import_phaser.default.Scene {
    bgImage;
    sunGlowGfx;
    sunSprite;
    sunLabel;
    raysGfx;
    haloGfx;
    earthLush;
    earthSnow;
    earthHot;
    loopArrowsGfx;
    scaleGfx;
    volcanicBadgeText;
    weatheringBadgeText;
    leftPanText;
    rightPanText;
    scaleStatusText;
    stars = [];
    starGfx;
    latestSnapshot = null;
    animTime = 0;
    smoothTilt = 0;
    // Layout geometry computed from viewport
    layout = {
      w: 1280,
      h: 720,
      sunX: 200,
      sunY: 190,
      sunBaseScale: 0.42,
      earthX: 640,
      earthY: 310,
      earthRadius: 118,
      scaleCenterX: 640,
      scaleCenterY: 505,
      scaleHalfBeam: 132,
      isPortrait: false,
      isCompact: false
    };
    resizeHandler;
    constructor() {
      super("PlanetScene");
    }
    preload() {
      this.load.image("space-bg", "assets/backgrounds/space_backdrop.png");
      this.load.image("sun-sprite", "assets/sprites/sun.png");
      this.load.spritesheet("earth-states", "assets/sprites/earth_states_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
    }
    create() {
      this.animTime = 0;
      this.smoothTilt = 0;
      this.bgImage = this.add.image(0, 0, "space-bg").setOrigin(0.5, 0.5).setDepth(0);
      this.stars = [];
      for (let i = 0; i < 42; i++) {
        this.stars.push({
          xFrac: Math.random(),
          yFrac: Math.random(),
          radius: 0.8 + Math.random() * 1.4,
          phase: Math.random() * Math.PI * 2,
          speed: 1 + Math.random() * 2.2
        });
      }
      this.starGfx = this.add.graphics().setDepth(1);
      this.raysGfx = this.add.graphics().setDepth(2);
      this.sunGlowGfx = this.add.graphics().setDepth(3);
      this.sunSprite = this.add.image(0, 0, "sun-sprite").setOrigin(0.5, 0.5).setDepth(4);
      this.sunLabel = this.add.text(0, 0, "SUN 70%", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#fde68a",
        backgroundColor: "rgba(8, 15, 32, 0.72)",
        padding: { x: 6, y: 3 }
      }).setOrigin(0.5, 0).setDepth(5);
      this.haloGfx = this.add.graphics().setDepth(6);
      this.earthLush = this.add.image(0, 0, "earth-states", 0).setOrigin(0.5, 0.5).setDepth(7);
      this.earthSnow = this.add.image(0, 0, "earth-states", 1).setOrigin(0.5, 0.5).setDepth(8).setAlpha(0);
      this.earthHot = this.add.image(0, 0, "earth-states", 2).setOrigin(0.5, 0.5).setDepth(9).setAlpha(0);
      this.loopArrowsGfx = this.add.graphics().setDepth(10);
      this.volcanicBadgeText = this.add.text(0, 0, "VOLCANIC CO\u2082 \u2191\n1.0\xD7", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        color: "#fdba74",
        align: "center",
        backgroundColor: "rgba(15, 23, 42, 0.8)",
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5, 0.5).setDepth(11);
      this.weatheringBadgeText = this.add.text(0, 0, "RAIN WEATHERING \u2193\n1.0\xD7", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        color: "#67e8f9",
        align: "center",
        backgroundColor: "rgba(15, 23, 42, 0.8)",
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5, 0.5).setDepth(11);
      this.scaleGfx = this.add.graphics().setDepth(12);
      this.leftPanText = this.add.text(0, 0, "CO\u2082 IN\n1.0\xD7", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#fed7aa",
        align: "center"
      }).setOrigin(0.5, 0.5).setDepth(13);
      this.rightPanText = this.add.text(0, 0, "CO\u2082 OUT\n1.0\xD7", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#a5f3fc",
        align: "center"
      }).setOrigin(0.5, 0.5).setDepth(13);
      this.scaleStatusText = this.add.text(0, 0, "THERMOSTAT BALANCED \u2713", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        color: "#6ee7b7",
        backgroundColor: "rgba(8, 15, 32, 0.84)",
        padding: { x: 10, y: 4 }
      }).setOrigin(0.5, 0.5).setDepth(13);
      this.applyLayout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.game.events.emit("planet-scene-ready");
    }
    setSnapshot(snapshot) {
      this.latestSnapshot = snapshot;
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.animTime += dt;
      this.drawStars();
      if (!this.latestSnapshot) return;
      const s = this.latestSnapshot;
      const lumNorm = (s.solarLuminosity - 0.7) / 0.35;
      const pulse = 1 + Math.sin(this.animTime * 2.1) * 0.025;
      const sunScale = this.layout.sunBaseScale * (0.76 + lumNorm * 0.38) * pulse;
      this.sunSprite.setScale(sunScale);
      this.sunSprite.setRotation(this.animTime * 0.08);
      const sunTint = import_phaser.default.Display.Color.Interpolate.ColorWithColor(
        new import_phaser.default.Display.Color(245, 165, 95),
        new import_phaser.default.Display.Color(255, 252, 232),
        100,
        Math.round(Math.max(0, Math.min(1, lumNorm)) * 100)
      );
      this.sunSprite.setTint(import_phaser.default.Display.Color.GetColor(sunTint.r, sunTint.g, sunTint.b));
      this.sunLabel.setText(`SUN ${s.solarLuminosityPct}%`);
      this.sunLabel.setPosition(
        this.layout.sunX,
        this.layout.sunY + 256 * sunScale * 0.66 + 4
      );
      this.drawSunGlowAndRays(lumNorm, sunScale);
      const earthFloatY = this.layout.earthY + Math.sin(this.animTime * 1.4) * 3.5;
      const earthScale = this.layout.earthRadius * 2 / 368;
      this.earthLush.setPosition(this.layout.earthX, earthFloatY).setScale(earthScale);
      this.earthSnow.setPosition(this.layout.earthX, earthFloatY).setScale(earthScale);
      this.earthHot.setPosition(this.layout.earthX, earthFloatY).setScale(earthScale);
      const snowWeight = import_phaser.default.Math.Clamp((10 - s.tempC) / 16, 0, 1);
      const hotWeight = import_phaser.default.Math.Clamp((s.tempC - 32) / 24, 0, 1);
      this.earthSnow.setAlpha(snowWeight);
      this.earthHot.setAlpha(hotWeight);
      this.drawAtmosphereHalo(earthFloatY, s);
      this.drawFeedbackArrows(earthFloatY, s);
      this.smoothTilt += (s.balanceTilt - this.smoothTilt) * Math.min(1, dt * 6);
      this.drawBalanceScale(s);
    }
    applyLayout(w, h) {
      const isPortrait = h > w * 1.05;
      const isCompact = w < 900 || h < 520;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);
      const topSafe = isPortrait ? 116 : isCompact ? 74 : 88;
      const bottomSafe = isPortrait ? 236 : isCompact ? 132 : 162;
      const sideMargin = isPortrait ? 16 : isCompact ? 16 : 24;
      const rightPanelW = !isPortrait && w >= 1020 ? 220 : 0;
      const stageLeft = sideMargin;
      const stageRight = w - sideMargin - rightPanelW;
      const stageCenterX = (stageLeft + stageRight) / 2;
      const stageW = Math.max(260, stageRight - stageLeft);
      const stageH = Math.max(200, h - topSafe - bottomSafe);
      const earthRadius = Math.max(
        44,
        Math.min(isPortrait ? 78 : 106, stageH * 0.25, stageW * 0.16)
      );
      const earthX = stageCenterX;
      const earthY = topSafe + stageH * (isPortrait ? 0.34 : 0.35);
      const sunX = isPortrait ? Math.max(54, stageLeft + 46) : Math.max(88, stageLeft + Math.min(115, stageW * 0.13));
      const sunY = isPortrait ? topSafe + 42 : topSafe + stageH * 0.22;
      const sunBaseScale = Math.max(0.22, Math.min(0.38, earthRadius * 1.25 / 320));
      const scaleCenterX = earthX;
      const scaleCenterY = Math.min(h - bottomSafe - 54, earthY + earthRadius + (isCompact ? 54 : 74));
      const scaleHalfBeam = Math.max(76, Math.min(132, stageW * 0.23));
      this.layout = {
        w,
        h,
        sunX,
        sunY,
        sunBaseScale,
        earthX,
        earthY,
        earthRadius,
        scaleCenterX,
        scaleCenterY,
        scaleHalfBeam,
        isPortrait,
        isCompact
      };
      this.sunSprite.setPosition(sunX, sunY);
      const badgeFontSize = isCompact ? "11px" : "12px";
      this.volcanicBadgeText.setFontSize(badgeFontSize);
      this.weatheringBadgeText.setFontSize(badgeFontSize);
      this.scaleStatusText.setFontSize(badgeFontSize);
      this.leftPanText.setFontSize(isCompact ? "10px" : "11px");
      this.rightPanText.setFontSize(isCompact ? "10px" : "11px");
    }
    drawStars() {
      this.starGfx.clear();
      for (const st of this.stars) {
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(this.animTime * st.speed + st.phase));
        this.starGfx.fillStyle(14870768, alpha);
        this.starGfx.fillCircle(st.xFrac * this.layout.w, st.yFrac * this.layout.h, st.radius);
      }
    }
    drawSunGlowAndRays(lumNorm, sunScale) {
      this.sunGlowGfx.clear();
      this.raysGfx.clear();
      const { sunX, sunY, earthX, earthY, earthRadius } = this.layout;
      const glowR = 140 * sunScale * (1.2 + lumNorm * 0.5);
      this.sunGlowGfx.fillStyle(16498468, 0.1 + lumNorm * 0.08);
      this.sunGlowGfx.fillCircle(sunX, sunY, glowR * 1.45);
      this.sunGlowGfx.fillStyle(16639626, 0.14 + lumNorm * 0.1);
      this.sunGlowGfx.fillCircle(sunX, sunY, glowR);
      const dx = earthX - sunX;
      const dy = earthY - sunY;
      const dist = Math.hypot(dx, dy);
      if (dist > 40) {
        const ux = dx / dist;
        const uy = dy / dist;
        const px = -uy;
        const py = ux;
        for (let i = -1; i <= 1; i++) {
          const offset = i * (earthRadius * 0.34);
          const startX = sunX + ux * (glowR * 0.65) + px * (offset * 0.3);
          const startY = sunY + uy * (glowR * 0.65) + py * (offset * 0.3);
          const endX = earthX - ux * (earthRadius * 1.15) + px * offset;
          const endY = earthY - uy * (earthRadius * 1.15) + py * offset;
          this.raysGfx.lineStyle(2, 16638023, 0.09 + lumNorm * 0.09);
          this.raysGfx.lineBetween(startX, startY, endX, endY);
          const t = (this.animTime * (0.45 + lumNorm * 0.25) + (i + 1) * 0.33) % 1;
          const dotX = import_phaser.default.Math.Linear(startX, endX, t);
          const dotY = import_phaser.default.Math.Linear(startY, endY, t);
          this.raysGfx.fillStyle(16707722, 0.45 + lumNorm * 0.3);
          this.raysGfx.fillCircle(dotX, dotY, 2.5 + lumNorm * 1.2);
        }
      }
    }
    drawAtmosphereHalo(earthY, s) {
      this.haloGfx.clear();
      const { earthX, earthRadius } = this.layout;
      const co2Norm = import_phaser.default.Math.Clamp((Math.log(Math.max(0.05, s.co2PAL)) + 3) / 10, 0.1, 1);
      const haloThickness = 7 + co2Norm * 18;
      let haloColor = 3718648;
      if (s.tempC < 0) haloColor = 12248829;
      else if (s.tempC > 45) haloColor = 16486972;
      else if (co2Norm > 0.72) haloColor = 16569165;
      this.haloGfx.fillStyle(haloColor, 0.13 + co2Norm * 0.12);
      this.haloGfx.fillCircle(earthX, earthY, earthRadius + haloThickness);
      this.haloGfx.lineStyle(2, haloColor, 0.42);
      this.haloGfx.strokeCircle(earthX, earthY, earthRadius + haloThickness * 0.65);
    }
    drawFeedbackArrows(earthY, s) {
      this.loopArrowsGfx.clear();
      const { earthX, earthRadius, isCompact } = this.layout;
      const arcRadius = earthRadius + (isCompact ? 34 : 46);
      const volcStrength = import_phaser.default.Math.Clamp(s.outgasFlux / 2.2, 0.2, 1.3);
      const volcWidth = 2.5 + volcStrength * 3.8;
      const leftStartAngle = import_phaser.default.Math.DegToRad(148);
      const leftEndAngle = import_phaser.default.Math.DegToRad(218);
      this.loopArrowsGfx.lineStyle(volcWidth, 16347926, 0.78);
      this.loopArrowsGfx.beginPath();
      this.loopArrowsGfx.arc(earthX, earthY, arcRadius, leftStartAngle, leftEndAngle, false);
      this.loopArrowsGfx.strokePath();
      this.drawArrowHead(
        earthX + Math.cos(leftEndAngle) * arcRadius,
        earthY + Math.sin(leftEndAngle) * arcRadius,
        leftEndAngle + Math.PI / 2,
        8 + volcStrength * 4,
        16486972
      );
      const volcDots = 3 + Math.round(volcStrength * 3);
      for (let i = 0; i < volcDots; i++) {
        const progress = (this.animTime * (0.45 + volcStrength * 0.6) + i / volcDots) % 1;
        const angle = import_phaser.default.Math.Linear(leftStartAngle, leftEndAngle, progress);
        const bx = earthX + Math.cos(angle) * (arcRadius + Math.sin(progress * Math.PI * 3) * 4);
        const by = earthY + Math.sin(angle) * (arcRadius + Math.sin(progress * Math.PI * 3) * 4);
        this.loopArrowsGfx.fillStyle(16628340, 0.9);
        this.loopArrowsGfx.fillCircle(bx, by, 2.8 + volcStrength * 1.5);
      }
      const weathStrength = import_phaser.default.Math.Clamp(s.weatheringFlux / 2.2, 0.15, 1.3);
      const weathWidth = 2.5 + weathStrength * 3.8;
      const rightStartAngle = import_phaser.default.Math.DegToRad(-38);
      const rightEndAngle = import_phaser.default.Math.DegToRad(32);
      this.loopArrowsGfx.lineStyle(weathWidth, 440020, 0.78);
      this.loopArrowsGfx.beginPath();
      this.loopArrowsGfx.arc(earthX, earthY, arcRadius, rightStartAngle, rightEndAngle, false);
      this.loopArrowsGfx.strokePath();
      this.drawArrowHead(
        earthX + Math.cos(rightEndAngle) * arcRadius,
        earthY + Math.sin(rightEndAngle) * arcRadius,
        rightEndAngle + Math.PI / 2,
        8 + weathStrength * 4,
        2282478
      );
      const weathDots = 3 + Math.round(weathStrength * 3);
      for (let i = 0; i < weathDots; i++) {
        const progress = (this.animTime * (0.45 + weathStrength * 0.6) + i / weathDots) % 1;
        const angle = import_phaser.default.Math.Linear(rightStartAngle, rightEndAngle, progress);
        const rx = earthX + Math.cos(angle) * arcRadius;
        const ry = earthY + Math.sin(angle) * arcRadius;
        this.loopArrowsGfx.fillStyle(6809849, 0.9);
        this.loopArrowsGfx.fillCircle(rx, ry, 2.8 + weathStrength * 1.5);
      }
      const badgeOffset = arcRadius + (isCompact ? 54 : 74);
      this.volcanicBadgeText.setPosition(Math.max(66, earthX - badgeOffset), earthY + 6).setText(`VOLCANIC CO\u2082 \u2191
${s.outgasFlux.toFixed(2)}\xD7`);
      this.weatheringBadgeText.setPosition(Math.min(this.layout.w - 66, earthX + badgeOffset), earthY + 6).setText(`RAIN WEATHERING \u2193
${s.weatheringFlux.toFixed(2)}\xD7`);
    }
    drawArrowHead(x, y, angle, size, color) {
      const p1x = x + Math.cos(angle) * size;
      const p1y = y + Math.sin(angle) * size;
      const p2x = x + Math.cos(angle + 2.45) * size;
      const p2y = y + Math.sin(angle + 2.45) * size;
      const p3x = x + Math.cos(angle - 2.45) * size;
      const p3y = y + Math.sin(angle - 2.45) * size;
      this.loopArrowsGfx.fillStyle(color, 0.95);
      this.loopArrowsGfx.fillTriangle(p1x, p1y, p2x, p2y, p3x, p3y);
    }
    drawBalanceScale(s) {
      this.scaleGfx.clear();
      const { scaleCenterX: cx, scaleCenterY: cy, scaleHalfBeam: halfW, isCompact } = this.layout;
      const maxAngle = import_phaser.default.Math.DegToRad(15);
      const angle = -this.smoothTilt * maxAngle;
      const lx = cx - Math.cos(angle) * halfW;
      const ly = cy - Math.sin(angle) * halfW;
      const rx = cx + Math.cos(angle) * halfW;
      const ry = cy + Math.sin(angle) * halfW;
      const baseY = cy + (isCompact ? 24 : 30);
      this.scaleGfx.fillStyle(1976635, 0.95);
      this.scaleGfx.lineStyle(2, 3718648, 0.75);
      this.scaleGfx.fillTriangle(cx, cy - 2, cx - 18, baseY, cx + 18, baseY);
      this.scaleGfx.strokeTriangle(cx, cy - 2, cx - 18, baseY, cx + 18, baseY);
      this.scaleGfx.fillStyle(3359061, 0.9);
      this.scaleGfx.fillRoundedRect(cx - 34, baseY - 3, 68, 7, 3);
      this.scaleGfx.lineStyle(5, 9741240, 0.95);
      this.scaleGfx.lineBetween(lx, ly, rx, ry);
      this.scaleGfx.fillStyle(988970, 1);
      this.scaleGfx.fillCircle(cx, cy, 8);
      this.scaleGfx.lineStyle(2.5, 3718648, 1);
      this.scaleGfx.strokeCircle(cx, cy, 8);
      const panDrop = isCompact ? 18 : 22;
      const panW = isCompact ? 62 : 76;
      this.scaleGfx.lineStyle(1.8, 16486972, 0.85);
      this.scaleGfx.lineBetween(lx, ly, lx - panW * 0.32, ly + panDrop);
      this.scaleGfx.lineBetween(lx, ly, lx + panW * 0.32, ly + panDrop);
      this.scaleGfx.fillStyle(4396039, 0.92);
      this.scaleGfx.fillRoundedRect(lx - panW / 2, ly + panDrop, panW, 30, 7);
      this.scaleGfx.lineStyle(2, 16347926, 0.95);
      this.scaleGfx.strokeRoundedRect(lx - panW / 2, ly + panDrop, panW, 30, 7);
      this.scaleGfx.lineStyle(1.8, 2282478, 0.85);
      this.scaleGfx.lineBetween(rx, ry, rx - panW * 0.32, ry + panDrop);
      this.scaleGfx.lineBetween(rx, ry, rx + panW * 0.32, ry + panDrop);
      this.scaleGfx.fillStyle(537412, 0.92);
      this.scaleGfx.fillRoundedRect(rx - panW / 2, ry + panDrop, panW, 30, 7);
      this.scaleGfx.lineStyle(2, 440020, 0.95);
      this.scaleGfx.strokeRoundedRect(rx - panW / 2, ry + panDrop, panW, 30, 7);
      this.leftPanText.setPosition(lx, ly + panDrop + 15).setText(`VOLCANO
${s.outgasFlux.toFixed(2)}\xD7`);
      this.rightPanText.setPosition(rx, ry + panDrop + 15).setText(`WEATHER
${s.weatheringFlux.toFixed(2)}\xD7`);
      let statusStr = "THERMOSTAT BALANCED \u2713";
      let statusColor = "#6ee7b7";
      if (s.netCo2Flux > 0.16) {
        statusStr = "CO\u2082 BUILDING UP \u2191 (WARMING)";
        statusColor = "#fdba74";
      } else if (s.netCo2Flux < -0.16) {
        statusStr = "CO\u2082 DRAINING \u2193 (COOLING)";
        statusColor = "#67e8f9";
      }
      this.scaleStatusText.setPosition(cx, baseY + 18).setText(statusStr).setColor(statusColor);
    }
  };

  // src/data/education.ts
  var TUTORIAL_STEPS = [
    {
      id: "step-sun",
      badge: "STEP 1 OF 4 \xB7 THE FAINT YOUNG SUN",
      title: "4.5 Billion Years Ago, the Sun Was 30% Dimmer!",
      body: "Welcome, Planetary Geochemist! Early Earth received far less sunlight than today\u2014it should have frozen solid. Your mission is to guide Earth across 5 billion years as the Sun steadily brightens.",
      highlightTarget: "sun",
      ctaLabel: "Next: Temperature Goal \u2192"
    },
    {
      id: "step-temp",
      badge: "STEP 2 OF 4 \xB7 THE HABITABLE ZONE",
      title: "Keep Surface Water Liquid (0\xB0C to 50\xB0C)",
      body: "Watch the Temperature Gauge at the top. Below 0\xB0C, ice spreads and reflects sunlight (Snowball Earth). Above 50\xB0C, oceans begin to steam away (Runaway Greenhouse). Aim near 15\xB0C for maximum score!",
      highlightTarget: "temp",
      ctaLabel: "Next: Volcanic Warming \u2192"
    },
    {
      id: "step-volcano",
      badge: "STEP 3 OF 4 \xB7 VOLCANOES VS. RAIN",
      title: "Two Forces Control Earth\u2019s CO\u2082 Blanket",
      body: "Volcanoes pump CO\u2082 into the sky (amber upward arrows), warming Earth. Rain dissolves CO\u2082 and washes it into silicate rocks (cyan downward arrows), cooling Earth.",
      highlightTarget: "volcano",
      ctaLabel: "Next: The Balance Scale \u2192"
    },
    {
      id: "step-balance",
      badge: "STEP 4 OF 4 \xB7 THE NATURAL THERMOSTAT",
      title: "Use the Balance Scale & Auto-Feedback",
      body: "When Auto-Feedback is ON, cooler weather slows rain so volcanic CO\u2082 builds up and re-warms Earth automatically! Try turning it OFF to feel how hard manual control is, or test Supervolcano and Mountain Uplift events.",
      highlightTarget: "balance",
      ctaLabel: "Let's Play!"
    }
  ];
  var ERA_EVENTS = [
    {
      id: "era-faint-sun",
      triggerGyr: 0.22,
      eraLabel: "4.3 Ga \xB7 Hadean / Archean",
      title: "The Faint Young Sun Paradox",
      subtitle: "Sun at 70% Brightness \u2014 High CO\u2082 Saves the Oceans",
      summary: "4.5 billion years ago, our young Sun was 30% dimmer. Without a thick blanket of volcanic carbon dioxide (hundreds of times today\u2019s level), Earth would have been a frozen ice ball.",
      realWorldLink: "Geologists found 4-billion-year-old rounded zircon crystals in Australia that prove liquid oceans existed even under the dim early Sun.",
      tip: "Notice how high atmospheric CO\u2082 starts! As the Sun brightens, watch the weathering scale gradually drain extra CO\u2082.",
      unlocksTerms: ["faint-young-sun", "greenhouse-effect"]
    },
    {
      id: "era-continents",
      triggerGyr: 1.3,
      eraLabel: "3.2 Ga \xB7 Archean Eon",
      title: "Continents Rise from the Sea",
      subtitle: "Silicate Rock Weathering Begins",
      summary: "Plate tectonics pushes the first large granite continents above sea level. Rain mixes with CO\u2082 to form weak carbonic acid, dissolving silicate rocks and locking carbon into ocean limestone.",
      realWorldLink: "Every time rain erodes a granite mountain, it pulls a tiny amount of CO\u2082 out of the atmosphere and stores it safely in seafloor carbonate rock.",
      tip: "Watch the cyan downward arrows: warmer air makes more rain, which speeds up weathering automatically when Auto-Feedback is ON.",
      unlocksTerms: ["silicate-weathering", "carbonate-silicate-cycle"]
    },
    {
      id: "era-huronian",
      triggerGyr: 2.3,
      eraLabel: "2.2 Ga \xB7 Paleoproterozoic",
      title: "Huronian Ice Shock!",
      subtitle: "Rapid Cooling Tests Ice-Albedo Feedback",
      summary: "A sudden drop in early greenhouse gases chills the planet! As bright white ice sheets expand, they reflect more sunlight back into space\u2014making Earth cool even faster.",
      realWorldLink: "Ancient glacial boulders found in Ontario, Canada record Earth\u2019s very first global ice age over 2 billion years ago.",
      tip: "If Earth dips near 0\xB0C, boost Volcanic Activity or let Auto-Feedback slow rain so volcanic CO\u2082 rescues the planet!",
      unlocksTerms: ["albedo", "snowball-earth"],
      perturbation: {
        durationSimSec: 10,
        volcanicMult: 0.78,
        weatheringMult: 1.25,
        tempOffsetC: -9,
        accentColor: "#38bdf8"
      }
    },
    {
      id: "era-rodinia",
      triggerGyr: 3.75,
      eraLabel: "0.75 Ga \xB7 Neoproterozoic",
      title: "Supercontinent Rodinia Breaks Up",
      subtitle: "Tropical Rifting Accelerates Weathering",
      summary: "The giant supercontinent Rodinia splits apart near the warm equator. Heavy tropical rain pours over fresh volcanic rock, draining CO\u2082 at high speed and risking another Snowball Earth!",
      realWorldLink: 'Scientists think the breakup of Rodinia triggered the Cryogenian "Snowball Earth" glaciations right before complex animal life evolved.',
      tip: "Watch the Balance Scale tip toward Weathering! Increase Volcanic Outgassing or reduce Weathering if temperature drops too fast.",
      unlocksTerms: ["plate-tectonics", "negative-feedback"],
      perturbation: {
        durationSimSec: 11,
        volcanicMult: 0.9,
        weatheringMult: 1.65,
        tempOffsetC: -6,
        accentColor: "#22d3ee"
      }
    },
    {
      id: "era-supervolcano",
      triggerGyr: 4.25,
      eraLabel: "0.25 Ga \xB7 End-Permian",
      title: "Siberian Supervolcano Eruption!",
      subtitle: "Massive Volcanic CO\u2082 Surge",
      summary: "Enormous volcanic fissures erupt across Siberia for hundreds of thousands of years, flooding the sky with carbon dioxide and pushing surface temperatures dangerously high!",
      realWorldLink: "The Siberian Traps covered an area larger than Western Europe in lava and caused rapid global warming 252 million years ago.",
      tip: "Watch the amber arrows surge! Dial down Volcanic Activity or boost Continental Weathering to prevent a hothouse crisis.",
      unlocksTerms: ["volcanic-outgassing"],
      perturbation: {
        durationSimSec: 10,
        volcanicMult: 2.1,
        weatheringMult: 0.95,
        tempOffsetC: 8,
        accentColor: "#fb923c"
      }
    },
    {
      id: "era-himalayas",
      triggerGyr: 4.45,
      eraLabel: "0.05 Ga \xB7 Cenozoic Era",
      title: "Himalayan Mountain Uplift",
      subtitle: "Fresh Silicate Rock Cools Modern Earth",
      summary: "India collides with Asia, thrusting up the towering Himalayan mountains. Fresh exposed silicate rock and monsoon rains draw down CO\u2082, cooling Earth into its modern ~15\xB0C sweet spot.",
      realWorldLink: "Geochemists measure dissolved calcium and bicarbonate in Himalayan rivers today to track Earth\u2019s thermostat in real time.",
      tip: "You are passing Present Day (0.0 Ga, 100% Sun)! Get ready for the brightening future Sun.",
      unlocksTerms: ["habitable-zone"],
      perturbation: {
        durationSimSec: 8,
        volcanicMult: 1,
        weatheringMult: 1.38,
        tempOffsetC: -2,
        accentColor: "#34d399"
      }
    },
    {
      id: "era-future-sun",
      triggerGyr: 4.72,
      eraLabel: "+0.22 Ga \xB7 Far Future",
      title: "The Brightening Future Sun",
      subtitle: "Approaching the Inner Edge of the Habitable Zone",
      summary: "As the Sun ages, its core fuses hydrogen faster and shines brighter than ever (103%+). Even with very low CO\u2082, Earth feels the heat as it approaches the Runaway Greenhouse threshold.",
      realWorldLink: "In roughly 1 billion years, our brightening Sun will eventually push Earth\u2019s thermostat to its limit\u2014just like Venus experienced billions of years ago.",
      tip: "Keep Volcanic Activity low and Weathering strong to guide Earth safely to +0.5 Ga!",
      unlocksTerms: ["runaway-greenhouse"],
      perturbation: {
        durationSimSec: 10,
        volcanicMult: 1.15,
        weatheringMult: 0.88,
        tempOffsetC: 5,
        accentColor: "#f59e0b"
      }
    }
  ];
  var GLOSSARY_ENTRIES = [
    {
      id: "faint-young-sun",
      term: "Faint Young Sun",
      category: "Solar",
      shortDef: "4.5 billion years ago, the Sun was about 30% dimmer than today because its core had less helium and fused fuel more slowly.",
      analogy: "Like a campfire that starts small and glows brighter as the coals heat up over hours."
    },
    {
      id: "greenhouse-effect",
      term: "Greenhouse Effect",
      category: "Atmosphere",
      shortDef: "Gases like CO\u2082 let sunlight in, then trap outgoing heat energy so the planet stays warmer than bare rock in space.",
      analogy: "Like a cozy blanket on a cold night\u2014more CO\u2082 means a thicker blanket."
    },
    {
      id: "silicate-weathering",
      term: "Silicate Weathering",
      category: "Geology",
      shortDef: "Rainwater absorbs CO\u2082 from the air and chemically reacts with silicate rocks (like granite), washing carbon into rivers and locking it into ocean rocks.",
      analogy: "Like a planetary rain-powered sponge that scrubs CO\u2082 out of the sky."
    },
    {
      id: "carbonate-silicate-cycle",
      term: "Carbonate-Silicate Cycle",
      category: "Feedback",
      shortDef: "Earth\u2019s billion-year carbon loop: volcanoes release CO\u2082 into the air, rain weathers it into ocean limestone, and plate tectonics recycles that rock back into volcanoes.",
      analogy: "Like a home thermostat connected to both a heater (volcanoes) and an air conditioner (weathering rain)."
    },
    {
      id: "albedo",
      term: "Albedo (Reflectivity)",
      category: "Feedback",
      shortDef: "How much sunlight a surface reflects back to space. Bright white ice has high albedo (reflects heat), while dark blue oceans have low albedo (absorb heat).",
      analogy: "Like wearing a white shirt vs. a black shirt on a sunny day."
    },
    {
      id: "snowball-earth",
      term: "Snowball Earth",
      category: "Feedback",
      shortDef: "A deep-freeze state (< 0\xB0C) where ice spreads toward the equator. Because rain stops, silicate weathering halts\u2014allowing volcanic CO\u2082 to eventually melt the ice!",
      analogy: "A planetary freezer that slowly defrosts once the heater (volcanoes) runs long enough."
    },
    {
      id: "plate-tectonics",
      term: "Plate Tectonics",
      category: "Geology",
      shortDef: "The slow movement of Earth\u2019s rocky crustal plates, which builds mountains for weathering and powers volcanoes that recycle trapped CO\u2082.",
      analogy: "Earth\u2019s giant conveyor belt for recycling rock and carbon."
    },
    {
      id: "negative-feedback",
      term: "Negative Feedback Loop",
      category: "Feedback",
      shortDef: "A self-correcting process where a change triggers a response that pushes back in the opposite direction, keeping temperature stable.",
      analogy: "When a room gets too warm, the thermostat turns on cooling; when it gets too cold, it lets heat build up."
    },
    {
      id: "volcanic-outgassing",
      term: "Volcanic Outgassing",
      category: "Geology",
      shortDef: "The steady release of CO\u2082 and other gases from volcanoes and mid-ocean ridges into the atmosphere.",
      analogy: "Earth\u2019s natural carbon chimney that keeps the atmosphere from running out of greenhouse gas."
    },
    {
      id: "habitable-zone",
      term: "Habitable Zone",
      category: "Solar",
      shortDef: 'The "Goldilocks" orbital range around a star where a rocky planet with an atmosphere can keep liquid water on its surface (0\xB0C to 50\xB0C here).',
      analogy: "Not too close to the fire, not too far\u2014just right for liquid oceans."
    },
    {
      id: "runaway-greenhouse",
      term: "Runaway Greenhouse",
      category: "Atmosphere",
      shortDef: "When a planet gets so hot (> 50\xB0C) that oceans evaporate into thick water-vapor clouds, trapping even more heat until all surface water boils away.",
      analogy: "Like a parked car in summer sun with the windows rolled up\u2014trapped heat feeds on itself."
    }
  ];

  // src/sim/thermostatSim.ts
  var MAX_TIME_GYR = 5;
  var GYR_PER_SIM_SEC_AT_1X = 0.038;
  var CRISIS_LIMIT_SEC = 7;
  var ThermostatSim = class {
    timeGyr = 0;
    co2PAL = 360;
    // High early CO2 keeps Faint Young Sun ~16°C
    tempC = 16;
    iceFraction = 0.08;
    volcanicSlider = 1;
    weatheringSlider = 1;
    autoFeedback = true;
    timeSpeed = 1;
    paused = false;
    score = 0;
    totalSimTime = 0;
    habitableSimTime = 0;
    tempSum = 0;
    tempSamples = 0;
    crisisTimerSec = 0;
    crisisType = "none";
    lastStatus = "habitable";
    activePerturbations = [];
    unlockedTerms = /* @__PURE__ */ new Set(["faint-young-sun", "greenhouse-effect"]);
    triggeredEvents = /* @__PURE__ */ new Set();
    history = [];
    historySampleAccum = 0;
    callbacks;
    finished = false;
    constructor(callbacks = {}) {
      this.callbacks = callbacks;
      this.recordHistoryPoint();
    }
    reset() {
      this.timeGyr = 0;
      this.co2PAL = 360;
      this.tempC = 16.2;
      this.iceFraction = 0.08;
      this.volcanicSlider = 1;
      this.weatheringSlider = 1;
      this.autoFeedback = true;
      this.timeSpeed = 1;
      this.paused = false;
      this.score = 0;
      this.totalSimTime = 0;
      this.habitableSimTime = 0;
      this.tempSum = 0;
      this.tempSamples = 0;
      this.crisisTimerSec = 0;
      this.crisisType = "none";
      this.lastStatus = "habitable";
      this.activePerturbations = [];
      this.unlockedTerms = /* @__PURE__ */ new Set(["faint-young-sun", "greenhouse-effect"]);
      this.triggeredEvents = /* @__PURE__ */ new Set();
      this.history = [];
      this.historySampleAccum = 0;
      this.finished = false;
      this.recordHistoryPoint();
    }
    stabilizeRecovery() {
      this.crisisTimerSec = 0;
      this.crisisType = "none";
      this.finished = false;
      const lum = this.computeSolarLuminosity(this.timeGyr);
      const targetTempOffset = 16 - (-18 + (lum - 1) * 78);
      const idealLog = Math.max(-2.5, Math.min(7.2, (targetTempOffset - 33) / 5.4));
      this.co2PAL = Math.max(0.05, Math.min(1800, Math.exp(idealLog)));
      this.tempC = 16;
      this.iceFraction = 0.08;
      this.volcanicSlider = 1;
      this.weatheringSlider = 1;
      this.activePerturbations = [];
      this.paused = false;
    }
    setVolcanicSlider(val) {
      this.volcanicSlider = Math.max(0.2, Math.min(2.5, Number(val.toFixed(2))));
    }
    setWeatheringSlider(val) {
      this.weatheringSlider = Math.max(0.4, Math.min(2.2, Number(val.toFixed(2))));
    }
    setAutoFeedback(enabled) {
      this.autoFeedback = enabled;
    }
    setTimeSpeed(speed) {
      this.timeSpeed = speed;
      if (speed > 0) this.paused = false;
    }
    setPaused(paused) {
      this.paused = paused;
    }
    isPaused() {
      return this.paused;
    }
    scrubTo(targetGyr) {
      const clamped = Math.max(0, Math.min(MAX_TIME_GYR - 0.01, targetGyr));
      this.timeGyr = clamped;
      this.finished = false;
      this.crisisTimerSec = 0;
      this.crisisType = "none";
      this.activePerturbations = [];
      const lum = this.computeSolarLuminosity(clamped);
      const targetCo2 = Math.exp((1 - lum) * 78 / 4);
      this.co2PAL = Math.max(0.12, Math.min(900, targetCo2));
      this.tempC = this.computeEquilibriumTemp(lum, this.co2PAL, 0.08, 0);
      this.iceFraction = this.computeTargetIce(this.tempC);
      this.triggeredEvents.clear();
      for (const ev of ERA_EVENTS) {
        if (ev.triggerGyr < clamped - 0.05) {
          this.triggeredEvents.add(ev.id);
          for (const t of ev.unlocksTerms) this.unlockedTerms.add(t);
        }
      }
      this.history = [];
      this.recordHistoryPoint();
    }
    triggerExperiment(id) {
      if (id === "supervolcano") {
        this.activePerturbations.push({
          id: `exp-volcano-${Date.now()}`,
          name: "Supervolcano Surge",
          description: "Flood basalts pump 2.2\xD7 volcanic CO\u2082 into the atmosphere.",
          remainingSimSec: 9,
          totalSimSec: 9,
          volcanicMult: 2.2,
          weatheringMult: 1,
          tempOffsetC: 6,
          accentColor: "#fb923c"
        });
        this.unlockedTerms.add("volcanic-outgassing");
      } else if (id === "uplift") {
        this.activePerturbations.push({
          id: `exp-uplift-${Date.now()}`,
          name: "Mountain Uplift",
          description: "Fresh exposed silicate rock boosts CO\u2082 rain weathering to 1.8\xD7.",
          remainingSimSec: 9,
          totalSimSec: 9,
          volcanicMult: 1,
          weatheringMult: 1.8,
          tempOffsetC: -3,
          accentColor: "#34d399"
        });
        this.unlockedTerms.add("silicate-weathering");
      } else if (id === "asteroid") {
        this.activePerturbations.push({
          id: `exp-asteroid-${Date.now()}`,
          name: "Asteroid Dust Chill",
          description: "Impact dust dims sunlight briefly, testing Ice-Albedo recovery.",
          remainingSimSec: 8,
          totalSimSec: 8,
          volcanicMult: 1,
          weatheringMult: 1,
          tempOffsetC: -13,
          accentColor: "#38bdf8"
        });
        this.unlockedTerms.add("albedo");
      }
    }
    step(realDtSeconds) {
      if (this.paused || this.finished || this.timeSpeed <= 0) return;
      const dt = Math.min(realDtSeconds, 0.1) * this.timeSpeed;
      if (dt <= 0) return;
      this.timeGyr = Math.min(MAX_TIME_GYR, this.timeGyr + dt * GYR_PER_SIM_SEC_AT_1X);
      for (const ev of ERA_EVENTS) {
        if (!this.triggeredEvents.has(ev.id) && this.timeGyr >= ev.triggerGyr) {
          this.triggeredEvents.add(ev.id);
          for (const term of ev.unlocksTerms) {
            this.unlockedTerms.add(term);
          }
          if (ev.perturbation) {
            this.activePerturbations.push({
              id: ev.id,
              name: ev.title,
              description: ev.subtitle,
              remainingSimSec: ev.perturbation.durationSimSec,
              totalSimSec: ev.perturbation.durationSimSec,
              volcanicMult: ev.perturbation.volcanicMult,
              weatheringMult: ev.perturbation.weatheringMult,
              tempOffsetC: ev.perturbation.tempOffsetC,
              accentColor: ev.perturbation.accentColor
            });
          }
          this.callbacks.onEraEvent?.(ev);
          break;
        }
      }
      let eventVolcMult = 1;
      let eventWeathMult = 1;
      let eventTempOffset = 0;
      for (let i = this.activePerturbations.length - 1; i >= 0; i--) {
        const p = this.activePerturbations[i];
        p.remainingSimSec -= dt;
        if (p.remainingSimSec <= 0) {
          this.activePerturbations.splice(i, 1);
        } else {
          const fade = Math.min(1, p.remainingSimSec / 1.5);
          eventVolcMult *= 1 + (p.volcanicMult - 1) * fade;
          eventWeathMult *= 1 + (p.weatheringMult - 1) * fade;
          eventTempOffset += p.tempOffsetC * fade;
        }
      }
      const lum = this.computeSolarLuminosity(this.timeGyr);
      const outgasFlux = this.volcanicSlider * eventVolcMult;
      const weatheringFlux = this.computeWeatheringFlux(this.tempC, this.co2PAL, eventWeathMult);
      const netFlux = outgasFlux - weatheringFlux;
      const co2RateOfChange = netFlux * 0.24;
      const nextLogCo2 = Math.log(this.co2PAL) + co2RateOfChange * dt;
      this.co2PAL = Math.max(0.03, Math.min(2500, Math.exp(nextLogCo2)));
      const targetIce = this.computeTargetIce(this.tempC);
      this.iceFraction += (targetIce - this.iceFraction) * Math.min(1, dt * 0.65);
      const eqTemp = this.computeEquilibriumTemp(lum, this.co2PAL, this.iceFraction, eventTempOffset);
      this.tempC += (eqTemp - this.tempC) * Math.min(1, dt * 0.85);
      this.totalSimTime += dt;
      this.tempSum += this.tempC * dt;
      this.tempSamples += dt;
      const status = this.computeStatus(this.tempC);
      if (status !== this.lastStatus) {
        this.lastStatus = status;
        this.callbacks.onWarningStateChange?.(status);
      }
      if (this.tempC >= 0 && this.tempC <= 50) {
        this.habitableSimTime += dt;
        const distFromIdeal = Math.abs(this.tempC - 15);
        const quality = Math.max(0.35, 1 - distFromIdeal / 40);
        this.score += dt * 18 * quality;
        this.crisisTimerSec = Math.max(0, this.crisisTimerSec - dt * 1.5);
        if (this.crisisTimerSec === 0) this.crisisType = "none";
      } else if (this.tempC < -12) {
        this.crisisType = "snowball";
        this.crisisTimerSec += dt;
        if (this.crisisTimerSec >= CRISIS_LIMIT_SEC) {
          this.finished = true;
          this.callbacks.onCrisis?.("snowball");
        }
      } else if (this.tempC > 62) {
        this.crisisType = "greenhouse";
        this.crisisTimerSec += dt;
        if (this.crisisTimerSec >= CRISIS_LIMIT_SEC) {
          this.finished = true;
          this.callbacks.onCrisis?.("greenhouse");
        }
      } else {
        this.crisisType = this.tempC < 0 ? "snowball" : "greenhouse";
        this.crisisTimerSec += dt * 0.35;
        if (this.crisisTimerSec >= CRISIS_LIMIT_SEC) {
          this.finished = true;
          this.callbacks.onCrisis?.(this.crisisType);
        }
      }
      this.historySampleAccum += dt;
      if (this.historySampleAccum >= 0.45) {
        this.historySampleAccum = 0;
        this.recordHistoryPoint();
      }
      if (this.timeGyr >= MAX_TIME_GYR && !this.finished) {
        this.finished = true;
        this.score += 250;
        this.recordHistoryPoint();
        this.callbacks.onVictory?.();
      }
    }
    getSnapshot() {
      const lum = this.computeSolarLuminosity(this.timeGyr);
      let eventVolcMult = 1;
      let eventWeathMult = 1;
      for (const p of this.activePerturbations) {
        const fade = Math.min(1, p.remainingSimSec / 1.5);
        eventVolcMult *= 1 + (p.volcanicMult - 1) * fade;
        eventWeathMult *= 1 + (p.weatheringMult - 1) * fade;
      }
      const outgasFlux = this.volcanicSlider * eventVolcMult;
      const weatheringFlux = this.computeWeatheringFlux(this.tempC, this.co2PAL, eventWeathMult);
      const netCo2Flux = outgasFlux - weatheringFlux;
      const balanceTilt = Math.max(-1, Math.min(1, netCo2Flux / 1.35));
      const status = this.computeStatus(this.tempC);
      return {
        timeGyr: this.timeGyr,
        displayAgeLabel: this.formatAgeLabel(this.timeGyr),
        eraName: this.getEraName(this.timeGyr),
        solarLuminosity: lum,
        solarLuminosityPct: Math.round(lum * 100),
        co2PAL: this.co2PAL,
        co2Ppm: Math.round(this.co2PAL * 280),
        tempC: this.tempC,
        iceFraction: this.iceFraction,
        albedo: 0.29 + this.iceFraction * 0.36,
        volcanicSlider: this.volcanicSlider,
        weatheringSlider: this.weatheringSlider,
        autoFeedback: this.autoFeedback,
        outgasFlux,
        weatheringFlux,
        netCo2Flux,
        balanceTilt,
        status,
        statusLabel: this.getStatusLabel(status),
        timeSpeed: this.timeSpeed,
        paused: this.paused,
        score: Math.round(this.score),
        habitablePercent: this.totalSimTime > 0.01 ? Math.round(this.habitableSimTime / this.totalSimTime * 100) : 100,
        avgTempC: this.tempSamples > 0.01 ? this.tempSum / this.tempSamples : this.tempC,
        crisisTimerSec: this.crisisTimerSec,
        crisisType: this.crisisType,
        activePerturbations: this.activePerturbations.map((p) => ({ ...p })),
        unlockedTerms: Array.from(this.unlockedTerms),
        triggeredEvents: Array.from(this.triggeredEvents),
        history: this.history
      };
    }
    computeSolarLuminosity(timeGyr) {
      return 1 / (1 + 0.4285 * ((4.5 - timeGyr) / 4.5));
    }
    computeWeatheringFlux(tempC, co2PAL, eventMult) {
      let feedbackFactor = 1;
      if (this.autoFeedback) {
        const tempFactor = Math.exp((tempC - 16) / 13.5);
        const freezeCutoff = tempC < 0 ? Math.max(0.06, 1 + tempC / 14) : 1;
        const co2Assist = Math.pow(Math.max(0.05, co2PAL), 0.08);
        feedbackFactor = Math.max(0.05, Math.min(3.4, tempFactor * freezeCutoff * co2Assist));
      }
      return this.weatheringSlider * eventMult * feedbackFactor;
    }
    computeTargetIce(tempC) {
      if (tempC >= 18) return 0.04;
      if (tempC <= -12) return 0.96;
      const norm = (18 - tempC) / 30;
      return 0.04 + 0.92 * (norm * norm * (3 - 2 * norm));
    }
    computeEquilibriumTemp(lum, co2PAL, iceFraction, eventTempOffset) {
      const solarForcing = (lum - 1) * 78;
      const greenhouseForcing = 4 * Math.log(Math.max(0.03, co2PAL));
      const albedoCooling = (iceFraction - 0.08) * -26;
      const baseTemp = 15.5 + solarForcing + greenhouseForcing + albedoCooling + eventTempOffset;
      const vaporBoost = baseTemp > 38 ? (baseTemp - 38) * 0.35 : 0;
      return Math.max(-45, Math.min(95, baseTemp + vaporBoost));
    }
    computeStatus(tempC) {
      if (tempC < 0) return "snowball";
      if (tempC < 6) return "cold-risk";
      if (tempC <= 42) return "habitable";
      if (tempC <= 50) return "hot-risk";
      return "greenhouse";
    }
    getStatusLabel(status) {
      switch (status) {
        case "snowball":
          return "SNOWBALL EARTH";
        case "cold-risk":
          return "FREEZE WARNING";
        case "habitable":
          return "HABITABLE OCEANS";
        case "hot-risk":
          return "HEAT WARNING";
        case "greenhouse":
          return "RUNAWAY GREENHOUSE";
      }
    }
    formatAgeLabel(timeGyr) {
      const yearsBeforePresent = 4.5 - timeGyr;
      if (Math.abs(yearsBeforePresent) < 0.05) return "Present Day";
      if (yearsBeforePresent > 0) return `${yearsBeforePresent.toFixed(2)} Ga Ago`;
      return `+${Math.abs(yearsBeforePresent).toFixed(2)} Ga Future`;
    }
    getEraName(timeGyr) {
      if (timeGyr < 0.7) return "Hadean / Early Archean";
      if (timeGyr < 2) return "Archean Eon";
      if (timeGyr < 3.5) return "Proterozoic Eon";
      if (timeGyr < 4) return "Neoproterozoic";
      if (timeGyr < 4.42) return "Phanerozoic Eon";
      if (timeGyr < 4.58) return "Modern Earth";
      return "Far Future Earth";
    }
    recordHistoryPoint() {
      const lum = this.computeSolarLuminosity(this.timeGyr);
      this.history.push({
        timeGyr: this.timeGyr,
        tempC: this.tempC,
        co2PAL: this.co2PAL,
        luminosityPct: lum * 100
      });
      if (this.history.length > 160) {
        this.history.shift();
      }
    }
  };

  // src/ui/hudController.ts
  var HudController = class {
    sim;
    sound;
    callbacks;
    screen = "title";
    tutorialIndex = 0;
    pausedBeforeModal = false;
    activeEvent = null;
    // Cached DOM references
    titleOverlay;
    hudLayer;
    tutorialModal;
    eventModal;
    glossaryModal;
    endModal;
    // Top telemetry
    tempValueEl;
    tempMarkerEl;
    statusBadgeEl;
    sunPctEl;
    co2ReadoutEl;
    ageReadoutEl;
    eraReadoutEl;
    scoreReadoutEl;
    activeEventsBarEl;
    crisisBarWrapEl;
    crisisBarFillEl;
    crisisLabelEl;
    // Controls
    volcanicSliderEl;
    volcanicValEl;
    weatheringSliderEl;
    weatheringValEl;
    autoFeedbackBtn;
    pauseBtn;
    speedBtns;
    scrubberEl;
    muteBtn;
    glossaryBadgeEl;
    // Sparkline
    sparkCanvas;
    sparkCtx;
    constructor(sim, sound, callbacks) {
      this.sim = sim;
      this.sound = sound;
      this.callbacks = callbacks;
      this.bindDom();
      this.wireInteractions();
    }
    getScreen() {
      return this.screen;
    }
    startFromTitle(showTutorial = true) {
      this.sound.unlockAndStartBgm();
      this.sound.playClick();
      this.titleOverlay.classList.add("hidden");
      this.hudLayer.classList.remove("hidden");
      this.sim.setPaused(false);
      this.setScreen("playing");
      if (showTutorial) {
        this.tutorialIndex = 0;
        this.renderTutorialStep();
        this.tutorialModal.classList.remove("hidden");
      } else {
        this.tutorialModal.classList.add("hidden");
      }
    }
    skipTutorial() {
      this.tutorialModal.classList.add("hidden");
      this.titleOverlay.classList.add("hidden");
      this.hudLayer.classList.remove("hidden");
      this.sim.setPaused(false);
      this.setScreen("playing");
    }
    showEraEvent(ev) {
      if (this.screen !== "playing") return;
      this.activeEvent = ev;
      this.pausedBeforeModal = this.sim.isPaused();
      this.sim.setPaused(true);
      this.sound.playPopupChime();
      document.getElementById("event-era-badge").textContent = ev.eraLabel;
      document.getElementById("event-title").textContent = ev.title;
      document.getElementById("event-subtitle").textContent = ev.subtitle;
      document.getElementById("event-summary").textContent = ev.summary;
      document.getElementById("event-realworld").textContent = ev.realWorldLink;
      document.getElementById("event-tip").textContent = ev.tip;
      const termsWrap = document.getElementById("event-terms-wrap");
      termsWrap.innerHTML = "";
      for (const termId of ev.unlocksTerms) {
        const entry = GLOSSARY_ENTRIES.find((g) => g.id === termId);
        if (entry) {
          const chip = document.createElement("span");
          chip.className = "term-chip";
          chip.textContent = `Unlocked: ${entry.term}`;
          termsWrap.appendChild(chip);
        }
      }
      this.eventModal.classList.remove("hidden");
    }
    showCrisis(type) {
      this.sim.setPaused(true);
      this.eventModal.classList.add("hidden");
      this.setScreen("gameover");
      this.sound.playWarning(type === "greenhouse");
      const snap = this.sim.getSnapshot();
      const isSnowball = type === "snowball";
      document.getElementById("end-badge").textContent = isSnowball ? "PLANETARY TIPPING POINT \xB7 SNOWBALL EARTH" : "PLANETARY TIPPING POINT \xB7 RUNAWAY GREENHOUSE";
      document.getElementById("end-title").textContent = isSnowball ? "Earth Froze Into a Global Glacier!" : "Earth\u2019s Oceans Boiled Into Steam!";
      document.getElementById("end-desc").textContent = isSnowball ? "Surface temperatures stayed below 0\xB0C too long. Bright white ice reflected sunlight (high Albedo), locking in the freeze! In real Earth history, volcanoes eventually built up enough CO\u2082 to melt the ice." : "Surface temperatures stayed above 50\xB0C too long. Excess CO\u2082 and water vapor trapped heat faster than silicate weathering could remove it\u2014similar to how Venus lost its oceans.";
      this.populateEndStats(snap);
      document.getElementById("btn-end-recover").classList.remove("hidden");
      this.endModal.classList.remove("hidden");
    }
    showVictory() {
      this.sim.setPaused(true);
      this.eventModal.classList.add("hidden");
      this.setScreen("victory");
      this.sound.playMilestoneFanfare();
      const snap = this.sim.getSnapshot();
      document.getElementById("end-badge").textContent = "MISSION COMPLETE \xB7 5 BILLION YEARS NAVIGATED";
      document.getElementById("end-title").textContent = "Earth\u2019s Geological Thermostat Succeeded!";
      document.getElementById("end-desc").textContent = "You guided Earth from the Faint Young Sun (70% brightness) all the way to +0.5 billion years in the future! By balancing volcanic CO\u2082 outgassing against rain-driven silicate weathering, you kept liquid oceans thriving across deep time.";
      this.populateEndStats(snap);
      document.getElementById("btn-end-recover").classList.add("hidden");
      this.endModal.classList.remove("hidden");
    }
    render(snap) {
      this.tempValueEl.textContent = `${snap.tempC.toFixed(1)}\xB0C`;
      const pct = Math.max(0, Math.min(100, (snap.tempC + 30) / 110 * 100));
      this.tempMarkerEl.style.left = `${pct}%`;
      this.statusBadgeEl.textContent = snap.statusLabel;
      this.statusBadgeEl.className = `status-pill status-${snap.status}`;
      this.sunPctEl.textContent = `${snap.solarLuminosityPct}%`;
      const palStr = snap.co2PAL >= 10 ? `${Math.round(snap.co2PAL)}\xD7` : `${snap.co2PAL.toFixed(1)}\xD7`;
      const ppmStr = snap.co2Ppm >= 1e4 ? `${(snap.co2Ppm / 1e3).toFixed(0)}k ppm` : `${snap.co2Ppm.toLocaleString()} ppm`;
      this.co2ReadoutEl.textContent = `${ppmStr} (${palStr})`;
      this.ageReadoutEl.textContent = snap.displayAgeLabel;
      this.eraReadoutEl.textContent = snap.eraName;
      this.scoreReadoutEl.textContent = `${snap.score}`;
      this.volcanicSliderEl.value = String(snap.volcanicSlider);
      this.volcanicValEl.textContent = `${snap.volcanicSlider.toFixed(2)}\xD7`;
      this.weatheringSliderEl.value = String(snap.weatheringSlider);
      this.weatheringValEl.textContent = `${snap.weatheringSlider.toFixed(2)}\xD7`;
      this.scrubberEl.value = snap.timeGyr.toFixed(2);
      this.autoFeedbackBtn.classList.toggle("active", snap.autoFeedback);
      this.autoFeedbackBtn.textContent = snap.autoFeedback ? "Auto-Feedback: ON" : "Auto-Feedback: OFF";
      this.pauseBtn.textContent = snap.paused ? "\u25B6 Play" : "\u23F8 Pause";
      this.speedBtns.forEach((btn) => {
        const spd = Number(btn.dataset.speed);
        btn.classList.toggle("active", !snap.paused && snap.timeSpeed === spd);
      });
      this.glossaryBadgeEl.textContent = `${snap.unlockedTerms.length}/${GLOSSARY_ENTRIES.length}`;
      if (snap.activePerturbations.length === 0) {
        this.activeEventsBarEl.innerHTML = "";
        this.activeEventsBarEl.classList.add("hidden");
      } else {
        this.activeEventsBarEl.classList.remove("hidden");
        this.activeEventsBarEl.innerHTML = snap.activePerturbations.map(
          (p) => `<span class="active-event-pill" style="border-color:${p.accentColor}">\u26A1 ${p.name} (${Math.ceil(
            p.remainingSimSec
          )}s)</span>`
        ).join("");
      }
      if (snap.crisisTimerSec > 0.2 && snap.crisisType !== "none") {
        this.crisisBarWrapEl.classList.remove("hidden");
        const frac = Math.min(100, snap.crisisTimerSec / 7 * 100);
        this.crisisBarFillEl.style.width = `${frac}%`;
        this.crisisBarFillEl.style.background = snap.crisisType === "snowball" ? "#38bdf8" : "#f97316";
        this.crisisLabelEl.textContent = snap.crisisType === "snowball" ? "\u2744 SNOWBALL FREEZE RISK \u2014 RAISE CO\u2082!" : "\u{1F525} GREENHOUSE OVERHEAT \u2014 DRAIN CO\u2082!";
      } else {
        this.crisisBarWrapEl.classList.add("hidden");
      }
      this.drawSparkline(snap);
    }
    setScreen(next) {
      this.screen = next;
      this.callbacks.onScreenChange(next);
    }
    bindDom() {
      this.titleOverlay = document.getElementById("title-overlay");
      this.hudLayer = document.getElementById("hud-layer");
      this.tutorialModal = document.getElementById("tutorial-coach");
      this.eventModal = document.getElementById("event-modal");
      this.glossaryModal = document.getElementById("glossary-modal");
      this.endModal = document.getElementById("end-modal");
      this.tempValueEl = document.getElementById("temp-value");
      this.tempMarkerEl = document.getElementById("temp-marker");
      this.statusBadgeEl = document.getElementById("status-badge");
      this.sunPctEl = document.getElementById("sun-pct");
      this.co2ReadoutEl = document.getElementById("co2-readout");
      this.ageReadoutEl = document.getElementById("age-readout");
      this.eraReadoutEl = document.getElementById("era-readout");
      this.scoreReadoutEl = document.getElementById("score-readout");
      this.activeEventsBarEl = document.getElementById("active-events-bar");
      this.crisisBarWrapEl = document.getElementById("crisis-bar-wrap");
      this.crisisBarFillEl = document.getElementById("crisis-bar-fill");
      this.crisisLabelEl = document.getElementById("crisis-label");
      this.volcanicSliderEl = document.getElementById("slider-volcanic");
      this.volcanicValEl = document.getElementById("val-volcanic");
      this.weatheringSliderEl = document.getElementById("slider-weathering");
      this.weatheringValEl = document.getElementById("val-weathering");
      this.autoFeedbackBtn = document.getElementById("btn-auto-feedback");
      this.pauseBtn = document.getElementById("btn-pause");
      this.speedBtns = document.querySelectorAll(".speed-btn");
      this.scrubberEl = document.getElementById("time-scrubber");
      this.muteBtn = document.getElementById("btn-mute");
      this.glossaryBadgeEl = document.getElementById("glossary-count");
      this.sparkCanvas = document.getElementById("sparkline-canvas");
      this.sparkCtx = this.sparkCanvas.getContext("2d");
    }
    wireInteractions() {
      document.getElementById("btn-start-sim")?.addEventListener("click", () => {
        this.startFromTitle(true);
      });
      document.getElementById("btn-start-skip")?.addEventListener("click", () => {
        this.startFromTitle(false);
      });
      document.getElementById("btn-tut-next")?.addEventListener("click", () => {
        this.sound.playClick();
        if (this.tutorialIndex < TUTORIAL_STEPS.length - 1) {
          this.tutorialIndex++;
          this.renderTutorialStep();
        } else {
          this.skipTutorial();
        }
      });
      document.getElementById("btn-tut-skip")?.addEventListener("click", () => {
        this.sound.playClick();
        this.skipTutorial();
      });
      document.getElementById("btn-event-close")?.addEventListener("click", () => {
        this.sound.playClick();
        this.eventModal.classList.add("hidden");
        this.activeEvent = null;
        if (!this.pausedBeforeModal) {
          this.sim.setPaused(false);
        }
      });
      this.volcanicSliderEl.addEventListener("input", () => {
        const val = parseFloat(this.volcanicSliderEl.value);
        this.sim.setVolcanicSlider(val);
        this.sound.playTick(0.8 + val * 0.25);
      });
      document.getElementById("btn-volc-minus")?.addEventListener("click", () => {
        this.sim.setVolcanicSlider(this.sim.getSnapshot().volcanicSlider - 0.15);
        this.sound.playTick(0.85);
      });
      document.getElementById("btn-volc-plus")?.addEventListener("click", () => {
        this.sim.setVolcanicSlider(this.sim.getSnapshot().volcanicSlider + 0.15);
        this.sound.playTick(1.15);
      });
      this.weatheringSliderEl.addEventListener("input", () => {
        const val = parseFloat(this.weatheringSliderEl.value);
        this.sim.setWeatheringSlider(val);
        this.sound.playTick(0.8 + val * 0.25);
      });
      document.getElementById("btn-weath-minus")?.addEventListener("click", () => {
        this.sim.setWeatheringSlider(this.sim.getSnapshot().weatheringSlider - 0.15);
        this.sound.playTick(0.85);
      });
      document.getElementById("btn-weath-plus")?.addEventListener("click", () => {
        this.sim.setWeatheringSlider(this.sim.getSnapshot().weatheringSlider + 0.15);
        this.sound.playTick(1.15);
      });
      this.autoFeedbackBtn.addEventListener("click", () => {
        const next = !this.sim.getSnapshot().autoFeedback;
        this.sim.setAutoFeedback(next);
        this.sound.playClick();
      });
      this.pauseBtn.addEventListener("click", () => {
        this.sim.setPaused(!this.sim.isPaused());
        this.sound.playClick();
      });
      this.speedBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const spd = Number(btn.dataset.speed) || 1;
          this.sim.setTimeSpeed(spd);
          this.sound.playClick();
        });
      });
      this.scrubberEl.addEventListener("input", () => {
        const target = parseFloat(this.scrubberEl.value);
        this.sim.scrubTo(target);
        this.sound.playTick(1);
      });
      document.querySelectorAll(".exp-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const expId = btn.dataset.exp;
          if (expId) {
            this.sim.triggerExperiment(expId);
            this.sound.playPopupChime();
          }
        });
      });
      document.getElementById("btn-glossary")?.addEventListener("click", () => {
        this.sound.playClick();
        this.openGlossary();
      });
      document.getElementById("btn-glossary-close")?.addEventListener("click", () => {
        this.sound.playClick();
        this.glossaryModal.classList.add("hidden");
        if (!this.pausedBeforeModal && this.screen === "playing" && !this.activeEvent) {
          this.sim.setPaused(false);
        }
      });
      this.muteBtn.addEventListener("click", () => {
        const muted = this.sound.toggleMute();
        this.muteBtn.textContent = muted ? "\u{1F507} Muted" : "\u{1F50A} Audio";
      });
      document.getElementById("btn-reset")?.addEventListener("click", () => {
        this.sound.playClick();
        this.sim.reset();
        this.eventModal.classList.add("hidden");
        this.endModal.classList.add("hidden");
        this.setScreen("playing");
      });
      document.getElementById("btn-end-restart")?.addEventListener("click", () => {
        this.sound.playClick();
        this.endModal.classList.add("hidden");
        this.sim.reset();
        this.setScreen("playing");
      });
      document.getElementById("btn-end-recover")?.addEventListener("click", () => {
        this.sound.playClick();
        this.endModal.classList.add("hidden");
        this.sim.stabilizeRecovery();
        this.setScreen("playing");
      });
    }
    renderTutorialStep() {
      const step = TUTORIAL_STEPS[this.tutorialIndex];
      document.getElementById("tut-badge").textContent = step.badge;
      document.getElementById("tut-title").textContent = step.title;
      document.getElementById("tut-body").textContent = step.body;
      document.getElementById("btn-tut-next").textContent = step.ctaLabel;
      const dotsWrap = document.getElementById("tut-dots");
      dotsWrap.innerHTML = TUTORIAL_STEPS.map(
        (_, i) => `<span class="tut-dot ${i === this.tutorialIndex ? "active" : ""}"></span>`
      ).join("");
    }
    openGlossary() {
      this.pausedBeforeModal = this.sim.isPaused();
      this.sim.setPaused(true);
      const unlocked = new Set(this.sim.getSnapshot().unlockedTerms);
      const listEl = document.getElementById("glossary-list");
      listEl.innerHTML = GLOSSARY_ENTRIES.map((entry) => {
        const isUnlocked = unlocked.has(entry.id);
        return `
        <div class="glossary-card ${isUnlocked ? "unlocked" : "locked"}">
          <div class="glossary-card-head">
            <span class="glossary-term">${entry.term}</span>
            <span class="glossary-cat cat-${entry.category.toLowerCase()}">${entry.category}</span>
          </div>
          <p class="glossary-def">${entry.shortDef}</p>
          <p class="glossary-analogy"><strong>Everyday Analogy:</strong> ${entry.analogy}</p>
        </div>
      `;
      }).join("");
      this.glossaryModal.classList.remove("hidden");
    }
    populateEndStats(snap) {
      document.getElementById("end-stat-score").textContent = `${snap.score}`;
      document.getElementById("end-stat-hab").textContent = `${snap.habitablePercent}%`;
      document.getElementById("end-stat-temp").textContent = `${snap.avgTempC.toFixed(1)}\xB0C`;
      document.getElementById("end-stat-terms").textContent = `${snap.unlockedTerms.length}/${GLOSSARY_ENTRIES.length}`;
    }
    drawSparkline(snap) {
      const ctx = this.sparkCtx;
      if (!ctx) return;
      const w = this.sparkCanvas.width;
      const h = this.sparkCanvas.height;
      ctx.clearRect(0, 0, w, h);
      const tempToY = (t) => h - (t + 25) / 100 * h;
      const y50 = tempToY(50);
      const y0 = tempToY(0);
      ctx.fillStyle = "rgba(16, 185, 129, 0.16)";
      ctx.fillRect(0, y50, w, y0 - y50);
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, y0);
      ctx.lineTo(w, y0);
      ctx.stroke();
      ctx.strokeStyle = "rgba(251, 146, 60, 0.45)";
      ctx.beginPath();
      ctx.moveTo(0, y50);
      ctx.lineTo(w, y50);
      ctx.stroke();
      ctx.setLineDash([]);
      const pts = snap.history;
      if (pts.length < 2) return;
      ctx.strokeStyle = "rgba(251, 191, 36, 0.8)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      pts.forEach((pt, idx) => {
        const x = idx / (pts.length - 1) * w;
        const logNorm = Math.max(0, Math.min(1, (Math.log(Math.max(0.04, pt.co2PAL)) + 3.2) / 10.5));
        const y = h - 6 - logNorm * (h - 12);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      pts.forEach((pt, idx) => {
        const x = idx / (pts.length - 1) * w;
        const y = Math.max(3, Math.min(h - 3, tempToY(pt.tempC)));
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const sound = new SoundEngine();
    void sound.preload();
    let hud;
    const sim = new ThermostatSim({
      onEraEvent: (ev) => {
        hud?.showEraEvent(ev);
      },
      onCrisis: (type) => {
        hud?.showCrisis(type);
      },
      onVictory: () => {
        hud?.showVictory();
      },
      onWarningStateChange: (status) => {
        if (status === "snowball" || status === "cold-risk") {
          sound.playWarning(false);
        } else if (status === "greenhouse" || status === "hot-risk") {
          sound.playWarning(true);
        }
      }
    });
    sim.setPaused(true);
    const planetScene = new PlanetScene();
    const container = document.getElementById("game-root");
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: container,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#050b18",
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      scene: [planetScene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.style.touchAction = "none";
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    const syncStateHandle = () => {
      const snap = sim.getSnapshot();
      const screen = hud ? hud.getScreen() : "title";
      if (window.game) {
        window.game.state = {
          screen,
          score: snap.score,
          lives: snap.crisisType === "none" ? 1 : 0,
          player: {
            tempC: Number(snap.tempC.toFixed(2)),
            co2PAL: Number(snap.co2PAL.toFixed(2)),
            timeGyr: Number(snap.timeGyr.toFixed(3)),
            status: snap.status,
            autoFeedback: snap.autoFeedback
          },
          sim: snap
        };
      }
    };
    hud = new HudController(sim, sound, {
      onScreenChange: () => {
        syncStateHandle();
      }
    });
    const enableTitleCta = () => {
      const startBtn = document.getElementById("btn-start-sim");
      const skipBtn = document.getElementById("btn-start-skip");
      if (startBtn) startBtn.disabled = false;
      if (skipBtn) skipBtn.disabled = false;
      const snap = sim.getSnapshot();
      planetScene.setSnapshot(snap);
      hud.render(snap);
      syncStateHandle();
    };
    game.events.once("planet-scene-ready", enableTitleCta);
    game.events.on("step", (_time, delta) => {
      const dtSec = Math.min(delta / 1e3, 0.1);
      sim.step(dtSec);
      const snap = sim.getSnapshot();
      planetScene.setSnapshot(snap);
      hud.render(snap);
      syncStateHandle();
    });
    window.addEventListener("keydown", (e) => {
      if (hud.getScreen() !== "playing") return;
      if (e.code === "Space") {
        e.preventDefault();
        sim.setPaused(!sim.isPaused());
        sound.playClick();
      } else if (e.key === "1") {
        sim.setTimeSpeed(1);
      } else if (e.key === "2") {
        sim.setTimeSpeed(2);
      } else if (e.key === "3" || e.key === "5") {
        sim.setTimeSpeed(5);
      }
    });
    const initialSnap = sim.getSnapshot();
    window.game = {
      state: {
        screen: "title",
        score: 0,
        lives: 1,
        player: {
          tempC: initialSnap.tempC,
          co2PAL: initialSnap.co2PAL,
          timeGyr: initialSnap.timeGyr,
          status: initialSnap.status,
          autoFeedback: initialSnap.autoFeedback
        },
        sim: initialSnap
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        const snap = sim.getSnapshot();
        planetScene.setSnapshot(snap);
        hud.render(snap);
        syncStateHandle();
      },
      pause() {
        sim.setPaused(true);
        syncStateHandle();
      },
      resume() {
        sim.setPaused(false);
        syncStateHandle();
      },
      startGame() {
        hud.startFromTitle(true);
      },
      skipTutorial() {
        hud.skipTutorial();
      },
      triggerExperiment(id) {
        sim.triggerExperiment(id);
        syncStateHandle();
      },
      setControls(opts) {
        if (typeof opts.volcanic === "number") sim.setVolcanicSlider(opts.volcanic);
        if (typeof opts.weathering === "number") sim.setWeatheringSlider(opts.weathering);
        if (typeof opts.autoFeedback === "boolean") sim.setAutoFeedback(opts.autoFeedback);
        if (typeof opts.speed === "number") sim.setTimeSpeed(opts.speed);
        const snap = sim.getSnapshot();
        planetScene.setSnapshot(snap);
        hud.render(snap);
        syncStateHandle();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTN0Z0FvOC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8vc291bmRFbmdpbmUudHMiLCAiLi4vc3JjL3NjZW5lcy9QbGFuZXRTY2VuZS50cyIsICIuLi9zcmMvZGF0YS9lZHVjYXRpb24udHMiLCAiLi4vc3JjL3NpbS90aGVybW9zdGF0U2ltLnRzIiwgIi4uL3NyYy91aS9odWRDb250cm9sbGVyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFNvdW5kRW5naW5lIH0gZnJvbSAnLi9hdWRpby9zb3VuZEVuZ2luZSc7XG5pbXBvcnQgeyBQbGFuZXRTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1BsYW5ldFNjZW5lJztcbmltcG9ydCB7IFRoZXJtb3N0YXRTaW0gfSBmcm9tICcuL3NpbS90aGVybW9zdGF0U2ltJztcbmltcG9ydCB7IEV4cGVyaW1lbnRJZCwgU2NyZWVuU3RhdGUgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL3VpL2h1ZENvbnRyb2xsZXInO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGZvciBsb2NhbCBvZmZsaW5lIGZvbnRzIGJlZm9yZSBpbml0aWFsaXppbmcgUGhhc2VyIHRleHRcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCBncmFjZWZ1bGx5IGlmIGZvbnRzIEFQSSByZWplY3RzXG4gICAgfVxuICB9XG5cbiAgY29uc3Qgc291bmQgPSBuZXcgU291bmRFbmdpbmUoKTtcbiAgdm9pZCBzb3VuZC5wcmVsb2FkKCk7XG5cbiAgbGV0IGh1ZCE6IEh1ZENvbnRyb2xsZXI7XG5cbiAgY29uc3Qgc2ltID0gbmV3IFRoZXJtb3N0YXRTaW0oe1xuICAgIG9uRXJhRXZlbnQ6IChldikgPT4ge1xuICAgICAgaHVkPy5zaG93RXJhRXZlbnQoZXYpO1xuICAgIH0sXG4gICAgb25DcmlzaXM6ICh0eXBlKSA9PiB7XG4gICAgICBodWQ/LnNob3dDcmlzaXModHlwZSk7XG4gICAgfSxcbiAgICBvblZpY3Rvcnk6ICgpID0+IHtcbiAgICAgIGh1ZD8uc2hvd1ZpY3RvcnkoKTtcbiAgICB9LFxuICAgIG9uV2FybmluZ1N0YXRlQ2hhbmdlOiAoc3RhdHVzKSA9PiB7XG4gICAgICBpZiAoc3RhdHVzID09PSAnc25vd2JhbGwnIHx8IHN0YXR1cyA9PT0gJ2NvbGQtcmlzaycpIHtcbiAgICAgICAgc291bmQucGxheVdhcm5pbmcoZmFsc2UpO1xuICAgICAgfSBlbHNlIGlmIChzdGF0dXMgPT09ICdncmVlbmhvdXNlJyB8fCBzdGF0dXMgPT09ICdob3QtcmlzaycpIHtcbiAgICAgICAgc291bmQucGxheVdhcm5pbmcodHJ1ZSk7XG4gICAgICB9XG4gICAgfSxcbiAgfSk7XG5cbiAgLy8gU3RhcnQgcGF1c2VkIHdoaWxlIG9uIFRpdGxlIHNjcmVlbiAoc3RpbGwgcmVuZGVycyBsaXZlIEVhcnRoICYgU3VuISlcbiAgc2ltLnNldFBhdXNlZCh0cnVlKTtcblxuICBjb25zdCBwbGFuZXRTY2VuZSA9IG5ldyBQbGFuZXRTY2VuZSgpO1xuXG4gIGNvbnN0IGNvbnRhaW5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLXJvb3QnKSBhcyBIVE1MRWxlbWVudDtcbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiBjb250YWluZXIsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNTBiMTgnLFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgc2NlbmU6IFtwbGFuZXRTY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuc3R5bGUudG91Y2hBY3Rpb24gPSAnbm9uZSc7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgY29uc3Qgc3luY1N0YXRlSGFuZGxlID0gKCk6IHZvaWQgPT4ge1xuICAgIGNvbnN0IHNuYXAgPSBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICBjb25zdCBzY3JlZW46IFNjcmVlblN0YXRlID0gaHVkID8gaHVkLmdldFNjcmVlbigpIDogJ3RpdGxlJztcbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlID0ge1xuICAgICAgICBzY3JlZW4sXG4gICAgICAgIHNjb3JlOiBzbmFwLnNjb3JlLFxuICAgICAgICBsaXZlczogc25hcC5jcmlzaXNUeXBlID09PSAnbm9uZScgPyAxIDogMCxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgdGVtcEM6IE51bWJlcihzbmFwLnRlbXBDLnRvRml4ZWQoMikpLFxuICAgICAgICAgIGNvMlBBTDogTnVtYmVyKHNuYXAuY28yUEFMLnRvRml4ZWQoMikpLFxuICAgICAgICAgIHRpbWVHeXI6IE51bWJlcihzbmFwLnRpbWVHeXIudG9GaXhlZCgzKSksXG4gICAgICAgICAgc3RhdHVzOiBzbmFwLnN0YXR1cyxcbiAgICAgICAgICBhdXRvRmVlZGJhY2s6IHNuYXAuYXV0b0ZlZWRiYWNrLFxuICAgICAgICB9LFxuICAgICAgICBzaW06IHNuYXAsXG4gICAgICB9O1xuICAgIH1cbiAgfTtcblxuICBodWQgPSBuZXcgSHVkQ29udHJvbGxlcihzaW0sIHNvdW5kLCB7XG4gICAgb25TY3JlZW5DaGFuZ2U6ICgpID0+IHtcbiAgICAgIHN5bmNTdGF0ZUhhbmRsZSgpO1xuICAgIH0sXG4gIH0pO1xuXG4gIC8vIEVuYWJsZSB0aXRsZSBDVEEgb25jZSBzY2VuZSBpcyBib290ZWRcbiAgY29uc3QgZW5hYmxlVGl0bGVDdGEgPSAoKSA9PiB7XG4gICAgY29uc3Qgc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LXNpbScpIGFzIEhUTUxCdXR0b25FbGVtZW50IHwgbnVsbDtcbiAgICBjb25zdCBza2lwQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1za2lwJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsO1xuICAgIGlmIChzdGFydEJ0bikgc3RhcnRCdG4uZGlzYWJsZWQgPSBmYWxzZTtcbiAgICBpZiAoc2tpcEJ0bikgc2tpcEJ0bi5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHNuYXAgPSBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICBwbGFuZXRTY2VuZS5zZXRTbmFwc2hvdChzbmFwKTtcbiAgICBodWQucmVuZGVyKHNuYXApO1xuICAgIHN5bmNTdGF0ZUhhbmRsZSgpO1xuICB9O1xuXG4gIGdhbWUuZXZlbnRzLm9uY2UoJ3BsYW5ldC1zY2VuZS1yZWFkeScsIGVuYWJsZVRpdGxlQ3RhKTtcblxuICAvLyBNYWluIHNpbXVsYXRpb24gbG9vcCBzeW5jaHJvbml6ZWQgdG8gUGhhc2VyIHN0ZXBcbiAgZ2FtZS5ldmVudHMub24oJ3N0ZXAnLCAoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcikgPT4ge1xuICAgIGNvbnN0IGR0U2VjID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjEpO1xuICAgIHNpbS5zdGVwKGR0U2VjKTtcbiAgICBjb25zdCBzbmFwID0gc2ltLmdldFNuYXBzaG90KCk7XG4gICAgcGxhbmV0U2NlbmUuc2V0U25hcHNob3Qoc25hcCk7XG4gICAgaHVkLnJlbmRlcihzbmFwKTtcbiAgICBzeW5jU3RhdGVIYW5kbGUoKTtcbiAgfSk7XG5cbiAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIGZvciBkZXNrdG9wIGNvbnZlbmllbmNlXG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICBpZiAoaHVkLmdldFNjcmVlbigpICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAoZS5jb2RlID09PSAnU3BhY2UnKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBzaW0uc2V0UGF1c2VkKCFzaW0uaXNQYXVzZWQoKSk7XG4gICAgICBzb3VuZC5wbGF5Q2xpY2soKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMScpIHtcbiAgICAgIHNpbS5zZXRUaW1lU3BlZWQoMSk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzInKSB7XG4gICAgICBzaW0uc2V0VGltZVNwZWVkKDIpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICczJyB8fCBlLmtleSA9PT0gJzUnKSB7XG4gICAgICBzaW0uc2V0VGltZVNwZWVkKDUpO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgZGVidWcgJiBwbGF5dGVzdCBoYW5kbGUgb24gd2luZG93LmdhbWVcbiAgY29uc3QgaW5pdGlhbFNuYXAgPSBzaW0uZ2V0U25hcHNob3QoKTtcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgc3RhdGU6IHtcbiAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgIHNjb3JlOiAwLFxuICAgICAgbGl2ZXM6IDEsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgdGVtcEM6IGluaXRpYWxTbmFwLnRlbXBDLFxuICAgICAgICBjbzJQQUw6IGluaXRpYWxTbmFwLmNvMlBBTCxcbiAgICAgICAgdGltZUd5cjogaW5pdGlhbFNuYXAudGltZUd5cixcbiAgICAgICAgc3RhdHVzOiBpbml0aWFsU25hcC5zdGF0dXMsXG4gICAgICAgIGF1dG9GZWVkYmFjazogaW5pdGlhbFNuYXAuYXV0b0ZlZWRiYWNrLFxuICAgICAgfSxcbiAgICAgIHNpbTogaW5pdGlhbFNuYXAsXG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gMC4wNSkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2ltLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgICAgY29uc3Qgc25hcCA9IHNpbS5nZXRTbmFwc2hvdCgpO1xuICAgICAgcGxhbmV0U2NlbmUuc2V0U25hcHNob3Qoc25hcCk7XG4gICAgICBodWQucmVuZGVyKHNuYXApO1xuICAgICAgc3luY1N0YXRlSGFuZGxlKCk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNpbS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgICBzeW5jU3RhdGVIYW5kbGUoKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNpbS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgICAgc3luY1N0YXRlSGFuZGxlKCk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBodWQuc3RhcnRGcm9tVGl0bGUodHJ1ZSk7XG4gICAgfSxcbiAgICBza2lwVHV0b3JpYWwoKSB7XG4gICAgICBodWQuc2tpcFR1dG9yaWFsKCk7XG4gICAgfSxcbiAgICB0cmlnZ2VyRXhwZXJpbWVudChpZDogRXhwZXJpbWVudElkKSB7XG4gICAgICBzaW0udHJpZ2dlckV4cGVyaW1lbnQoaWQpO1xuICAgICAgc3luY1N0YXRlSGFuZGxlKCk7XG4gICAgfSxcbiAgICBzZXRDb250cm9scyhvcHRzKSB7XG4gICAgICBpZiAodHlwZW9mIG9wdHMudm9sY2FuaWMgPT09ICdudW1iZXInKSBzaW0uc2V0Vm9sY2FuaWNTbGlkZXIob3B0cy52b2xjYW5pYyk7XG4gICAgICBpZiAodHlwZW9mIG9wdHMud2VhdGhlcmluZyA9PT0gJ251bWJlcicpIHNpbS5zZXRXZWF0aGVyaW5nU2xpZGVyKG9wdHMud2VhdGhlcmluZyk7XG4gICAgICBpZiAodHlwZW9mIG9wdHMuYXV0b0ZlZWRiYWNrID09PSAnYm9vbGVhbicpIHNpbS5zZXRBdXRvRmVlZGJhY2sob3B0cy5hdXRvRmVlZGJhY2spO1xuICAgICAgaWYgKHR5cGVvZiBvcHRzLnNwZWVkID09PSAnbnVtYmVyJykgc2ltLnNldFRpbWVTcGVlZChvcHRzLnNwZWVkKTtcbiAgICAgIGNvbnN0IHNuYXAgPSBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICAgIHBsYW5ldFNjZW5lLnNldFNuYXBzaG90KHNuYXApO1xuICAgICAgaHVkLnJlbmRlcihzbmFwKTtcbiAgICAgIHN5bmNTdGF0ZUhhbmRsZSgpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIFNvdW5kRW5naW5lIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGJnbUxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0VGlja1RpbWUgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzIsXG4gICAgICBzZnhWb2x1bWU6IDAuNTUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2RlZXAtdGltZS10aGVybW9zdGF0LW11dGUnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXMgPSBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vY29zbWljX3RoZXJtb3N0YXRfYmdtLm1wMycsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gcmVzLmxvYWRlZC5pbmNsdWRlcygnYmdtJyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICh0aGlzLmJnbUxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA5MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBuZXh0TXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW5leHRNdXRlZCAmJiB0aGlzLmJnbUxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICAgIHJldHVybiBuZXh0TXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgcGxheVRpY2socGl0Y2hGYWN0b3IgPSAxLjApOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBpZiAobm93IC0gdGhpcy5sYXN0VGlja1RpbWUgPCA0NSkgcmV0dXJuO1xuICAgIHRoaXMubGFzdFRpY2tUaW1lID0gbm93O1xuXG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhb3V0KSByZXR1cm47XG5cbiAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg1MjAgKiBwaXRjaEZhY3RvciwgdCk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDc2MCAqIHBpdGNoRmFjdG9yLCB0ICsgMC4wMzUpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTEsIHQgKyAwLjAwOCk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjA1NSk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KHQpO1xuICAgIG9zYy5zdG9wKHQgKyAwLjA2KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYXVkaW8uaXNNdXRlZCgpKSByZXR1cm47XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhb3V0KSByZXR1cm47XG5cbiAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNDIwLCB0KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNjQwLCB0ICsgMC4wNSk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNSwgdCArIDAuMDEpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4wOCk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KHQpO1xuICAgIG9zYy5zdG9wKHQgKyAwLjA5KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5UG9wdXBDaGltZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQpIHJldHVybjtcblxuICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgbm90ZXMgPSBbNTIzLjI1LCA2NTkuMjUsIDc4My45OV07IC8vIEM1IC0gRTUgLSBHNVxuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQgKyBpZHggKiAwLjA2KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCArIGlkeCAqIDAuMDYpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTMsIHQgKyBpZHggKiAwLjA2ICsgMC4wMTUpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyBpZHggKiAwLjA2ICsgMC4zMik7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KHQgKyBpZHggKiAwLjA2KTtcbiAgICAgIG9zYy5zdG9wKHQgKyBpZHggKiAwLjA2ICsgMC4zNCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVdhcm5pbmcoaXNIb3Q6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQpIHJldHVybjtcblxuICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3QgYmFzZSA9IGlzSG90ID8gMzMwIDogMjYwO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjsgaSsrKSB7XG4gICAgICBjb25zdCBzdGFydCA9IHQgKyBpICogMC4xNDtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoYmFzZSwgc3RhcnQpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZShpc0hvdCA/IGJhc2UgKiAxLjE1IDogYmFzZSAqIDAuODUsIHN0YXJ0ICsgMC4xKTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgc3RhcnQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTYsIHN0YXJ0ICsgMC4wMik7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgc3RhcnQgKyAwLjEyKTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQoc3RhcnQpO1xuICAgICAgb3NjLnN0b3Aoc3RhcnQgKyAwLjEzKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheU1pbGVzdG9uZUZhbmZhcmUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYXVkaW8uaXNNdXRlZCgpKSByZXR1cm47XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhb3V0KSByZXR1cm47XG5cbiAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG5vdGVzID0gWzM5Mi4wLCA1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjVdO1xuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgc3RhcnQgPSB0ICsgaWR4ICogMC4wODU7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHN0YXJ0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgc3RhcnQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTQsIHN0YXJ0ICsgMC4wMik7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgc3RhcnQgKyAwLjUyKTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQoc3RhcnQpO1xuICAgICAgb3NjLnN0b3Aoc3RhcnQgKyAwLjU1KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8uZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgU2ltdWxhdGlvblNuYXBzaG90IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgU3RhckRvdCB7XG4gIHhGcmFjOiBudW1iZXI7XG4gIHlGcmFjOiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgUGxhbmV0U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc3VuR2xvd0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzdW5TcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc3VuTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIHJheXNHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaGFsb0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBlYXJ0aEx1c2ghOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZWFydGhTbm93ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGVhcnRoSG90ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIHByaXZhdGUgbG9vcEFycm93c0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzY2FsZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIHZvbGNhbmljQmFkZ2VUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgd2VhdGhlcmluZ0JhZGdlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxlZnRQYW5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcmlnaHRQYW5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2NhbGVTdGF0dXNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBzdGFyczogU3RhckRvdFtdID0gW107XG4gIHByaXZhdGUgc3RhckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIGxhdGVzdFNuYXBzaG90OiBTaW11bGF0aW9uU25hcHNob3QgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBhbmltVGltZSA9IDA7XG4gIHByaXZhdGUgc21vb3RoVGlsdCA9IDA7XG5cbiAgLy8gTGF5b3V0IGdlb21ldHJ5IGNvbXB1dGVkIGZyb20gdmlld3BvcnRcbiAgcHJpdmF0ZSBsYXlvdXQgPSB7XG4gICAgdzogMTI4MCxcbiAgICBoOiA3MjAsXG4gICAgc3VuWDogMjAwLFxuICAgIHN1blk6IDE5MCxcbiAgICBzdW5CYXNlU2NhbGU6IDAuNDIsXG4gICAgZWFydGhYOiA2NDAsXG4gICAgZWFydGhZOiAzMTAsXG4gICAgZWFydGhSYWRpdXM6IDExOCxcbiAgICBzY2FsZUNlbnRlclg6IDY0MCxcbiAgICBzY2FsZUNlbnRlclk6IDUwNSxcbiAgICBzY2FsZUhhbGZCZWFtOiAxMzIsXG4gICAgaXNQb3J0cmFpdDogZmFsc2UsXG4gICAgaXNDb21wYWN0OiBmYWxzZSxcbiAgfTtcblxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ1BsYW5ldFNjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NwYWNlLWJnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9zcGFjZV9iYWNrZHJvcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N1bi1zcHJpdGUnLCAnYXNzZXRzL3Nwcml0ZXMvc3VuLnBuZycpO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnZWFydGgtc3RhdGVzJywgJ2Fzc2V0cy9zcHJpdGVzL2VhcnRoX3N0YXRlc180eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5hbmltVGltZSA9IDA7XG4gICAgdGhpcy5zbW9vdGhUaWx0ID0gMDtcblxuICAgIC8vIEJhY2tncm91bmRcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc3BhY2UtYmcnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuXG4gICAgLy8gU3VidGxlIHR3aW5rbGluZyBzdGFyc1xuICAgIHRoaXMuc3RhcnMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQyOyBpKyspIHtcbiAgICAgIHRoaXMuc3RhcnMucHVzaCh7XG4gICAgICAgIHhGcmFjOiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB5RnJhYzogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgcmFkaXVzOiAwLjggKyBNYXRoLnJhbmRvbSgpICogMS40LFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICBzcGVlZDogMS4wICsgTWF0aC5yYW5kb20oKSAqIDIuMixcbiAgICAgIH0pO1xuICAgIH1cbiAgICB0aGlzLnN0YXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEpO1xuXG4gICAgLy8gU29sYXIgcmF5cyAmIGdsb3cgYmVoaW5kIFN1blxuICAgIHRoaXMucmF5c0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5zdW5HbG93R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKTtcbiAgICB0aGlzLnN1blNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzdW4tc3ByaXRlJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCg0KTtcbiAgICB0aGlzLnN1bkxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTVU4gNzAlJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyNmZGU2OGEnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDgsIDE1LCAzMiwgMC43MiknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDMgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMClcbiAgICAgIC5zZXREZXB0aCg1KTtcblxuICAgIC8vIEF0bW9zcGhlcmljIENPMiBoYWxvXG4gICAgdGhpcy5oYWxvR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KTtcblxuICAgIC8vIExheWVyZWQgRWFydGggZ2xvYmVzIGZvciBzbW9vdGggY2xpbWF0ZSBjcm9zc2ZhZGVcbiAgICB0aGlzLmVhcnRoTHVzaCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdlYXJ0aC1zdGF0ZXMnLCAwKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDcpO1xuICAgIHRoaXMuZWFydGhTbm93ID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2VhcnRoLXN0YXRlcycsIDEpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoOCkuc2V0QWxwaGEoMCk7XG4gICAgdGhpcy5lYXJ0aEhvdCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdlYXJ0aC1zdGF0ZXMnLCAyKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDkpLnNldEFscGhhKDApO1xuXG4gICAgLy8gVm9sY2FuaWMgJiBXZWF0aGVyaW5nIGZlZWRiYWNrIGxvb3AgYXJyb3dzXG4gICAgdGhpcy5sb29wQXJyb3dzR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMCk7XG5cbiAgICB0aGlzLnZvbGNhbmljQmFkZ2VUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdWT0xDQU5JQyBDT1x1MjA4MiBcdTIxOTFcXG4xLjBcdTAwRDcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZkYmE3NCcsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgxNSwgMjMsIDQyLCAwLjgpJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA4LCB5OiA0IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMSk7XG5cbiAgICB0aGlzLndlYXRoZXJpbmdCYWRnZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1JBSU4gV0VBVEhFUklORyBcdTIxOTNcXG4xLjBcdTAwRDcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnIzY3ZThmOScsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgxNSwgMjMsIDQyLCAwLjgpJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA4LCB5OiA0IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMSk7XG5cbiAgICAvLyBCYWxhbmNlIFNjYWxlIC8gRnVsY3J1bSBncmFwaGljcyAmIGxhYmVsc1xuICAgIHRoaXMuc2NhbGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEyKTtcblxuICAgIHRoaXMubGVmdFBhblRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0NPXHUyMDgyIElOXFxuMS4wXHUwMEQ3Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyNmZWQ3YWEnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMyk7XG5cbiAgICB0aGlzLnJpZ2h0UGFuVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQ09cdTIwODIgT1VUXFxuMS4wXHUwMEQ3Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyNhNWYzZmMnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMyk7XG5cbiAgICB0aGlzLnNjYWxlU3RhdHVzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnVEhFUk1PU1RBVCBCQUxBTkNFRCBcdTI3MTMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnIzZlZTdiNycsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoOCwgMTUsIDMyLCAwLjg0KScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogMTAsIHk6IDQgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDEzKTtcblxuICAgIC8vIFJlc3BvbnNpdmUgcmVzaXplIGhhbmRsaW5nXG4gICAgdGhpcy5hcHBseUxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmFwcGx5TGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmdhbWUuZXZlbnRzLmVtaXQoJ3BsYW5ldC1zY2VuZS1yZWFkeScpO1xuICB9XG5cbiAgcHVibGljIHNldFNuYXBzaG90KHNuYXBzaG90OiBTaW11bGF0aW9uU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLmxhdGVzdFNuYXBzaG90ID0gc25hcHNob3Q7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5hbmltVGltZSArPSBkdDtcblxuICAgIHRoaXMuZHJhd1N0YXJzKCk7XG4gICAgaWYgKCF0aGlzLmxhdGVzdFNuYXBzaG90KSByZXR1cm47XG5cbiAgICBjb25zdCBzID0gdGhpcy5sYXRlc3RTbmFwc2hvdDtcblxuICAgIC8vIDEuIFVwZGF0ZSBTdW4gc2l6ZSwgYnJpZ2h0bmVzcywgYW5kIHJheXNcbiAgICBjb25zdCBsdW1Ob3JtID0gKHMuc29sYXJMdW1pbm9zaXR5IC0gMC43KSAvIDAuMzU7IC8vIDAgYXQgNzAlLCAxIGF0IDEwNSVcbiAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogMi4xKSAqIDAuMDI1O1xuICAgIGNvbnN0IHN1blNjYWxlID0gdGhpcy5sYXlvdXQuc3VuQmFzZVNjYWxlICogKDAuNzYgKyBsdW1Ob3JtICogMC4zOCkgKiBwdWxzZTtcbiAgICB0aGlzLnN1blNwcml0ZS5zZXRTY2FsZShzdW5TY2FsZSk7XG4gICAgdGhpcy5zdW5TcHJpdGUuc2V0Um90YXRpb24odGhpcy5hbmltVGltZSAqIDAuMDgpO1xuICAgIC8vIFNsaWdodGx5IHdhcm1lci9kaW1tZXIgdGludCBhdCA3MCUsIGJyaWdodCB3aGl0ZS1nb2xkIGF0IDEwMCUrXG4gICAgY29uc3Qgc3VuVGludCA9IFBoYXNlci5EaXNwbGF5LkNvbG9yLkludGVycG9sYXRlLkNvbG9yV2l0aENvbG9yKFxuICAgICAgbmV3IFBoYXNlci5EaXNwbGF5LkNvbG9yKDI0NSwgMTY1LCA5NSksXG4gICAgICBuZXcgUGhhc2VyLkRpc3BsYXkuQ29sb3IoMjU1LCAyNTIsIDIzMiksXG4gICAgICAxMDAsXG4gICAgICBNYXRoLnJvdW5kKE1hdGgubWF4KDAsIE1hdGgubWluKDEsIGx1bU5vcm0pKSAqIDEwMClcbiAgICApO1xuICAgIHRoaXMuc3VuU3ByaXRlLnNldFRpbnQoUGhhc2VyLkRpc3BsYXkuQ29sb3IuR2V0Q29sb3Ioc3VuVGludC5yLCBzdW5UaW50LmcsIHN1blRpbnQuYikpO1xuICAgIHRoaXMuc3VuTGFiZWwuc2V0VGV4dChgU1VOICR7cy5zb2xhckx1bWlub3NpdHlQY3R9JWApO1xuICAgIHRoaXMuc3VuTGFiZWwuc2V0UG9zaXRpb24oXG4gICAgICB0aGlzLmxheW91dC5zdW5YLFxuICAgICAgdGhpcy5sYXlvdXQuc3VuWSArICgyNTYgKiBzdW5TY2FsZSkgKiAwLjY2ICsgNFxuICAgICk7XG5cbiAgICB0aGlzLmRyYXdTdW5HbG93QW5kUmF5cyhsdW1Ob3JtLCBzdW5TY2FsZSk7XG5cbiAgICAvLyAyLiBVcGRhdGUgRWFydGggdmlzdWFsIGNyb3NzZmFkZSAoU25vd2JhbGwgdnMgTHVzaCB2cyBHcmVlbmhvdXNlKVxuICAgIGNvbnN0IGVhcnRoRmxvYXRZID0gdGhpcy5sYXlvdXQuZWFydGhZICsgTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDEuNCkgKiAzLjU7XG4gICAgY29uc3QgZWFydGhTY2FsZSA9ICh0aGlzLmxheW91dC5lYXJ0aFJhZGl1cyAqIDIpIC8gMzY4OyAvLyBjb3JlIGdsb2JlIGRpYW1ldGVyIGluIDUxMnB4IGNlbGwgaXMgfjM2NXB4XG4gICAgdGhpcy5lYXJ0aEx1c2guc2V0UG9zaXRpb24odGhpcy5sYXlvdXQuZWFydGhYLCBlYXJ0aEZsb2F0WSkuc2V0U2NhbGUoZWFydGhTY2FsZSk7XG4gICAgdGhpcy5lYXJ0aFNub3cuc2V0UG9zaXRpb24odGhpcy5sYXlvdXQuZWFydGhYLCBlYXJ0aEZsb2F0WSkuc2V0U2NhbGUoZWFydGhTY2FsZSk7XG4gICAgdGhpcy5lYXJ0aEhvdC5zZXRQb3NpdGlvbih0aGlzLmxheW91dC5lYXJ0aFgsIGVhcnRoRmxvYXRZKS5zZXRTY2FsZShlYXJ0aFNjYWxlKTtcblxuICAgIC8vIFNtb290aCBjcm9zc2ZhZGUgd2VpZ2h0c1xuICAgIGNvbnN0IHNub3dXZWlnaHQgPSBQaGFzZXIuTWF0aC5DbGFtcCgoMTAgLSBzLnRlbXBDKSAvIDE2LCAwLCAxKTtcbiAgICBjb25zdCBob3RXZWlnaHQgPSBQaGFzZXIuTWF0aC5DbGFtcCgocy50ZW1wQyAtIDMyKSAvIDI0LCAwLCAxKTtcbiAgICB0aGlzLmVhcnRoU25vdy5zZXRBbHBoYShzbm93V2VpZ2h0KTtcbiAgICB0aGlzLmVhcnRoSG90LnNldEFscGhhKGhvdFdlaWdodCk7XG5cbiAgICAvLyAzLiBEcmF3IEF0bW9zcGhlcmljIENPMiBIYWxvIGFyb3VuZCBFYXJ0aFxuICAgIHRoaXMuZHJhd0F0bW9zcGhlcmVIYWxvKGVhcnRoRmxvYXRZLCBzKTtcblxuICAgIC8vIDQuIERyYXcgQW5pbWF0ZWQgVm9sY2FuaWMgJiBXZWF0aGVyaW5nIEFycm93c1xuICAgIHRoaXMuZHJhd0ZlZWRiYWNrQXJyb3dzKGVhcnRoRmxvYXRZLCBzKTtcblxuICAgIC8vIDUuIERyYXcgQmFsYW5jZSBTY2FsZSAvIEZ1bGNydW0gYmVsb3cgRWFydGhcbiAgICB0aGlzLnNtb290aFRpbHQgKz0gKHMuYmFsYW5jZVRpbHQgLSB0aGlzLnNtb290aFRpbHQpICogTWF0aC5taW4oMSwgZHQgKiA2KTtcbiAgICB0aGlzLmRyYXdCYWxhbmNlU2NhbGUocyk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5TGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IGggPiB3ICogMS4wNTtcbiAgICBjb25zdCBpc0NvbXBhY3QgPSB3IDwgOTAwIHx8IGggPCA1MjA7XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kIGNsZWFubHlcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIFJlc2VydmUgdG9wIEhVRCBiYXIgKH44NHB4IGRlc2t0b3AsIH4xMDhweCBwb3J0cmFpdCkgYW5kIGJvdHRvbSBjb250cm9sIGRvY2sgKH4xNTJweCBkZXNrdG9wLCB+MTk1cHggcG9ydHJhaXQpXG4gICAgY29uc3QgdG9wU2FmZSA9IGlzUG9ydHJhaXQgPyAxMTYgOiBpc0NvbXBhY3QgPyA3NCA6IDg4O1xuICAgIGNvbnN0IGJvdHRvbVNhZmUgPSBpc1BvcnRyYWl0ID8gMjM2IDogaXNDb21wYWN0ID8gMTMyIDogMTYyO1xuICAgIGNvbnN0IHNpZGVNYXJnaW4gPSBpc1BvcnRyYWl0ID8gMTYgOiBpc0NvbXBhY3QgPyAxNiA6IDI0O1xuICAgIC8vIE9uIGRlc2t0b3Agd2lkZSBzY3JlZW5zLCBzcGFya2xpbmUgcGFuZWwgc2l0cyBvbiB0aGUgcmlnaHQgKH4yMzBweCksIHNvIHNoaWZ0IHN0YWdlIHNsaWdodGx5IGxlZnQgb2YgY2VudGVyXG4gICAgY29uc3QgcmlnaHRQYW5lbFcgPSAhaXNQb3J0cmFpdCAmJiB3ID49IDEwMjAgPyAyMjAgOiAwO1xuXG4gICAgY29uc3Qgc3RhZ2VMZWZ0ID0gc2lkZU1hcmdpbjtcbiAgICBjb25zdCBzdGFnZVJpZ2h0ID0gdyAtIHNpZGVNYXJnaW4gLSByaWdodFBhbmVsVztcbiAgICBjb25zdCBzdGFnZUNlbnRlclggPSAoc3RhZ2VMZWZ0ICsgc3RhZ2VSaWdodCkgLyAyO1xuICAgIGNvbnN0IHN0YWdlVyA9IE1hdGgubWF4KDI2MCwgc3RhZ2VSaWdodCAtIHN0YWdlTGVmdCk7XG4gICAgY29uc3Qgc3RhZ2VIID0gTWF0aC5tYXgoMjAwLCBoIC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuXG4gICAgY29uc3QgZWFydGhSYWRpdXMgPSBNYXRoLm1heChcbiAgICAgIDQ0LFxuICAgICAgTWF0aC5taW4oaXNQb3J0cmFpdCA/IDc4IDogMTA2LCBzdGFnZUggKiAwLjI1LCBzdGFnZVcgKiAwLjE2KVxuICAgICk7XG4gICAgY29uc3QgZWFydGhYID0gc3RhZ2VDZW50ZXJYO1xuICAgIGNvbnN0IGVhcnRoWSA9IHRvcFNhZmUgKyBzdGFnZUggKiAoaXNQb3J0cmFpdCA/IDAuMzQgOiAwLjM1KTtcblxuICAgIGNvbnN0IHN1blggPSBpc1BvcnRyYWl0XG4gICAgICA/IE1hdGgubWF4KDU0LCBzdGFnZUxlZnQgKyA0NilcbiAgICAgIDogTWF0aC5tYXgoODgsIHN0YWdlTGVmdCArIE1hdGgubWluKDExNSwgc3RhZ2VXICogMC4xMykpO1xuICAgIGNvbnN0IHN1blkgPSBpc1BvcnRyYWl0ID8gdG9wU2FmZSArIDQyIDogdG9wU2FmZSArIHN0YWdlSCAqIDAuMjI7XG4gICAgY29uc3Qgc3VuQmFzZVNjYWxlID0gTWF0aC5tYXgoMC4yMiwgTWF0aC5taW4oMC4zOCwgKGVhcnRoUmFkaXVzICogMS4yNSkgLyAzMjApKTtcblxuICAgIGNvbnN0IHNjYWxlQ2VudGVyWCA9IGVhcnRoWDtcbiAgICBjb25zdCBzY2FsZUNlbnRlclkgPSBNYXRoLm1pbihoIC0gYm90dG9tU2FmZSAtIDU0LCBlYXJ0aFkgKyBlYXJ0aFJhZGl1cyArIChpc0NvbXBhY3QgPyA1NCA6IDc0KSk7XG4gICAgY29uc3Qgc2NhbGVIYWxmQmVhbSA9IE1hdGgubWF4KDc2LCBNYXRoLm1pbigxMzIsIHN0YWdlVyAqIDAuMjMpKTtcblxuICAgIHRoaXMubGF5b3V0ID0ge1xuICAgICAgdyxcbiAgICAgIGgsXG4gICAgICBzdW5YLFxuICAgICAgc3VuWSxcbiAgICAgIHN1bkJhc2VTY2FsZSxcbiAgICAgIGVhcnRoWCxcbiAgICAgIGVhcnRoWSxcbiAgICAgIGVhcnRoUmFkaXVzLFxuICAgICAgc2NhbGVDZW50ZXJYLFxuICAgICAgc2NhbGVDZW50ZXJZLFxuICAgICAgc2NhbGVIYWxmQmVhbSxcbiAgICAgIGlzUG9ydHJhaXQsXG4gICAgICBpc0NvbXBhY3QsXG4gICAgfTtcblxuICAgIHRoaXMuc3VuU3ByaXRlLnNldFBvc2l0aW9uKHN1blgsIHN1blkpO1xuICAgIGNvbnN0IGJhZGdlRm9udFNpemUgPSBpc0NvbXBhY3QgPyAnMTFweCcgOiAnMTJweCc7XG4gICAgdGhpcy52b2xjYW5pY0JhZGdlVGV4dC5zZXRGb250U2l6ZShiYWRnZUZvbnRTaXplKTtcbiAgICB0aGlzLndlYXRoZXJpbmdCYWRnZVRleHQuc2V0Rm9udFNpemUoYmFkZ2VGb250U2l6ZSk7XG4gICAgdGhpcy5zY2FsZVN0YXR1c1RleHQuc2V0Rm9udFNpemUoYmFkZ2VGb250U2l6ZSk7XG4gICAgdGhpcy5sZWZ0UGFuVGV4dC5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAnMTBweCcgOiAnMTFweCcpO1xuICAgIHRoaXMucmlnaHRQYW5UZXh0LnNldEZvbnRTaXplKGlzQ29tcGFjdCA/ICcxMHB4JyA6ICcxMXB4Jyk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTdGFycygpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJHZnguY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IHN0IG9mIHRoaXMuc3RhcnMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gMC4yNSArIDAuNTUgKiAoMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIHN0LnNwZWVkICsgc3QucGhhc2UpKTtcbiAgICAgIHRoaXMuc3RhckdmeC5maWxsU3R5bGUoMHhlMmU4ZjAsIGFscGhhKTtcbiAgICAgIHRoaXMuc3RhckdmeC5maWxsQ2lyY2xlKHN0LnhGcmFjICogdGhpcy5sYXlvdXQudywgc3QueUZyYWMgKiB0aGlzLmxheW91dC5oLCBzdC5yYWRpdXMpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N1bkdsb3dBbmRSYXlzKGx1bU5vcm06IG51bWJlciwgc3VuU2NhbGU6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3VuR2xvd0dmeC5jbGVhcigpO1xuICAgIHRoaXMucmF5c0dmeC5jbGVhcigpO1xuXG4gICAgY29uc3QgeyBzdW5YLCBzdW5ZLCBlYXJ0aFgsIGVhcnRoWSwgZWFydGhSYWRpdXMgfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGdsb3dSID0gMTQwICogc3VuU2NhbGUgKiAoMS4yICsgbHVtTm9ybSAqIDAuNSk7XG5cbiAgICB0aGlzLnN1bkdsb3dHZnguZmlsbFN0eWxlKDB4ZmJiZjI0LCAwLjEgKyBsdW1Ob3JtICogMC4wOCk7XG4gICAgdGhpcy5zdW5HbG93R2Z4LmZpbGxDaXJjbGUoc3VuWCwgc3VuWSwgZ2xvd1IgKiAxLjQ1KTtcbiAgICB0aGlzLnN1bkdsb3dHZnguZmlsbFN0eWxlKDB4ZmRlNjhhLCAwLjE0ICsgbHVtTm9ybSAqIDAuMSk7XG4gICAgdGhpcy5zdW5HbG93R2Z4LmZpbGxDaXJjbGUoc3VuWCwgc3VuWSwgZ2xvd1IpO1xuXG4gICAgLy8gU3VidGxlIGFuaW1hdGVkIHNvbGFyIGVuZXJneSBiZWFtcyB0b3dhcmQgRWFydGhcbiAgICBjb25zdCBkeCA9IGVhcnRoWCAtIHN1blg7XG4gICAgY29uc3QgZHkgPSBlYXJ0aFkgLSBzdW5ZO1xuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgaWYgKGRpc3QgPiA0MCkge1xuICAgICAgY29uc3QgdXggPSBkeCAvIGRpc3Q7XG4gICAgICBjb25zdCB1eSA9IGR5IC8gZGlzdDtcbiAgICAgIGNvbnN0IHB4ID0gLXV5O1xuICAgICAgY29uc3QgcHkgPSB1eDtcblxuICAgICAgZm9yIChsZXQgaSA9IC0xOyBpIDw9IDE7IGkrKykge1xuICAgICAgICBjb25zdCBvZmZzZXQgPSBpICogKGVhcnRoUmFkaXVzICogMC4zNCk7XG4gICAgICAgIGNvbnN0IHN0YXJ0WCA9IHN1blggKyB1eCAqIChnbG93UiAqIDAuNjUpICsgcHggKiAob2Zmc2V0ICogMC4zKTtcbiAgICAgICAgY29uc3Qgc3RhcnRZID0gc3VuWSArIHV5ICogKGdsb3dSICogMC42NSkgKyBweSAqIChvZmZzZXQgKiAwLjMpO1xuICAgICAgICBjb25zdCBlbmRYID0gZWFydGhYIC0gdXggKiAoZWFydGhSYWRpdXMgKiAxLjE1KSArIHB4ICogb2Zmc2V0O1xuICAgICAgICBjb25zdCBlbmRZID0gZWFydGhZIC0gdXkgKiAoZWFydGhSYWRpdXMgKiAxLjE1KSArIHB5ICogb2Zmc2V0O1xuXG4gICAgICAgIHRoaXMucmF5c0dmeC5saW5lU3R5bGUoMiwgMHhmZGUwNDcsIDAuMDkgKyBsdW1Ob3JtICogMC4wOSk7XG4gICAgICAgIHRoaXMucmF5c0dmeC5saW5lQmV0d2VlbihzdGFydFgsIHN0YXJ0WSwgZW5kWCwgZW5kWSk7XG5cbiAgICAgICAgLy8gTW92aW5nIHBob3RvbiBwdWxzZSBhbG9uZyByYXlcbiAgICAgICAgY29uc3QgdCA9ICh0aGlzLmFuaW1UaW1lICogKDAuNDUgKyBsdW1Ob3JtICogMC4yNSkgKyAoaSArIDEpICogMC4zMykgJSAxO1xuICAgICAgICBjb25zdCBkb3RYID0gUGhhc2VyLk1hdGguTGluZWFyKHN0YXJ0WCwgZW5kWCwgdCk7XG4gICAgICAgIGNvbnN0IGRvdFkgPSBQaGFzZXIuTWF0aC5MaW5lYXIoc3RhcnRZLCBlbmRZLCB0KTtcbiAgICAgICAgdGhpcy5yYXlzR2Z4LmZpbGxTdHlsZSgweGZlZjA4YSwgMC40NSArIGx1bU5vcm0gKiAwLjMpO1xuICAgICAgICB0aGlzLnJheXNHZnguZmlsbENpcmNsZShkb3RYLCBkb3RZLCAyLjUgKyBsdW1Ob3JtICogMS4yKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdBdG1vc3BoZXJlSGFsbyhlYXJ0aFk6IG51bWJlciwgczogU2ltdWxhdGlvblNuYXBzaG90KTogdm9pZCB7XG4gICAgdGhpcy5oYWxvR2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgeyBlYXJ0aFgsIGVhcnRoUmFkaXVzIH0gPSB0aGlzLmxheW91dDtcblxuICAgIC8vIFRoaWNrbmVzcyBzY2FsZXMgd2l0aCBsb2coQ08yKSBzbyB0aGljayBlYXJseSBncmVlbmhvdXNlIGJsYW5rZXQgaXMgdmlzaWJsZVxuICAgIGNvbnN0IGNvMk5vcm0gPSBQaGFzZXIuTWF0aC5DbGFtcCgoTWF0aC5sb2coTWF0aC5tYXgoMC4wNSwgcy5jbzJQQUwpKSArIDMpIC8gMTAsIDAuMSwgMSk7XG4gICAgY29uc3QgaGFsb1RoaWNrbmVzcyA9IDcgKyBjbzJOb3JtICogMTg7XG5cbiAgICBsZXQgaGFsb0NvbG9yID0gMHgzOGJkZjg7IC8vIGhlYWx0aHkgc2t5IGJsdWVcbiAgICBpZiAocy50ZW1wQyA8IDApIGhhbG9Db2xvciA9IDB4YmFlNmZkO1xuICAgIGVsc2UgaWYgKHMudGVtcEMgPiA0NSkgaGFsb0NvbG9yID0gMHhmYjkyM2M7XG4gICAgZWxzZSBpZiAoY28yTm9ybSA+IDAuNzIpIGhhbG9Db2xvciA9IDB4ZmNkMzRkO1xuXG4gICAgdGhpcy5oYWxvR2Z4LmZpbGxTdHlsZShoYWxvQ29sb3IsIDAuMTMgKyBjbzJOb3JtICogMC4xMik7XG4gICAgdGhpcy5oYWxvR2Z4LmZpbGxDaXJjbGUoZWFydGhYLCBlYXJ0aFksIGVhcnRoUmFkaXVzICsgaGFsb1RoaWNrbmVzcyk7XG4gICAgdGhpcy5oYWxvR2Z4LmxpbmVTdHlsZSgyLCBoYWxvQ29sb3IsIDAuNDIpO1xuICAgIHRoaXMuaGFsb0dmeC5zdHJva2VDaXJjbGUoZWFydGhYLCBlYXJ0aFksIGVhcnRoUmFkaXVzICsgaGFsb1RoaWNrbmVzcyAqIDAuNjUpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RmVlZGJhY2tBcnJvd3MoZWFydGhZOiBudW1iZXIsIHM6IFNpbXVsYXRpb25TbmFwc2hvdCk6IHZvaWQge1xuICAgIHRoaXMubG9vcEFycm93c0dmeC5jbGVhcigpO1xuICAgIGNvbnN0IHsgZWFydGhYLCBlYXJ0aFJhZGl1cywgaXNDb21wYWN0IH0gPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBhcmNSYWRpdXMgPSBlYXJ0aFJhZGl1cyArIChpc0NvbXBhY3QgPyAzNCA6IDQ2KTtcblxuICAgIC8vIExFRlQgQVJDOiBWb2xjYW5pYyBDTzIgT3V0Z2Fzc2luZyAoYW1iZXIsIGN1cnZpbmcgdXB3YXJkIGZyb20gYm90dG9tLWxlZnQgdG8gdG9wLWxlZnQpXG4gICAgY29uc3Qgdm9sY1N0cmVuZ3RoID0gUGhhc2VyLk1hdGguQ2xhbXAocy5vdXRnYXNGbHV4IC8gMi4yLCAwLjIsIDEuMyk7XG4gICAgY29uc3Qgdm9sY1dpZHRoID0gMi41ICsgdm9sY1N0cmVuZ3RoICogMy44O1xuICAgIGNvbnN0IGxlZnRTdGFydEFuZ2xlID0gUGhhc2VyLk1hdGguRGVnVG9SYWQoMTQ4KTtcbiAgICBjb25zdCBsZWZ0RW5kQW5nbGUgPSBQaGFzZXIuTWF0aC5EZWdUb1JhZCgyMTgpO1xuXG4gICAgdGhpcy5sb29wQXJyb3dzR2Z4LmxpbmVTdHlsZSh2b2xjV2lkdGgsIDB4Zjk3MzE2LCAwLjc4KTtcbiAgICB0aGlzLmxvb3BBcnJvd3NHZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5sb29wQXJyb3dzR2Z4LmFyYyhlYXJ0aFgsIGVhcnRoWSwgYXJjUmFkaXVzLCBsZWZ0U3RhcnRBbmdsZSwgbGVmdEVuZEFuZ2xlLCBmYWxzZSk7XG4gICAgdGhpcy5sb29wQXJyb3dzR2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIEFycm93aGVhZCBhdCB0b3Agb2YgbGVmdCBhcmNcbiAgICB0aGlzLmRyYXdBcnJvd0hlYWQoXG4gICAgICBlYXJ0aFggKyBNYXRoLmNvcyhsZWZ0RW5kQW5nbGUpICogYXJjUmFkaXVzLFxuICAgICAgZWFydGhZICsgTWF0aC5zaW4obGVmdEVuZEFuZ2xlKSAqIGFyY1JhZGl1cyxcbiAgICAgIGxlZnRFbmRBbmdsZSArIE1hdGguUEkgLyAyLFxuICAgICAgOCArIHZvbGNTdHJlbmd0aCAqIDQsXG4gICAgICAweGZiOTIzY1xuICAgICk7XG5cbiAgICAvLyBBbmltYXRlZCByaXNpbmcgQ08yIGJ1YmJsZXMgYWxvbmcgbGVmdCBhcmNcbiAgICBjb25zdCB2b2xjRG90cyA9IDMgKyBNYXRoLnJvdW5kKHZvbGNTdHJlbmd0aCAqIDMpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdm9sY0RvdHM7IGkrKykge1xuICAgICAgY29uc3QgcHJvZ3Jlc3MgPSAodGhpcy5hbmltVGltZSAqICgwLjQ1ICsgdm9sY1N0cmVuZ3RoICogMC42KSArIGkgLyB2b2xjRG90cykgJSAxO1xuICAgICAgY29uc3QgYW5nbGUgPSBQaGFzZXIuTWF0aC5MaW5lYXIobGVmdFN0YXJ0QW5nbGUsIGxlZnRFbmRBbmdsZSwgcHJvZ3Jlc3MpO1xuICAgICAgY29uc3QgYnggPSBlYXJ0aFggKyBNYXRoLmNvcyhhbmdsZSkgKiAoYXJjUmFkaXVzICsgTWF0aC5zaW4ocHJvZ3Jlc3MgKiBNYXRoLlBJICogMykgKiA0KTtcbiAgICAgIGNvbnN0IGJ5ID0gZWFydGhZICsgTWF0aC5zaW4oYW5nbGUpICogKGFyY1JhZGl1cyArIE1hdGguc2luKHByb2dyZXNzICogTWF0aC5QSSAqIDMpICogNCk7XG4gICAgICB0aGlzLmxvb3BBcnJvd3NHZnguZmlsbFN0eWxlKDB4ZmRiYTc0LCAwLjkpO1xuICAgICAgdGhpcy5sb29wQXJyb3dzR2Z4LmZpbGxDaXJjbGUoYngsIGJ5LCAyLjggKyB2b2xjU3RyZW5ndGggKiAxLjUpO1xuICAgIH1cblxuICAgIC8vIFJJR0hUIEFSQzogU2lsaWNhdGUgV2VhdGhlcmluZyAvIFJhaW4gRHJhd2Rvd24gKGN5YW4sIGN1cnZpbmcgZG93bndhcmQgZnJvbSB0b3AtcmlnaHQgdG8gYm90dG9tLXJpZ2h0KVxuICAgIGNvbnN0IHdlYXRoU3RyZW5ndGggPSBQaGFzZXIuTWF0aC5DbGFtcChzLndlYXRoZXJpbmdGbHV4IC8gMi4yLCAwLjE1LCAxLjMpO1xuICAgIGNvbnN0IHdlYXRoV2lkdGggPSAyLjUgKyB3ZWF0aFN0cmVuZ3RoICogMy44O1xuICAgIGNvbnN0IHJpZ2h0U3RhcnRBbmdsZSA9IFBoYXNlci5NYXRoLkRlZ1RvUmFkKC0zOCk7XG4gICAgY29uc3QgcmlnaHRFbmRBbmdsZSA9IFBoYXNlci5NYXRoLkRlZ1RvUmFkKDMyKTtcblxuICAgIHRoaXMubG9vcEFycm93c0dmeC5saW5lU3R5bGUod2VhdGhXaWR0aCwgMHgwNmI2ZDQsIDAuNzgpO1xuICAgIHRoaXMubG9vcEFycm93c0dmeC5iZWdpblBhdGgoKTtcbiAgICB0aGlzLmxvb3BBcnJvd3NHZnguYXJjKGVhcnRoWCwgZWFydGhZLCBhcmNSYWRpdXMsIHJpZ2h0U3RhcnRBbmdsZSwgcmlnaHRFbmRBbmdsZSwgZmFsc2UpO1xuICAgIHRoaXMubG9vcEFycm93c0dmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBBcnJvd2hlYWQgYXQgYm90dG9tIG9mIHJpZ2h0IGFyY1xuICAgIHRoaXMuZHJhd0Fycm93SGVhZChcbiAgICAgIGVhcnRoWCArIE1hdGguY29zKHJpZ2h0RW5kQW5nbGUpICogYXJjUmFkaXVzLFxuICAgICAgZWFydGhZICsgTWF0aC5zaW4ocmlnaHRFbmRBbmdsZSkgKiBhcmNSYWRpdXMsXG4gICAgICByaWdodEVuZEFuZ2xlICsgTWF0aC5QSSAvIDIsXG4gICAgICA4ICsgd2VhdGhTdHJlbmd0aCAqIDQsXG4gICAgICAweDIyZDNlZVxuICAgICk7XG5cbiAgICAvLyBBbmltYXRlZCBmYWxsaW5nIHJhaW4vY2FyYm9uYXRlIGRyb3BsZXRzIGFsb25nIHJpZ2h0IGFyY1xuICAgIGNvbnN0IHdlYXRoRG90cyA9IDMgKyBNYXRoLnJvdW5kKHdlYXRoU3RyZW5ndGggKiAzKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHdlYXRoRG90czsgaSsrKSB7XG4gICAgICBjb25zdCBwcm9ncmVzcyA9ICh0aGlzLmFuaW1UaW1lICogKDAuNDUgKyB3ZWF0aFN0cmVuZ3RoICogMC42KSArIGkgLyB3ZWF0aERvdHMpICUgMTtcbiAgICAgIGNvbnN0IGFuZ2xlID0gUGhhc2VyLk1hdGguTGluZWFyKHJpZ2h0U3RhcnRBbmdsZSwgcmlnaHRFbmRBbmdsZSwgcHJvZ3Jlc3MpO1xuICAgICAgY29uc3QgcnggPSBlYXJ0aFggKyBNYXRoLmNvcyhhbmdsZSkgKiBhcmNSYWRpdXM7XG4gICAgICBjb25zdCByeSA9IGVhcnRoWSArIE1hdGguc2luKGFuZ2xlKSAqIGFyY1JhZGl1cztcbiAgICAgIHRoaXMubG9vcEFycm93c0dmeC5maWxsU3R5bGUoMHg2N2U4ZjksIDAuOSk7XG4gICAgICB0aGlzLmxvb3BBcnJvd3NHZnguZmlsbENpcmNsZShyeCwgcnksIDIuOCArIHdlYXRoU3RyZW5ndGggKiAxLjUpO1xuICAgIH1cblxuICAgIC8vIFBvc2l0aW9uIGZsYW5raW5nIGJhZGdlcyBjbGVhbmx5XG4gICAgY29uc3QgYmFkZ2VPZmZzZXQgPSBhcmNSYWRpdXMgKyAoaXNDb21wYWN0ID8gNTQgOiA3NCk7XG4gICAgdGhpcy52b2xjYW5pY0JhZGdlVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKE1hdGgubWF4KDY2LCBlYXJ0aFggLSBiYWRnZU9mZnNldCksIGVhcnRoWSArIDYpXG4gICAgICAuc2V0VGV4dChgVk9MQ0FOSUMgQ09cdTIwODIgXHUyMTkxXFxuJHtzLm91dGdhc0ZsdXgudG9GaXhlZCgyKX1cdTAwRDdgKTtcblxuICAgIHRoaXMud2VhdGhlcmluZ0JhZGdlVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKE1hdGgubWluKHRoaXMubGF5b3V0LncgLSA2NiwgZWFydGhYICsgYmFkZ2VPZmZzZXQpLCBlYXJ0aFkgKyA2KVxuICAgICAgLnNldFRleHQoYFJBSU4gV0VBVEhFUklORyBcdTIxOTNcXG4ke3Mud2VhdGhlcmluZ0ZsdXgudG9GaXhlZCgyKX1cdTAwRDdgKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Fycm93SGVhZCh4OiBudW1iZXIsIHk6IG51bWJlciwgYW5nbGU6IG51bWJlciwgc2l6ZTogbnVtYmVyLCBjb2xvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcDF4ID0geCArIE1hdGguY29zKGFuZ2xlKSAqIHNpemU7XG4gICAgY29uc3QgcDF5ID0geSArIE1hdGguc2luKGFuZ2xlKSAqIHNpemU7XG4gICAgY29uc3QgcDJ4ID0geCArIE1hdGguY29zKGFuZ2xlICsgMi40NSkgKiBzaXplO1xuICAgIGNvbnN0IHAyeSA9IHkgKyBNYXRoLnNpbihhbmdsZSArIDIuNDUpICogc2l6ZTtcbiAgICBjb25zdCBwM3ggPSB4ICsgTWF0aC5jb3MoYW5nbGUgLSAyLjQ1KSAqIHNpemU7XG4gICAgY29uc3QgcDN5ID0geSArIE1hdGguc2luKGFuZ2xlIC0gMi40NSkgKiBzaXplO1xuXG4gICAgdGhpcy5sb29wQXJyb3dzR2Z4LmZpbGxTdHlsZShjb2xvciwgMC45NSk7XG4gICAgdGhpcy5sb29wQXJyb3dzR2Z4LmZpbGxUcmlhbmdsZShwMXgsIHAxeSwgcDJ4LCBwMnksIHAzeCwgcDN5KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JhbGFuY2VTY2FsZShzOiBTaW11bGF0aW9uU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLnNjYWxlR2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgeyBzY2FsZUNlbnRlclg6IGN4LCBzY2FsZUNlbnRlclk6IGN5LCBzY2FsZUhhbGZCZWFtOiBoYWxmVywgaXNDb21wYWN0IH0gPSB0aGlzLmxheW91dDtcblxuICAgIC8vIFRpbHQgYW5nbGU6IHBvc2l0aXZlIGJhbGFuY2VUaWx0IChWb2xjYW5pYyA+IFdlYXRoZXJpbmcpIHRpcHMgbGVmdCBzaWRlIERPV04gKGhlYXZpZXIgdm9sY2FuaWMgQ08yIGlucHV0KVxuICAgIGNvbnN0IG1heEFuZ2xlID0gUGhhc2VyLk1hdGguRGVnVG9SYWQoMTUpO1xuICAgIGNvbnN0IGFuZ2xlID0gLXRoaXMuc21vb3RoVGlsdCAqIG1heEFuZ2xlO1xuXG4gICAgY29uc3QgbHggPSBjeCAtIE1hdGguY29zKGFuZ2xlKSAqIGhhbGZXO1xuICAgIGNvbnN0IGx5ID0gY3kgLSBNYXRoLnNpbihhbmdsZSkgKiBoYWxmVztcbiAgICBjb25zdCByeCA9IGN4ICsgTWF0aC5jb3MoYW5nbGUpICogaGFsZlc7XG4gICAgY29uc3QgcnkgPSBjeSArIE1hdGguc2luKGFuZ2xlKSAqIGhhbGZXO1xuXG4gICAgLy8gRnVsY3J1bSBwZWRlc3RhbCB0cmlhbmdsZVxuICAgIGNvbnN0IGJhc2VZID0gY3kgKyAoaXNDb21wYWN0ID8gMjQgOiAzMCk7XG4gICAgdGhpcy5zY2FsZUdmeC5maWxsU3R5bGUoMHgxZTI5M2IsIDAuOTUpO1xuICAgIHRoaXMuc2NhbGVHZngubGluZVN0eWxlKDIsIDB4MzhiZGY4LCAwLjc1KTtcbiAgICB0aGlzLnNjYWxlR2Z4LmZpbGxUcmlhbmdsZShjeCwgY3kgLSAyLCBjeCAtIDE4LCBiYXNlWSwgY3ggKyAxOCwgYmFzZVkpO1xuICAgIHRoaXMuc2NhbGVHZnguc3Ryb2tlVHJpYW5nbGUoY3gsIGN5IC0gMiwgY3ggLSAxOCwgYmFzZVksIGN4ICsgMTgsIGJhc2VZKTtcblxuICAgIC8vIEJhc2UgcGxpbnRoXG4gICAgdGhpcy5zY2FsZUdmeC5maWxsU3R5bGUoMHgzMzQxNTUsIDAuOSk7XG4gICAgdGhpcy5zY2FsZUdmeC5maWxsUm91bmRlZFJlY3QoY3ggLSAzNCwgYmFzZVkgLSAzLCA2OCwgNywgMyk7XG5cbiAgICAvLyBCYWxhbmNlIGJlYW1cbiAgICB0aGlzLnNjYWxlR2Z4LmxpbmVTdHlsZSg1LCAweDk0YTNiOCwgMC45NSk7XG4gICAgdGhpcy5zY2FsZUdmeC5saW5lQmV0d2VlbihseCwgbHksIHJ4LCByeSk7XG5cbiAgICAvLyBDZW50ZXIgcGl2b3QgZ2xvd2luZyBodWJcbiAgICB0aGlzLnNjYWxlR2Z4LmZpbGxTdHlsZSgweDBmMTcyYSwgMSk7XG4gICAgdGhpcy5zY2FsZUdmeC5maWxsQ2lyY2xlKGN4LCBjeSwgOCk7XG4gICAgdGhpcy5zY2FsZUdmeC5saW5lU3R5bGUoMi41LCAweDM4YmRmOCwgMSk7XG4gICAgdGhpcy5zY2FsZUdmeC5zdHJva2VDaXJjbGUoY3gsIGN5LCA4KTtcblxuICAgIC8vIExlZnQgUGFuIChWb2xjYW5pYyBDTzIgT3V0Z2Fzc2luZyAtIEFtYmVyKVxuICAgIGNvbnN0IHBhbkRyb3AgPSBpc0NvbXBhY3QgPyAxOCA6IDIyO1xuICAgIGNvbnN0IHBhblcgPSBpc0NvbXBhY3QgPyA2MiA6IDc2O1xuICAgIHRoaXMuc2NhbGVHZngubGluZVN0eWxlKDEuOCwgMHhmYjkyM2MsIDAuODUpO1xuICAgIHRoaXMuc2NhbGVHZngubGluZUJldHdlZW4obHgsIGx5LCBseCAtIHBhblcgKiAwLjMyLCBseSArIHBhbkRyb3ApO1xuICAgIHRoaXMuc2NhbGVHZngubGluZUJldHdlZW4obHgsIGx5LCBseCArIHBhblcgKiAwLjMyLCBseSArIHBhbkRyb3ApO1xuICAgIHRoaXMuc2NhbGVHZnguZmlsbFN0eWxlKDB4NDMxNDA3LCAwLjkyKTtcbiAgICB0aGlzLnNjYWxlR2Z4LmZpbGxSb3VuZGVkUmVjdChseCAtIHBhblcgLyAyLCBseSArIHBhbkRyb3AsIHBhblcsIDMwLCA3KTtcbiAgICB0aGlzLnNjYWxlR2Z4LmxpbmVTdHlsZSgyLCAweGY5NzMxNiwgMC45NSk7XG4gICAgdGhpcy5zY2FsZUdmeC5zdHJva2VSb3VuZGVkUmVjdChseCAtIHBhblcgLyAyLCBseSArIHBhbkRyb3AsIHBhblcsIDMwLCA3KTtcblxuICAgIC8vIFJpZ2h0IFBhbiAoU2lsaWNhdGUgV2VhdGhlcmluZyAtIEN5YW4pXG4gICAgdGhpcy5zY2FsZUdmeC5saW5lU3R5bGUoMS44LCAweDIyZDNlZSwgMC44NSk7XG4gICAgdGhpcy5zY2FsZUdmeC5saW5lQmV0d2VlbihyeCwgcnksIHJ4IC0gcGFuVyAqIDAuMzIsIHJ5ICsgcGFuRHJvcCk7XG4gICAgdGhpcy5zY2FsZUdmeC5saW5lQmV0d2VlbihyeCwgcnksIHJ4ICsgcGFuVyAqIDAuMzIsIHJ5ICsgcGFuRHJvcCk7XG4gICAgdGhpcy5zY2FsZUdmeC5maWxsU3R5bGUoMHgwODMzNDQsIDAuOTIpO1xuICAgIHRoaXMuc2NhbGVHZnguZmlsbFJvdW5kZWRSZWN0KHJ4IC0gcGFuVyAvIDIsIHJ5ICsgcGFuRHJvcCwgcGFuVywgMzAsIDcpO1xuICAgIHRoaXMuc2NhbGVHZngubGluZVN0eWxlKDIsIDB4MDZiNmQ0LCAwLjk1KTtcbiAgICB0aGlzLnNjYWxlR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHJ4IC0gcGFuVyAvIDIsIHJ5ICsgcGFuRHJvcCwgcGFuVywgMzAsIDcpO1xuXG4gICAgdGhpcy5sZWZ0UGFuVGV4dC5zZXRQb3NpdGlvbihseCwgbHkgKyBwYW5Ecm9wICsgMTUpLnNldFRleHQoYFZPTENBTk9cXG4ke3Mub3V0Z2FzRmx1eC50b0ZpeGVkKDIpfVx1MDBEN2ApO1xuICAgIHRoaXMucmlnaHRQYW5UZXh0LnNldFBvc2l0aW9uKHJ4LCByeSArIHBhbkRyb3AgKyAxNSkuc2V0VGV4dChgV0VBVEhFUlxcbiR7cy53ZWF0aGVyaW5nRmx1eC50b0ZpeGVkKDIpfVx1MDBEN2ApO1xuXG4gICAgLy8gU2NhbGUgc3RhdHVzIGJhZGdlIGJlbG93IGZ1bGNydW1cbiAgICBsZXQgc3RhdHVzU3RyID0gJ1RIRVJNT1NUQVQgQkFMQU5DRUQgXHUyNzEzJztcbiAgICBsZXQgc3RhdHVzQ29sb3IgPSAnIzZlZTdiNyc7XG4gICAgaWYgKHMubmV0Q28yRmx1eCA+IDAuMTYpIHtcbiAgICAgIHN0YXR1c1N0ciA9ICdDT1x1MjA4MiBCVUlMRElORyBVUCBcdTIxOTEgKFdBUk1JTkcpJztcbiAgICAgIHN0YXR1c0NvbG9yID0gJyNmZGJhNzQnO1xuICAgIH0gZWxzZSBpZiAocy5uZXRDbzJGbHV4IDwgLTAuMTYpIHtcbiAgICAgIHN0YXR1c1N0ciA9ICdDT1x1MjA4MiBEUkFJTklORyBcdTIxOTMgKENPT0xJTkcpJztcbiAgICAgIHN0YXR1c0NvbG9yID0gJyM2N2U4ZjknO1xuICAgIH1cbiAgICB0aGlzLnNjYWxlU3RhdHVzVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKGN4LCBiYXNlWSArIDE4KVxuICAgICAgLnNldFRleHQoc3RhdHVzU3RyKVxuICAgICAgLnNldENvbG9yKHN0YXR1c0NvbG9yKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEVyYUV2ZW50LCBHbG9zc2FyeUVudHJ5LCBUdXRvcmlhbFN0ZXAgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICBpZDogJ3N0ZXAtc3VuJyxcbiAgICBiYWRnZTogJ1NURVAgMSBPRiA0IFx1MDBCNyBUSEUgRkFJTlQgWU9VTkcgU1VOJyxcbiAgICB0aXRsZTogJzQuNSBCaWxsaW9uIFllYXJzIEFnbywgdGhlIFN1biBXYXMgMzAlIERpbW1lciEnLFxuICAgIGJvZHk6ICdXZWxjb21lLCBQbGFuZXRhcnkgR2VvY2hlbWlzdCEgRWFybHkgRWFydGggcmVjZWl2ZWQgZmFyIGxlc3Mgc3VubGlnaHQgdGhhbiB0b2RheVx1MjAxNGl0IHNob3VsZCBoYXZlIGZyb3plbiBzb2xpZC4gWW91ciBtaXNzaW9uIGlzIHRvIGd1aWRlIEVhcnRoIGFjcm9zcyA1IGJpbGxpb24geWVhcnMgYXMgdGhlIFN1biBzdGVhZGlseSBicmlnaHRlbnMuJyxcbiAgICBoaWdobGlnaHRUYXJnZXQ6ICdzdW4nLFxuICAgIGN0YUxhYmVsOiAnTmV4dDogVGVtcGVyYXR1cmUgR29hbCBcdTIxOTInLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzdGVwLXRlbXAnLFxuICAgIGJhZGdlOiAnU1RFUCAyIE9GIDQgXHUwMEI3IFRIRSBIQUJJVEFCTEUgWk9ORScsXG4gICAgdGl0bGU6ICdLZWVwIFN1cmZhY2UgV2F0ZXIgTGlxdWlkICgwXHUwMEIwQyB0byA1MFx1MDBCMEMpJyxcbiAgICBib2R5OiAnV2F0Y2ggdGhlIFRlbXBlcmF0dXJlIEdhdWdlIGF0IHRoZSB0b3AuIEJlbG93IDBcdTAwQjBDLCBpY2Ugc3ByZWFkcyBhbmQgcmVmbGVjdHMgc3VubGlnaHQgKFNub3diYWxsIEVhcnRoKS4gQWJvdmUgNTBcdTAwQjBDLCBvY2VhbnMgYmVnaW4gdG8gc3RlYW0gYXdheSAoUnVuYXdheSBHcmVlbmhvdXNlKS4gQWltIG5lYXIgMTVcdTAwQjBDIGZvciBtYXhpbXVtIHNjb3JlIScsXG4gICAgaGlnaGxpZ2h0VGFyZ2V0OiAndGVtcCcsXG4gICAgY3RhTGFiZWw6ICdOZXh0OiBWb2xjYW5pYyBXYXJtaW5nIFx1MjE5MicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3N0ZXAtdm9sY2FubycsXG4gICAgYmFkZ2U6ICdTVEVQIDMgT0YgNCBcdTAwQjcgVk9MQ0FOT0VTIFZTLiBSQUlOJyxcbiAgICB0aXRsZTogJ1R3byBGb3JjZXMgQ29udHJvbCBFYXJ0aFx1MjAxOXMgQ09cdTIwODIgQmxhbmtldCcsXG4gICAgYm9keTogJ1ZvbGNhbm9lcyBwdW1wIENPXHUyMDgyIGludG8gdGhlIHNreSAoYW1iZXIgdXB3YXJkIGFycm93cyksIHdhcm1pbmcgRWFydGguIFJhaW4gZGlzc29sdmVzIENPXHUyMDgyIGFuZCB3YXNoZXMgaXQgaW50byBzaWxpY2F0ZSByb2NrcyAoY3lhbiBkb3dud2FyZCBhcnJvd3MpLCBjb29saW5nIEVhcnRoLicsXG4gICAgaGlnaGxpZ2h0VGFyZ2V0OiAndm9sY2FubycsXG4gICAgY3RhTGFiZWw6ICdOZXh0OiBUaGUgQmFsYW5jZSBTY2FsZSBcdTIxOTInLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzdGVwLWJhbGFuY2UnLFxuICAgIGJhZGdlOiAnU1RFUCA0IE9GIDQgXHUwMEI3IFRIRSBOQVRVUkFMIFRIRVJNT1NUQVQnLFxuICAgIHRpdGxlOiAnVXNlIHRoZSBCYWxhbmNlIFNjYWxlICYgQXV0by1GZWVkYmFjaycsXG4gICAgYm9keTogJ1doZW4gQXV0by1GZWVkYmFjayBpcyBPTiwgY29vbGVyIHdlYXRoZXIgc2xvd3MgcmFpbiBzbyB2b2xjYW5pYyBDT1x1MjA4MiBidWlsZHMgdXAgYW5kIHJlLXdhcm1zIEVhcnRoIGF1dG9tYXRpY2FsbHkhIFRyeSB0dXJuaW5nIGl0IE9GRiB0byBmZWVsIGhvdyBoYXJkIG1hbnVhbCBjb250cm9sIGlzLCBvciB0ZXN0IFN1cGVydm9sY2FubyBhbmQgTW91bnRhaW4gVXBsaWZ0IGV2ZW50cy4nLFxuICAgIGhpZ2hsaWdodFRhcmdldDogJ2JhbGFuY2UnLFxuICAgIGN0YUxhYmVsOiBcIkxldCdzIFBsYXkhXCIsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgRVJBX0VWRU5UUzogRXJhRXZlbnRbXSA9IFtcbiAge1xuICAgIGlkOiAnZXJhLWZhaW50LXN1bicsXG4gICAgdHJpZ2dlckd5cjogMC4yMixcbiAgICBlcmFMYWJlbDogJzQuMyBHYSBcdTAwQjcgSGFkZWFuIC8gQXJjaGVhbicsXG4gICAgdGl0bGU6ICdUaGUgRmFpbnQgWW91bmcgU3VuIFBhcmFkb3gnLFxuICAgIHN1YnRpdGxlOiAnU3VuIGF0IDcwJSBCcmlnaHRuZXNzIFx1MjAxNCBIaWdoIENPXHUyMDgyIFNhdmVzIHRoZSBPY2VhbnMnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnNC41IGJpbGxpb24geWVhcnMgYWdvLCBvdXIgeW91bmcgU3VuIHdhcyAzMCUgZGltbWVyLiBXaXRob3V0IGEgdGhpY2sgYmxhbmtldCBvZiB2b2xjYW5pYyBjYXJib24gZGlveGlkZSAoaHVuZHJlZHMgb2YgdGltZXMgdG9kYXlcdTIwMTlzIGxldmVsKSwgRWFydGggd291bGQgaGF2ZSBiZWVuIGEgZnJvemVuIGljZSBiYWxsLicsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdHZW9sb2dpc3RzIGZvdW5kIDQtYmlsbGlvbi15ZWFyLW9sZCByb3VuZGVkIHppcmNvbiBjcnlzdGFscyBpbiBBdXN0cmFsaWEgdGhhdCBwcm92ZSBsaXF1aWQgb2NlYW5zIGV4aXN0ZWQgZXZlbiB1bmRlciB0aGUgZGltIGVhcmx5IFN1bi4nLFxuICAgIHRpcDogJ05vdGljZSBob3cgaGlnaCBhdG1vc3BoZXJpYyBDT1x1MjA4MiBzdGFydHMhIEFzIHRoZSBTdW4gYnJpZ2h0ZW5zLCB3YXRjaCB0aGUgd2VhdGhlcmluZyBzY2FsZSBncmFkdWFsbHkgZHJhaW4gZXh0cmEgQ09cdTIwODIuJyxcbiAgICB1bmxvY2tzVGVybXM6IFsnZmFpbnQteW91bmctc3VuJywgJ2dyZWVuaG91c2UtZWZmZWN0J10sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2VyYS1jb250aW5lbnRzJyxcbiAgICB0cmlnZ2VyR3lyOiAxLjMsXG4gICAgZXJhTGFiZWw6ICczLjIgR2EgXHUwMEI3IEFyY2hlYW4gRW9uJyxcbiAgICB0aXRsZTogJ0NvbnRpbmVudHMgUmlzZSBmcm9tIHRoZSBTZWEnLFxuICAgIHN1YnRpdGxlOiAnU2lsaWNhdGUgUm9jayBXZWF0aGVyaW5nIEJlZ2lucycsXG4gICAgc3VtbWFyeTpcbiAgICAgICdQbGF0ZSB0ZWN0b25pY3MgcHVzaGVzIHRoZSBmaXJzdCBsYXJnZSBncmFuaXRlIGNvbnRpbmVudHMgYWJvdmUgc2VhIGxldmVsLiBSYWluIG1peGVzIHdpdGggQ09cdTIwODIgdG8gZm9ybSB3ZWFrIGNhcmJvbmljIGFjaWQsIGRpc3NvbHZpbmcgc2lsaWNhdGUgcm9ja3MgYW5kIGxvY2tpbmcgY2FyYm9uIGludG8gb2NlYW4gbGltZXN0b25lLicsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdFdmVyeSB0aW1lIHJhaW4gZXJvZGVzIGEgZ3Jhbml0ZSBtb3VudGFpbiwgaXQgcHVsbHMgYSB0aW55IGFtb3VudCBvZiBDT1x1MjA4MiBvdXQgb2YgdGhlIGF0bW9zcGhlcmUgYW5kIHN0b3JlcyBpdCBzYWZlbHkgaW4gc2VhZmxvb3IgY2FyYm9uYXRlIHJvY2suJyxcbiAgICB0aXA6ICdXYXRjaCB0aGUgY3lhbiBkb3dud2FyZCBhcnJvd3M6IHdhcm1lciBhaXIgbWFrZXMgbW9yZSByYWluLCB3aGljaCBzcGVlZHMgdXAgd2VhdGhlcmluZyBhdXRvbWF0aWNhbGx5IHdoZW4gQXV0by1GZWVkYmFjayBpcyBPTi4nLFxuICAgIHVubG9ja3NUZXJtczogWydzaWxpY2F0ZS13ZWF0aGVyaW5nJywgJ2NhcmJvbmF0ZS1zaWxpY2F0ZS1jeWNsZSddLFxuICB9LFxuICB7XG4gICAgaWQ6ICdlcmEtaHVyb25pYW4nLFxuICAgIHRyaWdnZXJHeXI6IDIuMyxcbiAgICBlcmFMYWJlbDogJzIuMiBHYSBcdTAwQjcgUGFsZW9wcm90ZXJvem9pYycsXG4gICAgdGl0bGU6ICdIdXJvbmlhbiBJY2UgU2hvY2shJyxcbiAgICBzdWJ0aXRsZTogJ1JhcGlkIENvb2xpbmcgVGVzdHMgSWNlLUFsYmVkbyBGZWVkYmFjaycsXG4gICAgc3VtbWFyeTpcbiAgICAgICdBIHN1ZGRlbiBkcm9wIGluIGVhcmx5IGdyZWVuaG91c2UgZ2FzZXMgY2hpbGxzIHRoZSBwbGFuZXQhIEFzIGJyaWdodCB3aGl0ZSBpY2Ugc2hlZXRzIGV4cGFuZCwgdGhleSByZWZsZWN0IG1vcmUgc3VubGlnaHQgYmFjayBpbnRvIHNwYWNlXHUyMDE0bWFraW5nIEVhcnRoIGNvb2wgZXZlbiBmYXN0ZXIuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ0FuY2llbnQgZ2xhY2lhbCBib3VsZGVycyBmb3VuZCBpbiBPbnRhcmlvLCBDYW5hZGEgcmVjb3JkIEVhcnRoXHUyMDE5cyB2ZXJ5IGZpcnN0IGdsb2JhbCBpY2UgYWdlIG92ZXIgMiBiaWxsaW9uIHllYXJzIGFnby4nLFxuICAgIHRpcDogJ0lmIEVhcnRoIGRpcHMgbmVhciAwXHUwMEIwQywgYm9vc3QgVm9sY2FuaWMgQWN0aXZpdHkgb3IgbGV0IEF1dG8tRmVlZGJhY2sgc2xvdyByYWluIHNvIHZvbGNhbmljIENPXHUyMDgyIHJlc2N1ZXMgdGhlIHBsYW5ldCEnLFxuICAgIHVubG9ja3NUZXJtczogWydhbGJlZG8nLCAnc25vd2JhbGwtZWFydGgnXSxcbiAgICBwZXJ0dXJiYXRpb246IHtcbiAgICAgIGR1cmF0aW9uU2ltU2VjOiAxMCxcbiAgICAgIHZvbGNhbmljTXVsdDogMC43OCxcbiAgICAgIHdlYXRoZXJpbmdNdWx0OiAxLjI1LFxuICAgICAgdGVtcE9mZnNldEM6IC05LFxuICAgICAgYWNjZW50Q29sb3I6ICcjMzhiZGY4JyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdlcmEtcm9kaW5pYScsXG4gICAgdHJpZ2dlckd5cjogMy43NSxcbiAgICBlcmFMYWJlbDogJzAuNzUgR2EgXHUwMEI3IE5lb3Byb3Rlcm96b2ljJyxcbiAgICB0aXRsZTogJ1N1cGVyY29udGluZW50IFJvZGluaWEgQnJlYWtzIFVwJyxcbiAgICBzdWJ0aXRsZTogJ1Ryb3BpY2FsIFJpZnRpbmcgQWNjZWxlcmF0ZXMgV2VhdGhlcmluZycsXG4gICAgc3VtbWFyeTpcbiAgICAgICdUaGUgZ2lhbnQgc3VwZXJjb250aW5lbnQgUm9kaW5pYSBzcGxpdHMgYXBhcnQgbmVhciB0aGUgd2FybSBlcXVhdG9yLiBIZWF2eSB0cm9waWNhbCByYWluIHBvdXJzIG92ZXIgZnJlc2ggdm9sY2FuaWMgcm9jaywgZHJhaW5pbmcgQ09cdTIwODIgYXQgaGlnaCBzcGVlZCBhbmQgcmlza2luZyBhbm90aGVyIFNub3diYWxsIEVhcnRoIScsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdTY2llbnRpc3RzIHRoaW5rIHRoZSBicmVha3VwIG9mIFJvZGluaWEgdHJpZ2dlcmVkIHRoZSBDcnlvZ2VuaWFuIFwiU25vd2JhbGwgRWFydGhcIiBnbGFjaWF0aW9ucyByaWdodCBiZWZvcmUgY29tcGxleCBhbmltYWwgbGlmZSBldm9sdmVkLicsXG4gICAgdGlwOiAnV2F0Y2ggdGhlIEJhbGFuY2UgU2NhbGUgdGlwIHRvd2FyZCBXZWF0aGVyaW5nISBJbmNyZWFzZSBWb2xjYW5pYyBPdXRnYXNzaW5nIG9yIHJlZHVjZSBXZWF0aGVyaW5nIGlmIHRlbXBlcmF0dXJlIGRyb3BzIHRvbyBmYXN0LicsXG4gICAgdW5sb2Nrc1Rlcm1zOiBbJ3BsYXRlLXRlY3RvbmljcycsICduZWdhdGl2ZS1mZWVkYmFjayddLFxuICAgIHBlcnR1cmJhdGlvbjoge1xuICAgICAgZHVyYXRpb25TaW1TZWM6IDExLFxuICAgICAgdm9sY2FuaWNNdWx0OiAwLjksXG4gICAgICB3ZWF0aGVyaW5nTXVsdDogMS42NSxcbiAgICAgIHRlbXBPZmZzZXRDOiAtNixcbiAgICAgIGFjY2VudENvbG9yOiAnIzIyZDNlZScsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZXJhLXN1cGVydm9sY2FubycsXG4gICAgdHJpZ2dlckd5cjogNC4yNSxcbiAgICBlcmFMYWJlbDogJzAuMjUgR2EgXHUwMEI3IEVuZC1QZXJtaWFuJyxcbiAgICB0aXRsZTogJ1NpYmVyaWFuIFN1cGVydm9sY2FubyBFcnVwdGlvbiEnLFxuICAgIHN1YnRpdGxlOiAnTWFzc2l2ZSBWb2xjYW5pYyBDT1x1MjA4MiBTdXJnZScsXG4gICAgc3VtbWFyeTpcbiAgICAgICdFbm9ybW91cyB2b2xjYW5pYyBmaXNzdXJlcyBlcnVwdCBhY3Jvc3MgU2liZXJpYSBmb3IgaHVuZHJlZHMgb2YgdGhvdXNhbmRzIG9mIHllYXJzLCBmbG9vZGluZyB0aGUgc2t5IHdpdGggY2FyYm9uIGRpb3hpZGUgYW5kIHB1c2hpbmcgc3VyZmFjZSB0ZW1wZXJhdHVyZXMgZGFuZ2Vyb3VzbHkgaGlnaCEnLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnVGhlIFNpYmVyaWFuIFRyYXBzIGNvdmVyZWQgYW4gYXJlYSBsYXJnZXIgdGhhbiBXZXN0ZXJuIEV1cm9wZSBpbiBsYXZhIGFuZCBjYXVzZWQgcmFwaWQgZ2xvYmFsIHdhcm1pbmcgMjUyIG1pbGxpb24geWVhcnMgYWdvLicsXG4gICAgdGlwOiAnV2F0Y2ggdGhlIGFtYmVyIGFycm93cyBzdXJnZSEgRGlhbCBkb3duIFZvbGNhbmljIEFjdGl2aXR5IG9yIGJvb3N0IENvbnRpbmVudGFsIFdlYXRoZXJpbmcgdG8gcHJldmVudCBhIGhvdGhvdXNlIGNyaXNpcy4nLFxuICAgIHVubG9ja3NUZXJtczogWyd2b2xjYW5pYy1vdXRnYXNzaW5nJ10sXG4gICAgcGVydHVyYmF0aW9uOiB7XG4gICAgICBkdXJhdGlvblNpbVNlYzogMTAsXG4gICAgICB2b2xjYW5pY011bHQ6IDIuMSxcbiAgICAgIHdlYXRoZXJpbmdNdWx0OiAwLjk1LFxuICAgICAgdGVtcE9mZnNldEM6IDgsXG4gICAgICBhY2NlbnRDb2xvcjogJyNmYjkyM2MnLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2VyYS1oaW1hbGF5YXMnLFxuICAgIHRyaWdnZXJHeXI6IDQuNDUsXG4gICAgZXJhTGFiZWw6ICcwLjA1IEdhIFx1MDBCNyBDZW5vem9pYyBFcmEnLFxuICAgIHRpdGxlOiAnSGltYWxheWFuIE1vdW50YWluIFVwbGlmdCcsXG4gICAgc3VidGl0bGU6ICdGcmVzaCBTaWxpY2F0ZSBSb2NrIENvb2xzIE1vZGVybiBFYXJ0aCcsXG4gICAgc3VtbWFyeTpcbiAgICAgICdJbmRpYSBjb2xsaWRlcyB3aXRoIEFzaWEsIHRocnVzdGluZyB1cCB0aGUgdG93ZXJpbmcgSGltYWxheWFuIG1vdW50YWlucy4gRnJlc2ggZXhwb3NlZCBzaWxpY2F0ZSByb2NrIGFuZCBtb25zb29uIHJhaW5zIGRyYXcgZG93biBDT1x1MjA4MiwgY29vbGluZyBFYXJ0aCBpbnRvIGl0cyBtb2Rlcm4gfjE1XHUwMEIwQyBzd2VldCBzcG90LicsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdHZW9jaGVtaXN0cyBtZWFzdXJlIGRpc3NvbHZlZCBjYWxjaXVtIGFuZCBiaWNhcmJvbmF0ZSBpbiBIaW1hbGF5YW4gcml2ZXJzIHRvZGF5IHRvIHRyYWNrIEVhcnRoXHUyMDE5cyB0aGVybW9zdGF0IGluIHJlYWwgdGltZS4nLFxuICAgIHRpcDogJ1lvdSBhcmUgcGFzc2luZyBQcmVzZW50IERheSAoMC4wIEdhLCAxMDAlIFN1bikhIEdldCByZWFkeSBmb3IgdGhlIGJyaWdodGVuaW5nIGZ1dHVyZSBTdW4uJyxcbiAgICB1bmxvY2tzVGVybXM6IFsnaGFiaXRhYmxlLXpvbmUnXSxcbiAgICBwZXJ0dXJiYXRpb246IHtcbiAgICAgIGR1cmF0aW9uU2ltU2VjOiA4LFxuICAgICAgdm9sY2FuaWNNdWx0OiAxLjAsXG4gICAgICB3ZWF0aGVyaW5nTXVsdDogMS4zOCxcbiAgICAgIHRlbXBPZmZzZXRDOiAtMixcbiAgICAgIGFjY2VudENvbG9yOiAnIzM0ZDM5OScsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZXJhLWZ1dHVyZS1zdW4nLFxuICAgIHRyaWdnZXJHeXI6IDQuNzIsXG4gICAgZXJhTGFiZWw6ICcrMC4yMiBHYSBcdTAwQjcgRmFyIEZ1dHVyZScsXG4gICAgdGl0bGU6ICdUaGUgQnJpZ2h0ZW5pbmcgRnV0dXJlIFN1bicsXG4gICAgc3VidGl0bGU6ICdBcHByb2FjaGluZyB0aGUgSW5uZXIgRWRnZSBvZiB0aGUgSGFiaXRhYmxlIFpvbmUnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnQXMgdGhlIFN1biBhZ2VzLCBpdHMgY29yZSBmdXNlcyBoeWRyb2dlbiBmYXN0ZXIgYW5kIHNoaW5lcyBicmlnaHRlciB0aGFuIGV2ZXIgKDEwMyUrKS4gRXZlbiB3aXRoIHZlcnkgbG93IENPXHUyMDgyLCBFYXJ0aCBmZWVscyB0aGUgaGVhdCBhcyBpdCBhcHByb2FjaGVzIHRoZSBSdW5hd2F5IEdyZWVuaG91c2UgdGhyZXNob2xkLicsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdJbiByb3VnaGx5IDEgYmlsbGlvbiB5ZWFycywgb3VyIGJyaWdodGVuaW5nIFN1biB3aWxsIGV2ZW50dWFsbHkgcHVzaCBFYXJ0aFx1MjAxOXMgdGhlcm1vc3RhdCB0byBpdHMgbGltaXRcdTIwMTRqdXN0IGxpa2UgVmVudXMgZXhwZXJpZW5jZWQgYmlsbGlvbnMgb2YgeWVhcnMgYWdvLicsXG4gICAgdGlwOiAnS2VlcCBWb2xjYW5pYyBBY3Rpdml0eSBsb3cgYW5kIFdlYXRoZXJpbmcgc3Ryb25nIHRvIGd1aWRlIEVhcnRoIHNhZmVseSB0byArMC41IEdhIScsXG4gICAgdW5sb2Nrc1Rlcm1zOiBbJ3J1bmF3YXktZ3JlZW5ob3VzZSddLFxuICAgIHBlcnR1cmJhdGlvbjoge1xuICAgICAgZHVyYXRpb25TaW1TZWM6IDEwLFxuICAgICAgdm9sY2FuaWNNdWx0OiAxLjE1LFxuICAgICAgd2VhdGhlcmluZ011bHQ6IDAuODgsXG4gICAgICB0ZW1wT2Zmc2V0QzogNSxcbiAgICAgIGFjY2VudENvbG9yOiAnI2Y1OWUwYicsXG4gICAgfSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWV9FTlRSSUVTOiBHbG9zc2FyeUVudHJ5W10gPSBbXG4gIHtcbiAgICBpZDogJ2ZhaW50LXlvdW5nLXN1bicsXG4gICAgdGVybTogJ0ZhaW50IFlvdW5nIFN1bicsXG4gICAgY2F0ZWdvcnk6ICdTb2xhcicsXG4gICAgc2hvcnREZWY6ICc0LjUgYmlsbGlvbiB5ZWFycyBhZ28sIHRoZSBTdW4gd2FzIGFib3V0IDMwJSBkaW1tZXIgdGhhbiB0b2RheSBiZWNhdXNlIGl0cyBjb3JlIGhhZCBsZXNzIGhlbGl1bSBhbmQgZnVzZWQgZnVlbCBtb3JlIHNsb3dseS4nLFxuICAgIGFuYWxvZ3k6ICdMaWtlIGEgY2FtcGZpcmUgdGhhdCBzdGFydHMgc21hbGwgYW5kIGdsb3dzIGJyaWdodGVyIGFzIHRoZSBjb2FscyBoZWF0IHVwIG92ZXIgaG91cnMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZ3JlZW5ob3VzZS1lZmZlY3QnLFxuICAgIHRlcm06ICdHcmVlbmhvdXNlIEVmZmVjdCcsXG4gICAgY2F0ZWdvcnk6ICdBdG1vc3BoZXJlJyxcbiAgICBzaG9ydERlZjogJ0dhc2VzIGxpa2UgQ09cdTIwODIgbGV0IHN1bmxpZ2h0IGluLCB0aGVuIHRyYXAgb3V0Z29pbmcgaGVhdCBlbmVyZ3kgc28gdGhlIHBsYW5ldCBzdGF5cyB3YXJtZXIgdGhhbiBiYXJlIHJvY2sgaW4gc3BhY2UuJyxcbiAgICBhbmFsb2d5OiAnTGlrZSBhIGNvenkgYmxhbmtldCBvbiBhIGNvbGQgbmlnaHRcdTIwMTRtb3JlIENPXHUyMDgyIG1lYW5zIGEgdGhpY2tlciBibGFua2V0LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NpbGljYXRlLXdlYXRoZXJpbmcnLFxuICAgIHRlcm06ICdTaWxpY2F0ZSBXZWF0aGVyaW5nJyxcbiAgICBjYXRlZ29yeTogJ0dlb2xvZ3knLFxuICAgIHNob3J0RGVmOiAnUmFpbndhdGVyIGFic29yYnMgQ09cdTIwODIgZnJvbSB0aGUgYWlyIGFuZCBjaGVtaWNhbGx5IHJlYWN0cyB3aXRoIHNpbGljYXRlIHJvY2tzIChsaWtlIGdyYW5pdGUpLCB3YXNoaW5nIGNhcmJvbiBpbnRvIHJpdmVycyBhbmQgbG9ja2luZyBpdCBpbnRvIG9jZWFuIHJvY2tzLicsXG4gICAgYW5hbG9neTogJ0xpa2UgYSBwbGFuZXRhcnkgcmFpbi1wb3dlcmVkIHNwb25nZSB0aGF0IHNjcnVicyBDT1x1MjA4MiBvdXQgb2YgdGhlIHNreS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjYXJib25hdGUtc2lsaWNhdGUtY3ljbGUnLFxuICAgIHRlcm06ICdDYXJib25hdGUtU2lsaWNhdGUgQ3ljbGUnLFxuICAgIGNhdGVnb3J5OiAnRmVlZGJhY2snLFxuICAgIHNob3J0RGVmOiAnRWFydGhcdTIwMTlzIGJpbGxpb24teWVhciBjYXJib24gbG9vcDogdm9sY2Fub2VzIHJlbGVhc2UgQ09cdTIwODIgaW50byB0aGUgYWlyLCByYWluIHdlYXRoZXJzIGl0IGludG8gb2NlYW4gbGltZXN0b25lLCBhbmQgcGxhdGUgdGVjdG9uaWNzIHJlY3ljbGVzIHRoYXQgcm9jayBiYWNrIGludG8gdm9sY2Fub2VzLicsXG4gICAgYW5hbG9neTogJ0xpa2UgYSBob21lIHRoZXJtb3N0YXQgY29ubmVjdGVkIHRvIGJvdGggYSBoZWF0ZXIgKHZvbGNhbm9lcykgYW5kIGFuIGFpciBjb25kaXRpb25lciAod2VhdGhlcmluZyByYWluKS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhbGJlZG8nLFxuICAgIHRlcm06ICdBbGJlZG8gKFJlZmxlY3Rpdml0eSknLFxuICAgIGNhdGVnb3J5OiAnRmVlZGJhY2snLFxuICAgIHNob3J0RGVmOiAnSG93IG11Y2ggc3VubGlnaHQgYSBzdXJmYWNlIHJlZmxlY3RzIGJhY2sgdG8gc3BhY2UuIEJyaWdodCB3aGl0ZSBpY2UgaGFzIGhpZ2ggYWxiZWRvIChyZWZsZWN0cyBoZWF0KSwgd2hpbGUgZGFyayBibHVlIG9jZWFucyBoYXZlIGxvdyBhbGJlZG8gKGFic29yYiBoZWF0KS4nLFxuICAgIGFuYWxvZ3k6ICdMaWtlIHdlYXJpbmcgYSB3aGl0ZSBzaGlydCB2cy4gYSBibGFjayBzaGlydCBvbiBhIHN1bm55IGRheS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzbm93YmFsbC1lYXJ0aCcsXG4gICAgdGVybTogJ1Nub3diYWxsIEVhcnRoJyxcbiAgICBjYXRlZ29yeTogJ0ZlZWRiYWNrJyxcbiAgICBzaG9ydERlZjogJ0EgZGVlcC1mcmVlemUgc3RhdGUgKDwgMFx1MDBCMEMpIHdoZXJlIGljZSBzcHJlYWRzIHRvd2FyZCB0aGUgZXF1YXRvci4gQmVjYXVzZSByYWluIHN0b3BzLCBzaWxpY2F0ZSB3ZWF0aGVyaW5nIGhhbHRzXHUyMDE0YWxsb3dpbmcgdm9sY2FuaWMgQ09cdTIwODIgdG8gZXZlbnR1YWxseSBtZWx0IHRoZSBpY2UhJyxcbiAgICBhbmFsb2d5OiAnQSBwbGFuZXRhcnkgZnJlZXplciB0aGF0IHNsb3dseSBkZWZyb3N0cyBvbmNlIHRoZSBoZWF0ZXIgKHZvbGNhbm9lcykgcnVucyBsb25nIGVub3VnaC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwbGF0ZS10ZWN0b25pY3MnLFxuICAgIHRlcm06ICdQbGF0ZSBUZWN0b25pY3MnLFxuICAgIGNhdGVnb3J5OiAnR2VvbG9neScsXG4gICAgc2hvcnREZWY6ICdUaGUgc2xvdyBtb3ZlbWVudCBvZiBFYXJ0aFx1MjAxOXMgcm9ja3kgY3J1c3RhbCBwbGF0ZXMsIHdoaWNoIGJ1aWxkcyBtb3VudGFpbnMgZm9yIHdlYXRoZXJpbmcgYW5kIHBvd2VycyB2b2xjYW5vZXMgdGhhdCByZWN5Y2xlIHRyYXBwZWQgQ09cdTIwODIuJyxcbiAgICBhbmFsb2d5OiAnRWFydGhcdTIwMTlzIGdpYW50IGNvbnZleW9yIGJlbHQgZm9yIHJlY3ljbGluZyByb2NrIGFuZCBjYXJib24uJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbmVnYXRpdmUtZmVlZGJhY2snLFxuICAgIHRlcm06ICdOZWdhdGl2ZSBGZWVkYmFjayBMb29wJyxcbiAgICBjYXRlZ29yeTogJ0ZlZWRiYWNrJyxcbiAgICBzaG9ydERlZjogJ0Egc2VsZi1jb3JyZWN0aW5nIHByb2Nlc3Mgd2hlcmUgYSBjaGFuZ2UgdHJpZ2dlcnMgYSByZXNwb25zZSB0aGF0IHB1c2hlcyBiYWNrIGluIHRoZSBvcHBvc2l0ZSBkaXJlY3Rpb24sIGtlZXBpbmcgdGVtcGVyYXR1cmUgc3RhYmxlLicsXG4gICAgYW5hbG9neTogJ1doZW4gYSByb29tIGdldHMgdG9vIHdhcm0sIHRoZSB0aGVybW9zdGF0IHR1cm5zIG9uIGNvb2xpbmc7IHdoZW4gaXQgZ2V0cyB0b28gY29sZCwgaXQgbGV0cyBoZWF0IGJ1aWxkIHVwLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3ZvbGNhbmljLW91dGdhc3NpbmcnLFxuICAgIHRlcm06ICdWb2xjYW5pYyBPdXRnYXNzaW5nJyxcbiAgICBjYXRlZ29yeTogJ0dlb2xvZ3knLFxuICAgIHNob3J0RGVmOiAnVGhlIHN0ZWFkeSByZWxlYXNlIG9mIENPXHUyMDgyIGFuZCBvdGhlciBnYXNlcyBmcm9tIHZvbGNhbm9lcyBhbmQgbWlkLW9jZWFuIHJpZGdlcyBpbnRvIHRoZSBhdG1vc3BoZXJlLicsXG4gICAgYW5hbG9neTogJ0VhcnRoXHUyMDE5cyBuYXR1cmFsIGNhcmJvbiBjaGltbmV5IHRoYXQga2VlcHMgdGhlIGF0bW9zcGhlcmUgZnJvbSBydW5uaW5nIG91dCBvZiBncmVlbmhvdXNlIGdhcy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdoYWJpdGFibGUtem9uZScsXG4gICAgdGVybTogJ0hhYml0YWJsZSBab25lJyxcbiAgICBjYXRlZ29yeTogJ1NvbGFyJyxcbiAgICBzaG9ydERlZjogJ1RoZSBcIkdvbGRpbG9ja3NcIiBvcmJpdGFsIHJhbmdlIGFyb3VuZCBhIHN0YXIgd2hlcmUgYSByb2NreSBwbGFuZXQgd2l0aCBhbiBhdG1vc3BoZXJlIGNhbiBrZWVwIGxpcXVpZCB3YXRlciBvbiBpdHMgc3VyZmFjZSAoMFx1MDBCMEMgdG8gNTBcdTAwQjBDIGhlcmUpLicsXG4gICAgYW5hbG9neTogJ05vdCB0b28gY2xvc2UgdG8gdGhlIGZpcmUsIG5vdCB0b28gZmFyXHUyMDE0anVzdCByaWdodCBmb3IgbGlxdWlkIG9jZWFucy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdydW5hd2F5LWdyZWVuaG91c2UnLFxuICAgIHRlcm06ICdSdW5hd2F5IEdyZWVuaG91c2UnLFxuICAgIGNhdGVnb3J5OiAnQXRtb3NwaGVyZScsXG4gICAgc2hvcnREZWY6ICdXaGVuIGEgcGxhbmV0IGdldHMgc28gaG90ICg+IDUwXHUwMEIwQykgdGhhdCBvY2VhbnMgZXZhcG9yYXRlIGludG8gdGhpY2sgd2F0ZXItdmFwb3IgY2xvdWRzLCB0cmFwcGluZyBldmVuIG1vcmUgaGVhdCB1bnRpbCBhbGwgc3VyZmFjZSB3YXRlciBib2lscyBhd2F5LicsXG4gICAgYW5hbG9neTogJ0xpa2UgYSBwYXJrZWQgY2FyIGluIHN1bW1lciBzdW4gd2l0aCB0aGUgd2luZG93cyByb2xsZWQgdXBcdTIwMTR0cmFwcGVkIGhlYXQgZmVlZHMgb24gaXRzZWxmLicsXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IEVSQV9FVkVOVFMgfSBmcm9tICcuLi9kYXRhL2VkdWNhdGlvbic7XG5pbXBvcnQge1xuICBBY3RpdmVQZXJ0dXJiYXRpb24sXG4gIEVyYUV2ZW50LFxuICBFeHBlcmltZW50SWQsXG4gIEhhYml0YWJpbGl0eVN0YXR1cyxcbiAgSGlzdG9yeVBvaW50LFxuICBTaW11bGF0aW9uU25hcHNob3QsXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTaW1DYWxsYmFja3Mge1xuICBvbkVyYUV2ZW50PzogKGV2ZW50OiBFcmFFdmVudCkgPT4gdm9pZDtcbiAgb25DcmlzaXM/OiAodHlwZTogJ3Nub3diYWxsJyB8ICdncmVlbmhvdXNlJykgPT4gdm9pZDtcbiAgb25WaWN0b3J5PzogKCkgPT4gdm9pZDtcbiAgb25XYXJuaW5nU3RhdGVDaGFuZ2U/OiAoc3RhdHVzOiBIYWJpdGFiaWxpdHlTdGF0dXMpID0+IHZvaWQ7XG59XG5cbmNvbnN0IE1BWF9USU1FX0dZUiA9IDUuMDsgLy8gMC4wID0gNC41IEdhLCA0LjUgPSBQcmVzZW50IERheSwgNS4wID0gKzAuNSBHYVxuY29uc3QgR1lSX1BFUl9TSU1fU0VDX0FUXzFYID0gMC4wMzg7IC8vIH4xMzFzIGF0IDF4LCB+MjZzIGF0IDV4XG5jb25zdCBDUklTSVNfTElNSVRfU0VDID0gNy4wO1xuXG5leHBvcnQgY2xhc3MgVGhlcm1vc3RhdFNpbSB7XG4gIHByaXZhdGUgdGltZUd5ciA9IDAuMDtcbiAgcHJpdmF0ZSBjbzJQQUwgPSAzNjAuMDsgLy8gSGlnaCBlYXJseSBDTzIga2VlcHMgRmFpbnQgWW91bmcgU3VuIH4xNlx1MDBCMENcbiAgcHJpdmF0ZSB0ZW1wQyA9IDE2LjA7XG4gIHByaXZhdGUgaWNlRnJhY3Rpb24gPSAwLjA4O1xuICBwcml2YXRlIHZvbGNhbmljU2xpZGVyID0gMS4wO1xuICBwcml2YXRlIHdlYXRoZXJpbmdTbGlkZXIgPSAxLjA7XG4gIHByaXZhdGUgYXV0b0ZlZWRiYWNrID0gdHJ1ZTtcbiAgcHJpdmF0ZSB0aW1lU3BlZWQgPSAxO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIHRvdGFsU2ltVGltZSA9IDA7XG4gIHByaXZhdGUgaGFiaXRhYmxlU2ltVGltZSA9IDA7XG4gIHByaXZhdGUgdGVtcFN1bSA9IDA7XG4gIHByaXZhdGUgdGVtcFNhbXBsZXMgPSAwO1xuXG4gIHByaXZhdGUgY3Jpc2lzVGltZXJTZWMgPSAwO1xuICBwcml2YXRlIGNyaXNpc1R5cGU6ICdub25lJyB8ICdzbm93YmFsbCcgfCAnZ3JlZW5ob3VzZScgPSAnbm9uZSc7XG4gIHByaXZhdGUgbGFzdFN0YXR1czogSGFiaXRhYmlsaXR5U3RhdHVzID0gJ2hhYml0YWJsZSc7XG5cbiAgcHJpdmF0ZSBhY3RpdmVQZXJ0dXJiYXRpb25zOiBBY3RpdmVQZXJ0dXJiYXRpb25bXSA9IFtdO1xuICBwcml2YXRlIHVubG9ja2VkVGVybXMgPSBuZXcgU2V0PHN0cmluZz4oWydmYWludC15b3VuZy1zdW4nLCAnZ3JlZW5ob3VzZS1lZmZlY3QnXSk7XG4gIHByaXZhdGUgdHJpZ2dlcmVkRXZlbnRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgaGlzdG9yeTogSGlzdG9yeVBvaW50W10gPSBbXTtcbiAgcHJpdmF0ZSBoaXN0b3J5U2FtcGxlQWNjdW0gPSAwO1xuXG4gIHByaXZhdGUgY2FsbGJhY2tzOiBTaW1DYWxsYmFja3M7XG4gIHByaXZhdGUgZmluaXNoZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IFNpbUNhbGxiYWNrcyA9IHt9KSB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5yZWNvcmRIaXN0b3J5UG9pbnQoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldCgpOiB2b2lkIHtcbiAgICB0aGlzLnRpbWVHeXIgPSAwLjA7XG4gICAgdGhpcy5jbzJQQUwgPSAzNjAuMDtcbiAgICB0aGlzLnRlbXBDID0gMTYuMjtcbiAgICB0aGlzLmljZUZyYWN0aW9uID0gMC4wODtcbiAgICB0aGlzLnZvbGNhbmljU2xpZGVyID0gMS4wO1xuICAgIHRoaXMud2VhdGhlcmluZ1NsaWRlciA9IDEuMDtcbiAgICB0aGlzLmF1dG9GZWVkYmFjayA9IHRydWU7XG4gICAgdGhpcy50aW1lU3BlZWQgPSAxO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy50b3RhbFNpbVRpbWUgPSAwO1xuICAgIHRoaXMuaGFiaXRhYmxlU2ltVGltZSA9IDA7XG4gICAgdGhpcy50ZW1wU3VtID0gMDtcbiAgICB0aGlzLnRlbXBTYW1wbGVzID0gMDtcbiAgICB0aGlzLmNyaXNpc1RpbWVyU2VjID0gMDtcbiAgICB0aGlzLmNyaXNpc1R5cGUgPSAnbm9uZSc7XG4gICAgdGhpcy5sYXN0U3RhdHVzID0gJ2hhYml0YWJsZSc7XG4gICAgdGhpcy5hY3RpdmVQZXJ0dXJiYXRpb25zID0gW107XG4gICAgdGhpcy51bmxvY2tlZFRlcm1zID0gbmV3IFNldDxzdHJpbmc+KFsnZmFpbnQteW91bmctc3VuJywgJ2dyZWVuaG91c2UtZWZmZWN0J10pO1xuICAgIHRoaXMudHJpZ2dlcmVkRXZlbnRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gICAgdGhpcy5oaXN0b3J5ID0gW107XG4gICAgdGhpcy5oaXN0b3J5U2FtcGxlQWNjdW0gPSAwO1xuICAgIHRoaXMuZmluaXNoZWQgPSBmYWxzZTtcbiAgICB0aGlzLnJlY29yZEhpc3RvcnlQb2ludCgpO1xuICB9XG5cbiAgcHVibGljIHN0YWJpbGl6ZVJlY292ZXJ5KCk6IHZvaWQge1xuICAgIC8vIEdpdmUgdGhlIHBsYXllciBhIGNsZWFuIHJlY292ZXJ5IG9wdGlvbiBmcm9tIGEgdGlwcGluZyBwb2ludCBpZiB0aGV5IHdhbnQgdG8gY29udGludWVcbiAgICB0aGlzLmNyaXNpc1RpbWVyU2VjID0gMDtcbiAgICB0aGlzLmNyaXNpc1R5cGUgPSAnbm9uZSc7XG4gICAgdGhpcy5maW5pc2hlZCA9IGZhbHNlO1xuICAgIGNvbnN0IGx1bSA9IHRoaXMuY29tcHV0ZVNvbGFyTHVtaW5vc2l0eSh0aGlzLnRpbWVHeXIpO1xuICAgIC8vIFNvbHZlIGFwcHJveGltYXRlIENPMiBQQUwgZm9yIH4xNlx1MDBCMEMgYXQgY3VycmVudCBsdW1pbm9zaXR5XG4gICAgY29uc3QgdGFyZ2V0VGVtcE9mZnNldCA9IDE2IC0gKC0xOCArIChsdW0gLSAxLjApICogNzgpO1xuICAgIGNvbnN0IGlkZWFsTG9nID0gTWF0aC5tYXgoLTIuNSwgTWF0aC5taW4oNy4yLCAodGFyZ2V0VGVtcE9mZnNldCAtIDMzKSAvIDUuNCkpO1xuICAgIHRoaXMuY28yUEFMID0gTWF0aC5tYXgoMC4wNSwgTWF0aC5taW4oMTgwMCwgTWF0aC5leHAoaWRlYWxMb2cpKSk7XG4gICAgdGhpcy50ZW1wQyA9IDE2LjA7XG4gICAgdGhpcy5pY2VGcmFjdGlvbiA9IDAuMDg7XG4gICAgdGhpcy52b2xjYW5pY1NsaWRlciA9IDEuMDtcbiAgICB0aGlzLndlYXRoZXJpbmdTbGlkZXIgPSAxLjA7XG4gICAgdGhpcy5hY3RpdmVQZXJ0dXJiYXRpb25zID0gW107XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRWb2xjYW5pY1NsaWRlcih2YWw6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudm9sY2FuaWNTbGlkZXIgPSBNYXRoLm1heCgwLjIsIE1hdGgubWluKDIuNSwgTnVtYmVyKHZhbC50b0ZpeGVkKDIpKSkpO1xuICB9XG5cbiAgcHVibGljIHNldFdlYXRoZXJpbmdTbGlkZXIodmFsOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLndlYXRoZXJpbmdTbGlkZXIgPSBNYXRoLm1heCgwLjQsIE1hdGgubWluKDIuMiwgTnVtYmVyKHZhbC50b0ZpeGVkKDIpKSkpO1xuICB9XG5cbiAgcHVibGljIHNldEF1dG9GZWVkYmFjayhlbmFibGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5hdXRvRmVlZGJhY2sgPSBlbmFibGVkO1xuICB9XG5cbiAgcHVibGljIHNldFRpbWVTcGVlZChzcGVlZDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50aW1lU3BlZWQgPSBzcGVlZDtcbiAgICBpZiAoc3BlZWQgPiAwKSB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwYXVzZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHBhdXNlZDtcbiAgfVxuXG4gIHB1YmxpYyBpc1BhdXNlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5wYXVzZWQ7XG4gIH1cblxuICBwdWJsaWMgc2NydWJUbyh0YXJnZXRHeXI6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbihNQVhfVElNRV9HWVIgLSAwLjAxLCB0YXJnZXRHeXIpKTtcbiAgICB0aGlzLnRpbWVHeXIgPSBjbGFtcGVkO1xuICAgIHRoaXMuZmluaXNoZWQgPSBmYWxzZTtcbiAgICB0aGlzLmNyaXNpc1RpbWVyU2VjID0gMDtcbiAgICB0aGlzLmNyaXNpc1R5cGUgPSAnbm9uZSc7XG4gICAgdGhpcy5hY3RpdmVQZXJ0dXJiYXRpb25zID0gW107XG5cbiAgICAvLyBBZGp1c3QgQ08yIHNtb290aGx5IHRvIGEgcmVhbGlzdGljIGJhc2VsaW5lIGZvciB0aGF0IGVyYSBzbyBzY3J1YmJpbmcgZmVlbHMgaW50dWl0aXZlXG4gICAgY29uc3QgbHVtID0gdGhpcy5jb21wdXRlU29sYXJMdW1pbm9zaXR5KGNsYW1wZWQpO1xuICAgIC8vIEF0IGx1bT0wLjcwIC0+IH4zNjAgUEFMOyBhdCBsdW09MS4wIC0+IH4xLjEgUEFMOyBhdCBsdW09MS4wNDUgLT4gfjAuMjUgUEFMXG4gICAgY29uc3QgdGFyZ2V0Q28yID0gTWF0aC5leHAoKCgxLjAgLSBsdW0pICogNzgpIC8gNC4wKTtcbiAgICB0aGlzLmNvMlBBTCA9IE1hdGgubWF4KDAuMTIsIE1hdGgubWluKDkwMCwgdGFyZ2V0Q28yKSk7XG4gICAgdGhpcy50ZW1wQyA9IHRoaXMuY29tcHV0ZUVxdWlsaWJyaXVtVGVtcChsdW0sIHRoaXMuY28yUEFMLCAwLjA4LCAwKTtcbiAgICB0aGlzLmljZUZyYWN0aW9uID0gdGhpcy5jb21wdXRlVGFyZ2V0SWNlKHRoaXMudGVtcEMpO1xuXG4gICAgLy8gTWFyayBlYXJsaWVyIGV2ZW50cyBhcyB0cmlnZ2VyZWQgc28gc2NydWJiaW5nIGZvcndhcmQgZG9lc24ndCBzcGFtIG9sZCBwb3B1cHNcbiAgICB0aGlzLnRyaWdnZXJlZEV2ZW50cy5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgZXYgb2YgRVJBX0VWRU5UUykge1xuICAgICAgaWYgKGV2LnRyaWdnZXJHeXIgPCBjbGFtcGVkIC0gMC4wNSkge1xuICAgICAgICB0aGlzLnRyaWdnZXJlZEV2ZW50cy5hZGQoZXYuaWQpO1xuICAgICAgICBmb3IgKGNvbnN0IHQgb2YgZXYudW5sb2Nrc1Rlcm1zKSB0aGlzLnVubG9ja2VkVGVybXMuYWRkKHQpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmhpc3RvcnkgPSBbXTtcbiAgICB0aGlzLnJlY29yZEhpc3RvcnlQb2ludCgpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJFeHBlcmltZW50KGlkOiBFeHBlcmltZW50SWQpOiB2b2lkIHtcbiAgICBpZiAoaWQgPT09ICdzdXBlcnZvbGNhbm8nKSB7XG4gICAgICB0aGlzLmFjdGl2ZVBlcnR1cmJhdGlvbnMucHVzaCh7XG4gICAgICAgIGlkOiBgZXhwLXZvbGNhbm8tJHtEYXRlLm5vdygpfWAsXG4gICAgICAgIG5hbWU6ICdTdXBlcnZvbGNhbm8gU3VyZ2UnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0Zsb29kIGJhc2FsdHMgcHVtcCAyLjJcdTAwRDcgdm9sY2FuaWMgQ09cdTIwODIgaW50byB0aGUgYXRtb3NwaGVyZS4nLFxuICAgICAgICByZW1haW5pbmdTaW1TZWM6IDksXG4gICAgICAgIHRvdGFsU2ltU2VjOiA5LFxuICAgICAgICB2b2xjYW5pY011bHQ6IDIuMixcbiAgICAgICAgd2VhdGhlcmluZ011bHQ6IDEuMCxcbiAgICAgICAgdGVtcE9mZnNldEM6IDYsXG4gICAgICAgIGFjY2VudENvbG9yOiAnI2ZiOTIzYycsXG4gICAgICB9KTtcbiAgICAgIHRoaXMudW5sb2NrZWRUZXJtcy5hZGQoJ3ZvbGNhbmljLW91dGdhc3NpbmcnKTtcbiAgICB9IGVsc2UgaWYgKGlkID09PSAndXBsaWZ0Jykge1xuICAgICAgdGhpcy5hY3RpdmVQZXJ0dXJiYXRpb25zLnB1c2goe1xuICAgICAgICBpZDogYGV4cC11cGxpZnQtJHtEYXRlLm5vdygpfWAsXG4gICAgICAgIG5hbWU6ICdNb3VudGFpbiBVcGxpZnQnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0ZyZXNoIGV4cG9zZWQgc2lsaWNhdGUgcm9jayBib29zdHMgQ09cdTIwODIgcmFpbiB3ZWF0aGVyaW5nIHRvIDEuOFx1MDBENy4nLFxuICAgICAgICByZW1haW5pbmdTaW1TZWM6IDksXG4gICAgICAgIHRvdGFsU2ltU2VjOiA5LFxuICAgICAgICB2b2xjYW5pY011bHQ6IDEuMCxcbiAgICAgICAgd2VhdGhlcmluZ011bHQ6IDEuOCxcbiAgICAgICAgdGVtcE9mZnNldEM6IC0zLFxuICAgICAgICBhY2NlbnRDb2xvcjogJyMzNGQzOTknLFxuICAgICAgfSk7XG4gICAgICB0aGlzLnVubG9ja2VkVGVybXMuYWRkKCdzaWxpY2F0ZS13ZWF0aGVyaW5nJyk7XG4gICAgfSBlbHNlIGlmIChpZCA9PT0gJ2FzdGVyb2lkJykge1xuICAgICAgdGhpcy5hY3RpdmVQZXJ0dXJiYXRpb25zLnB1c2goe1xuICAgICAgICBpZDogYGV4cC1hc3Rlcm9pZC0ke0RhdGUubm93KCl9YCxcbiAgICAgICAgbmFtZTogJ0FzdGVyb2lkIER1c3QgQ2hpbGwnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0ltcGFjdCBkdXN0IGRpbXMgc3VubGlnaHQgYnJpZWZseSwgdGVzdGluZyBJY2UtQWxiZWRvIHJlY292ZXJ5LicsXG4gICAgICAgIHJlbWFpbmluZ1NpbVNlYzogOCxcbiAgICAgICAgdG90YWxTaW1TZWM6IDgsXG4gICAgICAgIHZvbGNhbmljTXVsdDogMS4wLFxuICAgICAgICB3ZWF0aGVyaW5nTXVsdDogMS4wLFxuICAgICAgICB0ZW1wT2Zmc2V0QzogLTEzLFxuICAgICAgICBhY2NlbnRDb2xvcjogJyMzOGJkZjgnLFxuICAgICAgfSk7XG4gICAgICB0aGlzLnVubG9ja2VkVGVybXMuYWRkKCdhbGJlZG8nKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcChyZWFsRHRTZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQgfHwgdGhpcy5maW5pc2hlZCB8fCB0aGlzLnRpbWVTcGVlZCA8PSAwKSByZXR1cm47XG5cbiAgICBjb25zdCBkdCA9IE1hdGgubWluKHJlYWxEdFNlY29uZHMsIDAuMSkgKiB0aGlzLnRpbWVTcGVlZDtcbiAgICBpZiAoZHQgPD0gMCkgcmV0dXJuO1xuXG4gICAgLy8gMS4gQWR2YW5jZSBEZWVwIFRpbWVcbiAgICB0aGlzLnRpbWVHeXIgPSBNYXRoLm1pbihNQVhfVElNRV9HWVIsIHRoaXMudGltZUd5ciArIGR0ICogR1lSX1BFUl9TSU1fU0VDX0FUXzFYKTtcblxuICAgIC8vIDIuIENoZWNrIEVyYSBFdmVudHNcbiAgICBmb3IgKGNvbnN0IGV2IG9mIEVSQV9FVkVOVFMpIHtcbiAgICAgIGlmICghdGhpcy50cmlnZ2VyZWRFdmVudHMuaGFzKGV2LmlkKSAmJiB0aGlzLnRpbWVHeXIgPj0gZXYudHJpZ2dlckd5cikge1xuICAgICAgICB0aGlzLnRyaWdnZXJlZEV2ZW50cy5hZGQoZXYuaWQpO1xuICAgICAgICBmb3IgKGNvbnN0IHRlcm0gb2YgZXYudW5sb2Nrc1Rlcm1zKSB7XG4gICAgICAgICAgdGhpcy51bmxvY2tlZFRlcm1zLmFkZCh0ZXJtKTtcbiAgICAgICAgfVxuICAgICAgICBpZiAoZXYucGVydHVyYmF0aW9uKSB7XG4gICAgICAgICAgdGhpcy5hY3RpdmVQZXJ0dXJiYXRpb25zLnB1c2goe1xuICAgICAgICAgICAgaWQ6IGV2LmlkLFxuICAgICAgICAgICAgbmFtZTogZXYudGl0bGUsXG4gICAgICAgICAgICBkZXNjcmlwdGlvbjogZXYuc3VidGl0bGUsXG4gICAgICAgICAgICByZW1haW5pbmdTaW1TZWM6IGV2LnBlcnR1cmJhdGlvbi5kdXJhdGlvblNpbVNlYyxcbiAgICAgICAgICAgIHRvdGFsU2ltU2VjOiBldi5wZXJ0dXJiYXRpb24uZHVyYXRpb25TaW1TZWMsXG4gICAgICAgICAgICB2b2xjYW5pY011bHQ6IGV2LnBlcnR1cmJhdGlvbi52b2xjYW5pY011bHQsXG4gICAgICAgICAgICB3ZWF0aGVyaW5nTXVsdDogZXYucGVydHVyYmF0aW9uLndlYXRoZXJpbmdNdWx0LFxuICAgICAgICAgICAgdGVtcE9mZnNldEM6IGV2LnBlcnR1cmJhdGlvbi50ZW1wT2Zmc2V0QyxcbiAgICAgICAgICAgIGFjY2VudENvbG9yOiBldi5wZXJ0dXJiYXRpb24uYWNjZW50Q29sb3IsXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25FcmFFdmVudD8uKGV2KTtcbiAgICAgICAgYnJlYWs7IC8vIFRyaWdnZXIgYXQgbW9zdCBvbmUgZXZlbnQgcGVyIGZyYW1lXG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gVXBkYXRlIEFjdGl2ZSBQZXJ0dXJiYXRpb25zXG4gICAgbGV0IGV2ZW50Vm9sY011bHQgPSAxLjA7XG4gICAgbGV0IGV2ZW50V2VhdGhNdWx0ID0gMS4wO1xuICAgIGxldCBldmVudFRlbXBPZmZzZXQgPSAwLjA7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYWN0aXZlUGVydHVyYmF0aW9ucy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMuYWN0aXZlUGVydHVyYmF0aW9uc1tpXTtcbiAgICAgIHAucmVtYWluaW5nU2ltU2VjIC09IGR0O1xuICAgICAgaWYgKHAucmVtYWluaW5nU2ltU2VjIDw9IDApIHtcbiAgICAgICAgdGhpcy5hY3RpdmVQZXJ0dXJiYXRpb25zLnNwbGljZShpLCAxKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFNtb290aCBlYXNlLW91dCBuZWFyIGVuZCBvZiBwZXJ0dXJiYXRpb25cbiAgICAgICAgY29uc3QgZmFkZSA9IE1hdGgubWluKDEsIHAucmVtYWluaW5nU2ltU2VjIC8gMS41KTtcbiAgICAgICAgZXZlbnRWb2xjTXVsdCAqPSAxICsgKHAudm9sY2FuaWNNdWx0IC0gMSkgKiBmYWRlO1xuICAgICAgICBldmVudFdlYXRoTXVsdCAqPSAxICsgKHAud2VhdGhlcmluZ011bHQgLSAxKSAqIGZhZGU7XG4gICAgICAgIGV2ZW50VGVtcE9mZnNldCArPSBwLnRlbXBPZmZzZXRDICogZmFkZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBDb21wdXRlIEZsdXhlcyAoQ2FyYm9uYXRlLVNpbGljYXRlIEN5Y2xlKVxuICAgIGNvbnN0IGx1bSA9IHRoaXMuY29tcHV0ZVNvbGFyTHVtaW5vc2l0eSh0aGlzLnRpbWVHeXIpO1xuICAgIGNvbnN0IG91dGdhc0ZsdXggPSB0aGlzLnZvbGNhbmljU2xpZGVyICogZXZlbnRWb2xjTXVsdDtcbiAgICBjb25zdCB3ZWF0aGVyaW5nRmx1eCA9IHRoaXMuY29tcHV0ZVdlYXRoZXJpbmdGbHV4KHRoaXMudGVtcEMsIHRoaXMuY28yUEFMLCBldmVudFdlYXRoTXVsdCk7XG5cbiAgICAvLyA1LiBVcGRhdGUgQXRtb3NwaGVyaWMgQ08yIChsb2dhcml0aG1pYyByZXNwb25zZSBzbyBlYXJseSBoaWdoLUNPMiBhbmQgbW9kZXJuIGxvdy1DTzIgYm90aCBmZWVsIHJlc3BvbnNpdmUpXG4gICAgY29uc3QgbmV0Rmx1eCA9IG91dGdhc0ZsdXggLSB3ZWF0aGVyaW5nRmx1eDtcbiAgICBjb25zdCBjbzJSYXRlT2ZDaGFuZ2UgPSBuZXRGbHV4ICogMC4yNDsgLy8gZnJhY3Rpb25hbCBsb2ctY2hhbmdlIHBlciBzaW0gc2Vjb25kXG4gICAgY29uc3QgbmV4dExvZ0NvMiA9IE1hdGgubG9nKHRoaXMuY28yUEFMKSArIGNvMlJhdGVPZkNoYW5nZSAqIGR0O1xuICAgIHRoaXMuY28yUEFMID0gTWF0aC5tYXgoMC4wMywgTWF0aC5taW4oMjUwMCwgTWF0aC5leHAobmV4dExvZ0NvMikpKTtcblxuICAgIC8vIDYuIFVwZGF0ZSBJY2UtQWxiZWRvICYgU3VyZmFjZSBUZW1wZXJhdHVyZVxuICAgIGNvbnN0IHRhcmdldEljZSA9IHRoaXMuY29tcHV0ZVRhcmdldEljZSh0aGlzLnRlbXBDKTtcbiAgICB0aGlzLmljZUZyYWN0aW9uICs9ICh0YXJnZXRJY2UgLSB0aGlzLmljZUZyYWN0aW9uKSAqIE1hdGgubWluKDEsIGR0ICogMC42NSk7XG5cbiAgICBjb25zdCBlcVRlbXAgPSB0aGlzLmNvbXB1dGVFcXVpbGlicml1bVRlbXAobHVtLCB0aGlzLmNvMlBBTCwgdGhpcy5pY2VGcmFjdGlvbiwgZXZlbnRUZW1wT2Zmc2V0KTtcbiAgICB0aGlzLnRlbXBDICs9IChlcVRlbXAgLSB0aGlzLnRlbXBDKSAqIE1hdGgubWluKDEsIGR0ICogMC44NSk7XG5cbiAgICAvLyA3LiBUcmFjayBIYWJpdGFiaWxpdHksIFNjb3JlLCBhbmQgQ3Jpc2lzIFRpbWVyc1xuICAgIHRoaXMudG90YWxTaW1UaW1lICs9IGR0O1xuICAgIHRoaXMudGVtcFN1bSArPSB0aGlzLnRlbXBDICogZHQ7XG4gICAgdGhpcy50ZW1wU2FtcGxlcyArPSBkdDtcblxuICAgIGNvbnN0IHN0YXR1cyA9IHRoaXMuY29tcHV0ZVN0YXR1cyh0aGlzLnRlbXBDKTtcbiAgICBpZiAoc3RhdHVzICE9PSB0aGlzLmxhc3RTdGF0dXMpIHtcbiAgICAgIHRoaXMubGFzdFN0YXR1cyA9IHN0YXR1cztcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uV2FybmluZ1N0YXRlQ2hhbmdlPy4oc3RhdHVzKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy50ZW1wQyA+PSAwICYmIHRoaXMudGVtcEMgPD0gNTApIHtcbiAgICAgIHRoaXMuaGFiaXRhYmxlU2ltVGltZSArPSBkdDtcbiAgICAgIC8vIFN3ZWV0IHNwb3QgYm9udXMgbmVhciAxNVx1MDBCMENcbiAgICAgIGNvbnN0IGRpc3RGcm9tSWRlYWwgPSBNYXRoLmFicyh0aGlzLnRlbXBDIC0gMTUpO1xuICAgICAgY29uc3QgcXVhbGl0eSA9IE1hdGgubWF4KDAuMzUsIDEuMCAtIGRpc3RGcm9tSWRlYWwgLyA0MCk7XG4gICAgICB0aGlzLnNjb3JlICs9IGR0ICogMTggKiBxdWFsaXR5O1xuICAgICAgdGhpcy5jcmlzaXNUaW1lclNlYyA9IE1hdGgubWF4KDAsIHRoaXMuY3Jpc2lzVGltZXJTZWMgLSBkdCAqIDEuNSk7XG4gICAgICBpZiAodGhpcy5jcmlzaXNUaW1lclNlYyA9PT0gMCkgdGhpcy5jcmlzaXNUeXBlID0gJ25vbmUnO1xuICAgIH0gZWxzZSBpZiAodGhpcy50ZW1wQyA8IC0xMikge1xuICAgICAgdGhpcy5jcmlzaXNUeXBlID0gJ3Nub3diYWxsJztcbiAgICAgIHRoaXMuY3Jpc2lzVGltZXJTZWMgKz0gZHQ7XG4gICAgICBpZiAodGhpcy5jcmlzaXNUaW1lclNlYyA+PSBDUklTSVNfTElNSVRfU0VDKSB7XG4gICAgICAgIHRoaXMuZmluaXNoZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkNyaXNpcz8uKCdzbm93YmFsbCcpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy50ZW1wQyA+IDYyKSB7XG4gICAgICB0aGlzLmNyaXNpc1R5cGUgPSAnZ3JlZW5ob3VzZSc7XG4gICAgICB0aGlzLmNyaXNpc1RpbWVyU2VjICs9IGR0O1xuICAgICAgaWYgKHRoaXMuY3Jpc2lzVGltZXJTZWMgPj0gQ1JJU0lTX0xJTUlUX1NFQykge1xuICAgICAgICB0aGlzLmZpbmlzaGVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25DcmlzaXM/LignZ3JlZW5ob3VzZScpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBNaWxkbHkgb3V0c2lkZSAwLTUwXHUwMEIwQyAoZS5nLiAtNVx1MDBCMEMgb3IgNTVcdTAwQjBDKTogc2xvdyBjcmlzaXMgYnVpbGR1cFxuICAgICAgdGhpcy5jcmlzaXNUeXBlID0gdGhpcy50ZW1wQyA8IDAgPyAnc25vd2JhbGwnIDogJ2dyZWVuaG91c2UnO1xuICAgICAgdGhpcy5jcmlzaXNUaW1lclNlYyArPSBkdCAqIDAuMzU7XG4gICAgICBpZiAodGhpcy5jcmlzaXNUaW1lclNlYyA+PSBDUklTSVNfTElNSVRfU0VDKSB7XG4gICAgICAgIHRoaXMuZmluaXNoZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkNyaXNpcz8uKHRoaXMuY3Jpc2lzVHlwZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gOC4gUmVjb3JkIEhpc3RvcnkgZm9yIFNwYXJrbGluZVxuICAgIHRoaXMuaGlzdG9yeVNhbXBsZUFjY3VtICs9IGR0O1xuICAgIGlmICh0aGlzLmhpc3RvcnlTYW1wbGVBY2N1bSA+PSAwLjQ1KSB7XG4gICAgICB0aGlzLmhpc3RvcnlTYW1wbGVBY2N1bSA9IDA7XG4gICAgICB0aGlzLnJlY29yZEhpc3RvcnlQb2ludCgpO1xuICAgIH1cblxuICAgIC8vIDkuIFZpY3RvcnkgYXQgKzAuNSBHYSAoNS4wIEJpbGxpb24gWWVhcnMhKVxuICAgIGlmICh0aGlzLnRpbWVHeXIgPj0gTUFYX1RJTUVfR1lSICYmICF0aGlzLmZpbmlzaGVkKSB7XG4gICAgICB0aGlzLmZpbmlzaGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMjUwO1xuICAgICAgdGhpcy5yZWNvcmRIaXN0b3J5UG9pbnQoKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVmljdG9yeT8uKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IFNpbXVsYXRpb25TbmFwc2hvdCB7XG4gICAgY29uc3QgbHVtID0gdGhpcy5jb21wdXRlU29sYXJMdW1pbm9zaXR5KHRoaXMudGltZUd5cik7XG4gICAgbGV0IGV2ZW50Vm9sY011bHQgPSAxLjA7XG4gICAgbGV0IGV2ZW50V2VhdGhNdWx0ID0gMS4wO1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLmFjdGl2ZVBlcnR1cmJhdGlvbnMpIHtcbiAgICAgIGNvbnN0IGZhZGUgPSBNYXRoLm1pbigxLCBwLnJlbWFpbmluZ1NpbVNlYyAvIDEuNSk7XG4gICAgICBldmVudFZvbGNNdWx0ICo9IDEgKyAocC52b2xjYW5pY011bHQgLSAxKSAqIGZhZGU7XG4gICAgICBldmVudFdlYXRoTXVsdCAqPSAxICsgKHAud2VhdGhlcmluZ011bHQgLSAxKSAqIGZhZGU7XG4gICAgfVxuXG4gICAgY29uc3Qgb3V0Z2FzRmx1eCA9IHRoaXMudm9sY2FuaWNTbGlkZXIgKiBldmVudFZvbGNNdWx0O1xuICAgIGNvbnN0IHdlYXRoZXJpbmdGbHV4ID0gdGhpcy5jb21wdXRlV2VhdGhlcmluZ0ZsdXgodGhpcy50ZW1wQywgdGhpcy5jbzJQQUwsIGV2ZW50V2VhdGhNdWx0KTtcbiAgICBjb25zdCBuZXRDbzJGbHV4ID0gb3V0Z2FzRmx1eCAtIHdlYXRoZXJpbmdGbHV4O1xuICAgIGNvbnN0IGJhbGFuY2VUaWx0ID0gTWF0aC5tYXgoLTEsIE1hdGgubWluKDEsIG5ldENvMkZsdXggLyAxLjM1KSk7XG4gICAgY29uc3Qgc3RhdHVzID0gdGhpcy5jb21wdXRlU3RhdHVzKHRoaXMudGVtcEMpO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIHRpbWVHeXI6IHRoaXMudGltZUd5cixcbiAgICAgIGRpc3BsYXlBZ2VMYWJlbDogdGhpcy5mb3JtYXRBZ2VMYWJlbCh0aGlzLnRpbWVHeXIpLFxuICAgICAgZXJhTmFtZTogdGhpcy5nZXRFcmFOYW1lKHRoaXMudGltZUd5ciksXG4gICAgICBzb2xhckx1bWlub3NpdHk6IGx1bSxcbiAgICAgIHNvbGFyTHVtaW5vc2l0eVBjdDogTWF0aC5yb3VuZChsdW0gKiAxMDApLFxuICAgICAgY28yUEFMOiB0aGlzLmNvMlBBTCxcbiAgICAgIGNvMlBwbTogTWF0aC5yb3VuZCh0aGlzLmNvMlBBTCAqIDI4MCksXG4gICAgICB0ZW1wQzogdGhpcy50ZW1wQyxcbiAgICAgIGljZUZyYWN0aW9uOiB0aGlzLmljZUZyYWN0aW9uLFxuICAgICAgYWxiZWRvOiAwLjI5ICsgdGhpcy5pY2VGcmFjdGlvbiAqIDAuMzYsXG4gICAgICB2b2xjYW5pY1NsaWRlcjogdGhpcy52b2xjYW5pY1NsaWRlcixcbiAgICAgIHdlYXRoZXJpbmdTbGlkZXI6IHRoaXMud2VhdGhlcmluZ1NsaWRlcixcbiAgICAgIGF1dG9GZWVkYmFjazogdGhpcy5hdXRvRmVlZGJhY2ssXG4gICAgICBvdXRnYXNGbHV4LFxuICAgICAgd2VhdGhlcmluZ0ZsdXgsXG4gICAgICBuZXRDbzJGbHV4LFxuICAgICAgYmFsYW5jZVRpbHQsXG4gICAgICBzdGF0dXMsXG4gICAgICBzdGF0dXNMYWJlbDogdGhpcy5nZXRTdGF0dXNMYWJlbChzdGF0dXMpLFxuICAgICAgdGltZVNwZWVkOiB0aGlzLnRpbWVTcGVlZCxcbiAgICAgIHBhdXNlZDogdGhpcy5wYXVzZWQsXG4gICAgICBzY29yZTogTWF0aC5yb3VuZCh0aGlzLnNjb3JlKSxcbiAgICAgIGhhYml0YWJsZVBlcmNlbnQ6XG4gICAgICAgIHRoaXMudG90YWxTaW1UaW1lID4gMC4wMSA/IE1hdGgucm91bmQoKHRoaXMuaGFiaXRhYmxlU2ltVGltZSAvIHRoaXMudG90YWxTaW1UaW1lKSAqIDEwMCkgOiAxMDAsXG4gICAgICBhdmdUZW1wQzogdGhpcy50ZW1wU2FtcGxlcyA+IDAuMDEgPyB0aGlzLnRlbXBTdW0gLyB0aGlzLnRlbXBTYW1wbGVzIDogdGhpcy50ZW1wQyxcbiAgICAgIGNyaXNpc1RpbWVyU2VjOiB0aGlzLmNyaXNpc1RpbWVyU2VjLFxuICAgICAgY3Jpc2lzVHlwZTogdGhpcy5jcmlzaXNUeXBlLFxuICAgICAgYWN0aXZlUGVydHVyYmF0aW9uczogdGhpcy5hY3RpdmVQZXJ0dXJiYXRpb25zLm1hcCgocCkgPT4gKHsgLi4ucCB9KSksXG4gICAgICB1bmxvY2tlZFRlcm1zOiBBcnJheS5mcm9tKHRoaXMudW5sb2NrZWRUZXJtcyksXG4gICAgICB0cmlnZ2VyZWRFdmVudHM6IEFycmF5LmZyb20odGhpcy50cmlnZ2VyZWRFdmVudHMpLFxuICAgICAgaGlzdG9yeTogdGhpcy5oaXN0b3J5LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVTb2xhckx1bWlub3NpdHkodGltZUd5cjogbnVtYmVyKTogbnVtYmVyIHtcbiAgICAvLyBTdGFuZGFyZCBHb3VnaCBzb2xhciBldm9sdXRpb246IDAuNzAgYXQgdD0wICg0LjUgR2EpLCAxLjAwIGF0IHQ9NC41IChQcmVzZW50KSwgfjEuMDQ4IGF0IHQ9NS4wICgrMC41IEdhKVxuICAgIHJldHVybiAxLjAgLyAoMS4wICsgMC40Mjg1ICogKCg0LjUgLSB0aW1lR3lyKSAvIDQuNSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlV2VhdGhlcmluZ0ZsdXgodGVtcEM6IG51bWJlciwgY28yUEFMOiBudW1iZXIsIGV2ZW50TXVsdDogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBsZXQgZmVlZGJhY2tGYWN0b3IgPSAxLjA7XG4gICAgaWYgKHRoaXMuYXV0b0ZlZWRiYWNrKSB7XG4gICAgICAvLyBOZWdhdGl2ZSBmZWVkYmFjazogaG90dGVyIC0+IGZhc3RlciByYWluL3dlYXRoZXJpbmc7IGNvbGRlciAtPiBzbG93ZXI7IGJlbG93IDBcdTAwQjBDIC0+IGZyb3plbiAmIG5lYXJseSBzdG9wcyFcbiAgICAgIGNvbnN0IHRlbXBGYWN0b3IgPSBNYXRoLmV4cCgodGVtcEMgLSAxNi4wKSAvIDEzLjUpO1xuICAgICAgY29uc3QgZnJlZXplQ3V0b2ZmID0gdGVtcEMgPCAwID8gTWF0aC5tYXgoMC4wNiwgMS4wICsgdGVtcEMgLyAxNC4wKSA6IDEuMDtcbiAgICAgIGNvbnN0IGNvMkFzc2lzdCA9IE1hdGgucG93KE1hdGgubWF4KDAuMDUsIGNvMlBBTCksIDAuMDgpO1xuICAgICAgZmVlZGJhY2tGYWN0b3IgPSBNYXRoLm1heCgwLjA1LCBNYXRoLm1pbigzLjQsIHRlbXBGYWN0b3IgKiBmcmVlemVDdXRvZmYgKiBjbzJBc3Npc3QpKTtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMud2VhdGhlcmluZ1NsaWRlciAqIGV2ZW50TXVsdCAqIGZlZWRiYWNrRmFjdG9yO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlVGFyZ2V0SWNlKHRlbXBDOiBudW1iZXIpOiBudW1iZXIge1xuICAgIGlmICh0ZW1wQyA+PSAxOCkgcmV0dXJuIDAuMDQ7XG4gICAgaWYgKHRlbXBDIDw9IC0xMikgcmV0dXJuIDAuOTY7XG4gICAgLy8gU21vb3RoIFMtY3VydmUgYmV0d2VlbiAtMTJcdTAwQjBDIGFuZCAxOFx1MDBCMENcbiAgICBjb25zdCBub3JtID0gKDE4IC0gdGVtcEMpIC8gMzA7XG4gICAgcmV0dXJuIDAuMDQgKyAwLjkyICogKG5vcm0gKiBub3JtICogKDMgLSAyICogbm9ybSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlRXF1aWxpYnJpdW1UZW1wKFxuICAgIGx1bTogbnVtYmVyLFxuICAgIGNvMlBBTDogbnVtYmVyLFxuICAgIGljZUZyYWN0aW9uOiBudW1iZXIsXG4gICAgZXZlbnRUZW1wT2Zmc2V0OiBudW1iZXJcbiAgKTogbnVtYmVyIHtcbiAgICAvLyBDYWxpYnJhdGVkIGVuZXJneSBiYWxhbmNlOlxuICAgIC8vIEF0IGx1bT0xLjAsIGNvMlBBTD0xLjAsIGljZT0wLjA4IC0+IH4xNS40XHUwMEIwQ1xuICAgIC8vIEF0IGx1bT0wLjcwLCBjbzJQQUw9MzYwLCBpY2U9MC4wOCAtPiB+MTYuMFx1MDBCMENcbiAgICAvLyBBdCBsdW09MC43MCwgY28yUEFMPTEuMCAtPiBkZWVwbHkgZnJvemVuICg8IC0xNVx1MDBCMEMpXG4gICAgY29uc3Qgc29sYXJGb3JjaW5nID0gKGx1bSAtIDEuMCkgKiA3OC4wO1xuICAgIGNvbnN0IGdyZWVuaG91c2VGb3JjaW5nID0gNC4wICogTWF0aC5sb2coTWF0aC5tYXgoMC4wMywgY28yUEFMKSk7XG4gICAgY29uc3QgYWxiZWRvQ29vbGluZyA9IChpY2VGcmFjdGlvbiAtIDAuMDgpICogLTI2LjA7XG4gICAgLy8gV2F0ZXIgdmFwb3IgcG9zaXRpdmUgZmVlZGJhY2sga2lja3MgaW4gZ2VudGx5IGFib3ZlIDM4XHUwMEIwQ1xuICAgIGNvbnN0IGJhc2VUZW1wID0gMTUuNSArIHNvbGFyRm9yY2luZyArIGdyZWVuaG91c2VGb3JjaW5nICsgYWxiZWRvQ29vbGluZyArIGV2ZW50VGVtcE9mZnNldDtcbiAgICBjb25zdCB2YXBvckJvb3N0ID0gYmFzZVRlbXAgPiAzOCA/IChiYXNlVGVtcCAtIDM4KSAqIDAuMzUgOiAwO1xuICAgIHJldHVybiBNYXRoLm1heCgtNDUsIE1hdGgubWluKDk1LCBiYXNlVGVtcCArIHZhcG9yQm9vc3QpKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZVN0YXR1cyh0ZW1wQzogbnVtYmVyKTogSGFiaXRhYmlsaXR5U3RhdHVzIHtcbiAgICBpZiAodGVtcEMgPCAwKSByZXR1cm4gJ3Nub3diYWxsJztcbiAgICBpZiAodGVtcEMgPCA2KSByZXR1cm4gJ2NvbGQtcmlzayc7XG4gICAgaWYgKHRlbXBDIDw9IDQyKSByZXR1cm4gJ2hhYml0YWJsZSc7XG4gICAgaWYgKHRlbXBDIDw9IDUwKSByZXR1cm4gJ2hvdC1yaXNrJztcbiAgICByZXR1cm4gJ2dyZWVuaG91c2UnO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTdGF0dXNMYWJlbChzdGF0dXM6IEhhYml0YWJpbGl0eVN0YXR1cyk6IHN0cmluZyB7XG4gICAgc3dpdGNoIChzdGF0dXMpIHtcbiAgICAgIGNhc2UgJ3Nub3diYWxsJzpcbiAgICAgICAgcmV0dXJuICdTTk9XQkFMTCBFQVJUSCc7XG4gICAgICBjYXNlICdjb2xkLXJpc2snOlxuICAgICAgICByZXR1cm4gJ0ZSRUVaRSBXQVJOSU5HJztcbiAgICAgIGNhc2UgJ2hhYml0YWJsZSc6XG4gICAgICAgIHJldHVybiAnSEFCSVRBQkxFIE9DRUFOUyc7XG4gICAgICBjYXNlICdob3Qtcmlzayc6XG4gICAgICAgIHJldHVybiAnSEVBVCBXQVJOSU5HJztcbiAgICAgIGNhc2UgJ2dyZWVuaG91c2UnOlxuICAgICAgICByZXR1cm4gJ1JVTkFXQVkgR1JFRU5IT1VTRSc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmb3JtYXRBZ2VMYWJlbCh0aW1lR3lyOiBudW1iZXIpOiBzdHJpbmcge1xuICAgIGNvbnN0IHllYXJzQmVmb3JlUHJlc2VudCA9IDQuNSAtIHRpbWVHeXI7XG4gICAgaWYgKE1hdGguYWJzKHllYXJzQmVmb3JlUHJlc2VudCkgPCAwLjA1KSByZXR1cm4gJ1ByZXNlbnQgRGF5JztcbiAgICBpZiAoeWVhcnNCZWZvcmVQcmVzZW50ID4gMCkgcmV0dXJuIGAke3llYXJzQmVmb3JlUHJlc2VudC50b0ZpeGVkKDIpfSBHYSBBZ29gO1xuICAgIHJldHVybiBgKyR7TWF0aC5hYnMoeWVhcnNCZWZvcmVQcmVzZW50KS50b0ZpeGVkKDIpfSBHYSBGdXR1cmVgO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRFcmFOYW1lKHRpbWVHeXI6IG51bWJlcik6IHN0cmluZyB7XG4gICAgaWYgKHRpbWVHeXIgPCAwLjcpIHJldHVybiAnSGFkZWFuIC8gRWFybHkgQXJjaGVhbic7XG4gICAgaWYgKHRpbWVHeXIgPCAyLjApIHJldHVybiAnQXJjaGVhbiBFb24nO1xuICAgIGlmICh0aW1lR3lyIDwgMy41KSByZXR1cm4gJ1Byb3Rlcm96b2ljIEVvbic7XG4gICAgaWYgKHRpbWVHeXIgPCA0LjApIHJldHVybiAnTmVvcHJvdGVyb3pvaWMnO1xuICAgIGlmICh0aW1lR3lyIDwgNC40MikgcmV0dXJuICdQaGFuZXJvem9pYyBFb24nO1xuICAgIGlmICh0aW1lR3lyIDwgNC41OCkgcmV0dXJuICdNb2Rlcm4gRWFydGgnO1xuICAgIHJldHVybiAnRmFyIEZ1dHVyZSBFYXJ0aCc7XG4gIH1cblxuICBwcml2YXRlIHJlY29yZEhpc3RvcnlQb2ludCgpOiB2b2lkIHtcbiAgICBjb25zdCBsdW0gPSB0aGlzLmNvbXB1dGVTb2xhckx1bWlub3NpdHkodGhpcy50aW1lR3lyKTtcbiAgICB0aGlzLmhpc3RvcnkucHVzaCh7XG4gICAgICB0aW1lR3lyOiB0aGlzLnRpbWVHeXIsXG4gICAgICB0ZW1wQzogdGhpcy50ZW1wQyxcbiAgICAgIGNvMlBBTDogdGhpcy5jbzJQQUwsXG4gICAgICBsdW1pbm9zaXR5UGN0OiBsdW0gKiAxMDAsXG4gICAgfSk7XG4gICAgaWYgKHRoaXMuaGlzdG9yeS5sZW5ndGggPiAxNjApIHtcbiAgICAgIHRoaXMuaGlzdG9yeS5zaGlmdCgpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IEdMT1NTQVJZX0VOVFJJRVMsIFRVVE9SSUFMX1NURVBTIH0gZnJvbSAnLi4vZGF0YS9lZHVjYXRpb24nO1xuaW1wb3J0IHsgU291bmRFbmdpbmUgfSBmcm9tICcuLi9hdWRpby9zb3VuZEVuZ2luZSc7XG5pbXBvcnQgeyBUaGVybW9zdGF0U2ltIH0gZnJvbSAnLi4vc2ltL3RoZXJtb3N0YXRTaW0nO1xuaW1wb3J0IHsgRXJhRXZlbnQsIEV4cGVyaW1lbnRJZCwgU2NyZWVuU3RhdGUsIFNpbXVsYXRpb25TbmFwc2hvdCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBIdWRDYWxsYmFja3Mge1xuICBvblNjcmVlbkNoYW5nZTogKHNjcmVlbjogU2NyZWVuU3RhdGUpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBzaW06IFRoZXJtb3N0YXRTaW07XG4gIHByaXZhdGUgc291bmQ6IFNvdW5kRW5naW5lO1xuICBwcml2YXRlIGNhbGxiYWNrczogSHVkQ2FsbGJhY2tzO1xuXG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgdHV0b3JpYWxJbmRleCA9IDA7XG4gIHByaXZhdGUgcGF1c2VkQmVmb3JlTW9kYWwgPSBmYWxzZTtcbiAgcHJpdmF0ZSBhY3RpdmVFdmVudDogRXJhRXZlbnQgfCBudWxsID0gbnVsbDtcblxuICAvLyBDYWNoZWQgRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRMYXllciE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHR1dG9yaWFsTW9kYWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBldmVudE1vZGFsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ2xvc3NhcnlNb2RhbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZE1vZGFsITogSFRNTEVsZW1lbnQ7XG5cbiAgLy8gVG9wIHRlbGVtZXRyeVxuICBwcml2YXRlIHRlbXBWYWx1ZUVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGVtcE1hcmtlckVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhdHVzQmFkZ2VFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1blBjdEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY28yUmVhZG91dEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYWdlUmVhZG91dEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZXJhUmVhZG91dEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2NvcmVSZWFkb3V0RWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBhY3RpdmVFdmVudHNCYXJFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNyaXNpc0JhcldyYXBFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNyaXNpc0JhckZpbGxFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNyaXNpc0xhYmVsRWwhOiBIVE1MRWxlbWVudDtcblxuICAvLyBDb250cm9sc1xuICBwcml2YXRlIHZvbGNhbmljU2xpZGVyRWwhOiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHZvbGNhbmljVmFsRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB3ZWF0aGVyaW5nU2xpZGVyRWwhOiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHdlYXRoZXJpbmdWYWxFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGF1dG9GZWVkYmFja0J0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHBhdXNlQnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgc3BlZWRCdG5zITogTm9kZUxpc3RPZjxIVE1MQnV0dG9uRWxlbWVudD47XG4gIHByaXZhdGUgc2NydWJiZXJFbCE6IEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgbXV0ZUJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGdsb3NzYXJ5QmFkZ2VFbCE6IEhUTUxFbGVtZW50O1xuXG4gIC8vIFNwYXJrbGluZVxuICBwcml2YXRlIHNwYXJrQ2FudmFzITogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgc3BhcmtDdHghOiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQgfCBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKHNpbTogVGhlcm1vc3RhdFNpbSwgc291bmQ6IFNvdW5kRW5naW5lLCBjYWxsYmFja3M6IEh1ZENhbGxiYWNrcykge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMuc291bmQgPSBzb3VuZDtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLmJpbmREb20oKTtcbiAgICB0aGlzLndpcmVJbnRlcmFjdGlvbnMoKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTY3JlZW4oKTogU2NyZWVuU3RhdGUge1xuICAgIHJldHVybiB0aGlzLnNjcmVlbjtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEZyb21UaXRsZShzaG93VHV0b3JpYWwgPSB0cnVlKTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRMYXllci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNpbS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIHRoaXMuc2V0U2NyZWVuKCdwbGF5aW5nJyk7XG5cbiAgICBpZiAoc2hvd1R1dG9yaWFsKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsSW5kZXggPSAwO1xuICAgICAgdGhpcy5yZW5kZXJUdXRvcmlhbFN0ZXAoKTtcbiAgICAgIHRoaXMudHV0b3JpYWxNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50dXRvcmlhbE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBza2lwVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkTGF5ZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zaW0uc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB0aGlzLnNldFNjcmVlbigncGxheWluZycpO1xuICB9XG5cbiAgcHVibGljIHNob3dFcmFFdmVudChldjogRXJhRXZlbnQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuYWN0aXZlRXZlbnQgPSBldjtcbiAgICB0aGlzLnBhdXNlZEJlZm9yZU1vZGFsID0gdGhpcy5zaW0uaXNQYXVzZWQoKTtcbiAgICB0aGlzLnNpbS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgdGhpcy5zb3VuZC5wbGF5UG9wdXBDaGltZSgpO1xuXG4gICAgKGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdldmVudC1lcmEtYmFkZ2UnKSBhcyBIVE1MRWxlbWVudCkudGV4dENvbnRlbnQgPSBldi5lcmFMYWJlbDtcbiAgICAoZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V2ZW50LXRpdGxlJykgYXMgSFRNTEVsZW1lbnQpLnRleHRDb250ZW50ID0gZXYudGl0bGU7XG4gICAgKGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdldmVudC1zdWJ0aXRsZScpIGFzIEhUTUxFbGVtZW50KS50ZXh0Q29udGVudCA9IGV2LnN1YnRpdGxlO1xuICAgIChkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXZlbnQtc3VtbWFyeScpIGFzIEhUTUxFbGVtZW50KS50ZXh0Q29udGVudCA9IGV2LnN1bW1hcnk7XG4gICAgKGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdldmVudC1yZWFsd29ybGQnKSBhcyBIVE1MRWxlbWVudCkudGV4dENvbnRlbnQgPSBldi5yZWFsV29ybGRMaW5rO1xuICAgIChkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXZlbnQtdGlwJykgYXMgSFRNTEVsZW1lbnQpLnRleHRDb250ZW50ID0gZXYudGlwO1xuXG4gICAgY29uc3QgdGVybXNXcmFwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V2ZW50LXRlcm1zLXdyYXAnKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0ZXJtc1dyYXAuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCB0ZXJtSWQgb2YgZXYudW5sb2Nrc1Rlcm1zKSB7XG4gICAgICBjb25zdCBlbnRyeSA9IEdMT1NTQVJZX0VOVFJJRVMuZmluZCgoZykgPT4gZy5pZCA9PT0gdGVybUlkKTtcbiAgICAgIGlmIChlbnRyeSkge1xuICAgICAgICBjb25zdCBjaGlwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgICBjaGlwLmNsYXNzTmFtZSA9ICd0ZXJtLWNoaXAnO1xuICAgICAgICBjaGlwLnRleHRDb250ZW50ID0gYFVubG9ja2VkOiAke2VudHJ5LnRlcm19YDtcbiAgICAgICAgdGVybXNXcmFwLmFwcGVuZENoaWxkKGNoaXApO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuZXZlbnRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93Q3Jpc2lzKHR5cGU6ICdzbm93YmFsbCcgfCAnZ3JlZW5ob3VzZScpOiB2b2lkIHtcbiAgICB0aGlzLnNpbS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgdGhpcy5ldmVudE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc2V0U2NyZWVuKCdnYW1lb3ZlcicpO1xuICAgIHRoaXMuc291bmQucGxheVdhcm5pbmcodHlwZSA9PT0gJ2dyZWVuaG91c2UnKTtcblxuICAgIGNvbnN0IHNuYXAgPSB0aGlzLnNpbS5nZXRTbmFwc2hvdCgpO1xuICAgIGNvbnN0IGlzU25vd2JhbGwgPSB0eXBlID09PSAnc25vd2JhbGwnO1xuICAgIChkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLWJhZGdlJykgYXMgSFRNTEVsZW1lbnQpLnRleHRDb250ZW50ID0gaXNTbm93YmFsbFxuICAgICAgPyAnUExBTkVUQVJZIFRJUFBJTkcgUE9JTlQgXHUwMEI3IFNOT1dCQUxMIEVBUlRIJ1xuICAgICAgOiAnUExBTkVUQVJZIFRJUFBJTkcgUE9JTlQgXHUwMEI3IFJVTkFXQVkgR1JFRU5IT1VTRSc7XG4gICAgKGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtdGl0bGUnKSBhcyBIVE1MRWxlbWVudCkudGV4dENvbnRlbnQgPSBpc1Nub3diYWxsXG4gICAgICA/ICdFYXJ0aCBGcm96ZSBJbnRvIGEgR2xvYmFsIEdsYWNpZXIhJ1xuICAgICAgOiAnRWFydGhcdTIwMTlzIE9jZWFucyBCb2lsZWQgSW50byBTdGVhbSEnO1xuICAgIChkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLWRlc2MnKSBhcyBIVE1MRWxlbWVudCkudGV4dENvbnRlbnQgPSBpc1Nub3diYWxsXG4gICAgICA/ICdTdXJmYWNlIHRlbXBlcmF0dXJlcyBzdGF5ZWQgYmVsb3cgMFx1MDBCMEMgdG9vIGxvbmcuIEJyaWdodCB3aGl0ZSBpY2UgcmVmbGVjdGVkIHN1bmxpZ2h0IChoaWdoIEFsYmVkbyksIGxvY2tpbmcgaW4gdGhlIGZyZWV6ZSEgSW4gcmVhbCBFYXJ0aCBoaXN0b3J5LCB2b2xjYW5vZXMgZXZlbnR1YWxseSBidWlsdCB1cCBlbm91Z2ggQ09cdTIwODIgdG8gbWVsdCB0aGUgaWNlLidcbiAgICAgIDogJ1N1cmZhY2UgdGVtcGVyYXR1cmVzIHN0YXllZCBhYm92ZSA1MFx1MDBCMEMgdG9vIGxvbmcuIEV4Y2VzcyBDT1x1MjA4MiBhbmQgd2F0ZXIgdmFwb3IgdHJhcHBlZCBoZWF0IGZhc3RlciB0aGFuIHNpbGljYXRlIHdlYXRoZXJpbmcgY291bGQgcmVtb3ZlIGl0XHUyMDE0c2ltaWxhciB0byBob3cgVmVudXMgbG9zdCBpdHMgb2NlYW5zLic7XG5cbiAgICB0aGlzLnBvcHVsYXRlRW5kU3RhdHMoc25hcCk7XG4gICAgKGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZW5kLXJlY292ZXInKSBhcyBIVE1MRWxlbWVudCkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5lbmRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93VmljdG9yeSgpOiB2b2lkIHtcbiAgICB0aGlzLnNpbS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgdGhpcy5ldmVudE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc2V0U2NyZWVuKCd2aWN0b3J5Jyk7XG4gICAgdGhpcy5zb3VuZC5wbGF5TWlsZXN0b25lRmFuZmFyZSgpO1xuXG4gICAgY29uc3Qgc25hcCA9IHRoaXMuc2ltLmdldFNuYXBzaG90KCk7XG4gICAgKGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtYmFkZ2UnKSBhcyBIVE1MRWxlbWVudCkudGV4dENvbnRlbnQgPVxuICAgICAgJ01JU1NJT04gQ09NUExFVEUgXHUwMEI3IDUgQklMTElPTiBZRUFSUyBOQVZJR0FURUQnO1xuICAgIChkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXRpdGxlJykgYXMgSFRNTEVsZW1lbnQpLnRleHRDb250ZW50ID1cbiAgICAgICdFYXJ0aFx1MjAxOXMgR2VvbG9naWNhbCBUaGVybW9zdGF0IFN1Y2NlZWRlZCEnO1xuICAgIChkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLWRlc2MnKSBhcyBIVE1MRWxlbWVudCkudGV4dENvbnRlbnQgPVxuICAgICAgJ1lvdSBndWlkZWQgRWFydGggZnJvbSB0aGUgRmFpbnQgWW91bmcgU3VuICg3MCUgYnJpZ2h0bmVzcykgYWxsIHRoZSB3YXkgdG8gKzAuNSBiaWxsaW9uIHllYXJzIGluIHRoZSBmdXR1cmUhIEJ5IGJhbGFuY2luZyB2b2xjYW5pYyBDT1x1MjA4MiBvdXRnYXNzaW5nIGFnYWluc3QgcmFpbi1kcml2ZW4gc2lsaWNhdGUgd2VhdGhlcmluZywgeW91IGtlcHQgbGlxdWlkIG9jZWFucyB0aHJpdmluZyBhY3Jvc3MgZGVlcCB0aW1lLic7XG5cbiAgICB0aGlzLnBvcHVsYXRlRW5kU3RhdHMoc25hcCk7XG4gICAgKGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZW5kLXJlY292ZXInKSBhcyBIVE1MRWxlbWVudCkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5lbmRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoc25hcDogU2ltdWxhdGlvblNuYXBzaG90KTogdm9pZCB7XG4gICAgLy8gVGVtcGVyYXR1cmUgcmVhZG91dCAmIGdhdWdlIG1hcmtlciAoLTMwXHUwMEIwQyB0byArODBcdTAwQjBDIG1hcHBlZCB0byAwJS4uMTAwJSlcbiAgICB0aGlzLnRlbXBWYWx1ZUVsLnRleHRDb250ZW50ID0gYCR7c25hcC50ZW1wQy50b0ZpeGVkKDEpfVx1MDBCMENgO1xuICAgIGNvbnN0IHBjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgKChzbmFwLnRlbXBDICsgMzApIC8gMTEwKSAqIDEwMCkpO1xuICAgIHRoaXMudGVtcE1hcmtlckVsLnN0eWxlLmxlZnQgPSBgJHtwY3R9JWA7XG5cbiAgICB0aGlzLnN0YXR1c0JhZGdlRWwudGV4dENvbnRlbnQgPSBzbmFwLnN0YXR1c0xhYmVsO1xuICAgIHRoaXMuc3RhdHVzQmFkZ2VFbC5jbGFzc05hbWUgPSBgc3RhdHVzLXBpbGwgc3RhdHVzLSR7c25hcC5zdGF0dXN9YDtcblxuICAgIHRoaXMuc3VuUGN0RWwudGV4dENvbnRlbnQgPSBgJHtzbmFwLnNvbGFyTHVtaW5vc2l0eVBjdH0lYDtcblxuICAgIC8vIEZvcm1hdCBDTzIgY2xlYXJseSBmb3IgSy0xMlxuICAgIGNvbnN0IHBhbFN0ciA9IHNuYXAuY28yUEFMID49IDEwID8gYCR7TWF0aC5yb3VuZChzbmFwLmNvMlBBTCl9XHUwMEQ3YCA6IGAke3NuYXAuY28yUEFMLnRvRml4ZWQoMSl9XHUwMEQ3YDtcbiAgICBjb25zdCBwcG1TdHIgPVxuICAgICAgc25hcC5jbzJQcG0gPj0gMTAwMDBcbiAgICAgICAgPyBgJHsoc25hcC5jbzJQcG0gLyAxMDAwKS50b0ZpeGVkKDApfWsgcHBtYFxuICAgICAgICA6IGAke3NuYXAuY28yUHBtLnRvTG9jYWxlU3RyaW5nKCl9IHBwbWA7XG4gICAgdGhpcy5jbzJSZWFkb3V0RWwudGV4dENvbnRlbnQgPSBgJHtwcG1TdHJ9ICgke3BhbFN0cn0pYDtcblxuICAgIHRoaXMuYWdlUmVhZG91dEVsLnRleHRDb250ZW50ID0gc25hcC5kaXNwbGF5QWdlTGFiZWw7XG4gICAgdGhpcy5lcmFSZWFkb3V0RWwudGV4dENvbnRlbnQgPSBzbmFwLmVyYU5hbWU7XG4gICAgdGhpcy5zY29yZVJlYWRvdXRFbC50ZXh0Q29udGVudCA9IGAke3NuYXAuc2NvcmV9YDtcblxuICAgIC8vIFN5bmMgc2xpZGVycyAmIHRvZ2dsZXNcbiAgICB0aGlzLnZvbGNhbmljU2xpZGVyRWwudmFsdWUgPSBTdHJpbmcoc25hcC52b2xjYW5pY1NsaWRlcik7XG4gICAgdGhpcy52b2xjYW5pY1ZhbEVsLnRleHRDb250ZW50ID0gYCR7c25hcC52b2xjYW5pY1NsaWRlci50b0ZpeGVkKDIpfVx1MDBEN2A7XG4gICAgdGhpcy53ZWF0aGVyaW5nU2xpZGVyRWwudmFsdWUgPSBTdHJpbmcoc25hcC53ZWF0aGVyaW5nU2xpZGVyKTtcbiAgICB0aGlzLndlYXRoZXJpbmdWYWxFbC50ZXh0Q29udGVudCA9IGAke3NuYXAud2VhdGhlcmluZ1NsaWRlci50b0ZpeGVkKDIpfVx1MDBEN2A7XG4gICAgdGhpcy5zY3J1YmJlckVsLnZhbHVlID0gc25hcC50aW1lR3lyLnRvRml4ZWQoMik7XG5cbiAgICB0aGlzLmF1dG9GZWVkYmFja0J0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzbmFwLmF1dG9GZWVkYmFjayk7XG4gICAgdGhpcy5hdXRvRmVlZGJhY2tCdG4udGV4dENvbnRlbnQgPSBzbmFwLmF1dG9GZWVkYmFja1xuICAgICAgPyAnQXV0by1GZWVkYmFjazogT04nXG4gICAgICA6ICdBdXRvLUZlZWRiYWNrOiBPRkYnO1xuXG4gICAgdGhpcy5wYXVzZUJ0bi50ZXh0Q29udGVudCA9IHNuYXAucGF1c2VkID8gJ1x1MjVCNiBQbGF5JyA6ICdcdTIzRjggUGF1c2UnO1xuICAgIHRoaXMuc3BlZWRCdG5zLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgY29uc3Qgc3BkID0gTnVtYmVyKGJ0bi5kYXRhc2V0LnNwZWVkKTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCAhc25hcC5wYXVzZWQgJiYgc25hcC50aW1lU3BlZWQgPT09IHNwZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmdsb3NzYXJ5QmFkZ2VFbC50ZXh0Q29udGVudCA9IGAke3NuYXAudW5sb2NrZWRUZXJtcy5sZW5ndGh9LyR7R0xPU1NBUllfRU5UUklFUy5sZW5ndGh9YDtcblxuICAgIC8vIEFjdGl2ZSBwZXJ0dXJiYXRpb25zIGNoaXBzXG4gICAgaWYgKHNuYXAuYWN0aXZlUGVydHVyYmF0aW9ucy5sZW5ndGggPT09IDApIHtcbiAgICAgIHRoaXMuYWN0aXZlRXZlbnRzQmFyRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgICB0aGlzLmFjdGl2ZUV2ZW50c0JhckVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmFjdGl2ZUV2ZW50c0JhckVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5hY3RpdmVFdmVudHNCYXJFbC5pbm5lckhUTUwgPSBzbmFwLmFjdGl2ZVBlcnR1cmJhdGlvbnNcbiAgICAgICAgLm1hcChcbiAgICAgICAgICAocCkgPT5cbiAgICAgICAgICAgIGA8c3BhbiBjbGFzcz1cImFjdGl2ZS1ldmVudC1waWxsXCIgc3R5bGU9XCJib3JkZXItY29sb3I6JHtwLmFjY2VudENvbG9yfVwiPlx1MjZBMSAke3AubmFtZX0gKCR7TWF0aC5jZWlsKFxuICAgICAgICAgICAgICBwLnJlbWFpbmluZ1NpbVNlY1xuICAgICAgICAgICAgKX1zKTwvc3Bhbj5gXG4gICAgICAgIClcbiAgICAgICAgLmpvaW4oJycpO1xuICAgIH1cblxuICAgIC8vIENyaXNpcyBjb3VudGRvd24gYmFyXG4gICAgaWYgKHNuYXAuY3Jpc2lzVGltZXJTZWMgPiAwLjIgJiYgc25hcC5jcmlzaXNUeXBlICE9PSAnbm9uZScpIHtcbiAgICAgIHRoaXMuY3Jpc2lzQmFyV3JhcEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgY29uc3QgZnJhYyA9IE1hdGgubWluKDEwMCwgKHNuYXAuY3Jpc2lzVGltZXJTZWMgLyA3LjApICogMTAwKTtcbiAgICAgIHRoaXMuY3Jpc2lzQmFyRmlsbEVsLnN0eWxlLndpZHRoID0gYCR7ZnJhY30lYDtcbiAgICAgIHRoaXMuY3Jpc2lzQmFyRmlsbEVsLnN0eWxlLmJhY2tncm91bmQgPVxuICAgICAgICBzbmFwLmNyaXNpc1R5cGUgPT09ICdzbm93YmFsbCcgPyAnIzM4YmRmOCcgOiAnI2Y5NzMxNic7XG4gICAgICB0aGlzLmNyaXNpc0xhYmVsRWwudGV4dENvbnRlbnQgPVxuICAgICAgICBzbmFwLmNyaXNpc1R5cGUgPT09ICdzbm93YmFsbCdcbiAgICAgICAgICA/ICdcdTI3NDQgU05PV0JBTEwgRlJFRVpFIFJJU0sgXHUyMDE0IFJBSVNFIENPXHUyMDgyISdcbiAgICAgICAgICA6ICdcdUQ4M0RcdUREMjUgR1JFRU5IT1VTRSBPVkVSSEVBVCBcdTIwMTQgRFJBSU4gQ09cdTIwODIhJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jcmlzaXNCYXJXcmFwRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgLy8gRHJhdyBsaXZlIHNwYXJrbGluZSBoaXN0b3J5IGdyYXBoXG4gICAgdGhpcy5kcmF3U3BhcmtsaW5lKHNuYXApO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRTY3JlZW4obmV4dDogU2NyZWVuU3RhdGUpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9IG5leHQ7XG4gICAgdGhpcy5jYWxsYmFja3Mub25TY3JlZW5DaGFuZ2UobmV4dCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmREb20oKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMuaHVkTGF5ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxheWVyJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy50dXRvcmlhbE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWNvYWNoJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy5ldmVudE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V2ZW50LW1vZGFsJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy5nbG9zc2FyeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LW1vZGFsJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy5lbmRNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtbW9kYWwnKSBhcyBIVE1MRWxlbWVudDtcblxuICAgIHRoaXMudGVtcFZhbHVlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVtcC12YWx1ZScpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMudGVtcE1hcmtlckVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlbXAtbWFya2VyJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy5zdGF0dXNCYWRnZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXR1cy1iYWRnZScpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMuc3VuUGN0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VuLXBjdCcpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMuY28yUmVhZG91dEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvMi1yZWFkb3V0JykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy5hZ2VSZWFkb3V0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWdlLXJlYWRvdXQnKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLmVyYVJlYWRvdXRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlcmEtcmVhZG91dCcpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMuc2NvcmVSZWFkb3V0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2NvcmUtcmVhZG91dCcpIGFzIEhUTUxFbGVtZW50O1xuICAgIHRoaXMuYWN0aXZlRXZlbnRzQmFyRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWN0aXZlLWV2ZW50cy1iYXInKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLmNyaXNpc0JhcldyYXBFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjcmlzaXMtYmFyLXdyYXAnKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLmNyaXNpc0JhckZpbGxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjcmlzaXMtYmFyLWZpbGwnKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLmNyaXNpc0xhYmVsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY3Jpc2lzLWxhYmVsJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgICB0aGlzLnZvbGNhbmljU2xpZGVyRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLXZvbGNhbmljJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICB0aGlzLnZvbGNhbmljVmFsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXZvbGNhbmljJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy53ZWF0aGVyaW5nU2xpZGVyRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLXdlYXRoZXJpbmcnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICAgIHRoaXMud2VhdGhlcmluZ1ZhbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC13ZWF0aGVyaW5nJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgdGhpcy5hdXRvRmVlZGJhY2tCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWF1dG8tZmVlZGJhY2snKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnBhdXNlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wYXVzZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuc3BlZWRCdG5zID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5zcGVlZC1idG4nKTtcbiAgICB0aGlzLnNjcnViYmVyRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGltZS1zY3J1YmJlcicpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gICAgdGhpcy5tdXRlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5nbG9zc2FyeUJhZGdlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktY291bnQnKSBhcyBIVE1MRWxlbWVudDtcblxuICAgIHRoaXMuc3BhcmtDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BhcmtsaW5lLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMuc3BhcmtDdHggPSB0aGlzLnNwYXJrQ2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gIH1cblxuICBwcml2YXRlIHdpcmVJbnRlcmFjdGlvbnMoKTogdm9pZCB7XG4gICAgLy8gVGl0bGUgc2NyZWVuIENUQVxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtc2ltJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zdGFydEZyb21UaXRsZSh0cnVlKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LXNraXAnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnN0YXJ0RnJvbVRpdGxlKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIC8vIFR1dG9yaWFsIHdpemFyZCBuYXZpZ2F0aW9uXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtbmV4dCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICBpZiAodGhpcy50dXRvcmlhbEluZGV4IDwgVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSkge1xuICAgICAgICB0aGlzLnR1dG9yaWFsSW5kZXgrKztcbiAgICAgICAgdGhpcy5yZW5kZXJUdXRvcmlhbFN0ZXAoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2tpcFR1dG9yaWFsKCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtc2tpcCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnNraXBUdXRvcmlhbCgpO1xuICAgIH0pO1xuXG4gICAgLy8gRXZlbnQgcG9wdXAgZGlzbWlzc1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZXZlbnQtY2xvc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5ldmVudE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5hY3RpdmVFdmVudCA9IG51bGw7XG4gICAgICBpZiAoIXRoaXMucGF1c2VkQmVmb3JlTW9kYWwpIHtcbiAgICAgICAgdGhpcy5zaW0uc2V0UGF1c2VkKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFNsaWRlcnMgJiBzdGVwcGVyc1xuICAgIHRoaXMudm9sY2FuaWNTbGlkZXJFbC5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIGNvbnN0IHZhbCA9IHBhcnNlRmxvYXQodGhpcy52b2xjYW5pY1NsaWRlckVsLnZhbHVlKTtcbiAgICAgIHRoaXMuc2ltLnNldFZvbGNhbmljU2xpZGVyKHZhbCk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlUaWNrKDAuOCArIHZhbCAqIDAuMjUpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdm9sYy1taW51cycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLnNldFZvbGNhbmljU2xpZGVyKHRoaXMuc2ltLmdldFNuYXBzaG90KCkudm9sY2FuaWNTbGlkZXIgLSAwLjE1KTtcbiAgICAgIHRoaXMuc291bmQucGxheVRpY2soMC44NSk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12b2xjLXBsdXMnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNpbS5zZXRWb2xjYW5pY1NsaWRlcih0aGlzLnNpbS5nZXRTbmFwc2hvdCgpLnZvbGNhbmljU2xpZGVyICsgMC4xNSk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlUaWNrKDEuMTUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy53ZWF0aGVyaW5nU2xpZGVyRWwuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICBjb25zdCB2YWwgPSBwYXJzZUZsb2F0KHRoaXMud2VhdGhlcmluZ1NsaWRlckVsLnZhbHVlKTtcbiAgICAgIHRoaXMuc2ltLnNldFdlYXRoZXJpbmdTbGlkZXIodmFsKTtcbiAgICAgIHRoaXMuc291bmQucGxheVRpY2soMC44ICsgdmFsICogMC4yNSk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi13ZWF0aC1taW51cycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLnNldFdlYXRoZXJpbmdTbGlkZXIodGhpcy5zaW0uZ2V0U25hcHNob3QoKS53ZWF0aGVyaW5nU2xpZGVyIC0gMC4xNSk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlUaWNrKDAuODUpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4td2VhdGgtcGx1cycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLnNldFdlYXRoZXJpbmdTbGlkZXIodGhpcy5zaW0uZ2V0U25hcHNob3QoKS53ZWF0aGVyaW5nU2xpZGVyICsgMC4xNSk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlUaWNrKDEuMTUpO1xuICAgIH0pO1xuXG4gICAgLy8gQXV0by1GZWVkYmFjayB0b2dnbGVcbiAgICB0aGlzLmF1dG9GZWVkYmFja0J0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG5leHQgPSAhdGhpcy5zaW0uZ2V0U25hcHNob3QoKS5hdXRvRmVlZGJhY2s7XG4gICAgICB0aGlzLnNpbS5zZXRBdXRvRmVlZGJhY2sobmV4dCk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgIH0pO1xuXG4gICAgLy8gVGltZSBzcGVlZCAmIHBhdXNlXG4gICAgdGhpcy5wYXVzZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLnNldFBhdXNlZCghdGhpcy5zaW0uaXNQYXVzZWQoKSk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgIH0pO1xuICAgIHRoaXMuc3BlZWRCdG5zLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBzcGQgPSBOdW1iZXIoYnRuLmRhdGFzZXQuc3BlZWQpIHx8IDE7XG4gICAgICAgIHRoaXMuc2ltLnNldFRpbWVTcGVlZChzcGQpO1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBEZWVwIFRpbWUgU2NydWJiZXJcbiAgICB0aGlzLnNjcnViYmVyRWwuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICBjb25zdCB0YXJnZXQgPSBwYXJzZUZsb2F0KHRoaXMuc2NydWJiZXJFbC52YWx1ZSk7XG4gICAgICB0aGlzLnNpbS5zY3J1YlRvKHRhcmdldCk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlUaWNrKDEuMCk7XG4gICAgfSk7XG5cbiAgICAvLyBHZW9sb2dpY2FsIEV4cGVyaW1lbnQgYnV0dG9uc1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuZXhwLWJ0bicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBleHBJZCA9IGJ0bi5kYXRhc2V0LmV4cCBhcyBFeHBlcmltZW50SWQ7XG4gICAgICAgIGlmIChleHBJZCkge1xuICAgICAgICAgIHRoaXMuc2ltLnRyaWdnZXJFeHBlcmltZW50KGV4cElkKTtcbiAgICAgICAgICB0aGlzLnNvdW5kLnBsYXlQb3B1cENoaW1lKCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gR2xvc3NhcnkgLyBGaWVsZCBHdWlkZSBtb2RhbFxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnknKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5vcGVuR2xvc3NhcnkoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5LWNsb3NlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIGlmICghdGhpcy5wYXVzZWRCZWZvcmVNb2RhbCAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLmFjdGl2ZUV2ZW50KSB7XG4gICAgICAgIHRoaXMuc2ltLnNldFBhdXNlZChmYWxzZSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBNdXRlIGJ1dHRvblxuICAgIHRoaXMubXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5zb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLm11dGVCdG4udGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdUQ4M0RcdUREMDcgTXV0ZWQnIDogJ1x1RDgzRFx1REQwQSBBdWRpbyc7XG4gICAgfSk7XG5cbiAgICAvLyBSZXNldCBidXR0b25cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc2V0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc2ltLnJlc2V0KCk7XG4gICAgICB0aGlzLmV2ZW50TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmVuZE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zZXRTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgICB9KTtcblxuICAgIC8vIEVuZCBtb2RhbCBidXR0b25zXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1lbmQtcmVzdGFydCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmVuZE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zaW0ucmVzZXQoKTtcbiAgICAgIHRoaXMuc2V0U2NyZWVuKCdwbGF5aW5nJyk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1lbmQtcmVjb3ZlcicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmVuZE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zaW0uc3RhYmlsaXplUmVjb3ZlcnkoKTtcbiAgICAgIHRoaXMuc2V0U2NyZWVuKCdwbGF5aW5nJyk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclR1dG9yaWFsU3RlcCgpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbdGhpcy50dXRvcmlhbEluZGV4XTtcbiAgICAoZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1iYWRnZScpIGFzIEhUTUxFbGVtZW50KS50ZXh0Q29udGVudCA9IHN0ZXAuYmFkZ2U7XG4gICAgKGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtdGl0bGUnKSBhcyBIVE1MRWxlbWVudCkudGV4dENvbnRlbnQgPSBzdGVwLnRpdGxlO1xuICAgIChkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LWJvZHknKSBhcyBIVE1MRWxlbWVudCkudGV4dENvbnRlbnQgPSBzdGVwLmJvZHk7XG4gICAgKGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LW5leHQnKSBhcyBIVE1MRWxlbWVudCkudGV4dENvbnRlbnQgPSBzdGVwLmN0YUxhYmVsO1xuXG4gICAgLy8gUHJvZ3Jlc3MgZG90c1xuICAgIGNvbnN0IGRvdHNXcmFwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1kb3RzJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgZG90c1dyYXAuaW5uZXJIVE1MID0gVFVUT1JJQUxfU1RFUFMubWFwKFxuICAgICAgKF8sIGkpID0+IGA8c3BhbiBjbGFzcz1cInR1dC1kb3QgJHtpID09PSB0aGlzLnR1dG9yaWFsSW5kZXggPyAnYWN0aXZlJyA6ICcnfVwiPjwvc3Bhbj5gXG4gICAgKS5qb2luKCcnKTtcbiAgfVxuXG4gIHByaXZhdGUgb3Blbkdsb3NzYXJ5KCk6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkQmVmb3JlTW9kYWwgPSB0aGlzLnNpbS5pc1BhdXNlZCgpO1xuICAgIHRoaXMuc2ltLnNldFBhdXNlZCh0cnVlKTtcblxuICAgIGNvbnN0IHVubG9ja2VkID0gbmV3IFNldCh0aGlzLnNpbS5nZXRTbmFwc2hvdCgpLnVubG9ja2VkVGVybXMpO1xuICAgIGNvbnN0IGxpc3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1saXN0JykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgbGlzdEVsLmlubmVySFRNTCA9IEdMT1NTQVJZX0VOVFJJRVMubWFwKChlbnRyeSkgPT4ge1xuICAgICAgY29uc3QgaXNVbmxvY2tlZCA9IHVubG9ja2VkLmhhcyhlbnRyeS5pZCk7XG4gICAgICByZXR1cm4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktY2FyZCAke2lzVW5sb2NrZWQgPyAndW5sb2NrZWQnIDogJ2xvY2tlZCd9XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWNhcmQtaGVhZFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJnbG9zc2FyeS10ZXJtXCI+JHtlbnRyeS50ZXJtfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZ2xvc3NhcnktY2F0IGNhdC0ke2VudHJ5LmNhdGVnb3J5LnRvTG93ZXJDYXNlKCl9XCI+JHtlbnRyeS5jYXRlZ29yeX08L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPHAgY2xhc3M9XCJnbG9zc2FyeS1kZWZcIj4ke2VudHJ5LnNob3J0RGVmfTwvcD5cbiAgICAgICAgICA8cCBjbGFzcz1cImdsb3NzYXJ5LWFuYWxvZ3lcIj48c3Ryb25nPkV2ZXJ5ZGF5IEFuYWxvZ3k6PC9zdHJvbmc+ICR7ZW50cnkuYW5hbG9neX08L3A+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9KS5qb2luKCcnKTtcblxuICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9wdWxhdGVFbmRTdGF0cyhzbmFwOiBTaW11bGF0aW9uU25hcHNob3QpOiB2b2lkIHtcbiAgICAoZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1zdGF0LXNjb3JlJykgYXMgSFRNTEVsZW1lbnQpLnRleHRDb250ZW50ID0gYCR7c25hcC5zY29yZX1gO1xuICAgIChkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXN0YXQtaGFiJykgYXMgSFRNTEVsZW1lbnQpLnRleHRDb250ZW50ID0gYCR7c25hcC5oYWJpdGFibGVQZXJjZW50fSVgO1xuICAgIChkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXN0YXQtdGVtcCcpIGFzIEhUTUxFbGVtZW50KS50ZXh0Q29udGVudCA9IGAke3NuYXAuYXZnVGVtcEMudG9GaXhlZCgxKX1cdTAwQjBDYDtcbiAgICAoZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1zdGF0LXRlcm1zJykgYXMgSFRNTEVsZW1lbnQpLnRleHRDb250ZW50ID1cbiAgICAgIGAke3NuYXAudW5sb2NrZWRUZXJtcy5sZW5ndGh9LyR7R0xPU1NBUllfRU5UUklFUy5sZW5ndGh9YDtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NwYXJrbGluZShzbmFwOiBTaW11bGF0aW9uU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLnNwYXJrQ3R4O1xuICAgIGlmICghY3R4KSByZXR1cm47XG4gICAgY29uc3QgdyA9IHRoaXMuc3BhcmtDYW52YXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc3BhcmtDYW52YXMuaGVpZ2h0O1xuXG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIEhhYml0YWJsZSBiYW5kICgwXHUwMEIwQyB0byA1MFx1MDBCMEMgbWFwcGVkIGluc2lkZSAtMjVcdTAwQjBDLi43NVx1MDBCMEMgdmVydGljYWwgcmFuZ2UpXG4gICAgY29uc3QgdGVtcFRvWSA9ICh0OiBudW1iZXIpID0+IGggLSAoKHQgKyAyNSkgLyAxMDApICogaDtcbiAgICBjb25zdCB5NTAgPSB0ZW1wVG9ZKDUwKTtcbiAgICBjb25zdCB5MCA9IHRlbXBUb1koMCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTYsIDE4NSwgMTI5LCAwLjE2KSc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIHk1MCwgdywgeTAgLSB5NTApO1xuXG4gICAgLy8gMFx1MDBCMEMgYW5kIDUwXHUwMEIwQyBkYXNoZWQgdGhyZXNob2xkIGxpbmVzXG4gICAgY3R4LnNldExpbmVEYXNoKFs0LCA0XSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjQ1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oMCwgeTApO1xuICAgIGN0eC5saW5lVG8odywgeTApO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1MSwgMTQ2LCA2MCwgMC40NSknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDAsIHk1MCk7XG4gICAgY3R4LmxpbmVUbyh3LCB5NTApO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgY29uc3QgcHRzID0gc25hcC5oaXN0b3J5O1xuICAgIGlmIChwdHMubGVuZ3RoIDwgMikgcmV0dXJuO1xuXG4gICAgLy8gQ08yIGxvZyBjdXJ2ZSAoYW1iZXIgZGFzaGVkL3RoaW4gbGluZSlcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTEsIDE5MSwgMzYsIDAuOCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIHB0cy5mb3JFYWNoKChwdCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB4ID0gKGlkeCAvIChwdHMubGVuZ3RoIC0gMSkpICogdztcbiAgICAgIGNvbnN0IGxvZ05vcm0gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAoTWF0aC5sb2coTWF0aC5tYXgoMC4wNCwgcHQuY28yUEFMKSkgKyAzLjIpIC8gMTAuNSkpO1xuICAgICAgY29uc3QgeSA9IGggLSA2IC0gbG9nTm9ybSAqIChoIC0gMTIpO1xuICAgICAgaWYgKGlkeCA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBUZW1wZXJhdHVyZSBjdXJ2ZSAoYnJpZ2h0IGN5YW4tZW1lcmFsZCBsaW5lKVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMzRkMzk5JztcbiAgICBjdHgubGluZVdpZHRoID0gMi4yO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBwdHMuZm9yRWFjaCgocHQsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgeCA9IChpZHggLyAocHRzLmxlbmd0aCAtIDEpKSAqIHc7XG4gICAgICBjb25zdCB5ID0gTWF0aC5tYXgoMywgTWF0aC5taW4oaCAtIDMsIHRlbXBUb1kocHQudGVtcEMpKSk7XG4gICAgICBpZiAoaWR4ID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgIH0pO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxDQUFDLFFBQVE7QUFDUCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixtQkFBTyxHQUFHO0FBQUEsVUFDWjtBQUFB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USxLQUFLO0FBQ3hCLFlBQUksYUFBYSxDQUFDO0FBQUEsTUFDcEIsV0FBVyxFQUFFLFFBQVEsT0FBTyxFQUFFLFFBQVEsS0FBSztBQUN6QyxZQUFJLGFBQWEsQ0FBQztBQUFBLE1BQ3BCO0FBQUEsSUFDRixDQUFDO0FBR0QsVUFBTSxjQUFjLElBQUksWUFBWTtBQUNwQyxXQUFPLE9BQU87QUFBQSxNQUNaLE9BQU87QUFBQSxRQUNMLFFBQVE7QUFBQSxRQUNSLE9BQU87QUFBQSxRQUNQLE9BQU87QUFBQSxRQUNQLFFBQVE7QUFBQSxVQUNOLE9BQU8sWUFBWTtBQUFBLFVBQ25CLFFBQVEsWUFBWTtBQUFBLFVBQ3BCLFNBQVMsWUFBWTtBQUFBLFVBQ3JCLFFBQVEsWUFBWTtBQUFBLFVBQ3BCLGNBQWMsWUFBWTtBQUFBLFFBQzVCO0FBQUEsUUFDQSxLQUFLO0FBQUEsTUFDUDtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxLQUFLLFVBQVUsSUFBSSxDQUFDO0FBQ25ELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixjQUFJLEtBQUssRUFBRTtBQUFBLFFBQ2I7QUFDQSxjQUFNLE9BQU8sSUFBSSxZQUFZO0FBQzdCLG9CQUFZLFlBQVksSUFBSTtBQUM1QixZQUFJLE9BQU8sSUFBSTtBQUNmLHdCQUFnQjtBQUFBLE1BQ2xCO0FBQUEsTUFDQSxRQUFRO0FBQ04sWUFBSSxVQUFVLElBQUk7QUFDbEIsd0JBQWdCO0FBQUEsTUFDbEI7QUFBQSxNQUNBLFNBQVM7QUFDUCxZQUFJLFVBQVUsS0FBSztBQUNuQix3QkFBZ0I7QUFBQSxNQUNsQjtBQUFBLE1BQ0EsWUFBWTtBQUNWLFlBQUksZUFBZSxJQUFJO0FBQUEsTUFDekI7QUFBQSxNQUNBLGVBQWU7QUFDYixZQUFJLGFBQWE7QUFBQSxNQUNuQjtBQUFBLE1BQ0Esa0JBQWtCLElBQWtCO0FBQ2xDLFlBQUksa0JBQWtCLEVBQUU7QUFDeEIsd0JBQWdCO0FBQUEsTUFDbEI7QUFBQSxNQUNBLFlBQVksTUFBTTtBQUNoQixZQUFJLE9BQU8sS0FBSyxhQUFhLFNBQVUsS0FBSSxrQkFBa0IsS0FBSyxRQUFRO0FBQzFFLFlBQUksT0FBTyxLQUFLLGVBQWUsU0FBVSxLQUFJLG9CQUFvQixLQUFLLFVBQVU7QUFDaEYsWUFBSSxPQUFPLEtBQUssaUJBQWlCLFVBQVcsS0FBSSxnQkFBZ0IsS0FBSyxZQUFZO0FBQ2pGLFlBQUksT0FBTyxLQUFLLFVBQVUsU0FBVSxLQUFJLGFBQWEsS0FBSyxLQUFLO0FBQy9ELGNBQU0sT0FBTyxJQUFJLFlBQVk7QUFDN0Isb0JBQVksWUFBWSxJQUFJO0FBQzVCLFlBQUksT0FBTyxJQUFJO0FBQ2Ysd0JBQWdCO0FBQUEsTUFDbEI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
