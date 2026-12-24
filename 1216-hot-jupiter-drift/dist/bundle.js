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

  // src/audio/soundController.ts
  var SoundController = class {
    audio;
    loaded = false;
    bgmStarted = false;
    humOsc = null;
    humGain = null;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.62,
        muteStorageKey: "hot_jupiter_drift_muted",
        defaultSfxMinGapMs: 65
      });
    }
    async unlockAndStart() {
      this.audio.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.audio.load({
          bgm: "assets/audio/bgm_orbital.mp3",
          click: "assets/audio/sfx_click.wav",
          popup: "assets/audio/sfx_popup.wav",
          scatter: "assets/audio/sfx_scatter.wav",
          eject: "assets/audio/sfx_eject.wav",
          halt: "assets/audio/sfx_halt.wav"
        });
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
        this.initMigrationHum();
      }
    }
    initMigrationHum() {
      const ctx = this.audio.context;
      const dest = this.audio.sfxGain;
      if (!ctx || !dest || this.humOsc) return;
      try {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value = 68;
        filter.type = "lowpass";
        filter.frequency.value = 180;
        gain.gain.value = 0;
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(dest);
        osc.start();
        this.humOsc = osc;
        this.humGain = gain;
      } catch {
      }
    }
    updateMigrationHum(migrationRate, active) {
      if (!this.humGain || !this.humOsc || !this.audio.context) return;
      const now = this.audio.context.currentTime;
      const targetGain = active ? Math.min(0.08, migrationRate * 0.16) : 0;
      const targetFreq = 62 + Math.min(48, migrationRate * 75);
      this.humGain.gain.setTargetAtTime(targetGain, now, 0.18);
      this.humOsc.frequency.setTargetAtTime(targetFreq, now, 0.2);
    }
    playClick() {
      if (!this.loaded) return;
      this.audio.playSfx("click", { volume: 0.45, jitter: 0.04 });
    }
    playPopup() {
      if (!this.loaded) return;
      this.audio.playSfx("popup", { volume: 0.55 });
    }
    playScatter(ejected) {
      if (!this.loaded) return;
      this.audio.playSfx(ejected ? "eject" : "scatter", { volume: 0.65, jitter: 0.06 });
    }
    playHalt() {
      if (!this.loaded) return;
      this.audio.playSfx("halt", { volume: 0.65 });
    }
    toggleMute() {
      const next = this.audio.toggleMute();
      return next;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      try {
        this.humOsc?.stop();
      } catch {
      }
      this.humOsc = null;
      this.humGain = null;
      this.audio.dispose();
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/sim/orbitalPhysics.ts
  var WORLD_MAX_AU = 8.4;
  var FROST_LINE_AU = 2.7;
  var INNER_CAVITY_AU = 0.058;
  var DISK_OUTER_AU = 5.9;
  var KOZAI_CRITICAL_DEG = 39.2;
  var PRESET_CONFIGS = {
    gentle: {
      viscosity: 78,
      binaryEnabled: false,
      binaryTiltDeg: 15,
      label: "Gentle Halt"
    },
    bowling: {
      viscosity: 14,
      binaryEnabled: true,
      binaryTiltDeg: 74,
      label: "Bowling Ball"
    },
    custom: {
      viscosity: 48,
      binaryEnabled: true,
      binaryTiltDeg: 45,
      label: "Custom Lab"
    }
  };
  function solveKepler(M, e) {
    const mNorm = (M % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    let E = e < 0.8 ? mNorm : Math.PI;
    for (let i = 0; i < 6; i++) {
      const f = E - e * Math.sin(E) - mNorm;
      const fp = 1 - e * Math.cos(E);
      E -= f / Math.max(fp, 0.05);
    }
    return E;
  }
  function elementsToPosition(a, e, omega, M) {
    const E = solveKepler(M, e);
    const cosE = Math.cos(E);
    const sinE = Math.sin(E);
    const sqrtOneMinusE2 = Math.sqrt(Math.max(1e-4, 1 - e * e));
    const xOrb = a * (cosE - e);
    const yOrb = a * sqrtOneMinusE2 * sinE;
    const cosW = Math.cos(omega);
    const sinW = Math.sin(omega);
    const x = xOrb * cosW - yOrb * sinW;
    const y = xOrb * sinW + yOrb * cosW;
    return { x, y, r: Math.hypot(x, y) };
  }
  var OrbitalSimulation = class {
    events = new eventemitter3_default();
    timeMyr = 0;
    diskAngle = 0;
    params;
    giant;
    rocky = [];
    binary;
    shockwaves = [];
    sparks = [];
    log = [];
    discoveredConcepts = /* @__PURE__ */ new Set();
    nextLogId = 1;
    trailTimer = 0;
    type2Triggered = false;
    kozaiTriggered = false;
    scatterTriggered = false;
    constructor(initialPreset = "gentle") {
      const cfg = PRESET_CONFIGS[initialPreset];
      this.params = {
        viscosity: cfg.viscosity,
        binaryEnabled: cfg.binaryEnabled,
        binaryTiltDeg: cfg.binaryTiltDeg,
        speed: 1,
        paused: false,
        preset: initialPreset
      };
      this.reset(initialPreset, false);
    }
    reset(preset, clearDiscovered = false) {
      if (preset) {
        const cfg = PRESET_CONFIGS[preset];
        this.params.preset = preset;
        this.params.viscosity = cfg.viscosity;
        this.params.binaryEnabled = cfg.binaryEnabled;
        this.params.binaryTiltDeg = cfg.binaryTiltDeg;
      }
      if (clearDiscovered) {
        this.discoveredConcepts.clear();
      }
      this.timeMyr = 0;
      this.trailTimer = 0;
      this.shockwaves = [];
      this.sparks = [];
      this.log = [];
      this.type2Triggered = false;
      this.kozaiTriggered = false;
      this.scatterTriggered = false;
      const giantPos = elementsToPosition(4.65, 0.03, 0.3, 0.9);
      this.giant = {
        name: "Hyperion-J",
        a: 4.65,
        e: 0.03,
        omega: 0.3,
        meanAnomaly: 0.9,
        x: giantPos.x,
        y: giantPos.y,
        vx: 0,
        vy: 0,
        haltedAtEdge: false,
        crossedFrostLine: false,
        isHotJupiter: false,
        heat: 0,
        migrationRate: 0,
        kozaiPhase: 0,
        trail: []
      };
      const rockyDefs = [
        { id: "pyra", name: "Pyra", a: 0.48, M: 0.6, color: "#f08c55", accent: "#ffd2a8", radiusPx: 5.2 },
        { id: "gaia", name: "Gaia-Prime", a: 1.04, M: 2.7, color: "#4ecdc4", accent: "#b8f7f0", radiusPx: 6.4 },
        { id: "ares", name: "Ares-IV", a: 1.68, M: 4.5, color: "#e06c58", accent: "#ffb29f", radiusPx: 5.5 }
      ];
      this.rocky = rockyDefs.map((d) => {
        const pos = elementsToPosition(d.a, 0.02, 0, d.M);
        return {
          id: d.id,
          name: d.name,
          color: d.color,
          accentColor: d.accent,
          radiusPx: d.radiusPx,
          a: d.a,
          e: 0.02,
          omega: 0,
          meanAnomaly: d.M,
          x: pos.x,
          y: pos.y,
          vx: 0,
          vy: 0,
          status: "stable",
          initialA: d.a,
          encounterCooldown: 0,
          trail: [],
          heat: 0
        };
      });
      this.binary = {
        name: "Solis-B",
        a: 7.55,
        meanAnomaly: 5.3,
        x: 7.55 * Math.cos(5.3),
        y: 7.55 * Math.sin(5.3),
        tiltDeg: this.params.binaryTiltDeg,
        enabled: this.params.binaryEnabled
      };
      this.addLog(
        "Observatory Online",
        `Tracking Hyperion-J at 4.65 AU (${PRESET_CONFIGS[this.params.preset].label}).`,
        "info"
      );
    }
    setViscosity(val) {
      this.params.viscosity = Math.max(0, Math.min(100, Math.round(val)));
    }
    setBinary(enabled, tiltDeg) {
      this.params.binaryEnabled = enabled;
      this.binary.enabled = enabled;
      if (typeof tiltDeg === "number") {
        this.params.binaryTiltDeg = Math.max(0, Math.min(85, Math.round(tiltDeg)));
        this.binary.tiltDeg = this.params.binaryTiltDeg;
      }
    }
    setSpeed(speed) {
      this.params.speed = speed;
    }
    addLog(title, detail, kind) {
      const entry = {
        id: this.nextLogId++,
        timeMyr: this.timeMyr,
        title,
        detail,
        kind
      };
      this.log.unshift(entry);
      if (this.log.length > 14) {
        this.log.pop();
      }
      this.events.emit("log", entry);
    }
    triggerConcept(id) {
      if (!this.discoveredConcepts.has(id)) {
        this.discoveredConcepts.add(id);
        this.events.emit("concept", id);
      }
    }
    /**
     * Advance the simulation by real-time delta seconds (scaled by speed when not paused).
     * Pass `forceActive = true` for background title-screen animation or deterministic sim() calls.
     */
    step(dtSeconds, forceActive = false) {
      const clampedDt = Math.min(dtSeconds, 0.05);
      if (this.params.paused && !forceActive) {
        this.updateVfx(clampedDt);
        return;
      }
      const simDt = clampedDt * (forceActive ? 1 : this.params.speed);
      const subSteps = 3;
      const subDt = simDt / subSteps;
      for (let s = 0; s < subSteps; s++) {
        this.stepPhysics(subDt, forceActive);
      }
      this.updateVfx(clampedDt);
    }
    stepPhysics(dt, ambientTitleOnly) {
      const dMyr = dt * 0.08;
      if (!ambientTitleOnly) {
        this.timeMyr += dMyr;
      }
      const viscNorm = this.params.viscosity / 100;
      this.diskAngle += dt * (0.18 + viscNorm * 0.28);
      this.binary.enabled = this.params.binaryEnabled;
      this.binary.tiltDeg = this.params.binaryTiltDeg;
      this.binary.meanAnomaly += dt * 0.14;
      const tiltRad = this.binary.tiltDeg * Math.PI / 180;
      const yScale = Math.max(0.18, Math.cos(tiltRad));
      this.binary.x = this.binary.a * Math.cos(this.binary.meanAnomaly);
      this.binary.y = this.binary.a * Math.sin(this.binary.meanAnomaly) * yScale;
      const g = this.giant;
      const prevX = g.x;
      const prevY = g.y;
      let daDt = 0;
      if (!ambientTitleOnly) {
        if (g.a > INNER_CAVITY_AU + 4e-3) {
          const edgeFactor = Math.min(1, (g.a - INNER_CAVITY_AU) / 0.18);
          const speedFactor = 0.015 + viscNorm * 0.24;
          daDt = -speedFactor * Math.sqrt(Math.max(0.08, g.a)) * edgeFactor;
        }
        let deDt = 0;
        if (this.binary.enabled && this.binary.tiltDeg > KOZAI_CRITICAL_DEG) {
          const cosI = Math.cos(tiltRad);
          const eMaxRaw = Math.sqrt(Math.max(0, 1 - 5 / 3 * cosI * cosI));
          const targetE = Math.min(0.91, eMaxRaw * 0.96);
          const pumpRate = (0.16 + 0.22 * (1 - viscNorm)) * (this.binary.tiltDeg - KOZAI_CRITICAL_DEG) / 45;
          g.kozaiPhase += dt * (0.45 + 0.25 * (1 - viscNorm));
          const oscTarget = targetE * (0.78 + 0.22 * Math.sin(g.kozaiPhase));
          if (g.a > 0.22) {
            deDt += (oscTarget - g.e) * pumpRate * 1.35;
          }
          g.omega += dt * 0.16;
        } else {
          const dampRate = 0.08 + viscNorm * 0.42;
          deDt -= g.e * dampRate;
        }
        const perihelion = g.a * (1 - g.e);
        if (perihelion < 0.26 && g.e > 0.25) {
          const tidalStrength = Math.pow(Math.max(0, (0.26 - perihelion) / 0.22), 1.6);
          daDt -= tidalStrength * 0.22 * Math.min(g.a, 2.5);
          deDt -= tidalStrength * 0.085;
        }
        g.a = Math.max(INNER_CAVITY_AU, g.a + daDt * dt);
        g.e = Math.max(0.01, Math.min(0.91, g.e + deDt * dt));
        g.migrationRate = Math.abs(daDt);
      }
      const giantOmega = 1.9 / Math.pow(Math.max(0.09, g.a), 0.72);
      g.meanAnomaly += giantOmega * dt;
      const gPos = elementsToPosition(g.a, g.e, g.omega, g.meanAnomaly);
      g.x = gPos.x;
      g.y = gPos.y;
      g.vx = (g.x - prevX) / Math.max(dt, 1e-4);
      g.vy = (g.y - prevY) / Math.max(dt, 1e-4);
      const targetHeat = gPos.r < 0.45 ? Math.min(1, (0.45 - gPos.r) / 0.36) : 0;
      g.heat += (targetHeat - g.heat) * Math.min(1, dt * 4);
      if (!ambientTitleOnly) {
        if (!this.type2Triggered && g.a < 4.15 && viscNorm >= 0.2) {
          this.type2Triggered = true;
          this.addLog("Type-II Gap Carved", "Hyperion-J cleared a lane in the amber disk and began spiraling inward.", "info");
          this.triggerConcept("type2_migration");
        }
        if (!g.crossedFrostLine && g.a <= FROST_LINE_AU) {
          g.crossedFrostLine = true;
          this.addLog("Frost Line Crossed", "Hyperion-J migrated inside 2.7 AU into the warm inner system.", "milestone");
          this.triggerConcept("frost_line");
        }
        if (!this.kozaiTriggered && this.binary.enabled && this.binary.tiltDeg > KOZAI_CRITICAL_DEG && g.e >= 0.34) {
          this.kozaiTriggered = true;
          this.addLog(
            "Kozai-Lidov Resonance",
            `Solis-B (${this.binary.tiltDeg}\xB0 tilt) stretched Hyperion-J to e = ${g.e.toFixed(2)}!`,
            "warning"
          );
          this.triggerConcept("kozai_lidov");
        }
        if (!g.haltedAtEdge && g.a <= 0.11) {
          g.haltedAtEdge = true;
          g.isHotJupiter = true;
          this.addLog(
            "Hot Jupiter Formed!",
            `Hyperion-J halted near the inner disk edge at ${g.a.toFixed(2)} AU (roasting closer than Mercury!).`,
            "milestone"
          );
          this.events.emit("halt");
          this.triggerConcept("inner_edge_halt");
        }
      }
      for (const p of this.rocky) {
        if (p.encounterCooldown > 0) {
          p.encounterCooldown = Math.max(0, p.encounterCooldown - dt);
        }
        if (p.status === "engulfed") {
          continue;
        }
        if (p.status === "ejected") {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          continue;
        }
        const pOmega = 1.9 / Math.pow(Math.max(0.14, p.a), 0.72);
        p.meanAnomaly += pOmega * dt;
        const prevPx = p.x;
        const prevPy = p.y;
        const pPos = elementsToPosition(p.a, p.e, p.omega, p.meanAnomaly);
        p.x = pPos.x;
        p.y = pPos.y;
        p.vx = (p.x - prevPx) / Math.max(dt, 1e-4);
        p.vy = (p.y - prevPy) / Math.max(dt, 1e-4);
        if (!ambientTitleOnly && p.encounterCooldown <= 0) {
          const dx = p.x - g.x;
          const dy = p.y - g.y;
          const dist = Math.hypot(dx, dy);
          const hillRadius = 0.28 + g.e * 0.28;
          if (dist < hillRadius) {
            this.resolveEncounter(p, g, dx, dy, dist);
          }
        }
        if (!ambientTitleOnly && pPos.r < 0.085 && p.status === "scattered") {
          p.status = "engulfed";
          this.spawnBurst(p.x, p.y, "#ff6b35", 14);
          this.addLog(`${p.name} Engulfed!`, `${p.name}'s scattered orbit plunged straight into Solis-A.`, "warning");
          this.events.emit("scatter", p.name, true);
        }
      }
      this.trailTimer += dt;
      if (this.trailTimer >= 0.045) {
        this.trailTimer = 0;
        g.trail.push({ x: g.x, y: g.y, alpha: 1 });
        if (g.trail.length > 72) g.trail.shift();
        for (const p of this.rocky) {
          if (p.status === "engulfed") continue;
          const r = Math.hypot(p.x, p.y);
          if (r < WORLD_MAX_AU * 1.4) {
            p.trail.push({ x: p.x, y: p.y, alpha: 1 });
            if (p.trail.length > 42) p.trail.shift();
          }
        }
      }
    }
    resolveEncounter(p, g, dx, dy, dist) {
      p.encounterCooldown = 1.4;
      const nx = dx / Math.max(dist, 1e-3);
      const ny = dy / Math.max(dist, 1e-3);
      if (g.e >= 0.24) {
        const alreadyScattered = p.status === "scattered";
        const severe = alreadyScattered || g.e >= 0.45;
        this.spawnBurst(p.x, p.y, p.color, severe ? 18 : 11);
        if (severe) {
          p.status = "ejected";
          const escapeSpeed = 2.6 + g.e * 2.2;
          const outAngle = Math.atan2(p.y + ny * 0.7, p.x + nx * 0.7);
          p.vx = Math.cos(outAngle) * escapeSpeed;
          p.vy = Math.sin(outAngle) * escapeSpeed;
          this.addLog(
            `${p.name} Ejected!`,
            `Hyperion-J's high-eccentricity plunge flung ${p.name} out of the star system!`,
            "warning"
          );
          this.events.emit("scatter", p.name, true);
        } else {
          p.status = "scattered";
          p.e = Math.min(0.76, p.e + 0.36 + g.e * 0.25);
          p.a = Math.max(0.32, Math.min(3.2, p.a * (1.15 + Math.abs(nx) * 0.35)));
          p.omega += 0.8;
          this.addLog(
            `${p.name} Scattered!`,
            `Close encounter knocked ${p.name} into a wild eccentric orbit (e = ${p.e.toFixed(2)}).`,
            "warning"
          );
          this.events.emit("scatter", p.name, false);
        }
        if (!this.scatterTriggered) {
          this.scatterTriggered = true;
          this.triggerConcept("scattering");
        }
      } else {
        if (p.status === "stable") {
          p.status = "perturbed";
          p.e = Math.min(0.16, p.e + 0.06);
          p.a = Math.max(0.28, p.a * (p.a < g.a ? 0.92 : 1.09));
          this.spawnBurst(p.x, p.y, "#f7c96b", 7);
          this.addLog(
            `${p.name} Resonant Nudge`,
            `Calm disk-damped giant gently nudged ${p.name} without ejecting it.`,
            "info"
          );
        }
      }
    }
    spawnBurst(x, y, color, count) {
      this.shockwaves.push({
        x,
        y,
        age: 0,
        maxAge: 0.75,
        color,
        maxRadiusPx: 46
      });
      for (let i = 0; i < count; i++) {
        const ang = Math.PI * 2 * i / count + i % 2 * 0.2;
        const spd = 0.65 + i * 37 % 100 / 70;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          age: 0,
          maxAge: 0.55 + i % 3 * 0.15,
          color,
          size: 2.2 + i % 3 * 0.9
        });
      }
    }
    updateVfx(dt) {
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        this.shockwaves[i].age += dt;
        if (this.shockwaves[i].age >= this.shockwaves[i].maxAge) {
          this.shockwaves.splice(i, 1);
        }
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const sp = this.sparks[i];
        sp.age += dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        if (sp.age >= sp.maxAge) {
          this.sparks.splice(i, 1);
        }
      }
    }
    getClassification() {
      const g = this.giant;
      const lostCount = this.rocky.filter((p) => p.status === "ejected" || p.status === "engulfed").length;
      const scatteredCount = this.rocky.filter((p) => p.status === "scattered").length;
      if (g.isHotJupiter && lostCount >= 2) {
        return {
          label: "Hot Jupiter \xB7 Cleared System",
          subtitle: "Violent migration cleared the inner rocky worlds",
          tone: "crimson"
        };
      }
      if (g.isHotJupiter) {
        return {
          label: "Hot Jupiter \xB7 Gentle Halt",
          subtitle: "Giant parked safely at the inner magnetic disk edge",
          tone: "emerald"
        };
      }
      if (g.e >= 0.4 && (lostCount > 0 || scatteredCount > 0)) {
        return {
          label: "Kozai-Lidov Bowling Ball",
          subtitle: "High-eccentricity plunges scattering inner worlds!",
          tone: "crimson"
        };
      }
      if (g.a < FROST_LINE_AU) {
        return {
          label: "Warm Migrating Giant",
          subtitle: "Inside the Frost Line and drifting starward",
          tone: "amber"
        };
      }
      if (this.params.viscosity < 10 && (!this.params.binaryEnabled || this.params.binaryTiltDeg <= KOZAI_CRITICAL_DEG)) {
        return {
          label: "Stable Outer Giant",
          subtitle: "Like our Solar System \u2014 giant stays beyond Frost Line",
          tone: "cyan"
        };
      }
      return {
        label: "Protoplanetary Disk System",
        subtitle: "Giant planet carving a Type-II lane beyond the Frost Line",
        tone: "amber"
      };
    }
    getSnapshot() {
      const g = this.giant;
      const periodYr = Math.pow(Math.max(0.01, g.a), 1.5);
      const perihelionAu = g.a * (1 - g.e);
      let zone = "Outer Icy Zone";
      if (g.a <= 0.12) zone = "Roasting Hot Jupiter";
      else if (g.a <= 0.45) zone = "Closer than Mercury";
      else if (g.a <= FROST_LINE_AU) zone = "Inner Rocky Zone";
      return {
        timeMyr: this.timeMyr,
        params: { ...this.params },
        giant: {
          a: g.a,
          e: g.e,
          periodYr,
          perihelionAu,
          zone,
          haltedAtEdge: g.haltedAtEdge,
          isHotJupiter: g.isHotJupiter,
          heat: g.heat
        },
        rocky: this.rocky.map((p) => ({
          id: p.id,
          name: p.name,
          a: p.a,
          e: p.e,
          status: p.status,
          color: p.color
        })),
        classification: this.getClassification(),
        discoveredCount: this.discoveredConcepts.size,
        totalConcepts: 5,
        log: this.log.slice(0, 6)
      };
    }
  };

  // src/render/orbitalRenderer.ts
  var OrbitalRenderer = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    stars = [];
    dust = [];
    animTime = 0;
    // Center & scale computed responsively around HUD safe zones
    layout = { cx: 640, cy: 360, maxRadius: 300 };
    titleMode = true;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = ctx;
      this.initBackdropSeeds();
      this.resize();
    }
    setTitleMode(isTitle) {
      if (this.titleMode !== isTitle) {
        this.titleMode = isTitle;
        this.computeLayout();
      }
    }
    initBackdropSeeds() {
      let seed = 133742;
      const rand = () => {
        seed = seed * 1664525 + 1013904223 >>> 0;
        return seed / 4294967295;
      };
      const tints = ["#fff7e6", "#ffe4b5", "#cce8ff", "#ffd6a5", "#e8dcff"];
      this.stars = [];
      for (let i = 0; i < 130; i++) {
        this.stars.push({
          nx: rand(),
          ny: rand(),
          r: 0.6 + rand() * 1.45,
          alpha: 0.25 + rand() * 0.6,
          phase: rand() * Math.PI * 2,
          tint: tints[Math.floor(rand() * tints.length)]
        });
      }
      this.dust = [];
      for (let i = 0; i < 150; i++) {
        const u = rand();
        const au = INNER_CAVITY_AU + 0.08 + Math.pow(u, 0.85) * (DISK_OUTER_AU - 0.2);
        this.dust.push({
          au,
          angle: rand() * Math.PI * 2,
          speed: 0.45 / Math.pow(au, 0.55),
          size: 1 + rand() * 1.8,
          alpha: 0.2 + rand() * 0.5,
          warm: rand() > 0.25
        });
      }
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, window.innerWidth);
      this.height = Math.max(320, window.innerHeight);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.computeLayout();
    }
    computeLayout() {
      if (this.titleMode) {
        this.layout = {
          cx: this.width * 0.5,
          cy: this.height * 0.5,
          maxRadius: Math.min(this.width, this.height) * 0.48
        };
        return;
      }
      const isPortrait = this.height > this.width && this.width < 760;
      const isCompactLandscape = this.width < 920 && !isPortrait;
      if (isPortrait) {
        const topPad = 70;
        const botPad = 216;
        const availH = Math.max(220, this.height - topPad - botPad);
        const availW = this.width - 24;
        this.layout = {
          cx: this.width * 0.5,
          cy: topPad + availH * 0.5,
          maxRadius: Math.min(availW, availH) * 0.47
        };
      } else if (isCompactLandscape) {
        const leftPad = 228;
        const rightPad = 216;
        const topPad = 56;
        const botPad = 18;
        const availW = Math.max(240, this.width - leftPad - rightPad);
        const availH = Math.max(220, this.height - topPad - botPad);
        this.layout = {
          cx: leftPad + availW * 0.5,
          cy: topPad + availH * 0.5,
          maxRadius: Math.min(availW, availH) * 0.47
        };
      } else {
        const leftPad = 278;
        const rightPad = 274;
        const topPad = 64;
        const botPad = 24;
        const availW = Math.max(360, this.width - leftPad - rightPad);
        const availH = Math.max(320, this.height - topPad - botPad);
        this.layout = {
          cx: leftPad + availW * 0.5,
          cy: topPad + availH * 0.5,
          maxRadius: Math.min(availW, availH) * 0.48
        };
      }
    }
    /**
     * Non-linear radial mapping from AU to screen pixels so inner rocky orbits,
     * inner cavity edge (0.058 AU), Frost Line (2.7 AU), and outer giant (4.65 AU)
     * all have generous visual breathing room.
     */
    auToRadiusPx(au) {
      const starR = Math.max(12, this.layout.maxRadius * 0.055);
      const norm = Math.max(0, au) / WORLD_MAX_AU;
      return starR + (this.layout.maxRadius - starR) * Math.pow(norm, 0.62);
    }
    worldToScreen(xAu, yAu) {
      const rAu = Math.hypot(xAu, yAu);
      if (rAu < 1e-4) {
        return { sx: this.layout.cx, sy: this.layout.cy };
      }
      const rPx = this.auToRadiusPx(rAu);
      return {
        sx: this.layout.cx + xAu / rAu * rPx,
        sy: this.layout.cy + yAu / rAu * rPx
      };
    }
    render(sim, dt) {
      this.animTime += dt;
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      this.drawBackdrop(ctx);
      this.drawAmberProtoplanetaryDisk(ctx, sim);
      this.drawReferenceRings(ctx, sim);
      this.drawBinaryCompanion(ctx, sim);
      this.drawOrbitPaths(ctx, sim);
      this.drawTrails(ctx, sim);
      this.drawHostStar(ctx);
      this.drawRockyPlanets(ctx, sim);
      this.drawGasGiant(ctx, sim);
      this.drawVfx(ctx, sim);
      ctx.restore();
    }
    drawBackdrop(ctx) {
      const bgGrad = ctx.createRadialGradient(
        this.layout.cx,
        this.layout.cy,
        20,
        this.layout.cx,
        this.layout.cy,
        Math.max(this.width, this.height) * 0.85
      );
      bgGrad.addColorStop(0, "#181124");
      bgGrad.addColorStop(0.42, "#0d0c1a");
      bgGrad.addColorStop(1, "#060710");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, this.width, this.height);
      for (const s of this.stars) {
        const twinkle = 0.72 + 0.28 * Math.sin(this.animTime * 1.6 + s.phase);
        ctx.globalAlpha = s.alpha * twinkle;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(s.nx * this.width, s.ny * this.height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    drawAmberProtoplanetaryDisk(ctx, sim) {
      const { cx, cy } = this.layout;
      const viscNorm = sim.params.viscosity / 100;
      const innerR = this.auToRadiusPx(INNER_CAVITY_AU);
      const outerR = this.auToRadiusPx(DISK_OUTER_AU);
      const gapR = this.auToRadiusPx(sim.giant.a);
      const gapWidth = Math.max(10, this.layout.maxRadius * 0.055 * (1 - sim.giant.e * 0.55));
      const diskIntensity = 0.24 + viscNorm * 0.32;
      const diskGrad = ctx.createRadialGradient(cx, cy, innerR * 0.9, cx, cy, outerR);
      diskGrad.addColorStop(0, `rgba(255, 196, 86, 0)`);
      diskGrad.addColorStop(0.06, `rgba(255, 184, 72, ${diskIntensity * 1.15})`);
      diskGrad.addColorStop(0.32, `rgba(235, 140, 42, ${diskIntensity * 0.85})`);
      diskGrad.addColorStop(0.68, `rgba(180, 92, 26, ${diskIntensity * 0.52})`);
      diskGrad.addColorStop(1, `rgba(120, 52, 16, 0)`);
      ctx.fillStyle = diskGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.translate(cx, cy);
      const armCount = 5;
      for (let arm = 0; arm < armCount; arm++) {
        const baseAngle = sim.diskAngle + arm * Math.PI * 2 / armCount;
        ctx.beginPath();
        const steps = 38;
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const r = innerR + (outerR - innerR) * t;
          const theta = baseAngle + t * 3.1;
          const px = Math.cos(theta) * r;
          const py = Math.sin(theta) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = `rgba(255, 194, 88, ${0.09 + viscNorm * 0.14})`;
        ctx.lineWidth = 4 + viscNorm * 6;
        ctx.lineCap = "round";
        ctx.stroke();
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const r = innerR + (outerR - innerR) * t;
          const theta = baseAngle + 0.35 + t * 3.35;
          const px = Math.cos(theta) * r;
          const py = Math.sin(theta) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = `rgba(255, 224, 140, ${0.06 + viscNorm * 0.1})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      if (sim.giant.a > INNER_CAVITY_AU + 0.04 && sim.giant.a < DISK_OUTER_AU) {
        const gapOpacity = Math.max(0.12, (0.58 - sim.giant.e * 0.45) * (0.5 + viscNorm * 0.5));
        ctx.beginPath();
        ctx.arc(0, 0, gapR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(10, 9, 20, ${gapOpacity})`;
        ctx.lineWidth = gapWidth;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, gapR + gapWidth * 0.52, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 200, 102, ${gapOpacity * 0.42})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
      for (const m of this.dust) {
        const r = this.auToRadiusPx(m.au);
        const inGap = Math.abs(r - gapR) < gapWidth * 0.46;
        const a = m.angle + sim.diskAngle * (0.9 + m.speed);
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        ctx.globalAlpha = (inGap ? m.alpha * 0.18 : m.alpha) * (0.45 + viscNorm * 0.55);
        ctx.fillStyle = m.warm ? "#ffd17a" : "#ff9f43";
        ctx.beginPath();
        ctx.arc(px, py, m.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    }
    drawReferenceRings(ctx, sim) {
      const { cx, cy } = this.layout;
      const cavityR = this.auToRadiusPx(INNER_CAVITY_AU);
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, cavityR, 0, Math.PI * 2);
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = sim.giant.haltedAtEdge ? "rgba(92, 242, 180, 0.85)" : "rgba(255, 214, 128, 0.55)";
      ctx.lineWidth = sim.giant.haltedAtEdge ? 2 : 1.3;
      ctx.stroke();
      ctx.setLineDash([]);
      const frostR = this.auToRadiusPx(FROST_LINE_AU);
      ctx.beginPath();
      ctx.arc(cx, cy, frostR, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(72, 219, 251, 0.16)";
      ctx.lineWidth = 7;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, frostR, 0, Math.PI * 2);
      ctx.setLineDash([9, 7]);
      ctx.strokeStyle = "rgba(116, 235, 255, 0.72)";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '700 11px "Chakra Petch", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const labelY = cy - frostR - 11;
      const labelText = "FROST LINE \xB7 2.7 AU";
      const textW = ctx.measureText(labelText).width;
      ctx.fillStyle = "rgba(8, 16, 28, 0.78)";
      ctx.beginPath();
      ctx.roundRect(cx - textW * 0.5 - 7, labelY - 9, textW + 14, 18, 6);
      ctx.fill();
      ctx.strokeStyle = "rgba(116, 235, 255, 0.45)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = "#8ef0ff";
      ctx.fillText(labelText, cx, labelY);
      if (this.layout.maxRadius >= 145) {
        const edgeText = sim.giant.haltedAtEdge ? "HOT JUPITER HALT \xB7 0.06 AU" : "INNER DISK EDGE \xB7 0.06 AU";
        const eY = cy + cavityR + 13;
        const eW = ctx.measureText(edgeText).width;
        ctx.fillStyle = "rgba(12, 10, 20, 0.75)";
        ctx.beginPath();
        ctx.roundRect(cx - eW * 0.5 - 6, eY - 8, eW + 12, 16, 5);
        ctx.fill();
        ctx.fillStyle = sim.giant.haltedAtEdge ? "#6ef7bd" : "#ffd88a";
        ctx.font = '600 10px "Chakra Petch", sans-serif';
        ctx.fillText(edgeText, cx, eY);
      }
      ctx.restore();
    }
    drawBinaryCompanion(ctx, sim) {
      if (!sim.binary.enabled) return;
      const { cx, cy } = this.layout;
      const binR = this.auToRadiusPx(sim.binary.a);
      const tiltRad = sim.binary.tiltDeg * Math.PI / 180;
      const yScale = Math.max(0.18, Math.cos(tiltRad));
      const isCritical = sim.binary.tiltDeg > KOZAI_CRITICAL_DEG;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, binR, binR * yScale, 0, 0, Math.PI * 2);
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = isCritical ? "rgba(255, 107, 157, 0.62)" : "rgba(176, 148, 255, 0.45)";
      ctx.lineWidth = isCritical ? 1.8 : 1.3;
      ctx.stroke();
      ctx.setLineDash([]);
      const bx = cx + Math.cos(sim.binary.meanAnomaly) * binR;
      const by = cy + Math.sin(sim.binary.meanAnomaly) * binR * yScale;
      if (isCritical) {
        const gPos = this.worldToScreen(sim.giant.x, sim.giant.y);
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(gPos.sx, gPos.sy);
        ctx.strokeStyle = "rgba(255, 107, 157, 0.22)";
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      const glow = ctx.createRadialGradient(bx, by, 2, bx, by, 22);
      glow.addColorStop(0, "#fff2de");
      glow.addColorStop(0.35, isCritical ? "#ff6b9d" : "#c084fc");
      glow.addColorStop(1, "rgba(192, 132, 252, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(bx, by, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff5e4";
      ctx.beginPath();
      ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '700 10px "Chakra Petch", sans-serif';
      ctx.textAlign = "center";
      ctx.fillStyle = isCritical ? "#ff94b8" : "#d2b8ff";
      ctx.fillText(`SOLIS-B \xB7 ${sim.binary.tiltDeg}\xB0`, bx, by - 14);
      ctx.restore();
    }
    drawOrbitPaths(ctx, sim) {
      for (const p of sim.rocky) {
        if (p.status === "ejected" || p.status === "engulfed") continue;
        ctx.beginPath();
        const segs2 = 64;
        for (let i = 0; i <= segs2; i++) {
          const E = i / segs2 * Math.PI * 2;
          const xOrb = p.a * (Math.cos(E) - p.e);
          const yOrb = p.a * Math.sqrt(Math.max(1e-3, 1 - p.e * p.e)) * Math.sin(E);
          const cosW = Math.cos(p.omega);
          const sinW = Math.sin(p.omega);
          const wx = xOrb * cosW - yOrb * sinW;
          const wy = xOrb * sinW + yOrb * cosW;
          const pt = this.worldToScreen(wx, wy);
          if (i === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.closePath();
        ctx.strokeStyle = p.status === "scattered" ? "rgba(255, 118, 117, 0.42)" : "rgba(255, 255, 255, 0.14)";
        ctx.lineWidth = p.status === "scattered" ? 1.4 : 1;
        ctx.stroke();
      }
      const g = sim.giant;
      ctx.save();
      ctx.beginPath();
      const segs = 96;
      for (let i = 0; i <= segs; i++) {
        const E = i / segs * Math.PI * 2;
        const xOrb = g.a * (Math.cos(E) - g.e);
        const yOrb = g.a * Math.sqrt(Math.max(1e-3, 1 - g.e * g.e)) * Math.sin(E);
        const cosW = Math.cos(g.omega);
        const sinW = Math.sin(g.omega);
        const wx = xOrb * cosW - yOrb * sinW;
        const wy = xOrb * sinW + yOrb * cosW;
        const pt = this.worldToScreen(wx, wy);
        if (i === 0) ctx.moveTo(pt.sx, pt.sy);
        else ctx.lineTo(pt.sx, pt.sy);
      }
      ctx.closePath();
      const isPlunging = g.e >= 0.3;
      ctx.setLineDash(isPlunging ? [7, 4] : [5, 5]);
      ctx.strokeStyle = isPlunging ? "rgba(255, 102, 82, 0.72)" : "rgba(255, 198, 92, 0.55)";
      ctx.lineWidth = isPlunging ? 2 : 1.5;
      ctx.stroke();
      ctx.restore();
    }
    drawTrails(ctx, sim) {
      for (const p of sim.rocky) {
        if (p.trail.length < 2) continue;
        for (let i = 1; i < p.trail.length; i++) {
          const a = this.worldToScreen(p.trail[i - 1].x, p.trail[i - 1].y);
          const b = this.worldToScreen(p.trail[i].x, p.trail[i].y);
          const frac = i / p.trail.length;
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.strokeStyle = p.status === "ejected" ? "#ff6b6b" : p.color;
          ctx.globalAlpha = frac * (p.status === "ejected" ? 0.78 : 0.45);
          ctx.lineWidth = 1.2 + frac * 1.8;
          ctx.stroke();
        }
      }
      const gt = sim.giant.trail;
      if (gt.length >= 2) {
        for (let i = 1; i < gt.length; i++) {
          const a = this.worldToScreen(gt[i - 1].x, gt[i - 1].y);
          const b = this.worldToScreen(gt[i].x, gt[i].y);
          const frac = i / gt.length;
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.strokeStyle = sim.giant.e > 0.35 ? "#ff7b54" : "#ffbe55";
          ctx.globalAlpha = frac * 0.72;
          ctx.lineWidth = 2 + frac * 4.5;
          ctx.lineCap = "round";
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    }
    drawHostStar(ctx) {
      const { cx, cy } = this.layout;
      const starR = Math.max(12, this.layout.maxRadius * 0.055);
      const pulse = 1 + 0.04 * Math.sin(this.animTime * 2.8);
      const corona = ctx.createRadialGradient(cx, cy, starR * 0.4, cx, cy, starR * 3.1 * pulse);
      corona.addColorStop(0, "rgba(255, 250, 224, 0.95)");
      corona.addColorStop(0.28, "rgba(255, 206, 96, 0.72)");
      corona.addColorStop(0.62, "rgba(255, 138, 42, 0.22)");
      corona.addColorStop(1, "rgba(255, 100, 20, 0)");
      ctx.fillStyle = corona;
      ctx.beginPath();
      ctx.arc(cx, cy, starR * 3.1 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(this.animTime * 0.12);
      ctx.strokeStyle = "rgba(255, 236, 170, 0.35)";
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 8; i++) {
        const ang = i * Math.PI / 4;
        const len = starR * (i % 2 === 0 ? 1.85 : 1.45);
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * starR * 0.9, Math.sin(ang) * starR * 0.9);
        ctx.lineTo(Math.cos(ang) * len, Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
      const core = ctx.createRadialGradient(cx - starR * 0.2, cy - starR * 0.2, 1, cx, cy, starR);
      core.addColorStop(0, "#ffffff");
      core.addColorStop(0.55, "#fff0b3");
      core.addColorStop(1, "#ff9f2e");
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(cx, cy, starR, 0, Math.PI * 2);
      ctx.fill();
    }
    drawRockyPlanets(ctx, sim) {
      const { cx, cy } = this.layout;
      for (const p of sim.rocky) {
        if (p.status === "engulfed") continue;
        const pos = this.worldToScreen(p.x, p.y);
        if (pos.sx < -40 || pos.sx > this.width + 40 || pos.sy < -40 || pos.sy > this.height + 40) {
          continue;
        }
        const r = p.radiusPx;
        const halo = ctx.createRadialGradient(pos.sx, pos.sy, r * 0.5, pos.sx, pos.sy, r * 2.3);
        halo.addColorStop(0, p.status === "ejected" ? "rgba(255, 92, 92, 0.55)" : "rgba(255, 255, 255, 0.22)");
        halo.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(pos.sx, pos.sy, r * 2.3, 0, Math.PI * 2);
        ctx.fill();
        const angleToStar = Math.atan2(cy - pos.sy, cx - pos.sx);
        const gx = pos.sx + Math.cos(angleToStar) * r * 0.4;
        const gy = pos.sy + Math.sin(angleToStar) * r * 0.4;
        const grad = ctx.createRadialGradient(gx, gy, r * 0.15, pos.sx, pos.sy, r);
        grad.addColorStop(0, p.accentColor);
        grad.addColorStop(0.65, p.color);
        grad.addColorStop(1, "#1a1526");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pos.sx, pos.sy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '600 10px "Chakra Petch", sans-serif';
        ctx.textAlign = "center";
        ctx.fillStyle = p.status === "ejected" ? "#ff8e8e" : "rgba(236, 244, 255, 0.85)";
        ctx.fillText(p.name, pos.sx, pos.sy - r - 6);
      }
    }
    drawGasGiant(ctx, sim) {
      const g = sim.giant;
      const pos = this.worldToScreen(g.x, g.y);
      const { cx, cy } = this.layout;
      const r = Math.max(11, Math.min(16, this.layout.maxRadius * 0.048));
      const angleToStar = Math.atan2(cy - pos.sy, cx - pos.sx);
      ctx.save();
      if (g.heat > 0.08) {
        const awayAngle = angleToStar + Math.PI;
        const tailLen = r * (2.2 + g.heat * 3.4);
        const tx = pos.sx + Math.cos(awayAngle) * tailLen;
        const ty = pos.sy + Math.sin(awayAngle) * tailLen;
        const tailGrad = ctx.createLinearGradient(pos.sx, pos.sy, tx, ty);
        tailGrad.addColorStop(0, `rgba(255, 140, 56, ${0.65 * g.heat})`);
        tailGrad.addColorStop(0.5, `rgba(255, 86, 48, ${0.32 * g.heat})`);
        tailGrad.addColorStop(1, "rgba(255, 60, 30, 0)");
        ctx.strokeStyle = tailGrad;
        ctx.lineWidth = r * 1.45;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(pos.sx, pos.sy);
        ctx.lineTo(tx, ty);
        ctx.stroke();
      }
      const glow = ctx.createRadialGradient(pos.sx, pos.sy, r * 0.6, pos.sx, pos.sy, r * 2.5);
      if (g.heat > 0.25) {
        glow.addColorStop(0, `rgba(255, 122, 56, ${0.55 + g.heat * 0.35})`);
        glow.addColorStop(1, "rgba(255, 70, 30, 0)");
      } else {
        glow.addColorStop(0, "rgba(255, 198, 92, 0.45)");
        glow.addColorStop(1, "rgba(255, 160, 48, 0)");
      }
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(pos.sx, pos.sy, r * 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.arc(pos.sx, pos.sy, r, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = g.heat > 0.4 ? "#ff7b3a" : "#e89b48";
      ctx.fillRect(pos.sx - r, pos.sy - r, r * 2, r * 2);
      ctx.translate(pos.sx, pos.sy);
      ctx.rotate(-0.28);
      const bands = [
        { y: -r * 0.72, h: r * 0.28, c: g.heat > 0.4 ? "#ffc078" : "#fce1b6" },
        { y: -r * 0.35, h: r * 0.25, c: g.heat > 0.4 ? "#d94826" : "#b85c28" },
        { y: 0, h: r * 0.26, c: g.heat > 0.4 ? "#ffda9e" : "#ffe6bd" },
        { y: r * 0.34, h: r * 0.26, c: g.heat > 0.4 ? "#c43e1d" : "#a84f22" },
        { y: r * 0.68, h: r * 0.25, c: "#7a3519" }
      ];
      for (const b of bands) {
        ctx.fillStyle = b.c;
        ctx.fillRect(-r - 2, b.y, r * 2 + 4, b.h);
      }
      ctx.fillStyle = g.heat > 0.4 ? "#fff2cc" : "#d95b26";
      ctx.beginPath();
      ctx.ellipse(r * 0.25, r * 0.14, r * 0.26, r * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      const lightX = pos.sx + Math.cos(angleToStar) * r * 0.48;
      const lightY = pos.sy + Math.sin(angleToStar) * r * 0.48;
      const shade = ctx.createRadialGradient(lightX, lightY, r * 0.2, pos.sx, pos.sy, r * 1.05);
      shade.addColorStop(0, g.heat > 0.3 ? "rgba(255, 238, 180, 0.45)" : "rgba(255, 248, 224, 0.22)");
      shade.addColorStop(0.65, "rgba(0, 0, 0, 0)");
      shade.addColorStop(1, "rgba(12, 8, 20, 0.65)");
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.arc(pos.sx, pos.sy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = g.heat > 0.3 ? "#ffd280" : "#ffdf9e";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(pos.sx, pos.sy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = '700 11px "Chakra Petch", sans-serif';
      ctx.textAlign = "center";
      const tag = g.isHotJupiter ? "HYPERION-J (HOT JUPITER)" : "HYPERION-J";
      ctx.fillStyle = g.isHotJupiter ? "#ffba6b" : "#ffe4a8";
      ctx.fillText(tag, pos.sx, pos.sy - r - 8);
      ctx.restore();
    }
    drawVfx(ctx, sim) {
      for (const sw of sim.shockwaves) {
        const t = sw.age / sw.maxAge;
        const pos = this.worldToScreen(sw.x, sw.y);
        ctx.save();
        ctx.beginPath();
        ctx.arc(pos.sx, pos.sy, 6 + t * sw.maxRadiusPx, 0, Math.PI * 2);
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = (1 - t) * 0.85;
        ctx.lineWidth = 2.6 * (1 - t) + 0.5;
        ctx.stroke();
        ctx.restore();
      }
      for (const sp of sim.sparks) {
        const t = sp.age / sp.maxAge;
        const pos = this.worldToScreen(sp.x, sp.y);
        ctx.save();
        ctx.globalAlpha = 1 - t;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(pos.sx, pos.sy, sp.size * (1 - t * 0.5), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  };

  // src/sim/concepts.ts
  var TUTORIAL_STEPS = [
    {
      title: "Welcome, Planetary Modeler!",
      body: 'In our Solar System, giant planets like Jupiter live far out past the glowing cyan Frost Line (2.7 AU), where ice helps giant cores grow. Yet telescopes found hundreds of "Hot Jupiters" roasting closer than Mercury!',
      highlightTarget: "canvas",
      tip: "Watch Hyperion-J (the banded amber gas giant) spiral inward from 4.6 AU."
    },
    {
      title: "1. Gas-Disk Viscosity (Type-II Drift)",
      body: "Young stars are surrounded by a swirling amber disk of gas and dust. Turn up Gas-Disk Viscosity to make the thick gas drag the giant smoothly inward until it halts gently at the Inner Disk Edge.",
      highlightTarget: "viscosity-control",
      tip: "High viscosity damps wild orbits and keeps the giant on a calm, circular spiral."
    },
    {
      title: "2. Binary Companion Tilt (Kozai-Lidov)",
      body: "Turn on the distant Binary Companion star and tilt its orbit past 39.2\xB0. Its angled gravity stretches the giant's path into a needle-like plunge\u2014turning it into a cosmic bowling ball that scatters rocky worlds!",
      highlightTarget: "binary-control",
      tip: "Watch the purple companion ring tilt as you drag the angle slider."
    },
    {
      title: "3. Compare Scenarios & Telescope Log",
      body: 'Try the "Gentle Halt" and "Bowling Ball" presets, adjust speed (1x\u20134x), and watch the Exoplanet Telescope Log classify the solar system you build in real time.',
      highlightTarget: "presets-control",
      tip: "You can replay this guide or check plain-English terms anytime with the ? button."
    }
  ];
  var CONCEPT_POPUPS = {
    type2_migration: {
      id: "type2_migration",
      badge: "CONCEPT UNLOCKED \xB7 1/5",
      title: "Type-II Disk Migration",
      summary: "Hyperion-J is so massive that its gravity clears a dark circular lane\u2014a gap\u2014inside the swirling amber gas disk. As the surrounding gas slowly flows toward the star, it carries the giant planet inward along with it.",
      plainTerm: "Viscosity",
      plainDefinition: 'How "thick" or syrupy the gas disk is. Higher viscosity pushes gas\u2014and the giant planet trapped in its gap\u2014inward much faster.',
      realWorldFact: "Astronomers using the ALMA radio telescope in Chile have directly photographed dark planet-carved gaps inside real baby star disks like HL Tauri."
    },
    frost_line: {
      id: "frost_line",
      badge: "CONCEPT UNLOCKED \xB7 2/5",
      title: "Crossing the Frost Line",
      summary: "Your giant planet just crossed the 2.7 AU Frost Line! Beyond this icy boundary, water freezes solid so giant cores can rapidly gather massive gas envelopes. Inside it, planets must survive scorching starlight.",
      plainTerm: "Frost Line (Snow Line)",
      plainDefinition: "The distance from a star where space gets cold enough for water vapor to freeze into solid ice grains.",
      realWorldFact: "In our own Solar System, the Frost Line sits inside the Asteroid Belt between Mars and Jupiter\u2014separating rocky inner worlds from outer gas giants."
    },
    kozai_lidov: {
      id: "kozai_lidov",
      badge: "CONCEPT UNLOCKED \xB7 3/5",
      title: "Kozai-Lidov Eccentricity Pumping",
      summary: "With the binary companion tilted past the critical 39.2\xB0 angle, its tug-of-war gravity rhythmically stretches Hyperion-J's orbit into a steep, elongated ellipse that dives deep into the inner system.",
      plainTerm: "Eccentricity (e)",
      plainDefinition: "How stretched-out an orbit is. e = 0.00 is a perfect circle; e = 0.80 is a long, narrow oval that swoops dangerously close to the star.",
      realWorldFact: "Many real Hot Jupiters orbit backwards or sideways relative to their host star's spin\u2014a smoking-gun clue that Kozai-Lidov tilting shook up their system!"
    },
    scattering: {
      id: "scattering",
      badge: "CONCEPT UNLOCKED \xB7 4/5",
      title: "Hot-Jupiter Bowling Ball Scattering!",
      summary: "A plunging gas giant packs hundreds of times more mass than a rocky planet. When it swoops past an inner world, its gravitational slingshot flings the smaller planet onto a wild orbit\u2014or ejects it into deep space!",
      plainTerm: "Gravitational Slingshot",
      plainDefinition: "A close pass where a massive planet transfers huge orbital energy to a smaller world, flinging it away like a cue ball hitting a marble.",
      realWorldFact: "Space telescopes like Kepler and TESS found that most Hot Jupiters are lonely\u2014confirming that violent migrations often clear out inner Earth-like neighbors."
    },
    inner_edge_halt: {
      id: "inner_edge_halt",
      badge: "CONCEPT UNLOCKED \xB7 5/5",
      title: "Hot Jupiter Formed at Inner Disk Edge!",
      summary: "Hyperion-J has reached the inner magnetic cavity (~0.06 AU)\u2014closer to its star than Mercury is to our Sun! With no more gas inside this cavity to drag it further, the roasting giant halts in a blazing 5-day orbit.",
      plainTerm: "Hot Jupiter",
      plainDefinition: "A gas giant planet orbiting extremely close to its star (under 0.1 AU), with glowing clouds heated above 1,000 \xB0C.",
      realWorldFact: "51 Pegasi b, the very first exoplanet found around a Sun-like star in 1995, was a Hot Jupiter orbiting in just 4.2 Earth days\u2014earning the 2019 Nobel Prize in Physics."
    }
  };
  var GLOSSARY_ITEMS = [
    {
      term: "AU (Astronomical Unit)",
      def: "The average distance from Earth to the Sun (~150 million km). Mercury is at 0.39 AU; Jupiter is at 5.2 AU."
    },
    {
      term: "Semi-Major Axis (a)",
      def: "The average orbital distance from a planet to its star, measured in AU."
    },
    {
      term: "Eccentricity (e)",
      def: "How oval-shaped an orbit is: 0.00 is a circle, while 0.85 is a stretched, plunging oval."
    },
    {
      term: "Frost Line (2.7 AU)",
      def: "The icy border where water freezes solid, giving giant planets enough material to form."
    },
    {
      term: "Gas-Disk Viscosity",
      def: "How thick and sticky the swirling protoplanetary gas disk is; drives Type-II inward migration."
    },
    {
      term: "Kozai-Lidov Effect",
      def: "When a companion star tilted above 39.2\xB0 stretches a planet's orbit into dramatic inner-system plunges."
    }
  ];

  // src/ui/hudController.ts
  var HudController = class {
    cb;
    titleOverlay = document.getElementById("title-overlay");
    hudRoot = document.getElementById("hud-root");
    btnStart = document.getElementById("btn-start");
    classBadge = document.getElementById("classification-badge");
    classLabel = document.getElementById("classification-label");
    simTimeVal = document.getElementById("sim-time-val");
    discoveryCount = document.getElementById("discovery-count");
    btnMute = document.getElementById("btn-mute");
    btnGlossary = document.getElementById("btn-glossary");
    chkAutoExplain = document.getElementById("chk-auto-explain");
    sliderViscosity = document.getElementById("slider-viscosity");
    valViscosity = document.getElementById("val-viscosity");
    btnBinaryToggle = document.getElementById("btn-binary-toggle");
    binaryTiltWrap = document.getElementById("binary-tilt-wrap");
    sliderTilt = document.getElementById("slider-tilt");
    valTilt = document.getElementById("val-tilt");
    btnPlayPause = document.getElementById("btn-play-pause");
    btnReset = document.getElementById("btn-reset");
    presetButtons = Array.from(document.querySelectorAll(".btn-preset"));
    speedButtons = Array.from(document.querySelectorAll(".btn-speed"));
    giantZoneTag = document.getElementById("giant-zone-tag");
    teleA = document.getElementById("tele-a");
    teleE = document.getElementById("tele-e");
    telePeriod = document.getElementById("tele-period");
    telePeri = document.getElementById("tele-peri");
    rockyList = document.getElementById("rocky-list");
    telescopeLog = document.getElementById("telescope-log");
    // Mobile portrait tabs
    tabControls = document.getElementById("tab-controls");
    tabTelemetry = document.getElementById("tab-telemetry");
    panelControls = document.getElementById("panel-controls");
    panelTelemetry = document.getElementById("panel-telemetry");
    // Tutorial wizard
    tutorialModal = document.getElementById("tutorial-modal");
    tutStepBadge = document.getElementById("tut-step-badge");
    tutTitle = document.getElementById("tut-title");
    tutBody = document.getElementById("tut-body");
    tutTip = document.getElementById("tut-tip");
    btnTutPrev = document.getElementById("btn-tut-prev");
    btnTutNext = document.getElementById("btn-tut-next");
    btnTutSkip = document.getElementById("btn-tut-skip");
    // Concept popup
    conceptModal = document.getElementById("concept-modal");
    conceptBadge = document.getElementById("concept-badge");
    conceptTitle = document.getElementById("concept-title");
    conceptSummary = document.getElementById("concept-summary");
    conceptTerm = document.getElementById("concept-term");
    conceptDef = document.getElementById("concept-def");
    conceptFact = document.getElementById("concept-fact");
    btnConceptClose = document.getElementById("btn-concept-close");
    // Glossary modal
    glossaryModal = document.getElementById("glossary-modal");
    glossaryList = document.getElementById("glossary-list");
    btnGlossaryClose = document.getElementById("btn-glossary-close");
    btnGlossaryDone = document.getElementById("btn-glossary-done");
    btnReplayTutorial = document.getElementById("btn-replay-tutorial");
    tutorialActive = false;
    activeConceptId = null;
    tutorialStep = 0;
    lastLogHeadId = -1;
    constructor(cb) {
      this.cb = cb;
      this.populateGlossary();
      this.bindEvents();
      this.setMobileTab("controls");
    }
    populateGlossary() {
      this.glossaryList.innerHTML = GLOSSARY_ITEMS.map(
        (item) => `<div class="glossary-entry"><strong>${item.term}</strong><span>${item.def}</span></div>`
      ).join("");
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        this.cb.onStart();
      });
      this.presetButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          this.cb.onClickSfx();
          const preset = btn.dataset.preset;
          this.cb.onPreset(preset);
        });
      });
      this.sliderViscosity.addEventListener("input", () => {
        const val = Number(this.sliderViscosity.value);
        this.valViscosity.textContent = `${val}%`;
        this.cb.onViscosity(val);
      });
      this.btnBinaryToggle.addEventListener("click", () => {
        this.cb.onClickSfx();
        const next = this.btnBinaryToggle.getAttribute("aria-pressed") !== "true";
        this.cb.onBinaryToggle(next);
      });
      this.sliderTilt.addEventListener("input", () => {
        const deg = Number(this.sliderTilt.value);
        this.valTilt.textContent = `${deg}\xB0`;
        this.cb.onBinaryTilt(deg);
      });
      this.btnPlayPause.addEventListener("click", () => {
        this.cb.onClickSfx();
        this.cb.onPlayPause();
      });
      this.speedButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          this.cb.onClickSfx();
          const spd = Number(btn.dataset.speed);
          this.cb.onSpeed(spd);
        });
      });
      this.btnReset.addEventListener("click", () => {
        this.cb.onClickSfx();
        this.cb.onReset();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.cb.onMuteToggle();
        this.updateMuteButton(muted);
      });
      this.btnGlossary.addEventListener("click", () => {
        this.cb.onClickSfx();
        this.glossaryModal.classList.remove("hidden");
      });
      const closeGlossary = () => {
        this.cb.onClickSfx();
        this.glossaryModal.classList.add("hidden");
      };
      this.btnGlossaryClose.addEventListener("click", closeGlossary);
      this.btnGlossaryDone.addEventListener("click", closeGlossary);
      this.btnReplayTutorial.addEventListener("click", () => {
        this.cb.onClickSfx();
        this.glossaryModal.classList.add("hidden");
        this.openTutorial();
      });
      this.btnTutPrev.addEventListener("click", () => {
        this.cb.onClickSfx();
        if (this.tutorialStep > 0) {
          this.tutorialStep--;
          this.renderTutorialStep();
        }
      });
      this.btnTutNext.addEventListener("click", () => {
        this.cb.onClickSfx();
        if (this.tutorialStep < TUTORIAL_STEPS.length - 1) {
          this.tutorialStep++;
          this.renderTutorialStep();
        } else {
          this.closeTutorial();
        }
      });
      this.btnTutSkip.addEventListener("click", () => {
        this.cb.onClickSfx();
        this.closeTutorial();
      });
      this.btnConceptClose.addEventListener("click", () => {
        this.cb.onClickSfx();
        this.closeConceptPopup();
      });
      this.tabControls.addEventListener("click", () => {
        this.cb.onClickSfx();
        this.setMobileTab("controls");
      });
      this.tabTelemetry.addEventListener("click", () => {
        this.cb.onClickSfx();
        this.setMobileTab("telemetry");
      });
    }
    setMobileTab(tab) {
      const isControls = tab === "controls";
      this.tabControls.classList.toggle("active", isControls);
      this.tabTelemetry.classList.toggle("active", !isControls);
      this.panelControls.classList.toggle("mobile-hidden", !isControls);
      this.panelTelemetry.classList.toggle("mobile-hidden", isControls);
    }
    showGameplay() {
      this.titleOverlay.classList.add("hidden");
      this.hudRoot.classList.remove("hidden");
    }
    isAutoExplainEnabled() {
      return this.chkAutoExplain.checked;
    }
    updateMuteButton(muted) {
      this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      this.btnMute.title = muted ? "Unmute Audio" : "Mute Audio";
    }
    openTutorial() {
      this.tutorialActive = true;
      this.tutorialStep = 0;
      this.tutorialModal.classList.remove("hidden");
      this.renderTutorialStep();
    }
    closeTutorial() {
      this.tutorialActive = false;
      this.clearHighlights();
      this.tutorialModal.classList.add("hidden");
      this.cb.onTutorialDone();
    }
    clearHighlights() {
      document.querySelectorAll(".highlight-pulse").forEach((el) => el.classList.remove("highlight-pulse"));
    }
    renderTutorialStep() {
      this.clearHighlights();
      const step = TUTORIAL_STEPS[this.tutorialStep];
      this.tutStepBadge.textContent = `STEP ${this.tutorialStep + 1} OF ${TUTORIAL_STEPS.length} \xB7 QUICK TOUR`;
      this.tutTitle.textContent = step.title;
      this.tutBody.textContent = step.body;
      this.tutTip.textContent = `Tip: ${step.tip}`;
      this.btnTutPrev.style.visibility = this.tutorialStep === 0 ? "hidden" : "visible";
      this.btnTutNext.textContent = this.tutorialStep === TUTORIAL_STEPS.length - 1 ? "Start Modeling!" : "Next";
      if (step.highlightTarget && step.highlightTarget !== "canvas") {
        const target = document.getElementById(step.highlightTarget);
        target?.classList.add("highlight-pulse");
      }
    }
    showConceptPopup(id) {
      const data = CONCEPT_POPUPS[id];
      if (!data) return;
      this.activeConceptId = id;
      this.conceptBadge.textContent = data.badge;
      this.conceptTitle.textContent = data.title;
      this.conceptSummary.textContent = data.summary;
      this.conceptTerm.textContent = data.plainTerm;
      this.conceptDef.textContent = data.plainDefinition;
      this.conceptFact.textContent = data.realWorldFact;
      this.conceptModal.classList.remove("hidden");
    }
    closeConceptPopup() {
      this.activeConceptId = null;
      this.conceptModal.classList.add("hidden");
      this.cb.onConceptClosed();
    }
    syncFromSnapshot(snap) {
      this.classLabel.textContent = snap.classification.label;
      this.classBadge.className = `classification-badge tone-${snap.classification.tone}`;
      this.simTimeVal.textContent = `${snap.timeMyr.toFixed(2)} Myr`;
      this.discoveryCount.textContent = `${snap.discoveredCount} / ${snap.totalConcepts}`;
      this.presetButtons.forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.preset === snap.params.preset);
      });
      if (document.activeElement !== this.sliderViscosity) {
        this.sliderViscosity.value = String(snap.params.viscosity);
      }
      this.valViscosity.textContent = `${snap.params.viscosity}%`;
      this.btnBinaryToggle.setAttribute("aria-pressed", String(snap.params.binaryEnabled));
      this.btnBinaryToggle.textContent = snap.params.binaryEnabled ? "ON" : "OFF";
      this.binaryTiltWrap.classList.toggle("disabled", !snap.params.binaryEnabled);
      if (document.activeElement !== this.sliderTilt) {
        this.sliderTilt.value = String(snap.params.binaryTiltDeg);
      }
      this.valTilt.textContent = `${snap.params.binaryTiltDeg}\xB0`;
      this.btnPlayPause.textContent = snap.params.paused ? "PLAY" : "PAUSE";
      this.speedButtons.forEach((btn) => {
        btn.classList.toggle("active", Number(btn.dataset.speed) === snap.params.speed);
      });
      this.giantZoneTag.textContent = snap.giant.zone;
      this.teleA.textContent = `${snap.giant.a.toFixed(2)} AU`;
      this.teleE.textContent = snap.giant.e.toFixed(2);
      if (snap.giant.periodYr < 0.25) {
        this.telePeriod.textContent = `${Math.max(1, Math.round(snap.giant.periodYr * 365))} d`;
      } else {
        this.telePeriod.textContent = `${snap.giant.periodYr.toFixed(1)} yr`;
      }
      this.telePeri.textContent = `${snap.giant.perihelionAu.toFixed(2)} AU`;
      this.rockyList.innerHTML = snap.rocky.map(
        (p) => `
      <div class="rocky-row">
        <span class="rocky-name-wrap">
          <span class="rocky-dot" style="background:${p.color}"></span>
          <span>${p.name}</span>
        </span>
        <span class="status-pill status-${p.status}">${p.status}</span>
      </div>`
      ).join("");
      const headId = snap.log.length > 0 ? snap.log[0].id : -1;
      if (headId !== this.lastLogHeadId) {
        this.lastLogHeadId = headId;
        this.telescopeLog.innerHTML = snap.log.map(
          (entry) => `
        <div class="log-item kind-${entry.kind}">
          <div class="log-head">
            <span>${entry.title}</span>
            <span class="log-time">${entry.timeMyr.toFixed(2)} Myr</span>
          </div>
          <div class="log-detail">${entry.detail}</div>
        </div>`
        ).join("");
      }
    }
  };

  // src/main.ts
  var HotJupiterApp = class {
    sim;
    renderer;
    sound;
    hud;
    screen = "title";
    rafId = 0;
    lastTimestamp = 0;
    hudSyncTimer = 0;
    hasSeenTutorial = false;
    conceptQueue = [];
    wasPausedBeforePopup = false;
    constructor() {
      const canvas = document.getElementById("orbital-canvas");
      this.sim = new OrbitalSimulation("gentle");
      this.renderer = new OrbitalRenderer(canvas);
      this.sound = new SoundController();
      this.hud = new HudController({
        onStart: () => this.startGame(),
        onPreset: (preset) => this.applyPreset(preset),
        onViscosity: (val) => {
          this.sim.setViscosity(val);
          this.syncHudNow();
        },
        onBinaryToggle: (enabled) => {
          this.sim.setBinary(enabled);
          this.syncHudNow();
        },
        onBinaryTilt: (deg) => {
          this.sim.setBinary(this.sim.params.binaryEnabled, deg);
          this.syncHudNow();
        },
        onPlayPause: () => {
          this.sim.params.paused = !this.sim.params.paused;
          this.syncHudNow();
        },
        onSpeed: (speed) => {
          this.sim.setSpeed(speed);
          this.syncHudNow();
        },
        onReset: () => {
          this.sim.reset(this.sim.params.preset, false);
          this.syncHudNow();
        },
        onMuteToggle: () => this.sound.toggleMute(),
        onTutorialDone: () => {
          this.sim.params.paused = false;
          this.syncHudNow();
        },
        onConceptClosed: () => {
          this.showNextQueuedConceptOrResume();
        },
        onClickSfx: () => this.sound.playClick()
      });
      this.hud.updateMuteButton(this.sound.isMuted());
      this.bindSimEvents();
      this.bindGlobalEvents();
      this.registerWindowHandle();
      this.syncHudNow();
      document.fonts?.ready.finally(() => {
        this.renderer.resize();
      });
      this.lastTimestamp = performance.now();
      this.rafId = requestAnimationFrame((ts) => this.loop(ts));
    }
    bindSimEvents() {
      this.sim.events.on("concept", (id) => {
        if (this.screen !== "playing") return;
        if (!this.hud.isAutoExplainEnabled()) return;
        if (this.hud.tutorialActive || this.hud.activeConceptId) {
          if (!this.conceptQueue.includes(id)) {
            this.conceptQueue.push(id);
          }
          return;
        }
        this.presentConcept(id);
      });
      this.sim.events.on("scatter", (_planetName, ejected) => {
        if (this.screen === "playing") {
          this.sound.playScatter(ejected);
          navigator.vibrate?.(ejected ? 22 : 12);
        }
      });
      this.sim.events.on("halt", () => {
        if (this.screen === "playing") {
          this.sound.playHalt();
        }
      });
    }
    presentConcept(id) {
      this.wasPausedBeforePopup = this.sim.params.paused;
      this.sim.params.paused = true;
      this.sound.playPopup();
      this.hud.showConceptPopup(id);
      this.syncHudNow();
    }
    showNextQueuedConceptOrResume() {
      const next = this.conceptQueue.shift();
      if (next) {
        this.presentConcept(next);
      } else {
        this.sim.params.paused = this.wasPausedBeforePopup;
        this.syncHudNow();
      }
    }
    bindGlobalEvents() {
      window.addEventListener("resize", () => {
        this.renderer.resize();
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.code === "Space" || e.code === "Enter")) {
          e.preventDefault();
          this.startGame();
          return;
        }
        if (this.screen === "playing") {
          if (e.code === "Space" && !this.hud.activeConceptId && !this.hud.tutorialActive) {
            e.preventDefault();
            this.sim.params.paused = !this.sim.params.paused;
            this.sound.playClick();
            this.syncHudNow();
          } else if (e.code === "KeyR" && !this.hud.activeConceptId) {
            this.sim.reset(this.sim.params.preset, false);
            this.sound.playClick();
            this.syncHudNow();
          } else if (e.code === "KeyM") {
            const muted = this.sound.toggleMute();
            this.hud.updateMuteButton(muted);
          } else if (e.code === "Escape") {
            if (this.hud.activeConceptId) {
              this.hud.closeConceptPopup();
            } else if (this.hud.tutorialActive) {
              this.hud.closeTutorial();
            }
          }
        }
      });
    }
    startGame() {
      if (this.screen === "playing") return;
      this.screen = "playing";
      this.renderer.setTitleMode(false);
      void this.sound.unlockAndStart();
      this.sound.playClick();
      this.hud.showGameplay();
      this.sim.reset("gentle", false);
      if (!this.hasSeenTutorial) {
        this.hasSeenTutorial = true;
        this.sim.params.paused = true;
        this.hud.openTutorial();
      }
      this.syncHudNow();
    }
    applyPreset(preset) {
      this.conceptQueue = [];
      this.sim.reset(preset, false);
      this.sim.params.paused = false;
      this.syncHudNow();
    }
    syncHudNow() {
      const snap = this.sim.getSnapshot();
      this.hud.syncFromSnapshot(snap);
      this.updateWindowGameState(snap);
    }
    updateWindowGameState(snap = this.sim.getSnapshot()) {
      if (!window.game) return;
      const rockyAlive = snap.rocky.filter((p) => p.status !== "ejected" && p.status !== "engulfed").length;
      const rockyEjected = snap.rocky.filter((p) => p.status === "ejected" || p.status === "engulfed").length;
      window.game.state = {
        screen: this.screen,
        score: snap.discoveredCount * 100,
        lives: rockyAlive,
        timeMyr: Number(snap.timeMyr.toFixed(3)),
        preset: snap.params.preset,
        classification: snap.classification.label,
        giantA: Number(snap.giant.a.toFixed(3)),
        giantE: Number(snap.giant.e.toFixed(3)),
        rockyAlive,
        rockyEjected,
        discoveredConcepts: Array.from(this.sim.discoveredConcepts),
        tutorialActive: this.hud.tutorialActive,
        activeConceptPopup: this.hud.activeConceptId,
        paused: snap.params.paused,
        muted: this.sound.isMuted(),
        player: { x: Number(this.sim.giant.x.toFixed(3)), y: Number(this.sim.giant.y.toFixed(3)) }
      };
    }
    registerWindowHandle() {
      window.game = {
        state: {
          screen: "title",
          score: 0,
          lives: 3,
          timeMyr: 0,
          preset: "gentle",
          classification: "Protoplanetary Disk System",
          giantA: 4.65,
          giantE: 0.03,
          rockyAlive: 3,
          rockyEjected: 0,
          discoveredConcepts: [],
          tutorialActive: false,
          activeConceptPopup: null,
          paused: false,
          muted: false,
          player: { x: 0, y: 0 }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.sim.step(dt, this.screen === "title");
          }
          this.renderer.render(this.sim, 0);
          this.syncHudNow();
        },
        pause: () => {
          this.sim.params.paused = true;
          this.syncHudNow();
        },
        resume: () => {
          this.sim.params.paused = false;
          this.syncHudNow();
        },
        setPreset: (preset) => {
          this.applyPreset(preset);
        },
        setViscosity: (val) => {
          this.sim.setViscosity(val);
          this.syncHudNow();
        },
        setBinary: (enabled, tiltDeg) => {
          this.sim.setBinary(enabled, tiltDeg);
          this.syncHudNow();
        },
        reset: () => {
          this.sim.reset(this.sim.params.preset, false);
          this.syncHudNow();
        },
        startGame: () => {
          this.startGame();
        },
        dismissTutorial: () => {
          if (this.hud.tutorialActive) this.hud.closeTutorial();
        },
        dismissPopup: () => {
          if (this.hud.activeConceptId) this.hud.closeConceptPopup();
        }
      };
    }
    loop(ts) {
      const dt = Math.min(0.05, Math.max(1e-3, (ts - this.lastTimestamp) / 1e3));
      this.lastTimestamp = ts;
      this.sim.step(dt, this.screen === "title");
      this.renderer.render(this.sim, dt);
      if (this.screen === "playing") {
        this.sound.updateMigrationHum(
          this.sim.giant.migrationRate,
          !this.sim.params.paused && !this.sim.giant.haltedAtEdge
        );
      }
      this.hudSyncTimer += dt;
      if (this.hudSyncTimer >= 0.1) {
        this.hudSyncTimer = 0;
        this.syncHudNow();
      }
      this.rafId = requestAnimationFrame((nextTs) => this.loop(nextTs));
    }
  };
  new HotJupiterApp();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4LmpzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8vc291bmRDb250cm9sbGVyLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL3NpbS9vcmJpdGFsUGh5c2ljcy50cyIsICIuLi9zcmMvcmVuZGVyL29yYml0YWxSZW5kZXJlci50cyIsICIuLi9zcmMvc2ltL2NvbmNlcHRzLnRzIiwgIi4uL3NyYy91aS9odWRDb250cm9sbGVyLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgU291bmRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBodW1Pc2M6IE9zY2lsbGF0b3JOb2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaHVtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjYyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdob3RfanVwaXRlcl9kcmlmdF9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDY1XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgdW5sb2NrQW5kU3RhcnQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSB7XG4gICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX29yYml0YWwubXAzJyxcbiAgICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgICAgIHBvcHVwOiAnYXNzZXRzL2F1ZGlvL3NmeF9wb3B1cC53YXYnLFxuICAgICAgICBzY2F0dGVyOiAnYXNzZXRzL2F1ZGlvL3NmeF9zY2F0dGVyLndhdicsXG4gICAgICAgIGVqZWN0OiAnYXNzZXRzL2F1ZGlvL3NmeF9lamVjdC53YXYnLFxuICAgICAgICBoYWx0OiAnYXNzZXRzL2F1ZGlvL3NmeF9oYWx0LndhdidcbiAgICAgIH0pO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogOTAwIH0pO1xuICAgICAgdGhpcy5pbml0TWlncmF0aW9uSHVtKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBpbml0TWlncmF0aW9uSHVtKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBkZXN0ID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFkZXN0IHx8IHRoaXMuaHVtT3NjKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIG9zYy5mcmVxdWVuY3kudmFsdWUgPSA2ODtcbiAgICAgIGZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgICAgZmlsdGVyLmZyZXF1ZW5jeS52YWx1ZSA9IDE4MDtcbiAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IDAuMDtcbiAgICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChkZXN0KTtcbiAgICAgIG9zYy5zdGFydCgpO1xuICAgICAgdGhpcy5odW1Pc2MgPSBvc2M7XG4gICAgICB0aGlzLmh1bUdhaW4gPSBnYWluO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGlmIEF1ZGlvQ29udGV4dCBpcyBzdGlsbCBzdXNwZW5kZWQgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZU1pZ3JhdGlvbkh1bShtaWdyYXRpb25SYXRlOiBudW1iZXIsIGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICghdGhpcy5odW1HYWluIHx8ICF0aGlzLmh1bU9zYyB8fCAhdGhpcy5hdWRpby5jb250ZXh0KSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gdGhpcy5hdWRpby5jb250ZXh0LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IHRhcmdldEdhaW4gPSBhY3RpdmUgPyBNYXRoLm1pbigwLjA4LCBtaWdyYXRpb25SYXRlICogMC4xNikgOiAwO1xuICAgIGNvbnN0IHRhcmdldEZyZXEgPSA2MiArIE1hdGgubWluKDQ4LCBtaWdyYXRpb25SYXRlICogNzUpO1xuICAgIHRoaXMuaHVtR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSh0YXJnZXRHYWluLCBub3csIDAuMTgpO1xuICAgIHRoaXMuaHVtT3NjLmZyZXF1ZW5jeS5zZXRUYXJnZXRBdFRpbWUodGFyZ2V0RnJlcSwgbm93LCAwLjIpO1xuICB9XG5cbiAgcHVibGljIHBsYXlDbGljaygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjQ1LCBqaXR0ZXI6IDAuMDQgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVBvcHVwKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3BvcHVwJywgeyB2b2x1bWU6IDAuNTUgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVNjYXR0ZXIoZWplY3RlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoZWplY3RlZCA/ICdlamVjdCcgOiAnc2NhdHRlcicsIHsgdm9sdW1lOiAwLjY1LCBqaXR0ZXI6IDAuMDYgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUhhbHQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnaGFsdCcsIHsgdm9sdW1lOiAwLjY1IH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiBuZXh0O1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdHJ5IHtcbiAgICAgIHRoaXMuaHVtT3NjPy5zdG9wKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBpZ25vcmVcbiAgICB9XG4gICAgdGhpcy5odW1Pc2MgPSBudWxsO1xuICAgIHRoaXMuaHVtR2FpbiA9IG51bGw7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHR5cGUge1xuICBCaW5hcnlDb21wYW5pb24sXG4gIENvbmNlcHRJZCxcbiAgR2FzR2lhbnQsXG4gIFByZXNldElkLFxuICBSb2NreVBsYW5ldCxcbiAgU2hvY2t3YXZlVmZ4LFxuICBTaW1QYXJhbXMsXG4gIFNpbVNuYXBzaG90LFxuICBTcGFya1ZmeCxcbiAgU3lzdGVtQ2xhc3NpZmljYXRpb24sXG4gIFRlbGVzY29wZUxvZ0VudHJ5XG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFdPUkxEX01BWF9BVSA9IDguNDtcbmV4cG9ydCBjb25zdCBGUk9TVF9MSU5FX0FVID0gMi43O1xuZXhwb3J0IGNvbnN0IElOTkVSX0NBVklUWV9BVSA9IDAuMDU4O1xuZXhwb3J0IGNvbnN0IERJU0tfT1VURVJfQVUgPSA1Ljk7XG5leHBvcnQgY29uc3QgS09aQUlfQ1JJVElDQUxfREVHID0gMzkuMjtcblxuZXhwb3J0IGludGVyZmFjZSBTaW1FdmVudHMge1xuICBjb25jZXB0OiAoaWQ6IENvbmNlcHRJZCkgPT4gdm9pZDtcbiAgc2NhdHRlcjogKHBsYW5ldE5hbWU6IHN0cmluZywgZWplY3RlZDogYm9vbGVhbikgPT4gdm9pZDtcbiAgaGFsdDogKCkgPT4gdm9pZDtcbiAgbG9nOiAoZW50cnk6IFRlbGVzY29wZUxvZ0VudHJ5KSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY29uc3QgUFJFU0VUX0NPTkZJR1M6IFJlY29yZDxcbiAgUHJlc2V0SWQsXG4gIHsgdmlzY29zaXR5OiBudW1iZXI7IGJpbmFyeUVuYWJsZWQ6IGJvb2xlYW47IGJpbmFyeVRpbHREZWc6IG51bWJlcjsgbGFiZWw6IHN0cmluZyB9XG4+ID0ge1xuICBnZW50bGU6IHtcbiAgICB2aXNjb3NpdHk6IDc4LFxuICAgIGJpbmFyeUVuYWJsZWQ6IGZhbHNlLFxuICAgIGJpbmFyeVRpbHREZWc6IDE1LFxuICAgIGxhYmVsOiAnR2VudGxlIEhhbHQnXG4gIH0sXG4gIGJvd2xpbmc6IHtcbiAgICB2aXNjb3NpdHk6IDE0LFxuICAgIGJpbmFyeUVuYWJsZWQ6IHRydWUsXG4gICAgYmluYXJ5VGlsdERlZzogNzQsXG4gICAgbGFiZWw6ICdCb3dsaW5nIEJhbGwnXG4gIH0sXG4gIGN1c3RvbToge1xuICAgIHZpc2Nvc2l0eTogNDgsXG4gICAgYmluYXJ5RW5hYmxlZDogdHJ1ZSxcbiAgICBiaW5hcnlUaWx0RGVnOiA0NSxcbiAgICBsYWJlbDogJ0N1c3RvbSBMYWInXG4gIH1cbn07XG5cbi8qKlxuICogU29sdmUgS2VwbGVyJ3MgRXF1YXRpb24gTSA9IEUgLSBlKnNpbihFKSB1c2luZyBOZXd0b24tUmFwaHNvbiBpdGVyYXRpb25zLlxuICovXG5mdW5jdGlvbiBzb2x2ZUtlcGxlcihNOiBudW1iZXIsIGU6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IG1Ob3JtID0gKChNICUgKE1hdGguUEkgKiAyKSkgKyBNYXRoLlBJICogMikgJSAoTWF0aC5QSSAqIDIpO1xuICBsZXQgRSA9IGUgPCAwLjggPyBtTm9ybSA6IE1hdGguUEk7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgY29uc3QgZiA9IEUgLSBlICogTWF0aC5zaW4oRSkgLSBtTm9ybTtcbiAgICBjb25zdCBmcCA9IDEgLSBlICogTWF0aC5jb3MoRSk7XG4gICAgRSAtPSBmIC8gTWF0aC5tYXgoZnAsIDAuMDUpO1xuICB9XG4gIHJldHVybiBFO1xufVxuXG4vKipcbiAqIENvbnZlcnQgb3JiaXRhbCBlbGVtZW50cyAoYSwgZSwgb21lZ2EsIE0pIHRvIDJEIGhlbGlvY2VudHJpYyBDYXJ0ZXNpYW4gcG9zaXRpb24gaW4gQVUuXG4gKi9cbmZ1bmN0aW9uIGVsZW1lbnRzVG9Qb3NpdGlvbihhOiBudW1iZXIsIGU6IG51bWJlciwgb21lZ2E6IG51bWJlciwgTTogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgcjogbnVtYmVyIH0ge1xuICBjb25zdCBFID0gc29sdmVLZXBsZXIoTSwgZSk7XG4gIGNvbnN0IGNvc0UgPSBNYXRoLmNvcyhFKTtcbiAgY29uc3Qgc2luRSA9IE1hdGguc2luKEUpO1xuICBjb25zdCBzcXJ0T25lTWludXNFMiA9IE1hdGguc3FydChNYXRoLm1heCgwLjAwMDEsIDEgLSBlICogZSkpO1xuICBjb25zdCB4T3JiID0gYSAqIChjb3NFIC0gZSk7XG4gIGNvbnN0IHlPcmIgPSBhICogc3FydE9uZU1pbnVzRTIgKiBzaW5FO1xuICBjb25zdCBjb3NXID0gTWF0aC5jb3Mob21lZ2EpO1xuICBjb25zdCBzaW5XID0gTWF0aC5zaW4ob21lZ2EpO1xuICBjb25zdCB4ID0geE9yYiAqIGNvc1cgLSB5T3JiICogc2luVztcbiAgY29uc3QgeSA9IHhPcmIgKiBzaW5XICsgeU9yYiAqIGNvc1c7XG4gIHJldHVybiB7IHgsIHksIHI6IE1hdGguaHlwb3QoeCwgeSkgfTtcbn1cblxuZXhwb3J0IGNsYXNzIE9yYml0YWxTaW11bGF0aW9uIHtcbiAgcHVibGljIHJlYWRvbmx5IGV2ZW50cyA9IG5ldyBFdmVudEVtaXR0ZXI8U2ltRXZlbnRzPigpO1xuXG4gIHB1YmxpYyB0aW1lTXlyID0gMDtcbiAgcHVibGljIGRpc2tBbmdsZSA9IDA7XG4gIHB1YmxpYyBwYXJhbXM6IFNpbVBhcmFtcztcbiAgcHVibGljIGdpYW50ITogR2FzR2lhbnQ7XG4gIHB1YmxpYyByb2NreTogUm9ja3lQbGFuZXRbXSA9IFtdO1xuICBwdWJsaWMgYmluYXJ5ITogQmluYXJ5Q29tcGFuaW9uO1xuICBwdWJsaWMgc2hvY2t3YXZlczogU2hvY2t3YXZlVmZ4W10gPSBbXTtcbiAgcHVibGljIHNwYXJrczogU3BhcmtWZnhbXSA9IFtdO1xuICBwdWJsaWMgbG9nOiBUZWxlc2NvcGVMb2dFbnRyeVtdID0gW107XG4gIHB1YmxpYyBkaXNjb3ZlcmVkQ29uY2VwdHMgPSBuZXcgU2V0PENvbmNlcHRJZD4oKTtcblxuICBwcml2YXRlIG5leHRMb2dJZCA9IDE7XG4gIHByaXZhdGUgdHJhaWxUaW1lciA9IDA7XG4gIHByaXZhdGUgdHlwZTJUcmlnZ2VyZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBrb3phaVRyaWdnZXJlZCA9IGZhbHNlO1xuICBwcml2YXRlIHNjYXR0ZXJUcmlnZ2VyZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3Rvcihpbml0aWFsUHJlc2V0OiBQcmVzZXRJZCA9ICdnZW50bGUnKSB7XG4gICAgY29uc3QgY2ZnID0gUFJFU0VUX0NPTkZJR1NbaW5pdGlhbFByZXNldF07XG4gICAgdGhpcy5wYXJhbXMgPSB7XG4gICAgICB2aXNjb3NpdHk6IGNmZy52aXNjb3NpdHksXG4gICAgICBiaW5hcnlFbmFibGVkOiBjZmcuYmluYXJ5RW5hYmxlZCxcbiAgICAgIGJpbmFyeVRpbHREZWc6IGNmZy5iaW5hcnlUaWx0RGVnLFxuICAgICAgc3BlZWQ6IDEsXG4gICAgICBwYXVzZWQ6IGZhbHNlLFxuICAgICAgcHJlc2V0OiBpbml0aWFsUHJlc2V0XG4gICAgfTtcbiAgICB0aGlzLnJlc2V0KGluaXRpYWxQcmVzZXQsIGZhbHNlKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldChwcmVzZXQ/OiBQcmVzZXRJZCwgY2xlYXJEaXNjb3ZlcmVkID0gZmFsc2UpOiB2b2lkIHtcbiAgICBpZiAocHJlc2V0KSB7XG4gICAgICBjb25zdCBjZmcgPSBQUkVTRVRfQ09ORklHU1twcmVzZXRdO1xuICAgICAgdGhpcy5wYXJhbXMucHJlc2V0ID0gcHJlc2V0O1xuICAgICAgdGhpcy5wYXJhbXMudmlzY29zaXR5ID0gY2ZnLnZpc2Nvc2l0eTtcbiAgICAgIHRoaXMucGFyYW1zLmJpbmFyeUVuYWJsZWQgPSBjZmcuYmluYXJ5RW5hYmxlZDtcbiAgICAgIHRoaXMucGFyYW1zLmJpbmFyeVRpbHREZWcgPSBjZmcuYmluYXJ5VGlsdERlZztcbiAgICB9XG5cbiAgICBpZiAoY2xlYXJEaXNjb3ZlcmVkKSB7XG4gICAgICB0aGlzLmRpc2NvdmVyZWRDb25jZXB0cy5jbGVhcigpO1xuICAgIH1cblxuICAgIHRoaXMudGltZU15ciA9IDA7XG4gICAgdGhpcy50cmFpbFRpbWVyID0gMDtcbiAgICB0aGlzLnNob2Nrd2F2ZXMgPSBbXTtcbiAgICB0aGlzLnNwYXJrcyA9IFtdO1xuICAgIHRoaXMubG9nID0gW107XG4gICAgdGhpcy50eXBlMlRyaWdnZXJlZCA9IGZhbHNlO1xuICAgIHRoaXMua296YWlUcmlnZ2VyZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNjYXR0ZXJUcmlnZ2VyZWQgPSBmYWxzZTtcblxuICAgIGNvbnN0IGdpYW50UG9zID0gZWxlbWVudHNUb1Bvc2l0aW9uKDQuNjUsIDAuMDMsIDAuMywgMC45KTtcbiAgICB0aGlzLmdpYW50ID0ge1xuICAgICAgbmFtZTogJ0h5cGVyaW9uLUonLFxuICAgICAgYTogNC42NSxcbiAgICAgIGU6IDAuMDMsXG4gICAgICBvbWVnYTogMC4zLFxuICAgICAgbWVhbkFub21hbHk6IDAuOSxcbiAgICAgIHg6IGdpYW50UG9zLngsXG4gICAgICB5OiBnaWFudFBvcy55LFxuICAgICAgdng6IDAsXG4gICAgICB2eTogMCxcbiAgICAgIGhhbHRlZEF0RWRnZTogZmFsc2UsXG4gICAgICBjcm9zc2VkRnJvc3RMaW5lOiBmYWxzZSxcbiAgICAgIGlzSG90SnVwaXRlcjogZmFsc2UsXG4gICAgICBoZWF0OiAwLFxuICAgICAgbWlncmF0aW9uUmF0ZTogMCxcbiAgICAgIGtvemFpUGhhc2U6IDAsXG4gICAgICB0cmFpbDogW11cbiAgICB9O1xuXG4gICAgY29uc3Qgcm9ja3lEZWZzID0gW1xuICAgICAgeyBpZDogJ3B5cmEnLCBuYW1lOiAnUHlyYScsIGE6IDAuNDgsIE06IDAuNiwgY29sb3I6ICcjZjA4YzU1JywgYWNjZW50OiAnI2ZmZDJhOCcsIHJhZGl1c1B4OiA1LjIgfSxcbiAgICAgIHsgaWQ6ICdnYWlhJywgbmFtZTogJ0dhaWEtUHJpbWUnLCBhOiAxLjA0LCBNOiAyLjcsIGNvbG9yOiAnIzRlY2RjNCcsIGFjY2VudDogJyNiOGY3ZjAnLCByYWRpdXNQeDogNi40IH0sXG4gICAgICB7IGlkOiAnYXJlcycsIG5hbWU6ICdBcmVzLUlWJywgYTogMS42OCwgTTogNC41LCBjb2xvcjogJyNlMDZjNTgnLCBhY2NlbnQ6ICcjZmZiMjlmJywgcmFkaXVzUHg6IDUuNSB9XG4gICAgXTtcblxuICAgIHRoaXMucm9ja3kgPSByb2NreURlZnMubWFwKChkKSA9PiB7XG4gICAgICBjb25zdCBwb3MgPSBlbGVtZW50c1RvUG9zaXRpb24oZC5hLCAwLjAyLCAwLjAsIGQuTSk7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBpZDogZC5pZCxcbiAgICAgICAgbmFtZTogZC5uYW1lLFxuICAgICAgICBjb2xvcjogZC5jb2xvcixcbiAgICAgICAgYWNjZW50Q29sb3I6IGQuYWNjZW50LFxuICAgICAgICByYWRpdXNQeDogZC5yYWRpdXNQeCxcbiAgICAgICAgYTogZC5hLFxuICAgICAgICBlOiAwLjAyLFxuICAgICAgICBvbWVnYTogMCxcbiAgICAgICAgbWVhbkFub21hbHk6IGQuTSxcbiAgICAgICAgeDogcG9zLngsXG4gICAgICAgIHk6IHBvcy55LFxuICAgICAgICB2eDogMCxcbiAgICAgICAgdnk6IDAsXG4gICAgICAgIHN0YXR1czogJ3N0YWJsZScsXG4gICAgICAgIGluaXRpYWxBOiBkLmEsXG4gICAgICAgIGVuY291bnRlckNvb2xkb3duOiAwLFxuICAgICAgICB0cmFpbDogW10sXG4gICAgICAgIGhlYXQ6IDBcbiAgICAgIH07XG4gICAgfSk7XG5cbiAgICB0aGlzLmJpbmFyeSA9IHtcbiAgICAgIG5hbWU6ICdTb2xpcy1CJyxcbiAgICAgIGE6IDcuNTUsXG4gICAgICBtZWFuQW5vbWFseTogNS4zLFxuICAgICAgeDogNy41NSAqIE1hdGguY29zKDUuMyksXG4gICAgICB5OiA3LjU1ICogTWF0aC5zaW4oNS4zKSxcbiAgICAgIHRpbHREZWc6IHRoaXMucGFyYW1zLmJpbmFyeVRpbHREZWcsXG4gICAgICBlbmFibGVkOiB0aGlzLnBhcmFtcy5iaW5hcnlFbmFibGVkXG4gICAgfTtcblxuICAgIHRoaXMuYWRkTG9nKFxuICAgICAgJ09ic2VydmF0b3J5IE9ubGluZScsXG4gICAgICBgVHJhY2tpbmcgSHlwZXJpb24tSiBhdCA0LjY1IEFVICgke1BSRVNFVF9DT05GSUdTW3RoaXMucGFyYW1zLnByZXNldF0ubGFiZWx9KS5gLFxuICAgICAgJ2luZm8nXG4gICAgKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRWaXNjb3NpdHkodmFsOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnBhcmFtcy52aXNjb3NpdHkgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQodmFsKSkpO1xuICB9XG5cbiAgcHVibGljIHNldEJpbmFyeShlbmFibGVkOiBib29sZWFuLCB0aWx0RGVnPzogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wYXJhbXMuYmluYXJ5RW5hYmxlZCA9IGVuYWJsZWQ7XG4gICAgdGhpcy5iaW5hcnkuZW5hYmxlZCA9IGVuYWJsZWQ7XG4gICAgaWYgKHR5cGVvZiB0aWx0RGVnID09PSAnbnVtYmVyJykge1xuICAgICAgdGhpcy5wYXJhbXMuYmluYXJ5VGlsdERlZyA9IE1hdGgubWF4KDAsIE1hdGgubWluKDg1LCBNYXRoLnJvdW5kKHRpbHREZWcpKSk7XG4gICAgICB0aGlzLmJpbmFyeS50aWx0RGVnID0gdGhpcy5wYXJhbXMuYmluYXJ5VGlsdERlZztcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0U3BlZWQoc3BlZWQ6IDEgfCAyIHwgNCk6IHZvaWQge1xuICAgIHRoaXMucGFyYW1zLnNwZWVkID0gc3BlZWQ7XG4gIH1cblxuICBwcml2YXRlIGFkZExvZyh0aXRsZTogc3RyaW5nLCBkZXRhaWw6IHN0cmluZywga2luZDogJ2luZm8nIHwgJ21pbGVzdG9uZScgfCAnd2FybmluZycpOiB2b2lkIHtcbiAgICBjb25zdCBlbnRyeTogVGVsZXNjb3BlTG9nRW50cnkgPSB7XG4gICAgICBpZDogdGhpcy5uZXh0TG9nSWQrKyxcbiAgICAgIHRpbWVNeXI6IHRoaXMudGltZU15cixcbiAgICAgIHRpdGxlLFxuICAgICAgZGV0YWlsLFxuICAgICAga2luZFxuICAgIH07XG4gICAgdGhpcy5sb2cudW5zaGlmdChlbnRyeSk7XG4gICAgaWYgKHRoaXMubG9nLmxlbmd0aCA+IDE0KSB7XG4gICAgICB0aGlzLmxvZy5wb3AoKTtcbiAgICB9XG4gICAgdGhpcy5ldmVudHMuZW1pdCgnbG9nJywgZW50cnkpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQ29uY2VwdChpZDogQ29uY2VwdElkKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmRpc2NvdmVyZWRDb25jZXB0cy5oYXMoaWQpKSB7XG4gICAgICB0aGlzLmRpc2NvdmVyZWRDb25jZXB0cy5hZGQoaWQpO1xuICAgICAgdGhpcy5ldmVudHMuZW1pdCgnY29uY2VwdCcsIGlkKTtcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogQWR2YW5jZSB0aGUgc2ltdWxhdGlvbiBieSByZWFsLXRpbWUgZGVsdGEgc2Vjb25kcyAoc2NhbGVkIGJ5IHNwZWVkIHdoZW4gbm90IHBhdXNlZCkuXG4gICAqIFBhc3MgYGZvcmNlQWN0aXZlID0gdHJ1ZWAgZm9yIGJhY2tncm91bmQgdGl0bGUtc2NyZWVuIGFuaW1hdGlvbiBvciBkZXRlcm1pbmlzdGljIHNpbSgpIGNhbGxzLlxuICAgKi9cbiAgcHVibGljIHN0ZXAoZHRTZWNvbmRzOiBudW1iZXIsIGZvcmNlQWN0aXZlID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbihkdFNlY29uZHMsIDAuMDUpO1xuICAgIGlmICh0aGlzLnBhcmFtcy5wYXVzZWQgJiYgIWZvcmNlQWN0aXZlKSB7XG4gICAgICB0aGlzLnVwZGF0ZVZmeChjbGFtcGVkRHQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHNpbUR0ID0gY2xhbXBlZER0ICogKGZvcmNlQWN0aXZlID8gMSA6IHRoaXMucGFyYW1zLnNwZWVkKTtcbiAgICBjb25zdCBzdWJTdGVwcyA9IDM7XG4gICAgY29uc3Qgc3ViRHQgPSBzaW1EdCAvIHN1YlN0ZXBzO1xuXG4gICAgZm9yIChsZXQgcyA9IDA7IHMgPCBzdWJTdGVwczsgcysrKSB7XG4gICAgICB0aGlzLnN0ZXBQaHlzaWNzKHN1YkR0LCBmb3JjZUFjdGl2ZSk7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVWZngoY2xhbXBlZER0KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFBoeXNpY3MoZHQ6IG51bWJlciwgYW1iaWVudFRpdGxlT25seTogYm9vbGVhbik6IHZvaWQge1xuICAgIC8vIDEgcmVhbCBzZWNvbmQgYXQgMXggc3BlZWQgPSAwLjA4IE15ciBvZiBwcm90b3BsYW5ldGFyeSBldm9sdXRpb25cbiAgICBjb25zdCBkTXlyID0gZHQgKiAwLjA4O1xuICAgIGlmICghYW1iaWVudFRpdGxlT25seSkge1xuICAgICAgdGhpcy50aW1lTXlyICs9IGRNeXI7XG4gICAgfVxuXG4gICAgLy8gU3dpcmwgdGhlIGFtYmVyIHByb3RvcGxhbmV0YXJ5IGdhcyBkaXNrXG4gICAgY29uc3QgdmlzY05vcm0gPSB0aGlzLnBhcmFtcy52aXNjb3NpdHkgLyAxMDA7XG4gICAgdGhpcy5kaXNrQW5nbGUgKz0gZHQgKiAoMC4xOCArIHZpc2NOb3JtICogMC4yOCk7XG5cbiAgICAvLyBVcGRhdGUgYmluYXJ5IGNvbXBhbmlvbiBwb3NpdGlvbiAodmlzdWFsbHkgaW5jbGluZWQgZWxsaXBzZSBpbiByZW5kZXJlcilcbiAgICB0aGlzLmJpbmFyeS5lbmFibGVkID0gdGhpcy5wYXJhbXMuYmluYXJ5RW5hYmxlZDtcbiAgICB0aGlzLmJpbmFyeS50aWx0RGVnID0gdGhpcy5wYXJhbXMuYmluYXJ5VGlsdERlZztcbiAgICB0aGlzLmJpbmFyeS5tZWFuQW5vbWFseSArPSBkdCAqIDAuMTQ7XG4gICAgY29uc3QgdGlsdFJhZCA9ICh0aGlzLmJpbmFyeS50aWx0RGVnICogTWF0aC5QSSkgLyAxODA7XG4gICAgY29uc3QgeVNjYWxlID0gTWF0aC5tYXgoMC4xOCwgTWF0aC5jb3ModGlsdFJhZCkpO1xuICAgIHRoaXMuYmluYXJ5LnggPSB0aGlzLmJpbmFyeS5hICogTWF0aC5jb3ModGhpcy5iaW5hcnkubWVhbkFub21hbHkpO1xuICAgIHRoaXMuYmluYXJ5LnkgPSB0aGlzLmJpbmFyeS5hICogTWF0aC5zaW4odGhpcy5iaW5hcnkubWVhbkFub21hbHkpICogeVNjYWxlO1xuXG4gICAgLy8gLS0tIEdBUyBHSUFOVCBEWU5BTUlDUyAtLS1cbiAgICBjb25zdCBnID0gdGhpcy5naWFudDtcbiAgICBjb25zdCBwcmV2WCA9IGcueDtcbiAgICBjb25zdCBwcmV2WSA9IGcueTtcblxuICAgIC8vIFR5cGUtSUkgdmlzY291cyBpbndhcmQgbWlncmF0aW9uIChhY3RpdmUgd2hlbiBvdXRzaWRlIGlubmVyIGNhdml0eSlcbiAgICBsZXQgZGFEdCA9IDA7XG4gICAgaWYgKCFhbWJpZW50VGl0bGVPbmx5KSB7XG4gICAgICBpZiAoZy5hID4gSU5ORVJfQ0FWSVRZX0FVICsgMC4wMDQpIHtcbiAgICAgICAgLy8gVmlzY291cyBkcmlmdCBzbG93cyBzbW9vdGhseSBuZWFyIHRoZSBpbm5lciBkaXNrIGNhdml0eSBlZGdlXG4gICAgICAgIGNvbnN0IGVkZ2VGYWN0b3IgPSBNYXRoLm1pbigxLCAoZy5hIC0gSU5ORVJfQ0FWSVRZX0FVKSAvIDAuMTgpO1xuICAgICAgICBjb25zdCBzcGVlZEZhY3RvciA9IDAuMDE1ICsgdmlzY05vcm0gKiAwLjI0O1xuICAgICAgICAvLyBTY2FsZSBwcm9wb3J0aW9uYWxseSB0byBzcXJ0KGEpIHNvIGNyb3NzaW5nIGZyb20gNC42IEFVIHRvIDAuMDYgQVUgdGFrZXMgfjE2LTI0cyBhdCAxeCBoaWdoIHZpc2Nvc2l0eVxuICAgICAgICBkYUR0ID0gLXNwZWVkRmFjdG9yICogTWF0aC5zcXJ0KE1hdGgubWF4KDAuMDgsIGcuYSkpICogZWRnZUZhY3RvcjtcbiAgICAgIH1cblxuICAgICAgLy8gS296YWktTGlkb3YgRWNjZW50cmljaXR5IFB1bXBpbmcgKHdoZW4gYmluYXJ5IGVuYWJsZWQgJiB0aWx0ID4gMzkuMlx1MDBCMClcbiAgICAgIGxldCBkZUR0ID0gMDtcbiAgICAgIGlmICh0aGlzLmJpbmFyeS5lbmFibGVkICYmIHRoaXMuYmluYXJ5LnRpbHREZWcgPiBLT1pBSV9DUklUSUNBTF9ERUcpIHtcbiAgICAgICAgY29uc3QgY29zSSA9IE1hdGguY29zKHRpbHRSYWQpO1xuICAgICAgICAvLyBUaGVvcmV0aWNhbCBLb3phaS1MaWRvdiBtYXggZWNjZW50cmljaXR5OiBlX21heCA9IHNxcnQoMSAtICg1LzMpKmNvc14yKGkpKVxuICAgICAgICBjb25zdCBlTWF4UmF3ID0gTWF0aC5zcXJ0KE1hdGgubWF4KDAsIDEgLSAoNSAvIDMpICogY29zSSAqIGNvc0kpKTtcbiAgICAgICAgY29uc3QgdGFyZ2V0RSA9IE1hdGgubWluKDAuOTEsIGVNYXhSYXcgKiAwLjk2KTtcbiAgICAgICAgLy8gU3Ryb25nZXIgcHVtcGluZyB3aGVuIGRpc2sgdmlzY29zaXR5IGlzIGxvd2VyICh0aGljayBnYXMgcmVzaXN0cyB0aWx0aW5nL3B1bXBpbmcpXG4gICAgICAgIGNvbnN0IHB1bXBSYXRlID0gKDAuMTYgKyAwLjIyICogKDEgLSB2aXNjTm9ybSkpICogKHRoaXMuYmluYXJ5LnRpbHREZWcgLSBLT1pBSV9DUklUSUNBTF9ERUcpIC8gNDU7XG4gICAgICAgIC8vIE9zY2lsbGF0ZSBzbGlnaHRseSBhcm91bmQgaGlnaCBlY2NlbnRyaWNpdHkgc28gdGhlIGdpYW50IHBsdW5nZXMgcmVwZWF0ZWRseVxuICAgICAgICBnLmtvemFpUGhhc2UgKz0gZHQgKiAoMC40NSArIDAuMjUgKiAoMSAtIHZpc2NOb3JtKSk7XG4gICAgICAgIGNvbnN0IG9zY1RhcmdldCA9IHRhcmdldEUgKiAoMC43OCArIDAuMjIgKiBNYXRoLnNpbihnLmtvemFpUGhhc2UpKTtcbiAgICAgICAgaWYgKGcuYSA+IDAuMjIpIHtcbiAgICAgICAgICBkZUR0ICs9IChvc2NUYXJnZXQgLSBnLmUpICogcHVtcFJhdGUgKiAxLjM1O1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsb3cgYXBzaWRhbCBwcmVjZXNzaW9uIHNvIHRoZSBwbHVuZ2luZyBuZWVkbGUgc3dlZXBzIGFjcm9zcyBkaWZmZXJlbnQgYW5nbGVzXG4gICAgICAgIGcub21lZ2EgKz0gZHQgKiAwLjE2O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gR2FzIGRpc2sgZGFtcHMgZWNjZW50cmljaXR5IGJhY2sgdG93YXJkIGNpcmN1bGFyXG4gICAgICAgIGNvbnN0IGRhbXBSYXRlID0gMC4wOCArIHZpc2NOb3JtICogMC40MjtcbiAgICAgICAgZGVEdCAtPSBnLmUgKiBkYW1wUmF0ZTtcbiAgICAgIH1cblxuICAgICAgLy8gSGlnaC1lY2NlbnRyaWNpdHkgdGlkYWwgZnJpY3Rpb24gd2hlbiBwZXJpaGVsaW9uIGRpdmVzIGNsb3NlIHRvIHRoZSBzdGFyIChxIDwgMC4yMiBBVSlcbiAgICAgIGNvbnN0IHBlcmloZWxpb24gPSBnLmEgKiAoMSAtIGcuZSk7XG4gICAgICBpZiAocGVyaWhlbGlvbiA8IDAuMjYgJiYgZy5lID4gMC4yNSkge1xuICAgICAgICBjb25zdCB0aWRhbFN0cmVuZ3RoID0gTWF0aC5wb3coTWF0aC5tYXgoMCwgKDAuMjYgLSBwZXJpaGVsaW9uKSAvIDAuMjIpLCAxLjYpO1xuICAgICAgICBkYUR0IC09IHRpZGFsU3RyZW5ndGggKiAwLjIyICogTWF0aC5taW4oZy5hLCAyLjUpO1xuICAgICAgICBkZUR0IC09IHRpZGFsU3RyZW5ndGggKiAwLjA4NTtcbiAgICAgIH1cblxuICAgICAgZy5hID0gTWF0aC5tYXgoSU5ORVJfQ0FWSVRZX0FVLCBnLmEgKyBkYUR0ICogZHQpO1xuICAgICAgZy5lID0gTWF0aC5tYXgoMC4wMSwgTWF0aC5taW4oMC45MSwgZy5lICsgZGVEdCAqIGR0KSk7XG4gICAgICBnLm1pZ3JhdGlvblJhdGUgPSBNYXRoLmFicyhkYUR0KTtcbiAgICB9XG5cbiAgICAvLyBWaXN1YWwgYW5ndWxhciBzcGVlZCAoS2VwbGVyaWFuLWluc3BpcmVkLCBjb21wcmVzc2VkIHNvIGJvdGggb3V0ZXIgJiBpbm5lciBvcmJpdHMgbG9vayBsaXZlbHkgYXQgNjBmcHMpXG4gICAgY29uc3QgZ2lhbnRPbWVnYSA9IDEuOSAvIE1hdGgucG93KE1hdGgubWF4KDAuMDksIGcuYSksIDAuNzIpO1xuICAgIGcubWVhbkFub21hbHkgKz0gZ2lhbnRPbWVnYSAqIGR0O1xuXG4gICAgY29uc3QgZ1BvcyA9IGVsZW1lbnRzVG9Qb3NpdGlvbihnLmEsIGcuZSwgZy5vbWVnYSwgZy5tZWFuQW5vbWFseSk7XG4gICAgZy54ID0gZ1Bvcy54O1xuICAgIGcueSA9IGdQb3MueTtcbiAgICBnLnZ4ID0gKGcueCAtIHByZXZYKSAvIE1hdGgubWF4KGR0LCAwLjAwMDEpO1xuICAgIGcudnkgPSAoZy55IC0gcHJldlkpIC8gTWF0aC5tYXgoZHQsIDAuMDAwMSk7XG5cbiAgICAvLyBSb2FzdGluZyBnbG93IHdoZW4gZ2lhbnQgZ2V0cyBjbG9zZXIgdGhhbiBNZXJjdXJ5ICgwLjM5IEFVKVxuICAgIGNvbnN0IHRhcmdldEhlYXQgPSBnUG9zLnIgPCAwLjQ1ID8gTWF0aC5taW4oMSwgKDAuNDUgLSBnUG9zLnIpIC8gMC4zNikgOiAwO1xuICAgIGcuaGVhdCArPSAodGFyZ2V0SGVhdCAtIGcuaGVhdCkgKiBNYXRoLm1pbigxLCBkdCAqIDQpO1xuXG4gICAgLy8gTWlsZXN0b25lICYgZWR1Y2F0aW9uYWwgdHJpZ2dlcnNcbiAgICBpZiAoIWFtYmllbnRUaXRsZU9ubHkpIHtcbiAgICAgIGlmICghdGhpcy50eXBlMlRyaWdnZXJlZCAmJiBnLmEgPCA0LjE1ICYmIHZpc2NOb3JtID49IDAuMikge1xuICAgICAgICB0aGlzLnR5cGUyVHJpZ2dlcmVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5hZGRMb2coJ1R5cGUtSUkgR2FwIENhcnZlZCcsICdIeXBlcmlvbi1KIGNsZWFyZWQgYSBsYW5lIGluIHRoZSBhbWJlciBkaXNrIGFuZCBiZWdhbiBzcGlyYWxpbmcgaW53YXJkLicsICdpbmZvJyk7XG4gICAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHQoJ3R5cGUyX21pZ3JhdGlvbicpO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWcuY3Jvc3NlZEZyb3N0TGluZSAmJiBnLmEgPD0gRlJPU1RfTElORV9BVSkge1xuICAgICAgICBnLmNyb3NzZWRGcm9zdExpbmUgPSB0cnVlO1xuICAgICAgICB0aGlzLmFkZExvZygnRnJvc3QgTGluZSBDcm9zc2VkJywgJ0h5cGVyaW9uLUogbWlncmF0ZWQgaW5zaWRlIDIuNyBBVSBpbnRvIHRoZSB3YXJtIGlubmVyIHN5c3RlbS4nLCAnbWlsZXN0b25lJyk7XG4gICAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHQoJ2Zyb3N0X2xpbmUnKTtcbiAgICAgIH1cblxuICAgICAgaWYgKCF0aGlzLmtvemFpVHJpZ2dlcmVkICYmIHRoaXMuYmluYXJ5LmVuYWJsZWQgJiYgdGhpcy5iaW5hcnkudGlsdERlZyA+IEtPWkFJX0NSSVRJQ0FMX0RFRyAmJiBnLmUgPj0gMC4zNCkge1xuICAgICAgICB0aGlzLmtvemFpVHJpZ2dlcmVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5hZGRMb2coXG4gICAgICAgICAgJ0tvemFpLUxpZG92IFJlc29uYW5jZScsXG4gICAgICAgICAgYFNvbGlzLUIgKCR7dGhpcy5iaW5hcnkudGlsdERlZ31cdTAwQjAgdGlsdCkgc3RyZXRjaGVkIEh5cGVyaW9uLUogdG8gZSA9ICR7Zy5lLnRvRml4ZWQoMil9IWAsXG4gICAgICAgICAgJ3dhcm5pbmcnXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHQoJ2tvemFpX2xpZG92Jyk7XG4gICAgICB9XG5cbiAgICAgIGlmICghZy5oYWx0ZWRBdEVkZ2UgJiYgZy5hIDw9IDAuMTEpIHtcbiAgICAgICAgZy5oYWx0ZWRBdEVkZ2UgPSB0cnVlO1xuICAgICAgICBnLmlzSG90SnVwaXRlciA9IHRydWU7XG4gICAgICAgIHRoaXMuYWRkTG9nKFxuICAgICAgICAgICdIb3QgSnVwaXRlciBGb3JtZWQhJyxcbiAgICAgICAgICBgSHlwZXJpb24tSiBoYWx0ZWQgbmVhciB0aGUgaW5uZXIgZGlzayBlZGdlIGF0ICR7Zy5hLnRvRml4ZWQoMil9IEFVIChyb2FzdGluZyBjbG9zZXIgdGhhbiBNZXJjdXJ5ISkuYCxcbiAgICAgICAgICAnbWlsZXN0b25lJ1xuICAgICAgICApO1xuICAgICAgICB0aGlzLmV2ZW50cy5lbWl0KCdoYWx0Jyk7XG4gICAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHQoJ2lubmVyX2VkZ2VfaGFsdCcpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIC0tLSBJTk5FUiBST0NLWSBQTEFORVRTIERZTkFNSUNTICYgU0NBVFRFUklORyAtLS1cbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5yb2NreSkge1xuICAgICAgaWYgKHAuZW5jb3VudGVyQ29vbGRvd24gPiAwKSB7XG4gICAgICAgIHAuZW5jb3VudGVyQ29vbGRvd24gPSBNYXRoLm1heCgwLCBwLmVuY291bnRlckNvb2xkb3duIC0gZHQpO1xuICAgICAgfVxuXG4gICAgICBpZiAocC5zdGF0dXMgPT09ICdlbmd1bGZlZCcpIHtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGlmIChwLnN0YXR1cyA9PT0gJ2VqZWN0ZWQnKSB7XG4gICAgICAgIC8vIEh5cGVyYm9saWMgZXNjYXBlIGZsaWdodCBvdXQgb2YgdGhlIHNvbGFyIHN5c3RlbVxuICAgICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgLy8gQm91bmQgS2VwbGVyaWFuIG9yYml0XG4gICAgICBjb25zdCBwT21lZ2EgPSAxLjkgLyBNYXRoLnBvdyhNYXRoLm1heCgwLjE0LCBwLmEpLCAwLjcyKTtcbiAgICAgIHAubWVhbkFub21hbHkgKz0gcE9tZWdhICogZHQ7XG4gICAgICBjb25zdCBwcmV2UHggPSBwLng7XG4gICAgICBjb25zdCBwcmV2UHkgPSBwLnk7XG4gICAgICBjb25zdCBwUG9zID0gZWxlbWVudHNUb1Bvc2l0aW9uKHAuYSwgcC5lLCBwLm9tZWdhLCBwLm1lYW5Bbm9tYWx5KTtcbiAgICAgIHAueCA9IHBQb3MueDtcbiAgICAgIHAueSA9IHBQb3MueTtcbiAgICAgIHAudnggPSAocC54IC0gcHJldlB4KSAvIE1hdGgubWF4KGR0LCAwLjAwMDEpO1xuICAgICAgcC52eSA9IChwLnkgLSBwcmV2UHkpIC8gTWF0aC5tYXgoZHQsIDAuMDAwMSk7XG5cbiAgICAgIC8vIENoZWNrIGNsb3NlIGVuY291bnRlciB3aXRoIG1pZ3JhdGluZyBHYXMgR2lhbnRcbiAgICAgIGlmICghYW1iaWVudFRpdGxlT25seSAmJiBwLmVuY291bnRlckNvb2xkb3duIDw9IDApIHtcbiAgICAgICAgY29uc3QgZHggPSBwLnggLSBnLng7XG4gICAgICAgIGNvbnN0IGR5ID0gcC55IC0gZy55O1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgICAvLyBFbmNvdW50ZXIgSGlsbC1zcGhlcmUgdmlzdWFsIHRocmVzaG9sZCAobGFyZ2VyIHdoZW4gZ2lhbnQgaXMgcGx1bmdpbmcgZmFzdClcbiAgICAgICAgY29uc3QgaGlsbFJhZGl1cyA9IDAuMjggKyBnLmUgKiAwLjI4O1xuXG4gICAgICAgIGlmIChkaXN0IDwgaGlsbFJhZGl1cykge1xuICAgICAgICAgIHRoaXMucmVzb2x2ZUVuY291bnRlcihwLCBnLCBkeCwgZHksIGRpc3QpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIGlmIHNjYXR0ZXJlZCBwbGFuZXQgcGx1bmdlcyBpbnRvIHRoZSBob3N0IHN0YXJcbiAgICAgIGlmICghYW1iaWVudFRpdGxlT25seSAmJiBwUG9zLnIgPCAwLjA4NSAmJiBwLnN0YXR1cyA9PT0gJ3NjYXR0ZXJlZCcpIHtcbiAgICAgICAgcC5zdGF0dXMgPSAnZW5ndWxmZWQnO1xuICAgICAgICB0aGlzLnNwYXduQnVyc3QocC54LCBwLnksICcjZmY2YjM1JywgMTQpO1xuICAgICAgICB0aGlzLmFkZExvZyhgJHtwLm5hbWV9IEVuZ3VsZmVkIWAsIGAke3AubmFtZX0ncyBzY2F0dGVyZWQgb3JiaXQgcGx1bmdlZCBzdHJhaWdodCBpbnRvIFNvbGlzLUEuYCwgJ3dhcm5pbmcnKTtcbiAgICAgICAgdGhpcy5ldmVudHMuZW1pdCgnc2NhdHRlcicsIHAubmFtZSwgdHJ1ZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUmVjb3JkIGdsb3dpbmcgdHJhaWxzXG4gICAgdGhpcy50cmFpbFRpbWVyICs9IGR0O1xuICAgIGlmICh0aGlzLnRyYWlsVGltZXIgPj0gMC4wNDUpIHtcbiAgICAgIHRoaXMudHJhaWxUaW1lciA9IDA7XG4gICAgICBnLnRyYWlsLnB1c2goeyB4OiBnLngsIHk6IGcueSwgYWxwaGE6IDEgfSk7XG4gICAgICBpZiAoZy50cmFpbC5sZW5ndGggPiA3MikgZy50cmFpbC5zaGlmdCgpO1xuXG4gICAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5yb2NreSkge1xuICAgICAgICBpZiAocC5zdGF0dXMgPT09ICdlbmd1bGZlZCcpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCByID0gTWF0aC5oeXBvdChwLngsIHAueSk7XG4gICAgICAgIGlmIChyIDwgV09STERfTUFYX0FVICogMS40KSB7XG4gICAgICAgICAgcC50cmFpbC5wdXNoKHsgeDogcC54LCB5OiBwLnksIGFscGhhOiAxIH0pO1xuICAgICAgICAgIGlmIChwLnRyYWlsLmxlbmd0aCA+IDQyKSBwLnRyYWlsLnNoaWZ0KCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlc29sdmVFbmNvdW50ZXIocDogUm9ja3lQbGFuZXQsIGc6IEdhc0dpYW50LCBkeDogbnVtYmVyLCBkeTogbnVtYmVyLCBkaXN0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBwLmVuY291bnRlckNvb2xkb3duID0gMS40O1xuICAgIGNvbnN0IG54ID0gZHggLyBNYXRoLm1heChkaXN0LCAwLjAwMSk7XG4gICAgY29uc3QgbnkgPSBkeSAvIE1hdGgubWF4KGRpc3QsIDAuMDAxKTtcblxuICAgIC8vIENvbnRyYXN0OiBMb3ctZWNjZW50cmljaXR5IFR5cGUtSUkgZGlzayBtaWdyYXRpb24gZ2VudGx5IG51ZGdlcy9zaGVwaGVyZHMgcm9ja3kgd29ybGRzO1xuICAgIC8vIEhpZ2gtZWNjZW50cmljaXR5IEtvemFpLUxpZG92IGdpYW50IGFjdHMgYXMgYSB2aW9sZW50IGNvc21pYyBib3dsaW5nIGJhbGwhXG4gICAgaWYgKGcuZSA+PSAwLjI0KSB7XG4gICAgICAvLyBCb3dsaW5nLWJhbGwgZ3Jhdml0YXRpb25hbCBzbGluZ3Nob3QhXG4gICAgICBjb25zdCBhbHJlYWR5U2NhdHRlcmVkID0gcC5zdGF0dXMgPT09ICdzY2F0dGVyZWQnO1xuICAgICAgY29uc3Qgc2V2ZXJlID0gYWxyZWFkeVNjYXR0ZXJlZCB8fCBnLmUgPj0gMC40NTtcblxuICAgICAgdGhpcy5zcGF3bkJ1cnN0KHAueCwgcC55LCBwLmNvbG9yLCBzZXZlcmUgPyAxOCA6IDExKTtcblxuICAgICAgaWYgKHNldmVyZSkge1xuICAgICAgICBwLnN0YXR1cyA9ICdlamVjdGVkJztcbiAgICAgICAgY29uc3QgZXNjYXBlU3BlZWQgPSAyLjYgKyBnLmUgKiAyLjI7XG4gICAgICAgIC8vIEZsaW5nIG91dHdhcmQgYXdheSBmcm9tIHRoZSBnaWFudCAmIHN0YXJcbiAgICAgICAgY29uc3Qgb3V0QW5nbGUgPSBNYXRoLmF0YW4yKHAueSArIG55ICogMC43LCBwLnggKyBueCAqIDAuNyk7XG4gICAgICAgIHAudnggPSBNYXRoLmNvcyhvdXRBbmdsZSkgKiBlc2NhcGVTcGVlZDtcbiAgICAgICAgcC52eSA9IE1hdGguc2luKG91dEFuZ2xlKSAqIGVzY2FwZVNwZWVkO1xuICAgICAgICB0aGlzLmFkZExvZyhcbiAgICAgICAgICBgJHtwLm5hbWV9IEVqZWN0ZWQhYCxcbiAgICAgICAgICBgSHlwZXJpb24tSidzIGhpZ2gtZWNjZW50cmljaXR5IHBsdW5nZSBmbHVuZyAke3AubmFtZX0gb3V0IG9mIHRoZSBzdGFyIHN5c3RlbSFgLFxuICAgICAgICAgICd3YXJuaW5nJ1xuICAgICAgICApO1xuICAgICAgICB0aGlzLmV2ZW50cy5lbWl0KCdzY2F0dGVyJywgcC5uYW1lLCB0cnVlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHAuc3RhdHVzID0gJ3NjYXR0ZXJlZCc7XG4gICAgICAgIHAuZSA9IE1hdGgubWluKDAuNzYsIHAuZSArIDAuMzYgKyBnLmUgKiAwLjI1KTtcbiAgICAgICAgcC5hID0gTWF0aC5tYXgoMC4zMiwgTWF0aC5taW4oMy4yLCBwLmEgKiAoMS4xNSArIE1hdGguYWJzKG54KSAqIDAuMzUpKSk7XG4gICAgICAgIHAub21lZ2EgKz0gMC44O1xuICAgICAgICB0aGlzLmFkZExvZyhcbiAgICAgICAgICBgJHtwLm5hbWV9IFNjYXR0ZXJlZCFgLFxuICAgICAgICAgIGBDbG9zZSBlbmNvdW50ZXIga25vY2tlZCAke3AubmFtZX0gaW50byBhIHdpbGQgZWNjZW50cmljIG9yYml0IChlID0gJHtwLmUudG9GaXhlZCgyKX0pLmAsXG4gICAgICAgICAgJ3dhcm5pbmcnXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMuZXZlbnRzLmVtaXQoJ3NjYXR0ZXInLCBwLm5hbWUsIGZhbHNlKTtcbiAgICAgIH1cblxuICAgICAgaWYgKCF0aGlzLnNjYXR0ZXJUcmlnZ2VyZWQpIHtcbiAgICAgICAgdGhpcy5zY2F0dGVyVHJpZ2dlcmVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdCgnc2NhdHRlcmluZycpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBHZW50bGUgZGlzay1kYW1wZWQgVHlwZS1JSSBwYXNzYWdlOiByZXNvbmFudCBzaGVwaGVyZGluZyAvIG1pbGQgcGVydHVyYmF0aW9uXG4gICAgICBpZiAocC5zdGF0dXMgPT09ICdzdGFibGUnKSB7XG4gICAgICAgIHAuc3RhdHVzID0gJ3BlcnR1cmJlZCc7XG4gICAgICAgIHAuZSA9IE1hdGgubWluKDAuMTYsIHAuZSArIDAuMDYpO1xuICAgICAgICAvLyBHZW50bGUgb3V0d2FyZCBvciBpbndhcmQgcmVzb25hbnQgbnVkZ2VcbiAgICAgICAgcC5hID0gTWF0aC5tYXgoMC4yOCwgcC5hICogKHAuYSA8IGcuYSA/IDAuOTIgOiAxLjA5KSk7XG4gICAgICAgIHRoaXMuc3Bhd25CdXJzdChwLngsIHAueSwgJyNmN2M5NmInLCA3KTtcbiAgICAgICAgdGhpcy5hZGRMb2coXG4gICAgICAgICAgYCR7cC5uYW1lfSBSZXNvbmFudCBOdWRnZWAsXG4gICAgICAgICAgYENhbG0gZGlzay1kYW1wZWQgZ2lhbnQgZ2VudGx5IG51ZGdlZCAke3AubmFtZX0gd2l0aG91dCBlamVjdGluZyBpdC5gLFxuICAgICAgICAgICdpbmZvJ1xuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25CdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IHN0cmluZywgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2hvY2t3YXZlcy5wdXNoKHtcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgYWdlOiAwLFxuICAgICAgbWF4QWdlOiAwLjc1LFxuICAgICAgY29sb3IsXG4gICAgICBtYXhSYWRpdXNQeDogNDZcbiAgICB9KTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyAoaSAlIDIpICogMC4yO1xuICAgICAgY29uc3Qgc3BkID0gMC42NSArICgoaSAqIDM3KSAlIDEwMCkgLyA3MDtcbiAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQsXG4gICAgICAgIGFnZTogMCxcbiAgICAgICAgbWF4QWdlOiAwLjU1ICsgKGkgJSAzKSAqIDAuMTUsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzaXplOiAyLjIgKyAoaSAlIDMpICogMC45XG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVZmeChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc2hvY2t3YXZlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgdGhpcy5zaG9ja3dhdmVzW2ldLmFnZSArPSBkdDtcbiAgICAgIGlmICh0aGlzLnNob2Nrd2F2ZXNbaV0uYWdlID49IHRoaXMuc2hvY2t3YXZlc1tpXS5tYXhBZ2UpIHtcbiAgICAgICAgdGhpcy5zaG9ja3dhdmVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzcCA9IHRoaXMuc3BhcmtzW2ldO1xuICAgICAgc3AuYWdlICs9IGR0O1xuICAgICAgc3AueCArPSBzcC52eCAqIGR0O1xuICAgICAgc3AueSArPSBzcC52eSAqIGR0O1xuICAgICAgaWYgKHNwLmFnZSA+PSBzcC5tYXhBZ2UpIHtcbiAgICAgICAgdGhpcy5zcGFya3Muc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRDbGFzc2lmaWNhdGlvbigpOiBTeXN0ZW1DbGFzc2lmaWNhdGlvbiB7XG4gICAgY29uc3QgZyA9IHRoaXMuZ2lhbnQ7XG4gICAgY29uc3QgbG9zdENvdW50ID0gdGhpcy5yb2NreS5maWx0ZXIoKHApID0+IHAuc3RhdHVzID09PSAnZWplY3RlZCcgfHwgcC5zdGF0dXMgPT09ICdlbmd1bGZlZCcpLmxlbmd0aDtcbiAgICBjb25zdCBzY2F0dGVyZWRDb3VudCA9IHRoaXMucm9ja3kuZmlsdGVyKChwKSA9PiBwLnN0YXR1cyA9PT0gJ3NjYXR0ZXJlZCcpLmxlbmd0aDtcblxuICAgIGlmIChnLmlzSG90SnVwaXRlciAmJiBsb3N0Q291bnQgPj0gMikge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgbGFiZWw6ICdIb3QgSnVwaXRlciBcdTAwQjcgQ2xlYXJlZCBTeXN0ZW0nLFxuICAgICAgICBzdWJ0aXRsZTogJ1Zpb2xlbnQgbWlncmF0aW9uIGNsZWFyZWQgdGhlIGlubmVyIHJvY2t5IHdvcmxkcycsXG4gICAgICAgIHRvbmU6ICdjcmltc29uJ1xuICAgICAgfTtcbiAgICB9XG4gICAgaWYgKGcuaXNIb3RKdXBpdGVyKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBsYWJlbDogJ0hvdCBKdXBpdGVyIFx1MDBCNyBHZW50bGUgSGFsdCcsXG4gICAgICAgIHN1YnRpdGxlOiAnR2lhbnQgcGFya2VkIHNhZmVseSBhdCB0aGUgaW5uZXIgbWFnbmV0aWMgZGlzayBlZGdlJyxcbiAgICAgICAgdG9uZTogJ2VtZXJhbGQnXG4gICAgICB9O1xuICAgIH1cbiAgICBpZiAoZy5lID49IDAuNCAmJiAobG9zdENvdW50ID4gMCB8fCBzY2F0dGVyZWRDb3VudCA+IDApKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBsYWJlbDogJ0tvemFpLUxpZG92IEJvd2xpbmcgQmFsbCcsXG4gICAgICAgIHN1YnRpdGxlOiAnSGlnaC1lY2NlbnRyaWNpdHkgcGx1bmdlcyBzY2F0dGVyaW5nIGlubmVyIHdvcmxkcyEnLFxuICAgICAgICB0b25lOiAnY3JpbXNvbidcbiAgICAgIH07XG4gICAgfVxuICAgIGlmIChnLmEgPCBGUk9TVF9MSU5FX0FVKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBsYWJlbDogJ1dhcm0gTWlncmF0aW5nIEdpYW50JyxcbiAgICAgICAgc3VidGl0bGU6ICdJbnNpZGUgdGhlIEZyb3N0IExpbmUgYW5kIGRyaWZ0aW5nIHN0YXJ3YXJkJyxcbiAgICAgICAgdG9uZTogJ2FtYmVyJ1xuICAgICAgfTtcbiAgICB9XG4gICAgaWYgKHRoaXMucGFyYW1zLnZpc2Nvc2l0eSA8IDEwICYmICghdGhpcy5wYXJhbXMuYmluYXJ5RW5hYmxlZCB8fCB0aGlzLnBhcmFtcy5iaW5hcnlUaWx0RGVnIDw9IEtPWkFJX0NSSVRJQ0FMX0RFRykpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGxhYmVsOiAnU3RhYmxlIE91dGVyIEdpYW50JyxcbiAgICAgICAgc3VidGl0bGU6ICdMaWtlIG91ciBTb2xhciBTeXN0ZW0gXHUyMDE0IGdpYW50IHN0YXlzIGJleW9uZCBGcm9zdCBMaW5lJyxcbiAgICAgICAgdG9uZTogJ2N5YW4nXG4gICAgICB9O1xuICAgIH1cbiAgICByZXR1cm4ge1xuICAgICAgbGFiZWw6ICdQcm90b3BsYW5ldGFyeSBEaXNrIFN5c3RlbScsXG4gICAgICBzdWJ0aXRsZTogJ0dpYW50IHBsYW5ldCBjYXJ2aW5nIGEgVHlwZS1JSSBsYW5lIGJleW9uZCB0aGUgRnJvc3QgTGluZScsXG4gICAgICB0b25lOiAnYW1iZXInXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBTaW1TbmFwc2hvdCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZ2lhbnQ7XG4gICAgY29uc3QgcGVyaW9kWXIgPSBNYXRoLnBvdyhNYXRoLm1heCgwLjAxLCBnLmEpLCAxLjUpO1xuICAgIGNvbnN0IHBlcmloZWxpb25BdSA9IGcuYSAqICgxIC0gZy5lKTtcbiAgICBsZXQgem9uZSA9ICdPdXRlciBJY3kgWm9uZSc7XG4gICAgaWYgKGcuYSA8PSAwLjEyKSB6b25lID0gJ1JvYXN0aW5nIEhvdCBKdXBpdGVyJztcbiAgICBlbHNlIGlmIChnLmEgPD0gMC40NSkgem9uZSA9ICdDbG9zZXIgdGhhbiBNZXJjdXJ5JztcbiAgICBlbHNlIGlmIChnLmEgPD0gRlJPU1RfTElORV9BVSkgem9uZSA9ICdJbm5lciBSb2NreSBab25lJztcblxuICAgIHJldHVybiB7XG4gICAgICB0aW1lTXlyOiB0aGlzLnRpbWVNeXIsXG4gICAgICBwYXJhbXM6IHsgLi4udGhpcy5wYXJhbXMgfSxcbiAgICAgIGdpYW50OiB7XG4gICAgICAgIGE6IGcuYSxcbiAgICAgICAgZTogZy5lLFxuICAgICAgICBwZXJpb2RZcixcbiAgICAgICAgcGVyaWhlbGlvbkF1LFxuICAgICAgICB6b25lLFxuICAgICAgICBoYWx0ZWRBdEVkZ2U6IGcuaGFsdGVkQXRFZGdlLFxuICAgICAgICBpc0hvdEp1cGl0ZXI6IGcuaXNIb3RKdXBpdGVyLFxuICAgICAgICBoZWF0OiBnLmhlYXRcbiAgICAgIH0sXG4gICAgICByb2NreTogdGhpcy5yb2NreS5tYXAoKHApID0+ICh7XG4gICAgICAgIGlkOiBwLmlkLFxuICAgICAgICBuYW1lOiBwLm5hbWUsXG4gICAgICAgIGE6IHAuYSxcbiAgICAgICAgZTogcC5lLFxuICAgICAgICBzdGF0dXM6IHAuc3RhdHVzLFxuICAgICAgICBjb2xvcjogcC5jb2xvclxuICAgICAgfSkpLFxuICAgICAgY2xhc3NpZmljYXRpb246IHRoaXMuZ2V0Q2xhc3NpZmljYXRpb24oKSxcbiAgICAgIGRpc2NvdmVyZWRDb3VudDogdGhpcy5kaXNjb3ZlcmVkQ29uY2VwdHMuc2l6ZSxcbiAgICAgIHRvdGFsQ29uY2VwdHM6IDUsXG4gICAgICBsb2c6IHRoaXMubG9nLnNsaWNlKDAsIDYpXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIERJU0tfT1VURVJfQVUsXG4gIEZST1NUX0xJTkVfQVUsXG4gIElOTkVSX0NBVklUWV9BVSxcbiAgS09aQUlfQ1JJVElDQUxfREVHLFxuICBPcmJpdGFsU2ltdWxhdGlvbixcbiAgV09STERfTUFYX0FVXG59IGZyb20gJy4uL3NpbS9vcmJpdGFsUGh5c2ljcyc7XG5cbmludGVyZmFjZSBTdGFyRG90IHtcbiAgbng6IG51bWJlcjtcbiAgbnk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICB0aW50OiBzdHJpbmc7XG59XG5cbmludGVyZmFjZSBEdXN0TW90ZSB7XG4gIGF1OiBudW1iZXI7XG4gIGFuZ2xlOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgd2FybTogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBWaWV3cG9ydFNhZmVSZWN0IHtcbiAgY3g6IG51bWJlcjtcbiAgY3k6IG51bWJlcjtcbiAgbWF4UmFkaXVzOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBPcmJpdGFsUmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgd2lkdGggPSAxMjgwO1xuICBwcml2YXRlIGhlaWdodCA9IDcyMDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuICBwcml2YXRlIHN0YXJzOiBTdGFyRG90W10gPSBbXTtcbiAgcHJpdmF0ZSBkdXN0OiBEdXN0TW90ZVtdID0gW107XG4gIHByaXZhdGUgYW5pbVRpbWUgPSAwO1xuXG4gIC8vIENlbnRlciAmIHNjYWxlIGNvbXB1dGVkIHJlc3BvbnNpdmVseSBhcm91bmQgSFVEIHNhZmUgem9uZXNcbiAgcHVibGljIGxheW91dDogVmlld3BvcnRTYWZlUmVjdCA9IHsgY3g6IDY0MCwgY3k6IDM2MCwgbWF4UmFkaXVzOiAzMDAgfTtcbiAgcHJpdmF0ZSB0aXRsZU1vZGUgPSB0cnVlO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnLCB7IGFscGhhOiBmYWxzZSB9KTtcbiAgICBpZiAoIWN0eCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgaW5pdGlhbGl6ZSAyRCBjYW52YXMgY29udGV4dCcpO1xuICAgIH1cbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgICB0aGlzLmluaXRCYWNrZHJvcFNlZWRzKCk7XG4gICAgdGhpcy5yZXNpemUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRUaXRsZU1vZGUoaXNUaXRsZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICh0aGlzLnRpdGxlTW9kZSAhPT0gaXNUaXRsZSkge1xuICAgICAgdGhpcy50aXRsZU1vZGUgPSBpc1RpdGxlO1xuICAgICAgdGhpcy5jb21wdXRlTGF5b3V0KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBpbml0QmFja2Ryb3BTZWVkcygpOiB2b2lkIHtcbiAgICAvLyBEZXRlcm1pbmlzdGljIFBSTkcgZm9yIGNyaXNwIHN0YXJmaWVsZCAmIHN3aXJsaW5nIGFtYmVyIGR1c3RcbiAgICBsZXQgc2VlZCA9IDEzMzc0MjtcbiAgICBjb25zdCByYW5kID0gKCk6IG51bWJlciA9PiB7XG4gICAgICBzZWVkID0gKHNlZWQgKiAxNjY0NTI1ICsgMTAxMzkwNDIyMykgPj4+IDA7XG4gICAgICByZXR1cm4gc2VlZCAvIDB4ZmZmZmZmZmY7XG4gICAgfTtcblxuICAgIGNvbnN0IHRpbnRzID0gWycjZmZmN2U2JywgJyNmZmU0YjUnLCAnI2NjZThmZicsICcjZmZkNmE1JywgJyNlOGRjZmYnXTtcbiAgICB0aGlzLnN0YXJzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMzA7IGkrKykge1xuICAgICAgdGhpcy5zdGFycy5wdXNoKHtcbiAgICAgICAgbng6IHJhbmQoKSxcbiAgICAgICAgbnk6IHJhbmQoKSxcbiAgICAgICAgcjogMC42ICsgcmFuZCgpICogMS40NSxcbiAgICAgICAgYWxwaGE6IDAuMjUgKyByYW5kKCkgKiAwLjYsXG4gICAgICAgIHBoYXNlOiByYW5kKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgdGludDogdGludHNbTWF0aC5mbG9vcihyYW5kKCkgKiB0aW50cy5sZW5ndGgpXVxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5kdXN0ID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNTA7IGkrKykge1xuICAgICAgLy8gRGlzdHJpYnV0ZSBkdXN0IGJldHdlZW4gaW5uZXIgY2F2aXR5IGFuZCBvdXRlciBkaXNrIGVkZ2VcbiAgICAgIGNvbnN0IHUgPSByYW5kKCk7XG4gICAgICBjb25zdCBhdSA9IElOTkVSX0NBVklUWV9BVSArIDAuMDggKyBNYXRoLnBvdyh1LCAwLjg1KSAqIChESVNLX09VVEVSX0FVIC0gMC4yKTtcbiAgICAgIHRoaXMuZHVzdC5wdXNoKHtcbiAgICAgICAgYXUsXG4gICAgICAgIGFuZ2xlOiByYW5kKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgc3BlZWQ6IDAuNDUgLyBNYXRoLnBvdyhhdSwgMC41NSksXG4gICAgICAgIHNpemU6IDEuMCArIHJhbmQoKSAqIDEuOCxcbiAgICAgICAgYWxwaGE6IDAuMiArIHJhbmQoKSAqIDAuNSxcbiAgICAgICAgd2FybTogcmFuZCgpID4gMC4yNVxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSBNYXRoLm1heCgzMjAsIHdpbmRvdy5pbm5lcldpZHRoKTtcbiAgICB0aGlzLmhlaWdodCA9IE1hdGgubWF4KDMyMCwgd2luZG93LmlubmVySGVpZ2h0KTtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGgucm91bmQodGhpcy53aWR0aCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLnJvdW5kKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLnN0eWxlLndpZHRoID0gYCR7dGhpcy53aWR0aH1weGA7XG4gICAgdGhpcy5jYW52YXMuc3R5bGUuaGVpZ2h0ID0gYCR7dGhpcy5oZWlnaHR9cHhgO1xuICAgIHRoaXMuY29tcHV0ZUxheW91dCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlTGF5b3V0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnRpdGxlTW9kZSkge1xuICAgICAgdGhpcy5sYXlvdXQgPSB7XG4gICAgICAgIGN4OiB0aGlzLndpZHRoICogMC41LFxuICAgICAgICBjeTogdGhpcy5oZWlnaHQgKiAwLjUsXG4gICAgICAgIG1heFJhZGl1czogTWF0aC5taW4odGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpICogMC40OFxuICAgICAgfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gdGhpcy5oZWlnaHQgPiB0aGlzLndpZHRoICYmIHRoaXMud2lkdGggPCA3NjA7XG4gICAgY29uc3QgaXNDb21wYWN0TGFuZHNjYXBlID0gdGhpcy53aWR0aCA8IDkyMCAmJiAhaXNQb3J0cmFpdDtcblxuICAgIGlmIChpc1BvcnRyYWl0KSB7XG4gICAgICAvLyBUb3AgSFVEIH42NHB4LCBib3R0b20gbW9iaWxlIGNvbnRyb2wgZHJhd2VyIH4yMTBweFxuICAgICAgY29uc3QgdG9wUGFkID0gNzA7XG4gICAgICBjb25zdCBib3RQYWQgPSAyMTY7XG4gICAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgyMjAsIHRoaXMuaGVpZ2h0IC0gdG9wUGFkIC0gYm90UGFkKTtcbiAgICAgIGNvbnN0IGF2YWlsVyA9IHRoaXMud2lkdGggLSAyNDtcbiAgICAgIHRoaXMubGF5b3V0ID0ge1xuICAgICAgICBjeDogdGhpcy53aWR0aCAqIDAuNSxcbiAgICAgICAgY3k6IHRvcFBhZCArIGF2YWlsSCAqIDAuNSxcbiAgICAgICAgbWF4UmFkaXVzOiBNYXRoLm1pbihhdmFpbFcsIGF2YWlsSCkgKiAwLjQ3XG4gICAgICB9O1xuICAgIH0gZWxzZSBpZiAoaXNDb21wYWN0TGFuZHNjYXBlKSB7XG4gICAgICAvLyBDb21wYWN0IGxhbmRzY2FwZSAvIHBob25lIGxhbmRzY2FwZSAvIGVkaXRvciBwYW5lOiBuYXJyb3dlciBzaWRlIHBhbmVsc1xuICAgICAgY29uc3QgbGVmdFBhZCA9IDIyODtcbiAgICAgIGNvbnN0IHJpZ2h0UGFkID0gMjE2O1xuICAgICAgY29uc3QgdG9wUGFkID0gNTY7XG4gICAgICBjb25zdCBib3RQYWQgPSAxODtcbiAgICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDI0MCwgdGhpcy53aWR0aCAtIGxlZnRQYWQgLSByaWdodFBhZCk7XG4gICAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgyMjAsIHRoaXMuaGVpZ2h0IC0gdG9wUGFkIC0gYm90UGFkKTtcbiAgICAgIHRoaXMubGF5b3V0ID0ge1xuICAgICAgICBjeDogbGVmdFBhZCArIGF2YWlsVyAqIDAuNSxcbiAgICAgICAgY3k6IHRvcFBhZCArIGF2YWlsSCAqIDAuNSxcbiAgICAgICAgbWF4UmFkaXVzOiBNYXRoLm1pbihhdmFpbFcsIGF2YWlsSCkgKiAwLjQ3XG4gICAgICB9O1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBGdWxsIGRlc2t0b3A6IGNvbWZvcnRhYmxlIHNpZGUgb2JzZXJ2YXRvcnkgZG9ja3NcbiAgICAgIGNvbnN0IGxlZnRQYWQgPSAyNzg7XG4gICAgICBjb25zdCByaWdodFBhZCA9IDI3NDtcbiAgICAgIGNvbnN0IHRvcFBhZCA9IDY0O1xuICAgICAgY29uc3QgYm90UGFkID0gMjQ7XG4gICAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgzNjAsIHRoaXMud2lkdGggLSBsZWZ0UGFkIC0gcmlnaHRQYWQpO1xuICAgICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMzIwLCB0aGlzLmhlaWdodCAtIHRvcFBhZCAtIGJvdFBhZCk7XG4gICAgICB0aGlzLmxheW91dCA9IHtcbiAgICAgICAgY3g6IGxlZnRQYWQgKyBhdmFpbFcgKiAwLjUsXG4gICAgICAgIGN5OiB0b3BQYWQgKyBhdmFpbEggKiAwLjUsXG4gICAgICAgIG1heFJhZGl1czogTWF0aC5taW4oYXZhaWxXLCBhdmFpbEgpICogMC40OFxuICAgICAgfTtcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogTm9uLWxpbmVhciByYWRpYWwgbWFwcGluZyBmcm9tIEFVIHRvIHNjcmVlbiBwaXhlbHMgc28gaW5uZXIgcm9ja3kgb3JiaXRzLFxuICAgKiBpbm5lciBjYXZpdHkgZWRnZSAoMC4wNTggQVUpLCBGcm9zdCBMaW5lICgyLjcgQVUpLCBhbmQgb3V0ZXIgZ2lhbnQgKDQuNjUgQVUpXG4gICAqIGFsbCBoYXZlIGdlbmVyb3VzIHZpc3VhbCBicmVhdGhpbmcgcm9vbS5cbiAgICovXG4gIHB1YmxpYyBhdVRvUmFkaXVzUHgoYXU6IG51bWJlcik6IG51bWJlciB7XG4gICAgY29uc3Qgc3RhclIgPSBNYXRoLm1heCgxMiwgdGhpcy5sYXlvdXQubWF4UmFkaXVzICogMC4wNTUpO1xuICAgIGNvbnN0IG5vcm0gPSBNYXRoLm1heCgwLCBhdSkgLyBXT1JMRF9NQVhfQVU7XG4gICAgcmV0dXJuIHN0YXJSICsgKHRoaXMubGF5b3V0Lm1heFJhZGl1cyAtIHN0YXJSKSAqIE1hdGgucG93KG5vcm0sIDAuNjIpO1xuICB9XG5cbiAgcHVibGljIHdvcmxkVG9TY3JlZW4oeEF1OiBudW1iZXIsIHlBdTogbnVtYmVyKTogeyBzeDogbnVtYmVyOyBzeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHJBdSA9IE1hdGguaHlwb3QoeEF1LCB5QXUpO1xuICAgIGlmIChyQXUgPCAwLjAwMDEpIHtcbiAgICAgIHJldHVybiB7IHN4OiB0aGlzLmxheW91dC5jeCwgc3k6IHRoaXMubGF5b3V0LmN5IH07XG4gICAgfVxuICAgIGNvbnN0IHJQeCA9IHRoaXMuYXVUb1JhZGl1c1B4KHJBdSk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHN4OiB0aGlzLmxheW91dC5jeCArICh4QXUgLyByQXUpICogclB4LFxuICAgICAgc3k6IHRoaXMubGF5b3V0LmN5ICsgKHlBdSAvIHJBdSkgKiByUHhcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHJlbmRlcihzaW06IE9yYml0YWxTaW11bGF0aW9uLCBkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5hbmltVGltZSArPSBkdDtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zY2FsZSh0aGlzLmRwciwgdGhpcy5kcHIpO1xuXG4gICAgdGhpcy5kcmF3QmFja2Ryb3AoY3R4KTtcbiAgICB0aGlzLmRyYXdBbWJlclByb3RvcGxhbmV0YXJ5RGlzayhjdHgsIHNpbSk7XG4gICAgdGhpcy5kcmF3UmVmZXJlbmNlUmluZ3MoY3R4LCBzaW0pO1xuICAgIHRoaXMuZHJhd0JpbmFyeUNvbXBhbmlvbihjdHgsIHNpbSk7XG4gICAgdGhpcy5kcmF3T3JiaXRQYXRocyhjdHgsIHNpbSk7XG4gICAgdGhpcy5kcmF3VHJhaWxzKGN0eCwgc2ltKTtcbiAgICB0aGlzLmRyYXdIb3N0U3RhcihjdHgpO1xuICAgIHRoaXMuZHJhd1JvY2t5UGxhbmV0cyhjdHgsIHNpbSk7XG4gICAgdGhpcy5kcmF3R2FzR2lhbnQoY3R4LCBzaW0pO1xuICAgIHRoaXMuZHJhd1ZmeChjdHgsIHNpbSk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QmFja2Ryb3AoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICAvLyBEZWVwIGNvc21pYyBvYnNpZGlhbi1pbmRpZ28gd2l0aCBzdWJ0bGUgd2FybSBjZW50ZXIgbmVidWxhIGdsb3dcbiAgICBjb25zdCBiZ0dyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICB0aGlzLmxheW91dC5jeCxcbiAgICAgIHRoaXMubGF5b3V0LmN5LFxuICAgICAgMjAsXG4gICAgICB0aGlzLmxheW91dC5jeCxcbiAgICAgIHRoaXMubGF5b3V0LmN5LFxuICAgICAgTWF0aC5tYXgodGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpICogMC44NVxuICAgICk7XG4gICAgYmdHcmFkLmFkZENvbG9yU3RvcCgwLCAnIzE4MTEyNCcpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMC40MiwgJyMwZDBjMWEnKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDEsICcjMDYwNzEwJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJnR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuXG4gICAgLy8gU3VidGxlIHN0YXJmaWVsZFxuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnN0YXJzKSB7XG4gICAgICBjb25zdCB0d2lua2xlID0gMC43MiArIDAuMjggKiBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogMS42ICsgcy5waGFzZSk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBzLmFscGhhICogdHdpbmtsZTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBzLnRpbnQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHMubnggKiB0aGlzLndpZHRoLCBzLm55ICogdGhpcy5oZWlnaHQsIHMuciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0FtYmVyUHJvdG9wbGFuZXRhcnlEaXNrKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzaW06IE9yYml0YWxTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgY29uc3QgeyBjeCwgY3kgfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IHZpc2NOb3JtID0gc2ltLnBhcmFtcy52aXNjb3NpdHkgLyAxMDA7XG4gICAgY29uc3QgaW5uZXJSID0gdGhpcy5hdVRvUmFkaXVzUHgoSU5ORVJfQ0FWSVRZX0FVKTtcbiAgICBjb25zdCBvdXRlclIgPSB0aGlzLmF1VG9SYWRpdXNQeChESVNLX09VVEVSX0FVKTtcbiAgICBjb25zdCBnYXBSID0gdGhpcy5hdVRvUmFkaXVzUHgoc2ltLmdpYW50LmEpO1xuICAgIGNvbnN0IGdhcFdpZHRoID0gTWF0aC5tYXgoMTAsIHRoaXMubGF5b3V0Lm1heFJhZGl1cyAqIDAuMDU1ICogKDEgLSBzaW0uZ2lhbnQuZSAqIDAuNTUpKTtcblxuICAgIC8vIEJhc2Ugc3dpcmxpbmcgYW1iZXIgZ2FzIGRpc2sgZ2xvd1xuICAgIGNvbnN0IGRpc2tJbnRlbnNpdHkgPSAwLjI0ICsgdmlzY05vcm0gKiAwLjMyO1xuICAgIGNvbnN0IGRpc2tHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCBjeSwgaW5uZXJSICogMC45LCBjeCwgY3ksIG91dGVyUik7XG4gICAgZGlza0dyYWQuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKDI1NSwgMTk2LCA4NiwgMClgKTtcbiAgICBkaXNrR3JhZC5hZGRDb2xvclN0b3AoMC4wNiwgYHJnYmEoMjU1LCAxODQsIDcyLCAke2Rpc2tJbnRlbnNpdHkgKiAxLjE1fSlgKTtcbiAgICBkaXNrR3JhZC5hZGRDb2xvclN0b3AoMC4zMiwgYHJnYmEoMjM1LCAxNDAsIDQyLCAke2Rpc2tJbnRlbnNpdHkgKiAwLjg1fSlgKTtcbiAgICBkaXNrR3JhZC5hZGRDb2xvclN0b3AoMC42OCwgYHJnYmEoMTgwLCA5MiwgMjYsICR7ZGlza0ludGVuc2l0eSAqIDAuNTJ9KWApO1xuICAgIGRpc2tHcmFkLmFkZENvbG9yU3RvcCgxLCBgcmdiYSgxMjAsIDUyLCAxNiwgMClgKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBkaXNrR3JhZDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIG91dGVyUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBMb2dhcml0aG1pYyBzd2lybGluZyBhbWJlciBnYXMgZmlsYW1lbnRzXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKGN4LCBjeSk7XG4gICAgY29uc3QgYXJtQ291bnQgPSA1O1xuICAgIGZvciAobGV0IGFybSA9IDA7IGFybSA8IGFybUNvdW50OyBhcm0rKykge1xuICAgICAgY29uc3QgYmFzZUFuZ2xlID0gc2ltLmRpc2tBbmdsZSArIChhcm0gKiBNYXRoLlBJICogMikgLyBhcm1Db3VudDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGNvbnN0IHN0ZXBzID0gMzg7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHQgPSBpIC8gc3RlcHM7XG4gICAgICAgIGNvbnN0IHIgPSBpbm5lclIgKyAob3V0ZXJSIC0gaW5uZXJSKSAqIHQ7XG4gICAgICAgIGNvbnN0IHRoZXRhID0gYmFzZUFuZ2xlICsgdCAqIDMuMTtcbiAgICAgICAgY29uc3QgcHggPSBNYXRoLmNvcyh0aGV0YSkgKiByO1xuICAgICAgICBjb25zdCBweSA9IE1hdGguc2luKHRoZXRhKSAqIHI7XG4gICAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgICAgfVxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjU1LCAxOTQsIDg4LCAkezAuMDkgKyB2aXNjTm9ybSAqIDAuMTR9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gNCArIHZpc2NOb3JtICogNjtcbiAgICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gU2Vjb25kYXJ5IGNyaXNwIGdvbGRlbiBoaWdobGlnaHQgc3RyZWFtXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHQgPSBpIC8gc3RlcHM7XG4gICAgICAgIGNvbnN0IHIgPSBpbm5lclIgKyAob3V0ZXJSIC0gaW5uZXJSKSAqIHQ7XG4gICAgICAgIGNvbnN0IHRoZXRhID0gYmFzZUFuZ2xlICsgMC4zNSArIHQgKiAzLjM1O1xuICAgICAgICBjb25zdCBweCA9IE1hdGguY29zKHRoZXRhKSAqIHI7XG4gICAgICAgIGNvbnN0IHB5ID0gTWF0aC5zaW4odGhldGEpICogcjtcbiAgICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyNTUsIDIyNCwgMTQwLCAkezAuMDYgKyB2aXNjTm9ybSAqIDAuMX0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gRHluYW1pYyBUeXBlLUlJIGFubnVsYXIgZ2FwIGNhcnZlZCBieSB0aGUgZ2FzIGdpYW50IVxuICAgIGlmIChzaW0uZ2lhbnQuYSA+IElOTkVSX0NBVklUWV9BVSArIDAuMDQgJiYgc2ltLmdpYW50LmEgPCBESVNLX09VVEVSX0FVKSB7XG4gICAgICBjb25zdCBnYXBPcGFjaXR5ID0gTWF0aC5tYXgoMC4xMiwgKDAuNTggLSBzaW0uZ2lhbnQuZSAqIDAuNDUpICogKDAuNSArIHZpc2NOb3JtICogMC41KSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIDAsIGdhcFIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDEwLCA5LCAyMCwgJHtnYXBPcGFjaXR5fSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGdhcFdpZHRoO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBTdWJ0bGUgYnJpZ2h0IHJpbSBvbiBvdXRlciAmIGlubmVyIGdhcCBlZGdlcyAoc2hlcGhlcmRlZCBnYXMgcmlkZ2VzKVxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCAwLCBnYXBSICsgZ2FwV2lkdGggKiAwLjUyLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyNTUsIDIwMCwgMTAyLCAke2dhcE9wYWNpdHkgKiAwLjQyfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBTd2lybGluZyBhbWJlciBkdXN0IG1vdGVzXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMuZHVzdCkge1xuICAgICAgY29uc3QgciA9IHRoaXMuYXVUb1JhZGl1c1B4KG0uYXUpO1xuICAgICAgLy8gRGltIG1vdGVzIGluc2lkZSB0aGUgY2FydmVkIFR5cGUtSUkgZ2FwXG4gICAgICBjb25zdCBpbkdhcCA9IE1hdGguYWJzKHIgLSBnYXBSKSA8IGdhcFdpZHRoICogMC40NjtcbiAgICAgIGNvbnN0IGEgPSBtLmFuZ2xlICsgc2ltLmRpc2tBbmdsZSAqICgwLjkgKyBtLnNwZWVkKTtcbiAgICAgIGNvbnN0IHB4ID0gTWF0aC5jb3MoYSkgKiByO1xuICAgICAgY29uc3QgcHkgPSBNYXRoLnNpbihhKSAqIHI7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAoaW5HYXAgPyBtLmFscGhhICogMC4xOCA6IG0uYWxwaGEpICogKDAuNDUgKyB2aXNjTm9ybSAqIDAuNTUpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IG0ud2FybSA/ICcjZmZkMTdhJyA6ICcjZmY5ZjQzJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHgsIHB5LCBtLnNpemUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICAgIGN0eC5nbG9iYWxBbHBoYSA9IDE7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1JlZmVyZW5jZVJpbmdzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzaW06IE9yYml0YWxTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgY29uc3QgeyBjeCwgY3kgfSA9IHRoaXMubGF5b3V0O1xuXG4gICAgLy8gMS4gSW5uZXIgRGlzayBDYXZpdHkgRWRnZSAofjAuMDU4IEFVKVxuICAgIGNvbnN0IGNhdml0eVIgPSB0aGlzLmF1VG9SYWRpdXNQeChJTk5FUl9DQVZJVFlfQVUpO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCBjYXZpdHlSLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnNldExpbmVEYXNoKFs0LCA0XSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc2ltLmdpYW50LmhhbHRlZEF0RWRnZSA/ICdyZ2JhKDkyLCAyNDIsIDE4MCwgMC44NSknIDogJ3JnYmEoMjU1LCAyMTQsIDEyOCwgMC41NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSBzaW0uZ2lhbnQuaGFsdGVkQXRFZGdlID8gMiA6IDEuMztcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIC8vIDIuIEdsb3dpbmcgQ3lhbiBGcm9zdCBMaW5lICgyLjcgQVUpXG4gICAgY29uc3QgZnJvc3RSID0gdGhpcy5hdVRvUmFkaXVzUHgoRlJPU1RfTElORV9BVSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCBmcm9zdFIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg3MiwgMjE5LCAyNTEsIDAuMTYpJztcbiAgICBjdHgubGluZVdpZHRoID0gNztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIGZyb3N0UiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbOSwgN10pO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDExNiwgMjM1LCAyNTUsIDAuNzIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgLy8gQ3Jpc3AgRnJvc3QgTGluZSBsYWJlbCBhdCB0b3Agb2YgcmluZ1xuICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY29uc3QgbGFiZWxZID0gY3kgLSBmcm9zdFIgLSAxMTtcbiAgICBjb25zdCBsYWJlbFRleHQgPSAnRlJPU1QgTElORSBcdTAwQjcgMi43IEFVJztcbiAgICBjb25zdCB0ZXh0VyA9IGN0eC5tZWFzdXJlVGV4dChsYWJlbFRleHQpLndpZHRoO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg4LCAxNiwgMjgsIDAuNzgpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdChjeCAtIHRleHRXICogMC41IC0gNywgbGFiZWxZIC0gOSwgdGV4dFcgKyAxNCwgMTgsIDYpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTE2LCAyMzUsIDI1NSwgMC40NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyM4ZWYwZmYnO1xuICAgIGN0eC5maWxsVGV4dChsYWJlbFRleHQsIGN4LCBsYWJlbFkpO1xuXG4gICAgLy8gU3VidGxlIElubmVyIENhdml0eSBFZGdlIGxhYmVsIGJlbG93IHRoZSBzdGFyIHdoZW4gc3BhY2lvdXMgZW5vdWdoXG4gICAgaWYgKHRoaXMubGF5b3V0Lm1heFJhZGl1cyA+PSAxNDUpIHtcbiAgICAgIGNvbnN0IGVkZ2VUZXh0ID0gc2ltLmdpYW50LmhhbHRlZEF0RWRnZSA/ICdIT1QgSlVQSVRFUiBIQUxUIFx1MDBCNyAwLjA2IEFVJyA6ICdJTk5FUiBESVNLIEVER0UgXHUwMEI3IDAuMDYgQVUnO1xuICAgICAgY29uc3QgZVkgPSBjeSArIGNhdml0eVIgKyAxMztcbiAgICAgIGNvbnN0IGVXID0gY3R4Lm1lYXN1cmVUZXh0KGVkZ2VUZXh0KS53aWR0aDtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMiwgMTAsIDIwLCAwLjc1KSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgucm91bmRSZWN0KGN4IC0gZVcgKiAwLjUgLSA2LCBlWSAtIDgsIGVXICsgMTIsIDE2LCA1KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gc2ltLmdpYW50LmhhbHRlZEF0RWRnZSA/ICcjNmVmN2JkJyA6ICcjZmZkODhhJztcbiAgICAgIGN0eC5mb250ID0gJzYwMCAxMHB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgICAgY3R4LmZpbGxUZXh0KGVkZ2VUZXh0LCBjeCwgZVkpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCaW5hcnlDb21wYW5pb24oY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNpbTogT3JiaXRhbFNpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBpZiAoIXNpbS5iaW5hcnkuZW5hYmxlZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgeyBjeCwgY3kgfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGJpblIgPSB0aGlzLmF1VG9SYWRpdXNQeChzaW0uYmluYXJ5LmEpO1xuICAgIGNvbnN0IHRpbHRSYWQgPSAoc2ltLmJpbmFyeS50aWx0RGVnICogTWF0aC5QSSkgLyAxODA7XG4gICAgY29uc3QgeVNjYWxlID0gTWF0aC5tYXgoMC4xOCwgTWF0aC5jb3ModGlsdFJhZCkpO1xuICAgIGNvbnN0IGlzQ3JpdGljYWwgPSBzaW0uYmluYXJ5LnRpbHREZWcgPiBLT1pBSV9DUklUSUNBTF9ERUc7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIC8vIEluY2xpbmVkIG9yYml0IGVsbGlwc2VcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmVsbGlwc2UoY3gsIGN5LCBiaW5SLCBiaW5SICogeVNjYWxlLCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnNldExpbmVEYXNoKFs2LCA2XSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gaXNDcml0aWNhbCA/ICdyZ2JhKDI1NSwgMTA3LCAxNTcsIDAuNjIpJyA6ICdyZ2JhKDE3NiwgMTQ4LCAyNTUsIDAuNDUpJztcbiAgICBjdHgubGluZVdpZHRoID0gaXNDcml0aWNhbCA/IDEuOCA6IDEuMztcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIC8vIENvbXBhbmlvbiBzdGFyIHNjcmVlbiBwb3NpdGlvbiAobWFwcGVkIGRpcmVjdGx5IG9uIHRoZSBpbmNsaW5lZCBlbGxpcHNlKVxuICAgIGNvbnN0IGJ4ID0gY3ggKyBNYXRoLmNvcyhzaW0uYmluYXJ5Lm1lYW5Bbm9tYWx5KSAqIGJpblI7XG4gICAgY29uc3QgYnkgPSBjeSArIE1hdGguc2luKHNpbS5iaW5hcnkubWVhbkFub21hbHkpICogYmluUiAqIHlTY2FsZTtcblxuICAgIC8vIFN1YnRsZSBncmF2aXRhdGlvbmFsIHRldGhlciBsaW5lIHRvd2FyZCBnaWFudCB3aGVuIEtvemFpLUxpZG92IGlzIGFjdGl2ZWx5IHB1bXBpbmdcbiAgICBpZiAoaXNDcml0aWNhbCkge1xuICAgICAgY29uc3QgZ1BvcyA9IHRoaXMud29ybGRUb1NjcmVlbihzaW0uZ2lhbnQueCwgc2ltLmdpYW50LnkpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhieCwgYnkpO1xuICAgICAgY3R4LmxpbmVUbyhnUG9zLnN4LCBnUG9zLnN5KTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMTA3LCAxNTcsIDAuMjIpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgICBjdHguc2V0TGluZURhc2goWzQsIDZdKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgfVxuXG4gICAgLy8gRHJhdyBTb2xpcy1CIG9yYW5nZS1tYWdlbnRhIGNvbXBhbmlvbiBzdGFyXG4gICAgY29uc3QgZ2xvdyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChieCwgYnksIDIsIGJ4LCBieSwgMjIpO1xuICAgIGdsb3cuYWRkQ29sb3JTdG9wKDAsICcjZmZmMmRlJyk7XG4gICAgZ2xvdy5hZGRDb2xvclN0b3AoMC4zNSwgaXNDcml0aWNhbCA/ICcjZmY2YjlkJyA6ICcjYzA4NGZjJyk7XG4gICAgZ2xvdy5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTkyLCAxMzIsIDI1MiwgMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZ2xvdztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhieCwgYnksIDIyLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZjVlNCc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoYngsIGJ5LCA1LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gTGFiZWxcbiAgICBjdHguZm9udCA9ICc3MDAgMTBweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGlzQ3JpdGljYWwgPyAnI2ZmOTRiOCcgOiAnI2QyYjhmZic7XG4gICAgY3R4LmZpbGxUZXh0KGBTT0xJUy1CIFx1MDBCNyAke3NpbS5iaW5hcnkudGlsdERlZ31cdTAwQjBgLCBieCwgYnkgLSAxNCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd09yYml0UGF0aHMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNpbTogT3JiaXRhbFNpbXVsYXRpb24pOiB2b2lkIHtcbiAgICAvLyAxLiBSb2NreSBwbGFuZXQgcmVmZXJlbmNlIGVsbGlwc2VzXG4gICAgZm9yIChjb25zdCBwIG9mIHNpbS5yb2NreSkge1xuICAgICAgaWYgKHAuc3RhdHVzID09PSAnZWplY3RlZCcgfHwgcC5zdGF0dXMgPT09ICdlbmd1bGZlZCcpIGNvbnRpbnVlO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY29uc3Qgc2VncyA9IDY0O1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc2VnczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IEUgPSAoaSAvIHNlZ3MpICogTWF0aC5QSSAqIDI7XG4gICAgICAgIGNvbnN0IHhPcmIgPSBwLmEgKiAoTWF0aC5jb3MoRSkgLSBwLmUpO1xuICAgICAgICBjb25zdCB5T3JiID0gcC5hICogTWF0aC5zcXJ0KE1hdGgubWF4KDAuMDAxLCAxIC0gcC5lICogcC5lKSkgKiBNYXRoLnNpbihFKTtcbiAgICAgICAgY29uc3QgY29zVyA9IE1hdGguY29zKHAub21lZ2EpO1xuICAgICAgICBjb25zdCBzaW5XID0gTWF0aC5zaW4ocC5vbWVnYSk7XG4gICAgICAgIGNvbnN0IHd4ID0geE9yYiAqIGNvc1cgLSB5T3JiICogc2luVztcbiAgICAgICAgY29uc3Qgd3kgPSB4T3JiICogc2luVyArIHlPcmIgKiBjb3NXO1xuICAgICAgICBjb25zdCBwdCA9IHRoaXMud29ybGRUb1NjcmVlbih3eCwgd3kpO1xuICAgICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyhwdC5zeCwgcHQuc3kpO1xuICAgICAgICBlbHNlIGN0eC5saW5lVG8ocHQuc3gsIHB0LnN5KTtcbiAgICAgIH1cbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHAuc3RhdHVzID09PSAnc2NhdHRlcmVkJyA/ICdyZ2JhKDI1NSwgMTE4LCAxMTcsIDAuNDIpJyA6ICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMTQpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBwLnN0YXR1cyA9PT0gJ3NjYXR0ZXJlZCcgPyAxLjQgOiAxO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIDIuIEdhcyBHaWFudCBpbnN0YW50YW5lb3VzIG9zY3VsYXRpbmcgS2VwbGVyIGVsbGlwc2VcbiAgICBjb25zdCBnID0gc2ltLmdpYW50O1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGNvbnN0IHNlZ3MgPSA5NjtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzZWdzOyBpKyspIHtcbiAgICAgIGNvbnN0IEUgPSAoaSAvIHNlZ3MpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCB4T3JiID0gZy5hICogKE1hdGguY29zKEUpIC0gZy5lKTtcbiAgICAgIGNvbnN0IHlPcmIgPSBnLmEgKiBNYXRoLnNxcnQoTWF0aC5tYXgoMC4wMDEsIDEgLSBnLmUgKiBnLmUpKSAqIE1hdGguc2luKEUpO1xuICAgICAgY29uc3QgY29zVyA9IE1hdGguY29zKGcub21lZ2EpO1xuICAgICAgY29uc3Qgc2luVyA9IE1hdGguc2luKGcub21lZ2EpO1xuICAgICAgY29uc3Qgd3ggPSB4T3JiICogY29zVyAtIHlPcmIgKiBzaW5XO1xuICAgICAgY29uc3Qgd3kgPSB4T3JiICogc2luVyArIHlPcmIgKiBjb3NXO1xuICAgICAgY29uc3QgcHQgPSB0aGlzLndvcmxkVG9TY3JlZW4od3gsIHd5KTtcbiAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHB0LnN4LCBwdC5zeSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8ocHQuc3gsIHB0LnN5KTtcbiAgICB9XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGNvbnN0IGlzUGx1bmdpbmcgPSBnLmUgPj0gMC4zO1xuICAgIGN0eC5zZXRMaW5lRGFzaChpc1BsdW5naW5nID8gWzcsIDRdIDogWzUsIDVdKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc1BsdW5naW5nID8gJ3JnYmEoMjU1LCAxMDIsIDgyLCAwLjcyKScgOiAncmdiYSgyNTUsIDE5OCwgOTIsIDAuNTUpJztcbiAgICBjdHgubGluZVdpZHRoID0gaXNQbHVuZ2luZyA/IDIgOiAxLjU7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdUcmFpbHMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNpbTogT3JiaXRhbFNpbXVsYXRpb24pOiB2b2lkIHtcbiAgICAvLyBSb2NreSB0cmFpbHNcbiAgICBmb3IgKGNvbnN0IHAgb2Ygc2ltLnJvY2t5KSB7XG4gICAgICBpZiAocC50cmFpbC5sZW5ndGggPCAyKSBjb250aW51ZTtcbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgcC50cmFpbC5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBhID0gdGhpcy53b3JsZFRvU2NyZWVuKHAudHJhaWxbaSAtIDFdLngsIHAudHJhaWxbaSAtIDFdLnkpO1xuICAgICAgICBjb25zdCBiID0gdGhpcy53b3JsZFRvU2NyZWVuKHAudHJhaWxbaV0ueCwgcC50cmFpbFtpXS55KTtcbiAgICAgICAgY29uc3QgZnJhYyA9IGkgLyBwLnRyYWlsLmxlbmd0aDtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKGEuc3gsIGEuc3kpO1xuICAgICAgICBjdHgubGluZVRvKGIuc3gsIGIuc3kpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBwLnN0YXR1cyA9PT0gJ2VqZWN0ZWQnID8gJyNmZjZiNmInIDogcC5jb2xvcjtcbiAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gZnJhYyAqIChwLnN0YXR1cyA9PT0gJ2VqZWN0ZWQnID8gMC43OCA6IDAuNDUpO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS4yICsgZnJhYyAqIDEuODtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEdhcyBHaWFudCBnbG93aW5nIHRyYWlsXG4gICAgY29uc3QgZ3QgPSBzaW0uZ2lhbnQudHJhaWw7XG4gICAgaWYgKGd0Lmxlbmd0aCA+PSAyKSB7XG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8IGd0Lmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGEgPSB0aGlzLndvcmxkVG9TY3JlZW4oZ3RbaSAtIDFdLngsIGd0W2kgLSAxXS55KTtcbiAgICAgICAgY29uc3QgYiA9IHRoaXMud29ybGRUb1NjcmVlbihndFtpXS54LCBndFtpXS55KTtcbiAgICAgICAgY29uc3QgZnJhYyA9IGkgLyBndC5sZW5ndGg7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhhLnN4LCBhLnN5KTtcbiAgICAgICAgY3R4LmxpbmVUbyhiLnN4LCBiLnN5KTtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gc2ltLmdpYW50LmUgPiAwLjM1ID8gJyNmZjdiNTQnIDogJyNmZmJlNTUnO1xuICAgICAgICBjdHguZ2xvYmFsQWxwaGEgPSBmcmFjICogMC43MjtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDIgKyBmcmFjICogNC41O1xuICAgICAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICB9XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0hvc3RTdGFyKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgY29uc3QgeyBjeCwgY3kgfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IHN0YXJSID0gTWF0aC5tYXgoMTIsIHRoaXMubGF5b3V0Lm1heFJhZGl1cyAqIDAuMDU1KTtcbiAgICBjb25zdCBwdWxzZSA9IDEgKyAwLjA0ICogTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDIuOCk7XG5cbiAgICAvLyBPdXRlciB3YXJtIHNvbGFyIGNvcm9uYVxuICAgIGNvbnN0IGNvcm9uYSA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgY3ksIHN0YXJSICogMC40LCBjeCwgY3ksIHN0YXJSICogMy4xICogcHVsc2UpO1xuICAgIGNvcm9uYS5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyNTAsIDIyNCwgMC45NSknKTtcbiAgICBjb3JvbmEuYWRkQ29sb3JTdG9wKDAuMjgsICdyZ2JhKDI1NSwgMjA2LCA5NiwgMC43MiknKTtcbiAgICBjb3JvbmEuYWRkQ29sb3JTdG9wKDAuNjIsICdyZ2JhKDI1NSwgMTM4LCA0MiwgMC4yMiknKTtcbiAgICBjb3JvbmEuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwgMTAwLCAyMCwgMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gY29yb25hO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgc3RhclIgKiAzLjEgKiBwdWxzZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBTdWJ0bGUgY3Jpc3AgdmVjdG9yIGZsYXJlIHJheXNcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoY3gsIGN5KTtcbiAgICBjdHgucm90YXRlKHRoaXMuYW5pbVRpbWUgKiAwLjEyKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDIzNiwgMTcwLCAwLjM1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDg7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKGkgKiBNYXRoLlBJKSAvIDQ7XG4gICAgICBjb25zdCBsZW4gPSBzdGFyUiAqIChpICUgMiA9PT0gMCA/IDEuODUgOiAxLjQ1KTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oTWF0aC5jb3MoYW5nKSAqIHN0YXJSICogMC45LCBNYXRoLnNpbihhbmcpICogc3RhclIgKiAwLjkpO1xuICAgICAgY3R4LmxpbmVUbyhNYXRoLmNvcyhhbmcpICogbGVuLCBNYXRoLnNpbihhbmcpICogbGVuKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIFN0YXIgcGhvdG9zcGhlcmUgY29yZVxuICAgIGNvbnN0IGNvcmUgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY3ggLSBzdGFyUiAqIDAuMiwgY3kgLSBzdGFyUiAqIDAuMiwgMSwgY3gsIGN5LCBzdGFyUik7XG4gICAgY29yZS5hZGRDb2xvclN0b3AoMCwgJyNmZmZmZmYnKTtcbiAgICBjb3JlLmFkZENvbG9yU3RvcCgwLjU1LCAnI2ZmZjBiMycpO1xuICAgIGNvcmUuYWRkQ29sb3JTdG9wKDEsICcjZmY5ZjJlJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGNvcmU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCBzdGFyUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdSb2NreVBsYW5ldHMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNpbTogT3JiaXRhbFNpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBjb25zdCB7IGN4LCBjeSB9ID0gdGhpcy5sYXlvdXQ7XG4gICAgZm9yIChjb25zdCBwIG9mIHNpbS5yb2NreSkge1xuICAgICAgaWYgKHAuc3RhdHVzID09PSAnZW5ndWxmZWQnKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMud29ybGRUb1NjcmVlbihwLngsIHAueSk7XG4gICAgICAvLyBTa2lwIGRyYXdpbmcgaWYgZmxvd24gZmFyIG9mZnNjcmVlblxuICAgICAgaWYgKHBvcy5zeCA8IC00MCB8fCBwb3Muc3ggPiB0aGlzLndpZHRoICsgNDAgfHwgcG9zLnN5IDwgLTQwIHx8IHBvcy5zeSA+IHRoaXMuaGVpZ2h0ICsgNDApIHtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHIgPSBwLnJhZGl1c1B4O1xuICAgICAgLy8gU3VidGxlIGdsb3cgaGFsb1xuICAgICAgY29uc3QgaGFsbyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChwb3Muc3gsIHBvcy5zeSwgciAqIDAuNSwgcG9zLnN4LCBwb3Muc3ksIHIgKiAyLjMpO1xuICAgICAgaGFsby5hZGRDb2xvclN0b3AoMCwgcC5zdGF0dXMgPT09ICdlamVjdGVkJyA/ICdyZ2JhKDI1NSwgOTIsIDkyLCAwLjU1KScgOiAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjIyKScpO1xuICAgICAgaGFsby5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMCwwLDAsMCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBoYWxvO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwb3Muc3gsIHBvcy5zeSwgciAqIDIuMywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gRGF5LXNpZGUgb3JpZW50ZWQgdG93YXJkIGhvc3Qgc3RhclxuICAgICAgY29uc3QgYW5nbGVUb1N0YXIgPSBNYXRoLmF0YW4yKGN5IC0gcG9zLnN5LCBjeCAtIHBvcy5zeCk7XG4gICAgICBjb25zdCBneCA9IHBvcy5zeCArIE1hdGguY29zKGFuZ2xlVG9TdGFyKSAqIHIgKiAwLjQ7XG4gICAgICBjb25zdCBneSA9IHBvcy5zeSArIE1hdGguc2luKGFuZ2xlVG9TdGFyKSAqIHIgKiAwLjQ7XG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGd4LCBneSwgciAqIDAuMTUsIHBvcy5zeCwgcG9zLnN5LCByKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIHAuYWNjZW50Q29sb3IpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC42NSwgcC5jb2xvcik7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAnIzFhMTUyNicpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHBvcy5zeCwgcG9zLnN5LCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBDcmlzcCBwbGFuZXQgbmFtZSB0YWdcbiAgICAgIGN0eC5mb250ID0gJzYwMCAxMHB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuc3RhdHVzID09PSAnZWplY3RlZCcgPyAnI2ZmOGU4ZScgOiAncmdiYSgyMzYsIDI0NCwgMjU1LCAwLjg1KSc7XG4gICAgICBjdHguZmlsbFRleHQocC5uYW1lLCBwb3Muc3gsIHBvcy5zeSAtIHIgLSA2KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdHYXNHaWFudChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2ltOiBPcmJpdGFsU2ltdWxhdGlvbik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSBzaW0uZ2lhbnQ7XG4gICAgY29uc3QgcG9zID0gdGhpcy53b3JsZFRvU2NyZWVuKGcueCwgZy55KTtcbiAgICBjb25zdCB7IGN4LCBjeSB9ID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgciA9IE1hdGgubWF4KDExLCBNYXRoLm1pbigxNiwgdGhpcy5sYXlvdXQubWF4UmFkaXVzICogMC4wNDgpKTtcbiAgICBjb25zdCBhbmdsZVRvU3RhciA9IE1hdGguYXRhbjIoY3kgLSBwb3Muc3ksIGN4IC0gcG9zLnN4KTtcblxuICAgIGN0eC5zYXZlKCk7XG5cbiAgICAvLyBIb3QgSnVwaXRlciBldmFwb3JhdGluZyBhdG1vc3BoZXJpYyBjb21ldC10YWlsIHBvaW50aW5nIGF3YXkgZnJvbSB0aGUgc3RhciFcbiAgICBpZiAoZy5oZWF0ID4gMC4wOCkge1xuICAgICAgY29uc3QgYXdheUFuZ2xlID0gYW5nbGVUb1N0YXIgKyBNYXRoLlBJO1xuICAgICAgY29uc3QgdGFpbExlbiA9IHIgKiAoMi4yICsgZy5oZWF0ICogMy40KTtcbiAgICAgIGNvbnN0IHR4ID0gcG9zLnN4ICsgTWF0aC5jb3MoYXdheUFuZ2xlKSAqIHRhaWxMZW47XG4gICAgICBjb25zdCB0eSA9IHBvcy5zeSArIE1hdGguc2luKGF3YXlBbmdsZSkgKiB0YWlsTGVuO1xuICAgICAgY29uc3QgdGFpbEdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQocG9zLnN4LCBwb3Muc3ksIHR4LCB0eSk7XG4gICAgICB0YWlsR3JhZC5hZGRDb2xvclN0b3AoMCwgYHJnYmEoMjU1LCAxNDAsIDU2LCAkezAuNjUgKiBnLmhlYXR9KWApO1xuICAgICAgdGFpbEdyYWQuYWRkQ29sb3JTdG9wKDAuNSwgYHJnYmEoMjU1LCA4NiwgNDgsICR7MC4zMiAqIGcuaGVhdH0pYCk7XG4gICAgICB0YWlsR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LCA2MCwgMzAsIDApJyk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSB0YWlsR3JhZDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSByICogMS40NTtcbiAgICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocG9zLnN4LCBwb3Muc3kpO1xuICAgICAgY3R4LmxpbmVUbyh0eCwgdHkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIE91dGVyIGF0bW9zcGhlcmljIGdsb3cgKGFtYmVyIG5vcm1hbGx5LCBmaWVyeSBvcmFuZ2UtcmVkIHdoZW4gcm9hc3RpbmcpXG4gICAgY29uc3QgZ2xvdyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChwb3Muc3gsIHBvcy5zeSwgciAqIDAuNiwgcG9zLnN4LCBwb3Muc3ksIHIgKiAyLjUpO1xuICAgIGlmIChnLmhlYXQgPiAwLjI1KSB7XG4gICAgICBnbG93LmFkZENvbG9yU3RvcCgwLCBgcmdiYSgyNTUsIDEyMiwgNTYsICR7MC41NSArIGcuaGVhdCAqIDAuMzV9KWApO1xuICAgICAgZ2xvdy5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LCA3MCwgMzAsIDApJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGdsb3cuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwgMTk4LCA5MiwgMC40NSknKTtcbiAgICAgIGdsb3cuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwgMTYwLCA0OCwgMCknKTtcbiAgICB9XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdsb3c7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMocG9zLnN4LCBwb3Muc3ksIHIgKiAyLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gQ2xpcCBzcGhlcmUgZm9yIGNyaXNwIEp1cGl0ZXItc3R5bGUgYXRtb3NwaGVyaWMgdmVjdG9yIGJhbmRzXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhwb3Muc3gsIHBvcy5zeSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICAvLyBCYXNlIHNwaGVyZSBncmFkaWVudFxuICAgIGN0eC5maWxsU3R5bGUgPSBnLmhlYXQgPiAwLjQgPyAnI2ZmN2IzYScgOiAnI2U4OWI0OCc7XG4gICAgY3R4LmZpbGxSZWN0KHBvcy5zeCAtIHIsIHBvcy5zeSAtIHIsIHIgKiAyLCByICogMik7XG5cbiAgICAvLyBUaWx0ZWQgYXRtb3NwaGVyaWMgY2xvdWQgYmFuZHNcbiAgICBjdHgudHJhbnNsYXRlKHBvcy5zeCwgcG9zLnN5KTtcbiAgICBjdHgucm90YXRlKC0wLjI4KTtcbiAgICBjb25zdCBiYW5kcyA9IFtcbiAgICAgIHsgeTogLXIgKiAwLjcyLCBoOiByICogMC4yOCwgYzogZy5oZWF0ID4gMC40ID8gJyNmZmMwNzgnIDogJyNmY2UxYjYnIH0sXG4gICAgICB7IHk6IC1yICogMC4zNSwgaDogciAqIDAuMjUsIGM6IGcuaGVhdCA+IDAuNCA/ICcjZDk0ODI2JyA6ICcjYjg1YzI4JyB9LFxuICAgICAgeyB5OiAwLjAsIGg6IHIgKiAwLjI2LCBjOiBnLmhlYXQgPiAwLjQgPyAnI2ZmZGE5ZScgOiAnI2ZmZTZiZCcgfSxcbiAgICAgIHsgeTogciAqIDAuMzQsIGg6IHIgKiAwLjI2LCBjOiBnLmhlYXQgPiAwLjQgPyAnI2M0M2UxZCcgOiAnI2E4NGYyMicgfSxcbiAgICAgIHsgeTogciAqIDAuNjgsIGg6IHIgKiAwLjI1LCBjOiAnIzdhMzUxOScgfVxuICAgIF07XG4gICAgZm9yIChjb25zdCBiIG9mIGJhbmRzKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYi5jO1xuICAgICAgY3R4LmZpbGxSZWN0KC1yIC0gMiwgYi55LCByICogMiArIDQsIGIuaCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIEdyZWF0IEFtYmVyIFN0b3JtIG92YWxcbiAgICBjdHguZmlsbFN0eWxlID0gZy5oZWF0ID4gMC40ID8gJyNmZmYyY2MnIDogJyNkOTViMjYnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZShyICogMC4yNSwgciAqIDAuMTQsIHIgKiAwLjI2LCByICogMC4xNCwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIERheS9uaWdodCB0ZXJtaW5hdG9yIHNoYWRvdyByZWxhdGl2ZSB0byBob3N0IHN0YXJcbiAgICBjb25zdCBsaWdodFggPSBwb3Muc3ggKyBNYXRoLmNvcyhhbmdsZVRvU3RhcikgKiByICogMC40ODtcbiAgICBjb25zdCBsaWdodFkgPSBwb3Muc3kgKyBNYXRoLnNpbihhbmdsZVRvU3RhcikgKiByICogMC40ODtcbiAgICBjb25zdCBzaGFkZSA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChsaWdodFgsIGxpZ2h0WSwgciAqIDAuMiwgcG9zLnN4LCBwb3Muc3ksIHIgKiAxLjA1KTtcbiAgICBzaGFkZS5hZGRDb2xvclN0b3AoMCwgZy5oZWF0ID4gMC4zID8gJ3JnYmEoMjU1LCAyMzgsIDE4MCwgMC40NSknIDogJ3JnYmEoMjU1LCAyNDgsIDIyNCwgMC4yMiknKTtcbiAgICBzaGFkZS5hZGRDb2xvclN0b3AoMC42NSwgJ3JnYmEoMCwgMCwgMCwgMCknKTtcbiAgICBzaGFkZS5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTIsIDgsIDIwLCAwLjY1KScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBzaGFkZTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhwb3Muc3gsIHBvcy5zeSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBDcmlzcCByaW0gb3V0bGluZVxuICAgIGN0eC5zdHJva2VTdHlsZSA9IGcuaGVhdCA+IDAuMyA/ICcjZmZkMjgwJyA6ICcjZmZkZjllJztcbiAgICBjdHgubGluZVdpZHRoID0gMS40O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHBvcy5zeCwgcG9zLnN5LCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gUGxhbmV0IGNhbGxvdXQgYmFkZ2VcbiAgICBjdHguZm9udCA9ICc3MDAgMTFweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY29uc3QgdGFnID0gZy5pc0hvdEp1cGl0ZXIgPyAnSFlQRVJJT04tSiAoSE9UIEpVUElURVIpJyA6ICdIWVBFUklPTi1KJztcbiAgICBjdHguZmlsbFN0eWxlID0gZy5pc0hvdEp1cGl0ZXIgPyAnI2ZmYmE2YicgOiAnI2ZmZTRhOCc7XG4gICAgY3R4LmZpbGxUZXh0KHRhZywgcG9zLnN4LCBwb3Muc3kgLSByIC0gOCk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VmZ4KGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBzaW06IE9yYml0YWxTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBzdyBvZiBzaW0uc2hvY2t3YXZlcykge1xuICAgICAgY29uc3QgdCA9IHN3LmFnZSAvIHN3Lm1heEFnZTtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMud29ybGRUb1NjcmVlbihzdy54LCBzdy55KTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHBvcy5zeCwgcG9zLnN5LCA2ICsgdCAqIHN3Lm1heFJhZGl1c1B4LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBzdy5jb2xvcjtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9ICgxIC0gdCkgKiAwLjg1O1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNiAqICgxIC0gdCkgKyAwLjU7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3Qgc3Agb2Ygc2ltLnNwYXJrcykge1xuICAgICAgY29uc3QgdCA9IHNwLmFnZSAvIHNwLm1heEFnZTtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMud29ybGRUb1NjcmVlbihzcC54LCBzcC55KTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxIC0gdDtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBzcC5jb2xvcjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocG9zLnN4LCBwb3Muc3ksIHNwLnNpemUgKiAoMSAtIHQgKiAwLjUpLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IENvbmNlcHRJZCwgQ29uY2VwdFBvcHVwRGF0YSwgVHV0b3JpYWxTdGVwIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAgdGl0bGU6ICdXZWxjb21lLCBQbGFuZXRhcnkgTW9kZWxlciEnLFxuICAgIGJvZHk6ICdJbiBvdXIgU29sYXIgU3lzdGVtLCBnaWFudCBwbGFuZXRzIGxpa2UgSnVwaXRlciBsaXZlIGZhciBvdXQgcGFzdCB0aGUgZ2xvd2luZyBjeWFuIEZyb3N0IExpbmUgKDIuNyBBVSksIHdoZXJlIGljZSBoZWxwcyBnaWFudCBjb3JlcyBncm93LiBZZXQgdGVsZXNjb3BlcyBmb3VuZCBodW5kcmVkcyBvZiBcIkhvdCBKdXBpdGVyc1wiIHJvYXN0aW5nIGNsb3NlciB0aGFuIE1lcmN1cnkhJyxcbiAgICBoaWdobGlnaHRUYXJnZXQ6ICdjYW52YXMnLFxuICAgIHRpcDogJ1dhdGNoIEh5cGVyaW9uLUogKHRoZSBiYW5kZWQgYW1iZXIgZ2FzIGdpYW50KSBzcGlyYWwgaW53YXJkIGZyb20gNC42IEFVLidcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnMS4gR2FzLURpc2sgVmlzY29zaXR5IChUeXBlLUlJIERyaWZ0KScsXG4gICAgYm9keTogJ1lvdW5nIHN0YXJzIGFyZSBzdXJyb3VuZGVkIGJ5IGEgc3dpcmxpbmcgYW1iZXIgZGlzayBvZiBnYXMgYW5kIGR1c3QuIFR1cm4gdXAgR2FzLURpc2sgVmlzY29zaXR5IHRvIG1ha2UgdGhlIHRoaWNrIGdhcyBkcmFnIHRoZSBnaWFudCBzbW9vdGhseSBpbndhcmQgdW50aWwgaXQgaGFsdHMgZ2VudGx5IGF0IHRoZSBJbm5lciBEaXNrIEVkZ2UuJyxcbiAgICBoaWdobGlnaHRUYXJnZXQ6ICd2aXNjb3NpdHktY29udHJvbCcsXG4gICAgdGlwOiAnSGlnaCB2aXNjb3NpdHkgZGFtcHMgd2lsZCBvcmJpdHMgYW5kIGtlZXBzIHRoZSBnaWFudCBvbiBhIGNhbG0sIGNpcmN1bGFyIHNwaXJhbC4nXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJzIuIEJpbmFyeSBDb21wYW5pb24gVGlsdCAoS296YWktTGlkb3YpJyxcbiAgICBib2R5OiAnVHVybiBvbiB0aGUgZGlzdGFudCBCaW5hcnkgQ29tcGFuaW9uIHN0YXIgYW5kIHRpbHQgaXRzIG9yYml0IHBhc3QgMzkuMlx1MDBCMC4gSXRzIGFuZ2xlZCBncmF2aXR5IHN0cmV0Y2hlcyB0aGUgZ2lhbnRcXCdzIHBhdGggaW50byBhIG5lZWRsZS1saWtlIHBsdW5nZVx1MjAxNHR1cm5pbmcgaXQgaW50byBhIGNvc21pYyBib3dsaW5nIGJhbGwgdGhhdCBzY2F0dGVycyByb2NreSB3b3JsZHMhJyxcbiAgICBoaWdobGlnaHRUYXJnZXQ6ICdiaW5hcnktY29udHJvbCcsXG4gICAgdGlwOiAnV2F0Y2ggdGhlIHB1cnBsZSBjb21wYW5pb24gcmluZyB0aWx0IGFzIHlvdSBkcmFnIHRoZSBhbmdsZSBzbGlkZXIuJ1xuICB9LFxuICB7XG4gICAgdGl0bGU6ICczLiBDb21wYXJlIFNjZW5hcmlvcyAmIFRlbGVzY29wZSBMb2cnLFxuICAgIGJvZHk6ICdUcnkgdGhlIFwiR2VudGxlIEhhbHRcIiBhbmQgXCJCb3dsaW5nIEJhbGxcIiBwcmVzZXRzLCBhZGp1c3Qgc3BlZWQgKDF4XHUyMDEzNHgpLCBhbmQgd2F0Y2ggdGhlIEV4b3BsYW5ldCBUZWxlc2NvcGUgTG9nIGNsYXNzaWZ5IHRoZSBzb2xhciBzeXN0ZW0geW91IGJ1aWxkIGluIHJlYWwgdGltZS4nLFxuICAgIGhpZ2hsaWdodFRhcmdldDogJ3ByZXNldHMtY29udHJvbCcsXG4gICAgdGlwOiAnWW91IGNhbiByZXBsYXkgdGhpcyBndWlkZSBvciBjaGVjayBwbGFpbi1FbmdsaXNoIHRlcm1zIGFueXRpbWUgd2l0aCB0aGUgPyBidXR0b24uJ1xuICB9XG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVF9QT1BVUFM6IFJlY29yZDxDb25jZXB0SWQsIENvbmNlcHRQb3B1cERhdGE+ID0ge1xuICB0eXBlMl9taWdyYXRpb246IHtcbiAgICBpZDogJ3R5cGUyX21pZ3JhdGlvbicsXG4gICAgYmFkZ2U6ICdDT05DRVBUIFVOTE9DS0VEIFx1MDBCNyAxLzUnLFxuICAgIHRpdGxlOiAnVHlwZS1JSSBEaXNrIE1pZ3JhdGlvbicsXG4gICAgc3VtbWFyeTpcbiAgICAgICdIeXBlcmlvbi1KIGlzIHNvIG1hc3NpdmUgdGhhdCBpdHMgZ3Jhdml0eSBjbGVhcnMgYSBkYXJrIGNpcmN1bGFyIGxhbmVcdTIwMTRhIGdhcFx1MjAxNGluc2lkZSB0aGUgc3dpcmxpbmcgYW1iZXIgZ2FzIGRpc2suIEFzIHRoZSBzdXJyb3VuZGluZyBnYXMgc2xvd2x5IGZsb3dzIHRvd2FyZCB0aGUgc3RhciwgaXQgY2FycmllcyB0aGUgZ2lhbnQgcGxhbmV0IGlud2FyZCBhbG9uZyB3aXRoIGl0LicsXG4gICAgcGxhaW5UZXJtOiAnVmlzY29zaXR5JyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnSG93IFwidGhpY2tcIiBvciBzeXJ1cHkgdGhlIGdhcyBkaXNrIGlzLiBIaWdoZXIgdmlzY29zaXR5IHB1c2hlcyBnYXNcdTIwMTRhbmQgdGhlIGdpYW50IHBsYW5ldCB0cmFwcGVkIGluIGl0cyBnYXBcdTIwMTRpbndhcmQgbXVjaCBmYXN0ZXIuJyxcbiAgICByZWFsV29ybGRGYWN0OlxuICAgICAgJ0FzdHJvbm9tZXJzIHVzaW5nIHRoZSBBTE1BIHJhZGlvIHRlbGVzY29wZSBpbiBDaGlsZSBoYXZlIGRpcmVjdGx5IHBob3RvZ3JhcGhlZCBkYXJrIHBsYW5ldC1jYXJ2ZWQgZ2FwcyBpbnNpZGUgcmVhbCBiYWJ5IHN0YXIgZGlza3MgbGlrZSBITCBUYXVyaS4nXG4gIH0sXG4gIGZyb3N0X2xpbmU6IHtcbiAgICBpZDogJ2Zyb3N0X2xpbmUnLFxuICAgIGJhZGdlOiAnQ09OQ0VQVCBVTkxPQ0tFRCBcdTAwQjcgMi81JyxcbiAgICB0aXRsZTogJ0Nyb3NzaW5nIHRoZSBGcm9zdCBMaW5lJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ1lvdXIgZ2lhbnQgcGxhbmV0IGp1c3QgY3Jvc3NlZCB0aGUgMi43IEFVIEZyb3N0IExpbmUhIEJleW9uZCB0aGlzIGljeSBib3VuZGFyeSwgd2F0ZXIgZnJlZXplcyBzb2xpZCBzbyBnaWFudCBjb3JlcyBjYW4gcmFwaWRseSBnYXRoZXIgbWFzc2l2ZSBnYXMgZW52ZWxvcGVzLiBJbnNpZGUgaXQsIHBsYW5ldHMgbXVzdCBzdXJ2aXZlIHNjb3JjaGluZyBzdGFybGlnaHQuJyxcbiAgICBwbGFpblRlcm06ICdGcm9zdCBMaW5lIChTbm93IExpbmUpJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnVGhlIGRpc3RhbmNlIGZyb20gYSBzdGFyIHdoZXJlIHNwYWNlIGdldHMgY29sZCBlbm91Z2ggZm9yIHdhdGVyIHZhcG9yIHRvIGZyZWV6ZSBpbnRvIHNvbGlkIGljZSBncmFpbnMuJyxcbiAgICByZWFsV29ybGRGYWN0OlxuICAgICAgJ0luIG91ciBvd24gU29sYXIgU3lzdGVtLCB0aGUgRnJvc3QgTGluZSBzaXRzIGluc2lkZSB0aGUgQXN0ZXJvaWQgQmVsdCBiZXR3ZWVuIE1hcnMgYW5kIEp1cGl0ZXJcdTIwMTRzZXBhcmF0aW5nIHJvY2t5IGlubmVyIHdvcmxkcyBmcm9tIG91dGVyIGdhcyBnaWFudHMuJ1xuICB9LFxuICBrb3phaV9saWRvdjoge1xuICAgIGlkOiAna296YWlfbGlkb3YnLFxuICAgIGJhZGdlOiAnQ09OQ0VQVCBVTkxPQ0tFRCBcdTAwQjcgMy81JyxcbiAgICB0aXRsZTogJ0tvemFpLUxpZG92IEVjY2VudHJpY2l0eSBQdW1waW5nJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ1dpdGggdGhlIGJpbmFyeSBjb21wYW5pb24gdGlsdGVkIHBhc3QgdGhlIGNyaXRpY2FsIDM5LjJcdTAwQjAgYW5nbGUsIGl0cyB0dWctb2Ytd2FyIGdyYXZpdHkgcmh5dGhtaWNhbGx5IHN0cmV0Y2hlcyBIeXBlcmlvbi1KXFwncyBvcmJpdCBpbnRvIGEgc3RlZXAsIGVsb25nYXRlZCBlbGxpcHNlIHRoYXQgZGl2ZXMgZGVlcCBpbnRvIHRoZSBpbm5lciBzeXN0ZW0uJyxcbiAgICBwbGFpblRlcm06ICdFY2NlbnRyaWNpdHkgKGUpJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnSG93IHN0cmV0Y2hlZC1vdXQgYW4gb3JiaXQgaXMuIGUgPSAwLjAwIGlzIGEgcGVyZmVjdCBjaXJjbGU7IGUgPSAwLjgwIGlzIGEgbG9uZywgbmFycm93IG92YWwgdGhhdCBzd29vcHMgZGFuZ2Vyb3VzbHkgY2xvc2UgdG8gdGhlIHN0YXIuJyxcbiAgICByZWFsV29ybGRGYWN0OlxuICAgICAgJ01hbnkgcmVhbCBIb3QgSnVwaXRlcnMgb3JiaXQgYmFja3dhcmRzIG9yIHNpZGV3YXlzIHJlbGF0aXZlIHRvIHRoZWlyIGhvc3Qgc3RhclxcJ3Mgc3Bpblx1MjAxNGEgc21va2luZy1ndW4gY2x1ZSB0aGF0IEtvemFpLUxpZG92IHRpbHRpbmcgc2hvb2sgdXAgdGhlaXIgc3lzdGVtISdcbiAgfSxcbiAgc2NhdHRlcmluZzoge1xuICAgIGlkOiAnc2NhdHRlcmluZycsXG4gICAgYmFkZ2U6ICdDT05DRVBUIFVOTE9DS0VEIFx1MDBCNyA0LzUnLFxuICAgIHRpdGxlOiAnSG90LUp1cGl0ZXIgQm93bGluZyBCYWxsIFNjYXR0ZXJpbmchJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0EgcGx1bmdpbmcgZ2FzIGdpYW50IHBhY2tzIGh1bmRyZWRzIG9mIHRpbWVzIG1vcmUgbWFzcyB0aGFuIGEgcm9ja3kgcGxhbmV0LiBXaGVuIGl0IHN3b29wcyBwYXN0IGFuIGlubmVyIHdvcmxkLCBpdHMgZ3Jhdml0YXRpb25hbCBzbGluZ3Nob3QgZmxpbmdzIHRoZSBzbWFsbGVyIHBsYW5ldCBvbnRvIGEgd2lsZCBvcmJpdFx1MjAxNG9yIGVqZWN0cyBpdCBpbnRvIGRlZXAgc3BhY2UhJyxcbiAgICBwbGFpblRlcm06ICdHcmF2aXRhdGlvbmFsIFNsaW5nc2hvdCcsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0EgY2xvc2UgcGFzcyB3aGVyZSBhIG1hc3NpdmUgcGxhbmV0IHRyYW5zZmVycyBodWdlIG9yYml0YWwgZW5lcmd5IHRvIGEgc21hbGxlciB3b3JsZCwgZmxpbmdpbmcgaXQgYXdheSBsaWtlIGEgY3VlIGJhbGwgaGl0dGluZyBhIG1hcmJsZS4nLFxuICAgIHJlYWxXb3JsZEZhY3Q6XG4gICAgICAnU3BhY2UgdGVsZXNjb3BlcyBsaWtlIEtlcGxlciBhbmQgVEVTUyBmb3VuZCB0aGF0IG1vc3QgSG90IEp1cGl0ZXJzIGFyZSBsb25lbHlcdTIwMTRjb25maXJtaW5nIHRoYXQgdmlvbGVudCBtaWdyYXRpb25zIG9mdGVuIGNsZWFyIG91dCBpbm5lciBFYXJ0aC1saWtlIG5laWdoYm9ycy4nXG4gIH0sXG4gIGlubmVyX2VkZ2VfaGFsdDoge1xuICAgIGlkOiAnaW5uZXJfZWRnZV9oYWx0JyxcbiAgICBiYWRnZTogJ0NPTkNFUFQgVU5MT0NLRUQgXHUwMEI3IDUvNScsXG4gICAgdGl0bGU6ICdIb3QgSnVwaXRlciBGb3JtZWQgYXQgSW5uZXIgRGlzayBFZGdlIScsXG4gICAgc3VtbWFyeTpcbiAgICAgICdIeXBlcmlvbi1KIGhhcyByZWFjaGVkIHRoZSBpbm5lciBtYWduZXRpYyBjYXZpdHkgKH4wLjA2IEFVKVx1MjAxNGNsb3NlciB0byBpdHMgc3RhciB0aGFuIE1lcmN1cnkgaXMgdG8gb3VyIFN1biEgV2l0aCBubyBtb3JlIGdhcyBpbnNpZGUgdGhpcyBjYXZpdHkgdG8gZHJhZyBpdCBmdXJ0aGVyLCB0aGUgcm9hc3RpbmcgZ2lhbnQgaGFsdHMgaW4gYSBibGF6aW5nIDUtZGF5IG9yYml0LicsXG4gICAgcGxhaW5UZXJtOiAnSG90IEp1cGl0ZXInLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdBIGdhcyBnaWFudCBwbGFuZXQgb3JiaXRpbmcgZXh0cmVtZWx5IGNsb3NlIHRvIGl0cyBzdGFyICh1bmRlciAwLjEgQVUpLCB3aXRoIGdsb3dpbmcgY2xvdWRzIGhlYXRlZCBhYm92ZSAxLDAwMCBcdTAwQjBDLicsXG4gICAgcmVhbFdvcmxkRmFjdDpcbiAgICAgICc1MSBQZWdhc2kgYiwgdGhlIHZlcnkgZmlyc3QgZXhvcGxhbmV0IGZvdW5kIGFyb3VuZCBhIFN1bi1saWtlIHN0YXIgaW4gMTk5NSwgd2FzIGEgSG90IEp1cGl0ZXIgb3JiaXRpbmcgaW4ganVzdCA0LjIgRWFydGggZGF5c1x1MjAxNGVhcm5pbmcgdGhlIDIwMTkgTm9iZWwgUHJpemUgaW4gUGh5c2ljcy4nXG4gIH1cbn07XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWV9JVEVNUzogQXJyYXk8eyB0ZXJtOiBzdHJpbmc7IGRlZjogc3RyaW5nIH0+ID0gW1xuICB7XG4gICAgdGVybTogJ0FVIChBc3Ryb25vbWljYWwgVW5pdCknLFxuICAgIGRlZjogJ1RoZSBhdmVyYWdlIGRpc3RhbmNlIGZyb20gRWFydGggdG8gdGhlIFN1biAofjE1MCBtaWxsaW9uIGttKS4gTWVyY3VyeSBpcyBhdCAwLjM5IEFVOyBKdXBpdGVyIGlzIGF0IDUuMiBBVS4nXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnU2VtaS1NYWpvciBBeGlzIChhKScsXG4gICAgZGVmOiAnVGhlIGF2ZXJhZ2Ugb3JiaXRhbCBkaXN0YW5jZSBmcm9tIGEgcGxhbmV0IHRvIGl0cyBzdGFyLCBtZWFzdXJlZCBpbiBBVS4nXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnRWNjZW50cmljaXR5IChlKScsXG4gICAgZGVmOiAnSG93IG92YWwtc2hhcGVkIGFuIG9yYml0IGlzOiAwLjAwIGlzIGEgY2lyY2xlLCB3aGlsZSAwLjg1IGlzIGEgc3RyZXRjaGVkLCBwbHVuZ2luZyBvdmFsLidcbiAgfSxcbiAge1xuICAgIHRlcm06ICdGcm9zdCBMaW5lICgyLjcgQVUpJyxcbiAgICBkZWY6ICdUaGUgaWN5IGJvcmRlciB3aGVyZSB3YXRlciBmcmVlemVzIHNvbGlkLCBnaXZpbmcgZ2lhbnQgcGxhbmV0cyBlbm91Z2ggbWF0ZXJpYWwgdG8gZm9ybS4nXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnR2FzLURpc2sgVmlzY29zaXR5JyxcbiAgICBkZWY6ICdIb3cgdGhpY2sgYW5kIHN0aWNreSB0aGUgc3dpcmxpbmcgcHJvdG9wbGFuZXRhcnkgZ2FzIGRpc2sgaXM7IGRyaXZlcyBUeXBlLUlJIGlud2FyZCBtaWdyYXRpb24uJ1xuICB9LFxuICB7XG4gICAgdGVybTogJ0tvemFpLUxpZG92IEVmZmVjdCcsXG4gICAgZGVmOiAnV2hlbiBhIGNvbXBhbmlvbiBzdGFyIHRpbHRlZCBhYm92ZSAzOS4yXHUwMEIwIHN0cmV0Y2hlcyBhIHBsYW5ldFxcJ3Mgb3JiaXQgaW50byBkcmFtYXRpYyBpbm5lci1zeXN0ZW0gcGx1bmdlcy4nXG4gIH1cbl07XG4iLCAiaW1wb3J0IHsgQ09OQ0VQVF9QT1BVUFMsIEdMT1NTQVJZX0lURU1TLCBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4uL3NpbS9jb25jZXB0cyc7XG5pbXBvcnQgdHlwZSB7IENvbmNlcHRJZCwgUHJlc2V0SWQsIFNpbVNuYXBzaG90IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZENhbGxiYWNrcyB7XG4gIG9uU3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uUHJlc2V0OiAocHJlc2V0OiBQcmVzZXRJZCkgPT4gdm9pZDtcbiAgb25WaXNjb3NpdHk6ICh2YWw6IG51bWJlcikgPT4gdm9pZDtcbiAgb25CaW5hcnlUb2dnbGU6IChlbmFibGVkOiBib29sZWFuKSA9PiB2b2lkO1xuICBvbkJpbmFyeVRpbHQ6IChkZWc6IG51bWJlcikgPT4gdm9pZDtcbiAgb25QbGF5UGF1c2U6ICgpID0+IHZvaWQ7XG4gIG9uU3BlZWQ6IChzcGVlZDogMSB8IDIgfCA0KSA9PiB2b2lkO1xuICBvblJlc2V0OiAoKSA9PiB2b2lkO1xuICBvbk11dGVUb2dnbGU6ICgpID0+IGJvb2xlYW47XG4gIG9uVHV0b3JpYWxEb25lOiAoKSA9PiB2b2lkO1xuICBvbkNvbmNlcHRDbG9zZWQ6ICgpID0+IHZvaWQ7XG4gIG9uQ2xpY2tTZng6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBjYjogSHVkQ2FsbGJhY2tzO1xuXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgaHVkUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcm9vdCcpITtcbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGNsYXNzQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xhc3NpZmljYXRpb24tYmFkZ2UnKSE7XG4gIHByaXZhdGUgY2xhc3NMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbGFzc2lmaWNhdGlvbi1sYWJlbCcpITtcbiAgcHJpdmF0ZSBzaW1UaW1lVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NpbS10aW1lLXZhbCcpITtcbiAgcHJpdmF0ZSBkaXNjb3ZlcnlDb3VudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXNjb3ZlcnktY291bnQnKSE7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkdsb3NzYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgY2hrQXV0b0V4cGxhaW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2hrLWF1dG8tZXhwbGFpbicpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgc2xpZGVyVmlzY29zaXR5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci12aXNjb3NpdHknKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHZhbFZpc2Nvc2l0eSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtdmlzY29zaXR5JykhO1xuICBwcml2YXRlIGJ0bkJpbmFyeVRvZ2dsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYmluYXJ5LXRvZ2dsZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJpbmFyeVRpbHRXcmFwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JpbmFyeS10aWx0LXdyYXAnKSE7XG4gIHByaXZhdGUgc2xpZGVyVGlsdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItdGlsdCcpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsVGlsdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtdGlsdCcpITtcblxuICBwcml2YXRlIGJ0blBsYXlQYXVzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGxheS1wYXVzZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlc2V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXNldCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHByZXNldEJ1dHRvbnMgPSBBcnJheS5mcm9tKGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuYnRuLXByZXNldCcpKTtcbiAgcHJpdmF0ZSBzcGVlZEJ1dHRvbnMgPSBBcnJheS5mcm9tKGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuYnRuLXNwZWVkJykpO1xuXG4gIHByaXZhdGUgZ2lhbnRab25lVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dpYW50LXpvbmUtdGFnJykhO1xuICBwcml2YXRlIHRlbGVBID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlbGUtYScpITtcbiAgcHJpdmF0ZSB0ZWxlRSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZWxlLWUnKSE7XG4gIHByaXZhdGUgdGVsZVBlcmlvZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZWxlLXBlcmlvZCcpITtcbiAgcHJpdmF0ZSB0ZWxlUGVyaSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZWxlLXBlcmknKSE7XG4gIHByaXZhdGUgcm9ja3lMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JvY2t5LWxpc3QnKSE7XG4gIHByaXZhdGUgdGVsZXNjb3BlTG9nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlbGVzY29wZS1sb2cnKSE7XG5cbiAgLy8gTW9iaWxlIHBvcnRyYWl0IHRhYnNcbiAgcHJpdmF0ZSB0YWJDb250cm9scyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YWItY29udHJvbHMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0YWJUZWxlbWV0cnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFiLXRlbGVtZXRyeScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHBhbmVsQ29udHJvbHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFuZWwtY29udHJvbHMnKSE7XG4gIHByaXZhdGUgcGFuZWxUZWxlbWV0cnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFuZWwtdGVsZW1ldHJ5JykhO1xuXG4gIC8vIFR1dG9yaWFsIHdpemFyZFxuICBwcml2YXRlIHR1dG9yaWFsTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtbW9kYWwnKSE7XG4gIHByaXZhdGUgdHV0U3RlcEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1zdGVwLWJhZGdlJykhO1xuICBwcml2YXRlIHR1dFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC10aXRsZScpITtcbiAgcHJpdmF0ZSB0dXRCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1ib2R5JykhO1xuICBwcml2YXRlIHR1dFRpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtdGlwJykhO1xuICBwcml2YXRlIGJ0blR1dFByZXYgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dC1wcmV2JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVHV0TmV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5UdXRTa2lwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtc2tpcCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIC8vIENvbmNlcHQgcG9wdXBcbiAgcHJpdmF0ZSBjb25jZXB0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1tb2RhbCcpITtcbiAgcHJpdmF0ZSBjb25jZXB0QmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1iYWRnZScpITtcbiAgcHJpdmF0ZSBjb25jZXB0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXRsZScpITtcbiAgcHJpdmF0ZSBjb25jZXB0U3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXN1bW1hcnknKSE7XG4gIHByaXZhdGUgY29uY2VwdFRlcm0gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10ZXJtJykhO1xuICBwcml2YXRlIGNvbmNlcHREZWYgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1kZWYnKSE7XG4gIHByaXZhdGUgY29uY2VwdEZhY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1mYWN0JykhO1xuICBwcml2YXRlIGJ0bkNvbmNlcHRDbG9zZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29uY2VwdC1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIC8vIEdsb3NzYXJ5IG1vZGFsXG4gIHByaXZhdGUgZ2xvc3NhcnlNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1tb2RhbCcpITtcbiAgcHJpdmF0ZSBnbG9zc2FyeUxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktbGlzdCcpITtcbiAgcHJpdmF0ZSBidG5HbG9zc2FyeUNsb3NlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeS1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkdsb3NzYXJ5RG9uZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnktZG9uZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlcGxheVR1dG9yaWFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXBsYXktdHV0b3JpYWwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwdWJsaWMgdHV0b3JpYWxBY3RpdmUgPSBmYWxzZTtcbiAgcHVibGljIGFjdGl2ZUNvbmNlcHRJZDogQ29uY2VwdElkIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwID0gMDtcbiAgcHJpdmF0ZSBsYXN0TG9nSGVhZElkID0gLTE7XG5cbiAgY29uc3RydWN0b3IoY2I6IEh1ZENhbGxiYWNrcykge1xuICAgIHRoaXMuY2IgPSBjYjtcbiAgICB0aGlzLnBvcHVsYXRlR2xvc3NhcnkoKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnNldE1vYmlsZVRhYignY29udHJvbHMnKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9wdWxhdGVHbG9zc2FyeSgpOiB2b2lkIHtcbiAgICB0aGlzLmdsb3NzYXJ5TGlzdC5pbm5lckhUTUwgPSBHTE9TU0FSWV9JVEVNUy5tYXAoXG4gICAgICAoaXRlbSkgPT4gYDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1lbnRyeVwiPjxzdHJvbmc+JHtpdGVtLnRlcm19PC9zdHJvbmc+PHNwYW4+JHtpdGVtLmRlZn08L3NwYW4+PC9kaXY+YFxuICAgICkuam9pbignJyk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25TdGFydCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5wcmVzZXRCdXR0b25zLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmNiLm9uQ2xpY2tTZngoKTtcbiAgICAgICAgY29uc3QgcHJlc2V0ID0gYnRuLmRhdGFzZXQucHJlc2V0IGFzIFByZXNldElkO1xuICAgICAgICB0aGlzLmNiLm9uUHJlc2V0KHByZXNldCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2xpZGVyVmlzY29zaXR5LmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgY29uc3QgdmFsID0gTnVtYmVyKHRoaXMuc2xpZGVyVmlzY29zaXR5LnZhbHVlKTtcbiAgICAgIHRoaXMudmFsVmlzY29zaXR5LnRleHRDb250ZW50ID0gYCR7dmFsfSVgO1xuICAgICAgdGhpcy5jYi5vblZpc2Nvc2l0eSh2YWwpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5CaW5hcnlUb2dnbGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uQ2xpY2tTZngoKTtcbiAgICAgIGNvbnN0IG5leHQgPSB0aGlzLmJ0bkJpbmFyeVRvZ2dsZS5nZXRBdHRyaWJ1dGUoJ2FyaWEtcHJlc3NlZCcpICE9PSAndHJ1ZSc7XG4gICAgICB0aGlzLmNiLm9uQmluYXJ5VG9nZ2xlKG5leHQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zbGlkZXJUaWx0LmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgY29uc3QgZGVnID0gTnVtYmVyKHRoaXMuc2xpZGVyVGlsdC52YWx1ZSk7XG4gICAgICB0aGlzLnZhbFRpbHQudGV4dENvbnRlbnQgPSBgJHtkZWd9XHUwMEIwYDtcbiAgICAgIHRoaXMuY2Iub25CaW5hcnlUaWx0KGRlZyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blBsYXlQYXVzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25DbGlja1NmeCgpO1xuICAgICAgdGhpcy5jYi5vblBsYXlQYXVzZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zcGVlZEJ1dHRvbnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuY2Iub25DbGlja1NmeCgpO1xuICAgICAgICBjb25zdCBzcGQgPSBOdW1iZXIoYnRuLmRhdGFzZXQuc3BlZWQpIGFzIDEgfCAyIHwgNDtcbiAgICAgICAgdGhpcy5jYi5vblNwZWVkKHNwZCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVzZXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uQ2xpY2tTZngoKTtcbiAgICAgIHRoaXMuY2Iub25SZXNldCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmNiLm9uTXV0ZVRvZ2dsZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKG11dGVkKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uQ2xpY2tTZngoKTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGNsb3NlR2xvc3NhcnkgPSAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uQ2xpY2tTZngoKTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9O1xuICAgIHRoaXMuYnRuR2xvc3NhcnlDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIGNsb3NlR2xvc3NhcnkpO1xuICAgIHRoaXMuYnRuR2xvc3NhcnlEb25lLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgY2xvc2VHbG9zc2FyeSk7XG4gICAgdGhpcy5idG5SZXBsYXlUdXRvcmlhbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25DbGlja1NmeCgpO1xuICAgICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5vcGVuVHV0b3JpYWwoKTtcbiAgICB9KTtcblxuICAgIC8vIFR1dG9yaWFsIG5hdmlnYXRpb25cbiAgICB0aGlzLmJ0blR1dFByZXYuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uQ2xpY2tTZngoKTtcbiAgICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA+IDApIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbFN0ZXAtLTtcbiAgICAgICAgdGhpcy5yZW5kZXJUdXRvcmlhbFN0ZXAoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVHV0TmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25DbGlja1NmeCgpO1xuICAgICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwIDwgVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSkge1xuICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcCsrO1xuICAgICAgICB0aGlzLnJlbmRlclR1dG9yaWFsU3RlcCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5jbG9zZVR1dG9yaWFsKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blR1dFNraXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uQ2xpY2tTZngoKTtcbiAgICAgIHRoaXMuY2xvc2VUdXRvcmlhbCgpO1xuICAgIH0pO1xuXG4gICAgLy8gQ29uY2VwdCBwb3B1cCBjbG9zZVxuICAgIHRoaXMuYnRuQ29uY2VwdENsb3NlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vbkNsaWNrU2Z4KCk7XG4gICAgICB0aGlzLmNsb3NlQ29uY2VwdFBvcHVwKCk7XG4gICAgfSk7XG5cbiAgICAvLyBNb2JpbGUgcG9ydHJhaXQgdGFic1xuICAgIHRoaXMudGFiQ29udHJvbHMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uQ2xpY2tTZngoKTtcbiAgICAgIHRoaXMuc2V0TW9iaWxlVGFiKCdjb250cm9scycpO1xuICAgIH0pO1xuICAgIHRoaXMudGFiVGVsZW1ldHJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vbkNsaWNrU2Z4KCk7XG4gICAgICB0aGlzLnNldE1vYmlsZVRhYigndGVsZW1ldHJ5Jyk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNldE1vYmlsZVRhYih0YWI6ICdjb250cm9scycgfCAndGVsZW1ldHJ5Jyk6IHZvaWQge1xuICAgIGNvbnN0IGlzQ29udHJvbHMgPSB0YWIgPT09ICdjb250cm9scyc7XG4gICAgdGhpcy50YWJDb250cm9scy5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBpc0NvbnRyb2xzKTtcbiAgICB0aGlzLnRhYlRlbGVtZXRyeS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCAhaXNDb250cm9scyk7XG4gICAgdGhpcy5wYW5lbENvbnRyb2xzLmNsYXNzTGlzdC50b2dnbGUoJ21vYmlsZS1oaWRkZW4nLCAhaXNDb250cm9scyk7XG4gICAgdGhpcy5wYW5lbFRlbGVtZXRyeS5jbGFzc0xpc3QudG9nZ2xlKCdtb2JpbGUtaGlkZGVuJywgaXNDb250cm9scyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0dhbWVwbGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkUm9vdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBpc0F1dG9FeHBsYWluRW5hYmxlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5jaGtBdXRvRXhwbGFpbi5jaGVja2VkO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZU11dGVCdXR0b24obXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gICAgdGhpcy5idG5NdXRlLnRpdGxlID0gbXV0ZWQgPyAnVW5tdXRlIEF1ZGlvJyA6ICdNdXRlIEF1ZGlvJztcbiAgfVxuXG4gIHB1YmxpYyBvcGVuVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbEFjdGl2ZSA9IHRydWU7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAwO1xuICAgIHRoaXMudHV0b3JpYWxNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnJlbmRlclR1dG9yaWFsU3RlcCgpO1xuICB9XG5cbiAgcHVibGljIGNsb3NlVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuY2xlYXJIaWdobGlnaHRzKCk7XG4gICAgdGhpcy50dXRvcmlhbE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuY2Iub25UdXRvcmlhbERvbmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJIaWdobGlnaHRzKCk6IHZvaWQge1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoJy5oaWdobGlnaHQtcHVsc2UnKS5mb3JFYWNoKChlbCkgPT4gZWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlnaGxpZ2h0LXB1bHNlJykpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUdXRvcmlhbFN0ZXAoKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhckhpZ2hsaWdodHMoKTtcbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbdGhpcy50dXRvcmlhbFN0ZXBdO1xuICAgIHRoaXMudHV0U3RlcEJhZGdlLnRleHRDb250ZW50ID0gYFNURVAgJHt0aGlzLnR1dG9yaWFsU3RlcCArIDF9IE9GICR7VFVUT1JJQUxfU1RFUFMubGVuZ3RofSBcdTAwQjcgUVVJQ0sgVE9VUmA7XG4gICAgdGhpcy50dXRUaXRsZS50ZXh0Q29udGVudCA9IHN0ZXAudGl0bGU7XG4gICAgdGhpcy50dXRCb2R5LnRleHRDb250ZW50ID0gc3RlcC5ib2R5O1xuICAgIHRoaXMudHV0VGlwLnRleHRDb250ZW50ID0gYFRpcDogJHtzdGVwLnRpcH1gO1xuICAgIHRoaXMuYnRuVHV0UHJldi5zdHlsZS52aXNpYmlsaXR5ID0gdGhpcy50dXRvcmlhbFN0ZXAgPT09IDAgPyAnaGlkZGVuJyA6ICd2aXNpYmxlJztcbiAgICB0aGlzLmJ0blR1dE5leHQudGV4dENvbnRlbnQgPSB0aGlzLnR1dG9yaWFsU3RlcCA9PT0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSA/ICdTdGFydCBNb2RlbGluZyEnIDogJ05leHQnO1xuXG4gICAgaWYgKHN0ZXAuaGlnaGxpZ2h0VGFyZ2V0ICYmIHN0ZXAuaGlnaGxpZ2h0VGFyZ2V0ICE9PSAnY2FudmFzJykge1xuICAgICAgY29uc3QgdGFyZ2V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoc3RlcC5oaWdobGlnaHRUYXJnZXQpO1xuICAgICAgdGFyZ2V0Py5jbGFzc0xpc3QuYWRkKCdoaWdobGlnaHQtcHVsc2UnKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2hvd0NvbmNlcHRQb3B1cChpZDogQ29uY2VwdElkKTogdm9pZCB7XG4gICAgY29uc3QgZGF0YSA9IENPTkNFUFRfUE9QVVBTW2lkXTtcbiAgICBpZiAoIWRhdGEpIHJldHVybjtcbiAgICB0aGlzLmFjdGl2ZUNvbmNlcHRJZCA9IGlkO1xuICAgIHRoaXMuY29uY2VwdEJhZGdlLnRleHRDb250ZW50ID0gZGF0YS5iYWRnZTtcbiAgICB0aGlzLmNvbmNlcHRUaXRsZS50ZXh0Q29udGVudCA9IGRhdGEudGl0bGU7XG4gICAgdGhpcy5jb25jZXB0U3VtbWFyeS50ZXh0Q29udGVudCA9IGRhdGEuc3VtbWFyeTtcbiAgICB0aGlzLmNvbmNlcHRUZXJtLnRleHRDb250ZW50ID0gZGF0YS5wbGFpblRlcm07XG4gICAgdGhpcy5jb25jZXB0RGVmLnRleHRDb250ZW50ID0gZGF0YS5wbGFpbkRlZmluaXRpb247XG4gICAgdGhpcy5jb25jZXB0RmFjdC50ZXh0Q29udGVudCA9IGRhdGEucmVhbFdvcmxkRmFjdDtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBjbG9zZUNvbmNlcHRQb3B1cCgpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZUNvbmNlcHRJZCA9IG51bGw7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5jYi5vbkNvbmNlcHRDbG9zZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBzeW5jRnJvbVNuYXBzaG90KHNuYXA6IFNpbVNuYXBzaG90KTogdm9pZCB7XG4gICAgLy8gQ2xhc3NpZmljYXRpb24gYmFkZ2VcbiAgICB0aGlzLmNsYXNzTGFiZWwudGV4dENvbnRlbnQgPSBzbmFwLmNsYXNzaWZpY2F0aW9uLmxhYmVsO1xuICAgIHRoaXMuY2xhc3NCYWRnZS5jbGFzc05hbWUgPSBgY2xhc3NpZmljYXRpb24tYmFkZ2UgdG9uZS0ke3NuYXAuY2xhc3NpZmljYXRpb24udG9uZX1gO1xuICAgIHRoaXMuc2ltVGltZVZhbC50ZXh0Q29udGVudCA9IGAke3NuYXAudGltZU15ci50b0ZpeGVkKDIpfSBNeXJgO1xuICAgIHRoaXMuZGlzY292ZXJ5Q291bnQudGV4dENvbnRlbnQgPSBgJHtzbmFwLmRpc2NvdmVyZWRDb3VudH0gLyAke3NuYXAudG90YWxDb25jZXB0c31gO1xuXG4gICAgLy8gQ29udHJvbHMgc3luY1xuICAgIHRoaXMucHJlc2V0QnV0dG9ucy5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBidG4uZGF0YXNldC5wcmVzZXQgPT09IHNuYXAucGFyYW1zLnByZXNldCk7XG4gICAgfSk7XG4gICAgaWYgKGRvY3VtZW50LmFjdGl2ZUVsZW1lbnQgIT09IHRoaXMuc2xpZGVyVmlzY29zaXR5KSB7XG4gICAgICB0aGlzLnNsaWRlclZpc2Nvc2l0eS52YWx1ZSA9IFN0cmluZyhzbmFwLnBhcmFtcy52aXNjb3NpdHkpO1xuICAgIH1cbiAgICB0aGlzLnZhbFZpc2Nvc2l0eS50ZXh0Q29udGVudCA9IGAke3NuYXAucGFyYW1zLnZpc2Nvc2l0eX0lYDtcblxuICAgIHRoaXMuYnRuQmluYXJ5VG9nZ2xlLnNldEF0dHJpYnV0ZSgnYXJpYS1wcmVzc2VkJywgU3RyaW5nKHNuYXAucGFyYW1zLmJpbmFyeUVuYWJsZWQpKTtcbiAgICB0aGlzLmJ0bkJpbmFyeVRvZ2dsZS50ZXh0Q29udGVudCA9IHNuYXAucGFyYW1zLmJpbmFyeUVuYWJsZWQgPyAnT04nIDogJ09GRic7XG4gICAgdGhpcy5iaW5hcnlUaWx0V3JhcC5jbGFzc0xpc3QudG9nZ2xlKCdkaXNhYmxlZCcsICFzbmFwLnBhcmFtcy5iaW5hcnlFbmFibGVkKTtcbiAgICBpZiAoZG9jdW1lbnQuYWN0aXZlRWxlbWVudCAhPT0gdGhpcy5zbGlkZXJUaWx0KSB7XG4gICAgICB0aGlzLnNsaWRlclRpbHQudmFsdWUgPSBTdHJpbmcoc25hcC5wYXJhbXMuYmluYXJ5VGlsdERlZyk7XG4gICAgfVxuICAgIHRoaXMudmFsVGlsdC50ZXh0Q29udGVudCA9IGAke3NuYXAucGFyYW1zLmJpbmFyeVRpbHREZWd9XHUwMEIwYDtcblxuICAgIHRoaXMuYnRuUGxheVBhdXNlLnRleHRDb250ZW50ID0gc25hcC5wYXJhbXMucGF1c2VkID8gJ1BMQVknIDogJ1BBVVNFJztcbiAgICB0aGlzLnNwZWVkQnV0dG9ucy5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBOdW1iZXIoYnRuLmRhdGFzZXQuc3BlZWQpID09PSBzbmFwLnBhcmFtcy5zcGVlZCk7XG4gICAgfSk7XG5cbiAgICAvLyBHaWFudCB0ZWxlbWV0cnlcbiAgICB0aGlzLmdpYW50Wm9uZVRhZy50ZXh0Q29udGVudCA9IHNuYXAuZ2lhbnQuem9uZTtcbiAgICB0aGlzLnRlbGVBLnRleHRDb250ZW50ID0gYCR7c25hcC5naWFudC5hLnRvRml4ZWQoMil9IEFVYDtcbiAgICB0aGlzLnRlbGVFLnRleHRDb250ZW50ID0gc25hcC5naWFudC5lLnRvRml4ZWQoMik7XG4gICAgaWYgKHNuYXAuZ2lhbnQucGVyaW9kWXIgPCAwLjI1KSB7XG4gICAgICB0aGlzLnRlbGVQZXJpb2QudGV4dENvbnRlbnQgPSBgJHtNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNuYXAuZ2lhbnQucGVyaW9kWXIgKiAzNjUpKX0gZGA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGVsZVBlcmlvZC50ZXh0Q29udGVudCA9IGAke3NuYXAuZ2lhbnQucGVyaW9kWXIudG9GaXhlZCgxKX0geXJgO1xuICAgIH1cbiAgICB0aGlzLnRlbGVQZXJpLnRleHRDb250ZW50ID0gYCR7c25hcC5naWFudC5wZXJpaGVsaW9uQXUudG9GaXhlZCgyKX0gQVVgO1xuXG4gICAgLy8gUm9ja3kgcGxhbmV0IHN0YXR1cyBwaWxsc1xuICAgIHRoaXMucm9ja3lMaXN0LmlubmVySFRNTCA9IHNuYXAucm9ja3lcbiAgICAgIC5tYXAoXG4gICAgICAgIChwKSA9PiBgXG4gICAgICA8ZGl2IGNsYXNzPVwicm9ja3ktcm93XCI+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwicm9ja3ktbmFtZS13cmFwXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJyb2NreS1kb3RcIiBzdHlsZT1cImJhY2tncm91bmQ6JHtwLmNvbG9yfVwiPjwvc3Bhbj5cbiAgICAgICAgICA8c3Bhbj4ke3AubmFtZX08L3NwYW4+XG4gICAgICAgIDwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGF0dXMtcGlsbCBzdGF0dXMtJHtwLnN0YXR1c31cIj4ke3Auc3RhdHVzfTwvc3Bhbj5cbiAgICAgIDwvZGl2PmBcbiAgICAgIClcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIC8vIFRlbGVzY29wZSBMb2cgKG9ubHkgcmUtcmVuZGVyIHdoZW4gbmV3IGVudHJ5IGFycml2ZXMpXG4gICAgY29uc3QgaGVhZElkID0gc25hcC5sb2cubGVuZ3RoID4gMCA/IHNuYXAubG9nWzBdLmlkIDogLTE7XG4gICAgaWYgKGhlYWRJZCAhPT0gdGhpcy5sYXN0TG9nSGVhZElkKSB7XG4gICAgICB0aGlzLmxhc3RMb2dIZWFkSWQgPSBoZWFkSWQ7XG4gICAgICB0aGlzLnRlbGVzY29wZUxvZy5pbm5lckhUTUwgPSBzbmFwLmxvZ1xuICAgICAgICAubWFwKFxuICAgICAgICAgIChlbnRyeSkgPT4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibG9nLWl0ZW0ga2luZC0ke2VudHJ5LmtpbmR9XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImxvZy1oZWFkXCI+XG4gICAgICAgICAgICA8c3Bhbj4ke2VudHJ5LnRpdGxlfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibG9nLXRpbWVcIj4ke2VudHJ5LnRpbWVNeXIudG9GaXhlZCgyKX0gTXlyPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJsb2ctZGV0YWlsXCI+JHtlbnRyeS5kZXRhaWx9PC9kaXY+XG4gICAgICAgIDwvZGl2PmBcbiAgICAgICAgKVxuICAgICAgICAuam9pbignJyk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgU291bmRDb250cm9sbGVyIH0gZnJvbSAnLi9hdWRpby9zb3VuZENvbnRyb2xsZXInO1xuaW1wb3J0IHsgT3JiaXRhbFJlbmRlcmVyIH0gZnJvbSAnLi9yZW5kZXIvb3JiaXRhbFJlbmRlcmVyJztcbmltcG9ydCB7IE9yYml0YWxTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW0vb3JiaXRhbFBoeXNpY3MnO1xuaW1wb3J0IHR5cGUgeyBDb25jZXB0SWQsIFByZXNldElkLCBTY3JlZW5Nb2RlIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi91aS9odWRDb250cm9sbGVyJztcblxuY2xhc3MgSG90SnVwaXRlckFwcCB7XG4gIHByaXZhdGUgc2ltOiBPcmJpdGFsU2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSByZW5kZXJlcjogT3JiaXRhbFJlbmRlcmVyO1xuICBwcml2YXRlIHNvdW5kOiBTb3VuZENvbnRyb2xsZXI7XG4gIHByaXZhdGUgaHVkOiBIdWRDb250cm9sbGVyO1xuXG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5Nb2RlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgbGFzdFRpbWVzdGFtcCA9IDA7XG4gIHByaXZhdGUgaHVkU3luY1RpbWVyID0gMDtcbiAgcHJpdmF0ZSBoYXNTZWVuVHV0b3JpYWwgPSBmYWxzZTtcbiAgcHJpdmF0ZSBjb25jZXB0UXVldWU6IENvbmNlcHRJZFtdID0gW107XG4gIHByaXZhdGUgd2FzUGF1c2VkQmVmb3JlUG9wdXAgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3JiaXRhbC1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLnNpbSA9IG5ldyBPcmJpdGFsU2ltdWxhdGlvbignZ2VudGxlJyk7XG4gICAgdGhpcy5yZW5kZXJlciA9IG5ldyBPcmJpdGFsUmVuZGVyZXIoY2FudmFzKTtcbiAgICB0aGlzLnNvdW5kID0gbmV3IFNvdW5kQ29udHJvbGxlcigpO1xuXG4gICAgdGhpcy5odWQgPSBuZXcgSHVkQ29udHJvbGxlcih7XG4gICAgICBvblN0YXJ0OiAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpLFxuICAgICAgb25QcmVzZXQ6IChwcmVzZXQpID0+IHRoaXMuYXBwbHlQcmVzZXQocHJlc2V0KSxcbiAgICAgIG9uVmlzY29zaXR5OiAodmFsKSA9PiB7XG4gICAgICAgIHRoaXMuc2ltLnNldFZpc2Nvc2l0eSh2YWwpO1xuICAgICAgICB0aGlzLnN5bmNIdWROb3coKTtcbiAgICAgIH0sXG4gICAgICBvbkJpbmFyeVRvZ2dsZTogKGVuYWJsZWQpID0+IHtcbiAgICAgICAgdGhpcy5zaW0uc2V0QmluYXJ5KGVuYWJsZWQpO1xuICAgICAgICB0aGlzLnN5bmNIdWROb3coKTtcbiAgICAgIH0sXG4gICAgICBvbkJpbmFyeVRpbHQ6IChkZWcpID0+IHtcbiAgICAgICAgdGhpcy5zaW0uc2V0QmluYXJ5KHRoaXMuc2ltLnBhcmFtcy5iaW5hcnlFbmFibGVkLCBkZWcpO1xuICAgICAgICB0aGlzLnN5bmNIdWROb3coKTtcbiAgICAgIH0sXG4gICAgICBvblBsYXlQYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnNpbS5wYXJhbXMucGF1c2VkID0gIXRoaXMuc2ltLnBhcmFtcy5wYXVzZWQ7XG4gICAgICAgIHRoaXMuc3luY0h1ZE5vdygpO1xuICAgICAgfSxcbiAgICAgIG9uU3BlZWQ6IChzcGVlZCkgPT4ge1xuICAgICAgICB0aGlzLnNpbS5zZXRTcGVlZChzcGVlZCk7XG4gICAgICAgIHRoaXMuc3luY0h1ZE5vdygpO1xuICAgICAgfSxcbiAgICAgIG9uUmVzZXQ6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zaW0ucmVzZXQodGhpcy5zaW0ucGFyYW1zLnByZXNldCwgZmFsc2UpO1xuICAgICAgICB0aGlzLnN5bmNIdWROb3coKTtcbiAgICAgIH0sXG4gICAgICBvbk11dGVUb2dnbGU6ICgpID0+IHRoaXMuc291bmQudG9nZ2xlTXV0ZSgpLFxuICAgICAgb25UdXRvcmlhbERvbmU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zaW0ucGFyYW1zLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLnN5bmNIdWROb3coKTtcbiAgICAgIH0sXG4gICAgICBvbkNvbmNlcHRDbG9zZWQ6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zaG93TmV4dFF1ZXVlZENvbmNlcHRPclJlc3VtZSgpO1xuICAgICAgfSxcbiAgICAgIG9uQ2xpY2tTZng6ICgpID0+IHRoaXMuc291bmQucGxheUNsaWNrKClcbiAgICB9KTtcblxuICAgIHRoaXMuaHVkLnVwZGF0ZU11dGVCdXR0b24odGhpcy5zb3VuZC5pc011dGVkKCkpO1xuICAgIHRoaXMuYmluZFNpbUV2ZW50cygpO1xuICAgIHRoaXMuYmluZEdsb2JhbEV2ZW50cygpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgICB0aGlzLnN5bmNIdWROb3coKTtcblxuICAgIC8vIFdhaXQgYnJpZWZseSBmb3Igb2ZmbGluZSBAZm9udC1mYWNlIGZvbnRzLCB0aGVuIHN0YXJ0IHNtb290aCA2MGZwcyBsb29wXG4gICAgZG9jdW1lbnQuZm9udHM/LnJlYWR5LmZpbmFsbHkoKCkgPT4ge1xuICAgICAgdGhpcy5yZW5kZXJlci5yZXNpemUoKTtcbiAgICB9KTtcbiAgICB0aGlzLmxhc3RUaW1lc3RhbXAgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCh0cykgPT4gdGhpcy5sb29wKHRzKSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRTaW1FdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5zaW0uZXZlbnRzLm9uKCdjb25jZXB0JywgKGlkKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgaWYgKCF0aGlzLmh1ZC5pc0F1dG9FeHBsYWluRW5hYmxlZCgpKSByZXR1cm47XG4gICAgICBpZiAodGhpcy5odWQudHV0b3JpYWxBY3RpdmUgfHwgdGhpcy5odWQuYWN0aXZlQ29uY2VwdElkKSB7XG4gICAgICAgIGlmICghdGhpcy5jb25jZXB0UXVldWUuaW5jbHVkZXMoaWQpKSB7XG4gICAgICAgICAgdGhpcy5jb25jZXB0UXVldWUucHVzaChpZCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgdGhpcy5wcmVzZW50Q29uY2VwdChpZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5ldmVudHMub24oJ3NjYXR0ZXInLCAoX3BsYW5ldE5hbWUsIGVqZWN0ZWQpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuc291bmQucGxheVNjYXR0ZXIoZWplY3RlZCk7XG4gICAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oZWplY3RlZCA/IDIyIDogMTIpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0uZXZlbnRzLm9uKCdoYWx0JywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5SGFsdCgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBwcmVzZW50Q29uY2VwdChpZDogQ29uY2VwdElkKTogdm9pZCB7XG4gICAgdGhpcy53YXNQYXVzZWRCZWZvcmVQb3B1cCA9IHRoaXMuc2ltLnBhcmFtcy5wYXVzZWQ7XG4gICAgdGhpcy5zaW0ucGFyYW1zLnBhdXNlZCA9IHRydWU7XG4gICAgdGhpcy5zb3VuZC5wbGF5UG9wdXAoKTtcbiAgICB0aGlzLmh1ZC5zaG93Q29uY2VwdFBvcHVwKGlkKTtcbiAgICB0aGlzLnN5bmNIdWROb3coKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd05leHRRdWV1ZWRDb25jZXB0T3JSZXN1bWUoKTogdm9pZCB7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMuY29uY2VwdFF1ZXVlLnNoaWZ0KCk7XG4gICAgaWYgKG5leHQpIHtcbiAgICAgIHRoaXMucHJlc2VudENvbmNlcHQobmV4dCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2ltLnBhcmFtcy5wYXVzZWQgPSB0aGlzLndhc1BhdXNlZEJlZm9yZVBvcHVwO1xuICAgICAgdGhpcy5zeW5jSHVkTm93KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kR2xvYmFsRXZlbnRzKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB7XG4gICAgICB0aGlzLnJlbmRlcmVyLnJlc2l6ZSgpO1xuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGlmIChlLmNvZGUgPT09ICdTcGFjZScgJiYgIXRoaXMuaHVkLmFjdGl2ZUNvbmNlcHRJZCAmJiAhdGhpcy5odWQudHV0b3JpYWxBY3RpdmUpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zaW0ucGFyYW1zLnBhdXNlZCA9ICF0aGlzLnNpbS5wYXJhbXMucGF1c2VkO1xuICAgICAgICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgICAgICAgdGhpcy5zeW5jSHVkTm93KCk7XG4gICAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnS2V5UicgJiYgIXRoaXMuaHVkLmFjdGl2ZUNvbmNlcHRJZCkge1xuICAgICAgICAgIHRoaXMuc2ltLnJlc2V0KHRoaXMuc2ltLnBhcmFtcy5wcmVzZXQsIGZhbHNlKTtcbiAgICAgICAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgICAgICAgIHRoaXMuc3luY0h1ZE5vdygpO1xuICAgICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0tleU0nKSB7XG4gICAgICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLnNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgICB0aGlzLmh1ZC51cGRhdGVNdXRlQnV0dG9uKG11dGVkKTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdFc2NhcGUnKSB7XG4gICAgICAgICAgaWYgKHRoaXMuaHVkLmFjdGl2ZUNvbmNlcHRJZCkge1xuICAgICAgICAgICAgdGhpcy5odWQuY2xvc2VDb25jZXB0UG9wdXAoKTtcbiAgICAgICAgICB9IGVsc2UgaWYgKHRoaXMuaHVkLnR1dG9yaWFsQWN0aXZlKSB7XG4gICAgICAgICAgICB0aGlzLmh1ZC5jbG9zZVR1dG9yaWFsKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5yZW5kZXJlci5zZXRUaXRsZU1vZGUoZmFsc2UpO1xuICAgIHZvaWQgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydCgpO1xuICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgdGhpcy5odWQuc2hvd0dhbWVwbGF5KCk7XG4gICAgdGhpcy5zaW0ucmVzZXQoJ2dlbnRsZScsIGZhbHNlKTtcblxuICAgIGlmICghdGhpcy5oYXNTZWVuVHV0b3JpYWwpIHtcbiAgICAgIHRoaXMuaGFzU2VlblR1dG9yaWFsID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2ltLnBhcmFtcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgdGhpcy5odWQub3BlblR1dG9yaWFsKCk7XG4gICAgfVxuICAgIHRoaXMuc3luY0h1ZE5vdygpO1xuICB9XG5cbiAgcHVibGljIGFwcGx5UHJlc2V0KHByZXNldDogUHJlc2V0SWQpOiB2b2lkIHtcbiAgICB0aGlzLmNvbmNlcHRRdWV1ZSA9IFtdO1xuICAgIHRoaXMuc2ltLnJlc2V0KHByZXNldCwgZmFsc2UpO1xuICAgIHRoaXMuc2ltLnBhcmFtcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnN5bmNIdWROb3coKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0h1ZE5vdygpOiB2b2lkIHtcbiAgICBjb25zdCBzbmFwID0gdGhpcy5zaW0uZ2V0U25hcHNob3QoKTtcbiAgICB0aGlzLmh1ZC5zeW5jRnJvbVNuYXBzaG90KHNuYXApO1xuICAgIHRoaXMudXBkYXRlV2luZG93R2FtZVN0YXRlKHNuYXApO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVXaW5kb3dHYW1lU3RhdGUoc25hcCA9IHRoaXMuc2ltLmdldFNuYXBzaG90KCkpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgY29uc3Qgcm9ja3lBbGl2ZSA9IHNuYXAucm9ja3kuZmlsdGVyKChwKSA9PiBwLnN0YXR1cyAhPT0gJ2VqZWN0ZWQnICYmIHAuc3RhdHVzICE9PSAnZW5ndWxmZWQnKS5sZW5ndGg7XG4gICAgY29uc3Qgcm9ja3lFamVjdGVkID0gc25hcC5yb2NreS5maWx0ZXIoKHApID0+IHAuc3RhdHVzID09PSAnZWplY3RlZCcgfHwgcC5zdGF0dXMgPT09ICdlbmd1bGZlZCcpLmxlbmd0aDtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogc25hcC5kaXNjb3ZlcmVkQ291bnQgKiAxMDAsXG4gICAgICBsaXZlczogcm9ja3lBbGl2ZSxcbiAgICAgIHRpbWVNeXI6IE51bWJlcihzbmFwLnRpbWVNeXIudG9GaXhlZCgzKSksXG4gICAgICBwcmVzZXQ6IHNuYXAucGFyYW1zLnByZXNldCxcbiAgICAgIGNsYXNzaWZpY2F0aW9uOiBzbmFwLmNsYXNzaWZpY2F0aW9uLmxhYmVsLFxuICAgICAgZ2lhbnRBOiBOdW1iZXIoc25hcC5naWFudC5hLnRvRml4ZWQoMykpLFxuICAgICAgZ2lhbnRFOiBOdW1iZXIoc25hcC5naWFudC5lLnRvRml4ZWQoMykpLFxuICAgICAgcm9ja3lBbGl2ZSxcbiAgICAgIHJvY2t5RWplY3RlZCxcbiAgICAgIGRpc2NvdmVyZWRDb25jZXB0czogQXJyYXkuZnJvbSh0aGlzLnNpbS5kaXNjb3ZlcmVkQ29uY2VwdHMpLFxuICAgICAgdHV0b3JpYWxBY3RpdmU6IHRoaXMuaHVkLnR1dG9yaWFsQWN0aXZlLFxuICAgICAgYWN0aXZlQ29uY2VwdFBvcHVwOiB0aGlzLmh1ZC5hY3RpdmVDb25jZXB0SWQsXG4gICAgICBwYXVzZWQ6IHNuYXAucGFyYW1zLnBhdXNlZCxcbiAgICAgIG11dGVkOiB0aGlzLnNvdW5kLmlzTXV0ZWQoKSxcbiAgICAgIHBsYXllcjogeyB4OiBOdW1iZXIodGhpcy5zaW0uZ2lhbnQueC50b0ZpeGVkKDMpKSwgeTogTnVtYmVyKHRoaXMuc2ltLmdpYW50LnkudG9GaXhlZCgzKSkgfVxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHtcbiAgICAgICAgc2NyZWVuOiAndGl0bGUnLFxuICAgICAgICBzY29yZTogMCxcbiAgICAgICAgbGl2ZXM6IDMsXG4gICAgICAgIHRpbWVNeXI6IDAsXG4gICAgICAgIHByZXNldDogJ2dlbnRsZScsXG4gICAgICAgIGNsYXNzaWZpY2F0aW9uOiAnUHJvdG9wbGFuZXRhcnkgRGlzayBTeXN0ZW0nLFxuICAgICAgICBnaWFudEE6IDQuNjUsXG4gICAgICAgIGdpYW50RTogMC4wMyxcbiAgICAgICAgcm9ja3lBbGl2ZTogMyxcbiAgICAgICAgcm9ja3lFamVjdGVkOiAwLFxuICAgICAgICBkaXNjb3ZlcmVkQ29uY2VwdHM6IFtdLFxuICAgICAgICB0dXRvcmlhbEFjdGl2ZTogZmFsc2UsXG4gICAgICAgIGFjdGl2ZUNvbmNlcHRQb3B1cDogbnVsbCxcbiAgICAgICAgcGF1c2VkOiBmYWxzZSxcbiAgICAgICAgbXV0ZWQ6IGZhbHNlLFxuICAgICAgICBwbGF5ZXI6IHsgeDogMCwgeTogMCB9XG4gICAgICB9LFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc2ltLnN0ZXAoZHQsIHRoaXMuc2NyZWVuID09PSAndGl0bGUnKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcih0aGlzLnNpbSwgMCk7XG4gICAgICAgIHRoaXMuc3luY0h1ZE5vdygpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuc2ltLnBhcmFtcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLnN5bmNIdWROb3coKTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zaW0ucGFyYW1zLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLnN5bmNIdWROb3coKTtcbiAgICAgIH0sXG4gICAgICBzZXRQcmVzZXQ6IChwcmVzZXQ6IFByZXNldElkKSA9PiB7XG4gICAgICAgIHRoaXMuYXBwbHlQcmVzZXQocHJlc2V0KTtcbiAgICAgIH0sXG4gICAgICBzZXRWaXNjb3NpdHk6ICh2YWw6IG51bWJlcikgPT4ge1xuICAgICAgICB0aGlzLnNpbS5zZXRWaXNjb3NpdHkodmFsKTtcbiAgICAgICAgdGhpcy5zeW5jSHVkTm93KCk7XG4gICAgICB9LFxuICAgICAgc2V0QmluYXJ5OiAoZW5hYmxlZDogYm9vbGVhbiwgdGlsdERlZz86IG51bWJlcikgPT4ge1xuICAgICAgICB0aGlzLnNpbS5zZXRCaW5hcnkoZW5hYmxlZCwgdGlsdERlZyk7XG4gICAgICAgIHRoaXMuc3luY0h1ZE5vdygpO1xuICAgICAgfSxcbiAgICAgIHJlc2V0OiAoKSA9PiB7XG4gICAgICAgIHRoaXMuc2ltLnJlc2V0KHRoaXMuc2ltLnBhcmFtcy5wcmVzZXQsIGZhbHNlKTtcbiAgICAgICAgdGhpcy5zeW5jSHVkTm93KCk7XG4gICAgICB9LFxuICAgICAgc3RhcnRHYW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICB9LFxuICAgICAgZGlzbWlzc1R1dG9yaWFsOiAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLmh1ZC50dXRvcmlhbEFjdGl2ZSkgdGhpcy5odWQuY2xvc2VUdXRvcmlhbCgpO1xuICAgICAgfSxcbiAgICAgIGRpc21pc3NQb3B1cDogKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5odWQuYWN0aXZlQ29uY2VwdElkKSB0aGlzLmh1ZC5jbG9zZUNvbmNlcHRQb3B1cCgpO1xuICAgICAgfVxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGxvb3AodHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMC4wMDEsICh0cyAtIHRoaXMubGFzdFRpbWVzdGFtcCkgLyAxMDAwKSk7XG4gICAgdGhpcy5sYXN0VGltZXN0YW1wID0gdHM7XG5cbiAgICAvLyBPbiB0aXRsZSBzY3JlZW4sIHJ1biBnZW50bGUgYW1iaWVudCBvcmJpdGFsIHJvdGF0aW9uIHNvIHRoZSBzd2lybGluZyBhbWJlciBkaXNrIGlzIGFsaXZlIVxuICAgIHRoaXMuc2ltLnN0ZXAoZHQsIHRoaXMuc2NyZWVuID09PSAndGl0bGUnKTtcbiAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcih0aGlzLnNpbSwgZHQpO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuc291bmQudXBkYXRlTWlncmF0aW9uSHVtKFxuICAgICAgICB0aGlzLnNpbS5naWFudC5taWdyYXRpb25SYXRlLFxuICAgICAgICAhdGhpcy5zaW0ucGFyYW1zLnBhdXNlZCAmJiAhdGhpcy5zaW0uZ2lhbnQuaGFsdGVkQXRFZGdlXG4gICAgICApO1xuICAgIH1cblxuICAgIHRoaXMuaHVkU3luY1RpbWVyICs9IGR0O1xuICAgIGlmICh0aGlzLmh1ZFN5bmNUaW1lciA+PSAwLjEpIHtcbiAgICAgIHRoaXMuaHVkU3luY1RpbWVyID0gMDtcbiAgICAgIHRoaXMuc3luY0h1ZE5vdygpO1xuICAgIH1cblxuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKG5leHRUcykgPT4gdGhpcy5sb29wKG5leHRUcykpO1xuICB9XG59XG5cbm5ldyBIb3RKdXBpdGVyQXBwKCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFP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
