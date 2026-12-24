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

  // ../tmp/pf-build-phaser-shim-RZaI2Y/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-RZaI2Y/phaser-global-shim.cjs"(exports, module) {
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
  var GameAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.38,
        sfxVolume: 0.65,
        muteStorageKey: "kelt9b_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/cosmic_bgm.mp3",
        lightning: "assets/audio/sfx_lightning.wav",
        unlock: "assets/audio/sfx_unlock.wav",
        click: "assets/audio/sfx_click.wav",
        pulse: "assets/audio/sfx_pulse.wav",
        tick: "assets/audio/sfx_tick.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
      }
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      this.audio.unlock();
      this.audio.toggleMute();
      if (!this.audio.isMuted() && !this.bgmStarted) {
        this.unlockAndStartBgm();
      }
      return this.audio.isMuted();
    }
    playClick() {
      this.audio.playSfx("click", { volume: 0.55, jitter: 0.04 });
    }
    playSliderTick() {
      this.audio.playSfx("tick", { volume: 0.28, jitter: 0.08, minGapMs: 75 });
    }
    playUnlock() {
      this.audio.playSfx("unlock", { volume: 0.75 });
    }
    playDamperPulse() {
      this.audio.playSfx("pulse", { volume: 0.72 });
    }
    playLightningBurst() {
      this.audio.playSfx("lightning", { volume: 0.78, jitter: 0.08, minGapMs: 220 });
      this.playStaticCrackleSynth();
    }
    /** Layered WebAudio crackle on the shared sfxGain bus for extra electric punch */
    playStaticCrackleSynth() {
      const ctx = this.audio.context;
      const bus = this.audio.sfxGain;
      if (!ctx || !bus || this.audio.isMuted()) return;
      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(1400, now);
        osc.frequency.exponentialRampToValueAtTime(180, now + 0.16);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.18);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(now);
        osc.stop(now + 0.19);
      } catch {
      }
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/scenes/PlanetScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var PlanetScene = class extends import_phaser.default.Scene {
    sim;
    onSceneReady;
    bgImage;
    starSprite;
    planetSprite;
    fxUnder;
    fxOver;
    staticOverlay;
    dayLabel;
    nightLabel;
    starLabel;
    planetX = 640;
    planetY = 360;
    planetRadius = 150;
    starX = 110;
    starY = 360;
    starRadius = 120;
    particles = [];
    bolts = [];
    damperWaveRadius = -1;
    resizeHandler;
    constructor(sim, onSceneReady) {
      super({ key: "PlanetScene" });
      if (sim) this.sim = sim;
      if (onSceneReady) this.onSceneReady = onSceneReady;
    }
    init(data) {
      if (data?.sim) this.sim = data.sim;
      if (data?.onReady) this.onSceneReady = data.onReady;
    }
    preload() {
      this.load.image("space_bg", "assets/backgrounds/space_backdrop.png");
      this.load.image("kelt9b", "assets/sprites/kelt9b_planet.png");
      this.load.image("a_star", "assets/sprites/a_type_star.png");
    }
    create() {
      this.bgImage = this.add.image(0, 0, "space_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.fxUnder = this.add.graphics().setDepth(2);
      this.starSprite = this.add.image(0, 0, "a_star").setOrigin(0.5, 0.5).setDepth(3);
      this.planetSprite = this.add.image(0, 0, "kelt9b").setOrigin(0.5, 0.5).setDepth(4);
      this.fxOver = this.add.graphics().setDepth(6);
      this.staticOverlay = this.add.graphics().setDepth(8);
      const labelStyle = {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#eaf8ff",
        backgroundColor: "rgba(6, 15, 34, 0.72)",
        padding: { x: 7, y: 3 }
      };
      this.dayLabel = this.add.text(0, 0, "DAYSIDE \u2022 H\u2082 \u2192 2H", labelStyle).setOrigin(0.5, 0.5).setDepth(7);
      this.nightLabel = this.add.text(0, 0, "NIGHTSIDE \u2022 2H \u2192 H\u2082", labelStyle).setOrigin(0.5, 0.5).setDepth(7);
      this.starLabel = this.add.text(0, 0, "KELT-9 (A-TYPE STAR)", {
        ...labelStyle,
        color: "#a8f0ff",
        fontSize: "12px"
      }).setOrigin(0.5, 0.5).setDepth(7);
      this.particles = [];
      for (let i = 0; i < 110; i++) {
        const t = i / 110 * 2;
        const band = i * 37 % 100 / 50 - 1;
        this.particles.push({
          t,
          band: band * 0.84,
          speedMul: 0.78 + i * 19 % 45 / 100,
          isAtom: t < 1,
          flash: 0,
          jitterPhase: i * 1.7
        });
      }
      this.input.on("pointerdown", (pointer) => {
        if (!this.sim || this.sim.screen !== "playing" || this.sim.paused) return;
        const snap = this.sim.getSnapshot();
        for (const v of snap.vortices) {
          const vx = this.planetX + Math.cos(v.angle) * (this.planetRadius * v.radiusFrac);
          const vy = this.planetY + Math.sin(v.angle) * (this.planetRadius * v.radiusFrac);
          const dist = import_phaser.default.Math.Distance.Between(pointer.x, pointer.y, vx, vy);
          const hitRadius = Math.max(44, this.planetRadius * 0.28);
          if (dist <= hitRadius) {
            this.sim.disperseVortex(v.id);
            this.spawnSparkBurst(vx, vy);
            break;
          }
        }
      });
      const onTurb = () => {
        this.spawnLightningBolts(3);
        this.cameras.main?.shake(220, 6e-3);
      };
      const onDamper = () => {
        this.damperWaveRadius = 10;
      };
      this.sim.on("turbulenceHit", onTurb);
      this.sim.on("damperFired", onDamper);
      this.resizeHandler = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.layoutScene(this.scale.width, this.scale.height);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        this.sim.off("turbulenceHit", onTurb);
        this.sim.off("damperFired", onDamper);
      });
      this.onSceneReady?.();
    }
    layoutScene(w, h) {
      if (!this.bgImage || !this.planetSprite || !this.starSprite) return;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      const isPortrait = h > w * 1.1;
      const isShortLandscape = h < 460;
      const topReserve = isPortrait ? 190 : isShortLandscape ? 92 : 148;
      const bottomReserve = isPortrait ? 210 : isShortLandscape ? 105 : 138;
      const availH = Math.max(140, h - topReserve - bottomReserve);
      const centerY = topReserve + availH * 0.5;
      this.planetRadius = Math.min(availH * 0.44, w * (isPortrait ? 0.34 : 0.22));
      this.planetX = isPortrait ? w * 0.54 : w * 0.55;
      this.planetY = centerY;
      const planetScale = this.planetRadius * 2 / 480;
      this.planetSprite.setPosition(this.planetX, this.planetY).setScale(planetScale);
      this.starRadius = Math.max(this.planetRadius * 0.85, Math.min(w * 0.22, availH * 0.52));
      this.starX = isPortrait ? -this.starRadius * 0.45 : Math.max(this.starRadius * 0.25, w * 0.08);
      this.starY = centerY;
      const starScale = this.starRadius * 2 / 396;
      this.starSprite.setPosition(this.starX, this.starY).setScale(starScale);
      const labelY = this.planetY + this.planetRadius + (isShortLandscape ? 12 : 20);
      const labelOffsetX = Math.max(66, this.planetRadius * 0.64);
      this.dayLabel?.setPosition(this.planetX - labelOffsetX, labelY);
      this.nightLabel?.setPosition(this.planetX + labelOffsetX, labelY);
      this.starLabel?.setPosition(
        Math.max(76, this.starX + this.starRadius * 0.2),
        this.starY - this.starRadius * 0.65
      );
      this.starLabel?.setVisible(!isPortrait && !isShortLandscape);
    }
    spawnLightningBolts(count) {
      const w = this.scale.width;
      const h = this.scale.height;
      for (let i = 0; i < count; i++) {
        const startX = this.planetX + (Math.random() - 0.5) * this.planetRadius * 1.4;
        const startY = this.planetY + (Math.random() - 0.5) * this.planetRadius * 1.4;
        const pts = [{ x: startX, y: startY }];
        let cx = startX;
        let cy = startY;
        const segs = 6 + Math.floor(Math.random() * 5);
        const angle = Math.random() * Math.PI * 2;
        for (let s = 0; s < segs; s++) {
          const step = 22 + Math.random() * 42;
          cx = import_phaser.default.Math.Clamp(cx + Math.cos(angle + (Math.random() - 0.5) * 1.3) * step, 10, w - 10);
          cy = import_phaser.default.Math.Clamp(cy + Math.sin(angle + (Math.random() - 0.5) * 1.3) * step, 10, h - 10);
          pts.push({ x: cx, y: cy });
        }
        this.bolts.push({ points: pts, alpha: 1 });
      }
    }
    spawnSparkBurst(x, y) {
      this.bolts.push({
        points: [
          { x: x - 18, y: y - 12 },
          { x, y },
          { x: x + 20, y: y + 10 }
        ],
        alpha: 0.9
      });
    }
    update(_time, deltaMs) {
      const dt = Math.min(0.05, deltaMs / 1e3);
      if (!this.sim || !this.fxUnder || !this.fxOver || !this.staticOverlay) return;
      const snap = this.sim.getSnapshot();
      const t = snap.elapsedSec;
      const flarePulse = 1 + snap.stellarFlare * 0.14 + Math.sin(t * 3.2) * 0.015;
      if (this.starSprite) {
        const baseStarScale = this.starRadius * 2 / 396;
        this.starSprite.setScale(baseStarScale * flarePulse);
        this.starSprite.rotation = t * 0.04;
      }
      this.fxUnder.clear();
      const flareAlpha = import_phaser.default.Math.Clamp(0.16 + snap.stellarFlare * 0.22, 0.08, 0.42);
      for (let r = 4; r >= 1; r--) {
        const mult = 1.05 + r * 0.14;
        this.fxUnder.fillStyle(3716863, flareAlpha * 0.24 / r);
        this.fxUnder.fillCircle(this.starX, this.starY, this.starRadius * mult * flarePulse);
      }
      for (let i = -3; i <= 3; i++) {
        const yOff = i * (this.planetRadius * 0.26);
        const wave = Math.sin(t * 4 + i * 1.3) * 8;
        this.fxUnder.lineStyle(2.5, 8186111, 0.14 + flareAlpha * 0.28);
        this.fxUnder.beginPath();
        this.fxUnder.moveTo(this.starX + this.starRadius * 0.5, this.starY + yOff * 0.65);
        this.fxUnder.lineTo(this.planetX - this.planetRadius * 0.95, this.planetY + yOff + wave);
        this.fxUnder.strokePath();
      }
      for (let r = 4; r >= 1; r--) {
        const mult = 1.02 + r * 0.055;
        this.fxUnder.fillStyle(5231871, 0.065 / r);
        this.fxUnder.fillCircle(this.planetX - this.planetRadius * 0.05, this.planetY, this.planetRadius * mult);
        this.fxUnder.fillStyle(8934655, 0.055 / r);
        this.fxUnder.fillCircle(this.planetX + this.planetRadius * 0.05, this.planetY, this.planetRadius * mult);
      }
      this.fxOver.clear();
      this.fxOver.lineStyle(2, 8255999, 0.22);
      this.fxOver.beginPath();
      this.fxOver.moveTo(this.planetX, this.planetY - this.planetRadius * 0.96);
      this.fxOver.lineTo(this.planetX, this.planetY + this.planetRadius * 0.96);
      this.fxOver.strokePath();
      const windSpeedNorm = snap.windSpeedKms / 6;
      const turb = snap.turbulenceLevel;
      for (let b = -3; b <= 3; b++) {
        const bandFrac = b * 0.26;
        const yBase = this.planetY + bandFrac * this.planetRadius;
        const chordHalf = Math.sqrt(Math.max(0.05, 1 - bandFrac * bandFrac)) * this.planetRadius * 0.95;
        this.fxOver.lineStyle(1.6, 7136767, 0.16 + Math.min(0.2, windSpeedNorm * 0.08));
        this.fxOver.beginPath();
        const steps = 16;
        for (let s = 0; s <= steps; s++) {
          const u = s / steps;
          const px = this.planetX - chordHalf + u * chordHalf * 2;
          const wobble = Math.sin(u * Math.PI * 3 - t * (3.2 * windSpeedNorm) + b) * (3 + turb * 14);
          const py = yBase + wobble;
          if (s === 0) this.fxOver.moveTo(px, py);
          else this.fxOver.lineTo(px, py);
        }
        this.fxOver.strokePath();
      }
      const particleSpeed = (0.18 + snap.windSpeedKms * 0.055) * (snap.paused ? 0 : 1);
      for (const p of this.particles) {
        p.t = (p.t + dt * particleSpeed * p.speedMul) % 2;
        if (p.flash > 0) p.flash = Math.max(0, p.flash - dt * 2.5);
        const wasAtom = p.isAtom;
        const isUpper = p.t < 1;
        const u = isUpper ? p.t : 2 - p.t;
        if (isUpper && u > 0.12 && u < 0.22 && !wasAtom) {
          p.isAtom = true;
          p.flash = 1;
        } else if ((!isUpper || u > 0.78) && wasAtom && u > 0.78) {
          p.isAtom = false;
          p.flash = 1;
        }
        const chordHalf = Math.sqrt(Math.max(0.06, 1 - p.band * p.band)) * this.planetRadius * 0.92;
        const turbJitterY = Math.sin(t * 7 + p.jitterPhase) * turb * this.planetRadius * 0.16;
        const px = this.planetX - chordHalf + u * chordHalf * 2;
        const py = this.planetY + p.band * this.planetRadius * 0.9 + turbJitterY;
        const alphaBase = isUpper ? 0.92 : 0.42;
        if (p.isAtom) {
          const streakLen = Math.min(18, 4 + snap.windSpeedKms * 1.1);
          this.fxOver.lineStyle(2, 9368575, alphaBase * 0.65);
          this.fxOver.beginPath();
          this.fxOver.moveTo(px - streakLen, py);
          this.fxOver.lineTo(px, py);
          this.fxOver.strokePath();
          this.fxOver.fillStyle(16777215, alphaBase);
          this.fxOver.fillCircle(px, py, 2.5);
        } else {
          this.fxOver.fillStyle(10128639, alphaBase);
          this.fxOver.fillCircle(px - 2.2, py, 2.2);
          this.fxOver.fillStyle(6087167, alphaBase);
          this.fxOver.fillCircle(px + 2.2, py, 2.2);
        }
        if (p.flash > 0.05) {
          const flashColor = p.isAtom ? 12515839 : 16736946;
          this.fxOver.lineStyle(1.8, flashColor, p.flash * 0.85);
          this.fxOver.strokeCircle(px, py, 4 + (1 - p.flash) * 10);
        }
      }
      for (const v of snap.vortices) {
        const vx = this.planetX + Math.cos(v.angle) * (this.planetRadius * v.radiusFrac);
        const vy = this.planetY + Math.sin(v.angle) * (this.planetRadius * v.radiusFrac);
        const vr = Math.max(22, this.planetRadius * 0.18) * (0.85 + Math.sin(t * 10 + v.id) * 0.12);
        this.fxOver.lineStyle(2.5, 16732025, 0.85);
        this.fxOver.strokeCircle(vx, vy, vr);
        this.fxOver.lineStyle(2, 10287103, 0.9);
        for (let arm = 0; arm < 3; arm++) {
          const startA = t * 6.5 + arm * Math.PI * 2 / 3;
          this.fxOver.beginPath();
          for (let k = 0; k <= 8; k++) {
            const frac = k / 8;
            const a = startA + frac * 2.1;
            const r = frac * vr * 0.88;
            const sx = vx + Math.cos(a) * r;
            const sy = vy + Math.sin(a) * r;
            if (k === 0) this.fxOver.moveTo(sx, sy);
            else this.fxOver.lineTo(sx, sy);
          }
          this.fxOver.strokePath();
        }
      }
      if (this.damperWaveRadius >= 0) {
        this.damperWaveRadius += dt * this.planetRadius * 3.4;
        const waveAlpha = Math.max(0, 1 - this.damperWaveRadius / (this.planetRadius * 1.9));
        this.fxOver.lineStyle(4, 4649652, waveAlpha);
        this.fxOver.strokeCircle(this.planetX, this.planetY, this.damperWaveRadius);
        if (waveAlpha <= 0.01) {
          this.damperWaveRadius = -1;
        }
      }
      this.staticOverlay.clear();
      if (snap.staticFlash > 0.04 || snap.turbulenceLevel > 0.48) {
        const intensity = Math.max(snap.staticFlash, (snap.turbulenceLevel - 0.45) * 0.6);
        const w = this.scale.width;
        const h = this.scale.height;
        const barCount = Math.floor(8 + intensity * 22);
        for (let i = 0; i < barCount; i++) {
          const sy = Math.random() * h;
          const sh = 1 + Math.random() * 3;
          const sx = Math.random() * w * 0.35;
          const sw = w * (0.3 + Math.random() * 0.7);
          this.staticOverlay.fillStyle(
            i % 3 === 0 ? 16777215 : 6087167,
            Math.min(0.28, intensity * 0.24)
          );
          this.staticOverlay.fillRect(sx, sy, sw, sh);
        }
        this.staticOverlay.lineStyle(6, 7531519, Math.min(0.45, intensity * 0.5));
        this.staticOverlay.strokeRect(3, 3, w - 6, h - 6);
        if (Math.random() < intensity * 0.14 && this.bolts.length < 4) {
          this.spawnLightningBolts(1);
        }
      }
      for (let i = this.bolts.length - 1; i >= 0; i--) {
        const b = this.bolts[i];
        b.alpha -= dt * 3.2;
        if (b.alpha <= 0) {
          this.bolts.splice(i, 1);
          continue;
        }
        this.staticOverlay.lineStyle(5, 3918079, b.alpha * 0.55);
        this.staticOverlay.beginPath();
        b.points.forEach((pt, idx) => {
          if (idx === 0) this.staticOverlay.moveTo(pt.x, pt.y);
          else this.staticOverlay.lineTo(pt.x, pt.y);
        });
        this.staticOverlay.strokePath();
        this.staticOverlay.lineStyle(2, 16777215, b.alpha);
        this.staticOverlay.beginPath();
        b.points.forEach((pt, idx) => {
          if (idx === 0) this.staticOverlay.moveTo(pt.x, pt.y);
          else this.staticOverlay.lineTo(pt.x, pt.y);
        });
        this.staticOverlay.strokePath();
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/content.ts
  var STAGES = [
    {
      id: 1,
      name: "KELT-9b Baseline Orbit (36h)",
      shortLabel: "STAGE 1/4",
      baseStellarFlux: 1,
      flareAmplitude: 0.14,
      flarePeriodSec: 22,
      targetSwingMaxC: 1320,
      turbulenceRate: 0.35,
      researchSpeed: 4.8,
      unlockTitle: "Spitzer Phase-Curve Spectrometer",
      unlockSummary: "Reveals green optimal-balance target zones right on your sliders!",
      unlockTool: "none"
    },
    {
      id: 2,
      name: "Spitzer Phase-Curve Calibration",
      shortLabel: "STAGE 2/4",
      baseStellarFlux: 1.08,
      flareAmplitude: 0.24,
      flarePeriodSec: 17,
      targetSwingMaxC: 1240,
      turbulenceRate: 0.55,
      researchSpeed: 4.4,
      unlockTitle: "Magnetic Vortex Damper",
      unlockSummary: "Press MAG-DAMPER (or Spacebar) to calm supersonic plasma storms!",
      unlockTool: "phase_markers"
    },
    {
      id: 3,
      name: "Supersonic Shear Storms",
      shortLabel: "STAGE 3/4",
      baseStellarFlux: 1.15,
      flareAmplitude: 0.32,
      flarePeriodSec: 14,
      targetSwingMaxC: 1180,
      turbulenceRate: 0.78,
      researchSpeed: 4.1,
      unlockTitle: "3D GCM Auto-Stabilizer",
      unlockSummary: "Widens your safe balance window and dampens electric shear spikes!",
      unlockTool: "mag_damper"
    },
    {
      id: 4,
      name: "Ultrahot Flare Cycle (4,600\xB0C)",
      shortLabel: "STAGE 4/4",
      baseStellarFlux: 1.24,
      flareAmplitude: 0.42,
      flarePeriodSec: 11,
      targetSwingMaxC: 1140,
      turbulenceRate: 0.95,
      researchSpeed: 3.8,
      unlockTitle: "Exoplanet Climatologist Mastery",
      unlockSummary: "Full 3D atmosphere modeled! Continue gathering endless research data.",
      unlockTool: "gcm_autotrim"
    }
  ];
  var TUTORIAL_STEPS = [
    {
      title: "1. Meet KELT-9b: Hotter Than a Star!",
      body: "KELT-9b is locked facing its blazing blue A-type star (left). Its dayside roasts at ~4,300\xB0C\u2014so hot that hydrogen gas molecules (H\u2082) tear apart into single bare atoms (2H)!",
      plainLanguage: "In plain words: Breaking H\u2082 pairs apart soaks up heat on the sunny side, just like melting ice cools a drink.",
      cta: "Next: Chemical Winds \u2192"
    },
    {
      title: "2. Supersonic Winds & Recombination",
      body: "Fast supersonic winds blow those bare 2H atoms around to the cooler dark nightside (right). There, the atoms snap back into H\u2082 pairs\u2014releasing huge bursts of stored heat!",
      plainLanguage: "In plain words: Hydrogen acts like a giant chemical conveyor belt carrying heat from day to night, shrinking the temperature swing (\u0394T).",
      cta: "Next: Your Controls \u2192"
    },
    {
      title: "3. Balance the Atmosphere!",
      body: "Use the Wind Speed and Thermal Flow sliders at the bottom to keep the Temperature Swing (\u0394T) below target and fill your Research Data bar. Watch out for electric turbulence vortices\u2014tap them directly to disperse storms!",
      plainLanguage: "Tip: Keep Stability high to unlock real astrophysics tools like Phase-Curve target markers and the Magnetic Vortex Damper.",
      cta: "Start Modeling!"
    }
  ];
  var CONCEPTS = {
    dissociation: {
      id: "dissociation",
      tag: "CHEMISTRY IN SPACE",
      title: "Molecular Dissociation (H\u2082 \u2192 2H)",
      body: "On KELT-9b\u2019s 4,300\xB0C dayside, intense ultraviolet light from the A-type star rips paired hydrogen molecules (H\u2082) apart into individual atoms (2H).",
      plainLanguage: "Pulling bonded atoms apart requires energy. That energy comes straight from the dayside\u2019s heat\u2014acting like a natural planetary air conditioner!",
      realWorld: "NASA\u2019s Spitzer Space Telescope measured KELT-9b\u2019s surprisingly smooth day-to-night heat map, proving hydrogen dissociation cools its dayside."
    },
    recombination: {
      id: "recombination",
      tag: "CHEMICAL HEAT TRANSPORT",
      title: "Nightside Recombination (2H \u2192 H\u2082)",
      body: "When supersonic winds carry bare H atoms to the cooler nightside, they reunite into H\u2082 molecules and release all that stored chemical energy as glowing heat!",
      plainLanguage: "Think of reusable chemical hand-warmers\u2014snapping atoms back together releases warmth right where the planet is coldest.",
      realWorld: "Without H\u2082 \u2194 2H chemical heat transport, KELT-9b\u2019s nightside would be over 1,000\xB0C colder than astronomers actually observe."
    },
    turbulence: {
      id: "turbulence",
      tag: "ATMOSPHERIC HAZARD",
      title: "Supersonic Turbulence Gusts!",
      body: "Winds racing faster than sound (> 5 km/s) whip into swirling plasma vortices. These gusts scramble hydrogen pathways, spike \u0394T, and trigger electric static bursts!",
      plainLanguage: "Tap or click directly on any swirling storm vortex on the planet to break it up, and adjust Wind Speed to steady the flow.",
      realWorld: "Ionized plasma moving through KELT-9b\u2019s magnetic field creates real electromagnetic drag and violent shear storms."
    },
    phase_markers: {
      id: "phase_markers",
      tag: "RESEARCH UNLOCK \u2022 STAGE 2",
      title: "Spitzer Phase-Curve Spectrometer Unlocked!",
      body: "Your Stage 1 data calibrated a live Phase-Curve Spectrometer! Green target zones now appear on your Wind Speed and Thermal Flow sliders to guide your tuning.",
      plainLanguage: "Keep both slider handles inside the glowing green target bands even as the blue star flares brighter and dimmer.",
      realWorld: 'Astronomers watch a planet\u2019s brightness change through its full 36-hour orbit (a "phase curve") to map temperatures around the entire globe.'
    },
    mag_damper: {
      id: "mag_damper",
      tag: "RESEARCH UNLOCK \u2022 STAGE 3",
      title: "Magnetic Vortex Damper Unlocked!",
      body: "Supersonic shear storms are intensifying! You unlocked the MAG-DAMPER button (or Spacebar) to emit a stabilizing magnetic pulse that clears all active turbulence vortices at once.",
      plainLanguage: "Save your Magnetic Damper pulse for sudden storm bursts when screen static flashes!",
      realWorld: "On ultrahot Jupiters, free electrons in the plasma interact strongly with planetary magnetic fields\u2014a phenomenon called Lorentz drag."
    },
    gcm_autotrim: {
      id: "gcm_autotrim",
      tag: "RESEARCH UNLOCK \u2022 STAGE 4",
      title: "3D GCM Auto-Stabilizer Unlocked!",
      body: "Welcome to the extreme 4,600\xB0C Flare Cycle! Your 3D General Circulation Model (GCM) now automatically widens your stability sweet spot and softens turbulence spikes.",
      plainLanguage: "Stay alert\u2014stellar flares shift the ideal wind speed faster now. Ride the wave to complete full planetary mastery!",
      realWorld: "Supercomputer GCMs simulate millions of atmospheric cells to predict weather on Earth and extreme exoplanets alike."
    }
  };
  var GLOSSARY_TERMS = [
    {
      term: "KELT-9b (Ultrahot Jupiter)",
      definition: 'The hottest known gas giant exoplanet, roasting at ~4,300\xB0C\u2014hotter than many red-dwarf stars! It orbits so close to its star that one "year" lasts only 36 hours.'
    },
    {
      term: "A-Type Star (KELT-9)",
      definition: "A huge, blazing blue-white star nearly twice as hot as our Sun (~10,000\xB0C). It blasts KELT-9b with fierce ultraviolet light."
    },
    {
      term: "Tidally Locked",
      definition: "Gravity locks the planet so one side (the dayside) always faces the star in eternal scorching noon, while the other side (the nightside) stays in permanent darkness."
    },
    {
      term: "Molecular Dissociation (H\u2082 \u2192 2H)",
      definition: "Extreme heat rips paired hydrogen molecules (H\u2082) apart into single bare hydrogen atoms (2H). This absorbs heat and helps cool the blazing dayside."
    },
    {
      term: "Recombination (2H \u2192 H\u2082)",
      definition: "When single hydrogen atoms reach the cooler nightside, they bond back into H\u2082 pairs\u2014releasing stored heat like a planet-sized chemical heater!"
    },
    {
      term: "Temperature Swing (\u0394T)",
      definition: "The difference between Dayside and Nightside temperature. Balanced chemical winds shrink \u0394T so the atmosphere stays stable."
    },
    {
      term: "Supersonic Wind",
      definition: "Wind moving faster than the speed of sound (several kilometers per second!). It creates shockwaves and swirling turbulence."
    },
    {
      term: "Phase Curve",
      definition: "A graph of how a planet\u2019s light changes as it orbits its star, letting scientists measure both its dayside and nightside temperatures from light-years away."
    }
  ];

  // src/simulation.ts
  var SimulationEngine = class extends eventemitter3_default {
    screen = "title";
    paused = false;
    stageIndex = 0;
    windSpeedKms = 5.5;
    // 1.0 .. 12.0
    thermalFlowPct = 55;
    // 10 .. 100
    daysideTempC = 4300;
    nightsideTempC = 2900;
    tempSwingC = 1400;
    h2Percent = 50;
    atom2HPercent = 50;
    optimalWindKms = 6.2;
    optimalThermalPct = 62;
    stability = 100;
    researchProgress = 0;
    score = 0;
    highScore = 0;
    masteryAchieved = false;
    stellarFlare = 0;
    turbulenceLevel = 0;
    staticFlash = 0;
    vortices = [];
    damperCooldown = 0;
    damperMaxCooldown = 8;
    elapsedSec = 0;
    nextVortexId = 1;
    turbulenceTimer = 6.5;
    conceptTimers = {
      dissociation: false,
      recombination: false,
      turbulence: false
    };
    rngState = 1337;
    constructor(initialHighScore = 0) {
      super();
      this.highScore = initialHighScore;
      this.recomputeAtmosphere(0.016);
    }
    rand() {
      this.rngState = this.rngState * 1664525 + 1013904223 >>> 0;
      return this.rngState / 4294967296;
    }
    startNewRun() {
      this.screen = "playing";
      this.paused = false;
      this.stageIndex = 0;
      this.windSpeedKms = 5.4;
      this.thermalFlowPct = 54;
      this.stability = 100;
      this.researchProgress = 0;
      this.score = 0;
      this.masteryAchieved = false;
      this.stellarFlare = 0;
      this.turbulenceLevel = 0;
      this.staticFlash = 0;
      this.vortices = [];
      this.damperCooldown = 0;
      this.elapsedSec = 0;
      this.turbulenceTimer = 7.5;
      this.rngState = 1337;
      this.recomputeAtmosphere(0.016);
    }
    getStage() {
      return STAGES[Math.min(this.stageIndex, STAGES.length - 1)];
    }
    get hasPhaseMarkers() {
      return this.stageIndex >= 1;
    }
    get hasMagDamper() {
      return this.stageIndex >= 2;
    }
    get hasGcmTrim() {
      return this.stageIndex >= 3;
    }
    setWindSpeed(val) {
      this.windSpeedKms = Math.max(1, Math.min(12, Math.round(val * 10) / 10));
    }
    setThermalFlow(val) {
      this.thermalFlowPct = Math.max(10, Math.min(100, Math.round(val)));
    }
    spawnTurbulenceVortex(intensityOverride) {
      const side = this.rand() > 0.5 ? 1 : -1;
      const angle = side * (Math.PI * 0.5) + (this.rand() - 0.5) * 1.15;
      const radiusFrac = 0.35 + this.rand() * 0.48;
      const intensity = intensityOverride ?? 0.58 + this.rand() * 0.38;
      const ttl = 5.5 + this.rand() * 3.5;
      const vortex = {
        id: this.nextVortexId++,
        angle,
        radiusFrac,
        intensity,
        ttl,
        maxTtl: ttl
      };
      this.vortices.push(vortex);
      if (this.vortices.length > 4) {
        this.vortices.shift();
      }
      this.staticFlash = Math.min(1, Math.max(this.staticFlash, 0.72 + intensity * 0.28));
      this.emit("turbulenceHit", intensity);
      if (!this.conceptTimers.turbulence) {
        this.conceptTimers.turbulence = true;
        this.emit("conceptTrigger", "turbulence");
      }
      return vortex;
    }
    disperseVortex(id) {
      const idx = this.vortices.findIndex((v) => v.id === id);
      if (idx === -1) return false;
      this.vortices.splice(idx, 1);
      this.score += 35;
      this.stability = Math.min(100, this.stability + 4);
      this.emit("vortexCleared");
      return true;
    }
    fireMagneticDamper() {
      if (!this.hasMagDamper || this.damperCooldown > 0 || this.screen !== "playing") {
        return false;
      }
      this.damperCooldown = this.damperMaxCooldown;
      const cleared = this.vortices.length;
      this.vortices = [];
      this.turbulenceLevel = Math.max(0, this.turbulenceLevel * 0.15);
      this.staticFlash = 0.25;
      this.stability = Math.min(100, this.stability + 8 + cleared * 4);
      this.score += 50 + cleared * 40;
      this.emit("damperFired");
      return true;
    }
    step(rawDt) {
      const dt = Math.min(0.1, Math.max(0, rawDt));
      if (dt <= 0) return;
      if (this.screen === "title") {
        this.elapsedSec += dt;
        this.stellarFlare = Math.sin(this.elapsedSec * 0.45) * 0.18;
        this.staticFlash = Math.max(0, this.staticFlash - dt * 1.8);
        this.recomputeAtmosphere(dt);
        return;
      }
      if (this.screen !== "playing" || this.paused) {
        return;
      }
      this.elapsedSec += dt;
      const stage = this.getStage();
      if (this.damperCooldown > 0) {
        this.damperCooldown = Math.max(0, this.damperCooldown - dt);
      }
      this.staticFlash = Math.max(0, this.staticFlash - dt * 1.45);
      const omega = Math.PI * 2 / stage.flarePeriodSec;
      this.stellarFlare = Math.sin(this.elapsedSec * omega) * stage.flareAmplitude + Math.sin(this.elapsedSec * omega * 2.3 + 1.1) * stage.flareAmplitude * 0.35;
      let activeTurb = 0;
      for (let i = this.vortices.length - 1; i >= 0; i--) {
        const v = this.vortices[i];
        v.ttl -= dt;
        v.angle += dt * (0.28 + v.intensity * 0.22);
        if (v.ttl <= 0) {
          this.vortices.splice(i, 1);
        } else {
          activeTurb += v.intensity;
        }
      }
      const shearExcess = Math.max(0, (this.windSpeedKms - 9.4) / 2.6);
      const targetTurb = Math.min(1, activeTurb * 0.55 + shearExcess * 0.5);
      const gcmDamp = this.hasGcmTrim ? 0.78 : 1;
      this.turbulenceLevel += (targetTurb * gcmDamp - this.turbulenceLevel) * Math.min(1, dt * 4.5);
      this.turbulenceTimer -= dt * (0.65 + stage.turbulenceRate * 0.6);
      if (this.turbulenceTimer <= 0) {
        this.turbulenceTimer = 5.5 + this.rand() * 5;
        this.spawnTurbulenceVortex();
      }
      this.recomputeAtmosphere(dt);
      if (!this.conceptTimers.dissociation && this.elapsedSec > 5) {
        this.conceptTimers.dissociation = true;
        this.emit("conceptTrigger", "dissociation");
      } else if (!this.conceptTimers.recombination && this.elapsedSec > 13) {
        this.conceptTimers.recombination = true;
        this.emit("conceptTrigger", "recombination");
      }
      const swingExcess = this.tempSwingC - stage.targetSwingMaxC;
      const gcmMargin = this.hasGcmTrim ? 110 : 0;
      if (swingExcess <= gcmMargin) {
        const quality = Math.max(0.25, Math.min(1.25, 1 - swingExcess / 600));
        this.stability = Math.min(100, this.stability + dt * 5.2 * quality);
        this.researchProgress += dt * stage.researchSpeed * quality;
        this.score += dt * (28 + this.stageIndex * 12) * quality;
      } else {
        const drainRate = Math.min(14, 2.2 + (swingExcess - gcmMargin) * 0.011 + this.turbulenceLevel * 4.8);
        this.stability = Math.max(0, this.stability - dt * drainRate);
        if (this.stability < 35 && this.staticFlash < 0.25) {
          this.staticFlash = 0.35;
        }
      }
      if (this.score > this.highScore) {
        this.highScore = Math.floor(this.score);
      }
      if (this.researchProgress >= 100) {
        if (this.stageIndex < STAGES.length - 1) {
          this.stageIndex += 1;
          this.researchProgress = 0;
          this.stability = Math.min(100, this.stability + 25);
          this.score += 300;
          const nextStage = this.getStage();
          const unlockId = nextStage.unlockTool !== "none" ? nextStage.unlockTool : void 0;
          this.emit("stageAdvance", this.stageIndex, unlockId);
        } else {
          this.researchProgress = 100;
          if (!this.masteryAchieved) {
            this.masteryAchieved = true;
            this.score += 750;
            this.emit("stageAdvance", this.stageIndex, void 0);
          }
        }
      }
      if (this.stability <= 0) {
        this.screen = "gameover";
        this.highScore = Math.max(this.highScore, Math.floor(this.score));
        this.emit(
          "gameOver",
          "Extreme day-to-night temperature swings destabilized the KELT-9b atmospheric model."
        );
      }
    }
    recomputeAtmosphere(dt) {
      const stage = this.getStage();
      const flux = stage.baseStellarFlux + this.stellarFlare;
      this.optimalWindKms = Math.max(
        2.5,
        Math.min(10.2, 5.4 + (flux - 1) * 6.5 - this.turbulenceLevel * 1.1)
      );
      this.optimalThermalPct = Math.max(
        25,
        Math.min(92, 58 + (flux - 1) * 48 + this.turbulenceLevel * 12)
      );
      const windErr = Math.abs(this.windSpeedKms - this.optimalWindKms) / 4.2;
      const thermalErr = Math.abs(this.thermalFlowPct - this.optimalThermalPct) / 42;
      const transportEfficiency = Math.max(
        0.12,
        Math.min(1, 1 - (windErr * 0.58 + thermalErr * 0.52) - this.turbulenceLevel * 0.34)
      );
      const target2H = Math.max(
        18,
        Math.min(86, 48 + (flux - 1) * 42 + (this.windSpeedKms - 5.5) * 3.1 - this.turbulenceLevel * 12)
      );
      this.atom2HPercent += (target2H - this.atom2HPercent) * Math.min(1, dt * 4);
      this.h2Percent = 100 - this.atom2HPercent;
      const rawDayside = 4320 + (flux - 1) * 620;
      const dissociationCooling = transportEfficiency * 340;
      const targetDay = rawDayside - dissociationCooling + this.turbulenceLevel * 190;
      const rawNightside = 2250 + (flux - 1) * 180;
      const recombinationWarming = transportEfficiency * 920;
      const targetNight = rawNightside + recombinationWarming - this.turbulenceLevel * 240;
      const lerp = Math.min(1, dt * 3.8);
      this.daysideTempC += (targetDay - this.daysideTempC) * lerp;
      this.nightsideTempC += (targetNight - this.nightsideTempC) * lerp;
      this.tempSwingC = Math.max(400, this.daysideTempC - this.nightsideTempC);
    }
    getSnapshot() {
      const stage = this.getStage();
      return {
        screen: this.screen,
        paused: this.paused,
        stageIndex: this.stageIndex,
        stageName: stage.name,
        daysideTempC: Math.round(this.daysideTempC),
        nightsideTempC: Math.round(this.nightsideTempC),
        tempSwingC: Math.round(this.tempSwingC),
        targetSwingMaxC: stage.targetSwingMaxC,
        h2Percent: Math.round(this.h2Percent),
        atom2HPercent: Math.round(this.atom2HPercent),
        windSpeedKms: this.windSpeedKms,
        thermalFlowPct: this.thermalFlowPct,
        optimalWindKms: this.optimalWindKms,
        optimalThermalPct: this.optimalThermalPct,
        stability: Math.round(this.stability),
        researchProgress: Math.min(100, Math.round(this.researchProgress)),
        score: Math.floor(this.score),
        highScore: Math.max(this.highScore, Math.floor(this.score)),
        stellarFlare: this.stellarFlare,
        turbulenceLevel: this.turbulenceLevel,
        staticFlash: this.staticFlash,
        vortices: this.vortices.map((v) => ({ ...v })),
        hasPhaseMarkers: this.hasPhaseMarkers,
        hasMagDamper: this.hasMagDamper,
        hasGcmTrim: this.hasGcmTrim,
        damperCooldown: this.damperCooldown,
        damperMaxCooldown: this.damperMaxCooldown,
        masteryAchieved: this.masteryAchieved,
        elapsedSec: this.elapsedSec
      };
    }
  };

  // src/ui.ts
  var UIManager = class {
    sim;
    audio;
    onSaveRequest;
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start");
    stageBadge = document.getElementById("stage-badge");
    stageName = document.getElementById("stage-name");
    researchFill = document.getElementById("research-fill");
    researchPct = document.getElementById("research-pct");
    scoreVal = document.getElementById("score-val");
    btnGlossary = document.getElementById("btn-glossary");
    btnMute = document.getElementById("btn-mute");
    valDay = document.getElementById("val-day");
    barDay = document.getElementById("bar-day");
    valNight = document.getElementById("val-night");
    barNight = document.getElementById("bar-night");
    cardSwing = document.getElementById("card-swing");
    valSwing = document.getElementById("val-swing");
    barSwing = document.getElementById("bar-swing");
    subSwing = document.getElementById("sub-swing");
    valRatio = document.getElementById("val-ratio");
    barH2 = document.getElementById("bar-h2");
    bar2H = document.getElementById("bar-2h");
    cardStability = document.getElementById("card-stability");
    valStability = document.getElementById("val-stability");
    barStability = document.getElementById("bar-stability");
    subStability = document.getElementById("sub-stability");
    alertBanner = document.getElementById("alert-banner");
    sliderWind = document.getElementById("slider-wind");
    readoutWind = document.getElementById("readout-wind");
    targetWind = document.getElementById("target-wind");
    sliderThermal = document.getElementById("slider-thermal");
    readoutThermal = document.getElementById("readout-thermal");
    targetThermal = document.getElementById("target-thermal");
    btnDamper = document.getElementById("btn-damper");
    toolStatus = document.getElementById("tool-status");
    // Tutorial elements
    tutorialDock = document.getElementById("tutorial-dock");
    tutStepTag = document.getElementById("tut-step-tag");
    tutTitle = document.getElementById("tut-title");
    tutBody = document.getElementById("tut-body");
    tutPlain = document.getElementById("tut-plain");
    btnTutSkip = document.getElementById("btn-tut-skip");
    btnTutNext = document.getElementById("btn-tut-next");
    // Concept popup elements
    conceptModal = document.getElementById("concept-modal");
    conceptTag = document.getElementById("concept-tag");
    conceptTitle = document.getElementById("concept-title");
    conceptBody = document.getElementById("concept-body");
    conceptPlain = document.getElementById("concept-plain");
    conceptRealWorld = document.getElementById("concept-realworld");
    btnConceptOk = document.getElementById("btn-concept-ok");
    // Glossary elements
    glossaryModal = document.getElementById("glossary-modal");
    glossaryList = document.getElementById("glossary-list");
    btnGlossaryClose = document.getElementById("btn-glossary-close");
    // End modal elements
    endModal = document.getElementById("end-modal");
    endTag = document.getElementById("end-tag");
    endTitle = document.getElementById("end-title");
    endBody = document.getElementById("end-body");
    endScore = document.getElementById("end-score");
    endBest = document.getElementById("end-best");
    endStage = document.getElementById("end-stage");
    btnRestart = document.getElementById("btn-restart");
    tutorialIndex = 0;
    seenConcepts = /* @__PURE__ */ new Set();
    conceptQueue = [];
    activeModal = "none";
    tutorialCompleted = false;
    constructor(sim, audio, onSaveRequest, initialSeenConcepts = [], initialTutorialDone = false) {
      this.sim = sim;
      this.audio = audio;
      this.onSaveRequest = onSaveRequest;
      this.seenConcepts = new Set(initialSeenConcepts);
      this.tutorialCompleted = initialTutorialDone;
      this.populateGlossary();
      this.bindEvents();
      this.updateMuteLabel();
    }
    markSceneReady() {
      this.btnStart.disabled = false;
      this.btnStart.textContent = "LAUNCH SIMULATION";
    }
    getSeenConcepts() {
      return Array.from(this.seenConcepts);
    }
    isTutorialCompleted() {
      return this.tutorialCompleted;
    }
    populateGlossary() {
      this.glossaryList.innerHTML = "";
      for (const item of GLOSSARY_TERMS) {
        const div = document.createElement("div");
        div.className = "glossary-item";
        div.innerHTML = `<h4>${item.term}</h4><p>${item.definition}</p>`;
        this.glossaryList.appendChild(div);
      }
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        if (this.btnStart.disabled) return;
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.startGameplay();
      });
      this.sliderWind.addEventListener("input", () => {
        this.audio.unlockAndStartBgm();
        this.sim.setWindSpeed(parseFloat(this.sliderWind.value));
        this.audio.playSliderTick();
      });
      this.sliderThermal.addEventListener("input", () => {
        this.audio.unlockAndStartBgm();
        this.sim.setThermalFlow(parseFloat(this.sliderThermal.value));
        this.audio.playSliderTick();
      });
      this.btnDamper.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        if (this.sim.fireMagneticDamper()) {
          this.audio.playDamperPulse();
        }
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.toggleMute();
        this.updateMuteLabel();
      });
      this.btnGlossary.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.openGlossary();
      });
      this.btnGlossaryClose.addEventListener("click", () => {
        this.audio.playClick();
        this.closeGlossary();
      });
      this.btnTutNext.addEventListener("click", () => {
        this.audio.playClick();
        this.tutorialIndex += 1;
        if (this.tutorialIndex >= TUTORIAL_STEPS.length) {
          this.finishTutorial();
        } else {
          this.renderTutorialStep();
        }
      });
      this.btnTutSkip.addEventListener("click", () => {
        this.audio.playClick();
        this.finishTutorial();
      });
      this.btnConceptOk.addEventListener("click", () => {
        this.audio.playClick();
        this.closeConceptModal();
      });
      this.btnRestart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.endModal.classList.add("hidden");
        this.activeModal = "none";
        this.startGameplay(true);
      });
      this.sim.on("turbulenceHit", () => {
        this.audio.playLightningBurst();
      });
      this.sim.on("vortexCleared", () => {
        this.audio.playClick();
      });
      this.sim.on("conceptTrigger", (conceptId) => {
        this.queueConcept(conceptId);
      });
      this.sim.on("stageAdvance", (_stageIdx, unlockConceptId) => {
        this.audio.playUnlock();
        this.onSaveRequest();
        if (unlockConceptId) {
          this.queueConcept(unlockConceptId, true);
        }
      });
      this.sim.on("gameOver", (reason) => {
        this.onSaveRequest();
        this.showEndModal(reason);
      });
    }
    updateMuteLabel() {
      this.btnMute.textContent = this.audio.isMuted() ? "SFX OFF" : "SFX ON";
    }
    startGameplay(skipTutorial = false) {
      this.titleOverlay.classList.add("hidden");
      this.hudTop.classList.remove("hidden");
      this.hudBottom.classList.remove("hidden");
      this.sim.startNewRun();
      this.sliderWind.value = String(this.sim.windSpeedKms);
      this.sliderThermal.value = String(this.sim.thermalFlowPct);
      if (!skipTutorial && !this.tutorialCompleted) {
        this.tutorialIndex = 0;
        this.activeModal = "tutorial";
        this.sim.paused = false;
        this.tutorialDock.classList.remove("hidden");
        this.renderTutorialStep();
      } else {
        this.sim.paused = false;
        this.activeModal = "none";
      }
    }
    renderTutorialStep() {
      const step = TUTORIAL_STEPS[this.tutorialIndex];
      this.tutStepTag.textContent = `INTERACTIVE BRIEFING \u2022 STEP ${this.tutorialIndex + 1} OF ${TUTORIAL_STEPS.length}`;
      this.tutTitle.textContent = step.title;
      this.tutBody.textContent = step.body;
      this.tutPlain.innerHTML = `<strong>Key Idea:</strong> ${step.plainLanguage}`;
      this.btnTutNext.textContent = step.cta;
    }
    finishTutorial() {
      this.tutorialCompleted = true;
      this.tutorialDock.classList.add("hidden");
      this.activeModal = "none";
      this.sim.paused = false;
      this.onSaveRequest();
      this.flushConceptQueue();
    }
    queueConcept(conceptId, forceShow = false) {
      if (!CONCEPTS[conceptId]) return;
      if (!forceShow && this.seenConcepts.has(conceptId)) return;
      this.seenConcepts.add(conceptId);
      if (!this.conceptQueue.includes(conceptId)) {
        this.conceptQueue.push(conceptId);
      }
      this.flushConceptQueue();
    }
    flushConceptQueue() {
      if (this.activeModal !== "none" || this.conceptQueue.length === 0) return;
      const nextId = this.conceptQueue.shift();
      const concept = CONCEPTS[nextId];
      if (!concept) return;
      this.activeModal = "concept";
      this.sim.paused = true;
      this.conceptTag.textContent = concept.tag;
      this.conceptTitle.textContent = concept.title;
      this.conceptBody.textContent = concept.body;
      this.conceptPlain.innerHTML = `<strong>Accessible Science:</strong> ${concept.plainLanguage}`;
      this.conceptRealWorld.innerHTML = `<strong>Real-World Connection:</strong> ${concept.realWorld}`;
      this.conceptModal.classList.remove("hidden");
    }
    closeConceptModal() {
      this.conceptModal.classList.add("hidden");
      this.activeModal = "none";
      if (this.conceptQueue.length > 0) {
        this.flushConceptQueue();
      } else {
        this.sim.paused = false;
      }
    }
    openGlossary() {
      if (this.activeModal === "end") return;
      this.sim.paused = true;
      this.glossaryModal.classList.remove("hidden");
    }
    closeGlossary() {
      this.glossaryModal.classList.add("hidden");
      if (this.activeModal === "none") {
        this.sim.paused = false;
      }
    }
    showEndModal(reason) {
      const snap = this.sim.getSnapshot();
      this.activeModal = "end";
      this.conceptModal.classList.add("hidden");
      this.tutorialDock.classList.add("hidden");
      this.glossaryModal.classList.add("hidden");
      this.endTag.textContent = snap.masteryAchieved ? "EXOPLANET CLIMATOLOGY MASTERY" : "ATMOSPHERIC MODEL DIVERGED";
      this.endTitle.textContent = snap.masteryAchieved ? "KELT-9b Fully Modeled!" : "Thermal Swing Exceeded Limits";
      this.endBody.textContent = reason;
      this.endScore.textContent = String(snap.score);
      this.endBest.textContent = String(snap.highScore);
      this.endStage.textContent = `${snap.stageIndex + 1}/${STAGES.length}`;
      this.endModal.classList.remove("hidden");
    }
    sync(snap) {
      if (snap.screen === "title") return;
      const stage = STAGES[snap.stageIndex] ?? STAGES[0];
      this.stageBadge.textContent = stage.shortLabel;
      this.stageName.textContent = snap.masteryAchieved ? `${stage.name} \u2022 MASTERED` : stage.name;
      this.researchFill.style.width = `${snap.researchProgress}%`;
      this.researchPct.textContent = snap.masteryAchieved ? "MAX DATA" : `${snap.researchProgress}% DATA`;
      this.scoreVal.textContent = String(snap.score);
      this.valDay.textContent = `${snap.daysideTempC.toLocaleString()}\xB0C`;
      const dayPct = Math.max(15, Math.min(100, (snap.daysideTempC - 3500) / 1300 * 100));
      this.barDay.style.width = `${dayPct}%`;
      this.valNight.textContent = `${snap.nightsideTempC.toLocaleString()}\xB0C`;
      const nightPct = Math.max(15, Math.min(100, (snap.nightsideTempC - 1800) / 1800 * 100));
      this.barNight.style.width = `${nightPct}%`;
      this.valSwing.textContent = `${snap.tempSwingC.toLocaleString()}\xB0C`;
      const swingGood = snap.tempSwingC <= snap.targetSwingMaxC + (snap.hasGcmTrim ? 110 : 0);
      const swingPct = Math.max(10, Math.min(100, snap.tempSwingC / 2400 * 100));
      this.barSwing.style.width = `${swingPct}%`;
      this.barSwing.style.background = swingGood ? "#46f2b4" : "#ff4f79";
      this.subSwing.textContent = `Target: < ${snap.targetSwingMaxC.toLocaleString()}\xB0C`;
      this.cardSwing.classList.toggle("good", swingGood);
      this.cardSwing.classList.toggle("alert", !swingGood);
      this.valRatio.textContent = `${snap.h2Percent}% / ${snap.atom2HPercent}%`;
      this.barH2.style.width = `${snap.h2Percent}%`;
      this.bar2H.style.width = `${snap.atom2HPercent}%`;
      this.valStability.textContent = `${snap.stability}%`;
      this.barStability.style.width = `${snap.stability}%`;
      const stabLow = snap.stability < 40;
      this.barStability.style.background = stabLow ? "#ff4f79" : snap.stability < 70 ? "#ffbe4f" : "#46f2b4";
      this.subStability.textContent = stabLow ? "CRITICAL! Balance \u0394T" : swingGood ? "Model Balanced (+Data)" : "Swing High \u2014 Tune Sliders";
      this.cardStability.classList.toggle("alert", stabLow);
      this.cardStability.classList.toggle("good", !stabLow && swingGood);
      if (snap.vortices.length > 0 || snap.turbulenceLevel > 0.45) {
        this.alertBanner.classList.remove("hidden");
        this.alertBanner.textContent = snap.hasMagDamper ? "\u26A1 SUPERSONIC TURBULENCE! TAP VORTEX OR HIT MAG-DAMPER!" : "\u26A1 SUPERSONIC TURBULENCE! TAP SWIRLING VORTEX OR ADJUST WINDS!";
      } else {
        this.alertBanner.classList.add("hidden");
      }
      if (document.activeElement !== this.sliderWind) {
        this.sliderWind.value = String(snap.windSpeedKms);
      }
      if (document.activeElement !== this.sliderThermal) {
        this.sliderThermal.value = String(snap.thermalFlowPct);
      }
      this.readoutWind.textContent = `${snap.windSpeedKms.toFixed(1)} km/s`;
      this.readoutThermal.textContent = `${snap.thermalFlowPct}%`;
      if (snap.hasPhaseMarkers) {
        this.targetWind.classList.remove("hidden");
        this.targetThermal.classList.remove("hidden");
        const windPct = (snap.optimalWindKms - 1) / 11 * 100;
        const thermalPct = (snap.optimalThermalPct - 10) / 90 * 100;
        this.targetWind.style.left = `${windPct}%`;
        this.targetThermal.style.left = `${thermalPct}%`;
      } else {
        this.targetWind.classList.add("hidden");
        this.targetThermal.classList.add("hidden");
      }
      if (!snap.hasMagDamper) {
        this.btnDamper.disabled = true;
        this.btnDamper.textContent = "MAG-DAMPER (STAGE 3)";
        this.toolStatus.textContent = snap.hasPhaseMarkers ? "Active: Phase-Curve Markers" : "Stage 2: Phase-Curve Markers";
      } else if (snap.damperCooldown > 0) {
        this.btnDamper.disabled = true;
        this.btnDamper.textContent = `RECHARGING (${Math.ceil(snap.damperCooldown)}s)`;
        this.toolStatus.textContent = snap.hasGcmTrim ? "Active: 3D GCM Auto-Trim" : "Active: Magnetic Damper";
      } else {
        this.btnDamper.disabled = false;
        this.btnDamper.textContent = "\u26A1 FIRE MAG-DAMPER";
        this.toolStatus.textContent = snap.hasGcmTrim ? "Active: 3D GCM Auto-Trim" : "Ready (Spacebar or Tap)";
      }
    }
  };

  // src/main.ts
  var SAVE_KEY = "kelt9b_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    highestStage: 1,
    seenConcepts: [],
    tutorialCompleted: false
  };
  async function hydrateSave() {
    const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(raw?.highScore) ? Number(raw.highScore) : 0,
      highestStage: Number.isFinite(raw?.highestStage) ? Number(raw.highestStage) : 1,
      seenConcepts: Array.isArray(raw?.seenConcepts) ? raw.seenConcepts : [],
      tutorialCompleted: Boolean(raw?.tutorialCompleted)
    };
  }
  async function bootstrap() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const saved = await hydrateSave();
    const sim = new SimulationEngine(saved.highScore);
    const audio = new GameAudio();
    void audio.preload();
    const buildSaveSnapshot = () => ({
      schemaVersion: 1,
      highScore: Math.max(saved.highScore, Math.floor(sim.highScore)),
      highestStage: Math.max(saved.highestStage, sim.stageIndex + 1),
      seenConcepts: ui.getSeenConcepts(),
      tutorialCompleted: ui.isTutorialCompleted()
    });
    const persistNow = () => {
      void saveState(SAVE_KEY, buildSaveSnapshot());
    };
    const ui = new UIManager(
      sim,
      audio,
      persistNow,
      saved.seenConcepts,
      saved.tutorialCompleted
    );
    registerAutoSave(() => buildSaveSnapshot(), { intervalMs: 12e3, key: SAVE_KEY });
    const planetScene = new PlanetScene(sim, () => ui.markSceneReady());
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#040814",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [planetScene]
    };
    const game = new import_phaser2.default.Game(config);
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          sim.paused = true;
        });
        canvas.addEventListener("webglcontextrestored", () => {
          sim.paused = false;
        });
      }
    });
    window.addEventListener("keydown", (e) => {
      if (sim.screen !== "playing" || sim.paused) return;
      if (e.code === "ArrowLeft" || e.code === "KeyA") {
        sim.setWindSpeed(sim.windSpeedKms - 0.3);
      } else if (e.code === "ArrowRight" || e.code === "KeyD") {
        sim.setWindSpeed(sim.windSpeedKms + 0.3);
      } else if (e.code === "ArrowDown" || e.code === "KeyS") {
        sim.setThermalFlow(sim.thermalFlowPct - 3);
      } else if (e.code === "ArrowUp" || e.code === "KeyW") {
        sim.setThermalFlow(sim.thermalFlowPct + 3);
      } else if (e.code === "Space") {
        e.preventDefault();
        if (sim.fireMagneticDamper()) {
          audio.playDamperPulse();
        }
      } else if (e.code === "KeyM") {
        audio.toggleMute();
      }
    });
    let lastTs = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1e3));
      lastTs = now;
      sim.step(dt);
      ui.sync(sim.getSnapshot());
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    window.game = {
      get state() {
        const snap = sim.getSnapshot();
        return {
          screen: snap.screen,
          score: snap.score,
          lives: Math.max(0, Math.ceil(snap.stability / 25)),
          stage: snap.stageIndex + 1,
          stability: snap.stability,
          daysideTempC: snap.daysideTempC,
          nightsideTempC: snap.nightsideTempC,
          tempSwingC: snap.tempSwingC,
          researchProgress: snap.researchProgress,
          turbulenceLevel: snap.turbulenceLevel,
          player: {
            windSpeedKms: snap.windSpeedKms,
            thermalFlowPct: snap.thermalFlowPct
          }
        };
      },
      sim(seconds) {
        const stepSize = 1 / 60;
        const steps = Math.max(1, Math.round(seconds / stepSize));
        for (let i = 0; i < steps; i++) {
          sim.step(stepSize);
        }
        ui.sync(sim.getSnapshot());
      },
      pause() {
        sim.paused = true;
      },
      resume() {
        sim.paused = false;
      },
      setControls(windSpeedKms, thermalFlowPct) {
        sim.setWindSpeed(windSpeedKms);
        sim.setThermalFlow(thermalFlowPct);
        ui.sync(sim.getSnapshot());
      },
      triggerTurbulence() {
        sim.spawnTurbulenceVortex(0.85);
        ui.sync(sim.getSnapshot());
      },
      fireDamper() {
        return sim.fireMagneticDamper();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVJaYUkyWS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvUGxhbmV0U2NlbmUudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvY29udGVudC50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBHYW1lQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IFBsYW5ldFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvUGxhbmV0U2NlbmUnO1xuaW1wb3J0IHsgU2ltdWxhdGlvbkVuZ2luZSB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgVUlNYW5hZ2VyIH0gZnJvbSAnLi91aSc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2tlbHQ5Yl9zYXZlX3YxJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICBoaWdoZXN0U3RhZ2U6IDEsXG4gIHNlZW5Db25jZXB0czogW10sXG4gIHR1dG9yaWFsQ29tcGxldGVkOiBmYWxzZSxcbn07XG5cbmFzeW5jIGZ1bmN0aW9uIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+PihTQVZFX0tFWSwgREVGQVVMVF9TQVZFKTtcbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdz8uaGlnaFNjb3JlKSA/IE51bWJlcihyYXcuaGlnaFNjb3JlKSA6IDAsXG4gICAgaGlnaGVzdFN0YWdlOiBOdW1iZXIuaXNGaW5pdGUocmF3Py5oaWdoZXN0U3RhZ2UpID8gTnVtYmVyKHJhdy5oaWdoZXN0U3RhZ2UpIDogMSxcbiAgICBzZWVuQ29uY2VwdHM6IEFycmF5LmlzQXJyYXkocmF3Py5zZWVuQ29uY2VwdHMpID8gcmF3LnNlZW5Db25jZXB0cyA6IFtdLFxuICAgIHR1dG9yaWFsQ29tcGxldGVkOiBCb29sZWFuKHJhdz8udHV0b3JpYWxDb21wbGV0ZWQpLFxuICB9O1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIHRyeSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIENvbnRpbnVlIGV2ZW4gaWYgZm9udCByZWFkaW5lc3MgcmVqZWN0c1xuICB9XG5cbiAgY29uc3Qgc2F2ZWQgPSBhd2FpdCBoeWRyYXRlU2F2ZSgpO1xuICBjb25zdCBzaW0gPSBuZXcgU2ltdWxhdGlvbkVuZ2luZShzYXZlZC5oaWdoU2NvcmUpO1xuICBjb25zdCBhdWRpbyA9IG5ldyBHYW1lQXVkaW8oKTtcbiAgdm9pZCBhdWRpby5wcmVsb2FkKCk7XG5cbiAgY29uc3QgYnVpbGRTYXZlU25hcHNob3QgPSAoKTogU2F2ZURhdGEgPT4gKHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGhpZ2hTY29yZTogTWF0aC5tYXgoc2F2ZWQuaGlnaFNjb3JlLCBNYXRoLmZsb29yKHNpbS5oaWdoU2NvcmUpKSxcbiAgICBoaWdoZXN0U3RhZ2U6IE1hdGgubWF4KHNhdmVkLmhpZ2hlc3RTdGFnZSwgc2ltLnN0YWdlSW5kZXggKyAxKSxcbiAgICBzZWVuQ29uY2VwdHM6IHVpLmdldFNlZW5Db25jZXB0cygpLFxuICAgIHR1dG9yaWFsQ29tcGxldGVkOiB1aS5pc1R1dG9yaWFsQ29tcGxldGVkKCksXG4gIH0pO1xuXG4gIGNvbnN0IHBlcnNpc3ROb3cgPSAoKSA9PiB7XG4gICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIGJ1aWxkU2F2ZVNuYXBzaG90KCkpO1xuICB9O1xuXG4gIGNvbnN0IHVpID0gbmV3IFVJTWFuYWdlcihcbiAgICBzaW0sXG4gICAgYXVkaW8sXG4gICAgcGVyc2lzdE5vdyxcbiAgICBzYXZlZC5zZWVuQ29uY2VwdHMsXG4gICAgc2F2ZWQudHV0b3JpYWxDb21wbGV0ZWRcbiAgKTtcblxuICByZWdpc3RlckF1dG9TYXZlKCgpID0+IGJ1aWxkU2F2ZVNuYXBzaG90KCksIHsgaW50ZXJ2YWxNczogMTIwMDAsIGtleTogU0FWRV9LRVkgfSk7XG5cbiAgY29uc3QgcGxhbmV0U2NlbmUgPSBuZXcgUGxhbmV0U2NlbmUoc2ltLCAoKSA9PiB1aS5tYXJrU2NlbmVSZWFkeSgpKTtcblxuICBjb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNDA4MTQnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbcGxhbmV0U2NlbmVdLFxuICB9O1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuICBnYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgc2ltLnBhdXNlZCA9IHRydWU7XG4gICAgICB9KTtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRyZXN0b3JlZCcsICgpID0+IHtcbiAgICAgICAgc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgZm9yIGRlc2t0b3AgYWNjZXNzaWJpbGl0eVxuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgaWYgKHNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBzaW0ucGF1c2VkKSByZXR1cm47XG4gICAgaWYgKGUuY29kZSA9PT0gJ0Fycm93TGVmdCcgfHwgZS5jb2RlID09PSAnS2V5QScpIHtcbiAgICAgIHNpbS5zZXRXaW5kU3BlZWQoc2ltLndpbmRTcGVlZEttcyAtIDAuMyk7XG4gICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdBcnJvd1JpZ2h0JyB8fCBlLmNvZGUgPT09ICdLZXlEJykge1xuICAgICAgc2ltLnNldFdpbmRTcGVlZChzaW0ud2luZFNwZWVkS21zICsgMC4zKTtcbiAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93RG93bicgfHwgZS5jb2RlID09PSAnS2V5UycpIHtcbiAgICAgIHNpbS5zZXRUaGVybWFsRmxvdyhzaW0udGhlcm1hbEZsb3dQY3QgLSAzKTtcbiAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93VXAnIHx8IGUuY29kZSA9PT0gJ0tleVcnKSB7XG4gICAgICBzaW0uc2V0VGhlcm1hbEZsb3coc2ltLnRoZXJtYWxGbG93UGN0ICsgMyk7XG4gICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGlmIChzaW0uZmlyZU1hZ25ldGljRGFtcGVyKCkpIHtcbiAgICAgICAgYXVkaW8ucGxheURhbXBlclB1bHNlKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlNJykge1xuICAgICAgYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gTWFpbiA2MCBIeiBzaW11bGF0aW9uICsgVUkgc3luYyBsb29wIGRyaXZlbiBieSByZXF1ZXN0QW5pbWF0aW9uRnJhbWVcbiAgbGV0IGxhc3RUcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICBjb25zdCB0aWNrID0gKG5vdzogbnVtYmVyKSA9PiB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCAobm93IC0gbGFzdFRzKSAvIDEwMDApKTtcbiAgICBsYXN0VHMgPSBub3c7XG4gICAgc2ltLnN0ZXAoZHQpO1xuICAgIHVpLnN5bmMoc2ltLmdldFNuYXBzaG90KCkpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgfTtcbiAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmdcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgY29uc3Qgc25hcCA9IHNpbS5nZXRTbmFwc2hvdCgpO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuOiBzbmFwLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IHNuYXAuc2NvcmUsXG4gICAgICAgIGxpdmVzOiBNYXRoLm1heCgwLCBNYXRoLmNlaWwoc25hcC5zdGFiaWxpdHkgLyAyNSkpLFxuICAgICAgICBzdGFnZTogc25hcC5zdGFnZUluZGV4ICsgMSxcbiAgICAgICAgc3RhYmlsaXR5OiBzbmFwLnN0YWJpbGl0eSxcbiAgICAgICAgZGF5c2lkZVRlbXBDOiBzbmFwLmRheXNpZGVUZW1wQyxcbiAgICAgICAgbmlnaHRzaWRlVGVtcEM6IHNuYXAubmlnaHRzaWRlVGVtcEMsXG4gICAgICAgIHRlbXBTd2luZ0M6IHNuYXAudGVtcFN3aW5nQyxcbiAgICAgICAgcmVzZWFyY2hQcm9ncmVzczogc25hcC5yZXNlYXJjaFByb2dyZXNzLFxuICAgICAgICB0dXJidWxlbmNlTGV2ZWw6IHNuYXAudHVyYnVsZW5jZUxldmVsLFxuICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICB3aW5kU3BlZWRLbXM6IHNuYXAud2luZFNwZWVkS21zLFxuICAgICAgICAgIHRoZXJtYWxGbG93UGN0OiBzbmFwLnRoZXJtYWxGbG93UGN0LFxuICAgICAgICB9LFxuICAgICAgfTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBTaXplID0gMSAvIDYwO1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgLyBzdGVwU2l6ZSkpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNpbS5zdGVwKHN0ZXBTaXplKTtcbiAgICAgIH1cbiAgICAgIHVpLnN5bmMoc2ltLmdldFNuYXBzaG90KCkpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzaW0ucGF1c2VkID0gdHJ1ZTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNpbS5wYXVzZWQgPSBmYWxzZTtcbiAgICB9LFxuICAgIHNldENvbnRyb2xzKHdpbmRTcGVlZEttczogbnVtYmVyLCB0aGVybWFsRmxvd1BjdDogbnVtYmVyKSB7XG4gICAgICBzaW0uc2V0V2luZFNwZWVkKHdpbmRTcGVlZEttcyk7XG4gICAgICBzaW0uc2V0VGhlcm1hbEZsb3codGhlcm1hbEZsb3dQY3QpO1xuICAgICAgdWkuc3luYyhzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgfSxcbiAgICB0cmlnZ2VyVHVyYnVsZW5jZSgpIHtcbiAgICAgIHNpbS5zcGF3blR1cmJ1bGVuY2VWb3J0ZXgoMC44NSk7XG4gICAgICB1aS5zeW5jKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICB9LFxuICAgIGZpcmVEYW1wZXIoKSB7XG4gICAgICByZXR1cm4gc2ltLmZpcmVNYWduZXRpY0RhbXBlcigpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdHN0cmFwKCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgR2FtZUF1ZGlvIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM4LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdrZWx0OWJfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA1NSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2Nvc21pY19iZ20ubXAzJyxcbiAgICAgIGxpZ2h0bmluZzogJ2Fzc2V0cy9hdWRpby9zZnhfbGlnaHRuaW5nLndhdicsXG4gICAgICB1bmxvY2s6ICdhc3NldHMvYXVkaW8vc2Z4X3VubG9jay53YXYnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgICBwdWxzZTogJ2Fzc2V0cy9hdWRpby9zZnhfcHVsc2Uud2F2JyxcbiAgICAgIHRpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X3RpY2sud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIXRoaXMuYXVkaW8uaXNNdXRlZCgpICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIHBsYXlDbGljaygpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNTUsIGppdHRlcjogMC4wNCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2xpZGVyVGljaygpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3RpY2snLCB7IHZvbHVtZTogMC4yOCwgaml0dGVyOiAwLjA4LCBtaW5HYXBNczogNzUgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVVubG9jaygpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VubG9jaycsIHsgdm9sdW1lOiAwLjc1IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlEYW1wZXJQdWxzZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3B1bHNlJywgeyB2b2x1bWU6IDAuNzIgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUxpZ2h0bmluZ0J1cnN0KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnbGlnaHRuaW5nJywgeyB2b2x1bWU6IDAuNzgsIGppdHRlcjogMC4wOCwgbWluR2FwTXM6IDIyMCB9KTtcbiAgICB0aGlzLnBsYXlTdGF0aWNDcmFja2xlU3ludGgoKTtcbiAgfVxuXG4gIC8qKiBMYXllcmVkIFdlYkF1ZGlvIGNyYWNrbGUgb24gdGhlIHNoYXJlZCBzZnhHYWluIGJ1cyBmb3IgZXh0cmEgZWxlY3RyaWMgcHVuY2ggKi9cbiAgcHJpdmF0ZSBwbGF5U3RhdGljQ3JhY2tsZVN5bnRoKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBidXMgPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWJ1cyB8fCB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTQwMCwgbm93KTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgxODAsIG5vdyArIDAuMTYpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTIsIG5vdyk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xOCk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChidXMpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgICBvc2Muc3RvcChub3cgKyAwLjE5KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBXZWJBdWRpbyBzdGF0ZSBlZGdlIGNhc2VzXG4gICAgfVxuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBTaW11bGF0aW9uRW5naW5lIH0gZnJvbSAnLi4vc2ltdWxhdGlvbic7XG5cbmludGVyZmFjZSBQbGFzbWFQYXJ0aWNsZSB7XG4gIC8qKiBOb3JtYWxpemVkIHByb2dyZXNzIGFsb25nIHN0cmVhbWxpbmU6IDAgKGRheXNpZGUpIC0+IDEgKG5pZ2h0c2lkZSkgLT4gMiAocmV0dXJuKSAqL1xuICB0OiBudW1iZXI7XG4gIC8qKiBMYXRpdHVkZSBiYW5kIC0xLi4xICovXG4gIGJhbmQ6IG51bWJlcjtcbiAgLyoqIEluZGl2aWR1YWwgc3BlZWQgbXVsdGlwbGllciAqL1xuICBzcGVlZE11bDogbnVtYmVyO1xuICAvKiogMCA9IEgyIHBhaXIsIDEgPSAySCBiYXJlIGF0b20gKi9cbiAgaXNBdG9tOiBib29sZWFuO1xuICAvKiogRmxhc2ggdGltZXIgZm9yIGRpc3NvY2lhdGlvbi9yZWNvbWJpbmF0aW9uIHNwYXJrICovXG4gIGZsYXNoOiBudW1iZXI7XG4gIC8qKiBMYXRlcmFsIGppdHRlciBmcm9tIHR1cmJ1bGVuY2UgKi9cbiAgaml0dGVyUGhhc2U6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIExpZ2h0bmluZ0JvbHQge1xuICBwb2ludHM6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfVtdO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgUGxhbmV0U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNpbSE6IFNpbXVsYXRpb25FbmdpbmU7XG4gIHByaXZhdGUgb25TY2VuZVJlYWR5PzogKCkgPT4gdm9pZDtcblxuICBwcml2YXRlIGJnSW1hZ2U/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc3RhclNwcml0ZT86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwbGFuZXRTcHJpdGU/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG5cbiAgcHJpdmF0ZSBmeFVuZGVyPzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4T3Zlcj86IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzdGF0aWNPdmVybGF5PzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgZGF5TGFiZWw/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBuaWdodExhYmVsPzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3RhckxhYmVsPzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBwbGFuZXRYID0gNjQwO1xuICBwcml2YXRlIHBsYW5ldFkgPSAzNjA7XG4gIHByaXZhdGUgcGxhbmV0UmFkaXVzID0gMTUwO1xuICBwcml2YXRlIHN0YXJYID0gMTEwO1xuICBwcml2YXRlIHN0YXJZID0gMzYwO1xuICBwcml2YXRlIHN0YXJSYWRpdXMgPSAxMjA7XG5cbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IFBsYXNtYVBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBib2x0czogTGlnaHRuaW5nQm9sdFtdID0gW107XG4gIHByaXZhdGUgZGFtcGVyV2F2ZVJhZGl1cyA9IC0xO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3Ioc2ltPzogU2ltdWxhdGlvbkVuZ2luZSwgb25TY2VuZVJlYWR5PzogKCkgPT4gdm9pZCkge1xuICAgIHN1cGVyKHsga2V5OiAnUGxhbmV0U2NlbmUnIH0pO1xuICAgIGlmIChzaW0pIHRoaXMuc2ltID0gc2ltO1xuICAgIGlmIChvblNjZW5lUmVhZHkpIHRoaXMub25TY2VuZVJlYWR5ID0gb25TY2VuZVJlYWR5O1xuICB9XG5cbiAgcHVibGljIGluaXQoZGF0YT86IHsgc2ltPzogU2ltdWxhdGlvbkVuZ2luZTsgb25SZWFkeT86ICgpID0+IHZvaWQgfSk6IHZvaWQge1xuICAgIGlmIChkYXRhPy5zaW0pIHRoaXMuc2ltID0gZGF0YS5zaW07XG4gICAgaWYgKGRhdGE/Lm9uUmVhZHkpIHRoaXMub25TY2VuZVJlYWR5ID0gZGF0YS5vblJlYWR5O1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzcGFjZV9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvc3BhY2VfYmFja2Ryb3AucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdrZWx0OWInLCAnYXNzZXRzL3Nwcml0ZXMva2VsdDliX3BsYW5ldC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Ffc3RhcicsICdhc3NldHMvc3ByaXRlcy9hX3R5cGVfc3Rhci5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3NwYWNlX2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIHRoaXMuZnhVbmRlciA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG5cbiAgICB0aGlzLnN0YXJTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdhX3N0YXInKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgzKTtcblxuICAgIHRoaXMucGxhbmV0U3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAna2VsdDliJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoNCk7XG5cbiAgICB0aGlzLmZ4T3ZlciA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5zdGF0aWNPdmVybGF5ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg4KTtcblxuICAgIGNvbnN0IGxhYmVsU3R5bGU6IFBoYXNlci5UeXBlcy5HYW1lT2JqZWN0cy5UZXh0LlRleHRTdHlsZSA9IHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2VhZjhmZicsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDYsIDE1LCAzNCwgMC43MiknLFxuICAgICAgcGFkZGluZzogeyB4OiA3LCB5OiAzIH0sXG4gICAgfTtcblxuICAgIHRoaXMuZGF5TGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0RBWVNJREUgXHUyMDIyIEhcdTIwODIgXHUyMTkyIDJIJywgbGFiZWxTdHlsZSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoNyk7XG5cbiAgICB0aGlzLm5pZ2h0TGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ05JR0hUU0lERSBcdTIwMjIgMkggXHUyMTkyIEhcdTIwODInLCBsYWJlbFN0eWxlKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCg3KTtcblxuICAgIHRoaXMuc3RhckxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdLRUxULTkgKEEtVFlQRSBTVEFSKScsIHtcbiAgICAgICAgLi4ubGFiZWxTdHlsZSxcbiAgICAgICAgY29sb3I6ICcjYThmMGZmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDcpO1xuXG4gICAgLy8gSW5pdGlhbGl6ZSBwb29sZWQgaHlkcm9nZW4gcGFydGljbGVzXG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDExMDsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gKGkgLyAxMTApICogMi4wO1xuICAgICAgY29uc3QgYmFuZCA9ICgoaSAqIDM3KSAlIDEwMCkgLyA1MCAtIDE7IC8vIC0xLi4xXG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgdCxcbiAgICAgICAgYmFuZDogYmFuZCAqIDAuODQsXG4gICAgICAgIHNwZWVkTXVsOiAwLjc4ICsgKChpICogMTkpICUgNDUpIC8gMTAwLFxuICAgICAgICBpc0F0b206IHQgPCAxLjAsXG4gICAgICAgIGZsYXNoOiAwLFxuICAgICAgICBqaXR0ZXJQaGFzZTogaSAqIDEuNyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIENsaWNrIC8gdGFwIG9uIGNhbnZhcyB0byBkaXNwZXJzZSBzdXBlcnNvbmljIHR1cmJ1bGVuY2Ugdm9ydGljZXMhXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5zaW0gfHwgdGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zaW0ucGF1c2VkKSByZXR1cm47XG4gICAgICBjb25zdCBzbmFwID0gdGhpcy5zaW0uZ2V0U25hcHNob3QoKTtcbiAgICAgIGZvciAoY29uc3QgdiBvZiBzbmFwLnZvcnRpY2VzKSB7XG4gICAgICAgIGNvbnN0IHZ4ID0gdGhpcy5wbGFuZXRYICsgTWF0aC5jb3Modi5hbmdsZSkgKiAodGhpcy5wbGFuZXRSYWRpdXMgKiB2LnJhZGl1c0ZyYWMpO1xuICAgICAgICBjb25zdCB2eSA9IHRoaXMucGxhbmV0WSArIE1hdGguc2luKHYuYW5nbGUpICogKHRoaXMucGxhbmV0UmFkaXVzICogdi5yYWRpdXNGcmFjKTtcbiAgICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4ocG9pbnRlci54LCBwb2ludGVyLnksIHZ4LCB2eSk7XG4gICAgICAgIGNvbnN0IGhpdFJhZGl1cyA9IE1hdGgubWF4KDQ0LCB0aGlzLnBsYW5ldFJhZGl1cyAqIDAuMjgpO1xuICAgICAgICBpZiAoZGlzdCA8PSBoaXRSYWRpdXMpIHtcbiAgICAgICAgICB0aGlzLnNpbS5kaXNwZXJzZVZvcnRleCh2LmlkKTtcbiAgICAgICAgICB0aGlzLnNwYXduU3BhcmtCdXJzdCh2eCwgdnkpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBMaXN0ZW4gdG8gc2ltdWxhdGlvbiB2aXN1YWwgYnVyc3RzXG4gICAgY29uc3Qgb25UdXJiID0gKCkgPT4ge1xuICAgICAgdGhpcy5zcGF3bkxpZ2h0bmluZ0JvbHRzKDMpO1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4/LnNoYWtlKDIyMCwgMC4wMDYpO1xuICAgIH07XG4gICAgY29uc3Qgb25EYW1wZXIgPSAoKSA9PiB7XG4gICAgICB0aGlzLmRhbXBlcldhdmVSYWRpdXMgPSAxMDtcbiAgICB9O1xuICAgIHRoaXMuc2ltLm9uKCd0dXJidWxlbmNlSGl0Jywgb25UdXJiKTtcbiAgICB0aGlzLnNpbS5vbignZGFtcGVyRmlyZWQnLCBvbkRhbXBlcik7XG5cbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0U2NlbmUoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMubGF5b3V0U2NlbmUodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgICAgdGhpcy5zaW0ub2ZmKCd0dXJidWxlbmNlSGl0Jywgb25UdXJiKTtcbiAgICAgIHRoaXMuc2ltLm9mZignZGFtcGVyRmlyZWQnLCBvbkRhbXBlcik7XG4gICAgfSk7XG5cbiAgICB0aGlzLm9uU2NlbmVSZWFkeT8uKCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFNjZW5lKHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJnSW1hZ2UgfHwgIXRoaXMucGxhbmV0U3ByaXRlIHx8ICF0aGlzLnN0YXJTcHJpdGUpIHJldHVybjtcblxuICAgIC8vIENvdmVyLXNjYWxlIHNwYWNlIGJhY2tkcm9wXG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyAyMDQ4LCBoIC8gMTAyNCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IGggPiB3ICogMS4xO1xuICAgIGNvbnN0IGlzU2hvcnRMYW5kc2NhcGUgPSBoIDwgNDYwO1xuXG4gICAgLy8gUmVzZXJ2ZSB2ZXJ0aWNhbCBzcGFjZSBmb3IgdG9wIHRlbGVtZXRyeSBhbmQgYm90dG9tIHNsaWRlciBkZWNrXG4gICAgY29uc3QgdG9wUmVzZXJ2ZSA9IGlzUG9ydHJhaXQgPyAxOTAgOiBpc1Nob3J0TGFuZHNjYXBlID8gOTIgOiAxNDg7XG4gICAgY29uc3QgYm90dG9tUmVzZXJ2ZSA9IGlzUG9ydHJhaXQgPyAyMTAgOiBpc1Nob3J0TGFuZHNjYXBlID8gMTA1IDogMTM4O1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDE0MCwgaCAtIHRvcFJlc2VydmUgLSBib3R0b21SZXNlcnZlKTtcbiAgICBjb25zdCBjZW50ZXJZID0gdG9wUmVzZXJ2ZSArIGF2YWlsSCAqIDAuNTtcblxuICAgIHRoaXMucGxhbmV0UmFkaXVzID0gTWF0aC5taW4oYXZhaWxIICogMC40NCwgdyAqIChpc1BvcnRyYWl0ID8gMC4zNCA6IDAuMjIpKTtcbiAgICB0aGlzLnBsYW5ldFggPSBpc1BvcnRyYWl0ID8gdyAqIDAuNTQgOiB3ICogMC41NTtcbiAgICB0aGlzLnBsYW5ldFkgPSBjZW50ZXJZO1xuXG4gICAgLy8gS0VMVC05YiB0ZXh0dXJlIGlzIDUxMng1MTIgd2l0aCBvcGFxdWUgYm9keSBkaWFtZXRlciB+NDgwcHhcbiAgICBjb25zdCBwbGFuZXRTY2FsZSA9ICh0aGlzLnBsYW5ldFJhZGl1cyAqIDIpIC8gNDgwO1xuICAgIHRoaXMucGxhbmV0U3ByaXRlLnNldFBvc2l0aW9uKHRoaXMucGxhbmV0WCwgdGhpcy5wbGFuZXRZKS5zZXRTY2FsZShwbGFuZXRTY2FsZSk7XG5cbiAgICAvLyBCbGF6aW5nIEEtdHlwZSBzdGFyIHNpdHMgb24gdGhlIGxlZnQgc2lkZSBpcnJhZGlhdGluZyB0aGUgZGF5c2lkZVxuICAgIHRoaXMuc3RhclJhZGl1cyA9IE1hdGgubWF4KHRoaXMucGxhbmV0UmFkaXVzICogMC44NSwgTWF0aC5taW4odyAqIDAuMjIsIGF2YWlsSCAqIDAuNTIpKTtcbiAgICB0aGlzLnN0YXJYID0gaXNQb3J0cmFpdCA/IC10aGlzLnN0YXJSYWRpdXMgKiAwLjQ1IDogTWF0aC5tYXgodGhpcy5zdGFyUmFkaXVzICogMC4yNSwgdyAqIDAuMDgpO1xuICAgIHRoaXMuc3RhclkgPSBjZW50ZXJZO1xuICAgIGNvbnN0IHN0YXJTY2FsZSA9ICh0aGlzLnN0YXJSYWRpdXMgKiAyKSAvIDM5NjtcbiAgICB0aGlzLnN0YXJTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5zdGFyWCwgdGhpcy5zdGFyWSkuc2V0U2NhbGUoc3RhclNjYWxlKTtcblxuICAgIC8vIFBvc2l0aW9uIGRpZWdldGljIGhlbWlzcGhlcmUgbGFiZWxzIGNsZWFubHkgYmVsb3cvYmVzaWRlIHBsYW5ldFxuICAgIGNvbnN0IGxhYmVsWSA9IHRoaXMucGxhbmV0WSArIHRoaXMucGxhbmV0UmFkaXVzICsgKGlzU2hvcnRMYW5kc2NhcGUgPyAxMiA6IDIwKTtcbiAgICBjb25zdCBsYWJlbE9mZnNldFggPSBNYXRoLm1heCg2NiwgdGhpcy5wbGFuZXRSYWRpdXMgKiAwLjY0KTtcbiAgICB0aGlzLmRheUxhYmVsPy5zZXRQb3NpdGlvbih0aGlzLnBsYW5ldFggLSBsYWJlbE9mZnNldFgsIGxhYmVsWSk7XG4gICAgdGhpcy5uaWdodExhYmVsPy5zZXRQb3NpdGlvbih0aGlzLnBsYW5ldFggKyBsYWJlbE9mZnNldFgsIGxhYmVsWSk7XG4gICAgdGhpcy5zdGFyTGFiZWw/LnNldFBvc2l0aW9uKFxuICAgICAgTWF0aC5tYXgoNzYsIHRoaXMuc3RhclggKyB0aGlzLnN0YXJSYWRpdXMgKiAwLjIpLFxuICAgICAgdGhpcy5zdGFyWSAtIHRoaXMuc3RhclJhZGl1cyAqIDAuNjVcbiAgICApO1xuICAgIHRoaXMuc3RhckxhYmVsPy5zZXRWaXNpYmxlKCFpc1BvcnRyYWl0ICYmICFpc1Nob3J0TGFuZHNjYXBlKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25MaWdodG5pbmdCb2x0cyhjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3Qgc3RhcnRYID0gdGhpcy5wbGFuZXRYICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogdGhpcy5wbGFuZXRSYWRpdXMgKiAxLjQ7XG4gICAgICBjb25zdCBzdGFydFkgPSB0aGlzLnBsYW5ldFkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiB0aGlzLnBsYW5ldFJhZGl1cyAqIDEuNDtcbiAgICAgIGNvbnN0IHB0czogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9W10gPSBbeyB4OiBzdGFydFgsIHk6IHN0YXJ0WSB9XTtcbiAgICAgIGxldCBjeCA9IHN0YXJ0WDtcbiAgICAgIGxldCBjeSA9IHN0YXJ0WTtcbiAgICAgIGNvbnN0IHNlZ3MgPSA2ICsgTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogNSk7XG4gICAgICBjb25zdCBhbmdsZSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGZvciAobGV0IHMgPSAwOyBzIDwgc2VnczsgcysrKSB7XG4gICAgICAgIGNvbnN0IHN0ZXAgPSAyMiArIE1hdGgucmFuZG9tKCkgKiA0MjtcbiAgICAgICAgY3ggPSBQaGFzZXIuTWF0aC5DbGFtcChjeCArIE1hdGguY29zKGFuZ2xlICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMS4zKSAqIHN0ZXAsIDEwLCB3IC0gMTApO1xuICAgICAgICBjeSA9IFBoYXNlci5NYXRoLkNsYW1wKGN5ICsgTWF0aC5zaW4oYW5nbGUgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxLjMpICogc3RlcCwgMTAsIGggLSAxMCk7XG4gICAgICAgIHB0cy5wdXNoKHsgeDogY3gsIHk6IGN5IH0pO1xuICAgICAgfVxuICAgICAgdGhpcy5ib2x0cy5wdXNoKHsgcG9pbnRzOiBwdHMsIGFscGhhOiAxLjAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNwYXJrQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmJvbHRzLnB1c2goe1xuICAgICAgcG9pbnRzOiBbXG4gICAgICAgIHsgeDogeCAtIDE4LCB5OiB5IC0gMTIgfSxcbiAgICAgICAgeyB4LCB5IH0sXG4gICAgICAgIHsgeDogeCArIDIwLCB5OiB5ICsgMTAgfSxcbiAgICAgIF0sXG4gICAgICBhbHBoYTogMC45LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YU1zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhTXMgLyAxMDAwKTtcbiAgICBpZiAoIXRoaXMuc2ltIHx8ICF0aGlzLmZ4VW5kZXIgfHwgIXRoaXMuZnhPdmVyIHx8ICF0aGlzLnN0YXRpY092ZXJsYXkpIHJldHVybjtcblxuICAgIGNvbnN0IHNuYXAgPSB0aGlzLnNpbS5nZXRTbmFwc2hvdCgpO1xuICAgIGNvbnN0IHQgPSBzbmFwLmVsYXBzZWRTZWM7XG5cbiAgICAvLyBHZW50bGUgc3RhciAmIHBsYW5ldCBwbGFzbWEgYnJlYXRoaW5nXG4gICAgY29uc3QgZmxhcmVQdWxzZSA9IDEgKyBzbmFwLnN0ZWxsYXJGbGFyZSAqIDAuMTQgKyBNYXRoLnNpbih0ICogMy4yKSAqIDAuMDE1O1xuICAgIGlmICh0aGlzLnN0YXJTcHJpdGUpIHtcbiAgICAgIGNvbnN0IGJhc2VTdGFyU2NhbGUgPSAodGhpcy5zdGFyUmFkaXVzICogMikgLyAzOTY7XG4gICAgICB0aGlzLnN0YXJTcHJpdGUuc2V0U2NhbGUoYmFzZVN0YXJTY2FsZSAqIGZsYXJlUHVsc2UpO1xuICAgICAgdGhpcy5zdGFyU3ByaXRlLnJvdGF0aW9uID0gdCAqIDAuMDQ7XG4gICAgfVxuXG4gICAgLy8gRHJhdyBzdGVsbGFyIHdpbmQgcmF5cyAmIGF0bW9zcGhlcmljIGNvcm9uYSB1bmRlciBzcHJpdGVzXG4gICAgdGhpcy5meFVuZGVyLmNsZWFyKCk7XG4gICAgY29uc3QgZmxhcmVBbHBoYSA9IFBoYXNlci5NYXRoLkNsYW1wKDAuMTYgKyBzbmFwLnN0ZWxsYXJGbGFyZSAqIDAuMjIsIDAuMDgsIDAuNDIpO1xuICAgIC8vIEZlYXRoZXJlZCBzdGFyIGNvcm9uYSBoYWxvXG4gICAgZm9yIChsZXQgciA9IDQ7IHIgPj0gMTsgci0tKSB7XG4gICAgICBjb25zdCBtdWx0ID0gMS4wNSArIHIgKiAwLjE0O1xuICAgICAgdGhpcy5meFVuZGVyLmZpbGxTdHlsZSgweDM4YjZmZiwgKGZsYXJlQWxwaGEgKiAwLjI0KSAvIHIpO1xuICAgICAgdGhpcy5meFVuZGVyLmZpbGxDaXJjbGUodGhpcy5zdGFyWCwgdGhpcy5zdGFyWSwgdGhpcy5zdGFyUmFkaXVzICogbXVsdCAqIGZsYXJlUHVsc2UpO1xuICAgIH1cblxuICAgIC8vIFNvbGFyIHJhZGlhdGlvbiBiZWFtcyBoaXR0aW5nIEtFTFQtOWIgZGF5c2lkZVxuICAgIGZvciAobGV0IGkgPSAtMzsgaSA8PSAzOyBpKyspIHtcbiAgICAgIGNvbnN0IHlPZmYgPSBpICogKHRoaXMucGxhbmV0UmFkaXVzICogMC4yNik7XG4gICAgICBjb25zdCB3YXZlID0gTWF0aC5zaW4odCAqIDQgKyBpICogMS4zKSAqIDg7XG4gICAgICB0aGlzLmZ4VW5kZXIubGluZVN0eWxlKDIuNSwgMHg3Y2U4ZmYsIDAuMTQgKyBmbGFyZUFscGhhICogMC4yOCk7XG4gICAgICB0aGlzLmZ4VW5kZXIuYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLmZ4VW5kZXIubW92ZVRvKHRoaXMuc3RhclggKyB0aGlzLnN0YXJSYWRpdXMgKiAwLjUsIHRoaXMuc3RhclkgKyB5T2ZmICogMC42NSk7XG4gICAgICB0aGlzLmZ4VW5kZXIubGluZVRvKHRoaXMucGxhbmV0WCAtIHRoaXMucGxhbmV0UmFkaXVzICogMC45NSwgdGhpcy5wbGFuZXRZICsgeU9mZiArIHdhdmUpO1xuICAgICAgdGhpcy5meFVuZGVyLnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBGZWF0aGVyZWQgcGxhbmV0IG91dGVyIHBsYXNtYSBhdG1vc3BoZXJlIGdsb3dcbiAgICBmb3IgKGxldCByID0gNDsgciA+PSAxOyByLS0pIHtcbiAgICAgIGNvbnN0IG11bHQgPSAxLjAyICsgciAqIDAuMDU1O1xuICAgICAgdGhpcy5meFVuZGVyLmZpbGxTdHlsZSgweDRmZDRmZiwgMC4wNjUgLyByKTtcbiAgICAgIHRoaXMuZnhVbmRlci5maWxsQ2lyY2xlKHRoaXMucGxhbmV0WCAtIHRoaXMucGxhbmV0UmFkaXVzICogMC4wNSwgdGhpcy5wbGFuZXRZLCB0aGlzLnBsYW5ldFJhZGl1cyAqIG11bHQpO1xuICAgICAgdGhpcy5meFVuZGVyLmZpbGxTdHlsZSgweDg4NTRmZiwgMC4wNTUgLyByKTtcbiAgICAgIHRoaXMuZnhVbmRlci5maWxsQ2lyY2xlKHRoaXMucGxhbmV0WCArIHRoaXMucGxhbmV0UmFkaXVzICogMC4wNSwgdGhpcy5wbGFuZXRZLCB0aGlzLnBsYW5ldFJhZGl1cyAqIG11bHQpO1xuICAgIH1cblxuICAgIC8vIERyYXcgc3VwZXJzb25pYyB3aW5kIHN0cmVhbWxpbmVzLCBIMiA8LT4gMkggcGFydGljbGVzLCBhbmQgdHVyYnVsZW5jZSB2b3J0aWNlcyBvdmVyIHBsYW5ldFxuICAgIHRoaXMuZnhPdmVyLmNsZWFyKCk7XG5cbiAgICAvLyBTdWJ0bGUgdGVybWluYXRvciBhcmNcbiAgICB0aGlzLmZ4T3Zlci5saW5lU3R5bGUoMiwgMHg3ZGY5ZmYsIDAuMjIpO1xuICAgIHRoaXMuZnhPdmVyLmJlZ2luUGF0aCgpO1xuICAgIHRoaXMuZnhPdmVyLm1vdmVUbyh0aGlzLnBsYW5ldFgsIHRoaXMucGxhbmV0WSAtIHRoaXMucGxhbmV0UmFkaXVzICogMC45Nik7XG4gICAgdGhpcy5meE92ZXIubGluZVRvKHRoaXMucGxhbmV0WCwgdGhpcy5wbGFuZXRZICsgdGhpcy5wbGFuZXRSYWRpdXMgKiAwLjk2KTtcbiAgICB0aGlzLmZ4T3Zlci5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBBbmltYXRlZCBzdXBlcnNvbmljIHdpbmQgcmliYm9ucyBhY3Jvc3MgdGhlIGdsb2JlXG4gICAgY29uc3Qgd2luZFNwZWVkTm9ybSA9IHNuYXAud2luZFNwZWVkS21zIC8gNi4wO1xuICAgIGNvbnN0IHR1cmIgPSBzbmFwLnR1cmJ1bGVuY2VMZXZlbDtcbiAgICBmb3IgKGxldCBiID0gLTM7IGIgPD0gMzsgYisrKSB7XG4gICAgICBjb25zdCBiYW5kRnJhYyA9IGIgKiAwLjI2O1xuICAgICAgY29uc3QgeUJhc2UgPSB0aGlzLnBsYW5ldFkgKyBiYW5kRnJhYyAqIHRoaXMucGxhbmV0UmFkaXVzO1xuICAgICAgY29uc3QgY2hvcmRIYWxmID0gTWF0aC5zcXJ0KE1hdGgubWF4KDAuMDUsIDEgLSBiYW5kRnJhYyAqIGJhbmRGcmFjKSkgKiB0aGlzLnBsYW5ldFJhZGl1cyAqIDAuOTU7XG4gICAgICB0aGlzLmZ4T3Zlci5saW5lU3R5bGUoMS42LCAweDZjZTVmZiwgMC4xNiArIE1hdGgubWluKDAuMiwgd2luZFNwZWVkTm9ybSAqIDAuMDgpKTtcbiAgICAgIHRoaXMuZnhPdmVyLmJlZ2luUGF0aCgpO1xuICAgICAgY29uc3Qgc3RlcHMgPSAxNjtcbiAgICAgIGZvciAobGV0IHMgPSAwOyBzIDw9IHN0ZXBzOyBzKyspIHtcbiAgICAgICAgY29uc3QgdSA9IHMgLyBzdGVwcztcbiAgICAgICAgY29uc3QgcHggPSB0aGlzLnBsYW5ldFggLSBjaG9yZEhhbGYgKyB1ICogY2hvcmRIYWxmICogMjtcbiAgICAgICAgY29uc3Qgd29iYmxlID1cbiAgICAgICAgICBNYXRoLnNpbih1ICogTWF0aC5QSSAqIDMgLSB0ICogKDMuMiAqIHdpbmRTcGVlZE5vcm0pICsgYikgKlxuICAgICAgICAgICgzICsgdHVyYiAqIDE0KTtcbiAgICAgICAgY29uc3QgcHkgPSB5QmFzZSArIHdvYmJsZTtcbiAgICAgICAgaWYgKHMgPT09IDApIHRoaXMuZnhPdmVyLm1vdmVUbyhweCwgcHkpO1xuICAgICAgICBlbHNlIHRoaXMuZnhPdmVyLmxpbmVUbyhweCwgcHkpO1xuICAgICAgfVxuICAgICAgdGhpcy5meE92ZXIuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSAmIHJlbmRlciBoeWRyb2dlbiBwYXJ0aWNsZXMgKEgyIHBhaXJlZCBtb2xlY3VsZXMgPC0+IDJIIGJhcmUgYXRvbXMpXG4gICAgY29uc3QgcGFydGljbGVTcGVlZCA9ICgwLjE4ICsgc25hcC53aW5kU3BlZWRLbXMgKiAwLjA1NSkgKiAoc25hcC5wYXVzZWQgPyAwIDogMSk7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBwLnQgPSAocC50ICsgZHQgKiBwYXJ0aWNsZVNwZWVkICogcC5zcGVlZE11bCkgJSAyLjA7XG4gICAgICBpZiAocC5mbGFzaCA+IDApIHAuZmxhc2ggPSBNYXRoLm1heCgwLCBwLmZsYXNoIC0gZHQgKiAyLjUpO1xuXG4gICAgICBjb25zdCB3YXNBdG9tID0gcC5pc0F0b207XG4gICAgICAvLyBVcHBlciBzdHJlYW1saW5lICh0OiAwLi4xKSBzd2VlcHMgbGVmdC0+cmlnaHQgKGRheXNpZGUtPm5pZ2h0c2lkZSkgYXMgYmFyZSAySCBhdG9tc1xuICAgICAgLy8gRGVlcCByZXR1cm4gZmxvdyAodDogMS4uMikgcmV0dXJucyByaWdodC0+bGVmdCBhcyByZWNvbWJpbmVkIEgyIG1vbGVjdWxlc1xuICAgICAgY29uc3QgaXNVcHBlciA9IHAudCA8IDEuMDtcbiAgICAgIGNvbnN0IHUgPSBpc1VwcGVyID8gcC50IDogMi4wIC0gcC50OyAvLyAwID0gbGVmdCBlZGdlLCAxID0gcmlnaHQgZWRnZVxuXG4gICAgICAvLyBUcmlnZ2VyIGRpc3NvY2lhdGlvbiBidXJzdCBvbiBkYXlzaWRlICYgcmVjb21iaW5hdGlvbiBidXJzdCBvbiBuaWdodHNpZGVcbiAgICAgIGlmIChpc1VwcGVyICYmIHUgPiAwLjEyICYmIHUgPCAwLjIyICYmICF3YXNBdG9tKSB7XG4gICAgICAgIHAuaXNBdG9tID0gdHJ1ZTtcbiAgICAgICAgcC5mbGFzaCA9IDEuMDtcbiAgICAgIH0gZWxzZSBpZiAoKCFpc1VwcGVyIHx8IHUgPiAwLjc4KSAmJiB3YXNBdG9tICYmIHUgPiAwLjc4KSB7XG4gICAgICAgIHAuaXNBdG9tID0gZmFsc2U7XG4gICAgICAgIHAuZmxhc2ggPSAxLjA7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGNob3JkSGFsZiA9IE1hdGguc3FydChNYXRoLm1heCgwLjA2LCAxIC0gcC5iYW5kICogcC5iYW5kKSkgKiB0aGlzLnBsYW5ldFJhZGl1cyAqIDAuOTI7XG4gICAgICBjb25zdCB0dXJiSml0dGVyWSA9XG4gICAgICAgIE1hdGguc2luKHQgKiA3ICsgcC5qaXR0ZXJQaGFzZSkgKiB0dXJiICogdGhpcy5wbGFuZXRSYWRpdXMgKiAwLjE2O1xuICAgICAgY29uc3QgcHggPSB0aGlzLnBsYW5ldFggLSBjaG9yZEhhbGYgKyB1ICogY2hvcmRIYWxmICogMjtcbiAgICAgIGNvbnN0IHB5ID0gdGhpcy5wbGFuZXRZICsgcC5iYW5kICogdGhpcy5wbGFuZXRSYWRpdXMgKiAwLjkgKyB0dXJiSml0dGVyWTtcblxuICAgICAgY29uc3QgYWxwaGFCYXNlID0gaXNVcHBlciA/IDAuOTIgOiAwLjQyO1xuXG4gICAgICBpZiAocC5pc0F0b20pIHtcbiAgICAgICAgLy8gQmFyZSBIIGF0b206IGJsYXppbmcgd2hpdGUtaG90IC8gZWxlY3RyaWMtY3lhbiBzcGFyayB3aXRoIG1vdGlvbiBzdHJlYWtcbiAgICAgICAgY29uc3Qgc3RyZWFrTGVuID0gTWF0aC5taW4oMTgsIDQgKyBzbmFwLndpbmRTcGVlZEttcyAqIDEuMSk7XG4gICAgICAgIHRoaXMuZnhPdmVyLmxpbmVTdHlsZSgyLCAweDhlZjNmZiwgYWxwaGFCYXNlICogMC42NSk7XG4gICAgICAgIHRoaXMuZnhPdmVyLmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLmZ4T3Zlci5tb3ZlVG8ocHggLSBzdHJlYWtMZW4sIHB5KTtcbiAgICAgICAgdGhpcy5meE92ZXIubGluZVRvKHB4LCBweSk7XG4gICAgICAgIHRoaXMuZnhPdmVyLnN0cm9rZVBhdGgoKTtcblxuICAgICAgICB0aGlzLmZ4T3Zlci5maWxsU3R5bGUoMHhmZmZmZmYsIGFscGhhQmFzZSk7XG4gICAgICAgIHRoaXMuZnhPdmVyLmZpbGxDaXJjbGUocHgsIHB5LCAyLjUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gUGFpcmVkIEgyIG1vbGVjdWxlOiB0d2luIGJvbmRlZCB2aW9sZXQtY3lhbiBvcmJzXG4gICAgICAgIHRoaXMuZnhPdmVyLmZpbGxTdHlsZSgweDlhOGNmZiwgYWxwaGFCYXNlKTtcbiAgICAgICAgdGhpcy5meE92ZXIuZmlsbENpcmNsZShweCAtIDIuMiwgcHksIDIuMik7XG4gICAgICAgIHRoaXMuZnhPdmVyLmZpbGxTdHlsZSgweDVjZTFmZiwgYWxwaGFCYXNlKTtcbiAgICAgICAgdGhpcy5meE92ZXIuZmlsbENpcmNsZShweCArIDIuMiwgcHksIDIuMik7XG4gICAgICB9XG5cbiAgICAgIC8vIFJlYWN0aW9uIGZsYXNoIGhhbG8gKHdoaXRlLWJsdWUgZm9yIGRpc3NvY2lhdGlvbiwgd2FybSBtYWdlbnRhLXBpbmsgZm9yIHJlY29tYmluYXRpb24gaGVhdCByZWxlYXNlISlcbiAgICAgIGlmIChwLmZsYXNoID4gMC4wNSkge1xuICAgICAgICBjb25zdCBmbGFzaENvbG9yID0gcC5pc0F0b20gPyAweGJlZjlmZiA6IDB4ZmY2MmIyO1xuICAgICAgICB0aGlzLmZ4T3Zlci5saW5lU3R5bGUoMS44LCBmbGFzaENvbG9yLCBwLmZsYXNoICogMC44NSk7XG4gICAgICAgIHRoaXMuZnhPdmVyLnN0cm9rZUNpcmNsZShweCwgcHksIDQgKyAoMSAtIHAuZmxhc2gpICogMTApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERyYXcgY2xpY2thYmxlIFN1cGVyc29uaWMgVHVyYnVsZW5jZSBWb3J0aWNlc1xuICAgIGZvciAoY29uc3QgdiBvZiBzbmFwLnZvcnRpY2VzKSB7XG4gICAgICBjb25zdCB2eCA9IHRoaXMucGxhbmV0WCArIE1hdGguY29zKHYuYW5nbGUpICogKHRoaXMucGxhbmV0UmFkaXVzICogdi5yYWRpdXNGcmFjKTtcbiAgICAgIGNvbnN0IHZ5ID0gdGhpcy5wbGFuZXRZICsgTWF0aC5zaW4odi5hbmdsZSkgKiAodGhpcy5wbGFuZXRSYWRpdXMgKiB2LnJhZGl1c0ZyYWMpO1xuICAgICAgY29uc3QgdnIgPSBNYXRoLm1heCgyMiwgdGhpcy5wbGFuZXRSYWRpdXMgKiAwLjE4KSAqICgwLjg1ICsgTWF0aC5zaW4odCAqIDEwICsgdi5pZCkgKiAwLjEyKTtcblxuICAgICAgLy8gT3V0ZXIgcHVsc2luZyBoYXphcmQgcmluZ1xuICAgICAgdGhpcy5meE92ZXIubGluZVN0eWxlKDIuNSwgMHhmZjRmNzksIDAuODUpO1xuICAgICAgdGhpcy5meE92ZXIuc3Ryb2tlQ2lyY2xlKHZ4LCB2eSwgdnIpO1xuICAgICAgdGhpcy5meE92ZXIubGluZVN0eWxlKDIsIDB4OWNmN2ZmLCAwLjkpO1xuXG4gICAgICAvLyBTd2lybGluZyBwbGFzbWEgc3BpcmFsIGFybXNcbiAgICAgIGZvciAobGV0IGFybSA9IDA7IGFybSA8IDM7IGFybSsrKSB7XG4gICAgICAgIGNvbnN0IHN0YXJ0QSA9IHQgKiA2LjUgKyAoYXJtICogTWF0aC5QSSAqIDIpIC8gMztcbiAgICAgICAgdGhpcy5meE92ZXIuYmVnaW5QYXRoKCk7XG4gICAgICAgIGZvciAobGV0IGsgPSAwOyBrIDw9IDg7IGsrKykge1xuICAgICAgICAgIGNvbnN0IGZyYWMgPSBrIC8gODtcbiAgICAgICAgICBjb25zdCBhID0gc3RhcnRBICsgZnJhYyAqIDIuMTtcbiAgICAgICAgICBjb25zdCByID0gZnJhYyAqIHZyICogMC44ODtcbiAgICAgICAgICBjb25zdCBzeCA9IHZ4ICsgTWF0aC5jb3MoYSkgKiByO1xuICAgICAgICAgIGNvbnN0IHN5ID0gdnkgKyBNYXRoLnNpbihhKSAqIHI7XG4gICAgICAgICAgaWYgKGsgPT09IDApIHRoaXMuZnhPdmVyLm1vdmVUbyhzeCwgc3kpO1xuICAgICAgICAgIGVsc2UgdGhpcy5meE92ZXIubGluZVRvKHN4LCBzeSk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5meE92ZXIuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIE1hZ25ldGljIERhbXBlciBleHBhbmRpbmcgc2hvY2t3YXZlIHJpbmdcbiAgICBpZiAodGhpcy5kYW1wZXJXYXZlUmFkaXVzID49IDApIHtcbiAgICAgIHRoaXMuZGFtcGVyV2F2ZVJhZGl1cyArPSBkdCAqIHRoaXMucGxhbmV0UmFkaXVzICogMy40O1xuICAgICAgY29uc3Qgd2F2ZUFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHRoaXMuZGFtcGVyV2F2ZVJhZGl1cyAvICh0aGlzLnBsYW5ldFJhZGl1cyAqIDEuOSkpO1xuICAgICAgdGhpcy5meE92ZXIubGluZVN0eWxlKDQsIDB4NDZmMmI0LCB3YXZlQWxwaGEpO1xuICAgICAgdGhpcy5meE92ZXIuc3Ryb2tlQ2lyY2xlKHRoaXMucGxhbmV0WCwgdGhpcy5wbGFuZXRZLCB0aGlzLmRhbXBlcldhdmVSYWRpdXMpO1xuICAgICAgaWYgKHdhdmVBbHBoYSA8PSAwLjAxKSB7XG4gICAgICAgIHRoaXMuZGFtcGVyV2F2ZVJhZGl1cyA9IC0xO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFNjcmVlbiBzdGF0aWMgJiBqYWdnZWQgZWxlY3RyaWMgbGlnaHRuaW5nIGZsYXNoZXMgZHVyaW5nIHR1cmJ1bGVuY2UgLyBsb3cgc3RhYmlsaXR5XG4gICAgdGhpcy5zdGF0aWNPdmVybGF5LmNsZWFyKCk7XG4gICAgaWYgKHNuYXAuc3RhdGljRmxhc2ggPiAwLjA0IHx8IHNuYXAudHVyYnVsZW5jZUxldmVsID4gMC40OCkge1xuICAgICAgY29uc3QgaW50ZW5zaXR5ID0gTWF0aC5tYXgoc25hcC5zdGF0aWNGbGFzaCwgKHNuYXAudHVyYnVsZW5jZUxldmVsIC0gMC40NSkgKiAwLjYpO1xuICAgICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICAgIC8vIFN1YnRsZSBlbGVjdHJpYyBzY2FubGluZSBzdGF0aWMgYmFyc1xuICAgICAgY29uc3QgYmFyQ291bnQgPSBNYXRoLmZsb29yKDggKyBpbnRlbnNpdHkgKiAyMik7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJhckNvdW50OyBpKyspIHtcbiAgICAgICAgY29uc3Qgc3kgPSBNYXRoLnJhbmRvbSgpICogaDtcbiAgICAgICAgY29uc3Qgc2ggPSAxICsgTWF0aC5yYW5kb20oKSAqIDM7XG4gICAgICAgIGNvbnN0IHN4ID0gTWF0aC5yYW5kb20oKSAqIHcgKiAwLjM1O1xuICAgICAgICBjb25zdCBzdyA9IHcgKiAoMC4zICsgTWF0aC5yYW5kb20oKSAqIDAuNyk7XG4gICAgICAgIHRoaXMuc3RhdGljT3ZlcmxheS5maWxsU3R5bGUoXG4gICAgICAgICAgaSAlIDMgPT09IDAgPyAweGZmZmZmZiA6IDB4NWNlMWZmLFxuICAgICAgICAgIE1hdGgubWluKDAuMjgsIGludGVuc2l0eSAqIDAuMjQpXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMuc3RhdGljT3ZlcmxheS5maWxsUmVjdChzeCwgc3ksIHN3LCBzaCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEVkZ2UgZWxlY3RyaWMgdmlnbmV0dGUgZmxhc2hcbiAgICAgIHRoaXMuc3RhdGljT3ZlcmxheS5saW5lU3R5bGUoNiwgMHg3MmViZmYsIE1hdGgubWluKDAuNDUsIGludGVuc2l0eSAqIDAuNSkpO1xuICAgICAgdGhpcy5zdGF0aWNPdmVybGF5LnN0cm9rZVJlY3QoMywgMywgdyAtIDYsIGggLSA2KTtcblxuICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCBpbnRlbnNpdHkgKiAwLjE0ICYmIHRoaXMuYm9sdHMubGVuZ3RoIDwgNCkge1xuICAgICAgICB0aGlzLnNwYXduTGlnaHRuaW5nQm9sdHMoMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUmVuZGVyIGFuZCBmYWRlIGphZ2dlZCBlbGVjdHJpYyBsaWdodG5pbmcgYm9sdHNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5ib2x0cy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYiA9IHRoaXMuYm9sdHNbaV07XG4gICAgICBiLmFscGhhIC09IGR0ICogMy4yO1xuICAgICAgaWYgKGIuYWxwaGEgPD0gMCkge1xuICAgICAgICB0aGlzLmJvbHRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICAvLyBPdXRlciBjeWFuIGdsb3dcbiAgICAgIHRoaXMuc3RhdGljT3ZlcmxheS5saW5lU3R5bGUoNSwgMHgzYmM4ZmYsIGIuYWxwaGEgKiAwLjU1KTtcbiAgICAgIHRoaXMuc3RhdGljT3ZlcmxheS5iZWdpblBhdGgoKTtcbiAgICAgIGIucG9pbnRzLmZvckVhY2goKHB0LCBpZHgpID0+IHtcbiAgICAgICAgaWYgKGlkeCA9PT0gMCkgdGhpcy5zdGF0aWNPdmVybGF5IS5tb3ZlVG8ocHQueCwgcHQueSk7XG4gICAgICAgIGVsc2UgdGhpcy5zdGF0aWNPdmVybGF5IS5saW5lVG8ocHQueCwgcHQueSk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuc3RhdGljT3ZlcmxheS5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIENvcmUgd2hpdGUtaG90IGphZ2dlZCBhcmNcbiAgICAgIHRoaXMuc3RhdGljT3ZlcmxheS5saW5lU3R5bGUoMiwgMHhmZmZmZmYsIGIuYWxwaGEpO1xuICAgICAgdGhpcy5zdGF0aWNPdmVybGF5LmJlZ2luUGF0aCgpO1xuICAgICAgYi5wb2ludHMuZm9yRWFjaCgocHQsIGlkeCkgPT4ge1xuICAgICAgICBpZiAoaWR4ID09PSAwKSB0aGlzLnN0YXRpY092ZXJsYXkhLm1vdmVUbyhwdC54LCBwdC55KTtcbiAgICAgICAgZWxzZSB0aGlzLnN0YXRpY092ZXJsYXkhLmxpbmVUbyhwdC54LCBwdC55KTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5zdGF0aWNPdmVybGF5LnN0cm9rZVBhdGgoKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgeyBDb25jZXB0UG9wdXAsIEdsb3NzYXJ5VGVybSwgU3RhZ2VDb25maWcsIFR1dG9yaWFsU3RlcCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgU1RBR0VTOiBTdGFnZUNvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgbmFtZTogJ0tFTFQtOWIgQmFzZWxpbmUgT3JiaXQgKDM2aCknLFxuICAgIHNob3J0TGFiZWw6ICdTVEFHRSAxLzQnLFxuICAgIGJhc2VTdGVsbGFyRmx1eDogMS4wLFxuICAgIGZsYXJlQW1wbGl0dWRlOiAwLjE0LFxuICAgIGZsYXJlUGVyaW9kU2VjOiAyMixcbiAgICB0YXJnZXRTd2luZ01heEM6IDEzMjAsXG4gICAgdHVyYnVsZW5jZVJhdGU6IDAuMzUsXG4gICAgcmVzZWFyY2hTcGVlZDogNC44LFxuICAgIHVubG9ja1RpdGxlOiAnU3BpdHplciBQaGFzZS1DdXJ2ZSBTcGVjdHJvbWV0ZXInLFxuICAgIHVubG9ja1N1bW1hcnk6ICdSZXZlYWxzIGdyZWVuIG9wdGltYWwtYmFsYW5jZSB0YXJnZXQgem9uZXMgcmlnaHQgb24geW91ciBzbGlkZXJzIScsXG4gICAgdW5sb2NrVG9vbDogJ25vbmUnLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgbmFtZTogJ1NwaXR6ZXIgUGhhc2UtQ3VydmUgQ2FsaWJyYXRpb24nLFxuICAgIHNob3J0TGFiZWw6ICdTVEFHRSAyLzQnLFxuICAgIGJhc2VTdGVsbGFyRmx1eDogMS4wOCxcbiAgICBmbGFyZUFtcGxpdHVkZTogMC4yNCxcbiAgICBmbGFyZVBlcmlvZFNlYzogMTcsXG4gICAgdGFyZ2V0U3dpbmdNYXhDOiAxMjQwLFxuICAgIHR1cmJ1bGVuY2VSYXRlOiAwLjU1LFxuICAgIHJlc2VhcmNoU3BlZWQ6IDQuNCxcbiAgICB1bmxvY2tUaXRsZTogJ01hZ25ldGljIFZvcnRleCBEYW1wZXInLFxuICAgIHVubG9ja1N1bW1hcnk6ICdQcmVzcyBNQUctREFNUEVSIChvciBTcGFjZWJhcikgdG8gY2FsbSBzdXBlcnNvbmljIHBsYXNtYSBzdG9ybXMhJyxcbiAgICB1bmxvY2tUb29sOiAncGhhc2VfbWFya2VycycsXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBuYW1lOiAnU3VwZXJzb25pYyBTaGVhciBTdG9ybXMnLFxuICAgIHNob3J0TGFiZWw6ICdTVEFHRSAzLzQnLFxuICAgIGJhc2VTdGVsbGFyRmx1eDogMS4xNSxcbiAgICBmbGFyZUFtcGxpdHVkZTogMC4zMixcbiAgICBmbGFyZVBlcmlvZFNlYzogMTQsXG4gICAgdGFyZ2V0U3dpbmdNYXhDOiAxMTgwLFxuICAgIHR1cmJ1bGVuY2VSYXRlOiAwLjc4LFxuICAgIHJlc2VhcmNoU3BlZWQ6IDQuMSxcbiAgICB1bmxvY2tUaXRsZTogJzNEIEdDTSBBdXRvLVN0YWJpbGl6ZXInLFxuICAgIHVubG9ja1N1bW1hcnk6ICdXaWRlbnMgeW91ciBzYWZlIGJhbGFuY2Ugd2luZG93IGFuZCBkYW1wZW5zIGVsZWN0cmljIHNoZWFyIHNwaWtlcyEnLFxuICAgIHVubG9ja1Rvb2w6ICdtYWdfZGFtcGVyJyxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIG5hbWU6ICdVbHRyYWhvdCBGbGFyZSBDeWNsZSAoNCw2MDBcdTAwQjBDKScsXG4gICAgc2hvcnRMYWJlbDogJ1NUQUdFIDQvNCcsXG4gICAgYmFzZVN0ZWxsYXJGbHV4OiAxLjI0LFxuICAgIGZsYXJlQW1wbGl0dWRlOiAwLjQyLFxuICAgIGZsYXJlUGVyaW9kU2VjOiAxMSxcbiAgICB0YXJnZXRTd2luZ01heEM6IDExNDAsXG4gICAgdHVyYnVsZW5jZVJhdGU6IDAuOTUsXG4gICAgcmVzZWFyY2hTcGVlZDogMy44LFxuICAgIHVubG9ja1RpdGxlOiAnRXhvcGxhbmV0IENsaW1hdG9sb2dpc3QgTWFzdGVyeScsXG4gICAgdW5sb2NrU3VtbWFyeTogJ0Z1bGwgM0QgYXRtb3NwaGVyZSBtb2RlbGVkISBDb250aW51ZSBnYXRoZXJpbmcgZW5kbGVzcyByZXNlYXJjaCBkYXRhLicsXG4gICAgdW5sb2NrVG9vbDogJ2djbV9hdXRvdHJpbScsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAgdGl0bGU6ICcxLiBNZWV0IEtFTFQtOWI6IEhvdHRlciBUaGFuIGEgU3RhciEnLFxuICAgIGJvZHk6ICdLRUxULTliIGlzIGxvY2tlZCBmYWNpbmcgaXRzIGJsYXppbmcgYmx1ZSBBLXR5cGUgc3RhciAobGVmdCkuIEl0cyBkYXlzaWRlIHJvYXN0cyBhdCB+NCwzMDBcdTAwQjBDXHUyMDE0c28gaG90IHRoYXQgaHlkcm9nZW4gZ2FzIG1vbGVjdWxlcyAoSFx1MjA4MikgdGVhciBhcGFydCBpbnRvIHNpbmdsZSBiYXJlIGF0b21zICgySCkhJyxcbiAgICBwbGFpbkxhbmd1YWdlOlxuICAgICAgJ0luIHBsYWluIHdvcmRzOiBCcmVha2luZyBIXHUyMDgyIHBhaXJzIGFwYXJ0IHNvYWtzIHVwIGhlYXQgb24gdGhlIHN1bm55IHNpZGUsIGp1c3QgbGlrZSBtZWx0aW5nIGljZSBjb29scyBhIGRyaW5rLicsXG4gICAgY3RhOiAnTmV4dDogQ2hlbWljYWwgV2luZHMgXHUyMTkyJyxcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnMi4gU3VwZXJzb25pYyBXaW5kcyAmIFJlY29tYmluYXRpb24nLFxuICAgIGJvZHk6ICdGYXN0IHN1cGVyc29uaWMgd2luZHMgYmxvdyB0aG9zZSBiYXJlIDJIIGF0b21zIGFyb3VuZCB0byB0aGUgY29vbGVyIGRhcmsgbmlnaHRzaWRlIChyaWdodCkuIFRoZXJlLCB0aGUgYXRvbXMgc25hcCBiYWNrIGludG8gSFx1MjA4MiBwYWlyc1x1MjAxNHJlbGVhc2luZyBodWdlIGJ1cnN0cyBvZiBzdG9yZWQgaGVhdCEnLFxuICAgIHBsYWluTGFuZ3VhZ2U6XG4gICAgICAnSW4gcGxhaW4gd29yZHM6IEh5ZHJvZ2VuIGFjdHMgbGlrZSBhIGdpYW50IGNoZW1pY2FsIGNvbnZleW9yIGJlbHQgY2FycnlpbmcgaGVhdCBmcm9tIGRheSB0byBuaWdodCwgc2hyaW5raW5nIHRoZSB0ZW1wZXJhdHVyZSBzd2luZyAoXHUwMzk0VCkuJyxcbiAgICBjdGE6ICdOZXh0OiBZb3VyIENvbnRyb2xzIFx1MjE5MicsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJzMuIEJhbGFuY2UgdGhlIEF0bW9zcGhlcmUhJyxcbiAgICBib2R5OiAnVXNlIHRoZSBXaW5kIFNwZWVkIGFuZCBUaGVybWFsIEZsb3cgc2xpZGVycyBhdCB0aGUgYm90dG9tIHRvIGtlZXAgdGhlIFRlbXBlcmF0dXJlIFN3aW5nIChcdTAzOTRUKSBiZWxvdyB0YXJnZXQgYW5kIGZpbGwgeW91ciBSZXNlYXJjaCBEYXRhIGJhci4gV2F0Y2ggb3V0IGZvciBlbGVjdHJpYyB0dXJidWxlbmNlIHZvcnRpY2VzXHUyMDE0dGFwIHRoZW0gZGlyZWN0bHkgdG8gZGlzcGVyc2Ugc3Rvcm1zIScsXG4gICAgcGxhaW5MYW5ndWFnZTpcbiAgICAgICdUaXA6IEtlZXAgU3RhYmlsaXR5IGhpZ2ggdG8gdW5sb2NrIHJlYWwgYXN0cm9waHlzaWNzIHRvb2xzIGxpa2UgUGhhc2UtQ3VydmUgdGFyZ2V0IG1hcmtlcnMgYW5kIHRoZSBNYWduZXRpYyBWb3J0ZXggRGFtcGVyLicsXG4gICAgY3RhOiAnU3RhcnQgTW9kZWxpbmchJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUUzogUmVjb3JkPHN0cmluZywgQ29uY2VwdFBvcHVwPiA9IHtcbiAgZGlzc29jaWF0aW9uOiB7XG4gICAgaWQ6ICdkaXNzb2NpYXRpb24nLFxuICAgIHRhZzogJ0NIRU1JU1RSWSBJTiBTUEFDRScsXG4gICAgdGl0bGU6ICdNb2xlY3VsYXIgRGlzc29jaWF0aW9uIChIXHUyMDgyIFx1MjE5MiAySCknLFxuICAgIGJvZHk6ICdPbiBLRUxULTliXHUyMDE5cyA0LDMwMFx1MDBCMEMgZGF5c2lkZSwgaW50ZW5zZSB1bHRyYXZpb2xldCBsaWdodCBmcm9tIHRoZSBBLXR5cGUgc3RhciByaXBzIHBhaXJlZCBoeWRyb2dlbiBtb2xlY3VsZXMgKEhcdTIwODIpIGFwYXJ0IGludG8gaW5kaXZpZHVhbCBhdG9tcyAoMkgpLicsXG4gICAgcGxhaW5MYW5ndWFnZTpcbiAgICAgICdQdWxsaW5nIGJvbmRlZCBhdG9tcyBhcGFydCByZXF1aXJlcyBlbmVyZ3kuIFRoYXQgZW5lcmd5IGNvbWVzIHN0cmFpZ2h0IGZyb20gdGhlIGRheXNpZGVcdTIwMTlzIGhlYXRcdTIwMTRhY3RpbmcgbGlrZSBhIG5hdHVyYWwgcGxhbmV0YXJ5IGFpciBjb25kaXRpb25lciEnLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdOQVNBXHUyMDE5cyBTcGl0emVyIFNwYWNlIFRlbGVzY29wZSBtZWFzdXJlZCBLRUxULTliXHUyMDE5cyBzdXJwcmlzaW5nbHkgc21vb3RoIGRheS10by1uaWdodCBoZWF0IG1hcCwgcHJvdmluZyBoeWRyb2dlbiBkaXNzb2NpYXRpb24gY29vbHMgaXRzIGRheXNpZGUuJyxcbiAgfSxcbiAgcmVjb21iaW5hdGlvbjoge1xuICAgIGlkOiAncmVjb21iaW5hdGlvbicsXG4gICAgdGFnOiAnQ0hFTUlDQUwgSEVBVCBUUkFOU1BPUlQnLFxuICAgIHRpdGxlOiAnTmlnaHRzaWRlIFJlY29tYmluYXRpb24gKDJIIFx1MjE5MiBIXHUyMDgyKScsXG4gICAgYm9keTogJ1doZW4gc3VwZXJzb25pYyB3aW5kcyBjYXJyeSBiYXJlIEggYXRvbXMgdG8gdGhlIGNvb2xlciBuaWdodHNpZGUsIHRoZXkgcmV1bml0ZSBpbnRvIEhcdTIwODIgbW9sZWN1bGVzIGFuZCByZWxlYXNlIGFsbCB0aGF0IHN0b3JlZCBjaGVtaWNhbCBlbmVyZ3kgYXMgZ2xvd2luZyBoZWF0IScsXG4gICAgcGxhaW5MYW5ndWFnZTpcbiAgICAgICdUaGluayBvZiByZXVzYWJsZSBjaGVtaWNhbCBoYW5kLXdhcm1lcnNcdTIwMTRzbmFwcGluZyBhdG9tcyBiYWNrIHRvZ2V0aGVyIHJlbGVhc2VzIHdhcm10aCByaWdodCB3aGVyZSB0aGUgcGxhbmV0IGlzIGNvbGRlc3QuJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnV2l0aG91dCBIXHUyMDgyIFx1MjE5NCAySCBjaGVtaWNhbCBoZWF0IHRyYW5zcG9ydCwgS0VMVC05Ylx1MjAxOXMgbmlnaHRzaWRlIHdvdWxkIGJlIG92ZXIgMSwwMDBcdTAwQjBDIGNvbGRlciB0aGFuIGFzdHJvbm9tZXJzIGFjdHVhbGx5IG9ic2VydmUuJyxcbiAgfSxcbiAgdHVyYnVsZW5jZToge1xuICAgIGlkOiAndHVyYnVsZW5jZScsXG4gICAgdGFnOiAnQVRNT1NQSEVSSUMgSEFaQVJEJyxcbiAgICB0aXRsZTogJ1N1cGVyc29uaWMgVHVyYnVsZW5jZSBHdXN0cyEnLFxuICAgIGJvZHk6ICdXaW5kcyByYWNpbmcgZmFzdGVyIHRoYW4gc291bmQgKD4gNSBrbS9zKSB3aGlwIGludG8gc3dpcmxpbmcgcGxhc21hIHZvcnRpY2VzLiBUaGVzZSBndXN0cyBzY3JhbWJsZSBoeWRyb2dlbiBwYXRod2F5cywgc3Bpa2UgXHUwMzk0VCwgYW5kIHRyaWdnZXIgZWxlY3RyaWMgc3RhdGljIGJ1cnN0cyEnLFxuICAgIHBsYWluTGFuZ3VhZ2U6XG4gICAgICAnVGFwIG9yIGNsaWNrIGRpcmVjdGx5IG9uIGFueSBzd2lybGluZyBzdG9ybSB2b3J0ZXggb24gdGhlIHBsYW5ldCB0byBicmVhayBpdCB1cCwgYW5kIGFkanVzdCBXaW5kIFNwZWVkIHRvIHN0ZWFkeSB0aGUgZmxvdy4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdJb25pemVkIHBsYXNtYSBtb3ZpbmcgdGhyb3VnaCBLRUxULTliXHUyMDE5cyBtYWduZXRpYyBmaWVsZCBjcmVhdGVzIHJlYWwgZWxlY3Ryb21hZ25ldGljIGRyYWcgYW5kIHZpb2xlbnQgc2hlYXIgc3Rvcm1zLicsXG4gIH0sXG4gIHBoYXNlX21hcmtlcnM6IHtcbiAgICBpZDogJ3BoYXNlX21hcmtlcnMnLFxuICAgIHRhZzogJ1JFU0VBUkNIIFVOTE9DSyBcdTIwMjIgU1RBR0UgMicsXG4gICAgdGl0bGU6ICdTcGl0emVyIFBoYXNlLUN1cnZlIFNwZWN0cm9tZXRlciBVbmxvY2tlZCEnLFxuICAgIGJvZHk6ICdZb3VyIFN0YWdlIDEgZGF0YSBjYWxpYnJhdGVkIGEgbGl2ZSBQaGFzZS1DdXJ2ZSBTcGVjdHJvbWV0ZXIhIEdyZWVuIHRhcmdldCB6b25lcyBub3cgYXBwZWFyIG9uIHlvdXIgV2luZCBTcGVlZCBhbmQgVGhlcm1hbCBGbG93IHNsaWRlcnMgdG8gZ3VpZGUgeW91ciB0dW5pbmcuJyxcbiAgICBwbGFpbkxhbmd1YWdlOlxuICAgICAgJ0tlZXAgYm90aCBzbGlkZXIgaGFuZGxlcyBpbnNpZGUgdGhlIGdsb3dpbmcgZ3JlZW4gdGFyZ2V0IGJhbmRzIGV2ZW4gYXMgdGhlIGJsdWUgc3RhciBmbGFyZXMgYnJpZ2h0ZXIgYW5kIGRpbW1lci4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdBc3Ryb25vbWVycyB3YXRjaCBhIHBsYW5ldFx1MjAxOXMgYnJpZ2h0bmVzcyBjaGFuZ2UgdGhyb3VnaCBpdHMgZnVsbCAzNi1ob3VyIG9yYml0IChhIFwicGhhc2UgY3VydmVcIikgdG8gbWFwIHRlbXBlcmF0dXJlcyBhcm91bmQgdGhlIGVudGlyZSBnbG9iZS4nLFxuICB9LFxuICBtYWdfZGFtcGVyOiB7XG4gICAgaWQ6ICdtYWdfZGFtcGVyJyxcbiAgICB0YWc6ICdSRVNFQVJDSCBVTkxPQ0sgXHUyMDIyIFNUQUdFIDMnLFxuICAgIHRpdGxlOiAnTWFnbmV0aWMgVm9ydGV4IERhbXBlciBVbmxvY2tlZCEnLFxuICAgIGJvZHk6ICdTdXBlcnNvbmljIHNoZWFyIHN0b3JtcyBhcmUgaW50ZW5zaWZ5aW5nISBZb3UgdW5sb2NrZWQgdGhlIE1BRy1EQU1QRVIgYnV0dG9uIChvciBTcGFjZWJhcikgdG8gZW1pdCBhIHN0YWJpbGl6aW5nIG1hZ25ldGljIHB1bHNlIHRoYXQgY2xlYXJzIGFsbCBhY3RpdmUgdHVyYnVsZW5jZSB2b3J0aWNlcyBhdCBvbmNlLicsXG4gICAgcGxhaW5MYW5ndWFnZTpcbiAgICAgICdTYXZlIHlvdXIgTWFnbmV0aWMgRGFtcGVyIHB1bHNlIGZvciBzdWRkZW4gc3Rvcm0gYnVyc3RzIHdoZW4gc2NyZWVuIHN0YXRpYyBmbGFzaGVzIScsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ09uIHVsdHJhaG90IEp1cGl0ZXJzLCBmcmVlIGVsZWN0cm9ucyBpbiB0aGUgcGxhc21hIGludGVyYWN0IHN0cm9uZ2x5IHdpdGggcGxhbmV0YXJ5IG1hZ25ldGljIGZpZWxkc1x1MjAxNGEgcGhlbm9tZW5vbiBjYWxsZWQgTG9yZW50eiBkcmFnLicsXG4gIH0sXG4gIGdjbV9hdXRvdHJpbToge1xuICAgIGlkOiAnZ2NtX2F1dG90cmltJyxcbiAgICB0YWc6ICdSRVNFQVJDSCBVTkxPQ0sgXHUyMDIyIFNUQUdFIDQnLFxuICAgIHRpdGxlOiAnM0QgR0NNIEF1dG8tU3RhYmlsaXplciBVbmxvY2tlZCEnLFxuICAgIGJvZHk6ICdXZWxjb21lIHRvIHRoZSBleHRyZW1lIDQsNjAwXHUwMEIwQyBGbGFyZSBDeWNsZSEgWW91ciAzRCBHZW5lcmFsIENpcmN1bGF0aW9uIE1vZGVsIChHQ00pIG5vdyBhdXRvbWF0aWNhbGx5IHdpZGVucyB5b3VyIHN0YWJpbGl0eSBzd2VldCBzcG90IGFuZCBzb2Z0ZW5zIHR1cmJ1bGVuY2Ugc3Bpa2VzLicsXG4gICAgcGxhaW5MYW5ndWFnZTpcbiAgICAgICdTdGF5IGFsZXJ0XHUyMDE0c3RlbGxhciBmbGFyZXMgc2hpZnQgdGhlIGlkZWFsIHdpbmQgc3BlZWQgZmFzdGVyIG5vdy4gUmlkZSB0aGUgd2F2ZSB0byBjb21wbGV0ZSBmdWxsIHBsYW5ldGFyeSBtYXN0ZXJ5IScsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ1N1cGVyY29tcHV0ZXIgR0NNcyBzaW11bGF0ZSBtaWxsaW9ucyBvZiBhdG1vc3BoZXJpYyBjZWxscyB0byBwcmVkaWN0IHdlYXRoZXIgb24gRWFydGggYW5kIGV4dHJlbWUgZXhvcGxhbmV0cyBhbGlrZS4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZX1RFUk1TOiBHbG9zc2FyeVRlcm1bXSA9IFtcbiAge1xuICAgIHRlcm06ICdLRUxULTliIChVbHRyYWhvdCBKdXBpdGVyKScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdUaGUgaG90dGVzdCBrbm93biBnYXMgZ2lhbnQgZXhvcGxhbmV0LCByb2FzdGluZyBhdCB+NCwzMDBcdTAwQjBDXHUyMDE0aG90dGVyIHRoYW4gbWFueSByZWQtZHdhcmYgc3RhcnMhIEl0IG9yYml0cyBzbyBjbG9zZSB0byBpdHMgc3RhciB0aGF0IG9uZSBcInllYXJcIiBsYXN0cyBvbmx5IDM2IGhvdXJzLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnQS1UeXBlIFN0YXIgKEtFTFQtOSknLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBodWdlLCBibGF6aW5nIGJsdWUtd2hpdGUgc3RhciBuZWFybHkgdHdpY2UgYXMgaG90IGFzIG91ciBTdW4gKH4xMCwwMDBcdTAwQjBDKS4gSXQgYmxhc3RzIEtFTFQtOWIgd2l0aCBmaWVyY2UgdWx0cmF2aW9sZXQgbGlnaHQuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdUaWRhbGx5IExvY2tlZCcsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdHcmF2aXR5IGxvY2tzIHRoZSBwbGFuZXQgc28gb25lIHNpZGUgKHRoZSBkYXlzaWRlKSBhbHdheXMgZmFjZXMgdGhlIHN0YXIgaW4gZXRlcm5hbCBzY29yY2hpbmcgbm9vbiwgd2hpbGUgdGhlIG90aGVyIHNpZGUgKHRoZSBuaWdodHNpZGUpIHN0YXlzIGluIHBlcm1hbmVudCBkYXJrbmVzcy4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ01vbGVjdWxhciBEaXNzb2NpYXRpb24gKEhcdTIwODIgXHUyMTkyIDJIKScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdFeHRyZW1lIGhlYXQgcmlwcyBwYWlyZWQgaHlkcm9nZW4gbW9sZWN1bGVzIChIXHUyMDgyKSBhcGFydCBpbnRvIHNpbmdsZSBiYXJlIGh5ZHJvZ2VuIGF0b21zICgySCkuIFRoaXMgYWJzb3JicyBoZWF0IGFuZCBoZWxwcyBjb29sIHRoZSBibGF6aW5nIGRheXNpZGUuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdSZWNvbWJpbmF0aW9uICgySCBcdTIxOTIgSFx1MjA4MiknLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnV2hlbiBzaW5nbGUgaHlkcm9nZW4gYXRvbXMgcmVhY2ggdGhlIGNvb2xlciBuaWdodHNpZGUsIHRoZXkgYm9uZCBiYWNrIGludG8gSFx1MjA4MiBwYWlyc1x1MjAxNHJlbGVhc2luZyBzdG9yZWQgaGVhdCBsaWtlIGEgcGxhbmV0LXNpemVkIGNoZW1pY2FsIGhlYXRlciEnLFxuICB9LFxuICB7XG4gICAgdGVybTogJ1RlbXBlcmF0dXJlIFN3aW5nIChcdTAzOTRUKScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdUaGUgZGlmZmVyZW5jZSBiZXR3ZWVuIERheXNpZGUgYW5kIE5pZ2h0c2lkZSB0ZW1wZXJhdHVyZS4gQmFsYW5jZWQgY2hlbWljYWwgd2luZHMgc2hyaW5rIFx1MDM5NFQgc28gdGhlIGF0bW9zcGhlcmUgc3RheXMgc3RhYmxlLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnU3VwZXJzb25pYyBXaW5kJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ1dpbmQgbW92aW5nIGZhc3RlciB0aGFuIHRoZSBzcGVlZCBvZiBzb3VuZCAoc2V2ZXJhbCBraWxvbWV0ZXJzIHBlciBzZWNvbmQhKS4gSXQgY3JlYXRlcyBzaG9ja3dhdmVzIGFuZCBzd2lybGluZyB0dXJidWxlbmNlLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnUGhhc2UgQ3VydmUnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBncmFwaCBvZiBob3cgYSBwbGFuZXRcdTIwMTlzIGxpZ2h0IGNoYW5nZXMgYXMgaXQgb3JiaXRzIGl0cyBzdGFyLCBsZXR0aW5nIHNjaWVudGlzdHMgbWVhc3VyZSBib3RoIGl0cyBkYXlzaWRlIGFuZCBuaWdodHNpZGUgdGVtcGVyYXR1cmVzIGZyb20gbGlnaHQteWVhcnMgYXdheS4nLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgU1RBR0VTIH0gZnJvbSAnLi9jb250ZW50JztcbmltcG9ydCB7IFNjcmVlblN0YXRlLCBTaW11bGF0aW9uU25hcHNob3QsIFR1cmJ1bGVuY2VWb3J0ZXggfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTaW11bGF0aW9uRXZlbnRzIHtcbiAgdHVyYnVsZW5jZUhpdDogKGludGVuc2l0eTogbnVtYmVyKSA9PiB2b2lkO1xuICB2b3J0ZXhDbGVhcmVkOiAoKSA9PiB2b2lkO1xuICBjb25jZXB0VHJpZ2dlcjogKGNvbmNlcHRJZDogc3RyaW5nKSA9PiB2b2lkO1xuICBzdGFnZUFkdmFuY2U6IChuZXdTdGFnZUluZGV4OiBudW1iZXIsIHVubG9ja0NvbmNlcHRJZD86IHN0cmluZykgPT4gdm9pZDtcbiAgZ2FtZU92ZXI6IChyZWFzb246IHN0cmluZykgPT4gdm9pZDtcbiAgZGFtcGVyRmlyZWQ6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBTaW11bGF0aW9uRW5naW5lIGV4dGVuZHMgRXZlbnRFbWl0dGVyPFNpbXVsYXRpb25FdmVudHM+IHtcbiAgcHVibGljIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwdWJsaWMgcGF1c2VkID0gZmFsc2U7XG5cbiAgcHVibGljIHN0YWdlSW5kZXggPSAwO1xuICBwdWJsaWMgd2luZFNwZWVkS21zID0gNS41OyAvLyAxLjAgLi4gMTIuMFxuICBwdWJsaWMgdGhlcm1hbEZsb3dQY3QgPSA1NTsgLy8gMTAgLi4gMTAwXG5cbiAgcHVibGljIGRheXNpZGVUZW1wQyA9IDQzMDA7XG4gIHB1YmxpYyBuaWdodHNpZGVUZW1wQyA9IDI5MDA7XG4gIHB1YmxpYyB0ZW1wU3dpbmdDID0gMTQwMDtcbiAgcHVibGljIGgyUGVyY2VudCA9IDUwO1xuICBwdWJsaWMgYXRvbTJIUGVyY2VudCA9IDUwO1xuXG4gIHB1YmxpYyBvcHRpbWFsV2luZEttcyA9IDYuMjtcbiAgcHVibGljIG9wdGltYWxUaGVybWFsUGN0ID0gNjI7XG5cbiAgcHVibGljIHN0YWJpbGl0eSA9IDEwMDtcbiAgcHVibGljIHJlc2VhcmNoUHJvZ3Jlc3MgPSAwO1xuICBwdWJsaWMgc2NvcmUgPSAwO1xuICBwdWJsaWMgaGlnaFNjb3JlID0gMDtcbiAgcHVibGljIG1hc3RlcnlBY2hpZXZlZCA9IGZhbHNlO1xuXG4gIHB1YmxpYyBzdGVsbGFyRmxhcmUgPSAwO1xuICBwdWJsaWMgdHVyYnVsZW5jZUxldmVsID0gMDtcbiAgcHVibGljIHN0YXRpY0ZsYXNoID0gMDtcbiAgcHVibGljIHZvcnRpY2VzOiBUdXJidWxlbmNlVm9ydGV4W10gPSBbXTtcblxuICBwdWJsaWMgZGFtcGVyQ29vbGRvd24gPSAwO1xuICBwdWJsaWMgcmVhZG9ubHkgZGFtcGVyTWF4Q29vbGRvd24gPSA4O1xuXG4gIHB1YmxpYyBlbGFwc2VkU2VjID0gMDtcblxuICBwcml2YXRlIG5leHRWb3J0ZXhJZCA9IDE7XG4gIHByaXZhdGUgdHVyYnVsZW5jZVRpbWVyID0gNi41O1xuICBwcml2YXRlIGNvbmNlcHRUaW1lcnMgPSB7XG4gICAgZGlzc29jaWF0aW9uOiBmYWxzZSxcbiAgICByZWNvbWJpbmF0aW9uOiBmYWxzZSxcbiAgICB0dXJidWxlbmNlOiBmYWxzZSxcbiAgfTtcbiAgcHJpdmF0ZSBybmdTdGF0ZSA9IDEzMzc7XG5cbiAgY29uc3RydWN0b3IoaW5pdGlhbEhpZ2hTY29yZSA9IDApIHtcbiAgICBzdXBlcigpO1xuICAgIHRoaXMuaGlnaFNjb3JlID0gaW5pdGlhbEhpZ2hTY29yZTtcbiAgICB0aGlzLnJlY29tcHV0ZUF0bW9zcGhlcmUoMC4wMTYpO1xuICB9XG5cbiAgcHJpdmF0ZSByYW5kKCk6IG51bWJlciB7XG4gICAgLy8gRGV0ZXJtaW5pc3RpYyBMQ0cgc28gd2luZG93LmdhbWUuc2ltKHNlY29uZHMpIGlzIHJlcGVhdGFibGVcbiAgICB0aGlzLnJuZ1N0YXRlID0gKHRoaXMucm5nU3RhdGUgKiAxNjY0NTI1ICsgMTAxMzkwNDIyMykgPj4+IDA7XG4gICAgcmV0dXJuIHRoaXMucm5nU3RhdGUgLyA0Mjk0OTY3Mjk2O1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3UnVuKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zdGFnZUluZGV4ID0gMDtcbiAgICB0aGlzLndpbmRTcGVlZEttcyA9IDUuNDtcbiAgICB0aGlzLnRoZXJtYWxGbG93UGN0ID0gNTQ7XG4gICAgdGhpcy5zdGFiaWxpdHkgPSAxMDA7XG4gICAgdGhpcy5yZXNlYXJjaFByb2dyZXNzID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLm1hc3RlcnlBY2hpZXZlZCA9IGZhbHNlO1xuICAgIHRoaXMuc3RlbGxhckZsYXJlID0gMDtcbiAgICB0aGlzLnR1cmJ1bGVuY2VMZXZlbCA9IDA7XG4gICAgdGhpcy5zdGF0aWNGbGFzaCA9IDA7XG4gICAgdGhpcy52b3J0aWNlcyA9IFtdO1xuICAgIHRoaXMuZGFtcGVyQ29vbGRvd24gPSAwO1xuICAgIHRoaXMuZWxhcHNlZFNlYyA9IDA7XG4gICAgdGhpcy50dXJidWxlbmNlVGltZXIgPSA3LjU7XG4gICAgdGhpcy5ybmdTdGF0ZSA9IDEzMzc7XG4gICAgdGhpcy5yZWNvbXB1dGVBdG1vc3BoZXJlKDAuMDE2KTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTdGFnZSgpIHtcbiAgICByZXR1cm4gU1RBR0VTW01hdGgubWluKHRoaXMuc3RhZ2VJbmRleCwgU1RBR0VTLmxlbmd0aCAtIDEpXTtcbiAgfVxuXG4gIHB1YmxpYyBnZXQgaGFzUGhhc2VNYXJrZXJzKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLnN0YWdlSW5kZXggPj0gMTtcbiAgfVxuXG4gIHB1YmxpYyBnZXQgaGFzTWFnRGFtcGVyKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLnN0YWdlSW5kZXggPj0gMjtcbiAgfVxuXG4gIHB1YmxpYyBnZXQgaGFzR2NtVHJpbSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5zdGFnZUluZGV4ID49IDM7XG4gIH1cblxuICBwdWJsaWMgc2V0V2luZFNwZWVkKHZhbDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy53aW5kU3BlZWRLbXMgPSBNYXRoLm1heCgxLjAsIE1hdGgubWluKDEyLjAsIE1hdGgucm91bmQodmFsICogMTApIC8gMTApKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRUaGVybWFsRmxvdyh2YWw6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGhlcm1hbEZsb3dQY3QgPSBNYXRoLm1heCgxMCwgTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKHZhbCkpKTtcbiAgfVxuXG4gIHB1YmxpYyBzcGF3blR1cmJ1bGVuY2VWb3J0ZXgoaW50ZW5zaXR5T3ZlcnJpZGU/OiBudW1iZXIpOiBUdXJidWxlbmNlVm9ydGV4IHtcbiAgICAvLyBTcGF3biBtb3N0bHkgbmVhciB0aGUgdHdpbGlnaHQgdGVybWluYXRvciAodG9wL2JvdHRvbS9taWQgYXJjcyB3aGVyZSBzaGVhciBwZWFrcylcbiAgICBjb25zdCBzaWRlID0gdGhpcy5yYW5kKCkgPiAwLjUgPyAxIDogLTE7XG4gICAgY29uc3QgYW5nbGUgPSBzaWRlICogKE1hdGguUEkgKiAwLjUpICsgKHRoaXMucmFuZCgpIC0gMC41KSAqIDEuMTU7XG4gICAgY29uc3QgcmFkaXVzRnJhYyA9IDAuMzUgKyB0aGlzLnJhbmQoKSAqIDAuNDg7XG4gICAgY29uc3QgaW50ZW5zaXR5ID0gaW50ZW5zaXR5T3ZlcnJpZGUgPz8gKDAuNTggKyB0aGlzLnJhbmQoKSAqIDAuMzgpO1xuICAgIGNvbnN0IHR0bCA9IDUuNSArIHRoaXMucmFuZCgpICogMy41O1xuXG4gICAgY29uc3Qgdm9ydGV4OiBUdXJidWxlbmNlVm9ydGV4ID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dFZvcnRleElkKyssXG4gICAgICBhbmdsZSxcbiAgICAgIHJhZGl1c0ZyYWMsXG4gICAgICBpbnRlbnNpdHksXG4gICAgICB0dGwsXG4gICAgICBtYXhUdGw6IHR0bCxcbiAgICB9O1xuICAgIHRoaXMudm9ydGljZXMucHVzaCh2b3J0ZXgpO1xuICAgIGlmICh0aGlzLnZvcnRpY2VzLmxlbmd0aCA+IDQpIHtcbiAgICAgIHRoaXMudm9ydGljZXMuc2hpZnQoKTtcbiAgICB9XG5cbiAgICB0aGlzLnN0YXRpY0ZsYXNoID0gTWF0aC5taW4oMSwgTWF0aC5tYXgodGhpcy5zdGF0aWNGbGFzaCwgMC43MiArIGludGVuc2l0eSAqIDAuMjgpKTtcbiAgICB0aGlzLmVtaXQoJ3R1cmJ1bGVuY2VIaXQnLCBpbnRlbnNpdHkpO1xuXG4gICAgaWYgKCF0aGlzLmNvbmNlcHRUaW1lcnMudHVyYnVsZW5jZSkge1xuICAgICAgdGhpcy5jb25jZXB0VGltZXJzLnR1cmJ1bGVuY2UgPSB0cnVlO1xuICAgICAgdGhpcy5lbWl0KCdjb25jZXB0VHJpZ2dlcicsICd0dXJidWxlbmNlJyk7XG4gICAgfVxuXG4gICAgcmV0dXJuIHZvcnRleDtcbiAgfVxuXG4gIHB1YmxpYyBkaXNwZXJzZVZvcnRleChpZDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgY29uc3QgaWR4ID0gdGhpcy52b3J0aWNlcy5maW5kSW5kZXgoKHYpID0+IHYuaWQgPT09IGlkKTtcbiAgICBpZiAoaWR4ID09PSAtMSkgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMudm9ydGljZXMuc3BsaWNlKGlkeCwgMSk7XG4gICAgdGhpcy5zY29yZSArPSAzNTtcbiAgICB0aGlzLnN0YWJpbGl0eSA9IE1hdGgubWluKDEwMCwgdGhpcy5zdGFiaWxpdHkgKyA0KTtcbiAgICB0aGlzLmVtaXQoJ3ZvcnRleENsZWFyZWQnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBmaXJlTWFnbmV0aWNEYW1wZXIoKTogYm9vbGVhbiB7XG4gICAgaWYgKCF0aGlzLmhhc01hZ0RhbXBlciB8fCB0aGlzLmRhbXBlckNvb2xkb3duID4gMCB8fCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIHRoaXMuZGFtcGVyQ29vbGRvd24gPSB0aGlzLmRhbXBlck1heENvb2xkb3duO1xuICAgIGNvbnN0IGNsZWFyZWQgPSB0aGlzLnZvcnRpY2VzLmxlbmd0aDtcbiAgICB0aGlzLnZvcnRpY2VzID0gW107XG4gICAgdGhpcy50dXJidWxlbmNlTGV2ZWwgPSBNYXRoLm1heCgwLCB0aGlzLnR1cmJ1bGVuY2VMZXZlbCAqIDAuMTUpO1xuICAgIHRoaXMuc3RhdGljRmxhc2ggPSAwLjI1O1xuICAgIHRoaXMuc3RhYmlsaXR5ID0gTWF0aC5taW4oMTAwLCB0aGlzLnN0YWJpbGl0eSArIDggKyBjbGVhcmVkICogNCk7XG4gICAgdGhpcy5zY29yZSArPSA1MCArIGNsZWFyZWQgKiA0MDtcbiAgICB0aGlzLmVtaXQoJ2RhbXBlckZpcmVkJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgc3RlcChyYXdEdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjEsIE1hdGgubWF4KDAsIHJhd0R0KSk7XG4gICAgaWYgKGR0IDw9IDApIHJldHVybjtcblxuICAgIC8vIEdlbnRsZSBpZGxlIG1vdGlvbiBvbiB0aXRsZSBzY3JlZW5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuZWxhcHNlZFNlYyArPSBkdDtcbiAgICAgIHRoaXMuc3RlbGxhckZsYXJlID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkU2VjICogMC40NSkgKiAwLjE4O1xuICAgICAgdGhpcy5zdGF0aWNGbGFzaCA9IE1hdGgubWF4KDAsIHRoaXMuc3RhdGljRmxhc2ggLSBkdCAqIDEuOCk7XG4gICAgICB0aGlzLnJlY29tcHV0ZUF0bW9zcGhlcmUoZHQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5lbGFwc2VkU2VjICs9IGR0O1xuICAgIGNvbnN0IHN0YWdlID0gdGhpcy5nZXRTdGFnZSgpO1xuXG4gICAgLy8gQ29vbGRvd25zICYgZmxhc2ggZGVjYXlcbiAgICBpZiAodGhpcy5kYW1wZXJDb29sZG93biA+IDApIHtcbiAgICAgIHRoaXMuZGFtcGVyQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLmRhbXBlckNvb2xkb3duIC0gZHQpO1xuICAgIH1cbiAgICB0aGlzLnN0YXRpY0ZsYXNoID0gTWF0aC5tYXgoMCwgdGhpcy5zdGF0aWNGbGFzaCAtIGR0ICogMS40NSk7XG5cbiAgICAvLyBTdGVsbGFyIGZsYXJlIG9zY2lsbGF0aW9uIChBLXR5cGUgc3RhciB2YXJpYWJpbGl0eSlcbiAgICBjb25zdCBvbWVnYSA9IChNYXRoLlBJICogMikgLyBzdGFnZS5mbGFyZVBlcmlvZFNlYztcbiAgICB0aGlzLnN0ZWxsYXJGbGFyZSA9XG4gICAgICBNYXRoLnNpbih0aGlzLmVsYXBzZWRTZWMgKiBvbWVnYSkgKiBzdGFnZS5mbGFyZUFtcGxpdHVkZSArXG4gICAgICBNYXRoLnNpbih0aGlzLmVsYXBzZWRTZWMgKiBvbWVnYSAqIDIuMyArIDEuMSkgKiBzdGFnZS5mbGFyZUFtcGxpdHVkZSAqIDAuMzU7XG5cbiAgICAvLyBVcGRhdGUgYWN0aXZlIHR1cmJ1bGVuY2Ugdm9ydGljZXNcbiAgICBsZXQgYWN0aXZlVHVyYiA9IDA7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMudm9ydGljZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHYgPSB0aGlzLnZvcnRpY2VzW2ldO1xuICAgICAgdi50dGwgLT0gZHQ7XG4gICAgICB2LmFuZ2xlICs9IGR0ICogKDAuMjggKyB2LmludGVuc2l0eSAqIDAuMjIpO1xuICAgICAgaWYgKHYudHRsIDw9IDApIHtcbiAgICAgICAgdGhpcy52b3J0aWNlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmVUdXJiICs9IHYuaW50ZW5zaXR5O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEV4Y2Vzc2l2ZSB3aW5kIHNwZWVkIGFsc28gY3JlYXRlcyBzaGVhciB0dXJidWxlbmNlXG4gICAgY29uc3Qgc2hlYXJFeGNlc3MgPSBNYXRoLm1heCgwLCAodGhpcy53aW5kU3BlZWRLbXMgLSA5LjQpIC8gMi42KTtcbiAgICBjb25zdCB0YXJnZXRUdXJiID0gTWF0aC5taW4oMSwgYWN0aXZlVHVyYiAqIDAuNTUgKyBzaGVhckV4Y2VzcyAqIDAuNSk7XG4gICAgY29uc3QgZ2NtRGFtcCA9IHRoaXMuaGFzR2NtVHJpbSA/IDAuNzggOiAxLjA7XG4gICAgdGhpcy50dXJidWxlbmNlTGV2ZWwgKz0gKHRhcmdldFR1cmIgKiBnY21EYW1wIC0gdGhpcy50dXJidWxlbmNlTGV2ZWwpICogTWF0aC5taW4oMSwgZHQgKiA0LjUpO1xuXG4gICAgLy8gUGVyaW9kaWMgcmFuZG9tIHN1cGVyc29uaWMgdHVyYnVsZW5jZSBndXN0c1xuICAgIHRoaXMudHVyYnVsZW5jZVRpbWVyIC09IGR0ICogKDAuNjUgKyBzdGFnZS50dXJidWxlbmNlUmF0ZSAqIDAuNik7XG4gICAgaWYgKHRoaXMudHVyYnVsZW5jZVRpbWVyIDw9IDApIHtcbiAgICAgIHRoaXMudHVyYnVsZW5jZVRpbWVyID0gNS41ICsgdGhpcy5yYW5kKCkgKiA1LjA7XG4gICAgICB0aGlzLnNwYXduVHVyYnVsZW5jZVZvcnRleCgpO1xuICAgIH1cblxuICAgIC8vIFJlY29tcHV0ZSB0aGVybW9keW5hbWljIEgyIDwtPiAySCBiYWxhbmNlXG4gICAgdGhpcy5yZWNvbXB1dGVBdG1vc3BoZXJlKGR0KTtcblxuICAgIC8vIEVkdWNhdGlvbmFsIGNvbmNlcHQgYXV0by10cmlnZ2VycyAoZmlyc3QgdGltZSBwbGF5ZXIgaGl0cyBrZXkgbWlsZXN0b25lcylcbiAgICBpZiAoIXRoaXMuY29uY2VwdFRpbWVycy5kaXNzb2NpYXRpb24gJiYgdGhpcy5lbGFwc2VkU2VjID4gNS4wKSB7XG4gICAgICB0aGlzLmNvbmNlcHRUaW1lcnMuZGlzc29jaWF0aW9uID0gdHJ1ZTtcbiAgICAgIHRoaXMuZW1pdCgnY29uY2VwdFRyaWdnZXInLCAnZGlzc29jaWF0aW9uJyk7XG4gICAgfSBlbHNlIGlmICghdGhpcy5jb25jZXB0VGltZXJzLnJlY29tYmluYXRpb24gJiYgdGhpcy5lbGFwc2VkU2VjID4gMTMuMCkge1xuICAgICAgdGhpcy5jb25jZXB0VGltZXJzLnJlY29tYmluYXRpb24gPSB0cnVlO1xuICAgICAgdGhpcy5lbWl0KCdjb25jZXB0VHJpZ2dlcicsICdyZWNvbWJpbmF0aW9uJyk7XG4gICAgfVxuXG4gICAgLy8gU3RhYmlsaXR5ICYgUmVzZWFyY2ggcHJvZ3Jlc3Npb25cbiAgICBjb25zdCBzd2luZ0V4Y2VzcyA9IHRoaXMudGVtcFN3aW5nQyAtIHN0YWdlLnRhcmdldFN3aW5nTWF4QztcbiAgICBjb25zdCBnY21NYXJnaW4gPSB0aGlzLmhhc0djbVRyaW0gPyAxMTAgOiAwO1xuXG4gICAgaWYgKHN3aW5nRXhjZXNzIDw9IGdjbU1hcmdpbikge1xuICAgICAgLy8gQmFsYW5jZWQgYXRtb3NwaGVyZSEgUmVjb3ZlciBzdGFiaWxpdHkgYW5kIGVhcm4gcmVzZWFyY2ggZGF0YVxuICAgICAgY29uc3QgcXVhbGl0eSA9IE1hdGgubWF4KDAuMjUsIE1hdGgubWluKDEuMjUsIDEuMCAtIHN3aW5nRXhjZXNzIC8gNjAwKSk7XG4gICAgICB0aGlzLnN0YWJpbGl0eSA9IE1hdGgubWluKDEwMCwgdGhpcy5zdGFiaWxpdHkgKyBkdCAqIDUuMiAqIHF1YWxpdHkpO1xuICAgICAgdGhpcy5yZXNlYXJjaFByb2dyZXNzICs9IGR0ICogc3RhZ2UucmVzZWFyY2hTcGVlZCAqIHF1YWxpdHk7XG4gICAgICB0aGlzLnNjb3JlICs9IGR0ICogKDI4ICsgdGhpcy5zdGFnZUluZGV4ICogMTIpICogcXVhbGl0eTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gRXh0cmVtZSBcdTAzOTRUIG9yIHVubWFuYWdlZCB0dXJidWxlbmNlIGRyYWlucyBtb2RlbCBzdGFiaWxpdHlcbiAgICAgIGNvbnN0IGRyYWluUmF0ZSA9IE1hdGgubWluKDE0LCAyLjIgKyAoc3dpbmdFeGNlc3MgLSBnY21NYXJnaW4pICogMC4wMTEgKyB0aGlzLnR1cmJ1bGVuY2VMZXZlbCAqIDQuOCk7XG4gICAgICB0aGlzLnN0YWJpbGl0eSA9IE1hdGgubWF4KDAsIHRoaXMuc3RhYmlsaXR5IC0gZHQgKiBkcmFpblJhdGUpO1xuICAgICAgaWYgKHRoaXMuc3RhYmlsaXR5IDwgMzUgJiYgdGhpcy5zdGF0aWNGbGFzaCA8IDAuMjUpIHtcbiAgICAgICAgdGhpcy5zdGF0aWNGbGFzaCA9IDAuMzU7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLmhpZ2hTY29yZSkge1xuICAgICAgdGhpcy5oaWdoU2NvcmUgPSBNYXRoLmZsb29yKHRoaXMuc2NvcmUpO1xuICAgIH1cblxuICAgIC8vIFN0YWdlIHByb2dyZXNzaW9uIHdoZW4gcmVzZWFyY2ggaGl0cyAxMDAlXG4gICAgaWYgKHRoaXMucmVzZWFyY2hQcm9ncmVzcyA+PSAxMDApIHtcbiAgICAgIGlmICh0aGlzLnN0YWdlSW5kZXggPCBTVEFHRVMubGVuZ3RoIC0gMSkge1xuICAgICAgICB0aGlzLnN0YWdlSW5kZXggKz0gMTtcbiAgICAgICAgdGhpcy5yZXNlYXJjaFByb2dyZXNzID0gMDtcbiAgICAgICAgdGhpcy5zdGFiaWxpdHkgPSBNYXRoLm1pbigxMDAsIHRoaXMuc3RhYmlsaXR5ICsgMjUpO1xuICAgICAgICB0aGlzLnNjb3JlICs9IDMwMDtcbiAgICAgICAgY29uc3QgbmV4dFN0YWdlID0gdGhpcy5nZXRTdGFnZSgpO1xuICAgICAgICBjb25zdCB1bmxvY2tJZCA9XG4gICAgICAgICAgbmV4dFN0YWdlLnVubG9ja1Rvb2wgIT09ICdub25lJyA/IG5leHRTdGFnZS51bmxvY2tUb29sIDogdW5kZWZpbmVkO1xuICAgICAgICB0aGlzLmVtaXQoJ3N0YWdlQWR2YW5jZScsIHRoaXMuc3RhZ2VJbmRleCwgdW5sb2NrSWQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gRW5kbGVzcyByZXNlYXJjaCBtYXN0ZXJ5IGxvb3BcbiAgICAgICAgdGhpcy5yZXNlYXJjaFByb2dyZXNzID0gMTAwO1xuICAgICAgICBpZiAoIXRoaXMubWFzdGVyeUFjaGlldmVkKSB7XG4gICAgICAgICAgdGhpcy5tYXN0ZXJ5QWNoaWV2ZWQgPSB0cnVlO1xuICAgICAgICAgIHRoaXMuc2NvcmUgKz0gNzUwO1xuICAgICAgICAgIHRoaXMuZW1pdCgnc3RhZ2VBZHZhbmNlJywgdGhpcy5zdGFnZUluZGV4LCB1bmRlZmluZWQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgbW9kZWwgY29sbGFwc2VcbiAgICBpZiAodGhpcy5zdGFiaWxpdHkgPD0gMCkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgTWF0aC5mbG9vcih0aGlzLnNjb3JlKSk7XG4gICAgICB0aGlzLmVtaXQoXG4gICAgICAgICdnYW1lT3ZlcicsXG4gICAgICAgICdFeHRyZW1lIGRheS10by1uaWdodCB0ZW1wZXJhdHVyZSBzd2luZ3MgZGVzdGFiaWxpemVkIHRoZSBLRUxULTliIGF0bW9zcGhlcmljIG1vZGVsLidcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWNvbXB1dGVBdG1vc3BoZXJlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFnZSA9IHRoaXMuZ2V0U3RhZ2UoKTtcbiAgICBjb25zdCBmbHV4ID0gc3RhZ2UuYmFzZVN0ZWxsYXJGbHV4ICsgdGhpcy5zdGVsbGFyRmxhcmU7XG5cbiAgICAvLyBPcHRpbWFsIGNvbnRyb2wgcG9pbnRzIHNoaWZ0IGR5bmFtaWNhbGx5IHdpdGggc3RlbGxhciBmbHV4ICYgdHVyYnVsZW5jZVxuICAgIHRoaXMub3B0aW1hbFdpbmRLbXMgPSBNYXRoLm1heChcbiAgICAgIDIuNSxcbiAgICAgIE1hdGgubWluKDEwLjIsIDUuNCArIChmbHV4IC0gMS4wKSAqIDYuNSAtIHRoaXMudHVyYnVsZW5jZUxldmVsICogMS4xKVxuICAgICk7XG4gICAgdGhpcy5vcHRpbWFsVGhlcm1hbFBjdCA9IE1hdGgubWF4KFxuICAgICAgMjUsXG4gICAgICBNYXRoLm1pbig5MiwgNTggKyAoZmx1eCAtIDEuMCkgKiA0OCArIHRoaXMudHVyYnVsZW5jZUxldmVsICogMTIpXG4gICAgKTtcblxuICAgIC8vIERpc3RhbmNlIGZyb20gb3B0aW1hbCBjaGVtaWNhbCB0cmFuc3BvcnQgZWZmaWNpZW5jeVxuICAgIGNvbnN0IHdpbmRFcnIgPSBNYXRoLmFicyh0aGlzLndpbmRTcGVlZEttcyAtIHRoaXMub3B0aW1hbFdpbmRLbXMpIC8gNC4yO1xuICAgIGNvbnN0IHRoZXJtYWxFcnIgPSBNYXRoLmFicyh0aGlzLnRoZXJtYWxGbG93UGN0IC0gdGhpcy5vcHRpbWFsVGhlcm1hbFBjdCkgLyA0MjtcbiAgICBjb25zdCB0cmFuc3BvcnRFZmZpY2llbmN5ID0gTWF0aC5tYXgoXG4gICAgICAwLjEyLFxuICAgICAgTWF0aC5taW4oMS4wLCAxLjAgLSAod2luZEVyciAqIDAuNTggKyB0aGVybWFsRXJyICogMC41MikgLSB0aGlzLnR1cmJ1bGVuY2VMZXZlbCAqIDAuMzQpXG4gICAgKTtcblxuICAgIC8vIERpc3NvY2lhdGlvbiBmcmFjdGlvbiAoMkggYmFyZSBhdG9tcyk6IHJpc2VzIHdpdGggc3RlbGxhciBoZWF0ICYgd2luZCBzd2VlcFxuICAgIGNvbnN0IHRhcmdldDJIID0gTWF0aC5tYXgoXG4gICAgICAxOCxcbiAgICAgIE1hdGgubWluKDg2LCA0OCArIChmbHV4IC0gMS4wKSAqIDQyICsgKHRoaXMud2luZFNwZWVkS21zIC0gNS41KSAqIDMuMSAtIHRoaXMudHVyYnVsZW5jZUxldmVsICogMTIpXG4gICAgKTtcbiAgICB0aGlzLmF0b20ySFBlcmNlbnQgKz0gKHRhcmdldDJIIC0gdGhpcy5hdG9tMkhQZXJjZW50KSAqIE1hdGgubWluKDEsIGR0ICogNCk7XG4gICAgdGhpcy5oMlBlcmNlbnQgPSAxMDAgLSB0aGlzLmF0b20ySFBlcmNlbnQ7XG5cbiAgICAvLyBEYXlzaWRlIHRlbXBlcmF0dXJlICh+NCwwNTBcdTAwQjBDIHRvIDQsNjUwXHUwMEIwQyk6IGRpc3NvY2lhdGlvbiBjb29scyBwZWFrIGRheXNpZGUgaGVhdFxuICAgIGNvbnN0IHJhd0RheXNpZGUgPSA0MzIwICsgKGZsdXggLSAxLjApICogNjIwO1xuICAgIGNvbnN0IGRpc3NvY2lhdGlvbkNvb2xpbmcgPSB0cmFuc3BvcnRFZmZpY2llbmN5ICogMzQwO1xuICAgIGNvbnN0IHRhcmdldERheSA9IHJhd0RheXNpZGUgLSBkaXNzb2NpYXRpb25Db29saW5nICsgdGhpcy50dXJidWxlbmNlTGV2ZWwgKiAxOTA7XG5cbiAgICAvLyBOaWdodHNpZGUgdGVtcGVyYXR1cmUgKH4yLDE1MFx1MDBCMEMgdG8gMyw0NTBcdTAwQjBDKTogcmVjb21iaW5hdGlvbiByZWxlYXNlcyBsYXRlbnQgaGVhdCFcbiAgICBjb25zdCByYXdOaWdodHNpZGUgPSAyMjUwICsgKGZsdXggLSAxLjApICogMTgwO1xuICAgIGNvbnN0IHJlY29tYmluYXRpb25XYXJtaW5nID0gdHJhbnNwb3J0RWZmaWNpZW5jeSAqIDkyMDtcbiAgICBjb25zdCB0YXJnZXROaWdodCA9IHJhd05pZ2h0c2lkZSArIHJlY29tYmluYXRpb25XYXJtaW5nIC0gdGhpcy50dXJidWxlbmNlTGV2ZWwgKiAyNDA7XG5cbiAgICBjb25zdCBsZXJwID0gTWF0aC5taW4oMSwgZHQgKiAzLjgpO1xuICAgIHRoaXMuZGF5c2lkZVRlbXBDICs9ICh0YXJnZXREYXkgLSB0aGlzLmRheXNpZGVUZW1wQykgKiBsZXJwO1xuICAgIHRoaXMubmlnaHRzaWRlVGVtcEMgKz0gKHRhcmdldE5pZ2h0IC0gdGhpcy5uaWdodHNpZGVUZW1wQykgKiBsZXJwO1xuICAgIHRoaXMudGVtcFN3aW5nQyA9IE1hdGgubWF4KDQwMCwgdGhpcy5kYXlzaWRlVGVtcEMgLSB0aGlzLm5pZ2h0c2lkZVRlbXBDKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBTaW11bGF0aW9uU25hcHNob3Qge1xuICAgIGNvbnN0IHN0YWdlID0gdGhpcy5nZXRTdGFnZSgpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgcGF1c2VkOiB0aGlzLnBhdXNlZCxcbiAgICAgIHN0YWdlSW5kZXg6IHRoaXMuc3RhZ2VJbmRleCxcbiAgICAgIHN0YWdlTmFtZTogc3RhZ2UubmFtZSxcbiAgICAgIGRheXNpZGVUZW1wQzogTWF0aC5yb3VuZCh0aGlzLmRheXNpZGVUZW1wQyksXG4gICAgICBuaWdodHNpZGVUZW1wQzogTWF0aC5yb3VuZCh0aGlzLm5pZ2h0c2lkZVRlbXBDKSxcbiAgICAgIHRlbXBTd2luZ0M6IE1hdGgucm91bmQodGhpcy50ZW1wU3dpbmdDKSxcbiAgICAgIHRhcmdldFN3aW5nTWF4Qzogc3RhZ2UudGFyZ2V0U3dpbmdNYXhDLFxuICAgICAgaDJQZXJjZW50OiBNYXRoLnJvdW5kKHRoaXMuaDJQZXJjZW50KSxcbiAgICAgIGF0b20ySFBlcmNlbnQ6IE1hdGgucm91bmQodGhpcy5hdG9tMkhQZXJjZW50KSxcbiAgICAgIHdpbmRTcGVlZEttczogdGhpcy53aW5kU3BlZWRLbXMsXG4gICAgICB0aGVybWFsRmxvd1BjdDogdGhpcy50aGVybWFsRmxvd1BjdCxcbiAgICAgIG9wdGltYWxXaW5kS21zOiB0aGlzLm9wdGltYWxXaW5kS21zLFxuICAgICAgb3B0aW1hbFRoZXJtYWxQY3Q6IHRoaXMub3B0aW1hbFRoZXJtYWxQY3QsXG4gICAgICBzdGFiaWxpdHk6IE1hdGgucm91bmQodGhpcy5zdGFiaWxpdHkpLFxuICAgICAgcmVzZWFyY2hQcm9ncmVzczogTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKHRoaXMucmVzZWFyY2hQcm9ncmVzcykpLFxuICAgICAgc2NvcmU6IE1hdGguZmxvb3IodGhpcy5zY29yZSksXG4gICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KHRoaXMuaGlnaFNjb3JlLCBNYXRoLmZsb29yKHRoaXMuc2NvcmUpKSxcbiAgICAgIHN0ZWxsYXJGbGFyZTogdGhpcy5zdGVsbGFyRmxhcmUsXG4gICAgICB0dXJidWxlbmNlTGV2ZWw6IHRoaXMudHVyYnVsZW5jZUxldmVsLFxuICAgICAgc3RhdGljRmxhc2g6IHRoaXMuc3RhdGljRmxhc2gsXG4gICAgICB2b3J0aWNlczogdGhpcy52b3J0aWNlcy5tYXAoKHYpID0+ICh7IC4uLnYgfSkpLFxuICAgICAgaGFzUGhhc2VNYXJrZXJzOiB0aGlzLmhhc1BoYXNlTWFya2VycyxcbiAgICAgIGhhc01hZ0RhbXBlcjogdGhpcy5oYXNNYWdEYW1wZXIsXG4gICAgICBoYXNHY21UcmltOiB0aGlzLmhhc0djbVRyaW0sXG4gICAgICBkYW1wZXJDb29sZG93bjogdGhpcy5kYW1wZXJDb29sZG93bixcbiAgICAgIGRhbXBlck1heENvb2xkb3duOiB0aGlzLmRhbXBlck1heENvb2xkb3duLFxuICAgICAgbWFzdGVyeUFjaGlldmVkOiB0aGlzLm1hc3RlcnlBY2hpZXZlZCxcbiAgICAgIGVsYXBzZWRTZWM6IHRoaXMuZWxhcHNlZFNlYyxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQ09OQ0VQVFMsIEdMT1NTQVJZX1RFUk1TLCBTVEFHRVMsIFRVVE9SSUFMX1NURVBTIH0gZnJvbSAnLi9jb250ZW50JztcbmltcG9ydCB7IEdhbWVBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgU2ltdWxhdGlvbkVuZ2luZSB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBTaW11bGF0aW9uU25hcHNob3QgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIFVJTWFuYWdlciB7XG4gIHByaXZhdGUgc2ltOiBTaW11bGF0aW9uRW5naW5lO1xuICBwcml2YXRlIGF1ZGlvOiBHYW1lQXVkaW87XG4gIHByaXZhdGUgb25TYXZlUmVxdWVzdDogKCkgPT4gdm9pZDtcblxuICBwcml2YXRlIGh1ZFRvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdG9wJykhO1xuICBwcml2YXRlIGh1ZEJvdHRvbSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYm90dG9tJykhO1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgc3RhZ2VCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFnZS1iYWRnZScpITtcbiAgcHJpdmF0ZSBzdGFnZU5hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2UtbmFtZScpITtcbiAgcHJpdmF0ZSByZXNlYXJjaEZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzZWFyY2gtZmlsbCcpITtcbiAgcHJpdmF0ZSByZXNlYXJjaFBjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXNlYXJjaC1wY3QnKSE7XG4gIHByaXZhdGUgc2NvcmVWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2NvcmUtdmFsJykhO1xuICBwcml2YXRlIGJ0bkdsb3NzYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHZhbERheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtZGF5JykhO1xuICBwcml2YXRlIGJhckRheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItZGF5JykhO1xuICBwcml2YXRlIHZhbE5pZ2h0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1uaWdodCcpITtcbiAgcHJpdmF0ZSBiYXJOaWdodCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItbmlnaHQnKSE7XG4gIHByaXZhdGUgY2FyZFN3aW5nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhcmQtc3dpbmcnKSE7XG4gIHByaXZhdGUgdmFsU3dpbmcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXN3aW5nJykhO1xuICBwcml2YXRlIGJhclN3aW5nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1zd2luZycpITtcbiAgcHJpdmF0ZSBzdWJTd2luZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdWItc3dpbmcnKSE7XG4gIHByaXZhdGUgdmFsUmF0aW8gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXJhdGlvJykhO1xuICBwcml2YXRlIGJhckgyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1oMicpITtcbiAgcHJpdmF0ZSBiYXIySCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItMmgnKSE7XG4gIHByaXZhdGUgY2FyZFN0YWJpbGl0eSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXJkLXN0YWJpbGl0eScpITtcbiAgcHJpdmF0ZSB2YWxTdGFiaWxpdHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXN0YWJpbGl0eScpITtcbiAgcHJpdmF0ZSBiYXJTdGFiaWxpdHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLXN0YWJpbGl0eScpITtcbiAgcHJpdmF0ZSBzdWJTdGFiaWxpdHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3ViLXN0YWJpbGl0eScpITtcbiAgcHJpdmF0ZSBhbGVydEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhbGVydC1iYW5uZXInKSE7XG5cbiAgcHJpdmF0ZSBzbGlkZXJXaW5kID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci13aW5kJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb3V0V2luZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZWFkb3V0LXdpbmQnKSE7XG4gIHByaXZhdGUgdGFyZ2V0V2luZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YXJnZXQtd2luZCcpITtcbiAgcHJpdmF0ZSBzbGlkZXJUaGVybWFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci10aGVybWFsJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb3V0VGhlcm1hbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZWFkb3V0LXRoZXJtYWwnKSE7XG4gIHByaXZhdGUgdGFyZ2V0VGhlcm1hbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YXJnZXQtdGhlcm1hbCcpITtcbiAgcHJpdmF0ZSBidG5EYW1wZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWRhbXBlcicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRvb2xTdGF0dXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbC1zdGF0dXMnKSE7XG5cbiAgLy8gVHV0b3JpYWwgZWxlbWVudHNcbiAgcHJpdmF0ZSB0dXRvcmlhbERvY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtZG9jaycpITtcbiAgcHJpdmF0ZSB0dXRTdGVwVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1zdGVwLXRhZycpITtcbiAgcHJpdmF0ZSB0dXRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtdGl0bGUnKSE7XG4gIHByaXZhdGUgdHV0Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtYm9keScpITtcbiAgcHJpdmF0ZSB0dXRQbGFpbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtcGxhaW4nKSE7XG4gIHByaXZhdGUgYnRuVHV0U2tpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LXNraXAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5UdXROZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIC8vIENvbmNlcHQgcG9wdXAgZWxlbWVudHNcbiAgcHJpdmF0ZSBjb25jZXB0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1tb2RhbCcpITtcbiAgcHJpdmF0ZSBjb25jZXB0VGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdGFnJykhO1xuICBwcml2YXRlIGNvbmNlcHRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXRpdGxlJykhO1xuICBwcml2YXRlIGNvbmNlcHRCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtYm9keScpITtcbiAgcHJpdmF0ZSBjb25jZXB0UGxhaW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1wbGFpbicpITtcbiAgcHJpdmF0ZSBjb25jZXB0UmVhbFdvcmxkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtcmVhbHdvcmxkJykhO1xuICBwcml2YXRlIGJ0bkNvbmNlcHRPayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29uY2VwdC1vaycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIC8vIEdsb3NzYXJ5IGVsZW1lbnRzXG4gIHByaXZhdGUgZ2xvc3NhcnlNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1tb2RhbCcpITtcbiAgcHJpdmF0ZSBnbG9zc2FyeUxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktbGlzdCcpITtcbiAgcHJpdmF0ZSBidG5HbG9zc2FyeUNsb3NlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeS1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIC8vIEVuZCBtb2RhbCBlbGVtZW50c1xuICBwcml2YXRlIGVuZE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1tb2RhbCcpITtcbiAgcHJpdmF0ZSBlbmRUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXRhZycpITtcbiAgcHJpdmF0ZSBlbmRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtdGl0bGUnKSE7XG4gIHByaXZhdGUgZW5kQm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtYm9keScpITtcbiAgcHJpdmF0ZSBlbmRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtc2NvcmUnKSE7XG4gIHByaXZhdGUgZW5kQmVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtYmVzdCcpITtcbiAgcHJpdmF0ZSBlbmRTdGFnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtc3RhZ2UnKSE7XG4gIHByaXZhdGUgYnRuUmVzdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdHV0b3JpYWxJbmRleCA9IDA7XG4gIHByaXZhdGUgc2VlbkNvbmNlcHRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgY29uY2VwdFF1ZXVlOiBzdHJpbmdbXSA9IFtdO1xuICBwcml2YXRlIGFjdGl2ZU1vZGFsOiAnbm9uZScgfCAndHV0b3JpYWwnIHwgJ2NvbmNlcHQnIHwgJ2dsb3NzYXJ5JyB8ICdlbmQnID0gJ25vbmUnO1xuICBwcml2YXRlIHR1dG9yaWFsQ29tcGxldGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoXG4gICAgc2ltOiBTaW11bGF0aW9uRW5naW5lLFxuICAgIGF1ZGlvOiBHYW1lQXVkaW8sXG4gICAgb25TYXZlUmVxdWVzdDogKCkgPT4gdm9pZCxcbiAgICBpbml0aWFsU2VlbkNvbmNlcHRzOiBzdHJpbmdbXSA9IFtdLFxuICAgIGluaXRpYWxUdXRvcmlhbERvbmUgPSBmYWxzZVxuICApIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5vblNhdmVSZXF1ZXN0ID0gb25TYXZlUmVxdWVzdDtcbiAgICB0aGlzLnNlZW5Db25jZXB0cyA9IG5ldyBTZXQoaW5pdGlhbFNlZW5Db25jZXB0cyk7XG4gICAgdGhpcy50dXRvcmlhbENvbXBsZXRlZCA9IGluaXRpYWxUdXRvcmlhbERvbmU7XG5cbiAgICB0aGlzLnBvcHVsYXRlR2xvc3NhcnkoKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuICB9XG5cbiAgcHVibGljIG1hcmtTY2VuZVJlYWR5KCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICB0aGlzLmJ0blN0YXJ0LnRleHRDb250ZW50ID0gJ0xBVU5DSCBTSU1VTEFUSU9OJztcbiAgfVxuXG4gIHB1YmxpYyBnZXRTZWVuQ29uY2VwdHMoKTogc3RyaW5nW10ge1xuICAgIHJldHVybiBBcnJheS5mcm9tKHRoaXMuc2VlbkNvbmNlcHRzKTtcbiAgfVxuXG4gIHB1YmxpYyBpc1R1dG9yaWFsQ29tcGxldGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLnR1dG9yaWFsQ29tcGxldGVkO1xuICB9XG5cbiAgcHJpdmF0ZSBwb3B1bGF0ZUdsb3NzYXJ5KCk6IHZvaWQge1xuICAgIHRoaXMuZ2xvc3NhcnlMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgaXRlbSBvZiBHTE9TU0FSWV9URVJNUykge1xuICAgICAgY29uc3QgZGl2ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBkaXYuY2xhc3NOYW1lID0gJ2dsb3NzYXJ5LWl0ZW0nO1xuICAgICAgZGl2LmlubmVySFRNTCA9IGA8aDQ+JHtpdGVtLnRlcm19PC9oND48cD4ke2l0ZW0uZGVmaW5pdGlvbn08L3A+YDtcbiAgICAgIHRoaXMuZ2xvc3NhcnlMaXN0LmFwcGVuZENoaWxkKGRpdik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5idG5TdGFydC5kaXNhYmxlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc3RhcnRHYW1lcGxheSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zbGlkZXJXaW5kLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zaW0uc2V0V2luZFNwZWVkKHBhcnNlRmxvYXQodGhpcy5zbGlkZXJXaW5kLnZhbHVlKSk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTbGlkZXJUaWNrKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNsaWRlclRoZXJtYWwuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNpbS5zZXRUaGVybWFsRmxvdyhwYXJzZUZsb2F0KHRoaXMuc2xpZGVyVGhlcm1hbC52YWx1ZSkpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2xpZGVyVGljaygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5EYW1wZXIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zaW0uZmlyZU1hZ25ldGljRGFtcGVyKCkpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5RGFtcGVyUHVsc2UoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5vcGVuR2xvc3NhcnkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR2xvc3NhcnlDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlR2xvc3NhcnkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVHV0TmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnR1dG9yaWFsSW5kZXggKz0gMTtcbiAgICAgIGlmICh0aGlzLnR1dG9yaWFsSW5kZXggPj0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoKSB7XG4gICAgICAgIHRoaXMuZmluaXNoVHV0b3JpYWwoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucmVuZGVyVHV0b3JpYWxTdGVwKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blR1dFNraXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5maW5pc2hUdXRvcmlhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Db25jZXB0T2suYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jbG9zZUNvbmNlcHRNb2RhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZXN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuZW5kTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmFjdGl2ZU1vZGFsID0gJ25vbmUnO1xuICAgICAgdGhpcy5zdGFydEdhbWVwbGF5KHRydWUpO1xuICAgIH0pO1xuXG4gICAgLy8gTGlzdGVuIHRvIHNpbXVsYXRpb24gZXZlbnRzXG4gICAgdGhpcy5zaW0ub24oJ3R1cmJ1bGVuY2VIaXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlMaWdodG5pbmdCdXJzdCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ3ZvcnRleENsZWFyZWQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ2NvbmNlcHRUcmlnZ2VyJywgKGNvbmNlcHRJZDogc3RyaW5nKSA9PiB7XG4gICAgICB0aGlzLnF1ZXVlQ29uY2VwdChjb25jZXB0SWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ3N0YWdlQWR2YW5jZScsIChfc3RhZ2VJZHg6IG51bWJlciwgdW5sb2NrQ29uY2VwdElkPzogc3RyaW5nKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVbmxvY2soKTtcbiAgICAgIHRoaXMub25TYXZlUmVxdWVzdCgpO1xuICAgICAgaWYgKHVubG9ja0NvbmNlcHRJZCkge1xuICAgICAgICB0aGlzLnF1ZXVlQ29uY2VwdCh1bmxvY2tDb25jZXB0SWQsIHRydWUpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ2dhbWVPdmVyJywgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgICB0aGlzLm9uU2F2ZVJlcXVlc3QoKTtcbiAgICAgIHRoaXMuc2hvd0VuZE1vZGFsKHJlYXNvbik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVMYWJlbCgpOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdTRlggT0ZGJyA6ICdTRlggT04nO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydEdhbWVwbGF5KHNraXBUdXRvcmlhbCA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRCb3R0b20uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICB0aGlzLnNpbS5zdGFydE5ld1J1bigpO1xuICAgIHRoaXMuc2xpZGVyV2luZC52YWx1ZSA9IFN0cmluZyh0aGlzLnNpbS53aW5kU3BlZWRLbXMpO1xuICAgIHRoaXMuc2xpZGVyVGhlcm1hbC52YWx1ZSA9IFN0cmluZyh0aGlzLnNpbS50aGVybWFsRmxvd1BjdCk7XG5cbiAgICBpZiAoIXNraXBUdXRvcmlhbCAmJiAhdGhpcy50dXRvcmlhbENvbXBsZXRlZCkge1xuICAgICAgdGhpcy50dXRvcmlhbEluZGV4ID0gMDtcbiAgICAgIHRoaXMuYWN0aXZlTW9kYWwgPSAndHV0b3JpYWwnO1xuICAgICAgdGhpcy5zaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgICB0aGlzLnR1dG9yaWFsRG9jay5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMucmVuZGVyVHV0b3JpYWxTdGVwKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5hY3RpdmVNb2RhbCA9ICdub25lJztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclR1dG9yaWFsU3RlcCgpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbdGhpcy50dXRvcmlhbEluZGV4XTtcbiAgICB0aGlzLnR1dFN0ZXBUYWcudGV4dENvbnRlbnQgPSBgSU5URVJBQ1RJVkUgQlJJRUZJTkcgXHUyMDIyIFNURVAgJHt0aGlzLnR1dG9yaWFsSW5kZXggKyAxfSBPRiAke1RVVE9SSUFMX1NURVBTLmxlbmd0aH1gO1xuICAgIHRoaXMudHV0VGl0bGUudGV4dENvbnRlbnQgPSBzdGVwLnRpdGxlO1xuICAgIHRoaXMudHV0Qm9keS50ZXh0Q29udGVudCA9IHN0ZXAuYm9keTtcbiAgICB0aGlzLnR1dFBsYWluLmlubmVySFRNTCA9IGA8c3Ryb25nPktleSBJZGVhOjwvc3Ryb25nPiAke3N0ZXAucGxhaW5MYW5ndWFnZX1gO1xuICAgIHRoaXMuYnRuVHV0TmV4dC50ZXh0Q29udGVudCA9IHN0ZXAuY3RhO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICB0aGlzLnR1dG9yaWFsRG9jay5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsID0gJ25vbmUnO1xuICAgIHRoaXMuc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMub25TYXZlUmVxdWVzdCgpO1xuICAgIHRoaXMuZmx1c2hDb25jZXB0UXVldWUoKTtcbiAgfVxuXG4gIHB1YmxpYyBxdWV1ZUNvbmNlcHQoY29uY2VwdElkOiBzdHJpbmcsIGZvcmNlU2hvdyA9IGZhbHNlKTogdm9pZCB7XG4gICAgaWYgKCFDT05DRVBUU1tjb25jZXB0SWRdKSByZXR1cm47XG4gICAgaWYgKCFmb3JjZVNob3cgJiYgdGhpcy5zZWVuQ29uY2VwdHMuaGFzKGNvbmNlcHRJZCkpIHJldHVybjtcbiAgICB0aGlzLnNlZW5Db25jZXB0cy5hZGQoY29uY2VwdElkKTtcbiAgICBpZiAoIXRoaXMuY29uY2VwdFF1ZXVlLmluY2x1ZGVzKGNvbmNlcHRJZCkpIHtcbiAgICAgIHRoaXMuY29uY2VwdFF1ZXVlLnB1c2goY29uY2VwdElkKTtcbiAgICB9XG4gICAgdGhpcy5mbHVzaENvbmNlcHRRdWV1ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBmbHVzaENvbmNlcHRRdWV1ZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hY3RpdmVNb2RhbCAhPT0gJ25vbmUnIHx8IHRoaXMuY29uY2VwdFF1ZXVlLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIGNvbnN0IG5leHRJZCA9IHRoaXMuY29uY2VwdFF1ZXVlLnNoaWZ0KCkhO1xuICAgIGNvbnN0IGNvbmNlcHQgPSBDT05DRVBUU1tuZXh0SWRdO1xuICAgIGlmICghY29uY2VwdCkgcmV0dXJuO1xuXG4gICAgdGhpcy5hY3RpdmVNb2RhbCA9ICdjb25jZXB0JztcbiAgICB0aGlzLnNpbS5wYXVzZWQgPSB0cnVlO1xuICAgIHRoaXMuY29uY2VwdFRhZy50ZXh0Q29udGVudCA9IGNvbmNlcHQudGFnO1xuICAgIHRoaXMuY29uY2VwdFRpdGxlLnRleHRDb250ZW50ID0gY29uY2VwdC50aXRsZTtcbiAgICB0aGlzLmNvbmNlcHRCb2R5LnRleHRDb250ZW50ID0gY29uY2VwdC5ib2R5O1xuICAgIHRoaXMuY29uY2VwdFBsYWluLmlubmVySFRNTCA9IGA8c3Ryb25nPkFjY2Vzc2libGUgU2NpZW5jZTo8L3N0cm9uZz4gJHtjb25jZXB0LnBsYWluTGFuZ3VhZ2V9YDtcbiAgICB0aGlzLmNvbmNlcHRSZWFsV29ybGQuaW5uZXJIVE1MID0gYDxzdHJvbmc+UmVhbC1Xb3JsZCBDb25uZWN0aW9uOjwvc3Ryb25nPiAke2NvbmNlcHQucmVhbFdvcmxkfWA7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIGNsb3NlQ29uY2VwdE1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuYWN0aXZlTW9kYWwgPSAnbm9uZSc7XG4gICAgaWYgKHRoaXMuY29uY2VwdFF1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMuZmx1c2hDb25jZXB0UXVldWUoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvcGVuR2xvc3NhcnkoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYWN0aXZlTW9kYWwgPT09ICdlbmQnKSByZXR1cm47XG4gICAgdGhpcy5zaW0ucGF1c2VkID0gdHJ1ZTtcbiAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIGNsb3NlR2xvc3NhcnkoKTogdm9pZCB7XG4gICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIGlmICh0aGlzLmFjdGl2ZU1vZGFsID09PSAnbm9uZScpIHtcbiAgICAgIHRoaXMuc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hvd0VuZE1vZGFsKHJlYXNvbjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3Qgc25hcCA9IHRoaXMuc2ltLmdldFNuYXBzaG90KCk7XG4gICAgdGhpcy5hY3RpdmVNb2RhbCA9ICdlbmQnO1xuICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudHV0b3JpYWxEb2NrLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcblxuICAgIHRoaXMuZW5kVGFnLnRleHRDb250ZW50ID0gc25hcC5tYXN0ZXJ5QWNoaWV2ZWRcbiAgICAgID8gJ0VYT1BMQU5FVCBDTElNQVRPTE9HWSBNQVNURVJZJ1xuICAgICAgOiAnQVRNT1NQSEVSSUMgTU9ERUwgRElWRVJHRUQnO1xuICAgIHRoaXMuZW5kVGl0bGUudGV4dENvbnRlbnQgPSBzbmFwLm1hc3RlcnlBY2hpZXZlZFxuICAgICAgPyAnS0VMVC05YiBGdWxseSBNb2RlbGVkISdcbiAgICAgIDogJ1RoZXJtYWwgU3dpbmcgRXhjZWVkZWQgTGltaXRzJztcbiAgICB0aGlzLmVuZEJvZHkudGV4dENvbnRlbnQgPSByZWFzb247XG4gICAgdGhpcy5lbmRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLnNjb3JlKTtcbiAgICB0aGlzLmVuZEJlc3QudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5oaWdoU2NvcmUpO1xuICAgIHRoaXMuZW5kU3RhZ2UudGV4dENvbnRlbnQgPSBgJHtzbmFwLnN0YWdlSW5kZXggKyAxfS8ke1NUQUdFUy5sZW5ndGh9YDtcbiAgICB0aGlzLmVuZE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHN5bmMoc25hcDogU2ltdWxhdGlvblNuYXBzaG90KTogdm9pZCB7XG4gICAgaWYgKHNuYXAuc2NyZWVuID09PSAndGl0bGUnKSByZXR1cm47XG5cbiAgICBjb25zdCBzdGFnZSA9IFNUQUdFU1tzbmFwLnN0YWdlSW5kZXhdID8/IFNUQUdFU1swXTtcbiAgICB0aGlzLnN0YWdlQmFkZ2UudGV4dENvbnRlbnQgPSBzdGFnZS5zaG9ydExhYmVsO1xuICAgIHRoaXMuc3RhZ2VOYW1lLnRleHRDb250ZW50ID0gc25hcC5tYXN0ZXJ5QWNoaWV2ZWRcbiAgICAgID8gYCR7c3RhZ2UubmFtZX0gXHUyMDIyIE1BU1RFUkVEYFxuICAgICAgOiBzdGFnZS5uYW1lO1xuICAgIHRoaXMucmVzZWFyY2hGaWxsLnN0eWxlLndpZHRoID0gYCR7c25hcC5yZXNlYXJjaFByb2dyZXNzfSVgO1xuICAgIHRoaXMucmVzZWFyY2hQY3QudGV4dENvbnRlbnQgPSBzbmFwLm1hc3RlcnlBY2hpZXZlZFxuICAgICAgPyAnTUFYIERBVEEnXG4gICAgICA6IGAke3NuYXAucmVzZWFyY2hQcm9ncmVzc30lIERBVEFgO1xuICAgIHRoaXMuc2NvcmVWYWwudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5zY29yZSk7XG5cbiAgICAvLyBUZWxlbWV0cnkgcmVhZG91dHNcbiAgICB0aGlzLnZhbERheS50ZXh0Q29udGVudCA9IGAke3NuYXAuZGF5c2lkZVRlbXBDLnRvTG9jYWxlU3RyaW5nKCl9XHUwMEIwQ2A7XG4gICAgY29uc3QgZGF5UGN0ID0gTWF0aC5tYXgoMTUsIE1hdGgubWluKDEwMCwgKChzbmFwLmRheXNpZGVUZW1wQyAtIDM1MDApIC8gMTMwMCkgKiAxMDApKTtcbiAgICB0aGlzLmJhckRheS5zdHlsZS53aWR0aCA9IGAke2RheVBjdH0lYDtcblxuICAgIHRoaXMudmFsTmlnaHQudGV4dENvbnRlbnQgPSBgJHtzbmFwLm5pZ2h0c2lkZVRlbXBDLnRvTG9jYWxlU3RyaW5nKCl9XHUwMEIwQ2A7XG4gICAgY29uc3QgbmlnaHRQY3QgPSBNYXRoLm1heCgxNSwgTWF0aC5taW4oMTAwLCAoKHNuYXAubmlnaHRzaWRlVGVtcEMgLSAxODAwKSAvIDE4MDApICogMTAwKSk7XG4gICAgdGhpcy5iYXJOaWdodC5zdHlsZS53aWR0aCA9IGAke25pZ2h0UGN0fSVgO1xuXG4gICAgdGhpcy52YWxTd2luZy50ZXh0Q29udGVudCA9IGAke3NuYXAudGVtcFN3aW5nQy50b0xvY2FsZVN0cmluZygpfVx1MDBCMENgO1xuICAgIGNvbnN0IHN3aW5nR29vZCA9IHNuYXAudGVtcFN3aW5nQyA8PSBzbmFwLnRhcmdldFN3aW5nTWF4QyArIChzbmFwLmhhc0djbVRyaW0gPyAxMTAgOiAwKTtcbiAgICBjb25zdCBzd2luZ1BjdCA9IE1hdGgubWF4KDEwLCBNYXRoLm1pbigxMDAsIChzbmFwLnRlbXBTd2luZ0MgLyAyNDAwKSAqIDEwMCkpO1xuICAgIHRoaXMuYmFyU3dpbmcuc3R5bGUud2lkdGggPSBgJHtzd2luZ1BjdH0lYDtcbiAgICB0aGlzLmJhclN3aW5nLnN0eWxlLmJhY2tncm91bmQgPSBzd2luZ0dvb2QgPyAnIzQ2ZjJiNCcgOiAnI2ZmNGY3OSc7XG4gICAgdGhpcy5zdWJTd2luZy50ZXh0Q29udGVudCA9IGBUYXJnZXQ6IDwgJHtzbmFwLnRhcmdldFN3aW5nTWF4Qy50b0xvY2FsZVN0cmluZygpfVx1MDBCMENgO1xuICAgIHRoaXMuY2FyZFN3aW5nLmNsYXNzTGlzdC50b2dnbGUoJ2dvb2QnLCBzd2luZ0dvb2QpO1xuICAgIHRoaXMuY2FyZFN3aW5nLmNsYXNzTGlzdC50b2dnbGUoJ2FsZXJ0JywgIXN3aW5nR29vZCk7XG5cbiAgICB0aGlzLnZhbFJhdGlvLnRleHRDb250ZW50ID0gYCR7c25hcC5oMlBlcmNlbnR9JSAvICR7c25hcC5hdG9tMkhQZXJjZW50fSVgO1xuICAgIHRoaXMuYmFySDIuc3R5bGUud2lkdGggPSBgJHtzbmFwLmgyUGVyY2VudH0lYDtcbiAgICB0aGlzLmJhcjJILnN0eWxlLndpZHRoID0gYCR7c25hcC5hdG9tMkhQZXJjZW50fSVgO1xuXG4gICAgdGhpcy52YWxTdGFiaWxpdHkudGV4dENvbnRlbnQgPSBgJHtzbmFwLnN0YWJpbGl0eX0lYDtcbiAgICB0aGlzLmJhclN0YWJpbGl0eS5zdHlsZS53aWR0aCA9IGAke3NuYXAuc3RhYmlsaXR5fSVgO1xuICAgIGNvbnN0IHN0YWJMb3cgPSBzbmFwLnN0YWJpbGl0eSA8IDQwO1xuICAgIHRoaXMuYmFyU3RhYmlsaXR5LnN0eWxlLmJhY2tncm91bmQgPSBzdGFiTG93XG4gICAgICA/ICcjZmY0Zjc5J1xuICAgICAgOiBzbmFwLnN0YWJpbGl0eSA8IDcwXG4gICAgICA/ICcjZmZiZTRmJ1xuICAgICAgOiAnIzQ2ZjJiNCc7XG4gICAgdGhpcy5zdWJTdGFiaWxpdHkudGV4dENvbnRlbnQgPSBzdGFiTG93XG4gICAgICA/ICdDUklUSUNBTCEgQmFsYW5jZSBcdTAzOTRUJ1xuICAgICAgOiBzd2luZ0dvb2RcbiAgICAgID8gJ01vZGVsIEJhbGFuY2VkICgrRGF0YSknXG4gICAgICA6ICdTd2luZyBIaWdoIFx1MjAxNCBUdW5lIFNsaWRlcnMnO1xuICAgIHRoaXMuY2FyZFN0YWJpbGl0eS5jbGFzc0xpc3QudG9nZ2xlKCdhbGVydCcsIHN0YWJMb3cpO1xuICAgIHRoaXMuY2FyZFN0YWJpbGl0eS5jbGFzc0xpc3QudG9nZ2xlKCdnb29kJywgIXN0YWJMb3cgJiYgc3dpbmdHb29kKTtcblxuICAgIC8vIFR1cmJ1bGVuY2UgYWxlcnQgYmFubmVyXG4gICAgaWYgKHNuYXAudm9ydGljZXMubGVuZ3RoID4gMCB8fCBzbmFwLnR1cmJ1bGVuY2VMZXZlbCA+IDAuNDUpIHtcbiAgICAgIHRoaXMuYWxlcnRCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmFsZXJ0QmFubmVyLnRleHRDb250ZW50ID0gc25hcC5oYXNNYWdEYW1wZXJcbiAgICAgICAgPyAnXHUyNkExIFNVUEVSU09OSUMgVFVSQlVMRU5DRSEgVEFQIFZPUlRFWCBPUiBISVQgTUFHLURBTVBFUiEnXG4gICAgICAgIDogJ1x1MjZBMSBTVVBFUlNPTklDIFRVUkJVTEVOQ0UhIFRBUCBTV0lSTElORyBWT1JURVggT1IgQURKVVNUIFdJTkRTISc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYWxlcnRCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgLy8gU2xpZGVycyAmIG9wdGltYWwgcGhhc2UtY3VydmUgdGFyZ2V0IG1hcmtlcnNcbiAgICBpZiAoZG9jdW1lbnQuYWN0aXZlRWxlbWVudCAhPT0gdGhpcy5zbGlkZXJXaW5kKSB7XG4gICAgICB0aGlzLnNsaWRlcldpbmQudmFsdWUgPSBTdHJpbmcoc25hcC53aW5kU3BlZWRLbXMpO1xuICAgIH1cbiAgICBpZiAoZG9jdW1lbnQuYWN0aXZlRWxlbWVudCAhPT0gdGhpcy5zbGlkZXJUaGVybWFsKSB7XG4gICAgICB0aGlzLnNsaWRlclRoZXJtYWwudmFsdWUgPSBTdHJpbmcoc25hcC50aGVybWFsRmxvd1BjdCk7XG4gICAgfVxuICAgIHRoaXMucmVhZG91dFdpbmQudGV4dENvbnRlbnQgPSBgJHtzbmFwLndpbmRTcGVlZEttcy50b0ZpeGVkKDEpfSBrbS9zYDtcbiAgICB0aGlzLnJlYWRvdXRUaGVybWFsLnRleHRDb250ZW50ID0gYCR7c25hcC50aGVybWFsRmxvd1BjdH0lYDtcblxuICAgIGlmIChzbmFwLmhhc1BoYXNlTWFya2Vycykge1xuICAgICAgdGhpcy50YXJnZXRXaW5kLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy50YXJnZXRUaGVybWFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgY29uc3Qgd2luZFBjdCA9ICgoc25hcC5vcHRpbWFsV2luZEttcyAtIDEuMCkgLyAxMS4wKSAqIDEwMDtcbiAgICAgIGNvbnN0IHRoZXJtYWxQY3QgPSAoKHNuYXAub3B0aW1hbFRoZXJtYWxQY3QgLSAxMCkgLyA5MCkgKiAxMDA7XG4gICAgICB0aGlzLnRhcmdldFdpbmQuc3R5bGUubGVmdCA9IGAke3dpbmRQY3R9JWA7XG4gICAgICB0aGlzLnRhcmdldFRoZXJtYWwuc3R5bGUubGVmdCA9IGAke3RoZXJtYWxQY3R9JWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGFyZ2V0V2luZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudGFyZ2V0VGhlcm1hbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBVbmxvY2tlZCByZXNlYXJjaCB0b29scyBidXR0b25cbiAgICBpZiAoIXNuYXAuaGFzTWFnRGFtcGVyKSB7XG4gICAgICB0aGlzLmJ0bkRhbXBlci5kaXNhYmxlZCA9IHRydWU7XG4gICAgICB0aGlzLmJ0bkRhbXBlci50ZXh0Q29udGVudCA9ICdNQUctREFNUEVSIChTVEFHRSAzKSc7XG4gICAgICB0aGlzLnRvb2xTdGF0dXMudGV4dENvbnRlbnQgPSBzbmFwLmhhc1BoYXNlTWFya2Vyc1xuICAgICAgICA/ICdBY3RpdmU6IFBoYXNlLUN1cnZlIE1hcmtlcnMnXG4gICAgICAgIDogJ1N0YWdlIDI6IFBoYXNlLUN1cnZlIE1hcmtlcnMnO1xuICAgIH0gZWxzZSBpZiAoc25hcC5kYW1wZXJDb29sZG93biA+IDApIHtcbiAgICAgIHRoaXMuYnRuRGFtcGVyLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYnRuRGFtcGVyLnRleHRDb250ZW50ID0gYFJFQ0hBUkdJTkcgKCR7TWF0aC5jZWlsKHNuYXAuZGFtcGVyQ29vbGRvd24pfXMpYDtcbiAgICAgIHRoaXMudG9vbFN0YXR1cy50ZXh0Q29udGVudCA9IHNuYXAuaGFzR2NtVHJpbVxuICAgICAgICA/ICdBY3RpdmU6IDNEIEdDTSBBdXRvLVRyaW0nXG4gICAgICAgIDogJ0FjdGl2ZTogTWFnbmV0aWMgRGFtcGVyJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5EYW1wZXIuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuYnRuRGFtcGVyLnRleHRDb250ZW50ID0gJ1x1MjZBMSBGSVJFIE1BRy1EQU1QRVInO1xuICAgICAgdGhpcy50b29sU3RhdHVzLnRleHRDb250ZW50ID0gc25hcC5oYXNHY21UcmltXG4gICAgICAgID8gJ0FjdGl2ZTogM0QgR0NNIEF1dG8tVHJpbSdcbiAgICAgICAgOiAnUmVhZHkgKFNwYWNlYmFyIG9yIFRhcCknO1xuICAgIH1cbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxNQUFNO0FBQzdCLGFBQUssS0FBSztBQUNWLGFBQUssVUFBVTtBQUNmLGFBQUssT0FBTyxRQUFRO0FBQUEsTUFDdEI7QUFhQSxlQUFTLFlBQVksU0FBUyxPQUFPLElBQUksU0FBUyxNQUFNO0FBQ3RELFlBQUksT0FBTyxPQUFPLFlBQVk7QUFDNUIsZ0JBQU0sSUFBSSxVQUFVLGlDQUFpQztBQUFBLFFBQ3ZEO0FBRUEsWUFBSSxXQUFXLElBQUksR0FBRyxJQUFJLFdBQVcsU0FBUyxJQUFJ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QUFRLENBQUM7QUFDeEQsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGNBQUksS0FBSyxRQUFRO0FBQUEsUUFDbkI7QUFDQSxXQUFHLEtBQUssSUFBSSxZQUFZLENBQUM7QUFBQSxNQUMzQjtBQUFBLE1BQ0EsUUFBUTtBQUNOLFlBQUksU0FBUztBQUFBLE1BQ2Y7QUFBQSxNQUNBLFNBQVM7QUFDUCxZQUFJLFNBQVM7QUFBQSxNQUNmO0FBQUEsTUFDQSxZQUFZLGNBQXNCLGdCQUF3QjtBQUN4RCxZQUFJLGFBQWEsWUFBWTtBQUM3QixZQUFJLGVBQWUsY0FBYztBQUNqQyxXQUFHLEtBQUssSUFBSSxZQUFZLENBQUM7QUFBQSxNQUMzQjtBQUFBLE1BQ0Esb0JBQW9CO0FBQ2xCLFlBQUksc0JBQXNCLElBQUk7QUFDOUIsV0FBRyxLQUFLLElBQUksWUFBWSxDQUFDO0FBQUEsTUFDM0I7QUFBQSxNQUNBLGFBQWE7QUFDWCxlQUFPLElBQUksbUJBQW1CO0FBQUEsTUFDaEM7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssVUFBVTsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiXQp9Cg==
