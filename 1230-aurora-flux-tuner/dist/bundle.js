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

  // ../tmp/pf-build-phaser-shim-Op6BSo/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-Op6BSo/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio/SoundEngine.ts
  var SoundEngine = class {
    audio;
    loaded = false;
    bgmStarted = false;
    lastSliderSfxMs = 0;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.55,
        muteStorageKey: "aurora_flux_tuner_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load({
          bgm: "assets/audio/ambient_space_bgm.mp3"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      if (!muted) {
        this.unlockAndStartBgm();
      }
      return muted;
    }
    getSfxBus() {
      if (this.audio.isMuted()) return null;
      const ctx = this.audio.context;
      const gain = this.audio.sfxGain;
      if (!ctx || !gain || ctx.state !== "running") return null;
      return { ctx, gain };
    }
    playSliderTick(normalizedValue) {
      const nowMs = performance.now();
      if (nowMs - this.lastSliderSfxMs < 55) return;
      this.lastSliderSfxMs = nowMs;
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, gain } = bus;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "sine";
      const baseFreq = 220 + normalizedValue * 420;
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.06, t + 0.045);
      env.gain.setValueAtTime(1e-4, t);
      env.gain.exponentialRampToValueAtTime(0.09, t + 0.01);
      env.gain.exponentialRampToValueAtTime(1e-4, t + 0.055);
      osc.connect(env);
      env.connect(gain);
      osc.start(t);
      osc.stop(t + 0.06);
    }
    playAlfvenEnter() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, gain } = bus;
      const t = ctx.currentTime;
      [392, 587.33].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t + idx * 0.07);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.12, t + idx * 0.07 + 0.24);
        env.gain.setValueAtTime(1e-4, t + idx * 0.07);
        env.gain.exponentialRampToValueAtTime(0.14, t + idx * 0.07 + 0.03);
        env.gain.exponentialRampToValueAtTime(1e-4, t + idx * 0.07 + 0.28);
        osc.connect(env);
        env.connect(gain);
        osc.start(t + idx * 0.07);
        osc.stop(t + idx * 0.07 + 0.3);
      });
    }
    playFluxIgnite() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, gain } = bus;
      const t = ctx.currentTime;
      const notes = [261.63, 392, 523.25, 659.25];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = idx % 2 === 0 ? "sine" : "triangle";
        const start = t + idx * 0.055;
        osc.frequency.setValueAtTime(freq, start);
        env.gain.setValueAtTime(1e-4, start);
        env.gain.exponentialRampToValueAtTime(0.13, start + 0.03);
        env.gain.exponentialRampToValueAtTime(1e-4, start + 0.45);
        osc.connect(env);
        env.connect(gain);
        osc.start(start);
        osc.stop(start + 0.48);
      });
    }
    playRadioPing(matchQuality) {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, gain } = bus;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "sine";
      const freq = 520 + matchQuality * 360;
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, t + 0.14);
      env.gain.setValueAtTime(1e-4, t);
      env.gain.exponentialRampToValueAtTime(0.11, t + 0.015);
      env.gain.exponentialRampToValueAtTime(1e-4, t + 0.18);
      osc.connect(env);
      env.connect(gain);
      osc.start(t);
      osc.stop(t + 0.2);
    }
    playAnomalyAlert() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, gain } = bus;
      const t = ctx.currentTime;
      [0, 0.16].forEach((offset) => {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = "sawtooth";
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(1400, t + offset);
        osc.frequency.setValueAtTime(520, t + offset);
        osc.frequency.linearRampToValueAtTime(340, t + offset + 0.13);
        env.gain.setValueAtTime(1e-4, t + offset);
        env.gain.exponentialRampToValueAtTime(0.14, t + offset + 0.02);
        env.gain.exponentialRampToValueAtTime(1e-4, t + offset + 0.14);
        osc.connect(filter);
        filter.connect(env);
        env.connect(gain);
        osc.start(t + offset);
        osc.stop(t + offset + 0.15);
      });
    }
    playShieldVerified() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, gain } = bus;
      const t = ctx.currentTime;
      const fanfare = [392, 493.88, 587.33, 783.99, 987.77];
      fanfare.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = "triangle";
        const start = t + i * 0.09;
        osc.frequency.setValueAtTime(freq, start);
        env.gain.setValueAtTime(1e-4, start);
        env.gain.exponentialRampToValueAtTime(0.16, start + 0.03);
        env.gain.exponentialRampToValueAtTime(1e-4, start + 0.55);
        osc.connect(env);
        env.connect(gain);
        osc.start(start);
        osc.stop(start + 0.58);
      });
    }
    playUiClick() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, gain } = bus;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(640, t);
      osc.frequency.exponentialRampToValueAtTime(860, t + 0.04);
      env.gain.setValueAtTime(1e-4, t);
      env.gain.exponentialRampToValueAtTime(0.09, t + 8e-3);
      env.gain.exponentialRampToValueAtTime(1e-4, t + 0.05);
      osc.connect(env);
      env.connect(gain);
      osc.start(t);
      osc.stop(t + 0.055);
    }
  };

  // src/scenes/SimulationScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var SimulationScene = class extends import_phaser.default.Scene {
    physicsEngine;
    bgImage;
    starSprite;
    planetSprite;
    starfieldGfx;
    fieldGfx;
    fluxGfx;
    auroraGfx;
    alfvenLabel;
    starLabel;
    stars = [];
    centerX = 360;
    centerY = 360;
    maxOrbitPx = 220;
    elapsed = 0;
    constructor() {
      super({ key: "SimulationScene" });
    }
    bindEngine(engine) {
      this.physicsEngine = engine;
    }
    preload() {
      this.load.image("deep_space_bg", "assets/backgrounds/deep_space_bg.png");
      this.load.image("star_red_dwarf", "assets/sprites/star_red_dwarf.png");
      this.load.image("star_blue_subdwarf", "assets/sprites/star_blue_subdwarf.png");
      this.load.image("planet_rocky_core", "assets/sprites/planet_rocky_core.png");
      this.load.image("planet_ocean_shield", "assets/sprites/planet_ocean_shield.png");
      this.load.image("planet_lava_world", "assets/sprites/planet_lava_world.png");
    }
    create() {
      this.elapsed = 0;
      this.stars = [];
      for (let i = 0; i < 85; i++) {
        this.stars.push({
          x: Math.random(),
          y: Math.random(),
          r: 0.7 + Math.random() * 1.6,
          alpha: 0.25 + Math.random() * 0.65,
          phase: Math.random() * Math.PI * 2,
          speed: 0.8 + Math.random() * 1.8
        });
      }
      this.bgImage = this.add.image(0, 0, "deep_space_bg").setOrigin(0.5);
      this.starfieldGfx = this.add.graphics();
      this.fieldGfx = this.add.graphics();
      const sys = this.physicsEngine.getCurrentSystem();
      this.starSprite = this.add.image(this.centerX, this.centerY, sys.starTexture).setOrigin(0.5);
      this.fluxGfx = this.add.graphics();
      this.planetSprite = this.add.image(this.centerX + 140, this.centerY, sys.planetTexture).setOrigin(0.5);
      this.auroraGfx = this.add.graphics();
      this.alfvenLabel = this.add.text(0, 0, "ALFV\xC9N ZONE", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        color: "#00F5D4",
        backgroundColor: "rgba(11, 13, 42, 0.72)",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5);
      this.starLabel = this.add.text(0, 0, sys.starName.toUpperCase(), {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#DCE7FF",
        backgroundColor: "rgba(11, 13, 42, 0.68)",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5);
      this.physicsEngine.on("systemChanged", this.onSystemChanged, this);
      this.updateLayout(this.scale.width, this.scale.height);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
        this.physicsEngine.off("systemChanged", this.onSystemChanged, this);
      });
    }
    onSystemChanged() {
      if (!this.starSprite || !this.planetSprite) return;
      const sys = this.physicsEngine.getCurrentSystem();
      this.starSprite.setTexture(sys.starTexture);
      this.planetSprite.setTexture(sys.planetTexture);
      this.starLabel.setText(sys.starName.toUpperCase());
    }
    handleResize(gameSize) {
      this.updateLayout(gameSize.width, gameSize.height);
    }
    updateLayout(width, height) {
      const w = Math.max(320, width);
      const h = Math.max(320, height);
      this.bgImage.setPosition(w * 0.5, h * 0.5);
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setScale(bgScale);
      const isPortrait = h > w * 1.05 || w <= 780;
      if (isPortrait) {
        this.centerX = w * 0.5;
        this.centerY = Math.max(150, h * 0.28);
        this.maxOrbitPx = Math.min(w * 0.42, h * 0.19);
      } else {
        const consoleW = Math.min(430, Math.max(320, w * 0.37)) + 28;
        const availW = Math.max(260, w - consoleW);
        this.centerX = availW * 0.52;
        this.centerY = h * 0.53;
        this.maxOrbitPx = Math.min(availW * 0.42, (h - 90) * 0.41);
      }
      this.starSprite.setPosition(this.centerX, this.centerY);
      const starDisplaySize = Math.max(66, Math.min(120, this.maxOrbitPx * 0.44));
      this.starSprite.setScale(starDisplaySize / 256);
      const planetDisplaySize = Math.max(30, Math.min(54, this.maxOrbitPx * 0.21));
      this.planetSprite.setScale(planetDisplaySize / 256);
      this.starLabel.setPosition(this.centerX, this.centerY + starDisplaySize * 0.58 + 10);
    }
    radiusToPx(stellarRadii) {
      const t = (stellarRadii - 2) / 10;
      return this.maxOrbitPx * (0.34 + t * 0.66);
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.elapsed += dt;
      this.physicsEngine.step(dt);
      const st = this.physicsEngine.state;
      const sys = this.physicsEngine.getCurrentSystem();
      const targets = this.physicsEngine.getEffectiveTargets();
      this.starfieldGfx.clear();
      const w = this.scale.width;
      const h = this.scale.height;
      for (const s of this.stars) {
        const a = s.alpha * (0.65 + 0.35 * Math.sin(this.elapsed * s.speed + s.phase));
        this.starfieldGfx.fillStyle(14479103, a);
        this.starfieldGfx.fillCircle(s.x * w, s.y * h, s.r);
      }
      this.fieldGfx.clear();
      const starR = (this.starSprite.displayWidth || 88) * 0.5;
      const pulse = 1 + 0.04 * Math.sin(this.elapsed * 2.4);
      this.starSprite.setRotation(this.elapsed * 0.06);
      this.fieldGfx.fillStyle(sys.starColorHex, 0.08);
      this.fieldGfx.fillCircle(this.centerX, this.centerY, starR * 1.9 * pulse);
      this.fieldGfx.fillStyle(sys.starColorHex, 0.15);
      this.fieldGfx.fillCircle(this.centerX, this.centerY, starR * 1.38 * pulse);
      const alfvenPx = this.radiusToPx(sys.alfvenRadius);
      this.fieldGfx.fillStyle(62932, st.insideAlfven ? 0.075 : 0.03);
      this.fieldGfx.fillCircle(this.centerX, this.centerY, alfvenPx);
      const dashCount = 48;
      const alfvenColor = st.insideAlfven ? 62932 : 5420744;
      this.fieldGfx.lineStyle(st.insideAlfven ? 2.5 : 1.8, alfvenColor, st.insideAlfven ? 0.88 : 0.52);
      for (let i = 0; i < dashCount; i++) {
        const a0 = i / dashCount * Math.PI * 2 + this.elapsed * 0.08;
        const a1 = a0 + Math.PI * 2 / dashCount * 0.56;
        this.fieldGfx.beginPath();
        this.fieldGfx.arc(this.centerX, this.centerY, alfvenPx, a0, a1, false);
        this.fieldGfx.strokePath();
      }
      this.alfvenLabel.setPosition(this.centerX, this.centerY - alfvenPx - 12);
      const targetOrbitPx = this.radiusToPx(targets.orbit);
      this.fieldGfx.lineStyle(6, 10309341, 0.12);
      this.fieldGfx.strokeCircle(this.centerX, this.centerY, targetOrbitPx);
      const orbitPx = this.radiusToPx(st.orbitRadius);
      this.fieldGfx.lineStyle(1.5, 10991836, 0.35);
      this.fieldGfx.strokeCircle(this.centerX, this.centerY, orbitPx);
      const px = this.centerX + Math.cos(st.planetAngle) * orbitPx;
      const py = this.centerY + Math.sin(st.planetAngle) * orbitPx;
      this.planetSprite.setPosition(px, py);
      this.planetSprite.setRotation(st.planetAngle + Math.PI * 0.5);
      this.fluxGfx.clear();
      if (st.fluxIntensity > 0.04) {
        const intensity = st.fluxIntensity;
        const isAnomaly = st.anomaly.active;
        const primaryColor = isAnomaly ? 16731501 : 62932;
        const secondaryColor = isAnomaly ? 16758531 : 10309341;
        const dx = px - this.centerX;
        const dy = py - this.centerY;
        const dist = Math.max(1, Math.hypot(dx, dy));
        const ux = dx / dist;
        const uy = dy / dist;
        const nx = -uy;
        const ny = ux;
        const sx = this.centerX + ux * (starR * 0.82);
        const sy = this.centerY + uy * (starR * 0.82);
        const strands = [
          { amp: 16, freq: 2, width: 6.5, alpha: 0.28 * intensity, color: secondaryColor },
          { amp: -13, freq: 2.5, width: 4, alpha: 0.65 * intensity, color: primaryColor },
          { amp: 5, freq: 4, width: 2, alpha: 0.95 * intensity, color: 16777215 }
        ];
        const segments = 28;
        for (const strand of strands) {
          this.fluxGfx.lineStyle(strand.width, strand.color, strand.alpha);
          this.fluxGfx.beginPath();
          for (let i = 0; i <= segments; i++) {
            const t = i / segments;
            const arch = Math.sin(t * Math.PI);
            const wave = Math.sin(t * Math.PI * strand.freq - this.elapsed * (isAnomaly ? 12 : 5.5));
            const jitter = isAnomaly ? Math.sin(t * 24 + this.elapsed * 30) * 6 : 0;
            const offset = arch * (strand.amp * (0.65 + 0.35 * wave) + jitter);
            const x = sx + (px - sx) * t + nx * offset;
            const y = sy + (py - sy) * t + ny * offset;
            if (i === 0) this.fluxGfx.moveTo(x, y);
            else this.fluxGfx.lineTo(x, y);
          }
          this.fluxGfx.strokePath();
        }
        for (let p = 0; p < 5; p++) {
          const t = (this.elapsed * 0.85 + p * 0.2) % 1;
          const arch = Math.sin(t * Math.PI);
          const offset = arch * 8 * Math.sin(t * Math.PI * 2 - this.elapsed * 5.5);
          const bx = px + (sx - px) * t + nx * offset;
          const by = py + (sy - py) * t + ny * offset;
          this.fluxGfx.fillStyle(primaryColor, 0.9 * intensity);
          this.fluxGfx.fillCircle(bx, by, 3.5 + st.radioBurstPulse * 3);
        }
        const spotRadius = 10 + intensity * 12 + st.radioBurstPulse * 14;
        this.fluxGfx.fillStyle(secondaryColor, 0.35 * intensity);
        this.fluxGfx.fillCircle(sx, sy, spotRadius * 1.45);
        this.fluxGfx.fillStyle(primaryColor, 0.78 * intensity);
        this.fluxGfx.fillCircle(sx, sy, spotRadius * 0.8);
        this.fluxGfx.fillStyle(16777215, 0.9 * intensity);
        this.fluxGfx.fillCircle(sx, sy, spotRadius * 0.35);
      }
      this.auroraGfx.clear();
      const planetR = (this.planetSprite.displayWidth || 38) * 0.5;
      const shieldStrength = Math.min(1, st.dynamoStrength / 4.5);
      if (shieldStrength > 0.1) {
        const shieldR = planetR * (1.35 + shieldStrength * 0.75);
        this.auroraGfx.lineStyle(2, 62932, 0.18 + shieldStrength * 0.38);
        this.auroraGfx.strokeCircle(px, py, shieldR);
        this.auroraGfx.lineStyle(1.4, 10309341, 0.14 + shieldStrength * 0.32);
        this.auroraGfx.strokeCircle(px, py, shieldR * 1.24);
      }
      if (st.fluxActive) {
        const auroraR = planetR * (0.95 + st.radioBurstPulse * 0.55);
        const color = st.anomaly.active ? 16758531 : 62932;
        this.auroraGfx.lineStyle(3.2, color, 0.55 + st.radioBurstPulse * 0.45);
        this.auroraGfx.strokeCircle(px, py, auroraR);
        if (st.radioBurstPulse > 0.2) {
          const ringR = planetR * (1.2 + (1 - st.radioBurstPulse) * 2.4);
          this.auroraGfx.lineStyle(2, 10309341, st.radioBurstPulse * 0.65);
          this.auroraGfx.strokeCircle(px, py, ringR);
        }
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data/systems.ts
  var CONCEPTS = {
    alfven_zone: {
      id: "alfven_zone",
      title: "Alfv\xE9n Zone",
      tag: "MAGNETOSPHERE BOUNDARY",
      plainDefinition: `The Alfv\xE9n Zone is the magnetic "splash zone" around a star where the star's magnetic field is stronger than its solar wind. When a planet orbits inside this zone, magnetic waves can travel directly back to the star!`,
      realWorldConnection: "NASA's Parker Solar Probe became the first spacecraft to fly inside our own Sun's Alfv\xE9n Zone in 2021 to study how solar wind accelerates."
    },
    magnetic_flux_tube: {
      id: "magnetic_flux_tube",
      title: "Magnetic Flux Tube",
      tag: "STAR-PLANET CIRCUIT",
      plainDefinition: "A Magnetic Flux Tube is an invisible electric bridge made of connected magnetic field lines stretching between a planet and its host star. As the planet orbits, it acts like a giant cosmic generator pushing electric currents along the tube!",
      realWorldConnection: "In our own solar system, Jupiter and its volcanic moon Io share a massive magnetic flux tube carrying millions of amps of electricity!"
    },
    planetary_dynamo: {
      id: "planetary_dynamo",
      title: "Planetary Dynamo",
      tag: "PROTECTIVE SHIELD ENGINE",
      plainDefinition: "Deep inside a rocky planet, swirling liquid iron acts like a natural dynamo (electric generator) that creates a magnetic shield around the world. This shield deflects harsh space radiation and helps protect a planet's atmosphere.",
      realWorldConnection: "Earth's molten outer core creates a ~0.5 Gauss magnetic field that protects our atmosphere and powers the Northern and Southern Lights."
    },
    radio_aurora: {
      id: "radio_aurora",
      title: "Synchronized Radio Aurora",
      tag: "COSMIC LIGHTHOUSE SIGNAL",
      plainDefinition: "When electric currents from a Magnetic Flux Tube slam into the poles of both the planet and its star, they spark glowing auroras that broadcast repeating radio waves synced to the planet's orbit.",
      realWorldConnection: "Astronomers use giant radio telescope arrays on Earth (like the Very Large Array) to listen for these repeating radio bursts and confirm exoplanet magnetic shields from light-years away."
    },
    magnetic_anomaly: {
      id: "magnetic_anomaly",
      title: "Magnetic Anomaly Spike",
      tag: "SOLAR WEATHER SURGE",
      plainDefinition: "Active stars occasionally unleash sudden bursts of magnetic energy along the flux tube. These voltage spikes temporarily shift the aurora's radio frequency and power, so astronomers must quickly retune their receivers to keep signal lock!",
      realWorldConnection: "Space-weather forecasters monitor similar solar flares and geomagnetic storms around our Sun to protect satellites and power grids on Earth."
    }
  };
  var EXOPLANET_SYSTEMS = [
    {
      id: "yz_ceti_b",
      index: 0,
      name: "YZ Ceti b",
      starName: "YZ Ceti",
      starType: "Calm Red Dwarf (M4.5V)",
      distanceLy: 12.1,
      starTexture: "star_red_dwarf",
      planetTexture: "planet_rocky_core",
      starColorHex: 16743234,
      auroraColorHex: 62932,
      alfvenRadius: 6.4,
      targetOrbit: 4.6,
      orbitTolerance: 0.75,
      minDynamoForFlux: 1.4,
      targetDynamo: 2.4,
      dynamoTolerance: 0.55,
      targetFreq: 165,
      freqTolerance: 18,
      startOrbit: 9.6,
      startDynamo: 0.4,
      startFreq: 110,
      basePeriodDays: 2.02,
      hasAnomalies: false,
      anomalyIntervalSec: 999,
      anomalyDurationSec: 0,
      anomalyFreqShift: 0,
      anomalyDynamoShift: 0,
      mapX: 0.14,
      mapY: 0.62,
      briefing: "A rocky Earth-sized exoplanet only 12 light-years away\u2014one of the strongest real-world candidates for star-planet radio bursts!",
      discoverySummary: "You locked onto repeating radio bursts synced to YZ Ceti b's 2-day orbit, confirming a glowing star-planet magnetic flux bridge!",
      realWorldInsight: "In 2023, astronomers using the Very Large Array detected repeating radio signals from YZ Ceti that match the orbital period of YZ Ceti b."
    },
    {
      id: "proxima_d",
      index: 1,
      name: "Proxima Centauri d",
      starName: "Proxima Centauri",
      starType: "Flare Red Dwarf (M5.5V)",
      distanceLy: 4.24,
      starTexture: "star_red_dwarf",
      planetTexture: "planet_rocky_core",
      starColorHex: 16736822,
      auroraColorHex: 62932,
      alfvenRadius: 5.8,
      targetOrbit: 4,
      orbitTolerance: 0.65,
      minDynamoForFlux: 1.8,
      targetDynamo: 3.1,
      dynamoTolerance: 0.48,
      targetFreq: 215,
      freqTolerance: 16,
      startOrbit: 8.8,
      startDynamo: 0.7,
      startFreq: 130,
      basePeriodDays: 1.65,
      hasAnomalies: false,
      anomalyIntervalSec: 999,
      anomalyDurationSec: 0,
      anomalyFreqShift: 0,
      anomalyDynamoShift: 0,
      mapX: 0.33,
      mapY: 0.34,
      briefing: "Orbiting our closest neighboring star, this lightweight rocky world faces intense stellar wind and needs a strong dynamo to hold its shield.",
      discoverySummary: "Shield confirmed! Proxima Centauri d's 3.1 Gauss planetary dynamo cuts cleanly through the red dwarf's Alfv\xE9n Zone.",
      realWorldInsight: "Red dwarfs are the most common stars in our galaxy, so checking whether close-in rocky worlds keep magnetic shields is key to finding habitable planets."
    },
    {
      id: "trappist_1b",
      index: 2,
      name: "TRAPPIST-1 b",
      starName: "TRAPPIST-1",
      starType: "Ultra-Cool Dwarf (M8V)",
      distanceLy: 40.7,
      starTexture: "star_red_dwarf",
      planetTexture: "planet_ocean_shield",
      starColorHex: 16734830,
      auroraColorHex: 10309341,
      alfvenRadius: 5.5,
      targetOrbit: 3.6,
      orbitTolerance: 0.6,
      minDynamoForFlux: 2,
      targetDynamo: 3.4,
      dynamoTolerance: 0.46,
      targetFreq: 185,
      freqTolerance: 15,
      startOrbit: 8.4,
      startDynamo: 0.9,
      startFreq: 250,
      basePeriodDays: 1.51,
      hasAnomalies: true,
      anomalyIntervalSec: 11,
      anomalyDurationSec: 4.5,
      anomalyFreqShift: 36,
      anomalyDynamoShift: 0.7,
      mapX: 0.52,
      mapY: 0.66,
      briefing: "Part of a famous 7-planet system! Watch out for Magnetic Anomaly Spikes\u2014sudden voltage surges that momentarily shift the radio signal.",
      discoverySummary: "You rode out the magnetic anomaly spikes and verified TRAPPIST-1 b's resonant flux tube!",
      realWorldInsight: "Because TRAPPIST-1 is barely larger than Jupiter, its planets orbit extraordinarily close and experience dramatic magnetic coupling."
    },
    {
      id: "kepler_78b",
      index: 3,
      name: "Kepler-78 b",
      starName: "Kepler-78",
      starType: "Active Young Star (G/K)",
      distanceLy: 407,
      starTexture: "star_blue_subdwarf",
      planetTexture: "planet_lava_world",
      starColorHex: 3725823,
      auroraColorHex: 62932,
      alfvenRadius: 5.2,
      targetOrbit: 3.1,
      orbitTolerance: 0.55,
      minDynamoForFlux: 2.3,
      targetDynamo: 3.9,
      dynamoTolerance: 0.44,
      targetFreq: 255,
      freqTolerance: 14,
      startOrbit: 7.8,
      startDynamo: 1,
      startFreq: 120,
      basePeriodDays: 0.85,
      hasAnomalies: true,
      anomalyIntervalSec: 9.5,
      anomalyDurationSec: 4.8,
      anomalyFreqShift: -42,
      anomalyDynamoShift: 0.8,
      mapX: 0.72,
      mapY: 0.3,
      briefing: "An ultra-short-period lava world whipping around a magnetized star in less than a day! Expect brisk anomaly surges.",
      discoverySummary: "Incredible tuning! Kepler-78 b's superheated iron core drives a blazing turquoise flux bridge despite extreme stellar surges.",
      realWorldInsight: "Ultra-short-period rocky planets can generate electric currents thousands of times stronger than Earth's auroras."
    },
    {
      id: "gliese_887c",
      index: 4,
      name: "Gliese 887 c",
      starName: "Gliese 887",
      starType: "Magnetized Subdwarf",
      distanceLy: 10.7,
      starTexture: "star_blue_subdwarf",
      planetTexture: "planet_ocean_shield",
      starColorHex: 58879,
      auroraColorHex: 62932,
      alfvenRadius: 5,
      targetOrbit: 2.9,
      orbitTolerance: 0.52,
      minDynamoForFlux: 2.6,
      targetDynamo: 4.3,
      dynamoTolerance: 0.42,
      targetFreq: 280,
      freqTolerance: 14,
      startOrbit: 8.6,
      startDynamo: 1.1,
      startFreq: 105,
      basePeriodDays: 1.12,
      hasAnomalies: true,
      anomalyIntervalSec: 8.5,
      anomalyDurationSec: 5,
      anomalyFreqShift: -48,
      anomalyDynamoShift: -0.9,
      mapX: 0.88,
      mapY: 0.58,
      briefing: "Final survey target! A super-Earth bathed in an active star's high-voltage Alfv\xE9n Zone. Master the surges to complete the Galactic Magnetosphere Survey!",
      discoverySummary: "Survey complete! You decoded Gliese 887 c's super-aurora and mapped protective planetary shields across five alien star systems!",
      realWorldInsight: "Future radio observatories like the Square Kilometre Array will use these exact frequency-matching methods to search for shielded Earth-like worlds."
    }
  ];

  // src/sim/PhysicsEngine.ts
  var SAVE_KEY = "aurora_flux_tuner_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedIndex: 0,
    verifiedIds: [],
    seenConcepts: [],
    tutorialCompleted: false,
    score: 0
  };
  var PhysicsEngine = class extends eventemitter3_default {
    state;
    save = structuredClone(DEFAULT_SAVE);
    prevInsideAlfven = false;
    prevFluxActive = false;
    prevBurstPhase = 0;
    verifiedThisRun = false;
    unsubscribeAutoSave;
    constructor() {
      super();
      const sys = EXOPLANET_SYSTEMS[0];
      this.state = {
        screen: "title",
        systemIndex: 0,
        orbitRadius: sys.startOrbit,
        dynamoStrength: sys.startDynamo,
        receiverFreq: sys.startFreq,
        planetAngle: 0.4,
        insideAlfven: false,
        fluxActive: false,
        fluxIntensity: 0,
        signalMatch: 0,
        lockProgress: 0,
        orbitMatch: 0,
        dynamoMatch: 0,
        freqMatch: 0,
        orbitalPeriodDays: this.computeOrbitalPeriod(sys, sys.startOrbit),
        radioBurstPulse: 0,
        anomaly: {
          active: false,
          timer: 0,
          cooldown: sys.anomalyIntervalSec,
          freqDelta: 0,
          dynamoDelta: 0
        },
        tutorialStep: 0,
        paused: false,
        score: 0,
        verifiedCount: 0,
        totalSystems: EXOPLANET_SYSTEMS.length
      };
    }
    async initPersistence() {
      const loaded = await loadState(SAVE_KEY, DEFAULT_SAVE);
      this.save = {
        ...structuredClone(DEFAULT_SAVE),
        ...loaded,
        unlockedIndex: Number.isFinite(loaded?.unlockedIndex) ? Math.max(0, Math.min(EXOPLANET_SYSTEMS.length - 1, loaded.unlockedIndex)) : 0,
        verifiedIds: Array.isArray(loaded?.verifiedIds) ? loaded.verifiedIds : [],
        seenConcepts: Array.isArray(loaded?.seenConcepts) ? loaded.seenConcepts : [],
        score: Number.isFinite(loaded?.score) ? loaded.score : 0,
        tutorialCompleted: Boolean(loaded?.tutorialCompleted)
      };
      this.state.score = this.save.score;
      this.state.verifiedCount = this.save.verifiedIds.length;
      this.state.tutorialStep = this.save.tutorialCompleted ? 3 : 0;
      this.unsubscribeAutoSave = registerAutoSave(() => ({
        [SAVE_KEY]: this.save
      }), { intervalMs: 12e3 });
    }
    dispose() {
      this.unsubscribeAutoSave?.();
    }
    getCurrentSystem() {
      return EXOPLANET_SYSTEMS[this.state.systemIndex] ?? EXOPLANET_SYSTEMS[0];
    }
    getEffectiveTargets() {
      const sys = this.getCurrentSystem();
      const anom = this.state.anomaly;
      return {
        orbit: sys.targetOrbit,
        dynamo: Math.max(0.4, Math.min(4.9, sys.targetDynamo + (anom.active ? anom.dynamoDelta : 0))),
        freq: Math.max(65, Math.min(315, sys.targetFreq + (anom.active ? anom.freqDelta : 0)))
      };
    }
    startGame() {
      this.state.screen = "playing";
      this.state.paused = false;
      this.selectSystem(this.state.systemIndex);
    }
    selectSystem(index) {
      const clamped = Math.max(0, Math.min(EXOPLANET_SYSTEMS.length - 1, index));
      const sys = EXOPLANET_SYSTEMS[clamped];
      this.state.systemIndex = clamped;
      this.state.orbitRadius = sys.startOrbit;
      this.state.dynamoStrength = sys.startDynamo;
      this.state.receiverFreq = sys.startFreq;
      this.state.lockProgress = 0;
      this.state.fluxIntensity = 0;
      this.state.signalMatch = 0;
      this.state.anomaly = {
        active: false,
        timer: 0,
        cooldown: sys.hasAnomalies ? sys.anomalyIntervalSec * 0.7 : 999,
        freqDelta: 0,
        dynamoDelta: 0
      };
      this.prevInsideAlfven = false;
      this.prevFluxActive = false;
      this.verifiedThisRun = false;
      this.state.tutorialStep = clamped === 0 && !this.save.tutorialCompleted ? 0 : 3;
      this.recomputeMetrics(0);
      this.emit("systemChanged", sys);
      this.emit("stateChanged", this.state, sys);
    }
    setControls(orbit, dynamo, freq) {
      this.state.orbitRadius = Math.max(2, Math.min(12, Math.round(orbit * 10) / 10));
      this.state.dynamoStrength = Math.max(0.2, Math.min(5, Math.round(dynamo * 10) / 10));
      this.state.receiverFreq = Math.max(60, Math.min(320, Math.round(freq)));
      this.recomputeMetrics(0);
      this.emit("stateChanged", this.state, this.getCurrentSystem());
    }
    setPaused(paused) {
      this.state.paused = paused;
    }
    triggerConcept(id) {
      if (!this.save.seenConcepts.includes(id)) {
        this.save.seenConcepts.push(id);
        void saveState(SAVE_KEY, this.save);
        this.emit("conceptDiscovered", id);
      }
    }
    step(dtSeconds) {
      const dt = Math.min(Math.max(dtSeconds, 0), 0.1);
      const sys = this.getCurrentSystem();
      if (this.state.screen === "title") {
        this.state.orbitRadius = 4.6;
        this.state.dynamoStrength = 2.8;
        this.state.insideAlfven = true;
        this.state.fluxActive = true;
        this.state.fluxIntensity = 0.88;
        this.state.planetAngle = (this.state.planetAngle + dt * 0.65) % (Math.PI * 2);
        this.state.radioBurstPulse = Math.pow(Math.max(0, Math.sin(this.state.planetAngle * 2)), 4);
        return;
      }
      if (this.state.paused) return;
      const period = this.computeOrbitalPeriod(sys, this.state.orbitRadius);
      this.state.orbitalPeriodDays = period;
      const angularSpeed = Math.PI * 2 / Math.max(2.2, period * 3.1);
      this.state.planetAngle = (this.state.planetAngle + dt * angularSpeed) % (Math.PI * 2);
      const burstPhase = this.state.planetAngle * 2 % (Math.PI * 2);
      this.state.radioBurstPulse = Math.pow(Math.max(0, Math.sin(burstPhase)), 5);
      if (this.prevBurstPhase > Math.PI * 1.5 && burstPhase < Math.PI * 0.5 && this.state.fluxActive) {
        this.emit("radioBurstPing", this.state.signalMatch);
      }
      this.prevBurstPhase = burstPhase;
      if (sys.hasAnomalies && this.state.fluxActive && !this.verifiedThisRun) {
        if (this.state.anomaly.active) {
          this.state.anomaly.timer -= dt;
          if (this.state.anomaly.timer <= 0) {
            this.state.anomaly.active = false;
            this.state.anomaly.freqDelta = 0;
            this.state.anomaly.dynamoDelta = 0;
            this.state.anomaly.cooldown = sys.anomalyIntervalSec;
          }
        } else {
          this.state.anomaly.cooldown -= dt;
          if (this.state.anomaly.cooldown <= 0) {
            this.state.anomaly.active = true;
            this.state.anomaly.timer = sys.anomalyDurationSec;
            this.state.anomaly.freqDelta = sys.anomalyFreqShift;
            this.state.anomaly.dynamoDelta = sys.anomalyDynamoShift;
            this.emit("anomalyStarted", sys);
            this.triggerConcept("magnetic_anomaly");
          }
        }
      }
      this.recomputeMetrics(dt);
      this.emit("stateChanged", this.state, sys);
    }
    computeOrbitalPeriod(sys, orbitR) {
      return Math.max(0.25, sys.basePeriodDays * Math.pow(orbitR / 4, 1.5));
    }
    recomputeMetrics(dt) {
      const sys = this.getCurrentSystem();
      const targets = this.getEffectiveTargets();
      const insideAlfven = this.state.orbitRadius <= sys.alfvenRadius;
      this.state.insideAlfven = insideAlfven;
      if (insideAlfven && !this.prevInsideAlfven && this.state.screen === "playing") {
        this.emit("alfvenEntered");
        this.triggerConcept("alfven_zone");
        if (this.state.tutorialStep === 0) {
          this.state.tutorialStep = 1;
        }
      }
      this.prevInsideAlfven = insideAlfven;
      const fluxActive = insideAlfven && this.state.dynamoStrength >= sys.minDynamoForFlux;
      this.state.fluxActive = fluxActive;
      if (fluxActive && !this.prevFluxActive && this.state.screen === "playing") {
        this.emit("fluxIgnited");
        this.triggerConcept("magnetic_flux_tube");
        if (this.state.tutorialStep === 1) {
          this.state.tutorialStep = 2;
        }
      }
      this.prevFluxActive = fluxActive;
      const targetFlux = fluxActive ? Math.min(1, 0.35 + this.state.dynamoStrength / 5 * 0.65) : insideAlfven ? 0.14 : 0;
      this.state.fluxIntensity += (targetFlux - this.state.fluxIntensity) * Math.min(1, dt > 0 ? dt * 6 : 1);
      const orbitErr = Math.abs(this.state.orbitRadius - targets.orbit) / (sys.orbitTolerance * 2.2);
      const dynamoErr = Math.abs(this.state.dynamoStrength - targets.dynamo) / (sys.dynamoTolerance * 2.2);
      const freqErr = Math.abs(this.state.receiverFreq - targets.freq) / (sys.freqTolerance * 2.4);
      this.state.orbitMatch = Math.max(0, 1 - orbitErr);
      this.state.dynamoMatch = Math.max(0, 1 - dynamoErr);
      this.state.freqMatch = Math.max(0, 1 - freqErr);
      if (!fluxActive) {
        this.state.signalMatch = insideAlfven ? this.state.orbitMatch * 0.25 : 0;
      } else {
        this.state.signalMatch = this.state.orbitMatch * 0.34 + this.state.dynamoMatch * 0.33 + this.state.freqMatch * 0.33;
      }
      if (dt > 0 && !this.verifiedThisRun && this.state.screen === "playing") {
        if (fluxActive && this.state.signalMatch >= 0.78) {
          const rate = 22 + (this.state.signalMatch - 0.78) * 90;
          this.state.lockProgress = Math.min(100, this.state.lockProgress + dt * rate);
          if (this.state.lockProgress >= 35 && !this.save.seenConcepts.includes("radio_aurora")) {
            this.triggerConcept("radio_aurora");
          }
        } else {
          const decay = this.state.anomaly.active ? 10 : 6;
          this.state.lockProgress = Math.max(0, this.state.lockProgress - dt * decay);
        }
        if (this.state.lockProgress >= 100) {
          this.handleSystemVerified(sys);
        }
      }
    }
    handleSystemVerified(sys) {
      this.verifiedThisRun = true;
      this.state.anomaly.active = false;
      this.state.tutorialStep = 3;
      if (!this.save.verifiedIds.includes(sys.id)) {
        this.save.verifiedIds.push(sys.id);
        this.save.score += 250 + sys.index * 100;
      }
      if (sys.index === 0) {
        this.save.tutorialCompleted = true;
      }
      if (sys.index + 1 < EXOPLANET_SYSTEMS.length && this.save.unlockedIndex < sys.index + 1) {
        this.save.unlockedIndex = sys.index + 1;
      }
      this.state.score = this.save.score;
      this.state.verifiedCount = this.save.verifiedIds.length;
      void saveState(SAVE_KEY, this.save);
      const allComplete = this.save.verifiedIds.length >= EXOPLANET_SYSTEMS.length;
      this.emit("systemVerified", sys, allComplete);
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    physics;
    sound;
    // Main HUD elements
    titleOverlay = document.getElementById("title-overlay");
    topHud = document.getElementById("top-hud");
    tunerConsole = document.getElementById("tuner-console");
    tutorialBanner = document.getElementById("tutorial-banner");
    anomalyBanner = document.getElementById("anomaly-banner");
    hudSysIndex = document.getElementById("hud-sys-index");
    hudSysName = document.getElementById("hud-sys-name");
    hudLockPct = document.getElementById("hud-lock-pct");
    hudLockFill = document.getElementById("hud-lock-fill");
    hudAlfvenPill = document.getElementById("hud-alfven-pill");
    telPeriod = document.getElementById("tel-period");
    telFlux = document.getElementById("tel-flux");
    telMatch = document.getElementById("tel-match");
    sliderOrbit = document.getElementById("slider-orbit");
    sliderDynamo = document.getElementById("slider-dynamo");
    sliderFreq = document.getElementById("slider-freq");
    valOrbit = document.getElementById("val-orbit");
    valDynamo = document.getElementById("val-dynamo");
    valFreq = document.getElementById("val-freq");
    cardOrbit = document.getElementById("card-orbit");
    cardDynamo = document.getElementById("card-dynamo");
    cardFreq = document.getElementById("card-freq");
    // Tutorial
    tutStepTag = document.getElementById("tut-step-tag");
    tutTitle = document.getElementById("tut-title");
    tutBody = document.getElementById("tut-body");
    tutorialHidden = false;
    // Modals
    conceptModal = document.getElementById("concept-modal");
    conceptTag = document.getElementById("concept-tag");
    conceptTitle = document.getElementById("concept-title");
    conceptBody = document.getElementById("concept-body");
    conceptFact = document.getElementById("concept-fact");
    starchartModal = document.getElementById("starchart-modal");
    systemsList = document.getElementById("systems-list");
    starChartCanvas = document.getElementById("star-chart-canvas");
    glossaryModal = document.getElementById("glossary-modal");
    glossaryList = document.getElementById("glossary-list");
    victoryModal = document.getElementById("victory-modal");
    victoryTag = document.getElementById("victory-tag");
    victoryTitle = document.getElementById("victory-title");
    victoryBody = document.getElementById("victory-body");
    victoryFact = document.getElementById("victory-fact");
    btnVictoryNext = document.getElementById("btn-victory-next");
    btnMute = document.getElementById("btn-mute");
    scopeCanvas = document.getElementById("scope-canvas");
    scopeCtx = null;
    scopePhase = 0;
    constructor(physics, sound) {
      this.physics = physics;
      this.sound = sound;
      this.scopeCtx = this.scopeCanvas.getContext("2d");
      this.bindDomEvents();
      this.bindPhysicsEvents();
      this.populateGlossary();
      this.updateMuteButton();
    }
    bindDomEvents() {
      const startBtn = document.getElementById("btn-start");
      const handleStart = () => {
        this.sound.unlockAndStartBgm();
        this.sound.playUiClick();
        this.enterGameplay();
      };
      startBtn.addEventListener("click", handleStart);
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) {
          handleStart();
        }
      });
      const onSliderChange = (source) => {
        this.sound.unlockAndStartBgm();
        const orbit = parseFloat(this.sliderOrbit.value);
        const dynamo = parseFloat(this.sliderDynamo.value);
        const freq = parseFloat(this.sliderFreq.value);
        this.physics.setControls(orbit, dynamo, freq);
        const norm = source === "orbit" ? (orbit - 2) / 10 : source === "dynamo" ? (dynamo - 0.2) / 4.8 : (freq - 60) / 260;
        this.sound.playSliderTick(norm);
      };
      this.sliderOrbit.addEventListener("input", () => onSliderChange("orbit"));
      this.sliderDynamo.addEventListener("input", () => onSliderChange("dynamo"));
      this.sliderFreq.addEventListener("input", () => onSliderChange("freq"));
      document.querySelectorAll("[data-concept]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.sound.unlockAndStartBgm();
          this.sound.playUiClick();
          const id = btn.dataset.concept;
          if (id && CONCEPTS[id]) {
            this.openConceptModal(id);
          }
        });
      });
      document.getElementById("btn-concept-ok").addEventListener("click", () => {
        this.sound.playUiClick();
        this.conceptModal.classList.add("hidden");
        this.physics.setPaused(false);
      });
      document.getElementById("btn-starchart").addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playUiClick();
        this.openStarChart();
      });
      document.getElementById("btn-starchart-close").addEventListener("click", () => {
        this.sound.playUiClick();
        this.starchartModal.classList.add("hidden");
        this.physics.setPaused(false);
      });
      document.getElementById("btn-glossary").addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playUiClick();
        this.glossaryModal.classList.remove("hidden");
        this.physics.setPaused(true);
      });
      document.getElementById("btn-glossary-close").addEventListener("click", () => {
        this.sound.playUiClick();
        this.glossaryModal.classList.add("hidden");
        this.physics.setPaused(false);
      });
      this.btnMute.addEventListener("click", () => {
        this.sound.toggleMute();
        this.updateMuteButton();
      });
      document.getElementById("btn-tut-skip").addEventListener("click", () => {
        this.sound.playUiClick();
        this.tutorialHidden = true;
        this.tutorialBanner.classList.add("hidden");
      });
      document.getElementById("btn-victory-chart").addEventListener("click", () => {
        this.sound.playUiClick();
        this.victoryModal.classList.add("hidden");
        this.openStarChart();
      });
      this.btnVictoryNext.addEventListener("click", () => {
        this.sound.playUiClick();
        this.victoryModal.classList.add("hidden");
        this.physics.setPaused(false);
        const nextIdx = (this.physics.state.systemIndex + 1) % EXOPLANET_SYSTEMS.length;
        this.physics.selectSystem(nextIdx);
      });
    }
    bindPhysicsEvents() {
      this.physics.on("stateChanged", (state, sys) => {
        this.syncHud(state, sys);
      });
      this.physics.on("systemChanged", (sys) => {
        this.syncSlidersFromState();
        this.syncHud(this.physics.state, sys);
      });
      this.physics.on("alfvenEntered", () => {
        this.sound.playAlfvenEnter();
      });
      this.physics.on("fluxIgnited", () => {
        this.sound.playFluxIgnite();
      });
      this.physics.on("radioBurstPing", (match) => {
        if (match > 0.45) {
          this.sound.playRadioPing(match);
        }
      });
      this.physics.on("anomalyStarted", () => {
        this.sound.playAnomalyAlert();
      });
      this.physics.on("conceptDiscovered", (conceptId) => {
        if (this.physics.state.screen === "playing") {
          this.openConceptModal(conceptId);
        }
      });
      this.physics.on("systemVerified", (sys, allComplete) => {
        this.sound.playShieldVerified();
        this.openVictoryModal(sys, allComplete);
      });
    }
    enterGameplay() {
      this.titleOverlay.classList.add("hidden");
      this.topHud.classList.remove("hidden");
      this.tunerConsole.classList.remove("hidden");
      this.physics.startGame();
      this.syncSlidersFromState();
      this.syncHud(this.physics.state, this.physics.getCurrentSystem());
    }
    syncSlidersFromState() {
      const st = this.physics.state;
      this.sliderOrbit.value = st.orbitRadius.toFixed(1);
      this.sliderDynamo.value = st.dynamoStrength.toFixed(1);
      this.sliderFreq.value = String(Math.round(st.receiverFreq));
    }
    updateMuteButton() {
      const muted = this.sound.isMuted();
      this.btnMute.textContent = muted ? "Sound: Off" : "Sound: On";
      this.btnMute.classList.toggle("active-glow", !muted);
    }
    syncHud(st, sys) {
      this.hudSysIndex.textContent = `SYSTEM ${sys.index + 1} / ${EXOPLANET_SYSTEMS.length}`;
      this.hudSysName.textContent = sys.name;
      const pct = Math.round(st.lockProgress);
      this.hudLockPct.textContent = `${pct}%`;
      this.hudLockFill.style.width = `${pct}%`;
      this.valOrbit.textContent = `${st.orbitRadius.toFixed(1)} R\u2605`;
      this.valDynamo.textContent = `${st.dynamoStrength.toFixed(1)} G`;
      this.valFreq.textContent = `${Math.round(st.receiverFreq)} MHz`;
      this.telPeriod.textContent = `${st.orbitalPeriodDays.toFixed(2)} d`;
      this.telFlux.textContent = st.fluxActive ? st.anomaly.active ? "SURGE!" : "ACTIVE" : "OFFLINE";
      this.telFlux.style.color = st.fluxActive ? st.anomaly.active ? "#FFB703" : "#00F5D4" : "#A7B8DC";
      this.telMatch.textContent = `${Math.round(st.signalMatch * 100)}%`;
      this.telMatch.style.color = st.signalMatch >= 0.78 ? "#00F5D4" : "#FFFFFF";
      if (st.anomaly.active) {
        this.hudAlfvenPill.textContent = "ANOMALY SURGE!";
        this.hudAlfvenPill.className = "status-pill danger";
      } else if (st.fluxActive) {
        this.hudAlfvenPill.textContent = "FLUX TUBE LINKED";
        this.hudAlfvenPill.className = "status-pill ok";
      } else if (st.insideAlfven) {
        this.hudAlfvenPill.textContent = "IN ALFV\xC9N ZONE";
        this.hudAlfvenPill.className = "status-pill warn";
      } else {
        this.hudAlfvenPill.textContent = "OUTSIDE ALFV\xC9N ZONE";
        this.hudAlfvenPill.className = "status-pill";
      }
      this.anomalyBanner.classList.toggle("hidden", !st.anomaly.active || st.screen !== "playing");
      const showTutorial = st.screen === "playing" && !this.tutorialHidden && !st.anomaly.active && st.tutorialStep < 3;
      this.tutorialBanner.classList.toggle("hidden", !showTutorial);
      this.cardOrbit.classList.toggle("highlight", showTutorial && st.tutorialStep === 0);
      this.cardDynamo.classList.toggle("highlight", showTutorial && st.tutorialStep === 1);
      this.cardFreq.classList.toggle("highlight", showTutorial && st.tutorialStep === 2);
      this.cardOrbit.classList.toggle("locked-match", st.orbitMatch > 0.8);
      this.cardDynamo.classList.toggle("locked-match", st.dynamoMatch > 0.8);
      this.cardFreq.classList.toggle("locked-match", st.freqMatch > 0.8);
      if (showTutorial) {
        if (st.tutorialStep === 0) {
          this.tutStepTag.textContent = "STEP 1 OF 3 \u2022 ORBIT";
          this.tutTitle.textContent = "Enter the Alfv\xE9n Zone";
          this.tutBody.textContent = `Slide Orbital Distance inward below ${sys.alfvenRadius.toFixed(1)} R\u2605 so the exoplanet crosses inside the glowing dashed turquoise ring.`;
        } else if (st.tutorialStep === 1) {
          this.tutStepTag.textContent = "STEP 2 OF 3 \u2022 DYNAMO";
          this.tutTitle.textContent = "Ignite the Magnetic Flux Tube";
          this.tutBody.textContent = `Raise Dynamo Strength above ${sys.minDynamoForFlux.toFixed(1)} G to power the planet's molten-iron shield and bridge electric plasma to the star!`;
        } else {
          this.tutStepTag.textContent = "STEP 3 OF 3 \u2022 RADIO LOCK";
          this.tutTitle.textContent = "Match the Radio Aurora Wave";
          this.tutBody.textContent = "Fine-tune Orbital Distance, Dynamo Strength, and Receiver Frequency until the cyan wave overlaps the dashed violet target wave and Shield Lock hits 100%!";
        }
      }
    }
    renderOscilloscope(dt) {
      const ctx = this.scopeCtx;
      if (!ctx || this.tunerConsole.classList.contains("hidden")) return;
      const rect = this.scopeCanvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(120, Math.floor(rect.width * dpr));
      const h = Math.max(60, Math.floor(rect.height * dpr));
      if (this.scopeCanvas.width !== w || this.scopeCanvas.height !== h) {
        this.scopeCanvas.width = w;
        this.scopeCanvas.height = h;
      }
      const st = this.physics.state;
      const targets = this.physics.getEffectiveTargets();
      this.scopePhase += dt * 3.4;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(0, 245, 212, 0.10)";
      ctx.lineWidth = 1;
      const cols = 8;
      const rows = 4;
      for (let c = 1; c < cols; c++) {
        const x = c / cols * w;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let r = 1; r < rows; r++) {
        const y = r / rows * h;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      const midY = h * 0.54;
      const maxAmp = h * 0.34;
      const targetCycles = 1.6 + (12 - targets.orbit) * 0.28;
      const targetAmp = maxAmp * (0.28 + targets.dynamo / 5 * 0.72);
      const targetCarrier = 2.2 + (targets.freq - 60) / 260 * 7.5;
      ctx.save();
      ctx.setLineDash([6 * dpr, 4 * dpr]);
      ctx.strokeStyle = st.anomaly.active ? "#FFB703" : "#C77DFF";
      ctx.lineWidth = 2.2 * dpr;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const u = x / w;
        const envelope = 0.35 + 0.65 * Math.pow(Math.abs(Math.sin(u * Math.PI * targetCycles - this.scopePhase * 0.45)), 1.6);
        const y = midY - Math.sin(u * Math.PI * 2 * targetCarrier - this.scopePhase) * targetAmp * envelope;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
      const playerCycles = 1.6 + (12 - st.orbitRadius) * 0.28;
      const playerAmp = st.fluxActive ? maxAmp * (0.28 + st.dynamoStrength / 5 * 0.72) : maxAmp * 0.08;
      const playerCarrier = 2.2 + (st.receiverFreq - 60) / 260 * 7.5;
      ctx.save();
      ctx.strokeStyle = st.signalMatch >= 0.78 ? "#00F5D4" : "#4CC9F0";
      ctx.shadowColor = "#00F5D4";
      ctx.shadowBlur = (st.signalMatch >= 0.78 ? 10 : 4) * dpr;
      ctx.lineWidth = 2.5 * dpr;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const u = x / w;
        const envelope = st.fluxActive ? 0.35 + 0.65 * Math.pow(Math.abs(Math.sin(u * Math.PI * playerCycles - this.scopePhase * 0.45)), 1.6) : 1;
        const noise = st.fluxActive ? 0 : Math.sin(x * 0.7 + this.scopePhase * 5) * 3 * dpr;
        const y = midY - Math.sin(u * Math.PI * 2 * playerCarrier - this.scopePhase) * playerAmp * envelope + noise;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }
    openConceptModal(id) {
      const entry = CONCEPTS[id];
      if (!entry) return;
      this.conceptTag.textContent = entry.tag;
      this.conceptTitle.textContent = entry.title;
      this.conceptBody.textContent = entry.plainDefinition;
      this.conceptFact.textContent = `Real-World Astronomy: ${entry.realWorldConnection}`;
      this.conceptModal.classList.remove("hidden");
      this.physics.setPaused(true);
    }
    openStarChart() {
      this.physics.setPaused(true);
      this.starchartModal.classList.remove("hidden");
      this.renderStarChartCanvas();
      this.systemsList.innerHTML = "";
      const unlocked = this.physics.save.unlockedIndex;
      const verified = new Set(this.physics.save.verifiedIds);
      EXOPLANET_SYSTEMS.forEach((sys) => {
        const isUnlocked = sys.index <= unlocked;
        const isVerified = verified.has(sys.id);
        const isCurrent = sys.index === this.physics.state.systemIndex;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `system-item${isCurrent ? " current" : ""}${isVerified ? " verified" : ""}`;
        btn.disabled = !isUnlocked;
        const badgeText = isVerified ? "VERIFIED" : isUnlocked ? "UNLOCKED" : "LOCKED";
        btn.innerHTML = `
        <div class="system-item-head">
          <span class="system-item-name">${sys.name}</span>
          <span class="system-item-badge${isVerified ? " done" : ""}">${badgeText}</span>
        </div>
        <div class="system-item-desc">${sys.starType} \u2022 ${sys.distanceLy} ly${sys.hasAnomalies ? " \u2022 \u26A1 Anomalies" : ""}</div>
      `;
        btn.addEventListener("click", () => {
          this.sound.playUiClick();
          this.starchartModal.classList.add("hidden");
          this.physics.setPaused(false);
          this.physics.selectSystem(sys.index);
        });
        this.systemsList.appendChild(btn);
      });
    }
    renderStarChartCanvas() {
      const ctx = this.starChartCanvas.getContext("2d");
      if (!ctx) return;
      const rect = this.starChartCanvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(260, Math.floor(rect.width * dpr));
      const h = Math.max(120, Math.floor(rect.height * dpr));
      this.starChartCanvas.width = w;
      this.starChartCanvas.height = h;
      ctx.clearRect(0, 0, w, h);
      const unlocked = this.physics.save.unlockedIndex;
      const verified = new Set(this.physics.save.verifiedIds);
      for (let i = 0; i < EXOPLANET_SYSTEMS.length - 1; i++) {
        const a = EXOPLANET_SYSTEMS[i];
        const b = EXOPLANET_SYSTEMS[i + 1];
        ctx.beginPath();
        ctx.moveTo(a.mapX * w, a.mapY * h);
        ctx.lineTo(b.mapX * w, b.mapY * h);
        ctx.strokeStyle = i < unlocked ? "rgba(0, 245, 212, 0.72)" : "rgba(157, 78, 221, 0.25)";
        ctx.lineWidth = (i < unlocked ? 2.5 : 1.5) * dpr;
        ctx.stroke();
      }
      EXOPLANET_SYSTEMS.forEach((sys) => {
        const x = sys.mapX * w;
        const y = sys.mapY * h;
        const isUnlocked = sys.index <= unlocked;
        const isVerified = verified.has(sys.id);
        if (isVerified) {
          ctx.fillStyle = "rgba(0, 245, 212, 0.24)";
          ctx.beginPath();
          ctx.arc(x, y, 16 * dpr, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = isVerified ? "#00F5D4" : isUnlocked ? "#C77DFF" : "#4C567A";
        ctx.beginPath();
        ctx.arc(x, y, 7 * dpr, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isUnlocked ? "#F0F6FF" : "#7B88AE";
        ctx.font = `700 ${11 * dpr}px "Chakra Petch", sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText(sys.name, x, y - 13 * dpr);
      });
    }
    populateGlossary() {
      this.glossaryList.innerHTML = "";
      Object.keys(CONCEPTS).forEach((id) => {
        const c = CONCEPTS[id];
        const div = document.createElement("div");
        div.className = "glossary-entry";
        div.innerHTML = `
        <div class="glossary-term">${c.title}</div>
        <div class="glossary-def">${c.plainDefinition}</div>
      `;
        this.glossaryList.appendChild(div);
      });
    }
    openVictoryModal(sys, allComplete) {
      this.physics.setPaused(true);
      this.victoryTag.textContent = allComplete ? "GALACTIC MAGNETOSPHERE SURVEY COMPLETE!" : "PLANETARY MAGNETIC SHIELD VERIFIED!";
      this.victoryTitle.textContent = `${sys.name} Confirmed`;
      this.victoryBody.textContent = sys.discoverySummary;
      this.victoryFact.textContent = `Real-World Astronomy: ${sys.realWorldInsight}`;
      const hasNext = sys.index + 1 < EXOPLANET_SYSTEMS.length;
      this.btnVictoryNext.textContent = hasNext ? "Next Star System" : "Replay From System 1";
      this.victoryModal.classList.remove("hidden");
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
    const sound = new SoundEngine();
    void sound.preload();
    const physics = new PhysicsEngine();
    await physics.initPersistence();
    const simScene = new SimulationScene();
    simScene.bindEngine(physics);
    const hud = new HudController(physics, sound);
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#0B0D2A",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [simScene]
    };
    const phaserGame = new import_phaser2.default.Game(config);
    phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    let lastScopeTime = performance.now();
    const scopeLoop = (now) => {
      const dt = Math.min((now - lastScopeTime) / 1e3, 0.05);
      lastScopeTime = now;
      hud.renderOscilloscope(dt);
      requestAnimationFrame(scopeLoop);
    };
    requestAnimationFrame(scopeLoop);
    window.addEventListener("keydown", (e) => {
      if (physics.state.screen !== "playing" || physics.state.paused) return;
      const st = physics.state;
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        physics.setControls(st.orbitRadius - 0.2, st.dynamoStrength, st.receiverFreq);
        hud.syncSlidersFromState();
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        physics.setControls(st.orbitRadius + 0.2, st.dynamoStrength, st.receiverFreq);
        hud.syncSlidersFromState();
      } else if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        physics.setControls(st.orbitRadius, st.dynamoStrength + 0.2, st.receiverFreq);
        hud.syncSlidersFromState();
      } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
        physics.setControls(st.orbitRadius, st.dynamoStrength - 0.2, st.receiverFreq);
        hud.syncSlidersFromState();
      } else if (e.key === "q" || e.key === "Q") {
        physics.setControls(st.orbitRadius, st.dynamoStrength, st.receiverFreq - 5);
        hud.syncSlidersFromState();
      } else if (e.key === "e" || e.key === "E") {
        physics.setControls(st.orbitRadius, st.dynamoStrength, st.receiverFreq + 5);
        hud.syncSlidersFromState();
      }
    });
    window.game = {
      get state() {
        const st = physics.state;
        const sys = physics.getCurrentSystem();
        return {
          screen: st.screen,
          score: st.score,
          lives: 3,
          player: {
            systemId: sys.id,
            orbitRadius: st.orbitRadius,
            dynamoStrength: st.dynamoStrength,
            receiverFreq: st.receiverFreq,
            lockProgress: Math.round(st.lockProgress),
            insideAlfven: st.insideAlfven,
            fluxActive: st.fluxActive,
            signalMatch: Math.round(st.signalMatch * 100) / 100
          },
          verifiedCount: st.verifiedCount,
          systemIndex: st.systemIndex
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          physics.step(dt);
        }
        hud.renderOscilloscope(seconds);
      },
      pause() {
        physics.setPaused(true);
      },
      resume() {
        physics.setPaused(false);
      },
      startGame() {
        hud.enterGameplay();
      },
      selectSystem(index) {
        physics.selectSystem(index);
        hud.syncSlidersFromState();
      },
      setControls(orbit, dynamo, freq) {
        physics.setControls(orbit, dynamo, freq);
        hud.syncSlidersFromState();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLU9wNkJTby9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvL1NvdW5kRW5naW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvU2ltdWxhdGlvblNjZW5lLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL2RhdGEvc3lzdGVtcy50cyIsICIuLi9zcmMvc2ltL1BoeXNpY3NFbmdpbmUudHMiLCAiLi4vc3JjL3VpL0h1ZENvbnRyb2xsZXIudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFNvdW5kRW5naW5lIH0gZnJvbSAnLi9hdWRpby9Tb3VuZEVuZ2luZSc7XG5pbXBvcnQgeyBTaW11bGF0aW9uU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9TaW11bGF0aW9uU2NlbmUnO1xuaW1wb3J0IHsgUGh5c2ljc0VuZ2luZSB9IGZyb20gJy4vc2ltL1BoeXNpY3NFbmdpbmUnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vdWkvSHVkQ29udHJvbGxlcic7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gRW5zdXJlIG9mZmxpbmUgT0ZMIGZvbnRzIGFyZSByZWFkeSBiZWZvcmUgY2FudmFzIHRleHQgcmVuZGVyc1xuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCBldmVuIGlmIGZvbnQgbG9hZGluZyByZXBvcnRzIGFuIGVycm9yXG4gICAgfVxuICB9XG5cbiAgY29uc3Qgc291bmQgPSBuZXcgU291bmRFbmdpbmUoKTtcbiAgdm9pZCBzb3VuZC5wcmVsb2FkKCk7XG5cbiAgY29uc3QgcGh5c2ljcyA9IG5ldyBQaHlzaWNzRW5naW5lKCk7XG4gIGF3YWl0IHBoeXNpY3MuaW5pdFBlcnNpc3RlbmNlKCk7XG5cbiAgY29uc3Qgc2ltU2NlbmUgPSBuZXcgU2ltdWxhdGlvblNjZW5lKCk7XG4gIHNpbVNjZW5lLmJpbmRFbmdpbmUocGh5c2ljcyk7XG5cbiAgY29uc3QgaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIocGh5c2ljcywgc291bmQpO1xuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzBCMEQyQScsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtzaW1TY2VuZV0sXG4gIH07XG5cbiAgY29uc3QgcGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgY2xlYW5seVxuICBwaGFzZXJHYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcblxuICAvLyBBbmltYXRlIG9zY2lsbG9zY29wZSBjYW52YXMgaW4gc3luYyB3aXRoIHJBRlxuICBsZXQgbGFzdFNjb3BlVGltZSA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICBjb25zdCBzY29wZUxvb3AgPSAobm93OiBudW1iZXIpID0+IHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKChub3cgLSBsYXN0U2NvcGVUaW1lKSAvIDEwMDAsIDAuMDUpO1xuICAgIGxhc3RTY29wZVRpbWUgPSBub3c7XG4gICAgaHVkLnJlbmRlck9zY2lsbG9zY29wZShkdCk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHNjb3BlTG9vcCk7XG4gIH07XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShzY29wZUxvb3ApO1xuXG4gIC8vIEtleWJvYXJkIHNob3J0Y3V0cyBmb3IgYWNjZXNzaWJpbGl0eSAmIGRlc2t0b3AgdHVuaW5nXG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICBpZiAocGh5c2ljcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBwaHlzaWNzLnN0YXRlLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHN0ID0gcGh5c2ljcy5zdGF0ZTtcbiAgICBpZiAoZS5rZXkgPT09ICdBcnJvd0xlZnQnIHx8IGUua2V5ID09PSAnYScgfHwgZS5rZXkgPT09ICdBJykge1xuICAgICAgcGh5c2ljcy5zZXRDb250cm9scyhzdC5vcmJpdFJhZGl1cyAtIDAuMiwgc3QuZHluYW1vU3RyZW5ndGgsIHN0LnJlY2VpdmVyRnJlcSk7XG4gICAgICBodWQuc3luY1NsaWRlcnNGcm9tU3RhdGUoKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dSaWdodCcgfHwgZS5rZXkgPT09ICdkJyB8fCBlLmtleSA9PT0gJ0QnKSB7XG4gICAgICBwaHlzaWNzLnNldENvbnRyb2xzKHN0Lm9yYml0UmFkaXVzICsgMC4yLCBzdC5keW5hbW9TdHJlbmd0aCwgc3QucmVjZWl2ZXJGcmVxKTtcbiAgICAgIGh1ZC5zeW5jU2xpZGVyc0Zyb21TdGF0ZSgpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd1VwJyB8fCBlLmtleSA9PT0gJ3cnIHx8IGUua2V5ID09PSAnVycpIHtcbiAgICAgIHBoeXNpY3Muc2V0Q29udHJvbHMoc3Qub3JiaXRSYWRpdXMsIHN0LmR5bmFtb1N0cmVuZ3RoICsgMC4yLCBzdC5yZWNlaXZlckZyZXEpO1xuICAgICAgaHVkLnN5bmNTbGlkZXJzRnJvbVN0YXRlKCk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93RG93bicgfHwgZS5rZXkgPT09ICdzJyB8fCBlLmtleSA9PT0gJ1MnKSB7XG4gICAgICBwaHlzaWNzLnNldENvbnRyb2xzKHN0Lm9yYml0UmFkaXVzLCBzdC5keW5hbW9TdHJlbmd0aCAtIDAuMiwgc3QucmVjZWl2ZXJGcmVxKTtcbiAgICAgIGh1ZC5zeW5jU2xpZGVyc0Zyb21TdGF0ZSgpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdxJyB8fCBlLmtleSA9PT0gJ1EnKSB7XG4gICAgICBwaHlzaWNzLnNldENvbnRyb2xzKHN0Lm9yYml0UmFkaXVzLCBzdC5keW5hbW9TdHJlbmd0aCwgc3QucmVjZWl2ZXJGcmVxIC0gNSk7XG4gICAgICBodWQuc3luY1NsaWRlcnNGcm9tU3RhdGUoKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnZScgfHwgZS5rZXkgPT09ICdFJykge1xuICAgICAgcGh5c2ljcy5zZXRDb250cm9scyhzdC5vcmJpdFJhZGl1cywgc3QuZHluYW1vU3RyZW5ndGgsIHN0LnJlY2VpdmVyRnJlcSArIDUpO1xuICAgICAgaHVkLnN5bmNTbGlkZXJzRnJvbVN0YXRlKCk7XG4gICAgfVxuICB9KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nIGFuZCBpbnNwZWN0aW9uXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIGNvbnN0IHN0ID0gcGh5c2ljcy5zdGF0ZTtcbiAgICAgIGNvbnN0IHN5cyA9IHBoeXNpY3MuZ2V0Q3VycmVudFN5c3RlbSgpO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuOiBzdC5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiBzdC5zY29yZSxcbiAgICAgICAgbGl2ZXM6IDMsXG4gICAgICAgIHBsYXllcjoge1xuICAgICAgICAgIHN5c3RlbUlkOiBzeXMuaWQsXG4gICAgICAgICAgb3JiaXRSYWRpdXM6IHN0Lm9yYml0UmFkaXVzLFxuICAgICAgICAgIGR5bmFtb1N0cmVuZ3RoOiBzdC5keW5hbW9TdHJlbmd0aCxcbiAgICAgICAgICByZWNlaXZlckZyZXE6IHN0LnJlY2VpdmVyRnJlcSxcbiAgICAgICAgICBsb2NrUHJvZ3Jlc3M6IE1hdGgucm91bmQoc3QubG9ja1Byb2dyZXNzKSxcbiAgICAgICAgICBpbnNpZGVBbGZ2ZW46IHN0Lmluc2lkZUFsZnZlbixcbiAgICAgICAgICBmbHV4QWN0aXZlOiBzdC5mbHV4QWN0aXZlLFxuICAgICAgICAgIHNpZ25hbE1hdGNoOiBNYXRoLnJvdW5kKHN0LnNpZ25hbE1hdGNoICogMTAwKSAvIDEwMCxcbiAgICAgICAgfSxcbiAgICAgICAgdmVyaWZpZWRDb3VudDogc3QudmVyaWZpZWRDb3VudCxcbiAgICAgICAgc3lzdGVtSW5kZXg6IHN0LnN5c3RlbUluZGV4LFxuICAgICAgfTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAoMSAvIDYwKSkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgcGh5c2ljcy5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICAgIGh1ZC5yZW5kZXJPc2NpbGxvc2NvcGUoc2Vjb25kcyk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHBoeXNpY3Muc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgcGh5c2ljcy5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgaHVkLmVudGVyR2FtZXBsYXkoKTtcbiAgICB9LFxuICAgIHNlbGVjdFN5c3RlbShpbmRleDogbnVtYmVyKSB7XG4gICAgICBwaHlzaWNzLnNlbGVjdFN5c3RlbShpbmRleCk7XG4gICAgICBodWQuc3luY1NsaWRlcnNGcm9tU3RhdGUoKTtcbiAgICB9LFxuICAgIHNldENvbnRyb2xzKG9yYml0OiBudW1iZXIsIGR5bmFtbzogbnVtYmVyLCBmcmVxOiBudW1iZXIpIHtcbiAgICAgIHBoeXNpY3Muc2V0Q29udHJvbHMob3JiaXQsIGR5bmFtbywgZnJlcSk7XG4gICAgICBodWQuc3luY1NsaWRlcnNGcm9tU3RhdGUoKTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIFNvdW5kRW5naW5lIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0U2xpZGVyU2Z4TXMgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNTUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2F1cm9yYV9mbHV4X3R1bmVyX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9hbWJpZW50X3NwYWNlX2JnbS5tcDMnLFxuICAgICAgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsYmFjayBncmFjZWZ1bGx5IGlmIGF1ZGlvIGZpbGUgZmFpbHMgdG8gZGVjb2RlXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDkwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbXV0ZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB9XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTZnhCdXMoKTogeyBjdHg6IEF1ZGlvQ29udGV4dDsgZ2FpbjogR2Fpbk5vZGUgfSB8IG51bGwge1xuICAgIGlmICh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IGdhaW4gPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWdhaW4gfHwgY3R4LnN0YXRlICE9PSAncnVubmluZycpIHJldHVybiBudWxsO1xuICAgIHJldHVybiB7IGN0eCwgZ2FpbiB9O1xuICB9XG5cbiAgcHVibGljIHBsYXlTbGlkZXJUaWNrKG5vcm1hbGl6ZWRWYWx1ZTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgbm93TXMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBpZiAobm93TXMgLSB0aGlzLmxhc3RTbGlkZXJTZnhNcyA8IDU1KSByZXR1cm47XG4gICAgdGhpcy5sYXN0U2xpZGVyU2Z4TXMgPSBub3dNcztcblxuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0U2Z4QnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgZ2FpbiB9ID0gYnVzO1xuICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGVudiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgY29uc3QgYmFzZUZyZXEgPSAyMjAgKyBub3JtYWxpemVkVmFsdWUgKiA0MjA7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlRnJlcSwgdCk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGJhc2VGcmVxICogMS4wNiwgdCArIDAuMDQ1KTtcblxuICAgIGVudi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgdCk7XG4gICAgZW52LmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjA5LCB0ICsgMC4wMSk7XG4gICAgZW52LmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIHQgKyAwLjA1NSk7XG5cbiAgICBvc2MuY29ubmVjdChlbnYpO1xuICAgIGVudi5jb25uZWN0KGdhaW4pO1xuICAgIG9zYy5zdGFydCh0KTtcbiAgICBvc2Muc3RvcCh0ICsgMC4wNik7XG4gIH1cblxuICBwdWJsaWMgcGxheUFsZnZlbkVudGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0U2Z4QnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgZ2FpbiB9ID0gYnVzO1xuICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBbMzkyLCA1ODcuMzNdLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGVudiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQgKyBpZHggKiAwLjA3KTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShmcmVxICogMS4xMiwgdCArIGlkeCAqIDAuMDcgKyAwLjI0KTtcbiAgICAgIGVudi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgdCArIGlkeCAqIDAuMDcpO1xuICAgICAgZW52LmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjE0LCB0ICsgaWR4ICogMC4wNyArIDAuMDMpO1xuICAgICAgZW52LmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIHQgKyBpZHggKiAwLjA3ICsgMC4yOCk7XG4gICAgICBvc2MuY29ubmVjdChlbnYpO1xuICAgICAgZW52LmNvbm5lY3QoZ2Fpbik7XG4gICAgICBvc2Muc3RhcnQodCArIGlkeCAqIDAuMDcpO1xuICAgICAgb3NjLnN0b3AodCArIGlkeCAqIDAuMDcgKyAwLjMpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlGbHV4SWduaXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0U2Z4QnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgZ2FpbiB9ID0gYnVzO1xuICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBub3RlcyA9IFsyNjEuNjMsIDM5Mi4wLCA1MjMuMjUsIDY1OS4yNV07XG4gICAgbm90ZXMuZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZW52ID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gaWR4ICUgMiA9PT0gMCA/ICdzaW5lJyA6ICd0cmlhbmdsZSc7XG4gICAgICBjb25zdCBzdGFydCA9IHQgKyBpZHggKiAwLjA1NTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgc3RhcnQpO1xuICAgICAgZW52LmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBzdGFydCk7XG4gICAgICBlbnYuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMTMsIHN0YXJ0ICsgMC4wMyk7XG4gICAgICBlbnYuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgc3RhcnQgKyAwLjQ1KTtcbiAgICAgIG9zYy5jb25uZWN0KGVudik7XG4gICAgICBlbnYuY29ubmVjdChnYWluKTtcbiAgICAgIG9zYy5zdGFydChzdGFydCk7XG4gICAgICBvc2Muc3RvcChzdGFydCArIDAuNDgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlSYWRpb1BpbmcobWF0Y2hRdWFsaXR5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBidXMgPSB0aGlzLmdldFNmeEJ1cygpO1xuICAgIGlmICghYnVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIGdhaW4gfSA9IGJ1cztcbiAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBlbnYgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIGNvbnN0IGZyZXEgPSA1MjAgKyBtYXRjaFF1YWxpdHkgKiAzNjA7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoZnJlcSAqIDEuMTgsIHQgKyAwLjE0KTtcblxuICAgIGVudi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgdCk7XG4gICAgZW52LmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjExLCB0ICsgMC4wMTUpO1xuICAgIGVudi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCB0ICsgMC4xOCk7XG5cbiAgICBvc2MuY29ubmVjdChlbnYpO1xuICAgIGVudi5jb25uZWN0KGdhaW4pO1xuICAgIG9zYy5zdGFydCh0KTtcbiAgICBvc2Muc3RvcCh0ICsgMC4yKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5QW5vbWFseUFsZXJ0KCk6IHZvaWQge1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0U2Z4QnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgZ2FpbiB9ID0gYnVzO1xuICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBbMCwgMC4xNl0uZm9yRWFjaCgob2Zmc2V0KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZW52ID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICAgIGZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxNDAwLCB0ICsgb2Zmc2V0KTtcblxuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg1MjAsIHQgKyBvZmZzZXQpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgzNDAsIHQgKyBvZmZzZXQgKyAwLjEzKTtcblxuICAgICAgZW52LmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCB0ICsgb2Zmc2V0KTtcbiAgICAgIGVudi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4xNCwgdCArIG9mZnNldCArIDAuMDIpO1xuICAgICAgZW52LmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIHQgKyBvZmZzZXQgKyAwLjE0KTtcblxuICAgICAgb3NjLmNvbm5lY3QoZmlsdGVyKTtcbiAgICAgIGZpbHRlci5jb25uZWN0KGVudik7XG4gICAgICBlbnYuY29ubmVjdChnYWluKTtcbiAgICAgIG9zYy5zdGFydCh0ICsgb2Zmc2V0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyBvZmZzZXQgKyAwLjE1KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2hpZWxkVmVyaWZpZWQoKTogdm9pZCB7XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRTZnhCdXMoKTtcbiAgICBpZiAoIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBnYWluIH0gPSBidXM7XG4gICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IGZhbmZhcmUgPSBbMzkyLjAsIDQ5My44OCwgNTg3LjMzLCA3ODMuOTksIDk4Ny43N107XG4gICAgZmFuZmFyZS5mb3JFYWNoKChmcmVxLCBpKSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZW52ID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIGNvbnN0IHN0YXJ0ID0gdCArIGkgKiAwLjA5O1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBzdGFydCk7XG4gICAgICBlbnYuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIHN0YXJ0KTtcbiAgICAgIGVudi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4xNiwgc3RhcnQgKyAwLjAzKTtcbiAgICAgIGVudi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBzdGFydCArIDAuNTUpO1xuICAgICAgb3NjLmNvbm5lY3QoZW52KTtcbiAgICAgIGVudi5jb25uZWN0KGdhaW4pO1xuICAgICAgb3NjLnN0YXJ0KHN0YXJ0KTtcbiAgICAgIG9zYy5zdG9wKHN0YXJ0ICsgMC41OCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVVpQ2xpY2soKTogdm9pZCB7XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRTZnhCdXMoKTtcbiAgICBpZiAoIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBnYWluIH0gPSBidXM7XG4gICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZW52ID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDY0MCwgdCk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDg2MCwgdCArIDAuMDQpO1xuICAgIGVudi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgdCk7XG4gICAgZW52LmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjA5LCB0ICsgMC4wMDgpO1xuICAgIGVudi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCB0ICsgMC4wNSk7XG4gICAgb3NjLmNvbm5lY3QoZW52KTtcbiAgICBlbnYuY29ubmVjdChnYWluKTtcbiAgICBvc2Muc3RhcnQodCk7XG4gICAgb3NjLnN0b3AodCArIDAuMDU1KTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFBoeXNpY3NFbmdpbmUgfSBmcm9tICcuLi9zaW0vUGh5c2ljc0VuZ2luZSc7XG5cbmludGVyZmFjZSBTdGFyUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgU2ltdWxhdGlvblNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBwaHlzaWNzRW5naW5lITogUGh5c2ljc0VuZ2luZTtcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHN0YXJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcGxhbmV0U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHN0YXJmaWVsZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmaWVsZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmbHV4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGF1cm9yYUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBhbGZ2ZW5MYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0YXJMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgc3RhcnM6IFN0YXJQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgY2VudGVyWCA9IDM2MDtcbiAgcHJpdmF0ZSBjZW50ZXJZID0gMzYwO1xuICBwcml2YXRlIG1heE9yYml0UHggPSAyMjA7XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdTaW11bGF0aW9uU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGJpbmRFbmdpbmUoZW5naW5lOiBQaHlzaWNzRW5naW5lKTogdm9pZCB7XG4gICAgdGhpcy5waHlzaWNzRW5naW5lID0gZW5naW5lO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkZWVwX3NwYWNlX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9kZWVwX3NwYWNlX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3Rhcl9yZWRfZHdhcmYnLCAnYXNzZXRzL3Nwcml0ZXMvc3Rhcl9yZWRfZHdhcmYucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdGFyX2JsdWVfc3ViZHdhcmYnLCAnYXNzZXRzL3Nwcml0ZXMvc3Rhcl9ibHVlX3N1YmR3YXJmLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGxhbmV0X3JvY2t5X2NvcmUnLCAnYXNzZXRzL3Nwcml0ZXMvcGxhbmV0X3JvY2t5X2NvcmUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwbGFuZXRfb2NlYW5fc2hpZWxkJywgJ2Fzc2V0cy9zcHJpdGVzL3BsYW5ldF9vY2Vhbl9zaGllbGQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwbGFuZXRfbGF2YV93b3JsZCcsICdhc3NldHMvc3ByaXRlcy9wbGFuZXRfbGF2YV93b3JsZC5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgICB0aGlzLnN0YXJzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4NTsgaSsrKSB7XG4gICAgICB0aGlzLnN0YXJzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICByOiAwLjcgKyBNYXRoLnJhbmRvbSgpICogMS42LFxuICAgICAgICBhbHBoYTogMC4yNSArIE1hdGgucmFuZG9tKCkgKiAwLjY1LFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICBzcGVlZDogMC44ICsgTWF0aC5yYW5kb20oKSAqIDEuOCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdkZWVwX3NwYWNlX2JnJykuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5zdGFyZmllbGRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZmllbGRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgY29uc3Qgc3lzID0gdGhpcy5waHlzaWNzRW5naW5lLmdldEN1cnJlbnRTeXN0ZW0oKTtcbiAgICB0aGlzLnN0YXJTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSh0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSwgc3lzLnN0YXJUZXh0dXJlKS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmZsdXhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMucGxhbmV0U3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UodGhpcy5jZW50ZXJYICsgMTQwLCB0aGlzLmNlbnRlclksIHN5cy5wbGFuZXRUZXh0dXJlKS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmF1cm9yYUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLmFsZnZlbkxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdBTEZWXHUwMEM5TiBaT05FJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGNvbG9yOiAnIzAwRjVENCcsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMTEsIDEzLCA0MiwgMC43MiknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDIgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnN0YXJMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBzeXMuc3Rhck5hbWUudG9VcHBlckNhc2UoKSwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNEQ0U3RkYnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDExLCAxMywgNDIsIDAuNjgpJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5waHlzaWNzRW5naW5lLm9uKCdzeXN0ZW1DaGFuZ2VkJywgdGhpcy5vblN5c3RlbUNoYW5nZWQsIHRoaXMpO1xuXG4gICAgdGhpcy51cGRhdGVMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICAgIHRoaXMucGh5c2ljc0VuZ2luZS5vZmYoJ3N5c3RlbUNoYW5nZWQnLCB0aGlzLm9uU3lzdGVtQ2hhbmdlZCwgdGhpcyk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIG9uU3lzdGVtQ2hhbmdlZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc3RhclNwcml0ZSB8fCAhdGhpcy5wbGFuZXRTcHJpdGUpIHJldHVybjtcbiAgICBjb25zdCBzeXMgPSB0aGlzLnBoeXNpY3NFbmdpbmUuZ2V0Q3VycmVudFN5c3RlbSgpO1xuICAgIHRoaXMuc3RhclNwcml0ZS5zZXRUZXh0dXJlKHN5cy5zdGFyVGV4dHVyZSk7XG4gICAgdGhpcy5wbGFuZXRTcHJpdGUuc2V0VGV4dHVyZShzeXMucGxhbmV0VGV4dHVyZSk7XG4gICAgdGhpcy5zdGFyTGFiZWwuc2V0VGV4dChzeXMuc3Rhck5hbWUudG9VcHBlckNhc2UoKSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIHRoaXMudXBkYXRlTGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVMYXlvdXQod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gTWF0aC5tYXgoMzIwLCB3aWR0aCk7XG4gICAgY29uc3QgaCA9IE1hdGgubWF4KDMyMCwgaGVpZ2h0KTtcblxuICAgIC8vIENvdmVyIGJhY2tncm91bmQgY2xlYW5seVxuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC41KTtcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gaCA+IHcgKiAxLjA1IHx8IHcgPD0gNzgwO1xuICAgIGlmIChpc1BvcnRyYWl0KSB7XG4gICAgICAvLyBQbGFjZSBzdGFyLXBsYW5ldCBzaW11bGF0aW9uIGluIHRvcCA0NiUgYWJvdmUgbW9iaWxlIGJvdHRvbSBjb25zb2xlXG4gICAgICB0aGlzLmNlbnRlclggPSB3ICogMC41O1xuICAgICAgdGhpcy5jZW50ZXJZID0gTWF0aC5tYXgoMTUwLCBoICogMC4yOCk7XG4gICAgICB0aGlzLm1heE9yYml0UHggPSBNYXRoLm1pbih3ICogMC40MiwgaCAqIDAuMTkpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBQbGFjZSBzdGFyLXBsYW5ldCBzaW11bGF0aW9uIGluIGxlZnQgNTglIGJlc2lkZSByaWdodCBjb25zb2xlXG4gICAgICBjb25zdCBjb25zb2xlVyA9IE1hdGgubWluKDQzMCwgTWF0aC5tYXgoMzIwLCB3ICogMC4zNykpICsgMjg7XG4gICAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyNjAsIHcgLSBjb25zb2xlVyk7XG4gICAgICB0aGlzLmNlbnRlclggPSBhdmFpbFcgKiAwLjUyO1xuICAgICAgdGhpcy5jZW50ZXJZID0gaCAqIDAuNTM7XG4gICAgICB0aGlzLm1heE9yYml0UHggPSBNYXRoLm1pbihhdmFpbFcgKiAwLjQyLCAoaCAtIDkwKSAqIDAuNDEpO1xuICAgIH1cblxuICAgIHRoaXMuc3RhclNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSk7XG4gICAgY29uc3Qgc3RhckRpc3BsYXlTaXplID0gTWF0aC5tYXgoNjYsIE1hdGgubWluKDEyMCwgdGhpcy5tYXhPcmJpdFB4ICogMC40NCkpO1xuICAgIHRoaXMuc3RhclNwcml0ZS5zZXRTY2FsZShzdGFyRGlzcGxheVNpemUgLyAyNTYpO1xuXG4gICAgY29uc3QgcGxhbmV0RGlzcGxheVNpemUgPSBNYXRoLm1heCgzMCwgTWF0aC5taW4oNTQsIHRoaXMubWF4T3JiaXRQeCAqIDAuMjEpKTtcbiAgICB0aGlzLnBsYW5ldFNwcml0ZS5zZXRTY2FsZShwbGFuZXREaXNwbGF5U2l6ZSAvIDI1Nik7XG5cbiAgICB0aGlzLnN0YXJMYWJlbC5zZXRQb3NpdGlvbih0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSArIHN0YXJEaXNwbGF5U2l6ZSAqIDAuNTggKyAxMCk7XG4gIH1cblxuICBwcml2YXRlIHJhZGl1c1RvUHgoc3RlbGxhclJhZGlpOiBudW1iZXIpOiBudW1iZXIge1xuICAgIC8vIE1hcCBbMi4wIC4uIDEyLjBdIFJcdTI2MDUgLT4gWzAuMzQgLi4gMS4wXSAqIG1heE9yYml0UHhcbiAgICBjb25zdCB0ID0gKHN0ZWxsYXJSYWRpaSAtIDIuMCkgLyAxMC4wO1xuICAgIHJldHVybiB0aGlzLm1heE9yYml0UHggKiAoMC4zNCArIHQgKiAwLjY2KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG4gICAgdGhpcy5waHlzaWNzRW5naW5lLnN0ZXAoZHQpO1xuXG4gICAgY29uc3Qgc3QgPSB0aGlzLnBoeXNpY3NFbmdpbmUuc3RhdGU7XG4gICAgY29uc3Qgc3lzID0gdGhpcy5waHlzaWNzRW5naW5lLmdldEN1cnJlbnRTeXN0ZW0oKTtcbiAgICBjb25zdCB0YXJnZXRzID0gdGhpcy5waHlzaWNzRW5naW5lLmdldEVmZmVjdGl2ZVRhcmdldHMoKTtcblxuICAgIC8vIDEuIFR3aW5rbGluZyBzdGFyZmllbGRcbiAgICB0aGlzLnN0YXJmaWVsZEdmeC5jbGVhcigpO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdGFycykge1xuICAgICAgY29uc3QgYSA9IHMuYWxwaGEgKiAoMC42NSArIDAuMzUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiBzLnNwZWVkICsgcy5waGFzZSkpO1xuICAgICAgdGhpcy5zdGFyZmllbGRHZnguZmlsbFN0eWxlKDB4ZGNlZWZmLCBhKTtcbiAgICAgIHRoaXMuc3RhcmZpZWxkR2Z4LmZpbGxDaXJjbGUocy54ICogdywgcy55ICogaCwgcy5yKTtcbiAgICB9XG5cbiAgICAvLyAyLiBIb3N0IFN0YXIgcHVsc2luZyBjb3JvbmEgKyBBbGZ2XHUwMEU5biBab25lICsgT3JiaXQgVHJhY2tzXG4gICAgdGhpcy5maWVsZEdmeC5jbGVhcigpO1xuICAgIGNvbnN0IHN0YXJSID0gKHRoaXMuc3RhclNwcml0ZS5kaXNwbGF5V2lkdGggfHwgODgpICogMC41O1xuICAgIGNvbnN0IHB1bHNlID0gMSArIDAuMDQgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyLjQpO1xuICAgIHRoaXMuc3RhclNwcml0ZS5zZXRSb3RhdGlvbih0aGlzLmVsYXBzZWQgKiAwLjA2KTtcblxuICAgIC8vIFNvZnQgYWRkaXRpdmUtc3R5bGUgY29uY2VudHJpYyBjb3JvbmEgaGFsb3NcbiAgICB0aGlzLmZpZWxkR2Z4LmZpbGxTdHlsZShzeXMuc3RhckNvbG9ySGV4LCAwLjA4KTtcbiAgICB0aGlzLmZpZWxkR2Z4LmZpbGxDaXJjbGUodGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclksIHN0YXJSICogMS45ICogcHVsc2UpO1xuICAgIHRoaXMuZmllbGRHZnguZmlsbFN0eWxlKHN5cy5zdGFyQ29sb3JIZXgsIDAuMTUpO1xuICAgIHRoaXMuZmllbGRHZnguZmlsbENpcmNsZSh0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSwgc3RhclIgKiAxLjM4ICogcHVsc2UpO1xuXG4gICAgLy8gQWxmdlx1MDBFOW4gWm9uZSBzaGFkZWQgaW50ZXJpb3IgJiBnbG93aW5nIGRhc2hlZCBib3VuZGFyeVxuICAgIGNvbnN0IGFsZnZlblB4ID0gdGhpcy5yYWRpdXNUb1B4KHN5cy5hbGZ2ZW5SYWRpdXMpO1xuICAgIHRoaXMuZmllbGRHZnguZmlsbFN0eWxlKDB4MDBmNWQ0LCBzdC5pbnNpZGVBbGZ2ZW4gPyAwLjA3NSA6IDAuMDMpO1xuICAgIHRoaXMuZmllbGRHZnguZmlsbENpcmNsZSh0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSwgYWxmdmVuUHgpO1xuXG4gICAgY29uc3QgZGFzaENvdW50ID0gNDg7XG4gICAgY29uc3QgYWxmdmVuQ29sb3IgPSBzdC5pbnNpZGVBbGZ2ZW4gPyAweDAwZjVkNCA6IDB4NTJiNmM4O1xuICAgIHRoaXMuZmllbGRHZngubGluZVN0eWxlKHN0Lmluc2lkZUFsZnZlbiA/IDIuNSA6IDEuOCwgYWxmdmVuQ29sb3IsIHN0Lmluc2lkZUFsZnZlbiA/IDAuODggOiAwLjUyKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGRhc2hDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhMCA9IChpIC8gZGFzaENvdW50KSAqIE1hdGguUEkgKiAyICsgdGhpcy5lbGFwc2VkICogMC4wODtcbiAgICAgIGNvbnN0IGExID0gYTAgKyAoTWF0aC5QSSAqIDIgLyBkYXNoQ291bnQpICogMC41NjtcbiAgICAgIHRoaXMuZmllbGRHZnguYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLmZpZWxkR2Z4LmFyYyh0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSwgYWxmdmVuUHgsIGEwLCBhMSwgZmFsc2UpO1xuICAgICAgdGhpcy5maWVsZEdmeC5zdHJva2VQYXRoKCk7XG4gICAgfVxuICAgIHRoaXMuYWxmdmVuTGFiZWwuc2V0UG9zaXRpb24odGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclkgLSBhbGZ2ZW5QeCAtIDEyKTtcblxuICAgIC8vIFN1YnRsZSB0YXJnZXQgb3JiaXQgcmVzb25hbmNlIGJhbmQgKGhlbHBzIEstMTIgbGVhcm5lcnMgdmlzdWFsbHkgZmVlbCBvcmJpdGFsIGFsaWdubWVudClcbiAgICBjb25zdCB0YXJnZXRPcmJpdFB4ID0gdGhpcy5yYWRpdXNUb1B4KHRhcmdldHMub3JiaXQpO1xuICAgIHRoaXMuZmllbGRHZngubGluZVN0eWxlKDYsIDB4OWQ0ZWRkLCAwLjEyKTtcbiAgICB0aGlzLmZpZWxkR2Z4LnN0cm9rZUNpcmNsZSh0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSwgdGFyZ2V0T3JiaXRQeCk7XG5cbiAgICAvLyBDdXJyZW50IHBsYW5ldCBvcmJpdGFsIHBhdGhcbiAgICBjb25zdCBvcmJpdFB4ID0gdGhpcy5yYWRpdXNUb1B4KHN0Lm9yYml0UmFkaXVzKTtcbiAgICB0aGlzLmZpZWxkR2Z4LmxpbmVTdHlsZSgxLjUsIDB4YTdiOGRjLCAwLjM1KTtcbiAgICB0aGlzLmZpZWxkR2Z4LnN0cm9rZUNpcmNsZSh0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSwgb3JiaXRQeCk7XG5cbiAgICAvLyAzLiBQbGFuZXQgcG9zaXRpb25cbiAgICBjb25zdCBweCA9IHRoaXMuY2VudGVyWCArIE1hdGguY29zKHN0LnBsYW5ldEFuZ2xlKSAqIG9yYml0UHg7XG4gICAgY29uc3QgcHkgPSB0aGlzLmNlbnRlclkgKyBNYXRoLnNpbihzdC5wbGFuZXRBbmdsZSkgKiBvcmJpdFB4O1xuICAgIHRoaXMucGxhbmV0U3ByaXRlLnNldFBvc2l0aW9uKHB4LCBweSk7XG4gICAgdGhpcy5wbGFuZXRTcHJpdGUuc2V0Um90YXRpb24oc3QucGxhbmV0QW5nbGUgKyBNYXRoLlBJICogMC41KTtcblxuICAgIC8vIDQuIE1hZ25ldGljIEZsdXggVHViZSAoU3Rhci1QbGFuZXQgRWxlY3RyaWMgQnJpZGdlKVxuICAgIHRoaXMuZmx1eEdmeC5jbGVhcigpO1xuICAgIGlmIChzdC5mbHV4SW50ZW5zaXR5ID4gMC4wNCkge1xuICAgICAgY29uc3QgaW50ZW5zaXR5ID0gc3QuZmx1eEludGVuc2l0eTtcbiAgICAgIGNvbnN0IGlzQW5vbWFseSA9IHN0LmFub21hbHkuYWN0aXZlO1xuICAgICAgY29uc3QgcHJpbWFyeUNvbG9yID0gaXNBbm9tYWx5ID8gMHhmZjRkNmQgOiAweDAwZjVkNDtcbiAgICAgIGNvbnN0IHNlY29uZGFyeUNvbG9yID0gaXNBbm9tYWx5ID8gMHhmZmI3MDMgOiAweDlkNGVkZDtcblxuICAgICAgY29uc3QgZHggPSBweCAtIHRoaXMuY2VudGVyWDtcbiAgICAgIGNvbnN0IGR5ID0gcHkgLSB0aGlzLmNlbnRlclk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5tYXgoMSwgTWF0aC5oeXBvdChkeCwgZHkpKTtcbiAgICAgIGNvbnN0IHV4ID0gZHggLyBkaXN0O1xuICAgICAgY29uc3QgdXkgPSBkeSAvIGRpc3Q7XG4gICAgICBjb25zdCBueCA9IC11eTtcbiAgICAgIGNvbnN0IG55ID0gdXg7XG5cbiAgICAgIC8vIEZvb3Rwb2ludCBvbiBzdGFyJ3Mgc3VyZmFjZVxuICAgICAgY29uc3Qgc3ggPSB0aGlzLmNlbnRlclggKyB1eCAqIChzdGFyUiAqIDAuODIpO1xuICAgICAgY29uc3Qgc3kgPSB0aGlzLmNlbnRlclkgKyB1eSAqIChzdGFyUiAqIDAuODIpO1xuXG4gICAgICAvLyBEcmF3IDMgYnJhaWRlZCBnbG93aW5nIG1hZ25ldGljIGZsdXggc3RyYW5kc1xuICAgICAgY29uc3Qgc3RyYW5kcyA9IFtcbiAgICAgICAgeyBhbXA6IDE2LCBmcmVxOiAyLjAsIHdpZHRoOiA2LjUsIGFscGhhOiAwLjI4ICogaW50ZW5zaXR5LCBjb2xvcjogc2Vjb25kYXJ5Q29sb3IgfSxcbiAgICAgICAgeyBhbXA6IC0xMywgZnJlcTogMi41LCB3aWR0aDogNC4wLCBhbHBoYTogMC42NSAqIGludGVuc2l0eSwgY29sb3I6IHByaW1hcnlDb2xvciB9LFxuICAgICAgICB7IGFtcDogNSwgZnJlcTogNC4wLCB3aWR0aDogMi4wLCBhbHBoYTogMC45NSAqIGludGVuc2l0eSwgY29sb3I6IDB4ZmZmZmZmIH0sXG4gICAgICBdO1xuXG4gICAgICBjb25zdCBzZWdtZW50cyA9IDI4O1xuICAgICAgZm9yIChjb25zdCBzdHJhbmQgb2Ygc3RyYW5kcykge1xuICAgICAgICB0aGlzLmZsdXhHZngubGluZVN0eWxlKHN0cmFuZC53aWR0aCwgc3RyYW5kLmNvbG9yLCBzdHJhbmQuYWxwaGEpO1xuICAgICAgICB0aGlzLmZsdXhHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHNlZ21lbnRzOyBpKyspIHtcbiAgICAgICAgICBjb25zdCB0ID0gaSAvIHNlZ21lbnRzO1xuICAgICAgICAgIGNvbnN0IGFyY2ggPSBNYXRoLnNpbih0ICogTWF0aC5QSSk7XG4gICAgICAgICAgY29uc3Qgd2F2ZSA9IE1hdGguc2luKHQgKiBNYXRoLlBJICogc3RyYW5kLmZyZXEgLSB0aGlzLmVsYXBzZWQgKiAoaXNBbm9tYWx5ID8gMTIgOiA1LjUpKTtcbiAgICAgICAgICBjb25zdCBqaXR0ZXIgPSBpc0Fub21hbHkgPyAoTWF0aC5zaW4odCAqIDI0ICsgdGhpcy5lbGFwc2VkICogMzApICogNikgOiAwO1xuICAgICAgICAgIGNvbnN0IG9mZnNldCA9IGFyY2ggKiAoc3RyYW5kLmFtcCAqICgwLjY1ICsgMC4zNSAqIHdhdmUpICsgaml0dGVyKTtcbiAgICAgICAgICBjb25zdCB4ID0gc3ggKyAocHggLSBzeCkgKiB0ICsgbnggKiBvZmZzZXQ7XG4gICAgICAgICAgY29uc3QgeSA9IHN5ICsgKHB5IC0gc3kpICogdCArIG55ICogb2Zmc2V0O1xuICAgICAgICAgIGlmIChpID09PSAwKSB0aGlzLmZsdXhHZngubW92ZVRvKHgsIHkpO1xuICAgICAgICAgIGVsc2UgdGhpcy5mbHV4R2Z4LmxpbmVUbyh4LCB5KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmZsdXhHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBBbmltYXRlZCBlbGVjdHJpYyBlbmVyZ3kgcGFja2V0cyByYWNpbmcgZnJvbSBwbGFuZXQgdG8gc3RhclxuICAgICAgZm9yIChsZXQgcCA9IDA7IHAgPCA1OyBwKyspIHtcbiAgICAgICAgY29uc3QgdCA9ICgodGhpcy5lbGFwc2VkICogMC44NSArIHAgKiAwLjIpICUgMSk7XG4gICAgICAgIGNvbnN0IGFyY2ggPSBNYXRoLnNpbih0ICogTWF0aC5QSSk7XG4gICAgICAgIGNvbnN0IG9mZnNldCA9IGFyY2ggKiA4ICogTWF0aC5zaW4odCAqIE1hdGguUEkgKiAyIC0gdGhpcy5lbGFwc2VkICogNS41KTtcbiAgICAgICAgY29uc3QgYnggPSBweCArIChzeCAtIHB4KSAqIHQgKyBueCAqIG9mZnNldDtcbiAgICAgICAgY29uc3QgYnkgPSBweSArIChzeSAtIHB5KSAqIHQgKyBueSAqIG9mZnNldDtcbiAgICAgICAgdGhpcy5mbHV4R2Z4LmZpbGxTdHlsZShwcmltYXJ5Q29sb3IsIDAuOSAqIGludGVuc2l0eSk7XG4gICAgICAgIHRoaXMuZmx1eEdmeC5maWxsQ2lyY2xlKGJ4LCBieSwgMy41ICsgc3QucmFkaW9CdXJzdFB1bHNlICogMyk7XG4gICAgICB9XG5cbiAgICAgIC8vIFN0YXItc2lkZSBSYWRpbyBBdXJvcmEgSG90c3BvdCFcbiAgICAgIGNvbnN0IHNwb3RSYWRpdXMgPSAxMCArIGludGVuc2l0eSAqIDEyICsgc3QucmFkaW9CdXJzdFB1bHNlICogMTQ7XG4gICAgICB0aGlzLmZsdXhHZnguZmlsbFN0eWxlKHNlY29uZGFyeUNvbG9yLCAwLjM1ICogaW50ZW5zaXR5KTtcbiAgICAgIHRoaXMuZmx1eEdmeC5maWxsQ2lyY2xlKHN4LCBzeSwgc3BvdFJhZGl1cyAqIDEuNDUpO1xuICAgICAgdGhpcy5mbHV4R2Z4LmZpbGxTdHlsZShwcmltYXJ5Q29sb3IsIDAuNzggKiBpbnRlbnNpdHkpO1xuICAgICAgdGhpcy5mbHV4R2Z4LmZpbGxDaXJjbGUoc3gsIHN5LCBzcG90UmFkaXVzICogMC44KTtcbiAgICAgIHRoaXMuZmx1eEdmeC5maWxsU3R5bGUoMHhmZmZmZmYsIDAuOSAqIGludGVuc2l0eSk7XG4gICAgICB0aGlzLmZsdXhHZnguZmlsbENpcmNsZShzeCwgc3ksIHNwb3RSYWRpdXMgKiAwLjM1KTtcbiAgICB9XG5cbiAgICAvLyA1LiBQbGFuZXRhcnkgTWFnbmV0aWMgU2hpZWxkIERpcG9sZSAmIFN5bmNocm9uaXplZCBQb2xhciBSYWRpbyBBdXJvcmFzXG4gICAgdGhpcy5hdXJvcmFHZnguY2xlYXIoKTtcbiAgICBjb25zdCBwbGFuZXRSID0gKHRoaXMucGxhbmV0U3ByaXRlLmRpc3BsYXlXaWR0aCB8fCAzOCkgKiAwLjU7XG4gICAgY29uc3Qgc2hpZWxkU3RyZW5ndGggPSBNYXRoLm1pbigxLCBzdC5keW5hbW9TdHJlbmd0aCAvIDQuNSk7XG5cbiAgICBpZiAoc2hpZWxkU3RyZW5ndGggPiAwLjEpIHtcbiAgICAgIC8vIFByb3RlY3RpdmUgbWFnbmV0b3NwaGVyZSBib3ctc2hpZWxkIGFyY3MgYXJvdW5kIHBsYW5ldFxuICAgICAgY29uc3Qgc2hpZWxkUiA9IHBsYW5ldFIgKiAoMS4zNSArIHNoaWVsZFN0cmVuZ3RoICogMC43NSk7XG4gICAgICB0aGlzLmF1cm9yYUdmeC5saW5lU3R5bGUoMiwgMHgwMGY1ZDQsIDAuMTggKyBzaGllbGRTdHJlbmd0aCAqIDAuMzgpO1xuICAgICAgdGhpcy5hdXJvcmFHZnguc3Ryb2tlQ2lyY2xlKHB4LCBweSwgc2hpZWxkUik7XG4gICAgICB0aGlzLmF1cm9yYUdmeC5saW5lU3R5bGUoMS40LCAweDlkNGVkZCwgMC4xNCArIHNoaWVsZFN0cmVuZ3RoICogMC4zMik7XG4gICAgICB0aGlzLmF1cm9yYUdmeC5zdHJva2VDaXJjbGUocHgsIHB5LCBzaGllbGRSICogMS4yNCk7XG4gICAgfVxuXG4gICAgaWYgKHN0LmZsdXhBY3RpdmUpIHtcbiAgICAgIC8vIEdsb3dpbmcgcG9sYXIgYXVyb3JhIGNyb3duIG9uIHRoZSBwbGFuZXQgc3luY2VkIHRvIHJhZGlvQnVyc3RQdWxzZVxuICAgICAgY29uc3QgYXVyb3JhUiA9IHBsYW5ldFIgKiAoMC45NSArIHN0LnJhZGlvQnVyc3RQdWxzZSAqIDAuNTUpO1xuICAgICAgY29uc3QgY29sb3IgPSBzdC5hbm9tYWx5LmFjdGl2ZSA/IDB4ZmZiNzAzIDogMHgwMGY1ZDQ7XG4gICAgICB0aGlzLmF1cm9yYUdmeC5saW5lU3R5bGUoMy4yLCBjb2xvciwgMC41NSArIHN0LnJhZGlvQnVyc3RQdWxzZSAqIDAuNDUpO1xuICAgICAgdGhpcy5hdXJvcmFHZnguc3Ryb2tlQ2lyY2xlKHB4LCBweSwgYXVyb3JhUik7XG5cbiAgICAgIC8vIEV4cGFuZGluZyByYWRpbyB3YXZlIHB1bHNlIHJpbmcgb24gZWFjaCBidXJzdFxuICAgICAgaWYgKHN0LnJhZGlvQnVyc3RQdWxzZSA+IDAuMikge1xuICAgICAgICBjb25zdCByaW5nUiA9IHBsYW5ldFIgKiAoMS4yICsgKDEgLSBzdC5yYWRpb0J1cnN0UHVsc2UpICogMi40KTtcbiAgICAgICAgdGhpcy5hdXJvcmFHZngubGluZVN0eWxlKDIsIDB4OWQ0ZWRkLCBzdC5yYWRpb0J1cnN0UHVsc2UgKiAwLjY1KTtcbiAgICAgICAgdGhpcy5hdXJvcmFHZnguc3Ryb2tlQ2lyY2xlKHB4LCBweSwgcmluZ1IpO1xuICAgICAgfVxuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCB7IENvbmNlcHRFbnRyeSwgQ29uY2VwdElkLCBFeG9wbGFuZXRTeXN0ZW0gfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUUzogUmVjb3JkPENvbmNlcHRJZCwgQ29uY2VwdEVudHJ5PiA9IHtcbiAgYWxmdmVuX3pvbmU6IHtcbiAgICBpZDogJ2FsZnZlbl96b25lJyxcbiAgICB0aXRsZTogJ0FsZnZcdTAwRTluIFpvbmUnLFxuICAgIHRhZzogJ01BR05FVE9TUEhFUkUgQk9VTkRBUlknLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdUaGUgQWxmdlx1MDBFOW4gWm9uZSBpcyB0aGUgbWFnbmV0aWMgXCJzcGxhc2ggem9uZVwiIGFyb3VuZCBhIHN0YXIgd2hlcmUgdGhlIHN0YXJcXCdzIG1hZ25ldGljIGZpZWxkIGlzIHN0cm9uZ2VyIHRoYW4gaXRzIHNvbGFyIHdpbmQuIFdoZW4gYSBwbGFuZXQgb3JiaXRzIGluc2lkZSB0aGlzIHpvbmUsIG1hZ25ldGljIHdhdmVzIGNhbiB0cmF2ZWwgZGlyZWN0bHkgYmFjayB0byB0aGUgc3RhciEnLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnTkFTQVxcJ3MgUGFya2VyIFNvbGFyIFByb2JlIGJlY2FtZSB0aGUgZmlyc3Qgc3BhY2VjcmFmdCB0byBmbHkgaW5zaWRlIG91ciBvd24gU3VuXFwncyBBbGZ2XHUwMEU5biBab25lIGluIDIwMjEgdG8gc3R1ZHkgaG93IHNvbGFyIHdpbmQgYWNjZWxlcmF0ZXMuJyxcbiAgfSxcbiAgbWFnbmV0aWNfZmx1eF90dWJlOiB7XG4gICAgaWQ6ICdtYWduZXRpY19mbHV4X3R1YmUnLFxuICAgIHRpdGxlOiAnTWFnbmV0aWMgRmx1eCBUdWJlJyxcbiAgICB0YWc6ICdTVEFSLVBMQU5FVCBDSVJDVUlUJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQSBNYWduZXRpYyBGbHV4IFR1YmUgaXMgYW4gaW52aXNpYmxlIGVsZWN0cmljIGJyaWRnZSBtYWRlIG9mIGNvbm5lY3RlZCBtYWduZXRpYyBmaWVsZCBsaW5lcyBzdHJldGNoaW5nIGJldHdlZW4gYSBwbGFuZXQgYW5kIGl0cyBob3N0IHN0YXIuIEFzIHRoZSBwbGFuZXQgb3JiaXRzLCBpdCBhY3RzIGxpa2UgYSBnaWFudCBjb3NtaWMgZ2VuZXJhdG9yIHB1c2hpbmcgZWxlY3RyaWMgY3VycmVudHMgYWxvbmcgdGhlIHR1YmUhJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ0luIG91ciBvd24gc29sYXIgc3lzdGVtLCBKdXBpdGVyIGFuZCBpdHMgdm9sY2FuaWMgbW9vbiBJbyBzaGFyZSBhIG1hc3NpdmUgbWFnbmV0aWMgZmx1eCB0dWJlIGNhcnJ5aW5nIG1pbGxpb25zIG9mIGFtcHMgb2YgZWxlY3RyaWNpdHkhJyxcbiAgfSxcbiAgcGxhbmV0YXJ5X2R5bmFtbzoge1xuICAgIGlkOiAncGxhbmV0YXJ5X2R5bmFtbycsXG4gICAgdGl0bGU6ICdQbGFuZXRhcnkgRHluYW1vJyxcbiAgICB0YWc6ICdQUk9URUNUSVZFIFNISUVMRCBFTkdJTkUnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdEZWVwIGluc2lkZSBhIHJvY2t5IHBsYW5ldCwgc3dpcmxpbmcgbGlxdWlkIGlyb24gYWN0cyBsaWtlIGEgbmF0dXJhbCBkeW5hbW8gKGVsZWN0cmljIGdlbmVyYXRvcikgdGhhdCBjcmVhdGVzIGEgbWFnbmV0aWMgc2hpZWxkIGFyb3VuZCB0aGUgd29ybGQuIFRoaXMgc2hpZWxkIGRlZmxlY3RzIGhhcnNoIHNwYWNlIHJhZGlhdGlvbiBhbmQgaGVscHMgcHJvdGVjdCBhIHBsYW5ldFxcJ3MgYXRtb3NwaGVyZS4nLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnRWFydGhcXCdzIG1vbHRlbiBvdXRlciBjb3JlIGNyZWF0ZXMgYSB+MC41IEdhdXNzIG1hZ25ldGljIGZpZWxkIHRoYXQgcHJvdGVjdHMgb3VyIGF0bW9zcGhlcmUgYW5kIHBvd2VycyB0aGUgTm9ydGhlcm4gYW5kIFNvdXRoZXJuIExpZ2h0cy4nLFxuICB9LFxuICByYWRpb19hdXJvcmE6IHtcbiAgICBpZDogJ3JhZGlvX2F1cm9yYScsXG4gICAgdGl0bGU6ICdTeW5jaHJvbml6ZWQgUmFkaW8gQXVyb3JhJyxcbiAgICB0YWc6ICdDT1NNSUMgTElHSFRIT1VTRSBTSUdOQUwnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdXaGVuIGVsZWN0cmljIGN1cnJlbnRzIGZyb20gYSBNYWduZXRpYyBGbHV4IFR1YmUgc2xhbSBpbnRvIHRoZSBwb2xlcyBvZiBib3RoIHRoZSBwbGFuZXQgYW5kIGl0cyBzdGFyLCB0aGV5IHNwYXJrIGdsb3dpbmcgYXVyb3JhcyB0aGF0IGJyb2FkY2FzdCByZXBlYXRpbmcgcmFkaW8gd2F2ZXMgc3luY2VkIHRvIHRoZSBwbGFuZXRcXCdzIG9yYml0LicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdBc3Ryb25vbWVycyB1c2UgZ2lhbnQgcmFkaW8gdGVsZXNjb3BlIGFycmF5cyBvbiBFYXJ0aCAobGlrZSB0aGUgVmVyeSBMYXJnZSBBcnJheSkgdG8gbGlzdGVuIGZvciB0aGVzZSByZXBlYXRpbmcgcmFkaW8gYnVyc3RzIGFuZCBjb25maXJtIGV4b3BsYW5ldCBtYWduZXRpYyBzaGllbGRzIGZyb20gbGlnaHQteWVhcnMgYXdheS4nLFxuICB9LFxuICBtYWduZXRpY19hbm9tYWx5OiB7XG4gICAgaWQ6ICdtYWduZXRpY19hbm9tYWx5JyxcbiAgICB0aXRsZTogJ01hZ25ldGljIEFub21hbHkgU3Bpa2UnLFxuICAgIHRhZzogJ1NPTEFSIFdFQVRIRVIgU1VSR0UnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdBY3RpdmUgc3RhcnMgb2NjYXNpb25hbGx5IHVubGVhc2ggc3VkZGVuIGJ1cnN0cyBvZiBtYWduZXRpYyBlbmVyZ3kgYWxvbmcgdGhlIGZsdXggdHViZS4gVGhlc2Ugdm9sdGFnZSBzcGlrZXMgdGVtcG9yYXJpbHkgc2hpZnQgdGhlIGF1cm9yYVxcJ3MgcmFkaW8gZnJlcXVlbmN5IGFuZCBwb3dlciwgc28gYXN0cm9ub21lcnMgbXVzdCBxdWlja2x5IHJldHVuZSB0aGVpciByZWNlaXZlcnMgdG8ga2VlcCBzaWduYWwgbG9jayEnLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnU3BhY2Utd2VhdGhlciBmb3JlY2FzdGVycyBtb25pdG9yIHNpbWlsYXIgc29sYXIgZmxhcmVzIGFuZCBnZW9tYWduZXRpYyBzdG9ybXMgYXJvdW5kIG91ciBTdW4gdG8gcHJvdGVjdCBzYXRlbGxpdGVzIGFuZCBwb3dlciBncmlkcyBvbiBFYXJ0aC4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEVYT1BMQU5FVF9TWVNURU1TOiBFeG9wbGFuZXRTeXN0ZW1bXSA9IFtcbiAge1xuICAgIGlkOiAneXpfY2V0aV9iJyxcbiAgICBpbmRleDogMCxcbiAgICBuYW1lOiAnWVogQ2V0aSBiJyxcbiAgICBzdGFyTmFtZTogJ1laIENldGknLFxuICAgIHN0YXJUeXBlOiAnQ2FsbSBSZWQgRHdhcmYgKE00LjVWKScsXG4gICAgZGlzdGFuY2VMeTogMTIuMSxcbiAgICBzdGFyVGV4dHVyZTogJ3N0YXJfcmVkX2R3YXJmJyxcbiAgICBwbGFuZXRUZXh0dXJlOiAncGxhbmV0X3JvY2t5X2NvcmUnLFxuICAgIHN0YXJDb2xvckhleDogMHhmZjdiNDIsXG4gICAgYXVyb3JhQ29sb3JIZXg6IDB4MDBmNWQ0LFxuICAgIGFsZnZlblJhZGl1czogNi40LFxuICAgIHRhcmdldE9yYml0OiA0LjYsXG4gICAgb3JiaXRUb2xlcmFuY2U6IDAuNzUsXG4gICAgbWluRHluYW1vRm9yRmx1eDogMS40LFxuICAgIHRhcmdldER5bmFtbzogMi40LFxuICAgIGR5bmFtb1RvbGVyYW5jZTogMC41NSxcbiAgICB0YXJnZXRGcmVxOiAxNjUsXG4gICAgZnJlcVRvbGVyYW5jZTogMTgsXG4gICAgc3RhcnRPcmJpdDogOS42LFxuICAgIHN0YXJ0RHluYW1vOiAwLjQsXG4gICAgc3RhcnRGcmVxOiAxMTAsXG4gICAgYmFzZVBlcmlvZERheXM6IDIuMDIsXG4gICAgaGFzQW5vbWFsaWVzOiBmYWxzZSxcbiAgICBhbm9tYWx5SW50ZXJ2YWxTZWM6IDk5OSxcbiAgICBhbm9tYWx5RHVyYXRpb25TZWM6IDAsXG4gICAgYW5vbWFseUZyZXFTaGlmdDogMCxcbiAgICBhbm9tYWx5RHluYW1vU2hpZnQ6IDAsXG4gICAgbWFwWDogMC4xNCxcbiAgICBtYXBZOiAwLjYyLFxuICAgIGJyaWVmaW5nOiAnQSByb2NreSBFYXJ0aC1zaXplZCBleG9wbGFuZXQgb25seSAxMiBsaWdodC15ZWFycyBhd2F5XHUyMDE0b25lIG9mIHRoZSBzdHJvbmdlc3QgcmVhbC13b3JsZCBjYW5kaWRhdGVzIGZvciBzdGFyLXBsYW5ldCByYWRpbyBidXJzdHMhJyxcbiAgICBkaXNjb3ZlcnlTdW1tYXJ5OiAnWW91IGxvY2tlZCBvbnRvIHJlcGVhdGluZyByYWRpbyBidXJzdHMgc3luY2VkIHRvIFlaIENldGkgYlxcJ3MgMi1kYXkgb3JiaXQsIGNvbmZpcm1pbmcgYSBnbG93aW5nIHN0YXItcGxhbmV0IG1hZ25ldGljIGZsdXggYnJpZGdlIScsXG4gICAgcmVhbFdvcmxkSW5zaWdodDogJ0luIDIwMjMsIGFzdHJvbm9tZXJzIHVzaW5nIHRoZSBWZXJ5IExhcmdlIEFycmF5IGRldGVjdGVkIHJlcGVhdGluZyByYWRpbyBzaWduYWxzIGZyb20gWVogQ2V0aSB0aGF0IG1hdGNoIHRoZSBvcmJpdGFsIHBlcmlvZCBvZiBZWiBDZXRpIGIuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncHJveGltYV9kJyxcbiAgICBpbmRleDogMSxcbiAgICBuYW1lOiAnUHJveGltYSBDZW50YXVyaSBkJyxcbiAgICBzdGFyTmFtZTogJ1Byb3hpbWEgQ2VudGF1cmknLFxuICAgIHN0YXJUeXBlOiAnRmxhcmUgUmVkIER3YXJmIChNNS41ViknLFxuICAgIGRpc3RhbmNlTHk6IDQuMjQsXG4gICAgc3RhclRleHR1cmU6ICdzdGFyX3JlZF9kd2FyZicsXG4gICAgcGxhbmV0VGV4dHVyZTogJ3BsYW5ldF9yb2NreV9jb3JlJyxcbiAgICBzdGFyQ29sb3JIZXg6IDB4ZmY2MjM2LFxuICAgIGF1cm9yYUNvbG9ySGV4OiAweDAwZjVkNCxcbiAgICBhbGZ2ZW5SYWRpdXM6IDUuOCxcbiAgICB0YXJnZXRPcmJpdDogNC4wLFxuICAgIG9yYml0VG9sZXJhbmNlOiAwLjY1LFxuICAgIG1pbkR5bmFtb0ZvckZsdXg6IDEuOCxcbiAgICB0YXJnZXREeW5hbW86IDMuMSxcbiAgICBkeW5hbW9Ub2xlcmFuY2U6IDAuNDgsXG4gICAgdGFyZ2V0RnJlcTogMjE1LFxuICAgIGZyZXFUb2xlcmFuY2U6IDE2LFxuICAgIHN0YXJ0T3JiaXQ6IDguOCxcbiAgICBzdGFydER5bmFtbzogMC43LFxuICAgIHN0YXJ0RnJlcTogMTMwLFxuICAgIGJhc2VQZXJpb2REYXlzOiAxLjY1LFxuICAgIGhhc0Fub21hbGllczogZmFsc2UsXG4gICAgYW5vbWFseUludGVydmFsU2VjOiA5OTksXG4gICAgYW5vbWFseUR1cmF0aW9uU2VjOiAwLFxuICAgIGFub21hbHlGcmVxU2hpZnQ6IDAsXG4gICAgYW5vbWFseUR5bmFtb1NoaWZ0OiAwLFxuICAgIG1hcFg6IDAuMzMsXG4gICAgbWFwWTogMC4zNCxcbiAgICBicmllZmluZzogJ09yYml0aW5nIG91ciBjbG9zZXN0IG5laWdoYm9yaW5nIHN0YXIsIHRoaXMgbGlnaHR3ZWlnaHQgcm9ja3kgd29ybGQgZmFjZXMgaW50ZW5zZSBzdGVsbGFyIHdpbmQgYW5kIG5lZWRzIGEgc3Ryb25nIGR5bmFtbyB0byBob2xkIGl0cyBzaGllbGQuJyxcbiAgICBkaXNjb3ZlcnlTdW1tYXJ5OiAnU2hpZWxkIGNvbmZpcm1lZCEgUHJveGltYSBDZW50YXVyaSBkXFwncyAzLjEgR2F1c3MgcGxhbmV0YXJ5IGR5bmFtbyBjdXRzIGNsZWFubHkgdGhyb3VnaCB0aGUgcmVkIGR3YXJmXFwncyBBbGZ2XHUwMEU5biBab25lLicsXG4gICAgcmVhbFdvcmxkSW5zaWdodDogJ1JlZCBkd2FyZnMgYXJlIHRoZSBtb3N0IGNvbW1vbiBzdGFycyBpbiBvdXIgZ2FsYXh5LCBzbyBjaGVja2luZyB3aGV0aGVyIGNsb3NlLWluIHJvY2t5IHdvcmxkcyBrZWVwIG1hZ25ldGljIHNoaWVsZHMgaXMga2V5IHRvIGZpbmRpbmcgaGFiaXRhYmxlIHBsYW5ldHMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAndHJhcHBpc3RfMWInLFxuICAgIGluZGV4OiAyLFxuICAgIG5hbWU6ICdUUkFQUElTVC0xIGInLFxuICAgIHN0YXJOYW1lOiAnVFJBUFBJU1QtMScsXG4gICAgc3RhclR5cGU6ICdVbHRyYS1Db29sIER3YXJmIChNOFYpJyxcbiAgICBkaXN0YW5jZUx5OiA0MC43LFxuICAgIHN0YXJUZXh0dXJlOiAnc3Rhcl9yZWRfZHdhcmYnLFxuICAgIHBsYW5ldFRleHR1cmU6ICdwbGFuZXRfb2NlYW5fc2hpZWxkJyxcbiAgICBzdGFyQ29sb3JIZXg6IDB4ZmY1YTZlLFxuICAgIGF1cm9yYUNvbG9ySGV4OiAweDlkNGVkZCxcbiAgICBhbGZ2ZW5SYWRpdXM6IDUuNSxcbiAgICB0YXJnZXRPcmJpdDogMy42LFxuICAgIG9yYml0VG9sZXJhbmNlOiAwLjYsXG4gICAgbWluRHluYW1vRm9yRmx1eDogMi4wLFxuICAgIHRhcmdldER5bmFtbzogMy40LFxuICAgIGR5bmFtb1RvbGVyYW5jZTogMC40NixcbiAgICB0YXJnZXRGcmVxOiAxODUsXG4gICAgZnJlcVRvbGVyYW5jZTogMTUsXG4gICAgc3RhcnRPcmJpdDogOC40LFxuICAgIHN0YXJ0RHluYW1vOiAwLjksXG4gICAgc3RhcnRGcmVxOiAyNTAsXG4gICAgYmFzZVBlcmlvZERheXM6IDEuNTEsXG4gICAgaGFzQW5vbWFsaWVzOiB0cnVlLFxuICAgIGFub21hbHlJbnRlcnZhbFNlYzogMTEsXG4gICAgYW5vbWFseUR1cmF0aW9uU2VjOiA0LjUsXG4gICAgYW5vbWFseUZyZXFTaGlmdDogMzYsXG4gICAgYW5vbWFseUR5bmFtb1NoaWZ0OiAwLjcsXG4gICAgbWFwWDogMC41MixcbiAgICBtYXBZOiAwLjY2LFxuICAgIGJyaWVmaW5nOiAnUGFydCBvZiBhIGZhbW91cyA3LXBsYW5ldCBzeXN0ZW0hIFdhdGNoIG91dCBmb3IgTWFnbmV0aWMgQW5vbWFseSBTcGlrZXNcdTIwMTRzdWRkZW4gdm9sdGFnZSBzdXJnZXMgdGhhdCBtb21lbnRhcmlseSBzaGlmdCB0aGUgcmFkaW8gc2lnbmFsLicsXG4gICAgZGlzY292ZXJ5U3VtbWFyeTogJ1lvdSByb2RlIG91dCB0aGUgbWFnbmV0aWMgYW5vbWFseSBzcGlrZXMgYW5kIHZlcmlmaWVkIFRSQVBQSVNULTEgYlxcJ3MgcmVzb25hbnQgZmx1eCB0dWJlIScsXG4gICAgcmVhbFdvcmxkSW5zaWdodDogJ0JlY2F1c2UgVFJBUFBJU1QtMSBpcyBiYXJlbHkgbGFyZ2VyIHRoYW4gSnVwaXRlciwgaXRzIHBsYW5ldHMgb3JiaXQgZXh0cmFvcmRpbmFyaWx5IGNsb3NlIGFuZCBleHBlcmllbmNlIGRyYW1hdGljIG1hZ25ldGljIGNvdXBsaW5nLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2tlcGxlcl83OGInLFxuICAgIGluZGV4OiAzLFxuICAgIG5hbWU6ICdLZXBsZXItNzggYicsXG4gICAgc3Rhck5hbWU6ICdLZXBsZXItNzgnLFxuICAgIHN0YXJUeXBlOiAnQWN0aXZlIFlvdW5nIFN0YXIgKEcvSyknLFxuICAgIGRpc3RhbmNlTHk6IDQwNyxcbiAgICBzdGFyVGV4dHVyZTogJ3N0YXJfYmx1ZV9zdWJkd2FyZicsXG4gICAgcGxhbmV0VGV4dHVyZTogJ3BsYW5ldF9sYXZhX3dvcmxkJyxcbiAgICBzdGFyQ29sb3JIZXg6IDB4MzhkOWZmLFxuICAgIGF1cm9yYUNvbG9ySGV4OiAweDAwZjVkNCxcbiAgICBhbGZ2ZW5SYWRpdXM6IDUuMixcbiAgICB0YXJnZXRPcmJpdDogMy4xLFxuICAgIG9yYml0VG9sZXJhbmNlOiAwLjU1LFxuICAgIG1pbkR5bmFtb0ZvckZsdXg6IDIuMyxcbiAgICB0YXJnZXREeW5hbW86IDMuOSxcbiAgICBkeW5hbW9Ub2xlcmFuY2U6IDAuNDQsXG4gICAgdGFyZ2V0RnJlcTogMjU1LFxuICAgIGZyZXFUb2xlcmFuY2U6IDE0LFxuICAgIHN0YXJ0T3JiaXQ6IDcuOCxcbiAgICBzdGFydER5bmFtbzogMS4wLFxuICAgIHN0YXJ0RnJlcTogMTIwLFxuICAgIGJhc2VQZXJpb2REYXlzOiAwLjg1LFxuICAgIGhhc0Fub21hbGllczogdHJ1ZSxcbiAgICBhbm9tYWx5SW50ZXJ2YWxTZWM6IDkuNSxcbiAgICBhbm9tYWx5RHVyYXRpb25TZWM6IDQuOCxcbiAgICBhbm9tYWx5RnJlcVNoaWZ0OiAtNDIsXG4gICAgYW5vbWFseUR5bmFtb1NoaWZ0OiAwLjgsXG4gICAgbWFwWDogMC43MixcbiAgICBtYXBZOiAwLjMwLFxuICAgIGJyaWVmaW5nOiAnQW4gdWx0cmEtc2hvcnQtcGVyaW9kIGxhdmEgd29ybGQgd2hpcHBpbmcgYXJvdW5kIGEgbWFnbmV0aXplZCBzdGFyIGluIGxlc3MgdGhhbiBhIGRheSEgRXhwZWN0IGJyaXNrIGFub21hbHkgc3VyZ2VzLicsXG4gICAgZGlzY292ZXJ5U3VtbWFyeTogJ0luY3JlZGlibGUgdHVuaW5nISBLZXBsZXItNzggYlxcJ3Mgc3VwZXJoZWF0ZWQgaXJvbiBjb3JlIGRyaXZlcyBhIGJsYXppbmcgdHVycXVvaXNlIGZsdXggYnJpZGdlIGRlc3BpdGUgZXh0cmVtZSBzdGVsbGFyIHN1cmdlcy4nLFxuICAgIHJlYWxXb3JsZEluc2lnaHQ6ICdVbHRyYS1zaG9ydC1wZXJpb2Qgcm9ja3kgcGxhbmV0cyBjYW4gZ2VuZXJhdGUgZWxlY3RyaWMgY3VycmVudHMgdGhvdXNhbmRzIG9mIHRpbWVzIHN0cm9uZ2VyIHRoYW4gRWFydGhcXCdzIGF1cm9yYXMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZ2xpZXNlXzg4N2MnLFxuICAgIGluZGV4OiA0LFxuICAgIG5hbWU6ICdHbGllc2UgODg3IGMnLFxuICAgIHN0YXJOYW1lOiAnR2xpZXNlIDg4NycsXG4gICAgc3RhclR5cGU6ICdNYWduZXRpemVkIFN1YmR3YXJmJyxcbiAgICBkaXN0YW5jZUx5OiAxMC43LFxuICAgIHN0YXJUZXh0dXJlOiAnc3Rhcl9ibHVlX3N1YmR3YXJmJyxcbiAgICBwbGFuZXRUZXh0dXJlOiAncGxhbmV0X29jZWFuX3NoaWVsZCcsXG4gICAgc3RhckNvbG9ySGV4OiAweDAwZTVmZixcbiAgICBhdXJvcmFDb2xvckhleDogMHgwMGY1ZDQsXG4gICAgYWxmdmVuUmFkaXVzOiA1LjAsXG4gICAgdGFyZ2V0T3JiaXQ6IDIuOSxcbiAgICBvcmJpdFRvbGVyYW5jZTogMC41MixcbiAgICBtaW5EeW5hbW9Gb3JGbHV4OiAyLjYsXG4gICAgdGFyZ2V0RHluYW1vOiA0LjMsXG4gICAgZHluYW1vVG9sZXJhbmNlOiAwLjQyLFxuICAgIHRhcmdldEZyZXE6IDI4MCxcbiAgICBmcmVxVG9sZXJhbmNlOiAxNCxcbiAgICBzdGFydE9yYml0OiA4LjYsXG4gICAgc3RhcnREeW5hbW86IDEuMSxcbiAgICBzdGFydEZyZXE6IDEwNSxcbiAgICBiYXNlUGVyaW9kRGF5czogMS4xMixcbiAgICBoYXNBbm9tYWxpZXM6IHRydWUsXG4gICAgYW5vbWFseUludGVydmFsU2VjOiA4LjUsXG4gICAgYW5vbWFseUR1cmF0aW9uU2VjOiA1LjAsXG4gICAgYW5vbWFseUZyZXFTaGlmdDogLTQ4LFxuICAgIGFub21hbHlEeW5hbW9TaGlmdDogLTAuOSxcbiAgICBtYXBYOiAwLjg4LFxuICAgIG1hcFk6IDAuNTgsXG4gICAgYnJpZWZpbmc6ICdGaW5hbCBzdXJ2ZXkgdGFyZ2V0ISBBIHN1cGVyLUVhcnRoIGJhdGhlZCBpbiBhbiBhY3RpdmUgc3RhclxcJ3MgaGlnaC12b2x0YWdlIEFsZnZcdTAwRTluIFpvbmUuIE1hc3RlciB0aGUgc3VyZ2VzIHRvIGNvbXBsZXRlIHRoZSBHYWxhY3RpYyBNYWduZXRvc3BoZXJlIFN1cnZleSEnLFxuICAgIGRpc2NvdmVyeVN1bW1hcnk6ICdTdXJ2ZXkgY29tcGxldGUhIFlvdSBkZWNvZGVkIEdsaWVzZSA4ODcgY1xcJ3Mgc3VwZXItYXVyb3JhIGFuZCBtYXBwZWQgcHJvdGVjdGl2ZSBwbGFuZXRhcnkgc2hpZWxkcyBhY3Jvc3MgZml2ZSBhbGllbiBzdGFyIHN5c3RlbXMhJyxcbiAgICByZWFsV29ybGRJbnNpZ2h0OiAnRnV0dXJlIHJhZGlvIG9ic2VydmF0b3JpZXMgbGlrZSB0aGUgU3F1YXJlIEtpbG9tZXRyZSBBcnJheSB3aWxsIHVzZSB0aGVzZSBleGFjdCBmcmVxdWVuY3ktbWF0Y2hpbmcgbWV0aG9kcyB0byBzZWFyY2ggZm9yIHNoaWVsZGVkIEVhcnRoLWxpa2Ugd29ybGRzLicsXG4gIH0sXG5dO1xuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgRVhPUExBTkVUX1NZU1RFTVMgfSBmcm9tICcuLi9kYXRhL3N5c3RlbXMnO1xuaW1wb3J0IHsgQ29uY2VwdElkLCBFeG9wbGFuZXRTeXN0ZW0sIFNhdmVEYXRhLCBTaW11bGF0aW9uU3RhdGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2F1cm9yYV9mbHV4X3R1bmVyX3NhdmVfdjEnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICB1bmxvY2tlZEluZGV4OiAwLFxuICB2ZXJpZmllZElkczogW10sXG4gIHNlZW5Db25jZXB0czogW10sXG4gIHR1dG9yaWFsQ29tcGxldGVkOiBmYWxzZSxcbiAgc2NvcmU6IDAsXG59O1xuXG5leHBvcnQgaW50ZXJmYWNlIFBoeXNpY3NFdmVudHMge1xuICBzdGF0ZUNoYW5nZWQ6IChzdGF0ZTogU2ltdWxhdGlvblN0YXRlLCBzeXN0ZW06IEV4b3BsYW5ldFN5c3RlbSkgPT4gdm9pZDtcbiAgYWxmdmVuRW50ZXJlZDogKCkgPT4gdm9pZDtcbiAgZmx1eElnbml0ZWQ6ICgpID0+IHZvaWQ7XG4gIHJhZGlvQnVyc3RQaW5nOiAobWF0Y2g6IG51bWJlcikgPT4gdm9pZDtcbiAgYW5vbWFseVN0YXJ0ZWQ6IChzeXN0ZW06IEV4b3BsYW5ldFN5c3RlbSkgPT4gdm9pZDtcbiAgY29uY2VwdERpc2NvdmVyZWQ6IChjb25jZXB0SWQ6IENvbmNlcHRJZCkgPT4gdm9pZDtcbiAgc3lzdGVtVmVyaWZpZWQ6IChzeXN0ZW06IEV4b3BsYW5ldFN5c3RlbSwgYWxsQ29tcGxldGU6IGJvb2xlYW4pID0+IHZvaWQ7XG4gIHN5c3RlbUNoYW5nZWQ6IChzeXN0ZW06IEV4b3BsYW5ldFN5c3RlbSkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIFBoeXNpY3NFbmdpbmUgZXh0ZW5kcyBFdmVudEVtaXR0ZXI8UGh5c2ljc0V2ZW50cz4ge1xuICBwdWJsaWMgc3RhdGU6IFNpbXVsYXRpb25TdGF0ZTtcbiAgcHVibGljIHNhdmU6IFNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIHByaXZhdGUgcHJldkluc2lkZUFsZnZlbiA9IGZhbHNlO1xuICBwcml2YXRlIHByZXZGbHV4QWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgcHJldkJ1cnN0UGhhc2UgPSAwO1xuICBwcml2YXRlIHZlcmlmaWVkVGhpc1J1biA9IGZhbHNlO1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCk7XG4gICAgY29uc3Qgc3lzID0gRVhPUExBTkVUX1NZU1RFTVNbMF07XG4gICAgdGhpcy5zdGF0ZSA9IHtcbiAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgIHN5c3RlbUluZGV4OiAwLFxuICAgICAgb3JiaXRSYWRpdXM6IHN5cy5zdGFydE9yYml0LFxuICAgICAgZHluYW1vU3RyZW5ndGg6IHN5cy5zdGFydER5bmFtbyxcbiAgICAgIHJlY2VpdmVyRnJlcTogc3lzLnN0YXJ0RnJlcSxcbiAgICAgIHBsYW5ldEFuZ2xlOiAwLjQsXG4gICAgICBpbnNpZGVBbGZ2ZW46IGZhbHNlLFxuICAgICAgZmx1eEFjdGl2ZTogZmFsc2UsXG4gICAgICBmbHV4SW50ZW5zaXR5OiAwLFxuICAgICAgc2lnbmFsTWF0Y2g6IDAsXG4gICAgICBsb2NrUHJvZ3Jlc3M6IDAsXG4gICAgICBvcmJpdE1hdGNoOiAwLFxuICAgICAgZHluYW1vTWF0Y2g6IDAsXG4gICAgICBmcmVxTWF0Y2g6IDAsXG4gICAgICBvcmJpdGFsUGVyaW9kRGF5czogdGhpcy5jb21wdXRlT3JiaXRhbFBlcmlvZChzeXMsIHN5cy5zdGFydE9yYml0KSxcbiAgICAgIHJhZGlvQnVyc3RQdWxzZTogMCxcbiAgICAgIGFub21hbHk6IHtcbiAgICAgICAgYWN0aXZlOiBmYWxzZSxcbiAgICAgICAgdGltZXI6IDAsXG4gICAgICAgIGNvb2xkb3duOiBzeXMuYW5vbWFseUludGVydmFsU2VjLFxuICAgICAgICBmcmVxRGVsdGE6IDAsXG4gICAgICAgIGR5bmFtb0RlbHRhOiAwLFxuICAgICAgfSxcbiAgICAgIHR1dG9yaWFsU3RlcDogMCxcbiAgICAgIHBhdXNlZDogZmFsc2UsXG4gICAgICBzY29yZTogMCxcbiAgICAgIHZlcmlmaWVkQ291bnQ6IDAsXG4gICAgICB0b3RhbFN5c3RlbXM6IEVYT1BMQU5FVF9TWVNURU1TLmxlbmd0aCxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGFzeW5jIGluaXRQZXJzaXN0ZW5jZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCBsb2FkU3RhdGU8U2F2ZURhdGE+KFNBVkVfS0VZLCBERUZBVUxUX1NBVkUpO1xuICAgIHRoaXMuc2F2ZSA9IHtcbiAgICAgIC4uLnN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpLFxuICAgICAgLi4ubG9hZGVkLFxuICAgICAgdW5sb2NrZWRJbmRleDogTnVtYmVyLmlzRmluaXRlKGxvYWRlZD8udW5sb2NrZWRJbmRleClcbiAgICAgICAgPyBNYXRoLm1heCgwLCBNYXRoLm1pbihFWE9QTEFORVRfU1lTVEVNUy5sZW5ndGggLSAxLCBsb2FkZWQudW5sb2NrZWRJbmRleCkpXG4gICAgICAgIDogMCxcbiAgICAgIHZlcmlmaWVkSWRzOiBBcnJheS5pc0FycmF5KGxvYWRlZD8udmVyaWZpZWRJZHMpID8gbG9hZGVkLnZlcmlmaWVkSWRzIDogW10sXG4gICAgICBzZWVuQ29uY2VwdHM6IEFycmF5LmlzQXJyYXkobG9hZGVkPy5zZWVuQ29uY2VwdHMpID8gbG9hZGVkLnNlZW5Db25jZXB0cyA6IFtdLFxuICAgICAgc2NvcmU6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQ/LnNjb3JlKSA/IGxvYWRlZC5zY29yZSA6IDAsXG4gICAgICB0dXRvcmlhbENvbXBsZXRlZDogQm9vbGVhbihsb2FkZWQ/LnR1dG9yaWFsQ29tcGxldGVkKSxcbiAgICB9O1xuICAgIHRoaXMuc3RhdGUuc2NvcmUgPSB0aGlzLnNhdmUuc2NvcmU7XG4gICAgdGhpcy5zdGF0ZS52ZXJpZmllZENvdW50ID0gdGhpcy5zYXZlLnZlcmlmaWVkSWRzLmxlbmd0aDtcbiAgICB0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA9IHRoaXMuc2F2ZS50dXRvcmlhbENvbXBsZXRlZCA/IDMgOiAwO1xuXG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoe1xuICAgICAgW1NBVkVfS0VZXTogdGhpcy5zYXZlLFxuICAgIH0pLCB7IGludGVydmFsTXM6IDEyMDAwIH0pO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlPy4oKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRDdXJyZW50U3lzdGVtKCk6IEV4b3BsYW5ldFN5c3RlbSB7XG4gICAgcmV0dXJuIEVYT1BMQU5FVF9TWVNURU1TW3RoaXMuc3RhdGUuc3lzdGVtSW5kZXhdID8/IEVYT1BMQU5FVF9TWVNURU1TWzBdO1xuICB9XG5cbiAgcHVibGljIGdldEVmZmVjdGl2ZVRhcmdldHMoKTogeyBvcmJpdDogbnVtYmVyOyBkeW5hbW86IG51bWJlcjsgZnJlcTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHN5cyA9IHRoaXMuZ2V0Q3VycmVudFN5c3RlbSgpO1xuICAgIGNvbnN0IGFub20gPSB0aGlzLnN0YXRlLmFub21hbHk7XG4gICAgcmV0dXJuIHtcbiAgICAgIG9yYml0OiBzeXMudGFyZ2V0T3JiaXQsXG4gICAgICBkeW5hbW86IE1hdGgubWF4KDAuNCwgTWF0aC5taW4oNC45LCBzeXMudGFyZ2V0RHluYW1vICsgKGFub20uYWN0aXZlID8gYW5vbS5keW5hbW9EZWx0YSA6IDApKSksXG4gICAgICBmcmVxOiBNYXRoLm1heCg2NSwgTWF0aC5taW4oMzE1LCBzeXMudGFyZ2V0RnJlcSArIChhbm9tLmFjdGl2ZSA/IGFub20uZnJlcURlbHRhIDogMCkpKSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnN0YXRlLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2VsZWN0U3lzdGVtKHRoaXMuc3RhdGUuc3lzdGVtSW5kZXgpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdFN5c3RlbShpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDAsIE1hdGgubWluKEVYT1BMQU5FVF9TWVNURU1TLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgY29uc3Qgc3lzID0gRVhPUExBTkVUX1NZU1RFTVNbY2xhbXBlZF07XG4gICAgdGhpcy5zdGF0ZS5zeXN0ZW1JbmRleCA9IGNsYW1wZWQ7XG4gICAgdGhpcy5zdGF0ZS5vcmJpdFJhZGl1cyA9IHN5cy5zdGFydE9yYml0O1xuICAgIHRoaXMuc3RhdGUuZHluYW1vU3RyZW5ndGggPSBzeXMuc3RhcnREeW5hbW87XG4gICAgdGhpcy5zdGF0ZS5yZWNlaXZlckZyZXEgPSBzeXMuc3RhcnRGcmVxO1xuICAgIHRoaXMuc3RhdGUubG9ja1Byb2dyZXNzID0gMDtcbiAgICB0aGlzLnN0YXRlLmZsdXhJbnRlbnNpdHkgPSAwO1xuICAgIHRoaXMuc3RhdGUuc2lnbmFsTWF0Y2ggPSAwO1xuICAgIHRoaXMuc3RhdGUuYW5vbWFseSA9IHtcbiAgICAgIGFjdGl2ZTogZmFsc2UsXG4gICAgICB0aW1lcjogMCxcbiAgICAgIGNvb2xkb3duOiBzeXMuaGFzQW5vbWFsaWVzID8gc3lzLmFub21hbHlJbnRlcnZhbFNlYyAqIDAuNyA6IDk5OSxcbiAgICAgIGZyZXFEZWx0YTogMCxcbiAgICAgIGR5bmFtb0RlbHRhOiAwLFxuICAgIH07XG4gICAgdGhpcy5wcmV2SW5zaWRlQWxmdmVuID0gZmFsc2U7XG4gICAgdGhpcy5wcmV2Rmx1eEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMudmVyaWZpZWRUaGlzUnVuID0gZmFsc2U7XG4gICAgdGhpcy5zdGF0ZS50dXRvcmlhbFN0ZXAgPSBjbGFtcGVkID09PSAwICYmICF0aGlzLnNhdmUudHV0b3JpYWxDb21wbGV0ZWQgPyAwIDogMztcblxuICAgIHRoaXMucmVjb21wdXRlTWV0cmljcygwKTtcbiAgICB0aGlzLmVtaXQoJ3N5c3RlbUNoYW5nZWQnLCBzeXMpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5zdGF0ZSwgc3lzKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRDb250cm9scyhvcmJpdDogbnVtYmVyLCBkeW5hbW86IG51bWJlciwgZnJlcTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5vcmJpdFJhZGl1cyA9IE1hdGgubWF4KDIuMCwgTWF0aC5taW4oMTIuMCwgTWF0aC5yb3VuZChvcmJpdCAqIDEwKSAvIDEwKSk7XG4gICAgdGhpcy5zdGF0ZS5keW5hbW9TdHJlbmd0aCA9IE1hdGgubWF4KDAuMiwgTWF0aC5taW4oNS4wLCBNYXRoLnJvdW5kKGR5bmFtbyAqIDEwKSAvIDEwKSk7XG4gICAgdGhpcy5zdGF0ZS5yZWNlaXZlckZyZXEgPSBNYXRoLm1heCg2MCwgTWF0aC5taW4oMzIwLCBNYXRoLnJvdW5kKGZyZXEpKSk7XG4gICAgdGhpcy5yZWNvbXB1dGVNZXRyaWNzKDApO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5zdGF0ZSwgdGhpcy5nZXRDdXJyZW50U3lzdGVtKCkpO1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwYXVzZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLnBhdXNlZCA9IHBhdXNlZDtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyQ29uY2VwdChpZDogQ29uY2VwdElkKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNhdmUuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKGlkKSkge1xuICAgICAgdGhpcy5zYXZlLnNlZW5Db25jZXB0cy5wdXNoKGlkKTtcbiAgICAgIHZvaWQgc2F2ZVN0YXRlKFNBVkVfS0VZLCB0aGlzLnNhdmUpO1xuICAgICAgdGhpcy5lbWl0KCdjb25jZXB0RGlzY292ZXJlZCcsIGlkKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdFNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oTWF0aC5tYXgoZHRTZWNvbmRzLCAwKSwgMC4xKTtcbiAgICBjb25zdCBzeXMgPSB0aGlzLmdldEN1cnJlbnRTeXN0ZW0oKTtcblxuICAgIC8vIEV2ZW4gb24gdGl0bGUgc2NyZWVuLCBhbmltYXRlIHBsYW5ldCBvcmJpdCBzbW9vdGhseSBmb3IgbGl2ZSBiYWNrZHJvcFxuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5zdGF0ZS5vcmJpdFJhZGl1cyA9IDQuNjtcbiAgICAgIHRoaXMuc3RhdGUuZHluYW1vU3RyZW5ndGggPSAyLjg7XG4gICAgICB0aGlzLnN0YXRlLmluc2lkZUFsZnZlbiA9IHRydWU7XG4gICAgICB0aGlzLnN0YXRlLmZsdXhBY3RpdmUgPSB0cnVlO1xuICAgICAgdGhpcy5zdGF0ZS5mbHV4SW50ZW5zaXR5ID0gMC44ODtcbiAgICAgIHRoaXMuc3RhdGUucGxhbmV0QW5nbGUgPSAodGhpcy5zdGF0ZS5wbGFuZXRBbmdsZSArIGR0ICogMC42NSkgJSAoTWF0aC5QSSAqIDIpO1xuICAgICAgdGhpcy5zdGF0ZS5yYWRpb0J1cnN0UHVsc2UgPSBNYXRoLnBvdyhNYXRoLm1heCgwLCBNYXRoLnNpbih0aGlzLnN0YXRlLnBsYW5ldEFuZ2xlICogMikpLCA0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zdGF0ZS5wYXVzZWQpIHJldHVybjtcblxuICAgIC8vIEtlcGxlcmlhbiBhbmd1bGFyIHNwZWVkIChjbG9zZXIgb3JiaXQgPSBmYXN0ZXIgYW5ndWxhciB2ZWxvY2l0eSlcbiAgICBjb25zdCBwZXJpb2QgPSB0aGlzLmNvbXB1dGVPcmJpdGFsUGVyaW9kKHN5cywgdGhpcy5zdGF0ZS5vcmJpdFJhZGl1cyk7XG4gICAgdGhpcy5zdGF0ZS5vcmJpdGFsUGVyaW9kRGF5cyA9IHBlcmlvZDtcbiAgICBjb25zdCBhbmd1bGFyU3BlZWQgPSAoTWF0aC5QSSAqIDIpIC8gTWF0aC5tYXgoMi4yLCBwZXJpb2QgKiAzLjEpO1xuICAgIHRoaXMuc3RhdGUucGxhbmV0QW5nbGUgPSAodGhpcy5zdGF0ZS5wbGFuZXRBbmdsZSArIGR0ICogYW5ndWxhclNwZWVkKSAlIChNYXRoLlBJICogMik7XG5cbiAgICAvLyBQZXJpb2RpYyByYWRpbyBidXJzdCBwdWxzZSBzeW5jZWQgdG8gMnggb3JiaXRhbCBwaGFzZSAodHdvIG1hZ25ldGljIHBvbGUgY3Jvc3NpbmdzIHBlciBvcmJpdClcbiAgICBjb25zdCBidXJzdFBoYXNlID0gKHRoaXMuc3RhdGUucGxhbmV0QW5nbGUgKiAyKSAlIChNYXRoLlBJICogMik7XG4gICAgdGhpcy5zdGF0ZS5yYWRpb0J1cnN0UHVsc2UgPSBNYXRoLnBvdyhNYXRoLm1heCgwLCBNYXRoLnNpbihidXJzdFBoYXNlKSksIDUpO1xuXG4gICAgaWYgKHRoaXMucHJldkJ1cnN0UGhhc2UgPiBNYXRoLlBJICogMS41ICYmIGJ1cnN0UGhhc2UgPCBNYXRoLlBJICogMC41ICYmIHRoaXMuc3RhdGUuZmx1eEFjdGl2ZSkge1xuICAgICAgdGhpcy5lbWl0KCdyYWRpb0J1cnN0UGluZycsIHRoaXMuc3RhdGUuc2lnbmFsTWF0Y2gpO1xuICAgIH1cbiAgICB0aGlzLnByZXZCdXJzdFBoYXNlID0gYnVyc3RQaGFzZTtcblxuICAgIC8vIE1hZ25ldGljIEFub21hbHkgU3Bpa2VzIChTeXN0ZW1zIDMtNSlcbiAgICBpZiAoc3lzLmhhc0Fub21hbGllcyAmJiB0aGlzLnN0YXRlLmZsdXhBY3RpdmUgJiYgIXRoaXMudmVyaWZpZWRUaGlzUnVuKSB7XG4gICAgICBpZiAodGhpcy5zdGF0ZS5hbm9tYWx5LmFjdGl2ZSkge1xuICAgICAgICB0aGlzLnN0YXRlLmFub21hbHkudGltZXIgLT0gZHQ7XG4gICAgICAgIGlmICh0aGlzLnN0YXRlLmFub21hbHkudGltZXIgPD0gMCkge1xuICAgICAgICAgIHRoaXMuc3RhdGUuYW5vbWFseS5hY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgICB0aGlzLnN0YXRlLmFub21hbHkuZnJlcURlbHRhID0gMDtcbiAgICAgICAgICB0aGlzLnN0YXRlLmFub21hbHkuZHluYW1vRGVsdGEgPSAwO1xuICAgICAgICAgIHRoaXMuc3RhdGUuYW5vbWFseS5jb29sZG93biA9IHN5cy5hbm9tYWx5SW50ZXJ2YWxTZWM7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc3RhdGUuYW5vbWFseS5jb29sZG93biAtPSBkdDtcbiAgICAgICAgaWYgKHRoaXMuc3RhdGUuYW5vbWFseS5jb29sZG93biA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5zdGF0ZS5hbm9tYWx5LmFjdGl2ZSA9IHRydWU7XG4gICAgICAgICAgdGhpcy5zdGF0ZS5hbm9tYWx5LnRpbWVyID0gc3lzLmFub21hbHlEdXJhdGlvblNlYztcbiAgICAgICAgICB0aGlzLnN0YXRlLmFub21hbHkuZnJlcURlbHRhID0gc3lzLmFub21hbHlGcmVxU2hpZnQ7XG4gICAgICAgICAgdGhpcy5zdGF0ZS5hbm9tYWx5LmR5bmFtb0RlbHRhID0gc3lzLmFub21hbHlEeW5hbW9TaGlmdDtcbiAgICAgICAgICB0aGlzLmVtaXQoJ2Fub21hbHlTdGFydGVkJywgc3lzKTtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0KCdtYWduZXRpY19hbm9tYWx5Jyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnJlY29tcHV0ZU1ldHJpY3MoZHQpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5zdGF0ZSwgc3lzKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZU9yYml0YWxQZXJpb2Qoc3lzOiBFeG9wbGFuZXRTeXN0ZW0sIG9yYml0UjogbnVtYmVyKTogbnVtYmVyIHtcbiAgICAvLyBLZXBsZXIncyBUaGlyZCBMYXcgc2NhbGluZzogVCA9IFQwICogKHIgLyA0LjApXjEuNVxuICAgIHJldHVybiBNYXRoLm1heCgwLjI1LCBzeXMuYmFzZVBlcmlvZERheXMgKiBNYXRoLnBvdyhvcmJpdFIgLyA0LjAsIDEuNSkpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWNvbXB1dGVNZXRyaWNzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzeXMgPSB0aGlzLmdldEN1cnJlbnRTeXN0ZW0oKTtcbiAgICBjb25zdCB0YXJnZXRzID0gdGhpcy5nZXRFZmZlY3RpdmVUYXJnZXRzKCk7XG5cbiAgICBjb25zdCBpbnNpZGVBbGZ2ZW4gPSB0aGlzLnN0YXRlLm9yYml0UmFkaXVzIDw9IHN5cy5hbGZ2ZW5SYWRpdXM7XG4gICAgdGhpcy5zdGF0ZS5pbnNpZGVBbGZ2ZW4gPSBpbnNpZGVBbGZ2ZW47XG5cbiAgICBpZiAoaW5zaWRlQWxmdmVuICYmICF0aGlzLnByZXZJbnNpZGVBbGZ2ZW4gJiYgdGhpcy5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5lbWl0KCdhbGZ2ZW5FbnRlcmVkJyk7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0KCdhbGZ2ZW5fem9uZScpO1xuICAgICAgaWYgKHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID09PSAwKSB7XG4gICAgICAgIHRoaXMuc3RhdGUudHV0b3JpYWxTdGVwID0gMTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5wcmV2SW5zaWRlQWxmdmVuID0gaW5zaWRlQWxmdmVuO1xuXG4gICAgY29uc3QgZmx1eEFjdGl2ZSA9IGluc2lkZUFsZnZlbiAmJiB0aGlzLnN0YXRlLmR5bmFtb1N0cmVuZ3RoID49IHN5cy5taW5EeW5hbW9Gb3JGbHV4O1xuICAgIHRoaXMuc3RhdGUuZmx1eEFjdGl2ZSA9IGZsdXhBY3RpdmU7XG5cbiAgICBpZiAoZmx1eEFjdGl2ZSAmJiAhdGhpcy5wcmV2Rmx1eEFjdGl2ZSAmJiB0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmVtaXQoJ2ZsdXhJZ25pdGVkJyk7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0KCdtYWduZXRpY19mbHV4X3R1YmUnKTtcbiAgICAgIGlmICh0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA9PT0gMSkge1xuICAgICAgICB0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA9IDI7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMucHJldkZsdXhBY3RpdmUgPSBmbHV4QWN0aXZlO1xuXG4gICAgY29uc3QgdGFyZ2V0Rmx1eCA9IGZsdXhBY3RpdmVcbiAgICAgID8gTWF0aC5taW4oMSwgMC4zNSArICh0aGlzLnN0YXRlLmR5bmFtb1N0cmVuZ3RoIC8gNS4wKSAqIDAuNjUpXG4gICAgICA6IGluc2lkZUFsZnZlblxuICAgICAgICA/IDAuMTRcbiAgICAgICAgOiAwO1xuICAgIHRoaXMuc3RhdGUuZmx1eEludGVuc2l0eSArPSAodGFyZ2V0Rmx1eCAtIHRoaXMuc3RhdGUuZmx1eEludGVuc2l0eSkgKiBNYXRoLm1pbigxLCBkdCA+IDAgPyBkdCAqIDYgOiAxKTtcblxuICAgIC8vIENvbXB1dGUgbWF0Y2ggc2NvcmVzICgwLi4xKVxuICAgIGNvbnN0IG9yYml0RXJyID0gTWF0aC5hYnModGhpcy5zdGF0ZS5vcmJpdFJhZGl1cyAtIHRhcmdldHMub3JiaXQpIC8gKHN5cy5vcmJpdFRvbGVyYW5jZSAqIDIuMik7XG4gICAgY29uc3QgZHluYW1vRXJyID0gTWF0aC5hYnModGhpcy5zdGF0ZS5keW5hbW9TdHJlbmd0aCAtIHRhcmdldHMuZHluYW1vKSAvIChzeXMuZHluYW1vVG9sZXJhbmNlICogMi4yKTtcbiAgICBjb25zdCBmcmVxRXJyID0gTWF0aC5hYnModGhpcy5zdGF0ZS5yZWNlaXZlckZyZXEgLSB0YXJnZXRzLmZyZXEpIC8gKHN5cy5mcmVxVG9sZXJhbmNlICogMi40KTtcblxuICAgIHRoaXMuc3RhdGUub3JiaXRNYXRjaCA9IE1hdGgubWF4KDAsIDEgLSBvcmJpdEVycik7XG4gICAgdGhpcy5zdGF0ZS5keW5hbW9NYXRjaCA9IE1hdGgubWF4KDAsIDEgLSBkeW5hbW9FcnIpO1xuICAgIHRoaXMuc3RhdGUuZnJlcU1hdGNoID0gTWF0aC5tYXgoMCwgMSAtIGZyZXFFcnIpO1xuXG4gICAgaWYgKCFmbHV4QWN0aXZlKSB7XG4gICAgICB0aGlzLnN0YXRlLnNpZ25hbE1hdGNoID0gaW5zaWRlQWxmdmVuID8gdGhpcy5zdGF0ZS5vcmJpdE1hdGNoICogMC4yNSA6IDA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhdGUuc2lnbmFsTWF0Y2ggPVxuICAgICAgICB0aGlzLnN0YXRlLm9yYml0TWF0Y2ggKiAwLjM0ICtcbiAgICAgICAgdGhpcy5zdGF0ZS5keW5hbW9NYXRjaCAqIDAuMzMgK1xuICAgICAgICB0aGlzLnN0YXRlLmZyZXFNYXRjaCAqIDAuMzM7XG4gICAgfVxuXG4gICAgLy8gTG9jayBwcm9ncmVzcyBhY2N1bXVsYXRpb25cbiAgICBpZiAoZHQgPiAwICYmICF0aGlzLnZlcmlmaWVkVGhpc1J1biAmJiB0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBpZiAoZmx1eEFjdGl2ZSAmJiB0aGlzLnN0YXRlLnNpZ25hbE1hdGNoID49IDAuNzgpIHtcbiAgICAgICAgY29uc3QgcmF0ZSA9IDIyICsgKHRoaXMuc3RhdGUuc2lnbmFsTWF0Y2ggLSAwLjc4KSAqIDkwO1xuICAgICAgICB0aGlzLnN0YXRlLmxvY2tQcm9ncmVzcyA9IE1hdGgubWluKDEwMCwgdGhpcy5zdGF0ZS5sb2NrUHJvZ3Jlc3MgKyBkdCAqIHJhdGUpO1xuICAgICAgICBpZiAodGhpcy5zdGF0ZS5sb2NrUHJvZ3Jlc3MgPj0gMzUgJiYgIXRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMuaW5jbHVkZXMoJ3JhZGlvX2F1cm9yYScpKSB7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdCgncmFkaW9fYXVyb3JhJyk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IGRlY2F5ID0gdGhpcy5zdGF0ZS5hbm9tYWx5LmFjdGl2ZSA/IDEwIDogNjtcbiAgICAgICAgdGhpcy5zdGF0ZS5sb2NrUHJvZ3Jlc3MgPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRlLmxvY2tQcm9ncmVzcyAtIGR0ICogZGVjYXkpO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zdGF0ZS5sb2NrUHJvZ3Jlc3MgPj0gMTAwKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlU3lzdGVtVmVyaWZpZWQoc3lzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVN5c3RlbVZlcmlmaWVkKHN5czogRXhvcGxhbmV0U3lzdGVtKTogdm9pZCB7XG4gICAgdGhpcy52ZXJpZmllZFRoaXNSdW4gPSB0cnVlO1xuICAgIHRoaXMuc3RhdGUuYW5vbWFseS5hY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnN0YXRlLnR1dG9yaWFsU3RlcCA9IDM7XG5cbiAgICBpZiAoIXRoaXMuc2F2ZS52ZXJpZmllZElkcy5pbmNsdWRlcyhzeXMuaWQpKSB7XG4gICAgICB0aGlzLnNhdmUudmVyaWZpZWRJZHMucHVzaChzeXMuaWQpO1xuICAgICAgdGhpcy5zYXZlLnNjb3JlICs9IDI1MCArIHN5cy5pbmRleCAqIDEwMDtcbiAgICB9XG4gICAgaWYgKHN5cy5pbmRleCA9PT0gMCkge1xuICAgICAgdGhpcy5zYXZlLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICB9XG4gICAgaWYgKHN5cy5pbmRleCArIDEgPCBFWE9QTEFORVRfU1lTVEVNUy5sZW5ndGggJiYgdGhpcy5zYXZlLnVubG9ja2VkSW5kZXggPCBzeXMuaW5kZXggKyAxKSB7XG4gICAgICB0aGlzLnNhdmUudW5sb2NrZWRJbmRleCA9IHN5cy5pbmRleCArIDE7XG4gICAgfVxuXG4gICAgdGhpcy5zdGF0ZS5zY29yZSA9IHRoaXMuc2F2ZS5zY29yZTtcbiAgICB0aGlzLnN0YXRlLnZlcmlmaWVkQ291bnQgPSB0aGlzLnNhdmUudmVyaWZpZWRJZHMubGVuZ3RoO1xuICAgIHZvaWQgc2F2ZVN0YXRlKFNBVkVfS0VZLCB0aGlzLnNhdmUpO1xuXG4gICAgY29uc3QgYWxsQ29tcGxldGUgPSB0aGlzLnNhdmUudmVyaWZpZWRJZHMubGVuZ3RoID49IEVYT1BMQU5FVF9TWVNURU1TLmxlbmd0aDtcbiAgICB0aGlzLmVtaXQoJ3N5c3RlbVZlcmlmaWVkJywgc3lzLCBhbGxDb21wbGV0ZSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDT05DRVBUUywgRVhPUExBTkVUX1NZU1RFTVMgfSBmcm9tICcuLi9kYXRhL3N5c3RlbXMnO1xuaW1wb3J0IHsgU291bmRFbmdpbmUgfSBmcm9tICcuLi9hdWRpby9Tb3VuZEVuZ2luZSc7XG5pbXBvcnQgeyBQaHlzaWNzRW5naW5lIH0gZnJvbSAnLi4vc2ltL1BoeXNpY3NFbmdpbmUnO1xuaW1wb3J0IHsgQ29uY2VwdElkLCBFeG9wbGFuZXRTeXN0ZW0sIFNpbXVsYXRpb25TdGF0ZSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIHBoeXNpY3M6IFBoeXNpY3NFbmdpbmU7XG4gIHByaXZhdGUgc291bmQ6IFNvdW5kRW5naW5lO1xuXG4gIC8vIE1haW4gSFVEIGVsZW1lbnRzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgdG9wSHVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvcC1odWQnKSE7XG4gIHByaXZhdGUgdHVuZXJDb25zb2xlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1bmVyLWNvbnNvbGUnKSE7XG4gIHByaXZhdGUgdHV0b3JpYWxCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYmFubmVyJykhO1xuICBwcml2YXRlIGFub21hbHlCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYW5vbWFseS1iYW5uZXInKSE7XG5cbiAgcHJpdmF0ZSBodWRTeXNJbmRleCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3lzLWluZGV4JykhO1xuICBwcml2YXRlIGh1ZFN5c05hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN5cy1uYW1lJykhO1xuICBwcml2YXRlIGh1ZExvY2tQY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxvY2stcGN0JykhO1xuICBwcml2YXRlIGh1ZExvY2tGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1sb2NrLWZpbGwnKSE7XG4gIHByaXZhdGUgaHVkQWxmdmVuUGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYWxmdmVuLXBpbGwnKSE7XG5cbiAgcHJpdmF0ZSB0ZWxQZXJpb2QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVsLXBlcmlvZCcpITtcbiAgcHJpdmF0ZSB0ZWxGbHV4ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlbC1mbHV4JykhO1xuICBwcml2YXRlIHRlbE1hdGNoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlbC1tYXRjaCcpITtcblxuICBwcml2YXRlIHNsaWRlck9yYml0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1vcmJpdCcpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgc2xpZGVyRHluYW1vID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1keW5hbW8nKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHNsaWRlckZyZXEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLWZyZXEnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuXG4gIHByaXZhdGUgdmFsT3JiaXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLW9yYml0JykhO1xuICBwcml2YXRlIHZhbER5bmFtbyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtZHluYW1vJykhO1xuICBwcml2YXRlIHZhbEZyZXEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWZyZXEnKSE7XG5cbiAgcHJpdmF0ZSBjYXJkT3JiaXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FyZC1vcmJpdCcpITtcbiAgcHJpdmF0ZSBjYXJkRHluYW1vID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhcmQtZHluYW1vJykhO1xuICBwcml2YXRlIGNhcmRGcmVxID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhcmQtZnJlcScpITtcblxuICAvLyBUdXRvcmlhbFxuICBwcml2YXRlIHR1dFN0ZXBUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXN0ZXAtdGFnJykhO1xuICBwcml2YXRlIHR1dFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC10aXRsZScpITtcbiAgcHJpdmF0ZSB0dXRCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1ib2R5JykhO1xuICBwcml2YXRlIHR1dG9yaWFsSGlkZGVuID0gZmFsc2U7XG5cbiAgLy8gTW9kYWxzXG4gIHByaXZhdGUgY29uY2VwdE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtbW9kYWwnKSE7XG4gIHByaXZhdGUgY29uY2VwdFRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXRhZycpITtcbiAgcHJpdmF0ZSBjb25jZXB0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXRsZScpITtcbiAgcHJpdmF0ZSBjb25jZXB0Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWJvZHknKSE7XG4gIHByaXZhdGUgY29uY2VwdEZhY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1mYWN0JykhO1xuXG4gIHByaXZhdGUgc3RhcmNoYXJ0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhcmNoYXJ0LW1vZGFsJykhO1xuICBwcml2YXRlIHN5c3RlbXNMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N5c3RlbXMtbGlzdCcpITtcbiAgcHJpdmF0ZSBzdGFyQ2hhcnRDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3Rhci1jaGFydC1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcblxuICBwcml2YXRlIGdsb3NzYXJ5TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktbW9kYWwnKSE7XG4gIHByaXZhdGUgZ2xvc3NhcnlMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LWxpc3QnKSE7XG5cbiAgcHJpdmF0ZSB2aWN0b3J5TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1tb2RhbCcpITtcbiAgcHJpdmF0ZSB2aWN0b3J5VGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3RvcnktdGFnJykhO1xuICBwcml2YXRlIHZpY3RvcnlUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LXRpdGxlJykhO1xuICBwcml2YXRlIHZpY3RvcnlCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3RvcnktYm9keScpITtcbiAgcHJpdmF0ZSB2aWN0b3J5RmFjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LWZhY3QnKSE7XG4gIHByaXZhdGUgYnRuVmljdG9yeU5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXZpY3RvcnktbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHNjb3BlQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Njb3BlLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIHNjb3BlQ3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzY29wZVBoYXNlID0gMDtcblxuICBjb25zdHJ1Y3RvcihwaHlzaWNzOiBQaHlzaWNzRW5naW5lLCBzb3VuZDogU291bmRFbmdpbmUpIHtcbiAgICB0aGlzLnBoeXNpY3MgPSBwaHlzaWNzO1xuICAgIHRoaXMuc291bmQgPSBzb3VuZDtcbiAgICB0aGlzLnNjb3BlQ3R4ID0gdGhpcy5zY29wZUNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuXG4gICAgdGhpcy5iaW5kRG9tRXZlbnRzKCk7XG4gICAgdGhpcy5iaW5kUGh5c2ljc0V2ZW50cygpO1xuICAgIHRoaXMucG9wdWxhdGVHbG9zc2FyeSgpO1xuICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRG9tRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpITtcbiAgICBjb25zdCBoYW5kbGVTdGFydCA9ICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc291bmQucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuZW50ZXJHYW1lcGxheSgpO1xuICAgIH07XG4gICAgc3RhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBoYW5kbGVTdGFydCk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLnRpdGxlT3ZlcmxheSkge1xuICAgICAgICBoYW5kbGVTdGFydCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gU2xpZGVyc1xuICAgIGNvbnN0IG9uU2xpZGVyQ2hhbmdlID0gKHNvdXJjZTogJ29yYml0JyB8ICdkeW5hbW8nIHwgJ2ZyZXEnKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBvcmJpdCA9IHBhcnNlRmxvYXQodGhpcy5zbGlkZXJPcmJpdC52YWx1ZSk7XG4gICAgICBjb25zdCBkeW5hbW8gPSBwYXJzZUZsb2F0KHRoaXMuc2xpZGVyRHluYW1vLnZhbHVlKTtcbiAgICAgIGNvbnN0IGZyZXEgPSBwYXJzZUZsb2F0KHRoaXMuc2xpZGVyRnJlcS52YWx1ZSk7XG4gICAgICB0aGlzLnBoeXNpY3Muc2V0Q29udHJvbHMob3JiaXQsIGR5bmFtbywgZnJlcSk7XG5cbiAgICAgIGNvbnN0IG5vcm0gPVxuICAgICAgICBzb3VyY2UgPT09ICdvcmJpdCdcbiAgICAgICAgICA/IChvcmJpdCAtIDIpIC8gMTBcbiAgICAgICAgICA6IHNvdXJjZSA9PT0gJ2R5bmFtbydcbiAgICAgICAgICAgID8gKGR5bmFtbyAtIDAuMikgLyA0LjhcbiAgICAgICAgICAgIDogKGZyZXEgLSA2MCkgLyAyNjA7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlTbGlkZXJUaWNrKG5vcm0pO1xuICAgIH07XG5cbiAgICB0aGlzLnNsaWRlck9yYml0LmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4gb25TbGlkZXJDaGFuZ2UoJ29yYml0JykpO1xuICAgIHRoaXMuc2xpZGVyRHluYW1vLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4gb25TbGlkZXJDaGFuZ2UoJ2R5bmFtbycpKTtcbiAgICB0aGlzLnNsaWRlckZyZXEuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiBvblNsaWRlckNoYW5nZSgnZnJlcScpKTtcblxuICAgIC8vIENvbmNlcHQgaW5mbyBidXR0b25zIG9uIHNsaWRlciBsYWJlbHNcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtY29uY2VwdF0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlVaUNsaWNrKCk7XG4gICAgICAgIGNvbnN0IGlkID0gYnRuLmRhdGFzZXQuY29uY2VwdCBhcyBDb25jZXB0SWQ7XG4gICAgICAgIGlmIChpZCAmJiBDT05DRVBUU1tpZF0pIHtcbiAgICAgICAgICB0aGlzLm9wZW5Db25jZXB0TW9kYWwoaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29uY2VwdC1vaycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5waHlzaWNzLnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSk7XG5cbiAgICAvLyBTdGFyIENoYXJ0XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFyY2hhcnQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLm9wZW5TdGFyQ2hhcnQoKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJjaGFydC1jbG9zZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuc3RhcmNoYXJ0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnBoeXNpY3Muc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIC8vIEdsb3NzYXJ5XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc291bmQucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMucGh5c2ljcy5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeS1jbG9zZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMucGh5c2ljcy5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgLy8gTXV0ZSB0b2dnbGVcbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICAgIH0pO1xuXG4gICAgLy8gU2tpcC9oaWRlIHR1dG9yaWFsXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtc2tpcCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMudHV0b3JpYWxIaWRkZW4gPSB0cnVlO1xuICAgICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIC8vIFZpY3RvcnkgYnV0dG9uc1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdmljdG9yeS1jaGFydCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMudmljdG9yeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5vcGVuU3RhckNoYXJ0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blZpY3RvcnlOZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy52aWN0b3J5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnBoeXNpY3Muc2V0UGF1c2VkKGZhbHNlKTtcbiAgICAgIGNvbnN0IG5leHRJZHggPSAodGhpcy5waHlzaWNzLnN0YXRlLnN5c3RlbUluZGV4ICsgMSkgJSBFWE9QTEFORVRfU1lTVEVNUy5sZW5ndGg7XG4gICAgICB0aGlzLnBoeXNpY3Muc2VsZWN0U3lzdGVtKG5leHRJZHgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kUGh5c2ljc0V2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLnBoeXNpY3Mub24oJ3N0YXRlQ2hhbmdlZCcsIChzdGF0ZSwgc3lzKSA9PiB7XG4gICAgICB0aGlzLnN5bmNIdWQoc3RhdGUsIHN5cyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnBoeXNpY3Mub24oJ3N5c3RlbUNoYW5nZWQnLCAoc3lzKSA9PiB7XG4gICAgICB0aGlzLnN5bmNTbGlkZXJzRnJvbVN0YXRlKCk7XG4gICAgICB0aGlzLnN5bmNIdWQodGhpcy5waHlzaWNzLnN0YXRlLCBzeXMpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5waHlzaWNzLm9uKCdhbGZ2ZW5FbnRlcmVkJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5QWxmdmVuRW50ZXIoKTtcbiAgICB9KTtcblxuICAgIHRoaXMucGh5c2ljcy5vbignZmx1eElnbml0ZWQnLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlGbHV4SWduaXRlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnBoeXNpY3Mub24oJ3JhZGlvQnVyc3RQaW5nJywgKG1hdGNoKSA9PiB7XG4gICAgICBpZiAobWF0Y2ggPiAwLjQ1KSB7XG4gICAgICAgIHRoaXMuc291bmQucGxheVJhZGlvUGluZyhtYXRjaCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnBoeXNpY3Mub24oJ2Fub21hbHlTdGFydGVkJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5QW5vbWFseUFsZXJ0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnBoeXNpY3Mub24oJ2NvbmNlcHREaXNjb3ZlcmVkJywgKGNvbmNlcHRJZCkgPT4ge1xuICAgICAgaWYgKHRoaXMucGh5c2ljcy5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLm9wZW5Db25jZXB0TW9kYWwoY29uY2VwdElkKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMucGh5c2ljcy5vbignc3lzdGVtVmVyaWZpZWQnLCAoc3lzLCBhbGxDb21wbGV0ZSkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5U2hpZWxkVmVyaWZpZWQoKTtcbiAgICAgIHRoaXMub3BlblZpY3RvcnlNb2RhbChzeXMsIGFsbENvbXBsZXRlKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBlbnRlckdhbWVwbGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudG9wSHVkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMudHVuZXJDb25zb2xlLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMucGh5c2ljcy5zdGFydEdhbWUoKTtcbiAgICB0aGlzLnN5bmNTbGlkZXJzRnJvbVN0YXRlKCk7XG4gICAgdGhpcy5zeW5jSHVkKHRoaXMucGh5c2ljcy5zdGF0ZSwgdGhpcy5waHlzaWNzLmdldEN1cnJlbnRTeXN0ZW0oKSk7XG4gIH1cblxuICBwdWJsaWMgc3luY1NsaWRlcnNGcm9tU3RhdGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc3QgPSB0aGlzLnBoeXNpY3Muc3RhdGU7XG4gICAgdGhpcy5zbGlkZXJPcmJpdC52YWx1ZSA9IHN0Lm9yYml0UmFkaXVzLnRvRml4ZWQoMSk7XG4gICAgdGhpcy5zbGlkZXJEeW5hbW8udmFsdWUgPSBzdC5keW5hbW9TdHJlbmd0aC50b0ZpeGVkKDEpO1xuICAgIHRoaXMuc2xpZGVyRnJlcS52YWx1ZSA9IFN0cmluZyhNYXRoLnJvdW5kKHN0LnJlY2VpdmVyRnJlcSkpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlQnV0dG9uKCk6IHZvaWQge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5zb3VuZC5pc011dGVkKCk7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU291bmQ6IE9mZicgOiAnU291bmQ6IE9uJztcbiAgICB0aGlzLmJ0bk11dGUuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlLWdsb3cnLCAhbXV0ZWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jSHVkKHN0OiBTaW11bGF0aW9uU3RhdGUsIHN5czogRXhvcGxhbmV0U3lzdGVtKTogdm9pZCB7XG4gICAgdGhpcy5odWRTeXNJbmRleC50ZXh0Q29udGVudCA9IGBTWVNURU0gJHtzeXMuaW5kZXggKyAxfSAvICR7RVhPUExBTkVUX1NZU1RFTVMubGVuZ3RofWA7XG4gICAgdGhpcy5odWRTeXNOYW1lLnRleHRDb250ZW50ID0gc3lzLm5hbWU7XG5cbiAgICBjb25zdCBwY3QgPSBNYXRoLnJvdW5kKHN0LmxvY2tQcm9ncmVzcyk7XG4gICAgdGhpcy5odWRMb2NrUGN0LnRleHRDb250ZW50ID0gYCR7cGN0fSVgO1xuICAgIHRoaXMuaHVkTG9ja0ZpbGwuc3R5bGUud2lkdGggPSBgJHtwY3R9JWA7XG5cbiAgICB0aGlzLnZhbE9yYml0LnRleHRDb250ZW50ID0gYCR7c3Qub3JiaXRSYWRpdXMudG9GaXhlZCgxKX0gUlx1MjYwNWA7XG4gICAgdGhpcy52YWxEeW5hbW8udGV4dENvbnRlbnQgPSBgJHtzdC5keW5hbW9TdHJlbmd0aC50b0ZpeGVkKDEpfSBHYDtcbiAgICB0aGlzLnZhbEZyZXEudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHN0LnJlY2VpdmVyRnJlcSl9IE1IemA7XG5cbiAgICB0aGlzLnRlbFBlcmlvZC50ZXh0Q29udGVudCA9IGAke3N0Lm9yYml0YWxQZXJpb2REYXlzLnRvRml4ZWQoMil9IGRgO1xuICAgIHRoaXMudGVsRmx1eC50ZXh0Q29udGVudCA9IHN0LmZsdXhBY3RpdmUgPyAoc3QuYW5vbWFseS5hY3RpdmUgPyAnU1VSR0UhJyA6ICdBQ1RJVkUnKSA6ICdPRkZMSU5FJztcbiAgICB0aGlzLnRlbEZsdXguc3R5bGUuY29sb3IgPSBzdC5mbHV4QWN0aXZlXG4gICAgICA/IHN0LmFub21hbHkuYWN0aXZlXG4gICAgICAgID8gJyNGRkI3MDMnXG4gICAgICAgIDogJyMwMEY1RDQnXG4gICAgICA6ICcjQTdCOERDJztcbiAgICB0aGlzLnRlbE1hdGNoLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzdC5zaWduYWxNYXRjaCAqIDEwMCl9JWA7XG4gICAgdGhpcy50ZWxNYXRjaC5zdHlsZS5jb2xvciA9IHN0LnNpZ25hbE1hdGNoID49IDAuNzggPyAnIzAwRjVENCcgOiAnI0ZGRkZGRic7XG5cbiAgICAvLyBBbGZ2XHUwMEU5biBab25lIHN0YXR1cyBwaWxsXG4gICAgaWYgKHN0LmFub21hbHkuYWN0aXZlKSB7XG4gICAgICB0aGlzLmh1ZEFsZnZlblBpbGwudGV4dENvbnRlbnQgPSAnQU5PTUFMWSBTVVJHRSEnO1xuICAgICAgdGhpcy5odWRBbGZ2ZW5QaWxsLmNsYXNzTmFtZSA9ICdzdGF0dXMtcGlsbCBkYW5nZXInO1xuICAgIH0gZWxzZSBpZiAoc3QuZmx1eEFjdGl2ZSkge1xuICAgICAgdGhpcy5odWRBbGZ2ZW5QaWxsLnRleHRDb250ZW50ID0gJ0ZMVVggVFVCRSBMSU5LRUQnO1xuICAgICAgdGhpcy5odWRBbGZ2ZW5QaWxsLmNsYXNzTmFtZSA9ICdzdGF0dXMtcGlsbCBvayc7XG4gICAgfSBlbHNlIGlmIChzdC5pbnNpZGVBbGZ2ZW4pIHtcbiAgICAgIHRoaXMuaHVkQWxmdmVuUGlsbC50ZXh0Q29udGVudCA9ICdJTiBBTEZWXHUwMEM5TiBaT05FJztcbiAgICAgIHRoaXMuaHVkQWxmdmVuUGlsbC5jbGFzc05hbWUgPSAnc3RhdHVzLXBpbGwgd2Fybic7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaHVkQWxmdmVuUGlsbC50ZXh0Q29udGVudCA9ICdPVVRTSURFIEFMRlZcdTAwQzlOIFpPTkUnO1xuICAgICAgdGhpcy5odWRBbGZ2ZW5QaWxsLmNsYXNzTmFtZSA9ICdzdGF0dXMtcGlsbCc7XG4gICAgfVxuXG4gICAgLy8gQW5vbWFseSBCYW5uZXJcbiAgICB0aGlzLmFub21hbHlCYW5uZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXN0LmFub21hbHkuYWN0aXZlIHx8IHN0LnNjcmVlbiAhPT0gJ3BsYXlpbmcnKTtcblxuICAgIC8vIEludGVyYWN0aXZlIFR1dG9yaWFsIEJhbm5lciAoU3lzdGVtIDEpXG4gICAgY29uc3Qgc2hvd1R1dG9yaWFsID1cbiAgICAgIHN0LnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmXG4gICAgICAhdGhpcy50dXRvcmlhbEhpZGRlbiAmJlxuICAgICAgIXN0LmFub21hbHkuYWN0aXZlICYmXG4gICAgICBzdC50dXRvcmlhbFN0ZXAgPCAzO1xuXG4gICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc2hvd1R1dG9yaWFsKTtcbiAgICB0aGlzLmNhcmRPcmJpdC5jbGFzc0xpc3QudG9nZ2xlKCdoaWdobGlnaHQnLCBzaG93VHV0b3JpYWwgJiYgc3QudHV0b3JpYWxTdGVwID09PSAwKTtcbiAgICB0aGlzLmNhcmREeW5hbW8uY2xhc3NMaXN0LnRvZ2dsZSgnaGlnaGxpZ2h0Jywgc2hvd1R1dG9yaWFsICYmIHN0LnR1dG9yaWFsU3RlcCA9PT0gMSk7XG4gICAgdGhpcy5jYXJkRnJlcS5jbGFzc0xpc3QudG9nZ2xlKCdoaWdobGlnaHQnLCBzaG93VHV0b3JpYWwgJiYgc3QudHV0b3JpYWxTdGVwID09PSAyKTtcblxuICAgIHRoaXMuY2FyZE9yYml0LmNsYXNzTGlzdC50b2dnbGUoJ2xvY2tlZC1tYXRjaCcsIHN0Lm9yYml0TWF0Y2ggPiAwLjgpO1xuICAgIHRoaXMuY2FyZER5bmFtby5jbGFzc0xpc3QudG9nZ2xlKCdsb2NrZWQtbWF0Y2gnLCBzdC5keW5hbW9NYXRjaCA+IDAuOCk7XG4gICAgdGhpcy5jYXJkRnJlcS5jbGFzc0xpc3QudG9nZ2xlKCdsb2NrZWQtbWF0Y2gnLCBzdC5mcmVxTWF0Y2ggPiAwLjgpO1xuXG4gICAgaWYgKHNob3dUdXRvcmlhbCkge1xuICAgICAgaWYgKHN0LnR1dG9yaWFsU3RlcCA9PT0gMCkge1xuICAgICAgICB0aGlzLnR1dFN0ZXBUYWcudGV4dENvbnRlbnQgPSAnU1RFUCAxIE9GIDMgXHUyMDIyIE9SQklUJztcbiAgICAgICAgdGhpcy50dXRUaXRsZS50ZXh0Q29udGVudCA9ICdFbnRlciB0aGUgQWxmdlx1MDBFOW4gWm9uZSc7XG4gICAgICAgIHRoaXMudHV0Qm9keS50ZXh0Q29udGVudCA9IGBTbGlkZSBPcmJpdGFsIERpc3RhbmNlIGlud2FyZCBiZWxvdyAke3N5cy5hbGZ2ZW5SYWRpdXMudG9GaXhlZCgxKX0gUlx1MjYwNSBzbyB0aGUgZXhvcGxhbmV0IGNyb3NzZXMgaW5zaWRlIHRoZSBnbG93aW5nIGRhc2hlZCB0dXJxdW9pc2UgcmluZy5gO1xuICAgICAgfSBlbHNlIGlmIChzdC50dXRvcmlhbFN0ZXAgPT09IDEpIHtcbiAgICAgICAgdGhpcy50dXRTdGVwVGFnLnRleHRDb250ZW50ID0gJ1NURVAgMiBPRiAzIFx1MjAyMiBEWU5BTU8nO1xuICAgICAgICB0aGlzLnR1dFRpdGxlLnRleHRDb250ZW50ID0gJ0lnbml0ZSB0aGUgTWFnbmV0aWMgRmx1eCBUdWJlJztcbiAgICAgICAgdGhpcy50dXRCb2R5LnRleHRDb250ZW50ID0gYFJhaXNlIER5bmFtbyBTdHJlbmd0aCBhYm92ZSAke3N5cy5taW5EeW5hbW9Gb3JGbHV4LnRvRml4ZWQoMSl9IEcgdG8gcG93ZXIgdGhlIHBsYW5ldCdzIG1vbHRlbi1pcm9uIHNoaWVsZCBhbmQgYnJpZGdlIGVsZWN0cmljIHBsYXNtYSB0byB0aGUgc3RhciFgO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy50dXRTdGVwVGFnLnRleHRDb250ZW50ID0gJ1NURVAgMyBPRiAzIFx1MjAyMiBSQURJTyBMT0NLJztcbiAgICAgICAgdGhpcy50dXRUaXRsZS50ZXh0Q29udGVudCA9ICdNYXRjaCB0aGUgUmFkaW8gQXVyb3JhIFdhdmUnO1xuICAgICAgICB0aGlzLnR1dEJvZHkudGV4dENvbnRlbnQgPSAnRmluZS10dW5lIE9yYml0YWwgRGlzdGFuY2UsIER5bmFtbyBTdHJlbmd0aCwgYW5kIFJlY2VpdmVyIEZyZXF1ZW5jeSB1bnRpbCB0aGUgY3lhbiB3YXZlIG92ZXJsYXBzIHRoZSBkYXNoZWQgdmlvbGV0IHRhcmdldCB3YXZlIGFuZCBTaGllbGQgTG9jayBoaXRzIDEwMCUhJztcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyT3NjaWxsb3Njb3BlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLnNjb3BlQ3R4O1xuICAgIGlmICghY3R4IHx8IHRoaXMudHVuZXJDb25zb2xlLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHJldHVybjtcblxuICAgIGNvbnN0IHJlY3QgPSB0aGlzLnNjb3BlQ2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIGNvbnN0IHcgPSBNYXRoLm1heCgxMjAsIE1hdGguZmxvb3IocmVjdC53aWR0aCAqIGRwcikpO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCg2MCwgTWF0aC5mbG9vcihyZWN0LmhlaWdodCAqIGRwcikpO1xuICAgIGlmICh0aGlzLnNjb3BlQ2FudmFzLndpZHRoICE9PSB3IHx8IHRoaXMuc2NvcGVDYW52YXMuaGVpZ2h0ICE9PSBoKSB7XG4gICAgICB0aGlzLnNjb3BlQ2FudmFzLndpZHRoID0gdztcbiAgICAgIHRoaXMuc2NvcGVDYW52YXMuaGVpZ2h0ID0gaDtcbiAgICB9XG5cbiAgICBjb25zdCBzdCA9IHRoaXMucGh5c2ljcy5zdGF0ZTtcbiAgICBjb25zdCB0YXJnZXRzID0gdGhpcy5waHlzaWNzLmdldEVmZmVjdGl2ZVRhcmdldHMoKTtcbiAgICB0aGlzLnNjb3BlUGhhc2UgKz0gZHQgKiAzLjQ7XG5cbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gU3VidGxlIG9zY2lsbG9zY29wZSBncmlkXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMCwgMjQ1LCAyMTIsIDAuMTApJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjb25zdCBjb2xzID0gODtcbiAgICBjb25zdCByb3dzID0gNDtcbiAgICBmb3IgKGxldCBjID0gMTsgYyA8IGNvbHM7IGMrKykge1xuICAgICAgY29uc3QgeCA9IChjIC8gY29scykgKiB3O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh4LCAwKTtcbiAgICAgIGN0eC5saW5lVG8oeCwgaCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGZvciAobGV0IHIgPSAxOyByIDwgcm93czsgcisrKSB7XG4gICAgICBjb25zdCB5ID0gKHIgLyByb3dzKSAqIGg7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDAsIHkpO1xuICAgICAgY3R4LmxpbmVUbyh3LCB5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICBjb25zdCBtaWRZID0gaCAqIDAuNTQ7XG4gICAgY29uc3QgbWF4QW1wID0gaCAqIDAuMzQ7XG5cbiAgICAvLyAxLiBUYXJnZXQgUGVyaW9kaWMgUmFkaW8gQnVyc3QgV2F2ZWZvcm0gKGRhc2hlZCB2aW9sZXQvYW1iZXIpXG4gICAgY29uc3QgdGFyZ2V0Q3ljbGVzID0gMS42ICsgKDEyIC0gdGFyZ2V0cy5vcmJpdCkgKiAwLjI4O1xuICAgIGNvbnN0IHRhcmdldEFtcCA9IG1heEFtcCAqICgwLjI4ICsgKHRhcmdldHMuZHluYW1vIC8gNS4wKSAqIDAuNzIpO1xuICAgIGNvbnN0IHRhcmdldENhcnJpZXIgPSAyLjIgKyAoKHRhcmdldHMuZnJlcSAtIDYwKSAvIDI2MCkgKiA3LjU7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNiAqIGRwciwgNCAqIGRwcl0pO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0LmFub21hbHkuYWN0aXZlID8gJyNGRkI3MDMnIDogJyNDNzdERkYnO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjIgKiBkcHI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IHggPSAwOyB4IDw9IHc7IHggKz0gMikge1xuICAgICAgY29uc3QgdSA9IHggLyB3O1xuICAgICAgY29uc3QgZW52ZWxvcGUgPSAwLjM1ICsgMC42NSAqIE1hdGgucG93KE1hdGguYWJzKE1hdGguc2luKHUgKiBNYXRoLlBJICogdGFyZ2V0Q3ljbGVzIC0gdGhpcy5zY29wZVBoYXNlICogMC40NSkpLCAxLjYpO1xuICAgICAgY29uc3QgeSA9IG1pZFkgLSBNYXRoLnNpbih1ICogTWF0aC5QSSAqIDIgKiB0YXJnZXRDYXJyaWVyIC0gdGhpcy5zY29wZVBoYXNlKSAqIHRhcmdldEFtcCAqIGVudmVsb3BlO1xuICAgICAgaWYgKHggPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gMi4gUGxheWVyJ3MgVHVuZWQgU2lnbmFsIFdhdmVmb3JtIChnbG93aW5nIHR1cnF1b2lzZSlcbiAgICBjb25zdCBwbGF5ZXJDeWNsZXMgPSAxLjYgKyAoMTIgLSBzdC5vcmJpdFJhZGl1cykgKiAwLjI4O1xuICAgIGNvbnN0IHBsYXllckFtcCA9IHN0LmZsdXhBY3RpdmVcbiAgICAgID8gbWF4QW1wICogKDAuMjggKyAoc3QuZHluYW1vU3RyZW5ndGggLyA1LjApICogMC43MilcbiAgICAgIDogbWF4QW1wICogMC4wODtcbiAgICBjb25zdCBwbGF5ZXJDYXJyaWVyID0gMi4yICsgKChzdC5yZWNlaXZlckZyZXEgLSA2MCkgLyAyNjApICogNy41O1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBzdC5zaWduYWxNYXRjaCA+PSAwLjc4ID8gJyMwMEY1RDQnIDogJyM0Q0M5RjAnO1xuICAgIGN0eC5zaGFkb3dDb2xvciA9ICcjMDBGNUQ0JztcbiAgICBjdHguc2hhZG93Qmx1ciA9IChzdC5zaWduYWxNYXRjaCA+PSAwLjc4ID8gMTAgOiA0KSAqIGRwcjtcbiAgICBjdHgubGluZVdpZHRoID0gMi41ICogZHByO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCB4ID0gMDsgeCA8PSB3OyB4ICs9IDIpIHtcbiAgICAgIGNvbnN0IHUgPSB4IC8gdztcbiAgICAgIGNvbnN0IGVudmVsb3BlID0gc3QuZmx1eEFjdGl2ZVxuICAgICAgICA/IDAuMzUgKyAwLjY1ICogTWF0aC5wb3coTWF0aC5hYnMoTWF0aC5zaW4odSAqIE1hdGguUEkgKiBwbGF5ZXJDeWNsZXMgLSB0aGlzLnNjb3BlUGhhc2UgKiAwLjQ1KSksIDEuNilcbiAgICAgICAgOiAxO1xuICAgICAgY29uc3Qgbm9pc2UgPSBzdC5mbHV4QWN0aXZlID8gMCA6IE1hdGguc2luKHggKiAwLjcgKyB0aGlzLnNjb3BlUGhhc2UgKiA1KSAqIDMgKiBkcHI7XG4gICAgICBjb25zdCB5ID0gbWlkWSAtIE1hdGguc2luKHUgKiBNYXRoLlBJICogMiAqIHBsYXllckNhcnJpZXIgLSB0aGlzLnNjb3BlUGhhc2UpICogcGxheWVyQW1wICogZW52ZWxvcGUgKyBub2lzZTtcbiAgICAgIGlmICh4ID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkNvbmNlcHRNb2RhbChpZDogQ29uY2VwdElkKTogdm9pZCB7XG4gICAgY29uc3QgZW50cnkgPSBDT05DRVBUU1tpZF07XG4gICAgaWYgKCFlbnRyeSkgcmV0dXJuO1xuICAgIHRoaXMuY29uY2VwdFRhZy50ZXh0Q29udGVudCA9IGVudHJ5LnRhZztcbiAgICB0aGlzLmNvbmNlcHRUaXRsZS50ZXh0Q29udGVudCA9IGVudHJ5LnRpdGxlO1xuICAgIHRoaXMuY29uY2VwdEJvZHkudGV4dENvbnRlbnQgPSBlbnRyeS5wbGFpbkRlZmluaXRpb247XG4gICAgdGhpcy5jb25jZXB0RmFjdC50ZXh0Q29udGVudCA9IGBSZWFsLVdvcmxkIEFzdHJvbm9teTogJHtlbnRyeS5yZWFsV29ybGRDb25uZWN0aW9ufWA7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5waHlzaWNzLnNldFBhdXNlZCh0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlblN0YXJDaGFydCgpOiB2b2lkIHtcbiAgICB0aGlzLnBoeXNpY3Muc2V0UGF1c2VkKHRydWUpO1xuICAgIHRoaXMuc3RhcmNoYXJ0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5yZW5kZXJTdGFyQ2hhcnRDYW52YXMoKTtcblxuICAgIHRoaXMuc3lzdGVtc0xpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLnBoeXNpY3Muc2F2ZS51bmxvY2tlZEluZGV4O1xuICAgIGNvbnN0IHZlcmlmaWVkID0gbmV3IFNldCh0aGlzLnBoeXNpY3Muc2F2ZS52ZXJpZmllZElkcyk7XG5cbiAgICBFWE9QTEFORVRfU1lTVEVNUy5mb3JFYWNoKChzeXMpID0+IHtcbiAgICAgIGNvbnN0IGlzVW5sb2NrZWQgPSBzeXMuaW5kZXggPD0gdW5sb2NrZWQ7XG4gICAgICBjb25zdCBpc1ZlcmlmaWVkID0gdmVyaWZpZWQuaGFzKHN5cy5pZCk7XG4gICAgICBjb25zdCBpc0N1cnJlbnQgPSBzeXMuaW5kZXggPT09IHRoaXMucGh5c2ljcy5zdGF0ZS5zeXN0ZW1JbmRleDtcblxuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9IGBzeXN0ZW0taXRlbSR7aXNDdXJyZW50ID8gJyBjdXJyZW50JyA6ICcnfSR7aXNWZXJpZmllZCA/ICcgdmVyaWZpZWQnIDogJyd9YDtcbiAgICAgIGJ0bi5kaXNhYmxlZCA9ICFpc1VubG9ja2VkO1xuXG4gICAgICBjb25zdCBiYWRnZVRleHQgPSBpc1ZlcmlmaWVkID8gJ1ZFUklGSUVEJyA6IGlzVW5sb2NrZWQgPyAnVU5MT0NLRUQnIDogJ0xPQ0tFRCc7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwic3lzdGVtLWl0ZW0taGVhZFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3lzdGVtLWl0ZW0tbmFtZVwiPiR7c3lzLm5hbWV9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3lzdGVtLWl0ZW0tYmFkZ2Uke2lzVmVyaWZpZWQgPyAnIGRvbmUnIDogJyd9XCI+JHtiYWRnZVRleHR9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN5c3RlbS1pdGVtLWRlc2NcIj4ke3N5cy5zdGFyVHlwZX0gXHUyMDIyICR7c3lzLmRpc3RhbmNlTHl9IGx5JHtzeXMuaGFzQW5vbWFsaWVzID8gJyBcdTIwMjIgXHUyNkExIEFub21hbGllcycgOiAnJ308L2Rpdj5cbiAgICAgIGA7XG5cbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5VWlDbGljaygpO1xuICAgICAgICB0aGlzLnN0YXJjaGFydE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLnBoeXNpY3Muc2V0UGF1c2VkKGZhbHNlKTtcbiAgICAgICAgdGhpcy5waHlzaWNzLnNlbGVjdFN5c3RlbShzeXMuaW5kZXgpO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuc3lzdGVtc0xpc3QuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU3RhckNoYXJ0Q2FudmFzKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuc3RhckNoYXJ0Q2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHJldHVybjtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5zdGFyQ2hhcnRDYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgY29uc3QgdyA9IE1hdGgubWF4KDI2MCwgTWF0aC5mbG9vcihyZWN0LndpZHRoICogZHByKSk7XG4gICAgY29uc3QgaCA9IE1hdGgubWF4KDEyMCwgTWF0aC5mbG9vcihyZWN0LmhlaWdodCAqIGRwcikpO1xuICAgIHRoaXMuc3RhckNoYXJ0Q2FudmFzLndpZHRoID0gdztcbiAgICB0aGlzLnN0YXJDaGFydENhbnZhcy5oZWlnaHQgPSBoO1xuXG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIGNvbnN0IHVubG9ja2VkID0gdGhpcy5waHlzaWNzLnNhdmUudW5sb2NrZWRJbmRleDtcbiAgICBjb25zdCB2ZXJpZmllZCA9IG5ldyBTZXQodGhpcy5waHlzaWNzLnNhdmUudmVyaWZpZWRJZHMpO1xuXG4gICAgLy8gRHJhdyBjb25zdGVsbGF0aW9uIHJvdXRlc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgRVhPUExBTkVUX1NZU1RFTVMubGVuZ3RoIC0gMTsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gRVhPUExBTkVUX1NZU1RFTVNbaV07XG4gICAgICBjb25zdCBiID0gRVhPUExBTkVUX1NZU1RFTVNbaSArIDFdO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhhLm1hcFggKiB3LCBhLm1hcFkgKiBoKTtcbiAgICAgIGN0eC5saW5lVG8oYi5tYXBYICogdywgYi5tYXBZICogaCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpIDwgdW5sb2NrZWQgPyAncmdiYSgwLCAyNDUsIDIxMiwgMC43MiknIDogJ3JnYmEoMTU3LCA3OCwgMjIxLCAwLjI1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gKGkgPCB1bmxvY2tlZCA/IDIuNSA6IDEuNSkgKiBkcHI7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gRHJhdyBzdGFyIG5vZGVzXG4gICAgRVhPUExBTkVUX1NZU1RFTVMuZm9yRWFjaCgoc3lzKSA9PiB7XG4gICAgICBjb25zdCB4ID0gc3lzLm1hcFggKiB3O1xuICAgICAgY29uc3QgeSA9IHN5cy5tYXBZICogaDtcbiAgICAgIGNvbnN0IGlzVW5sb2NrZWQgPSBzeXMuaW5kZXggPD0gdW5sb2NrZWQ7XG4gICAgICBjb25zdCBpc1ZlcmlmaWVkID0gdmVyaWZpZWQuaGFzKHN5cy5pZCk7XG5cbiAgICAgIGlmIChpc1ZlcmlmaWVkKSB7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgwLCAyNDUsIDIxMiwgMC4yNCknO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoeCwgeSwgMTYgKiBkcHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cblxuICAgICAgY3R4LmZpbGxTdHlsZSA9IGlzVmVyaWZpZWQgPyAnIzAwRjVENCcgOiBpc1VubG9ja2VkID8gJyNDNzdERkYnIDogJyM0QzU2N0EnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyh4LCB5LCA3ICogZHByLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gaXNVbmxvY2tlZCA/ICcjRjBGNkZGJyA6ICcjN0I4OEFFJztcbiAgICAgIGN0eC5mb250ID0gYDcwMCAkezExICogZHByfXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWZgO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LmZpbGxUZXh0KHN5cy5uYW1lLCB4LCB5IC0gMTMgKiBkcHIpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBwb3B1bGF0ZUdsb3NzYXJ5KCk6IHZvaWQge1xuICAgIHRoaXMuZ2xvc3NhcnlMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIChPYmplY3Qua2V5cyhDT05DRVBUUykgYXMgQ29uY2VwdElkW10pLmZvckVhY2goKGlkKSA9PiB7XG4gICAgICBjb25zdCBjID0gQ09OQ0VQVFNbaWRdO1xuICAgICAgY29uc3QgZGl2ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBkaXYuY2xhc3NOYW1lID0gJ2dsb3NzYXJ5LWVudHJ5JztcbiAgICAgIGRpdi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS10ZXJtXCI+JHtjLnRpdGxlfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktZGVmXCI+JHtjLnBsYWluRGVmaW5pdGlvbn08L2Rpdj5cbiAgICAgIGA7XG4gICAgICB0aGlzLmdsb3NzYXJ5TGlzdC5hcHBlbmRDaGlsZChkaXYpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuVmljdG9yeU1vZGFsKHN5czogRXhvcGxhbmV0U3lzdGVtLCBhbGxDb21wbGV0ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGh5c2ljcy5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgdGhpcy52aWN0b3J5VGFnLnRleHRDb250ZW50ID0gYWxsQ29tcGxldGVcbiAgICAgID8gJ0dBTEFDVElDIE1BR05FVE9TUEhFUkUgU1VSVkVZIENPTVBMRVRFISdcbiAgICAgIDogJ1BMQU5FVEFSWSBNQUdORVRJQyBTSElFTEQgVkVSSUZJRUQhJztcbiAgICB0aGlzLnZpY3RvcnlUaXRsZS50ZXh0Q29udGVudCA9IGAke3N5cy5uYW1lfSBDb25maXJtZWRgO1xuICAgIHRoaXMudmljdG9yeUJvZHkudGV4dENvbnRlbnQgPSBzeXMuZGlzY292ZXJ5U3VtbWFyeTtcbiAgICB0aGlzLnZpY3RvcnlGYWN0LnRleHRDb250ZW50ID0gYFJlYWwtV29ybGQgQXN0cm9ub215OiAke3N5cy5yZWFsV29ybGRJbnNpZ2h0fWA7XG5cbiAgICBjb25zdCBoYXNOZXh0ID0gc3lzLmluZGV4ICsgMSA8IEVYT1BMQU5FVF9TWVNURU1TLmxlbmd0aDtcbiAgICB0aGlzLmJ0blZpY3RvcnlOZXh0LnRleHRDb250ZW50ID0gaGFzTmV4dCA/ICdOZXh0IFN0YXIgU3lzdGVtJyA6ICdSZXBsYXkgRnJvbSBTeXN0ZW0gMSc7XG4gICAgdGhpcy52aWN0b3J5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLGdCQUFNLElBQUksVUFBVSxpQ0FBaUM7QUFBQSxRQUN2RDtBQUVBLFlBQUksV0FBVyxJQUFJLEdBQUcsSUFBSSxXQUFXLFNBQVMsSUFBSSxHQUM5QyxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxFQUFHLFNBQVEsUUFBUSxHQUFHLElBQUksVUFBVSxRQUFRO0FBQUEsaUJBQzNELENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRSxHQUFJLFNBQVEsUUFBUSxHQUFHLEVBQUUsS0FBSyxRQUFRO0FBQUEsWUFDaEUsU0FBUSxRQUFRLEdBQUcsSUFBSSxDQUFDLFFBQVEsUUFBUSxHQUFHLEdBQUcsUUFBUTtBQUUzRCxlQUFPO0FBQUEsTUFDVDtBQVNBLGVBQVMsV0FBVyxTQUFTLEtBQUs7QUFDaEMsWUFBSSxFQUFFLFFBQVEsaUJBQWlCLEVBQUcsU0FBUSxVQUFVLElBQUksT0FBTztBQUFBLFlBQzFELFFBQU8sUUFBUSxRQUFRLEdBQUc7QUFBQSxNQUNqQztBQVNBLGVBQVNBLGdCQUFlO0FBQ3RCLGFBQUssVUFBVSxJQUFJLE9BQU87QUFDMUIsYUFBSyxlQUFlO0FBQUEsTUFDdEI7QUFTQSxNQUFBQSxjQUFhLFVBQVUsYUFBYSxTQUFTLGFBQWE7QUFDeEQsWUFBSSxRQUFRLENBQUMsR0FDVCxRQUNBO0FBRUosWUFBSSxLQUFLLGlCQUFpQixFQUFHLFFBQU87QUFFcEMsYUFBSyxRQUFTLFNBQVMsS0FBSyxTQUFVO0FBQ3BDLGNBQUksSUFBSSxLQUFLLFFBQVEsSUFBSSxFQUFHLE9BQU0sS0FBSyxTQUFTLEtBQUssTUFBTSxDQUFDLElBQUksSUFBSTtBQUFBLFFBQ3RFO0FBRUEsWUFBSSxPQUFPLHVCQUF1QjtBQUNoQyxpQkFBTyxNQUFNLE9BQU8sT0FBTyxzQkFBc0IsTUFBTSxDQUFDO0FBQUEsUUFDMUQ7QUFFQSxlQUFPO0FBQUEsTUFDVDtBQVNBLE1BQUFBLGNBQWEsVUFBVSxZQUFZLFNBQVMsVUFBVSxPQUFPO0FBQzNELFlBQUksTUFBTSxTQUFTLFNBQVMsUUFBUSxPQUNoQyxXQUFXLEtBQUssUUFBUSxHQUFHO0FBRS9CLFlBQUksQ0FBQyxTQUFVLFFBQU8sQ0FBQztBQUN2QixZQUFJLFNBQVMsR0FBSSxRQUFPLENBQUMsU0FBUyxFQUFFO0FBRXBDLGlCQUFTLElBQUksR0FBRyxJQUFJLFNBQVMsUUFBUSxLQUFLLElBQUksTUFBTSxDQUFDLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDbEUsYUFBRyxDQUFDLElBQUksU0FBUyxDQUFDLEVBQUU7QUFBQSxRQUN0QjtBQUVBLGVBQU87QUFBQSxNQUNUO0FBU0EsTUFBQUEsY0FBYSxVQUFVLGdCQUFnQixTQUFTLGNBQWMsT0FBTztBQUNuRSxZQUFJLE1BQU0sU0FBUyxTQUFTLFFBQVEsT0FDaEMsWUFBWSxLQUFLLFFBQVEsR0FBRztBQUVoQyxZQUFJLENBQUMsVUFBVyxRQUFPO0FBQ3ZCLFlBQUksVUFBVSxHQUFJLFFBQU87QUFDekIsZUFBTyxVQUFVO0FBQUEsTUFDbkI7QUFTQSxNQUFBQSxjQUFhLFVBQVUsT0FBTyxTQUFTLEtBQUssT0FBTyxJQUFJLElBQUksSUFBSSxJQUFJLElBQUk7QUFDckUsWUFBSSxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxLQUFLLFFBQVEsR0FBRyxFQUFHLFFBQU87QUFFL0IsWUFBSSxZQUFZLEtBQUssUUFBUSxHQUFHLEdBQzVCLE1BQU0sVUFBVSxRQUNoQixNQUNBO0FBRUosWUFBSSxVQUFVLElBQUk7QUFDaEIsY0FBSSxVQUFVLEtBQU0sTUFBSyxlQUFlLE9BQU8sVUFBVSxJQUFJLFFBQVcsSUFBSTtBQUU1RSxrQkFBUSxLQUFLO0FBQUEsWUFDWCxLQUFLO0FBQUcscUJBQU8sVUFBVSxHQUFHLEtBQUssVUFBVSxPQUFPLEdBQUc7QUFBQSxZQUNyRCxLQUFLO0FBQUcscUJBQU8sVUFBVSxHQUFHLEtBQUssVUFBVSxTQUFTLEVBQUUsR0FBRztBQUFBLFlBQ3pELEtBQUs7QUFBRyxxQkFBTyxVQUFVLEdBQUcsS0FBSyxVQUFVLFNBQVMsSUFBSSxFQUFFLEdBQUc7QUFBQSxZQUM3RCxLQUFLO0FBQUcscUJBQU8sVUFBVSxHQUFHLEtBQUssVUFBVSxTQUFTLElBQUksSUFBSSxFQUFFLEdBQUc7QUFBQSxZQUNqRSxLQUFLO0FBQUcscUJBQU8sVUFBVSxHQUFHLEtBQUssVUFBVSxTQUFTLElBQUksSUFBSSxJQUFJLEVBQUUsR0FBRztBQUFBLFlBQ3JFLEtBQUs7QUFBRyxxQkFBTyxVQUFVLEdBQUcsS0FBSyxVQUFVLFNBQVMsSUFBSSxJQUFJLElBQUksSUFBSSxFQUFFLEdBQUc7QUFBQSxVQUMzRTtBQUVBLGVBQUssSUFBSSxHQUFHLE9BQU8sSUFBSSxNQUFNLE1BQUssQ0FBQyxHQUFHLElBQUksS0FBSyxLQUFLO0FBQ2xELGlCQUFLLElBQUksQ0FBQyxJQUFJLFVBQVUsQ0FBQztBQUFBLFVBQzNCO0FBRUEsb0JBQVUsR0FBRyxNQUFNLFVBQVUsU0FBUyxJQUFJO0FBQUEsUUFDNUMsT0FBTztBQUNMLGNBQUksU0FBUyxVQUFVLFFBQ25CO0FBRUosZUFBSyxJQUFJLEdBQUcsSUFBSSxRQUFRLEtBQUs7QUFDM0IsZ0JBQUksVUFBVSxDQUFDLEVBQUUsS0FBTSxNQUFLLGVBQWUsT0FBTyxVQUFVLENBQUMsRUFBRSxJQUFJLFFBQVcsSUFBSTtBQUVsRixvQkFBUSxLQUFLO0FBQUEsY0FDWCxLQUFLO0FBQUcsMEJBQVUsQ0FBQyxFQUFFLEdBQUcsS0FBSyxVQUFVLENBQUMsRUFBRSxPQUFPO0FBQUc7QUFBQSxjQUNwRCxLQUFLO0FBQUcsMEJBQVUsQ0FBQyxFQUFFLEdBQUcsS0FBSyxVQUFVLENBQUMsRUFBRSxTQUFTLEVBQUU7QUFBRztBQUFBLGNBQ3hELEtBQUs7QUFBRywwQkFBVSxDQUFDLEVBQUUsR0FBRyxLQUFLLFVBQVUsQ0FBQyxFQUFFLFNBQVMsSUFBSSxFQUFFO0FBQUc7QUFBQSxjQUM1RCxLQUFLO0FBQUcsMEJBQVUsQ0FBQyxFQUFFLEdBQUcsS0FBSyxVQUFVLENBQUMsRUFBRSxTQUFTLElBQUksSUFBSSxFQUFFO0FBQUc7QUFBQSxjQUNoRTtBQUNFLG9CQUFJLENBQUMsS0FBTSxNQUFLLElBQUksR0FBRyxPQUFPLElBQUksTUFBTSxNQUFLLENBQUMsR0FBRyxJQUFJLEtBQUssS0FBSztBQUM3RCx1QkFBSyxJQUFJLENBQUMsSUFBSSxVQUFVLENBQUM7QUFBQSxnQkFDM0I7QUFFQSwwQkFBVSxDQUFDLEVBQUUsR0FBRyxNQUFNLFVBQVUsQ0FBQyxFQUFFLFNBQVMsSUFBSTtBQUFBLFlBQ3BEO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFFQSxlQUFPO0FBQUEsTUFDVDtBQVdBLE1BQUFBLGNBQWEsVUFBVSxLQUFLLFNBQVMsR0FBRyxPQUFPLElBQUksU0FBUztBQUMxRCxlQUFPLFlBQVksTUFBTSxPQUFPLElBQUksU0FBUyxLQUFLO0FBQUEsTUFDcEQ7QUFXQSxNQUFBQSxjQUFhLFVBQVUsT0FBTyxTQUFTLEtBQUssT0FBTyxJQUFJLFNBQVM7QUFDOUQsZUFBTyxZQUFZLE1BQU0sT0FBTyxJQUFJLFNBQVMsSUFBSTtBQUFBLE1BQ25EO0FBWUEsTUFBQUEsY0FBYSxVQUFVLGlCQUFpQixTQUFTLGVBQWUsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN4RixZQUFJLE1BQU0sU0FBUyxTQUFTLFFBQVE7QUFFcEMsWUFBSSxDQUFDLEtBQUssUUFBUSxHQUFHLEVBQUcsUUFBTztBQUMvQixZQUFJLENBQUMsSUFBSTtBQUNQLHFCQUFXLE1BQU0sR0FBRztBQUNwQixpQkFBTztBQUFBLFFBQ1Q7QUFFQSxZQUFJLFlBQVksS0FBSyxRQUFRLEdBQUc7QUFFaEMsWUFBSSxVQUFVLElBQUk7QUFDaEIsY0FDRSxVQUFVLE9BQU8sT0FDaEIsQ0FBQyxRQUFRLFVBQVUsVUFDbkIsQ0FBQyxXQUFXLFVBQVUsWUFBWSxVQUNuQztBQUNBLHVCQUFXLE1BQU0sR0FBRztBQUFBLFVBQ3RCO0FBQUEsUUFDRixPQUFPO0FBQ0wsbUJBQVMsSUFBSSxHQUFHLFNBQVMsQ0FBQyxHQUFHLFNBQVMsVUFBVSxRQUFRLElBQUksUUFBUSxLQUFLO0FBQ3ZFLGdCQUNFLFVBQVUsQ0FBQyxFQUFFLE9BQU8sTUFDbkIsUUFBUSxDQUFDLFVBQVUsQ0FBQyxFQUFFLFFBQ3RCLFdBQVcsVUFBVSxDQUFDLEVBQUUsWUFBWSxTQUNyQztBQUNBLHFCQUFPLEtBQUssVUFBVSxDQUFDLENBQUM7QUFBQSxZQUMxQjtBQUFBLFVBQ0Y7QUFLQSxjQUFJLE9BQU8sT0FBUSxNQUFLLFFBQVEsR0FBRyxJQUFJLE9BQU8sV0FBVyxJQUFJLE9BQU8sQ0FBQyxJQUFJO0FBQUEsY0FDcEUsWUFBVyxNQUFNLEdBQUc7QUFBQSxRQUMzQjtBQUVBLGVBQU87QUFBQSxNQUNUO0FBU0EsTUFBQUEsY0FBYSxVQUFVLHFCQUFxQixTQUFTLG1CQUFtQixPQUFPO0FBQzdFLFlBQUk7QUFFSixZQUFJLE9BQU87QUFDVCxnQkFBTSxTQUFTLFNBQVMsUUFBUTtBQUNoQyxjQUFJLEtBQUssUUFBUSxHQUFHLEVBQUcsWUFBVyxNQUFNLEdBQUc7QUFBQSxRQUM3QyxPQUFPO0FBQ0wsZUFBSyxVQUFVLElBQUksT0FBTztBQUMxQixlQUFLLGVBQWU7QUFBQSxRQUN0QjtBQUVBLGVBQU87QUFBQSxNQUNUO0FBS0EsTUFBQUEsY0FBYSxVQUFVLE1BQU1BLGNBQWEsVUFBVTtBQUNwRCxNQUFBQSxjQUFhLFVBQVUsY0FBY0EsY0FBYSxVQUFVO0FBSzVELE1BQUFBLGNBQWEsV0FBVztBQUt4QixNQUFBQSxjQUFhLGVBQWVBO0FBSzVCLFVBQUksZ0JBQWdCLE9BQU8sUUFBUTtBQUNqQyxlQUFPLFVBQVVBO0FBQUEsTUFDbkI7QUFBQTtBQUFBOzs7QUMvVUEsTUFBQUMsaUJBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxDQUFDLFFBQVE7QUFDUCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixtQkFBTyxHQUFHO0FBQUEsVUFDWjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDSixDQUFDO0FBQUEsRUFDSDtBQUVBLFdBQVMsaUJBQW9CLEtBQWEsY0FBb0I7QUFDNUQsUUFBSTtBQUNGLFlBQU0sTUFBTSxXQUFXLGNBQWMsUUFBUSxHQUFHO0FBQ2hELFVBQUksUUFBUSxRQUFRLFFBQVEsT0FBVyxRQUFPO0FBQzlDLGFBQU8sS0FBSyxNQUFNLEdBQUc7QUFBQSxJQUN2QixRQUFRO0FBQ04sYUFBTztBQUFBLElBQ1Q7QUFBQSxFQUNGO0FBRUEsV0FBUyxrQkFBa0IsS0FBYSxPQUFzQjtBQUM1RCxRQUFJO0FBQ0YsVUFBSSxVQUFVLFFBQVc7QUFDdkIsbUJBQVcsY0FBYyxXQUFXLEdBQUc7QUFDdkM7QUFBQSxNQUNGO0FBQ0EsWUFBTSxhQUFhLEtBQUssVUFBVSxLQUFLO0FBQ3ZDLFVBQUksZUFBZSxRQUFXO0FBQzVCLG1CQUFXLGNBQWMsUUFBUSxLQUFLLFVBQVU7QUFBQSxNQUNsRDtBQUFBLElBQ0YsUUFBUTtBQUFBLElBRVI7QUFBQSxFQUNGO0FBTUEsaUJBQXNCLFVBQWEsS0FBYSxjQUE2QjtBQUMzRSxVQUFNLFVBQVUsY0FBYyxHQUFHO0FBQ2pDLFFBQUksU0FBUyxLQUFLO0FBQ2hCLFVBQUk7QUFDRixjQUFNLFFBQVEsTUFBTTtBQUFBLFVBQWdCO0FBQUEsVUFBUyxNQUMzQyxRQUFRLElBQU8sS0FBSyxZQUFZO0FBQUEsUUFDbEM7QUFDQSxlQUFPLFVBQVUsUUFBUSxVQUFVLFNBQVksZUFBZTtBQUFBLE1BQ2hFLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUNBLFdBQU8saUJBQWlCLEtBQUssWUFBWTtBQUFBLEVBQzNDO0FBTUEsaUJBQXNCLFVBQWEsS0FBYSxPQUFzQjtBQUNwRSxVQUFNLFVBQVUsY0FBYyxHQUFHO0FBQ2pDLFFBQUksU0FBUyxLQUFLO0FBQ2hCLFVBQUk7QUFDRixlQUFPLE1BQU0sZ0JBQWdCLFNBQVMsTUFBTSxRQUFRLElBQUksS0FBSyxLQUFLLENBQUM7QUFBQSxNQUNyRSxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxzQkFBa0IsS0FBSyxLQUFLO0FBQzVCLFdBQU87QUFBQSxFQUNUO0FBb0JBLFdBQVMsNkJBQ1AsTUFDQSxTQUNNO0FBQ04sUUFBSSxTQUFTLFVBQWEsU0FBUyxLQUFNO0FBQ3pDLFFBQUksUUFBUSxLQUFLO0FBQ2Ysd0JBQWtCLFFBQVEsS0FBSyxJQUFJO0FBQUEsSUFDckMsV0FBVyxPQUFPLFNBQVMsWUFBWSxDQUFDLE1BQU0sUUFBUSxJQUFJLEdBQUc7QUFDM0QsaUJBQVcsQ0FBQyxHQUFHLENBQUMsS0FBSyxPQUFPLFFBQVEsSUFBK0IsR0FBRztBQUNwRSxZQUFJLE1BQU0sT0FBVyxtQkFBa0IsR0FBRyxDQUFDO0FBQUEsTUFDN0M7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLGlCQUFlLHNCQUNiLE1BQ0EsU0FDZTtBQUNmLFFBQUksU0FBUyxVQUFhLFNBQVMsS0FBTTtBQUN6QyxRQUFJLFFBQVEsS0FBSztBQUNmLFlBQU0sVUFBVSxRQUFRLEtBQUssSUFBSTtBQUFBLElBQ25DLFdBQVcsT0FBTyxTQUFTLFlBQVksQ0FBQyxNQUFNLFFBQVEsSUFBSSxHQUFHO0FBQzNELFlBQU0sUUFBUTtBQUFBLFFBQ1osT0FBTyxRQUFRLElBQStCLEVBQzNDLE9BQU8sQ0FBQyxDQUFDLEVBQUUsQ0FBQyxNQUFNLE1BQU0sTUFBUyxFQUNqQyxJQUFJLENBQUMsQ0FBQyxHQUFHLENBQUMsTUFBTSxVQUFVLEdBQUcsQ0FBQyxDQUFDO0FBQUEsTUFDcEM7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQU9PLFdBQVMsaUJBQ2QsVUFDQSxVQUEyQixDQUFDLEdBQ2hCO0FBQ1osVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsY0FBYyxDQUFDLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUN6RCxhQUFPLFFBQVEsV0FBVyxPQUFPLFdBQVc7QUFDMUMsY0FBTSxPQUFPLE1BQU0sU0FBUyxNQUFNO0FBQ2xDLFlBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGdCQUFNLHNCQUFzQixNQUFNLE9BQU87QUFDekMsaUJBQU87QUFBQSxRQUNUO0FBSUEscUNBQTZCLE1BQU0sT0FBTztBQUMxQyxlQUFPO0FBQUEsTUFDVCxHQUFHLE9BQU87QUFBQSxJQUNaO0FBRUEsUUFBSSxXQUFXO0FBQ2YsVUFBTSxNQUFNLE9BQU8sV0FBbUI7QUFDcEMsVUFBSSxTQUFVO0FBQ2QsVUFBSTtBQUNGLGNBQU0sT0FBTyxNQUFNLFNBQVMsTUFBTTtBQUNsQyxjQUFNLHNCQUFzQixNQUFNLE9BQU87QUFBQSxNQUMzQyxTQUFTLE9BQU87QUFDZCxnQkFBUSxNQUFNLHdCQUF3QixLQUFLO0FBQUEsTUFDN0M7QUFBQSxJQUNGO0FBRUEsVUFBTSxRQUFRLElBQUksZ0JBQWdCO0FBQ2xDLFVBQU0sZUFBZSxFQUFDLFFBQVEsTUFBTSxPQUFNO0FBQzFDLFVBQU0sTUFBTyxXQUFxQztBQUNsRCxVQUFNLE1BQU8sV0FBaUM7QUFDOUMsU0FBSztBQUFBLE1BQ0g7QUFBQSxNQUNBLE1BQU07QUFDSixZQUFJLEtBQUssb0JBQW9CLFNBQVUsTUFBSyxJQUFJLGtCQUFrQjtBQUFBLE1BQ3BFO0FBQUEsTUFDQTtBQUFBLElBQ0Y7QUFDQSxTQUFLLGlCQUFpQixZQUFZLE1BQU0sS0FBSyxJQUFJLFVBQVUsR0FBRyxZQUFZO0FBRTFFLFVBQU0sY0FBYyxRQUFRLGNBQWM7QUFDMUMsUUFBSSxRQUErQztBQUNuRCxRQUFJLE9BQU8sU0FBUyxXQUFXLEtBQUssY0FBYyxHQUFHO0FBQ25ELFlBQU0sWUFBWSxLQUFLLElBQUksS0FBTSxXQUFXO0FBQzVDLGNBQVEsWUFBWSxNQUFNLEtBQUssSUFBSSxVQUFVLEdBQUcsU0FBUztBQUFBLElBQzNEO0FBRUEsV0FBTyxNQUFNO0FBQ1gsaUJBQVc7QUFDWCxZQUFNLE1BQU07QUFDWixVQUFJLFVBQVUsS0FBTSxlQUFjLEtBQUs7QUFBQSxJQUN6QztBQUFBLEVBQ0Y7OztBQ3ZNQSxXQUFTLFFBQVEsR0FBbUI7QUFDbEMsV0FBTyxPQUFPLFNBQVMsQ0FBQyxJQUFJLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxHQUFHLENBQUMsQ0FBQyxJQUFJO0FBQUEsRUFDNUQ7QUFFQSxpQkFBZSxjQUFjLEtBQXNDO0FBQ2pFLFVBQU0sTUFBTSxNQUFNLFVBQTBCLEtBQUssSUFBSTtBQUNyRCxXQUFPLE9BQU8sUUFBUSxZQUFZLE1BQU07QUFBQSxFQUMxQztBQUVBLFdBQVMsZUFBZSxLQUFhLE9BQXNCO0FBQ3pELFNBQUssVUFBVSxLQUFLLEtBQUs7QUFBQSxFQUMzQjtBQUdPLFdBQVMsWUFBWSxVQUF3QixDQUFDLEdBQWlCO0FBQ3BFLFFBQUksWUFBWSxRQUFRLFFBQVEsYUFBYSxHQUFHO0FBQ2hELFFBQUksWUFBWSxRQUFRLFFBQVEsYUFBYSxHQUFHO0FBQ2hELFFBQUksUUFBUSxRQUFRLFFBQVEsU0FBUyxLQUFLO0FBQzFDLFVBQU0saUJBQWlCLFFBQVE7QUFDL0IsVUFBTSxxQkFBcUIsS0FBSyxJQUFJLEdBQUcsUUFBUSxzQkFBc0IsRUFBRTtBQUN2RSxVQUFNLE1BQU0sUUFBUSxRQUFRLE1BQU0sWUFBWSxJQUFJO0FBRWxELFFBQUksTUFBMkI7QUFDL0IsUUFBSSxhQUE4QjtBQUNsQyxRQUFJLFVBQTJCO0FBQy9CLFFBQUksVUFBMkI7QUFDL0IsUUFBSSxXQUFXO0FBQ2YsUUFBSSxvQkFBb0I7QUFFeEIsVUFBTSxXQUFXLG9CQUFJLElBQXlCO0FBQzlDLFVBQU0sVUFBVSxvQkFBSSxJQUF5QjtBQUM3QyxVQUFNLGVBQWUsb0JBQUksSUFBMkI7QUFDcEQsVUFBTSxpQkFBaUIsb0JBQUksSUFBWTtBQUN2QyxVQUFNLGlCQUFpQixvQkFBSSxJQUF5QztBQUNwRSxVQUFNLFlBQVksb0JBQUksSUFBb0I7QUFFMUMsUUFBSSxhQUlPO0FBQ1gsUUFBSSxhQUF5RDtBQUM3RCxRQUFJLGdCQUErQjtBQUNuQyxRQUFJLGdCQUFnQjtBQUVwQixRQUFJLGdCQUFnQjtBQUNsQixXQUFLLGNBQWMsY0FBYyxFQUFFLEtBQUssQ0FBQyxVQUFVO0FBQ2pELFlBQUksQ0FBQyxZQUFZLENBQUMscUJBQXFCLFVBQVUsTUFBTTtBQUNyRCxrQkFBUTtBQUNSLG9CQUFVO0FBQUEsUUFDWjtBQUFBLE1BQ0YsQ0FBQztBQUFBLElBQ0g7QUFFQSxhQUFTLFlBQWtCO0FBQ3pCLFVBQUksV0FBWSxZQUFXLEtBQUssUUFBUSxRQUFRLElBQUk7QUFDcEQsVUFBSSxRQUFTLFNBQVEsS0FBSyxRQUFRO0FBQ2xDLFVBQUksUUFBUyxTQUFRLEtBQUssUUFBUTtBQUFBLElBQ3BDO0FBRUEsYUFBUyxnQkFBcUM7QUFDNUMsVUFBSSxTQUFVLFFBQU87QUFDckIsVUFBSSxJQUFLLFFBQU87QUFDaEIsWUFBTSxPQUNKLFFBQVEsa0JBQ1AsTUFBTTtBQUNMLGNBQU0sV0FDSixXQUFXLGdCQUNWLFdBQ0U7QUFDTCxZQUFJLENBQUMsU0FBVSxPQUFNLElBQUksTUFBTSwwQkFBMEI7QUFDekQsZUFBTyxJQUFJLFNBQVM7QUFBQSxNQUN0QjtBQUNGLFVBQUk7QUFDRixjQUFNLEtBQUs7QUFDWCxxQkFBYSxJQUFJLFdBQVc7QUFDNUIsa0JBQVUsSUFBSSxXQUFXO0FBQ3pCLGtCQUFVLElBQUksV0FBVztBQUN6QixnQkFBUSxRQUFRLFVBQVU7QUFDMUIsZ0JBQVEsUUFBUSxVQUFVO0FBQzFCLG1CQUFXLFFBQVEsSUFBSSxXQUFXO0FBQ2xDLGtCQUFVO0FBQ1YsZUFBTztBQUFBLE1BQ1QsUUFBUTtBQUNOLGNBQU07QUFDTixlQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFFQSxtQkFBZSxXQUFXLEtBQWdEO0FBQ3hFLFVBQUk7QUFFRixjQUFNLE1BQU0sTUFBTSxNQUFNLE9BQU8sR0FBRyxDQUFDO0FBQ25DLFlBQUksQ0FBQyxJQUFJLEdBQUksUUFBTztBQUNwQixlQUFPLE1BQU0sSUFBSSxZQUFZO0FBQUEsTUFDL0IsUUFBUTtBQUNOLGVBQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUVBLG1CQUFlLGNBQWMsVUFBK0M7QUFDMUUsVUFBSSxTQUFVLFFBQU87QUFDckIsWUFBTSxTQUFTLFFBQVEsSUFBSSxRQUFRO0FBQ25DLFVBQUksT0FBUSxRQUFPO0FBQ25CLFlBQU0sV0FBVyxlQUFlLElBQUksUUFBUTtBQUM1QyxVQUFJLFNBQVUsUUFBTztBQUVyQixZQUFNLFFBQVEsWUFBWTtBQUN4QixZQUFJO0FBQ0YsZ0JBQU0sY0FBYyxhQUFhLElBQUksUUFBUTtBQUM3QyxjQUFJLGFBQWE7QUFDZixrQkFBTTtBQUNOLGdCQUFJLFNBQVUsUUFBTztBQUNyQixrQkFBTSxZQUFZLFFBQVEsSUFBSSxRQUFRO0FBQ3RDLGdCQUFJLFVBQVcsUUFBTztBQUFBLFVBQ3hCO0FBQ0EsZ0JBQU0sV0FBVyxjQUFjO0FBQy9CLGNBQUksQ0FBQyxTQUFVLFFBQU87QUFDdEIsY0FBSSxRQUFRLFNBQVMsSUFBSSxRQUFRO0FBQ2pDLGNBQUksQ0FBQyxPQUFPO0FBQ1YsZ0JBQUksZUFBZSxJQUFJLFFBQVEsRUFBRyxRQUFPO0FBQ3pDLGtCQUFNLFVBQVUsTUFBTSxXQUFXLFFBQVE7QUFDekMsZ0JBQUksQ0FBQyxXQUFXLFNBQVUsUUFBTztBQUNqQyxvQkFBUTtBQUFBLFVBQ1Y7QUFFQSxnQkFBTSxNQUFNLE1BQU0sU0FBUyxnQkFBZ0IsTUFBTSxNQUFNLENBQUMsQ0FBQztBQUN6RCxjQUFJLFNBQVUsUUFBTztBQUNyQixtQkFBUyxPQUFPLFFBQVE7QUFDeEIsa0JBQVEsSUFBSSxVQUFVLEdBQUc7QUFDekIsaUJBQU87QUFBQSxRQUNULFFBQVE7QUFDTixtQkFBUyxPQUFPLFFBQVE7QUFDeEIsaUJBQU87QUFBQSxRQUNULFVBQUU7QUFDQSx5QkFBZSxPQUFPLFFBQVE7QUFBQSxRQUNoQztBQUFBLE1BQ0YsR0FBRztBQUNILHFCQUFlLElBQUksVUFBVSxJQUFJO0FBQ2pDLGFBQU87QUFBQSxJQUNUO0FBRUEsYUFBUyxRQUFRLFNBQVMsR0FBUztBQUNqQztBQUNBLG1CQUFhO0FBQ2Isc0JBQWdCO0FBQ2hCLFVBQUksQ0FBQyxXQUFZO0FBQ2pCLFlBQU0sU0FBUztBQUNmLG1CQUFhO0FBQ2IsVUFBSTtBQUNGLFlBQUksU0FBUyxLQUFLLE9BQU8sT0FBTyxLQUFLLEtBQUsseUJBQXlCO0FBQ2pFLGdCQUFNLElBQUksSUFBSTtBQUNkLGlCQUFPLEtBQUssS0FBSyx3QkFBd0IsQ0FBQztBQUMxQyxpQkFBTyxLQUFLLEtBQUssaUJBQWlCLE9BQU8sS0FBSyxLQUFLLE9BQU8sQ0FBQztBQUMzRCxpQkFBTyxLQUFLLEtBQUssd0JBQXdCLEdBQUcsSUFBSSxTQUFTLEdBQUk7QUFDN0QsaUJBQU8sT0FBTyxLQUFLLElBQUksU0FBUyxHQUFJO0FBQUEsUUFDdEMsT0FBTztBQUNMLGlCQUFPLE9BQU8sS0FBSztBQUFBLFFBQ3JCO0FBQUEsTUFDRixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFFQSxhQUFTLFlBQVksS0FBYSxNQUFzQixLQUFtQjtBQUN6RSxzQkFBZ0I7QUFDaEIsV0FBSyxjQUFjLEdBQUcsRUFBRSxLQUFLLENBQUMsV0FBVztBQUN2QyxZQUFJLFFBQVEsaUJBQWlCLGtCQUFrQixLQUFLO0FBQ2xELDBCQUFnQjtBQUFBLFFBQ2xCO0FBQ0EsWUFBSSxZQUFZLFFBQVEsaUJBQWlCLENBQUMsVUFBVSxDQUFDLE9BQU8sQ0FBQyxTQUFTO0FBQ3BFO0FBQUEsUUFDRjtBQUNBLFlBQUksSUFBSSxVQUFVLGFBQWE7QUFDN0IsdUJBQWEsRUFBQyxLQUFLLEtBQUk7QUFDdkI7QUFBQSxRQUNGO0FBQ0EsY0FBTSxTQUFTLElBQUksbUJBQW1CO0FBQ3RDLGNBQU0sT0FBTyxJQUFJLFdBQVc7QUFDNUIsY0FBTSxZQUFZLFFBQVEsS0FBSyxVQUFVLENBQUM7QUFDMUMsZUFBTyxTQUFTO0FBQ2hCLGVBQU8sT0FBTyxLQUFLLFFBQVE7QUFDM0IsZUFBTyxRQUFRLElBQUk7QUFDbkIsYUFBSyxRQUFRLE9BQU87QUFDcEIsY0FBTSxTQUFTLEtBQUssSUFBSSxHQUFHLEtBQUssVUFBVSxDQUFDO0FBQzNDLFlBQUksU0FBUyxLQUFLLEtBQUssS0FBSyx5QkFBeUI7QUFDbkQsZ0JBQU0sSUFBSSxJQUFJO0FBQ2QsZUFBSyxLQUFLLGlCQUFpQixHQUFHLENBQUM7QUFDL0IsZUFBSyxLQUFLLHdCQUF3QixXQUFXLElBQUksU0FBUyxHQUFJO0FBQUEsUUFDaEUsT0FBTztBQUNMLGVBQUssS0FBSyxRQUFRO0FBQUEsUUFDcEI7QUFDQSxlQUFPLFVBQVUsTUFBTTtBQUNyQixjQUFJLFlBQVksV0FBVyxRQUFRO0FBQ2pDLHlCQUFhO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLE1BQU07QUFDYixxQkFBYSxFQUFDLEtBQUssUUFBUSxLQUFJO0FBQUEsTUFDakMsQ0FBQztBQUFBLElBQ0g7QUFFQSxhQUFTLFFBQVEsVUFBa0IsT0FBdUIsQ0FBQyxHQUFTO0FBQ2xFLFVBQUksU0FBVTtBQUNkLFVBQUksWUFBWSxRQUFRLFlBQVksa0JBQWtCLFNBQVU7QUFDaEUsY0FBUSxLQUFLLFVBQVUsQ0FBQztBQUN4QixZQUFNLE1BQU0sRUFBRTtBQUNkLFlBQU0sV0FBVyxjQUFjO0FBQy9CLFVBQUksQ0FBQyxZQUFZLFNBQVMsVUFBVSxhQUFhO0FBQy9DLHFCQUFhLEVBQUMsS0FBSyxVQUFVLEtBQUk7QUFDakM7QUFBQSxNQUNGO0FBQ0Esa0JBQVksVUFBVSxNQUFNLEdBQUc7QUFBQSxJQUNqQztBQUVBLG1CQUFlLFNBQXdCO0FBQ3JDLFVBQUksU0FBVTtBQUNkLFlBQU0sV0FBVyxjQUFjO0FBQy9CLFVBQUksQ0FBQyxTQUFVO0FBQ2YsVUFBSSxTQUFTLFVBQVUsYUFBYTtBQUNsQyxZQUFJO0FBQ0YsZ0JBQU0sU0FBUyxPQUFPO0FBQUEsUUFDeEIsUUFBUTtBQUNOO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFDQSxVQUFJLFNBQVMsVUFBVSxXQUFXO0FBQ2hDLGNBQU0sTUFBTTtBQUNaLFlBQUksY0FBYyxDQUFDLFVBQVU7QUFDM0IsZ0JBQU0sRUFBQyxLQUFLLEtBQUksSUFBSTtBQUNwQix1QkFBYTtBQUNiLHNCQUFZLEtBQUssTUFBTSxhQUFhO0FBQUEsUUFDdEM7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUVBLFVBQU0sUUFBUSxJQUFJLGdCQUFnQjtBQUNsQyxVQUFNLE1BQU8sV0FBaUM7QUFDOUMsUUFBSSxLQUFLLGtCQUFrQjtBQUN6QixZQUFNLFlBQVksTUFBTTtBQUN0QixhQUFLLE9BQU87QUFBQSxNQUNkO0FBQ0EsVUFBSSxpQkFBaUIsZUFBZSxXQUFXLEVBQUMsUUFBUSxNQUFNLE9BQU0sQ0FBQztBQUNyRSxVQUFJLGlCQUFpQixXQUFXLFdBQVcsRUFBQyxRQUFRLE1BQU0sT0FBTSxDQUFDO0FBQUEsSUFDbkU7QUFFQSxXQUFPO0FBQUEsTUFDTCxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQTtBQUFBLE1BQ0EsTUFBTSxLQUFLLFFBQVE7QUFDakIsWUFBSSxTQUFVLFFBQU8sRUFBQyxRQUFRLENBQUMsR0FBRyxRQUFRLE9BQU8sS0FBSyxNQUFNLEVBQUM7QUFDN0QsY0FBTSxTQUFtQixDQUFDO0FBQzFCLGNBQU0sU0FBbUIsQ0FBQztBQUMxQixjQUFNLFFBQVE7QUFBQSxVQUNaLE9BQU8sUUFBUSxNQUFNLEVBQUUsSUFBSSxDQUFDLENBQUMsS0FBSyxHQUFHLE1BQU07QUFDekMsMkJBQWUsSUFBSSxHQUFHO0FBQ3RCLGtCQUFNLFFBQVEsWUFBWTtBQUN4QixvQkFBTSxRQUFRLE1BQU0sV0FBVyxHQUFHO0FBQ2xDLGtCQUFJLENBQUMsU0FBUyxVQUFVO0FBQ3RCLHVCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsY0FDRjtBQUNBLGtCQUFJLEtBQUs7QUFDUCxvQkFBSTtBQUNGLHdCQUFNLE1BQU0sTUFBTSxJQUFJLGdCQUFnQixNQUFNLE1BQU0sQ0FBQyxDQUFDO0FBQ3BELHNCQUFJLFVBQVU7QUFDWiwyQkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGtCQUNGO0FBQ0EsMEJBQVEsSUFBSSxLQUFLLEdBQUc7QUFDcEIseUJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxnQkFDRixRQUFRO0FBQ04seUJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxnQkFDRjtBQUFBLGNBQ0Y7QUFDQSx1QkFBUyxJQUFJLEtBQUssS0FBSztBQUN2QixxQkFBTyxLQUFLLEdBQUc7QUFBQSxZQUNqQixHQUFHO0FBQ0gsa0JBQU0sVUFBVSxLQUFLLFFBQVEsTUFBTTtBQUNqQyxrQkFBSSxhQUFhLElBQUksR0FBRyxNQUFNLFNBQVM7QUFDckMsNkJBQWEsT0FBTyxHQUFHO0FBQUEsY0FDekI7QUFBQSxZQUNGLENBQUM7QUFDRCx5QkFBYSxJQUFJLEtBQUssT0FBTztBQUM3QixtQkFBTztBQUFBLFVBQ1QsQ0FBQztBQUFBLFFBQ0g7QUFDQSxlQUFPLEVBQUMsUUFBUSxPQUFNO0FBQUEsTUFDeEI7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0EsUUFBUSxVQUFVLE9BQU8sQ0FBQyxHQUFHO0FBQzNCLFlBQUksWUFBWSxNQUFPO0FBQ3ZCLGNBQU0sV0FBVyxjQUFjO0FBQy9CLFlBQUksQ0FBQyxZQUFZLFNBQVMsVUFBVSxlQUFlLENBQUMsUUFBUztBQUM3RCxjQUFNLFNBQVMsS0FBSyxZQUFZO0FBQ2hDLGNBQU0sSUFBSSxJQUFJO0FBQ2QsY0FBTSxPQUFPLFVBQVUsSUFBSSxRQUFRO0FBQ25DLFlBQUksU0FBUyxLQUFLLFNBQVMsVUFBYSxJQUFJLE9BQU8sT0FBUTtBQUMzRCxrQkFBVSxJQUFJLFVBQVUsQ0FBQztBQUV6QixhQUFLLGNBQWMsUUFBUSxFQUFFLEtBQUssQ0FBQyxXQUFXO0FBQzVDLGNBQUksWUFBWSxTQUFTLENBQUMsVUFBVSxDQUFDLE9BQU8sQ0FBQyxRQUFTO0FBQ3RELGdCQUFNLFNBQVMsSUFBSSxtQkFBbUI7QUFDdEMsZ0JBQU0sT0FBTyxJQUFJLFdBQVc7QUFDNUIsaUJBQU8sU0FBUztBQUNoQixnQkFBTSxXQUFXLEtBQUssUUFBUTtBQUM5QixnQkFBTSxTQUFTLEtBQUssVUFBVTtBQUM5QixjQUFJLE9BQU8sY0FBYztBQUN2QixtQkFBTyxhQUFhLFFBQ2xCLFNBQVMsSUFDTCxLQUFLLElBQUksTUFBTSxZQUFZLEtBQUssT0FBTyxJQUFJLElBQUksS0FBSyxNQUFNLElBQzFEO0FBQUEsVUFDUjtBQUNBLGVBQUssS0FBSyxRQUFRLFFBQVEsS0FBSyxVQUFVLENBQUM7QUFDMUMsaUJBQU8sUUFBUSxJQUFJO0FBQ25CLGVBQUssUUFBUSxPQUFPO0FBQ3BCLGlCQUFPLE1BQU07QUFBQSxRQUNmLENBQUM7QUFBQSxNQUNIO0FBQUEsTUFDQSxTQUFTLE1BQU07QUFDYiw0QkFBb0I7QUFDcEIsZ0JBQVEsUUFBUSxJQUFJO0FBQ3BCLGtCQUFVO0FBQ1YsWUFBSSxlQUFnQixnQkFBZSxnQkFBZ0IsS0FBSztBQUFBLE1BQzFEO0FBQUEsTUFDQSxhQUFhO0FBQ1gsNEJBQW9CO0FBQ3BCLGdCQUFRLENBQUM7QUFDVCxrQkFBVTtBQUNWLFlBQUksZUFBZ0IsZ0JBQWUsZ0JBQWdCLEtBQUs7QUFDeEQsZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLFNBQVMsTUFBTTtBQUFBLE1BQ2YsYUFBYSxRQUFRO0FBQ25CLG9CQUFZLFFBQVEsTUFBTTtBQUMxQixrQkFBVTtBQUFBLE1BQ1o7QUFBQSxNQUNBLGFBQWEsUUFBUTtBQUNuQixvQkFBWSxRQUFRLE1BQU07QUFDMUIsa0JBQVU7QUFBQSxNQUNaO0FBQUEsTUFDQSxVQUFVO0FBQ1IsbUJBQVc7QUFDWCxnQkFBUTtBQUNSLGNBQU0sTUFBTTtBQUNaLGNBQU0sVUFBVTtBQUNoQixjQUFNO0FBQ04scUJBQWE7QUFDYixrQkFBVTtBQUNWLGtCQUFVO0FBQ1YsYUFBSyxTQUFTLFFBQVEsRUFBRSxNQUFNLE1BQU07QUFBQSxRQUFDLENBQUM7QUFBQSxNQUN4QztBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QUMxYk8sTUFBTSxjQUFOLE1BQWtCO0FBQUEsSUFDZjtBQUFBLElBQ0EsU0FBUztBQUFBLElBQ1QsYUFBYTtBQUFBLElBQ2Isa0JBQWtCO0FBQUEsSUFFMUIsY0FBYztBQUNaLFdBQUssUUFBUSxZQUFZO0FBQUEsUUFDdkIsV0FBVztBQUFBLFFBQ1gsV0FBVztBQUFBLFFBQ1gsZ0JBQWdCO0FBQUEsUUFDaEIsb0JBQW9CO0FBQUEsTUFDdEIsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVBLE1BQWEsVUFBeUI7QUFDcEMsVUFBSSxLQUFLLE9BQVE7QUFDakIsV0FBSyxTQUFTO0FBQ2QsVUFBSTtBQUNGLGNBQU0sS0FBSyxNQUFNLEtBQUs7QUFBQSxVQUNwQixLQUFLO0FBQUEsUUFDUCxDQUFDO0FBQUEsTUFDSCxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFBQSxJQUVPLG9CQUEwQjtBQUMvQixXQUFLLE1BQU0sT0FBTztBQUNsQixVQUFJLENBQUMsS0FBSyxZQUFZO0FBQ3BCLGFBQUssYUFBYTtBQUNsQixhQUFLLE1BQU0sUUFBUSxPQUFPLEVBQUUsTUFBTSxNQUFNLFFBQVEsTUFBTSxRQUFRLElBQUksQ0FBQztBQUFBLE1BQ3JFO0FBQUEsSUFDRjtBQUFBLElBRU8sVUFBbUI7QUFDeEIsYUFBTyxLQUFLLE1BQU0sUUFBUTtBQUFBLElBQzVCO0FBQUEsSUFFTyxhQUFzQjtBQUMzQixZQUFNLFFBQVEsS0FBSyxNQUFNLFdBQVc7QUFDcEMsVUFBSSxDQUFDLE9BQU87QUFDVixhQUFLLGtCQUFrQjtBQUFBLE1BQ3pCO0FBQ0EsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVRLFlBQTBEO0FBQ2hFLFVBQUksS0FBSyxNQUFNLFFBQVEsRUFBRyxRQUFPO0FBQ2pDLFlBQU0sTUFBTSxLQUFLLE1BQU07QUFDdkIsWUFBTSxPQUFPLEtBQUssTUFBTTtBQUN4QixVQUFJLENBQUMsT0FBTyxDQUFDLFFBQVEsSUFBSSxVQUFVLFVBQVcsUUFBTztBQUNyRCxhQUFPLEVBQUUsS0FBSyxLQUFLO0FBQUEsSUFDckI7QUFBQSxJQUVPLGVBQWUsaUJBQStCO0FBQ25ELFlBQU0sUUFBUSxZQUFZLElBQUk7QUFDOUIsVUFBSSxRQUFRLEtBQUssa0JBQWtCLEdBQUk7QUFDdkMsV0FBSyxrQkFBa0I7QUFFdkIsWUFBTSxNQUFNLEtBQUssVUFBVTtBQUMzQixVQUFJLENBQUMsSUFBSztBQUNWLFlBQU0sRUFBRSxLQUFLLEtBQUssSUFBSTtBQUN0QixZQUFNLElBQUksSUFBSTtBQUVkLFlBQU0sTUFBTSxJQUFJLGlCQUFpQjtBQUNqQyxZQUFNLE1BQU0sSUFBSSxXQUFXO0FBQzNCLFVBQUksT0FBTztBQUNYLFlBQU0sV0FBVyxNQUFNLGtCQUFrQjtBQUN6QyxVQUFJLFVBQVUsZUFBZSxVQUFVLENBQUM7QUFDeEMsVUFBSSxVQUFVLDZCQUE2QixXQUFXLE1BQU0sSUFBSSxLQUFLO0FBRXJFLFVBQUksS0FBSyxlQUFlLE1BQVEsQ0FBQztBQUNqQyxVQUFJLEtBQUssNkJBQTZCLE1BQU0sSUFBSSxJQUFJO0FBQ3BELFVBQUksS0FBSyw2QkFBNkIsTUFBUSxJQUFJLEtBQUs7QUFFdkQsVUFBSSxRQUFRLEdBQUc7QUFDZixVQUFJLFFBQVEsSUFBSTtBQUNoQixVQUFJLE1BQU0sQ0FBQztBQUNYLFVBQUksS0FBSyxJQUFJLElBQUk7QUFBQSxJQUNuQjtBQUFBLElBRU8sa0JBQXdCO0FBQzdCLFlBQU0sTUFBTSxLQUFLLFVBQVU7QUFDM0IsVUFBSSxDQUFDLElBQUs7QUFDVixZQUFNLEVBQUUsS0FBSyxLQUFLLElBQUk7QUFDdEIsWUFBTSxJQUFJLElBQUk7QUFFZCxPQUFDLEtBQUssTUFBTSxFQUFFLFFBQVEsQ0FBQyxNQUFNLFFBQVE7QUFDbkMsY0FBTSxNQUFNLElBQUksaUJBQWlCO0FBQ2pDLGNBQU0sTUFBTSxJQUFJLFdBQVc7QUFDM0IsWUFBSSxPQUFPO0FBQ1gsWUFBSSxVQUFVLGVBQWUsTUFBTSxJQUFJLE1BQU0sSUFBSTtBQUNqRCxZQUFJLFVBQVUsNkJBQTZCLE9BQU8sTUFBTSxJQUFJLE1BQU0sT0FBTyxJQUFJO0FBQzdFLFlBQUksS0FBSyxlQUFlLE1BQVEsSUFBSSxNQUFNLElBQUk7QUFDOUMsWUFBSSxLQUFLLDZCQUE2QixNQUFNLElBQUksTUFBTSxPQUFPLElBQUk7QUFDakUsWUFBSSxLQUFLLDZCQUE2QixNQUFRLElBQUksTUFBTSxPQUFPLElBQUk7QUFDbkUsWUFBSSxRQUFRLEdBQUc7QUFDZixZQUFJLFFBQVEsSUFBSTtBQUNoQixZQUFJLE1BQU0sSUFBSSxNQUFNLElBQUk7QUFDeEIsWUFBSSxLQUFLLElBQUksTUFBTSxPQUFPLEdBQUc7QUFBQSxNQUMvQixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRU8saUJBQXVCO0FBQzVCLFlBQU0sTUFBTSxLQUFLLFVBQVU7QUFDM0IsVUFBSSxDQUFDLElBQUs7QUFDVixZQUFNLEVBQUUsS0FBSyxLQUFLLElBQUk7QUFDdEIsWUFBTSxJQUFJLElBQUk7QUFFZCxZQUFNLFFBQVEsQ0FBQyxRQUFRLEtBQU8sUUFBUSxNQUFNO0FBQzVDLFlBQU0sUUFBUSxDQUFDLE1BQU0sUUFBUTtBQUMzQixjQUFNLE1BQU0sSUFBSSxpQkFBaUI7QUFDakMsY0FBTSxNQUFNLElBQUksV0FBVztBQUMzQixZQUFJLE9BQU8sTUFBTSxNQUFNLElBQUksU0FBUztBQUNwQyxjQUFNLFFBQVEsSUFBSSxNQUFNO0FBQ3hCLFlBQUksVUFBVSxlQUFlLE1BQU0sS0FBSztBQUN4QyxZQUFJLEtBQUssZUFBZSxNQUFRLEtBQUs7QUFDckMsWUFBSSxLQUFLLDZCQUE2QixNQUFNLFFBQVEsSUFBSTtBQUN4RCxZQUFJLEtBQUssNkJBQTZCLE1BQVEsUUFBUSxJQUFJO0FBQzFELFlBQUksUUFBUSxHQUFHO0FBQ2YsWUFBSSxRQUFRLElBQUk7QUFDaEIsWUFBSSxNQUFNLEtBQUs7QUFDZixZQUFJLEtBQUssUUFBUSxJQUFJO0FBQUEsTUFDdkIsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVPLGNBQWMsY0FBNEI7QUFDL0MsWUFBTSxNQUFNLEtBQUssVUFBVTtBQUMzQixVQUFJLENBQUMsSUFBSztBQUNWLFlBQU0sRUFBRSxLQUFLLEtBQUssSUFBSTtBQUN0QixZQUFNLElBQUksSUFBSTtBQUVkLFlBQU0sTUFBTSxJQUFJLGlCQUFpQjtBQUNqQyxZQUFNLE1BQU0sSUFBSSxXQUFXO0FBQzNCLFVBQUksT0FBTztBQUNYLFlBQU0sT0FBTyxNQUFNLGVBQWU7QUFDbEMsVUFBSSxVQUFVLGVBQWUsTUFBTSxDQUFDO0FBQ3BDLFVBQUksVUFBVSw2QkFBNkIsT0FBTyxNQUFNLElBQUksSUFBSTtBQUVoRSxVQUFJLEtBQUssZUFBZSxNQUFRLENBQUM7QUFDakMsVUFBSSxLQUFLLDZCQUE2QixNQUFNLElBQUksS0FBSztBQUNyRCxVQUFJLEtBQUssNkJBQTZCLE1BQVEsSUFBSSxJQUFJO0FBRXRELFVBQUksUUFBUSxHQUFHO0FBQ2YsVUFBSSxRQUFRLElBQUk7QUFDaEIsVUFBSSxNQUFNLENBQUM7QUFDWCxVQUFJLEtBQUssSUFBSSxHQUFHO0FBQUEsSUFDbEI7QUFBQSxJQUVPLG1CQUF5QjtBQUM5QixZQUFNLE1BQU0sS0FBSyxVQUFVO0FBQzNCLFVBQUksQ0FBQyxJQUFLO0FBQ1YsWUFBTSxFQUFFLEtBQUssS0FBSyxJQUFJO0FBQ3RCLFlBQU0sSUFBSSxJQUFJO0FBRWQsT0FBQyxHQUFHLElBQUksRUFBRSxRQUFRLENBQUMsV0FBVztBQUM1QixjQUFNLE1BQU0sSUFBSSxpQkFBaUI7QUFDakMsY0FBTSxNQUFNLElBQUksV0FBVztBQUMzQixZQUFJLE9BQU87QUFDWCxjQUFNLFNBQVMsSUFBSSxtQkFBbUI7QUFDdEMsZUFBTyxPQUFPO0FBQ2QsZUFBTyxVQUFVLGVBQWUsTUFBTSxJQUFJLE1BQU07QUFFaEQsWUFBSSxVQUFVLGVBQWUsS0FBSyxJQUFJLE1BQU07QUFDNUMsWUFBSSxVQUFVLHdCQUF3QixLQUFLLElBQUksU0FBUyxJQUFJO0FBRTVELFlBQUksS0FBSyxlQUFlLE1BQVEsSUFBSSxNQUFNO0FBQzFDLFlBQUksS0FBSyw2QkFBNkIsTUFBTSxJQUFJLFNBQVMsSUFBSTtBQUM3RCxZQUFJLEtBQUssNkJBQTZCLE1BQVEsSUFBSSxTQUFTLElBQUk7QUFFL0QsWUFBSSxRQUFRLE1BQU07QUFDbEIsZUFBTyxRQUFRLEdBQUc7QUFDbEIsWUFBSSxRQUFRLElBQUk7QUFDaEIsWUFBSSxNQUFNLElBQUksTUFBTTtBQUNwQixZQUFJLEtBQUssSUFBSSxTQUFTLElBQUk7QUFBQSxNQUM1QixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRU8scUJBQTJCO0FBQ2hDLFlBQU0sTUFBTSxLQUFLLFVBQVU7QUFDM0IsVUFBSSxDQUFDLElBQUs7QUFDVixZQUFNLEVBQUUsS0FBSyxLQUFLLElBQUk7QUFDdEIsWUFBTSxJQUFJLElBQUk7QUFFZCxZQUFNLFVBQVUsQ0FBQyxLQUFPLFFBQVEsUUFBUSxRQUFRLE1BQU07QUFDdEQsY0FBUSxRQUFRLENBQUMsTUFBTSxNQUFNO0FBQzNCLGNBQU0sTUFBTSxJQUFJLGlCQUFpQjtBQUNqQyxjQUFNLE1BQU0sSUFBSSxXQUFXO0FBQzNCLFlBQUksT0FBTztBQUNYLGNBQU0sUUFBUSxJQUFJLElBQUk7QUFDdEIsWUFBSSxVQUFVLGVBQWUsTUFBTSxLQUFLO0FBQ3hDLFlBQUksS0FBSyxlQUFlLE1BQVEsS0FBSztBQUNyQyxZQUFJLEtBQUssNkJBQTZCLE1BQU0sUUFBUSxJQUFJO0FBQ3hELFlBQUksS0FBSyw2QkFBNkIsTUFBUSxRQUFRLElBQUk7QUFDMUQsWUFBSSxRQUFRLEdBQUc7QUFDZixZQUFJLFFBQVEsSUFBSTtBQUNoQixZQUFJLE1BQU0sS0FBSztBQUNmLFlBQUksS0FBSyxRQUFRLElBQUk7QUFBQSxNQUN2QixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRU8sY0FBb0I7QUFDekIsWUFBTSxNQUFNLEtBQUssVUFBVTtBQUMzQixVQUFJLENBQUMsSUFBSztBQUNWLFlBQU0sRUFBRSxLQUFLLEtBQUssSUFBSTtBQUN0QixZQUFNLElBQUksSUFBSTtBQUVkLFlBQU0sTUFBTSxJQUFJLGlCQUFpQjtBQUNqQyxZQUFNLE1BQU0sSUFBSSxXQUFXO0FBQzNCLFVBQUksT0FBTztBQUNYLFVBQUksVUFBVSxlQUFlLEtBQUssQ0FBQztBQUNuQyxVQUFJLFVBQVUsNkJBQTZCLEtBQUssSUFBSSxJQUFJO0FBQ3hELFVBQUksS0FBSyxlQUFlLE1BQVEsQ0FBQztBQUNqQyxVQUFJLEtBQUssNkJBQTZCLE1BQU0sSUFBSSxJQUFLO0FBQ3JELFVBQUksS0FBSyw2QkFBNkIsTUFBUSxJQUFJLElBQUk7QUFDdEQsVUFBSSxRQUFRLEdBQUc7QUFDZixVQUFJLFFBQVEsSUFBSTtBQUNoQixVQUFJLE1BQU0sQ0FBQztBQUNYLFVBQUksS0FBSyxJQUFJLEtBQUs7QUFBQSxJQUNwQjtBQUFBLEVBQ0Y7OztBQy9OQSxzQkFBbUI7QUFZWixNQUFNLGtCQUFOLGNBQThCLGNBQUFDLFFBQU8sTUFBTTtBQUFBLElBQ3hDO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFQSxRQUF3QixDQUFDO0FBQUEsSUFDekIsVUFBVTtBQUFBLElBQ1YsVUFBVTtBQUFBLElBQ1YsYUFBYTtBQUFBLElBQ2IsVUFBVTtBQUFBLElBRWxCLGNBQWM7QUFDWixZQUFNLEVBQUUsS0FBSyxrQkFBa0IsQ0FBQztBQUFBLElBQ2xDO0FBQUEsSUFFTyxXQUFXLFFBQTZCO0FBQzdDLFdBQUssZ0JBQWdCO0FBQUEsSUFDdkI7QUFBQSxJQUVPLFVBQWdCO0FBQ3JCLFdBQUssS0FBSyxNQUFNLGlCQUFpQixzQ0FBc0M7QUFDdkUsV0FBSyxLQUFLLE1BQU0sa0JBQWtCLG1DQUFtQztBQUNyRSxXQUFLLEtBQUssTUFBTSxzQkFBc0IsdUNBQXVDO0FBQzdFLFdBQUssS0FBSyxNQUFNLHFCQUFxQixzQ0FBc0M7QUFDM0UsV0FBSyxLQUFLLE1BQU0sdUJBQXVCLHdDQUF3QztBQUMvRSxXQUFLLEtBQUssTUFBTSxxQkFBcUIsc0NBQXNDO0FBQUEsSUFDN0U7QUFBQSxJQUVPLFNBQWU7QUFDcEIsV0FBSyxVQUFVO0FBQ2YsV0FBSyxRQUFRLENBQUM7QUFDZCxlQUFTLElBQUksR0FBRyxJQUFJLElBQUksS0FBSztBQUMzQixhQUFLLE1BQU0sS0FBSztBQUFBLFVBQ2QsR0FBRyxLQUFLLE9BQU87QUFBQSxVQUNmLEdBQUcsS0FBSyxPQUFPO0FBQUEsVUFDZixHQUFHLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUN6QixPQUFPLE9BQU8sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUM5QixPQUFPLEtBQUssT0FBTyxJQUFJLEtBQUssS0FBSztBQUFBLFVBQ2pDLE9BQU8sTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUFBLFFBQy9CLENBQUM7QUFBQSxNQUNIO0FBRUEsV0FBSyxVQUFVLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxlQUFlLEVBQUUsVUFBVSxHQUFHO0FBQ2xFLFdBQUssZUFBZSxLQUFLLElBQUksU0FBUztBQUN0QyxXQUFLLFdBQVcsS0FBSyxJQUFJLFNBQVM7QUFFbEMsWUFBTSxNQUFNLEtBQUssY0FBYyxpQkFBaUI7QUFDaEQsV0FBSyxhQUFhLEtBQUssSUFBSSxNQUFNLEtBQUssU0FBUyxLQUFLLFNBQVMsSUFBSSxXQUFXLEVBQUUsVUFBVSxHQUFHO0FBQzNGLFdBQUssVUFBVSxLQUFLLElBQUksU0FBUztBQUNqQyxXQUFLLGVBQWUsS0FBSyxJQUFJLE1BQU0sS0FBSyxVQUFVLEtBQUssS0FBSyxTQUFTLElBQUksYUFBYSxFQUFFLFVBQVUsR0FBRztBQUNyRyxXQUFLLFlBQVksS0FBSyxJQUFJLFNBQVM7QUFFbkMsV0FBSyxjQUFjLEtBQUssSUFDckIsS0FBSyxHQUFHLEdBQUcsa0JBQWU7QUFBQSxRQUN6QixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsUUFDUCxpQkFBaUI7QUFBQSxRQUNqQixTQUFTLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLE1BQ3hCLENBQUMsRUFDQSxVQUFVLEdBQUc7QUFFaEIsV0FBSyxZQUFZLEtBQUssSUFDbkIsS0FBSyxHQUFHLEdBQUcsSUFBSSxTQUFTLFlBQVksR0FBRztBQUFBLFFBQ3RDLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxRQUNQLGlCQUFpQjtBQUFBLFFBQ2pCLFNBQVMsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsTUFDeEIsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUVoQixXQUFLLGNBQWMsR0FBRyxpQkFBaUIsS0FBSyxpQkFBaUIsSUFBSTtBQUVqRSxXQUFLLGFBQWEsS0FBSyxNQUFNLE9BQU8sS0FBSyxNQUFNLE1BQU07QUFDckQsV0FBSyxNQUFNLEdBQUcsVUFBVSxLQUFLLGNBQWMsSUFBSTtBQUUvQyxXQUFLLE9BQU8sS0FBSyxZQUFZLE1BQU07QUFDakMsYUFBSyxNQUFNLElBQUksVUFBVSxLQUFLLGNBQWMsSUFBSTtBQUNoRCxhQUFLLGNBQWMsSUFBSSxpQkFBaUIsS0FBSyxpQkFBaUIsSUFBSTtBQUFBLE1BQ3BFLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxrQkFBd0I7QUFDOUIsVUFBSSxDQUFDLEtBQUssY0FBYyxDQUFDLEtBQUssYUFBYztBQUM1QyxZQUFNLE1BQU0sS0FBSyxjQUFjLGlCQUFpQjtBQUNoRCxXQUFLLFdBQVcsV0FBVyxJQUFJLFdBQVc7QUFDMUMsV0FBSyxhQUFhLFdBQVcsSUFBSSxhQUFhO0FBQzlDLFdBQUssVUFBVSxRQUFRLElBQUksU0FBUyxZQUFZLENBQUM7QUFBQSxJQUNuRDtBQUFBLElBRVEsYUFBYSxVQUFxQztBQUN4RCxXQUFLLGFBQWEsU0FBUyxPQUFPLFNBQVMsTUFBTTtBQUFBLElBQ25EO0FBQUEsSUFFUSxhQUFhLE9BQWUsUUFBc0I7QUFDeEQsWUFBTSxJQUFJLEtBQUssSUFBSSxLQUFLLEtBQUs7QUFDN0IsWUFBTSxJQUFJLEtBQUssSUFBSSxLQUFLLE1BQU07QUFHOUIsV0FBSyxRQUFRLFlBQVksSUFBSSxLQUFLLElBQUksR0FBRztBQUN6QyxZQUFNLFVBQVUsS0FBSyxJQUFJLElBQUksTUFBTSxJQUFJLElBQUk7QUFDM0MsV0FBSyxRQUFRLFNBQVMsT0FBTztBQUU3QixZQUFNLGFBQWEsSUFBSSxJQUFJLFFBQVEsS0FBSztBQUN4QyxVQUFJLFlBQVk7QUFFZCxhQUFLLFVBQVUsSUFBSTtBQUNuQixhQUFLLFVBQVUsS0FBSyxJQUFJLEtBQUssSUFBSSxJQUFJO0FBQ3JDLGFBQUssYUFBYSxLQUFLLElBQUksSUFBSSxNQUFNLElBQUksSUFBSTtBQUFBLE1BQy9DLE9BQU87QUFFTCxjQUFNLFdBQVcsS0FBSyxJQUFJLEtBQUssS0FBSyxJQUFJLEtBQUssSUFBSSxJQUFJLENBQUMsSUFBSTtBQUMxRCxjQUFNLFNBQVMsS0FBSyxJQUFJLEtBQUssSUFBSSxRQUFRO0FBQ3pDLGFBQUssVUFBVSxTQUFTO0FBQ3hCLGFBQUssVUFBVSxJQUFJO0FBQ25CLGFBQUssYUFBYSxLQUFLLElBQUksU0FBUyxPQUFPLElBQUksTUFBTSxJQUFJO0FBQUEsTUFDM0Q7QUFFQSxXQUFLLFdBQVcsWUFBWSxLQUFLLFNBQVMsS0FBSyxPQUFPO0FBQ3RELFlBQU0sa0JBQWtCLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxLQUFLLEtBQUssYUFBYSxJQUFJLENBQUM7QUFDMUUsV0FBSyxXQUFXLFNBQVMsa0JBQWtCLEdBQUc7QUFFOUMsWUFBTSxvQkFBb0IsS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJLElBQUksS0FBSyxhQUFhLElBQUksQ0FBQztBQUMzRSxXQUFLLGFBQWEsU0FBUyxvQkFBb0IsR0FBRztBQUVsRCxXQUFLLFVBQVUsWUFBWSxLQUFLLFNBQVMsS0FBSyxVQUFVLGtCQUFrQixPQUFPLEVBQUU7QUFBQSxJQUNyRjtBQUFBLElBRVEsV0FBVyxjQUE4QjtBQUUvQyxZQUFNLEtBQUssZUFBZSxLQUFPO0FBQ2pDLGFBQU8sS0FBSyxjQUFjLE9BQU8sSUFBSTtBQUFBLElBQ3ZDO0FBQUEsSUFFTyxPQUFPLE9BQWUsT0FBcUI7QUFDaEQsWUFBTSxLQUFLLEtBQUssSUFBSSxRQUFRLEtBQU0sSUFBSTtBQUN0QyxXQUFLLFdBQVc7QUFDaEIsV0FBSyxjQUFjLEtBQUssRUFBRTtBQUUxQixZQUFNLEtBQUssS0FBSyxjQUFjO0FBQzlCLFlBQU0sTUFBTSxLQUFLLGNBQWMsaUJBQWlCO0FBQ2hELFlBQU0sVUFBVSxLQUFLLGNBQWMsb0JBQW9CO0FBR3ZELFdBQUssYUFBYSxNQUFNO0FBQ3hCLFlBQU0sSUFBSSxLQUFLLE1BQU07QUFDckIsWUFBTSxJQUFJLEtBQUssTUFBTTtBQUNyQixpQkFBVyxLQUFLLEtBQUssT0FBTztBQUMxQixjQUFNLElBQUksRUFBRSxTQUFTLE9BQU8sT0FBTyxLQUFLLElBQUksS0FBSyxVQUFVLEVBQUUsUUFBUSxFQUFFLEtBQUs7QUFDNUUsYUFBSyxhQUFhLFVBQVUsVUFBVSxDQUFDO0FBQ3ZDLGFBQUssYUFBYSxXQUFXLEVBQUUsSUFBSSxHQUFHLEVBQUUsSUFBSSxHQUFHLEVBQUUsQ0FBQztBQUFBLE1BQ3BEO0FBR0EsV0FBSyxTQUFTLE1BQU07QUFDcEIsWUFBTSxTQUFTLEtBQUssV0FBVyxnQkFBZ0IsTUFBTTtBQUNyRCxZQUFNLFFBQVEsSUFBSSxPQUFPLEtBQUssSUFBSSxLQUFLLFVBQVUsR0FBRztBQUNwRCxXQUFLLFdBQVcsWUFBWSxLQUFLLFVBQVUsSUFBSTtBQUcvQyxXQUFLLFNBQVMsVUFBVSxJQUFJLGNBQWMsSUFBSTtBQUM5QyxXQUFLLFNBQVMsV0FBVyxLQUFLLFNBQVMsS0FBSyxTQUFTLFFBQVEsTUFBTSxLQUFLO0FBQ3hFLFdBQUssU0FBUyxVQUFVLElBQUksY0FBYyxJQUFJO0FBQzlDLFdBQUssU0FBUyxXQUFXLEtBQUssU0FBUyxLQUFLLFNBQVMsUUFBUSxPQUFPLEtBQUs7QUFHekUsWUFBTSxXQUFXLEtBQUssV0FBVyxJQUFJLFlBQVk7QUFDakQsV0FBSyxTQUFTLFVBQVUsT0FBVSxHQUFHLGVBQWUsUUFBUSxJQUFJO0FBQ2hFLFdBQUssU0FBUyxXQUFXLEtBQUssU0FBUyxLQUFLLFNBQVMsUUFBUTtBQUU3RCxZQUFNLFlBQVk7QUFDbEIsWUFBTSxjQUFjLEdBQUcsZUFBZSxRQUFXO0FBQ2pELFdBQUssU0FBUyxVQUFVLEdBQUcsZUFBZSxNQUFNLEtBQUssYUFBYSxHQUFHLGVBQWUsT0FBTyxJQUFJO0FBQy9GLGVBQVMsSUFBSSxHQUFHLElBQUksV0FBVyxLQUFLO0FBQ2xDLGNBQU0sS0FBTSxJQUFJLFlBQWEsS0FBSyxLQUFLLElBQUksS0FBSyxVQUFVO0FBQzFELGNBQU0sS0FBSyxLQUFNLEtBQUssS0FBSyxJQUFJLFlBQWE7QUFDNUMsYUFBSyxTQUFTLFVBQVU7QUFDeEIsYUFBSyxTQUFTLElBQUksS0FBSyxTQUFTLEtBQUssU0FBUyxVQUFVLElBQUksSUFBSSxLQUFLO0FBQ3JFLGFBQUssU0FBUyxXQUFXO0FBQUEsTUFDM0I7QUFDQSxXQUFLLFlBQVksWUFBWSxLQUFLLFNBQVMsS0FBSyxVQUFVLFdBQVcsRUFBRTtBQUd2RSxZQUFNLGdCQUFnQixLQUFLLFdBQVcsUUFBUSxLQUFLO0FBQ25ELFdBQUssU0FBUyxVQUFVLEdBQUcsVUFBVSxJQUFJO0FBQ3pDLFdBQUssU0FBUyxhQUFhLEtBQUssU0FBUyxLQUFLLFNBQVMsYUFBYTtBQUdwRSxZQUFNLFVBQVUsS0FBSyxXQUFXLEdBQUcsV0FBVztBQUM5QyxXQUFLLFNBQVMsVUFBVSxLQUFLLFVBQVUsSUFBSTtBQUMzQyxXQUFLLFNBQVMsYUFBYSxLQUFLLFNBQVMsS0FBSyxTQUFTLE9BQU87QUFHOUQsWUFBTSxLQUFLLEtBQUssVUFBVSxLQUFLLElBQUksR0FBRyxXQUFXLElBQUk7QUFDckQsWUFBTSxLQUFLLEtBQUssVUFBVSxLQUFLLElBQUksR0FBRyxXQUFXLElBQUk7QUFDckQsV0FBSyxhQUFhLFlBQVksSUFBSSxFQUFFO0FBQ3BDLFdBQUssYUFBYSxZQUFZLEdBQUcsY0FBYyxLQUFLLEtBQUssR0FBRztBQUc1RCxXQUFLLFFBQVEsTUFBTTtBQUNuQixVQUFJLEdBQUcsZ0JBQWdCLE1BQU07QUFDM0IsY0FBTSxZQUFZLEdBQUc7QUFDckIsY0FBTSxZQUFZLEdBQUcsUUFBUTtBQUM3QixjQUFNLGVBQWUsWUFBWSxXQUFXO0FBQzVDLGNBQU0saUJBQWlCLFlBQVksV0FBVztBQUU5QyxjQUFNLEtBQUssS0FBSyxLQUFLO0FBQ3JCLGNBQU0sS0FBSyxLQUFLLEtBQUs7QUFDckIsY0FBTSxPQUFPLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxJQUFJLEVBQUUsQ0FBQztBQUMzQyxjQUFNLEtBQUssS0FBSztBQUNoQixjQUFNLEtBQUssS0FBSztBQUNoQixjQUFNLEtBQUssQ0FBQztBQUNaLGNBQU0sS0FBSztBQUdYLGNBQU0sS0FBSyxLQUFLLFVBQVUsTUFBTSxRQUFRO0FBQ3hDLGNBQU0sS0FBSyxLQUFLLFVBQVUsTUFBTSxRQUFRO0FBR3hDLGNBQU0sVUFBVTtBQUFBLFVBQ2QsRUFBRSxLQUFLLElBQUksTUFBTSxHQUFLLE9BQU8sS0FBSyxPQUFPLE9BQU8sV0FBVyxPQUFPLGVBQWU7QUFBQSxVQUNqRixFQUFFLEtBQUssS0FBSyxNQUFNLEtBQUssT0FBTyxHQUFLLE9BQU8sT0FBTyxXQUFXLE9BQU8sYUFBYTtBQUFBLFVBQ2hGLEVBQUUsS0FBSyxHQUFHLE1BQU0sR0FBSyxPQUFPLEdBQUssT0FBTyxPQUFPLFdBQVcsT0FBTyxTQUFTO0FBQUEsUUFDNUU7QUFFQSxjQUFNLFdBQVc7QUFDakIsbUJBQVcsVUFBVSxTQUFTO0FBQzVCLGVBQUssUUFBUSxVQUFVLE9BQU8sT0FBTyxPQUFPLE9BQU8sT0FBTyxLQUFLO0FBQy9ELGVBQUssUUFBUSxVQUFVO0FBQ3ZCLG1CQUFTLElBQUksR0FBRyxLQUFLLFVBQVUsS0FBSztBQUNsQyxrQkFBTSxJQUFJLElBQUk7QUFDZCxrQkFBTSxPQUFPLEtBQUssSUFBSSxJQUFJLEtBQUssRUFBRTtBQUNqQyxrQkFBTSxPQUFPLEtBQUssSUFBSSxJQUFJLEtBQUssS0FBSyxPQUFPLE9BQU8sS0FBSyxXQUFXLFlBQVksS0FBSyxJQUFJO0FBQ3ZGLGtCQUFNLFNBQVMsWUFBYSxLQUFLLElBQUksSUFBSSxLQUFLLEtBQUssVUFBVSxFQUFFLElBQUksSUFBSztBQUN4RSxrQkFBTSxTQUFTLFFBQVEsT0FBTyxPQUFPLE9BQU8sT0FBTyxRQUFRO0FBQzNELGtCQUFNLElBQUksTUFBTSxLQUFLLE1BQU0sSUFBSSxLQUFLO0FBQ3BDLGtCQUFNLElBQUksTUFBTSxLQUFLLE1BQU0sSUFBSSxLQUFLO0FBQ3BDLGdCQUFJLE1BQU0sRUFBRyxNQUFLLFFBQVEsT0FBTyxHQUFHLENBQUM7QUFBQSxnQkFDaEMsTUFBSyxRQUFRLE9BQU8sR0FBRyxDQUFDO0FBQUEsVUFDL0I7QUFDQSxlQUFLLFFBQVEsV0FBVztBQUFBLFFBQzFCO0FBR0EsaUJBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGdCQUFNLEtBQU0sS0FBSyxVQUFVLE9BQU8sSUFBSSxPQUFPO0FBQzdDLGdCQUFNLE9BQU8sS0FBSyxJQUFJLElBQUksS0FBSyxFQUFFO0FBQ2pDLGdCQUFNLFNBQVMsT0FBTyxJQUFJLEtBQUssSUFBSSxJQUFJLEtBQUssS0FBSyxJQUFJLEtBQUssVUFBVSxHQUFHO0FBQ3ZFLGdCQUFNLEtBQUssTUFBTSxLQUFLLE1BQU0sSUFBSSxLQUFLO0FBQ3JDLGdCQUFNLEtBQUssTUFBTSxLQUFLLE1BQU0sSUFBSSxLQUFLO0FBQ3JDLGVBQUssUUFBUSxVQUFVLGNBQWMsTUFBTSxTQUFTO0FBQ3BELGVBQUssUUFBUSxXQUFXLElBQUksSUFBSSxNQUFNLEdBQUcsa0JBQWtCLENBQUM7QUFBQSxRQUM5RDtBQUdBLGNBQU0sYUFBYSxLQUFLLFlBQVksS0FBSyxHQUFHLGtCQUFrQjtBQUM5RCxhQUFLLFFBQVEsVUFBVSxnQkFBZ0IsT0FBTyxTQUFTO0FBQ3ZELGFBQUssUUFBUSxXQUFXLElBQUksSUFBSSxhQUFhLElBQUk7QUFDakQsYUFBSyxRQUFRLFVBQVUsY0FBYyxPQUFPLFNBQVM7QUFDckQsYUFBSyxRQUFRLFdBQVcsSUFBSSxJQUFJLGFBQWEsR0FBRztBQUNoRCxhQUFLLFFBQVEsVUFBVSxVQUFVLE1BQU0sU0FBUztBQUNoRCxhQUFLLFFBQVEsV0FBVyxJQUFJLElBQUksYUFBYSxJQUFJO0FBQUEsTUFDbkQ7QUFHQSxXQUFLLFVBQVUsTUFBTTtBQUNyQixZQUFNLFdBQVcsS0FBSyxhQUFhLGdCQUFnQixNQUFNO0FBQ3pELFlBQU0saUJBQWlCLEtBQUssSUFBSSxHQUFHLEdBQUcsaUJBQWlCLEdBQUc7QUFFMUQsVUFBSSxpQkFBaUIsS0FBSztBQUV4QixjQUFNLFVBQVUsV0FBVyxPQUFPLGlCQUFpQjtBQUNuRCxhQUFLLFVBQVUsVUFBVSxHQUFHLE9BQVUsT0FBTyxpQkFBaUIsSUFBSTtBQUNsRSxhQUFLLFVBQVUsYUFBYSxJQUFJLElBQUksT0FBTztBQUMzQyxhQUFLLFVBQVUsVUFBVSxLQUFLLFVBQVUsT0FBTyxpQkFBaUIsSUFBSTtBQUNwRSxhQUFLLFVBQVUsYUFBYSxJQUFJLElBQUksVUFBVSxJQUFJO0FBQUEsTUFDcEQ7QUFFQSxVQUFJLEdBQUcsWUFBWTtBQUVqQixjQUFNLFVBQVUsV0FBVyxPQUFPLEdBQUcsa0JBQWtCO0FBQ3ZELGNBQU0sUUFBUSxHQUFHLFFBQVEsU0FBUyxXQUFXO0FBQzdDLGFBQUssVUFBVSxVQUFVLEtBQUssT0FBTyxPQUFPLEdBQUcsa0JBQWtCLElBQUk7QUFDckUsYUFBSyxVQUFVLGFBQWEsSUFBSSxJQUFJLE9BQU87QUFHM0MsWUFBSSxHQUFHLGtCQUFrQixLQUFLO0FBQzVCLGdCQUFNLFFBQVEsV0FBVyxPQUFPLElBQUksR0FBRyxtQkFBbUI7QUFDMUQsZUFBSyxVQUFVLFVBQVUsR0FBRyxVQUFVLEdBQUcsa0JBQWtCLElBQUk7QUFDL0QsZUFBSyxVQUFVLGFBQWEsSUFBSSxJQUFJLEtBQUs7QUFBQSxRQUMzQztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDMVRBLHFCQUF5QjtBQUd6QixNQUFPLHdCQUFRLGFBQUFDOzs7QUNEUixNQUFNLFdBQTRDO0FBQUEsSUFDdkQsYUFBYTtBQUFBLE1BQ1gsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsS0FBSztBQUFBLE1BQ0wsaUJBQ0U7QUFBQSxNQUNGLHFCQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0Esb0JBQW9CO0FBQUEsTUFDbEIsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsS0FBSztBQUFBLE1BQ0wsaUJBQ0U7QUFBQSxNQUNGLHFCQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0Esa0JBQWtCO0FBQUEsTUFDaEIsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsS0FBSztBQUFBLE1BQ0wsaUJBQ0U7QUFBQSxNQUNGLHFCQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0EsY0FBYztBQUFBLE1BQ1osSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsS0FBSztBQUFBLE1BQ0wsaUJBQ0U7QUFBQSxNQUNGLHFCQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0Esa0JBQWtCO0FBQUEsTUFDaEIsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsS0FBSztBQUFBLE1BQ0wsaUJBQ0U7QUFBQSxNQUNGLHFCQUNFO0FBQUEsSUFDSjtBQUFBLEVBQ0Y7QUFFTyxNQUFNLG9CQUF1QztBQUFBLElBQ2xEO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixZQUFZO0FBQUEsTUFDWixhQUFhO0FBQUEsTUFDYixlQUFlO0FBQUEsTUFDZixjQUFjO0FBQUEsTUFDZCxnQkFBZ0I7QUFBQSxNQUNoQixjQUFjO0FBQUEsTUFDZCxhQUFhO0FBQUEsTUFDYixnQkFBZ0I7QUFBQSxNQUNoQixrQkFBa0I7QUFBQSxNQUNsQixjQUFjO0FBQUEsTUFDZCxpQkFBaUI7QUFBQSxNQUNqQixZQUFZO0FBQUEsTUFDWixlQUFlO0FBQUEsTUFDZixZQUFZO0FBQUEsTUFDWixhQUFhO0FBQUEsTUFDYixXQUFXO0FBQUEsTUFDWCxnQkFBZ0I7QUFBQSxNQUNoQixjQUFjO0FBQUEsTUFDZCxvQkFBb0I7QUFBQSxNQUNwQixvQkFBb0I7QUFBQSxNQUNwQixrQkFBa0I7QUFBQSxNQUNsQixvQkFBb0I7QUFBQSxNQUNwQixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixrQkFBa0I7QUFBQSxNQUNsQixrQkFBa0I7QUFBQSxJQUNwQjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLGVBQWU7QUFBQSxNQUNmLGNBQWM7QUFBQSxNQUNkLGdCQUFnQjtBQUFBLE1BQ2hCLGNBQWM7QUFBQSxNQUNkLGFBQWE7QUFBQSxNQUNiLGdCQUFnQjtBQUFBLE1BQ2hCLGtCQUFrQjtBQUFBLE1BQ2xCLGNBQWM7QUFBQSxNQUNkLGlCQUFpQjtBQUFBLE1BQ2pCLFlBQVk7QUFBQSxNQUNaLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLFdBQVc7QUFBQSxNQUNYLGdCQUFnQjtBQUFBLE1BQ2hCLGNBQWM7QUFBQSxNQUNkLG9CQUFvQjtBQUFBLE1BQ3BCLG9CQUFvQjtBQUFBLE1BQ3BCLGtCQUFrQjtBQUFBLE1BQ2xCLG9CQUFvQjtBQUFBLE1BQ3BCLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLGtCQUFrQjtBQUFBLE1BQ2xCLGtCQUFrQjtBQUFBLElBQ3BCO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osYUFBYTtBQUFBLE1BQ2IsZUFBZTtBQUFBLE1BQ2YsY0FBYztBQUFBLE1BQ2QsZ0JBQWdCO0FBQUEsTUFDaEIsY0FBYztBQUFBLE1BQ2QsYUFBYTtBQUFBLE1BQ2IsZ0JBQWdCO0FBQUEsTUFDaEIsa0JBQWtCO0FBQUEsTUFDbEIsY0FBYztBQUFBLE1BQ2QsaUJBQWlCO0FBQUEsTUFDakIsWUFBWTtBQUFBLE1BQ1osZUFBZTtBQUFBLE1BQ2YsWUFBWTtBQUFBLE1BQ1osYUFBYTtBQUFBLE1BQ2IsV0FBVztBQUFBLE1BQ1gsZ0JBQWdCO0FBQUEsTUFDaEIsY0FBYztBQUFBLE1BQ2Qsb0JBQW9CO0FBQUEsTUFDcEIsb0JBQW9CO0FBQUEsTUFDcEIsa0JBQWtCO0FBQUEsTUFDbEIsb0JBQW9CO0FBQUEsTUFDcEIsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1Ysa0JBQWtCO0FBQUEsTUFDbEIsa0JBQWtCO0FBQUEsSUFDcEI7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixZQUFZO0FBQUEsTUFDWixhQUFhO0FBQUEsTUFDYixlQUFlO0FBQUEsTUFDZixjQUFjO0FBQUEsTUFDZCxnQkFBZ0I7QUFBQSxNQUNoQixjQUFjO0FBQUEsTUFDZCxhQUFhO0FBQUEsTUFDYixnQkFBZ0I7QUFBQSxNQUNoQixrQkFBa0I7QUFBQSxNQUNsQixjQUFjO0FBQUEsTUFDZCxpQkFBaUI7QUFBQSxNQUNqQixZQUFZO0FBQUEsTUFDWixlQUFlO0FBQUEsTUFDZixZQUFZO0FBQUEsTUFDWixhQUFhO0FBQUEsTUFDYixXQUFXO0FBQUEsTUFDWCxnQkFBZ0I7QUFBQSxNQUNoQixjQUFjO0FBQUEsTUFDZCxvQkFBb0I7QUFBQSxNQUNwQixvQkFBb0I7QUFBQSxNQUNwQixrQkFBa0I7QUFBQSxNQUNsQixvQkFBb0I7QUFBQSxNQUNwQixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixrQkFBa0I7QUFBQSxNQUNsQixrQkFBa0I7QUFBQSxJQUNwQjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLGVBQWU7QUFBQSxNQUNmLGNBQWM7QUFBQSxNQUNkLGdCQUFnQjtBQUFBLE1BQ2hCLGNBQWM7QUFBQSxNQUNkLGFBQWE7QUFBQSxNQUNiLGdCQUFnQjtBQUFBLE1BQ2hCLGtCQUFrQjtBQUFBLE1BQ2xCLGNBQWM7QUFBQSxNQUNkLGlCQUFpQjtBQUFBLE1BQ2pCLFlBQVk7QUFBQSxNQUNaLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLFdBQVc7QUFBQSxNQUNYLGdCQUFnQjtBQUFBLE1BQ2hCLGNBQWM7QUFBQSxNQUNkLG9CQUFvQjtBQUFBLE1BQ3BCLG9CQUFvQjtBQUFBLE1BQ3BCLGtCQUFrQjtBQUFBLE1BQ2xCLG9CQUFvQjtBQUFBLE1BQ3BCLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLGtCQUFrQjtBQUFBLE1BQ2xCLGtCQUFrQjtBQUFBLElBQ3BCO0FBQUEsRUFDRjs7O0FDeE5BLE1BQU0sV0FBVztBQUVqQixNQUFNLGVBQXlCO0FBQUEsSUFDN0IsZUFBZTtBQUFBLElBQ2YsZUFBZTtBQUFBLElBQ2YsYUFBYSxDQUFDO0FBQUEsSUFDZCxjQUFjLENBQUM7QUFBQSxJQUNmLG1CQUFtQjtBQUFBLElBQ25CLE9BQU87QUFBQSxFQUNUO0FBYU8sTUFBTSxnQkFBTixjQUE0QixzQkFBNEI7QUFBQSxJQUN0RDtBQUFBLElBQ0EsT0FBaUIsZ0JBQWdCLFlBQVk7QUFBQSxJQUM1QyxtQkFBbUI7QUFBQSxJQUNuQixpQkFBaUI7QUFBQSxJQUNqQixpQkFBaUI7QUFBQSxJQUNqQixrQkFBa0I7QUFBQSxJQUNsQjtBQUFBLElBRVIsY0FBYztBQUNaLFlBQU07QUFDTixZQUFNLE1BQU0sa0JBQWtCLENBQUM7QUFDL0IsV0FBSyxRQUFRO0FBQUEsUUFDWCxRQUFRO0FBQUEsUUFDUixhQUFhO0FBQUEsUUFDYixhQUFhLElBQUk7QUFBQSxRQUNqQixnQkFBZ0IsSUFBSTtBQUFBLFFBQ3BCLGNBQWMsSUFBSTtBQUFBLFFBQ2xCLGFBQWE7QUFBQSxRQUNiLGNBQWM7QUFBQSxRQUNkLFlBQVk7QUFBQSxRQUNaLGVBQWU7QUFBQSxRQUNmLGFBQWE7QUFBQSxRQUNiLGNBQWM7QUFBQSxRQUNkLFlBQVk7QUFBQSxRQUNaLGFBQWE7QUFBQSxRQUNiLFdBQVc7QUFBQSxRQUNYLG1CQUFtQixLQUFLLHFCQUFxQixLQUFLLElBQUksVUFBVTtBQUFBLFFBQ2hFLGlCQUFpQjtBQUFBLFFBQ2pCLFNBQVM7QUFBQSxVQUNQLFFBQVE7QUFBQSxVQUNSLE9BQU87QUFBQSxVQUNQLFVBQVUsSUFBSTtBQUFBLFVBQ2QsV0FBVztBQUFBLFVBQ1gsYUFBYTtBQUFBLFFBQ2Y7QUFBQSxRQUNBLGNBQWM7QUFBQSxRQUNkLFFBQVE7QUFBQSxRQUNSLE9BQU87QUFBQSxRQUNQLGVBQWU7QUFBQSxRQUNmLGNBQWMsa0JBQWtCO0FBQUEsTUFDbEM7QUFBQSxJQUNGO0FBQUEsSUFFQSxNQUFhLGtCQUFpQztBQUM1QyxZQUFNLFNBQVMsTUFBTSxVQUFvQixVQUFVLFlBQVk7QUFDL0QsV0FBSyxPQUFPO0FBQUEsUUFDVixHQUFHLGdCQUFnQixZQUFZO0FBQUEsUUFDL0IsR0FBRztBQUFBLFFBQ0gsZUFBZSxPQUFPLFNBQVMsUUFBUSxhQUFhLElBQ2hELEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxrQkFBa0IsU0FBUyxHQUFHLE9BQU8sYUFBYSxDQUFDLElBQ3hFO0FBQUEsUUFDSixhQUFhLE1BQU0sUUFBUSxRQUFRLFdBQVcsSUFBSSxPQUFPLGNBQWMsQ0FBQztBQUFBLFFBQ3hFLGNBQWMsTUFBTSxRQUFRLFFBQVEsWUFBWSxJQUFJLE9BQU8sZUFBZSxDQUFDO0FBQUEsUUFDM0UsT0FBTyxPQUFPLFNBQVMsUUFBUSxLQUFLLElBQUksT0FBTyxRQUFRO0FBQUEsUUFDdkQsbUJBQW1CLFFBQVEsUUFBUSxpQkFBaUI7QUFBQSxNQUN0RDtBQUNBLFdBQUssTUFBTSxRQUFRLEtBQUssS0FBSztBQUM3QixXQUFLLE1BQU0sZ0JBQWdCLEtBQUssS0FBSyxZQUFZO0FBQ2pELFdBQUssTUFBTSxlQUFlLEtBQUssS0FBSyxvQkFBb0IsSUFBSTtBQUU1RCxXQUFLLHNCQUFzQixpQkFBaUIsT0FBTztBQUFBLFFBQ2pELENBQUMsUUFBUSxHQUFHLEtBQUs7QUFBQSxNQUNuQixJQUFJLEVBQUUsWUFBWSxLQUFNLENBQUM7QUFBQSxJQUMzQjtBQUFBLElBRU8sVUFBZ0I7QUFDckIsV0FBSyxzQkFBc0I7QUFBQSxJQUM3QjtBQUFBLElBRU8sbUJBQW9DO0FBQ3pDLGFBQU8sa0JBQWtCLEtBQUssTUFBTSxXQUFXLEtBQUssa0JBQWtCLENBQUM7QUFBQSxJQUN6RTtBQUFBLElBRU8sc0JBQXVFO0FBQzVFLFlBQU0sTUFBTSxLQUFLLGlCQUFpQjtBQUNsQyxZQUFNLE9BQU8sS0FBSyxNQUFNO0FBQ3hCLGFBQU87QUFBQSxRQUNMLE9BQU8sSUFBSTtBQUFBLFFBQ1gsUUFBUSxLQUFLLElBQUksS0FBSyxLQUFLLElBQUksS0FBSyxJQUFJLGdCQUFnQixLQUFLLFNBQVMsS0FBSyxjQUFjLEVBQUUsQ0FBQztBQUFBLFFBQzVGLE1BQU0sS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJLEtBQUssSUFBSSxjQUFjLEtBQUssU0FBUyxLQUFLLFlBQVksRUFBRSxDQUFDO0FBQUEsTUFDdkY7QUFBQSxJQUNGO0FBQUEsSUFFTyxZQUFrQjtBQUN2QixXQUFLLE1BQU0sU0FBUztBQUNwQixXQUFLLE1BQU0sU0FBUztBQUNwQixXQUFLLGFBQWEsS0FBSyxNQUFNLFdBQVc7QUFBQSxJQUMxQztBQUFBLElBRU8sYUFBYSxPQUFxQjtBQUN2QyxZQUFNLFVBQVUsS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLGtCQUFrQixTQUFTLEdBQUcsS0FBSyxDQUFDO0FBQ3pFLFlBQU0sTUFBTSxrQkFBa0IsT0FBTztBQUNyQyxXQUFLLE1BQU0sY0FBYztBQUN6QixXQUFLLE1BQU0sY0FBYyxJQUFJO0FBQzdCLFdBQUssTUFBTSxpQkFBaUIsSUFBSTtBQUNoQyxXQUFLLE1BQU0sZUFBZSxJQUFJO0FBQzlCLFdBQUssTUFBTSxlQUFlO0FBQzFCLFdBQUssTUFBTSxnQkFBZ0I7QUFDM0IsV0FBSyxNQUFNLGNBQWM7QUFDekIsV0FBSyxNQUFNLFVBQVU7QUFBQSxRQUNuQixRQUFRO0FBQUEsUUFDUixPQUFPO0FBQUEsUUFDUCxVQUFVLElBQUksZUFBZSxJQUFJLHFCQUFxQixNQUFNO0FBQUEsUUFDNUQsV0FBVztBQUFBLFFBQ1gsYUFBYTtBQUFBLE1BQ2Y7QUFDQSxXQUFLLG1CQUFtQjtBQUN4QixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLGtCQUFrQjtBQUN2QixXQUFLLE1BQU0sZUFBZSxZQUFZLEtBQUssQ0FBQyxLQUFLLEtBQUssb0JBQW9CLElBQUk7QUFFOUUsV0FBSyxpQkFBaUIsQ0FBQztBQUN2QixXQUFLLEtBQUssaUJBQWlCLEdBQUc7QUFDOUIsV0FBSyxLQUFLLGdCQUFnQixLQUFLLE9BQU8sR0FBRztBQUFBLElBQzNDO0FBQUEsSUFFTyxZQUFZLE9BQWUsUUFBZ0IsTUFBb0I7QUFDcEUsV0FBSyxNQUFNLGNBQWMsS0FBSyxJQUFJLEdBQUssS0FBSyxJQUFJLElBQU0sS0FBSyxNQUFNLFFBQVEsRUFBRSxJQUFJLEVBQUUsQ0FBQztBQUNsRixXQUFLLE1BQU0saUJBQWlCLEtBQUssSUFBSSxLQUFLLEtBQUssSUFBSSxHQUFLLEtBQUssTUFBTSxTQUFTLEVBQUUsSUFBSSxFQUFFLENBQUM7QUFDckYsV0FBSyxNQUFNLGVBQWUsS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJLEtBQUssS0FBSyxNQUFNLElBQUksQ0FBQyxDQUFDO0FBQ3RFLFdBQUssaUJBQWlCLENBQUM7QUFDdkIsV0FBSyxLQUFLLGdCQUFnQixLQUFLLE9BQU8sS0FBSyxpQkFBaUIsQ0FBQztBQUFBLElBQy9EO0FBQUEsSUFFTyxVQUFVLFFBQXVCO0FBQ3RDLFdBQUssTUFBTSxTQUFTO0FBQUEsSUFDdEI7QUFBQSxJQUVPLGVBQWUsSUFBcUI7QUFDekMsVUFBSSxDQUFDLEtBQUssS0FBSyxhQUFhLFNBQVMsRUFBRSxHQUFHO0FBQ3hDLGFBQUssS0FBSyxhQUFhLEtBQUssRUFBRTtBQUM5QixhQUFLLFVBQVUsVUFBVSxLQUFLLElBQUk7QUFDbEMsYUFBSyxLQUFLLHFCQUFxQixFQUFFO0FBQUEsTUFDbkM7QUFBQSxJQUNGO0FBQUEsSUFFTyxLQUFLLFdBQXlCO0FBQ25DLFlBQU0sS0FBSyxLQUFLLElBQUksS0FBSyxJQUFJLFdBQVcsQ0FBQyxHQUFHLEdBQUc7QUFDL0MsWUFBTSxNQUFNLEtBQUssaUJBQWlCO0FBR2xDLFVBQUksS0FBSyxNQUFNLFdBQVcsU0FBUztBQUNqQyxhQUFLLE1BQU0sY0FBYztBQUN6QixhQUFLLE1BQU0saUJBQWlCO0FBQzVCLGFBQUssTUFBTSxlQUFlO0FBQzFCLGFBQUssTUFBTSxhQUFhO0FBQ3hCLGFBQUssTUFBTSxnQkFBZ0I7QUFDM0IsYUFBSyxNQUFNLGVBQWUsS0FBSyxNQUFNLGNBQWMsS0FBSyxTQUFTLEtBQUssS0FBSztBQUMzRSxhQUFLLE1BQU0sa0JBQWtCLEtBQUssSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksS0FBSyxNQUFNLGNBQWMsQ0FBQyxDQUFDLEdBQUcsQ0FBQztBQUMxRjtBQUFBLE1BQ0Y7QUFFQSxVQUFJLEtBQUssTUFBTSxPQUFRO0FBR3ZCLFlBQU0sU0FBUyxLQUFLLHFCQUFxQixLQUFLLEtBQUssTUFBTSxXQUFXO0FBQ3BFLFdBQUssTUFBTSxvQkFBb0I7QUFDL0IsWUFBTSxlQUFnQixLQUFLLEtBQUssSUFBSyxLQUFLLElBQUksS0FBSyxTQUFTLEdBQUc7QUFDL0QsV0FBSyxNQUFNLGVBQWUsS0FBSyxNQUFNLGNBQWMsS0FBSyxpQkFBaUIsS0FBSyxLQUFLO0FBR25GLFlBQU0sYUFBYyxLQUFLLE1BQU0sY0FBYyxLQUFNLEtBQUssS0FBSztBQUM3RCxXQUFLLE1BQU0sa0JBQWtCLEtBQUssSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksVUFBVSxDQUFDLEdBQUcsQ0FBQztBQUUxRSxVQUFJLEtBQUssaUJBQWlCLEtBQUssS0FBSyxPQUFPLGFBQWEsS0FBSyxLQUFLLE9BQU8sS0FBSyxNQUFNLFlBQVk7QUFDOUYsYUFBSyxLQUFLLGtCQUFrQixLQUFLLE1BQU0sV0FBVztBQUFBLE1BQ3BEO0FBQ0EsV0FBSyxpQkFBaUI7QUFHdEIsVUFBSSxJQUFJLGdCQUFnQixLQUFLLE1BQU0sY0FBYyxDQUFDLEtBQUssaUJBQWlCO0FBQ3RFLFlBQUksS0FBSyxNQUFNLFFBQVEsUUFBUTtBQUM3QixlQUFLLE1BQU0sUUFBUSxTQUFTO0FBQzVCLGNBQUksS0FBSyxNQUFNLFFBQVEsU0FBUyxHQUFHO0FBQ2pDLGlCQUFLLE1BQU0sUUFBUSxTQUFTO0FBQzVCLGlCQUFLLE1BQU0sUUFBUSxZQUFZO0FBQy9CLGlCQUFLLE1BQU0sUUFBUSxjQUFjO0FBQ2pDLGlCQUFLLE1BQU0sUUFBUSxXQUFXLElBQUk7QUFBQSxVQUNwQztBQUFBLFFBQ0YsT0FBTztBQUNMLGVBQUssTUFBTSxRQUFRLFlBQVk7QUFDL0IsY0FBSSxLQUFLLE1BQU0sUUFBUSxZQUFZLEdBQUc7QUFDcEMsaUJBQUssTUFBTSxRQUFRLFNBQVM7QUFDNUIsaUJBQUssTUFBTSxRQUFRLFFBQVEsSUFBSTtBQUMvQixpQkFBSyxNQUFNLFFBQVEsWUFBWSxJQUFJO0FBQ25DLGlCQUFLLE1BQU0sUUFBUSxjQUFjLElBQUk7QUFDckMsaUJBQUssS0FBSyxrQkFBa0IsR0FBRztBQUMvQixpQkFBSyxlQUFlLGtCQUFrQjtBQUFBLFVBQ3hDO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFFQSxXQUFLLGlCQUFpQixFQUFFO0FBQ3hCLFdBQUssS0FBSyxnQkFBZ0IsS0FBSyxPQUFPLEdBQUc7QUFBQSxJQUMzQztBQUFBLElBRVEscUJBQXFCLEtBQXNCLFFBQXdCO0FBRXpFLGFBQU8sS0FBSyxJQUFJLE1BQU0sSUFBSSxpQkFBaUIsS0FBSyxJQUFJLFNBQVMsR0FBSyxHQUFHLENBQUM7QUFBQSxJQUN4RTtBQUFBLElBRVEsaUJBQWlCLElBQWtCO0FBQ3pDLFlBQU0sTUFBTSxLQUFLLGlCQUFpQjtBQUNsQyxZQUFNLFVBQVUsS0FBSyxvQkFBb0I7QUFFekMsWUFBTSxlQUFlLEtBQUssTUFBTSxlQUFlLElBQUk7QUFDbkQsV0FBSyxNQUFNLGVBQWU7QUFFMUIsVUFBSSxnQkFBZ0IsQ0FBQyxLQUFLLG9CQUFvQixLQUFLLE1BQU0sV0FBVyxXQUFXO0FBQzdFLGFBQUssS0FBSyxlQUFlO0FBQ3pCLGFBQUssZUFBZSxhQUFhO0FBQ2pDLFlBQUksS0FBSyxNQUFNLGlCQUFpQixHQUFHO0FBQ2pDLGVBQUssTUFBTSxlQUFlO0FBQUEsUUFDNUI7QUFBQSxNQUNGO0FBQ0EsV0FBSyxtQkFBbUI7QUFFeEIsWUFBTSxhQUFhLGdCQUFnQixLQUFLLE1BQU0sa0JBQWtCLElBQUk7QUFDcEUsV0FBSyxNQUFNLGFBQWE7QUFFeEIsVUFBSSxjQUFjLENBQUMsS0FBSyxrQkFBa0IsS0FBSyxNQUFNLFdBQVcsV0FBVztBQUN6RSxhQUFLLEtBQUssYUFBYTtBQUN2QixhQUFLLGVBQWUsb0JBQW9CO0FBQ3hDLFlBQUksS0FBSyxNQUFNLGlCQUFpQixHQUFHO0FBQ2pDLGVBQUssTUFBTSxlQUFlO0FBQUEsUUFDNUI7QUFBQSxNQUNGO0FBQ0EsV0FBSyxpQkFBaUI7QUFFdEIsWUFBTSxhQUFhLGFBQ2YsS0FBSyxJQUFJLEdBQUcsT0FBUSxLQUFLLE1BQU0saUJBQWlCLElBQU8sSUFBSSxJQUMzRCxlQUNFLE9BQ0E7QUFDTixXQUFLLE1BQU0sa0JBQWtCLGFBQWEsS0FBSyxNQUFNLGlCQUFpQixLQUFLLElBQUksR0FBRyxLQUFLLElBQUksS0FBSyxJQUFJLENBQUM7QUFHckcsWUFBTSxXQUFXLEtBQUssSUFBSSxLQUFLLE1BQU0sY0FBYyxRQUFRLEtBQUssS0FBSyxJQUFJLGlCQUFpQjtBQUMxRixZQUFNLFlBQVksS0FBSyxJQUFJLEtBQUssTUFBTSxpQkFBaUIsUUFBUSxNQUFNLEtBQUssSUFBSSxrQkFBa0I7QUFDaEcsWUFBTSxVQUFVLEtBQUssSUFBSSxLQUFLLE1BQU0sZUFBZSxRQUFRLElBQUksS0FBSyxJQUFJLGdCQUFnQjtBQUV4RixXQUFLLE1BQU0sYUFBYSxLQUFLLElBQUksR0FBRyxJQUFJLFFBQVE7QUFDaEQsV0FBSyxNQUFNLGNBQWMsS0FBSyxJQUFJLEdBQUcsSUFBSSxTQUFTO0FBQ2xELFdBQUssTUFBTSxZQUFZLEtBQUssSUFBSSxHQUFHLElBQUksT0FBTztBQUU5QyxVQUFJLENBQUMsWUFBWTtBQUNmLGFBQUssTUFBTSxjQUFjLGVBQWUsS0FBSyxNQUFNLGFBQWEsT0FBTztBQUFBLE1BQ3pFLE9BQU87QUFDTCxhQUFLLE1BQU0sY0FDVCxLQUFLLE1BQU0sYUFBYSxPQUN4QixLQUFLLE1BQU0sY0FBYyxPQUN6QixLQUFLLE1BQU0sWUFBWTtBQUFBLE1BQzNCO0FBR0EsVUFBSSxLQUFLLEtBQUssQ0FBQyxLQUFLLG1CQUFtQixLQUFLLE1BQU0sV0FBVyxXQUFXO0FBQ3RFLFlBQUksY0FBYyxLQUFLLE1BQU0sZUFBZSxNQUFNO0FBQ2hELGdCQUFNLE9BQU8sTUFBTSxLQUFLLE1BQU0sY0FBYyxRQUFRO0FBQ3BELGVBQUssTUFBTSxlQUFlLEtBQUssSUFBSSxLQUFLLEtBQUssTUFBTSxlQUFlLEtBQUssSUFBSTtBQUMzRSxjQUFJLEtBQUssTUFBTSxnQkFBZ0IsTUFBTSxDQUFDLEtBQUssS0FBSyxhQUFhLFNBQVMsY0FBYyxHQUFHO0FBQ3JGLGlCQUFLLGVBQWUsY0FBYztBQUFBLFVBQ3BDO0FBQUEsUUFDRixPQUFPO0FBQ0wsZ0JBQU0sUUFBUSxLQUFLLE1BQU0sUUFBUSxTQUFTLEtBQUs7QUFDL0MsZUFBSyxNQUFNLGVBQWUsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLGVBQWUsS0FBSyxLQUFLO0FBQUEsUUFDNUU7QUFFQSxZQUFJLEtBQUssTUFBTSxnQkFBZ0IsS0FBSztBQUNsQyxlQUFLLHFCQUFxQixHQUFHO0FBQUEsUUFDL0I7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEscUJBQXFCLEtBQTRCO0FBQ3ZELFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssTUFBTSxRQUFRLFNBQVM7QUFDNUIsV0FBSyxNQUFNLGVBQWU7QUFFMUIsVUFBSSxDQUFDLEtBQUssS0FBSyxZQUFZLFNBQVMsSUFBSSxFQUFFLEdBQUc7QUFDM0MsYUFBSyxLQUFLLFlBQVksS0FBSyxJQUFJLEVBQUU7QUFDakMsYUFBSyxLQUFLLFNBQVMsTUFBTSxJQUFJLFFBQVE7QUFBQSxNQUN2QztBQUNBLFVBQUksSUFBSSxVQUFVLEdBQUc7QUFDbkIsYUFBSyxLQUFLLG9CQUFvQjtBQUFBLE1BQ2hDO0FBQ0EsVUFBSSxJQUFJLFFBQVEsSUFBSSxrQkFBa0IsVUFBVSxLQUFLLEtBQUssZ0JBQWdCLElBQUksUUFBUSxHQUFHO0FBQ3ZGLGFBQUssS0FBSyxnQkFBZ0IsSUFBSSxRQUFRO0FBQUEsTUFDeEM7QUFFQSxXQUFLLE1BQU0sUUFBUSxLQUFLLEtBQUs7QUFDN0IsV0FBSyxNQUFNLGdCQUFnQixLQUFLLEtBQUssWUFBWTtBQUNqRCxXQUFLLFVBQVUsVUFBVSxLQUFLLElBQUk7QUFFbEMsWUFBTSxjQUFjLEtBQUssS0FBSyxZQUFZLFVBQVUsa0JBQWtCO0FBQ3RFLFdBQUssS0FBSyxrQkFBa0IsS0FBSyxXQUFXO0FBQUEsSUFDOUM7QUFBQSxFQUNGOzs7QUMvVE8sTUFBTSxnQkFBTixNQUFvQjtBQUFBLElBQ2pCO0FBQUEsSUFDQTtBQUFBO0FBQUEsSUFHQSxlQUFlLFNBQVMsZUFBZSxlQUFlO0FBQUEsSUFDdEQsU0FBUyxTQUFTLGVBQWUsU0FBUztBQUFBLElBQzFDLGVBQWUsU0FBUyxlQUFlLGVBQWU7QUFBQSxJQUN0RCxpQkFBaUIsU0FBUyxlQUFlLGlCQUFpQjtBQUFBLElBQzFELGdCQUFnQixTQUFTLGVBQWUsZ0JBQWdCO0FBQUEsSUFFeEQsY0FBYyxTQUFTLGVBQWUsZUFBZTtBQUFBLElBQ3JELGFBQWEsU0FBUyxlQUFlLGNBQWM7QUFBQSxJQUNuRCxhQUFhLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDbkQsY0FBYyxTQUFTLGVBQWUsZUFBZTtBQUFBLElBQ3JELGdCQUFnQixTQUFTLGVBQWUsaUJBQWlCO0FBQUEsSUFFekQsWUFBWSxTQUFTLGVBQWUsWUFBWTtBQUFBLElBQ2hELFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUM1QyxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFFOUMsY0FBYyxTQUFTLGVBQWUsY0FBYztBQUFBLElBQ3BELGVBQWUsU0FBUyxlQUFlLGVBQWU7QUFBQSxJQUN0RCxhQUFhLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFFbEQsV0FBVyxTQUFTLGVBQWUsV0FBVztBQUFBLElBQzlDLFlBQVksU0FBUyxlQUFlLFlBQVk7QUFBQSxJQUNoRCxVQUFVLFNBQVMsZUFBZSxVQUFVO0FBQUEsSUFFNUMsWUFBWSxTQUFTLGVBQWUsWUFBWTtBQUFBLElBQ2hELGFBQWEsU0FBUyxlQUFlLGFBQWE7QUFBQSxJQUNsRCxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQUE7QUFBQSxJQUc5QyxhQUFhLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDbkQsV0FBVyxTQUFTLGVBQWUsV0FBVztBQUFBLElBQzlDLFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUM1QyxpQkFBaUI7QUFBQTtBQUFBLElBR2pCLGVBQWUsU0FBUyxlQUFlLGVBQWU7QUFBQSxJQUN0RCxhQUFhLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFDbEQsZUFBZSxTQUFTLGVBQWUsZUFBZTtBQUFBLElBQ3RELGNBQWMsU0FBUyxlQUFlLGNBQWM7QUFBQSxJQUNwRCxjQUFjLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFFcEQsaUJBQWlCLFNBQVMsZUFBZSxpQkFBaUI7QUFBQSxJQUMxRCxjQUFjLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDcEQsa0JBQWtCLFNBQVMsZUFBZSxtQkFBbUI7QUFBQSxJQUU3RCxnQkFBZ0IsU0FBUyxlQUFlLGdCQUFnQjtBQUFBLElBQ3hELGVBQWUsU0FBUyxlQUFlLGVBQWU7QUFBQSxJQUV0RCxlQUFlLFNBQVMsZUFBZSxlQUFlO0FBQUEsSUFDdEQsYUFBYSxTQUFTLGVBQWUsYUFBYTtBQUFBLElBQ2xELGVBQWUsU0FBUyxlQUFlLGVBQWU7QUFBQSxJQUN0RCxjQUFjLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDcEQsY0FBYyxTQUFTLGVBQWUsY0FBYztBQUFBLElBQ3BELGlCQUFpQixTQUFTLGVBQWUsa0JBQWtCO0FBQUEsSUFFM0QsVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUFBLElBQzVDLGNBQWMsU0FBUyxlQUFlLGNBQWM7QUFBQSxJQUNwRCxXQUE0QztBQUFBLElBQzVDLGFBQWE7QUFBQSxJQUVyQixZQUFZLFNBQXdCLE9BQW9CO0FBQ3RELFdBQUssVUFBVTtBQUNmLFdBQUssUUFBUTtBQUNiLFdBQUssV0FBVyxLQUFLLFlBQVksV0FBVyxJQUFJO0FBRWhELFdBQUssY0FBYztBQUNuQixXQUFLLGtCQUFrQjtBQUN2QixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLGlCQUFpQjtBQUFBLElBQ3hCO0FBQUEsSUFFUSxnQkFBc0I7QUFDNUIsWUFBTSxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQ3BELFlBQU0sY0FBYyxNQUFNO0FBQ3hCLGFBQUssTUFBTSxrQkFBa0I7QUFDN0IsYUFBSyxNQUFNLFlBQVk7QUFDdkIsYUFBSyxjQUFjO0FBQUEsTUFDckI7QUFDQSxlQUFTLGlCQUFpQixTQUFTLFdBQVc7QUFDOUMsV0FBSyxhQUFhLGlCQUFpQixTQUFTLENBQUMsTUFBTTtBQUNqRCxZQUFJLEVBQUUsV0FBVyxLQUFLLGNBQWM7QUFDbEMsc0JBQVk7QUFBQSxRQUNkO0FBQUEsTUFDRixDQUFDO0FBR0QsWUFBTSxpQkFBaUIsQ0FBQyxXQUF3QztBQUM5RCxhQUFLLE1BQU0sa0JBQWtCO0FBQzdCLGNBQU0sUUFBUSxXQUFXLEtBQUssWUFBWSxLQUFLO0FBQy9DLGNBQU0sU0FBUyxXQUFXLEtBQUssYUFBYSxLQUFLO0FBQ2pELGNBQU0sT0FBTyxXQUFXLEtBQUssV0FBVyxLQUFLO0FBQzdDLGFBQUssUUFBUSxZQUFZLE9BQU8sUUFBUSxJQUFJO0FBRTVDLGNBQU0sT0FDSixXQUFXLFdBQ04sUUFBUSxLQUFLLEtBQ2QsV0FBVyxZQUNSLFNBQVMsT0FBTyxPQUNoQixPQUFPLE1BQU07QUFDdEIsYUFBSyxNQUFNLGVBQWUsSUFBSTtBQUFBLE1BQ2hDO0FBRUEsV0FBSyxZQUFZLGlCQUFpQixTQUFTLE1BQU0sZUFBZSxPQUFPLENBQUM7QUFDeEUsV0FBSyxhQUFhLGlCQUFpQixTQUFTLE1BQU0sZUFBZSxRQUFRLENBQUM7QUFDMUUsV0FBSyxXQUFXLGlCQUFpQixTQUFTLE1BQU0sZUFBZSxNQUFNLENBQUM7QUFHdEUsZUFBUyxpQkFBb0MsZ0JBQWdCLEVBQUUsUUFBUSxDQUFDLFFBQVE7QUFDOUUsWUFBSSxpQkFBaUIsU0FBUyxNQUFNO0FBQ2xDLGVBQUssTUFBTSxrQkFBa0I7QUFDN0IsZUFBSyxNQUFNLFlBQVk7QUFDdkIsZ0JBQU0sS0FBSyxJQUFJLFFBQVE7QUFDdkIsY0FBSSxNQUFNLFNBQVMsRUFBRSxHQUFHO0FBQ3RCLGlCQUFLLGlCQUFpQixFQUFFO0FBQUEsVUFDMUI7QUFBQSxRQUNGLENBQUM7QUFBQSxNQUNILENBQUM7QUFFRCxlQUFTLGVBQWUsZ0JBQWdCLEVBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUN6RSxhQUFLLE1BQU0sWUFBWTtBQUN2QixhQUFLLGFBQWEsVUFBVSxJQUFJLFFBQVE7QUFDeEMsYUFBSyxRQUFRLFVBQVUsS0FBSztBQUFBLE1BQzlCLENBQUM7QUFHRCxlQUFTLGVBQWUsZUFBZSxFQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDeEUsYUFBSyxNQUFNLGtCQUFrQjtBQUM3QixhQUFLLE1BQU0sWUFBWTtBQUN2QixhQUFLLGNBQWM7QUFBQSxNQUNyQixDQUFDO0FBQ0QsZUFBUyxlQUFlLHFCQUFxQixFQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDOUUsYUFBSyxNQUFNLFlBQVk7QUFDdkIsYUFBSyxlQUFlLFVBQVUsSUFBSSxRQUFRO0FBQzFDLGFBQUssUUFBUSxVQUFVLEtBQUs7QUFBQSxNQUM5QixDQUFDO0FBR0QsZUFBUyxlQUFlLGNBQWMsRUFBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQ3ZFLGFBQUssTUFBTSxrQkFBa0I7QUFDN0IsYUFBSyxNQUFNLFlBQVk7QUFDdkIsYUFBSyxjQUFjLFVBQVUsT0FBTyxRQUFRO0FBQzVDLGFBQUssUUFBUSxVQUFVLElBQUk7QUFBQSxNQUM3QixDQUFDO0FBQ0QsZUFBUyxlQUFlLG9CQUFvQixFQUFHLGlCQUFpQixTQUFTLE1BQU07QUFDN0UsYUFBSyxNQUFNLFlBQVk7QUFDdkIsYUFBSyxjQUFjLFVBQVUsSUFBSSxRQUFRO0FBQ3pDLGFBQUssUUFBUSxVQUFVLEtBQUs7QUFBQSxNQUM5QixDQUFDO0FBR0QsV0FBSyxRQUFRLGlCQUFpQixTQUFTLE1BQU07QUFDM0MsYUFBSyxNQUFNLFdBQVc7QUFDdEIsYUFBSyxpQkFBaUI7QUFBQSxNQUN4QixDQUFDO0FBR0QsZUFBUyxlQUFlLGNBQWMsRUFBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQ3ZFLGFBQUssTUFBTSxZQUFZO0FBQ3ZCLGFBQUssaUJBQWlCO0FBQ3RCLGFBQUssZUFBZSxVQUFVLElBQUksUUFBUTtBQUFBLE1BQzVDLENBQUM7QUFHRCxlQUFTLGVBQWUsbUJBQW1CLEVBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUM1RSxhQUFLLE1BQU0sWUFBWTtBQUN2QixhQUFLLGFBQWEsVUFBVSxJQUFJLFFBQVE7QUFDeEMsYUFBSyxjQUFjO0FBQUEsTUFDckIsQ0FBQztBQUVELFdBQUssZUFBZSxpQkFBaUIsU0FBUyxNQUFNO0FBQ2xELGFBQUssTUFBTSxZQUFZO0FBQ3ZCLGFBQUssYUFBYSxVQUFVLElBQUksUUFBUTtBQUN4QyxhQUFLLFFBQVEsVUFBVSxLQUFLO0FBQzVCLGNBQU0sV0FBVyxLQUFLLFFBQVEsTUFBTSxjQUFjLEtBQUssa0JBQWtCO0FBQ3pFLGFBQUssUUFBUSxhQUFhLE9BQU87QUFBQSxNQUNuQyxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsb0JBQTBCO0FBQ2hDLFdBQUssUUFBUSxHQUFHLGdCQUFnQixDQUFDLE9BQU8sUUFBUTtBQUM5QyxhQUFLLFFBQVEsT0FBTyxHQUFHO0FBQUEsTUFDekIsQ0FBQztBQUVELFdBQUssUUFBUSxHQUFHLGlCQUFpQixDQUFDLFFBQVE7QUFDeEMsYUFBSyxxQkFBcUI7QUFDMUIsYUFBSyxRQUFRLEtBQUssUUFBUSxPQUFPLEdBQUc7QUFBQSxNQUN0QyxDQUFDO0FBRUQsV0FBSyxRQUFRLEdBQUcsaUJBQWlCLE1BQU07QUFDckMsYUFBSyxNQUFNLGdCQUFnQjtBQUFBLE1BQzdCLENBQUM7QUFFRCxXQUFLLFFBQVEsR0FBRyxlQUFlLE1BQU07QUFDbkMsYUFBSyxNQUFNLGVBQWU7QUFBQSxNQUM1QixDQUFDO0FBRUQsV0FBSyxRQUFRLEdBQUcsa0JBQWtCLENBQUMsVUFBVTtBQUMzQyxZQUFJLFFBQVEsTUFBTTtBQUNoQixlQUFLLE1BQU0sY0FBYyxLQUFLO0FBQUEsUUFDaEM7QUFBQSxNQUNGLENBQUM7QUFFRCxXQUFLLFFBQVEsR0FBRyxrQkFBa0IsTUFBTTtBQUN0QyxhQUFLLE1BQU0saUJBQWlCO0FBQUEsTUFDOUIsQ0FBQztBQUVELFdBQUssUUFBUSxHQUFHLHFCQUFxQixDQUFDLGNBQWM7QUFDbEQsWUFBSSxLQUFLLFFBQVEsTUFBTSxXQUFXLFdBQVc7QUFDM0MsZUFBSyxpQkFBaUIsU0FBUztBQUFBLFFBQ2pDO0FBQUEsTUFDRixDQUFDO0FBRUQsV0FBSyxRQUFRLEdBQUcsa0JBQWtCLENBQUMsS0FBSyxnQkFBZ0I7QUFDdEQsYUFBSyxNQUFNLG1CQUFtQjtBQUM5QixhQUFLLGlCQUFpQixLQUFLLFdBQVc7QUFBQSxNQUN4QyxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRU8sZ0JBQXNCO0FBQzNCLFdBQUssYUFBYSxVQUFVLElBQUksUUFBUTtBQUN4QyxXQUFLLE9BQU8sVUFBVSxPQUFPLFFBQVE7QUFDckMsV0FBSyxhQUFhLFVBQVUsT0FBTyxRQUFRO0FBQzNDLFdBQUssUUFBUSxVQUFVO0FBQ3ZCLFdBQUsscUJBQXFCO0FBQzFCLFdBQUssUUFBUSxLQUFLLFFBQVEsT0FBTyxLQUFLLFFBQVEsaUJBQWlCLENBQUM7QUFBQSxJQUNsRTtBQUFBLElBRU8sdUJBQTZCO0FBQ2xDLFlBQU0sS0FBSyxLQUFLLFFBQVE7QUFDeEIsV0FBSyxZQUFZLFFBQVEsR0FBRyxZQUFZLFFBQVEsQ0FBQztBQUNqRCxXQUFLLGFBQWEsUUFBUSxHQUFHLGVBQWUsUUFBUSxDQUFDO0FBQ3JELFdBQUssV0FBVyxRQUFRLE9BQU8sS0FBSyxNQUFNLEdBQUcsWUFBWSxDQUFDO0FBQUEsSUFDNUQ7QUFBQSxJQUVRLG1CQUF5QjtBQUMvQixZQUFNLFFBQVEsS0FBSyxNQUFNLFFBQVE7QUFDakMsV0FBSyxRQUFRLGNBQWMsUUFBUSxlQUFlO0FBQ2xELFdBQUssUUFBUSxVQUFVLE9BQU8sZUFBZSxDQUFDLEtBQUs7QUFBQSxJQUNyRDtBQUFBLElBRVEsUUFBUSxJQUFxQixLQUE0QjtBQUMvRCxXQUFLLFlBQVksY0FBYyxVQUFVLElBQUksUUFBUSxDQUFDLE1BQU0sa0JBQWtCLE1BQU07QUFDcEYsV0FBSyxXQUFXLGNBQWMsSUFBSTtBQUVsQyxZQUFNLE1BQU0sS0FBSyxNQUFNLEdBQUcsWUFBWTtBQUN0QyxXQUFLLFdBQVcsY0FBYyxHQUFHLEdBQUc7QUFDcEMsV0FBSyxZQUFZLE1BQU0sUUFBUSxHQUFHLEdBQUc7QUFFckMsV0FBSyxTQUFTLGNBQWMsR0FBRyxHQUFHLFlBQVksUUFBUSxDQUFDLENBQUM7QUFDeEQsV0FBSyxVQUFVLGNBQWMsR0FBRyxHQUFHLGVBQWUsUUFBUSxDQUFDLENBQUM7QUFDNUQsV0FBSyxRQUFRLGNBQWMsR0FBRyxLQUFLLE1BQU0sR0FBRyxZQUFZLENBQUM7QUFFekQsV0FBSyxVQUFVLGNBQWMsR0FBRyxHQUFHLGtCQUFrQixRQUFRLENBQUMsQ0FBQztBQUMvRCxXQUFLLFFBQVEsY0FBYyxHQUFHLGFBQWMsR0FBRyxRQUFRLFNBQVMsV0FBVyxXQUFZO0FBQ3ZGLFdBQUssUUFBUSxNQUFNLFFBQVEsR0FBRyxhQUMxQixHQUFHLFFBQVEsU0FDVCxZQUNBLFlBQ0Y7QUFDSixXQUFLLFNBQVMsY0FBYyxHQUFHLEtBQUssTUFBTSxHQUFHLGNBQWMsR0FBRyxDQUFDO0FBQy9ELFdBQUssU0FBUyxNQUFNLFFBQVEsR0FBRyxlQUFlLE9BQU8sWUFBWTtBQUdqRSxVQUFJLEdBQUcsUUFBUSxRQUFRO0FBQ3JCLGFBQUssY0FBYyxjQUFjO0FBQ2pDLGFBQUssY0FBYyxZQUFZO0FBQUEsTUFDakMsV0FBVyxHQUFHLFlBQVk7QUFDeEIsYUFBSyxjQUFjLGNBQWM7QUFDakMsYUFBSyxjQUFjLFlBQVk7QUFBQSxNQUNqQyxXQUFXLEdBQUcsY0FBYztBQUMxQixhQUFLLGNBQWMsY0FBYztBQUNqQyxhQUFLLGNBQWMsWUFBWTtBQUFBLE1BQ2pDLE9BQU87QUFDTCxhQUFLLGNBQWMsY0FBYztBQUNqQyxhQUFLLGNBQWMsWUFBWTtBQUFBLE1BQ2pDO0FBR0EsV0FBSyxjQUFjLFVBQVUsT0FBTyxVQUFVLENBQUMsR0FBRyxRQUFRLFVBQVUsR0FBRyxXQUFXLFNBQVM7QUFHM0YsWUFBTSxlQUNKLEdBQUcsV0FBVyxhQUNkLENBQUMsS0FBSyxrQkFDTixDQUFDLEdBQUcsUUFBUSxVQUNaLEdBQUcsZUFBZTtBQUVwQixXQUFLLGVBQWUsVUFBVSxPQUFPLFVBQVUsQ0FBQyxZQUFZO0FBQzVELFdBQUssVUFBVSxVQUFVLE9BQU8sYUFBYSxnQkFBZ0IsR0FBRyxpQkFBaUIsQ0FBQztBQUNsRixXQUFLLFdBQVcsVUFBVSxPQUFPLGFBQWEsZ0JBQWdCLEdBQUcsaUJBQWlCLENBQUM7QUFDbkYsV0FBSyxTQUFTLFVBQVUsT0FBTyxhQUFhLGdCQUFnQixHQUFHLGlCQUFpQixDQUFDO0FBRWpGLFdBQUssVUFBVSxVQUFVLE9BQU8sZ0JBQWdCLEdBQUcsYUFBYSxHQUFHO0FBQ25FLFdBQUssV0FBVyxVQUFVLE9BQU8sZ0JBQWdCLEdBQUcsY0FBYyxHQUFHO0FBQ3JFLFdBQUssU0FBUyxVQUFVLE9BQU8sZ0JBQWdCLEdBQUcsWUFBWSxHQUFHO0FBRWpFLFVBQUksY0FBYztBQUNoQixZQUFJLEdBQUcsaUJBQWlCLEdBQUc7QUFDekIsZUFBSyxXQUFXLGNBQWM7QUFDOUIsZUFBSyxTQUFTLGNBQWM7QUFDNUIsZUFBSyxRQUFRLGNBQWMsdUNBQXVDLElBQUksYUFBYSxRQUFRLENBQUMsQ0FBQztBQUFBLFFBQy9GLFdBQVcsR0FBRyxpQkFBaUIsR0FBRztBQUNoQyxlQUFLLFdBQVcsY0FBYztBQUM5QixlQUFLLFNBQVMsY0FBYztBQUM1QixlQUFLLFFBQVEsY0FBYywrQkFBK0IsSUFBSSxpQkFBaUIsUUFBUSxDQUFDLENBQUM7QUFBQSxRQUMzRixPQUFPO0FBQ0wsZUFBSyxXQUFXLGNBQWM7QUFDOUIsZUFBSyxTQUFTLGNBQWM7QUFDNUIsZUFBSyxRQUFRLGNBQWM7QUFBQSxRQUM3QjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFTyxtQkFBbUIsSUFBa0I7QUFDMUMsWUFBTSxNQUFNLEtBQUs7QUFDakIsVUFBSSxDQUFDLE9BQU8sS0FBSyxhQUFhLFVBQVUsU0FBUyxRQUFRLEVBQUc7QUFFNUQsWUFBTSxPQUFPLEtBQUssWUFBWSxzQkFBc0I7QUFDcEQsWUFBTSxNQUFNLEtBQUssSUFBSSxPQUFPLG9CQUFvQixHQUFHLENBQUM7QUFDcEQsWUFBTSxJQUFJLEtBQUssSUFBSSxLQUFLLEtBQUssTUFBTSxLQUFLLFFBQVEsR0FBRyxDQUFDO0FBQ3BELFlBQU0sSUFBSSxLQUFLLElBQUksSUFBSSxLQUFLLE1BQU0sS0FBSyxTQUFTLEdBQUcsQ0FBQztBQUNwRCxVQUFJLEtBQUssWUFBWSxVQUFVLEtBQUssS0FBSyxZQUFZLFdBQVcsR0FBRztBQUNqRSxhQUFLLFlBQVksUUFBUTtBQUN6QixhQUFLLFlBQVksU0FBUztBQUFBLE1BQzVCO0FBRUEsWUFBTSxLQUFLLEtBQUssUUFBUTtBQUN4QixZQUFNLFVBQVUsS0FBSyxRQUFRLG9CQUFvQjtBQUNqRCxXQUFLLGNBQWMsS0FBSztBQUV4QixVQUFJLFVBQVUsR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUd4QixVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZO0FBQ2hCLFlBQU0sT0FBTztBQUNiLFlBQU0sT0FBTztBQUNiLGVBQVMsSUFBSSxHQUFHLElBQUksTUFBTSxLQUFLO0FBQzdCLGNBQU0sSUFBSyxJQUFJLE9BQVE7QUFDdkIsWUFBSSxVQUFVO0FBQ2QsWUFBSSxPQUFPLEdBQUcsQ0FBQztBQUNmLFlBQUksT0FBTyxHQUFHLENBQUM7QUFDZixZQUFJLE9BQU87QUFBQSxNQUNiO0FBQ0EsZUFBUyxJQUFJLEdBQUcsSUFBSSxNQUFNLEtBQUs7QUFDN0IsY0FBTSxJQUFLLElBQUksT0FBUTtBQUN2QixZQUFJLFVBQVU7QUFDZCxZQUFJLE9BQU8sR0FBRyxDQUFDO0FBQ2YsWUFBSSxPQUFPLEdBQUcsQ0FBQztBQUNmLFlBQUksT0FBTztBQUFBLE1BQ2I7QUFFQSxZQUFNLE9BQU8sSUFBSTtBQUNqQixZQUFNLFNBQVMsSUFBSTtBQUduQixZQUFNLGVBQWUsT0FBTyxLQUFLLFFBQVEsU0FBUztBQUNsRCxZQUFNLFlBQVksVUFBVSxPQUFRLFFBQVEsU0FBUyxJQUFPO0FBQzVELFlBQU0sZ0JBQWdCLE9BQVEsUUFBUSxPQUFPLE1BQU0sTUFBTztBQUUxRCxVQUFJLEtBQUs7QUFDVCxVQUFJLFlBQVksQ0FBQyxJQUFJLEtBQUssSUFBSSxHQUFHLENBQUM7QUFDbEMsVUFBSSxjQUFjLEdBQUcsUUFBUSxTQUFTLFlBQVk7QUFDbEQsVUFBSSxZQUFZLE1BQU07QUFDdEIsVUFBSSxVQUFVO0FBQ2QsZUFBUyxJQUFJLEdBQUcsS0FBSyxHQUFHLEtBQUssR0FBRztBQUM5QixjQUFNLElBQUksSUFBSTtBQUNkLGNBQU0sV0FBVyxPQUFPLE9BQU8sS0FBSyxJQUFJLEtBQUssSUFBSSxLQUFLLElBQUksSUFBSSxLQUFLLEtBQUssZUFBZSxLQUFLLGFBQWEsSUFBSSxDQUFDLEdBQUcsR0FBRztBQUNwSCxjQUFNLElBQUksT0FBTyxLQUFLLElBQUksSUFBSSxLQUFLLEtBQUssSUFBSSxnQkFBZ0IsS0FBSyxVQUFVLElBQUksWUFBWTtBQUMzRixZQUFJLE1BQU0sRUFBRyxLQUFJLE9BQU8sR0FBRyxDQUFDO0FBQUEsWUFDdkIsS0FBSSxPQUFPLEdBQUcsQ0FBQztBQUFBLE1BQ3RCO0FBQ0EsVUFBSSxPQUFPO0FBQ1gsVUFBSSxRQUFRO0FBR1osWUFBTSxlQUFlLE9BQU8sS0FBSyxHQUFHLGVBQWU7QUFDbkQsWUFBTSxZQUFZLEdBQUcsYUFDakIsVUFBVSxPQUFRLEdBQUcsaUJBQWlCLElBQU8sUUFDN0MsU0FBUztBQUNiLFlBQU0sZ0JBQWdCLE9BQVEsR0FBRyxlQUFlLE1BQU0sTUFBTztBQUU3RCxVQUFJLEtBQUs7QUFDVCxVQUFJLGNBQWMsR0FBRyxlQUFlLE9BQU8sWUFBWTtBQUN2RCxVQUFJLGNBQWM7QUFDbEIsVUFBSSxjQUFjLEdBQUcsZUFBZSxPQUFPLEtBQUssS0FBSztBQUNyRCxVQUFJLFlBQVksTUFBTTtBQUN0QixVQUFJLFVBQVU7QUFDZCxlQUFTLElBQUksR0FBRyxLQUFLLEdBQUcsS0FBSyxHQUFHO0FBQzlCLGNBQU0sSUFBSSxJQUFJO0FBQ2QsY0FBTSxXQUFXLEdBQUcsYUFDaEIsT0FBTyxPQUFPLEtBQUssSUFBSSxLQUFLLElBQUksS0FBSyxJQUFJLElBQUksS0FBSyxLQUFLLGVBQWUsS0FBSyxhQUFhLElBQUksQ0FBQyxHQUFHLEdBQUcsSUFDbkc7QUFDSixjQUFNLFFBQVEsR0FBRyxhQUFhLElBQUksS0FBSyxJQUFJLElBQUksTUFBTSxLQUFLLGFBQWEsQ0FBQyxJQUFJLElBQUk7QUFDaEYsY0FBTSxJQUFJLE9BQU8sS0FBSyxJQUFJLElBQUksS0FBSyxLQUFLLElBQUksZ0JBQWdCLEtBQUssVUFBVSxJQUFJLFlBQVksV0FBVztBQUN0RyxZQUFJLE1BQU0sRUFBRyxLQUFJLE9BQU8sR0FBRyxDQUFDO0FBQUEsWUFDdkIsS0FBSSxPQUFPLEdBQUcsQ0FBQztBQUFBLE1BQ3RCO0FBQ0EsVUFBSSxPQUFPO0FBQ1gsVUFBSSxRQUFRO0FBQUEsSUFDZDtBQUFBLElBRVEsaUJBQWlCLElBQXFCO0FBQzVDLFlBQU0sUUFBUSxTQUFTLEVBQUU7QUFDekIsVUFBSSxDQUFDLE1BQU87QUFDWixXQUFLLFdBQVcsY0FBYyxNQUFNO0FBQ3BDLFdBQUssYUFBYSxjQUFjLE1BQU07QUFDdEMsV0FBSyxZQUFZLGNBQWMsTUFBTTtBQUNyQyxXQUFLLFlBQVksY0FBYyx5QkFBeUIsTUFBTSxtQkFBbUI7QUFDakYsV0FBSyxhQUFhLFVBQVUsT0FBTyxRQUFRO0FBQzNDLFdBQUssUUFBUSxVQUFVLElBQUk7QUFBQSxJQUM3QjtBQUFBLElBRVEsZ0JBQXNCO0FBQzVCLFdBQUssUUFBUSxVQUFVLElBQUk7QUFDM0IsV0FBSyxlQUFlLFVBQVUsT0FBTyxRQUFRO0FBQzdDLFdBQUssc0JBQXNCO0FBRTNCLFdBQUssWUFBWSxZQUFZO0FBQzdCLFlBQU0sV0FBVyxLQUFLLFFBQVEsS0FBSztBQUNuQyxZQUFNLFdBQVcsSUFBSSxJQUFJLEtBQUssUUFBUSxLQUFLLFdBQVc7QUFFdEQsd0JBQWtCLFFBQVEsQ0FBQyxRQUFRO0FBQ2pDLGNBQU0sYUFBYSxJQUFJLFNBQVM7QUFDaEMsY0FBTSxhQUFhLFNBQVMsSUFBSSxJQUFJLEVBQUU7QUFDdEMsY0FBTSxZQUFZLElBQUksVUFBVSxLQUFLLFFBQVEsTUFBTTtBQUVuRCxjQUFNLE1BQU0sU0FBUyxjQUFjLFFBQVE7QUFDM0MsWUFBSSxPQUFPO0FBQ1gsWUFBSSxZQUFZLGNBQWMsWUFBWSxhQUFhLEVBQUUsR0FBRyxhQUFhLGNBQWMsRUFBRTtBQUN6RixZQUFJLFdBQVcsQ0FBQztBQUVoQixjQUFNLFlBQVksYUFBYSxhQUFhLGFBQWEsYUFBYTtBQUN0RSxZQUFJLFlBQVk7QUFBQTtBQUFBLDJDQUVxQixJQUFJLElBQUk7QUFBQSwwQ0FDVCxhQUFhLFVBQVUsRUFBRSxLQUFLLFNBQVM7QUFBQTtBQUFBLHdDQUV6QyxJQUFJLFFBQVEsV0FBTSxJQUFJLFVBQVUsTUFBTSxJQUFJLGVBQWUsNkJBQW1CLEVBQUU7QUFBQTtBQUdoSCxZQUFJLGlCQUFpQixTQUFTLE1BQU07QUFDbEMsZUFBSyxNQUFNLFlBQVk7QUFDdkIsZUFBSyxlQUFlLFVBQVUsSUFBSSxRQUFRO0FBQzFDLGVBQUssUUFBUSxVQUFVLEtBQUs7QUFDNUIsZUFBSyxRQUFRLGFBQWEsSUFBSSxLQUFLO0FBQUEsUUFDckMsQ0FBQztBQUVELGFBQUssWUFBWSxZQUFZLEdBQUc7QUFBQSxNQUNsQyxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsd0JBQThCO0FBQ3BDLFlBQU0sTUFBTSxLQUFLLGdCQUFnQixXQUFXLElBQUk7QUFDaEQsVUFBSSxDQUFDLElBQUs7QUFDVixZQUFNLE9BQU8sS0FBSyxnQkFBZ0Isc0JBQXNCO0FBQ3hELFlBQU0sTUFBTSxLQUFLLElBQUksT0FBTyxvQkFBb0IsR0FBRyxDQUFDO0FBQ3BELFlBQU0sSUFBSSxLQUFLLElBQUksS0FBSyxLQUFLLE1BQU0sS0FBSyxRQUFRLEdBQUcsQ0FBQztBQUNwRCxZQUFNLElBQUksS0FBSyxJQUFJLEtBQUssS0FBSyxNQUFNLEtBQUssU0FBUyxHQUFHLENBQUM7QUFDckQsV0FBSyxnQkFBZ0IsUUFBUTtBQUM3QixXQUFLLGdCQUFnQixTQUFTO0FBRTlCLFVBQUksVUFBVSxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBRXhCLFlBQU0sV0FBVyxLQUFLLFFBQVEsS0FBSztBQUNuQyxZQUFNLFdBQVcsSUFBSSxJQUFJLEtBQUssUUFBUSxLQUFLLFdBQVc7QUFHdEQsZUFBUyxJQUFJLEdBQUcsSUFBSSxrQkFBa0IsU0FBUyxHQUFHLEtBQUs7QUFDckQsY0FBTSxJQUFJLGtCQUFrQixDQUFDO0FBQzdCLGNBQU0sSUFBSSxrQkFBa0IsSUFBSSxDQUFDO0FBQ2pDLFlBQUksVUFBVTtBQUNkLFlBQUksT0FBTyxFQUFFLE9BQU8sR0FBRyxFQUFFLE9BQU8sQ0FBQztBQUNqQyxZQUFJLE9BQU8sRUFBRSxPQUFPLEdBQUcsRUFBRSxPQUFPLENBQUM7QUFDakMsWUFBSSxjQUFjLElBQUksV0FBVyw0QkFBNEI7QUFDN0QsWUFBSSxhQUFhLElBQUksV0FBVyxNQUFNLE9BQU87QUFDN0MsWUFBSSxPQUFPO0FBQUEsTUFDYjtBQUdBLHdCQUFrQixRQUFRLENBQUMsUUFBUTtBQUNqQyxjQUFNLElBQUksSUFBSSxPQUFPO0FBQ3JCLGNBQU0sSUFBSSxJQUFJLE9BQU87QUFDckIsY0FBTSxhQUFhLElBQUksU0FBUztBQUNoQyxjQUFNLGFBQWEsU0FBUyxJQUFJLElBQUksRUFBRTtBQUV0QyxZQUFJLFlBQVk7QUFDZCxjQUFJLFlBQVk7QUFDaEIsY0FBSSxVQUFVO0FBQ2QsY0FBSSxJQUFJLEdBQUcsR0FBRyxLQUFLLEtBQUssR0FBRyxLQUFLLEtBQUssQ0FBQztBQUN0QyxjQUFJLEtBQUs7QUFBQSxRQUNYO0FBRUEsWUFBSSxZQUFZLGFBQWEsWUFBWSxhQUFhLFlBQVk7QUFDbEUsWUFBSSxVQUFVO0FBQ2QsWUFBSSxJQUFJLEdBQUcsR0FBRyxJQUFJLEtBQUssR0FBRyxLQUFLLEtBQUssQ0FBQztBQUNyQyxZQUFJLEtBQUs7QUFFVCxZQUFJLFlBQVksYUFBYSxZQUFZO0FBQ3pDLFlBQUksT0FBTyxPQUFPLEtBQUssR0FBRztBQUMxQixZQUFJLFlBQVk7QUFDaEIsWUFBSSxTQUFTLElBQUksTUFBTSxHQUFHLElBQUksS0FBSyxHQUFHO0FBQUEsTUFDeEMsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLG1CQUF5QjtBQUMvQixXQUFLLGFBQWEsWUFBWTtBQUM5QixNQUFDLE9BQU8sS0FBSyxRQUFRLEVBQWtCLFFBQVEsQ0FBQyxPQUFPO0FBQ3JELGNBQU0sSUFBSSxTQUFTLEVBQUU7QUFDckIsY0FBTSxNQUFNLFNBQVMsY0FBYyxLQUFLO0FBQ3hDLFlBQUksWUFBWTtBQUNoQixZQUFJLFlBQVk7QUFBQSxxQ0FDZSxFQUFFLEtBQUs7QUFBQSxvQ0FDUixFQUFFLGVBQWU7QUFBQTtBQUUvQyxhQUFLLGFBQWEsWUFBWSxHQUFHO0FBQUEsTUFDbkMsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLGlCQUFpQixLQUFzQixhQUE0QjtBQUN6RSxXQUFLLFFBQVEsVUFBVSxJQUFJO0FBQzNCLFdBQUssV0FBVyxjQUFjLGNBQzFCLDRDQUNBO0FBQ0osV0FBSyxhQUFhLGNBQWMsR0FBRyxJQUFJLElBQUk7QUFDM0MsV0FBSyxZQUFZLGNBQWMsSUFBSTtBQUNuQyxXQUFLLFlBQVksY0FBYyx5QkFBeUIsSUFBSSxnQkFBZ0I7QUFFNUUsWUFBTSxVQUFVLElBQUksUUFBUSxJQUFJLGtCQUFrQjtBQUNsRCxXQUFLLGVBQWUsY0FBYyxVQUFVLHFCQUFxQjtBQUNqRSxXQUFLLGFBQWEsVUFBVSxPQUFPLFFBQVE7QUFBQSxJQUM3QztBQUFBLEVBQ0Y7OztBUnhoQkEsaUJBQWUsWUFBMkI7QUFFeEMsUUFBSSxTQUFTLE9BQU8sT0FBTztBQUN6QixVQUFJO0FBQ0YsY0FBTSxTQUFTLE1BQU07QUFBQSxNQUN2QixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFFQSxVQUFNLFFBQVEsSUFBSSxZQUFZO0FBQzlCLFNBQUssTUFBTSxRQUFRO0FBRW5CLFVBQU0sVUFBVSxJQUFJLGNBQWM7QUFDbEMsVUFBTSxRQUFRLGdCQUFnQjtBQUU5QixVQUFNLFdBQVcsSUFBSSxnQkFBZ0I7QUFDckMsYUFBUyxXQUFXLE9BQU87QUFFM0IsVUFBTSxNQUFNLElBQUksY0FBYyxTQUFTLEtBQUs7QUFFNUMsVUFBTSxTQUF1QztBQUFBLE1BQzNDLE1BQU0sZUFBQUMsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixPQUFPLE9BQU87QUFBQSxRQUNkLFFBQVEsT0FBTztBQUFBLE1BQ2pCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLE9BQU8sQ0FBQyxRQUFRO0FBQUEsSUFDbEI7QUFFQSxVQUFNLGFBQWEsSUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTtBQUd6QyxlQUFXLFFBQVEsaUJBQWlCLG9CQUFvQixDQUFDLE1BQU07QUFDN0QsUUFBRSxlQUFlO0FBQUEsSUFDbkIsQ0FBQztBQUdELFFBQUksZ0JBQWdCLFlBQVksSUFBSTtBQUNwQyxVQUFNLFlBQVksQ0FBQyxRQUFnQjtBQUNqQyxZQUFNLEtBQUssS0FBSyxLQUFLLE1BQU0saUJBQWlCLEtBQU0sSUFBSTtBQUN0RCxzQkFBZ0I7QUFDaEIsVUFBSSxtQkFBbUIsRUFBRTtBQUN6Qiw0QkFBc0IsU0FBUztBQUFBLElBQ2pDO0FBQ0EsMEJBQXNCLFNBQVM7QUFHL0IsV0FBTyxpQkFBaUIsV0FBVyxDQUFDLE1BQU07QUFDeEMsVUFBSSxRQUFRLE1BQU0sV0FBVyxhQUFhLFFBQVEsTUFBTSxPQUFRO0FBQ2hFLFlBQU0sS0FBSyxRQUFRO0FBQ25CLFVBQUksRUFBRSxRQUFRLGVBQWUsRUFBRSxRQUFRLE9BQU8sRUFBRSxRQUFRLEtBQUs7QUFDM0QsZ0JBQVEsWUFBWSxHQUFHLGNBQWMsS0FBSyxHQUFHLGdCQUFnQixHQUFHLFlBQVk7QUFDNUUsWUFBSSxxQkFBcUI7QUFBQSxNQUMzQixXQUFXLEVBQUUsUUFBUSxnQkFBZ0IsRUFBRSxRQUFRLE9BQU8sRUFBRSxRQUFRLEtBQUs7QUFDbkUsZ0JBQVEsWUFBWSxHQUFHLGNBQWMsS0FBSyxHQUFHLGdCQUFnQixHQUFHLFlBQVk7QUFDNUUsWUFBSSxxQkFBcUI7QUFBQSxNQUMzQixXQUFXLEVBQUUsUUFBUSxhQUFhLEVBQUUsUUFBUSxPQUFPLEVBQUUsUUFBUSxLQUFLO0FBQ2hFLGdCQUFRLFlBQVksR0FBRyxhQUFhLEdBQUcsaUJBQWlCLEtBQUssR0FBRyxZQUFZO0FBQzVFLFlBQUkscUJBQXFCO0FBQUEsTUFDM0IsV0FBVyxFQUFFLFFBQVEsZUFBZSxFQUFFLFFBQVEsT0FBTyxFQUFFLFFBQVEsS0FBSztBQUNsRSxnQkFBUSxZQUFZLEdBQUcsYUFBYSxHQUFHLGlCQUFpQixLQUFLLEdBQUcsWUFBWTtBQUM1RSxZQUFJLHFCQUFxQjtBQUFBLE1BQzNCLFdBQVcsRUFBRSxRQUFRLE9BQU8sRUFBRSxRQUFRLEtBQUs7QUFDekMsZ0JBQVEsWUFBWSxHQUFHLGFBQWEsR0FBRyxnQkFBZ0IsR0FBRyxlQUFlLENBQUM7QUFDMUUsWUFBSSxxQkFBcUI7QUFBQSxNQUMzQixXQUFXLEVBQUUsUUFBUSxPQUFPLEVBQUUsUUFBUSxLQUFLO0FBQ3pDLGdCQUFRLFlBQVksR0FBRyxhQUFhLEdBQUcsZ0JBQWdCLEdBQUcsZUFBZSxDQUFDO0FBQzFFLFlBQUkscUJBQXFCO0FBQUEsTUFDM0I7QUFBQSxJQUNGLENBQUM7QUFHRCxXQUFPLE9BQU87QUFBQSxNQUNaLElBQUksUUFBUTtBQUNWLGNBQU0sS0FBSyxRQUFRO0FBQ25CLGNBQU0sTUFBTSxRQUFRLGlCQUFpQjtBQUNyQyxlQUFPO0FBQUEsVUFDTCxRQUFRLEdBQUc7QUFBQSxVQUNYLE9BQU8sR0FBRztBQUFBLFVBQ1YsT0FBTztBQUFBLFVBQ1AsUUFBUTtBQUFBLFlBQ04sVUFBVSxJQUFJO0FBQUEsWUFDZCxhQUFhLEdBQUc7QUFBQSxZQUNoQixnQkFBZ0IsR0FBRztBQUFBLFlBQ25CLGNBQWMsR0FBRztBQUFBLFlBQ2pCLGNBQWMsS0FBSyxNQUFNLEdBQUcsWUFBWTtBQUFBLFlBQ3hDLGNBQWMsR0FBRztBQUFBLFlBQ2pCLFlBQVksR0FBRztBQUFBLFlBQ2YsYUFBYSxLQUFLLE1BQU0sR0FBRyxjQUFjLEdBQUcsSUFBSTtBQUFBLFVBQ2xEO0FBQUEsVUFDQSxlQUFlLEdBQUc7QUFBQSxVQUNsQixhQUFhLEdBQUc7QUFBQSxRQUNsQjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssS0FBSyxXQUFXLElBQUksR0FBRyxDQUFDO0FBQ3ZELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixrQkFBUSxLQUFLLEVBQUU7QUFBQSxRQUNqQjtBQUNBLFlBQUksbUJBQW1CLE9BQU87QUFBQSxNQUNoQztBQUFBLE1BQ0EsUUFBUTtBQUNOLGdCQUFRLFVBQVUsSUFBSTtBQUFBLE1BQ3hCO0FBQUEsTUFDQSxTQUFTO0FBQ1AsZ0JBQVEsVUFBVSxLQUFLO0FBQUEsTUFDekI7QUFBQSxNQUNBLFlBQVk7QUFDVixZQUFJLGNBQWM7QUFBQSxNQUNwQjtBQUFBLE1BQ0EsYUFBYSxPQUFlO0FBQzFCLGdCQUFRLGFBQWEsS0FBSztBQUMxQixZQUFJLHFCQUFxQjtBQUFBLE1BQzNCO0FBQUEsTUFDQSxZQUFZLE9BQWUsUUFBZ0IsTUFBYztBQUN2RCxnQkFBUSxZQUFZLE9BQU8sUUFBUSxJQUFJO0FBQ3ZDLFlBQUkscUJBQXFCO0FBQUEsTUFDM0I7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssVUFBVTsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiXQp9Cg==
