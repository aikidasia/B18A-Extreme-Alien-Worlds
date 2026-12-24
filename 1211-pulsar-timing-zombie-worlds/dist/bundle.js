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
  var ObservatoryAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.55,
        muteStorageKey: "pulsar_timing_muted_v1",
        defaultSfxMinGapMs: 45
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/observatory_bgm.mp3",
        tick: "assets/audio/sfx_tick.wav",
        static: "assets/audio/sfx_static.wav",
        tune: "assets/audio/sfx_tune.wav",
        recalibrate: "assets/audio/sfx_recalibrate.wav",
        discover: "assets/audio/sfx_discover.wav",
        click: "assets/audio/sfx_click.wav",
        warn: "assets/audio/sfx_warn.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 900 });
      }
    }
    playTick(pitchShift = 0) {
      if (!this.bgmStarted) return;
      const rate = Math.max(0.85, Math.min(1.25, 1 + pitchShift * 0.14));
      this.audio.playSfx("tick", { volume: 0.22, rate, minGapMs: 220 });
    }
    playStatic() {
      if (!this.bgmStarted) return;
      this.audio.playSfx("static", { volume: 0.32, jitter: 0.08, minGapMs: 700 });
    }
    playTune(freqNorm) {
      if (!this.bgmStarted) return;
      const rate = 0.78 + freqNorm * 0.55;
      this.audio.playSfx("tune", { volume: 0.22, rate, minGapMs: 90 });
    }
    playRecalibrate() {
      this.audio.unlock();
      this.audio.playSfx("recalibrate", { volume: 0.65, minGapMs: 200 });
    }
    playDiscover() {
      this.audio.unlock();
      this.audio.playSfx("discover", { volume: 0.75, minGapMs: 300 });
    }
    playClick() {
      this.audio.unlock();
      this.audio.playSfx("click", { volume: 0.45, minGapMs: 60 });
    }
    playWarn() {
      this.audio.unlock();
      this.audio.playSfx("warn", { volume: 0.5, minGapMs: 180 });
    }
    toggleMute() {
      this.audio.unlock();
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/data.ts
  var PLANETS = [
    {
      id: "draugr",
      designation: "PSR B1257+12 b",
      name: "Draugr",
      stageLabel: "STAGE 1/3 \xB7 INNER SIGNAL",
      orbitDays: "25.3 days",
      massEarths: "0.02 Earths",
      wobbleLabel: "\xB115 \u03BCs",
      orbitRadiusNorm: 0.36,
      orbitSpeed: 1.15,
      spriteSize: 28,
      spritePath: "assets/sprites/planet_draugr.png",
      waveFreq: 3.4,
      waveAmp: 0.36,
      targetFreq: 42,
      freqDriftAmp: 0,
      freqDriftSpeed: 0,
      staticRate: 0.16,
      summary: "A tiny, Moon-mass rocky world racing around the dead pulsar in just 25 days. Its faint, rapid gravitational tug creates a subtle high-frequency ripple in the radio arrival times.",
      scienceFact: "Key Fact: Draugr is the lowest-mass exoplanet ever measured by pulsar timing\u2014only about twice as heavy as Earth\u2019s Moon!",
      logDetail: "Confirmed in 1994, Draugr (named after an undead creature from Norse folklore) orbits closest to PSR B1257+12. Because it is so light, astronomers needed years of ultra-precise microsecond radio measurements to spot its rapid 25.26-day wobble."
    },
    {
      id: "poltergeist",
      designation: "PSR B1257+12 c",
      name: "Poltergeist",
      stageLabel: "STAGE 2/3 \xB7 MID SIGNAL",
      orbitDays: "66.5 days",
      massEarths: "4.3 Earths",
      wobbleLabel: "\xB11.2 ms",
      orbitRadiusNorm: 0.61,
      orbitSpeed: 0.62,
      spriteSize: 40,
      spritePath: "assets/sprites/planet_poltergeist.png",
      waveFreq: 2.1,
      waveAmp: 0.64,
      targetFreq: 70,
      freqDriftAmp: 7,
      freqDriftSpeed: 0.32,
      staticRate: 0.25,
      summary: "A heavy rocky super-Earth over 4 times Earth\u2019s mass! Its strong gravity visibly pulls and pushes the pulsar, creating a bold, unmistakable rhythmic timing wave.",
      scienceFact: "Key Fact: Announced in January 1992 by Aleksander Wolszczan and Dale Frail, Poltergeist and Phobetor were the very first confirmed exoplanets in history!",
      logDetail: "Poltergeist orbits at 0.36 AU\u2014roughly Mercury\u2019s distance from our Sun\u2014bathed in fierce radiation from the neutron star. Its 66.54-day rhythm was so clear in Arecibo telescope data that it proved planets can exist even around dead stars."
    },
    {
      id: "phobetor",
      designation: "PSR B1257+12 d",
      name: "Phobetor",
      stageLabel: "STAGE 3/3 \xB7 OUTER SIGNAL",
      orbitDays: "98.2 days",
      massEarths: "3.9 Earths",
      wobbleLabel: "\xB11.4 ms",
      orbitRadiusNorm: 0.85,
      orbitSpeed: 0.38,
      spriteSize: 38,
      spritePath: "assets/sprites/planet_phobetor.png",
      waveFreq: 1.35,
      waveAmp: 0.72,
      targetFreq: 28,
      freqDriftAmp: 10,
      freqDriftSpeed: 0.42,
      staticRate: 0.32,
      summary: "The outermost rocky super-Earth in the system. Its wider, slower 98-day orbit stretches the timing residual into a sweeping, deep wave across the oscilloscope.",
      scienceFact: "Key Fact: Poltergeist and Phobetor are locked near a 3:2 orbital resonance, gently tugging on each other\u2014which helped astronomers confirm they were real planets, not star glitches!",
      logDetail: "Phobetor (named after the spirit of nightmares in ancient myth) orbits in 98.21 days. Together with Draugr and Poltergeist, it likely formed from metal-rich fallback debris left over after the original star exploded as a supernova."
    }
  ];
  var PULSAR_LOG_ENTRY = {
    id: "pulsar_base",
    name: "PSR B1257+12 (Lich)",
    designation: "Millisecond Pulsar \xB7 Virgo",
    spritePath: "assets/sprites/pulsar_core.png",
    detail: "Located ~2,300 light-years away, PSR B1257+12 is a city-sized collapsed neutron star spinning 160.8 times every single second! Its twin radio beams sweep past Earth like a cosmic lighthouse with atomic-clock precision."
  };
  var CONCEPTS = {
    pulsar: {
      id: "pulsar",
      title: "What Is a Pulsar?",
      body: "When a massive star runs out of fuel and explodes as a supernova, its core crushes down into a super-dense ball only ~20 km wide\u2014a neutron star. As it spins, it shoots twin beams of radio waves into space like a lighthouse.",
      keyIdea: '<strong>Key Idea:</strong> Every time PSR B1257+12\u2019s beam sweeps past Earth (160 times per second!), our radio telescope hears a crisp "tick."'
    },
    timing_residual: {
      id: "timing_residual",
      title: "Spotting Planets with Timing Residuals",
      body: "A lone pulsar ticks with astonishing regularity. But if a planet orbits it, the planet\u2019s gravity gently tugs the pulsar closer to Earth (ticks arrive a few microseconds early) and then farther away (ticks arrive late).",
      keyIdea: '<strong>Key Idea:</strong> Plotting those tiny "early vs. late" differences creates a smooth golden sine wave\u2014the hidden planet\u2019s fingerprint!'
    },
    cosmic_static: {
      id: "cosmic_static",
      title: "Filtering Cosmic Static",
      body: "Radio signals travel 2,300 light-years through clouds of charged space gas and solar wind, picking up magenta static interference along the way. Astronomers use a bandpass filter to tune into the cleanest radio frequency.",
      keyIdea: "<strong>Key Idea:</strong> Slide the <strong>Noise Filter</strong> to match the glowing cyan target frequency band on the oscilloscope."
    },
    recalibrate: {
      id: "recalibrate",
      title: "Wave Drift & Recalibration",
      body: "Heavy bursts of cosmic static can knock the receiver\u2019s timing clock off-center, making the golden wave drift up or down off the zero line.",
      keyIdea: "<strong>Key Idea:</strong> When the <strong>Recalibrate</strong> button flashes magenta, tap it to snap the tracking wave back to center and clear the static burst!"
    },
    zombie_worlds: {
      id: "zombie_worlds",
      title: 'How Do "Zombie" Planets Form?',
      body: "A supernova explosion would normally blast nearby planets apart. So how did Draugr, Poltergeist, and Phobetor end up orbiting a dead star? Scientists think they were born AFTER the explosion!",
      keyIdea: '<strong>Key Idea:</strong> Heavy debris that fell back toward the dead neutron star formed a swirling disk\u2014and clumped together into brand-new "second-generation" rocky zombie planets!'
    }
  };
  var TUTORIAL_STEPS = [
    {
      id: "read_ticks",
      stepNumber: 1,
      title: "1. Read the Timing Wave",
      body: "Watch the cyan radio ticks and the pulsing timing wave. A hidden planet is tugging the pulsar toward and away from Earth, making ticks arrive early and late!",
      hint: "Observe the oscilloscope",
      anchor: "oscilloscope",
      hasNextButton: true
    },
    {
      id: "tune_filter",
      stepNumber: 2,
      title: "2. Filter Cosmic Static",
      body: "Magenta static is jittering the signal! Drag the Noise Filter slider until the cyan cursor lines up with the glowing target band (around 420 MHz).",
      hint: "Tune slider to ~420 MHz",
      anchor: "filter",
      hasNextButton: false
    },
    {
      id: "recalibrate",
      stepNumber: 3,
      title: "3. Recalibrate the Wave",
      body: "A static burst pushed the wave off-center! Tap the Recalibrate button to snap the tracking baseline back to zero.",
      hint: "Tap Recalibrate",
      anchor: "recalibrate",
      hasNextButton: false
    },
    {
      id: "lock_signal",
      stepNumber: 4,
      title: "4. Lock the Planet Signal",
      body: "Clarity is above 72% and the golden wobble wave is crystal clear! Tap Lock Signal to confirm your first zombie exoplanet!",
      hint: "Tap Lock Signal",
      anchor: "lock",
      hasNextButton: false
    }
  ];

  // src/renderer.ts
  var ObservatoryRenderer = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    bgImg;
    pulsarImg;
    planetImgs;
    layout = {
      isPortrait: false,
      observatory: { x: 16, y: 76, w: 420, h: 480 },
      oscilloscope: { x: 452, y: 76, w: 800, h: 480 }
    };
    constructor(canvas) {
      this.canvas = canvas;
      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Could not initialize 2D rendering context");
      }
      this.ctx = context;
      this.bgImg = this.loadImage("assets/backgrounds/space_observatory.png");
      this.pulsarImg = this.loadImage("assets/sprites/pulsar_core.png");
      this.planetImgs = {
        draugr: this.loadImage("assets/sprites/planet_draugr.png"),
        poltergeist: this.loadImage("assets/sprites/planet_poltergeist.png"),
        phobetor: this.loadImage("assets/sprites/planet_phobetor.png")
      };
    }
    loadImage(src) {
      const img = new Image();
      img.src = src;
      return img;
    }
    resize(topInset, bottomInset) {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      const padX = this.width < 600 ? 10 : 16;
      const gap = this.width < 600 ? 10 : 14;
      const safeTop = Math.max(topInset + 8, 66);
      const safeBottom = Math.max(bottomInset + 10, 96);
      const availW = Math.max(200, this.width - padX * 2);
      const availH = Math.max(180, this.height - safeTop - safeBottom);
      const isPortrait = this.height > this.width && this.width < 760;
      if (isPortrait) {
        const obsH = Math.round(availH * 0.42);
        const oscH = Math.max(120, availH - obsH - gap);
        this.layout = {
          isPortrait: true,
          observatory: { x: padX, y: safeTop, w: availW, h: obsH },
          oscilloscope: { x: padX, y: safeTop + obsH + gap, w: availW, h: oscH }
        };
      } else {
        const obsW = Math.round(Math.min(440, availW * 0.37));
        const oscW = Math.max(240, availW - obsW - gap);
        this.layout = {
          isPortrait: false,
          observatory: { x: padX, y: safeTop, w: obsW, h: availH },
          oscilloscope: { x: padX + obsW + gap, y: safeTop, w: oscW, h: availH }
        };
      }
    }
    render(sim) {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      ctx.fillStyle = "#070B12";
      ctx.fillRect(0, 0, this.width, this.height);
      if (this.bgImg.complete && this.bgImg.naturalWidth > 0) {
        const imgAspect = this.bgImg.naturalWidth / this.bgImg.naturalHeight;
        const viewAspect = this.width / this.height;
        let drawW = this.width;
        let drawH = this.height;
        let drawX = 0;
        let drawY = 0;
        if (viewAspect > imgAspect) {
          drawH = this.width / imgAspect;
          drawY = (this.height - drawH) * 0.5;
        } else {
          drawW = this.height * imgAspect;
          drawX = (this.width - drawW) * 0.5;
        }
        ctx.globalAlpha = 0.85;
        ctx.drawImage(this.bgImg, drawX, drawY, drawW, drawH);
        ctx.globalAlpha = 1;
      }
      this.drawObservatoryPanel(ctx, sim, this.layout.observatory);
      this.drawOscilloscopePanel(ctx, sim, this.layout.oscilloscope);
      ctx.restore();
    }
    drawPanelFrame(ctx, rect, title, rightTag, accentColor = "rgba(0, 240, 255, 0.32)") {
      const r = 12;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(rect.x, rect.y, rect.w, rect.h, r);
      ctx.fillStyle = "rgba(8, 14, 24, 0.78)";
      ctx.fill();
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = accentColor;
      ctx.stroke();
      ctx.fillStyle = "rgba(0, 240, 255, 0.08)";
      ctx.beginPath();
      ctx.roundRect(rect.x, rect.y, rect.w, 28, [r, r, 0, 0]);
      ctx.fill();
      ctx.font = '700 12px "Chakra Petch", sans-serif';
      ctx.fillStyle = "#00F0FF";
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      ctx.fillText(title, rect.x + 12, rect.y + 14);
      if (rightTag) {
        ctx.font = '400 11px "Space Mono", monospace';
        ctx.fillStyle = "#8BA8C7";
        ctx.textAlign = "right";
        ctx.fillText(rightTag, rect.x + rect.w - 12, rect.y + 14);
      }
      ctx.restore();
    }
    drawObservatoryPanel(ctx, sim, rect) {
      this.drawPanelFrame(ctx, rect, "PULSAR SYSTEM \xB7 PSR B1257+12", "2,300 LY");
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(rect.x + 1, rect.y + 29, rect.w - 2, rect.h - 30, [0, 0, 11, 11]);
      ctx.clip();
      const innerH = rect.h - 28;
      const cx = rect.x + rect.w * 0.5;
      const cy = rect.y + 28 + innerH * 0.5;
      const maxR = Math.max(46, Math.min(rect.w, innerH) * 0.43);
      ctx.strokeStyle = "rgba(0, 240, 255, 0.08)";
      ctx.lineWidth = 1;
      for (let i = 1; i <= 3; i++) {
        ctx.beginPath();
        ctx.arc(cx, cy, maxR * i / 3, 0, Math.PI * 2);
        ctx.stroke();
      }
      const wobble = sim.sampleResidual(0.5) * 4.5;
      const px = cx + wobble;
      const py = cy + Math.cos(sim.elapsed * 2.1) * 1.5;
      const beamLen = Math.max(rect.w, innerH) * 0.8;
      for (let side = 0; side < 2; side++) {
        const ang = sim.pulsarAngle + side * Math.PI;
        const spread = 0.16;
        const grad = ctx.createRadialGradient(px, py, 6, px, py, beamLen);
        grad.addColorStop(0, `rgba(0, 240, 255, ${0.42 + sim.beamFlash * 0.25})`);
        grad.addColorStop(0.35, "rgba(0, 240, 255, 0.14)");
        grad.addColorStop(1, "rgba(0, 240, 255, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.arc(px, py, beamLen, ang - spread, ang + spread);
        ctx.closePath();
        ctx.fill();
      }
      if (sim.beamFlash > 0.05) {
        const pulseR = 18 + (1 - sim.beamFlash) * maxR * 1.1;
        ctx.strokeStyle = `rgba(0, 240, 255, ${sim.beamFlash * 0.55})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, pulseR, 0, Math.PI * 2);
        ctx.stroke();
      }
      const activePlanetId = sim.currentPlanet.id;
      for (const p of PLANETS) {
        const isFound = sim.discovered.includes(p.id);
        const isCurrent = p.id === activePlanetId && sim.screen === "playing";
        const orbitR = maxR * p.orbitRadiusNorm;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, orbitR, 0, Math.PI * 2);
        if (isFound) {
          ctx.strokeStyle = "rgba(255, 184, 0, 0.42)";
          ctx.lineWidth = 1.4;
        } else if (isCurrent) {
          ctx.strokeStyle = "rgba(0, 240, 255, 0.28)";
          ctx.setLineDash([5, 6]);
          ctx.lineWidth = 1.2;
        } else {
          ctx.strokeStyle = "rgba(139, 168, 199, 0.1)";
          ctx.setLineDash([3, 8]);
          ctx.lineWidth = 1;
        }
        ctx.stroke();
        ctx.restore();
        const ang = sim.planetAngles[p.id];
        const ox = cx + Math.cos(ang) * orbitR;
        const oy = cy + Math.sin(ang) * orbitR;
        const scaleFactor = Math.max(0.65, Math.min(1.08, maxR / 155));
        const size = p.spriteSize * scaleFactor;
        if (isFound) {
          const halo = ctx.createRadialGradient(ox, oy, size * 0.2, ox, oy, size * 0.9);
          halo.addColorStop(0, "rgba(255, 184, 0, 0.35)");
          halo.addColorStop(1, "rgba(255, 184, 0, 0)");
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(ox, oy, size * 0.9, 0, Math.PI * 2);
          ctx.fill();
          const img = this.planetImgs[p.id];
          if (img.complete && img.naturalWidth > 0) {
            ctx.drawImage(img, ox - size * 0.5, oy - size * 0.5, size, size);
          } else {
            ctx.fillStyle = "#FFB800";
            ctx.beginPath();
            ctx.arc(ox, oy, size * 0.35, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.font = '700 11px "Chakra Petch", sans-serif';
          ctx.fillStyle = "#FFB800";
          ctx.textAlign = "center";
          ctx.textBaseline = "top";
          ctx.fillText(p.name.toUpperCase(), ox, oy + size * 0.52 + 2);
        } else if (isCurrent) {
          const revealAlpha = Math.max(0.18, sim.signalClarity / 115);
          ctx.save();
          ctx.strokeStyle = `rgba(255, 184, 0, ${revealAlpha})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(ox, oy, 9 + Math.sin(sim.elapsed * 5) * 2, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = `rgba(255, 184, 0, ${revealAlpha * 0.75})`;
          ctx.beginPath();
          ctx.arc(ox, oy, 3.5, 0, Math.PI * 2);
          ctx.fill();
          if (sim.signalClarity >= 60) {
            ctx.font = '700 10px "Space Mono", monospace';
            ctx.fillStyle = `rgba(255, 184, 0, ${revealAlpha})`;
            ctx.textAlign = "center";
            ctx.textBaseline = "bottom";
            ctx.fillText("SIGNAL ?", ox, oy - 12);
          }
          ctx.restore();
        }
      }
      const pulsarSize = Math.max(44, Math.min(76, maxR * 0.44));
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(sim.pulsarAngle * 0.35);
      if (this.pulsarImg.complete && this.pulsarImg.naturalWidth > 0) {
        ctx.drawImage(this.pulsarImg, -pulsarSize * 0.5, -pulsarSize * 0.5, pulsarSize, pulsarSize);
      } else {
        ctx.fillStyle = "#00F0FF";
        ctx.beginPath();
        ctx.arc(0, 0, pulsarSize * 0.28, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.font = '400 10px "Space Mono", monospace';
      ctx.fillStyle = "rgba(0, 240, 255, 0.72)";
      ctx.textAlign = "right";
      ctx.textBaseline = "bottom";
      ctx.fillText("TO EARTH RADIO DISH \u2192", rect.x + rect.w - 10, rect.y + rect.h - 8);
      ctx.restore();
    }
    drawOscilloscopePanel(ctx, sim, rect) {
      const clarityColor = sim.signalClarity >= 72 ? "#00E68A" : sim.signalClarity >= 45 ? "#FFB800" : "#FF3366";
      const scopeTitle = rect.w < 460 ? "OSCILLOSCOPE \xB7 RESIDUAL" : "OPTICS WAVE OSCILLOSCOPE \xB7 TIMING RESIDUAL";
      this.drawPanelFrame(
        ctx,
        rect,
        scopeTitle,
        `CLARITY ${sim.signalClarity}%`,
        sim.signalClarity >= 72 ? "rgba(0, 230, 138, 0.55)" : "rgba(0, 240, 255, 0.32)"
      );
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(rect.x + 1, rect.y + 29, rect.w - 2, rect.h - 30, [0, 0, 11, 11]);
      ctx.clip();
      const pad = 12;
      const stripY = rect.y + 38;
      const stripH = 26;
      const stripW = rect.w - pad * 2;
      const bandW = stripW * 0.62;
      const clarityW = stripW - bandW - 14;
      ctx.fillStyle = "rgba(7, 13, 24, 0.9)";
      ctx.strokeStyle = "rgba(0, 240, 255, 0.25)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(rect.x + pad, stripY, bandW, stripH, 6);
      ctx.fill();
      ctx.stroke();
      const targetNorm = sim.targetFreq / 100;
      const zoneW = bandW * 0.14;
      const zoneX = rect.x + pad + targetNorm * bandW - zoneW * 0.5;
      ctx.fillStyle = "rgba(0, 240, 255, 0.24)";
      ctx.fillRect(
        Math.max(rect.x + pad + 2, zoneX),
        stripY + 2,
        Math.min(zoneW, bandW - 4),
        stripH - 4
      );
      ctx.strokeStyle = "#00F0FF";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(rect.x + pad + targetNorm * bandW, stripY + 2);
      ctx.lineTo(rect.x + pad + targetNorm * bandW, stripY + stripH - 2);
      ctx.stroke();
      const playerX = rect.x + pad + sim.filterValue / 100 * bandW;
      ctx.fillStyle = Math.abs(sim.filterValue - sim.targetFreq) <= 8 ? "#00E68A" : "#FFB800";
      ctx.beginPath();
      ctx.roundRect(playerX - 3, stripY + 3, 6, stripH - 6, 3);
      ctx.fill();
      ctx.font = '700 10px "Space Mono", monospace';
      ctx.fillStyle = "#8BA8C7";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("BANDPASS TARGET", rect.x + pad + 8, stripY + stripH * 0.5);
      const cX = rect.x + pad + bandW + 14;
      ctx.fillStyle = "rgba(7, 13, 24, 0.9)";
      ctx.strokeStyle = "rgba(0, 240, 255, 0.25)";
      ctx.beginPath();
      ctx.roundRect(cX, stripY, clarityW, stripH, 6);
      ctx.fill();
      ctx.stroke();
      const fillW = Math.max(0, (clarityW - 4) * sim.signalClarity / 100);
      ctx.fillStyle = clarityColor;
      ctx.globalAlpha = 0.32;
      ctx.beginPath();
      ctx.roundRect(cX + 2, stripY + 2, fillW, stripH - 4, 4);
      ctx.fill();
      ctx.globalAlpha = 1;
      const threshX = cX + 2 + (clarityW - 4) * 0.72;
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.moveTo(threshX, stripY + 2);
      ctx.lineTo(threshX, stripY + stripH - 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '700 10px "Space Mono", monospace';
      ctx.fillStyle = clarityColor;
      ctx.textAlign = "center";
      ctx.fillText(`CLARITY ${sim.signalClarity}%`, cX + clarityW * 0.5, stripY + stripH * 0.5);
      const plotX = rect.x + 48;
      const plotY = stripY + stripH + 12;
      const plotW = Math.max(120, rect.w - 62);
      const plotH = Math.max(80, rect.y + rect.h - plotY - 24);
      const midY = plotY + plotH * 0.5;
      const ampPx = plotH * 0.42;
      ctx.fillStyle = "#060B13";
      ctx.fillRect(plotX, plotY, plotW, plotH);
      ctx.strokeStyle = "rgba(0, 240, 255, 0.1)";
      ctx.lineWidth = 1;
      const cols = 10;
      for (let i = 0; i <= cols; i++) {
        const gx = plotX + plotW * i / cols;
        ctx.beginPath();
        ctx.moveTo(gx, plotY);
        ctx.lineTo(gx, plotY + plotH);
        ctx.stroke();
      }
      const rows = 4;
      for (let j = 0; j <= rows; j++) {
        const gy = plotY + plotH * j / rows;
        ctx.beginPath();
        ctx.moveTo(plotX, gy);
        ctx.lineTo(plotX + plotW, gy);
        ctx.stroke();
      }
      ctx.save();
      ctx.strokeStyle = "rgba(0, 240, 255, 0.45)";
      ctx.lineWidth = 1.25;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(plotX, midY);
      ctx.lineTo(plotX + plotW, midY);
      ctx.stroke();
      ctx.restore();
      ctx.font = '400 10px "Space Mono", monospace';
      ctx.fillStyle = "#8BA8C7";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText("EARLY", plotX - 6, plotY + 10);
      ctx.fillText("0 \u03BCs", plotX - 6, midY);
      ctx.fillText("LATE", plotX - 6, plotY + plotH - 10);
      const sampleCount = 120;
      const driftPx = sim.baselineDrift * ampPx * 0.9;
      if (Math.abs(sim.baselineDrift) > 0.18) {
        ctx.save();
        ctx.strokeStyle = "rgba(0, 240, 255, 0.22)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        for (let i = 0; i <= sampleCount; i++) {
          const t = i / sampleCount;
          const wx = plotX + t * plotW;
          const wy = midY - sim.sampleResidual(t) * ampPx;
          if (i === 0) ctx.moveTo(wx, wy);
          else ctx.lineTo(wx, wy);
        }
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= sampleCount; i++) {
        const t = i / sampleCount;
        const wx = plotX + t * plotW;
        const base = sim.sampleResidual(t);
        const staticJitter = (Math.sin(t * 68 + sim.elapsed * 29) * 0.55 + Math.cos(t * 143 - sim.elapsed * 41) * 0.45) * sim.noiseLevel * 0.58;
        const wy = Math.max(
          plotY + 4,
          Math.min(plotY + plotH - 4, midY - base * ampPx + driftPx + staticJitter * ampPx)
        );
        if (i === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      const waveColor = sim.signalClarity >= 72 ? "#00E68A" : sim.noiseLevel > 0.48 ? "#FF3366" : "#FFB800";
      ctx.strokeStyle = waveColor;
      ctx.lineWidth = 2.6;
      ctx.shadowColor = waveColor;
      ctx.shadowBlur = sim.signalClarity >= 72 ? 12 : 7;
      ctx.stroke();
      ctx.restore();
      for (const tick of sim.ticks) {
        if (tick.xNorm < 0 || tick.xNorm > 1) continue;
        const tx = plotX + tick.xNorm * plotW;
        const ty = Math.max(
          plotY + 6,
          Math.min(plotY + plotH - 6, midY - tick.residual * ampPx)
        );
        ctx.strokeStyle = tick.noisy ? `rgba(255, 51, 102, ${0.4 + tick.intensity * 0.5})` : `rgba(0, 240, 255, ${0.35 + tick.intensity * 0.65})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(tx, midY);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        ctx.fillStyle = tick.noisy ? "#FF3366" : "#00F0FF";
        ctx.beginPath();
        ctx.arc(tx, ty, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      if (sim.recalFlash > 0.02) {
        ctx.fillStyle = `rgba(0, 240, 255, ${sim.recalFlash * 0.22})`;
        ctx.fillRect(plotX, plotY, plotW, plotH);
        const scanX = plotX + (1 - sim.recalFlash) * plotW;
        ctx.strokeStyle = `rgba(0, 240, 255, ${sim.recalFlash * 0.9})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(scanX, plotY);
        ctx.lineTo(scanX, plotY + plotH);
        ctx.stroke();
      }
      if (sim.lockFlash > 0.02) {
        ctx.fillStyle = `rgba(0, 230, 138, ${sim.lockFlash * 0.25})`;
        ctx.fillRect(plotX, plotY, plotW, plotH);
      }
      if (Math.abs(sim.baselineDrift) > 0.24 && sim.screen === "playing") {
        ctx.save();
        const warnText = "\u26A0 WAVE DRIFT DETECTED \u2014 RECALIBRATE";
        ctx.font = '700 11px "Space Mono", monospace';
        const tw = ctx.measureText(warnText).width + 18;
        const bx = plotX + plotW * 0.5 - tw * 0.5;
        const by = plotY + 8;
        ctx.fillStyle = "rgba(255, 51, 102, 0.22)";
        ctx.strokeStyle = "#FF3366";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(bx, by, tw, 24, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#FFD1DC";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(warnText, plotX + plotW * 0.5, by + 12);
        ctx.restore();
      }
      ctx.font = '400 10px "Space Mono", monospace';
      ctx.fillStyle = "#8BA8C7";
      ctx.textAlign = "left";
      ctx.textBaseline = "bottom";
      ctx.fillText("CYAN TICKS: RADIO FLASHES", plotX, rect.y + rect.h - 6);
      ctx.textAlign = "right";
      ctx.fillStyle = "#FFB800";
      ctx.fillText("GOLD WAVE: PLANET GRAVITY PULL", plotX + plotW, rect.y + rect.h - 6);
      ctx.restore();
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/simulation.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestScore: 0,
    unlockedLogs: ["pulsar_base"],
    completedRuns: 0
  };
  var PulsarSimulation = class extends eventemitter3_default {
    screen = "title";
    score = 0;
    bestScore = 0;
    completedRuns = 0;
    stageIndex = 0;
    discovered = [];
    unlockedLogs = /* @__PURE__ */ new Set(["pulsar_base"]);
    unreadLogs = 0;
    // Timing & animation state
    elapsed = 0;
    pulsarAngle = 0;
    beamFlash = 0;
    recalFlash = 0;
    lockFlash = 0;
    planetAngles = {
      draugr: 0.4,
      poltergeist: 2.1,
      phobetor: 4.3
    };
    // Oscilloscope & signal controls
    filterValue = 72;
    // Start off-target in Stage 1 (target is 42) so player tunes it
    targetFreq = PLANETS[0].targetFreq;
    noiseLevel = 0.35;
    staticSurge = 0;
    baselineDrift = 0;
    signalClarity = 0;
    recalCooldown = 0;
    stabilizeShield = 0;
    // Ticks scrolling across the oscilloscope
    ticks = [];
    tickTimer = 0;
    surgeTimer = 5.5;
    // Onboarding & educational popups
    tutorialStep = "read_ticks";
    activeConcept = null;
    pendingDiscovery = null;
    shownConcepts = /* @__PURE__ */ new Set();
    paused = false;
    unsubscribeAutoSave = null;
    constructor() {
      super();
      this.seedInitialTicks();
      this.recomputeClarity();
    }
    async hydrateSave() {
      const raw = await loadState("pulsar_save_v1", DEFAULT_SAVE);
      if (raw && typeof raw === "object") {
        this.bestScore = Number.isFinite(raw.bestScore) ? raw.bestScore : 0;
        this.completedRuns = Number.isFinite(raw.completedRuns) ? raw.completedRuns : 0;
        if (Array.isArray(raw.unlockedLogs)) {
          for (const id of raw.unlockedLogs) {
            if (typeof id === "string") this.unlockedLogs.add(id);
          }
        }
      }
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({
          pulsar_save_v1: this.buildSavePayload()
        }),
        { intervalMs: 12e3 }
      );
      this.emitState();
    }
    buildSavePayload() {
      return {
        schemaVersion: 1,
        bestScore: Math.max(this.bestScore, this.score),
        unlockedLogs: Array.from(this.unlockedLogs),
        completedRuns: this.completedRuns
      };
    }
    persistProgress() {
      void saveState("pulsar_save_v1", this.buildSavePayload());
    }
    get currentPlanet() {
      return PLANETS[Math.min(this.stageIndex, PLANETS.length - 1)];
    }
    get isModalOpen() {
      return this.activeConcept !== null || this.pendingDiscovery !== null;
    }
    startNewGame() {
      this.screen = "playing";
      this.score = 0;
      this.stageIndex = 0;
      this.discovered = [];
      this.pendingDiscovery = null;
      this.activeConcept = null;
      this.shownConcepts.clear();
      this.tutorialStep = "read_ticks";
      this.setupStage(0, true);
      this.emit("tutorialChanged", this.tutorialStep);
      this.emitState();
    }
    setupStage(index, isTutorialStart = false) {
      this.stageIndex = index;
      const planet = this.currentPlanet;
      this.targetFreq = planet.targetFreq;
      this.filterValue = planet.targetFreq > 50 ? 22 : 76;
      this.staticSurge = isTutorialStart ? 0.18 : 0.24;
      this.baselineDrift = 0;
      this.recalCooldown = 0;
      this.stabilizeShield = isTutorialStart ? 0 : 1.5;
      this.surgeTimer = isTutorialStart ? 8 : 4.2;
      this.recomputeClarity();
    }
    setFilterValue(val) {
      const clamped = Math.max(0, Math.min(100, Math.round(val)));
      if (clamped === this.filterValue) return;
      this.filterValue = clamped;
      this.recomputeClarity();
      if (this.screen === "playing" && this.tutorialStep === "tune_filter" && Math.abs(this.filterValue - this.targetFreq) <= 8) {
        this.tutorialStep = "recalibrate";
        this.baselineDrift = 0.56;
        this.staticSurge = 0.62;
        this.recomputeClarity();
        this.emit("staticSurge");
        this.emit("tutorialChanged", this.tutorialStep);
      }
      this.emitState();
    }
    nudgeFilter(delta) {
      this.setFilterValue(this.filterValue + delta);
    }
    advanceTutorialFromRead() {
      if (this.tutorialStep === "read_ticks") {
        this.tutorialStep = "tune_filter";
        this.staticSurge = 0.25;
        this.emit("tutorialChanged", this.tutorialStep);
        this.emitState();
      }
    }
    skipTutorial() {
      if (this.tutorialStep !== "done") {
        this.tutorialStep = "done";
        this.baselineDrift = 0;
        this.staticSurge = 0.12;
        this.recomputeClarity();
        this.emit("tutorialChanged", "done");
        this.emitState();
      }
    }
    recalibrate() {
      if (this.screen !== "playing" || this.isModalOpen) return false;
      if (this.recalCooldown > 0) return false;
      this.baselineDrift = 0;
      this.staticSurge = 0;
      this.recalFlash = 1;
      this.stabilizeShield = 4.5;
      this.recalCooldown = 2.4;
      this.recomputeClarity();
      this.emit("recalibrated");
      if (this.tutorialStep === "recalibrate") {
        this.tutorialStep = "lock_signal";
        this.emit("tutorialChanged", this.tutorialStep);
      }
      this.emitState();
      return true;
    }
    tryLockSignal() {
      if (this.screen !== "playing" || this.isModalOpen) return false;
      if (this.signalClarity < 72) {
        const freqDiff = Math.abs(this.filterValue - this.targetFreq);
        let msg = "Signal clarity must reach 72% to confirm planet!";
        if (Math.abs(this.baselineDrift) > 0.24) {
          msg = "Wave is drifting off-center \u2014 tap Recalibrate first!";
        } else if (freqDiff > 10) {
          msg = `Tune Noise Filter closer to ${Math.round(this.targetFreq * 10)} MHz!`;
        } else if (this.staticSurge > 0.35) {
          msg = "Heavy cosmic static! Tap Recalibrate to clear interference.";
        }
        this.emit("lockFailed", msg);
        return false;
      }
      const planet = this.currentPlanet;
      if (!this.discovered.includes(planet.id)) {
        this.discovered.push(planet.id);
      }
      const bonus = Math.round(350 + this.signalClarity * 4);
      this.score += bonus;
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
      }
      if (!this.unlockedLogs.has(planet.id)) {
        this.unlockedLogs.add(planet.id);
        this.unreadLogs += 1;
      }
      this.lockFlash = 1;
      this.pendingDiscovery = planet.id;
      if (this.tutorialStep !== "done") {
        this.tutorialStep = "done";
        this.emit("tutorialChanged", "done");
      }
      this.persistProgress();
      this.emit("planetDiscovered", planet);
      this.emitState();
      return true;
    }
    continueAfterDiscovery() {
      if (!this.pendingDiscovery) return;
      this.pendingDiscovery = null;
      if (this.stageIndex + 1 < PLANETS.length) {
        const nextStage = this.stageIndex + 1;
        this.setupStage(nextStage, false);
        if (nextStage === 1 && !this.shownConcepts.has("zombie_worlds")) {
          this.openConcept("zombie_worlds");
        } else if (nextStage === 2 && !this.shownConcepts.has("timing_residual")) {
          this.openConcept("timing_residual");
        }
      } else {
        this.screen = "gameover";
        this.completedRuns += 1;
        this.bestScore = Math.max(this.bestScore, this.score);
        this.persistProgress();
        this.emit("victory");
      }
      this.emitState();
    }
    openConcept(id) {
      this.shownConcepts.add(id);
      this.activeConcept = id;
      this.emit("conceptOpened", id);
      this.emitState();
    }
    dismissConcept() {
      if (this.activeConcept) {
        this.activeConcept = null;
        this.emitState();
      }
    }
    markLogsRead() {
      if (this.unreadLogs > 0) {
        this.unreadLogs = 0;
        this.emitState();
      }
    }
    pause() {
      this.paused = true;
    }
    resume() {
      this.paused = false;
    }
    seedInitialTicks() {
      this.ticks = [];
      const count = 18;
      for (let i = 0; i < count; i++) {
        const xNorm = i / count;
        this.ticks.push({
          xNorm,
          residual: Math.sin(xNorm * Math.PI * 2 * PLANETS[0].waveFreq) * PLANETS[0].waveAmp,
          intensity: 0.7,
          noisy: false
        });
      }
    }
    sampleResidual(xNorm) {
      const p = this.currentPlanet;
      const phase = (xNorm * p.waveFreq - this.elapsed * 0.42) * Math.PI * 2;
      return Math.sin(phase) * p.waveAmp;
    }
    recomputeClarity() {
      const freqErr = Math.abs(this.filterValue - this.targetFreq);
      const filterScore = Math.max(0, 1 - Math.max(0, freqErr - 4) / 36);
      const driftPenalty = Math.min(0.65, Math.abs(this.baselineDrift) * 0.95);
      const surgePenalty = Math.min(0.55, this.staticSurge * 0.65);
      this.noiseLevel = Math.max(
        0.04,
        Math.min(1, (1 - filterScore) * 0.65 + this.staticSurge * 0.55)
      );
      const rawClarity = filterScore * (1 - driftPenalty) * (1 - surgePenalty * 0.7);
      this.signalClarity = Math.round(Math.max(0, Math.min(100, rawClarity * 100)));
    }
    step(dt) {
      if (this.paused) return;
      const safeDt = Math.min(dt, 0.1);
      this.elapsed += safeDt;
      this.pulsarAngle = (this.pulsarAngle + safeDt * 4.8) % (Math.PI * 2);
      for (const p of PLANETS) {
        this.planetAngles[p.id] = (this.planetAngles[p.id] + safeDt * p.orbitSpeed) % (Math.PI * 2);
      }
      this.beamFlash = Math.max(0, this.beamFlash - safeDt * 3.8);
      this.recalFlash = Math.max(0, this.recalFlash - safeDt * 2.2);
      this.lockFlash = Math.max(0, this.lockFlash - safeDt * 1.6);
      const tickScrollSpeed = 0.22;
      for (const tick of this.ticks) {
        tick.xNorm -= safeDt * tickScrollSpeed;
        tick.intensity = Math.max(0.25, tick.intensity - safeDt * 0.35);
      }
      this.ticks = this.ticks.filter((t) => t.xNorm >= -0.04);
      this.tickTimer += safeDt;
      if (this.tickTimer >= 0.34) {
        this.tickTimer -= 0.34;
        this.beamFlash = 1;
        const baseRes = this.sampleResidual(1);
        const jitter = (Math.sin(this.elapsed * 37.3) * 0.5 + Math.cos(this.elapsed * 71.1) * 0.5) * this.noiseLevel * 0.45;
        this.ticks.push({
          xNorm: 1,
          residual: Math.max(-0.95, Math.min(0.95, baseRes + this.baselineDrift + jitter)),
          intensity: 1,
          noisy: this.noiseLevel > 0.45
        });
        if (this.screen === "playing" && !this.isModalOpen) {
          this.emit("tick", baseRes);
        }
      }
      if (this.screen === "playing" && !this.isModalOpen) {
        const planet = this.currentPlanet;
        if (this.recalCooldown > 0) {
          this.recalCooldown = Math.max(0, this.recalCooldown - safeDt);
        }
        if (this.stabilizeShield > 0) {
          this.stabilizeShield = Math.max(0, this.stabilizeShield - safeDt);
        }
        if (planet.freqDriftAmp > 0) {
          this.targetFreq = planet.targetFreq + Math.sin(this.elapsed * planet.freqDriftSpeed) * planet.freqDriftAmp;
        } else {
          this.targetFreq = planet.targetFreq;
        }
        const tutorialHold = this.tutorialStep === "read_ticks" || this.tutorialStep === "tune_filter" || this.tutorialStep === "lock_signal";
        if (!tutorialHold && this.tutorialStep !== "recalibrate") {
          if (this.stabilizeShield <= 0) {
            this.surgeTimer -= safeDt;
            if (this.surgeTimer <= 0) {
              this.surgeTimer = Math.max(4.5, 8.5 - this.stageIndex * 1.4);
              this.staticSurge = Math.min(0.82, this.staticSurge + 0.42 + planet.staticRate * 0.5);
              const driftDir = Math.sin(this.elapsed * 3.1) >= 0 ? 1 : -1;
              this.baselineDrift = Math.max(
                -0.65,
                Math.min(0.65, this.baselineDrift + driftDir * (0.32 + planet.staticRate * 0.4))
              );
              this.emit("staticSurge");
            }
            this.staticSurge = Math.max(0.08, this.staticSurge - safeDt * 0.045);
          }
        }
        this.recomputeClarity();
      }
    }
    getSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        bestScore: this.bestScore,
        stageIndex: this.stageIndex,
        discovered: [...this.discovered],
        filterValue: this.filterValue,
        targetFreq: this.targetFreq,
        noiseLevel: this.noiseLevel,
        staticSurge: this.staticSurge,
        baselineDrift: this.baselineDrift,
        signalClarity: this.signalClarity,
        recalCooldown: this.recalCooldown,
        tutorialStep: this.tutorialStep,
        activeConcept: this.activeConcept,
        pendingDiscovery: this.pendingDiscovery,
        unreadLogs: this.unreadLogs,
        canLock: this.signalClarity >= 72
      };
    }
    emitState() {
      this.emit("stateChanged", this.getSnapshot());
    }
    dispose() {
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
    }
  };

  // src/ui.ts
  var ObservatoryUI = class {
    sim;
    audio;
    renderer;
    topBar = document.getElementById("top-bar");
    controlDeck = document.getElementById("control-deck");
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start");
    hudStageTitle = document.getElementById("hud-stage-title");
    hudStageSub = document.getElementById("hud-stage-sub");
    hudScore = document.getElementById("hud-score");
    hudPlanetPills = document.getElementById("hud-planet-pills");
    btnFieldGuide = document.getElementById("btn-field-guide");
    logUnreadBadge = document.getElementById("log-unread-badge");
    btnMute = document.getElementById("btn-mute");
    noiseFilter = document.getElementById("noise-filter");
    filterMhz = document.getElementById("filter-mhz");
    filterMatchTag = document.getElementById("filter-match-tag");
    btnRecalibrate = document.getElementById("btn-recalibrate");
    btnLock = document.getElementById("btn-lock");
    lockBtnSub = document.getElementById("lock-btn-sub");
    toastBanner = document.getElementById("toast-banner");
    toastTimeout = null;
    // Tutorial elements
    tutorialBox = document.getElementById("tutorial-box");
    tutArrow = document.getElementById("tut-arrow");
    tutStepTag = document.getElementById("tut-step-tag");
    tutTitle = document.getElementById("tut-title");
    tutBody = document.getElementById("tut-body");
    tutHint = document.getElementById("tut-hint");
    btnTutNext = document.getElementById("btn-tut-next");
    btnTutSkip = document.getElementById("btn-tut-skip");
    // Concept modal
    conceptModal = document.getElementById("concept-modal");
    conceptTitle = document.getElementById("concept-title");
    conceptBody = document.getElementById("concept-body");
    conceptKeyIdea = document.getElementById("concept-key-idea");
    btnConceptOk = document.getElementById("btn-concept-ok");
    // Discovery modal
    discoveryModal = document.getElementById("discovery-modal");
    discTitle = document.getElementById("disc-title");
    discImg = document.getElementById("disc-img");
    discSummary = document.getElementById("disc-summary");
    discOrbit = document.getElementById("disc-orbit");
    discMass = document.getElementById("disc-mass");
    discWobble = document.getElementById("disc-wobble");
    discFact = document.getElementById("disc-fact");
    btnDiscContinue = document.getElementById("btn-disc-continue");
    // Victory modal
    victoryModal = document.getElementById("victory-modal");
    vicScore = document.getElementById("vic-score");
    vicBest = document.getElementById("vic-best");
    vicLogs = document.getElementById("vic-logs");
    btnVicLogs = document.getElementById("btn-vic-logs");
    btnVicReplay = document.getElementById("btn-vic-replay");
    // Field Guide drawer
    drawer = document.getElementById("field-guide-drawer");
    drawerList = document.getElementById("drawer-list");
    btnCloseDrawer = document.getElementById("btn-close-drawer");
    constructor(sim, audio, renderer) {
      this.sim = sim;
      this.audio = audio;
      this.renderer = renderer;
      this.bindDOM();
      this.bindSimEvents();
      this.updateMuteLabel();
    }
    getTopInset() {
      return this.topBar.classList.contains("hidden") ? 16 : this.topBar.offsetHeight + 16;
    }
    getBottomInset() {
      return this.controlDeck.classList.contains("hidden") ? 16 : this.controlDeck.offsetHeight + 18;
    }
    bindDOM() {
      this.btnStart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.sim.startNewGame();
      });
      this.noiseFilter.addEventListener("input", () => {
        this.audio.unlockAndStartBgm();
        const val = Number(this.noiseFilter.value);
        this.sim.setFilterValue(val);
        this.audio.playTune(val / 100);
      });
      this.btnRecalibrate.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        if (this.sim.recalibrate()) {
          this.audio.playRecalibrate();
          this.showToast("Wave baseline stabilized!", "success");
        } else {
          this.audio.playWarn();
        }
      });
      this.btnLock.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.tryLockSignal();
      });
      this.btnTutNext.addEventListener("click", () => {
        this.audio.playClick();
        this.sim.advanceTutorialFromRead();
      });
      this.btnTutSkip.addEventListener("click", () => {
        this.audio.playClick();
        this.sim.skipTutorial();
      });
      this.btnConceptOk.addEventListener("click", () => {
        this.audio.playClick();
        this.sim.dismissConcept();
      });
      this.btnDiscContinue.addEventListener("click", () => {
        this.audio.playClick();
        this.sim.continueAfterDiscovery();
      });
      this.btnVicReplay.addEventListener("click", () => {
        this.audio.playClick();
        this.victoryModal.classList.add("hidden");
        this.sim.startNewGame();
      });
      this.btnVicLogs.addEventListener("click", () => {
        this.audio.playClick();
        this.openDrawer();
      });
      this.btnFieldGuide.addEventListener("click", () => {
        this.audio.playClick();
        this.openDrawer();
      });
      this.btnCloseDrawer.addEventListener("click", () => {
        this.audio.playClick();
        this.drawer.classList.add("hidden");
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.toggleMute();
        this.updateMuteLabel();
      });
    }
    bindSimEvents() {
      this.sim.on("tick", (residual) => {
        this.audio.playTick(residual);
      });
      this.sim.on("staticSurge", () => {
        this.audio.playStatic();
        if (this.sim.tutorialStep === "done") {
          this.showToast("Cosmic static burst! Check Filter & Recalibrate.", "warn");
        }
      });
      this.sim.on("lockFailed", (msg) => {
        this.audio.playWarn();
        this.showToast(msg, "warn");
      });
      this.sim.on("planetDiscovered", (planet) => {
        this.audio.playDiscover();
        this.showDiscoveryModal(planet);
      });
      this.sim.on("conceptOpened", (id) => {
        this.showConceptModal(id);
      });
      this.sim.on("tutorialChanged", (step) => {
        this.updateTutorialUI(step);
      });
      this.sim.on("victory", () => {
        this.audio.playDiscover();
        this.showVictoryModal();
      });
      this.sim.on("stateChanged", (snap) => {
        this.sync(snap);
      });
    }
    updateMuteLabel() {
      const muted = this.audio.isMuted();
      this.btnMute.textContent = muted ? "MUTED" : "SFX ON";
    }
    showToast(message, variant = "info") {
      this.toastBanner.textContent = message;
      this.toastBanner.className = `show ${variant}`;
      if (this.toastTimeout !== null) {
        window.clearTimeout(this.toastTimeout);
      }
      this.toastTimeout = window.setTimeout(() => {
        this.toastBanner.classList.remove("show");
      }, 2600);
    }
    showConceptModal(id) {
      const data = CONCEPTS[id];
      this.conceptTitle.textContent = data.title;
      this.conceptBody.textContent = data.body;
      this.conceptKeyIdea.innerHTML = data.keyIdea;
      this.conceptModal.classList.remove("hidden");
    }
    showDiscoveryModal(planet) {
      this.discTitle.textContent = `${planet.name} (${planet.designation})`;
      this.discImg.src = planet.spritePath;
      this.discSummary.textContent = planet.summary;
      this.discOrbit.textContent = planet.orbitDays;
      this.discMass.textContent = planet.massEarths;
      this.discWobble.textContent = planet.wobbleLabel;
      this.discFact.innerHTML = `<strong>1992 Discovery Science:</strong> ${planet.scienceFact.replace(/^Key Fact:\s*/i, "")}`;
      this.btnDiscContinue.textContent = this.sim.stageIndex + 1 < PLANETS.length ? "Next Signal \u2192" : "Mission Summary \u2192";
      this.discoveryModal.classList.remove("hidden");
    }
    showVictoryModal() {
      this.vicScore.textContent = String(this.sim.score);
      this.vicBest.textContent = String(this.sim.bestScore);
      this.vicLogs.textContent = `${this.sim.unlockedLogs.size} / 4`;
      this.victoryModal.classList.remove("hidden");
    }
    openDrawer() {
      this.sim.markLogsRead();
      this.drawerList.innerHTML = "";
      const pulsarCard = document.createElement("div");
      pulsarCard.className = "log-card";
      pulsarCard.innerHTML = `
      <div class="log-card-top">
        <img src="${PULSAR_LOG_ENTRY.spritePath}" alt="PSR B1257+12" />
        <div>
          <h3>${PULSAR_LOG_ENTRY.name}</h3>
          <div class="log-sub">${PULSAR_LOG_ENTRY.designation}</div>
        </div>
      </div>
      <p>${PULSAR_LOG_ENTRY.detail}</p>
    `;
      this.drawerList.appendChild(pulsarCard);
      for (const p of PLANETS) {
        const unlocked = this.sim.unlockedLogs.has(p.id);
        const card = document.createElement("div");
        card.className = unlocked ? "log-card" : "log-card locked";
        if (unlocked) {
          card.innerHTML = `
          <div class="log-card-top">
            <img src="${p.spritePath}" alt="${p.name}" />
            <div>
              <h3>${p.name}</h3>
              <div class="log-sub">${p.designation} \xB7 ${p.orbitDays} \xB7 ${p.massEarths}</div>
            </div>
          </div>
          <p>${p.logDetail}</p>
        `;
        } else {
          card.innerHTML = `
          <div class="log-card-top">
            <div>
              <h3>UNDISCOVERED WORLD (${p.designation})</h3>
              <div class="log-sub">LOCK TIMING SIGNAL TO DECODE DATA LOG</div>
            </div>
          </div>
          <p>Analyze the pulsar radio ticks and confirm this planet\u2019s timing residual to unlock its scientific profile.</p>
        `;
        }
        this.drawerList.appendChild(card);
      }
      const glossaryHeader = document.createElement("div");
      glossaryHeader.style.cssText = "font-family: var(--font-mono); font-size: 11px; color: var(--cyan); letter-spacing: 0.1em; margin-top: 8px; text-transform: uppercase;";
      glossaryHeader.textContent = "K\u201312 Astronomy Glossary";
      this.drawerList.appendChild(glossaryHeader);
      for (const concept of Object.values(CONCEPTS)) {
        const cCard = document.createElement("div");
        cCard.className = "log-card";
        cCard.innerHTML = `
        <h3 style="color: var(--cyan); font-size: 14px;">${concept.title}</h3>
        <p>${concept.body}</p>
      `;
        this.drawerList.appendChild(cCard);
      }
      this.drawer.classList.remove("hidden");
    }
    updateTutorialUI(step) {
      if (this.sim.screen !== "playing" || step === "done" || this.sim.isModalOpen) {
        this.tutorialBox.classList.add("hidden");
        return;
      }
      const spec = TUTORIAL_STEPS.find((s) => s.id === step);
      if (!spec) {
        this.tutorialBox.classList.add("hidden");
        return;
      }
      this.tutStepTag.textContent = `GUIDED TUTORIAL ${spec.stepNumber}/4`;
      this.tutTitle.textContent = spec.title;
      this.tutBody.textContent = spec.body;
      this.tutHint.textContent = spec.hint;
      this.btnTutNext.classList.toggle("hidden", !spec.hasNextButton);
      this.tutorialBox.classList.remove("hidden");
      this.positionTutorialCard(spec.anchor);
    }
    positionTutorialCard(anchor) {
      if (this.tutorialBox.classList.contains("hidden")) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const boxW = this.tutorialBox.offsetWidth || 320;
      const boxH = this.tutorialBox.offsetHeight || 165;
      let targetX = vw * 0.5;
      let targetY = vh * 0.5;
      let pointDown = true;
      if (anchor === "oscilloscope") {
        const osc = this.renderer.layout.oscilloscope;
        targetX = osc.x + osc.w * 0.5;
        targetY = osc.y + 76;
        pointDown = false;
      } else {
        const el = anchor === "filter" ? this.noiseFilter : anchor === "recalibrate" ? this.btnRecalibrate : this.btnLock;
        const r = el.getBoundingClientRect();
        targetX = r.left + r.width * 0.5;
        targetY = r.top - boxH - 16;
        pointDown = true;
      }
      const left = Math.max(12, Math.min(vw - boxW - 12, targetX - boxW * 0.5));
      const top = Math.max(64, Math.min(vh - boxH - 12, targetY));
      this.tutorialBox.style.left = `${Math.round(left)}px`;
      this.tutorialBox.style.top = `${Math.round(top)}px`;
      const arrowOffset = Math.max(24, Math.min(boxW - 24, targetX - left));
      this.tutArrow.style.left = `${Math.round(arrowOffset)}px`;
      this.tutArrow.style.marginLeft = "-8px";
      this.tutArrow.className = pointDown ? "tut-arrow point-down" : "tut-arrow point-up";
    }
    sync(snap) {
      const isPlaying = snap.screen === "playing";
      this.titleOverlay.classList.toggle("hidden", snap.screen !== "title");
      this.topBar.classList.toggle("hidden", !isPlaying);
      this.controlDeck.classList.toggle("hidden", !isPlaying);
      if (snap.activeConcept === null) {
        this.conceptModal.classList.add("hidden");
      }
      if (snap.pendingDiscovery === null) {
        this.discoveryModal.classList.add("hidden");
      }
      if (snap.screen !== "gameover") {
        this.victoryModal.classList.add("hidden");
      }
      const planet = PLANETS[Math.min(snap.stageIndex, PLANETS.length - 1)];
      this.hudStageTitle.textContent = planet.stageLabel;
      this.hudStageSub.textContent = `PSR B1257+12 \xB7 ${snap.discovered.length}/3 WORLDS`;
      this.hudScore.textContent = String(snap.score);
      const pills = this.hudPlanetPills.querySelectorAll(".planet-pill");
      pills.forEach((pill, idx) => {
        const p = PLANETS[idx];
        const found = snap.discovered.includes(p.id);
        pill.classList.toggle("found", found);
        pill.classList.toggle("active", !found && idx === snap.stageIndex);
        const letter = ["b", "c", "d"][idx];
        pill.textContent = found ? `${letter} \xB7 ${p.name}` : `${letter} \xB7 ???`;
      });
      if (snap.unreadLogs > 0) {
        this.logUnreadBadge.textContent = String(snap.unreadLogs);
        this.logUnreadBadge.classList.remove("hidden");
      } else {
        this.logUnreadBadge.classList.add("hidden");
      }
      if (Number(this.noiseFilter.value) !== snap.filterValue) {
        this.noiseFilter.value = String(snap.filterValue);
      }
      this.filterMhz.textContent = `${snap.filterValue * 10} MHz`;
      const freqDiff = Math.abs(snap.filterValue - snap.targetFreq);
      if (freqDiff <= 8) {
        this.filterMatchTag.textContent = "BAND LOCKED";
        this.filterMatchTag.className = "match-tag locked";
      } else {
        this.filterMatchTag.textContent = snap.filterValue < snap.targetFreq ? "TUNE HIGHER \u2192" : "\u2190 TUNE LOWER";
        this.filterMatchTag.className = "match-tag";
      }
      const needsRecal = Math.abs(snap.baselineDrift) > 0.24 || snap.staticSurge > 0.42;
      this.btnRecalibrate.classList.toggle("needs-recal", needsRecal && snap.recalCooldown <= 0);
      this.btnRecalibrate.classList.toggle("cooling", snap.recalCooldown > 0);
      const recalSub = this.btnRecalibrate.querySelector(".btn-sub");
      if (recalSub) {
        recalSub.textContent = snap.recalCooldown > 0 ? `Ready in ${snap.recalCooldown.toFixed(1)}s` : needsRecal ? "Drift High \u2014 Tap!" : "Reset Drift";
      }
      this.btnLock.classList.toggle("ready", snap.canLock);
      this.lockBtnSub.textContent = snap.canLock ? "SIGNAL CLEAR \u2014 LOCK!" : `Clarity ${snap.signalClarity}% / 72%`;
      this.updateTutorialUI(snap.tutorialStep);
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const canvas = document.getElementById("game-canvas");
    const audio = new ObservatoryAudio();
    const sim = new PulsarSimulation();
    const renderer = new ObservatoryRenderer(canvas);
    const ui = new ObservatoryUI(sim, audio, renderer);
    void audio.init();
    void sim.hydrateSave();
    const handleResize = () => {
      renderer.resize(ui.getTopInset(), ui.getBottomInset());
      if (sim.tutorialStep !== "done") {
        ui.updateTutorialUI(sim.tutorialStep);
      }
    };
    sim.on("stateChanged", () => {
      renderer.resize(ui.getTopInset(), ui.getBottomInset());
    });
    window.addEventListener("resize", handleResize);
    handleResize();
    const keysHeld = /* @__PURE__ */ new Set();
    window.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        keysHeld.add("left");
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        keysHeld.add("right");
      } else if (e.key === "r" || e.key === "R") {
        if (sim.screen === "playing" && !sim.isModalOpen) {
          audio.unlockAndStartBgm();
          if (sim.recalibrate()) {
            audio.playRecalibrate();
            ui.showToast("Wave baseline stabilized!", "success");
          }
        }
      } else if (e.key === " " || e.key === "Enter") {
        if (sim.screen === "title") {
          e.preventDefault();
          audio.unlockAndStartBgm();
          audio.playClick();
          sim.startNewGame();
        } else if (sim.activeConcept) {
          e.preventDefault();
          audio.playClick();
          sim.dismissConcept();
        } else if (sim.pendingDiscovery) {
          e.preventDefault();
          audio.playClick();
          sim.continueAfterDiscovery();
        } else if (sim.screen === "playing") {
          e.preventDefault();
          audio.unlockAndStartBgm();
          if (sim.tutorialStep === "read_ticks") {
            audio.playClick();
            sim.advanceTutorialFromRead();
          } else {
            sim.tryLockSignal();
          }
        }
      }
    });
    window.addEventListener("keyup", (e) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        keysHeld.delete("left");
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        keysHeld.delete("right");
      }
    });
    let prevGamepadRecal = false;
    let prevGamepadLock = false;
    let keyTuneAccum = 0;
    const pollInputs = (dt) => {
      if (sim.screen !== "playing" || sim.isModalOpen) return;
      let axis = 0;
      if (keysHeld.has("left")) axis -= 1;
      if (keysHeld.has("right")) axis += 1;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (pad) {
        if (Math.abs(pad.axes[0] || 0) > 0.25) {
          axis = pad.axes[0];
        } else if (pad.buttons[14]?.pressed) {
          axis = -1;
        } else if (pad.buttons[15]?.pressed) {
          axis = 1;
        }
        const recalPressed = Boolean(pad.buttons[2]?.pressed || pad.buttons[1]?.pressed);
        if (recalPressed && !prevGamepadRecal) {
          audio.unlockAndStartBgm();
          if (sim.recalibrate()) {
            audio.playRecalibrate();
            ui.showToast("Wave baseline stabilized!", "success");
          }
        }
        prevGamepadRecal = recalPressed;
        const lockPressed = Boolean(pad.buttons[0]?.pressed);
        if (lockPressed && !prevGamepadLock) {
          audio.unlockAndStartBgm();
          sim.tryLockSignal();
        }
        prevGamepadLock = lockPressed;
      }
      if (axis !== 0) {
        keyTuneAccum += axis * dt * 42;
        if (Math.abs(keyTuneAccum) >= 1) {
          const step = Math.trunc(keyTuneAccum);
          keyTuneAccum -= step;
          sim.nudgeFilter(step);
          audio.playTune(sim.filterValue / 100);
        }
      } else {
        keyTuneAccum = 0;
      }
    };
    const gameHandle = {
      get state() {
        return {
          screen: sim.screen,
          score: sim.score,
          lives: 3,
          player: {
            filterValue: sim.filterValue,
            signalClarity: sim.signalClarity,
            stageIndex: sim.stageIndex,
            discoveredCount: sim.discovered.length
          },
          tutorialStep: sim.tutorialStep,
          discovered: [...sim.discovered],
          canLock: sim.signalClarity >= 72,
          activeConcept: sim.activeConcept,
          pendingDiscovery: sim.pendingDiscovery
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        ui.sync(sim.getSnapshot());
        renderer.render(sim);
      },
      pause() {
        sim.pause();
      },
      resume() {
        sim.resume();
      },
      debugTuneToTarget() {
        sim.setFilterValue(Math.round(sim.targetFreq));
      },
      debugRecalibrate() {
        sim.recalibrate();
      },
      debugLockSignal() {
        return sim.tryLockSignal();
      },
      debugDismissModals() {
        if (sim.activeConcept) sim.dismissConcept();
        if (sim.pendingDiscovery) sim.continueAfterDiscovery();
      }
    };
    window.game = gameHandle;
    let lastTime = performance.now();
    let uiSyncTimer = 0;
    const frame = (now) => {
      const dt = Math.min((now - lastTime) / 1e3, 0.1);
      lastTime = now;
      pollInputs(dt);
      sim.step(dt);
      uiSyncTimer += dt;
      if (uiSyncTimer >= 0.08) {
        uiSyncTimer = 0;
        ui.sync(sim.getSnapshot());
      }
      renderer.render(sim);
      requestAnimationFrame(frame);
    };
    ui.sync(sim.getSnapshot());
    requestAnimationFrame(frame);
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4LmpzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2RhdGEudHMiLCAiLi4vc3JjL3JlbmRlcmVyLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL3NpbXVsYXRpb24udHMiLCAiLi4vc3JjL3VpLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgT2JzZXJ2YXRvcnlBdWRpbyB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNixcbiAgICAgIHNmeFZvbHVtZTogMC41NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAncHVsc2FyX3RpbWluZ19tdXRlZF92MScsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9vYnNlcnZhdG9yeV9iZ20ubXAzJyxcbiAgICAgIHRpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X3RpY2sud2F2JyxcbiAgICAgIHN0YXRpYzogJ2Fzc2V0cy9hdWRpby9zZnhfc3RhdGljLndhdicsXG4gICAgICB0dW5lOiAnYXNzZXRzL2F1ZGlvL3NmeF90dW5lLndhdicsXG4gICAgICByZWNhbGlicmF0ZTogJ2Fzc2V0cy9hdWRpby9zZnhfcmVjYWxpYnJhdGUud2F2JyxcbiAgICAgIGRpc2NvdmVyOiAnYXNzZXRzL2F1ZGlvL3NmeF9kaXNjb3Zlci53YXYnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgICB3YXJuOiAnYXNzZXRzL2F1ZGlvL3NmeF93YXJuLndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiA5MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheVRpY2socGl0Y2hTaGlmdCA9IDApOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHJhdGUgPSBNYXRoLm1heCgwLjg1LCBNYXRoLm1pbigxLjI1LCAxICsgcGl0Y2hTaGlmdCAqIDAuMTQpKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3RpY2snLCB7IHZvbHVtZTogMC4yMiwgcmF0ZSwgbWluR2FwTXM6IDIyMCB9KTtcbiAgfVxuXG4gIHBsYXlTdGF0aWMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3N0YXRpYycsIHsgdm9sdW1lOiAwLjMyLCBqaXR0ZXI6IDAuMDgsIG1pbkdhcE1zOiA3MDAgfSk7XG4gIH1cblxuICBwbGF5VHVuZShmcmVxTm9ybTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHJldHVybjtcbiAgICBjb25zdCByYXRlID0gMC43OCArIGZyZXFOb3JtICogMC41NTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3R1bmUnLCB7IHZvbHVtZTogMC4yMiwgcmF0ZSwgbWluR2FwTXM6IDkwIH0pO1xuICB9XG5cbiAgcGxheVJlY2FsaWJyYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdyZWNhbGlicmF0ZScsIHsgdm9sdW1lOiAwLjY1LCBtaW5HYXBNczogMjAwIH0pO1xuICB9XG5cbiAgcGxheURpc2NvdmVyKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdkaXNjb3ZlcicsIHsgdm9sdW1lOiAwLjc1LCBtaW5HYXBNczogMzAwIH0pO1xuICB9XG5cbiAgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjQ1LCBtaW5HYXBNczogNjAgfSk7XG4gIH1cblxuICBwbGF5V2FybigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnd2FybicsIHsgdm9sdW1lOiAwLjUsIG1pbkdhcE1zOiAxODAgfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IENvbmNlcHREaWFsb2csIENvbmNlcHRJZCwgUGxhbmV0U3BlYywgVHV0b3JpYWxTdGVwU3BlYyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgUExBTkVUUzogUGxhbmV0U3BlY1tdID0gW1xuICB7XG4gICAgaWQ6ICdkcmF1Z3InLFxuICAgIGRlc2lnbmF0aW9uOiAnUFNSIEIxMjU3KzEyIGInLFxuICAgIG5hbWU6ICdEcmF1Z3InLFxuICAgIHN0YWdlTGFiZWw6ICdTVEFHRSAxLzMgXHUwMEI3IElOTkVSIFNJR05BTCcsXG4gICAgb3JiaXREYXlzOiAnMjUuMyBkYXlzJyxcbiAgICBtYXNzRWFydGhzOiAnMC4wMiBFYXJ0aHMnLFxuICAgIHdvYmJsZUxhYmVsOiAnXHUwMEIxMTUgXHUwM0JDcycsXG4gICAgb3JiaXRSYWRpdXNOb3JtOiAwLjM2LFxuICAgIG9yYml0U3BlZWQ6IDEuMTUsXG4gICAgc3ByaXRlU2l6ZTogMjgsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3BsYW5ldF9kcmF1Z3IucG5nJyxcbiAgICB3YXZlRnJlcTogMy40LFxuICAgIHdhdmVBbXA6IDAuMzYsXG4gICAgdGFyZ2V0RnJlcTogNDIsXG4gICAgZnJlcURyaWZ0QW1wOiAwLFxuICAgIGZyZXFEcmlmdFNwZWVkOiAwLFxuICAgIHN0YXRpY1JhdGU6IDAuMTYsXG4gICAgc3VtbWFyeTpcbiAgICAgICdBIHRpbnksIE1vb24tbWFzcyByb2NreSB3b3JsZCByYWNpbmcgYXJvdW5kIHRoZSBkZWFkIHB1bHNhciBpbiBqdXN0IDI1IGRheXMuIEl0cyBmYWludCwgcmFwaWQgZ3Jhdml0YXRpb25hbCB0dWcgY3JlYXRlcyBhIHN1YnRsZSBoaWdoLWZyZXF1ZW5jeSByaXBwbGUgaW4gdGhlIHJhZGlvIGFycml2YWwgdGltZXMuJyxcbiAgICBzY2llbmNlRmFjdDpcbiAgICAgICdLZXkgRmFjdDogRHJhdWdyIGlzIHRoZSBsb3dlc3QtbWFzcyBleG9wbGFuZXQgZXZlciBtZWFzdXJlZCBieSBwdWxzYXIgdGltaW5nXHUyMDE0b25seSBhYm91dCB0d2ljZSBhcyBoZWF2eSBhcyBFYXJ0aFx1MjAxOXMgTW9vbiEnLFxuICAgIGxvZ0RldGFpbDpcbiAgICAgICdDb25maXJtZWQgaW4gMTk5NCwgRHJhdWdyIChuYW1lZCBhZnRlciBhbiB1bmRlYWQgY3JlYXR1cmUgZnJvbSBOb3JzZSBmb2xrbG9yZSkgb3JiaXRzIGNsb3Nlc3QgdG8gUFNSIEIxMjU3KzEyLiBCZWNhdXNlIGl0IGlzIHNvIGxpZ2h0LCBhc3Ryb25vbWVycyBuZWVkZWQgeWVhcnMgb2YgdWx0cmEtcHJlY2lzZSBtaWNyb3NlY29uZCByYWRpbyBtZWFzdXJlbWVudHMgdG8gc3BvdCBpdHMgcmFwaWQgMjUuMjYtZGF5IHdvYmJsZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwb2x0ZXJnZWlzdCcsXG4gICAgZGVzaWduYXRpb246ICdQU1IgQjEyNTcrMTIgYycsXG4gICAgbmFtZTogJ1BvbHRlcmdlaXN0JyxcbiAgICBzdGFnZUxhYmVsOiAnU1RBR0UgMi8zIFx1MDBCNyBNSUQgU0lHTkFMJyxcbiAgICBvcmJpdERheXM6ICc2Ni41IGRheXMnLFxuICAgIG1hc3NFYXJ0aHM6ICc0LjMgRWFydGhzJyxcbiAgICB3b2JibGVMYWJlbDogJ1x1MDBCMTEuMiBtcycsXG4gICAgb3JiaXRSYWRpdXNOb3JtOiAwLjYxLFxuICAgIG9yYml0U3BlZWQ6IDAuNjIsXG4gICAgc3ByaXRlU2l6ZTogNDAsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3BsYW5ldF9wb2x0ZXJnZWlzdC5wbmcnLFxuICAgIHdhdmVGcmVxOiAyLjEsXG4gICAgd2F2ZUFtcDogMC42NCxcbiAgICB0YXJnZXRGcmVxOiA3MCxcbiAgICBmcmVxRHJpZnRBbXA6IDcsXG4gICAgZnJlcURyaWZ0U3BlZWQ6IDAuMzIsXG4gICAgc3RhdGljUmF0ZTogMC4yNSxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0EgaGVhdnkgcm9ja3kgc3VwZXItRWFydGggb3ZlciA0IHRpbWVzIEVhcnRoXHUyMDE5cyBtYXNzISBJdHMgc3Ryb25nIGdyYXZpdHkgdmlzaWJseSBwdWxscyBhbmQgcHVzaGVzIHRoZSBwdWxzYXIsIGNyZWF0aW5nIGEgYm9sZCwgdW5taXN0YWthYmxlIHJoeXRobWljIHRpbWluZyB3YXZlLicsXG4gICAgc2NpZW5jZUZhY3Q6XG4gICAgICAnS2V5IEZhY3Q6IEFubm91bmNlZCBpbiBKYW51YXJ5IDE5OTIgYnkgQWxla3NhbmRlciBXb2xzemN6YW4gYW5kIERhbGUgRnJhaWwsIFBvbHRlcmdlaXN0IGFuZCBQaG9iZXRvciB3ZXJlIHRoZSB2ZXJ5IGZpcnN0IGNvbmZpcm1lZCBleG9wbGFuZXRzIGluIGhpc3RvcnkhJyxcbiAgICBsb2dEZXRhaWw6XG4gICAgICAnUG9sdGVyZ2Vpc3Qgb3JiaXRzIGF0IDAuMzYgQVVcdTIwMTRyb3VnaGx5IE1lcmN1cnlcdTIwMTlzIGRpc3RhbmNlIGZyb20gb3VyIFN1blx1MjAxNGJhdGhlZCBpbiBmaWVyY2UgcmFkaWF0aW9uIGZyb20gdGhlIG5ldXRyb24gc3Rhci4gSXRzIDY2LjU0LWRheSByaHl0aG0gd2FzIHNvIGNsZWFyIGluIEFyZWNpYm8gdGVsZXNjb3BlIGRhdGEgdGhhdCBpdCBwcm92ZWQgcGxhbmV0cyBjYW4gZXhpc3QgZXZlbiBhcm91bmQgZGVhZCBzdGFycy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwaG9iZXRvcicsXG4gICAgZGVzaWduYXRpb246ICdQU1IgQjEyNTcrMTIgZCcsXG4gICAgbmFtZTogJ1Bob2JldG9yJyxcbiAgICBzdGFnZUxhYmVsOiAnU1RBR0UgMy8zIFx1MDBCNyBPVVRFUiBTSUdOQUwnLFxuICAgIG9yYml0RGF5czogJzk4LjIgZGF5cycsXG4gICAgbWFzc0VhcnRoczogJzMuOSBFYXJ0aHMnLFxuICAgIHdvYmJsZUxhYmVsOiAnXHUwMEIxMS40IG1zJyxcbiAgICBvcmJpdFJhZGl1c05vcm06IDAuODUsXG4gICAgb3JiaXRTcGVlZDogMC4zOCxcbiAgICBzcHJpdGVTaXplOiAzOCxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvcGxhbmV0X3Bob2JldG9yLnBuZycsXG4gICAgd2F2ZUZyZXE6IDEuMzUsXG4gICAgd2F2ZUFtcDogMC43MixcbiAgICB0YXJnZXRGcmVxOiAyOCxcbiAgICBmcmVxRHJpZnRBbXA6IDEwLFxuICAgIGZyZXFEcmlmdFNwZWVkOiAwLjQyLFxuICAgIHN0YXRpY1JhdGU6IDAuMzIsXG4gICAgc3VtbWFyeTpcbiAgICAgICdUaGUgb3V0ZXJtb3N0IHJvY2t5IHN1cGVyLUVhcnRoIGluIHRoZSBzeXN0ZW0uIEl0cyB3aWRlciwgc2xvd2VyIDk4LWRheSBvcmJpdCBzdHJldGNoZXMgdGhlIHRpbWluZyByZXNpZHVhbCBpbnRvIGEgc3dlZXBpbmcsIGRlZXAgd2F2ZSBhY3Jvc3MgdGhlIG9zY2lsbG9zY29wZS4nLFxuICAgIHNjaWVuY2VGYWN0OlxuICAgICAgJ0tleSBGYWN0OiBQb2x0ZXJnZWlzdCBhbmQgUGhvYmV0b3IgYXJlIGxvY2tlZCBuZWFyIGEgMzoyIG9yYml0YWwgcmVzb25hbmNlLCBnZW50bHkgdHVnZ2luZyBvbiBlYWNoIG90aGVyXHUyMDE0d2hpY2ggaGVscGVkIGFzdHJvbm9tZXJzIGNvbmZpcm0gdGhleSB3ZXJlIHJlYWwgcGxhbmV0cywgbm90IHN0YXIgZ2xpdGNoZXMhJyxcbiAgICBsb2dEZXRhaWw6XG4gICAgICAnUGhvYmV0b3IgKG5hbWVkIGFmdGVyIHRoZSBzcGlyaXQgb2YgbmlnaHRtYXJlcyBpbiBhbmNpZW50IG15dGgpIG9yYml0cyBpbiA5OC4yMSBkYXlzLiBUb2dldGhlciB3aXRoIERyYXVnciBhbmQgUG9sdGVyZ2Vpc3QsIGl0IGxpa2VseSBmb3JtZWQgZnJvbSBtZXRhbC1yaWNoIGZhbGxiYWNrIGRlYnJpcyBsZWZ0IG92ZXIgYWZ0ZXIgdGhlIG9yaWdpbmFsIHN0YXIgZXhwbG9kZWQgYXMgYSBzdXBlcm5vdmEuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBQVUxTQVJfTE9HX0VOVFJZID0ge1xuICBpZDogJ3B1bHNhcl9iYXNlJyxcbiAgbmFtZTogJ1BTUiBCMTI1NysxMiAoTGljaCknLFxuICBkZXNpZ25hdGlvbjogJ01pbGxpc2Vjb25kIFB1bHNhciBcdTAwQjcgVmlyZ28nLFxuICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvcHVsc2FyX2NvcmUucG5nJyxcbiAgZGV0YWlsOlxuICAgICdMb2NhdGVkIH4yLDMwMCBsaWdodC15ZWFycyBhd2F5LCBQU1IgQjEyNTcrMTIgaXMgYSBjaXR5LXNpemVkIGNvbGxhcHNlZCBuZXV0cm9uIHN0YXIgc3Bpbm5pbmcgMTYwLjggdGltZXMgZXZlcnkgc2luZ2xlIHNlY29uZCEgSXRzIHR3aW4gcmFkaW8gYmVhbXMgc3dlZXAgcGFzdCBFYXJ0aCBsaWtlIGEgY29zbWljIGxpZ2h0aG91c2Ugd2l0aCBhdG9taWMtY2xvY2sgcHJlY2lzaW9uLicsXG59O1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVFM6IFJlY29yZDxDb25jZXB0SWQsIENvbmNlcHREaWFsb2c+ID0ge1xuICBwdWxzYXI6IHtcbiAgICBpZDogJ3B1bHNhcicsXG4gICAgdGl0bGU6ICdXaGF0IElzIGEgUHVsc2FyPycsXG4gICAgYm9keTogJ1doZW4gYSBtYXNzaXZlIHN0YXIgcnVucyBvdXQgb2YgZnVlbCBhbmQgZXhwbG9kZXMgYXMgYSBzdXBlcm5vdmEsIGl0cyBjb3JlIGNydXNoZXMgZG93biBpbnRvIGEgc3VwZXItZGVuc2UgYmFsbCBvbmx5IH4yMCBrbSB3aWRlXHUyMDE0YSBuZXV0cm9uIHN0YXIuIEFzIGl0IHNwaW5zLCBpdCBzaG9vdHMgdHdpbiBiZWFtcyBvZiByYWRpbyB3YXZlcyBpbnRvIHNwYWNlIGxpa2UgYSBsaWdodGhvdXNlLicsXG4gICAga2V5SWRlYTpcbiAgICAgICc8c3Ryb25nPktleSBJZGVhOjwvc3Ryb25nPiBFdmVyeSB0aW1lIFBTUiBCMTI1NysxMlx1MjAxOXMgYmVhbSBzd2VlcHMgcGFzdCBFYXJ0aCAoMTYwIHRpbWVzIHBlciBzZWNvbmQhKSwgb3VyIHJhZGlvIHRlbGVzY29wZSBoZWFycyBhIGNyaXNwIFwidGljay5cIicsXG4gIH0sXG4gIHRpbWluZ19yZXNpZHVhbDoge1xuICAgIGlkOiAndGltaW5nX3Jlc2lkdWFsJyxcbiAgICB0aXRsZTogJ1Nwb3R0aW5nIFBsYW5ldHMgd2l0aCBUaW1pbmcgUmVzaWR1YWxzJyxcbiAgICBib2R5OiAnQSBsb25lIHB1bHNhciB0aWNrcyB3aXRoIGFzdG9uaXNoaW5nIHJlZ3VsYXJpdHkuIEJ1dCBpZiBhIHBsYW5ldCBvcmJpdHMgaXQsIHRoZSBwbGFuZXRcdTIwMTlzIGdyYXZpdHkgZ2VudGx5IHR1Z3MgdGhlIHB1bHNhciBjbG9zZXIgdG8gRWFydGggKHRpY2tzIGFycml2ZSBhIGZldyBtaWNyb3NlY29uZHMgZWFybHkpIGFuZCB0aGVuIGZhcnRoZXIgYXdheSAodGlja3MgYXJyaXZlIGxhdGUpLicsXG4gICAga2V5SWRlYTpcbiAgICAgICc8c3Ryb25nPktleSBJZGVhOjwvc3Ryb25nPiBQbG90dGluZyB0aG9zZSB0aW55IFwiZWFybHkgdnMuIGxhdGVcIiBkaWZmZXJlbmNlcyBjcmVhdGVzIGEgc21vb3RoIGdvbGRlbiBzaW5lIHdhdmVcdTIwMTR0aGUgaGlkZGVuIHBsYW5ldFx1MjAxOXMgZmluZ2VycHJpbnQhJyxcbiAgfSxcbiAgY29zbWljX3N0YXRpYzoge1xuICAgIGlkOiAnY29zbWljX3N0YXRpYycsXG4gICAgdGl0bGU6ICdGaWx0ZXJpbmcgQ29zbWljIFN0YXRpYycsXG4gICAgYm9keTogJ1JhZGlvIHNpZ25hbHMgdHJhdmVsIDIsMzAwIGxpZ2h0LXllYXJzIHRocm91Z2ggY2xvdWRzIG9mIGNoYXJnZWQgc3BhY2UgZ2FzIGFuZCBzb2xhciB3aW5kLCBwaWNraW5nIHVwIG1hZ2VudGEgc3RhdGljIGludGVyZmVyZW5jZSBhbG9uZyB0aGUgd2F5LiBBc3Ryb25vbWVycyB1c2UgYSBiYW5kcGFzcyBmaWx0ZXIgdG8gdHVuZSBpbnRvIHRoZSBjbGVhbmVzdCByYWRpbyBmcmVxdWVuY3kuJyxcbiAgICBrZXlJZGVhOlxuICAgICAgJzxzdHJvbmc+S2V5IElkZWE6PC9zdHJvbmc+IFNsaWRlIHRoZSA8c3Ryb25nPk5vaXNlIEZpbHRlcjwvc3Ryb25nPiB0byBtYXRjaCB0aGUgZ2xvd2luZyBjeWFuIHRhcmdldCBmcmVxdWVuY3kgYmFuZCBvbiB0aGUgb3NjaWxsb3Njb3BlLicsXG4gIH0sXG4gIHJlY2FsaWJyYXRlOiB7XG4gICAgaWQ6ICdyZWNhbGlicmF0ZScsXG4gICAgdGl0bGU6ICdXYXZlIERyaWZ0ICYgUmVjYWxpYnJhdGlvbicsXG4gICAgYm9keTogJ0hlYXZ5IGJ1cnN0cyBvZiBjb3NtaWMgc3RhdGljIGNhbiBrbm9jayB0aGUgcmVjZWl2ZXJcdTIwMTlzIHRpbWluZyBjbG9jayBvZmYtY2VudGVyLCBtYWtpbmcgdGhlIGdvbGRlbiB3YXZlIGRyaWZ0IHVwIG9yIGRvd24gb2ZmIHRoZSB6ZXJvIGxpbmUuJyxcbiAgICBrZXlJZGVhOlxuICAgICAgJzxzdHJvbmc+S2V5IElkZWE6PC9zdHJvbmc+IFdoZW4gdGhlIDxzdHJvbmc+UmVjYWxpYnJhdGU8L3N0cm9uZz4gYnV0dG9uIGZsYXNoZXMgbWFnZW50YSwgdGFwIGl0IHRvIHNuYXAgdGhlIHRyYWNraW5nIHdhdmUgYmFjayB0byBjZW50ZXIgYW5kIGNsZWFyIHRoZSBzdGF0aWMgYnVyc3QhJyxcbiAgfSxcbiAgem9tYmllX3dvcmxkczoge1xuICAgIGlkOiAnem9tYmllX3dvcmxkcycsXG4gICAgdGl0bGU6ICdIb3cgRG8gXCJab21iaWVcIiBQbGFuZXRzIEZvcm0/JyxcbiAgICBib2R5OiAnQSBzdXBlcm5vdmEgZXhwbG9zaW9uIHdvdWxkIG5vcm1hbGx5IGJsYXN0IG5lYXJieSBwbGFuZXRzIGFwYXJ0LiBTbyBob3cgZGlkIERyYXVnciwgUG9sdGVyZ2Vpc3QsIGFuZCBQaG9iZXRvciBlbmQgdXAgb3JiaXRpbmcgYSBkZWFkIHN0YXI/IFNjaWVudGlzdHMgdGhpbmsgdGhleSB3ZXJlIGJvcm4gQUZURVIgdGhlIGV4cGxvc2lvbiEnLFxuICAgIGtleUlkZWE6XG4gICAgICAnPHN0cm9uZz5LZXkgSWRlYTo8L3N0cm9uZz4gSGVhdnkgZGVicmlzIHRoYXQgZmVsbCBiYWNrIHRvd2FyZCB0aGUgZGVhZCBuZXV0cm9uIHN0YXIgZm9ybWVkIGEgc3dpcmxpbmcgZGlza1x1MjAxNGFuZCBjbHVtcGVkIHRvZ2V0aGVyIGludG8gYnJhbmQtbmV3IFwic2Vjb25kLWdlbmVyYXRpb25cIiByb2NreSB6b21iaWUgcGxhbmV0cyEnLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBTcGVjW10gPSBbXG4gIHtcbiAgICBpZDogJ3JlYWRfdGlja3MnLFxuICAgIHN0ZXBOdW1iZXI6IDEsXG4gICAgdGl0bGU6ICcxLiBSZWFkIHRoZSBUaW1pbmcgV2F2ZScsXG4gICAgYm9keTogJ1dhdGNoIHRoZSBjeWFuIHJhZGlvIHRpY2tzIGFuZCB0aGUgcHVsc2luZyB0aW1pbmcgd2F2ZS4gQSBoaWRkZW4gcGxhbmV0IGlzIHR1Z2dpbmcgdGhlIHB1bHNhciB0b3dhcmQgYW5kIGF3YXkgZnJvbSBFYXJ0aCwgbWFraW5nIHRpY2tzIGFycml2ZSBlYXJseSBhbmQgbGF0ZSEnLFxuICAgIGhpbnQ6ICdPYnNlcnZlIHRoZSBvc2NpbGxvc2NvcGUnLFxuICAgIGFuY2hvcjogJ29zY2lsbG9zY29wZScsXG4gICAgaGFzTmV4dEJ1dHRvbjogdHJ1ZSxcbiAgfSxcbiAge1xuICAgIGlkOiAndHVuZV9maWx0ZXInLFxuICAgIHN0ZXBOdW1iZXI6IDIsXG4gICAgdGl0bGU6ICcyLiBGaWx0ZXIgQ29zbWljIFN0YXRpYycsXG4gICAgYm9keTogJ01hZ2VudGEgc3RhdGljIGlzIGppdHRlcmluZyB0aGUgc2lnbmFsISBEcmFnIHRoZSBOb2lzZSBGaWx0ZXIgc2xpZGVyIHVudGlsIHRoZSBjeWFuIGN1cnNvciBsaW5lcyB1cCB3aXRoIHRoZSBnbG93aW5nIHRhcmdldCBiYW5kIChhcm91bmQgNDIwIE1IeikuJyxcbiAgICBoaW50OiAnVHVuZSBzbGlkZXIgdG8gfjQyMCBNSHonLFxuICAgIGFuY2hvcjogJ2ZpbHRlcicsXG4gICAgaGFzTmV4dEJ1dHRvbjogZmFsc2UsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3JlY2FsaWJyYXRlJyxcbiAgICBzdGVwTnVtYmVyOiAzLFxuICAgIHRpdGxlOiAnMy4gUmVjYWxpYnJhdGUgdGhlIFdhdmUnLFxuICAgIGJvZHk6ICdBIHN0YXRpYyBidXJzdCBwdXNoZWQgdGhlIHdhdmUgb2ZmLWNlbnRlciEgVGFwIHRoZSBSZWNhbGlicmF0ZSBidXR0b24gdG8gc25hcCB0aGUgdHJhY2tpbmcgYmFzZWxpbmUgYmFjayB0byB6ZXJvLicsXG4gICAgaGludDogJ1RhcCBSZWNhbGlicmF0ZScsXG4gICAgYW5jaG9yOiAncmVjYWxpYnJhdGUnLFxuICAgIGhhc05leHRCdXR0b246IGZhbHNlLFxuICB9LFxuICB7XG4gICAgaWQ6ICdsb2NrX3NpZ25hbCcsXG4gICAgc3RlcE51bWJlcjogNCxcbiAgICB0aXRsZTogJzQuIExvY2sgdGhlIFBsYW5ldCBTaWduYWwnLFxuICAgIGJvZHk6ICdDbGFyaXR5IGlzIGFib3ZlIDcyJSBhbmQgdGhlIGdvbGRlbiB3b2JibGUgd2F2ZSBpcyBjcnlzdGFsIGNsZWFyISBUYXAgTG9jayBTaWduYWwgdG8gY29uZmlybSB5b3VyIGZpcnN0IHpvbWJpZSBleG9wbGFuZXQhJyxcbiAgICBoaW50OiAnVGFwIExvY2sgU2lnbmFsJyxcbiAgICBhbmNob3I6ICdsb2NrJyxcbiAgICBoYXNOZXh0QnV0dG9uOiBmYWxzZSxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgUExBTkVUUyB9IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgdHlwZSB7IFB1bHNhclNpbXVsYXRpb24gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHR5cGUgeyBQbGFuZXRJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFBhbmVsUmVjdCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBDYW52YXNMYXlvdXQge1xuICBpc1BvcnRyYWl0OiBib29sZWFuO1xuICBvYnNlcnZhdG9yeTogUGFuZWxSZWN0O1xuICBvc2NpbGxvc2NvcGU6IFBhbmVsUmVjdDtcbn1cblxuZXhwb3J0IGNsYXNzIE9ic2VydmF0b3J5UmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuXG4gIHByaXZhdGUgYmdJbWc6IEhUTUxJbWFnZUVsZW1lbnQ7XG4gIHByaXZhdGUgcHVsc2FySW1nOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIHBsYW5ldEltZ3M6IFJlY29yZDxQbGFuZXRJZCwgSFRNTEltYWdlRWxlbWVudD47XG5cbiAgcHVibGljIGxheW91dDogQ2FudmFzTGF5b3V0ID0ge1xuICAgIGlzUG9ydHJhaXQ6IGZhbHNlLFxuICAgIG9ic2VydmF0b3J5OiB7IHg6IDE2LCB5OiA3NiwgdzogNDIwLCBoOiA0ODAgfSxcbiAgICBvc2NpbGxvc2NvcGU6IHsgeDogNDUyLCB5OiA3NiwgdzogODAwLCBoOiA0ODAgfSxcbiAgfTtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY29udGV4dCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY29udGV4dCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgaW5pdGlhbGl6ZSAyRCByZW5kZXJpbmcgY29udGV4dCcpO1xuICAgIH1cbiAgICB0aGlzLmN0eCA9IGNvbnRleHQ7XG5cbiAgICB0aGlzLmJnSW1nID0gdGhpcy5sb2FkSW1hZ2UoJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9zcGFjZV9vYnNlcnZhdG9yeS5wbmcnKTtcbiAgICB0aGlzLnB1bHNhckltZyA9IHRoaXMubG9hZEltYWdlKCdhc3NldHMvc3ByaXRlcy9wdWxzYXJfY29yZS5wbmcnKTtcbiAgICB0aGlzLnBsYW5ldEltZ3MgPSB7XG4gICAgICBkcmF1Z3I6IHRoaXMubG9hZEltYWdlKCdhc3NldHMvc3ByaXRlcy9wbGFuZXRfZHJhdWdyLnBuZycpLFxuICAgICAgcG9sdGVyZ2Vpc3Q6IHRoaXMubG9hZEltYWdlKCdhc3NldHMvc3ByaXRlcy9wbGFuZXRfcG9sdGVyZ2Vpc3QucG5nJyksXG4gICAgICBwaG9iZXRvcjogdGhpcy5sb2FkSW1hZ2UoJ2Fzc2V0cy9zcHJpdGVzL3BsYW5ldF9waG9iZXRvci5wbmcnKSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkSW1hZ2Uoc3JjOiBzdHJpbmcpOiBIVE1MSW1hZ2VFbGVtZW50IHtcbiAgICBjb25zdCBpbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICBpbWcuc3JjID0gc3JjO1xuICAgIHJldHVybiBpbWc7XG4gIH1cblxuICByZXNpemUodG9wSW5zZXQ6IG51bWJlciwgYm90dG9tSW5zZXQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IHdpbmRvdy5pbm5lcldpZHRoO1xuICAgIHRoaXMuaGVpZ2h0ID0gd2luZG93LmlubmVySGVpZ2h0O1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5yb3VuZCh0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG5cbiAgICBjb25zdCBwYWRYID0gdGhpcy53aWR0aCA8IDYwMCA/IDEwIDogMTY7XG4gICAgY29uc3QgZ2FwID0gdGhpcy53aWR0aCA8IDYwMCA/IDEwIDogMTQ7XG4gICAgY29uc3Qgc2FmZVRvcCA9IE1hdGgubWF4KHRvcEluc2V0ICsgOCwgNjYpO1xuICAgIGNvbnN0IHNhZmVCb3R0b20gPSBNYXRoLm1heChib3R0b21JbnNldCArIDEwLCA5Nik7XG4gICAgY29uc3QgYXZhaWxXID0gTWF0aC5tYXgoMjAwLCB0aGlzLndpZHRoIC0gcGFkWCAqIDIpO1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDE4MCwgdGhpcy5oZWlnaHQgLSBzYWZlVG9wIC0gc2FmZUJvdHRvbSk7XG5cbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gdGhpcy5oZWlnaHQgPiB0aGlzLndpZHRoICYmIHRoaXMud2lkdGggPCA3NjA7XG5cbiAgICBpZiAoaXNQb3J0cmFpdCkge1xuICAgICAgY29uc3Qgb2JzSCA9IE1hdGgucm91bmQoYXZhaWxIICogMC40Mik7XG4gICAgICBjb25zdCBvc2NIID0gTWF0aC5tYXgoMTIwLCBhdmFpbEggLSBvYnNIIC0gZ2FwKTtcbiAgICAgIHRoaXMubGF5b3V0ID0ge1xuICAgICAgICBpc1BvcnRyYWl0OiB0cnVlLFxuICAgICAgICBvYnNlcnZhdG9yeTogeyB4OiBwYWRYLCB5OiBzYWZlVG9wLCB3OiBhdmFpbFcsIGg6IG9ic0ggfSxcbiAgICAgICAgb3NjaWxsb3Njb3BlOiB7IHg6IHBhZFgsIHk6IHNhZmVUb3AgKyBvYnNIICsgZ2FwLCB3OiBhdmFpbFcsIGg6IG9zY0ggfSxcbiAgICAgIH07XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IG9ic1cgPSBNYXRoLnJvdW5kKE1hdGgubWluKDQ0MCwgYXZhaWxXICogMC4zNykpO1xuICAgICAgY29uc3Qgb3NjVyA9IE1hdGgubWF4KDI0MCwgYXZhaWxXIC0gb2JzVyAtIGdhcCk7XG4gICAgICB0aGlzLmxheW91dCA9IHtcbiAgICAgICAgaXNQb3J0cmFpdDogZmFsc2UsXG4gICAgICAgIG9ic2VydmF0b3J5OiB7IHg6IHBhZFgsIHk6IHNhZmVUb3AsIHc6IG9ic1csIGg6IGF2YWlsSCB9LFxuICAgICAgICBvc2NpbGxvc2NvcGU6IHsgeDogcGFkWCArIG9ic1cgKyBnYXAsIHk6IHNhZmVUb3AsIHc6IG9zY1csIGg6IGF2YWlsSCB9LFxuICAgICAgfTtcbiAgICB9XG4gIH1cblxuICByZW5kZXIoc2ltOiBQdWxzYXJTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUodGhpcy5kcHIsIHRoaXMuZHByKTtcblxuICAgIC8vIDEuIERlZXAgc3BhY2Ugb2JzaWRpYW4gYmFja2dyb3VuZFxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzA3MEIxMic7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcbiAgICBpZiAodGhpcy5iZ0ltZy5jb21wbGV0ZSAmJiB0aGlzLmJnSW1nLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgIGNvbnN0IGltZ0FzcGVjdCA9IHRoaXMuYmdJbWcubmF0dXJhbFdpZHRoIC8gdGhpcy5iZ0ltZy5uYXR1cmFsSGVpZ2h0O1xuICAgICAgY29uc3Qgdmlld0FzcGVjdCA9IHRoaXMud2lkdGggLyB0aGlzLmhlaWdodDtcbiAgICAgIGxldCBkcmF3VyA9IHRoaXMud2lkdGg7XG4gICAgICBsZXQgZHJhd0ggPSB0aGlzLmhlaWdodDtcbiAgICAgIGxldCBkcmF3WCA9IDA7XG4gICAgICBsZXQgZHJhd1kgPSAwO1xuICAgICAgaWYgKHZpZXdBc3BlY3QgPiBpbWdBc3BlY3QpIHtcbiAgICAgICAgZHJhd0ggPSB0aGlzLndpZHRoIC8gaW1nQXNwZWN0O1xuICAgICAgICBkcmF3WSA9ICh0aGlzLmhlaWdodCAtIGRyYXdIKSAqIDAuNTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGRyYXdXID0gdGhpcy5oZWlnaHQgKiBpbWdBc3BlY3Q7XG4gICAgICAgIGRyYXdYID0gKHRoaXMud2lkdGggLSBkcmF3VykgKiAwLjU7XG4gICAgICB9XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjg1O1xuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLmJnSW1nLCBkcmF3WCwgZHJhd1ksIGRyYXdXLCBkcmF3SCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICAgIH1cblxuICAgIC8vIDIuIFJlbmRlciBQdWxzYXIgT2JzZXJ2YXRvcnkgcGFuZWwgJiBPcHRpY3MgV2F2ZSBPc2NpbGxvc2NvcGUgcGFuZWxcbiAgICB0aGlzLmRyYXdPYnNlcnZhdG9yeVBhbmVsKGN0eCwgc2ltLCB0aGlzLmxheW91dC5vYnNlcnZhdG9yeSk7XG4gICAgdGhpcy5kcmF3T3NjaWxsb3Njb3BlUGFuZWwoY3R4LCBzaW0sIHRoaXMubGF5b3V0Lm9zY2lsbG9zY29wZSk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGFuZWxGcmFtZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICByZWN0OiBQYW5lbFJlY3QsXG4gICAgdGl0bGU6IHN0cmluZyxcbiAgICByaWdodFRhZzogc3RyaW5nLFxuICAgIGFjY2VudENvbG9yID0gJ3JnYmEoMCwgMjQwLCAyNTUsIDAuMzIpJ1xuICApOiB2b2lkIHtcbiAgICBjb25zdCByID0gMTI7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdChyZWN0LngsIHJlY3QueSwgcmVjdC53LCByZWN0LmgsIHIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg4LCAxNCwgMjQsIDAuNzgpJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI1O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGFjY2VudENvbG9yO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEhlYWRlciBzdHJpcFxuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgwLCAyNDAsIDI1NSwgMC4wOCknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgucm91bmRSZWN0KHJlY3QueCwgcmVjdC55LCByZWN0LncsIDI4LCBbciwgciwgMCwgMF0pO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICBjdHguZm9udCA9ICc3MDAgMTJweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwMEYwRkYnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGN0eC5maWxsVGV4dCh0aXRsZSwgcmVjdC54ICsgMTIsIHJlY3QueSArIDE0KTtcblxuICAgIGlmIChyaWdodFRhZykge1xuICAgICAgY3R4LmZvbnQgPSAnNDAwIDExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM4QkE4QzcnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgICBjdHguZmlsbFRleHQocmlnaHRUYWcsIHJlY3QueCArIHJlY3QudyAtIDEyLCByZWN0LnkgKyAxNCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdPYnNlcnZhdG9yeVBhbmVsKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHNpbTogUHVsc2FyU2ltdWxhdGlvbixcbiAgICByZWN0OiBQYW5lbFJlY3RcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5kcmF3UGFuZWxGcmFtZShjdHgsIHJlY3QsICdQVUxTQVIgU1lTVEVNIFx1MDBCNyBQU1IgQjEyNTcrMTInLCAnMiwzMDAgTFknKTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5yb3VuZFJlY3QocmVjdC54ICsgMSwgcmVjdC55ICsgMjksIHJlY3QudyAtIDIsIHJlY3QuaCAtIDMwLCBbMCwgMCwgMTEsIDExXSk7XG4gICAgY3R4LmNsaXAoKTtcblxuICAgIGNvbnN0IGlubmVySCA9IHJlY3QuaCAtIDI4O1xuICAgIGNvbnN0IGN4ID0gcmVjdC54ICsgcmVjdC53ICogMC41O1xuICAgIGNvbnN0IGN5ID0gcmVjdC55ICsgMjggKyBpbm5lckggKiAwLjU7XG4gICAgY29uc3QgbWF4UiA9IE1hdGgubWF4KDQ2LCBNYXRoLm1pbihyZWN0LncsIGlubmVySCkgKiAwLjQzKTtcblxuICAgIC8vIFN1YnRsZSBwb2xhciB0ZWxlbWV0cnkgcmluZ3NcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgwLCAyNDAsIDI1NSwgMC4wOCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDw9IDM7IGkrKykge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIChtYXhSICogaSkgLyAzLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIHB1bHNhciBncmF2aXRhdGlvbmFsIHdvYmJsZSBpbmR1Y2VkIGJ5IGN1cnJlbnQgdGFyZ2V0IHBsYW5ldFxuICAgIGNvbnN0IHdvYmJsZSA9IHNpbS5zYW1wbGVSZXNpZHVhbCgwLjUpICogNC41O1xuICAgIGNvbnN0IHB4ID0gY3ggKyB3b2JibGU7XG4gICAgY29uc3QgcHkgPSBjeSArIE1hdGguY29zKHNpbS5lbGFwc2VkICogMi4xKSAqIDEuNTtcblxuICAgIC8vIFN3ZWVwaW5nIHR3aW4gcmFkaW8gYmVhbXMgKGVsZWN0cmljIGN5YW4gY29uZXMpXG4gICAgY29uc3QgYmVhbUxlbiA9IE1hdGgubWF4KHJlY3QudywgaW5uZXJIKSAqIDAuODtcbiAgICBmb3IgKGxldCBzaWRlID0gMDsgc2lkZSA8IDI7IHNpZGUrKykge1xuICAgICAgY29uc3QgYW5nID0gc2ltLnB1bHNhckFuZ2xlICsgc2lkZSAqIE1hdGguUEk7XG4gICAgICBjb25zdCBzcHJlYWQgPSAwLjE2O1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChweCwgcHksIDYsIHB4LCBweSwgYmVhbUxlbik7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgwLCAyNDAsIDI1NSwgJHswLjQyICsgc2ltLmJlYW1GbGFzaCAqIDAuMjV9KWApO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC4zNSwgJ3JnYmEoMCwgMjQwLCAyNTUsIDAuMTQpJyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgwLCAyNDAsIDI1NSwgMCknKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICBjdHguYXJjKHB4LCBweSwgYmVhbUxlbiwgYW5nIC0gc3ByZWFkLCBhbmcgKyBzcHJlYWQpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyBFeHBhbmRpbmcgcmFkaW8gcHVsc2UgcmluZyBvbiBlYWNoIHRpY2tcbiAgICBpZiAoc2ltLmJlYW1GbGFzaCA+IDAuMDUpIHtcbiAgICAgIGNvbnN0IHB1bHNlUiA9IDE4ICsgKDEgLSBzaW0uYmVhbUZsYXNoKSAqIG1heFIgKiAxLjE7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgwLCAyNDAsIDI1NSwgJHtzaW0uYmVhbUZsYXNoICogMC41NX0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhweCwgcHksIHB1bHNlUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIE9yYml0IHRyYWNrcyAmIFpvbWJpZSBQbGFuZXRzXG4gICAgY29uc3QgYWN0aXZlUGxhbmV0SWQgPSBzaW0uY3VycmVudFBsYW5ldC5pZDtcbiAgICBmb3IgKGNvbnN0IHAgb2YgUExBTkVUUykge1xuICAgICAgY29uc3QgaXNGb3VuZCA9IHNpbS5kaXNjb3ZlcmVkLmluY2x1ZGVzKHAuaWQpO1xuICAgICAgY29uc3QgaXNDdXJyZW50ID0gcC5pZCA9PT0gYWN0aXZlUGxhbmV0SWQgJiYgc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgICAgY29uc3Qgb3JiaXRSID0gbWF4UiAqIHAub3JiaXRSYWRpdXNOb3JtO1xuXG4gICAgICAvLyBPcmJpdCBwYXRoXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIG9yYml0UiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgaWYgKGlzRm91bmQpIHtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU1LCAxODQsIDAsIDAuNDIpJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICAgIH0gZWxzZSBpZiAoaXNDdXJyZW50KSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDAsIDI0MCwgMjU1LCAwLjI4KSc7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbNSwgNl0pO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTM5LCAxNjgsIDE5OSwgMC4xKSc7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbMywgOF0pO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAgIH1cbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAgIGNvbnN0IGFuZyA9IHNpbS5wbGFuZXRBbmdsZXNbcC5pZF07XG4gICAgICBjb25zdCBveCA9IGN4ICsgTWF0aC5jb3MoYW5nKSAqIG9yYml0UjtcbiAgICAgIGNvbnN0IG95ID0gY3kgKyBNYXRoLnNpbihhbmcpICogb3JiaXRSO1xuICAgICAgY29uc3Qgc2NhbGVGYWN0b3IgPSBNYXRoLm1heCgwLjY1LCBNYXRoLm1pbigxLjA4LCBtYXhSIC8gMTU1KSk7XG4gICAgICBjb25zdCBzaXplID0gcC5zcHJpdGVTaXplICogc2NhbGVGYWN0b3I7XG5cbiAgICAgIGlmIChpc0ZvdW5kKSB7XG4gICAgICAgIC8vIFNvZnQgYW1iZXIgaGFsb1xuICAgICAgICBjb25zdCBoYWxvID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KG94LCBveSwgc2l6ZSAqIDAuMiwgb3gsIG95LCBzaXplICogMC45KTtcbiAgICAgICAgaGFsby5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAxODQsIDAsIDAuMzUpJyk7XG4gICAgICAgIGhhbG8uYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwgMTg0LCAwLCAwKScpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gaGFsbztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKG94LCBveSwgc2l6ZSAqIDAuOSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAgIGNvbnN0IGltZyA9IHRoaXMucGxhbmV0SW1nc1twLmlkXTtcbiAgICAgICAgaWYgKGltZy5jb21wbGV0ZSAmJiBpbWcubmF0dXJhbFdpZHRoID4gMCkge1xuICAgICAgICAgIGN0eC5kcmF3SW1hZ2UoaW1nLCBveCAtIHNpemUgKiAwLjUsIG95IC0gc2l6ZSAqIDAuNSwgc2l6ZSwgc2l6ZSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjRkZCODAwJztcbiAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgY3R4LmFyYyhveCwgb3ksIHNpemUgKiAwLjM1LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFBsYW5ldCBuYW1lIGxhYmVsXG4gICAgICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNGRkI4MDAnO1xuICAgICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KHAubmFtZS50b1VwcGVyQ2FzZSgpLCBveCwgb3kgKyBzaXplICogMC41MiArIDIpO1xuICAgICAgfSBlbHNlIGlmIChpc0N1cnJlbnQpIHtcbiAgICAgICAgLy8gRmFpbnQgcHVsc2luZyBteXN0ZXJ5IGFub21hbHkgbWFya2VyIG9uIHRoZSBhY3RpdmUgb3JiaXRcbiAgICAgICAgY29uc3QgcmV2ZWFsQWxwaGEgPSBNYXRoLm1heCgwLjE4LCBzaW0uc2lnbmFsQ2xhcml0eSAvIDExNSk7XG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDI1NSwgMTg0LCAwLCAke3JldmVhbEFscGhhfSlgO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMob3gsIG95LCA5ICsgTWF0aC5zaW4oc2ltLmVsYXBzZWQgKiA1KSAqIDIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyNTUsIDE4NCwgMCwgJHtyZXZlYWxBbHBoYSAqIDAuNzV9KWA7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhveCwgb3ksIDMuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAgIGlmIChzaW0uc2lnbmFsQ2xhcml0eSA+PSA2MCkge1xuICAgICAgICAgIGN0eC5mb250ID0gJzcwMCAxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyNTUsIDE4NCwgMCwgJHtyZXZlYWxBbHBoYX0pYDtcbiAgICAgICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdib3R0b20nO1xuICAgICAgICAgIGN0eC5maWxsVGV4dCgnU0lHTkFMID8nLCBveCwgb3kgLSAxMik7XG4gICAgICAgIH1cbiAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBQdWxzYXIgQ29yZSBTcHJpdGUgKGNlbnRlcmVkIG9uIHB4LCBweSlcbiAgICBjb25zdCBwdWxzYXJTaXplID0gTWF0aC5tYXgoNDQsIE1hdGgubWluKDc2LCBtYXhSICogMC40NCkpO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShweCwgcHkpO1xuICAgIGN0eC5yb3RhdGUoc2ltLnB1bHNhckFuZ2xlICogMC4zNSk7XG4gICAgaWYgKHRoaXMucHVsc2FySW1nLmNvbXBsZXRlICYmIHRoaXMucHVsc2FySW1nLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5wdWxzYXJJbWcsIC1wdWxzYXJTaXplICogMC41LCAtcHVsc2FyU2l6ZSAqIDAuNSwgcHVsc2FyU2l6ZSwgcHVsc2FyU2l6ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzAwRjBGRic7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIDAsIHB1bHNhclNpemUgKiAwLjI4LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gRGlyZWN0aW9uIHRvIEVhcnRoIHJhZGlvIGRpc2ggaW5kaWNhdG9yIChib3R0b20gcmlnaHQgb2Ygb2JzZXJ2YXRvcnkgcGFuZWwpXG4gICAgY3R4LmZvbnQgPSAnNDAwIDEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDAsIDI0MCwgMjU1LCAwLjcyKSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdib3R0b20nO1xuICAgIGN0eC5maWxsVGV4dCgnVE8gRUFSVEggUkFESU8gRElTSCBcdTIxOTInLCByZWN0LnggKyByZWN0LncgLSAxMCwgcmVjdC55ICsgcmVjdC5oIC0gOCk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3T3NjaWxsb3Njb3BlUGFuZWwoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgc2ltOiBQdWxzYXJTaW11bGF0aW9uLFxuICAgIHJlY3Q6IFBhbmVsUmVjdFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjbGFyaXR5Q29sb3IgPVxuICAgICAgc2ltLnNpZ25hbENsYXJpdHkgPj0gNzJcbiAgICAgICAgPyAnIzAwRTY4QSdcbiAgICAgICAgOiBzaW0uc2lnbmFsQ2xhcml0eSA+PSA0NVxuICAgICAgICAgID8gJyNGRkI4MDAnXG4gICAgICAgICAgOiAnI0ZGMzM2Nic7XG5cbiAgICBjb25zdCBzY29wZVRpdGxlID1cbiAgICAgIHJlY3QudyA8IDQ2MCA/ICdPU0NJTExPU0NPUEUgXHUwMEI3IFJFU0lEVUFMJyA6ICdPUFRJQ1MgV0FWRSBPU0NJTExPU0NPUEUgXHUwMEI3IFRJTUlORyBSRVNJRFVBTCc7XG5cbiAgICB0aGlzLmRyYXdQYW5lbEZyYW1lKFxuICAgICAgY3R4LFxuICAgICAgcmVjdCxcbiAgICAgIHNjb3BlVGl0bGUsXG4gICAgICBgQ0xBUklUWSAke3NpbS5zaWduYWxDbGFyaXR5fSVgLFxuICAgICAgc2ltLnNpZ25hbENsYXJpdHkgPj0gNzIgPyAncmdiYSgwLCAyMzAsIDEzOCwgMC41NSknIDogJ3JnYmEoMCwgMjQwLCAyNTUsIDAuMzIpJ1xuICAgICk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgucm91bmRSZWN0KHJlY3QueCArIDEsIHJlY3QueSArIDI5LCByZWN0LncgLSAyLCByZWN0LmggLSAzMCwgWzAsIDAsIDExLCAxMV0pO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICAvLyBUb3AgdGVsZW1ldHJ5IHN0cmlwIGluc2lkZSBvc2NpbGxvc2NvcGU6IEJhbmRwYXNzIFRhcmdldCBCYXIgKyBDbGFyaXR5IEJhclxuICAgIGNvbnN0IHBhZCA9IDEyO1xuICAgIGNvbnN0IHN0cmlwWSA9IHJlY3QueSArIDM4O1xuICAgIGNvbnN0IHN0cmlwSCA9IDI2O1xuICAgIGNvbnN0IHN0cmlwVyA9IHJlY3QudyAtIHBhZCAqIDI7XG4gICAgY29uc3QgYmFuZFcgPSBzdHJpcFcgKiAwLjYyO1xuICAgIGNvbnN0IGNsYXJpdHlXID0gc3RyaXBXIC0gYmFuZFcgLSAxNDtcblxuICAgIC8vIDEuIEJhbmRwYXNzIEZyZXF1ZW5jeSBTcGVjdHJ1bSBCYXJcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNywgMTMsIDI0LCAwLjkpJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgwLCAyNDAsIDI1NSwgMC4yNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgucm91bmRSZWN0KHJlY3QueCArIHBhZCwgc3RyaXBZLCBiYW5kVywgc3RyaXBILCA2KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFRhcmdldCBzd2VldC1zcG90IHpvbmVcbiAgICBjb25zdCB0YXJnZXROb3JtID0gc2ltLnRhcmdldEZyZXEgLyAxMDA7XG4gICAgY29uc3Qgem9uZVcgPSBiYW5kVyAqIDAuMTQ7XG4gICAgY29uc3Qgem9uZVggPSByZWN0LnggKyBwYWQgKyB0YXJnZXROb3JtICogYmFuZFcgLSB6b25lVyAqIDAuNTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMCwgMjQwLCAyNTUsIDAuMjQpJztcbiAgICBjdHguZmlsbFJlY3QoXG4gICAgICBNYXRoLm1heChyZWN0LnggKyBwYWQgKyAyLCB6b25lWCksXG4gICAgICBzdHJpcFkgKyAyLFxuICAgICAgTWF0aC5taW4oem9uZVcsIGJhbmRXIC0gNCksXG4gICAgICBzdHJpcEggLSA0XG4gICAgKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzAwRjBGRic7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhyZWN0LnggKyBwYWQgKyB0YXJnZXROb3JtICogYmFuZFcsIHN0cmlwWSArIDIpO1xuICAgIGN0eC5saW5lVG8ocmVjdC54ICsgcGFkICsgdGFyZ2V0Tm9ybSAqIGJhbmRXLCBzdHJpcFkgKyBzdHJpcEggLSAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBQbGF5ZXIgZmlsdGVyIGN1cnNvclxuICAgIGNvbnN0IHBsYXllclggPSByZWN0LnggKyBwYWQgKyAoc2ltLmZpbHRlclZhbHVlIC8gMTAwKSAqIGJhbmRXO1xuICAgIGN0eC5maWxsU3R5bGUgPSBNYXRoLmFicyhzaW0uZmlsdGVyVmFsdWUgLSBzaW0udGFyZ2V0RnJlcSkgPD0gOCA/ICcjMDBFNjhBJyA6ICcjRkZCODAwJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdChwbGF5ZXJYIC0gMywgc3RyaXBZICsgMywgNiwgc3RyaXBIIC0gNiwgMyk7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIGN0eC5mb250ID0gJzcwMCAxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzhCQThDNyc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KCdCQU5EUEFTUyBUQVJHRVQnLCByZWN0LnggKyBwYWQgKyA4LCBzdHJpcFkgKyBzdHJpcEggKiAwLjUpO1xuXG4gICAgLy8gMi4gU2lnbmFsIENsYXJpdHkgTWV0ZXJcbiAgICBjb25zdCBjWCA9IHJlY3QueCArIHBhZCArIGJhbmRXICsgMTQ7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDcsIDEzLCAyNCwgMC45KSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMCwgMjQwLCAyNTUsIDAuMjUpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdChjWCwgc3RyaXBZLCBjbGFyaXR5Vywgc3RyaXBILCA2KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGNvbnN0IGZpbGxXID0gTWF0aC5tYXgoMCwgKChjbGFyaXR5VyAtIDQpICogc2ltLnNpZ25hbENsYXJpdHkpIC8gMTAwKTtcbiAgICBjdHguZmlsbFN0eWxlID0gY2xhcml0eUNvbG9yO1xuICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuMzI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5yb3VuZFJlY3QoY1ggKyAyLCBzdHJpcFkgKyAyLCBmaWxsVywgc3RyaXBIIC0gNCwgNCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuXG4gICAgLy8gNzIlIExvY2sgVGhyZXNob2xkIG5vdGNoXG4gICAgY29uc3QgdGhyZXNoWCA9IGNYICsgMiArIChjbGFyaXR5VyAtIDQpICogMC43MjtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI0ZGRkZGRic7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguc2V0TGluZURhc2goWzIsIDJdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh0aHJlc2hYLCBzdHJpcFkgKyAyKTtcbiAgICBjdHgubGluZVRvKHRocmVzaFgsIHN0cmlwWSArIHN0cmlwSCAtIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGNsYXJpdHlDb2xvcjtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KGBDTEFSSVRZICR7c2ltLnNpZ25hbENsYXJpdHl9JWAsIGNYICsgY2xhcml0eVcgKiAwLjUsIHN0cmlwWSArIHN0cmlwSCAqIDAuNSk7XG5cbiAgICAvLyBNYWluIE9zY2lsbG9zY29wZSBQbG90IEFyZWFcbiAgICBjb25zdCBwbG90WCA9IHJlY3QueCArIDQ4O1xuICAgIGNvbnN0IHBsb3RZID0gc3RyaXBZICsgc3RyaXBIICsgMTI7XG4gICAgY29uc3QgcGxvdFcgPSBNYXRoLm1heCgxMjAsIHJlY3QudyAtIDYyKTtcbiAgICBjb25zdCBwbG90SCA9IE1hdGgubWF4KDgwLCByZWN0LnkgKyByZWN0LmggLSBwbG90WSAtIDI0KTtcbiAgICBjb25zdCBtaWRZID0gcGxvdFkgKyBwbG90SCAqIDAuNTtcbiAgICBjb25zdCBhbXBQeCA9IHBsb3RIICogMC40MjtcblxuICAgIC8vIFBsb3QgYmFja2dyb3VuZCArIHN1YnRsZSBncmlkXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMDYwQjEzJztcbiAgICBjdHguZmlsbFJlY3QocGxvdFgsIHBsb3RZLCBwbG90VywgcGxvdEgpO1xuXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMCwgMjQwLCAyNTUsIDAuMSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGNvbnN0IGNvbHMgPSAxMDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBjb2xzOyBpKyspIHtcbiAgICAgIGNvbnN0IGd4ID0gcGxvdFggKyAocGxvdFcgKiBpKSAvIGNvbHM7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGd4LCBwbG90WSk7XG4gICAgICBjdHgubGluZVRvKGd4LCBwbG90WSArIHBsb3RIKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY29uc3Qgcm93cyA9IDQ7XG4gICAgZm9yIChsZXQgaiA9IDA7IGogPD0gcm93czsgaisrKSB7XG4gICAgICBjb25zdCBneSA9IHBsb3RZICsgKHBsb3RIICogaikgLyByb3dzO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhwbG90WCwgZ3kpO1xuICAgICAgY3R4LmxpbmVUbyhwbG90WCArIHBsb3RXLCBneSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gWmVybyBiYXNlbGluZSByZWZlcmVuY2UgKGRhc2hlZCBjeWFuKVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMCwgMjQwLCAyNTUsIDAuNDUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS4yNTtcbiAgICBjdHguc2V0TGluZURhc2goWzYsIDZdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhwbG90WCwgbWlkWSk7XG4gICAgY3R4LmxpbmVUbyhwbG90WCArIHBsb3RXLCBtaWRZKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIEF4aXMgbGFiZWxzXG4gICAgY3R4LmZvbnQgPSAnNDAwIDEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjOEJBOEM3JztcbiAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KCdFQVJMWScsIHBsb3RYIC0gNiwgcGxvdFkgKyAxMCk7XG4gICAgY3R4LmZpbGxUZXh0KCcwIFx1MDNCQ3MnLCBwbG90WCAtIDYsIG1pZFkpO1xuICAgIGN0eC5maWxsVGV4dCgnTEFURScsIHBsb3RYIC0gNiwgcGxvdFkgKyBwbG90SCAtIDEwKTtcblxuICAgIC8vIDMuIERyYXcgQ2xlYW4gR29sZGVuIFRpbWluZyBSZXNpZHVhbCBTaW5lIFdhdmUgKHRoZSBwbGFuZXQncyBwdWxsLWFuZC1wdXNoIHNpZ25hdHVyZSlcbiAgICBjb25zdCBzYW1wbGVDb3VudCA9IDEyMDtcbiAgICBjb25zdCBkcmlmdFB4ID0gc2ltLmJhc2VsaW5lRHJpZnQgKiBhbXBQeCAqIDAuOTtcblxuICAgIC8vIEZhaW50IGdob3N0IGlkZWFsIHdhdmUgYXQgMCBkcmlmdCB3aGVuIHJlY2FsaWJyYXRpb24gaXMgbmVlZGVkXG4gICAgaWYgKE1hdGguYWJzKHNpbS5iYXNlbGluZURyaWZ0KSA+IDAuMTgpIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgwLCAyNDAsIDI1NSwgMC4yMiknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNF0pO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc2FtcGxlQ291bnQ7IGkrKykge1xuICAgICAgICBjb25zdCB0ID0gaSAvIHNhbXBsZUNvdW50O1xuICAgICAgICBjb25zdCB3eCA9IHBsb3RYICsgdCAqIHBsb3RXO1xuICAgICAgICBjb25zdCB3eSA9IG1pZFkgLSBzaW0uc2FtcGxlUmVzaWR1YWwodCkgKiBhbXBQeDtcbiAgICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8od3gsIHd5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHd4LCB3eSk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIEFjdHVhbCBvYnNlcnZlZCB3YXZlIChhbWJlci1nb2xkIHdoZW4gY2xlYW4sIGJsZW5kcyB0b3dhcmQgbWFnZW50YSBqaXR0ZXIgd2hlbiBub2lzeSlcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzYW1wbGVDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gaSAvIHNhbXBsZUNvdW50O1xuICAgICAgY29uc3Qgd3ggPSBwbG90WCArIHQgKiBwbG90VztcbiAgICAgIGNvbnN0IGJhc2UgPSBzaW0uc2FtcGxlUmVzaWR1YWwodCk7XG4gICAgICBjb25zdCBzdGF0aWNKaXR0ZXIgPVxuICAgICAgICAoTWF0aC5zaW4odCAqIDY4ICsgc2ltLmVsYXBzZWQgKiAyOSkgKiAwLjU1ICtcbiAgICAgICAgICBNYXRoLmNvcyh0ICogMTQzIC0gc2ltLmVsYXBzZWQgKiA0MSkgKiAwLjQ1KSAqXG4gICAgICAgIHNpbS5ub2lzZUxldmVsICpcbiAgICAgICAgMC41ODtcbiAgICAgIGNvbnN0IHd5ID0gTWF0aC5tYXgoXG4gICAgICAgIHBsb3RZICsgNCxcbiAgICAgICAgTWF0aC5taW4ocGxvdFkgKyBwbG90SCAtIDQsIG1pZFkgLSBiYXNlICogYW1wUHggKyBkcmlmdFB4ICsgc3RhdGljSml0dGVyICogYW1wUHgpXG4gICAgICApO1xuICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8od3gsIHd5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh3eCwgd3kpO1xuICAgIH1cblxuICAgIGNvbnN0IHdhdmVDb2xvciA9XG4gICAgICBzaW0uc2lnbmFsQ2xhcml0eSA+PSA3MlxuICAgICAgICA/ICcjMDBFNjhBJ1xuICAgICAgICA6IHNpbS5ub2lzZUxldmVsID4gMC40OFxuICAgICAgICAgID8gJyNGRjMzNjYnXG4gICAgICAgICAgOiAnI0ZGQjgwMCc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gd2F2ZUNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjY7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gd2F2ZUNvbG9yO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gc2ltLnNpZ25hbENsYXJpdHkgPj0gNzIgPyAxMiA6IDc7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyA0LiBEcmF3IEVsZWN0cmljLUN5YW4gUHVsc2FyIFJhZGlvIEFycml2YWwgVGlja3MgbWFyY2hpbmcgYWNyb3NzIHRoZSBzY29wZVxuICAgIGZvciAoY29uc3QgdGljayBvZiBzaW0udGlja3MpIHtcbiAgICAgIGlmICh0aWNrLnhOb3JtIDwgMCB8fCB0aWNrLnhOb3JtID4gMSkgY29udGludWU7XG4gICAgICBjb25zdCB0eCA9IHBsb3RYICsgdGljay54Tm9ybSAqIHBsb3RXO1xuICAgICAgY29uc3QgdHkgPSBNYXRoLm1heChcbiAgICAgICAgcGxvdFkgKyA2LFxuICAgICAgICBNYXRoLm1pbihwbG90WSArIHBsb3RIIC0gNiwgbWlkWSAtIHRpY2sucmVzaWR1YWwgKiBhbXBQeClcbiAgICAgICk7XG5cbiAgICAgIC8vIFZlcnRpY2FsIHNwaWtlIGZyb20gMCBsaW5lIHRvIGFycml2YWwgcmVzaWR1YWxcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHRpY2subm9pc3lcbiAgICAgICAgPyBgcmdiYSgyNTUsIDUxLCAxMDIsICR7MC40ICsgdGljay5pbnRlbnNpdHkgKiAwLjV9KWBcbiAgICAgICAgOiBgcmdiYSgwLCAyNDAsIDI1NSwgJHswLjM1ICsgdGljay5pbnRlbnNpdHkgKiAwLjY1fSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8odHgsIG1pZFkpO1xuICAgICAgY3R4LmxpbmVUbyh0eCwgdHkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBCcmlnaHQgYXJyaXZhbCBkb3RcbiAgICAgIGN0eC5maWxsU3R5bGUgPSB0aWNrLm5vaXN5ID8gJyNGRjMzNjYnIDogJyMwMEYwRkYnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyh0eCwgdHksIDMuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyBSZWNhbGlicmF0aW9uIGN5YW4gc3dlZXAgZmxhc2hcbiAgICBpZiAoc2ltLnJlY2FsRmxhc2ggPiAwLjAyKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMCwgMjQwLCAyNTUsICR7c2ltLnJlY2FsRmxhc2ggKiAwLjIyfSlgO1xuICAgICAgY3R4LmZpbGxSZWN0KHBsb3RYLCBwbG90WSwgcGxvdFcsIHBsb3RIKTtcbiAgICAgIGNvbnN0IHNjYW5YID0gcGxvdFggKyAoMSAtIHNpbS5yZWNhbEZsYXNoKSAqIHBsb3RXO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMCwgMjQwLCAyNTUsICR7c2ltLnJlY2FsRmxhc2ggKiAwLjl9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oc2NhblgsIHBsb3RZKTtcbiAgICAgIGN0eC5saW5lVG8oc2NhblgsIHBsb3RZICsgcGxvdEgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIExvY2sgY29uZmlybWF0aW9uIGZsYXNoXG4gICAgaWYgKHNpbS5sb2NrRmxhc2ggPiAwLjAyKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMCwgMjMwLCAxMzgsICR7c2ltLmxvY2tGbGFzaCAqIDAuMjV9KWA7XG4gICAgICBjdHguZmlsbFJlY3QocGxvdFgsIHBsb3RZLCBwbG90VywgcGxvdEgpO1xuICAgIH1cblxuICAgIC8vIERyaWZ0IHdhcm5pbmcgYmFkZ2UgaW5zaWRlIHBsb3QgaWYgZHJpZnRpbmcgc3Ryb25nbHlcbiAgICBpZiAoTWF0aC5hYnMoc2ltLmJhc2VsaW5lRHJpZnQpID4gMC4yNCAmJiBzaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjb25zdCB3YXJuVGV4dCA9ICdcdTI2QTAgV0FWRSBEUklGVCBERVRFQ1RFRCBcdTIwMTQgUkVDQUxJQlJBVEUnO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICBjb25zdCB0dyA9IGN0eC5tZWFzdXJlVGV4dCh3YXJuVGV4dCkud2lkdGggKyAxODtcbiAgICAgIGNvbnN0IGJ4ID0gcGxvdFggKyBwbG90VyAqIDAuNSAtIHR3ICogMC41O1xuICAgICAgY29uc3QgYnkgPSBwbG90WSArIDg7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCA1MSwgMTAyLCAwLjIyKSc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI0ZGMzM2Nic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LnJvdW5kUmVjdChieCwgYnksIHR3LCAyNCwgNik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjRkZEMURDJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dCh3YXJuVGV4dCwgcGxvdFggKyBwbG90VyAqIDAuNSwgYnkgKyAxMik7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIEJvdHRvbSBYLWF4aXMgbGVnZW5kXG4gICAgY3R4LmZvbnQgPSAnNDAwIDEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjOEJBOEM3JztcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnYm90dG9tJztcbiAgICBjdHguZmlsbFRleHQoJ0NZQU4gVElDS1M6IFJBRElPIEZMQVNIRVMnLCBwbG90WCwgcmVjdC55ICsgcmVjdC5oIC0gNik7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRkZCODAwJztcbiAgICBjdHguZmlsbFRleHQoJ0dPTEQgV0FWRTogUExBTkVUIEdSQVZJVFkgUFVMTCcsIHBsb3RYICsgcGxvdFcsIHJlY3QueSArIHJlY3QuaCAtIDYpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgUExBTkVUUyB9IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgdHlwZSB7XG4gIEFycml2YWxUaWNrLFxuICBDb25jZXB0SWQsXG4gIFBsYW5ldElkLFxuICBQbGFuZXRTcGVjLFxuICBTYXZlZFByb2dyZXNzLFxuICBTY3JlZW5TdGF0ZSxcbiAgU2ltU25hcHNob3QsXG4gIFR1dG9yaWFsU3RlcElkLFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlZFByb2dyZXNzID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBiZXN0U2NvcmU6IDAsXG4gIHVubG9ja2VkTG9nczogWydwdWxzYXJfYmFzZSddLFxuICBjb21wbGV0ZWRSdW5zOiAwLFxufTtcblxuZXhwb3J0IGludGVyZmFjZSBTaW1FdmVudHMge1xuICB0aWNrOiBbcmVzaWR1YWw6IG51bWJlcl07XG4gIHN0YXRpY1N1cmdlOiBbXTtcbiAgcmVjYWxpYnJhdGVkOiBbXTtcbiAgcGxhbmV0RGlzY292ZXJlZDogW3BsYW5ldDogUGxhbmV0U3BlY107XG4gIGxvY2tGYWlsZWQ6IFtyZWFzb246IHN0cmluZ107XG4gIGNvbmNlcHRPcGVuZWQ6IFtpZDogQ29uY2VwdElkXTtcbiAgdHV0b3JpYWxDaGFuZ2VkOiBbc3RlcDogVHV0b3JpYWxTdGVwSWRdO1xuICBzdGF0ZUNoYW5nZWQ6IFtzbmFwOiBTaW1TbmFwc2hvdF07XG4gIHZpY3Rvcnk6IFtdO1xufVxuXG5leHBvcnQgY2xhc3MgUHVsc2FyU2ltdWxhdGlvbiBleHRlbmRzIEV2ZW50RW1pdHRlcjxTaW1FdmVudHM+IHtcbiAgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHNjb3JlID0gMDtcbiAgYmVzdFNjb3JlID0gMDtcbiAgY29tcGxldGVkUnVucyA9IDA7XG4gIHN0YWdlSW5kZXggPSAwO1xuICBkaXNjb3ZlcmVkOiBQbGFuZXRJZFtdID0gW107XG4gIHVubG9ja2VkTG9nczogU2V0PHN0cmluZz4gPSBuZXcgU2V0KFsncHVsc2FyX2Jhc2UnXSk7XG4gIHVucmVhZExvZ3MgPSAwO1xuXG4gIC8vIFRpbWluZyAmIGFuaW1hdGlvbiBzdGF0ZVxuICBlbGFwc2VkID0gMDtcbiAgcHVsc2FyQW5nbGUgPSAwO1xuICBiZWFtRmxhc2ggPSAwO1xuICByZWNhbEZsYXNoID0gMDtcbiAgbG9ja0ZsYXNoID0gMDtcbiAgcGxhbmV0QW5nbGVzOiBSZWNvcmQ8UGxhbmV0SWQsIG51bWJlcj4gPSB7XG4gICAgZHJhdWdyOiAwLjQsXG4gICAgcG9sdGVyZ2Vpc3Q6IDIuMSxcbiAgICBwaG9iZXRvcjogNC4zLFxuICB9O1xuXG4gIC8vIE9zY2lsbG9zY29wZSAmIHNpZ25hbCBjb250cm9sc1xuICBmaWx0ZXJWYWx1ZSA9IDcyOyAvLyBTdGFydCBvZmYtdGFyZ2V0IGluIFN0YWdlIDEgKHRhcmdldCBpcyA0Mikgc28gcGxheWVyIHR1bmVzIGl0XG4gIHRhcmdldEZyZXEgPSBQTEFORVRTWzBdLnRhcmdldEZyZXE7XG4gIG5vaXNlTGV2ZWwgPSAwLjM1O1xuICBzdGF0aWNTdXJnZSA9IDA7XG4gIGJhc2VsaW5lRHJpZnQgPSAwO1xuICBzaWduYWxDbGFyaXR5ID0gMDtcbiAgcmVjYWxDb29sZG93biA9IDA7XG4gIHN0YWJpbGl6ZVNoaWVsZCA9IDA7XG5cbiAgLy8gVGlja3Mgc2Nyb2xsaW5nIGFjcm9zcyB0aGUgb3NjaWxsb3Njb3BlXG4gIHRpY2tzOiBBcnJpdmFsVGlja1tdID0gW107XG4gIHByaXZhdGUgdGlja1RpbWVyID0gMDtcbiAgcHJpdmF0ZSBzdXJnZVRpbWVyID0gNS41O1xuXG4gIC8vIE9uYm9hcmRpbmcgJiBlZHVjYXRpb25hbCBwb3B1cHNcbiAgdHV0b3JpYWxTdGVwOiBUdXRvcmlhbFN0ZXBJZCA9ICdyZWFkX3RpY2tzJztcbiAgYWN0aXZlQ29uY2VwdDogQ29uY2VwdElkIHwgbnVsbCA9IG51bGw7XG4gIHBlbmRpbmdEaXNjb3Zlcnk6IFBsYW5ldElkIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2hvd25Db25jZXB0czogU2V0PENvbmNlcHRJZD4gPSBuZXcgU2V0KCk7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLnNlZWRJbml0aWFsVGlja3MoKTtcbiAgICB0aGlzLnJlY29tcHV0ZUNsYXJpdHkoKTtcbiAgfVxuXG4gIGFzeW5jIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlZFByb2dyZXNzPigncHVsc2FyX3NhdmVfdjEnLCBERUZBVUxUX1NBVkUpO1xuICAgIGlmIChyYXcgJiYgdHlwZW9mIHJhdyA9PT0gJ29iamVjdCcpIHtcbiAgICAgIHRoaXMuYmVzdFNjb3JlID0gTnVtYmVyLmlzRmluaXRlKHJhdy5iZXN0U2NvcmUpID8gcmF3LmJlc3RTY29yZSA6IDA7XG4gICAgICB0aGlzLmNvbXBsZXRlZFJ1bnMgPSBOdW1iZXIuaXNGaW5pdGUocmF3LmNvbXBsZXRlZFJ1bnMpID8gcmF3LmNvbXBsZXRlZFJ1bnMgOiAwO1xuICAgICAgaWYgKEFycmF5LmlzQXJyYXkocmF3LnVubG9ja2VkTG9ncykpIHtcbiAgICAgICAgZm9yIChjb25zdCBpZCBvZiByYXcudW5sb2NrZWRMb2dzKSB7XG4gICAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3N0cmluZycpIHRoaXMudW5sb2NrZWRMb2dzLmFkZChpZCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAgICgpID0+ICh7XG4gICAgICAgIHB1bHNhcl9zYXZlX3YxOiB0aGlzLmJ1aWxkU2F2ZVBheWxvYWQoKSxcbiAgICAgIH0pLFxuICAgICAgeyBpbnRlcnZhbE1zOiAxMjAwMCB9XG4gICAgKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFNhdmVQYXlsb2FkKCk6IFNhdmVkUHJvZ3Jlc3Mge1xuICAgIHJldHVybiB7XG4gICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgYmVzdFNjb3JlOiBNYXRoLm1heCh0aGlzLmJlc3RTY29yZSwgdGhpcy5zY29yZSksXG4gICAgICB1bmxvY2tlZExvZ3M6IEFycmF5LmZyb20odGhpcy51bmxvY2tlZExvZ3MpLFxuICAgICAgY29tcGxldGVkUnVuczogdGhpcy5jb21wbGV0ZWRSdW5zLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3RQcm9ncmVzcygpOiB2b2lkIHtcbiAgICB2b2lkIHNhdmVTdGF0ZSgncHVsc2FyX3NhdmVfdjEnLCB0aGlzLmJ1aWxkU2F2ZVBheWxvYWQoKSk7XG4gIH1cblxuICBnZXQgY3VycmVudFBsYW5ldCgpOiBQbGFuZXRTcGVjIHtcbiAgICByZXR1cm4gUExBTkVUU1tNYXRoLm1pbih0aGlzLnN0YWdlSW5kZXgsIFBMQU5FVFMubGVuZ3RoIC0gMSldO1xuICB9XG5cbiAgZ2V0IGlzTW9kYWxPcGVuKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmFjdGl2ZUNvbmNlcHQgIT09IG51bGwgfHwgdGhpcy5wZW5kaW5nRGlzY292ZXJ5ICE9PSBudWxsO1xuICB9XG5cbiAgc3RhcnROZXdHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RhZ2VJbmRleCA9IDA7XG4gICAgdGhpcy5kaXNjb3ZlcmVkID0gW107XG4gICAgdGhpcy5wZW5kaW5nRGlzY292ZXJ5ID0gbnVsbDtcbiAgICB0aGlzLmFjdGl2ZUNvbmNlcHQgPSBudWxsO1xuICAgIHRoaXMuc2hvd25Db25jZXB0cy5jbGVhcigpO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gJ3JlYWRfdGlja3MnO1xuICAgIHRoaXMuc2V0dXBTdGFnZSgwLCB0cnVlKTtcbiAgICB0aGlzLmVtaXQoJ3R1dG9yaWFsQ2hhbmdlZCcsIHRoaXMudHV0b3JpYWxTdGVwKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cFN0YWdlKGluZGV4OiBudW1iZXIsIGlzVHV0b3JpYWxTdGFydCA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5zdGFnZUluZGV4ID0gaW5kZXg7XG4gICAgY29uc3QgcGxhbmV0ID0gdGhpcy5jdXJyZW50UGxhbmV0O1xuICAgIHRoaXMudGFyZ2V0RnJlcSA9IHBsYW5ldC50YXJnZXRGcmVxO1xuICAgIC8vIFBsYWNlIGZpbHRlciBhd2F5IGZyb20gdGFyZ2V0IHNvIHBsYXllciBhY3RpdmVseSB0dW5lc1xuICAgIHRoaXMuZmlsdGVyVmFsdWUgPSBwbGFuZXQudGFyZ2V0RnJlcSA+IDUwID8gMjIgOiA3NjtcbiAgICB0aGlzLnN0YXRpY1N1cmdlID0gaXNUdXRvcmlhbFN0YXJ0ID8gMC4xOCA6IDAuMjQ7XG4gICAgdGhpcy5iYXNlbGluZURyaWZ0ID0gMDtcbiAgICB0aGlzLnJlY2FsQ29vbGRvd24gPSAwO1xuICAgIHRoaXMuc3RhYmlsaXplU2hpZWxkID0gaXNUdXRvcmlhbFN0YXJ0ID8gMCA6IDEuNTtcbiAgICB0aGlzLnN1cmdlVGltZXIgPSBpc1R1dG9yaWFsU3RhcnQgPyA4IDogNC4yO1xuICAgIHRoaXMucmVjb21wdXRlQ2xhcml0eSgpO1xuICB9XG5cbiAgc2V0RmlsdGVyVmFsdWUodmFsOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKHZhbCkpKTtcbiAgICBpZiAoY2xhbXBlZCA9PT0gdGhpcy5maWx0ZXJWYWx1ZSkgcmV0dXJuO1xuICAgIHRoaXMuZmlsdGVyVmFsdWUgPSBjbGFtcGVkO1xuICAgIHRoaXMucmVjb21wdXRlQ2xhcml0eSgpO1xuXG4gICAgLy8gQWR2YW5jZSB0dXRvcmlhbCBzdGVwIDIgb25jZSBwbGF5ZXIgdHVuZXMgY2xvc2UgdG8gdGFyZ2V0XG4gICAgaWYgKFxuICAgICAgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJlxuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPT09ICd0dW5lX2ZpbHRlcicgJiZcbiAgICAgIE1hdGguYWJzKHRoaXMuZmlsdGVyVmFsdWUgLSB0aGlzLnRhcmdldEZyZXEpIDw9IDhcbiAgICApIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gJ3JlY2FsaWJyYXRlJztcbiAgICAgIC8vIEludHJvZHVjZSBhIGNsZWFyIHZpc2libGUgYmFzZWxpbmUgZHJpZnQgJiBzdGF0aWMgYnVyc3Qgc28gUmVjYWxpYnJhdGUgZmVlbHMgcHVycG9zZWZ1bFxuICAgICAgdGhpcy5iYXNlbGluZURyaWZ0ID0gMC41NjtcbiAgICAgIHRoaXMuc3RhdGljU3VyZ2UgPSAwLjYyO1xuICAgICAgdGhpcy5yZWNvbXB1dGVDbGFyaXR5KCk7XG4gICAgICB0aGlzLmVtaXQoJ3N0YXRpY1N1cmdlJyk7XG4gICAgICB0aGlzLmVtaXQoJ3R1dG9yaWFsQ2hhbmdlZCcsIHRoaXMudHV0b3JpYWxTdGVwKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIG51ZGdlRmlsdGVyKGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNldEZpbHRlclZhbHVlKHRoaXMuZmlsdGVyVmFsdWUgKyBkZWx0YSk7XG4gIH1cblxuICBhZHZhbmNlVHV0b3JpYWxGcm9tUmVhZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09ICdyZWFkX3RpY2tzJykge1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAndHVuZV9maWx0ZXInO1xuICAgICAgdGhpcy5zdGF0aWNTdXJnZSA9IDAuMjU7XG4gICAgICB0aGlzLmVtaXQoJ3R1dG9yaWFsQ2hhbmdlZCcsIHRoaXMudHV0b3JpYWxTdGVwKTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgc2tpcFR1dG9yaWFsKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCAhPT0gJ2RvbmUnKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9ICdkb25lJztcbiAgICAgIHRoaXMuYmFzZWxpbmVEcmlmdCA9IDA7XG4gICAgICB0aGlzLnN0YXRpY1N1cmdlID0gMC4xMjtcbiAgICAgIHRoaXMucmVjb21wdXRlQ2xhcml0eSgpO1xuICAgICAgdGhpcy5lbWl0KCd0dXRvcmlhbENoYW5nZWQnLCAnZG9uZScpO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9XG4gIH1cblxuICByZWNhbGlicmF0ZSgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzTW9kYWxPcGVuKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMucmVjYWxDb29sZG93biA+IDApIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuYmFzZWxpbmVEcmlmdCA9IDA7XG4gICAgdGhpcy5zdGF0aWNTdXJnZSA9IDA7XG4gICAgdGhpcy5yZWNhbEZsYXNoID0gMS4wO1xuICAgIHRoaXMuc3RhYmlsaXplU2hpZWxkID0gNC41O1xuICAgIHRoaXMucmVjYWxDb29sZG93biA9IDIuNDtcbiAgICB0aGlzLnJlY29tcHV0ZUNsYXJpdHkoKTtcbiAgICB0aGlzLmVtaXQoJ3JlY2FsaWJyYXRlZCcpO1xuXG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAncmVjYWxpYnJhdGUnKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9ICdsb2NrX3NpZ25hbCc7XG4gICAgICB0aGlzLmVtaXQoJ3R1dG9yaWFsQ2hhbmdlZCcsIHRoaXMudHV0b3JpYWxTdGVwKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHRyeUxvY2tTaWduYWwoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5pc01vZGFsT3BlbikgcmV0dXJuIGZhbHNlO1xuXG4gICAgaWYgKHRoaXMuc2lnbmFsQ2xhcml0eSA8IDcyKSB7XG4gICAgICBjb25zdCBmcmVxRGlmZiA9IE1hdGguYWJzKHRoaXMuZmlsdGVyVmFsdWUgLSB0aGlzLnRhcmdldEZyZXEpO1xuICAgICAgbGV0IG1zZyA9ICdTaWduYWwgY2xhcml0eSBtdXN0IHJlYWNoIDcyJSB0byBjb25maXJtIHBsYW5ldCEnO1xuICAgICAgaWYgKE1hdGguYWJzKHRoaXMuYmFzZWxpbmVEcmlmdCkgPiAwLjI0KSB7XG4gICAgICAgIG1zZyA9ICdXYXZlIGlzIGRyaWZ0aW5nIG9mZi1jZW50ZXIgXHUyMDE0IHRhcCBSZWNhbGlicmF0ZSBmaXJzdCEnO1xuICAgICAgfSBlbHNlIGlmIChmcmVxRGlmZiA+IDEwKSB7XG4gICAgICAgIG1zZyA9IGBUdW5lIE5vaXNlIEZpbHRlciBjbG9zZXIgdG8gJHtNYXRoLnJvdW5kKHRoaXMudGFyZ2V0RnJlcSAqIDEwKX0gTUh6IWA7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc3RhdGljU3VyZ2UgPiAwLjM1KSB7XG4gICAgICAgIG1zZyA9ICdIZWF2eSBjb3NtaWMgc3RhdGljISBUYXAgUmVjYWxpYnJhdGUgdG8gY2xlYXIgaW50ZXJmZXJlbmNlLic7XG4gICAgICB9XG4gICAgICB0aGlzLmVtaXQoJ2xvY2tGYWlsZWQnLCBtc2cpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIGNvbnN0IHBsYW5ldCA9IHRoaXMuY3VycmVudFBsYW5ldDtcbiAgICBpZiAoIXRoaXMuZGlzY292ZXJlZC5pbmNsdWRlcyhwbGFuZXQuaWQpKSB7XG4gICAgICB0aGlzLmRpc2NvdmVyZWQucHVzaChwbGFuZXQuaWQpO1xuICAgIH1cbiAgICBjb25zdCBib251cyA9IE1hdGgucm91bmQoMzUwICsgdGhpcy5zaWduYWxDbGFyaXR5ICogNCk7XG4gICAgdGhpcy5zY29yZSArPSBib251cztcbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuYmVzdFNjb3JlKSB7XG4gICAgICB0aGlzLmJlc3RTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgfVxuICAgIGlmICghdGhpcy51bmxvY2tlZExvZ3MuaGFzKHBsYW5ldC5pZCkpIHtcbiAgICAgIHRoaXMudW5sb2NrZWRMb2dzLmFkZChwbGFuZXQuaWQpO1xuICAgICAgdGhpcy51bnJlYWRMb2dzICs9IDE7XG4gICAgfVxuXG4gICAgdGhpcy5sb2NrRmxhc2ggPSAxLjA7XG4gICAgdGhpcy5wZW5kaW5nRGlzY292ZXJ5ID0gcGxhbmV0LmlkO1xuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCAhPT0gJ2RvbmUnKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9ICdkb25lJztcbiAgICAgIHRoaXMuZW1pdCgndHV0b3JpYWxDaGFuZ2VkJywgJ2RvbmUnKTtcbiAgICB9XG5cbiAgICB0aGlzLnBlcnNpc3RQcm9ncmVzcygpO1xuICAgIHRoaXMuZW1pdCgncGxhbmV0RGlzY292ZXJlZCcsIHBsYW5ldCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIGNvbnRpbnVlQWZ0ZXJEaXNjb3ZlcnkoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnBlbmRpbmdEaXNjb3ZlcnkpIHJldHVybjtcbiAgICB0aGlzLnBlbmRpbmdEaXNjb3ZlcnkgPSBudWxsO1xuXG4gICAgaWYgKHRoaXMuc3RhZ2VJbmRleCArIDEgPCBQTEFORVRTLmxlbmd0aCkge1xuICAgICAgY29uc3QgbmV4dFN0YWdlID0gdGhpcy5zdGFnZUluZGV4ICsgMTtcbiAgICAgIHRoaXMuc2V0dXBTdGFnZShuZXh0U3RhZ2UsIGZhbHNlKTtcblxuICAgICAgLy8gVHJpZ2dlciBlZHVjYXRpb25hbCBjb25jZXB0IHBvcC11cHMgYXQgbmF0dXJhbCBzdGFnZSBtaWxlc3RvbmVzXG4gICAgICBpZiAobmV4dFN0YWdlID09PSAxICYmICF0aGlzLnNob3duQ29uY2VwdHMuaGFzKCd6b21iaWVfd29ybGRzJykpIHtcbiAgICAgICAgdGhpcy5vcGVuQ29uY2VwdCgnem9tYmllX3dvcmxkcycpO1xuICAgICAgfSBlbHNlIGlmIChuZXh0U3RhZ2UgPT09IDIgJiYgIXRoaXMuc2hvd25Db25jZXB0cy5oYXMoJ3RpbWluZ19yZXNpZHVhbCcpKSB7XG4gICAgICAgIHRoaXMub3BlbkNvbmNlcHQoJ3RpbWluZ19yZXNpZHVhbCcpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLmNvbXBsZXRlZFJ1bnMgKz0gMTtcbiAgICAgIHRoaXMuYmVzdFNjb3JlID0gTWF0aC5tYXgodGhpcy5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgICAgdGhpcy5wZXJzaXN0UHJvZ3Jlc3MoKTtcbiAgICAgIHRoaXMuZW1pdCgndmljdG9yeScpO1xuICAgIH1cbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgb3BlbkNvbmNlcHQoaWQ6IENvbmNlcHRJZCk6IHZvaWQge1xuICAgIHRoaXMuc2hvd25Db25jZXB0cy5hZGQoaWQpO1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdCA9IGlkO1xuICAgIHRoaXMuZW1pdCgnY29uY2VwdE9wZW5lZCcsIGlkKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgZGlzbWlzc0NvbmNlcHQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYWN0aXZlQ29uY2VwdCkge1xuICAgICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gbnVsbDtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgbWFya0xvZ3NSZWFkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnVucmVhZExvZ3MgPiAwKSB7XG4gICAgICB0aGlzLnVucmVhZExvZ3MgPSAwO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9XG4gIH1cblxuICBwYXVzZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gIH1cblxuICByZXN1bWUoKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgc2VlZEluaXRpYWxUaWNrcygpOiB2b2lkIHtcbiAgICB0aGlzLnRpY2tzID0gW107XG4gICAgY29uc3QgY291bnQgPSAxODtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IHhOb3JtID0gaSAvIGNvdW50O1xuICAgICAgdGhpcy50aWNrcy5wdXNoKHtcbiAgICAgICAgeE5vcm0sXG4gICAgICAgIHJlc2lkdWFsOiBNYXRoLnNpbih4Tm9ybSAqIE1hdGguUEkgKiAyICogUExBTkVUU1swXS53YXZlRnJlcSkgKiBQTEFORVRTWzBdLndhdmVBbXAsXG4gICAgICAgIGludGVuc2l0eTogMC43LFxuICAgICAgICBub2lzeTogZmFsc2UsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBzYW1wbGVSZXNpZHVhbCh4Tm9ybTogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBjb25zdCBwID0gdGhpcy5jdXJyZW50UGxhbmV0O1xuICAgIGNvbnN0IHBoYXNlID0gKHhOb3JtICogcC53YXZlRnJlcSAtIHRoaXMuZWxhcHNlZCAqIDAuNDIpICogTWF0aC5QSSAqIDI7XG4gICAgcmV0dXJuIE1hdGguc2luKHBoYXNlKSAqIHAud2F2ZUFtcDtcbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlQ2xhcml0eSgpOiB2b2lkIHtcbiAgICBjb25zdCBmcmVxRXJyID0gTWF0aC5hYnModGhpcy5maWx0ZXJWYWx1ZSAtIHRoaXMudGFyZ2V0RnJlcSk7XG4gICAgY29uc3QgZmlsdGVyU2NvcmUgPSBNYXRoLm1heCgwLCAxIC0gTWF0aC5tYXgoMCwgZnJlcUVyciAtIDQpIC8gMzYpO1xuICAgIGNvbnN0IGRyaWZ0UGVuYWx0eSA9IE1hdGgubWluKDAuNjUsIE1hdGguYWJzKHRoaXMuYmFzZWxpbmVEcmlmdCkgKiAwLjk1KTtcbiAgICBjb25zdCBzdXJnZVBlbmFsdHkgPSBNYXRoLm1pbigwLjU1LCB0aGlzLnN0YXRpY1N1cmdlICogMC42NSk7XG5cbiAgICB0aGlzLm5vaXNlTGV2ZWwgPSBNYXRoLm1heChcbiAgICAgIDAuMDQsXG4gICAgICBNYXRoLm1pbigxLCAoMSAtIGZpbHRlclNjb3JlKSAqIDAuNjUgKyB0aGlzLnN0YXRpY1N1cmdlICogMC41NSlcbiAgICApO1xuXG4gICAgY29uc3QgcmF3Q2xhcml0eSA9IGZpbHRlclNjb3JlICogKDEgLSBkcmlmdFBlbmFsdHkpICogKDEgLSBzdXJnZVBlbmFsdHkgKiAwLjcpO1xuICAgIHRoaXMuc2lnbmFsQ2xhcml0eSA9IE1hdGgucm91bmQoTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCByYXdDbGFyaXR5ICogMTAwKSkpO1xuICB9XG5cbiAgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3Qgc2FmZUR0ID0gTWF0aC5taW4oZHQsIDAuMSk7XG4gICAgdGhpcy5lbGFwc2VkICs9IHNhZmVEdDtcblxuICAgIC8vIFNwaW4gcHVsc2FyICYgb3JiaXQgcGxhbmV0cyBzbW9vdGhseSBldmVuIG9uIHRpdGxlIHNjcmVlblxuICAgIHRoaXMucHVsc2FyQW5nbGUgPSAodGhpcy5wdWxzYXJBbmdsZSArIHNhZmVEdCAqIDQuOCkgJSAoTWF0aC5QSSAqIDIpO1xuICAgIGZvciAoY29uc3QgcCBvZiBQTEFORVRTKSB7XG4gICAgICB0aGlzLnBsYW5ldEFuZ2xlc1twLmlkXSA9ICh0aGlzLnBsYW5ldEFuZ2xlc1twLmlkXSArIHNhZmVEdCAqIHAub3JiaXRTcGVlZCkgJSAoTWF0aC5QSSAqIDIpO1xuICAgIH1cblxuICAgIHRoaXMuYmVhbUZsYXNoID0gTWF0aC5tYXgoMCwgdGhpcy5iZWFtRmxhc2ggLSBzYWZlRHQgKiAzLjgpO1xuICAgIHRoaXMucmVjYWxGbGFzaCA9IE1hdGgubWF4KDAsIHRoaXMucmVjYWxGbGFzaCAtIHNhZmVEdCAqIDIuMik7XG4gICAgdGhpcy5sb2NrRmxhc2ggPSBNYXRoLm1heCgwLCB0aGlzLmxvY2tGbGFzaCAtIHNhZmVEdCAqIDEuNik7XG5cbiAgICAvLyBTY3JvbGwgYXJyaXZhbCB0aWNrcyBhY3Jvc3Mgb3NjaWxsb3Njb3BlXG4gICAgY29uc3QgdGlja1Njcm9sbFNwZWVkID0gMC4yMjtcbiAgICBmb3IgKGNvbnN0IHRpY2sgb2YgdGhpcy50aWNrcykge1xuICAgICAgdGljay54Tm9ybSAtPSBzYWZlRHQgKiB0aWNrU2Nyb2xsU3BlZWQ7XG4gICAgICB0aWNrLmludGVuc2l0eSA9IE1hdGgubWF4KDAuMjUsIHRpY2suaW50ZW5zaXR5IC0gc2FmZUR0ICogMC4zNSk7XG4gICAgfVxuICAgIHRoaXMudGlja3MgPSB0aGlzLnRpY2tzLmZpbHRlcigodCkgPT4gdC54Tm9ybSA+PSAtMC4wNCk7XG5cbiAgICAvLyBFbWl0IGEgbmV3IHB1bHNhciByYWRpbyBhcnJpdmFsIHRpY2sgZXZlcnkgfjAuMzRzXG4gICAgdGhpcy50aWNrVGltZXIgKz0gc2FmZUR0O1xuICAgIGlmICh0aGlzLnRpY2tUaW1lciA+PSAwLjM0KSB7XG4gICAgICB0aGlzLnRpY2tUaW1lciAtPSAwLjM0O1xuICAgICAgdGhpcy5iZWFtRmxhc2ggPSAxLjA7XG4gICAgICBjb25zdCBiYXNlUmVzID0gdGhpcy5zYW1wbGVSZXNpZHVhbCgxLjApO1xuICAgICAgY29uc3Qgaml0dGVyID0gKE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDM3LjMpICogMC41ICsgTWF0aC5jb3ModGhpcy5lbGFwc2VkICogNzEuMSkgKiAwLjUpICogdGhpcy5ub2lzZUxldmVsICogMC40NTtcbiAgICAgIHRoaXMudGlja3MucHVzaCh7XG4gICAgICAgIHhOb3JtOiAxLjAsXG4gICAgICAgIHJlc2lkdWFsOiBNYXRoLm1heCgtMC45NSwgTWF0aC5taW4oMC45NSwgYmFzZVJlcyArIHRoaXMuYmFzZWxpbmVEcmlmdCArIGppdHRlcikpLFxuICAgICAgICBpbnRlbnNpdHk6IDEuMCxcbiAgICAgICAgbm9pc3k6IHRoaXMubm9pc2VMZXZlbCA+IDAuNDUsXG4gICAgICB9KTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLmlzTW9kYWxPcGVuKSB7XG4gICAgICAgIHRoaXMuZW1pdCgndGljaycsIGJhc2VSZXMpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEdhbWVwbGF5LW9ubHkgbm9pc2UgJiBkcmlmdCBzaW11bGF0aW9uXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuaXNNb2RhbE9wZW4pIHtcbiAgICAgIGNvbnN0IHBsYW5ldCA9IHRoaXMuY3VycmVudFBsYW5ldDtcblxuICAgICAgaWYgKHRoaXMucmVjYWxDb29sZG93biA+IDApIHtcbiAgICAgICAgdGhpcy5yZWNhbENvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5yZWNhbENvb2xkb3duIC0gc2FmZUR0KTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnN0YWJpbGl6ZVNoaWVsZCA+IDApIHtcbiAgICAgICAgdGhpcy5zdGFiaWxpemVTaGllbGQgPSBNYXRoLm1heCgwLCB0aGlzLnN0YWJpbGl6ZVNoaWVsZCAtIHNhZmVEdCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEdlbnRsZSB0YXJnZXQgZnJlcXVlbmN5IGRyaWZ0IGluIFN0YWdlcyAyICYgM1xuICAgICAgaWYgKHBsYW5ldC5mcmVxRHJpZnRBbXAgPiAwKSB7XG4gICAgICAgIHRoaXMudGFyZ2V0RnJlcSA9XG4gICAgICAgICAgcGxhbmV0LnRhcmdldEZyZXEgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiBwbGFuZXQuZnJlcURyaWZ0U3BlZWQpICogcGxhbmV0LmZyZXFEcmlmdEFtcDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMudGFyZ2V0RnJlcSA9IHBsYW5ldC50YXJnZXRGcmVxO1xuICAgICAgfVxuXG4gICAgICAvLyBIb2xkIHN0YXRpYyBjYWxtIGR1cmluZyB0dXRvcmlhbCBzdGVwcyAxLCAyLCBhbmQgNCBzbyBvbmJvYXJkaW5nIGlzIHByZWRpY3RhYmxlXG4gICAgICBjb25zdCB0dXRvcmlhbEhvbGQgPVxuICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9PT0gJ3JlYWRfdGlja3MnIHx8XG4gICAgICAgIHRoaXMudHV0b3JpYWxTdGVwID09PSAndHVuZV9maWx0ZXInIHx8XG4gICAgICAgIHRoaXMudHV0b3JpYWxTdGVwID09PSAnbG9ja19zaWduYWwnO1xuXG4gICAgICBpZiAoIXR1dG9yaWFsSG9sZCAmJiB0aGlzLnR1dG9yaWFsU3RlcCAhPT0gJ3JlY2FsaWJyYXRlJykge1xuICAgICAgICBpZiAodGhpcy5zdGFiaWxpemVTaGllbGQgPD0gMCkge1xuICAgICAgICAgIHRoaXMuc3VyZ2VUaW1lciAtPSBzYWZlRHQ7XG4gICAgICAgICAgaWYgKHRoaXMuc3VyZ2VUaW1lciA8PSAwKSB7XG4gICAgICAgICAgICB0aGlzLnN1cmdlVGltZXIgPSBNYXRoLm1heCg0LjUsIDguNSAtIHRoaXMuc3RhZ2VJbmRleCAqIDEuNCk7XG4gICAgICAgICAgICB0aGlzLnN0YXRpY1N1cmdlID0gTWF0aC5taW4oMC44MiwgdGhpcy5zdGF0aWNTdXJnZSArIDAuNDIgKyBwbGFuZXQuc3RhdGljUmF0ZSAqIDAuNSk7XG4gICAgICAgICAgICBjb25zdCBkcmlmdERpciA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDMuMSkgPj0gMCA/IDEgOiAtMTtcbiAgICAgICAgICAgIHRoaXMuYmFzZWxpbmVEcmlmdCA9IE1hdGgubWF4KFxuICAgICAgICAgICAgICAtMC42NSxcbiAgICAgICAgICAgICAgTWF0aC5taW4oMC42NSwgdGhpcy5iYXNlbGluZURyaWZ0ICsgZHJpZnREaXIgKiAoMC4zMiArIHBsYW5ldC5zdGF0aWNSYXRlICogMC40KSlcbiAgICAgICAgICAgICk7XG4gICAgICAgICAgICB0aGlzLmVtaXQoJ3N0YXRpY1N1cmdlJyk7XG4gICAgICAgICAgfVxuICAgICAgICAgIC8vIFNsb3cgbmF0dXJhbCBkZWNheSBvZiBzdGF0aWMgc3VyZ2VcbiAgICAgICAgICB0aGlzLnN0YXRpY1N1cmdlID0gTWF0aC5tYXgoMC4wOCwgdGhpcy5zdGF0aWNTdXJnZSAtIHNhZmVEdCAqIDAuMDQ1KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICB0aGlzLnJlY29tcHV0ZUNsYXJpdHkoKTtcbiAgICB9XG4gIH1cblxuICBnZXRTbmFwc2hvdCgpOiBTaW1TbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGJlc3RTY29yZTogdGhpcy5iZXN0U2NvcmUsXG4gICAgICBzdGFnZUluZGV4OiB0aGlzLnN0YWdlSW5kZXgsXG4gICAgICBkaXNjb3ZlcmVkOiBbLi4udGhpcy5kaXNjb3ZlcmVkXSxcbiAgICAgIGZpbHRlclZhbHVlOiB0aGlzLmZpbHRlclZhbHVlLFxuICAgICAgdGFyZ2V0RnJlcTogdGhpcy50YXJnZXRGcmVxLFxuICAgICAgbm9pc2VMZXZlbDogdGhpcy5ub2lzZUxldmVsLFxuICAgICAgc3RhdGljU3VyZ2U6IHRoaXMuc3RhdGljU3VyZ2UsXG4gICAgICBiYXNlbGluZURyaWZ0OiB0aGlzLmJhc2VsaW5lRHJpZnQsXG4gICAgICBzaWduYWxDbGFyaXR5OiB0aGlzLnNpZ25hbENsYXJpdHksXG4gICAgICByZWNhbENvb2xkb3duOiB0aGlzLnJlY2FsQ29vbGRvd24sXG4gICAgICB0dXRvcmlhbFN0ZXA6IHRoaXMudHV0b3JpYWxTdGVwLFxuICAgICAgYWN0aXZlQ29uY2VwdDogdGhpcy5hY3RpdmVDb25jZXB0LFxuICAgICAgcGVuZGluZ0Rpc2NvdmVyeTogdGhpcy5wZW5kaW5nRGlzY292ZXJ5LFxuICAgICAgdW5yZWFkTG9nczogdGhpcy51bnJlYWRMb2dzLFxuICAgICAgY2FuTG9jazogdGhpcy5zaWduYWxDbGFyaXR5ID49IDcyLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGVtaXRTdGF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUpIHtcbiAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSgpO1xuICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gbnVsbDtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDT05DRVBUUywgUExBTkVUUywgUFVMU0FSX0xPR19FTlRSWSwgVFVUT1JJQUxfU1RFUFMgfSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHR5cGUgeyBPYnNlcnZhdG9yeUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IE9ic2VydmF0b3J5UmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlcmVyJztcbmltcG9ydCB0eXBlIHsgUHVsc2FyU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7IENvbmNlcHRJZCwgUGxhbmV0U3BlYywgU2ltU25hcHNob3QsIFR1dG9yaWFsU3RlcElkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBPYnNlcnZhdG9yeVVJIHtcbiAgcHJpdmF0ZSBzaW06IFB1bHNhclNpbXVsYXRpb247XG4gIHByaXZhdGUgYXVkaW86IE9ic2VydmF0b3J5QXVkaW87XG4gIHByaXZhdGUgcmVuZGVyZXI6IE9ic2VydmF0b3J5UmVuZGVyZXI7XG5cbiAgcHJpdmF0ZSB0b3BCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9wLWJhcicpITtcbiAgcHJpdmF0ZSBjb250cm9sRGVjayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250cm9sLWRlY2snKSE7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBodWRTdGFnZVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdGFnZS10aXRsZScpITtcbiAgcHJpdmF0ZSBodWRTdGFnZVN1YiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RhZ2Utc3ViJykhO1xuICBwcml2YXRlIGh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgcHJpdmF0ZSBodWRQbGFuZXRQaWxscyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcGxhbmV0LXBpbGxzJykhO1xuICBwcml2YXRlIGJ0bkZpZWxkR3VpZGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWZpZWxkLWd1aWRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbG9nVW5yZWFkQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbG9nLXVucmVhZC1iYWRnZScpITtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBub2lzZUZpbHRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdub2lzZS1maWx0ZXInKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIGZpbHRlck1oeiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmaWx0ZXItbWh6JykhO1xuICBwcml2YXRlIGZpbHRlck1hdGNoVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZpbHRlci1tYXRjaC10YWcnKSE7XG4gIHByaXZhdGUgYnRuUmVjYWxpYnJhdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlY2FsaWJyYXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbG9jaycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGxvY2tCdG5TdWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbG9jay1idG4tc3ViJykhO1xuXG4gIHByaXZhdGUgdG9hc3RCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9hc3QtYmFubmVyJykhO1xuICBwcml2YXRlIHRvYXN0VGltZW91dDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gVHV0b3JpYWwgZWxlbWVudHNcbiAgcHJpdmF0ZSB0dXRvcmlhbEJveCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1ib3gnKSE7XG4gIHByaXZhdGUgdHV0QXJyb3cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LWFycm93JykhO1xuICBwcml2YXRlIHR1dFN0ZXBUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXN0ZXAtdGFnJykhO1xuICBwcml2YXRlIHR1dFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC10aXRsZScpITtcbiAgcHJpdmF0ZSB0dXRCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1ib2R5JykhO1xuICBwcml2YXRlIHR1dEhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LWhpbnQnKSE7XG4gIHByaXZhdGUgYnRuVHV0TmV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5UdXRTa2lwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtc2tpcCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIC8vIENvbmNlcHQgbW9kYWxcbiAgcHJpdmF0ZSBjb25jZXB0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1tb2RhbCcpITtcbiAgcHJpdmF0ZSBjb25jZXB0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXRsZScpITtcbiAgcHJpdmF0ZSBjb25jZXB0Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWJvZHknKSE7XG4gIHByaXZhdGUgY29uY2VwdEtleUlkZWEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1rZXktaWRlYScpITtcbiAgcHJpdmF0ZSBidG5Db25jZXB0T2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbmNlcHQtb2snKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAvLyBEaXNjb3ZlcnkgbW9kYWxcbiAgcHJpdmF0ZSBkaXNjb3ZlcnlNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXNjb3ZlcnktbW9kYWwnKSE7XG4gIHByaXZhdGUgZGlzY1RpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rpc2MtdGl0bGUnKSE7XG4gIHByaXZhdGUgZGlzY0ltZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXNjLWltZycpIGFzIEhUTUxJbWFnZUVsZW1lbnQ7XG4gIHByaXZhdGUgZGlzY1N1bW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGlzYy1zdW1tYXJ5JykhO1xuICBwcml2YXRlIGRpc2NPcmJpdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXNjLW9yYml0JykhO1xuICBwcml2YXRlIGRpc2NNYXNzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rpc2MtbWFzcycpITtcbiAgcHJpdmF0ZSBkaXNjV29iYmxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rpc2Mtd29iYmxlJykhO1xuICBwcml2YXRlIGRpc2NGYWN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rpc2MtZmFjdCcpITtcbiAgcHJpdmF0ZSBidG5EaXNjQ29udGludWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWRpc2MtY29udGludWUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAvLyBWaWN0b3J5IG1vZGFsXG4gIHByaXZhdGUgdmljdG9yeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3RvcnktbW9kYWwnKSE7XG4gIHByaXZhdGUgdmljU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljLXNjb3JlJykhO1xuICBwcml2YXRlIHZpY0Jlc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljLWJlc3QnKSE7XG4gIHByaXZhdGUgdmljTG9ncyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWMtbG9ncycpITtcbiAgcHJpdmF0ZSBidG5WaWNMb2dzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12aWMtbG9ncycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blZpY1JlcGxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdmljLXJlcGxheScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIC8vIEZpZWxkIEd1aWRlIGRyYXdlclxuICBwcml2YXRlIGRyYXdlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmaWVsZC1ndWlkZS1kcmF3ZXInKSE7XG4gIHByaXZhdGUgZHJhd2VyTGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkcmF3ZXItbGlzdCcpITtcbiAgcHJpdmF0ZSBidG5DbG9zZURyYXdlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtZHJhd2VyJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgY29uc3RydWN0b3Ioc2ltOiBQdWxzYXJTaW11bGF0aW9uLCBhdWRpbzogT2JzZXJ2YXRvcnlBdWRpbywgcmVuZGVyZXI6IE9ic2VydmF0b3J5UmVuZGVyZXIpIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5yZW5kZXJlciA9IHJlbmRlcmVyO1xuXG4gICAgdGhpcy5iaW5kRE9NKCk7XG4gICAgdGhpcy5iaW5kU2ltRXZlbnRzKCk7XG4gICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgfVxuXG4gIGdldFRvcEluc2V0KCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMudG9wQmFyLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgPyAxNiA6IHRoaXMudG9wQmFyLm9mZnNldEhlaWdodCArIDE2O1xuICB9XG5cbiAgZ2V0Qm90dG9tSW5zZXQoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5jb250cm9sRGVjay5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpID8gMTYgOiB0aGlzLmNvbnRyb2xEZWNrLm9mZnNldEhlaWdodCArIDE4O1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRE9NKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zaW0uc3RhcnROZXdHYW1lKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm5vaXNlRmlsdGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgdmFsID0gTnVtYmVyKHRoaXMubm9pc2VGaWx0ZXIudmFsdWUpO1xuICAgICAgdGhpcy5zaW0uc2V0RmlsdGVyVmFsdWUodmFsKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVR1bmUodmFsIC8gMTAwKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVjYWxpYnJhdGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zaW0ucmVjYWxpYnJhdGUoKSkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlSZWNhbGlicmF0ZSgpO1xuICAgICAgICB0aGlzLnNob3dUb2FzdCgnV2F2ZSBiYXNlbGluZSBzdGFiaWxpemVkIScsICdzdWNjZXNzJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlXYXJuKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkxvY2suYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNpbS50cnlMb2NrU2lnbmFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blR1dE5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zaW0uYWR2YW5jZVR1dG9yaWFsRnJvbVJlYWQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVHV0U2tpcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnNpbS5za2lwVHV0b3JpYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ29uY2VwdE9rLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc2ltLmRpc21pc3NDb25jZXB0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkRpc2NDb250aW51ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnNpbS5jb250aW51ZUFmdGVyRGlzY292ZXJ5KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blZpY1JlcGxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnZpY3RvcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2ltLnN0YXJ0TmV3R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5WaWNMb2dzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMub3BlbkRyYXdlcigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5GaWVsZEd1aWRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMub3BlbkRyYXdlcigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5DbG9zZURyYXdlci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmRyYXdlci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFNpbUV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLnNpbS5vbigndGljaycsIChyZXNpZHVhbCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5VGljayhyZXNpZHVhbCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbignc3RhdGljU3VyZ2UnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTdGF0aWMoKTtcbiAgICAgIGlmICh0aGlzLnNpbS50dXRvcmlhbFN0ZXAgPT09ICdkb25lJykge1xuICAgICAgICB0aGlzLnNob3dUb2FzdCgnQ29zbWljIHN0YXRpYyBidXJzdCEgQ2hlY2sgRmlsdGVyICYgUmVjYWxpYnJhdGUuJywgJ3dhcm4nKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLm9uKCdsb2NrRmFpbGVkJywgKG1zZykgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5V2FybigpO1xuICAgICAgdGhpcy5zaG93VG9hc3QobXNnLCAnd2FybicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ3BsYW5ldERpc2NvdmVyZWQnLCAocGxhbmV0KSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlEaXNjb3ZlcigpO1xuICAgICAgdGhpcy5zaG93RGlzY292ZXJ5TW9kYWwocGxhbmV0KTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLm9uKCdjb25jZXB0T3BlbmVkJywgKGlkKSA9PiB7XG4gICAgICB0aGlzLnNob3dDb25jZXB0TW9kYWwoaWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ3R1dG9yaWFsQ2hhbmdlZCcsIChzdGVwKSA9PiB7XG4gICAgICB0aGlzLnVwZGF0ZVR1dG9yaWFsVUkoc3RlcCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbigndmljdG9yeScsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheURpc2NvdmVyKCk7XG4gICAgICB0aGlzLnNob3dWaWN0b3J5TW9kYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLm9uKCdzdGF0ZUNoYW5nZWQnLCAoc25hcCkgPT4ge1xuICAgICAgdGhpcy5zeW5jKHNuYXApO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlTGFiZWwoKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNVVRFRCcgOiAnU0ZYIE9OJztcbiAgfVxuXG4gIHNob3dUb2FzdChtZXNzYWdlOiBzdHJpbmcsIHZhcmlhbnQ6ICdpbmZvJyB8ICd3YXJuJyB8ICdzdWNjZXNzJyA9ICdpbmZvJyk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RCYW5uZXIudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRoaXMudG9hc3RCYW5uZXIuY2xhc3NOYW1lID0gYHNob3cgJHt2YXJpYW50fWA7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lb3V0ICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMudG9hc3RUaW1lb3V0KTtcbiAgICB9XG4gICAgdGhpcy50b2FzdFRpbWVvdXQgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnRvYXN0QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ3Nob3cnKTtcbiAgICB9LCAyNjAwKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0NvbmNlcHRNb2RhbChpZDogQ29uY2VwdElkKTogdm9pZCB7XG4gICAgY29uc3QgZGF0YSA9IENPTkNFUFRTW2lkXTtcbiAgICB0aGlzLmNvbmNlcHRUaXRsZS50ZXh0Q29udGVudCA9IGRhdGEudGl0bGU7XG4gICAgdGhpcy5jb25jZXB0Qm9keS50ZXh0Q29udGVudCA9IGRhdGEuYm9keTtcbiAgICB0aGlzLmNvbmNlcHRLZXlJZGVhLmlubmVySFRNTCA9IGRhdGEua2V5SWRlYTtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0Rpc2NvdmVyeU1vZGFsKHBsYW5ldDogUGxhbmV0U3BlYyk6IHZvaWQge1xuICAgIHRoaXMuZGlzY1RpdGxlLnRleHRDb250ZW50ID0gYCR7cGxhbmV0Lm5hbWV9ICgke3BsYW5ldC5kZXNpZ25hdGlvbn0pYDtcbiAgICB0aGlzLmRpc2NJbWcuc3JjID0gcGxhbmV0LnNwcml0ZVBhdGg7XG4gICAgdGhpcy5kaXNjU3VtbWFyeS50ZXh0Q29udGVudCA9IHBsYW5ldC5zdW1tYXJ5O1xuICAgIHRoaXMuZGlzY09yYml0LnRleHRDb250ZW50ID0gcGxhbmV0Lm9yYml0RGF5cztcbiAgICB0aGlzLmRpc2NNYXNzLnRleHRDb250ZW50ID0gcGxhbmV0Lm1hc3NFYXJ0aHM7XG4gICAgdGhpcy5kaXNjV29iYmxlLnRleHRDb250ZW50ID0gcGxhbmV0LndvYmJsZUxhYmVsO1xuICAgIHRoaXMuZGlzY0ZhY3QuaW5uZXJIVE1MID0gYDxzdHJvbmc+MTk5MiBEaXNjb3ZlcnkgU2NpZW5jZTo8L3N0cm9uZz4gJHtwbGFuZXQuc2NpZW5jZUZhY3QucmVwbGFjZSgvXktleSBGYWN0OlxccyovaSwgJycpfWA7XG4gICAgdGhpcy5idG5EaXNjQ29udGludWUudGV4dENvbnRlbnQgPVxuICAgICAgdGhpcy5zaW0uc3RhZ2VJbmRleCArIDEgPCBQTEFORVRTLmxlbmd0aCA/ICdOZXh0IFNpZ25hbCBcdTIxOTInIDogJ01pc3Npb24gU3VtbWFyeSBcdTIxOTInO1xuICAgIHRoaXMuZGlzY292ZXJ5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHNob3dWaWN0b3J5TW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy52aWNTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNpbS5zY29yZSk7XG4gICAgdGhpcy52aWNCZXN0LnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2ltLmJlc3RTY29yZSk7XG4gICAgdGhpcy52aWNMb2dzLnRleHRDb250ZW50ID0gYCR7dGhpcy5zaW0udW5sb2NrZWRMb2dzLnNpemV9IC8gNGA7XG4gICAgdGhpcy52aWN0b3J5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5EcmF3ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5zaW0ubWFya0xvZ3NSZWFkKCk7XG4gICAgdGhpcy5kcmF3ZXJMaXN0LmlubmVySFRNTCA9ICcnO1xuXG4gICAgLy8gMS4gUHVsc2FyIGJhc2VsaW5lIGVudHJ5XG4gICAgY29uc3QgcHVsc2FyQ2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHB1bHNhckNhcmQuY2xhc3NOYW1lID0gJ2xvZy1jYXJkJztcbiAgICBwdWxzYXJDYXJkLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJsb2ctY2FyZC10b3BcIj5cbiAgICAgICAgPGltZyBzcmM9XCIke1BVTFNBUl9MT0dfRU5UUlkuc3ByaXRlUGF0aH1cIiBhbHQ9XCJQU1IgQjEyNTcrMTJcIiAvPlxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxoMz4ke1BVTFNBUl9MT0dfRU5UUlkubmFtZX08L2gzPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJsb2ctc3ViXCI+JHtQVUxTQVJfTE9HX0VOVFJZLmRlc2lnbmF0aW9ufTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPHA+JHtQVUxTQVJfTE9HX0VOVFJZLmRldGFpbH08L3A+XG4gICAgYDtcbiAgICB0aGlzLmRyYXdlckxpc3QuYXBwZW5kQ2hpbGQocHVsc2FyQ2FyZCk7XG5cbiAgICAvLyAyLiBUaHJlZSBab21iaWUgUGxhbmV0c1xuICAgIGZvciAoY29uc3QgcCBvZiBQTEFORVRTKSB7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMuc2ltLnVubG9ja2VkTG9ncy5oYXMocC5pZCk7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9IHVubG9ja2VkID8gJ2xvZy1jYXJkJyA6ICdsb2ctY2FyZCBsb2NrZWQnO1xuICAgICAgaWYgKHVubG9ja2VkKSB7XG4gICAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJsb2ctY2FyZC10b3BcIj5cbiAgICAgICAgICAgIDxpbWcgc3JjPVwiJHtwLnNwcml0ZVBhdGh9XCIgYWx0PVwiJHtwLm5hbWV9XCIgLz5cbiAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgIDxoMz4ke3AubmFtZX08L2gzPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibG9nLXN1YlwiPiR7cC5kZXNpZ25hdGlvbn0gXHUwMEI3ICR7cC5vcmJpdERheXN9IFx1MDBCNyAke3AubWFzc0VhcnRoc308L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxwPiR7cC5sb2dEZXRhaWx9PC9wPlxuICAgICAgICBgO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cImxvZy1jYXJkLXRvcFwiPlxuICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgPGgzPlVORElTQ09WRVJFRCBXT1JMRCAoJHtwLmRlc2lnbmF0aW9ufSk8L2gzPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibG9nLXN1YlwiPkxPQ0sgVElNSU5HIFNJR05BTCBUTyBERUNPREUgREFUQSBMT0c8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxwPkFuYWx5emUgdGhlIHB1bHNhciByYWRpbyB0aWNrcyBhbmQgY29uZmlybSB0aGlzIHBsYW5ldFx1MjAxOXMgdGltaW5nIHJlc2lkdWFsIHRvIHVubG9jayBpdHMgc2NpZW50aWZpYyBwcm9maWxlLjwvcD5cbiAgICAgICAgYDtcbiAgICAgIH1cbiAgICAgIHRoaXMuZHJhd2VyTGlzdC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG5cbiAgICAvLyAzLiBLLTEyIEFzdHJvbm9teSBHbG9zc2FyeVxuICAgIGNvbnN0IGdsb3NzYXJ5SGVhZGVyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgZ2xvc3NhcnlIZWFkZXIuc3R5bGUuY3NzVGV4dCA9XG4gICAgICAnZm9udC1mYW1pbHk6IHZhcigtLWZvbnQtbW9ubyk7IGZvbnQtc2l6ZTogMTFweDsgY29sb3I6IHZhcigtLWN5YW4pOyBsZXR0ZXItc3BhY2luZzogMC4xZW07IG1hcmdpbi10b3A6IDhweDsgdGV4dC10cmFuc2Zvcm06IHVwcGVyY2FzZTsnO1xuICAgIGdsb3NzYXJ5SGVhZGVyLnRleHRDb250ZW50ID0gJ0tcdTIwMTMxMiBBc3Ryb25vbXkgR2xvc3NhcnknO1xuICAgIHRoaXMuZHJhd2VyTGlzdC5hcHBlbmRDaGlsZChnbG9zc2FyeUhlYWRlcik7XG5cbiAgICBmb3IgKGNvbnN0IGNvbmNlcHQgb2YgT2JqZWN0LnZhbHVlcyhDT05DRVBUUykpIHtcbiAgICAgIGNvbnN0IGNDYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjQ2FyZC5jbGFzc05hbWUgPSAnbG9nLWNhcmQnO1xuICAgICAgY0NhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8aDMgc3R5bGU9XCJjb2xvcjogdmFyKC0tY3lhbik7IGZvbnQtc2l6ZTogMTRweDtcIj4ke2NvbmNlcHQudGl0bGV9PC9oMz5cbiAgICAgICAgPHA+JHtjb25jZXB0LmJvZHl9PC9wPlxuICAgICAgYDtcbiAgICAgIHRoaXMuZHJhd2VyTGlzdC5hcHBlbmRDaGlsZChjQ2FyZCk7XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3ZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICB1cGRhdGVUdXRvcmlhbFVJKHN0ZXA6IFR1dG9yaWFsU3RlcElkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHN0ZXAgPT09ICdkb25lJyB8fCB0aGlzLnNpbS5pc01vZGFsT3Blbikge1xuICAgICAgdGhpcy50dXRvcmlhbEJveC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBzcGVjID0gVFVUT1JJQUxfU1RFUFMuZmluZCgocykgPT4gcy5pZCA9PT0gc3RlcCk7XG4gICAgaWYgKCFzcGVjKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQm94LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMudHV0U3RlcFRhZy50ZXh0Q29udGVudCA9IGBHVUlERUQgVFVUT1JJQUwgJHtzcGVjLnN0ZXBOdW1iZXJ9LzRgO1xuICAgIHRoaXMudHV0VGl0bGUudGV4dENvbnRlbnQgPSBzcGVjLnRpdGxlO1xuICAgIHRoaXMudHV0Qm9keS50ZXh0Q29udGVudCA9IHNwZWMuYm9keTtcbiAgICB0aGlzLnR1dEhpbnQudGV4dENvbnRlbnQgPSBzcGVjLmhpbnQ7XG4gICAgdGhpcy5idG5UdXROZXh0LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzcGVjLmhhc05leHRCdXR0b24pO1xuICAgIHRoaXMudHV0b3JpYWxCb3guY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5wb3NpdGlvblR1dG9yaWFsQ2FyZChzcGVjLmFuY2hvcik7XG4gIH1cblxuICBwb3NpdGlvblR1dG9yaWFsQ2FyZChhbmNob3I6ICdvc2NpbGxvc2NvcGUnIHwgJ2ZpbHRlcicgfCAncmVjYWxpYnJhdGUnIHwgJ2xvY2snKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudHV0b3JpYWxCb3guY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkgcmV0dXJuO1xuXG4gICAgY29uc3QgdncgPSB3aW5kb3cuaW5uZXJXaWR0aDtcbiAgICBjb25zdCB2aCA9IHdpbmRvdy5pbm5lckhlaWdodDtcbiAgICBjb25zdCBib3hXID0gdGhpcy50dXRvcmlhbEJveC5vZmZzZXRXaWR0aCB8fCAzMjA7XG4gICAgY29uc3QgYm94SCA9IHRoaXMudHV0b3JpYWxCb3gub2Zmc2V0SGVpZ2h0IHx8IDE2NTtcblxuICAgIGxldCB0YXJnZXRYID0gdncgKiAwLjU7XG4gICAgbGV0IHRhcmdldFkgPSB2aCAqIDAuNTtcbiAgICBsZXQgcG9pbnREb3duID0gdHJ1ZTtcblxuICAgIGlmIChhbmNob3IgPT09ICdvc2NpbGxvc2NvcGUnKSB7XG4gICAgICBjb25zdCBvc2MgPSB0aGlzLnJlbmRlcmVyLmxheW91dC5vc2NpbGxvc2NvcGU7XG4gICAgICB0YXJnZXRYID0gb3NjLnggKyBvc2MudyAqIDAuNTtcbiAgICAgIHRhcmdldFkgPSBvc2MueSArIDc2O1xuICAgICAgcG9pbnREb3duID0gZmFsc2U7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGVsID1cbiAgICAgICAgYW5jaG9yID09PSAnZmlsdGVyJ1xuICAgICAgICAgID8gdGhpcy5ub2lzZUZpbHRlclxuICAgICAgICAgIDogYW5jaG9yID09PSAncmVjYWxpYnJhdGUnXG4gICAgICAgICAgICA/IHRoaXMuYnRuUmVjYWxpYnJhdGVcbiAgICAgICAgICAgIDogdGhpcy5idG5Mb2NrO1xuICAgICAgY29uc3QgciA9IGVsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgdGFyZ2V0WCA9IHIubGVmdCArIHIud2lkdGggKiAwLjU7XG4gICAgICB0YXJnZXRZID0gci50b3AgLSBib3hIIC0gMTY7XG4gICAgICBwb2ludERvd24gPSB0cnVlO1xuICAgIH1cblxuICAgIGNvbnN0IGxlZnQgPSBNYXRoLm1heCgxMiwgTWF0aC5taW4odncgLSBib3hXIC0gMTIsIHRhcmdldFggLSBib3hXICogMC41KSk7XG4gICAgY29uc3QgdG9wID0gTWF0aC5tYXgoNjQsIE1hdGgubWluKHZoIC0gYm94SCAtIDEyLCB0YXJnZXRZKSk7XG5cbiAgICB0aGlzLnR1dG9yaWFsQm94LnN0eWxlLmxlZnQgPSBgJHtNYXRoLnJvdW5kKGxlZnQpfXB4YDtcbiAgICB0aGlzLnR1dG9yaWFsQm94LnN0eWxlLnRvcCA9IGAke01hdGgucm91bmQodG9wKX1weGA7XG5cbiAgICAvLyBQb3NpdGlvbiBwb2ludGVyIGFycm93IGhvcml6b250YWxseSB0b3dhcmQgdGFyZ2V0WFxuICAgIGNvbnN0IGFycm93T2Zmc2V0ID0gTWF0aC5tYXgoMjQsIE1hdGgubWluKGJveFcgLSAyNCwgdGFyZ2V0WCAtIGxlZnQpKTtcbiAgICB0aGlzLnR1dEFycm93LnN0eWxlLmxlZnQgPSBgJHtNYXRoLnJvdW5kKGFycm93T2Zmc2V0KX1weGA7XG4gICAgdGhpcy50dXRBcnJvdy5zdHlsZS5tYXJnaW5MZWZ0ID0gJy04cHgnO1xuICAgIHRoaXMudHV0QXJyb3cuY2xhc3NOYW1lID0gcG9pbnREb3duID8gJ3R1dC1hcnJvdyBwb2ludC1kb3duJyA6ICd0dXQtYXJyb3cgcG9pbnQtdXAnO1xuICB9XG5cbiAgc3luYyhzbmFwOiBTaW1TbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IGlzUGxheWluZyA9IHNuYXAuc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc25hcC5zY3JlZW4gIT09ICd0aXRsZScpO1xuICAgIHRoaXMudG9wQmFyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1BsYXlpbmcpO1xuICAgIHRoaXMuY29udHJvbERlY2suY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzUGxheWluZyk7XG5cbiAgICBpZiAoc25hcC5hY3RpdmVDb25jZXB0ID09PSBudWxsKSB7XG4gICAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gICAgaWYgKHNuYXAucGVuZGluZ0Rpc2NvdmVyeSA9PT0gbnVsbCkge1xuICAgICAgdGhpcy5kaXNjb3ZlcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gICAgaWYgKHNuYXAuc2NyZWVuICE9PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLnZpY3RvcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICBjb25zdCBwbGFuZXQgPSBQTEFORVRTW01hdGgubWluKHNuYXAuc3RhZ2VJbmRleCwgUExBTkVUUy5sZW5ndGggLSAxKV07XG4gICAgdGhpcy5odWRTdGFnZVRpdGxlLnRleHRDb250ZW50ID0gcGxhbmV0LnN0YWdlTGFiZWw7XG4gICAgdGhpcy5odWRTdGFnZVN1Yi50ZXh0Q29udGVudCA9IGBQU1IgQjEyNTcrMTIgXHUwMEI3ICR7c25hcC5kaXNjb3ZlcmVkLmxlbmd0aH0vMyBXT1JMRFNgO1xuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5zY29yZSk7XG5cbiAgICAvLyBVcGRhdGUgcGxhbmV0IHBpbGwgYmFkZ2VzXG4gICAgY29uc3QgcGlsbHMgPSB0aGlzLmh1ZFBsYW5ldFBpbGxzLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCcucGxhbmV0LXBpbGwnKTtcbiAgICBwaWxscy5mb3JFYWNoKChwaWxsLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHAgPSBQTEFORVRTW2lkeF07XG4gICAgICBjb25zdCBmb3VuZCA9IHNuYXAuZGlzY292ZXJlZC5pbmNsdWRlcyhwLmlkKTtcbiAgICAgIHBpbGwuY2xhc3NMaXN0LnRvZ2dsZSgnZm91bmQnLCBmb3VuZCk7XG4gICAgICBwaWxsLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsICFmb3VuZCAmJiBpZHggPT09IHNuYXAuc3RhZ2VJbmRleCk7XG4gICAgICBjb25zdCBsZXR0ZXIgPSBbJ2InLCAnYycsICdkJ11baWR4XTtcbiAgICAgIHBpbGwudGV4dENvbnRlbnQgPSBmb3VuZCA/IGAke2xldHRlcn0gXHUwMEI3ICR7cC5uYW1lfWAgOiBgJHtsZXR0ZXJ9IFx1MDBCNyA/Pz9gO1xuICAgIH0pO1xuXG4gICAgLy8gVW5yZWFkIGxvZyBiYWRnZVxuICAgIGlmIChzbmFwLnVucmVhZExvZ3MgPiAwKSB7XG4gICAgICB0aGlzLmxvZ1VucmVhZEJhZGdlLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAudW5yZWFkTG9ncyk7XG4gICAgICB0aGlzLmxvZ1VucmVhZEJhZGdlLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmxvZ1VucmVhZEJhZGdlLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIE5vaXNlIEZpbHRlciBjb250cm9sc1xuICAgIGlmIChOdW1iZXIodGhpcy5ub2lzZUZpbHRlci52YWx1ZSkgIT09IHNuYXAuZmlsdGVyVmFsdWUpIHtcbiAgICAgIHRoaXMubm9pc2VGaWx0ZXIudmFsdWUgPSBTdHJpbmcoc25hcC5maWx0ZXJWYWx1ZSk7XG4gICAgfVxuICAgIHRoaXMuZmlsdGVyTWh6LnRleHRDb250ZW50ID0gYCR7c25hcC5maWx0ZXJWYWx1ZSAqIDEwfSBNSHpgO1xuICAgIGNvbnN0IGZyZXFEaWZmID0gTWF0aC5hYnMoc25hcC5maWx0ZXJWYWx1ZSAtIHNuYXAudGFyZ2V0RnJlcSk7XG4gICAgaWYgKGZyZXFEaWZmIDw9IDgpIHtcbiAgICAgIHRoaXMuZmlsdGVyTWF0Y2hUYWcudGV4dENvbnRlbnQgPSAnQkFORCBMT0NLRUQnO1xuICAgICAgdGhpcy5maWx0ZXJNYXRjaFRhZy5jbGFzc05hbWUgPSAnbWF0Y2gtdGFnIGxvY2tlZCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZmlsdGVyTWF0Y2hUYWcudGV4dENvbnRlbnQgPVxuICAgICAgICBzbmFwLmZpbHRlclZhbHVlIDwgc25hcC50YXJnZXRGcmVxID8gJ1RVTkUgSElHSEVSIFx1MjE5MicgOiAnXHUyMTkwIFRVTkUgTE9XRVInO1xuICAgICAgdGhpcy5maWx0ZXJNYXRjaFRhZy5jbGFzc05hbWUgPSAnbWF0Y2gtdGFnJztcbiAgICB9XG5cbiAgICAvLyBSZWNhbGlicmF0ZSBidXR0b24gc3RhdGVcbiAgICBjb25zdCBuZWVkc1JlY2FsID0gTWF0aC5hYnMoc25hcC5iYXNlbGluZURyaWZ0KSA+IDAuMjQgfHwgc25hcC5zdGF0aWNTdXJnZSA+IDAuNDI7XG4gICAgdGhpcy5idG5SZWNhbGlicmF0ZS5jbGFzc0xpc3QudG9nZ2xlKCduZWVkcy1yZWNhbCcsIG5lZWRzUmVjYWwgJiYgc25hcC5yZWNhbENvb2xkb3duIDw9IDApO1xuICAgIHRoaXMuYnRuUmVjYWxpYnJhdGUuY2xhc3NMaXN0LnRvZ2dsZSgnY29vbGluZycsIHNuYXAucmVjYWxDb29sZG93biA+IDApO1xuICAgIGNvbnN0IHJlY2FsU3ViID0gdGhpcy5idG5SZWNhbGlicmF0ZS5xdWVyeVNlbGVjdG9yKCcuYnRuLXN1YicpO1xuICAgIGlmIChyZWNhbFN1Yikge1xuICAgICAgcmVjYWxTdWIudGV4dENvbnRlbnQgPVxuICAgICAgICBzbmFwLnJlY2FsQ29vbGRvd24gPiAwXG4gICAgICAgICAgPyBgUmVhZHkgaW4gJHtzbmFwLnJlY2FsQ29vbGRvd24udG9GaXhlZCgxKX1zYFxuICAgICAgICAgIDogbmVlZHNSZWNhbFxuICAgICAgICAgICAgPyAnRHJpZnQgSGlnaCBcdTIwMTQgVGFwISdcbiAgICAgICAgICAgIDogJ1Jlc2V0IERyaWZ0JztcbiAgICB9XG5cbiAgICAvLyBMb2NrIFNpZ25hbCBidXR0b24gc3RhdGVcbiAgICB0aGlzLmJ0bkxvY2suY2xhc3NMaXN0LnRvZ2dsZSgncmVhZHknLCBzbmFwLmNhbkxvY2spO1xuICAgIHRoaXMubG9ja0J0blN1Yi50ZXh0Q29udGVudCA9IHNuYXAuY2FuTG9ja1xuICAgICAgPyAnU0lHTkFMIENMRUFSIFx1MjAxNCBMT0NLISdcbiAgICAgIDogYENsYXJpdHkgJHtzbmFwLnNpZ25hbENsYXJpdHl9JSAvIDcyJWA7XG5cbiAgICAvLyBUdXRvcmlhbCB2aXNpYmlsaXR5ICYgYW5jaG9yXG4gICAgdGhpcy51cGRhdGVUdXRvcmlhbFVJKHNuYXAudHV0b3JpYWxTdGVwKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IE9ic2VydmF0b3J5QXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IE9ic2VydmF0b3J5UmVuZGVyZXIgfSBmcm9tICcuL3JlbmRlcmVyJztcbmltcG9ydCB7IFB1bHNhclNpbXVsYXRpb24gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgT2JzZXJ2YXRvcnlVSSB9IGZyb20gJy4vdWknO1xuaW1wb3J0IHR5cGUgeyBHYW1lSGFuZGxlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3Igb2ZmbGluZSBPRkwgZm9udHMgc28gQ2FudmFzIHRleHQgcmVuZGVycyB3aXRoIENoYWtyYSBQZXRjaCAmIFNwYWNlIE1vbm9cbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH1cblxuICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgY29uc3QgYXVkaW8gPSBuZXcgT2JzZXJ2YXRvcnlBdWRpbygpO1xuICBjb25zdCBzaW0gPSBuZXcgUHVsc2FyU2ltdWxhdGlvbigpO1xuICBjb25zdCByZW5kZXJlciA9IG5ldyBPYnNlcnZhdG9yeVJlbmRlcmVyKGNhbnZhcyk7XG4gIGNvbnN0IHVpID0gbmV3IE9ic2VydmF0b3J5VUkoc2ltLCBhdWRpbywgcmVuZGVyZXIpO1xuXG4gIHZvaWQgYXVkaW8uaW5pdCgpO1xuICB2b2lkIHNpbS5oeWRyYXRlU2F2ZSgpO1xuXG4gIGNvbnN0IGhhbmRsZVJlc2l6ZSA9ICgpOiB2b2lkID0+IHtcbiAgICByZW5kZXJlci5yZXNpemUodWkuZ2V0VG9wSW5zZXQoKSwgdWkuZ2V0Qm90dG9tSW5zZXQoKSk7XG4gICAgaWYgKHNpbS50dXRvcmlhbFN0ZXAgIT09ICdkb25lJykge1xuICAgICAgdWkudXBkYXRlVHV0b3JpYWxVSShzaW0udHV0b3JpYWxTdGVwKTtcbiAgICB9XG4gIH07XG5cbiAgc2ltLm9uKCdzdGF0ZUNoYW5nZWQnLCAoKSA9PiB7XG4gICAgLy8gUmVjb21wdXRlIGNhbnZhcyBpbnNldHMgd2hlbiB0b3AgYmFyIC8gY29udHJvbCBkZWNrIHRvZ2dsZSB2aXNpYmlsaXR5XG4gICAgcmVuZGVyZXIucmVzaXplKHVpLmdldFRvcEluc2V0KCksIHVpLmdldEJvdHRvbUluc2V0KCkpO1xuICB9KTtcblxuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgaGFuZGxlUmVzaXplKTtcbiAgaGFuZGxlUmVzaXplKCk7XG5cbiAgLy8gS2V5Ym9hcmQgJiBHYW1lcGFkIGlucHV0XG4gIGNvbnN0IGtleXNIZWxkID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICBpZiAoZS5rZXkgPT09ICdBcnJvd0xlZnQnIHx8IGUua2V5ID09PSAnYScgfHwgZS5rZXkgPT09ICdBJykge1xuICAgICAga2V5c0hlbGQuYWRkKCdsZWZ0Jyk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93UmlnaHQnIHx8IGUua2V5ID09PSAnZCcgfHwgZS5rZXkgPT09ICdEJykge1xuICAgICAga2V5c0hlbGQuYWRkKCdyaWdodCcpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdyJyB8fCBlLmtleSA9PT0gJ1InKSB7XG4gICAgICBpZiAoc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICFzaW0uaXNNb2RhbE9wZW4pIHtcbiAgICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgaWYgKHNpbS5yZWNhbGlicmF0ZSgpKSB7XG4gICAgICAgICAgYXVkaW8ucGxheVJlY2FsaWJyYXRlKCk7XG4gICAgICAgICAgdWkuc2hvd1RvYXN0KCdXYXZlIGJhc2VsaW5lIHN0YWJpbGl6ZWQhJywgJ3N1Y2Nlc3MnKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcgJyB8fCBlLmtleSA9PT0gJ0VudGVyJykge1xuICAgICAgaWYgKHNpbS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBhdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgc2ltLnN0YXJ0TmV3R2FtZSgpO1xuICAgICAgfSBlbHNlIGlmIChzaW0uYWN0aXZlQ29uY2VwdCkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICBzaW0uZGlzbWlzc0NvbmNlcHQoKTtcbiAgICAgIH0gZWxzZSBpZiAoc2ltLnBlbmRpbmdEaXNjb3ZlcnkpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBhdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgc2ltLmNvbnRpbnVlQWZ0ZXJEaXNjb3ZlcnkoKTtcbiAgICAgIH0gZWxzZSBpZiAoc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgaWYgKHNpbS50dXRvcmlhbFN0ZXAgPT09ICdyZWFkX3RpY2tzJykge1xuICAgICAgICAgIGF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICAgIHNpbS5hZHZhbmNlVHV0b3JpYWxGcm9tUmVhZCgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNpbS50cnlMb2NrU2lnbmFsKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH0pO1xuXG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXl1cCcsIChlKSA9PiB7XG4gICAgaWYgKGUua2V5ID09PSAnQXJyb3dMZWZ0JyB8fCBlLmtleSA9PT0gJ2EnIHx8IGUua2V5ID09PSAnQScpIHtcbiAgICAgIGtleXNIZWxkLmRlbGV0ZSgnbGVmdCcpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd1JpZ2h0JyB8fCBlLmtleSA9PT0gJ2QnIHx8IGUua2V5ID09PSAnRCcpIHtcbiAgICAgIGtleXNIZWxkLmRlbGV0ZSgncmlnaHQnKTtcbiAgICB9XG4gIH0pO1xuXG4gIGxldCBwcmV2R2FtZXBhZFJlY2FsID0gZmFsc2U7XG4gIGxldCBwcmV2R2FtZXBhZExvY2sgPSBmYWxzZTtcbiAgbGV0IGtleVR1bmVBY2N1bSA9IDA7XG5cbiAgY29uc3QgcG9sbElucHV0cyA9IChkdDogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgaWYgKHNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBzaW0uaXNNb2RhbE9wZW4pIHJldHVybjtcblxuICAgIGxldCBheGlzID0gMDtcbiAgICBpZiAoa2V5c0hlbGQuaGFzKCdsZWZ0JykpIGF4aXMgLT0gMTtcbiAgICBpZiAoa2V5c0hlbGQuaGFzKCdyaWdodCcpKSBheGlzICs9IDE7XG5cbiAgICAvLyBIYXJkd2FyZSBnYW1lcGFkIHN1cHBvcnRcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICBjb25zdCBwYWQgPSBwYWRzWzBdO1xuICAgIGlmIChwYWQpIHtcbiAgICAgIGlmIChNYXRoLmFicyhwYWQuYXhlc1swXSB8fCAwKSA+IDAuMjUpIHtcbiAgICAgICAgYXhpcyA9IHBhZC5heGVzWzBdO1xuICAgICAgfSBlbHNlIGlmIChwYWQuYnV0dG9uc1sxNF0/LnByZXNzZWQpIHtcbiAgICAgICAgYXhpcyA9IC0xO1xuICAgICAgfSBlbHNlIGlmIChwYWQuYnV0dG9uc1sxNV0/LnByZXNzZWQpIHtcbiAgICAgICAgYXhpcyA9IDE7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHJlY2FsUHJlc3NlZCA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbMl0/LnByZXNzZWQgfHwgcGFkLmJ1dHRvbnNbMV0/LnByZXNzZWQpO1xuICAgICAgaWYgKHJlY2FsUHJlc3NlZCAmJiAhcHJldkdhbWVwYWRSZWNhbCkge1xuICAgICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBpZiAoc2ltLnJlY2FsaWJyYXRlKCkpIHtcbiAgICAgICAgICBhdWRpby5wbGF5UmVjYWxpYnJhdGUoKTtcbiAgICAgICAgICB1aS5zaG93VG9hc3QoJ1dhdmUgYmFzZWxpbmUgc3RhYmlsaXplZCEnLCAnc3VjY2VzcycpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBwcmV2R2FtZXBhZFJlY2FsID0gcmVjYWxQcmVzc2VkO1xuXG4gICAgICBjb25zdCBsb2NrUHJlc3NlZCA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQpO1xuICAgICAgaWYgKGxvY2tQcmVzc2VkICYmICFwcmV2R2FtZXBhZExvY2spIHtcbiAgICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgc2ltLnRyeUxvY2tTaWduYWwoKTtcbiAgICAgIH1cbiAgICAgIHByZXZHYW1lcGFkTG9jayA9IGxvY2tQcmVzc2VkO1xuICAgIH1cblxuICAgIGlmIChheGlzICE9PSAwKSB7XG4gICAgICBrZXlUdW5lQWNjdW0gKz0gYXhpcyAqIGR0ICogNDI7XG4gICAgICBpZiAoTWF0aC5hYnMoa2V5VHVuZUFjY3VtKSA+PSAxKSB7XG4gICAgICAgIGNvbnN0IHN0ZXAgPSBNYXRoLnRydW5jKGtleVR1bmVBY2N1bSk7XG4gICAgICAgIGtleVR1bmVBY2N1bSAtPSBzdGVwO1xuICAgICAgICBzaW0ubnVkZ2VGaWx0ZXIoc3RlcCk7XG4gICAgICAgIGF1ZGlvLnBsYXlUdW5lKHNpbS5maWx0ZXJWYWx1ZSAvIDEwMCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGtleVR1bmVBY2N1bSA9IDA7XG4gICAgfVxuICB9O1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgYXV0b21hdGVkIHBsYXl0ZXN0c1xuICBjb25zdCBnYW1lSGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHNjcmVlbjogc2ltLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IHNpbS5zY29yZSxcbiAgICAgICAgbGl2ZXM6IDMsXG4gICAgICAgIHBsYXllcjoge1xuICAgICAgICAgIGZpbHRlclZhbHVlOiBzaW0uZmlsdGVyVmFsdWUsXG4gICAgICAgICAgc2lnbmFsQ2xhcml0eTogc2ltLnNpZ25hbENsYXJpdHksXG4gICAgICAgICAgc3RhZ2VJbmRleDogc2ltLnN0YWdlSW5kZXgsXG4gICAgICAgICAgZGlzY292ZXJlZENvdW50OiBzaW0uZGlzY292ZXJlZC5sZW5ndGgsXG4gICAgICAgIH0sXG4gICAgICAgIHR1dG9yaWFsU3RlcDogc2ltLnR1dG9yaWFsU3RlcCxcbiAgICAgICAgZGlzY292ZXJlZDogWy4uLnNpbS5kaXNjb3ZlcmVkXSxcbiAgICAgICAgY2FuTG9jazogc2ltLnNpZ25hbENsYXJpdHkgPj0gNzIsXG4gICAgICAgIGFjdGl2ZUNvbmNlcHQ6IHNpbS5hY3RpdmVDb25jZXB0LFxuICAgICAgICBwZW5kaW5nRGlzY292ZXJ5OiBzaW0ucGVuZGluZ0Rpc2NvdmVyeSxcbiAgICAgIH07XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzaW0uc3RlcChkdCk7XG4gICAgICB9XG4gICAgICB1aS5zeW5jKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICAgIHJlbmRlcmVyLnJlbmRlcihzaW0pO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzaW0ucGF1c2UoKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNpbS5yZXN1bWUoKTtcbiAgICB9LFxuICAgIGRlYnVnVHVuZVRvVGFyZ2V0KCkge1xuICAgICAgc2ltLnNldEZpbHRlclZhbHVlKE1hdGgucm91bmQoc2ltLnRhcmdldEZyZXEpKTtcbiAgICB9LFxuICAgIGRlYnVnUmVjYWxpYnJhdGUoKSB7XG4gICAgICBzaW0ucmVjYWxpYnJhdGUoKTtcbiAgICB9LFxuICAgIGRlYnVnTG9ja1NpZ25hbCgpIHtcbiAgICAgIHJldHVybiBzaW0udHJ5TG9ja1NpZ25hbCgpO1xuICAgIH0sXG4gICAgZGVidWdEaXNtaXNzTW9kYWxzKCkge1xuICAgICAgaWYgKHNpbS5hY3RpdmVDb25jZXB0KSBzaW0uZGlzbWlzc0NvbmNlcHQoKTtcbiAgICAgIGlmIChzaW0ucGVuZGluZ0Rpc2NvdmVyeSkgc2ltLmNvbnRpbnVlQWZ0ZXJEaXNjb3ZlcnkoKTtcbiAgICB9LFxuICB9O1xuICB3aW5kb3cuZ2FtZSA9IGdhbWVIYW5kbGU7XG5cbiAgLy8gTWFpbiA2MGZwcyBsb29wXG4gIGxldCBsYXN0VGltZSA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICBsZXQgdWlTeW5jVGltZXIgPSAwO1xuXG4gIGNvbnN0IGZyYW1lID0gKG5vdzogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigobm93IC0gbGFzdFRpbWUpIC8gMTAwMCwgMC4xKTtcbiAgICBsYXN0VGltZSA9IG5vdztcblxuICAgIHBvbGxJbnB1dHMoZHQpO1xuICAgIHNpbS5zdGVwKGR0KTtcblxuICAgIC8vIFN5bmMgSFVEIGNvbnRyb2xzIHNtb290aGx5IGF0IH4xMkh6IGZvciBsaXZlIGNsYXJpdHkgJiBjb29sZG93biByZWFkb3V0c1xuICAgIHVpU3luY1RpbWVyICs9IGR0O1xuICAgIGlmICh1aVN5bmNUaW1lciA+PSAwLjA4KSB7XG4gICAgICB1aVN5bmNUaW1lciA9IDA7XG4gICAgICB1aS5zeW5jKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICB9XG5cbiAgICByZW5kZXJlci5yZW5kZXIoc2ltKTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoZnJhbWUpO1xuICB9O1xuXG4gIHVpLnN5bmMoc2ltLmdldFNuYXBzaG90KCkpO1xuICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoZnJhbWUpO1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcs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LElBQUk7QUFBQSxVQUNYLE9BQU87QUFBQSxVQUNQLFFBQVE7QUFBQSxZQUNOLGFBQWEsSUFBSTtBQUFBLFlBQ2pCLGVBQWUsSUFBSTtBQUFBLFlBQ25CLFlBQVksSUFBSTtBQUFBLFlBQ2hCLGlCQUFpQixJQUFJLFdBQVc7QUFBQSxVQUNsQztBQUFBLFVBQ0EsY0FBYyxJQUFJO0FBQUEsVUFDbEIsWUFBWSxDQUFDLEdBQUcsSUFBSSxVQUFVO0FBQUEsVUFDOUIsU0FBUyxJQUFJLGlCQUFpQjtBQUFBLFVBQzlCLGVBQWUsSUFBSTtBQUFBLFVBQ25CLGtCQUFrQixJQUFJO0FBQUEsUUFDeEI7QUFBQSxNQUNGO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsY0FBTSxLQUFLLFVBQVU7QUFDckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGNBQUksS0FBSyxFQUFFO0FBQUEsUUFDYjtBQUNBLFdBQUcsS0FBSyxJQUFJLFlBQVksQ0FBQztBQUN6QixpQkFBUyxPQUFPLEdBQUc7QUFBQSxNQUNyQjtBQUFBLE1BQ0EsUUFBUTtBQUNOLFlBQUksTUFBTTtBQUFBLE1BQ1o7QUFBQSxNQUNBLFNBQVM7QUFDUCxZQUFJLE9BQU87QUFBQSxNQUNiO0FBQUEsTUFDQSxvQkFBb0I7QUFDbEIsWUFBSSxlQUFlLEtBQUssTUFBTSxJQUFJLFVBQVUsQ0FBQztBQUFBLE1BQy9DO0FBQUEsTUFDQSxtQkFBbUI7QUFDakIsWUFBSSxZQUFZO0FBQUEsTUFDbEI7QUFBQSxNQUNBLGtCQUFrQjtBQUNoQixlQUFPLElBQUksY0FBYztBQUFBLE1BQzNCO0FBQUEsTUFDQSxxQkFBcUI7QUFDbkIsWUFBSSxJQUFJLGNBQWUsS0FBSSxlQUFlO0FBQzFDLFlBQUksSUFBSSxpQkFBa0IsS0FBSSx1QkFBdUI7QUFBQSxNQUN2RDtBQUFBLElBQ0Y7QUFDQSxXQUFPLE9BQU87QUFHZCxRQUFJLFdBQVcsWUFBWSxJQUFJO0FBQy9CLFFBQUksY0FBYztBQUVsQixVQUFNLFFBQVEsQ0FBQyxRQUFzQjtBQUNuQyxZQUFNLEtBQUssS0FBSyxLQUFLLE1BQU0sWUFBWSxLQUFNLEdBQUc7QUFDaEQsaUJBQVc7QUFFWCxpQkFBVyxFQUFFO0FBQ2IsVUFBSSxLQUFLLEVBQUU7QUFHWCxxQkFBZTtBQUNmLFVBQUksZUFBZSxNQUFNO0FBQ3ZCLHNCQUFjO0FBQ2QsV0FBRyxLQUFLLElBQUksWUFBWSxDQUFDO0FBQUEsTUFDM0I7QUFFQSxlQUFTLE9BQU8sR0FBRztBQUNuQiw0QkFBc0IsS0FBSztBQUFBLElBQzdCO0FBRUEsT0FBRyxLQUFLLElBQUksWUFBWSxDQUFDO0FBQ3pCLDBCQUFzQixLQUFLO0FBQUEsRUFDN0I7QUFFQSxPQUFLLFVBQVU7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJFdmVudEVtaXR0ZXIiXQp9Cg==
