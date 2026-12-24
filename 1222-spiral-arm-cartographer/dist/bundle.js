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

  // ../tmp/pf-build-phaser-shim-JdiAW7/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-JdiAW7/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/GalaxyScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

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
    bgm: "assets/audio/ambient_space.mp3",
    scan_ping: "assets/audio/scan_ping.wav",
    habitable_chime: "assets/audio/habitable_chime.wav",
    hazard_alert: "assets/audio/hazard_alert.wav",
    cosmic_burst: "assets/audio/cosmic_burst.wav",
    nursery_discover: "assets/audio/nursery_discover.wav",
    rogue_catch: "assets/audio/rogue_catch.wav",
    badge_fanfare: "assets/audio/badge_fanfare.wav",
    ui_click: "assets/audio/ui_click.wav",
    upgrade_chime: "assets/audio/upgrade_chime.wav"
  };
  var GameAudio = class {
    manager;
    loaded = false;
    loadingPromise = null;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "spiral_arm_cartographer_muted",
        defaultSfxMinGapMs: 45
      });
    }
    preload() {
      if (this.loaded) return Promise.resolve();
      if (this.loadingPromise) return this.loadingPromise;
      this.loadingPromise = this.manager.load(TRACKS).then(() => {
        this.loaded = true;
        if (this.bgmStarted && !this.manager.isMuted()) {
          this.manager.playBgm("bgm", { loop: true, fadeMs: 900 });
        }
      }).catch(() => {
      });
      return this.loadingPromise;
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      this.preload();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        if (this.loaded) {
          this.manager.playBgm("bgm", { loop: true, fadeMs: 900 });
        }
      }
    }
    toggleMute() {
      const nextMuted = this.manager.toggleMute();
      if (!nextMuted && this.bgmStarted && this.loaded) {
        this.manager.playBgm("bgm", { loop: true, fadeMs: 400 });
      }
      return nextMuted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
    playScanPing() {
      this.manager.playSfx("scan_ping", { volume: 0.65, jitter: 0.06 });
    }
    playHabitableChime() {
      this.manager.playSfx("habitable_chime", { volume: 0.85, jitter: 0.03 });
    }
    playHazardAlert() {
      this.manager.playSfx("hazard_alert", { volume: 0.65, jitter: 0.04 });
    }
    playCosmicBurst() {
      this.manager.playSfx("cosmic_burst", { volume: 0.75 });
    }
    playNurseryDiscover() {
      this.manager.playSfx("nursery_discover", { volume: 0.8 });
    }
    playRogueCatch() {
      this.manager.playSfx("rogue_catch", { volume: 0.85 });
    }
    playBadgeFanfare() {
      this.manager.playSfx("badge_fanfare", { volume: 0.85 });
    }
    playUiClick() {
      this.manager.playSfx("ui_click", { volume: 0.55, jitter: 0.05 });
    }
    playUpgradeChime() {
      this.manager.playSfx("upgrade_chime", { volume: 0.8 });
    }
  };
  var gameAudio = new GameAudio();

  // src/content.ts
  var TUTORIAL_STEPS = [
    {
      step: 1,
      title: "Step 1: Probe the Bright Galactic Core",
      body: "Click or tap near the golden center (under 18 kly). Watch the radiation spike on the Coordinate Plotter!",
      targetZone: "core_sterilized"
    },
    {
      step: 2,
      title: "Step 2: Check the Distant Galactic Rim",
      body: "Now scan far out near the dark outer edge (over 36 kly). Radiation is low, but look at the metal level!",
      targetZone: "rim_metal_poor"
    },
    {
      step: 3,
      title: "Step 3: Find the Emerald Habitable Ring",
      body: "Scan the glowing mid-disk ring (20\u201334 kly) where metals are rich AND supernova radiation is safe!",
      targetZone: "habitable"
    },
    {
      step: 4,
      title: "Tutorial Complete \u2014 Free Survey!",
      body: "You mapped the Galactic Habitable Zone! Complete Stellar Anomaly Bounties, scan nurseries, and upgrade your telescope lenses.",
      targetZone: "any"
    }
  ];
  var CONCEPTS = {
    supernova_radiation: {
      id: "supernova_radiation",
      eyebrow: "HAZARD DETECTED",
      title: "Supernova Sterilization (The Core)",
      body: "Near the crowded center of the Milky Way, stars are packed closely together. Massive stars explode as supernovae much more often, blasting nearby planets with intense radiation that can strip away atmospheres and sterilize life.",
      realWorld: "Astronomers measure supernova rates with X-ray and gamma-ray space telescopes. Within 15,000 light-years of the core, radiation bursts are far too frequent for long-lived biospheres."
    },
    metallicity: {
      id: "metallicity",
      eyebrow: "CHEMISTRY DISCOVERY",
      title: "Metallicity [Fe/H] (The Outer Rim)",
      body: 'In astronomy, "metals" means any element heavier than hydrogen and helium \u2014 like iron (Fe), carbon, silicon, and oxygen. Far out on the galactic rim, fewer generations of stars have forged these heavy elements, so rocky Earth-like planets struggle to form.',
      realWorld: "Astronomers use spectrographs to split starlight into rainbows and read dark absorption lines \u2014 measuring [Fe/H], the iron-to-hydrogen ratio compared to our Sun (0.00)."
    },
    ghz_overview: {
      id: "ghz_overview",
      eyebrow: "BREAKTHROUGH!",
      title: "The Galactic Habitable Zone (GHZ)",
      body: 'Just like a star has a "Goldilocks Zone" for liquid water, an entire galaxy has a sweet spot! Between roughly 20,000 and 34,000 light-years from the core, there are enough heavy metals to build rocky planets and few enough supernovae for life to thrive for billions of years.',
      realWorld: "Our own Sun and Earth orbit right inside this emerald ring at about 26,000 light-years (26 kly) from the Milky Way core \u2014 look for Sol on your star chart!"
    },
    cosmic_ray_burst: {
      id: "cosmic_ray_burst",
      eyebrow: "DYNAMIC SPACE WEATHER",
      title: "Cosmic Ray Burst",
      body: 'High-energy particles from distant exploding stars sometimes sweep through a sector, temporarily scrambling telescope sensors. Tap "Recalibrate Shield" to filter out the noise and earn bonus Research Points!',
      realWorld: "Real space observatories like James Webb and Hubble use radiation-hardened detectors and automated recalibration frames to clean cosmic-ray streaks from deep-space images."
    },
    rogue_exoplanet: {
      id: "rogue_exoplanet",
      eyebrow: "RARE CONTACT",
      title: "Rogue Exoplanet",
      body: "A rogue exoplanet is a wandering world that was ejected from its home star system and drifts freely through the galaxy. Scan it before it leaves your radar to capture rare planetary telemetry!",
      realWorld: "Astronomers spot rogue planets using gravitational microlensing \u2014 watching a drifting planet briefly bend and magnify the light of a background star."
    },
    stellar_nursery: {
      id: "stellar_nursery",
      eyebrow: "NEWBORN STARS",
      title: "Stellar Nursery",
      body: "Stellar nurseries are giant, glowing clouds of cosmic gas and dust inside spiral arms where hundreds of brand-new stars are being born right now! Scanning them helps chart where future planets will emerge.",
      realWorld: "The Orion Nebula and Carina Nebula are famous Milky Way stellar nurseries \u2014 infrared telescopes peer right through their dusty veils to see baby stars forming."
    },
    telescope_upgrades: {
      id: "telescope_upgrades",
      eyebrow: "OBSERVATORY UPGRADE",
      title: "Upgrading Telescope Lenses",
      body: "Spend your Research Points (RP) in the Lenses panel to build wider mirrors, sharper spectrographs, stronger radiation shields, and deep-space interferometers \u2014 unlocking wider scans and bigger rewards!",
      realWorld: "Modern astronomy combines huge primary mirrors with spectrographs and linked arrays of telescopes (interferometers) to see fainter worlds across thousands of light-years."
    }
  };
  var UPGRADES = [
    {
      id: "wide_mirror",
      name: "Wide-Field Mirror",
      description: "Expands your scanner reticle so each scan charts a wider region of the spiral arms.",
      realWorldNote: "Larger mirrors gather more starlight and widen the telescope field of view.",
      maxLevel: 4,
      baseCost: 50,
      costStep: 55
    },
    {
      id: "spectrograph",
      name: "Spectrograph Array",
      description: "Improves chemical [Fe/H] analysis, awarding +30% bonus Research Points per discovery.",
      realWorldNote: "High-resolution spectrographs split starlight to measure exact iron and oxygen levels.",
      maxLevel: 4,
      baseCost: 60,
      costStep: 65
    },
    {
      id: "rad_shield",
      name: "Radiation Shielding",
      description: "Shortens Cosmic Ray Burst interference and awards extra RP when recalibrating.",
      realWorldNote: "Spacecraft use shielding and digital filters to recover quickly from cosmic rays.",
      maxLevel: 3,
      baseCost: 55,
      costStep: 60
    },
    {
      id: "interferometer",
      name: "Deep-Space Interferometer",
      description: "Highlights faint Stellar Nurseries and Rogue Exoplanets with brighter radar beacons.",
      realWorldNote: "Linking multiple telescopes together sharpens resolution across vast galactic distances.",
      maxLevel: 3,
      baseCost: 70,
      costStep: 75
    }
  ];
  var BOUNTIES = [
    {
      id: "bounty-1",
      title: "Emerald Ring Pioneer",
      description: "Chart 3 Habitable Worlds inside the mid-disk Habitable Zone (20\u201334 kly).",
      target: 3,
      rewardRp: 80,
      badgeId: "badge-pioneer",
      metric: "habitable_charted"
    },
    {
      id: "bounty-2",
      title: "Find Our Home Star (Sol)",
      description: "Locate and scan Sol (Our Sun & Earth) orbiting at 26.0 kly from the core.",
      target: 1,
      rewardRp: 100,
      badgeId: "badge-homeward",
      metric: "sol_found"
    },
    {
      id: "bounty-3",
      title: "Cradles of Starlight",
      description: "Scan 2 glowing Stellar Nurseries nestled along the spiral arms.",
      target: 2,
      rewardRp: 110,
      badgeId: "badge-nursery",
      metric: "nurseries_scanned"
    },
    {
      id: "bounty-4",
      title: "Cosmic Storm Tamer",
      description: "Recalibrate your telescope shield during 1 Cosmic Ray Burst.",
      target: 1,
      rewardRp: 95,
      badgeId: "badge-shield",
      metric: "bursts_recalibrated"
    },
    {
      id: "bounty-5",
      title: "Rogue World Tracker",
      description: "Catch and scan 1 drifting Rogue Exoplanet before it leaves the galaxy.",
      target: 1,
      rewardRp: 120,
      badgeId: "badge-rogue",
      metric: "rogues_scanned"
    },
    {
      id: "bounty-6",
      title: "Master Galactic Cartographer",
      description: "Chart 8 Habitable Worlds across the Milky Way spiral ring.",
      target: 8,
      rewardRp: 200,
      badgeId: "badge-master",
      metric: "habitable_charted"
    }
  ];
  var BADGES = [
    {
      id: "badge-pioneer",
      name: "Emerald Ring Pioneer",
      description: "Charted 3 habitable worlds in the Galactic Habitable Zone.",
      icon: "\u2605"
    },
    {
      id: "badge-homeward",
      name: "Pale Blue Dot",
      description: "Located Sol (Our Sun & Earth) at 26,000 light-years from the core.",
      icon: "\u2609"
    },
    {
      id: "badge-nursery",
      name: "Starlight Botanist",
      description: "Scanned 2 newborn star-forming Stellar Nurseries.",
      icon: "\u2726"
    },
    {
      id: "badge-shield",
      name: "Radiation Engineer",
      description: "Successfully recalibrated the observatory during a Cosmic Ray Burst.",
      icon: "\u25C8"
    },
    {
      id: "badge-rogue",
      name: "Wanderer Tracker",
      description: "Tracked and scanned a drifting Rogue Exoplanet.",
      icon: "\u25CE"
    },
    {
      id: "badge-master",
      name: "Master Cartographer",
      description: "Mapped 8 thriving worlds across the Milky Way Habitable Ring.",
      icon: "\u2727"
    }
  ];
  function getUpgradeCost(def, currentLevel) {
    return def.baseCost + currentLevel * def.costStep;
  }

  // src/science.ts
  var MAX_GALAXY_KLY = 50;
  var GHZ_INNER_KLY = 20;
  var GHZ_OUTER_KLY = 34;
  var SOL_RADIUS_KLY = 26;
  function spiralArmStrength(radiusKly, angleRad) {
    if (radiusKly < 7) return 0;
    const pitch = 2.65;
    const rLog = Math.log(Math.max(radiusKly, 4) / 7);
    let best = 0;
    for (let arm = 0; arm < 4; arm++) {
      const armAngle = rLog * pitch + arm * Math.PI / 2;
      let diff = Math.atan2(Math.sin(angleRad - armAngle), Math.cos(angleRad - armAngle));
      diff = Math.abs(diff);
      const strength = Math.exp(-(diff * diff) / 0.16);
      if (strength > best) best = strength;
    }
    return best;
  }
  function computeMetallicity(radiusKly, angleRad) {
    const base = 0.46 - 0.0177 * radiusKly - 8e-5 * radiusKly * radiusKly;
    const armBoost = spiralArmStrength(radiusKly, angleRad) * 0.06;
    return Math.round((base + armBoost) * 100) / 100;
  }
  function computeRadiation(radiusKly, angleRad, remnants = []) {
    let rad = 96 * Math.exp(-Math.pow(radiusKly / 17.2, 1.55)) + 5;
    const px = Math.cos(angleRad) * radiusKly;
    const py = Math.sin(angleRad) * radiusKly;
    let nearSupernova = false;
    for (const sn of remnants) {
      const sx = Math.cos(sn.angleRad) * sn.radiusKly;
      const sy = Math.sin(sn.angleRad) * sn.radiusKly;
      const dist = Math.hypot(px - sx, py - sy);
      if (dist < sn.hazardRadiusKly) {
        const spike = (1 - dist / sn.hazardRadiusKly) * 44;
        rad += spike;
        if (spike > 14) nearSupernova = true;
      }
    }
    return {
      radiationPct: Math.min(99, Math.max(4, Math.round(rad))),
      nearSupernova
    };
  }
  function classifyZone(metallicityDex, radiationPct) {
    if (radiationPct > 42) {
      return "core_sterilized";
    }
    if (metallicityDex < -0.22) {
      return "rim_metal_poor";
    }
    return "habitable";
  }
  function sampleSector(radiusKly, angleRad, remnants = []) {
    const clampedR = Math.min(MAX_GALAXY_KLY, Math.max(0.5, radiusKly));
    const metallicityDex = computeMetallicity(clampedR, angleRad);
    const { radiationPct, nearSupernova } = computeRadiation(clampedR, angleRad, remnants);
    const zone = classifyZone(metallicityDex, radiationPct);
    const inSpiralArm = spiralArmStrength(clampedR, angleRad) > 0.45;
    return {
      radiusKly: Math.round(clampedR * 10) / 10,
      angleRad,
      metallicityDex,
      radiationPct,
      zone,
      inSpiralArm,
      nearSupernova
    };
  }
  function createRng(seed) {
    let s = seed >>> 0;
    return () => {
      s = s * 1664525 + 1013904223 >>> 0;
      return s / 4294967296;
    };
  }
  var STAR_PREFIXES = [
    "Aurelia",
    "Kepler",
    "Cygnus",
    "Lyra",
    "Vela",
    "Carina",
    "Orionis",
    "Perseus",
    "Scutum",
    "Norma",
    "Sagitta",
    "Aquila",
    "Serpens",
    "Cassiope",
    "Cetus",
    "Eridani",
    "Draconis",
    "Pegasus",
    "Tauri",
    "Auriga",
    "Monoceros",
    "Puppis",
    "Crucis",
    "Centauri"
  ];
  var STAR_SUFFIXES = ["Prime", "IV", "b", "c", "Major", "Minor", "Refuge", "Haven", "Reach", "Drift"];
  function generateGalaxyCatalog() {
    const rng = createRng(12222026);
    const remnants = [
      { id: "sn-1", name: "Sagittarius Blast", radiusKly: 9.5, angleRad: 0.7, hazardRadiusKly: 6.2 },
      { id: "sn-2", name: "Norma Shockwave", radiusKly: 13.8, angleRad: 2.55, hazardRadiusKly: 6 },
      { id: "sn-3", name: "Scutum Remnant", radiusKly: 15.2, angleRad: -1.35, hazardRadiusKly: 5.8 },
      { id: "sn-4", name: "Centaurus Flare", radiusKly: 11.4, angleRad: -2.6, hazardRadiusKly: 6 }
    ];
    const nurseries = [
      { id: "nur-1", name: "Orion-Spur Cradle", radiusKly: 25.5, angleRad: -0.75, scanned: false, starCount: 420 },
      { id: "nur-2", name: "Carina Starforge", radiusKly: 23, angleRad: 1.85, scanned: false, starCount: 680 },
      { id: "nur-3", name: "Perseus Cloud", radiusKly: 31.8, angleRad: 3.1, scanned: false, starCount: 310 },
      { id: "nur-4", name: "Cygnus Nursery", radiusKly: 29, angleRad: -2.25, scanned: false, starCount: 540 },
      { id: "nur-5", name: "Outer Arm Bloom", radiusKly: 37.5, angleRad: 0.45, scanned: false, starCount: 190 }
    ];
    const systems = [];
    const solAngle = 0.42;
    const solSample = sampleSector(SOL_RADIUS_KLY, solAngle, remnants);
    systems.push({
      id: "sys-sol",
      name: "Sol (Our Sun & Earth)",
      radiusKly: SOL_RADIUS_KLY,
      angleRad: solAngle,
      metallicityDex: 0,
      radiationPct: solSample.radiationPct,
      zone: "habitable",
      charted: false,
      isSol: true,
      planetCount: 8
    });
    for (let i = 0; i < 14; i++) {
      const angle = i / 14 * Math.PI * 2 + (rng() - 0.5) * 0.28;
      if (Math.abs(Math.atan2(Math.sin(angle - solAngle), Math.cos(angle - solAngle))) < 0.25) {
        continue;
      }
      const radius = 21.5 + rng() * 11.2;
      const sample = sampleSector(radius, angle, remnants);
      if (sample.zone !== "habitable") continue;
      systems.push({
        id: `sys-hab-${i}`,
        name: `${STAR_PREFIXES[i % STAR_PREFIXES.length]} ${STAR_SUFFIXES[i % STAR_SUFFIXES.length]}`,
        radiusKly: sample.radiusKly,
        angleRad: angle,
        metallicityDex: sample.metallicityDex,
        radiationPct: sample.radiationPct,
        zone: "habitable",
        charted: false,
        planetCount: 3 + Math.floor(rng() * 5)
      });
    }
    for (let i = 0; i < 7; i++) {
      const angle = i / 7 * Math.PI * 2 + rng() * 0.35;
      const radius = 5.5 + rng() * 10.5;
      const sample = sampleSector(radius, angle, remnants);
      systems.push({
        id: `sys-core-${i}`,
        name: `Core-${i + 1} ${STAR_PREFIXES[(i + 10) % STAR_PREFIXES.length]}`,
        radiusKly: sample.radiusKly,
        angleRad: angle,
        metallicityDex: sample.metallicityDex,
        radiationPct: sample.radiationPct,
        zone: "core_sterilized",
        charted: false,
        planetCount: 1 + Math.floor(rng() * 3)
      });
    }
    for (let i = 0; i < 7; i++) {
      const angle = i / 7 * Math.PI * 2 + rng() * 0.35;
      const radius = 37.5 + rng() * 9.5;
      const sample = sampleSector(radius, angle, remnants);
      systems.push({
        id: `sys-rim-${i}`,
        name: `Rim-${i + 1} ${STAR_PREFIXES[(i + 16) % STAR_PREFIXES.length]}`,
        radiusKly: sample.radiusKly,
        angleRad: angle,
        metallicityDex: sample.metallicityDex,
        radiationPct: sample.radiationPct,
        zone: "rim_metal_poor",
        charted: false,
        planetCount: Math.floor(rng() * 2)
      });
    }
    return { systems, remnants, nurseries };
  }

  // src/storage.ts
  var SAVE_KEY = "spiral_arm_cartographer_v1";
  function createDefaultSave() {
    return {
      schemaVersion: 1,
      rp: 0,
      totalRpEarned: 0,
      habitableCharted: 0,
      totalSectorsCharted: 0,
      nurseriesScanned: 0,
      roguesScanned: 0,
      burstsRecalibrated: 0,
      solFound: false,
      tutorialDone: false,
      activeBountyIndex: 0,
      earnedBadges: [],
      seenConcepts: [],
      upgrades: {
        wide_mirror: 0,
        spectrograph: 0,
        rad_shield: 0,
        interferometer: 0
      }
    };
  }
  async function loadSurveySave() {
    const defaults = createDefaultSave();
    const raw = await loadState(SAVE_KEY, null);
    if (!raw || typeof raw !== "object") {
      return { data: defaults, hasExistingProgress: false };
    }
    const rawUpgrades = raw.upgrades && typeof raw.upgrades === "object" ? raw.upgrades : {};
    const data = {
      ...defaults,
      ...raw,
      rp: Number.isFinite(raw.rp) ? Math.max(0, Number(raw.rp)) : defaults.rp,
      totalRpEarned: Number.isFinite(raw.totalRpEarned) ? Math.max(0, Number(raw.totalRpEarned)) : defaults.totalRpEarned,
      habitableCharted: Number.isFinite(raw.habitableCharted) ? Math.max(0, Number(raw.habitableCharted)) : defaults.habitableCharted,
      totalSectorsCharted: Number.isFinite(raw.totalSectorsCharted) ? Math.max(0, Number(raw.totalSectorsCharted)) : defaults.totalSectorsCharted,
      nurseriesScanned: Number.isFinite(raw.nurseriesScanned) ? Math.max(0, Number(raw.nurseriesScanned)) : defaults.nurseriesScanned,
      roguesScanned: Number.isFinite(raw.roguesScanned) ? Math.max(0, Number(raw.roguesScanned)) : defaults.roguesScanned,
      burstsRecalibrated: Number.isFinite(raw.burstsRecalibrated) ? Math.max(0, Number(raw.burstsRecalibrated)) : defaults.burstsRecalibrated,
      solFound: Boolean(raw.solFound),
      tutorialDone: Boolean(raw.tutorialDone),
      activeBountyIndex: Number.isFinite(raw.activeBountyIndex) ? Math.max(0, Number(raw.activeBountyIndex)) : defaults.activeBountyIndex,
      earnedBadges: Array.isArray(raw.earnedBadges) ? raw.earnedBadges.map(String) : [],
      seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts.map(String) : [],
      upgrades: {
        wide_mirror: Number.isFinite(rawUpgrades.wide_mirror) ? Math.max(0, Math.min(4, Number(rawUpgrades.wide_mirror))) : 0,
        spectrograph: Number.isFinite(rawUpgrades.spectrograph) ? Math.max(0, Math.min(4, Number(rawUpgrades.spectrograph))) : 0,
        rad_shield: Number.isFinite(rawUpgrades.rad_shield) ? Math.max(0, Math.min(3, Number(rawUpgrades.rad_shield))) : 0,
        interferometer: Number.isFinite(rawUpgrades.interferometer) ? Math.max(0, Math.min(3, Number(rawUpgrades.interferometer))) : 0
      }
    };
    const hasExistingProgress = data.totalSectorsCharted > 0 || data.rp > 0 || data.earnedBadges.length > 0;
    return { data, hasExistingProgress };
  }
  async function persistSurveySave(data) {
    try {
      await saveState(SAVE_KEY, data);
    } catch {
    }
  }
  function attachSurveyAutoSave(getSnapshot) {
    return registerAutoSave(() => ({ [SAVE_KEY]: getSnapshot() }), {
      intervalMs: 12e3
    });
  }

  // src/scenes/GalaxyScene.ts
  var GalaxyScene = class extends import_phaser.default.Scene {
    ui;
    save = createDefaultSave();
    screenState = "title";
    paused = false;
    modalPaused = false;
    simTime = 0;
    // Layout metrics
    cx = 640;
    cy = 360;
    galaxyRadiusPx = 280;
    // World data
    systems = [];
    remnants = [];
    nurseries = [];
    rogues = [];
    plotDots = [];
    burst = {
      active: false,
      xNorm: 0,
      yNorm: 0,
      radiusKly: 16,
      remainingSec: 0,
      durationSec: 12
    };
    burstCooldownSec = 18;
    rogueCooldownSec = 10;
    // Tutorial state
    tutorialStep = 0;
    // Scanner & Probe state (in galaxy kly coordinates)
    cursorKlyX = 26;
    cursorKlyY = 0;
    probeKlyX = 26;
    probeKlyY = 0;
    lastSample = sampleSector(26, 0);
    // Phaser display objects
    bgStarGraphics;
    galaxyImage;
    ghzRingImage;
    overlayGraphics;
    fxGraphics;
    probeSprite;
    systemSprites = /* @__PURE__ */ new Map();
    remnantSprites = /* @__PURE__ */ new Map();
    nurserySprites = /* @__PURE__ */ new Map();
    rogueSprites = /* @__PURE__ */ new Map();
    ambientStars = [];
    pulseRings = [];
    floatingLabels = [];
    klyLabels = [];
    cursors;
    wasd;
    keySpace;
    keyR;
    keyM;
    pointerDownPos = null;
    unsubscribeAutoSave = null;
    onResizeBound;
    constructor() {
      super({ key: "GalaxyScene" });
    }
    bindUI(ui) {
      this.ui = ui;
    }
    preload() {
      this.load.image("milky_way_bg", "assets/backgrounds/milky_way_bg.png");
      this.load.image("habitable_world", "assets/sprites/habitable_world.png");
      this.load.image("rogue_exoplanet", "assets/sprites/rogue_exoplanet.png");
      this.load.image("stellar_nursery", "assets/sprites/stellar_nursery.png");
      this.load.image("supernova_remnant", "assets/sprites/supernova_remnant.png");
      this.load.image("research_probe", "assets/sprites/research_probe.png");
    }
    init() {
      this.screenState = "title";
      this.paused = false;
      this.modalPaused = false;
      this.simTime = 0;
      this.rogues = [];
      this.plotDots = [];
      this.pulseRings = [];
      this.floatingLabels = [];
      this.systemSprites.clear();
      this.remnantSprites.clear();
      this.nurserySprites.clear();
      this.rogueSprites.clear();
      this.klyLabels = [];
      this.burst.active = false;
      this.burstCooldownSec = 18;
      this.rogueCooldownSec = 10;
      this.tutorialStep = 0;
      this.cursorKlyX = 24;
      this.cursorKlyY = -6;
      this.probeKlyX = 24;
      this.probeKlyY = -6;
    }
    create() {
      const catalog = generateGalaxyCatalog();
      this.systems = catalog.systems;
      this.remnants = catalog.remnants;
      this.nurseries = catalog.nurseries;
      this.ambientStars = [];
      for (let i = 0; i < 110; i++) {
        this.ambientStars.push({
          nx: Math.random(),
          ny: Math.random(),
          size: 0.8 + Math.random() * 1.8,
          phase: Math.random() * Math.PI * 2,
          speed: 0.7 + Math.random() * 1.8,
          tint: i % 5 === 0 ? 9684477 : i % 7 === 0 ? 16639626 : 16317180
        });
      }
      if (!this.textures.exists("ghz_ring_tex")) {
        const tex = this.textures.createCanvas("ghz_ring_tex", 512, 512);
        if (tex) {
          const ctx = tex.getContext();
          const half = 256;
          const innerNorm = GHZ_INNER_KLY / MAX_GALAXY_KLY;
          const outerNorm = GHZ_OUTER_KLY / MAX_GALAXY_KLY;
          const midNorm = (innerNorm + outerNorm) * 0.5;
          const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
          grad.addColorStop(0, "rgba(16, 185, 129, 0)");
          grad.addColorStop(Math.max(0, innerNorm - 0.04), "rgba(16, 185, 129, 0)");
          grad.addColorStop(innerNorm, "rgba(16, 185, 129, 0.25)");
          grad.addColorStop(midNorm, "rgba(52, 211, 153, 0.55)");
          grad.addColorStop(outerNorm, "rgba(16, 185, 129, 0.25)");
          grad.addColorStop(Math.min(1, outerNorm + 0.05), "rgba(16, 185, 129, 0)");
          grad.addColorStop(1, "rgba(16, 185, 129, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 512, 512);
          tex.refresh();
        }
      }
      this.bgStarGraphics = this.add.graphics().setDepth(0);
      this.galaxyImage = this.add.image(0, 0, "milky_way_bg").setDepth(2).setAlpha(0.95).setBlendMode(import_phaser.default.BlendModes.SCREEN);
      this.ghzRingImage = this.add.image(0, 0, "ghz_ring_tex").setDepth(3).setBlendMode(import_phaser.default.BlendModes.ADD).setAlpha(0.45);
      this.overlayGraphics = this.add.graphics().setDepth(4);
      for (const sn of this.remnants) {
        const sp = this.add.image(0, 0, "supernova_remnant").setDepth(6).setAlpha(0.86);
        this.remnantSprites.set(sn.id, sp);
      }
      for (const nur of this.nurseries) {
        const sp = this.add.image(0, 0, "stellar_nursery").setDepth(6).setAlpha(0.76);
        this.nurserySprites.set(nur.id, sp);
      }
      for (const sys of this.systems) {
        const sp = this.add.image(0, 0, "habitable_world").setDepth(7).setVisible(false);
        this.systemSprites.set(sys.id, sp);
      }
      const labelStyle = {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#94a3b8"
      };
      for (const r of [10, 20, 30, 40]) {
        const t = this.add.text(0, 0, `${r} kly`, labelStyle).setOrigin(0.5, 0).setDepth(5).setAlpha(0.68);
        this.klyLabels.push(t);
      }
      this.fxGraphics = this.add.graphics().setDepth(9);
      this.probeSprite = this.add.image(0, 0, "research_probe").setDepth(10);
      this.bindInput();
      this.layoutGalaxy(this.scale.width, this.scale.height);
      this.onResizeBound = (gameSize) => {
        this.layoutGalaxy(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
        if (this.unsubscribeAutoSave) {
          this.unsubscribeAutoSave();
          this.unsubscribeAutoSave = null;
        }
      });
      loadSurveySave().then(({ data, hasExistingProgress }) => {
        this.save = data;
        this.ui.setResumeAvailable(hasExistingProgress);
        this.ui.updateHud(this.save);
      });
      this.ui.removeAllListeners();
      this.ui.on("startMission", (resume) => this.startMission(resume));
      this.ui.on("skipTutorial", () => this.completeTutorial());
      this.ui.on("recalibrateBurst", () => this.recalibrateBurst());
      this.ui.on("buyUpgrade", (id) => this.purchaseUpgrade(id));
      this.ui.on("modalStateChanged", (open) => {
        this.modalPaused = open;
      });
      gameAudio.preload();
      this.lastSample = sampleSector(26, 0, this.remnants);
      this.ui.updateTelemetry(this.lastSample, this.plotDots, false);
    }
    bindInput() {
      this.input.on("pointermove", (pointer) => {
        if (this.screenState !== "playing" || this.modalPaused) return;
        this.updateCursorFromScreen(pointer.x, pointer.y);
      });
      this.input.on("pointerdown", (pointer) => {
        if (this.screenState !== "playing" || this.modalPaused) return;
        gameAudio.unlockAndStartBgm();
        this.pointerDownPos = { x: pointer.x, y: pointer.y };
        this.updateCursorFromScreen(pointer.x, pointer.y);
      });
      this.input.on("pointerup", (pointer) => {
        if (this.screenState !== "playing" || this.modalPaused) return;
        this.updateCursorFromScreen(pointer.x, pointer.y);
        if (this.pointerDownPos) {
          const dist = Math.hypot(pointer.x - this.pointerDownPos.x, pointer.y - this.pointerDownPos.y);
          if (dist < 42) {
            this.performScanAt(this.cursorKlyX, this.cursorKlyY);
          }
        }
        this.pointerDownPos = null;
      });
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = {
          W: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          A: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          S: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          D: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D)
        };
        this.keySpace = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE);
        this.keyR = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.R);
        this.keyM = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.M);
        this.keySpace.on("down", () => {
          if (this.screenState === "playing" && !this.modalPaused) {
            this.performScanAt(this.cursorKlyX, this.cursorKlyY);
          }
        });
        this.keyR.on("down", () => {
          if (this.screenState === "playing" && this.burst.active && !this.modalPaused) {
            this.recalibrateBurst();
          }
        });
        this.keyM.on("down", () => {
          gameAudio.toggleMute();
          this.ui.syncMuteButton();
        });
      }
    }
    startMission(resume = false) {
      if (!resume) {
        this.save = createDefaultSave();
        for (const s of this.systems) s.charted = false;
        for (const n of this.nurseries) n.scanned = false;
        this.plotDots = [];
        for (const sp of this.systemSprites.values()) sp.setVisible(false);
      }
      this.screenState = "playing";
      this.tutorialStep = this.save.tutorialDone ? TUTORIAL_STEPS.length : 0;
      this.ui.showGameplay();
      this.ui.updateHud(this.save);
      this.ui.updateTutorial(this.tutorialStep, this.save.tutorialDone);
      if (!this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave = attachSurveyAutoSave(() => this.save);
      }
      this.cursorKlyX = 24;
      this.cursorKlyY = -6;
      this.probeKlyX = 24;
      this.probeKlyY = -6;
      this.refreshTelemetry();
    }
    completeTutorial() {
      this.save.tutorialDone = true;
      this.tutorialStep = TUTORIAL_STEPS.length;
      this.ui.updateTutorial(this.tutorialStep, true);
      persistSurveySave(this.save);
    }
    layoutGalaxy(width, height) {
      const isPortraitPhone = width <= 640 && height > width;
      const isLandscapePhone = height <= 460;
      if (isPortraitPhone) {
        const usableH = Math.max(220, height - 300);
        this.cx = width * 0.5;
        this.cy = 104 + usableH * 0.48;
        this.galaxyRadiusPx = Math.min(width * 0.44, usableH * 0.48);
      } else if (isLandscapePhone) {
        const usableW = Math.max(260, width - 256);
        this.cx = usableW * 0.5;
        this.cy = height * 0.54;
        this.galaxyRadiusPx = Math.min(usableW * 0.44, (height - 76) * 0.46);
      } else {
        const narrowDesktop = width < 1050;
        this.cx = narrowDesktop ? width * 0.42 : width * 0.46;
        this.cy = height * 0.52;
        this.galaxyRadiusPx = Math.min(width * 0.36, (height - 96) * 0.46);
      }
      this.galaxyRadiusPx = Math.max(120, this.galaxyRadiusPx);
      const bgDiameter = this.galaxyRadiusPx * 2.15;
      this.galaxyImage.setPosition(this.cx, this.cy).setDisplaySize(bgDiameter, bgDiameter);
      this.ghzRingImage.setPosition(this.cx, this.cy).setDisplaySize(this.galaxyRadiusPx * 2, this.galaxyRadiusPx * 2);
      const labelRadii = [10, 20, 30, 40];
      labelRadii.forEach((r, idx) => {
        const lbl = this.klyLabels[idx];
        if (!lbl) return;
        const px = this.cx + r / MAX_GALAXY_KLY * this.galaxyRadiusPx;
        lbl.setPosition(px, this.cy + 5);
      });
      this.syncStaticSpritePositions();
    }
    klyToScreen(klyX, klyY) {
      const scale = this.galaxyRadiusPx / MAX_GALAXY_KLY;
      return {
        x: this.cx + klyX * scale,
        y: this.cy + klyY * scale
      };
    }
    screenToKly(sx, sy) {
      const scale = this.galaxyRadiusPx / MAX_GALAXY_KLY;
      let kx = (sx - this.cx) / scale;
      let ky = (sy - this.cy) / scale;
      const r = Math.hypot(kx, ky);
      if (r > MAX_GALAXY_KLY) {
        kx = kx / r * MAX_GALAXY_KLY;
        ky = ky / r * MAX_GALAXY_KLY;
      }
      return { x: kx, y: ky };
    }
    syncStaticSpritePositions() {
      const baseUnit = Math.max(22, this.galaxyRadiusPx * 0.095);
      for (const sn of this.remnants) {
        const sp = this.remnantSprites.get(sn.id);
        if (!sp) continue;
        const pos = this.klyToScreen(Math.cos(sn.angleRad) * sn.radiusKly, Math.sin(sn.angleRad) * sn.radiusKly);
        sp.setPosition(pos.x, pos.y).setDisplaySize(baseUnit * 1.05, baseUnit * 1.05);
      }
      for (const nur of this.nurseries) {
        const sp = this.nurserySprites.get(nur.id);
        if (!sp) continue;
        const pos = this.klyToScreen(Math.cos(nur.angleRad) * nur.radiusKly, Math.sin(nur.angleRad) * nur.radiusKly);
        sp.setPosition(pos.x, pos.y).setDisplaySize(baseUnit * 1.15, baseUnit * 1.15);
      }
      for (const sys of this.systems) {
        const sp = this.systemSprites.get(sys.id);
        if (!sp) continue;
        const pos = this.klyToScreen(Math.cos(sys.angleRad) * sys.radiusKly, Math.sin(sys.angleRad) * sys.radiusKly);
        const size = sys.isSol ? baseUnit * 1.08 : baseUnit * 0.88;
        sp.setPosition(pos.x, pos.y).setDisplaySize(size, size);
      }
      const probeSize = Math.max(28, this.galaxyRadiusPx * 0.13);
      this.probeSprite.setDisplaySize(probeSize, probeSize);
    }
    updateCursorFromScreen(sx, sy) {
      const kly = this.screenToKly(sx, sy);
      this.cursorKlyX = kly.x;
      this.cursorKlyY = kly.y;
      this.refreshTelemetry();
    }
    refreshTelemetry() {
      const r = Math.hypot(this.cursorKlyX, this.cursorKlyY);
      const angle = Math.atan2(this.cursorKlyY, this.cursorKlyX);
      this.lastSample = sampleSector(r, angle, this.remnants);
      const scrambled = this.isPointScrambled(this.cursorKlyX, this.cursorKlyY);
      this.ui.updateTelemetry(this.lastSample, this.plotDots, scrambled);
    }
    isPointScrambled(kx, ky) {
      if (!this.burst.active) return false;
      return Math.hypot(kx - this.burst.xNorm, ky - this.burst.yNorm) <= this.burst.radiusKly;
    }
    getScanRadiusKly() {
      return 4.6 + this.save.upgrades.wide_mirror * 1.5;
    }
    getRpMultiplier() {
      return 1 + this.save.upgrades.spectrograph * 0.3;
    }
    scanAtKly(radiusKly, angleRad = 0) {
      const kx = Math.cos(angleRad) * radiusKly;
      const ky = Math.sin(angleRad) * radiusKly;
      this.cursorKlyX = kx;
      this.cursorKlyY = ky;
      this.probeKlyX = kx;
      this.probeKlyY = ky;
      this.performScanAt(kx, ky);
    }
    performScanAt(kx, ky) {
      const radiusKly = Math.hypot(kx, ky);
      const angleRad = Math.atan2(ky, kx);
      const sample = sampleSector(radiusKly, angleRad, this.remnants);
      this.lastSample = sample;
      if (this.isPointScrambled(kx, ky)) {
        gameAudio.playHazardAlert();
        this.spawnPulse(kx, ky, 16007006, this.galaxyRadiusPx * 0.14, 0.55);
        this.ui.showToast("Readings scrambled by Cosmic Ray Burst! Tap Recalibrate Shield.", "coral");
        return;
      }
      const scanRangeKly = this.getScanRadiusKly();
      const scanPx = scanRangeKly / MAX_GALAXY_KLY * this.galaxyRadiusPx;
      const rpMult = this.getRpMultiplier();
      gameAudio.playScanPing();
      this.spawnPulse(kx, ky, 3718648, scanPx * 1.35, 0.65);
      this.save.totalSectorsCharted += 1;
      this.plotDots.push({
        radiusKly: sample.radiusKly,
        metallicityDex: sample.metallicityDex,
        radiationPct: sample.radiationPct,
        zone: sample.zone
      });
      if (this.plotDots.length > 48) {
        this.plotDots.shift();
      }
      let foundSpecial = false;
      for (const rogue of this.rogues) {
        if (rogue.scanned) continue;
        if (Math.hypot(rogue.xNorm - kx, rogue.yNorm - ky) <= scanRangeKly + 2.2) {
          rogue.scanned = true;
          foundSpecial = true;
          this.save.roguesScanned += 1;
          const reward = Math.round(45 * rpMult);
          this.addRp(reward);
          gameAudio.playRogueCatch();
          this.spawnPulse(rogue.xNorm, rogue.yNorm, 12616956, scanPx * 1.9, 0.95);
          this.spawnFloatingLabel(rogue.xNorm, rogue.yNorm, `${rogue.name} +${reward} RP`, "#e9d5ff");
          this.ui.showToast(`Tracked Rogue Exoplanet ${rogue.name}! +${reward} RP`, "violet");
          this.triggerConceptOnce("rogue_exoplanet");
        }
      }
      for (const nur of this.nurseries) {
        if (nur.scanned) continue;
        const nx = Math.cos(nur.angleRad) * nur.radiusKly;
        const ny = Math.sin(nur.angleRad) * nur.radiusKly;
        if (Math.hypot(nx - kx, ny - ky) <= scanRangeKly + 1.8) {
          nur.scanned = true;
          foundSpecial = true;
          this.save.nurseriesScanned += 1;
          const reward = Math.round(35 * rpMult);
          this.addRp(reward);
          gameAudio.playNurseryDiscover();
          this.spawnPulse(nx, ny, 16020150, scanPx * 1.8, 0.95);
          this.spawnFloatingLabel(nx, ny, `${nur.name} (${nur.starCount} newborn stars) +${reward} RP`, "#fbcfe8");
          this.ui.showToast(`Stellar Nursery scanned: ${nur.name}! +${reward} RP`, "violet");
          this.triggerConceptOnce("stellar_nursery");
        }
      }
      let chartedHabitableHere = false;
      for (const sys of this.systems) {
        if (sys.charted) continue;
        const sx = Math.cos(sys.angleRad) * sys.radiusKly;
        const sy = Math.sin(sys.angleRad) * sys.radiusKly;
        if (Math.hypot(sx - kx, sy - ky) <= scanRangeKly) {
          sys.charted = true;
          foundSpecial = true;
          if (sys.zone === "habitable") {
            chartedHabitableHere = true;
            this.save.habitableCharted += 1;
            if (sys.isSol) {
              this.save.solFound = true;
            }
            const sp = this.systemSprites.get(sys.id);
            if (sp) {
              sp.setVisible(true).setScale(0.05);
              const targetSize = (sys.isSol ? 1.08 : 0.88) * Math.max(22, this.galaxyRadiusPx * 0.095);
              this.tweens.add({
                targets: sp,
                displayWidth: targetSize,
                displayHeight: targetSize,
                duration: 420,
                ease: "Back.easeOut"
              });
            }
            const reward = Math.round((sys.isSol ? 50 : 30) * rpMult);
            this.addRp(reward);
            this.spawnPulse(sx, sy, 3462041, scanPx * 2.2, 1.15, 3.2);
            this.spawnPulse(sx, sy, 7268279, scanPx * 1.4, 0.85, 2);
            this.spawnFloatingLabel(sx, sy, `${sys.name} +${reward} RP`, "#6ee7b7");
            this.ui.showToast(
              sys.isSol ? `Home Found! Sol (Our Sun & Earth) at 26.0 kly! +${reward} RP` : `Habitable World Charted: ${sys.name}! +${reward} RP`,
              "emerald"
            );
          } else {
            const reward = Math.round(10 * rpMult);
            this.addRp(reward);
            const color = sys.zone === "core_sterilized" ? 16478597 : 3718648;
            this.spawnPulse(sx, sy, color, scanPx * 1.2, 0.65);
            this.spawnFloatingLabel(sx, sy, `${sys.name} +${reward} RP`, sys.zone === "core_sterilized" ? "#fda4af" : "#7dd3fc");
          }
        }
      }
      if (chartedHabitableHere) {
        gameAudio.playHabitableChime();
        this.triggerConceptOnce("ghz_overview");
        if (navigator.vibrate) navigator.vibrate(15);
      } else if (!foundSpecial) {
        if (sample.zone === "habitable") {
          const reward = Math.round(12 * rpMult);
          this.addRp(reward);
          gameAudio.playHabitableChime();
          this.spawnPulse(kx, ky, 3462041, scanPx * 1.75, 1, 2.6);
          this.spawnFloatingLabel(kx, ky, `Habitable Corridor +${reward} RP`, "#6ee7b7");
          this.triggerConceptOnce("ghz_overview");
        } else if (sample.zone === "core_sterilized") {
          const reward = Math.round(6 * rpMult);
          this.addRp(reward);
          gameAudio.playHazardAlert();
          this.spawnPulse(kx, ky, 16478597, scanPx * 1.25, 0.7);
          this.spawnFloatingLabel(kx, ky, `High Radiation (${sample.radiationPct}%) +${reward} RP`, "#fda4af");
          this.triggerConceptOnce("supernova_radiation");
        } else {
          const reward = Math.round(6 * rpMult);
          this.addRp(reward);
          gameAudio.playHazardAlert();
          this.spawnPulse(kx, ky, 3718648, scanPx * 1.25, 0.7);
          this.spawnFloatingLabel(kx, ky, `Low Metals (${sample.metallicityDex.toFixed(2)}) +${reward} RP`, "#7dd3fc");
          this.triggerConceptOnce("metallicity");
        }
      } else {
        if (sample.zone === "core_sterilized") this.triggerConceptOnce("supernova_radiation");
        if (sample.zone === "rim_metal_poor") this.triggerConceptOnce("metallicity");
      }
      if (this.save.rp >= 50) {
        this.triggerConceptOnce("telescope_upgrades");
      }
      this.advanceTutorialIfMatched(sample.zone);
      this.checkBounties();
      this.ui.updateHud(this.save);
      this.refreshTelemetry();
      persistSurveySave(this.save);
    }
    advanceTutorialIfMatched(zone) {
      if (this.save.tutorialDone) return;
      const step = TUTORIAL_STEPS[this.tutorialStep];
      if (!step) return;
      if (step.targetZone === "any" || step.targetZone === zone) {
        this.tutorialStep += 1;
        if (this.tutorialStep >= TUTORIAL_STEPS.length - 1) {
          this.ui.updateTutorial(this.tutorialStep, false);
          this.time.delayedCall(4200, () => {
            this.completeTutorial();
          });
        } else {
          this.ui.updateTutorial(this.tutorialStep, false);
        }
      }
    }
    triggerConceptOnce(id) {
      if (this.save.seenConcepts.includes(id)) return;
      this.save.seenConcepts.push(id);
      this.ui.queueConcept(id);
    }
    addRp(amount) {
      this.save.rp += amount;
      this.save.totalRpEarned += amount;
    }
    checkBounties() {
      const bounty = BOUNTIES[this.save.activeBountyIndex];
      if (!bounty) return;
      let current = 0;
      switch (bounty.metric) {
        case "habitable_charted":
          current = this.save.habitableCharted;
          break;
        case "nurseries_scanned":
          current = this.save.nurseriesScanned;
          break;
        case "rogues_scanned":
          current = this.save.roguesScanned;
          break;
        case "bursts_recalibrated":
          current = this.save.burstsRecalibrated;
          break;
        case "sol_found":
          current = this.save.solFound ? 1 : 0;
          break;
        case "total_sectors":
          current = this.save.totalSectorsCharted;
          break;
      }
      if (current >= bounty.target) {
        this.addRp(bounty.rewardRp);
        if (!this.save.earnedBadges.includes(bounty.badgeId)) {
          this.save.earnedBadges.push(bounty.badgeId);
        }
        this.save.activeBountyIndex += 1;
        gameAudio.playBadgeFanfare();
        this.ui.showToast(`Bounty Complete: ${bounty.title}! +${bounty.rewardRp} RP & New Badge!`, "gold");
      }
    }
    purchaseUpgrade(id) {
      const def = UPGRADES.find((u) => u.id === id);
      if (!def) return;
      const lvl = this.save.upgrades[id];
      if (lvl >= def.maxLevel) return;
      const cost = getUpgradeCost(def, lvl);
      if (this.save.rp < cost) return;
      this.save.rp -= cost;
      this.save.upgrades[id] = lvl + 1;
      gameAudio.playUpgradeChime();
      this.ui.showToast(`Upgraded ${def.name} to Lv ${lvl + 1}!`, "gold");
      this.ui.updateHud(this.save);
      persistSurveySave(this.save);
    }
    triggerCosmicBurst() {
      const angle = Math.random() * Math.PI * 2;
      const dist = 16 + Math.random() * 16;
      const duration = Math.max(6, 13 - this.save.upgrades.rad_shield * 2.2);
      this.burst = {
        active: true,
        xNorm: Math.cos(angle) * dist,
        yNorm: Math.sin(angle) * dist,
        radiusKly: 18,
        remainingSec: duration,
        durationSec: duration
      };
      gameAudio.playCosmicBurst();
      this.ui.updateCosmicBurst(true, duration);
      this.triggerConceptOnce("cosmic_ray_burst");
      this.refreshTelemetry();
    }
    recalibrateBurst() {
      if (!this.burst.active) return;
      this.burst.active = false;
      this.burst.remainingSec = 0;
      this.burstCooldownSec = 26 + Math.random() * 14;
      this.save.burstsRecalibrated += 1;
      const bonus = Math.round((25 + this.save.upgrades.rad_shield * 12) * this.getRpMultiplier());
      this.addRp(bonus);
      gameAudio.playUpgradeChime();
      this.spawnPulse(this.burst.xNorm, this.burst.yNorm, 3462041, this.galaxyRadiusPx * 0.35, 0.9);
      this.ui.updateCosmicBurst(false, 0);
      this.ui.showToast(`Shield Recalibrated! Cosmic static cleared (+${bonus} RP)`, "emerald");
      this.checkBounties();
      this.ui.updateHud(this.save);
      this.refreshTelemetry();
      persistSurveySave(this.save);
    }
    spawnRogueExoplanet() {
      if (this.rogues.length >= 2) return;
      const edgeAngle = Math.random() * Math.PI * 2;
      const startX = Math.cos(edgeAngle) * 46;
      const startY = Math.sin(edgeAngle) * 46;
      const targetAngle = edgeAngle + Math.PI + (Math.random() - 0.5) * 0.7;
      const speed = 2.6 + Math.random() * 1.1;
      const id = `rogue-${Date.now()}-${Math.floor(Math.random() * 999)}`;
      const names = ["Nomad-7", "Vespera", "Drift-9", "Cinder", "Oort-X", "Borealis"];
      const name = names[Math.floor(Math.random() * names.length)];
      const rogue = {
        id,
        name,
        xNorm: startX,
        yNorm: startY,
        vxNorm: Math.cos(targetAngle) * speed,
        vyNorm: Math.sin(targetAngle) * speed,
        scanned: false,
        ageSec: 0,
        maxAgeSec: 28
      };
      this.rogues.push(rogue);
      const sp = this.add.image(0, 0, "rogue_exoplanet").setDepth(8);
      const size = Math.max(22, this.galaxyRadiusPx * 0.09);
      sp.setDisplaySize(size, size);
      this.rogueSprites.set(id, sp);
      this.ui.showToast(`Rogue Exoplanet (${name}) drifting through the disk!`, "violet");
    }
    spawnPulse(xNorm, yNorm, color, maxRadiusPx, duration, lineWidth = 2.2) {
      this.pulseRings.push({ xNorm, yNorm, age: 0, duration, maxRadiusPx, color, lineWidth });
    }
    spawnFloatingLabel(xNorm, yNorm, message, color) {
      const pos = this.klyToScreen(xNorm, yNorm);
      const text = this.add.text(pos.x, pos.y - 16, message, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color,
        stroke: "#020617",
        strokeThickness: 4
      }).setOrigin(0.5, 1).setDepth(12);
      this.floatingLabels.push({ text, age: 0, duration: 1.6, startY: pos.y - 16 });
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      if (this.paused) return;
      this.simTime += dt;
      for (const sn of this.remnants) {
        const sp = this.remnantSprites.get(sn.id);
        if (sp) sp.rotation += dt * 0.25;
      }
      for (let i = 0; i < this.nurseries.length; i++) {
        const nur = this.nurseries[i];
        const sp = this.nurserySprites.get(nur.id);
        if (sp) {
          sp.rotation -= dt * 0.08;
          const pulse = 0.72 + 0.16 * Math.sin(this.simTime * 2 + i);
          sp.setAlpha(nur.scanned ? 0.95 : pulse);
        }
      }
      if (this.screenState === "playing" && !this.modalPaused) {
        let mx = 0;
        let my = 0;
        if (this.cursors?.left.isDown || this.wasd?.A.isDown) mx -= 1;
        if (this.cursors?.right.isDown || this.wasd?.D.isDown) mx += 1;
        if (this.cursors?.up.isDown || this.wasd?.W.isDown) my -= 1;
        if (this.cursors?.down.isDown || this.wasd?.S.isDown) my += 1;
        const gamepads = navigator.getGamepads?.() ?? [];
        const pad = gamepads[0];
        if (pad) {
          if (Math.abs(pad.axes[0] ?? 0) > 0.2) mx += pad.axes[0];
          if (Math.abs(pad.axes[1] ?? 0) > 0.2) my += pad.axes[1];
        }
        if (mx !== 0 || my !== 0) {
          const len = Math.hypot(mx, my);
          const speedKly = 24;
          this.cursorKlyX += mx / len * speedKly * dt;
          this.cursorKlyY += my / len * speedKly * dt;
          const r = Math.hypot(this.cursorKlyX, this.cursorKlyY);
          if (r > MAX_GALAXY_KLY) {
            this.cursorKlyX = this.cursorKlyX / r * MAX_GALAXY_KLY;
            this.cursorKlyY = this.cursorKlyY / r * MAX_GALAXY_KLY;
          }
          this.refreshTelemetry();
        }
      }
      const lerp = 1 - Math.exp(-dt * 10);
      this.probeKlyX += (this.cursorKlyX - this.probeKlyX) * lerp;
      this.probeKlyY += (this.cursorKlyY - this.probeKlyY) * lerp;
      const probeScreen = this.klyToScreen(this.probeKlyX, this.probeKlyY);
      this.probeSprite.setPosition(probeScreen.x, probeScreen.y);
      this.probeSprite.setVisible(this.screenState === "playing");
      this.probeSprite.rotation = Math.sin(this.simTime * 1.4) * 0.14;
      if (this.screenState === "playing" && !this.modalPaused && (this.save.tutorialDone || this.save.totalSectorsCharted >= 3)) {
        if (this.burst.active) {
          this.burst.remainingSec -= dt;
          if (this.burst.remainingSec <= 0) {
            this.burst.active = false;
            this.burstCooldownSec = 24 + Math.random() * 14;
            this.ui.updateCosmicBurst(false, 0);
            this.refreshTelemetry();
          } else {
            this.ui.updateCosmicBurst(true, this.burst.remainingSec);
          }
        } else {
          this.burstCooldownSec -= dt;
          if (this.burstCooldownSec <= 0) {
            this.triggerCosmicBurst();
          }
        }
        this.rogueCooldownSec -= dt;
        if (this.rogueCooldownSec <= 0) {
          this.spawnRogueExoplanet();
          this.rogueCooldownSec = 22 + Math.random() * 14;
        }
      }
      for (let i = this.rogues.length - 1; i >= 0; i--) {
        const rogue = this.rogues[i];
        rogue.ageSec += dt;
        rogue.xNorm += rogue.vxNorm * dt;
        rogue.yNorm += rogue.vyNorm * dt;
        const sp = this.rogueSprites.get(rogue.id);
        if (sp) {
          const pos = this.klyToScreen(rogue.xNorm, rogue.yNorm);
          sp.setPosition(pos.x, pos.y);
          sp.rotation += dt * 0.6;
          sp.setAlpha(rogue.scanned ? 0.45 : 0.96);
        }
        if (rogue.ageSec >= rogue.maxAgeSec || Math.hypot(rogue.xNorm, rogue.yNorm) > 54) {
          sp?.destroy();
          this.rogueSprites.delete(rogue.id);
          this.rogues.splice(i, 1);
        }
      }
      for (let i = this.pulseRings.length - 1; i >= 0; i--) {
        const p = this.pulseRings[i];
        p.age += dt;
        if (p.age >= p.duration) {
          this.pulseRings.splice(i, 1);
        }
      }
      for (let i = this.floatingLabels.length - 1; i >= 0; i--) {
        const fl = this.floatingLabels[i];
        fl.age += dt;
        const t = fl.age / fl.duration;
        fl.text.setY(fl.startY - t * 28);
        fl.text.setAlpha(Math.max(0, 1 - t * t));
        if (fl.age >= fl.duration) {
          fl.text.destroy();
          this.floatingLabels.splice(i, 1);
        }
      }
      this.drawFrameGraphics();
    }
    drawFrameGraphics() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.bgStarGraphics.clear();
      for (const s of this.ambientStars) {
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(this.simTime * s.speed + s.phase));
        this.bgStarGraphics.fillStyle(s.tint, alpha);
        this.bgStarGraphics.fillCircle(s.nx * w, s.ny * h, s.size);
      }
      this.overlayGraphics.clear();
      const ghzBaseAlpha = this.screenState === "title" ? 0.52 : 0.34 + Math.min(0.42, this.save.habitableCharted * 0.055);
      const ghzPulse = ghzBaseAlpha + 0.08 * Math.sin(this.simTime * 1.6);
      this.ghzRingImage.setAlpha(ghzPulse);
      const innerR = GHZ_INNER_KLY / MAX_GALAXY_KLY * this.galaxyRadiusPx;
      const outerR = GHZ_OUTER_KLY / MAX_GALAXY_KLY * this.galaxyRadiusPx;
      this.overlayGraphics.lineStyle(1.4, 3462041, Math.min(0.75, ghzPulse * 0.85));
      this.overlayGraphics.strokeCircle(this.cx, this.cy, innerR);
      this.overlayGraphics.strokeCircle(this.cx, this.cy, outerR);
      this.overlayGraphics.lineStyle(1, 9741240, 0.18);
      for (const r of [10, 20, 30, 40, 50]) {
        this.overlayGraphics.strokeCircle(this.cx, this.cy, r / MAX_GALAXY_KLY * this.galaxyRadiusPx);
      }
      this.overlayGraphics.lineStyle(1, 9741240, 0.11);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        this.overlayGraphics.beginPath();
        this.overlayGraphics.moveTo(this.cx, this.cy);
        this.overlayGraphics.lineTo(
          this.cx + Math.cos(a) * this.galaxyRadiusPx,
          this.cy + Math.sin(a) * this.galaxyRadiusPx
        );
        this.overlayGraphics.strokePath();
      }
      for (const sys of this.systems) {
        const pos = this.klyToScreen(Math.cos(sys.angleRad) * sys.radiusKly, Math.sin(sys.angleRad) * sys.radiusKly);
        if (!sys.charted) {
          const twinkle = 0.55 + 0.35 * Math.sin(this.simTime * 2.5 + sys.angleRad * 4);
          if (sys.isSol) {
            this.overlayGraphics.fillStyle(16707722, twinkle);
            this.overlayGraphics.fillCircle(pos.x, pos.y, 4.2);
            this.overlayGraphics.lineStyle(1.2, 3462041, twinkle * 0.8);
            this.overlayGraphics.strokeCircle(pos.x, pos.y, 8 + Math.sin(this.simTime * 3) * 2);
          } else {
            this.overlayGraphics.fillStyle(14870768, twinkle * 0.85);
            this.overlayGraphics.fillCircle(pos.x, pos.y, 2.7);
          }
        } else if (sys.zone !== "habitable") {
          const color = sys.zone === "core_sterilized" ? 16478597 : 3718648;
          this.overlayGraphics.fillStyle(color, 0.9);
          this.overlayGraphics.fillCircle(pos.x, pos.y, 4);
          this.overlayGraphics.lineStyle(1.2, color, 0.55);
          this.overlayGraphics.strokeCircle(pos.x, pos.y, 7.5);
        } else {
          this.overlayGraphics.lineStyle(1.5, 3462041, 0.65);
          this.overlayGraphics.strokeCircle(pos.x, pos.y, Math.max(13, this.galaxyRadiusPx * 0.055));
        }
      }
      const hasInterferometer = this.save.upgrades.interferometer > 0;
      for (const nur of this.nurseries) {
        if (nur.scanned) continue;
        const pos = this.klyToScreen(Math.cos(nur.angleRad) * nur.radiusKly, Math.sin(nur.angleRad) * nur.radiusKly);
        const ringAlpha = hasInterferometer ? 0.65 : 0.25;
        this.overlayGraphics.lineStyle(1.3, 16020150, ringAlpha);
        this.overlayGraphics.strokeCircle(pos.x, pos.y, 15 + Math.sin(this.simTime * 2.5) * 3);
      }
      this.fxGraphics.clear();
      for (const rogue of this.rogues) {
        const pos = this.klyToScreen(rogue.xNorm, rogue.yNorm);
        const tail = this.klyToScreen(rogue.xNorm - rogue.vxNorm * 1.4, rogue.yNorm - rogue.vyNorm * 1.4);
        this.fxGraphics.lineStyle(2, 12616956, 0.55);
        this.fxGraphics.beginPath();
        this.fxGraphics.moveTo(tail.x, tail.y);
        this.fxGraphics.lineTo(pos.x, pos.y);
        this.fxGraphics.strokePath();
        if (!rogue.scanned) {
          this.fxGraphics.lineStyle(1.5, 15235577, hasInterferometer ? 0.9 : 0.65);
          this.fxGraphics.strokeCircle(pos.x, pos.y, 16 + Math.sin(this.simTime * 5) * 3);
        }
      }
      if (this.burst.active) {
        const bPos = this.klyToScreen(this.burst.xNorm, this.burst.yNorm);
        const bRadPx = this.burst.radiusKly / MAX_GALAXY_KLY * this.galaxyRadiusPx;
        const pulse = 0.16 + 0.08 * Math.sin(this.simTime * 8);
        this.fxGraphics.fillStyle(16007006, pulse);
        this.fxGraphics.fillCircle(bPos.x, bPos.y, bRadPx);
        this.fxGraphics.lineStyle(2, 16478597, 0.72);
        this.fxGraphics.strokeCircle(bPos.x, bPos.y, bRadPx);
      }
      for (const p of this.pulseRings) {
        const t = p.age / p.duration;
        const pos = this.klyToScreen(p.xNorm, p.yNorm);
        const r = 8 + t * p.maxRadiusPx;
        this.fxGraphics.lineStyle(p.lineWidth, p.color, Math.max(0, 1 - t));
        this.fxGraphics.strokeCircle(pos.x, pos.y, r);
      }
      if (this.screenState === "playing") {
        const probePos = this.klyToScreen(this.probeKlyX, this.probeKlyY);
        const reticlePx = this.getScanRadiusKly() / MAX_GALAXY_KLY * this.galaxyRadiusPx;
        const scrambled = this.isPointScrambled(this.probeKlyX, this.probeKlyY);
        const reticleColor = scrambled ? 16007006 : this.lastSample.zone === "habitable" ? 3462041 : this.lastSample.zone === "core_sterilized" ? 16478597 : 3718648;
        this.fxGraphics.lineStyle(1.8, reticleColor, 0.75);
        this.fxGraphics.strokeCircle(probePos.x, probePos.y, reticlePx);
        for (let i = 0; i < 4; i++) {
          const a = this.simTime * 0.7 + i * Math.PI / 2;
          const x1 = probePos.x + Math.cos(a) * (reticlePx - 5);
          const y1 = probePos.y + Math.sin(a) * (reticlePx - 5);
          const x2 = probePos.x + Math.cos(a) * (reticlePx + 5);
          const y2 = probePos.y + Math.sin(a) * (reticlePx + 5);
          this.fxGraphics.beginPath();
          this.fxGraphics.moveTo(x1, y1);
          this.fxGraphics.lineTo(x2, y2);
          this.fxGraphics.strokePath();
        }
      }
    }
    getPublicState() {
      return {
        screen: this.screenState,
        score: this.save.totalRpEarned,
        lives: 3,
        player: {
          x: Math.round(this.probeKlyX * 10) / 10,
          y: Math.round(this.probeKlyY * 10) / 10,
          radiusKly: Math.round(Math.hypot(this.probeKlyX, this.probeKlyY) * 10) / 10
        },
        rp: this.save.rp,
        habitableCharted: this.save.habitableCharted,
        tutorialStep: this.tutorialStep,
        tutorialDone: this.save.tutorialDone,
        activeBurst: this.burst.active,
        earnedBadges: this.save.earnedBadges.length
      };
    }
    setPaused(p) {
      this.paused = p;
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/radarPlotter.ts
  var RadarPlotter = class {
    canvas;
    ctx;
    constructor(canvas) {
      this.canvas = canvas;
      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Could not initialize 2D context for RadarPlotter");
      }
      this.ctx = context;
    }
    render(sample, dots, scrambled) {
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      const padL = 24;
      const padR = 10;
      const padT = 16;
      const padB = 18;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#040919";
      ctx.fillRect(0, 0, w, h);
      const ghzX1 = padL + GHZ_INNER_KLY / MAX_GALAXY_KLY * plotW;
      const ghzX2 = padL + GHZ_OUTER_KLY / MAX_GALAXY_KLY * plotW;
      const grad = ctx.createLinearGradient(ghzX1, 0, ghzX2, 0);
      grad.addColorStop(0, "rgba(16, 185, 129, 0.08)");
      grad.addColorStop(0.5, "rgba(52, 211, 153, 0.24)");
      grad.addColorStop(1, "rgba(16, 185, 129, 0.08)");
      ctx.fillStyle = grad;
      ctx.fillRect(ghzX1, padT, ghzX2 - ghzX1, plotH);
      ctx.save();
      ctx.strokeStyle = "rgba(52, 211, 153, 0.45)";
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ghzX1, padT);
      ctx.lineTo(ghzX1, padT + plotH);
      ctx.moveTo(ghzX2, padT);
      ctx.lineTo(ghzX2, padT + plotH);
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
      ctx.lineWidth = 1;
      for (let i = 0; i <= 2; i++) {
        const y = padT + plotH * i / 2;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(padL + plotW, y);
        ctx.stroke();
      }
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 50; i++) {
        const r = i / 50 * MAX_GALAXY_KLY;
        const m = computeMetallicity(r, 0);
        const normM = Math.max(0, Math.min(1, (m + 0.7) / 1.2));
        const x = padL + r / MAX_GALAXY_KLY * plotW;
        const y = padT + (1 - normM) * plotH;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.strokeStyle = "#fb7185";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 50; i++) {
        const r = i / 50 * MAX_GALAXY_KLY;
        const { radiationPct } = computeRadiation(r, 0);
        const normRad = Math.max(0, Math.min(1, radiationPct / 100));
        const x = padL + r / MAX_GALAXY_KLY * plotW;
        const y = padT + (1 - normRad) * plotH;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      for (const d of dots) {
        const x = padL + d.radiusKly / MAX_GALAXY_KLY * plotW;
        const normM = Math.max(0, Math.min(1, (d.metallicityDex + 0.7) / 1.2));
        const y = padT + (1 - normM) * plotH;
        ctx.fillStyle = d.zone === "habitable" ? "#34d399" : d.zone === "core_sterilized" ? "#fb7185" : "#38bdf8";
        ctx.beginPath();
        ctx.arc(x, y, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      const cursorX = padL + sample.radiusKly / MAX_GALAXY_KLY * plotW;
      ctx.strokeStyle = scrambled ? "#f43f5e" : "#ffffff";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cursorX, padT);
      ctx.lineTo(cursorX, padT + plotH);
      ctx.stroke();
      if (!scrambled) {
        const normM = Math.max(0, Math.min(1, (sample.metallicityDex + 0.7) / 1.2));
        const yM = padT + (1 - normM) * plotH;
        const normR = Math.max(0, Math.min(1, sample.radiationPct / 100));
        const yR = padT + (1 - normR) * plotH;
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.arc(cursorX, yM, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fb7185";
        ctx.beginPath();
        ctx.arc(cursorX, yR, 3.6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = "rgba(244, 63, 94, 0.22)";
        for (let i = 0; i < 18; i++) {
          const rx = padL + Math.random() * plotW;
          const ry = padT + Math.random() * plotH;
          ctx.fillRect(rx, ry, 18 + Math.random() * 24, 2);
        }
      }
      ctx.font = "bold 9px SpaceMono, monospace";
      ctx.fillStyle = "#fbbf24";
      ctx.fillText("METALS", padL, 11);
      ctx.fillStyle = "#fb7185";
      ctx.fillText("RAD", padL + 48, 11);
      ctx.fillStyle = "#34d399";
      ctx.fillText("GHZ RING", ghzX1 + 8, 11);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "9px SpaceMono, monospace";
      ctx.fillText("0", padL - 2, h - 5);
      ctx.fillText("25 kly", padL + plotW * 0.44, h - 5);
      ctx.fillText("50", padL + plotW - 12, h - 5);
    }
  };

  // src/uiManager.ts
  var UIManager = class extends eventemitter3_default {
    titleOverlay;
    btnStart;
    btnContinue;
    titleHint;
    hudRoot;
    hudRp;
    hudHabitable;
    hudBountyText;
    hudBountyProgress;
    upgradeDot;
    muteLabel;
    tutorialBanner;
    tutorialStepBadge;
    tutorialTitle;
    tutorialBody;
    burstBanner;
    burstSub;
    btnRecalibrate;
    toastContainer;
    radarBody;
    btnRadarToggle;
    radarZoneBadge;
    telRadius;
    telMetal;
    telRad;
    radarCaption;
    plotter;
    radarCollapsed = false;
    conceptModal;
    conceptEyebrow;
    conceptTitle;
    conceptBody;
    conceptRealWorld;
    conceptQueue = [];
    activeConcept = null;
    drawerModal;
    drawerTitle;
    drawerContent;
    drawerTabButtons;
    activeDrawerTab = "upgrades";
    drawerOpen = false;
    latestSave = null;
    constructor() {
      super();
      this.titleOverlay = document.getElementById("title-overlay");
      this.btnStart = document.getElementById("btn-start");
      this.btnContinue = document.getElementById("btn-continue");
      this.titleHint = document.getElementById("title-controls-hint");
      this.hudRoot = document.getElementById("hud-root");
      this.hudRp = document.getElementById("hud-rp");
      this.hudHabitable = document.getElementById("hud-habitable");
      this.hudBountyText = document.getElementById("hud-bounty-text");
      this.hudBountyProgress = document.getElementById("hud-bounty-progress");
      this.upgradeDot = document.getElementById("upgrade-dot");
      this.muteLabel = document.getElementById("mute-label");
      this.tutorialBanner = document.getElementById("tutorial-banner");
      this.tutorialStepBadge = document.getElementById("tutorial-step-badge");
      this.tutorialTitle = document.getElementById("tutorial-title");
      this.tutorialBody = document.getElementById("tutorial-body");
      this.burstBanner = document.getElementById("burst-banner");
      this.burstSub = document.getElementById("burst-sub");
      this.btnRecalibrate = document.getElementById("btn-recalibrate");
      this.toastContainer = document.getElementById("toast-container");
      this.radarBody = document.getElementById("radar-body");
      this.btnRadarToggle = document.getElementById("btn-radar-toggle");
      this.radarZoneBadge = document.getElementById("radar-zone-badge");
      this.telRadius = document.getElementById("tel-radius");
      this.telMetal = document.getElementById("tel-metal");
      this.telRad = document.getElementById("tel-rad");
      this.radarCaption = document.getElementById("radar-caption");
      this.plotter = new RadarPlotter(document.getElementById("radar-canvas"));
      this.conceptModal = document.getElementById("concept-modal");
      this.conceptEyebrow = document.getElementById("concept-eyebrow");
      this.conceptTitle = document.getElementById("concept-title");
      this.conceptBody = document.getElementById("concept-body");
      this.conceptRealWorld = document.getElementById("concept-realworld");
      this.drawerModal = document.getElementById("drawer-modal");
      this.drawerTitle = document.getElementById("drawer-title");
      this.drawerContent = document.getElementById("drawer-content");
      this.drawerTabButtons = document.querySelectorAll(".drawer-tab");
      this.bindEvents();
      this.updateDeviceCopy();
      this.syncMuteButton();
    }
    updateDeviceCopy() {
      const isTouch = window.matchMedia?.("(pointer: coarse)").matches;
      if (isTouch) {
        this.titleHint.textContent = "Tap any sector to scan \u2022 Drag finger to preview telemetry";
      } else {
        this.titleHint.textContent = "Click any sector to scan \u2022 Move mouse or arrows to plot telemetry";
      }
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        gameAudio.unlockAndStartBgm();
        gameAudio.playUiClick();
        this.emit("startMission", false);
      });
      this.btnContinue.addEventListener("click", () => {
        gameAudio.unlockAndStartBgm();
        gameAudio.playUiClick();
        this.emit("startMission", true);
      });
      document.getElementById("btn-skip-tutorial")?.addEventListener("click", () => {
        gameAudio.playUiClick();
        this.emit("skipTutorial");
      });
      this.btnRecalibrate.addEventListener("click", () => {
        gameAudio.playUiClick();
        this.emit("recalibrateBurst");
      });
      document.getElementById("btn-upgrades")?.addEventListener("click", () => {
        gameAudio.playUiClick();
        this.openDrawer("upgrades");
      });
      document.getElementById("btn-badges")?.addEventListener("click", () => {
        gameAudio.playUiClick();
        this.openDrawer("badges");
      });
      document.getElementById("btn-bounty-chip")?.addEventListener("click", () => {
        gameAudio.playUiClick();
        this.openDrawer("badges");
      });
      document.getElementById("btn-guide")?.addEventListener("click", () => {
        gameAudio.playUiClick();
        this.openDrawer("guide");
      });
      document.getElementById("btn-mute")?.addEventListener("click", () => {
        gameAudio.unlockAndStartBgm();
        gameAudio.toggleMute();
        this.syncMuteButton();
      });
      this.btnRadarToggle.addEventListener("click", () => {
        gameAudio.playUiClick();
        this.radarCollapsed = !this.radarCollapsed;
        this.radarBody.classList.toggle("hidden", this.radarCollapsed);
        this.btnRadarToggle.textContent = this.radarCollapsed ? "Show" : "Hide";
      });
      document.getElementById("btn-concept-ok")?.addEventListener("click", () => {
        gameAudio.playUiClick();
        this.closeCurrentConcept();
      });
      document.getElementById("btn-drawer-close")?.addEventListener("click", () => {
        gameAudio.playUiClick();
        this.closeDrawer();
      });
      this.drawerTabButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          gameAudio.playUiClick();
          const tab = btn.dataset.tab;
          this.activeDrawerTab = tab;
          this.renderDrawer();
        });
      });
      window.addEventListener("keydown", (ev) => {
        if (!this.titleOverlay.classList.contains("hidden")) {
          if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            gameAudio.unlockAndStartBgm();
            gameAudio.playUiClick();
            this.emit("startMission", false);
          }
          return;
        }
        if (this.activeConcept && (ev.key === "Enter" || ev.key === " " || ev.key === "Escape")) {
          ev.preventDefault();
          gameAudio.playUiClick();
          this.closeCurrentConcept();
          return;
        }
        if (this.drawerOpen && ev.key === "Escape") {
          ev.preventDefault();
          this.closeDrawer();
        }
      });
    }
    setResumeAvailable(available) {
      this.btnContinue.classList.toggle("hidden", !available);
    }
    showGameplay() {
      this.titleOverlay.classList.add("hidden");
      this.hudRoot.classList.remove("hidden");
    }
    syncMuteButton() {
      this.muteLabel.textContent = gameAudio.isMuted() ? "MUTED" : "SFX ON";
    }
    updateHud(save) {
      this.latestSave = save;
      this.hudRp.textContent = String(save.rp);
      this.hudHabitable.textContent = String(save.habitableCharted);
      const bounty = BOUNTIES[save.activeBountyIndex];
      if (bounty) {
        const progress = this.getBountyProgress(save, bounty.metric);
        this.hudBountyText.textContent = bounty.title;
        this.hudBountyProgress.textContent = `${Math.min(progress, bounty.target)}/${bounty.target}`;
      } else {
        this.hudBountyText.textContent = "All Bounties Complete!";
        this.hudBountyProgress.textContent = "\u2605";
      }
      const canAfford = UPGRADES.some((u) => {
        const lvl = save.upgrades[u.id];
        return lvl < u.maxLevel && save.rp >= getUpgradeCost(u, lvl);
      });
      this.upgradeDot.classList.toggle("hidden", !canAfford);
      if (this.drawerOpen) {
        this.renderDrawer();
      }
    }
    getBountyProgress(save, metric) {
      switch (metric) {
        case "habitable_charted":
          return save.habitableCharted;
        case "nurseries_scanned":
          return save.nurseriesScanned;
        case "rogues_scanned":
          return save.roguesScanned;
        case "bursts_recalibrated":
          return save.burstsRecalibrated;
        case "sol_found":
          return save.solFound ? 1 : 0;
        case "total_sectors":
          return save.totalSectorsCharted;
        default:
          return 0;
      }
    }
    updateTutorial(stepIndex, done) {
      if (done || stepIndex >= TUTORIAL_STEPS.length) {
        this.tutorialBanner.classList.add("hidden");
        return;
      }
      const step = TUTORIAL_STEPS[stepIndex];
      this.tutorialBanner.classList.remove("hidden");
      this.tutorialStepBadge.textContent = `GUIDE ${step.step} / ${TUTORIAL_STEPS.length}`;
      this.tutorialTitle.textContent = step.title;
      this.tutorialBody.textContent = step.body;
    }
    updateCosmicBurst(active, remainingSec) {
      if (!active) {
        this.burstBanner.classList.add("hidden");
        return;
      }
      this.burstBanner.classList.remove("hidden");
      this.burstSub.textContent = `Readings scrambled (${Math.ceil(remainingSec)}s left). Tap Recalibrate for bonus RP!`;
    }
    updateTelemetry(sample, dots, scrambled) {
      this.plotter.render(sample, dots, scrambled);
      if (scrambled) {
        this.telRadius.textContent = "??.? kly";
        this.telMetal.textContent = "ERR";
        this.telRad.textContent = "SCRAMBLED";
        this.radarZoneBadge.textContent = "INTERFERENCE";
        this.radarZoneBadge.className = "zone-badge zone-scrambled";
        this.radarCaption.textContent = "Cosmic ray burst scrambling sensors \u2014 recalibrate shield!";
        return;
      }
      this.telRadius.textContent = `${sample.radiusKly.toFixed(1)} kly`;
      const sign = sample.metallicityDex >= 0 ? "+" : "";
      this.telMetal.textContent = `${sign}${sample.metallicityDex.toFixed(2)}`;
      this.telRad.textContent = `${sample.radiationPct}%`;
      if (sample.zone === "habitable") {
        this.radarZoneBadge.textContent = "HABITABLE RING";
        this.radarZoneBadge.className = "zone-badge zone-habitable";
        this.radarCaption.textContent = "Rich metals + safe radiation! Ideal for rocky biospheres.";
      } else if (sample.zone === "core_sterilized") {
        this.radarZoneBadge.textContent = "HIGH RADIATION";
        this.radarZoneBadge.className = "zone-badge zone-core";
        this.radarCaption.textContent = sample.nearSupernova ? "Supernova remnant shockwave! Sterilizing radiation spike." : "Too close to galactic core \u2014 frequent supernovae sterilize life.";
      } else {
        this.radarZoneBadge.textContent = "LOW METALS";
        this.radarZoneBadge.className = "zone-badge zone-rim";
        this.radarCaption.textContent = "Outer rim is safe, but too few heavy metals to form rocky worlds.";
      }
    }
    queueConcept(id) {
      if (this.activeConcept === id || this.conceptQueue.includes(id)) return;
      this.conceptQueue.push(id);
      if (!this.activeConcept && !this.drawerOpen) {
        this.showNextConcept();
      }
    }
    setModalHudHidden(hidden) {
      if (this.titleOverlay.classList.contains("hidden")) {
        this.hudRoot.classList.toggle("hidden", hidden);
      }
    }
    showNextConcept() {
      const next = this.conceptQueue.shift();
      if (!next) {
        this.activeConcept = null;
        this.conceptModal.classList.add("hidden");
        this.setModalHudHidden(this.drawerOpen);
        this.emit("modalStateChanged", this.drawerOpen);
        return;
      }
      const def = CONCEPTS[next];
      this.activeConcept = next;
      this.conceptEyebrow.textContent = def.eyebrow;
      this.conceptTitle.textContent = def.title;
      this.conceptBody.textContent = def.body;
      this.conceptRealWorld.textContent = def.realWorld;
      this.conceptModal.classList.remove("hidden");
      this.setModalHudHidden(true);
      this.emit("modalStateChanged", true);
    }
    closeCurrentConcept() {
      this.activeConcept = null;
      this.showNextConcept();
    }
    openDrawer(tab) {
      this.activeDrawerTab = tab;
      this.drawerOpen = true;
      this.drawerModal.classList.remove("hidden");
      this.setModalHudHidden(true);
      this.renderDrawer();
      this.emit("modalStateChanged", true);
    }
    closeDrawer() {
      this.drawerOpen = false;
      this.drawerModal.classList.add("hidden");
      if (this.conceptQueue.length > 0 && !this.activeConcept) {
        this.showNextConcept();
      } else {
        this.setModalHudHidden(Boolean(this.activeConcept));
        this.emit("modalStateChanged", Boolean(this.activeConcept));
      }
    }
    isModalOpen() {
      return this.drawerOpen || Boolean(this.activeConcept);
    }
    renderDrawer() {
      const save = this.latestSave;
      if (!save) return;
      this.drawerTabButtons.forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.tab === this.activeDrawerTab);
      });
      this.drawerContent.innerHTML = "";
      if (this.activeDrawerTab === "upgrades") {
        this.drawerTitle.textContent = `Telescope Lenses (${save.rp} RP)`;
        for (const u of UPGRADES) {
          const lvl = save.upgrades[u.id];
          const maxed = lvl >= u.maxLevel;
          const cost = getUpgradeCost(u, lvl);
          const card = document.createElement("div");
          card.className = "item-card";
          card.innerHTML = `
          <div class="item-card-text">
            <div class="item-card-title">${u.name} <span style="color:#34d399;font-size:12px;">Lv ${lvl}/${u.maxLevel}</span></div>
            <div class="item-card-desc">${u.description}</div>
            <div class="item-card-meta">Real Astronomy: ${u.realWorldNote}</div>
          </div>
        `;
          const btn = document.createElement("button");
          btn.className = "btn-buy";
          btn.type = "button";
          btn.textContent = maxed ? "MAXED" : `${cost} RP`;
          btn.disabled = maxed || save.rp < cost;
          btn.addEventListener("click", () => {
            this.emit("buyUpgrade", u.id);
          });
          card.appendChild(btn);
          this.drawerContent.appendChild(card);
        }
      } else if (this.activeDrawerTab === "badges") {
        this.drawerTitle.textContent = "Stellar Bounties & Research Badges";
        const activeBounty = BOUNTIES[save.activeBountyIndex];
        if (activeBounty) {
          const progress = this.getBountyProgress(save, activeBounty.metric);
          const bCard = document.createElement("div");
          bCard.className = "item-card earned";
          bCard.innerHTML = `
          <div class="item-card-text">
            <div class="item-card-title">Active Bounty: ${activeBounty.title}</div>
            <div class="item-card-desc">${activeBounty.description}</div>
            <div class="item-card-meta">Progress: ${Math.min(progress, activeBounty.target)} / ${activeBounty.target} &bull; Reward: +${activeBounty.rewardRp} RP &amp; Badge</div>
          </div>
        `;
          this.drawerContent.appendChild(bCard);
        }
        for (const badge of BADGES) {
          const unlocked = save.earnedBadges.includes(badge.id);
          const card = document.createElement("div");
          card.className = `item-card ${unlocked ? "earned" : ""}`;
          card.innerHTML = `
          <div class="item-card-text">
            <div class="item-card-title">${badge.icon} ${badge.name}</div>
            <div class="item-card-desc">${badge.description}</div>
          </div>
          <span class="badge-pill ${unlocked ? "" : "locked"}">${unlocked ? "EARNED" : "LOCKED"}</span>
        `;
          this.drawerContent.appendChild(card);
        }
      } else {
        this.drawerTitle.textContent = "Astrobiology Field Guide";
        const allIds = Object.keys(CONCEPTS);
        for (const id of allIds) {
          const def = CONCEPTS[id];
          const discovered = save.seenConcepts.includes(id);
          const card = document.createElement("div");
          card.className = `item-card ${discovered ? "earned" : ""}`;
          card.innerHTML = `
          <div class="item-card-text">
            <div class="item-card-title">${def.title}</div>
            <div class="item-card-desc">${discovered ? def.body : "Keep exploring the galaxy to unlock this field guide entry!"}</div>
            ${discovered ? `<div class="item-card-meta">Real-World Link: ${def.realWorld}</div>` : ""}
          </div>
        `;
          this.drawerContent.appendChild(card);
        }
      }
    }
    showToast(message, variant = "emerald") {
      const el = document.createElement("div");
      el.className = `toast-item ${variant !== "emerald" ? `toast-${variant}` : ""}`;
      el.textContent = message;
      this.toastContainer.appendChild(el);
      while (this.toastContainer.children.length > 3) {
        this.toastContainer.removeChild(this.toastContainer.firstChild);
      }
      window.setTimeout(() => {
        if (el.parentElement) el.parentElement.removeChild(el);
      }, 3400);
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts?.ready) {
      await document.fonts.ready.catch(() => {
      });
    }
    const ui = new UIManager();
    const galaxyScene = new GalaxyScene();
    galaxyScene.bindUI(ui);
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#050816",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [galaxyScene]
    };
    const game = new import_phaser2.default.Game(config);
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (ev) => {
          ev.preventDefault();
          galaxyScene.setPaused(true);
        });
        canvas.addEventListener("webglcontextrestored", () => {
          galaxyScene.setPaused(false);
        });
      }
    });
    window.game = {
      get state() {
        return galaxyScene.getPublicState();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          galaxyScene.stepSimulation(dt);
        }
      },
      pause() {
        galaxyScene.setPaused(true);
      },
      resume() {
        galaxyScene.setPaused(false);
      },
      startMission() {
        galaxyScene.startMission(false);
      },
      scanAtKly(radiusKly, angleRad = 0) {
        galaxyScene.scanAtKly(radiusKly, angleRad);
      }
    };
  }
  bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUpkaUFXNy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvc2NlbmVzL0dhbGF4eVNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2NvbnRlbnQudHMiLCAiLi4vc3JjL3NjaWVuY2UudHMiLCAiLi4vc3JjL3N0b3JhZ2UudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvcmFkYXJQbG90dGVyLnRzIiwgIi4uL3NyYy91aU1hbmFnZXIudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEdhbGF4eVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvR2FsYXh5U2NlbmUnO1xuaW1wb3J0IHsgVUlNYW5hZ2VyIH0gZnJvbSAnLi91aU1hbmFnZXInO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeS5jYXRjaCgoKSA9PiB7fSk7XG4gIH1cblxuICBjb25zdCB1aSA9IG5ldyBVSU1hbmFnZXIoKTtcbiAgY29uc3QgZ2FsYXh5U2NlbmUgPSBuZXcgR2FsYXh5U2NlbmUoKTtcbiAgZ2FsYXh5U2NlbmUuYmluZFVJKHVpKTtcblxuICBjb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNTA4MTYnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbZ2FsYXh5U2NlbmVdLFxuICB9O1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXYpID0+IHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgZ2FsYXh5U2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgICAgfSk7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0cmVzdG9yZWQnLCAoKSA9PiB7XG4gICAgICAgIGdhbGF4eVNjZW5lLnNldFBhdXNlZChmYWxzZSk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSB0eXBlZCB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIGRldGVybWluaXN0aWMgdGVzdGluZyBhbmQgaW5zcGVjdGlvblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gZ2FsYXh5U2NlbmUuZ2V0UHVibGljU3RhdGUoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIGdhbGF4eVNjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgZ2FsYXh5U2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgZ2FsYXh5U2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIHN0YXJ0TWlzc2lvbigpIHtcbiAgICAgIGdhbGF4eVNjZW5lLnN0YXJ0TWlzc2lvbihmYWxzZSk7XG4gICAgfSxcbiAgICBzY2FuQXRLbHkocmFkaXVzS2x5OiBudW1iZXIsIGFuZ2xlUmFkID0gMCkge1xuICAgICAgZ2FsYXh5U2NlbmUuc2NhbkF0S2x5KHJhZGl1c0tseSwgYW5nbGVSYWQpO1xuICAgIH0sXG4gIH07XG59XG5cbmJvb3RzdHJhcCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGdhbWVBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IEJPVU5USUVTLCBnZXRVcGdyYWRlQ29zdCwgVFVUT1JJQUxfU1RFUFMsIFVQR1JBREVTIH0gZnJvbSAnLi4vY29udGVudCc7XG5pbXBvcnQge1xuICBnZW5lcmF0ZUdhbGF4eUNhdGFsb2csXG4gIEdIWl9JTk5FUl9LTFksXG4gIEdIWl9PVVRFUl9LTFksXG4gIE1BWF9HQUxBWFlfS0xZLFxuICBzYW1wbGVTZWN0b3IsXG59IGZyb20gJy4uL3NjaWVuY2UnO1xuaW1wb3J0IHsgYXR0YWNoU3VydmV5QXV0b1NhdmUsIGNyZWF0ZURlZmF1bHRTYXZlLCBsb2FkU3VydmV5U2F2ZSwgcGVyc2lzdFN1cnZleVNhdmUgfSBmcm9tICcuLi9zdG9yYWdlJztcbmltcG9ydCB7XG4gIENvbmNlcHRJZCxcbiAgQ29zbWljQnVyc3RTdGF0ZSxcbiAgUGxvdERvdCxcbiAgUm9ndWVFeG9wbGFuZXQsXG4gIFNhdmVEYXRhLFxuICBTZWN0b3JTYW1wbGUsXG4gIFN0YXJTeXN0ZW0sXG4gIFN0ZWxsYXJOdXJzZXJ5LFxuICBTdXBlcm5vdmFSZW1uYW50LFxuICBVcGdyYWRlSWQsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IFVJTWFuYWdlciB9IGZyb20gJy4uL3VpTWFuYWdlcic7XG5cbmludGVyZmFjZSBBbWJpZW50U3RhciB7XG4gIG54OiBudW1iZXI7IC8vIDAuLjEgdmlld3BvcnQgbm9ybWFsaXplZFxuICBueTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIHRpbnQ6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFB1bHNlUmluZyB7XG4gIHhOb3JtOiBudW1iZXI7IC8vIGdhbGF4eSBrbHkgY29vcmRzICgtNTAuLjUwKVxuICB5Tm9ybTogbnVtYmVyO1xuICBhZ2U6IG51bWJlcjtcbiAgZHVyYXRpb246IG51bWJlcjtcbiAgbWF4UmFkaXVzUHg6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgbGluZVdpZHRoOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBGbG9hdGluZ0xhYmVsIHtcbiAgdGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGFnZTogbnVtYmVyO1xuICBkdXJhdGlvbjogbnVtYmVyO1xuICBzdGFydFk6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbGF4eVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSB1aSE6IFVJTWFuYWdlcjtcbiAgcHJpdmF0ZSBzYXZlOiBTYXZlRGF0YSA9IGNyZWF0ZURlZmF1bHRTYXZlKCk7XG4gIHByaXZhdGUgc2NyZWVuU3RhdGU6ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtb2RhbFBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHNpbVRpbWUgPSAwO1xuXG4gIC8vIExheW91dCBtZXRyaWNzXG4gIHByaXZhdGUgY3ggPSA2NDA7XG4gIHByaXZhdGUgY3kgPSAzNjA7XG4gIHByaXZhdGUgZ2FsYXh5UmFkaXVzUHggPSAyODA7XG5cbiAgLy8gV29ybGQgZGF0YVxuICBwcml2YXRlIHN5c3RlbXM6IFN0YXJTeXN0ZW1bXSA9IFtdO1xuICBwcml2YXRlIHJlbW5hbnRzOiBTdXBlcm5vdmFSZW1uYW50W10gPSBbXTtcbiAgcHJpdmF0ZSBudXJzZXJpZXM6IFN0ZWxsYXJOdXJzZXJ5W10gPSBbXTtcbiAgcHJpdmF0ZSByb2d1ZXM6IFJvZ3VlRXhvcGxhbmV0W10gPSBbXTtcbiAgcHJpdmF0ZSBwbG90RG90czogUGxvdERvdFtdID0gW107XG5cbiAgcHJpdmF0ZSBidXJzdDogQ29zbWljQnVyc3RTdGF0ZSA9IHtcbiAgICBhY3RpdmU6IGZhbHNlLFxuICAgIHhOb3JtOiAwLFxuICAgIHlOb3JtOiAwLFxuICAgIHJhZGl1c0tseTogMTYsXG4gICAgcmVtYWluaW5nU2VjOiAwLFxuICAgIGR1cmF0aW9uU2VjOiAxMixcbiAgfTtcbiAgcHJpdmF0ZSBidXJzdENvb2xkb3duU2VjID0gMTg7XG4gIHByaXZhdGUgcm9ndWVDb29sZG93blNlYyA9IDEwO1xuXG4gIC8vIFR1dG9yaWFsIHN0YXRlXG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwID0gMDtcblxuICAvLyBTY2FubmVyICYgUHJvYmUgc3RhdGUgKGluIGdhbGF4eSBrbHkgY29vcmRpbmF0ZXMpXG4gIHByaXZhdGUgY3Vyc29yS2x5WCA9IDI2LjA7XG4gIHByaXZhdGUgY3Vyc29yS2x5WSA9IDA7XG4gIHByaXZhdGUgcHJvYmVLbHlYID0gMjYuMDtcbiAgcHJpdmF0ZSBwcm9iZUtseVkgPSAwO1xuICBwcml2YXRlIGxhc3RTYW1wbGU6IFNlY3RvclNhbXBsZSA9IHNhbXBsZVNlY3RvcigyNi4wLCAwKTtcblxuICAvLyBQaGFzZXIgZGlzcGxheSBvYmplY3RzXG4gIHByaXZhdGUgYmdTdGFyR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZ2FsYXh5SW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ2h6UmluZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIG92ZXJsYXlHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHByb2JlU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIHByaXZhdGUgc3lzdGVtU3ByaXRlczogTWFwPHN0cmluZywgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlPiA9IG5ldyBNYXAoKTtcbiAgcHJpdmF0ZSByZW1uYW50U3ByaXRlczogTWFwPHN0cmluZywgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlPiA9IG5ldyBNYXAoKTtcbiAgcHJpdmF0ZSBudXJzZXJ5U3ByaXRlczogTWFwPHN0cmluZywgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlPiA9IG5ldyBNYXAoKTtcbiAgcHJpdmF0ZSByb2d1ZVNwcml0ZXM6IE1hcDxzdHJpbmcsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT4gPSBuZXcgTWFwKCk7XG5cbiAgcHJpdmF0ZSBhbWJpZW50U3RhcnM6IEFtYmllbnRTdGFyW10gPSBbXTtcbiAgcHJpdmF0ZSBwdWxzZVJpbmdzOiBQdWxzZVJpbmdbXSA9IFtdO1xuICBwcml2YXRlIGZsb2F0aW5nTGFiZWxzOiBGbG9hdGluZ0xhYmVsW10gPSBbXTtcbiAgcHJpdmF0ZSBrbHlMYWJlbHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcblxuICBwcml2YXRlIGN1cnNvcnM/OiBQaGFzZXIuVHlwZXMuSW5wdXQuS2V5Ym9hcmQuQ3Vyc29yS2V5cztcbiAgcHJpdmF0ZSB3YXNkPzogeyBXOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5OyBBOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5OyBTOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5OyBEOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5IH07XG4gIHByaXZhdGUga2V5U3BhY2U/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleVI/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleU0/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuXG4gIHByaXZhdGUgcG9pbnRlckRvd25Qb3M6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG9uUmVzaXplQm91bmQ/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdHYWxheHlTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgYmluZFVJKHVpOiBVSU1hbmFnZXIpOiB2b2lkIHtcbiAgICB0aGlzLnVpID0gdWk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21pbGt5X3dheV9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvbWlsa3lfd2F5X2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaGFiaXRhYmxlX3dvcmxkJywgJ2Fzc2V0cy9zcHJpdGVzL2hhYml0YWJsZV93b3JsZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JvZ3VlX2V4b3BsYW5ldCcsICdhc3NldHMvc3ByaXRlcy9yb2d1ZV9leG9wbGFuZXQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdGVsbGFyX251cnNlcnknLCAnYXNzZXRzL3Nwcml0ZXMvc3RlbGxhcl9udXJzZXJ5LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3VwZXJub3ZhX3JlbW5hbnQnLCAnYXNzZXRzL3Nwcml0ZXMvc3VwZXJub3ZhX3JlbW5hbnQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdyZXNlYXJjaF9wcm9iZScsICdhc3NldHMvc3ByaXRlcy9yZXNlYXJjaF9wcm9iZS5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5tb2RhbFBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2ltVGltZSA9IDA7XG4gICAgdGhpcy5yb2d1ZXMgPSBbXTtcbiAgICB0aGlzLnBsb3REb3RzID0gW107XG4gICAgdGhpcy5wdWxzZVJpbmdzID0gW107XG4gICAgdGhpcy5mbG9hdGluZ0xhYmVscyA9IFtdO1xuICAgIHRoaXMuc3lzdGVtU3ByaXRlcy5jbGVhcigpO1xuICAgIHRoaXMucmVtbmFudFNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLm51cnNlcnlTcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5yb2d1ZVNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLmtseUxhYmVscyA9IFtdO1xuICAgIHRoaXMuYnVyc3QuYWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5idXJzdENvb2xkb3duU2VjID0gMTg7XG4gICAgdGhpcy5yb2d1ZUNvb2xkb3duU2VjID0gMTA7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAwO1xuICAgIHRoaXMuY3Vyc29yS2x5WCA9IDI0O1xuICAgIHRoaXMuY3Vyc29yS2x5WSA9IC02O1xuICAgIHRoaXMucHJvYmVLbHlYID0gMjQ7XG4gICAgdGhpcy5wcm9iZUtseVkgPSAtNjtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgY29uc3QgY2F0YWxvZyA9IGdlbmVyYXRlR2FsYXh5Q2F0YWxvZygpO1xuICAgIHRoaXMuc3lzdGVtcyA9IGNhdGFsb2cuc3lzdGVtcztcbiAgICB0aGlzLnJlbW5hbnRzID0gY2F0YWxvZy5yZW1uYW50cztcbiAgICB0aGlzLm51cnNlcmllcyA9IGNhdGFsb2cubnVyc2VyaWVzO1xuXG4gICAgLy8gR2VuZXJhdGUgYW1iaWVudCBiYWNrZ3JvdW5kIHN0YXJzXG4gICAgdGhpcy5hbWJpZW50U3RhcnMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDExMDsgaSsrKSB7XG4gICAgICB0aGlzLmFtYmllbnRTdGFycy5wdXNoKHtcbiAgICAgICAgbng6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIG55OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICBzaXplOiAwLjggKyBNYXRoLnJhbmRvbSgpICogMS44LFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICBzcGVlZDogMC43ICsgTWF0aC5yYW5kb20oKSAqIDEuOCxcbiAgICAgICAgdGludDogaSAlIDUgPT09IDAgPyAweDkzYzVmZCA6IGkgJSA3ID09PSAwID8gMHhmZGU2OGEgOiAweGY4ZmFmYyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIENyZWF0ZSBzbW9vdGggcmFkaWFsLWdyYWRpZW50IGVtZXJhbGQgR0haIHJpbmcgdGV4dHVyZSAoNTEyeDUxMiBwb3dlci1vZi10d28pXG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnZ2h6X3JpbmdfdGV4JykpIHtcbiAgICAgIGNvbnN0IHRleCA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCdnaHpfcmluZ190ZXgnLCA1MTIsIDUxMik7XG4gICAgICBpZiAodGV4KSB7XG4gICAgICAgIGNvbnN0IGN0eCA9IHRleC5nZXRDb250ZXh0KCk7XG4gICAgICAgIGNvbnN0IGhhbGYgPSAyNTY7XG4gICAgICAgIGNvbnN0IGlubmVyTm9ybSA9IEdIWl9JTk5FUl9LTFkgLyBNQVhfR0FMQVhZX0tMWTtcbiAgICAgICAgY29uc3Qgb3V0ZXJOb3JtID0gR0haX09VVEVSX0tMWSAvIE1BWF9HQUxBWFlfS0xZO1xuICAgICAgICBjb25zdCBtaWROb3JtID0gKGlubmVyTm9ybSArIG91dGVyTm9ybSkgKiAwLjU7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoaGFsZiwgaGFsZiwgMCwgaGFsZiwgaGFsZiwgaGFsZik7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDE2LCAxODUsIDEyOSwgMCknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoTWF0aC5tYXgoMCwgaW5uZXJOb3JtIC0gMC4wNCksICdyZ2JhKDE2LCAxODUsIDEyOSwgMCknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoaW5uZXJOb3JtLCAncmdiYSgxNiwgMTg1LCAxMjksIDAuMjUpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKG1pZE5vcm0sICdyZ2JhKDUyLCAyMTEsIDE1MywgMC41NSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3Aob3V0ZXJOb3JtLCAncmdiYSgxNiwgMTg1LCAxMjksIDAuMjUpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKE1hdGgubWluKDEsIG91dGVyTm9ybSArIDAuMDUpLCAncmdiYSgxNiwgMTg1LCAxMjksIDApJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDE2LCAxODUsIDEyOSwgMCknKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCA1MTIsIDUxMik7XG4gICAgICAgIHRleC5yZWZyZXNoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gTGF5ZXJlZCBncmFwaGljcyAmIHNwcml0ZXNcbiAgICB0aGlzLmJnU3RhckdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLmdhbGF4eUltYWdlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnbWlsa3lfd2F5X2JnJylcbiAgICAgIC5zZXREZXB0aCgyKVxuICAgICAgLnNldEFscGhhKDAuOTUpXG4gICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLlNDUkVFTik7XG4gICAgdGhpcy5naHpSaW5nSW1hZ2UgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdnaHpfcmluZ190ZXgnKVxuICAgICAgLnNldERlcHRoKDMpXG4gICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERClcbiAgICAgIC5zZXRBbHBoYSgwLjQ1KTtcbiAgICB0aGlzLm92ZXJsYXlHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG5cbiAgICAvLyBTdXBlcm5vdmEgcmVtbmFudCBzcHJpdGVzXG4gICAgZm9yIChjb25zdCBzbiBvZiB0aGlzLnJlbW5hbnRzKSB7XG4gICAgICBjb25zdCBzcCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzdXBlcm5vdmFfcmVtbmFudCcpLnNldERlcHRoKDYpLnNldEFscGhhKDAuODYpO1xuICAgICAgdGhpcy5yZW1uYW50U3ByaXRlcy5zZXQoc24uaWQsIHNwKTtcbiAgICB9XG5cbiAgICAvLyBTdGVsbGFyIG51cnNlcnkgc3ByaXRlc1xuICAgIGZvciAoY29uc3QgbnVyIG9mIHRoaXMubnVyc2VyaWVzKSB7XG4gICAgICBjb25zdCBzcCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzdGVsbGFyX251cnNlcnknKS5zZXREZXB0aCg2KS5zZXRBbHBoYSgwLjc2KTtcbiAgICAgIHRoaXMubnVyc2VyeVNwcml0ZXMuc2V0KG51ci5pZCwgc3ApO1xuICAgIH1cblxuICAgIC8vIFN0YXIgc3lzdGVtIHNwcml0ZXMgKGhhYml0YWJsZSB3b3JsZHMgcmV2ZWFsZWQgd2hlbiBjaGFydGVkKVxuICAgIGZvciAoY29uc3Qgc3lzIG9mIHRoaXMuc3lzdGVtcykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnaGFiaXRhYmxlX3dvcmxkJykuc2V0RGVwdGgoNykuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLnN5c3RlbVNwcml0ZXMuc2V0KHN5cy5pZCwgc3ApO1xuICAgIH1cblxuICAgIC8vIEF4aXMga2x5IGxhYmVsc1xuICAgIGNvbnN0IGxhYmVsU3R5bGU6IFBoYXNlci5UeXBlcy5HYW1lT2JqZWN0cy5UZXh0LlRleHRTdHlsZSA9IHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgY29sb3I6ICcjOTRhM2I4JyxcbiAgICB9O1xuICAgIGZvciAoY29uc3QgciBvZiBbMTAsIDIwLCAzMCwgNDBdKSB7XG4gICAgICBjb25zdCB0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCBgJHtyfSBrbHlgLCBsYWJlbFN0eWxlKS5zZXRPcmlnaW4oMC41LCAwKS5zZXREZXB0aCg1KS5zZXRBbHBoYSgwLjY4KTtcbiAgICAgIHRoaXMua2x5TGFiZWxzLnB1c2godCk7XG4gICAgfVxuXG4gICAgLy8gUmVzZWFyY2ggUHJvYmUgJiBGWCBsYXllclxuICAgIHRoaXMuZnhHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOSk7XG4gICAgdGhpcy5wcm9iZVNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdyZXNlYXJjaF9wcm9iZScpLnNldERlcHRoKDEwKTtcblxuICAgIC8vIElucHV0IGJpbmRpbmdzXG4gICAgdGhpcy5iaW5kSW5wdXQoKTtcblxuICAgIC8vIFJlc3BvbnNpdmUgbGF5b3V0XG4gICAgdGhpcy5sYXlvdXRHYWxheHkodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMub25SZXNpemVCb3VuZCA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRHYWxheHkoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5vblJlc2l6ZUJvdW5kKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSkge1xuICAgICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUoKTtcbiAgICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gbnVsbDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIEh5ZHJhdGUgc2F2ZWQgc3RhdGVcbiAgICBsb2FkU3VydmV5U2F2ZSgpLnRoZW4oKHsgZGF0YSwgaGFzRXhpc3RpbmdQcm9ncmVzcyB9KSA9PiB7XG4gICAgICB0aGlzLnNhdmUgPSBkYXRhO1xuICAgICAgdGhpcy51aS5zZXRSZXN1bWVBdmFpbGFibGUoaGFzRXhpc3RpbmdQcm9ncmVzcyk7XG4gICAgICB0aGlzLnVpLnVwZGF0ZUh1ZCh0aGlzLnNhdmUpO1xuICAgIH0pO1xuXG4gICAgLy8gV2lyZSBVSSBldmVudHNcbiAgICB0aGlzLnVpLnJlbW92ZUFsbExpc3RlbmVycygpO1xuICAgIHRoaXMudWkub24oJ3N0YXJ0TWlzc2lvbicsIChyZXN1bWU6IGJvb2xlYW4pID0+IHRoaXMuc3RhcnRNaXNzaW9uKHJlc3VtZSkpO1xuICAgIHRoaXMudWkub24oJ3NraXBUdXRvcmlhbCcsICgpID0+IHRoaXMuY29tcGxldGVUdXRvcmlhbCgpKTtcbiAgICB0aGlzLnVpLm9uKCdyZWNhbGlicmF0ZUJ1cnN0JywgKCkgPT4gdGhpcy5yZWNhbGlicmF0ZUJ1cnN0KCkpO1xuICAgIHRoaXMudWkub24oJ2J1eVVwZ3JhZGUnLCAoaWQ6IFVwZ3JhZGVJZCkgPT4gdGhpcy5wdXJjaGFzZVVwZ3JhZGUoaWQpKTtcbiAgICB0aGlzLnVpLm9uKCdtb2RhbFN0YXRlQ2hhbmdlZCcsIChvcGVuOiBib29sZWFuKSA9PiB7XG4gICAgICB0aGlzLm1vZGFsUGF1c2VkID0gb3BlbjtcbiAgICB9KTtcblxuICAgIC8vIFN0YXJ0IHByZWxvYWRpbmcgYXVkaW8gaW4gYmFja2dyb3VuZFxuICAgIGdhbWVBdWRpby5wcmVsb2FkKCk7XG5cbiAgICAvLyBVcGRhdGUgaW5pdGlhbCB0ZWxlbWV0cnkgcHJldmlld1xuICAgIHRoaXMubGFzdFNhbXBsZSA9IHNhbXBsZVNlY3RvcigyNi4wLCAwLCB0aGlzLnJlbW5hbnRzKTtcbiAgICB0aGlzLnVpLnVwZGF0ZVRlbGVtZXRyeSh0aGlzLmxhc3RTYW1wbGUsIHRoaXMucGxvdERvdHMsIGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZElucHV0KCk6IHZvaWQge1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMubW9kYWxQYXVzZWQpIHJldHVybjtcbiAgICAgIHRoaXMudXBkYXRlQ3Vyc29yRnJvbVNjcmVlbihwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLm1vZGFsUGF1c2VkKSByZXR1cm47XG4gICAgICBnYW1lQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMucG9pbnRlckRvd25Qb3MgPSB7IHg6IHBvaW50ZXIueCwgeTogcG9pbnRlci55IH07XG4gICAgICB0aGlzLnVwZGF0ZUN1cnNvckZyb21TY3JlZW4ocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMubW9kYWxQYXVzZWQpIHJldHVybjtcbiAgICAgIHRoaXMudXBkYXRlQ3Vyc29yRnJvbVNjcmVlbihwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICAvLyBTY2FuIG9uIHRhcCBvciBzaG9ydCBkcmFnXG4gICAgICBpZiAodGhpcy5wb2ludGVyRG93blBvcykge1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChwb2ludGVyLnggLSB0aGlzLnBvaW50ZXJEb3duUG9zLngsIHBvaW50ZXIueSAtIHRoaXMucG9pbnRlckRvd25Qb3MueSk7XG4gICAgICAgIGlmIChkaXN0IDwgNDIpIHtcbiAgICAgICAgICB0aGlzLnBlcmZvcm1TY2FuQXQodGhpcy5jdXJzb3JLbHlYLCB0aGlzLmN1cnNvcktseVkpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICB0aGlzLnBvaW50ZXJEb3duUG9zID0gbnVsbDtcbiAgICB9KTtcblxuICAgIGlmICh0aGlzLmlucHV0LmtleWJvYXJkKSB7XG4gICAgICB0aGlzLmN1cnNvcnMgPSB0aGlzLmlucHV0LmtleWJvYXJkLmNyZWF0ZUN1cnNvcktleXMoKTtcbiAgICAgIHRoaXMud2FzZCA9IHtcbiAgICAgICAgVzogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpLFxuICAgICAgICBBOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSksXG4gICAgICAgIFM6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TKSxcbiAgICAgICAgRDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpLFxuICAgICAgfTtcbiAgICAgIHRoaXMua2V5U3BhY2UgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuU1BBQ0UpO1xuICAgICAgdGhpcy5rZXlSID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlIpO1xuICAgICAgdGhpcy5rZXlNID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLk0pO1xuXG4gICAgICB0aGlzLmtleVNwYWNlLm9uKCdkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLm1vZGFsUGF1c2VkKSB7XG4gICAgICAgICAgdGhpcy5wZXJmb3JtU2NhbkF0KHRoaXMuY3Vyc29yS2x5WCwgdGhpcy5jdXJzb3JLbHlZKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICB0aGlzLmtleVIub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycgJiYgdGhpcy5idXJzdC5hY3RpdmUgJiYgIXRoaXMubW9kYWxQYXVzZWQpIHtcbiAgICAgICAgICB0aGlzLnJlY2FsaWJyYXRlQnVyc3QoKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICB0aGlzLmtleU0ub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICAgIGdhbWVBdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMudWkuc3luY011dGVCdXR0b24oKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGFydE1pc3Npb24ocmVzdW1lID0gZmFsc2UpOiB2b2lkIHtcbiAgICBpZiAoIXJlc3VtZSkge1xuICAgICAgdGhpcy5zYXZlID0gY3JlYXRlRGVmYXVsdFNhdmUoKTtcbiAgICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnN5c3RlbXMpIHMuY2hhcnRlZCA9IGZhbHNlO1xuICAgICAgZm9yIChjb25zdCBuIG9mIHRoaXMubnVyc2VyaWVzKSBuLnNjYW5uZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMucGxvdERvdHMgPSBbXTtcbiAgICAgIGZvciAoY29uc3Qgc3Agb2YgdGhpcy5zeXN0ZW1TcHJpdGVzLnZhbHVlcygpKSBzcC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG5cbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gdGhpcy5zYXZlLnR1dG9yaWFsRG9uZSA/IFRVVE9SSUFMX1NURVBTLmxlbmd0aCA6IDA7XG4gICAgdGhpcy51aS5zaG93R2FtZXBsYXkoKTtcbiAgICB0aGlzLnVpLnVwZGF0ZUh1ZCh0aGlzLnNhdmUpO1xuICAgIHRoaXMudWkudXBkYXRlVHV0b3JpYWwodGhpcy50dXRvcmlhbFN0ZXAsIHRoaXMuc2F2ZS50dXRvcmlhbERvbmUpO1xuXG4gICAgaWYgKCF0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUpIHtcbiAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IGF0dGFjaFN1cnZleUF1dG9TYXZlKCgpID0+IHRoaXMuc2F2ZSk7XG4gICAgfVxuXG4gICAgLy8gQ2VudGVyIHNjYW5uZXIgc29mdGx5IGluIHRoZSBoYWJpdGFibGUgcmluZyB0byBzdGFydFxuICAgIHRoaXMuY3Vyc29yS2x5WCA9IDI0O1xuICAgIHRoaXMuY3Vyc29yS2x5WSA9IC02O1xuICAgIHRoaXMucHJvYmVLbHlYID0gMjQ7XG4gICAgdGhpcy5wcm9iZUtseVkgPSAtNjtcbiAgICB0aGlzLnJlZnJlc2hUZWxlbWV0cnkoKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnNhdmUudHV0b3JpYWxEb25lID0gdHJ1ZTtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IFRVVE9SSUFMX1NURVBTLmxlbmd0aDtcbiAgICB0aGlzLnVpLnVwZGF0ZVR1dG9yaWFsKHRoaXMudHV0b3JpYWxTdGVwLCB0cnVlKTtcbiAgICBwZXJzaXN0U3VydmV5U2F2ZSh0aGlzLnNhdmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRHYWxheHkod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBpc1BvcnRyYWl0UGhvbmUgPSB3aWR0aCA8PSA2NDAgJiYgaGVpZ2h0ID4gd2lkdGg7XG4gICAgY29uc3QgaXNMYW5kc2NhcGVQaG9uZSA9IGhlaWdodCA8PSA0NjA7XG5cbiAgICBpZiAoaXNQb3J0cmFpdFBob25lKSB7XG4gICAgICAvLyBMZWF2ZSByb29tIGZvciB0b3AgSFVEIGFuZCBib3R0b20gcmFkYXIgcGFuZWxcbiAgICAgIGNvbnN0IHVzYWJsZUggPSBNYXRoLm1heCgyMjAsIGhlaWdodCAtIDMwMCk7XG4gICAgICB0aGlzLmN4ID0gd2lkdGggKiAwLjU7XG4gICAgICB0aGlzLmN5ID0gMTA0ICsgdXNhYmxlSCAqIDAuNDg7XG4gICAgICB0aGlzLmdhbGF4eVJhZGl1c1B4ID0gTWF0aC5taW4od2lkdGggKiAwLjQ0LCB1c2FibGVIICogMC40OCk7XG4gICAgfSBlbHNlIGlmIChpc0xhbmRzY2FwZVBob25lKSB7XG4gICAgICAvLyBTaGlmdCBzbGlnaHRseSBsZWZ0IG9mIHJpZ2h0LWRvY2tlZCByYWRhciBwYW5lbFxuICAgICAgY29uc3QgdXNhYmxlVyA9IE1hdGgubWF4KDI2MCwgd2lkdGggLSAyNTYpO1xuICAgICAgdGhpcy5jeCA9IHVzYWJsZVcgKiAwLjU7XG4gICAgICB0aGlzLmN5ID0gaGVpZ2h0ICogMC41NDtcbiAgICAgIHRoaXMuZ2FsYXh5UmFkaXVzUHggPSBNYXRoLm1pbih1c2FibGVXICogMC40NCwgKGhlaWdodCAtIDc2KSAqIDAuNDYpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBEZXNrdG9wICYgZWRpdG9yIHBhbmU6IHNsaWdodCBsZWZ0IG9mZnNldCB3aGVuIG5hcnJvdyBzbyByYWRhciBwYW5lbCBuZXZlciBjcm93ZHMgdGhlIHJpbVxuICAgICAgY29uc3QgbmFycm93RGVza3RvcCA9IHdpZHRoIDwgMTA1MDtcbiAgICAgIHRoaXMuY3ggPSBuYXJyb3dEZXNrdG9wID8gd2lkdGggKiAwLjQyIDogd2lkdGggKiAwLjQ2O1xuICAgICAgdGhpcy5jeSA9IGhlaWdodCAqIDAuNTI7XG4gICAgICB0aGlzLmdhbGF4eVJhZGl1c1B4ID0gTWF0aC5taW4od2lkdGggKiAwLjM2LCAoaGVpZ2h0IC0gOTYpICogMC40Nik7XG4gICAgfVxuXG4gICAgdGhpcy5nYWxheHlSYWRpdXNQeCA9IE1hdGgubWF4KDEyMCwgdGhpcy5nYWxheHlSYWRpdXNQeCk7XG4gICAgY29uc3QgYmdEaWFtZXRlciA9IHRoaXMuZ2FsYXh5UmFkaXVzUHggKiAyLjE1O1xuICAgIHRoaXMuZ2FsYXh5SW1hZ2Uuc2V0UG9zaXRpb24odGhpcy5jeCwgdGhpcy5jeSkuc2V0RGlzcGxheVNpemUoYmdEaWFtZXRlciwgYmdEaWFtZXRlcik7XG4gICAgdGhpcy5naHpSaW5nSW1hZ2VcbiAgICAgIC5zZXRQb3NpdGlvbih0aGlzLmN4LCB0aGlzLmN5KVxuICAgICAgLnNldERpc3BsYXlTaXplKHRoaXMuZ2FsYXh5UmFkaXVzUHggKiAyLCB0aGlzLmdhbGF4eVJhZGl1c1B4ICogMik7XG5cbiAgICAvLyBQb3NpdGlvbiBrbHkgYXhpcyBsYWJlbHNcbiAgICBjb25zdCBsYWJlbFJhZGlpID0gWzEwLCAyMCwgMzAsIDQwXTtcbiAgICBsYWJlbFJhZGlpLmZvckVhY2goKHIsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgbGJsID0gdGhpcy5rbHlMYWJlbHNbaWR4XTtcbiAgICAgIGlmICghbGJsKSByZXR1cm47XG4gICAgICBjb25zdCBweCA9IHRoaXMuY3ggKyAociAvIE1BWF9HQUxBWFlfS0xZKSAqIHRoaXMuZ2FsYXh5UmFkaXVzUHg7XG4gICAgICBsYmwuc2V0UG9zaXRpb24ocHgsIHRoaXMuY3kgKyA1KTtcbiAgICB9KTtcblxuICAgIC8vIFJlcG9zaXRpb24gc3RhdGljIGNlbGVzdGlhbCBzcHJpdGVzXG4gICAgdGhpcy5zeW5jU3RhdGljU3ByaXRlUG9zaXRpb25zKCk7XG4gIH1cblxuICBwcml2YXRlIGtseVRvU2NyZWVuKGtseVg6IG51bWJlciwga2x5WTogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCBzY2FsZSA9IHRoaXMuZ2FsYXh5UmFkaXVzUHggLyBNQVhfR0FMQVhZX0tMWTtcbiAgICByZXR1cm4ge1xuICAgICAgeDogdGhpcy5jeCArIGtseVggKiBzY2FsZSxcbiAgICAgIHk6IHRoaXMuY3kgKyBrbHlZICogc2NhbGUsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc2NyZWVuVG9LbHkoc3g6IG51bWJlciwgc3k6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgY29uc3Qgc2NhbGUgPSB0aGlzLmdhbGF4eVJhZGl1c1B4IC8gTUFYX0dBTEFYWV9LTFk7XG4gICAgbGV0IGt4ID0gKHN4IC0gdGhpcy5jeCkgLyBzY2FsZTtcbiAgICBsZXQga3kgPSAoc3kgLSB0aGlzLmN5KSAvIHNjYWxlO1xuICAgIGNvbnN0IHIgPSBNYXRoLmh5cG90KGt4LCBreSk7XG4gICAgaWYgKHIgPiBNQVhfR0FMQVhZX0tMWSkge1xuICAgICAga3ggPSAoa3ggLyByKSAqIE1BWF9HQUxBWFlfS0xZO1xuICAgICAga3kgPSAoa3kgLyByKSAqIE1BWF9HQUxBWFlfS0xZO1xuICAgIH1cbiAgICByZXR1cm4geyB4OiBreCwgeToga3kgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1N0YXRpY1Nwcml0ZVBvc2l0aW9ucygpOiB2b2lkIHtcbiAgICBjb25zdCBiYXNlVW5pdCA9IE1hdGgubWF4KDIyLCB0aGlzLmdhbGF4eVJhZGl1c1B4ICogMC4wOTUpO1xuXG4gICAgZm9yIChjb25zdCBzbiBvZiB0aGlzLnJlbW5hbnRzKSB7XG4gICAgICBjb25zdCBzcCA9IHRoaXMucmVtbmFudFNwcml0ZXMuZ2V0KHNuLmlkKTtcbiAgICAgIGlmICghc3ApIGNvbnRpbnVlO1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5rbHlUb1NjcmVlbihNYXRoLmNvcyhzbi5hbmdsZVJhZCkgKiBzbi5yYWRpdXNLbHksIE1hdGguc2luKHNuLmFuZ2xlUmFkKSAqIHNuLnJhZGl1c0tseSk7XG4gICAgICBzcC5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkpLnNldERpc3BsYXlTaXplKGJhc2VVbml0ICogMS4wNSwgYmFzZVVuaXQgKiAxLjA1KTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IG51ciBvZiB0aGlzLm51cnNlcmllcykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLm51cnNlcnlTcHJpdGVzLmdldChudXIuaWQpO1xuICAgICAgaWYgKCFzcCkgY29udGludWU7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmtseVRvU2NyZWVuKE1hdGguY29zKG51ci5hbmdsZVJhZCkgKiBudXIucmFkaXVzS2x5LCBNYXRoLnNpbihudXIuYW5nbGVSYWQpICogbnVyLnJhZGl1c0tseSk7XG4gICAgICBzcC5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkpLnNldERpc3BsYXlTaXplKGJhc2VVbml0ICogMS4xNSwgYmFzZVVuaXQgKiAxLjE1KTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IHN5cyBvZiB0aGlzLnN5c3RlbXMpIHtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5zeXN0ZW1TcHJpdGVzLmdldChzeXMuaWQpO1xuICAgICAgaWYgKCFzcCkgY29udGludWU7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmtseVRvU2NyZWVuKE1hdGguY29zKHN5cy5hbmdsZVJhZCkgKiBzeXMucmFkaXVzS2x5LCBNYXRoLnNpbihzeXMuYW5nbGVSYWQpICogc3lzLnJhZGl1c0tseSk7XG4gICAgICBjb25zdCBzaXplID0gc3lzLmlzU29sID8gYmFzZVVuaXQgKiAxLjA4IDogYmFzZVVuaXQgKiAwLjg4O1xuICAgICAgc3Auc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KS5zZXREaXNwbGF5U2l6ZShzaXplLCBzaXplKTtcbiAgICB9XG5cbiAgICBjb25zdCBwcm9iZVNpemUgPSBNYXRoLm1heCgyOCwgdGhpcy5nYWxheHlSYWRpdXNQeCAqIDAuMTMpO1xuICAgIHRoaXMucHJvYmVTcHJpdGUuc2V0RGlzcGxheVNpemUocHJvYmVTaXplLCBwcm9iZVNpemUpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDdXJzb3JGcm9tU2NyZWVuKHN4OiBudW1iZXIsIHN5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBrbHkgPSB0aGlzLnNjcmVlblRvS2x5KHN4LCBzeSk7XG4gICAgdGhpcy5jdXJzb3JLbHlYID0ga2x5Lng7XG4gICAgdGhpcy5jdXJzb3JLbHlZID0ga2x5Lnk7XG4gICAgdGhpcy5yZWZyZXNoVGVsZW1ldHJ5KCk7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hUZWxlbWV0cnkoKTogdm9pZCB7XG4gICAgY29uc3QgciA9IE1hdGguaHlwb3QodGhpcy5jdXJzb3JLbHlYLCB0aGlzLmN1cnNvcktseVkpO1xuICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5hdGFuMih0aGlzLmN1cnNvcktseVksIHRoaXMuY3Vyc29yS2x5WCk7XG4gICAgdGhpcy5sYXN0U2FtcGxlID0gc2FtcGxlU2VjdG9yKHIsIGFuZ2xlLCB0aGlzLnJlbW5hbnRzKTtcbiAgICBjb25zdCBzY3JhbWJsZWQgPSB0aGlzLmlzUG9pbnRTY3JhbWJsZWQodGhpcy5jdXJzb3JLbHlYLCB0aGlzLmN1cnNvcktseVkpO1xuICAgIHRoaXMudWkudXBkYXRlVGVsZW1ldHJ5KHRoaXMubGFzdFNhbXBsZSwgdGhpcy5wbG90RG90cywgc2NyYW1ibGVkKTtcbiAgfVxuXG4gIHByaXZhdGUgaXNQb2ludFNjcmFtYmxlZChreDogbnVtYmVyLCBreTogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKCF0aGlzLmJ1cnN0LmFjdGl2ZSkgcmV0dXJuIGZhbHNlO1xuICAgIHJldHVybiBNYXRoLmh5cG90KGt4IC0gdGhpcy5idXJzdC54Tm9ybSwga3kgLSB0aGlzLmJ1cnN0LnlOb3JtKSA8PSB0aGlzLmJ1cnN0LnJhZGl1c0tseTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U2NhblJhZGl1c0tseSgpOiBudW1iZXIge1xuICAgIHJldHVybiA0LjYgKyB0aGlzLnNhdmUudXBncmFkZXMud2lkZV9taXJyb3IgKiAxLjU7XG4gIH1cblxuICBwcml2YXRlIGdldFJwTXVsdGlwbGllcigpOiBudW1iZXIge1xuICAgIHJldHVybiAxICsgdGhpcy5zYXZlLnVwZ3JhZGVzLnNwZWN0cm9ncmFwaCAqIDAuMztcbiAgfVxuXG4gIHB1YmxpYyBzY2FuQXRLbHkocmFkaXVzS2x5OiBudW1iZXIsIGFuZ2xlUmFkID0gMCk6IHZvaWQge1xuICAgIGNvbnN0IGt4ID0gTWF0aC5jb3MoYW5nbGVSYWQpICogcmFkaXVzS2x5O1xuICAgIGNvbnN0IGt5ID0gTWF0aC5zaW4oYW5nbGVSYWQpICogcmFkaXVzS2x5O1xuICAgIHRoaXMuY3Vyc29yS2x5WCA9IGt4O1xuICAgIHRoaXMuY3Vyc29yS2x5WSA9IGt5O1xuICAgIHRoaXMucHJvYmVLbHlYID0ga3g7XG4gICAgdGhpcy5wcm9iZUtseVkgPSBreTtcbiAgICB0aGlzLnBlcmZvcm1TY2FuQXQoa3gsIGt5KTtcbiAgfVxuXG4gIHByaXZhdGUgcGVyZm9ybVNjYW5BdChreDogbnVtYmVyLCBreTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcmFkaXVzS2x5ID0gTWF0aC5oeXBvdChreCwga3kpO1xuICAgIGNvbnN0IGFuZ2xlUmFkID0gTWF0aC5hdGFuMihreSwga3gpO1xuICAgIGNvbnN0IHNhbXBsZSA9IHNhbXBsZVNlY3RvcihyYWRpdXNLbHksIGFuZ2xlUmFkLCB0aGlzLnJlbW5hbnRzKTtcbiAgICB0aGlzLmxhc3RTYW1wbGUgPSBzYW1wbGU7XG5cbiAgICBpZiAodGhpcy5pc1BvaW50U2NyYW1ibGVkKGt4LCBreSkpIHtcbiAgICAgIGdhbWVBdWRpby5wbGF5SGF6YXJkQWxlcnQoKTtcbiAgICAgIHRoaXMuc3Bhd25QdWxzZShreCwga3ksIDB4ZjQzZjVlLCB0aGlzLmdhbGF4eVJhZGl1c1B4ICogMC4xNCwgMC41NSk7XG4gICAgICB0aGlzLnVpLnNob3dUb2FzdCgnUmVhZGluZ3Mgc2NyYW1ibGVkIGJ5IENvc21pYyBSYXkgQnVyc3QhIFRhcCBSZWNhbGlicmF0ZSBTaGllbGQuJywgJ2NvcmFsJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3Qgc2NhblJhbmdlS2x5ID0gdGhpcy5nZXRTY2FuUmFkaXVzS2x5KCk7XG4gICAgY29uc3Qgc2NhblB4ID0gKHNjYW5SYW5nZUtseSAvIE1BWF9HQUxBWFlfS0xZKSAqIHRoaXMuZ2FsYXh5UmFkaXVzUHg7XG4gICAgY29uc3QgcnBNdWx0ID0gdGhpcy5nZXRScE11bHRpcGxpZXIoKTtcblxuICAgIC8vIEJhc2UgcmFkYXIgcGluZyB2aXN1YWwgKyBzb3VuZFxuICAgIGdhbWVBdWRpby5wbGF5U2NhblBpbmcoKTtcbiAgICB0aGlzLnNwYXduUHVsc2Uoa3gsIGt5LCAweDM4YmRmOCwgc2NhblB4ICogMS4zNSwgMC42NSk7XG5cbiAgICB0aGlzLnNhdmUudG90YWxTZWN0b3JzQ2hhcnRlZCArPSAxO1xuICAgIHRoaXMucGxvdERvdHMucHVzaCh7XG4gICAgICByYWRpdXNLbHk6IHNhbXBsZS5yYWRpdXNLbHksXG4gICAgICBtZXRhbGxpY2l0eURleDogc2FtcGxlLm1ldGFsbGljaXR5RGV4LFxuICAgICAgcmFkaWF0aW9uUGN0OiBzYW1wbGUucmFkaWF0aW9uUGN0LFxuICAgICAgem9uZTogc2FtcGxlLnpvbmUsXG4gICAgfSk7XG4gICAgaWYgKHRoaXMucGxvdERvdHMubGVuZ3RoID4gNDgpIHtcbiAgICAgIHRoaXMucGxvdERvdHMuc2hpZnQoKTtcbiAgICB9XG5cbiAgICBsZXQgZm91bmRTcGVjaWFsID0gZmFsc2U7XG5cbiAgICAvLyAxLiBDaGVjayBSb2d1ZSBFeG9wbGFuZXRzIGluc2lkZSBzY2FuIHJhZGl1c1xuICAgIGZvciAoY29uc3Qgcm9ndWUgb2YgdGhpcy5yb2d1ZXMpIHtcbiAgICAgIGlmIChyb2d1ZS5zY2FubmVkKSBjb250aW51ZTtcbiAgICAgIGlmIChNYXRoLmh5cG90KHJvZ3VlLnhOb3JtIC0ga3gsIHJvZ3VlLnlOb3JtIC0ga3kpIDw9IHNjYW5SYW5nZUtseSArIDIuMikge1xuICAgICAgICByb2d1ZS5zY2FubmVkID0gdHJ1ZTtcbiAgICAgICAgZm91bmRTcGVjaWFsID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zYXZlLnJvZ3Vlc1NjYW5uZWQgKz0gMTtcbiAgICAgICAgY29uc3QgcmV3YXJkID0gTWF0aC5yb3VuZCg0NSAqIHJwTXVsdCk7XG4gICAgICAgIHRoaXMuYWRkUnAocmV3YXJkKTtcbiAgICAgICAgZ2FtZUF1ZGlvLnBsYXlSb2d1ZUNhdGNoKCk7XG4gICAgICAgIHRoaXMuc3Bhd25QdWxzZShyb2d1ZS54Tm9ybSwgcm9ndWUueU5vcm0sIDB4YzA4NGZjLCBzY2FuUHggKiAxLjksIDAuOTUpO1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdMYWJlbChyb2d1ZS54Tm9ybSwgcm9ndWUueU5vcm0sIGAke3JvZ3VlLm5hbWV9ICske3Jld2FyZH0gUlBgLCAnI2U5ZDVmZicpO1xuICAgICAgICB0aGlzLnVpLnNob3dUb2FzdChgVHJhY2tlZCBSb2d1ZSBFeG9wbGFuZXQgJHtyb2d1ZS5uYW1lfSEgKyR7cmV3YXJkfSBSUGAsICd2aW9sZXQnKTtcbiAgICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ3JvZ3VlX2V4b3BsYW5ldCcpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIENoZWNrIFN0ZWxsYXIgTnVyc2VyaWVzIGluc2lkZSBzY2FuIHJhZGl1c1xuICAgIGZvciAoY29uc3QgbnVyIG9mIHRoaXMubnVyc2VyaWVzKSB7XG4gICAgICBpZiAobnVyLnNjYW5uZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgbnggPSBNYXRoLmNvcyhudXIuYW5nbGVSYWQpICogbnVyLnJhZGl1c0tseTtcbiAgICAgIGNvbnN0IG55ID0gTWF0aC5zaW4obnVyLmFuZ2xlUmFkKSAqIG51ci5yYWRpdXNLbHk7XG4gICAgICBpZiAoTWF0aC5oeXBvdChueCAtIGt4LCBueSAtIGt5KSA8PSBzY2FuUmFuZ2VLbHkgKyAxLjgpIHtcbiAgICAgICAgbnVyLnNjYW5uZWQgPSB0cnVlO1xuICAgICAgICBmb3VuZFNwZWNpYWwgPSB0cnVlO1xuICAgICAgICB0aGlzLnNhdmUubnVyc2VyaWVzU2Nhbm5lZCArPSAxO1xuICAgICAgICBjb25zdCByZXdhcmQgPSBNYXRoLnJvdW5kKDM1ICogcnBNdWx0KTtcbiAgICAgICAgdGhpcy5hZGRScChyZXdhcmQpO1xuICAgICAgICBnYW1lQXVkaW8ucGxheU51cnNlcnlEaXNjb3ZlcigpO1xuICAgICAgICB0aGlzLnNwYXduUHVsc2UobngsIG55LCAweGY0NzJiNiwgc2NhblB4ICogMS44LCAwLjk1KTtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nTGFiZWwobngsIG55LCBgJHtudXIubmFtZX0gKCR7bnVyLnN0YXJDb3VudH0gbmV3Ym9ybiBzdGFycykgKyR7cmV3YXJkfSBSUGAsICcjZmJjZmU4Jyk7XG4gICAgICAgIHRoaXMudWkuc2hvd1RvYXN0KGBTdGVsbGFyIE51cnNlcnkgc2Nhbm5lZDogJHtudXIubmFtZX0hICske3Jld2FyZH0gUlBgLCAndmlvbGV0Jyk7XG4gICAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCdzdGVsbGFyX251cnNlcnknKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBDaGVjayBTdGFyIFN5c3RlbXMgaW5zaWRlIHNjYW4gcmFkaXVzXG4gICAgbGV0IGNoYXJ0ZWRIYWJpdGFibGVIZXJlID0gZmFsc2U7XG4gICAgZm9yIChjb25zdCBzeXMgb2YgdGhpcy5zeXN0ZW1zKSB7XG4gICAgICBpZiAoc3lzLmNoYXJ0ZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgc3ggPSBNYXRoLmNvcyhzeXMuYW5nbGVSYWQpICogc3lzLnJhZGl1c0tseTtcbiAgICAgIGNvbnN0IHN5ID0gTWF0aC5zaW4oc3lzLmFuZ2xlUmFkKSAqIHN5cy5yYWRpdXNLbHk7XG4gICAgICBpZiAoTWF0aC5oeXBvdChzeCAtIGt4LCBzeSAtIGt5KSA8PSBzY2FuUmFuZ2VLbHkpIHtcbiAgICAgICAgc3lzLmNoYXJ0ZWQgPSB0cnVlO1xuICAgICAgICBmb3VuZFNwZWNpYWwgPSB0cnVlO1xuXG4gICAgICAgIGlmIChzeXMuem9uZSA9PT0gJ2hhYml0YWJsZScpIHtcbiAgICAgICAgICBjaGFydGVkSGFiaXRhYmxlSGVyZSA9IHRydWU7XG4gICAgICAgICAgdGhpcy5zYXZlLmhhYml0YWJsZUNoYXJ0ZWQgKz0gMTtcbiAgICAgICAgICBpZiAoc3lzLmlzU29sKSB7XG4gICAgICAgICAgICB0aGlzLnNhdmUuc29sRm91bmQgPSB0cnVlO1xuICAgICAgICAgIH1cbiAgICAgICAgICBjb25zdCBzcCA9IHRoaXMuc3lzdGVtU3ByaXRlcy5nZXQoc3lzLmlkKTtcbiAgICAgICAgICBpZiAoc3ApIHtcbiAgICAgICAgICAgIHNwLnNldFZpc2libGUodHJ1ZSkuc2V0U2NhbGUoMC4wNSk7XG4gICAgICAgICAgICBjb25zdCB0YXJnZXRTaXplID0gKHN5cy5pc1NvbCA/IDEuMDggOiAwLjg4KSAqIE1hdGgubWF4KDIyLCB0aGlzLmdhbGF4eVJhZGl1c1B4ICogMC4wOTUpO1xuICAgICAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICAgICAgdGFyZ2V0czogc3AsXG4gICAgICAgICAgICAgIGRpc3BsYXlXaWR0aDogdGFyZ2V0U2l6ZSxcbiAgICAgICAgICAgICAgZGlzcGxheUhlaWdodDogdGFyZ2V0U2l6ZSxcbiAgICAgICAgICAgICAgZHVyYXRpb246IDQyMCxcbiAgICAgICAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICB9XG4gICAgICAgICAgY29uc3QgcmV3YXJkID0gTWF0aC5yb3VuZCgoc3lzLmlzU29sID8gNTAgOiAzMCkgKiBycE11bHQpO1xuICAgICAgICAgIHRoaXMuYWRkUnAocmV3YXJkKTtcbiAgICAgICAgICAvLyBTb290aGluZyBncmVlbiBiZWFjb24gcHVsc2UgKyBzb2Z0IGNoaW1lIVxuICAgICAgICAgIHRoaXMuc3Bhd25QdWxzZShzeCwgc3ksIDB4MzRkMzk5LCBzY2FuUHggKiAyLjIsIDEuMTUsIDMuMik7XG4gICAgICAgICAgdGhpcy5zcGF3blB1bHNlKHN4LCBzeSwgMHg2ZWU3YjcsIHNjYW5QeCAqIDEuNCwgMC44NSwgMi4wKTtcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdMYWJlbChzeCwgc3ksIGAke3N5cy5uYW1lfSArJHtyZXdhcmR9IFJQYCwgJyM2ZWU3YjcnKTtcbiAgICAgICAgICB0aGlzLnVpLnNob3dUb2FzdChcbiAgICAgICAgICAgIHN5cy5pc1NvbFxuICAgICAgICAgICAgICA/IGBIb21lIEZvdW5kISBTb2wgKE91ciBTdW4gJiBFYXJ0aCkgYXQgMjYuMCBrbHkhICske3Jld2FyZH0gUlBgXG4gICAgICAgICAgICAgIDogYEhhYml0YWJsZSBXb3JsZCBDaGFydGVkOiAke3N5cy5uYW1lfSEgKyR7cmV3YXJkfSBSUGAsXG4gICAgICAgICAgICAnZW1lcmFsZCdcbiAgICAgICAgICApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNvbnN0IHJld2FyZCA9IE1hdGgucm91bmQoMTAgKiBycE11bHQpO1xuICAgICAgICAgIHRoaXMuYWRkUnAocmV3YXJkKTtcbiAgICAgICAgICBjb25zdCBjb2xvciA9IHN5cy56b25lID09PSAnY29yZV9zdGVyaWxpemVkJyA/IDB4ZmI3MTg1IDogMHgzOGJkZjg7XG4gICAgICAgICAgdGhpcy5zcGF3blB1bHNlKHN4LCBzeSwgY29sb3IsIHNjYW5QeCAqIDEuMiwgMC42NSk7XG4gICAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nTGFiZWwoc3gsIHN5LCBgJHtzeXMubmFtZX0gKyR7cmV3YXJkfSBSUGAsIHN5cy56b25lID09PSAnY29yZV9zdGVyaWxpemVkJyA/ICcjZmRhNGFmJyA6ICcjN2RkM2ZjJyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBJZiBwbGF5ZXIgc2Nhbm5lZCBvcGVuIGhhYml0YWJsZSByaW5nIHNwYWNlIChubyBwcmUtcGxhY2VkIHN5c3RlbSByaWdodCB1bmRlcm5lYXRoKSwgc3RpbGwgcmV3YXJkIGRpc2NvdmVyeSFcbiAgICBpZiAoY2hhcnRlZEhhYml0YWJsZUhlcmUpIHtcbiAgICAgIGdhbWVBdWRpby5wbGF5SGFiaXRhYmxlQ2hpbWUoKTtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCdnaHpfb3ZlcnZpZXcnKTtcbiAgICAgIGlmIChuYXZpZ2F0b3IudmlicmF0ZSkgbmF2aWdhdG9yLnZpYnJhdGUoMTUpO1xuICAgIH0gZWxzZSBpZiAoIWZvdW5kU3BlY2lhbCkge1xuICAgICAgaWYgKHNhbXBsZS56b25lID09PSAnaGFiaXRhYmxlJykge1xuICAgICAgICBjb25zdCByZXdhcmQgPSBNYXRoLnJvdW5kKDEyICogcnBNdWx0KTtcbiAgICAgICAgdGhpcy5hZGRScChyZXdhcmQpO1xuICAgICAgICBnYW1lQXVkaW8ucGxheUhhYml0YWJsZUNoaW1lKCk7XG4gICAgICAgIHRoaXMuc3Bhd25QdWxzZShreCwga3ksIDB4MzRkMzk5LCBzY2FuUHggKiAxLjc1LCAxLjAsIDIuNik7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ0xhYmVsKGt4LCBreSwgYEhhYml0YWJsZSBDb3JyaWRvciArJHtyZXdhcmR9IFJQYCwgJyM2ZWU3YjcnKTtcbiAgICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ2doel9vdmVydmlldycpO1xuICAgICAgfSBlbHNlIGlmIChzYW1wbGUuem9uZSA9PT0gJ2NvcmVfc3RlcmlsaXplZCcpIHtcbiAgICAgICAgY29uc3QgcmV3YXJkID0gTWF0aC5yb3VuZCg2ICogcnBNdWx0KTtcbiAgICAgICAgdGhpcy5hZGRScChyZXdhcmQpO1xuICAgICAgICBnYW1lQXVkaW8ucGxheUhhemFyZEFsZXJ0KCk7XG4gICAgICAgIHRoaXMuc3Bhd25QdWxzZShreCwga3ksIDB4ZmI3MTg1LCBzY2FuUHggKiAxLjI1LCAwLjcpO1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdMYWJlbChreCwga3ksIGBIaWdoIFJhZGlhdGlvbiAoJHtzYW1wbGUucmFkaWF0aW9uUGN0fSUpICske3Jld2FyZH0gUlBgLCAnI2ZkYTRhZicpO1xuICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgnc3VwZXJub3ZhX3JhZGlhdGlvbicpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgcmV3YXJkID0gTWF0aC5yb3VuZCg2ICogcnBNdWx0KTtcbiAgICAgICAgdGhpcy5hZGRScChyZXdhcmQpO1xuICAgICAgICBnYW1lQXVkaW8ucGxheUhhemFyZEFsZXJ0KCk7XG4gICAgICAgIHRoaXMuc3Bhd25QdWxzZShreCwga3ksIDB4MzhiZGY4LCBzY2FuUHggKiAxLjI1LCAwLjcpO1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdMYWJlbChreCwga3ksIGBMb3cgTWV0YWxzICgke3NhbXBsZS5tZXRhbGxpY2l0eURleC50b0ZpeGVkKDIpfSkgKyR7cmV3YXJkfSBSUGAsICcjN2RkM2ZjJyk7XG4gICAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCdtZXRhbGxpY2l0eScpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBUcmlnZ2VyIHpvbmUgY29uY2VwdCBpZiBhIGNvcmUgb3IgcmltIHN5c3RlbSB3YXMgY2hhcnRlZFxuICAgICAgaWYgKHNhbXBsZS56b25lID09PSAnY29yZV9zdGVyaWxpemVkJykgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ3N1cGVybm92YV9yYWRpYXRpb24nKTtcbiAgICAgIGlmIChzYW1wbGUuem9uZSA9PT0gJ3JpbV9tZXRhbF9wb29yJykgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ21ldGFsbGljaXR5Jyk7XG4gICAgfVxuXG4gICAgLy8gUHJvbXB0IHRlbGVzY29wZSB1cGdyYWRlcyBjb25jZXB0IG9uY2UgcGxheWVyIGVhcm5zID49IDUwIFJQXG4gICAgaWYgKHRoaXMuc2F2ZS5ycCA+PSA1MCkge1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ3RlbGVzY29wZV91cGdyYWRlcycpO1xuICAgIH1cblxuICAgIC8vIEFkdmFuY2UgaW50ZXJhY3RpdmUgb25ib2FyZGluZyB0dXRvcmlhbFxuICAgIHRoaXMuYWR2YW5jZVR1dG9yaWFsSWZNYXRjaGVkKHNhbXBsZS56b25lKTtcblxuICAgIC8vIENoZWNrIGFjdGl2ZSBib3VudHkgY29tcGxldGlvblxuICAgIHRoaXMuY2hlY2tCb3VudGllcygpO1xuXG4gICAgdGhpcy51aS51cGRhdGVIdWQodGhpcy5zYXZlKTtcbiAgICB0aGlzLnJlZnJlc2hUZWxlbWV0cnkoKTtcbiAgICBwZXJzaXN0U3VydmV5U2F2ZSh0aGlzLnNhdmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlVHV0b3JpYWxJZk1hdGNoZWQoem9uZTogU2VjdG9yU2FtcGxlWyd6b25lJ10pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zYXZlLnR1dG9yaWFsRG9uZSkgcmV0dXJuO1xuICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1t0aGlzLnR1dG9yaWFsU3RlcF07XG4gICAgaWYgKCFzdGVwKSByZXR1cm47XG5cbiAgICBpZiAoc3RlcC50YXJnZXRab25lID09PSAnYW55JyB8fCBzdGVwLnRhcmdldFpvbmUgPT09IHpvbmUpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwICs9IDE7XG4gICAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPj0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSkge1xuICAgICAgICAvLyBTaG93IGZpbmFsIGNvbmdyYXR1bGF0b3J5IGJhbm5lciBicmllZmx5LCB0aGVuIGNvbXBsZXRlXG4gICAgICAgIHRoaXMudWkudXBkYXRlVHV0b3JpYWwodGhpcy50dXRvcmlhbFN0ZXAsIGZhbHNlKTtcbiAgICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDQyMDAsICgpID0+IHtcbiAgICAgICAgICB0aGlzLmNvbXBsZXRlVHV0b3JpYWwoKTtcbiAgICAgICAgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnVpLnVwZGF0ZVR1dG9yaWFsKHRoaXMudHV0b3JpYWxTdGVwLCBmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQ29uY2VwdE9uY2UoaWQ6IENvbmNlcHRJZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNhdmUuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKGlkKSkgcmV0dXJuO1xuICAgIHRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMucHVzaChpZCk7XG4gICAgdGhpcy51aS5xdWV1ZUNvbmNlcHQoaWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZGRScChhbW91bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2F2ZS5ycCArPSBhbW91bnQ7XG4gICAgdGhpcy5zYXZlLnRvdGFsUnBFYXJuZWQgKz0gYW1vdW50O1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja0JvdW50aWVzKCk6IHZvaWQge1xuICAgIGNvbnN0IGJvdW50eSA9IEJPVU5USUVTW3RoaXMuc2F2ZS5hY3RpdmVCb3VudHlJbmRleF07XG4gICAgaWYgKCFib3VudHkpIHJldHVybjtcblxuICAgIGxldCBjdXJyZW50ID0gMDtcbiAgICBzd2l0Y2ggKGJvdW50eS5tZXRyaWMpIHtcbiAgICAgIGNhc2UgJ2hhYml0YWJsZV9jaGFydGVkJzpcbiAgICAgICAgY3VycmVudCA9IHRoaXMuc2F2ZS5oYWJpdGFibGVDaGFydGVkO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ251cnNlcmllc19zY2FubmVkJzpcbiAgICAgICAgY3VycmVudCA9IHRoaXMuc2F2ZS5udXJzZXJpZXNTY2FubmVkO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3JvZ3Vlc19zY2FubmVkJzpcbiAgICAgICAgY3VycmVudCA9IHRoaXMuc2F2ZS5yb2d1ZXNTY2FubmVkO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2J1cnN0c19yZWNhbGlicmF0ZWQnOlxuICAgICAgICBjdXJyZW50ID0gdGhpcy5zYXZlLmJ1cnN0c1JlY2FsaWJyYXRlZDtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdzb2xfZm91bmQnOlxuICAgICAgICBjdXJyZW50ID0gdGhpcy5zYXZlLnNvbEZvdW5kID8gMSA6IDA7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAndG90YWxfc2VjdG9ycyc6XG4gICAgICAgIGN1cnJlbnQgPSB0aGlzLnNhdmUudG90YWxTZWN0b3JzQ2hhcnRlZDtcbiAgICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgaWYgKGN1cnJlbnQgPj0gYm91bnR5LnRhcmdldCkge1xuICAgICAgdGhpcy5hZGRScChib3VudHkucmV3YXJkUnApO1xuICAgICAgaWYgKCF0aGlzLnNhdmUuZWFybmVkQmFkZ2VzLmluY2x1ZGVzKGJvdW50eS5iYWRnZUlkKSkge1xuICAgICAgICB0aGlzLnNhdmUuZWFybmVkQmFkZ2VzLnB1c2goYm91bnR5LmJhZGdlSWQpO1xuICAgICAgfVxuICAgICAgdGhpcy5zYXZlLmFjdGl2ZUJvdW50eUluZGV4ICs9IDE7XG4gICAgICBnYW1lQXVkaW8ucGxheUJhZGdlRmFuZmFyZSgpO1xuICAgICAgdGhpcy51aS5zaG93VG9hc3QoYEJvdW50eSBDb21wbGV0ZTogJHtib3VudHkudGl0bGV9ISArJHtib3VudHkucmV3YXJkUnB9IFJQICYgTmV3IEJhZGdlIWAsICdnb2xkJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwdXJjaGFzZVVwZ3JhZGUoaWQ6IFVwZ3JhZGVJZCk6IHZvaWQge1xuICAgIGNvbnN0IGRlZiA9IFVQR1JBREVTLmZpbmQoKHUpID0+IHUuaWQgPT09IGlkKTtcbiAgICBpZiAoIWRlZikgcmV0dXJuO1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuc2F2ZS51cGdyYWRlc1tpZF07XG4gICAgaWYgKGx2bCA+PSBkZWYubWF4TGV2ZWwpIHJldHVybjtcbiAgICBjb25zdCBjb3N0ID0gZ2V0VXBncmFkZUNvc3QoZGVmLCBsdmwpO1xuICAgIGlmICh0aGlzLnNhdmUucnAgPCBjb3N0KSByZXR1cm47XG5cbiAgICB0aGlzLnNhdmUucnAgLT0gY29zdDtcbiAgICB0aGlzLnNhdmUudXBncmFkZXNbaWRdID0gbHZsICsgMTtcbiAgICBnYW1lQXVkaW8ucGxheVVwZ3JhZGVDaGltZSgpO1xuICAgIHRoaXMudWkuc2hvd1RvYXN0KGBVcGdyYWRlZCAke2RlZi5uYW1lfSB0byBMdiAke2x2bCArIDF9IWAsICdnb2xkJyk7XG4gICAgdGhpcy51aS51cGRhdGVIdWQodGhpcy5zYXZlKTtcbiAgICBwZXJzaXN0U3VydmV5U2F2ZSh0aGlzLnNhdmUpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQ29zbWljQnVyc3QoKTogdm9pZCB7XG4gICAgY29uc3QgYW5nbGUgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgY29uc3QgZGlzdCA9IDE2ICsgTWF0aC5yYW5kb20oKSAqIDE2O1xuICAgIGNvbnN0IGR1cmF0aW9uID0gTWF0aC5tYXgoNiwgMTMgLSB0aGlzLnNhdmUudXBncmFkZXMucmFkX3NoaWVsZCAqIDIuMik7XG4gICAgdGhpcy5idXJzdCA9IHtcbiAgICAgIGFjdGl2ZTogdHJ1ZSxcbiAgICAgIHhOb3JtOiBNYXRoLmNvcyhhbmdsZSkgKiBkaXN0LFxuICAgICAgeU5vcm06IE1hdGguc2luKGFuZ2xlKSAqIGRpc3QsXG4gICAgICByYWRpdXNLbHk6IDE4LFxuICAgICAgcmVtYWluaW5nU2VjOiBkdXJhdGlvbixcbiAgICAgIGR1cmF0aW9uU2VjOiBkdXJhdGlvbixcbiAgICB9O1xuICAgIGdhbWVBdWRpby5wbGF5Q29zbWljQnVyc3QoKTtcbiAgICB0aGlzLnVpLnVwZGF0ZUNvc21pY0J1cnN0KHRydWUsIGR1cmF0aW9uKTtcbiAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgnY29zbWljX3JheV9idXJzdCcpO1xuICAgIHRoaXMucmVmcmVzaFRlbGVtZXRyeSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWNhbGlicmF0ZUJ1cnN0KCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5idXJzdC5hY3RpdmUpIHJldHVybjtcbiAgICB0aGlzLmJ1cnN0LmFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuYnVyc3QucmVtYWluaW5nU2VjID0gMDtcbiAgICB0aGlzLmJ1cnN0Q29vbGRvd25TZWMgPSAyNiArIE1hdGgucmFuZG9tKCkgKiAxNDtcbiAgICB0aGlzLnNhdmUuYnVyc3RzUmVjYWxpYnJhdGVkICs9IDE7XG4gICAgY29uc3QgYm9udXMgPSBNYXRoLnJvdW5kKCgyNSArIHRoaXMuc2F2ZS51cGdyYWRlcy5yYWRfc2hpZWxkICogMTIpICogdGhpcy5nZXRScE11bHRpcGxpZXIoKSk7XG4gICAgdGhpcy5hZGRScChib251cyk7XG4gICAgZ2FtZUF1ZGlvLnBsYXlVcGdyYWRlQ2hpbWUoKTtcbiAgICB0aGlzLnNwYXduUHVsc2UodGhpcy5idXJzdC54Tm9ybSwgdGhpcy5idXJzdC55Tm9ybSwgMHgzNGQzOTksIHRoaXMuZ2FsYXh5UmFkaXVzUHggKiAwLjM1LCAwLjkpO1xuICAgIHRoaXMudWkudXBkYXRlQ29zbWljQnVyc3QoZmFsc2UsIDApO1xuICAgIHRoaXMudWkuc2hvd1RvYXN0KGBTaGllbGQgUmVjYWxpYnJhdGVkISBDb3NtaWMgc3RhdGljIGNsZWFyZWQgKCske2JvbnVzfSBSUClgLCAnZW1lcmFsZCcpO1xuICAgIHRoaXMuY2hlY2tCb3VudGllcygpO1xuICAgIHRoaXMudWkudXBkYXRlSHVkKHRoaXMuc2F2ZSk7XG4gICAgdGhpcy5yZWZyZXNoVGVsZW1ldHJ5KCk7XG4gICAgcGVyc2lzdFN1cnZleVNhdmUodGhpcy5zYXZlKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Sb2d1ZUV4b3BsYW5ldCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5yb2d1ZXMubGVuZ3RoID49IDIpIHJldHVybjtcbiAgICBjb25zdCBlZGdlQW5nbGUgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgY29uc3Qgc3RhcnRYID0gTWF0aC5jb3MoZWRnZUFuZ2xlKSAqIDQ2O1xuICAgIGNvbnN0IHN0YXJ0WSA9IE1hdGguc2luKGVkZ2VBbmdsZSkgKiA0NjtcbiAgICAvLyBBaW0gYWNyb3NzIHRoZSBtaWQtZGlza1xuICAgIGNvbnN0IHRhcmdldEFuZ2xlID0gZWRnZUFuZ2xlICsgTWF0aC5QSSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNztcbiAgICBjb25zdCBzcGVlZCA9IDIuNiArIE1hdGgucmFuZG9tKCkgKiAxLjE7XG4gICAgY29uc3QgaWQgPSBgcm9ndWUtJHtEYXRlLm5vdygpfS0ke01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIDk5OSl9YDtcbiAgICBjb25zdCBuYW1lcyA9IFsnTm9tYWQtNycsICdWZXNwZXJhJywgJ0RyaWZ0LTknLCAnQ2luZGVyJywgJ09vcnQtWCcsICdCb3JlYWxpcyddO1xuICAgIGNvbnN0IG5hbWUgPSBuYW1lc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBuYW1lcy5sZW5ndGgpXTtcblxuICAgIGNvbnN0IHJvZ3VlOiBSb2d1ZUV4b3BsYW5ldCA9IHtcbiAgICAgIGlkLFxuICAgICAgbmFtZSxcbiAgICAgIHhOb3JtOiBzdGFydFgsXG4gICAgICB5Tm9ybTogc3RhcnRZLFxuICAgICAgdnhOb3JtOiBNYXRoLmNvcyh0YXJnZXRBbmdsZSkgKiBzcGVlZCxcbiAgICAgIHZ5Tm9ybTogTWF0aC5zaW4odGFyZ2V0QW5nbGUpICogc3BlZWQsXG4gICAgICBzY2FubmVkOiBmYWxzZSxcbiAgICAgIGFnZVNlYzogMCxcbiAgICAgIG1heEFnZVNlYzogMjgsXG4gICAgfTtcbiAgICB0aGlzLnJvZ3Vlcy5wdXNoKHJvZ3VlKTtcblxuICAgIGNvbnN0IHNwID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3JvZ3VlX2V4b3BsYW5ldCcpLnNldERlcHRoKDgpO1xuICAgIGNvbnN0IHNpemUgPSBNYXRoLm1heCgyMiwgdGhpcy5nYWxheHlSYWRpdXNQeCAqIDAuMDkpO1xuICAgIHNwLnNldERpc3BsYXlTaXplKHNpemUsIHNpemUpO1xuICAgIHRoaXMucm9ndWVTcHJpdGVzLnNldChpZCwgc3ApO1xuXG4gICAgdGhpcy51aS5zaG93VG9hc3QoYFJvZ3VlIEV4b3BsYW5ldCAoJHtuYW1lfSkgZHJpZnRpbmcgdGhyb3VnaCB0aGUgZGlzayFgLCAndmlvbGV0Jyk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduUHVsc2UoXG4gICAgeE5vcm06IG51bWJlcixcbiAgICB5Tm9ybTogbnVtYmVyLFxuICAgIGNvbG9yOiBudW1iZXIsXG4gICAgbWF4UmFkaXVzUHg6IG51bWJlcixcbiAgICBkdXJhdGlvbjogbnVtYmVyLFxuICAgIGxpbmVXaWR0aCA9IDIuMlxuICApOiB2b2lkIHtcbiAgICB0aGlzLnB1bHNlUmluZ3MucHVzaCh7IHhOb3JtLCB5Tm9ybSwgYWdlOiAwLCBkdXJhdGlvbiwgbWF4UmFkaXVzUHgsIGNvbG9yLCBsaW5lV2lkdGggfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdMYWJlbCh4Tm9ybTogbnVtYmVyLCB5Tm9ybTogbnVtYmVyLCBtZXNzYWdlOiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBwb3MgPSB0aGlzLmtseVRvU2NyZWVuKHhOb3JtLCB5Tm9ybSk7XG4gICAgY29uc3QgdGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChwb3MueCwgcG9zLnkgLSAxNiwgbWVzc2FnZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHN0cm9rZTogJyMwMjA2MTcnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAuc2V0RGVwdGgoMTIpO1xuICAgIHRoaXMuZmxvYXRpbmdMYWJlbHMucHVzaCh7IHRleHQsIGFnZTogMCwgZHVyYXRpb246IDEuNiwgc3RhcnRZOiBwb3MueSAtIDE2IH0pO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICB0aGlzLnNpbVRpbWUgKz0gZHQ7XG5cbiAgICAvLyBHZW50bGUgcm90YXRpb24gb24gc3VwZXJub3ZhIHJlbW5hbnRzICYgYnJlYXRoaW5nIG9uIG51cnNlcmllc1xuICAgIGZvciAoY29uc3Qgc24gb2YgdGhpcy5yZW1uYW50cykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLnJlbW5hbnRTcHJpdGVzLmdldChzbi5pZCk7XG4gICAgICBpZiAoc3ApIHNwLnJvdGF0aW9uICs9IGR0ICogMC4yNTtcbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLm51cnNlcmllcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgbnVyID0gdGhpcy5udXJzZXJpZXNbaV07XG4gICAgICBjb25zdCBzcCA9IHRoaXMubnVyc2VyeVNwcml0ZXMuZ2V0KG51ci5pZCk7XG4gICAgICBpZiAoc3ApIHtcbiAgICAgICAgc3Aucm90YXRpb24gLT0gZHQgKiAwLjA4O1xuICAgICAgICBjb25zdCBwdWxzZSA9IDAuNzIgKyAwLjE2ICogTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMiArIGkpO1xuICAgICAgICBzcC5zZXRBbHBoYShudXIuc2Nhbm5lZCA/IDAuOTUgOiBwdWxzZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU21vb3RoIGtleWJvYXJkICYgaGFyZHdhcmUgZ2FtZXBhZCBtb3ZlbWVudFxuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycgJiYgIXRoaXMubW9kYWxQYXVzZWQpIHtcbiAgICAgIGxldCBteCA9IDA7XG4gICAgICBsZXQgbXkgPSAwO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycz8ubGVmdC5pc0Rvd24gfHwgdGhpcy53YXNkPy5BLmlzRG93bikgbXggLT0gMTtcbiAgICAgIGlmICh0aGlzLmN1cnNvcnM/LnJpZ2h0LmlzRG93biB8fCB0aGlzLndhc2Q/LkQuaXNEb3duKSBteCArPSAxO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycz8udXAuaXNEb3duIHx8IHRoaXMud2FzZD8uVy5pc0Rvd24pIG15IC09IDE7XG4gICAgICBpZiAodGhpcy5jdXJzb3JzPy5kb3duLmlzRG93biB8fCB0aGlzLndhc2Q/LlMuaXNEb3duKSBteSArPSAxO1xuXG4gICAgICBjb25zdCBnYW1lcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCkgPz8gW107XG4gICAgICBjb25zdCBwYWQgPSBnYW1lcGFkc1swXTtcbiAgICAgIGlmIChwYWQpIHtcbiAgICAgICAgaWYgKE1hdGguYWJzKHBhZC5heGVzWzBdID8/IDApID4gMC4yKSBteCArPSBwYWQuYXhlc1swXTtcbiAgICAgICAgaWYgKE1hdGguYWJzKHBhZC5heGVzWzFdID8/IDApID4gMC4yKSBteSArPSBwYWQuYXhlc1sxXTtcbiAgICAgIH1cblxuICAgICAgaWYgKG14ICE9PSAwIHx8IG15ICE9PSAwKSB7XG4gICAgICAgIGNvbnN0IGxlbiA9IE1hdGguaHlwb3QobXgsIG15KTtcbiAgICAgICAgY29uc3Qgc3BlZWRLbHkgPSAyNDtcbiAgICAgICAgdGhpcy5jdXJzb3JLbHlYICs9IChteCAvIGxlbikgKiBzcGVlZEtseSAqIGR0O1xuICAgICAgICB0aGlzLmN1cnNvcktseVkgKz0gKG15IC8gbGVuKSAqIHNwZWVkS2x5ICogZHQ7XG4gICAgICAgIGNvbnN0IHIgPSBNYXRoLmh5cG90KHRoaXMuY3Vyc29yS2x5WCwgdGhpcy5jdXJzb3JLbHlZKTtcbiAgICAgICAgaWYgKHIgPiBNQVhfR0FMQVhZX0tMWSkge1xuICAgICAgICAgIHRoaXMuY3Vyc29yS2x5WCA9ICh0aGlzLmN1cnNvcktseVggLyByKSAqIE1BWF9HQUxBWFlfS0xZO1xuICAgICAgICAgIHRoaXMuY3Vyc29yS2x5WSA9ICh0aGlzLmN1cnNvcktseVkgLyByKSAqIE1BWF9HQUxBWFlfS0xZO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMucmVmcmVzaFRlbGVtZXRyeSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFNtb290aGx5IGdsaWRlIFJlc2VhcmNoIFByb2JlIHRvd2FyZCBjdXJzb3JcbiAgICBjb25zdCBsZXJwID0gMSAtIE1hdGguZXhwKC1kdCAqIDEwKTtcbiAgICB0aGlzLnByb2JlS2x5WCArPSAodGhpcy5jdXJzb3JLbHlYIC0gdGhpcy5wcm9iZUtseVgpICogbGVycDtcbiAgICB0aGlzLnByb2JlS2x5WSArPSAodGhpcy5jdXJzb3JLbHlZIC0gdGhpcy5wcm9iZUtseVkpICogbGVycDtcblxuICAgIGNvbnN0IHByb2JlU2NyZWVuID0gdGhpcy5rbHlUb1NjcmVlbih0aGlzLnByb2JlS2x5WCwgdGhpcy5wcm9iZUtseVkpO1xuICAgIHRoaXMucHJvYmVTcHJpdGUuc2V0UG9zaXRpb24ocHJvYmVTY3JlZW4ueCwgcHJvYmVTY3JlZW4ueSk7XG4gICAgdGhpcy5wcm9iZVNwcml0ZS5zZXRWaXNpYmxlKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJyk7XG4gICAgdGhpcy5wcm9iZVNwcml0ZS5yb3RhdGlvbiA9IE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDEuNCkgKiAwLjE0O1xuXG4gICAgLy8gRHluYW1pYyBldmVudHMgKG9ubHkgYWZ0ZXIgdHV0b3JpYWwgb3IgMysgc2NhbnMsIGFuZCBwYXVzZWQgd2hpbGUgbW9kYWwgaXMgb3BlbilcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLm1vZGFsUGF1c2VkICYmICh0aGlzLnNhdmUudHV0b3JpYWxEb25lIHx8IHRoaXMuc2F2ZS50b3RhbFNlY3RvcnNDaGFydGVkID49IDMpKSB7XG4gICAgICBpZiAodGhpcy5idXJzdC5hY3RpdmUpIHtcbiAgICAgICAgdGhpcy5idXJzdC5yZW1haW5pbmdTZWMgLT0gZHQ7XG4gICAgICAgIGlmICh0aGlzLmJ1cnN0LnJlbWFpbmluZ1NlYyA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5idXJzdC5hY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgICB0aGlzLmJ1cnN0Q29vbGRvd25TZWMgPSAyNCArIE1hdGgucmFuZG9tKCkgKiAxNDtcbiAgICAgICAgICB0aGlzLnVpLnVwZGF0ZUNvc21pY0J1cnN0KGZhbHNlLCAwKTtcbiAgICAgICAgICB0aGlzLnJlZnJlc2hUZWxlbWV0cnkoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnVpLnVwZGF0ZUNvc21pY0J1cnN0KHRydWUsIHRoaXMuYnVyc3QucmVtYWluaW5nU2VjKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5idXJzdENvb2xkb3duU2VjIC09IGR0O1xuICAgICAgICBpZiAodGhpcy5idXJzdENvb2xkb3duU2VjIDw9IDApIHtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJDb3NtaWNCdXJzdCgpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHRoaXMucm9ndWVDb29sZG93blNlYyAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnJvZ3VlQ29vbGRvd25TZWMgPD0gMCkge1xuICAgICAgICB0aGlzLnNwYXduUm9ndWVFeG9wbGFuZXQoKTtcbiAgICAgICAgdGhpcy5yb2d1ZUNvb2xkb3duU2VjID0gMjIgKyBNYXRoLnJhbmRvbSgpICogMTQ7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGRyaWZ0aW5nIFJvZ3VlIEV4b3BsYW5ldHNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5yb2d1ZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHJvZ3VlID0gdGhpcy5yb2d1ZXNbaV07XG4gICAgICByb2d1ZS5hZ2VTZWMgKz0gZHQ7XG4gICAgICByb2d1ZS54Tm9ybSArPSByb2d1ZS52eE5vcm0gKiBkdDtcbiAgICAgIHJvZ3VlLnlOb3JtICs9IHJvZ3VlLnZ5Tm9ybSAqIGR0O1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLnJvZ3VlU3ByaXRlcy5nZXQocm9ndWUuaWQpO1xuICAgICAgaWYgKHNwKSB7XG4gICAgICAgIGNvbnN0IHBvcyA9IHRoaXMua2x5VG9TY3JlZW4ocm9ndWUueE5vcm0sIHJvZ3VlLnlOb3JtKTtcbiAgICAgICAgc3Auc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KTtcbiAgICAgICAgc3Aucm90YXRpb24gKz0gZHQgKiAwLjY7XG4gICAgICAgIHNwLnNldEFscGhhKHJvZ3VlLnNjYW5uZWQgPyAwLjQ1IDogMC45Nik7XG4gICAgICB9XG4gICAgICBpZiAocm9ndWUuYWdlU2VjID49IHJvZ3VlLm1heEFnZVNlYyB8fCBNYXRoLmh5cG90KHJvZ3VlLnhOb3JtLCByb2d1ZS55Tm9ybSkgPiA1NCkge1xuICAgICAgICBzcD8uZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnJvZ3VlU3ByaXRlcy5kZWxldGUocm9ndWUuaWQpO1xuICAgICAgICB0aGlzLnJvZ3Vlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHB1bHNlIHJpbmdzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucHVsc2VSaW5ncy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucHVsc2VSaW5nc1tpXTtcbiAgICAgIHAuYWdlICs9IGR0O1xuICAgICAgaWYgKHAuYWdlID49IHAuZHVyYXRpb24pIHtcbiAgICAgICAgdGhpcy5wdWxzZVJpbmdzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgZmxvYXRpbmcgbGFiZWxzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZmxvYXRpbmdMYWJlbHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGZsID0gdGhpcy5mbG9hdGluZ0xhYmVsc1tpXTtcbiAgICAgIGZsLmFnZSArPSBkdDtcbiAgICAgIGNvbnN0IHQgPSBmbC5hZ2UgLyBmbC5kdXJhdGlvbjtcbiAgICAgIGZsLnRleHQuc2V0WShmbC5zdGFydFkgLSB0ICogMjgpO1xuICAgICAgZmwudGV4dC5zZXRBbHBoYShNYXRoLm1heCgwLCAxIC0gdCAqIHQpKTtcbiAgICAgIGlmIChmbC5hZ2UgPj0gZmwuZHVyYXRpb24pIHtcbiAgICAgICAgZmwudGV4dC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuZmxvYXRpbmdMYWJlbHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuZHJhd0ZyYW1lR3JhcGhpY3MoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0ZyYW1lR3JhcGhpY3MoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgLy8gMS4gVHdpbmtsaW5nIGJhY2tncm91bmQgc3RhcnNcbiAgICB0aGlzLmJnU3RhckdyYXBoaWNzLmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuYW1iaWVudFN0YXJzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IDAuMjUgKyAwLjU1ICogKDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIHMuc3BlZWQgKyBzLnBoYXNlKSk7XG4gICAgICB0aGlzLmJnU3RhckdyYXBoaWNzLmZpbGxTdHlsZShzLnRpbnQsIGFscGhhKTtcbiAgICAgIHRoaXMuYmdTdGFyR3JhcGhpY3MuZmlsbENpcmNsZShzLm54ICogdywgcy5ueSAqIGgsIHMuc2l6ZSk7XG4gICAgfVxuXG4gICAgLy8gMi4gQ29vcmRpbmF0ZSBSYWRhciBHcmlkICsgR2xvd2luZyBFbWVyYWxkIEhhYml0YWJsZSBSaW5nXG4gICAgdGhpcy5vdmVybGF5R3JhcGhpY3MuY2xlYXIoKTtcblxuICAgIC8vIEVtZXJnaW5nIGVtZXJhbGQgcmluZyBpbnRlbnNpdHkgZ3Jvd3MgYXMgaGFiaXRhYmxlIHdvcmxkcyBhcmUgY2hhcnRlZFxuICAgIGNvbnN0IGdoekJhc2VBbHBoYSA9IHRoaXMuc2NyZWVuU3RhdGUgPT09ICd0aXRsZScgPyAwLjUyIDogMC4zNCArIE1hdGgubWluKDAuNDIsIHRoaXMuc2F2ZS5oYWJpdGFibGVDaGFydGVkICogMC4wNTUpO1xuICAgIGNvbnN0IGdoelB1bHNlID0gZ2h6QmFzZUFscGhhICsgMC4wOCAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDEuNik7XG4gICAgdGhpcy5naHpSaW5nSW1hZ2Uuc2V0QWxwaGEoZ2h6UHVsc2UpO1xuXG4gICAgY29uc3QgaW5uZXJSID0gKEdIWl9JTk5FUl9LTFkgLyBNQVhfR0FMQVhZX0tMWSkgKiB0aGlzLmdhbGF4eVJhZGl1c1B4O1xuICAgIGNvbnN0IG91dGVyUiA9IChHSFpfT1VURVJfS0xZIC8gTUFYX0dBTEFYWV9LTFkpICogdGhpcy5nYWxheHlSYWRpdXNQeDtcblxuICAgIC8vIENyaXNwIGlubmVyICYgb3V0ZXIgZW1lcmFsZCByaW5nIGJvcmRlcnNcbiAgICB0aGlzLm92ZXJsYXlHcmFwaGljcy5saW5lU3R5bGUoMS40LCAweDM0ZDM5OSwgTWF0aC5taW4oMC43NSwgZ2h6UHVsc2UgKiAwLjg1KSk7XG4gICAgdGhpcy5vdmVybGF5R3JhcGhpY3Muc3Ryb2tlQ2lyY2xlKHRoaXMuY3gsIHRoaXMuY3ksIGlubmVyUik7XG4gICAgdGhpcy5vdmVybGF5R3JhcGhpY3Muc3Ryb2tlQ2lyY2xlKHRoaXMuY3gsIHRoaXMuY3ksIG91dGVyUik7XG5cbiAgICAvLyBDb25jZW50cmljIGtseSByYWRhciBjaXJjbGVzXG4gICAgdGhpcy5vdmVybGF5R3JhcGhpY3MubGluZVN0eWxlKDEsIDB4OTRhM2I4LCAwLjE4KTtcbiAgICBmb3IgKGNvbnN0IHIgb2YgWzEwLCAyMCwgMzAsIDQwLCA1MF0pIHtcbiAgICAgIHRoaXMub3ZlcmxheUdyYXBoaWNzLnN0cm9rZUNpcmNsZSh0aGlzLmN4LCB0aGlzLmN5LCAociAvIE1BWF9HQUxBWFlfS0xZKSAqIHRoaXMuZ2FsYXh5UmFkaXVzUHgpO1xuICAgIH1cblxuICAgIC8vIDggcmFkaWFsIHNwb2tlc1xuICAgIHRoaXMub3ZlcmxheUdyYXBoaWNzLmxpbmVTdHlsZSgxLCAweDk0YTNiOCwgMC4xMSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSAoaSAqIE1hdGguUEkpIC8gNDtcbiAgICAgIHRoaXMub3ZlcmxheUdyYXBoaWNzLmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5vdmVybGF5R3JhcGhpY3MubW92ZVRvKHRoaXMuY3gsIHRoaXMuY3kpO1xuICAgICAgdGhpcy5vdmVybGF5R3JhcGhpY3MubGluZVRvKFxuICAgICAgICB0aGlzLmN4ICsgTWF0aC5jb3MoYSkgKiB0aGlzLmdhbGF4eVJhZGl1c1B4LFxuICAgICAgICB0aGlzLmN5ICsgTWF0aC5zaW4oYSkgKiB0aGlzLmdhbGF4eVJhZGl1c1B4XG4gICAgICApO1xuICAgICAgdGhpcy5vdmVybGF5R3JhcGhpY3Muc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIFVuY2hhcnRlZCBzdGFyIHN5c3RlbSBtYXJrZXJzICYgY2hhcnRlZCBjb3JlL3JpbSBpbmRpY2F0b3JzXG4gICAgZm9yIChjb25zdCBzeXMgb2YgdGhpcy5zeXN0ZW1zKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmtseVRvU2NyZWVuKE1hdGguY29zKHN5cy5hbmdsZVJhZCkgKiBzeXMucmFkaXVzS2x5LCBNYXRoLnNpbihzeXMuYW5nbGVSYWQpICogc3lzLnJhZGl1c0tseSk7XG4gICAgICBpZiAoIXN5cy5jaGFydGVkKSB7XG4gICAgICAgIGNvbnN0IHR3aW5rbGUgPSAwLjU1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDIuNSArIHN5cy5hbmdsZVJhZCAqIDQpO1xuICAgICAgICBpZiAoc3lzLmlzU29sKSB7XG4gICAgICAgICAgLy8gU3VidGxlIGdvbGRlbi1lbWVyYWxkIGJlYWNvbiBmb3IgU29sXG4gICAgICAgICAgdGhpcy5vdmVybGF5R3JhcGhpY3MuZmlsbFN0eWxlKDB4ZmVmMDhhLCB0d2lua2xlKTtcbiAgICAgICAgICB0aGlzLm92ZXJsYXlHcmFwaGljcy5maWxsQ2lyY2xlKHBvcy54LCBwb3MueSwgNC4yKTtcbiAgICAgICAgICB0aGlzLm92ZXJsYXlHcmFwaGljcy5saW5lU3R5bGUoMS4yLCAweDM0ZDM5OSwgdHdpbmtsZSAqIDAuOCk7XG4gICAgICAgICAgdGhpcy5vdmVybGF5R3JhcGhpY3Muc3Ryb2tlQ2lyY2xlKHBvcy54LCBwb3MueSwgOCArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDMpICogMik7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5vdmVybGF5R3JhcGhpY3MuZmlsbFN0eWxlKDB4ZTJlOGYwLCB0d2lua2xlICogMC44NSk7XG4gICAgICAgICAgdGhpcy5vdmVybGF5R3JhcGhpY3MuZmlsbENpcmNsZShwb3MueCwgcG9zLnksIDIuNyk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoc3lzLnpvbmUgIT09ICdoYWJpdGFibGUnKSB7XG4gICAgICAgIGNvbnN0IGNvbG9yID0gc3lzLnpvbmUgPT09ICdjb3JlX3N0ZXJpbGl6ZWQnID8gMHhmYjcxODUgOiAweDM4YmRmODtcbiAgICAgICAgdGhpcy5vdmVybGF5R3JhcGhpY3MuZmlsbFN0eWxlKGNvbG9yLCAwLjkpO1xuICAgICAgICB0aGlzLm92ZXJsYXlHcmFwaGljcy5maWxsQ2lyY2xlKHBvcy54LCBwb3MueSwgNCk7XG4gICAgICAgIHRoaXMub3ZlcmxheUdyYXBoaWNzLmxpbmVTdHlsZSgxLjIsIGNvbG9yLCAwLjU1KTtcbiAgICAgICAgdGhpcy5vdmVybGF5R3JhcGhpY3Muc3Ryb2tlQ2lyY2xlKHBvcy54LCBwb3MueSwgNy41KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFNvZnQgZW1lcmFsZCBoYWxvIGFyb3VuZCBjaGFydGVkIGhhYml0YWJsZSB3b3JsZFxuICAgICAgICB0aGlzLm92ZXJsYXlHcmFwaGljcy5saW5lU3R5bGUoMS41LCAweDM0ZDM5OSwgMC42NSk7XG4gICAgICAgIHRoaXMub3ZlcmxheUdyYXBoaWNzLnN0cm9rZUNpcmNsZShwb3MueCwgcG9zLnksIE1hdGgubWF4KDEzLCB0aGlzLmdhbGF4eVJhZGl1c1B4ICogMC4wNTUpKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBJbnRlcmZlcm9tZXRlciB1cGdyYWRlIGhpZ2hsaWdodHMgZm9yIHVuc2Nhbm5lZCBudXJzZXJpZXMgJiByb2d1ZXNcbiAgICBjb25zdCBoYXNJbnRlcmZlcm9tZXRlciA9IHRoaXMuc2F2ZS51cGdyYWRlcy5pbnRlcmZlcm9tZXRlciA+IDA7XG4gICAgZm9yIChjb25zdCBudXIgb2YgdGhpcy5udXJzZXJpZXMpIHtcbiAgICAgIGlmIChudXIuc2Nhbm5lZCkgY29udGludWU7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmtseVRvU2NyZWVuKE1hdGguY29zKG51ci5hbmdsZVJhZCkgKiBudXIucmFkaXVzS2x5LCBNYXRoLnNpbihudXIuYW5nbGVSYWQpICogbnVyLnJhZGl1c0tseSk7XG4gICAgICBjb25zdCByaW5nQWxwaGEgPSBoYXNJbnRlcmZlcm9tZXRlciA/IDAuNjUgOiAwLjI1O1xuICAgICAgdGhpcy5vdmVybGF5R3JhcGhpY3MubGluZVN0eWxlKDEuMywgMHhmNDcyYjYsIHJpbmdBbHBoYSk7XG4gICAgICB0aGlzLm92ZXJsYXlHcmFwaGljcy5zdHJva2VDaXJjbGUocG9zLngsIHBvcy55LCAxNSArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDIuNSkgKiAzKTtcbiAgICB9XG5cbiAgICAvLyAzLiBGWCBMYXllcjogUm9ndWUgdHJhaWxzLCBDb3NtaWMgUmF5IEJ1cnN0IHpvbmUsIFB1bHNlIFJpbmdzLCBTY2FubmVyIFJldGljbGVcbiAgICB0aGlzLmZ4R3JhcGhpY3MuY2xlYXIoKTtcblxuICAgIC8vIFJvZ3VlIGV4b3BsYW5ldCB0cmFqZWN0b3J5IHJpbmdzXG4gICAgZm9yIChjb25zdCByb2d1ZSBvZiB0aGlzLnJvZ3Vlcykge1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5rbHlUb1NjcmVlbihyb2d1ZS54Tm9ybSwgcm9ndWUueU5vcm0pO1xuICAgICAgY29uc3QgdGFpbCA9IHRoaXMua2x5VG9TY3JlZW4ocm9ndWUueE5vcm0gLSByb2d1ZS52eE5vcm0gKiAxLjQsIHJvZ3VlLnlOb3JtIC0gcm9ndWUudnlOb3JtICogMS40KTtcbiAgICAgIHRoaXMuZnhHcmFwaGljcy5saW5lU3R5bGUoMiwgMHhjMDg0ZmMsIDAuNTUpO1xuICAgICAgdGhpcy5meEdyYXBoaWNzLmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5meEdyYXBoaWNzLm1vdmVUbyh0YWlsLngsIHRhaWwueSk7XG4gICAgICB0aGlzLmZ4R3JhcGhpY3MubGluZVRvKHBvcy54LCBwb3MueSk7XG4gICAgICB0aGlzLmZ4R3JhcGhpY3Muc3Ryb2tlUGF0aCgpO1xuICAgICAgaWYgKCFyb2d1ZS5zY2FubmVkKSB7XG4gICAgICAgIHRoaXMuZnhHcmFwaGljcy5saW5lU3R5bGUoMS41LCAweGU4NzlmOSwgaGFzSW50ZXJmZXJvbWV0ZXIgPyAwLjkgOiAwLjY1KTtcbiAgICAgICAgdGhpcy5meEdyYXBoaWNzLnN0cm9rZUNpcmNsZShwb3MueCwgcG9zLnksIDE2ICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNSkgKiAzKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBY3RpdmUgQ29zbWljIFJheSBCdXJzdCBpbnRlcmZlcmVuY2UgZmllbGRcbiAgICBpZiAodGhpcy5idXJzdC5hY3RpdmUpIHtcbiAgICAgIGNvbnN0IGJQb3MgPSB0aGlzLmtseVRvU2NyZWVuKHRoaXMuYnVyc3QueE5vcm0sIHRoaXMuYnVyc3QueU5vcm0pO1xuICAgICAgY29uc3QgYlJhZFB4ID0gKHRoaXMuYnVyc3QucmFkaXVzS2x5IC8gTUFYX0dBTEFYWV9LTFkpICogdGhpcy5nYWxheHlSYWRpdXNQeDtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC4xNiArIDAuMDggKiBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiA4KTtcbiAgICAgIHRoaXMuZnhHcmFwaGljcy5maWxsU3R5bGUoMHhmNDNmNWUsIHB1bHNlKTtcbiAgICAgIHRoaXMuZnhHcmFwaGljcy5maWxsQ2lyY2xlKGJQb3MueCwgYlBvcy55LCBiUmFkUHgpO1xuICAgICAgdGhpcy5meEdyYXBoaWNzLmxpbmVTdHlsZSgyLCAweGZiNzE4NSwgMC43Mik7XG4gICAgICB0aGlzLmZ4R3JhcGhpY3Muc3Ryb2tlQ2lyY2xlKGJQb3MueCwgYlBvcy55LCBiUmFkUHgpO1xuICAgIH1cblxuICAgIC8vIEV4cGFuZGluZyBkaXNjb3ZlcnkgJiByYWRhciBwdWxzZSByaW5nc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnB1bHNlUmluZ3MpIHtcbiAgICAgIGNvbnN0IHQgPSBwLmFnZSAvIHAuZHVyYXRpb247XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmtseVRvU2NyZWVuKHAueE5vcm0sIHAueU5vcm0pO1xuICAgICAgY29uc3QgciA9IDggKyB0ICogcC5tYXhSYWRpdXNQeDtcbiAgICAgIHRoaXMuZnhHcmFwaGljcy5saW5lU3R5bGUocC5saW5lV2lkdGgsIHAuY29sb3IsIE1hdGgubWF4KDAsIDEgLSB0KSk7XG4gICAgICB0aGlzLmZ4R3JhcGhpY3Muc3Ryb2tlQ2lyY2xlKHBvcy54LCBwb3MueSwgcik7XG4gICAgfVxuXG4gICAgLy8gU2Nhbm5lciBSZXRpY2xlIGFyb3VuZCBwcm9iZSBkdXJpbmcgZ2FtZXBsYXlcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCBwcm9iZVBvcyA9IHRoaXMua2x5VG9TY3JlZW4odGhpcy5wcm9iZUtseVgsIHRoaXMucHJvYmVLbHlZKTtcbiAgICAgIGNvbnN0IHJldGljbGVQeCA9ICh0aGlzLmdldFNjYW5SYWRpdXNLbHkoKSAvIE1BWF9HQUxBWFlfS0xZKSAqIHRoaXMuZ2FsYXh5UmFkaXVzUHg7XG4gICAgICBjb25zdCBzY3JhbWJsZWQgPSB0aGlzLmlzUG9pbnRTY3JhbWJsZWQodGhpcy5wcm9iZUtseVgsIHRoaXMucHJvYmVLbHlZKTtcbiAgICAgIGNvbnN0IHJldGljbGVDb2xvciA9IHNjcmFtYmxlZFxuICAgICAgICA/IDB4ZjQzZjVlXG4gICAgICAgIDogdGhpcy5sYXN0U2FtcGxlLnpvbmUgPT09ICdoYWJpdGFibGUnXG4gICAgICAgICAgPyAweDM0ZDM5OVxuICAgICAgICAgIDogdGhpcy5sYXN0U2FtcGxlLnpvbmUgPT09ICdjb3JlX3N0ZXJpbGl6ZWQnXG4gICAgICAgICAgICA/IDB4ZmI3MTg1XG4gICAgICAgICAgICA6IDB4MzhiZGY4O1xuXG4gICAgICB0aGlzLmZ4R3JhcGhpY3MubGluZVN0eWxlKDEuOCwgcmV0aWNsZUNvbG9yLCAwLjc1KTtcbiAgICAgIHRoaXMuZnhHcmFwaGljcy5zdHJva2VDaXJjbGUocHJvYmVQb3MueCwgcHJvYmVQb3MueSwgcmV0aWNsZVB4KTtcblxuICAgICAgLy8gUm90YXRpbmcgc3VidGxlIGNvcm5lciB0aWNrcyBvbiByZXRpY2xlXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgICBjb25zdCBhID0gdGhpcy5zaW1UaW1lICogMC43ICsgKGkgKiBNYXRoLlBJKSAvIDI7XG4gICAgICAgIGNvbnN0IHgxID0gcHJvYmVQb3MueCArIE1hdGguY29zKGEpICogKHJldGljbGVQeCAtIDUpO1xuICAgICAgICBjb25zdCB5MSA9IHByb2JlUG9zLnkgKyBNYXRoLnNpbihhKSAqIChyZXRpY2xlUHggLSA1KTtcbiAgICAgICAgY29uc3QgeDIgPSBwcm9iZVBvcy54ICsgTWF0aC5jb3MoYSkgKiAocmV0aWNsZVB4ICsgNSk7XG4gICAgICAgIGNvbnN0IHkyID0gcHJvYmVQb3MueSArIE1hdGguc2luKGEpICogKHJldGljbGVQeCArIDUpO1xuICAgICAgICB0aGlzLmZ4R3JhcGhpY3MuYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMuZnhHcmFwaGljcy5tb3ZlVG8oeDEsIHkxKTtcbiAgICAgICAgdGhpcy5meEdyYXBoaWNzLmxpbmVUbyh4MiwgeTIpO1xuICAgICAgICB0aGlzLmZ4R3JhcGhpY3Muc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRQdWJsaWNTdGF0ZSgpIHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlblN0YXRlLFxuICAgICAgc2NvcmU6IHRoaXMuc2F2ZS50b3RhbFJwRWFybmVkLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLnByb2JlS2x5WCAqIDEwKSAvIDEwLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKHRoaXMucHJvYmVLbHlZICogMTApIC8gMTAsXG4gICAgICAgIHJhZGl1c0tseTogTWF0aC5yb3VuZChNYXRoLmh5cG90KHRoaXMucHJvYmVLbHlYLCB0aGlzLnByb2JlS2x5WSkgKiAxMCkgLyAxMCxcbiAgICAgIH0sXG4gICAgICBycDogdGhpcy5zYXZlLnJwLFxuICAgICAgaGFiaXRhYmxlQ2hhcnRlZDogdGhpcy5zYXZlLmhhYml0YWJsZUNoYXJ0ZWQsXG4gICAgICB0dXRvcmlhbFN0ZXA6IHRoaXMudHV0b3JpYWxTdGVwLFxuICAgICAgdHV0b3JpYWxEb25lOiB0aGlzLnNhdmUudHV0b3JpYWxEb25lLFxuICAgICAgYWN0aXZlQnVyc3Q6IHRoaXMuYnVyc3QuYWN0aXZlLFxuICAgICAgZWFybmVkQmFkZ2VzOiB0aGlzLnNhdmUuZWFybmVkQmFkZ2VzLmxlbmd0aCxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBwO1xuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vYW1iaWVudF9zcGFjZS5tcDMnLFxuICBzY2FuX3Bpbmc6ICdhc3NldHMvYXVkaW8vc2Nhbl9waW5nLndhdicsXG4gIGhhYml0YWJsZV9jaGltZTogJ2Fzc2V0cy9hdWRpby9oYWJpdGFibGVfY2hpbWUud2F2JyxcbiAgaGF6YXJkX2FsZXJ0OiAnYXNzZXRzL2F1ZGlvL2hhemFyZF9hbGVydC53YXYnLFxuICBjb3NtaWNfYnVyc3Q6ICdhc3NldHMvYXVkaW8vY29zbWljX2J1cnN0LndhdicsXG4gIG51cnNlcnlfZGlzY292ZXI6ICdhc3NldHMvYXVkaW8vbnVyc2VyeV9kaXNjb3Zlci53YXYnLFxuICByb2d1ZV9jYXRjaDogJ2Fzc2V0cy9hdWRpby9yb2d1ZV9jYXRjaC53YXYnLFxuICBiYWRnZV9mYW5mYXJlOiAnYXNzZXRzL2F1ZGlvL2JhZGdlX2ZhbmZhcmUud2F2JyxcbiAgdWlfY2xpY2s6ICdhc3NldHMvYXVkaW8vdWlfY2xpY2sud2F2JyxcbiAgdXBncmFkZV9jaGltZTogJ2Fzc2V0cy9hdWRpby91cGdyYWRlX2NoaW1lLndhdicsXG59O1xuXG5jbGFzcyBHYW1lQXVkaW8ge1xuICBwcml2YXRlIG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsb2FkaW5nUHJvbWlzZTogUHJvbWlzZTx2b2lkPiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3NwaXJhbF9hcm1fY2FydG9ncmFwaGVyX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybiBQcm9taXNlLnJlc29sdmUoKTtcbiAgICBpZiAodGhpcy5sb2FkaW5nUHJvbWlzZSkgcmV0dXJuIHRoaXMubG9hZGluZ1Byb21pc2U7XG4gICAgdGhpcy5sb2FkaW5nUHJvbWlzZSA9IHRoaXMubWFuYWdlclxuICAgICAgLmxvYWQoVFJBQ0tTKVxuICAgICAgLnRoZW4oKCkgPT4ge1xuICAgICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICAgIGlmICh0aGlzLmJnbVN0YXJ0ZWQgJiYgIXRoaXMubWFuYWdlci5pc011dGVkKCkpIHtcbiAgICAgICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCBmYWRlTXM6IDkwMCB9KTtcbiAgICAgICAgfVxuICAgICAgfSlcbiAgICAgIC5jYXRjaCgoKSA9PiB7XG4gICAgICAgIC8vIElnbm9yZSBsb2FkIGVycm9ycyBpbiBoZWFkbGVzcyBlbnZpcm9ubWVudHNcbiAgICAgIH0pO1xuICAgIHJldHVybiB0aGlzLmxvYWRpbmdQcm9taXNlO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICB0aGlzLnByZWxvYWQoKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIGlmICh0aGlzLmxvYWRlZCkge1xuICAgICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCBmYWRlTXM6IDkwMCB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBuZXh0TXV0ZWQgPSB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbmV4dE11dGVkICYmIHRoaXMuYmdtU3RhcnRlZCAmJiB0aGlzLmxvYWRlZCkge1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgZmFkZU1zOiA0MDAgfSk7XG4gICAgfVxuICAgIHJldHVybiBuZXh0TXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2NhblBpbmcoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ3NjYW5fcGluZycsIHsgdm9sdW1lOiAwLjY1LCBqaXR0ZXI6IDAuMDYgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUhhYml0YWJsZUNoaW1lKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdoYWJpdGFibGVfY2hpbWUnLCB7IHZvbHVtZTogMC44NSwgaml0dGVyOiAwLjAzIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlIYXphcmRBbGVydCgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnaGF6YXJkX2FsZXJ0JywgeyB2b2x1bWU6IDAuNjUsIGppdHRlcjogMC4wNCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q29zbWljQnVyc3QoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ2Nvc21pY19idXJzdCcsIHsgdm9sdW1lOiAwLjc1IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlOdXJzZXJ5RGlzY292ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ251cnNlcnlfZGlzY292ZXInLCB7IHZvbHVtZTogMC44IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlSb2d1ZUNhdGNoKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdyb2d1ZV9jYXRjaCcsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlCYWRnZUZhbmZhcmUoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ2JhZGdlX2ZhbmZhcmUnLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5VWlDbGljaygpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgndWlfY2xpY2snLCB7IHZvbHVtZTogMC41NSwgaml0dGVyOiAwLjA1IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlVcGdyYWRlQ2hpbWUoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ3VwZ3JhZGVfY2hpbWUnLCB7IHZvbHVtZTogMC44IH0pO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBnYW1lQXVkaW8gPSBuZXcgR2FtZUF1ZGlvKCk7XG4iLCAiaW1wb3J0IHsgQmFkZ2VEZWYsIEJvdW50eURlZiwgQ29uY2VwdERlZiwgQ29uY2VwdElkLCBUdXRvcmlhbFN0ZXAsIFVwZ3JhZGVEZWYgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBbXSA9IFtcbiAge1xuICAgIHN0ZXA6IDEsXG4gICAgdGl0bGU6ICdTdGVwIDE6IFByb2JlIHRoZSBCcmlnaHQgR2FsYWN0aWMgQ29yZScsXG4gICAgYm9keTogJ0NsaWNrIG9yIHRhcCBuZWFyIHRoZSBnb2xkZW4gY2VudGVyICh1bmRlciAxOCBrbHkpLiBXYXRjaCB0aGUgcmFkaWF0aW9uIHNwaWtlIG9uIHRoZSBDb29yZGluYXRlIFBsb3R0ZXIhJyxcbiAgICB0YXJnZXRab25lOiAnY29yZV9zdGVyaWxpemVkJyxcbiAgfSxcbiAge1xuICAgIHN0ZXA6IDIsXG4gICAgdGl0bGU6ICdTdGVwIDI6IENoZWNrIHRoZSBEaXN0YW50IEdhbGFjdGljIFJpbScsXG4gICAgYm9keTogJ05vdyBzY2FuIGZhciBvdXQgbmVhciB0aGUgZGFyayBvdXRlciBlZGdlIChvdmVyIDM2IGtseSkuIFJhZGlhdGlvbiBpcyBsb3csIGJ1dCBsb29rIGF0IHRoZSBtZXRhbCBsZXZlbCEnLFxuICAgIHRhcmdldFpvbmU6ICdyaW1fbWV0YWxfcG9vcicsXG4gIH0sXG4gIHtcbiAgICBzdGVwOiAzLFxuICAgIHRpdGxlOiAnU3RlcCAzOiBGaW5kIHRoZSBFbWVyYWxkIEhhYml0YWJsZSBSaW5nJyxcbiAgICBib2R5OiAnU2NhbiB0aGUgZ2xvd2luZyBtaWQtZGlzayByaW5nICgyMFx1MjAxMzM0IGtseSkgd2hlcmUgbWV0YWxzIGFyZSByaWNoIEFORCBzdXBlcm5vdmEgcmFkaWF0aW9uIGlzIHNhZmUhJyxcbiAgICB0YXJnZXRab25lOiAnaGFiaXRhYmxlJyxcbiAgfSxcbiAge1xuICAgIHN0ZXA6IDQsXG4gICAgdGl0bGU6ICdUdXRvcmlhbCBDb21wbGV0ZSBcdTIwMTQgRnJlZSBTdXJ2ZXkhJyxcbiAgICBib2R5OiAnWW91IG1hcHBlZCB0aGUgR2FsYWN0aWMgSGFiaXRhYmxlIFpvbmUhIENvbXBsZXRlIFN0ZWxsYXIgQW5vbWFseSBCb3VudGllcywgc2NhbiBudXJzZXJpZXMsIGFuZCB1cGdyYWRlIHlvdXIgdGVsZXNjb3BlIGxlbnNlcy4nLFxuICAgIHRhcmdldFpvbmU6ICdhbnknLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRTOiBSZWNvcmQ8Q29uY2VwdElkLCBDb25jZXB0RGVmPiA9IHtcbiAgc3VwZXJub3ZhX3JhZGlhdGlvbjoge1xuICAgIGlkOiAnc3VwZXJub3ZhX3JhZGlhdGlvbicsXG4gICAgZXllYnJvdzogJ0hBWkFSRCBERVRFQ1RFRCcsXG4gICAgdGl0bGU6ICdTdXBlcm5vdmEgU3RlcmlsaXphdGlvbiAoVGhlIENvcmUpJyxcbiAgICBib2R5OiAnTmVhciB0aGUgY3Jvd2RlZCBjZW50ZXIgb2YgdGhlIE1pbGt5IFdheSwgc3RhcnMgYXJlIHBhY2tlZCBjbG9zZWx5IHRvZ2V0aGVyLiBNYXNzaXZlIHN0YXJzIGV4cGxvZGUgYXMgc3VwZXJub3ZhZSBtdWNoIG1vcmUgb2Z0ZW4sIGJsYXN0aW5nIG5lYXJieSBwbGFuZXRzIHdpdGggaW50ZW5zZSByYWRpYXRpb24gdGhhdCBjYW4gc3RyaXAgYXdheSBhdG1vc3BoZXJlcyBhbmQgc3RlcmlsaXplIGxpZmUuJyxcbiAgICByZWFsV29ybGQ6ICdBc3Ryb25vbWVycyBtZWFzdXJlIHN1cGVybm92YSByYXRlcyB3aXRoIFgtcmF5IGFuZCBnYW1tYS1yYXkgc3BhY2UgdGVsZXNjb3Blcy4gV2l0aGluIDE1LDAwMCBsaWdodC15ZWFycyBvZiB0aGUgY29yZSwgcmFkaWF0aW9uIGJ1cnN0cyBhcmUgZmFyIHRvbyBmcmVxdWVudCBmb3IgbG9uZy1saXZlZCBiaW9zcGhlcmVzLicsXG4gIH0sXG4gIG1ldGFsbGljaXR5OiB7XG4gICAgaWQ6ICdtZXRhbGxpY2l0eScsXG4gICAgZXllYnJvdzogJ0NIRU1JU1RSWSBESVNDT1ZFUlknLFxuICAgIHRpdGxlOiAnTWV0YWxsaWNpdHkgW0ZlL0hdIChUaGUgT3V0ZXIgUmltKScsXG4gICAgYm9keTogJ0luIGFzdHJvbm9teSwgXCJtZXRhbHNcIiBtZWFucyBhbnkgZWxlbWVudCBoZWF2aWVyIHRoYW4gaHlkcm9nZW4gYW5kIGhlbGl1bSBcdTIwMTQgbGlrZSBpcm9uIChGZSksIGNhcmJvbiwgc2lsaWNvbiwgYW5kIG94eWdlbi4gRmFyIG91dCBvbiB0aGUgZ2FsYWN0aWMgcmltLCBmZXdlciBnZW5lcmF0aW9ucyBvZiBzdGFycyBoYXZlIGZvcmdlZCB0aGVzZSBoZWF2eSBlbGVtZW50cywgc28gcm9ja3kgRWFydGgtbGlrZSBwbGFuZXRzIHN0cnVnZ2xlIHRvIGZvcm0uJyxcbiAgICByZWFsV29ybGQ6ICdBc3Ryb25vbWVycyB1c2Ugc3BlY3Ryb2dyYXBocyB0byBzcGxpdCBzdGFybGlnaHQgaW50byByYWluYm93cyBhbmQgcmVhZCBkYXJrIGFic29ycHRpb24gbGluZXMgXHUyMDE0IG1lYXN1cmluZyBbRmUvSF0sIHRoZSBpcm9uLXRvLWh5ZHJvZ2VuIHJhdGlvIGNvbXBhcmVkIHRvIG91ciBTdW4gKDAuMDApLicsXG4gIH0sXG4gIGdoel9vdmVydmlldzoge1xuICAgIGlkOiAnZ2h6X292ZXJ2aWV3JyxcbiAgICBleWVicm93OiAnQlJFQUtUSFJPVUdIIScsXG4gICAgdGl0bGU6ICdUaGUgR2FsYWN0aWMgSGFiaXRhYmxlIFpvbmUgKEdIWiknLFxuICAgIGJvZHk6ICdKdXN0IGxpa2UgYSBzdGFyIGhhcyBhIFwiR29sZGlsb2NrcyBab25lXCIgZm9yIGxpcXVpZCB3YXRlciwgYW4gZW50aXJlIGdhbGF4eSBoYXMgYSBzd2VldCBzcG90ISBCZXR3ZWVuIHJvdWdobHkgMjAsMDAwIGFuZCAzNCwwMDAgbGlnaHQteWVhcnMgZnJvbSB0aGUgY29yZSwgdGhlcmUgYXJlIGVub3VnaCBoZWF2eSBtZXRhbHMgdG8gYnVpbGQgcm9ja3kgcGxhbmV0cyBhbmQgZmV3IGVub3VnaCBzdXBlcm5vdmFlIGZvciBsaWZlIHRvIHRocml2ZSBmb3IgYmlsbGlvbnMgb2YgeWVhcnMuJyxcbiAgICByZWFsV29ybGQ6ICdPdXIgb3duIFN1biBhbmQgRWFydGggb3JiaXQgcmlnaHQgaW5zaWRlIHRoaXMgZW1lcmFsZCByaW5nIGF0IGFib3V0IDI2LDAwMCBsaWdodC15ZWFycyAoMjYga2x5KSBmcm9tIHRoZSBNaWxreSBXYXkgY29yZSBcdTIwMTQgbG9vayBmb3IgU29sIG9uIHlvdXIgc3RhciBjaGFydCEnLFxuICB9LFxuICBjb3NtaWNfcmF5X2J1cnN0OiB7XG4gICAgaWQ6ICdjb3NtaWNfcmF5X2J1cnN0JyxcbiAgICBleWVicm93OiAnRFlOQU1JQyBTUEFDRSBXRUFUSEVSJyxcbiAgICB0aXRsZTogJ0Nvc21pYyBSYXkgQnVyc3QnLFxuICAgIGJvZHk6ICdIaWdoLWVuZXJneSBwYXJ0aWNsZXMgZnJvbSBkaXN0YW50IGV4cGxvZGluZyBzdGFycyBzb21ldGltZXMgc3dlZXAgdGhyb3VnaCBhIHNlY3RvciwgdGVtcG9yYXJpbHkgc2NyYW1ibGluZyB0ZWxlc2NvcGUgc2Vuc29ycy4gVGFwIFwiUmVjYWxpYnJhdGUgU2hpZWxkXCIgdG8gZmlsdGVyIG91dCB0aGUgbm9pc2UgYW5kIGVhcm4gYm9udXMgUmVzZWFyY2ggUG9pbnRzIScsXG4gICAgcmVhbFdvcmxkOiAnUmVhbCBzcGFjZSBvYnNlcnZhdG9yaWVzIGxpa2UgSmFtZXMgV2ViYiBhbmQgSHViYmxlIHVzZSByYWRpYXRpb24taGFyZGVuZWQgZGV0ZWN0b3JzIGFuZCBhdXRvbWF0ZWQgcmVjYWxpYnJhdGlvbiBmcmFtZXMgdG8gY2xlYW4gY29zbWljLXJheSBzdHJlYWtzIGZyb20gZGVlcC1zcGFjZSBpbWFnZXMuJyxcbiAgfSxcbiAgcm9ndWVfZXhvcGxhbmV0OiB7XG4gICAgaWQ6ICdyb2d1ZV9leG9wbGFuZXQnLFxuICAgIGV5ZWJyb3c6ICdSQVJFIENPTlRBQ1QnLFxuICAgIHRpdGxlOiAnUm9ndWUgRXhvcGxhbmV0JyxcbiAgICBib2R5OiAnQSByb2d1ZSBleG9wbGFuZXQgaXMgYSB3YW5kZXJpbmcgd29ybGQgdGhhdCB3YXMgZWplY3RlZCBmcm9tIGl0cyBob21lIHN0YXIgc3lzdGVtIGFuZCBkcmlmdHMgZnJlZWx5IHRocm91Z2ggdGhlIGdhbGF4eS4gU2NhbiBpdCBiZWZvcmUgaXQgbGVhdmVzIHlvdXIgcmFkYXIgdG8gY2FwdHVyZSByYXJlIHBsYW5ldGFyeSB0ZWxlbWV0cnkhJyxcbiAgICByZWFsV29ybGQ6ICdBc3Ryb25vbWVycyBzcG90IHJvZ3VlIHBsYW5ldHMgdXNpbmcgZ3Jhdml0YXRpb25hbCBtaWNyb2xlbnNpbmcgXHUyMDE0IHdhdGNoaW5nIGEgZHJpZnRpbmcgcGxhbmV0IGJyaWVmbHkgYmVuZCBhbmQgbWFnbmlmeSB0aGUgbGlnaHQgb2YgYSBiYWNrZ3JvdW5kIHN0YXIuJyxcbiAgfSxcbiAgc3RlbGxhcl9udXJzZXJ5OiB7XG4gICAgaWQ6ICdzdGVsbGFyX251cnNlcnknLFxuICAgIGV5ZWJyb3c6ICdORVdCT1JOIFNUQVJTJyxcbiAgICB0aXRsZTogJ1N0ZWxsYXIgTnVyc2VyeScsXG4gICAgYm9keTogJ1N0ZWxsYXIgbnVyc2VyaWVzIGFyZSBnaWFudCwgZ2xvd2luZyBjbG91ZHMgb2YgY29zbWljIGdhcyBhbmQgZHVzdCBpbnNpZGUgc3BpcmFsIGFybXMgd2hlcmUgaHVuZHJlZHMgb2YgYnJhbmQtbmV3IHN0YXJzIGFyZSBiZWluZyBib3JuIHJpZ2h0IG5vdyEgU2Nhbm5pbmcgdGhlbSBoZWxwcyBjaGFydCB3aGVyZSBmdXR1cmUgcGxhbmV0cyB3aWxsIGVtZXJnZS4nLFxuICAgIHJlYWxXb3JsZDogJ1RoZSBPcmlvbiBOZWJ1bGEgYW5kIENhcmluYSBOZWJ1bGEgYXJlIGZhbW91cyBNaWxreSBXYXkgc3RlbGxhciBudXJzZXJpZXMgXHUyMDE0IGluZnJhcmVkIHRlbGVzY29wZXMgcGVlciByaWdodCB0aHJvdWdoIHRoZWlyIGR1c3R5IHZlaWxzIHRvIHNlZSBiYWJ5IHN0YXJzIGZvcm1pbmcuJyxcbiAgfSxcbiAgdGVsZXNjb3BlX3VwZ3JhZGVzOiB7XG4gICAgaWQ6ICd0ZWxlc2NvcGVfdXBncmFkZXMnLFxuICAgIGV5ZWJyb3c6ICdPQlNFUlZBVE9SWSBVUEdSQURFJyxcbiAgICB0aXRsZTogJ1VwZ3JhZGluZyBUZWxlc2NvcGUgTGVuc2VzJyxcbiAgICBib2R5OiAnU3BlbmQgeW91ciBSZXNlYXJjaCBQb2ludHMgKFJQKSBpbiB0aGUgTGVuc2VzIHBhbmVsIHRvIGJ1aWxkIHdpZGVyIG1pcnJvcnMsIHNoYXJwZXIgc3BlY3Ryb2dyYXBocywgc3Ryb25nZXIgcmFkaWF0aW9uIHNoaWVsZHMsIGFuZCBkZWVwLXNwYWNlIGludGVyZmVyb21ldGVycyBcdTIwMTQgdW5sb2NraW5nIHdpZGVyIHNjYW5zIGFuZCBiaWdnZXIgcmV3YXJkcyEnLFxuICAgIHJlYWxXb3JsZDogJ01vZGVybiBhc3Ryb25vbXkgY29tYmluZXMgaHVnZSBwcmltYXJ5IG1pcnJvcnMgd2l0aCBzcGVjdHJvZ3JhcGhzIGFuZCBsaW5rZWQgYXJyYXlzIG9mIHRlbGVzY29wZXMgKGludGVyZmVyb21ldGVycykgdG8gc2VlIGZhaW50ZXIgd29ybGRzIGFjcm9zcyB0aG91c2FuZHMgb2YgbGlnaHQteWVhcnMuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBVUEdSQURFUzogVXBncmFkZURlZltdID0gW1xuICB7XG4gICAgaWQ6ICd3aWRlX21pcnJvcicsXG4gICAgbmFtZTogJ1dpZGUtRmllbGQgTWlycm9yJyxcbiAgICBkZXNjcmlwdGlvbjogJ0V4cGFuZHMgeW91ciBzY2FubmVyIHJldGljbGUgc28gZWFjaCBzY2FuIGNoYXJ0cyBhIHdpZGVyIHJlZ2lvbiBvZiB0aGUgc3BpcmFsIGFybXMuJyxcbiAgICByZWFsV29ybGROb3RlOiAnTGFyZ2VyIG1pcnJvcnMgZ2F0aGVyIG1vcmUgc3RhcmxpZ2h0IGFuZCB3aWRlbiB0aGUgdGVsZXNjb3BlIGZpZWxkIG9mIHZpZXcuJyxcbiAgICBtYXhMZXZlbDogNCxcbiAgICBiYXNlQ29zdDogNTAsXG4gICAgY29zdFN0ZXA6IDU1LFxuICB9LFxuICB7XG4gICAgaWQ6ICdzcGVjdHJvZ3JhcGgnLFxuICAgIG5hbWU6ICdTcGVjdHJvZ3JhcGggQXJyYXknLFxuICAgIGRlc2NyaXB0aW9uOiAnSW1wcm92ZXMgY2hlbWljYWwgW0ZlL0hdIGFuYWx5c2lzLCBhd2FyZGluZyArMzAlIGJvbnVzIFJlc2VhcmNoIFBvaW50cyBwZXIgZGlzY292ZXJ5LicsXG4gICAgcmVhbFdvcmxkTm90ZTogJ0hpZ2gtcmVzb2x1dGlvbiBzcGVjdHJvZ3JhcGhzIHNwbGl0IHN0YXJsaWdodCB0byBtZWFzdXJlIGV4YWN0IGlyb24gYW5kIG94eWdlbiBsZXZlbHMuJyxcbiAgICBtYXhMZXZlbDogNCxcbiAgICBiYXNlQ29zdDogNjAsXG4gICAgY29zdFN0ZXA6IDY1LFxuICB9LFxuICB7XG4gICAgaWQ6ICdyYWRfc2hpZWxkJyxcbiAgICBuYW1lOiAnUmFkaWF0aW9uIFNoaWVsZGluZycsXG4gICAgZGVzY3JpcHRpb246ICdTaG9ydGVucyBDb3NtaWMgUmF5IEJ1cnN0IGludGVyZmVyZW5jZSBhbmQgYXdhcmRzIGV4dHJhIFJQIHdoZW4gcmVjYWxpYnJhdGluZy4nLFxuICAgIHJlYWxXb3JsZE5vdGU6ICdTcGFjZWNyYWZ0IHVzZSBzaGllbGRpbmcgYW5kIGRpZ2l0YWwgZmlsdGVycyB0byByZWNvdmVyIHF1aWNrbHkgZnJvbSBjb3NtaWMgcmF5cy4nLFxuICAgIG1heExldmVsOiAzLFxuICAgIGJhc2VDb3N0OiA1NSxcbiAgICBjb3N0U3RlcDogNjAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ludGVyZmVyb21ldGVyJyxcbiAgICBuYW1lOiAnRGVlcC1TcGFjZSBJbnRlcmZlcm9tZXRlcicsXG4gICAgZGVzY3JpcHRpb246ICdIaWdobGlnaHRzIGZhaW50IFN0ZWxsYXIgTnVyc2VyaWVzIGFuZCBSb2d1ZSBFeG9wbGFuZXRzIHdpdGggYnJpZ2h0ZXIgcmFkYXIgYmVhY29ucy4nLFxuICAgIHJlYWxXb3JsZE5vdGU6ICdMaW5raW5nIG11bHRpcGxlIHRlbGVzY29wZXMgdG9nZXRoZXIgc2hhcnBlbnMgcmVzb2x1dGlvbiBhY3Jvc3MgdmFzdCBnYWxhY3RpYyBkaXN0YW5jZXMuJyxcbiAgICBtYXhMZXZlbDogMyxcbiAgICBiYXNlQ29zdDogNzAsXG4gICAgY29zdFN0ZXA6IDc1LFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEJPVU5USUVTOiBCb3VudHlEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAnYm91bnR5LTEnLFxuICAgIHRpdGxlOiAnRW1lcmFsZCBSaW5nIFBpb25lZXInLFxuICAgIGRlc2NyaXB0aW9uOiAnQ2hhcnQgMyBIYWJpdGFibGUgV29ybGRzIGluc2lkZSB0aGUgbWlkLWRpc2sgSGFiaXRhYmxlIFpvbmUgKDIwXHUyMDEzMzQga2x5KS4nLFxuICAgIHRhcmdldDogMyxcbiAgICByZXdhcmRScDogODAsXG4gICAgYmFkZ2VJZDogJ2JhZGdlLXBpb25lZXInLFxuICAgIG1ldHJpYzogJ2hhYml0YWJsZV9jaGFydGVkJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYm91bnR5LTInLFxuICAgIHRpdGxlOiAnRmluZCBPdXIgSG9tZSBTdGFyIChTb2wpJyxcbiAgICBkZXNjcmlwdGlvbjogJ0xvY2F0ZSBhbmQgc2NhbiBTb2wgKE91ciBTdW4gJiBFYXJ0aCkgb3JiaXRpbmcgYXQgMjYuMCBrbHkgZnJvbSB0aGUgY29yZS4nLFxuICAgIHRhcmdldDogMSxcbiAgICByZXdhcmRScDogMTAwLFxuICAgIGJhZGdlSWQ6ICdiYWRnZS1ob21ld2FyZCcsXG4gICAgbWV0cmljOiAnc29sX2ZvdW5kJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYm91bnR5LTMnLFxuICAgIHRpdGxlOiAnQ3JhZGxlcyBvZiBTdGFybGlnaHQnLFxuICAgIGRlc2NyaXB0aW9uOiAnU2NhbiAyIGdsb3dpbmcgU3RlbGxhciBOdXJzZXJpZXMgbmVzdGxlZCBhbG9uZyB0aGUgc3BpcmFsIGFybXMuJyxcbiAgICB0YXJnZXQ6IDIsXG4gICAgcmV3YXJkUnA6IDExMCxcbiAgICBiYWRnZUlkOiAnYmFkZ2UtbnVyc2VyeScsXG4gICAgbWV0cmljOiAnbnVyc2VyaWVzX3NjYW5uZWQnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdib3VudHktNCcsXG4gICAgdGl0bGU6ICdDb3NtaWMgU3Rvcm0gVGFtZXInLFxuICAgIGRlc2NyaXB0aW9uOiAnUmVjYWxpYnJhdGUgeW91ciB0ZWxlc2NvcGUgc2hpZWxkIGR1cmluZyAxIENvc21pYyBSYXkgQnVyc3QuJyxcbiAgICB0YXJnZXQ6IDEsXG4gICAgcmV3YXJkUnA6IDk1LFxuICAgIGJhZGdlSWQ6ICdiYWRnZS1zaGllbGQnLFxuICAgIG1ldHJpYzogJ2J1cnN0c19yZWNhbGlicmF0ZWQnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdib3VudHktNScsXG4gICAgdGl0bGU6ICdSb2d1ZSBXb3JsZCBUcmFja2VyJyxcbiAgICBkZXNjcmlwdGlvbjogJ0NhdGNoIGFuZCBzY2FuIDEgZHJpZnRpbmcgUm9ndWUgRXhvcGxhbmV0IGJlZm9yZSBpdCBsZWF2ZXMgdGhlIGdhbGF4eS4nLFxuICAgIHRhcmdldDogMSxcbiAgICByZXdhcmRScDogMTIwLFxuICAgIGJhZGdlSWQ6ICdiYWRnZS1yb2d1ZScsXG4gICAgbWV0cmljOiAncm9ndWVzX3NjYW5uZWQnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdib3VudHktNicsXG4gICAgdGl0bGU6ICdNYXN0ZXIgR2FsYWN0aWMgQ2FydG9ncmFwaGVyJyxcbiAgICBkZXNjcmlwdGlvbjogJ0NoYXJ0IDggSGFiaXRhYmxlIFdvcmxkcyBhY3Jvc3MgdGhlIE1pbGt5IFdheSBzcGlyYWwgcmluZy4nLFxuICAgIHRhcmdldDogOCxcbiAgICByZXdhcmRScDogMjAwLFxuICAgIGJhZGdlSWQ6ICdiYWRnZS1tYXN0ZXInLFxuICAgIG1ldHJpYzogJ2hhYml0YWJsZV9jaGFydGVkJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBCQURHRVM6IEJhZGdlRGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ2JhZGdlLXBpb25lZXInLFxuICAgIG5hbWU6ICdFbWVyYWxkIFJpbmcgUGlvbmVlcicsXG4gICAgZGVzY3JpcHRpb246ICdDaGFydGVkIDMgaGFiaXRhYmxlIHdvcmxkcyBpbiB0aGUgR2FsYWN0aWMgSGFiaXRhYmxlIFpvbmUuJyxcbiAgICBpY29uOiAnXHUyNjA1JyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYmFkZ2UtaG9tZXdhcmQnLFxuICAgIG5hbWU6ICdQYWxlIEJsdWUgRG90JyxcbiAgICBkZXNjcmlwdGlvbjogJ0xvY2F0ZWQgU29sIChPdXIgU3VuICYgRWFydGgpIGF0IDI2LDAwMCBsaWdodC15ZWFycyBmcm9tIHRoZSBjb3JlLicsXG4gICAgaWNvbjogJ1x1MjYwOScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2JhZGdlLW51cnNlcnknLFxuICAgIG5hbWU6ICdTdGFybGlnaHQgQm90YW5pc3QnLFxuICAgIGRlc2NyaXB0aW9uOiAnU2Nhbm5lZCAyIG5ld2Jvcm4gc3Rhci1mb3JtaW5nIFN0ZWxsYXIgTnVyc2VyaWVzLicsXG4gICAgaWNvbjogJ1x1MjcyNicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2JhZGdlLXNoaWVsZCcsXG4gICAgbmFtZTogJ1JhZGlhdGlvbiBFbmdpbmVlcicsXG4gICAgZGVzY3JpcHRpb246ICdTdWNjZXNzZnVsbHkgcmVjYWxpYnJhdGVkIHRoZSBvYnNlcnZhdG9yeSBkdXJpbmcgYSBDb3NtaWMgUmF5IEJ1cnN0LicsXG4gICAgaWNvbjogJ1x1MjVDOCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2JhZGdlLXJvZ3VlJyxcbiAgICBuYW1lOiAnV2FuZGVyZXIgVHJhY2tlcicsXG4gICAgZGVzY3JpcHRpb246ICdUcmFja2VkIGFuZCBzY2FubmVkIGEgZHJpZnRpbmcgUm9ndWUgRXhvcGxhbmV0LicsXG4gICAgaWNvbjogJ1x1MjVDRScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2JhZGdlLW1hc3RlcicsXG4gICAgbmFtZTogJ01hc3RlciBDYXJ0b2dyYXBoZXInLFxuICAgIGRlc2NyaXB0aW9uOiAnTWFwcGVkIDggdGhyaXZpbmcgd29ybGRzIGFjcm9zcyB0aGUgTWlsa3kgV2F5IEhhYml0YWJsZSBSaW5nLicsXG4gICAgaWNvbjogJ1x1MjcyNycsXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0VXBncmFkZUNvc3QoZGVmOiBVcGdyYWRlRGVmLCBjdXJyZW50TGV2ZWw6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBkZWYuYmFzZUNvc3QgKyBjdXJyZW50TGV2ZWwgKiBkZWYuY29zdFN0ZXA7XG59XG4iLCAiaW1wb3J0IHsgR2FsYXh5Wm9uZSwgU2VjdG9yU2FtcGxlLCBTdGFyU3lzdGVtLCBTdGVsbGFyTnVyc2VyeSwgU3VwZXJub3ZhUmVtbmFudCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTUFYX0dBTEFYWV9LTFkgPSA1MDtcbmV4cG9ydCBjb25zdCBHSFpfSU5ORVJfS0xZID0gMjA7XG5leHBvcnQgY29uc3QgR0haX09VVEVSX0tMWSA9IDM0O1xuZXhwb3J0IGNvbnN0IFNPTF9SQURJVVNfS0xZID0gMjYuMDtcblxuLyoqXG4gKiBDb21wdXRlcyB3aGV0aGVyIGEgcG9sYXIgY29vcmRpbmF0ZSBsaWVzIGNsb3NlIHRvIG9uZSBvZiB0aGUgTWlsa3kgV2F5J3MgNCBtYWpvciBzcGlyYWwgYXJtcy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNwaXJhbEFybVN0cmVuZ3RoKHJhZGl1c0tseTogbnVtYmVyLCBhbmdsZVJhZDogbnVtYmVyKTogbnVtYmVyIHtcbiAgaWYgKHJhZGl1c0tseSA8IDcpIHJldHVybiAwO1xuICBjb25zdCBwaXRjaCA9IDIuNjU7XG4gIGNvbnN0IHJMb2cgPSBNYXRoLmxvZyhNYXRoLm1heChyYWRpdXNLbHksIDQpIC8gNyk7XG4gIGxldCBiZXN0ID0gMDtcbiAgZm9yIChsZXQgYXJtID0gMDsgYXJtIDwgNDsgYXJtKyspIHtcbiAgICBjb25zdCBhcm1BbmdsZSA9IHJMb2cgKiBwaXRjaCArIChhcm0gKiBNYXRoLlBJKSAvIDI7XG4gICAgbGV0IGRpZmYgPSBNYXRoLmF0YW4yKE1hdGguc2luKGFuZ2xlUmFkIC0gYXJtQW5nbGUpLCBNYXRoLmNvcyhhbmdsZVJhZCAtIGFybUFuZ2xlKSk7XG4gICAgZGlmZiA9IE1hdGguYWJzKGRpZmYpO1xuICAgIGNvbnN0IHN0cmVuZ3RoID0gTWF0aC5leHAoLShkaWZmICogZGlmZikgLyAwLjE2KTtcbiAgICBpZiAoc3RyZW5ndGggPiBiZXN0KSBiZXN0ID0gc3RyZW5ndGg7XG4gIH1cbiAgcmV0dXJuIGJlc3Q7XG59XG5cbi8qKlxuICogQmFzZSBtZXRhbGxpY2l0eSBbRmUvSF0gaW4gZGV4IGFzIGEgZnVuY3Rpb24gb2YgZ2FsYWN0aWMgcmFkaXVzICgwLi41MCBrbHkpLlxuICogU29sYXIgbWV0YWxsaWNpdHkgPSAwLjAwIGRleCBhdCB+MjYga2x5LlxuICogQ29yZSBpcyBtZXRhbC1yaWNoICgrMC40NSBkZXgpOyBvdXRlciByaW0gaXMgbWV0YWwtcG9vciAoLTAuNjUgZGV4KS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVNZXRhbGxpY2l0eShyYWRpdXNLbHk6IG51bWJlciwgYW5nbGVSYWQ6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IGJhc2UgPSAwLjQ2IC0gMC4wMTc3ICogcmFkaXVzS2x5IC0gMC4wMDAwOCAqIHJhZGl1c0tseSAqIHJhZGl1c0tseTtcbiAgY29uc3QgYXJtQm9vc3QgPSBzcGlyYWxBcm1TdHJlbmd0aChyYWRpdXNLbHksIGFuZ2xlUmFkKSAqIDAuMDY7XG4gIHJldHVybiBNYXRoLnJvdW5kKChiYXNlICsgYXJtQm9vc3QpICogMTAwKSAvIDEwMDtcbn1cblxuLyoqXG4gKiBCYXNlIHN1cGVybm92YSAmIGNvc21pYyByYWRpYXRpb24gaGF6YXJkIGluZGV4ICgwLi4xMDAlKSBhcyBhIGZ1bmN0aW9uIG9mIHJhZGl1cy5cbiAqIENyb3dkZWQgY29yZSAoPCAxOCBrbHkpIGV4cGVyaWVuY2VzIGZyZXF1ZW50IHN0ZXJpbGl6aW5nIHN1cGVybm92YWUuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlUmFkaWF0aW9uKFxuICByYWRpdXNLbHk6IG51bWJlcixcbiAgYW5nbGVSYWQ6IG51bWJlcixcbiAgcmVtbmFudHM6IFN1cGVybm92YVJlbW5hbnRbXSA9IFtdXG4pOiB7IHJhZGlhdGlvblBjdDogbnVtYmVyOyBuZWFyU3VwZXJub3ZhOiBib29sZWFuIH0ge1xuICAvLyBTdGVlcCBleHBvbmVudGlhbCBkcm9wIGZyb20gdGhlIGRlbnNlIGlubmVyIGdhbGF4eVxuICBsZXQgcmFkID0gOTYgKiBNYXRoLmV4cCgtTWF0aC5wb3cocmFkaXVzS2x5IC8gMTcuMiwgMS41NSkpICsgNTtcblxuICBjb25zdCBweCA9IE1hdGguY29zKGFuZ2xlUmFkKSAqIHJhZGl1c0tseTtcbiAgY29uc3QgcHkgPSBNYXRoLnNpbihhbmdsZVJhZCkgKiByYWRpdXNLbHk7XG4gIGxldCBuZWFyU3VwZXJub3ZhID0gZmFsc2U7XG5cbiAgZm9yIChjb25zdCBzbiBvZiByZW1uYW50cykge1xuICAgIGNvbnN0IHN4ID0gTWF0aC5jb3Moc24uYW5nbGVSYWQpICogc24ucmFkaXVzS2x5O1xuICAgIGNvbnN0IHN5ID0gTWF0aC5zaW4oc24uYW5nbGVSYWQpICogc24ucmFkaXVzS2x5O1xuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KHB4IC0gc3gsIHB5IC0gc3kpO1xuICAgIGlmIChkaXN0IDwgc24uaGF6YXJkUmFkaXVzS2x5KSB7XG4gICAgICBjb25zdCBzcGlrZSA9ICgxIC0gZGlzdCAvIHNuLmhhemFyZFJhZGl1c0tseSkgKiA0NDtcbiAgICAgIHJhZCArPSBzcGlrZTtcbiAgICAgIGlmIChzcGlrZSA+IDE0KSBuZWFyU3VwZXJub3ZhID0gdHJ1ZTtcbiAgICB9XG4gIH1cblxuICByZXR1cm4ge1xuICAgIHJhZGlhdGlvblBjdDogTWF0aC5taW4oOTksIE1hdGgubWF4KDQsIE1hdGgucm91bmQocmFkKSkpLFxuICAgIG5lYXJTdXBlcm5vdmEsXG4gIH07XG59XG5cbi8qKlxuICogQ2xhc3NpZmllcyBhIGdhbGFjdGljIHNlY3RvciBpbnRvIENvcmUgU3RlcmlsaXplZCwgSGFiaXRhYmxlIE1pZC1EaXNrLCBvciBNZXRhbC1Qb29yIFJpbS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNsYXNzaWZ5Wm9uZShtZXRhbGxpY2l0eURleDogbnVtYmVyLCByYWRpYXRpb25QY3Q6IG51bWJlcik6IEdhbGF4eVpvbmUge1xuICBpZiAocmFkaWF0aW9uUGN0ID4gNDIpIHtcbiAgICByZXR1cm4gJ2NvcmVfc3RlcmlsaXplZCc7XG4gIH1cbiAgaWYgKG1ldGFsbGljaXR5RGV4IDwgLTAuMjIpIHtcbiAgICByZXR1cm4gJ3JpbV9tZXRhbF9wb29yJztcbiAgfVxuICByZXR1cm4gJ2hhYml0YWJsZSc7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzYW1wbGVTZWN0b3IoXG4gIHJhZGl1c0tseTogbnVtYmVyLFxuICBhbmdsZVJhZDogbnVtYmVyLFxuICByZW1uYW50czogU3VwZXJub3ZhUmVtbmFudFtdID0gW11cbik6IFNlY3RvclNhbXBsZSB7XG4gIGNvbnN0IGNsYW1wZWRSID0gTWF0aC5taW4oTUFYX0dBTEFYWV9LTFksIE1hdGgubWF4KDAuNSwgcmFkaXVzS2x5KSk7XG4gIGNvbnN0IG1ldGFsbGljaXR5RGV4ID0gY29tcHV0ZU1ldGFsbGljaXR5KGNsYW1wZWRSLCBhbmdsZVJhZCk7XG4gIGNvbnN0IHsgcmFkaWF0aW9uUGN0LCBuZWFyU3VwZXJub3ZhIH0gPSBjb21wdXRlUmFkaWF0aW9uKGNsYW1wZWRSLCBhbmdsZVJhZCwgcmVtbmFudHMpO1xuICBjb25zdCB6b25lID0gY2xhc3NpZnlab25lKG1ldGFsbGljaXR5RGV4LCByYWRpYXRpb25QY3QpO1xuICBjb25zdCBpblNwaXJhbEFybSA9IHNwaXJhbEFybVN0cmVuZ3RoKGNsYW1wZWRSLCBhbmdsZVJhZCkgPiAwLjQ1O1xuXG4gIHJldHVybiB7XG4gICAgcmFkaXVzS2x5OiBNYXRoLnJvdW5kKGNsYW1wZWRSICogMTApIC8gMTAsXG4gICAgYW5nbGVSYWQsXG4gICAgbWV0YWxsaWNpdHlEZXgsXG4gICAgcmFkaWF0aW9uUGN0LFxuICAgIHpvbmUsXG4gICAgaW5TcGlyYWxBcm0sXG4gICAgbmVhclN1cGVybm92YSxcbiAgfTtcbn1cblxuLyoqXG4gKiBEZXRlcm1pbmlzdGljIHNlZWRlZCBQUk5HIHNvIHRoZSBNaWxreSBXYXkgc3RhciBjYXRhbG9nIGlzIGNvbnNpc3RlbnQgYW5kIGJhbGFuY2VkLlxuICovXG5mdW5jdGlvbiBjcmVhdGVSbmcoc2VlZDogbnVtYmVyKTogKCkgPT4gbnVtYmVyIHtcbiAgbGV0IHMgPSBzZWVkID4+PiAwO1xuICByZXR1cm4gKCkgPT4ge1xuICAgIHMgPSAocyAqIDE2NjQ1MjUgKyAxMDEzOTA0MjIzKSA+Pj4gMDtcbiAgICByZXR1cm4gcyAvIDQyOTQ5NjcyOTY7XG4gIH07XG59XG5cbmNvbnN0IFNUQVJfUFJFRklYRVMgPSBbXG4gICdBdXJlbGlhJywgJ0tlcGxlcicsICdDeWdudXMnLCAnTHlyYScsICdWZWxhJywgJ0NhcmluYScsICdPcmlvbmlzJywgJ1BlcnNldXMnLFxuICAnU2N1dHVtJywgJ05vcm1hJywgJ1NhZ2l0dGEnLCAnQXF1aWxhJywgJ1NlcnBlbnMnLCAnQ2Fzc2lvcGUnLCAnQ2V0dXMnLCAnRXJpZGFuaScsXG4gICdEcmFjb25pcycsICdQZWdhc3VzJywgJ1RhdXJpJywgJ0F1cmlnYScsICdNb25vY2Vyb3MnLCAnUHVwcGlzJywgJ0NydWNpcycsICdDZW50YXVyaScsXG5dO1xuXG5jb25zdCBTVEFSX1NVRkZJWEVTID0gWydQcmltZScsICdJVicsICdiJywgJ2MnLCAnTWFqb3InLCAnTWlub3InLCAnUmVmdWdlJywgJ0hhdmVuJywgJ1JlYWNoJywgJ0RyaWZ0J107XG5cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZUdhbGF4eUNhdGFsb2coKToge1xuICBzeXN0ZW1zOiBTdGFyU3lzdGVtW107XG4gIHJlbW5hbnRzOiBTdXBlcm5vdmFSZW1uYW50W107XG4gIG51cnNlcmllczogU3RlbGxhck51cnNlcnlbXTtcbn0ge1xuICBjb25zdCBybmcgPSBjcmVhdGVSbmcoMTIyMjIwMjYpO1xuXG4gIC8vIDEuIFN1cGVybm92YSBSZW1uYW50cyAobW9zdGx5IGlubmVyIGRpc2sgKyAxIGVkZ2UgdGhyZWF0IG5lYXIgaW5uZXIgR0haKVxuICBjb25zdCByZW1uYW50czogU3VwZXJub3ZhUmVtbmFudFtdID0gW1xuICAgIHsgaWQ6ICdzbi0xJywgbmFtZTogJ1NhZ2l0dGFyaXVzIEJsYXN0JywgcmFkaXVzS2x5OiA5LjUsIGFuZ2xlUmFkOiAwLjcsIGhhemFyZFJhZGl1c0tseTogNi4yIH0sXG4gICAgeyBpZDogJ3NuLTInLCBuYW1lOiAnTm9ybWEgU2hvY2t3YXZlJywgcmFkaXVzS2x5OiAxMy44LCBhbmdsZVJhZDogMi41NSwgaGF6YXJkUmFkaXVzS2x5OiA2LjAgfSxcbiAgICB7IGlkOiAnc24tMycsIG5hbWU6ICdTY3V0dW0gUmVtbmFudCcsIHJhZGl1c0tseTogMTUuMiwgYW5nbGVSYWQ6IC0xLjM1LCBoYXphcmRSYWRpdXNLbHk6IDUuOCB9LFxuICAgIHsgaWQ6ICdzbi00JywgbmFtZTogJ0NlbnRhdXJ1cyBGbGFyZScsIHJhZGl1c0tseTogMTEuNCwgYW5nbGVSYWQ6IC0yLjYsIGhhemFyZFJhZGl1c0tseTogNi4wIH0sXG4gIF07XG5cbiAgLy8gMi4gU3RlbGxhciBOdXJzZXJpZXMgbmVzdGxlZCBhbG9uZyBzcGlyYWwgYXJtc1xuICBjb25zdCBudXJzZXJpZXM6IFN0ZWxsYXJOdXJzZXJ5W10gPSBbXG4gICAgeyBpZDogJ251ci0xJywgbmFtZTogJ09yaW9uLVNwdXIgQ3JhZGxlJywgcmFkaXVzS2x5OiAyNS41LCBhbmdsZVJhZDogLTAuNzUsIHNjYW5uZWQ6IGZhbHNlLCBzdGFyQ291bnQ6IDQyMCB9LFxuICAgIHsgaWQ6ICdudXItMicsIG5hbWU6ICdDYXJpbmEgU3RhcmZvcmdlJywgcmFkaXVzS2x5OiAyMy4wLCBhbmdsZVJhZDogMS44NSwgc2Nhbm5lZDogZmFsc2UsIHN0YXJDb3VudDogNjgwIH0sXG4gICAgeyBpZDogJ251ci0zJywgbmFtZTogJ1BlcnNldXMgQ2xvdWQnLCByYWRpdXNLbHk6IDMxLjgsIGFuZ2xlUmFkOiAzLjEsIHNjYW5uZWQ6IGZhbHNlLCBzdGFyQ291bnQ6IDMxMCB9LFxuICAgIHsgaWQ6ICdudXItNCcsIG5hbWU6ICdDeWdudXMgTnVyc2VyeScsIHJhZGl1c0tseTogMjkuMCwgYW5nbGVSYWQ6IC0yLjI1LCBzY2FubmVkOiBmYWxzZSwgc3RhckNvdW50OiA1NDAgfSxcbiAgICB7IGlkOiAnbnVyLTUnLCBuYW1lOiAnT3V0ZXIgQXJtIEJsb29tJywgcmFkaXVzS2x5OiAzNy41LCBhbmdsZVJhZDogMC40NSwgc2Nhbm5lZDogZmFsc2UsIHN0YXJDb3VudDogMTkwIH0sXG4gIF07XG5cbiAgY29uc3Qgc3lzdGVtczogU3RhclN5c3RlbVtdID0gW107XG5cbiAgLy8gU3BlY2lhbCByZWFsLXdvcmxkIHN0YXIgc3lzdGVtOiBTb2wgKE91ciBTdW4hKSBhdCAyNi4wIGtseVxuICBjb25zdCBzb2xBbmdsZSA9IDAuNDI7XG4gIGNvbnN0IHNvbFNhbXBsZSA9IHNhbXBsZVNlY3RvcihTT0xfUkFESVVTX0tMWSwgc29sQW5nbGUsIHJlbW5hbnRzKTtcbiAgc3lzdGVtcy5wdXNoKHtcbiAgICBpZDogJ3N5cy1zb2wnLFxuICAgIG5hbWU6ICdTb2wgKE91ciBTdW4gJiBFYXJ0aCknLFxuICAgIHJhZGl1c0tseTogU09MX1JBRElVU19LTFksXG4gICAgYW5nbGVSYWQ6IHNvbEFuZ2xlLFxuICAgIG1ldGFsbGljaXR5RGV4OiAwLjAsXG4gICAgcmFkaWF0aW9uUGN0OiBzb2xTYW1wbGUucmFkaWF0aW9uUGN0LFxuICAgIHpvbmU6ICdoYWJpdGFibGUnLFxuICAgIGNoYXJ0ZWQ6IGZhbHNlLFxuICAgIGlzU29sOiB0cnVlLFxuICAgIHBsYW5ldENvdW50OiA4LFxuICB9KTtcblxuICAvLyBHZW5lcmF0ZSAxNCBIYWJpdGFibGUgTWlkLURpc2sgc3lzdGVtcyBzcHJlYWQgY2xlYW5seSBhcm91bmQgdGhlIGVtZXJhbGQgcmluZ1xuICBmb3IgKGxldCBpID0gMDsgaSA8IDE0OyBpKyspIHtcbiAgICBjb25zdCBhbmdsZSA9IChpIC8gMTQpICogTWF0aC5QSSAqIDIgKyAocm5nKCkgLSAwLjUpICogMC4yODtcbiAgICAvLyBLZWVwIGNsZWFyIG9mIFNvbFxuICAgIGlmIChNYXRoLmFicyhNYXRoLmF0YW4yKE1hdGguc2luKGFuZ2xlIC0gc29sQW5nbGUpLCBNYXRoLmNvcyhhbmdsZSAtIHNvbEFuZ2xlKSkpIDwgMC4yNSkge1xuICAgICAgY29udGludWU7XG4gICAgfVxuICAgIGNvbnN0IHJhZGl1cyA9IDIxLjUgKyBybmcoKSAqIDExLjI7XG4gICAgY29uc3Qgc2FtcGxlID0gc2FtcGxlU2VjdG9yKHJhZGl1cywgYW5nbGUsIHJlbW5hbnRzKTtcbiAgICBpZiAoc2FtcGxlLnpvbmUgIT09ICdoYWJpdGFibGUnKSBjb250aW51ZTtcblxuICAgIHN5c3RlbXMucHVzaCh7XG4gICAgICBpZDogYHN5cy1oYWItJHtpfWAsXG4gICAgICBuYW1lOiBgJHtTVEFSX1BSRUZJWEVTW2kgJSBTVEFSX1BSRUZJWEVTLmxlbmd0aF19ICR7U1RBUl9TVUZGSVhFU1tpICUgU1RBUl9TVUZGSVhFUy5sZW5ndGhdfWAsXG4gICAgICByYWRpdXNLbHk6IHNhbXBsZS5yYWRpdXNLbHksXG4gICAgICBhbmdsZVJhZDogYW5nbGUsXG4gICAgICBtZXRhbGxpY2l0eURleDogc2FtcGxlLm1ldGFsbGljaXR5RGV4LFxuICAgICAgcmFkaWF0aW9uUGN0OiBzYW1wbGUucmFkaWF0aW9uUGN0LFxuICAgICAgem9uZTogJ2hhYml0YWJsZScsXG4gICAgICBjaGFydGVkOiBmYWxzZSxcbiAgICAgIHBsYW5ldENvdW50OiAzICsgTWF0aC5mbG9vcihybmcoKSAqIDUpLFxuICAgIH0pO1xuICB9XG5cbiAgLy8gR2VuZXJhdGUgNyBDb3JlIFN0ZXJpbGl6ZWQgc3lzdGVtcyAoaW5uZXIgZGlzaylcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCA3OyBpKyspIHtcbiAgICBjb25zdCBhbmdsZSA9IChpIC8gNykgKiBNYXRoLlBJICogMiArIHJuZygpICogMC4zNTtcbiAgICBjb25zdCByYWRpdXMgPSA1LjUgKyBybmcoKSAqIDEwLjU7XG4gICAgY29uc3Qgc2FtcGxlID0gc2FtcGxlU2VjdG9yKHJhZGl1cywgYW5nbGUsIHJlbW5hbnRzKTtcbiAgICBzeXN0ZW1zLnB1c2goe1xuICAgICAgaWQ6IGBzeXMtY29yZS0ke2l9YCxcbiAgICAgIG5hbWU6IGBDb3JlLSR7aSArIDF9ICR7U1RBUl9QUkVGSVhFU1soaSArIDEwKSAlIFNUQVJfUFJFRklYRVMubGVuZ3RoXX1gLFxuICAgICAgcmFkaXVzS2x5OiBzYW1wbGUucmFkaXVzS2x5LFxuICAgICAgYW5nbGVSYWQ6IGFuZ2xlLFxuICAgICAgbWV0YWxsaWNpdHlEZXg6IHNhbXBsZS5tZXRhbGxpY2l0eURleCxcbiAgICAgIHJhZGlhdGlvblBjdDogc2FtcGxlLnJhZGlhdGlvblBjdCxcbiAgICAgIHpvbmU6ICdjb3JlX3N0ZXJpbGl6ZWQnLFxuICAgICAgY2hhcnRlZDogZmFsc2UsXG4gICAgICBwbGFuZXRDb3VudDogMSArIE1hdGguZmxvb3Iocm5nKCkgKiAzKSxcbiAgICB9KTtcbiAgfVxuXG4gIC8vIEdlbmVyYXRlIDcgTWV0YWwtUG9vciBSaW0gc3lzdGVtcyAob3V0ZXIgZGlzaylcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCA3OyBpKyspIHtcbiAgICBjb25zdCBhbmdsZSA9IChpIC8gNykgKiBNYXRoLlBJICogMiArIHJuZygpICogMC4zNTtcbiAgICBjb25zdCByYWRpdXMgPSAzNy41ICsgcm5nKCkgKiA5LjU7XG4gICAgY29uc3Qgc2FtcGxlID0gc2FtcGxlU2VjdG9yKHJhZGl1cywgYW5nbGUsIHJlbW5hbnRzKTtcbiAgICBzeXN0ZW1zLnB1c2goe1xuICAgICAgaWQ6IGBzeXMtcmltLSR7aX1gLFxuICAgICAgbmFtZTogYFJpbS0ke2kgKyAxfSAke1NUQVJfUFJFRklYRVNbKGkgKyAxNikgJSBTVEFSX1BSRUZJWEVTLmxlbmd0aF19YCxcbiAgICAgIHJhZGl1c0tseTogc2FtcGxlLnJhZGl1c0tseSxcbiAgICAgIGFuZ2xlUmFkOiBhbmdsZSxcbiAgICAgIG1ldGFsbGljaXR5RGV4OiBzYW1wbGUubWV0YWxsaWNpdHlEZXgsXG4gICAgICByYWRpYXRpb25QY3Q6IHNhbXBsZS5yYWRpYXRpb25QY3QsXG4gICAgICB6b25lOiAncmltX21ldGFsX3Bvb3InLFxuICAgICAgY2hhcnRlZDogZmFsc2UsXG4gICAgICBwbGFuZXRDb3VudDogTWF0aC5mbG9vcihybmcoKSAqIDIpLFxuICAgIH0pO1xuICB9XG5cbiAgcmV0dXJuIHsgc3lzdGVtcywgcmVtbmFudHMsIG51cnNlcmllcyB9O1xufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBDb25jZXB0SWQsIFNhdmVEYXRhLCBVcGdyYWRlU3RhdGUgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnc3BpcmFsX2FybV9jYXJ0b2dyYXBoZXJfdjEnO1xuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlRGVmYXVsdFNhdmUoKTogU2F2ZURhdGEge1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgcnA6IDAsXG4gICAgdG90YWxScEVhcm5lZDogMCxcbiAgICBoYWJpdGFibGVDaGFydGVkOiAwLFxuICAgIHRvdGFsU2VjdG9yc0NoYXJ0ZWQ6IDAsXG4gICAgbnVyc2VyaWVzU2Nhbm5lZDogMCxcbiAgICByb2d1ZXNTY2FubmVkOiAwLFxuICAgIGJ1cnN0c1JlY2FsaWJyYXRlZDogMCxcbiAgICBzb2xGb3VuZDogZmFsc2UsXG4gICAgdHV0b3JpYWxEb25lOiBmYWxzZSxcbiAgICBhY3RpdmVCb3VudHlJbmRleDogMCxcbiAgICBlYXJuZWRCYWRnZXM6IFtdLFxuICAgIHNlZW5Db25jZXB0czogW10sXG4gICAgdXBncmFkZXM6IHtcbiAgICAgIHdpZGVfbWlycm9yOiAwLFxuICAgICAgc3BlY3Ryb2dyYXBoOiAwLFxuICAgICAgcmFkX3NoaWVsZDogMCxcbiAgICAgIGludGVyZmVyb21ldGVyOiAwLFxuICAgIH0sXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3VydmV5U2F2ZSgpOiBQcm9taXNlPHsgZGF0YTogU2F2ZURhdGE7IGhhc0V4aXN0aW5nUHJvZ3Jlc3M6IGJvb2xlYW4gfT4ge1xuICBjb25zdCBkZWZhdWx0cyA9IGNyZWF0ZURlZmF1bHRTYXZlKCk7XG4gIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPiB8IG51bGw+KFNBVkVfS0VZLCBudWxsKTtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4geyBkYXRhOiBkZWZhdWx0cywgaGFzRXhpc3RpbmdQcm9ncmVzczogZmFsc2UgfTtcbiAgfVxuXG4gIGNvbnN0IHJhd1VwZ3JhZGVzOiBQYXJ0aWFsPFVwZ3JhZGVTdGF0ZT4gPVxuICAgIHJhdy51cGdyYWRlcyAmJiB0eXBlb2YgcmF3LnVwZ3JhZGVzID09PSAnb2JqZWN0JyA/IHJhdy51cGdyYWRlcyA6IHt9O1xuICBjb25zdCBkYXRhOiBTYXZlRGF0YSA9IHtcbiAgICAuLi5kZWZhdWx0cyxcbiAgICAuLi5yYXcsXG4gICAgcnA6IE51bWJlci5pc0Zpbml0ZShyYXcucnApID8gTWF0aC5tYXgoMCwgTnVtYmVyKHJhdy5ycCkpIDogZGVmYXVsdHMucnAsXG4gICAgdG90YWxScEVhcm5lZDogTnVtYmVyLmlzRmluaXRlKHJhdy50b3RhbFJwRWFybmVkKVxuICAgICAgPyBNYXRoLm1heCgwLCBOdW1iZXIocmF3LnRvdGFsUnBFYXJuZWQpKVxuICAgICAgOiBkZWZhdWx0cy50b3RhbFJwRWFybmVkLFxuICAgIGhhYml0YWJsZUNoYXJ0ZWQ6IE51bWJlci5pc0Zpbml0ZShyYXcuaGFiaXRhYmxlQ2hhcnRlZClcbiAgICAgID8gTWF0aC5tYXgoMCwgTnVtYmVyKHJhdy5oYWJpdGFibGVDaGFydGVkKSlcbiAgICAgIDogZGVmYXVsdHMuaGFiaXRhYmxlQ2hhcnRlZCxcbiAgICB0b3RhbFNlY3RvcnNDaGFydGVkOiBOdW1iZXIuaXNGaW5pdGUocmF3LnRvdGFsU2VjdG9yc0NoYXJ0ZWQpXG4gICAgICA/IE1hdGgubWF4KDAsIE51bWJlcihyYXcudG90YWxTZWN0b3JzQ2hhcnRlZCkpXG4gICAgICA6IGRlZmF1bHRzLnRvdGFsU2VjdG9yc0NoYXJ0ZWQsXG4gICAgbnVyc2VyaWVzU2Nhbm5lZDogTnVtYmVyLmlzRmluaXRlKHJhdy5udXJzZXJpZXNTY2FubmVkKVxuICAgICAgPyBNYXRoLm1heCgwLCBOdW1iZXIocmF3Lm51cnNlcmllc1NjYW5uZWQpKVxuICAgICAgOiBkZWZhdWx0cy5udXJzZXJpZXNTY2FubmVkLFxuICAgIHJvZ3Vlc1NjYW5uZWQ6IE51bWJlci5pc0Zpbml0ZShyYXcucm9ndWVzU2Nhbm5lZClcbiAgICAgID8gTWF0aC5tYXgoMCwgTnVtYmVyKHJhdy5yb2d1ZXNTY2FubmVkKSlcbiAgICAgIDogZGVmYXVsdHMucm9ndWVzU2Nhbm5lZCxcbiAgICBidXJzdHNSZWNhbGlicmF0ZWQ6IE51bWJlci5pc0Zpbml0ZShyYXcuYnVyc3RzUmVjYWxpYnJhdGVkKVxuICAgICAgPyBNYXRoLm1heCgwLCBOdW1iZXIocmF3LmJ1cnN0c1JlY2FsaWJyYXRlZCkpXG4gICAgICA6IGRlZmF1bHRzLmJ1cnN0c1JlY2FsaWJyYXRlZCxcbiAgICBzb2xGb3VuZDogQm9vbGVhbihyYXcuc29sRm91bmQpLFxuICAgIHR1dG9yaWFsRG9uZTogQm9vbGVhbihyYXcudHV0b3JpYWxEb25lKSxcbiAgICBhY3RpdmVCb3VudHlJbmRleDogTnVtYmVyLmlzRmluaXRlKHJhdy5hY3RpdmVCb3VudHlJbmRleClcbiAgICAgID8gTWF0aC5tYXgoMCwgTnVtYmVyKHJhdy5hY3RpdmVCb3VudHlJbmRleCkpXG4gICAgICA6IGRlZmF1bHRzLmFjdGl2ZUJvdW50eUluZGV4LFxuICAgIGVhcm5lZEJhZGdlczogQXJyYXkuaXNBcnJheShyYXcuZWFybmVkQmFkZ2VzKSA/IHJhdy5lYXJuZWRCYWRnZXMubWFwKFN0cmluZykgOiBbXSxcbiAgICBzZWVuQ29uY2VwdHM6IEFycmF5LmlzQXJyYXkocmF3LnNlZW5Db25jZXB0cylcbiAgICAgID8gKHJhdy5zZWVuQ29uY2VwdHMubWFwKFN0cmluZykgYXMgQ29uY2VwdElkW10pXG4gICAgICA6IFtdLFxuICAgIHVwZ3JhZGVzOiB7XG4gICAgICB3aWRlX21pcnJvcjogTnVtYmVyLmlzRmluaXRlKHJhd1VwZ3JhZGVzLndpZGVfbWlycm9yKVxuICAgICAgICA/IE1hdGgubWF4KDAsIE1hdGgubWluKDQsIE51bWJlcihyYXdVcGdyYWRlcy53aWRlX21pcnJvcikpKVxuICAgICAgICA6IDAsXG4gICAgICBzcGVjdHJvZ3JhcGg6IE51bWJlci5pc0Zpbml0ZShyYXdVcGdyYWRlcy5zcGVjdHJvZ3JhcGgpXG4gICAgICAgID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oNCwgTnVtYmVyKHJhd1VwZ3JhZGVzLnNwZWN0cm9ncmFwaCkpKVxuICAgICAgICA6IDAsXG4gICAgICByYWRfc2hpZWxkOiBOdW1iZXIuaXNGaW5pdGUocmF3VXBncmFkZXMucmFkX3NoaWVsZClcbiAgICAgICAgPyBNYXRoLm1heCgwLCBNYXRoLm1pbigzLCBOdW1iZXIocmF3VXBncmFkZXMucmFkX3NoaWVsZCkpKVxuICAgICAgICA6IDAsXG4gICAgICBpbnRlcmZlcm9tZXRlcjogTnVtYmVyLmlzRmluaXRlKHJhd1VwZ3JhZGVzLmludGVyZmVyb21ldGVyKVxuICAgICAgICA/IE1hdGgubWF4KDAsIE1hdGgubWluKDMsIE51bWJlcihyYXdVcGdyYWRlcy5pbnRlcmZlcm9tZXRlcikpKVxuICAgICAgICA6IDAsXG4gICAgfSxcbiAgfTtcblxuICBjb25zdCBoYXNFeGlzdGluZ1Byb2dyZXNzID0gZGF0YS50b3RhbFNlY3RvcnNDaGFydGVkID4gMCB8fCBkYXRhLnJwID4gMCB8fCBkYXRhLmVhcm5lZEJhZGdlcy5sZW5ndGggPiAwO1xuICByZXR1cm4geyBkYXRhLCBoYXNFeGlzdGluZ1Byb2dyZXNzIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBwZXJzaXN0U3VydmV5U2F2ZShkYXRhOiBTYXZlRGF0YSk6IFByb21pc2U8dm9pZD4ge1xuICB0cnkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShTQVZFX0tFWSwgZGF0YSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBzdG9yYWdlIHF1b3RhIC8gc2FuZGJveCBlZGdlIGVycm9ycyBncmFjZWZ1bGx5XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGF0dGFjaFN1cnZleUF1dG9TYXZlKGdldFNuYXBzaG90OiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICByZXR1cm4gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoeyBbU0FWRV9LRVldOiBnZXRTbmFwc2hvdCgpIH0pLCB7XG4gICAgaW50ZXJ2YWxNczogMTIwMDAsXG4gIH0pO1xufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCB7IGNvbXB1dGVNZXRhbGxpY2l0eSwgY29tcHV0ZVJhZGlhdGlvbiwgR0haX0lOTkVSX0tMWSwgR0haX09VVEVSX0tMWSwgTUFYX0dBTEFYWV9LTFkgfSBmcm9tICcuL3NjaWVuY2UnO1xuaW1wb3J0IHsgUGxvdERvdCwgU2VjdG9yU2FtcGxlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBSYWRhclBsb3R0ZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGNvbnRleHQgPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWNvbnRleHQpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGluaXRpYWxpemUgMkQgY29udGV4dCBmb3IgUmFkYXJQbG90dGVyJyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY29udGV4dDtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoc2FtcGxlOiBTZWN0b3JTYW1wbGUsIGRvdHM6IFBsb3REb3RbXSwgc2NyYW1ibGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgdyA9IHRoaXMuY2FudmFzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmNhbnZhcy5oZWlnaHQ7XG4gICAgY29uc3QgcGFkTCA9IDI0O1xuICAgIGNvbnN0IHBhZFIgPSAxMDtcbiAgICBjb25zdCBwYWRUID0gMTY7XG4gICAgY29uc3QgcGFkQiA9IDE4O1xuICAgIGNvbnN0IHBsb3RXID0gdyAtIHBhZEwgLSBwYWRSO1xuICAgIGNvbnN0IHBsb3RIID0gaCAtIHBhZFQgLSBwYWRCO1xuXG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIEJhY2tncm91bmRcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwNDA5MTknO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIFNoYWRlZCBFbWVyYWxkIEhhYml0YWJsZSBab25lIGJhbmQgKDIwLi4zNCBrbHkpXG4gICAgY29uc3QgZ2h6WDEgPSBwYWRMICsgKEdIWl9JTk5FUl9LTFkgLyBNQVhfR0FMQVhZX0tMWSkgKiBwbG90VztcbiAgICBjb25zdCBnaHpYMiA9IHBhZEwgKyAoR0haX09VVEVSX0tMWSAvIE1BWF9HQUxBWFlfS0xZKSAqIHBsb3RXO1xuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoZ2h6WDEsIDAsIGdoelgyLCAwKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgxNiwgMTg1LCAxMjksIDAuMDgpJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC41LCAncmdiYSg1MiwgMjExLCAxNTMsIDAuMjQpJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTYsIDE4NSwgMTI5LCAwLjA4KScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5maWxsUmVjdChnaHpYMSwgcGFkVCwgZ2h6WDIgLSBnaHpYMSwgcGxvdEgpO1xuXG4gICAgLy8gR0haIHZlcnRpY2FsIGRhc2hlZCBib3VuZGFyaWVzXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1MiwgMjExLCAxNTMsIDAuNDUpJztcbiAgICBjdHguc2V0TGluZURhc2goWzMsIDNdKTtcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhnaHpYMSwgcGFkVCk7XG4gICAgY3R4LmxpbmVUbyhnaHpYMSwgcGFkVCArIHBsb3RIKTtcbiAgICBjdHgubW92ZVRvKGdoelgyLCBwYWRUKTtcbiAgICBjdHgubGluZVRvKGdoelgyLCBwYWRUICsgcGxvdEgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gU3VidGxlIGhvcml6b250YWwgZ3JpZCBsaW5lc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMTQpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSAyOyBpKyspIHtcbiAgICAgIGNvbnN0IHkgPSBwYWRUICsgKHBsb3RIICogaSkgLyAyO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhwYWRMLCB5KTtcbiAgICAgIGN0eC5saW5lVG8ocGFkTCArIHBsb3RXLCB5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBNZXRhbGxpY2l0eSBjdXJ2ZSAoZ29sZClcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZiYmYyNCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDUwOyBpKyspIHtcbiAgICAgIGNvbnN0IHIgPSAoaSAvIDUwKSAqIE1BWF9HQUxBWFlfS0xZO1xuICAgICAgY29uc3QgbSA9IGNvbXB1dGVNZXRhbGxpY2l0eShyLCAwKTtcbiAgICAgIC8vIE1hcCBtZXRhbGxpY2l0eSBbLTAuNzAgLi4gKzAuNTBdIHRvIFswIC4uIDFdXG4gICAgICBjb25zdCBub3JtTSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIChtICsgMC43KSAvIDEuMikpO1xuICAgICAgY29uc3QgeCA9IHBhZEwgKyAociAvIE1BWF9HQUxBWFlfS0xZKSAqIHBsb3RXO1xuICAgICAgY29uc3QgeSA9IHBhZFQgKyAoMSAtIG5vcm1NKSAqIHBsb3RIO1xuICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFN1cGVybm92YSBSYWRpYXRpb24gY3VydmUgKGNvcmFsLXJlZClcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZiNzE4NSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDUwOyBpKyspIHtcbiAgICAgIGNvbnN0IHIgPSAoaSAvIDUwKSAqIE1BWF9HQUxBWFlfS0xZO1xuICAgICAgY29uc3QgeyByYWRpYXRpb25QY3QgfSA9IGNvbXB1dGVSYWRpYXRpb24ociwgMCk7XG4gICAgICBjb25zdCBub3JtUmFkID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgcmFkaWF0aW9uUGN0IC8gMTAwKSk7XG4gICAgICBjb25zdCB4ID0gcGFkTCArIChyIC8gTUFYX0dBTEFYWV9LTFkpICogcGxvdFc7XG4gICAgICBjb25zdCB5ID0gcGFkVCArICgxIC0gbm9ybVJhZCkgKiBwbG90SDtcbiAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBQbG90dGVkIGNoYXJ0ZWQgc2VjdG9yIGRvdHNcbiAgICBmb3IgKGNvbnN0IGQgb2YgZG90cykge1xuICAgICAgY29uc3QgeCA9IHBhZEwgKyAoZC5yYWRpdXNLbHkgLyBNQVhfR0FMQVhZX0tMWSkgKiBwbG90VztcbiAgICAgIGNvbnN0IG5vcm1NID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgKGQubWV0YWxsaWNpdHlEZXggKyAwLjcpIC8gMS4yKSk7XG4gICAgICBjb25zdCB5ID0gcGFkVCArICgxIC0gbm9ybU0pICogcGxvdEg7XG4gICAgICBjdHguZmlsbFN0eWxlID1cbiAgICAgICAgZC56b25lID09PSAnaGFiaXRhYmxlJyA/ICcjMzRkMzk5JyA6IGQuem9uZSA9PT0gJ2NvcmVfc3RlcmlsaXplZCcgPyAnI2ZiNzE4NScgOiAnIzM4YmRmOCc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHgsIHksIDIuOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyBMaXZlIHNjYW5uZXIgY3Vyc29yIGxpbmVcbiAgICBjb25zdCBjdXJzb3JYID0gcGFkTCArIChzYW1wbGUucmFkaXVzS2x5IC8gTUFYX0dBTEFYWV9LTFkpICogcGxvdFc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc2NyYW1ibGVkID8gJyNmNDNmNWUnIDogJyNmZmZmZmYnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oY3Vyc29yWCwgcGFkVCk7XG4gICAgY3R4LmxpbmVUbyhjdXJzb3JYLCBwYWRUICsgcGxvdEgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEN1cnNvciBpbnRlcnNlY3Rpb24gZG90cyBvbiBib3RoIGN1cnZlc1xuICAgIGlmICghc2NyYW1ibGVkKSB7XG4gICAgICBjb25zdCBub3JtTSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIChzYW1wbGUubWV0YWxsaWNpdHlEZXggKyAwLjcpIC8gMS4yKSk7XG4gICAgICBjb25zdCB5TSA9IHBhZFQgKyAoMSAtIG5vcm1NKSAqIHBsb3RIO1xuICAgICAgY29uc3Qgbm9ybVIgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBzYW1wbGUucmFkaWF0aW9uUGN0IC8gMTAwKSk7XG4gICAgICBjb25zdCB5UiA9IHBhZFQgKyAoMSAtIG5vcm1SKSAqIHBsb3RIO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmYmJmMjQnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjdXJzb3JYLCB5TSwgMy42LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmYjcxODUnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjdXJzb3JYLCB5UiwgMy42LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBTdGF0aWMgbm9pc2Ugb3ZlcmxheSBkdXJpbmcgY29zbWljIHJheSBzY3JhbWJsZVxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI0NCwgNjMsIDk0LCAwLjIyKSc7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE4OyBpKyspIHtcbiAgICAgICAgY29uc3QgcnggPSBwYWRMICsgTWF0aC5yYW5kb20oKSAqIHBsb3RXO1xuICAgICAgICBjb25zdCByeSA9IHBhZFQgKyBNYXRoLnJhbmRvbSgpICogcGxvdEg7XG4gICAgICAgIGN0eC5maWxsUmVjdChyeCwgcnksIDE4ICsgTWF0aC5yYW5kb20oKSAqIDI0LCAyKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBMZWdlbmQgbGFiZWxzIGF0IHRvcCAoY2xlYW5seSBzZXBhcmF0ZWQpXG4gICAgY3R4LmZvbnQgPSAnYm9sZCA5cHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZiYmYyNCc7XG4gICAgY3R4LmZpbGxUZXh0KCdNRVRBTFMnLCBwYWRMLCAxMSk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmI3MTg1JztcbiAgICBjdHguZmlsbFRleHQoJ1JBRCcsIHBhZEwgKyA0OCwgMTEpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzM0ZDM5OSc7XG4gICAgY3R4LmZpbGxUZXh0KCdHSFogUklORycsIGdoelgxICsgOCwgMTEpO1xuXG4gICAgLy8gWC1heGlzIGxhYmVsc1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzk0YTNiOCc7XG4gICAgY3R4LmZvbnQgPSAnOXB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICBjdHguZmlsbFRleHQoJzAnLCBwYWRMIC0gMiwgaCAtIDUpO1xuICAgIGN0eC5maWxsVGV4dCgnMjUga2x5JywgcGFkTCArIHBsb3RXICogMC40NCwgaCAtIDUpO1xuICAgIGN0eC5maWxsVGV4dCgnNTAnLCBwYWRMICsgcGxvdFcgLSAxMiwgaCAtIDUpO1xuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IGdhbWVBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgQkFER0VTLCBCT1VOVElFUywgQ09OQ0VQVFMsIGdldFVwZ3JhZGVDb3N0LCBUVVRPUklBTF9TVEVQUywgVVBHUkFERVMgfSBmcm9tICcuL2NvbnRlbnQnO1xuaW1wb3J0IHsgUmFkYXJQbG90dGVyIH0gZnJvbSAnLi9yYWRhclBsb3R0ZXInO1xuaW1wb3J0IHsgQ29uY2VwdElkLCBQbG90RG90LCBTYXZlRGF0YSwgU2VjdG9yU2FtcGxlLCBVcGdyYWRlSWQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBVSUV2ZW50cyB7XG4gIHN0YXJ0TWlzc2lvbjogKHJlc3VtZTogYm9vbGVhbikgPT4gdm9pZDtcbiAgc2tpcFR1dG9yaWFsOiAoKSA9PiB2b2lkO1xuICByZWNhbGlicmF0ZUJ1cnN0OiAoKSA9PiB2b2lkO1xuICBidXlVcGdyYWRlOiAoaWQ6IFVwZ3JhZGVJZCkgPT4gdm9pZDtcbiAgbW9kYWxTdGF0ZUNoYW5nZWQ6IChvcGVuOiBib29sZWFuKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgVUlNYW5hZ2VyIGV4dGVuZHMgRXZlbnRFbWl0dGVyPFVJRXZlbnRzPiB7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TdGFydDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQ29udGludWU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRpdGxlSGludDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBodWRSb290OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRScDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkSGFiaXRhYmxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRCb3VudHlUZXh0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRCb3VudHlQcm9ncmVzczogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdXBncmFkZURvdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbXV0ZUxhYmVsOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHR1dG9yaWFsQmFubmVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRvcmlhbFN0ZXBCYWRnZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxCb2R5OiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGJ1cnN0QmFubmVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidXJzdFN1YjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVjYWxpYnJhdGU6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdG9hc3RDb250YWluZXI6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgcmFkYXJCb2R5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SYWRhclRvZ2dsZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmFkYXJab25lQmFkZ2U6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRlbFJhZGl1czogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGVsTWV0YWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRlbFJhZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmFkYXJDYXB0aW9uOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwbG90dGVyOiBSYWRhclBsb3R0ZXI7XG4gIHByaXZhdGUgcmFkYXJDb2xsYXBzZWQgPSBmYWxzZTtcblxuICBwcml2YXRlIGNvbmNlcHRNb2RhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2VwdEV5ZWJyb3c6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2VwdEJvZHk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRSZWFsV29ybGQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRRdWV1ZTogQ29uY2VwdElkW10gPSBbXTtcbiAgcHJpdmF0ZSBhY3RpdmVDb25jZXB0OiBDb25jZXB0SWQgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIGRyYXdlck1vZGFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkcmF3ZXJUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZHJhd2VyQ29udGVudDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZHJhd2VyVGFiQnV0dG9uczogTm9kZUxpc3RPZjxIVE1MQnV0dG9uRWxlbWVudD47XG4gIHByaXZhdGUgYWN0aXZlRHJhd2VyVGFiOiAndXBncmFkZXMnIHwgJ2JhZGdlcycgfCAnZ3VpZGUnID0gJ3VwZ3JhZGVzJztcbiAgcHJpdmF0ZSBkcmF3ZXJPcGVuID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBsYXRlc3RTYXZlOiBTYXZlRGF0YSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgICB0aGlzLmJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuQ29udGludWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbnRpbnVlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy50aXRsZUhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtY29udHJvbHMtaGludCcpITtcblxuICAgIHRoaXMuaHVkUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcm9vdCcpITtcbiAgICB0aGlzLmh1ZFJwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1ycCcpITtcbiAgICB0aGlzLmh1ZEhhYml0YWJsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtaGFiaXRhYmxlJykhO1xuICAgIHRoaXMuaHVkQm91bnR5VGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYm91bnR5LXRleHQnKSE7XG4gICAgdGhpcy5odWRCb3VudHlQcm9ncmVzcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYm91bnR5LXByb2dyZXNzJykhO1xuICAgIHRoaXMudXBncmFkZURvdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1cGdyYWRlLWRvdCcpITtcbiAgICB0aGlzLm11dGVMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtdXRlLWxhYmVsJykhO1xuXG4gICAgdGhpcy50dXRvcmlhbEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1iYW5uZXInKSE7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXBCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1zdGVwLWJhZGdlJykhO1xuICAgIHRoaXMudHV0b3JpYWxUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC10aXRsZScpITtcbiAgICB0aGlzLnR1dG9yaWFsQm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1ib2R5JykhO1xuXG4gICAgdGhpcy5idXJzdEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidXJzdC1iYW5uZXInKSE7XG4gICAgdGhpcy5idXJzdFN1YiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidXJzdC1zdWInKSE7XG4gICAgdGhpcy5idG5SZWNhbGlicmF0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVjYWxpYnJhdGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMudG9hc3RDb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9hc3QtY29udGFpbmVyJykhO1xuXG4gICAgdGhpcy5yYWRhckJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmFkYXItYm9keScpITtcbiAgICB0aGlzLmJ0blJhZGFyVG9nZ2xlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yYWRhci10b2dnbGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnJhZGFyWm9uZUJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JhZGFyLXpvbmUtYmFkZ2UnKSE7XG4gICAgdGhpcy50ZWxSYWRpdXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVsLXJhZGl1cycpITtcbiAgICB0aGlzLnRlbE1ldGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlbC1tZXRhbCcpITtcbiAgICB0aGlzLnRlbFJhZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZWwtcmFkJykhO1xuICAgIHRoaXMucmFkYXJDYXB0aW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JhZGFyLWNhcHRpb24nKSE7XG4gICAgdGhpcy5wbG90dGVyID0gbmV3IFJhZGFyUGxvdHRlcihkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmFkYXItY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQpO1xuXG4gICAgdGhpcy5jb25jZXB0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1tb2RhbCcpITtcbiAgICB0aGlzLmNvbmNlcHRFeWVicm93ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtZXllYnJvdycpITtcbiAgICB0aGlzLmNvbmNlcHRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXRpdGxlJykhO1xuICAgIHRoaXMuY29uY2VwdEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1ib2R5JykhO1xuICAgIHRoaXMuY29uY2VwdFJlYWxXb3JsZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXJlYWx3b3JsZCcpITtcblxuICAgIHRoaXMuZHJhd2VyTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZHJhd2VyLW1vZGFsJykhO1xuICAgIHRoaXMuZHJhd2VyVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZHJhd2VyLXRpdGxlJykhO1xuICAgIHRoaXMuZHJhd2VyQ29udGVudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkcmF3ZXItY29udGVudCcpITtcbiAgICB0aGlzLmRyYXdlclRhYkJ1dHRvbnMgPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmRyYXdlci10YWInKTtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMudXBkYXRlRGV2aWNlQ29weSgpO1xuICAgIHRoaXMuc3luY011dGVCdXR0b24oKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRGV2aWNlQ29weSgpOiB2b2lkIHtcbiAgICBjb25zdCBpc1RvdWNoID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgIGlmIChpc1RvdWNoKSB7XG4gICAgICB0aGlzLnRpdGxlSGludC50ZXh0Q29udGVudCA9ICdUYXAgYW55IHNlY3RvciB0byBzY2FuIFx1MjAyMiBEcmFnIGZpbmdlciB0byBwcmV2aWV3IHRlbGVtZXRyeSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGl0bGVIaW50LnRleHRDb250ZW50ID0gJ0NsaWNrIGFueSBzZWN0b3IgdG8gc2NhbiBcdTIwMjIgTW92ZSBtb3VzZSBvciBhcnJvd3MgdG8gcGxvdCB0ZWxlbWV0cnknO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgZ2FtZUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBnYW1lQXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuZW1pdCgnc3RhcnRNaXNzaW9uJywgZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Db250aW51ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGdhbWVBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLmVtaXQoJ3N0YXJ0TWlzc2lvbicsIHRydWUpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1za2lwLXR1dG9yaWFsJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLmVtaXQoJ3NraXBUdXRvcmlhbCcpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZWNhbGlicmF0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGdhbWVBdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy5lbWl0KCdyZWNhbGlicmF0ZUJ1cnN0Jyk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXVwZ3JhZGVzJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLm9wZW5EcmF3ZXIoJ3VwZ3JhZGVzJyk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWJhZGdlcycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGdhbWVBdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy5vcGVuRHJhd2VyKCdiYWRnZXMnKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYm91bnR5LWNoaXAnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBnYW1lQXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMub3BlbkRyYXdlcignYmFkZ2VzJyk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWd1aWRlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLm9wZW5EcmF3ZXIoJ2d1aWRlJyk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBnYW1lQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGdhbWVBdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnN5bmNNdXRlQnV0dG9uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJhZGFyVG9nZ2xlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLnJhZGFyQ29sbGFwc2VkID0gIXRoaXMucmFkYXJDb2xsYXBzZWQ7XG4gICAgICB0aGlzLnJhZGFyQm9keS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCB0aGlzLnJhZGFyQ29sbGFwc2VkKTtcbiAgICAgIHRoaXMuYnRuUmFkYXJUb2dnbGUudGV4dENvbnRlbnQgPSB0aGlzLnJhZGFyQ29sbGFwc2VkID8gJ1Nob3cnIDogJ0hpZGUnO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb25jZXB0LW9rJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlQ3VycmVudENvbmNlcHQoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZHJhd2VyLWNsb3NlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlRHJhd2VyKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmRyYXdlclRhYkJ1dHRvbnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGdhbWVBdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgICBjb25zdCB0YWIgPSBidG4uZGF0YXNldC50YWIgYXMgJ3VwZ3JhZGVzJyB8ICdiYWRnZXMnIHwgJ2d1aWRlJztcbiAgICAgICAgdGhpcy5hY3RpdmVEcmF3ZXJUYWIgPSB0YWI7XG4gICAgICAgIHRoaXMucmVuZGVyRHJhd2VyKCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0cyBmb3IgbW9kYWxzICYgc3RhcnRcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChldikgPT4ge1xuICAgICAgaWYgKCF0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICAgIGlmIChldi5rZXkgPT09ICdFbnRlcicgfHwgZXYua2V5ID09PSAnICcpIHtcbiAgICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIGdhbWVBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIGdhbWVBdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgICAgIHRoaXMuZW1pdCgnc3RhcnRNaXNzaW9uJywgZmFsc2UpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmFjdGl2ZUNvbmNlcHQgJiYgKGV2LmtleSA9PT0gJ0VudGVyJyB8fCBldi5rZXkgPT09ICcgJyB8fCBldi5rZXkgPT09ICdFc2NhcGUnKSkge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBnYW1lQXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgICAgdGhpcy5jbG9zZUN1cnJlbnRDb25jZXB0KCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmRyYXdlck9wZW4gJiYgZXYua2V5ID09PSAnRXNjYXBlJykge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmNsb3NlRHJhd2VyKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0UmVzdW1lQXZhaWxhYmxlKGF2YWlsYWJsZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuQ29udGludWUuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWF2YWlsYWJsZSk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0dhbWVwbGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkUm9vdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzeW5jTXV0ZUJ1dHRvbigpOiB2b2lkIHtcbiAgICB0aGlzLm11dGVMYWJlbC50ZXh0Q29udGVudCA9IGdhbWVBdWRpby5pc011dGVkKCkgPyAnTVVURUQnIDogJ1NGWCBPTic7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlSHVkKHNhdmU6IFNhdmVEYXRhKTogdm9pZCB7XG4gICAgdGhpcy5sYXRlc3RTYXZlID0gc2F2ZTtcbiAgICB0aGlzLmh1ZFJwLnRleHRDb250ZW50ID0gU3RyaW5nKHNhdmUucnApO1xuICAgIHRoaXMuaHVkSGFiaXRhYmxlLnRleHRDb250ZW50ID0gU3RyaW5nKHNhdmUuaGFiaXRhYmxlQ2hhcnRlZCk7XG5cbiAgICAvLyBBY3RpdmUgYm91bnR5XG4gICAgY29uc3QgYm91bnR5ID0gQk9VTlRJRVNbc2F2ZS5hY3RpdmVCb3VudHlJbmRleF07XG4gICAgaWYgKGJvdW50eSkge1xuICAgICAgY29uc3QgcHJvZ3Jlc3MgPSB0aGlzLmdldEJvdW50eVByb2dyZXNzKHNhdmUsIGJvdW50eS5tZXRyaWMpO1xuICAgICAgdGhpcy5odWRCb3VudHlUZXh0LnRleHRDb250ZW50ID0gYm91bnR5LnRpdGxlO1xuICAgICAgdGhpcy5odWRCb3VudHlQcm9ncmVzcy50ZXh0Q29udGVudCA9IGAke01hdGgubWluKHByb2dyZXNzLCBib3VudHkudGFyZ2V0KX0vJHtib3VudHkudGFyZ2V0fWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaHVkQm91bnR5VGV4dC50ZXh0Q29udGVudCA9ICdBbGwgQm91bnRpZXMgQ29tcGxldGUhJztcbiAgICAgIHRoaXMuaHVkQm91bnR5UHJvZ3Jlc3MudGV4dENvbnRlbnQgPSAnXHUyNjA1JztcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiBhbnkgdGVsZXNjb3BlIHVwZ3JhZGUgaXMgYWZmb3JkYWJsZVxuICAgIGNvbnN0IGNhbkFmZm9yZCA9IFVQR1JBREVTLnNvbWUoKHUpID0+IHtcbiAgICAgIGNvbnN0IGx2bCA9IHNhdmUudXBncmFkZXNbdS5pZF07XG4gICAgICByZXR1cm4gbHZsIDwgdS5tYXhMZXZlbCAmJiBzYXZlLnJwID49IGdldFVwZ3JhZGVDb3N0KHUsIGx2bCk7XG4gICAgfSk7XG4gICAgdGhpcy51cGdyYWRlRG90LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFjYW5BZmZvcmQpO1xuXG4gICAgaWYgKHRoaXMuZHJhd2VyT3Blbikge1xuICAgICAgdGhpcy5yZW5kZXJEcmF3ZXIoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldEJvdW50eVByb2dyZXNzKHNhdmU6IFNhdmVEYXRhLCBtZXRyaWM6IHN0cmluZyk6IG51bWJlciB7XG4gICAgc3dpdGNoIChtZXRyaWMpIHtcbiAgICAgIGNhc2UgJ2hhYml0YWJsZV9jaGFydGVkJzpcbiAgICAgICAgcmV0dXJuIHNhdmUuaGFiaXRhYmxlQ2hhcnRlZDtcbiAgICAgIGNhc2UgJ251cnNlcmllc19zY2FubmVkJzpcbiAgICAgICAgcmV0dXJuIHNhdmUubnVyc2VyaWVzU2Nhbm5lZDtcbiAgICAgIGNhc2UgJ3JvZ3Vlc19zY2FubmVkJzpcbiAgICAgICAgcmV0dXJuIHNhdmUucm9ndWVzU2Nhbm5lZDtcbiAgICAgIGNhc2UgJ2J1cnN0c19yZWNhbGlicmF0ZWQnOlxuICAgICAgICByZXR1cm4gc2F2ZS5idXJzdHNSZWNhbGlicmF0ZWQ7XG4gICAgICBjYXNlICdzb2xfZm91bmQnOlxuICAgICAgICByZXR1cm4gc2F2ZS5zb2xGb3VuZCA/IDEgOiAwO1xuICAgICAgY2FzZSAndG90YWxfc2VjdG9ycyc6XG4gICAgICAgIHJldHVybiBzYXZlLnRvdGFsU2VjdG9yc0NoYXJ0ZWQ7XG4gICAgICBkZWZhdWx0OlxuICAgICAgICByZXR1cm4gMDtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlVHV0b3JpYWwoc3RlcEluZGV4OiBudW1iZXIsIGRvbmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoZG9uZSB8fCBzdGVwSW5kZXggPj0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbc3RlcEluZGV4XTtcbiAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwQmFkZ2UudGV4dENvbnRlbnQgPSBgR1VJREUgJHtzdGVwLnN0ZXB9IC8gJHtUVVRPUklBTF9TVEVQUy5sZW5ndGh9YDtcbiAgICB0aGlzLnR1dG9yaWFsVGl0bGUudGV4dENvbnRlbnQgPSBzdGVwLnRpdGxlO1xuICAgIHRoaXMudHV0b3JpYWxCb2R5LnRleHRDb250ZW50ID0gc3RlcC5ib2R5O1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZUNvc21pY0J1cnN0KGFjdGl2ZTogYm9vbGVhbiwgcmVtYWluaW5nU2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIWFjdGl2ZSkge1xuICAgICAgdGhpcy5idXJzdEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5idXJzdEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmJ1cnN0U3ViLnRleHRDb250ZW50ID0gYFJlYWRpbmdzIHNjcmFtYmxlZCAoJHtNYXRoLmNlaWwocmVtYWluaW5nU2VjKX1zIGxlZnQpLiBUYXAgUmVjYWxpYnJhdGUgZm9yIGJvbnVzIFJQIWA7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlVGVsZW1ldHJ5KHNhbXBsZTogU2VjdG9yU2FtcGxlLCBkb3RzOiBQbG90RG90W10sIHNjcmFtYmxlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGxvdHRlci5yZW5kZXIoc2FtcGxlLCBkb3RzLCBzY3JhbWJsZWQpO1xuXG4gICAgaWYgKHNjcmFtYmxlZCkge1xuICAgICAgdGhpcy50ZWxSYWRpdXMudGV4dENvbnRlbnQgPSAnPz8uPyBrbHknO1xuICAgICAgdGhpcy50ZWxNZXRhbC50ZXh0Q29udGVudCA9ICdFUlInO1xuICAgICAgdGhpcy50ZWxSYWQudGV4dENvbnRlbnQgPSAnU0NSQU1CTEVEJztcbiAgICAgIHRoaXMucmFkYXJab25lQmFkZ2UudGV4dENvbnRlbnQgPSAnSU5URVJGRVJFTkNFJztcbiAgICAgIHRoaXMucmFkYXJab25lQmFkZ2UuY2xhc3NOYW1lID0gJ3pvbmUtYmFkZ2Ugem9uZS1zY3JhbWJsZWQnO1xuICAgICAgdGhpcy5yYWRhckNhcHRpb24udGV4dENvbnRlbnQgPSAnQ29zbWljIHJheSBidXJzdCBzY3JhbWJsaW5nIHNlbnNvcnMgXHUyMDE0IHJlY2FsaWJyYXRlIHNoaWVsZCEnO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMudGVsUmFkaXVzLnRleHRDb250ZW50ID0gYCR7c2FtcGxlLnJhZGl1c0tseS50b0ZpeGVkKDEpfSBrbHlgO1xuICAgIGNvbnN0IHNpZ24gPSBzYW1wbGUubWV0YWxsaWNpdHlEZXggPj0gMCA/ICcrJyA6ICcnO1xuICAgIHRoaXMudGVsTWV0YWwudGV4dENvbnRlbnQgPSBgJHtzaWdufSR7c2FtcGxlLm1ldGFsbGljaXR5RGV4LnRvRml4ZWQoMil9YDtcbiAgICB0aGlzLnRlbFJhZC50ZXh0Q29udGVudCA9IGAke3NhbXBsZS5yYWRpYXRpb25QY3R9JWA7XG5cbiAgICBpZiAoc2FtcGxlLnpvbmUgPT09ICdoYWJpdGFibGUnKSB7XG4gICAgICB0aGlzLnJhZGFyWm9uZUJhZGdlLnRleHRDb250ZW50ID0gJ0hBQklUQUJMRSBSSU5HJztcbiAgICAgIHRoaXMucmFkYXJab25lQmFkZ2UuY2xhc3NOYW1lID0gJ3pvbmUtYmFkZ2Ugem9uZS1oYWJpdGFibGUnO1xuICAgICAgdGhpcy5yYWRhckNhcHRpb24udGV4dENvbnRlbnQgPSAnUmljaCBtZXRhbHMgKyBzYWZlIHJhZGlhdGlvbiEgSWRlYWwgZm9yIHJvY2t5IGJpb3NwaGVyZXMuJztcbiAgICB9IGVsc2UgaWYgKHNhbXBsZS56b25lID09PSAnY29yZV9zdGVyaWxpemVkJykge1xuICAgICAgdGhpcy5yYWRhclpvbmVCYWRnZS50ZXh0Q29udGVudCA9ICdISUdIIFJBRElBVElPTic7XG4gICAgICB0aGlzLnJhZGFyWm9uZUJhZGdlLmNsYXNzTmFtZSA9ICd6b25lLWJhZGdlIHpvbmUtY29yZSc7XG4gICAgICB0aGlzLnJhZGFyQ2FwdGlvbi50ZXh0Q29udGVudCA9IHNhbXBsZS5uZWFyU3VwZXJub3ZhXG4gICAgICAgID8gJ1N1cGVybm92YSByZW1uYW50IHNob2Nrd2F2ZSEgU3RlcmlsaXppbmcgcmFkaWF0aW9uIHNwaWtlLidcbiAgICAgICAgOiAnVG9vIGNsb3NlIHRvIGdhbGFjdGljIGNvcmUgXHUyMDE0IGZyZXF1ZW50IHN1cGVybm92YWUgc3RlcmlsaXplIGxpZmUuJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yYWRhclpvbmVCYWRnZS50ZXh0Q29udGVudCA9ICdMT1cgTUVUQUxTJztcbiAgICAgIHRoaXMucmFkYXJab25lQmFkZ2UuY2xhc3NOYW1lID0gJ3pvbmUtYmFkZ2Ugem9uZS1yaW0nO1xuICAgICAgdGhpcy5yYWRhckNhcHRpb24udGV4dENvbnRlbnQgPSAnT3V0ZXIgcmltIGlzIHNhZmUsIGJ1dCB0b28gZmV3IGhlYXZ5IG1ldGFscyB0byBmb3JtIHJvY2t5IHdvcmxkcy4nO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBxdWV1ZUNvbmNlcHQoaWQ6IENvbmNlcHRJZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmFjdGl2ZUNvbmNlcHQgPT09IGlkIHx8IHRoaXMuY29uY2VwdFF1ZXVlLmluY2x1ZGVzKGlkKSkgcmV0dXJuO1xuICAgIHRoaXMuY29uY2VwdFF1ZXVlLnB1c2goaWQpO1xuICAgIGlmICghdGhpcy5hY3RpdmVDb25jZXB0ICYmICF0aGlzLmRyYXdlck9wZW4pIHtcbiAgICAgIHRoaXMuc2hvd05leHRDb25jZXB0KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXRNb2RhbEh1ZEhpZGRlbihoaWRkZW46IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAodGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgdGhpcy5odWRSb290LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGhpZGRlbik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93TmV4dENvbmNlcHQoKTogdm9pZCB7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMuY29uY2VwdFF1ZXVlLnNoaWZ0KCk7XG4gICAgaWYgKCFuZXh0KSB7XG4gICAgICB0aGlzLmFjdGl2ZUNvbmNlcHQgPSBudWxsO1xuICAgICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNldE1vZGFsSHVkSGlkZGVuKHRoaXMuZHJhd2VyT3Blbik7XG4gICAgICB0aGlzLmVtaXQoJ21vZGFsU3RhdGVDaGFuZ2VkJywgdGhpcy5kcmF3ZXJPcGVuKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgZGVmID0gQ09OQ0VQVFNbbmV4dF07XG4gICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gbmV4dDtcbiAgICB0aGlzLmNvbmNlcHRFeWVicm93LnRleHRDb250ZW50ID0gZGVmLmV5ZWJyb3c7XG4gICAgdGhpcy5jb25jZXB0VGl0bGUudGV4dENvbnRlbnQgPSBkZWYudGl0bGU7XG4gICAgdGhpcy5jb25jZXB0Qm9keS50ZXh0Q29udGVudCA9IGRlZi5ib2R5O1xuICAgIHRoaXMuY29uY2VwdFJlYWxXb3JsZC50ZXh0Q29udGVudCA9IGRlZi5yZWFsV29ybGQ7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zZXRNb2RhbEh1ZEhpZGRlbih0cnVlKTtcbiAgICB0aGlzLmVtaXQoJ21vZGFsU3RhdGVDaGFuZ2VkJywgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGNsb3NlQ3VycmVudENvbmNlcHQoKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gbnVsbDtcbiAgICB0aGlzLnNob3dOZXh0Q29uY2VwdCgpO1xuICB9XG5cbiAgcHVibGljIG9wZW5EcmF3ZXIodGFiOiAndXBncmFkZXMnIHwgJ2JhZGdlcycgfCAnZ3VpZGUnKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVEcmF3ZXJUYWIgPSB0YWI7XG4gICAgdGhpcy5kcmF3ZXJPcGVuID0gdHJ1ZTtcbiAgICB0aGlzLmRyYXdlck1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc2V0TW9kYWxIdWRIaWRkZW4odHJ1ZSk7XG4gICAgdGhpcy5yZW5kZXJEcmF3ZXIoKTtcbiAgICB0aGlzLmVtaXQoJ21vZGFsU3RhdGVDaGFuZ2VkJywgdHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgY2xvc2VEcmF3ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5kcmF3ZXJPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5kcmF3ZXJNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBpZiAodGhpcy5jb25jZXB0UXVldWUubGVuZ3RoID4gMCAmJiAhdGhpcy5hY3RpdmVDb25jZXB0KSB7XG4gICAgICB0aGlzLnNob3dOZXh0Q29uY2VwdCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNldE1vZGFsSHVkSGlkZGVuKEJvb2xlYW4odGhpcy5hY3RpdmVDb25jZXB0KSk7XG4gICAgICB0aGlzLmVtaXQoJ21vZGFsU3RhdGVDaGFuZ2VkJywgQm9vbGVhbih0aGlzLmFjdGl2ZUNvbmNlcHQpKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaXNNb2RhbE9wZW4oKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuZHJhd2VyT3BlbiB8fCBCb29sZWFuKHRoaXMuYWN0aXZlQ29uY2VwdCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckRyYXdlcigpOiB2b2lkIHtcbiAgICBjb25zdCBzYXZlID0gdGhpcy5sYXRlc3RTYXZlO1xuICAgIGlmICghc2F2ZSkgcmV0dXJuO1xuXG4gICAgdGhpcy5kcmF3ZXJUYWJCdXR0b25zLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGJ0bi5kYXRhc2V0LnRhYiA9PT0gdGhpcy5hY3RpdmVEcmF3ZXJUYWIpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5kcmF3ZXJDb250ZW50LmlubmVySFRNTCA9ICcnO1xuXG4gICAgaWYgKHRoaXMuYWN0aXZlRHJhd2VyVGFiID09PSAndXBncmFkZXMnKSB7XG4gICAgICB0aGlzLmRyYXdlclRpdGxlLnRleHRDb250ZW50ID0gYFRlbGVzY29wZSBMZW5zZXMgKCR7c2F2ZS5ycH0gUlApYDtcbiAgICAgIGZvciAoY29uc3QgdSBvZiBVUEdSQURFUykge1xuICAgICAgICBjb25zdCBsdmwgPSBzYXZlLnVwZ3JhZGVzW3UuaWRdO1xuICAgICAgICBjb25zdCBtYXhlZCA9IGx2bCA+PSB1Lm1heExldmVsO1xuICAgICAgICBjb25zdCBjb3N0ID0gZ2V0VXBncmFkZUNvc3QodSwgbHZsKTtcbiAgICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBjYXJkLmNsYXNzTmFtZSA9ICdpdGVtLWNhcmQnO1xuICAgICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaXRlbS1jYXJkLXRleHRcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJpdGVtLWNhcmQtdGl0bGVcIj4ke3UubmFtZX0gPHNwYW4gc3R5bGU9XCJjb2xvcjojMzRkMzk5O2ZvbnQtc2l6ZToxMnB4O1wiPkx2ICR7bHZsfS8ke3UubWF4TGV2ZWx9PC9zcGFuPjwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIml0ZW0tY2FyZC1kZXNjXCI+JHt1LmRlc2NyaXB0aW9ufTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIml0ZW0tY2FyZC1tZXRhXCI+UmVhbCBBc3Ryb25vbXk6ICR7dS5yZWFsV29ybGROb3RlfTwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICBgO1xuICAgICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgYnRuLmNsYXNzTmFtZSA9ICdidG4tYnV5JztcbiAgICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgYnRuLnRleHRDb250ZW50ID0gbWF4ZWQgPyAnTUFYRUQnIDogYCR7Y29zdH0gUlBgO1xuICAgICAgICBidG4uZGlzYWJsZWQgPSBtYXhlZCB8fCBzYXZlLnJwIDwgY29zdDtcbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuZW1pdCgnYnV5VXBncmFkZScsIHUuaWQpO1xuICAgICAgICB9KTtcbiAgICAgICAgY2FyZC5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgICB0aGlzLmRyYXdlckNvbnRlbnQuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLmFjdGl2ZURyYXdlclRhYiA9PT0gJ2JhZGdlcycpIHtcbiAgICAgIHRoaXMuZHJhd2VyVGl0bGUudGV4dENvbnRlbnQgPSAnU3RlbGxhciBCb3VudGllcyAmIFJlc2VhcmNoIEJhZGdlcyc7XG4gICAgICBjb25zdCBhY3RpdmVCb3VudHkgPSBCT1VOVElFU1tzYXZlLmFjdGl2ZUJvdW50eUluZGV4XTtcbiAgICAgIGlmIChhY3RpdmVCb3VudHkpIHtcbiAgICAgICAgY29uc3QgcHJvZ3Jlc3MgPSB0aGlzLmdldEJvdW50eVByb2dyZXNzKHNhdmUsIGFjdGl2ZUJvdW50eS5tZXRyaWMpO1xuICAgICAgICBjb25zdCBiQ2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBiQ2FyZC5jbGFzc05hbWUgPSAnaXRlbS1jYXJkIGVhcm5lZCc7XG4gICAgICAgIGJDYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaXRlbS1jYXJkLXRleHRcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJpdGVtLWNhcmQtdGl0bGVcIj5BY3RpdmUgQm91bnR5OiAke2FjdGl2ZUJvdW50eS50aXRsZX08L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJpdGVtLWNhcmQtZGVzY1wiPiR7YWN0aXZlQm91bnR5LmRlc2NyaXB0aW9ufTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIml0ZW0tY2FyZC1tZXRhXCI+UHJvZ3Jlc3M6ICR7TWF0aC5taW4ocHJvZ3Jlc3MsIGFjdGl2ZUJvdW50eS50YXJnZXQpfSAvICR7YWN0aXZlQm91bnR5LnRhcmdldH0gJmJ1bGw7IFJld2FyZDogKyR7YWN0aXZlQm91bnR5LnJld2FyZFJwfSBSUCAmYW1wOyBCYWRnZTwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICBgO1xuICAgICAgICB0aGlzLmRyYXdlckNvbnRlbnQuYXBwZW5kQ2hpbGQoYkNhcmQpO1xuICAgICAgfVxuXG4gICAgICBmb3IgKGNvbnN0IGJhZGdlIG9mIEJBREdFUykge1xuICAgICAgICBjb25zdCB1bmxvY2tlZCA9IHNhdmUuZWFybmVkQmFkZ2VzLmluY2x1ZGVzKGJhZGdlLmlkKTtcbiAgICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBjYXJkLmNsYXNzTmFtZSA9IGBpdGVtLWNhcmQgJHt1bmxvY2tlZCA/ICdlYXJuZWQnIDogJyd9YDtcbiAgICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cIml0ZW0tY2FyZC10ZXh0XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiaXRlbS1jYXJkLXRpdGxlXCI+JHtiYWRnZS5pY29ufSAke2JhZGdlLm5hbWV9PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiaXRlbS1jYXJkLWRlc2NcIj4ke2JhZGdlLmRlc2NyaXB0aW9ufTwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYmFkZ2UtcGlsbCAke3VubG9ja2VkID8gJycgOiAnbG9ja2VkJ31cIj4ke3VubG9ja2VkID8gJ0VBUk5FRCcgOiAnTE9DS0VEJ308L3NwYW4+XG4gICAgICAgIGA7XG4gICAgICAgIHRoaXMuZHJhd2VyQ29udGVudC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kcmF3ZXJUaXRsZS50ZXh0Q29udGVudCA9ICdBc3Ryb2Jpb2xvZ3kgRmllbGQgR3VpZGUnO1xuICAgICAgY29uc3QgYWxsSWRzID0gT2JqZWN0LmtleXMoQ09OQ0VQVFMpIGFzIENvbmNlcHRJZFtdO1xuICAgICAgZm9yIChjb25zdCBpZCBvZiBhbGxJZHMpIHtcbiAgICAgICAgY29uc3QgZGVmID0gQ09OQ0VQVFNbaWRdO1xuICAgICAgICBjb25zdCBkaXNjb3ZlcmVkID0gc2F2ZS5zZWVuQ29uY2VwdHMuaW5jbHVkZXMoaWQpO1xuICAgICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIGNhcmQuY2xhc3NOYW1lID0gYGl0ZW0tY2FyZCAke2Rpc2NvdmVyZWQgPyAnZWFybmVkJyA6ICcnfWA7XG4gICAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJpdGVtLWNhcmQtdGV4dFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIml0ZW0tY2FyZC10aXRsZVwiPiR7ZGVmLnRpdGxlfTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIml0ZW0tY2FyZC1kZXNjXCI+JHtkaXNjb3ZlcmVkID8gZGVmLmJvZHkgOiAnS2VlcCBleHBsb3JpbmcgdGhlIGdhbGF4eSB0byB1bmxvY2sgdGhpcyBmaWVsZCBndWlkZSBlbnRyeSEnfTwvZGl2PlxuICAgICAgICAgICAgJHtkaXNjb3ZlcmVkID8gYDxkaXYgY2xhc3M9XCJpdGVtLWNhcmQtbWV0YVwiPlJlYWwtV29ybGQgTGluazogJHtkZWYucmVhbFdvcmxkfTwvZGl2PmAgOiAnJ31cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgICAgdGhpcy5kcmF3ZXJDb250ZW50LmFwcGVuZENoaWxkKGNhcmQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzaG93VG9hc3QobWVzc2FnZTogc3RyaW5nLCB2YXJpYW50OiAnZW1lcmFsZCcgfCAnZ29sZCcgfCAnY29yYWwnIHwgJ3Zpb2xldCcgPSAnZW1lcmFsZCcpOiB2b2lkIHtcbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIGVsLmNsYXNzTmFtZSA9IGB0b2FzdC1pdGVtICR7dmFyaWFudCAhPT0gJ2VtZXJhbGQnID8gYHRvYXN0LSR7dmFyaWFudH1gIDogJyd9YDtcbiAgICBlbC50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy50b2FzdENvbnRhaW5lci5hcHBlbmRDaGlsZChlbCk7XG4gICAgd2hpbGUgKHRoaXMudG9hc3RDb250YWluZXIuY2hpbGRyZW4ubGVuZ3RoID4gMykge1xuICAgICAgdGhpcy50b2FzdENvbnRhaW5lci5yZW1vdmVDaGlsZCh0aGlzLnRvYXN0Q29udGFpbmVyLmZpcnN0Q2hpbGQhKTtcbiAgICB9XG4gICAgd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKGVsLnBhcmVudEVsZW1lbnQpIGVsLnBhcmVudEVsZW1lbnQucmVtb3ZlQ2hpbGQoZWwpO1xuICAgIH0sIDM0MDApO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFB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LElBQzNDO0FBRUEsVUFBTSxLQUFLLElBQUksVUFBVTtBQUN6QixVQUFNLGNBQWMsSUFBSSxZQUFZO0FBQ3BDLGdCQUFZLE9BQU8sRUFBRTtBQUVyQixVQUFNLFNBQXVDO0FBQUEsTUFDM0MsTUFBTSxlQUFBQyxRQUFPO0FBQUEsTUFDYixRQUFRO0FBQUEsTUFDUixpQkFBaUI7QUFBQSxNQUNqQixPQUFPO0FBQUEsUUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFFBQ25CLE9BQU8sT0FBTztBQUFBLFFBQ2QsUUFBUSxPQUFPO0FBQUEsTUFDakI7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsT0FBTyxDQUFDLFdBQVc7QUFBQSxJQUNyQjtBQUVBLFVBQU0sT0FBTyxJQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNO0FBR25DLFNBQUssT0FBTyxLQUFLLFNBQVMsTUFBTTtBQUM5QixZQUFNLFNBQVMsS0FBSztBQUNwQixVQUFJLFFBQVE7QUFDVixlQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxPQUFPO0FBQ2xELGFBQUcsZUFBZTtBQUNsQixzQkFBWSxVQUFVLElBQUk7QUFBQSxRQUM1QixDQUFDO0FBQ0QsZUFBTyxpQkFBaUIsd0JBQXdCLE1BQU07QUFDcEQsc0JBQVksVUFBVSxLQUFLO0FBQUEsUUFDN0IsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGLENBQUM7QUFHRCxXQUFPLE9BQU87QUFBQSxNQUNaLElBQUksUUFBUTtBQUNWLGVBQU8sWUFBWSxlQUFlO0FBQUEsTUFDcEM7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxjQUFNLEtBQUssVUFBVTtBQUNyQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsc0JBQVksZUFBZSxFQUFFO0FBQUEsUUFDL0I7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQ04sb0JBQVksVUFBVSxJQUFJO0FBQUEsTUFDNUI7QUFBQSxNQUNBLFNBQVM7QUFDUCxvQkFBWSxVQUFVLEtBQUs7QUFBQSxNQUM3QjtBQUFBLE1BQ0EsZUFBZTtBQUNiLG9CQUFZLGFBQWEsS0FBSztBQUFBLE1BQ2hDO0FBQUEsTUFDQSxVQUFVLFdBQW1CLFdBQVcsR0FBRztBQUN6QyxvQkFBWSxVQUFVLFdBQVcsUUFBUTtBQUFBLE1BQzNDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxZQUFVOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciJdCn0K
