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

  // ../tmp/pf-build-phaser-shim-VhJrh7/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-VhJrh7/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/LabScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/sim/bus.ts
  var labBus = new eventemitter3_default();

  // src/sim/physics.ts
  var PAYLOAD_KG = 100;
  var EARTH_ORB_VEL_KMS = 7.91;
  var EARTH_ESC_VEL_KMS = 11.19;
  var G0_KMS = 980665e-8;
  var PLANET_PRESETS = {
    earth: { massEarths: 1, radiusEarths: 1, preset: "earth" },
    super: { massEarths: 10, radiusEarths: 2, preset: "super" },
    mega: { massEarths: 14, radiusEarths: 2.2, preset: "mega" }
  };
  var PROPULSION_SPECS = {
    chemical: {
      id: "chemical",
      name: "Chemical Rocket",
      shortName: "Chemical",
      ispSeconds: 360,
      exhaustVelKmS: 360 * G0_KMS,
      // 3.53 km/s average sea-level-to-vacuum chemical exhaust
      deltaVReductionFactor: 1,
      structuralFraction: 0.115,
      maxAchievableMassRatio: 1200,
      // Beyond ~1,200x, multi-stage chemical rockets hit the structural Super-Earth trap
      accentColor: 16756280,
      accentHex: "#ffae38",
      spriteKey: "rocket_chemical"
    },
    nuclear: {
      id: "nuclear",
      name: "Nuclear-Thermal Rocket",
      shortName: "Nuclear-Thermal",
      ispSeconds: 880,
      exhaustVelKmS: 880 * G0_KMS,
      // 8.63 km/s
      deltaVReductionFactor: 1,
      structuralFraction: 0.11,
      maxAchievableMassRatio: 220,
      accentColor: 3729663,
      accentHex: "#38e8ff",
      spriteKey: "rocket_nuclear"
    },
    laser: {
      id: "laser",
      name: "Laser-Beam Launcher",
      shortName: "Laser-Beam",
      ispSeconds: 1450,
      exhaustVelKmS: 1450 * G0_KMS,
      // 14.22 km/s (external ground power, light reaction mass)
      deltaVReductionFactor: 1,
      structuralFraction: 0.08,
      maxAchievableMassRatio: 140,
      accentColor: 3601822,
      accentHex: "#36f59e",
      spriteKey: "rocket_laser"
    },
    tether: {
      id: "tether",
      name: "Orbital Tether / Skyhook",
      shortName: "Orbital Tether",
      ispSeconds: 360,
      exhaustVelKmS: 360 * G0_KMS,
      // Uses chemical booster, but skyhook cuts delta-v by 48%!
      deltaVReductionFactor: 0.52,
      structuralFraction: 0.1,
      maxAchievableMassRatio: 500,
      accentColor: 12616956,
      accentHex: "#c084fc",
      spriteKey: "rocket_tether"
    }
  };
  function computeLaunchPhysics(planet, propId) {
    const spec = PROPULSION_SPECS[propId];
    const m = Math.max(0.5, Math.min(15, planet.massEarths));
    const r = Math.max(0.8, Math.min(3, planet.radiusEarths));
    const surfaceGravityG = m / (r * r);
    const potentialFactor = Math.sqrt(m / r);
    const orbitalVelocityKmS = EARTH_ORB_VEL_KMS * potentialFactor;
    const escapeVelocityKmS = EARTH_ESC_VEL_KMS * potentialFactor;
    const dragGravityLossKmS = 1.55 * (0.42 + 0.58 * surfaceGravityG);
    const requiredDeltaVKmS = orbitalVelocityKmS + dragGravityLossKmS;
    const effectiveDeltaVKmS = requiredDeltaVKmS * spec.deltaVReductionFactor;
    const ve = spec.exhaustVelKmS;
    const idealMassRatio = Math.exp(effectiveDeltaVKmS / ve);
    const ratioUnits = effectiveDeltaVKmS / ve;
    const stagesNeeded = Math.max(2, Math.min(5, Math.ceil(ratioUnits * 0.85)));
    const dvPerStage = effectiveDeltaVKmS / stagesNeeded;
    const eps = Math.min(0.18, spec.structuralFraction + Math.max(0, surfaceGravityG - 1) * 0.014);
    const expNeg = Math.exp(-dvPerStage / ve);
    let stageRatio;
    if (expNeg <= eps + 0.025) {
      stageRatio = 16;
    } else {
      stageRatio = (1 - eps) / (expNeg - eps);
    }
    let realisticMassRatio = Math.pow(stageRatio, stagesNeeded);
    realisticMassRatio = Math.min(realisticMassRatio, 9999999);
    const totalLiftoffTons = PAYLOAD_KG * realisticMassRatio / 1e3;
    const canReachOrbit = realisticMassRatio <= spec.maxAchievableMassRatio;
    const logActual = Math.log10(Math.max(1.1, realisticMassRatio));
    const logMax = Math.log10(spec.maxAchievableMassRatio);
    const marginRatio = Math.max(0.28, Math.min(1.35, logMax / Math.max(0.1, logActual)));
    const fuelGaugePercent = Math.max(
      8,
      Math.min(100, (Math.log10(Math.max(2, realisticMassRatio)) - 0.3) / 4.4 * 100)
    );
    let severity = "ok";
    if (!canReachOrbit) {
      severity = "danger";
    } else if (realisticMassRatio > spec.maxAchievableMassRatio * 0.35 || realisticMassRatio > 110) {
      severity = "warn";
    }
    const rocketVisualScale = Math.max(
      0.78,
      Math.min(2.45, 0.72 + fuelGaugePercent / 100 * 1.73)
    );
    let sizeAnalogyTitle;
    let sizeAnalogyText;
    if (!canReachOrbit) {
      sizeAnalogyTitle = "MOUNTAIN-SIZED TRAP!";
      sizeAnalogyText = `${Math.round(totalLiftoffTons).toLocaleString()} tons \u2014 a literal mountain of fuel just to lift one tiny 100 kg satellite!`;
    } else if (totalLiftoffTons < 2.5) {
      sizeAnalogyTitle = "SLEEK & LIGHTWEIGHT";
      sizeAnalogyText = `About ${totalLiftoffTons.toFixed(1)} tons \u2014 roughly the weight of an SUV for a 100 kg satellite!`;
    } else if (totalLiftoffTons < 25) {
      sizeAnalogyTitle = "COMPACT LAUNCHER";
      sizeAnalogyText = `About ${Math.round(totalLiftoffTons)} tons \u2014 like 1 to 2 school buses of fuel. Easily doable!`;
    } else if (totalLiftoffTons < 180) {
      sizeAnalogyTitle = "HEAVY ROCKET";
      sizeAnalogyText = `About ${Math.round(totalLiftoffTons)} tons \u2014 as heavy as a blue whale, right near the practical limit.`;
    } else {
      sizeAnalogyTitle = "SKYSCRAPER-SIZED!";
      sizeAnalogyText = `${Math.round(totalLiftoffTons).toLocaleString()} tons \u2014 heavier than a cargo ship! Barely feasible.`;
    }
    return {
      surfaceGravityG,
      orbitalVelocityKmS,
      escapeVelocityKmS,
      dragGravityLossKmS,
      requiredDeltaVKmS,
      effectiveDeltaVKmS,
      idealMassRatio,
      realisticMassRatio,
      payloadKg: PAYLOAD_KG,
      totalLiftoffTons,
      stagesNeeded,
      canReachOrbit,
      marginRatio,
      fuelGaugePercent,
      severity,
      rocketVisualScale,
      sizeAnalogyTitle,
      sizeAnalogyText
    };
  }
  function formatMassRatio(ratio) {
    if (ratio >= 1e6) return `${(ratio / 1e6).toFixed(1)}M\xD7`;
    if (ratio >= 1e4) return `${Math.round(ratio).toLocaleString()}\xD7`;
    if (ratio >= 100) return `${Math.round(ratio)}\xD7`;
    return `${ratio.toFixed(1)}\xD7`;
  }

  // src/scenes/LabScene.ts
  var LabScene = class extends import_phaser.default.Scene {
    screenMode = "title";
    planet = { ...PLANET_PRESETS.super };
    propulsion = "chemical";
    calc = computeLaunchPhysics(this.planet, this.propulsion);
    phase = "ready";
    simSpeed = 1;
    isPaused = false;
    milestones = {
      earthBaseline: false,
      chemicalTrap: false,
      superEarthOrbit: false,
      megaEarthOrbit: false
    };
    // Layout geometry (updated on resize & create)
    viewW = 1280;
    viewH = 720;
    stageCenterX = 460;
    stageCenterY = 380;
    planetCenterX = 460;
    planetCenterY = 580;
    planetDrawRadius = 170;
    orbitDrawRadius = 265;
    isPortrait = false;
    // Graphics layers
    bgGfx;
    wellGfx;
    worldGfx;
    fxGfx;
    overlayGfx;
    // Sprites
    rocketSprite;
    satelliteSprite;
    laserTowerSprite;
    skyhookSprite;
    // Canvas blueprint callout texts
    dimLabel;
    wellLabel;
    orbitStampText;
    telemetryText;
    // Flight state
    simTime = 0;
    flightProgress = 0;
    // 0..1 ascent
    orbitAngle = -Math.PI / 2;
    skyhookAngle = -Math.PI / 2 - 0.55;
    orbitLockTimer = 0;
    crashTimer = 0;
    stagesDropped = 0;
    tetherCaught = false;
    displayedRocketScale = 1;
    // Live craft telemetry
    craftX = 0;
    craftY = 0;
    craftAngle = 0;
    altitudeKm = 0;
    velocityKmS = 0;
    trailPoints = [];
    particles = [];
    spentStages = [];
    pulseRings = [];
    scanLineY = 0;
    resizeHandler;
    constructor() {
      super({ key: "LabScene" });
    }
    preload() {
      this.load.image("rocket_chemical", "assets/sprites/rocket_chemical.png");
      this.load.image("rocket_nuclear", "assets/sprites/rocket_nuclear.png");
      this.load.image("rocket_laser", "assets/sprites/rocket_laser.png");
      this.load.image("rocket_tether", "assets/sprites/rocket_tether.png");
      this.load.image("satellite", "assets/sprites/satellite.png");
      this.load.image("station_skyhook", "assets/sprites/station_skyhook.png");
      this.load.image("laser_tower", "assets/sprites/laser_tower.png");
    }
    create() {
      this.bgGfx = this.add.graphics().setDepth(0);
      this.wellGfx = this.add.graphics().setDepth(2);
      this.worldGfx = this.add.graphics().setDepth(4);
      this.fxGfx = this.add.graphics().setDepth(8);
      this.overlayGfx = this.add.graphics().setDepth(12);
      this.laserTowerSprite = this.add.image(0, 0, "laser_tower").setOrigin(0.5, 0.92).setDepth(6).setVisible(false);
      this.skyhookSprite = this.add.image(0, 0, "station_skyhook").setOrigin(0.5, 0.5).setDepth(7).setVisible(false);
      this.rocketSprite = this.add.image(0, 0, PROPULSION_SPECS[this.propulsion].spriteKey).setOrigin(0.5, 0.94).setDepth(9);
      this.satelliteSprite = this.add.image(0, 0, "satellite").setOrigin(0.5, 0.5).setDepth(10).setVisible(false);
      const monoFont = '"Space Mono", monospace';
      const uiFont = '"Chakra Petch", sans-serif';
      this.dimLabel = this.add.text(0, 0, "", {
        fontFamily: monoFont,
        fontSize: "12px",
        color: "#ffae38",
        backgroundColor: "rgba(7, 17, 32, 0.82)",
        padding: { x: 6, y: 3 }
      }).setOrigin(0, 0.5).setDepth(13);
      this.wellLabel = this.add.text(0, 0, "GRAVITY WELL (-- Earth)", {
        fontFamily: monoFont,
        fontSize: "10px",
        color: "#9cecff"
      }).setOrigin(0, 0).setDepth(13);
      this.orbitStampText = this.add.text(0, 0, "", {
        fontFamily: uiFont,
        fontSize: "20px",
        fontStyle: "bold",
        color: "#36f59e",
        backgroundColor: "rgba(7, 22, 34, 0.88)",
        padding: { x: 12, y: 6 }
      }).setOrigin(0.5, 0.5).setDepth(15).setVisible(false);
      this.telemetryText = this.add.text(0, 0, "", {
        fontFamily: monoFont,
        fontSize: "12px",
        color: "#eef7ff",
        backgroundColor: "rgba(7, 17, 32, 0.80)",
        padding: { x: 7, y: 4 }
      }).setOrigin(0.5, 1).setDepth(14).setVisible(false);
      this.bindBusEvents();
      this.updateLayout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.updateLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        this.unbindBusEvents();
      });
      this.displayedRocketScale = this.calc.rocketVisualScale;
      this.resetToLaunchpad(false);
      this.emitSnapshot();
    }
    onRequestPlanet = (planet) => {
      this.setPlanet(planet);
    };
    onRequestPropulsion = (prop) => {
      this.setPropulsion(prop);
    };
    onRequestLaunch = () => {
      this.launch();
    };
    onRequestReset = () => {
      this.resetToLaunchpad(true);
    };
    onRequestSimSpeed = (speed) => {
      this.simSpeed = speed;
      this.emitSnapshot();
    };
    onRequestStartLab = () => {
      this.startLab();
    };
    bindBusEvents() {
      labBus.on("requestPlanet", this.onRequestPlanet);
      labBus.on("requestPropulsion", this.onRequestPropulsion);
      labBus.on("requestLaunch", this.onRequestLaunch);
      labBus.on("requestReset", this.onRequestReset);
      labBus.on("requestSimSpeed", this.onRequestSimSpeed);
      labBus.on("requestStartLab", this.onRequestStartLab);
    }
    unbindBusEvents() {
      labBus.off("requestPlanet", this.onRequestPlanet);
      labBus.off("requestPropulsion", this.onRequestPropulsion);
      labBus.off("requestLaunch", this.onRequestLaunch);
      labBus.off("requestReset", this.onRequestReset);
      labBus.off("requestSimSpeed", this.onRequestSimSpeed);
      labBus.off("requestStartLab", this.onRequestStartLab);
    }
    setMilestones(saved) {
      this.milestones = {
        earthBaseline: Boolean(saved.earthBaseline),
        chemicalTrap: Boolean(saved.chemicalTrap),
        superEarthOrbit: Boolean(saved.superEarthOrbit),
        megaEarthOrbit: Boolean(saved.megaEarthOrbit)
      };
      this.emitSnapshot();
    }
    startLab() {
      this.screenMode = "playing";
      this.emitSnapshot();
    }
    setPlanet(planet) {
      this.planet = { ...planet };
      this.calc = computeLaunchPhysics(this.planet, this.propulsion);
      if (this.phase !== "ready") {
        this.resetToLaunchpad(false);
      }
      this.updateLayout(this.viewW, this.viewH);
      this.emitSnapshot();
    }
    setPropulsion(prop) {
      this.propulsion = prop;
      this.calc = computeLaunchPhysics(this.planet, this.propulsion);
      if (this.rocketSprite) {
        this.rocketSprite.setTexture(PROPULSION_SPECS[prop].spriteKey);
      }
      if (this.phase !== "ready") {
        this.resetToLaunchpad(false);
      }
      this.emitSnapshot();
    }
    setPaused(paused) {
      this.isPaused = paused;
    }
    launch() {
      if (this.screenMode === "title") {
        this.screenMode = "playing";
      }
      if (this.phase === "ascending" || this.phase === "tether_catch") {
        return;
      }
      this.resetToLaunchpad(false);
      this.phase = "ascending";
      this.flightProgress = 0;
      this.stagesDropped = 0;
      this.tetherCaught = false;
      this.orbitLockTimer = 0;
      this.crashTimer = 0;
      this.trailPoints = [];
      this.particles = [];
      this.spentStages = [];
      this.pulseRings = [];
      this.skyhookAngle = -Math.PI / 2 - 0.55;
      const spec = PROPULSION_SPECS[this.propulsion];
      labBus.emit("sfx", this.propulsion === "laser" ? "laser" : "ignite");
      labBus.emit("flightEvent", {
        type: "launch",
        title: `LIFTOFF \xB7 ${spec.name.toUpperCase()}`,
        body: this.calc.canReachOrbit ? `Climbing toward ${this.calc.orbitalVelocityKmS.toFixed(1)} km/s orbital speed (${this.calc.stagesNeeded} stages).` : `Warning: Massive ${formatMassRatio(this.calc.realisticMassRatio)} fuel ratio! Fighting exponential gravity losses...`,
        tone: this.calc.canReachOrbit ? "info" : "warn"
      });
      this.pulseRings.push({
        x: this.planetCenterX,
        y: this.planetCenterY - this.planetDrawRadius,
        radius: 10,
        maxRadius: 95,
        life: 0,
        maxLife: 0.75,
        color: spec.accentColor
      });
      this.emitSnapshot();
    }
    resetToLaunchpad(notify = true) {
      this.phase = "ready";
      this.flightProgress = 0;
      this.orbitLockTimer = 0;
      this.crashTimer = 0;
      this.stagesDropped = 0;
      this.tetherCaught = false;
      this.altitudeKm = 0;
      this.velocityKmS = 0;
      this.trailPoints = [];
      this.particles = [];
      this.spentStages = [];
      this.pulseRings = [];
      if (this.rocketSprite) {
        this.rocketSprite.setVisible(true).setAlpha(1).setRotation(0);
      }
      if (this.satelliteSprite) {
        this.satelliteSprite.setVisible(false);
      }
      if (this.orbitStampText) {
        this.orbitStampText.setVisible(false);
      }
      if (this.telemetryText) {
        this.telemetryText.setVisible(false);
      }
      if (notify) {
        labBus.emit("sfx", "click");
        labBus.emit("flightEvent", {
          type: "reset",
          title: "LAUNCHPAD RESET",
          body: "Adjust planet mass/radius or switch propulsion tech, then press LAUNCH.",
          tone: "info"
        });
      }
      this.emitSnapshot();
    }
    updateLayout(width, height) {
      this.viewW = Math.max(320, width);
      this.viewH = Math.max(320, height);
      this.isPortrait = this.viewW <= 780 || this.viewH > this.viewW && this.viewW <= 900;
      const topSafe = this.isPortrait ? 96 : 58;
      let availW = this.viewW;
      let availH = this.viewH - topSafe;
      if (this.isPortrait) {
        const deckH = Math.min(this.viewH * 0.47, 385);
        availH = Math.max(175, this.viewH - topSafe - deckH);
        this.stageCenterX = this.viewW * 0.5;
        this.stageCenterY = topSafe + availH * 0.54;
      } else {
        const deckW = Math.min(Math.max(280, this.viewW * 0.32), 336);
        availW = Math.max(260, this.viewW - deckW - 18);
        this.stageCenterX = availW * 0.5;
        this.stageCenterY = topSafe + availH * 0.53;
      }
      const minDim = Math.min(availW, availH);
      const radiusFactor = 0.78 + (this.planet.radiusEarths - 0.8) / 2.2 * 0.34;
      this.planetDrawRadius = Math.max(66, minDim * 0.24 * radiusFactor);
      this.orbitDrawRadius = Math.max(this.planetDrawRadius + 58, minDim * 0.41);
      this.planetCenterX = this.stageCenterX;
      this.planetCenterY = this.stageCenterY + this.planetDrawRadius * 0.16;
      if (this.laserTowerSprite) {
        const towerAngle = -Math.PI / 2 + 0.24;
        const tx = this.planetCenterX + Math.cos(towerAngle) * (this.planetDrawRadius - 2);
        const ty = this.planetCenterY + Math.sin(towerAngle) * (this.planetDrawRadius - 2);
        const towerScale = Math.max(0.14, Math.min(0.24, minDim / 2400));
        this.laserTowerSprite.setPosition(tx, ty).setRotation(towerAngle + Math.PI / 2).setScale(towerScale);
      }
      this.drawBlueprintGrid();
    }
    drawBlueprintGrid() {
      if (!this.bgGfx) return;
      this.bgGfx.clear();
      this.bgGfx.fillStyle(463652, 1);
      this.bgGfx.fillRect(0, 0, this.viewW, this.viewH);
      this.bgGfx.fillStyle(860477, 0.55);
      this.bgGfx.fillCircle(this.planetCenterX, this.planetCenterY, this.orbitDrawRadius * 1.45);
      this.bgGfx.fillStyle(1125198, 0.35);
      this.bgGfx.fillCircle(this.planetCenterX, this.planetCenterY, this.orbitDrawRadius * 0.95);
      const minor = 32;
      this.bgGfx.lineStyle(1, 3729663, 0.06);
      for (let x = 0; x <= this.viewW; x += minor) {
        this.bgGfx.lineBetween(x, 0, x, this.viewH);
      }
      for (let y = 0; y <= this.viewH; y += minor) {
        this.bgGfx.lineBetween(0, y, this.viewW, y);
      }
      const major = 128;
      this.bgGfx.lineStyle(1, 3729663, 0.14);
      for (let x = 0; x <= this.viewW; x += major) {
        this.bgGfx.lineBetween(x, 0, x, this.viewH);
      }
      for (let y = 0; y <= this.viewH; y += major) {
        this.bgGfx.lineBetween(0, y, this.viewW, y);
      }
      this.bgGfx.lineStyle(1.5, 3729663, 0.32);
      const pad = 16;
      this.bgGfx.lineBetween(pad, this.viewH - pad, pad + 18, this.viewH - pad);
      this.bgGfx.lineBetween(pad, this.viewH - pad, pad, this.viewH - pad - 18);
    }
    update(_time, delta) {
      if (this.isPaused) return;
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.simTime += dt;
      this.scanLineY = (this.scanLineY + dt * 36) % Math.max(1, this.viewH);
      this.displayedRocketScale += (this.calc.rocketVisualScale - this.displayedRocketScale) * Math.min(1, dt * 8);
      if (this.phase === "ready") {
        this.skyhookAngle += dt * 0.42;
      } else if (this.phase === "ascending" && this.propulsion === "tether") {
        const targetMeetAngle = -Math.PI / 2 + 0.68;
        const startAngle = targetMeetAngle - 0.85;
        const t = Math.min(1, this.flightProgress / 0.62);
        this.skyhookAngle = startAngle + (targetMeetAngle - startAngle) * t;
      } else if (this.phase === "tether_catch" || this.phase === "orbit_locked") {
        this.skyhookAngle += dt * this.simSpeed * 0.72;
      }
      const effDt = dt * this.simSpeed;
      if (this.phase === "ascending" || this.phase === "tether_catch") {
        this.updateFlight(effDt);
      } else if (this.phase === "orbit_locked") {
        this.orbitLockTimer += dt;
        this.orbitAngle += effDt * 0.85;
        this.craftX = this.planetCenterX + Math.cos(this.orbitAngle) * this.orbitDrawRadius;
        this.craftY = this.planetCenterY + Math.sin(this.orbitAngle) * this.orbitDrawRadius;
        this.craftAngle = this.orbitAngle + Math.PI / 2;
        this.altitudeKm = 420;
        this.velocityKmS = this.calc.orbitalVelocityKmS;
      } else if (this.phase === "suborbital_crash") {
        this.crashTimer += dt;
      } else {
        this.craftX = this.planetCenterX;
        this.craftY = this.planetCenterY - this.planetDrawRadius;
        this.craftAngle = 0;
        this.altitudeKm = 0;
        this.velocityKmS = 0;
      }
      this.updateParticles(dt);
      this.renderFrame();
    }
    getTrajectoryPoint(t, succeeds) {
      const startAngle = -Math.PI / 2;
      const r0 = this.planetDrawRadius;
      const rOrb = this.orbitDrawRadius;
      if (succeeds) {
        const easeR = 1 - Math.pow(1 - t, 2.2);
        const r = r0 + (rOrb - r0) * easeR;
        const sweep = Math.pow(t, 1.55) * 1.45;
        const theta = startAngle + sweep;
        const x = this.planetCenterX + Math.cos(theta) * r;
        const y = this.planetCenterY + Math.sin(theta) * r;
        const tNext = Math.min(1, t + 0.01);
        const rNext = r0 + (rOrb - r0) * (1 - Math.pow(1 - tNext, 2.2));
        const thNext = startAngle + Math.pow(tNext, 1.55) * 1.45;
        const x2 = this.planetCenterX + Math.cos(thNext) * rNext;
        const y2 = this.planetCenterY + Math.sin(thNext) * rNext;
        const angle = Math.atan2(y2 - y, x2 - x) + Math.PI / 2;
        return { x, y, angle };
      } else {
        const peakFrac = Math.max(0.28, Math.min(0.76, this.calc.marginRatio * 0.85));
        const maxAlt = (rOrb - r0) * peakFrac;
        const alt = Math.sin(t * Math.PI) * maxAlt;
        const r = r0 + Math.max(0, alt);
        const sweep = t * (0.65 + peakFrac * 0.55);
        const theta = startAngle + sweep;
        const x = this.planetCenterX + Math.cos(theta) * r;
        const y = this.planetCenterY + Math.sin(theta) * r;
        const tNext = Math.min(1, t + 0.01);
        const rNext = r0 + Math.max(0, Math.sin(tNext * Math.PI) * maxAlt);
        const thNext = startAngle + tNext * (0.65 + peakFrac * 0.55);
        const x2 = this.planetCenterX + Math.cos(thNext) * rNext;
        const y2 = this.planetCenterY + Math.sin(thNext) * rNext;
        const angle = Math.atan2(y2 - y, x2 - x) + Math.PI / 2;
        return { x, y, angle };
      }
    }
    updateFlight(dt) {
      const flightDuration = 4.6;
      this.flightProgress = Math.min(1, this.flightProgress + dt / flightDuration);
      const succeeds = this.calc.canReachOrbit;
      const pt = this.getTrajectoryPoint(this.flightProgress, succeeds);
      this.craftX = pt.x;
      this.craftY = pt.y;
      this.craftAngle = pt.angle;
      const altFrac = Math.max(
        0,
        (Math.hypot(pt.x - this.planetCenterX, pt.y - this.planetCenterY) - this.planetDrawRadius) / Math.max(1, this.orbitDrawRadius - this.planetDrawRadius)
      );
      this.altitudeKm = Math.round(altFrac * 420);
      if (succeeds) {
        this.velocityKmS = this.calc.orbitalVelocityKmS * Math.pow(this.flightProgress, 0.85);
      } else {
        const peakVel = this.calc.orbitalVelocityKmS * Math.min(0.72, this.calc.marginRatio * 0.78);
        this.velocityKmS = peakVel * Math.sin(this.flightProgress * Math.PI * 0.85);
      }
      if (this.trailPoints.length === 0 || Math.hypot(
        pt.x - this.trailPoints[this.trailPoints.length - 1].x,
        pt.y - this.trailPoints[this.trailPoints.length - 1].y
      ) > 5) {
        this.trailPoints.push({ x: pt.x, y: pt.y });
      }
      if (this.propulsion === "chemical" || this.propulsion === "nuclear") {
        const stageMarks = [0.28, 0.54, 0.76];
        const maxDrops = Math.min(stageMarks.length, this.calc.stagesNeeded - 1);
        if (this.stagesDropped < maxDrops && this.flightProgress >= stageMarks[this.stagesDropped]) {
          this.stagesDropped++;
          this.spawnSpentStage();
          labBus.emit("sfx", "stage");
        }
      }
      if (this.propulsion === "tether" && succeeds && !this.tetherCaught && this.flightProgress >= 0.62) {
        this.tetherCaught = true;
        this.phase = "tether_catch";
        labBus.emit("sfx", "tether_catch");
        this.pulseRings.push({
          x: this.craftX,
          y: this.craftY,
          radius: 6,
          maxRadius: 72,
          life: 0,
          maxLife: 0.65,
          color: 12616956
        });
        labBus.emit("flightEvent", {
          type: "tether_catch",
          title: "SKYHOOK TETHER LATCHED!",
          body: "Momentum transfer engaged \u2014 slinging the 100 kg satellite into stable orbit!",
          tone: "info"
        });
      }
      const burning = succeeds ? this.flightProgress < 0.96 : this.flightProgress < 0.56;
      if (burning && !(this.propulsion === "tether" && this.tetherCaught)) {
        this.spawnExhaust();
      }
      if (this.flightProgress >= 1) {
        if (succeeds) {
          this.onOrbitLocked();
        } else {
          this.onSuborbitalCrash();
        }
      }
    }
    spawnExhaust() {
      const spec = PROPULSION_SPECS[this.propulsion];
      const backAngle = this.craftAngle + Math.PI / 2;
      const nozzleDist = 20;
      const nx = this.craftX + Math.cos(backAngle) * nozzleDist;
      const ny = this.craftY + Math.sin(backAngle) * nozzleDist;
      for (let i = 0; i < 2; i++) {
        const spread = (Math.random() - 0.5) * 0.45;
        const spd = 65 + Math.random() * 85;
        this.particles.push({
          x: nx,
          y: ny,
          vx: Math.cos(backAngle + spread) * spd,
          vy: Math.sin(backAngle + spread) * spd,
          life: 0,
          maxLife: 0.28 + Math.random() * 0.22,
          size: 2.5 + Math.random() * 3.5,
          color: this.propulsion === "chemical" ? i === 0 ? 16756280 : 16734774 : spec.accentColor
        });
      }
    }
    spawnSpentStage() {
      const backAngle = this.craftAngle + Math.PI / 2;
      this.spentStages.push({
        x: this.craftX + Math.cos(backAngle) * 14,
        y: this.craftY + Math.sin(backAngle) * 14,
        vx: Math.cos(backAngle) * 32 + (Math.random() - 0.5) * 18,
        vy: Math.sin(backAngle) * 32 + 25,
        angle: this.craftAngle,
        vAngle: (Math.random() > 0.5 ? 1 : -1) * (1.8 + Math.random() * 1.4),
        life: 0,
        length: 14,
        width: 6
      });
    }
    onOrbitLocked() {
      this.phase = "orbit_locked";
      this.orbitLockTimer = 0;
      this.orbitAngle = Math.atan2(
        this.craftY - this.planetCenterY,
        this.craftX - this.planetCenterX
      );
      this.rocketSprite.setVisible(false);
      this.satelliteSprite.setVisible(true);
      labBus.emit("sfx", "orbit_lock");
      for (let i = 0; i < 3; i++) {
        this.pulseRings.push({
          x: this.craftX,
          y: this.craftY,
          radius: 8 + i * 10,
          maxRadius: 95 + i * 38,
          life: -i * 0.14,
          maxLife: 0.95,
          color: i === 1 ? 3729663 : 3601822
        });
      }
      const unlocked = [];
      if (!this.milestones.earthBaseline && this.planet.massEarths <= 1.2 && this.planet.radiusEarths <= 1.15 && this.propulsion === "chemical") {
        this.milestones.earthBaseline = true;
        unlocked.push("Earth Baseline Orbit");
      }
      if (!this.milestones.superEarthOrbit && this.planet.massEarths >= 8) {
        this.milestones.superEarthOrbit = true;
        unlocked.push("Conquer Super-Earth Orbit");
      }
      if (!this.milestones.megaEarthOrbit && this.planet.massEarths >= 13) {
        this.milestones.megaEarthOrbit = true;
        unlocked.push("Mega-Earth Mastery");
      }
      const spec = PROPULSION_SPECS[this.propulsion];
      labBus.emit("flightEvent", {
        type: "orbit_locked",
        title: "\u2605 STABLE ORBIT ACHIEVED!",
        body: `The 100 kg CubeSat locked into orbit at ${this.calc.orbitalVelocityKmS.toFixed(1)} km/s using ${spec.name}!${unlocked.length ? ` Unlocked: ${unlocked.join(", ")}!` : ""}`,
        tone: "success"
      });
      for (const u of unlocked) {
        labBus.emit("milestoneUnlocked", u);
      }
      this.emitSnapshot();
    }
    onSuborbitalCrash() {
      this.phase = "suborbital_crash";
      this.crashTimer = 0;
      this.rocketSprite.setVisible(false);
      labBus.emit("sfx", "crash");
      for (let i = 0; i < 2; i++) {
        this.pulseRings.push({
          x: this.craftX,
          y: this.craftY,
          radius: 6,
          maxRadius: 72 + i * 28,
          life: -i * 0.1,
          maxLife: 0.85,
          color: i === 0 ? 16731501 : 16756280
        });
      }
      for (let i = 0; i < 18; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 30 + Math.random() * 90;
        this.particles.push({
          x: this.craftX,
          y: this.craftY,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.35,
          size: 2.5 + Math.random() * 3,
          color: i % 2 === 0 ? 16731501 : 16756280
        });
      }
      const unlocked = [];
      if (!this.milestones.chemicalTrap && this.planet.massEarths >= 8 && this.propulsion === "chemical") {
        this.milestones.chemicalTrap = true;
        unlocked.push("Witness the Rocket Equation Trap");
      }
      labBus.emit("flightEvent", {
        type: "suborbital_crash",
        title: "SUBORBITAL IMPACT \u2014 ROCKET EQUATION TRAP!",
        body: `Fuel ran out short of ${this.calc.orbitalVelocityKmS.toFixed(1)} km/s! Try Nuclear-Thermal, Laser-Beam, or Orbital Tether to break out of this gravity well.`,
        tone: "danger"
      });
      for (const u of unlocked) {
        labBus.emit("milestoneUnlocked", u);
      }
      this.emitSnapshot();
    }
    updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
      for (let i = this.spentStages.length - 1; i >= 0; i--) {
        const s = this.spentStages[i];
        s.life += dt;
        if (s.life > 2.2) {
          this.spentStages.splice(i, 1);
          continue;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.angle += s.vAngle * dt;
      }
      for (let i = this.pulseRings.length - 1; i >= 0; i--) {
        const r = this.pulseRings[i];
        r.life += dt;
        if (r.life >= r.maxLife) {
          this.pulseRings.splice(i, 1);
        }
      }
    }
    renderFrame() {
      this.worldGfx.clear();
      this.fxGfx.clear();
      this.overlayGfx.clear();
      this.wellGfx.clear();
      this.overlayGfx.lineStyle(1, 3729663, 0.08);
      this.overlayGfx.lineBetween(0, this.scanLineY, this.viewW, this.scanLineY);
      const orbitColor = this.phase === "orbit_locked" ? 3601822 : 3729663;
      const orbitAlpha = this.phase === "orbit_locked" ? 0.85 : 0.34;
      this.drawDashedCircle(
        this.worldGfx,
        this.planetCenterX,
        this.planetCenterY,
        this.orbitDrawRadius,
        orbitColor,
        orbitAlpha,
        this.phase === "orbit_locked" ? 2.5 : 1.5
      );
      const atmoR = this.planetDrawRadius * (1.13 + Math.min(0.08, this.calc.surfaceGravityG * 0.02));
      this.worldGfx.fillStyle(1797288, 0.16);
      this.worldGfx.fillCircle(this.planetCenterX, this.planetCenterY, atmoR);
      this.worldGfx.lineStyle(1, 3729663, 0.28);
      this.worldGfx.strokeCircle(this.planetCenterX, this.planetCenterY, atmoR);
      this.worldGfx.fillStyle(862023, 1);
      this.worldGfx.fillCircle(this.planetCenterX, this.planetCenterY, this.planetDrawRadius);
      this.worldGfx.lineStyle(1, 3729663, 0.18);
      this.worldGfx.strokeCircle(this.planetCenterX, this.planetCenterY, this.planetDrawRadius * 0.66);
      this.worldGfx.strokeCircle(this.planetCenterX, this.planetCenterY, this.planetDrawRadius * 0.33);
      this.worldGfx.lineBetween(
        this.planetCenterX - this.planetDrawRadius,
        this.planetCenterY,
        this.planetCenterX + this.planetDrawRadius,
        this.planetCenterY
      );
      this.worldGfx.lineBetween(
        this.planetCenterX,
        this.planetCenterY - this.planetDrawRadius,
        this.planetCenterX,
        this.planetCenterY + this.planetDrawRadius
      );
      const rimColor = this.planet.massEarths >= 13 ? 16739211 : this.planet.massEarths >= 6 ? 16756280 : 3729663;
      this.worldGfx.lineStyle(2.5, rimColor, 0.9);
      this.worldGfx.strokeCircle(this.planetCenterX, this.planetCenterY, this.planetDrawRadius);
      const padX = this.planetCenterX;
      const padY = this.planetCenterY - this.planetDrawRadius;
      this.worldGfx.lineStyle(2, 10284287, 0.9);
      this.worldGfx.lineBetween(padX - 24, padY, padX + 24, padY);
      this.worldGfx.lineStyle(1.5, 3729663, 0.65);
      this.worldGfx.lineBetween(padX - 18, padY, padX - 18, padY - 18);
      this.worldGfx.lineBetween(padX - 18, padY - 18, padX - 8, padY - 18);
      const predColor = this.calc.canReachOrbit ? 3601822 : 16731501;
      this.worldGfx.lineStyle(2, predColor, this.phase === "ready" ? 0.62 : 0.25);
      let prev = this.getTrajectoryPoint(0, this.calc.canReachOrbit);
      for (let i = 1; i <= 36; i++) {
        const t = i / 36;
        const cur = this.getTrajectoryPoint(t, this.calc.canReachOrbit);
        if (i % 2 === 1) {
          this.worldGfx.lineBetween(prev.x, prev.y, cur.x, cur.y);
        }
        prev = cur;
      }
      if (this.trailPoints.length > 1) {
        const spec = PROPULSION_SPECS[this.propulsion];
        const trailColor = this.phase === "suborbital_crash" ? 16731501 : spec.accentColor;
        this.fxGfx.lineStyle(2.5, trailColor, 0.92);
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(this.trailPoints[0].x, this.trailPoints[0].y);
        for (let i = 1; i < this.trailPoints.length; i++) {
          this.fxGfx.lineTo(this.trailPoints[i].x, this.trailPoints[i].y);
        }
        this.fxGfx.strokePath();
      }
      const isLaser = this.propulsion === "laser";
      this.laserTowerSprite.setVisible(isLaser);
      if (isLaser && this.phase === "ascending" && this.flightProgress < 0.95) {
        const dishX = this.laserTowerSprite.x;
        const dishY = this.laserTowerSprite.y - 16;
        const pulse = 0.65 + 0.35 * Math.sin(this.simTime * 28);
        this.fxGfx.lineStyle(6, 3601822, 0.24 * pulse);
        this.fxGfx.lineBetween(dishX, dishY, this.craftX, this.craftY);
        this.fxGfx.lineStyle(2.5, 10284287, 0.95);
        this.fxGfx.lineBetween(dishX, dishY, this.craftX, this.craftY);
      }
      const isTether = this.propulsion === "tether";
      this.skyhookSprite.setVisible(isTether);
      if (isTether) {
        const hubR = this.orbitDrawRadius + 16;
        const hx = this.planetCenterX + Math.cos(this.skyhookAngle) * hubR;
        const hy = this.planetCenterY + Math.sin(this.skyhookAngle) * hubR;
        const hubScale = Math.max(0.11, Math.min(0.17, this.orbitDrawRadius / 1900));
        this.skyhookSprite.setPosition(hx, hy).setRotation(this.skyhookAngle + Math.PI / 2).setScale(hubScale);
        const tipX = this.tetherCaught && this.phase === "tether_catch" ? this.craftX : this.planetCenterX + Math.cos(this.skyhookAngle) * (this.orbitDrawRadius - 36);
        const tipY = this.tetherCaught && this.phase === "tether_catch" ? this.craftY : this.planetCenterY + Math.sin(this.skyhookAngle) * (this.orbitDrawRadius - 36);
        this.fxGfx.lineStyle(2, 12616956, 0.88);
        this.fxGfx.lineBetween(hx, hy, tipX, tipY);
        this.fxGfx.fillStyle(16756280, 1);
        this.fxGfx.fillCircle(tipX, tipY, 4);
      }
      const baseRocketH = Math.max(50, Math.min(82, this.orbitDrawRadius * 0.26));
      const readyScale = baseRocketH / 512 * this.displayedRocketScale;
      const flightScale = Math.max(0.085, baseRocketH / 512 * (0.72 + this.displayedRocketScale * 0.16));
      if (this.phase === "ready") {
        this.rocketSprite.setVisible(true).setPosition(padX, padY + 2).setRotation(0).setScale(readyScale);
        const visH = 360 * readyScale;
        const bx = padX + Math.max(26, 36 * this.displayedRocketScale);
        const topY = padY - visH;
        const bracketColor = this.calc.severity === "danger" ? 16731501 : this.calc.severity === "warn" ? 16756280 : 3601822;
        this.overlayGfx.lineStyle(1.5, bracketColor, 0.85);
        this.overlayGfx.lineBetween(bx, padY, bx, topY);
        this.overlayGfx.lineBetween(bx - 5, padY, bx + 5, padY);
        this.overlayGfx.lineBetween(bx - 5, topY, bx + 5, topY);
        const weightStr = this.calc.totalLiftoffTons >= 1e3 ? `${Math.round(this.calc.totalLiftoffTons).toLocaleString()} t` : `${this.calc.totalLiftoffTons.toFixed(1)} t`;
        const trapTag = !this.calc.canReachOrbit ? "\nMOUNTAIN TRAP!" : "";
        this.dimLabel.setVisible(true).setPosition(bx + 8, (padY + topY) * 0.5).setColor(
          this.calc.severity === "danger" ? "#ff4d6d" : this.calc.severity === "warn" ? "#ffae38" : "#36f59e"
        ).setText(`${weightStr}
${formatMassRatio(this.calc.realisticMassRatio)} fuel${trapTag}`);
      } else if (this.phase === "ascending" || this.phase === "tether_catch") {
        this.rocketSprite.setVisible(true).setPosition(this.craftX, this.craftY).setRotation(this.craftAngle).setScale(flightScale);
        this.dimLabel.setVisible(false);
      } else {
        this.rocketSprite.setVisible(false);
        this.dimLabel.setVisible(false);
      }
      if (this.phase === "orbit_locked") {
        const satScale = Math.max(0.09, Math.min(0.14, this.orbitDrawRadius / 2200));
        this.satelliteSprite.setVisible(true).setPosition(this.craftX, this.craftY).setRotation(this.orbitAngle + Math.PI / 2).setScale(satScale);
        const lockPulse = 22 + Math.sin(this.orbitLockTimer * 5) * 4;
        this.overlayGfx.lineStyle(2, 3601822, 0.9);
        this.overlayGfx.strokeCircle(this.craftX, this.craftY, lockPulse);
        this.overlayGfx.lineStyle(1.5, 3729663, 0.75);
        this.overlayGfx.lineBetween(
          this.craftX - lockPulse - 6,
          this.craftY,
          this.craftX - lockPulse + 4,
          this.craftY
        );
        this.overlayGfx.lineBetween(
          this.craftX + lockPulse - 4,
          this.craftY,
          this.craftX + lockPulse + 6,
          this.craftY
        );
        this.orbitStampText.setVisible(true).setPosition(this.planetCenterX, this.planetCenterY).setColor("#36f59e").setText(`\u2605 ORBITAL LOCK CONFIRMED
100 kg SAT \xB7 ${this.calc.orbitalVelocityKmS.toFixed(1)} km/s`);
      } else if (this.phase === "suborbital_crash") {
        this.satelliteSprite.setVisible(false);
        this.orbitStampText.setVisible(true).setPosition(this.planetCenterX, this.planetCenterY).setColor("#ff4d6d").setText("\u2715 SUBORBITAL IMPACT\nROCKET EQUATION TRAP");
      } else {
        this.satelliteSprite.setVisible(false);
        this.orbitStampText.setVisible(false);
      }
      if (this.phase === "ascending" || this.phase === "tether_catch") {
        this.telemetryText.setVisible(true).setPosition(this.planetCenterX, this.planetCenterY + 12).setText(
          `ALT: ${this.altitudeKm} km  |  VEL: ${this.velocityKmS.toFixed(1)} / ${this.calc.orbitalVelocityKmS.toFixed(1)} km/s`
        );
      } else {
        this.telemetryText.setVisible(false);
      }
      for (const p of this.particles) {
        const a = 1 - p.life / p.maxLife;
        this.fxGfx.fillStyle(p.color, a);
        this.fxGfx.fillCircle(p.x, p.y, p.size * a);
      }
      for (const s of this.spentStages) {
        const a = Math.max(0, 1 - s.life / 2.2);
        const dx = Math.cos(s.angle) * s.length * 0.5;
        const dy = Math.sin(s.angle) * s.length * 0.5;
        this.fxGfx.lineStyle(s.width, 10284287, a * 0.85);
        this.fxGfx.lineBetween(s.x - dx, s.y - dy, s.x + dx, s.y + dy);
      }
      for (const r of this.pulseRings) {
        if (r.life < 0) continue;
        const frac = r.life / r.maxLife;
        const curR = r.radius + (r.maxRadius - r.radius) * frac;
        this.fxGfx.lineStyle(2.5 * (1 - frac), r.color, 1 - frac);
        this.fxGfx.strokeCircle(r.x, r.y, curR);
      }
      this.drawGravityWellInset();
    }
    drawGravityWellInset() {
      const showWell = !this.isPortrait && this.viewH >= 460 && this.viewW >= 780;
      this.wellLabel.setVisible(showWell);
      if (!showWell) return;
      const w = 186;
      const h = 104;
      const x0 = 16;
      const y0 = this.viewH - h - 16;
      this.wellGfx.fillStyle(463652, 0.84);
      this.wellGfx.fillRoundedRect(x0, y0, w, h, 6);
      this.wellGfx.lineStyle(1, 3729663, 0.36);
      this.wellGfx.strokeRoundedRect(x0, y0, w, h, 6);
      this.wellLabel.setPosition(x0 + 8, y0 + 6);
      const topY = y0 + 28;
      const cx = x0 + w * 0.5;
      const halfW = w * 0.44;
      const earthDepth = 16;
      this.wellGfx.lineStyle(1.5, 3729663, 0.45);
      this.drawWellCurve(cx, topY, halfW, earthDepth, true);
      const wellRatio = this.planet.massEarths / this.planet.radiusEarths;
      const curDepth = Math.min(68, Math.max(10, earthDepth * Math.pow(wellRatio, 0.72)));
      const wellColor = wellRatio >= 4.5 ? 16731501 : wellRatio >= 2.2 ? 16756280 : 3601822;
      this.wellGfx.lineStyle(2.2, wellColor, 0.95);
      this.drawWellCurve(cx, topY, halfW, curDepth, false);
    }
    drawWellCurve(cx, topY, halfW, depth, dashed) {
      const steps = 28;
      let prevX = cx - halfW;
      let prevY = topY;
      for (let i = 1; i <= steps; i++) {
        const u = i / steps * 2 - 1;
        const x = cx + u * halfW;
        const dip = 1 / (1 + Math.pow(u * 3.1, 2));
        const y = topY + dip * depth;
        if (!dashed || i % 2 === 1) {
          this.wellGfx.lineBetween(prevX, prevY, x, y);
        }
        prevX = x;
        prevY = y;
      }
    }
    drawDashedCircle(g, cx, cy, radius, color, alpha, lineWidth) {
      g.lineStyle(lineWidth, color, alpha);
      const segments = 64;
      for (let i = 0; i < segments; i += 2) {
        const a1 = i / segments * Math.PI * 2;
        const a2 = (i + 1) / segments * Math.PI * 2;
        g.beginPath();
        g.arc(cx, cy, radius, a1, a2, false);
        g.strokePath();
      }
    }
    getSnapshot() {
      const completedCount = Object.values(this.milestones).filter(Boolean).length;
      return {
        screen: this.screenMode,
        phase: this.phase,
        planet: { ...this.planet },
        propulsion: this.propulsion,
        calc: { ...this.calc },
        simSpeed: this.simSpeed,
        flightProgress: this.flightProgress,
        altitudeKm: this.altitudeKm,
        velocityKmS: this.velocityKmS,
        milestones: { ...this.milestones },
        score: completedCount * 250,
        lives: 3,
        player: {
          x: Math.round(this.craftX),
          y: Math.round(this.craftY),
          propulsion: this.propulsion,
          phase: this.phase
        }
      };
    }
    emitSnapshot() {
      labBus.emit("stateChanged", this.getSnapshot());
    }
  };

  // src/sim/education.ts
  var TUTORIAL_STEPS = [
    {
      kicker: "GUIDED TOUR \xB7 STEP 1 OF 3",
      title: "The Super-Earth Mystery",
      body: "Right now, your launchpad sits on a rocky Super-Earth with 10\xD7 Earth\u2019s mass and 2\xD7 Earth\u2019s radius. Standing on its surface only feels about 2.5\xD7 heavier than Earth\u2014so why might aliens living here be trapped forever?",
      callout: "Key Fact: Bigger planets have much deeper gravity wells. To stay in orbit here, a satellite must fly at 17.7 km/s\u2014more than DOUBLE Earth\u2019s orbital speed!"
    },
    {
      kicker: "GUIDED TOUR \xB7 STEP 2 OF 3",
      title: "Watch the Fuel Weight Gauge",
      body: "To fly faster, a rocket needs more fuel. But fuel is heavy\u2014so you need extra fuel just to lift your fuel! That snowball effect is called the Tsiolkovsky Rocket Equation.",
      callout: "Look at the rocket on the launchpad: on a Super-Earth, a Chemical Rocket swells to MOUNTAIN SIZE just to lift a tiny 100 kg satellite!"
    },
    {
      kicker: "GUIDED TOUR \xB7 STEP 3 OF 3",
      title: "Test & Conquer the Gravity Well",
      body: "Try pressing LAUNCH with the Chemical Rocket first to see the Rocket Equation Trap in action. Then switch to Nuclear-Thermal, Laser-Beam, or an Orbital Tether\u2014or tune the planet sliders\u2014to complete all 4 Lab Goals!",
      callout: 'Tip: Click any blue telemetry readout or "What\u2019s this?" button anytime for plain-English science definitions.'
    }
  ];
  var PROPULSION_EXPLANATIONS = {
    chemical: {
      kicker: "PROPULSION BRIEFING \xB7 CHEMICAL",
      title: "Chemical Rocket (Classic Fuel)",
      body: "Chemical rockets burn liquid fuel and oxygen for huge liftoff thrust, just like Earth\u2019s space rockets. However, their exhaust leaves the nozzle at a modest speed (Isp \u2248 450 s).",
      callout: "Why it gets trapped: On a Super-Earth, modest exhaust speed causes the fuel-to-payload mass ratio to explode exponentially\u2014requiring an impossibly giant rocket!"
    },
    nuclear: {
      kicker: "PROPULSION BRIEFING \xB7 NUCLEAR-THERMAL",
      title: "Nuclear-Thermal Rocket",
      body: "Instead of burning chemical fuel, a compact nuclear reactor superheats lightweight hydrogen gas and shoots it out the nozzle TWICE as fast (Isp \u2248 900 s).",
      callout: "Big Payoff: Doubling exhaust speed slashes the exponential fuel penalty! A mountain-sized chemical rocket shrinks into a sleek, launchable spacecraft."
    },
    laser: {
      kicker: "PROPULSION BRIEFING \xB7 BEAMED ENERGY",
      title: "Laser-Beam Lightcraft",
      body: "Why carry heavy power plants and oxidizer aboard the rocket? A ground-based phased-array laser station beams intense light onto a mirror underneath the craft, superheating air or reaction mass.",
      callout: "Real-World Idea: Leaving the energy source on the ground breaks the Rocket Equation trap\u2014even on massive Mega-Earths!"
    },
    tether: {
      kicker: "PROPULSION BRIEFING \xB7 ORBITAL TETHER",
      title: "Orbital Tether / Skyhook",
      body: "A giant rotating space station in orbit dips a super-strong tether cable down to the upper atmosphere. A small shuttle only has to fly halfway to orbital speed, grab the tip, and get slung into orbit!",
      callout: "Momentum Exchange: Cutting the rocket\u2019s required speed (\u0394v) by 45% shrinks its fuel needs by more than 100\xD7!"
    }
  };
  var GLOSSARY_TERMS = {
    gravity: {
      kicker: "EXOGEOPHYSICS GLOSSARY",
      title: "Surface Gravity (g)",
      body: "Surface gravity measures how hard a planet pulls you downward, compared to Earth (1.0 g). It depends on both mass and size: g = Mass \xF7 Radius\xB2.",
      callout: "Example: A Super-Earth with 10\xD7 mass and 2\xD7 radius has g = 10 \xF7 2\xB2 = 2.5 g\u2014heavy, but a strong human or alien could still walk!"
    },
    orbitalVelocity: {
      kicker: "EXOGEOPHYSICS GLOSSARY",
      title: "Orbital Velocity (km/s)",
      body: "To orbit a planet instead of falling back down, a satellite must move sideways so fast that as gravity curves its path, the planet curves away underneath it.",
      callout: "Formula: Orbital speed grows with \u221A(Mass \xF7 Radius). On our Super-Earth, you need 17.7 km/s\u2014over 50 times the speed of sound!"
    },
    deltaV: {
      kicker: "EXOGEOPHYSICS GLOSSARY",
      title: "Delta-v (\u0394v) \u2014 Speed Budget",
      body: 'Delta-v means "change in velocity." Think of it as the total speed budget your rocket must spend to reach orbital velocity PLUS fight gravity and air drag on the way up.',
      callout: "Every extra km/s of \u0394v doesn\u2019t just add a little fuel\u2014it multiplies the total rocket weight!"
    },
    gravityWell: {
      kicker: "EXOGEOPHYSICS GLOSSARY",
      title: "Gravity Well",
      body: 'Imagine space as a stretchy sheet and planets as bowling balls making deep dips in it. A heavier planet makes a much deeper "gravity well" that rockets must climb out of.',
      callout: "Compare the dotted Earth curve with your planet\u2019s curve in the blueprint Gravity Well diagram on screen!"
    },
    isp: {
      kicker: "EXOGEOPHYSICS GLOSSARY",
      title: "Specific Impulse (Isp)",
      body: 'Specific Impulse (measured in seconds) is like "miles per gallon" for rocket engines. Higher Isp means exhaust shoots out faster, so every kilogram of fuel gives a bigger push.',
      callout: "Chemical rockets get ~450 s. Nuclear-thermal rockets double that to ~900 s, which dramatically tames the Rocket Equation."
    },
    rocketEquation: {
      kicker: "EXOGEOPHYSICS GLOSSARY",
      title: "Tsiolkovsky Rocket Equation",
      body: "Discovered by Konstantin Tsiolkovsky in 1903: Mass Ratio = e^(\u0394v \xF7 Exhaust Speed). Because it uses an exponent (e^x), doubling the required speed squares (or cubes!) the fuel needed.",
      callout: 'That\u2019s the "Super-Earth Trap": a modest jump in planet size turns a normal rocket into a mountain of propellant.'
    }
  };
  var MILESTONE_LIST = [
    {
      key: "earthBaseline",
      title: "1. Earth Baseline Orbit",
      desc: "Launch the 100 kg satellite into stable orbit from Earth (1\xD7 Mass, 1\xD7 Radius) using a Chemical Rocket."
    },
    {
      key: "chemicalTrap",
      title: "2. Witness the Rocket Equation Trap",
      desc: "Attempt a Chemical Rocket launch from a Super-Earth (\u2265 8\xD7 Mass) and observe the exponential fuel wall."
    },
    {
      key: "superEarthOrbit",
      title: "3. Conquer Super-Earth Orbit",
      desc: "Reach stable orbit from a Super-Earth (\u2265 8\xD7 Mass) using Nuclear-Thermal, Laser-Beam, or Orbital Tether."
    },
    {
      key: "megaEarthOrbit",
      title: "4. Mega-Earth Mastery",
      desc: "Escape a massive Mega-Earth (\u2265 13\xD7 Mass) into stable orbit using advanced propulsion!"
    }
  ];

  // src/ui/HudController.ts
  var HudController = class {
    uiRoot = document.getElementById("ui-root");
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start");
    hudGravity = document.getElementById("hud-gravity");
    hudVorb = document.getElementById("hud-vorb");
    hudDv = document.getElementById("hud-dv");
    hudMilestones = document.getElementById("hud-milestones");
    btnMilestones = document.getElementById("btn-milestones");
    btnGlossary = document.getElementById("btn-glossary");
    btnMute = document.getElementById("btn-mute");
    flightBanner = document.getElementById("flight-banner");
    bannerTitle = document.getElementById("banner-title");
    bannerBody = document.getElementById("banner-body");
    sliderMass = document.getElementById("slider-mass");
    sliderRadius = document.getElementById("slider-radius");
    valMass = document.getElementById("val-mass");
    valRadius = document.getElementById("val-radius");
    gaugeRatio = document.getElementById("gauge-ratio");
    gaugeFill = document.getElementById("gauge-fill");
    gaugeAnalogy = document.getElementById("gauge-analogy");
    btnLaunch = document.getElementById("btn-launch");
    btnReset = document.getElementById("btn-reset");
    btnSpeed = document.getElementById("btn-speed");
    conceptModal = document.getElementById("concept-modal");
    modalKicker = document.getElementById("modal-kicker");
    modalTitle = document.getElementById("modal-title");
    modalBody = document.getElementById("modal-body");
    modalCallout = document.getElementById("modal-callout");
    modalActions = document.getElementById("modal-actions");
    guideModal = document.getElementById("guide-modal");
    guideKicker = document.getElementById("guide-kicker");
    guideTitle = document.getElementById("guide-title");
    guideList = document.getElementById("guide-list");
    btnCloseGuide = document.getElementById("btn-close-guide");
    btnReplayTour = document.getElementById("btn-replay-tour");
    presetButtons = Array.from(document.querySelectorAll(".preset-btn"));
    propButtons = Array.from(document.querySelectorAll(".prop-btn"));
    callbacks;
    lastSnapshot;
    seenPropulsions = /* @__PURE__ */ new Set(["chemical"]);
    tourCompleted = false;
    tourIndex = 0;
    simSpeeds = [1, 2, 4];
    simSpeedIdx = 0;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.bindDom();
      this.bindBus();
    }
    hydrate(seenProps, tourDone) {
      this.seenPropulsions = /* @__PURE__ */ new Set(["chemical", ...seenProps]);
      this.tourCompleted = tourDone;
    }
    setMutedIcon(muted) {
      this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
    }
    dismissAllModals() {
      this.conceptModal.classList.add("hidden");
      this.guideModal.classList.add("hidden");
    }
    enterLab(skipTour = false) {
      this.callbacks.onFirstGesture();
      this.titleOverlay.classList.add("hidden");
      labBus.emit("sfx", "click");
      labBus.emit("requestStartLab");
      if (!this.tourCompleted && !skipTour) {
        this.startGuidedTour();
      }
    }
    bindDom() {
      this.btnStart.addEventListener("click", (e) => {
        e.stopPropagation();
        this.enterLab(false);
      });
      this.titleOverlay.addEventListener("click", () => {
        this.enterLab(false);
      });
      for (const btn of this.presetButtons) {
        btn.addEventListener("click", () => {
          this.callbacks.onFirstGesture();
          labBus.emit("sfx", "click");
          const id = btn.dataset.preset;
          const preset = PLANET_PRESETS[id];
          if (preset) {
            labBus.emit("requestPlanet", { ...preset });
          }
        });
      }
      this.sliderMass.addEventListener("input", () => {
        this.callbacks.onFirstGesture();
        labBus.emit("sfx", "tick");
        const massEarths = parseFloat(this.sliderMass.value);
        const radiusEarths = parseFloat(this.sliderRadius.value);
        labBus.emit("requestPlanet", { massEarths, radiusEarths, preset: "custom" });
      });
      this.sliderRadius.addEventListener("input", () => {
        this.callbacks.onFirstGesture();
        labBus.emit("sfx", "tick");
        const massEarths = parseFloat(this.sliderMass.value);
        const radiusEarths = parseFloat(this.sliderRadius.value);
        labBus.emit("requestPlanet", { massEarths, radiusEarths, preset: "custom" });
      });
      for (const btn of this.propButtons) {
        btn.addEventListener("click", () => {
          this.callbacks.onFirstGesture();
          const prop = btn.dataset.prop;
          labBus.emit("sfx", "click");
          labBus.emit("requestPropulsion", prop);
          if (!this.seenPropulsions.has(prop)) {
            this.seenPropulsions.add(prop);
            this.showConceptCard(PROPULSION_EXPLANATIONS[prop]);
            this.persist();
          }
        });
      }
      this.btnLaunch.addEventListener("click", () => {
        this.callbacks.onFirstGesture();
        this.dismissAllModals();
        labBus.emit("requestLaunch");
      });
      this.btnReset.addEventListener("click", () => {
        this.callbacks.onFirstGesture();
        labBus.emit("requestReset");
      });
      this.btnSpeed.addEventListener("click", () => {
        this.callbacks.onFirstGesture();
        labBus.emit("sfx", "click");
        this.simSpeedIdx = (this.simSpeedIdx + 1) % this.simSpeeds.length;
        const spd = this.simSpeeds[this.simSpeedIdx];
        this.btnSpeed.textContent = `${spd}\xD7`;
        labBus.emit("requestSimSpeed", spd);
      });
      this.btnMilestones.addEventListener("click", () => {
        this.callbacks.onFirstGesture();
        labBus.emit("sfx", "popup");
        this.openGuideModal("milestones");
      });
      this.btnGlossary.addEventListener("click", () => {
        this.callbacks.onFirstGesture();
        labBus.emit("sfx", "popup");
        this.openGuideModal("glossary");
      });
      this.btnMute.addEventListener("click", () => {
        this.callbacks.onFirstGesture();
        const muted = this.callbacks.onToggleMute();
        this.setMutedIcon(muted);
      });
      this.btnCloseGuide.addEventListener("click", () => {
        labBus.emit("sfx", "click");
        this.guideModal.classList.add("hidden");
      });
      this.btnReplayTour.addEventListener("click", () => {
        labBus.emit("sfx", "click");
        this.guideModal.classList.add("hidden");
        this.startGuidedTour();
      });
      document.querySelectorAll("[data-term]").forEach((el) => {
        el.addEventListener("click", () => {
          this.callbacks.onFirstGesture();
          const key = el.dataset.term;
          if (key && GLOSSARY_TERMS[key]) {
            this.showConceptCard(GLOSSARY_TERMS[key]);
          }
        });
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          this.dismissAllModals();
          return;
        }
        if (e.key === "Enter" || e.key === " ") {
          if (!this.titleOverlay.classList.contains("hidden")) {
            e.preventDefault();
            this.enterLab(false);
          } else if (this.guideModal.classList.contains("hidden") && !(document.activeElement instanceof HTMLButtonElement && document.activeElement.offsetParent !== null)) {
            e.preventDefault();
            this.callbacks.onFirstGesture();
            this.dismissAllModals();
            labBus.emit("requestLaunch");
          }
        }
      });
    }
    bindBus() {
      labBus.on("stateChanged", (snap) => {
        this.lastSnapshot = snap;
        this.renderState(snap);
      });
      labBus.on("flightEvent", (ev) => {
        this.flightBanner.classList.remove("hidden", "success", "danger", "warn");
        if (ev.tone !== "info") {
          this.flightBanner.classList.add(ev.tone);
        }
        this.bannerTitle.textContent = ev.title;
        this.bannerBody.textContent = ev.body;
      });
      labBus.on("milestoneUnlocked", () => {
        this.persist();
      });
    }
    persist() {
      if (!this.lastSnapshot) return;
      this.callbacks.onSaveProgress(
        this.lastSnapshot,
        Array.from(this.seenPropulsions),
        this.tourCompleted
      );
    }
    renderState(snap) {
      if (snap.screen !== "title") {
        this.titleOverlay.classList.add("hidden");
        this.uiRoot.classList.remove("hud-hidden");
      }
      const { calc, planet, propulsion, phase, milestones } = snap;
      this.hudGravity.textContent = `${calc.surfaceGravityG.toFixed(2)} g`;
      this.hudGravity.className = `tele-val ${calc.surfaceGravityG >= 2.4 ? "danger" : calc.surfaceGravityG >= 1.5 ? "warn" : "ok"}`;
      this.hudVorb.textContent = `${calc.orbitalVelocityKmS.toFixed(1)} km/s`;
      this.hudDv.textContent = `${calc.effectiveDeltaVKmS.toFixed(1)} km/s`;
      const doneCount = Object.values(milestones).filter(Boolean).length;
      this.hudMilestones.textContent = `${doneCount}/4`;
      this.sliderMass.value = String(planet.massEarths);
      this.sliderRadius.value = String(planet.radiusEarths);
      this.valMass.textContent = `${planet.massEarths.toFixed(1)}\xD7 Earth`;
      this.valRadius.textContent = `${planet.radiusEarths.toFixed(2)}\xD7 Earth`;
      for (const btn of this.presetButtons) {
        btn.classList.toggle("active", btn.dataset.preset === planet.preset);
      }
      for (const btn of this.propButtons) {
        btn.classList.toggle("active", btn.dataset.prop === propulsion);
      }
      this.gaugeRatio.textContent = formatMassRatio(calc.realisticMassRatio);
      this.gaugeRatio.className = `fuel-ratio ${calc.severity}`;
      this.gaugeFill.style.width = `${calc.fuelGaugePercent.toFixed(0)}%`;
      this.gaugeFill.className = `fuel-bar-fill ${calc.severity === "ok" ? "" : calc.severity}`;
      this.gaugeAnalogy.className = `fuel-analogy ${calc.severity}`;
      this.gaugeAnalogy.innerHTML = `<strong>${calc.sizeAnalogyTitle}</strong> ${calc.sizeAnalogyText}`;
      const inFlight = phase === "ascending" || phase === "tether_catch";
      this.btnLaunch.disabled = inFlight;
      this.btnLaunch.textContent = inFlight ? "IN FLIGHT..." : phase === "orbit_locked" || phase === "suborbital_crash" ? "RE-LAUNCH" : "LAUNCH";
    }
    startGuidedTour() {
      this.tourIndex = 0;
      this.renderTourStep();
    }
    renderTourStep() {
      const step = TUTORIAL_STEPS[this.tourIndex];
      if (!step) return;
      labBus.emit("sfx", "popup");
      this.modalKicker.textContent = step.kicker;
      this.modalTitle.textContent = step.title;
      this.modalBody.textContent = step.body;
      this.modalCallout.textContent = step.callout;
      this.modalActions.innerHTML = "";
      const skipBtn = document.createElement("button");
      skipBtn.type = "button";
      skipBtn.className = "btn-secondary";
      skipBtn.style.minHeight = "38px";
      skipBtn.style.padding = "6px 14px";
      skipBtn.textContent = "Skip Tour";
      skipBtn.addEventListener("click", () => {
        labBus.emit("sfx", "click");
        this.tourCompleted = true;
        this.conceptModal.classList.add("hidden");
        this.persist();
      });
      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "btn-primary";
      nextBtn.style.minHeight = "38px";
      nextBtn.style.padding = "6px 18px";
      nextBtn.style.fontSize = "14px";
      const isLast = this.tourIndex === TUTORIAL_STEPS.length - 1;
      nextBtn.textContent = isLast ? "START EXPERIMENTING" : "NEXT \u2192";
      nextBtn.addEventListener("click", () => {
        labBus.emit("sfx", "click");
        if (isLast) {
          this.tourCompleted = true;
          this.conceptModal.classList.add("hidden");
          this.persist();
        } else {
          this.tourIndex++;
          this.renderTourStep();
        }
      });
      this.modalActions.append(skipBtn, nextBtn);
      this.conceptModal.classList.remove("hidden");
    }
    showConceptCard(card) {
      labBus.emit("sfx", "popup");
      this.modalKicker.textContent = card.kicker;
      this.modalTitle.textContent = card.title;
      this.modalBody.textContent = card.body;
      this.modalCallout.textContent = card.callout;
      this.modalActions.innerHTML = "";
      const okBtn = document.createElement("button");
      okBtn.type = "button";
      okBtn.className = "btn-primary";
      okBtn.style.minHeight = "38px";
      okBtn.style.padding = "6px 20px";
      okBtn.style.fontSize = "14px";
      okBtn.textContent = "GOT IT!";
      okBtn.addEventListener("click", () => {
        labBus.emit("sfx", "click");
        this.conceptModal.classList.add("hidden");
      });
      this.modalActions.append(okBtn);
      this.conceptModal.classList.remove("hidden");
    }
    openGuideModal(tab) {
      this.guideList.innerHTML = "";
      if (tab === "milestones") {
        this.guideKicker.textContent = "EXOGEOPHYSICS MISSION LOG";
        this.guideTitle.textContent = "4 Educational Lab Goals";
        const m = this.lastSnapshot?.milestones;
        for (const item of MILESTONE_LIST) {
          const done = Boolean(m && m[item.key]);
          const row = document.createElement("div");
          row.className = `glossary-item${done ? " done" : ""}`;
          row.innerHTML = `<div class="glossary-term"><span>${item.title}</span><span>${done ? "\u2713 COMPLETE" : "IN PROGRESS"}</span></div><div class="glossary-def">${item.desc}</div>`;
          this.guideList.append(row);
        }
      } else {
        this.guideKicker.textContent = "PLAIN-ENGLISH SCIENCE GLOSSARY";
        this.guideTitle.textContent = "Rocket & Gravity Terms";
        for (const card of Object.values(GLOSSARY_TERMS)) {
          const row = document.createElement("div");
          row.className = "glossary-item";
          row.innerHTML = `<div class="glossary-term"><span>${card.title}</span></div><div class="glossary-def">${card.body}</div>`;
          this.guideList.append(row);
        }
      }
      this.guideModal.classList.remove("hidden");
    }
  };

  // src/main.ts
  var SAVE_KEY = "super_earth_escape_lab_v1";
  async function bootstrap() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: "super_earth_escape_muted",
      defaultSfxMinGapMs: 35
    });
    let audioStarted = false;
    let audioLoaded = false;
    const ensureAudioStarted = () => {
      audio.unlock();
      if (!audioLoaded) {
        audioLoaded = true;
        void audio.load({
          bgm: "assets/audio/bgm_blueprint_lab.mp3",
          click: "assets/audio/sfx_click.wav",
          tick: "assets/audio/sfx_tick.wav",
          popup: "assets/audio/sfx_popup.wav",
          ignite: "assets/audio/sfx_ignite.wav",
          stage: "assets/audio/sfx_stage.wav",
          orbit_lock: "assets/audio/sfx_orbit_lock.wav",
          crash: "assets/audio/sfx_crash.wav",
          laser: "assets/audio/sfx_laser.wav",
          tether_catch: "assets/audio/sfx_tether_catch.wav"
        }).then(() => {
          if (!audioStarted) {
            audioStarted = true;
            audio.playBgm("bgm", { loop: true, fadeMs: 900 });
          }
        });
      } else if (!audioStarted) {
        audioStarted = true;
        audio.playBgm("bgm", { loop: true, fadeMs: 900 });
      }
    };
    labBus.on("sfx", (key) => {
      if (audioLoaded) {
        audio.playSfx(key, { jitter: key === "tick" ? 0.04 : 0.02 });
      }
    });
    const labScene = new LabScene();
    const hud = new HudController({
      onFirstGesture: ensureAudioStarted,
      onToggleMute: () => audio.toggleMute(),
      onSaveProgress: (snap, seenProps, tourDone) => {
        void saveState(SAVE_KEY, {
          milestones: snap.milestones,
          seenProps,
          tourDone
        });
      }
    });
    hud.setMutedIcon(audio.isMuted());
    void loadState(SAVE_KEY, {
      milestones: {},
      seenProps: ["chemical"],
      tourDone: false
    }).then((saved) => {
      if (saved) {
        labScene.setMilestones(saved.milestones || {});
        hud.hydrate(saved.seenProps || ["chemical"], Boolean(saved.tourDone));
      }
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#071324",
      antialias: true,
      render: {
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      scene: [labScene]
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
        return labScene.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          labScene.stepSimulation(dt);
        }
      },
      pause() {
        labScene.setPaused(true);
      },
      resume() {
        labScene.setPaused(false);
      },
      startLab() {
        hud.enterLab(true);
      },
      launch() {
        hud.dismissAllModals();
        labScene.launch();
      },
      resetLaunch() {
        labScene.resetToLaunchpad(false);
      },
      setPlanet(massEarths, radiusEarths) {
        labScene.setPlanet({ massEarths, radiusEarths, preset: "custom" });
      },
      setPropulsion(id) {
        labScene.setPropulsion(id);
      },
      dismissModals() {
        hud.dismissAllModals();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVZoSnJoNy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9MYWJTY2VuZS50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9zaW0vYnVzLnRzIiwgIi4uL3NyYy9zaW0vcGh5c2ljcy50cyIsICIuLi9zcmMvc2ltL2VkdWNhdGlvbi50cyIsICIuLi9zcmMvdWkvSHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgY3JlYXRlQXVkaW8gfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBMYWJTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0xhYlNjZW5lJztcbmltcG9ydCB7IGxhYkJ1cyB9IGZyb20gJy4vc2ltL2J1cyc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi91aS9IdWRDb250cm9sbGVyJztcbmltcG9ydCB0eXBlIHsgTGFiU25hcHNob3QsIE1pbGVzdG9uZVByb2dyZXNzLCBQcm9wdWxzaW9uSWQgfSBmcm9tICcuL3R5cGVzJztcblxuaW50ZXJmYWNlIFNhdmVkUHJvZ3Jlc3Mge1xuICBtaWxlc3RvbmVzOiBQYXJ0aWFsPE1pbGVzdG9uZVByb2dyZXNzPjtcbiAgc2VlblByb3BzOiBQcm9wdWxzaW9uSWRbXTtcbiAgdG91ckRvbmU6IGJvb2xlYW47XG59XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3N1cGVyX2VhcnRoX2VzY2FwZV9sYWJfdjEnO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIFdhaXQgZm9yIGN1cmF0ZWQgb2ZmbGluZSBibHVlcHJpbnQgZm9udHMgc28gY2FudmFzIGxhYmVscyByZW5kZXIgY3Jpc3BseVxuICB0cnkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgZm9udHMgQVBJIHVuYXZhaWxhYmxlXG4gIH1cblxuICBjb25zdCBhdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgIG11dGVTdG9yYWdlS2V5OiAnc3VwZXJfZWFydGhfZXNjYXBlX211dGVkJyxcbiAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDM1LFxuICB9KTtcblxuICBsZXQgYXVkaW9TdGFydGVkID0gZmFsc2U7XG4gIGxldCBhdWRpb0xvYWRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0IGVuc3VyZUF1ZGlvU3RhcnRlZCA9ICgpID0+IHtcbiAgICBhdWRpby51bmxvY2soKTtcbiAgICBpZiAoIWF1ZGlvTG9hZGVkKSB7XG4gICAgICBhdWRpb0xvYWRlZCA9IHRydWU7XG4gICAgICB2b2lkIGF1ZGlvXG4gICAgICAgIC5sb2FkKHtcbiAgICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX2JsdWVwcmludF9sYWIubXAzJyxcbiAgICAgICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgICAgICB0aWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF90aWNrLndhdicsXG4gICAgICAgICAgcG9wdXA6ICdhc3NldHMvYXVkaW8vc2Z4X3BvcHVwLndhdicsXG4gICAgICAgICAgaWduaXRlOiAnYXNzZXRzL2F1ZGlvL3NmeF9pZ25pdGUud2F2JyxcbiAgICAgICAgICBzdGFnZTogJ2Fzc2V0cy9hdWRpby9zZnhfc3RhZ2Uud2F2JyxcbiAgICAgICAgICBvcmJpdF9sb2NrOiAnYXNzZXRzL2F1ZGlvL3NmeF9vcmJpdF9sb2NrLndhdicsXG4gICAgICAgICAgY3Jhc2g6ICdhc3NldHMvYXVkaW8vc2Z4X2NyYXNoLndhdicsXG4gICAgICAgICAgbGFzZXI6ICdhc3NldHMvYXVkaW8vc2Z4X2xhc2VyLndhdicsXG4gICAgICAgICAgdGV0aGVyX2NhdGNoOiAnYXNzZXRzL2F1ZGlvL3NmeF90ZXRoZXJfY2F0Y2gud2F2JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnRoZW4oKCkgPT4ge1xuICAgICAgICAgIGlmICghYXVkaW9TdGFydGVkKSB7XG4gICAgICAgICAgICBhdWRpb1N0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICAgICAgYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCBmYWRlTXM6IDkwMCB9KTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAoIWF1ZGlvU3RhcnRlZCkge1xuICAgICAgYXVkaW9TdGFydGVkID0gdHJ1ZTtcbiAgICAgIGF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgZmFkZU1zOiA5MDAgfSk7XG4gICAgfVxuICB9O1xuXG4gIGxhYkJ1cy5vbignc2Z4JywgKGtleSkgPT4ge1xuICAgIGlmIChhdWRpb0xvYWRlZCkge1xuICAgICAgYXVkaW8ucGxheVNmeChrZXksIHsgaml0dGVyOiBrZXkgPT09ICd0aWNrJyA/IDAuMDQgOiAwLjAyIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgY29uc3QgbGFiU2NlbmUgPSBuZXcgTGFiU2NlbmUoKTtcblxuICBjb25zdCBodWQgPSBuZXcgSHVkQ29udHJvbGxlcih7XG4gICAgb25GaXJzdEdlc3R1cmU6IGVuc3VyZUF1ZGlvU3RhcnRlZCxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IGF1ZGlvLnRvZ2dsZU11dGUoKSxcbiAgICBvblNhdmVQcm9ncmVzczogKHNuYXAsIHNlZW5Qcm9wcywgdG91ckRvbmUpID0+IHtcbiAgICAgIHZvaWQgc2F2ZVN0YXRlPFNhdmVkUHJvZ3Jlc3M+KFNBVkVfS0VZLCB7XG4gICAgICAgIG1pbGVzdG9uZXM6IHNuYXAubWlsZXN0b25lcyxcbiAgICAgICAgc2VlblByb3BzLFxuICAgICAgICB0b3VyRG9uZSxcbiAgICAgIH0pO1xuICAgIH0sXG4gIH0pO1xuICBodWQuc2V0TXV0ZWRJY29uKGF1ZGlvLmlzTXV0ZWQoKSk7XG5cbiAgLy8gSHlkcmF0ZSBzYXZlZCBlZHVjYXRpb25hbCBwcm9ncmVzcyBhc3luY2hyb25vdXNseVxuICB2b2lkIGxvYWRTdGF0ZTxTYXZlZFByb2dyZXNzPihTQVZFX0tFWSwge1xuICAgIG1pbGVzdG9uZXM6IHt9LFxuICAgIHNlZW5Qcm9wczogWydjaGVtaWNhbCddLFxuICAgIHRvdXJEb25lOiBmYWxzZSxcbiAgfSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICBpZiAoc2F2ZWQpIHtcbiAgICAgIGxhYlNjZW5lLnNldE1pbGVzdG9uZXMoc2F2ZWQubWlsZXN0b25lcyB8fCB7fSk7XG4gICAgICBodWQuaHlkcmF0ZShzYXZlZC5zZWVuUHJvcHMgfHwgWydjaGVtaWNhbCddLCBCb29sZWFuKHNhdmVkLnRvdXJEb25lKSk7XG4gICAgfVxuICB9KTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNzEzMjQnLFxuICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICByZW5kZXI6IHtcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHNjZW5lOiBbbGFiU2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIFJlZ2lzdGVyIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyAmIGluc3BlY3Rpb25cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCk6IExhYlNuYXBzaG90IHtcbiAgICAgIHJldHVybiBsYWJTY2VuZS5nZXRTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMDUpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIGxhYlNjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgbGFiU2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgbGFiU2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIHN0YXJ0TGFiKCkge1xuICAgICAgaHVkLmVudGVyTGFiKHRydWUpO1xuICAgIH0sXG4gICAgbGF1bmNoKCkge1xuICAgICAgaHVkLmRpc21pc3NBbGxNb2RhbHMoKTtcbiAgICAgIGxhYlNjZW5lLmxhdW5jaCgpO1xuICAgIH0sXG4gICAgcmVzZXRMYXVuY2goKSB7XG4gICAgICBsYWJTY2VuZS5yZXNldFRvTGF1bmNocGFkKGZhbHNlKTtcbiAgICB9LFxuICAgIHNldFBsYW5ldChtYXNzRWFydGhzOiBudW1iZXIsIHJhZGl1c0VhcnRoczogbnVtYmVyKSB7XG4gICAgICBsYWJTY2VuZS5zZXRQbGFuZXQoeyBtYXNzRWFydGhzLCByYWRpdXNFYXJ0aHMsIHByZXNldDogJ2N1c3RvbScgfSk7XG4gICAgfSxcbiAgICBzZXRQcm9wdWxzaW9uKGlkOiBQcm9wdWxzaW9uSWQpIHtcbiAgICAgIGxhYlNjZW5lLnNldFByb3B1bHNpb24oaWQpO1xuICAgIH0sXG4gICAgZGlzbWlzc01vZGFscygpIHtcbiAgICAgIGh1ZC5kaXNtaXNzQWxsTW9kYWxzKCk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbGFiQnVzIH0gZnJvbSAnLi4vc2ltL2J1cyc7XG5pbXBvcnQge1xuICBQTEFORVRfUFJFU0VUUyxcbiAgUFJPUFVMU0lPTl9TUEVDUyxcbiAgY29tcHV0ZUxhdW5jaFBoeXNpY3MsXG4gIGZvcm1hdE1hc3NSYXRpbyxcbn0gZnJvbSAnLi4vc2ltL3BoeXNpY3MnO1xuaW1wb3J0IHR5cGUge1xuICBGbGlnaHRQaGFzZSxcbiAgTGFiU25hcHNob3QsXG4gIExhdW5jaENhbGN1bGF0aW9uLFxuICBNaWxlc3RvbmVQcm9ncmVzcyxcbiAgUGxhbmV0UGFyYW1zLFxuICBQcm9wdWxzaW9uSWQsXG59IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIEV4aGF1c3RQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU3BlbnRTdGFnZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBhbmdsZTogbnVtYmVyO1xuICB2QW5nbGU6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBsZW5ndGg6IG51bWJlcjtcbiAgd2lkdGg6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFB1bHNlUmluZyB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgbWF4UmFkaXVzOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgTGFiU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNjcmVlbk1vZGU6ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwbGFuZXQ6IFBsYW5ldFBhcmFtcyA9IHsgLi4uUExBTkVUX1BSRVNFVFMuc3VwZXIgfTtcbiAgcHJpdmF0ZSBwcm9wdWxzaW9uOiBQcm9wdWxzaW9uSWQgPSAnY2hlbWljYWwnO1xuICBwcml2YXRlIGNhbGM6IExhdW5jaENhbGN1bGF0aW9uID0gY29tcHV0ZUxhdW5jaFBoeXNpY3ModGhpcy5wbGFuZXQsIHRoaXMucHJvcHVsc2lvbik7XG4gIHByaXZhdGUgcGhhc2U6IEZsaWdodFBoYXNlID0gJ3JlYWR5JztcbiAgcHJpdmF0ZSBzaW1TcGVlZCA9IDE7XG4gIHByaXZhdGUgaXNQYXVzZWQgPSBmYWxzZTtcblxuICBwcml2YXRlIG1pbGVzdG9uZXM6IE1pbGVzdG9uZVByb2dyZXNzID0ge1xuICAgIGVhcnRoQmFzZWxpbmU6IGZhbHNlLFxuICAgIGNoZW1pY2FsVHJhcDogZmFsc2UsXG4gICAgc3VwZXJFYXJ0aE9yYml0OiBmYWxzZSxcbiAgICBtZWdhRWFydGhPcmJpdDogZmFsc2UsXG4gIH07XG5cbiAgLy8gTGF5b3V0IGdlb21ldHJ5ICh1cGRhdGVkIG9uIHJlc2l6ZSAmIGNyZWF0ZSlcbiAgcHJpdmF0ZSB2aWV3VyA9IDEyODA7XG4gIHByaXZhdGUgdmlld0ggPSA3MjA7XG4gIHByaXZhdGUgc3RhZ2VDZW50ZXJYID0gNDYwO1xuICBwcml2YXRlIHN0YWdlQ2VudGVyWSA9IDM4MDtcbiAgcHJpdmF0ZSBwbGFuZXRDZW50ZXJYID0gNDYwO1xuICBwcml2YXRlIHBsYW5ldENlbnRlclkgPSA1ODA7XG4gIHByaXZhdGUgcGxhbmV0RHJhd1JhZGl1cyA9IDE3MDtcbiAgcHJpdmF0ZSBvcmJpdERyYXdSYWRpdXMgPSAyNjU7XG4gIHByaXZhdGUgaXNQb3J0cmFpdCA9IGZhbHNlO1xuXG4gIC8vIEdyYXBoaWNzIGxheWVyc1xuICBwcml2YXRlIGJnR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHdlbGxHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgd29ybGRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgb3ZlcmxheUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICAvLyBTcHJpdGVzXG4gIHByaXZhdGUgcm9ja2V0U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNhdGVsbGl0ZVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBsYXNlclRvd2VyU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNreWhvb2tTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG5cbiAgLy8gQ2FudmFzIGJsdWVwcmludCBjYWxsb3V0IHRleHRzXG4gIHByaXZhdGUgZGltTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB3ZWxsTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBvcmJpdFN0YW1wVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRlbGVtZXRyeVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBGbGlnaHQgc3RhdGVcbiAgcHJpdmF0ZSBzaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBmbGlnaHRQcm9ncmVzcyA9IDA7IC8vIDAuLjEgYXNjZW50XG4gIHByaXZhdGUgb3JiaXRBbmdsZSA9IC1NYXRoLlBJIC8gMjtcbiAgcHJpdmF0ZSBza3lob29rQW5nbGUgPSAtTWF0aC5QSSAvIDIgLSAwLjU1O1xuICBwcml2YXRlIG9yYml0TG9ja1RpbWVyID0gMDtcbiAgcHJpdmF0ZSBjcmFzaFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBzdGFnZXNEcm9wcGVkID0gMDtcbiAgcHJpdmF0ZSB0ZXRoZXJDYXVnaHQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkaXNwbGF5ZWRSb2NrZXRTY2FsZSA9IDEuMDtcblxuICAvLyBMaXZlIGNyYWZ0IHRlbGVtZXRyeVxuICBwcml2YXRlIGNyYWZ0WCA9IDA7XG4gIHByaXZhdGUgY3JhZnRZID0gMDtcbiAgcHJpdmF0ZSBjcmFmdEFuZ2xlID0gMDtcbiAgcHJpdmF0ZSBhbHRpdHVkZUttID0gMDtcbiAgcHJpdmF0ZSB2ZWxvY2l0eUttUyA9IDA7XG4gIHByaXZhdGUgdHJhaWxQb2ludHM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT4gPSBbXTtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IEV4aGF1c3RQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgc3BlbnRTdGFnZXM6IFNwZW50U3RhZ2VbXSA9IFtdO1xuICBwcml2YXRlIHB1bHNlUmluZ3M6IFB1bHNlUmluZ1tdID0gW107XG4gIHByaXZhdGUgc2NhbkxpbmVZID0gMDtcblxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdMYWJTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JvY2tldF9jaGVtaWNhbCcsICdhc3NldHMvc3ByaXRlcy9yb2NrZXRfY2hlbWljYWwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdyb2NrZXRfbnVjbGVhcicsICdhc3NldHMvc3ByaXRlcy9yb2NrZXRfbnVjbGVhci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JvY2tldF9sYXNlcicsICdhc3NldHMvc3ByaXRlcy9yb2NrZXRfbGFzZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdyb2NrZXRfdGV0aGVyJywgJ2Fzc2V0cy9zcHJpdGVzL3JvY2tldF90ZXRoZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzYXRlbGxpdGUnLCAnYXNzZXRzL3Nwcml0ZXMvc2F0ZWxsaXRlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3RhdGlvbl9za3lob29rJywgJ2Fzc2V0cy9zcHJpdGVzL3N0YXRpb25fc2t5aG9vay5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xhc2VyX3Rvd2VyJywgJ2Fzc2V0cy9zcHJpdGVzL2xhc2VyX3Rvd2VyLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmJnR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLndlbGxHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMud29ybGRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQpO1xuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDgpO1xuICAgIHRoaXMub3ZlcmxheUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTIpO1xuXG4gICAgdGhpcy5sYXNlclRvd2VyU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnbGFzZXJfdG93ZXInKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuOTIpXG4gICAgICAuc2V0RGVwdGgoNilcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMuc2t5aG9va1Nwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ3N0YXRpb25fc2t5aG9vaycpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDcpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLnJvY2tldFNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgUFJPUFVMU0lPTl9TUEVDU1t0aGlzLnByb3B1bHNpb25dLnNwcml0ZUtleSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjk0KVxuICAgICAgLnNldERlcHRoKDkpO1xuXG4gICAgdGhpcy5zYXRlbGxpdGVTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdzYXRlbGxpdGUnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMClcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIGNvbnN0IG1vbm9Gb250ID0gJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGNvbnN0IHVpRm9udCA9ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcblxuICAgIHRoaXMuZGltTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogbW9ub0ZvbnQsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmYWUzOCcsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoNywgMTcsIDMyLCAwLjgyKScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMyB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldERlcHRoKDEzKTtcblxuICAgIHRoaXMud2VsbExhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdHUkFWSVRZIFdFTEwgKC0tIEVhcnRoKScsIHtcbiAgICAgICAgZm9udEZhbWlseTogbW9ub0ZvbnQsXG4gICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgIGNvbG9yOiAnIzljZWNmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldERlcHRoKDEzKTtcblxuICAgIHRoaXMub3JiaXRTdGFtcFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogdWlGb250LFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMzZmNTllJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSg3LCAyMiwgMzQsIDAuODgpJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiAxMiwgeTogNiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMTUpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLnRlbGVtZXRyeVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogbW9ub0ZvbnQsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnI2VlZjdmZicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoNywgMTcsIDMyLCAwLjgwKScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNywgeTogNCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgLnNldERlcHRoKDE0KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5iaW5kQnVzRXZlbnRzKCk7XG4gICAgdGhpcy51cGRhdGVMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLnVwZGF0ZUxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICB9XG4gICAgICB0aGlzLnVuYmluZEJ1c0V2ZW50cygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5kaXNwbGF5ZWRSb2NrZXRTY2FsZSA9IHRoaXMuY2FsYy5yb2NrZXRWaXN1YWxTY2FsZTtcbiAgICB0aGlzLnJlc2V0VG9MYXVuY2hwYWQoZmFsc2UpO1xuICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gIH1cblxuICBwcml2YXRlIG9uUmVxdWVzdFBsYW5ldCA9IChwbGFuZXQ6IFBsYW5ldFBhcmFtcykgPT4ge1xuICAgIHRoaXMuc2V0UGxhbmV0KHBsYW5ldCk7XG4gIH07XG5cbiAgcHJpdmF0ZSBvblJlcXVlc3RQcm9wdWxzaW9uID0gKHByb3A6IFByb3B1bHNpb25JZCkgPT4ge1xuICAgIHRoaXMuc2V0UHJvcHVsc2lvbihwcm9wKTtcbiAgfTtcblxuICBwcml2YXRlIG9uUmVxdWVzdExhdW5jaCA9ICgpID0+IHtcbiAgICB0aGlzLmxhdW5jaCgpO1xuICB9O1xuXG4gIHByaXZhdGUgb25SZXF1ZXN0UmVzZXQgPSAoKSA9PiB7XG4gICAgdGhpcy5yZXNldFRvTGF1bmNocGFkKHRydWUpO1xuICB9O1xuXG4gIHByaXZhdGUgb25SZXF1ZXN0U2ltU3BlZWQgPSAoc3BlZWQ6IG51bWJlcikgPT4ge1xuICAgIHRoaXMuc2ltU3BlZWQgPSBzcGVlZDtcbiAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICB9O1xuXG4gIHByaXZhdGUgb25SZXF1ZXN0U3RhcnRMYWIgPSAoKSA9PiB7XG4gICAgdGhpcy5zdGFydExhYigpO1xuICB9O1xuXG4gIHByaXZhdGUgYmluZEJ1c0V2ZW50cygpOiB2b2lkIHtcbiAgICBsYWJCdXMub24oJ3JlcXVlc3RQbGFuZXQnLCB0aGlzLm9uUmVxdWVzdFBsYW5ldCk7XG4gICAgbGFiQnVzLm9uKCdyZXF1ZXN0UHJvcHVsc2lvbicsIHRoaXMub25SZXF1ZXN0UHJvcHVsc2lvbik7XG4gICAgbGFiQnVzLm9uKCdyZXF1ZXN0TGF1bmNoJywgdGhpcy5vblJlcXVlc3RMYXVuY2gpO1xuICAgIGxhYkJ1cy5vbigncmVxdWVzdFJlc2V0JywgdGhpcy5vblJlcXVlc3RSZXNldCk7XG4gICAgbGFiQnVzLm9uKCdyZXF1ZXN0U2ltU3BlZWQnLCB0aGlzLm9uUmVxdWVzdFNpbVNwZWVkKTtcbiAgICBsYWJCdXMub24oJ3JlcXVlc3RTdGFydExhYicsIHRoaXMub25SZXF1ZXN0U3RhcnRMYWIpO1xuICB9XG5cbiAgcHJpdmF0ZSB1bmJpbmRCdXNFdmVudHMoKTogdm9pZCB7XG4gICAgbGFiQnVzLm9mZigncmVxdWVzdFBsYW5ldCcsIHRoaXMub25SZXF1ZXN0UGxhbmV0KTtcbiAgICBsYWJCdXMub2ZmKCdyZXF1ZXN0UHJvcHVsc2lvbicsIHRoaXMub25SZXF1ZXN0UHJvcHVsc2lvbik7XG4gICAgbGFiQnVzLm9mZigncmVxdWVzdExhdW5jaCcsIHRoaXMub25SZXF1ZXN0TGF1bmNoKTtcbiAgICBsYWJCdXMub2ZmKCdyZXF1ZXN0UmVzZXQnLCB0aGlzLm9uUmVxdWVzdFJlc2V0KTtcbiAgICBsYWJCdXMub2ZmKCdyZXF1ZXN0U2ltU3BlZWQnLCB0aGlzLm9uUmVxdWVzdFNpbVNwZWVkKTtcbiAgICBsYWJCdXMub2ZmKCdyZXF1ZXN0U3RhcnRMYWInLCB0aGlzLm9uUmVxdWVzdFN0YXJ0TGFiKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNaWxlc3RvbmVzKHNhdmVkOiBQYXJ0aWFsPE1pbGVzdG9uZVByb2dyZXNzPik6IHZvaWQge1xuICAgIHRoaXMubWlsZXN0b25lcyA9IHtcbiAgICAgIGVhcnRoQmFzZWxpbmU6IEJvb2xlYW4oc2F2ZWQuZWFydGhCYXNlbGluZSksXG4gICAgICBjaGVtaWNhbFRyYXA6IEJvb2xlYW4oc2F2ZWQuY2hlbWljYWxUcmFwKSxcbiAgICAgIHN1cGVyRWFydGhPcmJpdDogQm9vbGVhbihzYXZlZC5zdXBlckVhcnRoT3JiaXQpLFxuICAgICAgbWVnYUVhcnRoT3JiaXQ6IEJvb2xlYW4oc2F2ZWQubWVnYUVhcnRoT3JiaXQpLFxuICAgIH07XG4gICAgdGhpcy5lbWl0U25hcHNob3QoKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydExhYigpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbk1vZGUgPSAncGxheWluZyc7XG4gICAgdGhpcy5lbWl0U25hcHNob3QoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQbGFuZXQocGxhbmV0OiBQbGFuZXRQYXJhbXMpOiB2b2lkIHtcbiAgICB0aGlzLnBsYW5ldCA9IHsgLi4ucGxhbmV0IH07XG4gICAgdGhpcy5jYWxjID0gY29tcHV0ZUxhdW5jaFBoeXNpY3ModGhpcy5wbGFuZXQsIHRoaXMucHJvcHVsc2lvbik7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdyZWFkeScpIHtcbiAgICAgIHRoaXMucmVzZXRUb0xhdW5jaHBhZChmYWxzZSk7XG4gICAgfVxuICAgIHRoaXMudXBkYXRlTGF5b3V0KHRoaXMudmlld1csIHRoaXMudmlld0gpO1xuICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gIH1cblxuICBwdWJsaWMgc2V0UHJvcHVsc2lvbihwcm9wOiBQcm9wdWxzaW9uSWQpOiB2b2lkIHtcbiAgICB0aGlzLnByb3B1bHNpb24gPSBwcm9wO1xuICAgIHRoaXMuY2FsYyA9IGNvbXB1dGVMYXVuY2hQaHlzaWNzKHRoaXMucGxhbmV0LCB0aGlzLnByb3B1bHNpb24pO1xuICAgIGlmICh0aGlzLnJvY2tldFNwcml0ZSkge1xuICAgICAgdGhpcy5yb2NrZXRTcHJpdGUuc2V0VGV4dHVyZShQUk9QVUxTSU9OX1NQRUNTW3Byb3BdLnNwcml0ZUtleSk7XG4gICAgfVxuICAgIGlmICh0aGlzLnBoYXNlICE9PSAncmVhZHknKSB7XG4gICAgICB0aGlzLnJlc2V0VG9MYXVuY2hwYWQoZmFsc2UpO1xuICAgIH1cbiAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwYXVzZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmlzUGF1c2VkID0gcGF1c2VkO1xuICB9XG5cbiAgcHVibGljIGxhdW5jaCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5Nb2RlID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnNjcmVlbk1vZGUgPSAncGxheWluZyc7XG4gICAgfVxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnYXNjZW5kaW5nJyB8fCB0aGlzLnBoYXNlID09PSAndGV0aGVyX2NhdGNoJykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnJlc2V0VG9MYXVuY2hwYWQoZmFsc2UpO1xuICAgIHRoaXMucGhhc2UgPSAnYXNjZW5kaW5nJztcbiAgICB0aGlzLmZsaWdodFByb2dyZXNzID0gMDtcbiAgICB0aGlzLnN0YWdlc0Ryb3BwZWQgPSAwO1xuICAgIHRoaXMudGV0aGVyQ2F1Z2h0ID0gZmFsc2U7XG4gICAgdGhpcy5vcmJpdExvY2tUaW1lciA9IDA7XG4gICAgdGhpcy5jcmFzaFRpbWVyID0gMDtcbiAgICB0aGlzLnRyYWlsUG9pbnRzID0gW107XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLnNwZW50U3RhZ2VzID0gW107XG4gICAgdGhpcy5wdWxzZVJpbmdzID0gW107XG4gICAgdGhpcy5za3lob29rQW5nbGUgPSAtTWF0aC5QSSAvIDIgLSAwLjU1O1xuXG4gICAgY29uc3Qgc3BlYyA9IFBST1BVTFNJT05fU1BFQ1NbdGhpcy5wcm9wdWxzaW9uXTtcbiAgICBsYWJCdXMuZW1pdCgnc2Z4JywgdGhpcy5wcm9wdWxzaW9uID09PSAnbGFzZXInID8gJ2xhc2VyJyA6ICdpZ25pdGUnKTtcbiAgICBsYWJCdXMuZW1pdCgnZmxpZ2h0RXZlbnQnLCB7XG4gICAgICB0eXBlOiAnbGF1bmNoJyxcbiAgICAgIHRpdGxlOiBgTElGVE9GRiBcdTAwQjcgJHtzcGVjLm5hbWUudG9VcHBlckNhc2UoKX1gLFxuICAgICAgYm9keTogdGhpcy5jYWxjLmNhblJlYWNoT3JiaXRcbiAgICAgICAgPyBgQ2xpbWJpbmcgdG93YXJkICR7dGhpcy5jYWxjLm9yYml0YWxWZWxvY2l0eUttUy50b0ZpeGVkKDEpfSBrbS9zIG9yYml0YWwgc3BlZWQgKCR7dGhpcy5jYWxjLnN0YWdlc05lZWRlZH0gc3RhZ2VzKS5gXG4gICAgICAgIDogYFdhcm5pbmc6IE1hc3NpdmUgJHtmb3JtYXRNYXNzUmF0aW8odGhpcy5jYWxjLnJlYWxpc3RpY01hc3NSYXRpbyl9IGZ1ZWwgcmF0aW8hIEZpZ2h0aW5nIGV4cG9uZW50aWFsIGdyYXZpdHkgbG9zc2VzLi4uYCxcbiAgICAgIHRvbmU6IHRoaXMuY2FsYy5jYW5SZWFjaE9yYml0ID8gJ2luZm8nIDogJ3dhcm4nLFxuICAgIH0pO1xuXG4gICAgdGhpcy5wdWxzZVJpbmdzLnB1c2goe1xuICAgICAgeDogdGhpcy5wbGFuZXRDZW50ZXJYLFxuICAgICAgeTogdGhpcy5wbGFuZXRDZW50ZXJZIC0gdGhpcy5wbGFuZXREcmF3UmFkaXVzLFxuICAgICAgcmFkaXVzOiAxMCxcbiAgICAgIG1heFJhZGl1czogOTUsXG4gICAgICBsaWZlOiAwLFxuICAgICAgbWF4TGlmZTogMC43NSxcbiAgICAgIGNvbG9yOiBzcGVjLmFjY2VudENvbG9yLFxuICAgIH0pO1xuXG4gICAgdGhpcy5lbWl0U25hcHNob3QoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldFRvTGF1bmNocGFkKG5vdGlmeSA9IHRydWUpOiB2b2lkIHtcbiAgICB0aGlzLnBoYXNlID0gJ3JlYWR5JztcbiAgICB0aGlzLmZsaWdodFByb2dyZXNzID0gMDtcbiAgICB0aGlzLm9yYml0TG9ja1RpbWVyID0gMDtcbiAgICB0aGlzLmNyYXNoVGltZXIgPSAwO1xuICAgIHRoaXMuc3RhZ2VzRHJvcHBlZCA9IDA7XG4gICAgdGhpcy50ZXRoZXJDYXVnaHQgPSBmYWxzZTtcbiAgICB0aGlzLmFsdGl0dWRlS20gPSAwO1xuICAgIHRoaXMudmVsb2NpdHlLbVMgPSAwO1xuICAgIHRoaXMudHJhaWxQb2ludHMgPSBbXTtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMuc3BlbnRTdGFnZXMgPSBbXTtcbiAgICB0aGlzLnB1bHNlUmluZ3MgPSBbXTtcblxuICAgIGlmICh0aGlzLnJvY2tldFNwcml0ZSkge1xuICAgICAgdGhpcy5yb2NrZXRTcHJpdGUuc2V0VmlzaWJsZSh0cnVlKS5zZXRBbHBoYSgxKS5zZXRSb3RhdGlvbigwKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuc2F0ZWxsaXRlU3ByaXRlKSB7XG4gICAgICB0aGlzLnNhdGVsbGl0ZVNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG4gICAgaWYgKHRoaXMub3JiaXRTdGFtcFRleHQpIHtcbiAgICAgIHRoaXMub3JiaXRTdGFtcFRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuICAgIGlmICh0aGlzLnRlbGVtZXRyeVRleHQpIHtcbiAgICAgIHRoaXMudGVsZW1ldHJ5VGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG5cbiAgICBpZiAobm90aWZ5KSB7XG4gICAgICBsYWJCdXMuZW1pdCgnc2Z4JywgJ2NsaWNrJyk7XG4gICAgICBsYWJCdXMuZW1pdCgnZmxpZ2h0RXZlbnQnLCB7XG4gICAgICAgIHR5cGU6ICdyZXNldCcsXG4gICAgICAgIHRpdGxlOiAnTEFVTkNIUEFEIFJFU0VUJyxcbiAgICAgICAgYm9keTogJ0FkanVzdCBwbGFuZXQgbWFzcy9yYWRpdXMgb3Igc3dpdGNoIHByb3B1bHNpb24gdGVjaCwgdGhlbiBwcmVzcyBMQVVOQ0guJyxcbiAgICAgICAgdG9uZTogJ2luZm8nLFxuICAgICAgfSk7XG4gICAgfVxuICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUxheW91dCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudmlld1cgPSBNYXRoLm1heCgzMjAsIHdpZHRoKTtcbiAgICB0aGlzLnZpZXdIID0gTWF0aC5tYXgoMzIwLCBoZWlnaHQpO1xuICAgIHRoaXMuaXNQb3J0cmFpdCA9IHRoaXMudmlld1cgPD0gNzgwIHx8ICh0aGlzLnZpZXdIID4gdGhpcy52aWV3VyAmJiB0aGlzLnZpZXdXIDw9IDkwMCk7XG5cbiAgICBjb25zdCB0b3BTYWZlID0gdGhpcy5pc1BvcnRyYWl0ID8gOTYgOiA1ODtcbiAgICBsZXQgYXZhaWxXID0gdGhpcy52aWV3VztcbiAgICBsZXQgYXZhaWxIID0gdGhpcy52aWV3SCAtIHRvcFNhZmU7XG5cbiAgICBpZiAodGhpcy5pc1BvcnRyYWl0KSB7XG4gICAgICAvLyBDb250cm9sIGRlY2sgc2l0cyBhdCBib3R0b20gKH40NiUgaGVpZ2h0KVxuICAgICAgY29uc3QgZGVja0ggPSBNYXRoLm1pbih0aGlzLnZpZXdIICogMC40NywgMzg1KTtcbiAgICAgIGF2YWlsSCA9IE1hdGgubWF4KDE3NSwgdGhpcy52aWV3SCAtIHRvcFNhZmUgLSBkZWNrSCk7XG4gICAgICB0aGlzLnN0YWdlQ2VudGVyWCA9IHRoaXMudmlld1cgKiAwLjU7XG4gICAgICB0aGlzLnN0YWdlQ2VudGVyWSA9IHRvcFNhZmUgKyBhdmFpbEggKiAwLjU0O1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBDb250cm9sIGRlY2sgc2l0cyBvbiB0aGUgcmlnaHQgKH4zMjhweCB3aWRlKVxuICAgICAgY29uc3QgZGVja1cgPSBNYXRoLm1pbihNYXRoLm1heCgyODAsIHRoaXMudmlld1cgKiAwLjMyKSwgMzM2KTtcbiAgICAgIGF2YWlsVyA9IE1hdGgubWF4KDI2MCwgdGhpcy52aWV3VyAtIGRlY2tXIC0gMTgpO1xuICAgICAgdGhpcy5zdGFnZUNlbnRlclggPSBhdmFpbFcgKiAwLjU7XG4gICAgICB0aGlzLnN0YWdlQ2VudGVyWSA9IHRvcFNhZmUgKyBhdmFpbEggKiAwLjUzO1xuICAgIH1cblxuICAgIGNvbnN0IG1pbkRpbSA9IE1hdGgubWluKGF2YWlsVywgYXZhaWxIKTtcbiAgICAvLyBQbGFuZXQgZHJhdyByYWRpdXMgc2NhbGVzIGdlbnRseSB3aXRoIHBsYW5ldCByYWRpdXMgc2xpZGVyICgwLjguLjMuMCBSX2VhcnRoKVxuICAgIGNvbnN0IHJhZGl1c0ZhY3RvciA9IDAuNzggKyAoKHRoaXMucGxhbmV0LnJhZGl1c0VhcnRocyAtIDAuOCkgLyAyLjIpICogMC4zNDtcbiAgICB0aGlzLnBsYW5ldERyYXdSYWRpdXMgPSBNYXRoLm1heCg2NiwgbWluRGltICogMC4yNCAqIHJhZGl1c0ZhY3Rvcik7XG4gICAgdGhpcy5vcmJpdERyYXdSYWRpdXMgPSBNYXRoLm1heCh0aGlzLnBsYW5ldERyYXdSYWRpdXMgKyA1OCwgbWluRGltICogMC40MSk7XG5cbiAgICB0aGlzLnBsYW5ldENlbnRlclggPSB0aGlzLnN0YWdlQ2VudGVyWDtcbiAgICB0aGlzLnBsYW5ldENlbnRlclkgPSB0aGlzLnN0YWdlQ2VudGVyWSArIHRoaXMucGxhbmV0RHJhd1JhZGl1cyAqIDAuMTY7XG5cbiAgICAvLyBQb3NpdGlvbiBzdGF0aWMgZ3JvdW5kIGxhc2VyIHRvd2VyIGp1c3QgcmlnaHQgb2YgbGF1bmNocGFkIGFwZXhcbiAgICBpZiAodGhpcy5sYXNlclRvd2VyU3ByaXRlKSB7XG4gICAgICBjb25zdCB0b3dlckFuZ2xlID0gLU1hdGguUEkgLyAyICsgMC4yNDtcbiAgICAgIGNvbnN0IHR4ID0gdGhpcy5wbGFuZXRDZW50ZXJYICsgTWF0aC5jb3ModG93ZXJBbmdsZSkgKiAodGhpcy5wbGFuZXREcmF3UmFkaXVzIC0gMik7XG4gICAgICBjb25zdCB0eSA9IHRoaXMucGxhbmV0Q2VudGVyWSArIE1hdGguc2luKHRvd2VyQW5nbGUpICogKHRoaXMucGxhbmV0RHJhd1JhZGl1cyAtIDIpO1xuICAgICAgY29uc3QgdG93ZXJTY2FsZSA9IE1hdGgubWF4KDAuMTQsIE1hdGgubWluKDAuMjQsIG1pbkRpbSAvIDI0MDApKTtcbiAgICAgIHRoaXMubGFzZXJUb3dlclNwcml0ZVxuICAgICAgICAuc2V0UG9zaXRpb24odHgsIHR5KVxuICAgICAgICAuc2V0Um90YXRpb24odG93ZXJBbmdsZSArIE1hdGguUEkgLyAyKVxuICAgICAgICAuc2V0U2NhbGUodG93ZXJTY2FsZSk7XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3Qmx1ZXByaW50R3JpZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Qmx1ZXByaW50R3JpZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmdHZngpIHJldHVybjtcbiAgICB0aGlzLmJnR2Z4LmNsZWFyKCk7XG5cbiAgICAvLyBEZWVwIGJsdWVwcmludCBuYXZ5IGJhY2tkcm9wXG4gICAgdGhpcy5iZ0dmeC5maWxsU3R5bGUoMHgwNzEzMjQsIDEpO1xuICAgIHRoaXMuYmdHZnguZmlsbFJlY3QoMCwgMCwgdGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG5cbiAgICAvLyBTdWJ0bGUgcmFkaWFsIHZpZ25ldHRlIGFyb3VuZCBzdGFnZSBjZW50ZXJcbiAgICB0aGlzLmJnR2Z4LmZpbGxTdHlsZSgweDBkMjEzZCwgMC41NSk7XG4gICAgdGhpcy5iZ0dmeC5maWxsQ2lyY2xlKHRoaXMucGxhbmV0Q2VudGVyWCwgdGhpcy5wbGFuZXRDZW50ZXJZLCB0aGlzLm9yYml0RHJhd1JhZGl1cyAqIDEuNDUpO1xuICAgIHRoaXMuYmdHZnguZmlsbFN0eWxlKDB4MTEyYjRlLCAwLjM1KTtcbiAgICB0aGlzLmJnR2Z4LmZpbGxDaXJjbGUodGhpcy5wbGFuZXRDZW50ZXJYLCB0aGlzLnBsYW5ldENlbnRlclksIHRoaXMub3JiaXREcmF3UmFkaXVzICogMC45NSk7XG5cbiAgICAvLyBNaW5vciBncmlkICgzMnB4KVxuICAgIGNvbnN0IG1pbm9yID0gMzI7XG4gICAgdGhpcy5iZ0dmeC5saW5lU3R5bGUoMSwgMHgzOGU4ZmYsIDAuMDYpO1xuICAgIGZvciAobGV0IHggPSAwOyB4IDw9IHRoaXMudmlld1c7IHggKz0gbWlub3IpIHtcbiAgICAgIHRoaXMuYmdHZngubGluZUJldHdlZW4oeCwgMCwgeCwgdGhpcy52aWV3SCk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSAwOyB5IDw9IHRoaXMudmlld0g7IHkgKz0gbWlub3IpIHtcbiAgICAgIHRoaXMuYmdHZngubGluZUJldHdlZW4oMCwgeSwgdGhpcy52aWV3VywgeSk7XG4gICAgfVxuXG4gICAgLy8gTWFqb3IgZ3JpZCAoMTI4cHgpXG4gICAgY29uc3QgbWFqb3IgPSAxMjg7XG4gICAgdGhpcy5iZ0dmeC5saW5lU3R5bGUoMSwgMHgzOGU4ZmYsIDAuMTQpO1xuICAgIGZvciAobGV0IHggPSAwOyB4IDw9IHRoaXMudmlld1c7IHggKz0gbWFqb3IpIHtcbiAgICAgIHRoaXMuYmdHZngubGluZUJldHdlZW4oeCwgMCwgeCwgdGhpcy52aWV3SCk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSAwOyB5IDw9IHRoaXMudmlld0g7IHkgKz0gbWFqb3IpIHtcbiAgICAgIHRoaXMuYmdHZngubGluZUJldHdlZW4oMCwgeSwgdGhpcy52aWV3VywgeSk7XG4gICAgfVxuXG4gICAgLy8gVGVjaG5pY2FsIGNvcm5lciByZWdpc3RyYXRpb24gdGlja3NcbiAgICB0aGlzLmJnR2Z4LmxpbmVTdHlsZSgxLjUsIDB4MzhlOGZmLCAwLjMyKTtcbiAgICBjb25zdCBwYWQgPSAxNjtcbiAgICB0aGlzLmJnR2Z4LmxpbmVCZXR3ZWVuKHBhZCwgdGhpcy52aWV3SCAtIHBhZCwgcGFkICsgMTgsIHRoaXMudmlld0ggLSBwYWQpO1xuICAgIHRoaXMuYmdHZngubGluZUJldHdlZW4ocGFkLCB0aGlzLnZpZXdIIC0gcGFkLCBwYWQsIHRoaXMudmlld0ggLSBwYWQgLSAxOCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc1BhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGEgLyAxMDAwKTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zaW1UaW1lICs9IGR0O1xuICAgIHRoaXMuc2NhbkxpbmVZID0gKHRoaXMuc2NhbkxpbmVZICsgZHQgKiAzNikgJSBNYXRoLm1heCgxLCB0aGlzLnZpZXdIKTtcblxuICAgIC8vIFNtb290aGx5IGludGVycG9sYXRlIGxhdW5jaHBhZCByb2NrZXQgc2NhbGUgc28gY2hhbmdpbmcgcGxhbmV0L3RlY2ggZmVlbHMgYWxpdmVcbiAgICB0aGlzLmRpc3BsYXllZFJvY2tldFNjYWxlICs9XG4gICAgICAodGhpcy5jYWxjLnJvY2tldFZpc3VhbFNjYWxlIC0gdGhpcy5kaXNwbGF5ZWRSb2NrZXRTY2FsZSkgKiBNYXRoLm1pbigxLCBkdCAqIDgpO1xuXG4gICAgLy8gUm90YXRlIHNreWhvb2sgc21vb3RobHlcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3JlYWR5Jykge1xuICAgICAgdGhpcy5za3lob29rQW5nbGUgKz0gZHQgKiAwLjQyO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ2FzY2VuZGluZycgJiYgdGhpcy5wcm9wdWxzaW9uID09PSAndGV0aGVyJykge1xuICAgICAgLy8gU3luY2hyb25pemUgc2t5aG9vayB0byBtZWV0IHRoZSBzaHV0dGxlIGF0IGZsaWdodFByb2dyZXNzID0gMC42MlxuICAgICAgY29uc3QgdGFyZ2V0TWVldEFuZ2xlID0gLU1hdGguUEkgLyAyICsgMC42ODtcbiAgICAgIGNvbnN0IHN0YXJ0QW5nbGUgPSB0YXJnZXRNZWV0QW5nbGUgLSAwLjg1O1xuICAgICAgY29uc3QgdCA9IE1hdGgubWluKDEsIHRoaXMuZmxpZ2h0UHJvZ3Jlc3MgLyAwLjYyKTtcbiAgICAgIHRoaXMuc2t5aG9va0FuZ2xlID0gc3RhcnRBbmdsZSArICh0YXJnZXRNZWV0QW5nbGUgLSBzdGFydEFuZ2xlKSAqIHQ7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAndGV0aGVyX2NhdGNoJyB8fCB0aGlzLnBoYXNlID09PSAnb3JiaXRfbG9ja2VkJykge1xuICAgICAgdGhpcy5za3lob29rQW5nbGUgKz0gZHQgKiB0aGlzLnNpbVNwZWVkICogMC43MjtcbiAgICB9XG5cbiAgICBjb25zdCBlZmZEdCA9IGR0ICogdGhpcy5zaW1TcGVlZDtcblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnYXNjZW5kaW5nJyB8fCB0aGlzLnBoYXNlID09PSAndGV0aGVyX2NhdGNoJykge1xuICAgICAgdGhpcy51cGRhdGVGbGlnaHQoZWZmRHQpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ29yYml0X2xvY2tlZCcpIHtcbiAgICAgIHRoaXMub3JiaXRMb2NrVGltZXIgKz0gZHQ7XG4gICAgICB0aGlzLm9yYml0QW5nbGUgKz0gZWZmRHQgKiAwLjg1O1xuICAgICAgdGhpcy5jcmFmdFggPSB0aGlzLnBsYW5ldENlbnRlclggKyBNYXRoLmNvcyh0aGlzLm9yYml0QW5nbGUpICogdGhpcy5vcmJpdERyYXdSYWRpdXM7XG4gICAgICB0aGlzLmNyYWZ0WSA9IHRoaXMucGxhbmV0Q2VudGVyWSArIE1hdGguc2luKHRoaXMub3JiaXRBbmdsZSkgKiB0aGlzLm9yYml0RHJhd1JhZGl1cztcbiAgICAgIHRoaXMuY3JhZnRBbmdsZSA9IHRoaXMub3JiaXRBbmdsZSArIE1hdGguUEkgLyAyO1xuICAgICAgdGhpcy5hbHRpdHVkZUttID0gNDIwO1xuICAgICAgdGhpcy52ZWxvY2l0eUttUyA9IHRoaXMuY2FsYy5vcmJpdGFsVmVsb2NpdHlLbVM7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnc3Vib3JiaXRhbF9jcmFzaCcpIHtcbiAgICAgIHRoaXMuY3Jhc2hUaW1lciArPSBkdDtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gUmVhZHkgb24gbGF1bmNocGFkXG4gICAgICB0aGlzLmNyYWZ0WCA9IHRoaXMucGxhbmV0Q2VudGVyWDtcbiAgICAgIHRoaXMuY3JhZnRZID0gdGhpcy5wbGFuZXRDZW50ZXJZIC0gdGhpcy5wbGFuZXREcmF3UmFkaXVzO1xuICAgICAgdGhpcy5jcmFmdEFuZ2xlID0gMDtcbiAgICAgIHRoaXMuYWx0aXR1ZGVLbSA9IDA7XG4gICAgICB0aGlzLnZlbG9jaXR5S21TID0gMDtcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZVBhcnRpY2xlcyhkdCk7XG4gICAgdGhpcy5yZW5kZXJGcmFtZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRUcmFqZWN0b3J5UG9pbnQodDogbnVtYmVyLCBzdWNjZWVkczogYm9vbGVhbik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IGFuZ2xlOiBudW1iZXIgfSB7XG4gICAgY29uc3Qgc3RhcnRBbmdsZSA9IC1NYXRoLlBJIC8gMjtcbiAgICBjb25zdCByMCA9IHRoaXMucGxhbmV0RHJhd1JhZGl1cztcbiAgICBjb25zdCByT3JiID0gdGhpcy5vcmJpdERyYXdSYWRpdXM7XG5cbiAgICBpZiAoc3VjY2VlZHMpIHtcbiAgICAgIC8vIFNtb290aCBncmF2aXR5IHR1cm4gaW50byBjaXJjdWxhciBvcmJpdFxuICAgICAgY29uc3QgZWFzZVIgPSAxIC0gTWF0aC5wb3coMSAtIHQsIDIuMik7XG4gICAgICBjb25zdCByID0gcjAgKyAock9yYiAtIHIwKSAqIGVhc2VSO1xuICAgICAgY29uc3Qgc3dlZXAgPSBNYXRoLnBvdyh0LCAxLjU1KSAqIDEuNDU7XG4gICAgICBjb25zdCB0aGV0YSA9IHN0YXJ0QW5nbGUgKyBzd2VlcDtcbiAgICAgIGNvbnN0IHggPSB0aGlzLnBsYW5ldENlbnRlclggKyBNYXRoLmNvcyh0aGV0YSkgKiByO1xuICAgICAgY29uc3QgeSA9IHRoaXMucGxhbmV0Q2VudGVyWSArIE1hdGguc2luKHRoZXRhKSAqIHI7XG5cbiAgICAgIC8vIFRhbmdlbnQgYW5nbGVcbiAgICAgIGNvbnN0IHROZXh0ID0gTWF0aC5taW4oMSwgdCArIDAuMDEpO1xuICAgICAgY29uc3Qgck5leHQgPSByMCArIChyT3JiIC0gcjApICogKDEgLSBNYXRoLnBvdygxIC0gdE5leHQsIDIuMikpO1xuICAgICAgY29uc3QgdGhOZXh0ID0gc3RhcnRBbmdsZSArIE1hdGgucG93KHROZXh0LCAxLjU1KSAqIDEuNDU7XG4gICAgICBjb25zdCB4MiA9IHRoaXMucGxhbmV0Q2VudGVyWCArIE1hdGguY29zKHRoTmV4dCkgKiByTmV4dDtcbiAgICAgIGNvbnN0IHkyID0gdGhpcy5wbGFuZXRDZW50ZXJZICsgTWF0aC5zaW4odGhOZXh0KSAqIHJOZXh0O1xuICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLmF0YW4yKHkyIC0geSwgeDIgLSB4KSArIE1hdGguUEkgLyAyO1xuICAgICAgcmV0dXJuIHsgeCwgeSwgYW5nbGUgfTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gU3Vib3JiaXRhbCBhcmM6IGNsaW1icyBwYXJ0d2F5LCBzdGFsbHMgc2hvcnQgb2Ygb3JiaXRhbCB2ZWxvY2l0eSwgcGx1bmdlcyBiYWNrIVxuICAgICAgY29uc3QgcGVha0ZyYWMgPSBNYXRoLm1heCgwLjI4LCBNYXRoLm1pbigwLjc2LCB0aGlzLmNhbGMubWFyZ2luUmF0aW8gKiAwLjg1KSk7XG4gICAgICBjb25zdCBtYXhBbHQgPSAock9yYiAtIHIwKSAqIHBlYWtGcmFjO1xuICAgICAgY29uc3QgYWx0ID0gTWF0aC5zaW4odCAqIE1hdGguUEkpICogbWF4QWx0O1xuICAgICAgY29uc3QgciA9IHIwICsgTWF0aC5tYXgoMCwgYWx0KTtcbiAgICAgIGNvbnN0IHN3ZWVwID0gdCAqICgwLjY1ICsgcGVha0ZyYWMgKiAwLjU1KTtcbiAgICAgIGNvbnN0IHRoZXRhID0gc3RhcnRBbmdsZSArIHN3ZWVwO1xuICAgICAgY29uc3QgeCA9IHRoaXMucGxhbmV0Q2VudGVyWCArIE1hdGguY29zKHRoZXRhKSAqIHI7XG4gICAgICBjb25zdCB5ID0gdGhpcy5wbGFuZXRDZW50ZXJZICsgTWF0aC5zaW4odGhldGEpICogcjtcblxuICAgICAgY29uc3QgdE5leHQgPSBNYXRoLm1pbigxLCB0ICsgMC4wMSk7XG4gICAgICBjb25zdCByTmV4dCA9IHIwICsgTWF0aC5tYXgoMCwgTWF0aC5zaW4odE5leHQgKiBNYXRoLlBJKSAqIG1heEFsdCk7XG4gICAgICBjb25zdCB0aE5leHQgPSBzdGFydEFuZ2xlICsgdE5leHQgKiAoMC42NSArIHBlYWtGcmFjICogMC41NSk7XG4gICAgICBjb25zdCB4MiA9IHRoaXMucGxhbmV0Q2VudGVyWCArIE1hdGguY29zKHRoTmV4dCkgKiByTmV4dDtcbiAgICAgIGNvbnN0IHkyID0gdGhpcy5wbGFuZXRDZW50ZXJZICsgTWF0aC5zaW4odGhOZXh0KSAqIHJOZXh0O1xuICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLmF0YW4yKHkyIC0geSwgeDIgLSB4KSArIE1hdGguUEkgLyAyO1xuICAgICAgcmV0dXJuIHsgeCwgeSwgYW5nbGUgfTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUZsaWdodChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZmxpZ2h0RHVyYXRpb24gPSA0LjY7IC8vIHNlY29uZHMgYXQgMXggc3BlZWRcbiAgICB0aGlzLmZsaWdodFByb2dyZXNzID0gTWF0aC5taW4oMSwgdGhpcy5mbGlnaHRQcm9ncmVzcyArIGR0IC8gZmxpZ2h0RHVyYXRpb24pO1xuICAgIGNvbnN0IHN1Y2NlZWRzID0gdGhpcy5jYWxjLmNhblJlYWNoT3JiaXQ7XG5cbiAgICBjb25zdCBwdCA9IHRoaXMuZ2V0VHJhamVjdG9yeVBvaW50KHRoaXMuZmxpZ2h0UHJvZ3Jlc3MsIHN1Y2NlZWRzKTtcbiAgICB0aGlzLmNyYWZ0WCA9IHB0Lng7XG4gICAgdGhpcy5jcmFmdFkgPSBwdC55O1xuICAgIHRoaXMuY3JhZnRBbmdsZSA9IHB0LmFuZ2xlO1xuXG4gICAgLy8gVGVsZW1ldHJ5XG4gICAgY29uc3QgYWx0RnJhYyA9IE1hdGgubWF4KFxuICAgICAgMCxcbiAgICAgIChNYXRoLmh5cG90KHB0LnggLSB0aGlzLnBsYW5ldENlbnRlclgsIHB0LnkgLSB0aGlzLnBsYW5ldENlbnRlclkpIC0gdGhpcy5wbGFuZXREcmF3UmFkaXVzKSAvXG4gICAgICAgIE1hdGgubWF4KDEsIHRoaXMub3JiaXREcmF3UmFkaXVzIC0gdGhpcy5wbGFuZXREcmF3UmFkaXVzKSxcbiAgICApO1xuICAgIHRoaXMuYWx0aXR1ZGVLbSA9IE1hdGgucm91bmQoYWx0RnJhYyAqIDQyMCk7XG4gICAgaWYgKHN1Y2NlZWRzKSB7XG4gICAgICB0aGlzLnZlbG9jaXR5S21TID0gdGhpcy5jYWxjLm9yYml0YWxWZWxvY2l0eUttUyAqIE1hdGgucG93KHRoaXMuZmxpZ2h0UHJvZ3Jlc3MsIDAuODUpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBwZWFrVmVsID0gdGhpcy5jYWxjLm9yYml0YWxWZWxvY2l0eUttUyAqIE1hdGgubWluKDAuNzIsIHRoaXMuY2FsYy5tYXJnaW5SYXRpbyAqIDAuNzgpO1xuICAgICAgdGhpcy52ZWxvY2l0eUttUyA9IHBlYWtWZWwgKiBNYXRoLnNpbih0aGlzLmZsaWdodFByb2dyZXNzICogTWF0aC5QSSAqIDAuODUpO1xuICAgIH1cblxuICAgIC8vIFJlY29yZCBibHVlcHJpbnQgdHJhaWxcbiAgICBpZiAoXG4gICAgICB0aGlzLnRyYWlsUG9pbnRzLmxlbmd0aCA9PT0gMCB8fFxuICAgICAgTWF0aC5oeXBvdChcbiAgICAgICAgcHQueCAtIHRoaXMudHJhaWxQb2ludHNbdGhpcy50cmFpbFBvaW50cy5sZW5ndGggLSAxXS54LFxuICAgICAgICBwdC55IC0gdGhpcy50cmFpbFBvaW50c1t0aGlzLnRyYWlsUG9pbnRzLmxlbmd0aCAtIDFdLnksXG4gICAgICApID4gNVxuICAgICkge1xuICAgICAgdGhpcy50cmFpbFBvaW50cy5wdXNoKHsgeDogcHQueCwgeTogcHQueSB9KTtcbiAgICB9XG5cbiAgICAvLyBTdGFnZSBzZXBhcmF0aW9uIG1pbGVzdG9uZXMgZHVyaW5nIGFzY2VudCAoZm9yIGNoZW1pY2FsICYgbnVjbGVhcilcbiAgICBpZiAodGhpcy5wcm9wdWxzaW9uID09PSAnY2hlbWljYWwnIHx8IHRoaXMucHJvcHVsc2lvbiA9PT0gJ251Y2xlYXInKSB7XG4gICAgICBjb25zdCBzdGFnZU1hcmtzID0gWzAuMjgsIDAuNTQsIDAuNzZdO1xuICAgICAgY29uc3QgbWF4RHJvcHMgPSBNYXRoLm1pbihzdGFnZU1hcmtzLmxlbmd0aCwgdGhpcy5jYWxjLnN0YWdlc05lZWRlZCAtIDEpO1xuICAgICAgaWYgKHRoaXMuc3RhZ2VzRHJvcHBlZCA8IG1heERyb3BzICYmIHRoaXMuZmxpZ2h0UHJvZ3Jlc3MgPj0gc3RhZ2VNYXJrc1t0aGlzLnN0YWdlc0Ryb3BwZWRdKSB7XG4gICAgICAgIHRoaXMuc3RhZ2VzRHJvcHBlZCsrO1xuICAgICAgICB0aGlzLnNwYXduU3BlbnRTdGFnZSgpO1xuICAgICAgICBsYWJCdXMuZW1pdCgnc2Z4JywgJ3N0YWdlJyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gT3JiaXRhbCBUZXRoZXIgY2F0Y2ggZXZlbnQgYXQgdCA9IDAuNjJcbiAgICBpZiAodGhpcy5wcm9wdWxzaW9uID09PSAndGV0aGVyJyAmJiBzdWNjZWVkcyAmJiAhdGhpcy50ZXRoZXJDYXVnaHQgJiYgdGhpcy5mbGlnaHRQcm9ncmVzcyA+PSAwLjYyKSB7XG4gICAgICB0aGlzLnRldGhlckNhdWdodCA9IHRydWU7XG4gICAgICB0aGlzLnBoYXNlID0gJ3RldGhlcl9jYXRjaCc7XG4gICAgICBsYWJCdXMuZW1pdCgnc2Z4JywgJ3RldGhlcl9jYXRjaCcpO1xuICAgICAgdGhpcy5wdWxzZVJpbmdzLnB1c2goe1xuICAgICAgICB4OiB0aGlzLmNyYWZ0WCxcbiAgICAgICAgeTogdGhpcy5jcmFmdFksXG4gICAgICAgIHJhZGl1czogNixcbiAgICAgICAgbWF4UmFkaXVzOiA3MixcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC42NSxcbiAgICAgICAgY29sb3I6IDB4YzA4NGZjLFxuICAgICAgfSk7XG4gICAgICBsYWJCdXMuZW1pdCgnZmxpZ2h0RXZlbnQnLCB7XG4gICAgICAgIHR5cGU6ICd0ZXRoZXJfY2F0Y2gnLFxuICAgICAgICB0aXRsZTogJ1NLWUhPT0sgVEVUSEVSIExBVENIRUQhJyxcbiAgICAgICAgYm9keTogJ01vbWVudHVtIHRyYW5zZmVyIGVuZ2FnZWQgXHUyMDE0IHNsaW5naW5nIHRoZSAxMDAga2cgc2F0ZWxsaXRlIGludG8gc3RhYmxlIG9yYml0IScsXG4gICAgICAgIHRvbmU6ICdpbmZvJyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIEV4aGF1c3QgcGFydGljbGVzIChzdG9wIGFmdGVyIGJ1cm5vdXQgb24gZmFpbGVkIGZsaWdodHMpXG4gICAgY29uc3QgYnVybmluZyA9IHN1Y2NlZWRzID8gdGhpcy5mbGlnaHRQcm9ncmVzcyA8IDAuOTYgOiB0aGlzLmZsaWdodFByb2dyZXNzIDwgMC41NjtcbiAgICBpZiAoYnVybmluZyAmJiAhKHRoaXMucHJvcHVsc2lvbiA9PT0gJ3RldGhlcicgJiYgdGhpcy50ZXRoZXJDYXVnaHQpKSB7XG4gICAgICB0aGlzLnNwYXduRXhoYXVzdCgpO1xuICAgIH1cblxuICAgIC8vIEVuZCBvZiBmbGlnaHQgY2hlY2tcbiAgICBpZiAodGhpcy5mbGlnaHRQcm9ncmVzcyA+PSAxKSB7XG4gICAgICBpZiAoc3VjY2VlZHMpIHtcbiAgICAgICAgdGhpcy5vbk9yYml0TG9ja2VkKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLm9uU3Vib3JiaXRhbENyYXNoKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkV4aGF1c3QoKTogdm9pZCB7XG4gICAgY29uc3Qgc3BlYyA9IFBST1BVTFNJT05fU1BFQ1NbdGhpcy5wcm9wdWxzaW9uXTtcbiAgICBjb25zdCBiYWNrQW5nbGUgPSB0aGlzLmNyYWZ0QW5nbGUgKyBNYXRoLlBJIC8gMjtcbiAgICBjb25zdCBub3p6bGVEaXN0ID0gMjA7XG4gICAgY29uc3QgbnggPSB0aGlzLmNyYWZ0WCArIE1hdGguY29zKGJhY2tBbmdsZSkgKiBub3p6bGVEaXN0O1xuICAgIGNvbnN0IG55ID0gdGhpcy5jcmFmdFkgKyBNYXRoLnNpbihiYWNrQW5nbGUpICogbm96emxlRGlzdDtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjsgaSsrKSB7XG4gICAgICBjb25zdCBzcHJlYWQgPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjQ1O1xuICAgICAgY29uc3Qgc3BkID0gNjUgKyBNYXRoLnJhbmRvbSgpICogODU7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogbngsXG4gICAgICAgIHk6IG55LFxuICAgICAgICB2eDogTWF0aC5jb3MoYmFja0FuZ2xlICsgc3ByZWFkKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGJhY2tBbmdsZSArIHNwcmVhZCkgKiBzcGQsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuMjggKyBNYXRoLnJhbmRvbSgpICogMC4yMixcbiAgICAgICAgc2l6ZTogMi41ICsgTWF0aC5yYW5kb20oKSAqIDMuNSxcbiAgICAgICAgY29sb3I6IHRoaXMucHJvcHVsc2lvbiA9PT0gJ2NoZW1pY2FsJyA/IChpID09PSAwID8gMHhmZmFlMzggOiAweGZmNWEzNikgOiBzcGVjLmFjY2VudENvbG9yLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNwZW50U3RhZ2UoKTogdm9pZCB7XG4gICAgY29uc3QgYmFja0FuZ2xlID0gdGhpcy5jcmFmdEFuZ2xlICsgTWF0aC5QSSAvIDI7XG4gICAgdGhpcy5zcGVudFN0YWdlcy5wdXNoKHtcbiAgICAgIHg6IHRoaXMuY3JhZnRYICsgTWF0aC5jb3MoYmFja0FuZ2xlKSAqIDE0LFxuICAgICAgeTogdGhpcy5jcmFmdFkgKyBNYXRoLnNpbihiYWNrQW5nbGUpICogMTQsXG4gICAgICB2eDogTWF0aC5jb3MoYmFja0FuZ2xlKSAqIDMyICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTgsXG4gICAgICB2eTogTWF0aC5zaW4oYmFja0FuZ2xlKSAqIDMyICsgMjUsXG4gICAgICBhbmdsZTogdGhpcy5jcmFmdEFuZ2xlLFxuICAgICAgdkFuZ2xlOiAoTWF0aC5yYW5kb20oKSA+IDAuNSA/IDEgOiAtMSkgKiAoMS44ICsgTWF0aC5yYW5kb20oKSAqIDEuNCksXG4gICAgICBsaWZlOiAwLFxuICAgICAgbGVuZ3RoOiAxNCxcbiAgICAgIHdpZHRoOiA2LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBvbk9yYml0TG9ja2VkKCk6IHZvaWQge1xuICAgIHRoaXMucGhhc2UgPSAnb3JiaXRfbG9ja2VkJztcbiAgICB0aGlzLm9yYml0TG9ja1RpbWVyID0gMDtcbiAgICB0aGlzLm9yYml0QW5nbGUgPSBNYXRoLmF0YW4yKFxuICAgICAgdGhpcy5jcmFmdFkgLSB0aGlzLnBsYW5ldENlbnRlclksXG4gICAgICB0aGlzLmNyYWZ0WCAtIHRoaXMucGxhbmV0Q2VudGVyWCxcbiAgICApO1xuXG4gICAgdGhpcy5yb2NrZXRTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5zYXRlbGxpdGVTcHJpdGUuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIGxhYkJ1cy5lbWl0KCdzZngnLCAnb3JiaXRfbG9jaycpO1xuXG4gICAgLy8gVHJpdW1waGFudCBibHVlcHJpbnQgcHVsc2UgcmluZ3NcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgdGhpcy5wdWxzZVJpbmdzLnB1c2goe1xuICAgICAgICB4OiB0aGlzLmNyYWZ0WCxcbiAgICAgICAgeTogdGhpcy5jcmFmdFksXG4gICAgICAgIHJhZGl1czogOCArIGkgKiAxMCxcbiAgICAgICAgbWF4UmFkaXVzOiA5NSArIGkgKiAzOCxcbiAgICAgICAgbGlmZTogLWkgKiAwLjE0LFxuICAgICAgICBtYXhMaWZlOiAwLjk1LFxuICAgICAgICBjb2xvcjogaSA9PT0gMSA/IDB4MzhlOGZmIDogMHgzNmY1OWUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBFdmFsdWF0ZSBFZHVjYXRpb25hbCBNaWxlc3RvbmVzXG4gICAgY29uc3QgdW5sb2NrZWQ6IHN0cmluZ1tdID0gW107XG4gICAgaWYgKFxuICAgICAgIXRoaXMubWlsZXN0b25lcy5lYXJ0aEJhc2VsaW5lICYmXG4gICAgICB0aGlzLnBsYW5ldC5tYXNzRWFydGhzIDw9IDEuMiAmJlxuICAgICAgdGhpcy5wbGFuZXQucmFkaXVzRWFydGhzIDw9IDEuMTUgJiZcbiAgICAgIHRoaXMucHJvcHVsc2lvbiA9PT0gJ2NoZW1pY2FsJ1xuICAgICkge1xuICAgICAgdGhpcy5taWxlc3RvbmVzLmVhcnRoQmFzZWxpbmUgPSB0cnVlO1xuICAgICAgdW5sb2NrZWQucHVzaCgnRWFydGggQmFzZWxpbmUgT3JiaXQnKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLm1pbGVzdG9uZXMuc3VwZXJFYXJ0aE9yYml0ICYmIHRoaXMucGxhbmV0Lm1hc3NFYXJ0aHMgPj0gOC4wKSB7XG4gICAgICB0aGlzLm1pbGVzdG9uZXMuc3VwZXJFYXJ0aE9yYml0ID0gdHJ1ZTtcbiAgICAgIHVubG9ja2VkLnB1c2goJ0NvbnF1ZXIgU3VwZXItRWFydGggT3JiaXQnKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLm1pbGVzdG9uZXMubWVnYUVhcnRoT3JiaXQgJiYgdGhpcy5wbGFuZXQubWFzc0VhcnRocyA+PSAxMy4wKSB7XG4gICAgICB0aGlzLm1pbGVzdG9uZXMubWVnYUVhcnRoT3JiaXQgPSB0cnVlO1xuICAgICAgdW5sb2NrZWQucHVzaCgnTWVnYS1FYXJ0aCBNYXN0ZXJ5Jyk7XG4gICAgfVxuXG4gICAgY29uc3Qgc3BlYyA9IFBST1BVTFNJT05fU1BFQ1NbdGhpcy5wcm9wdWxzaW9uXTtcbiAgICBsYWJCdXMuZW1pdCgnZmxpZ2h0RXZlbnQnLCB7XG4gICAgICB0eXBlOiAnb3JiaXRfbG9ja2VkJyxcbiAgICAgIHRpdGxlOiAnXHUyNjA1IFNUQUJMRSBPUkJJVCBBQ0hJRVZFRCEnLFxuICAgICAgYm9keTogYFRoZSAxMDAga2cgQ3ViZVNhdCBsb2NrZWQgaW50byBvcmJpdCBhdCAke3RoaXMuY2FsYy5vcmJpdGFsVmVsb2NpdHlLbVMudG9GaXhlZCgxKX0ga20vcyB1c2luZyAke3NwZWMubmFtZX0hJHt1bmxvY2tlZC5sZW5ndGggPyBgIFVubG9ja2VkOiAke3VubG9ja2VkLmpvaW4oJywgJyl9IWAgOiAnJ31gLFxuICAgICAgdG9uZTogJ3N1Y2Nlc3MnLFxuICAgIH0pO1xuXG4gICAgZm9yIChjb25zdCB1IG9mIHVubG9ja2VkKSB7XG4gICAgICBsYWJCdXMuZW1pdCgnbWlsZXN0b25lVW5sb2NrZWQnLCB1KTtcbiAgICB9XG4gICAgdGhpcy5lbWl0U25hcHNob3QoKTtcbiAgfVxuXG4gIHByaXZhdGUgb25TdWJvcmJpdGFsQ3Jhc2goKTogdm9pZCB7XG4gICAgdGhpcy5waGFzZSA9ICdzdWJvcmJpdGFsX2NyYXNoJztcbiAgICB0aGlzLmNyYXNoVGltZXIgPSAwO1xuICAgIHRoaXMucm9ja2V0U3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgbGFiQnVzLmVtaXQoJ3NmeCcsICdjcmFzaCcpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyOyBpKyspIHtcbiAgICAgIHRoaXMucHVsc2VSaW5ncy5wdXNoKHtcbiAgICAgICAgeDogdGhpcy5jcmFmdFgsXG4gICAgICAgIHk6IHRoaXMuY3JhZnRZLFxuICAgICAgICByYWRpdXM6IDYsXG4gICAgICAgIG1heFJhZGl1czogNzIgKyBpICogMjgsXG4gICAgICAgIGxpZmU6IC1pICogMC4xLFxuICAgICAgICBtYXhMaWZlOiAwLjg1LFxuICAgICAgICBjb2xvcjogaSA9PT0gMCA/IDB4ZmY0ZDZkIDogMHhmZmFlMzgsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE4OyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGQgPSAzMCArIE1hdGgucmFuZG9tKCkgKiA5MDtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiB0aGlzLmNyYWZ0WCxcbiAgICAgICAgeTogdGhpcy5jcmFmdFksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGEpICogc3BkLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICAgIHNpemU6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAzLFxuICAgICAgICBjb2xvcjogaSAlIDIgPT09IDAgPyAweGZmNGQ2ZCA6IDB4ZmZhZTM4LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgY29uc3QgdW5sb2NrZWQ6IHN0cmluZ1tdID0gW107XG4gICAgaWYgKFxuICAgICAgIXRoaXMubWlsZXN0b25lcy5jaGVtaWNhbFRyYXAgJiZcbiAgICAgIHRoaXMucGxhbmV0Lm1hc3NFYXJ0aHMgPj0gOC4wICYmXG4gICAgICB0aGlzLnByb3B1bHNpb24gPT09ICdjaGVtaWNhbCdcbiAgICApIHtcbiAgICAgIHRoaXMubWlsZXN0b25lcy5jaGVtaWNhbFRyYXAgPSB0cnVlO1xuICAgICAgdW5sb2NrZWQucHVzaCgnV2l0bmVzcyB0aGUgUm9ja2V0IEVxdWF0aW9uIFRyYXAnKTtcbiAgICB9XG5cbiAgICBsYWJCdXMuZW1pdCgnZmxpZ2h0RXZlbnQnLCB7XG4gICAgICB0eXBlOiAnc3Vib3JiaXRhbF9jcmFzaCcsXG4gICAgICB0aXRsZTogJ1NVQk9SQklUQUwgSU1QQUNUIFx1MjAxNCBST0NLRVQgRVFVQVRJT04gVFJBUCEnLFxuICAgICAgYm9keTogYEZ1ZWwgcmFuIG91dCBzaG9ydCBvZiAke3RoaXMuY2FsYy5vcmJpdGFsVmVsb2NpdHlLbVMudG9GaXhlZCgxKX0ga20vcyEgVHJ5IE51Y2xlYXItVGhlcm1hbCwgTGFzZXItQmVhbSwgb3IgT3JiaXRhbCBUZXRoZXIgdG8gYnJlYWsgb3V0IG9mIHRoaXMgZ3Jhdml0eSB3ZWxsLmAsXG4gICAgICB0b25lOiAnZGFuZ2VyJyxcbiAgICB9KTtcblxuICAgIGZvciAoY29uc3QgdSBvZiB1bmxvY2tlZCkge1xuICAgICAgbGFiQnVzLmVtaXQoJ21pbGVzdG9uZVVubG9ja2VkJywgdSk7XG4gICAgfVxuICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBhcnRpY2xlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BlbnRTdGFnZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNwZW50U3RhZ2VzW2ldO1xuICAgICAgcy5saWZlICs9IGR0O1xuICAgICAgaWYgKHMubGlmZSA+IDIuMikge1xuICAgICAgICB0aGlzLnNwZW50U3RhZ2VzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBzLnggKz0gcy52eCAqIGR0O1xuICAgICAgcy55ICs9IHMudnkgKiBkdDtcbiAgICAgIHMuYW5nbGUgKz0gcy52QW5nbGUgKiBkdDtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5wdWxzZVJpbmdzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCByID0gdGhpcy5wdWxzZVJpbmdzW2ldO1xuICAgICAgci5saWZlICs9IGR0O1xuICAgICAgaWYgKHIubGlmZSA+PSByLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5wdWxzZVJpbmdzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckZyYW1lKCk6IHZvaWQge1xuICAgIHRoaXMud29ybGRHZnguY2xlYXIoKTtcbiAgICB0aGlzLmZ4R2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5vdmVybGF5R2Z4LmNsZWFyKCk7XG4gICAgdGhpcy53ZWxsR2Z4LmNsZWFyKCk7XG5cbiAgICAvLyBTdWJ0bGUgYmx1ZXByaW50IHNjYW5uZXIgbGluZVxuICAgIHRoaXMub3ZlcmxheUdmeC5saW5lU3R5bGUoMSwgMHgzOGU4ZmYsIDAuMDgpO1xuICAgIHRoaXMub3ZlcmxheUdmeC5saW5lQmV0d2VlbigwLCB0aGlzLnNjYW5MaW5lWSwgdGhpcy52aWV3VywgdGhpcy5zY2FuTGluZVkpO1xuXG4gICAgLy8gMS4gVGFyZ2V0IE9yYml0IFJpbmcgKGRhc2hlZCBibHVlcHJpbnQgY2lyY2xlKVxuICAgIGNvbnN0IG9yYml0Q29sb3IgPSB0aGlzLnBoYXNlID09PSAnb3JiaXRfbG9ja2VkJyA/IDB4MzZmNTllIDogMHgzOGU4ZmY7XG4gICAgY29uc3Qgb3JiaXRBbHBoYSA9IHRoaXMucGhhc2UgPT09ICdvcmJpdF9sb2NrZWQnID8gMC44NSA6IDAuMzQ7XG4gICAgdGhpcy5kcmF3RGFzaGVkQ2lyY2xlKFxuICAgICAgdGhpcy53b3JsZEdmeCxcbiAgICAgIHRoaXMucGxhbmV0Q2VudGVyWCxcbiAgICAgIHRoaXMucGxhbmV0Q2VudGVyWSxcbiAgICAgIHRoaXMub3JiaXREcmF3UmFkaXVzLFxuICAgICAgb3JiaXRDb2xvcixcbiAgICAgIG9yYml0QWxwaGEsXG4gICAgICB0aGlzLnBoYXNlID09PSAnb3JiaXRfbG9ja2VkJyA/IDIuNSA6IDEuNSxcbiAgICApO1xuXG4gICAgLy8gMi4gUGxhbmV0IEF0bW9zcGhlcmljIEhhbG8gJiBTdXJmYWNlIEJsdWVwcmludCBTcGhlcmVcbiAgICBjb25zdCBhdG1vUiA9IHRoaXMucGxhbmV0RHJhd1JhZGl1cyAqICgxLjEzICsgTWF0aC5taW4oMC4wOCwgdGhpcy5jYWxjLnN1cmZhY2VHcmF2aXR5RyAqIDAuMDIpKTtcbiAgICB0aGlzLndvcmxkR2Z4LmZpbGxTdHlsZSgweDFiNmNhOCwgMC4xNik7XG4gICAgdGhpcy53b3JsZEdmeC5maWxsQ2lyY2xlKHRoaXMucGxhbmV0Q2VudGVyWCwgdGhpcy5wbGFuZXRDZW50ZXJZLCBhdG1vUik7XG4gICAgdGhpcy53b3JsZEdmeC5saW5lU3R5bGUoMSwgMHgzOGU4ZmYsIDAuMjgpO1xuICAgIHRoaXMud29ybGRHZnguc3Ryb2tlQ2lyY2xlKHRoaXMucGxhbmV0Q2VudGVyWCwgdGhpcy5wbGFuZXRDZW50ZXJZLCBhdG1vUik7XG5cbiAgICAvLyBQbGFuZXQgYm9keSBmaWxsIChkZWVwIGJsdWVwcmludCBzbGF0ZS1pbmRpZ28pXG4gICAgdGhpcy53b3JsZEdmeC5maWxsU3R5bGUoMHgwZDI3NDcsIDEpO1xuICAgIHRoaXMud29ybGRHZnguZmlsbENpcmNsZSh0aGlzLnBsYW5ldENlbnRlclgsIHRoaXMucGxhbmV0Q2VudGVyWSwgdGhpcy5wbGFuZXREcmF3UmFkaXVzKTtcblxuICAgIC8vIEJsdWVwcmludCBsYXRpdHVkZSAvIGxvbmdpdHVkZSBzY2hlbWF0aWMgYXJjcyBpbnNpZGUgcGxhbmV0XG4gICAgdGhpcy53b3JsZEdmeC5saW5lU3R5bGUoMSwgMHgzOGU4ZmYsIDAuMTgpO1xuICAgIHRoaXMud29ybGRHZnguc3Ryb2tlQ2lyY2xlKHRoaXMucGxhbmV0Q2VudGVyWCwgdGhpcy5wbGFuZXRDZW50ZXJZLCB0aGlzLnBsYW5ldERyYXdSYWRpdXMgKiAwLjY2KTtcbiAgICB0aGlzLndvcmxkR2Z4LnN0cm9rZUNpcmNsZSh0aGlzLnBsYW5ldENlbnRlclgsIHRoaXMucGxhbmV0Q2VudGVyWSwgdGhpcy5wbGFuZXREcmF3UmFkaXVzICogMC4zMyk7XG4gICAgdGhpcy53b3JsZEdmeC5saW5lQmV0d2VlbihcbiAgICAgIHRoaXMucGxhbmV0Q2VudGVyWCAtIHRoaXMucGxhbmV0RHJhd1JhZGl1cyxcbiAgICAgIHRoaXMucGxhbmV0Q2VudGVyWSxcbiAgICAgIHRoaXMucGxhbmV0Q2VudGVyWCArIHRoaXMucGxhbmV0RHJhd1JhZGl1cyxcbiAgICAgIHRoaXMucGxhbmV0Q2VudGVyWSxcbiAgICApO1xuICAgIHRoaXMud29ybGRHZngubGluZUJldHdlZW4oXG4gICAgICB0aGlzLnBsYW5ldENlbnRlclgsXG4gICAgICB0aGlzLnBsYW5ldENlbnRlclkgLSB0aGlzLnBsYW5ldERyYXdSYWRpdXMsXG4gICAgICB0aGlzLnBsYW5ldENlbnRlclgsXG4gICAgICB0aGlzLnBsYW5ldENlbnRlclkgKyB0aGlzLnBsYW5ldERyYXdSYWRpdXMsXG4gICAgKTtcblxuICAgIC8vIENyaXNwIHBsYW5ldCByaW1cbiAgICBjb25zdCByaW1Db2xvciA9XG4gICAgICB0aGlzLnBsYW5ldC5tYXNzRWFydGhzID49IDEzID8gMHhmZjZiOGIgOiB0aGlzLnBsYW5ldC5tYXNzRWFydGhzID49IDYgPyAweGZmYWUzOCA6IDB4MzhlOGZmO1xuICAgIHRoaXMud29ybGRHZngubGluZVN0eWxlKDIuNSwgcmltQ29sb3IsIDAuOSk7XG4gICAgdGhpcy53b3JsZEdmeC5zdHJva2VDaXJjbGUodGhpcy5wbGFuZXRDZW50ZXJYLCB0aGlzLnBsYW5ldENlbnRlclksIHRoaXMucGxhbmV0RHJhd1JhZGl1cyk7XG5cbiAgICAvLyBMYXVuY2hwYWQgZ2FudHJ5IHBsYXRmb3JtIGF0IHRvcCBvZiBwbGFuZXRcbiAgICBjb25zdCBwYWRYID0gdGhpcy5wbGFuZXRDZW50ZXJYO1xuICAgIGNvbnN0IHBhZFkgPSB0aGlzLnBsYW5ldENlbnRlclkgLSB0aGlzLnBsYW5ldERyYXdSYWRpdXM7XG4gICAgdGhpcy53b3JsZEdmeC5saW5lU3R5bGUoMiwgMHg5Y2VjZmYsIDAuOSk7XG4gICAgdGhpcy53b3JsZEdmeC5saW5lQmV0d2VlbihwYWRYIC0gMjQsIHBhZFksIHBhZFggKyAyNCwgcGFkWSk7XG4gICAgdGhpcy53b3JsZEdmeC5saW5lU3R5bGUoMS41LCAweDM4ZThmZiwgMC42NSk7XG4gICAgdGhpcy53b3JsZEdmeC5saW5lQmV0d2VlbihwYWRYIC0gMTgsIHBhZFksIHBhZFggLSAxOCwgcGFkWSAtIDE4KTtcbiAgICB0aGlzLndvcmxkR2Z4LmxpbmVCZXR3ZWVuKHBhZFggLSAxOCwgcGFkWSAtIDE4LCBwYWRYIC0gOCwgcGFkWSAtIDE4KTtcblxuICAgIC8vIDMuIFByZWRpY3RlZCBUcmFqZWN0b3J5IEFyYyAoZGFzaGVkKVxuICAgIGNvbnN0IHByZWRDb2xvciA9IHRoaXMuY2FsYy5jYW5SZWFjaE9yYml0ID8gMHgzNmY1OWUgOiAweGZmNGQ2ZDtcbiAgICB0aGlzLndvcmxkR2Z4LmxpbmVTdHlsZSgyLCBwcmVkQ29sb3IsIHRoaXMucGhhc2UgPT09ICdyZWFkeScgPyAwLjYyIDogMC4yNSk7XG4gICAgbGV0IHByZXYgPSB0aGlzLmdldFRyYWplY3RvcnlQb2ludCgwLCB0aGlzLmNhbGMuY2FuUmVhY2hPcmJpdCk7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPD0gMzY7IGkrKykge1xuICAgICAgY29uc3QgdCA9IGkgLyAzNjtcbiAgICAgIGNvbnN0IGN1ciA9IHRoaXMuZ2V0VHJhamVjdG9yeVBvaW50KHQsIHRoaXMuY2FsYy5jYW5SZWFjaE9yYml0KTtcbiAgICAgIGlmIChpICUgMiA9PT0gMSkge1xuICAgICAgICB0aGlzLndvcmxkR2Z4LmxpbmVCZXR3ZWVuKHByZXYueCwgcHJldi55LCBjdXIueCwgY3VyLnkpO1xuICAgICAgfVxuICAgICAgcHJldiA9IGN1cjtcbiAgICB9XG5cbiAgICAvLyA0LiBMaXZlIEZsaWdodCBUcmFpbFxuICAgIGlmICh0aGlzLnRyYWlsUG9pbnRzLmxlbmd0aCA+IDEpIHtcbiAgICAgIGNvbnN0IHNwZWMgPSBQUk9QVUxTSU9OX1NQRUNTW3RoaXMucHJvcHVsc2lvbl07XG4gICAgICBjb25zdCB0cmFpbENvbG9yID0gdGhpcy5waGFzZSA9PT0gJ3N1Ym9yYml0YWxfY3Jhc2gnID8gMHhmZjRkNmQgOiBzcGVjLmFjY2VudENvbG9yO1xuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMi41LCB0cmFpbENvbG9yLCAwLjkyKTtcbiAgICAgIHRoaXMuZnhHZnguYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLmZ4R2Z4Lm1vdmVUbyh0aGlzLnRyYWlsUG9pbnRzWzBdLngsIHRoaXMudHJhaWxQb2ludHNbMF0ueSk7XG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8IHRoaXMudHJhaWxQb2ludHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgdGhpcy5meEdmeC5saW5lVG8odGhpcy50cmFpbFBvaW50c1tpXS54LCB0aGlzLnRyYWlsUG9pbnRzW2ldLnkpO1xuICAgICAgfVxuICAgICAgdGhpcy5meEdmeC5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gNS4gTGFzZXIgVG93ZXIgJiBBY3RpdmUgQmVhbWVkLUVuZXJneSBMYXNlclxuICAgIGNvbnN0IGlzTGFzZXIgPSB0aGlzLnByb3B1bHNpb24gPT09ICdsYXNlcic7XG4gICAgdGhpcy5sYXNlclRvd2VyU3ByaXRlLnNldFZpc2libGUoaXNMYXNlcik7XG4gICAgaWYgKGlzTGFzZXIgJiYgdGhpcy5waGFzZSA9PT0gJ2FzY2VuZGluZycgJiYgdGhpcy5mbGlnaHRQcm9ncmVzcyA8IDAuOTUpIHtcbiAgICAgIGNvbnN0IGRpc2hYID0gdGhpcy5sYXNlclRvd2VyU3ByaXRlLng7XG4gICAgICBjb25zdCBkaXNoWSA9IHRoaXMubGFzZXJUb3dlclNwcml0ZS55IC0gMTY7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNjUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMjgpO1xuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoNiwgMHgzNmY1OWUsIDAuMjQgKiBwdWxzZSk7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVCZXR3ZWVuKGRpc2hYLCBkaXNoWSwgdGhpcy5jcmFmdFgsIHRoaXMuY3JhZnRZKTtcbiAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDIuNSwgMHg5Y2VjZmYsIDAuOTUpO1xuICAgICAgdGhpcy5meEdmeC5saW5lQmV0d2VlbihkaXNoWCwgZGlzaFksIHRoaXMuY3JhZnRYLCB0aGlzLmNyYWZ0WSk7XG4gICAgfVxuXG4gICAgLy8gNi4gT3JiaXRhbCBUZXRoZXIgLyBTa3lob29rIFN0YXRpb24gJiBDYWJsZVxuICAgIGNvbnN0IGlzVGV0aGVyID0gdGhpcy5wcm9wdWxzaW9uID09PSAndGV0aGVyJztcbiAgICB0aGlzLnNreWhvb2tTcHJpdGUuc2V0VmlzaWJsZShpc1RldGhlcik7XG4gICAgaWYgKGlzVGV0aGVyKSB7XG4gICAgICBjb25zdCBodWJSID0gdGhpcy5vcmJpdERyYXdSYWRpdXMgKyAxNjtcbiAgICAgIGNvbnN0IGh4ID0gdGhpcy5wbGFuZXRDZW50ZXJYICsgTWF0aC5jb3ModGhpcy5za3lob29rQW5nbGUpICogaHViUjtcbiAgICAgIGNvbnN0IGh5ID0gdGhpcy5wbGFuZXRDZW50ZXJZICsgTWF0aC5zaW4odGhpcy5za3lob29rQW5nbGUpICogaHViUjtcbiAgICAgIGNvbnN0IGh1YlNjYWxlID0gTWF0aC5tYXgoMC4xMSwgTWF0aC5taW4oMC4xNywgdGhpcy5vcmJpdERyYXdSYWRpdXMgLyAxOTAwKSk7XG4gICAgICB0aGlzLnNreWhvb2tTcHJpdGVcbiAgICAgICAgLnNldFBvc2l0aW9uKGh4LCBoeSlcbiAgICAgICAgLnNldFJvdGF0aW9uKHRoaXMuc2t5aG9va0FuZ2xlICsgTWF0aC5QSSAvIDIpXG4gICAgICAgIC5zZXRTY2FsZShodWJTY2FsZSk7XG5cbiAgICAgIC8vIFRldGhlciBjYWJsZSBleHRlbmRpbmcgaW53YXJkIHRvd2FyZCB0aGUgdXBwZXIgYXRtb3NwaGVyZSAob3IgdG8gbGF0Y2hlZCBzaHV0dGxlISlcbiAgICAgIGNvbnN0IHRpcFggPVxuICAgICAgICB0aGlzLnRldGhlckNhdWdodCAmJiB0aGlzLnBoYXNlID09PSAndGV0aGVyX2NhdGNoJ1xuICAgICAgICAgID8gdGhpcy5jcmFmdFhcbiAgICAgICAgICA6IHRoaXMucGxhbmV0Q2VudGVyWCArIE1hdGguY29zKHRoaXMuc2t5aG9va0FuZ2xlKSAqICh0aGlzLm9yYml0RHJhd1JhZGl1cyAtIDM2KTtcbiAgICAgIGNvbnN0IHRpcFkgPVxuICAgICAgICB0aGlzLnRldGhlckNhdWdodCAmJiB0aGlzLnBoYXNlID09PSAndGV0aGVyX2NhdGNoJ1xuICAgICAgICAgID8gdGhpcy5jcmFmdFlcbiAgICAgICAgICA6IHRoaXMucGxhbmV0Q2VudGVyWSArIE1hdGguc2luKHRoaXMuc2t5aG9va0FuZ2xlKSAqICh0aGlzLm9yYml0RHJhd1JhZGl1cyAtIDM2KTtcblxuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMiwgMHhjMDg0ZmMsIDAuODgpO1xuICAgICAgdGhpcy5meEdmeC5saW5lQmV0d2VlbihoeCwgaHksIHRpcFgsIHRpcFkpO1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUoMHhmZmFlMzgsIDEpO1xuICAgICAgdGhpcy5meEdmeC5maWxsQ2lyY2xlKHRpcFgsIHRpcFksIDQpO1xuICAgIH1cblxuICAgIC8vIDcuIFJvY2tldCBTcHJpdGUgKHNjYWxlcyBkcmFtYXRpY2FsbHkgb24gbGF1bmNocGFkIGJhc2VkIG9uIFRzaW9sa292c2t5IE1hc3MgUmF0aW8hKVxuICAgIGNvbnN0IGJhc2VSb2NrZXRIID0gTWF0aC5tYXgoNTAsIE1hdGgubWluKDgyLCB0aGlzLm9yYml0RHJhd1JhZGl1cyAqIDAuMjYpKTtcbiAgICBjb25zdCByZWFkeVNjYWxlID0gKGJhc2VSb2NrZXRIIC8gNTEyKSAqIHRoaXMuZGlzcGxheWVkUm9ja2V0U2NhbGU7XG4gICAgY29uc3QgZmxpZ2h0U2NhbGUgPSBNYXRoLm1heCgwLjA4NSwgKGJhc2VSb2NrZXRIIC8gNTEyKSAqICgwLjcyICsgdGhpcy5kaXNwbGF5ZWRSb2NrZXRTY2FsZSAqIDAuMTYpKTtcblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAncmVhZHknKSB7XG4gICAgICB0aGlzLnJvY2tldFNwcml0ZVxuICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKVxuICAgICAgICAuc2V0UG9zaXRpb24ocGFkWCwgcGFkWSArIDIpXG4gICAgICAgIC5zZXRSb3RhdGlvbigwKVxuICAgICAgICAuc2V0U2NhbGUocmVhZHlTY2FsZSk7XG5cbiAgICAgIC8vIEJsdWVwcmludCB2ZXJ0aWNhbCBkaW1lbnNpb24gY2FsbG91dCBicmFja2V0IGJlc2lkZSB0aGUgcm9ja2V0XG4gICAgICBjb25zdCB2aXNIID0gMzYwICogcmVhZHlTY2FsZTtcbiAgICAgIGNvbnN0IGJ4ID0gcGFkWCArIE1hdGgubWF4KDI2LCAzNiAqIHRoaXMuZGlzcGxheWVkUm9ja2V0U2NhbGUpO1xuICAgICAgY29uc3QgdG9wWSA9IHBhZFkgLSB2aXNIO1xuICAgICAgY29uc3QgYnJhY2tldENvbG9yID1cbiAgICAgICAgdGhpcy5jYWxjLnNldmVyaXR5ID09PSAnZGFuZ2VyJ1xuICAgICAgICAgID8gMHhmZjRkNmRcbiAgICAgICAgICA6IHRoaXMuY2FsYy5zZXZlcml0eSA9PT0gJ3dhcm4nXG4gICAgICAgICAgICA/IDB4ZmZhZTM4XG4gICAgICAgICAgICA6IDB4MzZmNTllO1xuXG4gICAgICB0aGlzLm92ZXJsYXlHZngubGluZVN0eWxlKDEuNSwgYnJhY2tldENvbG9yLCAwLjg1KTtcbiAgICAgIHRoaXMub3ZlcmxheUdmeC5saW5lQmV0d2VlbihieCwgcGFkWSwgYngsIHRvcFkpO1xuICAgICAgdGhpcy5vdmVybGF5R2Z4LmxpbmVCZXR3ZWVuKGJ4IC0gNSwgcGFkWSwgYnggKyA1LCBwYWRZKTtcbiAgICAgIHRoaXMub3ZlcmxheUdmeC5saW5lQmV0d2VlbihieCAtIDUsIHRvcFksIGJ4ICsgNSwgdG9wWSk7XG5cbiAgICAgIGNvbnN0IHdlaWdodFN0ciA9XG4gICAgICAgIHRoaXMuY2FsYy50b3RhbExpZnRvZmZUb25zID49IDEwMDBcbiAgICAgICAgICA/IGAke01hdGgucm91bmQodGhpcy5jYWxjLnRvdGFsTGlmdG9mZlRvbnMpLnRvTG9jYWxlU3RyaW5nKCl9IHRgXG4gICAgICAgICAgOiBgJHt0aGlzLmNhbGMudG90YWxMaWZ0b2ZmVG9ucy50b0ZpeGVkKDEpfSB0YDtcbiAgICAgIGNvbnN0IHRyYXBUYWcgPSAhdGhpcy5jYWxjLmNhblJlYWNoT3JiaXQgPyAnXFxuTU9VTlRBSU4gVFJBUCEnIDogJyc7XG4gICAgICB0aGlzLmRpbUxhYmVsXG4gICAgICAgIC5zZXRWaXNpYmxlKHRydWUpXG4gICAgICAgIC5zZXRQb3NpdGlvbihieCArIDgsIChwYWRZICsgdG9wWSkgKiAwLjUpXG4gICAgICAgIC5zZXRDb2xvcihcbiAgICAgICAgICB0aGlzLmNhbGMuc2V2ZXJpdHkgPT09ICdkYW5nZXInXG4gICAgICAgICAgICA/ICcjZmY0ZDZkJ1xuICAgICAgICAgICAgOiB0aGlzLmNhbGMuc2V2ZXJpdHkgPT09ICd3YXJuJ1xuICAgICAgICAgICAgICA/ICcjZmZhZTM4J1xuICAgICAgICAgICAgICA6ICcjMzZmNTllJyxcbiAgICAgICAgKVxuICAgICAgICAuc2V0VGV4dChgJHt3ZWlnaHRTdHJ9XFxuJHtmb3JtYXRNYXNzUmF0aW8odGhpcy5jYWxjLnJlYWxpc3RpY01hc3NSYXRpbyl9IGZ1ZWwke3RyYXBUYWd9YCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnYXNjZW5kaW5nJyB8fCB0aGlzLnBoYXNlID09PSAndGV0aGVyX2NhdGNoJykge1xuICAgICAgdGhpcy5yb2NrZXRTcHJpdGVcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgICAgLnNldFBvc2l0aW9uKHRoaXMuY3JhZnRYLCB0aGlzLmNyYWZ0WSlcbiAgICAgICAgLnNldFJvdGF0aW9uKHRoaXMuY3JhZnRBbmdsZSlcbiAgICAgICAgLnNldFNjYWxlKGZsaWdodFNjYWxlKTtcbiAgICAgIHRoaXMuZGltTGFiZWwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucm9ja2V0U3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5kaW1MYWJlbC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG5cbiAgICAvLyA4LiBTYXRlbGxpdGUgJiBUcml1bXBoYW50IE9yYml0YWwgTG9jayBBbmltYXRpb25cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ29yYml0X2xvY2tlZCcpIHtcbiAgICAgIGNvbnN0IHNhdFNjYWxlID0gTWF0aC5tYXgoMC4wOSwgTWF0aC5taW4oMC4xNCwgdGhpcy5vcmJpdERyYXdSYWRpdXMgLyAyMjAwKSk7XG4gICAgICB0aGlzLnNhdGVsbGl0ZVNwcml0ZVxuICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKVxuICAgICAgICAuc2V0UG9zaXRpb24odGhpcy5jcmFmdFgsIHRoaXMuY3JhZnRZKVxuICAgICAgICAuc2V0Um90YXRpb24odGhpcy5vcmJpdEFuZ2xlICsgTWF0aC5QSSAvIDIpXG4gICAgICAgIC5zZXRTY2FsZShzYXRTY2FsZSk7XG5cbiAgICAgIC8vIFJvdGF0aW5nIGJsdWVwcmludCBsb2NrLW9uIGJyYWNrZXRzIGFyb3VuZCBzYXRlbGxpdGVcbiAgICAgIGNvbnN0IGxvY2tQdWxzZSA9IDIyICsgTWF0aC5zaW4odGhpcy5vcmJpdExvY2tUaW1lciAqIDUpICogNDtcbiAgICAgIHRoaXMub3ZlcmxheUdmeC5saW5lU3R5bGUoMiwgMHgzNmY1OWUsIDAuOSk7XG4gICAgICB0aGlzLm92ZXJsYXlHZnguc3Ryb2tlQ2lyY2xlKHRoaXMuY3JhZnRYLCB0aGlzLmNyYWZ0WSwgbG9ja1B1bHNlKTtcbiAgICAgIHRoaXMub3ZlcmxheUdmeC5saW5lU3R5bGUoMS41LCAweDM4ZThmZiwgMC43NSk7XG4gICAgICB0aGlzLm92ZXJsYXlHZngubGluZUJldHdlZW4oXG4gICAgICAgIHRoaXMuY3JhZnRYIC0gbG9ja1B1bHNlIC0gNixcbiAgICAgICAgdGhpcy5jcmFmdFksXG4gICAgICAgIHRoaXMuY3JhZnRYIC0gbG9ja1B1bHNlICsgNCxcbiAgICAgICAgdGhpcy5jcmFmdFksXG4gICAgICApO1xuICAgICAgdGhpcy5vdmVybGF5R2Z4LmxpbmVCZXR3ZWVuKFxuICAgICAgICB0aGlzLmNyYWZ0WCArIGxvY2tQdWxzZSAtIDQsXG4gICAgICAgIHRoaXMuY3JhZnRZLFxuICAgICAgICB0aGlzLmNyYWZ0WCArIGxvY2tQdWxzZSArIDYsXG4gICAgICAgIHRoaXMuY3JhZnRZLFxuICAgICAgKTtcblxuICAgICAgLy8gQ2VsZWJyYXRvcnkgQmx1ZXByaW50IFN0YW1wXG4gICAgICB0aGlzLm9yYml0U3RhbXBUZXh0XG4gICAgICAgIC5zZXRWaXNpYmxlKHRydWUpXG4gICAgICAgIC5zZXRQb3NpdGlvbih0aGlzLnBsYW5ldENlbnRlclgsIHRoaXMucGxhbmV0Q2VudGVyWSlcbiAgICAgICAgLnNldENvbG9yKCcjMzZmNTllJylcbiAgICAgICAgLnNldFRleHQoYFx1MjYwNSBPUkJJVEFMIExPQ0sgQ09ORklSTUVEXFxuMTAwIGtnIFNBVCBcdTAwQjcgJHt0aGlzLmNhbGMub3JiaXRhbFZlbG9jaXR5S21TLnRvRml4ZWQoMSl9IGttL3NgKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdzdWJvcmJpdGFsX2NyYXNoJykge1xuICAgICAgdGhpcy5zYXRlbGxpdGVTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLm9yYml0U3RhbXBUZXh0XG4gICAgICAgIC5zZXRWaXNpYmxlKHRydWUpXG4gICAgICAgIC5zZXRQb3NpdGlvbih0aGlzLnBsYW5ldENlbnRlclgsIHRoaXMucGxhbmV0Q2VudGVyWSlcbiAgICAgICAgLnNldENvbG9yKCcjZmY0ZDZkJylcbiAgICAgICAgLnNldFRleHQoJ1x1MjcxNSBTVUJPUkJJVEFMIElNUEFDVFxcblJPQ0tFVCBFUVVBVElPTiBUUkFQJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2F0ZWxsaXRlU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5vcmJpdFN0YW1wVGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG5cbiAgICAvLyA5LiBMaXZlIEluLUZsaWdodCBUZWxlbWV0cnkgVGFnXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdhc2NlbmRpbmcnIHx8IHRoaXMucGhhc2UgPT09ICd0ZXRoZXJfY2F0Y2gnKSB7XG4gICAgICB0aGlzLnRlbGVtZXRyeVRleHRcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgICAgLnNldFBvc2l0aW9uKHRoaXMucGxhbmV0Q2VudGVyWCwgdGhpcy5wbGFuZXRDZW50ZXJZICsgMTIpXG4gICAgICAgIC5zZXRUZXh0KFxuICAgICAgICAgIGBBTFQ6ICR7dGhpcy5hbHRpdHVkZUttfSBrbSAgfCAgVkVMOiAke3RoaXMudmVsb2NpdHlLbVMudG9GaXhlZCgxKX0gLyAke3RoaXMuY2FsYy5vcmJpdGFsVmVsb2NpdHlLbVMudG9GaXhlZCgxKX0ga20vc2AsXG4gICAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGVsZW1ldHJ5VGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG5cbiAgICAvLyAxMC4gUGFydGljbGVzLCBTcGVudCBTdGFnZXMgJiBQdWxzZSBSaW5nc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgY29uc3QgYSA9IDEgLSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZShwLmNvbG9yLCBhKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbENpcmNsZShwLngsIHAueSwgcC5zaXplICogYSk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3BlbnRTdGFnZXMpIHtcbiAgICAgIGNvbnN0IGEgPSBNYXRoLm1heCgwLCAxIC0gcy5saWZlIC8gMi4yKTtcbiAgICAgIGNvbnN0IGR4ID0gTWF0aC5jb3Mocy5hbmdsZSkgKiBzLmxlbmd0aCAqIDAuNTtcbiAgICAgIGNvbnN0IGR5ID0gTWF0aC5zaW4ocy5hbmdsZSkgKiBzLmxlbmd0aCAqIDAuNTtcbiAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKHMud2lkdGgsIDB4OWNlY2ZmLCBhICogMC44NSk7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVCZXR3ZWVuKHMueCAtIGR4LCBzLnkgLSBkeSwgcy54ICsgZHgsIHMueSArIGR5KTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IHIgb2YgdGhpcy5wdWxzZVJpbmdzKSB7XG4gICAgICBpZiAoci5saWZlIDwgMCkgY29udGludWU7XG4gICAgICBjb25zdCBmcmFjID0gci5saWZlIC8gci5tYXhMaWZlO1xuICAgICAgY29uc3QgY3VyUiA9IHIucmFkaXVzICsgKHIubWF4UmFkaXVzIC0gci5yYWRpdXMpICogZnJhYztcbiAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDIuNSAqICgxIC0gZnJhYyksIHIuY29sb3IsIDEgLSBmcmFjKTtcbiAgICAgIHRoaXMuZnhHZnguc3Ryb2tlQ2lyY2xlKHIueCwgci55LCBjdXJSKTtcbiAgICB9XG5cbiAgICAvLyAxMS4gR3Jhdml0eS1XZWxsIERlcHRoIENvbXBhcmlzb24gRGlhZ3JhbSAoYm90dG9tLWxlZnQgaW5zZXQgb24gZGVza3RvcC9sYW5kc2NhcGUpXG4gICAgdGhpcy5kcmF3R3Jhdml0eVdlbGxJbnNldCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3R3Jhdml0eVdlbGxJbnNldCgpOiB2b2lkIHtcbiAgICBjb25zdCBzaG93V2VsbCA9ICF0aGlzLmlzUG9ydHJhaXQgJiYgdGhpcy52aWV3SCA+PSA0NjAgJiYgdGhpcy52aWV3VyA+PSA3ODA7XG4gICAgdGhpcy53ZWxsTGFiZWwuc2V0VmlzaWJsZShzaG93V2VsbCk7XG4gICAgaWYgKCFzaG93V2VsbCkgcmV0dXJuO1xuXG4gICAgY29uc3QgdyA9IDE4NjtcbiAgICBjb25zdCBoID0gMTA0O1xuICAgIGNvbnN0IHgwID0gMTY7XG4gICAgY29uc3QgeTAgPSB0aGlzLnZpZXdIIC0gaCAtIDE2O1xuXG4gICAgdGhpcy53ZWxsR2Z4LmZpbGxTdHlsZSgweDA3MTMyNCwgMC44NCk7XG4gICAgdGhpcy53ZWxsR2Z4LmZpbGxSb3VuZGVkUmVjdCh4MCwgeTAsIHcsIGgsIDYpO1xuICAgIHRoaXMud2VsbEdmeC5saW5lU3R5bGUoMSwgMHgzOGU4ZmYsIDAuMzYpO1xuICAgIHRoaXMud2VsbEdmeC5zdHJva2VSb3VuZGVkUmVjdCh4MCwgeTAsIHcsIGgsIDYpO1xuXG4gICAgdGhpcy53ZWxsTGFiZWwuc2V0UG9zaXRpb24oeDAgKyA4LCB5MCArIDYpO1xuXG4gICAgY29uc3QgdG9wWSA9IHkwICsgMjg7XG4gICAgY29uc3QgY3ggPSB4MCArIHcgKiAwLjU7XG4gICAgY29uc3QgaGFsZlcgPSB3ICogMC40NDtcblxuICAgIC8vIFJlZmVyZW5jZSBFYXJ0aCBzaGFsbG93IGZ1bm5lbCAoZGFzaGVkIGN5YW4pXG4gICAgY29uc3QgZWFydGhEZXB0aCA9IDE2O1xuICAgIHRoaXMud2VsbEdmeC5saW5lU3R5bGUoMS41LCAweDM4ZThmZiwgMC40NSk7XG4gICAgdGhpcy5kcmF3V2VsbEN1cnZlKGN4LCB0b3BZLCBoYWxmVywgZWFydGhEZXB0aCwgdHJ1ZSk7XG5cbiAgICAvLyBDdXJyZW50IFBsYW5ldCBncmF2aXR5IHdlbGwgZGVwdGggc2NhbGVzIHdpdGggTSAvIFIgKHBvdGVudGlhbCBlbmVyZ3kgd2VsbCEpXG4gICAgY29uc3Qgd2VsbFJhdGlvID0gdGhpcy5wbGFuZXQubWFzc0VhcnRocyAvIHRoaXMucGxhbmV0LnJhZGl1c0VhcnRocztcbiAgICBjb25zdCBjdXJEZXB0aCA9IE1hdGgubWluKDY4LCBNYXRoLm1heCgxMCwgZWFydGhEZXB0aCAqIE1hdGgucG93KHdlbGxSYXRpbywgMC43MikpKTtcbiAgICBjb25zdCB3ZWxsQ29sb3IgPSB3ZWxsUmF0aW8gPj0gNC41ID8gMHhmZjRkNmQgOiB3ZWxsUmF0aW8gPj0gMi4yID8gMHhmZmFlMzggOiAweDM2ZjU5ZTtcbiAgICB0aGlzLndlbGxHZngubGluZVN0eWxlKDIuMiwgd2VsbENvbG9yLCAwLjk1KTtcbiAgICB0aGlzLmRyYXdXZWxsQ3VydmUoY3gsIHRvcFksIGhhbGZXLCBjdXJEZXB0aCwgZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3V2VsbEN1cnZlKFxuICAgIGN4OiBudW1iZXIsXG4gICAgdG9wWTogbnVtYmVyLFxuICAgIGhhbGZXOiBudW1iZXIsXG4gICAgZGVwdGg6IG51bWJlcixcbiAgICBkYXNoZWQ6IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXBzID0gMjg7XG4gICAgbGV0IHByZXZYID0gY3ggLSBoYWxmVztcbiAgICBsZXQgcHJldlkgPSB0b3BZO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICAgIGNvbnN0IHUgPSAoaSAvIHN0ZXBzKSAqIDIgLSAxOyAvLyAtMS4uMVxuICAgICAgY29uc3QgeCA9IGN4ICsgdSAqIGhhbGZXO1xuICAgICAgY29uc3QgZGlwID0gMSAvICgxICsgTWF0aC5wb3codSAqIDMuMSwgMikpO1xuICAgICAgY29uc3QgeSA9IHRvcFkgKyBkaXAgKiBkZXB0aDtcbiAgICAgIGlmICghZGFzaGVkIHx8IGkgJSAyID09PSAxKSB7XG4gICAgICAgIHRoaXMud2VsbEdmeC5saW5lQmV0d2VlbihwcmV2WCwgcHJldlksIHgsIHkpO1xuICAgICAgfVxuICAgICAgcHJldlggPSB4O1xuICAgICAgcHJldlkgPSB5O1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Rhc2hlZENpcmNsZShcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHJhZGl1czogbnVtYmVyLFxuICAgIGNvbG9yOiBudW1iZXIsXG4gICAgYWxwaGE6IG51bWJlcixcbiAgICBsaW5lV2lkdGg6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgZy5saW5lU3R5bGUobGluZVdpZHRoLCBjb2xvciwgYWxwaGEpO1xuICAgIGNvbnN0IHNlZ21lbnRzID0gNjQ7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzZWdtZW50czsgaSArPSAyKSB7XG4gICAgICBjb25zdCBhMSA9IChpIC8gc2VnbWVudHMpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBhMiA9ICgoaSArIDEpIC8gc2VnbWVudHMpICogTWF0aC5QSSAqIDI7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5hcmMoY3gsIGN5LCByYWRpdXMsIGExLCBhMiwgZmFsc2UpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IExhYlNuYXBzaG90IHtcbiAgICBjb25zdCBjb21wbGV0ZWRDb3VudCA9IE9iamVjdC52YWx1ZXModGhpcy5taWxlc3RvbmVzKS5maWx0ZXIoQm9vbGVhbikubGVuZ3RoO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuTW9kZSxcbiAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgcGxhbmV0OiB7IC4uLnRoaXMucGxhbmV0IH0sXG4gICAgICBwcm9wdWxzaW9uOiB0aGlzLnByb3B1bHNpb24sXG4gICAgICBjYWxjOiB7IC4uLnRoaXMuY2FsYyB9LFxuICAgICAgc2ltU3BlZWQ6IHRoaXMuc2ltU3BlZWQsXG4gICAgICBmbGlnaHRQcm9ncmVzczogdGhpcy5mbGlnaHRQcm9ncmVzcyxcbiAgICAgIGFsdGl0dWRlS206IHRoaXMuYWx0aXR1ZGVLbSxcbiAgICAgIHZlbG9jaXR5S21TOiB0aGlzLnZlbG9jaXR5S21TLFxuICAgICAgbWlsZXN0b25lczogeyAuLi50aGlzLm1pbGVzdG9uZXMgfSxcbiAgICAgIHNjb3JlOiBjb21wbGV0ZWRDb3VudCAqIDI1MCxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5jcmFmdFgpLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKHRoaXMuY3JhZnRZKSxcbiAgICAgICAgcHJvcHVsc2lvbjogdGhpcy5wcm9wdWxzaW9uLFxuICAgICAgICBwaGFzZTogdGhpcy5waGFzZSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdFNuYXBzaG90KCk6IHZvaWQge1xuICAgIGxhYkJ1cy5lbWl0KCdzdGF0ZUNoYW5nZWQnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB0eXBlIHsgTGFiU25hcHNob3QsIFBsYW5ldFBhcmFtcywgUHJvcHVsc2lvbklkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIExhYkV2ZW50cyB7XG4gIHN0YXRlQ2hhbmdlZDogKHNuYXBzaG90OiBMYWJTbmFwc2hvdCkgPT4gdm9pZDtcbiAgc2Z4OiAoa2V5OiBzdHJpbmcpID0+IHZvaWQ7XG4gIGZsaWdodEV2ZW50OiAocGF5bG9hZDoge1xuICAgIHR5cGU6ICdsYXVuY2gnIHwgJ3N0YWdlJyB8ICd0ZXRoZXJfY2F0Y2gnIHwgJ29yYml0X2xvY2tlZCcgfCAnc3Vib3JiaXRhbF9jcmFzaCcgfCAncmVzZXQnO1xuICAgIHRpdGxlOiBzdHJpbmc7XG4gICAgYm9keTogc3RyaW5nO1xuICAgIHRvbmU6ICdpbmZvJyB8ICdzdWNjZXNzJyB8ICd3YXJuJyB8ICdkYW5nZXInO1xuICB9KSA9PiB2b2lkO1xuICBtaWxlc3RvbmVVbmxvY2tlZDogKHRpdGxlOiBzdHJpbmcpID0+IHZvaWQ7XG4gIHJlcXVlc3RQbGFuZXQ6IChwbGFuZXQ6IFBsYW5ldFBhcmFtcykgPT4gdm9pZDtcbiAgcmVxdWVzdFByb3B1bHNpb246IChwcm9wOiBQcm9wdWxzaW9uSWQpID0+IHZvaWQ7XG4gIHJlcXVlc3RMYXVuY2g6ICgpID0+IHZvaWQ7XG4gIHJlcXVlc3RSZXNldDogKCkgPT4gdm9pZDtcbiAgcmVxdWVzdFNpbVNwZWVkOiAoc3BlZWQ6IG51bWJlcikgPT4gdm9pZDtcbiAgcmVxdWVzdFN0YXJ0TGFiOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY29uc3QgbGFiQnVzID0gbmV3IEV2ZW50RW1pdHRlcjxMYWJFdmVudHM+KCk7XG4iLCAiaW1wb3J0IHR5cGUge1xuICBMYXVuY2hDYWxjdWxhdGlvbixcbiAgUGxhbmV0UGFyYW1zLFxuICBQcmVzZXRJZCxcbiAgUHJvcHVsc2lvbklkLFxuICBQcm9wdWxzaW9uU3BlYyxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgUEFZTE9BRF9LRyA9IDEwMDsgLy8gSWNvbmljIDEwMCBrZyB0aW55IHNjaWVudGlmaWMgQ3ViZVNhdFxuY29uc3QgRUFSVEhfT1JCX1ZFTF9LTVMgPSA3LjkxO1xuY29uc3QgRUFSVEhfRVNDX1ZFTF9LTVMgPSAxMS4xOTtcbmNvbnN0IEcwX0tNUyA9IDAuMDA5ODA2NjU7IC8vIGttL3NeMlxuXG5leHBvcnQgY29uc3QgUExBTkVUX1BSRVNFVFM6IFJlY29yZDxFeGNsdWRlPFByZXNldElkLCAnY3VzdG9tJz4sIFBsYW5ldFBhcmFtcz4gPSB7XG4gIGVhcnRoOiB7IG1hc3NFYXJ0aHM6IDEuMCwgcmFkaXVzRWFydGhzOiAxLjAsIHByZXNldDogJ2VhcnRoJyB9LFxuICBzdXBlcjogeyBtYXNzRWFydGhzOiAxMC4wLCByYWRpdXNFYXJ0aHM6IDIuMCwgcHJlc2V0OiAnc3VwZXInIH0sXG4gIG1lZ2E6IHsgbWFzc0VhcnRoczogMTQuMCwgcmFkaXVzRWFydGhzOiAyLjIsIHByZXNldDogJ21lZ2EnIH0sXG59O1xuXG5leHBvcnQgY29uc3QgUFJPUFVMU0lPTl9TUEVDUzogUmVjb3JkPFByb3B1bHNpb25JZCwgUHJvcHVsc2lvblNwZWM+ID0ge1xuICBjaGVtaWNhbDoge1xuICAgIGlkOiAnY2hlbWljYWwnLFxuICAgIG5hbWU6ICdDaGVtaWNhbCBSb2NrZXQnLFxuICAgIHNob3J0TmFtZTogJ0NoZW1pY2FsJyxcbiAgICBpc3BTZWNvbmRzOiAzNjAsXG4gICAgZXhoYXVzdFZlbEttUzogMzYwICogRzBfS01TLCAvLyAzLjUzIGttL3MgYXZlcmFnZSBzZWEtbGV2ZWwtdG8tdmFjdXVtIGNoZW1pY2FsIGV4aGF1c3RcbiAgICBkZWx0YVZSZWR1Y3Rpb25GYWN0b3I6IDEuMCxcbiAgICBzdHJ1Y3R1cmFsRnJhY3Rpb246IDAuMTE1LFxuICAgIG1heEFjaGlldmFibGVNYXNzUmF0aW86IDEyMDAsIC8vIEJleW9uZCB+MSwyMDB4LCBtdWx0aS1zdGFnZSBjaGVtaWNhbCByb2NrZXRzIGhpdCB0aGUgc3RydWN0dXJhbCBTdXBlci1FYXJ0aCB0cmFwXG4gICAgYWNjZW50Q29sb3I6IDB4ZmZhZTM4LFxuICAgIGFjY2VudEhleDogJyNmZmFlMzgnLFxuICAgIHNwcml0ZUtleTogJ3JvY2tldF9jaGVtaWNhbCcsXG4gIH0sXG4gIG51Y2xlYXI6IHtcbiAgICBpZDogJ251Y2xlYXInLFxuICAgIG5hbWU6ICdOdWNsZWFyLVRoZXJtYWwgUm9ja2V0JyxcbiAgICBzaG9ydE5hbWU6ICdOdWNsZWFyLVRoZXJtYWwnLFxuICAgIGlzcFNlY29uZHM6IDg4MCxcbiAgICBleGhhdXN0VmVsS21TOiA4ODAgKiBHMF9LTVMsIC8vIDguNjMga20vc1xuICAgIGRlbHRhVlJlZHVjdGlvbkZhY3RvcjogMS4wLFxuICAgIHN0cnVjdHVyYWxGcmFjdGlvbjogMC4xMSxcbiAgICBtYXhBY2hpZXZhYmxlTWFzc1JhdGlvOiAyMjAsXG4gICAgYWNjZW50Q29sb3I6IDB4MzhlOGZmLFxuICAgIGFjY2VudEhleDogJyMzOGU4ZmYnLFxuICAgIHNwcml0ZUtleTogJ3JvY2tldF9udWNsZWFyJyxcbiAgfSxcbiAgbGFzZXI6IHtcbiAgICBpZDogJ2xhc2VyJyxcbiAgICBuYW1lOiAnTGFzZXItQmVhbSBMYXVuY2hlcicsXG4gICAgc2hvcnROYW1lOiAnTGFzZXItQmVhbScsXG4gICAgaXNwU2Vjb25kczogMTQ1MCxcbiAgICBleGhhdXN0VmVsS21TOiAxNDUwICogRzBfS01TLCAvLyAxNC4yMiBrbS9zIChleHRlcm5hbCBncm91bmQgcG93ZXIsIGxpZ2h0IHJlYWN0aW9uIG1hc3MpXG4gICAgZGVsdGFWUmVkdWN0aW9uRmFjdG9yOiAxLjAsXG4gICAgc3RydWN0dXJhbEZyYWN0aW9uOiAwLjA4LFxuICAgIG1heEFjaGlldmFibGVNYXNzUmF0aW86IDE0MCxcbiAgICBhY2NlbnRDb2xvcjogMHgzNmY1OWUsXG4gICAgYWNjZW50SGV4OiAnIzM2ZjU5ZScsXG4gICAgc3ByaXRlS2V5OiAncm9ja2V0X2xhc2VyJyxcbiAgfSxcbiAgdGV0aGVyOiB7XG4gICAgaWQ6ICd0ZXRoZXInLFxuICAgIG5hbWU6ICdPcmJpdGFsIFRldGhlciAvIFNreWhvb2snLFxuICAgIHNob3J0TmFtZTogJ09yYml0YWwgVGV0aGVyJyxcbiAgICBpc3BTZWNvbmRzOiAzNjAsXG4gICAgZXhoYXVzdFZlbEttUzogMzYwICogRzBfS01TLCAvLyBVc2VzIGNoZW1pY2FsIGJvb3N0ZXIsIGJ1dCBza3lob29rIGN1dHMgZGVsdGEtdiBieSA0OCUhXG4gICAgZGVsdGFWUmVkdWN0aW9uRmFjdG9yOiAwLjUyLFxuICAgIHN0cnVjdHVyYWxGcmFjdGlvbjogMC4xMCxcbiAgICBtYXhBY2hpZXZhYmxlTWFzc1JhdGlvOiA1MDAsXG4gICAgYWNjZW50Q29sb3I6IDB4YzA4NGZjLFxuICAgIGFjY2VudEhleDogJyNjMDg0ZmMnLFxuICAgIHNwcml0ZUtleTogJ3JvY2tldF90ZXRoZXInLFxuICB9LFxufTtcblxuLyoqXG4gKiBNdWx0aS1zdGFnZSBUc2lvbGtvdnNreSBSb2NrZXQgRXF1YXRpb24gc29sdmVyIHdpdGggcmVhbGlzdGljIHN0cnVjdHVyYWwgdGFuayBtYXNzLlxuICogRGVtb25zdHJhdGVzIHdoeSBkb3VibGluZyBvcmJpdGFsIHZlbG9jaXR5IGNhdXNlcyBhbiBFWFBPTkVOVElBTCBtYXNzIGV4cGxvc2lvbiFcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVMYXVuY2hQaHlzaWNzKFxuICBwbGFuZXQ6IFBsYW5ldFBhcmFtcyxcbiAgcHJvcElkOiBQcm9wdWxzaW9uSWQsXG4pOiBMYXVuY2hDYWxjdWxhdGlvbiB7XG4gIGNvbnN0IHNwZWMgPSBQUk9QVUxTSU9OX1NQRUNTW3Byb3BJZF07XG4gIGNvbnN0IG0gPSBNYXRoLm1heCgwLjUsIE1hdGgubWluKDE1LCBwbGFuZXQubWFzc0VhcnRocykpO1xuICBjb25zdCByID0gTWF0aC5tYXgoMC44LCBNYXRoLm1pbigzLjAsIHBsYW5ldC5yYWRpdXNFYXJ0aHMpKTtcblxuICBjb25zdCBzdXJmYWNlR3Jhdml0eUcgPSBtIC8gKHIgKiByKTtcbiAgY29uc3QgcG90ZW50aWFsRmFjdG9yID0gTWF0aC5zcXJ0KG0gLyByKTtcbiAgY29uc3Qgb3JiaXRhbFZlbG9jaXR5S21TID0gRUFSVEhfT1JCX1ZFTF9LTVMgKiBwb3RlbnRpYWxGYWN0b3I7XG4gIGNvbnN0IGVzY2FwZVZlbG9jaXR5S21TID0gRUFSVEhfRVNDX1ZFTF9LTVMgKiBwb3RlbnRpYWxGYWN0b3I7XG5cbiAgLy8gQXRtb3NwaGVyaWMgZHJhZyArIGdyYXZpdHkgbG9zc2VzIHNjYWxlIHNoYXJwbHkgd2l0aCBzdXJmYWNlIGdyYXZpdHkgJiB0aGlja2VyIFN1cGVyLUVhcnRoIGFpclxuICBjb25zdCBkcmFnR3Jhdml0eUxvc3NLbVMgPSAxLjU1ICogKDAuNDIgKyAwLjU4ICogc3VyZmFjZUdyYXZpdHlHKTtcbiAgY29uc3QgcmVxdWlyZWREZWx0YVZLbVMgPSBvcmJpdGFsVmVsb2NpdHlLbVMgKyBkcmFnR3Jhdml0eUxvc3NLbVM7XG4gIGNvbnN0IGVmZmVjdGl2ZURlbHRhVkttUyA9IHJlcXVpcmVkRGVsdGFWS21TICogc3BlYy5kZWx0YVZSZWR1Y3Rpb25GYWN0b3I7XG5cbiAgY29uc3QgdmUgPSBzcGVjLmV4aGF1c3RWZWxLbVM7XG4gIGNvbnN0IGlkZWFsTWFzc1JhdGlvID0gTWF0aC5leHAoZWZmZWN0aXZlRGVsdGFWS21TIC8gdmUpO1xuXG4gIC8vIENob29zZSBvcHRpbWFsIHN0YWdlIGNvdW50ICgyIHRvIDUgc3RhZ2VzIGRlcGVuZGluZyBvbiBkZWx0YS12IC8gdmUpXG4gIGNvbnN0IHJhdGlvVW5pdHMgPSBlZmZlY3RpdmVEZWx0YVZLbVMgLyB2ZTtcbiAgY29uc3Qgc3RhZ2VzTmVlZGVkID0gTWF0aC5tYXgoMiwgTWF0aC5taW4oNSwgTWF0aC5jZWlsKHJhdGlvVW5pdHMgKiAwLjg1KSkpO1xuICBjb25zdCBkdlBlclN0YWdlID0gZWZmZWN0aXZlRGVsdGFWS21TIC8gc3RhZ2VzTmVlZGVkO1xuXG4gIC8vIEhpZ2hlciBzdXJmYWNlIGdyYXZpdHkgYWxzbyBkZW1hbmRzIGhlYXZpZXIgcmVpbmZvcmNlZCBhaXJmcmFtZXMgJiBsYW5kaW5nIGxlZ3NcbiAgY29uc3QgZXBzID0gTWF0aC5taW4oMC4xOCwgc3BlYy5zdHJ1Y3R1cmFsRnJhY3Rpb24gKyBNYXRoLm1heCgwLCBzdXJmYWNlR3Jhdml0eUcgLSAxKSAqIDAuMDE0KTtcbiAgY29uc3QgZXhwTmVnID0gTWF0aC5leHAoLWR2UGVyU3RhZ2UgLyB2ZSk7XG5cbiAgbGV0IHN0YWdlUmF0aW86IG51bWJlcjtcbiAgaWYgKGV4cE5lZyA8PSBlcHMgKyAwLjAyNSkge1xuICAgIC8vIFN0cnVjdHVyYWwgd2FsbCBoaXQ6IGVhY2ggc3RhZ2UgYmFyZWx5IGNhcnJpZXMgaXRzIG93biB0YW5rcyFcbiAgICBzdGFnZVJhdGlvID0gMTY7XG4gIH0gZWxzZSB7XG4gICAgc3RhZ2VSYXRpbyA9ICgxIC0gZXBzKSAvIChleHBOZWcgLSBlcHMpO1xuICB9XG5cbiAgbGV0IHJlYWxpc3RpY01hc3NSYXRpbyA9IE1hdGgucG93KHN0YWdlUmF0aW8sIHN0YWdlc05lZWRlZCk7XG4gIC8vIENsYW1wIGRpc3BsYXkgY2VpbGluZyBmb3IgbnVtZXJpY2FsIHNhbml0eSB3aGlsZSBzdGlsbCBmZWVsaW5nIGFzdHJvbm9taWNhbFxuICByZWFsaXN0aWNNYXNzUmF0aW8gPSBNYXRoLm1pbihyZWFsaXN0aWNNYXNzUmF0aW8sIDlfOTk5Xzk5OSk7XG5cbiAgY29uc3QgdG90YWxMaWZ0b2ZmVG9ucyA9IChQQVlMT0FEX0tHICogcmVhbGlzdGljTWFzc1JhdGlvKSAvIDEwMDA7XG4gIGNvbnN0IGNhblJlYWNoT3JiaXQgPSByZWFsaXN0aWNNYXNzUmF0aW8gPD0gc3BlYy5tYXhBY2hpZXZhYmxlTWFzc1JhdGlvO1xuXG4gIC8vIE1hcmdpbiByYXRpbyAoPjEgbWVhbnMgY29tZm9ydGFibHkgcmVhY2hlcyBvcmJpdCwgPDEgbWVhbnMgZmFsbHMgc2hvcnQpXG4gIGNvbnN0IGxvZ0FjdHVhbCA9IE1hdGgubG9nMTAoTWF0aC5tYXgoMS4xLCByZWFsaXN0aWNNYXNzUmF0aW8pKTtcbiAgY29uc3QgbG9nTWF4ID0gTWF0aC5sb2cxMChzcGVjLm1heEFjaGlldmFibGVNYXNzUmF0aW8pO1xuICBjb25zdCBtYXJnaW5SYXRpbyA9IE1hdGgubWF4KDAuMjgsIE1hdGgubWluKDEuMzUsIGxvZ01heCAvIE1hdGgubWF4KDAuMSwgbG9nQWN0dWFsKSkpO1xuXG4gIC8vIExvZ2FyaXRobWljIHZpc3VhbCBnYXVnZSBmaWxsIChtYXBzIDN4IC4uIDgwLDAwMHggb250byA4JSAuLiAxMDAlKVxuICBjb25zdCBmdWVsR2F1Z2VQZXJjZW50ID0gTWF0aC5tYXgoXG4gICAgOCxcbiAgICBNYXRoLm1pbigxMDAsICgoTWF0aC5sb2cxMChNYXRoLm1heCgyLCByZWFsaXN0aWNNYXNzUmF0aW8pKSAtIDAuMykgLyA0LjQpICogMTAwKSxcbiAgKTtcblxuICBsZXQgc2V2ZXJpdHk6ICdvaycgfCAnd2FybicgfCAnZGFuZ2VyJyA9ICdvayc7XG4gIGlmICghY2FuUmVhY2hPcmJpdCkge1xuICAgIHNldmVyaXR5ID0gJ2Rhbmdlcic7XG4gIH0gZWxzZSBpZiAocmVhbGlzdGljTWFzc1JhdGlvID4gc3BlYy5tYXhBY2hpZXZhYmxlTWFzc1JhdGlvICogMC4zNSB8fCByZWFsaXN0aWNNYXNzUmF0aW8gPiAxMTApIHtcbiAgICBzZXZlcml0eSA9ICd3YXJuJztcbiAgfVxuXG4gIC8vIERyYW1hdGljIHZpc3VhbCBzY2FsZSBvZiByb2NrZXQgb24gbGF1bmNocGFkICgwLjc4IHNsZWVrIC0+IDIuNDUgbW91bnRhaW4tc2l6ZWQhKVxuICBjb25zdCByb2NrZXRWaXN1YWxTY2FsZSA9IE1hdGgubWF4KFxuICAgIDAuNzgsXG4gICAgTWF0aC5taW4oMi40NSwgMC43MiArIChmdWVsR2F1Z2VQZXJjZW50IC8gMTAwKSAqIDEuNzMpLFxuICApO1xuXG4gIC8vIEtpZC1mcmllbmRseSByZWFsLXdvcmxkIHdlaWdodCBhbmFsb2dpZXMgZm9yIGxpZnRpbmcgYSAxMDAga2cgKHBpYW5vLXNpemVkKSBzYXRlbGxpdGVcbiAgbGV0IHNpemVBbmFsb2d5VGl0bGU6IHN0cmluZztcbiAgbGV0IHNpemVBbmFsb2d5VGV4dDogc3RyaW5nO1xuICBpZiAoIWNhblJlYWNoT3JiaXQpIHtcbiAgICBzaXplQW5hbG9neVRpdGxlID0gJ01PVU5UQUlOLVNJWkVEIFRSQVAhJztcbiAgICBzaXplQW5hbG9neVRleHQgPSBgJHtNYXRoLnJvdW5kKHRvdGFsTGlmdG9mZlRvbnMpLnRvTG9jYWxlU3RyaW5nKCl9IHRvbnMgXHUyMDE0IGEgbGl0ZXJhbCBtb3VudGFpbiBvZiBmdWVsIGp1c3QgdG8gbGlmdCBvbmUgdGlueSAxMDAga2cgc2F0ZWxsaXRlIWA7XG4gIH0gZWxzZSBpZiAodG90YWxMaWZ0b2ZmVG9ucyA8IDIuNSkge1xuICAgIHNpemVBbmFsb2d5VGl0bGUgPSAnU0xFRUsgJiBMSUdIVFdFSUdIVCc7XG4gICAgc2l6ZUFuYWxvZ3lUZXh0ID0gYEFib3V0ICR7dG90YWxMaWZ0b2ZmVG9ucy50b0ZpeGVkKDEpfSB0b25zIFx1MjAxNCByb3VnaGx5IHRoZSB3ZWlnaHQgb2YgYW4gU1VWIGZvciBhIDEwMCBrZyBzYXRlbGxpdGUhYDtcbiAgfSBlbHNlIGlmICh0b3RhbExpZnRvZmZUb25zIDwgMjUpIHtcbiAgICBzaXplQW5hbG9neVRpdGxlID0gJ0NPTVBBQ1QgTEFVTkNIRVInO1xuICAgIHNpemVBbmFsb2d5VGV4dCA9IGBBYm91dCAke01hdGgucm91bmQodG90YWxMaWZ0b2ZmVG9ucyl9IHRvbnMgXHUyMDE0IGxpa2UgMSB0byAyIHNjaG9vbCBidXNlcyBvZiBmdWVsLiBFYXNpbHkgZG9hYmxlIWA7XG4gIH0gZWxzZSBpZiAodG90YWxMaWZ0b2ZmVG9ucyA8IDE4MCkge1xuICAgIHNpemVBbmFsb2d5VGl0bGUgPSAnSEVBVlkgUk9DS0VUJztcbiAgICBzaXplQW5hbG9neVRleHQgPSBgQWJvdXQgJHtNYXRoLnJvdW5kKHRvdGFsTGlmdG9mZlRvbnMpfSB0b25zIFx1MjAxNCBhcyBoZWF2eSBhcyBhIGJsdWUgd2hhbGUsIHJpZ2h0IG5lYXIgdGhlIHByYWN0aWNhbCBsaW1pdC5gO1xuICB9IGVsc2Uge1xuICAgIHNpemVBbmFsb2d5VGl0bGUgPSAnU0tZU0NSQVBFUi1TSVpFRCEnO1xuICAgIHNpemVBbmFsb2d5VGV4dCA9IGAke01hdGgucm91bmQodG90YWxMaWZ0b2ZmVG9ucykudG9Mb2NhbGVTdHJpbmcoKX0gdG9ucyBcdTIwMTQgaGVhdmllciB0aGFuIGEgY2FyZ28gc2hpcCEgQmFyZWx5IGZlYXNpYmxlLmA7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIHN1cmZhY2VHcmF2aXR5RyxcbiAgICBvcmJpdGFsVmVsb2NpdHlLbVMsXG4gICAgZXNjYXBlVmVsb2NpdHlLbVMsXG4gICAgZHJhZ0dyYXZpdHlMb3NzS21TLFxuICAgIHJlcXVpcmVkRGVsdGFWS21TLFxuICAgIGVmZmVjdGl2ZURlbHRhVkttUyxcbiAgICBpZGVhbE1hc3NSYXRpbyxcbiAgICByZWFsaXN0aWNNYXNzUmF0aW8sXG4gICAgcGF5bG9hZEtnOiBQQVlMT0FEX0tHLFxuICAgIHRvdGFsTGlmdG9mZlRvbnMsXG4gICAgc3RhZ2VzTmVlZGVkLFxuICAgIGNhblJlYWNoT3JiaXQsXG4gICAgbWFyZ2luUmF0aW8sXG4gICAgZnVlbEdhdWdlUGVyY2VudCxcbiAgICBzZXZlcml0eSxcbiAgICByb2NrZXRWaXN1YWxTY2FsZSxcbiAgICBzaXplQW5hbG9neVRpdGxlLFxuICAgIHNpemVBbmFsb2d5VGV4dCxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdE1hc3NSYXRpbyhyYXRpbzogbnVtYmVyKTogc3RyaW5nIHtcbiAgaWYgKHJhdGlvID49IDFfMDAwXzAwMCkgcmV0dXJuIGAkeyhyYXRpbyAvIDFfMDAwXzAwMCkudG9GaXhlZCgxKX1NXHUwMEQ3YDtcbiAgaWYgKHJhdGlvID49IDEwXzAwMCkgcmV0dXJuIGAke01hdGgucm91bmQocmF0aW8pLnRvTG9jYWxlU3RyaW5nKCl9XHUwMEQ3YDtcbiAgaWYgKHJhdGlvID49IDEwMCkgcmV0dXJuIGAke01hdGgucm91bmQocmF0aW8pfVx1MDBEN2A7XG4gIHJldHVybiBgJHtyYXRpby50b0ZpeGVkKDEpfVx1MDBEN2A7XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBNaWxlc3RvbmVQcm9ncmVzcywgUHJvcHVsc2lvbklkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIENvbmNlcHRDYXJkIHtcbiAga2lja2VyOiBzdHJpbmc7XG4gIHRpdGxlOiBzdHJpbmc7XG4gIGJvZHk6IHN0cmluZztcbiAgY2FsbG91dDogc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IENvbmNlcHRDYXJkW10gPSBbXG4gIHtcbiAgICBraWNrZXI6ICdHVUlERUQgVE9VUiBcdTAwQjcgU1RFUCAxIE9GIDMnLFxuICAgIHRpdGxlOiAnVGhlIFN1cGVyLUVhcnRoIE15c3RlcnknLFxuICAgIGJvZHk6ICdSaWdodCBub3csIHlvdXIgbGF1bmNocGFkIHNpdHMgb24gYSByb2NreSBTdXBlci1FYXJ0aCB3aXRoIDEwXHUwMEQ3IEVhcnRoXHUyMDE5cyBtYXNzIGFuZCAyXHUwMEQ3IEVhcnRoXHUyMDE5cyByYWRpdXMuIFN0YW5kaW5nIG9uIGl0cyBzdXJmYWNlIG9ubHkgZmVlbHMgYWJvdXQgMi41XHUwMEQ3IGhlYXZpZXIgdGhhbiBFYXJ0aFx1MjAxNHNvIHdoeSBtaWdodCBhbGllbnMgbGl2aW5nIGhlcmUgYmUgdHJhcHBlZCBmb3JldmVyPycsXG4gICAgY2FsbG91dDogJ0tleSBGYWN0OiBCaWdnZXIgcGxhbmV0cyBoYXZlIG11Y2ggZGVlcGVyIGdyYXZpdHkgd2VsbHMuIFRvIHN0YXkgaW4gb3JiaXQgaGVyZSwgYSBzYXRlbGxpdGUgbXVzdCBmbHkgYXQgMTcuNyBrbS9zXHUyMDE0bW9yZSB0aGFuIERPVUJMRSBFYXJ0aFx1MjAxOXMgb3JiaXRhbCBzcGVlZCEnLFxuICB9LFxuICB7XG4gICAga2lja2VyOiAnR1VJREVEIFRPVVIgXHUwMEI3IFNURVAgMiBPRiAzJyxcbiAgICB0aXRsZTogJ1dhdGNoIHRoZSBGdWVsIFdlaWdodCBHYXVnZScsXG4gICAgYm9keTogJ1RvIGZseSBmYXN0ZXIsIGEgcm9ja2V0IG5lZWRzIG1vcmUgZnVlbC4gQnV0IGZ1ZWwgaXMgaGVhdnlcdTIwMTRzbyB5b3UgbmVlZCBleHRyYSBmdWVsIGp1c3QgdG8gbGlmdCB5b3VyIGZ1ZWwhIFRoYXQgc25vd2JhbGwgZWZmZWN0IGlzIGNhbGxlZCB0aGUgVHNpb2xrb3Zza3kgUm9ja2V0IEVxdWF0aW9uLicsXG4gICAgY2FsbG91dDogJ0xvb2sgYXQgdGhlIHJvY2tldCBvbiB0aGUgbGF1bmNocGFkOiBvbiBhIFN1cGVyLUVhcnRoLCBhIENoZW1pY2FsIFJvY2tldCBzd2VsbHMgdG8gTU9VTlRBSU4gU0laRSBqdXN0IHRvIGxpZnQgYSB0aW55IDEwMCBrZyBzYXRlbGxpdGUhJyxcbiAgfSxcbiAge1xuICAgIGtpY2tlcjogJ0dVSURFRCBUT1VSIFx1MDBCNyBTVEVQIDMgT0YgMycsXG4gICAgdGl0bGU6ICdUZXN0ICYgQ29ucXVlciB0aGUgR3Jhdml0eSBXZWxsJyxcbiAgICBib2R5OiAnVHJ5IHByZXNzaW5nIExBVU5DSCB3aXRoIHRoZSBDaGVtaWNhbCBSb2NrZXQgZmlyc3QgdG8gc2VlIHRoZSBSb2NrZXQgRXF1YXRpb24gVHJhcCBpbiBhY3Rpb24uIFRoZW4gc3dpdGNoIHRvIE51Y2xlYXItVGhlcm1hbCwgTGFzZXItQmVhbSwgb3IgYW4gT3JiaXRhbCBUZXRoZXJcdTIwMTRvciB0dW5lIHRoZSBwbGFuZXQgc2xpZGVyc1x1MjAxNHRvIGNvbXBsZXRlIGFsbCA0IExhYiBHb2FscyEnLFxuICAgIGNhbGxvdXQ6ICdUaXA6IENsaWNrIGFueSBibHVlIHRlbGVtZXRyeSByZWFkb3V0IG9yIFwiV2hhdFx1MjAxOXMgdGhpcz9cIiBidXR0b24gYW55dGltZSBmb3IgcGxhaW4tRW5nbGlzaCBzY2llbmNlIGRlZmluaXRpb25zLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgUFJPUFVMU0lPTl9FWFBMQU5BVElPTlM6IFJlY29yZDxQcm9wdWxzaW9uSWQsIENvbmNlcHRDYXJkPiA9IHtcbiAgY2hlbWljYWw6IHtcbiAgICBraWNrZXI6ICdQUk9QVUxTSU9OIEJSSUVGSU5HIFx1MDBCNyBDSEVNSUNBTCcsXG4gICAgdGl0bGU6ICdDaGVtaWNhbCBSb2NrZXQgKENsYXNzaWMgRnVlbCknLFxuICAgIGJvZHk6ICdDaGVtaWNhbCByb2NrZXRzIGJ1cm4gbGlxdWlkIGZ1ZWwgYW5kIG94eWdlbiBmb3IgaHVnZSBsaWZ0b2ZmIHRocnVzdCwganVzdCBsaWtlIEVhcnRoXHUyMDE5cyBzcGFjZSByb2NrZXRzLiBIb3dldmVyLCB0aGVpciBleGhhdXN0IGxlYXZlcyB0aGUgbm96emxlIGF0IGEgbW9kZXN0IHNwZWVkIChJc3AgXHUyMjQ4IDQ1MCBzKS4nLFxuICAgIGNhbGxvdXQ6ICdXaHkgaXQgZ2V0cyB0cmFwcGVkOiBPbiBhIFN1cGVyLUVhcnRoLCBtb2Rlc3QgZXhoYXVzdCBzcGVlZCBjYXVzZXMgdGhlIGZ1ZWwtdG8tcGF5bG9hZCBtYXNzIHJhdGlvIHRvIGV4cGxvZGUgZXhwb25lbnRpYWxseVx1MjAxNHJlcXVpcmluZyBhbiBpbXBvc3NpYmx5IGdpYW50IHJvY2tldCEnLFxuICB9LFxuICBudWNsZWFyOiB7XG4gICAga2lja2VyOiAnUFJPUFVMU0lPTiBCUklFRklORyBcdTAwQjcgTlVDTEVBUi1USEVSTUFMJyxcbiAgICB0aXRsZTogJ051Y2xlYXItVGhlcm1hbCBSb2NrZXQnLFxuICAgIGJvZHk6ICdJbnN0ZWFkIG9mIGJ1cm5pbmcgY2hlbWljYWwgZnVlbCwgYSBjb21wYWN0IG51Y2xlYXIgcmVhY3RvciBzdXBlcmhlYXRzIGxpZ2h0d2VpZ2h0IGh5ZHJvZ2VuIGdhcyBhbmQgc2hvb3RzIGl0IG91dCB0aGUgbm96emxlIFRXSUNFIGFzIGZhc3QgKElzcCBcdTIyNDggOTAwIHMpLicsXG4gICAgY2FsbG91dDogJ0JpZyBQYXlvZmY6IERvdWJsaW5nIGV4aGF1c3Qgc3BlZWQgc2xhc2hlcyB0aGUgZXhwb25lbnRpYWwgZnVlbCBwZW5hbHR5ISBBIG1vdW50YWluLXNpemVkIGNoZW1pY2FsIHJvY2tldCBzaHJpbmtzIGludG8gYSBzbGVlaywgbGF1bmNoYWJsZSBzcGFjZWNyYWZ0LicsXG4gIH0sXG4gIGxhc2VyOiB7XG4gICAga2lja2VyOiAnUFJPUFVMU0lPTiBCUklFRklORyBcdTAwQjcgQkVBTUVEIEVORVJHWScsXG4gICAgdGl0bGU6ICdMYXNlci1CZWFtIExpZ2h0Y3JhZnQnLFxuICAgIGJvZHk6ICdXaHkgY2FycnkgaGVhdnkgcG93ZXIgcGxhbnRzIGFuZCBveGlkaXplciBhYm9hcmQgdGhlIHJvY2tldD8gQSBncm91bmQtYmFzZWQgcGhhc2VkLWFycmF5IGxhc2VyIHN0YXRpb24gYmVhbXMgaW50ZW5zZSBsaWdodCBvbnRvIGEgbWlycm9yIHVuZGVybmVhdGggdGhlIGNyYWZ0LCBzdXBlcmhlYXRpbmcgYWlyIG9yIHJlYWN0aW9uIG1hc3MuJyxcbiAgICBjYWxsb3V0OiAnUmVhbC1Xb3JsZCBJZGVhOiBMZWF2aW5nIHRoZSBlbmVyZ3kgc291cmNlIG9uIHRoZSBncm91bmQgYnJlYWtzIHRoZSBSb2NrZXQgRXF1YXRpb24gdHJhcFx1MjAxNGV2ZW4gb24gbWFzc2l2ZSBNZWdhLUVhcnRocyEnLFxuICB9LFxuICB0ZXRoZXI6IHtcbiAgICBraWNrZXI6ICdQUk9QVUxTSU9OIEJSSUVGSU5HIFx1MDBCNyBPUkJJVEFMIFRFVEhFUicsXG4gICAgdGl0bGU6ICdPcmJpdGFsIFRldGhlciAvIFNreWhvb2snLFxuICAgIGJvZHk6ICdBIGdpYW50IHJvdGF0aW5nIHNwYWNlIHN0YXRpb24gaW4gb3JiaXQgZGlwcyBhIHN1cGVyLXN0cm9uZyB0ZXRoZXIgY2FibGUgZG93biB0byB0aGUgdXBwZXIgYXRtb3NwaGVyZS4gQSBzbWFsbCBzaHV0dGxlIG9ubHkgaGFzIHRvIGZseSBoYWxmd2F5IHRvIG9yYml0YWwgc3BlZWQsIGdyYWIgdGhlIHRpcCwgYW5kIGdldCBzbHVuZyBpbnRvIG9yYml0IScsXG4gICAgY2FsbG91dDogJ01vbWVudHVtIEV4Y2hhbmdlOiBDdXR0aW5nIHRoZSByb2NrZXRcdTIwMTlzIHJlcXVpcmVkIHNwZWVkIChcdTAzOTR2KSBieSA0NSUgc2hyaW5rcyBpdHMgZnVlbCBuZWVkcyBieSBtb3JlIHRoYW4gMTAwXHUwMEQ3IScsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgR0xPU1NBUllfVEVSTVM6IFJlY29yZDxzdHJpbmcsIENvbmNlcHRDYXJkPiA9IHtcbiAgZ3Jhdml0eToge1xuICAgIGtpY2tlcjogJ0VYT0dFT1BIWVNJQ1MgR0xPU1NBUlknLFxuICAgIHRpdGxlOiAnU3VyZmFjZSBHcmF2aXR5IChnKScsXG4gICAgYm9keTogJ1N1cmZhY2UgZ3Jhdml0eSBtZWFzdXJlcyBob3cgaGFyZCBhIHBsYW5ldCBwdWxscyB5b3UgZG93bndhcmQsIGNvbXBhcmVkIHRvIEVhcnRoICgxLjAgZykuIEl0IGRlcGVuZHMgb24gYm90aCBtYXNzIGFuZCBzaXplOiBnID0gTWFzcyBcdTAwRjcgUmFkaXVzXHUwMEIyLicsXG4gICAgY2FsbG91dDogJ0V4YW1wbGU6IEEgU3VwZXItRWFydGggd2l0aCAxMFx1MDBENyBtYXNzIGFuZCAyXHUwMEQ3IHJhZGl1cyBoYXMgZyA9IDEwIFx1MDBGNyAyXHUwMEIyID0gMi41IGdcdTIwMTRoZWF2eSwgYnV0IGEgc3Ryb25nIGh1bWFuIG9yIGFsaWVuIGNvdWxkIHN0aWxsIHdhbGshJyxcbiAgfSxcbiAgb3JiaXRhbFZlbG9jaXR5OiB7XG4gICAga2lja2VyOiAnRVhPR0VPUEhZU0lDUyBHTE9TU0FSWScsXG4gICAgdGl0bGU6ICdPcmJpdGFsIFZlbG9jaXR5IChrbS9zKScsXG4gICAgYm9keTogJ1RvIG9yYml0IGEgcGxhbmV0IGluc3RlYWQgb2YgZmFsbGluZyBiYWNrIGRvd24sIGEgc2F0ZWxsaXRlIG11c3QgbW92ZSBzaWRld2F5cyBzbyBmYXN0IHRoYXQgYXMgZ3Jhdml0eSBjdXJ2ZXMgaXRzIHBhdGgsIHRoZSBwbGFuZXQgY3VydmVzIGF3YXkgdW5kZXJuZWF0aCBpdC4nLFxuICAgIGNhbGxvdXQ6ICdGb3JtdWxhOiBPcmJpdGFsIHNwZWVkIGdyb3dzIHdpdGggXHUyMjFBKE1hc3MgXHUwMEY3IFJhZGl1cykuIE9uIG91ciBTdXBlci1FYXJ0aCwgeW91IG5lZWQgMTcuNyBrbS9zXHUyMDE0b3ZlciA1MCB0aW1lcyB0aGUgc3BlZWQgb2Ygc291bmQhJyxcbiAgfSxcbiAgZGVsdGFWOiB7XG4gICAga2lja2VyOiAnRVhPR0VPUEhZU0lDUyBHTE9TU0FSWScsXG4gICAgdGl0bGU6ICdEZWx0YS12IChcdTAzOTR2KSBcdTIwMTQgU3BlZWQgQnVkZ2V0JyxcbiAgICBib2R5OiAnRGVsdGEtdiBtZWFucyBcImNoYW5nZSBpbiB2ZWxvY2l0eS5cIiBUaGluayBvZiBpdCBhcyB0aGUgdG90YWwgc3BlZWQgYnVkZ2V0IHlvdXIgcm9ja2V0IG11c3Qgc3BlbmQgdG8gcmVhY2ggb3JiaXRhbCB2ZWxvY2l0eSBQTFVTIGZpZ2h0IGdyYXZpdHkgYW5kIGFpciBkcmFnIG9uIHRoZSB3YXkgdXAuJyxcbiAgICBjYWxsb3V0OiAnRXZlcnkgZXh0cmEga20vcyBvZiBcdTAzOTR2IGRvZXNuXHUyMDE5dCBqdXN0IGFkZCBhIGxpdHRsZSBmdWVsXHUyMDE0aXQgbXVsdGlwbGllcyB0aGUgdG90YWwgcm9ja2V0IHdlaWdodCEnLFxuICB9LFxuICBncmF2aXR5V2VsbDoge1xuICAgIGtpY2tlcjogJ0VYT0dFT1BIWVNJQ1MgR0xPU1NBUlknLFxuICAgIHRpdGxlOiAnR3Jhdml0eSBXZWxsJyxcbiAgICBib2R5OiAnSW1hZ2luZSBzcGFjZSBhcyBhIHN0cmV0Y2h5IHNoZWV0IGFuZCBwbGFuZXRzIGFzIGJvd2xpbmcgYmFsbHMgbWFraW5nIGRlZXAgZGlwcyBpbiBpdC4gQSBoZWF2aWVyIHBsYW5ldCBtYWtlcyBhIG11Y2ggZGVlcGVyIFwiZ3Jhdml0eSB3ZWxsXCIgdGhhdCByb2NrZXRzIG11c3QgY2xpbWIgb3V0IG9mLicsXG4gICAgY2FsbG91dDogJ0NvbXBhcmUgdGhlIGRvdHRlZCBFYXJ0aCBjdXJ2ZSB3aXRoIHlvdXIgcGxhbmV0XHUyMDE5cyBjdXJ2ZSBpbiB0aGUgYmx1ZXByaW50IEdyYXZpdHkgV2VsbCBkaWFncmFtIG9uIHNjcmVlbiEnLFxuICB9LFxuICBpc3A6IHtcbiAgICBraWNrZXI6ICdFWE9HRU9QSFlTSUNTIEdMT1NTQVJZJyxcbiAgICB0aXRsZTogJ1NwZWNpZmljIEltcHVsc2UgKElzcCknLFxuICAgIGJvZHk6ICdTcGVjaWZpYyBJbXB1bHNlIChtZWFzdXJlZCBpbiBzZWNvbmRzKSBpcyBsaWtlIFwibWlsZXMgcGVyIGdhbGxvblwiIGZvciByb2NrZXQgZW5naW5lcy4gSGlnaGVyIElzcCBtZWFucyBleGhhdXN0IHNob290cyBvdXQgZmFzdGVyLCBzbyBldmVyeSBraWxvZ3JhbSBvZiBmdWVsIGdpdmVzIGEgYmlnZ2VyIHB1c2guJyxcbiAgICBjYWxsb3V0OiAnQ2hlbWljYWwgcm9ja2V0cyBnZXQgfjQ1MCBzLiBOdWNsZWFyLXRoZXJtYWwgcm9ja2V0cyBkb3VibGUgdGhhdCB0byB+OTAwIHMsIHdoaWNoIGRyYW1hdGljYWxseSB0YW1lcyB0aGUgUm9ja2V0IEVxdWF0aW9uLicsXG4gIH0sXG4gIHJvY2tldEVxdWF0aW9uOiB7XG4gICAga2lja2VyOiAnRVhPR0VPUEhZU0lDUyBHTE9TU0FSWScsXG4gICAgdGl0bGU6ICdUc2lvbGtvdnNreSBSb2NrZXQgRXF1YXRpb24nLFxuICAgIGJvZHk6ICdEaXNjb3ZlcmVkIGJ5IEtvbnN0YW50aW4gVHNpb2xrb3Zza3kgaW4gMTkwMzogTWFzcyBSYXRpbyA9IGVeKFx1MDM5NHYgXHUwMEY3IEV4aGF1c3QgU3BlZWQpLiBCZWNhdXNlIGl0IHVzZXMgYW4gZXhwb25lbnQgKGVeeCksIGRvdWJsaW5nIHRoZSByZXF1aXJlZCBzcGVlZCBzcXVhcmVzIChvciBjdWJlcyEpIHRoZSBmdWVsIG5lZWRlZC4nLFxuICAgIGNhbGxvdXQ6ICdUaGF0XHUyMDE5cyB0aGUgXCJTdXBlci1FYXJ0aCBUcmFwXCI6IGEgbW9kZXN0IGp1bXAgaW4gcGxhbmV0IHNpemUgdHVybnMgYSBub3JtYWwgcm9ja2V0IGludG8gYSBtb3VudGFpbiBvZiBwcm9wZWxsYW50LicsXG4gIH0sXG59O1xuXG5leHBvcnQgaW50ZXJmYWNlIE1pbGVzdG9uZUluZm8ge1xuICBrZXk6IGtleW9mIE1pbGVzdG9uZVByb2dyZXNzO1xuICB0aXRsZTogc3RyaW5nO1xuICBkZXNjOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjb25zdCBNSUxFU1RPTkVfTElTVDogTWlsZXN0b25lSW5mb1tdID0gW1xuICB7XG4gICAga2V5OiAnZWFydGhCYXNlbGluZScsXG4gICAgdGl0bGU6ICcxLiBFYXJ0aCBCYXNlbGluZSBPcmJpdCcsXG4gICAgZGVzYzogJ0xhdW5jaCB0aGUgMTAwIGtnIHNhdGVsbGl0ZSBpbnRvIHN0YWJsZSBvcmJpdCBmcm9tIEVhcnRoICgxXHUwMEQ3IE1hc3MsIDFcdTAwRDcgUmFkaXVzKSB1c2luZyBhIENoZW1pY2FsIFJvY2tldC4nLFxuICB9LFxuICB7XG4gICAga2V5OiAnY2hlbWljYWxUcmFwJyxcbiAgICB0aXRsZTogJzIuIFdpdG5lc3MgdGhlIFJvY2tldCBFcXVhdGlvbiBUcmFwJyxcbiAgICBkZXNjOiAnQXR0ZW1wdCBhIENoZW1pY2FsIFJvY2tldCBsYXVuY2ggZnJvbSBhIFN1cGVyLUVhcnRoIChcdTIyNjUgOFx1MDBENyBNYXNzKSBhbmQgb2JzZXJ2ZSB0aGUgZXhwb25lbnRpYWwgZnVlbCB3YWxsLicsXG4gIH0sXG4gIHtcbiAgICBrZXk6ICdzdXBlckVhcnRoT3JiaXQnLFxuICAgIHRpdGxlOiAnMy4gQ29ucXVlciBTdXBlci1FYXJ0aCBPcmJpdCcsXG4gICAgZGVzYzogJ1JlYWNoIHN0YWJsZSBvcmJpdCBmcm9tIGEgU3VwZXItRWFydGggKFx1MjI2NSA4XHUwMEQ3IE1hc3MpIHVzaW5nIE51Y2xlYXItVGhlcm1hbCwgTGFzZXItQmVhbSwgb3IgT3JiaXRhbCBUZXRoZXIuJyxcbiAgfSxcbiAge1xuICAgIGtleTogJ21lZ2FFYXJ0aE9yYml0JyxcbiAgICB0aXRsZTogJzQuIE1lZ2EtRWFydGggTWFzdGVyeScsXG4gICAgZGVzYzogJ0VzY2FwZSBhIG1hc3NpdmUgTWVnYS1FYXJ0aCAoXHUyMjY1IDEzXHUwMEQ3IE1hc3MpIGludG8gc3RhYmxlIG9yYml0IHVzaW5nIGFkdmFuY2VkIHByb3B1bHNpb24hJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgbGFiQnVzIH0gZnJvbSAnLi4vc2ltL2J1cyc7XG5pbXBvcnQge1xuICBHTE9TU0FSWV9URVJNUyxcbiAgTUlMRVNUT05FX0xJU1QsXG4gIFBST1BVTFNJT05fRVhQTEFOQVRJT05TLFxuICBUVVRPUklBTF9TVEVQUyxcbiAgdHlwZSBDb25jZXB0Q2FyZCxcbn0gZnJvbSAnLi4vc2ltL2VkdWNhdGlvbic7XG5pbXBvcnQgeyBQTEFORVRfUFJFU0VUUywgZm9ybWF0TWFzc1JhdGlvIH0gZnJvbSAnLi4vc2ltL3BoeXNpY3MnO1xuaW1wb3J0IHR5cGUgeyBMYWJTbmFwc2hvdCwgUHJlc2V0SWQsIFByb3B1bHNpb25JZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBIdWRDYWxsYmFja3Mge1xuICBvbkZpcnN0R2VzdHVyZTogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiBib29sZWFuO1xuICBvblNhdmVQcm9ncmVzczogKHNuYXBzaG90OiBMYWJTbmFwc2hvdCwgc2VlblByb3BzOiBQcm9wdWxzaW9uSWRbXSwgdG91ckRvbmU6IGJvb2xlYW4pID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSB1aVJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktcm9vdCcpITtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGh1ZEdyYXZpdHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWdyYXZpdHknKSE7XG4gIHByaXZhdGUgaHVkVm9yYiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdm9yYicpITtcbiAgcHJpdmF0ZSBodWREdiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZHYnKSE7XG4gIHByaXZhdGUgaHVkTWlsZXN0b25lcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbWlsZXN0b25lcycpITtcblxuICBwcml2YXRlIGJ0bk1pbGVzdG9uZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW1pbGVzdG9uZXMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5HbG9zc2FyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBmbGlnaHRCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmxpZ2h0LWJhbm5lcicpITtcbiAgcHJpdmF0ZSBiYW5uZXJUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYW5uZXItdGl0bGUnKSE7XG4gIHByaXZhdGUgYmFubmVyQm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYW5uZXItYm9keScpITtcblxuICBwcml2YXRlIHNsaWRlck1hc3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLW1hc3MnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHNsaWRlclJhZGl1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItcmFkaXVzJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxNYXNzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1tYXNzJykhO1xuICBwcml2YXRlIHZhbFJhZGl1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtcmFkaXVzJykhO1xuXG4gIHByaXZhdGUgZ2F1Z2VSYXRpbyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYXVnZS1yYXRpbycpITtcbiAgcHJpdmF0ZSBnYXVnZUZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2F1Z2UtZmlsbCcpITtcbiAgcHJpdmF0ZSBnYXVnZUFuYWxvZ3kgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2F1Z2UtYW5hbG9neScpITtcblxuICBwcml2YXRlIGJ0bkxhdW5jaCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbGF1bmNoJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVzZXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc2V0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3BlZWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNwZWVkJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjb25jZXB0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1tb2RhbCcpITtcbiAgcHJpdmF0ZSBtb2RhbEtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1raWNrZXInKSE7XG4gIHByaXZhdGUgbW9kYWxUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC10aXRsZScpITtcbiAgcHJpdmF0ZSBtb2RhbEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYm9keScpITtcbiAgcHJpdmF0ZSBtb2RhbENhbGxvdXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY2FsbG91dCcpITtcbiAgcHJpdmF0ZSBtb2RhbEFjdGlvbnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYWN0aW9ucycpITtcblxuICBwcml2YXRlIGd1aWRlTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3VpZGUtbW9kYWwnKSE7XG4gIHByaXZhdGUgZ3VpZGVLaWNrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3VpZGUta2lja2VyJykhO1xuICBwcml2YXRlIGd1aWRlVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3VpZGUtdGl0bGUnKSE7XG4gIHByaXZhdGUgZ3VpZGVMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2d1aWRlLWxpc3QnKSE7XG4gIHByaXZhdGUgYnRuQ2xvc2VHdWlkZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtZ3VpZGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXBsYXlUb3VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXBsYXktdG91cicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcHJlc2V0QnV0dG9ucyA9IEFycmF5LmZyb20oZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5wcmVzZXQtYnRuJykpO1xuICBwcml2YXRlIHByb3BCdXR0b25zID0gQXJyYXkuZnJvbShkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnByb3AtYnRuJykpO1xuXG4gIHByaXZhdGUgY2FsbGJhY2tzOiBIdWRDYWxsYmFja3M7XG4gIHByaXZhdGUgbGFzdFNuYXBzaG90PzogTGFiU25hcHNob3Q7XG4gIHByaXZhdGUgc2VlblByb3B1bHNpb25zID0gbmV3IFNldDxQcm9wdWxzaW9uSWQ+KFsnY2hlbWljYWwnXSk7XG4gIHByaXZhdGUgdG91ckNvbXBsZXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHRvdXJJbmRleCA9IDA7XG4gIHByaXZhdGUgc2ltU3BlZWRzID0gWzEsIDIsIDRdO1xuICBwcml2YXRlIHNpbVNwZWVkSWR4ID0gMDtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IEh1ZENhbGxiYWNrcykge1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuICAgIHRoaXMuYmluZERvbSgpO1xuICAgIHRoaXMuYmluZEJ1cygpO1xuICB9XG5cbiAgcHVibGljIGh5ZHJhdGUoc2VlblByb3BzOiBQcm9wdWxzaW9uSWRbXSwgdG91ckRvbmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnNlZW5Qcm9wdWxzaW9ucyA9IG5ldyBTZXQ8UHJvcHVsc2lvbklkPihbJ2NoZW1pY2FsJywgLi4uc2VlblByb3BzXSk7XG4gICAgdGhpcy50b3VyQ29tcGxldGVkID0gdG91ckRvbmU7XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWRJY29uKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuICB9XG5cbiAgcHVibGljIGRpc21pc3NBbGxNb2RhbHMoKTogdm9pZCB7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5ndWlkZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIGVudGVyTGFiKHNraXBUb3VyID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLmNhbGxiYWNrcy5vbkZpcnN0R2VzdHVyZSgpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIGxhYkJ1cy5lbWl0KCdzZngnLCAnY2xpY2snKTtcbiAgICBsYWJCdXMuZW1pdCgncmVxdWVzdFN0YXJ0TGFiJyk7XG5cbiAgICBpZiAoIXRoaXMudG91ckNvbXBsZXRlZCAmJiAhc2tpcFRvdXIpIHtcbiAgICAgIHRoaXMuc3RhcnRHdWlkZWRUb3VyKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRG9tKCk6IHZvaWQge1xuICAgIC8vIFN0YXJ0IENUQSAoYWxzbyBhbGxvdyB0YXBwaW5nIGFueXdoZXJlIG9uIHRpdGxlIGJhY2tkcm9wKVxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIHRoaXMuZW50ZXJMYWIoZmFsc2UpO1xuICAgIH0pO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5lbnRlckxhYihmYWxzZSk7XG4gICAgfSk7XG5cbiAgICAvLyBQcmVzZXRzXG4gICAgZm9yIChjb25zdCBidG4gb2YgdGhpcy5wcmVzZXRCdXR0b25zKSB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRmlyc3RHZXN0dXJlKCk7XG4gICAgICAgIGxhYkJ1cy5lbWl0KCdzZngnLCAnY2xpY2snKTtcbiAgICAgICAgY29uc3QgaWQgPSBidG4uZGF0YXNldC5wcmVzZXQgYXMgRXhjbHVkZTxQcmVzZXRJZCwgJ2N1c3RvbSc+O1xuICAgICAgICBjb25zdCBwcmVzZXQgPSBQTEFORVRfUFJFU0VUU1tpZF07XG4gICAgICAgIGlmIChwcmVzZXQpIHtcbiAgICAgICAgICBsYWJCdXMuZW1pdCgncmVxdWVzdFBsYW5ldCcsIHsgLi4ucHJlc2V0IH0pO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBTbGlkZXJzXG4gICAgdGhpcy5zbGlkZXJNYXNzLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25GaXJzdEdlc3R1cmUoKTtcbiAgICAgIGxhYkJ1cy5lbWl0KCdzZngnLCAndGljaycpO1xuICAgICAgY29uc3QgbWFzc0VhcnRocyA9IHBhcnNlRmxvYXQodGhpcy5zbGlkZXJNYXNzLnZhbHVlKTtcbiAgICAgIGNvbnN0IHJhZGl1c0VhcnRocyA9IHBhcnNlRmxvYXQodGhpcy5zbGlkZXJSYWRpdXMudmFsdWUpO1xuICAgICAgbGFiQnVzLmVtaXQoJ3JlcXVlc3RQbGFuZXQnLCB7IG1hc3NFYXJ0aHMsIHJhZGl1c0VhcnRocywgcHJlc2V0OiAnY3VzdG9tJyB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2xpZGVyUmFkaXVzLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25GaXJzdEdlc3R1cmUoKTtcbiAgICAgIGxhYkJ1cy5lbWl0KCdzZngnLCAndGljaycpO1xuICAgICAgY29uc3QgbWFzc0VhcnRocyA9IHBhcnNlRmxvYXQodGhpcy5zbGlkZXJNYXNzLnZhbHVlKTtcbiAgICAgIGNvbnN0IHJhZGl1c0VhcnRocyA9IHBhcnNlRmxvYXQodGhpcy5zbGlkZXJSYWRpdXMudmFsdWUpO1xuICAgICAgbGFiQnVzLmVtaXQoJ3JlcXVlc3RQbGFuZXQnLCB7IG1hc3NFYXJ0aHMsIHJhZGl1c0VhcnRocywgcHJlc2V0OiAnY3VzdG9tJyB9KTtcbiAgICB9KTtcblxuICAgIC8vIFByb3B1bHNpb24gYnV0dG9uc1xuICAgIGZvciAoY29uc3QgYnRuIG9mIHRoaXMucHJvcEJ1dHRvbnMpIHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25GaXJzdEdlc3R1cmUoKTtcbiAgICAgICAgY29uc3QgcHJvcCA9IGJ0bi5kYXRhc2V0LnByb3AgYXMgUHJvcHVsc2lvbklkO1xuICAgICAgICBsYWJCdXMuZW1pdCgnc2Z4JywgJ2NsaWNrJyk7XG4gICAgICAgIGxhYkJ1cy5lbWl0KCdyZXF1ZXN0UHJvcHVsc2lvbicsIHByb3ApO1xuXG4gICAgICAgIGlmICghdGhpcy5zZWVuUHJvcHVsc2lvbnMuaGFzKHByb3ApKSB7XG4gICAgICAgICAgdGhpcy5zZWVuUHJvcHVsc2lvbnMuYWRkKHByb3ApO1xuICAgICAgICAgIHRoaXMuc2hvd0NvbmNlcHRDYXJkKFBST1BVTFNJT05fRVhQTEFOQVRJT05TW3Byb3BdKTtcbiAgICAgICAgICB0aGlzLnBlcnNpc3QoKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gTGF1bmNoIC8gUmVzZXQgLyBTcGVlZFxuICAgIHRoaXMuYnRuTGF1bmNoLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25GaXJzdEdlc3R1cmUoKTtcbiAgICAgIHRoaXMuZGlzbWlzc0FsbE1vZGFscygpO1xuICAgICAgbGFiQnVzLmVtaXQoJ3JlcXVlc3RMYXVuY2gnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVzZXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkZpcnN0R2VzdHVyZSgpO1xuICAgICAgbGFiQnVzLmVtaXQoJ3JlcXVlc3RSZXNldCcpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TcGVlZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRmlyc3RHZXN0dXJlKCk7XG4gICAgICBsYWJCdXMuZW1pdCgnc2Z4JywgJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNpbVNwZWVkSWR4ID0gKHRoaXMuc2ltU3BlZWRJZHggKyAxKSAlIHRoaXMuc2ltU3BlZWRzLmxlbmd0aDtcbiAgICAgIGNvbnN0IHNwZCA9IHRoaXMuc2ltU3BlZWRzW3RoaXMuc2ltU3BlZWRJZHhdO1xuICAgICAgdGhpcy5idG5TcGVlZC50ZXh0Q29udGVudCA9IGAke3NwZH1cdTAwRDdgO1xuICAgICAgbGFiQnVzLmVtaXQoJ3JlcXVlc3RTaW1TcGVlZCcsIHNwZCk7XG4gICAgfSk7XG5cbiAgICAvLyBUb3AgYmFyIG1vZGFscyAmIGF1ZGlvXG4gICAgdGhpcy5idG5NaWxlc3RvbmVzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25GaXJzdEdlc3R1cmUoKTtcbiAgICAgIGxhYkJ1cy5lbWl0KCdzZngnLCAncG9wdXAnKTtcbiAgICAgIHRoaXMub3Blbkd1aWRlTW9kYWwoJ21pbGVzdG9uZXMnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkZpcnN0R2VzdHVyZSgpO1xuICAgICAgbGFiQnVzLmVtaXQoJ3NmeCcsICdwb3B1cCcpO1xuICAgICAgdGhpcy5vcGVuR3VpZGVNb2RhbCgnZ2xvc3NhcnknKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRmlyc3RHZXN0dXJlKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zZXRNdXRlZEljb24obXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5DbG9zZUd1aWRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgbGFiQnVzLmVtaXQoJ3NmeCcsICdjbGljaycpO1xuICAgICAgdGhpcy5ndWlkZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZXBsYXlUb3VyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgbGFiQnVzLmVtaXQoJ3NmeCcsICdjbGljaycpO1xuICAgICAgdGhpcy5ndWlkZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zdGFydEd1aWRlZFRvdXIoKTtcbiAgICB9KTtcblxuICAgIC8vIENsaWNrYWJsZSBlZHVjYXRpb25hbCBnbG9zc2FyeSBiYWRnZXNcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignW2RhdGEtdGVybV0nKS5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRmlyc3RHZXN0dXJlKCk7XG4gICAgICAgIGNvbnN0IGtleSA9IGVsLmRhdGFzZXQudGVybTtcbiAgICAgICAgaWYgKGtleSAmJiBHTE9TU0FSWV9URVJNU1trZXldKSB7XG4gICAgICAgICAgdGhpcy5zaG93Q29uY2VwdENhcmQoR0xPU1NBUllfVEVSTVNba2V5XSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKGUua2V5ID09PSAnRXNjYXBlJykge1xuICAgICAgICB0aGlzLmRpc21pc3NBbGxNb2RhbHMoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpIHtcbiAgICAgICAgaWYgKCF0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuZW50ZXJMYWIoZmFsc2UpO1xuICAgICAgICB9IGVsc2UgaWYgKFxuICAgICAgICAgIHRoaXMuZ3VpZGVNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpICYmXG4gICAgICAgICAgIShkb2N1bWVudC5hY3RpdmVFbGVtZW50IGluc3RhbmNlb2YgSFRNTEJ1dHRvbkVsZW1lbnQgJiYgZG9jdW1lbnQuYWN0aXZlRWxlbWVudC5vZmZzZXRQYXJlbnQgIT09IG51bGwpXG4gICAgICAgICkge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkZpcnN0R2VzdHVyZSgpO1xuICAgICAgICAgIHRoaXMuZGlzbWlzc0FsbE1vZGFscygpO1xuICAgICAgICAgIGxhYkJ1cy5lbWl0KCdyZXF1ZXN0TGF1bmNoJyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEJ1cygpOiB2b2lkIHtcbiAgICBsYWJCdXMub24oJ3N0YXRlQ2hhbmdlZCcsIChzbmFwKSA9PiB7XG4gICAgICB0aGlzLmxhc3RTbmFwc2hvdCA9IHNuYXA7XG4gICAgICB0aGlzLnJlbmRlclN0YXRlKHNuYXApO1xuICAgIH0pO1xuXG4gICAgbGFiQnVzLm9uKCdmbGlnaHRFdmVudCcsIChldikgPT4ge1xuICAgICAgdGhpcy5mbGlnaHRCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJywgJ3N1Y2Nlc3MnLCAnZGFuZ2VyJywgJ3dhcm4nKTtcbiAgICAgIGlmIChldi50b25lICE9PSAnaW5mbycpIHtcbiAgICAgICAgdGhpcy5mbGlnaHRCYW5uZXIuY2xhc3NMaXN0LmFkZChldi50b25lKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuYmFubmVyVGl0bGUudGV4dENvbnRlbnQgPSBldi50aXRsZTtcbiAgICAgIHRoaXMuYmFubmVyQm9keS50ZXh0Q29udGVudCA9IGV2LmJvZHk7XG4gICAgfSk7XG5cbiAgICBsYWJCdXMub24oJ21pbGVzdG9uZVVubG9ja2VkJywgKCkgPT4ge1xuICAgICAgdGhpcy5wZXJzaXN0KCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3QoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxhc3RTbmFwc2hvdCkgcmV0dXJuO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uU2F2ZVByb2dyZXNzKFxuICAgICAgdGhpcy5sYXN0U25hcHNob3QsXG4gICAgICBBcnJheS5mcm9tKHRoaXMuc2VlblByb3B1bHNpb25zKSxcbiAgICAgIHRoaXMudG91ckNvbXBsZXRlZCxcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTdGF0ZShzbmFwOiBMYWJTbmFwc2hvdCk6IHZvaWQge1xuICAgIGlmIChzbmFwLnNjcmVlbiAhPT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnVpUm9vdC5jbGFzc0xpc3QucmVtb3ZlKCdodWQtaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgY29uc3QgeyBjYWxjLCBwbGFuZXQsIHByb3B1bHNpb24sIHBoYXNlLCBtaWxlc3RvbmVzIH0gPSBzbmFwO1xuXG4gICAgLy8gVGVsZW1ldHJ5IHN0cmlwXG4gICAgdGhpcy5odWRHcmF2aXR5LnRleHRDb250ZW50ID0gYCR7Y2FsYy5zdXJmYWNlR3Jhdml0eUcudG9GaXhlZCgyKX0gZ2A7XG4gICAgdGhpcy5odWRHcmF2aXR5LmNsYXNzTmFtZSA9IGB0ZWxlLXZhbCAke2NhbGMuc3VyZmFjZUdyYXZpdHlHID49IDIuNCA/ICdkYW5nZXInIDogY2FsYy5zdXJmYWNlR3Jhdml0eUcgPj0gMS41ID8gJ3dhcm4nIDogJ29rJ31gO1xuXG4gICAgdGhpcy5odWRWb3JiLnRleHRDb250ZW50ID0gYCR7Y2FsYy5vcmJpdGFsVmVsb2NpdHlLbVMudG9GaXhlZCgxKX0ga20vc2A7XG4gICAgdGhpcy5odWREdi50ZXh0Q29udGVudCA9IGAke2NhbGMuZWZmZWN0aXZlRGVsdGFWS21TLnRvRml4ZWQoMSl9IGttL3NgO1xuXG4gICAgY29uc3QgZG9uZUNvdW50ID0gT2JqZWN0LnZhbHVlcyhtaWxlc3RvbmVzKS5maWx0ZXIoQm9vbGVhbikubGVuZ3RoO1xuICAgIHRoaXMuaHVkTWlsZXN0b25lcy50ZXh0Q29udGVudCA9IGAke2RvbmVDb3VudH0vNGA7XG5cbiAgICAvLyBQbGFuZXQgc2xpZGVycyAmIHByZXNldHNcbiAgICB0aGlzLnNsaWRlck1hc3MudmFsdWUgPSBTdHJpbmcocGxhbmV0Lm1hc3NFYXJ0aHMpO1xuICAgIHRoaXMuc2xpZGVyUmFkaXVzLnZhbHVlID0gU3RyaW5nKHBsYW5ldC5yYWRpdXNFYXJ0aHMpO1xuICAgIHRoaXMudmFsTWFzcy50ZXh0Q29udGVudCA9IGAke3BsYW5ldC5tYXNzRWFydGhzLnRvRml4ZWQoMSl9XHUwMEQ3IEVhcnRoYDtcbiAgICB0aGlzLnZhbFJhZGl1cy50ZXh0Q29udGVudCA9IGAke3BsYW5ldC5yYWRpdXNFYXJ0aHMudG9GaXhlZCgyKX1cdTAwRDcgRWFydGhgO1xuXG4gICAgZm9yIChjb25zdCBidG4gb2YgdGhpcy5wcmVzZXRCdXR0b25zKSB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYnRuLmRhdGFzZXQucHJlc2V0ID09PSBwbGFuZXQucHJlc2V0KTtcbiAgICB9XG5cbiAgICAvLyBQcm9wdWxzaW9uIGJ1dHRvbnNcbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLnByb3BCdXR0b25zKSB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYnRuLmRhdGFzZXQucHJvcCA9PT0gcHJvcHVsc2lvbik7XG4gICAgfVxuXG4gICAgLy8gVmlzdWFsIEZ1ZWwgV2VpZ2h0IEdhdWdlXG4gICAgdGhpcy5nYXVnZVJhdGlvLnRleHRDb250ZW50ID0gZm9ybWF0TWFzc1JhdGlvKGNhbGMucmVhbGlzdGljTWFzc1JhdGlvKTtcbiAgICB0aGlzLmdhdWdlUmF0aW8uY2xhc3NOYW1lID0gYGZ1ZWwtcmF0aW8gJHtjYWxjLnNldmVyaXR5fWA7XG5cbiAgICB0aGlzLmdhdWdlRmlsbC5zdHlsZS53aWR0aCA9IGAke2NhbGMuZnVlbEdhdWdlUGVyY2VudC50b0ZpeGVkKDApfSVgO1xuICAgIHRoaXMuZ2F1Z2VGaWxsLmNsYXNzTmFtZSA9IGBmdWVsLWJhci1maWxsICR7Y2FsYy5zZXZlcml0eSA9PT0gJ29rJyA/ICcnIDogY2FsYy5zZXZlcml0eX1gO1xuXG4gICAgdGhpcy5nYXVnZUFuYWxvZ3kuY2xhc3NOYW1lID0gYGZ1ZWwtYW5hbG9neSAke2NhbGMuc2V2ZXJpdHl9YDtcbiAgICB0aGlzLmdhdWdlQW5hbG9neS5pbm5lckhUTUwgPSBgPHN0cm9uZz4ke2NhbGMuc2l6ZUFuYWxvZ3lUaXRsZX08L3N0cm9uZz4gJHtjYWxjLnNpemVBbmFsb2d5VGV4dH1gO1xuXG4gICAgLy8gTGF1bmNoIGJ1dHRvbiBzdGF0ZVxuICAgIGNvbnN0IGluRmxpZ2h0ID0gcGhhc2UgPT09ICdhc2NlbmRpbmcnIHx8IHBoYXNlID09PSAndGV0aGVyX2NhdGNoJztcbiAgICB0aGlzLmJ0bkxhdW5jaC5kaXNhYmxlZCA9IGluRmxpZ2h0O1xuICAgIHRoaXMuYnRuTGF1bmNoLnRleHRDb250ZW50ID0gaW5GbGlnaHRcbiAgICAgID8gJ0lOIEZMSUdIVC4uLidcbiAgICAgIDogcGhhc2UgPT09ICdvcmJpdF9sb2NrZWQnIHx8IHBoYXNlID09PSAnc3Vib3JiaXRhbF9jcmFzaCdcbiAgICAgICAgPyAnUkUtTEFVTkNIJ1xuICAgICAgICA6ICdMQVVOQ0gnO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydEd1aWRlZFRvdXIoKTogdm9pZCB7XG4gICAgdGhpcy50b3VySW5kZXggPSAwO1xuICAgIHRoaXMucmVuZGVyVG91clN0ZXAoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVG91clN0ZXAoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3RoaXMudG91ckluZGV4XTtcbiAgICBpZiAoIXN0ZXApIHJldHVybjtcbiAgICBsYWJCdXMuZW1pdCgnc2Z4JywgJ3BvcHVwJyk7XG5cbiAgICB0aGlzLm1vZGFsS2lja2VyLnRleHRDb250ZW50ID0gc3RlcC5raWNrZXI7XG4gICAgdGhpcy5tb2RhbFRpdGxlLnRleHRDb250ZW50ID0gc3RlcC50aXRsZTtcbiAgICB0aGlzLm1vZGFsQm9keS50ZXh0Q29udGVudCA9IHN0ZXAuYm9keTtcbiAgICB0aGlzLm1vZGFsQ2FsbG91dC50ZXh0Q29udGVudCA9IHN0ZXAuY2FsbG91dDtcblxuICAgIHRoaXMubW9kYWxBY3Rpb25zLmlubmVySFRNTCA9ICcnO1xuXG4gICAgY29uc3Qgc2tpcEJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgIHNraXBCdG4udHlwZSA9ICdidXR0b24nO1xuICAgIHNraXBCdG4uY2xhc3NOYW1lID0gJ2J0bi1zZWNvbmRhcnknO1xuICAgIHNraXBCdG4uc3R5bGUubWluSGVpZ2h0ID0gJzM4cHgnO1xuICAgIHNraXBCdG4uc3R5bGUucGFkZGluZyA9ICc2cHggMTRweCc7XG4gICAgc2tpcEJ0bi50ZXh0Q29udGVudCA9ICdTa2lwIFRvdXInO1xuICAgIHNraXBCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBsYWJCdXMuZW1pdCgnc2Z4JywgJ2NsaWNrJyk7XG4gICAgICB0aGlzLnRvdXJDb21wbGV0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnBlcnNpc3QoKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IG5leHRCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICBuZXh0QnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICBuZXh0QnRuLmNsYXNzTmFtZSA9ICdidG4tcHJpbWFyeSc7XG4gICAgbmV4dEJ0bi5zdHlsZS5taW5IZWlnaHQgPSAnMzhweCc7XG4gICAgbmV4dEJ0bi5zdHlsZS5wYWRkaW5nID0gJzZweCAxOHB4JztcbiAgICBuZXh0QnRuLnN0eWxlLmZvbnRTaXplID0gJzE0cHgnO1xuICAgIGNvbnN0IGlzTGFzdCA9IHRoaXMudG91ckluZGV4ID09PSBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxO1xuICAgIG5leHRCdG4udGV4dENvbnRlbnQgPSBpc0xhc3QgPyAnU1RBUlQgRVhQRVJJTUVOVElORycgOiAnTkVYVCBcdTIxOTInO1xuICAgIG5leHRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBsYWJCdXMuZW1pdCgnc2Z4JywgJ2NsaWNrJyk7XG4gICAgICBpZiAoaXNMYXN0KSB7XG4gICAgICAgIHRoaXMudG91ckNvbXBsZXRlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLnBlcnNpc3QoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMudG91ckluZGV4Kys7XG4gICAgICAgIHRoaXMucmVuZGVyVG91clN0ZXAoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMubW9kYWxBY3Rpb25zLmFwcGVuZChza2lwQnRuLCBuZXh0QnRuKTtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0NvbmNlcHRDYXJkKGNhcmQ6IENvbmNlcHRDYXJkKTogdm9pZCB7XG4gICAgbGFiQnVzLmVtaXQoJ3NmeCcsICdwb3B1cCcpO1xuICAgIHRoaXMubW9kYWxLaWNrZXIudGV4dENvbnRlbnQgPSBjYXJkLmtpY2tlcjtcbiAgICB0aGlzLm1vZGFsVGl0bGUudGV4dENvbnRlbnQgPSBjYXJkLnRpdGxlO1xuICAgIHRoaXMubW9kYWxCb2R5LnRleHRDb250ZW50ID0gY2FyZC5ib2R5O1xuICAgIHRoaXMubW9kYWxDYWxsb3V0LnRleHRDb250ZW50ID0gY2FyZC5jYWxsb3V0O1xuXG4gICAgdGhpcy5tb2RhbEFjdGlvbnMuaW5uZXJIVE1MID0gJyc7XG4gICAgY29uc3Qgb2tCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICBva0J0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgb2tCdG4uY2xhc3NOYW1lID0gJ2J0bi1wcmltYXJ5JztcbiAgICBva0J0bi5zdHlsZS5taW5IZWlnaHQgPSAnMzhweCc7XG4gICAgb2tCdG4uc3R5bGUucGFkZGluZyA9ICc2cHggMjBweCc7XG4gICAgb2tCdG4uc3R5bGUuZm9udFNpemUgPSAnMTRweCc7XG4gICAgb2tCdG4udGV4dENvbnRlbnQgPSAnR09UIElUISc7XG4gICAgb2tCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBsYWJCdXMuZW1pdCgnc2Z4JywgJ2NsaWNrJyk7XG4gICAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMubW9kYWxBY3Rpb25zLmFwcGVuZChva0J0bik7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5HdWlkZU1vZGFsKHRhYjogJ21pbGVzdG9uZXMnIHwgJ2dsb3NzYXJ5Jyk6IHZvaWQge1xuICAgIHRoaXMuZ3VpZGVMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGlmICh0YWIgPT09ICdtaWxlc3RvbmVzJykge1xuICAgICAgdGhpcy5ndWlkZUtpY2tlci50ZXh0Q29udGVudCA9ICdFWE9HRU9QSFlTSUNTIE1JU1NJT04gTE9HJztcbiAgICAgIHRoaXMuZ3VpZGVUaXRsZS50ZXh0Q29udGVudCA9ICc0IEVkdWNhdGlvbmFsIExhYiBHb2Fscyc7XG4gICAgICBjb25zdCBtID0gdGhpcy5sYXN0U25hcHNob3Q/Lm1pbGVzdG9uZXM7XG4gICAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgTUlMRVNUT05FX0xJU1QpIHtcbiAgICAgICAgY29uc3QgZG9uZSA9IEJvb2xlYW4obSAmJiBtW2l0ZW0ua2V5XSk7XG4gICAgICAgIGNvbnN0IHJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICByb3cuY2xhc3NOYW1lID0gYGdsb3NzYXJ5LWl0ZW0ke2RvbmUgPyAnIGRvbmUnIDogJyd9YDtcbiAgICAgICAgcm93LmlubmVySFRNTCA9IGA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktdGVybVwiPjxzcGFuPiR7aXRlbS50aXRsZX08L3NwYW4+PHNwYW4+JHtkb25lID8gJ1x1MjcxMyBDT01QTEVURScgOiAnSU4gUFJPR1JFU1MnfTwvc3Bhbj48L2Rpdj48ZGl2IGNsYXNzPVwiZ2xvc3NhcnktZGVmXCI+JHtpdGVtLmRlc2N9PC9kaXY+YDtcbiAgICAgICAgdGhpcy5ndWlkZUxpc3QuYXBwZW5kKHJvdyk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZ3VpZGVLaWNrZXIudGV4dENvbnRlbnQgPSAnUExBSU4tRU5HTElTSCBTQ0lFTkNFIEdMT1NTQVJZJztcbiAgICAgIHRoaXMuZ3VpZGVUaXRsZS50ZXh0Q29udGVudCA9ICdSb2NrZXQgJiBHcmF2aXR5IFRlcm1zJztcbiAgICAgIGZvciAoY29uc3QgY2FyZCBvZiBPYmplY3QudmFsdWVzKEdMT1NTQVJZX1RFUk1TKSkge1xuICAgICAgICBjb25zdCByb3cgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgcm93LmNsYXNzTmFtZSA9ICdnbG9zc2FyeS1pdGVtJztcbiAgICAgICAgcm93LmlubmVySFRNTCA9IGA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktdGVybVwiPjxzcGFuPiR7Y2FyZC50aXRsZX08L3NwYW4+PC9kaXY+PGRpdiBjbGFzcz1cImdsb3NzYXJ5LWRlZlwiPiR7Y2FyZC5ib2R5fTwvZGl2PmA7XG4gICAgICAgIHRoaXMuZ3VpZGVMaXN0LmFwcGVuZChyb3cpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmd1aWRlTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLGdCQUFNLElBQUksVUFBVSxpQ0FBaUM7QUFBQSxRQUN2RDtBQUVBLFlBQUksV0FBVyxJQUFJLEdBQUcsSUFBSSxXQUFXLFNBQVMsSUFBSSxHQUM5QyxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxFQUFHLFNBQVEsUUFBUSxHQUFHLElBQUksVUFBVSxRQUFRO0FBQUEsaUJBQzNELENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRSxHQUFJLFNBQVEsUUFBUSxHQUFHLEVBQUUsS0FBSyxRQUFRO0FBQUEsWUFDaEUsU0FBUSxRQUFRLEdBQUcsSUFBSSxDQUFDLFFBQVEsUUFBUSxHQUFHLEdBQUcsUUFBUTtBQUUzRCxlQUFPO0FBQUEsTUFDVDtBQVNBLGVBQVMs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O0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixtQkFBUyxlQUFlLEVBQUU7QUFBQSxRQUM1QjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixpQkFBUyxVQUFVLElBQUk7QUFBQSxNQUN6QjtBQUFBLE1BQ0EsU0FBUztBQUNQLGlCQUFTLFVBQVUsS0FBSztBQUFBLE1BQzFCO0FBQUEsTUFDQSxXQUFXO0FBQ1QsWUFBSSxTQUFTLElBQUk7QUFBQSxNQUNuQjtBQUFBLE1BQ0EsU0FBUztBQUNQLFlBQUksaUJBQWlCO0FBQ3JCLGlCQUFTLE9BQU87QUFBQSxNQUNsQjtBQUFBLE1BQ0EsY0FBYztBQUNaLGlCQUFTLGlCQUFpQixLQUFLO0FBQUEsTUFDakM7QUFBQSxNQUNBLFVBQVUsWUFBb0IsY0FBc0I7QUFDbEQsaUJBQVMsVUFBVSxFQUFFLFlBQVksY0FBYyxRQUFRLFNBQVMsQ0FBQztBQUFBLE1BQ25FO0FBQUEsTUFDQSxjQUFjLElBQWtCO0FBQzlCLGlCQUFTLGNBQWMsRUFBRTtBQUFBLE1BQzNCO0FBQUEsTUFDQSxnQkFBZ0I7QUFDZCxZQUFJLGlCQUFpQjtBQUFBLE1BQ3ZCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxPQUFLLFVBQVU7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
