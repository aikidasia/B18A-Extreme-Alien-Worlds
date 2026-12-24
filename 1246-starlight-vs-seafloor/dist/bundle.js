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

  // ../tmp/pf-build-phaser-shim-yDLB2P/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-yDLB2P/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // ../home/sandbox/node_modules/eventemitter3/index.js
  var require_eventemitter3 = __commonJS({
    "../home/sandbox/node_modules/eventemitter3/index.js"(exports, module) {
      "use strict";
      var has = Object.prototype.hasOwnProperty;
      var prefix = "~";
      function Events() {
      }
      if (Object.create) {
        Events.prototype = /* @__PURE__ */ Object.create(null);
        if (!new Events().__proto__) prefix = false;
      }
      function EE(fn, context, once) {
        this.fn = fn;
        this.context = context;
        this.once = once || false;
      }
      function addListener(emitter, event, fn, context, once) {
        if (typeof fn !== "function") {
          throw new TypeError("The listener must be a function");
        }
        var listener = new EE(fn, context || emitter, once), evt = prefix ? prefix + event : event;
        if (!emitter._events[evt]) emitter._events[evt] = listener, emitter._eventsCount++;
        else if (!emitter._events[evt].fn) emitter._events[evt].push(listener);
        else emitter._events[evt] = [emitter._events[evt], listener];
        return emitter;
      }
      function clearEvent(emitter, evt) {
        if (--emitter._eventsCount === 0) emitter._events = new Events();
        else delete emitter._events[evt];
      }
      function EventEmitter2() {
        this._events = new Events();
        this._eventsCount = 0;
      }
      EventEmitter2.prototype.eventNames = function eventNames() {
        var names = [], events, name;
        if (this._eventsCount === 0) return names;
        for (name in events = this._events) {
          if (has.call(events, name)) names.push(prefix ? name.slice(1) : name);
        }
        if (Object.getOwnPropertySymbols) {
          return names.concat(Object.getOwnPropertySymbols(events));
        }
        return names;
      };
      EventEmitter2.prototype.listeners = function listeners(event) {
        var evt = prefix ? prefix + event : event, handlers = this._events[evt];
        if (!handlers) return [];
        if (handlers.fn) return [handlers.fn];
        for (var i = 0, l = handlers.length, ee = new Array(l); i < l; i++) {
          ee[i] = handlers[i].fn;
        }
        return ee;
      };
      EventEmitter2.prototype.listenerCount = function listenerCount(event) {
        var evt = prefix ? prefix + event : event, listeners = this._events[evt];
        if (!listeners) return 0;
        if (listeners.fn) return 1;
        return listeners.length;
      };
      EventEmitter2.prototype.emit = function emit(event, a1, a2, a3, a4, a5) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return false;
        var listeners = this._events[evt], len = arguments.length, args, i;
        if (listeners.fn) {
          if (listeners.once) this.removeListener(event, listeners.fn, void 0, true);
          switch (len) {
            case 1:
              return listeners.fn.call(listeners.context), true;
            case 2:
              return listeners.fn.call(listeners.context, a1), true;
            case 3:
              return listeners.fn.call(listeners.context, a1, a2), true;
            case 4:
              return listeners.fn.call(listeners.context, a1, a2, a3), true;
            case 5:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4), true;
            case 6:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4, a5), true;
          }
          for (i = 1, args = new Array(len - 1); i < len; i++) {
            args[i - 1] = arguments[i];
          }
          listeners.fn.apply(listeners.context, args);
        } else {
          var length = listeners.length, j;
          for (i = 0; i < length; i++) {
            if (listeners[i].once) this.removeListener(event, listeners[i].fn, void 0, true);
            switch (len) {
              case 1:
                listeners[i].fn.call(listeners[i].context);
                break;
              case 2:
                listeners[i].fn.call(listeners[i].context, a1);
                break;
              case 3:
                listeners[i].fn.call(listeners[i].context, a1, a2);
                break;
              case 4:
                listeners[i].fn.call(listeners[i].context, a1, a2, a3);
                break;
              default:
                if (!args) for (j = 1, args = new Array(len - 1); j < len; j++) {
                  args[j - 1] = arguments[j];
                }
                listeners[i].fn.apply(listeners[i].context, args);
            }
          }
        }
        return true;
      };
      EventEmitter2.prototype.on = function on(event, fn, context) {
        return addListener(this, event, fn, context, false);
      };
      EventEmitter2.prototype.once = function once(event, fn, context) {
        return addListener(this, event, fn, context, true);
      };
      EventEmitter2.prototype.removeListener = function removeListener(event, fn, context, once) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return this;
        if (!fn) {
          clearEvent(this, evt);
          return this;
        }
        var listeners = this._events[evt];
        if (listeners.fn) {
          if (listeners.fn === fn && (!once || listeners.once) && (!context || listeners.context === context)) {
            clearEvent(this, evt);
          }
        } else {
          for (var i = 0, events = [], length = listeners.length; i < length; i++) {
            if (listeners[i].fn !== fn || once && !listeners[i].once || context && listeners[i].context !== context) {
              events.push(listeners[i]);
            }
          }
          if (events.length) this._events[evt] = events.length === 1 ? events[0] : events;
          else clearEvent(this, evt);
        }
        return this;
      };
      EventEmitter2.prototype.removeAllListeners = function removeAllListeners(event) {
        var evt;
        if (event) {
          evt = prefix ? prefix + event : event;
          if (this._events[evt]) clearEvent(this, evt);
        } else {
          this._events = new Events();
          this._eventsCount = 0;
        }
        return this;
      };
      EventEmitter2.prototype.off = EventEmitter2.prototype.removeListener;
      EventEmitter2.prototype.addListener = EventEmitter2.prototype.on;
      EventEmitter2.prefixed = prefix;
      EventEmitter2.EventEmitter = EventEmitter2;
      if ("undefined" !== typeof module) {
        module.exports = EventEmitter2;
      }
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

  // src/audio/SoundManager.ts
  var SoundManager = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "starlight_seafloor_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/bgm_astrobiology.mp3",
        tick: "assets/audio/sfx_tick.wav",
        click: "assets/audio/sfx_click.wav",
        chime: "assets/audio/sfx_chime.wav",
        alert: "assets/audio/sfx_alert.wav",
        complete: "assets/audio/sfx_complete.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playTick() {
      this.audio.playSfx("tick", { volume: 0.42, jitter: 0.08, minGapMs: 40 });
    }
    playClick() {
      this.audio.playSfx("click", { volume: 0.55, jitter: 0.05, minGapMs: 50 });
    }
    playChime() {
      this.audio.playSfx("chime", { volume: 0.65, minGapMs: 120 });
    }
    playAlert() {
      this.audio.playSfx("alert", { volume: 0.65, minGapMs: 450 });
    }
    playComplete() {
      this.audio.playSfx("complete", { volume: 0.72, minGapMs: 250 });
    }
    toggleMute() {
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/scenes/CutawayScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var CutawayScene = class extends import_phaser.default.Scene {
    model;
    bg;
    // Dynamic overlay graphics (sunlight rays, dark ice twilight, bubbles, radiolytic sparks, zone glow)
    atmosphereGfx;
    fxGfx;
    // Living ecosystem sprites
    forestTrees = [];
    surfaceGrazers = [];
    iceMicrobes = [];
    vents = [];
    tubeWorms = [];
    crawlers = [];
    bubbles = [];
    sparks = [];
    simTime = 0;
    isPaused = false;
    readyCallback;
    // Layout anchors recalculated on resize
    viewW = 1280;
    viewH = 720;
    surfaceY = 230;
    iceMidY = 350;
    seafloorY = 620;
    constructor() {
      super("CutawayScene");
    }
    setModel(model, onReady) {
      this.model = model;
      this.readyCallback = onReady;
    }
    setPaused(paused) {
      this.isPaused = paused;
    }
    preload() {
      this.load.image("biome_cutaway", "assets/backgrounds/biome_cutaway.png");
      this.load.image("alien_forest", "assets/sprites/alien_forest_canopy.png");
      this.load.image("surface_grazer", "assets/sprites/surface_grazer.png");
      this.load.image("ice_microbes", "assets/sprites/ice_microbes.png");
      this.load.image("hydrothermal_vent", "assets/sprites/hydrothermal_vent.png");
      this.load.image("tube_worm_cluster", "assets/sprites/tube_worm_cluster.png");
      this.load.image("deep_sea_crawler", "assets/sprites/deep_sea_crawler.png");
    }
    create() {
      this.simTime = 0;
      this.bubbles = [];
      this.sparks = [];
      this.forestTrees = [];
      this.surfaceGrazers = [];
      this.iceMicrobes = [];
      this.vents = [];
      this.tubeWorms = [];
      this.crawlers = [];
      this.bg = this.add.image(0, 0, "biome_cutaway").setOrigin(0.5, 0.5).setDepth(0);
      this.atmosphereGfx = this.add.graphics().setDepth(2);
      for (let i = 0; i < 5; i++) {
        const tree = this.add.image(0, 0, "alien_forest").setOrigin(0.5, 0.85).setDepth(5);
        tree.setAlpha(0);
        this.forestTrees.push(tree);
      }
      for (let i = 0; i < 2; i++) {
        const grazer = this.add.image(0, 0, "surface_grazer").setOrigin(0.5, 0.88).setDepth(6);
        grazer.setAlpha(0);
        this.surfaceGrazers.push(grazer);
      }
      for (let i = 0; i < 4; i++) {
        const microbe = this.add.image(0, 0, "ice_microbes").setOrigin(0.5, 0.5).setDepth(5);
        microbe.setAlpha(0);
        this.iceMicrobes.push(microbe);
      }
      for (let i = 0; i < 3; i++) {
        const vent = this.add.image(0, 0, "hydrothermal_vent").setOrigin(0.5, 0.92).setDepth(5);
        this.vents.push(vent);
      }
      for (let i = 0; i < 4; i++) {
        const worm = this.add.image(0, 0, "tube_worm_cluster").setOrigin(0.5, 0.9).setDepth(6);
        worm.setAlpha(0);
        this.tubeWorms.push(worm);
      }
      for (let i = 0; i < 3; i++) {
        const crawler = this.add.image(0, 0, "deep_sea_crawler").setOrigin(0.5, 0.85).setDepth(7);
        crawler.setAlpha(0);
        this.crawlers.push(crawler);
      }
      this.fxGfx = this.add.graphics().setDepth(8);
      for (let i = 0; i < 36; i++) {
        this.bubbles.push({
          x: 0,
          y: 0,
          vy: 30 + Math.random() * 55,
          vx: (Math.random() - 0.5) * 18,
          radius: 2.5 + Math.random() * 5,
          alpha: 0.4 + Math.random() * 0.4,
          life: Math.random() * 2.5,
          maxLife: 1.6 + Math.random() * 1.8,
          ventIndex: i % 3
        });
      }
      for (let i = 0; i < 26; i++) {
        this.sparks.push({
          x: Math.random(),
          y: Math.random(),
          vx: (Math.random() - 0.5) * 0.02,
          vy: (Math.random() - 0.5) * 0.015,
          radius: 1.8 + Math.random() * 2.6,
          phase: Math.random() * Math.PI * 2
        });
      }
      this.layoutScene(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
      this.readyCallback?.();
    }
    layoutScene(width, height) {
      this.viewW = Math.max(320, width);
      this.viewH = Math.max(240, height);
      const scaleX = this.viewW / 2048;
      const scaleY = this.viewH / 1024;
      const bgScale = Math.max(scaleX, scaleY);
      this.bg.setPosition(this.viewW * 0.5, this.viewH * 0.5).setScale(bgScale);
      const drawnH = 1024 * bgScale;
      const topEdge = this.viewH * 0.5 - drawnH * 0.5;
      this.surfaceY = topEdge + drawnH * 0.305;
      this.iceMidY = topEdge + drawnH * 0.485;
      this.seafloorY = topEdge + drawnH * 0.775;
      const spriteUnit = Math.min(this.viewW, this.viewH) / 720;
      const treeXs = [0.14, 0.25, 0.36, 0.47, 0.58];
      const treeYs = [0.96, 1, 1.02, 0.99, 1.03];
      const treeScales = [0.27, 0.33, 0.29, 0.25, 0.22];
      this.forestTrees.forEach((tree, i) => {
        tree.setPosition(this.viewW * treeXs[i], this.surfaceY * treeYs[i]);
        tree.setData("baseScale", treeScales[i] * spriteUnit);
      });
      const grazerXs = [0.3, 0.52];
      this.surfaceGrazers.forEach((g, i) => {
        g.setPosition(this.viewW * grazerXs[i], this.surfaceY + 4 * spriteUnit);
        g.setData("anchorX", this.viewW * grazerXs[i]);
        g.setData("baseScale", 0.26 * spriteUnit);
      });
      const iceXs = [0.2, 0.4, 0.62, 0.8];
      this.iceMicrobes.forEach((m, i) => {
        m.setPosition(this.viewW * iceXs[i], this.iceMidY + (i % 2 === 0 ? -6 : 6) * spriteUnit);
        m.setData("baseScale", 0.26 * spriteUnit);
      });
      const ventXs = [0.24, 0.5, 0.76];
      const ventScales = [0.3, 0.36, 0.28];
      this.vents.forEach((v, i) => {
        v.setPosition(this.viewW * ventXs[i], this.seafloorY + 12 * spriteUnit);
        v.setData("anchorX", this.viewW * ventXs[i]);
        v.setData("anchorY", this.seafloorY + 12 * spriteUnit);
        v.setScale(ventScales[i] * spriteUnit);
      });
      const wormXs = [0.17, 0.39, 0.61, 0.83];
      this.tubeWorms.forEach((w, i) => {
        w.setPosition(this.viewW * wormXs[i], this.seafloorY + 14 * spriteUnit);
        w.setData("baseScale", 0.32 * spriteUnit);
      });
      const crawlerXs = [0.32, 0.56, 0.7];
      this.crawlers.forEach((c, i) => {
        c.setPosition(this.viewW * crawlerXs[i], this.seafloorY + 18 * spriteUnit);
        c.setData("anchorX", this.viewW * crawlerXs[i]);
        c.setData("baseScale", 0.24 * spriteUnit);
      });
    }
    stepSimulation(dtSeconds) {
      if (!this.model) return;
      this.simTime += dtSeconds;
      this.model.step(dtSeconds);
      this.syncVisuals(this.model.state, dtSeconds);
    }
    update(_time, delta) {
      if (this.isPaused || !this.model) return;
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    syncVisuals(state, dt) {
      const t = this.simTime;
      const spriteUnit = Math.min(this.viewW, this.viewH) / 720;
      this.atmosphereGfx.clear();
      const sunFrac = Math.min(1, state.surfaceW / 320);
      if (sunFrac < 0.25) {
        const darkAlpha = (1 - sunFrac / 0.25) * 0.56;
        this.atmosphereGfx.fillStyle(463657, darkAlpha);
        this.atmosphereGfx.fillRect(0, 0, this.viewW, this.surfaceY + 45 * spriteUnit);
      }
      if (sunFrac > 0.02) {
        const rayAlpha = 0.06 + sunFrac * 0.16;
        this.atmosphereGfx.fillStyle(16769162, rayAlpha);
        for (let i = 0; i < 4; i++) {
          const sway = Math.sin(t * 0.6 + i * 1.4) * 18;
          const xTop = this.viewW * (0.08 + i * 0.19) + sway;
          const rayW = (55 + sunFrac * 65) * spriteUnit;
          this.atmosphereGfx.beginPath();
          this.atmosphereGfx.moveTo(xTop, 0);
          this.atmosphereGfx.lineTo(xTop + rayW, 0);
          this.atmosphereGfx.lineTo(xTop + rayW + 120 * spriteUnit, this.surfaceY + 35 * spriteUnit);
          this.atmosphereGfx.lineTo(xTop + 95 * spriteUnit, this.surfaceY + 35 * spriteUnit);
          this.atmosphereGfx.closePath();
          this.atmosphereGfx.fillPath();
        }
      }
      if (state.activeZone === "surface") {
        this.atmosphereGfx.lineStyle(2, 16763996, 0.45);
        this.atmosphereGfx.strokeRect(4, 4, this.viewW - 8, this.surfaceY + 30 * spriteUnit);
      } else if (state.activeZone === "ice") {
        this.atmosphereGfx.lineStyle(2, 11965695, 0.5);
        this.atmosphereGfx.strokeRect(4, this.iceMidY - 58 * spriteUnit, this.viewW - 8, 116 * spriteUnit);
      } else if (state.activeZone === "vents") {
        this.atmosphereGfx.lineStyle(2, 5038847, 0.45);
        this.atmosphereGfx.strokeRect(4, this.iceMidY + 60 * spriteUnit, this.viewW - 8, this.viewH - (this.iceMidY + 64 * spriteUnit));
      }
      const activeTreeCount = state.surfaceTier === 0 ? 0 : Math.min(5, state.surfaceTier + 1);
      this.forestTrees.forEach((tree, i) => {
        const baseScale = tree.getData("baseScale") || 0.25;
        const shouldShow = i < activeTreeCount;
        const targetAlpha = shouldShow ? 1 : 0;
        const growth = shouldShow ? 0.65 + state.surfaceTier / 4 * 0.42 : 0.3;
        const sway = Math.sin(t * 1.4 + i * 0.9) * 0.025;
        tree.setAlpha(import_phaser.default.Math.Linear(tree.alpha, targetAlpha, Math.min(1, dt * 6)));
        tree.setScale(baseScale * growth);
        tree.setRotation(sway);
      });
      const grazerCount = state.surfaceTier >= 4 ? 2 : state.surfaceTier >= 3 ? 1 : 0;
      this.surfaceGrazers.forEach((g, i) => {
        const baseScale = g.getData("baseScale") || 0.25;
        const anchorX = g.getData("anchorX") || this.viewW * 0.35;
        const show = i < grazerCount;
        g.setAlpha(import_phaser.default.Math.Linear(g.alpha, show ? 1 : 0, Math.min(1, dt * 5)));
        const roam = Math.sin(t * (0.45 + i * 0.15) + i * 2.1) * 55 * spriteUnit;
        const hop = Math.abs(Math.sin(t * 2.2 + i)) * 6 * spriteUnit;
        const prevX = g.x;
        g.setPosition(anchorX + roam, this.surfaceY + 4 * spriteUnit - hop);
        g.setFlipX(g.x < prevX);
        g.setScale(baseScale);
      });
      const iceActiveCount = state.iceTier === 0 ? 0 : state.iceTier === 1 ? 2 : 4;
      this.iceMicrobes.forEach((m, i) => {
        const baseScale = m.getData("baseScale") || 0.24;
        const show = i < iceActiveCount;
        const pulse = 1 + Math.sin(t * 2.5 + i * 1.3) * 0.07;
        m.setAlpha(import_phaser.default.Math.Linear(m.alpha, show ? 0.92 : 0, Math.min(1, dt * 5)));
        m.setScale(baseScale * pulse);
      });
      const isHot = state.thermalStatus === "warning" || state.thermalStatus === "critical";
      const isCritical = state.thermalStatus === "critical";
      this.vents.forEach((v, i) => {
        const anchorX = v.getData("anchorX") || v.x;
        const anchorY = v.getData("anchorY") || v.y;
        if (isCritical) {
          const shake = Math.sin(t * 38 + i * 2) * 3.2;
          v.setPosition(anchorX + shake, anchorY);
          v.setTint(16747109);
        } else if (isHot) {
          const shake = Math.sin(t * 22 + i * 2) * 1.4;
          v.setPosition(anchorX + shake, anchorY);
          v.setTint(16758605);
        } else {
          v.setPosition(anchorX, anchorY);
          v.clearTint();
        }
      });
      const wormCount = state.ventsTier === 0 ? 0 : Math.min(4, state.ventsTier + 1);
      this.tubeWorms.forEach((w, i) => {
        const baseScale = w.getData("baseScale") || 0.3;
        const show = i < wormCount;
        const sway = Math.sin(t * 1.8 + i * 1.1) * 0.04;
        w.setAlpha(import_phaser.default.Math.Linear(w.alpha, show ? 1 : 0, Math.min(1, dt * 5)));
        w.setScale(baseScale * (0.75 + state.ventsTier * 0.1));
        w.setRotation(sway);
      });
      const crawlerCount = state.ventsTier >= 3 ? 3 : state.ventsTier >= 2 ? 2 : 0;
      this.crawlers.forEach((c, i) => {
        const baseScale = c.getData("baseScale") || 0.22;
        const anchorX = c.getData("anchorX") || this.viewW * 0.4;
        const show = i < crawlerCount;
        c.setAlpha(import_phaser.default.Math.Linear(c.alpha, show ? 1 : 0, Math.min(1, dt * 5)));
        const crawl = Math.sin(t * (0.55 + i * 0.18) + i * 1.8) * 48 * spriteUnit;
        const bob = Math.sin(t * 3.2 + i) * 3 * spriteUnit;
        const prevX = c.x;
        c.setPosition(anchorX + crawl, this.seafloorY + 18 * spriteUnit + bob);
        c.setFlipX(c.x < prevX);
        c.setScale(baseScale);
      });
      this.fxGfx.clear();
      const ventIntensity = Math.min(1.8, state.ventsW / 0.85);
      if (ventIntensity > 0.04) {
        const bubbleColor = isCritical ? 16734789 : isHot ? 16755268 : 6090495;
        for (const b of this.bubbles) {
          b.life += dt * (0.7 + ventIntensity * 0.85);
          const vent = this.vents[b.ventIndex];
          if (b.life >= b.maxLife || b.x === 0) {
            b.life = 0;
            b.x = vent.x + (Math.random() - 0.5) * 16 * spriteUnit;
            b.y = vent.y - vent.displayHeight * 0.78;
          }
          const progress = b.life / b.maxLife;
          b.y -= b.vy * (0.5 + ventIntensity * 0.7) * dt;
          b.x += (b.vx + Math.sin(t * 3 + b.ventIndex) * 10) * dt;
          const alpha = (1 - progress) * b.alpha * Math.min(1, ventIntensity);
          this.fxGfx.fillStyle(bubbleColor, alpha);
          this.fxGfx.fillCircle(b.x, b.y, b.radius * (0.7 + progress * 0.7) * spriteUnit);
        }
      }
      if (state.iceW > 5e-3) {
        const sparkAlphaBase = Math.min(0.9, 0.25 + state.iceW / 0.16 * 0.65);
        for (const sp of this.sparks) {
          sp.x = (sp.x + sp.vx * dt + 1) % 1;
          sp.y = (sp.y + sp.vy * dt + 1) % 1;
          const sx = sp.x * this.viewW;
          const sy = this.iceMidY + (sp.y - 0.5) * 86 * spriteUnit;
          const twinkle = 0.45 + 0.55 * Math.sin(t * 4.2 + sp.phase);
          this.fxGfx.fillStyle(13809151, sparkAlphaBase * twinkle);
          this.fxGfx.fillCircle(sx, sy, sp.radius * spriteUnit);
        }
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data/astrobiology.ts
  var GLOSSARY = {
    photosynthesis: {
      id: "photosynthesis",
      term: "Photosynthesis",
      plainDefinition: "How plants, algae, and alien surface flora capture starlight to turn water and carbon dioxide into food energy.",
      analogy: "Think of every leaf as a tiny solar panel powering an entire forest food web!"
    },
    chemosynthesis: {
      id: "chemosynthesis",
      term: "Chemosynthesis",
      plainDefinition: "Making food energy in total darkness using chemical reactions from hot minerals pouring out of seafloor hydrothermal vents.",
      analogy: "Like a chemical battery on the ocean floor\u2014no sunlight needed, just mineral-rich hot water!"
    },
    radiolysis: {
      id: "radiolysis",
      term: "Radiolysis",
      plainDefinition: "When space radiation splits water ice molecules into oxygen and hydrogen, creating a trickle of chemical fuel beneath frozen crusts.",
      analogy: "Imagine cosmic rays slowly charging a tiny trickle-charger inside an icy moon like Europa."
    },
    wattage: {
      id: "wattage",
      term: "Wattage (W/m\xB2)",
      plainDefinition: "A measure of power\u2014how much energy flows onto one square meter every second. 1 Watt (W) = 1,000 milliwatts (mW).",
      analogy: "Sunlight delivers hundreds of Watts per square meter (like bright floodlights), while vents average fractions of a Watt (like a tiny nightlight)."
    },
    trophic: {
      id: "trophic",
      term: "Trophic Levels",
      plainDefinition: "Steps in a food web: producers (microbes/plants) -> grazers -> predators. Only about 10% of energy moves up each step.",
      analogy: "Because 90% of energy is lost at each step, big forests and animals need huge starting wattage from starlight!"
    },
    thermal: {
      id: "thermal",
      term: "Thermal Stability",
      plainDefinition: "Keeping seafloor vent heat balanced with cold ocean water so microbes and tube worms thrive without getting boiled.",
      analogy: "Just like Goldilocks\u2014too cold and life freezes; too hot and fragile vent ecosystems overheat!"
    }
  };
  var TUTORIAL_STEPS = [
    {
      id: "tut_cutaway",
      badge: "Step 1 of 4 \u2022 Welcome, Astrobiologist!",
      title: "Explore the Dual-Biome World",
      body: "Look at the cutaway behind this window: a sunlit alien forest above, a frozen ice crust in the middle, and glowing deep-ocean vents at the bottom. Your job is to model how much biological power each zone gets!",
      tip: "Watch the world come alive! As you add energy to a zone, forests, ice microbes, and vent tube worms will grow right before your eyes.",
      highlightZone: "surface"
    },
    {
      id: "tut_sliders",
      badge: "Step 2 of 4 \u2022 Energy Budgets",
      title: "Dial In Biological Wattage",
      body: "Use the wattage sliders along the bottom to adjust energy in Watts per square meter (W/m\xB2). Start by raising Photosynthetic Surface wattage and Tidal-Vent Seafloor wattage.",
      tip: "Click any dotted blue word (like Photosynthesis or Wattage) anytime for a plain-language definition!",
      highlightZone: "vents"
    },
    {
      id: "tut_fulcrum",
      badge: "Step 3 of 4 \u2022 The Big Discovery",
      title: "Watch the Balance Scale Fulcrum",
      body: "On the upper-left, the Balance Scale compares Surface Starlight against Deep-Sea Vents. Notice how sunlight delivers hundreds to thousands of times more raw power than seafloor vents!",
      tip: "That huge energy gap explains why sunlit planets grow towering forests while dark ocean moons mostly host microbial mats and small vent oases.",
      highlightZone: "fulcrum"
    },
    {
      id: "tut_goals",
      badge: "Step 4 of 4 \u2022 Thermal Safety & Goals",
      title: "Keep Thermal Stability Safe",
      body: "Check your Mission Goals on the upper-right. Pushing seafloor vents too high triggers a Thermal Stability Alert\u2014if stability drops too low, vent life overheats!",
      tip: "Ready? Complete Kepler-442b\u2019s goals to unlock Europa-Prime, Pelagia-9, and the Astrobiologist\u2019s Lab!",
      highlightZone: "goals"
    }
  ];
  var CONCEPT_POPUPS = {
    unlock_ice_crust: {
      id: "unlock_ice_crust",
      badge: "New Zone Unlocked \u2022 Europa-Prime",
      title: "Radiolytic Ice Crust Active!",
      body: "On icy moons like Jupiter\u2019s Europa, a thick ice shell blocks 100% of surface starlight (0 W/m\xB2). Instead, space radiation splits ice molecules\u2014a process called Radiolysis\u2014releasing oxygen that drifts down to help seafloor life breathe!",
      tip: "Try raising both Radiolytic Ice Crust (mW/m\xB2) and Tidal-Vent Seafloor wattage to sustain Simple Grazers in total darkness."
    },
    thermal_alert: {
      id: "thermal_alert",
      badge: "Thermal Stability Alert!",
      title: "Seafloor Vents Are Overheating!",
      body: "Warning! Pushing hydrothermal vent wattage above this world\u2019s safe limit superheats the deep ocean faster than cold water can mix it. Even heat-loving vent organisms struggle when Thermal Stability falls below 70%.",
      tip: "Lower Tidal-Vent wattage into the safe zone\u2014or boost Radiolytic Ice Crust circulation when unlocked\u2014to cool the seafloor back to green!"
    },
    world_pelagia: {
      id: "world_pelagia",
      badge: "Mission 3 \u2022 Pelagia-9",
      title: "Tidally Heated Ocean World",
      body: "Pelagia-9 orbits close to a dim red-dwarf star with intense gravitational squeezing! Its seafloor vents are surging right now, triggering a live Thermal Stability Alert while dim surface twilight offers modest photosynthesis.",
      tip: "First, dial back the roaring vents to stabilize the ocean. Then balance all three zones for a thriving Dual-Biome Food Web!"
    },
    world_lab: {
      id: "world_lab",
      badge: "Real-World Workflow \u2022 Exobiology Lab",
      title: "Astrobiologist\u2019s Modeling Workbench",
      body: "All three zones are now fully unlocked! Real astrobiologists compare starlight, tidal heating, and ice radiolysis to predict whether an alien world can host microbial mats, tube-worm oases, or full forest biospheres.",
      tip: "Test real-world planetary presets (Earth, Europa, Enceladus, Red-Dwarf World) or tune your own model, then click Publish Report!"
    },
    trophic_forest: {
      id: "trophic_forest",
      badge: "Milestone \u2022 Trophic Cascade",
      title: "Complex Forest Biosphere Reached!",
      body: "Because each step in a food web (plants -> grazers -> predators) keeps only ~10% of the energy below it, reaching a Complex Forest Biosphere takes massive surface starlight wattage!",
      tip: "Compare the Balance Scale Fulcrum now\u2014sunlight is powering thousands of times more biomass than the deep seafloor vents."
    }
  };
  var MISSIONS = [
    {
      id: "kepler_442b",
      index: 0,
      name: "Kepler-442b",
      subtitle: "Sunlit Exoplanet",
      description: "A warm, sunlit alien world with both coastal forests and deep volcanic seafloor vents. Compare starlight power against deep-sea chemosynthesis!",
      realWorldLink: "Real exoplanet Kepler-442b receives ~70% of Earth\u2019s sunlight\u2014plenty for photosynthesis to dwarf deep-ocean vent energy.",
      surfaceUnlocked: true,
      iceUnlocked: false,
      ventsUnlocked: true,
      maxSurfaceW: 400,
      maxVentsW: 2,
      maxIceW: 0,
      initialSurfaceW: 60,
      initialVentsW: 0.25,
      initialIceW: 0,
      safeVentLimitW: 1.25,
      iceCoolingFactor: 0,
      completionTakeaway: "Surface starlight delivered hundreds of times more biological wattage than the seafloor vents\u2014unlocking a towering Complex Forest Biosphere while vents stayed a cozy microbial oasis!",
      goals: [
        {
          id: "k_forest",
          label: "Grow a Complex Forest Biosphere (Surface \u2265 260 W/m\xB2)",
          check: (s) => s.surfaceTier >= 4
        },
        {
          id: "k_vents",
          label: "Sustain Vent Grazers on the seafloor (Vents \u2265 0.45 W/m\xB2)",
          check: (s) => s.ventsTier >= 2
        },
        {
          id: "k_ratio",
          label: "Tip the Fulcrum to \u2265 300\xD7 more Surface Power",
          check: (s) => s.powerRatio >= 300
        },
        {
          id: "k_stable",
          label: "Keep Thermal Stability safe (\u2265 75%)",
          check: (s) => s.thermalStability >= 75
        }
      ]
    },
    {
      id: "europa_prime",
      index: 1,
      name: "Europa-Prime",
      subtitle: "Icy Subsurface Moon",
      description: "A frozen ocean moon where thick ice blocks all surface starlight. Unlock the Radiolytic Ice Crust to fuel deep-sea life in total darkness!",
      realWorldLink: "NASA\u2019s Europa Clipper mission studies Jupiter\u2019s moon Europa, where radiolysis in surface ice may supply oxidants to a hidden subsurface ocean.",
      surfaceUnlocked: false,
      iceUnlocked: true,
      ventsUnlocked: true,
      maxSurfaceW: 0,
      maxVentsW: 1.8,
      maxIceW: 0.2,
      initialSurfaceW: 0,
      initialVentsW: 0.2,
      initialIceW: 0.02,
      safeVentLimitW: 1.15,
      iceCoolingFactor: 1.4,
      introPopupId: "unlock_ice_crust",
      completionTakeaway: "With zero starlight, Europa-Prime can\u2019t grow forests\u2014but pairing Hydrothermal Vents with Radiolytic Ice Crust oxidants supports vibrant Microbial Mats and Vent Grazers!",
      goals: [
        {
          id: "e_ice",
          label: "Activate Radiolytic Ice Crust (\u2265 80 mW/m\xB2)",
          check: (s) => s.iceW >= 0.08
        },
        {
          id: "e_vents",
          label: "Reach Vent Grazers on the seafloor (Tier 2+)",
          check: (s) => s.ventsTier >= 2
        },
        {
          id: "e_stable",
          label: "Maintain Thermal Stability \u2265 75%",
          check: (s) => s.thermalStability >= 75
        }
      ]
    },
    {
      id: "pelagia_9",
      index: 2,
      name: "Pelagia-9",
      subtitle: "Tidally Heated Ocean World",
      description: "Intense tidal flexing has superheated the seafloor vents into a Thermal Alert! Cool the vents and balance dim twilight starlight with radiolytic ice.",
      realWorldLink: "Worlds orbiting red-dwarf stars often experience strong tidal heating\u2014creating dramatic hydrothermal activity alongside dim twilight starlight.",
      surfaceUnlocked: true,
      iceUnlocked: true,
      ventsUnlocked: true,
      maxSurfaceW: 160,
      maxVentsW: 2.8,
      maxIceW: 0.25,
      initialSurfaceW: 25,
      initialVentsW: 2.35,
      // Starts in Thermal Alert!
      initialIceW: 0.04,
      safeVentLimitW: 1.35,
      iceCoolingFactor: 1.8,
      introPopupId: "world_pelagia",
      completionTakeaway: "You tamed a runaway hydrothermal surge! Balancing tidal vent heat, ice radiolysis, and dim starlight let both sunlit groves and deep vent colonies coexist safely.",
      goals: [
        {
          id: "p_cool",
          label: "Resolve Thermal Alert (Stability \u2265 78%)",
          check: (s) => s.thermalStability >= 78
        },
        {
          id: "p_surface",
          label: "Grow Surface Twilight Groves (Surface \u2265 110 W/m\xB2)",
          check: (s) => s.surfaceTier >= 3
        },
        {
          id: "p_sub",
          label: "Sustain both Vent Grazers & Ice Microbes",
          check: (s) => s.ventsTier >= 2 && s.iceTier >= 1
        }
      ]
    },
    {
      id: "exobiology_lab",
      index: 3,
      name: "Exobiology Lab",
      subtitle: "Free-Model Workbench",
      description: "Use real astrobiology presets or tune all three energy zones freely to predict maximum ecosystem complexity on any alien world!",
      realWorldLink: "Astrobiologists combine stellar flux, tidal dissipation, and radiolysis models to prioritize which exoplanets and ocean moons to search for life.",
      surfaceUnlocked: true,
      iceUnlocked: true,
      ventsUnlocked: true,
      maxSurfaceW: 450,
      maxVentsW: 3,
      maxIceW: 0.3,
      initialSurfaceW: 280,
      initialVentsW: 0.65,
      initialIceW: 0.1,
      safeVentLimitW: 1.45,
      iceCoolingFactor: 1.6,
      introPopupId: "world_lab",
      isLab: true,
      completionTakeaway: "Biosphere Prediction Report published! You\u2019ve mastered how starlight, hydrothermal vents, and radiolytic ice shape alien ecosystems across the cosmos.",
      presets: [
        {
          id: "earth",
          label: "Earth-Like World",
          surfaceW: 340,
          ventsW: 0.25,
          iceW: 0.02,
          note: "Massive starlight (~1,250\xD7 vents) powers complex forests & animals."
        },
        {
          id: "europa",
          label: "Europa (Ice Moon)",
          surfaceW: 0,
          ventsW: 0.55,
          iceW: 0.12,
          note: "Zero sunlight; chemosynthesis + radiolysis sustain microbial mats & local vent oases."
        },
        {
          id: "enceladus",
          label: "Enceladus Plume",
          surfaceW: 0,
          ventsW: 0.35,
          iceW: 0.06,
          note: "Gentle tidal vents beneath ice support thriving chemosynthetic microbes."
        },
        {
          id: "reddwarf",
          label: "Red-Dwarf Twilight",
          surfaceW: 120,
          ventsW: 1.2,
          iceW: 0.15,
          note: "Modest starlight paired with energetic vents creates a rich dual-biome world."
        }
      ],
      goals: [
        {
          id: "lab_report",
          label: "Tune any stable world (Stability \u2265 70%) and Publish Report",
          check: (s) => s.labReportPublished && s.thermalStability >= 70
        }
      ]
    }
  ];

  // src/sim/EnergeticsModel.ts
  var SURFACE_TIERS = [
    "Sterile / Dark",
    "Algal Film",
    "Moss & Shrubs",
    "Twilight Groves",
    "Complex Forest"
  ];
  var VENT_TIERS = [
    "Dormant Vent",
    "Microbial Mats",
    "Tube-Worm Grazers",
    "Abyssal Oasis"
  ];
  var ICE_TIERS = [
    "Frozen / Inert",
    "Radiolytic Microbes",
    "Rich Oxidant Crust"
  ];
  var EnergeticsModel = class extends eventemitter3_default {
    state;
    wasThermalAlert = false;
    forestMilestoneFired = false;
    constructor() {
      super();
      const first = MISSIONS[0];
      this.state = this.buildInitialState(first, "title", 0, []);
      this.recomputeImmediate();
    }
    get currentMission() {
      return MISSIONS[this.state.missionIndex] ?? MISSIONS[0];
    }
    buildInitialState(mission, screen, score, completedMissions) {
      return {
        screen,
        missionIndex: mission.index,
        missionId: mission.id,
        missionName: `${mission.name} \u2014 ${mission.subtitle}`,
        score,
        completedMissions: [...completedMissions],
        surfaceW: mission.initialSurfaceW,
        ventsW: mission.initialVentsW,
        iceW: mission.initialIceW,
        subsurfaceW: mission.initialVentsW + mission.initialIceW,
        totalW: mission.initialSurfaceW + mission.initialVentsW + mission.initialIceW,
        powerRatio: 0,
        fulcrumAngleDeg: 0,
        thermalStability: mission.initialVentsW > mission.safeVentLimitW ? 46 : 96,
        thermalStatus: mission.initialVentsW > mission.safeVentLimitW ? "critical" : "stable",
        thermalMessage: "Ocean temperatures are balanced and safe for life.",
        surfaceTier: 0,
        ventsTier: 0,
        iceTier: 0,
        surfaceTierLabel: SURFACE_TIERS[0],
        ventsTierLabel: VENT_TIERS[0],
        iceTierLabel: ICE_TIERS[0],
        biosphereLabel: "Dormant World",
        goalsCompleted: 0,
        goalsTotal: mission.goals.length,
        missionComplete: false,
        labReportPublished: false,
        activeZone: null
      };
    }
    startGame() {
      this.state.screen = "playing";
      this.recomputeImmediate();
      this.emit("stateChanged", this.state);
    }
    selectMission(index) {
      const clamped = Math.max(0, Math.min(MISSIONS.length - 1, index));
      const mission = MISSIONS[clamped];
      this.wasThermalAlert = false;
      this.state = this.buildInitialState(
        mission,
        this.state.screen === "title" ? "playing" : this.state.screen,
        this.state.score,
        this.state.completedMissions
      );
      this.recomputeImmediate();
      this.emit("worldChanged", mission, this.state);
      this.emit("stateChanged", this.state);
    }
    setZoneWattage(zone, watts) {
      const m = this.currentMission;
      if (zone === "surface" && m.surfaceUnlocked) {
        this.state.surfaceW = Math.max(0, Math.min(m.maxSurfaceW, Math.round(watts)));
      } else if (zone === "vents" && m.ventsUnlocked) {
        this.state.ventsW = Math.max(0, Math.min(m.maxVentsW, Math.round(watts * 100) / 100));
      } else if (zone === "ice" && m.iceUnlocked) {
        this.state.iceW = Math.max(0, Math.min(m.maxIceW, Math.round(watts * 1e3) / 1e3));
      }
      this.state.activeZone = zone;
      this.recomputeImmediate();
      this.emit("stateChanged", this.state);
    }
    applyLabPreset(presetId) {
      const m = this.currentMission;
      const preset = m.presets?.find((p) => p.id === presetId);
      if (!preset) return;
      this.state.surfaceW = Math.min(m.maxSurfaceW, preset.surfaceW);
      this.state.ventsW = Math.min(m.maxVentsW, preset.ventsW);
      this.state.iceW = Math.min(m.maxIceW, preset.iceW);
      this.state.labReportPublished = false;
      this.recomputeImmediate();
      this.emit("stateChanged", this.state);
    }
    publishLabReport() {
      if (!this.currentMission.isLab) return;
      this.state.labReportPublished = true;
      this.recomputeImmediate();
      this.emit("stateChanged", this.state);
    }
    setActiveZone(zone) {
      if (this.state.activeZone !== zone) {
        this.state.activeZone = zone;
        this.emit("stateChanged", this.state);
      }
    }
    step(dtSeconds) {
      const dt = Math.min(0.1, Math.max(1e-3, dtSeconds));
      const m = this.currentMission;
      const effectiveSafeLimit = m.safeVentLimitW + this.state.iceW * m.iceCoolingFactor;
      const overload = Math.max(0, this.state.ventsW - effectiveSafeLimit);
      let targetStability = 98;
      if (overload > 0) {
        targetStability = Math.max(12, 95 - overload * 62);
      } else if (this.state.ventsW > effectiveSafeLimit * 0.85) {
        targetStability = 84;
      }
      const rate = targetStability < this.state.thermalStability ? 2.4 : 3.2;
      this.state.thermalStability += (targetStability - this.state.thermalStability) * Math.min(1, dt * rate);
      this.state.thermalStability = Math.round(this.state.thermalStability * 10) / 10;
      const targetAngle = this.computeTargetFulcrumAngle();
      this.state.fulcrumAngleDeg += (targetAngle - this.state.fulcrumAngleDeg) * Math.min(1, dt * 7);
      this.evaluateTiersAndGoals();
      this.emit("stateChanged", this.state);
    }
    computeTargetFulcrumAngle() {
      const s = this.state.surfaceW;
      const sub = this.state.subsurfaceW;
      if (s <= 1e-3 && sub <= 1e-3) return 0;
      if (s <= 1e-3) return 22;
      if (sub <= 1e-3) return -25;
      const logRatio = Math.log10(s / sub);
      const angle = -Math.max(-25, Math.min(25, logRatio * 9.5));
      return angle;
    }
    recomputeImmediate() {
      this.state.subsurfaceW = Math.round((this.state.ventsW + this.state.iceW) * 1e3) / 1e3;
      this.state.totalW = Math.round((this.state.surfaceW + this.state.subsurfaceW) * 1e3) / 1e3;
      this.state.powerRatio = this.state.subsurfaceW > 1e-4 ? Math.round(this.state.surfaceW / this.state.subsurfaceW * 10) / 10 : this.state.surfaceW > 0 ? 9999 : 0;
      this.state.fulcrumAngleDeg = this.computeTargetFulcrumAngle();
      const m = this.currentMission;
      const effectiveSafeLimit = m.safeVentLimitW + this.state.iceW * m.iceCoolingFactor;
      const overload = Math.max(0, this.state.ventsW - effectiveSafeLimit);
      const targetStability = overload > 0 ? Math.max(12, 95 - overload * 62) : 96;
      this.state.thermalStability = Math.round((this.state.thermalStability * 0.55 + targetStability * 0.45) * 10) / 10;
      this.evaluateTiersAndGoals();
    }
    evaluateTiersAndGoals() {
      const s = this.state;
      const m = this.currentMission;
      let status = "stable";
      let msg = "Seafloor vent heat is balanced and safe for life.";
      if (s.thermalStability < 48) {
        status = "critical";
        msg = "CRITICAL HEAT! Vent plumes are boiling the seafloor \u2014 lower Vent Wattage now!";
      } else if (s.thermalStability < 72) {
        status = "warning";
        msg = "Thermal Alert! Vents are running hot \u2014 dial back Vent Wattage or boost Ice circulation.";
      }
      s.thermalStatus = status;
      s.thermalMessage = msg;
      const isAlertNow = status === "warning" || status === "critical";
      if (isAlertNow && !this.wasThermalAlert && s.screen === "playing") {
        this.wasThermalAlert = true;
        this.emit("thermalAlertTriggered", s);
      } else if (!isAlertNow) {
        this.wasThermalAlert = false;
      }
      let sTier = 0;
      if (s.surfaceW >= 260) sTier = 4;
      else if (s.surfaceW >= 110) sTier = 3;
      else if (s.surfaceW >= 35) sTier = 2;
      else if (s.surfaceW >= 8) sTier = 1;
      s.surfaceTier = sTier;
      s.surfaceTierLabel = SURFACE_TIERS[sTier];
      let iTier = 0;
      if (s.iceW >= 0.12) iTier = 2;
      else if (s.iceW >= 0.04) iTier = 1;
      s.iceTier = iTier;
      s.iceTierLabel = ICE_TIERS[iTier];
      const oxidantBonus = s.iceW >= 0.06 ? 0.25 : 0;
      const effectiveVentW = s.ventsW + oxidantBonus;
      let vTier = 0;
      if (s.thermalStability < 38) {
        vTier = s.ventsW > 0.05 ? 1 : 0;
      } else if (effectiveVentW >= 1.05) {
        vTier = 3;
      } else if (effectiveVentW >= 0.45) {
        vTier = 2;
      } else if (effectiveVentW >= 0.08) {
        vTier = 1;
      }
      s.ventsTier = vTier;
      s.ventsTierLabel = VENT_TIERS[vTier];
      if (sTier >= 4) {
        s.biosphereLabel = "Complex Forest Biosphere";
      } else if (sTier >= 3 && vTier >= 2) {
        s.biosphereLabel = "Dual-Biome Food Web";
      } else if (sTier >= 3) {
        s.biosphereLabel = "Sunlit Grove Ecosystem";
      } else if (vTier >= 2 || sTier >= 2) {
        s.biosphereLabel = "Simple Grazers & Mats";
      } else if (vTier >= 1 || iTier >= 1 || sTier >= 1) {
        s.biosphereLabel = "Microbial Mats";
      } else {
        s.biosphereLabel = "Dormant World";
      }
      if (sTier >= 4 && !this.forestMilestoneFired && s.screen === "playing") {
        this.forestMilestoneFired = true;
        this.emit("forestMilestone", s);
      }
      let doneCount = 0;
      for (const g of m.goals) {
        if (g.check(s)) doneCount++;
      }
      s.goalsCompleted = doneCount;
      s.goalsTotal = m.goals.length;
      const allDone = doneCount === m.goals.length && m.goals.length > 0;
      if (allDone && !s.missionComplete && s.screen === "playing") {
        s.missionComplete = true;
        if (!s.completedMissions.includes(m.id)) {
          s.completedMissions.push(m.id);
          s.score += 250;
        }
        this.emit("missionCompleted", m, s);
      }
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    root;
    model;
    sound;
    // Tutorial & Popup state
    tutorialActive = false;
    tutorialIndex = 0;
    seenPopups = /* @__PURE__ */ new Set();
    activeModal = "none";
    activeConcept = null;
    focusedGlossaryId = null;
    completedMissionData = null;
    // Cached DOM references for smooth 60fps updates without recreating sliders
    titleOverlay;
    gameplayHud;
    tutorialCoach;
    modalBackdrop;
    modalCard;
    worldBtnLabel;
    biosphereBadge;
    scoreReadout;
    muteBtn;
    fulcrumBeam;
    fulcrumRatioPill;
    fulcrumSunVal;
    fulcrumSubVal;
    thermalCard;
    thermalPct;
    thermalFill;
    thermalMsg;
    goalList;
    labActionsWrap;
    surfaceCard;
    surfaceVal;
    surfaceSlider;
    surfaceTierEl;
    surfaceMinus;
    surfacePlus;
    iceCard;
    iceVal;
    iceSlider;
    iceTierEl;
    iceMinus;
    icePlus;
    ventsCard;
    ventsVal;
    ventsSlider;
    ventsTierEl;
    ventsMinus;
    ventsPlus;
    constructor(root, model, sound) {
      this.root = root;
      this.model = model;
      this.sound = sound;
      this.buildDom();
      this.bindModelEvents();
      this.renderState(this.model.state);
    }
    buildDom() {
      this.root.innerHTML = `
      <!-- Title Overlay -->
      <div class="title-overlay" id="title-overlay">
        <div class="title-card">
          <div class="title-eyebrow">Astrobiology Energetics Modeler</div>
          <h1 class="title-heading">STARLIGHT vs. SEAFLOOR</h1>
          <p class="title-sub">
            Compare golden surface starlight against deep-ocean hydrothermal vents and icy crusts.
            Budget biological wattage to predict how complex alien ecosystems can grow!
          </p>
          <div class="title-pills">
            <span class="title-pill">Sunlit Forests vs. Abyssal Vents</span>
            <span class="title-pill">Interactive Balance Fulcrum</span>
            <span class="title-pill">K-12 Science Glossary</span>
          </div>
          <button class="btn-primary interactive" id="btn-start-game">Launch Mission</button>
        </div>
      </div>

      <!-- Main Gameplay HUD -->
      <div id="gameplay-hud" style="display:none; flex-direction:column; justify-content:space-between; height:100%; width:100%;">
        <!-- Top Bar -->
        <div class="top-bar">
          <div class="top-left-group">
            <button class="world-btn interactive" id="btn-worlds" title="Switch Alien World">
              <span id="world-btn-label">Kepler-442b</span>
              <span style="font-size:11px; opacity:0.8;">\u25BC</span>
            </button>
            <div class="hud-chip">
              <span class="biosphere-badge" id="biosphere-badge">Microbial Mats</span>
            </div>
            <div class="hud-chip">
              <span class="score-readout" id="score-readout">0 PTS</span>
            </div>
          </div>
          <div class="top-right-group">
            <button class="icon-btn interactive" id="btn-glossary" title="Science Glossary">Glossary</button>
            <button class="icon-btn interactive" id="btn-tutorial" title="Replay Tutorial">Guide</button>
            <button class="icon-btn interactive" id="btn-mute" title="Toggle Audio">Sound: On</button>
          </div>
        </div>

        <!-- Middle Row: Balance Fulcrum + Thermal Alert & Goals -->
        <div class="mid-row">
          <div class="left-column">
            <div class="panel-card interactive">
              <div class="panel-header">
                <span class="panel-title">Balance Scale Fulcrum</span>
                <button class="term-link" data-term="wattage" style="white-space:nowrap;">W/m\xB2?</button>
              </div>
              <div class="fulcrum-wrap">
                <svg class="fulcrum-svg" viewBox="0 0 220 82" aria-label="Starlight vs Subsurface Balance Scale">
                  <!-- Fulcrum Base -->
                  <polygon points="110,44 96,74 124,74" fill="#3a5c8a" stroke="#78d2ff" stroke-width="1.5" />
                  <rect x="86" y="74" width="48" height="6" rx="3" fill="#233b5e" />
                  <!-- Tilting Beam Group -->
                  <g id="fulcrum-beam" transform="rotate(0 110 44)">
                    <line x1="26" y1="44" x2="194" y2="44" stroke="#e4f2ff" stroke-width="4" stroke-linecap="round" />
                    <!-- Left Pan: Starlight -->
                    <line x1="34" y1="44" x2="34" y2="59" stroke="#ffcc5c" stroke-width="1.5" />
                    <path d="M16,59 Q34,70 52,59 Z" fill="#ffcc5c" opacity="0.9" />
                    <circle cx="34" cy="30" r="8" fill="#ffe08a" />
                    <!-- Right Pan: Subsurface -->
                    <line x1="186" y1="44" x2="186" y2="59" stroke="#4ce2ff" stroke-width="1.5" />
                    <path d="M168,59 Q186,70 204,59 Z" fill="#4ce2ff" opacity="0.9" />
                    <polygon points="186,23 178,36 194,36" fill="#4ce2ff" />
                  </g>
                  <circle cx="110" cy="44" r="4.5" fill="#ffe08a" stroke="#0b162a" stroke-width="1.5" />
                </svg>
                <div class="fulcrum-numbers">
                  <span style="color:#ffe08a;">\u2600 <span id="fulcrum-sun-val">60 W</span></span>
                  <span style="color:#4ce2ff;">\u{1F30B} <span id="fulcrum-sub-val">0.25 W</span></span>
                </div>
                <div class="fulcrum-ratio-pill" id="fulcrum-ratio-pill">240\xD7 Surface Power</div>
              </div>
            </div>
          </div>

          <div class="center-column">
            <div class="tutorial-coach hidden" id="tutorial-coach"></div>
          </div>

          <div class="right-column">
            <div class="panel-card thermal-card interactive" id="thermal-card">
              <div class="panel-header">
                <span class="panel-title">Thermal Stability</span>
                <span class="score-readout" id="thermal-pct" style="color:#4de09d;">96%</span>
              </div>
              <div class="meter-track">
                <div class="meter-fill" id="thermal-fill"></div>
              </div>
              <div class="thermal-msg" id="thermal-msg">Seafloor vent heat is balanced and safe for life.</div>
            </div>

            <div class="panel-card interactive">
              <div class="panel-header">
                <span class="panel-title">Mission Goals</span>
                <button class="term-link" data-term="trophic">Trophic Levels?</button>
              </div>
              <ul class="goal-list" id="goal-list"></ul>
              <div id="lab-actions-wrap" style="display:none; margin-top:8px;"></div>
            </div>
          </div>
        </div>

        <!-- Bottom Wattage Slider Dock -->
        <div class="sliders-dock">
          <!-- Photosynthetic Surface -->
          <div class="zone-card surface interactive" id="zone-card-surface">
            <div class="zone-top">
              <span class="zone-name">\u2600 Photosynthetic Surface</span>
              <span class="zone-watt" id="val-surface">60 W/m\xB2</span>
            </div>
            <div class="slider-row">
              <button class="step-btn" id="minus-surface" aria-label="Decrease Surface Wattage">\u2212</button>
              <input type="range" class="watt-slider" id="slider-surface" min="0" max="400" step="5" value="60" />
              <button class="step-btn" id="plus-surface" aria-label="Increase Surface Wattage">+</button>
            </div>
            <div class="zone-bottom">
              <span class="tier-pill" id="tier-surface">Moss & Shrubs</span>
              <button class="term-link" data-term="photosynthesis">Photosynthesis?</button>
            </div>
          </div>

          <!-- Radiolytic Ice Crust -->
          <div class="zone-card ice interactive" id="zone-card-ice">
            <div class="zone-top">
              <span class="zone-name">\u2744 Radiolytic Ice Crust</span>
              <span class="zone-watt" id="val-ice">0 mW/m\xB2</span>
            </div>
            <div class="slider-row">
              <button class="step-btn" id="minus-ice" aria-label="Decrease Ice Wattage">\u2212</button>
              <input type="range" class="watt-slider" id="slider-ice" min="0" max="200" step="5" value="0" />
              <button class="step-btn" id="plus-ice" aria-label="Increase Ice Wattage">+</button>
            </div>
            <div class="zone-bottom">
              <span class="tier-pill dormant" id="tier-ice">Locked on this World</span>
              <button class="term-link" data-term="radiolysis">Radiolysis?</button>
            </div>
          </div>

          <!-- Tidal-Vent Seafloor -->
          <div class="zone-card vents interactive" id="zone-card-vents">
            <div class="zone-top">
              <span class="zone-name">\u{1F30B} Tidal-Vent Seafloor</span>
              <span class="zone-watt" id="val-vents">0.25 W/m\xB2</span>
            </div>
            <div class="slider-row">
              <button class="step-btn" id="minus-vents" aria-label="Decrease Vent Wattage">\u2212</button>
              <input type="range" class="watt-slider" id="slider-vents" min="0" max="200" step="5" value="25" />
              <button class="step-btn" id="plus-vents" aria-label="Increase Vent Wattage">+</button>
            </div>
            <div class="zone-bottom">
              <span class="tier-pill" id="tier-vents">Microbial Mats</span>
              <button class="term-link" data-term="chemosynthesis">Chemosynthesis?</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Shared Modal Backdrop (Tutorial / Concept Popups / Glossary / Worlds / Complete) -->
      <div class="modal-backdrop hidden" id="modal-backdrop">
        <div class="modal-card" id="modal-card"></div>
      </div>
    `;
      this.titleOverlay = this.q("#title-overlay");
      this.gameplayHud = this.q("#gameplay-hud");
      this.tutorialCoach = this.q("#tutorial-coach");
      this.modalBackdrop = this.q("#modal-backdrop");
      this.modalCard = this.q("#modal-card");
      this.worldBtnLabel = this.q("#world-btn-label");
      this.biosphereBadge = this.q("#biosphere-badge");
      this.scoreReadout = this.q("#score-readout");
      this.muteBtn = this.q("#btn-mute");
      this.fulcrumBeam = this.root.querySelector("#fulcrum-beam");
      this.fulcrumRatioPill = this.q("#fulcrum-ratio-pill");
      this.fulcrumSunVal = this.q("#fulcrum-sun-val");
      this.fulcrumSubVal = this.q("#fulcrum-sub-val");
      this.thermalCard = this.q("#thermal-card");
      this.thermalPct = this.q("#thermal-pct");
      this.thermalFill = this.q("#thermal-fill");
      this.thermalMsg = this.q("#thermal-msg");
      this.goalList = this.q("#goal-list");
      this.labActionsWrap = this.q("#lab-actions-wrap");
      this.surfaceCard = this.q("#zone-card-surface");
      this.surfaceVal = this.q("#val-surface");
      this.surfaceSlider = this.q("#slider-surface");
      this.surfaceTierEl = this.q("#tier-surface");
      this.surfaceMinus = this.q("#minus-surface");
      this.surfacePlus = this.q("#plus-surface");
      this.iceCard = this.q("#zone-card-ice");
      this.iceVal = this.q("#val-ice");
      this.iceSlider = this.q("#slider-ice");
      this.iceTierEl = this.q("#tier-ice");
      this.iceMinus = this.q("#minus-ice");
      this.icePlus = this.q("#plus-ice");
      this.ventsCard = this.q("#zone-card-vents");
      this.ventsVal = this.q("#val-vents");
      this.ventsSlider = this.q("#slider-vents");
      this.ventsTierEl = this.q("#tier-vents");
      this.ventsMinus = this.q("#minus-vents");
      this.ventsPlus = this.q("#plus-vents");
      this.bindDomEvents();
    }
    q(selector) {
      return this.root.querySelector(selector);
    }
    bindDomEvents() {
      const startBtn = this.q("#btn-start-game");
      startBtn.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playClick();
        this.titleOverlay.classList.add("hidden");
        this.gameplayHud.style.display = "flex";
        this.model.startGame();
        this.startTutorial();
      });
      this.q("#btn-worlds").addEventListener("click", () => {
        this.sound.playClick();
        this.openWorldsModal();
      });
      this.q("#btn-glossary").addEventListener("click", () => {
        this.sound.playClick();
        this.openGlossaryModal(null);
      });
      this.q("#btn-tutorial").addEventListener("click", () => {
        this.sound.playClick();
        this.startTutorial();
      });
      this.muteBtn.addEventListener("click", () => {
        const muted = this.sound.toggleMute();
        this.muteBtn.textContent = muted ? "Sound: Off" : "Sound: On";
      });
      this.root.querySelectorAll("[data-term]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.sound.playClick();
          const termId = btn.dataset.term || null;
          this.openGlossaryModal(termId);
        });
      });
      this.surfaceSlider.addEventListener("input", () => {
        this.sound.playTick();
        this.model.setZoneWattage("surface", Number(this.surfaceSlider.value));
      });
      this.surfaceMinus.addEventListener("click", () => {
        this.sound.playTick();
        this.model.setZoneWattage("surface", this.model.state.surfaceW - 20);
      });
      this.surfacePlus.addEventListener("click", () => {
        this.sound.playTick();
        this.model.setZoneWattage("surface", this.model.state.surfaceW + 20);
      });
      this.iceSlider.addEventListener("input", () => {
        this.sound.playTick();
        this.model.setZoneWattage("ice", Number(this.iceSlider.value) / 1e3);
      });
      this.iceMinus.addEventListener("click", () => {
        this.sound.playTick();
        this.model.setZoneWattage("ice", this.model.state.iceW - 0.02);
      });
      this.icePlus.addEventListener("click", () => {
        this.sound.playTick();
        this.model.setZoneWattage("ice", this.model.state.iceW + 0.02);
      });
      this.ventsSlider.addEventListener("input", () => {
        this.sound.playTick();
        this.model.setZoneWattage("vents", Number(this.ventsSlider.value) / 100);
      });
      this.ventsMinus.addEventListener("click", () => {
        this.sound.playTick();
        this.model.setZoneWattage("vents", this.model.state.ventsW - 0.1);
      });
      this.ventsPlus.addEventListener("click", () => {
        this.sound.playTick();
        this.model.setZoneWattage("vents", this.model.state.ventsW + 0.1);
      });
      const clearHighlight = () => this.model.setActiveZone(null);
      this.surfaceSlider.addEventListener("change", clearHighlight);
      this.iceSlider.addEventListener("change", clearHighlight);
      this.ventsSlider.addEventListener("change", clearHighlight);
    }
    bindModelEvents() {
      this.model.on("stateChanged", (state) => {
        this.renderState(state);
      });
      this.model.on("thermalAlertTriggered", () => {
        this.sound.playAlert();
        this.triggerConceptPopupOnce("thermal_alert");
      });
      this.model.on("forestMilestone", () => {
        this.sound.playChime();
        this.triggerConceptPopupOnce("trophic_forest");
      });
      this.model.on("worldChanged", (mission) => {
        this.sound.playChime();
        if (mission.introPopupId) {
          this.triggerConceptPopupOnce(mission.introPopupId);
        }
      });
      this.model.on("missionCompleted", (mission) => {
        this.sound.playComplete();
        this.completedMissionData = mission;
        this.openCompleteModal(mission);
      });
    }
    renderState(state) {
      const m = this.model.currentMission;
      this.worldBtnLabel.textContent = m.name;
      this.biosphereBadge.textContent = state.biosphereLabel;
      this.scoreReadout.textContent = `${state.score} PTS`;
      this.muteBtn.textContent = this.sound.isMuted() ? "Sound: Off" : "Sound: On";
      this.fulcrumBeam.setAttribute("transform", `rotate(${state.fulcrumAngleDeg.toFixed(1)} 110 44)`);
      this.fulcrumSunVal.textContent = `${state.surfaceW} W`;
      this.fulcrumSubVal.textContent = state.subsurfaceW < 0.1 ? `${Math.round(state.subsurfaceW * 1e3)} mW` : `${state.subsurfaceW.toFixed(2)} W`;
      if (state.surfaceW <= 0) {
        this.fulcrumRatioPill.textContent = "Subsurface Only \u2014 0 W Starlight";
        this.fulcrumRatioPill.classList.add("subsurface");
      } else if (state.subsurfaceW <= 1e-3) {
        this.fulcrumRatioPill.textContent = "100% Surface Starlight Power";
        this.fulcrumRatioPill.classList.remove("subsurface");
      } else if (state.powerRatio >= 1) {
        const rounded = state.powerRatio >= 100 ? Math.round(state.powerRatio).toLocaleString() : state.powerRatio.toFixed(1);
        this.fulcrumRatioPill.textContent = `${rounded}\xD7 More Surface Power!`;
        this.fulcrumRatioPill.classList.remove("subsurface");
      } else {
        const inv = (1 / Math.max(1e-3, state.powerRatio)).toFixed(1);
        this.fulcrumRatioPill.textContent = `${inv}\xD7 More Subsurface Power`;
        this.fulcrumRatioPill.classList.add("subsurface");
      }
      const stab = Math.round(state.thermalStability);
      this.thermalPct.textContent = `${stab}%`;
      this.thermalFill.style.width = `${Math.max(4, Math.min(100, stab))}%`;
      this.thermalMsg.textContent = state.thermalMessage;
      this.thermalCard.classList.remove("warning", "critical");
      if (state.thermalStatus === "critical") {
        this.thermalCard.classList.add("critical");
        this.thermalPct.style.color = "#ff5454";
        this.thermalFill.style.background = "linear-gradient(90deg, #ff3b3b, #ff8a4c)";
      } else if (state.thermalStatus === "warning") {
        this.thermalCard.classList.add("warning");
        this.thermalPct.style.color = "#ffad42";
        this.thermalFill.style.background = "linear-gradient(90deg, #ff9933, #ffd54f)";
      } else {
        this.thermalPct.style.color = "#4de09d";
        this.thermalFill.style.background = "linear-gradient(90deg, #3de09a, #5be8ff)";
      }
      this.goalList.innerHTML = m.goals.map((g) => {
        const done = g.check(state);
        return `
          <li class="goal-item ${done ? "done" : ""}">
            <span class="goal-check">${done ? "\u2713" : ""}</span>
            <span>${g.label}</span>
          </li>
        `;
      }).join("");
      if (m.isLab && m.presets) {
        this.labActionsWrap.style.display = "block";
        if (!this.labActionsWrap.dataset.built) {
          this.labActionsWrap.dataset.built = "1";
          this.labActionsWrap.innerHTML = `
          <div class="lab-bar">
            ${m.presets.map((p) => `<button class="lab-chip" data-preset="${p.id}">${p.label}</button>`).join("")}
          </div>
          <button class="btn-primary" id="btn-publish-report" style="width:100%; margin-top:8px; padding:9px 12px; font-size:14px; min-height:40px;">
            Publish Biosphere Report
          </button>
        `;
          this.labActionsWrap.querySelectorAll("[data-preset]").forEach((btn) => {
            btn.addEventListener("click", () => {
              this.sound.playClick();
              this.model.applyLabPreset(btn.dataset.preset || "");
            });
          });
          this.labActionsWrap.querySelector("#btn-publish-report")?.addEventListener("click", () => {
            this.sound.playChime();
            this.model.publishLabReport();
          });
        }
      } else {
        this.labActionsWrap.style.display = "none";
        delete this.labActionsWrap.dataset.built;
      }
      this.surfaceCard.classList.toggle("locked", !m.surfaceUnlocked);
      this.surfaceSlider.max = String(Math.max(1, m.maxSurfaceW));
      this.surfaceSlider.value = String(state.surfaceW);
      this.surfaceSlider.disabled = !m.surfaceUnlocked;
      this.surfaceMinus.disabled = !m.surfaceUnlocked;
      this.surfacePlus.disabled = !m.surfaceUnlocked;
      this.surfaceVal.textContent = m.surfaceUnlocked ? `${state.surfaceW} W/m\xB2` : "0 W (Blocked)";
      this.surfaceTierEl.textContent = m.surfaceUnlocked ? state.surfaceTierLabel : "Ice Blocks Starlight";
      this.surfaceTierEl.classList.toggle("dormant", !m.surfaceUnlocked || state.surfaceTier === 0);
      this.iceCard.classList.toggle("locked", !m.iceUnlocked);
      this.iceSlider.max = String(Math.max(10, Math.round(m.maxIceW * 1e3)));
      this.iceSlider.value = String(Math.round(state.iceW * 1e3));
      this.iceSlider.disabled = !m.iceUnlocked;
      this.iceMinus.disabled = !m.iceUnlocked;
      this.icePlus.disabled = !m.iceUnlocked;
      this.iceVal.textContent = m.iceUnlocked ? `${Math.round(state.iceW * 1e3)} mW/m\xB2` : "Locked";
      this.iceTierEl.textContent = m.iceUnlocked ? state.iceTierLabel : "Unlocks on Europa";
      this.iceTierEl.classList.toggle("dormant", !m.iceUnlocked || state.iceTier === 0);
      this.ventsCard.classList.toggle("locked", !m.ventsUnlocked);
      this.ventsSlider.max = String(Math.max(10, Math.round(m.maxVentsW * 100)));
      this.ventsSlider.value = String(Math.round(state.ventsW * 100));
      this.ventsSlider.disabled = !m.ventsUnlocked;
      this.ventsMinus.disabled = !m.ventsUnlocked;
      this.ventsPlus.disabled = !m.ventsUnlocked;
      this.ventsVal.textContent = `${state.ventsW.toFixed(2)} W/m\xB2`;
      this.ventsTierEl.textContent = state.ventsTierLabel;
      this.ventsTierEl.classList.toggle("dormant", state.ventsTier === 0);
    }
    startTutorial() {
      this.tutorialActive = true;
      this.tutorialIndex = 0;
      this.activeModal = "tutorial";
      this.modalBackdrop.classList.add("hidden");
      if (this.model.state.screen === "playing") {
        this.gameplayHud.style.display = "flex";
      }
      this.renderTutorialModal();
    }
    renderTutorialModal() {
      const step = TUTORIAL_STEPS[this.tutorialIndex];
      if (!step) {
        this.closeModal();
        return;
      }
      if (step.highlightZone === "surface" || step.highlightZone === "ice" || step.highlightZone === "vents") {
        this.model.setActiveZone(step.highlightZone);
      } else {
        this.model.setActiveZone(null);
      }
      const isLast = this.tutorialIndex === TUTORIAL_STEPS.length - 1;
      const dots = TUTORIAL_STEPS.map(
        (_, idx) => `<span class="step-dot ${idx === this.tutorialIndex ? "active" : ""}"></span>`
      ).join("");
      this.tutorialCoach.innerHTML = `
      <div class="modal-badge">${step.badge}</div>
      <h2 class="coach-title">${step.title}</h2>
      <p class="coach-body">${step.body}</p>
      <div class="coach-tip">${step.tip}</div>
      <div class="modal-actions">
        <div class="step-dots">${dots}</div>
        <div style="display:flex; gap:8px;">
          <button class="btn-secondary" id="tut-skip" style="min-height:36px; padding:6px 12px;">Skip</button>
          <button class="btn-primary" id="tut-next" style="padding:7px 16px; font-size:14px; min-height:36px;">
            ${isLast ? "Got It!" : "Next \u2192"}
          </button>
        </div>
      </div>
    `;
      this.tutorialCoach.classList.remove("hidden");
      this.tutorialCoach.querySelector("#tut-skip")?.addEventListener("click", () => {
        this.sound.playClick();
        this.closeModal();
      });
      this.tutorialCoach.querySelector("#tut-next")?.addEventListener("click", () => {
        this.sound.playClick();
        if (isLast) {
          this.closeModal();
        } else {
          this.tutorialIndex++;
          this.renderTutorialModal();
        }
      });
    }
    showFullModal() {
      this.tutorialActive = false;
      this.tutorialCoach.classList.add("hidden");
      this.gameplayHud.style.display = "none";
      this.modalBackdrop.classList.remove("hidden");
    }
    triggerConceptPopupOnce(popupId) {
      if (this.seenPopups.has(popupId)) return;
      const popup = CONCEPT_POPUPS[popupId];
      if (!popup) return;
      if (this.activeModal === "tutorial" || this.activeModal === "complete") return;
      this.seenPopups.add(popupId);
      this.activeConcept = popup;
      this.activeModal = "concept";
      this.modalCard.innerHTML = `
      <div class="modal-badge">${popup.badge}</div>
      <h2 class="modal-title">${popup.title}</h2>
      <p class="modal-body">${popup.body}</p>
      <div class="modal-tip">${popup.tip}</div>
      <div class="modal-actions" style="justify-content:flex-end;">
        <button class="btn-primary" id="concept-ok" style="padding:10px 22px; font-size:15px; min-height:42px;">Got It!</button>
      </div>
    `;
      this.showFullModal();
      this.modalCard.querySelector("#concept-ok")?.addEventListener("click", () => {
        this.sound.playClick();
        this.closeModal();
      });
    }
    openGlossaryModal(focusTermId) {
      this.activeModal = "glossary";
      this.focusedGlossaryId = focusTermId;
      const entries = Object.values(GLOSSARY);
      entries.sort((a, b) => a.id === focusTermId ? -1 : b.id === focusTermId ? 1 : 0);
      this.modalCard.innerHTML = `
      <div class="modal-badge">K-12 Astrobiology Glossary</div>
      <h2 class="modal-title">Plain-Language Science Guide</h2>
      <div class="glossary-grid">
        ${entries.map(
        (e) => `
          <div class="glossary-entry" style="${e.id === focusTermId ? "border-color:#ffcc5c; background:rgba(255,204,92,0.1);" : ""}">
            <div class="glossary-term">${e.term}</div>
            <div class="glossary-def">${e.plainDefinition}</div>
            <div class="glossary-analogy">\u{1F4A1} ${e.analogy}</div>
          </div>
        `
      ).join("")}
      </div>
      <div class="modal-actions" style="justify-content:flex-end;">
        <button class="btn-primary" id="glossary-close" style="padding:9px 22px; font-size:15px; min-height:42px;">Back to Model</button>
      </div>
    `;
      this.showFullModal();
      this.modalCard.querySelector("#glossary-close")?.addEventListener("click", () => {
        this.sound.playClick();
        this.closeModal();
      });
    }
    openWorldsModal() {
      this.activeModal = "worlds";
      const currentIdx = this.model.state.missionIndex;
      const completed = this.model.state.completedMissions;
      this.modalCard.innerHTML = `
      <div class="modal-badge">Alien World Scenarios</div>
      <h2 class="modal-title">Choose a World to Model</h2>
      <div class="world-select-grid">
        ${MISSIONS.map((m) => {
        const isDone = completed.includes(m.id);
        return `
            <button class="world-option ${m.index === currentIdx ? "active" : ""}" data-world-idx="${m.index}">
              <div class="world-option-title">
                ${m.index + 1}. ${m.name} \u2014 ${m.subtitle} ${isDone ? "\u2713" : ""}
              </div>
              <div class="world-option-desc">${m.description}</div>
            </button>
          `;
      }).join("")}
      </div>
      <div class="modal-actions" style="justify-content:flex-end;">
        <button class="btn-secondary" id="worlds-close">Close</button>
      </div>
    `;
      this.showFullModal();
      this.modalCard.querySelectorAll("[data-world-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.worldIdx);
          this.closeModal();
          this.model.selectMission(idx);
        });
      });
      this.modalCard.querySelector("#worlds-close")?.addEventListener("click", () => {
        this.sound.playClick();
        this.closeModal();
      });
    }
    openCompleteModal(mission) {
      this.activeModal = "complete";
      const hasNext = mission.index < MISSIONS.length - 1;
      const nextWorld = hasNext ? MISSIONS[mission.index + 1] : null;
      this.modalCard.innerHTML = `
      <div class="modal-badge">Mission Complete \u2022 +250 PTS</div>
      <h2 class="modal-title">${mission.name} Modeled!</h2>
      <p class="modal-body">${mission.completionTakeaway}</p>
      <div class="modal-tip">\u{1F30D} <strong>Real-World Connection:</strong> ${mission.realWorldLink}</div>
      <div class="modal-actions">
        <button class="btn-secondary" id="complete-stay">Keep Exploring</button>
        ${nextWorld ? `<button class="btn-primary" id="complete-next" style="padding:10px 20px; font-size:15px; min-height:42px;">Next: ${nextWorld.name} \u2192</button>` : `<button class="btn-primary" id="complete-replay" style="padding:10px 20px; font-size:15px; min-height:42px;">Replay From World 1</button>`}
      </div>
    `;
      this.showFullModal();
      this.modalCard.querySelector("#complete-stay")?.addEventListener("click", () => {
        this.sound.playClick();
        this.closeModal();
      });
      this.modalCard.querySelector("#complete-next")?.addEventListener("click", () => {
        this.sound.playClick();
        this.closeModal();
        if (nextWorld) this.model.selectMission(nextWorld.index);
      });
      this.modalCard.querySelector("#complete-replay")?.addEventListener("click", () => {
        this.sound.playClick();
        this.closeModal();
        this.model.selectMission(0);
      });
    }
    closeModal() {
      this.tutorialActive = false;
      this.activeModal = "none";
      this.activeConcept = null;
      this.focusedGlossaryId = null;
      this.model.setActiveZone(null);
      this.tutorialCoach.classList.add("hidden");
      this.modalBackdrop.classList.add("hidden");
      if (this.model.state.screen === "playing") {
        this.gameplayHud.style.display = "flex";
      }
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
    const model = new EnergeticsModel();
    const sound = new SoundManager();
    void sound.preload();
    const hudRoot = document.getElementById("hud-root");
    const hud = new HudController(hudRoot, model, sound);
    const cutawayScene = new CutawayScene();
    cutawayScene.setModel(model);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#071222",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [cutawayScene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    window.game = {
      get state() {
        const s = model.state;
        return {
          screen: s.screen,
          score: s.score,
          lives: Math.max(0, Math.round(s.thermalStability)),
          player: {
            missionId: s.missionId,
            surfaceW: s.surfaceW,
            ventsW: s.ventsW,
            iceW: s.iceW,
            thermalStability: s.thermalStability,
            biosphereLabel: s.biosphereLabel
          },
          missionComplete: s.missionComplete,
          goalsCompleted: s.goalsCompleted,
          goalsTotal: s.goalsTotal,
          tutorialActive: hud.tutorialActive
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 30)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          cutawayScene.stepSimulation(dt);
        }
      },
      pause() {
        cutawayScene.setPaused(true);
      },
      resume() {
        cutawayScene.setPaused(false);
      },
      setZoneWattage(zone, watts) {
        model.setZoneWattage(zone, watts);
      },
      selectMission(index) {
        model.selectMission(index);
      },
      dismissModal() {
        hud.closeModal();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXlETEIyUC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvL1NvdW5kTWFuYWdlci50cyIsICIuLi9zcmMvc2NlbmVzL0N1dGF3YXlTY2VuZS50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9kYXRhL2FzdHJvYmlvbG9neS50cyIsICIuLi9zcmMvc2ltL0VuZXJnZXRpY3NNb2RlbC50cyIsICIuLi9zcmMvdWkvSHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgU291bmRNYW5hZ2VyIH0gZnJvbSAnLi9hdWRpby9Tb3VuZE1hbmFnZXInO1xuaW1wb3J0IHsgQ3V0YXdheVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQ3V0YXdheVNjZW5lJztcbmltcG9ydCB7IEVuZXJnZXRpY3NNb2RlbCB9IGZyb20gJy4vc2ltL0VuZXJnZXRpY3NNb2RlbCc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi91aS9IdWRDb250cm9sbGVyJztcbmltcG9ydCB7IFpvbmVJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIGV2ZW4gaWYgZm9udHMgY2hlY2sgcmVqZWN0c1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IG1vZGVsID0gbmV3IEVuZXJnZXRpY3NNb2RlbCgpO1xuICBjb25zdCBzb3VuZCA9IG5ldyBTb3VuZE1hbmFnZXIoKTtcbiAgdm9pZCBzb3VuZC5wcmVsb2FkKCk7XG5cbiAgY29uc3QgaHVkUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcm9vdCcpIGFzIEhUTUxFbGVtZW50O1xuICBjb25zdCBodWQgPSBuZXcgSHVkQ29udHJvbGxlcihodWRSb290LCBtb2RlbCwgc291bmQpO1xuXG4gIGNvbnN0IGN1dGF3YXlTY2VuZSA9IG5ldyBDdXRhd2F5U2NlbmUoKTtcbiAgY3V0YXdheVNjZW5lLnNldE1vZGVsKG1vZGVsKTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzA3MTIyMicsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUidcbiAgICB9LFxuICAgIHNjZW5lOiBbY3V0YXdheVNjZW5lXVxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgJiBpbnNwZWN0aW9uXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIGNvbnN0IHMgPSBtb2RlbC5zdGF0ZTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHNjcmVlbjogcy5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiBzLnNjb3JlLFxuICAgICAgICBsaXZlczogTWF0aC5tYXgoMCwgTWF0aC5yb3VuZChzLnRoZXJtYWxTdGFiaWxpdHkpKSxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgbWlzc2lvbklkOiBzLm1pc3Npb25JZCxcbiAgICAgICAgICBzdXJmYWNlVzogcy5zdXJmYWNlVyxcbiAgICAgICAgICB2ZW50c1c6IHMudmVudHNXLFxuICAgICAgICAgIGljZVc6IHMuaWNlVyxcbiAgICAgICAgICB0aGVybWFsU3RhYmlsaXR5OiBzLnRoZXJtYWxTdGFiaWxpdHksXG4gICAgICAgICAgYmlvc3BoZXJlTGFiZWw6IHMuYmlvc3BoZXJlTGFiZWxcbiAgICAgICAgfSxcbiAgICAgICAgbWlzc2lvbkNvbXBsZXRlOiBzLm1pc3Npb25Db21wbGV0ZSxcbiAgICAgICAgZ29hbHNDb21wbGV0ZWQ6IHMuZ29hbHNDb21wbGV0ZWQsXG4gICAgICAgIGdvYWxzVG90YWw6IHMuZ29hbHNUb3RhbCxcbiAgICAgICAgdHV0b3JpYWxBY3RpdmU6IGh1ZC50dXRvcmlhbEFjdGl2ZVxuICAgICAgfTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAoMSAvIDMwKSkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgY3V0YXdheVNjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgY3V0YXdheVNjZW5lLnNldFBhdXNlZCh0cnVlKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGN1dGF3YXlTY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0sXG4gICAgc2V0Wm9uZVdhdHRhZ2Uoem9uZTogWm9uZUlkLCB3YXR0czogbnVtYmVyKSB7XG4gICAgICBtb2RlbC5zZXRab25lV2F0dGFnZSh6b25lLCB3YXR0cyk7XG4gICAgfSxcbiAgICBzZWxlY3RNaXNzaW9uKGluZGV4OiBudW1iZXIpIHtcbiAgICAgIG1vZGVsLnNlbGVjdE1pc3Npb24oaW5kZXgpO1xuICAgIH0sXG4gICAgZGlzbWlzc01vZGFsKCkge1xuICAgICAgaHVkLmNsb3NlTW9kYWwoKTtcbiAgICB9XG4gIH07XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIFNvdW5kTWFuYWdlciB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnc3RhcmxpZ2h0X3NlYWZsb29yX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogMzVcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9hc3Ryb2Jpb2xvZ3kubXAzJyxcbiAgICAgIHRpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X3RpY2sud2F2JyxcbiAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICAgICAgY2hpbWU6ICdhc3NldHMvYXVkaW8vc2Z4X2NoaW1lLndhdicsXG4gICAgICBhbGVydDogJ2Fzc2V0cy9hdWRpby9zZnhfYWxlcnQud2F2JyxcbiAgICAgIGNvbXBsZXRlOiAnYXNzZXRzL2F1ZGlvL3NmeF9jb21wbGV0ZS53YXYnXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5VGljaygpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3RpY2snLCB7IHZvbHVtZTogMC40Miwgaml0dGVyOiAwLjA4LCBtaW5HYXBNczogNDAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC41NSwgaml0dGVyOiAwLjA1LCBtaW5HYXBNczogNTAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNoaW1lKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2hpbWUnLCB7IHZvbHVtZTogMC42NSwgbWluR2FwTXM6IDEyMCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5QWxlcnQoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdhbGVydCcsIHsgdm9sdW1lOiAwLjY1LCBtaW5HYXBNczogNDUwIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlDb21wbGV0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NvbXBsZXRlJywgeyB2b2x1bWU6IDAuNzIsIG1pbkdhcE1zOiAyNTAgfSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBFbmVyZ2V0aWNzTW9kZWwgfSBmcm9tICcuLi9zaW0vRW5lcmdldGljc01vZGVsJztcbmltcG9ydCB7IFNpbXVsYXRpb25TdGF0ZSB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIEJ1YmJsZVBhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgdmVudEluZGV4OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTcGFya1BhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgQ3V0YXdheVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBtb2RlbCE6IEVuZXJnZXRpY3NNb2RlbDtcbiAgcHJpdmF0ZSBiZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcblxuICAvLyBEeW5hbWljIG92ZXJsYXkgZ3JhcGhpY3MgKHN1bmxpZ2h0IHJheXMsIGRhcmsgaWNlIHR3aWxpZ2h0LCBidWJibGVzLCByYWRpb2x5dGljIHNwYXJrcywgem9uZSBnbG93KVxuICBwcml2YXRlIGF0bW9zcGhlcmVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgLy8gTGl2aW5nIGVjb3N5c3RlbSBzcHJpdGVzXG4gIHByaXZhdGUgZm9yZXN0VHJlZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgc3VyZmFjZUdyYXplcnM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgaWNlTWljcm9iZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgdmVudHM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgdHViZVdvcm1zOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIGNyYXdsZXJzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuXG4gIHByaXZhdGUgYnViYmxlczogQnViYmxlUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHNwYXJrczogU3BhcmtQYXJ0aWNsZVtdID0gW107XG5cbiAgcHJpdmF0ZSBzaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBpc1BhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHJlYWR5Q2FsbGJhY2s/OiAoKSA9PiB2b2lkO1xuXG4gIC8vIExheW91dCBhbmNob3JzIHJlY2FsY3VsYXRlZCBvbiByZXNpemVcbiAgcHJpdmF0ZSB2aWV3VyA9IDEyODA7XG4gIHByaXZhdGUgdmlld0ggPSA3MjA7XG4gIHByaXZhdGUgc3VyZmFjZVkgPSAyMzA7XG4gIHByaXZhdGUgaWNlTWlkWSA9IDM1MDtcbiAgcHJpdmF0ZSBzZWFmbG9vclkgPSA2MjA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ0N1dGF3YXlTY2VuZScpO1xuICB9XG5cbiAgcHVibGljIHNldE1vZGVsKG1vZGVsOiBFbmVyZ2V0aWNzTW9kZWwsIG9uUmVhZHk/OiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgdGhpcy5tb2RlbCA9IG1vZGVsO1xuICAgIHRoaXMucmVhZHlDYWxsYmFjayA9IG9uUmVhZHk7XG4gIH1cblxuICBwdWJsaWMgc2V0UGF1c2VkKHBhdXNlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuaXNQYXVzZWQgPSBwYXVzZWQ7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Jpb21lX2N1dGF3YXknLCAnYXNzZXRzL2JhY2tncm91bmRzL2Jpb21lX2N1dGF3YXkucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdhbGllbl9mb3Jlc3QnLCAnYXNzZXRzL3Nwcml0ZXMvYWxpZW5fZm9yZXN0X2Nhbm9weS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N1cmZhY2VfZ3JhemVyJywgJ2Fzc2V0cy9zcHJpdGVzL3N1cmZhY2VfZ3JhemVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaWNlX21pY3JvYmVzJywgJ2Fzc2V0cy9zcHJpdGVzL2ljZV9taWNyb2Jlcy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2h5ZHJvdGhlcm1hbF92ZW50JywgJ2Fzc2V0cy9zcHJpdGVzL2h5ZHJvdGhlcm1hbF92ZW50LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndHViZV93b3JtX2NsdXN0ZXInLCAnYXNzZXRzL3Nwcml0ZXMvdHViZV93b3JtX2NsdXN0ZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkZWVwX3NlYV9jcmF3bGVyJywgJ2Fzc2V0cy9zcHJpdGVzL2RlZXBfc2VhX2NyYXdsZXIucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc2ltVGltZSA9IDA7XG4gICAgdGhpcy5idWJibGVzID0gW107XG4gICAgdGhpcy5zcGFya3MgPSBbXTtcbiAgICB0aGlzLmZvcmVzdFRyZWVzID0gW107XG4gICAgdGhpcy5zdXJmYWNlR3JhemVycyA9IFtdO1xuICAgIHRoaXMuaWNlTWljcm9iZXMgPSBbXTtcbiAgICB0aGlzLnZlbnRzID0gW107XG4gICAgdGhpcy50dWJlV29ybXMgPSBbXTtcbiAgICB0aGlzLmNyYXdsZXJzID0gW107XG5cbiAgICAvLyBGdWxsLWJsZWVkIGR1YWwtYmlvbWUgY3V0YXdheSBiYWNrZ3JvdW5kXG4gICAgdGhpcy5iZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdiaW9tZV9jdXRhd2F5Jykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIEF0bW9zcGhlcmUgb3ZlcmxheSAoc3VubGlnaHQgcmF5cyAvIG5pZ2h0IGRpbSBmb3IgaWN5IG1vb25zIC8gem9uZSBoaWdobGlnaHQpXG4gICAgdGhpcy5hdG1vc3BoZXJlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcblxuICAgIC8vIFN1cmZhY2UgYWxpZW4gZm9yZXN0IHRyZWVzICg1IHNsb3RzIGFjcm9zcyB0aGUgc3VubGl0IGhpbGxzaWRlKVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNTsgaSsrKSB7XG4gICAgICBjb25zdCB0cmVlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2FsaWVuX2ZvcmVzdCcpLnNldE9yaWdpbigwLjUsIDAuODUpLnNldERlcHRoKDUpO1xuICAgICAgdHJlZS5zZXRBbHBoYSgwKTtcbiAgICAgIHRoaXMuZm9yZXN0VHJlZXMucHVzaCh0cmVlKTtcbiAgICB9XG5cbiAgICAvLyBTdXJmYWNlIHN1bmxpdCBncmF6ZXJzICgyIGNyZWF0dXJlcyBnbGlkaW5nL3dhbGtpbmcgaW4gdGhlIHN1bmxpdCBncm92ZSlcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI7IGkrKykge1xuICAgICAgY29uc3QgZ3JhemVyID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3N1cmZhY2VfZ3JhemVyJykuc2V0T3JpZ2luKDAuNSwgMC44OCkuc2V0RGVwdGgoNik7XG4gICAgICBncmF6ZXIuc2V0QWxwaGEoMCk7XG4gICAgICB0aGlzLnN1cmZhY2VHcmF6ZXJzLnB1c2goZ3JhemVyKTtcbiAgICB9XG5cbiAgICAvLyBSYWRpb2x5dGljIGljZSBtaWNyb2JlcyBlbWJlZGRlZCBpbnNpZGUgdGhlIG1pZGRsZSBjcnlzdGFsbGluZSBpY2UgY3J1c3RcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgY29uc3QgbWljcm9iZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdpY2VfbWljcm9iZXMnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDUpO1xuICAgICAgbWljcm9iZS5zZXRBbHBoYSgwKTtcbiAgICAgIHRoaXMuaWNlTWljcm9iZXMucHVzaChtaWNyb2JlKTtcbiAgICB9XG5cbiAgICAvLyBIeWRyb3RoZXJtYWwgdmVudCBjaGltbmV5cyBvbiB0aGUgZGVlcCBzZWFmbG9vciAoMyBjaGltbmV5cylcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgdmVudCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdoeWRyb3RoZXJtYWxfdmVudCcpLnNldE9yaWdpbigwLjUsIDAuOTIpLnNldERlcHRoKDUpO1xuICAgICAgdGhpcy52ZW50cy5wdXNoKHZlbnQpO1xuICAgIH1cblxuICAgIC8vIENoZW1vc3ludGhldGljIHR1YmUtd29ybSBjbHVzdGVycyBhcm91bmQgdGhlIHZlbnRzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICAgIGNvbnN0IHdvcm0gPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAndHViZV93b3JtX2NsdXN0ZXInKS5zZXRPcmlnaW4oMC41LCAwLjkpLnNldERlcHRoKDYpO1xuICAgICAgd29ybS5zZXRBbHBoYSgwKTtcbiAgICAgIHRoaXMudHViZVdvcm1zLnB1c2god29ybSk7XG4gICAgfVxuXG4gICAgLy8gRGVlcC1zZWEgY3Jhd2xlcnMgcGF0cm9sbGluZyB0aGUgYWJ5c3NhbCBzZWFmbG9vclxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCBjcmF3bGVyID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2RlZXBfc2VhX2NyYXdsZXInKS5zZXRPcmlnaW4oMC41LCAwLjg1KS5zZXREZXB0aCg3KTtcbiAgICAgIGNyYXdsZXIuc2V0QWxwaGEoMCk7XG4gICAgICB0aGlzLmNyYXdsZXJzLnB1c2goY3Jhd2xlcik7XG4gICAgfVxuXG4gICAgLy8gUGFydGljbGVzICYgVkZYIGxheWVyICh2ZW50IHBsdW1lcywgcmFkaW9seXRpYyBzcGFya2xlcywgdGhlcm1hbCBnbG93KVxuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDgpO1xuXG4gICAgLy8gSW5pdGlhbGl6ZSBwYXJ0aWNsZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM2OyBpKyspIHtcbiAgICAgIHRoaXMuYnViYmxlcy5wdXNoKHtcbiAgICAgICAgeDogMCxcbiAgICAgICAgeTogMCxcbiAgICAgICAgdnk6IDMwICsgTWF0aC5yYW5kb20oKSAqIDU1LFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTgsXG4gICAgICAgIHJhZGl1czogMi41ICsgTWF0aC5yYW5kb20oKSAqIDUsXG4gICAgICAgIGFscGhhOiAwLjQgKyBNYXRoLnJhbmRvbSgpICogMC40LFxuICAgICAgICBsaWZlOiBNYXRoLnJhbmRvbSgpICogMi41LFxuICAgICAgICBtYXhMaWZlOiAxLjYgKyBNYXRoLnJhbmRvbSgpICogMS44LFxuICAgICAgICB2ZW50SW5kZXg6IGkgJSAzXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI2OyBpKyspIHtcbiAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4wMixcbiAgICAgICAgdnk6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMDE1LFxuICAgICAgICByYWRpdXM6IDEuOCArIE1hdGgucmFuZG9tKCkgKiAyLjYsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDJcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMubGF5b3V0U2NlbmUodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgY29uc3Qgb25SZXNpemUgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0U2NlbmUoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBvblJlc2l6ZSk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlYWR5Q2FsbGJhY2s/LigpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRTY2VuZSh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudmlld1cgPSBNYXRoLm1heCgzMjAsIHdpZHRoKTtcbiAgICB0aGlzLnZpZXdIID0gTWF0aC5tYXgoMjQwLCBoZWlnaHQpO1xuXG4gICAgLy8gQ292ZXIgYmFja2dyb3VuZCBwcm9wb3J0aW9uYWxseVxuICAgIGNvbnN0IHNjYWxlWCA9IHRoaXMudmlld1cgLyAyMDQ4O1xuICAgIGNvbnN0IHNjYWxlWSA9IHRoaXMudmlld0ggLyAxMDI0O1xuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heChzY2FsZVgsIHNjYWxlWSk7XG4gICAgdGhpcy5iZy5zZXRQb3NpdGlvbih0aGlzLnZpZXdXICogMC41LCB0aGlzLnZpZXdIICogMC41KS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIENvbXB1dGUgdmVydGljYWwgYW5jaG9yIGxpbmVzIG1hdGNoaW5nIHRoZSAzIHN0cmF0YSBvZiBiaW9tZV9jdXRhd2F5LnBuZ1xuICAgIGNvbnN0IGRyYXduSCA9IDEwMjQgKiBiZ1NjYWxlO1xuICAgIGNvbnN0IHRvcEVkZ2UgPSB0aGlzLnZpZXdIICogMC41IC0gZHJhd25IICogMC41O1xuXG4gICAgdGhpcy5zdXJmYWNlWSA9IHRvcEVkZ2UgKyBkcmF3bkggKiAwLjMwNTtcbiAgICB0aGlzLmljZU1pZFkgPSB0b3BFZGdlICsgZHJhd25IICogMC40ODU7XG4gICAgdGhpcy5zZWFmbG9vclkgPSB0b3BFZGdlICsgZHJhd25IICogMC43NzU7XG5cbiAgICBjb25zdCBzcHJpdGVVbml0ID0gTWF0aC5taW4odGhpcy52aWV3VywgdGhpcy52aWV3SCkgLyA3MjA7XG5cbiAgICAvLyBQb3NpdGlvbiBmb3Jlc3QgdHJlZXMgb24gdGhlIHN1bmxpdCBsZWZ0LXRvLWNlbnRlciBoaWxsc2lkZVxuICAgIGNvbnN0IHRyZWVYcyA9IFswLjE0LCAwLjI1LCAwLjM2LCAwLjQ3LCAwLjU4XTtcbiAgICBjb25zdCB0cmVlWXMgPSBbMC45NiwgMS4wLCAxLjAyLCAwLjk5LCAxLjAzXTtcbiAgICBjb25zdCB0cmVlU2NhbGVzID0gWzAuMjcsIDAuMzMsIDAuMjksIDAuMjUsIDAuMjJdO1xuICAgIHRoaXMuZm9yZXN0VHJlZXMuZm9yRWFjaCgodHJlZSwgaSkgPT4ge1xuICAgICAgdHJlZS5zZXRQb3NpdGlvbih0aGlzLnZpZXdXICogdHJlZVhzW2ldLCB0aGlzLnN1cmZhY2VZICogdHJlZVlzW2ldKTtcbiAgICAgIHRyZWUuc2V0RGF0YSgnYmFzZVNjYWxlJywgdHJlZVNjYWxlc1tpXSAqIHNwcml0ZVVuaXQpO1xuICAgIH0pO1xuXG4gICAgLy8gUG9zaXRpb24gc3VyZmFjZSBncmF6ZXJzXG4gICAgY29uc3QgZ3JhemVyWHMgPSBbMC4zMCwgMC41Ml07XG4gICAgdGhpcy5zdXJmYWNlR3JhemVycy5mb3JFYWNoKChnLCBpKSA9PiB7XG4gICAgICBnLnNldFBvc2l0aW9uKHRoaXMudmlld1cgKiBncmF6ZXJYc1tpXSwgdGhpcy5zdXJmYWNlWSArIDQgKiBzcHJpdGVVbml0KTtcbiAgICAgIGcuc2V0RGF0YSgnYW5jaG9yWCcsIHRoaXMudmlld1cgKiBncmF6ZXJYc1tpXSk7XG4gICAgICBnLnNldERhdGEoJ2Jhc2VTY2FsZScsIDAuMjYgKiBzcHJpdGVVbml0KTtcbiAgICB9KTtcblxuICAgIC8vIFBvc2l0aW9uIGljZSBtaWNyb2JlcyBhbG9uZyB0aGUgdHJhbnNsdWNlbnQgY3J5c3RhbGxpbmUgaWNlIGNydXN0XG4gICAgY29uc3QgaWNlWHMgPSBbMC4yMCwgMC40MCwgMC42MiwgMC44MF07XG4gICAgdGhpcy5pY2VNaWNyb2Jlcy5mb3JFYWNoKChtLCBpKSA9PiB7XG4gICAgICBtLnNldFBvc2l0aW9uKHRoaXMudmlld1cgKiBpY2VYc1tpXSwgdGhpcy5pY2VNaWRZICsgKGkgJSAyID09PSAwID8gLTYgOiA2KSAqIHNwcml0ZVVuaXQpO1xuICAgICAgbS5zZXREYXRhKCdiYXNlU2NhbGUnLCAwLjI2ICogc3ByaXRlVW5pdCk7XG4gICAgfSk7XG5cbiAgICAvLyBQb3NpdGlvbiBoeWRyb3RoZXJtYWwgdmVudHMgb24gdGhlIHNlYWZsb29yXG4gICAgY29uc3QgdmVudFhzID0gWzAuMjQsIDAuNTAsIDAuNzZdO1xuICAgIGNvbnN0IHZlbnRTY2FsZXMgPSBbMC4zMCwgMC4zNiwgMC4yOF07XG4gICAgdGhpcy52ZW50cy5mb3JFYWNoKCh2LCBpKSA9PiB7XG4gICAgICB2LnNldFBvc2l0aW9uKHRoaXMudmlld1cgKiB2ZW50WHNbaV0sIHRoaXMuc2VhZmxvb3JZICsgMTIgKiBzcHJpdGVVbml0KTtcbiAgICAgIHYuc2V0RGF0YSgnYW5jaG9yWCcsIHRoaXMudmlld1cgKiB2ZW50WHNbaV0pO1xuICAgICAgdi5zZXREYXRhKCdhbmNob3JZJywgdGhpcy5zZWFmbG9vclkgKyAxMiAqIHNwcml0ZVVuaXQpO1xuICAgICAgdi5zZXRTY2FsZSh2ZW50U2NhbGVzW2ldICogc3ByaXRlVW5pdCk7XG4gICAgfSk7XG5cbiAgICAvLyBQb3NpdGlvbiB0dWJlIHdvcm0gY2x1c3RlcnMgYmVzaWRlIHZlbnRzXG4gICAgY29uc3Qgd29ybVhzID0gWzAuMTcsIDAuMzksIDAuNjEsIDAuODNdO1xuICAgIHRoaXMudHViZVdvcm1zLmZvckVhY2goKHcsIGkpID0+IHtcbiAgICAgIHcuc2V0UG9zaXRpb24odGhpcy52aWV3VyAqIHdvcm1Yc1tpXSwgdGhpcy5zZWFmbG9vclkgKyAxNCAqIHNwcml0ZVVuaXQpO1xuICAgICAgdy5zZXREYXRhKCdiYXNlU2NhbGUnLCAwLjMyICogc3ByaXRlVW5pdCk7XG4gICAgfSk7XG5cbiAgICAvLyBQb3NpdGlvbiBkZWVwIHNlYSBjcmF3bGVyc1xuICAgIGNvbnN0IGNyYXdsZXJYcyA9IFswLjMyLCAwLjU2LCAwLjcwXTtcbiAgICB0aGlzLmNyYXdsZXJzLmZvckVhY2goKGMsIGkpID0+IHtcbiAgICAgIGMuc2V0UG9zaXRpb24odGhpcy52aWV3VyAqIGNyYXdsZXJYc1tpXSwgdGhpcy5zZWFmbG9vclkgKyAxOCAqIHNwcml0ZVVuaXQpO1xuICAgICAgYy5zZXREYXRhKCdhbmNob3JYJywgdGhpcy52aWV3VyAqIGNyYXdsZXJYc1tpXSk7XG4gICAgICBjLnNldERhdGEoJ2Jhc2VTY2FsZScsIDAuMjQgKiBzcHJpdGVVbml0KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdFNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5tb2RlbCkgcmV0dXJuO1xuICAgIHRoaXMuc2ltVGltZSArPSBkdFNlY29uZHM7XG4gICAgdGhpcy5tb2RlbC5zdGVwKGR0U2Vjb25kcyk7XG4gICAgdGhpcy5zeW5jVmlzdWFscyh0aGlzLm1vZGVsLnN0YXRlLCBkdFNlY29uZHMpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaXNQYXVzZWQgfHwgIXRoaXMubW9kZWwpIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhIC8gMTAwMCk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNWaXN1YWxzKHN0YXRlOiBTaW11bGF0aW9uU3RhdGUsIGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB0ID0gdGhpcy5zaW1UaW1lO1xuICAgIGNvbnN0IHNwcml0ZVVuaXQgPSBNYXRoLm1pbih0aGlzLnZpZXdXLCB0aGlzLnZpZXdIKSAvIDcyMDtcblxuICAgIC8vIDEuIEF0bW9zcGhlcmUgJiBTdW5saWdodCBSYXlzXG4gICAgdGhpcy5hdG1vc3BoZXJlR2Z4LmNsZWFyKCk7XG5cbiAgICBjb25zdCBzdW5GcmFjID0gTWF0aC5taW4oMSwgc3RhdGUuc3VyZmFjZVcgLyAzMjApO1xuXG4gICAgLy8gSWYgc3VyZmFjZSBoYXMgMCBzdGFybGlnaHQgKGxpa2UgRXVyb3BhLVByaW1lKSwgY2FzdCBhIGRlZXAgc3RhcnJ5IGljeSB0d2lsaWdodCBvdmVyIHRoZSB0b3AgbGF5ZXJcbiAgICBpZiAoc3VuRnJhYyA8IDAuMjUpIHtcbiAgICAgIGNvbnN0IGRhcmtBbHBoYSA9ICgxIC0gc3VuRnJhYyAvIDAuMjUpICogMC41NjtcbiAgICAgIHRoaXMuYXRtb3NwaGVyZUdmeC5maWxsU3R5bGUoMHgwNzEzMjksIGRhcmtBbHBoYSk7XG4gICAgICB0aGlzLmF0bW9zcGhlcmVHZnguZmlsbFJlY3QoMCwgMCwgdGhpcy52aWV3VywgdGhpcy5zdXJmYWNlWSArIDQ1ICogc3ByaXRlVW5pdCk7XG4gICAgfVxuXG4gICAgLy8gV2FybSBnb2xkZW4gc3RhcmxpZ2h0IGJlYW1zIHByb3BvcnRpb25hbCB0byBzdXJmYWNlIHdhdHRhZ2VcbiAgICBpZiAoc3VuRnJhYyA+IDAuMDIpIHtcbiAgICAgIGNvbnN0IHJheUFscGhhID0gMC4wNiArIHN1bkZyYWMgKiAwLjE2O1xuICAgICAgdGhpcy5hdG1vc3BoZXJlR2Z4LmZpbGxTdHlsZSgweGZmZTA4YSwgcmF5QWxwaGEpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICAgICAgY29uc3Qgc3dheSA9IE1hdGguc2luKHQgKiAwLjYgKyBpICogMS40KSAqIDE4O1xuICAgICAgICBjb25zdCB4VG9wID0gdGhpcy52aWV3VyAqICgwLjA4ICsgaSAqIDAuMTkpICsgc3dheTtcbiAgICAgICAgY29uc3QgcmF5VyA9ICg1NSArIHN1bkZyYWMgKiA2NSkgKiBzcHJpdGVVbml0O1xuICAgICAgICB0aGlzLmF0bW9zcGhlcmVHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMuYXRtb3NwaGVyZUdmeC5tb3ZlVG8oeFRvcCwgMCk7XG4gICAgICAgIHRoaXMuYXRtb3NwaGVyZUdmeC5saW5lVG8oeFRvcCArIHJheVcsIDApO1xuICAgICAgICB0aGlzLmF0bW9zcGhlcmVHZngubGluZVRvKHhUb3AgKyByYXlXICsgMTIwICogc3ByaXRlVW5pdCwgdGhpcy5zdXJmYWNlWSArIDM1ICogc3ByaXRlVW5pdCk7XG4gICAgICAgIHRoaXMuYXRtb3NwaGVyZUdmeC5saW5lVG8oeFRvcCArIDk1ICogc3ByaXRlVW5pdCwgdGhpcy5zdXJmYWNlWSArIDM1ICogc3ByaXRlVW5pdCk7XG4gICAgICAgIHRoaXMuYXRtb3NwaGVyZUdmeC5jbG9zZVBhdGgoKTtcbiAgICAgICAgdGhpcy5hdG1vc3BoZXJlR2Z4LmZpbGxQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIHpvbmUgaGlnaGxpZ2h0IGJhbmQgd2hlbiBwbGF5ZXIgaXMgYWN0aXZlbHkgYWRqdXN0aW5nIGEgc2xpZGVyXG4gICAgaWYgKHN0YXRlLmFjdGl2ZVpvbmUgPT09ICdzdXJmYWNlJykge1xuICAgICAgdGhpcy5hdG1vc3BoZXJlR2Z4LmxpbmVTdHlsZSgyLCAweGZmY2M1YywgMC40NSk7XG4gICAgICB0aGlzLmF0bW9zcGhlcmVHZnguc3Ryb2tlUmVjdCg0LCA0LCB0aGlzLnZpZXdXIC0gOCwgdGhpcy5zdXJmYWNlWSArIDMwICogc3ByaXRlVW5pdCk7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5hY3RpdmVab25lID09PSAnaWNlJykge1xuICAgICAgdGhpcy5hdG1vc3BoZXJlR2Z4LmxpbmVTdHlsZSgyLCAweGI2OTRmZiwgMC41KTtcbiAgICAgIHRoaXMuYXRtb3NwaGVyZUdmeC5zdHJva2VSZWN0KDQsIHRoaXMuaWNlTWlkWSAtIDU4ICogc3ByaXRlVW5pdCwgdGhpcy52aWV3VyAtIDgsIDExNiAqIHNwcml0ZVVuaXQpO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUuYWN0aXZlWm9uZSA9PT0gJ3ZlbnRzJykge1xuICAgICAgdGhpcy5hdG1vc3BoZXJlR2Z4LmxpbmVTdHlsZSgyLCAweDRjZTJmZiwgMC40NSk7XG4gICAgICB0aGlzLmF0bW9zcGhlcmVHZnguc3Ryb2tlUmVjdCg0LCB0aGlzLmljZU1pZFkgKyA2MCAqIHNwcml0ZVVuaXQsIHRoaXMudmlld1cgLSA4LCB0aGlzLnZpZXdIIC0gKHRoaXMuaWNlTWlkWSArIDY0ICogc3ByaXRlVW5pdCkpO1xuICAgIH1cblxuICAgIC8vIDIuIFN1cmZhY2UgRm9yZXN0IFRyZWVzIChncm93ICYgc2NhbGUgaW4gYnkgc3VyZmFjZVRpZXIgMC4uNClcbiAgICBjb25zdCBhY3RpdmVUcmVlQ291bnQgPSBzdGF0ZS5zdXJmYWNlVGllciA9PT0gMCA/IDAgOiBNYXRoLm1pbig1LCBzdGF0ZS5zdXJmYWNlVGllciArIDEpO1xuICAgIHRoaXMuZm9yZXN0VHJlZXMuZm9yRWFjaCgodHJlZSwgaSkgPT4ge1xuICAgICAgY29uc3QgYmFzZVNjYWxlID0gKHRyZWUuZ2V0RGF0YSgnYmFzZVNjYWxlJykgYXMgbnVtYmVyKSB8fCAwLjI1O1xuICAgICAgY29uc3Qgc2hvdWxkU2hvdyA9IGkgPCBhY3RpdmVUcmVlQ291bnQ7XG4gICAgICBjb25zdCB0YXJnZXRBbHBoYSA9IHNob3VsZFNob3cgPyAxIDogMDtcbiAgICAgIGNvbnN0IGdyb3d0aCA9IHNob3VsZFNob3cgPyAwLjY1ICsgKHN0YXRlLnN1cmZhY2VUaWVyIC8gNCkgKiAwLjQyIDogMC4zO1xuICAgICAgY29uc3Qgc3dheSA9IE1hdGguc2luKHQgKiAxLjQgKyBpICogMC45KSAqIDAuMDI1O1xuICAgICAgdHJlZS5zZXRBbHBoYShQaGFzZXIuTWF0aC5MaW5lYXIodHJlZS5hbHBoYSwgdGFyZ2V0QWxwaGEsIE1hdGgubWluKDEsIGR0ICogNikpKTtcbiAgICAgIHRyZWUuc2V0U2NhbGUoYmFzZVNjYWxlICogZ3Jvd3RoKTtcbiAgICAgIHRyZWUuc2V0Um90YXRpb24oc3dheSk7XG4gICAgfSk7XG5cbiAgICAvLyAzLiBTdXJmYWNlIEdyYXplcnMgKGFwcGVhciBhdCBzdXJmYWNlVGllciA+PSAzKVxuICAgIGNvbnN0IGdyYXplckNvdW50ID0gc3RhdGUuc3VyZmFjZVRpZXIgPj0gNCA/IDIgOiBzdGF0ZS5zdXJmYWNlVGllciA+PSAzID8gMSA6IDA7XG4gICAgdGhpcy5zdXJmYWNlR3JhemVycy5mb3JFYWNoKChnLCBpKSA9PiB7XG4gICAgICBjb25zdCBiYXNlU2NhbGUgPSAoZy5nZXREYXRhKCdiYXNlU2NhbGUnKSBhcyBudW1iZXIpIHx8IDAuMjU7XG4gICAgICBjb25zdCBhbmNob3JYID0gKGcuZ2V0RGF0YSgnYW5jaG9yWCcpIGFzIG51bWJlcikgfHwgdGhpcy52aWV3VyAqIDAuMzU7XG4gICAgICBjb25zdCBzaG93ID0gaSA8IGdyYXplckNvdW50O1xuICAgICAgZy5zZXRBbHBoYShQaGFzZXIuTWF0aC5MaW5lYXIoZy5hbHBoYSwgc2hvdyA/IDEgOiAwLCBNYXRoLm1pbigxLCBkdCAqIDUpKSk7XG4gICAgICBjb25zdCByb2FtID0gTWF0aC5zaW4odCAqICgwLjQ1ICsgaSAqIDAuMTUpICsgaSAqIDIuMSkgKiA1NSAqIHNwcml0ZVVuaXQ7XG4gICAgICBjb25zdCBob3AgPSBNYXRoLmFicyhNYXRoLnNpbih0ICogMi4yICsgaSkpICogNiAqIHNwcml0ZVVuaXQ7XG4gICAgICBjb25zdCBwcmV2WCA9IGcueDtcbiAgICAgIGcuc2V0UG9zaXRpb24oYW5jaG9yWCArIHJvYW0sIHRoaXMuc3VyZmFjZVkgKyA0ICogc3ByaXRlVW5pdCAtIGhvcCk7XG4gICAgICBnLnNldEZsaXBYKGcueCA8IHByZXZYKTtcbiAgICAgIGcuc2V0U2NhbGUoYmFzZVNjYWxlKTtcbiAgICB9KTtcblxuICAgIC8vIDQuIFJhZGlvbHl0aWMgSWNlIE1pY3JvYmVzXG4gICAgY29uc3QgaWNlQWN0aXZlQ291bnQgPSBzdGF0ZS5pY2VUaWVyID09PSAwID8gMCA6IHN0YXRlLmljZVRpZXIgPT09IDEgPyAyIDogNDtcbiAgICB0aGlzLmljZU1pY3JvYmVzLmZvckVhY2goKG0sIGkpID0+IHtcbiAgICAgIGNvbnN0IGJhc2VTY2FsZSA9IChtLmdldERhdGEoJ2Jhc2VTY2FsZScpIGFzIG51bWJlcikgfHwgMC4yNDtcbiAgICAgIGNvbnN0IHNob3cgPSBpIDwgaWNlQWN0aXZlQ291bnQ7XG4gICAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0ICogMi41ICsgaSAqIDEuMykgKiAwLjA3O1xuICAgICAgbS5zZXRBbHBoYShQaGFzZXIuTWF0aC5MaW5lYXIobS5hbHBoYSwgc2hvdyA/IDAuOTIgOiAwLCBNYXRoLm1pbigxLCBkdCAqIDUpKSk7XG4gICAgICBtLnNldFNjYWxlKGJhc2VTY2FsZSAqIHB1bHNlKTtcbiAgICB9KTtcblxuICAgIC8vIDUuIEh5ZHJvdGhlcm1hbCBWZW50cyAoaGVhdCBnbG93ICYgc3VidGxlIHRyZW1vciBkdXJpbmcgdGhlcm1hbCBhbGVydCEpXG4gICAgY29uc3QgaXNIb3QgPSBzdGF0ZS50aGVybWFsU3RhdHVzID09PSAnd2FybmluZycgfHwgc3RhdGUudGhlcm1hbFN0YXR1cyA9PT0gJ2NyaXRpY2FsJztcbiAgICBjb25zdCBpc0NyaXRpY2FsID0gc3RhdGUudGhlcm1hbFN0YXR1cyA9PT0gJ2NyaXRpY2FsJztcbiAgICB0aGlzLnZlbnRzLmZvckVhY2goKHYsIGkpID0+IHtcbiAgICAgIGNvbnN0IGFuY2hvclggPSAodi5nZXREYXRhKCdhbmNob3JYJykgYXMgbnVtYmVyKSB8fCB2Lng7XG4gICAgICBjb25zdCBhbmNob3JZID0gKHYuZ2V0RGF0YSgnYW5jaG9yWScpIGFzIG51bWJlcikgfHwgdi55O1xuICAgICAgaWYgKGlzQ3JpdGljYWwpIHtcbiAgICAgICAgY29uc3Qgc2hha2UgPSBNYXRoLnNpbih0ICogMzggKyBpICogMikgKiAzLjI7XG4gICAgICAgIHYuc2V0UG9zaXRpb24oYW5jaG9yWCArIHNoYWtlLCBhbmNob3JZKTtcbiAgICAgICAgdi5zZXRUaW50KDB4ZmY4YTY1KTtcbiAgICAgIH0gZWxzZSBpZiAoaXNIb3QpIHtcbiAgICAgICAgY29uc3Qgc2hha2UgPSBNYXRoLnNpbih0ICogMjIgKyBpICogMikgKiAxLjQ7XG4gICAgICAgIHYuc2V0UG9zaXRpb24oYW5jaG9yWCArIHNoYWtlLCBhbmNob3JZKTtcbiAgICAgICAgdi5zZXRUaW50KDB4ZmZiNzRkKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHYuc2V0UG9zaXRpb24oYW5jaG9yWCwgYW5jaG9yWSk7XG4gICAgICAgIHYuY2xlYXJUaW50KCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyA2LiBUdWJlIFdvcm0gQ2x1c3RlcnMgKGFwcGVhciBhdCB2ZW50c1RpZXIgPj0gMSlcbiAgICBjb25zdCB3b3JtQ291bnQgPSBzdGF0ZS52ZW50c1RpZXIgPT09IDAgPyAwIDogTWF0aC5taW4oNCwgc3RhdGUudmVudHNUaWVyICsgMSk7XG4gICAgdGhpcy50dWJlV29ybXMuZm9yRWFjaCgodywgaSkgPT4ge1xuICAgICAgY29uc3QgYmFzZVNjYWxlID0gKHcuZ2V0RGF0YSgnYmFzZVNjYWxlJykgYXMgbnVtYmVyKSB8fCAwLjM7XG4gICAgICBjb25zdCBzaG93ID0gaSA8IHdvcm1Db3VudDtcbiAgICAgIGNvbnN0IHN3YXkgPSBNYXRoLnNpbih0ICogMS44ICsgaSAqIDEuMSkgKiAwLjA0O1xuICAgICAgdy5zZXRBbHBoYShQaGFzZXIuTWF0aC5MaW5lYXIody5hbHBoYSwgc2hvdyA/IDEgOiAwLCBNYXRoLm1pbigxLCBkdCAqIDUpKSk7XG4gICAgICB3LnNldFNjYWxlKGJhc2VTY2FsZSAqICgwLjc1ICsgc3RhdGUudmVudHNUaWVyICogMC4xKSk7XG4gICAgICB3LnNldFJvdGF0aW9uKHN3YXkpO1xuICAgIH0pO1xuXG4gICAgLy8gNy4gRGVlcC1TZWEgQ3Jhd2xlcnMgKGFwcGVhciBhdCB2ZW50c1RpZXIgPj0gMilcbiAgICBjb25zdCBjcmF3bGVyQ291bnQgPSBzdGF0ZS52ZW50c1RpZXIgPj0gMyA/IDMgOiBzdGF0ZS52ZW50c1RpZXIgPj0gMiA/IDIgOiAwO1xuICAgIHRoaXMuY3Jhd2xlcnMuZm9yRWFjaCgoYywgaSkgPT4ge1xuICAgICAgY29uc3QgYmFzZVNjYWxlID0gKGMuZ2V0RGF0YSgnYmFzZVNjYWxlJykgYXMgbnVtYmVyKSB8fCAwLjIyO1xuICAgICAgY29uc3QgYW5jaG9yWCA9IChjLmdldERhdGEoJ2FuY2hvclgnKSBhcyBudW1iZXIpIHx8IHRoaXMudmlld1cgKiAwLjQ7XG4gICAgICBjb25zdCBzaG93ID0gaSA8IGNyYXdsZXJDb3VudDtcbiAgICAgIGMuc2V0QWxwaGEoUGhhc2VyLk1hdGguTGluZWFyKGMuYWxwaGEsIHNob3cgPyAxIDogMCwgTWF0aC5taW4oMSwgZHQgKiA1KSkpO1xuICAgICAgY29uc3QgY3Jhd2wgPSBNYXRoLnNpbih0ICogKDAuNTUgKyBpICogMC4xOCkgKyBpICogMS44KSAqIDQ4ICogc3ByaXRlVW5pdDtcbiAgICAgIGNvbnN0IGJvYiA9IE1hdGguc2luKHQgKiAzLjIgKyBpKSAqIDMgKiBzcHJpdGVVbml0O1xuICAgICAgY29uc3QgcHJldlggPSBjLng7XG4gICAgICBjLnNldFBvc2l0aW9uKGFuY2hvclggKyBjcmF3bCwgdGhpcy5zZWFmbG9vclkgKyAxOCAqIHNwcml0ZVVuaXQgKyBib2IpO1xuICAgICAgYy5zZXRGbGlwWChjLnggPCBwcmV2WCk7XG4gICAgICBjLnNldFNjYWxlKGJhc2VTY2FsZSk7XG4gICAgfSk7XG5cbiAgICAvLyA4LiBIeWRyb3RoZXJtYWwgUGx1bWUgQnViYmxlcyAmIFJhZGlvbHl0aWMgSWNlIFNwYXJrc1xuICAgIHRoaXMuZnhHZnguY2xlYXIoKTtcblxuICAgIGNvbnN0IHZlbnRJbnRlbnNpdHkgPSBNYXRoLm1pbigxLjgsIHN0YXRlLnZlbnRzVyAvIDAuODUpO1xuICAgIGlmICh2ZW50SW50ZW5zaXR5ID4gMC4wNCkge1xuICAgICAgY29uc3QgYnViYmxlQ29sb3IgPSBpc0NyaXRpY2FsID8gMHhmZjVhNDUgOiBpc0hvdCA/IDB4ZmZhYTQ0IDogMHg1Y2VlZmY7XG4gICAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5idWJibGVzKSB7XG4gICAgICAgIGIubGlmZSArPSBkdCAqICgwLjcgKyB2ZW50SW50ZW5zaXR5ICogMC44NSk7XG4gICAgICAgIGNvbnN0IHZlbnQgPSB0aGlzLnZlbnRzW2IudmVudEluZGV4XTtcbiAgICAgICAgaWYgKGIubGlmZSA+PSBiLm1heExpZmUgfHwgYi54ID09PSAwKSB7XG4gICAgICAgICAgYi5saWZlID0gMDtcbiAgICAgICAgICBiLnggPSB2ZW50LnggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNiAqIHNwcml0ZVVuaXQ7XG4gICAgICAgICAgYi55ID0gdmVudC55IC0gdmVudC5kaXNwbGF5SGVpZ2h0ICogMC43ODtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBwcm9ncmVzcyA9IGIubGlmZSAvIGIubWF4TGlmZTtcbiAgICAgICAgYi55IC09IGIudnkgKiAoMC41ICsgdmVudEludGVuc2l0eSAqIDAuNykgKiBkdDtcbiAgICAgICAgYi54ICs9IChiLnZ4ICsgTWF0aC5zaW4odCAqIDMgKyBiLnZlbnRJbmRleCkgKiAxMCkgKiBkdDtcblxuICAgICAgICBjb25zdCBhbHBoYSA9ICgxIC0gcHJvZ3Jlc3MpICogYi5hbHBoYSAqIE1hdGgubWluKDEsIHZlbnRJbnRlbnNpdHkpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZShidWJibGVDb2xvciwgYWxwaGEpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmZpbGxDaXJjbGUoYi54LCBiLnksIGIucmFkaXVzICogKDAuNyArIHByb2dyZXNzICogMC43KSAqIHNwcml0ZVVuaXQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFJhZGlvbHl0aWMgc3BhcmtzIGluc2lkZSB0aGUgaWNlIGNydXN0XG4gICAgaWYgKHN0YXRlLmljZVcgPiAwLjAwNSkge1xuICAgICAgY29uc3Qgc3BhcmtBbHBoYUJhc2UgPSBNYXRoLm1pbigwLjksIDAuMjUgKyAoc3RhdGUuaWNlVyAvIDAuMTYpICogMC42NSk7XG4gICAgICBmb3IgKGNvbnN0IHNwIG9mIHRoaXMuc3BhcmtzKSB7XG4gICAgICAgIHNwLnggPSAoc3AueCArIHNwLnZ4ICogZHQgKyAxKSAlIDE7XG4gICAgICAgIHNwLnkgPSAoc3AueSArIHNwLnZ5ICogZHQgKyAxKSAlIDE7XG4gICAgICAgIGNvbnN0IHN4ID0gc3AueCAqIHRoaXMudmlld1c7XG4gICAgICAgIGNvbnN0IHN5ID0gdGhpcy5pY2VNaWRZICsgKHNwLnkgLSAwLjUpICogODYgKiBzcHJpdGVVbml0O1xuICAgICAgICBjb25zdCB0d2lua2xlID0gMC40NSArIDAuNTUgKiBNYXRoLnNpbih0ICogNC4yICsgc3AucGhhc2UpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZSgweGQyYjVmZiwgc3BhcmtBbHBoYUJhc2UgKiB0d2lua2xlKTtcbiAgICAgICAgdGhpcy5meEdmeC5maWxsQ2lyY2xlKHN4LCBzeSwgc3AucmFkaXVzICogc3ByaXRlVW5pdCk7XG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IHsgQ29uY2VwdFBvcHVwLCBHbG9zc2FyeUVudHJ5LCBUdXRvcmlhbFN0ZXAsIFdvcmxkTWlzc2lvbiB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZOiBSZWNvcmQ8c3RyaW5nLCBHbG9zc2FyeUVudHJ5PiA9IHtcbiAgcGhvdG9zeW50aGVzaXM6IHtcbiAgICBpZDogJ3Bob3Rvc3ludGhlc2lzJyxcbiAgICB0ZXJtOiAnUGhvdG9zeW50aGVzaXMnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdIb3cgcGxhbnRzLCBhbGdhZSwgYW5kIGFsaWVuIHN1cmZhY2UgZmxvcmEgY2FwdHVyZSBzdGFybGlnaHQgdG8gdHVybiB3YXRlciBhbmQgY2FyYm9uIGRpb3hpZGUgaW50byBmb29kIGVuZXJneS4nLFxuICAgIGFuYWxvZ3k6XG4gICAgICAnVGhpbmsgb2YgZXZlcnkgbGVhZiBhcyBhIHRpbnkgc29sYXIgcGFuZWwgcG93ZXJpbmcgYW4gZW50aXJlIGZvcmVzdCBmb29kIHdlYiEnXG4gIH0sXG4gIGNoZW1vc3ludGhlc2lzOiB7XG4gICAgaWQ6ICdjaGVtb3N5bnRoZXNpcycsXG4gICAgdGVybTogJ0NoZW1vc3ludGhlc2lzJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnTWFraW5nIGZvb2QgZW5lcmd5IGluIHRvdGFsIGRhcmtuZXNzIHVzaW5nIGNoZW1pY2FsIHJlYWN0aW9ucyBmcm9tIGhvdCBtaW5lcmFscyBwb3VyaW5nIG91dCBvZiBzZWFmbG9vciBoeWRyb3RoZXJtYWwgdmVudHMuJyxcbiAgICBhbmFsb2d5OlxuICAgICAgJ0xpa2UgYSBjaGVtaWNhbCBiYXR0ZXJ5IG9uIHRoZSBvY2VhbiBmbG9vclx1MjAxNG5vIHN1bmxpZ2h0IG5lZWRlZCwganVzdCBtaW5lcmFsLXJpY2ggaG90IHdhdGVyISdcbiAgfSxcbiAgcmFkaW9seXNpczoge1xuICAgIGlkOiAncmFkaW9seXNpcycsXG4gICAgdGVybTogJ1JhZGlvbHlzaXMnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdXaGVuIHNwYWNlIHJhZGlhdGlvbiBzcGxpdHMgd2F0ZXIgaWNlIG1vbGVjdWxlcyBpbnRvIG94eWdlbiBhbmQgaHlkcm9nZW4sIGNyZWF0aW5nIGEgdHJpY2tsZSBvZiBjaGVtaWNhbCBmdWVsIGJlbmVhdGggZnJvemVuIGNydXN0cy4nLFxuICAgIGFuYWxvZ3k6XG4gICAgICAnSW1hZ2luZSBjb3NtaWMgcmF5cyBzbG93bHkgY2hhcmdpbmcgYSB0aW55IHRyaWNrbGUtY2hhcmdlciBpbnNpZGUgYW4gaWN5IG1vb24gbGlrZSBFdXJvcGEuJ1xuICB9LFxuICB3YXR0YWdlOiB7XG4gICAgaWQ6ICd3YXR0YWdlJyxcbiAgICB0ZXJtOiAnV2F0dGFnZSAoVy9tXHUwMEIyKScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0EgbWVhc3VyZSBvZiBwb3dlclx1MjAxNGhvdyBtdWNoIGVuZXJneSBmbG93cyBvbnRvIG9uZSBzcXVhcmUgbWV0ZXIgZXZlcnkgc2Vjb25kLiAxIFdhdHQgKFcpID0gMSwwMDAgbWlsbGl3YXR0cyAobVcpLicsXG4gICAgYW5hbG9neTpcbiAgICAgICdTdW5saWdodCBkZWxpdmVycyBodW5kcmVkcyBvZiBXYXR0cyBwZXIgc3F1YXJlIG1ldGVyIChsaWtlIGJyaWdodCBmbG9vZGxpZ2h0cyksIHdoaWxlIHZlbnRzIGF2ZXJhZ2UgZnJhY3Rpb25zIG9mIGEgV2F0dCAobGlrZSBhIHRpbnkgbmlnaHRsaWdodCkuJ1xuICB9LFxuICB0cm9waGljOiB7XG4gICAgaWQ6ICd0cm9waGljJyxcbiAgICB0ZXJtOiAnVHJvcGhpYyBMZXZlbHMnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdTdGVwcyBpbiBhIGZvb2Qgd2ViOiBwcm9kdWNlcnMgKG1pY3JvYmVzL3BsYW50cykgLT4gZ3JhemVycyAtPiBwcmVkYXRvcnMuIE9ubHkgYWJvdXQgMTAlIG9mIGVuZXJneSBtb3ZlcyB1cCBlYWNoIHN0ZXAuJyxcbiAgICBhbmFsb2d5OlxuICAgICAgJ0JlY2F1c2UgOTAlIG9mIGVuZXJneSBpcyBsb3N0IGF0IGVhY2ggc3RlcCwgYmlnIGZvcmVzdHMgYW5kIGFuaW1hbHMgbmVlZCBodWdlIHN0YXJ0aW5nIHdhdHRhZ2UgZnJvbSBzdGFybGlnaHQhJ1xuICB9LFxuICB0aGVybWFsOiB7XG4gICAgaWQ6ICd0aGVybWFsJyxcbiAgICB0ZXJtOiAnVGhlcm1hbCBTdGFiaWxpdHknLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdLZWVwaW5nIHNlYWZsb29yIHZlbnQgaGVhdCBiYWxhbmNlZCB3aXRoIGNvbGQgb2NlYW4gd2F0ZXIgc28gbWljcm9iZXMgYW5kIHR1YmUgd29ybXMgdGhyaXZlIHdpdGhvdXQgZ2V0dGluZyBib2lsZWQuJyxcbiAgICBhbmFsb2d5OlxuICAgICAgJ0p1c3QgbGlrZSBHb2xkaWxvY2tzXHUyMDE0dG9vIGNvbGQgYW5kIGxpZmUgZnJlZXplczsgdG9vIGhvdCBhbmQgZnJhZ2lsZSB2ZW50IGVjb3N5c3RlbXMgb3ZlcmhlYXQhJ1xuICB9XG59O1xuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAgaWQ6ICd0dXRfY3V0YXdheScsXG4gICAgYmFkZ2U6ICdTdGVwIDEgb2YgNCBcdTIwMjIgV2VsY29tZSwgQXN0cm9iaW9sb2dpc3QhJyxcbiAgICB0aXRsZTogJ0V4cGxvcmUgdGhlIER1YWwtQmlvbWUgV29ybGQnLFxuICAgIGJvZHk6ICdMb29rIGF0IHRoZSBjdXRhd2F5IGJlaGluZCB0aGlzIHdpbmRvdzogYSBzdW5saXQgYWxpZW4gZm9yZXN0IGFib3ZlLCBhIGZyb3plbiBpY2UgY3J1c3QgaW4gdGhlIG1pZGRsZSwgYW5kIGdsb3dpbmcgZGVlcC1vY2VhbiB2ZW50cyBhdCB0aGUgYm90dG9tLiBZb3VyIGpvYiBpcyB0byBtb2RlbCBob3cgbXVjaCBiaW9sb2dpY2FsIHBvd2VyIGVhY2ggem9uZSBnZXRzIScsXG4gICAgdGlwOiAnV2F0Y2ggdGhlIHdvcmxkIGNvbWUgYWxpdmUhIEFzIHlvdSBhZGQgZW5lcmd5IHRvIGEgem9uZSwgZm9yZXN0cywgaWNlIG1pY3JvYmVzLCBhbmQgdmVudCB0dWJlIHdvcm1zIHdpbGwgZ3JvdyByaWdodCBiZWZvcmUgeW91ciBleWVzLicsXG4gICAgaGlnaGxpZ2h0Wm9uZTogJ3N1cmZhY2UnXG4gIH0sXG4gIHtcbiAgICBpZDogJ3R1dF9zbGlkZXJzJyxcbiAgICBiYWRnZTogJ1N0ZXAgMiBvZiA0IFx1MjAyMiBFbmVyZ3kgQnVkZ2V0cycsXG4gICAgdGl0bGU6ICdEaWFsIEluIEJpb2xvZ2ljYWwgV2F0dGFnZScsXG4gICAgYm9keTogJ1VzZSB0aGUgd2F0dGFnZSBzbGlkZXJzIGFsb25nIHRoZSBib3R0b20gdG8gYWRqdXN0IGVuZXJneSBpbiBXYXR0cyBwZXIgc3F1YXJlIG1ldGVyIChXL21cdTAwQjIpLiBTdGFydCBieSByYWlzaW5nIFBob3Rvc3ludGhldGljIFN1cmZhY2Ugd2F0dGFnZSBhbmQgVGlkYWwtVmVudCBTZWFmbG9vciB3YXR0YWdlLicsXG4gICAgdGlwOiAnQ2xpY2sgYW55IGRvdHRlZCBibHVlIHdvcmQgKGxpa2UgUGhvdG9zeW50aGVzaXMgb3IgV2F0dGFnZSkgYW55dGltZSBmb3IgYSBwbGFpbi1sYW5ndWFnZSBkZWZpbml0aW9uIScsXG4gICAgaGlnaGxpZ2h0Wm9uZTogJ3ZlbnRzJ1xuICB9LFxuICB7XG4gICAgaWQ6ICd0dXRfZnVsY3J1bScsXG4gICAgYmFkZ2U6ICdTdGVwIDMgb2YgNCBcdTIwMjIgVGhlIEJpZyBEaXNjb3ZlcnknLFxuICAgIHRpdGxlOiAnV2F0Y2ggdGhlIEJhbGFuY2UgU2NhbGUgRnVsY3J1bScsXG4gICAgYm9keTogJ09uIHRoZSB1cHBlci1sZWZ0LCB0aGUgQmFsYW5jZSBTY2FsZSBjb21wYXJlcyBTdXJmYWNlIFN0YXJsaWdodCBhZ2FpbnN0IERlZXAtU2VhIFZlbnRzLiBOb3RpY2UgaG93IHN1bmxpZ2h0IGRlbGl2ZXJzIGh1bmRyZWRzIHRvIHRob3VzYW5kcyBvZiB0aW1lcyBtb3JlIHJhdyBwb3dlciB0aGFuIHNlYWZsb29yIHZlbnRzIScsXG4gICAgdGlwOiAnVGhhdCBodWdlIGVuZXJneSBnYXAgZXhwbGFpbnMgd2h5IHN1bmxpdCBwbGFuZXRzIGdyb3cgdG93ZXJpbmcgZm9yZXN0cyB3aGlsZSBkYXJrIG9jZWFuIG1vb25zIG1vc3RseSBob3N0IG1pY3JvYmlhbCBtYXRzIGFuZCBzbWFsbCB2ZW50IG9hc2VzLicsXG4gICAgaGlnaGxpZ2h0Wm9uZTogJ2Z1bGNydW0nXG4gIH0sXG4gIHtcbiAgICBpZDogJ3R1dF9nb2FscycsXG4gICAgYmFkZ2U6ICdTdGVwIDQgb2YgNCBcdTIwMjIgVGhlcm1hbCBTYWZldHkgJiBHb2FscycsXG4gICAgdGl0bGU6ICdLZWVwIFRoZXJtYWwgU3RhYmlsaXR5IFNhZmUnLFxuICAgIGJvZHk6ICdDaGVjayB5b3VyIE1pc3Npb24gR29hbHMgb24gdGhlIHVwcGVyLXJpZ2h0LiBQdXNoaW5nIHNlYWZsb29yIHZlbnRzIHRvbyBoaWdoIHRyaWdnZXJzIGEgVGhlcm1hbCBTdGFiaWxpdHkgQWxlcnRcdTIwMTRpZiBzdGFiaWxpdHkgZHJvcHMgdG9vIGxvdywgdmVudCBsaWZlIG92ZXJoZWF0cyEnLFxuICAgIHRpcDogJ1JlYWR5PyBDb21wbGV0ZSBLZXBsZXItNDQyYlx1MjAxOXMgZ29hbHMgdG8gdW5sb2NrIEV1cm9wYS1QcmltZSwgUGVsYWdpYS05LCBhbmQgdGhlIEFzdHJvYmlvbG9naXN0XHUyMDE5cyBMYWIhJyxcbiAgICBoaWdobGlnaHRab25lOiAnZ29hbHMnXG4gIH1cbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUX1BPUFVQUzogUmVjb3JkPHN0cmluZywgQ29uY2VwdFBvcHVwPiA9IHtcbiAgdW5sb2NrX2ljZV9jcnVzdDoge1xuICAgIGlkOiAndW5sb2NrX2ljZV9jcnVzdCcsXG4gICAgYmFkZ2U6ICdOZXcgWm9uZSBVbmxvY2tlZCBcdTIwMjIgRXVyb3BhLVByaW1lJyxcbiAgICB0aXRsZTogJ1JhZGlvbHl0aWMgSWNlIENydXN0IEFjdGl2ZSEnLFxuICAgIGJvZHk6ICdPbiBpY3kgbW9vbnMgbGlrZSBKdXBpdGVyXHUyMDE5cyBFdXJvcGEsIGEgdGhpY2sgaWNlIHNoZWxsIGJsb2NrcyAxMDAlIG9mIHN1cmZhY2Ugc3RhcmxpZ2h0ICgwIFcvbVx1MDBCMikuIEluc3RlYWQsIHNwYWNlIHJhZGlhdGlvbiBzcGxpdHMgaWNlIG1vbGVjdWxlc1x1MjAxNGEgcHJvY2VzcyBjYWxsZWQgUmFkaW9seXNpc1x1MjAxNHJlbGVhc2luZyBveHlnZW4gdGhhdCBkcmlmdHMgZG93biB0byBoZWxwIHNlYWZsb29yIGxpZmUgYnJlYXRoZSEnLFxuICAgIHRpcDogJ1RyeSByYWlzaW5nIGJvdGggUmFkaW9seXRpYyBJY2UgQ3J1c3QgKG1XL21cdTAwQjIpIGFuZCBUaWRhbC1WZW50IFNlYWZsb29yIHdhdHRhZ2UgdG8gc3VzdGFpbiBTaW1wbGUgR3JhemVycyBpbiB0b3RhbCBkYXJrbmVzcy4nXG4gIH0sXG4gIHRoZXJtYWxfYWxlcnQ6IHtcbiAgICBpZDogJ3RoZXJtYWxfYWxlcnQnLFxuICAgIGJhZGdlOiAnVGhlcm1hbCBTdGFiaWxpdHkgQWxlcnQhJyxcbiAgICB0aXRsZTogJ1NlYWZsb29yIFZlbnRzIEFyZSBPdmVyaGVhdGluZyEnLFxuICAgIGJvZHk6ICdXYXJuaW5nISBQdXNoaW5nIGh5ZHJvdGhlcm1hbCB2ZW50IHdhdHRhZ2UgYWJvdmUgdGhpcyB3b3JsZFx1MjAxOXMgc2FmZSBsaW1pdCBzdXBlcmhlYXRzIHRoZSBkZWVwIG9jZWFuIGZhc3RlciB0aGFuIGNvbGQgd2F0ZXIgY2FuIG1peCBpdC4gRXZlbiBoZWF0LWxvdmluZyB2ZW50IG9yZ2FuaXNtcyBzdHJ1Z2dsZSB3aGVuIFRoZXJtYWwgU3RhYmlsaXR5IGZhbGxzIGJlbG93IDcwJS4nLFxuICAgIHRpcDogJ0xvd2VyIFRpZGFsLVZlbnQgd2F0dGFnZSBpbnRvIHRoZSBzYWZlIHpvbmVcdTIwMTRvciBib29zdCBSYWRpb2x5dGljIEljZSBDcnVzdCBjaXJjdWxhdGlvbiB3aGVuIHVubG9ja2VkXHUyMDE0dG8gY29vbCB0aGUgc2VhZmxvb3IgYmFjayB0byBncmVlbiEnXG4gIH0sXG4gIHdvcmxkX3BlbGFnaWE6IHtcbiAgICBpZDogJ3dvcmxkX3BlbGFnaWEnLFxuICAgIGJhZGdlOiAnTWlzc2lvbiAzIFx1MjAyMiBQZWxhZ2lhLTknLFxuICAgIHRpdGxlOiAnVGlkYWxseSBIZWF0ZWQgT2NlYW4gV29ybGQnLFxuICAgIGJvZHk6ICdQZWxhZ2lhLTkgb3JiaXRzIGNsb3NlIHRvIGEgZGltIHJlZC1kd2FyZiBzdGFyIHdpdGggaW50ZW5zZSBncmF2aXRhdGlvbmFsIHNxdWVlemluZyEgSXRzIHNlYWZsb29yIHZlbnRzIGFyZSBzdXJnaW5nIHJpZ2h0IG5vdywgdHJpZ2dlcmluZyBhIGxpdmUgVGhlcm1hbCBTdGFiaWxpdHkgQWxlcnQgd2hpbGUgZGltIHN1cmZhY2UgdHdpbGlnaHQgb2ZmZXJzIG1vZGVzdCBwaG90b3N5bnRoZXNpcy4nLFxuICAgIHRpcDogJ0ZpcnN0LCBkaWFsIGJhY2sgdGhlIHJvYXJpbmcgdmVudHMgdG8gc3RhYmlsaXplIHRoZSBvY2Vhbi4gVGhlbiBiYWxhbmNlIGFsbCB0aHJlZSB6b25lcyBmb3IgYSB0aHJpdmluZyBEdWFsLUJpb21lIEZvb2QgV2ViISdcbiAgfSxcbiAgd29ybGRfbGFiOiB7XG4gICAgaWQ6ICd3b3JsZF9sYWInLFxuICAgIGJhZGdlOiAnUmVhbC1Xb3JsZCBXb3JrZmxvdyBcdTIwMjIgRXhvYmlvbG9neSBMYWInLFxuICAgIHRpdGxlOiAnQXN0cm9iaW9sb2dpc3RcdTIwMTlzIE1vZGVsaW5nIFdvcmtiZW5jaCcsXG4gICAgYm9keTogJ0FsbCB0aHJlZSB6b25lcyBhcmUgbm93IGZ1bGx5IHVubG9ja2VkISBSZWFsIGFzdHJvYmlvbG9naXN0cyBjb21wYXJlIHN0YXJsaWdodCwgdGlkYWwgaGVhdGluZywgYW5kIGljZSByYWRpb2x5c2lzIHRvIHByZWRpY3Qgd2hldGhlciBhbiBhbGllbiB3b3JsZCBjYW4gaG9zdCBtaWNyb2JpYWwgbWF0cywgdHViZS13b3JtIG9hc2VzLCBvciBmdWxsIGZvcmVzdCBiaW9zcGhlcmVzLicsXG4gICAgdGlwOiAnVGVzdCByZWFsLXdvcmxkIHBsYW5ldGFyeSBwcmVzZXRzIChFYXJ0aCwgRXVyb3BhLCBFbmNlbGFkdXMsIFJlZC1Ed2FyZiBXb3JsZCkgb3IgdHVuZSB5b3VyIG93biBtb2RlbCwgdGhlbiBjbGljayBQdWJsaXNoIFJlcG9ydCEnXG4gIH0sXG4gIHRyb3BoaWNfZm9yZXN0OiB7XG4gICAgaWQ6ICd0cm9waGljX2ZvcmVzdCcsXG4gICAgYmFkZ2U6ICdNaWxlc3RvbmUgXHUyMDIyIFRyb3BoaWMgQ2FzY2FkZScsXG4gICAgdGl0bGU6ICdDb21wbGV4IEZvcmVzdCBCaW9zcGhlcmUgUmVhY2hlZCEnLFxuICAgIGJvZHk6ICdCZWNhdXNlIGVhY2ggc3RlcCBpbiBhIGZvb2Qgd2ViIChwbGFudHMgLT4gZ3JhemVycyAtPiBwcmVkYXRvcnMpIGtlZXBzIG9ubHkgfjEwJSBvZiB0aGUgZW5lcmd5IGJlbG93IGl0LCByZWFjaGluZyBhIENvbXBsZXggRm9yZXN0IEJpb3NwaGVyZSB0YWtlcyBtYXNzaXZlIHN1cmZhY2Ugc3RhcmxpZ2h0IHdhdHRhZ2UhJyxcbiAgICB0aXA6ICdDb21wYXJlIHRoZSBCYWxhbmNlIFNjYWxlIEZ1bGNydW0gbm93XHUyMDE0c3VubGlnaHQgaXMgcG93ZXJpbmcgdGhvdXNhbmRzIG9mIHRpbWVzIG1vcmUgYmlvbWFzcyB0aGFuIHRoZSBkZWVwIHNlYWZsb29yIHZlbnRzLidcbiAgfVxufTtcblxuZXhwb3J0IGNvbnN0IE1JU1NJT05TOiBXb3JsZE1pc3Npb25bXSA9IFtcbiAge1xuICAgIGlkOiAna2VwbGVyXzQ0MmInLFxuICAgIGluZGV4OiAwLFxuICAgIG5hbWU6ICdLZXBsZXItNDQyYicsXG4gICAgc3VidGl0bGU6ICdTdW5saXQgRXhvcGxhbmV0JyxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdBIHdhcm0sIHN1bmxpdCBhbGllbiB3b3JsZCB3aXRoIGJvdGggY29hc3RhbCBmb3Jlc3RzIGFuZCBkZWVwIHZvbGNhbmljIHNlYWZsb29yIHZlbnRzLiBDb21wYXJlIHN0YXJsaWdodCBwb3dlciBhZ2FpbnN0IGRlZXAtc2VhIGNoZW1vc3ludGhlc2lzIScsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdSZWFsIGV4b3BsYW5ldCBLZXBsZXItNDQyYiByZWNlaXZlcyB+NzAlIG9mIEVhcnRoXHUyMDE5cyBzdW5saWdodFx1MjAxNHBsZW50eSBmb3IgcGhvdG9zeW50aGVzaXMgdG8gZHdhcmYgZGVlcC1vY2VhbiB2ZW50IGVuZXJneS4nLFxuICAgIHN1cmZhY2VVbmxvY2tlZDogdHJ1ZSxcbiAgICBpY2VVbmxvY2tlZDogZmFsc2UsXG4gICAgdmVudHNVbmxvY2tlZDogdHJ1ZSxcbiAgICBtYXhTdXJmYWNlVzogNDAwLFxuICAgIG1heFZlbnRzVzogMi4wLFxuICAgIG1heEljZVc6IDAsXG4gICAgaW5pdGlhbFN1cmZhY2VXOiA2MCxcbiAgICBpbml0aWFsVmVudHNXOiAwLjI1LFxuICAgIGluaXRpYWxJY2VXOiAwLFxuICAgIHNhZmVWZW50TGltaXRXOiAxLjI1LFxuICAgIGljZUNvb2xpbmdGYWN0b3I6IDAsXG4gICAgY29tcGxldGlvblRha2Vhd2F5OlxuICAgICAgJ1N1cmZhY2Ugc3RhcmxpZ2h0IGRlbGl2ZXJlZCBodW5kcmVkcyBvZiB0aW1lcyBtb3JlIGJpb2xvZ2ljYWwgd2F0dGFnZSB0aGFuIHRoZSBzZWFmbG9vciB2ZW50c1x1MjAxNHVubG9ja2luZyBhIHRvd2VyaW5nIENvbXBsZXggRm9yZXN0IEJpb3NwaGVyZSB3aGlsZSB2ZW50cyBzdGF5ZWQgYSBjb3p5IG1pY3JvYmlhbCBvYXNpcyEnLFxuICAgIGdvYWxzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAna19mb3Jlc3QnLFxuICAgICAgICBsYWJlbDogJ0dyb3cgYSBDb21wbGV4IEZvcmVzdCBCaW9zcGhlcmUgKFN1cmZhY2UgXHUyMjY1IDI2MCBXL21cdTAwQjIpJyxcbiAgICAgICAgY2hlY2s6IChzKSA9PiBzLnN1cmZhY2VUaWVyID49IDRcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAna192ZW50cycsXG4gICAgICAgIGxhYmVsOiAnU3VzdGFpbiBWZW50IEdyYXplcnMgb24gdGhlIHNlYWZsb29yIChWZW50cyBcdTIyNjUgMC40NSBXL21cdTAwQjIpJyxcbiAgICAgICAgY2hlY2s6IChzKSA9PiBzLnZlbnRzVGllciA+PSAyXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2tfcmF0aW8nLFxuICAgICAgICBsYWJlbDogJ1RpcCB0aGUgRnVsY3J1bSB0byBcdTIyNjUgMzAwXHUwMEQ3IG1vcmUgU3VyZmFjZSBQb3dlcicsXG4gICAgICAgIGNoZWNrOiAocykgPT4gcy5wb3dlclJhdGlvID49IDMwMFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdrX3N0YWJsZScsXG4gICAgICAgIGxhYmVsOiAnS2VlcCBUaGVybWFsIFN0YWJpbGl0eSBzYWZlIChcdTIyNjUgNzUlKScsXG4gICAgICAgIGNoZWNrOiAocykgPT4gcy50aGVybWFsU3RhYmlsaXR5ID49IDc1XG4gICAgICB9XG4gICAgXVxuICB9LFxuICB7XG4gICAgaWQ6ICdldXJvcGFfcHJpbWUnLFxuICAgIGluZGV4OiAxLFxuICAgIG5hbWU6ICdFdXJvcGEtUHJpbWUnLFxuICAgIHN1YnRpdGxlOiAnSWN5IFN1YnN1cmZhY2UgTW9vbicsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnQSBmcm96ZW4gb2NlYW4gbW9vbiB3aGVyZSB0aGljayBpY2UgYmxvY2tzIGFsbCBzdXJmYWNlIHN0YXJsaWdodC4gVW5sb2NrIHRoZSBSYWRpb2x5dGljIEljZSBDcnVzdCB0byBmdWVsIGRlZXAtc2VhIGxpZmUgaW4gdG90YWwgZGFya25lc3MhJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ05BU0FcdTIwMTlzIEV1cm9wYSBDbGlwcGVyIG1pc3Npb24gc3R1ZGllcyBKdXBpdGVyXHUyMDE5cyBtb29uIEV1cm9wYSwgd2hlcmUgcmFkaW9seXNpcyBpbiBzdXJmYWNlIGljZSBtYXkgc3VwcGx5IG94aWRhbnRzIHRvIGEgaGlkZGVuIHN1YnN1cmZhY2Ugb2NlYW4uJyxcbiAgICBzdXJmYWNlVW5sb2NrZWQ6IGZhbHNlLFxuICAgIGljZVVubG9ja2VkOiB0cnVlLFxuICAgIHZlbnRzVW5sb2NrZWQ6IHRydWUsXG4gICAgbWF4U3VyZmFjZVc6IDAsXG4gICAgbWF4VmVudHNXOiAxLjgsXG4gICAgbWF4SWNlVzogMC4yMCxcbiAgICBpbml0aWFsU3VyZmFjZVc6IDAsXG4gICAgaW5pdGlhbFZlbnRzVzogMC4yMCxcbiAgICBpbml0aWFsSWNlVzogMC4wMixcbiAgICBzYWZlVmVudExpbWl0VzogMS4xNSxcbiAgICBpY2VDb29saW5nRmFjdG9yOiAxLjQsXG4gICAgaW50cm9Qb3B1cElkOiAndW5sb2NrX2ljZV9jcnVzdCcsXG4gICAgY29tcGxldGlvblRha2Vhd2F5OlxuICAgICAgJ1dpdGggemVybyBzdGFybGlnaHQsIEV1cm9wYS1QcmltZSBjYW5cdTIwMTl0IGdyb3cgZm9yZXN0c1x1MjAxNGJ1dCBwYWlyaW5nIEh5ZHJvdGhlcm1hbCBWZW50cyB3aXRoIFJhZGlvbHl0aWMgSWNlIENydXN0IG94aWRhbnRzIHN1cHBvcnRzIHZpYnJhbnQgTWljcm9iaWFsIE1hdHMgYW5kIFZlbnQgR3JhemVycyEnLFxuICAgIGdvYWxzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZV9pY2UnLFxuICAgICAgICBsYWJlbDogJ0FjdGl2YXRlIFJhZGlvbHl0aWMgSWNlIENydXN0IChcdTIyNjUgODAgbVcvbVx1MDBCMiknLFxuICAgICAgICBjaGVjazogKHMpID0+IHMuaWNlVyA+PSAwLjA4XG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2VfdmVudHMnLFxuICAgICAgICBsYWJlbDogJ1JlYWNoIFZlbnQgR3JhemVycyBvbiB0aGUgc2VhZmxvb3IgKFRpZXIgMispJyxcbiAgICAgICAgY2hlY2s6IChzKSA9PiBzLnZlbnRzVGllciA+PSAyXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2Vfc3RhYmxlJyxcbiAgICAgICAgbGFiZWw6ICdNYWludGFpbiBUaGVybWFsIFN0YWJpbGl0eSBcdTIyNjUgNzUlJyxcbiAgICAgICAgY2hlY2s6IChzKSA9PiBzLnRoZXJtYWxTdGFiaWxpdHkgPj0gNzVcbiAgICAgIH1cbiAgICBdXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BlbGFnaWFfOScsXG4gICAgaW5kZXg6IDIsXG4gICAgbmFtZTogJ1BlbGFnaWEtOScsXG4gICAgc3VidGl0bGU6ICdUaWRhbGx5IEhlYXRlZCBPY2VhbiBXb3JsZCcsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnSW50ZW5zZSB0aWRhbCBmbGV4aW5nIGhhcyBzdXBlcmhlYXRlZCB0aGUgc2VhZmxvb3IgdmVudHMgaW50byBhIFRoZXJtYWwgQWxlcnQhIENvb2wgdGhlIHZlbnRzIGFuZCBiYWxhbmNlIGRpbSB0d2lsaWdodCBzdGFybGlnaHQgd2l0aCByYWRpb2x5dGljIGljZS4nLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnV29ybGRzIG9yYml0aW5nIHJlZC1kd2FyZiBzdGFycyBvZnRlbiBleHBlcmllbmNlIHN0cm9uZyB0aWRhbCBoZWF0aW5nXHUyMDE0Y3JlYXRpbmcgZHJhbWF0aWMgaHlkcm90aGVybWFsIGFjdGl2aXR5IGFsb25nc2lkZSBkaW0gdHdpbGlnaHQgc3RhcmxpZ2h0LicsXG4gICAgc3VyZmFjZVVubG9ja2VkOiB0cnVlLFxuICAgIGljZVVubG9ja2VkOiB0cnVlLFxuICAgIHZlbnRzVW5sb2NrZWQ6IHRydWUsXG4gICAgbWF4U3VyZmFjZVc6IDE2MCxcbiAgICBtYXhWZW50c1c6IDIuOCxcbiAgICBtYXhJY2VXOiAwLjI1LFxuICAgIGluaXRpYWxTdXJmYWNlVzogMjUsXG4gICAgaW5pdGlhbFZlbnRzVzogMi4zNSwgLy8gU3RhcnRzIGluIFRoZXJtYWwgQWxlcnQhXG4gICAgaW5pdGlhbEljZVc6IDAuMDQsXG4gICAgc2FmZVZlbnRMaW1pdFc6IDEuMzUsXG4gICAgaWNlQ29vbGluZ0ZhY3RvcjogMS44LFxuICAgIGludHJvUG9wdXBJZDogJ3dvcmxkX3BlbGFnaWEnLFxuICAgIGNvbXBsZXRpb25UYWtlYXdheTpcbiAgICAgICdZb3UgdGFtZWQgYSBydW5hd2F5IGh5ZHJvdGhlcm1hbCBzdXJnZSEgQmFsYW5jaW5nIHRpZGFsIHZlbnQgaGVhdCwgaWNlIHJhZGlvbHlzaXMsIGFuZCBkaW0gc3RhcmxpZ2h0IGxldCBib3RoIHN1bmxpdCBncm92ZXMgYW5kIGRlZXAgdmVudCBjb2xvbmllcyBjb2V4aXN0IHNhZmVseS4nLFxuICAgIGdvYWxzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAncF9jb29sJyxcbiAgICAgICAgbGFiZWw6ICdSZXNvbHZlIFRoZXJtYWwgQWxlcnQgKFN0YWJpbGl0eSBcdTIyNjUgNzglKScsXG4gICAgICAgIGNoZWNrOiAocykgPT4gcy50aGVybWFsU3RhYmlsaXR5ID49IDc4XG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3Bfc3VyZmFjZScsXG4gICAgICAgIGxhYmVsOiAnR3JvdyBTdXJmYWNlIFR3aWxpZ2h0IEdyb3ZlcyAoU3VyZmFjZSBcdTIyNjUgMTEwIFcvbVx1MDBCMiknLFxuICAgICAgICBjaGVjazogKHMpID0+IHMuc3VyZmFjZVRpZXIgPj0gM1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwX3N1YicsXG4gICAgICAgIGxhYmVsOiAnU3VzdGFpbiBib3RoIFZlbnQgR3JhemVycyAmIEljZSBNaWNyb2JlcycsXG4gICAgICAgIGNoZWNrOiAocykgPT4gcy52ZW50c1RpZXIgPj0gMiAmJiBzLmljZVRpZXIgPj0gMVxuICAgICAgfVxuICAgIF1cbiAgfSxcbiAge1xuICAgIGlkOiAnZXhvYmlvbG9neV9sYWInLFxuICAgIGluZGV4OiAzLFxuICAgIG5hbWU6ICdFeG9iaW9sb2d5IExhYicsXG4gICAgc3VidGl0bGU6ICdGcmVlLU1vZGVsIFdvcmtiZW5jaCcsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnVXNlIHJlYWwgYXN0cm9iaW9sb2d5IHByZXNldHMgb3IgdHVuZSBhbGwgdGhyZWUgZW5lcmd5IHpvbmVzIGZyZWVseSB0byBwcmVkaWN0IG1heGltdW0gZWNvc3lzdGVtIGNvbXBsZXhpdHkgb24gYW55IGFsaWVuIHdvcmxkIScsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdBc3Ryb2Jpb2xvZ2lzdHMgY29tYmluZSBzdGVsbGFyIGZsdXgsIHRpZGFsIGRpc3NpcGF0aW9uLCBhbmQgcmFkaW9seXNpcyBtb2RlbHMgdG8gcHJpb3JpdGl6ZSB3aGljaCBleG9wbGFuZXRzIGFuZCBvY2VhbiBtb29ucyB0byBzZWFyY2ggZm9yIGxpZmUuJyxcbiAgICBzdXJmYWNlVW5sb2NrZWQ6IHRydWUsXG4gICAgaWNlVW5sb2NrZWQ6IHRydWUsXG4gICAgdmVudHNVbmxvY2tlZDogdHJ1ZSxcbiAgICBtYXhTdXJmYWNlVzogNDUwLFxuICAgIG1heFZlbnRzVzogMy4wLFxuICAgIG1heEljZVc6IDAuMzAsXG4gICAgaW5pdGlhbFN1cmZhY2VXOiAyODAsXG4gICAgaW5pdGlhbFZlbnRzVzogMC42NSxcbiAgICBpbml0aWFsSWNlVzogMC4xMCxcbiAgICBzYWZlVmVudExpbWl0VzogMS40NSxcbiAgICBpY2VDb29saW5nRmFjdG9yOiAxLjYsXG4gICAgaW50cm9Qb3B1cElkOiAnd29ybGRfbGFiJyxcbiAgICBpc0xhYjogdHJ1ZSxcbiAgICBjb21wbGV0aW9uVGFrZWF3YXk6XG4gICAgICAnQmlvc3BoZXJlIFByZWRpY3Rpb24gUmVwb3J0IHB1Ymxpc2hlZCEgWW91XHUyMDE5dmUgbWFzdGVyZWQgaG93IHN0YXJsaWdodCwgaHlkcm90aGVybWFsIHZlbnRzLCBhbmQgcmFkaW9seXRpYyBpY2Ugc2hhcGUgYWxpZW4gZWNvc3lzdGVtcyBhY3Jvc3MgdGhlIGNvc21vcy4nLFxuICAgIHByZXNldHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlYXJ0aCcsXG4gICAgICAgIGxhYmVsOiAnRWFydGgtTGlrZSBXb3JsZCcsXG4gICAgICAgIHN1cmZhY2VXOiAzNDAsXG4gICAgICAgIHZlbnRzVzogMC4yNSxcbiAgICAgICAgaWNlVzogMC4wMixcbiAgICAgICAgbm90ZTogJ01hc3NpdmUgc3RhcmxpZ2h0ICh+MSwyNTBcdTAwRDcgdmVudHMpIHBvd2VycyBjb21wbGV4IGZvcmVzdHMgJiBhbmltYWxzLidcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZXVyb3BhJyxcbiAgICAgICAgbGFiZWw6ICdFdXJvcGEgKEljZSBNb29uKScsXG4gICAgICAgIHN1cmZhY2VXOiAwLFxuICAgICAgICB2ZW50c1c6IDAuNTUsXG4gICAgICAgIGljZVc6IDAuMTIsXG4gICAgICAgIG5vdGU6ICdaZXJvIHN1bmxpZ2h0OyBjaGVtb3N5bnRoZXNpcyArIHJhZGlvbHlzaXMgc3VzdGFpbiBtaWNyb2JpYWwgbWF0cyAmIGxvY2FsIHZlbnQgb2FzZXMuJ1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlbmNlbGFkdXMnLFxuICAgICAgICBsYWJlbDogJ0VuY2VsYWR1cyBQbHVtZScsXG4gICAgICAgIHN1cmZhY2VXOiAwLFxuICAgICAgICB2ZW50c1c6IDAuMzUsXG4gICAgICAgIGljZVc6IDAuMDYsXG4gICAgICAgIG5vdGU6ICdHZW50bGUgdGlkYWwgdmVudHMgYmVuZWF0aCBpY2Ugc3VwcG9ydCB0aHJpdmluZyBjaGVtb3N5bnRoZXRpYyBtaWNyb2Jlcy4nXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3JlZGR3YXJmJyxcbiAgICAgICAgbGFiZWw6ICdSZWQtRHdhcmYgVHdpbGlnaHQnLFxuICAgICAgICBzdXJmYWNlVzogMTIwLFxuICAgICAgICB2ZW50c1c6IDEuMjAsXG4gICAgICAgIGljZVc6IDAuMTUsXG4gICAgICAgIG5vdGU6ICdNb2Rlc3Qgc3RhcmxpZ2h0IHBhaXJlZCB3aXRoIGVuZXJnZXRpYyB2ZW50cyBjcmVhdGVzIGEgcmljaCBkdWFsLWJpb21lIHdvcmxkLidcbiAgICAgIH1cbiAgICBdLFxuICAgIGdvYWxzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbGFiX3JlcG9ydCcsXG4gICAgICAgIGxhYmVsOiAnVHVuZSBhbnkgc3RhYmxlIHdvcmxkIChTdGFiaWxpdHkgXHUyMjY1IDcwJSkgYW5kIFB1Ymxpc2ggUmVwb3J0JyxcbiAgICAgICAgY2hlY2s6IChzKSA9PiBzLmxhYlJlcG9ydFB1Ymxpc2hlZCAmJiBzLnRoZXJtYWxTdGFiaWxpdHkgPj0gNzBcbiAgICAgIH1cbiAgICBdXG4gIH1cbl07XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IE1JU1NJT05TIH0gZnJvbSAnLi4vZGF0YS9hc3Ryb2Jpb2xvZ3knO1xuaW1wb3J0IHsgU2NyZWVuTW9kZSwgU2ltdWxhdGlvblN0YXRlLCBUaGVybWFsU3RhdHVzLCBXb3JsZE1pc3Npb24sIFpvbmVJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTaW1FdmVudHMge1xuICBzdGF0ZUNoYW5nZWQ6IChzdGF0ZTogU2ltdWxhdGlvblN0YXRlKSA9PiB2b2lkO1xuICB0aGVybWFsQWxlcnRUcmlnZ2VyZWQ6IChzdGF0ZTogU2ltdWxhdGlvblN0YXRlKSA9PiB2b2lkO1xuICBtaXNzaW9uQ29tcGxldGVkOiAobWlzc2lvbjogV29ybGRNaXNzaW9uLCBzdGF0ZTogU2ltdWxhdGlvblN0YXRlKSA9PiB2b2lkO1xuICBmb3Jlc3RNaWxlc3RvbmU6IChzdGF0ZTogU2ltdWxhdGlvblN0YXRlKSA9PiB2b2lkO1xuICB3b3JsZENoYW5nZWQ6IChtaXNzaW9uOiBXb3JsZE1pc3Npb24sIHN0YXRlOiBTaW11bGF0aW9uU3RhdGUpID0+IHZvaWQ7XG59XG5cbmNvbnN0IFNVUkZBQ0VfVElFUlMgPSBbXG4gICdTdGVyaWxlIC8gRGFyaycsXG4gICdBbGdhbCBGaWxtJyxcbiAgJ01vc3MgJiBTaHJ1YnMnLFxuICAnVHdpbGlnaHQgR3JvdmVzJyxcbiAgJ0NvbXBsZXggRm9yZXN0J1xuXTtcblxuY29uc3QgVkVOVF9USUVSUyA9IFtcbiAgJ0Rvcm1hbnQgVmVudCcsXG4gICdNaWNyb2JpYWwgTWF0cycsXG4gICdUdWJlLVdvcm0gR3JhemVycycsXG4gICdBYnlzc2FsIE9hc2lzJ1xuXTtcblxuY29uc3QgSUNFX1RJRVJTID0gW1xuICAnRnJvemVuIC8gSW5lcnQnLFxuICAnUmFkaW9seXRpYyBNaWNyb2JlcycsXG4gICdSaWNoIE94aWRhbnQgQ3J1c3QnXG5dO1xuXG5leHBvcnQgY2xhc3MgRW5lcmdldGljc01vZGVsIGV4dGVuZHMgRXZlbnRFbWl0dGVyPFNpbUV2ZW50cz4ge1xuICBwdWJsaWMgc3RhdGU6IFNpbXVsYXRpb25TdGF0ZTtcbiAgcHJpdmF0ZSB3YXNUaGVybWFsQWxlcnQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBmb3Jlc3RNaWxlc3RvbmVGaXJlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCk7XG4gICAgY29uc3QgZmlyc3QgPSBNSVNTSU9OU1swXTtcbiAgICB0aGlzLnN0YXRlID0gdGhpcy5idWlsZEluaXRpYWxTdGF0ZShmaXJzdCwgJ3RpdGxlJywgMCwgW10pO1xuICAgIHRoaXMucmVjb21wdXRlSW1tZWRpYXRlKCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0IGN1cnJlbnRNaXNzaW9uKCk6IFdvcmxkTWlzc2lvbiB7XG4gICAgcmV0dXJuIE1JU1NJT05TW3RoaXMuc3RhdGUubWlzc2lvbkluZGV4XSA/PyBNSVNTSU9OU1swXTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRJbml0aWFsU3RhdGUoXG4gICAgbWlzc2lvbjogV29ybGRNaXNzaW9uLFxuICAgIHNjcmVlbjogU2NyZWVuTW9kZSxcbiAgICBzY29yZTogbnVtYmVyLFxuICAgIGNvbXBsZXRlZE1pc3Npb25zOiBzdHJpbmdbXVxuICApOiBTaW11bGF0aW9uU3RhdGUge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW4sXG4gICAgICBtaXNzaW9uSW5kZXg6IG1pc3Npb24uaW5kZXgsXG4gICAgICBtaXNzaW9uSWQ6IG1pc3Npb24uaWQsXG4gICAgICBtaXNzaW9uTmFtZTogYCR7bWlzc2lvbi5uYW1lfSBcdTIwMTQgJHttaXNzaW9uLnN1YnRpdGxlfWAsXG4gICAgICBzY29yZSxcbiAgICAgIGNvbXBsZXRlZE1pc3Npb25zOiBbLi4uY29tcGxldGVkTWlzc2lvbnNdLFxuICAgICAgc3VyZmFjZVc6IG1pc3Npb24uaW5pdGlhbFN1cmZhY2VXLFxuICAgICAgdmVudHNXOiBtaXNzaW9uLmluaXRpYWxWZW50c1csXG4gICAgICBpY2VXOiBtaXNzaW9uLmluaXRpYWxJY2VXLFxuICAgICAgc3Vic3VyZmFjZVc6IG1pc3Npb24uaW5pdGlhbFZlbnRzVyArIG1pc3Npb24uaW5pdGlhbEljZVcsXG4gICAgICB0b3RhbFc6IG1pc3Npb24uaW5pdGlhbFN1cmZhY2VXICsgbWlzc2lvbi5pbml0aWFsVmVudHNXICsgbWlzc2lvbi5pbml0aWFsSWNlVyxcbiAgICAgIHBvd2VyUmF0aW86IDAsXG4gICAgICBmdWxjcnVtQW5nbGVEZWc6IDAsXG4gICAgICB0aGVybWFsU3RhYmlsaXR5OiBtaXNzaW9uLmluaXRpYWxWZW50c1cgPiBtaXNzaW9uLnNhZmVWZW50TGltaXRXID8gNDYgOiA5NixcbiAgICAgIHRoZXJtYWxTdGF0dXM6IG1pc3Npb24uaW5pdGlhbFZlbnRzVyA+IG1pc3Npb24uc2FmZVZlbnRMaW1pdFcgPyAnY3JpdGljYWwnIDogJ3N0YWJsZScsXG4gICAgICB0aGVybWFsTWVzc2FnZTogJ09jZWFuIHRlbXBlcmF0dXJlcyBhcmUgYmFsYW5jZWQgYW5kIHNhZmUgZm9yIGxpZmUuJyxcbiAgICAgIHN1cmZhY2VUaWVyOiAwLFxuICAgICAgdmVudHNUaWVyOiAwLFxuICAgICAgaWNlVGllcjogMCxcbiAgICAgIHN1cmZhY2VUaWVyTGFiZWw6IFNVUkZBQ0VfVElFUlNbMF0sXG4gICAgICB2ZW50c1RpZXJMYWJlbDogVkVOVF9USUVSU1swXSxcbiAgICAgIGljZVRpZXJMYWJlbDogSUNFX1RJRVJTWzBdLFxuICAgICAgYmlvc3BoZXJlTGFiZWw6ICdEb3JtYW50IFdvcmxkJyxcbiAgICAgIGdvYWxzQ29tcGxldGVkOiAwLFxuICAgICAgZ29hbHNUb3RhbDogbWlzc2lvbi5nb2Fscy5sZW5ndGgsXG4gICAgICBtaXNzaW9uQ29tcGxldGU6IGZhbHNlLFxuICAgICAgbGFiUmVwb3J0UHVibGlzaGVkOiBmYWxzZSxcbiAgICAgIGFjdGl2ZVpvbmU6IG51bGxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnJlY29tcHV0ZUltbWVkaWF0ZSgpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5zdGF0ZSk7XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0TWlzc2lvbihpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDAsIE1hdGgubWluKE1JU1NJT05TLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgY29uc3QgbWlzc2lvbiA9IE1JU1NJT05TW2NsYW1wZWRdO1xuICAgIHRoaXMud2FzVGhlcm1hbEFsZXJ0ID0gZmFsc2U7XG4gICAgdGhpcy5zdGF0ZSA9IHRoaXMuYnVpbGRJbml0aWFsU3RhdGUoXG4gICAgICBtaXNzaW9uLFxuICAgICAgdGhpcy5zdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScgPyAncGxheWluZycgOiB0aGlzLnN0YXRlLnNjcmVlbixcbiAgICAgIHRoaXMuc3RhdGUuc2NvcmUsXG4gICAgICB0aGlzLnN0YXRlLmNvbXBsZXRlZE1pc3Npb25zXG4gICAgKTtcbiAgICB0aGlzLnJlY29tcHV0ZUltbWVkaWF0ZSgpO1xuICAgIHRoaXMuZW1pdCgnd29ybGRDaGFuZ2VkJywgbWlzc2lvbiwgdGhpcy5zdGF0ZSk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLnN0YXRlKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRab25lV2F0dGFnZSh6b25lOiBab25lSWQsIHdhdHRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBtID0gdGhpcy5jdXJyZW50TWlzc2lvbjtcbiAgICBpZiAoem9uZSA9PT0gJ3N1cmZhY2UnICYmIG0uc3VyZmFjZVVubG9ja2VkKSB7XG4gICAgICB0aGlzLnN0YXRlLnN1cmZhY2VXID0gTWF0aC5tYXgoMCwgTWF0aC5taW4obS5tYXhTdXJmYWNlVywgTWF0aC5yb3VuZCh3YXR0cykpKTtcbiAgICB9IGVsc2UgaWYgKHpvbmUgPT09ICd2ZW50cycgJiYgbS52ZW50c1VubG9ja2VkKSB7XG4gICAgICB0aGlzLnN0YXRlLnZlbnRzVyA9IE1hdGgubWF4KDAsIE1hdGgubWluKG0ubWF4VmVudHNXLCBNYXRoLnJvdW5kKHdhdHRzICogMTAwKSAvIDEwMCkpO1xuICAgIH0gZWxzZSBpZiAoem9uZSA9PT0gJ2ljZScgJiYgbS5pY2VVbmxvY2tlZCkge1xuICAgICAgdGhpcy5zdGF0ZS5pY2VXID0gTWF0aC5tYXgoMCwgTWF0aC5taW4obS5tYXhJY2VXLCBNYXRoLnJvdW5kKHdhdHRzICogMTAwMCkgLyAxMDAwKSk7XG4gICAgfVxuICAgIHRoaXMuc3RhdGUuYWN0aXZlWm9uZSA9IHpvbmU7XG4gICAgdGhpcy5yZWNvbXB1dGVJbW1lZGlhdGUoKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuc3RhdGUpO1xuICB9XG5cbiAgcHVibGljIGFwcGx5TGFiUHJlc2V0KHByZXNldElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBtID0gdGhpcy5jdXJyZW50TWlzc2lvbjtcbiAgICBjb25zdCBwcmVzZXQgPSBtLnByZXNldHM/LmZpbmQoKHApID0+IHAuaWQgPT09IHByZXNldElkKTtcbiAgICBpZiAoIXByZXNldCkgcmV0dXJuO1xuICAgIHRoaXMuc3RhdGUuc3VyZmFjZVcgPSBNYXRoLm1pbihtLm1heFN1cmZhY2VXLCBwcmVzZXQuc3VyZmFjZVcpO1xuICAgIHRoaXMuc3RhdGUudmVudHNXID0gTWF0aC5taW4obS5tYXhWZW50c1csIHByZXNldC52ZW50c1cpO1xuICAgIHRoaXMuc3RhdGUuaWNlVyA9IE1hdGgubWluKG0ubWF4SWNlVywgcHJlc2V0LmljZVcpO1xuICAgIHRoaXMuc3RhdGUubGFiUmVwb3J0UHVibGlzaGVkID0gZmFsc2U7XG4gICAgdGhpcy5yZWNvbXB1dGVJbW1lZGlhdGUoKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuc3RhdGUpO1xuICB9XG5cbiAgcHVibGljIHB1Ymxpc2hMYWJSZXBvcnQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN1cnJlbnRNaXNzaW9uLmlzTGFiKSByZXR1cm47XG4gICAgdGhpcy5zdGF0ZS5sYWJSZXBvcnRQdWJsaXNoZWQgPSB0cnVlO1xuICAgIHRoaXMucmVjb21wdXRlSW1tZWRpYXRlKCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLnN0YXRlKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRBY3RpdmVab25lKHpvbmU6IFpvbmVJZCB8IG51bGwpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5hY3RpdmVab25lICE9PSB6b25lKSB7XG4gICAgICB0aGlzLnN0YXRlLmFjdGl2ZVpvbmUgPSB6b25lO1xuICAgICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLnN0YXRlKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdFNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4xLCBNYXRoLm1heCgwLjAwMSwgZHRTZWNvbmRzKSk7XG4gICAgY29uc3QgbSA9IHRoaXMuY3VycmVudE1pc3Npb247XG5cbiAgICAvLyBFZmZlY3RpdmUgc2FmZSB2ZW50IGxpbWl0IGluY3JlYXNlcyBzbGlnaHRseSB3aXRoIHJhZGlvbHl0aWMgaWNlIGNpcmN1bGF0aW9uXG4gICAgY29uc3QgZWZmZWN0aXZlU2FmZUxpbWl0ID0gbS5zYWZlVmVudExpbWl0VyArIHRoaXMuc3RhdGUuaWNlVyAqIG0uaWNlQ29vbGluZ0ZhY3RvcjtcbiAgICBjb25zdCBvdmVybG9hZCA9IE1hdGgubWF4KDAsIHRoaXMuc3RhdGUudmVudHNXIC0gZWZmZWN0aXZlU2FmZUxpbWl0KTtcblxuICAgIGxldCB0YXJnZXRTdGFiaWxpdHkgPSA5ODtcbiAgICBpZiAob3ZlcmxvYWQgPiAwKSB7XG4gICAgICB0YXJnZXRTdGFiaWxpdHkgPSBNYXRoLm1heCgxMiwgOTUgLSBvdmVybG9hZCAqIDYyKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc3RhdGUudmVudHNXID4gZWZmZWN0aXZlU2FmZUxpbWl0ICogMC44NSkge1xuICAgICAgdGFyZ2V0U3RhYmlsaXR5ID0gODQ7XG4gICAgfVxuXG4gICAgLy8gU21vb3RoIHRoZXJtYWwgaW5lcnRpYVxuICAgIGNvbnN0IHJhdGUgPSB0YXJnZXRTdGFiaWxpdHkgPCB0aGlzLnN0YXRlLnRoZXJtYWxTdGFiaWxpdHkgPyAyLjQgOiAzLjI7XG4gICAgdGhpcy5zdGF0ZS50aGVybWFsU3RhYmlsaXR5ICs9ICh0YXJnZXRTdGFiaWxpdHkgLSB0aGlzLnN0YXRlLnRoZXJtYWxTdGFiaWxpdHkpICogTWF0aC5taW4oMSwgZHQgKiByYXRlKTtcbiAgICB0aGlzLnN0YXRlLnRoZXJtYWxTdGFiaWxpdHkgPSBNYXRoLnJvdW5kKHRoaXMuc3RhdGUudGhlcm1hbFN0YWJpbGl0eSAqIDEwKSAvIDEwO1xuXG4gICAgLy8gU21vb3RoIGZ1bGNydW0gYW5nbGUgZGFtcGluZ1xuICAgIGNvbnN0IHRhcmdldEFuZ2xlID0gdGhpcy5jb21wdXRlVGFyZ2V0RnVsY3J1bUFuZ2xlKCk7XG4gICAgdGhpcy5zdGF0ZS5mdWxjcnVtQW5nbGVEZWcgKz0gKHRhcmdldEFuZ2xlIC0gdGhpcy5zdGF0ZS5mdWxjcnVtQW5nbGVEZWcpICogTWF0aC5taW4oMSwgZHQgKiA3KTtcblxuICAgIHRoaXMuZXZhbHVhdGVUaWVyc0FuZEdvYWxzKCk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLnN0YXRlKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZVRhcmdldEZ1bGNydW1BbmdsZSgpOiBudW1iZXIge1xuICAgIGNvbnN0IHMgPSB0aGlzLnN0YXRlLnN1cmZhY2VXO1xuICAgIGNvbnN0IHN1YiA9IHRoaXMuc3RhdGUuc3Vic3VyZmFjZVc7XG4gICAgaWYgKHMgPD0gMC4wMDEgJiYgc3ViIDw9IDAuMDAxKSByZXR1cm4gMDtcbiAgICBpZiAocyA8PSAwLjAwMSkgcmV0dXJuIDIyOyAvLyB0aWx0cyByaWdodCB0b3dhcmQgc3Vic3VyZmFjZVxuICAgIGlmIChzdWIgPD0gMC4wMDEpIHJldHVybiAtMjU7IC8vIHRpbHRzIGxlZnQgdG93YXJkIHN0YXJsaWdodFxuICAgIGNvbnN0IGxvZ1JhdGlvID0gTWF0aC5sb2cxMChzIC8gc3ViKTsgLy8gZS5nLiwgcmF0aW8gMTAwMCAtPiArMywgcmF0aW8gMSAtPiAwLCByYXRpbyAwLjEgLT4gLTFcbiAgICBjb25zdCBhbmdsZSA9IC1NYXRoLm1heCgtMjUsIE1hdGgubWluKDI1LCBsb2dSYXRpbyAqIDkuNSkpO1xuICAgIHJldHVybiBhbmdsZTtcbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlSW1tZWRpYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUuc3Vic3VyZmFjZVcgPSBNYXRoLnJvdW5kKCh0aGlzLnN0YXRlLnZlbnRzVyArIHRoaXMuc3RhdGUuaWNlVykgKiAxMDAwKSAvIDEwMDA7XG4gICAgdGhpcy5zdGF0ZS50b3RhbFcgPSBNYXRoLnJvdW5kKCh0aGlzLnN0YXRlLnN1cmZhY2VXICsgdGhpcy5zdGF0ZS5zdWJzdXJmYWNlVykgKiAxMDAwKSAvIDEwMDA7XG4gICAgdGhpcy5zdGF0ZS5wb3dlclJhdGlvID1cbiAgICAgIHRoaXMuc3RhdGUuc3Vic3VyZmFjZVcgPiAwLjAwMDFcbiAgICAgICAgPyBNYXRoLnJvdW5kKCh0aGlzLnN0YXRlLnN1cmZhY2VXIC8gdGhpcy5zdGF0ZS5zdWJzdXJmYWNlVykgKiAxMCkgLyAxMFxuICAgICAgICA6IHRoaXMuc3RhdGUuc3VyZmFjZVcgPiAwXG4gICAgICAgICAgPyA5OTk5XG4gICAgICAgICAgOiAwO1xuXG4gICAgdGhpcy5zdGF0ZS5mdWxjcnVtQW5nbGVEZWcgPSB0aGlzLmNvbXB1dGVUYXJnZXRGdWxjcnVtQW5nbGUoKTtcblxuICAgIC8vIFVwZGF0ZSB0YXJnZXQgc3RhYmlsaXR5IHNsaWdodGx5IHJpZ2h0IGF3YXkgc28gaW1tZWRpYXRlIHNsaWRlcnMgZmVlbCByZXNwb25zaXZlXG4gICAgY29uc3QgbSA9IHRoaXMuY3VycmVudE1pc3Npb247XG4gICAgY29uc3QgZWZmZWN0aXZlU2FmZUxpbWl0ID0gbS5zYWZlVmVudExpbWl0VyArIHRoaXMuc3RhdGUuaWNlVyAqIG0uaWNlQ29vbGluZ0ZhY3RvcjtcbiAgICBjb25zdCBvdmVybG9hZCA9IE1hdGgubWF4KDAsIHRoaXMuc3RhdGUudmVudHNXIC0gZWZmZWN0aXZlU2FmZUxpbWl0KTtcbiAgICBjb25zdCB0YXJnZXRTdGFiaWxpdHkgPSBvdmVybG9hZCA+IDAgPyBNYXRoLm1heCgxMiwgOTUgLSBvdmVybG9hZCAqIDYyKSA6IDk2O1xuICAgIHRoaXMuc3RhdGUudGhlcm1hbFN0YWJpbGl0eSA9XG4gICAgICBNYXRoLnJvdW5kKCh0aGlzLnN0YXRlLnRoZXJtYWxTdGFiaWxpdHkgKiAwLjU1ICsgdGFyZ2V0U3RhYmlsaXR5ICogMC40NSkgKiAxMCkgLyAxMDtcblxuICAgIHRoaXMuZXZhbHVhdGVUaWVyc0FuZEdvYWxzKCk7XG4gIH1cblxuICBwcml2YXRlIGV2YWx1YXRlVGllcnNBbmRHb2FscygpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5zdGF0ZTtcbiAgICBjb25zdCBtID0gdGhpcy5jdXJyZW50TWlzc2lvbjtcblxuICAgIC8vIFRoZXJtYWwgc3RhdHVzXG4gICAgbGV0IHN0YXR1czogVGhlcm1hbFN0YXR1cyA9ICdzdGFibGUnO1xuICAgIGxldCBtc2cgPSAnU2VhZmxvb3IgdmVudCBoZWF0IGlzIGJhbGFuY2VkIGFuZCBzYWZlIGZvciBsaWZlLic7XG4gICAgaWYgKHMudGhlcm1hbFN0YWJpbGl0eSA8IDQ4KSB7XG4gICAgICBzdGF0dXMgPSAnY3JpdGljYWwnO1xuICAgICAgbXNnID0gJ0NSSVRJQ0FMIEhFQVQhIFZlbnQgcGx1bWVzIGFyZSBib2lsaW5nIHRoZSBzZWFmbG9vciBcdTIwMTQgbG93ZXIgVmVudCBXYXR0YWdlIG5vdyEnO1xuICAgIH0gZWxzZSBpZiAocy50aGVybWFsU3RhYmlsaXR5IDwgNzIpIHtcbiAgICAgIHN0YXR1cyA9ICd3YXJuaW5nJztcbiAgICAgIG1zZyA9ICdUaGVybWFsIEFsZXJ0ISBWZW50cyBhcmUgcnVubmluZyBob3QgXHUyMDE0IGRpYWwgYmFjayBWZW50IFdhdHRhZ2Ugb3IgYm9vc3QgSWNlIGNpcmN1bGF0aW9uLic7XG4gICAgfVxuICAgIHMudGhlcm1hbFN0YXR1cyA9IHN0YXR1cztcbiAgICBzLnRoZXJtYWxNZXNzYWdlID0gbXNnO1xuXG4gICAgY29uc3QgaXNBbGVydE5vdyA9IHN0YXR1cyA9PT0gJ3dhcm5pbmcnIHx8IHN0YXR1cyA9PT0gJ2NyaXRpY2FsJztcbiAgICBpZiAoaXNBbGVydE5vdyAmJiAhdGhpcy53YXNUaGVybWFsQWxlcnQgJiYgcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy53YXNUaGVybWFsQWxlcnQgPSB0cnVlO1xuICAgICAgdGhpcy5lbWl0KCd0aGVybWFsQWxlcnRUcmlnZ2VyZWQnLCBzKTtcbiAgICB9IGVsc2UgaWYgKCFpc0FsZXJ0Tm93KSB7XG4gICAgICB0aGlzLndhc1RoZXJtYWxBbGVydCA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIFN1cmZhY2UgQ29tcGxleGl0eSBUaWVyXG4gICAgbGV0IHNUaWVyID0gMDtcbiAgICBpZiAocy5zdXJmYWNlVyA+PSAyNjApIHNUaWVyID0gNDtcbiAgICBlbHNlIGlmIChzLnN1cmZhY2VXID49IDExMCkgc1RpZXIgPSAzO1xuICAgIGVsc2UgaWYgKHMuc3VyZmFjZVcgPj0gMzUpIHNUaWVyID0gMjtcbiAgICBlbHNlIGlmIChzLnN1cmZhY2VXID49IDgpIHNUaWVyID0gMTtcbiAgICBzLnN1cmZhY2VUaWVyID0gc1RpZXI7XG4gICAgcy5zdXJmYWNlVGllckxhYmVsID0gU1VSRkFDRV9USUVSU1tzVGllcl07XG5cbiAgICAvLyBJY2UgQ3J1c3QgVGllclxuICAgIGxldCBpVGllciA9IDA7XG4gICAgaWYgKHMuaWNlVyA+PSAwLjEyKSBpVGllciA9IDI7XG4gICAgZWxzZSBpZiAocy5pY2VXID49IDAuMDQpIGlUaWVyID0gMTtcbiAgICBzLmljZVRpZXIgPSBpVGllcjtcbiAgICBzLmljZVRpZXJMYWJlbCA9IElDRV9USUVSU1tpVGllcl07XG5cbiAgICAvLyBIeWRyb3RoZXJtYWwgVmVudCBUaWVyIChwZW5hbGl6ZWQgaWYgY3JpdGljYWxseSBvdmVyaGVhdGluZywgYm9vc3RlZCBieSBpY2Ugb3hpZGFudHMpXG4gICAgY29uc3Qgb3hpZGFudEJvbnVzID0gcy5pY2VXID49IDAuMDYgPyAwLjI1IDogMDtcbiAgICBjb25zdCBlZmZlY3RpdmVWZW50VyA9IHMudmVudHNXICsgb3hpZGFudEJvbnVzO1xuICAgIGxldCB2VGllciA9IDA7XG4gICAgaWYgKHMudGhlcm1hbFN0YWJpbGl0eSA8IDM4KSB7XG4gICAgICB2VGllciA9IHMudmVudHNXID4gMC4wNSA/IDEgOiAwOyAvLyBUb28gaG90IGZvciBncmF6ZXJzIVxuICAgIH0gZWxzZSBpZiAoZWZmZWN0aXZlVmVudFcgPj0gMS4wNSkge1xuICAgICAgdlRpZXIgPSAzO1xuICAgIH0gZWxzZSBpZiAoZWZmZWN0aXZlVmVudFcgPj0gMC40NSkge1xuICAgICAgdlRpZXIgPSAyO1xuICAgIH0gZWxzZSBpZiAoZWZmZWN0aXZlVmVudFcgPj0gMC4wOCkge1xuICAgICAgdlRpZXIgPSAxO1xuICAgIH1cbiAgICBzLnZlbnRzVGllciA9IHZUaWVyO1xuICAgIHMudmVudHNUaWVyTGFiZWwgPSBWRU5UX1RJRVJTW3ZUaWVyXTtcblxuICAgIC8vIE92ZXJhbGwgQmlvc3BoZXJlIExhYmVsXG4gICAgaWYgKHNUaWVyID49IDQpIHtcbiAgICAgIHMuYmlvc3BoZXJlTGFiZWwgPSAnQ29tcGxleCBGb3Jlc3QgQmlvc3BoZXJlJztcbiAgICB9IGVsc2UgaWYgKHNUaWVyID49IDMgJiYgdlRpZXIgPj0gMikge1xuICAgICAgcy5iaW9zcGhlcmVMYWJlbCA9ICdEdWFsLUJpb21lIEZvb2QgV2ViJztcbiAgICB9IGVsc2UgaWYgKHNUaWVyID49IDMpIHtcbiAgICAgIHMuYmlvc3BoZXJlTGFiZWwgPSAnU3VubGl0IEdyb3ZlIEVjb3N5c3RlbSc7XG4gICAgfSBlbHNlIGlmICh2VGllciA+PSAyIHx8IHNUaWVyID49IDIpIHtcbiAgICAgIHMuYmlvc3BoZXJlTGFiZWwgPSAnU2ltcGxlIEdyYXplcnMgJiBNYXRzJztcbiAgICB9IGVsc2UgaWYgKHZUaWVyID49IDEgfHwgaVRpZXIgPj0gMSB8fCBzVGllciA+PSAxKSB7XG4gICAgICBzLmJpb3NwaGVyZUxhYmVsID0gJ01pY3JvYmlhbCBNYXRzJztcbiAgICB9IGVsc2Uge1xuICAgICAgcy5iaW9zcGhlcmVMYWJlbCA9ICdEb3JtYW50IFdvcmxkJztcbiAgICB9XG5cbiAgICBpZiAoc1RpZXIgPj0gNCAmJiAhdGhpcy5mb3Jlc3RNaWxlc3RvbmVGaXJlZCAmJiBzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmZvcmVzdE1pbGVzdG9uZUZpcmVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuZW1pdCgnZm9yZXN0TWlsZXN0b25lJywgcyk7XG4gICAgfVxuXG4gICAgLy8gR29hbHNcbiAgICBsZXQgZG9uZUNvdW50ID0gMDtcbiAgICBmb3IgKGNvbnN0IGcgb2YgbS5nb2Fscykge1xuICAgICAgaWYgKGcuY2hlY2socykpIGRvbmVDb3VudCsrO1xuICAgIH1cbiAgICBzLmdvYWxzQ29tcGxldGVkID0gZG9uZUNvdW50O1xuICAgIHMuZ29hbHNUb3RhbCA9IG0uZ29hbHMubGVuZ3RoO1xuXG4gICAgY29uc3QgYWxsRG9uZSA9IGRvbmVDb3VudCA9PT0gbS5nb2Fscy5sZW5ndGggJiYgbS5nb2Fscy5sZW5ndGggPiAwO1xuICAgIGlmIChhbGxEb25lICYmICFzLm1pc3Npb25Db21wbGV0ZSAmJiBzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBzLm1pc3Npb25Db21wbGV0ZSA9IHRydWU7XG4gICAgICBpZiAoIXMuY29tcGxldGVkTWlzc2lvbnMuaW5jbHVkZXMobS5pZCkpIHtcbiAgICAgICAgcy5jb21wbGV0ZWRNaXNzaW9ucy5wdXNoKG0uaWQpO1xuICAgICAgICBzLnNjb3JlICs9IDI1MDtcbiAgICAgIH1cbiAgICAgIHRoaXMuZW1pdCgnbWlzc2lvbkNvbXBsZXRlZCcsIG0sIHMpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIENPTkNFUFRfUE9QVVBTLFxuICBHTE9TU0FSWSxcbiAgTUlTU0lPTlMsXG4gIFRVVE9SSUFMX1NURVBTXG59IGZyb20gJy4uL2RhdGEvYXN0cm9iaW9sb2d5JztcbmltcG9ydCB7IFNvdW5kTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvL1NvdW5kTWFuYWdlcic7XG5pbXBvcnQgeyBFbmVyZ2V0aWNzTW9kZWwgfSBmcm9tICcuLi9zaW0vRW5lcmdldGljc01vZGVsJztcbmltcG9ydCB7IENvbmNlcHRQb3B1cCwgU2ltdWxhdGlvblN0YXRlLCBXb3JsZE1pc3Npb24sIFpvbmVJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIHJvb3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGVsOiBFbmVyZ2V0aWNzTW9kZWw7XG4gIHByaXZhdGUgc291bmQ6IFNvdW5kTWFuYWdlcjtcblxuICAvLyBUdXRvcmlhbCAmIFBvcHVwIHN0YXRlXG4gIHB1YmxpYyB0dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIHR1dG9yaWFsSW5kZXggPSAwO1xuICBwcml2YXRlIHNlZW5Qb3B1cHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBhY3RpdmVNb2RhbDogJ25vbmUnIHwgJ3R1dG9yaWFsJyB8ICdjb25jZXB0JyB8ICdnbG9zc2FyeScgfCAnd29ybGRzJyB8ICdjb21wbGV0ZScgPSAnbm9uZSc7XG4gIHByaXZhdGUgYWN0aXZlQ29uY2VwdDogQ29uY2VwdFBvcHVwIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZm9jdXNlZEdsb3NzYXJ5SWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGNvbXBsZXRlZE1pc3Npb25EYXRhOiBXb3JsZE1pc3Npb24gfCBudWxsID0gbnVsbDtcblxuICAvLyBDYWNoZWQgRE9NIHJlZmVyZW5jZXMgZm9yIHNtb290aCA2MGZwcyB1cGRhdGVzIHdpdGhvdXQgcmVjcmVhdGluZyBzbGlkZXJzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ2FtZXBsYXlIdWQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRvcmlhbENvYWNoITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxCYWNrZHJvcCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsQ2FyZCE6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgd29ybGRCdG5MYWJlbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJpb3NwaGVyZUJhZGdlITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2NvcmVSZWFkb3V0ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbXV0ZUJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZnVsY3J1bUJlYW0hOiBTVkdHRWxlbWVudDtcbiAgcHJpdmF0ZSBmdWxjcnVtUmF0aW9QaWxsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZnVsY3J1bVN1blZhbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZ1bGNydW1TdWJWYWwhOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHRoZXJtYWxDYXJkITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGhlcm1hbFBjdCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRoZXJtYWxGaWxsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGhlcm1hbE1zZyE6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgZ29hbExpc3QhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBsYWJBY3Rpb25zV3JhcCE6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgc3VyZmFjZUNhcmQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdXJmYWNlVmFsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VyZmFjZVNsaWRlciE6IEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VyZmFjZVRpZXJFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1cmZhY2VNaW51cyE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHN1cmZhY2VQbHVzITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBpY2VDYXJkITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaWNlVmFsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaWNlU2xpZGVyITogSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBpY2VUaWVyRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBpY2VNaW51cyE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGljZVBsdXMhOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHZlbnRzQ2FyZCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZlbnRzVmFsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmVudHNTbGlkZXIhOiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHZlbnRzVGllckVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmVudHNNaW51cyE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHZlbnRzUGx1cyE6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKHJvb3Q6IEhUTUxFbGVtZW50LCBtb2RlbDogRW5lcmdldGljc01vZGVsLCBzb3VuZDogU291bmRNYW5hZ2VyKSB7XG4gICAgdGhpcy5yb290ID0gcm9vdDtcbiAgICB0aGlzLm1vZGVsID0gbW9kZWw7XG4gICAgdGhpcy5zb3VuZCA9IHNvdW5kO1xuICAgIHRoaXMuYnVpbGREb20oKTtcbiAgICB0aGlzLmJpbmRNb2RlbEV2ZW50cygpO1xuICAgIHRoaXMucmVuZGVyU3RhdGUodGhpcy5tb2RlbC5zdGF0ZSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkRG9tKCk6IHZvaWQge1xuICAgIHRoaXMucm9vdC5pbm5lckhUTUwgPSBgXG4gICAgICA8IS0tIFRpdGxlIE92ZXJsYXkgLS0+XG4gICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtb3ZlcmxheVwiIGlkPVwidGl0bGUtb3ZlcmxheVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtY2FyZFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1leWVicm93XCI+QXN0cm9iaW9sb2d5IEVuZXJnZXRpY3MgTW9kZWxlcjwvZGl2PlxuICAgICAgICAgIDxoMSBjbGFzcz1cInRpdGxlLWhlYWRpbmdcIj5TVEFSTElHSFQgdnMuIFNFQUZMT09SPC9oMT5cbiAgICAgICAgICA8cCBjbGFzcz1cInRpdGxlLXN1YlwiPlxuICAgICAgICAgICAgQ29tcGFyZSBnb2xkZW4gc3VyZmFjZSBzdGFybGlnaHQgYWdhaW5zdCBkZWVwLW9jZWFuIGh5ZHJvdGhlcm1hbCB2ZW50cyBhbmQgaWN5IGNydXN0cy5cbiAgICAgICAgICAgIEJ1ZGdldCBiaW9sb2dpY2FsIHdhdHRhZ2UgdG8gcHJlZGljdCBob3cgY29tcGxleCBhbGllbiBlY29zeXN0ZW1zIGNhbiBncm93IVxuICAgICAgICAgIDwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtcGlsbHNcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGl0bGUtcGlsbFwiPlN1bmxpdCBGb3Jlc3RzIHZzLiBBYnlzc2FsIFZlbnRzPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0aXRsZS1waWxsXCI+SW50ZXJhY3RpdmUgQmFsYW5jZSBGdWxjcnVtPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0aXRsZS1waWxsXCI+Sy0xMiBTY2llbmNlIEdsb3NzYXJ5PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tcHJpbWFyeSBpbnRlcmFjdGl2ZVwiIGlkPVwiYnRuLXN0YXJ0LWdhbWVcIj5MYXVuY2ggTWlzc2lvbjwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuXG4gICAgICA8IS0tIE1haW4gR2FtZXBsYXkgSFVEIC0tPlxuICAgICAgPGRpdiBpZD1cImdhbWVwbGF5LWh1ZFwiIHN0eWxlPVwiZGlzcGxheTpub25lOyBmbGV4LWRpcmVjdGlvbjpjb2x1bW47IGp1c3RpZnktY29udGVudDpzcGFjZS1iZXR3ZWVuOyBoZWlnaHQ6MTAwJTsgd2lkdGg6MTAwJTtcIj5cbiAgICAgICAgPCEtLSBUb3AgQmFyIC0tPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidG9wLWJhclwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0b3AtbGVmdC1ncm91cFwiPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cIndvcmxkLWJ0biBpbnRlcmFjdGl2ZVwiIGlkPVwiYnRuLXdvcmxkc1wiIHRpdGxlPVwiU3dpdGNoIEFsaWVuIFdvcmxkXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGlkPVwid29ybGQtYnRuLWxhYmVsXCI+S2VwbGVyLTQ0MmI8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIHN0eWxlPVwiZm9udC1zaXplOjExcHg7IG9wYWNpdHk6MC44O1wiPlx1MjVCQzwvc3Bhbj5cbiAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1jaGlwXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYmlvc3BoZXJlLWJhZGdlXCIgaWQ9XCJiaW9zcGhlcmUtYmFkZ2VcIj5NaWNyb2JpYWwgTWF0czwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1jaGlwXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2NvcmUtcmVhZG91dFwiIGlkPVwic2NvcmUtcmVhZG91dFwiPjAgUFRTPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRvcC1yaWdodC1ncm91cFwiPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImljb24tYnRuIGludGVyYWN0aXZlXCIgaWQ9XCJidG4tZ2xvc3NhcnlcIiB0aXRsZT1cIlNjaWVuY2UgR2xvc3NhcnlcIj5HbG9zc2FyeTwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImljb24tYnRuIGludGVyYWN0aXZlXCIgaWQ9XCJidG4tdHV0b3JpYWxcIiB0aXRsZT1cIlJlcGxheSBUdXRvcmlhbFwiPkd1aWRlPC9idXR0b24+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaWNvbi1idG4gaW50ZXJhY3RpdmVcIiBpZD1cImJ0bi1tdXRlXCIgdGl0bGU9XCJUb2dnbGUgQXVkaW9cIj5Tb3VuZDogT248L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPCEtLSBNaWRkbGUgUm93OiBCYWxhbmNlIEZ1bGNydW0gKyBUaGVybWFsIEFsZXJ0ICYgR29hbHMgLS0+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtaWQtcm93XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImxlZnQtY29sdW1uXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwicGFuZWwtY2FyZCBpbnRlcmFjdGl2ZVwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicGFuZWwtaGVhZGVyXCI+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJwYW5lbC10aXRsZVwiPkJhbGFuY2UgU2NhbGUgRnVsY3J1bTwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwidGVybS1saW5rXCIgZGF0YS10ZXJtPVwid2F0dGFnZVwiIHN0eWxlPVwid2hpdGUtc3BhY2U6bm93cmFwO1wiPlcvbVx1MDBCMj88L2J1dHRvbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJmdWxjcnVtLXdyYXBcIj5cbiAgICAgICAgICAgICAgICA8c3ZnIGNsYXNzPVwiZnVsY3J1bS1zdmdcIiB2aWV3Qm94PVwiMCAwIDIyMCA4MlwiIGFyaWEtbGFiZWw9XCJTdGFybGlnaHQgdnMgU3Vic3VyZmFjZSBCYWxhbmNlIFNjYWxlXCI+XG4gICAgICAgICAgICAgICAgICA8IS0tIEZ1bGNydW0gQmFzZSAtLT5cbiAgICAgICAgICAgICAgICAgIDxwb2x5Z29uIHBvaW50cz1cIjExMCw0NCA5Niw3NCAxMjQsNzRcIiBmaWxsPVwiIzNhNWM4YVwiIHN0cm9rZT1cIiM3OGQyZmZcIiBzdHJva2Utd2lkdGg9XCIxLjVcIiAvPlxuICAgICAgICAgICAgICAgICAgPHJlY3QgeD1cIjg2XCIgeT1cIjc0XCIgd2lkdGg9XCI0OFwiIGhlaWdodD1cIjZcIiByeD1cIjNcIiBmaWxsPVwiIzIzM2I1ZVwiIC8+XG4gICAgICAgICAgICAgICAgICA8IS0tIFRpbHRpbmcgQmVhbSBHcm91cCAtLT5cbiAgICAgICAgICAgICAgICAgIDxnIGlkPVwiZnVsY3J1bS1iZWFtXCIgdHJhbnNmb3JtPVwicm90YXRlKDAgMTEwIDQ0KVwiPlxuICAgICAgICAgICAgICAgICAgICA8bGluZSB4MT1cIjI2XCIgeTE9XCI0NFwiIHgyPVwiMTk0XCIgeTI9XCI0NFwiIHN0cm9rZT1cIiNlNGYyZmZcIiBzdHJva2Utd2lkdGg9XCI0XCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiIC8+XG4gICAgICAgICAgICAgICAgICAgIDwhLS0gTGVmdCBQYW46IFN0YXJsaWdodCAtLT5cbiAgICAgICAgICAgICAgICAgICAgPGxpbmUgeDE9XCIzNFwiIHkxPVwiNDRcIiB4Mj1cIjM0XCIgeTI9XCI1OVwiIHN0cm9rZT1cIiNmZmNjNWNcIiBzdHJva2Utd2lkdGg9XCIxLjVcIiAvPlxuICAgICAgICAgICAgICAgICAgICA8cGF0aCBkPVwiTTE2LDU5IFEzNCw3MCA1Miw1OSBaXCIgZmlsbD1cIiNmZmNjNWNcIiBvcGFjaXR5PVwiMC45XCIgLz5cbiAgICAgICAgICAgICAgICAgICAgPGNpcmNsZSBjeD1cIjM0XCIgY3k9XCIzMFwiIHI9XCI4XCIgZmlsbD1cIiNmZmUwOGFcIiAvPlxuICAgICAgICAgICAgICAgICAgICA8IS0tIFJpZ2h0IFBhbjogU3Vic3VyZmFjZSAtLT5cbiAgICAgICAgICAgICAgICAgICAgPGxpbmUgeDE9XCIxODZcIiB5MT1cIjQ0XCIgeDI9XCIxODZcIiB5Mj1cIjU5XCIgc3Ryb2tlPVwiIzRjZTJmZlwiIHN0cm9rZS13aWR0aD1cIjEuNVwiIC8+XG4gICAgICAgICAgICAgICAgICAgIDxwYXRoIGQ9XCJNMTY4LDU5IFExODYsNzAgMjA0LDU5IFpcIiBmaWxsPVwiIzRjZTJmZlwiIG9wYWNpdHk9XCIwLjlcIiAvPlxuICAgICAgICAgICAgICAgICAgICA8cG9seWdvbiBwb2ludHM9XCIxODYsMjMgMTc4LDM2IDE5NCwzNlwiIGZpbGw9XCIjNGNlMmZmXCIgLz5cbiAgICAgICAgICAgICAgICAgIDwvZz5cbiAgICAgICAgICAgICAgICAgIDxjaXJjbGUgY3g9XCIxMTBcIiBjeT1cIjQ0XCIgcj1cIjQuNVwiIGZpbGw9XCIjZmZlMDhhXCIgc3Ryb2tlPVwiIzBiMTYyYVwiIHN0cm9rZS13aWR0aD1cIjEuNVwiIC8+XG4gICAgICAgICAgICAgICAgPC9zdmc+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImZ1bGNydW0tbnVtYmVyc1wiPlxuICAgICAgICAgICAgICAgICAgPHNwYW4gc3R5bGU9XCJjb2xvcjojZmZlMDhhO1wiPlx1MjYwMCA8c3BhbiBpZD1cImZ1bGNydW0tc3VuLXZhbFwiPjYwIFc8L3NwYW4+PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgPHNwYW4gc3R5bGU9XCJjb2xvcjojNGNlMmZmO1wiPlx1RDgzQ1x1REYwQiA8c3BhbiBpZD1cImZ1bGNydW0tc3ViLXZhbFwiPjAuMjUgVzwvc3Bhbj48L3NwYW4+XG4gICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImZ1bGNydW0tcmF0aW8tcGlsbFwiIGlkPVwiZnVsY3J1bS1yYXRpby1waWxsXCI+MjQwXHUwMEQ3IFN1cmZhY2UgUG93ZXI8L2Rpdj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjZW50ZXItY29sdW1uXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwidHV0b3JpYWwtY29hY2ggaGlkZGVuXCIgaWQ9XCJ0dXRvcmlhbC1jb2FjaFwiPjwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgPGRpdiBjbGFzcz1cInJpZ2h0LWNvbHVtblwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBhbmVsLWNhcmQgdGhlcm1hbC1jYXJkIGludGVyYWN0aXZlXCIgaWQ9XCJ0aGVybWFsLWNhcmRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBhbmVsLWhlYWRlclwiPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicGFuZWwtdGl0bGVcIj5UaGVybWFsIFN0YWJpbGl0eTwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNjb3JlLXJlYWRvdXRcIiBpZD1cInRoZXJtYWwtcGN0XCIgc3R5bGU9XCJjb2xvcjojNGRlMDlkO1wiPjk2JTwvc3Bhbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRlci10cmFja1wiPlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRlci1maWxsXCIgaWQ9XCJ0aGVybWFsLWZpbGxcIj48L2Rpdj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aGVybWFsLW1zZ1wiIGlkPVwidGhlcm1hbC1tc2dcIj5TZWFmbG9vciB2ZW50IGhlYXQgaXMgYmFsYW5jZWQgYW5kIHNhZmUgZm9yIGxpZmUuPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBhbmVsLWNhcmQgaW50ZXJhY3RpdmVcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBhbmVsLWhlYWRlclwiPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicGFuZWwtdGl0bGVcIj5NaXNzaW9uIEdvYWxzPC9zcGFuPlxuICAgICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJ0ZXJtLWxpbmtcIiBkYXRhLXRlcm09XCJ0cm9waGljXCI+VHJvcGhpYyBMZXZlbHM/PC9idXR0b24+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8dWwgY2xhc3M9XCJnb2FsLWxpc3RcIiBpZD1cImdvYWwtbGlzdFwiPjwvdWw+XG4gICAgICAgICAgICAgIDxkaXYgaWQ9XCJsYWItYWN0aW9ucy13cmFwXCIgc3R5bGU9XCJkaXNwbGF5Om5vbmU7IG1hcmdpbi10b3A6OHB4O1wiPjwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDwhLS0gQm90dG9tIFdhdHRhZ2UgU2xpZGVyIERvY2sgLS0+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXJzLWRvY2tcIj5cbiAgICAgICAgICA8IS0tIFBob3Rvc3ludGhldGljIFN1cmZhY2UgLS0+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInpvbmUtY2FyZCBzdXJmYWNlIGludGVyYWN0aXZlXCIgaWQ9XCJ6b25lLWNhcmQtc3VyZmFjZVwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInpvbmUtdG9wXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiem9uZS1uYW1lXCI+XHUyNjAwIFBob3Rvc3ludGhldGljIFN1cmZhY2U8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiem9uZS13YXR0XCIgaWQ9XCJ2YWwtc3VyZmFjZVwiPjYwIFcvbVx1MDBCMjwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNsaWRlci1yb3dcIj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInN0ZXAtYnRuXCIgaWQ9XCJtaW51cy1zdXJmYWNlXCIgYXJpYS1sYWJlbD1cIkRlY3JlYXNlIFN1cmZhY2UgV2F0dGFnZVwiPlx1MjIxMjwvYnV0dG9uPlxuICAgICAgICAgICAgICA8aW5wdXQgdHlwZT1cInJhbmdlXCIgY2xhc3M9XCJ3YXR0LXNsaWRlclwiIGlkPVwic2xpZGVyLXN1cmZhY2VcIiBtaW49XCIwXCIgbWF4PVwiNDAwXCIgc3RlcD1cIjVcIiB2YWx1ZT1cIjYwXCIgLz5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInN0ZXAtYnRuXCIgaWQ9XCJwbHVzLXN1cmZhY2VcIiBhcmlhLWxhYmVsPVwiSW5jcmVhc2UgU3VyZmFjZSBXYXR0YWdlXCI+KzwvYnV0dG9uPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiem9uZS1ib3R0b21cIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0aWVyLXBpbGxcIiBpZD1cInRpZXItc3VyZmFjZVwiPk1vc3MgJiBTaHJ1YnM8L3NwYW4+XG4gICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJ0ZXJtLWxpbmtcIiBkYXRhLXRlcm09XCJwaG90b3N5bnRoZXNpc1wiPlBob3Rvc3ludGhlc2lzPzwvYnV0dG9uPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICA8IS0tIFJhZGlvbHl0aWMgSWNlIENydXN0IC0tPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ6b25lLWNhcmQgaWNlIGludGVyYWN0aXZlXCIgaWQ9XCJ6b25lLWNhcmQtaWNlXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiem9uZS10b3BcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ6b25lLW5hbWVcIj5cdTI3NDQgUmFkaW9seXRpYyBJY2UgQ3J1c3Q8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiem9uZS13YXR0XCIgaWQ9XCJ2YWwtaWNlXCI+MCBtVy9tXHUwMEIyPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2xpZGVyLXJvd1wiPlxuICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwic3RlcC1idG5cIiBpZD1cIm1pbnVzLWljZVwiIGFyaWEtbGFiZWw9XCJEZWNyZWFzZSBJY2UgV2F0dGFnZVwiPlx1MjIxMjwvYnV0dG9uPlxuICAgICAgICAgICAgICA8aW5wdXQgdHlwZT1cInJhbmdlXCIgY2xhc3M9XCJ3YXR0LXNsaWRlclwiIGlkPVwic2xpZGVyLWljZVwiIG1pbj1cIjBcIiBtYXg9XCIyMDBcIiBzdGVwPVwiNVwiIHZhbHVlPVwiMFwiIC8+XG4gICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJzdGVwLWJ0blwiIGlkPVwicGx1cy1pY2VcIiBhcmlhLWxhYmVsPVwiSW5jcmVhc2UgSWNlIFdhdHRhZ2VcIj4rPC9idXR0b24+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ6b25lLWJvdHRvbVwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInRpZXItcGlsbCBkb3JtYW50XCIgaWQ9XCJ0aWVyLWljZVwiPkxvY2tlZCBvbiB0aGlzIFdvcmxkPC9zcGFuPlxuICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwidGVybS1saW5rXCIgZGF0YS10ZXJtPVwicmFkaW9seXNpc1wiPlJhZGlvbHlzaXM/PC9idXR0b24+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgIDwhLS0gVGlkYWwtVmVudCBTZWFmbG9vciAtLT5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiem9uZS1jYXJkIHZlbnRzIGludGVyYWN0aXZlXCIgaWQ9XCJ6b25lLWNhcmQtdmVudHNcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ6b25lLXRvcFwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInpvbmUtbmFtZVwiPlx1RDgzQ1x1REYwQiBUaWRhbC1WZW50IFNlYWZsb29yPC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInpvbmUtd2F0dFwiIGlkPVwidmFsLXZlbnRzXCI+MC4yNSBXL21cdTAwQjI8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzbGlkZXItcm93XCI+XG4gICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJzdGVwLWJ0blwiIGlkPVwibWludXMtdmVudHNcIiBhcmlhLWxhYmVsPVwiRGVjcmVhc2UgVmVudCBXYXR0YWdlXCI+XHUyMjEyPC9idXR0b24+XG4gICAgICAgICAgICAgIDxpbnB1dCB0eXBlPVwicmFuZ2VcIiBjbGFzcz1cIndhdHQtc2xpZGVyXCIgaWQ9XCJzbGlkZXItdmVudHNcIiBtaW49XCIwXCIgbWF4PVwiMjAwXCIgc3RlcD1cIjVcIiB2YWx1ZT1cIjI1XCIgLz5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInN0ZXAtYnRuXCIgaWQ9XCJwbHVzLXZlbnRzXCIgYXJpYS1sYWJlbD1cIkluY3JlYXNlIFZlbnQgV2F0dGFnZVwiPis8L2J1dHRvbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInpvbmUtYm90dG9tXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGllci1waWxsXCIgaWQ9XCJ0aWVyLXZlbnRzXCI+TWljcm9iaWFsIE1hdHM8L3NwYW4+XG4gICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJ0ZXJtLWxpbmtcIiBkYXRhLXRlcm09XCJjaGVtb3N5bnRoZXNpc1wiPkNoZW1vc3ludGhlc2lzPzwvYnV0dG9uPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG5cbiAgICAgIDwhLS0gU2hhcmVkIE1vZGFsIEJhY2tkcm9wIChUdXRvcmlhbCAvIENvbmNlcHQgUG9wdXBzIC8gR2xvc3NhcnkgLyBXb3JsZHMgLyBDb21wbGV0ZSkgLS0+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3AgaGlkZGVuXCIgaWQ9XCJtb2RhbC1iYWNrZHJvcFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FyZFwiIGlkPVwibW9kYWwtY2FyZFwiPjwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIC8vIENhY2hlIHJlZnNcbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHRoaXMucSgnI3RpdGxlLW92ZXJsYXknKTtcbiAgICB0aGlzLmdhbWVwbGF5SHVkID0gdGhpcy5xKCcjZ2FtZXBsYXktaHVkJyk7XG4gICAgdGhpcy50dXRvcmlhbENvYWNoID0gdGhpcy5xKCcjdHV0b3JpYWwtY29hY2gnKTtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AgPSB0aGlzLnEoJyNtb2RhbC1iYWNrZHJvcCcpO1xuICAgIHRoaXMubW9kYWxDYXJkID0gdGhpcy5xKCcjbW9kYWwtY2FyZCcpO1xuXG4gICAgdGhpcy53b3JsZEJ0bkxhYmVsID0gdGhpcy5xKCcjd29ybGQtYnRuLWxhYmVsJyk7XG4gICAgdGhpcy5iaW9zcGhlcmVCYWRnZSA9IHRoaXMucSgnI2Jpb3NwaGVyZS1iYWRnZScpO1xuICAgIHRoaXMuc2NvcmVSZWFkb3V0ID0gdGhpcy5xKCcjc2NvcmUtcmVhZG91dCcpO1xuICAgIHRoaXMubXV0ZUJ0biA9IHRoaXMucSgnI2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmZ1bGNydW1CZWFtID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNmdWxjcnVtLWJlYW0nKSBhcyBTVkdHRWxlbWVudDtcbiAgICB0aGlzLmZ1bGNydW1SYXRpb1BpbGwgPSB0aGlzLnEoJyNmdWxjcnVtLXJhdGlvLXBpbGwnKTtcbiAgICB0aGlzLmZ1bGNydW1TdW5WYWwgPSB0aGlzLnEoJyNmdWxjcnVtLXN1bi12YWwnKTtcbiAgICB0aGlzLmZ1bGNydW1TdWJWYWwgPSB0aGlzLnEoJyNmdWxjcnVtLXN1Yi12YWwnKTtcblxuICAgIHRoaXMudGhlcm1hbENhcmQgPSB0aGlzLnEoJyN0aGVybWFsLWNhcmQnKTtcbiAgICB0aGlzLnRoZXJtYWxQY3QgPSB0aGlzLnEoJyN0aGVybWFsLXBjdCcpO1xuICAgIHRoaXMudGhlcm1hbEZpbGwgPSB0aGlzLnEoJyN0aGVybWFsLWZpbGwnKTtcbiAgICB0aGlzLnRoZXJtYWxNc2cgPSB0aGlzLnEoJyN0aGVybWFsLW1zZycpO1xuXG4gICAgdGhpcy5nb2FsTGlzdCA9IHRoaXMucSgnI2dvYWwtbGlzdCcpO1xuICAgIHRoaXMubGFiQWN0aW9uc1dyYXAgPSB0aGlzLnEoJyNsYWItYWN0aW9ucy13cmFwJyk7XG5cbiAgICB0aGlzLnN1cmZhY2VDYXJkID0gdGhpcy5xKCcjem9uZS1jYXJkLXN1cmZhY2UnKTtcbiAgICB0aGlzLnN1cmZhY2VWYWwgPSB0aGlzLnEoJyN2YWwtc3VyZmFjZScpO1xuICAgIHRoaXMuc3VyZmFjZVNsaWRlciA9IHRoaXMucSgnI3NsaWRlci1zdXJmYWNlJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICB0aGlzLnN1cmZhY2VUaWVyRWwgPSB0aGlzLnEoJyN0aWVyLXN1cmZhY2UnKTtcbiAgICB0aGlzLnN1cmZhY2VNaW51cyA9IHRoaXMucSgnI21pbnVzLXN1cmZhY2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnN1cmZhY2VQbHVzID0gdGhpcy5xKCcjcGx1cy1zdXJmYWNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmljZUNhcmQgPSB0aGlzLnEoJyN6b25lLWNhcmQtaWNlJyk7XG4gICAgdGhpcy5pY2VWYWwgPSB0aGlzLnEoJyN2YWwtaWNlJyk7XG4gICAgdGhpcy5pY2VTbGlkZXIgPSB0aGlzLnEoJyNzbGlkZXItaWNlJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICB0aGlzLmljZVRpZXJFbCA9IHRoaXMucSgnI3RpZXItaWNlJyk7XG4gICAgdGhpcy5pY2VNaW51cyA9IHRoaXMucSgnI21pbnVzLWljZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuaWNlUGx1cyA9IHRoaXMucSgnI3BsdXMtaWNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLnZlbnRzQ2FyZCA9IHRoaXMucSgnI3pvbmUtY2FyZC12ZW50cycpO1xuICAgIHRoaXMudmVudHNWYWwgPSB0aGlzLnEoJyN2YWwtdmVudHMnKTtcbiAgICB0aGlzLnZlbnRzU2xpZGVyID0gdGhpcy5xKCcjc2xpZGVyLXZlbnRzJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICB0aGlzLnZlbnRzVGllckVsID0gdGhpcy5xKCcjdGllci12ZW50cycpO1xuICAgIHRoaXMudmVudHNNaW51cyA9IHRoaXMucSgnI21pbnVzLXZlbnRzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy52ZW50c1BsdXMgPSB0aGlzLnEoJyNwbHVzLXZlbnRzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmJpbmREb21FdmVudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcShzZWxlY3Rvcjogc3RyaW5nKTogSFRNTEVsZW1lbnQge1xuICAgIHJldHVybiB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcihzZWxlY3RvcikgYXMgSFRNTEVsZW1lbnQ7XG4gIH1cblxuICBwcml2YXRlIGJpbmREb21FdmVudHMoKTogdm9pZCB7XG4gICAgLy8gTGF1bmNoIE1pc3Npb24gYnV0dG9uIChhbHNvIGFjY2VwdHMgdGFwcGluZyBhbnl3aGVyZSBvbiB0aXRsZSBjYXJkIGlmIGRlc2lyZWQpXG4gICAgY29uc3Qgc3RhcnRCdG4gPSB0aGlzLnEoJyNidG4tc3RhcnQtZ2FtZScpO1xuICAgIHN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5nYW1lcGxheUh1ZC5zdHlsZS5kaXNwbGF5ID0gJ2ZsZXgnO1xuICAgICAgdGhpcy5tb2RlbC5zdGFydEdhbWUoKTtcbiAgICAgIHRoaXMuc3RhcnRUdXRvcmlhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5xKCcjYnRuLXdvcmxkcycpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMub3Blbldvcmxkc01vZGFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnEoJyNidG4tZ2xvc3NhcnknKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLm9wZW5HbG9zc2FyeU1vZGFsKG51bGwpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5xKCcjYnRuLXR1dG9yaWFsJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zdGFydFR1dG9yaWFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5tdXRlQnRuLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU291bmQ6IE9mZicgOiAnU291bmQ6IE9uJztcbiAgICB9KTtcblxuICAgIC8vIEdsb3NzYXJ5IHRlcm0gbGlua3MgaW5zaWRlIEhVRFxuICAgIHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignW2RhdGEtdGVybV0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgICAgY29uc3QgdGVybUlkID0gYnRuLmRhdGFzZXQudGVybSB8fCBudWxsO1xuICAgICAgICB0aGlzLm9wZW5HbG9zc2FyeU1vZGFsKHRlcm1JZCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIFN1cmZhY2Ugc2xpZGVyICYgYnV0dG9uc1xuICAgIHRoaXMuc3VyZmFjZVNsaWRlci5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheVRpY2soKTtcbiAgICAgIHRoaXMubW9kZWwuc2V0Wm9uZVdhdHRhZ2UoJ3N1cmZhY2UnLCBOdW1iZXIodGhpcy5zdXJmYWNlU2xpZGVyLnZhbHVlKSk7XG4gICAgfSk7XG4gICAgdGhpcy5zdXJmYWNlTWludXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlUaWNrKCk7XG4gICAgICB0aGlzLm1vZGVsLnNldFpvbmVXYXR0YWdlKCdzdXJmYWNlJywgdGhpcy5tb2RlbC5zdGF0ZS5zdXJmYWNlVyAtIDIwKTtcbiAgICB9KTtcbiAgICB0aGlzLnN1cmZhY2VQbHVzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5VGljaygpO1xuICAgICAgdGhpcy5tb2RlbC5zZXRab25lV2F0dGFnZSgnc3VyZmFjZScsIHRoaXMubW9kZWwuc3RhdGUuc3VyZmFjZVcgKyAyMCk7XG4gICAgfSk7XG5cbiAgICAvLyBJY2Ugc2xpZGVyIChzdG9yZWQgaW4gbVcgaW4gc2xpZGVyOiAwLi4zMDAgLT4gMC4uMC4zMCBXKVxuICAgIHRoaXMuaWNlU2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5VGljaygpO1xuICAgICAgdGhpcy5tb2RlbC5zZXRab25lV2F0dGFnZSgnaWNlJywgTnVtYmVyKHRoaXMuaWNlU2xpZGVyLnZhbHVlKSAvIDEwMDApO1xuICAgIH0pO1xuICAgIHRoaXMuaWNlTWludXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlUaWNrKCk7XG4gICAgICB0aGlzLm1vZGVsLnNldFpvbmVXYXR0YWdlKCdpY2UnLCB0aGlzLm1vZGVsLnN0YXRlLmljZVcgLSAwLjAyKTtcbiAgICB9KTtcbiAgICB0aGlzLmljZVBsdXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlUaWNrKCk7XG4gICAgICB0aGlzLm1vZGVsLnNldFpvbmVXYXR0YWdlKCdpY2UnLCB0aGlzLm1vZGVsLnN0YXRlLmljZVcgKyAwLjAyKTtcbiAgICB9KTtcblxuICAgIC8vIFZlbnRzIHNsaWRlciAoc3RvcmVkIGluIGNlbnRpLXdhdHRzOiAwLi4zMDAgLT4gMC4uMy4wMCBXKVxuICAgIHRoaXMudmVudHNTbGlkZXIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlUaWNrKCk7XG4gICAgICB0aGlzLm1vZGVsLnNldFpvbmVXYXR0YWdlKCd2ZW50cycsIE51bWJlcih0aGlzLnZlbnRzU2xpZGVyLnZhbHVlKSAvIDEwMCk7XG4gICAgfSk7XG4gICAgdGhpcy52ZW50c01pbnVzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5VGljaygpO1xuICAgICAgdGhpcy5tb2RlbC5zZXRab25lV2F0dGFnZSgndmVudHMnLCB0aGlzLm1vZGVsLnN0YXRlLnZlbnRzVyAtIDAuMSk7XG4gICAgfSk7XG4gICAgdGhpcy52ZW50c1BsdXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlUaWNrKCk7XG4gICAgICB0aGlzLm1vZGVsLnNldFpvbmVXYXR0YWdlKCd2ZW50cycsIHRoaXMubW9kZWwuc3RhdGUudmVudHNXICsgMC4xKTtcbiAgICB9KTtcblxuICAgIC8vIENsZWFyIHpvbmUgaGlnaGxpZ2h0IHdoZW4gcG9pbnRlciByZWxlYXNlZFxuICAgIGNvbnN0IGNsZWFySGlnaGxpZ2h0ID0gKCkgPT4gdGhpcy5tb2RlbC5zZXRBY3RpdmVab25lKG51bGwpO1xuICAgIHRoaXMuc3VyZmFjZVNsaWRlci5hZGRFdmVudExpc3RlbmVyKCdjaGFuZ2UnLCBjbGVhckhpZ2hsaWdodCk7XG4gICAgdGhpcy5pY2VTbGlkZXIuYWRkRXZlbnRMaXN0ZW5lcignY2hhbmdlJywgY2xlYXJIaWdobGlnaHQpO1xuICAgIHRoaXMudmVudHNTbGlkZXIuYWRkRXZlbnRMaXN0ZW5lcignY2hhbmdlJywgY2xlYXJIaWdobGlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kTW9kZWxFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RlbC5vbignc3RhdGVDaGFuZ2VkJywgKHN0YXRlKSA9PiB7XG4gICAgICB0aGlzLnJlbmRlclN0YXRlKHN0YXRlKTtcbiAgICB9KTtcblxuICAgIHRoaXMubW9kZWwub24oJ3RoZXJtYWxBbGVydFRyaWdnZXJlZCcsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUFsZXJ0KCk7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0UG9wdXBPbmNlKCd0aGVybWFsX2FsZXJ0Jyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm1vZGVsLm9uKCdmb3Jlc3RNaWxlc3RvbmUnLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDaGltZSgpO1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdFBvcHVwT25jZSgndHJvcGhpY19mb3Jlc3QnKTtcbiAgICB9KTtcblxuICAgIHRoaXMubW9kZWwub24oJ3dvcmxkQ2hhbmdlZCcsIChtaXNzaW9uKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDaGltZSgpO1xuICAgICAgaWYgKG1pc3Npb24uaW50cm9Qb3B1cElkKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRQb3B1cE9uY2UobWlzc2lvbi5pbnRyb1BvcHVwSWQpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5tb2RlbC5vbignbWlzc2lvbkNvbXBsZXRlZCcsIChtaXNzaW9uKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDb21wbGV0ZSgpO1xuICAgICAgdGhpcy5jb21wbGV0ZWRNaXNzaW9uRGF0YSA9IG1pc3Npb247XG4gICAgICB0aGlzLm9wZW5Db21wbGV0ZU1vZGFsKG1pc3Npb24pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTdGF0ZShzdGF0ZTogU2ltdWxhdGlvblN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgbSA9IHRoaXMubW9kZWwuY3VycmVudE1pc3Npb247XG5cbiAgICB0aGlzLndvcmxkQnRuTGFiZWwudGV4dENvbnRlbnQgPSBtLm5hbWU7XG4gICAgdGhpcy5iaW9zcGhlcmVCYWRnZS50ZXh0Q29udGVudCA9IHN0YXRlLmJpb3NwaGVyZUxhYmVsO1xuICAgIHRoaXMuc2NvcmVSZWFkb3V0LnRleHRDb250ZW50ID0gYCR7c3RhdGUuc2NvcmV9IFBUU2A7XG4gICAgdGhpcy5tdXRlQnRuLnRleHRDb250ZW50ID0gdGhpcy5zb3VuZC5pc011dGVkKCkgPyAnU291bmQ6IE9mZicgOiAnU291bmQ6IE9uJztcblxuICAgIC8vIEZ1bGNydW0gYmVhbSByb3RhdGlvbiAmIG51bWJlcnNcbiAgICB0aGlzLmZ1bGNydW1CZWFtLnNldEF0dHJpYnV0ZSgndHJhbnNmb3JtJywgYHJvdGF0ZSgke3N0YXRlLmZ1bGNydW1BbmdsZURlZy50b0ZpeGVkKDEpfSAxMTAgNDQpYCk7XG4gICAgdGhpcy5mdWxjcnVtU3VuVmFsLnRleHRDb250ZW50ID0gYCR7c3RhdGUuc3VyZmFjZVd9IFdgO1xuICAgIHRoaXMuZnVsY3J1bVN1YlZhbC50ZXh0Q29udGVudCA9XG4gICAgICBzdGF0ZS5zdWJzdXJmYWNlVyA8IDAuMVxuICAgICAgICA/IGAke01hdGgucm91bmQoc3RhdGUuc3Vic3VyZmFjZVcgKiAxMDAwKX0gbVdgXG4gICAgICAgIDogYCR7c3RhdGUuc3Vic3VyZmFjZVcudG9GaXhlZCgyKX0gV2A7XG5cbiAgICBpZiAoc3RhdGUuc3VyZmFjZVcgPD0gMCkge1xuICAgICAgdGhpcy5mdWxjcnVtUmF0aW9QaWxsLnRleHRDb250ZW50ID0gJ1N1YnN1cmZhY2UgT25seSBcdTIwMTQgMCBXIFN0YXJsaWdodCc7XG4gICAgICB0aGlzLmZ1bGNydW1SYXRpb1BpbGwuY2xhc3NMaXN0LmFkZCgnc3Vic3VyZmFjZScpO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUuc3Vic3VyZmFjZVcgPD0gMC4wMDEpIHtcbiAgICAgIHRoaXMuZnVsY3J1bVJhdGlvUGlsbC50ZXh0Q29udGVudCA9ICcxMDAlIFN1cmZhY2UgU3RhcmxpZ2h0IFBvd2VyJztcbiAgICAgIHRoaXMuZnVsY3J1bVJhdGlvUGlsbC5jbGFzc0xpc3QucmVtb3ZlKCdzdWJzdXJmYWNlJyk7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5wb3dlclJhdGlvID49IDEpIHtcbiAgICAgIGNvbnN0IHJvdW5kZWQgPSBzdGF0ZS5wb3dlclJhdGlvID49IDEwMCA/IE1hdGgucm91bmQoc3RhdGUucG93ZXJSYXRpbykudG9Mb2NhbGVTdHJpbmcoKSA6IHN0YXRlLnBvd2VyUmF0aW8udG9GaXhlZCgxKTtcbiAgICAgIHRoaXMuZnVsY3J1bVJhdGlvUGlsbC50ZXh0Q29udGVudCA9IGAke3JvdW5kZWR9XHUwMEQ3IE1vcmUgU3VyZmFjZSBQb3dlciFgO1xuICAgICAgdGhpcy5mdWxjcnVtUmF0aW9QaWxsLmNsYXNzTGlzdC5yZW1vdmUoJ3N1YnN1cmZhY2UnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgaW52ID0gKDEgLyBNYXRoLm1heCgwLjAwMSwgc3RhdGUucG93ZXJSYXRpbykpLnRvRml4ZWQoMSk7XG4gICAgICB0aGlzLmZ1bGNydW1SYXRpb1BpbGwudGV4dENvbnRlbnQgPSBgJHtpbnZ9XHUwMEQ3IE1vcmUgU3Vic3VyZmFjZSBQb3dlcmA7XG4gICAgICB0aGlzLmZ1bGNydW1SYXRpb1BpbGwuY2xhc3NMaXN0LmFkZCgnc3Vic3VyZmFjZScpO1xuICAgIH1cblxuICAgIC8vIFRoZXJtYWwgc3RhYmlsaXR5XG4gICAgY29uc3Qgc3RhYiA9IE1hdGgucm91bmQoc3RhdGUudGhlcm1hbFN0YWJpbGl0eSk7XG4gICAgdGhpcy50aGVybWFsUGN0LnRleHRDb250ZW50ID0gYCR7c3RhYn0lYDtcbiAgICB0aGlzLnRoZXJtYWxGaWxsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5tYXgoNCwgTWF0aC5taW4oMTAwLCBzdGFiKSl9JWA7XG4gICAgdGhpcy50aGVybWFsTXNnLnRleHRDb250ZW50ID0gc3RhdGUudGhlcm1hbE1lc3NhZ2U7XG5cbiAgICB0aGlzLnRoZXJtYWxDYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ3dhcm5pbmcnLCAnY3JpdGljYWwnKTtcbiAgICBpZiAoc3RhdGUudGhlcm1hbFN0YXR1cyA9PT0gJ2NyaXRpY2FsJykge1xuICAgICAgdGhpcy50aGVybWFsQ2FyZC5jbGFzc0xpc3QuYWRkKCdjcml0aWNhbCcpO1xuICAgICAgdGhpcy50aGVybWFsUGN0LnN0eWxlLmNvbG9yID0gJyNmZjU0NTQnO1xuICAgICAgdGhpcy50aGVybWFsRmlsbC5zdHlsZS5iYWNrZ3JvdW5kID0gJ2xpbmVhci1ncmFkaWVudCg5MGRlZywgI2ZmM2IzYiwgI2ZmOGE0YyknO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUudGhlcm1hbFN0YXR1cyA9PT0gJ3dhcm5pbmcnKSB7XG4gICAgICB0aGlzLnRoZXJtYWxDYXJkLmNsYXNzTGlzdC5hZGQoJ3dhcm5pbmcnKTtcbiAgICAgIHRoaXMudGhlcm1hbFBjdC5zdHlsZS5jb2xvciA9ICcjZmZhZDQyJztcbiAgICAgIHRoaXMudGhlcm1hbEZpbGwuc3R5bGUuYmFja2dyb3VuZCA9ICdsaW5lYXItZ3JhZGllbnQoOTBkZWcsICNmZjk5MzMsICNmZmQ1NGYpJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50aGVybWFsUGN0LnN0eWxlLmNvbG9yID0gJyM0ZGUwOWQnO1xuICAgICAgdGhpcy50aGVybWFsRmlsbC5zdHlsZS5iYWNrZ3JvdW5kID0gJ2xpbmVhci1ncmFkaWVudCg5MGRlZywgIzNkZTA5YSwgIzViZThmZiknO1xuICAgIH1cblxuICAgIC8vIE1pc3Npb24gZ29hbHMgY2hlY2tsaXN0XG4gICAgdGhpcy5nb2FsTGlzdC5pbm5lckhUTUwgPSBtLmdvYWxzXG4gICAgICAubWFwKChnKSA9PiB7XG4gICAgICAgIGNvbnN0IGRvbmUgPSBnLmNoZWNrKHN0YXRlKTtcbiAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICA8bGkgY2xhc3M9XCJnb2FsLWl0ZW0gJHtkb25lID8gJ2RvbmUnIDogJyd9XCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImdvYWwtY2hlY2tcIj4ke2RvbmUgPyAnXHUyNzEzJyA6ICcnfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuPiR7Zy5sYWJlbH08L3NwYW4+XG4gICAgICAgICAgPC9saT5cbiAgICAgICAgYDtcbiAgICAgIH0pXG4gICAgICAuam9pbignJyk7XG5cbiAgICAvLyBMYWIgbW9kZSBwcmVzZXRzICYgUHVibGlzaCBSZXBvcnQgYnV0dG9uXG4gICAgaWYgKG0uaXNMYWIgJiYgbS5wcmVzZXRzKSB7XG4gICAgICB0aGlzLmxhYkFjdGlvbnNXcmFwLnN0eWxlLmRpc3BsYXkgPSAnYmxvY2snO1xuICAgICAgaWYgKCF0aGlzLmxhYkFjdGlvbnNXcmFwLmRhdGFzZXQuYnVpbHQpIHtcbiAgICAgICAgdGhpcy5sYWJBY3Rpb25zV3JhcC5kYXRhc2V0LmJ1aWx0ID0gJzEnO1xuICAgICAgICB0aGlzLmxhYkFjdGlvbnNXcmFwLmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibGFiLWJhclwiPlxuICAgICAgICAgICAgJHttLnByZXNldHMubWFwKChwKSA9PiBgPGJ1dHRvbiBjbGFzcz1cImxhYi1jaGlwXCIgZGF0YS1wcmVzZXQ9XCIke3AuaWR9XCI+JHtwLmxhYmVsfTwvYnV0dG9uPmApLmpvaW4oJycpfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tcHJpbWFyeVwiIGlkPVwiYnRuLXB1Ymxpc2gtcmVwb3J0XCIgc3R5bGU9XCJ3aWR0aDoxMDAlOyBtYXJnaW4tdG9wOjhweDsgcGFkZGluZzo5cHggMTJweDsgZm9udC1zaXplOjE0cHg7IG1pbi1oZWlnaHQ6NDBweDtcIj5cbiAgICAgICAgICAgIFB1Ymxpc2ggQmlvc3BoZXJlIFJlcG9ydFxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICBgO1xuICAgICAgICB0aGlzLmxhYkFjdGlvbnNXcmFwLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCdbZGF0YS1wcmVzZXRdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgICAgICAgIHRoaXMubW9kZWwuYXBwbHlMYWJQcmVzZXQoYnRuLmRhdGFzZXQucHJlc2V0IHx8ICcnKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMubGFiQWN0aW9uc1dyYXAucXVlcnlTZWxlY3RvcignI2J0bi1wdWJsaXNoLXJlcG9ydCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICB0aGlzLnNvdW5kLnBsYXlDaGltZSgpO1xuICAgICAgICAgIHRoaXMubW9kZWwucHVibGlzaExhYlJlcG9ydCgpO1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5sYWJBY3Rpb25zV3JhcC5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICAgICAgZGVsZXRlIHRoaXMubGFiQWN0aW9uc1dyYXAuZGF0YXNldC5idWlsdDtcbiAgICB9XG5cbiAgICAvLyBTbGlkZXJzIHN5bmNcbiAgICAvLyAxLiBTdXJmYWNlXG4gICAgdGhpcy5zdXJmYWNlQ2FyZC5jbGFzc0xpc3QudG9nZ2xlKCdsb2NrZWQnLCAhbS5zdXJmYWNlVW5sb2NrZWQpO1xuICAgIHRoaXMuc3VyZmFjZVNsaWRlci5tYXggPSBTdHJpbmcoTWF0aC5tYXgoMSwgbS5tYXhTdXJmYWNlVykpO1xuICAgIHRoaXMuc3VyZmFjZVNsaWRlci52YWx1ZSA9IFN0cmluZyhzdGF0ZS5zdXJmYWNlVyk7XG4gICAgdGhpcy5zdXJmYWNlU2xpZGVyLmRpc2FibGVkID0gIW0uc3VyZmFjZVVubG9ja2VkO1xuICAgIHRoaXMuc3VyZmFjZU1pbnVzLmRpc2FibGVkID0gIW0uc3VyZmFjZVVubG9ja2VkO1xuICAgIHRoaXMuc3VyZmFjZVBsdXMuZGlzYWJsZWQgPSAhbS5zdXJmYWNlVW5sb2NrZWQ7XG4gICAgdGhpcy5zdXJmYWNlVmFsLnRleHRDb250ZW50ID0gbS5zdXJmYWNlVW5sb2NrZWQgPyBgJHtzdGF0ZS5zdXJmYWNlV30gVy9tXHUwMEIyYCA6ICcwIFcgKEJsb2NrZWQpJztcbiAgICB0aGlzLnN1cmZhY2VUaWVyRWwudGV4dENvbnRlbnQgPSBtLnN1cmZhY2VVbmxvY2tlZCA/IHN0YXRlLnN1cmZhY2VUaWVyTGFiZWwgOiAnSWNlIEJsb2NrcyBTdGFybGlnaHQnO1xuICAgIHRoaXMuc3VyZmFjZVRpZXJFbC5jbGFzc0xpc3QudG9nZ2xlKCdkb3JtYW50JywgIW0uc3VyZmFjZVVubG9ja2VkIHx8IHN0YXRlLnN1cmZhY2VUaWVyID09PSAwKTtcblxuICAgIC8vIDIuIEljZSBDcnVzdFxuICAgIHRoaXMuaWNlQ2FyZC5jbGFzc0xpc3QudG9nZ2xlKCdsb2NrZWQnLCAhbS5pY2VVbmxvY2tlZCk7XG4gICAgdGhpcy5pY2VTbGlkZXIubWF4ID0gU3RyaW5nKE1hdGgubWF4KDEwLCBNYXRoLnJvdW5kKG0ubWF4SWNlVyAqIDEwMDApKSk7XG4gICAgdGhpcy5pY2VTbGlkZXIudmFsdWUgPSBTdHJpbmcoTWF0aC5yb3VuZChzdGF0ZS5pY2VXICogMTAwMCkpO1xuICAgIHRoaXMuaWNlU2xpZGVyLmRpc2FibGVkID0gIW0uaWNlVW5sb2NrZWQ7XG4gICAgdGhpcy5pY2VNaW51cy5kaXNhYmxlZCA9ICFtLmljZVVubG9ja2VkO1xuICAgIHRoaXMuaWNlUGx1cy5kaXNhYmxlZCA9ICFtLmljZVVubG9ja2VkO1xuICAgIHRoaXMuaWNlVmFsLnRleHRDb250ZW50ID0gbS5pY2VVbmxvY2tlZCA/IGAke01hdGgucm91bmQoc3RhdGUuaWNlVyAqIDEwMDApfSBtVy9tXHUwMEIyYCA6ICdMb2NrZWQnO1xuICAgIHRoaXMuaWNlVGllckVsLnRleHRDb250ZW50ID0gbS5pY2VVbmxvY2tlZCA/IHN0YXRlLmljZVRpZXJMYWJlbCA6ICdVbmxvY2tzIG9uIEV1cm9wYSc7XG4gICAgdGhpcy5pY2VUaWVyRWwuY2xhc3NMaXN0LnRvZ2dsZSgnZG9ybWFudCcsICFtLmljZVVubG9ja2VkIHx8IHN0YXRlLmljZVRpZXIgPT09IDApO1xuXG4gICAgLy8gMy4gVGlkYWwtVmVudCBTZWFmbG9vclxuICAgIHRoaXMudmVudHNDYXJkLmNsYXNzTGlzdC50b2dnbGUoJ2xvY2tlZCcsICFtLnZlbnRzVW5sb2NrZWQpO1xuICAgIHRoaXMudmVudHNTbGlkZXIubWF4ID0gU3RyaW5nKE1hdGgubWF4KDEwLCBNYXRoLnJvdW5kKG0ubWF4VmVudHNXICogMTAwKSkpO1xuICAgIHRoaXMudmVudHNTbGlkZXIudmFsdWUgPSBTdHJpbmcoTWF0aC5yb3VuZChzdGF0ZS52ZW50c1cgKiAxMDApKTtcbiAgICB0aGlzLnZlbnRzU2xpZGVyLmRpc2FibGVkID0gIW0udmVudHNVbmxvY2tlZDtcbiAgICB0aGlzLnZlbnRzTWludXMuZGlzYWJsZWQgPSAhbS52ZW50c1VubG9ja2VkO1xuICAgIHRoaXMudmVudHNQbHVzLmRpc2FibGVkID0gIW0udmVudHNVbmxvY2tlZDtcbiAgICB0aGlzLnZlbnRzVmFsLnRleHRDb250ZW50ID0gYCR7c3RhdGUudmVudHNXLnRvRml4ZWQoMil9IFcvbVx1MDBCMmA7XG4gICAgdGhpcy52ZW50c1RpZXJFbC50ZXh0Q29udGVudCA9IHN0YXRlLnZlbnRzVGllckxhYmVsO1xuICAgIHRoaXMudmVudHNUaWVyRWwuY2xhc3NMaXN0LnRvZ2dsZSgnZG9ybWFudCcsIHN0YXRlLnZlbnRzVGllciA9PT0gMCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gdHJ1ZTtcbiAgICB0aGlzLnR1dG9yaWFsSW5kZXggPSAwO1xuICAgIHRoaXMuYWN0aXZlTW9kYWwgPSAndHV0b3JpYWwnO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBpZiAodGhpcy5tb2RlbC5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5nYW1lcGxheUh1ZC5zdHlsZS5kaXNwbGF5ID0gJ2ZsZXgnO1xuICAgIH1cbiAgICB0aGlzLnJlbmRlclR1dG9yaWFsTW9kYWwoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVHV0b3JpYWxNb2RhbCgpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbdGhpcy50dXRvcmlhbEluZGV4XTtcbiAgICBpZiAoIXN0ZXApIHtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoc3RlcC5oaWdobGlnaHRab25lID09PSAnc3VyZmFjZScgfHwgc3RlcC5oaWdobGlnaHRab25lID09PSAnaWNlJyB8fCBzdGVwLmhpZ2hsaWdodFpvbmUgPT09ICd2ZW50cycpIHtcbiAgICAgIHRoaXMubW9kZWwuc2V0QWN0aXZlWm9uZShzdGVwLmhpZ2hsaWdodFpvbmUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm1vZGVsLnNldEFjdGl2ZVpvbmUobnVsbCk7XG4gICAgfVxuXG4gICAgY29uc3QgaXNMYXN0ID0gdGhpcy50dXRvcmlhbEluZGV4ID09PSBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxO1xuICAgIGNvbnN0IGRvdHMgPSBUVVRPUklBTF9TVEVQUy5tYXAoXG4gICAgICAoXywgaWR4KSA9PiBgPHNwYW4gY2xhc3M9XCJzdGVwLWRvdCAke2lkeCA9PT0gdGhpcy50dXRvcmlhbEluZGV4ID8gJ2FjdGl2ZScgOiAnJ31cIj48L3NwYW4+YFxuICAgICkuam9pbignJyk7XG5cbiAgICB0aGlzLnR1dG9yaWFsQ29hY2guaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhZGdlXCI+JHtzdGVwLmJhZGdlfTwvZGl2PlxuICAgICAgPGgyIGNsYXNzPVwiY29hY2gtdGl0bGVcIj4ke3N0ZXAudGl0bGV9PC9oMj5cbiAgICAgIDxwIGNsYXNzPVwiY29hY2gtYm9keVwiPiR7c3RlcC5ib2R5fTwvcD5cbiAgICAgIDxkaXYgY2xhc3M9XCJjb2FjaC10aXBcIj4ke3N0ZXAudGlwfTwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWFjdGlvbnNcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN0ZXAtZG90c1wiPiR7ZG90c308L2Rpdj5cbiAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDsgZ2FwOjhweDtcIj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiIGlkPVwidHV0LXNraXBcIiBzdHlsZT1cIm1pbi1oZWlnaHQ6MzZweDsgcGFkZGluZzo2cHggMTJweDtcIj5Ta2lwPC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgaWQ9XCJ0dXQtbmV4dFwiIHN0eWxlPVwicGFkZGluZzo3cHggMTZweDsgZm9udC1zaXplOjE0cHg7IG1pbi1oZWlnaHQ6MzZweDtcIj5cbiAgICAgICAgICAgICR7aXNMYXN0ID8gJ0dvdCBJdCEnIDogJ05leHQgXHUyMTkyJ31cbiAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy50dXRvcmlhbENvYWNoLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgdGhpcy50dXRvcmlhbENvYWNoLnF1ZXJ5U2VsZWN0b3IoJyN0dXQtc2tpcCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMudHV0b3JpYWxDb2FjaC5xdWVyeVNlbGVjdG9yKCcjdHV0LW5leHQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgaWYgKGlzTGFzdCkge1xuICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMudHV0b3JpYWxJbmRleCsrO1xuICAgICAgICB0aGlzLnJlbmRlclR1dG9yaWFsTW9kYWwoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0Z1bGxNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy50dXRvcmlhbENvYWNoLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZ2FtZXBsYXlIdWQuc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJDb25jZXB0UG9wdXBPbmNlKHBvcHVwSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNlZW5Qb3B1cHMuaGFzKHBvcHVwSWQpKSByZXR1cm47XG4gICAgY29uc3QgcG9wdXAgPSBDT05DRVBUX1BPUFVQU1twb3B1cElkXTtcbiAgICBpZiAoIXBvcHVwKSByZXR1cm47XG4gICAgaWYgKHRoaXMuYWN0aXZlTW9kYWwgPT09ICd0dXRvcmlhbCcgfHwgdGhpcy5hY3RpdmVNb2RhbCA9PT0gJ2NvbXBsZXRlJykgcmV0dXJuO1xuXG4gICAgdGhpcy5zZWVuUG9wdXBzLmFkZChwb3B1cElkKTtcbiAgICB0aGlzLmFjdGl2ZUNvbmNlcHQgPSBwb3B1cDtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsID0gJ2NvbmNlcHQnO1xuXG4gICAgdGhpcy5tb2RhbENhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhZGdlXCI+JHtwb3B1cC5iYWRnZX08L2Rpdj5cbiAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtwb3B1cC50aXRsZX08L2gyPlxuICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCI+JHtwb3B1cC5ib2R5fTwvcD5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC10aXBcIj4ke3BvcHVwLnRpcH08L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1hY3Rpb25zXCIgc3R5bGU9XCJqdXN0aWZ5LWNvbnRlbnQ6ZmxleC1lbmQ7XCI+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tcHJpbWFyeVwiIGlkPVwiY29uY2VwdC1va1wiIHN0eWxlPVwicGFkZGluZzoxMHB4IDIycHg7IGZvbnQtc2l6ZToxNXB4OyBtaW4taGVpZ2h0OjQycHg7XCI+R290IEl0ITwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLnNob3dGdWxsTW9kYWwoKTtcbiAgICB0aGlzLm1vZGFsQ2FyZC5xdWVyeVNlbGVjdG9yKCcjY29uY2VwdC1vaycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb3Blbkdsb3NzYXJ5TW9kYWwoZm9jdXNUZXJtSWQ6IHN0cmluZyB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsID0gJ2dsb3NzYXJ5JztcbiAgICB0aGlzLmZvY3VzZWRHbG9zc2FyeUlkID0gZm9jdXNUZXJtSWQ7XG4gICAgY29uc3QgZW50cmllcyA9IE9iamVjdC52YWx1ZXMoR0xPU1NBUlkpO1xuICAgIGVudHJpZXMuc29ydCgoYSwgYikgPT4gKGEuaWQgPT09IGZvY3VzVGVybUlkID8gLTEgOiBiLmlkID09PSBmb2N1c1Rlcm1JZCA/IDEgOiAwKSk7XG5cbiAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFkZ2VcIj5LLTEyIEFzdHJvYmlvbG9neSBHbG9zc2FyeTwvZGl2PlxuICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5QbGFpbi1MYW5ndWFnZSBTY2llbmNlIEd1aWRlPC9oMj5cbiAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1ncmlkXCI+XG4gICAgICAgICR7ZW50cmllc1xuICAgICAgICAgIC5tYXAoXG4gICAgICAgICAgICAoZSkgPT4gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1lbnRyeVwiIHN0eWxlPVwiJHtlLmlkID09PSBmb2N1c1Rlcm1JZCA/ICdib3JkZXItY29sb3I6I2ZmY2M1YzsgYmFja2dyb3VuZDpyZ2JhKDI1NSwyMDQsOTIsMC4xKTsnIDogJyd9XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktdGVybVwiPiR7ZS50ZXJtfTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWRlZlwiPiR7ZS5wbGFpbkRlZmluaXRpb259PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktYW5hbG9neVwiPlx1RDgzRFx1RENBMSAke2UuYW5hbG9neX08L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYFxuICAgICAgICAgIClcbiAgICAgICAgICAuam9pbignJyl9XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1hY3Rpb25zXCIgc3R5bGU9XCJqdXN0aWZ5LWNvbnRlbnQ6ZmxleC1lbmQ7XCI+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tcHJpbWFyeVwiIGlkPVwiZ2xvc3NhcnktY2xvc2VcIiBzdHlsZT1cInBhZGRpbmc6OXB4IDIycHg7IGZvbnQtc2l6ZToxNXB4OyBtaW4taGVpZ2h0OjQycHg7XCI+QmFjayB0byBNb2RlbDwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLnNob3dGdWxsTW9kYWwoKTtcbiAgICB0aGlzLm1vZGFsQ2FyZC5xdWVyeVNlbGVjdG9yKCcjZ2xvc3NhcnktY2xvc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5Xb3JsZHNNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsID0gJ3dvcmxkcyc7XG4gICAgY29uc3QgY3VycmVudElkeCA9IHRoaXMubW9kZWwuc3RhdGUubWlzc2lvbkluZGV4O1xuICAgIGNvbnN0IGNvbXBsZXRlZCA9IHRoaXMubW9kZWwuc3RhdGUuY29tcGxldGVkTWlzc2lvbnM7XG5cbiAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFkZ2VcIj5BbGllbiBXb3JsZCBTY2VuYXJpb3M8L2Rpdj5cbiAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+Q2hvb3NlIGEgV29ybGQgdG8gTW9kZWw8L2gyPlxuICAgICAgPGRpdiBjbGFzcz1cIndvcmxkLXNlbGVjdC1ncmlkXCI+XG4gICAgICAgICR7TUlTU0lPTlMubWFwKChtKSA9PiB7XG4gICAgICAgICAgY29uc3QgaXNEb25lID0gY29tcGxldGVkLmluY2x1ZGVzKG0uaWQpO1xuICAgICAgICAgIHJldHVybiBgXG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwid29ybGQtb3B0aW9uICR7bS5pbmRleCA9PT0gY3VycmVudElkeCA/ICdhY3RpdmUnIDogJyd9XCIgZGF0YS13b3JsZC1pZHg9XCIke20uaW5kZXh9XCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ3b3JsZC1vcHRpb24tdGl0bGVcIj5cbiAgICAgICAgICAgICAgICAke20uaW5kZXggKyAxfS4gJHttLm5hbWV9IFx1MjAxNCAke20uc3VidGl0bGV9ICR7aXNEb25lID8gJ1x1MjcxMycgOiAnJ31cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ3b3JsZC1vcHRpb24tZGVzY1wiPiR7bS5kZXNjcmlwdGlvbn08L2Rpdj5cbiAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgIGA7XG4gICAgICAgIH0pLmpvaW4oJycpfVxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYWN0aW9uc1wiIHN0eWxlPVwianVzdGlmeS1jb250ZW50OmZsZXgtZW5kO1wiPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiIGlkPVwid29ybGRzLWNsb3NlXCI+Q2xvc2U8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLnNob3dGdWxsTW9kYWwoKTtcbiAgICB0aGlzLm1vZGFsQ2FyZC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignW2RhdGEtd29ybGQtaWR4XScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBpZHggPSBOdW1iZXIoYnRuLmRhdGFzZXQud29ybGRJZHgpO1xuICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgICAgdGhpcy5tb2RlbC5zZWxlY3RNaXNzaW9uKGlkeCk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgICB0aGlzLm1vZGFsQ2FyZC5xdWVyeVNlbGVjdG9yKCcjd29ybGRzLWNsb3NlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuQ29tcGxldGVNb2RhbChtaXNzaW9uOiBXb3JsZE1pc3Npb24pOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsID0gJ2NvbXBsZXRlJztcbiAgICBjb25zdCBoYXNOZXh0ID0gbWlzc2lvbi5pbmRleCA8IE1JU1NJT05TLmxlbmd0aCAtIDE7XG4gICAgY29uc3QgbmV4dFdvcmxkID0gaGFzTmV4dCA/IE1JU1NJT05TW21pc3Npb24uaW5kZXggKyAxXSA6IG51bGw7XG5cbiAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFkZ2VcIj5NaXNzaW9uIENvbXBsZXRlIFx1MjAyMiArMjUwIFBUUzwvZGl2PlxuICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke21pc3Npb24ubmFtZX0gTW9kZWxlZCE8L2gyPlxuICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCI+JHttaXNzaW9uLmNvbXBsZXRpb25UYWtlYXdheX08L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtdGlwXCI+XHVEODNDXHVERjBEIDxzdHJvbmc+UmVhbC1Xb3JsZCBDb25uZWN0aW9uOjwvc3Ryb25nPiAke21pc3Npb24ucmVhbFdvcmxkTGlua308L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1hY3Rpb25zXCI+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCIgaWQ9XCJjb21wbGV0ZS1zdGF5XCI+S2VlcCBFeHBsb3Jpbmc8L2J1dHRvbj5cbiAgICAgICAgJHtcbiAgICAgICAgICBuZXh0V29ybGRcbiAgICAgICAgICAgID8gYDxidXR0b24gY2xhc3M9XCJidG4tcHJpbWFyeVwiIGlkPVwiY29tcGxldGUtbmV4dFwiIHN0eWxlPVwicGFkZGluZzoxMHB4IDIwcHg7IGZvbnQtc2l6ZToxNXB4OyBtaW4taGVpZ2h0OjQycHg7XCI+TmV4dDogJHtuZXh0V29ybGQubmFtZX0gXHUyMTkyPC9idXR0b24+YFxuICAgICAgICAgICAgOiBgPGJ1dHRvbiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgaWQ9XCJjb21wbGV0ZS1yZXBsYXlcIiBzdHlsZT1cInBhZGRpbmc6MTBweCAyMHB4OyBmb250LXNpemU6MTVweDsgbWluLWhlaWdodDo0MnB4O1wiPlJlcGxheSBGcm9tIFdvcmxkIDE8L2J1dHRvbj5gXG4gICAgICAgIH1cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLnNob3dGdWxsTW9kYWwoKTtcbiAgICB0aGlzLm1vZGFsQ2FyZC5xdWVyeVNlbGVjdG9yKCcjY29tcGxldGUtc3RheScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcbiAgICB0aGlzLm1vZGFsQ2FyZC5xdWVyeVNlbGVjdG9yKCcjY29tcGxldGUtbmV4dCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIGlmIChuZXh0V29ybGQpIHRoaXMubW9kZWwuc2VsZWN0TWlzc2lvbihuZXh0V29ybGQuaW5kZXgpO1xuICAgIH0pO1xuICAgIHRoaXMubW9kYWxDYXJkLnF1ZXJ5U2VsZWN0b3IoJyNjb21wbGV0ZS1yZXBsYXknKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB0aGlzLm1vZGVsLnNlbGVjdE1pc3Npb24oMCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgY2xvc2VNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5hY3RpdmVNb2RhbCA9ICdub25lJztcbiAgICB0aGlzLmFjdGl2ZUNvbmNlcHQgPSBudWxsO1xuICAgIHRoaXMuZm9jdXNlZEdsb3NzYXJ5SWQgPSBudWxsO1xuICAgIHRoaXMubW9kZWwuc2V0QWN0aXZlWm9uZShudWxsKTtcbiAgICB0aGlzLnR1dG9yaWFsQ29hY2guY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIGlmICh0aGlzLm1vZGVsLnN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmdhbWVwbGF5SHVkLnN0eWxlLmRpc3BsYXkgPSAnZmxleCc7XG4gICAgfVxuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFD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QUssUUFBUSxhQUFhLFdBQVcsQ0FBQyxJQUFJLFVBQVU7QUFBQSxNQUN0RCxDQUFDO0FBR0QsWUFBTSxXQUFXLENBQUMsS0FBTSxJQUFJO0FBQzVCLFdBQUssZUFBZSxRQUFRLENBQUMsR0FBRyxNQUFNO0FBQ3BDLFVBQUUsWUFBWSxLQUFLLFFBQVEsU0FBUyxDQUFDLEdBQUcsS0FBSyxXQUFXLElBQUksVUFBVTtBQUN0RSxVQUFFLFFBQVEsV0FBVyxLQUFLLFFBQVEsU0FBUyxDQUFDLENBQUM7QUFDN0MsVUFBRSxRQUFRLGFBQWEsT0FBTyxVQUFVO0FBQUEsTUFDMUMsQ0FBQztBQUdELFlBQU0sUUFBUSxDQUFDLEtBQU0sS0FBTSxNQUFNLEdBQUk7QUFDckMsV0FBSyxZQUFZLFFBQVEsQ0FBQyxHQUFHLE1BQU07QUFDakMsVUFBRSxZQUFZLEtBQUssUUFBUSxNQUFNLENBQUMsR0FBRyxLQUFLLFdBQVcsSUFBSSxNQUFNLElBQUksS0FBSyxLQUFLLFVBQVU7QUFDdkYsVUFBRSxRQUFRLGFBQWEsT0FBTyxVQUFVO0FBQUEsTUFDMUMsQ0FBQztBQUdELFlBQU0sU0FBUyxDQUFDLE1BQU0sS0FBTSxJQUFJO0FBQ2hDLFlBQU0sYUFBYSxDQUFDLEtBQU0sTUFBTSxJQUFJO0FBQ3BDLFdBQUssTUFBTSxRQUFRLENBQUMsR0FBRyxNQUFNO0FBQzNCLFVBQUUsWUFBWSxLQUFLLFFBQVEsT0FBTyxDQUFDLEdBQUcsS0FBSyxZQUFZLEtBQUssVUFBVTtBQUN0RSxVQUFFLFFBQVEsV0FBVyxLQUFLLFFBQVEsT0FBTyxDQUFDLENBQUM7QUFDM0MsVUFBRSxRQUFRLFdBQVcsS0FBSyxZQUFZLEtBQUssVUFBVTtBQUNyRCxVQUFFLFNBQVMsV0FBVyxDQUFDLElBQUksVUFBVTtBQUFBLE1BQ3ZDLENBQUM7QUFHRCxZQUFNLFNBQVMsQ0FBQyxNQUFNLE1BQU0sTUFBTSxJQUFJO0FBQ3RDLFdBQUssVUFBVSxRQUFRLENBQUMsR0FBRyxNQUFNO0FBQy9CLFVBQUUsWUFBWSxLQUFLLFFBQVEsT0FBTyxDQUFDLEdBQUcsS0FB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O0FBQ2IsV0FBSyxRQUFRO0FBQ2IsV0FBSyxTQUFTO0FBQ2QsV0FBSyxnQkFBZ0I7QUFDckIsV0FBSyxZQUFZLEtBQUssTUFBTSxLQUFLO0FBQUEsSUFDbkM7QUFBQSxJQUVRLFdBQWlCO0FBQ3ZCLFdBQUssS0FBSyxZQUFZO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFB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RyxDQUFDO0FBQ3ZELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5Qix1QkFBYSxlQUFlLEVBQUU7QUFBQSxRQUNoQztBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixxQkFBYSxVQUFVLElBQUk7QUFBQSxNQUM3QjtBQUFBLE1BQ0EsU0FBUztBQUNQLHFCQUFhLFVBQVUsS0FBSztBQUFBLE1BQzlCO0FBQUEsTUFDQSxlQUFlLE1BQWMsT0FBZTtBQUMxQyxjQUFNLGVBQWUsTUFBTSxLQUFLO0FBQUEsTUFDbEM7QUFBQSxNQUNBLGNBQWMsT0FBZTtBQUMzQixjQUFNLGNBQWMsS0FBSztBQUFBLE1BQzNCO0FBQUEsTUFDQSxlQUFlO0FBQ2IsWUFBSSxXQUFXO0FBQUEsTUFDakI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiXQp9Cg==
