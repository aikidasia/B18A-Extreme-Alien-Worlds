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

  // ../tmp/pf-build-phaser-shim-VgoAY4/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-VgoAY4/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio/soundManager.ts
  var TRACKS = {
    bgm: "assets/audio/bgm_cosmos.mp3",
    thruster_burn: "assets/audio/thruster_burn.wav",
    orbit_lock: "assets/audio/orbit_lock.wav",
    moon_escape: "assets/audio/moon_escape.wav",
    gravity_assist: "assets/audio/gravity_assist.wav",
    flare_warning: "assets/audio/flare_warning.wav",
    flare_pulse: "assets/audio/flare_pulse.wav",
    ring_shepherd: "assets/audio/ring_shepherd.wav",
    ui_click: "assets/audio/ui_click.wav",
    puzzle_ok: "assets/audio/puzzle_ok.wav",
    puzzle_fail: "assets/audio/puzzle_fail.wav",
    mission_clear: "assets/audio/mission_clear.wav",
    mission_fail: "assets/audio/mission_fail.wav"
  };
  var SoundManager = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.68,
        muteStorageKey: "ploonet_orbit_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load(TRACKS);
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    play(sfx, volume = 0.7, rate = 1) {
      if (sfx === "bgm") return;
      this.audio.playSfx(sfx, { volume, rate, jitter: 0.04 });
    }
    toggleMute() {
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/data/scenarios.ts
  var SCENARIOS = [
    {
      id: 0,
      name: "1. The Shrinking Hill Sphere",
      shortTag: "Tutorial \u2022 Hill Sphere Escape",
      goalText: "Guide Luna-I into the green Ploonet Orbit Zone and hold a smooth orbit.",
      starMass: 42e4,
      giantMass: 26e3,
      giantStartRadius: 235,
      giantMinRadius: 118,
      giantMigrationRate: 4.8,
      giantStartAngle: -0.6,
      targetMinRadius: 255,
      targetMaxRadius: 340,
      targetMaxEccentricity: 0.24,
      fuelBudget: 120,
      moons: [
        {
          id: "luna-1",
          name: "Luna-I",
          textureKey: "moon_ice",
          orbitAroundGiant: 56,
          angleOffset: 0.3,
          lockRequired: 3
        }
      ],
      debrisEnabled: false,
      initialDebrisCount: 0,
      targetRingsBonus: 0,
      solarFlareInterval: 0,
      conceptsToIntroduce: ["hill_sphere"],
      tutorialSteps: [
        {
          id: "tut-1",
          tag: "TUTORIAL 1/3 \u2022 WATCH THE HILL SPHERE",
          message: "The amber Hot Jupiter is spiraling inward. As it nears the star, its dashed cyan Hill Sphere shrinks until Luna-I escapes!",
          trigger: "start"
        },
        {
          id: "tut-2",
          tag: "TUTORIAL 2/3 \u2022 STEER INTO THE GREEN ZONE",
          message: "Luna-I is escaping! Drag directly from Luna-I (or tap +v Prograde / Outward) to shape its dotted arc into the green Ploonet Zone.",
          trigger: "escaped"
        },
        {
          id: "tut-3",
          tag: "TUTORIAL 3/3 \u2022 CIRCULARIZE & LOCK",
          message: "Nice burn! Keep Luna-I smoothly inside the green band (low eccentricity e < 0.24) until the Ploonet Lock bar fills!",
          trigger: "burned"
        }
      ]
    },
    {
      id: 1,
      name: "2. Slingshot & Solar Storm",
      shortTag: "Gravity Assist \u2022 Solar Flares",
      goalText: "Use Cerulean-IV's gravity assist to save fuel and survive solar flare reboots.",
      starMass: 44e4,
      giantMass: 28e3,
      giantStartRadius: 225,
      giantMinRadius: 115,
      giantMigrationRate: 5.5,
      giantStartAngle: -0.9,
      targetMinRadius: 265,
      targetMaxRadius: 350,
      targetMaxEccentricity: 0.23,
      fuelBudget: 105,
      moons: [
        {
          id: "glacia-2",
          name: "Glacia-II",
          textureKey: "moon_ice",
          orbitAroundGiant: 54,
          angleOffset: 0.6,
          lockRequired: 3.2
        }
      ],
      neighbor: {
        name: "Cerulean-IV",
        mass: 16500,
        orbitRadius: 315,
        startAngle: 0.55,
        assistRadius: 72
      },
      debrisEnabled: false,
      initialDebrisCount: 0,
      targetRingsBonus: 0,
      solarFlareInterval: 17,
      conceptsToIntroduce: ["gravity_assist", "solar_flare"]
    },
    {
      id: 2,
      name: "3. Rings of the Roche Limit",
      shortTag: "Tidal Debris \u2022 Ring Shepherding",
      goalText: "Stabilize Pyro-I as a Ploonet and shepherd tidal debris into planetary rings!",
      starMass: 45e4,
      giantMass: 3e4,
      giantStartRadius: 230,
      giantMinRadius: 112,
      giantMigrationRate: 5.8,
      giantStartAngle: 0.4,
      targetMinRadius: 260,
      targetMaxRadius: 345,
      targetMaxEccentricity: 0.23,
      fuelBudget: 115,
      moons: [
        {
          id: "pyro-1",
          name: "Pyro-I",
          textureKey: "moon_volcanic",
          orbitAroundGiant: 52,
          angleOffset: -0.4,
          lockRequired: 3.2
        }
      ],
      debrisEnabled: true,
      initialDebrisCount: 10,
      targetRingsBonus: 6,
      solarFlareInterval: 22,
      conceptsToIntroduce: ["roche_rings"]
    },
    {
      id: 3,
      name: "4. Twin Ploonets",
      shortTag: "Multi-Moon \u2022 Shared \u0394v Budget",
      goalText: "Save BOTH Cryo-II and Pyro-III onto stable independent Ploonet orbits!",
      starMass: 46e4,
      giantMass: 31e3,
      giantStartRadius: 235,
      giantMinRadius: 115,
      giantMigrationRate: 5.2,
      giantStartAngle: -1.1,
      targetMinRadius: 258,
      targetMaxRadius: 355,
      targetMaxEccentricity: 0.25,
      fuelBudget: 165,
      moons: [
        {
          id: "cryo-2",
          name: "Cryo-II",
          textureKey: "moon_ice",
          orbitAroundGiant: 57,
          angleOffset: 0.2,
          lockRequired: 3
        },
        {
          id: "pyro-3",
          name: "Pyro-III",
          textureKey: "moon_volcanic",
          orbitAroundGiant: 46,
          angleOffset: 3.3,
          lockRequired: 3
        }
      ],
      debrisEnabled: true,
      initialDebrisCount: 8,
      targetRingsBonus: 5,
      solarFlareInterval: 21,
      conceptsToIntroduce: ["eccentricity", "delta_v"]
    },
    {
      id: 4,
      name: "5. Grand Astrodynamics",
      shortTag: "Master Sim \u2022 All Systems Active",
      goalText: "Stabilize twin moons using flybys, ring shepherding, and flare reboots!",
      starMass: 47e4,
      giantMass: 32e3,
      giantStartRadius: 232,
      giantMinRadius: 110,
      giantMigrationRate: 6,
      giantStartAngle: 0.8,
      targetMinRadius: 265,
      targetMaxRadius: 358,
      targetMaxEccentricity: 0.22,
      fuelBudget: 170,
      moons: [
        {
          id: "nova-a",
          name: "Nova-A",
          textureKey: "moon_ice",
          orbitAroundGiant: 56,
          angleOffset: 0.5,
          lockRequired: 3.4
        },
        {
          id: "ember-b",
          name: "Ember-B",
          textureKey: "moon_volcanic",
          orbitAroundGiant: 45,
          angleOffset: 3.7,
          lockRequired: 3.4
        }
      ],
      neighbor: {
        name: "Azure-V",
        mass: 18e3,
        orbitRadius: 325,
        startAngle: -1.6,
        assistRadius: 74
      },
      debrisEnabled: true,
      initialDebrisCount: 12,
      targetRingsBonus: 8,
      solarFlareInterval: 16,
      conceptsToIntroduce: ["eccentricity"]
    }
  ];

  // src/scenes/OrbitalScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/sim/orbitalPhysics.ts
  var STAR_RADIUS = 34;
  var SYSTEM_ESCAPE_RADIUS = 560;
  var OrbitalSimulation = class extends eventemitter3_default {
    scenario;
    scenarioIndex = 0;
    screen = "title";
    elapsed = 0;
    score = 0;
    fuel = 100;
    maxFuel = 100;
    timeWarp = 1;
    paused = false;
    selectedMoonId = "";
    giant;
    neighbor;
    moons = [];
    debris = [];
    flare;
    ringsShepherded = 0;
    flybysCompleted = 0;
    puzzlesSolved = 0;
    burnsPerformed = 0;
    endReason = "";
    nextDebrisId = 1;
    trailTick = 0;
    constructor(scenario, index) {
      super();
      this.scenario = scenario;
      this.scenarioIndex = index;
      this.reset(scenario, index, "title");
    }
    reset(scenario, index, screen = "playing") {
      this.scenario = scenario;
      this.scenarioIndex = index;
      this.screen = screen;
      this.elapsed = 0;
      this.score = 0;
      this.fuel = scenario.fuelBudget;
      this.maxFuel = scenario.fuelBudget;
      this.timeWarp = 1;
      this.paused = false;
      this.ringsShepherded = 0;
      this.flybysCompleted = 0;
      this.puzzlesSolved = 0;
      this.burnsPerformed = 0;
      this.endReason = "";
      this.nextDebrisId = 1;
      this.trailTick = 0;
      const r0 = scenario.giantStartRadius;
      const ang0 = scenario.giantStartAngle;
      const vCircular = Math.sqrt(scenario.starMass / r0);
      const hill0 = this.computeHillRadius(r0, scenario.giantMass, scenario.starMass);
      this.giant = {
        x: Math.cos(ang0) * r0,
        y: Math.sin(ang0) * r0,
        vx: -Math.sin(ang0) * vCircular,
        vy: Math.cos(ang0) * vCircular,
        mass: scenario.giantMass,
        orbitRadius: r0,
        minOrbitRadius: scenario.giantMinRadius,
        migrationRate: scenario.giantMigrationRate,
        angle: ang0,
        angularSpeed: vCircular / r0,
        hillRadius: hill0,
        rocheRadius: 34,
        visualRadius: 22
      };
      if (scenario.neighbor) {
        const nr = scenario.neighbor.orbitRadius;
        const na = scenario.neighbor.startAngle;
        const nv = Math.sqrt(scenario.starMass / nr);
        this.neighbor = {
          enabled: true,
          name: scenario.neighbor.name,
          x: Math.cos(na) * nr,
          y: Math.sin(na) * nr,
          mass: scenario.neighbor.mass,
          orbitRadius: nr,
          angle: na,
          angularSpeed: nv / nr,
          assistRadius: scenario.neighbor.assistRadius,
          visualRadius: 17
        };
      } else {
        this.neighbor = {
          enabled: false,
          name: "",
          x: 9999,
          y: 9999,
          mass: 0,
          orbitRadius: 9999,
          angle: 0,
          angularSpeed: 0,
          assistRadius: 0,
          visualRadius: 0
        };
      }
      this.moons = scenario.moons.map((m) => {
        const localAngle = m.angleOffset;
        const mr = m.orbitAroundGiant;
        const vLocal = Math.sqrt(scenario.giantMass / mr) * 0.96;
        const mx = this.giant.x + Math.cos(localAngle) * mr;
        const my = this.giant.y + Math.sin(localAngle) * mr;
        const mvx = this.giant.vx - Math.sin(localAngle) * vLocal;
        const mvy = this.giant.vy + Math.cos(localAngle) * vLocal;
        const moon = {
          id: m.id,
          name: m.name,
          textureKey: m.textureKey,
          x: mx,
          y: my,
          vx: mvx,
          vy: mvy,
          radius: 10,
          status: "bound",
          lockTimer: 0,
          lockRequired: m.lockRequired,
          trail: [{ x: mx, y: my }],
          elements: this.computeOrbitalElements(mx, my, mvx, mvy),
          escapedOnce: false,
          flybyBoosted: false,
          debrisShedCooldown: 2.5
        };
        return moon;
      });
      this.selectedMoonId = this.moons[0]?.id ?? "";
      this.debris = [];
      if (scenario.debrisEnabled && scenario.initialDebrisCount > 0) {
        for (let i = 0; i < scenario.initialDebrisCount; i++) {
          const ang = i / scenario.initialDebrisCount * Math.PI * 2 + 0.25;
          const dist = this.giant.rocheRadius + 14 + i % 4 * 9;
          const vLoc = Math.sqrt(this.giant.mass / dist) * (0.92 + i % 3 * 0.06);
          this.debris.push({
            id: this.nextDebrisId++,
            x: this.giant.x + Math.cos(ang) * dist,
            y: this.giant.y + Math.sin(ang) * dist,
            vx: this.giant.vx - Math.sin(ang) * vLoc,
            vy: this.giant.vy + Math.cos(ang) * vLoc,
            shepherded: false,
            ringOrbitRadius: 34 + i % 5 * 4.5,
            ringAngle: ang,
            ringHost: "giant",
            size: 4 + i % 3 * 1.4,
            rotation: ang
          });
        }
      }
      this.flare = {
        enabled: scenario.solarFlareInterval > 0,
        nextFlareIn: scenario.solarFlareInterval > 0 ? Math.max(9, scenario.solarFlareInterval * 0.65) : 9999,
        interval: scenario.solarFlareInterval,
        warningTimer: 0,
        waveRadius: 0,
        maxWaveRadius: 520,
        sensorsOffline: false,
        offlineTimer: 0
      };
    }
    computeHillRadius(planetOrbitRadius, planetMass, starMass) {
      return planetOrbitRadius * Math.cbrt(planetMass / (3 * starMass)) * 1.28;
    }
    getSelectedMoon() {
      return this.moons.find((m) => m.id === this.selectedMoonId) ?? this.moons[0];
    }
    selectNextMoon() {
      if (this.moons.length <= 1) return this.getSelectedMoon();
      const idx = this.moons.findIndex((m) => m.id === this.selectedMoonId);
      const next = this.moons[(idx + 1) % this.moons.length];
      this.selectedMoonId = next.id;
      return next;
    }
    selectMoonById(id) {
      if (this.moons.some((m) => m.id === id)) {
        this.selectedMoonId = id;
      }
    }
    step(rawDt) {
      if (this.paused) return;
      const effectiveWarp = this.screen === "title" ? 0.65 : this.timeWarp;
      const dt = Math.min(rawDt, 0.05) * effectiveWarp;
      if (dt <= 0) return;
      const subSteps = 4;
      const h = dt / subSteps;
      for (let s = 0; s < subSteps; s++) {
        this.subStep(h);
      }
      this.elapsed += dt;
      this.trailTick += dt;
      if (this.trailTick >= 0.09) {
        this.trailTick = 0;
        for (const m of this.moons) {
          if (m.status === "lost") continue;
          m.trail.push({ x: m.x, y: m.y });
          if (m.trail.length > 90) {
            m.trail.shift();
          }
        }
      }
      if (this.screen === "playing") {
        this.updateSolarFlares(dt);
        this.checkMissionEnd();
      }
    }
    subStep(h) {
      if (this.giant.orbitRadius > this.giant.minOrbitRadius) {
        this.giant.orbitRadius = Math.max(
          this.giant.minOrbitRadius,
          this.giant.orbitRadius - this.giant.migrationRate * h
        );
      }
      const vGiant = Math.sqrt(this.scenario.starMass / this.giant.orbitRadius);
      this.giant.angularSpeed = vGiant / this.giant.orbitRadius;
      this.giant.angle += this.giant.angularSpeed * h;
      this.giant.x = Math.cos(this.giant.angle) * this.giant.orbitRadius;
      this.giant.y = Math.sin(this.giant.angle) * this.giant.orbitRadius;
      this.giant.vx = -Math.sin(this.giant.angle) * vGiant;
      this.giant.vy = Math.cos(this.giant.angle) * vGiant;
      this.giant.hillRadius = this.computeHillRadius(
        this.giant.orbitRadius,
        this.giant.mass,
        this.scenario.starMass
      );
      if (this.neighbor.enabled) {
        this.neighbor.angle += this.neighbor.angularSpeed * h;
        this.neighbor.x = Math.cos(this.neighbor.angle) * this.neighbor.orbitRadius;
        this.neighbor.y = Math.sin(this.neighbor.angle) * this.neighbor.orbitRadius;
      }
      for (const moon of this.moons) {
        if (moon.status === "lost") continue;
        if (moon.status === "ploonet") {
          const a12 = this.computeAcceleration(moon.x, moon.y, true);
          const nx2 = moon.x + moon.vx * h + 0.5 * a12.x * h * h;
          const ny2 = moon.y + moon.vy * h + 0.5 * a12.y * h * h;
          const a22 = this.computeAcceleration(nx2, ny2, true);
          moon.x = nx2;
          moon.y = ny2;
          moon.vx += 0.5 * (a12.x + a22.x) * h;
          moon.vy += 0.5 * (a12.y + a22.y) * h;
          moon.elements = this.computeOrbitalElements(moon.x, moon.y, moon.vx, moon.vy);
          continue;
        }
        const a1 = this.computeAcceleration(moon.x, moon.y, false);
        const nx = moon.x + moon.vx * h + 0.5 * a1.x * h * h;
        const ny = moon.y + moon.vy * h + 0.5 * a1.y * h * h;
        const a2 = this.computeAcceleration(nx, ny, false);
        moon.x = nx;
        moon.y = ny;
        moon.vx += 0.5 * (a1.x + a2.x) * h;
        moon.vy += 0.5 * (a1.y + a2.y) * h;
        moon.elements = this.computeOrbitalElements(moon.x, moon.y, moon.vx, moon.vy);
        if (this.screen !== "playing") continue;
        if (moon.elements.hillRatio > 1.05) {
          if (!moon.escapedOnce) {
            moon.escapedOnce = true;
            moon.status = "escaping";
            this.score += 150;
            this.emit("moon-escaped", moon);
          }
        } else if (!moon.escapedOnce) {
          moon.status = "bound";
        }
        if (this.neighbor.enabled && moon.escapedOnce && !moon.flybyBoosted) {
          const dx = moon.x - this.neighbor.x;
          const dy = moon.y - this.neighbor.y;
          const d = Math.hypot(dx, dy);
          if (d < this.neighbor.assistRadius && d > this.neighbor.visualRadius + moon.radius) {
            moon.flybyBoosted = true;
            const bonusFuel = 18;
            this.fuel = Math.min(this.maxFuel, this.fuel + bonusFuel);
            this.flybysCompleted += 1;
            this.score += 250;
            this.emit("gravity-assist", moon, this.neighbor.name, bonusFuel);
          }
        }
        if (this.scenario.debrisEnabled) {
          moon.debrisShedCooldown = Math.max(0, moon.debrisShedCooldown - h);
          if (moon.elements.distanceToGiant < this.giant.rocheRadius * 1.65 && moon.debrisShedCooldown <= 0 && this.debris.length < 28) {
            moon.debrisShedCooldown = 1.4;
            const jitterA = Math.atan2(moon.y - this.giant.y, moon.x - this.giant.x) + (Math.random() - 0.5) * 0.4;
            this.debris.push({
              id: this.nextDebrisId++,
              x: moon.x + Math.cos(jitterA) * 10,
              y: moon.y + Math.sin(jitterA) * 10,
              vx: moon.vx * 0.94 + (Math.random() - 0.5) * 12,
              vy: moon.vy * 0.94 + (Math.random() - 0.5) * 12,
              shepherded: false,
              ringOrbitRadius: 34 + this.debris.length % 6 * 4.5,
              ringAngle: jitterA,
              ringHost: "giant",
              size: 4 + this.debris.length % 3 * 1.2,
              rotation: jitterA
            });
            this.emit("debris-shed");
          }
        }
        if (moon.elements.distanceToStar < STAR_RADIUS + moon.radius * 0.6) {
          moon.status = "lost";
          moon.lostReason = `${moon.name} plunged into the host star! Use +v Prograde burns to raise your orbit's closest point (periapsis).`;
          this.emit("moon-lost", moon, moon.lostReason);
          continue;
        }
        if (moon.elements.distanceToGiant < this.giant.visualRadius + moon.radius * 0.6) {
          moon.status = "lost";
          moon.lostReason = `${moon.name} collided with the Hot Jupiter! Burn outward or prograde to clear the giant's Hill Sphere.`;
          this.emit("moon-lost", moon, moon.lostReason);
          continue;
        }
        if (moon.elements.distanceToStar > SYSTEM_ESCAPE_RADIUS) {
          moon.status = "lost";
          moon.lostReason = `${moon.name} was flung into interstellar space! Use -v Retrograde burns to slow down and stay bound to the star.`;
          this.emit("moon-lost", moon, moon.lostReason);
          continue;
        }
        const inBand = moon.escapedOnce && moon.elements.isBoundToStar && moon.elements.distanceToStar >= this.scenario.targetMinRadius && moon.elements.distanceToStar <= this.scenario.targetMaxRadius && moon.elements.semiMajorAxis >= this.scenario.targetMinRadius * 0.94 && moon.elements.semiMajorAxis <= this.scenario.targetMaxRadius * 1.06 && moon.elements.eccentricity <= this.scenario.targetMaxEccentricity && moon.elements.hillRatio > 1.15;
        if (inBand) {
          moon.status = "stabilizing";
          moon.lockTimer += h;
          if (moon.lockTimer >= moon.lockRequired) {
            moon.status = "ploonet";
            moon.lockTimer = moon.lockRequired;
            this.score += 500 + Math.round(this.fuel * 2);
            this.emit("moon-ploonet", moon);
          }
        } else if (moon.escapedOnce) {
          moon.status = "escaping";
          moon.lockTimer = Math.max(0, moon.lockTimer - h * 0.55);
        }
      }
      for (const d of this.debris) {
        d.rotation += h * 1.6;
        if (d.shepherded) {
          const omega = 1.9 * (38 / Math.max(d.ringOrbitRadius, 24));
          d.ringAngle += omega * h;
          d.x = this.giant.x + Math.cos(d.ringAngle) * d.ringOrbitRadius;
          d.y = this.giant.y + Math.sin(d.ringAngle) * d.ringOrbitRadius;
        } else {
          const a = this.computeAcceleration(d.x, d.y, false);
          d.vx += a.x * h;
          d.vy += a.y * h;
          d.x += d.vx * h;
          d.y += d.vy * h;
          const dx = d.x - this.giant.x;
          const dy = d.y - this.giant.y;
          const dist = Math.hypot(dx, dy);
          if (dist < this.giant.visualRadius + 5) {
            const nx = dx / Math.max(dist, 1);
            const ny = dy / Math.max(dist, 1);
            d.x = this.giant.x + nx * (this.giant.visualRadius + 6);
            d.y = this.giant.y + ny * (this.giant.visualRadius + 6);
          }
        }
      }
    }
    computeAcceleration(x, y, starOnly) {
      const r2Star = x * x + y * y + 120;
      const rStar = Math.sqrt(r2Star);
      let ax = -this.scenario.starMass * x / (r2Star * rStar);
      let ay = -this.scenario.starMass * y / (r2Star * rStar);
      if (!starOnly) {
        const dxG = x - this.giant.x;
        const dyG = y - this.giant.y;
        const r2G = dxG * dxG + dyG * dyG + 85;
        const rG = Math.sqrt(r2G);
        ax += -this.giant.mass * dxG / (r2G * rG);
        ay += -this.giant.mass * dyG / (r2G * rG);
        if (this.neighbor.enabled) {
          const dxN = x - this.neighbor.x;
          const dyN = y - this.neighbor.y;
          const r2N = dxN * dxN + dyN * dyN + 95;
          const rN = Math.sqrt(r2N);
          ax += -this.neighbor.mass * dxN / (r2N * rN);
          ay += -this.neighbor.mass * dyN / (r2N * rN);
        }
      }
      return { x: ax, y: ay };
    }
    computeOrbitalElements(x, y, vx, vy) {
      const mu = this.scenario.starMass;
      const r = Math.hypot(x, y);
      const v2 = vx * vx + vy * vy;
      const energy = 0.5 * v2 - mu / Math.max(r, 1);
      const hAng = x * vy - y * vx;
      const isBound = energy < -1;
      let a = isBound ? -mu / (2 * energy) : 9999;
      if (!Number.isFinite(a) || a > 9999) a = 9999;
      const eTerm = 1 + 2 * energy * hAng * hAng / (mu * mu);
      const e = eTerm > 0 ? Math.sqrt(eTerm) : 0;
      const periapsis = isBound ? a * (1 - e) : r;
      const apoapsis = isBound ? a * (1 + e) : 9999;
      const dGiant = Math.hypot(x - this.giant.x, y - this.giant.y);
      const hillRatio = dGiant / Math.max(this.giant.hillRadius, 1);
      return {
        semiMajorAxis: a,
        eccentricity: Math.min(e, 1.99),
        apoapsis,
        periapsis,
        distanceToStar: r,
        distanceToGiant: dGiant,
        hillRatio,
        isBoundToStar: isBound
      };
    }
    /**
     * Apply a delta-v thruster impulse to the selected moon.
     */
    applyBurn(dvx, dvy) {
      if (this.screen !== "playing") return false;
      const moon = this.getSelectedMoon();
      if (!moon || moon.status === "lost" || moon.status === "ploonet") return false;
      const dvMag = Math.hypot(dvx, dvy);
      if (dvMag < 0.5) return false;
      const fuelCost = dvMag * 0.42;
      if (this.fuel <= 0.1) return false;
      const scale = fuelCost > this.fuel ? this.fuel / fuelCost : 1;
      moon.vx += dvx * scale;
      moon.vy += dvy * scale;
      this.fuel = Math.max(0, this.fuel - fuelCost * scale);
      this.burnsPerformed += 1;
      moon.elements = this.computeOrbitalElements(moon.x, moon.y, moon.vx, moon.vy);
      this.emit("burn-applied", moon, dvMag * scale);
      return true;
    }
    /**
     * Apply a directional thruster impulse: prograde, retrograde, radialOut, radialIn.
     */
    applyDirectionalBurn(dir, magnitude = 16) {
      const moon = this.getSelectedMoon();
      if (!moon) return false;
      if (dir === "prograde" || dir === "retrograde") {
        const speed = Math.hypot(moon.vx, moon.vy) || 1;
        const sign = dir === "prograde" ? 1 : -1;
        return this.applyBurn(moon.vx / speed * magnitude * sign, moon.vy / speed * magnitude * sign);
      } else {
        const dist = Math.hypot(moon.x, moon.y) || 1;
        const sign = dir === "outward" ? 1 : -1;
        return this.applyBurn(moon.x / dist * magnitude * sign, moon.y / dist * magnitude * sign);
      }
    }
    /**
     * Shepherd unshepherded debris fragments into a shimmering planetary ring around the Hot Jupiter.
     */
    shepherdRings() {
      if (this.screen !== "playing" || !this.scenario.debrisEnabled) return 0;
      let count = 0;
      for (const d of this.debris) {
        if (d.shepherded) continue;
        d.shepherded = true;
        d.ringAngle = Math.atan2(d.y - this.giant.y, d.x - this.giant.x);
        d.ringOrbitRadius = 31 + this.ringsShepherded % 6 * 4.2;
        this.ringsShepherded += 1;
        count += 1;
      }
      if (count > 0) {
        const pts = count * 45;
        this.score += pts;
        this.emit("ring-shepherded", count, pts);
      }
      return count;
    }
    getUnshepherdedDebrisCount() {
      let n = 0;
      for (const d of this.debris) {
        if (!d.shepherded) n++;
      }
      return n;
    }
    /**
     * Predict future orbit path of a moon (optionally with a preview delta-v burn).
     */
    predictTrajectory(moon, previewDv, steps = 120, dtStep = 0.085) {
      const points = [];
      let x = moon.x;
      let y = moon.y;
      let vx = moon.vx + (previewDv?.x ?? 0);
      let vy = moon.vy + (previewDv?.y ?? 0);
      let gRad = this.giant.orbitRadius;
      let gAng = this.giant.angle;
      let nAng = this.neighbor.angle;
      for (let i = 0; i < steps; i++) {
        if (gRad > this.giant.minOrbitRadius) {
          gRad = Math.max(this.giant.minOrbitRadius, gRad - this.giant.migrationRate * dtStep);
        }
        const vg = Math.sqrt(this.scenario.starMass / gRad);
        gAng += vg / gRad * dtStep;
        const gx = Math.cos(gAng) * gRad;
        const gy = Math.sin(gAng) * gRad;
        const r2S = x * x + y * y + 120;
        const rS = Math.sqrt(r2S);
        let ax = -this.scenario.starMass * x / (r2S * rS);
        let ay = -this.scenario.starMass * y / (r2S * rS);
        if (moon.status !== "ploonet") {
          const dxG = x - gx;
          const dyG = y - gy;
          const r2G = dxG * dxG + dyG * dyG + 85;
          const rG = Math.sqrt(r2G);
          ax += -this.giant.mass * dxG / (r2G * rG);
          ay += -this.giant.mass * dyG / (r2G * rG);
          if (this.neighbor.enabled) {
            nAng += this.neighbor.angularSpeed * dtStep;
            const nx = Math.cos(nAng) * this.neighbor.orbitRadius;
            const ny = Math.sin(nAng) * this.neighbor.orbitRadius;
            const dxN = x - nx;
            const dyN = y - ny;
            const r2N = dxN * dxN + dyN * dyN + 95;
            const rN = Math.sqrt(r2N);
            ax += -this.neighbor.mass * dxN / (r2N * rN);
            ay += -this.neighbor.mass * dyN / (r2N * rN);
          }
        }
        vx += ax * dtStep;
        vy += ay * dtStep;
        x += vx * dtStep;
        y += vy * dtStep;
        if (i % 2 === 0) {
          points.push({ x, y });
        }
        if (rS < STAR_RADIUS || rS > SYSTEM_ESCAPE_RADIUS) break;
      }
      return points;
    }
    updateSolarFlares(dt) {
      if (!this.flare.enabled) return;
      if (this.flare.waveRadius > 0) {
        this.flare.waveRadius += 230 * dt;
        if (this.flare.waveRadius >= this.flare.maxWaveRadius) {
          this.flare.waveRadius = 0;
        }
      }
      if (this.flare.sensorsOffline) {
        this.flare.offlineTimer -= dt;
        if (this.flare.offlineTimer <= 0) {
          this.flare.sensorsOffline = false;
          this.flare.offlineTimer = 0;
          this.emit("sensors-restored", 0);
        }
        return;
      }
      if (this.flare.warningTimer > 0) {
        this.flare.warningTimer -= dt;
        if (this.flare.warningTimer <= 0) {
          this.flare.waveRadius = STAR_RADIUS;
          this.flare.sensorsOffline = true;
          this.flare.offlineTimer = 14;
          this.flare.nextFlareIn = this.flare.interval;
          this.emit("flare-pulse");
        }
        return;
      }
      this.flare.nextFlareIn -= dt;
      if (this.flare.nextFlareIn <= 0) {
        this.flare.warningTimer = 2.6;
        this.emit("flare-warning");
      }
    }
    solveDiagnosticPuzzle() {
      if (!this.flare.sensorsOffline) return;
      this.flare.sensorsOffline = false;
      this.flare.offlineTimer = 0;
      this.puzzlesSolved += 1;
      const bonus = 175;
      this.score += bonus;
      this.emit("sensors-restored", bonus);
    }
    checkMissionEnd() {
      const saved = this.moons.filter((m) => m.status === "ploonet").length;
      const lost = this.moons.filter((m) => m.status === "lost");
      if (saved === this.moons.length && this.moons.length > 0) {
        this.screen = "victory";
        this.paused = true;
        this.score += 300;
        this.emit("mission-victory");
        return;
      }
      if (lost.length > 0) {
        this.screen = "gameover";
        this.paused = true;
        this.endReason = lost[0].lostReason ?? `${lost[0].name} was lost from the system.`;
        this.emit("mission-gameover", this.endReason);
      }
    }
    getSnapshot() {
      const sel = this.getSelectedMoon();
      const ploonetsSaved = this.moons.filter((m) => m.status === "ploonet").length;
      const activeLives = this.moons.filter((m) => m.status !== "lost").length;
      return {
        screen: this.screen,
        scenarioIndex: this.scenarioIndex,
        scenarioName: this.scenario.name,
        score: Math.round(this.score),
        lives: activeLives,
        fuel: Math.round(this.fuel),
        maxFuel: this.maxFuel,
        ploonetsSaved,
        totalMoons: this.moons.length,
        ringsShepherded: this.ringsShepherded,
        flybysCompleted: this.flybysCompleted,
        puzzlesSolved: this.puzzlesSolved,
        sensorsOffline: this.flare.sensorsOffline,
        timeWarp: this.timeWarp,
        paused: this.paused,
        selectedMoonId: this.selectedMoonId,
        player: sel ? {
          x: Math.round(sel.x * 10) / 10,
          y: Math.round(sel.y * 10) / 10,
          vx: Math.round(sel.vx * 10) / 10,
          vy: Math.round(sel.vy * 10) / 10,
          status: sel.status
        } : null
      };
    }
  };

  // src/scenes/OrbitalScene.ts
  var OrbitalScene = class extends import_phaser.default.Scene {
    bridge;
    bgTile;
    gfxBack;
    gfxFront;
    starSprite;
    giantSprite;
    neighborSprite;
    moonSprites = /* @__PURE__ */ new Map();
    moonLabels = /* @__PURE__ */ new Map();
    debrisSprites = /* @__PURE__ */ new Map();
    hillLabel;
    zoneLabel;
    neighborLabel;
    burnReadout;
    exhaustParticles = [];
    // Drag-to-aim burn vector state
    isDraggingBurn = false;
    dragStartWorld = { x: 0, y: 0 };
    dragCurrentWorld = { x: 0, y: 0 };
    previewDv = null;
    resizeHandler;
    worldScale = 1;
    constructor() {
      super({ key: "OrbitalScene" });
    }
    init(data) {
      this.bridge = data.bridge;
      this.isDraggingBurn = false;
      this.previewDv = null;
      this.exhaustParticles = [];
      this.moonSprites.clear();
      this.moonLabels.clear();
      this.debrisSprites.clear();
    }
    preload() {
      if (!this.textures.exists("deep_cosmos")) {
        this.load.image("deep_cosmos", "assets/backgrounds/deep_cosmos.png");
        this.load.image("star_host", "assets/sprites/star_host.png");
        this.load.image("hot_jupiter", "assets/sprites/hot_jupiter.png");
        this.load.image("moon_ice", "assets/sprites/moon_ice.png");
        this.load.image("moon_volcanic", "assets/sprites/moon_volcanic.png");
        this.load.image("planet_shepherd", "assets/sprites/planet_shepherd.png");
        this.load.image("debris_chunk", "assets/sprites/debris_chunk.png");
      }
    }
    create() {
      this.bgTile = this.add.tileSprite(0, 0, 2048, 2048, "deep_cosmos");
      this.bgTile.setOrigin(0.5, 0.5);
      this.bgTile.setScrollFactor(1);
      this.bgTile.setDepth(-20);
      this.bgTile.setAlpha(0.95);
      this.gfxBack = this.add.graphics();
      this.gfxBack.setDepth(1);
      this.starSprite = this.add.image(0, 0, "star_host").setDepth(5);
      this.starSprite.setDisplaySize(STAR_RADIUS * 2.95, STAR_RADIUS * 2.95);
      this.giantSprite = this.add.image(0, 0, "hot_jupiter").setDepth(6);
      this.giantSprite.setDisplaySize(64, 64);
      this.neighborSprite = this.add.image(0, 0, "planet_shepherd").setDepth(6);
      this.neighborSprite.setDisplaySize(54, 54);
      this.gfxFront = this.add.graphics();
      this.gfxFront.setDepth(12);
      const labelStyle = {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#a5f3fc",
        stroke: "#040814",
        strokeThickness: 3
      };
      this.hillLabel = this.add.text(0, 0, "HILL SPHERE", {
        ...labelStyle,
        color: "#7dd3fc",
        fontSize: "11px"
      }).setOrigin(0.5, 1).setDepth(14);
      this.zoneLabel = this.add.text(0, 0, "PLOONET SAFE ORBIT ZONE", {
        ...labelStyle,
        color: "#6ee7b7",
        fontSize: "11px"
      }).setOrigin(0.5, 0.5).setDepth(4);
      this.neighborLabel = this.add.text(0, 0, "GRAVITY ASSIST", {
        ...labelStyle,
        color: "#38bdf8",
        fontSize: "11px"
      }).setOrigin(0.5, 1).setDepth(14);
      this.burnReadout = this.add.text(0, 0, "", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "12px",
        color: "#ffd166",
        backgroundColor: "rgba(8,14,30,0.85)",
        padding: { x: 6, y: 3 }
      }).setOrigin(0.5, 1).setDepth(20).setVisible(false);
      this.rebuildDynamicSprites();
      this.updateCameraLayout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.updateCameraLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.input.on("pointerdown", (pointer) => {
        if (this.bridge.sim.screen !== "playing") return;
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        for (const m of this.bridge.sim.moons) {
          if (m.status === "lost") continue;
          if (Math.hypot(worldPt.x - m.x, worldPt.y - m.y) < 34 / Math.max(this.worldScale, 0.5)) {
            this.bridge.onSelectMoon(m.id);
            break;
          }
        }
        const sel = this.bridge.sim.getSelectedMoon();
        if (!sel || sel.status === "lost" || sel.status === "ploonet") return;
        this.isDraggingBurn = true;
        this.dragStartWorld = { x: worldPt.x, y: worldPt.y };
        this.dragCurrentWorld = { x: worldPt.x, y: worldPt.y };
        this.previewDv = null;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isDraggingBurn) return;
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.dragCurrentWorld = { x: worldPt.x, y: worldPt.y };
        const dx = this.dragCurrentWorld.x - this.dragStartWorld.x;
        const dy = this.dragCurrentWorld.y - this.dragStartWorld.y;
        const len = Math.hypot(dx, dy);
        if (len > 10) {
          const clamped = Math.min(len, 130);
          const dvScale = 0.28;
          this.previewDv = {
            x: dx / len * clamped * dvScale,
            y: dy / len * clamped * dvScale
          };
        } else {
          this.previewDv = null;
        }
      });
      const finishDrag = () => {
        if (!this.isDraggingBurn) return;
        this.isDraggingBurn = false;
        this.burnReadout.setVisible(false);
        if (this.previewDv) {
          const dv = this.previewDv;
          this.previewDv = null;
          this.bridge.onDragBurn(dv.x, dv.y);
        }
      };
      this.input.on("pointerup", finishDrag);
      this.input.on("pointerupoutside", finishDrag);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.bridge.onSceneReady(this);
    }
    rebuildDynamicSprites() {
      for (const s of this.moonSprites.values()) s.destroy();
      for (const l of this.moonLabels.values()) l.destroy();
      for (const d of this.debrisSprites.values()) d.destroy();
      this.moonSprites.clear();
      this.moonLabels.clear();
      this.debrisSprites.clear();
      this.exhaustParticles = [];
      for (const m of this.bridge.sim.moons) {
        const sprite = this.add.image(m.x, m.y, m.textureKey).setDepth(8);
        sprite.setDisplaySize(24, 24);
        this.moonSprites.set(m.id, sprite);
        const lbl = this.add.text(m.x, m.y - 16, m.name, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "12px",
          fontStyle: "bold",
          color: "#e0f2fe",
          stroke: "#040814",
          strokeThickness: 3
        }).setOrigin(0.5, 1).setDepth(15);
        this.moonLabels.set(m.id, lbl);
      }
      this.neighborSprite.setVisible(this.bridge.sim.neighbor.enabled);
      this.neighborLabel.setVisible(this.bridge.sim.neighbor.enabled);
      if (this.bridge.sim.neighbor.enabled) {
        this.neighborLabel.setText(`${this.bridge.sim.neighbor.name} (FLYBY)`);
      }
    }
    spawnBurnBurst(moon, dvx, dvy) {
      const mag = Math.hypot(dvx, dvy) || 1;
      const nx = -dvx / mag;
      const ny = -dvy / mag;
      for (let i = 0; i < 14; i++) {
        const spread = (Math.random() - 0.5) * 0.7;
        const cos = Math.cos(spread);
        const sin = Math.sin(spread);
        const rx = nx * cos - ny * sin;
        const ry = nx * sin + ny * cos;
        const spd = 45 + Math.random() * 85;
        this.exhaustParticles.push({
          x: moon.x + nx * 8,
          y: moon.y + ny * 8,
          vx: moon.vx * 0.2 + rx * spd,
          vy: moon.vy * 0.2 + ry * spd,
          life: 0.42 + Math.random() * 0.22,
          maxLife: 0.64,
          color: i % 2 === 0 ? 3725823 : 16758861,
          size: 2.2 + Math.random() * 2.4
        });
      }
    }
    updateCameraLayout(width, height) {
      if (!this.cameras?.main) return;
      const isPortrait = height > width;
      const usableW = Math.max(width - 40, 220);
      const usableH = Math.max(height - (isPortrait ? 270 : 195), 220);
      const worldDiameter = 790;
      const zoom = Math.min(usableW / worldDiameter, usableH / worldDiameter);
      this.worldScale = import_phaser.default.Math.Clamp(zoom, 0.36, 1.35);
      const cam = this.cameras.main;
      cam.setZoom(this.worldScale);
      const yOffset = isPortrait ? 18 : -16;
      cam.centerOn(0, yOffset);
      if (this.bgTile) {
        this.bgTile.setPosition(0, yOffset);
        this.bgTile.setSize(
          Math.ceil(width / this.worldScale) + 256,
          Math.ceil(height / this.worldScale) + 256
        );
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      const sim = this.bridge.sim;
      sim.step(dt);
      if (this.bgTile) {
        this.bgTile.tilePositionX += dt * 4;
        this.bgTile.tilePositionY += dt * 2;
      }
      this.starSprite.rotation += dt * 0.08;
      this.giantSprite.setPosition(sim.giant.x, sim.giant.y);
      this.giantSprite.rotation += dt * 0.16;
      if (sim.neighbor.enabled) {
        this.neighborSprite.setVisible(true);
        this.neighborSprite.setPosition(sim.neighbor.x, sim.neighbor.y);
        this.neighborSprite.rotation -= dt * 0.12;
        this.neighborLabel.setVisible(true);
        this.neighborLabel.setPosition(sim.neighbor.x, sim.neighbor.y - sim.neighbor.assistRadius - 6);
      } else {
        this.neighborSprite.setVisible(false);
        this.neighborLabel.setVisible(false);
      }
      for (const m of sim.moons) {
        const sprite = this.moonSprites.get(m.id);
        const lbl = this.moonLabels.get(m.id);
        if (!sprite || !lbl) continue;
        const alive = m.status !== "lost";
        sprite.setVisible(alive);
        lbl.setVisible(alive);
        if (alive) {
          sprite.setPosition(m.x, m.y);
          sprite.rotation += dt * 0.35;
          lbl.setPosition(m.x, m.y - 16);
          const isSel = m.id === sim.selectedMoonId;
          lbl.setColor(m.status === "ploonet" ? "#34f5a8" : isSel ? "#38d9ff" : "#cbd5e1");
        }
      }
      const activeIds = /* @__PURE__ */ new Set();
      for (const d of sim.debris) {
        activeIds.add(d.id);
        let sp = this.debrisSprites.get(d.id);
        if (!sp) {
          sp = this.add.image(d.x, d.y, "debris_chunk").setDepth(7);
          this.debrisSprites.set(d.id, sp);
        }
        sp.setPosition(d.x, d.y);
        sp.setDisplaySize(d.size * 2.4, d.size * 2.4);
        sp.rotation = d.rotation;
        sp.setAlpha(d.shepherded ? 0.95 : 0.78);
      }
      for (const [id, sp] of this.debrisSprites.entries()) {
        if (!activeIds.has(id)) {
          sp.destroy();
          this.debrisSprites.delete(id);
        }
      }
      for (let i = this.exhaustParticles.length - 1; i >= 0; i--) {
        const p = this.exhaustParticles[i];
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.life <= 0) {
          this.exhaustParticles.splice(i, 1);
        }
      }
      this.drawOrbitalContours();
    }
    drawOrbitalContours() {
      const sim = this.bridge.sim;
      const gBack = this.gfxBack;
      const gFront = this.gfxFront;
      gBack.clear();
      gFront.clear();
      const contourRadii = [90, 150, 210, 270, 330, 390];
      for (let i = 0; i < contourRadii.length; i++) {
        gBack.lineStyle(1, 2509690, 0.22 - i * 0.02);
        gBack.strokeCircle(0, 0, contourRadii[i]);
      }
      gBack.lineStyle(1, 1981023, 0.2);
      gBack.lineBetween(-410, 0, 410, 0);
      gBack.lineBetween(0, -410, 0, 410);
      const rMin = sim.scenario.targetMinRadius;
      const rMax = sim.scenario.targetMaxRadius;
      const rMid = (rMin + rMax) * 0.5;
      gBack.lineStyle(rMax - rMin, 1096065, 0.09);
      gBack.strokeCircle(0, 0, rMid);
      gBack.lineStyle(1.6, 3470760, 0.55);
      gBack.strokeCircle(0, 0, rMin);
      gBack.strokeCircle(0, 0, rMax);
      this.zoneLabel.setPosition(0, rMid);
      gBack.lineStyle(1.2, 16096779, 0.28);
      gBack.strokeCircle(0, 0, sim.giant.orbitRadius);
      const hr = sim.giant.hillRadius;
      const pulse = 0.72 + Math.sin(sim.elapsed * 3.5) * 0.16;
      gBack.fillStyle(3725823, 0.06);
      gBack.fillCircle(sim.giant.x, sim.giant.y, hr);
      const segments = 32;
      gBack.lineStyle(2, 3725823, pulse);
      for (let i = 0; i < segments; i += 2) {
        const a0 = i / segments * Math.PI * 2 + sim.elapsed * 0.18;
        const a1 = (i + 1) / segments * Math.PI * 2 + sim.elapsed * 0.18;
        gBack.beginPath();
        gBack.arc(sim.giant.x, sim.giant.y, hr, a0, a1, false);
        gBack.strokePath();
      }
      gBack.lineStyle(1, 3725823, 0.25);
      gBack.strokeCircle(sim.giant.x, sim.giant.y, hr * 0.65);
      if (sim.scenario.debrisEnabled) {
        gBack.lineStyle(1.3, 16752451, 0.45);
        gBack.strokeCircle(sim.giant.x, sim.giant.y, sim.giant.rocheRadius);
        if (sim.ringsShepherded > 0) {
          gBack.lineStyle(10, 8246268, Math.min(0.28, sim.ringsShepherded * 0.025));
          gBack.strokeCircle(sim.giant.x, sim.giant.y, 41);
        }
      }
      this.hillLabel.setPosition(sim.giant.x, sim.giant.y - hr - 6);
      this.hillLabel.setText(`HILL SPHERE (${Math.round(hr)}u)`);
      if (sim.neighbor.enabled) {
        gBack.lineStyle(1, 3718648, 0.22);
        gBack.strokeCircle(0, 0, sim.neighbor.orbitRadius);
        gBack.fillStyle(3718648, 0.06);
        gBack.fillCircle(sim.neighbor.x, sim.neighbor.y, sim.neighbor.assistRadius);
        gBack.lineStyle(1.5, 3718648, 0.52);
        gBack.strokeCircle(sim.neighbor.x, sim.neighbor.y, sim.neighbor.assistRadius);
      }
      for (const moon of sim.moons) {
        if (moon.status === "lost") continue;
        const isSelected = moon.id === sim.selectedMoonId;
        if (moon.trail.length > 1) {
          const trailColor = moon.status === "ploonet" ? 3470760 : 3725823;
          for (let i = 1; i < moon.trail.length; i++) {
            const alpha = i / moon.trail.length * (isSelected ? 0.55 : 0.28);
            gBack.lineStyle(isSelected ? 2 : 1.3, trailColor, alpha);
            gBack.lineBetween(moon.trail[i - 1].x, moon.trail[i - 1].y, moon.trail[i].x, moon.trail[i].y);
          }
        }
        const sensorsOk = !sim.flare.sensorsOffline;
        if (sensorsOk && (isSelected || moon.status === "ploonet")) {
          const pts = sim.predictTrajectory(moon, void 0, 110, 0.09);
          const arcColor = moon.status === "ploonet" ? 3470760 : 8246268;
          for (let i = 1; i < pts.length; i++) {
            if (i % 2 === 1) continue;
            const alpha = (1 - i / pts.length) * 0.72;
            gBack.lineStyle(1.6, arcColor, alpha);
            gBack.lineBetween(pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y);
          }
          if (isSelected && this.previewDv) {
            const prevPts = sim.predictTrajectory(moon, this.previewDv, 120, 0.09);
            for (let i = 1; i < prevPts.length; i++) {
              const alpha = (1 - i / prevPts.length) * 0.92;
              gBack.lineStyle(2.2, 16758861, alpha);
              gBack.lineBetween(prevPts[i - 1].x, prevPts[i - 1].y, prevPts[i].x, prevPts[i].y);
            }
          }
        } else if (!sensorsOk && isSelected) {
          gFront.lineStyle(1.5, 16758861, 0.35 + Math.random() * 0.4);
          gFront.strokeCircle(moon.x, moon.y, 20 + Math.random() * 4);
        }
        if (isSelected) {
          gFront.lineStyle(1.8, 3725823, 0.85);
          gFront.strokeCircle(moon.x, moon.y, 17);
          const vMag = Math.hypot(moon.vx, moon.vy) || 1;
          const vLen = Math.min(34, vMag * 0.42);
          const vxEnd = moon.x + moon.vx / vMag * vLen;
          const vyEnd = moon.y + moon.vy / vMag * vLen;
          gFront.lineStyle(1.6, 6809849, 0.85);
          gFront.lineBetween(moon.x, moon.y, vxEnd, vyEnd);
        }
        if (moon.status === "stabilizing" || moon.status === "ploonet") {
          const pct = Math.min(1, moon.lockTimer / Math.max(moon.lockRequired, 0.1));
          gFront.lineStyle(3, 3470760, 0.95);
          gFront.beginPath();
          gFront.arc(moon.x, moon.y, 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct, false);
          gFront.strokePath();
        }
      }
      const sel = sim.getSelectedMoon();
      if (this.isDraggingBurn && this.previewDv && sel && sel.status !== "lost") {
        const endX = sel.x + this.previewDv.x * 3.1;
        const endY = sel.y + this.previewDv.y * 3.1;
        gFront.lineStyle(3, 16758861, 0.95);
        gFront.lineBetween(sel.x, sel.y, endX, endY);
        gFront.fillStyle(16758861, 1);
        gFront.fillCircle(endX, endY, 4.5);
        const dvMag = Math.hypot(this.previewDv.x, this.previewDv.y);
        const cost = Math.round(dvMag * 0.42);
        this.burnReadout.setVisible(true);
        this.burnReadout.setPosition(endX, endY - 10);
        this.burnReadout.setText(`\u0394v ${dvMag.toFixed(0)} (-${cost} fuel)`);
      } else {
        this.burnReadout.setVisible(false);
      }
      if (sim.flare.warningTimer > 0) {
        const warnAlpha = 0.25 + Math.abs(Math.sin(sim.elapsed * 12)) * 0.55;
        gFront.lineStyle(4, 16758861, warnAlpha);
        gFront.strokeCircle(0, 0, STAR_RADIUS + 18);
      }
      if (sim.flare.waveRadius > 0) {
        const waveAlpha = Math.max(0, 1 - sim.flare.waveRadius / sim.flare.maxWaveRadius);
        gFront.lineStyle(8, 16758861, waveAlpha * 0.65);
        gFront.strokeCircle(0, 0, sim.flare.waveRadius);
        gFront.lineStyle(2, 16774064, waveAlpha * 0.9);
        gFront.strokeCircle(0, 0, sim.flare.waveRadius);
      }
      for (const p of this.exhaustParticles) {
        const alpha = Math.max(0, p.life / p.maxLife);
        gFront.fillStyle(p.color, alpha);
        gFront.fillCircle(p.x, p.y, p.size * alpha);
      }
    }
  };

  // src/data/glossary.ts
  var GLOSSARY_CONCEPTS = [
    {
      id: "hill_sphere",
      term: "Hill Sphere",
      title: "What is a Hill Sphere?",
      plainDefinition: `A planet's Hill Sphere is its gravitational "safe zone" where its pull is stronger than the star's pull. As a giant planet spirals closer to its star, the star's gravity gets stronger and shrinks the planet's Hill Sphere!`,
      realWorldConnection: "Real-World Link: Earth's Hill Sphere stretches about 1.5 million km out\u2014which is why our Moon stays safely bound to Earth instead of being pulled away by the Sun."
    },
    {
      id: "ploonet",
      term: "Ploonet (Moon-Turned-Planet)",
      title: "Meet the Ploonet!",
      plainDefinition: `When a migrating giant planet's Hill Sphere shrinks past a moon's orbit, the moon breaks free and orbits the star on its own. Astronomers nickname these reborn worlds "Ploonets" (Planet + Moon)!`,
      realWorldConnection: "Real-World Link: Astrophysicists use computer models of Hot Jupiters to explain why we haven't spotted many moons around them yet\u2014many may have escaped to become Ploonets or crashed into their stars!"
    },
    {
      id: "delta_v",
      term: "Delta-v (\u0394v) & Orbital Burns",
      title: "Steering with Delta-v (\u0394v)",
      plainDefinition: 'Delta-v simply means "change in speed or direction." Firing Prograde (+v) speeds a moon up to widen the opposite side of its orbit; Retrograde (-v) slows it down to shrink the opposite side.',
      realWorldConnection: "Real-World Link: Mission planners at NASA and ESA budget every spacecraft's fuel in meters-per-second of \u0394v, timing small burns carefully instead of blasting engines nonstop."
    },
    {
      id: "gravity_assist",
      term: "Gravity Assist (Slingshot)",
      title: "Free Speed from a Gravity Assist!",
      plainDefinition: "Flying close past a neighboring planet lets you borrow a tiny bit of its gravitational pull to bend your path and boost or slow your speed\u2014saving precious thruster fuel!",
      realWorldConnection: "Real-World Link: The Voyager, Cassini, and Juno spacecraft used gravity-assist flybys of Venus, Earth, and Jupiter to reach the outer solar system on much smaller rockets."
    },
    {
      id: "roche_rings",
      term: "Roche Limit & Planetary Rings",
      title: "Tidal Debris & Planetary Rings",
      plainDefinition: "If a moon drifts too close to a giant planet (near the Roche Limit), tidal stretching tears loose rocky and icy chunks. Shepherding those fragments spreads them into a glittering planetary ring!",
      realWorldConnection: "Real-World Link: Saturn's spectacular rings likely formed when an icy moon wandered inside Saturn's Roche Limit and broke apart into billions of orbiting ice fragments."
    },
    {
      id: "solar_flare",
      term: "Solar Flare & Space Weather",
      title: "Solar Flare Pulses!",
      plainDefinition: "Stars sometimes blast out sudden waves of radiation and charged particles called solar flares. These storms can scramble a spacecraft's navigation sensors until engineers run a quick diagnostic reboot.",
      realWorldConnection: 'Real-World Link: Real satellites enter "safe mode" during solar storms while ground controllers recalibrate radio frequencies and power buses to bring instruments back online.'
    },
    {
      id: "eccentricity",
      term: "Eccentricity (e) & Safe Orbit",
      title: "Reading Orbit Shape (e) & Size (a)",
      plainDefinition: "Semi-major axis (a) measures how wide an orbit is. Eccentricity (e) measures how stretched it is: e = 0.00 is a perfect circle, while e = 0.60 is a stretched oval that risks crossing another planet's path!",
      realWorldConnection: "Real-World Link: Earth's orbit has an eccentricity of just 0.017\u2014nearly circular\u2014keeping our climate steady year-round. Comets have high eccentricity (e > 0.7)."
    }
  ];
  function getConceptById(id) {
    return GLOSSARY_CONCEPTS.find((c) => c.id === id);
  }

  // src/ui/hudController.ts
  var HudController = class {
    sim;
    sound;
    save;
    cb;
    selectedTitleScenario = 0;
    toastTimeout = null;
    activeTutorialIdx = -1;
    shownTutorialIds = /* @__PURE__ */ new Set();
    conceptQueue = [];
    modalOpen = false;
    puzzleCounter = 0;
    isTouchDevice = false;
    // DOM elements
    topHud;
    bottomHud;
    titleScreen;
    titleGrid;
    conceptModal;
    puzzleModal;
    glossaryModal;
    endModal;
    wizardBanner;
    flareAlert;
    toastBanner;
    constructor(sim, sound, save, cb) {
      this.sim = sim;
      this.sound = sound;
      this.save = save;
      this.cb = cb;
      this.selectedTitleScenario = Math.min(save.selectedScenario, SCENARIOS.length - 1);
      this.isTouchDevice = window.matchMedia?.("(pointer: coarse)")?.matches ?? false;
      this.bindElements();
      this.populateGlossary();
      this.renderTitleScenarios();
      this.bindListeners();
      this.updateMuteButton();
      this.updateControlHint();
    }
    el(id) {
      const node = document.getElementById(id);
      if (!node) throw new Error(`Missing HUD element #${id}`);
      return node;
    }
    bindElements() {
      this.topHud = this.el("top-hud");
      this.bottomHud = this.el("bottom-hud");
      this.titleScreen = this.el("title-screen");
      this.titleGrid = this.el("title-scenario-grid");
      this.conceptModal = this.el("concept-modal");
      this.puzzleModal = this.el("puzzle-modal");
      this.glossaryModal = this.el("glossary-modal");
      this.endModal = this.el("end-modal");
      this.wizardBanner = this.el("wizard-banner");
      this.flareAlert = this.el("flare-alert");
      this.toastBanner = this.el("toast-banner");
    }
    updateControlHint() {
      const hint = this.el("dock-hint");
      hint.textContent = this.isTouchDevice ? "Drag from the moon to aim a burn arrow, or tap thruster buttons." : "Drag from the moon to aim a burn, or use W/S/A/D & thruster buttons.";
    }
    bindListeners() {
      this.el("btn-start-game").addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.play("ui_click");
        this.cb.onStartScenario(this.selectedTitleScenario);
      });
      this.el("btn-title-glossary").addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.play("ui_click");
        this.openGlossary();
      });
      this.el("btn-glossary").addEventListener("click", () => {
        this.sound.play("ui_click");
        this.openGlossary();
      });
      this.el("btn-glossary-close").addEventListener("click", () => {
        this.sound.play("ui_click");
        this.glossaryModal.classList.add("hidden");
        this.modalOpen = false;
        if (this.sim.screen === "playing") this.cb.onPauseForModal(false);
      });
      this.el("btn-mute").addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.toggleMute();
        this.updateMuteButton();
      });
      this.el("btn-retry").addEventListener("click", () => {
        this.sound.play("ui_click");
        this.cb.onRetry();
      });
      this.el("btn-menu").addEventListener("click", () => {
        this.sound.play("ui_click");
        this.cb.onReturnToMenu();
      });
      this.el("btn-prograde").addEventListener("click", () => this.cb.onBurnDirection("prograde"));
      this.el("btn-retrograde").addEventListener("click", () => this.cb.onBurnDirection("retrograde"));
      this.el("btn-rad-out").addEventListener("click", () => this.cb.onBurnDirection("outward"));
      this.el("btn-rad-in").addEventListener("click", () => this.cb.onBurnDirection("inward"));
      this.el("btn-shepherd").addEventListener("click", () => this.cb.onShepherdRings());
      this.el("btn-switch-moon").addEventListener("click", () => {
        this.sound.play("ui_click");
        this.cb.onSwitchMoon();
      });
      document.querySelectorAll(".warp-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.sound.play("ui_click");
          const warp = Number(btn.dataset.warp ?? "1");
          this.cb.onSetWarp(warp);
          this.syncWarpButtons(warp === 0 ? 0 : warp);
        });
      });
      this.el("btn-wizard-next").addEventListener("click", () => {
        this.sound.play("ui_click");
        this.wizardBanner.classList.add("hidden");
      });
      this.el("btn-concept-close").addEventListener("click", () => {
        this.sound.play("ui_click");
        this.conceptModal.classList.add("hidden");
        this.modalOpen = false;
        if (this.conceptQueue.length > 0) {
          const nextId = this.conceptQueue.shift();
          this.showConceptPopup(nextId);
        } else if (this.sim.screen === "playing") {
          this.cb.onPauseForModal(false);
        }
      });
      this.el("btn-reboot-sensors").addEventListener("click", () => {
        this.sound.play("ui_click");
        this.openDiagnosticPuzzle();
      });
      this.el("btn-puzzle-cancel").addEventListener("click", () => {
        this.sound.play("ui_click");
        this.puzzleModal.classList.add("hidden");
        this.modalOpen = false;
        if (this.sim.screen === "playing") this.cb.onPauseForModal(false);
      });
      this.el("btn-end-menu").addEventListener("click", () => {
        this.sound.play("ui_click");
        this.endModal.classList.add("hidden");
        this.cb.onReturnToMenu();
      });
      this.el("btn-end-retry").addEventListener("click", () => {
        this.sound.play("ui_click");
        this.endModal.classList.add("hidden");
        this.cb.onRetry();
      });
      this.el("btn-end-next").addEventListener("click", () => {
        this.sound.play("ui_click");
        this.endModal.classList.add("hidden");
        const nextIdx = (this.sim.scenarioIndex + 1) % SCENARIOS.length;
        this.cb.onStartScenario(nextIdx);
      });
    }
    updateMuteButton() {
      this.el("btn-mute").textContent = this.sound.isMuted() ? "SFX: OFF" : "SFX: ON";
    }
    renderTitleScenarios() {
      this.titleGrid.innerHTML = "";
      SCENARIOS.forEach((sc, idx) => {
        const card = document.createElement("div");
        const cleared = this.save.completedScenarios.includes(sc.id);
        card.className = `scenario-card${idx === this.selectedTitleScenario ? " selected" : ""}`;
        card.innerHTML = `
        <div class="scenario-num">
          <span>Mission ${idx + 1}</span>
          <span>${cleared ? "\u2713 SAVED" : ""}</span>
        </div>
        <div class="scenario-name">${sc.name.replace(/^\d+\.\s*/, "")}</div>
        <div class="scenario-tag">${sc.shortTag}</div>
      `;
        card.addEventListener("click", () => {
          this.sound.unlockAndStartBgm();
          this.sound.play("ui_click");
          this.selectedTitleScenario = idx;
          this.renderTitleScenarios();
        });
        this.titleGrid.appendChild(card);
      });
    }
    showTitle() {
      this.renderTitleScenarios();
      this.titleScreen.classList.remove("hidden");
      this.topHud.classList.add("hidden");
      this.bottomHud.classList.add("hidden");
      this.wizardBanner.classList.add("hidden");
      this.flareAlert.classList.add("hidden");
      this.endModal.classList.add("hidden");
      this.conceptModal.classList.add("hidden");
      this.puzzleModal.classList.add("hidden");
    }
    showGameplay() {
      this.titleScreen.classList.add("hidden");
      this.endModal.classList.add("hidden");
      this.puzzleModal.classList.add("hidden");
      this.flareAlert.classList.add("hidden");
      this.topHud.classList.remove("hidden");
      this.bottomHud.classList.remove("hidden");
      this.el("hud-mission-title").textContent = this.sim.scenario.name;
      this.el("hud-mission-goal").textContent = this.sim.scenario.goalText;
      const multiMoon = this.sim.moons.length > 1;
      this.el("btn-switch-moon").classList.toggle("hidden", !multiMoon);
      this.el("btn-shepherd").classList.toggle("hidden", !this.sim.scenario.debrisEnabled);
      this.syncWarpButtons(1);
      this.shownTutorialIds.clear();
      this.activeTutorialIdx = -1;
      this.wizardBanner.classList.add("hidden");
      this.triggerTutorial("start");
      if (this.sim.scenarioIndex > 0) {
        const unseen = this.sim.scenario.conceptsToIntroduce.filter(
          (cid) => !this.save.seenConcepts.includes(cid)
        );
        if (unseen.length > 0) {
          this.conceptQueue = unseen.slice(1);
          this.showConceptPopup(unseen[0]);
        }
      }
    }
    triggerTutorial(trigger) {
      const steps = this.sim.scenario.tutorialSteps;
      if (!steps) return;
      const match = steps.find((s) => s.trigger === trigger && !this.shownTutorialIds.has(s.id));
      if (!match) return;
      this.shownTutorialIds.add(match.id);
      this.el("wizard-step-tag").textContent = match.tag;
      this.el("wizard-msg").textContent = match.message;
      this.wizardBanner.classList.remove("hidden");
    }
    showConceptPopup(conceptId) {
      const entry = getConceptById(conceptId);
      if (!entry) return;
      this.cb.onConceptSeen(conceptId);
      this.el("wizard-step-tag").textContent = `NEW CONCEPT \u2022 ${entry.term.toUpperCase()}`;
      this.el("wizard-msg").textContent = entry.plainDefinition;
      this.wizardBanner.classList.remove("hidden");
    }
    showToast(msg, tone = "ok", durationMs = 3e3) {
      this.toastBanner.textContent = msg;
      this.toastBanner.className = `toast-banner${tone === "warn" ? " warn" : tone === "danger" ? " danger" : ""}`;
      this.toastBanner.classList.remove("hidden");
      if (this.toastTimeout !== null) window.clearTimeout(this.toastTimeout);
      this.toastTimeout = window.setTimeout(() => {
        this.toastBanner.classList.add("hidden");
        this.toastTimeout = null;
      }, durationMs);
    }
    syncWarpButtons(activeWarp) {
      document.querySelectorAll(".warp-btn").forEach((btn) => {
        const w = Number(btn.dataset.warp ?? "1");
        btn.classList.toggle("active", w === activeWarp);
      });
    }
    sync() {
      if (this.sim.screen !== "playing") return;
      this.el("hud-score").textContent = `${Math.round(this.sim.score)}`;
      const fuelPct = Math.round(this.sim.fuel / Math.max(this.sim.maxFuel, 1) * 100);
      this.el("hud-fuel").textContent = `${fuelPct}%`;
      this.el("hud-fuel-bar").style.width = `${fuelPct}%`;
      const saved = this.sim.moons.filter((m) => m.status === "ploonet").length;
      this.el("hud-ploonets").textContent = `${saved}/${this.sim.moons.length}`;
      if (this.sim.scenario.debrisEnabled) {
        const freeDebris = this.sim.getUnshepherdedDebrisCount();
        const btn = this.el("btn-shepherd");
        btn.textContent = freeDebris > 0 ? `Shepherd (${freeDebris})` : "Rings Formed";
        btn.disabled = freeDebris === 0;
      }
      this.flareAlert.classList.toggle("hidden", !this.sim.flare.sensorsOffline);
      const moon = this.sim.getSelectedMoon();
      if (moon) {
        this.el("tele-moon-name").textContent = moon.name;
        const badge = this.el("tele-status");
        badge.className = `status-badge ${moon.status}`;
        if (moon.status === "bound") badge.textContent = "BOUND TO GIANT";
        else if (moon.status === "escaping") badge.textContent = "ESCAPING MOON";
        else if (moon.status === "stabilizing") badge.textContent = "LOCKING ORBIT";
        else if (moon.status === "ploonet") badge.textContent = "PLOONET SAVED!";
        else badge.textContent = "LOST";
        const smaAU = moon.elements.isBoundToStar ? (moon.elements.semiMajorAxis / 280).toFixed(2) + " AU" : "ESCAPE";
        this.el("tele-sma").textContent = this.sim.flare.sensorsOffline ? "---" : smaAU;
        this.el("tele-ecc").textContent = this.sim.flare.sensorsOffline ? "---" : moon.elements.eccentricity.toFixed(2);
        this.el("tele-hill").textContent = `${moon.elements.hillRatio.toFixed(2)}\xD7 R_H`;
        this.el("tele-rings").textContent = `${this.sim.ringsShepherded}`;
        const lockPct = Math.min(100, Math.round(moon.lockTimer / Math.max(moon.lockRequired, 0.1) * 100));
        this.el("tele-lock-bar").style.width = `${lockPct}%`;
        const hint = this.el("tele-hint");
        if (moon.status === "ploonet") {
          hint.textContent = "Stable Ploonet orbit locked! Independent world born.";
        } else if (moon.status === "stabilizing") {
          hint.textContent = `Hold steady in the green zone! Orbital lock: ${lockPct}%`;
        } else if (moon.status === "bound") {
          hint.textContent = "Inside Hill Sphere. Wait for migration shrink or burn +v Prograde.";
        } else if (moon.elements.eccentricity > this.sim.scenario.targetMaxEccentricity) {
          hint.textContent = `Orbit stretched (e=${moon.elements.eccentricity.toFixed(2)}). Smooth it below ${this.sim.scenario.targetMaxEccentricity}!`;
        } else {
          hint.textContent = "Steer into the green Ploonet Zone to begin orbital lock.";
        }
      }
    }
    showEndScreen(victory, reason) {
      this.flareAlert.classList.add("hidden");
      this.puzzleModal.classList.add("hidden");
      this.wizardBanner.classList.add("hidden");
      const tag = this.el("end-tag");
      const title = this.el("end-title");
      const body = this.el("end-body");
      const stats = this.el("end-stats");
      const nextBtn = this.el("btn-end-next");
      if (victory) {
        tag.textContent = "MISSION ACCOMPLISHED \u2022 PLOONET BORN";
        tag.style.color = "var(--emerald)";
        title.textContent = `${this.sim.scenario.name} Complete!`;
        body.textContent = "Outstanding astrodynamics! You guided the escaping exomoon(s) past the shrinking Hill Sphere onto a safe, low-eccentricity Ploonet orbit.";
        nextBtn.classList.remove("hidden");
        nextBtn.textContent = this.sim.scenarioIndex < SCENARIOS.length - 1 ? "Next Scenario \u2192" : "Play Scenario 1";
      } else {
        tag.textContent = "ORBITAL LOSS \u2022 SIMULATION ENDED";
        tag.style.color = "var(--coral)";
        title.textContent = "Moon Lost from Safe Orbit";
        body.textContent = reason || "The moon drifted out of the safe zone.";
        nextBtn.classList.add("hidden");
      }
      stats.innerHTML = `
      <strong>Science Score:</strong> ${Math.round(this.sim.score)} pts &nbsp;|&nbsp;
      <strong>Remaining \u0394v Fuel:</strong> ${Math.round(this.sim.fuel)}/${this.sim.maxFuel}<br/>
      <strong>Gravity Assists:</strong> ${this.sim.flybysCompleted} &nbsp;|&nbsp;
      <strong>Rings Shepherded:</strong> ${this.sim.ringsShepherded} &nbsp;|&nbsp;
      <strong>Sensor Reboots:</strong> ${this.sim.puzzlesSolved}
    `;
      this.endModal.classList.remove("hidden");
    }
    openGlossary() {
      this.glossaryModal.classList.remove("hidden");
      this.modalOpen = true;
      if (this.sim.screen === "playing") this.cb.onPauseForModal(true);
    }
    populateGlossary() {
      const list = this.el("glossary-list");
      list.innerHTML = "";
      for (const c of GLOSSARY_CONCEPTS) {
        const div = document.createElement("div");
        div.className = "glossary-entry";
        div.innerHTML = `
        <div class="glossary-term">${c.term}</div>
        <div class="glossary-def">${c.plainDefinition}</div>
        <div class="glossary-def" style="color:var(--cyan); margin-top:4px; font-size:12.5px;">${c.realWorldConnection}</div>
      `;
        list.appendChild(div);
      }
    }
    openDiagnosticPuzzle() {
      if (!this.sim.flare.sensorsOffline) return;
      const kinds = ["frequency", "nodes", "antenna"];
      const kind = kinds[this.puzzleCounter % kinds.length];
      this.puzzleCounter += 1;
      this.modalOpen = true;
      this.cb.onPauseForModal(true);
      this.puzzleModal.classList.remove("hidden");
      const title = this.el("puzzle-title");
      const desc = this.el("puzzle-desc");
      const content = this.el("puzzle-content");
      content.innerHTML = "";
      if (kind === "frequency") {
        title.textContent = "Radio Frequency Calibration";
        desc.textContent = "The solar flare shifted our telemetry receiver. Tune the amber carrier wave into the green target band to restore orbit prediction!";
        const targetMin = 56;
        const targetMax = 76;
        let current = 22;
        const bar = document.createElement("div");
        bar.className = "freq-bar";
        const targetEl = document.createElement("div");
        targetEl.className = "freq-target";
        targetEl.style.left = `${targetMin}%`;
        targetEl.style.width = `${targetMax - targetMin}%`;
        const cursorEl = document.createElement("div");
        cursorEl.className = "freq-cursor";
        cursorEl.style.left = `${current}%`;
        bar.appendChild(targetEl);
        bar.appendChild(cursorEl);
        const readout = document.createElement("div");
        readout.style.fontFamily = "var(--font-mono)";
        readout.style.fontSize = "13px";
        readout.style.textAlign = "center";
        readout.textContent = `Carrier: ${current} MHz  |  Target: ${targetMin}\u2013${targetMax} MHz`;
        const controls = document.createElement("div");
        controls.style.display = "flex";
        controls.style.gap = "8px";
        controls.style.justifyContent = "center";
        const shift = (delta) => {
          this.sound.play("ui_click");
          current = Math.max(5, Math.min(95, current + delta));
          cursorEl.style.left = `${current}%`;
          readout.textContent = `Carrier: ${current} MHz  |  Target: ${targetMin}\u2013${targetMax} MHz`;
        };
        const btnDown = document.createElement("button");
        btnDown.className = "btn btn-sm";
        btnDown.textContent = "-12 MHz";
        btnDown.onclick = () => shift(-12);
        const btnUp = document.createElement("button");
        btnUp.className = "btn btn-sm";
        btnUp.textContent = "+15 MHz";
        btnUp.onclick = () => shift(15);
        const btnLock = document.createElement("button");
        btnLock.className = "btn btn-sm btn-emerald";
        btnLock.textContent = "Lock Signal";
        btnLock.onclick = () => {
          if (current >= targetMin && current <= targetMax) {
            this.completePuzzle();
          } else {
            this.sound.play("puzzle_fail");
            this.showToast("Adjust carrier into the green band first!", "warn", 1800);
          }
        };
        controls.append(btnDown, btnUp, btnLock);
        content.append(bar, readout, controls);
      } else if (kind === "nodes") {
        title.textContent = "Power Bus Routing";
        desc.textContent = "Solar radiation tripped the observatory relays. Toggle all 3 sensor power buses to ONLINE to reboot orbital tracking.";
        const states = [false, true, false];
        const names = ["GYRO-A", "OPTIC-B", "NAV-C"];
        const grid = document.createElement("div");
        grid.className = "node-grid";
        const renderNodes = () => {
          grid.innerHTML = "";
          states.forEach((on, i) => {
            const b = document.createElement("button");
            b.className = `power-node${on ? " on" : ""}`;
            b.innerHTML = `<span>${names[i]}</span><span style="font-size:11px;">${on ? "ONLINE" : "OFFLINE"}</span>`;
            b.onclick = () => {
              this.sound.play("ui_click");
              states[i] = !states[i];
              renderNodes();
              if (states.every(Boolean)) {
                this.completePuzzle();
              }
            };
            grid.appendChild(b);
          });
        };
        renderNodes();
        content.appendChild(grid);
      } else {
        title.textContent = "Deep-Space Antenna Alignment";
        desc.textContent = "Re-align the dish azimuth to 180\xB0 (pointing away from the solar flare) so our orbital computer clears static.";
        let deg = 90;
        const readout = document.createElement("div");
        readout.style.fontFamily = "var(--font-mono)";
        readout.style.fontSize = "18px";
        readout.style.textAlign = "center";
        readout.style.color = "var(--amber)";
        readout.textContent = `Dish Azimuth: ${deg}\xB0  (Target: 180\xB0)`;
        const row = document.createElement("div");
        row.style.display = "flex";
        row.style.gap = "8px";
        row.style.justifyContent = "center";
        const rotate = (d) => {
          this.sound.play("ui_click");
          deg = (deg + d + 360) % 360;
          readout.textContent = `Dish Azimuth: ${deg}\xB0  (Target: 180\xB0)`;
          if (deg === 180) {
            this.completePuzzle();
          }
        };
        const b1 = document.createElement("button");
        b1.className = "btn btn-sm";
        b1.textContent = "\u21BA -45\xB0";
        b1.onclick = () => rotate(-45);
        const b2 = document.createElement("button");
        b2.className = "btn btn-sm";
        b2.textContent = "\u21BB +45\xB0";
        b2.onclick = () => rotate(45);
        row.append(b1, b2);
        content.append(readout, row);
      }
    }
    completePuzzle() {
      this.sound.play("puzzle_ok");
      this.puzzleModal.classList.add("hidden");
      this.modalOpen = false;
      this.cb.onSolvePuzzle();
      if (this.sim.screen === "playing") {
        this.cb.onPauseForModal(false);
      }
    }
    isModalOpen() {
      return this.modalOpen;
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    completedScenarios: [],
    seenConcepts: [],
    selectedScenario: 0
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
  function hydrateSave(raw) {
    if (!raw || typeof raw !== "object") return { ...DEFAULT_SAVE, completedScenarios: [], seenConcepts: [] };
    const r = raw;
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(r.highScore) ? r.highScore : 0,
      completedScenarios: Array.isArray(r.completedScenarios) ? r.completedScenarios.filter((n) => Number.isInteger(n)) : [],
      seenConcepts: Array.isArray(r.seenConcepts) ? r.seenConcepts.filter((s) => typeof s === "string") : [],
      selectedScenario: Number.isInteger(r.selectedScenario) && r.selectedScenario >= 0 && r.selectedScenario < SCENARIOS.length ? r.selectedScenario : 0
    };
  }
  async function boot() {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    const rawSave = await loadState("ploonet_save_v1", DEFAULT_SAVE);
    const save = hydrateSave(rawSave);
    const sound = new SoundManager();
    void sound.preload();
    const sim = new OrbitalSimulation(SCENARIOS[save.selectedScenario], save.selectedScenario);
    let activeScene = null;
    let preModalPaused = false;
    let modalPauseActive = false;
    const persistProgress = () => {
      save.highScore = Math.max(save.highScore, Math.round(sim.score));
      void saveState("ploonet_save_v1", save);
    };
    registerAutoSave(() => ({ ploonet_save_v1: save }), { intervalMs: 12e3 });
    const startScenario = (index) => {
      const safeIdx = (index % SCENARIOS.length + SCENARIOS.length) % SCENARIOS.length;
      save.selectedScenario = safeIdx;
      modalPauseActive = false;
      preModalPaused = false;
      sim.reset(SCENARIOS[safeIdx], safeIdx, "playing");
      activeScene?.rebuildDynamicSprites();
      hud.showGameplay();
      persistProgress();
    };
    const applyBurnAndFx = (dvx, dvy) => {
      sound.unlockAndStartBgm();
      const sel = sim.getSelectedMoon();
      if (!sel) return;
      if (sim.applyBurn(dvx, dvy)) {
        sound.play("thruster_burn", 0.62);
        activeScene?.spawnBurnBurst(sel, dvx, dvy);
        hud.triggerTutorial("burned");
        navigator.vibrate?.(12);
      } else if (sim.fuel <= 0.1) {
        hud.showToast("Out of \u0394v thruster fuel!", "warn", 2e3);
      }
    };
    const hud = new HudController(sim, sound, save, {
      onStartScenario: (idx) => startScenario(idx),
      onRetry: () => startScenario(sim.scenarioIndex),
      onReturnToMenu: () => {
        modalPauseActive = false;
        sim.reset(SCENARIOS[save.selectedScenario], save.selectedScenario, "title");
        activeScene?.rebuildDynamicSprites();
        hud.showTitle();
      },
      onBurnDirection: (dir) => {
        sound.unlockAndStartBgm();
        const sel = sim.getSelectedMoon();
        if (!sel) return;
        const beforeVx = sel.vx;
        const beforeVy = sel.vy;
        if (sim.applyDirectionalBurn(dir, 16)) {
          sound.play("thruster_burn", 0.62);
          activeScene?.spawnBurnBurst(sel, sel.vx - beforeVx, sel.vy - beforeVy);
          hud.triggerTutorial("burned");
          navigator.vibrate?.(12);
        } else if (sim.fuel <= 0.1) {
          hud.showToast("Out of \u0394v thruster fuel!", "warn", 2e3);
        }
      },
      onShepherdRings: () => {
        sound.unlockAndStartBgm();
        const count = sim.shepherdRings();
        if (count > 0) {
          sound.play("ring_shepherd", 0.75);
          navigator.vibrate?.(18);
        }
      },
      onSwitchMoon: () => {
        const m = sim.selectNextMoon();
        if (m) hud.showToast(`Selected ${m.name}`, "ok", 1400);
      },
      onSetWarp: (warp) => {
        if (warp === 0) {
          sim.paused = true;
        } else {
          sim.paused = false;
          sim.timeWarp = warp;
        }
      },
      onSolvePuzzle: () => {
        sim.solveDiagnosticPuzzle();
      },
      onPauseForModal: (paused) => {
        if (paused) {
          if (!modalPauseActive) {
            preModalPaused = sim.paused;
            modalPauseActive = true;
          }
          sim.paused = true;
        } else if (modalPauseActive) {
          modalPauseActive = false;
          sim.paused = preModalPaused;
        }
      },
      onConceptSeen: (conceptId) => {
        if (!save.seenConcepts.includes(conceptId)) {
          save.seenConcepts.push(conceptId);
          persistProgress();
        }
      }
    });
    sim.on("moon-escaped", (moon) => {
      sound.play("moon_escape", 0.72);
      hud.showToast(`${moon.name} escaped the Hill Sphere! +150 Science`, "ok", 3200);
      hud.triggerTutorial("escaped");
      if (!save.seenConcepts.includes("ploonet")) {
        hud.showConceptPopup("ploonet");
      }
    });
    sim.on("moon-ploonet", (moon) => {
      sound.play("orbit_lock", 0.85);
      hud.showToast(`${moon.name} stabilized as an independent Ploonet! +500`, "ok", 3500);
      navigator.vibrate?.(25);
    });
    sim.on("gravity-assist", (moon, planetName, bonusFuel) => {
      sound.play("gravity_assist", 0.8);
      hud.showToast(`Gravity Assist past ${planetName}! +${bonusFuel} Fuel & +250 Science`, "ok", 3600);
    });
    sim.on("ring-shepherded", (count, pts) => {
      hud.showToast(`Shepherded ${count} fragments into planetary rings! +${pts} Science`, "ok", 3e3);
    });
    sim.on("flare-warning", () => {
      sound.play("flare_warning", 0.72);
      hud.showToast("Solar Flare Warning! Radiation wave incoming...", "warn", 2600);
    });
    sim.on("flare-pulse", () => {
      sound.play("flare_pulse", 0.78);
      hud.showToast("Solar Flare hit! Orbit sensors offline\u2014click Reboot Sensors!", "danger", 3800);
    });
    sim.on("sensors-restored", (bonus) => {
      if (bonus > 0) {
        hud.showToast(`Sensors Restored! +${bonus} Science`, "ok", 2800);
      } else {
        hud.showToast("Orbit sensors auto-recovered.", "ok", 2200);
      }
    });
    sim.on("mission-victory", () => {
      sound.play("mission_clear", 0.85);
      if (!save.completedScenarios.includes(sim.scenario.id)) {
        save.completedScenarios.push(sim.scenario.id);
      }
      persistProgress();
      hud.showEndScreen(true);
    });
    sim.on("mission-gameover", (reason) => {
      sound.play("mission_fail", 0.78);
      persistProgress();
      hud.showEndScreen(false, reason);
    });
    window.addEventListener("keydown", (e) => {
      if (sim.screen !== "playing" || hud.isModalOpen()) return;
      if (e.code === "KeyW" || e.code === "ArrowUp") {
        e.preventDefault();
        sound.unlockAndStartBgm();
        const sel = sim.getSelectedMoon();
        if (sel && sim.applyDirectionalBurn("prograde", 14)) {
          sound.play("thruster_burn", 0.58);
          hud.triggerTutorial("burned");
        }
      } else if (e.code === "KeyS" || e.code === "ArrowDown") {
        e.preventDefault();
        sound.unlockAndStartBgm();
        const sel = sim.getSelectedMoon();
        if (sel && sim.applyDirectionalBurn("retrograde", 14)) {
          sound.play("thruster_burn", 0.58);
          hud.triggerTutorial("burned");
        }
      } else if (e.code === "KeyD" || e.code === "ArrowRight") {
        e.preventDefault();
        sound.unlockAndStartBgm();
        const sel = sim.getSelectedMoon();
        if (sel && sim.applyDirectionalBurn("outward", 14)) {
          sound.play("thruster_burn", 0.58);
          hud.triggerTutorial("burned");
        }
      } else if (e.code === "KeyA" || e.code === "ArrowLeft") {
        e.preventDefault();
        sound.unlockAndStartBgm();
        const sel = sim.getSelectedMoon();
        if (sel && sim.applyDirectionalBurn("inward", 14)) {
          sound.play("thruster_burn", 0.58);
          hud.triggerTutorial("burned");
        }
      } else if (e.code === "KeyE") {
        e.preventDefault();
        const c = sim.shepherdRings();
        if (c > 0) sound.play("ring_shepherd", 0.75);
      } else if (e.code === "Tab") {
        e.preventDefault();
        const m = sim.selectNextMoon();
        if (m) hud.showToast(`Selected ${m.name}`, "ok", 1400);
      } else if (e.code === "Space") {
        e.preventDefault();
        sim.paused = !sim.paused;
        hud.syncWarpButtons(sim.paused ? 0 : sim.timeWarp);
      }
    });
    let gamepadCooldown = 0;
    window.setInterval(() => {
      hud.sync();
      if (sim.screen === "playing" && !hud.isModalOpen() && navigator.getGamepads) {
        gamepadCooldown = Math.max(0, gamepadCooldown - 1);
        const gp = navigator.getGamepads()[0];
        if (gp && gamepadCooldown === 0) {
          const ax = gp.axes[0] ?? 0;
          const ay = gp.axes[1] ?? 0;
          if (Math.hypot(ax, ay) > 0.45) {
            applyBurnAndFx(ax * 14, ay * 14);
            gamepadCooldown = 4;
          } else if (gp.buttons[0]?.pressed) {
            const c = sim.shepherdRings();
            if (c > 0) sound.play("ring_shepherd", 0.75);
            gamepadCooldown = 6;
          }
        }
      }
    }, 100);
    const bridge = {
      sim,
      onBurnApplied: () => {
      },
      onDragBurn: (dvx, dvy) => applyBurnAndFx(dvx, dvy),
      onSelectMoon: (id) => {
        sim.selectMoonById(id);
        hud.sync();
      },
      onSceneReady: (scene) => {
        activeScene = scene;
        hud.showTitle();
      }
    };
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#050814",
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
      scene: []
    });
    game.scene.add("OrbitalScene", OrbitalScene, true, { bridge });
    game.canvas?.addEventListener("webglcontextlost", (ev) => {
      ev.preventDefault();
      sim.paused = true;
    });
    window.game = {
      get state() {
        return sim.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        const wasPaused = sim.paused;
        sim.paused = false;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        sim.paused = wasPaused;
        hud.sync();
      },
      pause() {
        sim.paused = true;
      },
      resume() {
        sim.paused = false;
      },
      startScenario(index) {
        startScenario(index);
      },
      applyBurn(dvx, dvy) {
        applyBurnAndFx(dvx, dvy);
      },
      shepherdRings() {
        return sim.shepherdRings();
      },
      solveDiagnosticPuzzle() {
        sim.solveDiagnosticPuzzle();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVZnb0FZNC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvL3NvdW5kTWFuYWdlci50cyIsICIuLi9zcmMvZGF0YS9zY2VuYXJpb3MudHMiLCAiLi4vc3JjL3NjZW5lcy9PcmJpdGFsU2NlbmUudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvc2ltL29yYml0YWxQaHlzaWNzLnRzIiwgIi4uL3NyYy9kYXRhL2dsb3NzYXJ5LnRzIiwgIi4uL3NyYy91aS9odWRDb250cm9sbGVyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgU291bmRNYW5hZ2VyIH0gZnJvbSAnLi9hdWRpby9zb3VuZE1hbmFnZXInO1xuaW1wb3J0IHsgU0NFTkFSSU9TIH0gZnJvbSAnLi9kYXRhL3NjZW5hcmlvcyc7XG5pbXBvcnQgeyBPcmJpdGFsU2NlbmUsIFNjZW5lQnJpZGdlIH0gZnJvbSAnLi9zY2VuZXMvT3JiaXRhbFNjZW5lJztcbmltcG9ydCB7IE9yYml0YWxTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW0vb3JiaXRhbFBoeXNpY3MnO1xuaW1wb3J0IHsgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL3VpL2h1ZENvbnRyb2xsZXInO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIGNvbXBsZXRlZFNjZW5hcmlvczogW10sXG4gIHNlZW5Db25jZXB0czogW10sXG4gIHNlbGVjdGVkU2NlbmFyaW86IDBcbn07XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIGFueSk/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmZ1bmN0aW9uIGh5ZHJhdGVTYXZlKHJhdzogdW5rbm93bik6IFNhdmVEYXRhIHtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSwgY29tcGxldGVkU2NlbmFyaW9zOiBbXSwgc2VlbkNvbmNlcHRzOiBbXSB9O1xuICBjb25zdCByID0gcmF3IGFzIFBhcnRpYWw8U2F2ZURhdGE+O1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUoci5oaWdoU2NvcmUpID8gKHIuaGlnaFNjb3JlIGFzIG51bWJlcikgOiAwLFxuICAgIGNvbXBsZXRlZFNjZW5hcmlvczogQXJyYXkuaXNBcnJheShyLmNvbXBsZXRlZFNjZW5hcmlvcylcbiAgICAgID8gci5jb21wbGV0ZWRTY2VuYXJpb3MuZmlsdGVyKChuKSA9PiBOdW1iZXIuaXNJbnRlZ2VyKG4pKVxuICAgICAgOiBbXSxcbiAgICBzZWVuQ29uY2VwdHM6IEFycmF5LmlzQXJyYXkoci5zZWVuQ29uY2VwdHMpXG4gICAgICA/IHIuc2VlbkNvbmNlcHRzLmZpbHRlcigocykgPT4gdHlwZW9mIHMgPT09ICdzdHJpbmcnKVxuICAgICAgOiBbXSxcbiAgICBzZWxlY3RlZFNjZW5hcmlvOlxuICAgICAgTnVtYmVyLmlzSW50ZWdlcihyLnNlbGVjdGVkU2NlbmFyaW8pICYmXG4gICAgICAoci5zZWxlY3RlZFNjZW5hcmlvIGFzIG51bWJlcikgPj0gMCAmJlxuICAgICAgKHIuc2VsZWN0ZWRTY2VuYXJpbyBhcyBudW1iZXIpIDwgU0NFTkFSSU9TLmxlbmd0aFxuICAgICAgICA/IChyLnNlbGVjdGVkU2NlbmFyaW8gYXMgbnVtYmVyKVxuICAgICAgICA6IDBcbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9XG5cbiAgY29uc3QgcmF3U2F2ZSA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlRGF0YT4oJ3Bsb29uZXRfc2F2ZV92MScsIERFRkFVTFRfU0FWRSk7XG4gIGNvbnN0IHNhdmUgPSBoeWRyYXRlU2F2ZShyYXdTYXZlKTtcblxuICBjb25zdCBzb3VuZCA9IG5ldyBTb3VuZE1hbmFnZXIoKTtcbiAgdm9pZCBzb3VuZC5wcmVsb2FkKCk7XG5cbiAgY29uc3Qgc2ltID0gbmV3IE9yYml0YWxTaW11bGF0aW9uKFNDRU5BUklPU1tzYXZlLnNlbGVjdGVkU2NlbmFyaW9dLCBzYXZlLnNlbGVjdGVkU2NlbmFyaW8pO1xuICBsZXQgYWN0aXZlU2NlbmU6IE9yYml0YWxTY2VuZSB8IG51bGwgPSBudWxsO1xuICBsZXQgcHJlTW9kYWxQYXVzZWQgPSBmYWxzZTtcbiAgbGV0IG1vZGFsUGF1c2VBY3RpdmUgPSBmYWxzZTtcblxuICBjb25zdCBwZXJzaXN0UHJvZ3Jlc3MgPSAoKSA9PiB7XG4gICAgc2F2ZS5oaWdoU2NvcmUgPSBNYXRoLm1heChzYXZlLmhpZ2hTY29yZSwgTWF0aC5yb3VuZChzaW0uc2NvcmUpKTtcbiAgICB2b2lkIHNhdmVTdGF0ZSgncGxvb25ldF9zYXZlX3YxJywgc2F2ZSk7XG4gIH07XG5cbiAgcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoeyBwbG9vbmV0X3NhdmVfdjE6IHNhdmUgfSksIHsgaW50ZXJ2YWxNczogMTIwMDAgfSk7XG5cbiAgY29uc3Qgc3RhcnRTY2VuYXJpbyA9IChpbmRleDogbnVtYmVyKSA9PiB7XG4gICAgY29uc3Qgc2FmZUlkeCA9ICgoaW5kZXggJSBTQ0VOQVJJT1MubGVuZ3RoKSArIFNDRU5BUklPUy5sZW5ndGgpICUgU0NFTkFSSU9TLmxlbmd0aDtcbiAgICBzYXZlLnNlbGVjdGVkU2NlbmFyaW8gPSBzYWZlSWR4O1xuICAgIG1vZGFsUGF1c2VBY3RpdmUgPSBmYWxzZTtcbiAgICBwcmVNb2RhbFBhdXNlZCA9IGZhbHNlO1xuICAgIHNpbS5yZXNldChTQ0VOQVJJT1Nbc2FmZUlkeF0sIHNhZmVJZHgsICdwbGF5aW5nJyk7XG4gICAgYWN0aXZlU2NlbmU/LnJlYnVpbGREeW5hbWljU3ByaXRlcygpO1xuICAgIGh1ZC5zaG93R2FtZXBsYXkoKTtcbiAgICBwZXJzaXN0UHJvZ3Jlc3MoKTtcbiAgfTtcblxuICBjb25zdCBhcHBseUJ1cm5BbmRGeCA9IChkdng6IG51bWJlciwgZHZ5OiBudW1iZXIpID0+IHtcbiAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGNvbnN0IHNlbCA9IHNpbS5nZXRTZWxlY3RlZE1vb24oKTtcbiAgICBpZiAoIXNlbCkgcmV0dXJuO1xuICAgIGlmIChzaW0uYXBwbHlCdXJuKGR2eCwgZHZ5KSkge1xuICAgICAgc291bmQucGxheSgndGhydXN0ZXJfYnVybicsIDAuNjIpO1xuICAgICAgYWN0aXZlU2NlbmU/LnNwYXduQnVybkJ1cnN0KHNlbCwgZHZ4LCBkdnkpO1xuICAgICAgaHVkLnRyaWdnZXJUdXRvcmlhbCgnYnVybmVkJyk7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDEyKTtcbiAgICB9IGVsc2UgaWYgKHNpbS5mdWVsIDw9IDAuMSkge1xuICAgICAgaHVkLnNob3dUb2FzdCgnT3V0IG9mIFx1MDM5NHYgdGhydXN0ZXIgZnVlbCEnLCAnd2FybicsIDIwMDApO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBodWQgPSBuZXcgSHVkQ29udHJvbGxlcihzaW0sIHNvdW5kLCBzYXZlLCB7XG4gICAgb25TdGFydFNjZW5hcmlvOiAoaWR4KSA9PiBzdGFydFNjZW5hcmlvKGlkeCksXG4gICAgb25SZXRyeTogKCkgPT4gc3RhcnRTY2VuYXJpbyhzaW0uc2NlbmFyaW9JbmRleCksXG4gICAgb25SZXR1cm5Ub01lbnU6ICgpID0+IHtcbiAgICAgIG1vZGFsUGF1c2VBY3RpdmUgPSBmYWxzZTtcbiAgICAgIHNpbS5yZXNldChTQ0VOQVJJT1Nbc2F2ZS5zZWxlY3RlZFNjZW5hcmlvXSwgc2F2ZS5zZWxlY3RlZFNjZW5hcmlvLCAndGl0bGUnKTtcbiAgICAgIGFjdGl2ZVNjZW5lPy5yZWJ1aWxkRHluYW1pY1Nwcml0ZXMoKTtcbiAgICAgIGh1ZC5zaG93VGl0bGUoKTtcbiAgICB9LFxuICAgIG9uQnVybkRpcmVjdGlvbjogKGRpcikgPT4ge1xuICAgICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IHNlbCA9IHNpbS5nZXRTZWxlY3RlZE1vb24oKTtcbiAgICAgIGlmICghc2VsKSByZXR1cm47XG4gICAgICBjb25zdCBiZWZvcmVWeCA9IHNlbC52eDtcbiAgICAgIGNvbnN0IGJlZm9yZVZ5ID0gc2VsLnZ5O1xuICAgICAgaWYgKHNpbS5hcHBseURpcmVjdGlvbmFsQnVybihkaXIsIDE2KSkge1xuICAgICAgICBzb3VuZC5wbGF5KCd0aHJ1c3Rlcl9idXJuJywgMC42Mik7XG4gICAgICAgIGFjdGl2ZVNjZW5lPy5zcGF3bkJ1cm5CdXJzdChzZWwsIHNlbC52eCAtIGJlZm9yZVZ4LCBzZWwudnkgLSBiZWZvcmVWeSk7XG4gICAgICAgIGh1ZC50cmlnZ2VyVHV0b3JpYWwoJ2J1cm5lZCcpO1xuICAgICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDEyKTtcbiAgICAgIH0gZWxzZSBpZiAoc2ltLmZ1ZWwgPD0gMC4xKSB7XG4gICAgICAgIGh1ZC5zaG93VG9hc3QoJ091dCBvZiBcdTAzOTR2IHRocnVzdGVyIGZ1ZWwhJywgJ3dhcm4nLCAyMDAwKTtcbiAgICAgIH1cbiAgICB9LFxuICAgIG9uU2hlcGhlcmRSaW5nczogKCkgPT4ge1xuICAgICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IGNvdW50ID0gc2ltLnNoZXBoZXJkUmluZ3MoKTtcbiAgICAgIGlmIChjb3VudCA+IDApIHtcbiAgICAgICAgc291bmQucGxheSgncmluZ19zaGVwaGVyZCcsIDAuNzUpO1xuICAgICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDE4KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIG9uU3dpdGNoTW9vbjogKCkgPT4ge1xuICAgICAgY29uc3QgbSA9IHNpbS5zZWxlY3ROZXh0TW9vbigpO1xuICAgICAgaWYgKG0pIGh1ZC5zaG93VG9hc3QoYFNlbGVjdGVkICR7bS5uYW1lfWAsICdvaycsIDE0MDApO1xuICAgIH0sXG4gICAgb25TZXRXYXJwOiAod2FycCkgPT4ge1xuICAgICAgaWYgKHdhcnAgPT09IDApIHtcbiAgICAgICAgc2ltLnBhdXNlZCA9IHRydWU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHNpbS50aW1lV2FycCA9IHdhcnA7XG4gICAgICB9XG4gICAgfSxcbiAgICBvblNvbHZlUHV6emxlOiAoKSA9PiB7XG4gICAgICBzaW0uc29sdmVEaWFnbm9zdGljUHV6emxlKCk7XG4gICAgfSxcbiAgICBvblBhdXNlRm9yTW9kYWw6IChwYXVzZWQpID0+IHtcbiAgICAgIGlmIChwYXVzZWQpIHtcbiAgICAgICAgaWYgKCFtb2RhbFBhdXNlQWN0aXZlKSB7XG4gICAgICAgICAgcHJlTW9kYWxQYXVzZWQgPSBzaW0ucGF1c2VkO1xuICAgICAgICAgIG1vZGFsUGF1c2VBY3RpdmUgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICAgIHNpbS5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSBlbHNlIGlmIChtb2RhbFBhdXNlQWN0aXZlKSB7XG4gICAgICAgIG1vZGFsUGF1c2VBY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgc2ltLnBhdXNlZCA9IHByZU1vZGFsUGF1c2VkO1xuICAgICAgfVxuICAgIH0sXG4gICAgb25Db25jZXB0U2VlbjogKGNvbmNlcHRJZCkgPT4ge1xuICAgICAgaWYgKCFzYXZlLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhjb25jZXB0SWQpKSB7XG4gICAgICAgIHNhdmUuc2VlbkNvbmNlcHRzLnB1c2goY29uY2VwdElkKTtcbiAgICAgICAgcGVyc2lzdFByb2dyZXNzKCk7XG4gICAgICB9XG4gICAgfVxuICB9KTtcblxuICAvLyBXaXJlIHNpbXVsYXRpb24gZXZlbnRzIHRvIGF1ZGlvICYgZWR1Y2F0aW9uYWwgSFVEIGZlZWRiYWNrXG4gIHNpbS5vbignbW9vbi1lc2NhcGVkJywgKG1vb24pID0+IHtcbiAgICBzb3VuZC5wbGF5KCdtb29uX2VzY2FwZScsIDAuNzIpO1xuICAgIGh1ZC5zaG93VG9hc3QoYCR7bW9vbi5uYW1lfSBlc2NhcGVkIHRoZSBIaWxsIFNwaGVyZSEgKzE1MCBTY2llbmNlYCwgJ29rJywgMzIwMCk7XG4gICAgaHVkLnRyaWdnZXJUdXRvcmlhbCgnZXNjYXBlZCcpO1xuICAgIGlmICghc2F2ZS5zZWVuQ29uY2VwdHMuaW5jbHVkZXMoJ3Bsb29uZXQnKSkge1xuICAgICAgaHVkLnNob3dDb25jZXB0UG9wdXAoJ3Bsb29uZXQnKTtcbiAgICB9XG4gIH0pO1xuXG4gIHNpbS5vbignbW9vbi1wbG9vbmV0JywgKG1vb24pID0+IHtcbiAgICBzb3VuZC5wbGF5KCdvcmJpdF9sb2NrJywgMC44NSk7XG4gICAgaHVkLnNob3dUb2FzdChgJHttb29uLm5hbWV9IHN0YWJpbGl6ZWQgYXMgYW4gaW5kZXBlbmRlbnQgUGxvb25ldCEgKzUwMGAsICdvaycsIDM1MDApO1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMjUpO1xuICB9KTtcblxuICBzaW0ub24oJ2dyYXZpdHktYXNzaXN0JywgKG1vb24sIHBsYW5ldE5hbWUsIGJvbnVzRnVlbCkgPT4ge1xuICAgIHNvdW5kLnBsYXkoJ2dyYXZpdHlfYXNzaXN0JywgMC44KTtcbiAgICBodWQuc2hvd1RvYXN0KGBHcmF2aXR5IEFzc2lzdCBwYXN0ICR7cGxhbmV0TmFtZX0hICske2JvbnVzRnVlbH0gRnVlbCAmICsyNTAgU2NpZW5jZWAsICdvaycsIDM2MDApO1xuICB9KTtcblxuICBzaW0ub24oJ3Jpbmctc2hlcGhlcmRlZCcsIChjb3VudCwgcHRzKSA9PiB7XG4gICAgaHVkLnNob3dUb2FzdChgU2hlcGhlcmRlZCAke2NvdW50fSBmcmFnbWVudHMgaW50byBwbGFuZXRhcnkgcmluZ3MhICske3B0c30gU2NpZW5jZWAsICdvaycsIDMwMDApO1xuICB9KTtcblxuICBzaW0ub24oJ2ZsYXJlLXdhcm5pbmcnLCAoKSA9PiB7XG4gICAgc291bmQucGxheSgnZmxhcmVfd2FybmluZycsIDAuNzIpO1xuICAgIGh1ZC5zaG93VG9hc3QoJ1NvbGFyIEZsYXJlIFdhcm5pbmchIFJhZGlhdGlvbiB3YXZlIGluY29taW5nLi4uJywgJ3dhcm4nLCAyNjAwKTtcbiAgfSk7XG5cbiAgc2ltLm9uKCdmbGFyZS1wdWxzZScsICgpID0+IHtcbiAgICBzb3VuZC5wbGF5KCdmbGFyZV9wdWxzZScsIDAuNzgpO1xuICAgIGh1ZC5zaG93VG9hc3QoJ1NvbGFyIEZsYXJlIGhpdCEgT3JiaXQgc2Vuc29ycyBvZmZsaW5lXHUyMDE0Y2xpY2sgUmVib290IFNlbnNvcnMhJywgJ2RhbmdlcicsIDM4MDApO1xuICB9KTtcblxuICBzaW0ub24oJ3NlbnNvcnMtcmVzdG9yZWQnLCAoYm9udXMpID0+IHtcbiAgICBpZiAoYm9udXMgPiAwKSB7XG4gICAgICBodWQuc2hvd1RvYXN0KGBTZW5zb3JzIFJlc3RvcmVkISArJHtib251c30gU2NpZW5jZWAsICdvaycsIDI4MDApO1xuICAgIH0gZWxzZSB7XG4gICAgICBodWQuc2hvd1RvYXN0KCdPcmJpdCBzZW5zb3JzIGF1dG8tcmVjb3ZlcmVkLicsICdvaycsIDIyMDApO1xuICAgIH1cbiAgfSk7XG5cbiAgc2ltLm9uKCdtaXNzaW9uLXZpY3RvcnknLCAoKSA9PiB7XG4gICAgc291bmQucGxheSgnbWlzc2lvbl9jbGVhcicsIDAuODUpO1xuICAgIGlmICghc2F2ZS5jb21wbGV0ZWRTY2VuYXJpb3MuaW5jbHVkZXMoc2ltLnNjZW5hcmlvLmlkKSkge1xuICAgICAgc2F2ZS5jb21wbGV0ZWRTY2VuYXJpb3MucHVzaChzaW0uc2NlbmFyaW8uaWQpO1xuICAgIH1cbiAgICBwZXJzaXN0UHJvZ3Jlc3MoKTtcbiAgICBodWQuc2hvd0VuZFNjcmVlbih0cnVlKTtcbiAgfSk7XG5cbiAgc2ltLm9uKCdtaXNzaW9uLWdhbWVvdmVyJywgKHJlYXNvbikgPT4ge1xuICAgIHNvdW5kLnBsYXkoJ21pc3Npb25fZmFpbCcsIDAuNzgpO1xuICAgIHBlcnNpc3RQcm9ncmVzcygpO1xuICAgIGh1ZC5zaG93RW5kU2NyZWVuKGZhbHNlLCByZWFzb24pO1xuICB9KTtcblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgJiBoYXJkd2FyZSBnYW1lcGFkIHN1cHBvcnRcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgIGlmIChzaW0uc2NyZWVuICE9PSAncGxheWluZycgfHwgaHVkLmlzTW9kYWxPcGVuKCkpIHJldHVybjtcbiAgICBpZiAoZS5jb2RlID09PSAnS2V5VycgfHwgZS5jb2RlID09PSAnQXJyb3dVcCcpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBzZWwgPSBzaW0uZ2V0U2VsZWN0ZWRNb29uKCk7XG4gICAgICBpZiAoc2VsICYmIHNpbS5hcHBseURpcmVjdGlvbmFsQnVybigncHJvZ3JhZGUnLCAxNCkpIHtcbiAgICAgICAgc291bmQucGxheSgndGhydXN0ZXJfYnVybicsIDAuNTgpO1xuICAgICAgICBodWQudHJpZ2dlclR1dG9yaWFsKCdidXJuZWQnKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0tleVMnIHx8IGUuY29kZSA9PT0gJ0Fycm93RG93bicpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBzZWwgPSBzaW0uZ2V0U2VsZWN0ZWRNb29uKCk7XG4gICAgICBpZiAoc2VsICYmIHNpbS5hcHBseURpcmVjdGlvbmFsQnVybigncmV0cm9ncmFkZScsIDE0KSkge1xuICAgICAgICBzb3VuZC5wbGF5KCd0aHJ1c3Rlcl9idXJuJywgMC41OCk7XG4gICAgICAgIGh1ZC50cmlnZ2VyVHV0b3JpYWwoJ2J1cm5lZCcpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnS2V5RCcgfHwgZS5jb2RlID09PSAnQXJyb3dSaWdodCcpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBzZWwgPSBzaW0uZ2V0U2VsZWN0ZWRNb29uKCk7XG4gICAgICBpZiAoc2VsICYmIHNpbS5hcHBseURpcmVjdGlvbmFsQnVybignb3V0d2FyZCcsIDE0KSkge1xuICAgICAgICBzb3VuZC5wbGF5KCd0aHJ1c3Rlcl9idXJuJywgMC41OCk7XG4gICAgICAgIGh1ZC50cmlnZ2VyVHV0b3JpYWwoJ2J1cm5lZCcpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnS2V5QScgfHwgZS5jb2RlID09PSAnQXJyb3dMZWZ0Jykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IHNlbCA9IHNpbS5nZXRTZWxlY3RlZE1vb24oKTtcbiAgICAgIGlmIChzZWwgJiYgc2ltLmFwcGx5RGlyZWN0aW9uYWxCdXJuKCdpbndhcmQnLCAxNCkpIHtcbiAgICAgICAgc291bmQucGxheSgndGhydXN0ZXJfYnVybicsIDAuNTgpO1xuICAgICAgICBodWQudHJpZ2dlclR1dG9yaWFsKCdidXJuZWQnKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0tleUUnKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBjb25zdCBjID0gc2ltLnNoZXBoZXJkUmluZ3MoKTtcbiAgICAgIGlmIChjID4gMCkgc291bmQucGxheSgncmluZ19zaGVwaGVyZCcsIDAuNzUpO1xuICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnVGFiJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgY29uc3QgbSA9IHNpbS5zZWxlY3ROZXh0TW9vbigpO1xuICAgICAgaWYgKG0pIGh1ZC5zaG93VG9hc3QoYFNlbGVjdGVkICR7bS5uYW1lfWAsICdvaycsIDE0MDApO1xuICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnU3BhY2UnKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBzaW0ucGF1c2VkID0gIXNpbS5wYXVzZWQ7XG4gICAgICBodWQuc3luY1dhcnBCdXR0b25zKHNpbS5wYXVzZWQgPyAwIDogc2ltLnRpbWVXYXJwKTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIFBlcmlvZGljIEhVRCBzeW5jICsgaGFyZHdhcmUgZ2FtZXBhZCBwb2xsaW5nXG4gIGxldCBnYW1lcGFkQ29vbGRvd24gPSAwO1xuICB3aW5kb3cuc2V0SW50ZXJ2YWwoKCkgPT4ge1xuICAgIGh1ZC5zeW5jKCk7XG4gICAgaWYgKHNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhaHVkLmlzTW9kYWxPcGVuKCkgJiYgbmF2aWdhdG9yLmdldEdhbWVwYWRzKSB7XG4gICAgICBnYW1lcGFkQ29vbGRvd24gPSBNYXRoLm1heCgwLCBnYW1lcGFkQ29vbGRvd24gLSAxKTtcbiAgICAgIGNvbnN0IGdwID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzKClbMF07XG4gICAgICBpZiAoZ3AgJiYgZ2FtZXBhZENvb2xkb3duID09PSAwKSB7XG4gICAgICAgIGNvbnN0IGF4ID0gZ3AuYXhlc1swXSA/PyAwO1xuICAgICAgICBjb25zdCBheSA9IGdwLmF4ZXNbMV0gPz8gMDtcbiAgICAgICAgaWYgKE1hdGguaHlwb3QoYXgsIGF5KSA+IDAuNDUpIHtcbiAgICAgICAgICBhcHBseUJ1cm5BbmRGeChheCAqIDE0LCBheSAqIDE0KTtcbiAgICAgICAgICBnYW1lcGFkQ29vbGRvd24gPSA0O1xuICAgICAgICB9IGVsc2UgaWYgKGdwLmJ1dHRvbnNbMF0/LnByZXNzZWQpIHtcbiAgICAgICAgICBjb25zdCBjID0gc2ltLnNoZXBoZXJkUmluZ3MoKTtcbiAgICAgICAgICBpZiAoYyA+IDApIHNvdW5kLnBsYXkoJ3Jpbmdfc2hlcGhlcmQnLCAwLjc1KTtcbiAgICAgICAgICBnYW1lcGFkQ29vbGRvd24gPSA2O1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9LCAxMDApO1xuXG4gIGNvbnN0IGJyaWRnZTogU2NlbmVCcmlkZ2UgPSB7XG4gICAgc2ltLFxuICAgIG9uQnVybkFwcGxpZWQ6ICgpID0+IHt9LFxuICAgIG9uRHJhZ0J1cm46IChkdngsIGR2eSkgPT4gYXBwbHlCdXJuQW5kRngoZHZ4LCBkdnkpLFxuICAgIG9uU2VsZWN0TW9vbjogKGlkKSA9PiB7XG4gICAgICBzaW0uc2VsZWN0TW9vbkJ5SWQoaWQpO1xuICAgICAgaHVkLnN5bmMoKTtcbiAgICB9LFxuICAgIG9uU2NlbmVSZWFkeTogKHNjZW5lKSA9PiB7XG4gICAgICBhY3RpdmVTY2VuZSA9IHNjZW5lO1xuICAgICAgaHVkLnNob3dUaXRsZSgpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNTA4MTQnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUlxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUidcbiAgICB9LFxuICAgIGNhbGxiYWNrczoge1xuICAgICAgcG9zdEJvb3Q6IGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdFxuICAgIH0sXG4gICAgc2NlbmU6IFtdXG4gIH0pO1xuXG4gIGdhbWUuc2NlbmUuYWRkKCdPcmJpdGFsU2NlbmUnLCBPcmJpdGFsU2NlbmUsIHRydWUsIHsgYnJpZGdlIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChldikgPT4ge1xuICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgc2ltLnBhdXNlZCA9IHRydWU7XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgYW5kIGluc3BlY3Rpb25cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIHNpbS5nZXRTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBjb25zdCB3YXNQYXVzZWQgPSBzaW0ucGF1c2VkO1xuICAgICAgc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNpbS5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICAgIHNpbS5wYXVzZWQgPSB3YXNQYXVzZWQ7XG4gICAgICBodWQuc3luYygpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzaW0ucGF1c2VkID0gdHJ1ZTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNpbS5wYXVzZWQgPSBmYWxzZTtcbiAgICB9LFxuICAgIHN0YXJ0U2NlbmFyaW8oaW5kZXg6IG51bWJlcikge1xuICAgICAgc3RhcnRTY2VuYXJpbyhpbmRleCk7XG4gICAgfSxcbiAgICBhcHBseUJ1cm4oZHZ4OiBudW1iZXIsIGR2eTogbnVtYmVyKSB7XG4gICAgICBhcHBseUJ1cm5BbmRGeChkdngsIGR2eSk7XG4gICAgfSxcbiAgICBzaGVwaGVyZFJpbmdzKCkge1xuICAgICAgcmV0dXJuIHNpbS5zaGVwaGVyZFJpbmdzKCk7XG4gICAgfSxcbiAgICBzb2x2ZURpYWdub3N0aWNQdXp6bGUoKSB7XG4gICAgICBzaW0uc29sdmVEaWFnbm9zdGljUHV6emxlKCk7XG4gICAgfVxuICB9O1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IFRSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9jb3Ntb3MubXAzJyxcbiAgdGhydXN0ZXJfYnVybjogJ2Fzc2V0cy9hdWRpby90aHJ1c3Rlcl9idXJuLndhdicsXG4gIG9yYml0X2xvY2s6ICdhc3NldHMvYXVkaW8vb3JiaXRfbG9jay53YXYnLFxuICBtb29uX2VzY2FwZTogJ2Fzc2V0cy9hdWRpby9tb29uX2VzY2FwZS53YXYnLFxuICBncmF2aXR5X2Fzc2lzdDogJ2Fzc2V0cy9hdWRpby9ncmF2aXR5X2Fzc2lzdC53YXYnLFxuICBmbGFyZV93YXJuaW5nOiAnYXNzZXRzL2F1ZGlvL2ZsYXJlX3dhcm5pbmcud2F2JyxcbiAgZmxhcmVfcHVsc2U6ICdhc3NldHMvYXVkaW8vZmxhcmVfcHVsc2Uud2F2JyxcbiAgcmluZ19zaGVwaGVyZDogJ2Fzc2V0cy9hdWRpby9yaW5nX3NoZXBoZXJkLndhdicsXG4gIHVpX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG4gIHB1enpsZV9vazogJ2Fzc2V0cy9hdWRpby9wdXp6bGVfb2sud2F2JyxcbiAgcHV6emxlX2ZhaWw6ICdhc3NldHMvYXVkaW8vcHV6emxlX2ZhaWwud2F2JyxcbiAgbWlzc2lvbl9jbGVhcjogJ2Fzc2V0cy9hdWRpby9taXNzaW9uX2NsZWFyLndhdicsXG4gIG1pc3Npb25fZmFpbDogJ2Fzc2V0cy9hdWRpby9taXNzaW9uX2ZhaWwud2F2J1xufTtcblxuZXhwb3J0IGNsYXNzIFNvdW5kTWFuYWdlciB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC42OCxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAncGxvb25ldF9vcmJpdF9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDU1XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKFRSQUNLUyk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5KHNmeDoga2V5b2YgdHlwZW9mIFRSQUNLUywgdm9sdW1lID0gMC43LCByYXRlID0gMS4wKTogdm9pZCB7XG4gICAgaWYgKHNmeCA9PT0gJ2JnbScpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoc2Z4LCB7IHZvbHVtZSwgcmF0ZSwgaml0dGVyOiAwLjA0IH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgU2NlbmFyaW9Db25maWcgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBTQ0VOQVJJT1M6IFNjZW5hcmlvQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogMCxcbiAgICBuYW1lOiAnMS4gVGhlIFNocmlua2luZyBIaWxsIFNwaGVyZScsXG4gICAgc2hvcnRUYWc6ICdUdXRvcmlhbCBcdTIwMjIgSGlsbCBTcGhlcmUgRXNjYXBlJyxcbiAgICBnb2FsVGV4dDogJ0d1aWRlIEx1bmEtSSBpbnRvIHRoZSBncmVlbiBQbG9vbmV0IE9yYml0IFpvbmUgYW5kIGhvbGQgYSBzbW9vdGggb3JiaXQuJyxcbiAgICBzdGFyTWFzczogNDIwMDAwLFxuICAgIGdpYW50TWFzczogMjYwMDAsXG4gICAgZ2lhbnRTdGFydFJhZGl1czogMjM1LFxuICAgIGdpYW50TWluUmFkaXVzOiAxMTgsXG4gICAgZ2lhbnRNaWdyYXRpb25SYXRlOiA0LjgsXG4gICAgZ2lhbnRTdGFydEFuZ2xlOiAtMC42LFxuICAgIHRhcmdldE1pblJhZGl1czogMjU1LFxuICAgIHRhcmdldE1heFJhZGl1czogMzQwLFxuICAgIHRhcmdldE1heEVjY2VudHJpY2l0eTogMC4yNCxcbiAgICBmdWVsQnVkZ2V0OiAxMjAsXG4gICAgbW9vbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsdW5hLTEnLFxuICAgICAgICBuYW1lOiAnTHVuYS1JJyxcbiAgICAgICAgdGV4dHVyZUtleTogJ21vb25faWNlJyxcbiAgICAgICAgb3JiaXRBcm91bmRHaWFudDogNTYsXG4gICAgICAgIGFuZ2xlT2Zmc2V0OiAwLjMsXG4gICAgICAgIGxvY2tSZXF1aXJlZDogMy4wXG4gICAgICB9XG4gICAgXSxcbiAgICBkZWJyaXNFbmFibGVkOiBmYWxzZSxcbiAgICBpbml0aWFsRGVicmlzQ291bnQ6IDAsXG4gICAgdGFyZ2V0UmluZ3NCb251czogMCxcbiAgICBzb2xhckZsYXJlSW50ZXJ2YWw6IDAsXG4gICAgY29uY2VwdHNUb0ludHJvZHVjZTogWydoaWxsX3NwaGVyZSddLFxuICAgIHR1dG9yaWFsU3RlcHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0dXQtMScsXG4gICAgICAgIHRhZzogJ1RVVE9SSUFMIDEvMyBcdTIwMjIgV0FUQ0ggVEhFIEhJTEwgU1BIRVJFJyxcbiAgICAgICAgbWVzc2FnZTogJ1RoZSBhbWJlciBIb3QgSnVwaXRlciBpcyBzcGlyYWxpbmcgaW53YXJkLiBBcyBpdCBuZWFycyB0aGUgc3RhciwgaXRzIGRhc2hlZCBjeWFuIEhpbGwgU3BoZXJlIHNocmlua3MgdW50aWwgTHVuYS1JIGVzY2FwZXMhJyxcbiAgICAgICAgdHJpZ2dlcjogJ3N0YXJ0J1xuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0dXQtMicsXG4gICAgICAgIHRhZzogJ1RVVE9SSUFMIDIvMyBcdTIwMjIgU1RFRVIgSU5UTyBUSEUgR1JFRU4gWk9ORScsXG4gICAgICAgIG1lc3NhZ2U6ICdMdW5hLUkgaXMgZXNjYXBpbmchIERyYWcgZGlyZWN0bHkgZnJvbSBMdW5hLUkgKG9yIHRhcCArdiBQcm9ncmFkZSAvIE91dHdhcmQpIHRvIHNoYXBlIGl0cyBkb3R0ZWQgYXJjIGludG8gdGhlIGdyZWVuIFBsb29uZXQgWm9uZS4nLFxuICAgICAgICB0cmlnZ2VyOiAnZXNjYXBlZCdcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndHV0LTMnLFxuICAgICAgICB0YWc6ICdUVVRPUklBTCAzLzMgXHUyMDIyIENJUkNVTEFSSVpFICYgTE9DSycsXG4gICAgICAgIG1lc3NhZ2U6ICdOaWNlIGJ1cm4hIEtlZXAgTHVuYS1JIHNtb290aGx5IGluc2lkZSB0aGUgZ3JlZW4gYmFuZCAobG93IGVjY2VudHJpY2l0eSBlIDwgMC4yNCkgdW50aWwgdGhlIFBsb29uZXQgTG9jayBiYXIgZmlsbHMhJyxcbiAgICAgICAgdHJpZ2dlcjogJ2J1cm5lZCdcbiAgICAgIH1cbiAgICBdXG4gIH0sXG4gIHtcbiAgICBpZDogMSxcbiAgICBuYW1lOiAnMi4gU2xpbmdzaG90ICYgU29sYXIgU3Rvcm0nLFxuICAgIHNob3J0VGFnOiAnR3Jhdml0eSBBc3Npc3QgXHUyMDIyIFNvbGFyIEZsYXJlcycsXG4gICAgZ29hbFRleHQ6ICdVc2UgQ2VydWxlYW4tSVZcXCdzIGdyYXZpdHkgYXNzaXN0IHRvIHNhdmUgZnVlbCBhbmQgc3Vydml2ZSBzb2xhciBmbGFyZSByZWJvb3RzLicsXG4gICAgc3Rhck1hc3M6IDQ0MDAwMCxcbiAgICBnaWFudE1hc3M6IDI4MDAwLFxuICAgIGdpYW50U3RhcnRSYWRpdXM6IDIyNSxcbiAgICBnaWFudE1pblJhZGl1czogMTE1LFxuICAgIGdpYW50TWlncmF0aW9uUmF0ZTogNS41LFxuICAgIGdpYW50U3RhcnRBbmdsZTogLTAuOSxcbiAgICB0YXJnZXRNaW5SYWRpdXM6IDI2NSxcbiAgICB0YXJnZXRNYXhSYWRpdXM6IDM1MCxcbiAgICB0YXJnZXRNYXhFY2NlbnRyaWNpdHk6IDAuMjMsXG4gICAgZnVlbEJ1ZGdldDogMTA1LFxuICAgIG1vb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZ2xhY2lhLTInLFxuICAgICAgICBuYW1lOiAnR2xhY2lhLUlJJyxcbiAgICAgICAgdGV4dHVyZUtleTogJ21vb25faWNlJyxcbiAgICAgICAgb3JiaXRBcm91bmRHaWFudDogNTQsXG4gICAgICAgIGFuZ2xlT2Zmc2V0OiAwLjYsXG4gICAgICAgIGxvY2tSZXF1aXJlZDogMy4yXG4gICAgICB9XG4gICAgXSxcbiAgICBuZWlnaGJvcjoge1xuICAgICAgbmFtZTogJ0NlcnVsZWFuLUlWJyxcbiAgICAgIG1hc3M6IDE2NTAwLFxuICAgICAgb3JiaXRSYWRpdXM6IDMxNSxcbiAgICAgIHN0YXJ0QW5nbGU6IDAuNTUsXG4gICAgICBhc3Npc3RSYWRpdXM6IDcyXG4gICAgfSxcbiAgICBkZWJyaXNFbmFibGVkOiBmYWxzZSxcbiAgICBpbml0aWFsRGVicmlzQ291bnQ6IDAsXG4gICAgdGFyZ2V0UmluZ3NCb251czogMCxcbiAgICBzb2xhckZsYXJlSW50ZXJ2YWw6IDE3LFxuICAgIGNvbmNlcHRzVG9JbnRyb2R1Y2U6IFsnZ3Jhdml0eV9hc3Npc3QnLCAnc29sYXJfZmxhcmUnXVxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgbmFtZTogJzMuIFJpbmdzIG9mIHRoZSBSb2NoZSBMaW1pdCcsXG4gICAgc2hvcnRUYWc6ICdUaWRhbCBEZWJyaXMgXHUyMDIyIFJpbmcgU2hlcGhlcmRpbmcnLFxuICAgIGdvYWxUZXh0OiAnU3RhYmlsaXplIFB5cm8tSSBhcyBhIFBsb29uZXQgYW5kIHNoZXBoZXJkIHRpZGFsIGRlYnJpcyBpbnRvIHBsYW5ldGFyeSByaW5ncyEnLFxuICAgIHN0YXJNYXNzOiA0NTAwMDAsXG4gICAgZ2lhbnRNYXNzOiAzMDAwMCxcbiAgICBnaWFudFN0YXJ0UmFkaXVzOiAyMzAsXG4gICAgZ2lhbnRNaW5SYWRpdXM6IDExMixcbiAgICBnaWFudE1pZ3JhdGlvblJhdGU6IDUuOCxcbiAgICBnaWFudFN0YXJ0QW5nbGU6IDAuNCxcbiAgICB0YXJnZXRNaW5SYWRpdXM6IDI2MCxcbiAgICB0YXJnZXRNYXhSYWRpdXM6IDM0NSxcbiAgICB0YXJnZXRNYXhFY2NlbnRyaWNpdHk6IDAuMjMsXG4gICAgZnVlbEJ1ZGdldDogMTE1LFxuICAgIG1vb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAncHlyby0xJyxcbiAgICAgICAgbmFtZTogJ1B5cm8tSScsXG4gICAgICAgIHRleHR1cmVLZXk6ICdtb29uX3ZvbGNhbmljJyxcbiAgICAgICAgb3JiaXRBcm91bmRHaWFudDogNTIsXG4gICAgICAgIGFuZ2xlT2Zmc2V0OiAtMC40LFxuICAgICAgICBsb2NrUmVxdWlyZWQ6IDMuMlxuICAgICAgfVxuICAgIF0sXG4gICAgZGVicmlzRW5hYmxlZDogdHJ1ZSxcbiAgICBpbml0aWFsRGVicmlzQ291bnQ6IDEwLFxuICAgIHRhcmdldFJpbmdzQm9udXM6IDYsXG4gICAgc29sYXJGbGFyZUludGVydmFsOiAyMixcbiAgICBjb25jZXB0c1RvSW50cm9kdWNlOiBbJ3JvY2hlX3JpbmdzJ11cbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIG5hbWU6ICc0LiBUd2luIFBsb29uZXRzJyxcbiAgICBzaG9ydFRhZzogJ011bHRpLU1vb24gXHUyMDIyIFNoYXJlZCBcdTAzOTR2IEJ1ZGdldCcsXG4gICAgZ29hbFRleHQ6ICdTYXZlIEJPVEggQ3J5by1JSSBhbmQgUHlyby1JSUkgb250byBzdGFibGUgaW5kZXBlbmRlbnQgUGxvb25ldCBvcmJpdHMhJyxcbiAgICBzdGFyTWFzczogNDYwMDAwLFxuICAgIGdpYW50TWFzczogMzEwMDAsXG4gICAgZ2lhbnRTdGFydFJhZGl1czogMjM1LFxuICAgIGdpYW50TWluUmFkaXVzOiAxMTUsXG4gICAgZ2lhbnRNaWdyYXRpb25SYXRlOiA1LjIsXG4gICAgZ2lhbnRTdGFydEFuZ2xlOiAtMS4xLFxuICAgIHRhcmdldE1pblJhZGl1czogMjU4LFxuICAgIHRhcmdldE1heFJhZGl1czogMzU1LFxuICAgIHRhcmdldE1heEVjY2VudHJpY2l0eTogMC4yNSxcbiAgICBmdWVsQnVkZ2V0OiAxNjUsXG4gICAgbW9vbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjcnlvLTInLFxuICAgICAgICBuYW1lOiAnQ3J5by1JSScsXG4gICAgICAgIHRleHR1cmVLZXk6ICdtb29uX2ljZScsXG4gICAgICAgIG9yYml0QXJvdW5kR2lhbnQ6IDU3LFxuICAgICAgICBhbmdsZU9mZnNldDogMC4yLFxuICAgICAgICBsb2NrUmVxdWlyZWQ6IDMuMFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdweXJvLTMnLFxuICAgICAgICBuYW1lOiAnUHlyby1JSUknLFxuICAgICAgICB0ZXh0dXJlS2V5OiAnbW9vbl92b2xjYW5pYycsXG4gICAgICAgIG9yYml0QXJvdW5kR2lhbnQ6IDQ2LFxuICAgICAgICBhbmdsZU9mZnNldDogMy4zLFxuICAgICAgICBsb2NrUmVxdWlyZWQ6IDMuMFxuICAgICAgfVxuICAgIF0sXG4gICAgZGVicmlzRW5hYmxlZDogdHJ1ZSxcbiAgICBpbml0aWFsRGVicmlzQ291bnQ6IDgsXG4gICAgdGFyZ2V0UmluZ3NCb251czogNSxcbiAgICBzb2xhckZsYXJlSW50ZXJ2YWw6IDIxLFxuICAgIGNvbmNlcHRzVG9JbnRyb2R1Y2U6IFsnZWNjZW50cmljaXR5JywgJ2RlbHRhX3YnXVxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgbmFtZTogJzUuIEdyYW5kIEFzdHJvZHluYW1pY3MnLFxuICAgIHNob3J0VGFnOiAnTWFzdGVyIFNpbSBcdTIwMjIgQWxsIFN5c3RlbXMgQWN0aXZlJyxcbiAgICBnb2FsVGV4dDogJ1N0YWJpbGl6ZSB0d2luIG1vb25zIHVzaW5nIGZseWJ5cywgcmluZyBzaGVwaGVyZGluZywgYW5kIGZsYXJlIHJlYm9vdHMhJyxcbiAgICBzdGFyTWFzczogNDcwMDAwLFxuICAgIGdpYW50TWFzczogMzIwMDAsXG4gICAgZ2lhbnRTdGFydFJhZGl1czogMjMyLFxuICAgIGdpYW50TWluUmFkaXVzOiAxMTAsXG4gICAgZ2lhbnRNaWdyYXRpb25SYXRlOiA2LjAsXG4gICAgZ2lhbnRTdGFydEFuZ2xlOiAwLjgsXG4gICAgdGFyZ2V0TWluUmFkaXVzOiAyNjUsXG4gICAgdGFyZ2V0TWF4UmFkaXVzOiAzNTgsXG4gICAgdGFyZ2V0TWF4RWNjZW50cmljaXR5OiAwLjIyLFxuICAgIGZ1ZWxCdWRnZXQ6IDE3MCxcbiAgICBtb29uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ25vdmEtYScsXG4gICAgICAgIG5hbWU6ICdOb3ZhLUEnLFxuICAgICAgICB0ZXh0dXJlS2V5OiAnbW9vbl9pY2UnLFxuICAgICAgICBvcmJpdEFyb3VuZEdpYW50OiA1NixcbiAgICAgICAgYW5nbGVPZmZzZXQ6IDAuNSxcbiAgICAgICAgbG9ja1JlcXVpcmVkOiAzLjRcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZW1iZXItYicsXG4gICAgICAgIG5hbWU6ICdFbWJlci1CJyxcbiAgICAgICAgdGV4dHVyZUtleTogJ21vb25fdm9sY2FuaWMnLFxuICAgICAgICBvcmJpdEFyb3VuZEdpYW50OiA0NSxcbiAgICAgICAgYW5nbGVPZmZzZXQ6IDMuNyxcbiAgICAgICAgbG9ja1JlcXVpcmVkOiAzLjRcbiAgICAgIH1cbiAgICBdLFxuICAgIG5laWdoYm9yOiB7XG4gICAgICBuYW1lOiAnQXp1cmUtVicsXG4gICAgICBtYXNzOiAxODAwMCxcbiAgICAgIG9yYml0UmFkaXVzOiAzMjUsXG4gICAgICBzdGFydEFuZ2xlOiAtMS42LFxuICAgICAgYXNzaXN0UmFkaXVzOiA3NFxuICAgIH0sXG4gICAgZGVicmlzRW5hYmxlZDogdHJ1ZSxcbiAgICBpbml0aWFsRGVicmlzQ291bnQ6IDEyLFxuICAgIHRhcmdldFJpbmdzQm9udXM6IDgsXG4gICAgc29sYXJGbGFyZUludGVydmFsOiAxNixcbiAgICBjb25jZXB0c1RvSW50cm9kdWNlOiBbJ2VjY2VudHJpY2l0eSddXG4gIH1cbl07XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgT3JiaXRhbFNpbXVsYXRpb24sIFNUQVJfUkFESVVTIH0gZnJvbSAnLi4vc2ltL29yYml0YWxQaHlzaWNzJztcbmltcG9ydCB7IE1vb25TdGF0ZSwgVmVjMiB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTY2VuZUJyaWRnZSB7XG4gIHNpbTogT3JiaXRhbFNpbXVsYXRpb247XG4gIG9uQnVybkFwcGxpZWQ6IChtb29uOiBNb29uU3RhdGUsIGR2TWFnOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uRHJhZ0J1cm46IChkdng6IG51bWJlciwgZHZ5OiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uU2VsZWN0TW9vbjogKGlkOiBzdHJpbmcpID0+IHZvaWQ7XG4gIG9uU2NlbmVSZWFkeTogKHNjZW5lOiBPcmJpdGFsU2NlbmUpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBFeGhhdXN0UGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIE9yYml0YWxTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYnJpZGdlITogU2NlbmVCcmlkZ2U7XG4gIHByaXZhdGUgYmdUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgZ2Z4QmFjayE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBnZnhGcm9udCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIHN0YXJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ2lhbnRTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbmVpZ2hib3JTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbW9vblNwcml0ZXMgPSBuZXcgTWFwPHN0cmluZywgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlPigpO1xuICBwcml2YXRlIG1vb25MYWJlbHMgPSBuZXcgTWFwPHN0cmluZywgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ+KCk7XG4gIHByaXZhdGUgZGVicmlzU3ByaXRlcyA9IG5ldyBNYXA8bnVtYmVyLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+KCk7XG5cbiAgcHJpdmF0ZSBoaWxsTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB6b25lTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBuZWlnaGJvckxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYnVyblJlYWRvdXQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIGV4aGF1c3RQYXJ0aWNsZXM6IEV4aGF1c3RQYXJ0aWNsZVtdID0gW107XG5cbiAgLy8gRHJhZy10by1haW0gYnVybiB2ZWN0b3Igc3RhdGVcbiAgcHJpdmF0ZSBpc0RyYWdnaW5nQnVybiA9IGZhbHNlO1xuICBwcml2YXRlIGRyYWdTdGFydFdvcmxkOiBWZWMyID0geyB4OiAwLCB5OiAwIH07XG4gIHByaXZhdGUgZHJhZ0N1cnJlbnRXb3JsZDogVmVjMiA9IHsgeDogMCwgeTogMCB9O1xuICBwcml2YXRlIHByZXZpZXdEdjogVmVjMiB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcbiAgcHJpdmF0ZSB3b3JsZFNjYWxlID0gMTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ09yYml0YWxTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdChkYXRhOiB7IGJyaWRnZTogU2NlbmVCcmlkZ2UgfSk6IHZvaWQge1xuICAgIHRoaXMuYnJpZGdlID0gZGF0YS5icmlkZ2U7XG4gICAgdGhpcy5pc0RyYWdnaW5nQnVybiA9IGZhbHNlO1xuICAgIHRoaXMucHJldmlld0R2ID0gbnVsbDtcbiAgICB0aGlzLmV4aGF1c3RQYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLm1vb25TcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5tb29uTGFiZWxzLmNsZWFyKCk7XG4gICAgdGhpcy5kZWJyaXNTcHJpdGVzLmNsZWFyKCk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdkZWVwX2Nvc21vcycpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ2RlZXBfY29zbW9zJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9kZWVwX2Nvc21vcy5wbmcnKTtcbiAgICAgIHRoaXMubG9hZC5pbWFnZSgnc3Rhcl9ob3N0JywgJ2Fzc2V0cy9zcHJpdGVzL3N0YXJfaG9zdC5wbmcnKTtcbiAgICAgIHRoaXMubG9hZC5pbWFnZSgnaG90X2p1cGl0ZXInLCAnYXNzZXRzL3Nwcml0ZXMvaG90X2p1cGl0ZXIucG5nJyk7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ21vb25faWNlJywgJ2Fzc2V0cy9zcHJpdGVzL21vb25faWNlLnBuZycpO1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCdtb29uX3ZvbGNhbmljJywgJ2Fzc2V0cy9zcHJpdGVzL21vb25fdm9sY2FuaWMucG5nJyk7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BsYW5ldF9zaGVwaGVyZCcsICdhc3NldHMvc3ByaXRlcy9wbGFuZXRfc2hlcGhlcmQucG5nJyk7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ2RlYnJpc19jaHVuaycsICdhc3NldHMvc3ByaXRlcy9kZWJyaXNfY2h1bmsucG5nJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBEZWVwIGNvc21vcyBzZWFtbGVzcyB0aWxlZCBiYWNrZHJvcCBpbiB3b3JsZCBzcGFjZSBjZW50ZXJlZCBvbiBjYW1lcmFcbiAgICB0aGlzLmJnVGlsZSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUoMCwgMCwgMjA0OCwgMjA0OCwgJ2RlZXBfY29zbW9zJyk7XG4gICAgdGhpcy5iZ1RpbGUuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmJnVGlsZS5zZXRTY3JvbGxGYWN0b3IoMSk7XG4gICAgdGhpcy5iZ1RpbGUuc2V0RGVwdGgoLTIwKTtcbiAgICB0aGlzLmJnVGlsZS5zZXRBbHBoYSgwLjk1KTtcblxuICAgIC8vIEJhY2sgZ3JhcGhpY3M6IGdyYXZpdHkgY29udG91cnMsIHNhZmUgb3JiaXQgYmFuZCwgSGlsbCBTcGhlcmUsIHRyYWplY3RvcnkgcHJlZGljdGlvbnNcbiAgICB0aGlzLmdmeEJhY2sgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZ2Z4QmFjay5zZXREZXB0aCgxKTtcblxuICAgIC8vIENlbGVzdGlhbCBzcHJpdGVzIChzaXplZCBmcm9tIHBhcnRzLmJvZHkgcmF0aW9zIHNvIHNpbGhvdWV0dGVzIG1hdGNoIHBoeXNpY2FsIHJhZGlpIGNsZWFubHkpXG4gICAgdGhpcy5zdGFyU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3N0YXJfaG9zdCcpLnNldERlcHRoKDUpO1xuICAgIHRoaXMuc3RhclNwcml0ZS5zZXREaXNwbGF5U2l6ZShTVEFSX1JBRElVUyAqIDIuOTUsIFNUQVJfUkFESVVTICogMi45NSk7XG5cbiAgICB0aGlzLmdpYW50U3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2hvdF9qdXBpdGVyJykuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5naWFudFNwcml0ZS5zZXREaXNwbGF5U2l6ZSg2NCwgNjQpO1xuXG4gICAgdGhpcy5uZWlnaGJvclNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdwbGFuZXRfc2hlcGhlcmQnKS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLm5laWdoYm9yU3ByaXRlLnNldERpc3BsYXlTaXplKDU0LCA1NCk7XG5cbiAgICAvLyBGcm9udCBncmFwaGljczogdmVsb2NpdHkgdmVjdG9ycywgYnVybiBhcnJvdywgbG9jayByaW5ncywgZmxhcmUgcHVsc2UsIGV4aGF1c3QgcGFydGljbGVzXG4gICAgdGhpcy5nZnhGcm9udCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5nZnhGcm9udC5zZXREZXB0aCgxMik7XG5cbiAgICBjb25zdCBsYWJlbFN0eWxlOiBQaGFzZXIuVHlwZXMuR2FtZU9iamVjdHMuVGV4dC5UZXh0U3R5bGUgPSB7XG4gICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNhNWYzZmMnLFxuICAgICAgc3Ryb2tlOiAnIzA0MDgxNCcsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDNcbiAgICB9O1xuXG4gICAgdGhpcy5oaWxsTGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdISUxMIFNQSEVSRScsIHtcbiAgICAgIC4uLmxhYmVsU3R5bGUsXG4gICAgICBjb2xvcjogJyM3ZGQzZmMnLFxuICAgICAgZm9udFNpemU6ICcxMXB4J1xuICAgIH0pLnNldE9yaWdpbigwLjUsIDEpLnNldERlcHRoKDE0KTtcblxuICAgIHRoaXMuem9uZUxhYmVsID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnUExPT05FVCBTQUZFIE9SQklUIFpPTkUnLCB7XG4gICAgICAuLi5sYWJlbFN0eWxlLFxuICAgICAgY29sb3I6ICcjNmVlN2I3JyxcbiAgICAgIGZvbnRTaXplOiAnMTFweCdcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDQpO1xuXG4gICAgdGhpcy5uZWlnaGJvckxhYmVsID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnR1JBVklUWSBBU1NJU1QnLCB7XG4gICAgICAuLi5sYWJlbFN0eWxlLFxuICAgICAgY29sb3I6ICcjMzhiZGY4JyxcbiAgICAgIGZvbnRTaXplOiAnMTFweCdcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAxKS5zZXREZXB0aCgxNCk7XG5cbiAgICB0aGlzLmJ1cm5SZWFkb3V0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywge1xuICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgIGNvbG9yOiAnI2ZmZDE2NicsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDgsMTQsMzAsMC44NSknLFxuICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAzIH1cbiAgICB9KS5zZXRPcmlnaW4oMC41LCAxKS5zZXREZXB0aCgyMCkuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLnJlYnVpbGREeW5hbWljU3ByaXRlcygpO1xuICAgIHRoaXMudXBkYXRlQ2FtZXJhTGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIC8vIFJlc3BvbnNpdmUgY2FtZXJhIGxheW91dCBvbiByZXNpemVcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMudXBkYXRlQ2FtZXJhTGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcblxuICAgIC8vIFBvaW50ZXIgaW50ZXJhY3Rpb24gZm9yIHNlbGVjdGluZyBtb29ucyBhbmQgZHJhZy10by1haW0gdGhydXN0ZXIgYnVybnNcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuYnJpZGdlLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgY29uc3Qgd29ybGRQdCA9IHRoaXMuY2FtZXJhcy5tYWluLmdldFdvcmxkUG9pbnQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuXG4gICAgICAvLyBDaGVjayBpZiBjbGlja2luZyBuZWFyIGFueSBtb29uIHRvIHNlbGVjdCBpdCBmaXJzdFxuICAgICAgZm9yIChjb25zdCBtIG9mIHRoaXMuYnJpZGdlLnNpbS5tb29ucykge1xuICAgICAgICBpZiAobS5zdGF0dXMgPT09ICdsb3N0JykgY29udGludWU7XG4gICAgICAgIGlmIChNYXRoLmh5cG90KHdvcmxkUHQueCAtIG0ueCwgd29ybGRQdC55IC0gbS55KSA8IDM0IC8gTWF0aC5tYXgodGhpcy53b3JsZFNjYWxlLCAwLjUpKSB7XG4gICAgICAgICAgdGhpcy5icmlkZ2Uub25TZWxlY3RNb29uKG0uaWQpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHNlbCA9IHRoaXMuYnJpZGdlLnNpbS5nZXRTZWxlY3RlZE1vb24oKTtcbiAgICAgIGlmICghc2VsIHx8IHNlbC5zdGF0dXMgPT09ICdsb3N0JyB8fCBzZWwuc3RhdHVzID09PSAncGxvb25ldCcpIHJldHVybjtcblxuICAgICAgdGhpcy5pc0RyYWdnaW5nQnVybiA9IHRydWU7XG4gICAgICB0aGlzLmRyYWdTdGFydFdvcmxkID0geyB4OiB3b3JsZFB0LngsIHk6IHdvcmxkUHQueSB9O1xuICAgICAgdGhpcy5kcmFnQ3VycmVudFdvcmxkID0geyB4OiB3b3JsZFB0LngsIHk6IHdvcmxkUHQueSB9O1xuICAgICAgdGhpcy5wcmV2aWV3RHYgPSBudWxsO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5pc0RyYWdnaW5nQnVybikgcmV0dXJuO1xuICAgICAgY29uc3Qgd29ybGRQdCA9IHRoaXMuY2FtZXJhcy5tYWluLmdldFdvcmxkUG9pbnQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgdGhpcy5kcmFnQ3VycmVudFdvcmxkID0geyB4OiB3b3JsZFB0LngsIHk6IHdvcmxkUHQueSB9O1xuICAgICAgY29uc3QgZHggPSB0aGlzLmRyYWdDdXJyZW50V29ybGQueCAtIHRoaXMuZHJhZ1N0YXJ0V29ybGQueDtcbiAgICAgIGNvbnN0IGR5ID0gdGhpcy5kcmFnQ3VycmVudFdvcmxkLnkgLSB0aGlzLmRyYWdTdGFydFdvcmxkLnk7XG4gICAgICBjb25zdCBsZW4gPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICBpZiAobGVuID4gMTApIHtcbiAgICAgICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWluKGxlbiwgMTMwKTtcbiAgICAgICAgY29uc3QgZHZTY2FsZSA9IDAuMjg7XG4gICAgICAgIHRoaXMucHJldmlld0R2ID0ge1xuICAgICAgICAgIHg6IChkeCAvIGxlbikgKiBjbGFtcGVkICogZHZTY2FsZSxcbiAgICAgICAgICB5OiAoZHkgLyBsZW4pICogY2xhbXBlZCAqIGR2U2NhbGVcbiAgICAgICAgfTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucHJldmlld0R2ID0gbnVsbDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGNvbnN0IGZpbmlzaERyYWcgPSAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZ0J1cm4pIHJldHVybjtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZ0J1cm4gPSBmYWxzZTtcbiAgICAgIHRoaXMuYnVyblJlYWRvdXQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICBpZiAodGhpcy5wcmV2aWV3RHYpIHtcbiAgICAgICAgY29uc3QgZHYgPSB0aGlzLnByZXZpZXdEdjtcbiAgICAgICAgdGhpcy5wcmV2aWV3RHYgPSBudWxsO1xuICAgICAgICB0aGlzLmJyaWRnZS5vbkRyYWdCdXJuKGR2LngsIGR2LnkpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCBmaW5pc2hEcmFnKTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXBvdXRzaWRlJywgZmluaXNoRHJhZyk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJyaWRnZS5vblNjZW5lUmVhZHkodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgcmVidWlsZER5bmFtaWNTcHJpdGVzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLm1vb25TcHJpdGVzLnZhbHVlcygpKSBzLmRlc3Ryb3koKTtcbiAgICBmb3IgKGNvbnN0IGwgb2YgdGhpcy5tb29uTGFiZWxzLnZhbHVlcygpKSBsLmRlc3Ryb3koKTtcbiAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy5kZWJyaXNTcHJpdGVzLnZhbHVlcygpKSBkLmRlc3Ryb3koKTtcbiAgICB0aGlzLm1vb25TcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5tb29uTGFiZWxzLmNsZWFyKCk7XG4gICAgdGhpcy5kZWJyaXNTcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5leGhhdXN0UGFydGljbGVzID0gW107XG5cbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5icmlkZ2Uuc2ltLm1vb25zKSB7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZShtLngsIG0ueSwgbS50ZXh0dXJlS2V5KS5zZXREZXB0aCg4KTtcbiAgICAgIHNwcml0ZS5zZXREaXNwbGF5U2l6ZSgyNCwgMjQpO1xuICAgICAgdGhpcy5tb29uU3ByaXRlcy5zZXQobS5pZCwgc3ByaXRlKTtcblxuICAgICAgY29uc3QgbGJsID0gdGhpcy5hZGQudGV4dChtLngsIG0ueSAtIDE2LCBtLm5hbWUsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZTBmMmZlJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA0MDgxNCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogM1xuICAgICAgfSkuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoMTUpO1xuICAgICAgdGhpcy5tb29uTGFiZWxzLnNldChtLmlkLCBsYmwpO1xuICAgIH1cblxuICAgIHRoaXMubmVpZ2hib3JTcHJpdGUuc2V0VmlzaWJsZSh0aGlzLmJyaWRnZS5zaW0ubmVpZ2hib3IuZW5hYmxlZCk7XG4gICAgdGhpcy5uZWlnaGJvckxhYmVsLnNldFZpc2libGUodGhpcy5icmlkZ2Uuc2ltLm5laWdoYm9yLmVuYWJsZWQpO1xuICAgIGlmICh0aGlzLmJyaWRnZS5zaW0ubmVpZ2hib3IuZW5hYmxlZCkge1xuICAgICAgdGhpcy5uZWlnaGJvckxhYmVsLnNldFRleHQoYCR7dGhpcy5icmlkZ2Uuc2ltLm5laWdoYm9yLm5hbWV9IChGTFlCWSlgKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3Bhd25CdXJuQnVyc3QobW9vbjogTW9vblN0YXRlLCBkdng6IG51bWJlciwgZHZ5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBtYWcgPSBNYXRoLmh5cG90KGR2eCwgZHZ5KSB8fCAxO1xuICAgIGNvbnN0IG54ID0gLWR2eCAvIG1hZztcbiAgICBjb25zdCBueSA9IC1kdnkgLyBtYWc7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNDsgaSsrKSB7XG4gICAgICBjb25zdCBzcHJlYWQgPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjc7XG4gICAgICBjb25zdCBjb3MgPSBNYXRoLmNvcyhzcHJlYWQpO1xuICAgICAgY29uc3Qgc2luID0gTWF0aC5zaW4oc3ByZWFkKTtcbiAgICAgIGNvbnN0IHJ4ID0gbnggKiBjb3MgLSBueSAqIHNpbjtcbiAgICAgIGNvbnN0IHJ5ID0gbnggKiBzaW4gKyBueSAqIGNvcztcbiAgICAgIGNvbnN0IHNwZCA9IDQ1ICsgTWF0aC5yYW5kb20oKSAqIDg1O1xuICAgICAgdGhpcy5leGhhdXN0UGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBtb29uLnggKyBueCAqIDgsXG4gICAgICAgIHk6IG1vb24ueSArIG55ICogOCxcbiAgICAgICAgdng6IG1vb24udnggKiAwLjIgKyByeCAqIHNwZCxcbiAgICAgICAgdnk6IG1vb24udnkgKiAwLjIgKyByeSAqIHNwZCxcbiAgICAgICAgbGlmZTogMC40MiArIE1hdGgucmFuZG9tKCkgKiAwLjIyLFxuICAgICAgICBtYXhMaWZlOiAwLjY0LFxuICAgICAgICBjb2xvcjogaSAlIDIgPT09IDAgPyAweDM4ZDlmZiA6IDB4ZmZiODRkLFxuICAgICAgICBzaXplOiAyLjIgKyBNYXRoLnJhbmRvbSgpICogMi40XG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlQ2FtZXJhTGF5b3V0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNhbWVyYXM/Lm1haW4pIHJldHVybjtcblxuICAgIC8vIFJlc2VydmUgc2FmZSB2ZXJ0aWNhbCBtYXJnaW5zIGZvciB0b3AgJiBib3R0b20gSFVEIHBhbmVscyBzbyB0aGUgb3JiaXRhbCBhcmVuYSBpcyB1bm9ic3RydWN0ZWRcbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gaGVpZ2h0ID4gd2lkdGg7XG4gICAgY29uc3QgdXNhYmxlVyA9IE1hdGgubWF4KHdpZHRoIC0gNDAsIDIyMCk7XG4gICAgY29uc3QgdXNhYmxlSCA9IE1hdGgubWF4KGhlaWdodCAtIChpc1BvcnRyYWl0ID8gMjcwIDogMTk1KSwgMjIwKTtcbiAgICBjb25zdCB3b3JsZERpYW1ldGVyID0gNzkwO1xuICAgIGNvbnN0IHpvb20gPSBNYXRoLm1pbih1c2FibGVXIC8gd29ybGREaWFtZXRlciwgdXNhYmxlSCAvIHdvcmxkRGlhbWV0ZXIpO1xuICAgIHRoaXMud29ybGRTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKHpvb20sIDAuMzYsIDEuMzUpO1xuXG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgY2FtLnNldFpvb20odGhpcy53b3JsZFNjYWxlKTtcbiAgICBjb25zdCB5T2Zmc2V0ID0gaXNQb3J0cmFpdCA/IDE4IDogLTE2O1xuICAgIGNhbS5jZW50ZXJPbigwLCB5T2Zmc2V0KTtcblxuICAgIGlmICh0aGlzLmJnVGlsZSkge1xuICAgICAgdGhpcy5iZ1RpbGUuc2V0UG9zaXRpb24oMCwgeU9mZnNldCk7XG4gICAgICB0aGlzLmJnVGlsZS5zZXRTaXplKFxuICAgICAgICBNYXRoLmNlaWwod2lkdGggLyB0aGlzLndvcmxkU2NhbGUpICsgMjU2LFxuICAgICAgICBNYXRoLmNlaWwoaGVpZ2h0IC8gdGhpcy53b3JsZFNjYWxlKSArIDI1NlxuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgY29uc3Qgc2ltID0gdGhpcy5icmlkZ2Uuc2ltO1xuXG4gICAgc2ltLnN0ZXAoZHQpO1xuXG4gICAgLy8gU3VidGxlIGNvc21pYyBzdGFyZmllbGQgZHJpZnRcbiAgICBpZiAodGhpcy5iZ1RpbGUpIHtcbiAgICAgIHRoaXMuYmdUaWxlLnRpbGVQb3NpdGlvblggKz0gZHQgKiA0O1xuICAgICAgdGhpcy5iZ1RpbGUudGlsZVBvc2l0aW9uWSArPSBkdCAqIDI7XG4gICAgfVxuXG4gICAgLy8gUm90YXRlIGNlbGVzdGlhbCBib2RpZXMgZ2VudGx5XG4gICAgdGhpcy5zdGFyU3ByaXRlLnJvdGF0aW9uICs9IGR0ICogMC4wODtcbiAgICB0aGlzLmdpYW50U3ByaXRlLnNldFBvc2l0aW9uKHNpbS5naWFudC54LCBzaW0uZ2lhbnQueSk7XG4gICAgdGhpcy5naWFudFNwcml0ZS5yb3RhdGlvbiArPSBkdCAqIDAuMTY7XG5cbiAgICBpZiAoc2ltLm5laWdoYm9yLmVuYWJsZWQpIHtcbiAgICAgIHRoaXMubmVpZ2hib3JTcHJpdGUuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIHRoaXMubmVpZ2hib3JTcHJpdGUuc2V0UG9zaXRpb24oc2ltLm5laWdoYm9yLngsIHNpbS5uZWlnaGJvci55KTtcbiAgICAgIHRoaXMubmVpZ2hib3JTcHJpdGUucm90YXRpb24gLT0gZHQgKiAwLjEyO1xuICAgICAgdGhpcy5uZWlnaGJvckxhYmVsLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLm5laWdoYm9yTGFiZWwuc2V0UG9zaXRpb24oc2ltLm5laWdoYm9yLngsIHNpbS5uZWlnaGJvci55IC0gc2ltLm5laWdoYm9yLmFzc2lzdFJhZGl1cyAtIDYpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm5laWdoYm9yU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5uZWlnaGJvckxhYmVsLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIFN5bmMgbW9vbiBzcHJpdGVzICYgbGFiZWxzXG4gICAgZm9yIChjb25zdCBtIG9mIHNpbS5tb29ucykge1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5tb29uU3ByaXRlcy5nZXQobS5pZCk7XG4gICAgICBjb25zdCBsYmwgPSB0aGlzLm1vb25MYWJlbHMuZ2V0KG0uaWQpO1xuICAgICAgaWYgKCFzcHJpdGUgfHwgIWxibCkgY29udGludWU7XG4gICAgICBjb25zdCBhbGl2ZSA9IG0uc3RhdHVzICE9PSAnbG9zdCc7XG4gICAgICBzcHJpdGUuc2V0VmlzaWJsZShhbGl2ZSk7XG4gICAgICBsYmwuc2V0VmlzaWJsZShhbGl2ZSk7XG4gICAgICBpZiAoYWxpdmUpIHtcbiAgICAgICAgc3ByaXRlLnNldFBvc2l0aW9uKG0ueCwgbS55KTtcbiAgICAgICAgc3ByaXRlLnJvdGF0aW9uICs9IGR0ICogMC4zNTtcbiAgICAgICAgbGJsLnNldFBvc2l0aW9uKG0ueCwgbS55IC0gMTYpO1xuICAgICAgICBjb25zdCBpc1NlbCA9IG0uaWQgPT09IHNpbS5zZWxlY3RlZE1vb25JZDtcbiAgICAgICAgbGJsLnNldENvbG9yKG0uc3RhdHVzID09PSAncGxvb25ldCcgPyAnIzM0ZjVhOCcgOiBpc1NlbCA/ICcjMzhkOWZmJyA6ICcjY2JkNWUxJyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3luYyBkZWJyaXMgc3ByaXRlc1xuICAgIGNvbnN0IGFjdGl2ZUlkcyA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuICAgIGZvciAoY29uc3QgZCBvZiBzaW0uZGVicmlzKSB7XG4gICAgICBhY3RpdmVJZHMuYWRkKGQuaWQpO1xuICAgICAgbGV0IHNwID0gdGhpcy5kZWJyaXNTcHJpdGVzLmdldChkLmlkKTtcbiAgICAgIGlmICghc3ApIHtcbiAgICAgICAgc3AgPSB0aGlzLmFkZC5pbWFnZShkLngsIGQueSwgJ2RlYnJpc19jaHVuaycpLnNldERlcHRoKDcpO1xuICAgICAgICB0aGlzLmRlYnJpc1Nwcml0ZXMuc2V0KGQuaWQsIHNwKTtcbiAgICAgIH1cbiAgICAgIHNwLnNldFBvc2l0aW9uKGQueCwgZC55KTtcbiAgICAgIHNwLnNldERpc3BsYXlTaXplKGQuc2l6ZSAqIDIuNCwgZC5zaXplICogMi40KTtcbiAgICAgIHNwLnJvdGF0aW9uID0gZC5yb3RhdGlvbjtcbiAgICAgIHNwLnNldEFscGhhKGQuc2hlcGhlcmRlZCA/IDAuOTUgOiAwLjc4KTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBbaWQsIHNwXSBvZiB0aGlzLmRlYnJpc1Nwcml0ZXMuZW50cmllcygpKSB7XG4gICAgICBpZiAoIWFjdGl2ZUlkcy5oYXMoaWQpKSB7XG4gICAgICAgIHNwLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5kZWJyaXNTcHJpdGVzLmRlbGV0ZShpZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGV4aGF1c3QgcGFydGljbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZXhoYXVzdFBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMuZXhoYXVzdFBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSAtPSBkdDtcbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgaWYgKHAubGlmZSA8PSAwKSB7XG4gICAgICAgIHRoaXMuZXhoYXVzdFBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3T3JiaXRhbENvbnRvdXJzKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdPcmJpdGFsQ29udG91cnMoKTogdm9pZCB7XG4gICAgY29uc3Qgc2ltID0gdGhpcy5icmlkZ2Uuc2ltO1xuICAgIGNvbnN0IGdCYWNrID0gdGhpcy5nZnhCYWNrO1xuICAgIGNvbnN0IGdGcm9udCA9IHRoaXMuZ2Z4RnJvbnQ7XG4gICAgZ0JhY2suY2xlYXIoKTtcbiAgICBnRnJvbnQuY2xlYXIoKTtcblxuICAgIC8vIDEuIFN1YnRsZSBzdGVsbGFyIGdyYXZpdGF0aW9uYWwgcG90ZW50aWFsIGNvbnRvdXIgZ3JpZCByaW5nc1xuICAgIGNvbnN0IGNvbnRvdXJSYWRpaSA9IFs5MCwgMTUwLCAyMTAsIDI3MCwgMzMwLCAzOTBdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY29udG91clJhZGlpLmxlbmd0aDsgaSsrKSB7XG4gICAgICBnQmFjay5saW5lU3R5bGUoMSwgMHgyNjRiN2EsIDAuMjIgLSBpICogMC4wMik7XG4gICAgICBnQmFjay5zdHJva2VDaXJjbGUoMCwgMCwgY29udG91clJhZGlpW2ldKTtcbiAgICB9XG4gICAgLy8gQ3Jvc3NoYWlyIGFzdHJvbm9taWNhbCBheGVzXG4gICAgZ0JhY2subGluZVN0eWxlKDEsIDB4MWUzYTVmLCAwLjIpO1xuICAgIGdCYWNrLmxpbmVCZXR3ZWVuKC00MTAsIDAsIDQxMCwgMCk7XG4gICAgZ0JhY2subGluZUJldHdlZW4oMCwgLTQxMCwgMCwgNDEwKTtcblxuICAgIC8vIDIuIFRhcmdldCBQbG9vbmV0IFNhZmUgT3JiaXQgWm9uZSAoZW1lcmFsZCBsdW1pbm91cyBhbm51bHVzKVxuICAgIGNvbnN0IHJNaW4gPSBzaW0uc2NlbmFyaW8udGFyZ2V0TWluUmFkaXVzO1xuICAgIGNvbnN0IHJNYXggPSBzaW0uc2NlbmFyaW8udGFyZ2V0TWF4UmFkaXVzO1xuICAgIGNvbnN0IHJNaWQgPSAock1pbiArIHJNYXgpICogMC41O1xuICAgIGdCYWNrLmxpbmVTdHlsZShyTWF4IC0gck1pbiwgMHgxMGI5ODEsIDAuMDkpO1xuICAgIGdCYWNrLnN0cm9rZUNpcmNsZSgwLCAwLCByTWlkKTtcblxuICAgIGdCYWNrLmxpbmVTdHlsZSgxLjYsIDB4MzRmNWE4LCAwLjU1KTtcbiAgICBnQmFjay5zdHJva2VDaXJjbGUoMCwgMCwgck1pbik7XG4gICAgZ0JhY2suc3Ryb2tlQ2lyY2xlKDAsIDAsIHJNYXgpO1xuXG4gICAgdGhpcy56b25lTGFiZWwuc2V0UG9zaXRpb24oMCwgck1pZCk7XG5cbiAgICAvLyAzLiBNaWdyYXRpbmcgSG90IEp1cGl0ZXIgY3VycmVudCBvcmJpdGFsIHBhdGggJiBpbndhcmQgc3BpcmFsIHJlZmVyZW5jZVxuICAgIGdCYWNrLmxpbmVTdHlsZSgxLjIsIDB4ZjU5ZTBiLCAwLjI4KTtcbiAgICBnQmFjay5zdHJva2VDaXJjbGUoMCwgMCwgc2ltLmdpYW50Lm9yYml0UmFkaXVzKTtcblxuICAgIC8vIDQuIFNocmlua2luZyBIaWxsIFNwaGVyZSBjb250b3VyIGFyb3VuZCBIb3QgSnVwaXRlclxuICAgIGNvbnN0IGhyID0gc2ltLmdpYW50LmhpbGxSYWRpdXM7XG4gICAgY29uc3QgcHVsc2UgPSAwLjcyICsgTWF0aC5zaW4oc2ltLmVsYXBzZWQgKiAzLjUpICogMC4xNjtcbiAgICBnQmFjay5maWxsU3R5bGUoMHgzOGQ5ZmYsIDAuMDYpO1xuICAgIGdCYWNrLmZpbGxDaXJjbGUoc2ltLmdpYW50LngsIHNpbS5naWFudC55LCBocik7XG5cbiAgICAvLyBEYXNoZWQgZ2xvd2luZyBIaWxsIFNwaGVyZSBwZXJpbWV0ZXJcbiAgICBjb25zdCBzZWdtZW50cyA9IDMyO1xuICAgIGdCYWNrLmxpbmVTdHlsZSgyLCAweDM4ZDlmZiwgcHVsc2UpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc2VnbWVudHM7IGkgKz0gMikge1xuICAgICAgY29uc3QgYTAgPSAoaSAvIHNlZ21lbnRzKSAqIE1hdGguUEkgKiAyICsgc2ltLmVsYXBzZWQgKiAwLjE4O1xuICAgICAgY29uc3QgYTEgPSAoKGkgKyAxKSAvIHNlZ21lbnRzKSAqIE1hdGguUEkgKiAyICsgc2ltLmVsYXBzZWQgKiAwLjE4O1xuICAgICAgZ0JhY2suYmVnaW5QYXRoKCk7XG4gICAgICBnQmFjay5hcmMoc2ltLmdpYW50LngsIHNpbS5naWFudC55LCBociwgYTAsIGExLCBmYWxzZSk7XG4gICAgICBnQmFjay5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gSW5uZXIgZ3Jhdml0YXRpb25hbCBjb250b3VyIHJpbmcgaW5zaWRlIEhpbGwgU3BoZXJlICsgUm9jaGUgTGltaXQgcmluZ1xuICAgIGdCYWNrLmxpbmVTdHlsZSgxLCAweDM4ZDlmZiwgMC4yNSk7XG4gICAgZ0JhY2suc3Ryb2tlQ2lyY2xlKHNpbS5naWFudC54LCBzaW0uZ2lhbnQueSwgaHIgKiAwLjY1KTtcblxuICAgIGlmIChzaW0uc2NlbmFyaW8uZGVicmlzRW5hYmxlZCkge1xuICAgICAgZ0JhY2subGluZVN0eWxlKDEuMywgMHhmZjlmNDMsIDAuNDUpO1xuICAgICAgZ0JhY2suc3Ryb2tlQ2lyY2xlKHNpbS5naWFudC54LCBzaW0uZ2lhbnQueSwgc2ltLmdpYW50LnJvY2hlUmFkaXVzKTtcbiAgICAgIC8vIFNoaW1tZXJpbmcgcmluZyBnbG93IGlmIGZyYWdtZW50cyBoYXZlIGJlZW4gc2hlcGhlcmRlZFxuICAgICAgaWYgKHNpbS5yaW5nc1NoZXBoZXJkZWQgPiAwKSB7XG4gICAgICAgIGdCYWNrLmxpbmVTdHlsZSgxMCwgMHg3ZGQzZmMsIE1hdGgubWluKDAuMjgsIHNpbS5yaW5nc1NoZXBoZXJkZWQgKiAwLjAyNSkpO1xuICAgICAgICBnQmFjay5zdHJva2VDaXJjbGUoc2ltLmdpYW50LngsIHNpbS5naWFudC55LCA0MSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5oaWxsTGFiZWwuc2V0UG9zaXRpb24oc2ltLmdpYW50LngsIHNpbS5naWFudC55IC0gaHIgLSA2KTtcbiAgICB0aGlzLmhpbGxMYWJlbC5zZXRUZXh0KGBISUxMIFNQSEVSRSAoJHtNYXRoLnJvdW5kKGhyKX11KWApO1xuXG4gICAgLy8gNS4gTmVpZ2hib3IgcGxhbmV0IEdyYXZpdHkgQXNzaXN0IHNsaW5nc2hvdCB6b25lXG4gICAgaWYgKHNpbS5uZWlnaGJvci5lbmFibGVkKSB7XG4gICAgICBnQmFjay5saW5lU3R5bGUoMSwgMHgzOGJkZjgsIDAuMjIpO1xuICAgICAgZ0JhY2suc3Ryb2tlQ2lyY2xlKDAsIDAsIHNpbS5uZWlnaGJvci5vcmJpdFJhZGl1cyk7XG4gICAgICBnQmFjay5maWxsU3R5bGUoMHgzOGJkZjgsIDAuMDYpO1xuICAgICAgZ0JhY2suZmlsbENpcmNsZShzaW0ubmVpZ2hib3IueCwgc2ltLm5laWdoYm9yLnksIHNpbS5uZWlnaGJvci5hc3Npc3RSYWRpdXMpO1xuICAgICAgZ0JhY2subGluZVN0eWxlKDEuNSwgMHgzOGJkZjgsIDAuNTIpO1xuICAgICAgZ0JhY2suc3Ryb2tlQ2lyY2xlKHNpbS5uZWlnaGJvci54LCBzaW0ubmVpZ2hib3IueSwgc2ltLm5laWdoYm9yLmFzc2lzdFJhZGl1cyk7XG4gICAgfVxuXG4gICAgLy8gNi4gTW9vbiB0cmFpbHMsIHRyYWplY3RvcnkgcHJlZGljdGlvbiBhcmNzLCBzZWxlY3Rpb24gcmluZ3MsIGFuZCB2ZWxvY2l0eSB2ZWN0b3JzXG4gICAgZm9yIChjb25zdCBtb29uIG9mIHNpbS5tb29ucykge1xuICAgICAgaWYgKG1vb24uc3RhdHVzID09PSAnbG9zdCcpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IG1vb24uaWQgPT09IHNpbS5zZWxlY3RlZE1vb25JZDtcblxuICAgICAgLy8gSGlzdG9yaWNhbCBicmVhZGNydW1iIHRyYWlsXG4gICAgICBpZiAobW9vbi50cmFpbC5sZW5ndGggPiAxKSB7XG4gICAgICAgIGNvbnN0IHRyYWlsQ29sb3IgPSBtb29uLnN0YXR1cyA9PT0gJ3Bsb29uZXQnID8gMHgzNGY1YTggOiAweDM4ZDlmZjtcbiAgICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPCBtb29uLnRyYWlsLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgY29uc3QgYWxwaGEgPSAoaSAvIG1vb24udHJhaWwubGVuZ3RoKSAqIChpc1NlbGVjdGVkID8gMC41NSA6IDAuMjgpO1xuICAgICAgICAgIGdCYWNrLmxpbmVTdHlsZShpc1NlbGVjdGVkID8gMiA6IDEuMywgdHJhaWxDb2xvciwgYWxwaGEpO1xuICAgICAgICAgIGdCYWNrLmxpbmVCZXR3ZWVuKG1vb24udHJhaWxbaSAtIDFdLngsIG1vb24udHJhaWxbaSAtIDFdLnksIG1vb24udHJhaWxbaV0ueCwgbW9vbi50cmFpbFtpXS55KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBGb3J3YXJkIG9yYml0YWwgdHJhamVjdG9yeSBwcmVkaWN0aW9uIGFyYyAoaGlkZGVuL2ZsaWNrZXJpbmcgd2hlbiBzb2xhciBmbGFyZSBrbm9ja3Mgc2Vuc29ycyBvZmZsaW5lISlcbiAgICAgIGNvbnN0IHNlbnNvcnNPayA9ICFzaW0uZmxhcmUuc2Vuc29yc09mZmxpbmU7XG4gICAgICBpZiAoc2Vuc29yc09rICYmIChpc1NlbGVjdGVkIHx8IG1vb24uc3RhdHVzID09PSAncGxvb25ldCcpKSB7XG4gICAgICAgIGNvbnN0IHB0cyA9IHNpbS5wcmVkaWN0VHJhamVjdG9yeShtb29uLCB1bmRlZmluZWQsIDExMCwgMC4wOSk7XG4gICAgICAgIGNvbnN0IGFyY0NvbG9yID0gbW9vbi5zdGF0dXMgPT09ICdwbG9vbmV0JyA/IDB4MzRmNWE4IDogMHg3ZGQzZmM7XG4gICAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKGkgJSAyID09PSAxKSBjb250aW51ZTtcbiAgICAgICAgICBjb25zdCBhbHBoYSA9ICgxIC0gaSAvIHB0cy5sZW5ndGgpICogMC43MjtcbiAgICAgICAgICBnQmFjay5saW5lU3R5bGUoMS42LCBhcmNDb2xvciwgYWxwaGEpO1xuICAgICAgICAgIGdCYWNrLmxpbmVCZXR3ZWVuKHB0c1tpIC0gMV0ueCwgcHRzW2kgLSAxXS55LCBwdHNbaV0ueCwgcHRzW2ldLnkpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gTGl2ZSBwcmV2aWV3IGFyYyB3aGVuIGRyYWdnaW5nIGEgY3VzdG9tIGJ1cm4gdmVjdG9yIVxuICAgICAgICBpZiAoaXNTZWxlY3RlZCAmJiB0aGlzLnByZXZpZXdEdikge1xuICAgICAgICAgIGNvbnN0IHByZXZQdHMgPSBzaW0ucHJlZGljdFRyYWplY3RvcnkobW9vbiwgdGhpcy5wcmV2aWV3RHYsIDEyMCwgMC4wOSk7XG4gICAgICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwcmV2UHRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBjb25zdCBhbHBoYSA9ICgxIC0gaSAvIHByZXZQdHMubGVuZ3RoKSAqIDAuOTI7XG4gICAgICAgICAgICBnQmFjay5saW5lU3R5bGUoMi4yLCAweGZmYjg0ZCwgYWxwaGEpO1xuICAgICAgICAgICAgZ0JhY2subGluZUJldHdlZW4ocHJldlB0c1tpIC0gMV0ueCwgcHJldlB0c1tpIC0gMV0ueSwgcHJldlB0c1tpXS54LCBwcmV2UHRzW2ldLnkpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICghc2Vuc29yc09rICYmIGlzU2VsZWN0ZWQpIHtcbiAgICAgICAgLy8gU3RhdGljIGZsaWNrZXIgcmluZyBhcm91bmQgbW9vbiB3aGVuIHNlbnNvcnMgYXJlIG9mZmxpbmVcbiAgICAgICAgZ0Zyb250LmxpbmVTdHlsZSgxLjUsIDB4ZmZiODRkLCAwLjM1ICsgTWF0aC5yYW5kb20oKSAqIDAuNCk7XG4gICAgICAgIGdGcm9udC5zdHJva2VDaXJjbGUobW9vbi54LCBtb29uLnksIDIwICsgTWF0aC5yYW5kb20oKSAqIDQpO1xuICAgICAgfVxuXG4gICAgICAvLyBTZWxlY3Rpb24gcmV0aWNsZSAmIFBsb29uZXQgTG9jayBQcm9ncmVzcyBBcmNcbiAgICAgIGlmIChpc1NlbGVjdGVkKSB7XG4gICAgICAgIGdGcm9udC5saW5lU3R5bGUoMS44LCAweDM4ZDlmZiwgMC44NSk7XG4gICAgICAgIGdGcm9udC5zdHJva2VDaXJjbGUobW9vbi54LCBtb29uLnksIDE3KTtcblxuICAgICAgICAvLyBWZWxvY2l0eSB2ZWN0b3IgYXJyb3dcbiAgICAgICAgY29uc3Qgdk1hZyA9IE1hdGguaHlwb3QobW9vbi52eCwgbW9vbi52eSkgfHwgMTtcbiAgICAgICAgY29uc3QgdkxlbiA9IE1hdGgubWluKDM0LCB2TWFnICogMC40Mik7XG4gICAgICAgIGNvbnN0IHZ4RW5kID0gbW9vbi54ICsgKG1vb24udnggLyB2TWFnKSAqIHZMZW47XG4gICAgICAgIGNvbnN0IHZ5RW5kID0gbW9vbi55ICsgKG1vb24udnkgLyB2TWFnKSAqIHZMZW47XG4gICAgICAgIGdGcm9udC5saW5lU3R5bGUoMS42LCAweDY3ZThmOSwgMC44NSk7XG4gICAgICAgIGdGcm9udC5saW5lQmV0d2Vlbihtb29uLngsIG1vb24ueSwgdnhFbmQsIHZ5RW5kKTtcbiAgICAgIH1cblxuICAgICAgaWYgKG1vb24uc3RhdHVzID09PSAnc3RhYmlsaXppbmcnIHx8IG1vb24uc3RhdHVzID09PSAncGxvb25ldCcpIHtcbiAgICAgICAgY29uc3QgcGN0ID0gTWF0aC5taW4oMSwgbW9vbi5sb2NrVGltZXIgLyBNYXRoLm1heChtb29uLmxvY2tSZXF1aXJlZCwgMC4xKSk7XG4gICAgICAgIGdGcm9udC5saW5lU3R5bGUoMywgMHgzNGY1YTgsIDAuOTUpO1xuICAgICAgICBnRnJvbnQuYmVnaW5QYXRoKCk7XG4gICAgICAgIGdGcm9udC5hcmMobW9vbi54LCBtb29uLnksIDIyLCAtTWF0aC5QSSAvIDIsIC1NYXRoLlBJIC8gMiArIE1hdGguUEkgKiAyICogcGN0LCBmYWxzZSk7XG4gICAgICAgIGdGcm9udC5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNy4gRHJhZy10by1haW0gYnVybiB2ZWN0b3IgYXJyb3cgJiBcdTAzOTR2IHJlYWRvdXRcbiAgICBjb25zdCBzZWwgPSBzaW0uZ2V0U2VsZWN0ZWRNb29uKCk7XG4gICAgaWYgKHRoaXMuaXNEcmFnZ2luZ0J1cm4gJiYgdGhpcy5wcmV2aWV3RHYgJiYgc2VsICYmIHNlbC5zdGF0dXMgIT09ICdsb3N0Jykge1xuICAgICAgY29uc3QgZW5kWCA9IHNlbC54ICsgdGhpcy5wcmV2aWV3RHYueCAqIDMuMTtcbiAgICAgIGNvbnN0IGVuZFkgPSBzZWwueSArIHRoaXMucHJldmlld0R2LnkgKiAzLjE7XG4gICAgICBnRnJvbnQubGluZVN0eWxlKDMsIDB4ZmZiODRkLCAwLjk1KTtcbiAgICAgIGdGcm9udC5saW5lQmV0d2VlbihzZWwueCwgc2VsLnksIGVuZFgsIGVuZFkpO1xuICAgICAgZ0Zyb250LmZpbGxTdHlsZSgweGZmYjg0ZCwgMSk7XG4gICAgICBnRnJvbnQuZmlsbENpcmNsZShlbmRYLCBlbmRZLCA0LjUpO1xuXG4gICAgICBjb25zdCBkdk1hZyA9IE1hdGguaHlwb3QodGhpcy5wcmV2aWV3RHYueCwgdGhpcy5wcmV2aWV3RHYueSk7XG4gICAgICBjb25zdCBjb3N0ID0gTWF0aC5yb3VuZChkdk1hZyAqIDAuNDIpO1xuICAgICAgdGhpcy5idXJuUmVhZG91dC5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdGhpcy5idXJuUmVhZG91dC5zZXRQb3NpdGlvbihlbmRYLCBlbmRZIC0gMTApO1xuICAgICAgdGhpcy5idXJuUmVhZG91dC5zZXRUZXh0KGBcdTAzOTR2ICR7ZHZNYWcudG9GaXhlZCgwKX0gKC0ke2Nvc3R9IGZ1ZWwpYCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYnVyblJlYWRvdXQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgLy8gOC4gU29sYXIgRmxhcmUgd2FybmluZyBoYWxvICYgZXhwYW5kaW5nIGNvcm9uYWwgcHVsc2Ugd2F2ZVxuICAgIGlmIChzaW0uZmxhcmUud2FybmluZ1RpbWVyID4gMCkge1xuICAgICAgY29uc3Qgd2FybkFscGhhID0gMC4yNSArIE1hdGguYWJzKE1hdGguc2luKHNpbS5lbGFwc2VkICogMTIpKSAqIDAuNTU7XG4gICAgICBnRnJvbnQubGluZVN0eWxlKDQsIDB4ZmZiODRkLCB3YXJuQWxwaGEpO1xuICAgICAgZ0Zyb250LnN0cm9rZUNpcmNsZSgwLCAwLCBTVEFSX1JBRElVUyArIDE4KTtcbiAgICB9XG4gICAgaWYgKHNpbS5mbGFyZS53YXZlUmFkaXVzID4gMCkge1xuICAgICAgY29uc3Qgd2F2ZUFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHNpbS5mbGFyZS53YXZlUmFkaXVzIC8gc2ltLmZsYXJlLm1heFdhdmVSYWRpdXMpO1xuICAgICAgZ0Zyb250LmxpbmVTdHlsZSg4LCAweGZmYjg0ZCwgd2F2ZUFscGhhICogMC42NSk7XG4gICAgICBnRnJvbnQuc3Ryb2tlQ2lyY2xlKDAsIDAsIHNpbS5mbGFyZS53YXZlUmFkaXVzKTtcbiAgICAgIGdGcm9udC5saW5lU3R5bGUoMiwgMHhmZmYzYjAsIHdhdmVBbHBoYSAqIDAuOSk7XG4gICAgICBnRnJvbnQuc3Ryb2tlQ2lyY2xlKDAsIDAsIHNpbS5mbGFyZS53YXZlUmFkaXVzKTtcbiAgICB9XG5cbiAgICAvLyA5LiBUaHJ1c3RlciBleGhhdXN0IHBhcnRpY2xlc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLmV4aGF1c3RQYXJ0aWNsZXMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgcC5saWZlIC8gcC5tYXhMaWZlKTtcbiAgICAgIGdGcm9udC5maWxsU3R5bGUocC5jb2xvciwgYWxwaGEpO1xuICAgICAgZ0Zyb250LmZpbGxDaXJjbGUocC54LCBwLnksIHAuc2l6ZSAqIGFscGhhKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHtcbiAgRGVicmlzUGFydGljbGUsXG4gIEdpYW50UGxhbmV0U3RhdGUsXG4gIE1vb25TdGF0ZSxcbiAgTmVpZ2hib3JQbGFuZXRTdGF0ZSxcbiAgT3JiaXRhbEVsZW1lbnRzLFxuICBTY2VuYXJpb0NvbmZpZyxcbiAgU2NyZWVuU3RhdGUsXG4gIFNpbVNuYXBzaG90LFxuICBTb2xhckZsYXJlU3RhdGUsXG4gIFZlYzJcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgU1RBUl9SQURJVVMgPSAzNDtcbmV4cG9ydCBjb25zdCBTWVNURU1fRVNDQVBFX1JBRElVUyA9IDU2MDtcblxuZXhwb3J0IGludGVyZmFjZSBTaW1FdmVudHMge1xuICAnbW9vbi1lc2NhcGVkJzogKG1vb246IE1vb25TdGF0ZSkgPT4gdm9pZDtcbiAgJ21vb24tcGxvb25ldCc6IChtb29uOiBNb29uU3RhdGUpID0+IHZvaWQ7XG4gICdtb29uLWxvc3QnOiAobW9vbjogTW9vblN0YXRlLCByZWFzb246IHN0cmluZykgPT4gdm9pZDtcbiAgJ2dyYXZpdHktYXNzaXN0JzogKG1vb246IE1vb25TdGF0ZSwgcGxhbmV0TmFtZTogc3RyaW5nLCBib251c0Z1ZWw6IG51bWJlcikgPT4gdm9pZDtcbiAgJ3Jpbmctc2hlcGhlcmRlZCc6IChjb3VudDogbnVtYmVyLCBwb2ludHM6IG51bWJlcikgPT4gdm9pZDtcbiAgJ2ZsYXJlLXdhcm5pbmcnOiAoKSA9PiB2b2lkO1xuICAnZmxhcmUtcHVsc2UnOiAoKSA9PiB2b2lkO1xuICAnc2Vuc29ycy1yZXN0b3JlZCc6IChib251c1BvaW50czogbnVtYmVyKSA9PiB2b2lkO1xuICAnYnVybi1hcHBsaWVkJzogKG1vb246IE1vb25TdGF0ZSwgZHZNYWc6IG51bWJlcikgPT4gdm9pZDtcbiAgJ21pc3Npb24tdmljdG9yeSc6ICgpID0+IHZvaWQ7XG4gICdtaXNzaW9uLWdhbWVvdmVyJzogKHJlYXNvbjogc3RyaW5nKSA9PiB2b2lkO1xuICAnZGVicmlzLXNoZWQnOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgT3JiaXRhbFNpbXVsYXRpb24gZXh0ZW5kcyBFdmVudEVtaXR0ZXI8U2ltRXZlbnRzPiB7XG4gIHB1YmxpYyBzY2VuYXJpbzogU2NlbmFyaW9Db25maWc7XG4gIHB1YmxpYyBzY2VuYXJpb0luZGV4ID0gMDtcbiAgcHVibGljIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwdWJsaWMgZWxhcHNlZCA9IDA7XG4gIHB1YmxpYyBzY29yZSA9IDA7XG4gIHB1YmxpYyBmdWVsID0gMTAwO1xuICBwdWJsaWMgbWF4RnVlbCA9IDEwMDtcbiAgcHVibGljIHRpbWVXYXJwID0gMTtcbiAgcHVibGljIHBhdXNlZCA9IGZhbHNlO1xuICBwdWJsaWMgc2VsZWN0ZWRNb29uSWQgPSAnJztcblxuICBwdWJsaWMgZ2lhbnQhOiBHaWFudFBsYW5ldFN0YXRlO1xuICBwdWJsaWMgbmVpZ2hib3IhOiBOZWlnaGJvclBsYW5ldFN0YXRlO1xuICBwdWJsaWMgbW9vbnM6IE1vb25TdGF0ZVtdID0gW107XG4gIHB1YmxpYyBkZWJyaXM6IERlYnJpc1BhcnRpY2xlW10gPSBbXTtcbiAgcHVibGljIGZsYXJlITogU29sYXJGbGFyZVN0YXRlO1xuXG4gIHB1YmxpYyByaW5nc1NoZXBoZXJkZWQgPSAwO1xuICBwdWJsaWMgZmx5YnlzQ29tcGxldGVkID0gMDtcbiAgcHVibGljIHB1enpsZXNTb2x2ZWQgPSAwO1xuICBwdWJsaWMgYnVybnNQZXJmb3JtZWQgPSAwO1xuICBwdWJsaWMgZW5kUmVhc29uID0gJyc7XG5cbiAgcHJpdmF0ZSBuZXh0RGVicmlzSWQgPSAxO1xuICBwcml2YXRlIHRyYWlsVGljayA9IDA7XG5cbiAgY29uc3RydWN0b3Ioc2NlbmFyaW86IFNjZW5hcmlvQ29uZmlnLCBpbmRleDogbnVtYmVyKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLnNjZW5hcmlvID0gc2NlbmFyaW87XG4gICAgdGhpcy5zY2VuYXJpb0luZGV4ID0gaW5kZXg7XG4gICAgdGhpcy5yZXNldChzY2VuYXJpbywgaW5kZXgsICd0aXRsZScpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0KHNjZW5hcmlvOiBTY2VuYXJpb0NvbmZpZywgaW5kZXg6IG51bWJlciwgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICdwbGF5aW5nJyk6IHZvaWQge1xuICAgIHRoaXMuc2NlbmFyaW8gPSBzY2VuYXJpbztcbiAgICB0aGlzLnNjZW5hcmlvSW5kZXggPSBpbmRleDtcbiAgICB0aGlzLnNjcmVlbiA9IHNjcmVlbjtcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuZnVlbCA9IHNjZW5hcmlvLmZ1ZWxCdWRnZXQ7XG4gICAgdGhpcy5tYXhGdWVsID0gc2NlbmFyaW8uZnVlbEJ1ZGdldDtcbiAgICB0aGlzLnRpbWVXYXJwID0gMTtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMucmluZ3NTaGVwaGVyZGVkID0gMDtcbiAgICB0aGlzLmZseWJ5c0NvbXBsZXRlZCA9IDA7XG4gICAgdGhpcy5wdXp6bGVzU29sdmVkID0gMDtcbiAgICB0aGlzLmJ1cm5zUGVyZm9ybWVkID0gMDtcbiAgICB0aGlzLmVuZFJlYXNvbiA9ICcnO1xuICAgIHRoaXMubmV4dERlYnJpc0lkID0gMTtcbiAgICB0aGlzLnRyYWlsVGljayA9IDA7XG5cbiAgICAvLyBJbml0aWFsaXplIG1pZ3JhdGluZyBIb3QgSnVwaXRlclxuICAgIGNvbnN0IHIwID0gc2NlbmFyaW8uZ2lhbnRTdGFydFJhZGl1cztcbiAgICBjb25zdCBhbmcwID0gc2NlbmFyaW8uZ2lhbnRTdGFydEFuZ2xlO1xuICAgIGNvbnN0IHZDaXJjdWxhciA9IE1hdGguc3FydChzY2VuYXJpby5zdGFyTWFzcyAvIHIwKTtcbiAgICBjb25zdCBoaWxsMCA9IHRoaXMuY29tcHV0ZUhpbGxSYWRpdXMocjAsIHNjZW5hcmlvLmdpYW50TWFzcywgc2NlbmFyaW8uc3Rhck1hc3MpO1xuICAgIHRoaXMuZ2lhbnQgPSB7XG4gICAgICB4OiBNYXRoLmNvcyhhbmcwKSAqIHIwLFxuICAgICAgeTogTWF0aC5zaW4oYW5nMCkgKiByMCxcbiAgICAgIHZ4OiAtTWF0aC5zaW4oYW5nMCkgKiB2Q2lyY3VsYXIsXG4gICAgICB2eTogTWF0aC5jb3MoYW5nMCkgKiB2Q2lyY3VsYXIsXG4gICAgICBtYXNzOiBzY2VuYXJpby5naWFudE1hc3MsXG4gICAgICBvcmJpdFJhZGl1czogcjAsXG4gICAgICBtaW5PcmJpdFJhZGl1czogc2NlbmFyaW8uZ2lhbnRNaW5SYWRpdXMsXG4gICAgICBtaWdyYXRpb25SYXRlOiBzY2VuYXJpby5naWFudE1pZ3JhdGlvblJhdGUsXG4gICAgICBhbmdsZTogYW5nMCxcbiAgICAgIGFuZ3VsYXJTcGVlZDogdkNpcmN1bGFyIC8gcjAsXG4gICAgICBoaWxsUmFkaXVzOiBoaWxsMCxcbiAgICAgIHJvY2hlUmFkaXVzOiAzNCxcbiAgICAgIHZpc3VhbFJhZGl1czogMjJcbiAgICB9O1xuXG4gICAgLy8gSW5pdGlhbGl6ZSBvcHRpb25hbCBuZWlnaGJvciBwbGFuZXQgZm9yIGdyYXZpdHkgYXNzaXN0c1xuICAgIGlmIChzY2VuYXJpby5uZWlnaGJvcikge1xuICAgICAgY29uc3QgbnIgPSBzY2VuYXJpby5uZWlnaGJvci5vcmJpdFJhZGl1cztcbiAgICAgIGNvbnN0IG5hID0gc2NlbmFyaW8ubmVpZ2hib3Iuc3RhcnRBbmdsZTtcbiAgICAgIGNvbnN0IG52ID0gTWF0aC5zcXJ0KHNjZW5hcmlvLnN0YXJNYXNzIC8gbnIpO1xuICAgICAgdGhpcy5uZWlnaGJvciA9IHtcbiAgICAgICAgZW5hYmxlZDogdHJ1ZSxcbiAgICAgICAgbmFtZTogc2NlbmFyaW8ubmVpZ2hib3IubmFtZSxcbiAgICAgICAgeDogTWF0aC5jb3MobmEpICogbnIsXG4gICAgICAgIHk6IE1hdGguc2luKG5hKSAqIG5yLFxuICAgICAgICBtYXNzOiBzY2VuYXJpby5uZWlnaGJvci5tYXNzLFxuICAgICAgICBvcmJpdFJhZGl1czogbnIsXG4gICAgICAgIGFuZ2xlOiBuYSxcbiAgICAgICAgYW5ndWxhclNwZWVkOiBudiAvIG5yLFxuICAgICAgICBhc3Npc3RSYWRpdXM6IHNjZW5hcmlvLm5laWdoYm9yLmFzc2lzdFJhZGl1cyxcbiAgICAgICAgdmlzdWFsUmFkaXVzOiAxN1xuICAgICAgfTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5uZWlnaGJvciA9IHtcbiAgICAgICAgZW5hYmxlZDogZmFsc2UsXG4gICAgICAgIG5hbWU6ICcnLFxuICAgICAgICB4OiA5OTk5LFxuICAgICAgICB5OiA5OTk5LFxuICAgICAgICBtYXNzOiAwLFxuICAgICAgICBvcmJpdFJhZGl1czogOTk5OSxcbiAgICAgICAgYW5nbGU6IDAsXG4gICAgICAgIGFuZ3VsYXJTcGVlZDogMCxcbiAgICAgICAgYXNzaXN0UmFkaXVzOiAwLFxuICAgICAgICB2aXN1YWxSYWRpdXM6IDBcbiAgICAgIH07XG4gICAgfVxuXG4gICAgLy8gSW5pdGlhbGl6ZSBtb29ucyBvcmJpdGluZyB0aGUgbWlncmF0aW5nIEhvdCBKdXBpdGVyXG4gICAgdGhpcy5tb29ucyA9IHNjZW5hcmlvLm1vb25zLm1hcCgobSkgPT4ge1xuICAgICAgY29uc3QgbG9jYWxBbmdsZSA9IG0uYW5nbGVPZmZzZXQ7XG4gICAgICBjb25zdCBtciA9IG0ub3JiaXRBcm91bmRHaWFudDtcbiAgICAgIGNvbnN0IHZMb2NhbCA9IE1hdGguc3FydChzY2VuYXJpby5naWFudE1hc3MgLyBtcikgKiAwLjk2O1xuICAgICAgY29uc3QgbXggPSB0aGlzLmdpYW50LnggKyBNYXRoLmNvcyhsb2NhbEFuZ2xlKSAqIG1yO1xuICAgICAgY29uc3QgbXkgPSB0aGlzLmdpYW50LnkgKyBNYXRoLnNpbihsb2NhbEFuZ2xlKSAqIG1yO1xuICAgICAgY29uc3QgbXZ4ID0gdGhpcy5naWFudC52eCAtIE1hdGguc2luKGxvY2FsQW5nbGUpICogdkxvY2FsO1xuICAgICAgY29uc3QgbXZ5ID0gdGhpcy5naWFudC52eSArIE1hdGguY29zKGxvY2FsQW5nbGUpICogdkxvY2FsO1xuXG4gICAgICBjb25zdCBtb29uOiBNb29uU3RhdGUgPSB7XG4gICAgICAgIGlkOiBtLmlkLFxuICAgICAgICBuYW1lOiBtLm5hbWUsXG4gICAgICAgIHRleHR1cmVLZXk6IG0udGV4dHVyZUtleSxcbiAgICAgICAgeDogbXgsXG4gICAgICAgIHk6IG15LFxuICAgICAgICB2eDogbXZ4LFxuICAgICAgICB2eTogbXZ5LFxuICAgICAgICByYWRpdXM6IDEwLFxuICAgICAgICBzdGF0dXM6ICdib3VuZCcsXG4gICAgICAgIGxvY2tUaW1lcjogMCxcbiAgICAgICAgbG9ja1JlcXVpcmVkOiBtLmxvY2tSZXF1aXJlZCxcbiAgICAgICAgdHJhaWw6IFt7IHg6IG14LCB5OiBteSB9XSxcbiAgICAgICAgZWxlbWVudHM6IHRoaXMuY29tcHV0ZU9yYml0YWxFbGVtZW50cyhteCwgbXksIG12eCwgbXZ5KSxcbiAgICAgICAgZXNjYXBlZE9uY2U6IGZhbHNlLFxuICAgICAgICBmbHlieUJvb3N0ZWQ6IGZhbHNlLFxuICAgICAgICBkZWJyaXNTaGVkQ29vbGRvd246IDIuNVxuICAgICAgfTtcbiAgICAgIHJldHVybiBtb29uO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zZWxlY3RlZE1vb25JZCA9IHRoaXMubW9vbnNbMF0/LmlkID8/ICcnO1xuXG4gICAgLy8gSW5pdGlhbGl6ZSBkZWJyaXMgZnJhZ21lbnRzIGlmIGVuYWJsZWRcbiAgICB0aGlzLmRlYnJpcyA9IFtdO1xuICAgIGlmIChzY2VuYXJpby5kZWJyaXNFbmFibGVkICYmIHNjZW5hcmlvLmluaXRpYWxEZWJyaXNDb3VudCA+IDApIHtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc2NlbmFyaW8uaW5pdGlhbERlYnJpc0NvdW50OyBpKyspIHtcbiAgICAgICAgY29uc3QgYW5nID0gKGkgLyBzY2VuYXJpby5pbml0aWFsRGVicmlzQ291bnQpICogTWF0aC5QSSAqIDIgKyAwLjI1O1xuICAgICAgICBjb25zdCBkaXN0ID0gdGhpcy5naWFudC5yb2NoZVJhZGl1cyArIDE0ICsgKGkgJSA0KSAqIDk7XG4gICAgICAgIGNvbnN0IHZMb2MgPSBNYXRoLnNxcnQodGhpcy5naWFudC5tYXNzIC8gZGlzdCkgKiAoMC45MiArIChpICUgMykgKiAwLjA2KTtcbiAgICAgICAgdGhpcy5kZWJyaXMucHVzaCh7XG4gICAgICAgICAgaWQ6IHRoaXMubmV4dERlYnJpc0lkKyssXG4gICAgICAgICAgeDogdGhpcy5naWFudC54ICsgTWF0aC5jb3MoYW5nKSAqIGRpc3QsXG4gICAgICAgICAgeTogdGhpcy5naWFudC55ICsgTWF0aC5zaW4oYW5nKSAqIGRpc3QsXG4gICAgICAgICAgdng6IHRoaXMuZ2lhbnQudnggLSBNYXRoLnNpbihhbmcpICogdkxvYyxcbiAgICAgICAgICB2eTogdGhpcy5naWFudC52eSArIE1hdGguY29zKGFuZykgKiB2TG9jLFxuICAgICAgICAgIHNoZXBoZXJkZWQ6IGZhbHNlLFxuICAgICAgICAgIHJpbmdPcmJpdFJhZGl1czogMzQgKyAoaSAlIDUpICogNC41LFxuICAgICAgICAgIHJpbmdBbmdsZTogYW5nLFxuICAgICAgICAgIHJpbmdIb3N0OiAnZ2lhbnQnLFxuICAgICAgICAgIHNpemU6IDQgKyAoaSAlIDMpICogMS40LFxuICAgICAgICAgIHJvdGF0aW9uOiBhbmdcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gSW5pdGlhbGl6ZSBzb2xhciBmbGFyZSBzeXN0ZW1cbiAgICB0aGlzLmZsYXJlID0ge1xuICAgICAgZW5hYmxlZDogc2NlbmFyaW8uc29sYXJGbGFyZUludGVydmFsID4gMCxcbiAgICAgIG5leHRGbGFyZUluOiBzY2VuYXJpby5zb2xhckZsYXJlSW50ZXJ2YWwgPiAwID8gTWF0aC5tYXgoOSwgc2NlbmFyaW8uc29sYXJGbGFyZUludGVydmFsICogMC42NSkgOiA5OTk5LFxuICAgICAgaW50ZXJ2YWw6IHNjZW5hcmlvLnNvbGFyRmxhcmVJbnRlcnZhbCxcbiAgICAgIHdhcm5pbmdUaW1lcjogMCxcbiAgICAgIHdhdmVSYWRpdXM6IDAsXG4gICAgICBtYXhXYXZlUmFkaXVzOiA1MjAsXG4gICAgICBzZW5zb3JzT2ZmbGluZTogZmFsc2UsXG4gICAgICBvZmZsaW5lVGltZXI6IDBcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGNvbXB1dGVIaWxsUmFkaXVzKHBsYW5ldE9yYml0UmFkaXVzOiBudW1iZXIsIHBsYW5ldE1hc3M6IG51bWJlciwgc3Rhck1hc3M6IG51bWJlcik6IG51bWJlciB7XG4gICAgLy8gU2NhbGVkIHNsaWdodGx5IGZvciBjcmlzcCB2aXN1YWwgY2xhcml0eSBvbiAyRCBzY3JlZW4gd2hpbGUgc3RheWluZyB0cnVlIHRvIFJfSCBcdTIyMUQgYSAqIChtIC8gM00pXigxLzMpXG4gICAgcmV0dXJuIHBsYW5ldE9yYml0UmFkaXVzICogTWF0aC5jYnJ0KHBsYW5ldE1hc3MgLyAoMyAqIHN0YXJNYXNzKSkgKiAxLjI4O1xuICB9XG5cbiAgcHVibGljIGdldFNlbGVjdGVkTW9vbigpOiBNb29uU3RhdGUgfCB1bmRlZmluZWQge1xuICAgIHJldHVybiB0aGlzLm1vb25zLmZpbmQoKG0pID0+IG0uaWQgPT09IHRoaXMuc2VsZWN0ZWRNb29uSWQpID8/IHRoaXMubW9vbnNbMF07XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0TmV4dE1vb24oKTogTW9vblN0YXRlIHwgdW5kZWZpbmVkIHtcbiAgICBpZiAodGhpcy5tb29ucy5sZW5ndGggPD0gMSkgcmV0dXJuIHRoaXMuZ2V0U2VsZWN0ZWRNb29uKCk7XG4gICAgY29uc3QgaWR4ID0gdGhpcy5tb29ucy5maW5kSW5kZXgoKG0pID0+IG0uaWQgPT09IHRoaXMuc2VsZWN0ZWRNb29uSWQpO1xuICAgIGNvbnN0IG5leHQgPSB0aGlzLm1vb25zWyhpZHggKyAxKSAlIHRoaXMubW9vbnMubGVuZ3RoXTtcbiAgICB0aGlzLnNlbGVjdGVkTW9vbklkID0gbmV4dC5pZDtcbiAgICByZXR1cm4gbmV4dDtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RNb29uQnlJZChpZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubW9vbnMuc29tZSgobSkgPT4gbS5pZCA9PT0gaWQpKSB7XG4gICAgICB0aGlzLnNlbGVjdGVkTW9vbklkID0gaWQ7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0ZXAocmF3RHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGVmZmVjdGl2ZVdhcnAgPSB0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyA/IDAuNjUgOiB0aGlzLnRpbWVXYXJwO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4ocmF3RHQsIDAuMDUpICogZWZmZWN0aXZlV2FycDtcbiAgICBpZiAoZHQgPD0gMCkgcmV0dXJuO1xuXG4gICAgY29uc3Qgc3ViU3RlcHMgPSA0O1xuICAgIGNvbnN0IGggPSBkdCAvIHN1YlN0ZXBzO1xuXG4gICAgZm9yIChsZXQgcyA9IDA7IHMgPCBzdWJTdGVwczsgcysrKSB7XG4gICAgICB0aGlzLnN1YlN0ZXAoaCk7XG4gICAgfVxuXG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuICAgIHRoaXMudHJhaWxUaWNrICs9IGR0O1xuXG4gICAgaWYgKHRoaXMudHJhaWxUaWNrID49IDAuMDkpIHtcbiAgICAgIHRoaXMudHJhaWxUaWNrID0gMDtcbiAgICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vb25zKSB7XG4gICAgICAgIGlmIChtLnN0YXR1cyA9PT0gJ2xvc3QnKSBjb250aW51ZTtcbiAgICAgICAgbS50cmFpbC5wdXNoKHsgeDogbS54LCB5OiBtLnkgfSk7XG4gICAgICAgIGlmIChtLnRyYWlsLmxlbmd0aCA+IDkwKSB7XG4gICAgICAgICAgbS50cmFpbC5zaGlmdCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMudXBkYXRlU29sYXJGbGFyZXMoZHQpO1xuICAgICAgdGhpcy5jaGVja01pc3Npb25FbmQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN1YlN0ZXAoaDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gMS4gQWR2YW5jZSBtaWdyYXRpbmcgSG90IEp1cGl0ZXIgaW53YXJkIGFsb25nIGl0cyBzcGlyYWxcbiAgICBpZiAodGhpcy5naWFudC5vcmJpdFJhZGl1cyA+IHRoaXMuZ2lhbnQubWluT3JiaXRSYWRpdXMpIHtcbiAgICAgIHRoaXMuZ2lhbnQub3JiaXRSYWRpdXMgPSBNYXRoLm1heChcbiAgICAgICAgdGhpcy5naWFudC5taW5PcmJpdFJhZGl1cyxcbiAgICAgICAgdGhpcy5naWFudC5vcmJpdFJhZGl1cyAtIHRoaXMuZ2lhbnQubWlncmF0aW9uUmF0ZSAqIGhcbiAgICAgICk7XG4gICAgfVxuICAgIGNvbnN0IHZHaWFudCA9IE1hdGguc3FydCh0aGlzLnNjZW5hcmlvLnN0YXJNYXNzIC8gdGhpcy5naWFudC5vcmJpdFJhZGl1cyk7XG4gICAgdGhpcy5naWFudC5hbmd1bGFyU3BlZWQgPSB2R2lhbnQgLyB0aGlzLmdpYW50Lm9yYml0UmFkaXVzO1xuICAgIHRoaXMuZ2lhbnQuYW5nbGUgKz0gdGhpcy5naWFudC5hbmd1bGFyU3BlZWQgKiBoO1xuICAgIHRoaXMuZ2lhbnQueCA9IE1hdGguY29zKHRoaXMuZ2lhbnQuYW5nbGUpICogdGhpcy5naWFudC5vcmJpdFJhZGl1cztcbiAgICB0aGlzLmdpYW50LnkgPSBNYXRoLnNpbih0aGlzLmdpYW50LmFuZ2xlKSAqIHRoaXMuZ2lhbnQub3JiaXRSYWRpdXM7XG4gICAgdGhpcy5naWFudC52eCA9IC1NYXRoLnNpbih0aGlzLmdpYW50LmFuZ2xlKSAqIHZHaWFudDtcbiAgICB0aGlzLmdpYW50LnZ5ID0gTWF0aC5jb3ModGhpcy5naWFudC5hbmdsZSkgKiB2R2lhbnQ7XG4gICAgdGhpcy5naWFudC5oaWxsUmFkaXVzID0gdGhpcy5jb21wdXRlSGlsbFJhZGl1cyhcbiAgICAgIHRoaXMuZ2lhbnQub3JiaXRSYWRpdXMsXG4gICAgICB0aGlzLmdpYW50Lm1hc3MsXG4gICAgICB0aGlzLnNjZW5hcmlvLnN0YXJNYXNzXG4gICAgKTtcblxuICAgIC8vIDIuIEFkdmFuY2UgbmVpZ2hib3IgcGxhbmV0IGlmIGVuYWJsZWRcbiAgICBpZiAodGhpcy5uZWlnaGJvci5lbmFibGVkKSB7XG4gICAgICB0aGlzLm5laWdoYm9yLmFuZ2xlICs9IHRoaXMubmVpZ2hib3IuYW5ndWxhclNwZWVkICogaDtcbiAgICAgIHRoaXMubmVpZ2hib3IueCA9IE1hdGguY29zKHRoaXMubmVpZ2hib3IuYW5nbGUpICogdGhpcy5uZWlnaGJvci5vcmJpdFJhZGl1cztcbiAgICAgIHRoaXMubmVpZ2hib3IueSA9IE1hdGguc2luKHRoaXMubmVpZ2hib3IuYW5nbGUpICogdGhpcy5uZWlnaGJvci5vcmJpdFJhZGl1cztcbiAgICB9XG5cbiAgICAvLyAzLiBWZWxvY2l0eS1WZXJsZXQgaW50ZWdyYXRpb24gZm9yIGVhY2ggbW9vblxuICAgIGZvciAoY29uc3QgbW9vbiBvZiB0aGlzLm1vb25zKSB7XG4gICAgICBpZiAobW9vbi5zdGF0dXMgPT09ICdsb3N0JykgY29udGludWU7XG5cbiAgICAgIGlmIChtb29uLnN0YXR1cyA9PT0gJ3Bsb29uZXQnKSB7XG4gICAgICAgIC8vIExvY2tlZCBQbG9vbmV0cyBmb2xsb3cgcHVyZSBzdGVsbGFyIHR3by1ib2R5IG9yYml0IHNtb290aGx5IHdpdGhvdXQgZ2V0dGluZyBkZXN0YWJpbGl6ZWQgYWdhaW5cbiAgICAgICAgY29uc3QgYTEgPSB0aGlzLmNvbXB1dGVBY2NlbGVyYXRpb24obW9vbi54LCBtb29uLnksIHRydWUpO1xuICAgICAgICBjb25zdCBueCA9IG1vb24ueCArIG1vb24udnggKiBoICsgMC41ICogYTEueCAqIGggKiBoO1xuICAgICAgICBjb25zdCBueSA9IG1vb24ueSArIG1vb24udnkgKiBoICsgMC41ICogYTEueSAqIGggKiBoO1xuICAgICAgICBjb25zdCBhMiA9IHRoaXMuY29tcHV0ZUFjY2VsZXJhdGlvbihueCwgbnksIHRydWUpO1xuICAgICAgICBtb29uLnggPSBueDtcbiAgICAgICAgbW9vbi55ID0gbnk7XG4gICAgICAgIG1vb24udnggKz0gMC41ICogKGExLnggKyBhMi54KSAqIGg7XG4gICAgICAgIG1vb24udnkgKz0gMC41ICogKGExLnkgKyBhMi55KSAqIGg7XG4gICAgICAgIG1vb24uZWxlbWVudHMgPSB0aGlzLmNvbXB1dGVPcmJpdGFsRWxlbWVudHMobW9vbi54LCBtb29uLnksIG1vb24udngsIG1vb24udnkpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgYTEgPSB0aGlzLmNvbXB1dGVBY2NlbGVyYXRpb24obW9vbi54LCBtb29uLnksIGZhbHNlKTtcbiAgICAgIGNvbnN0IG54ID0gbW9vbi54ICsgbW9vbi52eCAqIGggKyAwLjUgKiBhMS54ICogaCAqIGg7XG4gICAgICBjb25zdCBueSA9IG1vb24ueSArIG1vb24udnkgKiBoICsgMC41ICogYTEueSAqIGggKiBoO1xuICAgICAgY29uc3QgYTIgPSB0aGlzLmNvbXB1dGVBY2NlbGVyYXRpb24obngsIG55LCBmYWxzZSk7XG5cbiAgICAgIG1vb24ueCA9IG54O1xuICAgICAgbW9vbi55ID0gbnk7XG4gICAgICBtb29uLnZ4ICs9IDAuNSAqIChhMS54ICsgYTIueCkgKiBoO1xuICAgICAgbW9vbi52eSArPSAwLjUgKiAoYTEueSArIGEyLnkpICogaDtcbiAgICAgIG1vb24uZWxlbWVudHMgPSB0aGlzLmNvbXB1dGVPcmJpdGFsRWxlbWVudHMobW9vbi54LCBtb29uLnksIG1vb24udngsIG1vb24udnkpO1xuXG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgY29udGludWU7XG5cbiAgICAgIC8vIENoZWNrIEhpbGwgU3BoZXJlIGVzY2FwZVxuICAgICAgaWYgKG1vb24uZWxlbWVudHMuaGlsbFJhdGlvID4gMS4wNSkge1xuICAgICAgICBpZiAoIW1vb24uZXNjYXBlZE9uY2UpIHtcbiAgICAgICAgICBtb29uLmVzY2FwZWRPbmNlID0gdHJ1ZTtcbiAgICAgICAgICBtb29uLnN0YXR1cyA9ICdlc2NhcGluZyc7XG4gICAgICAgICAgdGhpcy5zY29yZSArPSAxNTA7XG4gICAgICAgICAgdGhpcy5lbWl0KCdtb29uLWVzY2FwZWQnLCBtb29uKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICghbW9vbi5lc2NhcGVkT25jZSkge1xuICAgICAgICBtb29uLnN0YXR1cyA9ICdib3VuZCc7XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIEdyYXZpdHkgQXNzaXN0IGZseWJ5IG5lYXIgbmVpZ2hib3IgcGxhbmV0XG4gICAgICBpZiAodGhpcy5uZWlnaGJvci5lbmFibGVkICYmIG1vb24uZXNjYXBlZE9uY2UgJiYgIW1vb24uZmx5YnlCb29zdGVkKSB7XG4gICAgICAgIGNvbnN0IGR4ID0gbW9vbi54IC0gdGhpcy5uZWlnaGJvci54O1xuICAgICAgICBjb25zdCBkeSA9IG1vb24ueSAtIHRoaXMubmVpZ2hib3IueTtcbiAgICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgICAgaWYgKGQgPCB0aGlzLm5laWdoYm9yLmFzc2lzdFJhZGl1cyAmJiBkID4gdGhpcy5uZWlnaGJvci52aXN1YWxSYWRpdXMgKyBtb29uLnJhZGl1cykge1xuICAgICAgICAgIG1vb24uZmx5YnlCb29zdGVkID0gdHJ1ZTtcbiAgICAgICAgICBjb25zdCBib251c0Z1ZWwgPSAxODtcbiAgICAgICAgICB0aGlzLmZ1ZWwgPSBNYXRoLm1pbih0aGlzLm1heEZ1ZWwsIHRoaXMuZnVlbCArIGJvbnVzRnVlbCk7XG4gICAgICAgICAgdGhpcy5mbHlieXNDb21wbGV0ZWQgKz0gMTtcbiAgICAgICAgICB0aGlzLnNjb3JlICs9IDI1MDtcbiAgICAgICAgICB0aGlzLmVtaXQoJ2dyYXZpdHktYXNzaXN0JywgbW9vbiwgdGhpcy5uZWlnaGJvci5uYW1lLCBib251c0Z1ZWwpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFRpZGFsIGRlYnJpcyBzaGVkZGluZyB3aGVuIHBhc3NpbmcgY2xvc2UgdG8gSG90IEp1cGl0ZXIgUm9jaGUgWm9uZVxuICAgICAgaWYgKHRoaXMuc2NlbmFyaW8uZGVicmlzRW5hYmxlZCkge1xuICAgICAgICBtb29uLmRlYnJpc1NoZWRDb29sZG93biA9IE1hdGgubWF4KDAsIG1vb24uZGVicmlzU2hlZENvb2xkb3duIC0gaCk7XG4gICAgICAgIGlmIChcbiAgICAgICAgICBtb29uLmVsZW1lbnRzLmRpc3RhbmNlVG9HaWFudCA8IHRoaXMuZ2lhbnQucm9jaGVSYWRpdXMgKiAxLjY1ICYmXG4gICAgICAgICAgbW9vbi5kZWJyaXNTaGVkQ29vbGRvd24gPD0gMCAmJlxuICAgICAgICAgIHRoaXMuZGVicmlzLmxlbmd0aCA8IDI4XG4gICAgICAgICkge1xuICAgICAgICAgIG1vb24uZGVicmlzU2hlZENvb2xkb3duID0gMS40O1xuICAgICAgICAgIGNvbnN0IGppdHRlckEgPSBNYXRoLmF0YW4yKG1vb24ueSAtIHRoaXMuZ2lhbnQueSwgbW9vbi54IC0gdGhpcy5naWFudC54KSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNDtcbiAgICAgICAgICB0aGlzLmRlYnJpcy5wdXNoKHtcbiAgICAgICAgICAgIGlkOiB0aGlzLm5leHREZWJyaXNJZCsrLFxuICAgICAgICAgICAgeDogbW9vbi54ICsgTWF0aC5jb3Moaml0dGVyQSkgKiAxMCxcbiAgICAgICAgICAgIHk6IG1vb24ueSArIE1hdGguc2luKGppdHRlckEpICogMTAsXG4gICAgICAgICAgICB2eDogbW9vbi52eCAqIDAuOTQgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMixcbiAgICAgICAgICAgIHZ5OiBtb29uLnZ5ICogMC45NCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEyLFxuICAgICAgICAgICAgc2hlcGhlcmRlZDogZmFsc2UsXG4gICAgICAgICAgICByaW5nT3JiaXRSYWRpdXM6IDM0ICsgKHRoaXMuZGVicmlzLmxlbmd0aCAlIDYpICogNC41LFxuICAgICAgICAgICAgcmluZ0FuZ2xlOiBqaXR0ZXJBLFxuICAgICAgICAgICAgcmluZ0hvc3Q6ICdnaWFudCcsXG4gICAgICAgICAgICBzaXplOiA0ICsgKHRoaXMuZGVicmlzLmxlbmd0aCAlIDMpICogMS4yLFxuICAgICAgICAgICAgcm90YXRpb246IGppdHRlckFcbiAgICAgICAgICB9KTtcbiAgICAgICAgICB0aGlzLmVtaXQoJ2RlYnJpcy1zaGVkJyk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgY29sbGlzaW9ucyAmIHN5c3RlbSBlamVjdGlvblxuICAgICAgaWYgKG1vb24uZWxlbWVudHMuZGlzdGFuY2VUb1N0YXIgPCBTVEFSX1JBRElVUyArIG1vb24ucmFkaXVzICogMC42KSB7XG4gICAgICAgIG1vb24uc3RhdHVzID0gJ2xvc3QnO1xuICAgICAgICBtb29uLmxvc3RSZWFzb24gPSBgJHttb29uLm5hbWV9IHBsdW5nZWQgaW50byB0aGUgaG9zdCBzdGFyISBVc2UgK3YgUHJvZ3JhZGUgYnVybnMgdG8gcmFpc2UgeW91ciBvcmJpdCdzIGNsb3Nlc3QgcG9pbnQgKHBlcmlhcHNpcykuYDtcbiAgICAgICAgdGhpcy5lbWl0KCdtb29uLWxvc3QnLCBtb29uLCBtb29uLmxvc3RSZWFzb24pO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGlmIChtb29uLmVsZW1lbnRzLmRpc3RhbmNlVG9HaWFudCA8IHRoaXMuZ2lhbnQudmlzdWFsUmFkaXVzICsgbW9vbi5yYWRpdXMgKiAwLjYpIHtcbiAgICAgICAgbW9vbi5zdGF0dXMgPSAnbG9zdCc7XG4gICAgICAgIG1vb24ubG9zdFJlYXNvbiA9IGAke21vb24ubmFtZX0gY29sbGlkZWQgd2l0aCB0aGUgSG90IEp1cGl0ZXIhIEJ1cm4gb3V0d2FyZCBvciBwcm9ncmFkZSB0byBjbGVhciB0aGUgZ2lhbnQncyBIaWxsIFNwaGVyZS5gO1xuICAgICAgICB0aGlzLmVtaXQoJ21vb24tbG9zdCcsIG1vb24sIG1vb24ubG9zdFJlYXNvbik7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgaWYgKG1vb24uZWxlbWVudHMuZGlzdGFuY2VUb1N0YXIgPiBTWVNURU1fRVNDQVBFX1JBRElVUykge1xuICAgICAgICBtb29uLnN0YXR1cyA9ICdsb3N0JztcbiAgICAgICAgbW9vbi5sb3N0UmVhc29uID0gYCR7bW9vbi5uYW1lfSB3YXMgZmx1bmcgaW50byBpbnRlcnN0ZWxsYXIgc3BhY2UhIFVzZSAtdiBSZXRyb2dyYWRlIGJ1cm5zIHRvIHNsb3cgZG93biBhbmQgc3RheSBib3VuZCB0byB0aGUgc3Rhci5gO1xuICAgICAgICB0aGlzLmVtaXQoJ21vb24tbG9zdCcsIG1vb24sIG1vb24ubG9zdFJlYXNvbik7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBQbG9vbmV0IFNhZmUgT3JiaXQgWm9uZSBzdGFiaWxpemF0aW9uXG4gICAgICBjb25zdCBpbkJhbmQgPVxuICAgICAgICBtb29uLmVzY2FwZWRPbmNlICYmXG4gICAgICAgIG1vb24uZWxlbWVudHMuaXNCb3VuZFRvU3RhciAmJlxuICAgICAgICBtb29uLmVsZW1lbnRzLmRpc3RhbmNlVG9TdGFyID49IHRoaXMuc2NlbmFyaW8udGFyZ2V0TWluUmFkaXVzICYmXG4gICAgICAgIG1vb24uZWxlbWVudHMuZGlzdGFuY2VUb1N0YXIgPD0gdGhpcy5zY2VuYXJpby50YXJnZXRNYXhSYWRpdXMgJiZcbiAgICAgICAgbW9vbi5lbGVtZW50cy5zZW1pTWFqb3JBeGlzID49IHRoaXMuc2NlbmFyaW8udGFyZ2V0TWluUmFkaXVzICogMC45NCAmJlxuICAgICAgICBtb29uLmVsZW1lbnRzLnNlbWlNYWpvckF4aXMgPD0gdGhpcy5zY2VuYXJpby50YXJnZXRNYXhSYWRpdXMgKiAxLjA2ICYmXG4gICAgICAgIG1vb24uZWxlbWVudHMuZWNjZW50cmljaXR5IDw9IHRoaXMuc2NlbmFyaW8udGFyZ2V0TWF4RWNjZW50cmljaXR5ICYmXG4gICAgICAgIG1vb24uZWxlbWVudHMuaGlsbFJhdGlvID4gMS4xNTtcblxuICAgICAgaWYgKGluQmFuZCkge1xuICAgICAgICBtb29uLnN0YXR1cyA9ICdzdGFiaWxpemluZyc7XG4gICAgICAgIG1vb24ubG9ja1RpbWVyICs9IGg7XG4gICAgICAgIGlmIChtb29uLmxvY2tUaW1lciA+PSBtb29uLmxvY2tSZXF1aXJlZCkge1xuICAgICAgICAgIG1vb24uc3RhdHVzID0gJ3Bsb29uZXQnO1xuICAgICAgICAgIG1vb24ubG9ja1RpbWVyID0gbW9vbi5sb2NrUmVxdWlyZWQ7XG4gICAgICAgICAgdGhpcy5zY29yZSArPSA1MDAgKyBNYXRoLnJvdW5kKHRoaXMuZnVlbCAqIDIpO1xuICAgICAgICAgIHRoaXMuZW1pdCgnbW9vbi1wbG9vbmV0JywgbW9vbik7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAobW9vbi5lc2NhcGVkT25jZSkge1xuICAgICAgICBtb29uLnN0YXR1cyA9ICdlc2NhcGluZyc7XG4gICAgICAgIG1vb24ubG9ja1RpbWVyID0gTWF0aC5tYXgoMCwgbW9vbi5sb2NrVGltZXIgLSBoICogMC41NSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNC4gQWR2YW5jZSBkZWJyaXMgcGFydGljbGVzXG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZGVicmlzKSB7XG4gICAgICBkLnJvdGF0aW9uICs9IGggKiAxLjY7XG4gICAgICBpZiAoZC5zaGVwaGVyZGVkKSB7XG4gICAgICAgIGNvbnN0IG9tZWdhID0gMS45ICogKDM4IC8gTWF0aC5tYXgoZC5yaW5nT3JiaXRSYWRpdXMsIDI0KSk7XG4gICAgICAgIGQucmluZ0FuZ2xlICs9IG9tZWdhICogaDtcbiAgICAgICAgZC54ID0gdGhpcy5naWFudC54ICsgTWF0aC5jb3MoZC5yaW5nQW5nbGUpICogZC5yaW5nT3JiaXRSYWRpdXM7XG4gICAgICAgIGQueSA9IHRoaXMuZ2lhbnQueSArIE1hdGguc2luKGQucmluZ0FuZ2xlKSAqIGQucmluZ09yYml0UmFkaXVzO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgYSA9IHRoaXMuY29tcHV0ZUFjY2VsZXJhdGlvbihkLngsIGQueSwgZmFsc2UpO1xuICAgICAgICBkLnZ4ICs9IGEueCAqIGg7XG4gICAgICAgIGQudnkgKz0gYS55ICogaDtcbiAgICAgICAgZC54ICs9IGQudnggKiBoO1xuICAgICAgICBkLnkgKz0gZC52eSAqIGg7XG4gICAgICAgIC8vIFNvZnRseSBrZWVwIHVuc2hlcGhlcmRlZCBkZWJyaXMgbmVhciB0aGUgZ2lhbnQncyB2aWNpbml0eSBzbyBpdCBkb2Vzbid0IHZhbmlzaCBvZmZzY3JlZW4gaW5zdGFudGx5XG4gICAgICAgIGNvbnN0IGR4ID0gZC54IC0gdGhpcy5naWFudC54O1xuICAgICAgICBjb25zdCBkeSA9IGQueSAtIHRoaXMuZ2lhbnQueTtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgICAgaWYgKGRpc3QgPCB0aGlzLmdpYW50LnZpc3VhbFJhZGl1cyArIDUpIHtcbiAgICAgICAgICBjb25zdCBueCA9IGR4IC8gTWF0aC5tYXgoZGlzdCwgMSk7XG4gICAgICAgICAgY29uc3QgbnkgPSBkeSAvIE1hdGgubWF4KGRpc3QsIDEpO1xuICAgICAgICAgIGQueCA9IHRoaXMuZ2lhbnQueCArIG54ICogKHRoaXMuZ2lhbnQudmlzdWFsUmFkaXVzICsgNik7XG4gICAgICAgICAgZC55ID0gdGhpcy5naWFudC55ICsgbnkgKiAodGhpcy5naWFudC52aXN1YWxSYWRpdXMgKyA2KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBjb21wdXRlQWNjZWxlcmF0aW9uKHg6IG51bWJlciwgeTogbnVtYmVyLCBzdGFyT25seTogYm9vbGVhbik6IFZlYzIge1xuICAgIC8vIFN0YXIgYXQgKDAsIDApXG4gICAgY29uc3QgcjJTdGFyID0geCAqIHggKyB5ICogeSArIDEyMDtcbiAgICBjb25zdCByU3RhciA9IE1hdGguc3FydChyMlN0YXIpO1xuICAgIGxldCBheCA9ICgtdGhpcy5zY2VuYXJpby5zdGFyTWFzcyAqIHgpIC8gKHIyU3RhciAqIHJTdGFyKTtcbiAgICBsZXQgYXkgPSAoLXRoaXMuc2NlbmFyaW8uc3Rhck1hc3MgKiB5KSAvIChyMlN0YXIgKiByU3Rhcik7XG5cbiAgICBpZiAoIXN0YXJPbmx5KSB7XG4gICAgICAvLyBNaWdyYXRpbmcgSG90IEp1cGl0ZXIgcHVsbFxuICAgICAgY29uc3QgZHhHID0geCAtIHRoaXMuZ2lhbnQueDtcbiAgICAgIGNvbnN0IGR5RyA9IHkgLSB0aGlzLmdpYW50Lnk7XG4gICAgICBjb25zdCByMkcgPSBkeEcgKiBkeEcgKyBkeUcgKiBkeUcgKyA4NTtcbiAgICAgIGNvbnN0IHJHID0gTWF0aC5zcXJ0KHIyRyk7XG4gICAgICBheCArPSAoLXRoaXMuZ2lhbnQubWFzcyAqIGR4RykgLyAocjJHICogckcpO1xuICAgICAgYXkgKz0gKC10aGlzLmdpYW50Lm1hc3MgKiBkeUcpIC8gKHIyRyAqIHJHKTtcblxuICAgICAgLy8gTmVpZ2hib3IgcGxhbmV0IHB1bGxcbiAgICAgIGlmICh0aGlzLm5laWdoYm9yLmVuYWJsZWQpIHtcbiAgICAgICAgY29uc3QgZHhOID0geCAtIHRoaXMubmVpZ2hib3IueDtcbiAgICAgICAgY29uc3QgZHlOID0geSAtIHRoaXMubmVpZ2hib3IueTtcbiAgICAgICAgY29uc3QgcjJOID0gZHhOICogZHhOICsgZHlOICogZHlOICsgOTU7XG4gICAgICAgIGNvbnN0IHJOID0gTWF0aC5zcXJ0KHIyTik7XG4gICAgICAgIGF4ICs9ICgtdGhpcy5uZWlnaGJvci5tYXNzICogZHhOKSAvIChyMk4gKiByTik7XG4gICAgICAgIGF5ICs9ICgtdGhpcy5uZWlnaGJvci5tYXNzICogZHlOKSAvIChyMk4gKiByTik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHsgeDogYXgsIHk6IGF5IH07XG4gIH1cblxuICBwdWJsaWMgY29tcHV0ZU9yYml0YWxFbGVtZW50cyh4OiBudW1iZXIsIHk6IG51bWJlciwgdng6IG51bWJlciwgdnk6IG51bWJlcik6IE9yYml0YWxFbGVtZW50cyB7XG4gICAgY29uc3QgbXUgPSB0aGlzLnNjZW5hcmlvLnN0YXJNYXNzO1xuICAgIGNvbnN0IHIgPSBNYXRoLmh5cG90KHgsIHkpO1xuICAgIGNvbnN0IHYyID0gdnggKiB2eCArIHZ5ICogdnk7XG4gICAgY29uc3QgZW5lcmd5ID0gMC41ICogdjIgLSBtdSAvIE1hdGgubWF4KHIsIDEpO1xuICAgIGNvbnN0IGhBbmcgPSB4ICogdnkgLSB5ICogdng7XG5cbiAgICBjb25zdCBpc0JvdW5kID0gZW5lcmd5IDwgLTE7XG4gICAgbGV0IGEgPSBpc0JvdW5kID8gLW11IC8gKDIgKiBlbmVyZ3kpIDogOTk5OTtcbiAgICBpZiAoIU51bWJlci5pc0Zpbml0ZShhKSB8fCBhID4gOTk5OSkgYSA9IDk5OTk7XG5cbiAgICBjb25zdCBlVGVybSA9IDEgKyAoMiAqIGVuZXJneSAqIGhBbmcgKiBoQW5nKSAvIChtdSAqIG11KTtcbiAgICBjb25zdCBlID0gZVRlcm0gPiAwID8gTWF0aC5zcXJ0KGVUZXJtKSA6IDA7XG5cbiAgICBjb25zdCBwZXJpYXBzaXMgPSBpc0JvdW5kID8gYSAqICgxIC0gZSkgOiByO1xuICAgIGNvbnN0IGFwb2Fwc2lzID0gaXNCb3VuZCA/IGEgKiAoMSArIGUpIDogOTk5OTtcblxuICAgIGNvbnN0IGRHaWFudCA9IE1hdGguaHlwb3QoeCAtIHRoaXMuZ2lhbnQueCwgeSAtIHRoaXMuZ2lhbnQueSk7XG4gICAgY29uc3QgaGlsbFJhdGlvID0gZEdpYW50IC8gTWF0aC5tYXgodGhpcy5naWFudC5oaWxsUmFkaXVzLCAxKTtcblxuICAgIHJldHVybiB7XG4gICAgICBzZW1pTWFqb3JBeGlzOiBhLFxuICAgICAgZWNjZW50cmljaXR5OiBNYXRoLm1pbihlLCAxLjk5KSxcbiAgICAgIGFwb2Fwc2lzLFxuICAgICAgcGVyaWFwc2lzLFxuICAgICAgZGlzdGFuY2VUb1N0YXI6IHIsXG4gICAgICBkaXN0YW5jZVRvR2lhbnQ6IGRHaWFudCxcbiAgICAgIGhpbGxSYXRpbyxcbiAgICAgIGlzQm91bmRUb1N0YXI6IGlzQm91bmRcbiAgICB9O1xuICB9XG5cbiAgLyoqXG4gICAqIEFwcGx5IGEgZGVsdGEtdiB0aHJ1c3RlciBpbXB1bHNlIHRvIHRoZSBzZWxlY3RlZCBtb29uLlxuICAgKi9cbiAgcHVibGljIGFwcGx5QnVybihkdng6IG51bWJlciwgZHZ5OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IG1vb24gPSB0aGlzLmdldFNlbGVjdGVkTW9vbigpO1xuICAgIGlmICghbW9vbiB8fCBtb29uLnN0YXR1cyA9PT0gJ2xvc3QnIHx8IG1vb24uc3RhdHVzID09PSAncGxvb25ldCcpIHJldHVybiBmYWxzZTtcblxuICAgIGNvbnN0IGR2TWFnID0gTWF0aC5oeXBvdChkdngsIGR2eSk7XG4gICAgaWYgKGR2TWFnIDwgMC41KSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCBmdWVsQ29zdCA9IGR2TWFnICogMC40MjtcbiAgICBpZiAodGhpcy5mdWVsIDw9IDAuMSkgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3Qgc2NhbGUgPSBmdWVsQ29zdCA+IHRoaXMuZnVlbCA/IHRoaXMuZnVlbCAvIGZ1ZWxDb3N0IDogMTtcbiAgICBtb29uLnZ4ICs9IGR2eCAqIHNjYWxlO1xuICAgIG1vb24udnkgKz0gZHZ5ICogc2NhbGU7XG4gICAgdGhpcy5mdWVsID0gTWF0aC5tYXgoMCwgdGhpcy5mdWVsIC0gZnVlbENvc3QgKiBzY2FsZSk7XG4gICAgdGhpcy5idXJuc1BlcmZvcm1lZCArPSAxO1xuICAgIG1vb24uZWxlbWVudHMgPSB0aGlzLmNvbXB1dGVPcmJpdGFsRWxlbWVudHMobW9vbi54LCBtb29uLnksIG1vb24udngsIG1vb24udnkpO1xuXG4gICAgdGhpcy5lbWl0KCdidXJuLWFwcGxpZWQnLCBtb29uLCBkdk1hZyAqIHNjYWxlKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIC8qKlxuICAgKiBBcHBseSBhIGRpcmVjdGlvbmFsIHRocnVzdGVyIGltcHVsc2U6IHByb2dyYWRlLCByZXRyb2dyYWRlLCByYWRpYWxPdXQsIHJhZGlhbEluLlxuICAgKi9cbiAgcHVibGljIGFwcGx5RGlyZWN0aW9uYWxCdXJuKGRpcjogJ3Byb2dyYWRlJyB8ICdyZXRyb2dyYWRlJyB8ICdvdXR3YXJkJyB8ICdpbndhcmQnLCBtYWduaXR1ZGUgPSAxNik6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG1vb24gPSB0aGlzLmdldFNlbGVjdGVkTW9vbigpO1xuICAgIGlmICghbW9vbikgcmV0dXJuIGZhbHNlO1xuXG4gICAgaWYgKGRpciA9PT0gJ3Byb2dyYWRlJyB8fCBkaXIgPT09ICdyZXRyb2dyYWRlJykge1xuICAgICAgY29uc3Qgc3BlZWQgPSBNYXRoLmh5cG90KG1vb24udngsIG1vb24udnkpIHx8IDE7XG4gICAgICBjb25zdCBzaWduID0gZGlyID09PSAncHJvZ3JhZGUnID8gMSA6IC0xO1xuICAgICAgcmV0dXJuIHRoaXMuYXBwbHlCdXJuKChtb29uLnZ4IC8gc3BlZWQpICogbWFnbml0dWRlICogc2lnbiwgKG1vb24udnkgLyBzcGVlZCkgKiBtYWduaXR1ZGUgKiBzaWduKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QobW9vbi54LCBtb29uLnkpIHx8IDE7XG4gICAgICBjb25zdCBzaWduID0gZGlyID09PSAnb3V0d2FyZCcgPyAxIDogLTE7XG4gICAgICByZXR1cm4gdGhpcy5hcHBseUJ1cm4oKG1vb24ueCAvIGRpc3QpICogbWFnbml0dWRlICogc2lnbiwgKG1vb24ueSAvIGRpc3QpICogbWFnbml0dWRlICogc2lnbik7XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIFNoZXBoZXJkIHVuc2hlcGhlcmRlZCBkZWJyaXMgZnJhZ21lbnRzIGludG8gYSBzaGltbWVyaW5nIHBsYW5ldGFyeSByaW5nIGFyb3VuZCB0aGUgSG90IEp1cGl0ZXIuXG4gICAqL1xuICBwdWJsaWMgc2hlcGhlcmRSaW5ncygpOiBudW1iZXIge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8ICF0aGlzLnNjZW5hcmlvLmRlYnJpc0VuYWJsZWQpIHJldHVybiAwO1xuICAgIGxldCBjb3VudCA9IDA7XG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZGVicmlzKSB7XG4gICAgICBpZiAoZC5zaGVwaGVyZGVkKSBjb250aW51ZTtcbiAgICAgIGQuc2hlcGhlcmRlZCA9IHRydWU7XG4gICAgICBkLnJpbmdBbmdsZSA9IE1hdGguYXRhbjIoZC55IC0gdGhpcy5naWFudC55LCBkLnggLSB0aGlzLmdpYW50LngpO1xuICAgICAgZC5yaW5nT3JiaXRSYWRpdXMgPSAzMSArICh0aGlzLnJpbmdzU2hlcGhlcmRlZCAlIDYpICogNC4yO1xuICAgICAgdGhpcy5yaW5nc1NoZXBoZXJkZWQgKz0gMTtcbiAgICAgIGNvdW50ICs9IDE7XG4gICAgfVxuICAgIGlmIChjb3VudCA+IDApIHtcbiAgICAgIGNvbnN0IHB0cyA9IGNvdW50ICogNDU7XG4gICAgICB0aGlzLnNjb3JlICs9IHB0cztcbiAgICAgIHRoaXMuZW1pdCgncmluZy1zaGVwaGVyZGVkJywgY291bnQsIHB0cyk7XG4gICAgfVxuICAgIHJldHVybiBjb3VudDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRVbnNoZXBoZXJkZWREZWJyaXNDb3VudCgpOiBudW1iZXIge1xuICAgIGxldCBuID0gMDtcbiAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy5kZWJyaXMpIHtcbiAgICAgIGlmICghZC5zaGVwaGVyZGVkKSBuKys7XG4gICAgfVxuICAgIHJldHVybiBuO1xuICB9XG5cbiAgLyoqXG4gICAqIFByZWRpY3QgZnV0dXJlIG9yYml0IHBhdGggb2YgYSBtb29uIChvcHRpb25hbGx5IHdpdGggYSBwcmV2aWV3IGRlbHRhLXYgYnVybikuXG4gICAqL1xuICBwdWJsaWMgcHJlZGljdFRyYWplY3RvcnkobW9vbjogTW9vblN0YXRlLCBwcmV2aWV3RHY/OiBWZWMyLCBzdGVwcyA9IDEyMCwgZHRTdGVwID0gMC4wODUpOiBWZWMyW10ge1xuICAgIGNvbnN0IHBvaW50czogVmVjMltdID0gW107XG4gICAgbGV0IHggPSBtb29uLng7XG4gICAgbGV0IHkgPSBtb29uLnk7XG4gICAgbGV0IHZ4ID0gbW9vbi52eCArIChwcmV2aWV3RHY/LnggPz8gMCk7XG4gICAgbGV0IHZ5ID0gbW9vbi52eSArIChwcmV2aWV3RHY/LnkgPz8gMCk7XG5cbiAgICBsZXQgZ1JhZCA9IHRoaXMuZ2lhbnQub3JiaXRSYWRpdXM7XG4gICAgbGV0IGdBbmcgPSB0aGlzLmdpYW50LmFuZ2xlO1xuICAgIGxldCBuQW5nID0gdGhpcy5uZWlnaGJvci5hbmdsZTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgLy8gQWR2YW5jZSBwaGFudG9tIGdpYW50ICYgbmVpZ2hib3JcbiAgICAgIGlmIChnUmFkID4gdGhpcy5naWFudC5taW5PcmJpdFJhZGl1cykge1xuICAgICAgICBnUmFkID0gTWF0aC5tYXgodGhpcy5naWFudC5taW5PcmJpdFJhZGl1cywgZ1JhZCAtIHRoaXMuZ2lhbnQubWlncmF0aW9uUmF0ZSAqIGR0U3RlcCk7XG4gICAgICB9XG4gICAgICBjb25zdCB2ZyA9IE1hdGguc3FydCh0aGlzLnNjZW5hcmlvLnN0YXJNYXNzIC8gZ1JhZCk7XG4gICAgICBnQW5nICs9ICh2ZyAvIGdSYWQpICogZHRTdGVwO1xuICAgICAgY29uc3QgZ3ggPSBNYXRoLmNvcyhnQW5nKSAqIGdSYWQ7XG4gICAgICBjb25zdCBneSA9IE1hdGguc2luKGdBbmcpICogZ1JhZDtcblxuICAgICAgY29uc3QgcjJTID0geCAqIHggKyB5ICogeSArIDEyMDtcbiAgICAgIGNvbnN0IHJTID0gTWF0aC5zcXJ0KHIyUyk7XG4gICAgICBsZXQgYXggPSAoLXRoaXMuc2NlbmFyaW8uc3Rhck1hc3MgKiB4KSAvIChyMlMgKiByUyk7XG4gICAgICBsZXQgYXkgPSAoLXRoaXMuc2NlbmFyaW8uc3Rhck1hc3MgKiB5KSAvIChyMlMgKiByUyk7XG5cbiAgICAgIGlmIChtb29uLnN0YXR1cyAhPT0gJ3Bsb29uZXQnKSB7XG4gICAgICAgIGNvbnN0IGR4RyA9IHggLSBneDtcbiAgICAgICAgY29uc3QgZHlHID0geSAtIGd5O1xuICAgICAgICBjb25zdCByMkcgPSBkeEcgKiBkeEcgKyBkeUcgKiBkeUcgKyA4NTtcbiAgICAgICAgY29uc3QgckcgPSBNYXRoLnNxcnQocjJHKTtcbiAgICAgICAgYXggKz0gKC10aGlzLmdpYW50Lm1hc3MgKiBkeEcpIC8gKHIyRyAqIHJHKTtcbiAgICAgICAgYXkgKz0gKC10aGlzLmdpYW50Lm1hc3MgKiBkeUcpIC8gKHIyRyAqIHJHKTtcblxuICAgICAgICBpZiAodGhpcy5uZWlnaGJvci5lbmFibGVkKSB7XG4gICAgICAgICAgbkFuZyArPSB0aGlzLm5laWdoYm9yLmFuZ3VsYXJTcGVlZCAqIGR0U3RlcDtcbiAgICAgICAgICBjb25zdCBueCA9IE1hdGguY29zKG5BbmcpICogdGhpcy5uZWlnaGJvci5vcmJpdFJhZGl1cztcbiAgICAgICAgICBjb25zdCBueSA9IE1hdGguc2luKG5BbmcpICogdGhpcy5uZWlnaGJvci5vcmJpdFJhZGl1cztcbiAgICAgICAgICBjb25zdCBkeE4gPSB4IC0gbng7XG4gICAgICAgICAgY29uc3QgZHlOID0geSAtIG55O1xuICAgICAgICAgIGNvbnN0IHIyTiA9IGR4TiAqIGR4TiArIGR5TiAqIGR5TiArIDk1O1xuICAgICAgICAgIGNvbnN0IHJOID0gTWF0aC5zcXJ0KHIyTik7XG4gICAgICAgICAgYXggKz0gKC10aGlzLm5laWdoYm9yLm1hc3MgKiBkeE4pIC8gKHIyTiAqIHJOKTtcbiAgICAgICAgICBheSArPSAoLXRoaXMubmVpZ2hib3IubWFzcyAqIGR5TikgLyAocjJOICogck4pO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHZ4ICs9IGF4ICogZHRTdGVwO1xuICAgICAgdnkgKz0gYXkgKiBkdFN0ZXA7XG4gICAgICB4ICs9IHZ4ICogZHRTdGVwO1xuICAgICAgeSArPSB2eSAqIGR0U3RlcDtcblxuICAgICAgaWYgKGkgJSAyID09PSAwKSB7XG4gICAgICAgIHBvaW50cy5wdXNoKHsgeCwgeSB9KTtcbiAgICAgIH1cbiAgICAgIGlmIChyUyA8IFNUQVJfUkFESVVTIHx8IHJTID4gU1lTVEVNX0VTQ0FQRV9SQURJVVMpIGJyZWFrO1xuICAgIH1cblxuICAgIHJldHVybiBwb2ludHM7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVNvbGFyRmxhcmVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZmxhcmUuZW5hYmxlZCkgcmV0dXJuO1xuXG4gICAgaWYgKHRoaXMuZmxhcmUud2F2ZVJhZGl1cyA+IDApIHtcbiAgICAgIHRoaXMuZmxhcmUud2F2ZVJhZGl1cyArPSAyMzAgKiBkdDtcbiAgICAgIGlmICh0aGlzLmZsYXJlLndhdmVSYWRpdXMgPj0gdGhpcy5mbGFyZS5tYXhXYXZlUmFkaXVzKSB7XG4gICAgICAgIHRoaXMuZmxhcmUud2F2ZVJhZGl1cyA9IDA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZmxhcmUuc2Vuc29yc09mZmxpbmUpIHtcbiAgICAgIHRoaXMuZmxhcmUub2ZmbGluZVRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuZmxhcmUub2ZmbGluZVRpbWVyIDw9IDApIHtcbiAgICAgICAgLy8gQXV0by1yZWNvdmVyIGFmdGVyIHRpbWVvdXQgZXZlbiBpZiBwbGF5ZXIgZGlkbid0IG9wZW4gcHV6emxlXG4gICAgICAgIHRoaXMuZmxhcmUuc2Vuc29yc09mZmxpbmUgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5mbGFyZS5vZmZsaW5lVGltZXIgPSAwO1xuICAgICAgICB0aGlzLmVtaXQoJ3NlbnNvcnMtcmVzdG9yZWQnLCAwKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5mbGFyZS53YXJuaW5nVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmZsYXJlLndhcm5pbmdUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmZsYXJlLndhcm5pbmdUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuZmxhcmUud2F2ZVJhZGl1cyA9IFNUQVJfUkFESVVTO1xuICAgICAgICB0aGlzLmZsYXJlLnNlbnNvcnNPZmZsaW5lID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5mbGFyZS5vZmZsaW5lVGltZXIgPSAxNDtcbiAgICAgICAgdGhpcy5mbGFyZS5uZXh0RmxhcmVJbiA9IHRoaXMuZmxhcmUuaW50ZXJ2YWw7XG4gICAgICAgIHRoaXMuZW1pdCgnZmxhcmUtcHVsc2UnKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmZsYXJlLm5leHRGbGFyZUluIC09IGR0O1xuICAgIGlmICh0aGlzLmZsYXJlLm5leHRGbGFyZUluIDw9IDApIHtcbiAgICAgIHRoaXMuZmxhcmUud2FybmluZ1RpbWVyID0gMi42O1xuICAgICAgdGhpcy5lbWl0KCdmbGFyZS13YXJuaW5nJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNvbHZlRGlhZ25vc3RpY1B1enpsZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZmxhcmUuc2Vuc29yc09mZmxpbmUpIHJldHVybjtcbiAgICB0aGlzLmZsYXJlLnNlbnNvcnNPZmZsaW5lID0gZmFsc2U7XG4gICAgdGhpcy5mbGFyZS5vZmZsaW5lVGltZXIgPSAwO1xuICAgIHRoaXMucHV6emxlc1NvbHZlZCArPSAxO1xuICAgIGNvbnN0IGJvbnVzID0gMTc1O1xuICAgIHRoaXMuc2NvcmUgKz0gYm9udXM7XG4gICAgdGhpcy5lbWl0KCdzZW5zb3JzLXJlc3RvcmVkJywgYm9udXMpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja01pc3Npb25FbmQoKTogdm9pZCB7XG4gICAgY29uc3Qgc2F2ZWQgPSB0aGlzLm1vb25zLmZpbHRlcigobSkgPT4gbS5zdGF0dXMgPT09ICdwbG9vbmV0JykubGVuZ3RoO1xuICAgIGNvbnN0IGxvc3QgPSB0aGlzLm1vb25zLmZpbHRlcigobSkgPT4gbS5zdGF0dXMgPT09ICdsb3N0Jyk7XG5cbiAgICBpZiAoc2F2ZWQgPT09IHRoaXMubW9vbnMubGVuZ3RoICYmIHRoaXMubW9vbnMubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICB0aGlzLnNjb3JlICs9IDMwMDtcbiAgICAgIHRoaXMuZW1pdCgnbWlzc2lvbi12aWN0b3J5Jyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGxvc3QubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgdGhpcy5lbmRSZWFzb24gPSBsb3N0WzBdLmxvc3RSZWFzb24gPz8gYCR7bG9zdFswXS5uYW1lfSB3YXMgbG9zdCBmcm9tIHRoZSBzeXN0ZW0uYDtcbiAgICAgIHRoaXMuZW1pdCgnbWlzc2lvbi1nYW1lb3ZlcicsIHRoaXMuZW5kUmVhc29uKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0U25hcHNob3QoKTogU2ltU25hcHNob3Qge1xuICAgIGNvbnN0IHNlbCA9IHRoaXMuZ2V0U2VsZWN0ZWRNb29uKCk7XG4gICAgY29uc3QgcGxvb25ldHNTYXZlZCA9IHRoaXMubW9vbnMuZmlsdGVyKChtKSA9PiBtLnN0YXR1cyA9PT0gJ3Bsb29uZXQnKS5sZW5ndGg7XG4gICAgY29uc3QgYWN0aXZlTGl2ZXMgPSB0aGlzLm1vb25zLmZpbHRlcigobSkgPT4gbS5zdGF0dXMgIT09ICdsb3N0JykubGVuZ3RoO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NlbmFyaW9JbmRleDogdGhpcy5zY2VuYXJpb0luZGV4LFxuICAgICAgc2NlbmFyaW9OYW1lOiB0aGlzLnNjZW5hcmlvLm5hbWUsXG4gICAgICBzY29yZTogTWF0aC5yb3VuZCh0aGlzLnNjb3JlKSxcbiAgICAgIGxpdmVzOiBhY3RpdmVMaXZlcyxcbiAgICAgIGZ1ZWw6IE1hdGgucm91bmQodGhpcy5mdWVsKSxcbiAgICAgIG1heEZ1ZWw6IHRoaXMubWF4RnVlbCxcbiAgICAgIHBsb29uZXRzU2F2ZWQsXG4gICAgICB0b3RhbE1vb25zOiB0aGlzLm1vb25zLmxlbmd0aCxcbiAgICAgIHJpbmdzU2hlcGhlcmRlZDogdGhpcy5yaW5nc1NoZXBoZXJkZWQsXG4gICAgICBmbHlieXNDb21wbGV0ZWQ6IHRoaXMuZmx5YnlzQ29tcGxldGVkLFxuICAgICAgcHV6emxlc1NvbHZlZDogdGhpcy5wdXp6bGVzU29sdmVkLFxuICAgICAgc2Vuc29yc09mZmxpbmU6IHRoaXMuZmxhcmUuc2Vuc29yc09mZmxpbmUsXG4gICAgICB0aW1lV2FycDogdGhpcy50aW1lV2FycCxcbiAgICAgIHBhdXNlZDogdGhpcy5wYXVzZWQsXG4gICAgICBzZWxlY3RlZE1vb25JZDogdGhpcy5zZWxlY3RlZE1vb25JZCxcbiAgICAgIHBsYXllcjogc2VsXG4gICAgICAgID8ge1xuICAgICAgICAgICAgeDogTWF0aC5yb3VuZChzZWwueCAqIDEwKSAvIDEwLFxuICAgICAgICAgICAgeTogTWF0aC5yb3VuZChzZWwueSAqIDEwKSAvIDEwLFxuICAgICAgICAgICAgdng6IE1hdGgucm91bmQoc2VsLnZ4ICogMTApIC8gMTAsXG4gICAgICAgICAgICB2eTogTWF0aC5yb3VuZChzZWwudnkgKiAxMCkgLyAxMCxcbiAgICAgICAgICAgIHN0YXR1czogc2VsLnN0YXR1c1xuICAgICAgICAgIH1cbiAgICAgICAgOiBudWxsXG4gICAgfTtcbiAgfVxufVxuIiwgImV4cG9ydCBpbnRlcmZhY2UgQ29uY2VwdEVudHJ5IHtcbiAgaWQ6IHN0cmluZztcbiAgdGVybTogc3RyaW5nO1xuICB0aXRsZTogc3RyaW5nO1xuICBwbGFpbkRlZmluaXRpb246IHN0cmluZztcbiAgcmVhbFdvcmxkQ29ubmVjdGlvbjogc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgR0xPU1NBUllfQ09OQ0VQVFM6IENvbmNlcHRFbnRyeVtdID0gW1xuICB7XG4gICAgaWQ6ICdoaWxsX3NwaGVyZScsXG4gICAgdGVybTogJ0hpbGwgU3BoZXJlJyxcbiAgICB0aXRsZTogJ1doYXQgaXMgYSBIaWxsIFNwaGVyZT8nLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdBIHBsYW5ldFxcJ3MgSGlsbCBTcGhlcmUgaXMgaXRzIGdyYXZpdGF0aW9uYWwgXCJzYWZlIHpvbmVcIiB3aGVyZSBpdHMgcHVsbCBpcyBzdHJvbmdlciB0aGFuIHRoZSBzdGFyXFwncyBwdWxsLiBBcyBhIGdpYW50IHBsYW5ldCBzcGlyYWxzIGNsb3NlciB0byBpdHMgc3RhciwgdGhlIHN0YXJcXCdzIGdyYXZpdHkgZ2V0cyBzdHJvbmdlciBhbmQgc2hyaW5rcyB0aGUgcGxhbmV0XFwncyBIaWxsIFNwaGVyZSEnLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnUmVhbC1Xb3JsZCBMaW5rOiBFYXJ0aFxcJ3MgSGlsbCBTcGhlcmUgc3RyZXRjaGVzIGFib3V0IDEuNSBtaWxsaW9uIGttIG91dFx1MjAxNHdoaWNoIGlzIHdoeSBvdXIgTW9vbiBzdGF5cyBzYWZlbHkgYm91bmQgdG8gRWFydGggaW5zdGVhZCBvZiBiZWluZyBwdWxsZWQgYXdheSBieSB0aGUgU3VuLidcbiAgfSxcbiAge1xuICAgIGlkOiAncGxvb25ldCcsXG4gICAgdGVybTogJ1Bsb29uZXQgKE1vb24tVHVybmVkLVBsYW5ldCknLFxuICAgIHRpdGxlOiAnTWVldCB0aGUgUGxvb25ldCEnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdXaGVuIGEgbWlncmF0aW5nIGdpYW50IHBsYW5ldFxcJ3MgSGlsbCBTcGhlcmUgc2hyaW5rcyBwYXN0IGEgbW9vblxcJ3Mgb3JiaXQsIHRoZSBtb29uIGJyZWFrcyBmcmVlIGFuZCBvcmJpdHMgdGhlIHN0YXIgb24gaXRzIG93bi4gQXN0cm9ub21lcnMgbmlja25hbWUgdGhlc2UgcmVib3JuIHdvcmxkcyBcIlBsb29uZXRzXCIgKFBsYW5ldCArIE1vb24pIScsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdSZWFsLVdvcmxkIExpbms6IEFzdHJvcGh5c2ljaXN0cyB1c2UgY29tcHV0ZXIgbW9kZWxzIG9mIEhvdCBKdXBpdGVycyB0byBleHBsYWluIHdoeSB3ZSBoYXZlblxcJ3Qgc3BvdHRlZCBtYW55IG1vb25zIGFyb3VuZCB0aGVtIHlldFx1MjAxNG1hbnkgbWF5IGhhdmUgZXNjYXBlZCB0byBiZWNvbWUgUGxvb25ldHMgb3IgY3Jhc2hlZCBpbnRvIHRoZWlyIHN0YXJzISdcbiAgfSxcbiAge1xuICAgIGlkOiAnZGVsdGFfdicsXG4gICAgdGVybTogJ0RlbHRhLXYgKFx1MDM5NHYpICYgT3JiaXRhbCBCdXJucycsXG4gICAgdGl0bGU6ICdTdGVlcmluZyB3aXRoIERlbHRhLXYgKFx1MDM5NHYpJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnRGVsdGEtdiBzaW1wbHkgbWVhbnMgXCJjaGFuZ2UgaW4gc3BlZWQgb3IgZGlyZWN0aW9uLlwiIEZpcmluZyBQcm9ncmFkZSAoK3YpIHNwZWVkcyBhIG1vb24gdXAgdG8gd2lkZW4gdGhlIG9wcG9zaXRlIHNpZGUgb2YgaXRzIG9yYml0OyBSZXRyb2dyYWRlICgtdikgc2xvd3MgaXQgZG93biB0byBzaHJpbmsgdGhlIG9wcG9zaXRlIHNpZGUuJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ1JlYWwtV29ybGQgTGluazogTWlzc2lvbiBwbGFubmVycyBhdCBOQVNBIGFuZCBFU0EgYnVkZ2V0IGV2ZXJ5IHNwYWNlY3JhZnRcXCdzIGZ1ZWwgaW4gbWV0ZXJzLXBlci1zZWNvbmQgb2YgXHUwMzk0diwgdGltaW5nIHNtYWxsIGJ1cm5zIGNhcmVmdWxseSBpbnN0ZWFkIG9mIGJsYXN0aW5nIGVuZ2luZXMgbm9uc3RvcC4nXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dyYXZpdHlfYXNzaXN0JyxcbiAgICB0ZXJtOiAnR3Jhdml0eSBBc3Npc3QgKFNsaW5nc2hvdCknLFxuICAgIHRpdGxlOiAnRnJlZSBTcGVlZCBmcm9tIGEgR3Jhdml0eSBBc3Npc3QhJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnRmx5aW5nIGNsb3NlIHBhc3QgYSBuZWlnaGJvcmluZyBwbGFuZXQgbGV0cyB5b3UgYm9ycm93IGEgdGlueSBiaXQgb2YgaXRzIGdyYXZpdGF0aW9uYWwgcHVsbCB0byBiZW5kIHlvdXIgcGF0aCBhbmQgYm9vc3Qgb3Igc2xvdyB5b3VyIHNwZWVkXHUyMDE0c2F2aW5nIHByZWNpb3VzIHRocnVzdGVyIGZ1ZWwhJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ1JlYWwtV29ybGQgTGluazogVGhlIFZveWFnZXIsIENhc3NpbmksIGFuZCBKdW5vIHNwYWNlY3JhZnQgdXNlZCBncmF2aXR5LWFzc2lzdCBmbHlieXMgb2YgVmVudXMsIEVhcnRoLCBhbmQgSnVwaXRlciB0byByZWFjaCB0aGUgb3V0ZXIgc29sYXIgc3lzdGVtIG9uIG11Y2ggc21hbGxlciByb2NrZXRzLidcbiAgfSxcbiAge1xuICAgIGlkOiAncm9jaGVfcmluZ3MnLFxuICAgIHRlcm06ICdSb2NoZSBMaW1pdCAmIFBsYW5ldGFyeSBSaW5ncycsXG4gICAgdGl0bGU6ICdUaWRhbCBEZWJyaXMgJiBQbGFuZXRhcnkgUmluZ3MnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdJZiBhIG1vb24gZHJpZnRzIHRvbyBjbG9zZSB0byBhIGdpYW50IHBsYW5ldCAobmVhciB0aGUgUm9jaGUgTGltaXQpLCB0aWRhbCBzdHJldGNoaW5nIHRlYXJzIGxvb3NlIHJvY2t5IGFuZCBpY3kgY2h1bmtzLiBTaGVwaGVyZGluZyB0aG9zZSBmcmFnbWVudHMgc3ByZWFkcyB0aGVtIGludG8gYSBnbGl0dGVyaW5nIHBsYW5ldGFyeSByaW5nIScsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdSZWFsLVdvcmxkIExpbms6IFNhdHVyblxcJ3Mgc3BlY3RhY3VsYXIgcmluZ3MgbGlrZWx5IGZvcm1lZCB3aGVuIGFuIGljeSBtb29uIHdhbmRlcmVkIGluc2lkZSBTYXR1cm5cXCdzIFJvY2hlIExpbWl0IGFuZCBicm9rZSBhcGFydCBpbnRvIGJpbGxpb25zIG9mIG9yYml0aW5nIGljZSBmcmFnbWVudHMuJ1xuICB9LFxuICB7XG4gICAgaWQ6ICdzb2xhcl9mbGFyZScsXG4gICAgdGVybTogJ1NvbGFyIEZsYXJlICYgU3BhY2UgV2VhdGhlcicsXG4gICAgdGl0bGU6ICdTb2xhciBGbGFyZSBQdWxzZXMhJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnU3RhcnMgc29tZXRpbWVzIGJsYXN0IG91dCBzdWRkZW4gd2F2ZXMgb2YgcmFkaWF0aW9uIGFuZCBjaGFyZ2VkIHBhcnRpY2xlcyBjYWxsZWQgc29sYXIgZmxhcmVzLiBUaGVzZSBzdG9ybXMgY2FuIHNjcmFtYmxlIGEgc3BhY2VjcmFmdFxcJ3MgbmF2aWdhdGlvbiBzZW5zb3JzIHVudGlsIGVuZ2luZWVycyBydW4gYSBxdWljayBkaWFnbm9zdGljIHJlYm9vdC4nLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnUmVhbC1Xb3JsZCBMaW5rOiBSZWFsIHNhdGVsbGl0ZXMgZW50ZXIgXCJzYWZlIG1vZGVcIiBkdXJpbmcgc29sYXIgc3Rvcm1zIHdoaWxlIGdyb3VuZCBjb250cm9sbGVycyByZWNhbGlicmF0ZSByYWRpbyBmcmVxdWVuY2llcyBhbmQgcG93ZXIgYnVzZXMgdG8gYnJpbmcgaW5zdHJ1bWVudHMgYmFjayBvbmxpbmUuJ1xuICB9LFxuICB7XG4gICAgaWQ6ICdlY2NlbnRyaWNpdHknLFxuICAgIHRlcm06ICdFY2NlbnRyaWNpdHkgKGUpICYgU2FmZSBPcmJpdCcsXG4gICAgdGl0bGU6ICdSZWFkaW5nIE9yYml0IFNoYXBlIChlKSAmIFNpemUgKGEpJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnU2VtaS1tYWpvciBheGlzIChhKSBtZWFzdXJlcyBob3cgd2lkZSBhbiBvcmJpdCBpcy4gRWNjZW50cmljaXR5IChlKSBtZWFzdXJlcyBob3cgc3RyZXRjaGVkIGl0IGlzOiBlID0gMC4wMCBpcyBhIHBlcmZlY3QgY2lyY2xlLCB3aGlsZSBlID0gMC42MCBpcyBhIHN0cmV0Y2hlZCBvdmFsIHRoYXQgcmlza3MgY3Jvc3NpbmcgYW5vdGhlciBwbGFuZXRcXCdzIHBhdGghJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ1JlYWwtV29ybGQgTGluazogRWFydGhcXCdzIG9yYml0IGhhcyBhbiBlY2NlbnRyaWNpdHkgb2YganVzdCAwLjAxN1x1MjAxNG5lYXJseSBjaXJjdWxhclx1MjAxNGtlZXBpbmcgb3VyIGNsaW1hdGUgc3RlYWR5IHllYXItcm91bmQuIENvbWV0cyBoYXZlIGhpZ2ggZWNjZW50cmljaXR5IChlID4gMC43KS4nXG4gIH1cbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRDb25jZXB0QnlJZChpZDogc3RyaW5nKTogQ29uY2VwdEVudHJ5IHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIEdMT1NTQVJZX0NPTkNFUFRTLmZpbmQoKGMpID0+IGMuaWQgPT09IGlkKTtcbn1cbiIsICJpbXBvcnQgeyBHTE9TU0FSWV9DT05DRVBUUywgZ2V0Q29uY2VwdEJ5SWQgfSBmcm9tICcuLi9kYXRhL2dsb3NzYXJ5JztcbmltcG9ydCB7IFNDRU5BUklPUyB9IGZyb20gJy4uL2RhdGEvc2NlbmFyaW9zJztcbmltcG9ydCB7IFNvdW5kTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvL3NvdW5kTWFuYWdlcic7XG5pbXBvcnQgeyBPcmJpdGFsU2ltdWxhdGlvbiB9IGZyb20gJy4uL3NpbS9vcmJpdGFsUGh5c2ljcyc7XG5pbXBvcnQgeyBQdXp6bGVLaW5kLCBTYXZlRGF0YSwgVHV0b3JpYWxTdGVwIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZENhbGxiYWNrcyB7XG4gIG9uU3RhcnRTY2VuYXJpbzogKGluZGV4OiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uUmV0cnk6ICgpID0+IHZvaWQ7XG4gIG9uUmV0dXJuVG9NZW51OiAoKSA9PiB2b2lkO1xuICBvbkJ1cm5EaXJlY3Rpb246IChkaXI6ICdwcm9ncmFkZScgfCAncmV0cm9ncmFkZScgfCAnb3V0d2FyZCcgfCAnaW53YXJkJykgPT4gdm9pZDtcbiAgb25TaGVwaGVyZFJpbmdzOiAoKSA9PiB2b2lkO1xuICBvblN3aXRjaE1vb246ICgpID0+IHZvaWQ7XG4gIG9uU2V0V2FycDogKHdhcnA6IG51bWJlcikgPT4gdm9pZDtcbiAgb25Tb2x2ZVB1enpsZTogKCkgPT4gdm9pZDtcbiAgb25QYXVzZUZvck1vZGFsOiAocGF1c2VkOiBib29sZWFuKSA9PiB2b2lkO1xuICBvbkNvbmNlcHRTZWVuOiAoY29uY2VwdElkOiBzdHJpbmcpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBzaW06IE9yYml0YWxTaW11bGF0aW9uO1xuICBwcml2YXRlIHNvdW5kOiBTb3VuZE1hbmFnZXI7XG4gIHByaXZhdGUgc2F2ZTogU2F2ZURhdGE7XG4gIHByaXZhdGUgY2I6IEh1ZENhbGxiYWNrcztcblxuICBwcml2YXRlIHNlbGVjdGVkVGl0bGVTY2VuYXJpbyA9IDA7XG4gIHByaXZhdGUgdG9hc3RUaW1lb3V0OiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBhY3RpdmVUdXRvcmlhbElkeCA9IC0xO1xuICBwcml2YXRlIHNob3duVHV0b3JpYWxJZHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBjb25jZXB0UXVldWU6IHN0cmluZ1tdID0gW107XG4gIHByaXZhdGUgbW9kYWxPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgcHV6emxlQ291bnRlciA9IDA7XG4gIHByaXZhdGUgaXNUb3VjaERldmljZSA9IGZhbHNlO1xuXG4gIC8vIERPTSBlbGVtZW50c1xuICBwcml2YXRlIHRvcEh1ZCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJvdHRvbUh1ZCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpdGxlU2NyZWVuITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVHcmlkITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2VwdE1vZGFsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcHV6emxlTW9kYWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnbG9zc2FyeU1vZGFsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZW5kTW9kYWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB3aXphcmRCYW5uZXIhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmbGFyZUFsZXJ0ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdG9hc3RCYW5uZXIhOiBIVE1MRWxlbWVudDtcblxuICBjb25zdHJ1Y3RvcihzaW06IE9yYml0YWxTaW11bGF0aW9uLCBzb3VuZDogU291bmRNYW5hZ2VyLCBzYXZlOiBTYXZlRGF0YSwgY2I6IEh1ZENhbGxiYWNrcykge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMuc291bmQgPSBzb3VuZDtcbiAgICB0aGlzLnNhdmUgPSBzYXZlO1xuICAgIHRoaXMuY2IgPSBjYjtcbiAgICB0aGlzLnNlbGVjdGVkVGl0bGVTY2VuYXJpbyA9IE1hdGgubWluKHNhdmUuc2VsZWN0ZWRTY2VuYXJpbywgU0NFTkFSSU9TLmxlbmd0aCAtIDEpO1xuICAgIHRoaXMuaXNUb3VjaERldmljZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJyk/Lm1hdGNoZXMgPz8gZmFsc2U7XG5cbiAgICB0aGlzLmJpbmRFbGVtZW50cygpO1xuICAgIHRoaXMucG9wdWxhdGVHbG9zc2FyeSgpO1xuICAgIHRoaXMucmVuZGVyVGl0bGVTY2VuYXJpb3MoKTtcbiAgICB0aGlzLmJpbmRMaXN0ZW5lcnMoKTtcbiAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICB0aGlzLnVwZGF0ZUNvbnRyb2xIaW50KCk7XG4gIH1cblxuICBwcml2YXRlIGVsPFQgZXh0ZW5kcyBIVE1MRWxlbWVudCA9IEhUTUxFbGVtZW50PihpZDogc3RyaW5nKTogVCB7XG4gICAgY29uc3Qgbm9kZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgICBpZiAoIW5vZGUpIHRocm93IG5ldyBFcnJvcihgTWlzc2luZyBIVUQgZWxlbWVudCAjJHtpZH1gKTtcbiAgICByZXR1cm4gbm9kZSBhcyBUO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRWxlbWVudHMoKTogdm9pZCB7XG4gICAgdGhpcy50b3BIdWQgPSB0aGlzLmVsKCd0b3AtaHVkJyk7XG4gICAgdGhpcy5ib3R0b21IdWQgPSB0aGlzLmVsKCdib3R0b20taHVkJyk7XG4gICAgdGhpcy50aXRsZVNjcmVlbiA9IHRoaXMuZWwoJ3RpdGxlLXNjcmVlbicpO1xuICAgIHRoaXMudGl0bGVHcmlkID0gdGhpcy5lbCgndGl0bGUtc2NlbmFyaW8tZ3JpZCcpO1xuICAgIHRoaXMuY29uY2VwdE1vZGFsID0gdGhpcy5lbCgnY29uY2VwdC1tb2RhbCcpO1xuICAgIHRoaXMucHV6emxlTW9kYWwgPSB0aGlzLmVsKCdwdXp6bGUtbW9kYWwnKTtcbiAgICB0aGlzLmdsb3NzYXJ5TW9kYWwgPSB0aGlzLmVsKCdnbG9zc2FyeS1tb2RhbCcpO1xuICAgIHRoaXMuZW5kTW9kYWwgPSB0aGlzLmVsKCdlbmQtbW9kYWwnKTtcbiAgICB0aGlzLndpemFyZEJhbm5lciA9IHRoaXMuZWwoJ3dpemFyZC1iYW5uZXInKTtcbiAgICB0aGlzLmZsYXJlQWxlcnQgPSB0aGlzLmVsKCdmbGFyZS1hbGVydCcpO1xuICAgIHRoaXMudG9hc3RCYW5uZXIgPSB0aGlzLmVsKCd0b2FzdC1iYW5uZXInKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ29udHJvbEhpbnQoKTogdm9pZCB7XG4gICAgY29uc3QgaGludCA9IHRoaXMuZWwoJ2RvY2staGludCcpO1xuICAgIGhpbnQudGV4dENvbnRlbnQgPSB0aGlzLmlzVG91Y2hEZXZpY2VcbiAgICAgID8gJ0RyYWcgZnJvbSB0aGUgbW9vbiB0byBhaW0gYSBidXJuIGFycm93LCBvciB0YXAgdGhydXN0ZXIgYnV0dG9ucy4nXG4gICAgICA6ICdEcmFnIGZyb20gdGhlIG1vb24gdG8gYWltIGEgYnVybiwgb3IgdXNlIFcvUy9BL0QgJiB0aHJ1c3RlciBidXR0b25zLic7XG4gIH1cblxuICBwcml2YXRlIGJpbmRMaXN0ZW5lcnMoKTogdm9pZCB7XG4gICAgdGhpcy5lbCgnYnRuLXN0YXJ0LWdhbWUnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc291bmQucGxheSgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuY2Iub25TdGFydFNjZW5hcmlvKHRoaXMuc2VsZWN0ZWRUaXRsZVNjZW5hcmlvKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWwoJ2J0bi10aXRsZS1nbG9zc2FyeScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5vcGVuR2xvc3NhcnkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWwoJ2J0bi1nbG9zc2FyeScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5vcGVuR2xvc3NhcnkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWwoJ2J0bi1nbG9zc2FyeS1jbG9zZScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5tb2RhbE9wZW4gPSBmYWxzZTtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykgdGhpcy5jYi5vblBhdXNlRm9yTW9kYWwoZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbCgnYnRuLW11dGUnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsKCdidG4tcmV0cnknKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheSgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuY2Iub25SZXRyeSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbCgnYnRuLW1lbnUnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheSgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuY2Iub25SZXR1cm5Ub01lbnUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWwoJ2J0bi1wcm9ncmFkZScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbkJ1cm5EaXJlY3Rpb24oJ3Byb2dyYWRlJykpO1xuICAgIHRoaXMuZWwoJ2J0bi1yZXRyb2dyYWRlJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uQnVybkRpcmVjdGlvbigncmV0cm9ncmFkZScpKTtcbiAgICB0aGlzLmVsKCdidG4tcmFkLW91dCcpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbkJ1cm5EaXJlY3Rpb24oJ291dHdhcmQnKSk7XG4gICAgdGhpcy5lbCgnYnRuLXJhZC1pbicpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbkJ1cm5EaXJlY3Rpb24oJ2lud2FyZCcpKTtcbiAgICB0aGlzLmVsKCdidG4tc2hlcGhlcmQnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25TaGVwaGVyZFJpbmdzKCkpO1xuICAgIHRoaXMuZWwoJ2J0bi1zd2l0Y2gtbW9vbicpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5jYi5vblN3aXRjaE1vb24oKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcud2FycC1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgICBjb25zdCB3YXJwID0gTnVtYmVyKGJ0bi5kYXRhc2V0LndhcnAgPz8gJzEnKTtcbiAgICAgICAgdGhpcy5jYi5vblNldFdhcnAod2FycCk7XG4gICAgICAgIHRoaXMuc3luY1dhcnBCdXR0b25zKHdhcnAgPT09IDAgPyAwIDogd2FycCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWwoJ2J0bi13aXphcmQtbmV4dCcpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy53aXphcmRCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsKCdidG4tY29uY2VwdC1jbG9zZScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLm1vZGFsT3BlbiA9IGZhbHNlO1xuICAgICAgaWYgKHRoaXMuY29uY2VwdFF1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICAgICAgY29uc3QgbmV4dElkID0gdGhpcy5jb25jZXB0UXVldWUuc2hpZnQoKSE7XG4gICAgICAgIHRoaXMuc2hvd0NvbmNlcHRQb3B1cChuZXh0SWQpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLmNiLm9uUGF1c2VGb3JNb2RhbChmYWxzZSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsKCdidG4tcmVib290LXNlbnNvcnMnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheSgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMub3BlbkRpYWdub3N0aWNQdXp6bGUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWwoJ2J0bi1wdXp6bGUtY2FuY2VsJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLnB1enpsZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5tb2RhbE9wZW4gPSBmYWxzZTtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykgdGhpcy5jYi5vblBhdXNlRm9yTW9kYWwoZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbCgnYnRuLWVuZC1tZW51JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLmVuZE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5jYi5vblJldHVyblRvTWVudSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbCgnYnRuLWVuZC1yZXRyeScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5lbmRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY2Iub25SZXRyeSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbCgnYnRuLWVuZC1uZXh0JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLmVuZE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgY29uc3QgbmV4dElkeCA9ICh0aGlzLnNpbS5zY2VuYXJpb0luZGV4ICsgMSkgJSBTQ0VOQVJJT1MubGVuZ3RoO1xuICAgICAgdGhpcy5jYi5vblN0YXJ0U2NlbmFyaW8obmV4dElkeCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlTXV0ZUJ1dHRvbigpOiB2b2lkIHtcbiAgICB0aGlzLmVsKCdidG4tbXV0ZScpLnRleHRDb250ZW50ID0gdGhpcy5zb3VuZC5pc011dGVkKCkgPyAnU0ZYOiBPRkYnIDogJ1NGWDogT04nO1xuICB9XG5cbiAgcHVibGljIHJlbmRlclRpdGxlU2NlbmFyaW9zKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVHcmlkLmlubmVySFRNTCA9ICcnO1xuICAgIFNDRU5BUklPUy5mb3JFYWNoKChzYywgaWR4KSA9PiB7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjb25zdCBjbGVhcmVkID0gdGhpcy5zYXZlLmNvbXBsZXRlZFNjZW5hcmlvcy5pbmNsdWRlcyhzYy5pZCk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9IGBzY2VuYXJpby1jYXJkJHtpZHggPT09IHRoaXMuc2VsZWN0ZWRUaXRsZVNjZW5hcmlvID8gJyBzZWxlY3RlZCcgOiAnJ31gO1xuICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJzY2VuYXJpby1udW1cIj5cbiAgICAgICAgICA8c3Bhbj5NaXNzaW9uICR7aWR4ICsgMX08L3NwYW4+XG4gICAgICAgICAgPHNwYW4+JHtjbGVhcmVkID8gJ1x1MjcxMyBTQVZFRCcgOiAnJ308L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic2NlbmFyaW8tbmFtZVwiPiR7c2MubmFtZS5yZXBsYWNlKC9eXFxkK1xcLlxccyovLCAnJyl9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzY2VuYXJpby10YWdcIj4ke3NjLnNob3J0VGFnfTwvZGl2PlxuICAgICAgYDtcbiAgICAgIGNhcmQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgICB0aGlzLnNlbGVjdGVkVGl0bGVTY2VuYXJpbyA9IGlkeDtcbiAgICAgICAgdGhpcy5yZW5kZXJUaXRsZVNjZW5hcmlvcygpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLnRpdGxlR3JpZC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93VGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy5yZW5kZXJUaXRsZVNjZW5hcmlvcygpO1xuICAgIHRoaXMudGl0bGVTY3JlZW4uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy50b3BIdWQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5ib3R0b21IdWQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy53aXphcmRCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5mbGFyZUFsZXJ0LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZW5kTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5wdXp6bGVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93R2FtZXBsYXkoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZVNjcmVlbi5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVuZE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMucHV6emxlTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5mbGFyZUFsZXJ0LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudG9wSHVkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuYm90dG9tSHVkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgdGhpcy5lbCgnaHVkLW1pc3Npb24tdGl0bGUnKS50ZXh0Q29udGVudCA9IHRoaXMuc2ltLnNjZW5hcmlvLm5hbWU7XG4gICAgdGhpcy5lbCgnaHVkLW1pc3Npb24tZ29hbCcpLnRleHRDb250ZW50ID0gdGhpcy5zaW0uc2NlbmFyaW8uZ29hbFRleHQ7XG5cbiAgICBjb25zdCBtdWx0aU1vb24gPSB0aGlzLnNpbS5tb29ucy5sZW5ndGggPiAxO1xuICAgIHRoaXMuZWwoJ2J0bi1zd2l0Y2gtbW9vbicpLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFtdWx0aU1vb24pO1xuICAgIHRoaXMuZWwoJ2J0bi1zaGVwaGVyZCcpLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICF0aGlzLnNpbS5zY2VuYXJpby5kZWJyaXNFbmFibGVkKTtcblxuICAgIHRoaXMuc3luY1dhcnBCdXR0b25zKDEpO1xuICAgIHRoaXMuc2hvd25UdXRvcmlhbElkcy5jbGVhcigpO1xuICAgIHRoaXMuYWN0aXZlVHV0b3JpYWxJZHggPSAtMTtcbiAgICB0aGlzLndpemFyZEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcblxuICAgIC8vIFRyaWdnZXIgdHV0b3JpYWwgc3RhcnQgc3RlcCBpZiBwcmVzZW50IChub24tYmxvY2tpbmcgaW50ZXJhY3RpdmUgYmFubmVyKVxuICAgIHRoaXMudHJpZ2dlclR1dG9yaWFsKCdzdGFydCcpO1xuXG4gICAgLy8gRm9yIHNjZW5hcmlvcyAyKywgYXV0b21hdGljYWxseSBpbnRyb2R1Y2UgbmV3IGNvbmNlcHRzIHZpYSBlZHVjYXRpb25hbCBwb3B1cHNcbiAgICBpZiAodGhpcy5zaW0uc2NlbmFyaW9JbmRleCA+IDApIHtcbiAgICAgIGNvbnN0IHVuc2VlbiA9IHRoaXMuc2ltLnNjZW5hcmlvLmNvbmNlcHRzVG9JbnRyb2R1Y2UuZmlsdGVyKFxuICAgICAgICAoY2lkKSA9PiAhdGhpcy5zYXZlLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhjaWQpXG4gICAgICApO1xuICAgICAgaWYgKHVuc2Vlbi5sZW5ndGggPiAwKSB7XG4gICAgICAgIHRoaXMuY29uY2VwdFF1ZXVlID0gdW5zZWVuLnNsaWNlKDEpO1xuICAgICAgICB0aGlzLnNob3dDb25jZXB0UG9wdXAodW5zZWVuWzBdKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclR1dG9yaWFsKHRyaWdnZXI6IFR1dG9yaWFsU3RlcFsndHJpZ2dlciddKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcHMgPSB0aGlzLnNpbS5zY2VuYXJpby50dXRvcmlhbFN0ZXBzO1xuICAgIGlmICghc3RlcHMpIHJldHVybjtcbiAgICBjb25zdCBtYXRjaCA9IHN0ZXBzLmZpbmQoKHMpID0+IHMudHJpZ2dlciA9PT0gdHJpZ2dlciAmJiAhdGhpcy5zaG93blR1dG9yaWFsSWRzLmhhcyhzLmlkKSk7XG4gICAgaWYgKCFtYXRjaCkgcmV0dXJuO1xuICAgIHRoaXMuc2hvd25UdXRvcmlhbElkcy5hZGQobWF0Y2guaWQpO1xuICAgIHRoaXMuZWwoJ3dpemFyZC1zdGVwLXRhZycpLnRleHRDb250ZW50ID0gbWF0Y2gudGFnO1xuICAgIHRoaXMuZWwoJ3dpemFyZC1tc2cnKS50ZXh0Q29udGVudCA9IG1hdGNoLm1lc3NhZ2U7XG4gICAgdGhpcy53aXphcmRCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0NvbmNlcHRQb3B1cChjb25jZXB0SWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGVudHJ5ID0gZ2V0Q29uY2VwdEJ5SWQoY29uY2VwdElkKTtcbiAgICBpZiAoIWVudHJ5KSByZXR1cm47XG4gICAgdGhpcy5jYi5vbkNvbmNlcHRTZWVuKGNvbmNlcHRJZCk7XG4gICAgdGhpcy5lbCgnd2l6YXJkLXN0ZXAtdGFnJykudGV4dENvbnRlbnQgPSBgTkVXIENPTkNFUFQgXHUyMDIyICR7ZW50cnkudGVybS50b1VwcGVyQ2FzZSgpfWA7XG4gICAgdGhpcy5lbCgnd2l6YXJkLW1zZycpLnRleHRDb250ZW50ID0gZW50cnkucGxhaW5EZWZpbml0aW9uO1xuICAgIHRoaXMud2l6YXJkQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHNob3dUb2FzdChtc2c6IHN0cmluZywgdG9uZTogJ29rJyB8ICd3YXJuJyB8ICdkYW5nZXInID0gJ29rJywgZHVyYXRpb25NcyA9IDMwMDApOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0QmFubmVyLnRleHRDb250ZW50ID0gbXNnO1xuICAgIHRoaXMudG9hc3RCYW5uZXIuY2xhc3NOYW1lID0gYHRvYXN0LWJhbm5lciR7dG9uZSA9PT0gJ3dhcm4nID8gJyB3YXJuJyA6IHRvbmUgPT09ICdkYW5nZXInID8gJyBkYW5nZXInIDogJyd9YDtcbiAgICB0aGlzLnRvYXN0QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGlmICh0aGlzLnRvYXN0VGltZW91dCAhPT0gbnVsbCkgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZW91dCk7XG4gICAgdGhpcy50b2FzdFRpbWVvdXQgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnRvYXN0QmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy50b2FzdFRpbWVvdXQgPSBudWxsO1xuICAgIH0sIGR1cmF0aW9uTXMpO1xuICB9XG5cbiAgcHVibGljIHN5bmNXYXJwQnV0dG9ucyhhY3RpdmVXYXJwOiBudW1iZXIpOiB2b2lkIHtcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLndhcnAtYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBjb25zdCB3ID0gTnVtYmVyKGJ0bi5kYXRhc2V0LndhcnAgPz8gJzEnKTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB3ID09PSBhY3RpdmVXYXJwKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzeW5jKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgdGhpcy5lbCgnaHVkLXNjb3JlJykudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHRoaXMuc2ltLnNjb3JlKX1gO1xuICAgIGNvbnN0IGZ1ZWxQY3QgPSBNYXRoLnJvdW5kKCh0aGlzLnNpbS5mdWVsIC8gTWF0aC5tYXgodGhpcy5zaW0ubWF4RnVlbCwgMSkpICogMTAwKTtcbiAgICB0aGlzLmVsKCdodWQtZnVlbCcpLnRleHRDb250ZW50ID0gYCR7ZnVlbFBjdH0lYDtcbiAgICB0aGlzLmVsKCdodWQtZnVlbC1iYXInKS5zdHlsZS53aWR0aCA9IGAke2Z1ZWxQY3R9JWA7XG5cbiAgICBjb25zdCBzYXZlZCA9IHRoaXMuc2ltLm1vb25zLmZpbHRlcigobSkgPT4gbS5zdGF0dXMgPT09ICdwbG9vbmV0JykubGVuZ3RoO1xuICAgIHRoaXMuZWwoJ2h1ZC1wbG9vbmV0cycpLnRleHRDb250ZW50ID0gYCR7c2F2ZWR9LyR7dGhpcy5zaW0ubW9vbnMubGVuZ3RofWA7XG5cbiAgICAvLyBTaGVwaGVyZCBidXR0b24gYmFkZ2VcbiAgICBpZiAodGhpcy5zaW0uc2NlbmFyaW8uZGVicmlzRW5hYmxlZCkge1xuICAgICAgY29uc3QgZnJlZURlYnJpcyA9IHRoaXMuc2ltLmdldFVuc2hlcGhlcmRlZERlYnJpc0NvdW50KCk7XG4gICAgICBjb25zdCBidG4gPSB0aGlzLmVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXNoZXBoZXJkJyk7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBmcmVlRGVicmlzID4gMCA/IGBTaGVwaGVyZCAoJHtmcmVlRGVicmlzfSlgIDogJ1JpbmdzIEZvcm1lZCc7XG4gICAgICBidG4uZGlzYWJsZWQgPSBmcmVlRGVicmlzID09PSAwO1xuICAgIH1cblxuICAgIC8vIFNvbGFyIGZsYXJlIG9mZmxpbmUgYmFyXG4gICAgdGhpcy5mbGFyZUFsZXJ0LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICF0aGlzLnNpbS5mbGFyZS5zZW5zb3JzT2ZmbGluZSk7XG5cbiAgICAvLyBUZWxlbWV0cnkgY2FyZCBmb3Igc2VsZWN0ZWQgbW9vblxuICAgIGNvbnN0IG1vb24gPSB0aGlzLnNpbS5nZXRTZWxlY3RlZE1vb24oKTtcbiAgICBpZiAobW9vbikge1xuICAgICAgdGhpcy5lbCgndGVsZS1tb29uLW5hbWUnKS50ZXh0Q29udGVudCA9IG1vb24ubmFtZTtcbiAgICAgIGNvbnN0IGJhZGdlID0gdGhpcy5lbCgndGVsZS1zdGF0dXMnKTtcbiAgICAgIGJhZGdlLmNsYXNzTmFtZSA9IGBzdGF0dXMtYmFkZ2UgJHttb29uLnN0YXR1c31gO1xuICAgICAgaWYgKG1vb24uc3RhdHVzID09PSAnYm91bmQnKSBiYWRnZS50ZXh0Q29udGVudCA9ICdCT1VORCBUTyBHSUFOVCc7XG4gICAgICBlbHNlIGlmIChtb29uLnN0YXR1cyA9PT0gJ2VzY2FwaW5nJykgYmFkZ2UudGV4dENvbnRlbnQgPSAnRVNDQVBJTkcgTU9PTic7XG4gICAgICBlbHNlIGlmIChtb29uLnN0YXR1cyA9PT0gJ3N0YWJpbGl6aW5nJykgYmFkZ2UudGV4dENvbnRlbnQgPSAnTE9DS0lORyBPUkJJVCc7XG4gICAgICBlbHNlIGlmIChtb29uLnN0YXR1cyA9PT0gJ3Bsb29uZXQnKSBiYWRnZS50ZXh0Q29udGVudCA9ICdQTE9PTkVUIFNBVkVEISc7XG4gICAgICBlbHNlIGJhZGdlLnRleHRDb250ZW50ID0gJ0xPU1QnO1xuXG4gICAgICBjb25zdCBzbWFBVSA9IG1vb24uZWxlbWVudHMuaXNCb3VuZFRvU3RhciA/IChtb29uLmVsZW1lbnRzLnNlbWlNYWpvckF4aXMgLyAyODApLnRvRml4ZWQoMikgKyAnIEFVJyA6ICdFU0NBUEUnO1xuICAgICAgdGhpcy5lbCgndGVsZS1zbWEnKS50ZXh0Q29udGVudCA9IHRoaXMuc2ltLmZsYXJlLnNlbnNvcnNPZmZsaW5lID8gJy0tLScgOiBzbWFBVTtcbiAgICAgIHRoaXMuZWwoJ3RlbGUtZWNjJykudGV4dENvbnRlbnQgPSB0aGlzLnNpbS5mbGFyZS5zZW5zb3JzT2ZmbGluZSA/ICctLS0nIDogbW9vbi5lbGVtZW50cy5lY2NlbnRyaWNpdHkudG9GaXhlZCgyKTtcbiAgICAgIHRoaXMuZWwoJ3RlbGUtaGlsbCcpLnRleHRDb250ZW50ID0gYCR7bW9vbi5lbGVtZW50cy5oaWxsUmF0aW8udG9GaXhlZCgyKX1cdTAwRDcgUl9IYDtcbiAgICAgIHRoaXMuZWwoJ3RlbGUtcmluZ3MnKS50ZXh0Q29udGVudCA9IGAke3RoaXMuc2ltLnJpbmdzU2hlcGhlcmRlZH1gO1xuXG4gICAgICBjb25zdCBsb2NrUGN0ID0gTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKChtb29uLmxvY2tUaW1lciAvIE1hdGgubWF4KG1vb24ubG9ja1JlcXVpcmVkLCAwLjEpKSAqIDEwMCkpO1xuICAgICAgdGhpcy5lbCgndGVsZS1sb2NrLWJhcicpLnN0eWxlLndpZHRoID0gYCR7bG9ja1BjdH0lYDtcblxuICAgICAgY29uc3QgaGludCA9IHRoaXMuZWwoJ3RlbGUtaGludCcpO1xuICAgICAgaWYgKG1vb24uc3RhdHVzID09PSAncGxvb25ldCcpIHtcbiAgICAgICAgaGludC50ZXh0Q29udGVudCA9ICdTdGFibGUgUGxvb25ldCBvcmJpdCBsb2NrZWQhIEluZGVwZW5kZW50IHdvcmxkIGJvcm4uJztcbiAgICAgIH0gZWxzZSBpZiAobW9vbi5zdGF0dXMgPT09ICdzdGFiaWxpemluZycpIHtcbiAgICAgICAgaGludC50ZXh0Q29udGVudCA9IGBIb2xkIHN0ZWFkeSBpbiB0aGUgZ3JlZW4gem9uZSEgT3JiaXRhbCBsb2NrOiAke2xvY2tQY3R9JWA7XG4gICAgICB9IGVsc2UgaWYgKG1vb24uc3RhdHVzID09PSAnYm91bmQnKSB7XG4gICAgICAgIGhpbnQudGV4dENvbnRlbnQgPSAnSW5zaWRlIEhpbGwgU3BoZXJlLiBXYWl0IGZvciBtaWdyYXRpb24gc2hyaW5rIG9yIGJ1cm4gK3YgUHJvZ3JhZGUuJztcbiAgICAgIH0gZWxzZSBpZiAobW9vbi5lbGVtZW50cy5lY2NlbnRyaWNpdHkgPiB0aGlzLnNpbS5zY2VuYXJpby50YXJnZXRNYXhFY2NlbnRyaWNpdHkpIHtcbiAgICAgICAgaGludC50ZXh0Q29udGVudCA9IGBPcmJpdCBzdHJldGNoZWQgKGU9JHttb29uLmVsZW1lbnRzLmVjY2VudHJpY2l0eS50b0ZpeGVkKDIpfSkuIFNtb290aCBpdCBiZWxvdyAke3RoaXMuc2ltLnNjZW5hcmlvLnRhcmdldE1heEVjY2VudHJpY2l0eX0hYDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGhpbnQudGV4dENvbnRlbnQgPSAnU3RlZXIgaW50byB0aGUgZ3JlZW4gUGxvb25ldCBab25lIHRvIGJlZ2luIG9yYml0YWwgbG9jay4nO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzaG93RW5kU2NyZWVuKHZpY3Rvcnk6IGJvb2xlYW4sIHJlYXNvbj86IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuZmxhcmVBbGVydC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnB1enpsZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMud2l6YXJkQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuXG4gICAgY29uc3QgdGFnID0gdGhpcy5lbCgnZW5kLXRhZycpO1xuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5lbCgnZW5kLXRpdGxlJyk7XG4gICAgY29uc3QgYm9keSA9IHRoaXMuZWwoJ2VuZC1ib2R5Jyk7XG4gICAgY29uc3Qgc3RhdHMgPSB0aGlzLmVsKCdlbmQtc3RhdHMnKTtcbiAgICBjb25zdCBuZXh0QnRuID0gdGhpcy5lbCgnYnRuLWVuZC1uZXh0Jyk7XG5cbiAgICBpZiAodmljdG9yeSkge1xuICAgICAgdGFnLnRleHRDb250ZW50ID0gJ01JU1NJT04gQUNDT01QTElTSEVEIFx1MjAyMiBQTE9PTkVUIEJPUk4nO1xuICAgICAgdGFnLnN0eWxlLmNvbG9yID0gJ3ZhcigtLWVtZXJhbGQpJztcbiAgICAgIHRpdGxlLnRleHRDb250ZW50ID0gYCR7dGhpcy5zaW0uc2NlbmFyaW8ubmFtZX0gQ29tcGxldGUhYDtcbiAgICAgIGJvZHkudGV4dENvbnRlbnQgPVxuICAgICAgICAnT3V0c3RhbmRpbmcgYXN0cm9keW5hbWljcyEgWW91IGd1aWRlZCB0aGUgZXNjYXBpbmcgZXhvbW9vbihzKSBwYXN0IHRoZSBzaHJpbmtpbmcgSGlsbCBTcGhlcmUgb250byBhIHNhZmUsIGxvdy1lY2NlbnRyaWNpdHkgUGxvb25ldCBvcmJpdC4nO1xuICAgICAgbmV4dEJ0bi5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIG5leHRCdG4udGV4dENvbnRlbnQgPVxuICAgICAgICB0aGlzLnNpbS5zY2VuYXJpb0luZGV4IDwgU0NFTkFSSU9TLmxlbmd0aCAtIDEgPyAnTmV4dCBTY2VuYXJpbyBcdTIxOTInIDogJ1BsYXkgU2NlbmFyaW8gMSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRhZy50ZXh0Q29udGVudCA9ICdPUkJJVEFMIExPU1MgXHUyMDIyIFNJTVVMQVRJT04gRU5ERUQnO1xuICAgICAgdGFnLnN0eWxlLmNvbG9yID0gJ3ZhcigtLWNvcmFsKSc7XG4gICAgICB0aXRsZS50ZXh0Q29udGVudCA9ICdNb29uIExvc3QgZnJvbSBTYWZlIE9yYml0JztcbiAgICAgIGJvZHkudGV4dENvbnRlbnQgPSByZWFzb24gfHwgJ1RoZSBtb29uIGRyaWZ0ZWQgb3V0IG9mIHRoZSBzYWZlIHpvbmUuJztcbiAgICAgIG5leHRCdG4uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgc3RhdHMuaW5uZXJIVE1MID0gYFxuICAgICAgPHN0cm9uZz5TY2llbmNlIFNjb3JlOjwvc3Ryb25nPiAke01hdGgucm91bmQodGhpcy5zaW0uc2NvcmUpfSBwdHMgJm5ic3A7fCZuYnNwO1xuICAgICAgPHN0cm9uZz5SZW1haW5pbmcgXHUwMzk0diBGdWVsOjwvc3Ryb25nPiAke01hdGgucm91bmQodGhpcy5zaW0uZnVlbCl9LyR7dGhpcy5zaW0ubWF4RnVlbH08YnIvPlxuICAgICAgPHN0cm9uZz5HcmF2aXR5IEFzc2lzdHM6PC9zdHJvbmc+ICR7dGhpcy5zaW0uZmx5YnlzQ29tcGxldGVkfSAmbmJzcDt8Jm5ic3A7XG4gICAgICA8c3Ryb25nPlJpbmdzIFNoZXBoZXJkZWQ6PC9zdHJvbmc+ICR7dGhpcy5zaW0ucmluZ3NTaGVwaGVyZGVkfSAmbmJzcDt8Jm5ic3A7XG4gICAgICA8c3Ryb25nPlNlbnNvciBSZWJvb3RzOjwvc3Ryb25nPiAke3RoaXMuc2ltLnB1enpsZXNTb2x2ZWR9XG4gICAgYDtcblxuICAgIHRoaXMuZW5kTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgb3Blbkdsb3NzYXJ5KCk6IHZvaWQge1xuICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1vZGFsT3BlbiA9IHRydWU7XG4gICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB0aGlzLmNiLm9uUGF1c2VGb3JNb2RhbCh0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9wdWxhdGVHbG9zc2FyeSgpOiB2b2lkIHtcbiAgICBjb25zdCBsaXN0ID0gdGhpcy5lbCgnZ2xvc3NhcnktbGlzdCcpO1xuICAgIGxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBjIG9mIEdMT1NTQVJZX0NPTkNFUFRTKSB7XG4gICAgICBjb25zdCBkaXYgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGRpdi5jbGFzc05hbWUgPSAnZ2xvc3NhcnktZW50cnknO1xuICAgICAgZGl2LmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LXRlcm1cIj4ke2MudGVybX08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWRlZlwiPiR7Yy5wbGFpbkRlZmluaXRpb259PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1kZWZcIiBzdHlsZT1cImNvbG9yOnZhcigtLWN5YW4pOyBtYXJnaW4tdG9wOjRweDsgZm9udC1zaXplOjEyLjVweDtcIj4ke2MucmVhbFdvcmxkQ29ubmVjdGlvbn08L2Rpdj5cbiAgICAgIGA7XG4gICAgICBsaXN0LmFwcGVuZENoaWxkKGRpdik7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIG9wZW5EaWFnbm9zdGljUHV6emxlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zaW0uZmxhcmUuc2Vuc29yc09mZmxpbmUpIHJldHVybjtcbiAgICBjb25zdCBraW5kczogUHV6emxlS2luZFtdID0gWydmcmVxdWVuY3knLCAnbm9kZXMnLCAnYW50ZW5uYSddO1xuICAgIGNvbnN0IGtpbmQgPSBraW5kc1t0aGlzLnB1enpsZUNvdW50ZXIgJSBraW5kcy5sZW5ndGhdO1xuICAgIHRoaXMucHV6emxlQ291bnRlciArPSAxO1xuXG4gICAgdGhpcy5tb2RhbE9wZW4gPSB0cnVlO1xuICAgIHRoaXMuY2Iub25QYXVzZUZvck1vZGFsKHRydWUpO1xuICAgIHRoaXMucHV6emxlTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuZWwoJ3B1enpsZS10aXRsZScpO1xuICAgIGNvbnN0IGRlc2MgPSB0aGlzLmVsKCdwdXp6bGUtZGVzYycpO1xuICAgIGNvbnN0IGNvbnRlbnQgPSB0aGlzLmVsKCdwdXp6bGUtY29udGVudCcpO1xuICAgIGNvbnRlbnQuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBpZiAoa2luZCA9PT0gJ2ZyZXF1ZW5jeScpIHtcbiAgICAgIHRpdGxlLnRleHRDb250ZW50ID0gJ1JhZGlvIEZyZXF1ZW5jeSBDYWxpYnJhdGlvbic7XG4gICAgICBkZXNjLnRleHRDb250ZW50ID1cbiAgICAgICAgJ1RoZSBzb2xhciBmbGFyZSBzaGlmdGVkIG91ciB0ZWxlbWV0cnkgcmVjZWl2ZXIuIFR1bmUgdGhlIGFtYmVyIGNhcnJpZXIgd2F2ZSBpbnRvIHRoZSBncmVlbiB0YXJnZXQgYmFuZCB0byByZXN0b3JlIG9yYml0IHByZWRpY3Rpb24hJztcbiAgICAgIGNvbnN0IHRhcmdldE1pbiA9IDU2O1xuICAgICAgY29uc3QgdGFyZ2V0TWF4ID0gNzY7XG4gICAgICBsZXQgY3VycmVudCA9IDIyO1xuXG4gICAgICBjb25zdCBiYXIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGJhci5jbGFzc05hbWUgPSAnZnJlcS1iYXInO1xuICAgICAgY29uc3QgdGFyZ2V0RWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHRhcmdldEVsLmNsYXNzTmFtZSA9ICdmcmVxLXRhcmdldCc7XG4gICAgICB0YXJnZXRFbC5zdHlsZS5sZWZ0ID0gYCR7dGFyZ2V0TWlufSVgO1xuICAgICAgdGFyZ2V0RWwuc3R5bGUud2lkdGggPSBgJHt0YXJnZXRNYXggLSB0YXJnZXRNaW59JWA7XG4gICAgICBjb25zdCBjdXJzb3JFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY3Vyc29yRWwuY2xhc3NOYW1lID0gJ2ZyZXEtY3Vyc29yJztcbiAgICAgIGN1cnNvckVsLnN0eWxlLmxlZnQgPSBgJHtjdXJyZW50fSVgO1xuICAgICAgYmFyLmFwcGVuZENoaWxkKHRhcmdldEVsKTtcbiAgICAgIGJhci5hcHBlbmRDaGlsZChjdXJzb3JFbCk7XG5cbiAgICAgIGNvbnN0IHJlYWRvdXQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHJlYWRvdXQuc3R5bGUuZm9udEZhbWlseSA9ICd2YXIoLS1mb250LW1vbm8pJztcbiAgICAgIHJlYWRvdXQuc3R5bGUuZm9udFNpemUgPSAnMTNweCc7XG4gICAgICByZWFkb3V0LnN0eWxlLnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgcmVhZG91dC50ZXh0Q29udGVudCA9IGBDYXJyaWVyOiAke2N1cnJlbnR9IE1IeiAgfCAgVGFyZ2V0OiAke3RhcmdldE1pbn1cdTIwMTMke3RhcmdldE1heH0gTUh6YDtcblxuICAgICAgY29uc3QgY29udHJvbHMgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNvbnRyb2xzLnN0eWxlLmRpc3BsYXkgPSAnZmxleCc7XG4gICAgICBjb250cm9scy5zdHlsZS5nYXAgPSAnOHB4JztcbiAgICAgIGNvbnRyb2xzLnN0eWxlLmp1c3RpZnlDb250ZW50ID0gJ2NlbnRlcic7XG5cbiAgICAgIGNvbnN0IHNoaWZ0ID0gKGRlbHRhOiBudW1iZXIpID0+IHtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgICBjdXJyZW50ID0gTWF0aC5tYXgoNSwgTWF0aC5taW4oOTUsIGN1cnJlbnQgKyBkZWx0YSkpO1xuICAgICAgICBjdXJzb3JFbC5zdHlsZS5sZWZ0ID0gYCR7Y3VycmVudH0lYDtcbiAgICAgICAgcmVhZG91dC50ZXh0Q29udGVudCA9IGBDYXJyaWVyOiAke2N1cnJlbnR9IE1IeiAgfCAgVGFyZ2V0OiAke3RhcmdldE1pbn1cdTIwMTMke3RhcmdldE1heH0gTUh6YDtcbiAgICAgIH07XG5cbiAgICAgIGNvbnN0IGJ0bkRvd24gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bkRvd24uY2xhc3NOYW1lID0gJ2J0biBidG4tc20nO1xuICAgICAgYnRuRG93bi50ZXh0Q29udGVudCA9ICctMTIgTUh6JztcbiAgICAgIGJ0bkRvd24ub25jbGljayA9ICgpID0+IHNoaWZ0KC0xMik7XG5cbiAgICAgIGNvbnN0IGJ0blVwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG5VcC5jbGFzc05hbWUgPSAnYnRuIGJ0bi1zbSc7XG4gICAgICBidG5VcC50ZXh0Q29udGVudCA9ICcrMTUgTUh6JztcbiAgICAgIGJ0blVwLm9uY2xpY2sgPSAoKSA9PiBzaGlmdCgxNSk7XG5cbiAgICAgIGNvbnN0IGJ0bkxvY2sgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bkxvY2suY2xhc3NOYW1lID0gJ2J0biBidG4tc20gYnRuLWVtZXJhbGQnO1xuICAgICAgYnRuTG9jay50ZXh0Q29udGVudCA9ICdMb2NrIFNpZ25hbCc7XG4gICAgICBidG5Mb2NrLm9uY2xpY2sgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50ID49IHRhcmdldE1pbiAmJiBjdXJyZW50IDw9IHRhcmdldE1heCkge1xuICAgICAgICAgIHRoaXMuY29tcGxldGVQdXp6bGUoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnNvdW5kLnBsYXkoJ3B1enpsZV9mYWlsJyk7XG4gICAgICAgICAgdGhpcy5zaG93VG9hc3QoJ0FkanVzdCBjYXJyaWVyIGludG8gdGhlIGdyZWVuIGJhbmQgZmlyc3QhJywgJ3dhcm4nLCAxODAwKTtcbiAgICAgICAgfVxuICAgICAgfTtcblxuICAgICAgY29udHJvbHMuYXBwZW5kKGJ0bkRvd24sIGJ0blVwLCBidG5Mb2NrKTtcbiAgICAgIGNvbnRlbnQuYXBwZW5kKGJhciwgcmVhZG91dCwgY29udHJvbHMpO1xuICAgIH0gZWxzZSBpZiAoa2luZCA9PT0gJ25vZGVzJykge1xuICAgICAgdGl0bGUudGV4dENvbnRlbnQgPSAnUG93ZXIgQnVzIFJvdXRpbmcnO1xuICAgICAgZGVzYy50ZXh0Q29udGVudCA9XG4gICAgICAgICdTb2xhciByYWRpYXRpb24gdHJpcHBlZCB0aGUgb2JzZXJ2YXRvcnkgcmVsYXlzLiBUb2dnbGUgYWxsIDMgc2Vuc29yIHBvd2VyIGJ1c2VzIHRvIE9OTElORSB0byByZWJvb3Qgb3JiaXRhbCB0cmFja2luZy4nO1xuICAgICAgY29uc3Qgc3RhdGVzID0gW2ZhbHNlLCB0cnVlLCBmYWxzZV07XG4gICAgICBjb25zdCBuYW1lcyA9IFsnR1lSTy1BJywgJ09QVElDLUInLCAnTkFWLUMnXTtcblxuICAgICAgY29uc3QgZ3JpZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgZ3JpZC5jbGFzc05hbWUgPSAnbm9kZS1ncmlkJztcblxuICAgICAgY29uc3QgcmVuZGVyTm9kZXMgPSAoKSA9PiB7XG4gICAgICAgIGdyaWQuaW5uZXJIVE1MID0gJyc7XG4gICAgICAgIHN0YXRlcy5mb3JFYWNoKChvbiwgaSkgPT4ge1xuICAgICAgICAgIGNvbnN0IGIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgICBiLmNsYXNzTmFtZSA9IGBwb3dlci1ub2RlJHtvbiA/ICcgb24nIDogJyd9YDtcbiAgICAgICAgICBiLmlubmVySFRNTCA9IGA8c3Bhbj4ke25hbWVzW2ldfTwvc3Bhbj48c3BhbiBzdHlsZT1cImZvbnQtc2l6ZToxMXB4O1wiPiR7b24gPyAnT05MSU5FJyA6ICdPRkZMSU5FJ308L3NwYW4+YDtcbiAgICAgICAgICBiLm9uY2xpY2sgPSAoKSA9PiB7XG4gICAgICAgICAgICB0aGlzLnNvdW5kLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICAgICAgICBzdGF0ZXNbaV0gPSAhc3RhdGVzW2ldO1xuICAgICAgICAgICAgcmVuZGVyTm9kZXMoKTtcbiAgICAgICAgICAgIGlmIChzdGF0ZXMuZXZlcnkoQm9vbGVhbikpIHtcbiAgICAgICAgICAgICAgdGhpcy5jb21wbGV0ZVB1enpsZSgpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH07XG4gICAgICAgICAgZ3JpZC5hcHBlbmRDaGlsZChiKTtcbiAgICAgICAgfSk7XG4gICAgICB9O1xuXG4gICAgICByZW5kZXJOb2RlcygpO1xuICAgICAgY29udGVudC5hcHBlbmRDaGlsZChncmlkKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGl0bGUudGV4dENvbnRlbnQgPSAnRGVlcC1TcGFjZSBBbnRlbm5hIEFsaWdubWVudCc7XG4gICAgICBkZXNjLnRleHRDb250ZW50ID1cbiAgICAgICAgJ1JlLWFsaWduIHRoZSBkaXNoIGF6aW11dGggdG8gMTgwXHUwMEIwIChwb2ludGluZyBhd2F5IGZyb20gdGhlIHNvbGFyIGZsYXJlKSBzbyBvdXIgb3JiaXRhbCBjb21wdXRlciBjbGVhcnMgc3RhdGljLic7XG4gICAgICBsZXQgZGVnID0gOTA7XG4gICAgICBjb25zdCByZWFkb3V0ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICByZWFkb3V0LnN0eWxlLmZvbnRGYW1pbHkgPSAndmFyKC0tZm9udC1tb25vKSc7XG4gICAgICByZWFkb3V0LnN0eWxlLmZvbnRTaXplID0gJzE4cHgnO1xuICAgICAgcmVhZG91dC5zdHlsZS50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIHJlYWRvdXQuc3R5bGUuY29sb3IgPSAndmFyKC0tYW1iZXIpJztcbiAgICAgIHJlYWRvdXQudGV4dENvbnRlbnQgPSBgRGlzaCBBemltdXRoOiAke2RlZ31cdTAwQjAgIChUYXJnZXQ6IDE4MFx1MDBCMClgO1xuXG4gICAgICBjb25zdCByb3cgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHJvdy5zdHlsZS5kaXNwbGF5ID0gJ2ZsZXgnO1xuICAgICAgcm93LnN0eWxlLmdhcCA9ICc4cHgnO1xuICAgICAgcm93LnN0eWxlLmp1c3RpZnlDb250ZW50ID0gJ2NlbnRlcic7XG5cbiAgICAgIGNvbnN0IHJvdGF0ZSA9IChkOiBudW1iZXIpID0+IHtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgICBkZWcgPSAoZGVnICsgZCArIDM2MCkgJSAzNjA7XG4gICAgICAgIHJlYWRvdXQudGV4dENvbnRlbnQgPSBgRGlzaCBBemltdXRoOiAke2RlZ31cdTAwQjAgIChUYXJnZXQ6IDE4MFx1MDBCMClgO1xuICAgICAgICBpZiAoZGVnID09PSAxODApIHtcbiAgICAgICAgICB0aGlzLmNvbXBsZXRlUHV6emxlKCk7XG4gICAgICAgIH1cbiAgICAgIH07XG5cbiAgICAgIGNvbnN0IGIxID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBiMS5jbGFzc05hbWUgPSAnYnRuIGJ0bi1zbSc7XG4gICAgICBiMS50ZXh0Q29udGVudCA9ICdcdTIxQkEgLTQ1XHUwMEIwJztcbiAgICAgIGIxLm9uY2xpY2sgPSAoKSA9PiByb3RhdGUoLTQ1KTtcblxuICAgICAgY29uc3QgYjIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGIyLmNsYXNzTmFtZSA9ICdidG4gYnRuLXNtJztcbiAgICAgIGIyLnRleHRDb250ZW50ID0gJ1x1MjFCQiArNDVcdTAwQjAnO1xuICAgICAgYjIub25jbGljayA9ICgpID0+IHJvdGF0ZSg0NSk7XG5cbiAgICAgIHJvdy5hcHBlbmQoYjEsIGIyKTtcbiAgICAgIGNvbnRlbnQuYXBwZW5kKHJlYWRvdXQsIHJvdyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZVB1enpsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNvdW5kLnBsYXkoJ3B1enpsZV9vaycpO1xuICAgIHRoaXMucHV6emxlTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbE9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLmNiLm9uU29sdmVQdXp6bGUoKTtcbiAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuY2Iub25QYXVzZUZvck1vZGFsKGZhbHNlKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaXNNb2RhbE9wZW4oKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubW9kYWxPcGVuO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMsWUFBWSxTQUFTLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDdEQsWUFBSSxPQUFPLE9BQU8sWUFBWTtBQUM1QixnQkFBTSxJQUFJLFVBQVUsaUNBQWlDO0FBQUEsUUFDdkQ7QUFFQSxZQUFJLFdBQVcsSUFBSSxHQUFHLElBQUksV0FBVyxTQUFTLElBQUksR0FDOUMsTUFBTSxTQUFTLFNBQVMsUUFBUTtBQUVwQyxZQUFJLENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRyxTQUFRLFFBQVEsR0FBRyxJQUFJLFVBQVUsUUFBUTtBQUFBLGlCQUMzRCxDQUFDLFFBQVEsUUFBUSxHQUFHLEVBQUUsR0FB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
