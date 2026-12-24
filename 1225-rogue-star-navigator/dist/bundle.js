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

// src/game/GameController.ts
import * as THREE3 from "three";

// ../home/sandbox/node_modules/eventemitter3/index.mjs
var import_index = __toESM(require_eventemitter3(), 1);
var eventemitter3_default = import_index.default;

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

// src/data/stars.ts
var AU_PER_WORLD_UNIT = 2500;
var INNER_OORT_AU = 2e4;
var OUTER_OORT_AU = 1e5;
var MIN_EPOCH_MYR = -5;
var MAX_EPOCH_MYR = 5;
function norm(x, y, z) {
  const len = Math.hypot(x, y, z) || 1;
  return { x: x / len, y: y / len, z: z / len };
}
function makePerp(p, rawV) {
  const dot = p.x * rawV.x + p.y * rawV.y + p.z * rawV.z;
  return norm(rawV.x - dot * p.x, rawV.y - dot * p.y, rawV.z - dot * p.z);
}
function buildStar(cfg) {
  const perihelionDir = norm(cfg.pDir[0], cfg.pDir[1], cfg.pDir[2]);
  const velocityDir = makePerp(perihelionDir, norm(cfg.vDir[0], cfg.vDir[1], cfg.vDir[2]));
  const { pDir: _p, vDir: _v, ...rest } = cfg;
  return { ...rest, perihelionDir, velocityDir };
}
var ROGUE_STARS = [
  buildStar({
    id: "scholz",
    name: "Scholz's Star",
    catalogId: "WISE 0720-0846",
    spectralType: "Red + Brown Dwarf Binary (M9 + T5)",
    colorHex: "#ff4d5a",
    secondaryColorHex: "#c85a32",
    isBinary: true,
    closestEpochMyr: -0.07,
    // 70,000 years ago
    closestDistanceAU: 52e3,
    speedKmS: 82.4,
    massSolar: 0.15,
    pDir: [0.82, 0.28, 0.5],
    vDir: [-0.45, 0.35, 0.82],
    visualRadius: 1.05,
    perturbationStrength: 0.62,
    tagline: "70,000 years ago \u2014 Binary star grazed our Outer Oort Cloud!",
    description: "A tiny dim red dwarf paired with a brown dwarf orbited right through the outer Oort Cloud when early humans were alive on Earth. Because it is so faint, early humans couldn't see it without flares!",
    conceptId: "scholz_star"
  }),
  buildStar({
    id: "gliese710",
    name: "Gliese 710",
    catalogId: "HIP 89825",
    spectralType: "Orange Dwarf (K7 V)",
    colorHex: "#ff9a3c",
    closestEpochMyr: 1.29,
    // 1.29 million years in the future
    closestDistanceAU: 10600,
    speedKmS: 14.5,
    massSolar: 0.6,
    pDir: [-0.72, 0.42, -0.55],
    vDir: [0.65, 0.22, -0.72],
    visualRadius: 1.35,
    perturbationStrength: 1,
    tagline: "+1.29 Myr \u2014 Deep plunge just ~10,600 AU from our Sun!",
    description: "According to ESA Gaia spacecraft measurements, orange dwarf Gliese 710 will slice straight through the Inner Oort Cloud in 1.29 million years \u2014 shining as bright as Mars in our night sky and stirring up a major comet shower.",
    conceptId: "gliese_710"
  }),
  buildStar({
    id: "wd0810",
    name: "WD 0810-353",
    catalogId: "Gaia DR3 5544743925212648320",
    spectralType: "Hyper-Velocity White Dwarf",
    colorHex: "#7be3ff",
    closestEpochMyr: 0.029,
    // 29,000 years in the future
    closestDistanceAU: 75e3,
    speedKmS: 370,
    massSolar: 0.63,
    pDir: [-0.35, -0.62, 0.7],
    vDir: [0.85, -0.25, 0.46],
    visualRadius: 0.92,
    perturbationStrength: 0.45,
    tagline: "+29,000 years \u2014 Zipping white dwarf grazing the outer cloud.",
    description: "A dense, super-hot leftover stellar core racing through our galactic neighborhood. Its high speed limits how long its gravity tugs on Oort Cloud comets.",
    conceptId: "proper_motion"
  }),
  buildStar({
    id: "gliese208",
    name: "Gliese 208",
    catalogId: "HIP 26335",
    spectralType: "Orange-Red Dwarf (K7 V)",
    colorHex: "#ff7847",
    closestEpochMyr: -0.5,
    // 500,000 years ago
    closestDistanceAU: 38e3,
    speedKmS: 22.1,
    massSolar: 0.47,
    pDir: [0.25, -0.78, -0.57],
    vDir: [0.88, 0.35, -0.31],
    visualRadius: 1.08,
    perturbationStrength: 0.7,
    tagline: "-500,000 years \u2014 Mid-range pass through the Oort shell.",
    description: "Half a million years ago, this orange-red dwarf drifted within 38,000 AU of the Sun, gently nudging outer icy bodies onto new orbits."
  }),
  buildStar({
    id: "hip63721",
    name: "HIP 63721",
    catalogId: "Gaia DR3 3934469348",
    spectralType: "Yellow-White Star (F5 V)",
    colorHex: "#ffe885",
    closestEpochMyr: -1.35,
    closestDistanceAU: 61e3,
    speedKmS: 28.6,
    massSolar: 1.25,
    pDir: [-0.88, -0.22, 0.42],
    vDir: [0.28, 0.82, 0.5],
    visualRadius: 1.22,
    perturbationStrength: 0.68,
    tagline: "-1.35 Myr \u2014 Brighter F-type star heavier than our Sun.",
    description: "Even at 61,000 AU, a star more massive than our Sun creates a noticeable gravitational wake across the outer Oort Cloud."
  }),
  buildStar({
    id: "hd7977",
    name: "HD 7977",
    catalogId: "HIP 6379",
    spectralType: "Sun-Like Yellow Star (G3 V)",
    colorHex: "#ffd166",
    closestEpochMyr: -2.47,
    closestDistanceAU: 13200,
    speedKmS: 26.8,
    massSolar: 1.07,
    pDir: [0.55, 0.72, -0.42],
    vDir: [-0.74, 0.62, 0.25],
    visualRadius: 1.28,
    perturbationStrength: 0.92,
    tagline: "-2.47 Myr \u2014 Ancient close flyby by a Sun-like twin!",
    description: "About 2.47 million years ago, this Sun-sized star plunged deep into the Inner Oort Cloud \u2014 likely triggering one of the largest ancient comet showers in recent geological history.",
    conceptId: "gravitational_perturbation"
  }),
  buildStar({
    id: "hd102928",
    name: "HD 102928",
    catalogId: "HIP 57791",
    spectralType: "Orange Giant (K0 III)",
    colorHex: "#ffad5c",
    closestEpochMyr: 3.94,
    closestDistanceAU: 47e3,
    speedKmS: 19.4,
    massSolar: 1.85,
    pDir: [0.42, -0.36, 0.83],
    vDir: [-0.86, 0.14, 0.49],
    visualRadius: 1.48,
    perturbationStrength: 0.84,
    tagline: "+3.94 Myr \u2014 Heavy orange giant sweeping through the future.",
    description: "Nearly twice as massive as the Sun and moving slowly, HD 102928 will linger near the Oort Cloud long enough to stir distant icy comets."
  }),
  buildStar({
    id: "algol",
    name: "Algol Triple",
    catalogId: "Beta Persei",
    spectralType: "Blue-White Triple System (B8 V)",
    colorHex: "#6eb5ff",
    closestEpochMyr: -4.3,
    closestDistanceAU: 92e3,
    speedKmS: 24,
    massSolar: 5.8,
    pDir: [-0.48, 0.66, 0.58],
    vDir: [0.76, 0.62, -0.18],
    visualRadius: 1.62,
    perturbationStrength: 0.88,
    tagline: "-4.30 Myr \u2014 Heavyweight triple star with massive gravity!",
    description: "Although Algol stayed near the outer edge of the Oort Cloud, its combined mass of nearly 6 Suns created a huge gravitational tidal ripple."
  })
];
function computeStarWorldPosition(star, epochMyr) {
  const dtMyr = epochMyr - star.closestEpochMyr;
  const rMinWorld = star.closestDistanceAU / AU_PER_WORLD_UNIT;
  const effectiveSpeedWorldPerMyr = Math.min(48, Math.max(14, star.speedKmS * 0.55));
  const alongWorld = dtMyr * effectiveSpeedWorldPerMyr;
  const x = star.perihelionDir.x * rMinWorld + star.velocityDir.x * alongWorld;
  const y = star.perihelionDir.y * rMinWorld + star.velocityDir.y * alongWorld;
  const z = star.perihelionDir.z * rMinWorld + star.velocityDir.z * alongWorld;
  const realAlongAU = dtMyr * star.speedKmS * 210945;
  const distanceAU = Math.hypot(star.closestDistanceAU, realAlongAU);
  return { x, y, z, distanceAU };
}
function formatEpoch(epochMyr) {
  const abs = Math.abs(epochMyr);
  if (abs < 5e-4) return "PRESENT DAY (0 yr)";
  const sign = epochMyr > 0 ? "+" : "-";
  if (abs < 0.1) {
    const yrs = Math.round(abs * 1e6);
    return `${sign}${yrs.toLocaleString()} yr`;
  }
  return `${sign}${abs.toFixed(2)} Myr`;
}
function formatAU(au) {
  if (au >= 1e6) {
    return `${(au / 1e6).toFixed(2)}M AU`;
  }
  if (au >= 1e4) {
    return `${Math.round(au).toLocaleString()} AU`;
  }
  return `${Math.round(au).toLocaleString()} AU`;
}

// src/data/education.ts
var TUTORIAL_STEPS = [
  {
    id: "welcome",
    title: "Welcome, Gaia Astrometry Navigator!",
    body: "Stars in our Milky Way are always moving! Over millions of years, neighboring rogue stars slice near our Solar System and stir up icy comets in the Oort Cloud. Your mission: track 8 past and future flybys across -5 to +5 million years.",
    hint: 'Click "Next" to learn your observatory controls.',
    focusTarget: "scene"
  },
  {
    id: "orbit_view",
    title: "Explore the 3D Oort Cloud",
    body: "The golden Sun sits at the center, surrounded by the glowing cyan Inner Oort Cloud and blue Outer Oort Cloud\u2014a giant bubble of icy comets. Drag the 3D view to orbit and scroll or pinch to zoom.",
    hint: 'Try orbiting the 3D star map, then click "Next".',
    focusTarget: "scene"
  },
  {
    id: "trace_vector",
    title: "Step 1: Trace Scholz's Star",
    body: "Scholz's Star (selected now!) grazed our Outer Oort Cloud 70,000 years ago. Click 'Trace Vector' on the right panel (or press SPACE) to lock onto its 3D Gaia velocity path and reveal its closest approach distance.",
    hint: 'Click "Trace Vector" to lock its glowing 3D path!',
    focusTarget: "trace-btn"
  },
  {
    id: "timeline_and_mitigate",
    title: "Step 2: Scrub Time, Forecast & Dampen Waves",
    body: "Use the Timeline Scrubber at the bottom to travel from -5 Myr to +5 Myr\u2014including orange dwarf Gliese 710's dramatic +1.29 Myr plunge! When a traced star nears closest approach, click 'Forecast Pass' (F) for bonus Research Points and fire the 'Perturbation Dampener' (D) to calm comet waves before Oort Stability drops to 0%.",
    hint: 'You are ready! Click "Start Mission" to take command.',
    focusTarget: "timeline"
  }
];
var EDUCATIONAL_CONCEPTS = {
  oort_cloud: {
    id: "oort_cloud",
    title: "The Oort Cloud",
    badge: "SOLAR SYSTEM BOUNDARY",
    summary: "A vast, spherical shell of trillions of icy objects surrounding our Solar System from about 2,000 AU out to 100,000 AU. It is the home of long-period comets.",
    analogy: "If Earth were a tiny marble 1 foot from the Sun, the Outer Oort Cloud would stretch nearly 20 miles away in every direction!",
    realWorldLink: "Astronomers study comet orbits to map the Oort Cloud because its icy objects are too faint and distant to see directly."
  },
  astronomical_unit: {
    id: "astronomical_unit",
    title: "Astronomical Unit (AU)",
    badge: "SPACE MEASUREMENT",
    summary: "1 AU is the average distance between Earth and the Sun\u2014about 150 million kilometers (93 million miles).",
    analogy: "Light takes 8 minutes to travel 1 AU. At 10,000 AU (where Gliese 710 will pass), sunlight takes nearly two full months to arrive!",
    realWorldLink: "Astronomers use AU instead of miles or kilometers so Solar System distances stay easy to read and compare."
  },
  proper_motion: {
    id: "proper_motion",
    title: "3D Velocity & Proper Motion",
    badge: "GAIA ASTROMETRY",
    summary: `Stars are not fixed in the sky! By combining sideways drift ("proper motion") with toward/away speed ("radial velocity"), the Gaia spacecraft calculates each star's true 3D path.`,
    analogy: "It is like tracking an airplane from the ground\u2014knowing both how fast it moves across the sky and whether it is flying closer or farther tells you where it will be later.",
    realWorldLink: "ESA's Gaia mission has measured the 3D positions and motions of nearly 2 billion stars in our galaxy."
  },
  gravitational_perturbation: {
    id: "gravitational_perturbation",
    title: "Gravitational Perturbation",
    badge: "ORBITAL PHYSICS",
    summary: "When a rogue star passes near the Oort Cloud, its gravity gently tugs on icy comets, nudging them out of their stable orbits and sending some diving toward the inner Solar System.",
    analogy: "Imagine a speedboat passing a calm pond covered in floating leaves\u2014its wake ripples outward and pushes leaves into new paths.",
    realWorldLink: "Close stellar flybys happen roughly every few hundred thousand years and slowly refresh Earth's supply of bright long-period comets."
  },
  scholz_star: {
    id: "scholz_star",
    title: "Scholz's Star Binary (-70,000 yr)",
    badge: "HISTORIC FLYBY",
    summary: "Just 70,000 years ago\u2014when early humans lived on Earth\u2014this tiny red dwarf and brown dwarf pair passed about 52,000 AU from our Sun, slicing through the Outer Oort Cloud.",
    analogy: "Even at its closest, it was 50 times too dim for human eyes\u2014except during brief magnetic flares that might have made it twinkle faintly for minutes!",
    realWorldLink: "Discovered by astronomer Ralf-Dieter Scholz in 2013 and confirmed by 3D velocity tracing to be the closest known recent stellar visitor."
  },
  gliese_710: {
    id: "gliese_710",
    title: "Gliese 710's Future Plunge (+1.29 Myr)",
    badge: "MAJOR FUTURE FLYBY",
    summary: "In 1.29 million years, orange dwarf Gliese 710 will plunge to roughly 10,600 AU from the Sun\u2014deep inside the Inner Oort Cloud!",
    analogy: "That is about 350 times farther than Neptune, yet close enough to shine as brightly as Mars in Earth's night sky and trigger a comet shower lasting millions of years.",
    realWorldLink: "Gaia Data Release 3 refined Gliese 710's trajectory, making it the closest known future stellar encounter."
  },
  upgrades_unlocked: {
    id: "upgrades_unlocked",
    title: "Observatory Upgrades Ready!",
    badge: "ASTROMETRY TOOLS",
    summary: "You earned enough Research Points to upgrade your Gaia observatory! Open the Upgrades drawer to boost your Parallax Sensor, Perturbation Dampener, Prediction Lens, or Time-Scrub speed.",
    analogy: "Just like real space missions receive software and calibration upgrades while in orbit, better tools let you predict flybys sooner and protect the Oort Cloud more efficiently.",
    realWorldLink: "Real astrometry pipelines improve accuracy with each new Gaia Data Release (DR1, DR2, DR3, and upcoming DR4)."
  }
};
var UPGRADE_CONFIGS = [
  {
    id: "parallax",
    name: "Gaia Parallax Sensor",
    realWorldTool: "Micro-arcsecond Stellar Parallax",
    description: "Boosts star-vector scanning precision and awards +25% bonus Research Points per traced star.",
    maxLevel: 3,
    costs: [120, 240, 400],
    effectSummary: ["+25% Trace RP", "+50% Trace RP + Auto-Highlight", "+80% Trace RP + Full Deep Scan"]
  },
  {
    id: "dampener",
    name: "Perturbation Dampener",
    realWorldTool: "Gravitational Tidal Modeling",
    description: "Strengthens harmonic comet stabilization waves, restoring more Stability per pulse and lowering Energy cost.",
    maxLevel: 3,
    costs: [140, 260, 420],
    effectSummary: ["+14% Stability / 24 Energy", "+22% Stability / 20 Energy", "+30% Stability / 16 Energy"]
  },
  {
    id: "prediction",
    name: "Vector Prediction Lens",
    realWorldTool: "N-Body Orbital Integrator",
    description: "Widens the closest-approach forecast window and boosts Forecast accuracy bonus Research Points.",
    maxLevel: 3,
    costs: [130, 250, 380],
    effectSummary: ["1.5x Forecast Window + 30% Bonus", "2.2x Forecast Window + 60% Bonus", "3.0x Forecast Window + 100% Bonus"]
  },
  {
    id: "timescrub",
    name: "Time-Scrub Boost",
    realWorldTool: "Ephemeris Fast-Forward Solver",
    description: "Unlocks higher warp speeds across +/- 5 Myr and speeds up Astrometry Energy regeneration.",
    maxLevel: 3,
    costs: [110, 220, 360],
    effectSummary: ["Unlocks 6x Warp + 1.3x Energy", "Unlocks 10x Warp + 1.6x Energy", "Unlocks 16x Warp + 2.0x Energy"]
  }
];

// src/scene/SpaceScene.ts
import * as THREE2 from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

// src/shaderWarmup.ts
import * as THREE from "three";
async function warmupShaders({
  renderer,
  scene,
  camera,
  composer,
  deferredObjects = [],
  textures = []
}) {
  const savedState = [];
  const liveVisibleLights = /* @__PURE__ */ new Set();
  scene.traverseVisible((obj) => {
    if (obj instanceof THREE.Light) liveVisibleLights.add(obj);
  });
  const stagingGroup = new THREE.Group();
  stagingGroup.name = "_ShaderWarmupStaging";
  for (const obj of deferredObjects) {
    if (!obj.parent) stagingGroup.add(obj);
  }
  if (stagingGroup.children.length > 0) scene.add(stagingGroup);
  const prevTarget = renderer.getRenderTarget();
  const usesOffscreenPass = composer !== void 0 && composer.passes.filter((pass) => pass.enabled).length > 1;
  try {
    scene.traverse((obj) => {
      if (obj instanceof THREE.Light) {
        if (obj.visible && !liveVisibleLights.has(obj)) {
          savedState.push({
            obj,
            visible: obj.visible,
            frustumCulled: obj.frustumCulled
          });
          obj.visible = false;
        }
        return;
      }
      if (obj instanceof THREE.Camera) return;
      if (!obj.visible || obj.frustumCulled) {
        savedState.push({
          obj,
          visible: obj.visible,
          frustumCulled: obj.frustumCulled
        });
        obj.visible = true;
        obj.frustumCulled = false;
      }
    });
    for (const tex of textures) renderer.initTexture(tex);
    if (usesOffscreenPass && composer) {
      renderer.setRenderTarget(composer.readBuffer);
    }
    await renderer.compileAsync(scene, camera);
    if (usesOffscreenPass) renderer.setRenderTarget(prevTarget);
    if (composer) composer.render();
    else renderer.render(scene, camera);
    await new Promise((resolve) => requestAnimationFrame(() => resolve()));
  } finally {
    if (usesOffscreenPass) renderer.setRenderTarget(prevTarget);
    for (const entry of savedState) {
      entry.obj.visible = entry.visible;
      entry.obj.frustumCulled = entry.frustumCulled;
    }
    if (stagingGroup.parent) {
      for (const child of [...stagingGroup.children]) stagingGroup.remove(child);
      scene.remove(stagingGroup);
    }
  }
}

// src/scene/SpaceScene.ts
var SpaceScene = class {
  renderer;
  scene;
  camera;
  composer;
  controls;
  canvas;
  starVisuals = /* @__PURE__ */ new Map();
  hitMeshes = [];
  raycaster = new THREE2.Raycaster();
  pointerNDC = new THREE2.Vector2();
  sunCoronaMat;
  oortComets;
  cometSeeds = [];
  cometCount = 1400;
  dummy = new THREE2.Object3D();
  tmpColor = new THREE2.Color();
  baseCometColor = new THREE2.Color("#78c8ff");
  perturbedCometColor = new THREE2.Color("#ffaa44");
  dampenedCometColor = new THREE2.Color("#5ef2d6");
  gaiaGroup;
  gaiaBeamLine;
  gaiaBeamMat;
  dampenerSphere;
  dampenerMat;
  dampenerPulseTime = -1;
  cameraLerpTarget = null;
  cameraLerpPos = null;
  cameraLerpAlpha = 0;
  pointerDownPos = { x: 0, y: 0 };
  onStarClicked;
  elapsedVisualTime = 0;
  contextLost = false;
  constructor(canvas, onStarClicked) {
    this.canvas = canvas;
    this.onStarClicked = onStarClicked;
    this.renderer = new THREE2.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance"
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.outputColorSpace = THREE2.SRGBColorSpace;
    this.renderer.toneMapping = THREE2.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.scene = new THREE2.Scene();
    this.scene.fog = new THREE2.FogExp2("#040816", 22e-4);
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    this.camera = new THREE2.PerspectiveCamera(48, w / h, 0.5, 650);
    this.camera.position.set(34, 30, 56);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.minDistance = 12;
    this.controls.maxDistance = 135;
    this.controls.maxPolarAngle = Math.PI * 0.94;
    this.controls.minPolarAngle = Math.PI * 0.06;
    this.controls.target.set(0, 0, 0);
    this.composer = new EffectComposer(this.renderer);
    const renderPass = new RenderPass(this.scene, this.camera);
    const bloomPass = new UnrealBloomPass(
      new THREE2.Vector2(Math.floor(w / 2), Math.floor(h / 2)),
      0.42,
      // strength
      0.45,
      // radius
      0.85
      // high threshold for selective glow
    );
    const outputPass = new OutputPass();
    this.composer.addPass(renderPass);
    this.composer.addPass(bloomPass);
    this.composer.addPass(outputPass);
    this.gaiaGroup = new THREE2.Group();
    this.scene.add(this.gaiaGroup);
    this.setupLights();
    this.buildSpaceDome();
    this.buildBackgroundStarfield();
    this.buildSunAndSolarSystem();
    this.buildOortCloudRingsAndComets();
    this.buildGaiaBeamAndDampener();
    this.loadGaiaProbeModel();
    this.bindInputEvents();
    this.resize(w, h);
  }
  setupLights() {
    const hemi = new THREE2.HemisphereLight("#9ec5ff", "#182442", 1.4);
    this.scene.add(hemi);
    const key = new THREE2.DirectionalLight("#fff2d6", 2.2);
    key.position.set(22, 35, 20);
    this.scene.add(key);
    const rim = new THREE2.DirectionalLight("#4cc9f0", 0.9);
    rim.position.set(-28, -14, -22);
    this.scene.add(rim);
  }
  buildSpaceDome() {
    const geo = new THREE2.SphereGeometry(320, 32, 20);
    const mat = new THREE2.ShaderMaterial({
      side: THREE2.BackSide,
      depthWrite: false,
      uniforms: {
        uZenith: { value: new THREE2.Color("#040818") },
        uBand: { value: new THREE2.Color("#0d1b3d") },
        uNadir: { value: new THREE2.Color("#03050e") }
      },
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uZenith;
        uniform vec3 uBand;
        uniform vec3 uNadir;
        varying vec3 vDir;
        void main() {
          float y = vDir.y;
          float galacticBand = exp(-abs(y * 3.8 + sin(vDir.x * 3.0) * 0.35));
          vec3 base = y >= 0.0
            ? mix(uBand, uZenith, pow(clamp(y, 0.0, 1.0), 0.65))
            : mix(uBand, uNadir, pow(clamp(-y, 0.0, 1.0), 0.55));
          vec3 col = base + vec3(0.05, 0.09, 0.19) * galacticBand * 0.55;
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    const dome = new THREE2.Mesh(geo, mat);
    dome.renderOrder = -10;
    this.scene.add(dome);
  }
  buildBackgroundStarfield() {
    const count = 1200;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE2.Color("#b8d4ff"),
      new THREE2.Color("#ffffff"),
      new THREE2.Color("#ffe4b5"),
      new THREE2.Color("#9be7ff")
    ];
    for (let i = 0; i < count; i++) {
      const r = 155 + Math.random() * 145;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      const c = palette[i % palette.length];
      const bright = 0.45 + Math.random() * 0.55;
      colors[i * 3] = c.r * bright;
      colors[i * 3 + 1] = c.g * bright;
      colors[i * 3 + 2] = c.b * bright;
    }
    const geo = new THREE2.BufferGeometry();
    geo.setAttribute("position", new THREE2.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE2.BufferAttribute(colors, 3));
    const mat = new THREE2.PointsMaterial({
      size: 1.15,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false
    });
    const points = new THREE2.Points(geo, mat);
    this.scene.add(points);
  }
  buildSunAndSolarSystem() {
    const sunGeo = new THREE2.SphereGeometry(1.45, 28, 20);
    const sunMat = new THREE2.MeshBasicMaterial({
      color: new THREE2.Color("#ffdf7a").multiplyScalar(1.9)
    });
    const sunMesh = new THREE2.Mesh(sunGeo, sunMat);
    this.scene.add(sunMesh);
    const coronaGeo = new THREE2.SphereGeometry(2.35, 28, 20);
    this.sunCoronaMat = new THREE2.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE2.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE2.Color("#ffae33") }
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColor;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float fresnel = pow(max(0.0, 1.0 - abs(dot(vNormal, vViewDir))), 2.2);
          float pulse = 0.88 + 0.12 * sin(uTime * 2.4);
          gl_FragColor = vec4(uColor * 1.45 * pulse, fresnel * 0.75);
        }
      `
    });
    this.scene.add(new THREE2.Mesh(coronaGeo, this.sunCoronaMat));
    const innerRing = this.createCircleLine(3.2, "#ffd166", 0.48);
    this.scene.add(innerRing);
  }
  createCircleLine(radius, colorHex, opacity, segments = 128) {
    const pts = [];
    for (let i = 0; i < segments; i++) {
      const a = i / segments * Math.PI * 2;
      pts.push(new THREE2.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
    }
    const geo = new THREE2.BufferGeometry().setFromPoints(pts);
    const mat = new THREE2.LineBasicMaterial({
      color: new THREE2.Color(colorHex),
      transparent: true,
      opacity,
      depthWrite: false
    });
    return new THREE2.LineLoop(geo, mat);
  }
  buildOortCloudRingsAndComets() {
    const innerR = INNER_OORT_AU / AU_PER_WORLD_UNIT;
    const outerR = OUTER_OORT_AU / AU_PER_WORLD_UNIT;
    this.scene.add(this.createCircleLine(1e4 / AU_PER_WORLD_UNIT, "#ffaa44", 0.32));
    this.scene.add(this.createCircleLine(innerR, "#38e8ff", 0.65));
    this.scene.add(this.createCircleLine(5e4 / AU_PER_WORLD_UNIT, "#3a86ff", 0.25));
    this.scene.add(this.createCircleLine(outerR, "#4d7cff", 0.52));
    const innerVert = this.createCircleLine(innerR, "#38e8ff", 0.22);
    innerVert.rotation.x = Math.PI / 2;
    this.scene.add(innerVert);
    const outerVertA = this.createCircleLine(outerR, "#4d7cff", 0.16);
    outerVertA.rotation.x = Math.PI / 2;
    this.scene.add(outerVertA);
    const outerVertB = this.createCircleLine(outerR, "#4d7cff", 0.16);
    outerVertB.rotation.z = Math.PI / 2;
    this.scene.add(outerVertB);
    const spokePositions = [];
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2;
      spokePositions.push(Math.cos(a) * innerR, 0, Math.sin(a) * innerR);
      spokePositions.push(Math.cos(a) * outerR, 0, Math.sin(a) * outerR);
    }
    const spokeGeo = new THREE2.BufferGeometry();
    spokeGeo.setAttribute("position", new THREE2.Float32BufferAttribute(spokePositions, 3));
    const spokeMat = new THREE2.LineBasicMaterial({
      color: "#25427a",
      transparent: true,
      opacity: 0.28,
      depthWrite: false
    });
    this.scene.add(new THREE2.LineSegments(spokeGeo, spokeMat));
    const cometGeo = new THREE2.OctahedronGeometry(0.18, 0);
    const cometMat = new THREE2.MeshBasicMaterial({
      color: "#ffffff",
      transparent: true,
      opacity: 0.85
    });
    this.oortComets = new THREE2.InstancedMesh(cometGeo, cometMat, this.cometCount);
    this.oortComets.instanceMatrix.setUsage(THREE2.DynamicDrawUsage);
    for (let i = 0; i < this.cometCount; i++) {
      const isInner = i < this.cometCount * 0.35;
      const baseRadius = isInner ? innerR * 0.85 + Math.random() * 11 : 18 + Math.random() * (outerR - 17);
      const theta = Math.random() * Math.PI * 2;
      const u = isInner ? (Math.random() - 0.5) * 0.85 : Math.random() * 2 - 1;
      const phi = Math.acos(Math.max(-1, Math.min(1, u)));
      this.cometSeeds.push({
        baseRadius,
        theta,
        phi,
        speed: (0.04 + Math.random() * 0.08) * (Math.random() < 0.5 ? 1 : -1),
        phase: Math.random() * Math.PI * 2,
        size: 0.55 + Math.random() * 0.95
      });
      this.oortComets.setColorAt(i, this.baseCometColor);
    }
    if (this.oortComets.instanceColor) {
      this.oortComets.instanceColor.needsUpdate = true;
    }
    this.scene.add(this.oortComets);
  }
  buildGaiaBeamAndDampener() {
    const beamGeo = new THREE2.BufferGeometry().setFromPoints([
      new THREE2.Vector3(0, 0, 0),
      new THREE2.Vector3(0, 0, 10)
    ]);
    this.gaiaBeamMat = new THREE2.LineBasicMaterial({
      color: "#5ef2d6",
      transparent: true,
      opacity: 0.42,
      depthWrite: false
    });
    this.gaiaBeamLine = new THREE2.Line(beamGeo, this.gaiaBeamMat);
    this.scene.add(this.gaiaBeamLine);
    const dampGeo = new THREE2.SphereGeometry(1, 32, 20);
    this.dampenerMat = new THREE2.MeshBasicMaterial({
      color: new THREE2.Color("#4cf5d8").multiplyScalar(1.35),
      wireframe: true,
      transparent: true,
      opacity: 0,
      depthWrite: false
    });
    this.dampenerSphere = new THREE2.Mesh(dampGeo, this.dampenerMat);
    this.dampenerSphere.visible = false;
    this.scene.add(this.dampenerSphere);
  }
  loadGaiaProbeModel() {
    const loader = new GLTFLoader();
    loader.load(
      "assets/models/gaia_probe.glb",
      (gltf) => {
        const model = gltf.scene;
        const box = new THREE2.Box3().setFromObject(model);
        const size = new THREE2.Vector3();
        box.getSize(size);
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scale = 1.65 / maxDim;
        model.scale.setScalar(scale);
        this.gaiaGroup.add(model);
      },
      void 0,
      () => {
        const fallback = new THREE2.Mesh(
          new THREE2.ConeGeometry(0.55, 1.1, 8),
          new THREE2.MeshStandardMaterial({ color: "#5ef2d6", metalness: 0.6, roughness: 0.3 })
        );
        this.gaiaGroup.add(fallback);
      }
    );
  }
  initRogueStars(stars) {
    for (const star of stars) {
      const cfg = star.config;
      const color = new THREE2.Color(cfg.colorHex);
      const root = new THREE2.Group();
      const coreGeo = new THREE2.SphereGeometry(cfg.visualRadius * 0.68, 20, 16);
      const coreMat = new THREE2.MeshBasicMaterial({
        color: color.clone().multiplyScalar(1.65)
      });
      const coreMesh = new THREE2.Mesh(coreGeo, coreMat);
      root.add(coreMesh);
      const haloGeo = new THREE2.SphereGeometry(cfg.visualRadius * 1.25, 20, 16);
      const haloMat = new THREE2.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.28,
        blending: THREE2.AdditiveBlending,
        depthWrite: false
      });
      const haloMesh = new THREE2.Mesh(haloGeo, haloMat);
      root.add(haloMesh);
      let companionMesh;
      if (cfg.isBinary) {
        const compGeo = new THREE2.SphereGeometry(cfg.visualRadius * 0.38, 14, 12);
        const compMat = new THREE2.MeshBasicMaterial({
          color: new THREE2.Color(cfg.secondaryColorHex || "#c85a32").multiplyScalar(1.4)
        });
        companionMesh = new THREE2.Mesh(compGeo, compMat);
        companionMesh.position.set(cfg.visualRadius * 1.4, 0, 0);
        root.add(companionMesh);
      }
      const hitGeo = new THREE2.SphereGeometry(3.2, 10, 8);
      const hitMat = new THREE2.MeshBasicMaterial({ visible: false });
      const hitMesh = new THREE2.Mesh(hitGeo, hitMat);
      hitMesh.userData.starId = cfg.id;
      root.add(hitMesh);
      this.hitMeshes.push(hitMesh);
      const selGeo = new THREE2.RingGeometry(cfg.visualRadius * 1.55, cfg.visualRadius * 1.85, 32);
      const selMat = new THREE2.MeshBasicMaterial({
        color: "#5ef2d6",
        side: THREE2.DoubleSide,
        transparent: true,
        opacity: 0.9,
        depthWrite: false
      });
      const selectionRing = new THREE2.Mesh(selGeo, selMat);
      selectionRing.visible = false;
      root.add(selectionRing);
      const velocityArrow = new THREE2.Group();
      const shaftGeo = new THREE2.CylinderGeometry(0.08, 0.08, 3.6, 8);
      shaftGeo.translate(0, 1.8, 0);
      const coneGeo = new THREE2.ConeGeometry(0.28, 0.9, 10);
      coneGeo.translate(0, 3.9, 0);
      const arrowMat = new THREE2.MeshBasicMaterial({
        color: color.clone().lerp(new THREE2.Color("#ffffff"), 0.35),
        transparent: true,
        opacity: 0.9
      });
      velocityArrow.add(new THREE2.Mesh(shaftGeo, arrowMat));
      velocityArrow.add(new THREE2.Mesh(coneGeo, arrowMat));
      const vDir = new THREE2.Vector3(cfg.velocityDir.x, cfg.velocityDir.y, cfg.velocityDir.z).normalize();
      velocityArrow.quaternion.setFromUnitVectors(new THREE2.Vector3(0, 1, 0), vDir);
      root.add(velocityArrow);
      const rippleGeo = new THREE2.RingGeometry(1.4, 1.85, 48);
      const rippleMat = new THREE2.MeshBasicMaterial({
        color: "#ff9a3c",
        side: THREE2.DoubleSide,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE2.AdditiveBlending
      });
      const rippleRing = new THREE2.Mesh(rippleGeo, rippleMat);
      rippleRing.visible = false;
      root.add(rippleRing);
      this.scene.add(root);
      const trackPts = [];
      const steps = 40;
      for (let s = 0; s <= steps; s++) {
        const t = MIN_EPOCH_MYR + s / steps * (MAX_EPOCH_MYR - MIN_EPOCH_MYR);
        const p = computeStarWorldPosition(cfg, t);
        const v = new THREE2.Vector3(p.x, p.y, p.z);
        if (v.length() <= 115) {
          trackPts.push(v);
        }
      }
      if (trackPts.length < 2) {
        const pA = computeStarWorldPosition(cfg, cfg.closestEpochMyr - 0.8);
        const pB = computeStarWorldPosition(cfg, cfg.closestEpochMyr + 0.8);
        trackPts.push(new THREE2.Vector3(pA.x, pA.y, pA.z), new THREE2.Vector3(pB.x, pB.y, pB.z));
      }
      const trackGeo = new THREE2.BufferGeometry().setFromPoints(trackPts);
      const trackMat = new THREE2.LineBasicMaterial({
        color,
        transparent: true,
        opacity: 0.24,
        depthWrite: false
      });
      const trackLine = new THREE2.Line(trackGeo, trackMat);
      this.scene.add(trackLine);
      const pPos = computeStarWorldPosition(cfg, cfg.closestEpochMyr);
      const perihelionVec = new THREE2.Vector3(pPos.x, pPos.y, pPos.z);
      const periGeo = new THREE2.OctahedronGeometry(0.62, 0);
      const periMat = new THREE2.MeshBasicMaterial({
        color: new THREE2.Color("#5ef2d6").multiplyScalar(1.4),
        transparent: true,
        opacity: 0.9
      });
      const perihelionNode = new THREE2.Mesh(periGeo, periMat);
      perihelionNode.position.copy(perihelionVec);
      perihelionNode.visible = false;
      this.scene.add(perihelionNode);
      const pLineGeo = new THREE2.BufferGeometry().setFromPoints([
        new THREE2.Vector3(0, 0, 0),
        perihelionVec
      ]);
      const perihelionLineMat = new THREE2.LineBasicMaterial({
        color: "#5ef2d6",
        transparent: true,
        opacity: 0.45,
        depthWrite: false
      });
      const perihelionLine = new THREE2.Line(pLineGeo, perihelionLineMat);
      perihelionLine.visible = false;
      this.scene.add(perihelionLine);
      this.starVisuals.set(cfg.id, {
        id: cfg.id,
        root,
        coreMesh,
        haloMesh,
        companionMesh,
        hitMesh,
        trackLine,
        trackMat,
        velocityArrow,
        perihelionNode,
        perihelionLine,
        perihelionLineMat,
        rippleRing,
        rippleMat,
        selectionRing
      });
    }
  }
  async warmup() {
    await warmupShaders({
      renderer: this.renderer,
      scene: this.scene,
      camera: this.camera,
      composer: this.composer
    });
  }
  triggerDampenerPulse() {
    this.dampenerPulseTime = 0;
    this.dampenerSphere.visible = true;
    this.dampenerSphere.scale.setScalar(1);
    this.dampenerMat.opacity = 0.65;
  }
  focusPosition(pos, distance = 28) {
    const target = new THREE2.Vector3(pos.x, pos.y, pos.z);
    if (target.length() > 55) {
      target.setLength(55);
    }
    const dir = this.camera.position.clone().sub(this.controls.target);
    if (dir.lengthSq() < 1) dir.set(1, 0.7, 1);
    dir.normalize().multiplyScalar(distance);
    this.cameraLerpTarget = target;
    this.cameraLerpPos = target.clone().add(dir);
    this.cameraLerpAlpha = 1e-3;
  }
  resetOverviewCamera() {
    this.cameraLerpTarget = new THREE2.Vector3(0, 0, 0);
    this.cameraLerpPos = new THREE2.Vector3(34, 30, 56);
    this.cameraLerpAlpha = 1e-3;
  }
  setTopDownCamera() {
    this.cameraLerpTarget = new THREE2.Vector3(0, 0, 0);
    this.cameraLerpPos = new THREE2.Vector3(0, 86, 8);
    this.cameraLerpAlpha = 1e-3;
  }
  update(dt, stars, selectedStarId, parallaxLevel, isTitleScreen) {
    if (this.contextLost) return;
    this.elapsedVisualTime += dt;
    if (isTitleScreen) {
      const a = this.elapsedVisualTime * 0.12;
      this.camera.position.set(Math.cos(a) * 62, 26 + Math.sin(a * 0.7) * 6, Math.sin(a) * 62);
      this.controls.target.set(0, 0, 0);
    } else if (this.cameraLerpTarget && this.cameraLerpPos) {
      this.cameraLerpAlpha = Math.min(1, this.cameraLerpAlpha + dt * 2.8);
      const ease = 1 - Math.pow(1 - this.cameraLerpAlpha, 3);
      this.controls.target.lerp(this.cameraLerpTarget, ease * 0.25 + 0.08);
      this.camera.position.lerp(this.cameraLerpPos, ease * 0.25 + 0.08);
      if (this.cameraLerpAlpha >= 0.99) {
        this.cameraLerpTarget = null;
        this.cameraLerpPos = null;
      }
    }
    this.controls.update();
    this.sunCoronaMat.uniforms.uTime.value = this.elapsedVisualTime;
    const gaiaAngle = this.elapsedVisualTime * 0.35;
    this.gaiaGroup.position.set(Math.cos(gaiaAngle) * 3.2, 0.45, Math.sin(gaiaAngle) * 3.2);
    this.gaiaGroup.rotation.y = -gaiaAngle + Math.PI / 2;
    let perturberPos = null;
    let perturberStrength = 0;
    let selectedPos = new THREE2.Vector3(0, 0, 0);
    for (const st of stars) {
      const vis = this.starVisuals.get(st.config.id);
      if (!vis) continue;
      const p = st.currentPosWorld;
      vis.root.position.set(p.x, p.y, p.z);
      if (vis.companionMesh) {
        const ba = this.elapsedVisualTime * 3.2;
        const r = st.config.visualRadius * 1.45;
        vis.companionMesh.position.set(Math.cos(ba) * r, Math.sin(ba * 0.7) * 0.25, Math.sin(ba) * r);
      }
      const isSelected = st.config.id === selectedStarId;
      if (isSelected) {
        selectedPos.set(p.x, p.y, p.z);
      }
      vis.selectionRing.visible = isSelected;
      if (isSelected) {
        vis.selectionRing.quaternion.copy(this.camera.quaternion);
        const pulse = 1 + 0.1 * Math.sin(this.elapsedVisualTime * 5);
        vis.selectionRing.scale.setScalar(pulse);
      }
      vis.trackMat.opacity = st.traced ? isSelected ? 0.92 : 0.62 : isSelected ? 0.48 : 0.16;
      const showPerihelion = st.traced || parallaxLevel >= 2;
      vis.perihelionNode.visible = showPerihelion;
      vis.perihelionLine.visible = showPerihelion && (isSelected || st.forecasted);
      if (showPerihelion) {
        vis.perihelionNode.rotation.y = this.elapsedVisualTime * 1.6;
        vis.perihelionLineMat.opacity = isSelected ? 0.65 : 0.28;
      }
      if (st.perturbationActive && !st.dampened) {
        vis.rippleRing.visible = true;
        vis.rippleRing.quaternion.copy(this.camera.quaternion);
        const wave = this.elapsedVisualTime * 1.4 % 1;
        const scale = 1.2 + wave * 11.5 * st.config.perturbationStrength;
        vis.rippleRing.scale.setScalar(scale);
        vis.rippleMat.opacity = (1 - wave) * 0.72;
        if (st.config.perturbationStrength > perturberStrength) {
          perturberStrength = st.config.perturbationStrength;
          perturberPos = vis.root.position;
        }
      } else {
        vis.rippleRing.visible = false;
      }
    }
    if (!isTitleScreen && selectedPos.lengthSq() > 0.1) {
      this.gaiaBeamLine.visible = true;
      const posAttr = this.gaiaBeamLine.geometry.getAttribute("position");
      posAttr.setXYZ(0, this.gaiaGroup.position.x, this.gaiaGroup.position.y, this.gaiaGroup.position.z);
      posAttr.setXYZ(1, selectedPos.x, selectedPos.y, selectedPos.z);
      posAttr.needsUpdate = true;
      this.gaiaBeamMat.opacity = 0.28 + 0.16 * Math.sin(this.elapsedVisualTime * 4.5);
    } else {
      this.gaiaBeamLine.visible = false;
    }
    if (this.dampenerPulseTime >= 0) {
      this.dampenerPulseTime += dt;
      const duration = 1.45;
      const progress = this.dampenerPulseTime / duration;
      if (progress >= 1) {
        this.dampenerPulseTime = -1;
        this.dampenerSphere.visible = false;
      } else {
        const radius = 2 + progress * 44;
        this.dampenerSphere.scale.setScalar(radius);
        this.dampenerSphere.rotation.y += dt * 0.9;
        this.dampenerMat.opacity = (1 - progress) * 0.55;
      }
    }
    this.updateOortComets(perturberPos, perturberStrength);
    this.composer.render();
  }
  updateOortComets(perturberPos, perturberStrength) {
    const t = this.elapsedVisualTime;
    const dampActive = this.dampenerPulseTime >= 0;
    for (let i = 0; i < this.cometCount; i++) {
      const c = this.cometSeeds[i];
      const theta = c.theta + t * c.speed;
      const sinPhi = Math.sin(c.phi);
      let r = c.baseRadius;
      let cx = r * sinPhi * Math.cos(theta);
      let cy = r * Math.cos(c.phi);
      let cz = r * sinPhi * Math.sin(theta);
      let perturbFactor = 0;
      if (perturberPos) {
        const dx = cx - perturberPos.x;
        const dy = cy - perturberPos.y;
        const dz = cz - perturberPos.z;
        const distSq = dx * dx + dy * dy + dz * dz;
        if (distSq < 625) {
          perturbFactor = (1 - Math.sqrt(distSq) / 25) * perturberStrength;
          const dive = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.2 + c.phase));
          const inwardScale = 1 - perturbFactor * 0.68 * dive;
          cx *= inwardScale;
          cy *= inwardScale;
          cz *= inwardScale;
        }
      }
      this.dummy.position.set(cx, cy, cz);
      const scale = c.size * (1 + perturbFactor * 1.45);
      this.dummy.scale.setScalar(scale);
      this.dummy.updateMatrix();
      this.oortComets.setMatrixAt(i, this.dummy.matrix);
      if (dampActive) {
        this.tmpColor.copy(this.baseCometColor).lerp(this.dampenedCometColor, 0.72);
      } else if (perturbFactor > 0.08) {
        this.tmpColor.copy(this.baseCometColor).lerp(this.perturbedCometColor, Math.min(1, perturbFactor * 1.3));
      } else {
        this.tmpColor.copy(this.baseCometColor);
      }
      this.oortComets.setColorAt(i, this.tmpColor);
    }
    this.oortComets.instanceMatrix.needsUpdate = true;
    if (this.oortComets.instanceColor) {
      this.oortComets.instanceColor.needsUpdate = true;
    }
  }
  bindInputEvents() {
    this.canvas.addEventListener("pointerdown", (e) => {
      this.pointerDownPos.x = e.clientX;
      this.pointerDownPos.y = e.clientY;
      this.cameraLerpTarget = null;
      this.cameraLerpPos = null;
    });
    this.canvas.addEventListener("pointerup", (e) => {
      const moved = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      if (moved > 8) return;
      const rect = this.canvas.getBoundingClientRect();
      this.pointerNDC.x = (e.clientX - rect.left) / rect.width * 2 - 1;
      this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointerNDC, this.camera);
      const hits = this.raycaster.intersectObjects(this.hitMeshes, false);
      if (hits.length > 0) {
        const starId = hits[0].object.userData.starId;
        if (starId) {
          this.onStarClicked(starId);
        }
      }
    });
    this.canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this.contextLost = true;
    });
    this.canvas.addEventListener("webglcontextrestored", () => {
      this.contextLost = false;
    });
  }
  resize(width, height) {
    const w = Math.max(1, width);
    const h = Math.max(1, height);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
  }
};

// src/game/GameController.ts
var BASE_SPEED_STEPS = [
  { myrPerSec: 0.04, label: "0.25x" },
  { myrPerSec: 0.14, label: "1x" },
  { myrPerSec: 0.36, label: "3x" },
  { myrPerSec: 0.72, label: "6x" },
  { myrPerSec: 1.2, label: "10x" },
  { myrPerSec: 1.9, label: "16x" }
];
var GameController = class extends eventemitter3_default {
  spaceScene;
  audio;
  stars = [];
  timer = new THREE3.Timer();
  rafId = null;
  paused = false;
  audioUnlocked = false;
  audioLoaded = false;
  screen = "title";
  ready = false;
  epochMyr = -0.02;
  // Starts right near Present Day, with Scholz's Star just -0.07 Myr away!
  isPlayingTime = false;
  timeDirection = 1;
  timeSpeedIndex = 1;
  // 1x default
  stability = 100;
  energy = 100;
  researchPoints = 0;
  score = 0;
  selectedStarId = "scholz";
  sandboxMode = false;
  upgrades = {
    parallax: 0,
    dampener: 0,
    prediction: 0,
    timescrub: 0
  };
  tutorialActive = false;
  tutorialStepIndex = 0;
  activeConceptId = null;
  discoveredConcepts = /* @__PURE__ */ new Set();
  slowMo = null;
  statusBanner = null;
  statusBannerTimer = 0;
  lastAlertSoundTime = 0;
  lastScrubTickEpoch = 0;
  upgradesPopupShown = false;
  constructor(canvas) {
    super();
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: "rogue_star_nav_muted",
      defaultSfxMinGapMs: 45
    });
    for (const cfg of ROGUE_STARS) {
      const p = computeStarWorldPosition(cfg, this.epochMyr);
      this.stars.push({
        config: cfg,
        traced: false,
        forecasted: false,
        dampened: false,
        slowMoTriggered: false,
        currentPosWorld: { x: p.x, y: p.y, z: p.z },
        currentDistanceAU: p.distanceAU,
        perturbationActive: false,
        perturbationProgress: 0,
        activeThreat: 0
      });
    }
    this.spaceScene = new SpaceScene(canvas, (starId) => {
      if (this.screen === "playing") {
        this.selectStar(starId, true);
      }
    });
    this.spaceScene.initRogueStars(this.stars);
    this.bindKeyboardAndVisibility();
    this.preloadAudio();
  }
  async preloadAudio() {
    try {
      await this.audio.load({
        bgm: "assets/audio/space_ambient.mp3",
        scrub_tick: "assets/audio/sfx_scrub_tick.wav",
        ui_click: "assets/audio/sfx_ui_click.wav",
        vector_lock: "assets/audio/sfx_vector_lock.wav",
        forecast_chime: "assets/audio/sfx_forecast_chime.wav",
        closest_approach: "assets/audio/sfx_closest_approach.wav",
        comet_alert: "assets/audio/sfx_comet_alert.wav",
        dampener_pulse: "assets/audio/sfx_dampener_pulse.wav",
        upgrade_unlock: "assets/audio/sfx_upgrade_unlock.wav"
      });
      this.audioLoaded = true;
      if (this.audioUnlocked && this.screen !== "title") {
        this.audio.playBgm("bgm", { loop: true, fadeMs: 900 });
      }
    } catch {
    }
  }
  unlockAudioFromGesture() {
    if (!this.audioUnlocked) {
      this.audioUnlocked = true;
      this.audio.unlock();
      if (this.audioLoaded) {
        this.audio.playBgm("bgm", { loop: true, fadeMs: 900 });
      }
    }
  }
  async boot() {
    await this.spaceScene.warmup();
    this.ready = true;
    this.emitSnapshot();
    this.startLoop();
  }
  startLoop() {
    if (this.rafId !== null) return;
    const tick = (now) => {
      this.rafId = requestAnimationFrame(tick);
      this.timer.update(now);
      const rawDt = this.timer.getDelta();
      const dt = Math.min(Math.max(rawDt, 0), 0.05);
      if (!this.paused) {
        this.pollGamepad(dt);
        this.stepSimulation(dt);
      }
      this.spaceScene.update(
        dt,
        this.stars,
        this.selectedStarId,
        this.upgrades.parallax,
        this.screen === "title"
      );
    };
    this.rafId = requestAnimationFrame(tick);
  }
  sim(seconds) {
    const step = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0) {
      const dt = Math.min(step, remaining);
      this.stepSimulation(dt);
      remaining -= dt;
    }
    this.emitSnapshot();
  }
  pause() {
    this.paused = true;
  }
  resume() {
    this.paused = false;
  }
  startGame(skipTutorial = false) {
    this.unlockAudioFromGesture();
    this.playSfx("ui_click");
    this.screen = "playing";
    this.sandboxMode = false;
    this.epochMyr = -0.02;
    this.isPlayingTime = false;
    this.timeDirection = 1;
    this.timeSpeedIndex = 1;
    this.stability = 100;
    this.energy = 100;
    this.researchPoints = 0;
    this.score = 0;
    this.selectedStarId = "scholz";
    this.slowMo = null;
    this.activeConceptId = null;
    this.upgradesPopupShown = false;
    this.upgrades = { parallax: 0, dampener: 0, prediction: 0, timescrub: 0 };
    for (const st of this.stars) {
      st.traced = false;
      st.forecasted = false;
      st.dampened = false;
      st.slowMoTriggered = false;
      st.perturbationActive = false;
      st.perturbationProgress = 0;
      st.activeThreat = 0;
    }
    this.updateStarPositions();
    this.spaceScene.resetOverviewCamera();
    this.tutorialActive = !skipTutorial;
    this.tutorialStepIndex = 0;
    this.discoveredConcepts.add("oort_cloud");
    this.discoveredConcepts.add("astronomical_unit");
    this.showBanner("Observatory online! Trace Scholz's Star (-70,000 yr) to begin.");
    this.emitSnapshot();
  }
  enterSandboxMode() {
    this.playSfx("ui_click");
    this.screen = "playing";
    this.sandboxMode = true;
    this.stability = 100;
    this.energy = 100;
    this.showBanner("Free-Explore Sandbox active \u2014 scrub freely across +/- 5 Myr!");
    this.emitSnapshot();
  }
  getMaxSpeedIndex() {
    return Math.min(BASE_SPEED_STEPS.length - 1, 2 + this.upgrades.timescrub);
  }
  stepSimulation(dt) {
    if (this.statusBannerTimer > 0) {
      this.statusBannerTimer -= dt;
      if (this.statusBannerTimer <= 0) {
        this.statusBanner = null;
        this.emitSnapshot();
      }
    }
    if (this.screen !== "playing") {
      this.updateStarPositions();
      return;
    }
    let timeScale = 1;
    if (this.slowMo) {
      timeScale = 0.16;
      this.slowMo.remainingRealSec -= dt;
      if (this.slowMo.remainingRealSec <= 0) {
        this.slowMo = null;
        this.emitSnapshot();
      }
    }
    const modalPaused = this.activeConceptId !== null;
    if (this.isPlayingTime && !modalPaused) {
      const speedCfg = BASE_SPEED_STEPS[this.timeSpeedIndex] || BASE_SPEED_STEPS[1];
      this.epochMyr += this.timeDirection * speedCfg.myrPerSec * dt * timeScale;
      if (this.epochMyr >= MAX_EPOCH_MYR) {
        this.epochMyr = MAX_EPOCH_MYR;
        this.isPlayingTime = false;
      } else if (this.epochMyr <= MIN_EPOCH_MYR) {
        this.epochMyr = MIN_EPOCH_MYR;
        this.isPlayingTime = false;
      }
    }
    this.updateStarPositions();
    const energyRegen = (6.5 + this.upgrades.timescrub * 2.4) * dt;
    this.energy = Math.min(100, this.energy + energyRegen);
    let totalDrainPerSec = 0;
    for (const st of this.stars) {
      const dtMyr = Math.abs(this.epochMyr - st.config.closestEpochMyr);
      const perturbationWindow = 0.22;
      if (dtMyr <= perturbationWindow && !st.dampened) {
        st.perturbationActive = true;
        st.perturbationProgress = 1 - dtMyr / perturbationWindow;
        if (st.traced && !st.slowMoTriggered && dtMyr <= 0.055 && this.isPlayingTime && !this.tutorialActive) {
          st.slowMoTriggered = true;
          this.slowMo = {
            starId: st.config.id,
            starName: st.config.name,
            distanceAU: st.config.closestDistanceAU,
            epochMyr: st.config.closestEpochMyr,
            remainingRealSec: 4.5
          };
          this.selectedStarId = st.config.id;
          this.spaceScene.focusPosition(st.currentPosWorld, 24);
          this.playSfx("closest_approach");
          this.showBanner(`CLOSEST APPROACH: ${st.config.name} at ${st.config.closestDistanceAU.toLocaleString()} AU!`);
          if (st.config.conceptId) {
            this.maybeTriggerConcept(st.config.conceptId);
          }
        }
        const mitigation = st.forecasted ? 0.45 : 1;
        const drain = st.config.perturbationStrength * 4.2 * mitigation * (0.4 + 0.6 * st.perturbationProgress);
        st.activeThreat = drain;
        totalDrainPerSec += drain;
      } else {
        st.perturbationActive = false;
        st.perturbationProgress = 0;
        st.activeThreat = 0;
      }
    }
    if (!this.sandboxMode && !this.tutorialActive && !modalPaused && totalDrainPerSec > 0) {
      this.stability = Math.max(0, this.stability - totalDrainPerSec * dt);
      const nowSec = performance.now() / 1e3;
      if (nowSec - this.lastAlertSoundTime > 4.2) {
        this.lastAlertSoundTime = nowSec;
        this.playSfx("comet_alert");
      }
      if (this.stability <= 0) {
        this.stability = 0;
        this.isPlayingTime = false;
        this.screen = "gameover";
        this.emitSnapshot();
        return;
      }
    } else if (totalDrainPerSec === 0 && this.stability < 100 && !modalPaused) {
      this.stability = Math.min(100, this.stability + 0.9 * dt);
    }
    this.emitSnapshot();
  }
  updateStarPositions() {
    for (const st of this.stars) {
      const p = computeStarWorldPosition(st.config, this.epochMyr);
      st.currentPosWorld.x = p.x;
      st.currentPosWorld.y = p.y;
      st.currentPosWorld.z = p.z;
      st.currentDistanceAU = p.distanceAU;
    }
  }
  selectStar(starId, focusCamera = false) {
    const found = this.stars.find((s) => s.config.id === starId);
    if (!found) return;
    this.unlockAudioFromGesture();
    this.selectedStarId = starId;
    this.playSfx("ui_click");
    if (focusCamera) {
      this.spaceScene.focusPosition(found.currentPosWorld, 30);
    }
    this.emitSnapshot();
  }
  jumpToStar(starId) {
    const found = this.stars.find((s) => s.config.id === starId);
    if (!found) return;
    this.unlockAudioFromGesture();
    this.selectedStarId = starId;
    this.epochMyr = Math.max(MIN_EPOCH_MYR, Math.min(MAX_EPOCH_MYR, found.config.closestEpochMyr - 0.14));
    this.updateStarPositions();
    this.spaceScene.focusPosition(found.currentPosWorld, 28);
    this.playSfx("scrub_tick");
    this.showBanner(`Jumped near ${found.config.name}'s flyby (${found.config.closestEpochMyr > 0 ? "+" : ""}${found.config.closestEpochMyr} Myr).`);
    this.emitSnapshot();
  }
  getSelectedStar() {
    return this.stars.find((s) => s.config.id === this.selectedStarId) || this.stars[0];
  }
  traceSelectedStar() {
    if (this.screen !== "playing") return false;
    this.unlockAudioFromGesture();
    const st = this.getSelectedStar();
    if (st.traced) {
      this.spaceScene.focusPosition(st.currentPosWorld, 26);
      return false;
    }
    st.traced = true;
    const parallaxBonus = [1, 1.25, 1.5, 1.8][this.upgrades.parallax] ?? 1;
    const earned = Math.round(90 * parallaxBonus);
    this.researchPoints += earned;
    this.score += earned;
    this.playSfx("vector_lock");
    this.spaceScene.focusPosition(st.currentPosWorld, 28);
    this.showBanner(`Vector Locked: ${st.config.name} (+${earned} RP) \u2014 Closest: ${st.config.closestDistanceAU.toLocaleString()} AU!`);
    if (this.tutorialActive && this.tutorialStepIndex === 2) {
      this.tutorialStepIndex = 3;
    } else if (st.config.conceptId) {
      this.maybeTriggerConcept(st.config.conceptId);
    } else {
      this.maybeTriggerConcept("proper_motion");
    }
    this.checkUpgradesHint();
    this.checkVictory();
    this.emitSnapshot();
    return true;
  }
  forecastSelectedStar() {
    if (this.screen !== "playing") return false;
    this.unlockAudioFromGesture();
    const st = this.getSelectedStar();
    if (!st.traced) {
      this.showBanner("Trace this star\u2019s 3D vector first before forecasting its flyby!");
      this.playSfx("ui_click");
      return false;
    }
    if (st.forecasted) return false;
    const windowScale = [1, 1.5, 2.2, 3][this.upgrades.prediction] ?? 1;
    const allowedWindow = 0.55 * windowScale;
    const dtMyr = Math.abs(this.epochMyr - st.config.closestEpochMyr);
    if (dtMyr > allowedWindow) {
      this.showBanner(
        `Scrub closer to ${st.config.closestEpochMyr > 0 ? "+" : ""}${st.config.closestEpochMyr} Myr (or click Jump) to forecast ${st.config.name}!`
      );
      this.playSfx("ui_click");
      return false;
    }
    st.forecasted = true;
    const bonusMult = [1, 1.3, 1.6, 2][this.upgrades.prediction] ?? 1;
    const earned = Math.round(135 * bonusMult);
    this.researchPoints += earned;
    this.score += earned;
    this.energy = Math.min(100, this.energy + 22);
    this.playSfx("forecast_chime");
    this.showBanner(`Forecast Verified: ${st.config.name} (+${earned} RP, +22 Energy)!`);
    this.maybeTriggerConcept("gravitational_perturbation");
    this.checkUpgradesHint();
    this.checkVictory();
    this.emitSnapshot();
    return true;
  }
  fireDampener() {
    if (this.screen !== "playing") return false;
    this.unlockAudioFromGesture();
    const cost = [28, 24, 20, 16][this.upgrades.dampener] ?? 28;
    if (this.energy < cost) {
      this.showBanner(`Need ${cost} Astrometry Energy to fire Perturbation Dampener!`);
      this.playSfx("ui_click");
      return false;
    }
    this.energy = Math.max(0, this.energy - cost);
    const heal = [10, 14, 22, 30][this.upgrades.dampener] ?? 10;
    this.stability = Math.min(100, this.stability + heal);
    this.spaceScene.triggerDampenerPulse();
    this.playSfx("dampener_pulse");
    let calmedCount = 0;
    for (const st of this.stars) {
      if (st.perturbationActive && !st.dampened) {
        st.dampened = true;
        st.perturbationActive = false;
        st.activeThreat = 0;
        calmedCount++;
      }
    }
    if (calmedCount > 0) {
      const rp = calmedCount * 75;
      this.researchPoints += rp;
      this.score += rp;
      this.showBanner(`Comet Perturbation Wave Stabilized! (+${heal}% Stability, +${rp} RP)`);
    } else {
      this.showBanner(`Harmonic Dampener Pulse deployed (+${heal}% Oort Stability).`);
    }
    this.checkUpgradesHint();
    this.emitSnapshot();
    return true;
  }
  buyUpgrade(id) {
    const cfg = UPGRADE_CONFIGS.find((u) => u.id === id);
    if (!cfg) return false;
    const lvl = this.upgrades[id];
    if (lvl >= cfg.maxLevel) return false;
    const cost = cfg.costs[lvl];
    if (this.researchPoints < cost) return false;
    this.researchPoints -= cost;
    this.upgrades[id] = lvl + 1;
    this.playSfx("upgrade_unlock");
    this.showBanner(`Upgraded ${cfg.name} to Lv ${lvl + 1}!`);
    this.emitSnapshot();
    return true;
  }
  setEpoch(epochMyr) {
    this.unlockAudioFromGesture();
    const clamped = Math.max(MIN_EPOCH_MYR, Math.min(MAX_EPOCH_MYR, epochMyr));
    if (Math.abs(clamped - this.lastScrubTickEpoch) >= 0.18) {
      this.lastScrubTickEpoch = clamped;
      this.playSfx("scrub_tick");
    }
    this.epochMyr = clamped;
    this.updateStarPositions();
    this.emitSnapshot();
  }
  togglePlayTime() {
    this.unlockAudioFromGesture();
    this.isPlayingTime = !this.isPlayingTime;
    this.playSfx("ui_click");
    this.emitSnapshot();
  }
  setTimeDirection(dir) {
    this.unlockAudioFromGesture();
    this.timeDirection = dir;
    this.isPlayingTime = true;
    this.playSfx("ui_click");
    this.emitSnapshot();
  }
  cycleSpeed() {
    this.unlockAudioFromGesture();
    const maxIdx = this.getMaxSpeedIndex();
    this.timeSpeedIndex = (this.timeSpeedIndex + 1) % (maxIdx + 1);
    this.playSfx("ui_click");
    this.emitSnapshot();
  }
  dismissSlowMo() {
    this.slowMo = null;
    this.playSfx("ui_click");
    this.emitSnapshot();
  }
  nextTutorialStep() {
    this.playSfx("ui_click");
    if (this.tutorialStepIndex < TUTORIAL_STEPS.length - 1) {
      this.tutorialStepIndex++;
    } else {
      this.tutorialActive = false;
      this.showBanner("Mission live! Trace Scholz's Star & scrub toward Gliese 710 (+1.29 Myr).");
    }
    this.emitSnapshot();
  }
  skipTutorial() {
    this.playSfx("ui_click");
    this.tutorialActive = false;
    this.emitSnapshot();
  }
  openConcept(conceptId) {
    if (!EDUCATIONAL_CONCEPTS[conceptId]) return;
    this.discoveredConcepts.add(conceptId);
    this.activeConceptId = conceptId;
    this.playSfx("ui_click");
    this.emitSnapshot();
  }
  closeConcept() {
    this.activeConceptId = null;
    this.playSfx("ui_click");
    this.emitSnapshot();
  }
  toggleMute() {
    this.unlockAudioFromGesture();
    this.audio.toggleMute();
    this.emitSnapshot();
  }
  maybeTriggerConcept(conceptId) {
    if (this.tutorialActive) return;
    if (!this.discoveredConcepts.has(conceptId) && EDUCATIONAL_CONCEPTS[conceptId]) {
      this.discoveredConcepts.add(conceptId);
      this.activeConceptId = conceptId;
    }
  }
  checkUpgradesHint() {
    if (!this.upgradesPopupShown && this.researchPoints >= 120) {
      this.upgradesPopupShown = true;
      this.maybeTriggerConcept("upgrades_unlocked");
    }
  }
  checkVictory() {
    if (this.sandboxMode || this.screen !== "playing") return;
    const allDone = this.stars.every((s) => s.traced && s.forecasted);
    if (allDone) {
      this.isPlayingTime = false;
      this.score += Math.round(this.stability * 5);
      this.screen = "victory";
      this.playSfx("upgrade_unlock");
      this.emitSnapshot();
    }
  }
  showBanner(msg) {
    this.statusBanner = msg;
    this.statusBannerTimer = 4.2;
  }
  playSfx(key) {
    if (!this.audioUnlocked || !this.audioLoaded) return;
    this.audio.playSfx(key, { jitter: 0.04 });
  }
  bindKeyboardAndVisibility() {
    window.addEventListener("keydown", (e) => {
      if (this.screen !== "playing") return;
      if (e.code === "Space") {
        e.preventDefault();
        if (this.activeConceptId) {
          this.closeConcept();
        } else {
          this.traceSelectedStar();
        }
      } else if (e.code === "KeyF") {
        this.forecastSelectedStar();
      } else if (e.code === "KeyD") {
        this.fireDampener();
      } else if (e.code === "KeyP") {
        this.togglePlayTime();
      } else if (e.code === "ArrowRight") {
        this.setEpoch(this.epochMyr + 0.08);
      } else if (e.code === "ArrowLeft") {
        this.setEpoch(this.epochMyr - 0.08);
      } else if (e.code === "KeyR") {
        this.spaceScene.resetOverviewCamera();
      }
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        this.paused = true;
        this.audio.context?.suspend?.().catch(() => {
        });
      } else {
        this.paused = false;
        if (this.audioUnlocked && !this.audio.isMuted()) {
          this.audio.context?.resume?.().catch(() => {
          });
        }
      }
    });
  }
  pollGamepad(dt) {
    if (this.screen !== "playing" || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const pad = pads?.[0];
    if (!pad) return;
    const lx = pad.axes[0] || 0;
    if (Math.abs(lx) > 0.25) {
      this.setEpoch(this.epochMyr + lx * 0.65 * dt);
    }
  }
  getSnapshot() {
    const tracedCount = this.stars.filter((s) => s.traced).length;
    const forecastedCount = this.stars.filter((s) => s.forecasted).length;
    const dampenedCount = this.stars.filter((s) => s.dampened).length;
    const speedCfg = BASE_SPEED_STEPS[this.timeSpeedIndex] || BASE_SPEED_STEPS[1];
    return {
      screen: this.screen,
      ready: this.ready,
      epochMyr: this.epochMyr,
      isPlayingTime: this.isPlayingTime,
      timeDirection: this.timeDirection,
      timeSpeedIndex: this.timeSpeedIndex,
      timeSpeedLabel: speedCfg.label,
      stability: Math.round(this.stability),
      energy: Math.round(this.energy),
      researchPoints: this.researchPoints,
      score: this.score,
      lives: this.stability > 0 ? Math.max(1, Math.ceil(this.stability / 34)) : 0,
      selectedStarId: this.selectedStarId,
      tracedCount,
      forecastedCount,
      dampenedCount,
      totalStars: this.stars.length,
      upgrades: { ...this.upgrades },
      tutorialActive: this.tutorialActive,
      tutorialStepIndex: this.tutorialStepIndex,
      activeConceptId: this.activeConceptId,
      discoveredConcepts: Array.from(this.discoveredConcepts),
      slowMo: this.slowMo ? { ...this.slowMo } : null,
      muted: this.audio.isMuted(),
      sandboxMode: this.sandboxMode,
      statusBanner: this.statusBanner,
      player: {
        selectedStar: this.selectedStarId,
        epochMyr: Number(this.epochMyr.toFixed(3)),
        stability: Math.round(this.stability),
        energy: Math.round(this.energy)
      }
    };
  }
  emitSnapshot() {
    this.emit("state", this.getSnapshot());
  }
};

// src/ui/HudManager.ts
var HudManager = class {
  controller;
  root;
  isCoarsePointer;
  titleOverlay;
  startBtn;
  hudLayer;
  endOverlay;
  // Top bar elements
  epochValueEl;
  stabilityBarEl;
  stabilityValEl;
  energyBarEl;
  energyValEl;
  rpValEl;
  progressValEl;
  muteBtn;
  upgradesBadgeEl;
  // Left Star Rail & Right Telemetry Panel
  starRailListEl;
  starNameEl;
  starTypeEl;
  starTaglineEl;
  starDistEl;
  starClosestEl;
  starSpeedEl;
  starStatusEl;
  traceBtn;
  forecastBtn;
  dampenerBtn;
  jumpBtn;
  // Timeline Scrubber
  timelineRange;
  timelinePinsEl;
  playBtn;
  revBtn;
  fwdBtn;
  speedBtn;
  // Floating overlays
  statusBannerEl;
  slowMoCardEl;
  slowMoTitleEl;
  slowMoSubEl;
  tutorialCardEl;
  tutorialStepBadgeEl;
  tutorialTitleEl;
  tutorialBodyEl;
  tutorialHintEl;
  tutorialNextBtn;
  // Modals (Concept Astro-Card, Upgrades Drawer, Field Guide)
  conceptModalEl;
  conceptBadgeEl;
  conceptTitleEl;
  conceptSummaryEl;
  conceptAnalogyEl;
  conceptRealEl;
  upgradesModalEl;
  upgradesListEl;
  upgradesRpEl;
  guideModalEl;
  guideListEl;
  endTitleEl;
  endSubEl;
  endStatsEl;
  endSandboxBtn;
  starRailOpen = false;
  lastSnap = null;
  constructor(controller, root) {
    this.controller = controller;
    this.root = root;
    this.isCoarsePointer = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
    this.buildDOM();
    this.bindEvents();
    this.controller.on("state", (snap) => this.render(snap));
  }
  buildDOM() {
    const orbitHint = this.isCoarsePointer ? "Drag to orbit \u2022 Pinch to zoom \u2022 Tap stars to inspect" : "Drag to orbit \u2022 Scroll to zoom \u2022 Click stars or press SPACE / F / D";
    this.root.innerHTML = `
      <!-- TITLE SCREEN OVERLAY -->
      <div id="title-overlay" class="overlay-screen">
        <div class="title-card">
          <div class="title-eyebrow">ESA GAIA ASTROMETRY SIMULATION \u2022 \xB15 MILLION YEARS</div>
          <h1 class="title-heading">ROGUE STAR<br><span>NAVIGATOR</span></h1>
          <p class="title-desc">
            Track neighboring stars like <strong>Scholz's Star</strong> (-70,000 yr) and
            <strong>Gliese 710</strong> (+1.29 Myr) as they slice through our Oort Cloud.
            Trace 3D star-velocity vectors, forecast comet showers, and stabilize the Solar System!
          </p>
          <div class="title-actions">
            <button id="btn-start-mission" class="btn-primary btn-lg" data-gate="loading" disabled>
              Initializing Star Map...
            </button>
            <button id="btn-start-quick" class="btn-secondary" data-gate="loading" disabled>
              Skip Tutorial
            </button>
          </div>
          <div class="title-hint">${orbitHint}</div>
        </div>
      </div>

      <!-- ACTIVE GAMEPLAY HUD -->
      <div id="hud-layer" class="hud-layer hidden">
        <!-- TOP TELEMETRY BAR -->
        <header class="hud-top">
          <div class="hud-pill epoch-pill">
            <span class="pill-label">TIMELINE EPOCH</span>
            <span id="hud-epoch-val" class="mono-val">-20,000 yr</span>
          </div>

          <div class="hud-meters">
            <div class="meter-box" title="Oort Cloud Stability \u2014 Don't let comet waves drop this to 0%!">
              <div class="meter-head">
                <span class="pill-label">OORT STABILITY</span>
                <span id="hud-stab-val" class="mono-sm">100%</span>
              </div>
              <div class="meter-track"><div id="hud-stab-bar" class="meter-fill stab-fill"></div></div>
            </div>
            <div class="meter-box" title="Astrometry Energy \u2014 Used to fire the Perturbation Dampener">
              <div class="meter-head">
                <span class="pill-label">ENERGY</span>
                <span id="hud-energy-val" class="mono-sm">100</span>
              </div>
              <div class="meter-track"><div id="hud-energy-bar" class="meter-fill energy-fill"></div></div>
            </div>
          </div>

          <div class="hud-stats-group">
            <div class="hud-pill compact-pill">
              <span class="pill-label">RESEARCH</span>
              <span id="hud-rp-val" class="mono-val accent-gold">0 RP</span>
            </div>
            <div class="hud-pill compact-pill">
              <span class="pill-label">FORECASTS</span>
              <span id="hud-prog-val" class="mono-val accent-cyan">0 / 8</span>
            </div>
          </div>

          <div class="hud-top-actions">
            <button id="btn-toggle-rail" class="btn-icon mobile-only" title="Star List">\u2605 Stars</button>
            <button id="btn-open-upgrades" class="btn-tool">
              Upgrades <span id="upgrades-badge" class="badge-dot hidden">!</span>
            </button>
            <button id="btn-open-guide" class="btn-tool">Guide</button>
            <button id="btn-cam-reset" class="btn-icon" title="Reset 3D Camera">3D</button>
            <button id="btn-cam-top" class="btn-icon" title="Top-Down View">Top</button>
            <button id="btn-mute" class="btn-icon" title="Toggle Sound">\u{1F50A}</button>
          </div>
        </header>

        <!-- STATUS BANNER -->
        <div id="status-banner" class="status-banner hidden"></div>

        <!-- SLOW-MO VECTOR ZOOM HIGHLIGHT BANNER -->
        <div id="slowmo-card" class="slowmo-card hidden">
          <div class="slowmo-tag">SLOW-MO VECTOR ZOOM \u2022 CLOSEST APPROACH</div>
          <div id="slowmo-title" class="slowmo-title">Gliese 710</div>
          <div id="slowmo-sub" class="slowmo-sub">10,600 AU from Sun \u2022 +1.29 Myr</div>
          <button id="btn-dismiss-slowmo" class="btn-secondary btn-xs">Resume Normal Speed</button>
        </div>

        <!-- MIDDLE WORKSPACE: LEFT STAR RAIL + RIGHT TELEMETRY PANEL -->
        <div class="hud-middle">
          <aside id="star-rail" class="hud-panel star-rail">
            <div class="panel-header">
              <span>ROGUE STARS (\xB15 Myr)</span>
              <button id="btn-close-rail" class="btn-close mobile-only">\u2715</button>
            </div>
            <div id="star-rail-list" class="star-rail-list"></div>
          </aside>

          <aside id="telemetry-panel" class="hud-panel telemetry-panel">
            <div class="panel-header">
              <span id="star-name">Scholz's Star</span>
              <span id="star-status" class="status-chip">UNTRACED</span>
            </div>
            <div id="star-type" class="star-type">Red + Brown Dwarf Binary</div>
            <div id="star-tagline" class="star-tagline">70,000 years ago \u2014 Grazed our Outer Oort Cloud!</div>

            <div class="telemetry-grid">
              <div class="tele-cell">
                <span class="tele-label">LIVE DISTANCE</span>
                <span id="star-dist" class="mono-sm">52,000 AU</span>
              </div>
              <div class="tele-cell">
                <span class="tele-label">CLOSEST PASS</span>
                <span id="star-closest" class="mono-sm accent-cyan">??? AU</span>
              </div>
              <div class="tele-cell">
                <span class="tele-label">VELOCITY</span>
                <span id="star-speed" class="mono-sm">82.4 km/s</span>
              </div>
            </div>

            <div class="action-stack">
              <button id="btn-trace" class="btn-primary btn-action">
                Trace 3D Vector ${this.isCoarsePointer ? "" : "<kbd>Space</kbd>"}
              </button>
              <div class="action-row">
                <button id="btn-forecast" class="btn-accent btn-action">
                  Forecast Pass ${this.isCoarsePointer ? "" : "<kbd>F</kbd>"}
                </button>
                <button id="btn-jump" class="btn-secondary btn-action" title="Jump timeline near this star's flyby">
                  Jump to Pass
                </button>
              </div>
              <button id="btn-dampener" class="btn-warn btn-action">
                Fire Perturbation Dampener ${this.isCoarsePointer ? "" : "<kbd>D</kbd>"}
              </button>
            </div>
          </aside>
        </div>

        <!-- INTERACTIVE TUTORIAL WIZARD CARD -->
        <div id="tutorial-card" class="tutorial-card hidden">
          <div class="tut-head">
            <span id="tut-step-badge" class="tut-badge">TUTORIAL 1 / 4</span>
            <button id="btn-tut-skip" class="btn-link">Skip Tutorial</button>
          </div>
          <h3 id="tut-title" class="tut-title">Welcome!</h3>
          <p id="tut-body" class="tut-body"></p>
          <div class="tut-footer">
            <span id="tut-hint" class="tut-hint"></span>
            <button id="btn-tut-next" class="btn-primary btn-sm">Next \u2192</button>
          </div>
        </div>

        <!-- BOTTOM TIMELINE SCRUBBER -->
        <footer class="hud-bottom">
          <div class="timeline-controls">
            <button id="btn-time-rev" class="btn-icon" title="Play Backward">\u25C0</button>
            <button id="btn-time-play" class="btn-primary btn-play" title="Play / Pause">\u25B6 Play</button>
            <button id="btn-time-fwd" class="btn-icon" title="Play Forward">\u25B6</button>
            <button id="btn-time-speed" class="btn-tool mono-sm" title="Cycle Timeline Speed">1x</button>
          </div>

          <div class="timeline-track-wrap">
            <div class="timeline-scale-labels">
              <span>-5 Myr (Past)</span>
              <span>Present (0)</span>
              <span>+5 Myr (Future)</span>
            </div>
            <div class="timeline-slider-box">
              <div id="timeline-pins" class="timeline-pins"></div>
              <input
                id="timeline-range"
                type="range"
                min="${MIN_EPOCH_MYR}"
                max="${MAX_EPOCH_MYR}"
                step="0.005"
                value="-0.02"
                aria-label="Timeline Epoch in Millions of Years"
              />
            </div>
          </div>
        </footer>
      </div>

      <!-- AUTO-TRIGGERED K-12 CONCEPT ASTRO-CARD MODAL -->
      <div id="concept-modal" class="modal-backdrop hidden">
        <div class="modal-card concept-card">
          <div id="concept-badge" class="concept-badge">ASTRONOMY CONCEPT</div>
          <h2 id="concept-title" class="modal-title">The Oort Cloud</h2>
          <p id="concept-summary" class="modal-body"></p>
          <div class="analogy-box">
            <div class="analogy-label">KID-FRIENDLY SCALE & ANALOGY</div>
            <p id="concept-analogy"></p>
          </div>
          <div class="realworld-box">
            <div class="analogy-label">REAL-WORLD GAIA SCIENCE</div>
            <p id="concept-real"></p>
          </div>
          <div class="modal-actions">
            <button id="btn-concept-close" class="btn-primary">Got It! Continue</button>
          </div>
        </div>
      </div>

      <!-- UPGRADES / PERKS MODAL -->
      <div id="upgrades-modal" class="modal-backdrop hidden">
        <div class="modal-card wide-modal">
          <div class="modal-head-row">
            <div>
              <div class="concept-badge">GAIA OBSERVATORY UPGRADES</div>
              <h2 class="modal-title">Astrometry Tools & Perks</h2>
            </div>
            <div class="modal-rp-pill">
              Available: <strong id="upgrades-rp" class="accent-gold">0 RP</strong>
            </div>
          </div>
          <div id="upgrades-list" class="upgrades-grid"></div>
          <div class="modal-actions">
            <button id="btn-upgrades-close" class="btn-secondary">Close</button>
          </div>
        </div>
      </div>

      <!-- FIELD GUIDE GLOSSARY MODAL -->
      <div id="guide-modal" class="modal-backdrop hidden">
        <div class="modal-card wide-modal">
          <div class="modal-head-row">
            <div>
              <div class="concept-badge">K-12 ASTRONOMY FIELD GUIDE</div>
              <h2 class="modal-title">Discovered Concepts & Glossary</h2>
            </div>
            <button id="btn-guide-close" class="btn-close">\u2715</button>
          </div>
          <div id="guide-list" class="guide-list"></div>
          <div class="modal-actions">
            <button id="btn-guide-done" class="btn-primary">Back to Observatory</button>
          </div>
        </div>
      </div>

      <!-- VICTORY / GAMEOVER OVERLAY -->
      <div id="end-overlay" class="overlay-screen hidden">
        <div class="title-card end-card">
          <div class="title-eyebrow">GAIA ASTROMETRY MISSION REPORT</div>
          <h2 id="end-title" class="title-heading">MISSION COMPLETE!</h2>
          <p id="end-sub" class="title-desc"></p>
          <div id="end-stats" class="end-stats-grid"></div>
          <div class="title-actions">
            <button id="btn-end-replay" class="btn-primary btn-lg">Play Again</button>
            <button id="btn-end-sandbox" class="btn-secondary">Explore Sandbox</button>
          </div>
        </div>
      </div>
    `;
    this.titleOverlay = this.q("#title-overlay");
    this.startBtn = this.q("#btn-start-mission");
    this.hudLayer = this.q("#hud-layer");
    this.endOverlay = this.q("#end-overlay");
    this.epochValueEl = this.q("#hud-epoch-val");
    this.stabilityBarEl = this.q("#hud-stab-bar");
    this.stabilityValEl = this.q("#hud-stab-val");
    this.energyBarEl = this.q("#hud-energy-bar");
    this.energyValEl = this.q("#hud-energy-val");
    this.rpValEl = this.q("#hud-rp-val");
    this.progressValEl = this.q("#hud-prog-val");
    this.muteBtn = this.q("#btn-mute");
    this.upgradesBadgeEl = this.q("#upgrades-badge");
    this.starRailListEl = this.q("#star-rail-list");
    this.starNameEl = this.q("#star-name");
    this.starTypeEl = this.q("#star-type");
    this.starTaglineEl = this.q("#star-tagline");
    this.starDistEl = this.q("#star-dist");
    this.starClosestEl = this.q("#star-closest");
    this.starSpeedEl = this.q("#star-speed");
    this.starStatusEl = this.q("#star-status");
    this.traceBtn = this.q("#btn-trace");
    this.forecastBtn = this.q("#btn-forecast");
    this.dampenerBtn = this.q("#btn-dampener");
    this.jumpBtn = this.q("#btn-jump");
    this.timelineRange = this.q("#timeline-range");
    this.timelinePinsEl = this.q("#timeline-pins");
    this.playBtn = this.q("#btn-time-play");
    this.revBtn = this.q("#btn-time-rev");
    this.fwdBtn = this.q("#btn-time-fwd");
    this.speedBtn = this.q("#btn-time-speed");
    this.statusBannerEl = this.q("#status-banner");
    this.slowMoCardEl = this.q("#slowmo-card");
    this.slowMoTitleEl = this.q("#slowmo-title");
    this.slowMoSubEl = this.q("#slowmo-sub");
    this.tutorialCardEl = this.q("#tutorial-card");
    this.tutorialStepBadgeEl = this.q("#tut-step-badge");
    this.tutorialTitleEl = this.q("#tut-title");
    this.tutorialBodyEl = this.q("#tut-body");
    this.tutorialHintEl = this.q("#tut-hint");
    this.tutorialNextBtn = this.q("#btn-tut-next");
    this.conceptModalEl = this.q("#concept-modal");
    this.conceptBadgeEl = this.q("#concept-badge");
    this.conceptTitleEl = this.q("#concept-title");
    this.conceptSummaryEl = this.q("#concept-summary");
    this.conceptAnalogyEl = this.q("#concept-analogy");
    this.conceptRealEl = this.q("#concept-real");
    this.upgradesModalEl = this.q("#upgrades-modal");
    this.upgradesListEl = this.q("#upgrades-list");
    this.upgradesRpEl = this.q("#upgrades-rp");
    this.guideModalEl = this.q("#guide-modal");
    this.guideListEl = this.q("#guide-list");
    this.endTitleEl = this.q("#end-title");
    this.endSubEl = this.q("#end-sub");
    this.endStatsEl = this.q("#end-stats");
    this.endSandboxBtn = this.q("#btn-end-sandbox");
    this.buildTimelinePins();
  }
  q(sel) {
    const el = this.root.querySelector(sel);
    if (!el) throw new Error(`Missing HUD element: ${sel}`);
    return el;
  }
  buildTimelinePins() {
    this.timelinePinsEl.innerHTML = "";
    const span = MAX_EPOCH_MYR - MIN_EPOCH_MYR;
    for (const st of this.controller.stars) {
      const pct = (st.config.closestEpochMyr - MIN_EPOCH_MYR) / span * 100;
      const pin = document.createElement("span");
      pin.className = "timeline-pin";
      pin.dataset.starId = st.config.id;
      pin.style.left = `${pct}%`;
      pin.style.setProperty("--pin-color", st.config.colorHex);
      pin.title = `${st.config.name} (${st.config.closestEpochMyr > 0 ? "+" : ""}${st.config.closestEpochMyr} Myr)`;
      this.timelinePinsEl.appendChild(pin);
    }
  }
  bindEvents() {
    this.startBtn.addEventListener("click", () => this.controller.startGame(false));
    this.q("#btn-start-quick").addEventListener("click", () => this.controller.startGame(true));
    this.traceBtn.addEventListener("click", () => this.controller.traceSelectedStar());
    this.forecastBtn.addEventListener("click", () => this.controller.forecastSelectedStar());
    this.dampenerBtn.addEventListener("click", () => this.controller.fireDampener());
    this.jumpBtn.addEventListener("click", () => {
      const id = this.controller.getSelectedStar().config.id;
      this.controller.jumpToStar(id);
    });
    this.timelineRange.addEventListener("input", () => {
      this.controller.setEpoch(parseFloat(this.timelineRange.value));
    });
    this.playBtn.addEventListener("click", () => this.controller.togglePlayTime());
    this.revBtn.addEventListener("click", () => this.controller.setTimeDirection(-1));
    this.fwdBtn.addEventListener("click", () => this.controller.setTimeDirection(1));
    this.speedBtn.addEventListener("click", () => this.controller.cycleSpeed());
    this.q("#btn-cam-reset").addEventListener("click", () => {
      this.controller.spaceScene.resetOverviewCamera();
    });
    this.q("#btn-cam-top").addEventListener("click", () => {
      this.controller.spaceScene.setTopDownCamera();
    });
    this.muteBtn.addEventListener("click", () => this.controller.toggleMute());
    this.q("#btn-dismiss-slowmo").addEventListener("click", () => this.controller.dismissSlowMo());
    this.tutorialNextBtn.addEventListener("click", () => this.controller.nextTutorialStep());
    this.q("#btn-tut-skip").addEventListener("click", () => this.controller.skipTutorial());
    this.q("#btn-concept-close").addEventListener("click", () => this.controller.closeConcept());
    this.q("#btn-open-upgrades").addEventListener("click", () => {
      this.upgradesModalEl.classList.remove("hidden");
      if (this.lastSnap) this.renderUpgrades(this.lastSnap);
    });
    this.q("#btn-upgrades-close").addEventListener("click", () => {
      this.upgradesModalEl.classList.add("hidden");
    });
    this.q("#btn-open-guide").addEventListener("click", () => {
      this.guideModalEl.classList.remove("hidden");
      if (this.lastSnap) this.renderGuide(this.lastSnap);
    });
    this.q("#btn-guide-close").addEventListener("click", () => this.guideModalEl.classList.add("hidden"));
    this.q("#btn-guide-done").addEventListener("click", () => this.guideModalEl.classList.add("hidden"));
    const rail = this.q("#star-rail");
    this.q("#btn-toggle-rail").addEventListener("click", () => {
      this.starRailOpen = !this.starRailOpen;
      rail.classList.toggle("open", this.starRailOpen);
    });
    this.q("#btn-close-rail").addEventListener("click", () => {
      this.starRailOpen = false;
      rail.classList.remove("open");
    });
    this.q("#btn-end-replay").addEventListener("click", () => this.controller.startGame(true));
    this.endSandboxBtn.addEventListener("click", () => this.controller.enterSandboxMode());
  }
  render(snap) {
    this.lastSnap = snap;
    const quickBtn = this.q("#btn-start-quick");
    if (snap.ready) {
      this.startBtn.dataset.gate = "ready";
      this.startBtn.disabled = false;
      this.startBtn.textContent = "Launch Mission";
      quickBtn.dataset.gate = "ready";
      quickBtn.disabled = false;
    }
    this.titleOverlay.classList.toggle("hidden", snap.screen !== "title");
    this.hudLayer.classList.toggle("hidden", snap.screen !== "playing");
    this.endOverlay.classList.toggle("hidden", snap.screen !== "victory" && snap.screen !== "gameover");
    if (snap.screen === "victory" || snap.screen === "gameover") {
      this.renderEndScreen(snap);
      return;
    }
    if (snap.screen !== "playing") return;
    this.epochValueEl.textContent = formatEpoch(snap.epochMyr);
    this.stabilityValEl.textContent = `${snap.stability}%`;
    this.stabilityBarEl.style.width = `${snap.stability}%`;
    this.stabilityBarEl.classList.toggle("danger", snap.stability < 35);
    this.energyValEl.textContent = `${snap.energy}`;
    this.energyBarEl.style.width = `${snap.energy}%`;
    this.rpValEl.textContent = `${snap.researchPoints} RP`;
    this.progressValEl.textContent = `${snap.forecastedCount} / ${snap.totalStars}`;
    this.muteBtn.textContent = snap.muted ? "\u266A Off" : "\u266A On";
    const canBuyUpgrade = UPGRADE_CONFIGS.some((u) => {
      const lvl = snap.upgrades[u.id];
      return lvl < u.maxLevel && snap.researchPoints >= u.costs[lvl];
    });
    this.upgradesBadgeEl.classList.toggle("hidden", !canBuyUpgrade);
    if (document.activeElement !== this.timelineRange) {
      this.timelineRange.value = snap.epochMyr.toFixed(3);
    }
    this.playBtn.textContent = snap.isPlayingTime ? "\u275A\u275A Pause" : "\u25B6 Play";
    this.revBtn.classList.toggle("active", snap.isPlayingTime && snap.timeDirection === -1);
    this.fwdBtn.classList.toggle("active", snap.isPlayingTime && snap.timeDirection === 1);
    this.speedBtn.textContent = snap.timeSpeedLabel;
    this.timelinePinsEl.querySelectorAll(".timeline-pin").forEach((pin) => {
      const id = pin.dataset.starId;
      const st = this.controller.stars.find((s) => s.config.id === id);
      if (!st) return;
      pin.classList.toggle("selected", id === snap.selectedStarId);
      pin.classList.toggle("done", st.forecasted);
      pin.classList.toggle("traced", st.traced && !st.forecasted);
    });
    this.renderStarRail(snap);
    const sel = this.controller.getSelectedStar();
    this.starNameEl.textContent = sel.config.name;
    this.starNameEl.style.color = sel.config.colorHex;
    this.starTypeEl.textContent = sel.config.spectralType;
    this.starTaglineEl.textContent = sel.config.tagline;
    this.starDistEl.textContent = formatAU(sel.currentDistanceAU);
    this.starClosestEl.textContent = sel.traced || snap.upgrades.parallax >= 2 ? `${formatAU(sel.config.closestDistanceAU)} (${sel.config.closestEpochMyr > 0 ? "+" : ""}${sel.config.closestEpochMyr} Myr)` : "Trace Vector to Reveal";
    this.starSpeedEl.textContent = `${sel.config.speedKmS.toFixed(1)} km/s`;
    if (sel.forecasted) {
      this.starStatusEl.textContent = "FORECASTED";
      this.starStatusEl.className = "status-chip done";
    } else if (sel.traced) {
      this.starStatusEl.textContent = "TRACED";
      this.starStatusEl.className = "status-chip traced";
    } else {
      this.starStatusEl.textContent = "UNTRACED";
      this.starStatusEl.className = "status-chip";
    }
    this.traceBtn.disabled = sel.traced;
    this.traceBtn.textContent = sel.traced ? "\u2713 3D Vector Locked" : "Trace 3D Vector";
    this.forecastBtn.disabled = !sel.traced || sel.forecasted;
    this.forecastBtn.textContent = sel.forecasted ? "\u2713 Forecasted" : "Forecast Pass";
    const dampCost = [28, 24, 20, 16][snap.upgrades.dampener] ?? 28;
    this.dampenerBtn.disabled = snap.energy < dampCost;
    this.dampenerBtn.textContent = `Perturbation Dampener (${dampCost} EN)`;
    if (snap.statusBanner && !snap.tutorialActive) {
      this.statusBannerEl.textContent = snap.statusBanner;
      this.statusBannerEl.classList.remove("hidden");
    } else {
      this.statusBannerEl.classList.add("hidden");
    }
    if (snap.slowMo) {
      this.slowMoTitleEl.textContent = snap.slowMo.starName;
      this.slowMoSubEl.textContent = `Closest Pass: ${formatAU(snap.slowMo.distanceAU)} at ${formatEpoch(snap.slowMo.epochMyr)}`;
      this.slowMoCardEl.classList.remove("hidden");
    } else {
      this.slowMoCardEl.classList.add("hidden");
    }
    this.hudLayer.classList.toggle("tutorial-open", snap.tutorialActive);
    if (snap.tutorialActive) {
      const step = TUTORIAL_STEPS[snap.tutorialStepIndex] || TUTORIAL_STEPS[0];
      this.tutorialStepBadgeEl.textContent = `TUTORIAL ${snap.tutorialStepIndex + 1} / ${TUTORIAL_STEPS.length}`;
      this.tutorialTitleEl.textContent = step.title;
      this.tutorialBodyEl.textContent = step.body;
      this.tutorialHintEl.textContent = step.hint;
      this.tutorialNextBtn.textContent = snap.tutorialStepIndex === TUTORIAL_STEPS.length - 1 ? "Start Mission!" : "Next \u2192";
      this.tutorialCardEl.classList.remove("hidden");
    } else {
      this.tutorialCardEl.classList.add("hidden");
    }
    if (snap.activeConceptId && EDUCATIONAL_CONCEPTS[snap.activeConceptId]) {
      const c = EDUCATIONAL_CONCEPTS[snap.activeConceptId];
      this.conceptBadgeEl.textContent = c.badge;
      this.conceptTitleEl.textContent = c.title;
      this.conceptSummaryEl.textContent = c.summary;
      this.conceptAnalogyEl.textContent = c.analogy;
      this.conceptRealEl.textContent = c.realWorldLink;
      this.conceptModalEl.classList.remove("hidden");
    } else {
      this.conceptModalEl.classList.add("hidden");
    }
    if (!this.upgradesModalEl.classList.contains("hidden")) {
      this.renderUpgrades(snap);
    }
  }
  renderStarRail(snap) {
    if (this.starRailListEl.children.length !== this.controller.stars.length) {
      this.starRailListEl.innerHTML = "";
      for (const st of this.controller.stars) {
        const btn = document.createElement("button");
        btn.className = "star-rail-item";
        btn.dataset.starId = st.config.id;
        btn.innerHTML = `
          <span class="star-dot" style="background:${st.config.colorHex}; box-shadow:0 0 8px ${st.config.colorHex}"></span>
          <span class="star-rail-meta">
            <span class="star-rail-name">${st.config.name}</span>
            <span class="star-rail-epoch">${st.config.closestEpochMyr > 0 ? "+" : ""}${st.config.closestEpochMyr} Myr</span>
          </span>
          <span class="star-rail-flag"></span>
        `;
        btn.addEventListener("click", () => {
          this.controller.selectStar(st.config.id, true);
          this.starRailOpen = false;
          this.q("#star-rail").classList.remove("open");
        });
        this.starRailListEl.appendChild(btn);
      }
    }
    Array.from(this.starRailListEl.children).forEach((el) => {
      const btn = el;
      const id = btn.dataset.starId;
      const st = this.controller.stars.find((s) => s.config.id === id);
      if (!st) return;
      btn.classList.toggle("selected", id === snap.selectedStarId);
      btn.classList.toggle("alert", st.perturbationActive && !st.dampened);
      const flag = btn.querySelector(".star-rail-flag");
      if (flag) {
        flag.textContent = st.forecasted ? "\u2713" : st.traced ? "\u25CE" : "";
      }
    });
  }
  renderUpgrades(snap) {
    this.upgradesRpEl.textContent = `${snap.researchPoints} RP`;
    this.upgradesListEl.innerHTML = "";
    for (const u of UPGRADE_CONFIGS) {
      const lvl = snap.upgrades[u.id];
      const maxed = lvl >= u.maxLevel;
      const cost = maxed ? 0 : u.costs[lvl];
      const canAfford = !maxed && snap.researchPoints >= cost;
      const card = document.createElement("div");
      card.className = "upgrade-card";
      card.innerHTML = `
        <div class="upg-top">
          <span class="upg-name">${u.name}</span>
          <span class="upg-lvl">Lv ${lvl}/${u.maxLevel}</span>
        </div>
        <div class="upg-tool">Real-World Tool: ${u.realWorldTool}</div>
        <p class="upg-desc">${u.description}</p>
        <div class="upg-next">${maxed ? "MAX LEVEL REACHED" : `Next: ${u.effectSummary[lvl]}`}</div>
        <button class="btn-primary btn-sm upg-buy" ${canAfford ? "" : "disabled"}>
          ${maxed ? "Maxed" : `Upgrade (${cost} RP)`}
        </button>
      `;
      const btn = card.querySelector(".upg-buy");
      btn.addEventListener("click", () => this.controller.buyUpgrade(u.id));
      this.upgradesListEl.appendChild(card);
    }
  }
  renderGuide(snap) {
    this.guideListEl.innerHTML = "";
    for (const entry of Object.values(EDUCATIONAL_CONCEPTS)) {
      const unlocked = snap.discoveredConcepts.includes(entry.id);
      const item = document.createElement("div");
      item.className = `guide-item ${unlocked ? "" : "locked"}`;
      item.innerHTML = `
        <div class="guide-item-head">
          <span class="concept-badge">${entry.badge}</span>
          <span class="guide-status">${unlocked ? "Discovered" : "Reference"}</span>
        </div>
        <h4>${entry.title}</h4>
        <p>${entry.summary}</p>
        <p class="guide-analogy"><strong>Scale:</strong> ${entry.analogy}</p>
      `;
      this.guideListEl.appendChild(item);
    }
  }
  renderEndScreen(snap) {
    const isWin = snap.screen === "victory";
    this.endTitleEl.innerHTML = isWin ? "OORT CLOUD<br><span>STABILIZED!</span>" : "RUNAWAY<br><span>COMET SHOWER</span>";
    this.endSubEl.textContent = isWin ? "Outstanding Gaia astrometry! You traced and forecasted every rogue star flyby across 10 million years\u2014from Scholz\u2019s Star to Gliese 710\u2014and protected the Solar System." : "Unmitigated gravitational ripples stirred too many icy comets out of the Oort Cloud. Use Forecast Pass and Perturbation Dampener early during close flybys!";
    this.endStatsEl.innerHTML = `
      <div class="end-stat"><span>Final Score</span><strong>${snap.score.toLocaleString()}</strong></div>
      <div class="end-stat"><span>Stars Traced</span><strong>${snap.tracedCount} / ${snap.totalStars}</strong></div>
      <div class="end-stat"><span>Forecasts</span><strong>${snap.forecastedCount} / ${snap.totalStars}</strong></div>
      <div class="end-stat"><span>Oort Stability</span><strong>${snap.stability}%</strong></div>
    `;
    this.endSandboxBtn.classList.toggle("hidden", !isWin);
  }
};

// src/main.ts
async function bootstrap() {
  const canvas = document.getElementById("space-canvas");
  const uiRoot = document.getElementById("ui-root");
  if (!canvas || !uiRoot) {
    throw new Error("Missing #space-canvas or #ui-root");
  }
  try {
    await Promise.race([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise((resolve) => setTimeout(resolve, 600))
    ]);
  } catch {
  }
  const controller = new GameController(canvas);
  const hud = new HudManager(controller, uiRoot);
  const handle = {
    get state() {
      return controller.getSnapshot();
    },
    sim(seconds) {
      controller.sim(seconds);
    },
    pause() {
      controller.pause();
    },
    resume() {
      controller.resume();
    },
    startGame(skipTutorial = false) {
      controller.startGame(skipTutorial);
    },
    selectStar(starId) {
      controller.selectStar(starId, true);
    },
    jumpToStar(starId) {
      controller.jumpToStar(starId);
    },
    traceSelectedStar() {
      return controller.traceSelectedStar();
    },
    forecastSelectedStar() {
      return controller.forecastSelectedStar();
    },
    fireDampener() {
      return controller.fireDampener();
    },
    setEpoch(epochMyr) {
      controller.setEpoch(epochMyr);
    }
  };
  window.game = handle;
  const onResize = () => {
    controller.spaceScene.resize(window.innerWidth, window.innerHeight);
  };
  window.addEventListener("resize", onResize);
  hud.render(controller.getSnapshot());
  await controller.boot();
}
bootstrap().catch((err) => {
  console.error("Rogue Star Navigator boot error:", err);
});
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4LmpzIiwgIi4uL3NyYy9nYW1lL0dhbWVDb250cm9sbGVyLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9kYXRhL3N0YXJzLnRzIiwgIi4uL3NyYy9kYXRhL2VkdWNhdGlvbi50cyIsICIuLi9zcmMvc2NlbmUvU3BhY2VTY2VuZS50cyIsICIuLi9zcmMvc2hhZGVyV2FybXVwLnRzIiwgIi4uL3NyYy91aS9IdWRNYW5hZ2VyLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0ICogYXMgVEhSRUUgZnJvbSAndGhyZWUnO1xuaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuaW1wb3J0IHtcbiAgTUFYX0VQT0NIX01ZUixcbiAgTUlOX0VQT0NIX01ZUixcbiAgUk9HVUVfU1RBUlMsXG4gIGNvbXB1dGVTdGFyV29ybGRQb3NpdGlvbixcbn0gZnJvbSAnLi4vZGF0YS9zdGFycyc7XG5pbXBvcnQge1xuICBFRFVDQVRJT05BTF9DT05DRVBUUyxcbiAgVFVUT1JJQUxfU1RFUFMsXG4gIFVQR1JBREVfQ09ORklHUyxcbn0gZnJvbSAnLi4vZGF0YS9lZHVjYXRpb24nO1xuaW1wb3J0IHR5cGUge1xuICBHYW1lU25hcHNob3QsXG4gIFJvZ3VlU3RhclJ1bnRpbWUsXG4gIFNjcmVlblN0YXRlLFxuICBTbG93TW9IaWdobGlnaHQsXG4gIFVwZ3JhZGVJZCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgU3BhY2VTY2VuZSB9IGZyb20gJy4uL3NjZW5lL1NwYWNlU2NlbmUnO1xuXG5jb25zdCBCQVNFX1NQRUVEX1NURVBTID0gW1xuICB7IG15clBlclNlYzogMC4wNCwgbGFiZWw6ICcwLjI1eCcgfSxcbiAgeyBteXJQZXJTZWM6IDAuMTQsIGxhYmVsOiAnMXgnIH0sXG4gIHsgbXlyUGVyU2VjOiAwLjM2LCBsYWJlbDogJzN4JyB9LFxuICB7IG15clBlclNlYzogMC43MiwgbGFiZWw6ICc2eCcgfSxcbiAgeyBteXJQZXJTZWM6IDEuMiwgbGFiZWw6ICcxMHgnIH0sXG4gIHsgbXlyUGVyU2VjOiAxLjksIGxhYmVsOiAnMTZ4JyB9LFxuXTtcblxuZXhwb3J0IGNsYXNzIEdhbWVDb250cm9sbGVyIGV4dGVuZHMgRXZlbnRFbWl0dGVyIHtcbiAgcHVibGljIHJlYWRvbmx5IHNwYWNlU2NlbmU6IFNwYWNlU2NlbmU7XG4gIHB1YmxpYyByZWFkb25seSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwdWJsaWMgcmVhZG9ubHkgc3RhcnM6IFJvZ3VlU3RhclJ1bnRpbWVbXSA9IFtdO1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgdGltZXIgPSBuZXcgVEhSRUUuVGltZXIoKTtcbiAgcHJpdmF0ZSByYWZJZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgYXVkaW9VbmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIGF1ZGlvTG9hZGVkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSByZWFkeSA9IGZhbHNlO1xuICBwcml2YXRlIGVwb2NoTXlyID0gLTAuMDI7IC8vIFN0YXJ0cyByaWdodCBuZWFyIFByZXNlbnQgRGF5LCB3aXRoIFNjaG9seidzIFN0YXIganVzdCAtMC4wNyBNeXIgYXdheSFcbiAgcHJpdmF0ZSBpc1BsYXlpbmdUaW1lID0gZmFsc2U7XG4gIHByaXZhdGUgdGltZURpcmVjdGlvbjogMSB8IC0xID0gMTtcbiAgcHJpdmF0ZSB0aW1lU3BlZWRJbmRleCA9IDE7IC8vIDF4IGRlZmF1bHRcblxuICBwcml2YXRlIHN0YWJpbGl0eSA9IDEwMDtcbiAgcHJpdmF0ZSBlbmVyZ3kgPSAxMDA7XG4gIHByaXZhdGUgcmVzZWFyY2hQb2ludHMgPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzZWxlY3RlZFN0YXJJZCA9ICdzY2hvbHonO1xuICBwcml2YXRlIHNhbmRib3hNb2RlID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSB1cGdyYWRlczogUmVjb3JkPFVwZ3JhZGVJZCwgbnVtYmVyPiA9IHtcbiAgICBwYXJhbGxheDogMCxcbiAgICBkYW1wZW5lcjogMCxcbiAgICBwcmVkaWN0aW9uOiAwLFxuICAgIHRpbWVzY3J1YjogMCxcbiAgfTtcblxuICBwcml2YXRlIHR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwSW5kZXggPSAwO1xuICBwcml2YXRlIGFjdGl2ZUNvbmNlcHRJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZGlzY292ZXJlZENvbmNlcHRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgc2xvd01vOiBTbG93TW9IaWdobGlnaHQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzdGF0dXNCYW5uZXI6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHN0YXR1c0Jhbm5lclRpbWVyID0gMDtcbiAgcHJpdmF0ZSBsYXN0QWxlcnRTb3VuZFRpbWUgPSAwO1xuICBwcml2YXRlIGxhc3RTY3J1YlRpY2tFcG9jaCA9IDA7XG4gIHByaXZhdGUgdXBncmFkZXNQb3B1cFNob3duID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHN1cGVyKCk7XG5cbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdyb2d1ZV9zdGFyX25hdl9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuXG4gICAgZm9yIChjb25zdCBjZmcgb2YgUk9HVUVfU1RBUlMpIHtcbiAgICAgIGNvbnN0IHAgPSBjb21wdXRlU3RhcldvcmxkUG9zaXRpb24oY2ZnLCB0aGlzLmVwb2NoTXlyKTtcbiAgICAgIHRoaXMuc3RhcnMucHVzaCh7XG4gICAgICAgIGNvbmZpZzogY2ZnLFxuICAgICAgICB0cmFjZWQ6IGZhbHNlLFxuICAgICAgICBmb3JlY2FzdGVkOiBmYWxzZSxcbiAgICAgICAgZGFtcGVuZWQ6IGZhbHNlLFxuICAgICAgICBzbG93TW9UcmlnZ2VyZWQ6IGZhbHNlLFxuICAgICAgICBjdXJyZW50UG9zV29ybGQ6IHsgeDogcC54LCB5OiBwLnksIHo6IHAueiB9LFxuICAgICAgICBjdXJyZW50RGlzdGFuY2VBVTogcC5kaXN0YW5jZUFVLFxuICAgICAgICBwZXJ0dXJiYXRpb25BY3RpdmU6IGZhbHNlLFxuICAgICAgICBwZXJ0dXJiYXRpb25Qcm9ncmVzczogMCxcbiAgICAgICAgYWN0aXZlVGhyZWF0OiAwLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5zcGFjZVNjZW5lID0gbmV3IFNwYWNlU2NlbmUoY2FudmFzLCAoc3RhcklkKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLnNlbGVjdFN0YXIoc3RhcklkLCB0cnVlKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLnNwYWNlU2NlbmUuaW5pdFJvZ3VlU3RhcnModGhpcy5zdGFycyk7XG5cbiAgICB0aGlzLmJpbmRLZXlib2FyZEFuZFZpc2liaWxpdHkoKTtcbiAgICB0aGlzLnByZWxvYWRBdWRpbygpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBwcmVsb2FkQXVkaW8oKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9zcGFjZV9hbWJpZW50Lm1wMycsXG4gICAgICAgIHNjcnViX3RpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X3NjcnViX3RpY2sud2F2JyxcbiAgICAgICAgdWlfY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X3VpX2NsaWNrLndhdicsXG4gICAgICAgIHZlY3Rvcl9sb2NrOiAnYXNzZXRzL2F1ZGlvL3NmeF92ZWN0b3JfbG9jay53YXYnLFxuICAgICAgICBmb3JlY2FzdF9jaGltZTogJ2Fzc2V0cy9hdWRpby9zZnhfZm9yZWNhc3RfY2hpbWUud2F2JyxcbiAgICAgICAgY2xvc2VzdF9hcHByb2FjaDogJ2Fzc2V0cy9hdWRpby9zZnhfY2xvc2VzdF9hcHByb2FjaC53YXYnLFxuICAgICAgICBjb21ldF9hbGVydDogJ2Fzc2V0cy9hdWRpby9zZnhfY29tZXRfYWxlcnQud2F2JyxcbiAgICAgICAgZGFtcGVuZXJfcHVsc2U6ICdhc3NldHMvYXVkaW8vc2Z4X2RhbXBlbmVyX3B1bHNlLndhdicsXG4gICAgICAgIHVwZ3JhZGVfdW5sb2NrOiAnYXNzZXRzL2F1ZGlvL3NmeF91cGdyYWRlX3VubG9jay53YXYnLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmF1ZGlvTG9hZGVkID0gdHJ1ZTtcbiAgICAgIGlmICh0aGlzLmF1ZGlvVW5sb2NrZWQgJiYgdGhpcy5zY3JlZW4gIT09ICd0aXRsZScpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIGZhZGVNczogOTAwIH0pO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gTm9uLWZhdGFsIGluIGhlYWRsZXNzIGVudmlyb25tZW50cyB3aXRob3V0IGF1ZGlvIGRlY29kZXJzXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVubG9ja0F1ZGlvRnJvbUdlc3R1cmUoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmF1ZGlvVW5sb2NrZWQpIHtcbiAgICAgIHRoaXMuYXVkaW9VbmxvY2tlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgaWYgKHRoaXMuYXVkaW9Mb2FkZWQpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIGZhZGVNczogOTAwIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGF3YWl0IHRoaXMuc3BhY2VTY2VuZS53YXJtdXAoKTtcbiAgICB0aGlzLnJlYWR5ID0gdHJ1ZTtcbiAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICAgIHRoaXMuc3RhcnRMb29wKCk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0TG9vcCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5yYWZJZCAhPT0gbnVsbCkgcmV0dXJuO1xuICAgIGNvbnN0IHRpY2sgPSAobm93OiBudW1iZXIpID0+IHtcbiAgICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gICAgICB0aGlzLnRpbWVyLnVwZGF0ZShub3cpO1xuICAgICAgY29uc3QgcmF3RHQgPSB0aGlzLnRpbWVyLmdldERlbHRhKCk7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKE1hdGgubWF4KHJhd0R0LCAwKSwgMC4wNSk7XG5cbiAgICAgIGlmICghdGhpcy5wYXVzZWQpIHtcbiAgICAgICAgdGhpcy5wb2xsR2FtZXBhZChkdCk7XG4gICAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnNwYWNlU2NlbmUudXBkYXRlKFxuICAgICAgICBkdCxcbiAgICAgICAgdGhpcy5zdGFycyxcbiAgICAgICAgdGhpcy5zZWxlY3RlZFN0YXJJZCxcbiAgICAgICAgdGhpcy51cGdyYWRlcy5wYXJhbGxheCxcbiAgICAgICAgdGhpcy5zY3JlZW4gPT09ICd0aXRsZSdcbiAgICAgICk7XG4gICAgfTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICB9XG5cbiAgcHVibGljIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwID0gMSAvIDYwO1xuICAgIGxldCByZW1haW5pbmcgPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICB3aGlsZSAocmVtYWluaW5nID4gMCkge1xuICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbihzdGVwLCByZW1haW5pbmcpO1xuICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICByZW1haW5pbmcgLT0gZHQ7XG4gICAgfVxuICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gIH1cblxuICBwdWJsaWMgcGF1c2UoKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICB9XG5cbiAgcHVibGljIHJlc3VtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZShza2lwVHV0b3JpYWwgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQXVkaW9Gcm9tR2VzdHVyZSgpO1xuICAgIHRoaXMucGxheVNmeCgndWlfY2xpY2snKTtcblxuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2FuZGJveE1vZGUgPSBmYWxzZTtcbiAgICB0aGlzLmVwb2NoTXlyID0gLTAuMDI7XG4gICAgdGhpcy5pc1BsYXlpbmdUaW1lID0gZmFsc2U7XG4gICAgdGhpcy50aW1lRGlyZWN0aW9uID0gMTtcbiAgICB0aGlzLnRpbWVTcGVlZEluZGV4ID0gMTtcbiAgICB0aGlzLnN0YWJpbGl0eSA9IDEwMDtcbiAgICB0aGlzLmVuZXJneSA9IDEwMDtcbiAgICB0aGlzLnJlc2VhcmNoUG9pbnRzID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnNlbGVjdGVkU3RhcklkID0gJ3NjaG9seic7XG4gICAgdGhpcy5zbG93TW8gPSBudWxsO1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdElkID0gbnVsbDtcbiAgICB0aGlzLnVwZ3JhZGVzUG9wdXBTaG93biA9IGZhbHNlO1xuICAgIHRoaXMudXBncmFkZXMgPSB7IHBhcmFsbGF4OiAwLCBkYW1wZW5lcjogMCwgcHJlZGljdGlvbjogMCwgdGltZXNjcnViOiAwIH07XG5cbiAgICBmb3IgKGNvbnN0IHN0IG9mIHRoaXMuc3RhcnMpIHtcbiAgICAgIHN0LnRyYWNlZCA9IGZhbHNlO1xuICAgICAgc3QuZm9yZWNhc3RlZCA9IGZhbHNlO1xuICAgICAgc3QuZGFtcGVuZWQgPSBmYWxzZTtcbiAgICAgIHN0LnNsb3dNb1RyaWdnZXJlZCA9IGZhbHNlO1xuICAgICAgc3QucGVydHVyYmF0aW9uQWN0aXZlID0gZmFsc2U7XG4gICAgICBzdC5wZXJ0dXJiYXRpb25Qcm9ncmVzcyA9IDA7XG4gICAgICBzdC5hY3RpdmVUaHJlYXQgPSAwO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlU3RhclBvc2l0aW9ucygpO1xuICAgIHRoaXMuc3BhY2VTY2VuZS5yZXNldE92ZXJ2aWV3Q2FtZXJhKCk7XG5cbiAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gIXNraXBUdXRvcmlhbDtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcEluZGV4ID0gMDtcbiAgICB0aGlzLmRpc2NvdmVyZWRDb25jZXB0cy5hZGQoJ29vcnRfY2xvdWQnKTtcbiAgICB0aGlzLmRpc2NvdmVyZWRDb25jZXB0cy5hZGQoJ2FzdHJvbm9taWNhbF91bml0Jyk7XG5cbiAgICB0aGlzLnNob3dCYW5uZXIoXCJPYnNlcnZhdG9yeSBvbmxpbmUhIFRyYWNlIFNjaG9seidzIFN0YXIgKC03MCwwMDAgeXIpIHRvIGJlZ2luLlwiKTtcbiAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICB9XG5cbiAgcHVibGljIGVudGVyU2FuZGJveE1vZGUoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2FuZGJveE1vZGUgPSB0cnVlO1xuICAgIHRoaXMuc3RhYmlsaXR5ID0gMTAwO1xuICAgIHRoaXMuZW5lcmd5ID0gMTAwO1xuICAgIHRoaXMuc2hvd0Jhbm5lcignRnJlZS1FeHBsb3JlIFNhbmRib3ggYWN0aXZlIFx1MjAxNCBzY3J1YiBmcmVlbHkgYWNyb3NzICsvLSA1IE15ciEnKTtcbiAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICB9XG5cbiAgcHVibGljIGdldE1heFNwZWVkSW5kZXgoKTogbnVtYmVyIHtcbiAgICAvLyBCYXNlIHVubG9ja3MgMC4yNXgsIDF4LCAzeCAoaW5kaWNlcyAwLi4yKTsgVGltZS1TY3J1YiBCb29zdCB1bmxvY2tzIDZ4LCAxMHgsIDE2eCAoaW5kaWNlcyAzLi41KVxuICAgIHJldHVybiBNYXRoLm1pbihCQVNFX1NQRUVEX1NURVBTLmxlbmd0aCAtIDEsIDIgKyB0aGlzLnVwZ3JhZGVzLnRpbWVzY3J1Yik7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXR1c0Jhbm5lclRpbWVyID4gMCkge1xuICAgICAgdGhpcy5zdGF0dXNCYW5uZXJUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnN0YXR1c0Jhbm5lclRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5zdGF0dXNCYW5uZXIgPSBudWxsO1xuICAgICAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnVwZGF0ZVN0YXJQb3NpdGlvbnMoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBTbG93LU1vIFZlY3RvciBab29tIHRpbWVyXG4gICAgbGV0IHRpbWVTY2FsZSA9IDEuMDtcbiAgICBpZiAodGhpcy5zbG93TW8pIHtcbiAgICAgIHRpbWVTY2FsZSA9IDAuMTY7XG4gICAgICB0aGlzLnNsb3dNby5yZW1haW5pbmdSZWFsU2VjIC09IGR0O1xuICAgICAgaWYgKHRoaXMuc2xvd01vLnJlbWFpbmluZ1JlYWxTZWMgPD0gMCkge1xuICAgICAgICB0aGlzLnNsb3dNbyA9IG51bGw7XG4gICAgICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQWR2YW5jZSB0aW1lbGluZSBpZiBwbGF5aW5nIGFuZCBubyBibG9ja2luZyBtb2RhbC9jb25jZXB0IGlzIG9wZW5cbiAgICBjb25zdCBtb2RhbFBhdXNlZCA9IHRoaXMuYWN0aXZlQ29uY2VwdElkICE9PSBudWxsO1xuICAgIGlmICh0aGlzLmlzUGxheWluZ1RpbWUgJiYgIW1vZGFsUGF1c2VkKSB7XG4gICAgICBjb25zdCBzcGVlZENmZyA9IEJBU0VfU1BFRURfU1RFUFNbdGhpcy50aW1lU3BlZWRJbmRleF0gfHwgQkFTRV9TUEVFRF9TVEVQU1sxXTtcbiAgICAgIHRoaXMuZXBvY2hNeXIgKz0gdGhpcy50aW1lRGlyZWN0aW9uICogc3BlZWRDZmcubXlyUGVyU2VjICogZHQgKiB0aW1lU2NhbGU7XG4gICAgICBpZiAodGhpcy5lcG9jaE15ciA+PSBNQVhfRVBPQ0hfTVlSKSB7XG4gICAgICAgIHRoaXMuZXBvY2hNeXIgPSBNQVhfRVBPQ0hfTVlSO1xuICAgICAgICB0aGlzLmlzUGxheWluZ1RpbWUgPSBmYWxzZTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5lcG9jaE15ciA8PSBNSU5fRVBPQ0hfTVlSKSB7XG4gICAgICAgIHRoaXMuZXBvY2hNeXIgPSBNSU5fRVBPQ0hfTVlSO1xuICAgICAgICB0aGlzLmlzUGxheWluZ1RpbWUgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZVN0YXJQb3NpdGlvbnMoKTtcblxuICAgIC8vIEVuZXJneSByZWdlbmVyYXRpb24gKGJvb3N0ZWQgYnkgVGltZS1TY3J1YiB1cGdyYWRlKVxuICAgIGNvbnN0IGVuZXJneVJlZ2VuID0gKDYuNSArIHRoaXMudXBncmFkZXMudGltZXNjcnViICogMi40KSAqIGR0O1xuICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5taW4oMTAwLCB0aGlzLmVuZXJneSArIGVuZXJneVJlZ2VuKTtcblxuICAgIC8vIEV2YWx1YXRlIE9vcnQgQ2xvdWQgY29tZXQgcGVydHVyYmF0aW9ucyAmIGNsb3Nlc3QtYXBwcm9hY2ggc2xvdy1tbyBoaWdobGlnaHRzXG4gICAgbGV0IHRvdGFsRHJhaW5QZXJTZWMgPSAwO1xuICAgIGZvciAoY29uc3Qgc3Qgb2YgdGhpcy5zdGFycykge1xuICAgICAgY29uc3QgZHRNeXIgPSBNYXRoLmFicyh0aGlzLmVwb2NoTXlyIC0gc3QuY29uZmlnLmNsb3Nlc3RFcG9jaE15cik7XG4gICAgICBjb25zdCBwZXJ0dXJiYXRpb25XaW5kb3cgPSAwLjIyOyAvLyArLy0gMjIwLDAwMCB5ZWFycyBhcm91bmQgY2xvc2VzdCBhcHByb2FjaFxuXG4gICAgICBpZiAoZHRNeXIgPD0gcGVydHVyYmF0aW9uV2luZG93ICYmICFzdC5kYW1wZW5lZCkge1xuICAgICAgICBzdC5wZXJ0dXJiYXRpb25BY3RpdmUgPSB0cnVlO1xuICAgICAgICBzdC5wZXJ0dXJiYXRpb25Qcm9ncmVzcyA9IDEgLSBkdE15ciAvIHBlcnR1cmJhdGlvbldpbmRvdztcblxuICAgICAgICAvLyBUcmlnZ2VyIGRyYW1hdGljIFNsb3ctTW8gVmVjdG9yIFpvb20gSGlnaGxpZ2h0IG9uIGZpcnN0IGNsb3NlIHBhc3Mgb2YgYSB0cmFjZWQgc3RhciFcbiAgICAgICAgaWYgKFxuICAgICAgICAgIHN0LnRyYWNlZCAmJlxuICAgICAgICAgICFzdC5zbG93TW9UcmlnZ2VyZWQgJiZcbiAgICAgICAgICBkdE15ciA8PSAwLjA1NSAmJlxuICAgICAgICAgIHRoaXMuaXNQbGF5aW5nVGltZSAmJlxuICAgICAgICAgICF0aGlzLnR1dG9yaWFsQWN0aXZlXG4gICAgICAgICkge1xuICAgICAgICAgIHN0LnNsb3dNb1RyaWdnZXJlZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5zbG93TW8gPSB7XG4gICAgICAgICAgICBzdGFySWQ6IHN0LmNvbmZpZy5pZCxcbiAgICAgICAgICAgIHN0YXJOYW1lOiBzdC5jb25maWcubmFtZSxcbiAgICAgICAgICAgIGRpc3RhbmNlQVU6IHN0LmNvbmZpZy5jbG9zZXN0RGlzdGFuY2VBVSxcbiAgICAgICAgICAgIGVwb2NoTXlyOiBzdC5jb25maWcuY2xvc2VzdEVwb2NoTXlyLFxuICAgICAgICAgICAgcmVtYWluaW5nUmVhbFNlYzogNC41LFxuICAgICAgICAgIH07XG4gICAgICAgICAgdGhpcy5zZWxlY3RlZFN0YXJJZCA9IHN0LmNvbmZpZy5pZDtcbiAgICAgICAgICB0aGlzLnNwYWNlU2NlbmUuZm9jdXNQb3NpdGlvbihzdC5jdXJyZW50UG9zV29ybGQsIDI0KTtcbiAgICAgICAgICB0aGlzLnBsYXlTZngoJ2Nsb3Nlc3RfYXBwcm9hY2gnKTtcbiAgICAgICAgICB0aGlzLnNob3dCYW5uZXIoYENMT1NFU1QgQVBQUk9BQ0g6ICR7c3QuY29uZmlnLm5hbWV9IGF0ICR7c3QuY29uZmlnLmNsb3Nlc3REaXN0YW5jZUFVLnRvTG9jYWxlU3RyaW5nKCl9IEFVIWApO1xuICAgICAgICAgIGlmIChzdC5jb25maWcuY29uY2VwdElkKSB7XG4gICAgICAgICAgICB0aGlzLm1heWJlVHJpZ2dlckNvbmNlcHQoc3QuY29uZmlnLmNvbmNlcHRJZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gRm9yZWNhc3RlZCBzdGFycyByZWR1Y2UgaW5jb21pbmcgcGVydHVyYmF0aW9uIGRhbWFnZSBieSA1NSUhXG4gICAgICAgIGNvbnN0IG1pdGlnYXRpb24gPSBzdC5mb3JlY2FzdGVkID8gMC40NSA6IDEuMDtcbiAgICAgICAgY29uc3QgZHJhaW4gPSBzdC5jb25maWcucGVydHVyYmF0aW9uU3RyZW5ndGggKiA0LjIgKiBtaXRpZ2F0aW9uICogKDAuNCArIDAuNiAqIHN0LnBlcnR1cmJhdGlvblByb2dyZXNzKTtcbiAgICAgICAgc3QuYWN0aXZlVGhyZWF0ID0gZHJhaW47XG4gICAgICAgIHRvdGFsRHJhaW5QZXJTZWMgKz0gZHJhaW47XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzdC5wZXJ0dXJiYXRpb25BY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgc3QucGVydHVyYmF0aW9uUHJvZ3Jlc3MgPSAwO1xuICAgICAgICBzdC5hY3RpdmVUaHJlYXQgPSAwO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICghdGhpcy5zYW5kYm94TW9kZSAmJiAhdGhpcy50dXRvcmlhbEFjdGl2ZSAmJiAhbW9kYWxQYXVzZWQgJiYgdG90YWxEcmFpblBlclNlYyA+IDApIHtcbiAgICAgIHRoaXMuc3RhYmlsaXR5ID0gTWF0aC5tYXgoMCwgdGhpcy5zdGFiaWxpdHkgLSB0b3RhbERyYWluUGVyU2VjICogZHQpO1xuICAgICAgY29uc3Qgbm93U2VjID0gcGVyZm9ybWFuY2Uubm93KCkgLyAxMDAwO1xuICAgICAgaWYgKG5vd1NlYyAtIHRoaXMubGFzdEFsZXJ0U291bmRUaW1lID4gNC4yKSB7XG4gICAgICAgIHRoaXMubGFzdEFsZXJ0U291bmRUaW1lID0gbm93U2VjO1xuICAgICAgICB0aGlzLnBsYXlTZngoJ2NvbWV0X2FsZXJ0Jyk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zdGFiaWxpdHkgPD0gMCkge1xuICAgICAgICB0aGlzLnN0YWJpbGl0eSA9IDA7XG4gICAgICAgIHRoaXMuaXNQbGF5aW5nVGltZSA9IGZhbHNlO1xuICAgICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRvdGFsRHJhaW5QZXJTZWMgPT09IDAgJiYgdGhpcy5zdGFiaWxpdHkgPCAxMDAgJiYgIW1vZGFsUGF1c2VkKSB7XG4gICAgICAvLyBHZW50bGUgbmF0dXJhbCByZWNvdmVyeSB3aGVuIE9vcnQgQ2xvdWQgaXMgY2FsbVxuICAgICAgdGhpcy5zdGFiaWxpdHkgPSBNYXRoLm1pbigxMDAsIHRoaXMuc3RhYmlsaXR5ICsgMC45ICogZHQpO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVN0YXJQb3NpdGlvbnMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBzdCBvZiB0aGlzLnN0YXJzKSB7XG4gICAgICBjb25zdCBwID0gY29tcHV0ZVN0YXJXb3JsZFBvc2l0aW9uKHN0LmNvbmZpZywgdGhpcy5lcG9jaE15cik7XG4gICAgICBzdC5jdXJyZW50UG9zV29ybGQueCA9IHAueDtcbiAgICAgIHN0LmN1cnJlbnRQb3NXb3JsZC55ID0gcC55O1xuICAgICAgc3QuY3VycmVudFBvc1dvcmxkLnogPSBwLno7XG4gICAgICBzdC5jdXJyZW50RGlzdGFuY2VBVSA9IHAuZGlzdGFuY2VBVTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0U3RhcihzdGFySWQ6IHN0cmluZywgZm9jdXNDYW1lcmEgPSBmYWxzZSk6IHZvaWQge1xuICAgIGNvbnN0IGZvdW5kID0gdGhpcy5zdGFycy5maW5kKChzKSA9PiBzLmNvbmZpZy5pZCA9PT0gc3RhcklkKTtcbiAgICBpZiAoIWZvdW5kKSByZXR1cm47XG4gICAgdGhpcy51bmxvY2tBdWRpb0Zyb21HZXN0dXJlKCk7XG4gICAgdGhpcy5zZWxlY3RlZFN0YXJJZCA9IHN0YXJJZDtcbiAgICB0aGlzLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgaWYgKGZvY3VzQ2FtZXJhKSB7XG4gICAgICB0aGlzLnNwYWNlU2NlbmUuZm9jdXNQb3NpdGlvbihmb3VuZC5jdXJyZW50UG9zV29ybGQsIDMwKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0U25hcHNob3QoKTtcbiAgfVxuXG4gIHB1YmxpYyBqdW1wVG9TdGFyKHN0YXJJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgZm91bmQgPSB0aGlzLnN0YXJzLmZpbmQoKHMpID0+IHMuY29uZmlnLmlkID09PSBzdGFySWQpO1xuICAgIGlmICghZm91bmQpIHJldHVybjtcbiAgICB0aGlzLnVubG9ja0F1ZGlvRnJvbUdlc3R1cmUoKTtcbiAgICB0aGlzLnNlbGVjdGVkU3RhcklkID0gc3RhcklkO1xuICAgIC8vIEp1bXAgc2xpZ2h0bHkgYmVmb3JlIGNsb3Nlc3QgYXBwcm9hY2ggc28gcGxheWVyIHNlZXMgdGhlIHN0YXIgYXBwcm9hY2hpbmchXG4gICAgdGhpcy5lcG9jaE15ciA9IE1hdGgubWF4KE1JTl9FUE9DSF9NWVIsIE1hdGgubWluKE1BWF9FUE9DSF9NWVIsIGZvdW5kLmNvbmZpZy5jbG9zZXN0RXBvY2hNeXIgLSAwLjE0KSk7XG4gICAgdGhpcy51cGRhdGVTdGFyUG9zaXRpb25zKCk7XG4gICAgdGhpcy5zcGFjZVNjZW5lLmZvY3VzUG9zaXRpb24oZm91bmQuY3VycmVudFBvc1dvcmxkLCAyOCk7XG4gICAgdGhpcy5wbGF5U2Z4KCdzY3J1Yl90aWNrJyk7XG4gICAgdGhpcy5zaG93QmFubmVyKGBKdW1wZWQgbmVhciAke2ZvdW5kLmNvbmZpZy5uYW1lfSdzIGZseWJ5ICgke2ZvdW5kLmNvbmZpZy5jbG9zZXN0RXBvY2hNeXIgPiAwID8gJysnIDogJyd9JHtmb3VuZC5jb25maWcuY2xvc2VzdEVwb2NoTXlyfSBNeXIpLmApO1xuICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U2VsZWN0ZWRTdGFyKCk6IFJvZ3VlU3RhclJ1bnRpbWUge1xuICAgIHJldHVybiB0aGlzLnN0YXJzLmZpbmQoKHMpID0+IHMuY29uZmlnLmlkID09PSB0aGlzLnNlbGVjdGVkU3RhcklkKSB8fCB0aGlzLnN0YXJzWzBdO1xuICB9XG5cbiAgcHVibGljIHRyYWNlU2VsZWN0ZWRTdGFyKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy51bmxvY2tBdWRpb0Zyb21HZXN0dXJlKCk7XG4gICAgY29uc3Qgc3QgPSB0aGlzLmdldFNlbGVjdGVkU3RhcigpO1xuICAgIGlmIChzdC50cmFjZWQpIHtcbiAgICAgIHRoaXMuc3BhY2VTY2VuZS5mb2N1c1Bvc2l0aW9uKHN0LmN1cnJlbnRQb3NXb3JsZCwgMjYpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIHN0LnRyYWNlZCA9IHRydWU7XG4gICAgY29uc3QgcGFyYWxsYXhCb251cyA9IFsxLjAsIDEuMjUsIDEuNSwgMS44XVt0aGlzLnVwZ3JhZGVzLnBhcmFsbGF4XSA/PyAxLjA7XG4gICAgY29uc3QgZWFybmVkID0gTWF0aC5yb3VuZCg5MCAqIHBhcmFsbGF4Qm9udXMpO1xuICAgIHRoaXMucmVzZWFyY2hQb2ludHMgKz0gZWFybmVkO1xuICAgIHRoaXMuc2NvcmUgKz0gZWFybmVkO1xuICAgIHRoaXMucGxheVNmeCgndmVjdG9yX2xvY2snKTtcbiAgICB0aGlzLnNwYWNlU2NlbmUuZm9jdXNQb3NpdGlvbihzdC5jdXJyZW50UG9zV29ybGQsIDI4KTtcbiAgICB0aGlzLnNob3dCYW5uZXIoYFZlY3RvciBMb2NrZWQ6ICR7c3QuY29uZmlnLm5hbWV9ICgrJHtlYXJuZWR9IFJQKSBcdTIwMTQgQ2xvc2VzdDogJHtzdC5jb25maWcuY2xvc2VzdERpc3RhbmNlQVUudG9Mb2NhbGVTdHJpbmcoKX0gQVUhYCk7XG5cbiAgICAvLyBBZHZhbmNlIHR1dG9yaWFsIGlmIG9uIHRyYWNlIHN0ZXBcbiAgICBpZiAodGhpcy50dXRvcmlhbEFjdGl2ZSAmJiB0aGlzLnR1dG9yaWFsU3RlcEluZGV4ID09PSAyKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcEluZGV4ID0gMztcbiAgICB9IGVsc2UgaWYgKHN0LmNvbmZpZy5jb25jZXB0SWQpIHtcbiAgICAgIHRoaXMubWF5YmVUcmlnZ2VyQ29uY2VwdChzdC5jb25maWcuY29uY2VwdElkKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5tYXliZVRyaWdnZXJDb25jZXB0KCdwcm9wZXJfbW90aW9uJyk7XG4gICAgfVxuXG4gICAgdGhpcy5jaGVja1VwZ3JhZGVzSGludCgpO1xuICAgIHRoaXMuY2hlY2tWaWN0b3J5KCk7XG4gICAgdGhpcy5lbWl0U25hcHNob3QoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBmb3JlY2FzdFNlbGVjdGVkU3RhcigpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMudW5sb2NrQXVkaW9Gcm9tR2VzdHVyZSgpO1xuICAgIGNvbnN0IHN0ID0gdGhpcy5nZXRTZWxlY3RlZFN0YXIoKTtcbiAgICBpZiAoIXN0LnRyYWNlZCkge1xuICAgICAgdGhpcy5zaG93QmFubmVyKCdUcmFjZSB0aGlzIHN0YXJcdTIwMTlzIDNEIHZlY3RvciBmaXJzdCBiZWZvcmUgZm9yZWNhc3RpbmcgaXRzIGZseWJ5IScpO1xuICAgICAgdGhpcy5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICBpZiAoc3QuZm9yZWNhc3RlZCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgLy8gRm9yZWNhc3Qgd2luZG93IHdpZGVucyB3aXRoIFZlY3RvciBQcmVkaWN0aW9uIExlbnMgdXBncmFkZVxuICAgIGNvbnN0IHdpbmRvd1NjYWxlID0gWzEuMCwgMS41LCAyLjIsIDMuMF1bdGhpcy51cGdyYWRlcy5wcmVkaWN0aW9uXSA/PyAxLjA7XG4gICAgY29uc3QgYWxsb3dlZFdpbmRvdyA9IDAuNTUgKiB3aW5kb3dTY2FsZTtcbiAgICBjb25zdCBkdE15ciA9IE1hdGguYWJzKHRoaXMuZXBvY2hNeXIgLSBzdC5jb25maWcuY2xvc2VzdEVwb2NoTXlyKTtcblxuICAgIGlmIChkdE15ciA+IGFsbG93ZWRXaW5kb3cpIHtcbiAgICAgIHRoaXMuc2hvd0Jhbm5lcihcbiAgICAgICAgYFNjcnViIGNsb3NlciB0byAke3N0LmNvbmZpZy5jbG9zZXN0RXBvY2hNeXIgPiAwID8gJysnIDogJyd9JHtzdC5jb25maWcuY2xvc2VzdEVwb2NoTXlyfSBNeXIgKG9yIGNsaWNrIEp1bXApIHRvIGZvcmVjYXN0ICR7c3QuY29uZmlnLm5hbWV9IWBcbiAgICAgICk7XG4gICAgICB0aGlzLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgc3QuZm9yZWNhc3RlZCA9IHRydWU7XG4gICAgY29uc3QgYm9udXNNdWx0ID0gWzEuMCwgMS4zLCAxLjYsIDIuMF1bdGhpcy51cGdyYWRlcy5wcmVkaWN0aW9uXSA/PyAxLjA7XG4gICAgY29uc3QgZWFybmVkID0gTWF0aC5yb3VuZCgxMzUgKiBib251c011bHQpO1xuICAgIHRoaXMucmVzZWFyY2hQb2ludHMgKz0gZWFybmVkO1xuICAgIHRoaXMuc2NvcmUgKz0gZWFybmVkO1xuICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5taW4oMTAwLCB0aGlzLmVuZXJneSArIDIyKTtcbiAgICB0aGlzLnBsYXlTZngoJ2ZvcmVjYXN0X2NoaW1lJyk7XG4gICAgdGhpcy5zaG93QmFubmVyKGBGb3JlY2FzdCBWZXJpZmllZDogJHtzdC5jb25maWcubmFtZX0gKCske2Vhcm5lZH0gUlAsICsyMiBFbmVyZ3kpIWApO1xuXG4gICAgdGhpcy5tYXliZVRyaWdnZXJDb25jZXB0KCdncmF2aXRhdGlvbmFsX3BlcnR1cmJhdGlvbicpO1xuICAgIHRoaXMuY2hlY2tVcGdyYWRlc0hpbnQoKTtcbiAgICB0aGlzLmNoZWNrVmljdG9yeSgpO1xuICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgZmlyZURhbXBlbmVyKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy51bmxvY2tBdWRpb0Zyb21HZXN0dXJlKCk7XG5cbiAgICBjb25zdCBjb3N0ID0gWzI4LCAyNCwgMjAsIDE2XVt0aGlzLnVwZ3JhZGVzLmRhbXBlbmVyXSA/PyAyODtcbiAgICBpZiAodGhpcy5lbmVyZ3kgPCBjb3N0KSB7XG4gICAgICB0aGlzLnNob3dCYW5uZXIoYE5lZWQgJHtjb3N0fSBBc3Ryb21ldHJ5IEVuZXJneSB0byBmaXJlIFBlcnR1cmJhdGlvbiBEYW1wZW5lciFgKTtcbiAgICAgIHRoaXMucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICB0aGlzLmVuZXJneSA9IE1hdGgubWF4KDAsIHRoaXMuZW5lcmd5IC0gY29zdCk7XG4gICAgY29uc3QgaGVhbCA9IFsxMCwgMTQsIDIyLCAzMF1bdGhpcy51cGdyYWRlcy5kYW1wZW5lcl0gPz8gMTA7XG4gICAgdGhpcy5zdGFiaWxpdHkgPSBNYXRoLm1pbigxMDAsIHRoaXMuc3RhYmlsaXR5ICsgaGVhbCk7XG4gICAgdGhpcy5zcGFjZVNjZW5lLnRyaWdnZXJEYW1wZW5lclB1bHNlKCk7XG4gICAgdGhpcy5wbGF5U2Z4KCdkYW1wZW5lcl9wdWxzZScpO1xuXG4gICAgbGV0IGNhbG1lZENvdW50ID0gMDtcbiAgICBmb3IgKGNvbnN0IHN0IG9mIHRoaXMuc3RhcnMpIHtcbiAgICAgIGlmIChzdC5wZXJ0dXJiYXRpb25BY3RpdmUgJiYgIXN0LmRhbXBlbmVkKSB7XG4gICAgICAgIHN0LmRhbXBlbmVkID0gdHJ1ZTtcbiAgICAgICAgc3QucGVydHVyYmF0aW9uQWN0aXZlID0gZmFsc2U7XG4gICAgICAgIHN0LmFjdGl2ZVRocmVhdCA9IDA7XG4gICAgICAgIGNhbG1lZENvdW50Kys7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGNhbG1lZENvdW50ID4gMCkge1xuICAgICAgY29uc3QgcnAgPSBjYWxtZWRDb3VudCAqIDc1O1xuICAgICAgdGhpcy5yZXNlYXJjaFBvaW50cyArPSBycDtcbiAgICAgIHRoaXMuc2NvcmUgKz0gcnA7XG4gICAgICB0aGlzLnNob3dCYW5uZXIoYENvbWV0IFBlcnR1cmJhdGlvbiBXYXZlIFN0YWJpbGl6ZWQhICgrJHtoZWFsfSUgU3RhYmlsaXR5LCArJHtycH0gUlApYCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2hvd0Jhbm5lcihgSGFybW9uaWMgRGFtcGVuZXIgUHVsc2UgZGVwbG95ZWQgKCske2hlYWx9JSBPb3J0IFN0YWJpbGl0eSkuYCk7XG4gICAgfVxuXG4gICAgdGhpcy5jaGVja1VwZ3JhZGVzSGludCgpO1xuICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgYnV5VXBncmFkZShpZDogVXBncmFkZUlkKTogYm9vbGVhbiB7XG4gICAgY29uc3QgY2ZnID0gVVBHUkFERV9DT05GSUdTLmZpbmQoKHUpID0+IHUuaWQgPT09IGlkKTtcbiAgICBpZiAoIWNmZykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGx2bCA9IHRoaXMudXBncmFkZXNbaWRdO1xuICAgIGlmIChsdmwgPj0gY2ZnLm1heExldmVsKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY29zdCA9IGNmZy5jb3N0c1tsdmxdO1xuICAgIGlmICh0aGlzLnJlc2VhcmNoUG9pbnRzIDwgY29zdCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgdGhpcy5yZXNlYXJjaFBvaW50cyAtPSBjb3N0O1xuICAgIHRoaXMudXBncmFkZXNbaWRdID0gbHZsICsgMTtcbiAgICB0aGlzLnBsYXlTZngoJ3VwZ3JhZGVfdW5sb2NrJyk7XG4gICAgdGhpcy5zaG93QmFubmVyKGBVcGdyYWRlZCAke2NmZy5uYW1lfSB0byBMdiAke2x2bCArIDF9IWApO1xuICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgc2V0RXBvY2goZXBvY2hNeXI6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQXVkaW9Gcm9tR2VzdHVyZSgpO1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heChNSU5fRVBPQ0hfTVlSLCBNYXRoLm1pbihNQVhfRVBPQ0hfTVlSLCBlcG9jaE15cikpO1xuICAgIGlmIChNYXRoLmFicyhjbGFtcGVkIC0gdGhpcy5sYXN0U2NydWJUaWNrRXBvY2gpID49IDAuMTgpIHtcbiAgICAgIHRoaXMubGFzdFNjcnViVGlja0Vwb2NoID0gY2xhbXBlZDtcbiAgICAgIHRoaXMucGxheVNmeCgnc2NydWJfdGljaycpO1xuICAgIH1cbiAgICB0aGlzLmVwb2NoTXlyID0gY2xhbXBlZDtcbiAgICB0aGlzLnVwZGF0ZVN0YXJQb3NpdGlvbnMoKTtcbiAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZVBsYXlUaW1lKCk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQXVkaW9Gcm9tR2VzdHVyZSgpO1xuICAgIHRoaXMuaXNQbGF5aW5nVGltZSA9ICF0aGlzLmlzUGxheWluZ1RpbWU7XG4gICAgdGhpcy5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gIH1cblxuICBwdWJsaWMgc2V0VGltZURpcmVjdGlvbihkaXI6IDEgfCAtMSk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQXVkaW9Gcm9tR2VzdHVyZSgpO1xuICAgIHRoaXMudGltZURpcmVjdGlvbiA9IGRpcjtcbiAgICB0aGlzLmlzUGxheWluZ1RpbWUgPSB0cnVlO1xuICAgIHRoaXMucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICB9XG5cbiAgcHVibGljIGN5Y2xlU3BlZWQoKTogdm9pZCB7XG4gICAgdGhpcy51bmxvY2tBdWRpb0Zyb21HZXN0dXJlKCk7XG4gICAgY29uc3QgbWF4SWR4ID0gdGhpcy5nZXRNYXhTcGVlZEluZGV4KCk7XG4gICAgdGhpcy50aW1lU3BlZWRJbmRleCA9ICh0aGlzLnRpbWVTcGVlZEluZGV4ICsgMSkgJSAobWF4SWR4ICsgMSk7XG4gICAgdGhpcy5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gIH1cblxuICBwdWJsaWMgZGlzbWlzc1Nsb3dNbygpOiB2b2lkIHtcbiAgICB0aGlzLnNsb3dNbyA9IG51bGw7XG4gICAgdGhpcy5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gIH1cblxuICBwdWJsaWMgbmV4dFR1dG9yaWFsU3RlcCgpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwSW5kZXggPCBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcEluZGV4Kys7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHV0b3JpYWxBY3RpdmUgPSBmYWxzZTtcbiAgICAgIHRoaXMuc2hvd0Jhbm5lcihcIk1pc3Npb24gbGl2ZSEgVHJhY2UgU2Nob2x6J3MgU3RhciAmIHNjcnViIHRvd2FyZCBHbGllc2UgNzEwICgrMS4yOSBNeXIpLlwiKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0U25hcHNob3QoKTtcbiAgfVxuXG4gIHB1YmxpYyBza2lwVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgIHRoaXMudHV0b3JpYWxBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICB9XG5cbiAgcHVibGljIG9wZW5Db25jZXB0KGNvbmNlcHRJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKCFFRFVDQVRJT05BTF9DT05DRVBUU1tjb25jZXB0SWRdKSByZXR1cm47XG4gICAgdGhpcy5kaXNjb3ZlcmVkQ29uY2VwdHMuYWRkKGNvbmNlcHRJZCk7XG4gICAgdGhpcy5hY3RpdmVDb25jZXB0SWQgPSBjb25jZXB0SWQ7XG4gICAgdGhpcy5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gIH1cblxuICBwdWJsaWMgY2xvc2VDb25jZXB0KCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlQ29uY2VwdElkID0gbnVsbDtcbiAgICB0aGlzLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgdGhpcy5lbWl0U25hcHNob3QoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQXVkaW9Gcm9tR2VzdHVyZSgpO1xuICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gIH1cblxuICBwcml2YXRlIG1heWJlVHJpZ2dlckNvbmNlcHQoY29uY2VwdElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50dXRvcmlhbEFjdGl2ZSkgcmV0dXJuO1xuICAgIGlmICghdGhpcy5kaXNjb3ZlcmVkQ29uY2VwdHMuaGFzKGNvbmNlcHRJZCkgJiYgRURVQ0FUSU9OQUxfQ09OQ0VQVFNbY29uY2VwdElkXSkge1xuICAgICAgdGhpcy5kaXNjb3ZlcmVkQ29uY2VwdHMuYWRkKGNvbmNlcHRJZCk7XG4gICAgICB0aGlzLmFjdGl2ZUNvbmNlcHRJZCA9IGNvbmNlcHRJZDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNoZWNrVXBncmFkZXNIaW50KCk6IHZvaWQge1xuICAgIGlmICghdGhpcy51cGdyYWRlc1BvcHVwU2hvd24gJiYgdGhpcy5yZXNlYXJjaFBvaW50cyA+PSAxMjApIHtcbiAgICAgIHRoaXMudXBncmFkZXNQb3B1cFNob3duID0gdHJ1ZTtcbiAgICAgIHRoaXMubWF5YmVUcmlnZ2VyQ29uY2VwdCgndXBncmFkZXNfdW5sb2NrZWQnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNoZWNrVmljdG9yeSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zYW5kYm94TW9kZSB8fCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3QgYWxsRG9uZSA9IHRoaXMuc3RhcnMuZXZlcnkoKHMpID0+IHMudHJhY2VkICYmIHMuZm9yZWNhc3RlZCk7XG4gICAgaWYgKGFsbERvbmUpIHtcbiAgICAgIHRoaXMuaXNQbGF5aW5nVGltZSA9IGZhbHNlO1xuICAgICAgdGhpcy5zY29yZSArPSBNYXRoLnJvdW5kKHRoaXMuc3RhYmlsaXR5ICogNSk7XG4gICAgICB0aGlzLnNjcmVlbiA9ICd2aWN0b3J5JztcbiAgICAgIHRoaXMucGxheVNmeCgndXBncmFkZV91bmxvY2snKTtcbiAgICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93QmFubmVyKG1zZzogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0dXNCYW5uZXIgPSBtc2c7XG4gICAgdGhpcy5zdGF0dXNCYW5uZXJUaW1lciA9IDQuMjtcbiAgfVxuXG4gIHByaXZhdGUgcGxheVNmeChrZXk6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICghdGhpcy5hdWRpb1VubG9ja2VkIHx8ICF0aGlzLmF1ZGlvTG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KGtleSwgeyBqaXR0ZXI6IDAuMDQgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRLZXlib2FyZEFuZFZpc2liaWxpdHkoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGlmIChlLmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBpZiAodGhpcy5hY3RpdmVDb25jZXB0SWQpIHtcbiAgICAgICAgICB0aGlzLmNsb3NlQ29uY2VwdCgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMudHJhY2VTZWxlY3RlZFN0YXIoKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlGJykge1xuICAgICAgICB0aGlzLmZvcmVjYXN0U2VsZWN0ZWRTdGFyKCk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0tleUQnKSB7XG4gICAgICAgIHRoaXMuZmlyZURhbXBlbmVyKCk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0tleVAnKSB7XG4gICAgICAgIHRoaXMudG9nZ2xlUGxheVRpbWUoKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnQXJyb3dSaWdodCcpIHtcbiAgICAgICAgdGhpcy5zZXRFcG9jaCh0aGlzLmVwb2NoTXlyICsgMC4wOCk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93TGVmdCcpIHtcbiAgICAgICAgdGhpcy5zZXRFcG9jaCh0aGlzLmVwb2NoTXlyIC0gMC4wOCk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0tleVInKSB7XG4gICAgICAgIHRoaXMuc3BhY2VTY2VuZS5yZXNldE92ZXJ2aWV3Q2FtZXJhKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCd2aXNpYmlsaXR5Y2hhbmdlJywgKCkgPT4ge1xuICAgICAgaWYgKGRvY3VtZW50LmhpZGRlbikge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuYXVkaW8uY29udGV4dD8uc3VzcGVuZD8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgaWYgKHRoaXMuYXVkaW9VbmxvY2tlZCAmJiAhdGhpcy5hdWRpby5pc011dGVkKCkpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLmNvbnRleHQ/LnJlc3VtZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHBvbGxHYW1lcGFkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhbmF2aWdhdG9yLmdldEdhbWVwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpO1xuICAgIGNvbnN0IHBhZCA9IHBhZHM/LlswXTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuICAgIGNvbnN0IGx4ID0gcGFkLmF4ZXNbMF0gfHwgMDtcbiAgICBpZiAoTWF0aC5hYnMobHgpID4gMC4yNSkge1xuICAgICAgdGhpcy5zZXRFcG9jaCh0aGlzLmVwb2NoTXlyICsgbHggKiAwLjY1ICogZHQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBHYW1lU25hcHNob3Qge1xuICAgIGNvbnN0IHRyYWNlZENvdW50ID0gdGhpcy5zdGFycy5maWx0ZXIoKHMpID0+IHMudHJhY2VkKS5sZW5ndGg7XG4gICAgY29uc3QgZm9yZWNhc3RlZENvdW50ID0gdGhpcy5zdGFycy5maWx0ZXIoKHMpID0+IHMuZm9yZWNhc3RlZCkubGVuZ3RoO1xuICAgIGNvbnN0IGRhbXBlbmVkQ291bnQgPSB0aGlzLnN0YXJzLmZpbHRlcigocykgPT4gcy5kYW1wZW5lZCkubGVuZ3RoO1xuICAgIGNvbnN0IHNwZWVkQ2ZnID0gQkFTRV9TUEVFRF9TVEVQU1t0aGlzLnRpbWVTcGVlZEluZGV4XSB8fCBCQVNFX1NQRUVEX1NURVBTWzFdO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICByZWFkeTogdGhpcy5yZWFkeSxcbiAgICAgIGVwb2NoTXlyOiB0aGlzLmVwb2NoTXlyLFxuICAgICAgaXNQbGF5aW5nVGltZTogdGhpcy5pc1BsYXlpbmdUaW1lLFxuICAgICAgdGltZURpcmVjdGlvbjogdGhpcy50aW1lRGlyZWN0aW9uLFxuICAgICAgdGltZVNwZWVkSW5kZXg6IHRoaXMudGltZVNwZWVkSW5kZXgsXG4gICAgICB0aW1lU3BlZWRMYWJlbDogc3BlZWRDZmcubGFiZWwsXG4gICAgICBzdGFiaWxpdHk6IE1hdGgucm91bmQodGhpcy5zdGFiaWxpdHkpLFxuICAgICAgZW5lcmd5OiBNYXRoLnJvdW5kKHRoaXMuZW5lcmd5KSxcbiAgICAgIHJlc2VhcmNoUG9pbnRzOiB0aGlzLnJlc2VhcmNoUG9pbnRzLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5zdGFiaWxpdHkgPiAwID8gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHRoaXMuc3RhYmlsaXR5IC8gMzQpKSA6IDAsXG4gICAgICBzZWxlY3RlZFN0YXJJZDogdGhpcy5zZWxlY3RlZFN0YXJJZCxcbiAgICAgIHRyYWNlZENvdW50LFxuICAgICAgZm9yZWNhc3RlZENvdW50LFxuICAgICAgZGFtcGVuZWRDb3VudCxcbiAgICAgIHRvdGFsU3RhcnM6IHRoaXMuc3RhcnMubGVuZ3RoLFxuICAgICAgdXBncmFkZXM6IHsgLi4udGhpcy51cGdyYWRlcyB9LFxuICAgICAgdHV0b3JpYWxBY3RpdmU6IHRoaXMudHV0b3JpYWxBY3RpdmUsXG4gICAgICB0dXRvcmlhbFN0ZXBJbmRleDogdGhpcy50dXRvcmlhbFN0ZXBJbmRleCxcbiAgICAgIGFjdGl2ZUNvbmNlcHRJZDogdGhpcy5hY3RpdmVDb25jZXB0SWQsXG4gICAgICBkaXNjb3ZlcmVkQ29uY2VwdHM6IEFycmF5LmZyb20odGhpcy5kaXNjb3ZlcmVkQ29uY2VwdHMpLFxuICAgICAgc2xvd01vOiB0aGlzLnNsb3dNbyA/IHsgLi4udGhpcy5zbG93TW8gfSA6IG51bGwsXG4gICAgICBtdXRlZDogdGhpcy5hdWRpby5pc011dGVkKCksXG4gICAgICBzYW5kYm94TW9kZTogdGhpcy5zYW5kYm94TW9kZSxcbiAgICAgIHN0YXR1c0Jhbm5lcjogdGhpcy5zdGF0dXNCYW5uZXIsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgc2VsZWN0ZWRTdGFyOiB0aGlzLnNlbGVjdGVkU3RhcklkLFxuICAgICAgICBlcG9jaE15cjogTnVtYmVyKHRoaXMuZXBvY2hNeXIudG9GaXhlZCgzKSksXG4gICAgICAgIHN0YWJpbGl0eTogTWF0aC5yb3VuZCh0aGlzLnN0YWJpbGl0eSksXG4gICAgICAgIGVuZXJneTogTWF0aC5yb3VuZCh0aGlzLmVuZXJneSksXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGVtaXRTbmFwc2hvdCgpOiB2b2lkIHtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgdHlwZSB7IFJvZ3VlU3RhckNvbmZpZyB9IGZyb20gJy4uL3R5cGVzJztcblxuLyoqXG4gKiBTcGF0aWFsICYgVGVtcG9yYWwgQ29uc3RhbnRzOlxuICogLSAxIHdvcmxkIHVuaXQgPSAyLDUwMCBBVSAoc28gMTAsMDAwIEFVID0gNCB1bml0cywgMTAwLDAwMCBBVSA9IDQwIHVuaXRzKVxuICogLSAxIGttL3MgPSAwLjIxMDk0NSBBVS95ZWFyID0gMjEwLDk0NSBBVS9NeXIgPSA4NC4zNzggd29ybGQgdW5pdHMgLyBNeXJcbiAqICAgKFRvIGtlZXAgdHJhamVjdG9yaWVzIHZpc3VhbGx5IHJlYWRhYmxlIGFjcm9zcyArLy0gNSBNeXIgd2l0aG91dCBmbHlpbmcgNDAwIHVuaXRzIGF3YXlcbiAqICAgIGluIDEgTXlyLCB3ZSBhcHBseSBhIHNtb290aCB2aXN1YWwgdmVsb2NpdHkgc2NhbGluZyBmYWN0b3IgZm9yIDNEIHRyYWNrcyB3aGlsZSBkaXNwbGF5aW5nXG4gKiAgICBleGFjdCBhc3Ryb25vbWljYWwgZGlzdGFuY2VzIGluIEFVISlcbiAqL1xuZXhwb3J0IGNvbnN0IEFVX1BFUl9XT1JMRF9VTklUID0gMjUwMDtcbmV4cG9ydCBjb25zdCBJTk5FUl9PT1JUX0FVID0gMjAwMDA7XG5leHBvcnQgY29uc3QgT1VURVJfT09SVF9BVSA9IDEwMDAwMDtcbmV4cG9ydCBjb25zdCBNSU5fRVBPQ0hfTVlSID0gLTUuMDtcbmV4cG9ydCBjb25zdCBNQVhfRVBPQ0hfTVlSID0gNS4wO1xuXG4vKipcbiAqIEhlbHBlciB0byBub3JtYWxpemUgYSAzRCB2ZWN0b3IgYXQgbW9kdWxlIGxvYWQgdGltZS5cbiAqL1xuZnVuY3Rpb24gbm9ybSh4OiBudW1iZXIsIHk6IG51bWJlciwgejogbnVtYmVyKSB7XG4gIGNvbnN0IGxlbiA9IE1hdGguaHlwb3QoeCwgeSwgeikgfHwgMTtcbiAgcmV0dXJuIHsgeDogeCAvIGxlbiwgeTogeSAvIGxlbiwgejogeiAvIGxlbiB9O1xufVxuXG4vKipcbiAqIE1ha2UgdmVsb2NpdHlEaXIgc3RyaWN0bHkgcGVycGVuZGljdWxhciB0byBwZXJpaGVsaW9uRGlyIHNvIHRoZSBtaW5pbXVtXG4gKiBkaXN0YW5jZSBvY2N1cnMgY2xlYW5seSBhdCBgY2xvc2VzdEVwb2NoTXlyYC5cbiAqL1xuZnVuY3Rpb24gbWFrZVBlcnAoXG4gIHA6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHo6IG51bWJlciB9LFxuICByYXdWOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB6OiBudW1iZXIgfVxuKSB7XG4gIGNvbnN0IGRvdCA9IHAueCAqIHJhd1YueCArIHAueSAqIHJhd1YueSArIHAueiAqIHJhd1YuejtcbiAgcmV0dXJuIG5vcm0ocmF3Vi54IC0gZG90ICogcC54LCByYXdWLnkgLSBkb3QgKiBwLnksIHJhd1YueiAtIGRvdCAqIHAueik7XG59XG5cbmZ1bmN0aW9uIGJ1aWxkU3RhcihcbiAgY2ZnOiBPbWl0PFJvZ3VlU3RhckNvbmZpZywgJ3BlcmloZWxpb25EaXInIHwgJ3ZlbG9jaXR5RGlyJz4gJiB7XG4gICAgcERpcjogW251bWJlciwgbnVtYmVyLCBudW1iZXJdO1xuICAgIHZEaXI6IFtudW1iZXIsIG51bWJlciwgbnVtYmVyXTtcbiAgfVxuKTogUm9ndWVTdGFyQ29uZmlnIHtcbiAgY29uc3QgcGVyaWhlbGlvbkRpciA9IG5vcm0oY2ZnLnBEaXJbMF0sIGNmZy5wRGlyWzFdLCBjZmcucERpclsyXSk7XG4gIGNvbnN0IHZlbG9jaXR5RGlyID0gbWFrZVBlcnAocGVyaWhlbGlvbkRpciwgbm9ybShjZmcudkRpclswXSwgY2ZnLnZEaXJbMV0sIGNmZy52RGlyWzJdKSk7XG4gIGNvbnN0IHsgcERpcjogX3AsIHZEaXI6IF92LCAuLi5yZXN0IH0gPSBjZmc7XG4gIHJldHVybiB7IC4uLnJlc3QsIHBlcmloZWxpb25EaXIsIHZlbG9jaXR5RGlyIH07XG59XG5cbmV4cG9ydCBjb25zdCBST0dVRV9TVEFSUzogUm9ndWVTdGFyQ29uZmlnW10gPSBbXG4gIGJ1aWxkU3Rhcih7XG4gICAgaWQ6ICdzY2hvbHonLFxuICAgIG5hbWU6IFwiU2Nob2x6J3MgU3RhclwiLFxuICAgIGNhdGFsb2dJZDogJ1dJU0UgMDcyMC0wODQ2JyxcbiAgICBzcGVjdHJhbFR5cGU6ICdSZWQgKyBCcm93biBEd2FyZiBCaW5hcnkgKE05ICsgVDUpJyxcbiAgICBjb2xvckhleDogJyNmZjRkNWEnLFxuICAgIHNlY29uZGFyeUNvbG9ySGV4OiAnI2M4NWEzMicsXG4gICAgaXNCaW5hcnk6IHRydWUsXG4gICAgY2xvc2VzdEVwb2NoTXlyOiAtMC4wNywgLy8gNzAsMDAwIHllYXJzIGFnb1xuICAgIGNsb3Nlc3REaXN0YW5jZUFVOiA1MjAwMCxcbiAgICBzcGVlZEttUzogODIuNCxcbiAgICBtYXNzU29sYXI6IDAuMTUsXG4gICAgcERpcjogWzAuODIsIDAuMjgsIDAuNTBdLFxuICAgIHZEaXI6IFstMC40NSwgMC4zNSwgMC44Ml0sXG4gICAgdmlzdWFsUmFkaXVzOiAxLjA1LFxuICAgIHBlcnR1cmJhdGlvblN0cmVuZ3RoOiAwLjYyLFxuICAgIHRhZ2xpbmU6ICc3MCwwMDAgeWVhcnMgYWdvIFx1MjAxNCBCaW5hcnkgc3RhciBncmF6ZWQgb3VyIE91dGVyIE9vcnQgQ2xvdWQhJyxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgIFwiQSB0aW55IGRpbSByZWQgZHdhcmYgcGFpcmVkIHdpdGggYSBicm93biBkd2FyZiBvcmJpdGVkIHJpZ2h0IHRocm91Z2ggdGhlIG91dGVyIE9vcnQgQ2xvdWQgd2hlbiBlYXJseSBodW1hbnMgd2VyZSBhbGl2ZSBvbiBFYXJ0aC4gQmVjYXVzZSBpdCBpcyBzbyBmYWludCwgZWFybHkgaHVtYW5zIGNvdWxkbid0IHNlZSBpdCB3aXRob3V0IGZsYXJlcyFcIixcbiAgICBjb25jZXB0SWQ6ICdzY2hvbHpfc3RhcicsXG4gIH0pLFxuICBidWlsZFN0YXIoe1xuICAgIGlkOiAnZ2xpZXNlNzEwJyxcbiAgICBuYW1lOiAnR2xpZXNlIDcxMCcsXG4gICAgY2F0YWxvZ0lkOiAnSElQIDg5ODI1JyxcbiAgICBzcGVjdHJhbFR5cGU6ICdPcmFuZ2UgRHdhcmYgKEs3IFYpJyxcbiAgICBjb2xvckhleDogJyNmZjlhM2MnLFxuICAgIGNsb3Nlc3RFcG9jaE15cjogMS4yOSwgLy8gMS4yOSBtaWxsaW9uIHllYXJzIGluIHRoZSBmdXR1cmVcbiAgICBjbG9zZXN0RGlzdGFuY2VBVTogMTA2MDAsXG4gICAgc3BlZWRLbVM6IDE0LjUsXG4gICAgbWFzc1NvbGFyOiAwLjYwLFxuICAgIHBEaXI6IFstMC43MiwgMC40MiwgLTAuNTVdLFxuICAgIHZEaXI6IFswLjY1LCAwLjIyLCAtMC43Ml0sXG4gICAgdmlzdWFsUmFkaXVzOiAxLjM1LFxuICAgIHBlcnR1cmJhdGlvblN0cmVuZ3RoOiAxLjAsXG4gICAgdGFnbGluZTogJysxLjI5IE15ciBcdTIwMTQgRGVlcCBwbHVuZ2UganVzdCB+MTAsNjAwIEFVIGZyb20gb3VyIFN1biEnLFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ0FjY29yZGluZyB0byBFU0EgR2FpYSBzcGFjZWNyYWZ0IG1lYXN1cmVtZW50cywgb3JhbmdlIGR3YXJmIEdsaWVzZSA3MTAgd2lsbCBzbGljZSBzdHJhaWdodCB0aHJvdWdoIHRoZSBJbm5lciBPb3J0IENsb3VkIGluIDEuMjkgbWlsbGlvbiB5ZWFycyBcdTIwMTQgc2hpbmluZyBhcyBicmlnaHQgYXMgTWFycyBpbiBvdXIgbmlnaHQgc2t5IGFuZCBzdGlycmluZyB1cCBhIG1ham9yIGNvbWV0IHNob3dlci4nLFxuICAgIGNvbmNlcHRJZDogJ2dsaWVzZV83MTAnLFxuICB9KSxcbiAgYnVpbGRTdGFyKHtcbiAgICBpZDogJ3dkMDgxMCcsXG4gICAgbmFtZTogJ1dEIDA4MTAtMzUzJyxcbiAgICBjYXRhbG9nSWQ6ICdHYWlhIERSMyA1NTQ0NzQzOTI1MjEyNjQ4MzIwJyxcbiAgICBzcGVjdHJhbFR5cGU6ICdIeXBlci1WZWxvY2l0eSBXaGl0ZSBEd2FyZicsXG4gICAgY29sb3JIZXg6ICcjN2JlM2ZmJyxcbiAgICBjbG9zZXN0RXBvY2hNeXI6IDAuMDI5LCAvLyAyOSwwMDAgeWVhcnMgaW4gdGhlIGZ1dHVyZVxuICAgIGNsb3Nlc3REaXN0YW5jZUFVOiA3NTAwMCxcbiAgICBzcGVlZEttUzogMzcwLjAsXG4gICAgbWFzc1NvbGFyOiAwLjYzLFxuICAgIHBEaXI6IFstMC4zNSwgLTAuNjIsIDAuNzBdLFxuICAgIHZEaXI6IFswLjg1LCAtMC4yNSwgMC40Nl0sXG4gICAgdmlzdWFsUmFkaXVzOiAwLjkyLFxuICAgIHBlcnR1cmJhdGlvblN0cmVuZ3RoOiAwLjQ1LFxuICAgIHRhZ2xpbmU6ICcrMjksMDAwIHllYXJzIFx1MjAxNCBaaXBwaW5nIHdoaXRlIGR3YXJmIGdyYXppbmcgdGhlIG91dGVyIGNsb3VkLicsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnQSBkZW5zZSwgc3VwZXItaG90IGxlZnRvdmVyIHN0ZWxsYXIgY29yZSByYWNpbmcgdGhyb3VnaCBvdXIgZ2FsYWN0aWMgbmVpZ2hib3Job29kLiBJdHMgaGlnaCBzcGVlZCBsaW1pdHMgaG93IGxvbmcgaXRzIGdyYXZpdHkgdHVncyBvbiBPb3J0IENsb3VkIGNvbWV0cy4nLFxuICAgIGNvbmNlcHRJZDogJ3Byb3Blcl9tb3Rpb24nLFxuICB9KSxcbiAgYnVpbGRTdGFyKHtcbiAgICBpZDogJ2dsaWVzZTIwOCcsXG4gICAgbmFtZTogJ0dsaWVzZSAyMDgnLFxuICAgIGNhdGFsb2dJZDogJ0hJUCAyNjMzNScsXG4gICAgc3BlY3RyYWxUeXBlOiAnT3JhbmdlLVJlZCBEd2FyZiAoSzcgViknLFxuICAgIGNvbG9ySGV4OiAnI2ZmNzg0NycsXG4gICAgY2xvc2VzdEVwb2NoTXlyOiAtMC41MCwgLy8gNTAwLDAwMCB5ZWFycyBhZ29cbiAgICBjbG9zZXN0RGlzdGFuY2VBVTogMzgwMDAsXG4gICAgc3BlZWRLbVM6IDIyLjEsXG4gICAgbWFzc1NvbGFyOiAwLjQ3LFxuICAgIHBEaXI6IFswLjI1LCAtMC43OCwgLTAuNTddLFxuICAgIHZEaXI6IFswLjg4LCAwLjM1LCAtMC4zMV0sXG4gICAgdmlzdWFsUmFkaXVzOiAxLjA4LFxuICAgIHBlcnR1cmJhdGlvblN0cmVuZ3RoOiAwLjcwLFxuICAgIHRhZ2xpbmU6ICctNTAwLDAwMCB5ZWFycyBcdTIwMTQgTWlkLXJhbmdlIHBhc3MgdGhyb3VnaCB0aGUgT29ydCBzaGVsbC4nLFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ0hhbGYgYSBtaWxsaW9uIHllYXJzIGFnbywgdGhpcyBvcmFuZ2UtcmVkIGR3YXJmIGRyaWZ0ZWQgd2l0aGluIDM4LDAwMCBBVSBvZiB0aGUgU3VuLCBnZW50bHkgbnVkZ2luZyBvdXRlciBpY3kgYm9kaWVzIG9udG8gbmV3IG9yYml0cy4nLFxuICB9KSxcbiAgYnVpbGRTdGFyKHtcbiAgICBpZDogJ2hpcDYzNzIxJyxcbiAgICBuYW1lOiAnSElQIDYzNzIxJyxcbiAgICBjYXRhbG9nSWQ6ICdHYWlhIERSMyAzOTM0NDY5MzQ4JyxcbiAgICBzcGVjdHJhbFR5cGU6ICdZZWxsb3ctV2hpdGUgU3RhciAoRjUgViknLFxuICAgIGNvbG9ySGV4OiAnI2ZmZTg4NScsXG4gICAgY2xvc2VzdEVwb2NoTXlyOiAtMS4zNSxcbiAgICBjbG9zZXN0RGlzdGFuY2VBVTogNjEwMDAsXG4gICAgc3BlZWRLbVM6IDI4LjYsXG4gICAgbWFzc1NvbGFyOiAxLjI1LFxuICAgIHBEaXI6IFstMC44OCwgLTAuMjIsIDAuNDJdLFxuICAgIHZEaXI6IFswLjI4LCAwLjgyLCAwLjUwXSxcbiAgICB2aXN1YWxSYWRpdXM6IDEuMjIsXG4gICAgcGVydHVyYmF0aW9uU3RyZW5ndGg6IDAuNjgsXG4gICAgdGFnbGluZTogJy0xLjM1IE15ciBcdTIwMTQgQnJpZ2h0ZXIgRi10eXBlIHN0YXIgaGVhdmllciB0aGFuIG91ciBTdW4uJyxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdFdmVuIGF0IDYxLDAwMCBBVSwgYSBzdGFyIG1vcmUgbWFzc2l2ZSB0aGFuIG91ciBTdW4gY3JlYXRlcyBhIG5vdGljZWFibGUgZ3Jhdml0YXRpb25hbCB3YWtlIGFjcm9zcyB0aGUgb3V0ZXIgT29ydCBDbG91ZC4nLFxuICB9KSxcbiAgYnVpbGRTdGFyKHtcbiAgICBpZDogJ2hkNzk3NycsXG4gICAgbmFtZTogJ0hEIDc5NzcnLFxuICAgIGNhdGFsb2dJZDogJ0hJUCA2Mzc5JyxcbiAgICBzcGVjdHJhbFR5cGU6ICdTdW4tTGlrZSBZZWxsb3cgU3RhciAoRzMgViknLFxuICAgIGNvbG9ySGV4OiAnI2ZmZDE2NicsXG4gICAgY2xvc2VzdEVwb2NoTXlyOiAtMi40NyxcbiAgICBjbG9zZXN0RGlzdGFuY2VBVTogMTMyMDAsXG4gICAgc3BlZWRLbVM6IDI2LjgsXG4gICAgbWFzc1NvbGFyOiAxLjA3LFxuICAgIHBEaXI6IFswLjU1LCAwLjcyLCAtMC40Ml0sXG4gICAgdkRpcjogWy0wLjc0LCAwLjYyLCAwLjI1XSxcbiAgICB2aXN1YWxSYWRpdXM6IDEuMjgsXG4gICAgcGVydHVyYmF0aW9uU3RyZW5ndGg6IDAuOTIsXG4gICAgdGFnbGluZTogJy0yLjQ3IE15ciBcdTIwMTQgQW5jaWVudCBjbG9zZSBmbHlieSBieSBhIFN1bi1saWtlIHR3aW4hJyxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdBYm91dCAyLjQ3IG1pbGxpb24geWVhcnMgYWdvLCB0aGlzIFN1bi1zaXplZCBzdGFyIHBsdW5nZWQgZGVlcCBpbnRvIHRoZSBJbm5lciBPb3J0IENsb3VkIFx1MjAxNCBsaWtlbHkgdHJpZ2dlcmluZyBvbmUgb2YgdGhlIGxhcmdlc3QgYW5jaWVudCBjb21ldCBzaG93ZXJzIGluIHJlY2VudCBnZW9sb2dpY2FsIGhpc3RvcnkuJyxcbiAgICBjb25jZXB0SWQ6ICdncmF2aXRhdGlvbmFsX3BlcnR1cmJhdGlvbicsXG4gIH0pLFxuICBidWlsZFN0YXIoe1xuICAgIGlkOiAnaGQxMDI5MjgnLFxuICAgIG5hbWU6ICdIRCAxMDI5MjgnLFxuICAgIGNhdGFsb2dJZDogJ0hJUCA1Nzc5MScsXG4gICAgc3BlY3RyYWxUeXBlOiAnT3JhbmdlIEdpYW50IChLMCBJSUkpJyxcbiAgICBjb2xvckhleDogJyNmZmFkNWMnLFxuICAgIGNsb3Nlc3RFcG9jaE15cjogMy45NCxcbiAgICBjbG9zZXN0RGlzdGFuY2VBVTogNDcwMDAsXG4gICAgc3BlZWRLbVM6IDE5LjQsXG4gICAgbWFzc1NvbGFyOiAxLjg1LFxuICAgIHBEaXI6IFswLjQyLCAtMC4zNiwgMC44M10sXG4gICAgdkRpcjogWy0wLjg2LCAwLjE0LCAwLjQ5XSxcbiAgICB2aXN1YWxSYWRpdXM6IDEuNDgsXG4gICAgcGVydHVyYmF0aW9uU3RyZW5ndGg6IDAuODQsXG4gICAgdGFnbGluZTogJyszLjk0IE15ciBcdTIwMTQgSGVhdnkgb3JhbmdlIGdpYW50IHN3ZWVwaW5nIHRocm91Z2ggdGhlIGZ1dHVyZS4nLFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ05lYXJseSB0d2ljZSBhcyBtYXNzaXZlIGFzIHRoZSBTdW4gYW5kIG1vdmluZyBzbG93bHksIEhEIDEwMjkyOCB3aWxsIGxpbmdlciBuZWFyIHRoZSBPb3J0IENsb3VkIGxvbmcgZW5vdWdoIHRvIHN0aXIgZGlzdGFudCBpY3kgY29tZXRzLicsXG4gIH0pLFxuICBidWlsZFN0YXIoe1xuICAgIGlkOiAnYWxnb2wnLFxuICAgIG5hbWU6ICdBbGdvbCBUcmlwbGUnLFxuICAgIGNhdGFsb2dJZDogJ0JldGEgUGVyc2VpJyxcbiAgICBzcGVjdHJhbFR5cGU6ICdCbHVlLVdoaXRlIFRyaXBsZSBTeXN0ZW0gKEI4IFYpJyxcbiAgICBjb2xvckhleDogJyM2ZWI1ZmYnLFxuICAgIGNsb3Nlc3RFcG9jaE15cjogLTQuMzAsXG4gICAgY2xvc2VzdERpc3RhbmNlQVU6IDkyMDAwLFxuICAgIHNwZWVkS21TOiAyNC4wLFxuICAgIG1hc3NTb2xhcjogNS44LFxuICAgIHBEaXI6IFstMC40OCwgMC42NiwgMC41OF0sXG4gICAgdkRpcjogWzAuNzYsIDAuNjIsIC0wLjE4XSxcbiAgICB2aXN1YWxSYWRpdXM6IDEuNjIsXG4gICAgcGVydHVyYmF0aW9uU3RyZW5ndGg6IDAuODgsXG4gICAgdGFnbGluZTogJy00LjMwIE15ciBcdTIwMTQgSGVhdnl3ZWlnaHQgdHJpcGxlIHN0YXIgd2l0aCBtYXNzaXZlIGdyYXZpdHkhJyxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdBbHRob3VnaCBBbGdvbCBzdGF5ZWQgbmVhciB0aGUgb3V0ZXIgZWRnZSBvZiB0aGUgT29ydCBDbG91ZCwgaXRzIGNvbWJpbmVkIG1hc3Mgb2YgbmVhcmx5IDYgU3VucyBjcmVhdGVkIGEgaHVnZSBncmF2aXRhdGlvbmFsIHRpZGFsIHJpcHBsZS4nLFxuICB9KSxcbl07XG5cbi8qKlxuICogQ29tcHV0ZXMgYSBzdGFyJ3MgM0Qgd29ybGQgcG9zaXRpb24gYXQgYSBnaXZlbiBlcG9jaCAoTXlyKS5cbiAqIFVzZXMgZXhhY3QgY2xvc2VzdC1hcHByb2FjaCBnZW9tZXRyeSBhdCBgY2xvc2VzdEVwb2NoTXlyYCwgYW5kIGEgcmVhZGFibGVcbiAqIGtpbmVtYXRpYyB0cmF2ZWwgcmF0ZSBzbyBzdGFycyBzd2VlcCBncmFjZWZ1bGx5IGFjcm9zcyB0aGUgM0Qgb2JzZXJ2YXRvcnkgdm9sdW1lLlxuICovXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZVN0YXJXb3JsZFBvc2l0aW9uKFxuICBzdGFyOiBSb2d1ZVN0YXJDb25maWcsXG4gIGVwb2NoTXlyOiBudW1iZXJcbik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHo6IG51bWJlcjsgZGlzdGFuY2VBVTogbnVtYmVyIH0ge1xuICBjb25zdCBkdE15ciA9IGVwb2NoTXlyIC0gc3Rhci5jbG9zZXN0RXBvY2hNeXI7XG4gIGNvbnN0IHJNaW5Xb3JsZCA9IHN0YXIuY2xvc2VzdERpc3RhbmNlQVUgLyBBVV9QRVJfV09STERfVU5JVDtcbiAgLy8gVmlzdWFsIHNwZWVkIGluIHdvcmxkIHVuaXRzIHBlciBNeXIgKGNsYW1wZWQgZ2VudGx5IHNvIGh5cGVyLXZlbG9jaXR5IHN0YXJzIHJlbWFpbiB2aXNpYmxlIG9uIHNjcmVlbilcbiAgY29uc3QgZWZmZWN0aXZlU3BlZWRXb3JsZFBlck15ciA9IE1hdGgubWluKDQ4LCBNYXRoLm1heCgxNCwgc3Rhci5zcGVlZEttUyAqIDAuNTUpKTtcbiAgY29uc3QgYWxvbmdXb3JsZCA9IGR0TXlyICogZWZmZWN0aXZlU3BlZWRXb3JsZFBlck15cjtcblxuICBjb25zdCB4ID0gc3Rhci5wZXJpaGVsaW9uRGlyLnggKiByTWluV29ybGQgKyBzdGFyLnZlbG9jaXR5RGlyLnggKiBhbG9uZ1dvcmxkO1xuICBjb25zdCB5ID0gc3Rhci5wZXJpaGVsaW9uRGlyLnkgKiByTWluV29ybGQgKyBzdGFyLnZlbG9jaXR5RGlyLnkgKiBhbG9uZ1dvcmxkO1xuICBjb25zdCB6ID0gc3Rhci5wZXJpaGVsaW9uRGlyLnogKiByTWluV29ybGQgKyBzdGFyLnZlbG9jaXR5RGlyLnogKiBhbG9uZ1dvcmxkO1xuXG4gIC8vIFJlYWwgcGh5c2ljYWwgZGlzdGFuY2UgaW4gQVUgdXNpbmcgYWN0dWFsIGttL3MgKDEga20vcyA9IDIxMCw5NDUgQVUvTXlyKVxuICBjb25zdCByZWFsQWxvbmdBVSA9IGR0TXlyICogc3Rhci5zcGVlZEttUyAqIDIxMDk0NTtcbiAgY29uc3QgZGlzdGFuY2VBVSA9IE1hdGguaHlwb3Qoc3Rhci5jbG9zZXN0RGlzdGFuY2VBVSwgcmVhbEFsb25nQVUpO1xuXG4gIHJldHVybiB7IHgsIHksIHosIGRpc3RhbmNlQVUgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdEVwb2NoKGVwb2NoTXlyOiBudW1iZXIpOiBzdHJpbmcge1xuICBjb25zdCBhYnMgPSBNYXRoLmFicyhlcG9jaE15cik7XG4gIGlmIChhYnMgPCAwLjAwMDUpIHJldHVybiAnUFJFU0VOVCBEQVkgKDAgeXIpJztcbiAgY29uc3Qgc2lnbiA9IGVwb2NoTXlyID4gMCA/ICcrJyA6ICctJztcbiAgaWYgKGFicyA8IDAuMSkge1xuICAgIGNvbnN0IHlycyA9IE1hdGgucm91bmQoYWJzICogMV8wMDBfMDAwKTtcbiAgICByZXR1cm4gYCR7c2lnbn0ke3lycy50b0xvY2FsZVN0cmluZygpfSB5cmA7XG4gIH1cbiAgcmV0dXJuIGAke3NpZ259JHthYnMudG9GaXhlZCgyKX0gTXlyYDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdEFVKGF1OiBudW1iZXIpOiBzdHJpbmcge1xuICBpZiAoYXUgPj0gMV8wMDBfMDAwKSB7XG4gICAgcmV0dXJuIGAkeyhhdSAvIDFfMDAwXzAwMCkudG9GaXhlZCgyKX1NIEFVYDtcbiAgfVxuICBpZiAoYXUgPj0gMTBfMDAwKSB7XG4gICAgcmV0dXJuIGAke01hdGgucm91bmQoYXUpLnRvTG9jYWxlU3RyaW5nKCl9IEFVYDtcbiAgfVxuICByZXR1cm4gYCR7TWF0aC5yb3VuZChhdSkudG9Mb2NhbGVTdHJpbmcoKX0gQVVgO1xufVxuIiwgImltcG9ydCB0eXBlIHsgQ29uY2VwdEVudHJ5LCBUdXRvcmlhbFN0ZXAsIFVwZ3JhZGVDb25maWcgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICBpZDogJ3dlbGNvbWUnLFxuICAgIHRpdGxlOiAnV2VsY29tZSwgR2FpYSBBc3Ryb21ldHJ5IE5hdmlnYXRvciEnLFxuICAgIGJvZHk6ICdTdGFycyBpbiBvdXIgTWlsa3kgV2F5IGFyZSBhbHdheXMgbW92aW5nISBPdmVyIG1pbGxpb25zIG9mIHllYXJzLCBuZWlnaGJvcmluZyByb2d1ZSBzdGFycyBzbGljZSBuZWFyIG91ciBTb2xhciBTeXN0ZW0gYW5kIHN0aXIgdXAgaWN5IGNvbWV0cyBpbiB0aGUgT29ydCBDbG91ZC4gWW91ciBtaXNzaW9uOiB0cmFjayA4IHBhc3QgYW5kIGZ1dHVyZSBmbHlieXMgYWNyb3NzIC01IHRvICs1IG1pbGxpb24geWVhcnMuJyxcbiAgICBoaW50OiAnQ2xpY2sgXCJOZXh0XCIgdG8gbGVhcm4geW91ciBvYnNlcnZhdG9yeSBjb250cm9scy4nLFxuICAgIGZvY3VzVGFyZ2V0OiAnc2NlbmUnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdvcmJpdF92aWV3JyxcbiAgICB0aXRsZTogJ0V4cGxvcmUgdGhlIDNEIE9vcnQgQ2xvdWQnLFxuICAgIGJvZHk6ICdUaGUgZ29sZGVuIFN1biBzaXRzIGF0IHRoZSBjZW50ZXIsIHN1cnJvdW5kZWQgYnkgdGhlIGdsb3dpbmcgY3lhbiBJbm5lciBPb3J0IENsb3VkIGFuZCBibHVlIE91dGVyIE9vcnQgQ2xvdWRcdTIwMTRhIGdpYW50IGJ1YmJsZSBvZiBpY3kgY29tZXRzLiBEcmFnIHRoZSAzRCB2aWV3IHRvIG9yYml0IGFuZCBzY3JvbGwgb3IgcGluY2ggdG8gem9vbS4nLFxuICAgIGhpbnQ6ICdUcnkgb3JiaXRpbmcgdGhlIDNEIHN0YXIgbWFwLCB0aGVuIGNsaWNrIFwiTmV4dFwiLicsXG4gICAgZm9jdXNUYXJnZXQ6ICdzY2VuZScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3RyYWNlX3ZlY3RvcicsXG4gICAgdGl0bGU6IFwiU3RlcCAxOiBUcmFjZSBTY2hvbHoncyBTdGFyXCIsXG4gICAgYm9keTogXCJTY2hvbHoncyBTdGFyIChzZWxlY3RlZCBub3chKSBncmF6ZWQgb3VyIE91dGVyIE9vcnQgQ2xvdWQgNzAsMDAwIHllYXJzIGFnby4gQ2xpY2sgJ1RyYWNlIFZlY3Rvcicgb24gdGhlIHJpZ2h0IHBhbmVsIChvciBwcmVzcyBTUEFDRSkgdG8gbG9jayBvbnRvIGl0cyAzRCBHYWlhIHZlbG9jaXR5IHBhdGggYW5kIHJldmVhbCBpdHMgY2xvc2VzdCBhcHByb2FjaCBkaXN0YW5jZS5cIixcbiAgICBoaW50OiAnQ2xpY2sgXCJUcmFjZSBWZWN0b3JcIiB0byBsb2NrIGl0cyBnbG93aW5nIDNEIHBhdGghJyxcbiAgICBmb2N1c1RhcmdldDogJ3RyYWNlLWJ0bicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3RpbWVsaW5lX2FuZF9taXRpZ2F0ZScsXG4gICAgdGl0bGU6ICdTdGVwIDI6IFNjcnViIFRpbWUsIEZvcmVjYXN0ICYgRGFtcGVuIFdhdmVzJyxcbiAgICBib2R5OiBcIlVzZSB0aGUgVGltZWxpbmUgU2NydWJiZXIgYXQgdGhlIGJvdHRvbSB0byB0cmF2ZWwgZnJvbSAtNSBNeXIgdG8gKzUgTXlyXHUyMDE0aW5jbHVkaW5nIG9yYW5nZSBkd2FyZiBHbGllc2UgNzEwJ3MgZHJhbWF0aWMgKzEuMjkgTXlyIHBsdW5nZSEgV2hlbiBhIHRyYWNlZCBzdGFyIG5lYXJzIGNsb3Nlc3QgYXBwcm9hY2gsIGNsaWNrICdGb3JlY2FzdCBQYXNzJyAoRikgZm9yIGJvbnVzIFJlc2VhcmNoIFBvaW50cyBhbmQgZmlyZSB0aGUgJ1BlcnR1cmJhdGlvbiBEYW1wZW5lcicgKEQpIHRvIGNhbG0gY29tZXQgd2F2ZXMgYmVmb3JlIE9vcnQgU3RhYmlsaXR5IGRyb3BzIHRvIDAlLlwiLFxuICAgIGhpbnQ6ICdZb3UgYXJlIHJlYWR5ISBDbGljayBcIlN0YXJ0IE1pc3Npb25cIiB0byB0YWtlIGNvbW1hbmQuJyxcbiAgICBmb2N1c1RhcmdldDogJ3RpbWVsaW5lJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBFRFVDQVRJT05BTF9DT05DRVBUUzogUmVjb3JkPHN0cmluZywgQ29uY2VwdEVudHJ5PiA9IHtcbiAgb29ydF9jbG91ZDoge1xuICAgIGlkOiAnb29ydF9jbG91ZCcsXG4gICAgdGl0bGU6ICdUaGUgT29ydCBDbG91ZCcsXG4gICAgYmFkZ2U6ICdTT0xBUiBTWVNURU0gQk9VTkRBUlknLFxuICAgIHN1bW1hcnk6XG4gICAgICAnQSB2YXN0LCBzcGhlcmljYWwgc2hlbGwgb2YgdHJpbGxpb25zIG9mIGljeSBvYmplY3RzIHN1cnJvdW5kaW5nIG91ciBTb2xhciBTeXN0ZW0gZnJvbSBhYm91dCAyLDAwMCBBVSBvdXQgdG8gMTAwLDAwMCBBVS4gSXQgaXMgdGhlIGhvbWUgb2YgbG9uZy1wZXJpb2QgY29tZXRzLicsXG4gICAgYW5hbG9neTpcbiAgICAgICdJZiBFYXJ0aCB3ZXJlIGEgdGlueSBtYXJibGUgMSBmb290IGZyb20gdGhlIFN1biwgdGhlIE91dGVyIE9vcnQgQ2xvdWQgd291bGQgc3RyZXRjaCBuZWFybHkgMjAgbWlsZXMgYXdheSBpbiBldmVyeSBkaXJlY3Rpb24hJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ0FzdHJvbm9tZXJzIHN0dWR5IGNvbWV0IG9yYml0cyB0byBtYXAgdGhlIE9vcnQgQ2xvdWQgYmVjYXVzZSBpdHMgaWN5IG9iamVjdHMgYXJlIHRvbyBmYWludCBhbmQgZGlzdGFudCB0byBzZWUgZGlyZWN0bHkuJyxcbiAgfSxcbiAgYXN0cm9ub21pY2FsX3VuaXQ6IHtcbiAgICBpZDogJ2FzdHJvbm9taWNhbF91bml0JyxcbiAgICB0aXRsZTogJ0FzdHJvbm9taWNhbCBVbml0IChBVSknLFxuICAgIGJhZGdlOiAnU1BBQ0UgTUVBU1VSRU1FTlQnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnMSBBVSBpcyB0aGUgYXZlcmFnZSBkaXN0YW5jZSBiZXR3ZWVuIEVhcnRoIGFuZCB0aGUgU3VuXHUyMDE0YWJvdXQgMTUwIG1pbGxpb24ga2lsb21ldGVycyAoOTMgbWlsbGlvbiBtaWxlcykuJyxcbiAgICBhbmFsb2d5OlxuICAgICAgJ0xpZ2h0IHRha2VzIDggbWludXRlcyB0byB0cmF2ZWwgMSBBVS4gQXQgMTAsMDAwIEFVICh3aGVyZSBHbGllc2UgNzEwIHdpbGwgcGFzcyksIHN1bmxpZ2h0IHRha2VzIG5lYXJseSB0d28gZnVsbCBtb250aHMgdG8gYXJyaXZlIScsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdBc3Ryb25vbWVycyB1c2UgQVUgaW5zdGVhZCBvZiBtaWxlcyBvciBraWxvbWV0ZXJzIHNvIFNvbGFyIFN5c3RlbSBkaXN0YW5jZXMgc3RheSBlYXN5IHRvIHJlYWQgYW5kIGNvbXBhcmUuJyxcbiAgfSxcbiAgcHJvcGVyX21vdGlvbjoge1xuICAgIGlkOiAncHJvcGVyX21vdGlvbicsXG4gICAgdGl0bGU6ICczRCBWZWxvY2l0eSAmIFByb3BlciBNb3Rpb24nLFxuICAgIGJhZGdlOiAnR0FJQSBBU1RST01FVFJZJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ1N0YXJzIGFyZSBub3QgZml4ZWQgaW4gdGhlIHNreSEgQnkgY29tYmluaW5nIHNpZGV3YXlzIGRyaWZ0IChcInByb3BlciBtb3Rpb25cIikgd2l0aCB0b3dhcmQvYXdheSBzcGVlZCAoXCJyYWRpYWwgdmVsb2NpdHlcIiksIHRoZSBHYWlhIHNwYWNlY3JhZnQgY2FsY3VsYXRlcyBlYWNoIHN0YXJcXCdzIHRydWUgM0QgcGF0aC4nLFxuICAgIGFuYWxvZ3k6XG4gICAgICAnSXQgaXMgbGlrZSB0cmFja2luZyBhbiBhaXJwbGFuZSBmcm9tIHRoZSBncm91bmRcdTIwMTRrbm93aW5nIGJvdGggaG93IGZhc3QgaXQgbW92ZXMgYWNyb3NzIHRoZSBza3kgYW5kIHdoZXRoZXIgaXQgaXMgZmx5aW5nIGNsb3NlciBvciBmYXJ0aGVyIHRlbGxzIHlvdSB3aGVyZSBpdCB3aWxsIGJlIGxhdGVyLicsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdFU0FcXCdzIEdhaWEgbWlzc2lvbiBoYXMgbWVhc3VyZWQgdGhlIDNEIHBvc2l0aW9ucyBhbmQgbW90aW9ucyBvZiBuZWFybHkgMiBiaWxsaW9uIHN0YXJzIGluIG91ciBnYWxheHkuJyxcbiAgfSxcbiAgZ3Jhdml0YXRpb25hbF9wZXJ0dXJiYXRpb246IHtcbiAgICBpZDogJ2dyYXZpdGF0aW9uYWxfcGVydHVyYmF0aW9uJyxcbiAgICB0aXRsZTogJ0dyYXZpdGF0aW9uYWwgUGVydHVyYmF0aW9uJyxcbiAgICBiYWRnZTogJ09SQklUQUwgUEhZU0lDUycsXG4gICAgc3VtbWFyeTpcbiAgICAgICdXaGVuIGEgcm9ndWUgc3RhciBwYXNzZXMgbmVhciB0aGUgT29ydCBDbG91ZCwgaXRzIGdyYXZpdHkgZ2VudGx5IHR1Z3Mgb24gaWN5IGNvbWV0cywgbnVkZ2luZyB0aGVtIG91dCBvZiB0aGVpciBzdGFibGUgb3JiaXRzIGFuZCBzZW5kaW5nIHNvbWUgZGl2aW5nIHRvd2FyZCB0aGUgaW5uZXIgU29sYXIgU3lzdGVtLicsXG4gICAgYW5hbG9neTpcbiAgICAgICdJbWFnaW5lIGEgc3BlZWRib2F0IHBhc3NpbmcgYSBjYWxtIHBvbmQgY292ZXJlZCBpbiBmbG9hdGluZyBsZWF2ZXNcdTIwMTRpdHMgd2FrZSByaXBwbGVzIG91dHdhcmQgYW5kIHB1c2hlcyBsZWF2ZXMgaW50byBuZXcgcGF0aHMuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ0Nsb3NlIHN0ZWxsYXIgZmx5YnlzIGhhcHBlbiByb3VnaGx5IGV2ZXJ5IGZldyBodW5kcmVkIHRob3VzYW5kIHllYXJzIGFuZCBzbG93bHkgcmVmcmVzaCBFYXJ0aFxcJ3Mgc3VwcGx5IG9mIGJyaWdodCBsb25nLXBlcmlvZCBjb21ldHMuJyxcbiAgfSxcbiAgc2Nob2x6X3N0YXI6IHtcbiAgICBpZDogJ3NjaG9sel9zdGFyJyxcbiAgICB0aXRsZTogXCJTY2hvbHoncyBTdGFyIEJpbmFyeSAoLTcwLDAwMCB5cilcIixcbiAgICBiYWRnZTogJ0hJU1RPUklDIEZMWUJZJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0p1c3QgNzAsMDAwIHllYXJzIGFnb1x1MjAxNHdoZW4gZWFybHkgaHVtYW5zIGxpdmVkIG9uIEVhcnRoXHUyMDE0dGhpcyB0aW55IHJlZCBkd2FyZiBhbmQgYnJvd24gZHdhcmYgcGFpciBwYXNzZWQgYWJvdXQgNTIsMDAwIEFVIGZyb20gb3VyIFN1biwgc2xpY2luZyB0aHJvdWdoIHRoZSBPdXRlciBPb3J0IENsb3VkLicsXG4gICAgYW5hbG9neTpcbiAgICAgICdFdmVuIGF0IGl0cyBjbG9zZXN0LCBpdCB3YXMgNTAgdGltZXMgdG9vIGRpbSBmb3IgaHVtYW4gZXllc1x1MjAxNGV4Y2VwdCBkdXJpbmcgYnJpZWYgbWFnbmV0aWMgZmxhcmVzIHRoYXQgbWlnaHQgaGF2ZSBtYWRlIGl0IHR3aW5rbGUgZmFpbnRseSBmb3IgbWludXRlcyEnLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnRGlzY292ZXJlZCBieSBhc3Ryb25vbWVyIFJhbGYtRGlldGVyIFNjaG9seiBpbiAyMDEzIGFuZCBjb25maXJtZWQgYnkgM0QgdmVsb2NpdHkgdHJhY2luZyB0byBiZSB0aGUgY2xvc2VzdCBrbm93biByZWNlbnQgc3RlbGxhciB2aXNpdG9yLicsXG4gIH0sXG4gIGdsaWVzZV83MTA6IHtcbiAgICBpZDogJ2dsaWVzZV83MTAnLFxuICAgIHRpdGxlOiBcIkdsaWVzZSA3MTAncyBGdXR1cmUgUGx1bmdlICgrMS4yOSBNeXIpXCIsXG4gICAgYmFkZ2U6ICdNQUpPUiBGVVRVUkUgRkxZQlknLFxuICAgIHN1bW1hcnk6XG4gICAgICAnSW4gMS4yOSBtaWxsaW9uIHllYXJzLCBvcmFuZ2UgZHdhcmYgR2xpZXNlIDcxMCB3aWxsIHBsdW5nZSB0byByb3VnaGx5IDEwLDYwMCBBVSBmcm9tIHRoZSBTdW5cdTIwMTRkZWVwIGluc2lkZSB0aGUgSW5uZXIgT29ydCBDbG91ZCEnLFxuICAgIGFuYWxvZ3k6XG4gICAgICAnVGhhdCBpcyBhYm91dCAzNTAgdGltZXMgZmFydGhlciB0aGFuIE5lcHR1bmUsIHlldCBjbG9zZSBlbm91Z2ggdG8gc2hpbmUgYXMgYnJpZ2h0bHkgYXMgTWFycyBpbiBFYXJ0aFxcJ3MgbmlnaHQgc2t5IGFuZCB0cmlnZ2VyIGEgY29tZXQgc2hvd2VyIGxhc3RpbmcgbWlsbGlvbnMgb2YgeWVhcnMuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ0dhaWEgRGF0YSBSZWxlYXNlIDMgcmVmaW5lZCBHbGllc2UgNzEwXFwncyB0cmFqZWN0b3J5LCBtYWtpbmcgaXQgdGhlIGNsb3Nlc3Qga25vd24gZnV0dXJlIHN0ZWxsYXIgZW5jb3VudGVyLicsXG4gIH0sXG4gIHVwZ3JhZGVzX3VubG9ja2VkOiB7XG4gICAgaWQ6ICd1cGdyYWRlc191bmxvY2tlZCcsXG4gICAgdGl0bGU6ICdPYnNlcnZhdG9yeSBVcGdyYWRlcyBSZWFkeSEnLFxuICAgIGJhZGdlOiAnQVNUUk9NRVRSWSBUT09MUycsXG4gICAgc3VtbWFyeTpcbiAgICAgICdZb3UgZWFybmVkIGVub3VnaCBSZXNlYXJjaCBQb2ludHMgdG8gdXBncmFkZSB5b3VyIEdhaWEgb2JzZXJ2YXRvcnkhIE9wZW4gdGhlIFVwZ3JhZGVzIGRyYXdlciB0byBib29zdCB5b3VyIFBhcmFsbGF4IFNlbnNvciwgUGVydHVyYmF0aW9uIERhbXBlbmVyLCBQcmVkaWN0aW9uIExlbnMsIG9yIFRpbWUtU2NydWIgc3BlZWQuJyxcbiAgICBhbmFsb2d5OlxuICAgICAgJ0p1c3QgbGlrZSByZWFsIHNwYWNlIG1pc3Npb25zIHJlY2VpdmUgc29mdHdhcmUgYW5kIGNhbGlicmF0aW9uIHVwZ3JhZGVzIHdoaWxlIGluIG9yYml0LCBiZXR0ZXIgdG9vbHMgbGV0IHlvdSBwcmVkaWN0IGZseWJ5cyBzb29uZXIgYW5kIHByb3RlY3QgdGhlIE9vcnQgQ2xvdWQgbW9yZSBlZmZpY2llbnRseS4nLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnUmVhbCBhc3Ryb21ldHJ5IHBpcGVsaW5lcyBpbXByb3ZlIGFjY3VyYWN5IHdpdGggZWFjaCBuZXcgR2FpYSBEYXRhIFJlbGVhc2UgKERSMSwgRFIyLCBEUjMsIGFuZCB1cGNvbWluZyBEUjQpLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgVVBHUkFERV9DT05GSUdTOiBVcGdyYWRlQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogJ3BhcmFsbGF4JyxcbiAgICBuYW1lOiAnR2FpYSBQYXJhbGxheCBTZW5zb3InLFxuICAgIHJlYWxXb3JsZFRvb2w6ICdNaWNyby1hcmNzZWNvbmQgU3RlbGxhciBQYXJhbGxheCcsXG4gICAgZGVzY3JpcHRpb246ICdCb29zdHMgc3Rhci12ZWN0b3Igc2Nhbm5pbmcgcHJlY2lzaW9uIGFuZCBhd2FyZHMgKzI1JSBib251cyBSZXNlYXJjaCBQb2ludHMgcGVyIHRyYWNlZCBzdGFyLicsXG4gICAgbWF4TGV2ZWw6IDMsXG4gICAgY29zdHM6IFsxMjAsIDI0MCwgNDAwXSxcbiAgICBlZmZlY3RTdW1tYXJ5OiBbJysyNSUgVHJhY2UgUlAnLCAnKzUwJSBUcmFjZSBSUCArIEF1dG8tSGlnaGxpZ2h0JywgJys4MCUgVHJhY2UgUlAgKyBGdWxsIERlZXAgU2NhbiddLFxuICB9LFxuICB7XG4gICAgaWQ6ICdkYW1wZW5lcicsXG4gICAgbmFtZTogJ1BlcnR1cmJhdGlvbiBEYW1wZW5lcicsXG4gICAgcmVhbFdvcmxkVG9vbDogJ0dyYXZpdGF0aW9uYWwgVGlkYWwgTW9kZWxpbmcnLFxuICAgIGRlc2NyaXB0aW9uOiAnU3RyZW5ndGhlbnMgaGFybW9uaWMgY29tZXQgc3RhYmlsaXphdGlvbiB3YXZlcywgcmVzdG9yaW5nIG1vcmUgU3RhYmlsaXR5IHBlciBwdWxzZSBhbmQgbG93ZXJpbmcgRW5lcmd5IGNvc3QuJyxcbiAgICBtYXhMZXZlbDogMyxcbiAgICBjb3N0czogWzE0MCwgMjYwLCA0MjBdLFxuICAgIGVmZmVjdFN1bW1hcnk6IFsnKzE0JSBTdGFiaWxpdHkgLyAyNCBFbmVyZ3knLCAnKzIyJSBTdGFiaWxpdHkgLyAyMCBFbmVyZ3knLCAnKzMwJSBTdGFiaWxpdHkgLyAxNiBFbmVyZ3knXSxcbiAgfSxcbiAge1xuICAgIGlkOiAncHJlZGljdGlvbicsXG4gICAgbmFtZTogJ1ZlY3RvciBQcmVkaWN0aW9uIExlbnMnLFxuICAgIHJlYWxXb3JsZFRvb2w6ICdOLUJvZHkgT3JiaXRhbCBJbnRlZ3JhdG9yJyxcbiAgICBkZXNjcmlwdGlvbjogJ1dpZGVucyB0aGUgY2xvc2VzdC1hcHByb2FjaCBmb3JlY2FzdCB3aW5kb3cgYW5kIGJvb3N0cyBGb3JlY2FzdCBhY2N1cmFjeSBib251cyBSZXNlYXJjaCBQb2ludHMuJyxcbiAgICBtYXhMZXZlbDogMyxcbiAgICBjb3N0czogWzEzMCwgMjUwLCAzODBdLFxuICAgIGVmZmVjdFN1bW1hcnk6IFsnMS41eCBGb3JlY2FzdCBXaW5kb3cgKyAzMCUgQm9udXMnLCAnMi4yeCBGb3JlY2FzdCBXaW5kb3cgKyA2MCUgQm9udXMnLCAnMy4weCBGb3JlY2FzdCBXaW5kb3cgKyAxMDAlIEJvbnVzJ10sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3RpbWVzY3J1YicsXG4gICAgbmFtZTogJ1RpbWUtU2NydWIgQm9vc3QnLFxuICAgIHJlYWxXb3JsZFRvb2w6ICdFcGhlbWVyaXMgRmFzdC1Gb3J3YXJkIFNvbHZlcicsXG4gICAgZGVzY3JpcHRpb246ICdVbmxvY2tzIGhpZ2hlciB3YXJwIHNwZWVkcyBhY3Jvc3MgKy8tIDUgTXlyIGFuZCBzcGVlZHMgdXAgQXN0cm9tZXRyeSBFbmVyZ3kgcmVnZW5lcmF0aW9uLicsXG4gICAgbWF4TGV2ZWw6IDMsXG4gICAgY29zdHM6IFsxMTAsIDIyMCwgMzYwXSxcbiAgICBlZmZlY3RTdW1tYXJ5OiBbJ1VubG9ja3MgNnggV2FycCArIDEuM3ggRW5lcmd5JywgJ1VubG9ja3MgMTB4IFdhcnAgKyAxLjZ4IEVuZXJneScsICdVbmxvY2tzIDE2eCBXYXJwICsgMi4weCBFbmVyZ3knXSxcbiAgfSxcbl07XG4iLCAiaW1wb3J0ICogYXMgVEhSRUUgZnJvbSAndGhyZWUnO1xuaW1wb3J0IHsgT3JiaXRDb250cm9scyB9IGZyb20gJ3RocmVlL2FkZG9ucy9jb250cm9scy9PcmJpdENvbnRyb2xzLmpzJztcbmltcG9ydCB7IEdMVEZMb2FkZXIgfSBmcm9tICd0aHJlZS9hZGRvbnMvbG9hZGVycy9HTFRGTG9hZGVyLmpzJztcbmltcG9ydCB7IEVmZmVjdENvbXBvc2VyIH0gZnJvbSAndGhyZWUvYWRkb25zL3Bvc3Rwcm9jZXNzaW5nL0VmZmVjdENvbXBvc2VyLmpzJztcbmltcG9ydCB7IFJlbmRlclBhc3MgfSBmcm9tICd0aHJlZS9hZGRvbnMvcG9zdHByb2Nlc3NpbmcvUmVuZGVyUGFzcy5qcyc7XG5pbXBvcnQgeyBVbnJlYWxCbG9vbVBhc3MgfSBmcm9tICd0aHJlZS9hZGRvbnMvcG9zdHByb2Nlc3NpbmcvVW5yZWFsQmxvb21QYXNzLmpzJztcbmltcG9ydCB7IE91dHB1dFBhc3MgfSBmcm9tICd0aHJlZS9hZGRvbnMvcG9zdHByb2Nlc3NpbmcvT3V0cHV0UGFzcy5qcyc7XG5pbXBvcnQge1xuICBBVV9QRVJfV09STERfVU5JVCxcbiAgSU5ORVJfT09SVF9BVSxcbiAgTUFYX0VQT0NIX01ZUixcbiAgTUlOX0VQT0NIX01ZUixcbiAgT1VURVJfT09SVF9BVSxcbiAgY29tcHV0ZVN0YXJXb3JsZFBvc2l0aW9uLFxufSBmcm9tICcuLi9kYXRhL3N0YXJzJztcbmltcG9ydCB0eXBlIHsgUm9ndWVTdGFyUnVudGltZSwgVmVjMyB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IHdhcm11cFNoYWRlcnMgfSBmcm9tICcuLi9zaGFkZXJXYXJtdXAnO1xuXG5pbnRlcmZhY2UgU3RhclZpc3VhbCB7XG4gIGlkOiBzdHJpbmc7XG4gIHJvb3Q6IFRIUkVFLkdyb3VwO1xuICBjb3JlTWVzaDogVEhSRUUuTWVzaDtcbiAgaGFsb01lc2g6IFRIUkVFLk1lc2g7XG4gIGNvbXBhbmlvbk1lc2g/OiBUSFJFRS5NZXNoO1xuICBoaXRNZXNoOiBUSFJFRS5NZXNoO1xuICB0cmFja0xpbmU6IFRIUkVFLkxpbmU7XG4gIHRyYWNrTWF0OiBUSFJFRS5MaW5lQmFzaWNNYXRlcmlhbDtcbiAgdmVsb2NpdHlBcnJvdzogVEhSRUUuR3JvdXA7XG4gIHBlcmloZWxpb25Ob2RlOiBUSFJFRS5NZXNoO1xuICBwZXJpaGVsaW9uTGluZTogVEhSRUUuTGluZTtcbiAgcGVyaWhlbGlvbkxpbmVNYXQ6IFRIUkVFLkxpbmVCYXNpY01hdGVyaWFsO1xuICByaXBwbGVSaW5nOiBUSFJFRS5NZXNoO1xuICByaXBwbGVNYXQ6IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsO1xuICBzZWxlY3Rpb25SaW5nOiBUSFJFRS5NZXNoO1xufVxuXG5pbnRlcmZhY2UgQ29tZXRTZWVkIHtcbiAgYmFzZVJhZGl1czogbnVtYmVyO1xuICB0aGV0YTogbnVtYmVyO1xuICBwaGk6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgU3BhY2VTY2VuZSB7XG4gIHB1YmxpYyByZWFkb25seSByZW5kZXJlcjogVEhSRUUuV2ViR0xSZW5kZXJlcjtcbiAgcHVibGljIHJlYWRvbmx5IHNjZW5lOiBUSFJFRS5TY2VuZTtcbiAgcHVibGljIHJlYWRvbmx5IGNhbWVyYTogVEhSRUUuUGVyc3BlY3RpdmVDYW1lcmE7XG4gIHB1YmxpYyByZWFkb25seSBjb21wb3NlcjogRWZmZWN0Q29tcG9zZXI7XG4gIHB1YmxpYyByZWFkb25seSBjb250cm9sczogT3JiaXRDb250cm9scztcblxuICBwcml2YXRlIHJlYWRvbmx5IGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgc3RhclZpc3VhbHMgPSBuZXcgTWFwPHN0cmluZywgU3RhclZpc3VhbD4oKTtcbiAgcHJpdmF0ZSByZWFkb25seSBoaXRNZXNoZXM6IFRIUkVFLk1lc2hbXSA9IFtdO1xuICBwcml2YXRlIHJlYWRvbmx5IHJheWNhc3RlciA9IG5ldyBUSFJFRS5SYXljYXN0ZXIoKTtcbiAgcHJpdmF0ZSByZWFkb25seSBwb2ludGVyTkRDID0gbmV3IFRIUkVFLlZlY3RvcjIoKTtcblxuICBwcml2YXRlIHN1bkNvcm9uYU1hdCE6IFRIUkVFLlNoYWRlck1hdGVyaWFsO1xuICBwcml2YXRlIG9vcnRDb21ldHMhOiBUSFJFRS5JbnN0YW5jZWRNZXNoO1xuICBwcml2YXRlIGNvbWV0U2VlZHM6IENvbWV0U2VlZFtdID0gW107XG4gIHByaXZhdGUgcmVhZG9ubHkgY29tZXRDb3VudCA9IDE0MDA7XG4gIHByaXZhdGUgcmVhZG9ubHkgZHVtbXkgPSBuZXcgVEhSRUUuT2JqZWN0M0QoKTtcbiAgcHJpdmF0ZSByZWFkb25seSB0bXBDb2xvciA9IG5ldyBUSFJFRS5Db2xvcigpO1xuICBwcml2YXRlIHJlYWRvbmx5IGJhc2VDb21ldENvbG9yID0gbmV3IFRIUkVFLkNvbG9yKCcjNzhjOGZmJyk7XG4gIHByaXZhdGUgcmVhZG9ubHkgcGVydHVyYmVkQ29tZXRDb2xvciA9IG5ldyBUSFJFRS5Db2xvcignI2ZmYWE0NCcpO1xuICBwcml2YXRlIHJlYWRvbmx5IGRhbXBlbmVkQ29tZXRDb2xvciA9IG5ldyBUSFJFRS5Db2xvcignIzVlZjJkNicpO1xuXG4gIHByaXZhdGUgZ2FpYUdyb3VwOiBUSFJFRS5Hcm91cDtcbiAgcHJpdmF0ZSBnYWlhQmVhbUxpbmUhOiBUSFJFRS5MaW5lO1xuICBwcml2YXRlIGdhaWFCZWFtTWF0ITogVEhSRUUuTGluZUJhc2ljTWF0ZXJpYWw7XG4gIHByaXZhdGUgZGFtcGVuZXJTcGhlcmUhOiBUSFJFRS5NZXNoO1xuICBwcml2YXRlIGRhbXBlbmVyTWF0ITogVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWw7XG4gIHByaXZhdGUgZGFtcGVuZXJQdWxzZVRpbWUgPSAtMTtcblxuICBwcml2YXRlIGNhbWVyYUxlcnBUYXJnZXQ6IFRIUkVFLlZlY3RvcjMgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBjYW1lcmFMZXJwUG9zOiBUSFJFRS5WZWN0b3IzIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY2FtZXJhTGVycEFscGhhID0gMDtcblxuICBwcml2YXRlIHBvaW50ZXJEb3duUG9zID0geyB4OiAwLCB5OiAwIH07XG4gIHByaXZhdGUgb25TdGFyQ2xpY2tlZDogKHN0YXJJZDogc3RyaW5nKSA9PiB2b2lkO1xuICBwcml2YXRlIGVsYXBzZWRWaXN1YWxUaW1lID0gMDtcbiAgcHJpdmF0ZSBjb250ZXh0TG9zdCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsIG9uU3RhckNsaWNrZWQ6IChzdGFySWQ6IHN0cmluZykgPT4gdm9pZCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIHRoaXMub25TdGFyQ2xpY2tlZCA9IG9uU3RhckNsaWNrZWQ7XG5cbiAgICB0aGlzLnJlbmRlcmVyID0gbmV3IFRIUkVFLldlYkdMUmVuZGVyZXIoe1xuICAgICAgY2FudmFzLFxuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgcG93ZXJQcmVmZXJlbmNlOiAnaGlnaC1wZXJmb3JtYW5jZScsXG4gICAgfSk7XG4gICAgdGhpcy5yZW5kZXJlci5zZXRQaXhlbFJhdGlvKE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDEuNSkpO1xuICAgIHRoaXMucmVuZGVyZXIub3V0cHV0Q29sb3JTcGFjZSA9IFRIUkVFLlNSR0JDb2xvclNwYWNlO1xuICAgIHRoaXMucmVuZGVyZXIudG9uZU1hcHBpbmcgPSBUSFJFRS5BQ0VTRmlsbWljVG9uZU1hcHBpbmc7XG4gICAgdGhpcy5yZW5kZXJlci50b25lTWFwcGluZ0V4cG9zdXJlID0gMS4wNTtcblxuICAgIHRoaXMuc2NlbmUgPSBuZXcgVEhSRUUuU2NlbmUoKTtcbiAgICB0aGlzLnNjZW5lLmZvZyA9IG5ldyBUSFJFRS5Gb2dFeHAyKCcjMDQwODE2JywgMC4wMDIyKTtcblxuICAgIGNvbnN0IHcgPSBNYXRoLm1heCgxLCB3aW5kb3cuaW5uZXJXaWR0aCk7XG4gICAgY29uc3QgaCA9IE1hdGgubWF4KDEsIHdpbmRvdy5pbm5lckhlaWdodCk7XG4gICAgdGhpcy5jYW1lcmEgPSBuZXcgVEhSRUUuUGVyc3BlY3RpdmVDYW1lcmEoNDgsIHcgLyBoLCAwLjUsIDY1MCk7XG4gICAgdGhpcy5jYW1lcmEucG9zaXRpb24uc2V0KDM0LCAzMCwgNTYpO1xuXG4gICAgdGhpcy5jb250cm9scyA9IG5ldyBPcmJpdENvbnRyb2xzKHRoaXMuY2FtZXJhLCBjYW52YXMpO1xuICAgIHRoaXMuY29udHJvbHMuZW5hYmxlRGFtcGluZyA9IHRydWU7XG4gICAgdGhpcy5jb250cm9scy5kYW1waW5nRmFjdG9yID0gMC4wNztcbiAgICB0aGlzLmNvbnRyb2xzLm1pbkRpc3RhbmNlID0gMTI7XG4gICAgdGhpcy5jb250cm9scy5tYXhEaXN0YW5jZSA9IDEzNTtcbiAgICB0aGlzLmNvbnRyb2xzLm1heFBvbGFyQW5nbGUgPSBNYXRoLlBJICogMC45NDtcbiAgICB0aGlzLmNvbnRyb2xzLm1pblBvbGFyQW5nbGUgPSBNYXRoLlBJICogMC4wNjtcbiAgICB0aGlzLmNvbnRyb2xzLnRhcmdldC5zZXQoMCwgMCwgMCk7XG5cbiAgICAvLyBQb3N0LXByb2Nlc3Npbmcgd2l0aCBkaXNjaXBsaW5lZCBzZWxlY3RpdmUgYmxvb21cbiAgICB0aGlzLmNvbXBvc2VyID0gbmV3IEVmZmVjdENvbXBvc2VyKHRoaXMucmVuZGVyZXIpO1xuICAgIGNvbnN0IHJlbmRlclBhc3MgPSBuZXcgUmVuZGVyUGFzcyh0aGlzLnNjZW5lLCB0aGlzLmNhbWVyYSk7XG4gICAgY29uc3QgYmxvb21QYXNzID0gbmV3IFVucmVhbEJsb29tUGFzcyhcbiAgICAgIG5ldyBUSFJFRS5WZWN0b3IyKE1hdGguZmxvb3IodyAvIDIpLCBNYXRoLmZsb29yKGggLyAyKSksXG4gICAgICAwLjQyLCAvLyBzdHJlbmd0aFxuICAgICAgMC40NSwgLy8gcmFkaXVzXG4gICAgICAwLjg1ICAvLyBoaWdoIHRocmVzaG9sZCBmb3Igc2VsZWN0aXZlIGdsb3dcbiAgICApO1xuICAgIGNvbnN0IG91dHB1dFBhc3MgPSBuZXcgT3V0cHV0UGFzcygpO1xuICAgIHRoaXMuY29tcG9zZXIuYWRkUGFzcyhyZW5kZXJQYXNzKTtcbiAgICB0aGlzLmNvbXBvc2VyLmFkZFBhc3MoYmxvb21QYXNzKTtcbiAgICB0aGlzLmNvbXBvc2VyLmFkZFBhc3Mob3V0cHV0UGFzcyk7XG5cbiAgICB0aGlzLmdhaWFHcm91cCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuICAgIHRoaXMuc2NlbmUuYWRkKHRoaXMuZ2FpYUdyb3VwKTtcblxuICAgIHRoaXMuc2V0dXBMaWdodHMoKTtcbiAgICB0aGlzLmJ1aWxkU3BhY2VEb21lKCk7XG4gICAgdGhpcy5idWlsZEJhY2tncm91bmRTdGFyZmllbGQoKTtcbiAgICB0aGlzLmJ1aWxkU3VuQW5kU29sYXJTeXN0ZW0oKTtcbiAgICB0aGlzLmJ1aWxkT29ydENsb3VkUmluZ3NBbmRDb21ldHMoKTtcbiAgICB0aGlzLmJ1aWxkR2FpYUJlYW1BbmREYW1wZW5lcigpO1xuICAgIHRoaXMubG9hZEdhaWFQcm9iZU1vZGVsKCk7XG4gICAgdGhpcy5iaW5kSW5wdXRFdmVudHMoKTtcblxuICAgIHRoaXMucmVzaXplKHcsIGgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cExpZ2h0cygpOiB2b2lkIHtcbiAgICBjb25zdCBoZW1pID0gbmV3IFRIUkVFLkhlbWlzcGhlcmVMaWdodCgnIzllYzVmZicsICcjMTgyNDQyJywgMS40KTtcbiAgICB0aGlzLnNjZW5lLmFkZChoZW1pKTtcblxuICAgIGNvbnN0IGtleSA9IG5ldyBUSFJFRS5EaXJlY3Rpb25hbExpZ2h0KCcjZmZmMmQ2JywgMi4yKTtcbiAgICBrZXkucG9zaXRpb24uc2V0KDIyLCAzNSwgMjApO1xuICAgIHRoaXMuc2NlbmUuYWRkKGtleSk7XG5cbiAgICBjb25zdCByaW0gPSBuZXcgVEhSRUUuRGlyZWN0aW9uYWxMaWdodCgnIzRjYzlmMCcsIDAuOSk7XG4gICAgcmltLnBvc2l0aW9uLnNldCgtMjgsIC0xNCwgLTIyKTtcbiAgICB0aGlzLnNjZW5lLmFkZChyaW0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFNwYWNlRG9tZSgpOiB2b2lkIHtcbiAgICBjb25zdCBnZW8gPSBuZXcgVEhSRUUuU3BoZXJlR2VvbWV0cnkoMzIwLCAzMiwgMjApO1xuICAgIGNvbnN0IG1hdCA9IG5ldyBUSFJFRS5TaGFkZXJNYXRlcmlhbCh7XG4gICAgICBzaWRlOiBUSFJFRS5CYWNrU2lkZSxcbiAgICAgIGRlcHRoV3JpdGU6IGZhbHNlLFxuICAgICAgdW5pZm9ybXM6IHtcbiAgICAgICAgdVplbml0aDogeyB2YWx1ZTogbmV3IFRIUkVFLkNvbG9yKCcjMDQwODE4JykgfSxcbiAgICAgICAgdUJhbmQ6IHsgdmFsdWU6IG5ldyBUSFJFRS5Db2xvcignIzBkMWIzZCcpIH0sXG4gICAgICAgIHVOYWRpcjogeyB2YWx1ZTogbmV3IFRIUkVFLkNvbG9yKCcjMDMwNTBlJykgfSxcbiAgICAgIH0sXG4gICAgICB2ZXJ0ZXhTaGFkZXI6IGBcbiAgICAgICAgdmFyeWluZyB2ZWMzIHZEaXI7XG4gICAgICAgIHZvaWQgbWFpbigpIHtcbiAgICAgICAgICB2RGlyID0gbm9ybWFsaXplKHBvc2l0aW9uKTtcbiAgICAgICAgICBnbF9Qb3NpdGlvbiA9IHByb2plY3Rpb25NYXRyaXggKiBtb2RlbFZpZXdNYXRyaXggKiB2ZWM0KHBvc2l0aW9uLCAxLjApO1xuICAgICAgICB9XG4gICAgICBgLFxuICAgICAgZnJhZ21lbnRTaGFkZXI6IGBcbiAgICAgICAgdW5pZm9ybSB2ZWMzIHVaZW5pdGg7XG4gICAgICAgIHVuaWZvcm0gdmVjMyB1QmFuZDtcbiAgICAgICAgdW5pZm9ybSB2ZWMzIHVOYWRpcjtcbiAgICAgICAgdmFyeWluZyB2ZWMzIHZEaXI7XG4gICAgICAgIHZvaWQgbWFpbigpIHtcbiAgICAgICAgICBmbG9hdCB5ID0gdkRpci55O1xuICAgICAgICAgIGZsb2F0IGdhbGFjdGljQmFuZCA9IGV4cCgtYWJzKHkgKiAzLjggKyBzaW4odkRpci54ICogMy4wKSAqIDAuMzUpKTtcbiAgICAgICAgICB2ZWMzIGJhc2UgPSB5ID49IDAuMFxuICAgICAgICAgICAgPyBtaXgodUJhbmQsIHVaZW5pdGgsIHBvdyhjbGFtcCh5LCAwLjAsIDEuMCksIDAuNjUpKVxuICAgICAgICAgICAgOiBtaXgodUJhbmQsIHVOYWRpciwgcG93KGNsYW1wKC15LCAwLjAsIDEuMCksIDAuNTUpKTtcbiAgICAgICAgICB2ZWMzIGNvbCA9IGJhc2UgKyB2ZWMzKDAuMDUsIDAuMDksIDAuMTkpICogZ2FsYWN0aWNCYW5kICogMC41NTtcbiAgICAgICAgICBnbF9GcmFnQ29sb3IgPSB2ZWM0KGNvbCwgMS4wKTtcbiAgICAgICAgfVxuICAgICAgYCxcbiAgICB9KTtcbiAgICBjb25zdCBkb21lID0gbmV3IFRIUkVFLk1lc2goZ2VvLCBtYXQpO1xuICAgIGRvbWUucmVuZGVyT3JkZXIgPSAtMTA7XG4gICAgdGhpcy5zY2VuZS5hZGQoZG9tZSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQmFja2dyb3VuZFN0YXJmaWVsZCgpOiB2b2lkIHtcbiAgICBjb25zdCBjb3VudCA9IDEyMDA7XG4gICAgY29uc3QgcG9zaXRpb25zID0gbmV3IEZsb2F0MzJBcnJheShjb3VudCAqIDMpO1xuICAgIGNvbnN0IGNvbG9ycyA9IG5ldyBGbG9hdDMyQXJyYXkoY291bnQgKiAzKTtcbiAgICBjb25zdCBwYWxldHRlID0gW1xuICAgICAgbmV3IFRIUkVFLkNvbG9yKCcjYjhkNGZmJyksXG4gICAgICBuZXcgVEhSRUUuQ29sb3IoJyNmZmZmZmYnKSxcbiAgICAgIG5ldyBUSFJFRS5Db2xvcignI2ZmZTRiNScpLFxuICAgICAgbmV3IFRIUkVFLkNvbG9yKCcjOWJlN2ZmJyksXG4gICAgXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IHIgPSAxNTUgKyBNYXRoLnJhbmRvbSgpICogMTQ1O1xuICAgICAgY29uc3QgdGhldGEgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBwaGkgPSBNYXRoLmFjb3MoMiAqIE1hdGgucmFuZG9tKCkgLSAxKTtcbiAgICAgIHBvc2l0aW9uc1tpICogM10gPSByICogTWF0aC5zaW4ocGhpKSAqIE1hdGguY29zKHRoZXRhKTtcbiAgICAgIHBvc2l0aW9uc1tpICogMyArIDFdID0gciAqIE1hdGguY29zKHBoaSk7XG4gICAgICBwb3NpdGlvbnNbaSAqIDMgKyAyXSA9IHIgKiBNYXRoLnNpbihwaGkpICogTWF0aC5zaW4odGhldGEpO1xuXG4gICAgICBjb25zdCBjID0gcGFsZXR0ZVtpICUgcGFsZXR0ZS5sZW5ndGhdO1xuICAgICAgY29uc3QgYnJpZ2h0ID0gMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjU1O1xuICAgICAgY29sb3JzW2kgKiAzXSA9IGMuciAqIGJyaWdodDtcbiAgICAgIGNvbG9yc1tpICogMyArIDFdID0gYy5nICogYnJpZ2h0O1xuICAgICAgY29sb3JzW2kgKiAzICsgMl0gPSBjLmIgKiBicmlnaHQ7XG4gICAgfVxuICAgIGNvbnN0IGdlbyA9IG5ldyBUSFJFRS5CdWZmZXJHZW9tZXRyeSgpO1xuICAgIGdlby5zZXRBdHRyaWJ1dGUoJ3Bvc2l0aW9uJywgbmV3IFRIUkVFLkJ1ZmZlckF0dHJpYnV0ZShwb3NpdGlvbnMsIDMpKTtcbiAgICBnZW8uc2V0QXR0cmlidXRlKCdjb2xvcicsIG5ldyBUSFJFRS5CdWZmZXJBdHRyaWJ1dGUoY29sb3JzLCAzKSk7XG4gICAgY29uc3QgbWF0ID0gbmV3IFRIUkVFLlBvaW50c01hdGVyaWFsKHtcbiAgICAgIHNpemU6IDEuMTUsXG4gICAgICB2ZXJ0ZXhDb2xvcnM6IHRydWUsXG4gICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgIG9wYWNpdHk6IDAuODUsXG4gICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICB9KTtcbiAgICBjb25zdCBwb2ludHMgPSBuZXcgVEhSRUUuUG9pbnRzKGdlbywgbWF0KTtcbiAgICB0aGlzLnNjZW5lLmFkZChwb2ludHMpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFN1bkFuZFNvbGFyU3lzdGVtKCk6IHZvaWQge1xuICAgIC8vIEdsb3dpbmcgU3VuIGNvcmVcbiAgICBjb25zdCBzdW5HZW8gPSBuZXcgVEhSRUUuU3BoZXJlR2VvbWV0cnkoMS40NSwgMjgsIDIwKTtcbiAgICBjb25zdCBzdW5NYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6IG5ldyBUSFJFRS5Db2xvcignI2ZmZGY3YScpLm11bHRpcGx5U2NhbGFyKDEuOSksXG4gICAgfSk7XG4gICAgY29uc3Qgc3VuTWVzaCA9IG5ldyBUSFJFRS5NZXNoKHN1bkdlbywgc3VuTWF0KTtcbiAgICB0aGlzLnNjZW5lLmFkZChzdW5NZXNoKTtcblxuICAgIC8vIFN1biBGcmVzbmVsIGNvcm9uYSBzaGVsbFxuICAgIGNvbnN0IGNvcm9uYUdlbyA9IG5ldyBUSFJFRS5TcGhlcmVHZW9tZXRyeSgyLjM1LCAyOCwgMjApO1xuICAgIHRoaXMuc3VuQ29yb25hTWF0ID0gbmV3IFRIUkVFLlNoYWRlck1hdGVyaWFsKHtcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgZGVwdGhXcml0ZTogZmFsc2UsXG4gICAgICBibGVuZGluZzogVEhSRUUuQWRkaXRpdmVCbGVuZGluZyxcbiAgICAgIHVuaWZvcm1zOiB7XG4gICAgICAgIHVUaW1lOiB7IHZhbHVlOiAwIH0sXG4gICAgICAgIHVDb2xvcjogeyB2YWx1ZTogbmV3IFRIUkVFLkNvbG9yKCcjZmZhZTMzJykgfSxcbiAgICAgIH0sXG4gICAgICB2ZXJ0ZXhTaGFkZXI6IGBcbiAgICAgICAgdmFyeWluZyB2ZWMzIHZOb3JtYWw7XG4gICAgICAgIHZhcnlpbmcgdmVjMyB2Vmlld0RpcjtcbiAgICAgICAgdm9pZCBtYWluKCkge1xuICAgICAgICAgIHZlYzQgbXZQb3MgPSBtb2RlbFZpZXdNYXRyaXggKiB2ZWM0KHBvc2l0aW9uLCAxLjApO1xuICAgICAgICAgIHZOb3JtYWwgPSBub3JtYWxpemUobm9ybWFsTWF0cml4ICogbm9ybWFsKTtcbiAgICAgICAgICB2Vmlld0RpciA9IG5vcm1hbGl6ZSgtbXZQb3MueHl6KTtcbiAgICAgICAgICBnbF9Qb3NpdGlvbiA9IHByb2plY3Rpb25NYXRyaXggKiBtdlBvcztcbiAgICAgICAgfVxuICAgICAgYCxcbiAgICAgIGZyYWdtZW50U2hhZGVyOiBgXG4gICAgICAgIHVuaWZvcm0gZmxvYXQgdVRpbWU7XG4gICAgICAgIHVuaWZvcm0gdmVjMyB1Q29sb3I7XG4gICAgICAgIHZhcnlpbmcgdmVjMyB2Tm9ybWFsO1xuICAgICAgICB2YXJ5aW5nIHZlYzMgdlZpZXdEaXI7XG4gICAgICAgIHZvaWQgbWFpbigpIHtcbiAgICAgICAgICBmbG9hdCBmcmVzbmVsID0gcG93KG1heCgwLjAsIDEuMCAtIGFicyhkb3Qodk5vcm1hbCwgdlZpZXdEaXIpKSksIDIuMik7XG4gICAgICAgICAgZmxvYXQgcHVsc2UgPSAwLjg4ICsgMC4xMiAqIHNpbih1VGltZSAqIDIuNCk7XG4gICAgICAgICAgZ2xfRnJhZ0NvbG9yID0gdmVjNCh1Q29sb3IgKiAxLjQ1ICogcHVsc2UsIGZyZXNuZWwgKiAwLjc1KTtcbiAgICAgICAgfVxuICAgICAgYCxcbiAgICB9KTtcbiAgICB0aGlzLnNjZW5lLmFkZChuZXcgVEhSRUUuTWVzaChjb3JvbmFHZW8sIHRoaXMuc3VuQ29yb25hTWF0KSk7XG5cbiAgICAvLyBTdWJ0bGUgU29sYXIgU3lzdGVtIGVjbGlwdGljIHJlZmVyZW5jZSByaW5nIChOZXB0dW5lL0t1aXBlciBzdHlsaXplZCBtYXJrZXIpXG4gICAgY29uc3QgaW5uZXJSaW5nID0gdGhpcy5jcmVhdGVDaXJjbGVMaW5lKDMuMiwgJyNmZmQxNjYnLCAwLjQ4KTtcbiAgICB0aGlzLnNjZW5lLmFkZChpbm5lclJpbmcpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVDaXJjbGVMaW5lKHJhZGl1czogbnVtYmVyLCBjb2xvckhleDogc3RyaW5nLCBvcGFjaXR5OiBudW1iZXIsIHNlZ21lbnRzID0gMTI4KTogVEhSRUUuTGluZUxvb3Age1xuICAgIGNvbnN0IHB0czogVEhSRUUuVmVjdG9yM1tdID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzZWdtZW50czsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gKGkgLyBzZWdtZW50cykgKiBNYXRoLlBJICogMjtcbiAgICAgIHB0cy5wdXNoKG5ldyBUSFJFRS5WZWN0b3IzKE1hdGguY29zKGEpICogcmFkaXVzLCAwLCBNYXRoLnNpbihhKSAqIHJhZGl1cykpO1xuICAgIH1cbiAgICBjb25zdCBnZW8gPSBuZXcgVEhSRUUuQnVmZmVyR2VvbWV0cnkoKS5zZXRGcm9tUG9pbnRzKHB0cyk7XG4gICAgY29uc3QgbWF0ID0gbmV3IFRIUkVFLkxpbmVCYXNpY01hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiBuZXcgVEhSRUUuQ29sb3IoY29sb3JIZXgpLFxuICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICBvcGFjaXR5LFxuICAgICAgZGVwdGhXcml0ZTogZmFsc2UsXG4gICAgfSk7XG4gICAgcmV0dXJuIG5ldyBUSFJFRS5MaW5lTG9vcChnZW8sIG1hdCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkT29ydENsb3VkUmluZ3NBbmRDb21ldHMoKTogdm9pZCB7XG4gICAgY29uc3QgaW5uZXJSID0gSU5ORVJfT09SVF9BVSAvIEFVX1BFUl9XT1JMRF9VTklUOyAvLyA4IHVuaXRzICgyMCwwMDAgQVUpXG4gICAgY29uc3Qgb3V0ZXJSID0gT1VURVJfT09SVF9BVSAvIEFVX1BFUl9XT1JMRF9VTklUOyAvLyA0MCB1bml0cyAoMTAwLDAwMCBBVSlcblxuICAgIC8vIENvbmNlbnRyaWMgZ2FsYWN0aWMtcGxhbmUgcmluZ3MgYXQgMTBrLCAyMGsgKElubmVyIE9vcnQpLCA1MGssIDEwMGsgKE91dGVyIE9vcnQpIEFVXG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy5jcmVhdGVDaXJjbGVMaW5lKDEwMDAwIC8gQVVfUEVSX1dPUkxEX1VOSVQsICcjZmZhYTQ0JywgMC4zMikpO1xuICAgIHRoaXMuc2NlbmUuYWRkKHRoaXMuY3JlYXRlQ2lyY2xlTGluZShpbm5lclIsICcjMzhlOGZmJywgMC42NSkpO1xuICAgIHRoaXMuc2NlbmUuYWRkKHRoaXMuY3JlYXRlQ2lyY2xlTGluZSg1MDAwMCAvIEFVX1BFUl9XT1JMRF9VTklULCAnIzNhODZmZicsIDAuMjUpKTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLmNyZWF0ZUNpcmNsZUxpbmUob3V0ZXJSLCAnIzRkN2NmZicsIDAuNTIpKTtcblxuICAgIC8vIE9ydGhvZ29uYWwgdmVydGljYWwgbWVyaWRpYW4gcmluZ3Mgc28gdGhlIE9vcnQgQ2xvdWQgcmVhZHMgaW1tZWRpYXRlbHkgYXMgYSAzRCBzcGhlcmVcbiAgICBjb25zdCBpbm5lclZlcnQgPSB0aGlzLmNyZWF0ZUNpcmNsZUxpbmUoaW5uZXJSLCAnIzM4ZThmZicsIDAuMjIpO1xuICAgIGlubmVyVmVydC5yb3RhdGlvbi54ID0gTWF0aC5QSSAvIDI7XG4gICAgdGhpcy5zY2VuZS5hZGQoaW5uZXJWZXJ0KTtcblxuICAgIGNvbnN0IG91dGVyVmVydEEgPSB0aGlzLmNyZWF0ZUNpcmNsZUxpbmUob3V0ZXJSLCAnIzRkN2NmZicsIDAuMTYpO1xuICAgIG91dGVyVmVydEEucm90YXRpb24ueCA9IE1hdGguUEkgLyAyO1xuICAgIHRoaXMuc2NlbmUuYWRkKG91dGVyVmVydEEpO1xuXG4gICAgY29uc3Qgb3V0ZXJWZXJ0QiA9IHRoaXMuY3JlYXRlQ2lyY2xlTGluZShvdXRlclIsICcjNGQ3Y2ZmJywgMC4xNik7XG4gICAgb3V0ZXJWZXJ0Qi5yb3RhdGlvbi56ID0gTWF0aC5QSSAvIDI7XG4gICAgdGhpcy5zY2VuZS5hZGQob3V0ZXJWZXJ0Qik7XG5cbiAgICAvLyBTdWJ0bGUgcmFkaWFsIGNvb3JkaW5hdGUgc3Bva2VzIGluIHRoZSBYWiBwbGFuZVxuICAgIGNvbnN0IHNwb2tlUG9zaXRpb25zOiBudW1iZXJbXSA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTI7IGkrKykge1xuICAgICAgY29uc3QgYSA9IChpIC8gMTIpICogTWF0aC5QSSAqIDI7XG4gICAgICBzcG9rZVBvc2l0aW9ucy5wdXNoKE1hdGguY29zKGEpICogaW5uZXJSLCAwLCBNYXRoLnNpbihhKSAqIGlubmVyUik7XG4gICAgICBzcG9rZVBvc2l0aW9ucy5wdXNoKE1hdGguY29zKGEpICogb3V0ZXJSLCAwLCBNYXRoLnNpbihhKSAqIG91dGVyUik7XG4gICAgfVxuICAgIGNvbnN0IHNwb2tlR2VvID0gbmV3IFRIUkVFLkJ1ZmZlckdlb21ldHJ5KCk7XG4gICAgc3Bva2VHZW8uc2V0QXR0cmlidXRlKCdwb3NpdGlvbicsIG5ldyBUSFJFRS5GbG9hdDMyQnVmZmVyQXR0cmlidXRlKHNwb2tlUG9zaXRpb25zLCAzKSk7XG4gICAgY29uc3Qgc3Bva2VNYXQgPSBuZXcgVEhSRUUuTGluZUJhc2ljTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6ICcjMjU0MjdhJyxcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgb3BhY2l0eTogMC4yOCxcbiAgICAgIGRlcHRoV3JpdGU6IGZhbHNlLFxuICAgIH0pO1xuICAgIHRoaXMuc2NlbmUuYWRkKG5ldyBUSFJFRS5MaW5lU2VnbWVudHMoc3Bva2VHZW8sIHNwb2tlTWF0KSk7XG5cbiAgICAvLyBJbnN0YW5jZWQgaWN5IE9vcnQgQ2xvdWQgY29tZXRzXG4gICAgY29uc3QgY29tZXRHZW8gPSBuZXcgVEhSRUUuT2N0YWhlZHJvbkdlb21ldHJ5KDAuMTgsIDApO1xuICAgIGNvbnN0IGNvbWV0TWF0ID0gbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgIG9wYWNpdHk6IDAuODUsXG4gICAgfSk7XG4gICAgdGhpcy5vb3J0Q29tZXRzID0gbmV3IFRIUkVFLkluc3RhbmNlZE1lc2goY29tZXRHZW8sIGNvbWV0TWF0LCB0aGlzLmNvbWV0Q291bnQpO1xuICAgIHRoaXMub29ydENvbWV0cy5pbnN0YW5jZU1hdHJpeC5zZXRVc2FnZShUSFJFRS5EeW5hbWljRHJhd1VzYWdlKTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5jb21ldENvdW50OyBpKyspIHtcbiAgICAgIC8vIDM1JSBpbiBJbm5lciBIaWxscyBDbG91ZCAoOC4uMTgpLCA2NSUgaW4gT3V0ZXIgT29ydCBDbG91ZCAoMTguLjQxKVxuICAgICAgY29uc3QgaXNJbm5lciA9IGkgPCB0aGlzLmNvbWV0Q291bnQgKiAwLjM1O1xuICAgICAgY29uc3QgYmFzZVJhZGl1cyA9IGlzSW5uZXJcbiAgICAgICAgPyBpbm5lclIgKiAwLjg1ICsgTWF0aC5yYW5kb20oKSAqIDExXG4gICAgICAgIDogMTggKyBNYXRoLnJhbmRvbSgpICogKG91dGVyUiAtIDE3KTtcbiAgICAgIGNvbnN0IHRoZXRhID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgLy8gU2xpZ2h0bHkgY29uY2VudHJhdGVkIG5lYXIgZWNsaXB0aWMgZm9yIElubmVyIEhpbGxzLCBzcGhlcmljYWwgZm9yIE91dGVyIE9vcnRcbiAgICAgIGNvbnN0IHUgPSBpc0lubmVyID8gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC44NSA6IE1hdGgucmFuZG9tKCkgKiAyIC0gMTtcbiAgICAgIGNvbnN0IHBoaSA9IE1hdGguYWNvcyhNYXRoLm1heCgtMSwgTWF0aC5taW4oMSwgdSkpKTtcblxuICAgICAgdGhpcy5jb21ldFNlZWRzLnB1c2goe1xuICAgICAgICBiYXNlUmFkaXVzLFxuICAgICAgICB0aGV0YSxcbiAgICAgICAgcGhpLFxuICAgICAgICBzcGVlZDogKDAuMDQgKyBNYXRoLnJhbmRvbSgpICogMC4wOCkgKiAoTWF0aC5yYW5kb20oKSA8IDAuNSA/IDEgOiAtMSksXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIHNpemU6IDAuNTUgKyBNYXRoLnJhbmRvbSgpICogMC45NSxcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLm9vcnRDb21ldHMuc2V0Q29sb3JBdChpLCB0aGlzLmJhc2VDb21ldENvbG9yKTtcbiAgICB9XG4gICAgaWYgKHRoaXMub29ydENvbWV0cy5pbnN0YW5jZUNvbG9yKSB7XG4gICAgICB0aGlzLm9vcnRDb21ldHMuaW5zdGFuY2VDb2xvci5uZWVkc1VwZGF0ZSA9IHRydWU7XG4gICAgfVxuICAgIHRoaXMuc2NlbmUuYWRkKHRoaXMub29ydENvbWV0cyk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkR2FpYUJlYW1BbmREYW1wZW5lcigpOiB2b2lkIHtcbiAgICAvLyBBc3Ryb21ldHJ5IHNjYW5uaW5nIGJlYW0gZnJvbSBHYWlhIHByb2JlIHRvIHNlbGVjdGVkIHN0YXJcbiAgICBjb25zdCBiZWFtR2VvID0gbmV3IFRIUkVFLkJ1ZmZlckdlb21ldHJ5KCkuc2V0RnJvbVBvaW50cyhbXG4gICAgICBuZXcgVEhSRUUuVmVjdG9yMygwLCAwLCAwKSxcbiAgICAgIG5ldyBUSFJFRS5WZWN0b3IzKDAsIDAsIDEwKSxcbiAgICBdKTtcbiAgICB0aGlzLmdhaWFCZWFtTWF0ID0gbmV3IFRIUkVFLkxpbmVCYXNpY01hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAnIzVlZjJkNicsXG4gICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgIG9wYWNpdHk6IDAuNDIsXG4gICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICB9KTtcbiAgICB0aGlzLmdhaWFCZWFtTGluZSA9IG5ldyBUSFJFRS5MaW5lKGJlYW1HZW8sIHRoaXMuZ2FpYUJlYW1NYXQpO1xuICAgIHRoaXMuc2NlbmUuYWRkKHRoaXMuZ2FpYUJlYW1MaW5lKTtcblxuICAgIC8vIEhhcm1vbmljIFBlcnR1cmJhdGlvbiBEYW1wZW5lciB3YXZlIHNwaGVyZVxuICAgIGNvbnN0IGRhbXBHZW8gPSBuZXcgVEhSRUUuU3BoZXJlR2VvbWV0cnkoMSwgMzIsIDIwKTtcbiAgICB0aGlzLmRhbXBlbmVyTWF0ID0gbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiBuZXcgVEhSRUUuQ29sb3IoJyM0Y2Y1ZDgnKS5tdWx0aXBseVNjYWxhcigxLjM1KSxcbiAgICAgIHdpcmVmcmFtZTogdHJ1ZSxcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgb3BhY2l0eTogMCxcbiAgICAgIGRlcHRoV3JpdGU6IGZhbHNlLFxuICAgIH0pO1xuICAgIHRoaXMuZGFtcGVuZXJTcGhlcmUgPSBuZXcgVEhSRUUuTWVzaChkYW1wR2VvLCB0aGlzLmRhbXBlbmVyTWF0KTtcbiAgICB0aGlzLmRhbXBlbmVyU3BoZXJlLnZpc2libGUgPSBmYWxzZTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLmRhbXBlbmVyU3BoZXJlKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZEdhaWFQcm9iZU1vZGVsKCk6IHZvaWQge1xuICAgIGNvbnN0IGxvYWRlciA9IG5ldyBHTFRGTG9hZGVyKCk7XG4gICAgbG9hZGVyLmxvYWQoXG4gICAgICAnYXNzZXRzL21vZGVscy9nYWlhX3Byb2JlLmdsYicsXG4gICAgICAoZ2x0ZikgPT4ge1xuICAgICAgICBjb25zdCBtb2RlbCA9IGdsdGYuc2NlbmU7XG4gICAgICAgIGNvbnN0IGJveCA9IG5ldyBUSFJFRS5Cb3gzKCkuc2V0RnJvbU9iamVjdChtb2RlbCk7XG4gICAgICAgIGNvbnN0IHNpemUgPSBuZXcgVEhSRUUuVmVjdG9yMygpO1xuICAgICAgICBib3guZ2V0U2l6ZShzaXplKTtcbiAgICAgICAgY29uc3QgbWF4RGltID0gTWF0aC5tYXgoc2l6ZS54LCBzaXplLnksIHNpemUueikgfHwgMTtcbiAgICAgICAgY29uc3Qgc2NhbGUgPSAxLjY1IC8gbWF4RGltO1xuICAgICAgICBtb2RlbC5zY2FsZS5zZXRTY2FsYXIoc2NhbGUpO1xuICAgICAgICB0aGlzLmdhaWFHcm91cC5hZGQobW9kZWwpO1xuICAgICAgfSxcbiAgICAgIHVuZGVmaW5lZCxcbiAgICAgICgpID0+IHtcbiAgICAgICAgLy8gU2lsZW50IGZhbGxiYWNrIGlmIEdMQiBmYWlscyBpbiBhbiBpc29sYXRlZCB0ZXN0XG4gICAgICAgIGNvbnN0IGZhbGxiYWNrID0gbmV3IFRIUkVFLk1lc2goXG4gICAgICAgICAgbmV3IFRIUkVFLkNvbmVHZW9tZXRyeSgwLjU1LCAxLjEsIDgpLFxuICAgICAgICAgIG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7IGNvbG9yOiAnIzVlZjJkNicsIG1ldGFsbmVzczogMC42LCByb3VnaG5lc3M6IDAuMyB9KVxuICAgICAgICApO1xuICAgICAgICB0aGlzLmdhaWFHcm91cC5hZGQoZmFsbGJhY2spO1xuICAgICAgfVxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgaW5pdFJvZ3VlU3RhcnMoc3RhcnM6IFJvZ3VlU3RhclJ1bnRpbWVbXSk6IHZvaWQge1xuICAgIGZvciAoY29uc3Qgc3RhciBvZiBzdGFycykge1xuICAgICAgY29uc3QgY2ZnID0gc3Rhci5jb25maWc7XG4gICAgICBjb25zdCBjb2xvciA9IG5ldyBUSFJFRS5Db2xvcihjZmcuY29sb3JIZXgpO1xuICAgICAgY29uc3Qgcm9vdCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuXG4gICAgICAvLyBTdGFyIGdsb3dpbmcgY29yZVxuICAgICAgY29uc3QgY29yZUdlbyA9IG5ldyBUSFJFRS5TcGhlcmVHZW9tZXRyeShjZmcudmlzdWFsUmFkaXVzICogMC42OCwgMjAsIDE2KTtcbiAgICAgIGNvbnN0IGNvcmVNYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoe1xuICAgICAgICBjb2xvcjogY29sb3IuY2xvbmUoKS5tdWx0aXBseVNjYWxhcigxLjY1KSxcbiAgICAgIH0pO1xuICAgICAgY29uc3QgY29yZU1lc2ggPSBuZXcgVEhSRUUuTWVzaChjb3JlR2VvLCBjb3JlTWF0KTtcbiAgICAgIHJvb3QuYWRkKGNvcmVNZXNoKTtcblxuICAgICAgLy8gU29mdCBvdXRlciBoYWxvXG4gICAgICBjb25zdCBoYWxvR2VvID0gbmV3IFRIUkVFLlNwaGVyZUdlb21ldHJ5KGNmZy52aXN1YWxSYWRpdXMgKiAxLjI1LCAyMCwgMTYpO1xuICAgICAgY29uc3QgaGFsb01hdCA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7XG4gICAgICAgIGNvbG9yLFxuICAgICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgICAgb3BhY2l0eTogMC4yOCxcbiAgICAgICAgYmxlbmRpbmc6IFRIUkVFLkFkZGl0aXZlQmxlbmRpbmcsXG4gICAgICAgIGRlcHRoV3JpdGU6IGZhbHNlLFxuICAgICAgfSk7XG4gICAgICBjb25zdCBoYWxvTWVzaCA9IG5ldyBUSFJFRS5NZXNoKGhhbG9HZW8sIGhhbG9NYXQpO1xuICAgICAgcm9vdC5hZGQoaGFsb01lc2gpO1xuXG4gICAgICAvLyBCaW5hcnkgY29tcGFuaW9uIChlLmcuLCBTY2hvbHoncyBTdGFyIGJyb3duIGR3YXJmIGNvbXBhbmlvbiEpXG4gICAgICBsZXQgY29tcGFuaW9uTWVzaDogVEhSRUUuTWVzaCB8IHVuZGVmaW5lZDtcbiAgICAgIGlmIChjZmcuaXNCaW5hcnkpIHtcbiAgICAgICAgY29uc3QgY29tcEdlbyA9IG5ldyBUSFJFRS5TcGhlcmVHZW9tZXRyeShjZmcudmlzdWFsUmFkaXVzICogMC4zOCwgMTQsIDEyKTtcbiAgICAgICAgY29uc3QgY29tcE1hdCA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7XG4gICAgICAgICAgY29sb3I6IG5ldyBUSFJFRS5Db2xvcihjZmcuc2Vjb25kYXJ5Q29sb3JIZXggfHwgJyNjODVhMzInKS5tdWx0aXBseVNjYWxhcigxLjQpLFxuICAgICAgICB9KTtcbiAgICAgICAgY29tcGFuaW9uTWVzaCA9IG5ldyBUSFJFRS5NZXNoKGNvbXBHZW8sIGNvbXBNYXQpO1xuICAgICAgICBjb21wYW5pb25NZXNoLnBvc2l0aW9uLnNldChjZmcudmlzdWFsUmFkaXVzICogMS40LCAwLCAwKTtcbiAgICAgICAgcm9vdC5hZGQoY29tcGFuaW9uTWVzaCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEdlbmVyb3VzIGludmlzaWJsZSByYXljYXN0IGhpdCBzcGhlcmUgZm9yIGVhc3kgY2xpY2tpbmcvdGFwcGluZ1xuICAgICAgY29uc3QgaGl0R2VvID0gbmV3IFRIUkVFLlNwaGVyZUdlb21ldHJ5KDMuMiwgMTAsIDgpO1xuICAgICAgY29uc3QgaGl0TWF0ID0gbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHsgdmlzaWJsZTogZmFsc2UgfSk7XG4gICAgICBjb25zdCBoaXRNZXNoID0gbmV3IFRIUkVFLk1lc2goaGl0R2VvLCBoaXRNYXQpO1xuICAgICAgaGl0TWVzaC51c2VyRGF0YS5zdGFySWQgPSBjZmcuaWQ7XG4gICAgICByb290LmFkZChoaXRNZXNoKTtcbiAgICAgIHRoaXMuaGl0TWVzaGVzLnB1c2goaGl0TWVzaCk7XG5cbiAgICAgIC8vIFNlbGVjdGlvbiByZXRpY2xlIHJpbmdcbiAgICAgIGNvbnN0IHNlbEdlbyA9IG5ldyBUSFJFRS5SaW5nR2VvbWV0cnkoY2ZnLnZpc3VhbFJhZGl1cyAqIDEuNTUsIGNmZy52aXN1YWxSYWRpdXMgKiAxLjg1LCAzMik7XG4gICAgICBjb25zdCBzZWxNYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoe1xuICAgICAgICBjb2xvcjogJyM1ZWYyZDYnLFxuICAgICAgICBzaWRlOiBUSFJFRS5Eb3VibGVTaWRlLFxuICAgICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgICAgb3BhY2l0eTogMC45LFxuICAgICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICAgIH0pO1xuICAgICAgY29uc3Qgc2VsZWN0aW9uUmluZyA9IG5ldyBUSFJFRS5NZXNoKHNlbEdlbywgc2VsTWF0KTtcbiAgICAgIHNlbGVjdGlvblJpbmcudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgcm9vdC5hZGQoc2VsZWN0aW9uUmluZyk7XG5cbiAgICAgIC8vIDNEIFZlbG9jaXR5IFZlY3RvciBBcnJvd1xuICAgICAgY29uc3QgdmVsb2NpdHlBcnJvdyA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuICAgICAgY29uc3Qgc2hhZnRHZW8gPSBuZXcgVEhSRUUuQ3lsaW5kZXJHZW9tZXRyeSgwLjA4LCAwLjA4LCAzLjYsIDgpO1xuICAgICAgc2hhZnRHZW8udHJhbnNsYXRlKDAsIDEuOCwgMCk7XG4gICAgICBjb25zdCBjb25lR2VvID0gbmV3IFRIUkVFLkNvbmVHZW9tZXRyeSgwLjI4LCAwLjksIDEwKTtcbiAgICAgIGNvbmVHZW8udHJhbnNsYXRlKDAsIDMuOSwgMCk7XG4gICAgICBjb25zdCBhcnJvd01hdCA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7XG4gICAgICAgIGNvbG9yOiBjb2xvci5jbG9uZSgpLmxlcnAobmV3IFRIUkVFLkNvbG9yKCcjZmZmZmZmJyksIDAuMzUpLFxuICAgICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgICAgb3BhY2l0eTogMC45LFxuICAgICAgfSk7XG4gICAgICB2ZWxvY2l0eUFycm93LmFkZChuZXcgVEhSRUUuTWVzaChzaGFmdEdlbywgYXJyb3dNYXQpKTtcbiAgICAgIHZlbG9jaXR5QXJyb3cuYWRkKG5ldyBUSFJFRS5NZXNoKGNvbmVHZW8sIGFycm93TWF0KSk7XG4gICAgICBjb25zdCB2RGlyID0gbmV3IFRIUkVFLlZlY3RvcjMoY2ZnLnZlbG9jaXR5RGlyLngsIGNmZy52ZWxvY2l0eURpci55LCBjZmcudmVsb2NpdHlEaXIueikubm9ybWFsaXplKCk7XG4gICAgICB2ZWxvY2l0eUFycm93LnF1YXRlcm5pb24uc2V0RnJvbVVuaXRWZWN0b3JzKG5ldyBUSFJFRS5WZWN0b3IzKDAsIDEsIDApLCB2RGlyKTtcbiAgICAgIHJvb3QuYWRkKHZlbG9jaXR5QXJyb3cpO1xuXG4gICAgICAvLyBHcmF2aXRhdGlvbmFsIHBlcnR1cmJhdGlvbiByaXBwbGUgcmluZyBhcm91bmQgc3RhclxuICAgICAgY29uc3QgcmlwcGxlR2VvID0gbmV3IFRIUkVFLlJpbmdHZW9tZXRyeSgxLjQsIDEuODUsIDQ4KTtcbiAgICAgIGNvbnN0IHJpcHBsZU1hdCA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7XG4gICAgICAgIGNvbG9yOiAnI2ZmOWEzYycsXG4gICAgICAgIHNpZGU6IFRIUkVFLkRvdWJsZVNpZGUsXG4gICAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgICBvcGFjaXR5OiAwLFxuICAgICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICAgICAgYmxlbmRpbmc6IFRIUkVFLkFkZGl0aXZlQmxlbmRpbmcsXG4gICAgICB9KTtcbiAgICAgIGNvbnN0IHJpcHBsZVJpbmcgPSBuZXcgVEhSRUUuTWVzaChyaXBwbGVHZW8sIHJpcHBsZU1hdCk7XG4gICAgICByaXBwbGVSaW5nLnZpc2libGUgPSBmYWxzZTtcbiAgICAgIHJvb3QuYWRkKHJpcHBsZVJpbmcpO1xuXG4gICAgICB0aGlzLnNjZW5lLmFkZChyb290KTtcblxuICAgICAgLy8gRnVsbCAzRCBsdW1pbm91cyB2ZWN0b3IgdHJhamVjdG9yeSB0cmFjayBhY3Jvc3MgWy01LCArNV0gTXlyXG4gICAgICBjb25zdCB0cmFja1B0czogVEhSRUUuVmVjdG9yM1tdID0gW107XG4gICAgICBjb25zdCBzdGVwcyA9IDQwO1xuICAgICAgZm9yIChsZXQgcyA9IDA7IHMgPD0gc3RlcHM7IHMrKykge1xuICAgICAgICBjb25zdCB0ID0gTUlOX0VQT0NIX01ZUiArIChzIC8gc3RlcHMpICogKE1BWF9FUE9DSF9NWVIgLSBNSU5fRVBPQ0hfTVlSKTtcbiAgICAgICAgY29uc3QgcCA9IGNvbXB1dGVTdGFyV29ybGRQb3NpdGlvbihjZmcsIHQpO1xuICAgICAgICAvLyBDbGFtcCB2aXN1YWwgdHJhY2sgZW5kcG9pbnRzIGluc2lkZSByYWRpdXMgMTEwIHNvIGxpbmVzIHN0YXkgdGlkeSBpbiB0aGUgb2JzZXJ2YXRvcnkgdm9sdW1lXG4gICAgICAgIGNvbnN0IHYgPSBuZXcgVEhSRUUuVmVjdG9yMyhwLngsIHAueSwgcC56KTtcbiAgICAgICAgaWYgKHYubGVuZ3RoKCkgPD0gMTE1KSB7XG4gICAgICAgICAgdHJhY2tQdHMucHVzaCh2KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKHRyYWNrUHRzLmxlbmd0aCA8IDIpIHtcbiAgICAgICAgY29uc3QgcEEgPSBjb21wdXRlU3RhcldvcmxkUG9zaXRpb24oY2ZnLCBjZmcuY2xvc2VzdEVwb2NoTXlyIC0gMC44KTtcbiAgICAgICAgY29uc3QgcEIgPSBjb21wdXRlU3RhcldvcmxkUG9zaXRpb24oY2ZnLCBjZmcuY2xvc2VzdEVwb2NoTXlyICsgMC44KTtcbiAgICAgICAgdHJhY2tQdHMucHVzaChuZXcgVEhSRUUuVmVjdG9yMyhwQS54LCBwQS55LCBwQS56KSwgbmV3IFRIUkVFLlZlY3RvcjMocEIueCwgcEIueSwgcEIueikpO1xuICAgICAgfVxuICAgICAgY29uc3QgdHJhY2tHZW8gPSBuZXcgVEhSRUUuQnVmZmVyR2VvbWV0cnkoKS5zZXRGcm9tUG9pbnRzKHRyYWNrUHRzKTtcbiAgICAgIGNvbnN0IHRyYWNrTWF0ID0gbmV3IFRIUkVFLkxpbmVCYXNpY01hdGVyaWFsKHtcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgICBvcGFjaXR5OiAwLjI0LFxuICAgICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICAgIH0pO1xuICAgICAgY29uc3QgdHJhY2tMaW5lID0gbmV3IFRIUkVFLkxpbmUodHJhY2tHZW8sIHRyYWNrTWF0KTtcbiAgICAgIHRoaXMuc2NlbmUuYWRkKHRyYWNrTGluZSk7XG5cbiAgICAgIC8vIENsb3Nlc3QgQXBwcm9hY2ggKFBlcmloZWxpb24pIGRpYW1vbmQgbm9kZSArIGRyb3AtbGluZSB0byBTdW5cbiAgICAgIGNvbnN0IHBQb3MgPSBjb21wdXRlU3RhcldvcmxkUG9zaXRpb24oY2ZnLCBjZmcuY2xvc2VzdEVwb2NoTXlyKTtcbiAgICAgIGNvbnN0IHBlcmloZWxpb25WZWMgPSBuZXcgVEhSRUUuVmVjdG9yMyhwUG9zLngsIHBQb3MueSwgcFBvcy56KTtcbiAgICAgIGNvbnN0IHBlcmlHZW8gPSBuZXcgVEhSRUUuT2N0YWhlZHJvbkdlb21ldHJ5KDAuNjIsIDApO1xuICAgICAgY29uc3QgcGVyaU1hdCA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7XG4gICAgICAgIGNvbG9yOiBuZXcgVEhSRUUuQ29sb3IoJyM1ZWYyZDYnKS5tdWx0aXBseVNjYWxhcigxLjQpLFxuICAgICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgICAgb3BhY2l0eTogMC45LFxuICAgICAgfSk7XG4gICAgICBjb25zdCBwZXJpaGVsaW9uTm9kZSA9IG5ldyBUSFJFRS5NZXNoKHBlcmlHZW8sIHBlcmlNYXQpO1xuICAgICAgcGVyaWhlbGlvbk5vZGUucG9zaXRpb24uY29weShwZXJpaGVsaW9uVmVjKTtcbiAgICAgIHBlcmloZWxpb25Ob2RlLnZpc2libGUgPSBmYWxzZTtcbiAgICAgIHRoaXMuc2NlbmUuYWRkKHBlcmloZWxpb25Ob2RlKTtcblxuICAgICAgY29uc3QgcExpbmVHZW8gPSBuZXcgVEhSRUUuQnVmZmVyR2VvbWV0cnkoKS5zZXRGcm9tUG9pbnRzKFtcbiAgICAgICAgbmV3IFRIUkVFLlZlY3RvcjMoMCwgMCwgMCksXG4gICAgICAgIHBlcmloZWxpb25WZWMsXG4gICAgICBdKTtcbiAgICAgIGNvbnN0IHBlcmloZWxpb25MaW5lTWF0ID0gbmV3IFRIUkVFLkxpbmVCYXNpY01hdGVyaWFsKHtcbiAgICAgICAgY29sb3I6ICcjNWVmMmQ2JyxcbiAgICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICAgIG9wYWNpdHk6IDAuNDUsXG4gICAgICAgIGRlcHRoV3JpdGU6IGZhbHNlLFxuICAgICAgfSk7XG4gICAgICBjb25zdCBwZXJpaGVsaW9uTGluZSA9IG5ldyBUSFJFRS5MaW5lKHBMaW5lR2VvLCBwZXJpaGVsaW9uTGluZU1hdCk7XG4gICAgICBwZXJpaGVsaW9uTGluZS52aXNpYmxlID0gZmFsc2U7XG4gICAgICB0aGlzLnNjZW5lLmFkZChwZXJpaGVsaW9uTGluZSk7XG5cbiAgICAgIHRoaXMuc3RhclZpc3VhbHMuc2V0KGNmZy5pZCwge1xuICAgICAgICBpZDogY2ZnLmlkLFxuICAgICAgICByb290LFxuICAgICAgICBjb3JlTWVzaCxcbiAgICAgICAgaGFsb01lc2gsXG4gICAgICAgIGNvbXBhbmlvbk1lc2gsXG4gICAgICAgIGhpdE1lc2gsXG4gICAgICAgIHRyYWNrTGluZSxcbiAgICAgICAgdHJhY2tNYXQsXG4gICAgICAgIHZlbG9jaXR5QXJyb3csXG4gICAgICAgIHBlcmloZWxpb25Ob2RlLFxuICAgICAgICBwZXJpaGVsaW9uTGluZSxcbiAgICAgICAgcGVyaWhlbGlvbkxpbmVNYXQsXG4gICAgICAgIHJpcHBsZVJpbmcsXG4gICAgICAgIHJpcHBsZU1hdCxcbiAgICAgICAgc2VsZWN0aW9uUmluZyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBhc3luYyB3YXJtdXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgYXdhaXQgd2FybXVwU2hhZGVycyh7XG4gICAgICByZW5kZXJlcjogdGhpcy5yZW5kZXJlcixcbiAgICAgIHNjZW5lOiB0aGlzLnNjZW5lLFxuICAgICAgY2FtZXJhOiB0aGlzLmNhbWVyYSxcbiAgICAgIGNvbXBvc2VyOiB0aGlzLmNvbXBvc2VyLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJEYW1wZW5lclB1bHNlKCk6IHZvaWQge1xuICAgIHRoaXMuZGFtcGVuZXJQdWxzZVRpbWUgPSAwO1xuICAgIHRoaXMuZGFtcGVuZXJTcGhlcmUudmlzaWJsZSA9IHRydWU7XG4gICAgdGhpcy5kYW1wZW5lclNwaGVyZS5zY2FsZS5zZXRTY2FsYXIoMSk7XG4gICAgdGhpcy5kYW1wZW5lck1hdC5vcGFjaXR5ID0gMC42NTtcbiAgfVxuXG4gIHB1YmxpYyBmb2N1c1Bvc2l0aW9uKHBvczogVmVjMywgZGlzdGFuY2UgPSAyOCk6IHZvaWQge1xuICAgIGNvbnN0IHRhcmdldCA9IG5ldyBUSFJFRS5WZWN0b3IzKHBvcy54LCBwb3MueSwgcG9zLnopO1xuICAgIC8vIEtlZXAgdGFyZ2V0IGNsYW1wZWQgY29tZm9ydGFibHkgbmVhciB0aGUgT29ydCBDbG91ZCB2b2x1bWVcbiAgICBpZiAodGFyZ2V0Lmxlbmd0aCgpID4gNTUpIHtcbiAgICAgIHRhcmdldC5zZXRMZW5ndGgoNTUpO1xuICAgIH1cbiAgICBjb25zdCBkaXIgPSB0aGlzLmNhbWVyYS5wb3NpdGlvbi5jbG9uZSgpLnN1Yih0aGlzLmNvbnRyb2xzLnRhcmdldCk7XG4gICAgaWYgKGRpci5sZW5ndGhTcSgpIDwgMSkgZGlyLnNldCgxLCAwLjcsIDEpO1xuICAgIGRpci5ub3JtYWxpemUoKS5tdWx0aXBseVNjYWxhcihkaXN0YW5jZSk7XG5cbiAgICB0aGlzLmNhbWVyYUxlcnBUYXJnZXQgPSB0YXJnZXQ7XG4gICAgdGhpcy5jYW1lcmFMZXJwUG9zID0gdGFyZ2V0LmNsb25lKCkuYWRkKGRpcik7XG4gICAgdGhpcy5jYW1lcmFMZXJwQWxwaGEgPSAwLjAwMTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldE92ZXJ2aWV3Q2FtZXJhKCk6IHZvaWQge1xuICAgIHRoaXMuY2FtZXJhTGVycFRhcmdldCA9IG5ldyBUSFJFRS5WZWN0b3IzKDAsIDAsIDApO1xuICAgIHRoaXMuY2FtZXJhTGVycFBvcyA9IG5ldyBUSFJFRS5WZWN0b3IzKDM0LCAzMCwgNTYpO1xuICAgIHRoaXMuY2FtZXJhTGVycEFscGhhID0gMC4wMDE7XG4gIH1cblxuICBwdWJsaWMgc2V0VG9wRG93bkNhbWVyYSgpOiB2b2lkIHtcbiAgICB0aGlzLmNhbWVyYUxlcnBUYXJnZXQgPSBuZXcgVEhSRUUuVmVjdG9yMygwLCAwLCAwKTtcbiAgICB0aGlzLmNhbWVyYUxlcnBQb3MgPSBuZXcgVEhSRUUuVmVjdG9yMygwLCA4NiwgOCk7XG4gICAgdGhpcy5jYW1lcmFMZXJwQWxwaGEgPSAwLjAwMTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoXG4gICAgZHQ6IG51bWJlcixcbiAgICBzdGFyczogUm9ndWVTdGFyUnVudGltZVtdLFxuICAgIHNlbGVjdGVkU3RhcklkOiBzdHJpbmcsXG4gICAgcGFyYWxsYXhMZXZlbDogbnVtYmVyLFxuICAgIGlzVGl0bGVTY3JlZW46IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY29udGV4dExvc3QpIHJldHVybjtcbiAgICB0aGlzLmVsYXBzZWRWaXN1YWxUaW1lICs9IGR0O1xuXG4gICAgLy8gVGl0bGUgc2NyZWVuIHNsb3cgY2luZW1hdGljIG9yYml0XG4gICAgaWYgKGlzVGl0bGVTY3JlZW4pIHtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLmVsYXBzZWRWaXN1YWxUaW1lICogMC4xMjtcbiAgICAgIHRoaXMuY2FtZXJhLnBvc2l0aW9uLnNldChNYXRoLmNvcyhhKSAqIDYyLCAyNiArIE1hdGguc2luKGEgKiAwLjcpICogNiwgTWF0aC5zaW4oYSkgKiA2Mik7XG4gICAgICB0aGlzLmNvbnRyb2xzLnRhcmdldC5zZXQoMCwgMCwgMCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmNhbWVyYUxlcnBUYXJnZXQgJiYgdGhpcy5jYW1lcmFMZXJwUG9zKSB7XG4gICAgICB0aGlzLmNhbWVyYUxlcnBBbHBoYSA9IE1hdGgubWluKDEsIHRoaXMuY2FtZXJhTGVycEFscGhhICsgZHQgKiAyLjgpO1xuICAgICAgY29uc3QgZWFzZSA9IDEgLSBNYXRoLnBvdygxIC0gdGhpcy5jYW1lcmFMZXJwQWxwaGEsIDMpO1xuICAgICAgdGhpcy5jb250cm9scy50YXJnZXQubGVycCh0aGlzLmNhbWVyYUxlcnBUYXJnZXQsIGVhc2UgKiAwLjI1ICsgMC4wOCk7XG4gICAgICB0aGlzLmNhbWVyYS5wb3NpdGlvbi5sZXJwKHRoaXMuY2FtZXJhTGVycFBvcywgZWFzZSAqIDAuMjUgKyAwLjA4KTtcbiAgICAgIGlmICh0aGlzLmNhbWVyYUxlcnBBbHBoYSA+PSAwLjk5KSB7XG4gICAgICAgIHRoaXMuY2FtZXJhTGVycFRhcmdldCA9IG51bGw7XG4gICAgICAgIHRoaXMuY2FtZXJhTGVycFBvcyA9IG51bGw7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5jb250cm9scy51cGRhdGUoKTtcblxuICAgIC8vIFVwZGF0ZSBTdW4gY29yb25hIHNoYWRlclxuICAgIHRoaXMuc3VuQ29yb25hTWF0LnVuaWZvcm1zLnVUaW1lLnZhbHVlID0gdGhpcy5lbGFwc2VkVmlzdWFsVGltZTtcblxuICAgIC8vIE9yYml0IEdhaWEgT2JzZXJ2YXRvcnkgc21vb3RobHkgYXJvdW5kIHRoZSBpbm5lciBTb2xhciBTeXN0ZW0gcmluZ1xuICAgIGNvbnN0IGdhaWFBbmdsZSA9IHRoaXMuZWxhcHNlZFZpc3VhbFRpbWUgKiAwLjM1O1xuICAgIHRoaXMuZ2FpYUdyb3VwLnBvc2l0aW9uLnNldChNYXRoLmNvcyhnYWlhQW5nbGUpICogMy4yLCAwLjQ1LCBNYXRoLnNpbihnYWlhQW5nbGUpICogMy4yKTtcbiAgICB0aGlzLmdhaWFHcm91cC5yb3RhdGlvbi55ID0gLWdhaWFBbmdsZSArIE1hdGguUEkgLyAyO1xuXG4gICAgLy8gVHJhY2sgc3Ryb25nZXN0IGFjdGl2ZSBwZXJ0dXJiZXIgZm9yIGNvbWV0IGRlZmxlY3Rpb24gdmlzdWFsXG4gICAgbGV0IHBlcnR1cmJlclBvczogVEhSRUUuVmVjdG9yMyB8IG51bGwgPSBudWxsO1xuICAgIGxldCBwZXJ0dXJiZXJTdHJlbmd0aCA9IDA7XG5cbiAgICBsZXQgc2VsZWN0ZWRQb3MgPSBuZXcgVEhSRUUuVmVjdG9yMygwLCAwLCAwKTtcblxuICAgIGZvciAoY29uc3Qgc3Qgb2Ygc3RhcnMpIHtcbiAgICAgIGNvbnN0IHZpcyA9IHRoaXMuc3RhclZpc3VhbHMuZ2V0KHN0LmNvbmZpZy5pZCk7XG4gICAgICBpZiAoIXZpcykgY29udGludWU7XG5cbiAgICAgIGNvbnN0IHAgPSBzdC5jdXJyZW50UG9zV29ybGQ7XG4gICAgICB2aXMucm9vdC5wb3NpdGlvbi5zZXQocC54LCBwLnksIHAueik7XG5cbiAgICAgIC8vIEJpbmFyeSBvcmJpdCBhbmltYXRpb24gKFNjaG9seidzIFN0YXIhKVxuICAgICAgaWYgKHZpcy5jb21wYW5pb25NZXNoKSB7XG4gICAgICAgIGNvbnN0IGJhID0gdGhpcy5lbGFwc2VkVmlzdWFsVGltZSAqIDMuMjtcbiAgICAgICAgY29uc3QgciA9IHN0LmNvbmZpZy52aXN1YWxSYWRpdXMgKiAxLjQ1O1xuICAgICAgICB2aXMuY29tcGFuaW9uTWVzaC5wb3NpdGlvbi5zZXQoTWF0aC5jb3MoYmEpICogciwgTWF0aC5zaW4oYmEgKiAwLjcpICogMC4yNSwgTWF0aC5zaW4oYmEpICogcik7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSBzdC5jb25maWcuaWQgPT09IHNlbGVjdGVkU3RhcklkO1xuICAgICAgaWYgKGlzU2VsZWN0ZWQpIHtcbiAgICAgICAgc2VsZWN0ZWRQb3Muc2V0KHAueCwgcC55LCBwLnopO1xuICAgICAgfVxuXG4gICAgICAvLyBTZWxlY3Rpb24gcmluZyBiaWxsYm9hcmRzIHRvd2FyZCBjYW1lcmFcbiAgICAgIHZpcy5zZWxlY3Rpb25SaW5nLnZpc2libGUgPSBpc1NlbGVjdGVkO1xuICAgICAgaWYgKGlzU2VsZWN0ZWQpIHtcbiAgICAgICAgdmlzLnNlbGVjdGlvblJpbmcucXVhdGVybmlvbi5jb3B5KHRoaXMuY2FtZXJhLnF1YXRlcm5pb24pO1xuICAgICAgICBjb25zdCBwdWxzZSA9IDEgKyAwLjEgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWRWaXN1YWxUaW1lICogNS4wKTtcbiAgICAgICAgdmlzLnNlbGVjdGlvblJpbmcuc2NhbGUuc2V0U2NhbGFyKHB1bHNlKTtcbiAgICAgIH1cblxuICAgICAgLy8gVHJhY2sgbGluZSBsdW1pbmFuY2UgYmFzZWQgb24gdHJhY2VkIC8gc2VsZWN0ZWQgc3RhdHVzXG4gICAgICB2aXMudHJhY2tNYXQub3BhY2l0eSA9IHN0LnRyYWNlZCA/IChpc1NlbGVjdGVkID8gMC45MiA6IDAuNjIpIDogaXNTZWxlY3RlZCA/IDAuNDggOiAwLjE2O1xuXG4gICAgICAvLyBDbG9zZXN0LWFwcHJvYWNoIG5vZGUgdmlzaWJsZSBpZiB0cmFjZWQgb3IgUGFyYWxsYXggU2Vuc29yIEx2ID49IDJcbiAgICAgIGNvbnN0IHNob3dQZXJpaGVsaW9uID0gc3QudHJhY2VkIHx8IHBhcmFsbGF4TGV2ZWwgPj0gMjtcbiAgICAgIHZpcy5wZXJpaGVsaW9uTm9kZS52aXNpYmxlID0gc2hvd1BlcmloZWxpb247XG4gICAgICB2aXMucGVyaWhlbGlvbkxpbmUudmlzaWJsZSA9IHNob3dQZXJpaGVsaW9uICYmIChpc1NlbGVjdGVkIHx8IHN0LmZvcmVjYXN0ZWQpO1xuICAgICAgaWYgKHNob3dQZXJpaGVsaW9uKSB7XG4gICAgICAgIHZpcy5wZXJpaGVsaW9uTm9kZS5yb3RhdGlvbi55ID0gdGhpcy5lbGFwc2VkVmlzdWFsVGltZSAqIDEuNjtcbiAgICAgICAgdmlzLnBlcmloZWxpb25MaW5lTWF0Lm9wYWNpdHkgPSBpc1NlbGVjdGVkID8gMC42NSA6IDAuMjg7XG4gICAgICB9XG5cbiAgICAgIC8vIEdyYXZpdGF0aW9uYWwgcGVydHVyYmF0aW9uIHJpcHBsZSByaW5nXG4gICAgICBpZiAoc3QucGVydHVyYmF0aW9uQWN0aXZlICYmICFzdC5kYW1wZW5lZCkge1xuICAgICAgICB2aXMucmlwcGxlUmluZy52aXNpYmxlID0gdHJ1ZTtcbiAgICAgICAgdmlzLnJpcHBsZVJpbmcucXVhdGVybmlvbi5jb3B5KHRoaXMuY2FtZXJhLnF1YXRlcm5pb24pO1xuICAgICAgICBjb25zdCB3YXZlID0gKHRoaXMuZWxhcHNlZFZpc3VhbFRpbWUgKiAxLjQpICUgMTtcbiAgICAgICAgY29uc3Qgc2NhbGUgPSAxLjIgKyB3YXZlICogMTEuNSAqIHN0LmNvbmZpZy5wZXJ0dXJiYXRpb25TdHJlbmd0aDtcbiAgICAgICAgdmlzLnJpcHBsZVJpbmcuc2NhbGUuc2V0U2NhbGFyKHNjYWxlKTtcbiAgICAgICAgdmlzLnJpcHBsZU1hdC5vcGFjaXR5ID0gKDEgLSB3YXZlKSAqIDAuNzI7XG5cbiAgICAgICAgaWYgKHN0LmNvbmZpZy5wZXJ0dXJiYXRpb25TdHJlbmd0aCA+IHBlcnR1cmJlclN0cmVuZ3RoKSB7XG4gICAgICAgICAgcGVydHVyYmVyU3RyZW5ndGggPSBzdC5jb25maWcucGVydHVyYmF0aW9uU3RyZW5ndGg7XG4gICAgICAgICAgcGVydHVyYmVyUG9zID0gdmlzLnJvb3QucG9zaXRpb247XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHZpcy5yaXBwbGVSaW5nLnZpc2libGUgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgR2FpYSBhc3Ryb21ldHJ5IHNjYW5uaW5nIGJlYW0gdG93YXJkIHNlbGVjdGVkIHN0YXJcbiAgICBpZiAoIWlzVGl0bGVTY3JlZW4gJiYgc2VsZWN0ZWRQb3MubGVuZ3RoU3EoKSA+IDAuMSkge1xuICAgICAgdGhpcy5nYWlhQmVhbUxpbmUudmlzaWJsZSA9IHRydWU7XG4gICAgICBjb25zdCBwb3NBdHRyID0gdGhpcy5nYWlhQmVhbUxpbmUuZ2VvbWV0cnkuZ2V0QXR0cmlidXRlKCdwb3NpdGlvbicpIGFzIFRIUkVFLkJ1ZmZlckF0dHJpYnV0ZTtcbiAgICAgIHBvc0F0dHIuc2V0WFlaKDAsIHRoaXMuZ2FpYUdyb3VwLnBvc2l0aW9uLngsIHRoaXMuZ2FpYUdyb3VwLnBvc2l0aW9uLnksIHRoaXMuZ2FpYUdyb3VwLnBvc2l0aW9uLnopO1xuICAgICAgcG9zQXR0ci5zZXRYWVooMSwgc2VsZWN0ZWRQb3MueCwgc2VsZWN0ZWRQb3MueSwgc2VsZWN0ZWRQb3Mueik7XG4gICAgICBwb3NBdHRyLm5lZWRzVXBkYXRlID0gdHJ1ZTtcbiAgICAgIHRoaXMuZ2FpYUJlYW1NYXQub3BhY2l0eSA9IDAuMjggKyAwLjE2ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkVmlzdWFsVGltZSAqIDQuNSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZ2FpYUJlYW1MaW5lLnZpc2libGUgPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgUGVydHVyYmF0aW9uIERhbXBlbmVyIHdhdmUgc3BoZXJlXG4gICAgaWYgKHRoaXMuZGFtcGVuZXJQdWxzZVRpbWUgPj0gMCkge1xuICAgICAgdGhpcy5kYW1wZW5lclB1bHNlVGltZSArPSBkdDtcbiAgICAgIGNvbnN0IGR1cmF0aW9uID0gMS40NTtcbiAgICAgIGNvbnN0IHByb2dyZXNzID0gdGhpcy5kYW1wZW5lclB1bHNlVGltZSAvIGR1cmF0aW9uO1xuICAgICAgaWYgKHByb2dyZXNzID49IDEpIHtcbiAgICAgICAgdGhpcy5kYW1wZW5lclB1bHNlVGltZSA9IC0xO1xuICAgICAgICB0aGlzLmRhbXBlbmVyU3BoZXJlLnZpc2libGUgPSBmYWxzZTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHJhZGl1cyA9IDIgKyBwcm9ncmVzcyAqIDQ0O1xuICAgICAgICB0aGlzLmRhbXBlbmVyU3BoZXJlLnNjYWxlLnNldFNjYWxhcihyYWRpdXMpO1xuICAgICAgICB0aGlzLmRhbXBlbmVyU3BoZXJlLnJvdGF0aW9uLnkgKz0gZHQgKiAwLjk7XG4gICAgICAgIHRoaXMuZGFtcGVuZXJNYXQub3BhY2l0eSA9ICgxIC0gcHJvZ3Jlc3MpICogMC41NTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgaW5zdGFuY2VkIE9vcnQgQ2xvdWQgY29tZXRzIChzd2lybCArIHBlcnR1cmJhdGlvbiBpbndhcmQgZGl2ZSEpXG4gICAgdGhpcy51cGRhdGVPb3J0Q29tZXRzKHBlcnR1cmJlclBvcywgcGVydHVyYmVyU3RyZW5ndGgpO1xuXG4gICAgdGhpcy5jb21wb3Nlci5yZW5kZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlT29ydENvbWV0cyhwZXJ0dXJiZXJQb3M6IFRIUkVFLlZlY3RvcjMgfCBudWxsLCBwZXJ0dXJiZXJTdHJlbmd0aDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdCA9IHRoaXMuZWxhcHNlZFZpc3VhbFRpbWU7XG4gICAgY29uc3QgZGFtcEFjdGl2ZSA9IHRoaXMuZGFtcGVuZXJQdWxzZVRpbWUgPj0gMDtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5jb21ldENvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmNvbWV0U2VlZHNbaV07XG4gICAgICBjb25zdCB0aGV0YSA9IGMudGhldGEgKyB0ICogYy5zcGVlZDtcbiAgICAgIGNvbnN0IHNpblBoaSA9IE1hdGguc2luKGMucGhpKTtcbiAgICAgIGxldCByID0gYy5iYXNlUmFkaXVzO1xuICAgICAgbGV0IGN4ID0gciAqIHNpblBoaSAqIE1hdGguY29zKHRoZXRhKTtcbiAgICAgIGxldCBjeSA9IHIgKiBNYXRoLmNvcyhjLnBoaSk7XG4gICAgICBsZXQgY3ogPSByICogc2luUGhpICogTWF0aC5zaW4odGhldGEpO1xuXG4gICAgICBsZXQgcGVydHVyYkZhY3RvciA9IDA7XG4gICAgICBpZiAocGVydHVyYmVyUG9zKSB7XG4gICAgICAgIGNvbnN0IGR4ID0gY3ggLSBwZXJ0dXJiZXJQb3MueDtcbiAgICAgICAgY29uc3QgZHkgPSBjeSAtIHBlcnR1cmJlclBvcy55O1xuICAgICAgICBjb25zdCBkeiA9IGN6IC0gcGVydHVyYmVyUG9zLno7XG4gICAgICAgIGNvbnN0IGRpc3RTcSA9IGR4ICogZHggKyBkeSAqIGR5ICsgZHogKiBkejtcbiAgICAgICAgaWYgKGRpc3RTcSA8IDYyNSkge1xuICAgICAgICAgIC8vIENvbWV0cyB3aXRoaW4gMjUgd29ybGQgdW5pdHMgb2YgdGhlIHBhc3Npbmcgc3RhciBnZXQgc3RpcnJlZCBpbndhcmQhXG4gICAgICAgICAgcGVydHVyYkZhY3RvciA9ICgxIC0gTWF0aC5zcXJ0KGRpc3RTcSkgLyAyNSkgKiBwZXJ0dXJiZXJTdHJlbmd0aDtcbiAgICAgICAgICBjb25zdCBkaXZlID0gMC4zNSArIDAuNjUgKiBNYXRoLmFicyhNYXRoLnNpbih0ICogMi4yICsgYy5waGFzZSkpO1xuICAgICAgICAgIGNvbnN0IGlud2FyZFNjYWxlID0gMSAtIHBlcnR1cmJGYWN0b3IgKiAwLjY4ICogZGl2ZTtcbiAgICAgICAgICBjeCAqPSBpbndhcmRTY2FsZTtcbiAgICAgICAgICBjeSAqPSBpbndhcmRTY2FsZTtcbiAgICAgICAgICBjeiAqPSBpbndhcmRTY2FsZTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICB0aGlzLmR1bW15LnBvc2l0aW9uLnNldChjeCwgY3ksIGN6KTtcbiAgICAgIGNvbnN0IHNjYWxlID0gYy5zaXplICogKDEgKyBwZXJ0dXJiRmFjdG9yICogMS40NSk7XG4gICAgICB0aGlzLmR1bW15LnNjYWxlLnNldFNjYWxhcihzY2FsZSk7XG4gICAgICB0aGlzLmR1bW15LnVwZGF0ZU1hdHJpeCgpO1xuICAgICAgdGhpcy5vb3J0Q29tZXRzLnNldE1hdHJpeEF0KGksIHRoaXMuZHVtbXkubWF0cml4KTtcblxuICAgICAgaWYgKGRhbXBBY3RpdmUpIHtcbiAgICAgICAgdGhpcy50bXBDb2xvci5jb3B5KHRoaXMuYmFzZUNvbWV0Q29sb3IpLmxlcnAodGhpcy5kYW1wZW5lZENvbWV0Q29sb3IsIDAuNzIpO1xuICAgICAgfSBlbHNlIGlmIChwZXJ0dXJiRmFjdG9yID4gMC4wOCkge1xuICAgICAgICB0aGlzLnRtcENvbG9yLmNvcHkodGhpcy5iYXNlQ29tZXRDb2xvcikubGVycCh0aGlzLnBlcnR1cmJlZENvbWV0Q29sb3IsIE1hdGgubWluKDEsIHBlcnR1cmJGYWN0b3IgKiAxLjMpKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMudG1wQ29sb3IuY29weSh0aGlzLmJhc2VDb21ldENvbG9yKTtcbiAgICAgIH1cbiAgICAgIHRoaXMub29ydENvbWV0cy5zZXRDb2xvckF0KGksIHRoaXMudG1wQ29sb3IpO1xuICAgIH1cblxuICAgIHRoaXMub29ydENvbWV0cy5pbnN0YW5jZU1hdHJpeC5uZWVkc1VwZGF0ZSA9IHRydWU7XG4gICAgaWYgKHRoaXMub29ydENvbWV0cy5pbnN0YW5jZUNvbG9yKSB7XG4gICAgICB0aGlzLm9vcnRDb21ldHMuaW5zdGFuY2VDb2xvci5uZWVkc1VwZGF0ZSA9IHRydWU7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kSW5wdXRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgdGhpcy5wb2ludGVyRG93blBvcy54ID0gZS5jbGllbnRYO1xuICAgICAgdGhpcy5wb2ludGVyRG93blBvcy55ID0gZS5jbGllbnRZO1xuICAgICAgLy8gQ2FuY2VsIGF1dG8tY2FtZXJhIGxlcnAgaWYgdXNlciBtYW51YWxseSBkcmFnc1xuICAgICAgdGhpcy5jYW1lcmFMZXJwVGFyZ2V0ID0gbnVsbDtcbiAgICAgIHRoaXMuY2FtZXJhTGVycFBvcyA9IG51bGw7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCAoZSkgPT4ge1xuICAgICAgY29uc3QgbW92ZWQgPSBNYXRoLmh5cG90KGUuY2xpZW50WCAtIHRoaXMucG9pbnRlckRvd25Qb3MueCwgZS5jbGllbnRZIC0gdGhpcy5wb2ludGVyRG93blBvcy55KTtcbiAgICAgIGlmIChtb3ZlZCA+IDgpIHJldHVybjsgLy8gV2FzIGFuIG9yYml0IGRyYWcsIG5vdCBhIHRhcC9jbGlja1xuXG4gICAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICB0aGlzLnBvaW50ZXJOREMueCA9ICgoZS5jbGllbnRYIC0gcmVjdC5sZWZ0KSAvIHJlY3Qud2lkdGgpICogMiAtIDE7XG4gICAgICB0aGlzLnBvaW50ZXJOREMueSA9IC0oKGUuY2xpZW50WSAtIHJlY3QudG9wKSAvIHJlY3QuaGVpZ2h0KSAqIDIgKyAxO1xuXG4gICAgICB0aGlzLnJheWNhc3Rlci5zZXRGcm9tQ2FtZXJhKHRoaXMucG9pbnRlck5EQywgdGhpcy5jYW1lcmEpO1xuICAgICAgY29uc3QgaGl0cyA9IHRoaXMucmF5Y2FzdGVyLmludGVyc2VjdE9iamVjdHModGhpcy5oaXRNZXNoZXMsIGZhbHNlKTtcbiAgICAgIGlmIChoaXRzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgY29uc3Qgc3RhcklkID0gaGl0c1swXS5vYmplY3QudXNlckRhdGEuc3RhcklkIGFzIHN0cmluZyB8IHVuZGVmaW5lZDtcbiAgICAgICAgaWYgKHN0YXJJZCkge1xuICAgICAgICAgIHRoaXMub25TdGFyQ2xpY2tlZChzdGFySWQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHRoaXMuY29udGV4dExvc3QgPSB0cnVlO1xuICAgIH0pO1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dHJlc3RvcmVkJywgKCkgPT4ge1xuICAgICAgdGhpcy5jb250ZXh0TG9zdCA9IGZhbHNlO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHJlc2l6ZSh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHcgPSBNYXRoLm1heCgxLCB3aWR0aCk7XG4gICAgY29uc3QgaCA9IE1hdGgubWF4KDEsIGhlaWdodCk7XG4gICAgdGhpcy5jYW1lcmEuYXNwZWN0ID0gdyAvIGg7XG4gICAgdGhpcy5jYW1lcmEudXBkYXRlUHJvamVjdGlvbk1hdHJpeCgpO1xuICAgIHRoaXMucmVuZGVyZXIuc2V0U2l6ZSh3LCBoLCBmYWxzZSk7XG4gICAgdGhpcy5jb21wb3Nlci5zZXRTaXplKHcsIGgpO1xuICB9XG59XG4iLCAiaW1wb3J0ICogYXMgVEhSRUUgZnJvbSAndGhyZWUnO1xuaW1wb3J0IHR5cGUgeyBFZmZlY3RDb21wb3NlciB9IGZyb20gJ3RocmVlL2FkZG9ucy9wb3N0cHJvY2Vzc2luZy9FZmZlY3RDb21wb3Nlci5qcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgV2FybXVwT3B0aW9ucyB7XG4gIHJlbmRlcmVyOiBUSFJFRS5XZWJHTFJlbmRlcmVyO1xuICBzY2VuZTogVEhSRUUuU2NlbmU7XG4gIGNhbWVyYTogVEhSRUUuQ2FtZXJhO1xuICBjb21wb3Nlcj86IEVmZmVjdENvbXBvc2VyO1xuICBkZWZlcnJlZE9iamVjdHM/OiBUSFJFRS5PYmplY3QzRFtdO1xuICB0ZXh0dXJlcz86IFRIUkVFLlRleHR1cmVbXTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHdhcm11cFNoYWRlcnMoe1xuICByZW5kZXJlcixcbiAgc2NlbmUsXG4gIGNhbWVyYSxcbiAgY29tcG9zZXIsXG4gIGRlZmVycmVkT2JqZWN0cyA9IFtdLFxuICB0ZXh0dXJlcyA9IFtdLFxufTogV2FybXVwT3B0aW9ucyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzYXZlZFN0YXRlOiBBcnJheTx7XG4gICAgb2JqOiBUSFJFRS5PYmplY3QzRDtcbiAgICB2aXNpYmxlOiBib29sZWFuO1xuICAgIGZydXN0dW1DdWxsZWQ6IGJvb2xlYW47XG4gIH0+ID0gW107XG5cbiAgY29uc3QgbGl2ZVZpc2libGVMaWdodHMgPSBuZXcgU2V0PFRIUkVFLkxpZ2h0PigpO1xuICBzY2VuZS50cmF2ZXJzZVZpc2libGUoKG9iaikgPT4ge1xuICAgIGlmIChvYmogaW5zdGFuY2VvZiBUSFJFRS5MaWdodCkgbGl2ZVZpc2libGVMaWdodHMuYWRkKG9iaik7XG4gIH0pO1xuXG4gIGNvbnN0IHN0YWdpbmdHcm91cCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuICBzdGFnaW5nR3JvdXAubmFtZSA9ICdfU2hhZGVyV2FybXVwU3RhZ2luZyc7XG4gIGZvciAoY29uc3Qgb2JqIG9mIGRlZmVycmVkT2JqZWN0cykge1xuICAgIGlmICghb2JqLnBhcmVudCkgc3RhZ2luZ0dyb3VwLmFkZChvYmopO1xuICB9XG4gIGlmIChzdGFnaW5nR3JvdXAuY2hpbGRyZW4ubGVuZ3RoID4gMCkgc2NlbmUuYWRkKHN0YWdpbmdHcm91cCk7XG5cbiAgY29uc3QgcHJldlRhcmdldCA9IHJlbmRlcmVyLmdldFJlbmRlclRhcmdldCgpO1xuICBjb25zdCB1c2VzT2Zmc2NyZWVuUGFzcyA9XG4gICAgY29tcG9zZXIgIT09IHVuZGVmaW5lZCAmJlxuICAgIGNvbXBvc2VyLnBhc3Nlcy5maWx0ZXIoKHBhc3MpID0+IHBhc3MuZW5hYmxlZCkubGVuZ3RoID4gMTtcblxuICB0cnkge1xuICAgIHNjZW5lLnRyYXZlcnNlKChvYmopID0+IHtcbiAgICAgIGlmIChvYmogaW5zdGFuY2VvZiBUSFJFRS5MaWdodCkge1xuICAgICAgICBpZiAob2JqLnZpc2libGUgJiYgIWxpdmVWaXNpYmxlTGlnaHRzLmhhcyhvYmopKSB7XG4gICAgICAgICAgc2F2ZWRTdGF0ZS5wdXNoKHtcbiAgICAgICAgICAgIG9iaixcbiAgICAgICAgICAgIHZpc2libGU6IG9iai52aXNpYmxlLFxuICAgICAgICAgICAgZnJ1c3R1bUN1bGxlZDogb2JqLmZydXN0dW1DdWxsZWQsXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgb2JqLnZpc2libGUgPSBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAob2JqIGluc3RhbmNlb2YgVEhSRUUuQ2FtZXJhKSByZXR1cm47XG4gICAgICBpZiAoIW9iai52aXNpYmxlIHx8IG9iai5mcnVzdHVtQ3VsbGVkKSB7XG4gICAgICAgIHNhdmVkU3RhdGUucHVzaCh7XG4gICAgICAgICAgb2JqLFxuICAgICAgICAgIHZpc2libGU6IG9iai52aXNpYmxlLFxuICAgICAgICAgIGZydXN0dW1DdWxsZWQ6IG9iai5mcnVzdHVtQ3VsbGVkLFxuICAgICAgICB9KTtcbiAgICAgICAgb2JqLnZpc2libGUgPSB0cnVlO1xuICAgICAgICBvYmouZnJ1c3R1bUN1bGxlZCA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgZm9yIChjb25zdCB0ZXggb2YgdGV4dHVyZXMpIHJlbmRlcmVyLmluaXRUZXh0dXJlKHRleCk7XG5cbiAgICBpZiAodXNlc09mZnNjcmVlblBhc3MgJiYgY29tcG9zZXIpIHtcbiAgICAgIHJlbmRlcmVyLnNldFJlbmRlclRhcmdldChjb21wb3Nlci5yZWFkQnVmZmVyKTtcbiAgICB9XG4gICAgYXdhaXQgcmVuZGVyZXIuY29tcGlsZUFzeW5jKHNjZW5lLCBjYW1lcmEpO1xuICAgIGlmICh1c2VzT2Zmc2NyZWVuUGFzcykgcmVuZGVyZXIuc2V0UmVuZGVyVGFyZ2V0KHByZXZUYXJnZXQpO1xuXG4gICAgaWYgKGNvbXBvc2VyKSBjb21wb3Nlci5yZW5kZXIoKTtcbiAgICBlbHNlIHJlbmRlcmVyLnJlbmRlcihzY2VuZSwgY2FtZXJhKTtcblxuICAgIGF3YWl0IG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKCkgPT4gcmVzb2x2ZSgpKSk7XG4gIH0gZmluYWxseSB7XG4gICAgaWYgKHVzZXNPZmZzY3JlZW5QYXNzKSByZW5kZXJlci5zZXRSZW5kZXJUYXJnZXQocHJldlRhcmdldCk7XG4gICAgZm9yIChjb25zdCBlbnRyeSBvZiBzYXZlZFN0YXRlKSB7XG4gICAgICBlbnRyeS5vYmoudmlzaWJsZSA9IGVudHJ5LnZpc2libGU7XG4gICAgICBlbnRyeS5vYmouZnJ1c3R1bUN1bGxlZCA9IGVudHJ5LmZydXN0dW1DdWxsZWQ7XG4gICAgfVxuICAgIGlmIChzdGFnaW5nR3JvdXAucGFyZW50KSB7XG4gICAgICBmb3IgKGNvbnN0IGNoaWxkIG9mIFsuLi5zdGFnaW5nR3JvdXAuY2hpbGRyZW5dKSBzdGFnaW5nR3JvdXAucmVtb3ZlKGNoaWxkKTtcbiAgICAgIHNjZW5lLnJlbW92ZShzdGFnaW5nR3JvdXApO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IEVEVUNBVElPTkFMX0NPTkNFUFRTLCBUVVRPUklBTF9TVEVQUywgVVBHUkFERV9DT05GSUdTIH0gZnJvbSAnLi4vZGF0YS9lZHVjYXRpb24nO1xuaW1wb3J0IHsgTUFYX0VQT0NIX01ZUiwgTUlOX0VQT0NIX01ZUiwgZm9ybWF0QVUsIGZvcm1hdEVwb2NoIH0gZnJvbSAnLi4vZGF0YS9zdGFycyc7XG5pbXBvcnQgdHlwZSB7IEdhbWVDb250cm9sbGVyIH0gZnJvbSAnLi4vZ2FtZS9HYW1lQ29udHJvbGxlcic7XG5pbXBvcnQgdHlwZSB7IEdhbWVTbmFwc2hvdCwgVXBncmFkZUlkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgSHVkTWFuYWdlciB7XG4gIHByaXZhdGUgcmVhZG9ubHkgY29udHJvbGxlcjogR2FtZUNvbnRyb2xsZXI7XG4gIHByaXZhdGUgcmVhZG9ubHkgcm9vdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgaXNDb2Fyc2VQb2ludGVyOiBib29sZWFuO1xuXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhcnRCdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRMYXllciE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZE92ZXJsYXkhOiBIVE1MRWxlbWVudDtcblxuICAvLyBUb3AgYmFyIGVsZW1lbnRzXG4gIHByaXZhdGUgZXBvY2hWYWx1ZUVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhYmlsaXR5QmFyRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGFiaWxpdHlWYWxFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZXJneUJhckVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZW5lcmd5VmFsRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBycFZhbEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcHJvZ3Jlc3NWYWxFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG11dGVCdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB1cGdyYWRlc0JhZGdlRWwhOiBIVE1MRWxlbWVudDtcblxuICAvLyBMZWZ0IFN0YXIgUmFpbCAmIFJpZ2h0IFRlbGVtZXRyeSBQYW5lbFxuICBwcml2YXRlIHN0YXJSYWlsTGlzdEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3Rhck5hbWVFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YXJUeXBlRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGFyVGFnbGluZUVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhckRpc3RFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YXJDbG9zZXN0RWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGFyU3BlZWRFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YXJTdGF0dXNFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRyYWNlQnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZm9yZWNhc3RCdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBkYW1wZW5lckJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGp1bXBCdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAvLyBUaW1lbGluZSBTY3J1YmJlclxuICBwcml2YXRlIHRpbWVsaW5lUmFuZ2UhOiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHRpbWVsaW5lUGluc0VsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcGxheUJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJldkJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGZ3ZEJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHNwZWVkQnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgLy8gRmxvYXRpbmcgb3ZlcmxheXNcbiAgcHJpdmF0ZSBzdGF0dXNCYW5uZXJFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNsb3dNb0NhcmRFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNsb3dNb1RpdGxlRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzbG93TW9TdWJFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHR1dG9yaWFsQ2FyZEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwQmFkZ2VFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHR1dG9yaWFsVGl0bGVFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHR1dG9yaWFsQm9keUVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxIaW50RWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRvcmlhbE5leHRCdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAvLyBNb2RhbHMgKENvbmNlcHQgQXN0cm8tQ2FyZCwgVXBncmFkZXMgRHJhd2VyLCBGaWVsZCBHdWlkZSlcbiAgcHJpdmF0ZSBjb25jZXB0TW9kYWxFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRCYWRnZUVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2VwdFRpdGxlRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0U3VtbWFyeUVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2VwdEFuYWxvZ3lFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRSZWFsRWwhOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHVwZ3JhZGVzTW9kYWxFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHVwZ3JhZGVzTGlzdEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdXBncmFkZXNScEVsITogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBndWlkZU1vZGFsRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBndWlkZUxpc3RFbCE6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgZW5kVGl0bGVFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZFN1YkVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZW5kU3RhdHNFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZFNhbmRib3hCdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHN0YXJSYWlsT3BlbiA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RTbmFwOiBHYW1lU25hcHNob3QgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3Rvcihjb250cm9sbGVyOiBHYW1lQ29udHJvbGxlciwgcm9vdDogSFRNTEVsZW1lbnQpIHtcbiAgICB0aGlzLmNvbnRyb2xsZXIgPSBjb250cm9sbGVyO1xuICAgIHRoaXMucm9vdCA9IHJvb3Q7XG4gICAgdGhpcy5pc0NvYXJzZVBvaW50ZXIgPVxuICAgICAgdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiZcbiAgICAgIHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcblxuICAgIHRoaXMuYnVpbGRET00oKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcblxuICAgIHRoaXMuY29udHJvbGxlci5vbignc3RhdGUnLCAoc25hcDogR2FtZVNuYXBzaG90KSA9PiB0aGlzLnJlbmRlcihzbmFwKSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkRE9NKCk6IHZvaWQge1xuICAgIGNvbnN0IG9yYml0SGludCA9IHRoaXMuaXNDb2Fyc2VQb2ludGVyXG4gICAgICA/ICdEcmFnIHRvIG9yYml0IFx1MjAyMiBQaW5jaCB0byB6b29tIFx1MjAyMiBUYXAgc3RhcnMgdG8gaW5zcGVjdCdcbiAgICAgIDogJ0RyYWcgdG8gb3JiaXQgXHUyMDIyIFNjcm9sbCB0byB6b29tIFx1MjAyMiBDbGljayBzdGFycyBvciBwcmVzcyBTUEFDRSAvIEYgLyBEJztcblxuICAgIHRoaXMucm9vdC5pbm5lckhUTUwgPSBgXG4gICAgICA8IS0tIFRJVExFIFNDUkVFTiBPVkVSTEFZIC0tPlxuICAgICAgPGRpdiBpZD1cInRpdGxlLW92ZXJsYXlcIiBjbGFzcz1cIm92ZXJsYXktc2NyZWVuXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1jYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWV5ZWJyb3dcIj5FU0EgR0FJQSBBU1RST01FVFJZIFNJTVVMQVRJT04gXHUyMDIyIFx1MDBCMTUgTUlMTElPTiBZRUFSUzwvZGl2PlxuICAgICAgICAgIDxoMSBjbGFzcz1cInRpdGxlLWhlYWRpbmdcIj5ST0dVRSBTVEFSPGJyPjxzcGFuPk5BVklHQVRPUjwvc3Bhbj48L2gxPlxuICAgICAgICAgIDxwIGNsYXNzPVwidGl0bGUtZGVzY1wiPlxuICAgICAgICAgICAgVHJhY2sgbmVpZ2hib3Jpbmcgc3RhcnMgbGlrZSA8c3Ryb25nPlNjaG9seidzIFN0YXI8L3N0cm9uZz4gKC03MCwwMDAgeXIpIGFuZFxuICAgICAgICAgICAgPHN0cm9uZz5HbGllc2UgNzEwPC9zdHJvbmc+ICgrMS4yOSBNeXIpIGFzIHRoZXkgc2xpY2UgdGhyb3VnaCBvdXIgT29ydCBDbG91ZC5cbiAgICAgICAgICAgIFRyYWNlIDNEIHN0YXItdmVsb2NpdHkgdmVjdG9ycywgZm9yZWNhc3QgY29tZXQgc2hvd2VycywgYW5kIHN0YWJpbGl6ZSB0aGUgU29sYXIgU3lzdGVtIVxuICAgICAgICAgIDwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtYWN0aW9uc1wiPlxuICAgICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1zdGFydC1taXNzaW9uXCIgY2xhc3M9XCJidG4tcHJpbWFyeSBidG4tbGdcIiBkYXRhLWdhdGU9XCJsb2FkaW5nXCIgZGlzYWJsZWQ+XG4gICAgICAgICAgICAgIEluaXRpYWxpemluZyBTdGFyIE1hcC4uLlxuICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXN0YXJ0LXF1aWNrXCIgY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCIgZGF0YS1nYXRlPVwibG9hZGluZ1wiIGRpc2FibGVkPlxuICAgICAgICAgICAgICBTa2lwIFR1dG9yaWFsXG4gICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtaGludFwiPiR7b3JiaXRIaW50fTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuXG4gICAgICA8IS0tIEFDVElWRSBHQU1FUExBWSBIVUQgLS0+XG4gICAgICA8ZGl2IGlkPVwiaHVkLWxheWVyXCIgY2xhc3M9XCJodWQtbGF5ZXIgaGlkZGVuXCI+XG4gICAgICAgIDwhLS0gVE9QIFRFTEVNRVRSWSBCQVIgLS0+XG4gICAgICAgIDxoZWFkZXIgY2xhc3M9XCJodWQtdG9wXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1waWxsIGVwb2NoLXBpbGxcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicGlsbC1sYWJlbFwiPlRJTUVMSU5FIEVQT0NIPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gaWQ9XCJodWQtZXBvY2gtdmFsXCIgY2xhc3M9XCJtb25vLXZhbFwiPi0yMCwwMDAgeXI8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLW1ldGVyc1wiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldGVyLWJveFwiIHRpdGxlPVwiT29ydCBDbG91ZCBTdGFiaWxpdHkgXHUyMDE0IERvbid0IGxldCBjb21ldCB3YXZlcyBkcm9wIHRoaXMgdG8gMCUhXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRlci1oZWFkXCI+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJwaWxsLWxhYmVsXCI+T09SVCBTVEFCSUxJVFk8L3NwYW4+XG4gICAgICAgICAgICAgICAgPHNwYW4gaWQ9XCJodWQtc3RhYi12YWxcIiBjbGFzcz1cIm1vbm8tc21cIj4xMDAlPC9zcGFuPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldGVyLXRyYWNrXCI+PGRpdiBpZD1cImh1ZC1zdGFiLWJhclwiIGNsYXNzPVwibWV0ZXItZmlsbCBzdGFiLWZpbGxcIj48L2Rpdj48L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldGVyLWJveFwiIHRpdGxlPVwiQXN0cm9tZXRyeSBFbmVyZ3kgXHUyMDE0IFVzZWQgdG8gZmlyZSB0aGUgUGVydHVyYmF0aW9uIERhbXBlbmVyXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRlci1oZWFkXCI+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJwaWxsLWxhYmVsXCI+RU5FUkdZPC9zcGFuPlxuICAgICAgICAgICAgICAgIDxzcGFuIGlkPVwiaHVkLWVuZXJneS12YWxcIiBjbGFzcz1cIm1vbm8tc21cIj4xMDA8L3NwYW4+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0ZXItdHJhY2tcIj48ZGl2IGlkPVwiaHVkLWVuZXJneS1iYXJcIiBjbGFzcz1cIm1ldGVyLWZpbGwgZW5lcmd5LWZpbGxcIj48L2Rpdj48L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1zdGF0cy1ncm91cFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1waWxsIGNvbXBhY3QtcGlsbFwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInBpbGwtbGFiZWxcIj5SRVNFQVJDSDwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gaWQ9XCJodWQtcnAtdmFsXCIgY2xhc3M9XCJtb25vLXZhbCBhY2NlbnQtZ29sZFwiPjAgUlA8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJodWQtcGlsbCBjb21wYWN0LXBpbGxcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJwaWxsLWxhYmVsXCI+Rk9SRUNBU1RTPC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBpZD1cImh1ZC1wcm9nLXZhbFwiIGNsYXNzPVwibW9uby12YWwgYWNjZW50LWN5YW5cIj4wIC8gODwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC10b3AtYWN0aW9uc1wiPlxuICAgICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi10b2dnbGUtcmFpbFwiIGNsYXNzPVwiYnRuLWljb24gbW9iaWxlLW9ubHlcIiB0aXRsZT1cIlN0YXIgTGlzdFwiPlx1MjYwNSBTdGFyczwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1vcGVuLXVwZ3JhZGVzXCIgY2xhc3M9XCJidG4tdG9vbFwiPlxuICAgICAgICAgICAgICBVcGdyYWRlcyA8c3BhbiBpZD1cInVwZ3JhZGVzLWJhZGdlXCIgY2xhc3M9XCJiYWRnZS1kb3QgaGlkZGVuXCI+ITwvc3Bhbj5cbiAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1vcGVuLWd1aWRlXCIgY2xhc3M9XCJidG4tdG9vbFwiPkd1aWRlPC9idXR0b24+XG4gICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWNhbS1yZXNldFwiIGNsYXNzPVwiYnRuLWljb25cIiB0aXRsZT1cIlJlc2V0IDNEIENhbWVyYVwiPjNEPC9idXR0b24+XG4gICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWNhbS10b3BcIiBjbGFzcz1cImJ0bi1pY29uXCIgdGl0bGU9XCJUb3AtRG93biBWaWV3XCI+VG9wPC9idXR0b24+XG4gICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLW11dGVcIiBjbGFzcz1cImJ0bi1pY29uXCIgdGl0bGU9XCJUb2dnbGUgU291bmRcIj5cdUQ4M0RcdUREMEE8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9oZWFkZXI+XG5cbiAgICAgICAgPCEtLSBTVEFUVVMgQkFOTkVSIC0tPlxuICAgICAgICA8ZGl2IGlkPVwic3RhdHVzLWJhbm5lclwiIGNsYXNzPVwic3RhdHVzLWJhbm5lciBoaWRkZW5cIj48L2Rpdj5cblxuICAgICAgICA8IS0tIFNMT1ctTU8gVkVDVE9SIFpPT00gSElHSExJR0hUIEJBTk5FUiAtLT5cbiAgICAgICAgPGRpdiBpZD1cInNsb3dtby1jYXJkXCIgY2xhc3M9XCJzbG93bW8tY2FyZCBoaWRkZW5cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2xvd21vLXRhZ1wiPlNMT1ctTU8gVkVDVE9SIFpPT00gXHUyMDIyIENMT1NFU1QgQVBQUk9BQ0g8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGlkPVwic2xvd21vLXRpdGxlXCIgY2xhc3M9XCJzbG93bW8tdGl0bGVcIj5HbGllc2UgNzEwPC9kaXY+XG4gICAgICAgICAgPGRpdiBpZD1cInNsb3dtby1zdWJcIiBjbGFzcz1cInNsb3dtby1zdWJcIj4xMCw2MDAgQVUgZnJvbSBTdW4gXHUyMDIyICsxLjI5IE15cjwvZGl2PlxuICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tZGlzbWlzcy1zbG93bW9cIiBjbGFzcz1cImJ0bi1zZWNvbmRhcnkgYnRuLXhzXCI+UmVzdW1lIE5vcm1hbCBTcGVlZDwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8IS0tIE1JRERMRSBXT1JLU1BBQ0U6IExFRlQgU1RBUiBSQUlMICsgUklHSFQgVEVMRU1FVFJZIFBBTkVMIC0tPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLW1pZGRsZVwiPlxuICAgICAgICAgIDxhc2lkZSBpZD1cInN0YXItcmFpbFwiIGNsYXNzPVwiaHVkLXBhbmVsIHN0YXItcmFpbFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBhbmVsLWhlYWRlclwiPlxuICAgICAgICAgICAgICA8c3Bhbj5ST0dVRSBTVEFSUyAoXHUwMEIxNSBNeXIpPC9zcGFuPlxuICAgICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWNsb3NlLXJhaWxcIiBjbGFzcz1cImJ0bi1jbG9zZSBtb2JpbGUtb25seVwiPlx1MjcxNTwvYnV0dG9uPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGlkPVwic3Rhci1yYWlsLWxpc3RcIiBjbGFzcz1cInN0YXItcmFpbC1saXN0XCI+PC9kaXY+XG4gICAgICAgICAgPC9hc2lkZT5cblxuICAgICAgICAgIDxhc2lkZSBpZD1cInRlbGVtZXRyeS1wYW5lbFwiIGNsYXNzPVwiaHVkLXBhbmVsIHRlbGVtZXRyeS1wYW5lbFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBhbmVsLWhlYWRlclwiPlxuICAgICAgICAgICAgICA8c3BhbiBpZD1cInN0YXItbmFtZVwiPlNjaG9seidzIFN0YXI8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGlkPVwic3Rhci1zdGF0dXNcIiBjbGFzcz1cInN0YXR1cy1jaGlwXCI+VU5UUkFDRUQ8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgaWQ9XCJzdGFyLXR5cGVcIiBjbGFzcz1cInN0YXItdHlwZVwiPlJlZCArIEJyb3duIER3YXJmIEJpbmFyeTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBpZD1cInN0YXItdGFnbGluZVwiIGNsYXNzPVwic3Rhci10YWdsaW5lXCI+NzAsMDAwIHllYXJzIGFnbyBcdTIwMTQgR3JhemVkIG91ciBPdXRlciBPb3J0IENsb3VkITwvZGl2PlxuXG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwidGVsZW1ldHJ5LWdyaWRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRlbGUtY2VsbFwiPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGVsZS1sYWJlbFwiPkxJVkUgRElTVEFOQ0U8L3NwYW4+XG4gICAgICAgICAgICAgICAgPHNwYW4gaWQ9XCJzdGFyLWRpc3RcIiBjbGFzcz1cIm1vbm8tc21cIj41MiwwMDAgQVU8L3NwYW4+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwidGVsZS1jZWxsXCI+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0ZWxlLWxhYmVsXCI+Q0xPU0VTVCBQQVNTPC9zcGFuPlxuICAgICAgICAgICAgICAgIDxzcGFuIGlkPVwic3Rhci1jbG9zZXN0XCIgY2xhc3M9XCJtb25vLXNtIGFjY2VudC1jeWFuXCI+Pz8/IEFVPC9zcGFuPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRlbGUtY2VsbFwiPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGVsZS1sYWJlbFwiPlZFTE9DSVRZPC9zcGFuPlxuICAgICAgICAgICAgICAgIDxzcGFuIGlkPVwic3Rhci1zcGVlZFwiIGNsYXNzPVwibW9uby1zbVwiPjgyLjQga20vczwvc3Bhbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImFjdGlvbi1zdGFja1wiPlxuICAgICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXRyYWNlXCIgY2xhc3M9XCJidG4tcHJpbWFyeSBidG4tYWN0aW9uXCI+XG4gICAgICAgICAgICAgICAgVHJhY2UgM0QgVmVjdG9yICR7dGhpcy5pc0NvYXJzZVBvaW50ZXIgPyAnJyA6ICc8a2JkPlNwYWNlPC9rYmQ+J31cbiAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJhY3Rpb24tcm93XCI+XG4gICAgICAgICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1mb3JlY2FzdFwiIGNsYXNzPVwiYnRuLWFjY2VudCBidG4tYWN0aW9uXCI+XG4gICAgICAgICAgICAgICAgICBGb3JlY2FzdCBQYXNzICR7dGhpcy5pc0NvYXJzZVBvaW50ZXIgPyAnJyA6ICc8a2JkPkY8L2tiZD4nfVxuICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tanVtcFwiIGNsYXNzPVwiYnRuLXNlY29uZGFyeSBidG4tYWN0aW9uXCIgdGl0bGU9XCJKdW1wIHRpbWVsaW5lIG5lYXIgdGhpcyBzdGFyJ3MgZmx5YnlcIj5cbiAgICAgICAgICAgICAgICAgIEp1bXAgdG8gUGFzc1xuICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1kYW1wZW5lclwiIGNsYXNzPVwiYnRuLXdhcm4gYnRuLWFjdGlvblwiPlxuICAgICAgICAgICAgICAgIEZpcmUgUGVydHVyYmF0aW9uIERhbXBlbmVyICR7dGhpcy5pc0NvYXJzZVBvaW50ZXIgPyAnJyA6ICc8a2JkPkQ8L2tiZD4nfVxuICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvYXNpZGU+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDwhLS0gSU5URVJBQ1RJVkUgVFVUT1JJQUwgV0laQVJEIENBUkQgLS0+XG4gICAgICAgIDxkaXYgaWQ9XCJ0dXRvcmlhbC1jYXJkXCIgY2xhc3M9XCJ0dXRvcmlhbC1jYXJkIGhpZGRlblwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0dXQtaGVhZFwiPlxuICAgICAgICAgICAgPHNwYW4gaWQ9XCJ0dXQtc3RlcC1iYWRnZVwiIGNsYXNzPVwidHV0LWJhZGdlXCI+VFVUT1JJQUwgMSAvIDQ8L3NwYW4+XG4gICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXR1dC1za2lwXCIgY2xhc3M9XCJidG4tbGlua1wiPlNraXAgVHV0b3JpYWw8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8aDMgaWQ9XCJ0dXQtdGl0bGVcIiBjbGFzcz1cInR1dC10aXRsZVwiPldlbGNvbWUhPC9oMz5cbiAgICAgICAgICA8cCBpZD1cInR1dC1ib2R5XCIgY2xhc3M9XCJ0dXQtYm9keVwiPjwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidHV0LWZvb3RlclwiPlxuICAgICAgICAgICAgPHNwYW4gaWQ9XCJ0dXQtaGludFwiIGNsYXNzPVwidHV0LWhpbnRcIj48L3NwYW4+XG4gICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXR1dC1uZXh0XCIgY2xhc3M9XCJidG4tcHJpbWFyeSBidG4tc21cIj5OZXh0IFx1MjE5MjwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8IS0tIEJPVFRPTSBUSU1FTElORSBTQ1JVQkJFUiAtLT5cbiAgICAgICAgPGZvb3RlciBjbGFzcz1cImh1ZC1ib3R0b21cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGltZWxpbmUtY29udHJvbHNcIj5cbiAgICAgICAgICAgIDxidXR0b24gaWQ9XCJidG4tdGltZS1yZXZcIiBjbGFzcz1cImJ0bi1pY29uXCIgdGl0bGU9XCJQbGF5IEJhY2t3YXJkXCI+XHUyNUMwPC9idXR0b24+XG4gICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXRpbWUtcGxheVwiIGNsYXNzPVwiYnRuLXByaW1hcnkgYnRuLXBsYXlcIiB0aXRsZT1cIlBsYXkgLyBQYXVzZVwiPlx1MjVCNiBQbGF5PC9idXR0b24+XG4gICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXRpbWUtZndkXCIgY2xhc3M9XCJidG4taWNvblwiIHRpdGxlPVwiUGxheSBGb3J3YXJkXCI+XHUyNUI2PC9idXR0b24+XG4gICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXRpbWUtc3BlZWRcIiBjbGFzcz1cImJ0bi10b29sIG1vbm8tc21cIiB0aXRsZT1cIkN5Y2xlIFRpbWVsaW5lIFNwZWVkXCI+MXg8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aW1lbGluZS10cmFjay13cmFwXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwidGltZWxpbmUtc2NhbGUtbGFiZWxzXCI+XG4gICAgICAgICAgICAgIDxzcGFuPi01IE15ciAoUGFzdCk8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuPlByZXNlbnQgKDApPC9zcGFuPlxuICAgICAgICAgICAgICA8c3Bhbj4rNSBNeXIgKEZ1dHVyZSk8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aW1lbGluZS1zbGlkZXItYm94XCI+XG4gICAgICAgICAgICAgIDxkaXYgaWQ9XCJ0aW1lbGluZS1waW5zXCIgY2xhc3M9XCJ0aW1lbGluZS1waW5zXCI+PC9kaXY+XG4gICAgICAgICAgICAgIDxpbnB1dFxuICAgICAgICAgICAgICAgIGlkPVwidGltZWxpbmUtcmFuZ2VcIlxuICAgICAgICAgICAgICAgIHR5cGU9XCJyYW5nZVwiXG4gICAgICAgICAgICAgICAgbWluPVwiJHtNSU5fRVBPQ0hfTVlSfVwiXG4gICAgICAgICAgICAgICAgbWF4PVwiJHtNQVhfRVBPQ0hfTVlSfVwiXG4gICAgICAgICAgICAgICAgc3RlcD1cIjAuMDA1XCJcbiAgICAgICAgICAgICAgICB2YWx1ZT1cIi0wLjAyXCJcbiAgICAgICAgICAgICAgICBhcmlhLWxhYmVsPVwiVGltZWxpbmUgRXBvY2ggaW4gTWlsbGlvbnMgb2YgWWVhcnNcIlxuICAgICAgICAgICAgICAvPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZm9vdGVyPlxuICAgICAgPC9kaXY+XG5cbiAgICAgIDwhLS0gQVVUTy1UUklHR0VSRUQgSy0xMiBDT05DRVBUIEFTVFJPLUNBUkQgTU9EQUwgLS0+XG4gICAgICA8ZGl2IGlkPVwiY29uY2VwdC1tb2RhbFwiIGNsYXNzPVwibW9kYWwtYmFja2Ryb3AgaGlkZGVuXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkIGNvbmNlcHQtY2FyZFwiPlxuICAgICAgICAgIDxkaXYgaWQ9XCJjb25jZXB0LWJhZGdlXCIgY2xhc3M9XCJjb25jZXB0LWJhZGdlXCI+QVNUUk9OT01ZIENPTkNFUFQ8L2Rpdj5cbiAgICAgICAgICA8aDIgaWQ9XCJjb25jZXB0LXRpdGxlXCIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPlRoZSBPb3J0IENsb3VkPC9oMj5cbiAgICAgICAgICA8cCBpZD1cImNvbmNlcHQtc3VtbWFyeVwiIGNsYXNzPVwibW9kYWwtYm9keVwiPjwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYW5hbG9neS1ib3hcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJhbmFsb2d5LWxhYmVsXCI+S0lELUZSSUVORExZIFNDQUxFICYgQU5BTE9HWTwvZGl2PlxuICAgICAgICAgICAgPHAgaWQ9XCJjb25jZXB0LWFuYWxvZ3lcIj48L3A+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInJlYWx3b3JsZC1ib3hcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJhbmFsb2d5LWxhYmVsXCI+UkVBTC1XT1JMRCBHQUlBIFNDSUVOQ0U8L2Rpdj5cbiAgICAgICAgICAgIDxwIGlkPVwiY29uY2VwdC1yZWFsXCI+PC9wPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1hY3Rpb25zXCI+XG4gICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWNvbmNlcHQtY2xvc2VcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCI+R290IEl0ISBDb250aW51ZTwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuXG4gICAgICA8IS0tIFVQR1JBREVTIC8gUEVSS1MgTU9EQUwgLS0+XG4gICAgICA8ZGl2IGlkPVwidXBncmFkZXMtbW9kYWxcIiBjbGFzcz1cIm1vZGFsLWJhY2tkcm9wIGhpZGRlblwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FyZCB3aWRlLW1vZGFsXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWhlYWQtcm93XCI+XG4gICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY29uY2VwdC1iYWRnZVwiPkdBSUEgT0JTRVJWQVRPUlkgVVBHUkFERVM8L2Rpdj5cbiAgICAgICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5Bc3Ryb21ldHJ5IFRvb2xzICYgUGVya3M8L2gyPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtcnAtcGlsbFwiPlxuICAgICAgICAgICAgICBBdmFpbGFibGU6IDxzdHJvbmcgaWQ9XCJ1cGdyYWRlcy1ycFwiIGNsYXNzPVwiYWNjZW50LWdvbGRcIj4wIFJQPC9zdHJvbmc+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGlkPVwidXBncmFkZXMtbGlzdFwiIGNsYXNzPVwidXBncmFkZXMtZ3JpZFwiPjwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1hY3Rpb25zXCI+XG4gICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXVwZ3JhZGVzLWNsb3NlXCIgY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCI+Q2xvc2U8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cblxuICAgICAgPCEtLSBGSUVMRCBHVUlERSBHTE9TU0FSWSBNT0RBTCAtLT5cbiAgICAgIDxkaXYgaWQ9XCJndWlkZS1tb2RhbFwiIGNsYXNzPVwibW9kYWwtYmFja2Ryb3AgaGlkZGVuXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1jYXJkIHdpZGUtbW9kYWxcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZC1yb3dcIj5cbiAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjb25jZXB0LWJhZGdlXCI+Sy0xMiBBU1RST05PTVkgRklFTEQgR1VJREU8L2Rpdj5cbiAgICAgICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5EaXNjb3ZlcmVkIENvbmNlcHRzICYgR2xvc3Nhcnk8L2gyPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWd1aWRlLWNsb3NlXCIgY2xhc3M9XCJidG4tY2xvc2VcIj5cdTI3MTU8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGlkPVwiZ3VpZGUtbGlzdFwiIGNsYXNzPVwiZ3VpZGUtbGlzdFwiPjwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1hY3Rpb25zXCI+XG4gICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWd1aWRlLWRvbmVcIiBjbGFzcz1cImJ0bi1wcmltYXJ5XCI+QmFjayB0byBPYnNlcnZhdG9yeTwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuXG4gICAgICA8IS0tIFZJQ1RPUlkgLyBHQU1FT1ZFUiBPVkVSTEFZIC0tPlxuICAgICAgPGRpdiBpZD1cImVuZC1vdmVybGF5XCIgY2xhc3M9XCJvdmVybGF5LXNjcmVlbiBoaWRkZW5cIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWNhcmQgZW5kLWNhcmRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtZXllYnJvd1wiPkdBSUEgQVNUUk9NRVRSWSBNSVNTSU9OIFJFUE9SVDwvZGl2PlxuICAgICAgICAgIDxoMiBpZD1cImVuZC10aXRsZVwiIGNsYXNzPVwidGl0bGUtaGVhZGluZ1wiPk1JU1NJT04gQ09NUExFVEUhPC9oMj5cbiAgICAgICAgICA8cCBpZD1cImVuZC1zdWJcIiBjbGFzcz1cInRpdGxlLWRlc2NcIj48L3A+XG4gICAgICAgICAgPGRpdiBpZD1cImVuZC1zdGF0c1wiIGNsYXNzPVwiZW5kLXN0YXRzLWdyaWRcIj48L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtYWN0aW9uc1wiPlxuICAgICAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1lbmQtcmVwbGF5XCIgY2xhc3M9XCJidG4tcHJpbWFyeSBidG4tbGdcIj5QbGF5IEFnYWluPC9idXR0b24+XG4gICAgICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLWVuZC1zYW5kYm94XCIgY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCI+RXhwbG9yZSBTYW5kYm94PC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIC8vIENhY2hlIHJlZmVyZW5jZXNcbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHRoaXMucSgnI3RpdGxlLW92ZXJsYXknKTtcbiAgICB0aGlzLnN0YXJ0QnRuID0gdGhpcy5xKCcjYnRuLXN0YXJ0LW1pc3Npb24nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmh1ZExheWVyID0gdGhpcy5xKCcjaHVkLWxheWVyJyk7XG4gICAgdGhpcy5lbmRPdmVybGF5ID0gdGhpcy5xKCcjZW5kLW92ZXJsYXknKTtcblxuICAgIHRoaXMuZXBvY2hWYWx1ZUVsID0gdGhpcy5xKCcjaHVkLWVwb2NoLXZhbCcpO1xuICAgIHRoaXMuc3RhYmlsaXR5QmFyRWwgPSB0aGlzLnEoJyNodWQtc3RhYi1iYXInKTtcbiAgICB0aGlzLnN0YWJpbGl0eVZhbEVsID0gdGhpcy5xKCcjaHVkLXN0YWItdmFsJyk7XG4gICAgdGhpcy5lbmVyZ3lCYXJFbCA9IHRoaXMucSgnI2h1ZC1lbmVyZ3ktYmFyJyk7XG4gICAgdGhpcy5lbmVyZ3lWYWxFbCA9IHRoaXMucSgnI2h1ZC1lbmVyZ3ktdmFsJyk7XG4gICAgdGhpcy5ycFZhbEVsID0gdGhpcy5xKCcjaHVkLXJwLXZhbCcpO1xuICAgIHRoaXMucHJvZ3Jlc3NWYWxFbCA9IHRoaXMucSgnI2h1ZC1wcm9nLXZhbCcpO1xuICAgIHRoaXMubXV0ZUJ0biA9IHRoaXMucSgnI2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy51cGdyYWRlc0JhZGdlRWwgPSB0aGlzLnEoJyN1cGdyYWRlcy1iYWRnZScpO1xuXG4gICAgdGhpcy5zdGFyUmFpbExpc3RFbCA9IHRoaXMucSgnI3N0YXItcmFpbC1saXN0Jyk7XG4gICAgdGhpcy5zdGFyTmFtZUVsID0gdGhpcy5xKCcjc3Rhci1uYW1lJyk7XG4gICAgdGhpcy5zdGFyVHlwZUVsID0gdGhpcy5xKCcjc3Rhci10eXBlJyk7XG4gICAgdGhpcy5zdGFyVGFnbGluZUVsID0gdGhpcy5xKCcjc3Rhci10YWdsaW5lJyk7XG4gICAgdGhpcy5zdGFyRGlzdEVsID0gdGhpcy5xKCcjc3Rhci1kaXN0Jyk7XG4gICAgdGhpcy5zdGFyQ2xvc2VzdEVsID0gdGhpcy5xKCcjc3Rhci1jbG9zZXN0Jyk7XG4gICAgdGhpcy5zdGFyU3BlZWRFbCA9IHRoaXMucSgnI3N0YXItc3BlZWQnKTtcbiAgICB0aGlzLnN0YXJTdGF0dXNFbCA9IHRoaXMucSgnI3N0YXItc3RhdHVzJyk7XG4gICAgdGhpcy50cmFjZUJ0biA9IHRoaXMucSgnI2J0bi10cmFjZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuZm9yZWNhc3RCdG4gPSB0aGlzLnEoJyNidG4tZm9yZWNhc3QnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmRhbXBlbmVyQnRuID0gdGhpcy5xKCcjYnRuLWRhbXBlbmVyJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5qdW1wQnRuID0gdGhpcy5xKCcjYnRuLWp1bXAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMudGltZWxpbmVSYW5nZSA9IHRoaXMucSgnI3RpbWVsaW5lLXJhbmdlJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICB0aGlzLnRpbWVsaW5lUGluc0VsID0gdGhpcy5xKCcjdGltZWxpbmUtcGlucycpO1xuICAgIHRoaXMucGxheUJ0biA9IHRoaXMucSgnI2J0bi10aW1lLXBsYXknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnJldkJ0biA9IHRoaXMucSgnI2J0bi10aW1lLXJldicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuZndkQnRuID0gdGhpcy5xKCcjYnRuLXRpbWUtZndkJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5zcGVlZEJ0biA9IHRoaXMucSgnI2J0bi10aW1lLXNwZWVkJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLnN0YXR1c0Jhbm5lckVsID0gdGhpcy5xKCcjc3RhdHVzLWJhbm5lcicpO1xuICAgIHRoaXMuc2xvd01vQ2FyZEVsID0gdGhpcy5xKCcjc2xvd21vLWNhcmQnKTtcbiAgICB0aGlzLnNsb3dNb1RpdGxlRWwgPSB0aGlzLnEoJyNzbG93bW8tdGl0bGUnKTtcbiAgICB0aGlzLnNsb3dNb1N1YkVsID0gdGhpcy5xKCcjc2xvd21vLXN1YicpO1xuICAgIHRoaXMudHV0b3JpYWxDYXJkRWwgPSB0aGlzLnEoJyN0dXRvcmlhbC1jYXJkJyk7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXBCYWRnZUVsID0gdGhpcy5xKCcjdHV0LXN0ZXAtYmFkZ2UnKTtcbiAgICB0aGlzLnR1dG9yaWFsVGl0bGVFbCA9IHRoaXMucSgnI3R1dC10aXRsZScpO1xuICAgIHRoaXMudHV0b3JpYWxCb2R5RWwgPSB0aGlzLnEoJyN0dXQtYm9keScpO1xuICAgIHRoaXMudHV0b3JpYWxIaW50RWwgPSB0aGlzLnEoJyN0dXQtaGludCcpO1xuICAgIHRoaXMudHV0b3JpYWxOZXh0QnRuID0gdGhpcy5xKCcjYnRuLXR1dC1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmNvbmNlcHRNb2RhbEVsID0gdGhpcy5xKCcjY29uY2VwdC1tb2RhbCcpO1xuICAgIHRoaXMuY29uY2VwdEJhZGdlRWwgPSB0aGlzLnEoJyNjb25jZXB0LWJhZGdlJyk7XG4gICAgdGhpcy5jb25jZXB0VGl0bGVFbCA9IHRoaXMucSgnI2NvbmNlcHQtdGl0bGUnKTtcbiAgICB0aGlzLmNvbmNlcHRTdW1tYXJ5RWwgPSB0aGlzLnEoJyNjb25jZXB0LXN1bW1hcnknKTtcbiAgICB0aGlzLmNvbmNlcHRBbmFsb2d5RWwgPSB0aGlzLnEoJyNjb25jZXB0LWFuYWxvZ3knKTtcbiAgICB0aGlzLmNvbmNlcHRSZWFsRWwgPSB0aGlzLnEoJyNjb25jZXB0LXJlYWwnKTtcblxuICAgIHRoaXMudXBncmFkZXNNb2RhbEVsID0gdGhpcy5xKCcjdXBncmFkZXMtbW9kYWwnKTtcbiAgICB0aGlzLnVwZ3JhZGVzTGlzdEVsID0gdGhpcy5xKCcjdXBncmFkZXMtbGlzdCcpO1xuICAgIHRoaXMudXBncmFkZXNScEVsID0gdGhpcy5xKCcjdXBncmFkZXMtcnAnKTtcblxuICAgIHRoaXMuZ3VpZGVNb2RhbEVsID0gdGhpcy5xKCcjZ3VpZGUtbW9kYWwnKTtcbiAgICB0aGlzLmd1aWRlTGlzdEVsID0gdGhpcy5xKCcjZ3VpZGUtbGlzdCcpO1xuXG4gICAgdGhpcy5lbmRUaXRsZUVsID0gdGhpcy5xKCcjZW5kLXRpdGxlJyk7XG4gICAgdGhpcy5lbmRTdWJFbCA9IHRoaXMucSgnI2VuZC1zdWInKTtcbiAgICB0aGlzLmVuZFN0YXRzRWwgPSB0aGlzLnEoJyNlbmQtc3RhdHMnKTtcbiAgICB0aGlzLmVuZFNhbmRib3hCdG4gPSB0aGlzLnEoJyNidG4tZW5kLXNhbmRib3gnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuYnVpbGRUaW1lbGluZVBpbnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcShzZWw6IHN0cmluZyk6IEhUTUxFbGVtZW50IHtcbiAgICBjb25zdCBlbCA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKHNlbCk7XG4gICAgaWYgKCFlbCkgdGhyb3cgbmV3IEVycm9yKGBNaXNzaW5nIEhVRCBlbGVtZW50OiAke3NlbH1gKTtcbiAgICByZXR1cm4gZWwgYXMgSFRNTEVsZW1lbnQ7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVGltZWxpbmVQaW5zKCk6IHZvaWQge1xuICAgIHRoaXMudGltZWxpbmVQaW5zRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgY29uc3Qgc3BhbiA9IE1BWF9FUE9DSF9NWVIgLSBNSU5fRVBPQ0hfTVlSO1xuICAgIGZvciAoY29uc3Qgc3Qgb2YgdGhpcy5jb250cm9sbGVyLnN0YXJzKSB7XG4gICAgICBjb25zdCBwY3QgPSAoKHN0LmNvbmZpZy5jbG9zZXN0RXBvY2hNeXIgLSBNSU5fRVBPQ0hfTVlSKSAvIHNwYW4pICogMTAwO1xuICAgICAgY29uc3QgcGluID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgcGluLmNsYXNzTmFtZSA9ICd0aW1lbGluZS1waW4nO1xuICAgICAgcGluLmRhdGFzZXQuc3RhcklkID0gc3QuY29uZmlnLmlkO1xuICAgICAgcGluLnN0eWxlLmxlZnQgPSBgJHtwY3R9JWA7XG4gICAgICBwaW4uc3R5bGUuc2V0UHJvcGVydHkoJy0tcGluLWNvbG9yJywgc3QuY29uZmlnLmNvbG9ySGV4KTtcbiAgICAgIHBpbi50aXRsZSA9IGAke3N0LmNvbmZpZy5uYW1lfSAoJHtzdC5jb25maWcuY2xvc2VzdEVwb2NoTXlyID4gMCA/ICcrJyA6ICcnfSR7c3QuY29uZmlnLmNsb3Nlc3RFcG9jaE15cn0gTXlyKWA7XG4gICAgICB0aGlzLnRpbWVsaW5lUGluc0VsLmFwcGVuZENoaWxkKHBpbik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNvbnRyb2xsZXIuc3RhcnRHYW1lKGZhbHNlKSk7XG4gICAgdGhpcy5xKCcjYnRuLXN0YXJ0LXF1aWNrJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNvbnRyb2xsZXIuc3RhcnRHYW1lKHRydWUpKTtcblxuICAgIHRoaXMudHJhY2VCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNvbnRyb2xsZXIudHJhY2VTZWxlY3RlZFN0YXIoKSk7XG4gICAgdGhpcy5mb3JlY2FzdEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY29udHJvbGxlci5mb3JlY2FzdFNlbGVjdGVkU3RhcigpKTtcbiAgICB0aGlzLmRhbXBlbmVyQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jb250cm9sbGVyLmZpcmVEYW1wZW5lcigpKTtcbiAgICB0aGlzLmp1bXBCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBpZCA9IHRoaXMuY29udHJvbGxlci5nZXRTZWxlY3RlZFN0YXIoKS5jb25maWcuaWQ7XG4gICAgICB0aGlzLmNvbnRyb2xsZXIuanVtcFRvU3RhcihpZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnRpbWVsaW5lUmFuZ2UuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmNvbnRyb2xsZXIuc2V0RXBvY2gocGFyc2VGbG9hdCh0aGlzLnRpbWVsaW5lUmFuZ2UudmFsdWUpKTtcbiAgICB9KTtcbiAgICB0aGlzLnBsYXlCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNvbnRyb2xsZXIudG9nZ2xlUGxheVRpbWUoKSk7XG4gICAgdGhpcy5yZXZCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNvbnRyb2xsZXIuc2V0VGltZURpcmVjdGlvbigtMSkpO1xuICAgIHRoaXMuZndkQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jb250cm9sbGVyLnNldFRpbWVEaXJlY3Rpb24oMSkpO1xuICAgIHRoaXMuc3BlZWRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNvbnRyb2xsZXIuY3ljbGVTcGVlZCgpKTtcblxuICAgIHRoaXMucSgnI2J0bi1jYW0tcmVzZXQnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY29udHJvbGxlci5zcGFjZVNjZW5lLnJlc2V0T3ZlcnZpZXdDYW1lcmEoKTtcbiAgICB9KTtcbiAgICB0aGlzLnEoJyNidG4tY2FtLXRvcCcpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jb250cm9sbGVyLnNwYWNlU2NlbmUuc2V0VG9wRG93bkNhbWVyYSgpO1xuICAgIH0pO1xuICAgIHRoaXMubXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY29udHJvbGxlci50b2dnbGVNdXRlKCkpO1xuXG4gICAgdGhpcy5xKCcjYnRuLWRpc21pc3Mtc2xvd21vJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNvbnRyb2xsZXIuZGlzbWlzc1Nsb3dNbygpKTtcbiAgICB0aGlzLnR1dG9yaWFsTmV4dEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY29udHJvbGxlci5uZXh0VHV0b3JpYWxTdGVwKCkpO1xuICAgIHRoaXMucSgnI2J0bi10dXQtc2tpcCcpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jb250cm9sbGVyLnNraXBUdXRvcmlhbCgpKTtcbiAgICB0aGlzLnEoJyNidG4tY29uY2VwdC1jbG9zZScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jb250cm9sbGVyLmNsb3NlQ29uY2VwdCgpKTtcblxuICAgIHRoaXMucSgnI2J0bi1vcGVuLXVwZ3JhZGVzJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnVwZ3JhZGVzTW9kYWxFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIGlmICh0aGlzLmxhc3RTbmFwKSB0aGlzLnJlbmRlclVwZ3JhZGVzKHRoaXMubGFzdFNuYXApO1xuICAgIH0pO1xuICAgIHRoaXMucSgnI2J0bi11cGdyYWRlcy1jbG9zZScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy51cGdyYWRlc01vZGFsRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnEoJyNidG4tb3Blbi1ndWlkZScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5ndWlkZU1vZGFsRWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICBpZiAodGhpcy5sYXN0U25hcCkgdGhpcy5yZW5kZXJHdWlkZSh0aGlzLmxhc3RTbmFwKTtcbiAgICB9KTtcbiAgICB0aGlzLnEoJyNidG4tZ3VpZGUtY2xvc2UnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuZ3VpZGVNb2RhbEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpKTtcbiAgICB0aGlzLnEoJyNidG4tZ3VpZGUtZG9uZScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5ndWlkZU1vZGFsRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJykpO1xuXG4gICAgY29uc3QgcmFpbCA9IHRoaXMucSgnI3N0YXItcmFpbCcpO1xuICAgIHRoaXMucSgnI2J0bi10b2dnbGUtcmFpbCcpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zdGFyUmFpbE9wZW4gPSAhdGhpcy5zdGFyUmFpbE9wZW47XG4gICAgICByYWlsLmNsYXNzTGlzdC50b2dnbGUoJ29wZW4nLCB0aGlzLnN0YXJSYWlsT3Blbik7XG4gICAgfSk7XG4gICAgdGhpcy5xKCcjYnRuLWNsb3NlLXJhaWwnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhclJhaWxPcGVuID0gZmFsc2U7XG4gICAgICByYWlsLmNsYXNzTGlzdC5yZW1vdmUoJ29wZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMucSgnI2J0bi1lbmQtcmVwbGF5JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNvbnRyb2xsZXIuc3RhcnRHYW1lKHRydWUpKTtcbiAgICB0aGlzLmVuZFNhbmRib3hCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNvbnRyb2xsZXIuZW50ZXJTYW5kYm94TW9kZSgpKTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoc25hcDogR2FtZVNuYXBzaG90KTogdm9pZCB7XG4gICAgdGhpcy5sYXN0U25hcCA9IHNuYXA7XG5cbiAgICAvLyBHYXRlIHJlYWR5IHN0YXRlIG9uIFN0YXJ0IGJ1dHRvbnNcbiAgICBjb25zdCBxdWlja0J0biA9IHRoaXMucSgnI2J0bi1zdGFydC1xdWljaycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIGlmIChzbmFwLnJlYWR5KSB7XG4gICAgICB0aGlzLnN0YXJ0QnRuLmRhdGFzZXQuZ2F0ZSA9ICdyZWFkeSc7XG4gICAgICB0aGlzLnN0YXJ0QnRuLmRpc2FibGVkID0gZmFsc2U7XG4gICAgICB0aGlzLnN0YXJ0QnRuLnRleHRDb250ZW50ID0gJ0xhdW5jaCBNaXNzaW9uJztcbiAgICAgIHF1aWNrQnRuLmRhdGFzZXQuZ2F0ZSA9ICdyZWFkeSc7XG4gICAgICBxdWlja0J0bi5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIFNjcmVlbiB2aXNpYmlsaXR5XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc25hcC5zY3JlZW4gIT09ICd0aXRsZScpO1xuICAgIHRoaXMuaHVkTGF5ZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc25hcC5zY3JlZW4gIT09ICdwbGF5aW5nJyk7XG4gICAgdGhpcy5lbmRPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNuYXAuc2NyZWVuICE9PSAndmljdG9yeScgJiYgc25hcC5zY3JlZW4gIT09ICdnYW1lb3ZlcicpO1xuXG4gICAgaWYgKHNuYXAuc2NyZWVuID09PSAndmljdG9yeScgfHwgc25hcC5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIHRoaXMucmVuZGVyRW5kU2NyZWVuKHNuYXApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChzbmFwLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAvLyBUb3AgdGVsZW1ldHJ5XG4gICAgdGhpcy5lcG9jaFZhbHVlRWwudGV4dENvbnRlbnQgPSBmb3JtYXRFcG9jaChzbmFwLmVwb2NoTXlyKTtcbiAgICB0aGlzLnN0YWJpbGl0eVZhbEVsLnRleHRDb250ZW50ID0gYCR7c25hcC5zdGFiaWxpdHl9JWA7XG4gICAgdGhpcy5zdGFiaWxpdHlCYXJFbC5zdHlsZS53aWR0aCA9IGAke3NuYXAuc3RhYmlsaXR5fSVgO1xuICAgIHRoaXMuc3RhYmlsaXR5QmFyRWwuY2xhc3NMaXN0LnRvZ2dsZSgnZGFuZ2VyJywgc25hcC5zdGFiaWxpdHkgPCAzNSk7XG5cbiAgICB0aGlzLmVuZXJneVZhbEVsLnRleHRDb250ZW50ID0gYCR7c25hcC5lbmVyZ3l9YDtcbiAgICB0aGlzLmVuZXJneUJhckVsLnN0eWxlLndpZHRoID0gYCR7c25hcC5lbmVyZ3l9JWA7XG5cbiAgICB0aGlzLnJwVmFsRWwudGV4dENvbnRlbnQgPSBgJHtzbmFwLnJlc2VhcmNoUG9pbnRzfSBSUGA7XG4gICAgdGhpcy5wcm9ncmVzc1ZhbEVsLnRleHRDb250ZW50ID0gYCR7c25hcC5mb3JlY2FzdGVkQ291bnR9IC8gJHtzbmFwLnRvdGFsU3RhcnN9YDtcbiAgICB0aGlzLm11dGVCdG4udGV4dENvbnRlbnQgPSBzbmFwLm11dGVkID8gJ1x1MjY2QSBPZmYnIDogJ1x1MjY2QSBPbic7XG5cbiAgICAvLyBTaG93IHVwZ3JhZGUgaW5kaWNhdG9yIGRvdCBpZiBwbGF5ZXIgY2FuIGFmZm9yZCBhbnkgdXBncmFkZVxuICAgIGNvbnN0IGNhbkJ1eVVwZ3JhZGUgPSBVUEdSQURFX0NPTkZJR1Muc29tZSgodSkgPT4ge1xuICAgICAgY29uc3QgbHZsID0gc25hcC51cGdyYWRlc1t1LmlkXTtcbiAgICAgIHJldHVybiBsdmwgPCB1Lm1heExldmVsICYmIHNuYXAucmVzZWFyY2hQb2ludHMgPj0gdS5jb3N0c1tsdmxdO1xuICAgIH0pO1xuICAgIHRoaXMudXBncmFkZXNCYWRnZUVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFjYW5CdXlVcGdyYWRlKTtcblxuICAgIC8vIFRpbWVsaW5lIGNvbnRyb2xzXG4gICAgaWYgKGRvY3VtZW50LmFjdGl2ZUVsZW1lbnQgIT09IHRoaXMudGltZWxpbmVSYW5nZSkge1xuICAgICAgdGhpcy50aW1lbGluZVJhbmdlLnZhbHVlID0gc25hcC5lcG9jaE15ci50b0ZpeGVkKDMpO1xuICAgIH1cbiAgICB0aGlzLnBsYXlCdG4udGV4dENvbnRlbnQgPSBzbmFwLmlzUGxheWluZ1RpbWUgPyAnXHUyNzVBXHUyNzVBIFBhdXNlJyA6ICdcdTI1QjYgUGxheSc7XG4gICAgdGhpcy5yZXZCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc25hcC5pc1BsYXlpbmdUaW1lICYmIHNuYXAudGltZURpcmVjdGlvbiA9PT0gLTEpO1xuICAgIHRoaXMuZndkQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHNuYXAuaXNQbGF5aW5nVGltZSAmJiBzbmFwLnRpbWVEaXJlY3Rpb24gPT09IDEpO1xuICAgIHRoaXMuc3BlZWRCdG4udGV4dENvbnRlbnQgPSBzbmFwLnRpbWVTcGVlZExhYmVsO1xuXG4gICAgLy8gVXBkYXRlIHRpbWVsaW5lIHBpbnMgc3RhdHVzXG4gICAgdGhpcy50aW1lbGluZVBpbnNFbC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignLnRpbWVsaW5lLXBpbicpLmZvckVhY2goKHBpbikgPT4ge1xuICAgICAgY29uc3QgaWQgPSBwaW4uZGF0YXNldC5zdGFySWQ7XG4gICAgICBjb25zdCBzdCA9IHRoaXMuY29udHJvbGxlci5zdGFycy5maW5kKChzKSA9PiBzLmNvbmZpZy5pZCA9PT0gaWQpO1xuICAgICAgaWYgKCFzdCkgcmV0dXJuO1xuICAgICAgcGluLmNsYXNzTGlzdC50b2dnbGUoJ3NlbGVjdGVkJywgaWQgPT09IHNuYXAuc2VsZWN0ZWRTdGFySWQpO1xuICAgICAgcGluLmNsYXNzTGlzdC50b2dnbGUoJ2RvbmUnLCBzdC5mb3JlY2FzdGVkKTtcbiAgICAgIHBpbi5jbGFzc0xpc3QudG9nZ2xlKCd0cmFjZWQnLCBzdC50cmFjZWQgJiYgIXN0LmZvcmVjYXN0ZWQpO1xuICAgIH0pO1xuXG4gICAgLy8gUmVuZGVyIFN0YXIgUmFpbFxuICAgIHRoaXMucmVuZGVyU3RhclJhaWwoc25hcCk7XG5cbiAgICAvLyBSZW5kZXIgUmlnaHQgU2VsZWN0ZWQgU3RhciBUZWxlbWV0cnkgUGFuZWxcbiAgICBjb25zdCBzZWwgPSB0aGlzLmNvbnRyb2xsZXIuZ2V0U2VsZWN0ZWRTdGFyKCk7XG4gICAgdGhpcy5zdGFyTmFtZUVsLnRleHRDb250ZW50ID0gc2VsLmNvbmZpZy5uYW1lO1xuICAgIHRoaXMuc3Rhck5hbWVFbC5zdHlsZS5jb2xvciA9IHNlbC5jb25maWcuY29sb3JIZXg7XG4gICAgdGhpcy5zdGFyVHlwZUVsLnRleHRDb250ZW50ID0gc2VsLmNvbmZpZy5zcGVjdHJhbFR5cGU7XG4gICAgdGhpcy5zdGFyVGFnbGluZUVsLnRleHRDb250ZW50ID0gc2VsLmNvbmZpZy50YWdsaW5lO1xuICAgIHRoaXMuc3RhckRpc3RFbC50ZXh0Q29udGVudCA9IGZvcm1hdEFVKHNlbC5jdXJyZW50RGlzdGFuY2VBVSk7XG4gICAgdGhpcy5zdGFyQ2xvc2VzdEVsLnRleHRDb250ZW50ID1cbiAgICAgIHNlbC50cmFjZWQgfHwgc25hcC51cGdyYWRlcy5wYXJhbGxheCA+PSAyXG4gICAgICAgID8gYCR7Zm9ybWF0QVUoc2VsLmNvbmZpZy5jbG9zZXN0RGlzdGFuY2VBVSl9ICgke3NlbC5jb25maWcuY2xvc2VzdEVwb2NoTXlyID4gMCA/ICcrJyA6ICcnfSR7c2VsLmNvbmZpZy5jbG9zZXN0RXBvY2hNeXJ9IE15cilgXG4gICAgICAgIDogJ1RyYWNlIFZlY3RvciB0byBSZXZlYWwnO1xuICAgIHRoaXMuc3RhclNwZWVkRWwudGV4dENvbnRlbnQgPSBgJHtzZWwuY29uZmlnLnNwZWVkS21TLnRvRml4ZWQoMSl9IGttL3NgO1xuXG4gICAgaWYgKHNlbC5mb3JlY2FzdGVkKSB7XG4gICAgICB0aGlzLnN0YXJTdGF0dXNFbC50ZXh0Q29udGVudCA9ICdGT1JFQ0FTVEVEJztcbiAgICAgIHRoaXMuc3RhclN0YXR1c0VsLmNsYXNzTmFtZSA9ICdzdGF0dXMtY2hpcCBkb25lJztcbiAgICB9IGVsc2UgaWYgKHNlbC50cmFjZWQpIHtcbiAgICAgIHRoaXMuc3RhclN0YXR1c0VsLnRleHRDb250ZW50ID0gJ1RSQUNFRCc7XG4gICAgICB0aGlzLnN0YXJTdGF0dXNFbC5jbGFzc05hbWUgPSAnc3RhdHVzLWNoaXAgdHJhY2VkJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGFyU3RhdHVzRWwudGV4dENvbnRlbnQgPSAnVU5UUkFDRUQnO1xuICAgICAgdGhpcy5zdGFyU3RhdHVzRWwuY2xhc3NOYW1lID0gJ3N0YXR1cy1jaGlwJztcbiAgICB9XG5cbiAgICB0aGlzLnRyYWNlQnRuLmRpc2FibGVkID0gc2VsLnRyYWNlZDtcbiAgICB0aGlzLnRyYWNlQnRuLnRleHRDb250ZW50ID0gc2VsLnRyYWNlZCA/ICdcdTI3MTMgM0QgVmVjdG9yIExvY2tlZCcgOiAnVHJhY2UgM0QgVmVjdG9yJztcbiAgICB0aGlzLmZvcmVjYXN0QnRuLmRpc2FibGVkID0gIXNlbC50cmFjZWQgfHwgc2VsLmZvcmVjYXN0ZWQ7XG4gICAgdGhpcy5mb3JlY2FzdEJ0bi50ZXh0Q29udGVudCA9IHNlbC5mb3JlY2FzdGVkID8gJ1x1MjcxMyBGb3JlY2FzdGVkJyA6ICdGb3JlY2FzdCBQYXNzJztcblxuICAgIGNvbnN0IGRhbXBDb3N0ID0gWzI4LCAyNCwgMjAsIDE2XVtzbmFwLnVwZ3JhZGVzLmRhbXBlbmVyXSA/PyAyODtcbiAgICB0aGlzLmRhbXBlbmVyQnRuLmRpc2FibGVkID0gc25hcC5lbmVyZ3kgPCBkYW1wQ29zdDtcbiAgICB0aGlzLmRhbXBlbmVyQnRuLnRleHRDb250ZW50ID0gYFBlcnR1cmJhdGlvbiBEYW1wZW5lciAoJHtkYW1wQ29zdH0gRU4pYDtcblxuICAgIC8vIFN0YXR1cyBCYW5uZXIgKGhpZGRlbiB3aGlsZSB0dXRvcmlhbCB3aXphcmQgaXMgYWN0aXZlIHRvIGF2b2lkIGNsdXR0ZXIvb3ZlcmxhcClcbiAgICBpZiAoc25hcC5zdGF0dXNCYW5uZXIgJiYgIXNuYXAudHV0b3JpYWxBY3RpdmUpIHtcbiAgICAgIHRoaXMuc3RhdHVzQmFubmVyRWwudGV4dENvbnRlbnQgPSBzbmFwLnN0YXR1c0Jhbm5lcjtcbiAgICAgIHRoaXMuc3RhdHVzQmFubmVyRWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhdHVzQmFubmVyRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgLy8gU2xvdy1NbyBWZWN0b3IgWm9vbSBIaWdobGlnaHRcbiAgICBpZiAoc25hcC5zbG93TW8pIHtcbiAgICAgIHRoaXMuc2xvd01vVGl0bGVFbC50ZXh0Q29udGVudCA9IHNuYXAuc2xvd01vLnN0YXJOYW1lO1xuICAgICAgdGhpcy5zbG93TW9TdWJFbC50ZXh0Q29udGVudCA9IGBDbG9zZXN0IFBhc3M6ICR7Zm9ybWF0QVUoc25hcC5zbG93TW8uZGlzdGFuY2VBVSl9IGF0ICR7Zm9ybWF0RXBvY2goc25hcC5zbG93TW8uZXBvY2hNeXIpfWA7XG4gICAgICB0aGlzLnNsb3dNb0NhcmRFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zbG93TW9DYXJkRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgLy8gSW50ZXJhY3RpdmUgVHV0b3JpYWwgV2l6YXJkXG4gICAgdGhpcy5odWRMYXllci5jbGFzc0xpc3QudG9nZ2xlKCd0dXRvcmlhbC1vcGVuJywgc25hcC50dXRvcmlhbEFjdGl2ZSk7XG4gICAgaWYgKHNuYXAudHV0b3JpYWxBY3RpdmUpIHtcbiAgICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1tzbmFwLnR1dG9yaWFsU3RlcEluZGV4XSB8fCBUVVRPUklBTF9TVEVQU1swXTtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwQmFkZ2VFbC50ZXh0Q29udGVudCA9IGBUVVRPUklBTCAke3NuYXAudHV0b3JpYWxTdGVwSW5kZXggKyAxfSAvICR7VFVUT1JJQUxfU1RFUFMubGVuZ3RofWA7XG4gICAgICB0aGlzLnR1dG9yaWFsVGl0bGVFbC50ZXh0Q29udGVudCA9IHN0ZXAudGl0bGU7XG4gICAgICB0aGlzLnR1dG9yaWFsQm9keUVsLnRleHRDb250ZW50ID0gc3RlcC5ib2R5O1xuICAgICAgdGhpcy50dXRvcmlhbEhpbnRFbC50ZXh0Q29udGVudCA9IHN0ZXAuaGludDtcbiAgICAgIHRoaXMudHV0b3JpYWxOZXh0QnRuLnRleHRDb250ZW50ID1cbiAgICAgICAgc25hcC50dXRvcmlhbFN0ZXBJbmRleCA9PT0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSA/ICdTdGFydCBNaXNzaW9uIScgOiAnTmV4dCBcdTIxOTInO1xuICAgICAgdGhpcy50dXRvcmlhbENhcmRFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50dXRvcmlhbENhcmRFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBDb25jZXB0IFBvcC11cCBNb2RhbFxuICAgIGlmIChzbmFwLmFjdGl2ZUNvbmNlcHRJZCAmJiBFRFVDQVRJT05BTF9DT05DRVBUU1tzbmFwLmFjdGl2ZUNvbmNlcHRJZF0pIHtcbiAgICAgIGNvbnN0IGMgPSBFRFVDQVRJT05BTF9DT05DRVBUU1tzbmFwLmFjdGl2ZUNvbmNlcHRJZF07XG4gICAgICB0aGlzLmNvbmNlcHRCYWRnZUVsLnRleHRDb250ZW50ID0gYy5iYWRnZTtcbiAgICAgIHRoaXMuY29uY2VwdFRpdGxlRWwudGV4dENvbnRlbnQgPSBjLnRpdGxlO1xuICAgICAgdGhpcy5jb25jZXB0U3VtbWFyeUVsLnRleHRDb250ZW50ID0gYy5zdW1tYXJ5O1xuICAgICAgdGhpcy5jb25jZXB0QW5hbG9neUVsLnRleHRDb250ZW50ID0gYy5hbmFsb2d5O1xuICAgICAgdGhpcy5jb25jZXB0UmVhbEVsLnRleHRDb250ZW50ID0gYy5yZWFsV29ybGRMaW5rO1xuICAgICAgdGhpcy5jb25jZXB0TW9kYWxFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jb25jZXB0TW9kYWxFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMudXBncmFkZXNNb2RhbEVsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgIHRoaXMucmVuZGVyVXBncmFkZXMoc25hcCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTdGFyUmFpbChzbmFwOiBHYW1lU25hcHNob3QpOiB2b2lkIHtcbiAgICAvLyBPbmx5IHJlYnVpbGQgaWYgc3RhciBjb3VudCBkaWZmZXJzLCBvdGhlcndpc2UgdXBkYXRlIGNsYXNzZXMgY2xlYW5seVxuICAgIGlmICh0aGlzLnN0YXJSYWlsTGlzdEVsLmNoaWxkcmVuLmxlbmd0aCAhPT0gdGhpcy5jb250cm9sbGVyLnN0YXJzLmxlbmd0aCkge1xuICAgICAgdGhpcy5zdGFyUmFpbExpc3RFbC5pbm5lckhUTUwgPSAnJztcbiAgICAgIGZvciAoY29uc3Qgc3Qgb2YgdGhpcy5jb250cm9sbGVyLnN0YXJzKSB7XG4gICAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICBidG4uY2xhc3NOYW1lID0gJ3N0YXItcmFpbC1pdGVtJztcbiAgICAgICAgYnRuLmRhdGFzZXQuc3RhcklkID0gc3QuY29uZmlnLmlkO1xuICAgICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3Rhci1kb3RcIiBzdHlsZT1cImJhY2tncm91bmQ6JHtzdC5jb25maWcuY29sb3JIZXh9OyBib3gtc2hhZG93OjAgMCA4cHggJHtzdC5jb25maWcuY29sb3JIZXh9XCI+PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3Rhci1yYWlsLW1ldGFcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3Rhci1yYWlsLW5hbWVcIj4ke3N0LmNvbmZpZy5uYW1lfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3Rhci1yYWlsLWVwb2NoXCI+JHtzdC5jb25maWcuY2xvc2VzdEVwb2NoTXlyID4gMCA/ICcrJyA6ICcnfSR7c3QuY29uZmlnLmNsb3Nlc3RFcG9jaE15cn0gTXlyPC9zcGFuPlxuICAgICAgICAgIDwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXItcmFpbC1mbGFnXCI+PC9zcGFuPlxuICAgICAgICBgO1xuICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5jb250cm9sbGVyLnNlbGVjdFN0YXIoc3QuY29uZmlnLmlkLCB0cnVlKTtcbiAgICAgICAgICB0aGlzLnN0YXJSYWlsT3BlbiA9IGZhbHNlO1xuICAgICAgICAgIHRoaXMucSgnI3N0YXItcmFpbCcpLmNsYXNzTGlzdC5yZW1vdmUoJ29wZW4nKTtcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuc3RhclJhaWxMaXN0RWwuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBBcnJheS5mcm9tKHRoaXMuc3RhclJhaWxMaXN0RWwuY2hpbGRyZW4pLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICBjb25zdCBidG4gPSBlbCBhcyBIVE1MRWxlbWVudDtcbiAgICAgIGNvbnN0IGlkID0gYnRuLmRhdGFzZXQuc3RhcklkO1xuICAgICAgY29uc3Qgc3QgPSB0aGlzLmNvbnRyb2xsZXIuc3RhcnMuZmluZCgocykgPT4gcy5jb25maWcuaWQgPT09IGlkKTtcbiAgICAgIGlmICghc3QpIHJldHVybjtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdzZWxlY3RlZCcsIGlkID09PSBzbmFwLnNlbGVjdGVkU3RhcklkKTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhbGVydCcsIHN0LnBlcnR1cmJhdGlvbkFjdGl2ZSAmJiAhc3QuZGFtcGVuZWQpO1xuICAgICAgY29uc3QgZmxhZyA9IGJ0bi5xdWVyeVNlbGVjdG9yKCcuc3Rhci1yYWlsLWZsYWcnKTtcbiAgICAgIGlmIChmbGFnKSB7XG4gICAgICAgIGZsYWcudGV4dENvbnRlbnQgPSBzdC5mb3JlY2FzdGVkID8gJ1x1MjcxMycgOiBzdC50cmFjZWQgPyAnXHUyNUNFJyA6ICcnO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJVcGdyYWRlcyhzbmFwOiBHYW1lU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLnVwZ3JhZGVzUnBFbC50ZXh0Q29udGVudCA9IGAke3NuYXAucmVzZWFyY2hQb2ludHN9IFJQYDtcbiAgICB0aGlzLnVwZ3JhZGVzTGlzdEVsLmlubmVySFRNTCA9ICcnO1xuXG4gICAgZm9yIChjb25zdCB1IG9mIFVQR1JBREVfQ09ORklHUykge1xuICAgICAgY29uc3QgbHZsID0gc25hcC51cGdyYWRlc1t1LmlkXTtcbiAgICAgIGNvbnN0IG1heGVkID0gbHZsID49IHUubWF4TGV2ZWw7XG4gICAgICBjb25zdCBjb3N0ID0gbWF4ZWQgPyAwIDogdS5jb3N0c1tsdmxdO1xuICAgICAgY29uc3QgY2FuQWZmb3JkID0gIW1heGVkICYmIHNuYXAucmVzZWFyY2hQb2ludHMgPj0gY29zdDtcblxuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAndXBncmFkZS1jYXJkJztcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwidXBnLXRvcFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwidXBnLW5hbWVcIj4ke3UubmFtZX08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJ1cGctbHZsXCI+THYgJHtsdmx9LyR7dS5tYXhMZXZlbH08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwidXBnLXRvb2xcIj5SZWFsLVdvcmxkIFRvb2w6ICR7dS5yZWFsV29ybGRUb29sfTwvZGl2PlxuICAgICAgICA8cCBjbGFzcz1cInVwZy1kZXNjXCI+JHt1LmRlc2NyaXB0aW9ufTwvcD5cbiAgICAgICAgPGRpdiBjbGFzcz1cInVwZy1uZXh0XCI+JHttYXhlZCA/ICdNQVggTEVWRUwgUkVBQ0hFRCcgOiBgTmV4dDogJHt1LmVmZmVjdFN1bW1hcnlbbHZsXX1gfTwvZGl2PlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLXByaW1hcnkgYnRuLXNtIHVwZy1idXlcIiAke2NhbkFmZm9yZCA/ICcnIDogJ2Rpc2FibGVkJ30+XG4gICAgICAgICAgJHttYXhlZCA/ICdNYXhlZCcgOiBgVXBncmFkZSAoJHtjb3N0fSBSUClgfVxuICAgICAgICA8L2J1dHRvbj5cbiAgICAgIGA7XG4gICAgICBjb25zdCBidG4gPSBjYXJkLnF1ZXJ5U2VsZWN0b3IoJy51cGctYnV5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNvbnRyb2xsZXIuYnV5VXBncmFkZSh1LmlkIGFzIFVwZ3JhZGVJZCkpO1xuICAgICAgdGhpcy51cGdyYWRlc0xpc3RFbC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckd1aWRlKHNuYXA6IEdhbWVTbmFwc2hvdCk6IHZvaWQge1xuICAgIHRoaXMuZ3VpZGVMaXN0RWwuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBlbnRyeSBvZiBPYmplY3QudmFsdWVzKEVEVUNBVElPTkFMX0NPTkNFUFRTKSkge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSBzbmFwLmRpc2NvdmVyZWRDb25jZXB0cy5pbmNsdWRlcyhlbnRyeS5pZCk7XG4gICAgICBjb25zdCBpdGVtID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBpdGVtLmNsYXNzTmFtZSA9IGBndWlkZS1pdGVtICR7dW5sb2NrZWQgPyAnJyA6ICdsb2NrZWQnfWA7XG4gICAgICBpdGVtLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLWl0ZW0taGVhZFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY29uY2VwdC1iYWRnZVwiPiR7ZW50cnkuYmFkZ2V9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZ3VpZGUtc3RhdHVzXCI+JHt1bmxvY2tlZCA/ICdEaXNjb3ZlcmVkJyA6ICdSZWZlcmVuY2UnfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxoND4ke2VudHJ5LnRpdGxlfTwvaDQ+XG4gICAgICAgIDxwPiR7ZW50cnkuc3VtbWFyeX08L3A+XG4gICAgICAgIDxwIGNsYXNzPVwiZ3VpZGUtYW5hbG9neVwiPjxzdHJvbmc+U2NhbGU6PC9zdHJvbmc+ICR7ZW50cnkuYW5hbG9neX08L3A+XG4gICAgICBgO1xuICAgICAgdGhpcy5ndWlkZUxpc3RFbC5hcHBlbmRDaGlsZChpdGVtKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckVuZFNjcmVlbihzbmFwOiBHYW1lU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBpc1dpbiA9IHNuYXAuc2NyZWVuID09PSAndmljdG9yeSc7XG4gICAgdGhpcy5lbmRUaXRsZUVsLmlubmVySFRNTCA9IGlzV2luID8gJ09PUlQgQ0xPVUQ8YnI+PHNwYW4+U1RBQklMSVpFRCE8L3NwYW4+JyA6ICdSVU5BV0FZPGJyPjxzcGFuPkNPTUVUIFNIT1dFUjwvc3Bhbj4nO1xuICAgIHRoaXMuZW5kU3ViRWwudGV4dENvbnRlbnQgPSBpc1dpblxuICAgICAgPyAnT3V0c3RhbmRpbmcgR2FpYSBhc3Ryb21ldHJ5ISBZb3UgdHJhY2VkIGFuZCBmb3JlY2FzdGVkIGV2ZXJ5IHJvZ3VlIHN0YXIgZmx5YnkgYWNyb3NzIDEwIG1pbGxpb24geWVhcnNcdTIwMTRmcm9tIFNjaG9selx1MjAxOXMgU3RhciB0byBHbGllc2UgNzEwXHUyMDE0YW5kIHByb3RlY3RlZCB0aGUgU29sYXIgU3lzdGVtLidcbiAgICAgIDogJ1VubWl0aWdhdGVkIGdyYXZpdGF0aW9uYWwgcmlwcGxlcyBzdGlycmVkIHRvbyBtYW55IGljeSBjb21ldHMgb3V0IG9mIHRoZSBPb3J0IENsb3VkLiBVc2UgRm9yZWNhc3QgUGFzcyBhbmQgUGVydHVyYmF0aW9uIERhbXBlbmVyIGVhcmx5IGR1cmluZyBjbG9zZSBmbHlieXMhJztcblxuICAgIHRoaXMuZW5kU3RhdHNFbC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwiZW5kLXN0YXRcIj48c3Bhbj5GaW5hbCBTY29yZTwvc3Bhbj48c3Ryb25nPiR7c25hcC5zY29yZS50b0xvY2FsZVN0cmluZygpfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImVuZC1zdGF0XCI+PHNwYW4+U3RhcnMgVHJhY2VkPC9zcGFuPjxzdHJvbmc+JHtzbmFwLnRyYWNlZENvdW50fSAvICR7c25hcC50b3RhbFN0YXJzfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImVuZC1zdGF0XCI+PHNwYW4+Rm9yZWNhc3RzPC9zcGFuPjxzdHJvbmc+JHtzbmFwLmZvcmVjYXN0ZWRDb3VudH0gLyAke3NuYXAudG90YWxTdGFyc308L3N0cm9uZz48L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJlbmQtc3RhdFwiPjxzcGFuPk9vcnQgU3RhYmlsaXR5PC9zcGFuPjxzdHJvbmc+JHtzbmFwLnN0YWJpbGl0eX0lPC9zdHJvbmc+PC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLmVuZFNhbmRib3hCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzV2luKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEdhbWVDb250cm9sbGVyIH0gZnJvbSAnLi9nYW1lL0dhbWVDb250cm9sbGVyJztcbmltcG9ydCB7IEh1ZE1hbmFnZXIgfSBmcm9tICcuL3VpL0h1ZE1hbmFnZXInO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzcGFjZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudCB8IG51bGw7XG4gIGNvbnN0IHVpUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1yb290Jyk7XG4gIGlmICghY2FudmFzIHx8ICF1aVJvb3QpIHtcbiAgICB0aHJvdyBuZXcgRXJyb3IoJ01pc3NpbmcgI3NwYWNlLWNhbnZhcyBvciAjdWktcm9vdCcpO1xuICB9XG5cbiAgLy8gV2FpdCBicmllZmx5IGZvciBvZmZsaW5lIEBmb250LWZhY2UgZm9udHMgdG8gc2V0dGxlIChub24tYmxvY2tpbmcgZmFsbGJhY2spXG4gIHRyeSB7XG4gICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgIGRvY3VtZW50LmZvbnRzPy5yZWFkeSA/PyBQcm9taXNlLnJlc29sdmUoKSxcbiAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuICAgIF0pO1xuICB9IGNhdGNoIHtcbiAgICAvLyBpZ25vcmVcbiAgfVxuXG4gIGNvbnN0IGNvbnRyb2xsZXIgPSBuZXcgR2FtZUNvbnRyb2xsZXIoY2FudmFzKTtcbiAgY29uc3QgaHVkID0gbmV3IEh1ZE1hbmFnZXIoY29udHJvbGxlciwgdWlSb290KTtcblxuICAvLyBSZWdpc3RlciBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgJiBkZWJ1Z2dpbmdcbiAgY29uc3QgaGFuZGxlID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBjb250cm9sbGVyLmdldFNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb250cm9sbGVyLnNpbShzZWNvbmRzKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgY29udHJvbGxlci5wYXVzZSgpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgY29udHJvbGxlci5yZXN1bWUoKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZShza2lwVHV0b3JpYWwgPSBmYWxzZSkge1xuICAgICAgY29udHJvbGxlci5zdGFydEdhbWUoc2tpcFR1dG9yaWFsKTtcbiAgICB9LFxuICAgIHNlbGVjdFN0YXIoc3RhcklkOiBzdHJpbmcpIHtcbiAgICAgIGNvbnRyb2xsZXIuc2VsZWN0U3RhcihzdGFySWQsIHRydWUpO1xuICAgIH0sXG4gICAganVtcFRvU3RhcihzdGFySWQ6IHN0cmluZykge1xuICAgICAgY29udHJvbGxlci5qdW1wVG9TdGFyKHN0YXJJZCk7XG4gICAgfSxcbiAgICB0cmFjZVNlbGVjdGVkU3RhcigpIHtcbiAgICAgIHJldHVybiBjb250cm9sbGVyLnRyYWNlU2VsZWN0ZWRTdGFyKCk7XG4gICAgfSxcbiAgICBmb3JlY2FzdFNlbGVjdGVkU3RhcigpIHtcbiAgICAgIHJldHVybiBjb250cm9sbGVyLmZvcmVjYXN0U2VsZWN0ZWRTdGFyKCk7XG4gICAgfSxcbiAgICBmaXJlRGFtcGVuZXIoKSB7XG4gICAgICByZXR1cm4gY29udHJvbGxlci5maXJlRGFtcGVuZXIoKTtcbiAgICB9LFxuICAgIHNldEVwb2NoKGVwb2NoTXlyOiBudW1iZXIpIHtcbiAgICAgIGNvbnRyb2xsZXIuc2V0RXBvY2goZXBvY2hNeXIpO1xuICAgIH0sXG4gIH07XG4gIHdpbmRvdy5nYW1lID0gaGFuZGxlO1xuXG4gIC8vIFJlc3BvbnNpdmUgdmlld3BvcnQgcmVzaXplXG4gIGNvbnN0IG9uUmVzaXplID0gKCkgPT4ge1xuICAgIGNvbnRyb2xsZXIuc3BhY2VTY2VuZS5yZXNpemUod2luZG93LmlubmVyV2lkdGgsIHdpbmRvdy5pbm5lckhlaWdodCk7XG4gIH07XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCBvblJlc2l6ZSk7XG5cbiAgLy8gSW5pdGlhbCBIVUQgcmVuZGVyIGJlZm9yZSB3YXJtdXAgcmVzb2x2ZXNcbiAgaHVkLnJlbmRlcihjb250cm9sbGVyLmdldFNuYXBzaG90KCkpO1xuXG4gIC8vIFdhcm0gdXAgV2ViR0wyIHNoYWRlcnMgYmVoaW5kIGRhdGEtZ2F0ZT1cImxvYWRpbmdcIiAtPiBcInJlYWR5XCJcbiAgYXdhaXQgY29udHJvbGxlci5ib290KCk7XG59XG5cbmJvb3RzdHJhcCgpLmNhdGNoKChlcnIpID0+IHtcbiAgY29uc29sZS5lcnJvcignUm9ndWUgU3RhciBOYXZpZ2F0b3IgYm9vdCBlcnJvcjonLCBlcnIpO1xufSk7XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBO0FBRUEsUUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixRQUNJLFNBQVM7QUFTYixhQUFTLFNBQVM7QUFBQSxJQUFDO0FBU25CLFFBQUksT0FBTyxRQUFRO0FBQ2pCLGFBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsVUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLElBQ3hDO0FBV0EsYUFBUyxHQUFHLElBQUksU0FBUyxNQUFNO0FBQzdCLFdBQUssS0FBSztBQUNWLFdBQUssVUFBVTtBQUNmLFdBQUssT0FBTyxRQUFRO0FBQUEsSUFDdEI7QUFhQSxhQUFTLFlBQVksU0FBUyxPQUFPLElBQUksU0FBUyxNQUFNO0FBQ3RELFVBQUksT0FBTyxPQUFPLFlBQVk7QUFDNUIsY0FBTSxJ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QUFBLElBQ04sV0FBVztBQUFBLElBQ1gsY0FBYztBQUFBLElBQ2QsVUFBVTtBQUFBLElBQ1YsaUJBQWlCO0FBQUEsSUFDakIsbUJBQW1CO0FBQUEsSUFDbkIsVUFBVTtBQUFBLElBQ1YsV0FBVztBQUFBLElBQ1gsTUFBTSxDQUFDLE1BQU0sTUFBTSxLQUFLO0FBQUEsSUFDeEIsTUFBTSxDQUFDLE9BQU8sTUFBTSxJQUFJO0FBQUEsSUFDeEIsY0FBYztBQUFBLElBQ2Qsc0JBQXNCO0FBQUEsSUFDdEIsU0FBUztBQUFBLElBQ1QsYUFDRTtBQUFBLElBQ0YsV0FBVztBQUFBLEVBQ2IsQ0FBQztBQUFBLEVBQ0QsVUFBVTtBQUFBLElBQ1IsSUFBSTtBQUFBLElBQ0osTUFBTTtBQUFBLElBQ04sV0FBVztBQUFBLElBQ1gsY0FBYztBQUFBLElBQ2QsVUFBVTtBQUFBLElBQ1YsaUJBQWlCO0FBQUEsSUFDakIsbUJBQW1CO0FBQUEsSUFDbkIsVUFBVTtBQUFBLElBQ1YsV0FBVztBQUFBLElBQ1gsTUFBTSxDQUFDLE1BQU0sT0FBTyxJQUFJO0FBQUEsSUFDeEIsTUFBTSxDQUFDLE9BQU8sTUFBTSxJQUFJO0FBQUEsSUFDeEIsY0FBYztBQUFBLElBQ2Qsc0JBQXNCO0FBQUEsSUFDdEIsU0FBUztBQUFBLElBQ1QsYUFDRTtBQUFBLEVBQ0osQ0FBQztBQUFBLEVBQ0QsVUFBVTtBQUFBLElBQ1IsSUFBSTtBQUFBLElBQ0osTUFBTTtBQUFBLElBQ04sV0FBVztBQUFBLElBQ1gsY0FBYztBQUFBLElBQ2QsVUFBVTtBQUFBLElBQ1YsaUJBQWlCO0FBQUEsSUFDakIsbUJBQW1CO0FBQUEsSUFDbkIsVUFBVTtBQUFBLElBQ1YsV0FBVztBQUFBLElBQ1gsTUFBTSxDQUFDLE9BQU8sTUFBTSxJQUFJO0FBQUEsSUFDeEIsTUFBTSxDQUFDLE1BQU0sTUFBTSxLQUFLO0FBQUEsSUFDeEIsY0FBYztBQUFBLElBQ2Qsc0JBQXNCO0FBQUEsSUFDdEIsU0FBUztBQUFBLElBQ1QsYUFDRTtBQUFBLEVBQ0osQ0FBQztBQUNIO0FBT08sU0FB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O0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLGtDQW1HWCxLQUFLLGtCQUFrQixLQUFLLGtCQUFrQjtBQUFBO0FBQUE7QUFBQTtBQUFBLGtDQUk5QyxLQUFLLGtCQUFrQixLQUFLLGNBQWM7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSw2Q0FPL0IsS0FBSyxrQkFBa0IsS0FBSyxjQUFjO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsdUJBd0NoRSxhQUFhO0FBQUEsdUJBQ2IsYUFBYTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtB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UyxTQUFTLGVBQWUsY0FBYztBQUNyRCxRQUFNLFNBQVMsU0FBUyxlQUFlLFNBQVM7QUFDaEQsTUFBSSxDQUFDLFVBQVUsQ0FBQyxRQUFRO0FBQ3RCLFVBQU0sSUFBSSxNQUFNLG1DQUFtQztBQUFBLEVBQ3JEO0FBR0EsTUFBSTtBQUNGLFVBQU0sUUFBUSxLQUFLO0FBQUEsTUFDakIsU0FBUyxPQUFPLFNBQVMsUUFBUSxRQUFRO0FBQUEsTUFDekMsSUFBSSxRQUFRLENBQUMsWUFBWSxXQUFXLFNBQVMsR0FBRyxDQUFDO0FBQUEsSUFDbkQsQ0FBQztBQUFBLEVBQ0gsUUFBUTtBQUFBLEVBRVI7QUFFQSxRQUFNLGFBQWEsSUFBSSxlQUFlLE1BQU07QUFDNUMsUUFBTSxNQUFNLElBQUksV0FBVyxZQUFZLE1BQU07QUFHN0MsUUFBTSxTQUFTO0FBQUEsSUFDYixJQUFJLFFBQVE7QUFDVixhQUFPLFdBQVcsWUFBWTtBQUFBLElBQ2hDO0FBQUEsSUFDQSxJQUFJLFNBQWlCO0FBQ25CLGlCQUFXLElBQUksT0FBTztBQUFBLElBQ3hCO0FBQUEsSUFDQSxRQUFRO0FBQ04saUJBQVcsTUFBTTtBQUFBLElBQ25CO0FBQUEsSUFDQSxTQUFTO0FBQ1AsaUJBQVcsT0FBTztBQUFBLElBQ3BCO0FBQUEsSUFDQSxVQUFVLGVBQWUsT0FBTztBQUM5QixpQkFBVyxVQUFVLFlBQVk7QUFBQSxJQUNuQztBQUFBLElBQ0EsV0FBVyxRQUFnQjtBQUN6QixpQkFBVyxXQUFXLFFBQVEsSUFBSTtBQUFBLElBQ3BDO0FBQUEsSUFDQSxXQUFXLFFBQWdCO0FBQ3pCLGlCQUFXLFdBQVcsTUFBTTtBQUFBLElBQzlCO0FBQUEsSUFDQSxvQkFBb0I7QUFDbEIsYUFBTyxXQUFXLGtCQUFrQjtBQUFBLElBQ3RDO0FBQUEsSUFDQSx1QkFBdUI7QUFDckIsYUFBTyxXQUFXLHFCQUFxQjtBQUFBLElBQ3pDO0FBQUEsSUFDQSxlQUFlO0FBQ2IsYUFBTyxXQUFXLGFBQWE7QUFBQSxJQUNqQztBQUFBLElBQ0EsU0FBUyxVQUFrQjtBQUN6QixpQkFBVyxTQUFTLFFBQVE7QUFBQSxJQUM5QjtBQUFBLEVBQ0Y7QUFDQSxTQUFPLE9BQU87QUFHZCxRQUFNLFdBQVcsTUFBTTtBQUNyQixlQUFXLFdBQVcsT0FBTyxPQUFPLFlBQVksT0FBTyxXQUFXO0FBQUEsRUFDcEU7QUFDQSxTQUFPLGlCQUFpQixVQUFVLFFBQVE7QUFHMUMsTUFBSSxPQUFPLFdBQVcsWUFBWSxDQUFDO0FBR25DLFFBQU0sV0FBVyxLQUFLO0FBQ3hCO0FBRUEsVUFBVSxFQUFFLE1BQU0sQ0FBQyxRQUFRO0FBQ3pCLFVBQVEsTUFBTSxvQ0FBb0MsR0FBRztBQUN2RCxDQUFDOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiVEhSRUUiLCAiRXZlbnRFbWl0dGVyIiwgIlRIUkVFIl0KfQo=
