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

  // ../tmp/pf-build-phaser-shim-pCXsu5/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-pCXsu5/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio.ts
  var TRACKS = {
    bgm: "assets/audio/bgm_wasp76b.mp3",
    chime: "assets/audio/chime_resonance.wav",
    rain: "assets/audio/iron_rain_spark.wav",
    prism: "assets/audio/prism_calibrate.wav",
    flare: "assets/audio/solar_flare.wav",
    surge: "assets/audio/thermal_surge.wav",
    click: "assets/audio/ui_click.wav",
    guide: "assets/audio/vapor_guide.wav",
    error: "assets/audio/error_buzz.wav"
  };
  var GameAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "wasp76b_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async init() {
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
    play(key, opts) {
      if (key === "bgm") return;
      this.audio.unlock();
      this.audio.playSfx(key, opts);
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/educationData.ts
  var TUTORIAL_STEPS = [
    {
      id: "tut-1",
      tag: "Interactive Tutorial \xB7 Step 1 of 4",
      title: "Welcome to WASP-76b!",
      body: "You are an Exoplanet Spectroscopist studying WASP-76b, an ultra-hot giant planet orbiting super close to its star. Its Dayside (left) roasts at 2,400\xB0C\u2014hot enough to turn solid iron into glowing gas! Fierce winds blow that iron vapor across the twilight Evening Terminator into the cooler 1,500\xB0C Nightside (right).",
      vocabTerm: "Tidally Locked",
      vocabDef: "A planet that always shows the exact same face to its star, creating a permanent scorching Dayside and a permanent dark Nightside.",
      isTutorial: true,
      stepIndex: 1,
      totalSteps: 4
    },
    {
      id: "tut-2",
      tag: "Interactive Tutorial \xB7 Step 2 of 4",
      title: "Guide Iron Vapor Across the Terminator",
      body: "Move your Spectrograph Probe by dragging or clicking in the sky (or using WASD / Arrow keys). Steer glowing golden iron-vapor clouds into the center Twilight Terminator zone, or press Wind Pulse (Space) to boost them into the crimson Nightside so they condense into molten iron rain!",
      vocabTerm: "Terminator & Condensation",
      vocabDef: "The Terminator is the twilight border between day and night. Condensation happens when hot gas cools down and turns back into liquid droplets\u2014here, literal rain of molten iron!",
      isTutorial: true,
      stepIndex: 2,
      totalSteps: 4
    },
    {
      id: "tut-3",
      tag: "Interactive Tutorial \xB7 Step 3 of 4",
      title: "Catch Disappearing Iron Spectral Lines",
      body: "Watch the Absorption Spectra console at the bottom. Every element leaves dark barcode-like lines in starlight. When iron condenses into rain overnight, the Iron (Fe) lines glow and vanish on the MORNING spectrum while Sodium (Na) stays put! Click or tap any glowing disappearing Fe line (or press keys 1\u20134) to log your discovery and trigger a Resonance Chime.",
      vocabTerm: "Absorption Spectrum",
      vocabDef: "A rainbow of starlight with dark vertical lines where atoms in a planet\u2019s atmosphere absorb specific colors. Missing lines tell scientists which gases rained out of the sky!",
      isTutorial: true,
      stepIndex: 3,
      totalSteps: 4
    },
    {
      id: "tut-4",
      tag: "Interactive Tutorial \xB7 Step 4 of 4",
      title: "Real Observatory Tools: Prisms & Cooling",
      body: "As your mission progresses, WASP-76\u2019s star will trigger Peak Solar Flares (drag the Prism slider back to center to re-lock optics) and Thermal Surges (hit Cool Terminator to keep iron condensing). Catch 10 disappearing Fe lines to publish your WASP-76b Discovery Report. Ready to observe?",
      vocabTerm: "Spectrograph Prism",
      vocabDef: "A precision crystal that splits starlight into its component wavelengths so astronomers can identify chemical elements from hundreds of light-years away.",
      isTutorial: true,
      stepIndex: 4,
      totalSteps: 4
    }
  ];
  var EVENT_EXPLANATIONS = {
    firstRain: {
      id: "evt-first-rain",
      tag: "New Phenomenon Detected",
      title: "Molten Iron Rainstorm!",
      body: "Your vapor cloud cooled below 2,000\xB0C after crossing the Evening Terminator! The gaseous iron is now condensing into liquid molten iron droplets that fall into the deep crimson nightside. Look down at the MORNING spectrum\u2014an Iron (Fe) absorption line is disappearing right now! Click it to record the proof!",
      vocabTerm: "Condensation Point of Iron",
      vocabDef: "Around 1,500\xB0C\u20131,900\xB0C in WASP-76b\u2019s upper atmosphere, iron gas cools enough to turn into glowing liquid droplets, just like water vapor turns into rain on Earth."
    },
    solarFlare: {
      id: "evt-solar-flare",
      tag: "Space Weather Alert \xB7 New System",
      title: "Peak Solar Flare \u2014 Recalibrate Prism!",
      body: "The host star WASP-76 just erupted with a burst of high-energy radiation! This electromagnetic surge has shifted your spectrograph\u2019s optical alignment, blurring the absorption lines. Drag the Prism Calibration slider (or press Q / E) until the prism locks back to 0 nm!",
      vocabTerm: "Optical Wavelength Drift",
      vocabDef: "When intense heat or radiation nudges a telescope\u2019s mirrors and prisms by even a hair\u2019s width, spectral lines shift sideways and must be recalibrated."
    },
    thermalSurge: {
      id: "evt-thermal-surge",
      tag: "Atmospheric Event \xB7 New System",
      title: "Thermal Surge Across the Terminator!",
      body: 'A supersonic heat wave from the 2,400\xB0C dayside is flooding across the Evening Terminator! If the terminator rises above 2,050\xB0C, iron vapor stays gas and refuses to rain. Click the "Cool Terminator" button (or press C) to engage the radiative cooling shunt and bring temperatures back into the iron-rain zone!',
      vocabTerm: "Thermal Surge",
      vocabDef: "A rapid spike in atmospheric temperature caused by violent equatorial jet-stream winds carrying superheated dayside gas toward the nightside."
    },
    resonanceMilestone: {
      id: "evt-resonance",
      tag: "Scientific Milestone",
      title: "Resonance Chime & Phase Advance!",
      body: "Excellent spectroscopy! By comparing Evening versus Morning absorption lines, you confirmed iron is vanishing overnight across WASP-76b\u2019s terminator\u2014just like real astronomers discovered using the ESPRESSO spectrograph in Chile!",
      vocabTerm: "Transmission Spectroscopy",
      vocabDef: "Studying starlight that filters through the thin ring of an exoplanet\u2019s atmosphere as the planet passes in front of its star."
    }
  };
  var GLOSSARY_ENTRIES = [
    {
      term: "WASP-76b (Ultra-Hot Jupiter)",
      definition: "A real gas-giant exoplanet about 640 light-years away in the constellation Pisces. It orbits so close to its star that one year lasts just 1.8 Earth days!"
    },
    {
      term: "Tidally Locked",
      definition: "When a planet\u2019s rotation matches its orbit, one side faces the star forever (permanent scorching Day at ~2,400\xB0C) while the opposite side faces deep space forever (permanent Night at ~1,500\xB0C)."
    },
    {
      term: "Terminator (Evening & Morning)",
      definition: "The glowing twilight boundary separating a planet\u2019s day and night sides. On WASP-76b, ferocious winds carry iron vapor across the Evening Terminator where it cools and rains out before reaching the Morning Terminator."
    },
    {
      term: "Absorption Spectrum",
      definition: 'A rainbow of starlight crossed by dark vertical lines. Each chemical element (like Iron "Fe" or Sodium "Na") absorbs its own unique barcode of wavelengths.'
    },
    {
      term: "Condensation (Molten Iron Rain)",
      definition: "The phase change from gas to liquid as temperature drops. On Earth, water vapor condenses into rain; on WASP-76b, iron vapor condenses into glowing droplets of liquid iron!"
    },
    {
      term: "Spectrograph Prism",
      definition: "An optical instrument component that splits incoming starlight into fine color wavelengths. During solar flares, astronomers recalibrate optics to keep wavelength readings exact."
    },
    {
      term: "Thermal Surge",
      definition: "A sudden wave of scorching dayside heat surging across the terminator. When temperatures exceed ~2,050\xB0C, iron stays vaporized instead of condensing into rain."
    },
    {
      term: "Resonance Chime",
      definition: "An acoustic feedback chime played by your observatory console whenever a disappearing iron spectral line is verified or a condensation milestone is reached."
    }
  ];

  // src/gameState.ts
  function createInitialLines() {
    return [
      {
        id: "fe-438",
        element: "Fe",
        wavelengthNm: 438,
        positionPct: 14,
        eveningStrength: 1,
        morningStrength: 0.92,
        disappearing: false,
        disappearTimer: 0,
        caughtFlash: 0
      },
      {
        id: "fe-527",
        element: "Fe",
        wavelengthNm: 527,
        positionPct: 33,
        eveningStrength: 1,
        morningStrength: 0.92,
        disappearing: false,
        disappearTimer: 0,
        caughtFlash: 0
      },
      {
        id: "na-589",
        element: "Na",
        wavelengthNm: 589,
        positionPct: 52,
        eveningStrength: 0.95,
        morningStrength: 0.95,
        disappearing: false,
        disappearTimer: 0,
        caughtFlash: 0
      },
      {
        id: "fe-619",
        element: "Fe",
        wavelengthNm: 619,
        positionPct: 71,
        eveningStrength: 1,
        morningStrength: 0.92,
        disappearing: false,
        disappearTimer: 0,
        caughtFlash: 0
      },
      {
        id: "fe-649",
        element: "Fe",
        wavelengthNm: 649,
        positionPct: 88,
        eveningStrength: 1,
        morningStrength: 0.92,
        disappearing: false,
        disappearTimer: 0,
        caughtFlash: 0
      }
    ];
  }
  var GameState = class extends eventemitter3_default {
    screen = "title";
    score = 0;
    phase = 1;
    detections = 0;
    targetDetections = 10;
    cloudsCondensed = 0;
    flaresCalibrated = 0;
    surgesCooled = 0;
    signal = 100;
    terminatorTempC = 1760;
    solarFlareActive = false;
    prismDrift = 0;
    // offset applied by flare (-75..75)
    prismUserPos = 0;
    // player slider correction (-100..100); net error = prismDrift + prismUserPos
    thermalSurgeActive = false;
    coolCooldown = 0;
    windPulseCooldown = 0;
    sandboxMode = false;
    paused = false;
    glossaryOpen = false;
    tutorialActive = false;
    tutorialIndex = 0;
    activePopup = null;
    shownExplanations = /* @__PURE__ */ new Set();
    /** Probe normalized position in sky (x: 0.08..0.92, y: 0.14..0.76) */
    probe = { x: 0.34, y: 0.44, targetX: 0.34, targetY: 0.44 };
    clouds = [];
    lines = createInitialLines();
    nextCloudId = 1;
    spawnTimer = 0.8;
    flareTimer = 16;
    surgeTimer = 24;
    elapsed = 0;
    lastUiEmit = 0;
    constructor() {
      super();
      this.seedAmbientClouds();
    }
    seedAmbientClouds() {
      this.clouds = [
        {
          id: this.nextCloudId++,
          x: 0.16,
          y: 0.34,
          vx: 0.042,
          vy: 0,
          state: "vapor",
          scale: 0.96,
          condenseProgress: 0,
          rainTimer: 0,
          guidedGlow: 0
        },
        {
          id: this.nextCloudId++,
          x: 0.42,
          y: 0.56,
          vx: 0.048,
          vy: 0,
          state: "vapor",
          scale: 1.04,
          condenseProgress: 0,
          rainTimer: 0,
          guidedGlow: 0
        },
        {
          id: this.nextCloudId++,
          x: 0.74,
          y: 0.4,
          vx: 0.036,
          vy: 0,
          state: "condensing",
          scale: 1,
          condenseProgress: 1,
          rainTimer: 0.4,
          guidedGlow: 0
        }
      ];
    }
    getPrismError() {
      return this.prismDrift + this.prismUserPos;
    }
    isPrismAligned() {
      return Math.abs(this.getPrismError()) <= 14;
    }
    startNewGame(skipTutorial = false) {
      this.screen = "playing";
      this.score = 0;
      this.phase = 1;
      this.detections = 0;
      this.cloudsCondensed = 0;
      this.flaresCalibrated = 0;
      this.surgesCooled = 0;
      this.signal = 100;
      this.terminatorTempC = 1760;
      this.solarFlareActive = false;
      this.prismDrift = 0;
      this.prismUserPos = 0;
      this.thermalSurgeActive = false;
      this.coolCooldown = 0;
      this.windPulseCooldown = 0;
      this.sandboxMode = false;
      this.paused = false;
      this.glossaryOpen = false;
      this.shownExplanations.clear();
      this.probe = { x: 0.32, y: 0.44, targetX: 0.32, targetY: 0.44 };
      this.lines = createInitialLines();
      this.clouds = [
        {
          id: this.nextCloudId++,
          x: 0.2,
          y: 0.42,
          vx: 0.055,
          vy: 0,
          state: "vapor",
          scale: 1,
          condenseProgress: 0,
          rainTimer: 0,
          guidedGlow: 0
        },
        {
          id: this.nextCloudId++,
          x: 0.38,
          y: 0.54,
          vx: 0.058,
          vy: 0,
          state: "vapor",
          scale: 0.94,
          condenseProgress: 0,
          rainTimer: 0,
          guidedGlow: 0
        }
      ];
      this.spawnTimer = 2.2;
      this.flareTimer = 14;
      this.surgeTimer = 20;
      this.elapsed = 0;
      if (!skipTutorial) {
        this.tutorialActive = true;
        this.tutorialIndex = 0;
        this.showPopup(TUTORIAL_STEPS[0]);
      } else {
        this.tutorialActive = false;
        this.activePopup = null;
        this.emit("popup", null);
      }
      this.emit("stateChanged");
    }
    continueSandbox() {
      this.sandboxMode = true;
      this.screen = "playing";
      this.paused = false;
      this.signal = Math.max(this.signal, 85);
      this.emit("toast", "Free Observation Mode active \u2014 keep exploring WASP-76b!", "info");
      this.emit("stateChanged");
    }
    showPopup(popup) {
      this.activePopup = popup;
      this.paused = true;
      this.emit("popup", popup);
      this.emit("stateChanged");
    }
    advancePopup() {
      this.emit("sfx", "click");
      if (this.tutorialActive) {
        this.tutorialIndex += 1;
        if (this.tutorialIndex < TUTORIAL_STEPS.length) {
          this.showPopup(TUTORIAL_STEPS[this.tutorialIndex]);
          return;
        }
        this.tutorialActive = false;
      }
      this.activePopup = null;
      if (!this.glossaryOpen) {
        this.paused = false;
      }
      this.emit("popup", null);
      this.emit("stateChanged");
    }
    skipTutorial() {
      this.emit("sfx", "click");
      this.tutorialActive = false;
      this.activePopup = null;
      if (!this.glossaryOpen) {
        this.paused = false;
      }
      this.emit("popup", null);
      this.emit("stateChanged");
    }
    setGlossaryOpen(open) {
      this.glossaryOpen = open;
      if (open) {
        this.paused = true;
      } else if (!this.activePopup) {
        this.paused = false;
      }
      this.emit("stateChanged");
    }
    setProbeTarget(normX, normY) {
      this.probe.targetX = Math.max(0.08, Math.min(0.92, normX));
      this.probe.targetY = Math.max(0.14, Math.min(0.76, normY));
    }
    moveProbeBy(dx, dy) {
      this.setProbeTarget(this.probe.targetX + dx, this.probe.targetY + dy);
    }
    triggerWindPulse() {
      if (this.screen !== "playing" || this.paused) return;
      if (this.windPulseCooldown > 0) return;
      this.windPulseCooldown = 1.4;
      this.emit("sfx", "guide");
      this.emit("windPulse", this.probe.x, this.probe.y);
      let boosted = 0;
      for (const c of this.clouds) {
        if (c.state !== "vapor") continue;
        const dist = Math.hypot(c.x - this.probe.x, c.y - this.probe.y);
        if (dist < 0.32) {
          c.vx = Math.min(0.24, c.vx + 0.11);
          c.vy += (0.45 - c.y) * 0.14;
          c.guidedGlow = 1;
          boosted++;
        }
      }
      if (boosted > 0) {
        this.score += 15 * boosted;
        this.emit("toast", `Jet-stream boosted ${boosted} iron-vapor cloud${boosted > 1 ? "s" : ""} toward the terminator!`, "info");
      } else {
        this.emit("toast", "Move probe closer to golden vapor clouds to guide them!", "info");
      }
      this.emit("stateChanged");
    }
    setPrismUserPos(val) {
      this.prismUserPos = Math.max(-100, Math.min(100, val));
      if (this.solarFlareActive && this.isPrismAligned()) {
        this.solarFlareActive = false;
        this.prismDrift = 0;
        this.prismUserPos = 0;
        this.flaresCalibrated += 1;
        this.score += 150;
        this.signal = Math.min(100, this.signal + 8);
        this.emit("sfx", "prism");
        this.emit("resonanceBurst", 0.5, 0.45);
        this.emit("toast", "Optical prism recalibrated! +150 pts \u2014 Spectrum locked!", "success");
      }
      this.emit("stateChanged");
    }
    nudgePrism(delta) {
      this.setPrismUserPos(this.prismUserPos + delta);
    }
    activateThermalVent() {
      if (this.screen !== "playing" || this.paused) return;
      if (this.coolCooldown > 0) return;
      this.coolCooldown = 2;
      this.terminatorTempC = Math.max(1660, this.terminatorTempC - 260);
      this.emit("sfx", "guide");
      if (this.thermalSurgeActive && this.terminatorTempC < 1960) {
        this.thermalSurgeActive = false;
        this.surgesCooled += 1;
        this.score += 140;
        this.signal = Math.min(100, this.signal + 7);
        this.emit("sfx", "chime");
        this.emit("resonanceBurst", 0.52, 0.46);
        this.emit("toast", "Terminator cooled to optimal iron-rain window! +140 pts", "success");
      } else {
        this.emit("toast", `Radiative cooling active \u2014 Terminator at ${Math.round(this.terminatorTempC)}\xB0C`, "info");
      }
      this.emit("stateChanged");
    }
    triggerSolarFlare(force = false) {
      if (this.solarFlareActive && !force) return;
      this.solarFlareActive = true;
      const sign = Math.random() < 0.5 ? -1 : 1;
      this.prismDrift = sign * (45 + Math.round(Math.random() * 28));
      this.prismUserPos = 0;
      this.emit("sfx", "flare");
      this.emit("toast", "PEAK SOLAR FLARE! Recalibrate the Prism slider to center!", "warn");
      if (!this.shownExplanations.has("solarFlare")) {
        this.shownExplanations.add("solarFlare");
        this.showPopup(EVENT_EXPLANATIONS.solarFlare);
      }
      this.emit("stateChanged");
    }
    triggerThermalSurge(force = false) {
      if (this.thermalSurgeActive && !force) return;
      this.thermalSurgeActive = true;
      this.terminatorTempC = 2240;
      this.emit("sfx", "surge");
      this.emit("toast", 'THERMAL SURGE! Click "Cool Terminator" to restore iron rain!', "warn");
      if (!this.shownExplanations.has("thermalSurge")) {
        this.shownExplanations.add("thermalSurge");
        this.showPopup(EVENT_EXPLANATIONS.thermalSurge);
      }
      this.emit("stateChanged");
    }
    clickSpectralLine(lineId) {
      if (this.screen !== "playing" || this.paused) return;
      const line = this.lines.find((l) => l.id === lineId);
      if (!line) return;
      if (this.solarFlareActive && !this.isPrismAligned()) {
        this.emit("sfx", "error");
        this.emit("toast", "Solar flare distortion! Recalibrate the Prism slider first!", "warn");
        return;
      }
      if (line.element !== "Fe") {
        this.emit("sfx", "error");
        this.emit(
          "toast",
          `${line.element} (${line.wavelengthNm} nm) stays gaseous at 1,500\xB0C\u2014look for disappearing Fe (Iron) lines!`,
          "warn"
        );
        return;
      }
      if (!line.disappearing) {
        this.emit("sfx", "click");
        this.emit(
          "toast",
          `Fe ${line.wavelengthNm} nm is still strong\u2014wait for iron rain to make a Fe line glow & vanish!`,
          "info"
        );
        return;
      }
      line.disappearing = false;
      line.disappearTimer = 0;
      line.morningStrength = 0.92;
      line.caughtFlash = 1.1;
      this.detections += 1;
      this.score += 200;
      this.signal = Math.min(100, this.signal + 5);
      this.emit("sfx", "chime");
      this.emit("resonanceBurst", 0.68, 0.42);
      this.emit("rainSparks", 0.72, 0.48, 22);
      this.emit(
        "toast",
        `Confirmed! Fe ${line.wavelengthNm} nm vanished overnight as molten iron rain! (+200 pts)`,
        "success"
      );
      this.checkPhaseAndVictory();
      this.emit("stateChanged");
    }
    checkPhaseAndVictory() {
      if (this.sandboxMode) return;
      if (this.phase === 1 && this.detections >= 3) {
        this.phase = 2;
        this.flareTimer = 3;
        if (!this.shownExplanations.has("resonanceMilestone")) {
          this.shownExplanations.add("resonanceMilestone");
          this.showPopup(EVENT_EXPLANATIONS.resonanceMilestone);
        }
      } else if (this.phase === 2 && this.detections >= 7) {
        this.phase = 3;
        this.surgeTimer = 3;
        this.emit("toast", "Phase 3: Atmospheric Extremes \u2014 watch for Thermal Surges!", "info");
      }
      if (this.detections >= this.targetDetections) {
        this.screen = "victory";
        this.paused = true;
        this.emit("sfx", "chime");
        this.emit("stateChanged");
      }
    }
    triggerDisappearingFeLine() {
      const candidates = this.lines.filter((l) => l.element === "Fe" && !l.disappearing);
      if (candidates.length === 0) return;
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      pick.disappearing = true;
      pick.disappearTimer = 14;
      pick.morningStrength = 0.16;
      if (!this.shownExplanations.has("firstRain")) {
        this.shownExplanations.add("firstRain");
        this.showPopup(EVENT_EXPLANATIONS.firstRain);
      }
    }
    step(dt) {
      const safeDt = Math.min(Math.max(dt, 0), 0.1);
      this.elapsed += safeDt;
      if (this.screen === "title") {
        for (const c of this.clouds) {
          c.x += c.vx * safeDt;
          if (c.x > 0.5 && c.state === "vapor") {
            c.state = "condensing";
            c.condenseProgress = 1;
          }
          if (c.state === "condensing") {
            c.rainTimer -= safeDt;
            if (c.rainTimer <= 0) {
              c.rainTimer = 0.25;
              this.emit("rainSparks", c.x, c.y + 0.05, 4);
            }
          }
          if (c.x > 1.12) {
            c.x = -0.08;
            c.y = 0.22 + Math.random() * 0.44;
            c.state = "vapor";
            c.condenseProgress = 0;
          }
        }
        return;
      }
      if (this.screen !== "playing" || this.paused) return;
      const lerp = 1 - Math.exp(-8.5 * safeDt);
      this.probe.x += (this.probe.targetX - this.probe.x) * lerp;
      this.probe.y += (this.probe.targetY - this.probe.y) * lerp;
      if (this.coolCooldown > 0) this.coolCooldown = Math.max(0, this.coolCooldown - safeDt);
      if (this.windPulseCooldown > 0) this.windPulseCooldown = Math.max(0, this.windPulseCooldown - safeDt);
      if (this.thermalSurgeActive) {
        this.terminatorTempC = Math.min(2340, this.terminatorTempC + 24 * safeDt);
        this.signal = Math.max(0, this.signal - 2.2 * safeDt);
      } else {
        const targetTemp = 1750 + Math.sin(this.elapsed * 0.6) * 35;
        this.terminatorTempC += (targetTemp - this.terminatorTempC) * (1 - Math.exp(-0.9 * safeDt));
      }
      if (this.solarFlareActive && !this.isPrismAligned()) {
        this.signal = Math.max(0, this.signal - 2.4 * safeDt);
      }
      this.spawnTimer -= safeDt;
      if (this.spawnTimer <= 0 && this.clouds.length < 6) {
        this.spawnTimer = this.phase === 1 ? 3.8 : this.phase === 2 ? 3.2 : 2.7;
        this.clouds.push({
          id: this.nextCloudId++,
          x: -0.05,
          y: 0.2 + Math.random() * 0.44,
          vx: 0.055 + Math.random() * 0.024 + (this.phase - 1) * 8e-3,
          vy: (Math.random() - 0.5) * 0.02,
          state: "vapor",
          scale: 0.88 + Math.random() * 0.26,
          condenseProgress: 0,
          rainTimer: 0,
          guidedGlow: 0
        });
      }
      for (let i = this.clouds.length - 1; i >= 0; i--) {
        const c = this.clouds[i];
        if (c.guidedGlow > 0) c.guidedGlow = Math.max(0, c.guidedGlow - safeDt * 1.4);
        if (c.state === "vapor") {
          const dx = c.x - this.probe.x;
          const dy = c.y - this.probe.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 0.17) {
            c.vx = Math.min(0.19, c.vx + 0.065 * safeDt);
            c.vy += (this.probe.y - c.y) * 0.35 * safeDt;
            c.guidedGlow = Math.max(c.guidedGlow, 0.55);
          }
        }
        c.x += c.vx * safeDt;
        c.y += c.vy * safeDt;
        c.vy *= Math.exp(-1.8 * safeDt);
        c.y = Math.max(0.16, Math.min(0.72, c.y));
        if (c.state === "vapor" && c.x >= 0.5) {
          if (this.terminatorTempC <= 2050) {
            c.state = "condensing";
            c.condenseProgress = 0.01;
            c.rainTimer = 0.05;
            this.cloudsCondensed += 1;
            this.score += 50;
            this.emit("sfx", "rain");
            this.emit("rainSparks", c.x, c.y + 0.04, 14);
            this.triggerDisappearingFeLine();
          } else {
            c.state = "evaporated";
            c.vx *= 1.25;
            this.signal = Math.max(0, this.signal - 4);
            this.emit("toast", "Terminator too hot (>2,050\xB0C)! Iron failed to condense\u2014cool the terminator!", "warn");
          }
        }
        if (c.state === "condensing") {
          c.condenseProgress = Math.min(1, c.condenseProgress + safeDt * 1.6);
          c.rainTimer -= safeDt;
          if (c.rainTimer <= 0) {
            c.rainTimer = 0.16;
            this.emit("rainSparks", c.x, c.y + 0.05, 5);
          }
        }
        if (c.x > 1.12) {
          this.clouds.splice(i, 1);
        }
      }
      for (const line of this.lines) {
        if (line.caughtFlash > 0) {
          line.caughtFlash = Math.max(0, line.caughtFlash - safeDt);
        }
        if (line.disappearing) {
          line.disappearTimer -= safeDt;
          if (line.disappearTimer <= 0) {
            line.disappearing = false;
            line.morningStrength = 0.92;
            this.signal = Math.max(0, this.signal - 7);
            this.emit("toast", `Missed Fe ${line.wavelengthNm} nm window \u2014 watch for the next condensing cloud!`, "warn");
          }
        }
      }
      if (this.phase >= 2 && !this.solarFlareActive) {
        this.flareTimer -= safeDt;
        if (this.flareTimer <= 0) {
          this.flareTimer = this.phase >= 3 ? 17 : 20;
          this.triggerSolarFlare();
        }
      }
      if (this.phase >= 3 && !this.thermalSurgeActive) {
        this.surgeTimer -= safeDt;
        if (this.surgeTimer <= 0) {
          this.surgeTimer = 21;
          this.triggerThermalSurge();
        }
      }
      if (this.signal <= 0 && !this.sandboxMode) {
        this.signal = 0;
        this.screen = "gameover";
        this.paused = true;
        this.emit("sfx", "error");
        this.emit("stateChanged");
        return;
      }
      if (this.elapsed - this.lastUiEmit >= 0.1) {
        this.lastUiEmit = this.elapsed;
        this.emit("stateChanged");
      }
    }
    getSnapshot() {
      return {
        screen: this.screen,
        score: Math.round(this.score),
        lives: Math.max(0, Math.ceil(this.signal / 34)),
        phase: this.phase,
        detections: this.detections,
        targetDetections: this.targetDetections,
        cloudsCondensed: this.cloudsCondensed,
        flaresCalibrated: this.flaresCalibrated,
        surgesCooled: this.surgesCooled,
        signal: Math.round(this.signal),
        terminatorTempC: Math.round(this.terminatorTempC),
        solarFlareActive: this.solarFlareActive,
        prismDrift: Math.round(this.prismDrift),
        prismUserPos: Math.round(this.prismUserPos),
        thermalSurgeActive: this.thermalSurgeActive,
        sandboxMode: this.sandboxMode,
        paused: this.paused,
        tutorialActive: this.tutorialActive,
        player: { x: Number(this.probe.x.toFixed(3)), y: Number(this.probe.y.toFixed(3)) }
      };
    }
  };

  // src/scenes/WaspScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var WaspScene = class extends import_phaser.default.Scene {
    gameState;
    bgImage;
    fxGraphics;
    probeSprite;
    cloudSprites = /* @__PURE__ */ new Map();
    windStreaks = [];
    sparks = [];
    rings = [];
    flareFlash = 0;
    keys;
    isPointerDown = false;
    resizeHandler;
    unbindEvents = [];
    constructor() {
      super({ key: "WaspScene" });
    }
    init(data) {
      this.gameState = data.gameState;
      this.cloudSprites.clear();
      this.windStreaks = [];
      this.sparks = [];
      this.rings = [];
      this.flareFlash = 0;
      this.isPointerDown = false;
    }
    preload() {
      this.load.image("bg_sky", "assets/backgrounds/wasp76b_sky.png");
      this.load.image("probe", "assets/sprites/spectro_probe.png");
      this.load.image("vapor_cloud", "assets/sprites/iron_vapor_cloud.png");
      this.load.image("rain_cloud", "assets/sprites/iron_rain_cloud.png");
    }
    create() {
      this.bgImage = this.add.image(0, 0, "bg_sky").setOrigin(0.5, 0.5).setDepth(0);
      this.fxGraphics = this.add.graphics().setDepth(3);
      this.probeSprite = this.add.image(0, 0, "probe").setOrigin(0.5, 0.5).setDepth(5);
      for (let i = 0; i < 36; i++) {
        this.windStreaks.push({
          x: Math.random(),
          y: 0.08 + Math.random() * 0.78,
          len: 48 + Math.random() * 90,
          speed: 0.16 + Math.random() * 0.24,
          alpha: 0.14 + Math.random() * 0.25,
          color: i % 3 === 0 ? 16765565 : i % 3 === 1 ? 16747586 : 16734838
        });
      }
      if (this.input.keyboard) {
        this.keys = {
          up: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.UP),
          down: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.DOWN),
          left: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.LEFT),
          right: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.RIGHT),
          w: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          a: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          s: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          d: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D)
        };
      }
      this.input.on("pointerdown", (pointer) => {
        if (this.gameState.screen !== "playing" || this.gameState.paused) return;
        this.isPointerDown = true;
        this.steerToPointer(pointer);
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isPointerDown) return;
        if (this.gameState.screen !== "playing" || this.gameState.paused) return;
        this.steerToPointer(pointer);
      });
      this.input.on("pointerup", () => {
        this.isPointerDown = false;
      });
      const onSparks = (normX, normY, count) => {
        const { width, height } = this.scale;
        const sx = normX * width;
        const sy = normY * height;
        for (let i = 0; i < count; i++) {
          this.sparks.push({
            x: sx + (Math.random() - 0.5) * 44,
            y: sy + (Math.random() - 0.5) * 16,
            vx: 24 + Math.random() * 55,
            vy: 140 + Math.random() * 190,
            life: 0.55 + Math.random() * 0.55,
            maxLife: 1.1,
            size: 2.2 + Math.random() * 3,
            color: Math.random() < 0.45 ? 16770713 : Math.random() < 0.8 ? 16749363 : 16730955
          });
        }
      };
      const onResonance = (normX, normY) => {
        const { width, height } = this.scale;
        this.rings.push(
          {
            x: normX * width,
            y: normY * height,
            radius: 16,
            maxRadius: Math.min(width, height) * 0.36,
            alpha: 0.95,
            color: 6088959
          },
          {
            x: normX * width,
            y: normY * height,
            radius: 8,
            maxRadius: Math.min(width, height) * 0.24,
            alpha: 0.9,
            color: 16769162
          }
        );
      };
      const onWindPulse = (normX, normY) => {
        const { width, height } = this.scale;
        this.rings.push({
          x: normX * width,
          y: normY * height,
          radius: 18,
          maxRadius: Math.min(width, height) * 0.22,
          alpha: 0.85,
          color: 16757575
        });
      };
      const onSfx = (name) => {
        if (name === "flare") {
          this.flareFlash = 1;
        }
      };
      this.gameState.on("rainSparks", onSparks);
      this.gameState.on("resonanceBurst", onResonance);
      this.gameState.on("windPulse", onWindPulse);
      this.gameState.on("sfx", onSfx);
      this.unbindEvents = [
        () => this.gameState.off("rainSparks", onSparks),
        () => this.gameState.off("resonanceBurst", onResonance),
        () => this.gameState.off("windPulse", onWindPulse),
        () => this.gameState.off("sfx", onSfx)
      ];
      this.resizeHandler = () => this.layout();
      this.scale.on("resize", this.resizeHandler);
      this.layout();
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        for (const fn of this.unbindEvents) fn();
        this.unbindEvents = [];
      });
    }
    steerToPointer(pointer) {
      const { width, height } = this.scale;
      if (width <= 0 || height <= 0) return;
      this.gameState.setProbeTarget(pointer.x / width, pointer.y / height);
    }
    layout() {
      const { width, height } = this.scale;
      if (!this.bgImage || width <= 0 || height <= 0) return;
      const scaleX = width / this.bgImage.width;
      const scaleY = height / this.bgImage.height;
      const coverScale = Math.max(scaleX, scaleY);
      this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(coverScale);
      const minDim = Math.min(width, height);
      const probeScale = import_phaser.default.Math.Clamp(minDim * 0.2 / 256, 0.24, 0.44);
      this.probeSprite.setScale(probeScale);
    }
    pollKeyboardAndGamepad(dt) {
      if (this.gameState.screen !== "playing" || this.gameState.paused) return;
      let dx = 0;
      let dy = 0;
      if (this.keys) {
        if (this.keys.left.isDown || this.keys.a.isDown) dx -= 1;
        if (this.keys.right.isDown || this.keys.d.isDown) dx += 1;
        if (this.keys.up.isDown || this.keys.w.isDown) dy -= 1;
        if (this.keys.down.isDown || this.keys.s.isDown) dy += 1;
      }
      const pads = navigator.getGamepads?.();
      if (pads) {
        for (const pad of pads) {
          if (!pad) continue;
          const ax = pad.axes[0] ?? 0;
          const ay = pad.axes[1] ?? 0;
          if (Math.abs(ax) > 0.2) dx += ax;
          if (Math.abs(ay) > 0.2) dy += ay;
          if (pad.buttons[0]?.pressed) this.gameState.triggerWindPulse();
          if (pad.buttons[2]?.pressed) this.gameState.activateThermalVent();
          break;
        }
      }
      if (dx !== 0 || dy !== 0) {
        const len = Math.hypot(dx, dy);
        const speed = 0.58 * dt;
        this.gameState.moveProbeBy(dx / len * speed, dy / len * speed);
      }
    }
    update(_time, deltaMs) {
      const dt = Math.min(deltaMs / 1e3, 0.05);
      this.pollKeyboardAndGamepad(dt);
      this.gameState.step(dt);
      const { width, height } = this.scale;
      if (width <= 0 || height <= 0) return;
      const minDim = Math.min(width, height);
      const px = this.gameState.probe.x * width;
      const py = this.gameState.probe.y * height + Math.sin(_time * 4e-3) * 5;
      this.probeSprite.setPosition(px, py);
      this.probeSprite.setVisible(this.gameState.screen !== "title");
      const activeIds = /* @__PURE__ */ new Set();
      const baseCloudScale = import_phaser.default.Math.Clamp(minDim * 0.24 / 256, 0.28, 0.56);
      for (const cloud of this.gameState.clouds) {
        activeIds.add(cloud.id);
        let sp = this.cloudSprites.get(cloud.id);
        if (!sp) {
          sp = this.add.image(cloud.x * width, cloud.y * height, cloud.state === "condensing" ? "rain_cloud" : "vapor_cloud").setOrigin(0.5, 0.5).setDepth(4);
          this.cloudSprites.set(cloud.id, sp);
        }
        const desiredTex = cloud.state === "condensing" ? "rain_cloud" : "vapor_cloud";
        if (sp.texture.key !== desiredTex) {
          sp.setTexture(desiredTex);
        }
        sp.setPosition(cloud.x * width, cloud.y * height);
        sp.setScale(baseCloudScale * cloud.scale);
        if (cloud.guidedGlow > 0.05) {
          sp.setTint(16773570);
        } else if (cloud.state === "evaporated") {
          sp.setTint(16743762);
        } else {
          sp.clearTint();
        }
      }
      for (const [id, sp] of this.cloudSprites.entries()) {
        if (!activeIds.has(id)) {
          sp.destroy();
          this.cloudSprites.delete(id);
        }
      }
      const g = this.fxGraphics;
      g.clear();
      const termX = width * 0.5;
      const surgeHeat = this.gameState.thermalSurgeActive ? 1 : 0;
      const termColor = surgeHeat ? 16734763 : 16757575;
      g.fillStyle(termColor, surgeHeat ? 0.16 : 0.08);
      g.fillRect(termX - width * 0.045, 0, width * 0.09, height);
      g.lineStyle(2, surgeHeat ? 16740419 : 16769162, 0.55);
      g.beginPath();
      g.moveTo(termX, 0);
      g.lineTo(termX, height);
      g.strokePath();
      const windSpeedMult = this.gameState.thermalSurgeActive ? 1.7 : 1;
      for (const w of this.windStreaks) {
        w.x += w.speed * windSpeedMult * dt;
        if (w.x > 1.15) {
          w.x = -0.12;
          w.y = 0.08 + Math.random() * 0.78;
        }
        g.lineStyle(2, w.color, w.alpha);
        g.beginPath();
        g.moveTo(w.x * width, w.y * height);
        g.lineTo(w.x * width + w.len, w.y * height);
        g.strokePath();
      }
      if (this.gameState.screen === "playing") {
        g.fillStyle(6088959, 0.11);
        g.beginPath();
        g.moveTo(px + 12, py + 12);
        g.lineTo(px + 92, py + 110);
        g.lineTo(px - 28, py + 110);
        g.closePath();
        g.fillPath();
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life -= dt;
        if (s.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const alpha = Math.min(1, s.life / (s.maxLife * 0.5));
        g.lineStyle(s.size, s.color, alpha);
        g.beginPath();
        g.moveTo(s.x, s.y);
        g.lineTo(s.x - s.vx * 0.055, s.y - s.vy * 0.055);
        g.strokePath();
        g.fillStyle(16774604, alpha);
        g.fillCircle(s.x, s.y, s.size * 0.55);
      }
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.radius += (r.maxRadius - r.radius) * Math.min(1, dt * 4.5) + 45 * dt;
        r.alpha -= dt * 1.15;
        if (r.alpha <= 0 || r.radius >= r.maxRadius) {
          this.rings.splice(i, 1);
          continue;
        }
        g.lineStyle(3, r.color, Math.max(0, r.alpha));
        g.strokeCircle(r.x, r.y, r.radius);
      }
      if (this.flareFlash > 0 || this.gameState.solarFlareActive) {
        if (this.flareFlash > 0) this.flareFlash = Math.max(0, this.flareFlash - dt * 1.4);
        const pulse = this.gameState.solarFlareActive ? 0.09 + 0.05 * Math.sin(_time * 0.012) : 0;
        g.fillStyle(16769162, Math.min(0.45, this.flareFlash * 0.35 + pulse));
        g.fillRect(0, 0, width, height);
      }
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    state;
    audio;
    toastTimer = null;
    morningButtons = /* @__PURE__ */ new Map();
    eveningLinesBuilt = false;
    // DOM Elements
    titleOverlay = document.getElementById("title-overlay");
    topHud = document.getElementById("top-hud");
    zoneStrip = document.getElementById("zone-strip");
    bottomConsole = document.getElementById("bottom-console");
    statusToast = document.getElementById("status-toast");
    hudPhase = document.getElementById("hud-phase");
    hudDetections = document.getElementById("hud-detections");
    hudTemp = document.getElementById("hud-temp");
    hudSignalText = document.getElementById("hud-signal-text");
    hudSignalBar = document.getElementById("hud-signal-bar");
    hudScore = document.getElementById("hud-score");
    consoleHint = document.getElementById("console-hint");
    spectrumEvening = document.getElementById("spectrum-evening");
    spectrumMorning = document.getElementById("spectrum-morning");
    eveningBands = document.getElementById("evening-bands");
    morningBands = document.getElementById("morning-bands");
    prismCard = document.getElementById("prism-card");
    prismStatus = document.getElementById("prism-status");
    prismSlider = document.getElementById("prism-slider");
    ventCard = document.getElementById("vent-card");
    ventStatus = document.getElementById("vent-status");
    btnCoolVent = document.getElementById("btn-cool-vent");
    btnWindPulse = document.getElementById("btn-wind-pulse");
    btnStart = document.getElementById("btn-start");
    btnTitleGlossary = document.getElementById("btn-title-glossary");
    btnGlossary = document.getElementById("btn-glossary");
    btnMute = document.getElementById("btn-mute");
    eduModal = document.getElementById("edu-modal");
    eduTag = document.getElementById("edu-tag");
    eduTitle = document.getElementById("edu-title");
    eduBody = document.getElementById("edu-body");
    eduVocab = document.getElementById("edu-vocab");
    btnEduSkip = document.getElementById("btn-edu-skip");
    btnEduNext = document.getElementById("btn-edu-next");
    glossaryModal = document.getElementById("glossary-modal");
    glossaryList = document.getElementById("glossary-list");
    btnGlossaryClose = document.getElementById("btn-glossary-close");
    endModal = document.getElementById("end-modal");
    endTag = document.getElementById("end-tag");
    endTitle = document.getElementById("end-title");
    endBody = document.getElementById("end-body");
    endDetections = document.getElementById("end-detections");
    endClouds = document.getElementById("end-clouds");
    endFlares = document.getElementById("end-flares");
    endScore = document.getElementById("end-score");
    btnSandbox = document.getElementById("btn-sandbox");
    btnRestart = document.getElementById("btn-restart");
    constructor(state, audio) {
      this.state = state;
      this.audio = audio;
      this.populateGlossary();
      this.buildSpectra();
      this.bindControls();
      this.bindEvents();
      this.render();
    }
    populateGlossary() {
      this.glossaryList.innerHTML = "";
      for (const entry of GLOSSARY_ENTRIES) {
        const div = document.createElement("div");
        div.className = "glossary-item";
        div.innerHTML = `<div class="glossary-term">${entry.term}</div><div class="glossary-def">${entry.definition}</div>`;
        this.glossaryList.appendChild(div);
      }
    }
    buildSpectra() {
      if (this.eveningLinesBuilt) return;
      this.eveningLinesBuilt = true;
      this.eveningBands.innerHTML = "";
      this.morningBands.innerHTML = "";
      this.morningButtons.clear();
      for (const line of this.state.lines) {
        const evEl = document.createElement("div");
        evEl.className = "spec-line-btn";
        evEl.style.left = `${line.positionPct}%`;
        evEl.style.pointerEvents = "none";
        evEl.innerHTML = `<div class="spec-line-bar"></div><span class="spec-line-tag">${line.element} ${line.wavelengthNm}</span>`;
        this.eveningBands.appendChild(evEl);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "spec-line-btn";
        btn.style.left = `${line.positionPct}%`;
        btn.setAttribute("aria-label", `${line.element} ${line.wavelengthNm} nanometers morning spectral line`);
        btn.innerHTML = `<div class="spec-line-bar"></div><span class="spec-line-tag">${line.element}</span>`;
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.state.clickSpectralLine(line.id);
        });
        this.morningBands.appendChild(btn);
        this.morningButtons.set(line.id, btn);
      }
    }
    bindControls() {
      this.btnStart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("click");
        this.state.startNewGame(false);
      });
      this.btnTitleGlossary.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("click");
        this.openGlossary();
      });
      this.btnGlossary.addEventListener("click", () => {
        this.audio.play("click");
        this.openGlossary();
      });
      this.btnGlossaryClose.addEventListener("click", () => {
        this.audio.play("click");
        this.glossaryModal.classList.add("hidden");
        this.state.setGlossaryOpen(false);
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "Sound: Off" : "Sound: On";
      });
      this.btnEduNext.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.state.advancePopup();
      });
      this.btnEduSkip.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.state.skipTutorial();
      });
      this.prismSlider.addEventListener("input", () => {
        this.audio.unlockAndStartBgm();
        this.state.setPrismUserPos(Number(this.prismSlider.value));
      });
      this.btnCoolVent.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.state.activateThermalVent();
      });
      this.btnWindPulse.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.state.triggerWindPulse();
      });
      this.btnSandbox.addEventListener("click", () => {
        this.audio.play("click");
        this.endModal.classList.add("hidden");
        this.state.continueSandbox();
      });
      this.btnRestart.addEventListener("click", () => {
        this.audio.play("click");
        this.endModal.classList.add("hidden");
        this.state.startNewGame(true);
      });
      window.addEventListener("keydown", (e) => {
        if (this.state.screen !== "playing") return;
        if (this.state.activePopup) {
          if (e.code === "Enter" || e.code === "Space") {
            e.preventDefault();
            this.state.advancePopup();
          }
          return;
        }
        if (this.state.glossaryOpen) {
          if (e.code === "Escape") {
            this.glossaryModal.classList.add("hidden");
            this.state.setGlossaryOpen(false);
          }
          return;
        }
        if (e.code === "Space") {
          e.preventDefault();
          this.state.triggerWindPulse();
        } else if (e.code === "KeyC") {
          this.state.activateThermalVent();
        } else if (e.code === "KeyQ") {
          this.state.nudgePrism(-14);
        } else if (e.code === "KeyE") {
          this.state.nudgePrism(14);
        } else if (e.key === "1") {
          this.state.clickSpectralLine("fe-438");
        } else if (e.key === "2") {
          this.state.clickSpectralLine("fe-527");
        } else if (e.key === "3") {
          this.state.clickSpectralLine("fe-619");
        } else if (e.key === "4") {
          this.state.clickSpectralLine("fe-649");
        }
      });
    }
    bindEvents() {
      this.state.on("stateChanged", () => this.render());
      this.state.on("toast", (msg, tone) => this.showToast(msg, tone));
      this.state.on("popup", (popup) => this.renderPopup(popup));
      this.state.on("sfx", (name) => this.audio.play(name));
    }
    openGlossary() {
      this.state.setGlossaryOpen(true);
      this.glossaryModal.classList.remove("hidden");
    }
    showToast(msg, tone) {
      this.statusToast.textContent = msg;
      this.statusToast.className = `visible ${tone}`;
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.statusToast.classList.remove("visible");
      }, 3200);
    }
    renderPopup(popup) {
      if (!popup) {
        this.eduModal.classList.add("hidden");
        return;
      }
      this.eduTag.textContent = popup.tag;
      this.eduTitle.textContent = popup.title;
      this.eduBody.textContent = popup.body;
      this.eduVocab.innerHTML = `<strong>Key Term \u2014 ${popup.vocabTerm}:</strong> ${popup.vocabDef}`;
      if (popup.isTutorial) {
        this.btnEduSkip.classList.remove("hidden");
        this.btnEduNext.textContent = popup.stepIndex === popup.totalSteps ? "Begin Observation!" : "Next Step \u2192";
      } else {
        this.btnEduSkip.classList.add("hidden");
        this.btnEduNext.textContent = "Got It!";
      }
      this.eduModal.classList.remove("hidden");
    }
    render() {
      const s = this.state;
      const isPlaying = s.screen === "playing";
      const isTitle = s.screen === "title";
      const modalOpen = Boolean(s.activePopup) || s.glossaryOpen || s.screen === "victory" || s.screen === "gameover";
      this.titleOverlay.classList.toggle("hidden", !isTitle || s.glossaryOpen);
      this.topHud.classList.toggle("hidden", isTitle || modalOpen);
      this.zoneStrip.classList.toggle("hidden", !isPlaying || modalOpen);
      this.bottomConsole.classList.toggle("hidden", isTitle || modalOpen);
      this.hudPhase.textContent = s.sandboxMode ? "Free" : `${s.phase} / 3`;
      this.hudDetections.textContent = s.sandboxMode ? `${s.detections}` : `${s.detections} / ${s.targetDetections}`;
      const tempStr = `${Math.round(s.terminatorTempC).toLocaleString()}\xB0C`;
      this.hudTemp.textContent = tempStr;
      this.hudTemp.className = `hud-value ${s.terminatorTempC > 2050 ? "danger" : "amber"}`;
      const zoneTerm = document.getElementById("zone-term-tag");
      if (zoneTerm) {
        zoneTerm.textContent = `Evening Terminator \xB7 ${tempStr}`;
      }
      const sig = Math.round(s.signal);
      this.hudSignalText.textContent = `${sig}%`;
      this.hudSignalText.className = `hud-value ${sig < 35 ? "danger" : "cyan"}`;
      this.hudSignalBar.style.width = `${sig}%`;
      this.hudScore.textContent = Math.round(s.score).toLocaleString();
      this.btnMute.textContent = this.audio.isMuted() ? "Sound: Off" : "Sound: On";
      const prismErr = s.getPrismError();
      const drifted = s.solarFlareActive && !s.isPrismAligned();
      this.spectrumEvening.classList.toggle("drifted", drifted);
      this.spectrumMorning.classList.toggle("drifted", drifted);
      const shiftPx = drifted ? prismErr * 0.42 : 0;
      this.eveningBands.style.transform = `translateX(${shiftPx}px)`;
      this.morningBands.style.transform = `translateX(${shiftPx}px)`;
      let activeDisappearingCount = 0;
      for (const line of s.lines) {
        const btn = this.morningButtons.get(line.id);
        if (!btn) continue;
        btn.classList.toggle("disappearing", line.disappearing);
        btn.classList.toggle("caught", line.caughtFlash > 0);
        if (line.disappearing) activeDisappearingCount++;
      }
      const isTouch = window.matchMedia?.("(pointer: coarse)").matches;
      if (drifted) {
        this.consoleHint.textContent = isTouch ? "SOLAR FLARE: Drag the Prism slider until locked!" : "SOLAR FLARE: Drag Prism slider (or press Q / E) to re-lock!";
      } else if (s.thermalSurgeActive) {
        this.consoleHint.textContent = isTouch ? 'THERMAL SURGE: Tap "Cool Terminator" to restore iron rain!' : 'THERMAL SURGE: Click "Cool Terminator" (or press C) to cool!';
      } else if (activeDisappearingCount > 0) {
        this.consoleHint.textContent = isTouch ? "IRON RAIN DETECTED! Tap the glowing disappearing Fe line below!" : "IRON RAIN DETECTED! Click the glowing disappearing Fe line (or press 1\u20134)!";
      } else {
        this.consoleHint.textContent = isTouch ? "Drag in the sky to steer golden vapor clouds across the terminator!" : "Drag/click sky (or WASD) to steer golden vapor clouds across the terminator!";
      }
      this.prismCard.classList.toggle("alert", drifted);
      this.prismStatus.textContent = drifted ? `Drift: ${prismErr > 0 ? "+" : ""}${Math.round(prismErr)} nm` : "Prism: Locked";
      if (Number(this.prismSlider.value) !== Math.round(s.prismUserPos)) {
        this.prismSlider.value = String(Math.round(s.prismUserPos));
      }
      this.ventCard.classList.toggle("alert", s.thermalSurgeActive);
      this.ventStatus.textContent = s.thermalSurgeActive ? "Thermal: SURGE!" : "Thermal: Optimal";
      this.btnCoolVent.classList.toggle("urgent", s.thermalSurgeActive);
      this.btnCoolVent.disabled = s.coolCooldown > 0;
      this.btnCoolVent.textContent = s.coolCooldown > 0 ? `Cooling (${s.coolCooldown.toFixed(1)}s)` : "Cool Terminator";
      this.btnWindPulse.disabled = s.windPulseCooldown > 0;
      this.btnWindPulse.textContent = s.windPulseCooldown > 0 ? `Charging (${s.windPulseCooldown.toFixed(1)}s)` : "Wind Pulse";
      if (s.screen === "victory" || s.screen === "gameover") {
        const won = s.screen === "victory";
        this.endTag.textContent = won ? "Scientific Discovery Confirmed" : "Observatory Signal Lost";
        this.endTitle.textContent = won ? "WASP-76b Iron-Rain Report Published!" : "Recalibrate & Try Again";
        this.endBody.textContent = won ? "Outstanding work, Exoplanet Spectroscopist! By catching 10 disappearing iron-vapor lines between the Evening and Morning terminators, you proved that 2,400\xB0C dayside iron condenses into molten iron rain across WASP-76b\u2019s 1,500\xB0C nightside!" : "Solar flares and thermal surges overwhelmed the spectrograph signal. Remember to center the Prism slider during flares and cool the terminator during surges!";
        this.endDetections.textContent = `${s.detections}`;
        this.endClouds.textContent = `${s.cloudsCondensed}`;
        this.endFlares.textContent = `${s.flaresCalibrated}`;
        this.endScore.textContent = Math.round(s.score).toLocaleString();
        this.btnSandbox.classList.toggle("hidden", !won);
        this.endModal.classList.remove("hidden");
      } else {
        this.endModal.classList.add("hidden");
      }
    }
  };

  // src/main.ts
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const gameState = new GameState();
    const audio = new GameAudio();
    void audio.init();
    new HudController(gameState, audio);
    const scene = new WaspScene();
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#14070d",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: []
    };
    const phaserGame = new import_phaser2.default.Game(config);
    phaserGame.scene.add("WaspScene", scene, true, { gameState });
    phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    window.game = {
      get state() {
        return gameState.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          gameState.step(dt);
        }
      },
      pause() {
        gameState.paused = true;
        gameState.emit("stateChanged");
      },
      resume() {
        gameState.paused = false;
        gameState.emit("stateChanged");
      },
      startGame() {
        gameState.startNewGame(true);
      },
      triggerSolarFlare() {
        gameState.triggerSolarFlare(true);
      },
      triggerThermalSurge() {
        gameState.triggerThermalSurge(true);
      }
    };
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => void boot());
  } else {
    void boot();
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXBDWHN1NS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL2VkdWNhdGlvbkRhdGEudHMiLCAiLi4vc3JjL2dhbWVTdGF0ZS50cyIsICIuLi9zcmMvc2NlbmVzL1dhc3BTY2VuZS50cyIsICIuLi9zcmMvdWkvSHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgR2FtZUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBHYW1lU3RhdGUgfSBmcm9tICcuL2dhbWVTdGF0ZSc7XG5pbXBvcnQgeyBXYXNwU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9XYXNwU2NlbmUnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vdWkvSHVkQ29udHJvbGxlcic7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIHRyeSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFByb2NlZWQgZXZlbiBpZiBmb250IGxvYWRpbmcgZmFpbHMgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzXG4gIH1cblxuICBjb25zdCBnYW1lU3RhdGUgPSBuZXcgR2FtZVN0YXRlKCk7XG4gIGNvbnN0IGF1ZGlvID0gbmV3IEdhbWVBdWRpbygpO1xuICB2b2lkIGF1ZGlvLmluaXQoKTtcblxuICBuZXcgSHVkQ29udHJvbGxlcihnYW1lU3RhdGUsIGF1ZGlvKTtcblxuICBjb25zdCBzY2VuZSA9IG5ldyBXYXNwU2NlbmUoKTtcblxuICBjb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMTQwNzBkJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbXSxcbiAgfTtcblxuICBjb25zdCBwaGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG4gIHBoYXNlckdhbWUuc2NlbmUuYWRkKCdXYXNwU2NlbmUnLCBzY2VuZSwgdHJ1ZSwgeyBnYW1lU3RhdGUgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIHBoYXNlckdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgJiBkZWJ1Z2dpbmdcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIGdhbWVTdGF0ZS5nZXRTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgZ2FtZVN0YXRlLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBnYW1lU3RhdGUucGF1c2VkID0gdHJ1ZTtcbiAgICAgIGdhbWVTdGF0ZS5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGdhbWVTdGF0ZS5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIGdhbWVTdGF0ZS5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIGdhbWVTdGF0ZS5zdGFydE5ld0dhbWUodHJ1ZSk7XG4gICAgfSxcbiAgICB0cmlnZ2VyU29sYXJGbGFyZSgpIHtcbiAgICAgIGdhbWVTdGF0ZS50cmlnZ2VyU29sYXJGbGFyZSh0cnVlKTtcbiAgICB9LFxuICAgIHRyaWdnZXJUaGVybWFsU3VyZ2UoKSB7XG4gICAgICBnYW1lU3RhdGUudHJpZ2dlclRoZXJtYWxTdXJnZSh0cnVlKTtcbiAgICB9LFxuICB9O1xufVxuXG5pZiAoZG9jdW1lbnQucmVhZHlTdGF0ZSA9PT0gJ2xvYWRpbmcnKSB7XG4gIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ0RPTUNvbnRlbnRMb2FkZWQnLCAoKSA9PiB2b2lkIGJvb3QoKSk7XG59IGVsc2Uge1xuICB2b2lkIGJvb3QoKTtcbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IFRSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV93YXNwNzZiLm1wMycsXG4gIGNoaW1lOiAnYXNzZXRzL2F1ZGlvL2NoaW1lX3Jlc29uYW5jZS53YXYnLFxuICByYWluOiAnYXNzZXRzL2F1ZGlvL2lyb25fcmFpbl9zcGFyay53YXYnLFxuICBwcmlzbTogJ2Fzc2V0cy9hdWRpby9wcmlzbV9jYWxpYnJhdGUud2F2JyxcbiAgZmxhcmU6ICdhc3NldHMvYXVkaW8vc29sYXJfZmxhcmUud2F2JyxcbiAgc3VyZ2U6ICdhc3NldHMvYXVkaW8vdGhlcm1hbF9zdXJnZS53YXYnLFxuICBjbGljazogJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnLFxuICBndWlkZTogJ2Fzc2V0cy9hdWRpby92YXBvcl9ndWlkZS53YXYnLFxuICBlcnJvcjogJ2Fzc2V0cy9hdWRpby9lcnJvcl9idXp6LndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgR2FtZUF1ZGlvIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICd3YXNwNzZiX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNTUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoVFJBQ0tTKTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5KGtleToga2V5b2YgdHlwZW9mIFRSQUNLUywgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyByYXRlPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXIgfSk6IHZvaWQge1xuICAgIGlmIChrZXkgPT09ICdiZ20nKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoa2V5LCBvcHRzKTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCB7IEVkdVBvcHVwLCBHbG9zc2FyeUVudHJ5IH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogRWR1UG9wdXBbXSA9IFtcbiAge1xuICAgIGlkOiAndHV0LTEnLFxuICAgIHRhZzogJ0ludGVyYWN0aXZlIFR1dG9yaWFsIFx1MDBCNyBTdGVwIDEgb2YgNCcsXG4gICAgdGl0bGU6ICdXZWxjb21lIHRvIFdBU1AtNzZiIScsXG4gICAgYm9keTpcbiAgICAgICdZb3UgYXJlIGFuIEV4b3BsYW5ldCBTcGVjdHJvc2NvcGlzdCBzdHVkeWluZyBXQVNQLTc2YiwgYW4gdWx0cmEtaG90IGdpYW50IHBsYW5ldCBvcmJpdGluZyBzdXBlciBjbG9zZSB0byBpdHMgc3Rhci4gJyArXG4gICAgICAnSXRzIERheXNpZGUgKGxlZnQpIHJvYXN0cyBhdCAyLDQwMFx1MDBCMENcdTIwMTRob3QgZW5vdWdoIHRvIHR1cm4gc29saWQgaXJvbiBpbnRvIGdsb3dpbmcgZ2FzISBGaWVyY2Ugd2luZHMgYmxvdyB0aGF0IGlyb24gdmFwb3IgYWNyb3NzIHRoZSB0d2lsaWdodCBFdmVuaW5nIFRlcm1pbmF0b3IgaW50byB0aGUgY29vbGVyIDEsNTAwXHUwMEIwQyBOaWdodHNpZGUgKHJpZ2h0KS4nLFxuICAgIHZvY2FiVGVybTogJ1RpZGFsbHkgTG9ja2VkJyxcbiAgICB2b2NhYkRlZjpcbiAgICAgICdBIHBsYW5ldCB0aGF0IGFsd2F5cyBzaG93cyB0aGUgZXhhY3Qgc2FtZSBmYWNlIHRvIGl0cyBzdGFyLCBjcmVhdGluZyBhIHBlcm1hbmVudCBzY29yY2hpbmcgRGF5c2lkZSBhbmQgYSBwZXJtYW5lbnQgZGFyayBOaWdodHNpZGUuJyxcbiAgICBpc1R1dG9yaWFsOiB0cnVlLFxuICAgIHN0ZXBJbmRleDogMSxcbiAgICB0b3RhbFN0ZXBzOiA0LFxuICB9LFxuICB7XG4gICAgaWQ6ICd0dXQtMicsXG4gICAgdGFnOiAnSW50ZXJhY3RpdmUgVHV0b3JpYWwgXHUwMEI3IFN0ZXAgMiBvZiA0JyxcbiAgICB0aXRsZTogJ0d1aWRlIElyb24gVmFwb3IgQWNyb3NzIHRoZSBUZXJtaW5hdG9yJyxcbiAgICBib2R5OlxuICAgICAgJ01vdmUgeW91ciBTcGVjdHJvZ3JhcGggUHJvYmUgYnkgZHJhZ2dpbmcgb3IgY2xpY2tpbmcgaW4gdGhlIHNreSAob3IgdXNpbmcgV0FTRCAvIEFycm93IGtleXMpLiAnICtcbiAgICAgICdTdGVlciBnbG93aW5nIGdvbGRlbiBpcm9uLXZhcG9yIGNsb3VkcyBpbnRvIHRoZSBjZW50ZXIgVHdpbGlnaHQgVGVybWluYXRvciB6b25lLCBvciBwcmVzcyBXaW5kIFB1bHNlIChTcGFjZSkgdG8gYm9vc3QgdGhlbSBpbnRvIHRoZSBjcmltc29uIE5pZ2h0c2lkZSBzbyB0aGV5IGNvbmRlbnNlIGludG8gbW9sdGVuIGlyb24gcmFpbiEnLFxuICAgIHZvY2FiVGVybTogJ1Rlcm1pbmF0b3IgJiBDb25kZW5zYXRpb24nLFxuICAgIHZvY2FiRGVmOlxuICAgICAgJ1RoZSBUZXJtaW5hdG9yIGlzIHRoZSB0d2lsaWdodCBib3JkZXIgYmV0d2VlbiBkYXkgYW5kIG5pZ2h0LiBDb25kZW5zYXRpb24gaGFwcGVucyB3aGVuIGhvdCBnYXMgY29vbHMgZG93biBhbmQgdHVybnMgYmFjayBpbnRvIGxpcXVpZCBkcm9wbGV0c1x1MjAxNGhlcmUsIGxpdGVyYWwgcmFpbiBvZiBtb2x0ZW4gaXJvbiEnLFxuICAgIGlzVHV0b3JpYWw6IHRydWUsXG4gICAgc3RlcEluZGV4OiAyLFxuICAgIHRvdGFsU3RlcHM6IDQsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3R1dC0zJyxcbiAgICB0YWc6ICdJbnRlcmFjdGl2ZSBUdXRvcmlhbCBcdTAwQjcgU3RlcCAzIG9mIDQnLFxuICAgIHRpdGxlOiAnQ2F0Y2ggRGlzYXBwZWFyaW5nIElyb24gU3BlY3RyYWwgTGluZXMnLFxuICAgIGJvZHk6XG4gICAgICAnV2F0Y2ggdGhlIEFic29ycHRpb24gU3BlY3RyYSBjb25zb2xlIGF0IHRoZSBib3R0b20uIEV2ZXJ5IGVsZW1lbnQgbGVhdmVzIGRhcmsgYmFyY29kZS1saWtlIGxpbmVzIGluIHN0YXJsaWdodC4gJyArXG4gICAgICAnV2hlbiBpcm9uIGNvbmRlbnNlcyBpbnRvIHJhaW4gb3Zlcm5pZ2h0LCB0aGUgSXJvbiAoRmUpIGxpbmVzIGdsb3cgYW5kIHZhbmlzaCBvbiB0aGUgTU9STklORyBzcGVjdHJ1bSB3aGlsZSBTb2RpdW0gKE5hKSBzdGF5cyBwdXQhIENsaWNrIG9yIHRhcCBhbnkgZ2xvd2luZyBkaXNhcHBlYXJpbmcgRmUgbGluZSAob3IgcHJlc3Mga2V5cyAxXHUyMDEzNCkgdG8gbG9nIHlvdXIgZGlzY292ZXJ5IGFuZCB0cmlnZ2VyIGEgUmVzb25hbmNlIENoaW1lLicsXG4gICAgdm9jYWJUZXJtOiAnQWJzb3JwdGlvbiBTcGVjdHJ1bScsXG4gICAgdm9jYWJEZWY6XG4gICAgICAnQSByYWluYm93IG9mIHN0YXJsaWdodCB3aXRoIGRhcmsgdmVydGljYWwgbGluZXMgd2hlcmUgYXRvbXMgaW4gYSBwbGFuZXRcdTIwMTlzIGF0bW9zcGhlcmUgYWJzb3JiIHNwZWNpZmljIGNvbG9ycy4gTWlzc2luZyBsaW5lcyB0ZWxsIHNjaWVudGlzdHMgd2hpY2ggZ2FzZXMgcmFpbmVkIG91dCBvZiB0aGUgc2t5IScsXG4gICAgaXNUdXRvcmlhbDogdHJ1ZSxcbiAgICBzdGVwSW5kZXg6IDMsXG4gICAgdG90YWxTdGVwczogNCxcbiAgfSxcbiAge1xuICAgIGlkOiAndHV0LTQnLFxuICAgIHRhZzogJ0ludGVyYWN0aXZlIFR1dG9yaWFsIFx1MDBCNyBTdGVwIDQgb2YgNCcsXG4gICAgdGl0bGU6ICdSZWFsIE9ic2VydmF0b3J5IFRvb2xzOiBQcmlzbXMgJiBDb29saW5nJyxcbiAgICBib2R5OlxuICAgICAgJ0FzIHlvdXIgbWlzc2lvbiBwcm9ncmVzc2VzLCBXQVNQLTc2XHUyMDE5cyBzdGFyIHdpbGwgdHJpZ2dlciBQZWFrIFNvbGFyIEZsYXJlcyAoZHJhZyB0aGUgUHJpc20gc2xpZGVyIGJhY2sgdG8gY2VudGVyIHRvIHJlLWxvY2sgb3B0aWNzKSBhbmQgVGhlcm1hbCBTdXJnZXMgKGhpdCBDb29sIFRlcm1pbmF0b3IgdG8ga2VlcCBpcm9uIGNvbmRlbnNpbmcpLiAnICtcbiAgICAgICdDYXRjaCAxMCBkaXNhcHBlYXJpbmcgRmUgbGluZXMgdG8gcHVibGlzaCB5b3VyIFdBU1AtNzZiIERpc2NvdmVyeSBSZXBvcnQuIFJlYWR5IHRvIG9ic2VydmU/JyxcbiAgICB2b2NhYlRlcm06ICdTcGVjdHJvZ3JhcGggUHJpc20nLFxuICAgIHZvY2FiRGVmOlxuICAgICAgJ0EgcHJlY2lzaW9uIGNyeXN0YWwgdGhhdCBzcGxpdHMgc3RhcmxpZ2h0IGludG8gaXRzIGNvbXBvbmVudCB3YXZlbGVuZ3RocyBzbyBhc3Ryb25vbWVycyBjYW4gaWRlbnRpZnkgY2hlbWljYWwgZWxlbWVudHMgZnJvbSBodW5kcmVkcyBvZiBsaWdodC15ZWFycyBhd2F5LicsXG4gICAgaXNUdXRvcmlhbDogdHJ1ZSxcbiAgICBzdGVwSW5kZXg6IDQsXG4gICAgdG90YWxTdGVwczogNCxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBFVkVOVF9FWFBMQU5BVElPTlM6IFJlY29yZDxzdHJpbmcsIEVkdVBvcHVwPiA9IHtcbiAgZmlyc3RSYWluOiB7XG4gICAgaWQ6ICdldnQtZmlyc3QtcmFpbicsXG4gICAgdGFnOiAnTmV3IFBoZW5vbWVub24gRGV0ZWN0ZWQnLFxuICAgIHRpdGxlOiAnTW9sdGVuIElyb24gUmFpbnN0b3JtIScsXG4gICAgYm9keTpcbiAgICAgICdZb3VyIHZhcG9yIGNsb3VkIGNvb2xlZCBiZWxvdyAyLDAwMFx1MDBCMEMgYWZ0ZXIgY3Jvc3NpbmcgdGhlIEV2ZW5pbmcgVGVybWluYXRvciEgJyArXG4gICAgICAnVGhlIGdhc2VvdXMgaXJvbiBpcyBub3cgY29uZGVuc2luZyBpbnRvIGxpcXVpZCBtb2x0ZW4gaXJvbiBkcm9wbGV0cyB0aGF0IGZhbGwgaW50byB0aGUgZGVlcCBjcmltc29uIG5pZ2h0c2lkZS4gTG9vayBkb3duIGF0IHRoZSBNT1JOSU5HIHNwZWN0cnVtXHUyMDE0YW4gSXJvbiAoRmUpIGFic29ycHRpb24gbGluZSBpcyBkaXNhcHBlYXJpbmcgcmlnaHQgbm93ISBDbGljayBpdCB0byByZWNvcmQgdGhlIHByb29mIScsXG4gICAgdm9jYWJUZXJtOiAnQ29uZGVuc2F0aW9uIFBvaW50IG9mIElyb24nLFxuICAgIHZvY2FiRGVmOlxuICAgICAgJ0Fyb3VuZCAxLDUwMFx1MDBCMENcdTIwMTMxLDkwMFx1MDBCMEMgaW4gV0FTUC03NmJcdTIwMTlzIHVwcGVyIGF0bW9zcGhlcmUsIGlyb24gZ2FzIGNvb2xzIGVub3VnaCB0byB0dXJuIGludG8gZ2xvd2luZyBsaXF1aWQgZHJvcGxldHMsIGp1c3QgbGlrZSB3YXRlciB2YXBvciB0dXJucyBpbnRvIHJhaW4gb24gRWFydGguJyxcbiAgfSxcbiAgc29sYXJGbGFyZToge1xuICAgIGlkOiAnZXZ0LXNvbGFyLWZsYXJlJyxcbiAgICB0YWc6ICdTcGFjZSBXZWF0aGVyIEFsZXJ0IFx1MDBCNyBOZXcgU3lzdGVtJyxcbiAgICB0aXRsZTogJ1BlYWsgU29sYXIgRmxhcmUgXHUyMDE0IFJlY2FsaWJyYXRlIFByaXNtIScsXG4gICAgYm9keTpcbiAgICAgICdUaGUgaG9zdCBzdGFyIFdBU1AtNzYganVzdCBlcnVwdGVkIHdpdGggYSBidXJzdCBvZiBoaWdoLWVuZXJneSByYWRpYXRpb24hICcgK1xuICAgICAgJ1RoaXMgZWxlY3Ryb21hZ25ldGljIHN1cmdlIGhhcyBzaGlmdGVkIHlvdXIgc3BlY3Ryb2dyYXBoXHUyMDE5cyBvcHRpY2FsIGFsaWdubWVudCwgYmx1cnJpbmcgdGhlIGFic29ycHRpb24gbGluZXMuIERyYWcgdGhlIFByaXNtIENhbGlicmF0aW9uIHNsaWRlciAob3IgcHJlc3MgUSAvIEUpIHVudGlsIHRoZSBwcmlzbSBsb2NrcyBiYWNrIHRvIDAgbm0hJyxcbiAgICB2b2NhYlRlcm06ICdPcHRpY2FsIFdhdmVsZW5ndGggRHJpZnQnLFxuICAgIHZvY2FiRGVmOlxuICAgICAgJ1doZW4gaW50ZW5zZSBoZWF0IG9yIHJhZGlhdGlvbiBudWRnZXMgYSB0ZWxlc2NvcGVcdTIwMTlzIG1pcnJvcnMgYW5kIHByaXNtcyBieSBldmVuIGEgaGFpclx1MjAxOXMgd2lkdGgsIHNwZWN0cmFsIGxpbmVzIHNoaWZ0IHNpZGV3YXlzIGFuZCBtdXN0IGJlIHJlY2FsaWJyYXRlZC4nLFxuICB9LFxuICB0aGVybWFsU3VyZ2U6IHtcbiAgICBpZDogJ2V2dC10aGVybWFsLXN1cmdlJyxcbiAgICB0YWc6ICdBdG1vc3BoZXJpYyBFdmVudCBcdTAwQjcgTmV3IFN5c3RlbScsXG4gICAgdGl0bGU6ICdUaGVybWFsIFN1cmdlIEFjcm9zcyB0aGUgVGVybWluYXRvciEnLFxuICAgIGJvZHk6XG4gICAgICAnQSBzdXBlcnNvbmljIGhlYXQgd2F2ZSBmcm9tIHRoZSAyLDQwMFx1MDBCMEMgZGF5c2lkZSBpcyBmbG9vZGluZyBhY3Jvc3MgdGhlIEV2ZW5pbmcgVGVybWluYXRvciEgJyArXG4gICAgICAnSWYgdGhlIHRlcm1pbmF0b3IgcmlzZXMgYWJvdmUgMiwwNTBcdTAwQjBDLCBpcm9uIHZhcG9yIHN0YXlzIGdhcyBhbmQgcmVmdXNlcyB0byByYWluLiBDbGljayB0aGUgXCJDb29sIFRlcm1pbmF0b3JcIiBidXR0b24gKG9yIHByZXNzIEMpIHRvIGVuZ2FnZSB0aGUgcmFkaWF0aXZlIGNvb2xpbmcgc2h1bnQgYW5kIGJyaW5nIHRlbXBlcmF0dXJlcyBiYWNrIGludG8gdGhlIGlyb24tcmFpbiB6b25lIScsXG4gICAgdm9jYWJUZXJtOiAnVGhlcm1hbCBTdXJnZScsXG4gICAgdm9jYWJEZWY6XG4gICAgICAnQSByYXBpZCBzcGlrZSBpbiBhdG1vc3BoZXJpYyB0ZW1wZXJhdHVyZSBjYXVzZWQgYnkgdmlvbGVudCBlcXVhdG9yaWFsIGpldC1zdHJlYW0gd2luZHMgY2Fycnlpbmcgc3VwZXJoZWF0ZWQgZGF5c2lkZSBnYXMgdG93YXJkIHRoZSBuaWdodHNpZGUuJyxcbiAgfSxcbiAgcmVzb25hbmNlTWlsZXN0b25lOiB7XG4gICAgaWQ6ICdldnQtcmVzb25hbmNlJyxcbiAgICB0YWc6ICdTY2llbnRpZmljIE1pbGVzdG9uZScsXG4gICAgdGl0bGU6ICdSZXNvbmFuY2UgQ2hpbWUgJiBQaGFzZSBBZHZhbmNlIScsXG4gICAgYm9keTpcbiAgICAgICdFeGNlbGxlbnQgc3BlY3Ryb3Njb3B5ISBCeSBjb21wYXJpbmcgRXZlbmluZyB2ZXJzdXMgTW9ybmluZyBhYnNvcnB0aW9uIGxpbmVzLCB5b3UgY29uZmlybWVkIGlyb24gaXMgdmFuaXNoaW5nIG92ZXJuaWdodCBhY3Jvc3MgV0FTUC03NmJcdTIwMTlzIHRlcm1pbmF0b3JcdTIwMTRqdXN0IGxpa2UgcmVhbCBhc3Ryb25vbWVycyBkaXNjb3ZlcmVkIHVzaW5nIHRoZSBFU1BSRVNTTyBzcGVjdHJvZ3JhcGggaW4gQ2hpbGUhJyxcbiAgICB2b2NhYlRlcm06ICdUcmFuc21pc3Npb24gU3BlY3Ryb3Njb3B5JyxcbiAgICB2b2NhYkRlZjpcbiAgICAgICdTdHVkeWluZyBzdGFybGlnaHQgdGhhdCBmaWx0ZXJzIHRocm91Z2ggdGhlIHRoaW4gcmluZyBvZiBhbiBleG9wbGFuZXRcdTIwMTlzIGF0bW9zcGhlcmUgYXMgdGhlIHBsYW5ldCBwYXNzZXMgaW4gZnJvbnQgb2YgaXRzIHN0YXIuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWV9FTlRSSUVTOiBHbG9zc2FyeUVudHJ5W10gPSBbXG4gIHtcbiAgICB0ZXJtOiAnV0FTUC03NmIgKFVsdHJhLUhvdCBKdXBpdGVyKScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdBIHJlYWwgZ2FzLWdpYW50IGV4b3BsYW5ldCBhYm91dCA2NDAgbGlnaHQteWVhcnMgYXdheSBpbiB0aGUgY29uc3RlbGxhdGlvbiBQaXNjZXMuIEl0IG9yYml0cyBzbyBjbG9zZSB0byBpdHMgc3RhciB0aGF0IG9uZSB5ZWFyIGxhc3RzIGp1c3QgMS44IEVhcnRoIGRheXMhJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdUaWRhbGx5IExvY2tlZCcsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdXaGVuIGEgcGxhbmV0XHUyMDE5cyByb3RhdGlvbiBtYXRjaGVzIGl0cyBvcmJpdCwgb25lIHNpZGUgZmFjZXMgdGhlIHN0YXIgZm9yZXZlciAocGVybWFuZW50IHNjb3JjaGluZyBEYXkgYXQgfjIsNDAwXHUwMEIwQykgd2hpbGUgdGhlIG9wcG9zaXRlIHNpZGUgZmFjZXMgZGVlcCBzcGFjZSBmb3JldmVyIChwZXJtYW5lbnQgTmlnaHQgYXQgfjEsNTAwXHUwMEIwQykuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdUZXJtaW5hdG9yIChFdmVuaW5nICYgTW9ybmluZyknLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnVGhlIGdsb3dpbmcgdHdpbGlnaHQgYm91bmRhcnkgc2VwYXJhdGluZyBhIHBsYW5ldFx1MjAxOXMgZGF5IGFuZCBuaWdodCBzaWRlcy4gT24gV0FTUC03NmIsIGZlcm9jaW91cyB3aW5kcyBjYXJyeSBpcm9uIHZhcG9yIGFjcm9zcyB0aGUgRXZlbmluZyBUZXJtaW5hdG9yIHdoZXJlIGl0IGNvb2xzIGFuZCByYWlucyBvdXQgYmVmb3JlIHJlYWNoaW5nIHRoZSBNb3JuaW5nIFRlcm1pbmF0b3IuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdBYnNvcnB0aW9uIFNwZWN0cnVtJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0EgcmFpbmJvdyBvZiBzdGFybGlnaHQgY3Jvc3NlZCBieSBkYXJrIHZlcnRpY2FsIGxpbmVzLiBFYWNoIGNoZW1pY2FsIGVsZW1lbnQgKGxpa2UgSXJvbiBcIkZlXCIgb3IgU29kaXVtIFwiTmFcIikgYWJzb3JicyBpdHMgb3duIHVuaXF1ZSBiYXJjb2RlIG9mIHdhdmVsZW5ndGhzLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnQ29uZGVuc2F0aW9uIChNb2x0ZW4gSXJvbiBSYWluKScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdUaGUgcGhhc2UgY2hhbmdlIGZyb20gZ2FzIHRvIGxpcXVpZCBhcyB0ZW1wZXJhdHVyZSBkcm9wcy4gT24gRWFydGgsIHdhdGVyIHZhcG9yIGNvbmRlbnNlcyBpbnRvIHJhaW47IG9uIFdBU1AtNzZiLCBpcm9uIHZhcG9yIGNvbmRlbnNlcyBpbnRvIGdsb3dpbmcgZHJvcGxldHMgb2YgbGlxdWlkIGlyb24hJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdTcGVjdHJvZ3JhcGggUHJpc20nLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQW4gb3B0aWNhbCBpbnN0cnVtZW50IGNvbXBvbmVudCB0aGF0IHNwbGl0cyBpbmNvbWluZyBzdGFybGlnaHQgaW50byBmaW5lIGNvbG9yIHdhdmVsZW5ndGhzLiBEdXJpbmcgc29sYXIgZmxhcmVzLCBhc3Ryb25vbWVycyByZWNhbGlicmF0ZSBvcHRpY3MgdG8ga2VlcCB3YXZlbGVuZ3RoIHJlYWRpbmdzIGV4YWN0LicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnVGhlcm1hbCBTdXJnZScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdBIHN1ZGRlbiB3YXZlIG9mIHNjb3JjaGluZyBkYXlzaWRlIGhlYXQgc3VyZ2luZyBhY3Jvc3MgdGhlIHRlcm1pbmF0b3IuIFdoZW4gdGVtcGVyYXR1cmVzIGV4Y2VlZCB+MiwwNTBcdTAwQjBDLCBpcm9uIHN0YXlzIHZhcG9yaXplZCBpbnN0ZWFkIG9mIGNvbmRlbnNpbmcgaW50byByYWluLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnUmVzb25hbmNlIENoaW1lJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0FuIGFjb3VzdGljIGZlZWRiYWNrIGNoaW1lIHBsYXllZCBieSB5b3VyIG9ic2VydmF0b3J5IGNvbnNvbGUgd2hlbmV2ZXIgYSBkaXNhcHBlYXJpbmcgaXJvbiBzcGVjdHJhbCBsaW5lIGlzIHZlcmlmaWVkIG9yIGEgY29uZGVuc2F0aW9uIG1pbGVzdG9uZSBpcyByZWFjaGVkLicsXG4gIH0sXG5dO1xuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBFVkVOVF9FWFBMQU5BVElPTlMsIFRVVE9SSUFMX1NURVBTIH0gZnJvbSAnLi9lZHVjYXRpb25EYXRhJztcbmltcG9ydCB0eXBlIHsgRWR1UG9wdXAsIEdhbWVTY3JlZW4sIEdhbWVTbmFwc2hvdCwgU3BlY3RyYWxMaW5lLCBWYXBvckNsb3VkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltdWxhdGlvbkV2ZW50cyB7XG4gIHN0YXRlQ2hhbmdlZDogKCkgPT4gdm9pZDtcbiAgdG9hc3Q6IChtc2c6IHN0cmluZywgdG9uZTogJ2luZm8nIHwgJ3dhcm4nIHwgJ3N1Y2Nlc3MnKSA9PiB2b2lkO1xuICBwb3B1cDogKHBvcHVwOiBFZHVQb3B1cCB8IG51bGwpID0+IHZvaWQ7XG4gIHNmeDogKG5hbWU6ICdjaGltZScgfCAncmFpbicgfCAncHJpc20nIHwgJ2ZsYXJlJyB8ICdzdXJnZScgfCAnY2xpY2snIHwgJ2d1aWRlJyB8ICdlcnJvcicpID0+IHZvaWQ7XG4gIHJlc29uYW5jZUJ1cnN0OiAobm9ybVg6IG51bWJlciwgbm9ybVk6IG51bWJlcikgPT4gdm9pZDtcbiAgcmFpblNwYXJrczogKG5vcm1YOiBudW1iZXIsIG5vcm1ZOiBudW1iZXIsIGNvdW50OiBudW1iZXIpID0+IHZvaWQ7XG4gIHdpbmRQdWxzZTogKG5vcm1YOiBudW1iZXIsIG5vcm1ZOiBudW1iZXIpID0+IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNyZWF0ZUluaXRpYWxMaW5lcygpOiBTcGVjdHJhbExpbmVbXSB7XG4gIHJldHVybiBbXG4gICAge1xuICAgICAgaWQ6ICdmZS00MzgnLFxuICAgICAgZWxlbWVudDogJ0ZlJyxcbiAgICAgIHdhdmVsZW5ndGhObTogNDM4LFxuICAgICAgcG9zaXRpb25QY3Q6IDE0LFxuICAgICAgZXZlbmluZ1N0cmVuZ3RoOiAxLFxuICAgICAgbW9ybmluZ1N0cmVuZ3RoOiAwLjkyLFxuICAgICAgZGlzYXBwZWFyaW5nOiBmYWxzZSxcbiAgICAgIGRpc2FwcGVhclRpbWVyOiAwLFxuICAgICAgY2F1Z2h0Rmxhc2g6IDAsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2ZlLTUyNycsXG4gICAgICBlbGVtZW50OiAnRmUnLFxuICAgICAgd2F2ZWxlbmd0aE5tOiA1MjcsXG4gICAgICBwb3NpdGlvblBjdDogMzMsXG4gICAgICBldmVuaW5nU3RyZW5ndGg6IDEsXG4gICAgICBtb3JuaW5nU3RyZW5ndGg6IDAuOTIsXG4gICAgICBkaXNhcHBlYXJpbmc6IGZhbHNlLFxuICAgICAgZGlzYXBwZWFyVGltZXI6IDAsXG4gICAgICBjYXVnaHRGbGFzaDogMCxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAnbmEtNTg5JyxcbiAgICAgIGVsZW1lbnQ6ICdOYScsXG4gICAgICB3YXZlbGVuZ3RoTm06IDU4OSxcbiAgICAgIHBvc2l0aW9uUGN0OiA1MixcbiAgICAgIGV2ZW5pbmdTdHJlbmd0aDogMC45NSxcbiAgICAgIG1vcm5pbmdTdHJlbmd0aDogMC45NSxcbiAgICAgIGRpc2FwcGVhcmluZzogZmFsc2UsXG4gICAgICBkaXNhcHBlYXJUaW1lcjogMCxcbiAgICAgIGNhdWdodEZsYXNoOiAwLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdmZS02MTknLFxuICAgICAgZWxlbWVudDogJ0ZlJyxcbiAgICAgIHdhdmVsZW5ndGhObTogNjE5LFxuICAgICAgcG9zaXRpb25QY3Q6IDcxLFxuICAgICAgZXZlbmluZ1N0cmVuZ3RoOiAxLFxuICAgICAgbW9ybmluZ1N0cmVuZ3RoOiAwLjkyLFxuICAgICAgZGlzYXBwZWFyaW5nOiBmYWxzZSxcbiAgICAgIGRpc2FwcGVhclRpbWVyOiAwLFxuICAgICAgY2F1Z2h0Rmxhc2g6IDAsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ2ZlLTY0OScsXG4gICAgICBlbGVtZW50OiAnRmUnLFxuICAgICAgd2F2ZWxlbmd0aE5tOiA2NDksXG4gICAgICBwb3NpdGlvblBjdDogODgsXG4gICAgICBldmVuaW5nU3RyZW5ndGg6IDEsXG4gICAgICBtb3JuaW5nU3RyZW5ndGg6IDAuOTIsXG4gICAgICBkaXNhcHBlYXJpbmc6IGZhbHNlLFxuICAgICAgZGlzYXBwZWFyVGltZXI6IDAsXG4gICAgICBjYXVnaHRGbGFzaDogMCxcbiAgICB9LFxuICBdO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVN0YXRlIGV4dGVuZHMgRXZlbnRFbWl0dGVyPFNpbXVsYXRpb25FdmVudHM+IHtcbiAgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgc2NvcmUgPSAwO1xuICBwaGFzZSA9IDE7XG4gIGRldGVjdGlvbnMgPSAwO1xuICB0YXJnZXREZXRlY3Rpb25zID0gMTA7XG4gIGNsb3Vkc0NvbmRlbnNlZCA9IDA7XG4gIGZsYXJlc0NhbGlicmF0ZWQgPSAwO1xuICBzdXJnZXNDb29sZWQgPSAwO1xuICBzaWduYWwgPSAxMDA7XG4gIHRlcm1pbmF0b3JUZW1wQyA9IDE3NjA7XG5cbiAgc29sYXJGbGFyZUFjdGl2ZSA9IGZhbHNlO1xuICBwcmlzbURyaWZ0ID0gMDsgLy8gb2Zmc2V0IGFwcGxpZWQgYnkgZmxhcmUgKC03NS4uNzUpXG4gIHByaXNtVXNlclBvcyA9IDA7IC8vIHBsYXllciBzbGlkZXIgY29ycmVjdGlvbiAoLTEwMC4uMTAwKTsgbmV0IGVycm9yID0gcHJpc21EcmlmdCArIHByaXNtVXNlclBvc1xuXG4gIHRoZXJtYWxTdXJnZUFjdGl2ZSA9IGZhbHNlO1xuICBjb29sQ29vbGRvd24gPSAwO1xuICB3aW5kUHVsc2VDb29sZG93biA9IDA7XG5cbiAgc2FuZGJveE1vZGUgPSBmYWxzZTtcbiAgcGF1c2VkID0gZmFsc2U7XG4gIGdsb3NzYXJ5T3BlbiA9IGZhbHNlO1xuXG4gIHR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gIHR1dG9yaWFsSW5kZXggPSAwO1xuICBhY3RpdmVQb3B1cDogRWR1UG9wdXAgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzaG93bkV4cGxhbmF0aW9ucyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuXG4gIC8qKiBQcm9iZSBub3JtYWxpemVkIHBvc2l0aW9uIGluIHNreSAoeDogMC4wOC4uMC45MiwgeTogMC4xNC4uMC43NikgKi9cbiAgcHJvYmUgPSB7IHg6IDAuMzQsIHk6IDAuNDQsIHRhcmdldFg6IDAuMzQsIHRhcmdldFk6IDAuNDQgfTtcblxuICBjbG91ZHM6IFZhcG9yQ2xvdWRbXSA9IFtdO1xuICBsaW5lczogU3BlY3RyYWxMaW5lW10gPSBjcmVhdGVJbml0aWFsTGluZXMoKTtcblxuICBwcml2YXRlIG5leHRDbG91ZElkID0gMTtcbiAgcHJpdmF0ZSBzcGF3blRpbWVyID0gMC44O1xuICBwcml2YXRlIGZsYXJlVGltZXIgPSAxNjtcbiAgcHJpdmF0ZSBzdXJnZVRpbWVyID0gMjQ7XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgbGFzdFVpRW1pdCA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLnNlZWRBbWJpZW50Q2xvdWRzKCk7XG4gIH1cblxuICBwcml2YXRlIHNlZWRBbWJpZW50Q2xvdWRzKCk6IHZvaWQge1xuICAgIHRoaXMuY2xvdWRzID0gW1xuICAgICAge1xuICAgICAgICBpZDogdGhpcy5uZXh0Q2xvdWRJZCsrLFxuICAgICAgICB4OiAwLjE2LFxuICAgICAgICB5OiAwLjM0LFxuICAgICAgICB2eDogMC4wNDIsXG4gICAgICAgIHZ5OiAwLFxuICAgICAgICBzdGF0ZTogJ3ZhcG9yJyxcbiAgICAgICAgc2NhbGU6IDAuOTYsXG4gICAgICAgIGNvbmRlbnNlUHJvZ3Jlc3M6IDAsXG4gICAgICAgIHJhaW5UaW1lcjogMCxcbiAgICAgICAgZ3VpZGVkR2xvdzogMCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiB0aGlzLm5leHRDbG91ZElkKyssXG4gICAgICAgIHg6IDAuNDIsXG4gICAgICAgIHk6IDAuNTYsXG4gICAgICAgIHZ4OiAwLjA0OCxcbiAgICAgICAgdnk6IDAsXG4gICAgICAgIHN0YXRlOiAndmFwb3InLFxuICAgICAgICBzY2FsZTogMS4wNCxcbiAgICAgICAgY29uZGVuc2VQcm9ncmVzczogMCxcbiAgICAgICAgcmFpblRpbWVyOiAwLFxuICAgICAgICBndWlkZWRHbG93OiAwLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6IHRoaXMubmV4dENsb3VkSWQrKyxcbiAgICAgICAgeDogMC43NCxcbiAgICAgICAgeTogMC40MCxcbiAgICAgICAgdng6IDAuMDM2LFxuICAgICAgICB2eTogMCxcbiAgICAgICAgc3RhdGU6ICdjb25kZW5zaW5nJyxcbiAgICAgICAgc2NhbGU6IDEuMCxcbiAgICAgICAgY29uZGVuc2VQcm9ncmVzczogMSxcbiAgICAgICAgcmFpblRpbWVyOiAwLjQsXG4gICAgICAgIGd1aWRlZEdsb3c6IDAsXG4gICAgICB9LFxuICAgIF07XG4gIH1cblxuICBnZXRQcmlzbUVycm9yKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMucHJpc21EcmlmdCArIHRoaXMucHJpc21Vc2VyUG9zO1xuICB9XG5cbiAgaXNQcmlzbUFsaWduZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIE1hdGguYWJzKHRoaXMuZ2V0UHJpc21FcnJvcigpKSA8PSAxNDtcbiAgfVxuXG4gIHN0YXJ0TmV3R2FtZShza2lwVHV0b3JpYWwgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMucGhhc2UgPSAxO1xuICAgIHRoaXMuZGV0ZWN0aW9ucyA9IDA7XG4gICAgdGhpcy5jbG91ZHNDb25kZW5zZWQgPSAwO1xuICAgIHRoaXMuZmxhcmVzQ2FsaWJyYXRlZCA9IDA7XG4gICAgdGhpcy5zdXJnZXNDb29sZWQgPSAwO1xuICAgIHRoaXMuc2lnbmFsID0gMTAwO1xuICAgIHRoaXMudGVybWluYXRvclRlbXBDID0gMTc2MDtcbiAgICB0aGlzLnNvbGFyRmxhcmVBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnByaXNtRHJpZnQgPSAwO1xuICAgIHRoaXMucHJpc21Vc2VyUG9zID0gMDtcbiAgICB0aGlzLnRoZXJtYWxTdXJnZUFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuY29vbENvb2xkb3duID0gMDtcbiAgICB0aGlzLndpbmRQdWxzZUNvb2xkb3duID0gMDtcbiAgICB0aGlzLnNhbmRib3hNb2RlID0gZmFsc2U7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmdsb3NzYXJ5T3BlbiA9IGZhbHNlO1xuICAgIHRoaXMuc2hvd25FeHBsYW5hdGlvbnMuY2xlYXIoKTtcbiAgICB0aGlzLnByb2JlID0geyB4OiAwLjMyLCB5OiAwLjQ0LCB0YXJnZXRYOiAwLjMyLCB0YXJnZXRZOiAwLjQ0IH07XG4gICAgdGhpcy5saW5lcyA9IGNyZWF0ZUluaXRpYWxMaW5lcygpO1xuICAgIHRoaXMuY2xvdWRzID0gW1xuICAgICAge1xuICAgICAgICBpZDogdGhpcy5uZXh0Q2xvdWRJZCsrLFxuICAgICAgICB4OiAwLjIsXG4gICAgICAgIHk6IDAuNDIsXG4gICAgICAgIHZ4OiAwLjA1NSxcbiAgICAgICAgdnk6IDAsXG4gICAgICAgIHN0YXRlOiAndmFwb3InLFxuICAgICAgICBzY2FsZTogMS4wLFxuICAgICAgICBjb25kZW5zZVByb2dyZXNzOiAwLFxuICAgICAgICByYWluVGltZXI6IDAsXG4gICAgICAgIGd1aWRlZEdsb3c6IDAsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogdGhpcy5uZXh0Q2xvdWRJZCsrLFxuICAgICAgICB4OiAwLjM4LFxuICAgICAgICB5OiAwLjU0LFxuICAgICAgICB2eDogMC4wNTgsXG4gICAgICAgIHZ5OiAwLFxuICAgICAgICBzdGF0ZTogJ3ZhcG9yJyxcbiAgICAgICAgc2NhbGU6IDAuOTQsXG4gICAgICAgIGNvbmRlbnNlUHJvZ3Jlc3M6IDAsXG4gICAgICAgIHJhaW5UaW1lcjogMCxcbiAgICAgICAgZ3VpZGVkR2xvdzogMCxcbiAgICAgIH0sXG4gICAgXTtcbiAgICB0aGlzLnNwYXduVGltZXIgPSAyLjI7XG4gICAgdGhpcy5mbGFyZVRpbWVyID0gMTQ7XG4gICAgdGhpcy5zdXJnZVRpbWVyID0gMjA7XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcblxuICAgIGlmICghc2tpcFR1dG9yaWFsKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gdHJ1ZTtcbiAgICAgIHRoaXMudHV0b3JpYWxJbmRleCA9IDA7XG4gICAgICB0aGlzLnNob3dQb3B1cChUVVRPUklBTF9TVEVQU1swXSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHV0b3JpYWxBY3RpdmUgPSBmYWxzZTtcbiAgICAgIHRoaXMuYWN0aXZlUG9wdXAgPSBudWxsO1xuICAgICAgdGhpcy5lbWl0KCdwb3B1cCcsIG51bGwpO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBjb250aW51ZVNhbmRib3goKTogdm9pZCB7XG4gICAgdGhpcy5zYW5kYm94TW9kZSA9IHRydWU7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNpZ25hbCA9IE1hdGgubWF4KHRoaXMuc2lnbmFsLCA4NSk7XG4gICAgdGhpcy5lbWl0KCd0b2FzdCcsICdGcmVlIE9ic2VydmF0aW9uIE1vZGUgYWN0aXZlIFx1MjAxNCBrZWVwIGV4cGxvcmluZyBXQVNQLTc2YiEnLCAnaW5mbycpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBzaG93UG9wdXAocG9wdXA6IEVkdVBvcHVwKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVQb3B1cCA9IHBvcHVwO1xuICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICB0aGlzLmVtaXQoJ3BvcHVwJywgcG9wdXApO1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBhZHZhbmNlUG9wdXAoKTogdm9pZCB7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnY2xpY2snKTtcbiAgICBpZiAodGhpcy50dXRvcmlhbEFjdGl2ZSkge1xuICAgICAgdGhpcy50dXRvcmlhbEluZGV4ICs9IDE7XG4gICAgICBpZiAodGhpcy50dXRvcmlhbEluZGV4IDwgVFVUT1JJQUxfU1RFUFMubGVuZ3RoKSB7XG4gICAgICAgIHRoaXMuc2hvd1BvcHVwKFRVVE9SSUFMX1NURVBTW3RoaXMudHV0b3JpYWxJbmRleF0pO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgfVxuICAgIHRoaXMuYWN0aXZlUG9wdXAgPSBudWxsO1xuICAgIGlmICghdGhpcy5nbG9zc2FyeU9wZW4pIHtcbiAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgncG9wdXAnLCBudWxsKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgc2tpcFR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NsaWNrJyk7XG4gICAgdGhpcy50dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuYWN0aXZlUG9wdXAgPSBudWxsO1xuICAgIGlmICghdGhpcy5nbG9zc2FyeU9wZW4pIHtcbiAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgncG9wdXAnLCBudWxsKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgc2V0R2xvc3NhcnlPcGVuKG9wZW46IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmdsb3NzYXJ5T3BlbiA9IG9wZW47XG4gICAgaWYgKG9wZW4pIHtcbiAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICB9IGVsc2UgaWYgKCF0aGlzLmFjdGl2ZVBvcHVwKSB7XG4gICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgc2V0UHJvYmVUYXJnZXQobm9ybVg6IG51bWJlciwgbm9ybVk6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucHJvYmUudGFyZ2V0WCA9IE1hdGgubWF4KDAuMDgsIE1hdGgubWluKDAuOTIsIG5vcm1YKSk7XG4gICAgdGhpcy5wcm9iZS50YXJnZXRZID0gTWF0aC5tYXgoMC4xNCwgTWF0aC5taW4oMC43Niwgbm9ybVkpKTtcbiAgfVxuXG4gIG1vdmVQcm9iZUJ5KGR4OiBudW1iZXIsIGR5OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNldFByb2JlVGFyZ2V0KHRoaXMucHJvYmUudGFyZ2V0WCArIGR4LCB0aGlzLnByb2JlLnRhcmdldFkgKyBkeSk7XG4gIH1cblxuICB0cmlnZ2VyV2luZFB1bHNlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgaWYgKHRoaXMud2luZFB1bHNlQ29vbGRvd24gPiAwKSByZXR1cm47XG5cbiAgICB0aGlzLndpbmRQdWxzZUNvb2xkb3duID0gMS40O1xuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2d1aWRlJyk7XG4gICAgdGhpcy5lbWl0KCd3aW5kUHVsc2UnLCB0aGlzLnByb2JlLngsIHRoaXMucHJvYmUueSk7XG5cbiAgICBsZXQgYm9vc3RlZCA9IDA7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2xvdWRzKSB7XG4gICAgICBpZiAoYy5zdGF0ZSAhPT0gJ3ZhcG9yJykgY29udGludWU7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChjLnggLSB0aGlzLnByb2JlLngsIGMueSAtIHRoaXMucHJvYmUueSk7XG4gICAgICBpZiAoZGlzdCA8IDAuMzIpIHtcbiAgICAgICAgYy52eCA9IE1hdGgubWluKDAuMjQsIGMudnggKyAwLjExKTtcbiAgICAgICAgYy52eSArPSAoMC40NSAtIGMueSkgKiAwLjE0O1xuICAgICAgICBjLmd1aWRlZEdsb3cgPSAxLjA7XG4gICAgICAgIGJvb3N0ZWQrKztcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoYm9vc3RlZCA+IDApIHtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMTUgKiBib29zdGVkO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIGBKZXQtc3RyZWFtIGJvb3N0ZWQgJHtib29zdGVkfSBpcm9uLXZhcG9yIGNsb3VkJHtib29zdGVkID4gMSA/ICdzJyA6ICcnfSB0b3dhcmQgdGhlIHRlcm1pbmF0b3IhYCwgJ2luZm8nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdNb3ZlIHByb2JlIGNsb3NlciB0byBnb2xkZW4gdmFwb3IgY2xvdWRzIHRvIGd1aWRlIHRoZW0hJywgJ2luZm8nKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHNldFByaXNtVXNlclBvcyh2YWw6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucHJpc21Vc2VyUG9zID0gTWF0aC5tYXgoLTEwMCwgTWF0aC5taW4oMTAwLCB2YWwpKTtcbiAgICBpZiAodGhpcy5zb2xhckZsYXJlQWN0aXZlICYmIHRoaXMuaXNQcmlzbUFsaWduZWQoKSkge1xuICAgICAgdGhpcy5zb2xhckZsYXJlQWN0aXZlID0gZmFsc2U7XG4gICAgICB0aGlzLnByaXNtRHJpZnQgPSAwO1xuICAgICAgdGhpcy5wcmlzbVVzZXJQb3MgPSAwO1xuICAgICAgdGhpcy5mbGFyZXNDYWxpYnJhdGVkICs9IDE7XG4gICAgICB0aGlzLnNjb3JlICs9IDE1MDtcbiAgICAgIHRoaXMuc2lnbmFsID0gTWF0aC5taW4oMTAwLCB0aGlzLnNpZ25hbCArIDgpO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAncHJpc20nKTtcbiAgICAgIHRoaXMuZW1pdCgncmVzb25hbmNlQnVyc3QnLCAwLjUsIDAuNDUpO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdPcHRpY2FsIHByaXNtIHJlY2FsaWJyYXRlZCEgKzE1MCBwdHMgXHUyMDE0IFNwZWN0cnVtIGxvY2tlZCEnLCAnc3VjY2VzcycpO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgbnVkZ2VQcmlzbShkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zZXRQcmlzbVVzZXJQb3ModGhpcy5wcmlzbVVzZXJQb3MgKyBkZWx0YSk7XG4gIH1cblxuICBhY3RpdmF0ZVRoZXJtYWxWZW50KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgaWYgKHRoaXMuY29vbENvb2xkb3duID4gMCkgcmV0dXJuO1xuXG4gICAgdGhpcy5jb29sQ29vbGRvd24gPSAyLjA7XG4gICAgdGhpcy50ZXJtaW5hdG9yVGVtcEMgPSBNYXRoLm1heCgxNjYwLCB0aGlzLnRlcm1pbmF0b3JUZW1wQyAtIDI2MCk7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnZ3VpZGUnKTtcblxuICAgIGlmICh0aGlzLnRoZXJtYWxTdXJnZUFjdGl2ZSAmJiB0aGlzLnRlcm1pbmF0b3JUZW1wQyA8IDE5NjApIHtcbiAgICAgIHRoaXMudGhlcm1hbFN1cmdlQWN0aXZlID0gZmFsc2U7XG4gICAgICB0aGlzLnN1cmdlc0Nvb2xlZCArPSAxO1xuICAgICAgdGhpcy5zY29yZSArPSAxNDA7XG4gICAgICB0aGlzLnNpZ25hbCA9IE1hdGgubWluKDEwMCwgdGhpcy5zaWduYWwgKyA3KTtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NoaW1lJyk7XG4gICAgICB0aGlzLmVtaXQoJ3Jlc29uYW5jZUJ1cnN0JywgMC41MiwgMC40Nik7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ1Rlcm1pbmF0b3IgY29vbGVkIHRvIG9wdGltYWwgaXJvbi1yYWluIHdpbmRvdyEgKzE0MCBwdHMnLCAnc3VjY2VzcycpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgYFJhZGlhdGl2ZSBjb29saW5nIGFjdGl2ZSBcdTIwMTQgVGVybWluYXRvciBhdCAke01hdGgucm91bmQodGhpcy50ZXJtaW5hdG9yVGVtcEMpfVx1MDBCMENgLCAnaW5mbycpO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgdHJpZ2dlclNvbGFyRmxhcmUoZm9yY2UgPSBmYWxzZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNvbGFyRmxhcmVBY3RpdmUgJiYgIWZvcmNlKSByZXR1cm47XG4gICAgdGhpcy5zb2xhckZsYXJlQWN0aXZlID0gdHJ1ZTtcbiAgICBjb25zdCBzaWduID0gTWF0aC5yYW5kb20oKSA8IDAuNSA/IC0xIDogMTtcbiAgICB0aGlzLnByaXNtRHJpZnQgPSBzaWduICogKDQ1ICsgTWF0aC5yb3VuZChNYXRoLnJhbmRvbSgpICogMjgpKTtcbiAgICB0aGlzLnByaXNtVXNlclBvcyA9IDA7XG4gICAgdGhpcy5lbWl0KCdzZngnLCAnZmxhcmUnKTtcbiAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ1BFQUsgU09MQVIgRkxBUkUhIFJlY2FsaWJyYXRlIHRoZSBQcmlzbSBzbGlkZXIgdG8gY2VudGVyIScsICd3YXJuJyk7XG5cbiAgICBpZiAoIXRoaXMuc2hvd25FeHBsYW5hdGlvbnMuaGFzKCdzb2xhckZsYXJlJykpIHtcbiAgICAgIHRoaXMuc2hvd25FeHBsYW5hdGlvbnMuYWRkKCdzb2xhckZsYXJlJyk7XG4gICAgICB0aGlzLnNob3dQb3B1cChFVkVOVF9FWFBMQU5BVElPTlMuc29sYXJGbGFyZSk7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICB0cmlnZ2VyVGhlcm1hbFN1cmdlKGZvcmNlID0gZmFsc2UpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50aGVybWFsU3VyZ2VBY3RpdmUgJiYgIWZvcmNlKSByZXR1cm47XG4gICAgdGhpcy50aGVybWFsU3VyZ2VBY3RpdmUgPSB0cnVlO1xuICAgIHRoaXMudGVybWluYXRvclRlbXBDID0gMjI0MDtcbiAgICB0aGlzLmVtaXQoJ3NmeCcsICdzdXJnZScpO1xuICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnVEhFUk1BTCBTVVJHRSEgQ2xpY2sgXCJDb29sIFRlcm1pbmF0b3JcIiB0byByZXN0b3JlIGlyb24gcmFpbiEnLCAnd2FybicpO1xuXG4gICAgaWYgKCF0aGlzLnNob3duRXhwbGFuYXRpb25zLmhhcygndGhlcm1hbFN1cmdlJykpIHtcbiAgICAgIHRoaXMuc2hvd25FeHBsYW5hdGlvbnMuYWRkKCd0aGVybWFsU3VyZ2UnKTtcbiAgICAgIHRoaXMuc2hvd1BvcHVwKEVWRU5UX0VYUExBTkFUSU9OUy50aGVybWFsU3VyZ2UpO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgY2xpY2tTcGVjdHJhbExpbmUobGluZUlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgbGluZSA9IHRoaXMubGluZXMuZmluZCgobCkgPT4gbC5pZCA9PT0gbGluZUlkKTtcbiAgICBpZiAoIWxpbmUpIHJldHVybjtcblxuICAgIGlmICh0aGlzLnNvbGFyRmxhcmVBY3RpdmUgJiYgIXRoaXMuaXNQcmlzbUFsaWduZWQoKSkge1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnZXJyb3InKTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnU29sYXIgZmxhcmUgZGlzdG9ydGlvbiEgUmVjYWxpYnJhdGUgdGhlIFByaXNtIHNsaWRlciBmaXJzdCEnLCAnd2FybicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChsaW5lLmVsZW1lbnQgIT09ICdGZScpIHtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2Vycm9yJyk7XG4gICAgICB0aGlzLmVtaXQoXG4gICAgICAgICd0b2FzdCcsXG4gICAgICAgIGAke2xpbmUuZWxlbWVudH0gKCR7bGluZS53YXZlbGVuZ3RoTm19IG5tKSBzdGF5cyBnYXNlb3VzIGF0IDEsNTAwXHUwMEIwQ1x1MjAxNGxvb2sgZm9yIGRpc2FwcGVhcmluZyBGZSAoSXJvbikgbGluZXMhYCxcbiAgICAgICAgJ3dhcm4nXG4gICAgICApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICghbGluZS5kaXNhcHBlYXJpbmcpIHtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NsaWNrJyk7XG4gICAgICB0aGlzLmVtaXQoXG4gICAgICAgICd0b2FzdCcsXG4gICAgICAgIGBGZSAke2xpbmUud2F2ZWxlbmd0aE5tfSBubSBpcyBzdGlsbCBzdHJvbmdcdTIwMTR3YWl0IGZvciBpcm9uIHJhaW4gdG8gbWFrZSBhIEZlIGxpbmUgZ2xvdyAmIHZhbmlzaCFgLFxuICAgICAgICAnaW5mbydcbiAgICAgICk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gU3VjY2Vzc2Z1bCBzcGVjdHJvc2NvcGljIGNhdGNoIVxuICAgIGxpbmUuZGlzYXBwZWFyaW5nID0gZmFsc2U7XG4gICAgbGluZS5kaXNhcHBlYXJUaW1lciA9IDA7XG4gICAgbGluZS5tb3JuaW5nU3RyZW5ndGggPSAwLjkyO1xuICAgIGxpbmUuY2F1Z2h0Rmxhc2ggPSAxLjE7XG5cbiAgICB0aGlzLmRldGVjdGlvbnMgKz0gMTtcbiAgICB0aGlzLnNjb3JlICs9IDIwMDtcbiAgICB0aGlzLnNpZ25hbCA9IE1hdGgubWluKDEwMCwgdGhpcy5zaWduYWwgKyA1KTtcblxuICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2NoaW1lJyk7XG4gICAgdGhpcy5lbWl0KCdyZXNvbmFuY2VCdXJzdCcsIDAuNjgsIDAuNDIpO1xuICAgIHRoaXMuZW1pdCgncmFpblNwYXJrcycsIDAuNzIsIDAuNDgsIDIyKTtcbiAgICB0aGlzLmVtaXQoXG4gICAgICAndG9hc3QnLFxuICAgICAgYENvbmZpcm1lZCEgRmUgJHtsaW5lLndhdmVsZW5ndGhObX0gbm0gdmFuaXNoZWQgb3Zlcm5pZ2h0IGFzIG1vbHRlbiBpcm9uIHJhaW4hICgrMjAwIHB0cylgLFxuICAgICAgJ3N1Y2Nlc3MnXG4gICAgKTtcblxuICAgIHRoaXMuY2hlY2tQaGFzZUFuZFZpY3RvcnkoKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja1BoYXNlQW5kVmljdG9yeSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zYW5kYm94TW9kZSkgcmV0dXJuO1xuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09IDEgJiYgdGhpcy5kZXRlY3Rpb25zID49IDMpIHtcbiAgICAgIHRoaXMucGhhc2UgPSAyO1xuICAgICAgdGhpcy5mbGFyZVRpbWVyID0gMy4wO1xuICAgICAgaWYgKCF0aGlzLnNob3duRXhwbGFuYXRpb25zLmhhcygncmVzb25hbmNlTWlsZXN0b25lJykpIHtcbiAgICAgICAgdGhpcy5zaG93bkV4cGxhbmF0aW9ucy5hZGQoJ3Jlc29uYW5jZU1pbGVzdG9uZScpO1xuICAgICAgICB0aGlzLnNob3dQb3B1cChFVkVOVF9FWFBMQU5BVElPTlMucmVzb25hbmNlTWlsZXN0b25lKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09IDIgJiYgdGhpcy5kZXRlY3Rpb25zID49IDcpIHtcbiAgICAgIHRoaXMucGhhc2UgPSAzO1xuICAgICAgdGhpcy5zdXJnZVRpbWVyID0gMy4wO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdQaGFzZSAzOiBBdG1vc3BoZXJpYyBFeHRyZW1lcyBcdTIwMTQgd2F0Y2ggZm9yIFRoZXJtYWwgU3VyZ2VzIScsICdpbmZvJyk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZGV0ZWN0aW9ucyA+PSB0aGlzLnRhcmdldERldGVjdGlvbnMpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgdGhpcy5lbWl0KCdzZngnLCAnY2hpbWUnKTtcbiAgICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyRGlzYXBwZWFyaW5nRmVMaW5lKCk6IHZvaWQge1xuICAgIGNvbnN0IGNhbmRpZGF0ZXMgPSB0aGlzLmxpbmVzLmZpbHRlcigobCkgPT4gbC5lbGVtZW50ID09PSAnRmUnICYmICFsLmRpc2FwcGVhcmluZyk7XG4gICAgaWYgKGNhbmRpZGF0ZXMubGVuZ3RoID09PSAwKSByZXR1cm47XG4gICAgY29uc3QgcGljayA9IGNhbmRpZGF0ZXNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogY2FuZGlkYXRlcy5sZW5ndGgpXTtcbiAgICBwaWNrLmRpc2FwcGVhcmluZyA9IHRydWU7XG4gICAgcGljay5kaXNhcHBlYXJUaW1lciA9IDE0LjA7XG4gICAgcGljay5tb3JuaW5nU3RyZW5ndGggPSAwLjE2O1xuXG4gICAgaWYgKCF0aGlzLnNob3duRXhwbGFuYXRpb25zLmhhcygnZmlyc3RSYWluJykpIHtcbiAgICAgIHRoaXMuc2hvd25FeHBsYW5hdGlvbnMuYWRkKCdmaXJzdFJhaW4nKTtcbiAgICAgIHRoaXMuc2hvd1BvcHVwKEVWRU5UX0VYUExBTkFUSU9OUy5maXJzdFJhaW4pO1xuICAgIH1cbiAgfVxuXG4gIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNhZmVEdCA9IE1hdGgubWluKE1hdGgubWF4KGR0LCAwKSwgMC4xKTtcbiAgICB0aGlzLmVsYXBzZWQgKz0gc2FmZUR0O1xuXG4gICAgLy8gRXZlbiBvbiB0aXRsZSBzY3JlZW4sIGRyaWZ0IGFtYmllbnQgY2xvdWRzIGdlbnRseSBmb3IgYSBsaXZlIGFuaW1hdGVkIHdvcmxkXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jbG91ZHMpIHtcbiAgICAgICAgYy54ICs9IGMudnggKiBzYWZlRHQ7XG4gICAgICAgIGlmIChjLnggPiAwLjUgJiYgYy5zdGF0ZSA9PT0gJ3ZhcG9yJykge1xuICAgICAgICAgIGMuc3RhdGUgPSAnY29uZGVuc2luZyc7XG4gICAgICAgICAgYy5jb25kZW5zZVByb2dyZXNzID0gMTtcbiAgICAgICAgfVxuICAgICAgICBpZiAoYy5zdGF0ZSA9PT0gJ2NvbmRlbnNpbmcnKSB7XG4gICAgICAgICAgYy5yYWluVGltZXIgLT0gc2FmZUR0O1xuICAgICAgICAgIGlmIChjLnJhaW5UaW1lciA8PSAwKSB7XG4gICAgICAgICAgICBjLnJhaW5UaW1lciA9IDAuMjU7XG4gICAgICAgICAgICB0aGlzLmVtaXQoJ3JhaW5TcGFya3MnLCBjLngsIGMueSArIDAuMDUsIDQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBpZiAoYy54ID4gMS4xMikge1xuICAgICAgICAgIGMueCA9IC0wLjA4O1xuICAgICAgICAgIGMueSA9IDAuMjIgKyBNYXRoLnJhbmRvbSgpICogMC40NDtcbiAgICAgICAgICBjLnN0YXRlID0gJ3ZhcG9yJztcbiAgICAgICAgICBjLmNvbmRlbnNlUHJvZ3Jlc3MgPSAwO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcblxuICAgIC8vIFNtb290aCBwcm9iZSBtb3ZlbWVudCB0b3dhcmQgdGFyZ2V0XG4gICAgY29uc3QgbGVycCA9IDEgLSBNYXRoLmV4cCgtOC41ICogc2FmZUR0KTtcbiAgICB0aGlzLnByb2JlLnggKz0gKHRoaXMucHJvYmUudGFyZ2V0WCAtIHRoaXMucHJvYmUueCkgKiBsZXJwO1xuICAgIHRoaXMucHJvYmUueSArPSAodGhpcy5wcm9iZS50YXJnZXRZIC0gdGhpcy5wcm9iZS55KSAqIGxlcnA7XG5cbiAgICAvLyBDb29sZG93bnNcbiAgICBpZiAodGhpcy5jb29sQ29vbGRvd24gPiAwKSB0aGlzLmNvb2xDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuY29vbENvb2xkb3duIC0gc2FmZUR0KTtcbiAgICBpZiAodGhpcy53aW5kUHVsc2VDb29sZG93biA+IDApIHRoaXMud2luZFB1bHNlQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLndpbmRQdWxzZUNvb2xkb3duIC0gc2FmZUR0KTtcblxuICAgIC8vIFRlbXBlcmF0dXJlIGR5bmFtaWNzXG4gICAgaWYgKHRoaXMudGhlcm1hbFN1cmdlQWN0aXZlKSB7XG4gICAgICB0aGlzLnRlcm1pbmF0b3JUZW1wQyA9IE1hdGgubWluKDIzNDAsIHRoaXMudGVybWluYXRvclRlbXBDICsgMjQgKiBzYWZlRHQpO1xuICAgICAgdGhpcy5zaWduYWwgPSBNYXRoLm1heCgwLCB0aGlzLnNpZ25hbCAtIDIuMiAqIHNhZmVEdCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHRhcmdldFRlbXAgPSAxNzUwICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMC42KSAqIDM1O1xuICAgICAgdGhpcy50ZXJtaW5hdG9yVGVtcEMgKz0gKHRhcmdldFRlbXAgLSB0aGlzLnRlcm1pbmF0b3JUZW1wQykgKiAoMSAtIE1hdGguZXhwKC0wLjkgKiBzYWZlRHQpKTtcbiAgICB9XG5cbiAgICAvLyBTb2xhciBmbGFyZSBwZW5hbHR5IGlmIGxlZnQgdW5jYWxpYnJhdGVkXG4gICAgaWYgKHRoaXMuc29sYXJGbGFyZUFjdGl2ZSAmJiAhdGhpcy5pc1ByaXNtQWxpZ25lZCgpKSB7XG4gICAgICB0aGlzLnNpZ25hbCA9IE1hdGgubWF4KDAsIHRoaXMuc2lnbmFsIC0gMi40ICogc2FmZUR0KTtcbiAgICB9XG5cbiAgICAvLyBTcGF3biBuZXcgaXJvbi12YXBvciBjbG91ZHMgb24gc2NvcmNoaW5nIGRheXNpZGVcbiAgICB0aGlzLnNwYXduVGltZXIgLT0gc2FmZUR0O1xuICAgIGlmICh0aGlzLnNwYXduVGltZXIgPD0gMCAmJiB0aGlzLmNsb3Vkcy5sZW5ndGggPCA2KSB7XG4gICAgICB0aGlzLnNwYXduVGltZXIgPSB0aGlzLnBoYXNlID09PSAxID8gMy44IDogdGhpcy5waGFzZSA9PT0gMiA/IDMuMiA6IDIuNztcbiAgICAgIHRoaXMuY2xvdWRzLnB1c2goe1xuICAgICAgICBpZDogdGhpcy5uZXh0Q2xvdWRJZCsrLFxuICAgICAgICB4OiAtMC4wNSxcbiAgICAgICAgeTogMC4yICsgTWF0aC5yYW5kb20oKSAqIDAuNDQsXG4gICAgICAgIHZ4OiAwLjA1NSArIE1hdGgucmFuZG9tKCkgKiAwLjAyNCArICh0aGlzLnBoYXNlIC0gMSkgKiAwLjAwOCxcbiAgICAgICAgdnk6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMDIsXG4gICAgICAgIHN0YXRlOiAndmFwb3InLFxuICAgICAgICBzY2FsZTogMC44OCArIE1hdGgucmFuZG9tKCkgKiAwLjI2LFxuICAgICAgICBjb25kZW5zZVByb2dyZXNzOiAwLFxuICAgICAgICByYWluVGltZXI6IDAsXG4gICAgICAgIGd1aWRlZEdsb3c6IDAsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgY2xvdWRzICsgcHJvYmUgYWVyb2R5bmFtaWMgZ3VpZGFuY2VcbiAgICBmb3IgKGxldCBpID0gdGhpcy5jbG91ZHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmNsb3Vkc1tpXTtcbiAgICAgIGlmIChjLmd1aWRlZEdsb3cgPiAwKSBjLmd1aWRlZEdsb3cgPSBNYXRoLm1heCgwLCBjLmd1aWRlZEdsb3cgLSBzYWZlRHQgKiAxLjQpO1xuXG4gICAgICAvLyBQcm9iZSBnZW50bGUgd2FrZSBzdGVlcmluZyB3aGVuIGZseWluZyBuZWFyIGEgdmFwb3IgY2xvdWRcbiAgICAgIGlmIChjLnN0YXRlID09PSAndmFwb3InKSB7XG4gICAgICAgIGNvbnN0IGR4ID0gYy54IC0gdGhpcy5wcm9iZS54O1xuICAgICAgICBjb25zdCBkeSA9IGMueSAtIHRoaXMucHJvYmUueTtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgICAgaWYgKGRpc3QgPCAwLjE3KSB7XG4gICAgICAgICAgYy52eCA9IE1hdGgubWluKDAuMTksIGMudnggKyAwLjA2NSAqIHNhZmVEdCk7XG4gICAgICAgICAgYy52eSArPSAodGhpcy5wcm9iZS55IC0gYy55KSAqIDAuMzUgKiBzYWZlRHQ7XG4gICAgICAgICAgYy5ndWlkZWRHbG93ID0gTWF0aC5tYXgoYy5ndWlkZWRHbG93LCAwLjU1KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBjLnggKz0gYy52eCAqIHNhZmVEdDtcbiAgICAgIGMueSArPSBjLnZ5ICogc2FmZUR0O1xuICAgICAgYy52eSAqPSBNYXRoLmV4cCgtMS44ICogc2FmZUR0KTtcbiAgICAgIGMueSA9IE1hdGgubWF4KDAuMTYsIE1hdGgubWluKDAuNzIsIGMueSkpO1xuXG4gICAgICAvLyBDcm9zc2luZyB0aGUgRXZlbmluZyBUZXJtaW5hdG9yICh4ID49IDAuNTApXG4gICAgICBpZiAoYy5zdGF0ZSA9PT0gJ3ZhcG9yJyAmJiBjLnggPj0gMC41KSB7XG4gICAgICAgIGlmICh0aGlzLnRlcm1pbmF0b3JUZW1wQyA8PSAyMDUwKSB7XG4gICAgICAgICAgYy5zdGF0ZSA9ICdjb25kZW5zaW5nJztcbiAgICAgICAgICBjLmNvbmRlbnNlUHJvZ3Jlc3MgPSAwLjAxO1xuICAgICAgICAgIGMucmFpblRpbWVyID0gMC4wNTtcbiAgICAgICAgICB0aGlzLmNsb3Vkc0NvbmRlbnNlZCArPSAxO1xuICAgICAgICAgIHRoaXMuc2NvcmUgKz0gNTA7XG4gICAgICAgICAgdGhpcy5lbWl0KCdzZngnLCAncmFpbicpO1xuICAgICAgICAgIHRoaXMuZW1pdCgncmFpblNwYXJrcycsIGMueCwgYy55ICsgMC4wNCwgMTQpO1xuICAgICAgICAgIHRoaXMudHJpZ2dlckRpc2FwcGVhcmluZ0ZlTGluZSgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIFRvbyBob3QgZHVlIHRvIHRoZXJtYWwgc3VyZ2UgXHUyMDE0IHN0YXlzIHZhcG9yaXplZCFcbiAgICAgICAgICBjLnN0YXRlID0gJ2V2YXBvcmF0ZWQnO1xuICAgICAgICAgIGMudnggKj0gMS4yNTtcbiAgICAgICAgICB0aGlzLnNpZ25hbCA9IE1hdGgubWF4KDAsIHRoaXMuc2lnbmFsIC0gNCk7XG4gICAgICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdUZXJtaW5hdG9yIHRvbyBob3QgKD4yLDA1MFx1MDBCMEMpISBJcm9uIGZhaWxlZCB0byBjb25kZW5zZVx1MjAxNGNvb2wgdGhlIHRlcm1pbmF0b3IhJywgJ3dhcm4nKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoYy5zdGF0ZSA9PT0gJ2NvbmRlbnNpbmcnKSB7XG4gICAgICAgIGMuY29uZGVuc2VQcm9ncmVzcyA9IE1hdGgubWluKDEsIGMuY29uZGVuc2VQcm9ncmVzcyArIHNhZmVEdCAqIDEuNik7XG4gICAgICAgIGMucmFpblRpbWVyIC09IHNhZmVEdDtcbiAgICAgICAgaWYgKGMucmFpblRpbWVyIDw9IDApIHtcbiAgICAgICAgICBjLnJhaW5UaW1lciA9IDAuMTY7XG4gICAgICAgICAgdGhpcy5lbWl0KCdyYWluU3BhcmtzJywgYy54LCBjLnkgKyAwLjA1LCA1KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoYy54ID4gMS4xMikge1xuICAgICAgICB0aGlzLmNsb3Vkcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHNwZWN0cmFsIGxpbmVzXG4gICAgZm9yIChjb25zdCBsaW5lIG9mIHRoaXMubGluZXMpIHtcbiAgICAgIGlmIChsaW5lLmNhdWdodEZsYXNoID4gMCkge1xuICAgICAgICBsaW5lLmNhdWdodEZsYXNoID0gTWF0aC5tYXgoMCwgbGluZS5jYXVnaHRGbGFzaCAtIHNhZmVEdCk7XG4gICAgICB9XG4gICAgICBpZiAobGluZS5kaXNhcHBlYXJpbmcpIHtcbiAgICAgICAgbGluZS5kaXNhcHBlYXJUaW1lciAtPSBzYWZlRHQ7XG4gICAgICAgIGlmIChsaW5lLmRpc2FwcGVhclRpbWVyIDw9IDApIHtcbiAgICAgICAgICBsaW5lLmRpc2FwcGVhcmluZyA9IGZhbHNlO1xuICAgICAgICAgIGxpbmUubW9ybmluZ1N0cmVuZ3RoID0gMC45MjtcbiAgICAgICAgICB0aGlzLnNpZ25hbCA9IE1hdGgubWF4KDAsIHRoaXMuc2lnbmFsIC0gNyk7XG4gICAgICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIGBNaXNzZWQgRmUgJHtsaW5lLndhdmVsZW5ndGhObX0gbm0gd2luZG93IFx1MjAxNCB3YXRjaCBmb3IgdGhlIG5leHQgY29uZGVuc2luZyBjbG91ZCFgLCAnd2FybicpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRHluYW1pYyBldmVudCB0aW1lcnMgKFBoYXNlIDIrIFNvbGFyIEZsYXJlcywgUGhhc2UgMysgVGhlcm1hbCBTdXJnZXMpXG4gICAgaWYgKHRoaXMucGhhc2UgPj0gMiAmJiAhdGhpcy5zb2xhckZsYXJlQWN0aXZlKSB7XG4gICAgICB0aGlzLmZsYXJlVGltZXIgLT0gc2FmZUR0O1xuICAgICAgaWYgKHRoaXMuZmxhcmVUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuZmxhcmVUaW1lciA9IHRoaXMucGhhc2UgPj0gMyA/IDE3IDogMjA7XG4gICAgICAgIHRoaXMudHJpZ2dlclNvbGFyRmxhcmUoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5waGFzZSA+PSAzICYmICF0aGlzLnRoZXJtYWxTdXJnZUFjdGl2ZSkge1xuICAgICAgdGhpcy5zdXJnZVRpbWVyIC09IHNhZmVEdDtcbiAgICAgIGlmICh0aGlzLnN1cmdlVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLnN1cmdlVGltZXIgPSAyMTtcbiAgICAgICAgdGhpcy50cmlnZ2VyVGhlcm1hbFN1cmdlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgZ2FtZSBvdmVyXG4gICAgaWYgKHRoaXMuc2lnbmFsIDw9IDAgJiYgIXRoaXMuc2FuZGJveE1vZGUpIHtcbiAgICAgIHRoaXMuc2lnbmFsID0gMDtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIHRoaXMuZW1pdCgnc2Z4JywgJ2Vycm9yJyk7XG4gICAgICB0aGlzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFRocm90dGxlZCBVSSByZWZyZXNoICh+MTAgSHopXG4gICAgaWYgKHRoaXMuZWxhcHNlZCAtIHRoaXMubGFzdFVpRW1pdCA+PSAwLjEpIHtcbiAgICAgIHRoaXMubGFzdFVpRW1pdCA9IHRoaXMuZWxhcHNlZDtcbiAgICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgfVxuICB9XG5cbiAgZ2V0U25hcHNob3QoKTogR2FtZVNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiBNYXRoLnJvdW5kKHRoaXMuc2NvcmUpLFxuICAgICAgbGl2ZXM6IE1hdGgubWF4KDAsIE1hdGguY2VpbCh0aGlzLnNpZ25hbCAvIDM0KSksXG4gICAgICBwaGFzZTogdGhpcy5waGFzZSxcbiAgICAgIGRldGVjdGlvbnM6IHRoaXMuZGV0ZWN0aW9ucyxcbiAgICAgIHRhcmdldERldGVjdGlvbnM6IHRoaXMudGFyZ2V0RGV0ZWN0aW9ucyxcbiAgICAgIGNsb3Vkc0NvbmRlbnNlZDogdGhpcy5jbG91ZHNDb25kZW5zZWQsXG4gICAgICBmbGFyZXNDYWxpYnJhdGVkOiB0aGlzLmZsYXJlc0NhbGlicmF0ZWQsXG4gICAgICBzdXJnZXNDb29sZWQ6IHRoaXMuc3VyZ2VzQ29vbGVkLFxuICAgICAgc2lnbmFsOiBNYXRoLnJvdW5kKHRoaXMuc2lnbmFsKSxcbiAgICAgIHRlcm1pbmF0b3JUZW1wQzogTWF0aC5yb3VuZCh0aGlzLnRlcm1pbmF0b3JUZW1wQyksXG4gICAgICBzb2xhckZsYXJlQWN0aXZlOiB0aGlzLnNvbGFyRmxhcmVBY3RpdmUsXG4gICAgICBwcmlzbURyaWZ0OiBNYXRoLnJvdW5kKHRoaXMucHJpc21EcmlmdCksXG4gICAgICBwcmlzbVVzZXJQb3M6IE1hdGgucm91bmQodGhpcy5wcmlzbVVzZXJQb3MpLFxuICAgICAgdGhlcm1hbFN1cmdlQWN0aXZlOiB0aGlzLnRoZXJtYWxTdXJnZUFjdGl2ZSxcbiAgICAgIHNhbmRib3hNb2RlOiB0aGlzLnNhbmRib3hNb2RlLFxuICAgICAgcGF1c2VkOiB0aGlzLnBhdXNlZCxcbiAgICAgIHR1dG9yaWFsQWN0aXZlOiB0aGlzLnR1dG9yaWFsQWN0aXZlLFxuICAgICAgcGxheWVyOiB7IHg6IE51bWJlcih0aGlzLnByb2JlLngudG9GaXhlZCgzKSksIHk6IE51bWJlcih0aGlzLnByb2JlLnkudG9GaXhlZCgzKSkgfSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHR5cGUgeyBHYW1lU3RhdGUgfSBmcm9tICcuLi9nYW1lU3RhdGUnO1xuXG5pbnRlcmZhY2UgV2luZFN0cmVhayB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBsZW46IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFNwYXJrUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFJlc29uYW5jZVJpbmcge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIG1heFJhZGl1czogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgV2FzcFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBnYW1lU3RhdGUhOiBHYW1lU3RhdGU7XG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBmeEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHByb2JlU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNsb3VkU3ByaXRlcyA9IG5ldyBNYXA8bnVtYmVyLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+KCk7XG5cbiAgcHJpdmF0ZSB3aW5kU3RyZWFrczogV2luZFN0cmVha1tdID0gW107XG4gIHByaXZhdGUgc3BhcmtzOiBTcGFya1BhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSByaW5nczogUmVzb25hbmNlUmluZ1tdID0gW107XG4gIHByaXZhdGUgZmxhcmVGbGFzaCA9IDA7XG5cbiAgcHJpdmF0ZSBrZXlzIToge1xuICAgIHVwOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGRvd246IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgbGVmdDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICByaWdodDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICB3OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgczogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBkOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICB9O1xuXG4gIHByaXZhdGUgaXNQb2ludGVyRG93biA9IGZhbHNlO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIHVuYmluZEV2ZW50czogQXJyYXk8KCkgPT4gdm9pZD4gPSBbXTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1dhc3BTY2VuZScgfSk7XG4gIH1cblxuICBpbml0KGRhdGE6IHsgZ2FtZVN0YXRlOiBHYW1lU3RhdGUgfSk6IHZvaWQge1xuICAgIHRoaXMuZ2FtZVN0YXRlID0gZGF0YS5nYW1lU3RhdGU7XG4gICAgdGhpcy5jbG91ZFNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLndpbmRTdHJlYWtzID0gW107XG4gICAgdGhpcy5zcGFya3MgPSBbXTtcbiAgICB0aGlzLnJpbmdzID0gW107XG4gICAgdGhpcy5mbGFyZUZsYXNoID0gMDtcbiAgICB0aGlzLmlzUG9pbnRlckRvd24gPSBmYWxzZTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZ19za3knLCAnYXNzZXRzL2JhY2tncm91bmRzL3dhc3A3NmJfc2t5LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncHJvYmUnLCAnYXNzZXRzL3Nwcml0ZXMvc3BlY3Ryb19wcm9iZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3ZhcG9yX2Nsb3VkJywgJ2Fzc2V0cy9zcHJpdGVzL2lyb25fdmFwb3JfY2xvdWQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdyYWluX2Nsb3VkJywgJ2Fzc2V0cy9zcHJpdGVzL2lyb25fcmFpbl9jbG91ZC5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYmdfc2t5Jykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIHRoaXMuZnhHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMyk7XG5cbiAgICB0aGlzLnByb2JlU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3Byb2JlJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCg1KTtcblxuICAgIC8vIFNlZWQgc3VwZXJzb25pYyBlcXVhdG9yaWFsIHdpbmQgc3RyZWFrc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzY7IGkrKykge1xuICAgICAgdGhpcy53aW5kU3RyZWFrcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgeTogMC4wOCArIE1hdGgucmFuZG9tKCkgKiAwLjc4LFxuICAgICAgICBsZW46IDQ4ICsgTWF0aC5yYW5kb20oKSAqIDkwLFxuICAgICAgICBzcGVlZDogMC4xNiArIE1hdGgucmFuZG9tKCkgKiAwLjI0LFxuICAgICAgICBhbHBoYTogMC4xNCArIE1hdGgucmFuZG9tKCkgKiAwLjI1LFxuICAgICAgICBjb2xvcjogaSAlIDMgPT09IDAgPyAweGZmZDI3ZCA6IGkgJSAzID09PSAxID8gMHhmZjhjNDIgOiAweGZmNWE3NixcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIEtleWJvYXJkIGNvbnRyb2xzXG4gICAgaWYgKHRoaXMuaW5wdXQua2V5Ym9hcmQpIHtcbiAgICAgIHRoaXMua2V5cyA9IHtcbiAgICAgICAgdXA6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5VUCksXG4gICAgICAgIGRvd246IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5ET1dOKSxcbiAgICAgICAgbGVmdDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkxFRlQpLFxuICAgICAgICByaWdodDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlJJR0hUKSxcbiAgICAgICAgdzogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpLFxuICAgICAgICBhOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSksXG4gICAgICAgIHM6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TKSxcbiAgICAgICAgZDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICAvLyBEaXJlY3QgdG91Y2ggJiBwb2ludGVyIHN0ZWVyaW5nIGluIHRoZSBza3lcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuZ2FtZVN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuZ2FtZVN0YXRlLnBhdXNlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5pc1BvaW50ZXJEb3duID0gdHJ1ZTtcbiAgICAgIHRoaXMuc3RlZXJUb1BvaW50ZXIocG9pbnRlcik7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmlzUG9pbnRlckRvd24pIHJldHVybjtcbiAgICAgIGlmICh0aGlzLmdhbWVTdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmdhbWVTdGF0ZS5wYXVzZWQpIHJldHVybjtcbiAgICAgIHRoaXMuc3RlZXJUb1BvaW50ZXIocG9pbnRlcik7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLmlzUG9pbnRlckRvd24gPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIC8vIExpc3RlbiB0byBzaW11bGF0aW9uIFZGWCBldmVudHNcbiAgICBjb25zdCBvblNwYXJrcyA9IChub3JtWDogbnVtYmVyLCBub3JtWTogbnVtYmVyLCBjb3VudDogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgICBjb25zdCBzeCA9IG5vcm1YICogd2lkdGg7XG4gICAgICBjb25zdCBzeSA9IG5vcm1ZICogaGVpZ2h0O1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICAgIHg6IHN4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNDQsXG4gICAgICAgICAgeTogc3kgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNixcbiAgICAgICAgICB2eDogMjQgKyBNYXRoLnJhbmRvbSgpICogNTUsXG4gICAgICAgICAgdnk6IDE0MCArIE1hdGgucmFuZG9tKCkgKiAxOTAsXG4gICAgICAgICAgbGlmZTogMC41NSArIE1hdGgucmFuZG9tKCkgKiAwLjU1LFxuICAgICAgICAgIG1heExpZmU6IDEuMSxcbiAgICAgICAgICBzaXplOiAyLjIgKyBNYXRoLnJhbmRvbSgpICogMy4wLFxuICAgICAgICAgIGNvbG9yOiBNYXRoLnJhbmRvbSgpIDwgMC40NSA/IDB4ZmZlNjk5IDogTWF0aC5yYW5kb20oKSA8IDAuOCA/IDB4ZmY5MzMzIDogMHhmZjRiNGIsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH07XG5cbiAgICBjb25zdCBvblJlc29uYW5jZSA9IChub3JtWDogbnVtYmVyLCBub3JtWTogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgICB0aGlzLnJpbmdzLnB1c2goXG4gICAgICAgIHtcbiAgICAgICAgICB4OiBub3JtWCAqIHdpZHRoLFxuICAgICAgICAgIHk6IG5vcm1ZICogaGVpZ2h0LFxuICAgICAgICAgIHJhZGl1czogMTYsXG4gICAgICAgICAgbWF4UmFkaXVzOiBNYXRoLm1pbih3aWR0aCwgaGVpZ2h0KSAqIDAuMzYsXG4gICAgICAgICAgYWxwaGE6IDAuOTUsXG4gICAgICAgICAgY29sb3I6IDB4NWNlOGZmLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgeDogbm9ybVggKiB3aWR0aCxcbiAgICAgICAgICB5OiBub3JtWSAqIGhlaWdodCxcbiAgICAgICAgICByYWRpdXM6IDgsXG4gICAgICAgICAgbWF4UmFkaXVzOiBNYXRoLm1pbih3aWR0aCwgaGVpZ2h0KSAqIDAuMjQsXG4gICAgICAgICAgYWxwaGE6IDAuOSxcbiAgICAgICAgICBjb2xvcjogMHhmZmUwOGEsXG4gICAgICAgIH1cbiAgICAgICk7XG4gICAgfTtcblxuICAgIGNvbnN0IG9uV2luZFB1bHNlID0gKG5vcm1YOiBudW1iZXIsIG5vcm1ZOiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcbiAgICAgIHRoaXMucmluZ3MucHVzaCh7XG4gICAgICAgIHg6IG5vcm1YICogd2lkdGgsXG4gICAgICAgIHk6IG5vcm1ZICogaGVpZ2h0LFxuICAgICAgICByYWRpdXM6IDE4LFxuICAgICAgICBtYXhSYWRpdXM6IE1hdGgubWluKHdpZHRoLCBoZWlnaHQpICogMC4yMixcbiAgICAgICAgYWxwaGE6IDAuODUsXG4gICAgICAgIGNvbG9yOiAweGZmYjM0NyxcbiAgICAgIH0pO1xuICAgIH07XG5cbiAgICBjb25zdCBvblNmeCA9IChuYW1lOiBzdHJpbmcpID0+IHtcbiAgICAgIGlmIChuYW1lID09PSAnZmxhcmUnKSB7XG4gICAgICAgIHRoaXMuZmxhcmVGbGFzaCA9IDEuMDtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgdGhpcy5nYW1lU3RhdGUub24oJ3JhaW5TcGFya3MnLCBvblNwYXJrcyk7XG4gICAgdGhpcy5nYW1lU3RhdGUub24oJ3Jlc29uYW5jZUJ1cnN0Jywgb25SZXNvbmFuY2UpO1xuICAgIHRoaXMuZ2FtZVN0YXRlLm9uKCd3aW5kUHVsc2UnLCBvbldpbmRQdWxzZSk7XG4gICAgdGhpcy5nYW1lU3RhdGUub24oJ3NmeCcsIG9uU2Z4KTtcblxuICAgIHRoaXMudW5iaW5kRXZlbnRzID0gW1xuICAgICAgKCkgPT4gdGhpcy5nYW1lU3RhdGUub2ZmKCdyYWluU3BhcmtzJywgb25TcGFya3MpLFxuICAgICAgKCkgPT4gdGhpcy5nYW1lU3RhdGUub2ZmKCdyZXNvbmFuY2VCdXJzdCcsIG9uUmVzb25hbmNlKSxcbiAgICAgICgpID0+IHRoaXMuZ2FtZVN0YXRlLm9mZignd2luZFB1bHNlJywgb25XaW5kUHVsc2UpLFxuICAgICAgKCkgPT4gdGhpcy5nYW1lU3RhdGUub2ZmKCdzZngnLCBvblNmeCksXG4gICAgXTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHRoaXMubGF5b3V0KCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmxheW91dCgpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZShQaGFzZXIuU2NlbmVzLkV2ZW50cy5TSFVURE9XTiwgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIH1cbiAgICAgIGZvciAoY29uc3QgZm4gb2YgdGhpcy51bmJpbmRFdmVudHMpIGZuKCk7XG4gICAgICB0aGlzLnVuYmluZEV2ZW50cyA9IFtdO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVlclRvUG9pbnRlcihwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcik6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcbiAgICBpZiAod2lkdGggPD0gMCB8fCBoZWlnaHQgPD0gMCkgcmV0dXJuO1xuICAgIHRoaXMuZ2FtZVN0YXRlLnNldFByb2JlVGFyZ2V0KHBvaW50ZXIueCAvIHdpZHRoLCBwb2ludGVyLnkgLyBoZWlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIGlmICghdGhpcy5iZ0ltYWdlIHx8IHdpZHRoIDw9IDAgfHwgaGVpZ2h0IDw9IDApIHJldHVybjtcblxuICAgIC8vIENvdmVyLWZpdCB0aGUgMjA0OHgxMDI0IHNwbGl0LWdsb2JlIHNreSBhY3Jvc3MgYm90aCBwb3J0cmFpdCBhbmQgbGFuZHNjYXBlIHZpZXdwb3J0c1xuICAgIGNvbnN0IHNjYWxlWCA9IHdpZHRoIC8gdGhpcy5iZ0ltYWdlLndpZHRoO1xuICAgIGNvbnN0IHNjYWxlWSA9IGhlaWdodCAvIHRoaXMuYmdJbWFnZS5oZWlnaHQ7XG4gICAgY29uc3QgY292ZXJTY2FsZSA9IE1hdGgubWF4KHNjYWxlWCwgc2NhbGVZKTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24od2lkdGggKiAwLjUsIGhlaWdodCAqIDAuNSkuc2V0U2NhbGUoY292ZXJTY2FsZSk7XG5cbiAgICAvLyBSZXNwb25zaXZlIHByb2JlIHNpemluZ1xuICAgIGNvbnN0IG1pbkRpbSA9IE1hdGgubWluKHdpZHRoLCBoZWlnaHQpO1xuICAgIGNvbnN0IHByb2JlU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcCgobWluRGltICogMC4yKSAvIDI1NiwgMC4yNCwgMC40NCk7XG4gICAgdGhpcy5wcm9iZVNwcml0ZS5zZXRTY2FsZShwcm9iZVNjYWxlKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEtleWJvYXJkQW5kR2FtZXBhZChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZ2FtZVN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuZ2FtZVN0YXRlLnBhdXNlZCkgcmV0dXJuO1xuXG4gICAgbGV0IGR4ID0gMDtcbiAgICBsZXQgZHkgPSAwO1xuICAgIGlmICh0aGlzLmtleXMpIHtcbiAgICAgIGlmICh0aGlzLmtleXMubGVmdC5pc0Rvd24gfHwgdGhpcy5rZXlzLmEuaXNEb3duKSBkeCAtPSAxO1xuICAgICAgaWYgKHRoaXMua2V5cy5yaWdodC5pc0Rvd24gfHwgdGhpcy5rZXlzLmQuaXNEb3duKSBkeCArPSAxO1xuICAgICAgaWYgKHRoaXMua2V5cy51cC5pc0Rvd24gfHwgdGhpcy5rZXlzLncuaXNEb3duKSBkeSAtPSAxO1xuICAgICAgaWYgKHRoaXMua2V5cy5kb3duLmlzRG93biB8fCB0aGlzLmtleXMucy5pc0Rvd24pIGR5ICs9IDE7XG4gICAgfVxuXG4gICAgLy8gSGFyZHdhcmUgZ2FtZXBhZCBzdXBwb3J0XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKHBhZHMpIHtcbiAgICAgIGZvciAoY29uc3QgcGFkIG9mIHBhZHMpIHtcbiAgICAgICAgaWYgKCFwYWQpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBheCA9IHBhZC5heGVzWzBdID8/IDA7XG4gICAgICAgIGNvbnN0IGF5ID0gcGFkLmF4ZXNbMV0gPz8gMDtcbiAgICAgICAgaWYgKE1hdGguYWJzKGF4KSA+IDAuMikgZHggKz0gYXg7XG4gICAgICAgIGlmIChNYXRoLmFicyhheSkgPiAwLjIpIGR5ICs9IGF5O1xuICAgICAgICBpZiAocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQpIHRoaXMuZ2FtZVN0YXRlLnRyaWdnZXJXaW5kUHVsc2UoKTtcbiAgICAgICAgaWYgKHBhZC5idXR0b25zWzJdPy5wcmVzc2VkKSB0aGlzLmdhbWVTdGF0ZS5hY3RpdmF0ZVRoZXJtYWxWZW50KCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChkeCAhPT0gMCB8fCBkeSAhPT0gMCkge1xuICAgICAgY29uc3QgbGVuID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgY29uc3Qgc3BlZWQgPSAwLjU4ICogZHQ7XG4gICAgICB0aGlzLmdhbWVTdGF0ZS5tb3ZlUHJvYmVCeSgoZHggLyBsZW4pICogc3BlZWQsIChkeSAvIGxlbikgKiBzcGVlZCk7XG4gICAgfVxuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhTXM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGFNcyAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMucG9sbEtleWJvYXJkQW5kR2FtZXBhZChkdCk7XG4gICAgdGhpcy5nYW1lU3RhdGUuc3RlcChkdCk7XG5cbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgaWYgKHdpZHRoIDw9IDAgfHwgaGVpZ2h0IDw9IDApIHJldHVybjtcblxuICAgIGNvbnN0IG1pbkRpbSA9IE1hdGgubWluKHdpZHRoLCBoZWlnaHQpO1xuXG4gICAgLy8gVXBkYXRlIFByb2JlIHBvc2l0aW9uICsgZ2VudGxlIGhvdmVyIGJvYlxuICAgIGNvbnN0IHB4ID0gdGhpcy5nYW1lU3RhdGUucHJvYmUueCAqIHdpZHRoO1xuICAgIGNvbnN0IHB5ID0gdGhpcy5nYW1lU3RhdGUucHJvYmUueSAqIGhlaWdodCArIE1hdGguc2luKF90aW1lICogMC4wMDQpICogNTtcbiAgICB0aGlzLnByb2JlU3ByaXRlLnNldFBvc2l0aW9uKHB4LCBweSk7XG4gICAgdGhpcy5wcm9iZVNwcml0ZS5zZXRWaXNpYmxlKHRoaXMuZ2FtZVN0YXRlLnNjcmVlbiAhPT0gJ3RpdGxlJyk7XG5cbiAgICAvLyBTeW5jIFZhcG9yICYgSXJvbiBSYWluIGNsb3VkIHNwcml0ZXNcbiAgICBjb25zdCBhY3RpdmVJZHMgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgICBjb25zdCBiYXNlQ2xvdWRTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKChtaW5EaW0gKiAwLjI0KSAvIDI1NiwgMC4yOCwgMC41Nik7XG5cbiAgICBmb3IgKGNvbnN0IGNsb3VkIG9mIHRoaXMuZ2FtZVN0YXRlLmNsb3Vkcykge1xuICAgICAgYWN0aXZlSWRzLmFkZChjbG91ZC5pZCk7XG4gICAgICBsZXQgc3AgPSB0aGlzLmNsb3VkU3ByaXRlcy5nZXQoY2xvdWQuaWQpO1xuICAgICAgaWYgKCFzcCkge1xuICAgICAgICBzcCA9IHRoaXMuYWRkXG4gICAgICAgICAgLmltYWdlKGNsb3VkLnggKiB3aWR0aCwgY2xvdWQueSAqIGhlaWdodCwgY2xvdWQuc3RhdGUgPT09ICdjb25kZW5zaW5nJyA/ICdyYWluX2Nsb3VkJyA6ICd2YXBvcl9jbG91ZCcpXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgICAuc2V0RGVwdGgoNCk7XG4gICAgICAgIHRoaXMuY2xvdWRTcHJpdGVzLnNldChjbG91ZC5pZCwgc3ApO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBkZXNpcmVkVGV4ID0gY2xvdWQuc3RhdGUgPT09ICdjb25kZW5zaW5nJyA/ICdyYWluX2Nsb3VkJyA6ICd2YXBvcl9jbG91ZCc7XG4gICAgICBpZiAoc3AudGV4dHVyZS5rZXkgIT09IGRlc2lyZWRUZXgpIHtcbiAgICAgICAgc3Auc2V0VGV4dHVyZShkZXNpcmVkVGV4KTtcbiAgICAgIH1cblxuICAgICAgc3Auc2V0UG9zaXRpb24oY2xvdWQueCAqIHdpZHRoLCBjbG91ZC55ICogaGVpZ2h0KTtcbiAgICAgIHNwLnNldFNjYWxlKGJhc2VDbG91ZFNjYWxlICogY2xvdWQuc2NhbGUpO1xuICAgICAgaWYgKGNsb3VkLmd1aWRlZEdsb3cgPiAwLjA1KSB7XG4gICAgICAgIHNwLnNldFRpbnQoMHhmZmYxYzIpO1xuICAgICAgfSBlbHNlIGlmIChjbG91ZC5zdGF0ZSA9PT0gJ2V2YXBvcmF0ZWQnKSB7XG4gICAgICAgIHNwLnNldFRpbnQoMHhmZjdkNTIpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc3AuY2xlYXJUaW50KCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBbaWQsIHNwXSBvZiB0aGlzLmNsb3VkU3ByaXRlcy5lbnRyaWVzKCkpIHtcbiAgICAgIGlmICghYWN0aXZlSWRzLmhhcyhpZCkpIHtcbiAgICAgICAgc3AuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmNsb3VkU3ByaXRlcy5kZWxldGUoaWQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERyYXcgZHluYW1pYyBhdG1vc3BoZXJpYyBncmFwaGljczogVGVybWluYXRvciBiYW5kLCB3aW5kIHN0cmVha3MsIHNjYW5uZXIgYmVhbSwgc3BhcmtzLCByaW5nc1xuICAgIGNvbnN0IGcgPSB0aGlzLmZ4R3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gR2xvd2luZyBFdmVuaW5nIFRlcm1pbmF0b3IgdmVydGljYWwgY3VydGFpbiAoeCA9IDAuNTApXG4gICAgY29uc3QgdGVybVggPSB3aWR0aCAqIDAuNTtcbiAgICBjb25zdCBzdXJnZUhlYXQgPSB0aGlzLmdhbWVTdGF0ZS50aGVybWFsU3VyZ2VBY3RpdmUgPyAxIDogMDtcbiAgICBjb25zdCB0ZXJtQ29sb3IgPSBzdXJnZUhlYXQgPyAweGZmNWEyYiA6IDB4ZmZiMzQ3O1xuICAgIGcuZmlsbFN0eWxlKHRlcm1Db2xvciwgc3VyZ2VIZWF0ID8gMC4xNiA6IDAuMDgpO1xuICAgIGcuZmlsbFJlY3QodGVybVggLSB3aWR0aCAqIDAuMDQ1LCAwLCB3aWR0aCAqIDAuMDksIGhlaWdodCk7XG4gICAgZy5saW5lU3R5bGUoMiwgc3VyZ2VIZWF0ID8gMHhmZjcwNDMgOiAweGZmZTA4YSwgMC41NSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyh0ZXJtWCwgMCk7XG4gICAgZy5saW5lVG8odGVybVgsIGhlaWdodCk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBTdXBlcnNvbmljIHdpbmQgc3RyZWFtIHN0cmVha3MgYmxvd2luZyBsZWZ0IC0+IHJpZ2h0XG4gICAgY29uc3Qgd2luZFNwZWVkTXVsdCA9IHRoaXMuZ2FtZVN0YXRlLnRoZXJtYWxTdXJnZUFjdGl2ZSA/IDEuNyA6IDEuMDtcbiAgICBmb3IgKGNvbnN0IHcgb2YgdGhpcy53aW5kU3RyZWFrcykge1xuICAgICAgdy54ICs9IHcuc3BlZWQgKiB3aW5kU3BlZWRNdWx0ICogZHQ7XG4gICAgICBpZiAody54ID4gMS4xNSkge1xuICAgICAgICB3LnggPSAtMC4xMjtcbiAgICAgICAgdy55ID0gMC4wOCArIE1hdGgucmFuZG9tKCkgKiAwLjc4O1xuICAgICAgfVxuICAgICAgZy5saW5lU3R5bGUoMiwgdy5jb2xvciwgdy5hbHBoYSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8ody54ICogd2lkdGgsIHcueSAqIGhlaWdodCk7XG4gICAgICBnLmxpbmVUbyh3LnggKiB3aWR0aCArIHcubGVuLCB3LnkgKiBoZWlnaHQpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gUHJvYmUgY3lhbiBzcGVjdHJvZ3JhcGggc2Nhbm5lciBiZWFtXG4gICAgaWYgKHRoaXMuZ2FtZVN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBnLmZpbGxTdHlsZSgweDVjZThmZiwgMC4xMSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8ocHggKyAxMiwgcHkgKyAxMik7XG4gICAgICBnLmxpbmVUbyhweCArIDkyLCBweSArIDExMCk7XG4gICAgICBnLmxpbmVUbyhweCAtIDI4LCBweSArIDExMCk7XG4gICAgICBnLmNsb3NlUGF0aCgpO1xuICAgICAgZy5maWxsUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIEZhbGxpbmcgbW9sdGVuIGlyb24gcmFpbiBkcm9wbGV0cyAmIGdsb3dpbmcgc3BhcmtzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zcGFya3NbaV07XG4gICAgICBzLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAocy5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5zcGFya3Muc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHMueCArPSBzLnZ4ICogZHQ7XG4gICAgICBzLnkgKz0gcy52eSAqIGR0O1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1pbigxLCBzLmxpZmUgLyAocy5tYXhMaWZlICogMC41KSk7XG4gICAgICBnLmxpbmVTdHlsZShzLnNpemUsIHMuY29sb3IsIGFscGhhKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhzLngsIHMueSk7XG4gICAgICBnLmxpbmVUbyhzLnggLSBzLnZ4ICogMC4wNTUsIHMueSAtIHMudnkgKiAwLjA1NSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmNWNjLCBhbHBoYSk7XG4gICAgICBnLmZpbGxDaXJjbGUocy54LCBzLnksIHMuc2l6ZSAqIDAuNTUpO1xuICAgIH1cblxuICAgIC8vIFJlc29uYW5jZSBDaGltZSAmIFdpbmQgUHVsc2UgZXhwYW5kaW5nIHJpbmdzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucmluZ3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLnJpbmdzW2ldO1xuICAgICAgci5yYWRpdXMgKz0gKHIubWF4UmFkaXVzIC0gci5yYWRpdXMpICogTWF0aC5taW4oMSwgZHQgKiA0LjUpICsgNDUgKiBkdDtcbiAgICAgIHIuYWxwaGEgLT0gZHQgKiAxLjE1O1xuICAgICAgaWYgKHIuYWxwaGEgPD0gMCB8fCByLnJhZGl1cyA+PSByLm1heFJhZGl1cykge1xuICAgICAgICB0aGlzLnJpbmdzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBnLmxpbmVTdHlsZSgzLCByLmNvbG9yLCBNYXRoLm1heCgwLCByLmFscGhhKSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShyLngsIHIueSwgci5yYWRpdXMpO1xuICAgIH1cblxuICAgIC8vIFNvbGFyIGZsYXJlIGNvcm9uYWwgZmxhc2ggb3ZlcmxheVxuICAgIGlmICh0aGlzLmZsYXJlRmxhc2ggPiAwIHx8IHRoaXMuZ2FtZVN0YXRlLnNvbGFyRmxhcmVBY3RpdmUpIHtcbiAgICAgIGlmICh0aGlzLmZsYXJlRmxhc2ggPiAwKSB0aGlzLmZsYXJlRmxhc2ggPSBNYXRoLm1heCgwLCB0aGlzLmZsYXJlRmxhc2ggLSBkdCAqIDEuNCk7XG4gICAgICBjb25zdCBwdWxzZSA9IHRoaXMuZ2FtZVN0YXRlLnNvbGFyRmxhcmVBY3RpdmVcbiAgICAgICAgPyAwLjA5ICsgMC4wNSAqIE1hdGguc2luKF90aW1lICogMC4wMTIpXG4gICAgICAgIDogMDtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZlMDhhLCBNYXRoLm1pbigwLjQ1LCB0aGlzLmZsYXJlRmxhc2ggKiAwLjM1ICsgcHVsc2UpKTtcbiAgICAgIGcuZmlsbFJlY3QoMCwgMCwgd2lkdGgsIGhlaWdodCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgR0xPU1NBUllfRU5UUklFUyB9IGZyb20gJy4uL2VkdWNhdGlvbkRhdGEnO1xuaW1wb3J0IHR5cGUgeyBHYW1lQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IEdhbWVTdGF0ZSB9IGZyb20gJy4uL2dhbWVTdGF0ZSc7XG5pbXBvcnQgdHlwZSB7IEVkdVBvcHVwIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgc3RhdGU6IEdhbWVTdGF0ZTtcbiAgcHJpdmF0ZSBhdWRpbzogR2FtZUF1ZGlvO1xuICBwcml2YXRlIHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG1vcm5pbmdCdXR0b25zID0gbmV3IE1hcDxzdHJpbmcsIEhUTUxCdXR0b25FbGVtZW50PigpO1xuICBwcml2YXRlIGV2ZW5pbmdMaW5lc0J1aWx0ID0gZmFsc2U7XG5cbiAgLy8gRE9NIEVsZW1lbnRzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgdG9wSHVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvcC1odWQnKSE7XG4gIHByaXZhdGUgem9uZVN0cmlwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3pvbmUtc3RyaXAnKSE7XG4gIHByaXZhdGUgYm90dG9tQ29uc29sZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdib3R0b20tY29uc29sZScpITtcbiAgcHJpdmF0ZSBzdGF0dXNUb2FzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0dXMtdG9hc3QnKSE7XG5cbiAgcHJpdmF0ZSBodWRQaGFzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcGhhc2UnKSE7XG4gIHByaXZhdGUgaHVkRGV0ZWN0aW9ucyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZGV0ZWN0aW9ucycpITtcbiAgcHJpdmF0ZSBodWRUZW1wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10ZW1wJykhO1xuICBwcml2YXRlIGh1ZFNpZ25hbFRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNpZ25hbC10ZXh0JykhO1xuICBwcml2YXRlIGh1ZFNpZ25hbEJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2lnbmFsLWJhcicpITtcbiAgcHJpdmF0ZSBodWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG5cbiAgcHJpdmF0ZSBjb25zb2xlSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25zb2xlLWhpbnQnKSE7XG4gIHByaXZhdGUgc3BlY3RydW1FdmVuaW5nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NwZWN0cnVtLWV2ZW5pbmcnKSE7XG4gIHByaXZhdGUgc3BlY3RydW1Nb3JuaW5nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NwZWN0cnVtLW1vcm5pbmcnKSE7XG4gIHByaXZhdGUgZXZlbmluZ0JhbmRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V2ZW5pbmctYmFuZHMnKSE7XG4gIHByaXZhdGUgbW9ybmluZ0JhbmRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vcm5pbmctYmFuZHMnKSE7XG5cbiAgcHJpdmF0ZSBwcmlzbUNhcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHJpc20tY2FyZCcpITtcbiAgcHJpdmF0ZSBwcmlzbVN0YXR1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcmlzbS1zdGF0dXMnKSE7XG4gIHByaXZhdGUgcHJpc21TbGlkZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHJpc20tc2xpZGVyJykgYXMgSFRNTElucHV0RWxlbWVudDtcblxuICBwcml2YXRlIHZlbnRDYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZlbnQtY2FyZCcpITtcbiAgcHJpdmF0ZSB2ZW50U3RhdHVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZlbnQtc3RhdHVzJykhO1xuICBwcml2YXRlIGJ0bkNvb2xWZW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb29sLXZlbnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5XaW5kUHVsc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXdpbmQtcHVsc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blRpdGxlR2xvc3NhcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRpdGxlLWdsb3NzYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuR2xvc3NhcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZWR1TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZWR1LW1vZGFsJykhO1xuICBwcml2YXRlIGVkdVRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlZHUtdGFnJykhO1xuICBwcml2YXRlIGVkdVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS10aXRsZScpITtcbiAgcHJpdmF0ZSBlZHVCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS1ib2R5JykhO1xuICBwcml2YXRlIGVkdVZvY2FiID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VkdS12b2NhYicpITtcbiAgcHJpdmF0ZSBidG5FZHVTa2lwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1lZHUtc2tpcCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkVkdU5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWVkdS1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBnbG9zc2FyeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LW1vZGFsJykhO1xuICBwcml2YXRlIGdsb3NzYXJ5TGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1saXN0JykhO1xuICBwcml2YXRlIGJ0bkdsb3NzYXJ5Q2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdsb3NzYXJ5LWNsb3NlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbmRNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtbW9kYWwnKSE7XG4gIHByaXZhdGUgZW5kVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC10YWcnKSE7XG4gIHByaXZhdGUgZW5kVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXRpdGxlJykhO1xuICBwcml2YXRlIGVuZEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLWJvZHknKSE7XG4gIHByaXZhdGUgZW5kRGV0ZWN0aW9ucyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtZGV0ZWN0aW9ucycpITtcbiAgcHJpdmF0ZSBlbmRDbG91ZHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLWNsb3VkcycpITtcbiAgcHJpdmF0ZSBlbmRGbGFyZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLWZsYXJlcycpITtcbiAgcHJpdmF0ZSBlbmRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtc2NvcmUnKSE7XG4gIHByaXZhdGUgYnRuU2FuZGJveCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2FuZGJveCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlc3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBjb25zdHJ1Y3RvcihzdGF0ZTogR2FtZVN0YXRlLCBhdWRpbzogR2FtZUF1ZGlvKSB7XG4gICAgdGhpcy5zdGF0ZSA9IHN0YXRlO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLnBvcHVsYXRlR2xvc3NhcnkoKTtcbiAgICB0aGlzLmJ1aWxkU3BlY3RyYSgpO1xuICAgIHRoaXMuYmluZENvbnRyb2xzKCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9wdWxhdGVHbG9zc2FyeSgpOiB2b2lkIHtcbiAgICB0aGlzLmdsb3NzYXJ5TGlzdC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGVudHJ5IG9mIEdMT1NTQVJZX0VOVFJJRVMpIHtcbiAgICAgIGNvbnN0IGRpdiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgZGl2LmNsYXNzTmFtZSA9ICdnbG9zc2FyeS1pdGVtJztcbiAgICAgIGRpdi5pbm5lckhUTUwgPSBgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LXRlcm1cIj4ke2VudHJ5LnRlcm19PC9kaXY+PGRpdiBjbGFzcz1cImdsb3NzYXJ5LWRlZlwiPiR7ZW50cnkuZGVmaW5pdGlvbn08L2Rpdj5gO1xuICAgICAgdGhpcy5nbG9zc2FyeUxpc3QuYXBwZW5kQ2hpbGQoZGl2KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU3BlY3RyYSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5ldmVuaW5nTGluZXNCdWlsdCkgcmV0dXJuO1xuICAgIHRoaXMuZXZlbmluZ0xpbmVzQnVpbHQgPSB0cnVlO1xuICAgIHRoaXMuZXZlbmluZ0JhbmRzLmlubmVySFRNTCA9ICcnO1xuICAgIHRoaXMubW9ybmluZ0JhbmRzLmlubmVySFRNTCA9ICcnO1xuICAgIHRoaXMubW9ybmluZ0J1dHRvbnMuY2xlYXIoKTtcblxuICAgIGZvciAoY29uc3QgbGluZSBvZiB0aGlzLnN0YXRlLmxpbmVzKSB7XG4gICAgICAvLyBFdmVuaW5nIHJlZmVyZW5jZSBsaW5lIChhbHdheXMgcHJlc2VudClcbiAgICAgIGNvbnN0IGV2RWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGV2RWwuY2xhc3NOYW1lID0gJ3NwZWMtbGluZS1idG4nO1xuICAgICAgZXZFbC5zdHlsZS5sZWZ0ID0gYCR7bGluZS5wb3NpdGlvblBjdH0lYDtcbiAgICAgIGV2RWwuc3R5bGUucG9pbnRlckV2ZW50cyA9ICdub25lJztcbiAgICAgIGV2RWwuaW5uZXJIVE1MID0gYDxkaXYgY2xhc3M9XCJzcGVjLWxpbmUtYmFyXCI+PC9kaXY+PHNwYW4gY2xhc3M9XCJzcGVjLWxpbmUtdGFnXCI+JHtsaW5lLmVsZW1lbnR9ICR7bGluZS53YXZlbGVuZ3RoTm19PC9zcGFuPmA7XG4gICAgICB0aGlzLmV2ZW5pbmdCYW5kcy5hcHBlbmRDaGlsZChldkVsKTtcblxuICAgICAgLy8gTW9ybmluZyBpbnRlcmFjdGl2ZSBzcGVjdHJhbCBsaW5lXG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3NwZWMtbGluZS1idG4nO1xuICAgICAgYnRuLnN0eWxlLmxlZnQgPSBgJHtsaW5lLnBvc2l0aW9uUGN0fSVgO1xuICAgICAgYnRuLnNldEF0dHJpYnV0ZSgnYXJpYS1sYWJlbCcsIGAke2xpbmUuZWxlbWVudH0gJHtsaW5lLndhdmVsZW5ndGhObX0gbmFub21ldGVycyBtb3JuaW5nIHNwZWN0cmFsIGxpbmVgKTtcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgPGRpdiBjbGFzcz1cInNwZWMtbGluZS1iYXJcIj48L2Rpdj48c3BhbiBjbGFzcz1cInNwZWMtbGluZS10YWdcIj4ke2xpbmUuZWxlbWVudH08L3NwYW4+YDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnN0YXRlLmNsaWNrU3BlY3RyYWxMaW5lKGxpbmUuaWQpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLm1vcm5pbmdCYW5kcy5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgdGhpcy5tb3JuaW5nQnV0dG9ucy5zZXQobGluZS5pZCwgYnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRDb250cm9scygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5zdGF0ZS5zdGFydE5ld0dhbWUoZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5UaXRsZUdsb3NzYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuR2xvc3NhcnkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLm9wZW5HbG9zc2FyeSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5HbG9zc2FyeUNsb3NlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zdGF0ZS5zZXRHbG9zc2FyeU9wZW4oZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1NvdW5kOiBPZmYnIDogJ1NvdW5kOiBPbic7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkVkdU5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnN0YXRlLmFkdmFuY2VQb3B1cCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5FZHVTa2lwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zdGF0ZS5za2lwVHV0b3JpYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMucHJpc21TbGlkZXIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnN0YXRlLnNldFByaXNtVXNlclBvcyhOdW1iZXIodGhpcy5wcmlzbVNsaWRlci52YWx1ZSkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Db29sVmVudC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc3RhdGUuYWN0aXZhdGVUaGVybWFsVmVudCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5XaW5kUHVsc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnN0YXRlLnRyaWdnZXJXaW5kUHVsc2UoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU2FuZGJveC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuZW5kTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnN0YXRlLmNvbnRpbnVlU2FuZGJveCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZXN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5lbmRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc3RhdGUuc3RhcnROZXdHYW1lKHRydWUpO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIGZvciBpbnN0cnVtZW50cyAmIHNwZWN0cmFsIGNhdGNoZXNcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgaWYgKHRoaXMuc3RhdGUuYWN0aXZlUG9wdXApIHtcbiAgICAgICAgaWYgKGUuY29kZSA9PT0gJ0VudGVyJyB8fCBlLmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zdGF0ZS5hZHZhbmNlUG9wdXAoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zdGF0ZS5nbG9zc2FyeU9wZW4pIHtcbiAgICAgICAgaWYgKGUuY29kZSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgICAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgICAgdGhpcy5zdGF0ZS5zZXRHbG9zc2FyeU9wZW4oZmFsc2UpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhdGUudHJpZ2dlcldpbmRQdWxzZSgpO1xuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlDJykge1xuICAgICAgICB0aGlzLnN0YXRlLmFjdGl2YXRlVGhlcm1hbFZlbnQoKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnS2V5UScpIHtcbiAgICAgICAgdGhpcy5zdGF0ZS5udWRnZVByaXNtKC0xNCk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0tleUUnKSB7XG4gICAgICAgIHRoaXMuc3RhdGUubnVkZ2VQcmlzbSgxNCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMScpIHtcbiAgICAgICAgdGhpcy5zdGF0ZS5jbGlja1NwZWN0cmFsTGluZSgnZmUtNDM4Jyk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMicpIHtcbiAgICAgICAgdGhpcy5zdGF0ZS5jbGlja1NwZWN0cmFsTGluZSgnZmUtNTI3Jyk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMycpIHtcbiAgICAgICAgdGhpcy5zdGF0ZS5jbGlja1NwZWN0cmFsTGluZSgnZmUtNjE5Jyk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnNCcpIHtcbiAgICAgICAgdGhpcy5zdGF0ZS5jbGlja1NwZWN0cmFsTGluZSgnZmUtNjQ5Jyk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5vbignc3RhdGVDaGFuZ2VkJywgKCkgPT4gdGhpcy5yZW5kZXIoKSk7XG4gICAgdGhpcy5zdGF0ZS5vbigndG9hc3QnLCAobXNnLCB0b25lKSA9PiB0aGlzLnNob3dUb2FzdChtc2csIHRvbmUpKTtcbiAgICB0aGlzLnN0YXRlLm9uKCdwb3B1cCcsIChwb3B1cCkgPT4gdGhpcy5yZW5kZXJQb3B1cChwb3B1cCkpO1xuICAgIHRoaXMuc3RhdGUub24oJ3NmeCcsIChuYW1lKSA9PiB0aGlzLmF1ZGlvLnBsYXkobmFtZSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuR2xvc3NhcnkoKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5zZXRHbG9zc2FyeU9wZW4odHJ1ZSk7XG4gICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93VG9hc3QobXNnOiBzdHJpbmcsIHRvbmU6ICdpbmZvJyB8ICd3YXJuJyB8ICdzdWNjZXNzJyk6IHZvaWQge1xuICAgIHRoaXMuc3RhdHVzVG9hc3QudGV4dENvbnRlbnQgPSBtc2c7XG4gICAgdGhpcy5zdGF0dXNUb2FzdC5jbGFzc05hbWUgPSBgdmlzaWJsZSAke3RvbmV9YDtcbiAgICBpZiAodGhpcy50b2FzdFRpbWVyICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMudG9hc3RUaW1lcik7XG4gICAgfVxuICAgIHRoaXMudG9hc3RUaW1lciA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMuc3RhdHVzVG9hc3QuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIH0sIDMyMDApO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJQb3B1cChwb3B1cDogRWR1UG9wdXAgfCBudWxsKTogdm9pZCB7XG4gICAgaWYgKCFwb3B1cCkge1xuICAgICAgdGhpcy5lZHVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5lZHVUYWcudGV4dENvbnRlbnQgPSBwb3B1cC50YWc7XG4gICAgdGhpcy5lZHVUaXRsZS50ZXh0Q29udGVudCA9IHBvcHVwLnRpdGxlO1xuICAgIHRoaXMuZWR1Qm9keS50ZXh0Q29udGVudCA9IHBvcHVwLmJvZHk7XG4gICAgdGhpcy5lZHVWb2NhYi5pbm5lckhUTUwgPSBgPHN0cm9uZz5LZXkgVGVybSBcdTIwMTQgJHtwb3B1cC52b2NhYlRlcm19Ojwvc3Ryb25nPiAke3BvcHVwLnZvY2FiRGVmfWA7XG5cbiAgICBpZiAocG9wdXAuaXNUdXRvcmlhbCkge1xuICAgICAgdGhpcy5idG5FZHVTa2lwLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5idG5FZHVOZXh0LnRleHRDb250ZW50ID1cbiAgICAgICAgcG9wdXAuc3RlcEluZGV4ID09PSBwb3B1cC50b3RhbFN0ZXBzID8gJ0JlZ2luIE9ic2VydmF0aW9uIScgOiAnTmV4dCBTdGVwIFx1MjE5Mic7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYnRuRWR1U2tpcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuYnRuRWR1TmV4dC50ZXh0Q29udGVudCA9ICdHb3QgSXQhJztcbiAgICB9XG5cbiAgICB0aGlzLmVkdU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXIoKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuc3RhdGU7XG4gICAgY29uc3QgaXNQbGF5aW5nID0gcy5zY3JlZW4gPT09ICdwbGF5aW5nJztcbiAgICBjb25zdCBpc1RpdGxlID0gcy5zY3JlZW4gPT09ICd0aXRsZSc7XG4gICAgY29uc3QgbW9kYWxPcGVuID1cbiAgICAgIEJvb2xlYW4ocy5hY3RpdmVQb3B1cCkgfHxcbiAgICAgIHMuZ2xvc3NhcnlPcGVuIHx8XG4gICAgICBzLnNjcmVlbiA9PT0gJ3ZpY3RvcnknIHx8XG4gICAgICBzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJztcblxuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1RpdGxlIHx8IHMuZ2xvc3NhcnlPcGVuKTtcbiAgICB0aGlzLnRvcEh1ZC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBpc1RpdGxlIHx8IG1vZGFsT3Blbik7XG4gICAgdGhpcy56b25lU3RyaXAuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzUGxheWluZyB8fCBtb2RhbE9wZW4pO1xuICAgIHRoaXMuYm90dG9tQ29uc29sZS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBpc1RpdGxlIHx8IG1vZGFsT3Blbik7XG5cbiAgICAvLyBUb3AgSFVEIHZhbHVlc1xuICAgIHRoaXMuaHVkUGhhc2UudGV4dENvbnRlbnQgPSBzLnNhbmRib3hNb2RlID8gJ0ZyZWUnIDogYCR7cy5waGFzZX0gLyAzYDtcbiAgICB0aGlzLmh1ZERldGVjdGlvbnMudGV4dENvbnRlbnQgPSBzLnNhbmRib3hNb2RlXG4gICAgICA/IGAke3MuZGV0ZWN0aW9uc31gXG4gICAgICA6IGAke3MuZGV0ZWN0aW9uc30gLyAke3MudGFyZ2V0RGV0ZWN0aW9uc31gO1xuXG4gICAgY29uc3QgdGVtcFN0ciA9IGAke01hdGgucm91bmQocy50ZXJtaW5hdG9yVGVtcEMpLnRvTG9jYWxlU3RyaW5nKCl9XHUwMEIwQ2A7XG4gICAgdGhpcy5odWRUZW1wLnRleHRDb250ZW50ID0gdGVtcFN0cjtcbiAgICB0aGlzLmh1ZFRlbXAuY2xhc3NOYW1lID0gYGh1ZC12YWx1ZSAke3MudGVybWluYXRvclRlbXBDID4gMjA1MCA/ICdkYW5nZXInIDogJ2FtYmVyJ31gO1xuICAgIGNvbnN0IHpvbmVUZXJtID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3pvbmUtdGVybS10YWcnKTtcbiAgICBpZiAoem9uZVRlcm0pIHtcbiAgICAgIHpvbmVUZXJtLnRleHRDb250ZW50ID0gYEV2ZW5pbmcgVGVybWluYXRvciBcdTAwQjcgJHt0ZW1wU3RyfWA7XG4gICAgfVxuXG4gICAgY29uc3Qgc2lnID0gTWF0aC5yb3VuZChzLnNpZ25hbCk7XG4gICAgdGhpcy5odWRTaWduYWxUZXh0LnRleHRDb250ZW50ID0gYCR7c2lnfSVgO1xuICAgIHRoaXMuaHVkU2lnbmFsVGV4dC5jbGFzc05hbWUgPSBgaHVkLXZhbHVlICR7c2lnIDwgMzUgPyAnZGFuZ2VyJyA6ICdjeWFuJ31gO1xuICAgIHRoaXMuaHVkU2lnbmFsQmFyLnN0eWxlLndpZHRoID0gYCR7c2lnfSVgO1xuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBNYXRoLnJvdW5kKHMuc2NvcmUpLnRvTG9jYWxlU3RyaW5nKCk7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gdGhpcy5hdWRpby5pc011dGVkKCkgPyAnU291bmQ6IE9mZicgOiAnU291bmQ6IE9uJztcblxuICAgIC8vIFNwZWN0cmFsIGxpbmVzIHZpc3VhbCB1cGRhdGVcbiAgICBjb25zdCBwcmlzbUVyciA9IHMuZ2V0UHJpc21FcnJvcigpO1xuICAgIGNvbnN0IGRyaWZ0ZWQgPSBzLnNvbGFyRmxhcmVBY3RpdmUgJiYgIXMuaXNQcmlzbUFsaWduZWQoKTtcbiAgICB0aGlzLnNwZWN0cnVtRXZlbmluZy5jbGFzc0xpc3QudG9nZ2xlKCdkcmlmdGVkJywgZHJpZnRlZCk7XG4gICAgdGhpcy5zcGVjdHJ1bU1vcm5pbmcuY2xhc3NMaXN0LnRvZ2dsZSgnZHJpZnRlZCcsIGRyaWZ0ZWQpO1xuICAgIGNvbnN0IHNoaWZ0UHggPSBkcmlmdGVkID8gcHJpc21FcnIgKiAwLjQyIDogMDtcbiAgICB0aGlzLmV2ZW5pbmdCYW5kcy5zdHlsZS50cmFuc2Zvcm0gPSBgdHJhbnNsYXRlWCgke3NoaWZ0UHh9cHgpYDtcbiAgICB0aGlzLm1vcm5pbmdCYW5kcy5zdHlsZS50cmFuc2Zvcm0gPSBgdHJhbnNsYXRlWCgke3NoaWZ0UHh9cHgpYDtcblxuICAgIGxldCBhY3RpdmVEaXNhcHBlYXJpbmdDb3VudCA9IDA7XG4gICAgZm9yIChjb25zdCBsaW5lIG9mIHMubGluZXMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IHRoaXMubW9ybmluZ0J1dHRvbnMuZ2V0KGxpbmUuaWQpO1xuICAgICAgaWYgKCFidG4pIGNvbnRpbnVlO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2Rpc2FwcGVhcmluZycsIGxpbmUuZGlzYXBwZWFyaW5nKTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdjYXVnaHQnLCBsaW5lLmNhdWdodEZsYXNoID4gMCk7XG4gICAgICBpZiAobGluZS5kaXNhcHBlYXJpbmcpIGFjdGl2ZURpc2FwcGVhcmluZ0NvdW50Kys7XG4gICAgfVxuXG4gICAgLy8gRHluYW1pYyBjb25zb2xlIGluc3RydWN0aW9uIGhpbnQgKGRldmljZS1hd2FyZSlcbiAgICBjb25zdCBpc1RvdWNoID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgIGlmIChkcmlmdGVkKSB7XG4gICAgICB0aGlzLmNvbnNvbGVIaW50LnRleHRDb250ZW50ID0gaXNUb3VjaFxuICAgICAgICA/ICdTT0xBUiBGTEFSRTogRHJhZyB0aGUgUHJpc20gc2xpZGVyIHVudGlsIGxvY2tlZCEnXG4gICAgICAgIDogJ1NPTEFSIEZMQVJFOiBEcmFnIFByaXNtIHNsaWRlciAob3IgcHJlc3MgUSAvIEUpIHRvIHJlLWxvY2shJztcbiAgICB9IGVsc2UgaWYgKHMudGhlcm1hbFN1cmdlQWN0aXZlKSB7XG4gICAgICB0aGlzLmNvbnNvbGVIaW50LnRleHRDb250ZW50ID0gaXNUb3VjaFxuICAgICAgICA/ICdUSEVSTUFMIFNVUkdFOiBUYXAgXCJDb29sIFRlcm1pbmF0b3JcIiB0byByZXN0b3JlIGlyb24gcmFpbiEnXG4gICAgICAgIDogJ1RIRVJNQUwgU1VSR0U6IENsaWNrIFwiQ29vbCBUZXJtaW5hdG9yXCIgKG9yIHByZXNzIEMpIHRvIGNvb2whJztcbiAgICB9IGVsc2UgaWYgKGFjdGl2ZURpc2FwcGVhcmluZ0NvdW50ID4gMCkge1xuICAgICAgdGhpcy5jb25zb2xlSGludC50ZXh0Q29udGVudCA9IGlzVG91Y2hcbiAgICAgICAgPyAnSVJPTiBSQUlOIERFVEVDVEVEISBUYXAgdGhlIGdsb3dpbmcgZGlzYXBwZWFyaW5nIEZlIGxpbmUgYmVsb3chJ1xuICAgICAgICA6ICdJUk9OIFJBSU4gREVURUNURUQhIENsaWNrIHRoZSBnbG93aW5nIGRpc2FwcGVhcmluZyBGZSBsaW5lIChvciBwcmVzcyAxXHUyMDEzNCkhJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jb25zb2xlSGludC50ZXh0Q29udGVudCA9IGlzVG91Y2hcbiAgICAgICAgPyAnRHJhZyBpbiB0aGUgc2t5IHRvIHN0ZWVyIGdvbGRlbiB2YXBvciBjbG91ZHMgYWNyb3NzIHRoZSB0ZXJtaW5hdG9yISdcbiAgICAgICAgOiAnRHJhZy9jbGljayBza3kgKG9yIFdBU0QpIHRvIHN0ZWVyIGdvbGRlbiB2YXBvciBjbG91ZHMgYWNyb3NzIHRoZSB0ZXJtaW5hdG9yISc7XG4gICAgfVxuXG4gICAgLy8gUHJpc20gdG9vbCBjYXJkXG4gICAgdGhpcy5wcmlzbUNhcmQuY2xhc3NMaXN0LnRvZ2dsZSgnYWxlcnQnLCBkcmlmdGVkKTtcbiAgICB0aGlzLnByaXNtU3RhdHVzLnRleHRDb250ZW50ID0gZHJpZnRlZFxuICAgICAgPyBgRHJpZnQ6ICR7cHJpc21FcnIgPiAwID8gJysnIDogJyd9JHtNYXRoLnJvdW5kKHByaXNtRXJyKX0gbm1gXG4gICAgICA6ICdQcmlzbTogTG9ja2VkJztcbiAgICBpZiAoTnVtYmVyKHRoaXMucHJpc21TbGlkZXIudmFsdWUpICE9PSBNYXRoLnJvdW5kKHMucHJpc21Vc2VyUG9zKSkge1xuICAgICAgdGhpcy5wcmlzbVNsaWRlci52YWx1ZSA9IFN0cmluZyhNYXRoLnJvdW5kKHMucHJpc21Vc2VyUG9zKSk7XG4gICAgfVxuXG4gICAgLy8gVGhlcm1hbCB2ZW50IHRvb2wgY2FyZFxuICAgIHRoaXMudmVudENhcmQuY2xhc3NMaXN0LnRvZ2dsZSgnYWxlcnQnLCBzLnRoZXJtYWxTdXJnZUFjdGl2ZSk7XG4gICAgdGhpcy52ZW50U3RhdHVzLnRleHRDb250ZW50ID0gcy50aGVybWFsU3VyZ2VBY3RpdmUgPyAnVGhlcm1hbDogU1VSR0UhJyA6ICdUaGVybWFsOiBPcHRpbWFsJztcbiAgICB0aGlzLmJ0bkNvb2xWZW50LmNsYXNzTGlzdC50b2dnbGUoJ3VyZ2VudCcsIHMudGhlcm1hbFN1cmdlQWN0aXZlKTtcbiAgICB0aGlzLmJ0bkNvb2xWZW50LmRpc2FibGVkID0gcy5jb29sQ29vbGRvd24gPiAwO1xuICAgIHRoaXMuYnRuQ29vbFZlbnQudGV4dENvbnRlbnQgPVxuICAgICAgcy5jb29sQ29vbGRvd24gPiAwID8gYENvb2xpbmcgKCR7cy5jb29sQ29vbGRvd24udG9GaXhlZCgxKX1zKWAgOiAnQ29vbCBUZXJtaW5hdG9yJztcblxuICAgIC8vIFdpbmQgcHVsc2UgYnV0dG9uXG4gICAgdGhpcy5idG5XaW5kUHVsc2UuZGlzYWJsZWQgPSBzLndpbmRQdWxzZUNvb2xkb3duID4gMDtcbiAgICB0aGlzLmJ0bldpbmRQdWxzZS50ZXh0Q29udGVudCA9XG4gICAgICBzLndpbmRQdWxzZUNvb2xkb3duID4gMCA/IGBDaGFyZ2luZyAoJHtzLndpbmRQdWxzZUNvb2xkb3duLnRvRml4ZWQoMSl9cylgIDogJ1dpbmQgUHVsc2UnO1xuXG4gICAgLy8gRW5kLW9mLW1pc3Npb24gbW9kYWwgKFZpY3Rvcnkgb3IgR2FtZSBPdmVyKVxuICAgIGlmIChzLnNjcmVlbiA9PT0gJ3ZpY3RvcnknIHx8IHMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICBjb25zdCB3b24gPSBzLnNjcmVlbiA9PT0gJ3ZpY3RvcnknO1xuICAgICAgdGhpcy5lbmRUYWcudGV4dENvbnRlbnQgPSB3b24gPyAnU2NpZW50aWZpYyBEaXNjb3ZlcnkgQ29uZmlybWVkJyA6ICdPYnNlcnZhdG9yeSBTaWduYWwgTG9zdCc7XG4gICAgICB0aGlzLmVuZFRpdGxlLnRleHRDb250ZW50ID0gd29uXG4gICAgICAgID8gJ1dBU1AtNzZiIElyb24tUmFpbiBSZXBvcnQgUHVibGlzaGVkISdcbiAgICAgICAgOiAnUmVjYWxpYnJhdGUgJiBUcnkgQWdhaW4nO1xuICAgICAgdGhpcy5lbmRCb2R5LnRleHRDb250ZW50ID0gd29uXG4gICAgICAgID8gJ091dHN0YW5kaW5nIHdvcmssIEV4b3BsYW5ldCBTcGVjdHJvc2NvcGlzdCEgQnkgY2F0Y2hpbmcgMTAgZGlzYXBwZWFyaW5nIGlyb24tdmFwb3IgbGluZXMgYmV0d2VlbiB0aGUgRXZlbmluZyBhbmQgTW9ybmluZyB0ZXJtaW5hdG9ycywgeW91IHByb3ZlZCB0aGF0IDIsNDAwXHUwMEIwQyBkYXlzaWRlIGlyb24gY29uZGVuc2VzIGludG8gbW9sdGVuIGlyb24gcmFpbiBhY3Jvc3MgV0FTUC03NmJcdTIwMTlzIDEsNTAwXHUwMEIwQyBuaWdodHNpZGUhJ1xuICAgICAgICA6ICdTb2xhciBmbGFyZXMgYW5kIHRoZXJtYWwgc3VyZ2VzIG92ZXJ3aGVsbWVkIHRoZSBzcGVjdHJvZ3JhcGggc2lnbmFsLiBSZW1lbWJlciB0byBjZW50ZXIgdGhlIFByaXNtIHNsaWRlciBkdXJpbmcgZmxhcmVzIGFuZCBjb29sIHRoZSB0ZXJtaW5hdG9yIGR1cmluZyBzdXJnZXMhJztcbiAgICAgIHRoaXMuZW5kRGV0ZWN0aW9ucy50ZXh0Q29udGVudCA9IGAke3MuZGV0ZWN0aW9uc31gO1xuICAgICAgdGhpcy5lbmRDbG91ZHMudGV4dENvbnRlbnQgPSBgJHtzLmNsb3Vkc0NvbmRlbnNlZH1gO1xuICAgICAgdGhpcy5lbmRGbGFyZXMudGV4dENvbnRlbnQgPSBgJHtzLmZsYXJlc0NhbGlicmF0ZWR9YDtcbiAgICAgIHRoaXMuZW5kU2NvcmUudGV4dENvbnRlbnQgPSBNYXRoLnJvdW5kKHMuc2NvcmUpLnRvTG9jYWxlU3RyaW5nKCk7XG4gICAgICB0aGlzLmJ0blNhbmRib3guY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXdvbik7XG4gICAgICB0aGlzLmVuZE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVuZE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxNQUFNO0FBQzdCLGFBQUssS0FBSztBQUNWLGFBQUssVUFBVTtBQUNmLGFBQUssT0FBTyxRQUFRO0FBQUEsTUFDdEI7QUFhQSxlQUFTLFlBQVksU0FBUyxPQUFPLElBQUksU0FBUyxNQUFNO0FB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Q25CLGtCQUFVLEtBQUssY0FBYztBQUFBLE1BQy9CO0FBQUEsTUFDQSxTQUFTO0FBQ1Asa0JBQVUsU0FBUztBQUNuQixrQkFBVSxLQUFLLGNBQWM7QUFBQSxNQUMvQjtBQUFBLE1BQ0EsWUFBWTtBQUNWLGtCQUFVLGFBQWEsSUFBSTtBQUFBLE1BQzdCO0FBQUEsTUFDQSxvQkFBb0I7QUFDbEIsa0JBQVUsa0JBQWtCLElBQUk7QUFBQSxNQUNsQztBQUFBLE1BQ0Esc0JBQXNCO0FBQ3BCLGtCQUFVLG9CQUFvQixJQUFJO0FBQUEsTUFDcEM7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE1BQUksU0FBUyxlQUFlLFdBQVc7QUFDckMsYUFBUyxpQkFBaUIsb0JBQW9CLE1BQU0sS0FBSyxLQUFLLENBQUM7QUFBQSxFQUNqRSxPQUFPO0FBQ0wsU0FBSyxLQUFLO0FBQUEsRUFDWjsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
