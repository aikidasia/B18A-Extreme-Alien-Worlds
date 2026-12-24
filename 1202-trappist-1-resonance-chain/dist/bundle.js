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

  // ../tmp/pf-build-phaser-shim-z8kaFQ/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-z8kaFQ/phaser-global-shim.cjs"(exports, module) {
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

  // src/data/trappistData.ts
  var PLANETS = [
    {
      id: "b",
      name: "TRAPPIST-1b",
      slotIndex: 0,
      spriteKey: "planet_b",
      periodDays: 1.51,
      resonanceNumber: 24,
      adjacentRatio: "8:5 with c",
      semiMajorAxisAU: 0.0115,
      radiusEarth: 1.12,
      targetRadiusNorm: 0.22,
      initialRadiusNorm: 0.3,
      displayScale: 1.08,
      daysideTempK: 503,
      nightsideTempK: 110,
      terminatorTempK: 395,
      habClass: "too_hot",
      atmosphereHint: "Bare dark basalt rock \u2014 no thick atmosphere detected",
      jwstFinding: "JWST MIRI measured ~503 K (230\xB0C) on the dayside, matching bare sun-baked volcanic rock with almost no heat redistribution.",
      surfaceSummary: "Orbits 33 times closer than Mercury! Intense crimson starlight bakes its dark crust.",
      hintIfWrong: "Check the JWST infrared reading: at 503 K (230\xB0C) with bare rock, liquid water would boil away immediately.",
      spectralCurve: [
        { wavelengthUm: 1.5, flux: 0.22 },
        { wavelengthUm: 3, flux: 0.48 },
        { wavelengthUm: 5, flux: 0.78 },
        { wavelengthUm: 7.5, flux: 0.94 },
        { wavelengthUm: 10, flux: 0.89 },
        { wavelengthUm: 12.5, flux: 0.77 },
        { wavelengthUm: 15, flux: 0.68 }
      ],
      spectralFeatures: [
        { wavelengthUm: 15, label: "Flat Rock Emission (15 \u03BCm)", color: "#ff7b54" }
      ],
      skyAngularScaleVsMoon: 0.65,
      colorHex: "#ff5d38"
    },
    {
      id: "c",
      name: "TRAPPIST-1c",
      slotIndex: 1,
      spriteKey: "planet_c",
      periodDays: 2.42,
      resonanceNumber: 15,
      adjacentRatio: "5:3 with d",
      semiMajorAxisAU: 0.0158,
      radiusEarth: 1.1,
      targetRadiusNorm: 0.33,
      initialRadiusNorm: 0.43,
      displayScale: 1.06,
      daysideTempK: 380,
      nightsideTempK: 105,
      terminatorTempK: 335,
      habClass: "too_hot",
      atmosphereHint: "Very thin O\u2082/CO\u2082 or bare rocky crust",
      jwstFinding: "JWST MIRI 15 \u03BCm data ruled out a thick Venus-like CO\u2082 blanket; dayside sits near 380 K (107\xB0C), above water\u2019s boiling point.",
      surfaceSummary: "A dense, dry bronze-ochre world scorched by crimson radiation and tidal heating.",
      hintIfWrong: "Look at the temperature: 380 K (107\xB0C) on the dayside and 335 K in the twilight belt is still too hot for stable surface seas.",
      spectralCurve: [
        { wavelengthUm: 1.5, flux: 0.16 },
        { wavelengthUm: 3, flux: 0.34 },
        { wavelengthUm: 5, flux: 0.6 },
        { wavelengthUm: 7.5, flux: 0.81 },
        { wavelengthUm: 10, flux: 0.84 },
        { wavelengthUm: 12.5, flux: 0.72 },
        { wavelengthUm: 15, flux: 0.6 }
      ],
      spectralFeatures: [
        { wavelengthUm: 15, label: "No Thick CO\u2082 Dip", color: "#f5a65b" }
      ],
      skyAngularScaleVsMoon: 0.95,
      colorHex: "#e68c4c"
    },
    {
      id: "d",
      name: "TRAPPIST-1d",
      slotIndex: 2,
      spriteKey: "planet_d",
      periodDays: 4.05,
      resonanceNumber: 9,
      adjacentRatio: "3:2 with e",
      semiMajorAxisAU: 0.0223,
      radiusEarth: 0.79,
      targetRadiusNorm: 0.45,
      initialRadiusNorm: 0.36,
      displayScale: 0.88,
      daysideTempK: 318,
      nightsideTempK: 135,
      terminatorTempK: 282,
      habClass: "temperate_terminator",
      atmosphereHint: "Possible thin H\u2082O / CO\u2082 vapor band on inner habitable edge",
      jwstFinding: "Sitting right on the inner edge of the habitable zone, a narrow twilight terminator ring hovers near 282 K (9\xB0C).",
      surfaceSummary: "A compact iron-rust world whose permanent twilight belt could shelter shallow liquid oases.",
      hintIfWrong: "Look closely at the Terminator Zone temperature: 282 K (9\xB0C) sits right between freezing (273 K) and boiling (373 K)!",
      spectralCurve: [
        { wavelengthUm: 1.5, flux: 0.12 },
        { wavelengthUm: 3, flux: 0.28 },
        { wavelengthUm: 4.3, flux: 0.34 },
        { wavelengthUm: 6.2, flux: 0.48 },
        { wavelengthUm: 9, flux: 0.72 },
        { wavelengthUm: 12, flux: 0.68 },
        { wavelengthUm: 15, flux: 0.46 }
      ],
      spectralFeatures: [
        { wavelengthUm: 6.2, label: "H\u2082O Trace", color: "#5bd6ff" },
        { wavelengthUm: 15, label: "CO\u2082 Hint", color: "#ffd166" }
      ],
      skyAngularScaleVsMoon: 1.45,
      colorHex: "#d96b43"
    },
    {
      id: "e",
      name: "TRAPPIST-1e",
      slotIndex: 3,
      spriteKey: "planet_e",
      periodDays: 6.1,
      resonanceNumber: 6,
      adjacentRatio: "3:2 with f",
      semiMajorAxisAU: 0.0293,
      radiusEarth: 0.92,
      targetRadiusNorm: 0.57,
      initialRadiusNorm: 0.66,
      displayScale: 0.98,
      daysideTempK: 294,
      nightsideTempK: 155,
      terminatorTempK: 278,
      habClass: "temperate_terminator",
      atmosphereHint: "Prime candidate for N\u2082/CO\u2082/H\u2082O temperate atmosphere",
      jwstFinding: "Prime habitable-zone target for JWST! Earth-like iron core density and mild ~278 K (5\xB0C) terminator belt.",
      surfaceSummary: "The crown jewel of TRAPPIST-1: an Earth-sized rocky world where neighboring planets loom larger than our full Moon!",
      hintIfWrong: "TRAPPIST-1e is right in the heart of the habitable zone with ~278 K (5\xB0C) terminator temperatures\u2014ideal for liquid water!",
      spectralCurve: [
        { wavelengthUm: 1.5, flux: 0.1 },
        { wavelengthUm: 2.7, flux: 0.18 },
        { wavelengthUm: 4.3, flux: 0.25 },
        { wavelengthUm: 6.3, flux: 0.36 },
        { wavelengthUm: 9.5, flux: 0.66 },
        { wavelengthUm: 12, flux: 0.64 },
        { wavelengthUm: 15, flux: 0.38 }
      ],
      spectralFeatures: [
        { wavelengthUm: 4.3, label: "CO\u2082", color: "#ffd166" },
        { wavelengthUm: 6.3, label: "H\u2082O", color: "#4ee6c8" }
      ],
      skyAngularScaleVsMoon: 1,
      colorHex: "#4ecdc4"
    },
    {
      id: "f",
      name: "TRAPPIST-1f",
      slotIndex: 4,
      spriteKey: "planet_f",
      periodDays: 9.21,
      resonanceNumber: 4,
      adjacentRatio: "4:3 with g",
      semiMajorAxisAU: 0.0385,
      radiusEarth: 1.05,
      targetRadiusNorm: 0.69,
      initialRadiusNorm: 0.6,
      displayScale: 1.04,
      daysideTempK: 276,
      nightsideTempK: 132,
      terminatorTempK: 266,
      habClass: "temperate_terminator",
      atmosphereHint: "Water-rich ice crust + CO\u2082 greenhouse potential",
      jwstFinding: "Cooler infrared signature (~266 K twilight), but a modest CO\u2082 greenhouse warms its dayside & terminator seas above freezing.",
      surfaceSummary: "A crisp glacial-ocean sibling lit by soft crimson twilight, appearing nearly 2\xD7 wider than our Moon from planet e.",
      hintIfWrong: "With a dayside at 276 K (3\xB0C) and CO\u2082 greenhouse warming in the habitable zone, planet f supports a temperate terminator belt!",
      spectralCurve: [
        { wavelengthUm: 1.5, flux: 0.08 },
        { wavelengthUm: 3, flux: 0.16 },
        { wavelengthUm: 4.3, flux: 0.22 },
        { wavelengthUm: 6.3, flux: 0.34 },
        { wavelengthUm: 10, flux: 0.58 },
        { wavelengthUm: 12.5, flux: 0.57 },
        { wavelengthUm: 15, flux: 0.3 }
      ],
      spectralFeatures: [
        { wavelengthUm: 4.3, label: "CO\u2082 Greenhouse", color: "#ffd166" },
        { wavelengthUm: 15, label: "H\u2082O Ice/Vapor", color: "#70c1ff" }
      ],
      skyAngularScaleVsMoon: 1.95,
      colorHex: "#70b7ff"
    },
    {
      id: "g",
      name: "TRAPPIST-1g",
      slotIndex: 5,
      spriteKey: "planet_g",
      periodDays: 12.35,
      resonanceNumber: 3,
      adjacentRatio: "3:2 with h",
      semiMajorAxisAU: 0.0468,
      radiusEarth: 1.13,
      targetRadiusNorm: 0.81,
      initialRadiusNorm: 0.9,
      displayScale: 1.12,
      daysideTempK: 258,
      nightsideTempK: 118,
      terminatorTempK: 242,
      habClass: "temperate_terminator",
      atmosphereHint: "Thick misty CO\u2082/N\u2082 envelope on outer habitable edge",
      jwstFinding: "Largest world in the system (1.13 R\u2295). Strong gravity holds a hazy warming blanket that can keep a narrow terminator band thawed.",
      surfaceSummary: "A misty slate-teal super-Earth guarding the cool outer boundary of the habitable zone.",
      hintIfWrong: "Planet g is the largest rocky sibling and sits on the outer edge of the habitable zone\u2014its thick CO\u2082 haze enables a temperate terminator zone!",
      spectralCurve: [
        { wavelengthUm: 1.5, flux: 0.07 },
        { wavelengthUm: 3, flux: 0.14 },
        { wavelengthUm: 4.3, flux: 0.19 },
        { wavelengthUm: 6.5, flux: 0.32 },
        { wavelengthUm: 10.5, flux: 0.52 },
        { wavelengthUm: 13, flux: 0.5 },
        { wavelengthUm: 15, flux: 0.25 }
      ],
      spectralFeatures: [
        { wavelengthUm: 4.3, label: "Thick CO\u2082 Haze", color: "#ffd166" },
        { wavelengthUm: 15, label: "Outer HZ Edge", color: "#64dfdf" }
      ],
      skyAngularScaleVsMoon: 1.35,
      colorHex: "#56cfe1"
    },
    {
      id: "h",
      name: "TRAPPIST-1h",
      slotIndex: 6,
      spriteKey: "planet_h",
      periodDays: 18.77,
      resonanceNumber: 2,
      adjacentRatio: "Outer anchor (2)",
      semiMajorAxisAU: 0.0619,
      radiusEarth: 0.76,
      targetRadiusNorm: 0.93,
      initialRadiusNorm: 0.85,
      displayScale: 0.84,
      daysideTempK: 195,
      nightsideTempK: 88,
      terminatorTempK: 168,
      habClass: "too_cold",
      atmosphereHint: "Frozen surface ice crust (~168 K / -105\xB0C)",
      jwstFinding: "Faint, cold infrared glow peaking past 15 \u03BCm confirms a deep-freeze ice world well beyond the habitable zone.",
      surfaceSummary: "A tiny frozen snowball world completing the 24:15:9:6:4:3:2 Laplace chain\u2014yet still 6\xD7 closer to its star than Mercury is to our Sun!",
      hintIfWrong: "Check the temperature: even the warmest part of TRAPPIST-1h is 195 K (-78\xB0C)\u2014far below freezing!",
      spectralCurve: [
        { wavelengthUm: 1.5, flux: 0.03 },
        { wavelengthUm: 3, flux: 0.06 },
        { wavelengthUm: 5, flux: 0.11 },
        { wavelengthUm: 8, flux: 0.22 },
        { wavelengthUm: 11, flux: 0.34 },
        { wavelengthUm: 13.5, flux: 0.42 },
        { wavelengthUm: 15, flux: 0.45 }
      ],
      spectralFeatures: [
        { wavelengthUm: 15, label: "Cold Ice Emission", color: "#a8dadc" }
      ],
      skyAngularScaleVsMoon: 0.48,
      colorHex: "#a8dadc"
    }
  ];
  var CONCEPTS = {
    red_dwarf: {
      id: "red_dwarf",
      title: "Ultra-Cool Red Dwarf Star",
      subtitle: "Jupiter-Sized Star, Trillion-Year Lifespan",
      plainExplanation: "TRAPPIST-1 is an ultra-cool Red Dwarf star barely larger than Jupiter and much dimmer than our Sun. Because it is so cool, its planets huddle super close\u2014all 7 worlds fit comfortably inside Mercury\u2019s orbit!",
      realWorldLink: "Red dwarfs make up ~75% of all stars in the Milky Way and burn fuel so slowly they can shine for trillions of years.",
      icon: "\u2600"
    },
    laplace_resonance: {
      id: "laplace_resonance",
      title: "Laplace Orbital Resonance",
      subtitle: "A Cosmic Clockwork Rhythm (24:15:9:6:4:3:2)",
      plainExplanation: "When planets orbit in simple whole-number ratios (like 3:2 or 4:3), their gentle gravitational tugs repeat like beats in a song. That rhythm keeps all 7 tightly packed worlds from crashing into or flinging each other out of the system!",
      realWorldLink: "Astronomers actually predicted planet h\u2019s 18.77-day orbit before spotting it\u2014just by following the mathematical rhythm of the Laplace chain!",
      icon: "\u25CE"
    },
    tidal_locking: {
      id: "tidal_locking",
      title: "Tidal Locking",
      subtitle: "Eternal Day on One Side, Endless Night on the Other",
      plainExplanation: "Because TRAPPIST-1\u2019s planets orbit so close to their star, gravity locks their spin so one side always faces the crimson star (permanent day) and the other faces deep space (permanent night)\u2014just like how our Moon always shows one face to Earth.",
      realWorldLink: "Standing on TRAPPIST-1e, the red sun would never rise or set\u2014it would hang fixed in the sky while neighboring planets glide past!",
      icon: "\u25D0"
    },
    terminator_zone: {
      id: "terminator_zone",
      title: "The Terminator Zone",
      subtitle: "A Ring of Eternal Sunset & Mild Temperatures",
      plainExplanation: "Between a tidally locked planet\u2019s scorching dayside and freezing nightside lies a twilight ring called the Terminator Zone. Even if the front is too hot and the back is frozen solid, this golden-red sunset belt can stay just right for liquid water!",
      realWorldLink: "Astrobiologists study terminator zones to find where life could thrive on rocky exoplanets orbiting red dwarf stars.",
      icon: "\u25D1"
    },
    infrared_spectroscopy: {
      id: "infrared_spectroscopy",
      title: "JWST Infrared Spectroscopy",
      subtitle: "Reading Heat & Air From 40 Light-Years Away",
      plainExplanation: "The James Webb Space Telescope (JWST) measures invisible infrared heat light from TRAPPIST-1\u2019s planets. Different gases like CO\u2082 and water vapor absorb specific infrared wavelengths, leaving dips in the graph like a chemical barcode!",
      realWorldLink: "Real JWST MIRI observations in 2023\u20132024 measured TRAPPIST-1b\u2019s 503 K bare rock glow and are now searching TRAPPIST-1e for an atmosphere.",
      icon: "\u223F"
    },
    habitable_zone: {
      id: "habitable_zone",
      title: "The Habitable Zone",
      subtitle: "Not Too Hot, Not Too Cold \u2014 Just Right for Liquid Water",
      plainExplanation: "The Habitable Zone (shown as the subtle teal-green band around orbits d, e, f, and g) is the distance from a star where temperatures allow liquid water on a rocky planet\u2019s surface\u2014especially along a tidally locked terminator ring.",
      realWorldLink: "TRAPPIST-1 holds the record for the most Earth-sized worlds found inside a single star\u2019s habitable zone!",
      icon: "\u25C9"
    },
    system_mastery: {
      id: "system_mastery",
      title: "System Mastery Unlocked!",
      subtitle: "Planetarium & Surface Sky Mode Ready",
      plainExplanation: "Incredible cartography! You locked all 7 worlds into their real Laplace resonance chain and logged every JWST infrared signature. You can now open Planetarium Mode to stand on TRAPPIST-1e and watch neighboring planets glide across the crimson sky!",
      realWorldLink: "From TRAPPIST-1e\u2019s twilight horizon, sister worlds like TRAPPIST-1f and 1d appear up to twice as wide as Earth\u2019s full Moon.",
      icon: "\u2605"
    }
  };
  var BADGES = [
    {
      id: "first_lock",
      title: "First Harmonic Lock",
      description: "Snap your first world into its true Laplace resonance ring.",
      pointsBonus: 100,
      icon: "\u25CE"
    },
    {
      id: "resonance_architect",
      title: "Resonance Architect",
      description: "Lock all 7 TRAPPIST-1 worlds (b\u2013h) into the 24:15:9:6:4:3:2 chain.",
      pointsBonus: 350,
      icon: "\u27D0"
    },
    {
      id: "jwst_analyst",
      title: "JWST Analyst",
      description: "Scan and classify 3 worlds using the JWST Infrared Scope.",
      pointsBonus: 200,
      icon: "\u223F"
    },
    {
      id: "terminator_cartographer",
      title: "Terminator Cartographer",
      description: "Correctly log all 4 temperate terminator worlds (d, e, f, g).",
      pointsBonus: 300,
      icon: "\u25D1"
    },
    {
      id: "system_master",
      title: "TRAPPIST-1 System Master",
      description: "Lock all 7 orbits and evaluate all 7 worlds to unlock Planetarium Mode.",
      pointsBonus: 500,
      icon: "\u2605"
    }
  ];
  var TUTORIAL_STEPS = [
    {
      id: 0,
      title: "Welcome, Exoplanet Cartographer!",
      body: "40 light-years away, 7 Earth-sized worlds huddle around the ultra-cool Red Dwarf TRAPPIST-1\u2014all packed inside Mercury\u2019s orbit! Your mission: restore their orbital resonance chain and scan each world with JWST.",
      actionHint: "Click Next to learn how to lock orbits.",
      targetHighlight: "hud"
    },
    {
      id: 1,
      title: "Step 1: Drag Worlds Into Resonance",
      body: "Grab any drifting planet and drag it radially onto its matching dashed resonance ring. If it is out of place, gravity tension will gently nudge you. When aligned, it locks in with a harmonic chime!",
      actionHint: "Try dragging a planet onto its glowing dashed ring, or click Next.",
      targetHighlight: "orbit"
    },
    {
      id: 2,
      title: "Step 2: Scan With JWST Infrared Scope",
      body: "Click or tap any planet (or toggle JWST Scope in the top bar) to inspect its infrared heat curve and tidal-locked Terminator Zone\u2014the twilight belt between permanent day and night.",
      actionHint: "Select any planet to open its JWST telemetry panel.",
      targetHighlight: "jwst"
    },
    {
      id: 3,
      title: "Step 3: Classify Habitability & Unlock Planetarium",
      body: "Use each world\u2019s JWST temperature and spectrum to classify it as Too Hot, Temperate Terminator, or Too Cold. Lock and log all 7 worlds to unlock Planetarium Mode and stand on TRAPPIST-1e!",
      actionHint: "Click Start Mapping to begin!",
      targetHighlight: "evaluate"
    }
  ];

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
  var PLANET_FREQS = [587.33, 523.25, 440, 392, 329.63, 293.66, 220];
  var SoundEngine = class {
    audio;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.38,
        sfxVolume: 0.65,
        muteStorageKey: "trappist1_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async init() {
      try {
        const res = await this.audio.load({
          bgm: "assets/audio/trappist_ambient.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 1200 });
      }
    }
    toggleMute() {
      this.audio.unlock();
      const next = this.audio.toggleMute();
      if (!next && this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 800 });
      }
      return next;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    getCtxAndOut() {
      if (this.audio.isMuted()) return null;
      this.audio.unlock();
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out || ctx.state === "suspended") return null;
      return { ctx, out };
    }
    playOrbitLock(slotIndex) {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const base = PLANET_FREQS[Math.max(0, Math.min(PLANET_FREQS.length - 1, slotIndex))];
      [base, base * 1.5].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(freq, now + idx * 0.055);
        gain.gain.setValueAtTime(1e-4, now + idx * 0.055);
        gain.gain.exponentialRampToValueAtTime(idx === 0 ? 0.24 : 0.14, now + idx * 0.055 + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-4, now + idx * 0.055 + 0.85);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now + idx * 0.055);
        osc.stop(now + idx * 0.055 + 0.9);
      });
    }
    playGravityNudge() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.exponentialRampToValueAtTime(112, now + 0.18);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.34);
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.exponentialRampToValueAtTime(0.22, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.36);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.38);
    }
    playResonancePulse() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(293.66, now);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.45);
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.12);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.55);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.6);
    }
    playJwstScan() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      [660, 880, 1174.66].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const t = now + i * 0.055;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-4, t);
        gain.gain.exponentialRampToValueAtTime(0.12, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-4, t + 0.16);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.18);
      });
    }
    playEvalSuccess() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      [440, 554.37, 659.25, 880].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const t = now + i * 0.07;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-4, t);
        gain.gain.exponentialRampToValueAtTime(0.16, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-4, t + 0.48);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.52);
      });
    }
    playEvalHint() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      [260, 220].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const t = now + i * 0.11;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-4, t);
        gain.gain.exponentialRampToValueAtTime(0.13, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-4, t + 0.22);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.25);
      });
    }
    playBadgeUnlock() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      [392, 493.88, 587.33, 783.99, 987.77].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const t = now + i * 0.075;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-4, t);
        gain.gain.exponentialRampToValueAtTime(0.18, t + 0.025);
        gain.gain.exponentialRampToValueAtTime(1e-4, t + 0.65);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.7);
      });
    }
    playUiClick() {
      const nodes = this.getCtxAndOut();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.045);
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.exponentialRampToValueAtTime(0.09, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.07);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.08);
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/scenes/OrbitalScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/scenes/OrbitalScene.ts
  var OrbitalScene = class extends import_phaser.default.Scene {
    bus = new eventemitter3_default();
    bgImage;
    starSprite;
    starGlowGfx;
    orbitGfx;
    effectGfx;
    shadowGfx;
    reticleGfx;
    planetSprites = /* @__PURE__ */ new Map();
    planetLabels = /* @__PURE__ */ new Map();
    hzLabel;
    mercuryLabel;
    tensionText;
    states = /* @__PURE__ */ new Map();
    ripples = [];
    stars = [];
    centerX = 640;
    centerY = 360;
    maxOrbitPx = 280;
    screenMode = "title";
    toolMode = "drag";
    selectedPlanet = null;
    draggingPlanet = null;
    pointerDownPos = { x: 0, y: 0 };
    pointerMovedDist = 0;
    pointerDownPlanet = null;
    simTime = 0;
    timeScale = 1;
    showMercuryCompare = false;
    isPaused = false;
    lastPulseTime = -10;
    resizeHandler;
    constructor() {
      super({ key: "OrbitalScene" });
    }
    init() {
      this.planetSprites.clear();
      this.planetLabels.clear();
      this.ripples = [];
      this.draggingPlanet = null;
      this.pointerDownPlanet = null;
      this.isPaused = false;
      this.simTime = 0;
      this.stars = [];
      for (let i = 0; i < 65; i++) {
        const seed = (i * 9301 + 49297) % 233280;
        const r1 = seed / 233280;
        const seed2 = (seed * 9301 + 49297) % 233280;
        const r2 = seed2 / 233280;
        this.stars.push({
          nx: r1,
          ny: r2,
          size: 0.9 + i % 3 * 0.6,
          phase: i * 1.37 % (Math.PI * 2),
          speed: 0.9 + i % 5 * 0.35
        });
      }
      if (this.states.size === 0) {
        this.resetPlanetStates();
      }
    }
    preload() {
      this.load.image("deep_space_crimson", "assets/backgrounds/deep_space_crimson.png");
      this.load.image("trappist1_star", "assets/sprites/trappist1_star.png");
      for (const p of PLANETS) {
        this.load.image(p.spriteKey, `assets/sprites/${p.spriteKey}.png`);
      }
    }
    create() {
      this.bgImage = this.add.image(0, 0, "deep_space_crimson").setOrigin(0.5, 0.5).setDepth(0);
      this.starGlowGfx = this.add.graphics().setDepth(1);
      this.orbitGfx = this.add.graphics().setDepth(2);
      this.starSprite = this.add.image(0, 0, "trappist1_star").setOrigin(0.5, 0.5).setDepth(4);
      this.effectGfx = this.add.graphics().setDepth(5);
      for (const p of PLANETS) {
        const sprite = this.add.image(0, 0, p.spriteKey).setOrigin(0.5, 0.5).setDepth(6).setInteractive({ useHandCursor: true });
        sprite.setData("planetId", p.id);
        this.planetSprites.set(p.id, sprite);
        const label = this.add.text(0, 0, `1${p.id}`, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "13px",
          fontStyle: "bold",
          color: "#ffe5dc",
          stroke: "#0a0710",
          strokeThickness: 4
        }).setOrigin(0.5, 0).setDepth(9);
        this.planetLabels.set(p.id, label);
      }
      this.shadowGfx = this.add.graphics().setDepth(7);
      this.reticleGfx = this.add.graphics().setDepth(8);
      this.hzLabel = this.add.text(0, 0, "HABITABLE ZONE (d\u2013g)", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        color: "#6fffe9",
        stroke: "#09070f",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5).setAlpha(0.72).setDepth(3);
      this.mercuryLabel = this.add.text(0, 0, "ALL 7 WORLDS FIT INSIDE 16% OF MERCURY\u2019S ORBIT (0.39 AU)", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        color: "#ffd166",
        stroke: "#09070f",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5).setVisible(false).setDepth(3);
      this.tensionText = this.add.text(0, 0, "", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "14px",
        fontStyle: "bold",
        color: "#ff9b7a",
        backgroundColor: "rgba(24, 9, 16, 0.86)",
        padding: { x: 10, y: 5 }
      }).setOrigin(0.5, 1).setDepth(12).setVisible(false);
      this.bindPointerInput();
      this.handleResize(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.handleResize(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
      this.updatePlanetPositionsAndVisuals();
      this.bus.emit("ready");
    }
    resetPlanetStates() {
      this.states.clear();
      PLANETS.forEach((p, idx) => {
        this.states.set(p.id, {
          id: p.id,
          currentRadiusNorm: p.initialRadiusNorm,
          targetRadiusNorm: p.targetRadiusNorm,
          angleRad: (idx * 1.15 + 0.4) % (Math.PI * 2),
          locked: false,
          inspected: false,
          evaluated: false,
          evaluatedClass: null,
          tensionTimer: 0,
          tensionMessage: ""
        });
      });
    }
    hydrateFromSave(lockedIds, evaluatedIds) {
      for (const p of PLANETS) {
        const st = this.states.get(p.id);
        if (!st) continue;
        if (lockedIds.includes(p.id)) {
          st.locked = true;
          st.currentRadiusNorm = p.targetRadiusNorm;
        }
        if (evaluatedIds.includes(p.id)) {
          st.inspected = true;
          st.evaluated = true;
          st.evaluatedClass = p.habClass;
        }
      }
      this.bus.emit("stateChanged");
    }
    setScreenMode(mode) {
      this.screenMode = mode;
      if (mode === "planetarium") {
        for (const p of PLANETS) {
          const st = this.states.get(p.id);
          if (st) {
            st.currentRadiusNorm = p.targetRadiusNorm;
          }
        }
      }
      this.handleResize(this.scale.width, this.scale.height);
    }
    setToolMode(mode) {
      this.toolMode = mode;
    }
    setSelectedPlanet(id) {
      this.selectedPlanet = id;
      if (id) {
        const st = this.states.get(id);
        if (st) st.inspected = true;
      }
      this.handleResize(this.scale.width, this.scale.height);
    }
    setTimeScale(scale) {
      this.timeScale = Math.max(0.2, Math.min(4, scale));
    }
    setMercuryCompare(show) {
      this.showMercuryCompare = show;
      if (this.mercuryLabel) {
        this.mercuryLabel.setVisible(show);
      }
    }
    setPaused(paused) {
      this.isPaused = paused;
    }
    getPlanetStates() {
      return this.states;
    }
    getLockedCount() {
      let count = 0;
      this.states.forEach((s) => {
        if (s.locked) count++;
      });
      return count;
    }
    getEvaluatedCount() {
      let count = 0;
      this.states.forEach((s) => {
        if (s.evaluated) count++;
      });
      return count;
    }
    getResonanceStability() {
      let sum = 0;
      for (const p of PLANETS) {
        const st = this.states.get(p.id);
        if (!st) continue;
        if (st.locked) {
          sum += 1;
        } else {
          const err = Math.abs(st.currentRadiusNorm - p.targetRadiusNorm);
          sum += Math.max(0, 1 - err / 0.14) * 0.55;
        }
      }
      return Math.round(sum / PLANETS.length * 100);
    }
    markEvaluated(id, choice) {
      const st = this.states.get(id);
      if (!st) return;
      st.inspected = true;
      st.evaluated = true;
      st.evaluatedClass = choice;
      const pos = this.getPlanetScreenPos(id);
      this.ripples.push({
        x: pos.x,
        y: pos.y,
        radius: 14,
        maxRadius: 68,
        alpha: 0.95,
        color: 5170888,
        ringMode: false
      });
      this.bus.emit("stateChanged");
    }
    lockPlanet(id) {
      const st = this.states.get(id);
      const data = PLANETS.find((p) => p.id === id);
      if (!st || !data || st.locked) return false;
      st.locked = true;
      st.currentRadiusNorm = data.targetRadiusNorm;
      st.tensionTimer = 0;
      st.tensionMessage = "";
      this.ripples.push({
        x: this.centerX,
        y: this.centerY,
        radius: data.targetRadiusNorm * this.maxOrbitPx,
        maxRadius: data.targetRadiusNorm * this.maxOrbitPx + 38,
        alpha: 0.95,
        color: 6610911,
        ringMode: true
      });
      const pos = this.getPlanetScreenPos(id);
      this.ripples.push({
        x: pos.x,
        y: pos.y,
        radius: 12,
        maxRadius: 56,
        alpha: 0.95,
        color: 16765286,
        ringMode: false
      });
      this.bus.emit("planetLocked", id, this.getLockedCount());
      this.bus.emit("stateChanged");
      return true;
    }
    getPlanetScreenPos(id) {
      const st = this.states.get(id);
      if (!st) return { x: this.centerX, y: this.centerY };
      const r = st.currentRadiusNorm * this.maxOrbitPx;
      return {
        x: this.centerX + Math.cos(st.angleRad) * r,
        y: this.centerY + Math.sin(st.angleRad) * r
      };
    }
    getCenter() {
      return { x: this.centerX, y: this.centerY };
    }
    bindPointerInput() {
      this.input.on("pointerdown", (pointer) => {
        if (this.screenMode === "title") return;
        this.pointerDownPos = { x: pointer.x, y: pointer.y };
        this.pointerMovedDist = 0;
        const hitId = this.findPlanetAt(pointer.x, pointer.y);
        this.pointerDownPlanet = hitId;
        if (hitId && this.toolMode === "drag" && this.screenMode === "playing") {
          const st = this.states.get(hitId);
          if (st && !st.locked) {
            this.draggingPlanet = hitId;
          }
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (!pointer.isDown) return;
        const dx = pointer.x - this.pointerDownPos.x;
        const dy = pointer.y - this.pointerDownPos.y;
        this.pointerMovedDist = Math.hypot(dx, dy);
        if (this.draggingPlanet) {
          const st = this.states.get(this.draggingPlanet);
          if (!st || st.locked) return;
          const distPx = Math.hypot(pointer.x - this.centerX, pointer.y - this.centerY);
          const norm = import_phaser.default.Math.Clamp(distPx / Math.max(80, this.maxOrbitPx), 0.16, 0.99);
          st.currentRadiusNorm = norm;
          st.angleRad = Math.atan2(pointer.y - this.centerY, pointer.x - this.centerX);
        }
      });
      this.input.on("pointerup", () => {
        if (this.draggingPlanet) {
          const id = this.draggingPlanet;
          this.draggingPlanet = null;
          if (this.pointerMovedDist < 9) {
            this.selectPlanet(id);
          } else {
            this.releaseDraggedPlanet(id);
          }
          this.pointerDownPlanet = null;
          return;
        }
        if (this.pointerDownPlanet && this.pointerMovedDist < 12) {
          this.selectPlanet(this.pointerDownPlanet);
        }
        this.pointerDownPlanet = null;
      });
    }
    selectPlanet(id) {
      this.selectedPlanet = id;
      const st = this.states.get(id);
      if (st) st.inspected = true;
      this.bus.emit("planetSelected", id);
      this.bus.emit("stateChanged");
    }
    releaseDraggedPlanet(id) {
      const st = this.states.get(id);
      const data = PLANETS.find((p) => p.id === id);
      if (!st || !data || st.locked) return;
      const diff = st.currentRadiusNorm - data.targetRadiusNorm;
      const snapTolerance = 0.048;
      if (Math.abs(diff) <= snapTolerance) {
        this.lockPlanet(id);
      } else {
        const dirMsg = diff < 0 ? `${data.name}: Too close! Gravity tugs outward toward its resonant ring.` : `${data.name}: Too far! Pull inward toward its resonant ring.`;
        st.currentRadiusNorm = st.currentRadiusNorm - diff * 0.25;
        st.tensionTimer = 2.6;
        st.tensionMessage = dirMsg;
        const pos = this.getPlanetScreenPos(id);
        this.ripples.push({
          x: pos.x,
          y: pos.y,
          radius: 10,
          maxRadius: 46,
          alpha: 0.9,
          color: 16734564,
          ringMode: false
        });
        this.bus.emit("planetTension", id, dirMsg);
        this.bus.emit("stateChanged");
      }
    }
    findPlanetAt(x, y) {
      let closest = null;
      let bestDist = 42;
      for (const p of PLANETS) {
        const pos = this.getPlanetScreenPos(p.id);
        const d = Math.hypot(x - pos.x, y - pos.y);
        if (d < bestDist) {
          bestDist = d;
          closest = p.id;
        }
      }
      return closest;
    }
    handleResize(width, height) {
      if (!this.bgImage) return;
      const isPortrait = height > width;
      const hudTop = isPortrait ? 92 : 70;
      const hudBottom = isPortrait ? 86 : 64;
      const rightReserve = !isPortrait && this.selectedPlanet && this.screenMode === "playing" ? Math.min(370, width * 0.34) : 0;
      const availW = Math.max(220, width - rightReserve - 32);
      const availH = Math.max(220, height - hudTop - hudBottom);
      this.centerX = (width - rightReserve) * 0.5;
      this.centerY = hudTop + availH * 0.5;
      this.maxOrbitPx = Math.max(105, Math.min(availW, availH) * 0.465);
      const bgScale = Math.max(width / 2048, height / 1024);
      this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(bgScale);
      const starDisplayPx = Math.max(46, Math.min(92, this.maxOrbitPx * 0.29));
      this.starSprite.setPosition(this.centerX, this.centerY).setScale(starDisplayPx / 347);
      const hzMidR = (0.45 + 0.81) * 0.5 * this.maxOrbitPx;
      this.hzLabel.setPosition(this.centerX, this.centerY - hzMidR - 2);
      this.mercuryLabel.setPosition(this.centerX, this.centerY + this.maxOrbitPx + 18);
    }
    update(_time, deltaMs) {
      if (this.isPaused) return;
      const dt = Math.min(0.05, deltaMs / 1e3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.simTime += dt * this.timeScale;
      if (this.starSprite) {
        this.starSprite.rotation += dt * 0.08 * this.timeScale;
      }
      const baseOuterOmega = 0.24;
      let lockedAlignedCount = 0;
      for (const p of PLANETS) {
        const st = this.states.get(p.id);
        if (!st) continue;
        if (st.tensionTimer > 0) {
          st.tensionTimer = Math.max(0, st.tensionTimer - dt);
        }
        if (this.draggingPlanet !== p.id) {
          const lockedOmega = baseOuterOmega * (p.resonanceNumber / 2);
          const radiusRatio = p.targetRadiusNorm / Math.max(0.12, st.currentRadiusNorm);
          const omega = st.locked ? lockedOmega : lockedOmega * Math.pow(radiusRatio, 1.5);
          st.angleRad = (st.angleRad + omega * dt * this.timeScale) % (Math.PI * 2);
        }
        if (st.locked && Math.abs(Math.sin(st.angleRad)) < 0.06 && Math.cos(st.angleRad) > 0) {
          lockedAlignedCount++;
        }
      }
      if (this.screenMode !== "title" && lockedAlignedCount >= 2 && this.simTime - this.lastPulseTime > 2.2) {
        this.lastPulseTime = this.simTime;
        this.ripples.push({
          x: this.centerX,
          y: this.centerY,
          radius: this.maxOrbitPx * 0.16,
          maxRadius: this.maxOrbitPx * 0.96,
          alpha: 0.35,
          color: 16739179,
          ringMode: true
        });
        this.bus.emit("resonancePulse");
      }
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const r = this.ripples[i];
        r.radius += (r.maxRadius - r.radius) * Math.min(1, dt * 4.2) + dt * 24;
        r.alpha -= dt * 1.15;
        if (r.alpha <= 0.02 || r.radius >= r.maxRadius) {
          this.ripples.splice(i, 1);
        }
      }
      this.updatePlanetPositionsAndVisuals();
    }
    updatePlanetPositionsAndVisuals() {
      if (!this.orbitGfx || !this.starGlowGfx) return;
      const w = this.scale.width;
      const h = this.scale.height;
      this.starGlowGfx.clear();
      for (const s of this.stars) {
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(this.simTime * s.speed + s.phase));
        this.starGlowGfx.fillStyle(16767439, alpha);
        this.starGlowGfx.fillCircle(s.nx * w, s.ny * h, s.size);
      }
      const pulse = 1 + 0.045 * Math.sin(this.simTime * 2.4);
      const glowLayers = [
        { r: this.maxOrbitPx * 0.85 * pulse, a: 0.045, c: 12066084 },
        { r: this.maxOrbitPx * 0.52 * pulse, a: 0.075, c: 14231086 },
        { r: this.maxOrbitPx * 0.28 * pulse, a: 0.14, c: 16731453 },
        { r: this.maxOrbitPx * 0.17 * pulse, a: 0.22, c: 16745810 }
      ];
      for (const g of glowLayers) {
        this.starGlowGfx.fillStyle(g.c, g.a);
        this.starGlowGfx.fillCircle(this.centerX, this.centerY, g.r);
      }
      this.orbitGfx.clear();
      const hzInner = 0.42 * this.maxOrbitPx;
      const hzOuter = 0.84 * this.maxOrbitPx;
      const hzSteps = 10;
      for (let i = 0; i < hzSteps; i++) {
        const r = hzInner + (hzOuter - hzInner) * i / hzSteps;
        const strokeW = (hzOuter - hzInner) / hzSteps + 1;
        this.orbitGfx.lineStyle(strokeW, 3725737, 0.045);
        this.orbitGfx.strokeCircle(this.centerX, this.centerY, r);
      }
      if (this.showMercuryCompare) {
        this.drawDashedCircle(this.orbitGfx, this.centerX, this.centerY, this.maxOrbitPx * 1.03, 16765286, 0.55, 2, 42);
      }
      for (const p of PLANETS) {
        const st = this.states.get(p.id);
        if (!st) continue;
        const targetR = p.targetRadiusNorm * this.maxOrbitPx;
        const isDraggingThis = this.draggingPlanet === p.id;
        const isSelected = this.selectedPlanet === p.id;
        if (st.locked) {
          this.orbitGfx.lineStyle(isSelected ? 2.4 : 1.5, isSelected ? 6610911 : 16757922, isSelected ? 0.85 : 0.42);
          this.orbitGfx.strokeCircle(this.centerX, this.centerY, targetR);
        } else {
          const ringColor = isDraggingThis ? 6610911 : 16747640;
          const ringAlpha = isDraggingThis ? 0.85 : 0.34;
          this.drawDashedCircle(this.orbitGfx, this.centerX, this.centerY, targetR, ringColor, ringAlpha, isDraggingThis ? 2.2 : 1.3, 36);
          const curR = st.currentRadiusNorm * this.maxOrbitPx;
          this.orbitGfx.lineStyle(1, st.tensionTimer > 0 ? 16731501 : 10134961, st.tensionTimer > 0 ? 0.65 : 0.18);
          this.orbitGfx.strokeCircle(this.centerX, this.centerY, curR);
        }
      }
      this.effectGfx.clear();
      for (const r of this.ripples) {
        this.effectGfx.lineStyle(r.ringMode ? 2.4 : 2, r.color, Math.max(0, r.alpha));
        this.effectGfx.strokeCircle(r.x, r.y, r.radius);
      }
      this.shadowGfx.clear();
      this.reticleGfx.clear();
      let activeTensionPlanet = null;
      let activeTensionState = null;
      const basePlanetPx = Math.max(18, Math.min(34, this.maxOrbitPx * 0.105));
      for (const p of PLANETS) {
        const st = this.states.get(p.id);
        const sprite = this.planetSprites.get(p.id);
        const label = this.planetLabels.get(p.id);
        if (!st || !sprite || !label) continue;
        const pos = this.getPlanetScreenPos(p.id);
        const pxSize = basePlanetPx * p.displayScale;
        sprite.setPosition(pos.x, pos.y);
        sprite.setScale(pxSize / 244);
        const awayAngle = Math.atan2(pos.y - this.centerY, pos.x - this.centerX);
        const rPx = pxSize * 0.49;
        this.shadowGfx.fillStyle(394251, 0.68);
        this.shadowGfx.beginPath();
        this.shadowGfx.arc(pos.x, pos.y, rPx, awayAngle - Math.PI * 0.5, awayAngle + Math.PI * 0.5, false);
        this.shadowGfx.closePath();
        this.shadowGfx.fillPath();
        this.shadowGfx.lineStyle(1.6, 16739146, 0.72);
        this.shadowGfx.beginPath();
        this.shadowGfx.arc(pos.x, pos.y, rPx, awayAngle + Math.PI * 0.55, awayAngle + Math.PI * 1.45, false);
        this.shadowGfx.strokePath();
        const lockMark = st.locked ? "\u2713" : "\u25CB";
        const evalMark = st.evaluated ? " \u2605" : "";
        label.setText(`1${p.id} ${lockMark}${evalMark}`);
        label.setColor(st.evaluated ? "#6fffe9" : st.locked ? "#ffd166" : "#ffe5dc");
        label.setPosition(pos.x, pos.y + rPx + 4);
        if (this.selectedPlanet === p.id && this.screenMode !== "title") {
          const retR = rPx + 8 + Math.sin(this.simTime * 5) * 2;
          this.reticleGfx.lineStyle(2, 6610911, 0.95);
          for (let k = 0; k < 4; k++) {
            const a = this.simTime * 0.8 + k * Math.PI / 2;
            this.reticleGfx.beginPath();
            this.reticleGfx.arc(pos.x, pos.y, retR, a - 0.32, a + 0.32, false);
            this.reticleGfx.strokePath();
          }
        }
        if (st.tensionTimer > 0 && !st.locked) {
          activeTensionPlanet = p;
          activeTensionState = st;
          const targetX = this.centerX + Math.cos(st.angleRad) * (p.targetRadiusNorm * this.maxOrbitPx);
          const targetY = this.centerY + Math.sin(st.angleRad) * (p.targetRadiusNorm * this.maxOrbitPx);
          this.effectGfx.lineStyle(2.2, 16734564, 0.85);
          this.effectGfx.lineBetween(pos.x, pos.y, targetX, targetY);
          this.effectGfx.fillStyle(16734564, 0.9);
          this.effectGfx.fillCircle(targetX, targetY, 4.5);
        }
      }
      if (activeTensionPlanet && activeTensionState) {
        const pos = this.getPlanetScreenPos(activeTensionPlanet.id);
        const clampedX = import_phaser.default.Math.Clamp(pos.x, 150, w - 150);
        const clampedY = import_phaser.default.Math.Clamp(pos.y - 26, 95, h - 70);
        this.tensionText.setText(activeTensionState.tensionMessage).setPosition(clampedX, clampedY).setVisible(true);
      } else {
        this.tensionText.setVisible(false);
      }
    }
    drawDashedCircle(gfx, cx, cy, radius, color, alpha, lineWidth, segments) {
      gfx.lineStyle(lineWidth, color, alpha);
      const step = Math.PI * 2 / segments;
      for (let i = 0; i < segments; i += 2) {
        const a0 = i * step;
        const a1 = a0 + step * 0.62;
        gfx.beginPath();
        gfx.arc(cx, cy, radius, a0, a1, false);
        gfx.strokePath();
      }
    }
  };

  // src/ui/UIManager.ts
  var UIManager = class {
    bus = new eventemitter3_default();
    titleOverlay;
    startBtn;
    continueBtn;
    hudTop;
    scoreEl;
    stabilityBarEl;
    stabilityValEl;
    lockedValEl;
    loggedValEl;
    toolDragBtn;
    toolJwstBtn;
    badgesBtn;
    planetariumBtn;
    muteBtn;
    tutorialCard;
    tutorialStepLabel;
    tutorialTitle;
    tutorialBody;
    tutorialHint;
    tutorialNextBtn;
    jwstPanel;
    jwstPlanetTitle;
    jwstMeta;
    jwstFinding;
    jwstAtmosphere;
    jwstFeedback;
    jwstStatusPill;
    spectrumCanvas;
    terminatorCanvas;
    evalButtons;
    conceptModal;
    conceptIcon;
    conceptTitle;
    conceptSubtitle;
    conceptBody;
    conceptLink;
    glossaryModal;
    glossaryList;
    badgesModal;
    badgesList;
    toastEl;
    toastTimer = 0;
    planetariumBar;
    viewOrreryBtn;
    viewSkyBtn;
    speedSlider;
    speedLabel;
    mercuryToggleBtn;
    moonToggleBtn;
    surfaceSkyOverlay;
    surfaceSkyCanvas;
    horizonImg = new Image();
    horizonLoaded = false;
    planetImages = /* @__PURE__ */ new Map();
    starImg = new Image();
    starImgLoaded = false;
    currentPlanet = null;
    currentPlanetState = null;
    skyAnimPhase = 0;
    showMoonCompare = true;
    mercuryCompare = false;
    planetariumView = "orrery";
    screen = "title";
    constructor() {
      this.titleOverlay = this.mustEl("title-overlay");
      this.startBtn = this.mustEl("btn-start");
      this.continueBtn = this.mustEl("btn-continue");
      this.hudTop = this.mustEl("hud-top");
      this.scoreEl = this.mustEl("hud-score");
      this.stabilityBarEl = this.mustEl("hud-stability-fill");
      this.stabilityValEl = this.mustEl("hud-stability-val");
      this.lockedValEl = this.mustEl("hud-locked");
      this.loggedValEl = this.mustEl("hud-logged");
      this.toolDragBtn = this.mustEl("btn-tool-drag");
      this.toolJwstBtn = this.mustEl("btn-tool-jwst");
      this.badgesBtn = this.mustEl("btn-badges");
      this.planetariumBtn = this.mustEl("btn-planetarium");
      this.muteBtn = this.mustEl("btn-mute");
      this.tutorialCard = this.mustEl("tutorial-card");
      this.tutorialStepLabel = this.mustEl("tutorial-step-label");
      this.tutorialTitle = this.mustEl("tutorial-title");
      this.tutorialBody = this.mustEl("tutorial-body");
      this.tutorialHint = this.mustEl("tutorial-hint");
      this.tutorialNextBtn = this.mustEl("btn-tutorial-next");
      this.jwstPanel = this.mustEl("jwst-panel");
      this.jwstPlanetTitle = this.mustEl("jwst-planet-title");
      this.jwstMeta = this.mustEl("jwst-meta");
      this.jwstFinding = this.mustEl("jwst-finding");
      this.jwstAtmosphere = this.mustEl("jwst-atmosphere");
      this.jwstFeedback = this.mustEl("jwst-feedback");
      this.jwstStatusPill = this.mustEl("jwst-status-pill");
      this.spectrumCanvas = this.mustEl("jwst-spectrum-canvas");
      this.terminatorCanvas = this.mustEl("jwst-terminator-canvas");
      this.evalButtons = document.querySelectorAll(".eval-btn");
      this.conceptModal = this.mustEl("concept-modal");
      this.conceptIcon = this.mustEl("concept-icon");
      this.conceptTitle = this.mustEl("concept-title");
      this.conceptSubtitle = this.mustEl("concept-subtitle");
      this.conceptBody = this.mustEl("concept-body");
      this.conceptLink = this.mustEl("concept-link");
      this.glossaryModal = this.mustEl("glossary-modal");
      this.glossaryList = this.mustEl("glossary-list");
      this.badgesModal = this.mustEl("badges-modal");
      this.badgesList = this.mustEl("badges-list");
      this.toastEl = this.mustEl("toast-banner");
      this.planetariumBar = this.mustEl("planetarium-bar");
      this.viewOrreryBtn = this.mustEl("btn-view-orrery");
      this.viewSkyBtn = this.mustEl("btn-view-sky");
      this.speedSlider = this.mustEl("planetarium-speed");
      this.speedLabel = this.mustEl("planetarium-speed-val");
      this.mercuryToggleBtn = this.mustEl("btn-mercury-compare");
      this.moonToggleBtn = this.mustEl("btn-moon-compare");
      this.surfaceSkyOverlay = this.mustEl("surface-sky-overlay");
      this.surfaceSkyCanvas = this.mustEl("surface-sky-canvas");
      this.preloadSurfaceImages();
      this.populateGlossary();
      this.bindEvents();
    }
    mustEl(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing DOM element #${id}`);
      return el;
    }
    preloadSurfaceImages() {
      this.horizonImg.onload = () => {
        this.horizonLoaded = true;
      };
      this.horizonImg.src = "assets/backgrounds/trappist1e_horizon.png";
      this.starImg.onload = () => {
        this.starImgLoaded = true;
      };
      this.starImg.src = "assets/sprites/trappist1_star.png";
      for (const p of PLANETS) {
        const img = new Image();
        img.src = `assets/sprites/${p.spriteKey}.png`;
        this.planetImages.set(p.id, img);
      }
    }
    bindEvents() {
      this.startBtn.addEventListener("click", () => {
        this.bus.emit("startMission", false);
      });
      this.continueBtn.addEventListener("click", () => {
        this.bus.emit("startMission", true);
      });
      this.toolDragBtn.addEventListener("click", () => {
        this.bus.emit("uiClick");
        this.bus.emit("setToolMode", "drag");
      });
      this.toolJwstBtn.addEventListener("click", () => {
        this.bus.emit("uiClick");
        this.bus.emit("setToolMode", "jwst");
      });
      this.mustEl("btn-glossary").addEventListener("click", () => {
        this.bus.emit("uiClick");
        this.glossaryModal.classList.remove("hidden");
      });
      this.mustEl("btn-close-glossary").addEventListener("click", () => {
        this.bus.emit("uiClick");
        this.glossaryModal.classList.add("hidden");
      });
      this.badgesBtn.addEventListener("click", () => {
        this.bus.emit("uiClick");
        this.badgesModal.classList.remove("hidden");
      });
      this.mustEl("btn-close-badges").addEventListener("click", () => {
        this.bus.emit("uiClick");
        this.badgesModal.classList.add("hidden");
      });
      this.mustEl("btn-help").addEventListener("click", () => {
        this.bus.emit("uiClick");
        this.bus.emit("tutorialReopen");
      });
      this.planetariumBtn.addEventListener("click", () => {
        this.bus.emit("uiClick");
        this.bus.emit("openPlanetarium");
      });
      this.muteBtn.addEventListener("click", () => {
        this.bus.emit("toggleMute");
      });
      this.tutorialNextBtn.addEventListener("click", () => {
        this.bus.emit("uiClick");
        this.bus.emit("tutorialNext");
      });
      this.mustEl("btn-tutorial-skip").addEventListener("click", () => {
        this.bus.emit("uiClick");
        this.bus.emit("tutorialSkip");
      });
      this.mustEl("btn-close-jwst").addEventListener("click", () => {
        this.bus.emit("uiClick");
        this.bus.emit("closeInspector");
      });
      this.evalButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          if (!this.currentPlanet) return;
          const choice = btn.dataset.choice;
          this.bus.emit("evaluatePlanet", this.currentPlanet.id, choice);
        });
      });
      this.mustEl("btn-dismiss-concept").addEventListener("click", () => {
        this.bus.emit("uiClick");
        this.conceptModal.classList.add("hidden");
        this.bus.emit("dismissConcept");
      });
      this.viewOrreryBtn.addEventListener("click", () => {
        this.bus.emit("uiClick");
        this.bus.emit("setPlanetariumView", "orrery");
      });
      this.viewSkyBtn.addEventListener("click", () => {
        this.bus.emit("uiClick");
        this.bus.emit("setPlanetariumView", "surface_sky");
      });
      this.speedSlider.addEventListener("input", () => {
        const val = parseFloat(this.speedSlider.value);
        this.speedLabel.textContent = `${val.toFixed(1)}\xD7`;
        this.bus.emit("setTimeScale", val);
      });
      this.mercuryToggleBtn.addEventListener("click", () => {
        this.bus.emit("uiClick");
        this.mercuryCompare = !this.mercuryCompare;
        this.mercuryToggleBtn.classList.toggle("active", this.mercuryCompare);
        this.bus.emit("setMercuryCompare", this.mercuryCompare);
      });
      this.moonToggleBtn.addEventListener("click", () => {
        this.bus.emit("uiClick");
        this.showMoonCompare = !this.showMoonCompare;
        this.moonToggleBtn.classList.toggle("active", this.showMoonCompare);
      });
      this.mustEl("btn-exit-planetarium").addEventListener("click", () => {
        this.bus.emit("uiClick");
        this.bus.emit("exitPlanetarium");
      });
    }
    setTitleReady(hasSavedProgress) {
      this.startBtn.disabled = false;
      this.continueBtn.classList.toggle("hidden", !hasSavedProgress);
    }
    setScreen(screen) {
      this.screen = screen;
      this.titleOverlay.classList.toggle("hidden", screen !== "title");
      this.hudTop.classList.toggle("hidden", screen === "title");
      this.planetariumBar.classList.toggle("hidden", screen !== "planetarium");
      if (screen !== "planetarium") {
        this.surfaceSkyOverlay.classList.add("hidden");
      } else {
        this.closeInspector();
        this.hideTutorial();
        this.setPlanetariumView(this.planetariumView);
      }
    }
    setPlanetariumView(view) {
      this.planetariumView = view;
      this.viewOrreryBtn.classList.toggle("active", view === "orrery");
      this.viewSkyBtn.classList.toggle("active", view === "surface_sky");
      this.mercuryToggleBtn.classList.toggle("hidden", view !== "orrery");
      this.moonToggleBtn.classList.toggle("hidden", view !== "surface_sky");
      this.surfaceSkyOverlay.classList.toggle("hidden", this.screen !== "planetarium" || view !== "surface_sky");
    }
    updateHud(params) {
      this.scoreEl.textContent = `${params.score}`;
      this.stabilityValEl.textContent = `${params.stability}%`;
      this.stabilityBarEl.style.width = `${params.stability}%`;
      this.lockedValEl.textContent = `${params.lockedCount}/7`;
      this.loggedValEl.textContent = `${params.evaluatedCount}/7`;
      this.badgesBtn.textContent = `Badges ${params.badgeCount}/${BADGES.length}`;
      this.toolDragBtn.classList.toggle("active", params.toolMode === "drag");
      this.toolJwstBtn.classList.toggle("active", params.toolMode === "jwst");
      this.planetariumBtn.disabled = !params.planetariumUnlocked;
      this.planetariumBtn.classList.toggle("unlocked-glow", params.planetariumUnlocked);
      this.planetariumBtn.textContent = params.planetariumUnlocked ? "\u2605 Planetarium" : "\u{1F512} Planetarium";
      this.muteBtn.textContent = params.muted ? "\u{1F507}" : "\u{1F50A}";
      this.muteBtn.setAttribute("aria-label", params.muted ? "Unmute audio" : "Mute audio");
    }
    showTutorialStep(stepIndex) {
      const step = TUTORIAL_STEPS[stepIndex];
      if (!step) {
        this.hideTutorial();
        return;
      }
      this.tutorialCard.classList.remove("hidden");
      this.tutorialStepLabel.textContent = `STEP ${stepIndex + 1} OF ${TUTORIAL_STEPS.length}`;
      this.tutorialTitle.textContent = step.title;
      this.tutorialBody.textContent = step.body;
      this.tutorialHint.textContent = step.actionHint;
      this.tutorialNextBtn.textContent = stepIndex === TUTORIAL_STEPS.length - 1 ? "Start Mapping" : "Next \u2192";
    }
    hideTutorial() {
      this.tutorialCard.classList.add("hidden");
    }
    openInspector(planet, state) {
      this.currentPlanet = planet;
      this.currentPlanetState = state;
      this.jwstPanel.classList.remove("hidden");
      this.jwstPlanetTitle.textContent = planet.name;
      this.jwstMeta.textContent = `Period: ${planet.periodDays}d \u2022 Ratio: ${planet.adjacentRatio} \u2022 ${planet.semiMajorAxisAU} AU (${Math.round(planet.semiMajorAxisAU / 0.387 * 100)}% of Mercury)`;
      this.jwstAtmosphere.textContent = planet.atmosphereHint;
      this.jwstFinding.textContent = planet.jwstFinding;
      this.updateInspectorStatus(state);
      this.jwstFeedback.textContent = state.evaluated ? `Logged! ${planet.surfaceSummary}` : "Use the JWST heat curve and terminator readout above to classify habitability:";
      this.jwstFeedback.className = state.evaluated ? "jwst-feedback success" : "jwst-feedback";
      this.drawSpectrumGraph(planet, 0);
      this.drawTerminatorDiagram(planet);
    }
    updateInspectorStatus(state) {
      this.currentPlanetState = state;
      if (state.evaluated) {
        this.jwstStatusPill.textContent = "\u2713 LOGGED";
        this.jwstStatusPill.className = "status-pill logged";
      } else if (state.locked) {
        this.jwstStatusPill.textContent = "ORBIT LOCKED";
        this.jwstStatusPill.className = "status-pill locked";
      } else {
        this.jwstStatusPill.textContent = "DRIFTING";
        this.jwstStatusPill.className = "status-pill drifting";
      }
      this.evalButtons.forEach((btn) => {
        const choice = btn.dataset.choice;
        btn.classList.toggle("selected", state.evaluatedClass === choice);
        btn.disabled = state.evaluated;
      });
    }
    showEvalFeedback(correct, message) {
      this.jwstFeedback.textContent = message;
      this.jwstFeedback.className = correct ? "jwst-feedback success" : "jwst-feedback hint";
    }
    closeInspector() {
      this.currentPlanet = null;
      this.currentPlanetState = null;
      this.jwstPanel.classList.add("hidden");
    }
    showConceptPopup(id) {
      const entry = CONCEPTS[id];
      if (!entry) return;
      this.conceptIcon.textContent = entry.icon;
      this.conceptTitle.textContent = entry.title;
      this.conceptSubtitle.textContent = entry.subtitle;
      this.conceptBody.textContent = entry.plainExplanation;
      this.conceptLink.textContent = entry.realWorldLink;
      this.conceptModal.classList.remove("hidden");
    }
    updateBadgesModal(unlockedIds) {
      this.badgesList.innerHTML = "";
      for (const badge of BADGES) {
        const unlocked = unlockedIds.includes(badge.id);
        const card = document.createElement("div");
        card.className = `badge-card ${unlocked ? "unlocked" : "locked"}`;
        card.innerHTML = `
        <div class="badge-icon">${badge.icon}</div>
        <div class="badge-info">
          <div class="badge-title">${badge.title} ${unlocked ? "\u2713" : ""}</div>
          <div class="badge-desc">${badge.description}</div>
          <div class="badge-pts">${unlocked ? `Unlocked (+${badge.pointsBonus} pts)` : `+${badge.pointsBonus} pts`}</div>
        </div>
      `;
        this.badgesList.appendChild(card);
      }
    }
    showToast(message) {
      this.toastEl.textContent = message;
      this.toastEl.classList.remove("hidden");
      this.toastTimer = 3.2;
    }
    populateGlossary() {
      this.glossaryList.innerHTML = "";
      for (const entry of Object.values(CONCEPTS)) {
        const card = document.createElement("div");
        card.className = "glossary-card";
        card.innerHTML = `
        <div class="glossary-head">
          <span class="glossary-icon">${entry.icon}</span>
          <div>
            <div class="glossary-title">${entry.title}</div>
            <div class="glossary-sub">${entry.subtitle}</div>
          </div>
        </div>
        <p class="glossary-body">${entry.plainExplanation}</p>
        <p class="glossary-link"><strong>Real-World Science:</strong> ${entry.realWorldLink}</p>
      `;
        this.glossaryList.appendChild(card);
      }
    }
    tick(dt) {
      this.skyAnimPhase += dt;
      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0) {
          this.toastEl.classList.add("hidden");
        }
      }
      if (this.currentPlanet && !this.jwstPanel.classList.contains("hidden")) {
        this.drawSpectrumGraph(this.currentPlanet, this.skyAnimPhase);
      }
      if (this.screen === "planetarium" && this.planetariumView === "surface_sky") {
        this.renderSurfaceSkyView();
      }
    }
    drawSpectrumGraph(planet, t) {
      const canvas = this.spectrumCanvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#0d0914";
      ctx.fillRect(0, 0, w, h);
      const padL = 32;
      const padR = 12;
      const padT = 18;
      const padB = 22;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;
      ctx.strokeStyle = "rgba(255, 140, 120, 0.16)";
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const y = padT + plotH * i / 4;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(w - padR, y);
        ctx.stroke();
      }
      const toX = (um) => padL + (um - 1.5) / (15 - 1.5) * plotW;
      const toY = (flux) => padT + plotH - flux * plotH;
      ctx.beginPath();
      planet.spectralCurve.forEach((pt, idx) => {
        const x = toX(pt.wavelengthUm);
        const y = toY(pt.flux);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.lineTo(toX(15), padT + plotH);
      ctx.lineTo(toX(1.5), padT + plotH);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
      grad.addColorStop(0, "rgba(255, 107, 74, 0.42)");
      grad.addColorStop(1, "rgba(255, 107, 74, 0.04)");
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.beginPath();
      planet.spectralCurve.forEach((pt, idx) => {
        const x = toX(pt.wavelengthUm);
        const y = toY(pt.flux);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = "#ff8566";
      ctx.lineWidth = 2.2;
      ctx.stroke();
      const scanX = padL + t * 0.28 % 1 * plotW;
      ctx.strokeStyle = "rgba(100, 223, 223, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(scanX, padT);
      ctx.lineTo(scanX, padT + plotH);
      ctx.stroke();
      ctx.font = '10px "Space Mono", monospace';
      for (const feat of planet.spectralFeatures) {
        const fx = toX(feat.wavelengthUm);
        ctx.strokeStyle = feat.color;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(fx, padT);
        ctx.lineTo(fx, padT + plotH);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = feat.color;
        ctx.textAlign = fx > w - 85 ? "right" : "left";
        ctx.fillText(feat.label, fx > w - 85 ? fx - 4 : fx + 4, padT + 11);
      }
      ctx.fillStyle = "#c9b7be";
      ctx.font = '10px "Space Mono", monospace';
      ctx.textAlign = "left";
      ctx.fillText("1.5 \u03BCm", padL, h - 6);
      ctx.textAlign = "center";
      ctx.fillText("JWST INFRARED WAVELENGTH", padL + plotW * 0.5, h - 6);
      ctx.textAlign = "right";
      ctx.fillText("15 \u03BCm", w - padR, h - 6);
    }
    drawTerminatorDiagram(planet) {
      const canvas = this.terminatorCanvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#0d0914";
      ctx.fillRect(0, 0, w, h);
      const rayGrad = ctx.createLinearGradient(0, 0, w * 0.48, 0);
      rayGrad.addColorStop(0, "rgba(255, 77, 61, 0.36)");
      rayGrad.addColorStop(1, "rgba(255, 77, 61, 0)");
      ctx.fillStyle = rayGrad;
      ctx.fillRect(0, 0, w * 0.48, h);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const r = Math.min(w, h) * 0.34;
      const sphereGrad = ctx.createLinearGradient(cx - r, cy, cx + r, cy);
      if (planet.habClass === "too_hot") {
        sphereGrad.addColorStop(0, "#ff5d38");
        sphereGrad.addColorStop(0.5, "#b83b28");
        sphereGrad.addColorStop(1, "#1c1424");
      } else if (planet.habClass === "temperate_terminator") {
        sphereGrad.addColorStop(0, "#e87a53");
        sphereGrad.addColorStop(0.45, "#4ee6c8");
        sphereGrad.addColorStop(0.58, "#2b8a89");
        sphereGrad.addColorStop(1, "#121324");
      } else {
        sphereGrad.addColorStop(0, "#7ca7c7");
        sphereGrad.addColorStop(0.5, "#3b5170");
        sphereGrad.addColorStop(1, "#0e1121");
      }
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = sphereGrad;
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 229, 220, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.strokeStyle = planet.habClass === "temperate_terminator" ? "#6fffe9" : "#ffd166";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 0.16, r, 0, 0, Math.PI * 2);
      ctx.stroke();
      const kToC = (k) => `${k - 273}\xB0C`;
      ctx.font = 'bold 11px "Chakra Petch", sans-serif';
      ctx.fillStyle = "#ff9b7a";
      ctx.textAlign = "left";
      ctx.fillText("DAYSIDE", 10, 20);
      ctx.font = '11px "Space Mono", monospace';
      ctx.fillText(`${planet.daysideTempK} K`, 10, 36);
      ctx.fillText(`(${kToC(planet.daysideTempK)})`, 10, 50);
      ctx.font = 'bold 11px "Chakra Petch", sans-serif';
      ctx.fillStyle = "#9ec5fe";
      ctx.textAlign = "right";
      ctx.fillText("NIGHTSIDE", w - 10, 20);
      ctx.font = '11px "Space Mono", monospace';
      ctx.fillText(`${planet.nightsideTempK} K`, w - 10, 36);
      ctx.fillText(`(${kToC(planet.nightsideTempK)})`, w - 10, 50);
      ctx.font = 'bold 11px "Chakra Petch", sans-serif';
      ctx.fillStyle = planet.habClass === "temperate_terminator" ? "#6fffe9" : "#ffd166";
      ctx.textAlign = "center";
      ctx.fillText(`TERMINATOR: ${planet.terminatorTempK} K (${kToC(planet.terminatorTempK)})`, cx, h - 8);
    }
    renderSurfaceSkyView() {
      const canvas = this.surfaceSkyCanvas;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.clientWidth || window.innerWidth;
      const cssH = canvas.clientHeight || window.innerHeight;
      if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.save();
      ctx.scale(dpr, dpr);
      if (this.horizonLoaded) {
        const scale = Math.max(cssW / this.horizonImg.width, cssH / this.horizonImg.height);
        const dw = this.horizonImg.width * scale;
        const dh = this.horizonImg.height * scale;
        ctx.drawImage(this.horizonImg, (cssW - dw) * 0.5, cssH - dh, dw, dh);
      } else {
        ctx.fillStyle = "#140814";
        ctx.fillRect(0, 0, cssW, cssH);
      }
      const starX = cssW * 0.24;
      const starY = cssH * 0.56;
      const starR = Math.max(38, Math.min(76, cssW * 0.065));
      const sunGlow = ctx.createRadialGradient(starX, starY, starR * 0.2, starX, starY, starR * 3.4);
      sunGlow.addColorStop(0, "rgba(255, 95, 65, 0.72)");
      sunGlow.addColorStop(0.45, "rgba(205, 38, 46, 0.26)");
      sunGlow.addColorStop(1, "rgba(205, 38, 46, 0)");
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(starX, starY, starR * 3.4, 0, Math.PI * 2);
      ctx.fill();
      if (this.starImgLoaded) {
        ctx.drawImage(this.starImg, starX - starR * 1.25, starY - starR * 1.25, starR * 2.5, starR * 2.5);
      }
      const moonBaseR = Math.max(15, Math.min(26, cssW * 0.021));
      const neighbors = PLANETS.filter((p) => p.id !== "e");
      const skySlots = [
        { baseX: 0.34, yOffset: -0.06 },
        // b
        { baseX: 0.46, yOffset: 0.05 },
        // c
        { baseX: 0.57, yOffset: -0.07 },
        // d
        { baseX: 0.69, yOffset: 0.04 },
        // f
        { baseX: 0.8, yOffset: -0.06 },
        // g
        { baseX: 0.9, yOffset: 0.07 }
        // h
      ];
      neighbors.forEach((p, idx) => {
        const slot = skySlots[idx] ?? { baseX: 0.5, yOffset: 0 };
        const drift = Math.sin(this.skyAnimPhase * (0.28 + idx * 0.06) + idx * 1.1) * 0.035;
        const px = cssW * (slot.baseX + drift);
        const py = cssH * (0.37 + slot.yOffset + Math.cos(this.skyAnimPhase * 0.22 + idx) * 0.015);
        const pr = moonBaseR * p.skyAngularScaleVsMoon;
        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.clip();
        const pImg = this.planetImages.get(p.id);
        if (pImg && pImg.complete && pImg.naturalWidth > 0) {
          ctx.globalAlpha = 0.82;
          ctx.drawImage(pImg, px - pr, py - pr, pr * 2, pr * 2);
          ctx.globalAlpha = 1;
        }
        const litAngle = Math.atan2(starY - py, starX - px);
        const shadeGrad = ctx.createLinearGradient(
          px + Math.cos(litAngle) * pr,
          py + Math.sin(litAngle) * pr,
          px - Math.cos(litAngle) * pr,
          py - Math.sin(litAngle) * pr
        );
        shadeGrad.addColorStop(0, "rgba(255, 110, 82, 0.28)");
        shadeGrad.addColorStop(0.45, "rgba(18, 9, 24, 0.62)");
        shadeGrad.addColorStop(1, "rgba(8, 5, 14, 0.94)");
        ctx.fillStyle = shadeGrad;
        ctx.fillRect(px - pr, py - pr, pr * 2, pr * 2);
        ctx.restore();
        ctx.strokeStyle = "rgba(255, 130, 96, 0.82)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(px, py, pr, litAngle - 1.15, litAngle + 1.15);
        ctx.stroke();
        const lbl = `1${p.id} (${p.skyAngularScaleVsMoon.toFixed(1)}\xD7 Moon)`;
        ctx.font = 'bold 12px "Chakra Petch", sans-serif';
        const tw = ctx.measureText(lbl).width + 12;
        const ly = py + pr + 6;
        ctx.fillStyle = "rgba(12, 7, 18, 0.78)";
        ctx.fillRect(px - tw * 0.5, ly, tw, 18);
        ctx.fillStyle = "#ffe5dc";
        ctx.textAlign = "center";
        ctx.fillText(lbl, px, ly + 13);
      });
      if (this.showMoonCompare) {
        const mx = cssW * 0.14;
        const my = cssH * 0.28;
        ctx.save();
        ctx.strokeStyle = "#ffd166";
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(mx, my, moonBaseR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(255, 209, 102, 0.16)";
        ctx.fill();
        ctx.fillStyle = "#ffd166";
        ctx.font = 'bold 11px "Space Mono", monospace';
        ctx.textAlign = "center";
        ctx.fillText("EARTH\u2019S FULL MOON", mx, my + moonBaseR + 16);
        ctx.font = '10px "Space Mono", monospace';
        ctx.fillText("(1.0\xD7 reference)", mx, my + moonBaseR + 29);
        ctx.restore();
      }
      ctx.fillStyle = "rgba(14, 8, 18, 0.72)";
      const boxW = Math.min(cssW - 32, 540);
      const boxX = (cssW - boxW) * 0.5;
      const boxY = cssH < 500 ? 64 : 78;
      ctx.fillRect(boxX, boxY, boxW, 44);
      ctx.strokeStyle = "rgba(255, 130, 105, 0.45)";
      ctx.lineWidth = 1;
      ctx.strokeRect(boxX, boxY, boxW, 44);
      ctx.fillStyle = "#ffe5dc";
      ctx.font = 'bold 13px "Chakra Petch", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("STANDING ON TRAPPIST-1e\u2019S TWILIGHT TERMINATOR", cssW * 0.5, boxY + 18);
      ctx.fillStyle = "#d8b4bc";
      ctx.font = '12px "Chakra Petch", sans-serif';
      ctx.fillText(
        "The Red Dwarf never sets\u2014while neighboring rocky worlds glide overhead larger than our Moon!",
        cssW * 0.5,
        boxY + 35
      );
      ctx.restore();
    }
  };

  // src/main.ts
  var SAVE_KEY = "trappist1_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    score: 0,
    lockedIds: [],
    evaluatedIds: [],
    seenConcepts: [],
    unlockedBadges: [],
    tutorialDone: false,
    planetariumUnlocked: false
  };
  function mergeSave(raw) {
    if (!raw || typeof raw !== "object") return structuredClone(DEFAULT_SAVE);
    const obj = raw;
    return {
      schemaVersion: 1,
      score: Number.isFinite(obj.score) ? Number(obj.score) : 0,
      lockedIds: Array.isArray(obj.lockedIds) ? obj.lockedIds : [],
      evaluatedIds: Array.isArray(obj.evaluatedIds) ? obj.evaluatedIds : [],
      seenConcepts: Array.isArray(obj.seenConcepts) ? obj.seenConcepts : [],
      unlockedBadges: Array.isArray(obj.unlockedBadges) ? obj.unlockedBadges : [],
      tutorialDone: Boolean(obj.tutorialDone),
      planetariumUnlocked: Boolean(obj.planetariumUnlocked)
    };
  }
  var TrappistGameController = class {
    sound = new SoundEngine();
    ui = new UIManager();
    scene;
    phaserGame;
    screen = "title";
    toolMode = "drag";
    planetariumView = "orrery";
    selectedPlanet = null;
    score = 0;
    seenConcepts = /* @__PURE__ */ new Set();
    unlockedBadges = /* @__PURE__ */ new Set();
    tutorialDone = false;
    tutorialActive = false;
    tutorialStep = 0;
    planetariumUnlocked = false;
    savedProgress = structuredClone(DEFAULT_SAVE);
    conceptQueue = [];
    conceptOpen = false;
    rafId = 0;
    lastTickMs = performance.now();
    async boot() {
      if (document.fonts?.ready) {
        await document.fonts.ready.catch(() => void 0);
      }
      const [loadedSave] = await Promise.all([
        loadState(SAVE_KEY, null),
        this.sound.init()
      ]);
      this.savedProgress = mergeSave(loadedSave);
      const hasProgress = this.savedProgress.lockedIds.length > 0 || this.savedProgress.evaluatedIds.length > 0;
      this.scene = new OrbitalScene();
      this.phaserGame = new import_phaser2.default.Game({
        type: import_phaser2.default.AUTO,
        parent: "game-container",
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#09060e",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          autoCenter: import_phaser2.default.Scale.NO_CENTER
        },
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        scene: [this.scene]
      });
      this.phaserGame.canvas?.addEventListener("webglcontextlost", (ev) => {
        ev.preventDefault();
      });
      this.wireSceneEvents();
      this.wireUiEvents();
      this.registerWindowHandle();
      this.scene.bus.once("ready", () => {
        this.ui.setTitleReady(hasProgress);
        this.syncHud();
      });
      registerAutoSave(() => this.buildSaveSnapshot(), {
        intervalMs: 12e3,
        key: SAVE_KEY
      });
      this.startUiLoop();
    }
    startUiLoop() {
      const step = (now) => {
        const dt = Math.min(0.05, Math.max(0, (now - this.lastTickMs) / 1e3));
        this.lastTickMs = now;
        this.ui.tick(dt);
        this.rafId = requestAnimationFrame(step);
      };
      this.lastTickMs = performance.now();
      this.rafId = requestAnimationFrame(step);
    }
    buildSaveSnapshot() {
      const lockedIds = [];
      const evaluatedIds = [];
      this.scene?.getPlanetStates().forEach((st, id) => {
        if (st.locked) lockedIds.push(id);
        if (st.evaluated) evaluatedIds.push(id);
      });
      return {
        schemaVersion: 1,
        score: this.score,
        lockedIds,
        evaluatedIds,
        seenConcepts: Array.from(this.seenConcepts),
        unlockedBadges: Array.from(this.unlockedBadges),
        tutorialDone: this.tutorialDone,
        planetariumUnlocked: this.planetariumUnlocked
      };
    }
    persistNow() {
      void saveState(SAVE_KEY, this.buildSaveSnapshot());
    }
    wireSceneEvents() {
      this.scene.bus.on("planetLocked", (id, lockedCount) => {
        const p = PLANETS.find((x) => x.id === id);
        if (!p) return;
        this.sound.playOrbitLock(p.slotIndex);
        this.score += 100;
        this.ui.showToast(`\u25CE ${p.name} locked into ${p.adjacentRatio} resonance! (+100 pts)`);
        if (this.selectedPlanet === id) {
          const st = this.scene.getPlanetStates().get(id);
          if (st) this.ui.updateInspectorStatus(st);
        }
        if (lockedCount === 1) {
          this.unlockBadge("first_lock");
          this.triggerConceptOnce("laplace_resonance");
        }
        if (lockedCount === PLANETS.length) {
          this.unlockBadge("resonance_architect");
        }
        this.checkSystemMastery();
        this.syncHud();
        this.persistNow();
      });
      this.scene.bus.on("planetTension", (_id, _msg) => {
        this.sound.playGravityNudge();
        this.syncHud();
      });
      this.scene.bus.on("planetSelected", (id) => {
        this.selectedPlanet = id;
        const p = PLANETS.find((x) => x.id === id);
        const st = this.scene.getPlanetStates().get(id);
        if (!p || !st) return;
        this.sound.playJwstScan();
        this.ui.openInspector(p, st);
        this.triggerConceptOnce("infrared_spectroscopy");
        if (p.habClass === "temperate_terminator") {
          this.triggerConceptOnce("terminator_zone");
        }
        if (id === "e" || id === "d" || id === "f" || id === "g") {
          this.triggerConceptOnce("habitable_zone");
        }
        this.syncHud();
      });
      this.scene.bus.on("resonancePulse", () => {
        this.sound.playResonancePulse();
      });
      this.scene.bus.on("stateChanged", () => {
        this.syncHud();
      });
    }
    wireUiEvents() {
      this.ui.bus.on("startMission", (continueSaved) => {
        this.sound.unlockAndStartBgm();
        this.sound.playUiClick();
        if (continueSaved) {
          this.score = this.savedProgress.score;
          this.seenConcepts = new Set(this.savedProgress.seenConcepts);
          this.unlockedBadges = new Set(this.savedProgress.unlockedBadges);
          this.tutorialDone = this.savedProgress.tutorialDone;
          this.planetariumUnlocked = this.savedProgress.planetariumUnlocked;
          this.scene.resetPlanetStates();
          this.scene.hydrateFromSave(
            this.savedProgress.lockedIds,
            this.savedProgress.evaluatedIds
          );
        } else {
          this.score = 0;
          this.seenConcepts.clear();
          this.unlockedBadges.clear();
          this.tutorialDone = false;
          this.planetariumUnlocked = false;
          this.scene.resetPlanetStates();
        }
        this.screen = "playing";
        this.scene.setScreenMode("playing");
        this.ui.setScreen("playing");
        this.ui.updateBadgesModal(Array.from(this.unlockedBadges));
        if (!this.tutorialDone) {
          this.tutorialActive = true;
          this.tutorialStep = 0;
          this.ui.showTutorialStep(0);
        } else {
          this.tutorialActive = false;
          this.ui.hideTutorial();
        }
        this.syncHud();
      });
      this.ui.bus.on("setToolMode", (mode) => {
        this.toolMode = mode;
        this.scene.setToolMode(mode);
        this.syncHud();
      });
      this.ui.bus.on("closeInspector", () => {
        this.selectedPlanet = null;
        this.scene.setSelectedPlanet(null);
        this.ui.closeInspector();
        this.syncHud();
      });
      this.ui.bus.on("evaluatePlanet", (id, choice) => {
        this.handleEvaluatePlanet(id, choice);
      });
      this.ui.bus.on("toggleMute", () => {
        this.sound.toggleMute();
        this.syncHud();
      });
      this.ui.bus.on("openPlanetarium", () => {
        if (!this.planetariumUnlocked) return;
        this.enterPlanetarium("orrery");
      });
      this.ui.bus.on("exitPlanetarium", () => {
        this.screen = "playing";
        this.scene.setScreenMode("playing");
        this.ui.setScreen("playing");
        this.syncHud();
      });
      this.ui.bus.on("setPlanetariumView", (view) => {
        this.planetariumView = view;
        this.ui.setPlanetariumView(view);
        this.syncHud();
      });
      this.ui.bus.on("setTimeScale", (scale) => {
        this.scene.setTimeScale(scale);
      });
      this.ui.bus.on("setMercuryCompare", (show) => {
        this.scene.setMercuryCompare(show);
      });
      this.ui.bus.on("tutorialNext", () => {
        if (this.tutorialStep < TUTORIAL_STEPS.length - 1) {
          this.tutorialStep++;
          this.ui.showTutorialStep(this.tutorialStep);
        } else {
          this.finishTutorial();
        }
        this.syncHud();
      });
      this.ui.bus.on("tutorialSkip", () => {
        this.finishTutorial();
        this.syncHud();
      });
      this.ui.bus.on("tutorialReopen", () => {
        this.tutorialActive = true;
        this.tutorialStep = 0;
        this.ui.showTutorialStep(0);
        this.syncHud();
      });
      this.ui.bus.on("dismissConcept", () => {
        this.conceptOpen = false;
        this.flushConceptQueue();
      });
      this.ui.bus.on("uiClick", () => {
        this.sound.playUiClick();
      });
    }
    finishTutorial() {
      this.tutorialActive = false;
      this.tutorialDone = true;
      this.ui.hideTutorial();
      this.triggerConceptOnce("red_dwarf");
      this.persistNow();
    }
    handleEvaluatePlanet(id, choice) {
      const p = PLANETS.find((x) => x.id === id);
      const st = this.scene.getPlanetStates().get(id);
      if (!p || !st || st.evaluated) return false;
      if (choice === p.habClass) {
        this.sound.playEvalSuccess();
        this.scene.markEvaluated(id, choice);
        this.score += 150;
        this.ui.updateInspectorStatus(st);
        this.ui.showEvalFeedback(
          true,
          `\u2713 Correct! +150 pts \u2014 ${p.surfaceSummary}`
        );
        this.ui.showToast(`\u223F ${p.name} logged! (+150 Research Score)`);
        this.triggerConceptOnce("tidal_locking");
        const evalCount = this.scene.getEvaluatedCount();
        if (evalCount >= 3) {
          this.unlockBadge("jwst_analyst");
        }
        const tempIds = ["d", "e", "f", "g"];
        const allTempDone = tempIds.every(
          (tid) => this.scene.getPlanetStates().get(tid)?.evaluated
        );
        if (allTempDone) {
          this.unlockBadge("terminator_cartographer");
        }
        this.checkSystemMastery();
        this.syncHud();
        this.persistNow();
        return true;
      } else {
        this.sound.playEvalHint();
        this.ui.showEvalFeedback(false, `Not quite \u2014 ${p.hintIfWrong}`);
        return false;
      }
    }
    unlockBadge(id) {
      if (this.unlockedBadges.has(id)) return;
      this.unlockedBadges.add(id);
      const badge = BADGES.find((b) => b.id === id);
      if (badge) {
        this.score += badge.pointsBonus;
        this.sound.playBadgeUnlock();
        this.ui.showToast(`\u2605 Badge Unlocked: ${badge.title} (+${badge.pointsBonus} pts)`);
      }
      this.ui.updateBadgesModal(Array.from(this.unlockedBadges));
    }
    checkSystemMastery() {
      if (this.planetariumUnlocked) return;
      const locked = this.scene.getLockedCount();
      const evaluated = this.scene.getEvaluatedCount();
      if (locked === PLANETS.length && evaluated === PLANETS.length) {
        this.planetariumUnlocked = true;
        this.unlockBadge("system_master");
        this.triggerConceptOnce("system_mastery");
        this.persistNow();
      }
    }
    enterPlanetarium(view) {
      this.screen = "planetarium";
      this.planetariumView = view;
      this.selectedPlanet = null;
      this.scene.setSelectedPlanet(null);
      this.scene.setScreenMode("planetarium");
      this.ui.setScreen("planetarium");
      this.ui.setPlanetariumView(view);
      this.syncHud();
    }
    triggerConceptOnce(id) {
      if (this.seenConcepts.has(id)) return;
      this.seenConcepts.add(id);
      this.conceptQueue.push(id);
      this.flushConceptQueue();
    }
    flushConceptQueue() {
      if (this.conceptOpen || this.tutorialActive || this.conceptQueue.length === 0) return;
      const next = this.conceptQueue.shift();
      if (!next) return;
      this.conceptOpen = true;
      this.ui.showConceptPopup(next);
    }
    syncHud() {
      const stability = this.scene ? this.scene.getResonanceStability() : 0;
      const lockedCount = this.scene ? this.scene.getLockedCount() : 0;
      const evaluatedCount = this.scene ? this.scene.getEvaluatedCount() : 0;
      this.ui.updateHud({
        score: this.score,
        stability,
        lockedCount,
        evaluatedCount,
        badgeCount: this.unlockedBadges.size,
        planetariumUnlocked: this.planetariumUnlocked,
        toolMode: this.toolMode,
        muted: this.sound.isMuted()
      });
      if (window.game) {
        window.game.state = {
          screen: this.screen,
          score: this.score,
          lives: 7,
          resonanceStability: stability,
          lockedCount,
          evaluatedCount,
          selectedPlanet: this.selectedPlanet,
          toolMode: this.toolMode,
          planetariumUnlocked: this.planetariumUnlocked,
          planetariumView: this.planetariumView,
          tutorialStep: this.tutorialStep,
          tutorialActive: this.tutorialActive,
          player: this.scene ? this.scene.getCenter() : { x: 0, y: 0 }
        };
      }
    }
    registerWindowHandle() {
      window.game = {
        state: {
          screen: this.screen,
          score: 0,
          lives: 7,
          resonanceStability: 0,
          lockedCount: 0,
          evaluatedCount: 0,
          selectedPlanet: null,
          toolMode: "drag",
          planetariumUnlocked: false,
          planetariumView: "orrery",
          tutorialStep: 0,
          tutorialActive: false,
          player: { x: 0, y: 0 }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.scene.stepSimulation(dt);
            this.ui.tick(dt);
          }
          this.syncHud();
        },
        pause: () => {
          this.scene.setPaused(true);
        },
        resume: () => {
          this.scene.setPaused(false);
        },
        lockPlanetForTest: (id) => {
          this.scene.lockPlanet(id);
        },
        selectPlanetForTest: (id) => {
          this.selectedPlanet = id;
          const p = PLANETS.find((x) => x.id === id);
          const st = this.scene.getPlanetStates().get(id);
          if (p && st) {
            this.scene.setSelectedPlanet(id);
            this.ui.openInspector(p, st);
            this.syncHud();
          }
        },
        evaluatePlanetForTest: (id, choice) => {
          return this.handleEvaluatePlanet(id, choice);
        },
        openPlanetariumForTest: (view = "orrery") => {
          this.planetariumUnlocked = true;
          this.enterPlanetarium(view);
        }
      };
    }
  };
  var controller = new TrappistGameController();
  void controller.boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXo4a2FGUS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9kYXRhL3RyYXBwaXN0RGF0YS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby9Tb3VuZEVuZ2luZS50cyIsICIuLi9zcmMvc2NlbmVzL09yYml0YWxTY2VuZS50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy91aS9VSU1hbmFnZXIudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBCQURHRVMsIFBMQU5FVFMsIFRVVE9SSUFMX1NURVBTIH0gZnJvbSAnLi9kYXRhL3RyYXBwaXN0RGF0YSc7XG5pbXBvcnQgeyBTb3VuZEVuZ2luZSB9IGZyb20gJy4vYXVkaW8vU291bmRFbmdpbmUnO1xuaW1wb3J0IHsgT3JiaXRhbFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvT3JiaXRhbFNjZW5lJztcbmltcG9ydCB7IFVJTWFuYWdlciB9IGZyb20gJy4vdWkvVUlNYW5hZ2VyJztcbmltcG9ydCB0eXBlIHtcbiAgQmFkZ2VJZCxcbiAgQ29uY2VwdElkLFxuICBHYW1lU2F2ZVN0YXRlLFxuICBHYW1lU2NyZWVuLFxuICBIYWJpdGFiaWxpdHlDbGFzcyxcbiAgUGxhbmV0SWQsXG4gIFBsYW5ldGFyaXVtVmlldyxcbiAgVG9vbE1vZGUsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICd0cmFwcGlzdDFfc2F2ZV92MSc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogR2FtZVNhdmVTdGF0ZSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgc2NvcmU6IDAsXG4gIGxvY2tlZElkczogW10sXG4gIGV2YWx1YXRlZElkczogW10sXG4gIHNlZW5Db25jZXB0czogW10sXG4gIHVubG9ja2VkQmFkZ2VzOiBbXSxcbiAgdHV0b3JpYWxEb25lOiBmYWxzZSxcbiAgcGxhbmV0YXJpdW1VbmxvY2tlZDogZmFsc2UsXG59O1xuXG5mdW5jdGlvbiBtZXJnZVNhdmUocmF3OiB1bmtub3duKTogR2FtZVNhdmVTdGF0ZSB7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSByZXR1cm4gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIGNvbnN0IG9iaiA9IHJhdyBhcyBQYXJ0aWFsPEdhbWVTYXZlU3RhdGU+O1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgc2NvcmU6IE51bWJlci5pc0Zpbml0ZShvYmouc2NvcmUpID8gTnVtYmVyKG9iai5zY29yZSkgOiAwLFxuICAgIGxvY2tlZElkczogQXJyYXkuaXNBcnJheShvYmoubG9ja2VkSWRzKSA/IChvYmoubG9ja2VkSWRzIGFzIFBsYW5ldElkW10pIDogW10sXG4gICAgZXZhbHVhdGVkSWRzOiBBcnJheS5pc0FycmF5KG9iai5ldmFsdWF0ZWRJZHMpID8gKG9iai5ldmFsdWF0ZWRJZHMgYXMgUGxhbmV0SWRbXSkgOiBbXSxcbiAgICBzZWVuQ29uY2VwdHM6IEFycmF5LmlzQXJyYXkob2JqLnNlZW5Db25jZXB0cykgPyAob2JqLnNlZW5Db25jZXB0cyBhcyBDb25jZXB0SWRbXSkgOiBbXSxcbiAgICB1bmxvY2tlZEJhZGdlczogQXJyYXkuaXNBcnJheShvYmoudW5sb2NrZWRCYWRnZXMpID8gKG9iai51bmxvY2tlZEJhZGdlcyBhcyBCYWRnZUlkW10pIDogW10sXG4gICAgdHV0b3JpYWxEb25lOiBCb29sZWFuKG9iai50dXRvcmlhbERvbmUpLFxuICAgIHBsYW5ldGFyaXVtVW5sb2NrZWQ6IEJvb2xlYW4ob2JqLnBsYW5ldGFyaXVtVW5sb2NrZWQpLFxuICB9O1xufVxuXG5jbGFzcyBUcmFwcGlzdEdhbWVDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBzb3VuZCA9IG5ldyBTb3VuZEVuZ2luZSgpO1xuICBwcml2YXRlIHVpID0gbmV3IFVJTWFuYWdlcigpO1xuICBwcml2YXRlIHNjZW5lITogT3JiaXRhbFNjZW5lO1xuICBwcml2YXRlIHBoYXNlckdhbWUhOiBQaGFzZXIuR2FtZTtcblxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgdG9vbE1vZGU6IFRvb2xNb2RlID0gJ2RyYWcnO1xuICBwcml2YXRlIHBsYW5ldGFyaXVtVmlldzogUGxhbmV0YXJpdW1WaWV3ID0gJ29ycmVyeSc7XG4gIHByaXZhdGUgc2VsZWN0ZWRQbGFuZXQ6IFBsYW5ldElkIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgc2VlbkNvbmNlcHRzID0gbmV3IFNldDxDb25jZXB0SWQ+KCk7XG4gIHByaXZhdGUgdW5sb2NrZWRCYWRnZXMgPSBuZXcgU2V0PEJhZGdlSWQ+KCk7XG4gIHByaXZhdGUgdHV0b3JpYWxEb25lID0gZmFsc2U7XG4gIHByaXZhdGUgdHV0b3JpYWxBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSB0dXRvcmlhbFN0ZXAgPSAwO1xuICBwcml2YXRlIHBsYW5ldGFyaXVtVW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzYXZlZFByb2dyZXNzOiBHYW1lU2F2ZVN0YXRlID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIHByaXZhdGUgY29uY2VwdFF1ZXVlOiBDb25jZXB0SWRbXSA9IFtdO1xuICBwcml2YXRlIGNvbmNlcHRPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuICBwcml2YXRlIGxhc3RUaWNrTXMgPSBwZXJmb3JtYW5jZS5ub3coKTtcblxuICBhc3luYyBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5LmNhdGNoKCgpID0+IHVuZGVmaW5lZCk7XG4gICAgfVxuXG4gICAgY29uc3QgW2xvYWRlZFNhdmVdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuICAgICAgbG9hZFN0YXRlPEdhbWVTYXZlU3RhdGUgfCBudWxsPihTQVZFX0tFWSwgbnVsbCksXG4gICAgICB0aGlzLnNvdW5kLmluaXQoKSxcbiAgICBdKTtcblxuICAgIHRoaXMuc2F2ZWRQcm9ncmVzcyA9IG1lcmdlU2F2ZShsb2FkZWRTYXZlKTtcbiAgICBjb25zdCBoYXNQcm9ncmVzcyA9XG4gICAgICB0aGlzLnNhdmVkUHJvZ3Jlc3MubG9ja2VkSWRzLmxlbmd0aCA+IDAgfHwgdGhpcy5zYXZlZFByb2dyZXNzLmV2YWx1YXRlZElkcy5sZW5ndGggPiAwO1xuXG4gICAgdGhpcy5zY2VuZSA9IG5ldyBPcmJpdGFsU2NlbmUoKTtcbiAgICB0aGlzLnBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICAgIGJhY2tncm91bmRDb2xvcjogJyMwOTA2MGUnLFxuICAgICAgc2NhbGU6IHtcbiAgICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICAgIH0sXG4gICAgICByZW5kZXI6IHtcbiAgICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICB9LFxuICAgICAgc2NlbmU6IFt0aGlzLnNjZW5lXSxcbiAgICB9KTtcblxuICAgIHRoaXMucGhhc2VyR2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXYpID0+IHtcbiAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLndpcmVTY2VuZUV2ZW50cygpO1xuICAgIHRoaXMud2lyZVVpRXZlbnRzKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuXG4gICAgdGhpcy5zY2VuZS5idXMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgICB0aGlzLnVpLnNldFRpdGxlUmVhZHkoaGFzUHJvZ3Jlc3MpO1xuICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgfSk7XG5cbiAgICByZWdpc3RlckF1dG9TYXZlKCgpID0+IHRoaXMuYnVpbGRTYXZlU25hcHNob3QoKSwge1xuICAgICAgaW50ZXJ2YWxNczogMTIwMDAsXG4gICAgICBrZXk6IFNBVkVfS0VZLFxuICAgIH0pO1xuXG4gICAgdGhpcy5zdGFydFVpTG9vcCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydFVpTG9vcCgpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwID0gKG5vdzogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAsIChub3cgLSB0aGlzLmxhc3RUaWNrTXMpIC8gMTAwMCkpO1xuICAgICAgdGhpcy5sYXN0VGlja01zID0gbm93O1xuICAgICAgdGhpcy51aS50aWNrKGR0KTtcbiAgICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoc3RlcCk7XG4gICAgfTtcbiAgICB0aGlzLmxhc3RUaWNrTXMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHN0ZXApO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFNhdmVTbmFwc2hvdCgpOiBHYW1lU2F2ZVN0YXRlIHtcbiAgICBjb25zdCBsb2NrZWRJZHM6IFBsYW5ldElkW10gPSBbXTtcbiAgICBjb25zdCBldmFsdWF0ZWRJZHM6IFBsYW5ldElkW10gPSBbXTtcbiAgICB0aGlzLnNjZW5lPy5nZXRQbGFuZXRTdGF0ZXMoKS5mb3JFYWNoKChzdCwgaWQpID0+IHtcbiAgICAgIGlmIChzdC5sb2NrZWQpIGxvY2tlZElkcy5wdXNoKGlkKTtcbiAgICAgIGlmIChzdC5ldmFsdWF0ZWQpIGV2YWx1YXRlZElkcy5wdXNoKGlkKTtcbiAgICB9KTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbG9ja2VkSWRzLFxuICAgICAgZXZhbHVhdGVkSWRzLFxuICAgICAgc2VlbkNvbmNlcHRzOiBBcnJheS5mcm9tKHRoaXMuc2VlbkNvbmNlcHRzKSxcbiAgICAgIHVubG9ja2VkQmFkZ2VzOiBBcnJheS5mcm9tKHRoaXMudW5sb2NrZWRCYWRnZXMpLFxuICAgICAgdHV0b3JpYWxEb25lOiB0aGlzLnR1dG9yaWFsRG9uZSxcbiAgICAgIHBsYW5ldGFyaXVtVW5sb2NrZWQ6IHRoaXMucGxhbmV0YXJpdW1VbmxvY2tlZCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBwZXJzaXN0Tm93KCk6IHZvaWQge1xuICAgIHZvaWQgc2F2ZVN0YXRlKFNBVkVfS0VZLCB0aGlzLmJ1aWxkU2F2ZVNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSB3aXJlU2NlbmVFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5zY2VuZS5idXMub24oJ3BsYW5ldExvY2tlZCcsIChpZCwgbG9ja2VkQ291bnQpID0+IHtcbiAgICAgIGNvbnN0IHAgPSBQTEFORVRTLmZpbmQoKHgpID0+IHguaWQgPT09IGlkKTtcbiAgICAgIGlmICghcCkgcmV0dXJuO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5T3JiaXRMb2NrKHAuc2xvdEluZGV4KTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMTAwO1xuICAgICAgdGhpcy51aS5zaG93VG9hc3QoYFx1MjVDRSAke3AubmFtZX0gbG9ja2VkIGludG8gJHtwLmFkamFjZW50UmF0aW99IHJlc29uYW5jZSEgKCsxMDAgcHRzKWApO1xuXG4gICAgICBpZiAodGhpcy5zZWxlY3RlZFBsYW5ldCA9PT0gaWQpIHtcbiAgICAgICAgY29uc3Qgc3QgPSB0aGlzLnNjZW5lLmdldFBsYW5ldFN0YXRlcygpLmdldChpZCk7XG4gICAgICAgIGlmIChzdCkgdGhpcy51aS51cGRhdGVJbnNwZWN0b3JTdGF0dXMoc3QpO1xuICAgICAgfVxuXG4gICAgICBpZiAobG9ja2VkQ291bnQgPT09IDEpIHtcbiAgICAgICAgdGhpcy51bmxvY2tCYWRnZSgnZmlyc3RfbG9jaycpO1xuICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgnbGFwbGFjZV9yZXNvbmFuY2UnKTtcbiAgICAgIH1cbiAgICAgIGlmIChsb2NrZWRDb3VudCA9PT0gUExBTkVUUy5sZW5ndGgpIHtcbiAgICAgICAgdGhpcy51bmxvY2tCYWRnZSgncmVzb25hbmNlX2FyY2hpdGVjdCcpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmNoZWNrU3lzdGVtTWFzdGVyeSgpO1xuICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgICB0aGlzLnBlcnNpc3ROb3coKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2NlbmUuYnVzLm9uKCdwbGFuZXRUZW5zaW9uJywgKF9pZCwgX21zZykgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5R3Jhdml0eU51ZGdlKCk7XG4gICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2NlbmUuYnVzLm9uKCdwbGFuZXRTZWxlY3RlZCcsIChpZCkgPT4ge1xuICAgICAgdGhpcy5zZWxlY3RlZFBsYW5ldCA9IGlkO1xuICAgICAgY29uc3QgcCA9IFBMQU5FVFMuZmluZCgoeCkgPT4geC5pZCA9PT0gaWQpO1xuICAgICAgY29uc3Qgc3QgPSB0aGlzLnNjZW5lLmdldFBsYW5ldFN0YXRlcygpLmdldChpZCk7XG4gICAgICBpZiAoIXAgfHwgIXN0KSByZXR1cm47XG5cbiAgICAgIHRoaXMuc291bmQucGxheUp3c3RTY2FuKCk7XG4gICAgICB0aGlzLnVpLm9wZW5JbnNwZWN0b3IocCwgc3QpO1xuXG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgnaW5mcmFyZWRfc3BlY3Ryb3Njb3B5Jyk7XG4gICAgICBpZiAocC5oYWJDbGFzcyA9PT0gJ3RlbXBlcmF0ZV90ZXJtaW5hdG9yJykge1xuICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgndGVybWluYXRvcl96b25lJyk7XG4gICAgICB9XG4gICAgICBpZiAoaWQgPT09ICdlJyB8fCBpZCA9PT0gJ2QnIHx8IGlkID09PSAnZicgfHwgaWQgPT09ICdnJykge1xuICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSgnaGFiaXRhYmxlX3pvbmUnKTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNjZW5lLmJ1cy5vbigncmVzb25hbmNlUHVsc2UnLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlSZXNvbmFuY2VQdWxzZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zY2VuZS5idXMub24oJ3N0YXRlQ2hhbmdlZCcsICgpID0+IHtcbiAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB3aXJlVWlFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy51aS5idXMub24oJ3N0YXJ0TWlzc2lvbicsIChjb250aW51ZVNhdmVkKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlVaUNsaWNrKCk7XG5cbiAgICAgIGlmIChjb250aW51ZVNhdmVkKSB7XG4gICAgICAgIHRoaXMuc2NvcmUgPSB0aGlzLnNhdmVkUHJvZ3Jlc3Muc2NvcmU7XG4gICAgICAgIHRoaXMuc2VlbkNvbmNlcHRzID0gbmV3IFNldCh0aGlzLnNhdmVkUHJvZ3Jlc3Muc2VlbkNvbmNlcHRzKTtcbiAgICAgICAgdGhpcy51bmxvY2tlZEJhZGdlcyA9IG5ldyBTZXQodGhpcy5zYXZlZFByb2dyZXNzLnVubG9ja2VkQmFkZ2VzKTtcbiAgICAgICAgdGhpcy50dXRvcmlhbERvbmUgPSB0aGlzLnNhdmVkUHJvZ3Jlc3MudHV0b3JpYWxEb25lO1xuICAgICAgICB0aGlzLnBsYW5ldGFyaXVtVW5sb2NrZWQgPSB0aGlzLnNhdmVkUHJvZ3Jlc3MucGxhbmV0YXJpdW1VbmxvY2tlZDtcbiAgICAgICAgdGhpcy5zY2VuZS5yZXNldFBsYW5ldFN0YXRlcygpO1xuICAgICAgICB0aGlzLnNjZW5lLmh5ZHJhdGVGcm9tU2F2ZShcbiAgICAgICAgICB0aGlzLnNhdmVkUHJvZ3Jlc3MubG9ja2VkSWRzLFxuICAgICAgICAgIHRoaXMuc2F2ZWRQcm9ncmVzcy5ldmFsdWF0ZWRJZHMsXG4gICAgICAgICk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNjb3JlID0gMDtcbiAgICAgICAgdGhpcy5zZWVuQ29uY2VwdHMuY2xlYXIoKTtcbiAgICAgICAgdGhpcy51bmxvY2tlZEJhZGdlcy5jbGVhcigpO1xuICAgICAgICB0aGlzLnR1dG9yaWFsRG9uZSA9IGZhbHNlO1xuICAgICAgICB0aGlzLnBsYW5ldGFyaXVtVW5sb2NrZWQgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5zY2VuZS5yZXNldFBsYW5ldFN0YXRlcygpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMuc2NlbmUuc2V0U2NyZWVuTW9kZSgncGxheWluZycpO1xuICAgICAgdGhpcy51aS5zZXRTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgICAgIHRoaXMudWkudXBkYXRlQmFkZ2VzTW9kYWwoQXJyYXkuZnJvbSh0aGlzLnVubG9ja2VkQmFkZ2VzKSk7XG5cbiAgICAgIGlmICghdGhpcy50dXRvcmlhbERvbmUpIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbEFjdGl2ZSA9IHRydWU7XG4gICAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICAgICAgdGhpcy51aS5zaG93VHV0b3JpYWxTdGVwKDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICB0aGlzLnVpLmhpZGVUdXRvcmlhbCgpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMudWkuYnVzLm9uKCdzZXRUb29sTW9kZScsIChtb2RlKSA9PiB7XG4gICAgICB0aGlzLnRvb2xNb2RlID0gbW9kZTtcbiAgICAgIHRoaXMuc2NlbmUuc2V0VG9vbE1vZGUobW9kZSk7XG4gICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMudWkuYnVzLm9uKCdjbG9zZUluc3BlY3RvcicsICgpID0+IHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRQbGFuZXQgPSBudWxsO1xuICAgICAgdGhpcy5zY2VuZS5zZXRTZWxlY3RlZFBsYW5ldChudWxsKTtcbiAgICAgIHRoaXMudWkuY2xvc2VJbnNwZWN0b3IoKTtcbiAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy51aS5idXMub24oJ2V2YWx1YXRlUGxhbmV0JywgKGlkLCBjaG9pY2UpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlRXZhbHVhdGVQbGFuZXQoaWQsIGNob2ljZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpLmJ1cy5vbigndG9nZ2xlTXV0ZScsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpLmJ1cy5vbignb3BlblBsYW5ldGFyaXVtJywgKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnBsYW5ldGFyaXVtVW5sb2NrZWQpIHJldHVybjtcbiAgICAgIHRoaXMuZW50ZXJQbGFuZXRhcml1bSgnb3JyZXJ5Jyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpLmJ1cy5vbignZXhpdFBsYW5ldGFyaXVtJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLnNjZW5lLnNldFNjcmVlbk1vZGUoJ3BsYXlpbmcnKTtcbiAgICAgIHRoaXMudWkuc2V0U2NyZWVuKCdwbGF5aW5nJyk7XG4gICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMudWkuYnVzLm9uKCdzZXRQbGFuZXRhcml1bVZpZXcnLCAodmlldykgPT4ge1xuICAgICAgdGhpcy5wbGFuZXRhcml1bVZpZXcgPSB2aWV3O1xuICAgICAgdGhpcy51aS5zZXRQbGFuZXRhcml1bVZpZXcodmlldyk7XG4gICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMudWkuYnVzLm9uKCdzZXRUaW1lU2NhbGUnLCAoc2NhbGUpID0+IHtcbiAgICAgIHRoaXMuc2NlbmUuc2V0VGltZVNjYWxlKHNjYWxlKTtcbiAgICB9KTtcblxuICAgIHRoaXMudWkuYnVzLm9uKCdzZXRNZXJjdXJ5Q29tcGFyZScsIChzaG93KSA9PiB7XG4gICAgICB0aGlzLnNjZW5lLnNldE1lcmN1cnlDb21wYXJlKHNob3cpO1xuICAgIH0pO1xuXG4gICAgdGhpcy51aS5idXMub24oJ3R1dG9yaWFsTmV4dCcsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA8IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbFN0ZXArKztcbiAgICAgICAgdGhpcy51aS5zaG93VHV0b3JpYWxTdGVwKHRoaXMudHV0b3JpYWxTdGVwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZmluaXNoVHV0b3JpYWwoKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy51aS5idXMub24oJ3R1dG9yaWFsU2tpcCcsICgpID0+IHtcbiAgICAgIHRoaXMuZmluaXNoVHV0b3JpYWwoKTtcbiAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy51aS5idXMub24oJ3R1dG9yaWFsUmVvcGVuJywgKCkgPT4ge1xuICAgICAgdGhpcy50dXRvcmlhbEFjdGl2ZSA9IHRydWU7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgICB0aGlzLnVpLnNob3dUdXRvcmlhbFN0ZXAoMCk7XG4gICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMudWkuYnVzLm9uKCdkaXNtaXNzQ29uY2VwdCcsICgpID0+IHtcbiAgICAgIHRoaXMuY29uY2VwdE9wZW4gPSBmYWxzZTtcbiAgICAgIHRoaXMuZmx1c2hDb25jZXB0UXVldWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMudWkuYnVzLm9uKCd1aUNsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5VWlDbGljaygpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy50dXRvcmlhbERvbmUgPSB0cnVlO1xuICAgIHRoaXMudWkuaGlkZVR1dG9yaWFsKCk7XG4gICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ3JlZF9kd2FyZicpO1xuICAgIHRoaXMucGVyc2lzdE5vdygpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVFdmFsdWF0ZVBsYW5ldChpZDogUGxhbmV0SWQsIGNob2ljZTogSGFiaXRhYmlsaXR5Q2xhc3MpOiBib29sZWFuIHtcbiAgICBjb25zdCBwID0gUExBTkVUUy5maW5kKCh4KSA9PiB4LmlkID09PSBpZCk7XG4gICAgY29uc3Qgc3QgPSB0aGlzLnNjZW5lLmdldFBsYW5ldFN0YXRlcygpLmdldChpZCk7XG4gICAgaWYgKCFwIHx8ICFzdCB8fCBzdC5ldmFsdWF0ZWQpIHJldHVybiBmYWxzZTtcblxuICAgIGlmIChjaG9pY2UgPT09IHAuaGFiQ2xhc3MpIHtcbiAgICAgIHRoaXMuc291bmQucGxheUV2YWxTdWNjZXNzKCk7XG4gICAgICB0aGlzLnNjZW5lLm1hcmtFdmFsdWF0ZWQoaWQsIGNob2ljZSk7XG4gICAgICB0aGlzLnNjb3JlICs9IDE1MDtcbiAgICAgIHRoaXMudWkudXBkYXRlSW5zcGVjdG9yU3RhdHVzKHN0KTtcbiAgICAgIHRoaXMudWkuc2hvd0V2YWxGZWVkYmFjayhcbiAgICAgICAgdHJ1ZSxcbiAgICAgICAgYFx1MjcxMyBDb3JyZWN0ISArMTUwIHB0cyBcdTIwMTQgJHtwLnN1cmZhY2VTdW1tYXJ5fWAsXG4gICAgICApO1xuICAgICAgdGhpcy51aS5zaG93VG9hc3QoYFx1MjIzRiAke3AubmFtZX0gbG9nZ2VkISAoKzE1MCBSZXNlYXJjaCBTY29yZSlgKTtcblxuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ3RpZGFsX2xvY2tpbmcnKTtcblxuICAgICAgY29uc3QgZXZhbENvdW50ID0gdGhpcy5zY2VuZS5nZXRFdmFsdWF0ZWRDb3VudCgpO1xuICAgICAgaWYgKGV2YWxDb3VudCA+PSAzKSB7XG4gICAgICAgIHRoaXMudW5sb2NrQmFkZ2UoJ2p3c3RfYW5hbHlzdCcpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCB0ZW1wSWRzOiBQbGFuZXRJZFtdID0gWydkJywgJ2UnLCAnZicsICdnJ107XG4gICAgICBjb25zdCBhbGxUZW1wRG9uZSA9IHRlbXBJZHMuZXZlcnkoXG4gICAgICAgICh0aWQpID0+IHRoaXMuc2NlbmUuZ2V0UGxhbmV0U3RhdGVzKCkuZ2V0KHRpZCk/LmV2YWx1YXRlZCxcbiAgICAgICk7XG4gICAgICBpZiAoYWxsVGVtcERvbmUpIHtcbiAgICAgICAgdGhpcy51bmxvY2tCYWRnZSgndGVybWluYXRvcl9jYXJ0b2dyYXBoZXInKTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5jaGVja1N5c3RlbU1hc3RlcnkoKTtcbiAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgICAgdGhpcy5wZXJzaXN0Tm93KCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5RXZhbEhpbnQoKTtcbiAgICAgIHRoaXMudWkuc2hvd0V2YWxGZWVkYmFjayhmYWxzZSwgYE5vdCBxdWl0ZSBcdTIwMTQgJHtwLmhpbnRJZldyb25nfWApO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdW5sb2NrQmFkZ2UoaWQ6IEJhZGdlSWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy51bmxvY2tlZEJhZGdlcy5oYXMoaWQpKSByZXR1cm47XG4gICAgdGhpcy51bmxvY2tlZEJhZGdlcy5hZGQoaWQpO1xuICAgIGNvbnN0IGJhZGdlID0gQkFER0VTLmZpbmQoKGIpID0+IGIuaWQgPT09IGlkKTtcbiAgICBpZiAoYmFkZ2UpIHtcbiAgICAgIHRoaXMuc2NvcmUgKz0gYmFkZ2UucG9pbnRzQm9udXM7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlCYWRnZVVubG9jaygpO1xuICAgICAgdGhpcy51aS5zaG93VG9hc3QoYFx1MjYwNSBCYWRnZSBVbmxvY2tlZDogJHtiYWRnZS50aXRsZX0gKCske2JhZGdlLnBvaW50c0JvbnVzfSBwdHMpYCk7XG4gICAgfVxuICAgIHRoaXMudWkudXBkYXRlQmFkZ2VzTW9kYWwoQXJyYXkuZnJvbSh0aGlzLnVubG9ja2VkQmFkZ2VzKSk7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrU3lzdGVtTWFzdGVyeSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wbGFuZXRhcml1bVVubG9ja2VkKSByZXR1cm47XG4gICAgY29uc3QgbG9ja2VkID0gdGhpcy5zY2VuZS5nZXRMb2NrZWRDb3VudCgpO1xuICAgIGNvbnN0IGV2YWx1YXRlZCA9IHRoaXMuc2NlbmUuZ2V0RXZhbHVhdGVkQ291bnQoKTtcbiAgICBpZiAobG9ja2VkID09PSBQTEFORVRTLmxlbmd0aCAmJiBldmFsdWF0ZWQgPT09IFBMQU5FVFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnBsYW5ldGFyaXVtVW5sb2NrZWQgPSB0cnVlO1xuICAgICAgdGhpcy51bmxvY2tCYWRnZSgnc3lzdGVtX21hc3RlcicpO1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ3N5c3RlbV9tYXN0ZXJ5Jyk7XG4gICAgICB0aGlzLnBlcnNpc3ROb3coKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGVudGVyUGxhbmV0YXJpdW0odmlldzogUGxhbmV0YXJpdW1WaWV3KTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxhbmV0YXJpdW0nO1xuICAgIHRoaXMucGxhbmV0YXJpdW1WaWV3ID0gdmlldztcbiAgICB0aGlzLnNlbGVjdGVkUGxhbmV0ID0gbnVsbDtcbiAgICB0aGlzLnNjZW5lLnNldFNlbGVjdGVkUGxhbmV0KG51bGwpO1xuICAgIHRoaXMuc2NlbmUuc2V0U2NyZWVuTW9kZSgncGxhbmV0YXJpdW0nKTtcbiAgICB0aGlzLnVpLnNldFNjcmVlbigncGxhbmV0YXJpdW0nKTtcbiAgICB0aGlzLnVpLnNldFBsYW5ldGFyaXVtVmlldyh2aWV3KTtcbiAgICB0aGlzLnN5bmNIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckNvbmNlcHRPbmNlKGlkOiBDb25jZXB0SWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zZWVuQ29uY2VwdHMuaGFzKGlkKSkgcmV0dXJuO1xuICAgIHRoaXMuc2VlbkNvbmNlcHRzLmFkZChpZCk7XG4gICAgdGhpcy5jb25jZXB0UXVldWUucHVzaChpZCk7XG4gICAgdGhpcy5mbHVzaENvbmNlcHRRdWV1ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBmbHVzaENvbmNlcHRRdWV1ZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5jb25jZXB0T3BlbiB8fCB0aGlzLnR1dG9yaWFsQWN0aXZlIHx8IHRoaXMuY29uY2VwdFF1ZXVlLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIGNvbnN0IG5leHQgPSB0aGlzLmNvbmNlcHRRdWV1ZS5zaGlmdCgpO1xuICAgIGlmICghbmV4dCkgcmV0dXJuO1xuICAgIHRoaXMuY29uY2VwdE9wZW4gPSB0cnVlO1xuICAgIHRoaXMudWkuc2hvd0NvbmNlcHRQb3B1cChuZXh0KTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0h1ZCgpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFiaWxpdHkgPSB0aGlzLnNjZW5lID8gdGhpcy5zY2VuZS5nZXRSZXNvbmFuY2VTdGFiaWxpdHkoKSA6IDA7XG4gICAgY29uc3QgbG9ja2VkQ291bnQgPSB0aGlzLnNjZW5lID8gdGhpcy5zY2VuZS5nZXRMb2NrZWRDb3VudCgpIDogMDtcbiAgICBjb25zdCBldmFsdWF0ZWRDb3VudCA9IHRoaXMuc2NlbmUgPyB0aGlzLnNjZW5lLmdldEV2YWx1YXRlZENvdW50KCkgOiAwO1xuXG4gICAgdGhpcy51aS51cGRhdGVIdWQoe1xuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBzdGFiaWxpdHksXG4gICAgICBsb2NrZWRDb3VudCxcbiAgICAgIGV2YWx1YXRlZENvdW50LFxuICAgICAgYmFkZ2VDb3VudDogdGhpcy51bmxvY2tlZEJhZGdlcy5zaXplLFxuICAgICAgcGxhbmV0YXJpdW1VbmxvY2tlZDogdGhpcy5wbGFuZXRhcml1bVVubG9ja2VkLFxuICAgICAgdG9vbE1vZGU6IHRoaXMudG9vbE1vZGUsXG4gICAgICBtdXRlZDogdGhpcy5zb3VuZC5pc011dGVkKCksXG4gICAgfSk7XG5cbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlID0ge1xuICAgICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgICAgbGl2ZXM6IDcsXG4gICAgICAgIHJlc29uYW5jZVN0YWJpbGl0eTogc3RhYmlsaXR5LFxuICAgICAgICBsb2NrZWRDb3VudCxcbiAgICAgICAgZXZhbHVhdGVkQ291bnQsXG4gICAgICAgIHNlbGVjdGVkUGxhbmV0OiB0aGlzLnNlbGVjdGVkUGxhbmV0LFxuICAgICAgICB0b29sTW9kZTogdGhpcy50b29sTW9kZSxcbiAgICAgICAgcGxhbmV0YXJpdW1VbmxvY2tlZDogdGhpcy5wbGFuZXRhcml1bVVubG9ja2VkLFxuICAgICAgICBwbGFuZXRhcml1bVZpZXc6IHRoaXMucGxhbmV0YXJpdW1WaWV3LFxuICAgICAgICB0dXRvcmlhbFN0ZXA6IHRoaXMudHV0b3JpYWxTdGVwLFxuICAgICAgICB0dXRvcmlhbEFjdGl2ZTogdGhpcy50dXRvcmlhbEFjdGl2ZSxcbiAgICAgICAgcGxheWVyOiB0aGlzLnNjZW5lID8gdGhpcy5zY2VuZS5nZXRDZW50ZXIoKSA6IHsgeDogMCwgeTogMCB9LFxuICAgICAgfTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHtcbiAgICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IDAsXG4gICAgICAgIGxpdmVzOiA3LFxuICAgICAgICByZXNvbmFuY2VTdGFiaWxpdHk6IDAsXG4gICAgICAgIGxvY2tlZENvdW50OiAwLFxuICAgICAgICBldmFsdWF0ZWRDb3VudDogMCxcbiAgICAgICAgc2VsZWN0ZWRQbGFuZXQ6IG51bGwsXG4gICAgICAgIHRvb2xNb2RlOiAnZHJhZycsXG4gICAgICAgIHBsYW5ldGFyaXVtVW5sb2NrZWQ6IGZhbHNlLFxuICAgICAgICBwbGFuZXRhcml1bVZpZXc6ICdvcnJlcnknLFxuICAgICAgICB0dXRvcmlhbFN0ZXA6IDAsXG4gICAgICAgIHR1dG9yaWFsQWN0aXZlOiBmYWxzZSxcbiAgICAgICAgcGxheWVyOiB7IHg6IDAsIHk6IDAgfSxcbiAgICAgIH0sXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5zY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgICAgdGhpcy51aS50aWNrKGR0KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnNjZW5lLnNldFBhdXNlZCh0cnVlKTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgICAgfSxcbiAgICAgIGxvY2tQbGFuZXRGb3JUZXN0OiAoaWQ6IFBsYW5ldElkKSA9PiB7XG4gICAgICAgIHRoaXMuc2NlbmUubG9ja1BsYW5ldChpZCk7XG4gICAgICB9LFxuICAgICAgc2VsZWN0UGxhbmV0Rm9yVGVzdDogKGlkOiBQbGFuZXRJZCkgPT4ge1xuICAgICAgICB0aGlzLnNlbGVjdGVkUGxhbmV0ID0gaWQ7XG4gICAgICAgIGNvbnN0IHAgPSBQTEFORVRTLmZpbmQoKHgpID0+IHguaWQgPT09IGlkKTtcbiAgICAgICAgY29uc3Qgc3QgPSB0aGlzLnNjZW5lLmdldFBsYW5ldFN0YXRlcygpLmdldChpZCk7XG4gICAgICAgIGlmIChwICYmIHN0KSB7XG4gICAgICAgICAgdGhpcy5zY2VuZS5zZXRTZWxlY3RlZFBsYW5ldChpZCk7XG4gICAgICAgICAgdGhpcy51aS5vcGVuSW5zcGVjdG9yKHAsIHN0KTtcbiAgICAgICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIGV2YWx1YXRlUGxhbmV0Rm9yVGVzdDogKGlkOiBQbGFuZXRJZCwgY2hvaWNlOiBIYWJpdGFiaWxpdHlDbGFzcykgPT4ge1xuICAgICAgICByZXR1cm4gdGhpcy5oYW5kbGVFdmFsdWF0ZVBsYW5ldChpZCwgY2hvaWNlKTtcbiAgICAgIH0sXG4gICAgICBvcGVuUGxhbmV0YXJpdW1Gb3JUZXN0OiAodmlldzogUGxhbmV0YXJpdW1WaWV3ID0gJ29ycmVyeScpID0+IHtcbiAgICAgICAgdGhpcy5wbGFuZXRhcml1bVVubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5lbnRlclBsYW5ldGFyaXVtKHZpZXcpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG5cbmNvbnN0IGNvbnRyb2xsZXIgPSBuZXcgVHJhcHBpc3RHYW1lQ29udHJvbGxlcigpO1xudm9pZCBjb250cm9sbGVyLmJvb3QoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7XG4gIEJhZGdlRW50cnksXG4gIENvbmNlcHRFbnRyeSxcbiAgUGxhbmV0RGF0YSxcbiAgVHV0b3JpYWxTdGVwLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBQTEFORVRTOiBQbGFuZXREYXRhW10gPSBbXG4gIHtcbiAgICBpZDogJ2InLFxuICAgIG5hbWU6ICdUUkFQUElTVC0xYicsXG4gICAgc2xvdEluZGV4OiAwLFxuICAgIHNwcml0ZUtleTogJ3BsYW5ldF9iJyxcbiAgICBwZXJpb2REYXlzOiAxLjUxLFxuICAgIHJlc29uYW5jZU51bWJlcjogMjQsXG4gICAgYWRqYWNlbnRSYXRpbzogJzg6NSB3aXRoIGMnLFxuICAgIHNlbWlNYWpvckF4aXNBVTogMC4wMTE1LFxuICAgIHJhZGl1c0VhcnRoOiAxLjEyLFxuICAgIHRhcmdldFJhZGl1c05vcm06IDAuMjIsXG4gICAgaW5pdGlhbFJhZGl1c05vcm06IDAuMzAsXG4gICAgZGlzcGxheVNjYWxlOiAxLjA4LFxuICAgIGRheXNpZGVUZW1wSzogNTAzLFxuICAgIG5pZ2h0c2lkZVRlbXBLOiAxMTAsXG4gICAgdGVybWluYXRvclRlbXBLOiAzOTUsXG4gICAgaGFiQ2xhc3M6ICd0b29faG90JyxcbiAgICBhdG1vc3BoZXJlSGludDogJ0JhcmUgZGFyayBiYXNhbHQgcm9jayBcdTIwMTQgbm8gdGhpY2sgYXRtb3NwaGVyZSBkZXRlY3RlZCcsXG4gICAgandzdEZpbmRpbmc6XG4gICAgICAnSldTVCBNSVJJIG1lYXN1cmVkIH41MDMgSyAoMjMwXHUwMEIwQykgb24gdGhlIGRheXNpZGUsIG1hdGNoaW5nIGJhcmUgc3VuLWJha2VkIHZvbGNhbmljIHJvY2sgd2l0aCBhbG1vc3Qgbm8gaGVhdCByZWRpc3RyaWJ1dGlvbi4nLFxuICAgIHN1cmZhY2VTdW1tYXJ5OlxuICAgICAgJ09yYml0cyAzMyB0aW1lcyBjbG9zZXIgdGhhbiBNZXJjdXJ5ISBJbnRlbnNlIGNyaW1zb24gc3RhcmxpZ2h0IGJha2VzIGl0cyBkYXJrIGNydXN0LicsXG4gICAgaGludElmV3Jvbmc6XG4gICAgICAnQ2hlY2sgdGhlIEpXU1QgaW5mcmFyZWQgcmVhZGluZzogYXQgNTAzIEsgKDIzMFx1MDBCMEMpIHdpdGggYmFyZSByb2NrLCBsaXF1aWQgd2F0ZXIgd291bGQgYm9pbCBhd2F5IGltbWVkaWF0ZWx5LicsXG4gICAgc3BlY3RyYWxDdXJ2ZTogW1xuICAgICAgeyB3YXZlbGVuZ3RoVW06IDEuNSwgZmx1eDogMC4yMiB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDMuMCwgZmx1eDogMC40OCB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDUuMCwgZmx1eDogMC43OCB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDcuNSwgZmx1eDogMC45NCB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDEwLjAsIGZsdXg6IDAuODkgfSxcbiAgICAgIHsgd2F2ZWxlbmd0aFVtOiAxMi41LCBmbHV4OiAwLjc3IH0sXG4gICAgICB7IHdhdmVsZW5ndGhVbTogMTUuMCwgZmx1eDogMC42OCB9LFxuICAgIF0sXG4gICAgc3BlY3RyYWxGZWF0dXJlczogW1xuICAgICAgeyB3YXZlbGVuZ3RoVW06IDE1LjAsIGxhYmVsOiAnRmxhdCBSb2NrIEVtaXNzaW9uICgxNSBcdTAzQkNtKScsIGNvbG9yOiAnI2ZmN2I1NCcgfSxcbiAgICBdLFxuICAgIHNreUFuZ3VsYXJTY2FsZVZzTW9vbjogMC42NSxcbiAgICBjb2xvckhleDogJyNmZjVkMzgnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjJyxcbiAgICBuYW1lOiAnVFJBUFBJU1QtMWMnLFxuICAgIHNsb3RJbmRleDogMSxcbiAgICBzcHJpdGVLZXk6ICdwbGFuZXRfYycsXG4gICAgcGVyaW9kRGF5czogMi40MixcbiAgICByZXNvbmFuY2VOdW1iZXI6IDE1LFxuICAgIGFkamFjZW50UmF0aW86ICc1OjMgd2l0aCBkJyxcbiAgICBzZW1pTWFqb3JBeGlzQVU6IDAuMDE1OCxcbiAgICByYWRpdXNFYXJ0aDogMS4xMCxcbiAgICB0YXJnZXRSYWRpdXNOb3JtOiAwLjMzLFxuICAgIGluaXRpYWxSYWRpdXNOb3JtOiAwLjQzLFxuICAgIGRpc3BsYXlTY2FsZTogMS4wNixcbiAgICBkYXlzaWRlVGVtcEs6IDM4MCxcbiAgICBuaWdodHNpZGVUZW1wSzogMTA1LFxuICAgIHRlcm1pbmF0b3JUZW1wSzogMzM1LFxuICAgIGhhYkNsYXNzOiAndG9vX2hvdCcsXG4gICAgYXRtb3NwaGVyZUhpbnQ6ICdWZXJ5IHRoaW4gT1x1MjA4Mi9DT1x1MjA4MiBvciBiYXJlIHJvY2t5IGNydXN0JyxcbiAgICBqd3N0RmluZGluZzpcbiAgICAgICdKV1NUIE1JUkkgMTUgXHUwM0JDbSBkYXRhIHJ1bGVkIG91dCBhIHRoaWNrIFZlbnVzLWxpa2UgQ09cdTIwODIgYmxhbmtldDsgZGF5c2lkZSBzaXRzIG5lYXIgMzgwIEsgKDEwN1x1MDBCMEMpLCBhYm92ZSB3YXRlclx1MjAxOXMgYm9pbGluZyBwb2ludC4nLFxuICAgIHN1cmZhY2VTdW1tYXJ5OlxuICAgICAgJ0EgZGVuc2UsIGRyeSBicm9uemUtb2NocmUgd29ybGQgc2NvcmNoZWQgYnkgY3JpbXNvbiByYWRpYXRpb24gYW5kIHRpZGFsIGhlYXRpbmcuJyxcbiAgICBoaW50SWZXcm9uZzpcbiAgICAgICdMb29rIGF0IHRoZSB0ZW1wZXJhdHVyZTogMzgwIEsgKDEwN1x1MDBCMEMpIG9uIHRoZSBkYXlzaWRlIGFuZCAzMzUgSyBpbiB0aGUgdHdpbGlnaHQgYmVsdCBpcyBzdGlsbCB0b28gaG90IGZvciBzdGFibGUgc3VyZmFjZSBzZWFzLicsXG4gICAgc3BlY3RyYWxDdXJ2ZTogW1xuICAgICAgeyB3YXZlbGVuZ3RoVW06IDEuNSwgZmx1eDogMC4xNiB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDMuMCwgZmx1eDogMC4zNCB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDUuMCwgZmx1eDogMC42MCB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDcuNSwgZmx1eDogMC44MSB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDEwLjAsIGZsdXg6IDAuODQgfSxcbiAgICAgIHsgd2F2ZWxlbmd0aFVtOiAxMi41LCBmbHV4OiAwLjcyIH0sXG4gICAgICB7IHdhdmVsZW5ndGhVbTogMTUuMCwgZmx1eDogMC42MCB9LFxuICAgIF0sXG4gICAgc3BlY3RyYWxGZWF0dXJlczogW1xuICAgICAgeyB3YXZlbGVuZ3RoVW06IDE1LjAsIGxhYmVsOiAnTm8gVGhpY2sgQ09cdTIwODIgRGlwJywgY29sb3I6ICcjZjVhNjViJyB9LFxuICAgIF0sXG4gICAgc2t5QW5ndWxhclNjYWxlVnNNb29uOiAwLjk1LFxuICAgIGNvbG9ySGV4OiAnI2U2OGM0YycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2QnLFxuICAgIG5hbWU6ICdUUkFQUElTVC0xZCcsXG4gICAgc2xvdEluZGV4OiAyLFxuICAgIHNwcml0ZUtleTogJ3BsYW5ldF9kJyxcbiAgICBwZXJpb2REYXlzOiA0LjA1LFxuICAgIHJlc29uYW5jZU51bWJlcjogOSxcbiAgICBhZGphY2VudFJhdGlvOiAnMzoyIHdpdGggZScsXG4gICAgc2VtaU1ham9yQXhpc0FVOiAwLjAyMjMsXG4gICAgcmFkaXVzRWFydGg6IDAuNzksXG4gICAgdGFyZ2V0UmFkaXVzTm9ybTogMC40NSxcbiAgICBpbml0aWFsUmFkaXVzTm9ybTogMC4zNixcbiAgICBkaXNwbGF5U2NhbGU6IDAuODgsXG4gICAgZGF5c2lkZVRlbXBLOiAzMTgsXG4gICAgbmlnaHRzaWRlVGVtcEs6IDEzNSxcbiAgICB0ZXJtaW5hdG9yVGVtcEs6IDI4MixcbiAgICBoYWJDbGFzczogJ3RlbXBlcmF0ZV90ZXJtaW5hdG9yJyxcbiAgICBhdG1vc3BoZXJlSGludDogJ1Bvc3NpYmxlIHRoaW4gSFx1MjA4Mk8gLyBDT1x1MjA4MiB2YXBvciBiYW5kIG9uIGlubmVyIGhhYml0YWJsZSBlZGdlJyxcbiAgICBqd3N0RmluZGluZzpcbiAgICAgICdTaXR0aW5nIHJpZ2h0IG9uIHRoZSBpbm5lciBlZGdlIG9mIHRoZSBoYWJpdGFibGUgem9uZSwgYSBuYXJyb3cgdHdpbGlnaHQgdGVybWluYXRvciByaW5nIGhvdmVycyBuZWFyIDI4MiBLICg5XHUwMEIwQykuJyxcbiAgICBzdXJmYWNlU3VtbWFyeTpcbiAgICAgICdBIGNvbXBhY3QgaXJvbi1ydXN0IHdvcmxkIHdob3NlIHBlcm1hbmVudCB0d2lsaWdodCBiZWx0IGNvdWxkIHNoZWx0ZXIgc2hhbGxvdyBsaXF1aWQgb2FzZXMuJyxcbiAgICBoaW50SWZXcm9uZzpcbiAgICAgICdMb29rIGNsb3NlbHkgYXQgdGhlIFRlcm1pbmF0b3IgWm9uZSB0ZW1wZXJhdHVyZTogMjgyIEsgKDlcdTAwQjBDKSBzaXRzIHJpZ2h0IGJldHdlZW4gZnJlZXppbmcgKDI3MyBLKSBhbmQgYm9pbGluZyAoMzczIEspIScsXG4gICAgc3BlY3RyYWxDdXJ2ZTogW1xuICAgICAgeyB3YXZlbGVuZ3RoVW06IDEuNSwgZmx1eDogMC4xMiB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDMuMCwgZmx1eDogMC4yOCB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDQuMywgZmx1eDogMC4zNCB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDYuMiwgZmx1eDogMC40OCB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDkuMCwgZmx1eDogMC43MiB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDEyLjAsIGZsdXg6IDAuNjggfSxcbiAgICAgIHsgd2F2ZWxlbmd0aFVtOiAxNS4wLCBmbHV4OiAwLjQ2IH0sXG4gICAgXSxcbiAgICBzcGVjdHJhbEZlYXR1cmVzOiBbXG4gICAgICB7IHdhdmVsZW5ndGhVbTogNi4yLCBsYWJlbDogJ0hcdTIwODJPIFRyYWNlJywgY29sb3I6ICcjNWJkNmZmJyB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDE1LjAsIGxhYmVsOiAnQ09cdTIwODIgSGludCcsIGNvbG9yOiAnI2ZmZDE2NicgfSxcbiAgICBdLFxuICAgIHNreUFuZ3VsYXJTY2FsZVZzTW9vbjogMS40NSxcbiAgICBjb2xvckhleDogJyNkOTZiNDMnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdlJyxcbiAgICBuYW1lOiAnVFJBUFBJU1QtMWUnLFxuICAgIHNsb3RJbmRleDogMyxcbiAgICBzcHJpdGVLZXk6ICdwbGFuZXRfZScsXG4gICAgcGVyaW9kRGF5czogNi4xMCxcbiAgICByZXNvbmFuY2VOdW1iZXI6IDYsXG4gICAgYWRqYWNlbnRSYXRpbzogJzM6MiB3aXRoIGYnLFxuICAgIHNlbWlNYWpvckF4aXNBVTogMC4wMjkzLFxuICAgIHJhZGl1c0VhcnRoOiAwLjkyLFxuICAgIHRhcmdldFJhZGl1c05vcm06IDAuNTcsXG4gICAgaW5pdGlhbFJhZGl1c05vcm06IDAuNjYsXG4gICAgZGlzcGxheVNjYWxlOiAwLjk4LFxuICAgIGRheXNpZGVUZW1wSzogMjk0LFxuICAgIG5pZ2h0c2lkZVRlbXBLOiAxNTUsXG4gICAgdGVybWluYXRvclRlbXBLOiAyNzgsXG4gICAgaGFiQ2xhc3M6ICd0ZW1wZXJhdGVfdGVybWluYXRvcicsXG4gICAgYXRtb3NwaGVyZUhpbnQ6ICdQcmltZSBjYW5kaWRhdGUgZm9yIE5cdTIwODIvQ09cdTIwODIvSFx1MjA4Mk8gdGVtcGVyYXRlIGF0bW9zcGhlcmUnLFxuICAgIGp3c3RGaW5kaW5nOlxuICAgICAgJ1ByaW1lIGhhYml0YWJsZS16b25lIHRhcmdldCBmb3IgSldTVCEgRWFydGgtbGlrZSBpcm9uIGNvcmUgZGVuc2l0eSBhbmQgbWlsZCB+Mjc4IEsgKDVcdTAwQjBDKSB0ZXJtaW5hdG9yIGJlbHQuJyxcbiAgICBzdXJmYWNlU3VtbWFyeTpcbiAgICAgICdUaGUgY3Jvd24gamV3ZWwgb2YgVFJBUFBJU1QtMTogYW4gRWFydGgtc2l6ZWQgcm9ja3kgd29ybGQgd2hlcmUgbmVpZ2hib3JpbmcgcGxhbmV0cyBsb29tIGxhcmdlciB0aGFuIG91ciBmdWxsIE1vb24hJyxcbiAgICBoaW50SWZXcm9uZzpcbiAgICAgICdUUkFQUElTVC0xZSBpcyByaWdodCBpbiB0aGUgaGVhcnQgb2YgdGhlIGhhYml0YWJsZSB6b25lIHdpdGggfjI3OCBLICg1XHUwMEIwQykgdGVybWluYXRvciB0ZW1wZXJhdHVyZXNcdTIwMTRpZGVhbCBmb3IgbGlxdWlkIHdhdGVyIScsXG4gICAgc3BlY3RyYWxDdXJ2ZTogW1xuICAgICAgeyB3YXZlbGVuZ3RoVW06IDEuNSwgZmx1eDogMC4xMCB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDIuNywgZmx1eDogMC4xOCB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDQuMywgZmx1eDogMC4yNSB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDYuMywgZmx1eDogMC4zNiB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDkuNSwgZmx1eDogMC42NiB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDEyLjAsIGZsdXg6IDAuNjQgfSxcbiAgICAgIHsgd2F2ZWxlbmd0aFVtOiAxNS4wLCBmbHV4OiAwLjM4IH0sXG4gICAgXSxcbiAgICBzcGVjdHJhbEZlYXR1cmVzOiBbXG4gICAgICB7IHdhdmVsZW5ndGhVbTogNC4zLCBsYWJlbDogJ0NPXHUyMDgyJywgY29sb3I6ICcjZmZkMTY2JyB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDYuMywgbGFiZWw6ICdIXHUyMDgyTycsIGNvbG9yOiAnIzRlZTZjOCcgfSxcbiAgICBdLFxuICAgIHNreUFuZ3VsYXJTY2FsZVZzTW9vbjogMS4wLFxuICAgIGNvbG9ySGV4OiAnIzRlY2RjNCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2YnLFxuICAgIG5hbWU6ICdUUkFQUElTVC0xZicsXG4gICAgc2xvdEluZGV4OiA0LFxuICAgIHNwcml0ZUtleTogJ3BsYW5ldF9mJyxcbiAgICBwZXJpb2REYXlzOiA5LjIxLFxuICAgIHJlc29uYW5jZU51bWJlcjogNCxcbiAgICBhZGphY2VudFJhdGlvOiAnNDozIHdpdGggZycsXG4gICAgc2VtaU1ham9yQXhpc0FVOiAwLjAzODUsXG4gICAgcmFkaXVzRWFydGg6IDEuMDUsXG4gICAgdGFyZ2V0UmFkaXVzTm9ybTogMC42OSxcbiAgICBpbml0aWFsUmFkaXVzTm9ybTogMC42MCxcbiAgICBkaXNwbGF5U2NhbGU6IDEuMDQsXG4gICAgZGF5c2lkZVRlbXBLOiAyNzYsXG4gICAgbmlnaHRzaWRlVGVtcEs6IDEzMixcbiAgICB0ZXJtaW5hdG9yVGVtcEs6IDI2NixcbiAgICBoYWJDbGFzczogJ3RlbXBlcmF0ZV90ZXJtaW5hdG9yJyxcbiAgICBhdG1vc3BoZXJlSGludDogJ1dhdGVyLXJpY2ggaWNlIGNydXN0ICsgQ09cdTIwODIgZ3JlZW5ob3VzZSBwb3RlbnRpYWwnLFxuICAgIGp3c3RGaW5kaW5nOlxuICAgICAgJ0Nvb2xlciBpbmZyYXJlZCBzaWduYXR1cmUgKH4yNjYgSyB0d2lsaWdodCksIGJ1dCBhIG1vZGVzdCBDT1x1MjA4MiBncmVlbmhvdXNlIHdhcm1zIGl0cyBkYXlzaWRlICYgdGVybWluYXRvciBzZWFzIGFib3ZlIGZyZWV6aW5nLicsXG4gICAgc3VyZmFjZVN1bW1hcnk6XG4gICAgICAnQSBjcmlzcCBnbGFjaWFsLW9jZWFuIHNpYmxpbmcgbGl0IGJ5IHNvZnQgY3JpbXNvbiB0d2lsaWdodCwgYXBwZWFyaW5nIG5lYXJseSAyXHUwMEQ3IHdpZGVyIHRoYW4gb3VyIE1vb24gZnJvbSBwbGFuZXQgZS4nLFxuICAgIGhpbnRJZldyb25nOlxuICAgICAgJ1dpdGggYSBkYXlzaWRlIGF0IDI3NiBLICgzXHUwMEIwQykgYW5kIENPXHUyMDgyIGdyZWVuaG91c2Ugd2FybWluZyBpbiB0aGUgaGFiaXRhYmxlIHpvbmUsIHBsYW5ldCBmIHN1cHBvcnRzIGEgdGVtcGVyYXRlIHRlcm1pbmF0b3IgYmVsdCEnLFxuICAgIHNwZWN0cmFsQ3VydmU6IFtcbiAgICAgIHsgd2F2ZWxlbmd0aFVtOiAxLjUsIGZsdXg6IDAuMDggfSxcbiAgICAgIHsgd2F2ZWxlbmd0aFVtOiAzLjAsIGZsdXg6IDAuMTYgfSxcbiAgICAgIHsgd2F2ZWxlbmd0aFVtOiA0LjMsIGZsdXg6IDAuMjIgfSxcbiAgICAgIHsgd2F2ZWxlbmd0aFVtOiA2LjMsIGZsdXg6IDAuMzQgfSxcbiAgICAgIHsgd2F2ZWxlbmd0aFVtOiAxMC4wLCBmbHV4OiAwLjU4IH0sXG4gICAgICB7IHdhdmVsZW5ndGhVbTogMTIuNSwgZmx1eDogMC41NyB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDE1LjAsIGZsdXg6IDAuMzAgfSxcbiAgICBdLFxuICAgIHNwZWN0cmFsRmVhdHVyZXM6IFtcbiAgICAgIHsgd2F2ZWxlbmd0aFVtOiA0LjMsIGxhYmVsOiAnQ09cdTIwODIgR3JlZW5ob3VzZScsIGNvbG9yOiAnI2ZmZDE2NicgfSxcbiAgICAgIHsgd2F2ZWxlbmd0aFVtOiAxNS4wLCBsYWJlbDogJ0hcdTIwODJPIEljZS9WYXBvcicsIGNvbG9yOiAnIzcwYzFmZicgfSxcbiAgICBdLFxuICAgIHNreUFuZ3VsYXJTY2FsZVZzTW9vbjogMS45NSxcbiAgICBjb2xvckhleDogJyM3MGI3ZmYnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdnJyxcbiAgICBuYW1lOiAnVFJBUFBJU1QtMWcnLFxuICAgIHNsb3RJbmRleDogNSxcbiAgICBzcHJpdGVLZXk6ICdwbGFuZXRfZycsXG4gICAgcGVyaW9kRGF5czogMTIuMzUsXG4gICAgcmVzb25hbmNlTnVtYmVyOiAzLFxuICAgIGFkamFjZW50UmF0aW86ICczOjIgd2l0aCBoJyxcbiAgICBzZW1pTWFqb3JBeGlzQVU6IDAuMDQ2OCxcbiAgICByYWRpdXNFYXJ0aDogMS4xMyxcbiAgICB0YXJnZXRSYWRpdXNOb3JtOiAwLjgxLFxuICAgIGluaXRpYWxSYWRpdXNOb3JtOiAwLjkwLFxuICAgIGRpc3BsYXlTY2FsZTogMS4xMixcbiAgICBkYXlzaWRlVGVtcEs6IDI1OCxcbiAgICBuaWdodHNpZGVUZW1wSzogMTE4LFxuICAgIHRlcm1pbmF0b3JUZW1wSzogMjQyLFxuICAgIGhhYkNsYXNzOiAndGVtcGVyYXRlX3Rlcm1pbmF0b3InLFxuICAgIGF0bW9zcGhlcmVIaW50OiAnVGhpY2sgbWlzdHkgQ09cdTIwODIvTlx1MjA4MiBlbnZlbG9wZSBvbiBvdXRlciBoYWJpdGFibGUgZWRnZScsXG4gICAgandzdEZpbmRpbmc6XG4gICAgICAnTGFyZ2VzdCB3b3JsZCBpbiB0aGUgc3lzdGVtICgxLjEzIFJcdTIyOTUpLiBTdHJvbmcgZ3Jhdml0eSBob2xkcyBhIGhhenkgd2FybWluZyBibGFua2V0IHRoYXQgY2FuIGtlZXAgYSBuYXJyb3cgdGVybWluYXRvciBiYW5kIHRoYXdlZC4nLFxuICAgIHN1cmZhY2VTdW1tYXJ5OlxuICAgICAgJ0EgbWlzdHkgc2xhdGUtdGVhbCBzdXBlci1FYXJ0aCBndWFyZGluZyB0aGUgY29vbCBvdXRlciBib3VuZGFyeSBvZiB0aGUgaGFiaXRhYmxlIHpvbmUuJyxcbiAgICBoaW50SWZXcm9uZzpcbiAgICAgICdQbGFuZXQgZyBpcyB0aGUgbGFyZ2VzdCByb2NreSBzaWJsaW5nIGFuZCBzaXRzIG9uIHRoZSBvdXRlciBlZGdlIG9mIHRoZSBoYWJpdGFibGUgem9uZVx1MjAxNGl0cyB0aGljayBDT1x1MjA4MiBoYXplIGVuYWJsZXMgYSB0ZW1wZXJhdGUgdGVybWluYXRvciB6b25lIScsXG4gICAgc3BlY3RyYWxDdXJ2ZTogW1xuICAgICAgeyB3YXZlbGVuZ3RoVW06IDEuNSwgZmx1eDogMC4wNyB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDMuMCwgZmx1eDogMC4xNCB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDQuMywgZmx1eDogMC4xOSB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDYuNSwgZmx1eDogMC4zMiB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDEwLjUsIGZsdXg6IDAuNTIgfSxcbiAgICAgIHsgd2F2ZWxlbmd0aFVtOiAxMy4wLCBmbHV4OiAwLjUwIH0sXG4gICAgICB7IHdhdmVsZW5ndGhVbTogMTUuMCwgZmx1eDogMC4yNSB9LFxuICAgIF0sXG4gICAgc3BlY3RyYWxGZWF0dXJlczogW1xuICAgICAgeyB3YXZlbGVuZ3RoVW06IDQuMywgbGFiZWw6ICdUaGljayBDT1x1MjA4MiBIYXplJywgY29sb3I6ICcjZmZkMTY2JyB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDE1LjAsIGxhYmVsOiAnT3V0ZXIgSFogRWRnZScsIGNvbG9yOiAnIzY0ZGZkZicgfSxcbiAgICBdLFxuICAgIHNreUFuZ3VsYXJTY2FsZVZzTW9vbjogMS4zNSxcbiAgICBjb2xvckhleDogJyM1NmNmZTEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdoJyxcbiAgICBuYW1lOiAnVFJBUFBJU1QtMWgnLFxuICAgIHNsb3RJbmRleDogNixcbiAgICBzcHJpdGVLZXk6ICdwbGFuZXRfaCcsXG4gICAgcGVyaW9kRGF5czogMTguNzcsXG4gICAgcmVzb25hbmNlTnVtYmVyOiAyLFxuICAgIGFkamFjZW50UmF0aW86ICdPdXRlciBhbmNob3IgKDIpJyxcbiAgICBzZW1pTWFqb3JBeGlzQVU6IDAuMDYxOSxcbiAgICByYWRpdXNFYXJ0aDogMC43NixcbiAgICB0YXJnZXRSYWRpdXNOb3JtOiAwLjkzLFxuICAgIGluaXRpYWxSYWRpdXNOb3JtOiAwLjg1LFxuICAgIGRpc3BsYXlTY2FsZTogMC44NCxcbiAgICBkYXlzaWRlVGVtcEs6IDE5NSxcbiAgICBuaWdodHNpZGVUZW1wSzogODgsXG4gICAgdGVybWluYXRvclRlbXBLOiAxNjgsXG4gICAgaGFiQ2xhc3M6ICd0b29fY29sZCcsXG4gICAgYXRtb3NwaGVyZUhpbnQ6ICdGcm96ZW4gc3VyZmFjZSBpY2UgY3J1c3QgKH4xNjggSyAvIC0xMDVcdTAwQjBDKScsXG4gICAgandzdEZpbmRpbmc6XG4gICAgICAnRmFpbnQsIGNvbGQgaW5mcmFyZWQgZ2xvdyBwZWFraW5nIHBhc3QgMTUgXHUwM0JDbSBjb25maXJtcyBhIGRlZXAtZnJlZXplIGljZSB3b3JsZCB3ZWxsIGJleW9uZCB0aGUgaGFiaXRhYmxlIHpvbmUuJyxcbiAgICBzdXJmYWNlU3VtbWFyeTpcbiAgICAgICdBIHRpbnkgZnJvemVuIHNub3diYWxsIHdvcmxkIGNvbXBsZXRpbmcgdGhlIDI0OjE1Ojk6Njo0OjM6MiBMYXBsYWNlIGNoYWluXHUyMDE0eWV0IHN0aWxsIDZcdTAwRDcgY2xvc2VyIHRvIGl0cyBzdGFyIHRoYW4gTWVyY3VyeSBpcyB0byBvdXIgU3VuIScsXG4gICAgaGludElmV3Jvbmc6XG4gICAgICAnQ2hlY2sgdGhlIHRlbXBlcmF0dXJlOiBldmVuIHRoZSB3YXJtZXN0IHBhcnQgb2YgVFJBUFBJU1QtMWggaXMgMTk1IEsgKC03OFx1MDBCMEMpXHUyMDE0ZmFyIGJlbG93IGZyZWV6aW5nIScsXG4gICAgc3BlY3RyYWxDdXJ2ZTogW1xuICAgICAgeyB3YXZlbGVuZ3RoVW06IDEuNSwgZmx1eDogMC4wMyB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDMuMCwgZmx1eDogMC4wNiB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDUuMCwgZmx1eDogMC4xMSB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDguMCwgZmx1eDogMC4yMiB9LFxuICAgICAgeyB3YXZlbGVuZ3RoVW06IDExLjAsIGZsdXg6IDAuMzQgfSxcbiAgICAgIHsgd2F2ZWxlbmd0aFVtOiAxMy41LCBmbHV4OiAwLjQyIH0sXG4gICAgICB7IHdhdmVsZW5ndGhVbTogMTUuMCwgZmx1eDogMC40NSB9LFxuICAgIF0sXG4gICAgc3BlY3RyYWxGZWF0dXJlczogW1xuICAgICAgeyB3YXZlbGVuZ3RoVW06IDE1LjAsIGxhYmVsOiAnQ29sZCBJY2UgRW1pc3Npb24nLCBjb2xvcjogJyNhOGRhZGMnIH0sXG4gICAgXSxcbiAgICBza3lBbmd1bGFyU2NhbGVWc01vb246IDAuNDgsXG4gICAgY29sb3JIZXg6ICcjYThkYWRjJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUUzogUmVjb3JkPHN0cmluZywgQ29uY2VwdEVudHJ5PiA9IHtcbiAgcmVkX2R3YXJmOiB7XG4gICAgaWQ6ICdyZWRfZHdhcmYnLFxuICAgIHRpdGxlOiAnVWx0cmEtQ29vbCBSZWQgRHdhcmYgU3RhcicsXG4gICAgc3VidGl0bGU6ICdKdXBpdGVyLVNpemVkIFN0YXIsIFRyaWxsaW9uLVllYXIgTGlmZXNwYW4nLFxuICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAnVFJBUFBJU1QtMSBpcyBhbiB1bHRyYS1jb29sIFJlZCBEd2FyZiBzdGFyIGJhcmVseSBsYXJnZXIgdGhhbiBKdXBpdGVyIGFuZCBtdWNoIGRpbW1lciB0aGFuIG91ciBTdW4uIEJlY2F1c2UgaXQgaXMgc28gY29vbCwgaXRzIHBsYW5ldHMgaHVkZGxlIHN1cGVyIGNsb3NlXHUyMDE0YWxsIDcgd29ybGRzIGZpdCBjb21mb3J0YWJseSBpbnNpZGUgTWVyY3VyeVx1MjAxOXMgb3JiaXQhJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ1JlZCBkd2FyZnMgbWFrZSB1cCB+NzUlIG9mIGFsbCBzdGFycyBpbiB0aGUgTWlsa3kgV2F5IGFuZCBidXJuIGZ1ZWwgc28gc2xvd2x5IHRoZXkgY2FuIHNoaW5lIGZvciB0cmlsbGlvbnMgb2YgeWVhcnMuJyxcbiAgICBpY29uOiAnXHUyNjAwJyxcbiAgfSxcbiAgbGFwbGFjZV9yZXNvbmFuY2U6IHtcbiAgICBpZDogJ2xhcGxhY2VfcmVzb25hbmNlJyxcbiAgICB0aXRsZTogJ0xhcGxhY2UgT3JiaXRhbCBSZXNvbmFuY2UnLFxuICAgIHN1YnRpdGxlOiAnQSBDb3NtaWMgQ2xvY2t3b3JrIFJoeXRobSAoMjQ6MTU6OTo2OjQ6MzoyKScsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdXaGVuIHBsYW5ldHMgb3JiaXQgaW4gc2ltcGxlIHdob2xlLW51bWJlciByYXRpb3MgKGxpa2UgMzoyIG9yIDQ6MyksIHRoZWlyIGdlbnRsZSBncmF2aXRhdGlvbmFsIHR1Z3MgcmVwZWF0IGxpa2UgYmVhdHMgaW4gYSBzb25nLiBUaGF0IHJoeXRobSBrZWVwcyBhbGwgNyB0aWdodGx5IHBhY2tlZCB3b3JsZHMgZnJvbSBjcmFzaGluZyBpbnRvIG9yIGZsaW5naW5nIGVhY2ggb3RoZXIgb3V0IG9mIHRoZSBzeXN0ZW0hJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ0FzdHJvbm9tZXJzIGFjdHVhbGx5IHByZWRpY3RlZCBwbGFuZXQgaFx1MjAxOXMgMTguNzctZGF5IG9yYml0IGJlZm9yZSBzcG90dGluZyBpdFx1MjAxNGp1c3QgYnkgZm9sbG93aW5nIHRoZSBtYXRoZW1hdGljYWwgcmh5dGhtIG9mIHRoZSBMYXBsYWNlIGNoYWluIScsXG4gICAgaWNvbjogJ1x1MjVDRScsXG4gIH0sXG4gIHRpZGFsX2xvY2tpbmc6IHtcbiAgICBpZDogJ3RpZGFsX2xvY2tpbmcnLFxuICAgIHRpdGxlOiAnVGlkYWwgTG9ja2luZycsXG4gICAgc3VidGl0bGU6ICdFdGVybmFsIERheSBvbiBPbmUgU2lkZSwgRW5kbGVzcyBOaWdodCBvbiB0aGUgT3RoZXInLFxuICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAnQmVjYXVzZSBUUkFQUElTVC0xXHUyMDE5cyBwbGFuZXRzIG9yYml0IHNvIGNsb3NlIHRvIHRoZWlyIHN0YXIsIGdyYXZpdHkgbG9ja3MgdGhlaXIgc3BpbiBzbyBvbmUgc2lkZSBhbHdheXMgZmFjZXMgdGhlIGNyaW1zb24gc3RhciAocGVybWFuZW50IGRheSkgYW5kIHRoZSBvdGhlciBmYWNlcyBkZWVwIHNwYWNlIChwZXJtYW5lbnQgbmlnaHQpXHUyMDE0anVzdCBsaWtlIGhvdyBvdXIgTW9vbiBhbHdheXMgc2hvd3Mgb25lIGZhY2UgdG8gRWFydGguJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ1N0YW5kaW5nIG9uIFRSQVBQSVNULTFlLCB0aGUgcmVkIHN1biB3b3VsZCBuZXZlciByaXNlIG9yIHNldFx1MjAxNGl0IHdvdWxkIGhhbmcgZml4ZWQgaW4gdGhlIHNreSB3aGlsZSBuZWlnaGJvcmluZyBwbGFuZXRzIGdsaWRlIHBhc3QhJyxcbiAgICBpY29uOiAnXHUyNUQwJyxcbiAgfSxcbiAgdGVybWluYXRvcl96b25lOiB7XG4gICAgaWQ6ICd0ZXJtaW5hdG9yX3pvbmUnLFxuICAgIHRpdGxlOiAnVGhlIFRlcm1pbmF0b3IgWm9uZScsXG4gICAgc3VidGl0bGU6ICdBIFJpbmcgb2YgRXRlcm5hbCBTdW5zZXQgJiBNaWxkIFRlbXBlcmF0dXJlcycsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdCZXR3ZWVuIGEgdGlkYWxseSBsb2NrZWQgcGxhbmV0XHUyMDE5cyBzY29yY2hpbmcgZGF5c2lkZSBhbmQgZnJlZXppbmcgbmlnaHRzaWRlIGxpZXMgYSB0d2lsaWdodCByaW5nIGNhbGxlZCB0aGUgVGVybWluYXRvciBab25lLiBFdmVuIGlmIHRoZSBmcm9udCBpcyB0b28gaG90IGFuZCB0aGUgYmFjayBpcyBmcm96ZW4gc29saWQsIHRoaXMgZ29sZGVuLXJlZCBzdW5zZXQgYmVsdCBjYW4gc3RheSBqdXN0IHJpZ2h0IGZvciBsaXF1aWQgd2F0ZXIhJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ0FzdHJvYmlvbG9naXN0cyBzdHVkeSB0ZXJtaW5hdG9yIHpvbmVzIHRvIGZpbmQgd2hlcmUgbGlmZSBjb3VsZCB0aHJpdmUgb24gcm9ja3kgZXhvcGxhbmV0cyBvcmJpdGluZyByZWQgZHdhcmYgc3RhcnMuJyxcbiAgICBpY29uOiAnXHUyNUQxJyxcbiAgfSxcbiAgaW5mcmFyZWRfc3BlY3Ryb3Njb3B5OiB7XG4gICAgaWQ6ICdpbmZyYXJlZF9zcGVjdHJvc2NvcHknLFxuICAgIHRpdGxlOiAnSldTVCBJbmZyYXJlZCBTcGVjdHJvc2NvcHknLFxuICAgIHN1YnRpdGxlOiAnUmVhZGluZyBIZWF0ICYgQWlyIEZyb20gNDAgTGlnaHQtWWVhcnMgQXdheScsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdUaGUgSmFtZXMgV2ViYiBTcGFjZSBUZWxlc2NvcGUgKEpXU1QpIG1lYXN1cmVzIGludmlzaWJsZSBpbmZyYXJlZCBoZWF0IGxpZ2h0IGZyb20gVFJBUFBJU1QtMVx1MjAxOXMgcGxhbmV0cy4gRGlmZmVyZW50IGdhc2VzIGxpa2UgQ09cdTIwODIgYW5kIHdhdGVyIHZhcG9yIGFic29yYiBzcGVjaWZpYyBpbmZyYXJlZCB3YXZlbGVuZ3RocywgbGVhdmluZyBkaXBzIGluIHRoZSBncmFwaCBsaWtlIGEgY2hlbWljYWwgYmFyY29kZSEnLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnUmVhbCBKV1NUIE1JUkkgb2JzZXJ2YXRpb25zIGluIDIwMjNcdTIwMTMyMDI0IG1lYXN1cmVkIFRSQVBQSVNULTFiXHUyMDE5cyA1MDMgSyBiYXJlIHJvY2sgZ2xvdyBhbmQgYXJlIG5vdyBzZWFyY2hpbmcgVFJBUFBJU1QtMWUgZm9yIGFuIGF0bW9zcGhlcmUuJyxcbiAgICBpY29uOiAnXHUyMjNGJyxcbiAgfSxcbiAgaGFiaXRhYmxlX3pvbmU6IHtcbiAgICBpZDogJ2hhYml0YWJsZV96b25lJyxcbiAgICB0aXRsZTogJ1RoZSBIYWJpdGFibGUgWm9uZScsXG4gICAgc3VidGl0bGU6ICdOb3QgVG9vIEhvdCwgTm90IFRvbyBDb2xkIFx1MjAxNCBKdXN0IFJpZ2h0IGZvciBMaXF1aWQgV2F0ZXInLFxuICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAnVGhlIEhhYml0YWJsZSBab25lIChzaG93biBhcyB0aGUgc3VidGxlIHRlYWwtZ3JlZW4gYmFuZCBhcm91bmQgb3JiaXRzIGQsIGUsIGYsIGFuZCBnKSBpcyB0aGUgZGlzdGFuY2UgZnJvbSBhIHN0YXIgd2hlcmUgdGVtcGVyYXR1cmVzIGFsbG93IGxpcXVpZCB3YXRlciBvbiBhIHJvY2t5IHBsYW5ldFx1MjAxOXMgc3VyZmFjZVx1MjAxNGVzcGVjaWFsbHkgYWxvbmcgYSB0aWRhbGx5IGxvY2tlZCB0ZXJtaW5hdG9yIHJpbmcuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ1RSQVBQSVNULTEgaG9sZHMgdGhlIHJlY29yZCBmb3IgdGhlIG1vc3QgRWFydGgtc2l6ZWQgd29ybGRzIGZvdW5kIGluc2lkZSBhIHNpbmdsZSBzdGFyXHUyMDE5cyBoYWJpdGFibGUgem9uZSEnLFxuICAgIGljb246ICdcdTI1QzknLFxuICB9LFxuICBzeXN0ZW1fbWFzdGVyeToge1xuICAgIGlkOiAnc3lzdGVtX21hc3RlcnknLFxuICAgIHRpdGxlOiAnU3lzdGVtIE1hc3RlcnkgVW5sb2NrZWQhJyxcbiAgICBzdWJ0aXRsZTogJ1BsYW5ldGFyaXVtICYgU3VyZmFjZSBTa3kgTW9kZSBSZWFkeScsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdJbmNyZWRpYmxlIGNhcnRvZ3JhcGh5ISBZb3UgbG9ja2VkIGFsbCA3IHdvcmxkcyBpbnRvIHRoZWlyIHJlYWwgTGFwbGFjZSByZXNvbmFuY2UgY2hhaW4gYW5kIGxvZ2dlZCBldmVyeSBKV1NUIGluZnJhcmVkIHNpZ25hdHVyZS4gWW91IGNhbiBub3cgb3BlbiBQbGFuZXRhcml1bSBNb2RlIHRvIHN0YW5kIG9uIFRSQVBQSVNULTFlIGFuZCB3YXRjaCBuZWlnaGJvcmluZyBwbGFuZXRzIGdsaWRlIGFjcm9zcyB0aGUgY3JpbXNvbiBza3khJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ0Zyb20gVFJBUFBJU1QtMWVcdTIwMTlzIHR3aWxpZ2h0IGhvcml6b24sIHNpc3RlciB3b3JsZHMgbGlrZSBUUkFQUElTVC0xZiBhbmQgMWQgYXBwZWFyIHVwIHRvIHR3aWNlIGFzIHdpZGUgYXMgRWFydGhcdTIwMTlzIGZ1bGwgTW9vbi4nLFxuICAgIGljb246ICdcdTI2MDUnLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEJBREdFUzogQmFkZ2VFbnRyeVtdID0gW1xuICB7XG4gICAgaWQ6ICdmaXJzdF9sb2NrJyxcbiAgICB0aXRsZTogJ0ZpcnN0IEhhcm1vbmljIExvY2snLFxuICAgIGRlc2NyaXB0aW9uOiAnU25hcCB5b3VyIGZpcnN0IHdvcmxkIGludG8gaXRzIHRydWUgTGFwbGFjZSByZXNvbmFuY2UgcmluZy4nLFxuICAgIHBvaW50c0JvbnVzOiAxMDAsXG4gICAgaWNvbjogJ1x1MjVDRScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Jlc29uYW5jZV9hcmNoaXRlY3QnLFxuICAgIHRpdGxlOiAnUmVzb25hbmNlIEFyY2hpdGVjdCcsXG4gICAgZGVzY3JpcHRpb246ICdMb2NrIGFsbCA3IFRSQVBQSVNULTEgd29ybGRzIChiXHUyMDEzaCkgaW50byB0aGUgMjQ6MTU6OTo2OjQ6MzoyIGNoYWluLicsXG4gICAgcG9pbnRzQm9udXM6IDM1MCxcbiAgICBpY29uOiAnXHUyN0QwJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnandzdF9hbmFseXN0JyxcbiAgICB0aXRsZTogJ0pXU1QgQW5hbHlzdCcsXG4gICAgZGVzY3JpcHRpb246ICdTY2FuIGFuZCBjbGFzc2lmeSAzIHdvcmxkcyB1c2luZyB0aGUgSldTVCBJbmZyYXJlZCBTY29wZS4nLFxuICAgIHBvaW50c0JvbnVzOiAyMDAsXG4gICAgaWNvbjogJ1x1MjIzRicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Rlcm1pbmF0b3JfY2FydG9ncmFwaGVyJyxcbiAgICB0aXRsZTogJ1Rlcm1pbmF0b3IgQ2FydG9ncmFwaGVyJyxcbiAgICBkZXNjcmlwdGlvbjogJ0NvcnJlY3RseSBsb2cgYWxsIDQgdGVtcGVyYXRlIHRlcm1pbmF0b3Igd29ybGRzIChkLCBlLCBmLCBnKS4nLFxuICAgIHBvaW50c0JvbnVzOiAzMDAsXG4gICAgaWNvbjogJ1x1MjVEMScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3N5c3RlbV9tYXN0ZXInLFxuICAgIHRpdGxlOiAnVFJBUFBJU1QtMSBTeXN0ZW0gTWFzdGVyJyxcbiAgICBkZXNjcmlwdGlvbjogJ0xvY2sgYWxsIDcgb3JiaXRzIGFuZCBldmFsdWF0ZSBhbGwgNyB3b3JsZHMgdG8gdW5sb2NrIFBsYW5ldGFyaXVtIE1vZGUuJyxcbiAgICBwb2ludHNCb251czogNTAwLFxuICAgIGljb246ICdcdTI2MDUnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBbXSA9IFtcbiAge1xuICAgIGlkOiAwLFxuICAgIHRpdGxlOiAnV2VsY29tZSwgRXhvcGxhbmV0IENhcnRvZ3JhcGhlciEnLFxuICAgIGJvZHk6ICc0MCBsaWdodC15ZWFycyBhd2F5LCA3IEVhcnRoLXNpemVkIHdvcmxkcyBodWRkbGUgYXJvdW5kIHRoZSB1bHRyYS1jb29sIFJlZCBEd2FyZiBUUkFQUElTVC0xXHUyMDE0YWxsIHBhY2tlZCBpbnNpZGUgTWVyY3VyeVx1MjAxOXMgb3JiaXQhIFlvdXIgbWlzc2lvbjogcmVzdG9yZSB0aGVpciBvcmJpdGFsIHJlc29uYW5jZSBjaGFpbiBhbmQgc2NhbiBlYWNoIHdvcmxkIHdpdGggSldTVC4nLFxuICAgIGFjdGlvbkhpbnQ6ICdDbGljayBOZXh0IHRvIGxlYXJuIGhvdyB0byBsb2NrIG9yYml0cy4nLFxuICAgIHRhcmdldEhpZ2hsaWdodDogJ2h1ZCcsXG4gIH0sXG4gIHtcbiAgICBpZDogMSxcbiAgICB0aXRsZTogJ1N0ZXAgMTogRHJhZyBXb3JsZHMgSW50byBSZXNvbmFuY2UnLFxuICAgIGJvZHk6ICdHcmFiIGFueSBkcmlmdGluZyBwbGFuZXQgYW5kIGRyYWcgaXQgcmFkaWFsbHkgb250byBpdHMgbWF0Y2hpbmcgZGFzaGVkIHJlc29uYW5jZSByaW5nLiBJZiBpdCBpcyBvdXQgb2YgcGxhY2UsIGdyYXZpdHkgdGVuc2lvbiB3aWxsIGdlbnRseSBudWRnZSB5b3UuIFdoZW4gYWxpZ25lZCwgaXQgbG9ja3MgaW4gd2l0aCBhIGhhcm1vbmljIGNoaW1lIScsXG4gICAgYWN0aW9uSGludDogJ1RyeSBkcmFnZ2luZyBhIHBsYW5ldCBvbnRvIGl0cyBnbG93aW5nIGRhc2hlZCByaW5nLCBvciBjbGljayBOZXh0LicsXG4gICAgdGFyZ2V0SGlnaGxpZ2h0OiAnb3JiaXQnLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgdGl0bGU6ICdTdGVwIDI6IFNjYW4gV2l0aCBKV1NUIEluZnJhcmVkIFNjb3BlJyxcbiAgICBib2R5OiAnQ2xpY2sgb3IgdGFwIGFueSBwbGFuZXQgKG9yIHRvZ2dsZSBKV1NUIFNjb3BlIGluIHRoZSB0b3AgYmFyKSB0byBpbnNwZWN0IGl0cyBpbmZyYXJlZCBoZWF0IGN1cnZlIGFuZCB0aWRhbC1sb2NrZWQgVGVybWluYXRvciBab25lXHUyMDE0dGhlIHR3aWxpZ2h0IGJlbHQgYmV0d2VlbiBwZXJtYW5lbnQgZGF5IGFuZCBuaWdodC4nLFxuICAgIGFjdGlvbkhpbnQ6ICdTZWxlY3QgYW55IHBsYW5ldCB0byBvcGVuIGl0cyBKV1NUIHRlbGVtZXRyeSBwYW5lbC4nLFxuICAgIHRhcmdldEhpZ2hsaWdodDogJ2p3c3QnLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgdGl0bGU6ICdTdGVwIDM6IENsYXNzaWZ5IEhhYml0YWJpbGl0eSAmIFVubG9jayBQbGFuZXRhcml1bScsXG4gICAgYm9keTogJ1VzZSBlYWNoIHdvcmxkXHUyMDE5cyBKV1NUIHRlbXBlcmF0dXJlIGFuZCBzcGVjdHJ1bSB0byBjbGFzc2lmeSBpdCBhcyBUb28gSG90LCBUZW1wZXJhdGUgVGVybWluYXRvciwgb3IgVG9vIENvbGQuIExvY2sgYW5kIGxvZyBhbGwgNyB3b3JsZHMgdG8gdW5sb2NrIFBsYW5ldGFyaXVtIE1vZGUgYW5kIHN0YW5kIG9uIFRSQVBQSVNULTFlIScsXG4gICAgYWN0aW9uSGludDogJ0NsaWNrIFN0YXJ0IE1hcHBpbmcgdG8gYmVnaW4hJyxcbiAgICB0YXJnZXRIaWdobGlnaHQ6ICdldmFsdWF0ZScsXG4gIH0sXG5dO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuLy8gTXVzaWNhbCBmcmVxdWVuY2llcyBtYXBwZWQgdG8gdGhlIFRSQVBQSVNULTEgb3JiaXRhbCByZXNvbmFuY2UgY2hhaW4gKGhpZ2hlciBpbm5lciwgZGVlcGVyIG91dGVyKVxuY29uc3QgUExBTkVUX0ZSRVFTID0gWzU4Ny4zMywgNTIzLjI1LCA0NDAuMCwgMzkyLjAsIDMyOS42MywgMjkzLjY2LCAyMjAuMF07XG5cbmV4cG9ydCBjbGFzcyBTb3VuZEVuZ2luZSB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zOCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAndHJhcHBpc3QxX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXMgPSBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vdHJhcHBpc3RfYW1iaWVudC5tcDMnLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IHJlcy5sb2FkZWQuaW5jbHVkZXMoJ2JnbScpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICh0aGlzLmJnbUxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiAxMjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBuZXh0ID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFuZXh0ICYmIHRoaXMuYmdtTG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDgwMCB9KTtcbiAgICB9XG4gICAgcmV0dXJuIG5leHQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3R4QW5kT3V0KCk6IHsgY3R4OiBBdWRpb0NvbnRleHQ7IG91dDogR2Fpbk5vZGUgfSB8IG51bGwge1xuICAgIGlmICh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuIG51bGw7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHsgY3R4LCBvdXQgfTtcbiAgfVxuXG4gIHBsYXlPcmJpdExvY2soc2xvdEluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBiYXNlID0gUExBTkVUX0ZSRVFTW01hdGgubWF4KDAsIE1hdGgubWluKFBMQU5FVF9GUkVRUy5sZW5ndGggLSAxLCBzbG90SW5kZXgpKV07XG5cbiAgICAvLyBUd28tbm90ZSBoYXJtb25pYyBsb2NrLWluIGJlbGwgKGZ1bmRhbWVudGFsICsgcGVyZmVjdCBmaWZ0aClcbiAgICBbYmFzZSwgYmFzZSAqIDEuNV0uZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9IGlkeCA9PT0gMCA/ICdzaW5lJyA6ICd0cmlhbmdsZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIG5vdyArIGlkeCAqIDAuMDU1KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIGlkeCAqIDAuMDU1KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGlkeCA9PT0gMCA/IDAuMjQgOiAwLjE0LCBub3cgKyBpZHggKiAwLjA1NSArIDAuMDIpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyBpZHggKiAwLjA1NSArIDAuODUpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydChub3cgKyBpZHggKiAwLjA1NSk7XG4gICAgICBvc2Muc3RvcChub3cgKyBpZHggKiAwLjA1NSArIDAuOSk7XG4gICAgfSk7XG4gIH1cblxuICBwbGF5R3Jhdml0eU51ZGdlKCk6IHZvaWQge1xuICAgIGNvbnN0IG5vZGVzID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIW5vZGVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gbm9kZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE2NSwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTEyLCBub3cgKyAwLjE4KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTQwLCBub3cgKyAwLjM0KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4yMiwgbm93ICsgMC4wMyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyAwLjM2KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMzgpO1xuICB9XG5cbiAgcGxheVJlc29uYW5jZVB1bHNlKCk6IHZvaWQge1xuICAgIGNvbnN0IG5vZGVzID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIW5vZGVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gbm9kZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDI5My42Niwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNDQwLCBub3cgKyAwLjQ1KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDgsIG5vdyArIDAuMTIpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgMC41NSk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC42KTtcbiAgfVxuXG4gIHBsYXlKd3N0U2NhbigpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIFs2NjAsIDg4MCwgMTE3NC42Nl0uZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaSAqIDAuMDU1O1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4xMiwgdCArIDAuMDE1KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgdCArIDAuMTYpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjE4KTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlFdmFsU3VjY2VzcygpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIFs0NDAsIDU1NC4zNywgNjU5LjI1LCA4ODBdLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpICogMC4wNztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMTYsIHQgKyAwLjAyKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgdCArIDAuNDgpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjUyKTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlFdmFsSGludCgpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIFsyNjAsIDIyMF0uZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaSAqIDAuMTE7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgdCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjEzLCB0ICsgMC4wMik7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIHQgKyAwLjIyKTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4yNSk7XG4gICAgfSk7XG4gIH1cblxuICBwbGF5QmFkZ2VVbmxvY2soKTogdm9pZCB7XG4gICAgY29uc3Qgbm9kZXMgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghbm9kZXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBub2RlcztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBbMzkyLjAsIDQ5My44OCwgNTg3LjMzLCA3ODMuOTksIDk4Ny43N10uZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjA3NTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMTgsIHQgKyAwLjAyNSk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIHQgKyAwLjY1KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC43KTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlVaUNsaWNrKCk6IHZvaWQge1xuICAgIGNvbnN0IG5vZGVzID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIW5vZGVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gbm9kZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDUyMCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNzYwLCBub3cgKyAwLjA0NSk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjA5LCBub3cgKyAwLjAxKTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIDAuMDcpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDgpO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBQTEFORVRTIH0gZnJvbSAnLi4vZGF0YS90cmFwcGlzdERhdGEnO1xuaW1wb3J0IHR5cGUge1xuICBHYW1lU2NyZWVuLFxuICBIYWJpdGFiaWxpdHlDbGFzcyxcbiAgUGxhbmV0RGF0YSxcbiAgUGxhbmV0SWQsXG4gIFBsYW5ldFJ1bnRpbWVTdGF0ZSxcbiAgVG9vbE1vZGUsXG59IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIFJpcHBsZUVmZmVjdCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgbWF4UmFkaXVzOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIHJpbmdNb2RlOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgVHdpbmtsZVN0YXIge1xuICBueDogbnVtYmVyO1xuICBueTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgT3JiaXRhbFNjZW5lRXZlbnRzIHtcbiAgcmVhZHk6ICgpID0+IHZvaWQ7XG4gIHBsYW5ldExvY2tlZDogKGlkOiBQbGFuZXRJZCwgbG9ja2VkQ291bnQ6IG51bWJlcikgPT4gdm9pZDtcbiAgcGxhbmV0VGVuc2lvbjogKGlkOiBQbGFuZXRJZCwgbWVzc2FnZTogc3RyaW5nKSA9PiB2b2lkO1xuICBwbGFuZXRTZWxlY3RlZDogKGlkOiBQbGFuZXRJZCkgPT4gdm9pZDtcbiAgcmVzb25hbmNlUHVsc2U6ICgpID0+IHZvaWQ7XG4gIHN0YXRlQ2hhbmdlZDogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIE9yYml0YWxTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHB1YmxpYyByZWFkb25seSBidXMgPSBuZXcgRXZlbnRFbWl0dGVyPE9yYml0YWxTY2VuZUV2ZW50cz4oKTtcblxuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc3RhclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzdGFyR2xvd0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBvcmJpdEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBlZmZlY3RHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2hhZG93R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJldGljbGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSBwbGFuZXRTcHJpdGVzID0gbmV3IE1hcDxQbGFuZXRJZCwgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlPigpO1xuICBwcml2YXRlIHBsYW5ldExhYmVscyA9IG5ldyBNYXA8UGxhbmV0SWQsIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0PigpO1xuICBwcml2YXRlIGh6TGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtZXJjdXJ5TGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0ZW5zaW9uVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgc3RhdGVzID0gbmV3IE1hcDxQbGFuZXRJZCwgUGxhbmV0UnVudGltZVN0YXRlPigpO1xuICBwcml2YXRlIHJpcHBsZXM6IFJpcHBsZUVmZmVjdFtdID0gW107XG4gIHByaXZhdGUgc3RhcnM6IFR3aW5rbGVTdGFyW10gPSBbXTtcblxuICBwcml2YXRlIGNlbnRlclggPSA2NDA7XG4gIHByaXZhdGUgY2VudGVyWSA9IDM2MDtcbiAgcHJpdmF0ZSBtYXhPcmJpdFB4ID0gMjgwO1xuXG4gIHByaXZhdGUgc2NyZWVuTW9kZTogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgdG9vbE1vZGU6IFRvb2xNb2RlID0gJ2RyYWcnO1xuICBwcml2YXRlIHNlbGVjdGVkUGxhbmV0OiBQbGFuZXRJZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdnaW5nUGxhbmV0OiBQbGFuZXRJZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHBvaW50ZXJEb3duUG9zID0geyB4OiAwLCB5OiAwIH07XG4gIHByaXZhdGUgcG9pbnRlck1vdmVkRGlzdCA9IDA7XG4gIHByaXZhdGUgcG9pbnRlckRvd25QbGFuZXQ6IFBsYW5ldElkIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBzaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSB0aW1lU2NhbGUgPSAxLjA7XG4gIHByaXZhdGUgc2hvd01lcmN1cnlDb21wYXJlID0gZmFsc2U7XG4gIHByaXZhdGUgaXNQYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0UHVsc2VUaW1lID0gLTEwO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdPcmJpdGFsU2NlbmUnIH0pO1xuICB9XG5cbiAgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnBsYW5ldFNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLnBsYW5ldExhYmVscy5jbGVhcigpO1xuICAgIHRoaXMucmlwcGxlcyA9IFtdO1xuICAgIHRoaXMuZHJhZ2dpbmdQbGFuZXQgPSBudWxsO1xuICAgIHRoaXMucG9pbnRlckRvd25QbGFuZXQgPSBudWxsO1xuICAgIHRoaXMuaXNQYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNpbVRpbWUgPSAwO1xuXG4gICAgLy8gU2VlZCBwcm9jZWR1cmFsIHR3aW5rbGluZyBzdGFycyBkZXRlcm1pbmlzdGljYWxseVxuICAgIHRoaXMuc3RhcnMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY1OyBpKyspIHtcbiAgICAgIGNvbnN0IHNlZWQgPSAoaSAqIDkzMDEgKyA0OTI5NykgJSAyMzMyODA7XG4gICAgICBjb25zdCByMSA9IHNlZWQgLyAyMzMyODA7XG4gICAgICBjb25zdCBzZWVkMiA9IChzZWVkICogOTMwMSArIDQ5Mjk3KSAlIDIzMzI4MDtcbiAgICAgIGNvbnN0IHIyID0gc2VlZDIgLyAyMzMyODA7XG4gICAgICB0aGlzLnN0YXJzLnB1c2goe1xuICAgICAgICBueDogcjEsXG4gICAgICAgIG55OiByMixcbiAgICAgICAgc2l6ZTogMC45ICsgKGkgJSAzKSAqIDAuNixcbiAgICAgICAgcGhhc2U6IChpICogMS4zNykgJSAoTWF0aC5QSSAqIDIpLFxuICAgICAgICBzcGVlZDogMC45ICsgKGkgJSA1KSAqIDAuMzUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zdGF0ZXMuc2l6ZSA9PT0gMCkge1xuICAgICAgdGhpcy5yZXNldFBsYW5ldFN0YXRlcygpO1xuICAgIH1cbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkZWVwX3NwYWNlX2NyaW1zb24nLCAnYXNzZXRzL2JhY2tncm91bmRzL2RlZXBfc3BhY2VfY3JpbXNvbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RyYXBwaXN0MV9zdGFyJywgJ2Fzc2V0cy9zcHJpdGVzL3RyYXBwaXN0MV9zdGFyLnBuZycpO1xuICAgIGZvciAoY29uc3QgcCBvZiBQTEFORVRTKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UocC5zcHJpdGVLZXksIGBhc3NldHMvc3ByaXRlcy8ke3Auc3ByaXRlS2V5fS5wbmdgKTtcbiAgICB9XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2RlZXBfc3BhY2VfY3JpbXNvbicpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5zdGFyR2xvd0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMSk7XG4gICAgdGhpcy5vcmJpdEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG5cbiAgICB0aGlzLnN0YXJTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICd0cmFwcGlzdDFfc3RhcicpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDQpO1xuXG4gICAgdGhpcy5lZmZlY3RHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuXG4gICAgZm9yIChjb25zdCBwIG9mIFBMQU5FVFMpIHtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgwLCAwLCBwLnNwcml0ZUtleSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgLnNldERlcHRoKDYpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAgIHNwcml0ZS5zZXREYXRhKCdwbGFuZXRJZCcsIHAuaWQpO1xuICAgICAgdGhpcy5wbGFuZXRTcHJpdGVzLnNldChwLmlkLCBzcHJpdGUpO1xuXG4gICAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGAxJHtwLmlkfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNmZmU1ZGMnLFxuICAgICAgICAgIHN0cm9rZTogJyMwYTA3MTAnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAgIC5zZXREZXB0aCg5KTtcbiAgICAgIHRoaXMucGxhbmV0TGFiZWxzLnNldChwLmlkLCBsYWJlbCk7XG4gICAgfVxuXG4gICAgdGhpcy5zaGFkb3dHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDcpO1xuICAgIHRoaXMucmV0aWNsZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOCk7XG5cbiAgICB0aGlzLmh6TGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0hBQklUQUJMRSBaT05FIChkXHUyMDEzZyknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjNmZmZmU5JyxcbiAgICAgICAgc3Ryb2tlOiAnIzA5MDcwZicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldEFscGhhKDAuNzIpXG4gICAgICAuc2V0RGVwdGgoMyk7XG5cbiAgICB0aGlzLm1lcmN1cnlMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQUxMIDcgV09STERTIEZJVCBJTlNJREUgMTYlIE9GIE1FUkNVUllcdTIwMTlTIE9SQklUICgwLjM5IEFVKScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyNmZmQxNjYnLFxuICAgICAgICBzdHJva2U6ICcjMDkwNzBmJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSlcbiAgICAgIC5zZXREZXB0aCgzKTtcblxuICAgIHRoaXMudGVuc2lvblRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmY5YjdhJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgyNCwgOSwgMTYsIDAuODYpJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiAxMCwgeTogNSB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgLnNldERlcHRoKDEyKVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5iaW5kUG9pbnRlcklucHV0KCk7XG5cbiAgICB0aGlzLmhhbmRsZVJlc2l6ZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmhhbmRsZVJlc2l6ZShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnVwZGF0ZVBsYW5ldFBvc2l0aW9uc0FuZFZpc3VhbHMoKTtcbiAgICB0aGlzLmJ1cy5lbWl0KCdyZWFkeScpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0UGxhbmV0U3RhdGVzKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhdGVzLmNsZWFyKCk7XG4gICAgUExBTkVUUy5mb3JFYWNoKChwLCBpZHgpID0+IHtcbiAgICAgIHRoaXMuc3RhdGVzLnNldChwLmlkLCB7XG4gICAgICAgIGlkOiBwLmlkLFxuICAgICAgICBjdXJyZW50UmFkaXVzTm9ybTogcC5pbml0aWFsUmFkaXVzTm9ybSxcbiAgICAgICAgdGFyZ2V0UmFkaXVzTm9ybTogcC50YXJnZXRSYWRpdXNOb3JtLFxuICAgICAgICBhbmdsZVJhZDogKGlkeCAqIDEuMTUgKyAwLjQpICUgKE1hdGguUEkgKiAyKSxcbiAgICAgICAgbG9ja2VkOiBmYWxzZSxcbiAgICAgICAgaW5zcGVjdGVkOiBmYWxzZSxcbiAgICAgICAgZXZhbHVhdGVkOiBmYWxzZSxcbiAgICAgICAgZXZhbHVhdGVkQ2xhc3M6IG51bGwsXG4gICAgICAgIHRlbnNpb25UaW1lcjogMCxcbiAgICAgICAgdGVuc2lvbk1lc3NhZ2U6ICcnLFxuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgaHlkcmF0ZUZyb21TYXZlKGxvY2tlZElkczogUGxhbmV0SWRbXSwgZXZhbHVhdGVkSWRzOiBQbGFuZXRJZFtdKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBwIG9mIFBMQU5FVFMpIHtcbiAgICAgIGNvbnN0IHN0ID0gdGhpcy5zdGF0ZXMuZ2V0KHAuaWQpO1xuICAgICAgaWYgKCFzdCkgY29udGludWU7XG4gICAgICBpZiAobG9ja2VkSWRzLmluY2x1ZGVzKHAuaWQpKSB7XG4gICAgICAgIHN0LmxvY2tlZCA9IHRydWU7XG4gICAgICAgIHN0LmN1cnJlbnRSYWRpdXNOb3JtID0gcC50YXJnZXRSYWRpdXNOb3JtO1xuICAgICAgfVxuICAgICAgaWYgKGV2YWx1YXRlZElkcy5pbmNsdWRlcyhwLmlkKSkge1xuICAgICAgICBzdC5pbnNwZWN0ZWQgPSB0cnVlO1xuICAgICAgICBzdC5ldmFsdWF0ZWQgPSB0cnVlO1xuICAgICAgICBzdC5ldmFsdWF0ZWRDbGFzcyA9IHAuaGFiQ2xhc3M7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuYnVzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcpO1xuICB9XG5cbiAgcHVibGljIHNldFNjcmVlbk1vZGUobW9kZTogR2FtZVNjcmVlbik6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuTW9kZSA9IG1vZGU7XG4gICAgaWYgKG1vZGUgPT09ICdwbGFuZXRhcml1bScpIHtcbiAgICAgIC8vIEVuc3VyZSBhbGwgcGxhbmV0cyBzaXQgaW4gZXhhY3QgcmVzb25hbmNlIGluIHBsYW5ldGFyaXVtIG1vZGVcbiAgICAgIGZvciAoY29uc3QgcCBvZiBQTEFORVRTKSB7XG4gICAgICAgIGNvbnN0IHN0ID0gdGhpcy5zdGF0ZXMuZ2V0KHAuaWQpO1xuICAgICAgICBpZiAoc3QpIHtcbiAgICAgICAgICBzdC5jdXJyZW50UmFkaXVzTm9ybSA9IHAudGFyZ2V0UmFkaXVzTm9ybTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmhhbmRsZVJlc2l6ZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gIH1cblxuICBwdWJsaWMgc2V0VG9vbE1vZGUobW9kZTogVG9vbE1vZGUpOiB2b2lkIHtcbiAgICB0aGlzLnRvb2xNb2RlID0gbW9kZTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTZWxlY3RlZFBsYW5ldChpZDogUGxhbmV0SWQgfCBudWxsKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RlZFBsYW5ldCA9IGlkO1xuICAgIGlmIChpZCkge1xuICAgICAgY29uc3Qgc3QgPSB0aGlzLnN0YXRlcy5nZXQoaWQpO1xuICAgICAgaWYgKHN0KSBzdC5pbnNwZWN0ZWQgPSB0cnVlO1xuICAgIH1cbiAgICB0aGlzLmhhbmRsZVJlc2l6ZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gIH1cblxuICBwdWJsaWMgc2V0VGltZVNjYWxlKHNjYWxlOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpbWVTY2FsZSA9IE1hdGgubWF4KDAuMiwgTWF0aC5taW4oNC4wLCBzY2FsZSkpO1xuICB9XG5cbiAgcHVibGljIHNldE1lcmN1cnlDb21wYXJlKHNob3c6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnNob3dNZXJjdXJ5Q29tcGFyZSA9IHNob3c7XG4gICAgaWYgKHRoaXMubWVyY3VyeUxhYmVsKSB7XG4gICAgICB0aGlzLm1lcmN1cnlMYWJlbC5zZXRWaXNpYmxlKHNob3cpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocGF1c2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5pc1BhdXNlZCA9IHBhdXNlZDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRQbGFuZXRTdGF0ZXMoKTogTWFwPFBsYW5ldElkLCBQbGFuZXRSdW50aW1lU3RhdGU+IHtcbiAgICByZXR1cm4gdGhpcy5zdGF0ZXM7XG4gIH1cblxuICBwdWJsaWMgZ2V0TG9ja2VkQ291bnQoKTogbnVtYmVyIHtcbiAgICBsZXQgY291bnQgPSAwO1xuICAgIHRoaXMuc3RhdGVzLmZvckVhY2goKHMpID0+IHtcbiAgICAgIGlmIChzLmxvY2tlZCkgY291bnQrKztcbiAgICB9KTtcbiAgICByZXR1cm4gY291bnQ7XG4gIH1cblxuICBwdWJsaWMgZ2V0RXZhbHVhdGVkQ291bnQoKTogbnVtYmVyIHtcbiAgICBsZXQgY291bnQgPSAwO1xuICAgIHRoaXMuc3RhdGVzLmZvckVhY2goKHMpID0+IHtcbiAgICAgIGlmIChzLmV2YWx1YXRlZCkgY291bnQrKztcbiAgICB9KTtcbiAgICByZXR1cm4gY291bnQ7XG4gIH1cblxuICBwdWJsaWMgZ2V0UmVzb25hbmNlU3RhYmlsaXR5KCk6IG51bWJlciB7XG4gICAgbGV0IHN1bSA9IDA7XG4gICAgZm9yIChjb25zdCBwIG9mIFBMQU5FVFMpIHtcbiAgICAgIGNvbnN0IHN0ID0gdGhpcy5zdGF0ZXMuZ2V0KHAuaWQpO1xuICAgICAgaWYgKCFzdCkgY29udGludWU7XG4gICAgICBpZiAoc3QubG9ja2VkKSB7XG4gICAgICAgIHN1bSArPSAxO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgZXJyID0gTWF0aC5hYnMoc3QuY3VycmVudFJhZGl1c05vcm0gLSBwLnRhcmdldFJhZGl1c05vcm0pO1xuICAgICAgICBzdW0gKz0gTWF0aC5tYXgoMCwgMSAtIGVyciAvIDAuMTQpICogMC41NTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIE1hdGgucm91bmQoKHN1bSAvIFBMQU5FVFMubGVuZ3RoKSAqIDEwMCk7XG4gIH1cblxuICBwdWJsaWMgbWFya0V2YWx1YXRlZChpZDogUGxhbmV0SWQsIGNob2ljZTogSGFiaXRhYmlsaXR5Q2xhc3MpOiB2b2lkIHtcbiAgICBjb25zdCBzdCA9IHRoaXMuc3RhdGVzLmdldChpZCk7XG4gICAgaWYgKCFzdCkgcmV0dXJuO1xuICAgIHN0Lmluc3BlY3RlZCA9IHRydWU7XG4gICAgc3QuZXZhbHVhdGVkID0gdHJ1ZTtcbiAgICBzdC5ldmFsdWF0ZWRDbGFzcyA9IGNob2ljZTtcbiAgICBjb25zdCBwb3MgPSB0aGlzLmdldFBsYW5ldFNjcmVlblBvcyhpZCk7XG4gICAgdGhpcy5yaXBwbGVzLnB1c2goe1xuICAgICAgeDogcG9zLngsXG4gICAgICB5OiBwb3MueSxcbiAgICAgIHJhZGl1czogMTQsXG4gICAgICBtYXhSYWRpdXM6IDY4LFxuICAgICAgYWxwaGE6IDAuOTUsXG4gICAgICBjb2xvcjogMHg0ZWU2YzgsXG4gICAgICByaW5nTW9kZTogZmFsc2UsXG4gICAgfSk7XG4gICAgdGhpcy5idXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gIH1cblxuICBwdWJsaWMgbG9ja1BsYW5ldChpZDogUGxhbmV0SWQpOiBib29sZWFuIHtcbiAgICBjb25zdCBzdCA9IHRoaXMuc3RhdGVzLmdldChpZCk7XG4gICAgY29uc3QgZGF0YSA9IFBMQU5FVFMuZmluZCgocCkgPT4gcC5pZCA9PT0gaWQpO1xuICAgIGlmICghc3QgfHwgIWRhdGEgfHwgc3QubG9ja2VkKSByZXR1cm4gZmFsc2U7XG5cbiAgICBzdC5sb2NrZWQgPSB0cnVlO1xuICAgIHN0LmN1cnJlbnRSYWRpdXNOb3JtID0gZGF0YS50YXJnZXRSYWRpdXNOb3JtO1xuICAgIHN0LnRlbnNpb25UaW1lciA9IDA7XG4gICAgc3QudGVuc2lvbk1lc3NhZ2UgPSAnJztcblxuICAgIC8vIEV4cGFuZGluZyBoYXJtb25pYyByaW5nIHJpcHBsZSBmcm9tIGNlbnRlclxuICAgIHRoaXMucmlwcGxlcy5wdXNoKHtcbiAgICAgIHg6IHRoaXMuY2VudGVyWCxcbiAgICAgIHk6IHRoaXMuY2VudGVyWSxcbiAgICAgIHJhZGl1czogZGF0YS50YXJnZXRSYWRpdXNOb3JtICogdGhpcy5tYXhPcmJpdFB4LFxuICAgICAgbWF4UmFkaXVzOiBkYXRhLnRhcmdldFJhZGl1c05vcm0gKiB0aGlzLm1heE9yYml0UHggKyAzOCxcbiAgICAgIGFscGhhOiAwLjk1LFxuICAgICAgY29sb3I6IDB4NjRkZmRmLFxuICAgICAgcmluZ01vZGU6IHRydWUsXG4gICAgfSk7XG5cbiAgICBjb25zdCBwb3MgPSB0aGlzLmdldFBsYW5ldFNjcmVlblBvcyhpZCk7XG4gICAgdGhpcy5yaXBwbGVzLnB1c2goe1xuICAgICAgeDogcG9zLngsXG4gICAgICB5OiBwb3MueSxcbiAgICAgIHJhZGl1czogMTIsXG4gICAgICBtYXhSYWRpdXM6IDU2LFxuICAgICAgYWxwaGE6IDAuOTUsXG4gICAgICBjb2xvcjogMHhmZmQxNjYsXG4gICAgICByaW5nTW9kZTogZmFsc2UsXG4gICAgfSk7XG5cbiAgICB0aGlzLmJ1cy5lbWl0KCdwbGFuZXRMb2NrZWQnLCBpZCwgdGhpcy5nZXRMb2NrZWRDb3VudCgpKTtcbiAgICB0aGlzLmJ1cy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRQbGFuZXRTY3JlZW5Qb3MoaWQ6IFBsYW5ldElkKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCBzdCA9IHRoaXMuc3RhdGVzLmdldChpZCk7XG4gICAgaWYgKCFzdCkgcmV0dXJuIHsgeDogdGhpcy5jZW50ZXJYLCB5OiB0aGlzLmNlbnRlclkgfTtcbiAgICBjb25zdCByID0gc3QuY3VycmVudFJhZGl1c05vcm0gKiB0aGlzLm1heE9yYml0UHg7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IHRoaXMuY2VudGVyWCArIE1hdGguY29zKHN0LmFuZ2xlUmFkKSAqIHIsXG4gICAgICB5OiB0aGlzLmNlbnRlclkgKyBNYXRoLnNpbihzdC5hbmdsZVJhZCkgKiByLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgZ2V0Q2VudGVyKCk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHsgeDogdGhpcy5jZW50ZXJYLCB5OiB0aGlzLmNlbnRlclkgfTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFBvaW50ZXJJbnB1dCgpOiB2b2lkIHtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3RpdGxlJykgcmV0dXJuO1xuICAgICAgdGhpcy5wb2ludGVyRG93blBvcyA9IHsgeDogcG9pbnRlci54LCB5OiBwb2ludGVyLnkgfTtcbiAgICAgIHRoaXMucG9pbnRlck1vdmVkRGlzdCA9IDA7XG5cbiAgICAgIGNvbnN0IGhpdElkID0gdGhpcy5maW5kUGxhbmV0QXQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgdGhpcy5wb2ludGVyRG93blBsYW5ldCA9IGhpdElkO1xuXG4gICAgICBpZiAoaGl0SWQgJiYgdGhpcy50b29sTW9kZSA9PT0gJ2RyYWcnICYmIHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGNvbnN0IHN0ID0gdGhpcy5zdGF0ZXMuZ2V0KGhpdElkKTtcbiAgICAgICAgaWYgKHN0ICYmICFzdC5sb2NrZWQpIHtcbiAgICAgICAgICB0aGlzLmRyYWdnaW5nUGxhbmV0ID0gaGl0SWQ7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXBvaW50ZXIuaXNEb3duKSByZXR1cm47XG4gICAgICBjb25zdCBkeCA9IHBvaW50ZXIueCAtIHRoaXMucG9pbnRlckRvd25Qb3MueDtcbiAgICAgIGNvbnN0IGR5ID0gcG9pbnRlci55IC0gdGhpcy5wb2ludGVyRG93blBvcy55O1xuICAgICAgdGhpcy5wb2ludGVyTW92ZWREaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuXG4gICAgICBpZiAodGhpcy5kcmFnZ2luZ1BsYW5ldCkge1xuICAgICAgICBjb25zdCBzdCA9IHRoaXMuc3RhdGVzLmdldCh0aGlzLmRyYWdnaW5nUGxhbmV0KTtcbiAgICAgICAgaWYgKCFzdCB8fCBzdC5sb2NrZWQpIHJldHVybjtcbiAgICAgICAgY29uc3QgZGlzdFB4ID0gTWF0aC5oeXBvdChwb2ludGVyLnggLSB0aGlzLmNlbnRlclgsIHBvaW50ZXIueSAtIHRoaXMuY2VudGVyWSk7XG4gICAgICAgIGNvbnN0IG5vcm0gPSBQaGFzZXIuTWF0aC5DbGFtcChkaXN0UHggLyBNYXRoLm1heCg4MCwgdGhpcy5tYXhPcmJpdFB4KSwgMC4xNiwgMC45OSk7XG4gICAgICAgIHN0LmN1cnJlbnRSYWRpdXNOb3JtID0gbm9ybTtcbiAgICAgICAgc3QuYW5nbGVSYWQgPSBNYXRoLmF0YW4yKHBvaW50ZXIueSAtIHRoaXMuY2VudGVyWSwgcG9pbnRlci54IC0gdGhpcy5jZW50ZXJYKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmRyYWdnaW5nUGxhbmV0KSB7XG4gICAgICAgIGNvbnN0IGlkID0gdGhpcy5kcmFnZ2luZ1BsYW5ldDtcbiAgICAgICAgdGhpcy5kcmFnZ2luZ1BsYW5ldCA9IG51bGw7XG4gICAgICAgIGlmICh0aGlzLnBvaW50ZXJNb3ZlZERpc3QgPCA5KSB7XG4gICAgICAgICAgLy8gVHJlYXQgYXMgYSB0YXAvY2xpY2sgdG8gaW5zcGVjdCB3aXRoIEpXU1QhXG4gICAgICAgICAgdGhpcy5zZWxlY3RQbGFuZXQoaWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMucmVsZWFzZURyYWdnZWRQbGFuZXQoaWQpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMucG9pbnRlckRvd25QbGFuZXQgPSBudWxsO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnBvaW50ZXJEb3duUGxhbmV0ICYmIHRoaXMucG9pbnRlck1vdmVkRGlzdCA8IDEyKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0UGxhbmV0KHRoaXMucG9pbnRlckRvd25QbGFuZXQpO1xuICAgICAgfVxuICAgICAgdGhpcy5wb2ludGVyRG93blBsYW5ldCA9IG51bGw7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNlbGVjdFBsYW5ldChpZDogUGxhbmV0SWQpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkUGxhbmV0ID0gaWQ7XG4gICAgY29uc3Qgc3QgPSB0aGlzLnN0YXRlcy5nZXQoaWQpO1xuICAgIGlmIChzdCkgc3QuaW5zcGVjdGVkID0gdHJ1ZTtcbiAgICB0aGlzLmJ1cy5lbWl0KCdwbGFuZXRTZWxlY3RlZCcsIGlkKTtcbiAgICB0aGlzLmJ1cy5lbWl0KCdzdGF0ZUNoYW5nZWQnKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVsZWFzZURyYWdnZWRQbGFuZXQoaWQ6IFBsYW5ldElkKTogdm9pZCB7XG4gICAgY29uc3Qgc3QgPSB0aGlzLnN0YXRlcy5nZXQoaWQpO1xuICAgIGNvbnN0IGRhdGEgPSBQTEFORVRTLmZpbmQoKHApID0+IHAuaWQgPT09IGlkKTtcbiAgICBpZiAoIXN0IHx8ICFkYXRhIHx8IHN0LmxvY2tlZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgZGlmZiA9IHN0LmN1cnJlbnRSYWRpdXNOb3JtIC0gZGF0YS50YXJnZXRSYWRpdXNOb3JtO1xuICAgIGNvbnN0IHNuYXBUb2xlcmFuY2UgPSAwLjA0ODtcblxuICAgIGlmIChNYXRoLmFicyhkaWZmKSA8PSBzbmFwVG9sZXJhbmNlKSB7XG4gICAgICB0aGlzLmxvY2tQbGFuZXQoaWQpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBHZW50bGUgZ3Jhdml0eS10ZW5zaW9uIG51ZGdlIGJhY2sgc2xpZ2h0bHkgdG93YXJkIHJlc29uYW50IHJpbmdcbiAgICAgIGNvbnN0IGRpck1zZyA9XG4gICAgICAgIGRpZmYgPCAwXG4gICAgICAgICAgPyBgJHtkYXRhLm5hbWV9OiBUb28gY2xvc2UhIEdyYXZpdHkgdHVncyBvdXR3YXJkIHRvd2FyZCBpdHMgcmVzb25hbnQgcmluZy5gXG4gICAgICAgICAgOiBgJHtkYXRhLm5hbWV9OiBUb28gZmFyISBQdWxsIGlud2FyZCB0b3dhcmQgaXRzIHJlc29uYW50IHJpbmcuYDtcbiAgICAgIHN0LmN1cnJlbnRSYWRpdXNOb3JtID0gc3QuY3VycmVudFJhZGl1c05vcm0gLSBkaWZmICogMC4yNTtcbiAgICAgIHN0LnRlbnNpb25UaW1lciA9IDIuNjtcbiAgICAgIHN0LnRlbnNpb25NZXNzYWdlID0gZGlyTXNnO1xuXG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmdldFBsYW5ldFNjcmVlblBvcyhpZCk7XG4gICAgICB0aGlzLnJpcHBsZXMucHVzaCh7XG4gICAgICAgIHg6IHBvcy54LFxuICAgICAgICB5OiBwb3MueSxcbiAgICAgICAgcmFkaXVzOiAxMCxcbiAgICAgICAgbWF4UmFkaXVzOiA0NixcbiAgICAgICAgYWxwaGE6IDAuOSxcbiAgICAgICAgY29sb3I6IDB4ZmY1OTY0LFxuICAgICAgICByaW5nTW9kZTogZmFsc2UsXG4gICAgICB9KTtcblxuICAgICAgdGhpcy5idXMuZW1pdCgncGxhbmV0VGVuc2lvbicsIGlkLCBkaXJNc2cpO1xuICAgICAgdGhpcy5idXMuZW1pdCgnc3RhdGVDaGFuZ2VkJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5kUGxhbmV0QXQoeDogbnVtYmVyLCB5OiBudW1iZXIpOiBQbGFuZXRJZCB8IG51bGwge1xuICAgIGxldCBjbG9zZXN0OiBQbGFuZXRJZCB8IG51bGwgPSBudWxsO1xuICAgIGxldCBiZXN0RGlzdCA9IDQyOyAvLyBnZW5lcm91cyA0NHB4KyB0b3VjaC1mcmllbmRseSBoaXQgcmFkaXVzXG4gICAgZm9yIChjb25zdCBwIG9mIFBMQU5FVFMpIHtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0UGxhbmV0U2NyZWVuUG9zKHAuaWQpO1xuICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QoeCAtIHBvcy54LCB5IC0gcG9zLnkpO1xuICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgIGNsb3Nlc3QgPSBwLmlkO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gY2xvc2VzdDtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJnSW1hZ2UpIHJldHVybjtcblxuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSBoZWlnaHQgPiB3aWR0aDtcbiAgICBjb25zdCBodWRUb3AgPSBpc1BvcnRyYWl0ID8gOTIgOiA3MDtcbiAgICBjb25zdCBodWRCb3R0b20gPSBpc1BvcnRyYWl0ID8gODYgOiA2NDtcbiAgICBjb25zdCByaWdodFJlc2VydmUgPVxuICAgICAgIWlzUG9ydHJhaXQgJiYgdGhpcy5zZWxlY3RlZFBsYW5ldCAmJiB0aGlzLnNjcmVlbk1vZGUgPT09ICdwbGF5aW5nJ1xuICAgICAgICA/IE1hdGgubWluKDM3MCwgd2lkdGggKiAwLjM0KVxuICAgICAgICA6IDA7XG5cbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyMjAsIHdpZHRoIC0gcmlnaHRSZXNlcnZlIC0gMzIpO1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDIyMCwgaGVpZ2h0IC0gaHVkVG9wIC0gaHVkQm90dG9tKTtcblxuICAgIHRoaXMuY2VudGVyWCA9ICh3aWR0aCAtIHJpZ2h0UmVzZXJ2ZSkgKiAwLjU7XG4gICAgdGhpcy5jZW50ZXJZID0gaHVkVG9wICsgYXZhaWxIICogMC41O1xuICAgIHRoaXMubWF4T3JiaXRQeCA9IE1hdGgubWF4KDEwNSwgTWF0aC5taW4oYXZhaWxXLCBhdmFpbEgpICogMC40NjUpO1xuXG4gICAgLy8gQ292ZXIgYmFja2dyb3VuZCBzZWFtbGVzc2x5XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHdpZHRoIC8gMjA0OCwgaGVpZ2h0IC8gMTAyNCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHdpZHRoICogMC41LCBoZWlnaHQgKiAwLjUpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgLy8gU2NhbGUgY2VudHJhbCBSZWQgRHdhcmYgc3RhciBwcm9wb3J0aW9uYWxseVxuICAgIGNvbnN0IHN0YXJEaXNwbGF5UHggPSBNYXRoLm1heCg0NiwgTWF0aC5taW4oOTIsIHRoaXMubWF4T3JiaXRQeCAqIDAuMjkpKTtcbiAgICB0aGlzLnN0YXJTcHJpdGVcbiAgICAgIC5zZXRQb3NpdGlvbih0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSlcbiAgICAgIC5zZXRTY2FsZShzdGFyRGlzcGxheVB4IC8gMzQ3KTtcblxuICAgIC8vIFBvc2l0aW9uIGhhYml0YWJsZSB6b25lICYgTWVyY3VyeSBjb21wYXJpc29uIGxhYmVsc1xuICAgIGNvbnN0IGh6TWlkUiA9ICgoMC40NSArIDAuODEpICogMC41KSAqIHRoaXMubWF4T3JiaXRQeDtcbiAgICB0aGlzLmh6TGFiZWwuc2V0UG9zaXRpb24odGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclkgLSBoek1pZFIgLSAyKTtcbiAgICB0aGlzLm1lcmN1cnlMYWJlbC5zZXRQb3NpdGlvbih0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSArIHRoaXMubWF4T3JiaXRQeCArIDE4KTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YU1zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc1BhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGFNcyAvIDEwMDApO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNpbVRpbWUgKz0gZHQgKiB0aGlzLnRpbWVTY2FsZTtcblxuICAgIC8vIEdlbnRsZSBwdWxzZSBvbiBjZW50cmFsIFJlZCBEd2FyZlxuICAgIGlmICh0aGlzLnN0YXJTcHJpdGUpIHtcbiAgICAgIHRoaXMuc3RhclNwcml0ZS5yb3RhdGlvbiArPSBkdCAqIDAuMDggKiB0aGlzLnRpbWVTY2FsZTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgb3JiaXRhbCBhbmdsZXMgdXNpbmcgS2VwbGVyJ3MgM3JkIExhdyBzY2FsZWQgdG8gTGFwbGFjZSByYXRpb3NcbiAgICAvLyBMb2NrZWQgd29ybGRzIG9yYml0IGF0IGV4YWN0IDI0OjE1Ojk6Njo0OjM6MiBoYXJtb25pYyBzcGVlZHNcbiAgICBjb25zdCBiYXNlT3V0ZXJPbWVnYSA9IDAuMjQ7IC8vIHJhZC9zZWMgZm9yIHBsYW5ldCBoIChyZXNvbmFuY2VOdW1iZXIgMilcbiAgICBsZXQgbG9ja2VkQWxpZ25lZENvdW50ID0gMDtcblxuICAgIGZvciAoY29uc3QgcCBvZiBQTEFORVRTKSB7XG4gICAgICBjb25zdCBzdCA9IHRoaXMuc3RhdGVzLmdldChwLmlkKTtcbiAgICAgIGlmICghc3QpIGNvbnRpbnVlO1xuXG4gICAgICBpZiAoc3QudGVuc2lvblRpbWVyID4gMCkge1xuICAgICAgICBzdC50ZW5zaW9uVGltZXIgPSBNYXRoLm1heCgwLCBzdC50ZW5zaW9uVGltZXIgLSBkdCk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLmRyYWdnaW5nUGxhbmV0ICE9PSBwLmlkKSB7XG4gICAgICAgIC8vIEV4YWN0IHJlc29uYW5jZSBzcGVlZCB3aGVuIGxvY2tlZDsgS2VwbGVyaWFuIHJeKC0zLzIpIHNoaWZ0IHdoZW4gZGlzcGxhY2VkXG4gICAgICAgIGNvbnN0IGxvY2tlZE9tZWdhID0gYmFzZU91dGVyT21lZ2EgKiAocC5yZXNvbmFuY2VOdW1iZXIgLyAyKTtcbiAgICAgICAgY29uc3QgcmFkaXVzUmF0aW8gPSBwLnRhcmdldFJhZGl1c05vcm0gLyBNYXRoLm1heCgwLjEyLCBzdC5jdXJyZW50UmFkaXVzTm9ybSk7XG4gICAgICAgIGNvbnN0IG9tZWdhID0gc3QubG9ja2VkID8gbG9ja2VkT21lZ2EgOiBsb2NrZWRPbWVnYSAqIE1hdGgucG93KHJhZGl1c1JhdGlvLCAxLjUpO1xuICAgICAgICBzdC5hbmdsZVJhZCA9IChzdC5hbmdsZVJhZCArIG9tZWdhICogZHQgKiB0aGlzLnRpbWVTY2FsZSkgJSAoTWF0aC5QSSAqIDIpO1xuICAgICAgfVxuXG4gICAgICBpZiAoc3QubG9ja2VkICYmIE1hdGguYWJzKE1hdGguc2luKHN0LmFuZ2xlUmFkKSkgPCAwLjA2ICYmIE1hdGguY29zKHN0LmFuZ2xlUmFkKSA+IDApIHtcbiAgICAgICAgbG9ja2VkQWxpZ25lZENvdW50Kys7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVHJpZ2dlciBzdWJ0bGUgaGFybW9uaWMgcHVsc2Ugd2hlbiAyKyBsb2NrZWQgcGxhbmV0cyBjcm9zcyBjb25qdW5jdGlvbiB0b2dldGhlclxuICAgIGlmIChcbiAgICAgIHRoaXMuc2NyZWVuTW9kZSAhPT0gJ3RpdGxlJyAmJlxuICAgICAgbG9ja2VkQWxpZ25lZENvdW50ID49IDIgJiZcbiAgICAgIHRoaXMuc2ltVGltZSAtIHRoaXMubGFzdFB1bHNlVGltZSA+IDIuMlxuICAgICkge1xuICAgICAgdGhpcy5sYXN0UHVsc2VUaW1lID0gdGhpcy5zaW1UaW1lO1xuICAgICAgdGhpcy5yaXBwbGVzLnB1c2goe1xuICAgICAgICB4OiB0aGlzLmNlbnRlclgsXG4gICAgICAgIHk6IHRoaXMuY2VudGVyWSxcbiAgICAgICAgcmFkaXVzOiB0aGlzLm1heE9yYml0UHggKiAwLjE2LFxuICAgICAgICBtYXhSYWRpdXM6IHRoaXMubWF4T3JiaXRQeCAqIDAuOTYsXG4gICAgICAgIGFscGhhOiAwLjM1LFxuICAgICAgICBjb2xvcjogMHhmZjZiNmIsXG4gICAgICAgIHJpbmdNb2RlOiB0cnVlLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCdyZXNvbmFuY2VQdWxzZScpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSByaXBwbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucmlwcGxlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgciA9IHRoaXMucmlwcGxlc1tpXTtcbiAgICAgIHIucmFkaXVzICs9IChyLm1heFJhZGl1cyAtIHIucmFkaXVzKSAqIE1hdGgubWluKDEsIGR0ICogNC4yKSArIGR0ICogMjQ7XG4gICAgICByLmFscGhhIC09IGR0ICogMS4xNTtcbiAgICAgIGlmIChyLmFscGhhIDw9IDAuMDIgfHwgci5yYWRpdXMgPj0gci5tYXhSYWRpdXMpIHtcbiAgICAgICAgdGhpcy5yaXBwbGVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZVBsYW5ldFBvc2l0aW9uc0FuZFZpc3VhbHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGxhbmV0UG9zaXRpb25zQW5kVmlzdWFscygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMub3JiaXRHZnggfHwgIXRoaXMuc3Rhckdsb3dHZngpIHJldHVybjtcblxuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIC8vIDEuIFR3aW5rbGluZyBzdGFycyArIGNyaW1zb24gc3RhcmxpZ2h0IHJhZGlhbCBibG9vbVxuICAgIHRoaXMuc3Rhckdsb3dHZnguY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdGFycykge1xuICAgICAgY29uc3QgYWxwaGEgPSAwLjI1ICsgMC41NSAqICgwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiBzLnNwZWVkICsgcy5waGFzZSkpO1xuICAgICAgdGhpcy5zdGFyR2xvd0dmeC5maWxsU3R5bGUoMHhmZmQ5Y2YsIGFscGhhKTtcbiAgICAgIHRoaXMuc3Rhckdsb3dHZnguZmlsbENpcmNsZShzLm54ICogdywgcy5ueSAqIGgsIHMuc2l6ZSk7XG4gICAgfVxuXG4gICAgY29uc3QgcHVsc2UgPSAxICsgMC4wNDUgKiBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAyLjQpO1xuICAgIGNvbnN0IGdsb3dMYXllcnMgPSBbXG4gICAgICB7IHI6IHRoaXMubWF4T3JiaXRQeCAqIDAuODUgKiBwdWxzZSwgYTogMC4wNDUsIGM6IDB4YjgxZDI0IH0sXG4gICAgICB7IHI6IHRoaXMubWF4T3JiaXRQeCAqIDAuNTIgKiBwdWxzZSwgYTogMC4wNzUsIGM6IDB4ZDkyNjJlIH0sXG4gICAgICB7IHI6IHRoaXMubWF4T3JiaXRQeCAqIDAuMjggKiBwdWxzZSwgYTogMC4xNCwgYzogMHhmZjRkM2QgfSxcbiAgICAgIHsgcjogdGhpcy5tYXhPcmJpdFB4ICogMC4xNyAqIHB1bHNlLCBhOiAwLjIyLCBjOiAweGZmODU1MiB9LFxuICAgIF07XG4gICAgZm9yIChjb25zdCBnIG9mIGdsb3dMYXllcnMpIHtcbiAgICAgIHRoaXMuc3Rhckdsb3dHZnguZmlsbFN0eWxlKGcuYywgZy5hKTtcbiAgICAgIHRoaXMuc3Rhckdsb3dHZnguZmlsbENpcmNsZSh0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSwgZy5yKTtcbiAgICB9XG5cbiAgICAvLyAyLiBIYWJpdGFibGUgem9uZSBiYW5kICYgb3JiaXRhbCByaW5nc1xuICAgIHRoaXMub3JiaXRHZnguY2xlYXIoKTtcblxuICAgIC8vIFN1YnRsZSBIYWJpdGFibGUgWm9uZSBhbm51bGFyIHRpbnQgKG9yYml0cyBkIHRvIGcpXG4gICAgY29uc3QgaHpJbm5lciA9IDAuNDIgKiB0aGlzLm1heE9yYml0UHg7XG4gICAgY29uc3QgaHpPdXRlciA9IDAuODQgKiB0aGlzLm1heE9yYml0UHg7XG4gICAgY29uc3QgaHpTdGVwcyA9IDEwO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgaHpTdGVwczsgaSsrKSB7XG4gICAgICBjb25zdCByID0gaHpJbm5lciArICgoaHpPdXRlciAtIGh6SW5uZXIpICogaSkgLyBoelN0ZXBzO1xuICAgICAgY29uc3Qgc3Ryb2tlVyA9IChoek91dGVyIC0gaHpJbm5lcikgLyBoelN0ZXBzICsgMTtcbiAgICAgIHRoaXMub3JiaXRHZngubGluZVN0eWxlKHN0cm9rZVcsIDB4MzhkOWE5LCAwLjA0NSk7XG4gICAgICB0aGlzLm9yYml0R2Z4LnN0cm9rZUNpcmNsZSh0aGlzLmNlbnRlclgsIHRoaXMuY2VudGVyWSwgcik7XG4gICAgfVxuXG4gICAgLy8gTWVyY3VyeSBjb21wYXJpc29uIG91dGVyIGRhc2hlZCBndWlkZSBpbiBQbGFuZXRhcml1bSBtb2RlXG4gICAgaWYgKHRoaXMuc2hvd01lcmN1cnlDb21wYXJlKSB7XG4gICAgICB0aGlzLmRyYXdEYXNoZWRDaXJjbGUodGhpcy5vcmJpdEdmeCwgdGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclksIHRoaXMubWF4T3JiaXRQeCAqIDEuMDMsIDB4ZmZkMTY2LCAwLjU1LCAyLCA0Mik7XG4gICAgfVxuXG4gICAgLy8gRHJhdyBlYWNoIHBsYW5ldCdzIHRhcmdldCBMYXBsYWNlIHJlc29uYW5jZSByaW5nICsgZGlzcGxhY2VkIG9yYml0IGlmIHVubG9ja2VkXG4gICAgZm9yIChjb25zdCBwIG9mIFBMQU5FVFMpIHtcbiAgICAgIGNvbnN0IHN0ID0gdGhpcy5zdGF0ZXMuZ2V0KHAuaWQpO1xuICAgICAgaWYgKCFzdCkgY29udGludWU7XG4gICAgICBjb25zdCB0YXJnZXRSID0gcC50YXJnZXRSYWRpdXNOb3JtICogdGhpcy5tYXhPcmJpdFB4O1xuICAgICAgY29uc3QgaXNEcmFnZ2luZ1RoaXMgPSB0aGlzLmRyYWdnaW5nUGxhbmV0ID09PSBwLmlkO1xuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IHRoaXMuc2VsZWN0ZWRQbGFuZXQgPT09IHAuaWQ7XG5cbiAgICAgIGlmIChzdC5sb2NrZWQpIHtcbiAgICAgICAgdGhpcy5vcmJpdEdmeC5saW5lU3R5bGUoaXNTZWxlY3RlZCA/IDIuNCA6IDEuNSwgaXNTZWxlY3RlZCA/IDB4NjRkZmRmIDogMHhmZmI0YTIsIGlzU2VsZWN0ZWQgPyAwLjg1IDogMC40Mik7XG4gICAgICAgIHRoaXMub3JiaXRHZnguc3Ryb2tlQ2lyY2xlKHRoaXMuY2VudGVyWCwgdGhpcy5jZW50ZXJZLCB0YXJnZXRSKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIERhc2hlZCB0YXJnZXQgcmVzb25hbmNlIHNsb3RcbiAgICAgICAgY29uc3QgcmluZ0NvbG9yID0gaXNEcmFnZ2luZ1RoaXMgPyAweDY0ZGZkZiA6IDB4ZmY4Yzc4O1xuICAgICAgICBjb25zdCByaW5nQWxwaGEgPSBpc0RyYWdnaW5nVGhpcyA/IDAuODUgOiAwLjM0O1xuICAgICAgICB0aGlzLmRyYXdEYXNoZWRDaXJjbGUodGhpcy5vcmJpdEdmeCwgdGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclksIHRhcmdldFIsIHJpbmdDb2xvciwgcmluZ0FscGhhLCBpc0RyYWdnaW5nVGhpcyA/IDIuMiA6IDEuMywgMzYpO1xuXG4gICAgICAgIC8vIEZhaW50IGRpc3BsYWNlZCBjdXJyZW50IG9yYml0XG4gICAgICAgIGNvbnN0IGN1clIgPSBzdC5jdXJyZW50UmFkaXVzTm9ybSAqIHRoaXMubWF4T3JiaXRQeDtcbiAgICAgICAgdGhpcy5vcmJpdEdmeC5saW5lU3R5bGUoMSwgc3QudGVuc2lvblRpbWVyID4gMCA/IDB4ZmY0ZDZkIDogMHg5YWE1YjEsIHN0LnRlbnNpb25UaW1lciA+IDAgPyAwLjY1IDogMC4xOCk7XG4gICAgICAgIHRoaXMub3JiaXRHZnguc3Ryb2tlQ2lyY2xlKHRoaXMuY2VudGVyWCwgdGhpcy5jZW50ZXJZLCBjdXJSKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBEcmF3IGhhcm1vbmljIHJpcHBsZXMgJiBncmF2aXR5IHRlbnNpb24gbGluZXNcbiAgICB0aGlzLmVmZmVjdEdmeC5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnJpcHBsZXMpIHtcbiAgICAgIHRoaXMuZWZmZWN0R2Z4LmxpbmVTdHlsZShyLnJpbmdNb2RlID8gMi40IDogMi4wLCByLmNvbG9yLCBNYXRoLm1heCgwLCByLmFscGhhKSk7XG4gICAgICB0aGlzLmVmZmVjdEdmeC5zdHJva2VDaXJjbGUoci54LCByLnksIHIucmFkaXVzKTtcbiAgICB9XG5cbiAgICAvLyA0LiBVcGRhdGUgcGxhbmV0cywgdGlkYWwtbG9ja2VkIHRlcm1pbmF0b3Igc2hhZG93IGNyZXNjZW50cywgbGFiZWxzICYgcmV0aWNsZVxuICAgIHRoaXMuc2hhZG93R2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5yZXRpY2xlR2Z4LmNsZWFyKCk7XG5cbiAgICBsZXQgYWN0aXZlVGVuc2lvblBsYW5ldDogUGxhbmV0RGF0YSB8IG51bGwgPSBudWxsO1xuICAgIGxldCBhY3RpdmVUZW5zaW9uU3RhdGU6IFBsYW5ldFJ1bnRpbWVTdGF0ZSB8IG51bGwgPSBudWxsO1xuXG4gICAgY29uc3QgYmFzZVBsYW5ldFB4ID0gTWF0aC5tYXgoMTgsIE1hdGgubWluKDM0LCB0aGlzLm1heE9yYml0UHggKiAwLjEwNSkpO1xuXG4gICAgZm9yIChjb25zdCBwIG9mIFBMQU5FVFMpIHtcbiAgICAgIGNvbnN0IHN0ID0gdGhpcy5zdGF0ZXMuZ2V0KHAuaWQpO1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5wbGFuZXRTcHJpdGVzLmdldChwLmlkKTtcbiAgICAgIGNvbnN0IGxhYmVsID0gdGhpcy5wbGFuZXRMYWJlbHMuZ2V0KHAuaWQpO1xuICAgICAgaWYgKCFzdCB8fCAhc3ByaXRlIHx8ICFsYWJlbCkgY29udGludWU7XG5cbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0UGxhbmV0U2NyZWVuUG9zKHAuaWQpO1xuICAgICAgY29uc3QgcHhTaXplID0gYmFzZVBsYW5ldFB4ICogcC5kaXNwbGF5U2NhbGU7XG4gICAgICBzcHJpdGUuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KTtcbiAgICAgIHNwcml0ZS5zZXRTY2FsZShweFNpemUgLyAyNDQpO1xuXG4gICAgICAvLyBEcmF3IHRpZGFsLWxvY2tlZCBuaWdodHNpZGUgc2hhZG93IGNyZXNjZW50IHBvaW50aW5nIGF3YXkgZnJvbSB0aGUgUmVkIER3YXJmXG4gICAgICBjb25zdCBhd2F5QW5nbGUgPSBNYXRoLmF0YW4yKHBvcy55IC0gdGhpcy5jZW50ZXJZLCBwb3MueCAtIHRoaXMuY2VudGVyWCk7XG4gICAgICBjb25zdCByUHggPSBweFNpemUgKiAwLjQ5O1xuICAgICAgdGhpcy5zaGFkb3dHZnguZmlsbFN0eWxlKDB4MDYwNDBiLCAwLjY4KTtcbiAgICAgIHRoaXMuc2hhZG93R2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5zaGFkb3dHZnguYXJjKHBvcy54LCBwb3MueSwgclB4LCBhd2F5QW5nbGUgLSBNYXRoLlBJICogMC41LCBhd2F5QW5nbGUgKyBNYXRoLlBJICogMC41LCBmYWxzZSk7XG4gICAgICB0aGlzLnNoYWRvd0dmeC5jbG9zZVBhdGgoKTtcbiAgICAgIHRoaXMuc2hhZG93R2Z4LmZpbGxQYXRoKCk7XG5cbiAgICAgIC8vIFN1YnRsZSBjcmltc29uLWxpdCBkYXlzaWRlIHJpbSBnbG93IGZhY2luZyB0aGUgc3RhclxuICAgICAgdGhpcy5zaGFkb3dHZngubGluZVN0eWxlKDEuNiwgMHhmZjZiNGEsIDAuNzIpO1xuICAgICAgdGhpcy5zaGFkb3dHZnguYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLnNoYWRvd0dmeC5hcmMocG9zLngsIHBvcy55LCByUHgsIGF3YXlBbmdsZSArIE1hdGguUEkgKiAwLjU1LCBhd2F5QW5nbGUgKyBNYXRoLlBJICogMS40NSwgZmFsc2UpO1xuICAgICAgdGhpcy5zaGFkb3dHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBTdGF0dXMgaW5kaWNhdG9yIGRvdCBvbiBsYWJlbDogbG9ja2VkICsgZXZhbHVhdGVkXG4gICAgICBjb25zdCBsb2NrTWFyayA9IHN0LmxvY2tlZCA/ICdcdTI3MTMnIDogJ1x1MjVDQic7XG4gICAgICBjb25zdCBldmFsTWFyayA9IHN0LmV2YWx1YXRlZCA/ICcgXHUyNjA1JyA6ICcnO1xuICAgICAgbGFiZWwuc2V0VGV4dChgMSR7cC5pZH0gJHtsb2NrTWFya30ke2V2YWxNYXJrfWApO1xuICAgICAgbGFiZWwuc2V0Q29sb3Ioc3QuZXZhbHVhdGVkID8gJyM2ZmZmZTknIDogc3QubG9ja2VkID8gJyNmZmQxNjYnIDogJyNmZmU1ZGMnKTtcbiAgICAgIGxhYmVsLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSArIHJQeCArIDQpO1xuXG4gICAgICAvLyBTZWxlY3RlZCBKV1NUIHRhcmdldGluZyByZXRpY2xlXG4gICAgICBpZiAodGhpcy5zZWxlY3RlZFBsYW5ldCA9PT0gcC5pZCAmJiB0aGlzLnNjcmVlbk1vZGUgIT09ICd0aXRsZScpIHtcbiAgICAgICAgY29uc3QgcmV0UiA9IHJQeCArIDggKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiA1KSAqIDI7XG4gICAgICAgIHRoaXMucmV0aWNsZUdmeC5saW5lU3R5bGUoMiwgMHg2NGRmZGYsIDAuOTUpO1xuICAgICAgICBmb3IgKGxldCBrID0gMDsgayA8IDQ7IGsrKykge1xuICAgICAgICAgIGNvbnN0IGEgPSB0aGlzLnNpbVRpbWUgKiAwLjggKyAoayAqIE1hdGguUEkpIC8gMjtcbiAgICAgICAgICB0aGlzLnJldGljbGVHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgdGhpcy5yZXRpY2xlR2Z4LmFyYyhwb3MueCwgcG9zLnksIHJldFIsIGEgLSAwLjMyLCBhICsgMC4zMiwgZmFsc2UpO1xuICAgICAgICAgIHRoaXMucmV0aWNsZUdmeC5zdHJva2VQYXRoKCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gR3Jhdml0eSB0ZW5zaW9uIGd1aWRhbmNlIGJlYW0gdG8gdGFyZ2V0IHJpbmdcbiAgICAgIGlmIChzdC50ZW5zaW9uVGltZXIgPiAwICYmICFzdC5sb2NrZWQpIHtcbiAgICAgICAgYWN0aXZlVGVuc2lvblBsYW5ldCA9IHA7XG4gICAgICAgIGFjdGl2ZVRlbnNpb25TdGF0ZSA9IHN0O1xuICAgICAgICBjb25zdCB0YXJnZXRYID0gdGhpcy5jZW50ZXJYICsgTWF0aC5jb3Moc3QuYW5nbGVSYWQpICogKHAudGFyZ2V0UmFkaXVzTm9ybSAqIHRoaXMubWF4T3JiaXRQeCk7XG4gICAgICAgIGNvbnN0IHRhcmdldFkgPSB0aGlzLmNlbnRlclkgKyBNYXRoLnNpbihzdC5hbmdsZVJhZCkgKiAocC50YXJnZXRSYWRpdXNOb3JtICogdGhpcy5tYXhPcmJpdFB4KTtcbiAgICAgICAgdGhpcy5lZmZlY3RHZngubGluZVN0eWxlKDIuMiwgMHhmZjU5NjQsIDAuODUpO1xuICAgICAgICB0aGlzLmVmZmVjdEdmeC5saW5lQmV0d2Vlbihwb3MueCwgcG9zLnksIHRhcmdldFgsIHRhcmdldFkpO1xuICAgICAgICB0aGlzLmVmZmVjdEdmeC5maWxsU3R5bGUoMHhmZjU5NjQsIDAuOSk7XG4gICAgICAgIHRoaXMuZWZmZWN0R2Z4LmZpbGxDaXJjbGUodGFyZ2V0WCwgdGFyZ2V0WSwgNC41KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoYWN0aXZlVGVuc2lvblBsYW5ldCAmJiBhY3RpdmVUZW5zaW9uU3RhdGUpIHtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0UGxhbmV0U2NyZWVuUG9zKGFjdGl2ZVRlbnNpb25QbGFuZXQuaWQpO1xuICAgICAgY29uc3QgY2xhbXBlZFggPSBQaGFzZXIuTWF0aC5DbGFtcChwb3MueCwgMTUwLCB3IC0gMTUwKTtcbiAgICAgIGNvbnN0IGNsYW1wZWRZID0gUGhhc2VyLk1hdGguQ2xhbXAocG9zLnkgLSAyNiwgOTUsIGggLSA3MCk7XG4gICAgICB0aGlzLnRlbnNpb25UZXh0XG4gICAgICAgIC5zZXRUZXh0KGFjdGl2ZVRlbnNpb25TdGF0ZS50ZW5zaW9uTWVzc2FnZSlcbiAgICAgICAgLnNldFBvc2l0aW9uKGNsYW1wZWRYLCBjbGFtcGVkWSlcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGVuc2lvblRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RGFzaGVkQ2lyY2xlKFxuICAgIGdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICByYWRpdXM6IG51bWJlcixcbiAgICBjb2xvcjogbnVtYmVyLFxuICAgIGFscGhhOiBudW1iZXIsXG4gICAgbGluZVdpZHRoOiBudW1iZXIsXG4gICAgc2VnbWVudHM6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgZ2Z4LmxpbmVTdHlsZShsaW5lV2lkdGgsIGNvbG9yLCBhbHBoYSk7XG4gICAgY29uc3Qgc3RlcCA9IChNYXRoLlBJICogMikgLyBzZWdtZW50cztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNlZ21lbnRzOyBpICs9IDIpIHtcbiAgICAgIGNvbnN0IGEwID0gaSAqIHN0ZXA7XG4gICAgICBjb25zdCBhMSA9IGEwICsgc3RlcCAqIDAuNjI7XG4gICAgICBnZnguYmVnaW5QYXRoKCk7XG4gICAgICBnZnguYXJjKGN4LCBjeSwgcmFkaXVzLCBhMCwgYTEsIGZhbHNlKTtcbiAgICAgIGdmeC5zdHJva2VQYXRoKCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IEJBREdFUywgQ09OQ0VQVFMsIFBMQU5FVFMsIFRVVE9SSUFMX1NURVBTIH0gZnJvbSAnLi4vZGF0YS90cmFwcGlzdERhdGEnO1xuaW1wb3J0IHR5cGUge1xuICBCYWRnZUlkLFxuICBDb25jZXB0SWQsXG4gIEdhbWVTY3JlZW4sXG4gIEhhYml0YWJpbGl0eUNsYXNzLFxuICBQbGFuZXREYXRhLFxuICBQbGFuZXRJZCxcbiAgUGxhbmV0UnVudGltZVN0YXRlLFxuICBQbGFuZXRhcml1bVZpZXcsXG4gIFRvb2xNb2RlLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVUlFdmVudHMge1xuICBzdGFydE1pc3Npb246IChjb250aW51ZVNhdmVkOiBib29sZWFuKSA9PiB2b2lkO1xuICBzZXRUb29sTW9kZTogKG1vZGU6IFRvb2xNb2RlKSA9PiB2b2lkO1xuICBjbG9zZUluc3BlY3RvcjogKCkgPT4gdm9pZDtcbiAgZXZhbHVhdGVQbGFuZXQ6IChpZDogUGxhbmV0SWQsIGNob2ljZTogSGFiaXRhYmlsaXR5Q2xhc3MpID0+IHZvaWQ7XG4gIHRvZ2dsZU11dGU6ICgpID0+IHZvaWQ7XG4gIG9wZW5QbGFuZXRhcml1bTogKCkgPT4gdm9pZDtcbiAgZXhpdFBsYW5ldGFyaXVtOiAoKSA9PiB2b2lkO1xuICBzZXRQbGFuZXRhcml1bVZpZXc6ICh2aWV3OiBQbGFuZXRhcml1bVZpZXcpID0+IHZvaWQ7XG4gIHNldFRpbWVTY2FsZTogKHNjYWxlOiBudW1iZXIpID0+IHZvaWQ7XG4gIHNldE1lcmN1cnlDb21wYXJlOiAoc2hvdzogYm9vbGVhbikgPT4gdm9pZDtcbiAgdHV0b3JpYWxOZXh0OiAoKSA9PiB2b2lkO1xuICB0dXRvcmlhbFNraXA6ICgpID0+IHZvaWQ7XG4gIHR1dG9yaWFsUmVvcGVuOiAoKSA9PiB2b2lkO1xuICBkaXNtaXNzQ29uY2VwdDogKCkgPT4gdm9pZDtcbiAgdWlDbGljazogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIFVJTWFuYWdlciB7XG4gIHB1YmxpYyByZWFkb25seSBidXMgPSBuZXcgRXZlbnRFbWl0dGVyPFVJRXZlbnRzPigpO1xuXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGFydEJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgY29udGludWVCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGh1ZFRvcDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2NvcmVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhYmlsaXR5QmFyRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YWJpbGl0eVZhbEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBsb2NrZWRWYWxFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbG9nZ2VkVmFsRWw6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgdG9vbERyYWdCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRvb2xKd3N0QnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBiYWRnZXNCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHBsYW5ldGFyaXVtQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHR1dG9yaWFsQ2FyZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwTGFiZWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHR1dG9yaWFsVGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHR1dG9yaWFsQm9keTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxIaW50OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRvcmlhbE5leHRCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgandzdFBhbmVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBqd3N0UGxhbmV0VGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGp3c3RNZXRhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBqd3N0RmluZGluZzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgandzdEF0bW9zcGhlcmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGp3c3RGZWVkYmFjazogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgandzdFN0YXR1c1BpbGw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNwZWN0cnVtQ2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSB0ZXJtaW5hdG9yQ2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBldmFsQnV0dG9uczogTm9kZUxpc3RPZjxIVE1MQnV0dG9uRWxlbWVudD47XG5cbiAgcHJpdmF0ZSBjb25jZXB0TW9kYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRJY29uOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0VGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRTdWJ0aXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2VwdEJvZHk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRMaW5rOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGdsb3NzYXJ5TW9kYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdsb3NzYXJ5TGlzdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYmFkZ2VzTW9kYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJhZGdlc0xpc3Q6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgdG9hc3RFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdG9hc3RUaW1lciA9IDA7XG5cbiAgcHJpdmF0ZSBwbGFuZXRhcml1bUJhcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmlld09ycmVyeUJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdmlld1NreUJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgc3BlZWRTbGlkZXI6IEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgc3BlZWRMYWJlbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWVyY3VyeVRvZ2dsZUJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbW9vblRvZ2dsZUJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgc3VyZmFjZVNreU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1cmZhY2VTa3lDYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuXG4gIHByaXZhdGUgaG9yaXpvbkltZyA9IG5ldyBJbWFnZSgpO1xuICBwcml2YXRlIGhvcml6b25Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwbGFuZXRJbWFnZXMgPSBuZXcgTWFwPFBsYW5ldElkLCBIVE1MSW1hZ2VFbGVtZW50PigpO1xuICBwcml2YXRlIHN0YXJJbWcgPSBuZXcgSW1hZ2UoKTtcbiAgcHJpdmF0ZSBzdGFySW1nTG9hZGVkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBjdXJyZW50UGxhbmV0OiBQbGFuZXREYXRhIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY3VycmVudFBsYW5ldFN0YXRlOiBQbGFuZXRSdW50aW1lU3RhdGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBza3lBbmltUGhhc2UgPSAwO1xuICBwcml2YXRlIHNob3dNb29uQ29tcGFyZSA9IHRydWU7XG4gIHByaXZhdGUgbWVyY3VyeUNvbXBhcmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwbGFuZXRhcml1bVZpZXc6IFBsYW5ldGFyaXVtVmlldyA9ICdvcnJlcnknO1xuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSB0aGlzLm11c3RFbCgndGl0bGUtb3ZlcmxheScpO1xuICAgIHRoaXMuc3RhcnRCdG4gPSB0aGlzLm11c3RFbCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5jb250aW51ZUJ0biA9IHRoaXMubXVzdEVsKCdidG4tY29udGludWUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmh1ZFRvcCA9IHRoaXMubXVzdEVsKCdodWQtdG9wJyk7XG4gICAgdGhpcy5zY29yZUVsID0gdGhpcy5tdXN0RWwoJ2h1ZC1zY29yZScpO1xuICAgIHRoaXMuc3RhYmlsaXR5QmFyRWwgPSB0aGlzLm11c3RFbCgnaHVkLXN0YWJpbGl0eS1maWxsJyk7XG4gICAgdGhpcy5zdGFiaWxpdHlWYWxFbCA9IHRoaXMubXVzdEVsKCdodWQtc3RhYmlsaXR5LXZhbCcpO1xuICAgIHRoaXMubG9ja2VkVmFsRWwgPSB0aGlzLm11c3RFbCgnaHVkLWxvY2tlZCcpO1xuICAgIHRoaXMubG9nZ2VkVmFsRWwgPSB0aGlzLm11c3RFbCgnaHVkLWxvZ2dlZCcpO1xuXG4gICAgdGhpcy50b29sRHJhZ0J0biA9IHRoaXMubXVzdEVsKCdidG4tdG9vbC1kcmFnJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy50b29sSndzdEJ0biA9IHRoaXMubXVzdEVsKCdidG4tdG9vbC1qd3N0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5iYWRnZXNCdG4gPSB0aGlzLm11c3RFbCgnYnRuLWJhZGdlcycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMucGxhbmV0YXJpdW1CdG4gPSB0aGlzLm11c3RFbCgnYnRuLXBsYW5ldGFyaXVtJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5tdXRlQnRuID0gdGhpcy5tdXN0RWwoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLnR1dG9yaWFsQ2FyZCA9IHRoaXMubXVzdEVsKCd0dXRvcmlhbC1jYXJkJyk7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXBMYWJlbCA9IHRoaXMubXVzdEVsKCd0dXRvcmlhbC1zdGVwLWxhYmVsJyk7XG4gICAgdGhpcy50dXRvcmlhbFRpdGxlID0gdGhpcy5tdXN0RWwoJ3R1dG9yaWFsLXRpdGxlJyk7XG4gICAgdGhpcy50dXRvcmlhbEJvZHkgPSB0aGlzLm11c3RFbCgndHV0b3JpYWwtYm9keScpO1xuICAgIHRoaXMudHV0b3JpYWxIaW50ID0gdGhpcy5tdXN0RWwoJ3R1dG9yaWFsLWhpbnQnKTtcbiAgICB0aGlzLnR1dG9yaWFsTmV4dEJ0biA9IHRoaXMubXVzdEVsKCdidG4tdHV0b3JpYWwtbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5qd3N0UGFuZWwgPSB0aGlzLm11c3RFbCgnandzdC1wYW5lbCcpO1xuICAgIHRoaXMuandzdFBsYW5ldFRpdGxlID0gdGhpcy5tdXN0RWwoJ2p3c3QtcGxhbmV0LXRpdGxlJyk7XG4gICAgdGhpcy5qd3N0TWV0YSA9IHRoaXMubXVzdEVsKCdqd3N0LW1ldGEnKTtcbiAgICB0aGlzLmp3c3RGaW5kaW5nID0gdGhpcy5tdXN0RWwoJ2p3c3QtZmluZGluZycpO1xuICAgIHRoaXMuandzdEF0bW9zcGhlcmUgPSB0aGlzLm11c3RFbCgnandzdC1hdG1vc3BoZXJlJyk7XG4gICAgdGhpcy5qd3N0RmVlZGJhY2sgPSB0aGlzLm11c3RFbCgnandzdC1mZWVkYmFjaycpO1xuICAgIHRoaXMuandzdFN0YXR1c1BpbGwgPSB0aGlzLm11c3RFbCgnandzdC1zdGF0dXMtcGlsbCcpO1xuICAgIHRoaXMuc3BlY3RydW1DYW52YXMgPSB0aGlzLm11c3RFbCgnandzdC1zcGVjdHJ1bS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLnRlcm1pbmF0b3JDYW52YXMgPSB0aGlzLm11c3RFbCgnandzdC10ZXJtaW5hdG9yLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMuZXZhbEJ1dHRvbnMgPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKCcuZXZhbC1idG4nKTtcblxuICAgIHRoaXMuY29uY2VwdE1vZGFsID0gdGhpcy5tdXN0RWwoJ2NvbmNlcHQtbW9kYWwnKTtcbiAgICB0aGlzLmNvbmNlcHRJY29uID0gdGhpcy5tdXN0RWwoJ2NvbmNlcHQtaWNvbicpO1xuICAgIHRoaXMuY29uY2VwdFRpdGxlID0gdGhpcy5tdXN0RWwoJ2NvbmNlcHQtdGl0bGUnKTtcbiAgICB0aGlzLmNvbmNlcHRTdWJ0aXRsZSA9IHRoaXMubXVzdEVsKCdjb25jZXB0LXN1YnRpdGxlJyk7XG4gICAgdGhpcy5jb25jZXB0Qm9keSA9IHRoaXMubXVzdEVsKCdjb25jZXB0LWJvZHknKTtcbiAgICB0aGlzLmNvbmNlcHRMaW5rID0gdGhpcy5tdXN0RWwoJ2NvbmNlcHQtbGluaycpO1xuXG4gICAgdGhpcy5nbG9zc2FyeU1vZGFsID0gdGhpcy5tdXN0RWwoJ2dsb3NzYXJ5LW1vZGFsJyk7XG4gICAgdGhpcy5nbG9zc2FyeUxpc3QgPSB0aGlzLm11c3RFbCgnZ2xvc3NhcnktbGlzdCcpO1xuICAgIHRoaXMuYmFkZ2VzTW9kYWwgPSB0aGlzLm11c3RFbCgnYmFkZ2VzLW1vZGFsJyk7XG4gICAgdGhpcy5iYWRnZXNMaXN0ID0gdGhpcy5tdXN0RWwoJ2JhZGdlcy1saXN0Jyk7XG5cbiAgICB0aGlzLnRvYXN0RWwgPSB0aGlzLm11c3RFbCgndG9hc3QtYmFubmVyJyk7XG5cbiAgICB0aGlzLnBsYW5ldGFyaXVtQmFyID0gdGhpcy5tdXN0RWwoJ3BsYW5ldGFyaXVtLWJhcicpO1xuICAgIHRoaXMudmlld09ycmVyeUJ0biA9IHRoaXMubXVzdEVsKCdidG4tdmlldy1vcnJlcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnZpZXdTa3lCdG4gPSB0aGlzLm11c3RFbCgnYnRuLXZpZXctc2t5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5zcGVlZFNsaWRlciA9IHRoaXMubXVzdEVsKCdwbGFuZXRhcml1bS1zcGVlZCcpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gICAgdGhpcy5zcGVlZExhYmVsID0gdGhpcy5tdXN0RWwoJ3BsYW5ldGFyaXVtLXNwZWVkLXZhbCcpO1xuICAgIHRoaXMubWVyY3VyeVRvZ2dsZUJ0biA9IHRoaXMubXVzdEVsKCdidG4tbWVyY3VyeS1jb21wYXJlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5tb29uVG9nZ2xlQnRuID0gdGhpcy5tdXN0RWwoJ2J0bi1tb29uLWNvbXBhcmUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnN1cmZhY2VTa3lPdmVybGF5ID0gdGhpcy5tdXN0RWwoJ3N1cmZhY2Utc2t5LW92ZXJsYXknKTtcbiAgICB0aGlzLnN1cmZhY2VTa3lDYW52YXMgPSB0aGlzLm11c3RFbCgnc3VyZmFjZS1za3ktY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG5cbiAgICB0aGlzLnByZWxvYWRTdXJmYWNlSW1hZ2VzKCk7XG4gICAgdGhpcy5wb3B1bGF0ZUdsb3NzYXJ5KCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIG11c3RFbChpZDogc3RyaW5nKTogSFRNTEVsZW1lbnQge1xuICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpO1xuICAgIGlmICghZWwpIHRocm93IG5ldyBFcnJvcihgTWlzc2luZyBET00gZWxlbWVudCAjJHtpZH1gKTtcbiAgICByZXR1cm4gZWw7XG4gIH1cblxuICBwcml2YXRlIHByZWxvYWRTdXJmYWNlSW1hZ2VzKCk6IHZvaWQge1xuICAgIHRoaXMuaG9yaXpvbkltZy5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLmhvcml6b25Mb2FkZWQgPSB0cnVlO1xuICAgIH07XG4gICAgdGhpcy5ob3Jpem9uSW1nLnNyYyA9ICdhc3NldHMvYmFja2dyb3VuZHMvdHJhcHBpc3QxZV9ob3Jpem9uLnBuZyc7XG5cbiAgICB0aGlzLnN0YXJJbWcub25sb2FkID0gKCkgPT4ge1xuICAgICAgdGhpcy5zdGFySW1nTG9hZGVkID0gdHJ1ZTtcbiAgICB9O1xuICAgIHRoaXMuc3RhckltZy5zcmMgPSAnYXNzZXRzL3Nwcml0ZXMvdHJhcHBpc3QxX3N0YXIucG5nJztcblxuICAgIGZvciAoY29uc3QgcCBvZiBQTEFORVRTKSB7XG4gICAgICBjb25zdCBpbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICAgIGltZy5zcmMgPSBgYXNzZXRzL3Nwcml0ZXMvJHtwLnNwcml0ZUtleX0ucG5nYDtcbiAgICAgIHRoaXMucGxhbmV0SW1hZ2VzLnNldChwLmlkLCBpbWcpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5idXMuZW1pdCgnc3RhcnRNaXNzaW9uJywgZmFsc2UpO1xuICAgIH0pO1xuICAgIHRoaXMuY29udGludWVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCdzdGFydE1pc3Npb24nLCB0cnVlKTtcbiAgICB9KTtcblxuICAgIHRoaXMudG9vbERyYWdCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCd1aUNsaWNrJyk7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCdzZXRUb29sTW9kZScsICdkcmFnJyk7XG4gICAgfSk7XG4gICAgdGhpcy50b29sSndzdEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ3VpQ2xpY2snKTtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ3NldFRvb2xNb2RlJywgJ2p3c3QnKTtcbiAgICB9KTtcblxuICAgIHRoaXMubXVzdEVsKCdidG4tZ2xvc3NhcnknKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ3VpQ2xpY2snKTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcbiAgICB0aGlzLm11c3RFbCgnYnRuLWNsb3NlLWdsb3NzYXJ5JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCd1aUNsaWNrJyk7XG4gICAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJhZGdlc0J0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ3VpQ2xpY2snKTtcbiAgICAgIHRoaXMuYmFkZ2VzTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSk7XG4gICAgdGhpcy5tdXN0RWwoJ2J0bi1jbG9zZS1iYWRnZXMnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ3VpQ2xpY2snKTtcbiAgICAgIHRoaXMuYmFkZ2VzTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm11c3RFbCgnYnRuLWhlbHAnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ3VpQ2xpY2snKTtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ3R1dG9yaWFsUmVvcGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnBsYW5ldGFyaXVtQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5idXMuZW1pdCgndWlDbGljaycpO1xuICAgICAgdGhpcy5idXMuZW1pdCgnb3BlblBsYW5ldGFyaXVtJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCd0b2dnbGVNdXRlJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnR1dG9yaWFsTmV4dEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ3VpQ2xpY2snKTtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ3R1dG9yaWFsTmV4dCcpO1xuICAgIH0pO1xuICAgIHRoaXMubXVzdEVsKCdidG4tdHV0b3JpYWwtc2tpcCcpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5idXMuZW1pdCgndWlDbGljaycpO1xuICAgICAgdGhpcy5idXMuZW1pdCgndHV0b3JpYWxTa2lwJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm11c3RFbCgnYnRuLWNsb3NlLWp3c3QnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ3VpQ2xpY2snKTtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ2Nsb3NlSW5zcGVjdG9yJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmV2YWxCdXR0b25zLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBpZiAoIXRoaXMuY3VycmVudFBsYW5ldCkgcmV0dXJuO1xuICAgICAgICBjb25zdCBjaG9pY2UgPSBidG4uZGF0YXNldC5jaG9pY2UgYXMgSGFiaXRhYmlsaXR5Q2xhc3M7XG4gICAgICAgIHRoaXMuYnVzLmVtaXQoJ2V2YWx1YXRlUGxhbmV0JywgdGhpcy5jdXJyZW50UGxhbmV0LmlkLCBjaG9pY2UpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm11c3RFbCgnYnRuLWRpc21pc3MtY29uY2VwdCcpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5idXMuZW1pdCgndWlDbGljaycpO1xuICAgICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCdkaXNtaXNzQ29uY2VwdCcpO1xuICAgIH0pO1xuXG4gICAgLy8gUGxhbmV0YXJpdW0gY29udHJvbHNcbiAgICB0aGlzLnZpZXdPcnJlcnlCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCd1aUNsaWNrJyk7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCdzZXRQbGFuZXRhcml1bVZpZXcnLCAnb3JyZXJ5Jyk7XG4gICAgfSk7XG4gICAgdGhpcy52aWV3U2t5QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5idXMuZW1pdCgndWlDbGljaycpO1xuICAgICAgdGhpcy5idXMuZW1pdCgnc2V0UGxhbmV0YXJpdW1WaWV3JywgJ3N1cmZhY2Vfc2t5Jyk7XG4gICAgfSk7XG4gICAgdGhpcy5zcGVlZFNsaWRlci5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIGNvbnN0IHZhbCA9IHBhcnNlRmxvYXQodGhpcy5zcGVlZFNsaWRlci52YWx1ZSk7XG4gICAgICB0aGlzLnNwZWVkTGFiZWwudGV4dENvbnRlbnQgPSBgJHt2YWwudG9GaXhlZCgxKX1cdTAwRDdgO1xuICAgICAgdGhpcy5idXMuZW1pdCgnc2V0VGltZVNjYWxlJywgdmFsKTtcbiAgICB9KTtcbiAgICB0aGlzLm1lcmN1cnlUb2dnbGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCd1aUNsaWNrJyk7XG4gICAgICB0aGlzLm1lcmN1cnlDb21wYXJlID0gIXRoaXMubWVyY3VyeUNvbXBhcmU7XG4gICAgICB0aGlzLm1lcmN1cnlUb2dnbGVCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5tZXJjdXJ5Q29tcGFyZSk7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCdzZXRNZXJjdXJ5Q29tcGFyZScsIHRoaXMubWVyY3VyeUNvbXBhcmUpO1xuICAgIH0pO1xuICAgIHRoaXMubW9vblRvZ2dsZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ3VpQ2xpY2snKTtcbiAgICAgIHRoaXMuc2hvd01vb25Db21wYXJlID0gIXRoaXMuc2hvd01vb25Db21wYXJlO1xuICAgICAgdGhpcy5tb29uVG9nZ2xlQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMuc2hvd01vb25Db21wYXJlKTtcbiAgICB9KTtcbiAgICB0aGlzLm11c3RFbCgnYnRuLWV4aXQtcGxhbmV0YXJpdW0nKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ3VpQ2xpY2snKTtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ2V4aXRQbGFuZXRhcml1bScpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNldFRpdGxlUmVhZHkoaGFzU2F2ZWRQcm9ncmVzczogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRCdG4uZGlzYWJsZWQgPSBmYWxzZTtcbiAgICB0aGlzLmNvbnRpbnVlQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFoYXNTYXZlZFByb2dyZXNzKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTY3JlZW4oc2NyZWVuOiBHYW1lU2NyZWVuKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSBzY3JlZW47XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3JlZW4gPT09ICd0aXRsZScpO1xuICAgIHRoaXMucGxhbmV0YXJpdW1CYXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAncGxhbmV0YXJpdW0nKTtcblxuICAgIGlmIChzY3JlZW4gIT09ICdwbGFuZXRhcml1bScpIHtcbiAgICAgIHRoaXMuc3VyZmFjZVNreU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY2xvc2VJbnNwZWN0b3IoKTtcbiAgICAgIHRoaXMuaGlkZVR1dG9yaWFsKCk7XG4gICAgICB0aGlzLnNldFBsYW5ldGFyaXVtVmlldyh0aGlzLnBsYW5ldGFyaXVtVmlldyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldFBsYW5ldGFyaXVtVmlldyh2aWV3OiBQbGFuZXRhcml1bVZpZXcpOiB2b2lkIHtcbiAgICB0aGlzLnBsYW5ldGFyaXVtVmlldyA9IHZpZXc7XG4gICAgdGhpcy52aWV3T3JyZXJ5QnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHZpZXcgPT09ICdvcnJlcnknKTtcbiAgICB0aGlzLnZpZXdTa3lCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdmlldyA9PT0gJ3N1cmZhY2Vfc2t5Jyk7XG4gICAgdGhpcy5tZXJjdXJ5VG9nZ2xlQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHZpZXcgIT09ICdvcnJlcnknKTtcbiAgICB0aGlzLm1vb25Ub2dnbGVCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgdmlldyAhPT0gJ3N1cmZhY2Vfc2t5Jyk7XG4gICAgdGhpcy5zdXJmYWNlU2t5T3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCB0aGlzLnNjcmVlbiAhPT0gJ3BsYW5ldGFyaXVtJyB8fCB2aWV3ICE9PSAnc3VyZmFjZV9za3knKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVIdWQocGFyYW1zOiB7XG4gICAgc2NvcmU6IG51bWJlcjtcbiAgICBzdGFiaWxpdHk6IG51bWJlcjtcbiAgICBsb2NrZWRDb3VudDogbnVtYmVyO1xuICAgIGV2YWx1YXRlZENvdW50OiBudW1iZXI7XG4gICAgYmFkZ2VDb3VudDogbnVtYmVyO1xuICAgIHBsYW5ldGFyaXVtVW5sb2NrZWQ6IGJvb2xlYW47XG4gICAgdG9vbE1vZGU6IFRvb2xNb2RlO1xuICAgIG11dGVkOiBib29sZWFuO1xuICB9KTogdm9pZCB7XG4gICAgdGhpcy5zY29yZUVsLnRleHRDb250ZW50ID0gYCR7cGFyYW1zLnNjb3JlfWA7XG4gICAgdGhpcy5zdGFiaWxpdHlWYWxFbC50ZXh0Q29udGVudCA9IGAke3BhcmFtcy5zdGFiaWxpdHl9JWA7XG4gICAgdGhpcy5zdGFiaWxpdHlCYXJFbC5zdHlsZS53aWR0aCA9IGAke3BhcmFtcy5zdGFiaWxpdHl9JWA7XG4gICAgdGhpcy5sb2NrZWRWYWxFbC50ZXh0Q29udGVudCA9IGAke3BhcmFtcy5sb2NrZWRDb3VudH0vN2A7XG4gICAgdGhpcy5sb2dnZWRWYWxFbC50ZXh0Q29udGVudCA9IGAke3BhcmFtcy5ldmFsdWF0ZWRDb3VudH0vN2A7XG4gICAgdGhpcy5iYWRnZXNCdG4udGV4dENvbnRlbnQgPSBgQmFkZ2VzICR7cGFyYW1zLmJhZGdlQ291bnR9LyR7QkFER0VTLmxlbmd0aH1gO1xuXG4gICAgdGhpcy50b29sRHJhZ0J0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBwYXJhbXMudG9vbE1vZGUgPT09ICdkcmFnJyk7XG4gICAgdGhpcy50b29sSndzdEJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBwYXJhbXMudG9vbE1vZGUgPT09ICdqd3N0Jyk7XG5cbiAgICB0aGlzLnBsYW5ldGFyaXVtQnRuLmRpc2FibGVkID0gIXBhcmFtcy5wbGFuZXRhcml1bVVubG9ja2VkO1xuICAgIHRoaXMucGxhbmV0YXJpdW1CdG4uY2xhc3NMaXN0LnRvZ2dsZSgndW5sb2NrZWQtZ2xvdycsIHBhcmFtcy5wbGFuZXRhcml1bVVubG9ja2VkKTtcbiAgICB0aGlzLnBsYW5ldGFyaXVtQnRuLnRleHRDb250ZW50ID0gcGFyYW1zLnBsYW5ldGFyaXVtVW5sb2NrZWQgPyAnXHUyNjA1IFBsYW5ldGFyaXVtJyA6ICdcdUQ4M0RcdUREMTIgUGxhbmV0YXJpdW0nO1xuXG4gICAgdGhpcy5tdXRlQnRuLnRleHRDb250ZW50ID0gcGFyYW1zLm11dGVkID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcbiAgICB0aGlzLm11dGVCdG4uc2V0QXR0cmlidXRlKCdhcmlhLWxhYmVsJywgcGFyYW1zLm11dGVkID8gJ1VubXV0ZSBhdWRpbycgOiAnTXV0ZSBhdWRpbycpO1xuICB9XG5cbiAgcHVibGljIHNob3dUdXRvcmlhbFN0ZXAoc3RlcEluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbc3RlcEluZGV4XTtcbiAgICBpZiAoIXN0ZXApIHtcbiAgICAgIHRoaXMuaGlkZVR1dG9yaWFsKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMudHV0b3JpYWxDYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwTGFiZWwudGV4dENvbnRlbnQgPSBgU1RFUCAke3N0ZXBJbmRleCArIDF9IE9GICR7VFVUT1JJQUxfU1RFUFMubGVuZ3RofWA7XG4gICAgdGhpcy50dXRvcmlhbFRpdGxlLnRleHRDb250ZW50ID0gc3RlcC50aXRsZTtcbiAgICB0aGlzLnR1dG9yaWFsQm9keS50ZXh0Q29udGVudCA9IHN0ZXAuYm9keTtcbiAgICB0aGlzLnR1dG9yaWFsSGludC50ZXh0Q29udGVudCA9IHN0ZXAuYWN0aW9uSGludDtcbiAgICB0aGlzLnR1dG9yaWFsTmV4dEJ0bi50ZXh0Q29udGVudCA9XG4gICAgICBzdGVwSW5kZXggPT09IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEgPyAnU3RhcnQgTWFwcGluZycgOiAnTmV4dCBcdTIxOTInO1xuICB9XG5cbiAgcHVibGljIGhpZGVUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsQ2FyZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBvcGVuSW5zcGVjdG9yKHBsYW5ldDogUGxhbmV0RGF0YSwgc3RhdGU6IFBsYW5ldFJ1bnRpbWVTdGF0ZSk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudFBsYW5ldCA9IHBsYW5ldDtcbiAgICB0aGlzLmN1cnJlbnRQbGFuZXRTdGF0ZSA9IHN0YXRlO1xuICAgIHRoaXMuandzdFBhbmVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgdGhpcy5qd3N0UGxhbmV0VGl0bGUudGV4dENvbnRlbnQgPSBwbGFuZXQubmFtZTtcbiAgICB0aGlzLmp3c3RNZXRhLnRleHRDb250ZW50ID0gYFBlcmlvZDogJHtwbGFuZXQucGVyaW9kRGF5c31kIFx1MjAyMiBSYXRpbzogJHtwbGFuZXQuYWRqYWNlbnRSYXRpb30gXHUyMDIyICR7cGxhbmV0LnNlbWlNYWpvckF4aXNBVX0gQVUgKCR7TWF0aC5yb3VuZCgocGxhbmV0LnNlbWlNYWpvckF4aXNBVSAvIDAuMzg3KSAqIDEwMCl9JSBvZiBNZXJjdXJ5KWA7XG4gICAgdGhpcy5qd3N0QXRtb3NwaGVyZS50ZXh0Q29udGVudCA9IHBsYW5ldC5hdG1vc3BoZXJlSGludDtcbiAgICB0aGlzLmp3c3RGaW5kaW5nLnRleHRDb250ZW50ID0gcGxhbmV0Lmp3c3RGaW5kaW5nO1xuXG4gICAgdGhpcy51cGRhdGVJbnNwZWN0b3JTdGF0dXMoc3RhdGUpO1xuICAgIHRoaXMuandzdEZlZWRiYWNrLnRleHRDb250ZW50ID0gc3RhdGUuZXZhbHVhdGVkXG4gICAgICA/IGBMb2dnZWQhICR7cGxhbmV0LnN1cmZhY2VTdW1tYXJ5fWBcbiAgICAgIDogJ1VzZSB0aGUgSldTVCBoZWF0IGN1cnZlIGFuZCB0ZXJtaW5hdG9yIHJlYWRvdXQgYWJvdmUgdG8gY2xhc3NpZnkgaGFiaXRhYmlsaXR5Oic7XG4gICAgdGhpcy5qd3N0RmVlZGJhY2suY2xhc3NOYW1lID0gc3RhdGUuZXZhbHVhdGVkID8gJ2p3c3QtZmVlZGJhY2sgc3VjY2VzcycgOiAnandzdC1mZWVkYmFjayc7XG5cbiAgICB0aGlzLmRyYXdTcGVjdHJ1bUdyYXBoKHBsYW5ldCwgMCk7XG4gICAgdGhpcy5kcmF3VGVybWluYXRvckRpYWdyYW0ocGxhbmV0KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVJbnNwZWN0b3JTdGF0dXMoc3RhdGU6IFBsYW5ldFJ1bnRpbWVTdGF0ZSk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudFBsYW5ldFN0YXRlID0gc3RhdGU7XG4gICAgaWYgKHN0YXRlLmV2YWx1YXRlZCkge1xuICAgICAgdGhpcy5qd3N0U3RhdHVzUGlsbC50ZXh0Q29udGVudCA9ICdcdTI3MTMgTE9HR0VEJztcbiAgICAgIHRoaXMuandzdFN0YXR1c1BpbGwuY2xhc3NOYW1lID0gJ3N0YXR1cy1waWxsIGxvZ2dlZCc7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5sb2NrZWQpIHtcbiAgICAgIHRoaXMuandzdFN0YXR1c1BpbGwudGV4dENvbnRlbnQgPSAnT1JCSVQgTE9DS0VEJztcbiAgICAgIHRoaXMuandzdFN0YXR1c1BpbGwuY2xhc3NOYW1lID0gJ3N0YXR1cy1waWxsIGxvY2tlZCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuandzdFN0YXR1c1BpbGwudGV4dENvbnRlbnQgPSAnRFJJRlRJTkcnO1xuICAgICAgdGhpcy5qd3N0U3RhdHVzUGlsbC5jbGFzc05hbWUgPSAnc3RhdHVzLXBpbGwgZHJpZnRpbmcnO1xuICAgIH1cblxuICAgIHRoaXMuZXZhbEJ1dHRvbnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBjb25zdCBjaG9pY2UgPSBidG4uZGF0YXNldC5jaG9pY2UgYXMgSGFiaXRhYmlsaXR5Q2xhc3M7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnc2VsZWN0ZWQnLCBzdGF0ZS5ldmFsdWF0ZWRDbGFzcyA9PT0gY2hvaWNlKTtcbiAgICAgIGJ0bi5kaXNhYmxlZCA9IHN0YXRlLmV2YWx1YXRlZDtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93RXZhbEZlZWRiYWNrKGNvcnJlY3Q6IGJvb2xlYW4sIG1lc3NhZ2U6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuandzdEZlZWRiYWNrLnRleHRDb250ZW50ID0gbWVzc2FnZTtcbiAgICB0aGlzLmp3c3RGZWVkYmFjay5jbGFzc05hbWUgPSBjb3JyZWN0ID8gJ2p3c3QtZmVlZGJhY2sgc3VjY2VzcycgOiAnandzdC1mZWVkYmFjayBoaW50JztcbiAgfVxuXG4gIHB1YmxpYyBjbG9zZUluc3BlY3RvcigpOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRQbGFuZXQgPSBudWxsO1xuICAgIHRoaXMuY3VycmVudFBsYW5ldFN0YXRlID0gbnVsbDtcbiAgICB0aGlzLmp3c3RQYW5lbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93Q29uY2VwdFBvcHVwKGlkOiBDb25jZXB0SWQpOiB2b2lkIHtcbiAgICBjb25zdCBlbnRyeSA9IENPTkNFUFRTW2lkXTtcbiAgICBpZiAoIWVudHJ5KSByZXR1cm47XG4gICAgdGhpcy5jb25jZXB0SWNvbi50ZXh0Q29udGVudCA9IGVudHJ5Lmljb247XG4gICAgdGhpcy5jb25jZXB0VGl0bGUudGV4dENvbnRlbnQgPSBlbnRyeS50aXRsZTtcbiAgICB0aGlzLmNvbmNlcHRTdWJ0aXRsZS50ZXh0Q29udGVudCA9IGVudHJ5LnN1YnRpdGxlO1xuICAgIHRoaXMuY29uY2VwdEJvZHkudGV4dENvbnRlbnQgPSBlbnRyeS5wbGFpbkV4cGxhbmF0aW9uO1xuICAgIHRoaXMuY29uY2VwdExpbmsudGV4dENvbnRlbnQgPSBlbnRyeS5yZWFsV29ybGRMaW5rO1xuICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZUJhZGdlc01vZGFsKHVubG9ja2VkSWRzOiBCYWRnZUlkW10pOiB2b2lkIHtcbiAgICB0aGlzLmJhZGdlc0xpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBiYWRnZSBvZiBCQURHRVMpIHtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gdW5sb2NrZWRJZHMuaW5jbHVkZXMoYmFkZ2UuaWQpO1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSBgYmFkZ2UtY2FyZCAke3VubG9ja2VkID8gJ3VubG9ja2VkJyA6ICdsb2NrZWQnfWA7XG4gICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImJhZGdlLWljb25cIj4ke2JhZGdlLmljb259PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJiYWRnZS1pbmZvXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImJhZGdlLXRpdGxlXCI+JHtiYWRnZS50aXRsZX0gJHt1bmxvY2tlZCA/ICdcdTI3MTMnIDogJyd9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImJhZGdlLWRlc2NcIj4ke2JhZGdlLmRlc2NyaXB0aW9ufTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJiYWRnZS1wdHNcIj4ke3VubG9ja2VkID8gYFVubG9ja2VkICgrJHtiYWRnZS5wb2ludHNCb251c30gcHRzKWAgOiBgKyR7YmFkZ2UucG9pbnRzQm9udXN9IHB0c2B9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICAgIHRoaXMuYmFkZ2VzTGlzdC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2hvd1RvYXN0KG1lc3NhZ2U6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RFbC50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy50b2FzdEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMudG9hc3RUaW1lciA9IDMuMjtcbiAgfVxuXG4gIHByaXZhdGUgcG9wdWxhdGVHbG9zc2FyeSgpOiB2b2lkIHtcbiAgICB0aGlzLmdsb3NzYXJ5TGlzdC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGVudHJ5IG9mIE9iamVjdC52YWx1ZXMoQ09OQ0VQVFMpKSB7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9ICdnbG9zc2FyeS1jYXJkJztcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktaGVhZFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZ2xvc3NhcnktaWNvblwiPiR7ZW50cnkuaWNvbn08L3NwYW4+XG4gICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS10aXRsZVwiPiR7ZW50cnkudGl0bGV9PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3Nhcnktc3ViXCI+JHtlbnRyeS5zdWJ0aXRsZX08L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxwIGNsYXNzPVwiZ2xvc3NhcnktYm9keVwiPiR7ZW50cnkucGxhaW5FeHBsYW5hdGlvbn08L3A+XG4gICAgICAgIDxwIGNsYXNzPVwiZ2xvc3NhcnktbGlua1wiPjxzdHJvbmc+UmVhbC1Xb3JsZCBTY2llbmNlOjwvc3Ryb25nPiAke2VudHJ5LnJlYWxXb3JsZExpbmt9PC9wPlxuICAgICAgYDtcbiAgICAgIHRoaXMuZ2xvc3NhcnlMaXN0LmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0aWNrKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNreUFuaW1QaGFzZSArPSBkdDtcblxuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnRvYXN0VGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy50b2FzdFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy50b2FzdEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLmN1cnJlbnRQbGFuZXQgJiYgIXRoaXMuandzdFBhbmVsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgIHRoaXMuZHJhd1NwZWN0cnVtR3JhcGgodGhpcy5jdXJyZW50UGxhbmV0LCB0aGlzLnNreUFuaW1QaGFzZSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxhbmV0YXJpdW0nICYmIHRoaXMucGxhbmV0YXJpdW1WaWV3ID09PSAnc3VyZmFjZV9za3knKSB7XG4gICAgICB0aGlzLnJlbmRlclN1cmZhY2VTa3lWaWV3KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3BlY3RydW1HcmFwaChwbGFuZXQ6IFBsYW5ldERhdGEsIHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNhbnZhcyA9IHRoaXMuc3BlY3RydW1DYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHJldHVybjtcblxuICAgIGNvbnN0IHcgPSBjYW52YXMud2lkdGg7XG4gICAgY29uc3QgaCA9IGNhbnZhcy5oZWlnaHQ7XG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIEJhY2tncm91bmQgZ3JpZFxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzBkMDkxNCc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgY29uc3QgcGFkTCA9IDMyO1xuICAgIGNvbnN0IHBhZFIgPSAxMjtcbiAgICBjb25zdCBwYWRUID0gMTg7XG4gICAgY29uc3QgcGFkQiA9IDIyO1xuICAgIGNvbnN0IHBsb3RXID0gdyAtIHBhZEwgLSBwYWRSO1xuICAgIGNvbnN0IHBsb3RIID0gaCAtIHBhZFQgLSBwYWRCO1xuXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU1LCAxNDAsIDEyMCwgMC4xNiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDQ7IGkrKykge1xuICAgICAgY29uc3QgeSA9IHBhZFQgKyAocGxvdEggKiBpKSAvIDQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHBhZEwsIHkpO1xuICAgICAgY3R4LmxpbmVUbyh3IC0gcGFkUiwgeSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgY29uc3QgdG9YID0gKHVtOiBudW1iZXIpID0+IHBhZEwgKyAoKHVtIC0gMS41KSAvICgxNS4wIC0gMS41KSkgKiBwbG90VztcbiAgICBjb25zdCB0b1kgPSAoZmx1eDogbnVtYmVyKSA9PiBwYWRUICsgcGxvdEggLSBmbHV4ICogcGxvdEg7XG5cbiAgICAvLyBBcmVhIHVuZGVyIGluZnJhcmVkIHNwZWN0cnVtIGN1cnZlXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIHBsYW5ldC5zcGVjdHJhbEN1cnZlLmZvckVhY2goKHB0LCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHggPSB0b1gocHQud2F2ZWxlbmd0aFVtKTtcbiAgICAgIGNvbnN0IHkgPSB0b1kocHQuZmx1eCk7XG4gICAgICBpZiAoaWR4ID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgIH0pO1xuICAgIGN0eC5saW5lVG8odG9YKDE1LjApLCBwYWRUICsgcGxvdEgpO1xuICAgIGN0eC5saW5lVG8odG9YKDEuNSksIHBhZFQgKyBwbG90SCk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuXG4gICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCBwYWRULCAwLCBwYWRUICsgcGxvdEgpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwgMTA3LCA3NCwgMC40MiknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsIDEwNywgNzQsIDAuMDQpJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIEN1cnZlIGxpbmVcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgcGxhbmV0LnNwZWN0cmFsQ3VydmUuZm9yRWFjaCgocHQsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgeCA9IHRvWChwdC53YXZlbGVuZ3RoVW0pO1xuICAgICAgY29uc3QgeSA9IHRvWShwdC5mbHV4KTtcbiAgICAgIGlmIChpZHggPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgfSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZjg1NjYnO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjI7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQW5pbWF0ZWQgSldTVCBzcGVjdHJvbWV0ZXIgc2NhbmxpbmVcbiAgICBjb25zdCBzY2FuWCA9IHBhZEwgKyAoKCh0ICogMC4yOCkgJSAxKSAqIHBsb3RXKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMDAsIDIyMywgMjIzLCAwLjU1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhzY2FuWCwgcGFkVCk7XG4gICAgY3R4LmxpbmVUbyhzY2FuWCwgcGFkVCArIHBsb3RIKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBTcGVjdHJhbCBmZWF0dXJlIG1hcmtlcnNcbiAgICBjdHguZm9udCA9ICcxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGZvciAoY29uc3QgZmVhdCBvZiBwbGFuZXQuc3BlY3RyYWxGZWF0dXJlcykge1xuICAgICAgY29uc3QgZnggPSB0b1goZmVhdC53YXZlbGVuZ3RoVW0pO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gZmVhdC5jb2xvcjtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbMywgM10pO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhmeCwgcGFkVCk7XG4gICAgICBjdHgubGluZVRvKGZ4LCBwYWRUICsgcGxvdEgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9IGZlYXQuY29sb3I7XG4gICAgICBjdHgudGV4dEFsaWduID0gZnggPiB3IC0gODUgPyAncmlnaHQnIDogJ2xlZnQnO1xuICAgICAgY3R4LmZpbGxUZXh0KGZlYXQubGFiZWwsIGZ4ID4gdyAtIDg1ID8gZnggLSA0IDogZnggKyA0LCBwYWRUICsgMTEpO1xuICAgIH1cblxuICAgIC8vIEF4ZXMgbGFiZWxzXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjYzliN2JlJztcbiAgICBjdHguZm9udCA9ICcxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LmZpbGxUZXh0KCcxLjUgXHUwM0JDbScsIHBhZEwsIGggLSA2KTtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KCdKV1NUIElORlJBUkVEIFdBVkVMRU5HVEgnLCBwYWRMICsgcGxvdFcgKiAwLjUsIGggLSA2KTtcbiAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICBjdHguZmlsbFRleHQoJzE1IFx1MDNCQ20nLCB3IC0gcGFkUiwgaCAtIDYpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VGVybWluYXRvckRpYWdyYW0ocGxhbmV0OiBQbGFuZXREYXRhKTogdm9pZCB7XG4gICAgY29uc3QgY2FudmFzID0gdGhpcy50ZXJtaW5hdG9yQ2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSByZXR1cm47XG5cbiAgICBjb25zdCB3ID0gY2FudmFzLndpZHRoO1xuICAgIGNvbnN0IGggPSBjYW52YXMuaGVpZ2h0O1xuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyMwZDA5MTQnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIENyaW1zb24gc3RhcmxpZ2h0IHJheXMgZnJvbSBsZWZ0XG4gICAgY29uc3QgcmF5R3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCAwLCB3ICogMC40OCwgMCk7XG4gICAgcmF5R3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCA3NywgNjEsIDAuMzYpJyk7XG4gICAgcmF5R3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LCA3NywgNjEsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHJheUdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcgKiAwLjQ4LCBoKTtcblxuICAgIGNvbnN0IGN4ID0gdyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IGggKiAwLjU7XG4gICAgY29uc3QgciA9IE1hdGgubWluKHcsIGgpICogMC4zNDtcblxuICAgIC8vIFBsYW5ldCBzcGhlcmUgc3BsaXQgaW50byBob3QgZGF5c2lkZSAobGVmdCksIHR3aWxpZ2h0IHRlcm1pbmF0b3IgYmFuZCAoY2VudGVyKSwgY29sZCBuaWdodHNpZGUgKHJpZ2h0KVxuICAgIGNvbnN0IHNwaGVyZUdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoY3ggLSByLCBjeSwgY3ggKyByLCBjeSk7XG4gICAgaWYgKHBsYW5ldC5oYWJDbGFzcyA9PT0gJ3Rvb19ob3QnKSB7XG4gICAgICBzcGhlcmVHcmFkLmFkZENvbG9yU3RvcCgwLCAnI2ZmNWQzOCcpO1xuICAgICAgc3BoZXJlR3JhZC5hZGRDb2xvclN0b3AoMC41LCAnI2I4M2IyOCcpO1xuICAgICAgc3BoZXJlR3JhZC5hZGRDb2xvclN0b3AoMSwgJyMxYzE0MjQnKTtcbiAgICB9IGVsc2UgaWYgKHBsYW5ldC5oYWJDbGFzcyA9PT0gJ3RlbXBlcmF0ZV90ZXJtaW5hdG9yJykge1xuICAgICAgc3BoZXJlR3JhZC5hZGRDb2xvclN0b3AoMCwgJyNlODdhNTMnKTtcbiAgICAgIHNwaGVyZUdyYWQuYWRkQ29sb3JTdG9wKDAuNDUsICcjNGVlNmM4Jyk7XG4gICAgICBzcGhlcmVHcmFkLmFkZENvbG9yU3RvcCgwLjU4LCAnIzJiOGE4OScpO1xuICAgICAgc3BoZXJlR3JhZC5hZGRDb2xvclN0b3AoMSwgJyMxMjEzMjQnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgc3BoZXJlR3JhZC5hZGRDb2xvclN0b3AoMCwgJyM3Y2E3YzcnKTtcbiAgICAgIHNwaGVyZUdyYWQuYWRkQ29sb3JTdG9wKDAuNSwgJyMzYjUxNzAnKTtcbiAgICAgIHNwaGVyZUdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMGUxMTIxJyk7XG4gICAgfVxuXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHNwaGVyZUdyYWQ7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDIyOSwgMjIwLCAwLjQ1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBIaWdobGlnaHRlZCBUZXJtaW5hdG9yIFJpbmcgbGluZVxuICAgIGN0eC5zdHJva2VTdHlsZSA9IHBsYW5ldC5oYWJDbGFzcyA9PT0gJ3RlbXBlcmF0ZV90ZXJtaW5hdG9yJyA/ICcjNmZmZmU5JyA6ICcjZmZkMTY2JztcbiAgICBjdHgubGluZVdpZHRoID0gMi40O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZShjeCwgY3ksIHIgKiAwLjE2LCByLCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gVGVtcGVyYXR1cmUgcmVhZG91dHNcbiAgICBjb25zdCBrVG9DID0gKGs6IG51bWJlcikgPT4gYCR7ayAtIDI3M31cdTAwQjBDYDtcbiAgICBjdHguZm9udCA9ICdib2xkIDExcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZjliN2EnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LmZpbGxUZXh0KCdEQVlTSURFJywgMTAsIDIwKTtcbiAgICBjdHguZm9udCA9ICcxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsVGV4dChgJHtwbGFuZXQuZGF5c2lkZVRlbXBLfSBLYCwgMTAsIDM2KTtcbiAgICBjdHguZmlsbFRleHQoYCgke2tUb0MocGxhbmV0LmRheXNpZGVUZW1wSyl9KWAsIDEwLCA1MCk7XG5cbiAgICBjdHguZm9udCA9ICdib2xkIDExcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjOWVjNWZlJztcbiAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICBjdHguZmlsbFRleHQoJ05JR0hUU0lERScsIHcgLSAxMCwgMjApO1xuICAgIGN0eC5mb250ID0gJzExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxUZXh0KGAke3BsYW5ldC5uaWdodHNpZGVUZW1wS30gS2AsIHcgLSAxMCwgMzYpO1xuICAgIGN0eC5maWxsVGV4dChgKCR7a1RvQyhwbGFuZXQubmlnaHRzaWRlVGVtcEspfSlgLCB3IC0gMTAsIDUwKTtcblxuICAgIGN0eC5mb250ID0gJ2JvbGQgMTFweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHguZmlsbFN0eWxlID0gcGxhbmV0LmhhYkNsYXNzID09PSAndGVtcGVyYXRlX3Rlcm1pbmF0b3InID8gJyM2ZmZmZTknIDogJyNmZmQxNjYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHguZmlsbFRleHQoYFRFUk1JTkFUT1I6ICR7cGxhbmV0LnRlcm1pbmF0b3JUZW1wS30gSyAoJHtrVG9DKHBsYW5ldC50ZXJtaW5hdG9yVGVtcEspfSlgLCBjeCwgaCAtIDgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTdXJmYWNlU2t5VmlldygpOiB2b2lkIHtcbiAgICBjb25zdCBjYW52YXMgPSB0aGlzLnN1cmZhY2VTa3lDYW52YXM7XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgY29uc3QgY3NzVyA9IGNhbnZhcy5jbGllbnRXaWR0aCB8fCB3aW5kb3cuaW5uZXJXaWR0aDtcbiAgICBjb25zdCBjc3NIID0gY2FudmFzLmNsaWVudEhlaWdodCB8fCB3aW5kb3cuaW5uZXJIZWlnaHQ7XG4gICAgaWYgKGNhbnZhcy53aWR0aCAhPT0gTWF0aC5yb3VuZChjc3NXICogZHByKSB8fCBjYW52YXMuaGVpZ2h0ICE9PSBNYXRoLnJvdW5kKGNzc0ggKiBkcHIpKSB7XG4gICAgICBjYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKGNzc1cgKiBkcHIpO1xuICAgICAgY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQoY3NzSCAqIGRwcik7XG4gICAgfVxuXG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHJldHVybjtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zY2FsZShkcHIsIGRwcik7XG5cbiAgICAvLyAxLiBEcmF3IFRSQVBQSVNULTFlIHR3aWxpZ2h0IGhvcml6b24gYmFja2Ryb3BcbiAgICBpZiAodGhpcy5ob3Jpem9uTG9hZGVkKSB7XG4gICAgICBjb25zdCBzY2FsZSA9IE1hdGgubWF4KGNzc1cgLyB0aGlzLmhvcml6b25JbWcud2lkdGgsIGNzc0ggLyB0aGlzLmhvcml6b25JbWcuaGVpZ2h0KTtcbiAgICAgIGNvbnN0IGR3ID0gdGhpcy5ob3Jpem9uSW1nLndpZHRoICogc2NhbGU7XG4gICAgICBjb25zdCBkaCA9IHRoaXMuaG9yaXpvbkltZy5oZWlnaHQgKiBzY2FsZTtcbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5ob3Jpem9uSW1nLCAoY3NzVyAtIGR3KSAqIDAuNSwgY3NzSCAtIGRoLCBkdywgZGgpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMxNDA4MTQnO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIGNzc1csIGNzc0gpO1xuICAgIH1cblxuICAgIC8vIDIuIFN0YXRpb25hcnkgQ3JpbXNvbiBSZWQgRHdhcmYgU3RhciBoYW5naW5nIGxvdyBpbiB0aGUgZXRlcm5hbCBzdW5zZXQgc2t5XG4gICAgY29uc3Qgc3RhclggPSBjc3NXICogMC4yNDtcbiAgICBjb25zdCBzdGFyWSA9IGNzc0ggKiAwLjU2O1xuICAgIGNvbnN0IHN0YXJSID0gTWF0aC5tYXgoMzgsIE1hdGgubWluKDc2LCBjc3NXICogMC4wNjUpKTtcblxuICAgIGNvbnN0IHN1bkdsb3cgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoc3RhclgsIHN0YXJZLCBzdGFyUiAqIDAuMiwgc3RhclgsIHN0YXJZLCBzdGFyUiAqIDMuNCk7XG4gICAgc3VuR2xvdy5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCA5NSwgNjUsIDAuNzIpJyk7XG4gICAgc3VuR2xvdy5hZGRDb2xvclN0b3AoMC40NSwgJ3JnYmEoMjA1LCAzOCwgNDYsIDAuMjYpJyk7XG4gICAgc3VuR2xvdy5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjA1LCAzOCwgNDYsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHN1bkdsb3c7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoc3RhclgsIHN0YXJZLCBzdGFyUiAqIDMuNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICBpZiAodGhpcy5zdGFySW1nTG9hZGVkKSB7XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMuc3RhckltZywgc3RhclggLSBzdGFyUiAqIDEuMjUsIHN0YXJZIC0gc3RhclIgKiAxLjI1LCBzdGFyUiAqIDIuNSwgc3RhclIgKiAyLjUpO1xuICAgIH1cblxuICAgIC8vIDMuIE9yYml0aW5nIFNpbGhvdWV0dGVkIE5laWdoYm9yIFBsYW5ldHMgKGIsIGMsIGQsIGYsIGcsIGgpIGdsaWRpbmcgYWNyb3NzIFRSQVBQSVNULTFlJ3Mgc2t5IVxuICAgIGNvbnN0IG1vb25CYXNlUiA9IE1hdGgubWF4KDE1LCBNYXRoLm1pbigyNiwgY3NzVyAqIDAuMDIxKSk7XG4gICAgY29uc3QgbmVpZ2hib3JzID0gUExBTkVUUy5maWx0ZXIoKHApID0+IHAuaWQgIT09ICdlJyk7XG4gICAgY29uc3Qgc2t5U2xvdHMgPSBbXG4gICAgICB7IGJhc2VYOiAwLjM0LCB5T2Zmc2V0OiAtMC4wNiB9LCAvLyBiXG4gICAgICB7IGJhc2VYOiAwLjQ2LCB5T2Zmc2V0OiAwLjA1IH0sICAvLyBjXG4gICAgICB7IGJhc2VYOiAwLjU3LCB5T2Zmc2V0OiAtMC4wNyB9LCAvLyBkXG4gICAgICB7IGJhc2VYOiAwLjY5LCB5T2Zmc2V0OiAwLjA0IH0sICAvLyBmXG4gICAgICB7IGJhc2VYOiAwLjgwLCB5T2Zmc2V0OiAtMC4wNiB9LCAvLyBnXG4gICAgICB7IGJhc2VYOiAwLjkwLCB5T2Zmc2V0OiAwLjA3IH0sICAvLyBoXG4gICAgXTtcblxuICAgIG5laWdoYm9ycy5mb3JFYWNoKChwLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHNsb3QgPSBza3lTbG90c1tpZHhdID8/IHsgYmFzZVg6IDAuNSwgeU9mZnNldDogMCB9O1xuICAgICAgY29uc3QgZHJpZnQgPSBNYXRoLnNpbih0aGlzLnNreUFuaW1QaGFzZSAqICgwLjI4ICsgaWR4ICogMC4wNikgKyBpZHggKiAxLjEpICogMC4wMzU7XG4gICAgICBjb25zdCBweCA9IGNzc1cgKiAoc2xvdC5iYXNlWCArIGRyaWZ0KTtcbiAgICAgIGNvbnN0IHB5ID0gY3NzSCAqICgwLjM3ICsgc2xvdC55T2Zmc2V0ICsgTWF0aC5jb3ModGhpcy5za3lBbmltUGhhc2UgKiAwLjIyICsgaWR4KSAqIDAuMDE1KTtcbiAgICAgIGNvbnN0IHByID0gbW9vbkJhc2VSICogcC5za3lBbmd1bGFyU2NhbGVWc01vb247XG5cbiAgICAgIC8vIFNpbGhvdWV0dGVkIGNyZXNjZW50IHBsYW5ldCB3aXRoIGNyaW1zb24gcmltIGxpZ2h0aW5nIGZyb20gdGhlIFJlZCBEd2FyZlxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHgsIHB5LCBwciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmNsaXAoKTtcblxuICAgICAgY29uc3QgcEltZyA9IHRoaXMucGxhbmV0SW1hZ2VzLmdldChwLmlkKTtcbiAgICAgIGlmIChwSW1nICYmIHBJbWcuY29tcGxldGUgJiYgcEltZy5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuODI7XG4gICAgICAgIGN0eC5kcmF3SW1hZ2UocEltZywgcHggLSBwciwgcHkgLSBwciwgcHIgKiAyLCBwciAqIDIpO1xuICAgICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICAgICAgfVxuXG4gICAgICAvLyBEZWVwIGF0bW9zcGhlcmljIHR3aWxpZ2h0IHNpbGhvdWV0dGUgc2hhZGluZ1xuICAgICAgY29uc3QgbGl0QW5nbGUgPSBNYXRoLmF0YW4yKHN0YXJZIC0gcHksIHN0YXJYIC0gcHgpO1xuICAgICAgY29uc3Qgc2hhZGVHcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KFxuICAgICAgICBweCArIE1hdGguY29zKGxpdEFuZ2xlKSAqIHByLFxuICAgICAgICBweSArIE1hdGguc2luKGxpdEFuZ2xlKSAqIHByLFxuICAgICAgICBweCAtIE1hdGguY29zKGxpdEFuZ2xlKSAqIHByLFxuICAgICAgICBweSAtIE1hdGguc2luKGxpdEFuZ2xlKSAqIHByLFxuICAgICAgKTtcbiAgICAgIHNoYWRlR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAxMTAsIDgyLCAwLjI4KScpO1xuICAgICAgc2hhZGVHcmFkLmFkZENvbG9yU3RvcCgwLjQ1LCAncmdiYSgxOCwgOSwgMjQsIDAuNjIpJyk7XG4gICAgICBzaGFkZUdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDgsIDUsIDE0LCAwLjk0KScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHNoYWRlR3JhZDtcbiAgICAgIGN0eC5maWxsUmVjdChweCAtIHByLCBweSAtIHByLCBwciAqIDIsIHByICogMik7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgICAvLyBDcmltc29uIGNyZXNjZW50IHJpbSBoaWdobGlnaHRcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMTMwLCA5NiwgMC44MiknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHgsIHB5LCBwciwgbGl0QW5nbGUgLSAxLjE1LCBsaXRBbmdsZSArIDEuMTUpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBDcmlzcCBwaWxsLWJhY2tlZCBsYWJlbFxuICAgICAgY29uc3QgbGJsID0gYDEke3AuaWR9ICgke3Auc2t5QW5ndWxhclNjYWxlVnNNb29uLnRvRml4ZWQoMSl9XHUwMEQ3IE1vb24pYDtcbiAgICAgIGN0eC5mb250ID0gJ2JvbGQgMTJweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KGxibCkud2lkdGggKyAxMjtcbiAgICAgIGNvbnN0IGx5ID0gcHkgKyBwciArIDY7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTIsIDcsIDE4LCAwLjc4KSc7XG4gICAgICBjdHguZmlsbFJlY3QocHggLSB0dyAqIDAuNSwgbHksIHR3LCAxOCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmU1ZGMnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LmZpbGxUZXh0KGxibCwgcHgsIGx5ICsgMTMpO1xuICAgIH0pO1xuXG4gICAgLy8gNC4gT3B0aW9uYWwgRWFydGgncyBGdWxsIE1vb24gU2l6ZSBDb21wYXJpc29uIFJpbmdcbiAgICBpZiAodGhpcy5zaG93TW9vbkNvbXBhcmUpIHtcbiAgICAgIGNvbnN0IG14ID0gY3NzVyAqIDAuMTQ7XG4gICAgICBjb25zdCBteSA9IGNzc0ggKiAwLjI4O1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmZkMTY2JztcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNF0pO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuODtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMobXgsIG15LCBtb29uQmFzZVIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCAyMDksIDEwMiwgMC4xNiknO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZkMTY2JztcbiAgICAgIGN0eC5mb250ID0gJ2JvbGQgMTFweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dCgnRUFSVEhcdTIwMTlTIEZVTEwgTU9PTicsIG14LCBteSArIG1vb25CYXNlUiArIDE2KTtcbiAgICAgIGN0eC5mb250ID0gJzEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICBjdHguZmlsbFRleHQoJygxLjBcdTAwRDcgcmVmZXJlbmNlKScsIG14LCBteSArIG1vb25CYXNlUiArIDI5KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gNS4gQ2FwdGlvbiBwbGF0ZSBhdCB0b3AtY2VudGVyXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE0LCA4LCAxOCwgMC43MiknO1xuICAgIGNvbnN0IGJveFcgPSBNYXRoLm1pbihjc3NXIC0gMzIsIDU0MCk7XG4gICAgY29uc3QgYm94WCA9IChjc3NXIC0gYm94VykgKiAwLjU7XG4gICAgY29uc3QgYm94WSA9IGNzc0ggPCA1MDAgPyA2NCA6IDc4O1xuICAgIGN0eC5maWxsUmVjdChib3hYLCBib3hZLCBib3hXLCA0NCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU1LCAxMzAsIDEwNSwgMC40NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5zdHJva2VSZWN0KGJveFgsIGJveFksIGJveFcsIDQ0KTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZTVkYyc7XG4gICAgY3R4LmZvbnQgPSAnYm9sZCAxM3B4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHguZmlsbFRleHQoJ1NUQU5ESU5HIE9OIFRSQVBQSVNULTFlXHUyMDE5UyBUV0lMSUdIVCBURVJNSU5BVE9SJywgY3NzVyAqIDAuNSwgYm94WSArIDE4KTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNkOGI0YmMnO1xuICAgIGN0eC5mb250ID0gJzEycHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LmZpbGxUZXh0KFxuICAgICAgJ1RoZSBSZWQgRHdhcmYgbmV2ZXIgc2V0c1x1MjAxNHdoaWxlIG5laWdoYm9yaW5nIHJvY2t5IHdvcmxkcyBnbGlkZSBvdmVyaGVhZCBsYXJnZXIgdGhhbiBvdXIgTW9vbiEnLFxuICAgICAgY3NzVyAqIDAuNSxcbiAgICAgIGJveFkgKyAzNSxcbiAgICApO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFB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QjtBQUN0QixnQkFBTSxJQUFJLFFBQVEsS0FBSyxDQUFDLE1BQU0sRUFBRSxPQUFPLEVBQUU7QUFDekMsZ0JBQU0sS0FBSyxLQUFLLE1BQU0sZ0JBQWdCLEVBQUUsSUFBSSxFQUFFO0FBQzlDLGNBQUksS0FBSyxJQUFJO0FBQ1gsaUJBQUssTUFBTSxrQkFBa0IsRUFBRTtBQUMvQixpQkFBSyxHQUFHLGNBQWMsR0FBRyxFQUFFO0FBQzNCLGlCQUFLLFFBQVE7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsdUJBQXVCLENBQUMsSUFBYyxXQUE4QjtBQUNsRSxpQkFBTyxLQUFLLHFCQUFxQixJQUFJLE1BQU07QUFBQSxRQUM3QztBQUFBLFFBQ0Esd0JBQXdCLENBQUMsT0FBd0IsYUFBYTtBQUM1RCxlQUFLLHNCQUFzQjtBQUMzQixlQUFLLGlCQUFpQixJQUFJO0FBQUEsUUFDNUI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxNQUFNLGFBQWEsSUFBSSx1QkFBdUI7QUFDOUMsT0FBSyxXQUFXLEtBQUs7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
