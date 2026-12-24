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

  // ../tmp/pf-build-phaser-shim-MBrwN6/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-MBrwN6/phaser-global-shim.cjs"(exports, module) {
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
  var AUDIO_TRACKS = {
    bgm: "assets/audio/ambient_space.mp3",
    mass_add: "assets/audio/mass_add.wav",
    isotope_good: "assets/audio/isotope_good.wav",
    isotope_bad: "assets/audio/isotope_bad.wav",
    fusion_ignite: "assets/audio/fusion_ignite.wav",
    flare_warn: "assets/audio/flare_warn.wav",
    shield_block: "assets/audio/shield_block.wav",
    flare_hit: "assets/audio/flare_hit.wav",
    milestone: "assets/audio/milestone.wav",
    ui_click: "assets/audio/ui_click.wav"
  };
  var GameAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.42,
        sfxVolume: 0.72,
        muteStorageKey: "substellar_scale_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async unlockAndStart() {
      try {
        await this.manager.unlock();
        if (!this.loaded) {
          await this.manager.load(AUDIO_TRACKS);
          this.loaded = true;
        }
        if (!this.bgmStarted) {
          this.manager.playBgm("bgm", { loop: true, volume: 0.42, fadeMs: 600 });
          this.bgmStarted = true;
        }
      } catch {
      }
    }
    play(key, opts) {
      if (!this.loaded) return;
      this.manager.playSfx(key, {
        volume: opts?.volume ?? 0.8,
        rate: opts?.rate ?? 1,
        jitter: opts?.jitter ?? 0.04
      });
    }
    toggleMute() {
      const muted = this.manager.toggleMute();
      return muted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/education.ts
  var SPECTRAL_INFO = {
    planet: {
      id: "planet",
      label: "Gas Giant Planet",
      shortLabel: "Gas Giant",
      cloudType: "Ammonia & Water Ice Bands",
      tempRange: "< 500 K",
      spriteKey: "body_gas_giant",
      glowColor: 3718648,
      badgeBg: "rgba(56, 189, 248, 0.24)",
      badgeBorder: "rgba(56, 189, 248, 0.65)",
      bodyPixelHeight: 383,
      originY: (124 + 383 / 2) / 512
    },
    L: {
      id: "L",
      label: "L-Type Brown Dwarf",
      shortLabel: "L-Dwarf (Iron Clouds)",
      cloudType: "Molten Iron & Silicate Dust Clouds",
      tempRange: "1300 \u2013 2200 K",
      spriteKey: "body_l_dwarf",
      glowColor: 16347926,
      badgeBg: "rgba(249, 115, 22, 0.28)",
      badgeBorder: "rgba(251, 146, 60, 0.72)",
      bodyPixelHeight: 384,
      originY: (124 + 384 / 2) / 512
    },
    T: {
      id: "T",
      label: "T-Type Brown Dwarf",
      shortLabel: "T-Dwarf (Methane)",
      cloudType: "Glowing Magenta Methane Clouds",
      tempRange: "600 \u2013 1299 K",
      spriteKey: "body_t_dwarf",
      glowColor: 15221704,
      badgeBg: "rgba(232, 67, 200, 0.30)",
      badgeBorder: "rgba(244, 114, 182, 0.78)",
      bodyPixelHeight: 365,
      originY: (133 + 365 / 2) / 512
    },
    Y: {
      id: "Y",
      label: "Y-Type Brown Dwarf",
      shortLabel: "Y-Dwarf (Ultra-Cool)",
      cloudType: "Icy Ammonia & Water Clouds",
      tempRange: "< 600 K",
      spriteKey: "body_y_dwarf",
      glowColor: 8490232,
      badgeBg: "rgba(99, 102, 241, 0.30)",
      badgeBorder: "rgba(129, 140, 248, 0.75)",
      bodyPixelHeight: 362,
      originY: (134 + 362 / 2) / 512
    },
    M: {
      id: "M",
      label: "True Star (Red Dwarf)",
      shortLabel: "M-Star (H-Fusion)",
      cloudType: "Blazing Hydrogen Plasma Corona",
      tempRange: "2600 \u2013 3400 K",
      spriteKey: "body_red_dwarf",
      glowColor: 16707722,
      badgeBg: "rgba(245, 158, 11, 0.32)",
      badgeBorder: "rgba(253, 224, 71, 0.82)",
      bodyPixelHeight: 333,
      originY: (149 + 333 / 2) / 512
    }
  };
  var TUTORIAL_STEPS = [
    {
      title: "Welcome to the Substellar Scale!",
      body: "You are an astrophysicist exploring the cosmic gap between giant planets and tiny stars. Right now your world is 1 MJ (1 Jupiter Mass) \u2014 a calm Gas Giant."
    },
    {
      title: "Pack Mass onto the Balance Fulcrum",
      body: "Use +1 MJ, +5 MJ, or +10 MJ (or keys 1, 2, 3) to pack gas onto your world. Reach 13 MJ to crush the core hard enough to ignite heavy-hydrogen (Deuterium) fusion!",
      touchBody: "Tap +1 MJ, +5 MJ, or +10 MJ below to pack gas onto your world. Reach 13 MJ to crush the core hard enough to ignite heavy-hydrogen (Deuterium) fusion!"
    },
    {
      title: "Keep Core Equilibrium & Explore",
      body: "Watch the Balance Scale tilt! Keep the core balanced in the glowing fusion zone, sort isotopes, shield against stellar flares, and cool your dwarf to tour L, T, and Y clouds \u2014 or push to 80 MJ to ignite a True Star!"
    }
  ];
  var EDU_POPUPS = {
    deuterium_13mj: {
      id: "deuterium_13mj",
      eyebrow: "13 MJ Threshold Crossed!",
      title: "Brown Dwarf Born \u2014 Deuterium Fusion!",
      body: "At 13 Jupiter masses, gravity squeezes the core hard enough to fuse Deuterium (heavy hydrogen). It is not heavy enough for full star-power yet, so it becomes a glowing Brown Dwarf! Use the Isotope Sorter to Feed D (magenta) into the core and Divert H (cyan) away.",
      vocabTerm: "Deuterium (Heavy Hydrogen)",
      vocabDef: "A rare, slightly heavier cousin of normal hydrogen that has one proton plus one neutron. It fuses at lower temperatures than regular hydrogen!"
    },
    radiation_flare: {
      id: "radiation_flare",
      eyebrow: "Incoming Cosmic Hazard",
      title: "Stellar Radiation Flare Detected!",
      body: "Nearby stars sometimes blast waves of radiation toward young brown dwarfs. Angle your Magnetic Shield (Left, Top, or Right \u2014 or keys A / W / D) toward the glowing warning arc before the flare hits to protect your core stability!",
      vocabTerm: "Magnetosphere",
      vocabDef: "An invisible magnetic bubble around a planet or brown dwarf that deflects harmful high-energy particles from space."
    },
    class_l: {
      id: "class_l",
      eyebrow: "Spectral Class Logged: L",
      title: "L-Type Brown Dwarf \u2014 Iron & Silicate Rain",
      body: "Young, warm brown dwarfs (1300\u20132200 K) are hot enough to vaporize rock and metal into swirling clouds of liquid iron and silicate dust! Look at those glowing bronze-crimson atmospheric rifts.",
      vocabTerm: "Spectral Class",
      vocabDef: "A letter code (like L, T, or Y) astronomers use to sort stars and brown dwarfs by their surface temperature and cloud chemistry."
    },
    class_t: {
      id: "class_t",
      eyebrow: "Spectral Class Logged: T",
      title: "T-Type Brown Dwarf \u2014 Glowing Methane Clouds",
      body: "As a brown dwarf cools between 600 K and 1300 K, methane gas forms in its atmosphere. Methane absorbs red light and leaves a moody, glowing magenta-and-indigo appearance!",
      vocabTerm: "Equilibrium",
      vocabDef: "A steady balance where inward gravity matches outward thermal pressure, keeping a substellar core stable instead of overheating."
    },
    class_y: {
      id: "class_y",
      eyebrow: "Spectral Class Logged: Y",
      title: "Y-Type Brown Dwarf \u2014 Ultra-Cool Failed Star",
      body: "Once Deuterium runs out, brown dwarfs cool below 600 K into Y-dwarfs with frosty ammonia clouds. Some are as cool as a cozy living room, quietly drifting through space for billions of years!",
      vocabTerm: "Radiative Cooling",
      vocabDef: "The slow process of a brown dwarf radiating its leftover heat into space after its brief deuterium fuel runs dry."
    },
    hydrogen_80mj: {
      id: "hydrogen_80mj",
      eyebrow: "80 MJ Threshold Crossed!",
      title: "Hydrogen Ignition \u2014 A True Star Is Born!",
      body: "Packing 80 Jupiters together finally creates enough core pressure to fuse ordinary Hydrogen-1! Your failed star has crossed the stellar boundary into a blazing Red Dwarf star that can shine for trillions of years. Now even H isotopes fuel your core!",
      vocabTerm: "Hydrogen Fusion",
      vocabDef: "The nuclear powerhouse of true stars: squeezing regular hydrogen atoms into helium, releasing steady light and heat for billions of years."
    }
  };
  var GLOSSARY_TERMS = [
    {
      term: "Jupiter Mass (MJ)",
      def: "A cosmic measuring unit equal to the mass of the planet Jupiter (about 318 Earths). Astronomers use MJ to weigh giant planets and brown dwarfs."
    },
    {
      term: 'Brown Dwarf ("Failed Star")',
      def: "A cosmic object between 13 and 80 MJ\u2014too big to be a normal planet, yet too small to sustain regular hydrogen fusion like our Sun."
    },
    {
      term: "Deuterium (D / Heavy Hydrogen)",
      def: "A heavier form of hydrogen with an extra neutron. Brown dwarfs briefly fuse deuterium early in life, glowing magenta before slowly cooling."
    },
    {
      term: "Core Equilibrium",
      def: "The delicate tug-of-war between inward gravity and outward heat pressure. Keeping the balance scale level keeps the core healthy."
    },
    {
      term: "Spectral Classes (L, T, Y)",
      def: "Temperature categories for brown dwarfs as they cool: warm L-dwarfs (iron/silicate clouds), magenta T-dwarfs (methane clouds), and frosty Y-dwarfs (ammonia clouds)."
    },
    {
      term: "Hydrogen Ignition (80 MJ)",
      def: "The magic mass line (~80 Jupiters) where core pressure becomes intense enough to fuse ordinary hydrogen and ignite a true star."
    }
  ];

  // src/hud.ts
  var HudController = class {
    sim;
    audio;
    isCoarsePointer;
    // DOM elements
    titleOverlay = document.getElementById("title-overlay");
    uiRoot = document.getElementById("ui-root");
    hudMass = document.getElementById("hud-mass");
    hudTemp = document.getElementById("hud-temp");
    hudFuel = document.getElementById("hud-fuel");
    hudClassBadge = document.getElementById("hud-class-badge");
    hudStabilityBar = document.getElementById("hud-stability-bar");
    hudScore = document.getElementById("hud-score");
    spectrumNeedle = document.getElementById("spectrum-needle");
    objectivePill = document.getElementById("objective-pill");
    btnCool = document.getElementById("btn-cool");
    btnMute = document.getElementById("btn-mute");
    groupIsotope = document.getElementById("group-isotope");
    groupShield = document.getElementById("group-shield");
    btnShieldLeft = document.getElementById("btn-shield-left");
    btnShieldTop = document.getElementById("btn-shield-top");
    btnShieldRight = document.getElementById("btn-shield-right");
    // Tutorial card
    tutorialCard = document.getElementById("tutorial-card");
    tutStepTag = document.getElementById("tut-step-tag");
    tutTitle = document.getElementById("tut-title");
    tutBody = document.getElementById("tut-body");
    btnTutNext = document.getElementById("btn-tut-next");
    // Educational popup
    eduModal = document.getElementById("edu-modal");
    eduEyebrow = document.getElementById("edu-eyebrow");
    eduTitle = document.getElementById("edu-title");
    eduBody = document.getElementById("edu-body");
    eduVocab = document.getElementById("edu-vocab");
    // Glossary modal
    glossaryModal = document.getElementById("glossary-modal");
    glossaryChecklist = document.getElementById("glossary-checklist");
    glossaryList = document.getElementById("glossary-list");
    // End / Milestone modal
    endModal = document.getElementById("end-modal");
    endEyebrow = document.getElementById("end-eyebrow");
    endTitle = document.getElementById("end-title");
    endBody = document.getElementById("end-body");
    endStats = document.getElementById("end-stats");
    btnEndSandbox = document.getElementById("btn-end-sandbox");
    lastPopupId = null;
    constructor(sim, audio) {
      this.sim = sim;
      this.audio = audio;
      this.isCoarsePointer = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      this.populateGlossaryStatic();
      this.bindControls();
      this.bindKeyboard();
      this.sim.on("state", (snap) => this.render(snap));
      this.render(this.sim.getSnapshot());
    }
    populateGlossaryStatic() {
      this.glossaryList.innerHTML = GLOSSARY_TERMS.map(
        (item) => `<div class="glossary-item"><h4>${item.term}</h4><p>${item.def}</p></div>`
      ).join("");
    }
    bindControls() {
      const startWithAudio = (sandbox) => {
        void this.audio.unlockAndStart();
        this.audio.play("ui_click");
        this.sim.startNewRun(sandbox);
      };
      document.getElementById("btn-start-sim")?.addEventListener("click", () => startWithAudio(false));
      document.getElementById("btn-start-sandbox")?.addEventListener("click", () => startWithAudio(true));
      document.getElementById("btn-add-1")?.addEventListener("click", () => {
        void this.audio.unlockAndStart();
        this.sim.addMass(1);
      });
      document.getElementById("btn-add-5")?.addEventListener("click", () => {
        void this.audio.unlockAndStart();
        this.sim.addMass(5);
      });
      document.getElementById("btn-add-10")?.addEventListener("click", () => {
        void this.audio.unlockAndStart();
        this.sim.addMass(10);
      });
      this.btnCool.addEventListener("click", () => {
        void this.audio.unlockAndStart();
        this.sim.toggleCooling();
      });
      document.getElementById("btn-feed-d")?.addEventListener("click", () => {
        void this.audio.unlockAndStart();
        this.sim.quickSort("feed_d");
      });
      document.getElementById("btn-divert-h")?.addEventListener("click", () => {
        void this.audio.unlockAndStart();
        this.sim.quickSort("divert_h");
      });
      this.btnShieldLeft.addEventListener("click", () => this.sim.setShieldArc("left"));
      this.btnShieldTop.addEventListener("click", () => this.sim.setShieldArc("top"));
      this.btnShieldRight.addEventListener("click", () => this.sim.setShieldArc("right"));
      this.btnMute.addEventListener("click", () => {
        void this.audio.unlockAndStart();
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "Sound: OFF" : "Sound: ON";
      });
      document.getElementById("btn-glossary")?.addEventListener("click", () => {
        this.audio.play("ui_click");
        this.sim.setPaused(true);
        this.glossaryModal.classList.remove("hidden");
        this.renderChecklist(this.sim.getSnapshot());
      });
      document.getElementById("btn-glossary-close")?.addEventListener("click", () => {
        this.audio.play("ui_click");
        this.glossaryModal.classList.add("hidden");
        this.sim.setPaused(false);
      });
      document.getElementById("btn-restart-from-log")?.addEventListener("click", () => {
        this.audio.play("ui_click");
        this.glossaryModal.classList.add("hidden");
        this.sim.startNewRun(this.sim.sandbox);
      });
      this.btnTutNext.addEventListener("click", () => this.sim.advanceTutorial());
      document.getElementById("btn-tut-skip")?.addEventListener("click", () => this.sim.skipTutorial());
      document.getElementById("btn-edu-close")?.addEventListener("click", () => this.sim.dismissPopup());
      this.btnEndSandbox.addEventListener("click", () => {
        this.audio.play("ui_click");
        this.sim.enterSandboxFromComplete();
      });
      document.getElementById("btn-end-restart")?.addEventListener("click", () => {
        this.audio.play("ui_click");
        this.sim.startNewRun(false);
      });
    }
    bindKeyboard() {
      window.addEventListener("keydown", (e) => {
        if (this.sim.screen === "title") {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            void this.audio.unlockAndStart();
            this.sim.startNewRun(false);
          }
          return;
        }
        if (this.sim.activePopup) {
          if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
            e.preventDefault();
            this.sim.dismissPopup();
          }
          return;
        }
        if (!this.glossaryModal.classList.contains("hidden")) {
          if (e.key === "Escape") {
            this.glossaryModal.classList.add("hidden");
            this.sim.setPaused(false);
          }
          return;
        }
        if (this.sim.screen !== "playing") return;
        switch (e.key.toLowerCase()) {
          case "1":
            this.sim.addMass(1);
            break;
          case "2":
            this.sim.addMass(5);
            break;
          case "3":
            this.sim.addMass(10);
            break;
          case "c":
          case "r":
            this.sim.toggleCooling();
            break;
          case "f":
          case " ":
            e.preventDefault();
            this.sim.quickSort("feed_d");
            break;
          case "h":
          case "x":
            this.sim.quickSort("divert_h");
            break;
          case "a":
          case "arrowleft":
            this.sim.setShieldArc("left");
            break;
          case "w":
          case "arrowup":
            this.sim.setShieldArc("top");
            break;
          case "d":
          case "arrowright":
            this.sim.setShieldArc("right");
            break;
          case "m": {
            const muted = this.audio.toggleMute();
            this.btnMute.textContent = muted ? "Sound: OFF" : "Sound: ON";
            break;
          }
        }
      });
    }
    renderChecklist(snap) {
      const m = snap.milestones;
      const items = [
        { label: "Cross 13 MJ (Deuterium Fusion)", done: m.ignitedDeuterium },
        { label: `Sort 3 Deuterium Orbs (${Math.min(3, m.sortedDeuterium)}/3)`, done: m.sortedDeuterium >= 3 },
        { label: `Block a Radiation Flare (${m.blockedFlares})`, done: m.blockedFlares >= 1 },
        { label: "Log L-Type (Iron Clouds)", done: m.observedL },
        { label: "Log T-Type (Methane Clouds)", done: m.observedT },
        { label: "Log Y-Type (Ultra-Cool)", done: m.observedY },
        { label: "Cross 80 MJ (True Star)", done: m.ignitedHydrogen }
      ];
      this.glossaryChecklist.innerHTML = items.map(
        (it) => `<div class="check-item ${it.done ? "done" : ""}"><span>${it.done ? "&#10004;" : "&#9675;"}</span><span>${it.label}</span></div>`
      ).join("");
    }
    getObjectiveText(snap) {
      const m = snap.milestones;
      if (snap.sandbox) {
        return "Free Sandbox: Experiment freely from 1 MJ to 100 MJ and explore L, T, and Y clouds!";
      }
      if (!m.ignitedDeuterium) {
        return `Objective: Pack mass to 13 MJ (${snap.massMJ.toFixed(1)}/13 MJ) to ignite Deuterium Fusion!`;
      }
      if (m.sortedDeuterium < 3) {
        return `Objective: Feed 3 magenta Deuterium (D) orbs into the core (${m.sortedDeuterium}/3) and divert H!`;
      }
      if (snap.activeFlare) {
        return `ALERT: Radiation Flare incoming from ${snap.activeFlare.arc.toUpperCase()}! Angle Magnetic Shield!`;
      }
      const loggedCount = [m.observedL, m.observedT, m.observedY].filter(Boolean).length;
      if (!m.ignitedHydrogen && loggedCount < 3) {
        return `Objective: Reach 80 MJ for a True Star OR Cool/Vent to log L, T & Y clouds (${loggedCount}/3 logged)!`;
      }
      return "Objective: Keep Core Equilibrium steady to complete your Substellar Research!";
    }
    render(snap) {
      const isTitle = snap.screen === "title";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.uiRoot.classList.toggle("hidden", isTitle);
      this.btnMute.textContent = this.audio.isMuted() ? "Sound: OFF" : "Sound: ON";
      if (isTitle) {
        this.tutorialCard.classList.add("hidden");
        this.eduModal.classList.add("hidden");
        this.endModal.classList.add("hidden");
        return;
      }
      this.hudMass.textContent = `${snap.massMJ.toFixed(1)} MJ`;
      this.hudTemp.textContent = `${snap.temperatureK} K`;
      this.hudFuel.textContent = `${snap.deuteriumFuel}%`;
      this.hudScore.textContent = `${snap.score}`;
      const meta = SPECTRAL_INFO[snap.spectralClass];
      this.hudClassBadge.textContent = meta.shortLabel;
      this.hudClassBadge.style.background = meta.badgeBg;
      this.hudClassBadge.style.borderColor = meta.badgeBorder;
      this.hudStabilityBar.style.width = `${snap.stability}%`;
      this.hudStabilityBar.style.background = snap.stability > 55 ? "linear-gradient(90deg, #34d399, #38bdf8)" : snap.stability > 28 ? "linear-gradient(90deg, #f59e0b, #fbbf24)" : "linear-gradient(90deg, #ef4444, #fb7185)";
      const needlePct = Math.max(1, Math.min(99, snap.massMJ));
      this.spectrumNeedle.style.left = `${needlePct}%`;
      this.objectivePill.textContent = this.getObjectiveText(snap);
      this.btnCool.classList.toggle("active", snap.coolingActive);
      this.btnCool.textContent = snap.coolingActive ? "Cooling: ON" : "Cool / Vent";
      this.groupIsotope.classList.toggle("hidden", snap.massMJ < 13);
      this.groupShield.classList.toggle("hidden", snap.massMJ < 16);
      this.btnShieldLeft.classList.toggle("active", snap.shieldArc === "left");
      this.btnShieldTop.classList.toggle("active", snap.shieldArc === "top");
      this.btnShieldRight.classList.toggle("active", snap.shieldArc === "right");
      const flareArc = snap.activeFlare?.arc ?? null;
      this.btnShieldLeft.classList.toggle("alert", flareArc === "left" && snap.shieldArc !== "left");
      this.btnShieldTop.classList.toggle("alert", flareArc === "top" && snap.shieldArc !== "top");
      this.btnShieldRight.classList.toggle("alert", flareArc === "right" && snap.shieldArc !== "right");
      if (snap.tutorialStep >= 0 && !snap.activePopup && snap.screen === "playing") {
        const step = TUTORIAL_STEPS[snap.tutorialStep];
        this.tutorialCard.classList.remove("hidden");
        this.tutStepTag.textContent = `Tutorial \u2022 Step ${snap.tutorialStep + 1} of ${TUTORIAL_STEPS.length}`;
        this.tutTitle.textContent = step.title;
        this.tutBody.textContent = this.isCoarsePointer && step.touchBody ? step.touchBody : step.body;
        this.btnTutNext.textContent = snap.tutorialStep + 1 < TUTORIAL_STEPS.length ? "Next" : "Start Packing!";
      } else {
        this.tutorialCard.classList.add("hidden");
      }
      if (snap.activePopup) {
        if (this.lastPopupId !== snap.activePopup.id) {
          this.lastPopupId = snap.activePopup.id;
          this.eduEyebrow.textContent = snap.activePopup.eyebrow;
          this.eduTitle.textContent = snap.activePopup.title;
          this.eduBody.textContent = snap.activePopup.body;
          this.eduVocab.innerHTML = `<strong>Key Term \u2014 ${snap.activePopup.vocabTerm}:</strong> ${snap.activePopup.vocabDef}`;
        }
        this.eduModal.classList.remove("hidden");
      } else {
        this.lastPopupId = null;
        this.eduModal.classList.add("hidden");
      }
      if (snap.screen === "gameover") {
        this.endModal.classList.remove("hidden");
        if (snap.missionComplete) {
          this.endEyebrow.textContent = "Astrophysics Research Complete!";
          this.endTitle.textContent = "Substellar Scale Mastered!";
          this.endBody.textContent = "Outstanding work, Astrophysicist! You bridged the cosmic gap between planets and stars, stabilized heavy-hydrogen fusion, and observed the substellar spectrum.";
          this.btnEndSandbox.classList.remove("hidden");
        } else {
          this.endEyebrow.textContent = "Core Instability Alert";
          this.endTitle.textContent = "Thermal Equilibrium Lost";
          this.endBody.textContent = snap.gameOverReason ?? "The core became too unstable.";
          this.btnEndSandbox.classList.remove("hidden");
        }
        const classesLogged = [
          snap.milestones.observedL ? "L" : null,
          snap.milestones.observedT ? "T" : null,
          snap.milestones.observedY ? "Y" : null
        ].filter(Boolean).join(", ");
        this.endStats.innerHTML = `
        <strong>Research Score:</strong> ${snap.score} (Best: ${snap.highScore})<br/>
        <strong>Final Mass:</strong> ${snap.massMJ.toFixed(1)} MJ (${meta.label})<br/>
        <strong>Deuterium Sorted:</strong> ${snap.milestones.sortedDeuterium} &nbsp;|&nbsp;
        <strong>Flares Blocked:</strong> ${snap.milestones.blockedFlares} &nbsp;|&nbsp;
        <strong>Brown Dwarf Classes:</strong> ${classesLogged || "None yet"}
      `;
      } else {
        this.endModal.classList.add("hidden");
      }
    }
  };

  // src/scenes/ObservatoryScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var ObservatoryScene = class extends import_phaser.default.Scene {
    sim;
    bgImage;
    starGfx;
    scaleGfx;
    fxGfx;
    fulcrumSprite;
    bodyAura;
    bodySprite;
    bodyMassText;
    counterweightText;
    flareLabel;
    orbVisuals = /* @__PURE__ */ new Map();
    particles = [];
    stars = [];
    currentBeamAngle = -0.1;
    currentBodyKey = "body_gas_giant";
    bodyPulsePhase = 0;
    shieldFlashAlpha = 0;
    currentShieldAngle = -Math.PI / 2;
    // Layout coordinates recomputed on resize
    cx = 640;
    cy = 360;
    beamHalfLen = 175;
    pivotY = 420;
    baseBodyDisplayPx = 156;
    leftPanX = 465;
    leftPanY = 340;
    rightPanX = 815;
    rightPanY = 340;
    vfxListener;
    resizeListener;
    constructor() {
      super({ key: "ObservatoryScene" });
    }
    init(data) {
      if (data?.sim) {
        this.sim = data.sim;
      }
      this.orbVisuals.clear();
      this.particles = [];
      this.currentBeamAngle = -0.1;
      this.currentBodyKey = "body_gas_giant";
      this.shieldFlashAlpha = 0;
    }
    preload() {
      this.load.image("nebula_bg", "assets/backgrounds/nebula_bg.png");
      this.load.image("body_gas_giant", "assets/sprites/body_gas_giant.png");
      this.load.image("body_l_dwarf", "assets/sprites/body_l_dwarf.png");
      this.load.image("body_t_dwarf", "assets/sprites/body_t_dwarf.png");
      this.load.image("body_y_dwarf", "assets/sprites/body_y_dwarf.png");
      this.load.image("body_red_dwarf", "assets/sprites/body_red_dwarf.png");
      this.load.image("fulcrum_base", "assets/sprites/fulcrum_base.png");
      this.load.image("isotope_h", "assets/sprites/isotope_h.png");
      this.load.image("isotope_d", "assets/sprites/isotope_d.png");
    }
    create() {
      this.bgImage = this.add.image(0, 0, "nebula_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.starGfx = this.add.graphics().setDepth(1);
      this.scaleGfx = this.add.graphics().setDepth(3);
      this.fulcrumSprite = this.add.image(0, 0, "fulcrum_base").setOrigin(0.5, 0.08).setDepth(4);
      this.bodyAura = this.add.circle(0, 0, 88, 15221704, 0.22).setBlendMode(import_phaser.default.BlendModes.ADD).setDepth(5);
      const startMeta = SPECTRAL_INFO.planet;
      this.bodySprite = this.add.image(0, 0, startMeta.spriteKey).setOrigin(0.5, startMeta.originY).setDepth(6);
      this.bodyMassText = this.add.text(0, 0, "1.0 MJ", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "15px",
        fontStyle: "bold",
        color: "#ffffff",
        stroke: "#0b061a",
        strokeThickness: 4
      }).setOrigin(0.5, 0).setDepth(8);
      this.counterweightText = this.add.text(0, 0, "EQUILIBRIUM", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#bae6fd",
        stroke: "#0b061a",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5).setDepth(8);
      this.flareLabel = this.add.text(0, 0, "", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "15px",
        fontStyle: "bold",
        color: "#fda4af",
        stroke: "#160516",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(12).setVisible(false);
      this.fxGfx = this.add.graphics().setDepth(11);
      this.stars = [];
      for (let i = 0; i < 65; i++) {
        this.stars.push({
          x: Math.random(),
          y: Math.random(),
          r: 0.8 + Math.random() * 1.8,
          phase: Math.random() * Math.PI * 2,
          speed: 0.8 + Math.random() * 2.2
        });
      }
      this.vfxListener = (payload) => this.handleVfx(payload);
      this.sim.on("vfx", this.vfxListener);
      this.input.on("pointerdown", (pointer, currentlyOver) => {
        if (currentlyOver.length > 0) return;
        if (this.sim.screen !== "playing" || this.sim.activePopup || this.sim.massMJ < 16) return;
        const dx = pointer.x - this.leftPanX;
        const dy = pointer.y - this.leftPanY;
        const dist = Math.hypot(dx, dy);
        if (dist > this.baseBodyDisplayPx * 0.35 && dist < this.baseBodyDisplayPx * 1.9) {
          const angle = Math.atan2(dy, dx);
          let arc = "top";
          if (angle < -Math.PI * 0.72 || angle > Math.PI * 0.65) {
            arc = "left";
          } else if (angle > -Math.PI * 0.28 && angle <= Math.PI * 0.65) {
            arc = "right";
          } else {
            arc = "top";
          }
          this.sim.setShieldArc(arc);
        }
      });
      this.updateLayout(this.scale.width, this.scale.height);
      this.resizeListener = (gameSize) => {
        this.updateLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeListener);
      this.events.once("shutdown", () => {
        if (this.vfxListener) {
          this.sim.off("vfx", this.vfxListener);
        }
        if (this.resizeListener) {
          this.scale.off("resize", this.resizeListener);
        }
        this.orbVisuals.forEach((v) => v.container.destroy());
        this.orbVisuals.clear();
      });
    }
    updateLayout(width, height) {
      this.cx = width * 0.5;
      this.cy = height * 0.5;
      const bgScale = Math.max(width / 2048, height / 1024);
      this.bgImage.setPosition(this.cx, this.cy).setScale(bgScale);
      const isPortrait = height > width * 1.05;
      const isShortLandscape = height < 450;
      if (isPortrait) {
        this.pivotY = height * 0.54;
        this.beamHalfLen = Math.min(width * 0.31, 130);
        this.baseBodyDisplayPx = Math.min(width * 0.34, 140);
      } else if (isShortLandscape) {
        this.pivotY = height * 0.57;
        this.beamHalfLen = Math.min(width * 0.22, 165);
        this.baseBodyDisplayPx = Math.min(height * 0.32, 118);
      } else {
        this.pivotY = height * 0.56;
        this.beamHalfLen = Math.min(width * 0.21, 210);
        this.baseBodyDisplayPx = Math.min(height * 0.27, 178);
      }
      const fulcrumScale = Math.max(0.36, Math.min(0.68, this.baseBodyDisplayPx * 0.88 / 256));
      this.fulcrumSprite.setPosition(this.cx, this.pivotY).setScale(fulcrumScale);
    }
    handleVfx(payload) {
      if (payload.type === "massAdded") {
        this.spawnBurst(this.leftPanX, this.leftPanY, 14, 15221704, 120);
        this.tweens.add({
          targets: this.bodySprite,
          scaleX: this.bodySprite.scaleX * 1.12,
          scaleY: this.bodySprite.scaleY * 1.12,
          duration: 110,
          yoyo: true,
          ease: "Quad.easeOut"
        });
      } else if (payload.type === "fusionIgnite") {
        const color = payload.stellar ? 16707722 : 16739302;
        this.spawnBurst(this.leftPanX, this.leftPanY, 36, color, 220);
        this.cameras.main.flash(320, payload.stellar ? 255 : 235, payload.stellar ? 225 : 80, payload.stellar ? 140 : 210);
      } else if (payload.type === "isotopeSorted") {
        const color = payload.good ? payload.kind === "D" ? 16020150 : 3718648 : 16478597;
        const tx = payload.fed ? this.leftPanX : this.cx + this.beamHalfLen * 1.25;
        const ty = payload.fed ? this.leftPanY : this.pivotY - 120;
        this.spawnBurst(tx, ty, 16, color, 140);
      } else if (payload.type === "flareDeflect") {
        this.shieldFlashAlpha = 1;
        this.spawnBurst(this.leftPanX, this.leftPanY - 20, 26, 3718648, 190);
      } else if (payload.type === "flareHit") {
        this.cameras.main.shake(260, 0.012);
        this.spawnBurst(this.leftPanX, this.leftPanY, 28, 16478597, 200);
      } else if (payload.type === "classChanged") {
        const meta = SPECTRAL_INFO[payload.spectralClass];
        this.spawnBurst(this.leftPanX, this.leftPanY, 20, meta.glowColor, 150);
      }
    }
    spawnBurst(x, y, count, color, speed) {
      for (let i = 0; i < count; i++) {
        if (this.particles.length > 160) break;
        const angle = Math.random() * Math.PI * 2;
        const mag = speed * (0.35 + Math.random() * 0.75);
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * mag,
          vy: Math.sin(angle) * mag,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.45,
          size: 2.2 + Math.random() * 3.8,
          color
        });
      }
    }
    update(time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.sim.step(dt);
      this.bodyPulsePhase += dt * 2.4;
      if (this.shieldFlashAlpha > 0) {
        this.shieldFlashAlpha = Math.max(0, this.shieldFlashAlpha - dt * 2.2);
      }
      this.starGfx.clear();
      const w = this.scale.width;
      const h = this.scale.height;
      for (const s of this.stars) {
        const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * 1e-3 * s.speed + s.phase));
        this.starGfx.fillStyle(15324671, a);
        this.starGfx.fillCircle(s.x * w, s.y * h, s.r);
      }
      const targetAngle = import_phaser.default.Math.Clamp(this.sim.equilibriumBalance * 0.26, -0.28, 0.28);
      this.currentBeamAngle = import_phaser.default.Math.Linear(this.currentBeamAngle, targetAngle, Math.min(1, dt * 6));
      const cosA = Math.cos(this.currentBeamAngle);
      const sinA = Math.sin(this.currentBeamAngle);
      const leftEndX = this.cx - cosA * this.beamHalfLen;
      const leftEndY = this.pivotY - sinA * this.beamHalfLen;
      const rightEndX = this.cx + cosA * this.beamHalfLen;
      const rightEndY = this.pivotY + sinA * this.beamHalfLen;
      const panRise = Math.max(54, this.baseBodyDisplayPx * 0.48);
      this.leftPanX = leftEndX;
      this.leftPanY = leftEndY - panRise;
      this.rightPanX = rightEndX;
      this.rightPanY = rightEndY - panRise * 0.72;
      this.drawBalanceScale(leftEndX, leftEndY, rightEndX, rightEndY);
      const meta = SPECTRAL_INFO[this.sim.spectralClass];
      if (this.currentBodyKey !== meta.spriteKey) {
        this.currentBodyKey = meta.spriteKey;
        this.bodySprite.setTexture(meta.spriteKey);
        this.bodySprite.setOrigin(0.5, meta.originY);
      }
      const massGrow = 0.76 + Math.log10(Math.max(1, this.sim.massMJ)) / 2 * 0.46;
      const desiredDiameter = this.baseBodyDisplayPx * massGrow;
      const bodyScale = desiredDiameter / meta.bodyPixelHeight;
      const pulse = 1 + Math.sin(this.bodyPulsePhase) * (this.sim.massMJ >= 13 ? 0.018 : 8e-3);
      this.bodySprite.setPosition(this.leftPanX, this.leftPanY).setScale(bodyScale * pulse);
      this.bodyAura.setPosition(this.leftPanX, this.leftPanY).setFillStyle(meta.glowColor, this.sim.massMJ >= 13 ? 0.24 + 0.08 * Math.sin(this.bodyPulsePhase) : 0.12).setRadius(desiredDiameter * 0.62);
      this.bodyMassText.setPosition(this.leftPanX, leftEndY + 12).setText(`${this.sim.massMJ.toFixed(1)} MJ \u2022 ${meta.shortLabel}`);
      const eqState = Math.abs(this.sim.equilibriumBalance) <= 0.35 ? "BALANCED" : this.sim.equilibriumBalance > 0.35 ? "OVERHEAT!" : "COOL CORE";
      this.counterweightText.setPosition(this.rightPanX, rightEndY + 12).setText(`${Math.round(this.sim.temperatureK)} K \u2022 ${eqState}`).setColor(
        eqState === "BALANCED" ? "#6ee7b7" : eqState === "OVERHEAT!" ? "#fda4af" : "#7dd3fc"
      );
      this.syncIsotopes(dt);
      this.fxGfx.clear();
      this.drawShieldAndFlare(desiredDiameter * 0.66, dt);
      this.updateParticles(dt);
    }
    drawBalanceScale(lx, ly, rx, ry) {
      const g = this.scaleGfx;
      g.clear();
      const balanced = Math.abs(this.sim.equilibriumBalance) <= 0.35 && this.sim.massMJ >= 13;
      const beamColor = balanced ? 15221704 : this.sim.equilibriumBalance > 0.55 ? 16478597 : 6514417;
      g.lineStyle(12, beamColor, 0.22);
      g.beginPath();
      g.moveTo(lx, ly);
      g.lineTo(rx, ry);
      g.strokePath();
      g.lineStyle(6, 2760530, 1);
      g.beginPath();
      g.moveTo(lx, ly);
      g.lineTo(rx, ry);
      g.strokePath();
      g.lineStyle(2, balanced ? 16109822 : 8246268, 0.9);
      g.beginPath();
      g.moveTo(lx, ly);
      g.lineTo(rx, ry);
      g.strokePath();
      g.lineStyle(3, 15221704, 0.75);
      g.strokeEllipse(lx, ly - 4, this.baseBodyDisplayPx * 0.75, 16);
      g.fillStyle(15221704, 0.16);
      g.fillEllipse(lx, ly - 4, this.baseBodyDisplayPx * 0.75, 16);
      g.lineStyle(3, 3718648, 0.75);
      g.strokeEllipse(rx, ry - 4, this.baseBodyDisplayPx * 0.58, 14);
      g.fillStyle(3718648, 0.16);
      g.fillEllipse(rx, ry - 4, this.baseBodyDisplayPx * 0.58, 14);
      const barH = Math.max(24, Math.min(96, this.sim.temperatureK / 3200 * 96));
      const colColor = this.sim.temperatureK >= 2500 ? 16707722 : this.sim.temperatureK >= 1300 ? 16347926 : this.sim.temperatureK >= 600 ? 15221704 : 3718648;
      g.fillStyle(colColor, 0.28);
      g.fillRoundedRect(rx - 24, ry - 12 - barH, 48, barH, 8);
      g.lineStyle(2, colColor, 0.95);
      g.strokeRoundedRect(rx - 24, ry - 12 - barH, 48, barH, 8);
      const winBotY = ry - 12 - 600 / 3200 * 96;
      const winTopY = ry - 12 - 1950 / 3200 * 96;
      g.lineStyle(2, 15772668, 0.65);
      g.beginPath();
      g.moveTo(rx - 30, winBotY);
      g.lineTo(rx - 25, winBotY);
      g.moveTo(rx - 30, winTopY);
      g.lineTo(rx - 25, winTopY);
      g.strokePath();
      g.fillStyle(985636, 1);
      g.fillCircle(this.cx, this.pivotY, 11);
      g.lineStyle(2.5, 3718648, 1);
      g.strokeCircle(this.cx, this.pivotY, 11);
    }
    syncIsotopes(dt) {
      const activeIds = new Set(this.sim.isotopes.map((o) => o.id));
      for (const [id, vis] of this.orbVisuals.entries()) {
        if (!activeIds.has(id)) {
          vis.container.destroy();
          this.orbVisuals.delete(id);
        }
      }
      const startX = Math.min(this.scale.width - 42, this.cx + this.beamHalfLen * 1.15);
      const startY = Math.max(125, this.pivotY - this.baseBodyDisplayPx * 1.15);
      for (const orb of this.sim.isotopes) {
        let vis = this.orbVisuals.get(orb.id);
        if (!vis) {
          const container = this.add.container(startX, startY).setDepth(9);
          const sprite = this.add.image(0, 0, orb.kind === "D" ? "isotope_d" : "isotope_h").setScale(0.22);
          const label = this.add.text(0, 0, orb.kind, {
            fontFamily: '"Chakra Petch", sans-serif',
            fontSize: "18px",
            fontStyle: "bold",
            color: "#ffffff",
            stroke: "#090418",
            strokeThickness: 4
          }).setOrigin(0.5, 0.5);
          container.add([sprite, label]);
          container.setSize(56, 56);
          container.setInteractive({ useHandCursor: true });
          container.on("pointerdown", () => {
            this.sim.interactOrb(orb.id);
          });
          vis = { id: orb.id, kind: orb.kind, container, sprite, label };
          this.orbVisuals.set(orb.id, vis);
        }
        const t = orb.progress;
        const arcLift = Math.sin(t * Math.PI) * 58 + orb.lane * 36 * (1 - t);
        const x = import_phaser.default.Math.Linear(startX, this.leftPanX, t);
        const y = import_phaser.default.Math.Linear(startY, this.leftPanY, t) - arcLift;
        vis.container.setPosition(x, y);
        vis.sprite.rotation += dt * (orb.kind === "D" ? 1.8 : -1.4);
      }
    }
    drawShieldAndFlare(shieldRadius, dt) {
      const g = this.fxGfx;
      if (this.sim.massMJ >= 16) {
        const targetRad = this.sim.shieldArc === "left" ? Math.PI : this.sim.shieldArc === "right" ? 0 : -Math.PI / 2;
        let diff = targetRad - this.currentShieldAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.currentShieldAngle += diff * Math.min(1, dt * 12);
        const span = Math.PI * 0.36;
        const a0 = this.currentShieldAngle - span;
        const a1 = this.currentShieldAngle + span;
        g.lineStyle(12, 3718648, 0.22 + this.shieldFlashAlpha * 0.45);
        g.beginPath();
        g.arc(this.leftPanX, this.leftPanY, shieldRadius, a0, a1, false);
        g.strokePath();
        g.lineStyle(4, 12248829, 0.95);
        g.beginPath();
        g.arc(this.leftPanX, this.leftPanY, shieldRadius, a0, a1, false);
        g.strokePath();
      }
      const flare = this.sim.activeFlare;
      if (!flare) {
        this.flareLabel.setVisible(false);
        return;
      }
      const dirRad = flare.arc === "left" ? Math.PI : flare.arc === "right" ? 0 : -Math.PI / 2;
      const progress = 1 - flare.timeRemaining / flare.totalDuration;
      const outerDist = shieldRadius + 150;
      const currDist = import_phaser.default.Math.Linear(outerDist, shieldRadius + 6, progress);
      const fx = this.leftPanX + Math.cos(dirRad) * currDist;
      const fy = this.leftPanY + Math.sin(dirRad) * currDist;
      const tailX = this.leftPanX + Math.cos(dirRad) * (currDist + 65);
      const tailY = this.leftPanY + Math.sin(dirRad) * (currDist + 65);
      g.lineStyle(16, 16478597, 0.28);
      g.beginPath();
      g.moveTo(tailX, tailY);
      g.lineTo(fx, fy);
      g.strokePath();
      g.lineStyle(5, 16707722, 0.92);
      g.beginPath();
      g.moveTo(tailX, tailY);
      g.lineTo(fx, fy);
      g.strokePath();
      g.fillStyle(16478597, 0.95);
      g.fillCircle(fx, fy, 11 + Math.sin(progress * 24) * 2);
      g.fillStyle(16777215, 0.9);
      g.fillCircle(fx, fy, 5);
      const labelX = import_phaser.default.Math.Clamp(
        this.leftPanX + Math.cos(dirRad) * (shieldRadius + 78),
        72,
        this.scale.width - 72
      );
      const labelY = import_phaser.default.Math.Clamp(
        this.leftPanY + Math.sin(dirRad) * (shieldRadius + 78),
        115,
        this.scale.height - 115
      );
      this.flareLabel.setVisible(true).setPosition(labelX, labelY).setText(`FLARE ${flare.arc.toUpperCase()} \u2022 ${flare.timeRemaining.toFixed(1)}s`);
    }
    updateParticles(dt) {
      const g = this.fxGfx;
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.95;
        p.vy *= 0.95;
        const alpha = 1 - p.life / p.maxLife;
        g.fillStyle(p.color, alpha);
        g.fillCircle(p.x, p.y, p.size * alpha);
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/simulation.ts
  var ARCS = ["left", "top", "right"];
  var SubstellarSim = class extends eventemitter3_default {
    screen = "title";
    sandbox = false;
    paused = false;
    massMJ = 1;
    temperatureK = 260;
    deuteriumFuel = 0;
    equilibriumBalance = -0.22;
    stability = 100;
    score = 0;
    highScore = 0;
    spectralClass = "planet";
    shieldArc = "top";
    coolingActive = false;
    isotopes = [];
    activeFlare = null;
    milestones = this.createEmptyMilestones();
    tutorialStep = -1;
    activePopup = null;
    missionComplete = false;
    gameOverReason = null;
    shownPopups = /* @__PURE__ */ new Set();
    nextOrbId = 1;
    nextFlareId = 1;
    orbSpawnTimer = 1.2;
    flareSpawnTimer = 7.5;
    scoreAccum = 0;
    uiEmitTimer = 0;
    createEmptyMilestones() {
      return {
        ignitedDeuterium: false,
        sortedDeuterium: 0,
        blockedFlares: 0,
        observedL: false,
        observedT: false,
        observedY: false,
        ignitedHydrogen: false
      };
    }
    setHighScore(score) {
      if (Number.isFinite(score) && score > this.highScore) {
        this.highScore = Math.floor(score);
      }
    }
    startNewRun(sandbox = false) {
      this.screen = "playing";
      this.sandbox = sandbox;
      this.paused = false;
      this.massMJ = 1;
      this.temperatureK = 260;
      this.deuteriumFuel = 0;
      this.equilibriumBalance = -0.22;
      this.stability = 100;
      this.score = 0;
      this.spectralClass = "planet";
      this.shieldArc = "top";
      this.coolingActive = false;
      this.isotopes = [];
      this.activeFlare = null;
      this.milestones = this.createEmptyMilestones();
      this.shownPopups.clear();
      this.tutorialStep = sandbox ? -1 : 0;
      this.activePopup = null;
      this.missionComplete = false;
      this.gameOverReason = null;
      this.orbSpawnTimer = 1.4;
      this.flareSpawnTimer = 7.5;
      this.scoreAccum = 0;
      this.emitState();
    }
    enterSandboxFromComplete() {
      this.sandbox = true;
      this.screen = "playing";
      this.paused = false;
      this.stability = Math.max(this.stability, 80);
      this.gameOverReason = null;
      this.emitState();
    }
    advanceTutorial() {
      if (this.tutorialStep < 0) return;
      this.emit("sfx", { key: "ui_click" });
      if (this.tutorialStep + 1 < TUTORIAL_STEPS.length) {
        this.tutorialStep += 1;
      } else {
        this.tutorialStep = -1;
      }
      this.emitState();
    }
    skipTutorial() {
      if (this.tutorialStep < 0) return;
      this.emit("sfx", { key: "ui_click" });
      this.tutorialStep = -1;
      this.emitState();
    }
    dismissPopup() {
      if (!this.activePopup) return;
      this.emit("sfx", { key: "ui_click" });
      this.activePopup = null;
      this.emitState();
    }
    setPaused(paused) {
      this.paused = paused;
      this.emitState();
    }
    toggleCooling() {
      if (this.screen !== "playing") return;
      this.coolingActive = !this.coolingActive;
      this.emit("sfx", { key: "ui_click", rate: this.coolingActive ? 0.85 : 1.15 });
      this.emitState();
    }
    setShieldArc(arc) {
      if (this.screen !== "playing") return;
      if (this.shieldArc !== arc) {
        this.shieldArc = arc;
        this.emit("sfx", { key: "ui_click", rate: 1.2 });
        this.emitState();
      }
    }
    addMass(amountMJ) {
      if (this.screen !== "playing" || this.activePopup) return;
      const prevMass = this.massMJ;
      const nextMass = Math.min(100, Math.round((this.massMJ + amountMJ) * 10) / 10);
      const delta = nextMass - prevMass;
      if (delta <= 0) {
        this.emit("sfx", { key: "ui_click", rate: 0.7 });
        return;
      }
      this.massMJ = nextMass;
      this.coolingActive = false;
      if (nextMass < 13) {
        this.temperatureK = Math.min(490, this.temperatureK + delta * 18);
      } else if (nextMass < 80) {
        this.temperatureK = Math.min(2400, this.temperatureK + delta * 24);
        this.deuteriumFuel = Math.min(100, this.deuteriumFuel + delta * 1.4);
      } else {
        this.temperatureK = Math.min(3450, Math.max(2800, this.temperatureK + delta * 28));
      }
      this.score += Math.round(delta * 12);
      this.emit("sfx", { key: "mass_add", rate: 0.9 + this.massMJ / 100 * 0.3 });
      this.emit("vfx", { type: "massAdded", amount: delta });
      if (prevMass < 13 && this.massMJ >= 13) {
        this.milestones.ignitedDeuterium = true;
        this.deuteriumFuel = Math.max(this.deuteriumFuel, 62);
        this.temperatureK = Math.max(this.temperatureK, 1480);
        this.score += 250;
        this.tutorialStep = -1;
        this.emit("sfx", { key: "fusion_ignite" });
        this.emit("vfx", { type: "fusionIgnite", stellar: false });
        this.triggerPopup("deuterium_13mj");
      }
      if (prevMass < 80 && this.massMJ >= 80) {
        this.milestones.ignitedHydrogen = true;
        this.temperatureK = Math.max(this.temperatureK, 2920);
        this.score += 500;
        this.emit("sfx", { key: "fusion_ignite", rate: 1.18 });
        this.emit("vfx", { type: "fusionIgnite", stellar: true });
        this.triggerPopup("hydrogen_80mj");
      }
      this.updateSpectralClass();
      this.updateEquilibrium();
      this.checkHighScore();
      this.checkMissionComplete();
      this.emitState();
    }
    /** Sort a specific orb by ID (e.g., direct canvas tap/click) */
    interactOrb(orbId) {
      if (this.screen !== "playing" || this.activePopup) return;
      const idx = this.isotopes.findIndex((o) => o.id === orbId);
      if (idx === -1) return;
      const orb = this.isotopes[idx];
      const isStar = this.massMJ >= 80;
      const feed = orb.kind === "D" || isStar;
      this.resolveOrb(idx, feed);
    }
    /** Quick action buttons: Feed D or Divert H */
    quickSort(action) {
      if (this.screen !== "playing" || this.activePopup) return;
      if (this.isotopes.length === 0) {
        this.emit("sfx", { key: "ui_click", rate: 0.75 });
        return;
      }
      const wantedKind = action === "feed_d" ? "D" : "H";
      let bestIdx = -1;
      let bestProg = -1;
      for (let i = 0; i < this.isotopes.length; i++) {
        if (this.isotopes[i].kind === wantedKind && this.isotopes[i].progress > bestProg) {
          bestProg = this.isotopes[i].progress;
          bestIdx = i;
        }
      }
      if (bestIdx === -1) {
        bestIdx = 0;
        for (let i = 1; i < this.isotopes.length; i++) {
          if (this.isotopes[i].progress > this.isotopes[bestIdx].progress) {
            bestIdx = i;
          }
        }
      }
      this.resolveOrb(bestIdx, action === "feed_d");
    }
    resolveOrb(index, feed) {
      const [orb] = this.isotopes.splice(index, 1);
      const isStar = this.massMJ >= 80;
      if (feed) {
        if (orb.kind === "D" || isStar) {
          this.deuteriumFuel = Math.min(100, this.deuteriumFuel + 18);
          if (!isStar) {
            this.temperatureK = Math.min(2150, this.temperatureK + 145);
            this.milestones.sortedDeuterium += 1;
          } else {
            this.temperatureK = Math.min(3400, this.temperatureK + 70);
          }
          this.stability = Math.min(100, this.stability + 6);
          this.score += 100;
          this.emit("sfx", { key: "isotope_good" });
          this.emit("vfx", { type: "isotopeSorted", kind: orb.kind, fed: true, good: true, orbId: orb.id });
        } else {
          this.temperatureK = Math.max(240, this.temperatureK - 70);
          this.stability = Math.max(0, this.stability - 4);
          this.emit("sfx", { key: "isotope_bad" });
          this.emit("vfx", { type: "isotopeSorted", kind: orb.kind, fed: true, good: false, orbId: orb.id });
        }
      } else {
        if (orb.kind === "H" && !isStar) {
          this.score += 45;
          this.stability = Math.min(100, this.stability + 2);
          this.emit("sfx", { key: "isotope_good", rate: 1.25 });
          this.emit("vfx", { type: "isotopeSorted", kind: orb.kind, fed: false, good: true, orbId: orb.id });
        } else {
          this.emit("sfx", { key: "isotope_bad", rate: 0.9 });
          this.emit("vfx", { type: "isotopeSorted", kind: orb.kind, fed: false, good: false, orbId: orb.id });
        }
      }
      this.updateSpectralClass();
      this.updateEquilibrium();
      this.checkHighScore();
      this.checkMissionComplete();
      this.emitState();
    }
    step(dt) {
      if (this.screen !== "playing" || this.paused || this.activePopup) {
        return;
      }
      const clampedDt = Math.min(Math.max(dt, 0), 0.1);
      if (clampedDt <= 0) return;
      if (this.massMJ < 13) {
        const targetTemp = 240 + this.massMJ * 16;
        this.temperatureK += (targetTemp - this.temperatureK) * clampedDt * 0.45;
        if (this.coolingActive) {
          this.temperatureK = Math.max(180, this.temperatureK - 90 * clampedDt);
        }
      } else if (this.massMJ < 80) {
        if (this.coolingActive) {
          this.temperatureK = Math.max(260, this.temperatureK - 260 * clampedDt);
          this.deuteriumFuel = Math.max(0, this.deuteriumFuel - 4 * clampedDt);
        } else if (this.deuteriumFuel > 0) {
          this.deuteriumFuel = Math.max(0, this.deuteriumFuel - 2.2 * clampedDt);
          const fusionTarget = 980 + (this.massMJ - 13) * 11 + this.deuteriumFuel * 5.2;
          this.temperatureK += (fusionTarget - this.temperatureK) * clampedDt * 0.25;
        } else {
          this.temperatureK = Math.max(290, this.temperatureK - 65 * clampedDt);
        }
      } else {
        const targetStarTemp = 2850 + (this.massMJ - 80) * 24;
        if (this.coolingActive) {
          this.temperatureK = Math.max(2450, this.temperatureK - 180 * clampedDt);
        } else {
          this.temperatureK += (targetStarTemp - this.temperatureK) * clampedDt * 0.4;
        }
        this.deuteriumFuel = 100;
      }
      this.updateEquilibrium();
      const absEq = Math.abs(this.equilibriumBalance);
      if (this.massMJ >= 13) {
        if (absEq <= 0.35) {
          this.stability = Math.min(100, this.stability + 3.5 * clampedDt);
          this.scoreAccum += 8 * clampedDt;
        } else if (this.equilibriumBalance > 0.65) {
          if (!this.sandbox) {
            this.stability = Math.max(0, this.stability - 7.5 * clampedDt);
          }
        }
      }
      if (this.scoreAccum >= 1) {
        const add = Math.floor(this.scoreAccum);
        this.score += add;
        this.scoreAccum -= add;
      }
      if (this.massMJ >= 13) {
        this.orbSpawnTimer -= clampedDt;
        if (this.orbSpawnTimer <= 0 && this.isotopes.length < 4) {
          const kind = Math.random() < 0.56 ? "D" : "H";
          this.isotopes.push({
            id: this.nextOrbId++,
            kind,
            progress: 0,
            lane: (Math.random() * 2 - 1) * 0.72,
            speed: 0.145 + Math.random() * 0.035
          });
          this.orbSpawnTimer = 2.4 + Math.random() * 0.9;
        }
        for (let i = this.isotopes.length - 1; i >= 0; i--) {
          const orb = this.isotopes[i];
          orb.progress += orb.speed * clampedDt;
          if (orb.progress >= 1) {
            this.isotopes.splice(i, 1);
            if (orb.kind === "H" && this.massMJ < 80) {
              this.temperatureK = Math.max(260, this.temperatureK - 45);
            } else if (orb.kind === "D" && this.massMJ < 80) {
              this.deuteriumFuel = Math.min(100, this.deuteriumFuel + 5);
            }
          }
        }
      }
      if (this.massMJ >= 16 && this.tutorialStep < 0) {
        if (this.activeFlare) {
          this.activeFlare.timeRemaining -= clampedDt;
          if (this.activeFlare.timeRemaining <= 0) {
            const flare = this.activeFlare;
            this.activeFlare = null;
            if (this.shieldArc === flare.arc) {
              this.milestones.blockedFlares += 1;
              this.score += 180;
              this.stability = Math.min(100, this.stability + 8);
              this.emit("sfx", { key: "shield_block" });
              this.emit("vfx", { type: "flareDeflect", arc: flare.arc });
            } else {
              this.temperatureK = Math.min(2550, this.temperatureK + 260);
              if (!this.sandbox) {
                this.stability = Math.max(0, this.stability - 22);
              }
              this.emit("sfx", { key: "flare_hit" });
              this.emit("vfx", { type: "flareHit", arc: flare.arc });
            }
            this.flareSpawnTimer = 11.5 + Math.random() * 3.5;
          }
        } else {
          this.flareSpawnTimer -= clampedDt;
          if (this.flareSpawnTimer <= 0) {
            const arc = ARCS[Math.floor(Math.random() * ARCS.length)];
            this.activeFlare = {
              id: this.nextFlareId++,
              arc,
              timeRemaining: 5,
              totalDuration: 5,
              intensity: 1
            };
            this.emit("sfx", { key: "flare_warn" });
            this.triggerPopup("radiation_flare");
          }
        }
      }
      this.updateSpectralClass();
      this.checkHighScore();
      this.checkMissionComplete();
      if (!this.sandbox && this.stability <= 0) {
        this.screen = "gameover";
        this.gameOverReason = "Your core overheated from unshielded radiation flares and thermal imbalance. Cool the core and angle the Magnetic Shield to keep Equilibrium!";
        this.emit("sfx", { key: "flare_hit", rate: 0.7 });
        this.emitState();
        return;
      }
      this.uiEmitTimer += clampedDt;
      if (this.uiEmitTimer >= 0.08) {
        this.uiEmitTimer = 0;
        this.emitState();
      }
    }
    updateEquilibrium() {
      if (this.massMJ < 13) {
        this.equilibriumBalance = -0.25 + this.massMJ / 13 * 0.18;
      } else if (this.massMJ < 80) {
        const normalized = (this.temperatureK - 1250) / 1e3;
        this.equilibriumBalance = Math.max(-1, Math.min(1, normalized));
      } else {
        const normalized = (this.temperatureK - 2950) / 700;
        this.equilibriumBalance = Math.max(-0.5, Math.min(0.85, normalized));
      }
    }
    updateSpectralClass() {
      let nextClass;
      if (this.massMJ < 13) {
        nextClass = "planet";
      } else if (this.massMJ >= 80) {
        nextClass = "M";
      } else if (this.temperatureK >= 1300) {
        nextClass = "L";
      } else if (this.temperatureK >= 600) {
        nextClass = "T";
      } else {
        nextClass = "Y";
      }
      if (nextClass !== this.spectralClass) {
        this.spectralClass = nextClass;
        this.emit("vfx", { type: "classChanged", spectralClass: nextClass });
      }
      if (nextClass === "L" && !this.milestones.observedL) {
        this.milestones.observedL = true;
        this.score += 150;
        if (!this.activePopup) {
          this.triggerPopup("class_l");
        }
      } else if (nextClass === "T" && !this.milestones.observedT) {
        this.milestones.observedT = true;
        this.score += 150;
        this.emit("sfx", { key: "milestone" });
        this.triggerPopup("class_t");
      } else if (nextClass === "Y" && !this.milestones.observedY) {
        this.milestones.observedY = true;
        this.score += 200;
        this.emit("sfx", { key: "milestone" });
        this.triggerPopup("class_y");
      }
    }
    triggerPopup(key) {
      if (this.sandbox || this.shownPopups.has(key)) return;
      const popup = EDU_POPUPS[key];
      if (!popup) return;
      this.shownPopups.add(key);
      this.activePopup = popup;
    }
    checkHighScore() {
      if (this.score > this.highScore) {
        this.highScore = this.score;
        this.emit("recordScore", this.highScore, this.spectralClass);
      }
    }
    checkMissionComplete() {
      if (this.sandbox || this.missionComplete || this.activePopup) return;
      const spectralTourDone = this.milestones.observedL && this.milestones.observedT && this.milestones.observedY;
      const coreGoalsDone = this.milestones.ignitedDeuterium && this.milestones.sortedDeuterium >= 3 && (this.milestones.ignitedHydrogen || spectralTourDone);
      if (coreGoalsDone) {
        this.missionComplete = true;
        this.screen = "gameover";
        this.score += 400;
        this.checkHighScore();
        this.emit("sfx", { key: "milestone", rate: 1.05 });
        this.emitState();
      }
    }
    getSnapshot() {
      return {
        screen: this.screen,
        sandbox: this.sandbox,
        paused: this.paused,
        massMJ: this.massMJ,
        temperatureK: Math.round(this.temperatureK),
        deuteriumFuel: Math.round(this.deuteriumFuel),
        equilibriumBalance: this.equilibriumBalance,
        stability: Math.round(this.stability),
        score: Math.floor(this.score),
        highScore: Math.floor(this.highScore),
        spectralClass: this.spectralClass,
        shieldArc: this.shieldArc,
        coolingActive: this.coolingActive,
        isotopes: this.isotopes.map((o) => ({ ...o })),
        activeFlare: this.activeFlare ? { ...this.activeFlare } : null,
        milestones: { ...this.milestones },
        tutorialStep: this.tutorialStep,
        activePopup: this.activePopup,
        missionComplete: this.missionComplete,
        gameOverReason: this.gameOverReason
      };
    }
    emitState() {
      this.emit("state", this.getSnapshot());
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const audio = new GameAudio();
    const sim = new SubstellarSim();
    const savedHighScore = await loadState("substellar_high_score", 0);
    sim.setHighScore(savedHighScore);
    sim.on("sfx", ({ key, rate }) => {
      audio.play(key, { rate });
    });
    sim.on("recordScore", (newHigh) => {
      void saveState("substellar_high_score", newHigh);
    });
    registerAutoSave(() => ({ substellar_high_score: sim.highScore }), { intervalMs: 15e3 });
    new HudController(sim, audio);
    const scene = new ObservatoryScene();
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#090614",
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
    phaserGame.scene.start("ObservatoryScene", { sim });
    phaserGame.canvas?.addEventListener("webglcontextlost", (ev) => {
      ev.preventDefault();
      sim.setPaused(true);
    });
    phaserGame.canvas?.addEventListener("webglcontextrestored", () => {
      sim.setPaused(false);
    });
    window.game = {
      get state() {
        const snap = sim.getSnapshot();
        return {
          screen: snap.screen,
          score: snap.score,
          lives: Math.max(0, Math.ceil(snap.stability / 25)),
          massMJ: snap.massMJ,
          temperatureK: snap.temperatureK,
          spectralClass: snap.spectralClass,
          stability: snap.stability,
          sandbox: snap.sandbox,
          player: {
            x: Math.round(window.innerWidth * 0.35),
            y: Math.round(window.innerHeight * 0.52),
            massMJ: snap.massMJ,
            shieldArc: snap.shieldArc
          },
          milestones: snap.milestones
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        sim.emitState();
      },
      pause() {
        sim.setPaused(true);
      },
      resume() {
        sim.setPaused(false);
      },
      addMass(amount) {
        sim.addMass(amount);
      },
      setShield(arc) {
        sim.setShieldArc(arc);
      },
      startGame(sandbox = false) {
        sim.startNewRun(sandbox);
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLU1CcndONi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9lZHVjYXRpb24udHMiLCAiLi4vc3JjL2h1ZC50cyIsICIuLi9zcmMvc2NlbmVzL09ic2VydmF0b3J5U2NlbmUudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IEdhbWVBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vaHVkJztcbmltcG9ydCB7IE9ic2VydmF0b3J5U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9PYnNlcnZhdG9yeVNjZW5lJztcbmltcG9ydCB7IFN1YnN0ZWxsYXJTaW0gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBTaGllbGRBcmMgfSBmcm9tICcuL3R5cGVzJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCBldmVuIGlmIGZvbnQgcHJvbWlzZSByZWplY3RzXG4gICAgfVxuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgR2FtZUF1ZGlvKCk7XG4gIGNvbnN0IHNpbSA9IG5ldyBTdWJzdGVsbGFyU2ltKCk7XG5cbiAgLy8gSHlkcmF0ZSBsaWZldGltZSBiZXN0IHNjb3JlIGZyb20gUGlsbG93Zm9ydCBzdG9yYWdlXG4gIGNvbnN0IHNhdmVkSGlnaFNjb3JlID0gYXdhaXQgbG9hZFN0YXRlPG51bWJlcj4oJ3N1YnN0ZWxsYXJfaGlnaF9zY29yZScsIDApO1xuICBzaW0uc2V0SGlnaFNjb3JlKHNhdmVkSGlnaFNjb3JlKTtcblxuICBzaW0ub24oJ3NmeCcsICh7IGtleSwgcmF0ZSB9KSA9PiB7XG4gICAgYXVkaW8ucGxheShrZXksIHsgcmF0ZSB9KTtcbiAgfSk7XG5cbiAgc2ltLm9uKCdyZWNvcmRTY29yZScsIChuZXdIaWdoKSA9PiB7XG4gICAgdm9pZCBzYXZlU3RhdGUoJ3N1YnN0ZWxsYXJfaGlnaF9zY29yZScsIG5ld0hpZ2gpO1xuICB9KTtcblxuICByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IHN1YnN0ZWxsYXJfaGlnaF9zY29yZTogc2ltLmhpZ2hTY29yZSB9KSwgeyBpbnRlcnZhbE1zOiAxNTAwMCB9KTtcblxuICAvLyBCaW5kIEhVRCAmIGVkdWNhdGlvbmFsIG92ZXJsYXlzXG4gIG5ldyBIdWRDb250cm9sbGVyKHNpbSwgYXVkaW8pO1xuXG4gIC8vIEJvb3QgUGhhc2VyIDQgV2ViR0wyL1dlYkdMMSBPYnNlcnZhdG9yeSBTY2VuZVxuICBjb25zdCBzY2VuZSA9IG5ldyBPYnNlcnZhdG9yeVNjZW5lKCk7XG4gIGNvbnN0IHBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDkwNjE0JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW3NjZW5lXSxcbiAgfSk7XG5cbiAgcGhhc2VyR2FtZS5zY2VuZS5zdGFydCgnT2JzZXJ2YXRvcnlTY2VuZScsIHsgc2ltIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBwaGFzZXJHYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChldikgPT4ge1xuICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgc2ltLnNldFBhdXNlZCh0cnVlKTtcbiAgfSk7XG4gIHBoYXNlckdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRyZXN0b3JlZCcsICgpID0+IHtcbiAgICBzaW0uc2V0UGF1c2VkKGZhbHNlKTtcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyAmIGluc3BlY3Rpb25cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgY29uc3Qgc25hcCA9IHNpbS5nZXRTbmFwc2hvdCgpO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuOiBzbmFwLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IHNuYXAuc2NvcmUsXG4gICAgICAgIGxpdmVzOiBNYXRoLm1heCgwLCBNYXRoLmNlaWwoc25hcC5zdGFiaWxpdHkgLyAyNSkpLFxuICAgICAgICBtYXNzTUo6IHNuYXAubWFzc01KLFxuICAgICAgICB0ZW1wZXJhdHVyZUs6IHNuYXAudGVtcGVyYXR1cmVLLFxuICAgICAgICBzcGVjdHJhbENsYXNzOiBzbmFwLnNwZWN0cmFsQ2xhc3MsXG4gICAgICAgIHN0YWJpbGl0eTogc25hcC5zdGFiaWxpdHksXG4gICAgICAgIHNhbmRib3g6IHNuYXAuc2FuZGJveCxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgeDogTWF0aC5yb3VuZCh3aW5kb3cuaW5uZXJXaWR0aCAqIDAuMzUpLFxuICAgICAgICAgIHk6IE1hdGgucm91bmQod2luZG93LmlubmVySGVpZ2h0ICogMC41MiksXG4gICAgICAgICAgbWFzc01KOiBzbmFwLm1hc3NNSixcbiAgICAgICAgICBzaGllbGRBcmM6IHNuYXAuc2hpZWxkQXJjLFxuICAgICAgICB9LFxuICAgICAgICBtaWxlc3RvbmVzOiBzbmFwLm1pbGVzdG9uZXMsXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvICgxIC8gNjApKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzaW0uc3RlcChkdCk7XG4gICAgICB9XG4gICAgICBzaW0uZW1pdFN0YXRlKCk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNpbS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzaW0uc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIGFkZE1hc3MoYW1vdW50OiBudW1iZXIpIHtcbiAgICAgIHNpbS5hZGRNYXNzKGFtb3VudCk7XG4gICAgfSxcbiAgICBzZXRTaGllbGQoYXJjOiBTaGllbGRBcmMpIHtcbiAgICAgIHNpbS5zZXRTaGllbGRBcmMoYXJjKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZShzYW5kYm94ID0gZmFsc2UpIHtcbiAgICAgIHNpbS5zdGFydE5ld1J1bihzYW5kYm94KTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnbWFzc19hZGQnXG4gIHwgJ2lzb3RvcGVfZ29vZCdcbiAgfCAnaXNvdG9wZV9iYWQnXG4gIHwgJ2Z1c2lvbl9pZ25pdGUnXG4gIHwgJ2ZsYXJlX3dhcm4nXG4gIHwgJ3NoaWVsZF9ibG9jaydcbiAgfCAnZmxhcmVfaGl0J1xuICB8ICdtaWxlc3RvbmUnXG4gIHwgJ3VpX2NsaWNrJztcblxuY29uc3QgQVVESU9fVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vYW1iaWVudF9zcGFjZS5tcDMnLFxuICBtYXNzX2FkZDogJ2Fzc2V0cy9hdWRpby9tYXNzX2FkZC53YXYnLFxuICBpc290b3BlX2dvb2Q6ICdhc3NldHMvYXVkaW8vaXNvdG9wZV9nb29kLndhdicsXG4gIGlzb3RvcGVfYmFkOiAnYXNzZXRzL2F1ZGlvL2lzb3RvcGVfYmFkLndhdicsXG4gIGZ1c2lvbl9pZ25pdGU6ICdhc3NldHMvYXVkaW8vZnVzaW9uX2lnbml0ZS53YXYnLFxuICBmbGFyZV93YXJuOiAnYXNzZXRzL2F1ZGlvL2ZsYXJlX3dhcm4ud2F2JyxcbiAgc2hpZWxkX2Jsb2NrOiAnYXNzZXRzL2F1ZGlvL3NoaWVsZF9ibG9jay53YXYnLFxuICBmbGFyZV9oaXQ6ICdhc3NldHMvYXVkaW8vZmxhcmVfaGl0LndhdicsXG4gIG1pbGVzdG9uZTogJ2Fzc2V0cy9hdWRpby9taWxlc3RvbmUud2F2JyxcbiAgdWlfY2xpY2s6ICdhc3NldHMvYXVkaW8vdWlfY2xpY2sud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBHYW1lQXVkaW8ge1xuICBwcml2YXRlIHJlYWRvbmx5IG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjQyLFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdzdWJzdGVsbGFyX3NjYWxlX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNTUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyB1bmxvY2tBbmRTdGFydCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgICAgaWYgKCF0aGlzLmxvYWRlZCkge1xuICAgICAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZChBVURJT19UUkFDS1MpO1xuICAgICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICB9XG4gICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuNDIsIGZhZGVNczogNjAwIH0pO1xuICAgICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gTm9uLWZhdGFsIGluIGhlYWRsZXNzIG9yIGF1ZGlvLXJlc3RyaWN0ZWQgZW52aXJvbm1lbnRzXG4gICAgfVxuICB9XG5cbiAgcGxheShrZXk6IFNmeEtleSwgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyByYXRlPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXIgfSk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeChrZXksIHtcbiAgICAgIHZvbHVtZTogb3B0cz8udm9sdW1lID8/IDAuOCxcbiAgICAgIHJhdGU6IG9wdHM/LnJhdGUgPz8gMSxcbiAgICAgIGppdHRlcjogb3B0cz8uaml0dGVyID8/IDAuMDQsXG4gICAgfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIuZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBFZHVjYXRpb25hbFBvcHVwLCBTcGVjdHJhbENsYXNzLCBTcGVjdHJhbE1ldGEsIFR1dG9yaWFsU3RlcCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgU1BFQ1RSQUxfSU5GTzogUmVjb3JkPFNwZWN0cmFsQ2xhc3MsIFNwZWN0cmFsTWV0YT4gPSB7XG4gIHBsYW5ldDoge1xuICAgIGlkOiAncGxhbmV0JyxcbiAgICBsYWJlbDogJ0dhcyBHaWFudCBQbGFuZXQnLFxuICAgIHNob3J0TGFiZWw6ICdHYXMgR2lhbnQnLFxuICAgIGNsb3VkVHlwZTogJ0FtbW9uaWEgJiBXYXRlciBJY2UgQmFuZHMnLFxuICAgIHRlbXBSYW5nZTogJzwgNTAwIEsnLFxuICAgIHNwcml0ZUtleTogJ2JvZHlfZ2FzX2dpYW50JyxcbiAgICBnbG93Q29sb3I6IDB4MzhiZGY4LFxuICAgIGJhZGdlQmc6ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4yNCknLFxuICAgIGJhZGdlQm9yZGVyOiAncmdiYSg1NiwgMTg5LCAyNDgsIDAuNjUpJyxcbiAgICBib2R5UGl4ZWxIZWlnaHQ6IDM4MyxcbiAgICBvcmlnaW5ZOiAoMTI0ICsgMzgzIC8gMikgLyA1MTIsXG4gIH0sXG4gIEw6IHtcbiAgICBpZDogJ0wnLFxuICAgIGxhYmVsOiAnTC1UeXBlIEJyb3duIER3YXJmJyxcbiAgICBzaG9ydExhYmVsOiAnTC1Ed2FyZiAoSXJvbiBDbG91ZHMpJyxcbiAgICBjbG91ZFR5cGU6ICdNb2x0ZW4gSXJvbiAmIFNpbGljYXRlIER1c3QgQ2xvdWRzJyxcbiAgICB0ZW1wUmFuZ2U6ICcxMzAwIFx1MjAxMyAyMjAwIEsnLFxuICAgIHNwcml0ZUtleTogJ2JvZHlfbF9kd2FyZicsXG4gICAgZ2xvd0NvbG9yOiAweGY5NzMxNixcbiAgICBiYWRnZUJnOiAncmdiYSgyNDksIDExNSwgMjIsIDAuMjgpJyxcbiAgICBiYWRnZUJvcmRlcjogJ3JnYmEoMjUxLCAxNDYsIDYwLCAwLjcyKScsXG4gICAgYm9keVBpeGVsSGVpZ2h0OiAzODQsXG4gICAgb3JpZ2luWTogKDEyNCArIDM4NCAvIDIpIC8gNTEyLFxuICB9LFxuICBUOiB7XG4gICAgaWQ6ICdUJyxcbiAgICBsYWJlbDogJ1QtVHlwZSBCcm93biBEd2FyZicsXG4gICAgc2hvcnRMYWJlbDogJ1QtRHdhcmYgKE1ldGhhbmUpJyxcbiAgICBjbG91ZFR5cGU6ICdHbG93aW5nIE1hZ2VudGEgTWV0aGFuZSBDbG91ZHMnLFxuICAgIHRlbXBSYW5nZTogJzYwMCBcdTIwMTMgMTI5OSBLJyxcbiAgICBzcHJpdGVLZXk6ICdib2R5X3RfZHdhcmYnLFxuICAgIGdsb3dDb2xvcjogMHhlODQzYzgsXG4gICAgYmFkZ2VCZzogJ3JnYmEoMjMyLCA2NywgMjAwLCAwLjMwKScsXG4gICAgYmFkZ2VCb3JkZXI6ICdyZ2JhKDI0NCwgMTE0LCAxODIsIDAuNzgpJyxcbiAgICBib2R5UGl4ZWxIZWlnaHQ6IDM2NSxcbiAgICBvcmlnaW5ZOiAoMTMzICsgMzY1IC8gMikgLyA1MTIsXG4gIH0sXG4gIFk6IHtcbiAgICBpZDogJ1knLFxuICAgIGxhYmVsOiAnWS1UeXBlIEJyb3duIER3YXJmJyxcbiAgICBzaG9ydExhYmVsOiAnWS1Ed2FyZiAoVWx0cmEtQ29vbCknLFxuICAgIGNsb3VkVHlwZTogJ0ljeSBBbW1vbmlhICYgV2F0ZXIgQ2xvdWRzJyxcbiAgICB0ZW1wUmFuZ2U6ICc8IDYwMCBLJyxcbiAgICBzcHJpdGVLZXk6ICdib2R5X3lfZHdhcmYnLFxuICAgIGdsb3dDb2xvcjogMHg4MThjZjgsXG4gICAgYmFkZ2VCZzogJ3JnYmEoOTksIDEwMiwgMjQxLCAwLjMwKScsXG4gICAgYmFkZ2VCb3JkZXI6ICdyZ2JhKDEyOSwgMTQwLCAyNDgsIDAuNzUpJyxcbiAgICBib2R5UGl4ZWxIZWlnaHQ6IDM2MixcbiAgICBvcmlnaW5ZOiAoMTM0ICsgMzYyIC8gMikgLyA1MTIsXG4gIH0sXG4gIE06IHtcbiAgICBpZDogJ00nLFxuICAgIGxhYmVsOiAnVHJ1ZSBTdGFyIChSZWQgRHdhcmYpJyxcbiAgICBzaG9ydExhYmVsOiAnTS1TdGFyIChILUZ1c2lvbiknLFxuICAgIGNsb3VkVHlwZTogJ0JsYXppbmcgSHlkcm9nZW4gUGxhc21hIENvcm9uYScsXG4gICAgdGVtcFJhbmdlOiAnMjYwMCBcdTIwMTMgMzQwMCBLJyxcbiAgICBzcHJpdGVLZXk6ICdib2R5X3JlZF9kd2FyZicsXG4gICAgZ2xvd0NvbG9yOiAweGZlZjA4YSxcbiAgICBiYWRnZUJnOiAncmdiYSgyNDUsIDE1OCwgMTEsIDAuMzIpJyxcbiAgICBiYWRnZUJvcmRlcjogJ3JnYmEoMjUzLCAyMjQsIDcxLCAwLjgyKScsXG4gICAgYm9keVBpeGVsSGVpZ2h0OiAzMzMsXG4gICAgb3JpZ2luWTogKDE0OSArIDMzMyAvIDIpIC8gNTEyLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBbXSA9IFtcbiAge1xuICAgIHRpdGxlOiAnV2VsY29tZSB0byB0aGUgU3Vic3RlbGxhciBTY2FsZSEnLFxuICAgIGJvZHk6ICdZb3UgYXJlIGFuIGFzdHJvcGh5c2ljaXN0IGV4cGxvcmluZyB0aGUgY29zbWljIGdhcCBiZXR3ZWVuIGdpYW50IHBsYW5ldHMgYW5kIHRpbnkgc3RhcnMuIFJpZ2h0IG5vdyB5b3VyIHdvcmxkIGlzIDEgTUogKDEgSnVwaXRlciBNYXNzKSBcdTIwMTQgYSBjYWxtIEdhcyBHaWFudC4nLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICdQYWNrIE1hc3Mgb250byB0aGUgQmFsYW5jZSBGdWxjcnVtJyxcbiAgICBib2R5OiAnVXNlICsxIE1KLCArNSBNSiwgb3IgKzEwIE1KIChvciBrZXlzIDEsIDIsIDMpIHRvIHBhY2sgZ2FzIG9udG8geW91ciB3b3JsZC4gUmVhY2ggMTMgTUogdG8gY3J1c2ggdGhlIGNvcmUgaGFyZCBlbm91Z2ggdG8gaWduaXRlIGhlYXZ5LWh5ZHJvZ2VuIChEZXV0ZXJpdW0pIGZ1c2lvbiEnLFxuICAgIHRvdWNoQm9keTogJ1RhcCArMSBNSiwgKzUgTUosIG9yICsxMCBNSiBiZWxvdyB0byBwYWNrIGdhcyBvbnRvIHlvdXIgd29ybGQuIFJlYWNoIDEzIE1KIHRvIGNydXNoIHRoZSBjb3JlIGhhcmQgZW5vdWdoIHRvIGlnbml0ZSBoZWF2eS1oeWRyb2dlbiAoRGV1dGVyaXVtKSBmdXNpb24hJyxcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnS2VlcCBDb3JlIEVxdWlsaWJyaXVtICYgRXhwbG9yZScsXG4gICAgYm9keTogJ1dhdGNoIHRoZSBCYWxhbmNlIFNjYWxlIHRpbHQhIEtlZXAgdGhlIGNvcmUgYmFsYW5jZWQgaW4gdGhlIGdsb3dpbmcgZnVzaW9uIHpvbmUsIHNvcnQgaXNvdG9wZXMsIHNoaWVsZCBhZ2FpbnN0IHN0ZWxsYXIgZmxhcmVzLCBhbmQgY29vbCB5b3VyIGR3YXJmIHRvIHRvdXIgTCwgVCwgYW5kIFkgY2xvdWRzIFx1MjAxNCBvciBwdXNoIHRvIDgwIE1KIHRvIGlnbml0ZSBhIFRydWUgU3RhciEnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEVEVV9QT1BVUFM6IFJlY29yZDxzdHJpbmcsIEVkdWNhdGlvbmFsUG9wdXA+ID0ge1xuICBkZXV0ZXJpdW1fMTNtajoge1xuICAgIGlkOiAnZGV1dGVyaXVtXzEzbWonLFxuICAgIGV5ZWJyb3c6ICcxMyBNSiBUaHJlc2hvbGQgQ3Jvc3NlZCEnLFxuICAgIHRpdGxlOiAnQnJvd24gRHdhcmYgQm9ybiBcdTIwMTQgRGV1dGVyaXVtIEZ1c2lvbiEnLFxuICAgIGJvZHk6ICdBdCAxMyBKdXBpdGVyIG1hc3NlcywgZ3Jhdml0eSBzcXVlZXplcyB0aGUgY29yZSBoYXJkIGVub3VnaCB0byBmdXNlIERldXRlcml1bSAoaGVhdnkgaHlkcm9nZW4pLiBJdCBpcyBub3QgaGVhdnkgZW5vdWdoIGZvciBmdWxsIHN0YXItcG93ZXIgeWV0LCBzbyBpdCBiZWNvbWVzIGEgZ2xvd2luZyBCcm93biBEd2FyZiEgVXNlIHRoZSBJc290b3BlIFNvcnRlciB0byBGZWVkIEQgKG1hZ2VudGEpIGludG8gdGhlIGNvcmUgYW5kIERpdmVydCBIIChjeWFuKSBhd2F5LicsXG4gICAgdm9jYWJUZXJtOiAnRGV1dGVyaXVtIChIZWF2eSBIeWRyb2dlbiknLFxuICAgIHZvY2FiRGVmOiAnQSByYXJlLCBzbGlnaHRseSBoZWF2aWVyIGNvdXNpbiBvZiBub3JtYWwgaHlkcm9nZW4gdGhhdCBoYXMgb25lIHByb3RvbiBwbHVzIG9uZSBuZXV0cm9uLiBJdCBmdXNlcyBhdCBsb3dlciB0ZW1wZXJhdHVyZXMgdGhhbiByZWd1bGFyIGh5ZHJvZ2VuIScsXG4gIH0sXG4gIHJhZGlhdGlvbl9mbGFyZToge1xuICAgIGlkOiAncmFkaWF0aW9uX2ZsYXJlJyxcbiAgICBleWVicm93OiAnSW5jb21pbmcgQ29zbWljIEhhemFyZCcsXG4gICAgdGl0bGU6ICdTdGVsbGFyIFJhZGlhdGlvbiBGbGFyZSBEZXRlY3RlZCEnLFxuICAgIGJvZHk6ICdOZWFyYnkgc3RhcnMgc29tZXRpbWVzIGJsYXN0IHdhdmVzIG9mIHJhZGlhdGlvbiB0b3dhcmQgeW91bmcgYnJvd24gZHdhcmZzLiBBbmdsZSB5b3VyIE1hZ25ldGljIFNoaWVsZCAoTGVmdCwgVG9wLCBvciBSaWdodCBcdTIwMTQgb3Iga2V5cyBBIC8gVyAvIEQpIHRvd2FyZCB0aGUgZ2xvd2luZyB3YXJuaW5nIGFyYyBiZWZvcmUgdGhlIGZsYXJlIGhpdHMgdG8gcHJvdGVjdCB5b3VyIGNvcmUgc3RhYmlsaXR5IScsXG4gICAgdm9jYWJUZXJtOiAnTWFnbmV0b3NwaGVyZScsXG4gICAgdm9jYWJEZWY6ICdBbiBpbnZpc2libGUgbWFnbmV0aWMgYnViYmxlIGFyb3VuZCBhIHBsYW5ldCBvciBicm93biBkd2FyZiB0aGF0IGRlZmxlY3RzIGhhcm1mdWwgaGlnaC1lbmVyZ3kgcGFydGljbGVzIGZyb20gc3BhY2UuJyxcbiAgfSxcbiAgY2xhc3NfbDoge1xuICAgIGlkOiAnY2xhc3NfbCcsXG4gICAgZXllYnJvdzogJ1NwZWN0cmFsIENsYXNzIExvZ2dlZDogTCcsXG4gICAgdGl0bGU6ICdMLVR5cGUgQnJvd24gRHdhcmYgXHUyMDE0IElyb24gJiBTaWxpY2F0ZSBSYWluJyxcbiAgICBib2R5OiAnWW91bmcsIHdhcm0gYnJvd24gZHdhcmZzICgxMzAwXHUyMDEzMjIwMCBLKSBhcmUgaG90IGVub3VnaCB0byB2YXBvcml6ZSByb2NrIGFuZCBtZXRhbCBpbnRvIHN3aXJsaW5nIGNsb3VkcyBvZiBsaXF1aWQgaXJvbiBhbmQgc2lsaWNhdGUgZHVzdCEgTG9vayBhdCB0aG9zZSBnbG93aW5nIGJyb256ZS1jcmltc29uIGF0bW9zcGhlcmljIHJpZnRzLicsXG4gICAgdm9jYWJUZXJtOiAnU3BlY3RyYWwgQ2xhc3MnLFxuICAgIHZvY2FiRGVmOiAnQSBsZXR0ZXIgY29kZSAobGlrZSBMLCBULCBvciBZKSBhc3Ryb25vbWVycyB1c2UgdG8gc29ydCBzdGFycyBhbmQgYnJvd24gZHdhcmZzIGJ5IHRoZWlyIHN1cmZhY2UgdGVtcGVyYXR1cmUgYW5kIGNsb3VkIGNoZW1pc3RyeS4nLFxuICB9LFxuICBjbGFzc190OiB7XG4gICAgaWQ6ICdjbGFzc190JyxcbiAgICBleWVicm93OiAnU3BlY3RyYWwgQ2xhc3MgTG9nZ2VkOiBUJyxcbiAgICB0aXRsZTogJ1QtVHlwZSBCcm93biBEd2FyZiBcdTIwMTQgR2xvd2luZyBNZXRoYW5lIENsb3VkcycsXG4gICAgYm9keTogJ0FzIGEgYnJvd24gZHdhcmYgY29vbHMgYmV0d2VlbiA2MDAgSyBhbmQgMTMwMCBLLCBtZXRoYW5lIGdhcyBmb3JtcyBpbiBpdHMgYXRtb3NwaGVyZS4gTWV0aGFuZSBhYnNvcmJzIHJlZCBsaWdodCBhbmQgbGVhdmVzIGEgbW9vZHksIGdsb3dpbmcgbWFnZW50YS1hbmQtaW5kaWdvIGFwcGVhcmFuY2UhJyxcbiAgICB2b2NhYlRlcm06ICdFcXVpbGlicml1bScsXG4gICAgdm9jYWJEZWY6ICdBIHN0ZWFkeSBiYWxhbmNlIHdoZXJlIGlud2FyZCBncmF2aXR5IG1hdGNoZXMgb3V0d2FyZCB0aGVybWFsIHByZXNzdXJlLCBrZWVwaW5nIGEgc3Vic3RlbGxhciBjb3JlIHN0YWJsZSBpbnN0ZWFkIG9mIG92ZXJoZWF0aW5nLicsXG4gIH0sXG4gIGNsYXNzX3k6IHtcbiAgICBpZDogJ2NsYXNzX3knLFxuICAgIGV5ZWJyb3c6ICdTcGVjdHJhbCBDbGFzcyBMb2dnZWQ6IFknLFxuICAgIHRpdGxlOiAnWS1UeXBlIEJyb3duIER3YXJmIFx1MjAxNCBVbHRyYS1Db29sIEZhaWxlZCBTdGFyJyxcbiAgICBib2R5OiAnT25jZSBEZXV0ZXJpdW0gcnVucyBvdXQsIGJyb3duIGR3YXJmcyBjb29sIGJlbG93IDYwMCBLIGludG8gWS1kd2FyZnMgd2l0aCBmcm9zdHkgYW1tb25pYSBjbG91ZHMuIFNvbWUgYXJlIGFzIGNvb2wgYXMgYSBjb3p5IGxpdmluZyByb29tLCBxdWlldGx5IGRyaWZ0aW5nIHRocm91Z2ggc3BhY2UgZm9yIGJpbGxpb25zIG9mIHllYXJzIScsXG4gICAgdm9jYWJUZXJtOiAnUmFkaWF0aXZlIENvb2xpbmcnLFxuICAgIHZvY2FiRGVmOiAnVGhlIHNsb3cgcHJvY2VzcyBvZiBhIGJyb3duIGR3YXJmIHJhZGlhdGluZyBpdHMgbGVmdG92ZXIgaGVhdCBpbnRvIHNwYWNlIGFmdGVyIGl0cyBicmllZiBkZXV0ZXJpdW0gZnVlbCBydW5zIGRyeS4nLFxuICB9LFxuICBoeWRyb2dlbl84MG1qOiB7XG4gICAgaWQ6ICdoeWRyb2dlbl84MG1qJyxcbiAgICBleWVicm93OiAnODAgTUogVGhyZXNob2xkIENyb3NzZWQhJyxcbiAgICB0aXRsZTogJ0h5ZHJvZ2VuIElnbml0aW9uIFx1MjAxNCBBIFRydWUgU3RhciBJcyBCb3JuIScsXG4gICAgYm9keTogJ1BhY2tpbmcgODAgSnVwaXRlcnMgdG9nZXRoZXIgZmluYWxseSBjcmVhdGVzIGVub3VnaCBjb3JlIHByZXNzdXJlIHRvIGZ1c2Ugb3JkaW5hcnkgSHlkcm9nZW4tMSEgWW91ciBmYWlsZWQgc3RhciBoYXMgY3Jvc3NlZCB0aGUgc3RlbGxhciBib3VuZGFyeSBpbnRvIGEgYmxhemluZyBSZWQgRHdhcmYgc3RhciB0aGF0IGNhbiBzaGluZSBmb3IgdHJpbGxpb25zIG9mIHllYXJzLiBOb3cgZXZlbiBIIGlzb3RvcGVzIGZ1ZWwgeW91ciBjb3JlIScsXG4gICAgdm9jYWJUZXJtOiAnSHlkcm9nZW4gRnVzaW9uJyxcbiAgICB2b2NhYkRlZjogJ1RoZSBudWNsZWFyIHBvd2VyaG91c2Ugb2YgdHJ1ZSBzdGFyczogc3F1ZWV6aW5nIHJlZ3VsYXIgaHlkcm9nZW4gYXRvbXMgaW50byBoZWxpdW0sIHJlbGVhc2luZyBzdGVhZHkgbGlnaHQgYW5kIGhlYXQgZm9yIGJpbGxpb25zIG9mIHllYXJzLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgR0xPU1NBUllfVEVSTVM6IEFycmF5PHsgdGVybTogc3RyaW5nOyBkZWY6IHN0cmluZyB9PiA9IFtcbiAge1xuICAgIHRlcm06ICdKdXBpdGVyIE1hc3MgKE1KKScsXG4gICAgZGVmOiAnQSBjb3NtaWMgbWVhc3VyaW5nIHVuaXQgZXF1YWwgdG8gdGhlIG1hc3Mgb2YgdGhlIHBsYW5ldCBKdXBpdGVyIChhYm91dCAzMTggRWFydGhzKS4gQXN0cm9ub21lcnMgdXNlIE1KIHRvIHdlaWdoIGdpYW50IHBsYW5ldHMgYW5kIGJyb3duIGR3YXJmcy4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0Jyb3duIER3YXJmIChcIkZhaWxlZCBTdGFyXCIpJyxcbiAgICBkZWY6ICdBIGNvc21pYyBvYmplY3QgYmV0d2VlbiAxMyBhbmQgODAgTUpcdTIwMTR0b28gYmlnIHRvIGJlIGEgbm9ybWFsIHBsYW5ldCwgeWV0IHRvbyBzbWFsbCB0byBzdXN0YWluIHJlZ3VsYXIgaHlkcm9nZW4gZnVzaW9uIGxpa2Ugb3VyIFN1bi4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0RldXRlcml1bSAoRCAvIEhlYXZ5IEh5ZHJvZ2VuKScsXG4gICAgZGVmOiAnQSBoZWF2aWVyIGZvcm0gb2YgaHlkcm9nZW4gd2l0aCBhbiBleHRyYSBuZXV0cm9uLiBCcm93biBkd2FyZnMgYnJpZWZseSBmdXNlIGRldXRlcml1bSBlYXJseSBpbiBsaWZlLCBnbG93aW5nIG1hZ2VudGEgYmVmb3JlIHNsb3dseSBjb29saW5nLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnQ29yZSBFcXVpbGlicml1bScsXG4gICAgZGVmOiAnVGhlIGRlbGljYXRlIHR1Zy1vZi13YXIgYmV0d2VlbiBpbndhcmQgZ3Jhdml0eSBhbmQgb3V0d2FyZCBoZWF0IHByZXNzdXJlLiBLZWVwaW5nIHRoZSBiYWxhbmNlIHNjYWxlIGxldmVsIGtlZXBzIHRoZSBjb3JlIGhlYWx0aHkuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdTcGVjdHJhbCBDbGFzc2VzIChMLCBULCBZKScsXG4gICAgZGVmOiAnVGVtcGVyYXR1cmUgY2F0ZWdvcmllcyBmb3IgYnJvd24gZHdhcmZzIGFzIHRoZXkgY29vbDogd2FybSBMLWR3YXJmcyAoaXJvbi9zaWxpY2F0ZSBjbG91ZHMpLCBtYWdlbnRhIFQtZHdhcmZzIChtZXRoYW5lIGNsb3VkcyksIGFuZCBmcm9zdHkgWS1kd2FyZnMgKGFtbW9uaWEgY2xvdWRzKS4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0h5ZHJvZ2VuIElnbml0aW9uICg4MCBNSiknLFxuICAgIGRlZjogJ1RoZSBtYWdpYyBtYXNzIGxpbmUgKH44MCBKdXBpdGVycykgd2hlcmUgY29yZSBwcmVzc3VyZSBiZWNvbWVzIGludGVuc2UgZW5vdWdoIHRvIGZ1c2Ugb3JkaW5hcnkgaHlkcm9nZW4gYW5kIGlnbml0ZSBhIHRydWUgc3Rhci4nLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgeyBHTE9TU0FSWV9URVJNUywgU1BFQ1RSQUxfSU5GTywgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuL2VkdWNhdGlvbic7XG5pbXBvcnQgdHlwZSB7IEdhbWVBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBTdWJzdGVsbGFyU2ltIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB0eXBlIHsgU2ltU3RhdGVTbmFwc2hvdCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgcmVhZG9ubHkgc2ltOiBTdWJzdGVsbGFyU2ltO1xuICBwcml2YXRlIHJlYWRvbmx5IGF1ZGlvOiBHYW1lQXVkaW87XG4gIHByaXZhdGUgcmVhZG9ubHkgaXNDb2Fyc2VQb2ludGVyOiBib29sZWFuO1xuXG4gIC8vIERPTSBlbGVtZW50c1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIHVpUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1yb290JykhO1xuICBwcml2YXRlIGh1ZE1hc3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW1hc3MnKSE7XG4gIHByaXZhdGUgaHVkVGVtcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdGVtcCcpITtcbiAgcHJpdmF0ZSBodWRGdWVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1mdWVsJykhO1xuICBwcml2YXRlIGh1ZENsYXNzQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNsYXNzLWJhZGdlJykhO1xuICBwcml2YXRlIGh1ZFN0YWJpbGl0eUJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RhYmlsaXR5LWJhcicpITtcbiAgcHJpdmF0ZSBodWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gIHByaXZhdGUgc3BlY3RydW1OZWVkbGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BlY3RydW0tbmVlZGxlJykhO1xuICBwcml2YXRlIG9iamVjdGl2ZVBpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb2JqZWN0aXZlLXBpbGwnKSE7XG5cbiAgcHJpdmF0ZSBidG5Db29sID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb29sJykhO1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSE7XG4gIHByaXZhdGUgZ3JvdXBJc290b3BlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dyb3VwLWlzb3RvcGUnKSE7XG4gIHByaXZhdGUgZ3JvdXBTaGllbGQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3JvdXAtc2hpZWxkJykhO1xuICBwcml2YXRlIGJ0blNoaWVsZExlZnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNoaWVsZC1sZWZ0JykhO1xuICBwcml2YXRlIGJ0blNoaWVsZFRvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2hpZWxkLXRvcCcpITtcbiAgcHJpdmF0ZSBidG5TaGllbGRSaWdodCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2hpZWxkLXJpZ2h0JykhO1xuXG4gIC8vIFR1dG9yaWFsIGNhcmRcbiAgcHJpdmF0ZSB0dXRvcmlhbENhcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtY2FyZCcpITtcbiAgcHJpdmF0ZSB0dXRTdGVwVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1zdGVwLXRhZycpITtcbiAgcHJpdmF0ZSB0dXRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtdGl0bGUnKSE7XG4gIHByaXZhdGUgdHV0Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtYm9keScpITtcbiAgcHJpdmF0ZSBidG5UdXROZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtbmV4dCcpITtcblxuICAvLyBFZHVjYXRpb25hbCBwb3B1cFxuICBwcml2YXRlIGVkdU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS1tb2RhbCcpITtcbiAgcHJpdmF0ZSBlZHVFeWVicm93ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS1leWVicm93JykhO1xuICBwcml2YXRlIGVkdVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS10aXRsZScpITtcbiAgcHJpdmF0ZSBlZHVCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS1ib2R5JykhO1xuICBwcml2YXRlIGVkdVZvY2FiID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS12b2NhYicpITtcblxuICAvLyBHbG9zc2FyeSBtb2RhbFxuICBwcml2YXRlIGdsb3NzYXJ5TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktbW9kYWwnKSE7XG4gIHByaXZhdGUgZ2xvc3NhcnlDaGVja2xpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktY2hlY2tsaXN0JykhO1xuICBwcml2YXRlIGdsb3NzYXJ5TGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1saXN0JykhO1xuXG4gIC8vIEVuZCAvIE1pbGVzdG9uZSBtb2RhbFxuICBwcml2YXRlIGVuZE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1tb2RhbCcpITtcbiAgcHJpdmF0ZSBlbmRFeWVicm93ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1leWVicm93JykhO1xuICBwcml2YXRlIGVuZFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC10aXRsZScpITtcbiAgcHJpdmF0ZSBlbmRCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1ib2R5JykhO1xuICBwcml2YXRlIGVuZFN0YXRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1zdGF0cycpITtcbiAgcHJpdmF0ZSBidG5FbmRTYW5kYm94ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1lbmQtc2FuZGJveCcpITtcblxuICBwcml2YXRlIGxhc3RQb3B1cElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcihzaW06IFN1YnN0ZWxsYXJTaW0sIGF1ZGlvOiBHYW1lQXVkaW8pIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5pc0NvYXJzZVBvaW50ZXIgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgPz8gZmFsc2U7XG5cbiAgICB0aGlzLnBvcHVsYXRlR2xvc3NhcnlTdGF0aWMoKTtcbiAgICB0aGlzLmJpbmRDb250cm9scygpO1xuICAgIHRoaXMuYmluZEtleWJvYXJkKCk7XG5cbiAgICB0aGlzLnNpbS5vbignc3RhdGUnLCAoc25hcCkgPT4gdGhpcy5yZW5kZXIoc25hcCkpO1xuICAgIHRoaXMucmVuZGVyKHRoaXMuc2ltLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb3B1bGF0ZUdsb3NzYXJ5U3RhdGljKCk6IHZvaWQge1xuICAgIHRoaXMuZ2xvc3NhcnlMaXN0LmlubmVySFRNTCA9IEdMT1NTQVJZX1RFUk1TLm1hcChcbiAgICAgIChpdGVtKSA9PiBgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWl0ZW1cIj48aDQ+JHtpdGVtLnRlcm19PC9oND48cD4ke2l0ZW0uZGVmfTwvcD48L2Rpdj5gLFxuICAgICkuam9pbignJyk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRDb250cm9scygpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFydFdpdGhBdWRpbyA9IChzYW5kYm94OiBib29sZWFuKSA9PiB7XG4gICAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLnN0YXJ0TmV3UnVuKHNhbmRib3gpO1xuICAgIH07XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LXNpbScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHN0YXJ0V2l0aEF1ZGlvKGZhbHNlKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1zYW5kYm94Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gc3RhcnRXaXRoQXVkaW8odHJ1ZSkpO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1hZGQtMScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgdGhpcy5zaW0uYWRkTWFzcygxKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWFkZC01Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICB0aGlzLnNpbS5hZGRNYXNzKDUpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYWRkLTEwJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICB0aGlzLnNpbS5hZGRNYXNzKDEwKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0bkNvb2wuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIHRoaXMuc2ltLnRvZ2dsZUNvb2xpbmcoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZmVlZC1kJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICB0aGlzLnNpbS5xdWlja1NvcnQoJ2ZlZWRfZCcpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZGl2ZXJ0LWgnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIHRoaXMuc2ltLnF1aWNrU29ydCgnZGl2ZXJ0X2gnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU2hpZWxkTGVmdC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2ltLnNldFNoaWVsZEFyYygnbGVmdCcpKTtcbiAgICB0aGlzLmJ0blNoaWVsZFRvcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2ltLnNldFNoaWVsZEFyYygndG9wJykpO1xuICAgIHRoaXMuYnRuU2hpZWxkUmlnaHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNpbS5zZXRTaGllbGRBcmMoJ3JpZ2h0JykpO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU291bmQ6IE9GRicgOiAnU291bmQ6IE9OJztcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnknKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLnNpbS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnJlbmRlckNoZWNrbGlzdCh0aGlzLnNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnktY2xvc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNpbS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN0YXJ0LWZyb20tbG9nJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zaW0uc3RhcnROZXdSdW4odGhpcy5zaW0uc2FuZGJveCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blR1dE5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNpbS5hZHZhbmNlVHV0b3JpYWwoKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtc2tpcCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2ltLnNraXBUdXRvcmlhbCgpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWVkdS1jbG9zZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2ltLmRpc21pc3NQb3B1cCgpKTtcblxuICAgIHRoaXMuYnRuRW5kU2FuZGJveC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLmVudGVyU2FuZGJveEZyb21Db21wbGV0ZSgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZW5kLXJlc3RhcnQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLnNpbS5zdGFydE5ld1J1bihmYWxzZSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRLZXlib2FyZCgpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHZvaWQgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgICAgIHRoaXMuc2ltLnN0YXJ0TmV3UnVuKGZhbHNlKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnNpbS5hY3RpdmVQb3B1cCkge1xuICAgICAgICBpZiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJyB8fCBlLmtleSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zaW0uZGlzbWlzc1BvcHVwKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoIXRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICAgIGlmIChlLmtleSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgICAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgICAgdGhpcy5zaW0uc2V0UGF1c2VkKGZhbHNlKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgICBzd2l0Y2ggKGUua2V5LnRvTG93ZXJDYXNlKCkpIHtcbiAgICAgICAgY2FzZSAnMSc6XG4gICAgICAgICAgdGhpcy5zaW0uYWRkTWFzcygxKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnMic6XG4gICAgICAgICAgdGhpcy5zaW0uYWRkTWFzcyg1KTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnMyc6XG4gICAgICAgICAgdGhpcy5zaW0uYWRkTWFzcygxMCk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ2MnOlxuICAgICAgICBjYXNlICdyJzpcbiAgICAgICAgICB0aGlzLnNpbS50b2dnbGVDb29saW5nKCk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ2YnOlxuICAgICAgICBjYXNlICcgJzpcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zaW0ucXVpY2tTb3J0KCdmZWVkX2QnKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnaCc6XG4gICAgICAgIGNhc2UgJ3gnOlxuICAgICAgICAgIHRoaXMuc2ltLnF1aWNrU29ydCgnZGl2ZXJ0X2gnKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnYSc6XG4gICAgICAgIGNhc2UgJ2Fycm93bGVmdCc6XG4gICAgICAgICAgdGhpcy5zaW0uc2V0U2hpZWxkQXJjKCdsZWZ0Jyk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ3cnOlxuICAgICAgICBjYXNlICdhcnJvd3VwJzpcbiAgICAgICAgICB0aGlzLnNpbS5zZXRTaGllbGRBcmMoJ3RvcCcpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdkJzpcbiAgICAgICAgY2FzZSAnYXJyb3dyaWdodCc6XG4gICAgICAgICAgdGhpcy5zaW0uc2V0U2hpZWxkQXJjKCdyaWdodCcpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdtJzoge1xuICAgICAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU291bmQ6IE9GRicgOiAnU291bmQ6IE9OJztcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDaGVja2xpc3Qoc25hcDogU2ltU3RhdGVTbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IG0gPSBzbmFwLm1pbGVzdG9uZXM7XG4gICAgY29uc3QgaXRlbXMgPSBbXG4gICAgICB7IGxhYmVsOiAnQ3Jvc3MgMTMgTUogKERldXRlcml1bSBGdXNpb24pJywgZG9uZTogbS5pZ25pdGVkRGV1dGVyaXVtIH0sXG4gICAgICB7IGxhYmVsOiBgU29ydCAzIERldXRlcml1bSBPcmJzICgke01hdGgubWluKDMsIG0uc29ydGVkRGV1dGVyaXVtKX0vMylgLCBkb25lOiBtLnNvcnRlZERldXRlcml1bSA+PSAzIH0sXG4gICAgICB7IGxhYmVsOiBgQmxvY2sgYSBSYWRpYXRpb24gRmxhcmUgKCR7bS5ibG9ja2VkRmxhcmVzfSlgLCBkb25lOiBtLmJsb2NrZWRGbGFyZXMgPj0gMSB9LFxuICAgICAgeyBsYWJlbDogJ0xvZyBMLVR5cGUgKElyb24gQ2xvdWRzKScsIGRvbmU6IG0ub2JzZXJ2ZWRMIH0sXG4gICAgICB7IGxhYmVsOiAnTG9nIFQtVHlwZSAoTWV0aGFuZSBDbG91ZHMpJywgZG9uZTogbS5vYnNlcnZlZFQgfSxcbiAgICAgIHsgbGFiZWw6ICdMb2cgWS1UeXBlIChVbHRyYS1Db29sKScsIGRvbmU6IG0ub2JzZXJ2ZWRZIH0sXG4gICAgICB7IGxhYmVsOiAnQ3Jvc3MgODAgTUogKFRydWUgU3RhciknLCBkb25lOiBtLmlnbml0ZWRIeWRyb2dlbiB9LFxuICAgIF07XG4gICAgdGhpcy5nbG9zc2FyeUNoZWNrbGlzdC5pbm5lckhUTUwgPSBpdGVtc1xuICAgICAgLm1hcChcbiAgICAgICAgKGl0KSA9PlxuICAgICAgICAgIGA8ZGl2IGNsYXNzPVwiY2hlY2staXRlbSAke2l0LmRvbmUgPyAnZG9uZScgOiAnJ31cIj48c3Bhbj4ke2l0LmRvbmUgPyAnJiMxMDAwNDsnIDogJyYjOTY3NTsnfTwvc3Bhbj48c3Bhbj4ke2l0LmxhYmVsfTwvc3Bhbj48L2Rpdj5gLFxuICAgICAgKVxuICAgICAgLmpvaW4oJycpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRPYmplY3RpdmVUZXh0KHNuYXA6IFNpbVN0YXRlU25hcHNob3QpOiBzdHJpbmcge1xuICAgIGNvbnN0IG0gPSBzbmFwLm1pbGVzdG9uZXM7XG4gICAgaWYgKHNuYXAuc2FuZGJveCkge1xuICAgICAgcmV0dXJuICdGcmVlIFNhbmRib3g6IEV4cGVyaW1lbnQgZnJlZWx5IGZyb20gMSBNSiB0byAxMDAgTUogYW5kIGV4cGxvcmUgTCwgVCwgYW5kIFkgY2xvdWRzISc7XG4gICAgfVxuICAgIGlmICghbS5pZ25pdGVkRGV1dGVyaXVtKSB7XG4gICAgICByZXR1cm4gYE9iamVjdGl2ZTogUGFjayBtYXNzIHRvIDEzIE1KICgke3NuYXAubWFzc01KLnRvRml4ZWQoMSl9LzEzIE1KKSB0byBpZ25pdGUgRGV1dGVyaXVtIEZ1c2lvbiFgO1xuICAgIH1cbiAgICBpZiAobS5zb3J0ZWREZXV0ZXJpdW0gPCAzKSB7XG4gICAgICByZXR1cm4gYE9iamVjdGl2ZTogRmVlZCAzIG1hZ2VudGEgRGV1dGVyaXVtIChEKSBvcmJzIGludG8gdGhlIGNvcmUgKCR7bS5zb3J0ZWREZXV0ZXJpdW19LzMpIGFuZCBkaXZlcnQgSCFgO1xuICAgIH1cbiAgICBpZiAoc25hcC5hY3RpdmVGbGFyZSkge1xuICAgICAgcmV0dXJuIGBBTEVSVDogUmFkaWF0aW9uIEZsYXJlIGluY29taW5nIGZyb20gJHtzbmFwLmFjdGl2ZUZsYXJlLmFyYy50b1VwcGVyQ2FzZSgpfSEgQW5nbGUgTWFnbmV0aWMgU2hpZWxkIWA7XG4gICAgfVxuICAgIGNvbnN0IGxvZ2dlZENvdW50ID0gW20ub2JzZXJ2ZWRMLCBtLm9ic2VydmVkVCwgbS5vYnNlcnZlZFldLmZpbHRlcihCb29sZWFuKS5sZW5ndGg7XG4gICAgaWYgKCFtLmlnbml0ZWRIeWRyb2dlbiAmJiBsb2dnZWRDb3VudCA8IDMpIHtcbiAgICAgIHJldHVybiBgT2JqZWN0aXZlOiBSZWFjaCA4MCBNSiBmb3IgYSBUcnVlIFN0YXIgT1IgQ29vbC9WZW50IHRvIGxvZyBMLCBUICYgWSBjbG91ZHMgKCR7bG9nZ2VkQ291bnR9LzMgbG9nZ2VkKSFgO1xuICAgIH1cbiAgICByZXR1cm4gJ09iamVjdGl2ZTogS2VlcCBDb3JlIEVxdWlsaWJyaXVtIHN0ZWFkeSB0byBjb21wbGV0ZSB5b3VyIFN1YnN0ZWxsYXIgUmVzZWFyY2ghJztcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyKHNuYXA6IFNpbVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICAvLyBTY3JlZW4gdmlzaWJpbGl0eVxuICAgIGNvbnN0IGlzVGl0bGUgPSBzbmFwLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNUaXRsZSk7XG4gICAgdGhpcy51aVJvb3QuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgaXNUaXRsZSk7XG5cbiAgICAvLyBTeW5jIG11dGUgbGFiZWxcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdTb3VuZDogT0ZGJyA6ICdTb3VuZDogT04nO1xuXG4gICAgaWYgKGlzVGl0bGUpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxDYXJkLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5lZHVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZW5kTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gVG9wIHRlbGVtZXRyeVxuICAgIHRoaXMuaHVkTWFzcy50ZXh0Q29udGVudCA9IGAke3NuYXAubWFzc01KLnRvRml4ZWQoMSl9IE1KYDtcbiAgICB0aGlzLmh1ZFRlbXAudGV4dENvbnRlbnQgPSBgJHtzbmFwLnRlbXBlcmF0dXJlS30gS2A7XG4gICAgdGhpcy5odWRGdWVsLnRleHRDb250ZW50ID0gYCR7c25hcC5kZXV0ZXJpdW1GdWVsfSVgO1xuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBgJHtzbmFwLnNjb3JlfWA7XG5cbiAgICBjb25zdCBtZXRhID0gU1BFQ1RSQUxfSU5GT1tzbmFwLnNwZWN0cmFsQ2xhc3NdO1xuICAgIHRoaXMuaHVkQ2xhc3NCYWRnZS50ZXh0Q29udGVudCA9IG1ldGEuc2hvcnRMYWJlbDtcbiAgICB0aGlzLmh1ZENsYXNzQmFkZ2Uuc3R5bGUuYmFja2dyb3VuZCA9IG1ldGEuYmFkZ2VCZztcbiAgICB0aGlzLmh1ZENsYXNzQmFkZ2Uuc3R5bGUuYm9yZGVyQ29sb3IgPSBtZXRhLmJhZGdlQm9yZGVyO1xuXG4gICAgdGhpcy5odWRTdGFiaWxpdHlCYXIuc3R5bGUud2lkdGggPSBgJHtzbmFwLnN0YWJpbGl0eX0lYDtcbiAgICB0aGlzLmh1ZFN0YWJpbGl0eUJhci5zdHlsZS5iYWNrZ3JvdW5kID1cbiAgICAgIHNuYXAuc3RhYmlsaXR5ID4gNTVcbiAgICAgICAgPyAnbGluZWFyLWdyYWRpZW50KDkwZGVnLCAjMzRkMzk5LCAjMzhiZGY4KSdcbiAgICAgICAgOiBzbmFwLnN0YWJpbGl0eSA+IDI4XG4gICAgICAgICAgPyAnbGluZWFyLWdyYWRpZW50KDkwZGVnLCAjZjU5ZTBiLCAjZmJiZjI0KSdcbiAgICAgICAgICA6ICdsaW5lYXItZ3JhZGllbnQoOTBkZWcsICNlZjQ0NDQsICNmYjcxODUpJztcblxuICAgIGNvbnN0IG5lZWRsZVBjdCA9IE1hdGgubWF4KDEsIE1hdGgubWluKDk5LCBzbmFwLm1hc3NNSikpO1xuICAgIHRoaXMuc3BlY3RydW1OZWVkbGUuc3R5bGUubGVmdCA9IGAke25lZWRsZVBjdH0lYDtcbiAgICB0aGlzLm9iamVjdGl2ZVBpbGwudGV4dENvbnRlbnQgPSB0aGlzLmdldE9iamVjdGl2ZVRleHQoc25hcCk7XG5cbiAgICAvLyBDb29sIC8gVmVudCBhY3RpdmUgc3RhdGVcbiAgICB0aGlzLmJ0bkNvb2wuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc25hcC5jb29saW5nQWN0aXZlKTtcbiAgICB0aGlzLmJ0bkNvb2wudGV4dENvbnRlbnQgPSBzbmFwLmNvb2xpbmdBY3RpdmUgPyAnQ29vbGluZzogT04nIDogJ0Nvb2wgLyBWZW50JztcblxuICAgIC8vIFByb2dyZXNzaXZlIHVubG9jayBvZiBJc290b3BlIFNvcnRlciAmIE1hZ25ldGljIFNoaWVsZCBjb250cm9sc1xuICAgIHRoaXMuZ3JvdXBJc290b3BlLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNuYXAubWFzc01KIDwgMTMpO1xuICAgIHRoaXMuZ3JvdXBTaGllbGQuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc25hcC5tYXNzTUogPCAxNik7XG5cbiAgICB0aGlzLmJ0blNoaWVsZExlZnQuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc25hcC5zaGllbGRBcmMgPT09ICdsZWZ0Jyk7XG4gICAgdGhpcy5idG5TaGllbGRUb3AuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc25hcC5zaGllbGRBcmMgPT09ICd0b3AnKTtcbiAgICB0aGlzLmJ0blNoaWVsZFJpZ2h0LmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHNuYXAuc2hpZWxkQXJjID09PSAncmlnaHQnKTtcblxuICAgIGNvbnN0IGZsYXJlQXJjID0gc25hcC5hY3RpdmVGbGFyZT8uYXJjID8/IG51bGw7XG4gICAgdGhpcy5idG5TaGllbGRMZWZ0LmNsYXNzTGlzdC50b2dnbGUoJ2FsZXJ0JywgZmxhcmVBcmMgPT09ICdsZWZ0JyAmJiBzbmFwLnNoaWVsZEFyYyAhPT0gJ2xlZnQnKTtcbiAgICB0aGlzLmJ0blNoaWVsZFRvcC5jbGFzc0xpc3QudG9nZ2xlKCdhbGVydCcsIGZsYXJlQXJjID09PSAndG9wJyAmJiBzbmFwLnNoaWVsZEFyYyAhPT0gJ3RvcCcpO1xuICAgIHRoaXMuYnRuU2hpZWxkUmlnaHQuY2xhc3NMaXN0LnRvZ2dsZSgnYWxlcnQnLCBmbGFyZUFyYyA9PT0gJ3JpZ2h0JyAmJiBzbmFwLnNoaWVsZEFyYyAhPT0gJ3JpZ2h0Jyk7XG5cbiAgICAvLyBJbnRlcmFjdGl2ZSBUdXRvcmlhbCBDYXJkXG4gICAgaWYgKHNuYXAudHV0b3JpYWxTdGVwID49IDAgJiYgIXNuYXAuYWN0aXZlUG9wdXAgJiYgc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3NuYXAudHV0b3JpYWxTdGVwXTtcbiAgICAgIHRoaXMudHV0b3JpYWxDYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy50dXRTdGVwVGFnLnRleHRDb250ZW50ID0gYFR1dG9yaWFsIFx1MjAyMiBTdGVwICR7c25hcC50dXRvcmlhbFN0ZXAgKyAxfSBvZiAke1RVVE9SSUFMX1NURVBTLmxlbmd0aH1gO1xuICAgICAgdGhpcy50dXRUaXRsZS50ZXh0Q29udGVudCA9IHN0ZXAudGl0bGU7XG4gICAgICB0aGlzLnR1dEJvZHkudGV4dENvbnRlbnQgPSB0aGlzLmlzQ29hcnNlUG9pbnRlciAmJiBzdGVwLnRvdWNoQm9keSA/IHN0ZXAudG91Y2hCb2R5IDogc3RlcC5ib2R5O1xuICAgICAgdGhpcy5idG5UdXROZXh0LnRleHRDb250ZW50ID0gc25hcC50dXRvcmlhbFN0ZXAgKyAxIDwgVFVUT1JJQUxfU1RFUFMubGVuZ3RoID8gJ05leHQnIDogJ1N0YXJ0IFBhY2tpbmchJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50dXRvcmlhbENhcmQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgLy8gQ29udGV4dHVhbCBFZHVjYXRpb25hbCBQb3B1cFxuICAgIGlmIChzbmFwLmFjdGl2ZVBvcHVwKSB7XG4gICAgICBpZiAodGhpcy5sYXN0UG9wdXBJZCAhPT0gc25hcC5hY3RpdmVQb3B1cC5pZCkge1xuICAgICAgICB0aGlzLmxhc3RQb3B1cElkID0gc25hcC5hY3RpdmVQb3B1cC5pZDtcbiAgICAgICAgdGhpcy5lZHVFeWVicm93LnRleHRDb250ZW50ID0gc25hcC5hY3RpdmVQb3B1cC5leWVicm93O1xuICAgICAgICB0aGlzLmVkdVRpdGxlLnRleHRDb250ZW50ID0gc25hcC5hY3RpdmVQb3B1cC50aXRsZTtcbiAgICAgICAgdGhpcy5lZHVCb2R5LnRleHRDb250ZW50ID0gc25hcC5hY3RpdmVQb3B1cC5ib2R5O1xuICAgICAgICB0aGlzLmVkdVZvY2FiLmlubmVySFRNTCA9IGA8c3Ryb25nPktleSBUZXJtIFx1MjAxNCAke3NuYXAuYWN0aXZlUG9wdXAudm9jYWJUZXJtfTo8L3N0cm9uZz4gJHtzbmFwLmFjdGl2ZVBvcHVwLnZvY2FiRGVmfWA7XG4gICAgICB9XG4gICAgICB0aGlzLmVkdU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmxhc3RQb3B1cElkID0gbnVsbDtcbiAgICAgIHRoaXMuZWR1TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgLy8gRW5kIC8gTWlsZXN0b25lIENvbXBsZXRlIE1vZGFsXG4gICAgaWYgKHNuYXAuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLmVuZE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgaWYgKHNuYXAubWlzc2lvbkNvbXBsZXRlKSB7XG4gICAgICAgIHRoaXMuZW5kRXllYnJvdy50ZXh0Q29udGVudCA9ICdBc3Ryb3BoeXNpY3MgUmVzZWFyY2ggQ29tcGxldGUhJztcbiAgICAgICAgdGhpcy5lbmRUaXRsZS50ZXh0Q29udGVudCA9ICdTdWJzdGVsbGFyIFNjYWxlIE1hc3RlcmVkISc7XG4gICAgICAgIHRoaXMuZW5kQm9keS50ZXh0Q29udGVudCA9XG4gICAgICAgICAgJ091dHN0YW5kaW5nIHdvcmssIEFzdHJvcGh5c2ljaXN0ISBZb3UgYnJpZGdlZCB0aGUgY29zbWljIGdhcCBiZXR3ZWVuIHBsYW5ldHMgYW5kIHN0YXJzLCBzdGFiaWxpemVkIGhlYXZ5LWh5ZHJvZ2VuIGZ1c2lvbiwgYW5kIG9ic2VydmVkIHRoZSBzdWJzdGVsbGFyIHNwZWN0cnVtLic7XG4gICAgICAgIHRoaXMuYnRuRW5kU2FuZGJveC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZW5kRXllYnJvdy50ZXh0Q29udGVudCA9ICdDb3JlIEluc3RhYmlsaXR5IEFsZXJ0JztcbiAgICAgICAgdGhpcy5lbmRUaXRsZS50ZXh0Q29udGVudCA9ICdUaGVybWFsIEVxdWlsaWJyaXVtIExvc3QnO1xuICAgICAgICB0aGlzLmVuZEJvZHkudGV4dENvbnRlbnQgPSBzbmFwLmdhbWVPdmVyUmVhc29uID8/ICdUaGUgY29yZSBiZWNhbWUgdG9vIHVuc3RhYmxlLic7XG4gICAgICAgIHRoaXMuYnRuRW5kU2FuZGJveC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGNsYXNzZXNMb2dnZWQgPSBbXG4gICAgICAgIHNuYXAubWlsZXN0b25lcy5vYnNlcnZlZEwgPyAnTCcgOiBudWxsLFxuICAgICAgICBzbmFwLm1pbGVzdG9uZXMub2JzZXJ2ZWRUID8gJ1QnIDogbnVsbCxcbiAgICAgICAgc25hcC5taWxlc3RvbmVzLm9ic2VydmVkWSA/ICdZJyA6IG51bGwsXG4gICAgICBdXG4gICAgICAgIC5maWx0ZXIoQm9vbGVhbilcbiAgICAgICAgLmpvaW4oJywgJyk7XG4gICAgICB0aGlzLmVuZFN0YXRzLmlubmVySFRNTCA9IGBcbiAgICAgICAgPHN0cm9uZz5SZXNlYXJjaCBTY29yZTo8L3N0cm9uZz4gJHtzbmFwLnNjb3JlfSAoQmVzdDogJHtzbmFwLmhpZ2hTY29yZX0pPGJyLz5cbiAgICAgICAgPHN0cm9uZz5GaW5hbCBNYXNzOjwvc3Ryb25nPiAke3NuYXAubWFzc01KLnRvRml4ZWQoMSl9IE1KICgke21ldGEubGFiZWx9KTxici8+XG4gICAgICAgIDxzdHJvbmc+RGV1dGVyaXVtIFNvcnRlZDo8L3N0cm9uZz4gJHtzbmFwLm1pbGVzdG9uZXMuc29ydGVkRGV1dGVyaXVtfSAmbmJzcDt8Jm5ic3A7XG4gICAgICAgIDxzdHJvbmc+RmxhcmVzIEJsb2NrZWQ6PC9zdHJvbmc+ICR7c25hcC5taWxlc3RvbmVzLmJsb2NrZWRGbGFyZXN9ICZuYnNwO3wmbmJzcDtcbiAgICAgICAgPHN0cm9uZz5Ccm93biBEd2FyZiBDbGFzc2VzOjwvc3Ryb25nPiAke2NsYXNzZXNMb2dnZWQgfHwgJ05vbmUgeWV0J31cbiAgICAgIGA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZW5kTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgU1BFQ1RSQUxfSU5GTyB9IGZyb20gJy4uL2VkdWNhdGlvbic7XG5pbXBvcnQgdHlwZSB7IFN1YnN0ZWxsYXJTaW0gfSBmcm9tICcuLi9zaW11bGF0aW9uJztcbmltcG9ydCB0eXBlIHsgSXNvdG9wZUtpbmQsIFNoaWVsZEFyYywgU3BlY3RyYWxDbGFzcyB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIE9yYlZpc3VhbCB7XG4gIGlkOiBudW1iZXI7XG4gIGtpbmQ6IElzb3RvcGVLaW5kO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG59XG5cbmludGVyZmFjZSBGbG9hdGluZ1BhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBPYnNlcnZhdG9yeVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzaW0hOiBTdWJzdGVsbGFyU2ltO1xuXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzdGFyR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNjYWxlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgZnVsY3J1bVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBib2R5QXVyYSE6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIHByaXZhdGUgYm9keVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBib2R5TWFzc1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjb3VudGVyd2VpZ2h0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGZsYXJlTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIG9yYlZpc3VhbHMgPSBuZXcgTWFwPG51bWJlciwgT3JiVmlzdWFsPigpO1xuICBwcml2YXRlIHBhcnRpY2xlczogRmxvYXRpbmdQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgc3RhcnM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHI6IG51bWJlcjsgcGhhc2U6IG51bWJlcjsgc3BlZWQ6IG51bWJlciB9PiA9IFtdO1xuXG4gIHByaXZhdGUgY3VycmVudEJlYW1BbmdsZSA9IC0wLjE7XG4gIHByaXZhdGUgY3VycmVudEJvZHlLZXkgPSAnYm9keV9nYXNfZ2lhbnQnO1xuICBwcml2YXRlIGJvZHlQdWxzZVBoYXNlID0gMDtcbiAgcHJpdmF0ZSBzaGllbGRGbGFzaEFscGhhID0gMDtcbiAgcHJpdmF0ZSBjdXJyZW50U2hpZWxkQW5nbGUgPSAtTWF0aC5QSSAvIDI7XG5cbiAgLy8gTGF5b3V0IGNvb3JkaW5hdGVzIHJlY29tcHV0ZWQgb24gcmVzaXplXG4gIHByaXZhdGUgY3ggPSA2NDA7XG4gIHByaXZhdGUgY3kgPSAzNjA7XG4gIHByaXZhdGUgYmVhbUhhbGZMZW4gPSAxNzU7XG4gIHByaXZhdGUgcGl2b3RZID0gNDIwO1xuICBwcml2YXRlIGJhc2VCb2R5RGlzcGxheVB4ID0gMTU2O1xuICBwcml2YXRlIGxlZnRQYW5YID0gNDY1O1xuICBwcml2YXRlIGxlZnRQYW5ZID0gMzQwO1xuICBwcml2YXRlIHJpZ2h0UGFuWCA9IDgxNTtcbiAgcHJpdmF0ZSByaWdodFBhblkgPSAzNDA7XG5cbiAgcHJpdmF0ZSB2ZnhMaXN0ZW5lcj86IChwYXlsb2FkOiBhbnkpID0+IHZvaWQ7XG4gIHByaXZhdGUgcmVzaXplTGlzdGVuZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdPYnNlcnZhdG9yeVNjZW5lJyB9KTtcbiAgfVxuXG4gIGluaXQoZGF0YTogeyBzaW0/OiBTdWJzdGVsbGFyU2ltIH0pOiB2b2lkIHtcbiAgICBpZiAoZGF0YT8uc2ltKSB7XG4gICAgICB0aGlzLnNpbSA9IGRhdGEuc2ltO1xuICAgIH1cbiAgICB0aGlzLm9yYlZpc3VhbHMuY2xlYXIoKTtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMuY3VycmVudEJlYW1BbmdsZSA9IC0wLjE7XG4gICAgdGhpcy5jdXJyZW50Qm9keUtleSA9ICdib2R5X2dhc19naWFudCc7XG4gICAgdGhpcy5zaGllbGRGbGFzaEFscGhhID0gMDtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCduZWJ1bGFfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL25lYnVsYV9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JvZHlfZ2FzX2dpYW50JywgJ2Fzc2V0cy9zcHJpdGVzL2JvZHlfZ2FzX2dpYW50LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYm9keV9sX2R3YXJmJywgJ2Fzc2V0cy9zcHJpdGVzL2JvZHlfbF9kd2FyZi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JvZHlfdF9kd2FyZicsICdhc3NldHMvc3ByaXRlcy9ib2R5X3RfZHdhcmYucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdib2R5X3lfZHdhcmYnLCAnYXNzZXRzL3Nwcml0ZXMvYm9keV95X2R3YXJmLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYm9keV9yZWRfZHdhcmYnLCAnYXNzZXRzL3Nwcml0ZXMvYm9keV9yZWRfZHdhcmYucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdmdWxjcnVtX2Jhc2UnLCAnYXNzZXRzL3Nwcml0ZXMvZnVsY3J1bV9iYXNlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaXNvdG9wZV9oJywgJ2Fzc2V0cy9zcHJpdGVzL2lzb3RvcGVfaC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2lzb3RvcGVfZCcsICdhc3NldHMvc3ByaXRlcy9pc290b3BlX2QucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ25lYnVsYV9iZycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5zdGFyR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxKTtcbiAgICB0aGlzLnNjYWxlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKTtcblxuICAgIHRoaXMuZnVsY3J1bVNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdmdWxjcnVtX2Jhc2UnKS5zZXRPcmlnaW4oMC41LCAwLjA4KS5zZXREZXB0aCg0KTtcblxuICAgIC8vIFN1YnRsZSBhdG1vc3BoZXJpYyBnbG93IHJpbmcgYmVoaW5kIGNlbGVzdGlhbCBib2R5XG4gICAgdGhpcy5ib2R5QXVyYSA9IHRoaXMuYWRkXG4gICAgICAuY2lyY2xlKDAsIDAsIDg4LCAweGU4NDNjOCwgMC4yMilcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgLnNldERlcHRoKDUpO1xuXG4gICAgY29uc3Qgc3RhcnRNZXRhID0gU1BFQ1RSQUxfSU5GTy5wbGFuZXQ7XG4gICAgdGhpcy5ib2R5U3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCBzdGFydE1ldGEuc3ByaXRlS2V5KVxuICAgICAgLnNldE9yaWdpbigwLjUsIHN0YXJ0TWV0YS5vcmlnaW5ZKVxuICAgICAgLnNldERlcHRoKDYpO1xuXG4gICAgdGhpcy5ib2R5TWFzc1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJzEuMCBNSicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzBiMDYxYScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMClcbiAgICAgIC5zZXREZXB0aCg4KTtcblxuICAgIHRoaXMuY291bnRlcndlaWdodFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0VRVUlMSUJSSVVNJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNiYWU2ZmQnLFxuICAgICAgICBzdHJva2U6ICcjMGIwNjFhJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoOCk7XG5cbiAgICB0aGlzLmZsYXJlTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmRhNGFmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzE2MDUxNicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDEyKVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5meEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTEpO1xuXG4gICAgLy8gR2VuZXJhdGUgc3VidGxlIHR3aW5rbGluZyBiYWNrZ3JvdW5kIHN0YXJmaWVsZFxuICAgIHRoaXMuc3RhcnMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY1OyBpKyspIHtcbiAgICAgIHRoaXMuc3RhcnMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHI6IDAuOCArIE1hdGgucmFuZG9tKCkgKiAxLjgsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIHNwZWVkOiAwLjggKyBNYXRoLnJhbmRvbSgpICogMi4yLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gQmluZCBzaW11bGF0aW9uIFZGWCBldmVudHNcbiAgICB0aGlzLnZmeExpc3RlbmVyID0gKHBheWxvYWQ6IGFueSkgPT4gdGhpcy5oYW5kbGVWZngocGF5bG9hZCk7XG4gICAgdGhpcy5zaW0ub24oJ3ZmeCcsIHRoaXMudmZ4TGlzdGVuZXIpO1xuXG4gICAgLy8gQWxsb3cgY2xpY2tpbmcvdGFwcGluZyBhcm91bmQgdGhlIHBsYW5ldCB0byBhaW0gdGhlIE1hZ25ldGljIFNoaWVsZCBkaXJlY3RseVxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBjdXJyZW50bHlPdmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuR2FtZU9iamVjdFtdKSA9PiB7XG4gICAgICBpZiAoY3VycmVudGx5T3Zlci5sZW5ndGggPiAwKSByZXR1cm47IC8vIE9yYiBjbGljayB0YWtlcyBwcmlvcml0eVxuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc2ltLmFjdGl2ZVBvcHVwIHx8IHRoaXMuc2ltLm1hc3NNSiA8IDE2KSByZXR1cm47XG4gICAgICBjb25zdCBkeCA9IHBvaW50ZXIueCAtIHRoaXMubGVmdFBhblg7XG4gICAgICBjb25zdCBkeSA9IHBvaW50ZXIueSAtIHRoaXMubGVmdFBhblk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgaWYgKGRpc3QgPiB0aGlzLmJhc2VCb2R5RGlzcGxheVB4ICogMC4zNSAmJiBkaXN0IDwgdGhpcy5iYXNlQm9keURpc3BsYXlQeCAqIDEuOSkge1xuICAgICAgICBjb25zdCBhbmdsZSA9IE1hdGguYXRhbjIoZHksIGR4KTtcbiAgICAgICAgbGV0IGFyYzogU2hpZWxkQXJjID0gJ3RvcCc7XG4gICAgICAgIGlmIChhbmdsZSA8IC1NYXRoLlBJICogMC43MiB8fCBhbmdsZSA+IE1hdGguUEkgKiAwLjY1KSB7XG4gICAgICAgICAgYXJjID0gJ2xlZnQnO1xuICAgICAgICB9IGVsc2UgaWYgKGFuZ2xlID4gLU1hdGguUEkgKiAwLjI4ICYmIGFuZ2xlIDw9IE1hdGguUEkgKiAwLjY1KSB7XG4gICAgICAgICAgYXJjID0gJ3JpZ2h0JztcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBhcmMgPSAndG9wJztcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnNpbS5zZXRTaGllbGRBcmMoYXJjKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFJlc3BvbnNpdmUgbGF5b3V0XG4gICAgdGhpcy51cGRhdGVMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMucmVzaXplTGlzdGVuZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMudXBkYXRlTGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVMaXN0ZW5lcik7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnZmeExpc3RlbmVyKSB7XG4gICAgICAgIHRoaXMuc2ltLm9mZigndmZ4JywgdGhpcy52ZnhMaXN0ZW5lcik7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5yZXNpemVMaXN0ZW5lcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVMaXN0ZW5lcik7XG4gICAgICB9XG4gICAgICB0aGlzLm9yYlZpc3VhbHMuZm9yRWFjaCgodikgPT4gdi5jb250YWluZXIuZGVzdHJveSgpKTtcbiAgICAgIHRoaXMub3JiVmlzdWFscy5jbGVhcigpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVMYXlvdXQod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmN4ID0gd2lkdGggKiAwLjU7XG4gICAgdGhpcy5jeSA9IGhlaWdodCAqIDAuNTtcblxuICAgIC8vIENvdmVyIGJhY2tncm91bmQgY2xlYW5seVxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3aWR0aCAvIDIwNDgsIGhlaWdodCAvIDEwMjQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih0aGlzLmN4LCB0aGlzLmN5KS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSBoZWlnaHQgPiB3aWR0aCAqIDEuMDU7XG4gICAgY29uc3QgaXNTaG9ydExhbmRzY2FwZSA9IGhlaWdodCA8IDQ1MDtcblxuICAgIGlmIChpc1BvcnRyYWl0KSB7XG4gICAgICB0aGlzLnBpdm90WSA9IGhlaWdodCAqIDAuNTQ7XG4gICAgICB0aGlzLmJlYW1IYWxmTGVuID0gTWF0aC5taW4od2lkdGggKiAwLjMxLCAxMzApO1xuICAgICAgdGhpcy5iYXNlQm9keURpc3BsYXlQeCA9IE1hdGgubWluKHdpZHRoICogMC4zNCwgMTQwKTtcbiAgICB9IGVsc2UgaWYgKGlzU2hvcnRMYW5kc2NhcGUpIHtcbiAgICAgIHRoaXMucGl2b3RZID0gaGVpZ2h0ICogMC41NztcbiAgICAgIHRoaXMuYmVhbUhhbGZMZW4gPSBNYXRoLm1pbih3aWR0aCAqIDAuMjIsIDE2NSk7XG4gICAgICB0aGlzLmJhc2VCb2R5RGlzcGxheVB4ID0gTWF0aC5taW4oaGVpZ2h0ICogMC4zMiwgMTE4KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5waXZvdFkgPSBoZWlnaHQgKiAwLjU2O1xuICAgICAgdGhpcy5iZWFtSGFsZkxlbiA9IE1hdGgubWluKHdpZHRoICogMC4yMSwgMjEwKTtcbiAgICAgIHRoaXMuYmFzZUJvZHlEaXNwbGF5UHggPSBNYXRoLm1pbihoZWlnaHQgKiAwLjI3LCAxNzgpO1xuICAgIH1cblxuICAgIGNvbnN0IGZ1bGNydW1TY2FsZSA9IE1hdGgubWF4KDAuMzYsIE1hdGgubWluKDAuNjgsICh0aGlzLmJhc2VCb2R5RGlzcGxheVB4ICogMC44OCkgLyAyNTYpKTtcbiAgICB0aGlzLmZ1bGNydW1TcHJpdGUuc2V0UG9zaXRpb24odGhpcy5jeCwgdGhpcy5waXZvdFkpLnNldFNjYWxlKGZ1bGNydW1TY2FsZSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVZmeChwYXlsb2FkOiBhbnkpOiB2b2lkIHtcbiAgICBpZiAocGF5bG9hZC50eXBlID09PSAnbWFzc0FkZGVkJykge1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KHRoaXMubGVmdFBhblgsIHRoaXMubGVmdFBhblksIDE0LCAweGU4NDNjOCwgMTIwKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMuYm9keVNwcml0ZSxcbiAgICAgICAgc2NhbGVYOiB0aGlzLmJvZHlTcHJpdGUuc2NhbGVYICogMS4xMixcbiAgICAgICAgc2NhbGVZOiB0aGlzLmJvZHlTcHJpdGUuc2NhbGVZICogMS4xMixcbiAgICAgICAgZHVyYXRpb246IDExMCxcbiAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICB9KTtcbiAgICB9IGVsc2UgaWYgKHBheWxvYWQudHlwZSA9PT0gJ2Z1c2lvbklnbml0ZScpIHtcbiAgICAgIGNvbnN0IGNvbG9yID0gcGF5bG9hZC5zdGVsbGFyID8gMHhmZWYwOGEgOiAweGZmNmJlNjtcbiAgICAgIHRoaXMuc3Bhd25CdXJzdCh0aGlzLmxlZnRQYW5YLCB0aGlzLmxlZnRQYW5ZLCAzNiwgY29sb3IsIDIyMCk7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5mbGFzaCgzMjAsIHBheWxvYWQuc3RlbGxhciA/IDI1NSA6IDIzNSwgcGF5bG9hZC5zdGVsbGFyID8gMjI1IDogODAsIHBheWxvYWQuc3RlbGxhciA/IDE0MCA6IDIxMCk7XG4gICAgfSBlbHNlIGlmIChwYXlsb2FkLnR5cGUgPT09ICdpc290b3BlU29ydGVkJykge1xuICAgICAgY29uc3QgY29sb3IgPSBwYXlsb2FkLmdvb2QgPyAocGF5bG9hZC5raW5kID09PSAnRCcgPyAweGY0NzJiNiA6IDB4MzhiZGY4KSA6IDB4ZmI3MTg1O1xuICAgICAgY29uc3QgdHggPSBwYXlsb2FkLmZlZCA/IHRoaXMubGVmdFBhblggOiB0aGlzLmN4ICsgdGhpcy5iZWFtSGFsZkxlbiAqIDEuMjU7XG4gICAgICBjb25zdCB0eSA9IHBheWxvYWQuZmVkID8gdGhpcy5sZWZ0UGFuWSA6IHRoaXMucGl2b3RZIC0gMTIwO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KHR4LCB0eSwgMTYsIGNvbG9yLCAxNDApO1xuICAgIH0gZWxzZSBpZiAocGF5bG9hZC50eXBlID09PSAnZmxhcmVEZWZsZWN0Jykge1xuICAgICAgdGhpcy5zaGllbGRGbGFzaEFscGhhID0gMTtcbiAgICAgIHRoaXMuc3Bhd25CdXJzdCh0aGlzLmxlZnRQYW5YLCB0aGlzLmxlZnRQYW5ZIC0gMjAsIDI2LCAweDM4YmRmOCwgMTkwKTtcbiAgICB9IGVsc2UgaWYgKHBheWxvYWQudHlwZSA9PT0gJ2ZsYXJlSGl0Jykge1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjYwLCAwLjAxMik7XG4gICAgICB0aGlzLnNwYXduQnVyc3QodGhpcy5sZWZ0UGFuWCwgdGhpcy5sZWZ0UGFuWSwgMjgsIDB4ZmI3MTg1LCAyMDApO1xuICAgIH0gZWxzZSBpZiAocGF5bG9hZC50eXBlID09PSAnY2xhc3NDaGFuZ2VkJykge1xuICAgICAgY29uc3QgbWV0YSA9IFNQRUNUUkFMX0lORk9bcGF5bG9hZC5zcGVjdHJhbENsYXNzIGFzIFNwZWN0cmFsQ2xhc3NdO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KHRoaXMubGVmdFBhblgsIHRoaXMubGVmdFBhblksIDIwLCBtZXRhLmdsb3dDb2xvciwgMTUwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvdW50OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIHNwZWVkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGlmICh0aGlzLnBhcnRpY2xlcy5sZW5ndGggPiAxNjApIGJyZWFrO1xuICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBtYWcgPSBzcGVlZCAqICgwLjM1ICsgTWF0aC5yYW5kb20oKSAqIDAuNzUpO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBtYWcsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBtYWcsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC40NSxcbiAgICAgICAgc2l6ZTogMi4yICsgTWF0aC5yYW5kb20oKSAqIDMuOCxcbiAgICAgICAgY29sb3IsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICB1cGRhdGUodGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc2ltLnN0ZXAoZHQpO1xuXG4gICAgdGhpcy5ib2R5UHVsc2VQaGFzZSArPSBkdCAqIDIuNDtcbiAgICBpZiAodGhpcy5zaGllbGRGbGFzaEFscGhhID4gMCkge1xuICAgICAgdGhpcy5zaGllbGRGbGFzaEFscGhhID0gTWF0aC5tYXgoMCwgdGhpcy5zaGllbGRGbGFzaEFscGhhIC0gZHQgKiAyLjIpO1xuICAgIH1cblxuICAgIC8vIDEuIFR3aW5rbGluZyBzdGFyc1xuICAgIHRoaXMuc3RhckdmeC5jbGVhcigpO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdGFycykge1xuICAgICAgY29uc3QgYSA9IDAuMjUgKyAwLjU1ICogKDAuNSArIDAuNSAqIE1hdGguc2luKHRpbWUgKiAwLjAwMSAqIHMuc3BlZWQgKyBzLnBoYXNlKSk7XG4gICAgICB0aGlzLnN0YXJHZnguZmlsbFN0eWxlKDB4ZTlkNWZmLCBhKTtcbiAgICAgIHRoaXMuc3RhckdmeC5maWxsQ2lyY2xlKHMueCAqIHcsIHMueSAqIGgsIHMucik7XG4gICAgfVxuXG4gICAgLy8gMi4gQmFsYW5jZSBTY2FsZSBCZWFtIFBoeXNpY3MgJiBSZW5kZXJpbmdcbiAgICBjb25zdCB0YXJnZXRBbmdsZSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuc2ltLmVxdWlsaWJyaXVtQmFsYW5jZSAqIDAuMjYsIC0wLjI4LCAwLjI4KTtcbiAgICB0aGlzLmN1cnJlbnRCZWFtQW5nbGUgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5jdXJyZW50QmVhbUFuZ2xlLCB0YXJnZXRBbmdsZSwgTWF0aC5taW4oMSwgZHQgKiA2KSk7XG5cbiAgICBjb25zdCBjb3NBID0gTWF0aC5jb3ModGhpcy5jdXJyZW50QmVhbUFuZ2xlKTtcbiAgICBjb25zdCBzaW5BID0gTWF0aC5zaW4odGhpcy5jdXJyZW50QmVhbUFuZ2xlKTtcbiAgICBjb25zdCBsZWZ0RW5kWCA9IHRoaXMuY3ggLSBjb3NBICogdGhpcy5iZWFtSGFsZkxlbjtcbiAgICBjb25zdCBsZWZ0RW5kWSA9IHRoaXMucGl2b3RZIC0gc2luQSAqIHRoaXMuYmVhbUhhbGZMZW47XG4gICAgY29uc3QgcmlnaHRFbmRYID0gdGhpcy5jeCArIGNvc0EgKiB0aGlzLmJlYW1IYWxmTGVuO1xuICAgIGNvbnN0IHJpZ2h0RW5kWSA9IHRoaXMucGl2b3RZICsgc2luQSAqIHRoaXMuYmVhbUhhbGZMZW47XG5cbiAgICBjb25zdCBwYW5SaXNlID0gTWF0aC5tYXgoNTQsIHRoaXMuYmFzZUJvZHlEaXNwbGF5UHggKiAwLjQ4KTtcbiAgICB0aGlzLmxlZnRQYW5YID0gbGVmdEVuZFg7XG4gICAgdGhpcy5sZWZ0UGFuWSA9IGxlZnRFbmRZIC0gcGFuUmlzZTtcbiAgICB0aGlzLnJpZ2h0UGFuWCA9IHJpZ2h0RW5kWDtcbiAgICB0aGlzLnJpZ2h0UGFuWSA9IHJpZ2h0RW5kWSAtIHBhblJpc2UgKiAwLjcyO1xuXG4gICAgdGhpcy5kcmF3QmFsYW5jZVNjYWxlKGxlZnRFbmRYLCBsZWZ0RW5kWSwgcmlnaHRFbmRYLCByaWdodEVuZFkpO1xuXG4gICAgLy8gMy4gQ2VsZXN0aWFsIEJvZHkgU3ByaXRlICsgQXVyYVxuICAgIGNvbnN0IG1ldGEgPSBTUEVDVFJBTF9JTkZPW3RoaXMuc2ltLnNwZWN0cmFsQ2xhc3NdO1xuICAgIGlmICh0aGlzLmN1cnJlbnRCb2R5S2V5ICE9PSBtZXRhLnNwcml0ZUtleSkge1xuICAgICAgdGhpcy5jdXJyZW50Qm9keUtleSA9IG1ldGEuc3ByaXRlS2V5O1xuICAgICAgdGhpcy5ib2R5U3ByaXRlLnNldFRleHR1cmUobWV0YS5zcHJpdGVLZXkpO1xuICAgICAgdGhpcy5ib2R5U3ByaXRlLnNldE9yaWdpbigwLjUsIG1ldGEub3JpZ2luWSk7XG4gICAgfVxuXG4gICAgY29uc3QgbWFzc0dyb3cgPSAwLjc2ICsgKE1hdGgubG9nMTAoTWF0aC5tYXgoMSwgdGhpcy5zaW0ubWFzc01KKSkgLyAyKSAqIDAuNDY7XG4gICAgY29uc3QgZGVzaXJlZERpYW1ldGVyID0gdGhpcy5iYXNlQm9keURpc3BsYXlQeCAqIG1hc3NHcm93O1xuICAgIC8vIE5vcm1hbGl6ZSBzY2FsZSB1c2luZyBvcGFxdWUgYm9keSBwaXhlbCBoZWlnaHQgZnJvbSBhc3NldCBtZXRhZGF0YVxuICAgIGNvbnN0IGJvZHlTY2FsZSA9IGRlc2lyZWREaWFtZXRlciAvIG1ldGEuYm9keVBpeGVsSGVpZ2h0O1xuICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMuYm9keVB1bHNlUGhhc2UpICogKHRoaXMuc2ltLm1hc3NNSiA+PSAxMyA/IDAuMDE4IDogMC4wMDgpO1xuXG4gICAgdGhpcy5ib2R5U3ByaXRlLnNldFBvc2l0aW9uKHRoaXMubGVmdFBhblgsIHRoaXMubGVmdFBhblkpLnNldFNjYWxlKGJvZHlTY2FsZSAqIHB1bHNlKTtcbiAgICB0aGlzLmJvZHlBdXJhXG4gICAgICAuc2V0UG9zaXRpb24odGhpcy5sZWZ0UGFuWCwgdGhpcy5sZWZ0UGFuWSlcbiAgICAgIC5zZXRGaWxsU3R5bGUobWV0YS5nbG93Q29sb3IsIHRoaXMuc2ltLm1hc3NNSiA+PSAxMyA/IDAuMjQgKyAwLjA4ICogTWF0aC5zaW4odGhpcy5ib2R5UHVsc2VQaGFzZSkgOiAwLjEyKVxuICAgICAgLnNldFJhZGl1cyhkZXNpcmVkRGlhbWV0ZXIgKiAwLjYyKTtcblxuICAgIHRoaXMuYm9keU1hc3NUZXh0XG4gICAgICAuc2V0UG9zaXRpb24odGhpcy5sZWZ0UGFuWCwgbGVmdEVuZFkgKyAxMilcbiAgICAgIC5zZXRUZXh0KGAke3RoaXMuc2ltLm1hc3NNSi50b0ZpeGVkKDEpfSBNSiBcdTIwMjIgJHttZXRhLnNob3J0TGFiZWx9YCk7XG5cbiAgICAvLyA0LiBSaWdodCBQYW4gRXF1aWxpYnJpdW0gQ291bnRlcndlaWdodFxuICAgIGNvbnN0IGVxU3RhdGUgPVxuICAgICAgTWF0aC5hYnModGhpcy5zaW0uZXF1aWxpYnJpdW1CYWxhbmNlKSA8PSAwLjM1XG4gICAgICAgID8gJ0JBTEFOQ0VEJ1xuICAgICAgICA6IHRoaXMuc2ltLmVxdWlsaWJyaXVtQmFsYW5jZSA+IDAuMzVcbiAgICAgICAgICA/ICdPVkVSSEVBVCEnXG4gICAgICAgICAgOiAnQ09PTCBDT1JFJztcbiAgICB0aGlzLmNvdW50ZXJ3ZWlnaHRUZXh0XG4gICAgICAuc2V0UG9zaXRpb24odGhpcy5yaWdodFBhblgsIHJpZ2h0RW5kWSArIDEyKVxuICAgICAgLnNldFRleHQoYCR7TWF0aC5yb3VuZCh0aGlzLnNpbS50ZW1wZXJhdHVyZUspfSBLIFx1MjAyMiAke2VxU3RhdGV9YClcbiAgICAgIC5zZXRDb2xvcihcbiAgICAgICAgZXFTdGF0ZSA9PT0gJ0JBTEFOQ0VEJyA/ICcjNmVlN2I3JyA6IGVxU3RhdGUgPT09ICdPVkVSSEVBVCEnID8gJyNmZGE0YWYnIDogJyM3ZGQzZmMnLFxuICAgICAgKTtcblxuICAgIC8vIDUuIFN5bmMgSXNvdG9wZSBPcmJzXG4gICAgdGhpcy5zeW5jSXNvdG9wZXMoZHQpO1xuXG4gICAgLy8gNi4gTWFnbmV0aWMgU2hpZWxkLCBGbGFyZXMsIGFuZCBQYXJ0aWNsZXNcbiAgICB0aGlzLmZ4R2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5kcmF3U2hpZWxkQW5kRmxhcmUoZGVzaXJlZERpYW1ldGVyICogMC42NiwgZHQpO1xuICAgIHRoaXMudXBkYXRlUGFydGljbGVzKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JhbGFuY2VTY2FsZShseDogbnVtYmVyLCBseTogbnVtYmVyLCByeDogbnVtYmVyLCByeTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuc2NhbGVHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgYmFsYW5jZWQgPSBNYXRoLmFicyh0aGlzLnNpbS5lcXVpbGlicml1bUJhbGFuY2UpIDw9IDAuMzUgJiYgdGhpcy5zaW0ubWFzc01KID49IDEzO1xuICAgIGNvbnN0IGJlYW1Db2xvciA9IGJhbGFuY2VkID8gMHhlODQzYzggOiB0aGlzLnNpbS5lcXVpbGlicml1bUJhbGFuY2UgPiAwLjU1ID8gMHhmYjcxODUgOiAweDYzNjZmMTtcblxuICAgIC8vIEdsb3dpbmcgb3V0ZXIgYXVyYSBvbiBiYWxhbmNlIGJlYW1cbiAgICBnLmxpbmVTdHlsZSgxMiwgYmVhbUNvbG9yLCAwLjIyKTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKGx4LCBseSk7XG4gICAgZy5saW5lVG8ocngsIHJ5KTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIE1haW4gbWV0YWxsaWMgYmVhbVxuICAgIGcubGluZVN0eWxlKDYsIDB4MmExZjUyLCAxKTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKGx4LCBseSk7XG4gICAgZy5saW5lVG8ocngsIHJ5KTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIElubmVyIGJyaWdodCBuZW9uIHRyaW1cbiAgICBnLmxpbmVTdHlsZSgyLCBiYWxhbmNlZCA/IDB4ZjVkMGZlIDogMHg3ZGQzZmMsIDAuOSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhseCwgbHkpO1xuICAgIGcubGluZVRvKHJ4LCByeSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBMZWZ0IHBhbiBob2xvZ3JhcGhpYyBjcmFkbGVcbiAgICBnLmxpbmVTdHlsZSgzLCAweGU4NDNjOCwgMC43NSk7XG4gICAgZy5zdHJva2VFbGxpcHNlKGx4LCBseSAtIDQsIHRoaXMuYmFzZUJvZHlEaXNwbGF5UHggKiAwLjc1LCAxNik7XG4gICAgZy5maWxsU3R5bGUoMHhlODQzYzgsIDAuMTYpO1xuICAgIGcuZmlsbEVsbGlwc2UobHgsIGx5IC0gNCwgdGhpcy5iYXNlQm9keURpc3BsYXlQeCAqIDAuNzUsIDE2KTtcblxuICAgIC8vIFJpZ2h0IHBhbiB0aGVybWFsIGNvdW50ZXJ3ZWlnaHQgcmVhY3RvciBjcnlzdGFsXG4gICAgZy5saW5lU3R5bGUoMywgMHgzOGJkZjgsIDAuNzUpO1xuICAgIGcuc3Ryb2tlRWxsaXBzZShyeCwgcnkgLSA0LCB0aGlzLmJhc2VCb2R5RGlzcGxheVB4ICogMC41OCwgMTQpO1xuICAgIGcuZmlsbFN0eWxlKDB4MzhiZGY4LCAwLjE2KTtcbiAgICBnLmZpbGxFbGxpcHNlKHJ4LCByeSAtIDQsIHRoaXMuYmFzZUJvZHlEaXNwbGF5UHggKiAwLjU4LCAxNCk7XG5cbiAgICAvLyBUaGVybWFsIHByZXNzdXJlIGNyeXN0YWwgY29sdW1uIG9uIHJpZ2h0IHBhblxuICAgIGNvbnN0IGJhckggPSBNYXRoLm1heCgyNCwgTWF0aC5taW4oOTYsICh0aGlzLnNpbS50ZW1wZXJhdHVyZUsgLyAzMjAwKSAqIDk2KSk7XG4gICAgY29uc3QgY29sQ29sb3IgPVxuICAgICAgdGhpcy5zaW0udGVtcGVyYXR1cmVLID49IDI1MDBcbiAgICAgICAgPyAweGZlZjA4YVxuICAgICAgICA6IHRoaXMuc2ltLnRlbXBlcmF0dXJlSyA+PSAxMzAwXG4gICAgICAgICAgPyAweGY5NzMxNlxuICAgICAgICAgIDogdGhpcy5zaW0udGVtcGVyYXR1cmVLID49IDYwMFxuICAgICAgICAgICAgPyAweGU4NDNjOFxuICAgICAgICAgICAgOiAweDM4YmRmODtcbiAgICBnLmZpbGxTdHlsZShjb2xDb2xvciwgMC4yOCk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QocnggLSAyNCwgcnkgLSAxMiAtIGJhckgsIDQ4LCBiYXJILCA4KTtcbiAgICBnLmxpbmVTdHlsZSgyLCBjb2xDb2xvciwgMC45NSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChyeCAtIDI0LCByeSAtIDEyIC0gYmFySCwgNDgsIGJhckgsIDgpO1xuXG4gICAgLy8gRnVzaW9uIHdpbmRvdyB0YXJnZXQgdGlja3Mgb24gcmlnaHQgY29sdW1uXG4gICAgY29uc3Qgd2luQm90WSA9IHJ5IC0gMTIgLSAoNjAwIC8gMzIwMCkgKiA5NjtcbiAgICBjb25zdCB3aW5Ub3BZID0gcnkgLSAxMiAtICgxOTUwIC8gMzIwMCkgKiA5NjtcbiAgICBnLmxpbmVTdHlsZSgyLCAweGYwYWJmYywgMC42NSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhyeCAtIDMwLCB3aW5Cb3RZKTtcbiAgICBnLmxpbmVUbyhyeCAtIDI1LCB3aW5Cb3RZKTtcbiAgICBnLm1vdmVUbyhyeCAtIDMwLCB3aW5Ub3BZKTtcbiAgICBnLmxpbmVUbyhyeCAtIDI1LCB3aW5Ub3BZKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIENlbnRyYWwgcGl2b3QgcmluZ1xuICAgIGcuZmlsbFN0eWxlKDB4MGYwYTI0LCAxKTtcbiAgICBnLmZpbGxDaXJjbGUodGhpcy5jeCwgdGhpcy5waXZvdFksIDExKTtcbiAgICBnLmxpbmVTdHlsZSgyLjUsIDB4MzhiZGY4LCAxKTtcbiAgICBnLnN0cm9rZUNpcmNsZSh0aGlzLmN4LCB0aGlzLnBpdm90WSwgMTEpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jSXNvdG9wZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGFjdGl2ZUlkcyA9IG5ldyBTZXQodGhpcy5zaW0uaXNvdG9wZXMubWFwKChvKSA9PiBvLmlkKSk7XG5cbiAgICAvLyBSZW1vdmUgZGVwYXJ0ZWQgb3Jic1xuICAgIGZvciAoY29uc3QgW2lkLCB2aXNdIG9mIHRoaXMub3JiVmlzdWFscy5lbnRyaWVzKCkpIHtcbiAgICAgIGlmICghYWN0aXZlSWRzLmhhcyhpZCkpIHtcbiAgICAgICAgdmlzLmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMub3JiVmlzdWFscy5kZWxldGUoaWQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFNwYXduIGxhbmUgZnJvbSByaWdodC90b3AtcmlnaHQgYXJjaW5nIHNtb290aGx5IGludG8gdGhlIGNlbGVzdGlhbCBib2R5IG9uIHRoZSBsZWZ0IHBhblxuICAgIGNvbnN0IHN0YXJ0WCA9IE1hdGgubWluKHRoaXMuc2NhbGUud2lkdGggLSA0MiwgdGhpcy5jeCArIHRoaXMuYmVhbUhhbGZMZW4gKiAxLjE1KTtcbiAgICBjb25zdCBzdGFydFkgPSBNYXRoLm1heCgxMjUsIHRoaXMucGl2b3RZIC0gdGhpcy5iYXNlQm9keURpc3BsYXlQeCAqIDEuMTUpO1xuXG4gICAgZm9yIChjb25zdCBvcmIgb2YgdGhpcy5zaW0uaXNvdG9wZXMpIHtcbiAgICAgIGxldCB2aXMgPSB0aGlzLm9yYlZpc3VhbHMuZ2V0KG9yYi5pZCk7XG4gICAgICBpZiAoIXZpcykge1xuICAgICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoc3RhcnRYLCBzdGFydFkpLnNldERlcHRoKDkpO1xuICAgICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAgIC5pbWFnZSgwLCAwLCBvcmIua2luZCA9PT0gJ0QnID8gJ2lzb3RvcGVfZCcgOiAnaXNvdG9wZV9oJylcbiAgICAgICAgICAuc2V0U2NhbGUoMC4yMik7XG4gICAgICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dCgwLCAwLCBvcmIua2luZCwge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgICAgIHN0cm9rZTogJyMwOTA0MTgnLFxuICAgICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgICAgIGNvbnRhaW5lci5hZGQoW3Nwcml0ZSwgbGFiZWxdKTtcbiAgICAgICAgY29udGFpbmVyLnNldFNpemUoNTYsIDU2KTtcbiAgICAgICAgY29udGFpbmVyLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgICAgY29udGFpbmVyLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgICB0aGlzLnNpbS5pbnRlcmFjdE9yYihvcmIuaWQpO1xuICAgICAgICB9KTtcbiAgICAgICAgdmlzID0geyBpZDogb3JiLmlkLCBraW5kOiBvcmIua2luZCwgY29udGFpbmVyLCBzcHJpdGUsIGxhYmVsIH07XG4gICAgICAgIHRoaXMub3JiVmlzdWFscy5zZXQob3JiLmlkLCB2aXMpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCB0ID0gb3JiLnByb2dyZXNzO1xuICAgICAgY29uc3QgYXJjTGlmdCA9IE1hdGguc2luKHQgKiBNYXRoLlBJKSAqIDU4ICsgb3JiLmxhbmUgKiAzNiAqICgxIC0gdCk7XG4gICAgICBjb25zdCB4ID0gUGhhc2VyLk1hdGguTGluZWFyKHN0YXJ0WCwgdGhpcy5sZWZ0UGFuWCwgdCk7XG4gICAgICBjb25zdCB5ID0gUGhhc2VyLk1hdGguTGluZWFyKHN0YXJ0WSwgdGhpcy5sZWZ0UGFuWSwgdCkgLSBhcmNMaWZ0O1xuICAgICAgdmlzLmNvbnRhaW5lci5zZXRQb3NpdGlvbih4LCB5KTtcbiAgICAgIHZpcy5zcHJpdGUucm90YXRpb24gKz0gZHQgKiAob3JiLmtpbmQgPT09ICdEJyA/IDEuOCA6IC0xLjQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NoaWVsZEFuZEZsYXJlKHNoaWVsZFJhZGl1czogbnVtYmVyLCBkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZnhHZng7XG5cbiAgICAvLyBEcmF3IE1hZ25ldGljIFNoaWVsZCBvbmNlIGZsYXJlcyB1bmxvY2sgKDE2KyBNSilcbiAgICBpZiAodGhpcy5zaW0ubWFzc01KID49IDE2KSB7XG4gICAgICBjb25zdCB0YXJnZXRSYWQgPVxuICAgICAgICB0aGlzLnNpbS5zaGllbGRBcmMgPT09ICdsZWZ0J1xuICAgICAgICAgID8gTWF0aC5QSVxuICAgICAgICAgIDogdGhpcy5zaW0uc2hpZWxkQXJjID09PSAncmlnaHQnXG4gICAgICAgICAgICA/IDBcbiAgICAgICAgICAgIDogLU1hdGguUEkgLyAyO1xuXG4gICAgICAvLyBTaG9ydGVzdCBhbmd1bGFyIGludGVycG9sYXRpb25cbiAgICAgIGxldCBkaWZmID0gdGFyZ2V0UmFkIC0gdGhpcy5jdXJyZW50U2hpZWxkQW5nbGU7XG4gICAgICB3aGlsZSAoZGlmZiA+IE1hdGguUEkpIGRpZmYgLT0gTWF0aC5QSSAqIDI7XG4gICAgICB3aGlsZSAoZGlmZiA8IC1NYXRoLlBJKSBkaWZmICs9IE1hdGguUEkgKiAyO1xuICAgICAgdGhpcy5jdXJyZW50U2hpZWxkQW5nbGUgKz0gZGlmZiAqIE1hdGgubWluKDEsIGR0ICogMTIpO1xuXG4gICAgICBjb25zdCBzcGFuID0gTWF0aC5QSSAqIDAuMzY7XG4gICAgICBjb25zdCBhMCA9IHRoaXMuY3VycmVudFNoaWVsZEFuZ2xlIC0gc3BhbjtcbiAgICAgIGNvbnN0IGExID0gdGhpcy5jdXJyZW50U2hpZWxkQW5nbGUgKyBzcGFuO1xuXG4gICAgICAvLyBPdXRlciBzaGllbGQgZ2xvd1xuICAgICAgZy5saW5lU3R5bGUoMTIsIDB4MzhiZGY4LCAwLjIyICsgdGhpcy5zaGllbGRGbGFzaEFscGhhICogMC40NSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5hcmModGhpcy5sZWZ0UGFuWCwgdGhpcy5sZWZ0UGFuWSwgc2hpZWxkUmFkaXVzLCBhMCwgYTEsIGZhbHNlKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBDcmlzcCBzaGllbGQgY29yZSBhcmNcbiAgICAgIGcubGluZVN0eWxlKDQsIDB4YmFlNmZkLCAwLjk1KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLmFyYyh0aGlzLmxlZnRQYW5YLCB0aGlzLmxlZnRQYW5ZLCBzaGllbGRSYWRpdXMsIGEwLCBhMSwgZmFsc2UpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gRHJhdyBJbmNvbWluZyBSYWRpYXRpb24gRmxhcmVcbiAgICBjb25zdCBmbGFyZSA9IHRoaXMuc2ltLmFjdGl2ZUZsYXJlO1xuICAgIGlmICghZmxhcmUpIHtcbiAgICAgIHRoaXMuZmxhcmVMYWJlbC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBkaXJSYWQgPVxuICAgICAgZmxhcmUuYXJjID09PSAnbGVmdCcgPyBNYXRoLlBJIDogZmxhcmUuYXJjID09PSAncmlnaHQnID8gMCA6IC1NYXRoLlBJIC8gMjtcbiAgICBjb25zdCBwcm9ncmVzcyA9IDEgLSBmbGFyZS50aW1lUmVtYWluaW5nIC8gZmxhcmUudG90YWxEdXJhdGlvbjtcbiAgICBjb25zdCBvdXRlckRpc3QgPSBzaGllbGRSYWRpdXMgKyAxNTA7XG4gICAgY29uc3QgY3VyckRpc3QgPSBQaGFzZXIuTWF0aC5MaW5lYXIob3V0ZXJEaXN0LCBzaGllbGRSYWRpdXMgKyA2LCBwcm9ncmVzcyk7XG5cbiAgICBjb25zdCBmeCA9IHRoaXMubGVmdFBhblggKyBNYXRoLmNvcyhkaXJSYWQpICogY3VyckRpc3Q7XG4gICAgY29uc3QgZnkgPSB0aGlzLmxlZnRQYW5ZICsgTWF0aC5zaW4oZGlyUmFkKSAqIGN1cnJEaXN0O1xuICAgIGNvbnN0IHRhaWxYID0gdGhpcy5sZWZ0UGFuWCArIE1hdGguY29zKGRpclJhZCkgKiAoY3VyckRpc3QgKyA2NSk7XG4gICAgY29uc3QgdGFpbFkgPSB0aGlzLmxlZnRQYW5ZICsgTWF0aC5zaW4oZGlyUmFkKSAqIChjdXJyRGlzdCArIDY1KTtcblxuICAgIC8vIFdhcm5pbmcgYmVhbVxuICAgIGcubGluZVN0eWxlKDE2LCAweGZiNzE4NSwgMC4yOCk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyh0YWlsWCwgdGFpbFkpO1xuICAgIGcubGluZVRvKGZ4LCBmeSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICBnLmxpbmVTdHlsZSg1LCAweGZlZjA4YSwgMC45Mik7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyh0YWlsWCwgdGFpbFkpO1xuICAgIGcubGluZVRvKGZ4LCBmeSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBGbGFyZSBoZWFkIG9yYlxuICAgIGcuZmlsbFN0eWxlKDB4ZmI3MTg1LCAwLjk1KTtcbiAgICBnLmZpbGxDaXJjbGUoZngsIGZ5LCAxMSArIE1hdGguc2luKHByb2dyZXNzICogMjQpICogMik7XG4gICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuOSk7XG4gICAgZy5maWxsQ2lyY2xlKGZ4LCBmeSwgNSk7XG5cbiAgICBjb25zdCBsYWJlbFggPSBQaGFzZXIuTWF0aC5DbGFtcChcbiAgICAgIHRoaXMubGVmdFBhblggKyBNYXRoLmNvcyhkaXJSYWQpICogKHNoaWVsZFJhZGl1cyArIDc4KSxcbiAgICAgIDcyLFxuICAgICAgdGhpcy5zY2FsZS53aWR0aCAtIDcyLFxuICAgICk7XG4gICAgY29uc3QgbGFiZWxZID0gUGhhc2VyLk1hdGguQ2xhbXAoXG4gICAgICB0aGlzLmxlZnRQYW5ZICsgTWF0aC5zaW4oZGlyUmFkKSAqIChzaGllbGRSYWRpdXMgKyA3OCksXG4gICAgICAxMTUsXG4gICAgICB0aGlzLnNjYWxlLmhlaWdodCAtIDExNSxcbiAgICApO1xuICAgIHRoaXMuZmxhcmVMYWJlbFxuICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgIC5zZXRQb3NpdGlvbihsYWJlbFgsIGxhYmVsWSlcbiAgICAgIC5zZXRUZXh0KGBGTEFSRSAke2ZsYXJlLmFyYy50b1VwcGVyQ2FzZSgpfSBcdTIwMjIgJHtmbGFyZS50aW1lUmVtYWluaW5nLnRvRml4ZWQoMSl9c2ApO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQYXJ0aWNsZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmZ4R2Z4O1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlICs9IGR0O1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgcC52eCAqPSAwLjk1O1xuICAgICAgcC52eSAqPSAwLjk1O1xuICAgICAgY29uc3QgYWxwaGEgPSAxIC0gcC5saWZlIC8gcC5tYXhMaWZlO1xuICAgICAgZy5maWxsU3R5bGUocC5jb2xvciwgYWxwaGEpO1xuICAgICAgZy5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnNpemUgKiBhbHBoYSk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IEVEVV9QT1BVUFMsIFRVVE9SSUFMX1NURVBTIH0gZnJvbSAnLi9lZHVjYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBTZnhLZXkgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB0eXBlIHtcbiAgRWR1Y2F0aW9uYWxQb3B1cCxcbiAgR2FtZVNjcmVlbixcbiAgSXNvdG9wZUtpbmQsXG4gIElzb3RvcGVPcmIsXG4gIE1pbGVzdG9uZVN0YXRlLFxuICBSYWRpYXRpb25GbGFyZSxcbiAgU2hpZWxkQXJjLFxuICBTaW1TdGF0ZVNuYXBzaG90LFxuICBTcGVjdHJhbENsYXNzLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTaW1FdmVudHMge1xuICBzdGF0ZTogKHNuYXA6IFNpbVN0YXRlU25hcHNob3QpID0+IHZvaWQ7XG4gIHNmeDogKHBheWxvYWQ6IHsga2V5OiBTZnhLZXk7IHJhdGU/OiBudW1iZXIgfSkgPT4gdm9pZDtcbiAgdmZ4OiAocGF5bG9hZDpcbiAgICB8IHsgdHlwZTogJ21hc3NBZGRlZCc7IGFtb3VudDogbnVtYmVyIH1cbiAgICB8IHsgdHlwZTogJ2Z1c2lvbklnbml0ZSc7IHN0ZWxsYXI6IGJvb2xlYW4gfVxuICAgIHwgeyB0eXBlOiAnaXNvdG9wZVNvcnRlZCc7IGtpbmQ6IElzb3RvcGVLaW5kOyBmZWQ6IGJvb2xlYW47IGdvb2Q6IGJvb2xlYW47IG9yYklkOiBudW1iZXIgfVxuICAgIHwgeyB0eXBlOiAnZmxhcmVEZWZsZWN0JzsgYXJjOiBTaGllbGRBcmMgfVxuICAgIHwgeyB0eXBlOiAnZmxhcmVIaXQnOyBhcmM6IFNoaWVsZEFyYyB9XG4gICAgfCB7IHR5cGU6ICdjbGFzc0NoYW5nZWQnOyBzcGVjdHJhbENsYXNzOiBTcGVjdHJhbENsYXNzIH1cbiAgKSA9PiB2b2lkO1xuICByZWNvcmRTY29yZTogKHNjb3JlOiBudW1iZXIsIHNwZWN0cmFsQ2xhc3M6IFNwZWN0cmFsQ2xhc3MpID0+IHZvaWQ7XG59XG5cbmNvbnN0IEFSQ1M6IFNoaWVsZEFyY1tdID0gWydsZWZ0JywgJ3RvcCcsICdyaWdodCddO1xuXG5leHBvcnQgY2xhc3MgU3Vic3RlbGxhclNpbSBleHRlbmRzIEV2ZW50RW1pdHRlcjxTaW1FdmVudHM+IHtcbiAgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgc2FuZGJveCA9IGZhbHNlO1xuICBwYXVzZWQgPSBmYWxzZTtcblxuICBtYXNzTUogPSAxLjA7XG4gIHRlbXBlcmF0dXJlSyA9IDI2MDtcbiAgZGV1dGVyaXVtRnVlbCA9IDA7XG4gIGVxdWlsaWJyaXVtQmFsYW5jZSA9IC0wLjIyO1xuICBzdGFiaWxpdHkgPSAxMDA7XG4gIHNjb3JlID0gMDtcbiAgaGlnaFNjb3JlID0gMDtcbiAgc3BlY3RyYWxDbGFzczogU3BlY3RyYWxDbGFzcyA9ICdwbGFuZXQnO1xuICBzaGllbGRBcmM6IFNoaWVsZEFyYyA9ICd0b3AnO1xuICBjb29saW5nQWN0aXZlID0gZmFsc2U7XG5cbiAgaXNvdG9wZXM6IElzb3RvcGVPcmJbXSA9IFtdO1xuICBhY3RpdmVGbGFyZTogUmFkaWF0aW9uRmxhcmUgfCBudWxsID0gbnVsbDtcbiAgbWlsZXN0b25lczogTWlsZXN0b25lU3RhdGUgPSB0aGlzLmNyZWF0ZUVtcHR5TWlsZXN0b25lcygpO1xuXG4gIHR1dG9yaWFsU3RlcCA9IC0xO1xuICBhY3RpdmVQb3B1cDogRWR1Y2F0aW9uYWxQb3B1cCB8IG51bGwgPSBudWxsO1xuICBtaXNzaW9uQ29tcGxldGUgPSBmYWxzZTtcbiAgZ2FtZU92ZXJSZWFzb246IHN0cmluZyB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgc2hvd25Qb3B1cHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBuZXh0T3JiSWQgPSAxO1xuICBwcml2YXRlIG5leHRGbGFyZUlkID0gMTtcbiAgcHJpdmF0ZSBvcmJTcGF3blRpbWVyID0gMS4yO1xuICBwcml2YXRlIGZsYXJlU3Bhd25UaW1lciA9IDcuNTtcbiAgcHJpdmF0ZSBzY29yZUFjY3VtID0gMDtcbiAgcHJpdmF0ZSB1aUVtaXRUaW1lciA9IDA7XG5cbiAgcHJpdmF0ZSBjcmVhdGVFbXB0eU1pbGVzdG9uZXMoKTogTWlsZXN0b25lU3RhdGUge1xuICAgIHJldHVybiB7XG4gICAgICBpZ25pdGVkRGV1dGVyaXVtOiBmYWxzZSxcbiAgICAgIHNvcnRlZERldXRlcml1bTogMCxcbiAgICAgIGJsb2NrZWRGbGFyZXM6IDAsXG4gICAgICBvYnNlcnZlZEw6IGZhbHNlLFxuICAgICAgb2JzZXJ2ZWRUOiBmYWxzZSxcbiAgICAgIG9ic2VydmVkWTogZmFsc2UsXG4gICAgICBpZ25pdGVkSHlkcm9nZW46IGZhbHNlLFxuICAgIH07XG4gIH1cblxuICBzZXRIaWdoU2NvcmUoc2NvcmU6IG51bWJlcik6IHZvaWQge1xuICAgIGlmIChOdW1iZXIuaXNGaW5pdGUoc2NvcmUpICYmIHNjb3JlID4gdGhpcy5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMuaGlnaFNjb3JlID0gTWF0aC5mbG9vcihzY29yZSk7XG4gICAgfVxuICB9XG5cbiAgc3RhcnROZXdSdW4oc2FuZGJveCA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zYW5kYm94ID0gc2FuZGJveDtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMubWFzc01KID0gMS4wO1xuICAgIHRoaXMudGVtcGVyYXR1cmVLID0gMjYwO1xuICAgIHRoaXMuZGV1dGVyaXVtRnVlbCA9IDA7XG4gICAgdGhpcy5lcXVpbGlicml1bUJhbGFuY2UgPSAtMC4yMjtcbiAgICB0aGlzLnN0YWJpbGl0eSA9IDEwMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnNwZWN0cmFsQ2xhc3MgPSAncGxhbmV0JztcbiAgICB0aGlzLnNoaWVsZEFyYyA9ICd0b3AnO1xuICAgIHRoaXMuY29vbGluZ0FjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuaXNvdG9wZXMgPSBbXTtcbiAgICB0aGlzLmFjdGl2ZUZsYXJlID0gbnVsbDtcbiAgICB0aGlzLm1pbGVzdG9uZXMgPSB0aGlzLmNyZWF0ZUVtcHR5TWlsZXN0b25lcygpO1xuICAgIHRoaXMuc2hvd25Qb3B1cHMuY2xlYXIoKTtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IHNhbmRib3ggPyAtMSA6IDA7XG4gICAgdGhpcy5hY3RpdmVQb3B1cCA9IG51bGw7XG4gICAgdGhpcy5taXNzaW9uQ29tcGxldGUgPSBmYWxzZTtcbiAgICB0aGlzLmdhbWVPdmVyUmVhc29uID0gbnVsbDtcbiAgICB0aGlzLm9yYlNwYXduVGltZXIgPSAxLjQ7XG4gICAgdGhpcy5mbGFyZVNwYXduVGltZXIgPSA3LjU7XG4gICAgdGhpcy5zY29yZUFjY3VtID0gMDtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgZW50ZXJTYW5kYm94RnJvbUNvbXBsZXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc2FuZGJveCA9IHRydWU7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnN0YWJpbGl0eSA9IE1hdGgubWF4KHRoaXMuc3RhYmlsaXR5LCA4MCk7XG4gICAgdGhpcy5nYW1lT3ZlclJlYXNvbiA9IG51bGw7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIGFkdmFuY2VUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPCAwKSByZXR1cm47XG4gICAgdGhpcy5lbWl0KCdzZngnLCB7IGtleTogJ3VpX2NsaWNrJyB9KTtcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgKyAxIDwgVFVUT1JJQUxfU1RFUFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCArPSAxO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IC0xO1xuICAgIH1cbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgc2tpcFR1dG9yaWFsKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA8IDApIHJldHVybjtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsIHsga2V5OiAndWlfY2xpY2snIH0pO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gLTE7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIGRpc21pc3NQb3B1cCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYWN0aXZlUG9wdXApIHJldHVybjtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsIHsga2V5OiAndWlfY2xpY2snIH0pO1xuICAgIHRoaXMuYWN0aXZlUG9wdXAgPSBudWxsO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBzZXRQYXVzZWQocGF1c2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBwYXVzZWQ7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHRvZ2dsZUNvb2xpbmcoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLmNvb2xpbmdBY3RpdmUgPSAhdGhpcy5jb29saW5nQWN0aXZlO1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgeyBrZXk6ICd1aV9jbGljaycsIHJhdGU6IHRoaXMuY29vbGluZ0FjdGl2ZSA/IDAuODUgOiAxLjE1IH0pO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBzZXRTaGllbGRBcmMoYXJjOiBTaGllbGRBcmMpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLnNoaWVsZEFyYyAhPT0gYXJjKSB7XG4gICAgICB0aGlzLnNoaWVsZEFyYyA9IGFyYztcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgeyBrZXk6ICd1aV9jbGljaycsIHJhdGU6IDEuMiB9KTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgYWRkTWFzcyhhbW91bnRNSjogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5hY3RpdmVQb3B1cCkgcmV0dXJuO1xuICAgIGNvbnN0IHByZXZNYXNzID0gdGhpcy5tYXNzTUo7XG4gICAgY29uc3QgbmV4dE1hc3MgPSBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoKHRoaXMubWFzc01KICsgYW1vdW50TUopICogMTApIC8gMTApO1xuICAgIGNvbnN0IGRlbHRhID0gbmV4dE1hc3MgLSBwcmV2TWFzcztcbiAgICBpZiAoZGVsdGEgPD0gMCkge1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCB7IGtleTogJ3VpX2NsaWNrJywgcmF0ZTogMC43IH0pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMubWFzc01KID0gbmV4dE1hc3M7XG4gICAgdGhpcy5jb29saW5nQWN0aXZlID0gZmFsc2U7XG5cbiAgICAvLyBHcmF2aXRhdGlvbmFsIGNvbXByZXNzaW9uIGhlYXRpbmdcbiAgICBpZiAobmV4dE1hc3MgPCAxMykge1xuICAgICAgdGhpcy50ZW1wZXJhdHVyZUsgPSBNYXRoLm1pbig0OTAsIHRoaXMudGVtcGVyYXR1cmVLICsgZGVsdGEgKiAxOCk7XG4gICAgfSBlbHNlIGlmIChuZXh0TWFzcyA8IDgwKSB7XG4gICAgICB0aGlzLnRlbXBlcmF0dXJlSyA9IE1hdGgubWluKDI0MDAsIHRoaXMudGVtcGVyYXR1cmVLICsgZGVsdGEgKiAyNCk7XG4gICAgICB0aGlzLmRldXRlcml1bUZ1ZWwgPSBNYXRoLm1pbigxMDAsIHRoaXMuZGV1dGVyaXVtRnVlbCArIGRlbHRhICogMS40KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50ZW1wZXJhdHVyZUsgPSBNYXRoLm1pbigzNDUwLCBNYXRoLm1heCgyODAwLCB0aGlzLnRlbXBlcmF0dXJlSyArIGRlbHRhICogMjgpKTtcbiAgICB9XG5cbiAgICB0aGlzLnNjb3JlICs9IE1hdGgucm91bmQoZGVsdGEgKiAxMik7XG4gICAgdGhpcy5lbWl0KCdzZngnLCB7IGtleTogJ21hc3NfYWRkJywgcmF0ZTogMC45ICsgKHRoaXMubWFzc01KIC8gMTAwKSAqIDAuMyB9KTtcbiAgICB0aGlzLmVtaXQoJ3ZmeCcsIHsgdHlwZTogJ21hc3NBZGRlZCcsIGFtb3VudDogZGVsdGEgfSk7XG5cbiAgICAvLyBDaGVjayAxMyBNSiBEZXV0ZXJpdW0gSWduaXRpb24gYm91bmRhcnlcbiAgICBpZiAocHJldk1hc3MgPCAxMyAmJiB0aGlzLm1hc3NNSiA+PSAxMykge1xuICAgICAgdGhpcy5taWxlc3RvbmVzLmlnbml0ZWREZXV0ZXJpdW0gPSB0cnVlO1xuICAgICAgdGhpcy5kZXV0ZXJpdW1GdWVsID0gTWF0aC5tYXgodGhpcy5kZXV0ZXJpdW1GdWVsLCA2Mik7XG4gICAgICB0aGlzLnRlbXBlcmF0dXJlSyA9IE1hdGgubWF4KHRoaXMudGVtcGVyYXR1cmVLLCAxNDgwKTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMjUwO1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAtMTtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgeyBrZXk6ICdmdXNpb25faWduaXRlJyB9KTtcbiAgICAgIHRoaXMuZW1pdCgndmZ4JywgeyB0eXBlOiAnZnVzaW9uSWduaXRlJywgc3RlbGxhcjogZmFsc2UgfSk7XG4gICAgICB0aGlzLnRyaWdnZXJQb3B1cCgnZGV1dGVyaXVtXzEzbWonKTtcbiAgICB9XG5cbiAgICAvLyBDaGVjayA4MCBNSiBUcnVlIFN0YXIgSHlkcm9nZW4gSWduaXRpb24gYm91bmRhcnlcbiAgICBpZiAocHJldk1hc3MgPCA4MCAmJiB0aGlzLm1hc3NNSiA+PSA4MCkge1xuICAgICAgdGhpcy5taWxlc3RvbmVzLmlnbml0ZWRIeWRyb2dlbiA9IHRydWU7XG4gICAgICB0aGlzLnRlbXBlcmF0dXJlSyA9IE1hdGgubWF4KHRoaXMudGVtcGVyYXR1cmVLLCAyOTIwKTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gNTAwO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCB7IGtleTogJ2Z1c2lvbl9pZ25pdGUnLCByYXRlOiAxLjE4IH0pO1xuICAgICAgdGhpcy5lbWl0KCd2ZngnLCB7IHR5cGU6ICdmdXNpb25JZ25pdGUnLCBzdGVsbGFyOiB0cnVlIH0pO1xuICAgICAgdGhpcy50cmlnZ2VyUG9wdXAoJ2h5ZHJvZ2VuXzgwbWonKTtcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZVNwZWN0cmFsQ2xhc3MoKTtcbiAgICB0aGlzLnVwZGF0ZUVxdWlsaWJyaXVtKCk7XG4gICAgdGhpcy5jaGVja0hpZ2hTY29yZSgpO1xuICAgIHRoaXMuY2hlY2tNaXNzaW9uQ29tcGxldGUoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgLyoqIFNvcnQgYSBzcGVjaWZpYyBvcmIgYnkgSUQgKGUuZy4sIGRpcmVjdCBjYW52YXMgdGFwL2NsaWNrKSAqL1xuICBpbnRlcmFjdE9yYihvcmJJZDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5hY3RpdmVQb3B1cCkgcmV0dXJuO1xuICAgIGNvbnN0IGlkeCA9IHRoaXMuaXNvdG9wZXMuZmluZEluZGV4KChvKSA9PiBvLmlkID09PSBvcmJJZCk7XG4gICAgaWYgKGlkeCA9PT0gLTEpIHJldHVybjtcbiAgICBjb25zdCBvcmIgPSB0aGlzLmlzb3RvcGVzW2lkeF07XG4gICAgY29uc3QgaXNTdGFyID0gdGhpcy5tYXNzTUogPj0gODA7XG4gICAgLy8gRGlyZWN0IHRhcCBvbiBhbiBvcmIgcGVyZm9ybXMgdGhlIGludHVpdGl2ZSBzbWFydCBhY3Rpb246XG4gICAgLy8gRGV1dGVyaXVtIC0+IGZlZWQgdG8gY29yZTsgSHlkcm9nZW4gLT4gZGl2ZXJ0IG9uIEJyb3duIER3YXJmLCBmZWVkIG9uIFRydWUgU3RhciFcbiAgICBjb25zdCBmZWVkID0gb3JiLmtpbmQgPT09ICdEJyB8fCBpc1N0YXI7XG4gICAgdGhpcy5yZXNvbHZlT3JiKGlkeCwgZmVlZCk7XG4gIH1cblxuICAvKiogUXVpY2sgYWN0aW9uIGJ1dHRvbnM6IEZlZWQgRCBvciBEaXZlcnQgSCAqL1xuICBxdWlja1NvcnQoYWN0aW9uOiAnZmVlZF9kJyB8ICdkaXZlcnRfaCcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmFjdGl2ZVBvcHVwKSByZXR1cm47XG4gICAgaWYgKHRoaXMuaXNvdG9wZXMubGVuZ3RoID09PSAwKSB7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsIHsga2V5OiAndWlfY2xpY2snLCByYXRlOiAwLjc1IH0pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCB3YW50ZWRLaW5kOiBJc290b3BlS2luZCA9IGFjdGlvbiA9PT0gJ2ZlZWRfZCcgPyAnRCcgOiAnSCc7XG4gICAgLy8gUGljayB0aGUgZnVydGhlc3QtcHJvZ3Jlc3NlZCBtYXRjaGluZyBvcmIsIGVsc2UgZnJvbnRtb3N0IG9yYlxuICAgIGxldCBiZXN0SWR4ID0gLTE7XG4gICAgbGV0IGJlc3RQcm9nID0gLTE7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmlzb3RvcGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAodGhpcy5pc290b3Blc1tpXS5raW5kID09PSB3YW50ZWRLaW5kICYmIHRoaXMuaXNvdG9wZXNbaV0ucHJvZ3Jlc3MgPiBiZXN0UHJvZykge1xuICAgICAgICBiZXN0UHJvZyA9IHRoaXMuaXNvdG9wZXNbaV0ucHJvZ3Jlc3M7XG4gICAgICAgIGJlc3RJZHggPSBpO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYmVzdElkeCA9PT0gLTEpIHtcbiAgICAgIC8vIEZhbGxiYWNrIHRvIGZyb250bW9zdCBvcmJcbiAgICAgIGJlc3RJZHggPSAwO1xuICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPCB0aGlzLmlzb3RvcGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmICh0aGlzLmlzb3RvcGVzW2ldLnByb2dyZXNzID4gdGhpcy5pc290b3Blc1tiZXN0SWR4XS5wcm9ncmVzcykge1xuICAgICAgICAgIGJlc3RJZHggPSBpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMucmVzb2x2ZU9yYihiZXN0SWR4LCBhY3Rpb24gPT09ICdmZWVkX2QnKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzb2x2ZU9yYihpbmRleDogbnVtYmVyLCBmZWVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgW29yYl0gPSB0aGlzLmlzb3RvcGVzLnNwbGljZShpbmRleCwgMSk7XG4gICAgY29uc3QgaXNTdGFyID0gdGhpcy5tYXNzTUogPj0gODA7XG5cbiAgICBpZiAoZmVlZCkge1xuICAgICAgaWYgKG9yYi5raW5kID09PSAnRCcgfHwgaXNTdGFyKSB7XG4gICAgICAgIHRoaXMuZGV1dGVyaXVtRnVlbCA9IE1hdGgubWluKDEwMCwgdGhpcy5kZXV0ZXJpdW1GdWVsICsgMTgpO1xuICAgICAgICBpZiAoIWlzU3Rhcikge1xuICAgICAgICAgIHRoaXMudGVtcGVyYXR1cmVLID0gTWF0aC5taW4oMjE1MCwgdGhpcy50ZW1wZXJhdHVyZUsgKyAxNDUpO1xuICAgICAgICAgIHRoaXMubWlsZXN0b25lcy5zb3J0ZWREZXV0ZXJpdW0gKz0gMTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnRlbXBlcmF0dXJlSyA9IE1hdGgubWluKDM0MDAsIHRoaXMudGVtcGVyYXR1cmVLICsgNzApO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuc3RhYmlsaXR5ID0gTWF0aC5taW4oMTAwLCB0aGlzLnN0YWJpbGl0eSArIDYpO1xuICAgICAgICB0aGlzLnNjb3JlICs9IDEwMDtcbiAgICAgICAgdGhpcy5lbWl0KCdzZngnLCB7IGtleTogJ2lzb3RvcGVfZ29vZCcgfSk7XG4gICAgICAgIHRoaXMuZW1pdCgndmZ4JywgeyB0eXBlOiAnaXNvdG9wZVNvcnRlZCcsIGtpbmQ6IG9yYi5raW5kLCBmZWQ6IHRydWUsIGdvb2Q6IHRydWUsIG9yYklkOiBvcmIuaWQgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBGZWQgcmVndWxhciBIIGludG8gYSBzdWItc3RlbGxhciBicm93biBkd2FyZlxuICAgICAgICB0aGlzLnRlbXBlcmF0dXJlSyA9IE1hdGgubWF4KDI0MCwgdGhpcy50ZW1wZXJhdHVyZUsgLSA3MCk7XG4gICAgICAgIHRoaXMuc3RhYmlsaXR5ID0gTWF0aC5tYXgoMCwgdGhpcy5zdGFiaWxpdHkgLSA0KTtcbiAgICAgICAgdGhpcy5lbWl0KCdzZngnLCB7IGtleTogJ2lzb3RvcGVfYmFkJyB9KTtcbiAgICAgICAgdGhpcy5lbWl0KCd2ZngnLCB7IHR5cGU6ICdpc290b3BlU29ydGVkJywga2luZDogb3JiLmtpbmQsIGZlZDogdHJ1ZSwgZ29vZDogZmFsc2UsIG9yYklkOiBvcmIuaWQgfSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIERpdmVydGVkIGF3YXkgZnJvbSBjb3JlXG4gICAgICBpZiAob3JiLmtpbmQgPT09ICdIJyAmJiAhaXNTdGFyKSB7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gNDU7XG4gICAgICAgIHRoaXMuc3RhYmlsaXR5ID0gTWF0aC5taW4oMTAwLCB0aGlzLnN0YWJpbGl0eSArIDIpO1xuICAgICAgICB0aGlzLmVtaXQoJ3NmeCcsIHsga2V5OiAnaXNvdG9wZV9nb29kJywgcmF0ZTogMS4yNSB9KTtcbiAgICAgICAgdGhpcy5lbWl0KCd2ZngnLCB7IHR5cGU6ICdpc290b3BlU29ydGVkJywga2luZDogb3JiLmtpbmQsIGZlZDogZmFsc2UsIGdvb2Q6IHRydWUsIG9yYklkOiBvcmIuaWQgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBBY2NpZGVudGFsbHkgZGl2ZXJ0ZWQgdXNlZnVsIGZ1ZWxcbiAgICAgICAgdGhpcy5lbWl0KCdzZngnLCB7IGtleTogJ2lzb3RvcGVfYmFkJywgcmF0ZTogMC45IH0pO1xuICAgICAgICB0aGlzLmVtaXQoJ3ZmeCcsIHsgdHlwZTogJ2lzb3RvcGVTb3J0ZWQnLCBraW5kOiBvcmIua2luZCwgZmVkOiBmYWxzZSwgZ29vZDogZmFsc2UsIG9yYklkOiBvcmIuaWQgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVTcGVjdHJhbENsYXNzKCk7XG4gICAgdGhpcy51cGRhdGVFcXVpbGlicml1bSgpO1xuICAgIHRoaXMuY2hlY2tIaWdoU2NvcmUoKTtcbiAgICB0aGlzLmNoZWNrTWlzc2lvbkNvbXBsZXRlKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkIHx8IHRoaXMuYWN0aXZlUG9wdXApIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgY2xhbXBlZER0ID0gTWF0aC5taW4oTWF0aC5tYXgoZHQsIDApLCAwLjEpO1xuICAgIGlmIChjbGFtcGVkRHQgPD0gMCkgcmV0dXJuO1xuXG4gICAgLy8gMS4gVGhlcm1hbCAmIERldXRlcml1bSBGdXNpb24gUGh5c2ljc1xuICAgIGlmICh0aGlzLm1hc3NNSiA8IDEzKSB7XG4gICAgICAvLyBDYWxtIEdhcyBHaWFudCBjb29saW5nIHRvd2FyZCBhbWJpZW50IGVxdWlsaWJyaXVtXG4gICAgICBjb25zdCB0YXJnZXRUZW1wID0gMjQwICsgdGhpcy5tYXNzTUogKiAxNjtcbiAgICAgIHRoaXMudGVtcGVyYXR1cmVLICs9ICh0YXJnZXRUZW1wIC0gdGhpcy50ZW1wZXJhdHVyZUspICogY2xhbXBlZER0ICogMC40NTtcbiAgICAgIGlmICh0aGlzLmNvb2xpbmdBY3RpdmUpIHtcbiAgICAgICAgdGhpcy50ZW1wZXJhdHVyZUsgPSBNYXRoLm1heCgxODAsIHRoaXMudGVtcGVyYXR1cmVLIC0gOTAgKiBjbGFtcGVkRHQpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5tYXNzTUogPCA4MCkge1xuICAgICAgLy8gQnJvd24gRHdhcmY6IERldXRlcml1bSBidXJucyBpZiBhdmFpbGFibGUsIG90aGVyd2lzZSByYWRpYXRlcyAmIGNvb2xzIEwgLT4gVCAtPiBZIVxuICAgICAgaWYgKHRoaXMuY29vbGluZ0FjdGl2ZSkge1xuICAgICAgICB0aGlzLnRlbXBlcmF0dXJlSyA9IE1hdGgubWF4KDI2MCwgdGhpcy50ZW1wZXJhdHVyZUsgLSAyNjAgKiBjbGFtcGVkRHQpO1xuICAgICAgICB0aGlzLmRldXRlcml1bUZ1ZWwgPSBNYXRoLm1heCgwLCB0aGlzLmRldXRlcml1bUZ1ZWwgLSA0LjAgKiBjbGFtcGVkRHQpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLmRldXRlcml1bUZ1ZWwgPiAwKSB7XG4gICAgICAgIHRoaXMuZGV1dGVyaXVtRnVlbCA9IE1hdGgubWF4KDAsIHRoaXMuZGV1dGVyaXVtRnVlbCAtIDIuMiAqIGNsYW1wZWREdCk7XG4gICAgICAgIC8vIEdlbnRsZSBmdXNpb24gd2FybXRoIHZzIG5hdHVyYWwgcmFkaWF0aXZlIGNvb2xpbmdcbiAgICAgICAgY29uc3QgZnVzaW9uVGFyZ2V0ID0gOTgwICsgKHRoaXMubWFzc01KIC0gMTMpICogMTEgKyB0aGlzLmRldXRlcml1bUZ1ZWwgKiA1LjI7XG4gICAgICAgIHRoaXMudGVtcGVyYXR1cmVLICs9IChmdXNpb25UYXJnZXQgLSB0aGlzLnRlbXBlcmF0dXJlSykgKiBjbGFtcGVkRHQgKiAwLjI1O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gT3V0IG9mIGRldXRlcml1bSAtPiBzbG93bHkgY29vbHMgdGhyb3VnaCBUIGludG8gWSFcbiAgICAgICAgdGhpcy50ZW1wZXJhdHVyZUsgPSBNYXRoLm1heCgyOTAsIHRoaXMudGVtcGVyYXR1cmVLIC0gNjUgKiBjbGFtcGVkRHQpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBUcnVlIFN0YXIgKD49IDgwIE1KKTogc3VzdGFpbmVkIEh5ZHJvZ2VuIGZ1c2lvbiFcbiAgICAgIGNvbnN0IHRhcmdldFN0YXJUZW1wID0gMjg1MCArICh0aGlzLm1hc3NNSiAtIDgwKSAqIDI0O1xuICAgICAgaWYgKHRoaXMuY29vbGluZ0FjdGl2ZSkge1xuICAgICAgICB0aGlzLnRlbXBlcmF0dXJlSyA9IE1hdGgubWF4KDI0NTAsIHRoaXMudGVtcGVyYXR1cmVLIC0gMTgwICogY2xhbXBlZER0KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMudGVtcGVyYXR1cmVLICs9ICh0YXJnZXRTdGFyVGVtcCAtIHRoaXMudGVtcGVyYXR1cmVLKSAqIGNsYW1wZWREdCAqIDAuNDtcbiAgICAgIH1cbiAgICAgIHRoaXMuZGV1dGVyaXVtRnVlbCA9IDEwMDtcbiAgICB9XG5cbiAgICAvLyAyLiBFcXVpbGlicml1bSAmIFN0YWJpbGl0eVxuICAgIHRoaXMudXBkYXRlRXF1aWxpYnJpdW0oKTtcbiAgICBjb25zdCBhYnNFcSA9IE1hdGguYWJzKHRoaXMuZXF1aWxpYnJpdW1CYWxhbmNlKTtcbiAgICBpZiAodGhpcy5tYXNzTUogPj0gMTMpIHtcbiAgICAgIGlmIChhYnNFcSA8PSAwLjM1KSB7XG4gICAgICAgIC8vIEJhbGFuY2VkIGluIHRoZSBnbG93aW5nIGZ1c2lvbiB3aW5kb3chXG4gICAgICAgIHRoaXMuc3RhYmlsaXR5ID0gTWF0aC5taW4oMTAwLCB0aGlzLnN0YWJpbGl0eSArIDMuNSAqIGNsYW1wZWREdCk7XG4gICAgICAgIHRoaXMuc2NvcmVBY2N1bSArPSA4ICogY2xhbXBlZER0O1xuICAgICAgfSBlbHNlIGlmICh0aGlzLmVxdWlsaWJyaXVtQmFsYW5jZSA+IDAuNjUpIHtcbiAgICAgICAgLy8gT3ZlcmhlYXRpbmchXG4gICAgICAgIGlmICghdGhpcy5zYW5kYm94KSB7XG4gICAgICAgICAgdGhpcy5zdGFiaWxpdHkgPSBNYXRoLm1heCgwLCB0aGlzLnN0YWJpbGl0eSAtIDcuNSAqIGNsYW1wZWREdCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHRoaXMuc2NvcmVBY2N1bSA+PSAxKSB7XG4gICAgICBjb25zdCBhZGQgPSBNYXRoLmZsb29yKHRoaXMuc2NvcmVBY2N1bSk7XG4gICAgICB0aGlzLnNjb3JlICs9IGFkZDtcbiAgICAgIHRoaXMuc2NvcmVBY2N1bSAtPSBhZGQ7XG4gICAgfVxuXG4gICAgLy8gMy4gSXNvdG9wZSBTb3J0ZXIgU3Bhd25pbmcgJiBEcmlmdCAodW5sb2NrZWQgYXQgMTMgTUopXG4gICAgaWYgKHRoaXMubWFzc01KID49IDEzKSB7XG4gICAgICB0aGlzLm9yYlNwYXduVGltZXIgLT0gY2xhbXBlZER0O1xuICAgICAgaWYgKHRoaXMub3JiU3Bhd25UaW1lciA8PSAwICYmIHRoaXMuaXNvdG9wZXMubGVuZ3RoIDwgNCkge1xuICAgICAgICBjb25zdCBraW5kOiBJc290b3BlS2luZCA9IE1hdGgucmFuZG9tKCkgPCAwLjU2ID8gJ0QnIDogJ0gnO1xuICAgICAgICB0aGlzLmlzb3RvcGVzLnB1c2goe1xuICAgICAgICAgIGlkOiB0aGlzLm5leHRPcmJJZCsrLFxuICAgICAgICAgIGtpbmQsXG4gICAgICAgICAgcHJvZ3Jlc3M6IDAsXG4gICAgICAgICAgbGFuZTogKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiAwLjcyLFxuICAgICAgICAgIHNwZWVkOiAwLjE0NSArIE1hdGgucmFuZG9tKCkgKiAwLjAzNSxcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMub3JiU3Bhd25UaW1lciA9IDIuNCArIE1hdGgucmFuZG9tKCkgKiAwLjk7XG4gICAgICB9XG5cbiAgICAgIGZvciAobGV0IGkgPSB0aGlzLmlzb3RvcGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICAgIGNvbnN0IG9yYiA9IHRoaXMuaXNvdG9wZXNbaV07XG4gICAgICAgIG9yYi5wcm9ncmVzcyArPSBvcmIuc3BlZWQgKiBjbGFtcGVkRHQ7XG4gICAgICAgIGlmIChvcmIucHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICAgIC8vIFJlYWNoZWQgY29yZSB1bnNvcnRlZFxuICAgICAgICAgIHRoaXMuaXNvdG9wZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICAgIGlmIChvcmIua2luZCA9PT0gJ0gnICYmIHRoaXMubWFzc01KIDwgODApIHtcbiAgICAgICAgICAgIHRoaXMudGVtcGVyYXR1cmVLID0gTWF0aC5tYXgoMjYwLCB0aGlzLnRlbXBlcmF0dXJlSyAtIDQ1KTtcbiAgICAgICAgICB9IGVsc2UgaWYgKG9yYi5raW5kID09PSAnRCcgJiYgdGhpcy5tYXNzTUogPCA4MCkge1xuICAgICAgICAgICAgdGhpcy5kZXV0ZXJpdW1GdWVsID0gTWF0aC5taW4oMTAwLCB0aGlzLmRldXRlcml1bUZ1ZWwgKyA1KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBTdGVsbGFyIFJhZGlhdGlvbiBGbGFyZXMgKHVubG9ja2VkIGF0IDE2IE1KLCBhZnRlciB0dXRvcmlhbClcbiAgICBpZiAodGhpcy5tYXNzTUogPj0gMTYgJiYgdGhpcy50dXRvcmlhbFN0ZXAgPCAwKSB7XG4gICAgICBpZiAodGhpcy5hY3RpdmVGbGFyZSkge1xuICAgICAgICB0aGlzLmFjdGl2ZUZsYXJlLnRpbWVSZW1haW5pbmcgLT0gY2xhbXBlZER0O1xuICAgICAgICBpZiAodGhpcy5hY3RpdmVGbGFyZS50aW1lUmVtYWluaW5nIDw9IDApIHtcbiAgICAgICAgICBjb25zdCBmbGFyZSA9IHRoaXMuYWN0aXZlRmxhcmU7XG4gICAgICAgICAgdGhpcy5hY3RpdmVGbGFyZSA9IG51bGw7XG4gICAgICAgICAgaWYgKHRoaXMuc2hpZWxkQXJjID09PSBmbGFyZS5hcmMpIHtcbiAgICAgICAgICAgIHRoaXMubWlsZXN0b25lcy5ibG9ja2VkRmxhcmVzICs9IDE7XG4gICAgICAgICAgICB0aGlzLnNjb3JlICs9IDE4MDtcbiAgICAgICAgICAgIHRoaXMuc3RhYmlsaXR5ID0gTWF0aC5taW4oMTAwLCB0aGlzLnN0YWJpbGl0eSArIDgpO1xuICAgICAgICAgICAgdGhpcy5lbWl0KCdzZngnLCB7IGtleTogJ3NoaWVsZF9ibG9jaycgfSk7XG4gICAgICAgICAgICB0aGlzLmVtaXQoJ3ZmeCcsIHsgdHlwZTogJ2ZsYXJlRGVmbGVjdCcsIGFyYzogZmxhcmUuYXJjIH0pO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0aGlzLnRlbXBlcmF0dXJlSyA9IE1hdGgubWluKDI1NTAsIHRoaXMudGVtcGVyYXR1cmVLICsgMjYwKTtcbiAgICAgICAgICAgIGlmICghdGhpcy5zYW5kYm94KSB7XG4gICAgICAgICAgICAgIHRoaXMuc3RhYmlsaXR5ID0gTWF0aC5tYXgoMCwgdGhpcy5zdGFiaWxpdHkgLSAyMik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICB0aGlzLmVtaXQoJ3NmeCcsIHsga2V5OiAnZmxhcmVfaGl0JyB9KTtcbiAgICAgICAgICAgIHRoaXMuZW1pdCgndmZ4JywgeyB0eXBlOiAnZmxhcmVIaXQnLCBhcmM6IGZsYXJlLmFyYyB9KTtcbiAgICAgICAgICB9XG4gICAgICAgICAgdGhpcy5mbGFyZVNwYXduVGltZXIgPSAxMS41ICsgTWF0aC5yYW5kb20oKSAqIDMuNTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5mbGFyZVNwYXduVGltZXIgLT0gY2xhbXBlZER0O1xuICAgICAgICBpZiAodGhpcy5mbGFyZVNwYXduVGltZXIgPD0gMCkge1xuICAgICAgICAgIGNvbnN0IGFyYyA9IEFSQ1NbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogQVJDUy5sZW5ndGgpXTtcbiAgICAgICAgICB0aGlzLmFjdGl2ZUZsYXJlID0ge1xuICAgICAgICAgICAgaWQ6IHRoaXMubmV4dEZsYXJlSWQrKyxcbiAgICAgICAgICAgIGFyYyxcbiAgICAgICAgICAgIHRpbWVSZW1haW5pbmc6IDUuMCxcbiAgICAgICAgICAgIHRvdGFsRHVyYXRpb246IDUuMCxcbiAgICAgICAgICAgIGludGVuc2l0eTogMSxcbiAgICAgICAgICB9O1xuICAgICAgICAgIHRoaXMuZW1pdCgnc2Z4JywgeyBrZXk6ICdmbGFyZV93YXJuJyB9KTtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJQb3B1cCgncmFkaWF0aW9uX2ZsYXJlJyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA1LiBTcGVjdHJhbCBDbGFzcyBUcmFuc2l0aW9ucyAmIENoZWNrc1xuICAgIHRoaXMudXBkYXRlU3BlY3RyYWxDbGFzcygpO1xuICAgIHRoaXMuY2hlY2tIaWdoU2NvcmUoKTtcbiAgICB0aGlzLmNoZWNrTWlzc2lvbkNvbXBsZXRlKCk7XG5cbiAgICAvLyA2LiBDb3JlIE92ZXJoZWF0IC8gQ29sbGFwc2UgRmFpbHVyZSAob25seSBpbiBub24tc2FuZGJveClcbiAgICBpZiAoIXRoaXMuc2FuZGJveCAmJiB0aGlzLnN0YWJpbGl0eSA8PSAwKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLmdhbWVPdmVyUmVhc29uID1cbiAgICAgICAgJ1lvdXIgY29yZSBvdmVyaGVhdGVkIGZyb20gdW5zaGllbGRlZCByYWRpYXRpb24gZmxhcmVzIGFuZCB0aGVybWFsIGltYmFsYW5jZS4gQ29vbCB0aGUgY29yZSBhbmQgYW5nbGUgdGhlIE1hZ25ldGljIFNoaWVsZCB0byBrZWVwIEVxdWlsaWJyaXVtISc7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsIHsga2V5OiAnZmxhcmVfaGl0JywgcmF0ZTogMC43IH0pO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnVpRW1pdFRpbWVyICs9IGNsYW1wZWREdDtcbiAgICBpZiAodGhpcy51aUVtaXRUaW1lciA+PSAwLjA4KSB7XG4gICAgICB0aGlzLnVpRW1pdFRpbWVyID0gMDtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVFcXVpbGlicml1bSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tYXNzTUogPCAxMykge1xuICAgICAgdGhpcy5lcXVpbGlicml1bUJhbGFuY2UgPSAtMC4yNSArICh0aGlzLm1hc3NNSiAvIDEzKSAqIDAuMTg7XG4gICAgfSBlbHNlIGlmICh0aGlzLm1hc3NNSiA8IDgwKSB7XG4gICAgICAvLyBJZGVhbCBicm93biBkd2FyZiBmdXNpb24gd2luZG93IGNlbnRlcmVkIGFyb3VuZCAxMjUwIEtcbiAgICAgIGNvbnN0IG5vcm1hbGl6ZWQgPSAodGhpcy50ZW1wZXJhdHVyZUsgLSAxMjUwKSAvIDEwMDA7XG4gICAgICB0aGlzLmVxdWlsaWJyaXVtQmFsYW5jZSA9IE1hdGgubWF4KC0xLCBNYXRoLm1pbigxLCBub3JtYWxpemVkKSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IG5vcm1hbGl6ZWQgPSAodGhpcy50ZW1wZXJhdHVyZUsgLSAyOTUwKSAvIDcwMDtcbiAgICAgIHRoaXMuZXF1aWxpYnJpdW1CYWxhbmNlID0gTWF0aC5tYXgoLTAuNSwgTWF0aC5taW4oMC44NSwgbm9ybWFsaXplZCkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU3BlY3RyYWxDbGFzcygpOiB2b2lkIHtcbiAgICBsZXQgbmV4dENsYXNzOiBTcGVjdHJhbENsYXNzO1xuICAgIGlmICh0aGlzLm1hc3NNSiA8IDEzKSB7XG4gICAgICBuZXh0Q2xhc3MgPSAncGxhbmV0JztcbiAgICB9IGVsc2UgaWYgKHRoaXMubWFzc01KID49IDgwKSB7XG4gICAgICBuZXh0Q2xhc3MgPSAnTSc7XG4gICAgfSBlbHNlIGlmICh0aGlzLnRlbXBlcmF0dXJlSyA+PSAxMzAwKSB7XG4gICAgICBuZXh0Q2xhc3MgPSAnTCc7XG4gICAgfSBlbHNlIGlmICh0aGlzLnRlbXBlcmF0dXJlSyA+PSA2MDApIHtcbiAgICAgIG5leHRDbGFzcyA9ICdUJztcbiAgICB9IGVsc2Uge1xuICAgICAgbmV4dENsYXNzID0gJ1knO1xuICAgIH1cblxuICAgIGlmIChuZXh0Q2xhc3MgIT09IHRoaXMuc3BlY3RyYWxDbGFzcykge1xuICAgICAgdGhpcy5zcGVjdHJhbENsYXNzID0gbmV4dENsYXNzO1xuICAgICAgdGhpcy5lbWl0KCd2ZngnLCB7IHR5cGU6ICdjbGFzc0NoYW5nZWQnLCBzcGVjdHJhbENsYXNzOiBuZXh0Q2xhc3MgfSk7XG4gICAgfVxuXG4gICAgaWYgKG5leHRDbGFzcyA9PT0gJ0wnICYmICF0aGlzLm1pbGVzdG9uZXMub2JzZXJ2ZWRMKSB7XG4gICAgICB0aGlzLm1pbGVzdG9uZXMub2JzZXJ2ZWRMID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMTUwO1xuICAgICAgLy8gU2hvdyBMLWNsYXNzIHBvcHVwIG9ubHkgaWYgZGV1dGVyaXVtIHBvcHVwIGlzIG5vdCBjdXJyZW50bHkgb3BlblxuICAgICAgaWYgKCF0aGlzLmFjdGl2ZVBvcHVwKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlclBvcHVwKCdjbGFzc19sJyk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChuZXh0Q2xhc3MgPT09ICdUJyAmJiAhdGhpcy5taWxlc3RvbmVzLm9ic2VydmVkVCkge1xuICAgICAgdGhpcy5taWxlc3RvbmVzLm9ic2VydmVkVCA9IHRydWU7XG4gICAgICB0aGlzLnNjb3JlICs9IDE1MDtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgeyBrZXk6ICdtaWxlc3RvbmUnIH0pO1xuICAgICAgdGhpcy50cmlnZ2VyUG9wdXAoJ2NsYXNzX3QnKTtcbiAgICB9IGVsc2UgaWYgKG5leHRDbGFzcyA9PT0gJ1knICYmICF0aGlzLm1pbGVzdG9uZXMub2JzZXJ2ZWRZKSB7XG4gICAgICB0aGlzLm1pbGVzdG9uZXMub2JzZXJ2ZWRZID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMjAwO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCB7IGtleTogJ21pbGVzdG9uZScgfSk7XG4gICAgICB0aGlzLnRyaWdnZXJQb3B1cCgnY2xhc3NfeScpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclBvcHVwKGtleTogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2FuZGJveCB8fCB0aGlzLnNob3duUG9wdXBzLmhhcyhrZXkpKSByZXR1cm47XG4gICAgY29uc3QgcG9wdXAgPSBFRFVfUE9QVVBTW2tleV07XG4gICAgaWYgKCFwb3B1cCkgcmV0dXJuO1xuICAgIHRoaXMuc2hvd25Qb3B1cHMuYWRkKGtleSk7XG4gICAgdGhpcy5hY3RpdmVQb3B1cCA9IHBvcHVwO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja0hpZ2hTY29yZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuaGlnaFNjb3JlKSB7XG4gICAgICB0aGlzLmhpZ2hTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgICB0aGlzLmVtaXQoJ3JlY29yZFNjb3JlJywgdGhpcy5oaWdoU2NvcmUsIHRoaXMuc3BlY3RyYWxDbGFzcyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjaGVja01pc3Npb25Db21wbGV0ZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zYW5kYm94IHx8IHRoaXMubWlzc2lvbkNvbXBsZXRlIHx8IHRoaXMuYWN0aXZlUG9wdXApIHJldHVybjtcbiAgICBjb25zdCBzcGVjdHJhbFRvdXJEb25lID1cbiAgICAgIHRoaXMubWlsZXN0b25lcy5vYnNlcnZlZEwgJiYgdGhpcy5taWxlc3RvbmVzLm9ic2VydmVkVCAmJiB0aGlzLm1pbGVzdG9uZXMub2JzZXJ2ZWRZO1xuICAgIGNvbnN0IGNvcmVHb2Fsc0RvbmUgPVxuICAgICAgdGhpcy5taWxlc3RvbmVzLmlnbml0ZWREZXV0ZXJpdW0gJiZcbiAgICAgIHRoaXMubWlsZXN0b25lcy5zb3J0ZWREZXV0ZXJpdW0gPj0gMyAmJlxuICAgICAgKHRoaXMubWlsZXN0b25lcy5pZ25pdGVkSHlkcm9nZW4gfHwgc3BlY3RyYWxUb3VyRG9uZSk7XG5cbiAgICBpZiAoY29yZUdvYWxzRG9uZSkge1xuICAgICAgdGhpcy5taXNzaW9uQ29tcGxldGUgPSB0cnVlO1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5zY29yZSArPSA0MDA7XG4gICAgICB0aGlzLmNoZWNrSGlnaFNjb3JlKCk7XG4gICAgICB0aGlzLmVtaXQoJ3NmeCcsIHsga2V5OiAnbWlsZXN0b25lJywgcmF0ZTogMS4wNSB9KTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgZ2V0U25hcHNob3QoKTogU2ltU3RhdGVTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzYW5kYm94OiB0aGlzLnNhbmRib3gsXG4gICAgICBwYXVzZWQ6IHRoaXMucGF1c2VkLFxuICAgICAgbWFzc01KOiB0aGlzLm1hc3NNSixcbiAgICAgIHRlbXBlcmF0dXJlSzogTWF0aC5yb3VuZCh0aGlzLnRlbXBlcmF0dXJlSyksXG4gICAgICBkZXV0ZXJpdW1GdWVsOiBNYXRoLnJvdW5kKHRoaXMuZGV1dGVyaXVtRnVlbCksXG4gICAgICBlcXVpbGlicml1bUJhbGFuY2U6IHRoaXMuZXF1aWxpYnJpdW1CYWxhbmNlLFxuICAgICAgc3RhYmlsaXR5OiBNYXRoLnJvdW5kKHRoaXMuc3RhYmlsaXR5KSxcbiAgICAgIHNjb3JlOiBNYXRoLmZsb29yKHRoaXMuc2NvcmUpLFxuICAgICAgaGlnaFNjb3JlOiBNYXRoLmZsb29yKHRoaXMuaGlnaFNjb3JlKSxcbiAgICAgIHNwZWN0cmFsQ2xhc3M6IHRoaXMuc3BlY3RyYWxDbGFzcyxcbiAgICAgIHNoaWVsZEFyYzogdGhpcy5zaGllbGRBcmMsXG4gICAgICBjb29saW5nQWN0aXZlOiB0aGlzLmNvb2xpbmdBY3RpdmUsXG4gICAgICBpc290b3BlczogdGhpcy5pc290b3Blcy5tYXAoKG8pID0+ICh7IC4uLm8gfSkpLFxuICAgICAgYWN0aXZlRmxhcmU6IHRoaXMuYWN0aXZlRmxhcmUgPyB7IC4uLnRoaXMuYWN0aXZlRmxhcmUgfSA6IG51bGwsXG4gICAgICBtaWxlc3RvbmVzOiB7IC4uLnRoaXMubWlsZXN0b25lcyB9LFxuICAgICAgdHV0b3JpYWxTdGVwOiB0aGlzLnR1dG9yaWFsU3RlcCxcbiAgICAgIGFjdGl2ZVBvcHVwOiB0aGlzLmFjdGl2ZVBvcHVwLFxuICAgICAgbWlzc2lvbkNvbXBsZXRlOiB0aGlzLm1pc3Npb25Db21wbGV0ZSxcbiAgICAgIGdhbWVPdmVyUmVhc29uOiB0aGlzLmdhbWVPdmVyUmVhc29uLFxuICAgIH07XG4gIH1cblxuICBlbWl0U3RhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLGdCQUFNLElBQUksVUFBVSxpQ0FBaUM7QUFBQSxRQUN2RDtBQUVBLFlBQUksV0FBVyxJQUFJLEdBQUcsSUFBSSxXQUFXLFNBQVMsSUFBSSxHQUM5QyxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxFQUFHLFNBQVEsUUFBUSxHQUFHLElBQUksVUFBVSxRQUFRO0FBQUEsaUJBQzNELENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRSxHQUFJLFNBQVEsUUFBUSxHQUFHLEVBQUUsS0FBSyxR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V0FBVyxJQUFJLEdBQUcsQ0FBQztBQUN2RCxjQUFNLEtBQUssVUFBVTtBQUNyQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsY0FBSSxLQUFLLEVBQUU7QUFBQSxRQUNiO0FBQ0EsWUFBSSxVQUFVO0FBQUEsTUFDaEI7QUFBQSxNQUNBLFFBQVE7QUFDTixZQUFJLFVBQVUsSUFBSTtBQUFBLE1BQ3BCO0FBQUEsTUFDQSxTQUFTO0FBQ1AsWUFBSSxVQUFVLEtBQUs7QUFBQSxNQUNyQjtBQUFBLE1BQ0EsUUFBUSxRQUFnQjtBQUN0QixZQUFJLFFBQVEsTUFBTTtBQUFBLE1BQ3BCO0FBQUEsTUFDQSxVQUFVLEtBQWdCO0FBQ3hCLFlBQUksYUFBYSxHQUFHO0FBQUEsTUFDdEI7QUFBQSxNQUNBLFVBQVUsVUFBVSxPQUFPO0FBQ3pCLFlBQUksWUFBWSxPQUFPO0FBQUEsTUFDekI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssVUFBVTsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiXQp9Cg==
