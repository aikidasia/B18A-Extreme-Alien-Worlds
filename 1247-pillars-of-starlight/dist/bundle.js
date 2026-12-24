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

  // ../tmp/pf-build-phaser-shim-V9Q3n4/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-V9Q3n4/phaser-global-shim.cjs"(exports, module) {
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

  // src/data/astronomyData.ts
  var FILTER_INFO = {
    hubble: {
      id: "hubble",
      shortLabel: "Hubble Visible",
      fullName: "Hubble Visible Light",
      wavelengthRange: "0.5 \u2013 0.9 \xB5m",
      telescope: "Hubble Space Telescope (WFC3)",
      accentColor: "#38bdf8",
      description: "Visible light bounces off dense cosmic dust, showing sculptural dark pillars with glowing ultraviolet-lit edges."
    },
    nircam: {
      id: "nircam",
      shortLabel: "JWST Near-IR",
      fullName: "JWST Near-Infrared (NIRCam)",
      wavelengthRange: "0.9 \u2013 4.4 \xB5m",
      telescope: "James Webb Space Telescope",
      accentColor: "#f5b841",
      description: "Longer near-infrared waves slip past tiny dust grains, unveiling hidden background stars and newborn protostars inside the tips."
    },
    miri: {
      id: "miri",
      shortLabel: "JWST Mid-IR",
      fullName: "JWST Mid-Infrared (MIRI)",
      wavelengthRange: "7.7 \u2013 15.0 \xB5m",
      telescope: "James Webb Space Telescope",
      accentColor: "#f47290",
      description: "Mid-infrared reveals the soft glow of cool cosmic dust filaments and pinpoints deeply buried baby star cores."
    }
  };
  var PROTOSTAR_HOTSPOTS = [
    {
      id: "egg_1_crown",
      name: "Pillar I Crown (EGG-1)",
      subtitle: "Evaporating Gaseous Globule",
      nx: 0.675,
      ny: 0.145,
      minYearsToReveal: 0,
      visibleInFilters: ["nircam", "miri"],
      obscuredHint: "Thick opaque dust blocks visible light here! Switch to JWST Near-IR or Mid-IR to peer inside this dense pillar crown.",
      densityLabel: "2.4 \xD7 10\u2075 molecules/cm\xB3",
      densityValue: 5.38,
      temperatureK: 1920,
      dominantMolecules: "H\u2082, CO, Ionized Fe II",
      wavelengthPeakUm: 2.12,
      jetAngleDeg: -38,
      jetColorHex: 16739146,
      discoverySummary: "A blazing newborn protostar inside an Evaporating Gaseous Globule, launching supersonic Herbig-Haro plasma jets!",
      educationalConceptId: "herbig_haro"
    },
    {
      id: "pillar_ii_spire",
      name: "Pillar II Crimson Spire",
      subtitle: "Active Protostellar Knot",
      nx: 0.728,
      ny: 0.415,
      minYearsToReveal: 0,
      visibleInFilters: ["nircam", "miri"],
      obscuredHint: "Dense molecular dust hides the core in visible light. Toggle JWST Near-IR to look straight through the curtain.",
      densityLabel: "1.8 \xD7 10\u2075 molecules/cm\xB3",
      densityValue: 5.25,
      temperatureK: 1640,
      dominantMolecules: "H\u2082, Silicate Dust, CO",
      wavelengthPeakUm: 3.35,
      jetAngleDeg: -22,
      jetColorHex: 16757575,
      discoverySummary: "Intense gravity has collapsed this pillar tip into a baby star firing luminous twin jets into the surrounding cloud."
    },
    {
      id: "pillar_i_ridge",
      name: "Pillar I Upper Ridge (HH-216)",
      subtitle: "Bipolar Outflow Source",
      nx: 0.515,
      ny: 0.335,
      minYearsToReveal: 0,
      visibleInFilters: ["nircam", "miri"],
      obscuredHint: "Opaque dust obscures this ridge in Hubble Visible. Use JWST Near-IR or Mid-IR to detect its warm protostar glow.",
      densityLabel: "1.3 \xD7 10\u2075 molecules/cm\xB3",
      densityValue: 5.11,
      temperatureK: 1480,
      dominantMolecules: "H\u2082, Water Vapor, CO",
      wavelengthPeakUm: 2.4,
      jetAngleDeg: -62,
      jetColorHex: 16743270,
      discoverySummary: "A high-velocity Herbig-Haro jet erupts from this compressed ridge, carving bright shock waves in the dark gas."
    },
    {
      id: "pillar_iii_spur",
      name: "Pillar III Outstretched Tip",
      subtitle: "Young Binary Protostar",
      nx: 0.715,
      ny: 0.655,
      minYearsToReveal: 0,
      visibleInFilters: ["nircam", "miri"],
      obscuredHint: "Switch to JWST Near-IR or Mid-IR to pierce this dark dust finger and measure the hot core inside.",
      densityLabel: "1.6 \xD7 10\u2075 molecules/cm\xB3",
      densityValue: 5.2,
      temperatureK: 1750,
      dominantMolecules: "H\u2082, PAH Dust, CO",
      wavelengthPeakUm: 4.05,
      jetAngleDeg: 18,
      jetColorHex: 16020150,
      discoverySummary: "Twin infant stars orbit inside this fingertip of gas, shooting opposing Herbig-Haro streams into open space."
    },
    {
      id: "pillar_ii_deep_miri",
      name: "Pillar II Deep Cocoon",
      subtitle: "Deeply Embedded Mid-IR Embryo",
      nx: 0.565,
      ny: 0.615,
      minYearsToReveal: 0,
      visibleInFilters: ["miri"],
      obscuredHint: "This protostar is buried too deep even for Near-IR! Switch to JWST Mid-IR (MIRI) to sense its warm dust glow.",
      densityLabel: "4.1 \xD7 10\u2075 molecules/cm\xB3",
      densityValue: 5.61,
      temperatureK: 920,
      dominantMolecules: "Cold Silicates, H\u2082, CH\u2083OH",
      wavelengthPeakUm: 11.3,
      jetAngleDeg: -48,
      jetColorHex: 16478597,
      discoverySummary: "Still wrapped in a thick blanket of cool dust, this very young protostar shines vividly in Mid-Infrared wavelengths.",
      educationalConceptId: "miri_dust"
    },
    {
      id: "pillar_i_eroded_knot",
      name: "Pillar I Eroded Core",
      subtitle: "Photoevaporation-Exposed Star",
      nx: 0.425,
      ny: 0.465,
      minYearsToReveal: 35e3,
      visibleInFilters: ["nircam", "miri"],
      obscuredHint: "Buried beneath dense outer gas! Advance Time-Lapse Evolution past 35,000 years so UV radiation strips away the outer cloud, then probe in IR.",
      densityLabel: "3.2 \xD7 10\u2075 molecules/cm\xB3",
      densityValue: 5.5,
      temperatureK: 2150,
      dominantMolecules: "Ionized H II, O III, H\u2082",
      wavelengthPeakUm: 1.87,
      jetAngleDeg: -75,
      jetColorHex: 3718648,
      discoverySummary: "Tens of thousands of years of fierce UV photoevaporation peeled back the pillar, exposing this fierce newborn star!"
    },
    {
      id: "lower_left_spire",
      name: "Lower-Left Base Spire",
      subtitle: "Late-Stage Emerging Knot",
      nx: 0.295,
      ny: 0.705,
      minYearsToReveal: 6e4,
      visibleInFilters: ["nircam", "miri"],
      obscuredHint: "Locked inside dense lower-pillar dust. Advance Time-Lapse past 60,000 years to erode the cloud and reveal this hidden protostar in IR.",
      densityLabel: "2.9 \xD7 10\u2075 molecules/cm\xB3",
      densityValue: 5.46,
      temperatureK: 1580,
      dominantMolecules: "H\u2082, CO, Ionized S II",
      wavelengthPeakUm: 3.6,
      jetAngleDeg: -52,
      jetColorHex: 16498468,
      discoverySummary: "Sculpted free after 60 millennia of UV erosion, this dense knot fires fresh Herbig-Haro sparks into the Eagle Nebula."
    }
  ];
  var CONCEPT_POPUPS = {
    infrared_light: {
      id: "infrared_light",
      title: "Peering Through Cosmic Dust",
      badge: "OPTICS & LIGHT",
      body: "Visible light has short waves that bounce off tiny dust grains, making the pillars look solid and dark. Longer infrared waves from the James Webb Space Telescope (JWST) slip right around dust grains\u2014turning opaque clouds translucent!",
      vocabTerm: "Infrared Light",
      vocabDef: "A kind of light with longer waves than human eyes can see. We feel it as warmth, and space telescopes use it to look inside dusty star nurseries."
    },
    herbig_haro: {
      id: "herbig_haro",
      title: "Protostar & Herbig-Haro Jets!",
      badge: "STAR BIRTH DISCOVERY",
      body: "You just spotted a newborn protostar! As swirling gas falls onto a baby star, powerful magnetic fields blast supersonic beams of glowing gas outward from its poles. When these jets slam into nearby dust, they light up as bright Herbig-Haro objects.",
      vocabTerm: "Herbig-Haro Object",
      vocabDef: "A glowing patch or jet of gas created when high-speed streams from a newborn star crash into surrounding nebula dust."
    },
    photoevaporation: {
      id: "photoevaporation",
      title: "Sculpted by UV Photoevaporation",
      badge: "NEBULA EVOLUTION",
      body: "Above the pillars sit giant, ultra-hot newborn O-stars. Their fierce ultraviolet light heats and strips away the outer layers of the gas clouds\u2014like ocean waves carving sea cliffs. Over 100,000 years, this erosion uncovers dense baby-star knots hidden inside.",
      vocabTerm: "Photoevaporation",
      vocabDef: "The process where intense ultraviolet light from hot nearby stars heats up a gas cloud and slowly blows its outer layers away into space."
    },
    miri_dust: {
      id: "miri_dust",
      title: "Mid-Infrared Dust Glow (MIRI)",
      badge: "MID-IR SPECTROSCOPY",
      body: "In Mid-Infrared light, background stars mostly vanish and the cool cosmic dust itself glows in dusty-rose and crimson. This lets astronomers map where the densest dust cocoons are hiding the very youngest baby stars.",
      vocabTerm: "Spectroscopy",
      vocabDef: "Splitting light into its wavelengths\u2014like a cosmic rainbow\u2014to measure a cloud\u2019s temperature, gas density, and chemical ingredients from light-years away."
    }
  };
  var GLOSSARY_ENTRIES = [
    {
      id: "molecular_cloud",
      term: "Molecular Cloud",
      pronunciation: "moh-LEK-yuh-ler klowd",
      category: "Nebula Physics",
      shortDef: "A huge, cold cloud of gas and dust in space where new stars are born.",
      detailedDef: "The Pillars of Creation are towering columns of cold hydrogen gas (H\u2082) and microscopic dust grains inside the Eagle Nebula, stretching about 4 to 5 light-years tall.",
      realWorldConnection: "Our own Sun and Solar System formed inside a similar molecular cloud about 4.6 billion years ago!"
    },
    {
      id: "infrared_light",
      term: "Infrared Light",
      pronunciation: "IN-fruh-red lyt",
      category: "Light & Telescopes",
      shortDef: "Light with longer wavelengths than visible light that can pass through cosmic dust.",
      detailedDef: "Because infrared waves are wider than tiny interstellar dust grains, JWST\u2019s NIRCam and MIRI cameras can see hidden stars and warm gas cores that Hubble\u2019s visible camera cannot.",
      realWorldConnection: "Firefighters use handheld infrared cameras in the exact same way\u2014to see warm shapes right through thick smoke."
    },
    {
      id: "photoevaporation",
      term: "Photoevaporation",
      pronunciation: "FOH-toh-ih-vap-uh-RAY-shun",
      category: "Nebula Physics",
      shortDef: "Intense starlight heating and eroding away a cloud of gas and dust.",
      detailedDef: "Fierce ultraviolet photons from nearby giant stars energize the surface of the pillars, boiling gas off into space while compressing dense tips where new stars can form.",
      realWorldConnection: "Just like sunlight evaporates a puddle on a hot sidewalk, UV starlight slowly evaporates entire light-year-long gas clouds."
    },
    {
      id: "o_star",
      term: "O-Type Giant Star",
      pronunciation: "OH-typ JY-unt star",
      category: "Star Birth",
      shortDef: "An extremely hot, massive, blue-white star that pours out fierce ultraviolet light.",
      detailedDef: "Located just above the top of the Pillars of Creation, a cluster of young O-stars shines tens of thousands of times brighter than our Sun, sculpting the nebula below.",
      realWorldConnection: "O-stars live fast and bright\u2014burning through their fuel in only a few million years compared to our Sun\u2019s 10-billion-year lifespan."
    },
    {
      id: "protostar",
      term: "Protostar",
      pronunciation: "PROH-toh-star",
      category: "Star Birth",
      shortDef: "A baby star still gathering gas and dust from its surrounding cloud.",
      detailedDef: "When a dense pocket of gas collapses under its own gravity, its center heats up to thousands of degrees Kelvin. Once it gets hot enough for nuclear fusion, it becomes a full-fledged star.",
      realWorldConnection: "Astronomers estimate the baby stars inside the Pillars of Creation are only a few hundred thousand years old\u2014cosmic infants!"
    },
    {
      id: "herbig_haro",
      term: "Herbig-Haro Object",
      pronunciation: "HUR-big HAH-roh",
      category: "Star Birth",
      shortDef: "Glowing jets of supersonic gas blasted outward by a newborn protostar.",
      detailedDef: "As a baby star spins and pulls in material, it shoots narrow twin beams of hot gas out into space at hundreds of kilometers per second, creating bright crimson and gold shock sparks.",
      realWorldConnection: "JWST spotted bright crimson Herbig-Haro waves right along the edges of the second and third Pillars of Creation."
    },
    {
      id: "egg",
      term: "EGG (Evaporating Gaseous Globule)",
      pronunciation: "ee-VAP-uh-ray-ting GAS-ee-us GLOB-yool",
      category: "Nebula Physics",
      shortDef: "A dense, egg-shaped knot of gas at a pillar tip that shields a forming star.",
      detailedDef: "Dense knots resist UV erosion longer than the lighter gas around them, emerging as tiny fingertip-like bumps along the edges of the pillars\u2014some hiding baby stars inside.",
      realWorldConnection: "Each EGG is roughly the size of our entire Solar System!"
    },
    {
      id: "spectroscopy",
      term: "Spectroscopy",
      pronunciation: "spek-TROS-kuh-pee",
      category: "Light & Telescopes",
      shortDef: "Analyzing the wavelengths of light to measure temperature, density, and chemistry.",
      detailedDef: "Every gas molecule\u2014like hydrogen (H\u2082) or carbon monoxide (CO)\u2014glows or absorbs light at signature wavelengths. Reading that spectrum reveals what a nebula is made of without ever visiting it.",
      realWorldConnection: "Real astronomers at NASA and ESA use spectrometers on Hubble and JWST to study distant galaxies and exoplanet atmospheres."
    }
  ];
  var TUTORIAL_STEPS = [
    {
      id: 0,
      title: "Step 1 of 3 \u2014 Peer Through the Dust",
      instruction: 'In Hubble Visible light, thick cosmic dust hides the baby stars inside the pillars. Click "JWST Near-IR" below (or press 2) to look through the dust!',
      hint: "Toggle the Wavelength Filter to JWST Near-IR"
    },
    {
      id: 1,
      title: "Step 2 of 3 \u2014 Deploy a Spectroscopy Probe",
      instruction: "Glowing protostar knots just appeared inside the pillar tips! Click or tap any pulsing golden ring on a pillar tip to scan its density, temperature, and trigger a Herbig-Haro Jet Spark.",
      hint: "Tap a glowing pillar tip to probe for a protostar"
    },
    {
      id: 2,
      title: "Step 3 of 3 \u2014 Time-Lapse Evolution",
      instruction: "Giant O-stars above blast the pillars with ultraviolet light. Press Play or drag the Time-Lapse slider past 35,000 years to watch photoevaporation erode the dust and uncover deeply buried stars!",
      hint: "Advance Time-Lapse Evolution to watch UV erosion"
    }
  ];

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/events.ts
  var gameEvents = new eventemitter3_default();

  // src/scenes/NebulaScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var WORLD_W = 1920;
  var WORLD_H = 1080;
  var NebulaScene = class extends import_phaser.default.Scene {
    layerHubble;
    layerNircam;
    layerMiri;
    erosionVeil;
    uvBeams = [];
    stars = [];
    wisps = [];
    hotspots = /* @__PURE__ */ new Map();
    probeContainer;
    // Simulation state
    activeFilter = "hubble";
    filterWeights = {
      hubble: 1,
      nircam: 0,
      miri: 0
    };
    yearsElapsed = 0;
    timeLapsePlaying = false;
    discoveredIds = /* @__PURE__ */ new Set();
    score = 0;
    isPlaying = false;
    isPaused = false;
    simTime = 0;
    // Educational progression state
    shownConcepts = /* @__PURE__ */ new Set();
    tutorialStep = 0;
    tutorialCompleted = false;
    // Camera pan state for narrow/portrait viewports
    panOffsetX = 0;
    panOffsetY = 0;
    maxPanX = 0;
    maxPanY = 0;
    isDragging = false;
    dragMoved = false;
    dragStartX = 0;
    dragStartY = 0;
    dragStartPanX = 0;
    dragStartPanY = 0;
    coverScale = 1;
    worldOriginX = 0;
    worldOriginY = 0;
    boundResize;
    constructor() {
      super({ key: "NebulaScene" });
    }
    preload() {
      this.load.image("pillars_hubble", "assets/backgrounds/pillars_hubble.png");
      this.load.image("pillars_nircam", "assets/backgrounds/pillars_nircam.png");
      this.load.image("pillars_miri", "assets/backgrounds/pillars_miri.png");
    }
    create() {
      this.activeFilter = "hubble";
      this.filterWeights = { hubble: 1, nircam: 0, miri: 0 };
      this.yearsElapsed = 0;
      this.timeLapsePlaying = false;
      this.discoveredIds = /* @__PURE__ */ new Set();
      this.score = 0;
      this.isPlaying = false;
      this.isPaused = false;
      this.simTime = 0;
      this.shownConcepts = /* @__PURE__ */ new Set();
      this.tutorialStep = 0;
      this.tutorialCompleted = false;
      this.panOffsetX = 0;
      this.panOffsetY = 0;
      this.uvBeams = [];
      this.stars = [];
      this.wisps = [];
      this.hotspots = /* @__PURE__ */ new Map();
      this.createProceduralTextures();
      this.buildNebulaLayers();
      this.buildUVBeams();
      this.buildStarfield();
      this.buildPhotoevaporationWisps();
      this.buildHotspots();
      this.probeContainer = this.add.container(0, 0).setDepth(30);
      this.setupInput();
      this.setupEventListeners();
      this.updateLayout(this.scale.width, this.scale.height);
      this.boundResize = (gameSize) => {
        this.updateLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.boundResize);
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        if (this.boundResize) {
          this.scale.off("resize", this.boundResize);
        }
        this.removeEventListeners();
      });
      gameEvents.emit("scene:ready");
    }
    createProceduralTextures() {
      if (!this.textures.exists("soft_glow")) {
        const c = this.textures.createCanvas("soft_glow", 128, 128);
        if (c) {
          const ctx = c.getContext();
          const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
          g.addColorStop(0, "rgba(255,255,255,1)");
          g.addColorStop(0.25, "rgba(255,244,210,0.65)");
          g.addColorStop(0.6, "rgba(255,180,90,0.18)");
          g.addColorStop(1, "rgba(255,180,90,0)");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, 128, 128);
          c.refresh();
        }
      }
      if (!this.textures.exists("jet_beam")) {
        const c = this.textures.createCanvas("jet_beam", 256, 32);
        if (c) {
          const ctx = c.getContext();
          const g = ctx.createLinearGradient(0, 16, 256, 16);
          g.addColorStop(0, "rgba(255,255,245,0.95)");
          g.addColorStop(0.22, "rgba(255,195,110,0.85)");
          g.addColorStop(0.6, "rgba(244,114,144,0.45)");
          g.addColorStop(1, "rgba(244,114,144,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(0, 13);
          ctx.lineTo(256, 4);
          ctx.lineTo(256, 28);
          ctx.lineTo(0, 19);
          ctx.closePath();
          ctx.fill();
          c.refresh();
        }
      }
      if (!this.textures.exists("uv_shaft")) {
        const c = this.textures.createCanvas("uv_shaft", 160, 512);
        if (c) {
          const ctx = c.getContext();
          const g = ctx.createLinearGradient(80, 0, 80, 512);
          g.addColorStop(0, "rgba(147,215,255,0.52)");
          g.addColorStop(0.45, "rgba(56,189,248,0.18)");
          g.addColorStop(1, "rgba(56,189,248,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(42, 0);
          ctx.lineTo(118, 0);
          ctx.lineTo(160, 512);
          ctx.lineTo(0, 512);
          ctx.closePath();
          ctx.fill();
          c.refresh();
        }
      }
    }
    buildNebulaLayers() {
      this.layerHubble = this.add.image(0, 0, "pillars_hubble").setOrigin(0, 0).setDepth(1);
      this.layerNircam = this.add.image(0, 0, "pillars_nircam").setOrigin(0, 0).setDepth(2).setAlpha(0);
      this.layerMiri = this.add.image(0, 0, "pillars_miri").setOrigin(0, 0).setDepth(3).setAlpha(0);
      this.erosionVeil = this.add.graphics().setDepth(4);
    }
    buildUVBeams() {
      const beamConfigs = [
        { nx: 0.44, angle: 16, width: 1.5 },
        { nx: 0.56, angle: 12, width: 1.9 },
        { nx: 0.69, angle: 8, width: 1.6 },
        { nx: 0.34, angle: 21, width: 1.2 }
      ];
      for (const cfg of beamConfigs) {
        const beam = this.add.image(0, 0, "uv_shaft").setOrigin(0.5, 0).setDepth(5).setBlendMode(import_phaser.default.BlendModes.ADD).setAngle(cfg.angle).setAlpha(0.14);
        beam.setData("cfg", cfg);
        this.uvBeams.push(beam);
      }
    }
    buildStarfield() {
      const count = 48;
      for (let i = 0; i < count; i++) {
        const seed = (i + 1) * 9301 + 49297;
        const nx = seed % 1e3 / 1e3 * 0.96 + 0.02;
        const ny = seed * 7 % 1e3 / 1e3 * 0.92 + 0.04;
        const sprite = this.add.image(0, 0, "soft_glow").setDepth(6).setBlendMode(import_phaser.default.BlendModes.ADD).setScale(0.08 + i % 5 * 0.035);
        const tint = i % 3 === 0 ? 16708551 : i % 3 === 1 ? 12248829 : 16622767;
        sprite.setTint(tint);
        this.stars.push({
          sprite,
          nx,
          ny,
          baseAlpha: 0.25 + i % 4 * 0.14,
          speed: 1.1 + i % 6 * 0.38,
          phase: i * 1.13,
          irBoost: i % 2 === 0 ? 1.45 : 0.9
        });
      }
    }
    buildPhotoevaporationWisps() {
      const rimPoints = [
        { nx: 0.66, ny: 0.14 },
        { nx: 0.61, ny: 0.19 },
        { nx: 0.52, ny: 0.31 },
        { nx: 0.44, ny: 0.39 },
        { nx: 0.72, ny: 0.41 },
        { nx: 0.66, ny: 0.48 },
        { nx: 0.71, ny: 0.64 },
        { nx: 0.3, ny: 0.69 }
      ];
      for (let i = 0; i < 24; i++) {
        const origin = rimPoints[i % rimPoints.length];
        const sprite = this.add.image(0, 0, "soft_glow").setDepth(7).setBlendMode(import_phaser.default.BlendModes.ADD).setTint(i % 2 === 0 ? 8246268 : 16639626).setAlpha(0);
        this.wisps.push({
          sprite,
          baseNx: origin.nx + (i % 3 - 1) * 0.015,
          baseNy: origin.ny + (i % 5 - 2) * 8e-3,
          vx: -4e-3 - i % 4 * 2e-3,
          vy: -0.014 - i % 5 * 4e-3,
          life: i / 24 * 4.5,
          maxLife: 4.5,
          scale: 0.22 + i % 4 * 0.09
        });
      }
    }
    buildHotspots() {
      for (let idx = 0; idx < PROTOSTAR_HOTSPOTS.length; idx++) {
        const cfg = PROTOSTAR_HOTSPOTS[idx];
        const container = this.add.container(0, 0).setDepth(14);
        const jetGroup = this.add.container(0, 0).setAlpha(0);
        const jetBeamA = this.add.image(0, 0, "jet_beam").setOrigin(0, 0.5).setBlendMode(import_phaser.default.BlendModes.ADD).setTint(cfg.jetColorHex).setAngle(cfg.jetAngleDeg).setScale(0.55, 0.6);
        const jetBeamB = this.add.image(0, 0, "jet_beam").setOrigin(0, 0.5).setBlendMode(import_phaser.default.BlendModes.ADD).setTint(cfg.jetColorHex).setAngle(cfg.jetAngleDeg + 180).setScale(0.55, 0.6);
        jetGroup.add([jetBeamA, jetBeamB]);
        const outerRing = this.add.circle(0, 0, 22, cfg.jetColorHex, 0.08);
        outerRing.setStrokeStyle(2, cfg.jetColorHex, 0.85);
        const innerCore = this.add.image(0, 0, "soft_glow").setBlendMode(import_phaser.default.BlendModes.ADD).setTint(cfg.jetColorHex).setScale(0.32);
        container.add([jetGroup, outerRing, innerCore]);
        this.hotspots.set(cfg.id, {
          config: cfg,
          container,
          outerRing,
          innerCore,
          jetGroup,
          jetBeamA,
          jetBeamB,
          pulsePhase: idx * 0.9,
          unveiledNotified: cfg.minYearsToReveal === 0
        });
      }
    }
    setupInput() {
      this.input.on("pointerdown", (pointer) => {
        if (!this.isPlaying || this.isPaused) return;
        this.isDragging = true;
        this.dragMoved = false;
        this.dragStartX = pointer.x;
        this.dragStartY = pointer.y;
        this.dragStartPanX = this.panOffsetX;
        this.dragStartPanY = this.panOffsetY;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isDragging || !this.isPlaying || this.isPaused) return;
        const dx = pointer.x - this.dragStartX;
        const dy = pointer.y - this.dragStartY;
        if (Math.hypot(dx, dy) > 8) {
          this.dragMoved = true;
        }
        if (this.dragMoved && (this.maxPanX > 2 || this.maxPanY > 2)) {
          this.panOffsetX = import_phaser.default.Math.Clamp(
            this.dragStartPanX + dx,
            -this.maxPanX,
            this.maxPanX
          );
          this.panOffsetY = import_phaser.default.Math.Clamp(
            this.dragStartPanY + dy,
            -this.maxPanY,
            this.maxPanY
          );
          this.positionWorldObjects();
        }
      });
      this.input.on("pointerup", (pointer) => {
        if (!this.isDragging) return;
        this.isDragging = false;
        if (!this.isPlaying || this.isPaused) return;
        if (!this.dragMoved) {
          this.handleCanvasProbe(pointer.x, pointer.y);
        }
      });
      this.input.keyboard?.on("keydown-ONE", () => {
        if (this.isPlaying) this.setFilter("hubble");
      });
      this.input.keyboard?.on("keydown-TWO", () => {
        if (this.isPlaying) this.setFilter("nircam");
      });
      this.input.keyboard?.on("keydown-THREE", () => {
        if (this.isPlaying) this.setFilter("miri");
      });
      this.input.keyboard?.on("keydown-SPACE", () => {
        if (this.isPlaying) this.setTimeLapsePlaying(!this.timeLapsePlaying);
      });
    }
    onFilterRequest = (filter) => {
      this.setFilter(filter);
    };
    onTimeLapseSet = (years) => {
      this.setYearsElapsed(years);
    };
    onTimeLapseToggle = (playing) => {
      this.setTimeLapsePlaying(playing);
    };
    onGameStart = () => {
      this.isPlaying = true;
      gameEvents.emit("tutorial:update", this.tutorialStep, this.tutorialCompleted);
      gameEvents.emit("filter:changed", this.activeFilter);
      gameEvents.emit("timelapse:updated", this.yearsElapsed, this.timeLapsePlaying);
    };
    onGameRestart = () => {
      this.scene.restart();
    };
    setupEventListeners() {
      gameEvents.on("filter:request", this.onFilterRequest);
      gameEvents.on("timelapse:set", this.onTimeLapseSet);
      gameEvents.on("timelapse:toggle", this.onTimeLapseToggle);
      gameEvents.on("game:start", this.onGameStart);
      gameEvents.on("game:restart", this.onGameRestart);
    }
    removeEventListeners() {
      gameEvents.off("filter:request", this.onFilterRequest);
      gameEvents.off("timelapse:set", this.onTimeLapseSet);
      gameEvents.off("timelapse:toggle", this.onTimeLapseToggle);
      gameEvents.off("game:start", this.onGameStart);
      gameEvents.off("game:restart", this.onGameRestart);
    }
    updateLayout(width, height) {
      const scaleX = width / WORLD_W;
      const scaleY = height / WORLD_H;
      this.coverScale = Math.max(scaleX, scaleY);
      const renderedW = WORLD_W * this.coverScale;
      const renderedH = WORLD_H * this.coverScale;
      this.maxPanX = Math.max(0, (renderedW - width) * 0.5);
      this.maxPanY = Math.max(0, (renderedH - height) * 0.5);
      if (width < height && this.panOffsetX === 0) {
        const targetBias = -0.04 * renderedW;
        this.panOffsetX = import_phaser.default.Math.Clamp(targetBias, -this.maxPanX, this.maxPanX);
      } else {
        this.panOffsetX = import_phaser.default.Math.Clamp(this.panOffsetX, -this.maxPanX, this.maxPanX);
        this.panOffsetY = import_phaser.default.Math.Clamp(this.panOffsetY, -this.maxPanY, this.maxPanY);
      }
      this.positionWorldObjects();
    }
    positionWorldObjects() {
      const width = this.scale.width;
      const height = this.scale.height;
      const renderedW = WORLD_W * this.coverScale;
      const renderedH = WORLD_H * this.coverScale;
      const erosionFrac = this.yearsElapsed / 1e5;
      const erosionShiftY = erosionFrac * 18 * this.coverScale;
      this.worldOriginX = (width - renderedW) * 0.5 + this.panOffsetX;
      this.worldOriginY = (height - renderedH) * 0.5 + this.panOffsetY + erosionShiftY;
      for (const layer of [this.layerHubble, this.layerNircam, this.layerMiri]) {
        layer.setPosition(this.worldOriginX, this.worldOriginY);
        layer.setScale(this.coverScale);
      }
      for (const beam of this.uvBeams) {
        const cfg = beam.getData("cfg");
        beam.setPosition(this.worldOriginX + cfg.nx * renderedW, Math.min(0, this.worldOriginY - 20));
        beam.setScale(cfg.width * this.coverScale, height / 440 * 1.15);
      }
      for (const s of this.stars) {
        s.sprite.setPosition(
          this.worldOriginX + s.nx * renderedW,
          this.worldOriginY + s.ny * renderedH
        );
      }
      for (const hs of this.hotspots.values()) {
        const pos = this.normToScreen(hs.config.nx, hs.config.ny);
        hs.container.setPosition(pos.x, pos.y);
      }
    }
    normToScreen(nx, ny) {
      return {
        x: this.worldOriginX + nx * WORLD_W * this.coverScale,
        y: this.worldOriginY + ny * WORLD_H * this.coverScale
      };
    }
    screenToNorm(x, y) {
      return {
        nx: (x - this.worldOriginX) / (WORLD_W * this.coverScale),
        ny: (y - this.worldOriginY) / (WORLD_H * this.coverScale)
      };
    }
    setFilter(filter) {
      if (this.activeFilter === filter) return;
      this.activeFilter = filter;
      gameEvents.emit("sfx:play", "filter_switch");
      gameEvents.emit("filter:changed", filter);
      if (this.tutorialStep === 0 && (filter === "nircam" || filter === "miri")) {
        this.tutorialStep = 1;
        gameEvents.emit("tutorial:update", this.tutorialStep, this.tutorialCompleted);
      }
      if (filter === "nircam") {
        this.triggerConceptOnce("infrared_light");
      } else if (filter === "miri") {
        this.triggerConceptOnce("miri_dust");
      }
    }
    setYearsElapsed(years) {
      const clamped = import_phaser.default.Math.Clamp(Math.round(years), 0, 1e5);
      if (clamped === this.yearsElapsed) return;
      const prev = this.yearsElapsed;
      this.yearsElapsed = clamped;
      this.positionWorldObjects();
      gameEvents.emit("timelapse:updated", this.yearsElapsed, this.timeLapsePlaying);
      if (clamped >= 15e3 && prev < 15e3) {
        this.triggerConceptOnce("photoevaporation");
      }
      if (this.tutorialStep === 2 && clamped >= 3e4) {
        this.tutorialCompleted = true;
        gameEvents.emit("tutorial:update", this.tutorialStep, true);
      }
      for (const hs of this.hotspots.values()) {
        if (!hs.unveiledNotified && hs.config.minYearsToReveal > 0 && this.yearsElapsed >= hs.config.minYearsToReveal) {
          hs.unveiledNotified = true;
          gameEvents.emit("sfx:play", "knot_reveal");
          gameEvents.emit("knot:unveiled", hs.config.name);
          this.spawnUnveilBurst(hs.config.nx, hs.config.ny, hs.config.jetColorHex);
        }
      }
    }
    setTimeLapsePlaying(playing) {
      if (playing && this.yearsElapsed >= 1e5) {
        this.yearsElapsed = 0;
      }
      this.timeLapsePlaying = playing;
      gameEvents.emit("sfx:play", "ui_click");
      gameEvents.emit("timelapse:updated", this.yearsElapsed, this.timeLapsePlaying);
      if (playing) {
        this.triggerConceptOnce("photoevaporation");
      }
    }
    triggerConceptOnce(id) {
      if (this.shownConcepts.has(id)) return;
      const popup = CONCEPT_POPUPS[id];
      if (!popup) return;
      this.shownConcepts.add(id);
      gameEvents.emit("concept:trigger", popup);
    }
    probeHotspotById(id) {
      const hs = this.hotspots.get(id);
      if (!hs) return;
      const pos = this.normToScreen(hs.config.nx, hs.config.ny);
      this.executeProbe(pos.x, pos.y, hs);
    }
    handleCanvasProbe(screenX, screenY) {
      let closest = null;
      let closestDist = 52;
      for (const hs of this.hotspots.values()) {
        const pos = this.normToScreen(hs.config.nx, hs.config.ny);
        const d = import_phaser.default.Math.Distance.Between(screenX, screenY, pos.x, pos.y);
        if (d < closestDist) {
          closestDist = d;
          closest = hs;
        }
      }
      this.executeProbe(screenX, screenY, closest);
    }
    executeProbe(screenX, screenY, hotspot) {
      this.spawnProbeReticle(screenX, screenY);
      if (hotspot) {
        const cfg = hotspot.config;
        const exposedByTime = this.yearsElapsed >= cfg.minYearsToReveal;
        const visibleInFilter = cfg.visibleInFilters.includes(this.activeFilter);
        if (exposedByTime && visibleInFilter) {
          const isNew = !this.discoveredIds.has(cfg.id);
          if (isNew) {
            this.discoveredIds.add(cfg.id);
            this.score += 150;
            gameEvents.emit("sfx:play", "jet_chime");
            gameEvents.emit(
              "protostar:discovered",
              cfg.id,
              this.discoveredIds.size,
              PROTOSTAR_HOTSPOTS.length
            );
            if (this.tutorialStep === 1) {
              this.tutorialStep = 2;
              gameEvents.emit("tutorial:update", this.tutorialStep, this.tutorialCompleted);
            }
            const conceptId = cfg.educationalConceptId ?? (this.discoveredIds.size === 1 ? "herbig_haro" : void 0);
            if (conceptId) {
              this.time.delayedCall(1150, () => {
                this.triggerConceptOnce(conceptId);
              });
            }
            if (this.discoveredIds.size === PROTOSTAR_HOTSPOTS.length) {
              this.time.delayedCall(900, () => {
                gameEvents.emit("mission:complete", this.score);
              });
            }
          } else {
            gameEvents.emit("sfx:play", "probe_scan");
          }
          this.triggerJetSpark(hotspot);
          const reading3 = {
            siteName: cfg.name,
            isProtostar: true,
            isNewDiscovery: isNew,
            isObscured: false,
            densityLabel: cfg.densityLabel,
            temperatureK: cfg.temperatureK,
            dominantMolecules: cfg.dominantMolecules,
            wavelengthPeakUm: cfg.wavelengthPeakUm,
            statusText: isNew ? "NEW PROTOSTAR DISCOVERED \u2014 HERBIG-HARO JET!" : "CATALOGED PROTOSTAR \u2014 HERBIG-HARO ACTIVE",
            noteText: cfg.discoverySummary,
            filterUsed: this.activeFilter,
            yearsElapsed: this.yearsElapsed
          };
          gameEvents.emit("probe:reading", reading3);
          return;
        }
        gameEvents.emit("sfx:play", "probe_scan");
        const reading2 = {
          siteName: `${cfg.name} (Dense Tip)`,
          isProtostar: false,
          isNewDiscovery: false,
          isObscured: true,
          densityLabel: "9.5 \xD7 10\u2074 molecules/cm\xB3",
          temperatureK: 32,
          dominantMolecules: "Cold H\u2082, Opaque Silicate Dust",
          wavelengthPeakUm: this.activeFilter === "hubble" ? 0.65 : 2.1,
          statusText: exposedByTime ? "OBSCURED BY DUST CURTAIN" : "BURIED DEEP INSIDE PILLAR",
          noteText: cfg.obscuredHint,
          filterUsed: this.activeFilter,
          yearsElapsed: this.yearsElapsed
        };
        gameEvents.emit("probe:reading", reading2);
        return;
      }
      gameEvents.emit("sfx:play", "probe_scan");
      const norm = this.screenToNorm(screenX, screenY);
      const inPillarRegion = norm.nx > 0.18 && norm.nx < 0.78 && norm.ny > 0.12 && norm.ny < 0.92 && norm.nx + norm.ny > 0.68;
      const reading = inPillarRegion ? {
        siteName: "Molecular Pillar Dust Column",
        isProtostar: false,
        isNewDiscovery: false,
        isObscured: false,
        densityLabel: "4.2 \xD7 10\u2074 molecules/cm\xB3",
        temperatureK: 24 + Math.round(this.yearsElapsed / 1e5 * 18),
        dominantMolecules: "Cold H\u2082, CO, Carbonaceous Dust",
        wavelengthPeakUm: this.activeFilter === "miri" ? 11.3 : this.activeFilter === "nircam" ? 2.8 : 0.67,
        statusText: "COLD MOLECULAR GAS \u2014 NO JET HERE",
        noteText: this.activeFilter === "hubble" ? "This cold dust column blocks visible light. Switch to JWST Near-IR or Mid-IR and probe the glowing pillar tips!" : "Dense hydrogen and dust fill the pillar body. Look for pulsing glowing rings at the dense tips to find newborn protostars.",
        filterUsed: this.activeFilter,
        yearsElapsed: this.yearsElapsed
      } : {
        siteName: "Ionized Interstellar Space",
        isProtostar: false,
        isNewDiscovery: false,
        isObscured: false,
        densityLabel: "1.8 \xD7 10\xB2 ions/cm\xB3",
        temperatureK: 8400,
        dominantMolecules: "Ionized Hydrogen (H II), O III",
        wavelengthPeakUm: 0.5,
        statusText: "UV-HEATED NEBULA CAVITY",
        noteText: "Fierce ultraviolet light from newborn giant O-stars above superheats this thin gas to over 8,000 K while carving away the pillars below.",
        filterUsed: this.activeFilter,
        yearsElapsed: this.yearsElapsed
      };
      gameEvents.emit("probe:reading", reading);
    }
    spawnProbeReticle(x, y) {
      const ring = this.add.circle(x, y, 8, 16103489, 0.15).setDepth(30);
      ring.setStrokeStyle(2, 16639626, 0.95);
      const cross = this.add.graphics().setDepth(30);
      cross.lineStyle(1.5, 3718648, 0.9);
      cross.lineBetween(x - 18, y, x - 7, y);
      cross.lineBetween(x + 7, y, x + 18, y);
      cross.lineBetween(x, y - 18, x, y - 7);
      cross.lineBetween(x, y + 7, x, y + 18);
      this.tweens.add({
        targets: ring,
        scale: 3.1,
        alpha: 0,
        duration: 620,
        ease: "Cubic.Out",
        onComplete: () => ring.destroy()
      });
      this.tweens.add({
        targets: cross,
        alpha: 0,
        duration: 520,
        ease: "Quad.Out",
        onComplete: () => cross.destroy()
      });
    }
    triggerJetSpark(hs) {
      const pos = this.normToScreen(hs.config.nx, hs.config.ny);
      const angleRad = import_phaser.default.Math.DegToRad(hs.config.jetAngleDeg);
      const color = hs.config.jetColorHex;
      const flash = this.add.image(pos.x, pos.y, "soft_glow").setDepth(28).setBlendMode(import_phaser.default.BlendModes.ADD).setTint(16777215).setScale(0.2);
      this.tweens.add({
        targets: flash,
        scale: 1.5,
        alpha: 0,
        duration: 680,
        ease: "Cubic.Out",
        onComplete: () => flash.destroy()
      });
      for (const dir of [1, -1]) {
        const beam = this.add.image(pos.x, pos.y, "jet_beam").setOrigin(0, 0.5).setDepth(27).setBlendMode(import_phaser.default.BlendModes.ADD).setTint(color).setAngle(hs.config.jetAngleDeg + (dir === -1 ? 180 : 0)).setScale(0.08, 0.9);
        this.tweens.add({
          targets: beam,
          scaleX: 1.25,
          scaleY: 0.35,
          alpha: 0,
          duration: 1150,
          ease: "Expo.Out",
          onComplete: () => beam.destroy()
        });
        for (let i = 0; i < 10; i++) {
          const spread = (Math.random() - 0.5) * 0.22;
          const a = angleRad + (dir === -1 ? Math.PI : 0) + spread;
          const dist = 55 + Math.random() * 145;
          const spark = this.add.image(pos.x, pos.y, "soft_glow").setDepth(29).setBlendMode(import_phaser.default.BlendModes.ADD).setTint(i % 2 === 0 ? 16776171 : color).setScale(0.09 + Math.random() * 0.14);
          this.tweens.add({
            targets: spark,
            x: pos.x + Math.cos(a) * dist,
            y: pos.y + Math.sin(a) * dist,
            scale: 0.02,
            alpha: 0,
            duration: 650 + Math.random() * 600,
            ease: "Cubic.Out",
            onComplete: () => spark.destroy()
          });
        }
      }
    }
    spawnUnveilBurst(nx, ny, color) {
      const pos = this.normToScreen(nx, ny);
      const ring = this.add.circle(pos.x, pos.y, 12, color, 0.12).setDepth(26);
      ring.setStrokeStyle(2.5, 16708551, 0.95);
      this.tweens.add({
        targets: ring,
        scale: 4.2,
        alpha: 0,
        duration: 950,
        ease: "Cubic.Out",
        onComplete: () => ring.destroy()
      });
    }
    stepSim(dtSec) {
      if (this.isPaused) return;
      this.simTime += dtSec;
      const lerpRate = Math.min(1, dtSec * 5.2);
      for (const key of ["hubble", "nircam", "miri"]) {
        const target = this.activeFilter === key ? 1 : 0;
        this.filterWeights[key] += (target - this.filterWeights[key]) * lerpRate;
      }
      this.layerHubble.setAlpha(1);
      this.layerNircam.setAlpha(this.filterWeights.nircam);
      this.layerMiri.setAlpha(this.filterWeights.miri);
      if (this.timeLapsePlaying && this.isPlaying) {
        const nextYears = this.yearsElapsed + dtSec * 8200;
        if (nextYears >= 1e5) {
          this.setYearsElapsed(1e5);
          this.timeLapsePlaying = false;
          gameEvents.emit("timelapse:updated", this.yearsElapsed, false);
        } else {
          this.setYearsElapsed(nextYears);
        }
      }
      const erosionFrac = this.yearsElapsed / 1e5;
      for (let i = 0; i < this.uvBeams.length; i++) {
        const beam = this.uvBeams[i];
        const pulse = 0.5 + 0.5 * Math.sin(this.simTime * (0.9 + i * 0.2) + i * 1.4);
        const baseAlpha = 0.08 + erosionFrac * 0.16;
        const filterMult = this.activeFilter === "miri" ? 0.55 : 1;
        beam.setAlpha((baseAlpha + pulse * 0.08) * filterMult);
      }
      this.erosionVeil.clear();
      if (erosionFrac > 0.02) {
        const rimColor = this.activeFilter === "miri" ? 16020112 : 8246268;
        this.erosionVeil.fillStyle(rimColor, erosionFrac * 0.08);
        this.erosionVeil.fillRect(0, 0, this.scale.width, this.scale.height * 0.42);
      }
      const starFilterMult = this.filterWeights.hubble * 0.85 + this.filterWeights.nircam * 1.35 + this.filterWeights.miri * 0.45;
      for (const s of this.stars) {
        const tw = 0.45 + 0.55 * Math.sin(this.simTime * s.speed + s.phase);
        s.sprite.setAlpha(Math.min(1, s.baseAlpha * tw * starFilterMult * s.irBoost));
      }
      const renderedW = WORLD_W * this.coverScale;
      const renderedH = WORLD_H * this.coverScale;
      const wispSpeedMult = 0.7 + erosionFrac * 1.8;
      for (const w of this.wisps) {
        w.life += dtSec * wispSpeedMult;
        if (w.life >= w.maxLife) {
          w.life = 0;
        }
        const p = w.life / w.maxLife;
        const nx = w.baseNx + w.vx * w.life;
        const ny = w.baseNy + w.vy * w.life;
        w.sprite.setPosition(
          this.worldOriginX + nx * renderedW,
          this.worldOriginY + ny * renderedH
        );
        const fade = Math.sin(p * Math.PI);
        w.sprite.setAlpha(fade * (0.14 + erosionFrac * 0.24));
        w.sprite.setScale(w.scale * (0.7 + p * 0.9) * this.coverScale);
      }
      for (const hs of this.hotspots.values()) {
        const cfg = hs.config;
        const exposedByTime = this.yearsElapsed >= cfg.minYearsToReveal;
        const visibleInFilter = cfg.visibleInFilters.includes(this.activeFilter);
        const discovered = this.discoveredIds.has(cfg.id);
        const pulse = 0.5 + 0.5 * Math.sin(this.simTime * 3.1 + hs.pulsePhase);
        if (discovered) {
          hs.container.setAlpha(1);
          hs.outerRing.setStrokeStyle(2, 16708551, 0.75);
          hs.outerRing.setScale(0.75 + pulse * 0.14);
          hs.innerCore.setScale(0.38 + pulse * 0.12);
          hs.jetGroup.setAlpha(0.72 + pulse * 0.25);
          const jetLen = 0.52 + pulse * 0.14;
          hs.jetBeamA.setScale(jetLen, 0.52);
          hs.jetBeamB.setScale(jetLen, 0.52);
        } else if (exposedByTime && visibleInFilter) {
          hs.container.setAlpha(this.isPlaying ? 0.95 : 0.45);
          hs.outerRing.setStrokeStyle(2.2, cfg.jetColorHex, 0.65 + pulse * 0.35);
          hs.outerRing.setScale(0.85 + pulse * 0.35);
          hs.innerCore.setScale(0.28 + pulse * 0.16);
          hs.jetGroup.setAlpha(0);
        } else if (exposedByTime && this.activeFilter === "hubble") {
          hs.container.setAlpha(this.isPlaying ? 0.28 : 0);
          hs.outerRing.setStrokeStyle(1.5, 9741240, 0.55);
          hs.outerRing.setScale(0.8 + pulse * 0.1);
          hs.innerCore.setScale(0.14);
          hs.jetGroup.setAlpha(0);
        } else {
          hs.container.setAlpha(0);
        }
      }
    }
    update(_time, delta) {
      const dtSec = Math.min(delta / 1e3, 0.05);
      this.stepSim(dtSec);
    }
  };

  // src/ui/ObservatoryUI.ts
  var ObservatoryUI = class {
    titleOverlay;
    startBtn;
    uiLayer;
    hudProtostars;
    hudFilterName;
    hudFilterDot;
    glossaryBtn;
    muteBtn;
    tutorialBanner;
    tutorialTitle;
    tutorialText;
    tutorialSkipBtn;
    toastBanner;
    // Telemetry card
    telemetryCard;
    telSiteName;
    telStatus;
    telDensity;
    telTemp;
    telMolecules;
    telNote;
    telCloseBtn;
    oscCanvas;
    oscCtx;
    oscRafId = 0;
    oscReading = null;
    oscPhase = 0;
    // Bottom console
    filterButtons;
    timelapsePlayBtn;
    timelapseSlider;
    timelapseYearsLabel;
    // Modals
    conceptModal;
    conceptBadge;
    conceptTitle;
    conceptBody;
    conceptVocabTerm;
    conceptVocabDef;
    conceptOkBtn;
    glossaryModal;
    glossaryList;
    glossaryCloseBtn;
    completeModal;
    completeScoreText;
    completeContinueBtn;
    completeRestartBtn;
    tutorialDismissed = false;
    toastTimer = 0;
    isCoarsePointer = false;
    onMuteToggle;
    constructor(onMuteToggle) {
      this.onMuteToggle = onMuteToggle;
      this.isCoarsePointer = window.matchMedia?.("(pointer: coarse)")?.matches ?? false;
      this.titleOverlay = document.getElementById("title-overlay");
      this.startBtn = document.getElementById("start-btn");
      this.uiLayer = document.getElementById("ui-layer");
      this.hudProtostars = document.getElementById("hud-protostars");
      this.hudFilterName = document.getElementById("hud-filter-name");
      this.hudFilterDot = document.getElementById("hud-filter-dot");
      this.glossaryBtn = document.getElementById("glossary-btn");
      this.muteBtn = document.getElementById("mute-btn");
      this.tutorialBanner = document.getElementById("tutorial-banner");
      this.tutorialTitle = document.getElementById("tutorial-title");
      this.tutorialText = document.getElementById("tutorial-text");
      this.tutorialSkipBtn = document.getElementById("tutorial-skip-btn");
      this.toastBanner = document.getElementById("toast-banner");
      this.telemetryCard = document.getElementById("telemetry-card");
      this.telSiteName = document.getElementById("tel-site-name");
      this.telStatus = document.getElementById("tel-status");
      this.telDensity = document.getElementById("tel-density");
      this.telTemp = document.getElementById("tel-temp");
      this.telMolecules = document.getElementById("tel-molecules");
      this.telNote = document.getElementById("tel-note");
      this.telCloseBtn = document.getElementById("tel-close-btn");
      this.oscCanvas = document.getElementById("oscilloscope-canvas");
      this.oscCtx = this.oscCanvas.getContext("2d");
      this.filterButtons = document.querySelectorAll(".filter-btn");
      this.timelapsePlayBtn = document.getElementById("timelapse-play-btn");
      this.timelapseSlider = document.getElementById("timelapse-slider");
      this.timelapseYearsLabel = document.getElementById("timelapse-years-label");
      this.conceptModal = document.getElementById("concept-modal");
      this.conceptBadge = document.getElementById("concept-badge");
      this.conceptTitle = document.getElementById("concept-title");
      this.conceptBody = document.getElementById("concept-body");
      this.conceptVocabTerm = document.getElementById("concept-vocab-term");
      this.conceptVocabDef = document.getElementById("concept-vocab-def");
      this.conceptOkBtn = document.getElementById("concept-ok-btn");
      this.glossaryModal = document.getElementById("glossary-modal");
      this.glossaryList = document.getElementById("glossary-list");
      this.glossaryCloseBtn = document.getElementById("glossary-close-btn");
      this.completeModal = document.getElementById("complete-modal");
      this.completeScoreText = document.getElementById("complete-score-text");
      this.completeContinueBtn = document.getElementById("complete-continue-btn");
      this.completeRestartBtn = document.getElementById("complete-restart-btn");
      this.populateGlossary();
      this.bindDOMEvents();
      this.bindGameEvents();
    }
    populateGlossary() {
      this.glossaryList.innerHTML = "";
      for (const entry of GLOSSARY_ENTRIES) {
        const card = document.createElement("div");
        card.className = "glossary-item";
        card.innerHTML = `
        <div class="glossary-item-top">
          <div>
            <span class="glossary-term">${entry.term}</span>
            ${entry.pronunciation ? `<span class="glossary-pron">(${entry.pronunciation})</span>` : ""}
          </div>
          <span class="glossary-cat">${entry.category}</span>
        </div>
        <p class="glossary-short"><strong>In Plain Words:</strong> ${entry.shortDef}</p>
        <p class="glossary-detail">${entry.detailedDef}</p>
        <p class="glossary-real"><strong>Real-World Connection:</strong> ${entry.realWorldConnection}</p>
      `;
        this.glossaryList.appendChild(card);
      }
    }
    bindDOMEvents() {
      this.startBtn.addEventListener("click", () => {
        this.dismissTitle();
      });
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay && !this.startBtn.disabled) {
          this.dismissTitle();
        }
      });
      this.filterButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const filter = btn.dataset.filter;
          if (filter) {
            gameEvents.emit("filter:request", filter);
          }
        });
      });
      this.timelapsePlayBtn.addEventListener("click", () => {
        const isPlaying = this.timelapsePlayBtn.classList.contains("playing");
        gameEvents.emit("timelapse:toggle", !isPlaying);
      });
      this.timelapseSlider.addEventListener("input", () => {
        const years = Number(this.timelapseSlider.value);
        gameEvents.emit("timelapse:set", years);
      });
      this.telCloseBtn.addEventListener("click", () => {
        gameEvents.emit("sfx:play", "ui_click");
        this.telemetryCard.classList.add("hidden");
        this.stopOscilloscope();
      });
      this.tutorialSkipBtn.addEventListener("click", () => {
        gameEvents.emit("sfx:play", "ui_click");
        this.tutorialDismissed = true;
        this.tutorialBanner.classList.add("hidden");
      });
      this.conceptOkBtn.addEventListener("click", () => {
        gameEvents.emit("sfx:play", "ui_click");
        this.conceptModal.classList.add("hidden");
        this.syncModalVisibility();
      });
      this.glossaryBtn.addEventListener("click", () => {
        gameEvents.emit("sfx:play", "ui_click");
        this.glossaryModal.classList.remove("hidden");
        this.syncModalVisibility();
      });
      this.glossaryCloseBtn.addEventListener("click", () => {
        gameEvents.emit("sfx:play", "ui_click");
        this.glossaryModal.classList.add("hidden");
        this.syncModalVisibility();
      });
      this.glossaryModal.addEventListener("click", (e) => {
        if (e.target === this.glossaryModal) {
          this.glossaryModal.classList.add("hidden");
          this.syncModalVisibility();
        }
      });
      this.muteBtn.addEventListener("click", () => {
        const muted = this.onMuteToggle();
        this.muteBtn.textContent = muted ? "Sound: Off" : "Sound: On";
      });
      this.completeContinueBtn.addEventListener("click", () => {
        gameEvents.emit("sfx:play", "ui_click");
        this.completeModal.classList.add("hidden");
        this.syncModalVisibility();
      });
      this.completeRestartBtn.addEventListener("click", () => {
        gameEvents.emit("sfx:play", "ui_click");
        this.completeModal.classList.add("hidden");
        this.resetHUDForNewRun();
        gameEvents.emit("game:restart");
      });
    }
    syncModalVisibility() {
      const anyOpen = !this.conceptModal.classList.contains("hidden") || !this.glossaryModal.classList.contains("hidden") || !this.completeModal.classList.contains("hidden");
      if (this.titleOverlay.classList.contains("hidden")) {
        this.uiLayer.classList.toggle("hidden", anyOpen);
      }
    }
    bindGameEvents() {
      gameEvents.on("scene:ready", () => {
        this.startBtn.disabled = false;
        this.startBtn.textContent = "Begin Observation";
      });
      gameEvents.on("filter:changed", (filter) => {
        const info = FILTER_INFO[filter];
        this.hudFilterName.textContent = info.shortLabel;
        this.hudFilterDot.style.background = info.accentColor;
        this.hudFilterDot.style.boxShadow = `0 0 10px ${info.accentColor}`;
        this.filterButtons.forEach((btn) => {
          btn.classList.toggle("active", btn.dataset.filter === filter);
        });
      });
      gameEvents.on("timelapse:updated", (years, playing) => {
        this.timelapseSlider.value = String(Math.round(years));
        this.timelapseYearsLabel.textContent = `${Math.round(years).toLocaleString()} yrs`;
        this.timelapsePlayBtn.textContent = playing ? "Pause" : "Play";
        this.timelapsePlayBtn.classList.toggle("playing", playing);
      });
      gameEvents.on("protostar:discovered", (_id, count, total) => {
        this.hudProtostars.textContent = `${count} / ${total}`;
        this.showToast(`Protostar Discovered! (${count}/${total})`);
      });
      gameEvents.on("knot:unveiled", (name) => {
        this.showToast(`UV Erosion Unveiled: ${name}`);
      });
      gameEvents.on("probe:reading", (reading) => {
        this.showTelemetry(reading);
      });
      gameEvents.on("tutorial:update", (step, completed) => {
        if (completed || this.tutorialDismissed) {
          this.tutorialBanner.classList.add("hidden");
          return;
        }
        const cfg = TUTORIAL_STEPS[step];
        if (!cfg) {
          this.tutorialBanner.classList.add("hidden");
          return;
        }
        this.tutorialTitle.textContent = cfg.title;
        const text = this.isCoarsePointer ? cfg.instruction.replace('Click "JWST Near-IR" below (or press 2)', 'Tap "JWST Near-IR" below').replace("Click or tap", "Tap") : cfg.instruction;
        this.tutorialText.textContent = text;
        this.tutorialBanner.classList.remove("hidden");
      });
      gameEvents.on("concept:trigger", (popup) => {
        this.showConceptPopup(popup);
      });
      gameEvents.on("mission:complete", (score) => {
        this.completeScoreText.textContent = `${PROTOSTAR_HOTSPOTS.length} / ${PROTOSTAR_HOTSPOTS.length} Protostars Cataloged \xB7 ${score} Observatory Data Points`;
        this.completeModal.classList.remove("hidden");
        this.syncModalVisibility();
      });
    }
    dismissTitle() {
      if (this.titleOverlay.classList.contains("hidden")) return;
      gameEvents.emit("sfx:play", "ui_click");
      this.titleOverlay.classList.add("fade-out");
      window.setTimeout(() => {
        this.titleOverlay.classList.add("hidden");
      }, 320);
      this.uiLayer.classList.remove("hidden");
      gameEvents.emit("game:start");
    }
    resetHUDForNewRun() {
      this.tutorialDismissed = false;
      this.hudProtostars.textContent = `0 / ${PROTOSTAR_HOTSPOTS.length}`;
      this.telemetryCard.classList.add("hidden");
      this.conceptModal.classList.add("hidden");
      this.glossaryModal.classList.add("hidden");
      this.completeModal.classList.add("hidden");
      this.syncModalVisibility();
      this.stopOscilloscope();
    }
    showConceptPopup(popup) {
      this.conceptBadge.textContent = popup.badge;
      this.conceptTitle.textContent = popup.title;
      this.conceptBody.textContent = popup.body;
      this.conceptVocabTerm.textContent = `Vocabulary \xB7 ${popup.vocabTerm}`;
      this.conceptVocabDef.textContent = popup.vocabDef;
      this.conceptModal.classList.remove("hidden");
      this.syncModalVisibility();
    }
    showToast(message) {
      this.toastBanner.textContent = message;
      this.toastBanner.classList.add("visible");
      window.clearTimeout(this.toastTimer);
      this.toastTimer = window.setTimeout(() => {
        this.toastBanner.classList.remove("visible");
      }, 3200);
    }
    showTelemetry(reading) {
      this.telSiteName.textContent = reading.siteName;
      this.telStatus.textContent = reading.statusText;
      this.telStatus.className = `telemetry-status ${reading.isProtostar ? "protostar" : reading.isObscured ? "obscured" : "ambient"}`;
      this.telDensity.textContent = reading.densityLabel;
      this.telTemp.textContent = `${reading.temperatureK.toLocaleString()} K`;
      this.telMolecules.textContent = reading.dominantMolecules;
      this.telNote.textContent = reading.noteText;
      this.telemetryCard.classList.remove("hidden");
      this.oscReading = reading;
      this.startOscilloscope();
    }
    startOscilloscope() {
      if (this.oscRafId) return;
      const draw = () => {
        if (!this.oscCtx || this.telemetryCard.classList.contains("hidden")) {
          this.oscRafId = 0;
          return;
        }
        this.oscPhase += 0.08;
        const ctx = this.oscCtx;
        const w = this.oscCanvas.width;
        const h = this.oscCanvas.height;
        const r = this.oscReading;
        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
        ctx.lineWidth = 1;
        for (let gx = 0; gx < w; gx += 28) {
          ctx.beginPath();
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, h);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(0, h / 2);
        ctx.lineTo(w, h / 2);
        ctx.stroke();
        const freq = r ? r.filterUsed === "hubble" ? 0.13 : r.filterUsed === "nircam" ? 0.075 : 0.042 : 0.08;
        const color = r?.isProtostar ? "#fbbf24" : r?.filterUsed === "miri" ? "#f47290" : "#38bdf8";
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x < w; x++) {
          const normX = x / w;
          const baseWave = Math.sin(x * freq + this.oscPhase) * (r?.isProtostar ? 11 : 7);
          const harmonic = Math.sin(x * freq * 2.3 - this.oscPhase * 1.4) * 3.5;
          const spikeDist = Math.abs(normX - 0.62);
          const spike = r?.isProtostar ? Math.exp(-spikeDist * spikeDist * 220) * -18 : 0;
          const y = h * 0.56 + baseWave + harmonic + spike;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.fillStyle = "rgba(226, 232, 240, 0.78)";
        ctx.font = "bold 10px ChakraPetch, sans-serif";
        const label = r ? `\u03BB Peak ${r.wavelengthPeakUm.toFixed(2)} \xB5m` : "Spectrum";
        ctx.fillText(label, 8, 13);
        this.oscRafId = requestAnimationFrame(draw);
      };
      this.oscRafId = requestAnimationFrame(draw);
    }
    stopOscilloscope() {
      if (this.oscRafId) {
        cancelAnimationFrame(this.oscRafId);
        this.oscRafId = 0;
      }
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.58,
      muteStorageKey: "pillars_of_starlight_muted"
    });
    let audioLoaded = false;
    let bgmStarted = false;
    const ensureAudioUnlocked = async () => {
      await audio.unlock();
      if (!audioLoaded) {
        audioLoaded = true;
        await audio.load({
          bgm: "assets/audio/nebula_ambient.mp3",
          filter_switch: "assets/audio/filter_switch.wav",
          probe_scan: "assets/audio/probe_scan.wav",
          jet_chime: "assets/audio/jet_chime.wav",
          ui_click: "assets/audio/ui_click.wav",
          knot_reveal: "assets/audio/knot_reveal.wav"
        });
      }
      if (!bgmStarted) {
        bgmStarted = true;
        audio.playBgm("bgm", { loop: true, fadeMs: 1200 });
      }
    };
    window.addEventListener(
      "pointerdown",
      () => {
        void ensureAudioUnlocked();
      },
      { once: true }
    );
    gameEvents.on("sfx:play", (key) => {
      if (!audioLoaded) {
        void ensureAudioUnlocked().then(() => {
          audio.playSfx(key, { jitter: 0.03 });
        });
        return;
      }
      audio.playSfx(key, { jitter: 0.03 });
    });
    const ui = new ObservatoryUI(() => {
      void ensureAudioUnlocked();
      return audio.toggleMute();
    });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#040711",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [NebulaScene]
    };
    const game = new import_phaser2.default.Game(config);
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (ev) => {
          ev.preventDefault();
        });
      }
    });
    const getScene = () => {
      return game.scene.getScene("NebulaScene") ?? null;
    };
    window.game = {
      get state() {
        const s = getScene();
        const discoveredCount = s ? s.discoveredIds.size : 0;
        let screen = "title";
        if (s?.isPlaying) {
          screen = discoveredCount >= PROTOSTAR_HOTSPOTS.length ? "gameover" : "playing";
        }
        return {
          screen,
          score: s?.score ?? 0,
          lives: 1,
          filter: s?.activeFilter ?? "hubble",
          yearsElapsed: s?.yearsElapsed ?? 0,
          timeLapsePlaying: s?.timeLapsePlaying ?? false,
          discoveredCount,
          totalProtostars: PROTOSTAR_HOTSPOTS.length,
          tutorialStep: s?.tutorialStep ?? 0,
          tutorialCompleted: s?.tutorialCompleted ?? false,
          player: { x: 0.5, y: 0.5 }
        };
      },
      sim(seconds) {
        const s = getScene();
        if (!s) return;
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          s.stepSim(dt);
        }
      },
      pause() {
        const s = getScene();
        if (s) s.isPaused = true;
      },
      resume() {
        const s = getScene();
        if (s) s.isPaused = false;
      },
      setFilter(filter) {
        getScene()?.setFilter(filter);
      },
      setYears(years) {
        getScene()?.setYearsElapsed(years);
      },
      probeHotspot(id) {
        getScene()?.probeHotspotById(id);
      },
      startGame() {
        ui.dismissTitle();
      },
      restartGame() {
        ui.resetHUDForNewRun();
        gameEvents.emit("game:restart");
        window.setTimeout(() => {
          gameEvents.emit("game:start");
        }, 60);
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVY5UTNuNC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2RhdGEvYXN0cm9ub215RGF0YS50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9ldmVudHMudHMiLCAiLi4vc3JjL3NjZW5lcy9OZWJ1bGFTY2VuZS50cyIsICIuLi9zcmMvdWkvT2JzZXJ2YXRvcnlVSS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgY3JlYXRlQXVkaW8gfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcbmltcG9ydCB7IFBST1RPU1RBUl9IT1RTUE9UUyB9IGZyb20gJy4vZGF0YS9hc3Ryb25vbXlEYXRhJztcbmltcG9ydCB7IGdhbWVFdmVudHMgfSBmcm9tICcuL2V2ZW50cyc7XG5pbXBvcnQgeyBOZWJ1bGFTY2VuZSB9IGZyb20gJy4vc2NlbmVzL05lYnVsYVNjZW5lJztcbmltcG9ydCB7IE9ic2VydmF0b3J5VUkgfSBmcm9tICcuL3VpL09ic2VydmF0b3J5VUknO1xuaW1wb3J0IHsgR2FtZVNjcmVlbiwgV2F2ZWxlbmd0aEZpbHRlciB9IGZyb20gJy4vdHlwZXMnO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgIHNmeFZvbHVtZTogMC41OCxcbiAgICBtdXRlU3RvcmFnZUtleTogJ3BpbGxhcnNfb2Zfc3RhcmxpZ2h0X211dGVkJyxcbiAgfSk7XG5cbiAgbGV0IGF1ZGlvTG9hZGVkID0gZmFsc2U7XG4gIGxldCBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3QgZW5zdXJlQXVkaW9VbmxvY2tlZCA9IGFzeW5jICgpOiBQcm9taXNlPHZvaWQ+ID0+IHtcbiAgICBhd2FpdCBhdWRpby51bmxvY2soKTtcbiAgICBpZiAoIWF1ZGlvTG9hZGVkKSB7XG4gICAgICBhdWRpb0xvYWRlZCA9IHRydWU7XG4gICAgICBhd2FpdCBhdWRpby5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL25lYnVsYV9hbWJpZW50Lm1wMycsXG4gICAgICAgIGZpbHRlcl9zd2l0Y2g6ICdhc3NldHMvYXVkaW8vZmlsdGVyX3N3aXRjaC53YXYnLFxuICAgICAgICBwcm9iZV9zY2FuOiAnYXNzZXRzL2F1ZGlvL3Byb2JlX3NjYW4ud2F2JyxcbiAgICAgICAgamV0X2NoaW1lOiAnYXNzZXRzL2F1ZGlvL2pldF9jaGltZS53YXYnLFxuICAgICAgICB1aV9jbGljazogJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnLFxuICAgICAgICBrbm90X3JldmVhbDogJ2Fzc2V0cy9hdWRpby9rbm90X3JldmVhbC53YXYnLFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghYmdtU3RhcnRlZCkge1xuICAgICAgYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICBhdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIGZhZGVNczogMTIwMCB9KTtcbiAgICB9XG4gIH07XG5cbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3BvaW50ZXJkb3duJyxcbiAgICAoKSA9PiB7XG4gICAgICB2b2lkIGVuc3VyZUF1ZGlvVW5sb2NrZWQoKTtcbiAgICB9LFxuICAgIHsgb25jZTogdHJ1ZSB9XG4gICk7XG5cbiAgZ2FtZUV2ZW50cy5vbignc2Z4OnBsYXknLCAoa2V5KSA9PiB7XG4gICAgaWYgKCFhdWRpb0xvYWRlZCkge1xuICAgICAgdm9pZCBlbnN1cmVBdWRpb1VubG9ja2VkKCkudGhlbigoKSA9PiB7XG4gICAgICAgIGF1ZGlvLnBsYXlTZngoa2V5LCB7IGppdHRlcjogMC4wMyB9KTtcbiAgICAgIH0pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBhdWRpby5wbGF5U2Z4KGtleSwgeyBqaXR0ZXI6IDAuMDMgfSk7XG4gIH0pO1xuXG4gIGNvbnN0IHVpID0gbmV3IE9ic2VydmF0b3J5VUkoKCkgPT4ge1xuICAgIHZvaWQgZW5zdXJlQXVkaW9VbmxvY2tlZCgpO1xuICAgIHJldHVybiBhdWRpby50b2dnbGVNdXRlKCk7XG4gIH0pO1xuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzA0MDcxMScsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtOZWJ1bGFTY2VuZV0sXG4gIH07XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChldikgPT4ge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICBjb25zdCBnZXRTY2VuZSA9ICgpOiBOZWJ1bGFTY2VuZSB8IG51bGwgPT4ge1xuICAgIHJldHVybiAoZ2FtZS5zY2VuZS5nZXRTY2VuZSgnTmVidWxhU2NlbmUnKSBhcyBOZWJ1bGFTY2VuZSB8IG51bGwpID8/IG51bGw7XG4gIH07XG5cbiAgLy8gRXhwb3NlIHR5cGVkIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgZGV0ZXJtaW5pc3RpYyBwbGF5dGVzdCAmIGluc3BlY3Rpb25cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgY29uc3QgcyA9IGdldFNjZW5lKCk7XG4gICAgICBjb25zdCBkaXNjb3ZlcmVkQ291bnQgPSBzID8gcy5kaXNjb3ZlcmVkSWRzLnNpemUgOiAwO1xuICAgICAgbGV0IHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gICAgICBpZiAocz8uaXNQbGF5aW5nKSB7XG4gICAgICAgIHNjcmVlbiA9IGRpc2NvdmVyZWRDb3VudCA+PSBQUk9UT1NUQVJfSE9UU1BPVFMubGVuZ3RoID8gJ2dhbWVvdmVyJyA6ICdwbGF5aW5nJztcbiAgICAgIH1cbiAgICAgIHJldHVybiB7XG4gICAgICAgIHNjcmVlbixcbiAgICAgICAgc2NvcmU6IHM/LnNjb3JlID8/IDAsXG4gICAgICAgIGxpdmVzOiAxLFxuICAgICAgICBmaWx0ZXI6IHM/LmFjdGl2ZUZpbHRlciA/PyAnaHViYmxlJyxcbiAgICAgICAgeWVhcnNFbGFwc2VkOiBzPy55ZWFyc0VsYXBzZWQgPz8gMCxcbiAgICAgICAgdGltZUxhcHNlUGxheWluZzogcz8udGltZUxhcHNlUGxheWluZyA/PyBmYWxzZSxcbiAgICAgICAgZGlzY292ZXJlZENvdW50LFxuICAgICAgICB0b3RhbFByb3Rvc3RhcnM6IFBST1RPU1RBUl9IT1RTUE9UUy5sZW5ndGgsXG4gICAgICAgIHR1dG9yaWFsU3RlcDogcz8udHV0b3JpYWxTdGVwID8/IDAsXG4gICAgICAgIHR1dG9yaWFsQ29tcGxldGVkOiBzPy50dXRvcmlhbENvbXBsZXRlZCA/PyBmYWxzZSxcbiAgICAgICAgcGxheWVyOiB7IHg6IDAuNSwgeTogMC41IH0sXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3QgcyA9IGdldFNjZW5lKCk7XG4gICAgICBpZiAoIXMpIHJldHVybjtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAwLjA1KSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzLnN0ZXBTaW0oZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBjb25zdCBzID0gZ2V0U2NlbmUoKTtcbiAgICAgIGlmIChzKSBzLmlzUGF1c2VkID0gdHJ1ZTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGNvbnN0IHMgPSBnZXRTY2VuZSgpO1xuICAgICAgaWYgKHMpIHMuaXNQYXVzZWQgPSBmYWxzZTtcbiAgICB9LFxuICAgIHNldEZpbHRlcihmaWx0ZXI6IFdhdmVsZW5ndGhGaWx0ZXIpIHtcbiAgICAgIGdldFNjZW5lKCk/LnNldEZpbHRlcihmaWx0ZXIpO1xuICAgIH0sXG4gICAgc2V0WWVhcnMoeWVhcnM6IG51bWJlcikge1xuICAgICAgZ2V0U2NlbmUoKT8uc2V0WWVhcnNFbGFwc2VkKHllYXJzKTtcbiAgICB9LFxuICAgIHByb2JlSG90c3BvdChpZDogc3RyaW5nKSB7XG4gICAgICBnZXRTY2VuZSgpPy5wcm9iZUhvdHNwb3RCeUlkKGlkKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIHVpLmRpc21pc3NUaXRsZSgpO1xuICAgIH0sXG4gICAgcmVzdGFydEdhbWUoKSB7XG4gICAgICB1aS5yZXNldEhVREZvck5ld1J1bigpO1xuICAgICAgZ2FtZUV2ZW50cy5lbWl0KCdnYW1lOnJlc3RhcnQnKTtcbiAgICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgICAgZ2FtZUV2ZW50cy5lbWl0KCdnYW1lOnN0YXJ0Jyk7XG4gICAgICB9LCA2MCk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgQ29uY2VwdFBvcHVwLCBHbG9zc2FyeUVudHJ5LCBIb3RzcG90Q29uZmlnLCBXYXZlbGVuZ3RoRmlsdGVyIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgRklMVEVSX0lORk86IFJlY29yZDxcbiAgV2F2ZWxlbmd0aEZpbHRlcixcbiAge1xuICAgIGlkOiBXYXZlbGVuZ3RoRmlsdGVyO1xuICAgIHNob3J0TGFiZWw6IHN0cmluZztcbiAgICBmdWxsTmFtZTogc3RyaW5nO1xuICAgIHdhdmVsZW5ndGhSYW5nZTogc3RyaW5nO1xuICAgIHRlbGVzY29wZTogc3RyaW5nO1xuICAgIGFjY2VudENvbG9yOiBzdHJpbmc7XG4gICAgZGVzY3JpcHRpb246IHN0cmluZztcbiAgfVxuPiA9IHtcbiAgaHViYmxlOiB7XG4gICAgaWQ6ICdodWJibGUnLFxuICAgIHNob3J0TGFiZWw6ICdIdWJibGUgVmlzaWJsZScsXG4gICAgZnVsbE5hbWU6ICdIdWJibGUgVmlzaWJsZSBMaWdodCcsXG4gICAgd2F2ZWxlbmd0aFJhbmdlOiAnMC41IFx1MjAxMyAwLjkgXHUwMEI1bScsXG4gICAgdGVsZXNjb3BlOiAnSHViYmxlIFNwYWNlIFRlbGVzY29wZSAoV0ZDMyknLFxuICAgIGFjY2VudENvbG9yOiAnIzM4YmRmOCcsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnVmlzaWJsZSBsaWdodCBib3VuY2VzIG9mZiBkZW5zZSBjb3NtaWMgZHVzdCwgc2hvd2luZyBzY3VscHR1cmFsIGRhcmsgcGlsbGFycyB3aXRoIGdsb3dpbmcgdWx0cmF2aW9sZXQtbGl0IGVkZ2VzLicsXG4gIH0sXG4gIG5pcmNhbToge1xuICAgIGlkOiAnbmlyY2FtJyxcbiAgICBzaG9ydExhYmVsOiAnSldTVCBOZWFyLUlSJyxcbiAgICBmdWxsTmFtZTogJ0pXU1QgTmVhci1JbmZyYXJlZCAoTklSQ2FtKScsXG4gICAgd2F2ZWxlbmd0aFJhbmdlOiAnMC45IFx1MjAxMyA0LjQgXHUwMEI1bScsXG4gICAgdGVsZXNjb3BlOiAnSmFtZXMgV2ViYiBTcGFjZSBUZWxlc2NvcGUnLFxuICAgIGFjY2VudENvbG9yOiAnI2Y1Yjg0MScsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnTG9uZ2VyIG5lYXItaW5mcmFyZWQgd2F2ZXMgc2xpcCBwYXN0IHRpbnkgZHVzdCBncmFpbnMsIHVudmVpbGluZyBoaWRkZW4gYmFja2dyb3VuZCBzdGFycyBhbmQgbmV3Ym9ybiBwcm90b3N0YXJzIGluc2lkZSB0aGUgdGlwcy4nLFxuICB9LFxuICBtaXJpOiB7XG4gICAgaWQ6ICdtaXJpJyxcbiAgICBzaG9ydExhYmVsOiAnSldTVCBNaWQtSVInLFxuICAgIGZ1bGxOYW1lOiAnSldTVCBNaWQtSW5mcmFyZWQgKE1JUkkpJyxcbiAgICB3YXZlbGVuZ3RoUmFuZ2U6ICc3LjcgXHUyMDEzIDE1LjAgXHUwMEI1bScsXG4gICAgdGVsZXNjb3BlOiAnSmFtZXMgV2ViYiBTcGFjZSBUZWxlc2NvcGUnLFxuICAgIGFjY2VudENvbG9yOiAnI2Y0NzI5MCcsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnTWlkLWluZnJhcmVkIHJldmVhbHMgdGhlIHNvZnQgZ2xvdyBvZiBjb29sIGNvc21pYyBkdXN0IGZpbGFtZW50cyBhbmQgcGlucG9pbnRzIGRlZXBseSBidXJpZWQgYmFieSBzdGFyIGNvcmVzLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgUFJPVE9TVEFSX0hPVFNQT1RTOiBIb3RzcG90Q29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogJ2VnZ18xX2Nyb3duJyxcbiAgICBuYW1lOiAnUGlsbGFyIEkgQ3Jvd24gKEVHRy0xKScsXG4gICAgc3VidGl0bGU6ICdFdmFwb3JhdGluZyBHYXNlb3VzIEdsb2J1bGUnLFxuICAgIG54OiAwLjY3NSxcbiAgICBueTogMC4xNDUsXG4gICAgbWluWWVhcnNUb1JldmVhbDogMCxcbiAgICB2aXNpYmxlSW5GaWx0ZXJzOiBbJ25pcmNhbScsICdtaXJpJ10sXG4gICAgb2JzY3VyZWRIaW50OlxuICAgICAgJ1RoaWNrIG9wYXF1ZSBkdXN0IGJsb2NrcyB2aXNpYmxlIGxpZ2h0IGhlcmUhIFN3aXRjaCB0byBKV1NUIE5lYXItSVIgb3IgTWlkLUlSIHRvIHBlZXIgaW5zaWRlIHRoaXMgZGVuc2UgcGlsbGFyIGNyb3duLicsXG4gICAgZGVuc2l0eUxhYmVsOiAnMi40IFx1MDBENyAxMFx1MjA3NSBtb2xlY3VsZXMvY21cdTAwQjMnLFxuICAgIGRlbnNpdHlWYWx1ZTogNS4zOCxcbiAgICB0ZW1wZXJhdHVyZUs6IDE5MjAsXG4gICAgZG9taW5hbnRNb2xlY3VsZXM6ICdIXHUyMDgyLCBDTywgSW9uaXplZCBGZSBJSScsXG4gICAgd2F2ZWxlbmd0aFBlYWtVbTogMi4xMixcbiAgICBqZXRBbmdsZURlZzogLTM4LFxuICAgIGpldENvbG9ySGV4OiAweGZmNmI0YSxcbiAgICBkaXNjb3ZlcnlTdW1tYXJ5OlxuICAgICAgJ0EgYmxhemluZyBuZXdib3JuIHByb3Rvc3RhciBpbnNpZGUgYW4gRXZhcG9yYXRpbmcgR2FzZW91cyBHbG9idWxlLCBsYXVuY2hpbmcgc3VwZXJzb25pYyBIZXJiaWctSGFybyBwbGFzbWEgamV0cyEnLFxuICAgIGVkdWNhdGlvbmFsQ29uY2VwdElkOiAnaGVyYmlnX2hhcm8nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwaWxsYXJfaWlfc3BpcmUnLFxuICAgIG5hbWU6ICdQaWxsYXIgSUkgQ3JpbXNvbiBTcGlyZScsXG4gICAgc3VidGl0bGU6ICdBY3RpdmUgUHJvdG9zdGVsbGFyIEtub3QnLFxuICAgIG54OiAwLjcyOCxcbiAgICBueTogMC40MTUsXG4gICAgbWluWWVhcnNUb1JldmVhbDogMCxcbiAgICB2aXNpYmxlSW5GaWx0ZXJzOiBbJ25pcmNhbScsICdtaXJpJ10sXG4gICAgb2JzY3VyZWRIaW50OlxuICAgICAgJ0RlbnNlIG1vbGVjdWxhciBkdXN0IGhpZGVzIHRoZSBjb3JlIGluIHZpc2libGUgbGlnaHQuIFRvZ2dsZSBKV1NUIE5lYXItSVIgdG8gbG9vayBzdHJhaWdodCB0aHJvdWdoIHRoZSBjdXJ0YWluLicsXG4gICAgZGVuc2l0eUxhYmVsOiAnMS44IFx1MDBENyAxMFx1MjA3NSBtb2xlY3VsZXMvY21cdTAwQjMnLFxuICAgIGRlbnNpdHlWYWx1ZTogNS4yNSxcbiAgICB0ZW1wZXJhdHVyZUs6IDE2NDAsXG4gICAgZG9taW5hbnRNb2xlY3VsZXM6ICdIXHUyMDgyLCBTaWxpY2F0ZSBEdXN0LCBDTycsXG4gICAgd2F2ZWxlbmd0aFBlYWtVbTogMy4zNSxcbiAgICBqZXRBbmdsZURlZzogLTIyLFxuICAgIGpldENvbG9ySGV4OiAweGZmYjM0NyxcbiAgICBkaXNjb3ZlcnlTdW1tYXJ5OlxuICAgICAgJ0ludGVuc2UgZ3Jhdml0eSBoYXMgY29sbGFwc2VkIHRoaXMgcGlsbGFyIHRpcCBpbnRvIGEgYmFieSBzdGFyIGZpcmluZyBsdW1pbm91cyB0d2luIGpldHMgaW50byB0aGUgc3Vycm91bmRpbmcgY2xvdWQuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncGlsbGFyX2lfcmlkZ2UnLFxuICAgIG5hbWU6ICdQaWxsYXIgSSBVcHBlciBSaWRnZSAoSEgtMjE2KScsXG4gICAgc3VidGl0bGU6ICdCaXBvbGFyIE91dGZsb3cgU291cmNlJyxcbiAgICBueDogMC41MTUsXG4gICAgbnk6IDAuMzM1LFxuICAgIG1pblllYXJzVG9SZXZlYWw6IDAsXG4gICAgdmlzaWJsZUluRmlsdGVyczogWyduaXJjYW0nLCAnbWlyaSddLFxuICAgIG9ic2N1cmVkSGludDpcbiAgICAgICdPcGFxdWUgZHVzdCBvYnNjdXJlcyB0aGlzIHJpZGdlIGluIEh1YmJsZSBWaXNpYmxlLiBVc2UgSldTVCBOZWFyLUlSIG9yIE1pZC1JUiB0byBkZXRlY3QgaXRzIHdhcm0gcHJvdG9zdGFyIGdsb3cuJyxcbiAgICBkZW5zaXR5TGFiZWw6ICcxLjMgXHUwMEQ3IDEwXHUyMDc1IG1vbGVjdWxlcy9jbVx1MDBCMycsXG4gICAgZGVuc2l0eVZhbHVlOiA1LjExLFxuICAgIHRlbXBlcmF0dXJlSzogMTQ4MCxcbiAgICBkb21pbmFudE1vbGVjdWxlczogJ0hcdTIwODIsIFdhdGVyIFZhcG9yLCBDTycsXG4gICAgd2F2ZWxlbmd0aFBlYWtVbTogMi40LFxuICAgIGpldEFuZ2xlRGVnOiAtNjIsXG4gICAgamV0Q29sb3JIZXg6IDB4ZmY3YjY2LFxuICAgIGRpc2NvdmVyeVN1bW1hcnk6XG4gICAgICAnQSBoaWdoLXZlbG9jaXR5IEhlcmJpZy1IYXJvIGpldCBlcnVwdHMgZnJvbSB0aGlzIGNvbXByZXNzZWQgcmlkZ2UsIGNhcnZpbmcgYnJpZ2h0IHNob2NrIHdhdmVzIGluIHRoZSBkYXJrIGdhcy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwaWxsYXJfaWlpX3NwdXInLFxuICAgIG5hbWU6ICdQaWxsYXIgSUlJIE91dHN0cmV0Y2hlZCBUaXAnLFxuICAgIHN1YnRpdGxlOiAnWW91bmcgQmluYXJ5IFByb3Rvc3RhcicsXG4gICAgbng6IDAuNzE1LFxuICAgIG55OiAwLjY1NSxcbiAgICBtaW5ZZWFyc1RvUmV2ZWFsOiAwLFxuICAgIHZpc2libGVJbkZpbHRlcnM6IFsnbmlyY2FtJywgJ21pcmknXSxcbiAgICBvYnNjdXJlZEhpbnQ6XG4gICAgICAnU3dpdGNoIHRvIEpXU1QgTmVhci1JUiBvciBNaWQtSVIgdG8gcGllcmNlIHRoaXMgZGFyayBkdXN0IGZpbmdlciBhbmQgbWVhc3VyZSB0aGUgaG90IGNvcmUgaW5zaWRlLicsXG4gICAgZGVuc2l0eUxhYmVsOiAnMS42IFx1MDBENyAxMFx1MjA3NSBtb2xlY3VsZXMvY21cdTAwQjMnLFxuICAgIGRlbnNpdHlWYWx1ZTogNS4yLFxuICAgIHRlbXBlcmF0dXJlSzogMTc1MCxcbiAgICBkb21pbmFudE1vbGVjdWxlczogJ0hcdTIwODIsIFBBSCBEdXN0LCBDTycsXG4gICAgd2F2ZWxlbmd0aFBlYWtVbTogNC4wNSxcbiAgICBqZXRBbmdsZURlZzogMTgsXG4gICAgamV0Q29sb3JIZXg6IDB4ZjQ3MmI2LFxuICAgIGRpc2NvdmVyeVN1bW1hcnk6XG4gICAgICAnVHdpbiBpbmZhbnQgc3RhcnMgb3JiaXQgaW5zaWRlIHRoaXMgZmluZ2VydGlwIG9mIGdhcywgc2hvb3Rpbmcgb3Bwb3NpbmcgSGVyYmlnLUhhcm8gc3RyZWFtcyBpbnRvIG9wZW4gc3BhY2UuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncGlsbGFyX2lpX2RlZXBfbWlyaScsXG4gICAgbmFtZTogJ1BpbGxhciBJSSBEZWVwIENvY29vbicsXG4gICAgc3VidGl0bGU6ICdEZWVwbHkgRW1iZWRkZWQgTWlkLUlSIEVtYnJ5bycsXG4gICAgbng6IDAuNTY1LFxuICAgIG55OiAwLjYxNSxcbiAgICBtaW5ZZWFyc1RvUmV2ZWFsOiAwLFxuICAgIHZpc2libGVJbkZpbHRlcnM6IFsnbWlyaSddLFxuICAgIG9ic2N1cmVkSGludDpcbiAgICAgICdUaGlzIHByb3Rvc3RhciBpcyBidXJpZWQgdG9vIGRlZXAgZXZlbiBmb3IgTmVhci1JUiEgU3dpdGNoIHRvIEpXU1QgTWlkLUlSIChNSVJJKSB0byBzZW5zZSBpdHMgd2FybSBkdXN0IGdsb3cuJyxcbiAgICBkZW5zaXR5TGFiZWw6ICc0LjEgXHUwMEQ3IDEwXHUyMDc1IG1vbGVjdWxlcy9jbVx1MDBCMycsXG4gICAgZGVuc2l0eVZhbHVlOiA1LjYxLFxuICAgIHRlbXBlcmF0dXJlSzogOTIwLFxuICAgIGRvbWluYW50TW9sZWN1bGVzOiAnQ29sZCBTaWxpY2F0ZXMsIEhcdTIwODIsIENIXHUyMDgzT0gnLFxuICAgIHdhdmVsZW5ndGhQZWFrVW06IDExLjMsXG4gICAgamV0QW5nbGVEZWc6IC00OCxcbiAgICBqZXRDb2xvckhleDogMHhmYjcxODUsXG4gICAgZGlzY292ZXJ5U3VtbWFyeTpcbiAgICAgICdTdGlsbCB3cmFwcGVkIGluIGEgdGhpY2sgYmxhbmtldCBvZiBjb29sIGR1c3QsIHRoaXMgdmVyeSB5b3VuZyBwcm90b3N0YXIgc2hpbmVzIHZpdmlkbHkgaW4gTWlkLUluZnJhcmVkIHdhdmVsZW5ndGhzLicsXG4gICAgZWR1Y2F0aW9uYWxDb25jZXB0SWQ6ICdtaXJpX2R1c3QnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwaWxsYXJfaV9lcm9kZWRfa25vdCcsXG4gICAgbmFtZTogJ1BpbGxhciBJIEVyb2RlZCBDb3JlJyxcbiAgICBzdWJ0aXRsZTogJ1Bob3RvZXZhcG9yYXRpb24tRXhwb3NlZCBTdGFyJyxcbiAgICBueDogMC40MjUsXG4gICAgbnk6IDAuNDY1LFxuICAgIG1pblllYXJzVG9SZXZlYWw6IDM1MDAwLFxuICAgIHZpc2libGVJbkZpbHRlcnM6IFsnbmlyY2FtJywgJ21pcmknXSxcbiAgICBvYnNjdXJlZEhpbnQ6XG4gICAgICAnQnVyaWVkIGJlbmVhdGggZGVuc2Ugb3V0ZXIgZ2FzISBBZHZhbmNlIFRpbWUtTGFwc2UgRXZvbHV0aW9uIHBhc3QgMzUsMDAwIHllYXJzIHNvIFVWIHJhZGlhdGlvbiBzdHJpcHMgYXdheSB0aGUgb3V0ZXIgY2xvdWQsIHRoZW4gcHJvYmUgaW4gSVIuJyxcbiAgICBkZW5zaXR5TGFiZWw6ICczLjIgXHUwMEQ3IDEwXHUyMDc1IG1vbGVjdWxlcy9jbVx1MDBCMycsXG4gICAgZGVuc2l0eVZhbHVlOiA1LjUsXG4gICAgdGVtcGVyYXR1cmVLOiAyMTUwLFxuICAgIGRvbWluYW50TW9sZWN1bGVzOiAnSW9uaXplZCBIIElJLCBPIElJSSwgSFx1MjA4MicsXG4gICAgd2F2ZWxlbmd0aFBlYWtVbTogMS44NyxcbiAgICBqZXRBbmdsZURlZzogLTc1LFxuICAgIGpldENvbG9ySGV4OiAweDM4YmRmOCxcbiAgICBkaXNjb3ZlcnlTdW1tYXJ5OlxuICAgICAgJ1RlbnMgb2YgdGhvdXNhbmRzIG9mIHllYXJzIG9mIGZpZXJjZSBVViBwaG90b2V2YXBvcmF0aW9uIHBlZWxlZCBiYWNrIHRoZSBwaWxsYXIsIGV4cG9zaW5nIHRoaXMgZmllcmNlIG5ld2Jvcm4gc3RhciEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdsb3dlcl9sZWZ0X3NwaXJlJyxcbiAgICBuYW1lOiAnTG93ZXItTGVmdCBCYXNlIFNwaXJlJyxcbiAgICBzdWJ0aXRsZTogJ0xhdGUtU3RhZ2UgRW1lcmdpbmcgS25vdCcsXG4gICAgbng6IDAuMjk1LFxuICAgIG55OiAwLjcwNSxcbiAgICBtaW5ZZWFyc1RvUmV2ZWFsOiA2MDAwMCxcbiAgICB2aXNpYmxlSW5GaWx0ZXJzOiBbJ25pcmNhbScsICdtaXJpJ10sXG4gICAgb2JzY3VyZWRIaW50OlxuICAgICAgJ0xvY2tlZCBpbnNpZGUgZGVuc2UgbG93ZXItcGlsbGFyIGR1c3QuIEFkdmFuY2UgVGltZS1MYXBzZSBwYXN0IDYwLDAwMCB5ZWFycyB0byBlcm9kZSB0aGUgY2xvdWQgYW5kIHJldmVhbCB0aGlzIGhpZGRlbiBwcm90b3N0YXIgaW4gSVIuJyxcbiAgICBkZW5zaXR5TGFiZWw6ICcyLjkgXHUwMEQ3IDEwXHUyMDc1IG1vbGVjdWxlcy9jbVx1MDBCMycsXG4gICAgZGVuc2l0eVZhbHVlOiA1LjQ2LFxuICAgIHRlbXBlcmF0dXJlSzogMTU4MCxcbiAgICBkb21pbmFudE1vbGVjdWxlczogJ0hcdTIwODIsIENPLCBJb25pemVkIFMgSUknLFxuICAgIHdhdmVsZW5ndGhQZWFrVW06IDMuNixcbiAgICBqZXRBbmdsZURlZzogLTUyLFxuICAgIGpldENvbG9ySGV4OiAweGZiYmYyNCxcbiAgICBkaXNjb3ZlcnlTdW1tYXJ5OlxuICAgICAgJ1NjdWxwdGVkIGZyZWUgYWZ0ZXIgNjAgbWlsbGVubmlhIG9mIFVWIGVyb3Npb24sIHRoaXMgZGVuc2Uga25vdCBmaXJlcyBmcmVzaCBIZXJiaWctSGFybyBzcGFya3MgaW50byB0aGUgRWFnbGUgTmVidWxhLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVF9QT1BVUFM6IFJlY29yZDxzdHJpbmcsIENvbmNlcHRQb3B1cD4gPSB7XG4gIGluZnJhcmVkX2xpZ2h0OiB7XG4gICAgaWQ6ICdpbmZyYXJlZF9saWdodCcsXG4gICAgdGl0bGU6ICdQZWVyaW5nIFRocm91Z2ggQ29zbWljIER1c3QnLFxuICAgIGJhZGdlOiAnT1BUSUNTICYgTElHSFQnLFxuICAgIGJvZHk6ICdWaXNpYmxlIGxpZ2h0IGhhcyBzaG9ydCB3YXZlcyB0aGF0IGJvdW5jZSBvZmYgdGlueSBkdXN0IGdyYWlucywgbWFraW5nIHRoZSBwaWxsYXJzIGxvb2sgc29saWQgYW5kIGRhcmsuIExvbmdlciBpbmZyYXJlZCB3YXZlcyBmcm9tIHRoZSBKYW1lcyBXZWJiIFNwYWNlIFRlbGVzY29wZSAoSldTVCkgc2xpcCByaWdodCBhcm91bmQgZHVzdCBncmFpbnNcdTIwMTR0dXJuaW5nIG9wYXF1ZSBjbG91ZHMgdHJhbnNsdWNlbnQhJyxcbiAgICB2b2NhYlRlcm06ICdJbmZyYXJlZCBMaWdodCcsXG4gICAgdm9jYWJEZWY6XG4gICAgICAnQSBraW5kIG9mIGxpZ2h0IHdpdGggbG9uZ2VyIHdhdmVzIHRoYW4gaHVtYW4gZXllcyBjYW4gc2VlLiBXZSBmZWVsIGl0IGFzIHdhcm10aCwgYW5kIHNwYWNlIHRlbGVzY29wZXMgdXNlIGl0IHRvIGxvb2sgaW5zaWRlIGR1c3R5IHN0YXIgbnVyc2VyaWVzLicsXG4gIH0sXG4gIGhlcmJpZ19oYXJvOiB7XG4gICAgaWQ6ICdoZXJiaWdfaGFybycsXG4gICAgdGl0bGU6ICdQcm90b3N0YXIgJiBIZXJiaWctSGFybyBKZXRzIScsXG4gICAgYmFkZ2U6ICdTVEFSIEJJUlRIIERJU0NPVkVSWScsXG4gICAgYm9keTogJ1lvdSBqdXN0IHNwb3R0ZWQgYSBuZXdib3JuIHByb3Rvc3RhciEgQXMgc3dpcmxpbmcgZ2FzIGZhbGxzIG9udG8gYSBiYWJ5IHN0YXIsIHBvd2VyZnVsIG1hZ25ldGljIGZpZWxkcyBibGFzdCBzdXBlcnNvbmljIGJlYW1zIG9mIGdsb3dpbmcgZ2FzIG91dHdhcmQgZnJvbSBpdHMgcG9sZXMuIFdoZW4gdGhlc2UgamV0cyBzbGFtIGludG8gbmVhcmJ5IGR1c3QsIHRoZXkgbGlnaHQgdXAgYXMgYnJpZ2h0IEhlcmJpZy1IYXJvIG9iamVjdHMuJyxcbiAgICB2b2NhYlRlcm06ICdIZXJiaWctSGFybyBPYmplY3QnLFxuICAgIHZvY2FiRGVmOlxuICAgICAgJ0EgZ2xvd2luZyBwYXRjaCBvciBqZXQgb2YgZ2FzIGNyZWF0ZWQgd2hlbiBoaWdoLXNwZWVkIHN0cmVhbXMgZnJvbSBhIG5ld2Jvcm4gc3RhciBjcmFzaCBpbnRvIHN1cnJvdW5kaW5nIG5lYnVsYSBkdXN0LicsXG4gIH0sXG4gIHBob3RvZXZhcG9yYXRpb246IHtcbiAgICBpZDogJ3Bob3RvZXZhcG9yYXRpb24nLFxuICAgIHRpdGxlOiAnU2N1bHB0ZWQgYnkgVVYgUGhvdG9ldmFwb3JhdGlvbicsXG4gICAgYmFkZ2U6ICdORUJVTEEgRVZPTFVUSU9OJyxcbiAgICBib2R5OiAnQWJvdmUgdGhlIHBpbGxhcnMgc2l0IGdpYW50LCB1bHRyYS1ob3QgbmV3Ym9ybiBPLXN0YXJzLiBUaGVpciBmaWVyY2UgdWx0cmF2aW9sZXQgbGlnaHQgaGVhdHMgYW5kIHN0cmlwcyBhd2F5IHRoZSBvdXRlciBsYXllcnMgb2YgdGhlIGdhcyBjbG91ZHNcdTIwMTRsaWtlIG9jZWFuIHdhdmVzIGNhcnZpbmcgc2VhIGNsaWZmcy4gT3ZlciAxMDAsMDAwIHllYXJzLCB0aGlzIGVyb3Npb24gdW5jb3ZlcnMgZGVuc2UgYmFieS1zdGFyIGtub3RzIGhpZGRlbiBpbnNpZGUuJyxcbiAgICB2b2NhYlRlcm06ICdQaG90b2V2YXBvcmF0aW9uJyxcbiAgICB2b2NhYkRlZjpcbiAgICAgICdUaGUgcHJvY2VzcyB3aGVyZSBpbnRlbnNlIHVsdHJhdmlvbGV0IGxpZ2h0IGZyb20gaG90IG5lYXJieSBzdGFycyBoZWF0cyB1cCBhIGdhcyBjbG91ZCBhbmQgc2xvd2x5IGJsb3dzIGl0cyBvdXRlciBsYXllcnMgYXdheSBpbnRvIHNwYWNlLicsXG4gIH0sXG4gIG1pcmlfZHVzdDoge1xuICAgIGlkOiAnbWlyaV9kdXN0JyxcbiAgICB0aXRsZTogJ01pZC1JbmZyYXJlZCBEdXN0IEdsb3cgKE1JUkkpJyxcbiAgICBiYWRnZTogJ01JRC1JUiBTUEVDVFJPU0NPUFknLFxuICAgIGJvZHk6ICdJbiBNaWQtSW5mcmFyZWQgbGlnaHQsIGJhY2tncm91bmQgc3RhcnMgbW9zdGx5IHZhbmlzaCBhbmQgdGhlIGNvb2wgY29zbWljIGR1c3QgaXRzZWxmIGdsb3dzIGluIGR1c3R5LXJvc2UgYW5kIGNyaW1zb24uIFRoaXMgbGV0cyBhc3Ryb25vbWVycyBtYXAgd2hlcmUgdGhlIGRlbnNlc3QgZHVzdCBjb2Nvb25zIGFyZSBoaWRpbmcgdGhlIHZlcnkgeW91bmdlc3QgYmFieSBzdGFycy4nLFxuICAgIHZvY2FiVGVybTogJ1NwZWN0cm9zY29weScsXG4gICAgdm9jYWJEZWY6XG4gICAgICAnU3BsaXR0aW5nIGxpZ2h0IGludG8gaXRzIHdhdmVsZW5ndGhzXHUyMDE0bGlrZSBhIGNvc21pYyByYWluYm93XHUyMDE0dG8gbWVhc3VyZSBhIGNsb3VkXHUyMDE5cyB0ZW1wZXJhdHVyZSwgZ2FzIGRlbnNpdHksIGFuZCBjaGVtaWNhbCBpbmdyZWRpZW50cyBmcm9tIGxpZ2h0LXllYXJzIGF3YXkuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWV9FTlRSSUVTOiBHbG9zc2FyeUVudHJ5W10gPSBbXG4gIHtcbiAgICBpZDogJ21vbGVjdWxhcl9jbG91ZCcsXG4gICAgdGVybTogJ01vbGVjdWxhciBDbG91ZCcsXG4gICAgcHJvbnVuY2lhdGlvbjogJ21vaC1MRUsteXVoLWxlciBrbG93ZCcsXG4gICAgY2F0ZWdvcnk6ICdOZWJ1bGEgUGh5c2ljcycsXG4gICAgc2hvcnREZWY6ICdBIGh1Z2UsIGNvbGQgY2xvdWQgb2YgZ2FzIGFuZCBkdXN0IGluIHNwYWNlIHdoZXJlIG5ldyBzdGFycyBhcmUgYm9ybi4nLFxuICAgIGRldGFpbGVkRGVmOlxuICAgICAgJ1RoZSBQaWxsYXJzIG9mIENyZWF0aW9uIGFyZSB0b3dlcmluZyBjb2x1bW5zIG9mIGNvbGQgaHlkcm9nZW4gZ2FzIChIXHUyMDgyKSBhbmQgbWljcm9zY29waWMgZHVzdCBncmFpbnMgaW5zaWRlIHRoZSBFYWdsZSBOZWJ1bGEsIHN0cmV0Y2hpbmcgYWJvdXQgNCB0byA1IGxpZ2h0LXllYXJzIHRhbGwuJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ091ciBvd24gU3VuIGFuZCBTb2xhciBTeXN0ZW0gZm9ybWVkIGluc2lkZSBhIHNpbWlsYXIgbW9sZWN1bGFyIGNsb3VkIGFib3V0IDQuNiBiaWxsaW9uIHllYXJzIGFnbyEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdpbmZyYXJlZF9saWdodCcsXG4gICAgdGVybTogJ0luZnJhcmVkIExpZ2h0JyxcbiAgICBwcm9udW5jaWF0aW9uOiAnSU4tZnJ1aC1yZWQgbHl0JyxcbiAgICBjYXRlZ29yeTogJ0xpZ2h0ICYgVGVsZXNjb3BlcycsXG4gICAgc2hvcnREZWY6ICdMaWdodCB3aXRoIGxvbmdlciB3YXZlbGVuZ3RocyB0aGFuIHZpc2libGUgbGlnaHQgdGhhdCBjYW4gcGFzcyB0aHJvdWdoIGNvc21pYyBkdXN0LicsXG4gICAgZGV0YWlsZWREZWY6XG4gICAgICAnQmVjYXVzZSBpbmZyYXJlZCB3YXZlcyBhcmUgd2lkZXIgdGhhbiB0aW55IGludGVyc3RlbGxhciBkdXN0IGdyYWlucywgSldTVFx1MjAxOXMgTklSQ2FtIGFuZCBNSVJJIGNhbWVyYXMgY2FuIHNlZSBoaWRkZW4gc3RhcnMgYW5kIHdhcm0gZ2FzIGNvcmVzIHRoYXQgSHViYmxlXHUyMDE5cyB2aXNpYmxlIGNhbWVyYSBjYW5ub3QuJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ0ZpcmVmaWdodGVycyB1c2UgaGFuZGhlbGQgaW5mcmFyZWQgY2FtZXJhcyBpbiB0aGUgZXhhY3Qgc2FtZSB3YXlcdTIwMTR0byBzZWUgd2FybSBzaGFwZXMgcmlnaHQgdGhyb3VnaCB0aGljayBzbW9rZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwaG90b2V2YXBvcmF0aW9uJyxcbiAgICB0ZXJtOiAnUGhvdG9ldmFwb3JhdGlvbicsXG4gICAgcHJvbnVuY2lhdGlvbjogJ0ZPSC10b2gtaWgtdmFwLXVoLVJBWS1zaHVuJyxcbiAgICBjYXRlZ29yeTogJ05lYnVsYSBQaHlzaWNzJyxcbiAgICBzaG9ydERlZjogJ0ludGVuc2Ugc3RhcmxpZ2h0IGhlYXRpbmcgYW5kIGVyb2RpbmcgYXdheSBhIGNsb3VkIG9mIGdhcyBhbmQgZHVzdC4nLFxuICAgIGRldGFpbGVkRGVmOlxuICAgICAgJ0ZpZXJjZSB1bHRyYXZpb2xldCBwaG90b25zIGZyb20gbmVhcmJ5IGdpYW50IHN0YXJzIGVuZXJnaXplIHRoZSBzdXJmYWNlIG9mIHRoZSBwaWxsYXJzLCBib2lsaW5nIGdhcyBvZmYgaW50byBzcGFjZSB3aGlsZSBjb21wcmVzc2luZyBkZW5zZSB0aXBzIHdoZXJlIG5ldyBzdGFycyBjYW4gZm9ybS4nLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnSnVzdCBsaWtlIHN1bmxpZ2h0IGV2YXBvcmF0ZXMgYSBwdWRkbGUgb24gYSBob3Qgc2lkZXdhbGssIFVWIHN0YXJsaWdodCBzbG93bHkgZXZhcG9yYXRlcyBlbnRpcmUgbGlnaHQteWVhci1sb25nIGdhcyBjbG91ZHMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnb19zdGFyJyxcbiAgICB0ZXJtOiAnTy1UeXBlIEdpYW50IFN0YXInLFxuICAgIHByb251bmNpYXRpb246ICdPSC10eXAgSlktdW50IHN0YXInLFxuICAgIGNhdGVnb3J5OiAnU3RhciBCaXJ0aCcsXG4gICAgc2hvcnREZWY6ICdBbiBleHRyZW1lbHkgaG90LCBtYXNzaXZlLCBibHVlLXdoaXRlIHN0YXIgdGhhdCBwb3VycyBvdXQgZmllcmNlIHVsdHJhdmlvbGV0IGxpZ2h0LicsXG4gICAgZGV0YWlsZWREZWY6XG4gICAgICAnTG9jYXRlZCBqdXN0IGFib3ZlIHRoZSB0b3Agb2YgdGhlIFBpbGxhcnMgb2YgQ3JlYXRpb24sIGEgY2x1c3RlciBvZiB5b3VuZyBPLXN0YXJzIHNoaW5lcyB0ZW5zIG9mIHRob3VzYW5kcyBvZiB0aW1lcyBicmlnaHRlciB0aGFuIG91ciBTdW4sIHNjdWxwdGluZyB0aGUgbmVidWxhIGJlbG93LicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdPLXN0YXJzIGxpdmUgZmFzdCBhbmQgYnJpZ2h0XHUyMDE0YnVybmluZyB0aHJvdWdoIHRoZWlyIGZ1ZWwgaW4gb25seSBhIGZldyBtaWxsaW9uIHllYXJzIGNvbXBhcmVkIHRvIG91ciBTdW5cdTIwMTlzIDEwLWJpbGxpb24teWVhciBsaWZlc3Bhbi4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwcm90b3N0YXInLFxuICAgIHRlcm06ICdQcm90b3N0YXInLFxuICAgIHByb251bmNpYXRpb246ICdQUk9ILXRvaC1zdGFyJyxcbiAgICBjYXRlZ29yeTogJ1N0YXIgQmlydGgnLFxuICAgIHNob3J0RGVmOiAnQSBiYWJ5IHN0YXIgc3RpbGwgZ2F0aGVyaW5nIGdhcyBhbmQgZHVzdCBmcm9tIGl0cyBzdXJyb3VuZGluZyBjbG91ZC4nLFxuICAgIGRldGFpbGVkRGVmOlxuICAgICAgJ1doZW4gYSBkZW5zZSBwb2NrZXQgb2YgZ2FzIGNvbGxhcHNlcyB1bmRlciBpdHMgb3duIGdyYXZpdHksIGl0cyBjZW50ZXIgaGVhdHMgdXAgdG8gdGhvdXNhbmRzIG9mIGRlZ3JlZXMgS2VsdmluLiBPbmNlIGl0IGdldHMgaG90IGVub3VnaCBmb3IgbnVjbGVhciBmdXNpb24sIGl0IGJlY29tZXMgYSBmdWxsLWZsZWRnZWQgc3Rhci4nLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnQXN0cm9ub21lcnMgZXN0aW1hdGUgdGhlIGJhYnkgc3RhcnMgaW5zaWRlIHRoZSBQaWxsYXJzIG9mIENyZWF0aW9uIGFyZSBvbmx5IGEgZmV3IGh1bmRyZWQgdGhvdXNhbmQgeWVhcnMgb2xkXHUyMDE0Y29zbWljIGluZmFudHMhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnaGVyYmlnX2hhcm8nLFxuICAgIHRlcm06ICdIZXJiaWctSGFybyBPYmplY3QnLFxuICAgIHByb251bmNpYXRpb246ICdIVVItYmlnIEhBSC1yb2gnLFxuICAgIGNhdGVnb3J5OiAnU3RhciBCaXJ0aCcsXG4gICAgc2hvcnREZWY6ICdHbG93aW5nIGpldHMgb2Ygc3VwZXJzb25pYyBnYXMgYmxhc3RlZCBvdXR3YXJkIGJ5IGEgbmV3Ym9ybiBwcm90b3N0YXIuJyxcbiAgICBkZXRhaWxlZERlZjpcbiAgICAgICdBcyBhIGJhYnkgc3RhciBzcGlucyBhbmQgcHVsbHMgaW4gbWF0ZXJpYWwsIGl0IHNob290cyBuYXJyb3cgdHdpbiBiZWFtcyBvZiBob3QgZ2FzIG91dCBpbnRvIHNwYWNlIGF0IGh1bmRyZWRzIG9mIGtpbG9tZXRlcnMgcGVyIHNlY29uZCwgY3JlYXRpbmcgYnJpZ2h0IGNyaW1zb24gYW5kIGdvbGQgc2hvY2sgc3BhcmtzLicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdKV1NUIHNwb3R0ZWQgYnJpZ2h0IGNyaW1zb24gSGVyYmlnLUhhcm8gd2F2ZXMgcmlnaHQgYWxvbmcgdGhlIGVkZ2VzIG9mIHRoZSBzZWNvbmQgYW5kIHRoaXJkIFBpbGxhcnMgb2YgQ3JlYXRpb24uJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZWdnJyxcbiAgICB0ZXJtOiAnRUdHIChFdmFwb3JhdGluZyBHYXNlb3VzIEdsb2J1bGUpJyxcbiAgICBwcm9udW5jaWF0aW9uOiAnZWUtVkFQLXVoLXJheS10aW5nIEdBUy1lZS11cyBHTE9CLXlvb2wnLFxuICAgIGNhdGVnb3J5OiAnTmVidWxhIFBoeXNpY3MnLFxuICAgIHNob3J0RGVmOiAnQSBkZW5zZSwgZWdnLXNoYXBlZCBrbm90IG9mIGdhcyBhdCBhIHBpbGxhciB0aXAgdGhhdCBzaGllbGRzIGEgZm9ybWluZyBzdGFyLicsXG4gICAgZGV0YWlsZWREZWY6XG4gICAgICAnRGVuc2Uga25vdHMgcmVzaXN0IFVWIGVyb3Npb24gbG9uZ2VyIHRoYW4gdGhlIGxpZ2h0ZXIgZ2FzIGFyb3VuZCB0aGVtLCBlbWVyZ2luZyBhcyB0aW55IGZpbmdlcnRpcC1saWtlIGJ1bXBzIGFsb25nIHRoZSBlZGdlcyBvZiB0aGUgcGlsbGFyc1x1MjAxNHNvbWUgaGlkaW5nIGJhYnkgc3RhcnMgaW5zaWRlLicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdFYWNoIEVHRyBpcyByb3VnaGx5IHRoZSBzaXplIG9mIG91ciBlbnRpcmUgU29sYXIgU3lzdGVtIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NwZWN0cm9zY29weScsXG4gICAgdGVybTogJ1NwZWN0cm9zY29weScsXG4gICAgcHJvbnVuY2lhdGlvbjogJ3NwZWstVFJPUy1rdWgtcGVlJyxcbiAgICBjYXRlZ29yeTogJ0xpZ2h0ICYgVGVsZXNjb3BlcycsXG4gICAgc2hvcnREZWY6ICdBbmFseXppbmcgdGhlIHdhdmVsZW5ndGhzIG9mIGxpZ2h0IHRvIG1lYXN1cmUgdGVtcGVyYXR1cmUsIGRlbnNpdHksIGFuZCBjaGVtaXN0cnkuJyxcbiAgICBkZXRhaWxlZERlZjpcbiAgICAgICdFdmVyeSBnYXMgbW9sZWN1bGVcdTIwMTRsaWtlIGh5ZHJvZ2VuIChIXHUyMDgyKSBvciBjYXJib24gbW9ub3hpZGUgKENPKVx1MjAxNGdsb3dzIG9yIGFic29yYnMgbGlnaHQgYXQgc2lnbmF0dXJlIHdhdmVsZW5ndGhzLiBSZWFkaW5nIHRoYXQgc3BlY3RydW0gcmV2ZWFscyB3aGF0IGEgbmVidWxhIGlzIG1hZGUgb2Ygd2l0aG91dCBldmVyIHZpc2l0aW5nIGl0LicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdSZWFsIGFzdHJvbm9tZXJzIGF0IE5BU0EgYW5kIEVTQSB1c2Ugc3BlY3Ryb21ldGVycyBvbiBIdWJibGUgYW5kIEpXU1QgdG8gc3R1ZHkgZGlzdGFudCBnYWxheGllcyBhbmQgZXhvcGxhbmV0IGF0bW9zcGhlcmVzLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgaW50ZXJmYWNlIFR1dG9yaWFsU3RlcENvbmZpZyB7XG4gIGlkOiBudW1iZXI7XG4gIHRpdGxlOiBzdHJpbmc7XG4gIGluc3RydWN0aW9uOiBzdHJpbmc7XG4gIGhpbnQ6IHN0cmluZztcbn1cblxuZXhwb3J0IGNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBDb25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAwLFxuICAgIHRpdGxlOiAnU3RlcCAxIG9mIDMgXHUyMDE0IFBlZXIgVGhyb3VnaCB0aGUgRHVzdCcsXG4gICAgaW5zdHJ1Y3Rpb246XG4gICAgICAnSW4gSHViYmxlIFZpc2libGUgbGlnaHQsIHRoaWNrIGNvc21pYyBkdXN0IGhpZGVzIHRoZSBiYWJ5IHN0YXJzIGluc2lkZSB0aGUgcGlsbGFycy4gQ2xpY2sgXCJKV1NUIE5lYXItSVJcIiBiZWxvdyAob3IgcHJlc3MgMikgdG8gbG9vayB0aHJvdWdoIHRoZSBkdXN0IScsXG4gICAgaGludDogJ1RvZ2dsZSB0aGUgV2F2ZWxlbmd0aCBGaWx0ZXIgdG8gSldTVCBOZWFyLUlSJyxcbiAgfSxcbiAge1xuICAgIGlkOiAxLFxuICAgIHRpdGxlOiAnU3RlcCAyIG9mIDMgXHUyMDE0IERlcGxveSBhIFNwZWN0cm9zY29weSBQcm9iZScsXG4gICAgaW5zdHJ1Y3Rpb246XG4gICAgICAnR2xvd2luZyBwcm90b3N0YXIga25vdHMganVzdCBhcHBlYXJlZCBpbnNpZGUgdGhlIHBpbGxhciB0aXBzISBDbGljayBvciB0YXAgYW55IHB1bHNpbmcgZ29sZGVuIHJpbmcgb24gYSBwaWxsYXIgdGlwIHRvIHNjYW4gaXRzIGRlbnNpdHksIHRlbXBlcmF0dXJlLCBhbmQgdHJpZ2dlciBhIEhlcmJpZy1IYXJvIEpldCBTcGFyay4nLFxuICAgIGhpbnQ6ICdUYXAgYSBnbG93aW5nIHBpbGxhciB0aXAgdG8gcHJvYmUgZm9yIGEgcHJvdG9zdGFyJyxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIHRpdGxlOiAnU3RlcCAzIG9mIDMgXHUyMDE0IFRpbWUtTGFwc2UgRXZvbHV0aW9uJyxcbiAgICBpbnN0cnVjdGlvbjpcbiAgICAgICdHaWFudCBPLXN0YXJzIGFib3ZlIGJsYXN0IHRoZSBwaWxsYXJzIHdpdGggdWx0cmF2aW9sZXQgbGlnaHQuIFByZXNzIFBsYXkgb3IgZHJhZyB0aGUgVGltZS1MYXBzZSBzbGlkZXIgcGFzdCAzNSwwMDAgeWVhcnMgdG8gd2F0Y2ggcGhvdG9ldmFwb3JhdGlvbiBlcm9kZSB0aGUgZHVzdCBhbmQgdW5jb3ZlciBkZWVwbHkgYnVyaWVkIHN0YXJzIScsXG4gICAgaGludDogJ0FkdmFuY2UgVGltZS1MYXBzZSBFdm9sdXRpb24gdG8gd2F0Y2ggVVYgZXJvc2lvbicsXG4gIH0sXG5dO1xuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBDb25jZXB0UG9wdXAsIFByb2JlUmVhZGluZywgV2F2ZWxlbmd0aEZpbHRlciB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVFdmVudHMge1xuICAnc2NlbmU6cmVhZHknOiAoKSA9PiB2b2lkO1xuICAnZ2FtZTpzdGFydCc6ICgpID0+IHZvaWQ7XG4gICdnYW1lOnJlc3RhcnQnOiAoKSA9PiB2b2lkO1xuICAnZmlsdGVyOnJlcXVlc3QnOiAoZmlsdGVyOiBXYXZlbGVuZ3RoRmlsdGVyKSA9PiB2b2lkO1xuICAnZmlsdGVyOmNoYW5nZWQnOiAoZmlsdGVyOiBXYXZlbGVuZ3RoRmlsdGVyKSA9PiB2b2lkO1xuICAndGltZWxhcHNlOnNldCc6ICh5ZWFyczogbnVtYmVyKSA9PiB2b2lkO1xuICAndGltZWxhcHNlOnRvZ2dsZSc6IChwbGF5aW5nOiBib29sZWFuKSA9PiB2b2lkO1xuICAndGltZWxhcHNlOnVwZGF0ZWQnOiAoeWVhcnM6IG51bWJlciwgcGxheWluZzogYm9vbGVhbikgPT4gdm9pZDtcbiAgJ3Byb2JlOnJlYWRpbmcnOiAocmVhZGluZzogUHJvYmVSZWFkaW5nKSA9PiB2b2lkO1xuICAncHJvdG9zdGFyOmRpc2NvdmVyZWQnOiAoaWQ6IHN0cmluZywgY291bnQ6IG51bWJlciwgdG90YWw6IG51bWJlcikgPT4gdm9pZDtcbiAgJ2tub3Q6dW52ZWlsZWQnOiAobmFtZTogc3RyaW5nKSA9PiB2b2lkO1xuICAnY29uY2VwdDp0cmlnZ2VyJzogKHBvcHVwOiBDb25jZXB0UG9wdXApID0+IHZvaWQ7XG4gICd0dXRvcmlhbDp1cGRhdGUnOiAoc3RlcDogbnVtYmVyLCBjb21wbGV0ZWQ6IGJvb2xlYW4pID0+IHZvaWQ7XG4gICdtaXNzaW9uOmNvbXBsZXRlJzogKHNjb3JlOiBudW1iZXIpID0+IHZvaWQ7XG4gICdzZng6cGxheSc6IChrZXk6ICdmaWx0ZXJfc3dpdGNoJyB8ICdwcm9iZV9zY2FuJyB8ICdqZXRfY2hpbWUnIHwgJ3VpX2NsaWNrJyB8ICdrbm90X3JldmVhbCcpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjb25zdCBnYW1lRXZlbnRzID0gbmV3IEV2ZW50RW1pdHRlcjxHYW1lRXZlbnRzPigpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7XG4gIENPTkNFUFRfUE9QVVBTLFxuICBGSUxURVJfSU5GTyxcbiAgUFJPVE9TVEFSX0hPVFNQT1RTLFxufSBmcm9tICcuLi9kYXRhL2FzdHJvbm9teURhdGEnO1xuaW1wb3J0IHsgZ2FtZUV2ZW50cyB9IGZyb20gJy4uL2V2ZW50cyc7XG5pbXBvcnQgeyBIb3RzcG90Q29uZmlnLCBQcm9iZVJlYWRpbmcsIFdhdmVsZW5ndGhGaWx0ZXIgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBUd2lua2xlU3RhciB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBueDogbnVtYmVyO1xuICBueTogbnVtYmVyO1xuICBiYXNlQWxwaGE6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbiAgaXJCb29zdDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRXZhcFdpc3Age1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgYmFzZU54OiBudW1iZXI7XG4gIGJhc2VOeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgc2NhbGU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEhvdHNwb3RWaXN1YWwge1xuICBjb25maWc6IEhvdHNwb3RDb25maWc7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgb3V0ZXJSaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBpbm5lckNvcmU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgamV0R3JvdXA6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGpldEJlYW1BOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGpldEJlYW1COiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHB1bHNlUGhhc2U6IG51bWJlcjtcbiAgdW52ZWlsZWROb3RpZmllZDogYm9vbGVhbjtcbn1cblxuY29uc3QgV09STERfVyA9IDE5MjA7XG5jb25zdCBXT1JMRF9IID0gMTA4MDtcblxuZXhwb3J0IGNsYXNzIE5lYnVsYVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBsYXllckh1YmJsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBsYXllck5pcmNhbSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBsYXllck1pcmkhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZXJvc2lvblZlaWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdXZCZWFtczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBzdGFyczogVHdpbmtsZVN0YXJbXSA9IFtdO1xuICBwcml2YXRlIHdpc3BzOiBFdmFwV2lzcFtdID0gW107XG4gIHByaXZhdGUgaG90c3BvdHM6IE1hcDxzdHJpbmcsIEhvdHNwb3RWaXN1YWw+ID0gbmV3IE1hcCgpO1xuICBwcml2YXRlIHByb2JlQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBTaW11bGF0aW9uIHN0YXRlXG4gIHB1YmxpYyBhY3RpdmVGaWx0ZXI6IFdhdmVsZW5ndGhGaWx0ZXIgPSAnaHViYmxlJztcbiAgcHJpdmF0ZSBmaWx0ZXJXZWlnaHRzOiBSZWNvcmQ8V2F2ZWxlbmd0aEZpbHRlciwgbnVtYmVyPiA9IHtcbiAgICBodWJibGU6IDEsXG4gICAgbmlyY2FtOiAwLFxuICAgIG1pcmk6IDAsXG4gIH07XG4gIHB1YmxpYyB5ZWFyc0VsYXBzZWQgPSAwO1xuICBwdWJsaWMgdGltZUxhcHNlUGxheWluZyA9IGZhbHNlO1xuICBwdWJsaWMgZGlzY292ZXJlZElkczogU2V0PHN0cmluZz4gPSBuZXcgU2V0KCk7XG4gIHB1YmxpYyBzY29yZSA9IDA7XG4gIHB1YmxpYyBpc1BsYXlpbmcgPSBmYWxzZTtcbiAgcHVibGljIGlzUGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgc2ltVGltZSA9IDA7XG5cbiAgLy8gRWR1Y2F0aW9uYWwgcHJvZ3Jlc3Npb24gc3RhdGVcbiAgcHJpdmF0ZSBzaG93bkNvbmNlcHRzOiBTZXQ8c3RyaW5nPiA9IG5ldyBTZXQoKTtcbiAgcHVibGljIHR1dG9yaWFsU3RlcCA9IDA7XG4gIHB1YmxpYyB0dXRvcmlhbENvbXBsZXRlZCA9IGZhbHNlO1xuXG4gIC8vIENhbWVyYSBwYW4gc3RhdGUgZm9yIG5hcnJvdy9wb3J0cmFpdCB2aWV3cG9ydHNcbiAgcHJpdmF0ZSBwYW5PZmZzZXRYID0gMDtcbiAgcHJpdmF0ZSBwYW5PZmZzZXRZID0gMDtcbiAgcHJpdmF0ZSBtYXhQYW5YID0gMDtcbiAgcHJpdmF0ZSBtYXhQYW5ZID0gMDtcbiAgcHJpdmF0ZSBpc0RyYWdnaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgZHJhZ01vdmVkID0gZmFsc2U7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WCA9IDA7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WSA9IDA7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0UGFuWCA9IDA7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0UGFuWSA9IDA7XG4gIHByaXZhdGUgY292ZXJTY2FsZSA9IDE7XG4gIHByaXZhdGUgd29ybGRPcmlnaW5YID0gMDtcbiAgcHJpdmF0ZSB3b3JsZE9yaWdpblkgPSAwO1xuXG4gIHByaXZhdGUgYm91bmRSZXNpemU/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdOZWJ1bGFTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BpbGxhcnNfaHViYmxlJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9waWxsYXJzX2h1YmJsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BpbGxhcnNfbmlyY2FtJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9waWxsYXJzX25pcmNhbS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BpbGxhcnNfbWlyaScsICdhc3NldHMvYmFja2dyb3VuZHMvcGlsbGFyc19taXJpLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIHN0YXRlIHNhZmVseSBmb3Igc2NlbmUgcmVzdGFydHNcbiAgICB0aGlzLmFjdGl2ZUZpbHRlciA9ICdodWJibGUnO1xuICAgIHRoaXMuZmlsdGVyV2VpZ2h0cyA9IHsgaHViYmxlOiAxLCBuaXJjYW06IDAsIG1pcmk6IDAgfTtcbiAgICB0aGlzLnllYXJzRWxhcHNlZCA9IDA7XG4gICAgdGhpcy50aW1lTGFwc2VQbGF5aW5nID0gZmFsc2U7XG4gICAgdGhpcy5kaXNjb3ZlcmVkSWRzID0gbmV3IFNldCgpO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuaXNQbGF5aW5nID0gZmFsc2U7XG4gICAgdGhpcy5pc1BhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2ltVGltZSA9IDA7XG4gICAgdGhpcy5zaG93bkNvbmNlcHRzID0gbmV3IFNldCgpO1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICB0aGlzLnR1dG9yaWFsQ29tcGxldGVkID0gZmFsc2U7XG4gICAgdGhpcy5wYW5PZmZzZXRYID0gMDtcbiAgICB0aGlzLnBhbk9mZnNldFkgPSAwO1xuICAgIHRoaXMudXZCZWFtcyA9IFtdO1xuICAgIHRoaXMuc3RhcnMgPSBbXTtcbiAgICB0aGlzLndpc3BzID0gW107XG4gICAgdGhpcy5ob3RzcG90cyA9IG5ldyBNYXAoKTtcblxuICAgIHRoaXMuY3JlYXRlUHJvY2VkdXJhbFRleHR1cmVzKCk7XG4gICAgdGhpcy5idWlsZE5lYnVsYUxheWVycygpO1xuICAgIHRoaXMuYnVpbGRVVkJlYW1zKCk7XG4gICAgdGhpcy5idWlsZFN0YXJmaWVsZCgpO1xuICAgIHRoaXMuYnVpbGRQaG90b2V2YXBvcmF0aW9uV2lzcHMoKTtcbiAgICB0aGlzLmJ1aWxkSG90c3BvdHMoKTtcblxuICAgIHRoaXMucHJvYmVDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMzApO1xuXG4gICAgdGhpcy5zZXR1cElucHV0KCk7XG4gICAgdGhpcy5zZXR1cEV2ZW50TGlzdGVuZXJzKCk7XG5cbiAgICB0aGlzLnVwZGF0ZUxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5ib3VuZFJlc2l6ZSA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy51cGRhdGVMYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmJvdW5kUmVzaXplKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoUGhhc2VyLlNjZW5lcy5FdmVudHMuU0hVVERPV04sICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmJvdW5kUmVzaXplKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmJvdW5kUmVzaXplKTtcbiAgICAgIH1cbiAgICAgIHRoaXMucmVtb3ZlRXZlbnRMaXN0ZW5lcnMoKTtcbiAgICB9KTtcblxuICAgIGdhbWVFdmVudHMuZW1pdCgnc2NlbmU6cmVhZHknKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUHJvY2VkdXJhbFRleHR1cmVzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3NvZnRfZ2xvdycpKSB7XG4gICAgICBjb25zdCBjID0gdGhpcy50ZXh0dXJlcy5jcmVhdGVDYW52YXMoJ3NvZnRfZ2xvdycsIDEyOCwgMTI4KTtcbiAgICAgIGlmIChjKSB7XG4gICAgICAgIGNvbnN0IGN0eCA9IGMuZ2V0Q29udGV4dCgpO1xuICAgICAgICBjb25zdCBnID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDY0LCA2NCwgMiwgNjQsIDY0LCA2NCk7XG4gICAgICAgIGcuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwyNTUsMjU1LDEpJyk7XG4gICAgICAgIGcuYWRkQ29sb3JTdG9wKDAuMjUsICdyZ2JhKDI1NSwyNDQsMjEwLDAuNjUpJyk7XG4gICAgICAgIGcuYWRkQ29sb3JTdG9wKDAuNiwgJ3JnYmEoMjU1LDE4MCw5MCwwLjE4KScpO1xuICAgICAgICBnLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsMTgwLDkwLDApJyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBnO1xuICAgICAgICBjdHguZmlsbFJlY3QoMCwgMCwgMTI4LCAxMjgpO1xuICAgICAgICBjLnJlZnJlc2goKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdqZXRfYmVhbScpKSB7XG4gICAgICBjb25zdCBjID0gdGhpcy50ZXh0dXJlcy5jcmVhdGVDYW52YXMoJ2pldF9iZWFtJywgMjU2LCAzMik7XG4gICAgICBpZiAoYykge1xuICAgICAgICBjb25zdCBjdHggPSBjLmdldENvbnRleHQoKTtcbiAgICAgICAgY29uc3QgZyA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCAxNiwgMjU2LCAxNik7XG4gICAgICAgIGcuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwyNTUsMjQ1LDAuOTUpJyk7XG4gICAgICAgIGcuYWRkQ29sb3JTdG9wKDAuMjIsICdyZ2JhKDI1NSwxOTUsMTEwLDAuODUpJyk7XG4gICAgICAgIGcuYWRkQ29sb3JTdG9wKDAuNiwgJ3JnYmEoMjQ0LDExNCwxNDQsMC40NSknKTtcbiAgICAgICAgZy5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjQ0LDExNCwxNDQsMCknKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGc7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbygwLCAxMyk7XG4gICAgICAgIGN0eC5saW5lVG8oMjU2LCA0KTtcbiAgICAgICAgY3R4LmxpbmVUbygyNTYsIDI4KTtcbiAgICAgICAgY3R4LmxpbmVUbygwLCAxOSk7XG4gICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgYy5yZWZyZXNoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygndXZfc2hhZnQnKSkge1xuICAgICAgY29uc3QgYyA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCd1dl9zaGFmdCcsIDE2MCwgNTEyKTtcbiAgICAgIGlmIChjKSB7XG4gICAgICAgIGNvbnN0IGN0eCA9IGMuZ2V0Q29udGV4dCgpO1xuICAgICAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDgwLCAwLCA4MCwgNTEyKTtcbiAgICAgICAgZy5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMTQ3LDIxNSwyNTUsMC41MiknKTtcbiAgICAgICAgZy5hZGRDb2xvclN0b3AoMC40NSwgJ3JnYmEoNTYsMTg5LDI0OCwwLjE4KScpO1xuICAgICAgICBnLmFkZENvbG9yU3RvcCgxLCAncmdiYSg1NiwxODksMjQ4LDApJyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBnO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oNDIsIDApO1xuICAgICAgICBjdHgubGluZVRvKDExOCwgMCk7XG4gICAgICAgIGN0eC5saW5lVG8oMTYwLCA1MTIpO1xuICAgICAgICBjdHgubGluZVRvKDAsIDUxMik7XG4gICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgYy5yZWZyZXNoKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZE5lYnVsYUxheWVycygpOiB2b2lkIHtcbiAgICB0aGlzLmxheWVySHViYmxlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3BpbGxhcnNfaHViYmxlJykuc2V0T3JpZ2luKDAsIDApLnNldERlcHRoKDEpO1xuICAgIHRoaXMubGF5ZXJOaXJjYW0gPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncGlsbGFyc19uaXJjYW0nKS5zZXRPcmlnaW4oMCwgMCkuc2V0RGVwdGgoMikuc2V0QWxwaGEoMCk7XG4gICAgdGhpcy5sYXllck1pcmkgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncGlsbGFyc19taXJpJykuc2V0T3JpZ2luKDAsIDApLnNldERlcHRoKDMpLnNldEFscGhhKDApO1xuICAgIHRoaXMuZXJvc2lvblZlaWwgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFVWQmVhbXMoKTogdm9pZCB7XG4gICAgY29uc3QgYmVhbUNvbmZpZ3MgPSBbXG4gICAgICB7IG54OiAwLjQ0LCBhbmdsZTogMTYsIHdpZHRoOiAxLjUgfSxcbiAgICAgIHsgbng6IDAuNTYsIGFuZ2xlOiAxMiwgd2lkdGg6IDEuOSB9LFxuICAgICAgeyBueDogMC42OSwgYW5nbGU6IDgsIHdpZHRoOiAxLjYgfSxcbiAgICAgIHsgbng6IDAuMzQsIGFuZ2xlOiAyMSwgd2lkdGg6IDEuMiB9LFxuICAgIF07XG4gICAgZm9yIChjb25zdCBjZmcgb2YgYmVhbUNvbmZpZ3MpIHtcbiAgICAgIGNvbnN0IGJlYW0gPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoMCwgMCwgJ3V2X3NoYWZ0JylcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAgIC5zZXREZXB0aCg1KVxuICAgICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERClcbiAgICAgICAgLnNldEFuZ2xlKGNmZy5hbmdsZSlcbiAgICAgICAgLnNldEFscGhhKDAuMTQpO1xuICAgICAgYmVhbS5zZXREYXRhKCdjZmcnLCBjZmcpO1xuICAgICAgdGhpcy51dkJlYW1zLnB1c2goYmVhbSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFN0YXJmaWVsZCgpOiB2b2lkIHtcbiAgICBjb25zdCBjb3VudCA9IDQ4O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgLy8gRGV0ZXJtaW5pc3RpYyBwc2V1ZG8tcmFuZG9tIHNjYXR0ZXIgc28gbGF5b3V0IGlzIGNvbnNpc3RlbnQgJiBhcnRpc3RpY1xuICAgICAgY29uc3Qgc2VlZCA9IChpICsgMSkgKiA5MzAxICsgNDkyOTc7XG4gICAgICBjb25zdCBueCA9ICgoc2VlZCAlIDEwMDApIC8gMTAwMCkgKiAwLjk2ICsgMC4wMjtcbiAgICAgIGNvbnN0IG55ID0gKCgoc2VlZCAqIDcpICUgMTAwMCkgLyAxMDAwKSAqIDAuOTIgKyAwLjA0O1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKDAsIDAsICdzb2Z0X2dsb3cnKVxuICAgICAgICAuc2V0RGVwdGgoNilcbiAgICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpXG4gICAgICAgIC5zZXRTY2FsZSgwLjA4ICsgKGkgJSA1KSAqIDAuMDM1KTtcbiAgICAgIGNvbnN0IHRpbnQgPSBpICUgMyA9PT0gMCA/IDB4ZmVmM2M3IDogaSAlIDMgPT09IDEgPyAweGJhZTZmZCA6IDB4ZmRhNGFmO1xuICAgICAgc3ByaXRlLnNldFRpbnQodGludCk7XG4gICAgICB0aGlzLnN0YXJzLnB1c2goe1xuICAgICAgICBzcHJpdGUsXG4gICAgICAgIG54LFxuICAgICAgICBueSxcbiAgICAgICAgYmFzZUFscGhhOiAwLjI1ICsgKGkgJSA0KSAqIDAuMTQsXG4gICAgICAgIHNwZWVkOiAxLjEgKyAoaSAlIDYpICogMC4zOCxcbiAgICAgICAgcGhhc2U6IGkgKiAxLjEzLFxuICAgICAgICBpckJvb3N0OiBpICUgMiA9PT0gMCA/IDEuNDUgOiAwLjksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkUGhvdG9ldmFwb3JhdGlvbldpc3BzKCk6IHZvaWQge1xuICAgIC8vIFdpc3BzIG9yaWdpbmF0ZSBhbG9uZyB0aGUgVVYtbGl0IHVwcGVyIHJpbXMgb2YgdGhlIHRocmVlIHBpbGxhcnNcbiAgICBjb25zdCByaW1Qb2ludHMgPSBbXG4gICAgICB7IG54OiAwLjY2LCBueTogMC4xNCB9LFxuICAgICAgeyBueDogMC42MSwgbnk6IDAuMTkgfSxcbiAgICAgIHsgbng6IDAuNTIsIG55OiAwLjMxIH0sXG4gICAgICB7IG54OiAwLjQ0LCBueTogMC4zOSB9LFxuICAgICAgeyBueDogMC43Miwgbnk6IDAuNDEgfSxcbiAgICAgIHsgbng6IDAuNjYsIG55OiAwLjQ4IH0sXG4gICAgICB7IG54OiAwLjcxLCBueTogMC42NCB9LFxuICAgICAgeyBueDogMC4zMCwgbnk6IDAuNjkgfSxcbiAgICBdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjQ7IGkrKykge1xuICAgICAgY29uc3Qgb3JpZ2luID0gcmltUG9pbnRzW2kgJSByaW1Qb2ludHMubGVuZ3RoXTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgwLCAwLCAnc29mdF9nbG93JylcbiAgICAgICAgLnNldERlcHRoKDcpXG4gICAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgICAuc2V0VGludChpICUgMiA9PT0gMCA/IDB4N2RkM2ZjIDogMHhmZGU2OGEpXG4gICAgICAgIC5zZXRBbHBoYSgwKTtcbiAgICAgIHRoaXMud2lzcHMucHVzaCh7XG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgYmFzZU54OiBvcmlnaW4ubnggKyAoKGkgJSAzKSAtIDEpICogMC4wMTUsXG4gICAgICAgIGJhc2VOeTogb3JpZ2luLm55ICsgKChpICUgNSkgLSAyKSAqIDAuMDA4LFxuICAgICAgICB2eDogLTAuMDA0IC0gKGkgJSA0KSAqIDAuMDAyLFxuICAgICAgICB2eTogLTAuMDE0IC0gKGkgJSA1KSAqIDAuMDA0LFxuICAgICAgICBsaWZlOiAoaSAvIDI0KSAqIDQuNSxcbiAgICAgICAgbWF4TGlmZTogNC41LFxuICAgICAgICBzY2FsZTogMC4yMiArIChpICUgNCkgKiAwLjA5LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEhvdHNwb3RzKCk6IHZvaWQge1xuICAgIGZvciAobGV0IGlkeCA9IDA7IGlkeCA8IFBST1RPU1RBUl9IT1RTUE9UUy5sZW5ndGg7IGlkeCsrKSB7XG4gICAgICBjb25zdCBjZmcgPSBQUk9UT1NUQVJfSE9UU1BPVFNbaWR4XTtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxNCk7XG5cbiAgICAgIGNvbnN0IGpldEdyb3VwID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldEFscGhhKDApO1xuICAgICAgY29uc3QgamV0QmVhbUEgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoMCwgMCwgJ2pldF9iZWFtJylcbiAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgICAuc2V0VGludChjZmcuamV0Q29sb3JIZXgpXG4gICAgICAgIC5zZXRBbmdsZShjZmcuamV0QW5nbGVEZWcpXG4gICAgICAgIC5zZXRTY2FsZSgwLjU1LCAwLjYpO1xuICAgICAgY29uc3QgamV0QmVhbUIgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoMCwgMCwgJ2pldF9iZWFtJylcbiAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgICAuc2V0VGludChjZmcuamV0Q29sb3JIZXgpXG4gICAgICAgIC5zZXRBbmdsZShjZmcuamV0QW5nbGVEZWcgKyAxODApXG4gICAgICAgIC5zZXRTY2FsZSgwLjU1LCAwLjYpO1xuICAgICAgamV0R3JvdXAuYWRkKFtqZXRCZWFtQSwgamV0QmVhbUJdKTtcblxuICAgICAgY29uc3Qgb3V0ZXJSaW5nID0gdGhpcy5hZGQuY2lyY2xlKDAsIDAsIDIyLCBjZmcuamV0Q29sb3JIZXgsIDAuMDgpO1xuICAgICAgb3V0ZXJSaW5nLnNldFN0cm9rZVN0eWxlKDIsIGNmZy5qZXRDb2xvckhleCwgMC44NSk7XG5cbiAgICAgIGNvbnN0IGlubmVyQ29yZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgwLCAwLCAnc29mdF9nbG93JylcbiAgICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpXG4gICAgICAgIC5zZXRUaW50KGNmZy5qZXRDb2xvckhleClcbiAgICAgICAgLnNldFNjYWxlKDAuMzIpO1xuXG4gICAgICBjb250YWluZXIuYWRkKFtqZXRHcm91cCwgb3V0ZXJSaW5nLCBpbm5lckNvcmVdKTtcblxuICAgICAgdGhpcy5ob3RzcG90cy5zZXQoY2ZnLmlkLCB7XG4gICAgICAgIGNvbmZpZzogY2ZnLFxuICAgICAgICBjb250YWluZXIsXG4gICAgICAgIG91dGVyUmluZyxcbiAgICAgICAgaW5uZXJDb3JlLFxuICAgICAgICBqZXRHcm91cCxcbiAgICAgICAgamV0QmVhbUEsXG4gICAgICAgIGpldEJlYW1CLFxuICAgICAgICBwdWxzZVBoYXNlOiBpZHggKiAwLjksXG4gICAgICAgIHVudmVpbGVkTm90aWZpZWQ6IGNmZy5taW5ZZWFyc1RvUmV2ZWFsID09PSAwLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cElucHV0KCk6IHZvaWQge1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNQbGF5aW5nIHx8IHRoaXMuaXNQYXVzZWQpIHJldHVybjtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZyA9IHRydWU7XG4gICAgICB0aGlzLmRyYWdNb3ZlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5kcmFnU3RhcnRYID0gcG9pbnRlci54O1xuICAgICAgdGhpcy5kcmFnU3RhcnRZID0gcG9pbnRlci55O1xuICAgICAgdGhpcy5kcmFnU3RhcnRQYW5YID0gdGhpcy5wYW5PZmZzZXRYO1xuICAgICAgdGhpcy5kcmFnU3RhcnRQYW5ZID0gdGhpcy5wYW5PZmZzZXRZO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5pc0RyYWdnaW5nIHx8ICF0aGlzLmlzUGxheWluZyB8fCB0aGlzLmlzUGF1c2VkKSByZXR1cm47XG4gICAgICBjb25zdCBkeCA9IHBvaW50ZXIueCAtIHRoaXMuZHJhZ1N0YXJ0WDtcbiAgICAgIGNvbnN0IGR5ID0gcG9pbnRlci55IC0gdGhpcy5kcmFnU3RhcnRZO1xuICAgICAgaWYgKE1hdGguaHlwb3QoZHgsIGR5KSA+IDgpIHtcbiAgICAgICAgdGhpcy5kcmFnTW92ZWQgPSB0cnVlO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuZHJhZ01vdmVkICYmICh0aGlzLm1heFBhblggPiAyIHx8IHRoaXMubWF4UGFuWSA+IDIpKSB7XG4gICAgICAgIHRoaXMucGFuT2Zmc2V0WCA9IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgICAgIHRoaXMuZHJhZ1N0YXJ0UGFuWCArIGR4LFxuICAgICAgICAgIC10aGlzLm1heFBhblgsXG4gICAgICAgICAgdGhpcy5tYXhQYW5YXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMucGFuT2Zmc2V0WSA9IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgICAgIHRoaXMuZHJhZ1N0YXJ0UGFuWSArIGR5LFxuICAgICAgICAgIC10aGlzLm1heFBhblksXG4gICAgICAgICAgdGhpcy5tYXhQYW5ZXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMucG9zaXRpb25Xb3JsZE9iamVjdHMoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmlzRHJhZ2dpbmcpIHJldHVybjtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgICAgaWYgKCF0aGlzLmlzUGxheWluZyB8fCB0aGlzLmlzUGF1c2VkKSByZXR1cm47XG4gICAgICBpZiAoIXRoaXMuZHJhZ01vdmVkKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlQ2FudmFzUHJvYmUocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIDEvMi8zIGZvciB3YXZlbGVuZ3RoIGZpbHRlcnMsIFNwYWNlIGZvciBUaW1lLUxhcHNlXG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tT05FJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuaXNQbGF5aW5nKSB0aGlzLnNldEZpbHRlcignaHViYmxlJyk7XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tVFdPJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuaXNQbGF5aW5nKSB0aGlzLnNldEZpbHRlcignbmlyY2FtJyk7XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tVEhSRUUnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5pc1BsYXlpbmcpIHRoaXMuc2V0RmlsdGVyKCdtaXJpJyk7XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tU1BBQ0UnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5pc1BsYXlpbmcpIHRoaXMuc2V0VGltZUxhcHNlUGxheWluZyghdGhpcy50aW1lTGFwc2VQbGF5aW5nKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb25GaWx0ZXJSZXF1ZXN0ID0gKGZpbHRlcjogV2F2ZWxlbmd0aEZpbHRlcik6IHZvaWQgPT4ge1xuICAgIHRoaXMuc2V0RmlsdGVyKGZpbHRlcik7XG4gIH07XG5cbiAgcHJpdmF0ZSBvblRpbWVMYXBzZVNldCA9ICh5ZWFyczogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgdGhpcy5zZXRZZWFyc0VsYXBzZWQoeWVhcnMpO1xuICB9O1xuXG4gIHByaXZhdGUgb25UaW1lTGFwc2VUb2dnbGUgPSAocGxheWluZzogYm9vbGVhbik6IHZvaWQgPT4ge1xuICAgIHRoaXMuc2V0VGltZUxhcHNlUGxheWluZyhwbGF5aW5nKTtcbiAgfTtcblxuICBwcml2YXRlIG9uR2FtZVN0YXJ0ID0gKCk6IHZvaWQgPT4ge1xuICAgIHRoaXMuaXNQbGF5aW5nID0gdHJ1ZTtcbiAgICBnYW1lRXZlbnRzLmVtaXQoJ3R1dG9yaWFsOnVwZGF0ZScsIHRoaXMudHV0b3JpYWxTdGVwLCB0aGlzLnR1dG9yaWFsQ29tcGxldGVkKTtcbiAgICBnYW1lRXZlbnRzLmVtaXQoJ2ZpbHRlcjpjaGFuZ2VkJywgdGhpcy5hY3RpdmVGaWx0ZXIpO1xuICAgIGdhbWVFdmVudHMuZW1pdCgndGltZWxhcHNlOnVwZGF0ZWQnLCB0aGlzLnllYXJzRWxhcHNlZCwgdGhpcy50aW1lTGFwc2VQbGF5aW5nKTtcbiAgfTtcblxuICBwcml2YXRlIG9uR2FtZVJlc3RhcnQgPSAoKTogdm9pZCA9PiB7XG4gICAgdGhpcy5zY2VuZS5yZXN0YXJ0KCk7XG4gIH07XG5cbiAgcHJpdmF0ZSBzZXR1cEV2ZW50TGlzdGVuZXJzKCk6IHZvaWQge1xuICAgIGdhbWVFdmVudHMub24oJ2ZpbHRlcjpyZXF1ZXN0JywgdGhpcy5vbkZpbHRlclJlcXVlc3QpO1xuICAgIGdhbWVFdmVudHMub24oJ3RpbWVsYXBzZTpzZXQnLCB0aGlzLm9uVGltZUxhcHNlU2V0KTtcbiAgICBnYW1lRXZlbnRzLm9uKCd0aW1lbGFwc2U6dG9nZ2xlJywgdGhpcy5vblRpbWVMYXBzZVRvZ2dsZSk7XG4gICAgZ2FtZUV2ZW50cy5vbignZ2FtZTpzdGFydCcsIHRoaXMub25HYW1lU3RhcnQpO1xuICAgIGdhbWVFdmVudHMub24oJ2dhbWU6cmVzdGFydCcsIHRoaXMub25HYW1lUmVzdGFydCk7XG4gIH1cblxuICBwcml2YXRlIHJlbW92ZUV2ZW50TGlzdGVuZXJzKCk6IHZvaWQge1xuICAgIGdhbWVFdmVudHMub2ZmKCdmaWx0ZXI6cmVxdWVzdCcsIHRoaXMub25GaWx0ZXJSZXF1ZXN0KTtcbiAgICBnYW1lRXZlbnRzLm9mZigndGltZWxhcHNlOnNldCcsIHRoaXMub25UaW1lTGFwc2VTZXQpO1xuICAgIGdhbWVFdmVudHMub2ZmKCd0aW1lbGFwc2U6dG9nZ2xlJywgdGhpcy5vblRpbWVMYXBzZVRvZ2dsZSk7XG4gICAgZ2FtZUV2ZW50cy5vZmYoJ2dhbWU6c3RhcnQnLCB0aGlzLm9uR2FtZVN0YXJ0KTtcbiAgICBnYW1lRXZlbnRzLm9mZignZ2FtZTpyZXN0YXJ0JywgdGhpcy5vbkdhbWVSZXN0YXJ0KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVMYXlvdXQod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzY2FsZVggPSB3aWR0aCAvIFdPUkxEX1c7XG4gICAgY29uc3Qgc2NhbGVZID0gaGVpZ2h0IC8gV09STERfSDtcbiAgICB0aGlzLmNvdmVyU2NhbGUgPSBNYXRoLm1heChzY2FsZVgsIHNjYWxlWSk7XG5cbiAgICBjb25zdCByZW5kZXJlZFcgPSBXT1JMRF9XICogdGhpcy5jb3ZlclNjYWxlO1xuICAgIGNvbnN0IHJlbmRlcmVkSCA9IFdPUkxEX0ggKiB0aGlzLmNvdmVyU2NhbGU7XG4gICAgdGhpcy5tYXhQYW5YID0gTWF0aC5tYXgoMCwgKHJlbmRlcmVkVyAtIHdpZHRoKSAqIDAuNSk7XG4gICAgdGhpcy5tYXhQYW5ZID0gTWF0aC5tYXgoMCwgKHJlbmRlcmVkSCAtIGhlaWdodCkgKiAwLjUpO1xuXG4gICAgLy8gT24gcG9ydHJhaXQgcGhvbmVzLCBnZW50bHkgYmlhcyBmcmFtaW5nIHRvd2FyZCB0aGUgMyBwaWxsYXJzIGNlbnRlciAobnggfiAwLjU0KVxuICAgIGlmICh3aWR0aCA8IGhlaWdodCAmJiB0aGlzLnBhbk9mZnNldFggPT09IDApIHtcbiAgICAgIGNvbnN0IHRhcmdldEJpYXMgPSAtMC4wNCAqIHJlbmRlcmVkVztcbiAgICAgIHRoaXMucGFuT2Zmc2V0WCA9IFBoYXNlci5NYXRoLkNsYW1wKHRhcmdldEJpYXMsIC10aGlzLm1heFBhblgsIHRoaXMubWF4UGFuWCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucGFuT2Zmc2V0WCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucGFuT2Zmc2V0WCwgLXRoaXMubWF4UGFuWCwgdGhpcy5tYXhQYW5YKTtcbiAgICAgIHRoaXMucGFuT2Zmc2V0WSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucGFuT2Zmc2V0WSwgLXRoaXMubWF4UGFuWSwgdGhpcy5tYXhQYW5ZKTtcbiAgICB9XG5cbiAgICB0aGlzLnBvc2l0aW9uV29ybGRPYmplY3RzKCk7XG4gIH1cblxuICBwcml2YXRlIHBvc2l0aW9uV29ybGRPYmplY3RzKCk6IHZvaWQge1xuICAgIGNvbnN0IHdpZHRoID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoZWlnaHQgPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCByZW5kZXJlZFcgPSBXT1JMRF9XICogdGhpcy5jb3ZlclNjYWxlO1xuICAgIGNvbnN0IHJlbmRlcmVkSCA9IFdPUkxEX0ggKiB0aGlzLmNvdmVyU2NhbGU7XG5cbiAgICAvLyBTbGlnaHQgdmVydGljYWwgcmVjZXNzaW9uIGFzIHBpbGxhcnMgZXJvZGUgb3ZlciAxMDAsMDAwIHllYXJzXG4gICAgY29uc3QgZXJvc2lvbkZyYWMgPSB0aGlzLnllYXJzRWxhcHNlZCAvIDEwMDAwMDtcbiAgICBjb25zdCBlcm9zaW9uU2hpZnRZID0gZXJvc2lvbkZyYWMgKiAxOCAqIHRoaXMuY292ZXJTY2FsZTtcblxuICAgIHRoaXMud29ybGRPcmlnaW5YID0gKHdpZHRoIC0gcmVuZGVyZWRXKSAqIDAuNSArIHRoaXMucGFuT2Zmc2V0WDtcbiAgICB0aGlzLndvcmxkT3JpZ2luWSA9IChoZWlnaHQgLSByZW5kZXJlZEgpICogMC41ICsgdGhpcy5wYW5PZmZzZXRZICsgZXJvc2lvblNoaWZ0WTtcblxuICAgIGZvciAoY29uc3QgbGF5ZXIgb2YgW3RoaXMubGF5ZXJIdWJibGUsIHRoaXMubGF5ZXJOaXJjYW0sIHRoaXMubGF5ZXJNaXJpXSkge1xuICAgICAgbGF5ZXIuc2V0UG9zaXRpb24odGhpcy53b3JsZE9yaWdpblgsIHRoaXMud29ybGRPcmlnaW5ZKTtcbiAgICAgIGxheWVyLnNldFNjYWxlKHRoaXMuY292ZXJTY2FsZSk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBiZWFtIG9mIHRoaXMudXZCZWFtcykge1xuICAgICAgY29uc3QgY2ZnID0gYmVhbS5nZXREYXRhKCdjZmcnKSBhcyB7IG54OiBudW1iZXI7IGFuZ2xlOiBudW1iZXI7IHdpZHRoOiBudW1iZXIgfTtcbiAgICAgIGJlYW0uc2V0UG9zaXRpb24odGhpcy53b3JsZE9yaWdpblggKyBjZmcubnggKiByZW5kZXJlZFcsIE1hdGgubWluKDAsIHRoaXMud29ybGRPcmlnaW5ZIC0gMjApKTtcbiAgICAgIGJlYW0uc2V0U2NhbGUoY2ZnLndpZHRoICogdGhpcy5jb3ZlclNjYWxlLCAoaGVpZ2h0IC8gNDQwKSAqIDEuMTUpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnN0YXJzKSB7XG4gICAgICBzLnNwcml0ZS5zZXRQb3NpdGlvbihcbiAgICAgICAgdGhpcy53b3JsZE9yaWdpblggKyBzLm54ICogcmVuZGVyZWRXLFxuICAgICAgICB0aGlzLndvcmxkT3JpZ2luWSArIHMubnkgKiByZW5kZXJlZEhcbiAgICAgICk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBocyBvZiB0aGlzLmhvdHNwb3RzLnZhbHVlcygpKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLm5vcm1Ub1NjcmVlbihocy5jb25maWcubngsIGhzLmNvbmZpZy5ueSk7XG4gICAgICBocy5jb250YWluZXIuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG5vcm1Ub1NjcmVlbihueDogbnVtYmVyLCBueTogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogdGhpcy53b3JsZE9yaWdpblggKyBueCAqIFdPUkxEX1cgKiB0aGlzLmNvdmVyU2NhbGUsXG4gICAgICB5OiB0aGlzLndvcmxkT3JpZ2luWSArIG55ICogV09STERfSCAqIHRoaXMuY292ZXJTY2FsZSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzY3JlZW5Ub05vcm0oeDogbnVtYmVyLCB5OiBudW1iZXIpOiB7IG54OiBudW1iZXI7IG55OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIG54OiAoeCAtIHRoaXMud29ybGRPcmlnaW5YKSAvIChXT1JMRF9XICogdGhpcy5jb3ZlclNjYWxlKSxcbiAgICAgIG55OiAoeSAtIHRoaXMud29ybGRPcmlnaW5ZKSAvIChXT1JMRF9IICogdGhpcy5jb3ZlclNjYWxlKSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHNldEZpbHRlcihmaWx0ZXI6IFdhdmVsZW5ndGhGaWx0ZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hY3RpdmVGaWx0ZXIgPT09IGZpbHRlcikgcmV0dXJuO1xuICAgIHRoaXMuYWN0aXZlRmlsdGVyID0gZmlsdGVyO1xuICAgIGdhbWVFdmVudHMuZW1pdCgnc2Z4OnBsYXknLCAnZmlsdGVyX3N3aXRjaCcpO1xuICAgIGdhbWVFdmVudHMuZW1pdCgnZmlsdGVyOmNoYW5nZWQnLCBmaWx0ZXIpO1xuXG4gICAgLy8gVHV0b3JpYWwgU3RlcCAwIC0+IDEgd2hlbiBzd2l0Y2hpbmcgdG8gTmVhci1JUiBvciBNaWQtSVJcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDAgJiYgKGZpbHRlciA9PT0gJ25pcmNhbScgfHwgZmlsdGVyID09PSAnbWlyaScpKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDE7XG4gICAgICBnYW1lRXZlbnRzLmVtaXQoJ3R1dG9yaWFsOnVwZGF0ZScsIHRoaXMudHV0b3JpYWxTdGVwLCB0aGlzLnR1dG9yaWFsQ29tcGxldGVkKTtcbiAgICB9XG5cbiAgICBpZiAoZmlsdGVyID09PSAnbmlyY2FtJykge1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ2luZnJhcmVkX2xpZ2h0Jyk7XG4gICAgfSBlbHNlIGlmIChmaWx0ZXIgPT09ICdtaXJpJykge1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ21pcmlfZHVzdCcpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRZZWFyc0VsYXBzZWQoeWVhcnM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLnJvdW5kKHllYXJzKSwgMCwgMTAwMDAwKTtcbiAgICBpZiAoY2xhbXBlZCA9PT0gdGhpcy55ZWFyc0VsYXBzZWQpIHJldHVybjtcbiAgICBjb25zdCBwcmV2ID0gdGhpcy55ZWFyc0VsYXBzZWQ7XG4gICAgdGhpcy55ZWFyc0VsYXBzZWQgPSBjbGFtcGVkO1xuICAgIHRoaXMucG9zaXRpb25Xb3JsZE9iamVjdHMoKTtcbiAgICBnYW1lRXZlbnRzLmVtaXQoJ3RpbWVsYXBzZTp1cGRhdGVkJywgdGhpcy55ZWFyc0VsYXBzZWQsIHRoaXMudGltZUxhcHNlUGxheWluZyk7XG5cbiAgICBpZiAoY2xhbXBlZCA+PSAxNTAwMCAmJiBwcmV2IDwgMTUwMDApIHtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKCdwaG90b2V2YXBvcmF0aW9uJyk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwID09PSAyICYmIGNsYW1wZWQgPj0gMzAwMDApIHtcbiAgICAgIHRoaXMudHV0b3JpYWxDb21wbGV0ZWQgPSB0cnVlO1xuICAgICAgZ2FtZUV2ZW50cy5lbWl0KCd0dXRvcmlhbDp1cGRhdGUnLCB0aGlzLnR1dG9yaWFsU3RlcCwgdHJ1ZSk7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgYW55IHRpbWUtbGFwc2UtbG9ja2VkIGhvdHNwb3Qgd2FzIGp1c3QgZXhwb3NlZFxuICAgIGZvciAoY29uc3QgaHMgb2YgdGhpcy5ob3RzcG90cy52YWx1ZXMoKSkge1xuICAgICAgaWYgKFxuICAgICAgICAhaHMudW52ZWlsZWROb3RpZmllZCAmJlxuICAgICAgICBocy5jb25maWcubWluWWVhcnNUb1JldmVhbCA+IDAgJiZcbiAgICAgICAgdGhpcy55ZWFyc0VsYXBzZWQgPj0gaHMuY29uZmlnLm1pblllYXJzVG9SZXZlYWxcbiAgICAgICkge1xuICAgICAgICBocy51bnZlaWxlZE5vdGlmaWVkID0gdHJ1ZTtcbiAgICAgICAgZ2FtZUV2ZW50cy5lbWl0KCdzZng6cGxheScsICdrbm90X3JldmVhbCcpO1xuICAgICAgICBnYW1lRXZlbnRzLmVtaXQoJ2tub3Q6dW52ZWlsZWQnLCBocy5jb25maWcubmFtZSk7XG4gICAgICAgIHRoaXMuc3Bhd25VbnZlaWxCdXJzdChocy5jb25maWcubngsIGhzLmNvbmZpZy5ueSwgaHMuY29uZmlnLmpldENvbG9ySGV4KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0VGltZUxhcHNlUGxheWluZyhwbGF5aW5nOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHBsYXlpbmcgJiYgdGhpcy55ZWFyc0VsYXBzZWQgPj0gMTAwMDAwKSB7XG4gICAgICB0aGlzLnllYXJzRWxhcHNlZCA9IDA7XG4gICAgfVxuICAgIHRoaXMudGltZUxhcHNlUGxheWluZyA9IHBsYXlpbmc7XG4gICAgZ2FtZUV2ZW50cy5lbWl0KCdzZng6cGxheScsICd1aV9jbGljaycpO1xuICAgIGdhbWVFdmVudHMuZW1pdCgndGltZWxhcHNlOnVwZGF0ZWQnLCB0aGlzLnllYXJzRWxhcHNlZCwgdGhpcy50aW1lTGFwc2VQbGF5aW5nKTtcbiAgICBpZiAocGxheWluZykge1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UoJ3Bob3RvZXZhcG9yYXRpb24nKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJDb25jZXB0T25jZShpZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2hvd25Db25jZXB0cy5oYXMoaWQpKSByZXR1cm47XG4gICAgY29uc3QgcG9wdXAgPSBDT05DRVBUX1BPUFVQU1tpZF07XG4gICAgaWYgKCFwb3B1cCkgcmV0dXJuO1xuICAgIHRoaXMuc2hvd25Db25jZXB0cy5hZGQoaWQpO1xuICAgIGdhbWVFdmVudHMuZW1pdCgnY29uY2VwdDp0cmlnZ2VyJywgcG9wdXApO1xuICB9XG5cbiAgcHVibGljIHByb2JlSG90c3BvdEJ5SWQoaWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGhzID0gdGhpcy5ob3RzcG90cy5nZXQoaWQpO1xuICAgIGlmICghaHMpIHJldHVybjtcbiAgICBjb25zdCBwb3MgPSB0aGlzLm5vcm1Ub1NjcmVlbihocy5jb25maWcubngsIGhzLmNvbmZpZy5ueSk7XG4gICAgdGhpcy5leGVjdXRlUHJvYmUocG9zLngsIHBvcy55LCBocyk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUNhbnZhc1Byb2JlKHNjcmVlblg6IG51bWJlciwgc2NyZWVuWTogbnVtYmVyKTogdm9pZCB7XG4gICAgbGV0IGNsb3Nlc3Q6IEhvdHNwb3RWaXN1YWwgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgY2xvc2VzdERpc3QgPSA1MjsgLy8gY29tZm9ydGFibGUgdGFwIHJhZGl1c1xuXG4gICAgZm9yIChjb25zdCBocyBvZiB0aGlzLmhvdHNwb3RzLnZhbHVlcygpKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLm5vcm1Ub1NjcmVlbihocy5jb25maWcubngsIGhzLmNvbmZpZy5ueSk7XG4gICAgICBjb25zdCBkID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihzY3JlZW5YLCBzY3JlZW5ZLCBwb3MueCwgcG9zLnkpO1xuICAgICAgaWYgKGQgPCBjbG9zZXN0RGlzdCkge1xuICAgICAgICBjbG9zZXN0RGlzdCA9IGQ7XG4gICAgICAgIGNsb3Nlc3QgPSBocztcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmV4ZWN1dGVQcm9iZShzY3JlZW5YLCBzY3JlZW5ZLCBjbG9zZXN0KTtcbiAgfVxuXG4gIHByaXZhdGUgZXhlY3V0ZVByb2JlKHNjcmVlblg6IG51bWJlciwgc2NyZWVuWTogbnVtYmVyLCBob3RzcG90OiBIb3RzcG90VmlzdWFsIHwgbnVsbCk6IHZvaWQge1xuICAgIHRoaXMuc3Bhd25Qcm9iZVJldGljbGUoc2NyZWVuWCwgc2NyZWVuWSk7XG5cbiAgICBpZiAoaG90c3BvdCkge1xuICAgICAgY29uc3QgY2ZnID0gaG90c3BvdC5jb25maWc7XG4gICAgICBjb25zdCBleHBvc2VkQnlUaW1lID0gdGhpcy55ZWFyc0VsYXBzZWQgPj0gY2ZnLm1pblllYXJzVG9SZXZlYWw7XG4gICAgICBjb25zdCB2aXNpYmxlSW5GaWx0ZXIgPSBjZmcudmlzaWJsZUluRmlsdGVycy5pbmNsdWRlcyh0aGlzLmFjdGl2ZUZpbHRlcik7XG5cbiAgICAgIGlmIChleHBvc2VkQnlUaW1lICYmIHZpc2libGVJbkZpbHRlcikge1xuICAgICAgICBjb25zdCBpc05ldyA9ICF0aGlzLmRpc2NvdmVyZWRJZHMuaGFzKGNmZy5pZCk7XG4gICAgICAgIGlmIChpc05ldykge1xuICAgICAgICAgIHRoaXMuZGlzY292ZXJlZElkcy5hZGQoY2ZnLmlkKTtcbiAgICAgICAgICB0aGlzLnNjb3JlICs9IDE1MDtcbiAgICAgICAgICBnYW1lRXZlbnRzLmVtaXQoJ3NmeDpwbGF5JywgJ2pldF9jaGltZScpO1xuICAgICAgICAgIGdhbWVFdmVudHMuZW1pdChcbiAgICAgICAgICAgICdwcm90b3N0YXI6ZGlzY292ZXJlZCcsXG4gICAgICAgICAgICBjZmcuaWQsXG4gICAgICAgICAgICB0aGlzLmRpc2NvdmVyZWRJZHMuc2l6ZSxcbiAgICAgICAgICAgIFBST1RPU1RBUl9IT1RTUE9UUy5sZW5ndGhcbiAgICAgICAgICApO1xuICAgICAgICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMSkge1xuICAgICAgICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAyO1xuICAgICAgICAgICAgZ2FtZUV2ZW50cy5lbWl0KCd0dXRvcmlhbDp1cGRhdGUnLCB0aGlzLnR1dG9yaWFsU3RlcCwgdGhpcy50dXRvcmlhbENvbXBsZXRlZCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGNvbnN0IGNvbmNlcHRJZCA9IGNmZy5lZHVjYXRpb25hbENvbmNlcHRJZCA/PyAodGhpcy5kaXNjb3ZlcmVkSWRzLnNpemUgPT09IDEgPyAnaGVyYmlnX2hhcm8nIDogdW5kZWZpbmVkKTtcbiAgICAgICAgICBpZiAoY29uY2VwdElkKSB7XG4gICAgICAgICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMTE1MCwgKCkgPT4ge1xuICAgICAgICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZShjb25jZXB0SWQpO1xuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGlmICh0aGlzLmRpc2NvdmVyZWRJZHMuc2l6ZSA9PT0gUFJPVE9TVEFSX0hPVFNQT1RTLmxlbmd0aCkge1xuICAgICAgICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDkwMCwgKCkgPT4ge1xuICAgICAgICAgICAgICBnYW1lRXZlbnRzLmVtaXQoJ21pc3Npb246Y29tcGxldGUnLCB0aGlzLnNjb3JlKTtcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBnYW1lRXZlbnRzLmVtaXQoJ3NmeDpwbGF5JywgJ3Byb2JlX3NjYW4nKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHRoaXMudHJpZ2dlckpldFNwYXJrKGhvdHNwb3QpO1xuXG4gICAgICAgIGNvbnN0IHJlYWRpbmc6IFByb2JlUmVhZGluZyA9IHtcbiAgICAgICAgICBzaXRlTmFtZTogY2ZnLm5hbWUsXG4gICAgICAgICAgaXNQcm90b3N0YXI6IHRydWUsXG4gICAgICAgICAgaXNOZXdEaXNjb3Zlcnk6IGlzTmV3LFxuICAgICAgICAgIGlzT2JzY3VyZWQ6IGZhbHNlLFxuICAgICAgICAgIGRlbnNpdHlMYWJlbDogY2ZnLmRlbnNpdHlMYWJlbCxcbiAgICAgICAgICB0ZW1wZXJhdHVyZUs6IGNmZy50ZW1wZXJhdHVyZUssXG4gICAgICAgICAgZG9taW5hbnRNb2xlY3VsZXM6IGNmZy5kb21pbmFudE1vbGVjdWxlcyxcbiAgICAgICAgICB3YXZlbGVuZ3RoUGVha1VtOiBjZmcud2F2ZWxlbmd0aFBlYWtVbSxcbiAgICAgICAgICBzdGF0dXNUZXh0OiBpc05ld1xuICAgICAgICAgICAgPyAnTkVXIFBST1RPU1RBUiBESVNDT1ZFUkVEIFx1MjAxNCBIRVJCSUctSEFSTyBKRVQhJ1xuICAgICAgICAgICAgOiAnQ0FUQUxPR0VEIFBST1RPU1RBUiBcdTIwMTQgSEVSQklHLUhBUk8gQUNUSVZFJyxcbiAgICAgICAgICBub3RlVGV4dDogY2ZnLmRpc2NvdmVyeVN1bW1hcnksXG4gICAgICAgICAgZmlsdGVyVXNlZDogdGhpcy5hY3RpdmVGaWx0ZXIsXG4gICAgICAgICAgeWVhcnNFbGFwc2VkOiB0aGlzLnllYXJzRWxhcHNlZCxcbiAgICAgICAgfTtcbiAgICAgICAgZ2FtZUV2ZW50cy5lbWl0KCdwcm9iZTpyZWFkaW5nJywgcmVhZGluZyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gT2JzY3VyZWQgaG90c3BvdCAod3JvbmcgZmlsdGVyIG9yIG5lZWRzIG1vcmUgVVYgZXJvc2lvbilcbiAgICAgIGdhbWVFdmVudHMuZW1pdCgnc2Z4OnBsYXknLCAncHJvYmVfc2NhbicpO1xuICAgICAgY29uc3QgcmVhZGluZzogUHJvYmVSZWFkaW5nID0ge1xuICAgICAgICBzaXRlTmFtZTogYCR7Y2ZnLm5hbWV9IChEZW5zZSBUaXApYCxcbiAgICAgICAgaXNQcm90b3N0YXI6IGZhbHNlLFxuICAgICAgICBpc05ld0Rpc2NvdmVyeTogZmFsc2UsXG4gICAgICAgIGlzT2JzY3VyZWQ6IHRydWUsXG4gICAgICAgIGRlbnNpdHlMYWJlbDogJzkuNSBcdTAwRDcgMTBcdTIwNzQgbW9sZWN1bGVzL2NtXHUwMEIzJyxcbiAgICAgICAgdGVtcGVyYXR1cmVLOiAzMixcbiAgICAgICAgZG9taW5hbnRNb2xlY3VsZXM6ICdDb2xkIEhcdTIwODIsIE9wYXF1ZSBTaWxpY2F0ZSBEdXN0JyxcbiAgICAgICAgd2F2ZWxlbmd0aFBlYWtVbTogdGhpcy5hY3RpdmVGaWx0ZXIgPT09ICdodWJibGUnID8gMC42NSA6IDIuMSxcbiAgICAgICAgc3RhdHVzVGV4dDogZXhwb3NlZEJ5VGltZSA/ICdPQlNDVVJFRCBCWSBEVVNUIENVUlRBSU4nIDogJ0JVUklFRCBERUVQIElOU0lERSBQSUxMQVInLFxuICAgICAgICBub3RlVGV4dDogY2ZnLm9ic2N1cmVkSGludCxcbiAgICAgICAgZmlsdGVyVXNlZDogdGhpcy5hY3RpdmVGaWx0ZXIsXG4gICAgICAgIHllYXJzRWxhcHNlZDogdGhpcy55ZWFyc0VsYXBzZWQsXG4gICAgICB9O1xuICAgICAgZ2FtZUV2ZW50cy5lbWl0KCdwcm9iZTpyZWFkaW5nJywgcmVhZGluZyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2xpY2tlZCBnZW5lcmFsIG5lYnVsYSBnYXMgb3Igb3BlbiBzcGFjZVxuICAgIGdhbWVFdmVudHMuZW1pdCgnc2Z4OnBsYXknLCAncHJvYmVfc2NhbicpO1xuICAgIGNvbnN0IG5vcm0gPSB0aGlzLnNjcmVlblRvTm9ybShzY3JlZW5YLCBzY3JlZW5ZKTtcbiAgICBjb25zdCBpblBpbGxhclJlZ2lvbiA9XG4gICAgICBub3JtLm54ID4gMC4xOCAmJiBub3JtLm54IDwgMC43OCAmJiBub3JtLm55ID4gMC4xMiAmJiBub3JtLm55IDwgMC45MiAmJiBub3JtLm54ICsgbm9ybS5ueSA+IDAuNjg7XG5cbiAgICBjb25zdCByZWFkaW5nOiBQcm9iZVJlYWRpbmcgPSBpblBpbGxhclJlZ2lvblxuICAgICAgPyB7XG4gICAgICAgICAgc2l0ZU5hbWU6ICdNb2xlY3VsYXIgUGlsbGFyIER1c3QgQ29sdW1uJyxcbiAgICAgICAgICBpc1Byb3Rvc3RhcjogZmFsc2UsXG4gICAgICAgICAgaXNOZXdEaXNjb3Zlcnk6IGZhbHNlLFxuICAgICAgICAgIGlzT2JzY3VyZWQ6IGZhbHNlLFxuICAgICAgICAgIGRlbnNpdHlMYWJlbDogJzQuMiBcdTAwRDcgMTBcdTIwNzQgbW9sZWN1bGVzL2NtXHUwMEIzJyxcbiAgICAgICAgICB0ZW1wZXJhdHVyZUs6IDI0ICsgTWF0aC5yb3VuZCgodGhpcy55ZWFyc0VsYXBzZWQgLyAxMDAwMDApICogMTgpLFxuICAgICAgICAgIGRvbWluYW50TW9sZWN1bGVzOiAnQ29sZCBIXHUyMDgyLCBDTywgQ2FyYm9uYWNlb3VzIER1c3QnLFxuICAgICAgICAgIHdhdmVsZW5ndGhQZWFrVW06IHRoaXMuYWN0aXZlRmlsdGVyID09PSAnbWlyaScgPyAxMS4zIDogdGhpcy5hY3RpdmVGaWx0ZXIgPT09ICduaXJjYW0nID8gMi44IDogMC42NyxcbiAgICAgICAgICBzdGF0dXNUZXh0OiAnQ09MRCBNT0xFQ1VMQVIgR0FTIFx1MjAxNCBOTyBKRVQgSEVSRScsXG4gICAgICAgICAgbm90ZVRleHQ6XG4gICAgICAgICAgICB0aGlzLmFjdGl2ZUZpbHRlciA9PT0gJ2h1YmJsZSdcbiAgICAgICAgICAgICAgPyAnVGhpcyBjb2xkIGR1c3QgY29sdW1uIGJsb2NrcyB2aXNpYmxlIGxpZ2h0LiBTd2l0Y2ggdG8gSldTVCBOZWFyLUlSIG9yIE1pZC1JUiBhbmQgcHJvYmUgdGhlIGdsb3dpbmcgcGlsbGFyIHRpcHMhJ1xuICAgICAgICAgICAgICA6ICdEZW5zZSBoeWRyb2dlbiBhbmQgZHVzdCBmaWxsIHRoZSBwaWxsYXIgYm9keS4gTG9vayBmb3IgcHVsc2luZyBnbG93aW5nIHJpbmdzIGF0IHRoZSBkZW5zZSB0aXBzIHRvIGZpbmQgbmV3Ym9ybiBwcm90b3N0YXJzLicsXG4gICAgICAgICAgZmlsdGVyVXNlZDogdGhpcy5hY3RpdmVGaWx0ZXIsXG4gICAgICAgICAgeWVhcnNFbGFwc2VkOiB0aGlzLnllYXJzRWxhcHNlZCxcbiAgICAgICAgfVxuICAgICAgOiB7XG4gICAgICAgICAgc2l0ZU5hbWU6ICdJb25pemVkIEludGVyc3RlbGxhciBTcGFjZScsXG4gICAgICAgICAgaXNQcm90b3N0YXI6IGZhbHNlLFxuICAgICAgICAgIGlzTmV3RGlzY292ZXJ5OiBmYWxzZSxcbiAgICAgICAgICBpc09ic2N1cmVkOiBmYWxzZSxcbiAgICAgICAgICBkZW5zaXR5TGFiZWw6ICcxLjggXHUwMEQ3IDEwXHUwMEIyIGlvbnMvY21cdTAwQjMnLFxuICAgICAgICAgIHRlbXBlcmF0dXJlSzogODQwMCxcbiAgICAgICAgICBkb21pbmFudE1vbGVjdWxlczogJ0lvbml6ZWQgSHlkcm9nZW4gKEggSUkpLCBPIElJSScsXG4gICAgICAgICAgd2F2ZWxlbmd0aFBlYWtVbTogMC41LFxuICAgICAgICAgIHN0YXR1c1RleHQ6ICdVVi1IRUFURUQgTkVCVUxBIENBVklUWScsXG4gICAgICAgICAgbm90ZVRleHQ6XG4gICAgICAgICAgICAnRmllcmNlIHVsdHJhdmlvbGV0IGxpZ2h0IGZyb20gbmV3Ym9ybiBnaWFudCBPLXN0YXJzIGFib3ZlIHN1cGVyaGVhdHMgdGhpcyB0aGluIGdhcyB0byBvdmVyIDgsMDAwIEsgd2hpbGUgY2FydmluZyBhd2F5IHRoZSBwaWxsYXJzIGJlbG93LicsXG4gICAgICAgICAgZmlsdGVyVXNlZDogdGhpcy5hY3RpdmVGaWx0ZXIsXG4gICAgICAgICAgeWVhcnNFbGFwc2VkOiB0aGlzLnllYXJzRWxhcHNlZCxcbiAgICAgICAgfTtcblxuICAgIGdhbWVFdmVudHMuZW1pdCgncHJvYmU6cmVhZGluZycsIHJlYWRpbmcpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blByb2JlUmV0aWNsZSh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZC5jaXJjbGUoeCwgeSwgOCwgMHhmNWI4NDEsIDAuMTUpLnNldERlcHRoKDMwKTtcbiAgICByaW5nLnNldFN0cm9rZVN0eWxlKDIsIDB4ZmRlNjhhLCAwLjk1KTtcbiAgICBjb25zdCBjcm9zcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMzApO1xuICAgIGNyb3NzLmxpbmVTdHlsZSgxLjUsIDB4MzhiZGY4LCAwLjkpO1xuICAgIGNyb3NzLmxpbmVCZXR3ZWVuKHggLSAxOCwgeSwgeCAtIDcsIHkpO1xuICAgIGNyb3NzLmxpbmVCZXR3ZWVuKHggKyA3LCB5LCB4ICsgMTgsIHkpO1xuICAgIGNyb3NzLmxpbmVCZXR3ZWVuKHgsIHkgLSAxOCwgeCwgeSAtIDcpO1xuICAgIGNyb3NzLmxpbmVCZXR3ZWVuKHgsIHkgKyA3LCB4LCB5ICsgMTgpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHJpbmcsXG4gICAgICBzY2FsZTogMy4xLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogNjIwLFxuICAgICAgZWFzZTogJ0N1YmljLk91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiByaW5nLmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogY3Jvc3MsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiA1MjAsXG4gICAgICBlYXNlOiAnUXVhZC5PdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gY3Jvc3MuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VySmV0U3BhcmsoaHM6IEhvdHNwb3RWaXN1YWwpOiB2b2lkIHtcbiAgICBjb25zdCBwb3MgPSB0aGlzLm5vcm1Ub1NjcmVlbihocy5jb25maWcubngsIGhzLmNvbmZpZy5ueSk7XG4gICAgY29uc3QgYW5nbGVSYWQgPSBQaGFzZXIuTWF0aC5EZWdUb1JhZChocy5jb25maWcuamV0QW5nbGVEZWcpO1xuICAgIGNvbnN0IGNvbG9yID0gaHMuY29uZmlnLmpldENvbG9ySGV4O1xuXG4gICAgLy8gQnJpZ2h0IGNvcmUgZmxhc2hcbiAgICBjb25zdCBmbGFzaCA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UocG9zLngsIHBvcy55LCAnc29mdF9nbG93JylcbiAgICAgIC5zZXREZXB0aCgyOClcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgLnNldFRpbnQoMHhmZmZmZmYpXG4gICAgICAuc2V0U2NhbGUoMC4yKTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBmbGFzaCxcbiAgICAgIHNjYWxlOiAxLjUsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiA2ODAsXG4gICAgICBlYXNlOiAnQ3ViaWMuT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IGZsYXNoLmRlc3Ryb3koKSxcbiAgICB9KTtcblxuICAgIC8vIFR3aW4gb3Bwb3NpbmcgSGVyYmlnLUhhcm8gc3VwZXJzb25pYyBwbGFzbWEgc3BhcmtzXG4gICAgZm9yIChjb25zdCBkaXIgb2YgWzEsIC0xXSkge1xuICAgICAgY29uc3QgYmVhbSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShwb3MueCwgcG9zLnksICdqZXRfYmVhbScpXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgICAuc2V0RGVwdGgoMjcpXG4gICAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgICAuc2V0VGludChjb2xvcilcbiAgICAgICAgLnNldEFuZ2xlKGhzLmNvbmZpZy5qZXRBbmdsZURlZyArIChkaXIgPT09IC0xID8gMTgwIDogMCkpXG4gICAgICAgIC5zZXRTY2FsZSgwLjA4LCAwLjkpO1xuXG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBiZWFtLFxuICAgICAgICBzY2FsZVg6IDEuMjUsXG4gICAgICAgIHNjYWxlWTogMC4zNSxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIGR1cmF0aW9uOiAxMTUwLFxuICAgICAgICBlYXNlOiAnRXhwby5PdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBiZWFtLmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuXG4gICAgICAvLyBJbmRpdmlkdWFsIGx1bWlub3VzIHNob2NrLWtub3Qgc3BhcmtzIHNob290aW5nIG91dHdhcmQgaW50byB0aGUgZGFyayBkdXN0XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEwOyBpKyspIHtcbiAgICAgICAgY29uc3Qgc3ByZWFkID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4yMjtcbiAgICAgICAgY29uc3QgYSA9IGFuZ2xlUmFkICsgKGRpciA9PT0gLTEgPyBNYXRoLlBJIDogMCkgKyBzcHJlYWQ7XG4gICAgICAgIGNvbnN0IGRpc3QgPSA1NSArIE1hdGgucmFuZG9tKCkgKiAxNDU7XG4gICAgICAgIGNvbnN0IHNwYXJrID0gdGhpcy5hZGRcbiAgICAgICAgICAuaW1hZ2UocG9zLngsIHBvcy55LCAnc29mdF9nbG93JylcbiAgICAgICAgICAuc2V0RGVwdGgoMjkpXG4gICAgICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpXG4gICAgICAgICAgLnNldFRpbnQoaSAlIDIgPT09IDAgPyAweGZmZmJlYiA6IGNvbG9yKVxuICAgICAgICAgIC5zZXRTY2FsZSgwLjA5ICsgTWF0aC5yYW5kb20oKSAqIDAuMTQpO1xuXG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogc3BhcmssXG4gICAgICAgICAgeDogcG9zLnggKyBNYXRoLmNvcyhhKSAqIGRpc3QsXG4gICAgICAgICAgeTogcG9zLnkgKyBNYXRoLnNpbihhKSAqIGRpc3QsXG4gICAgICAgICAgc2NhbGU6IDAuMDIsXG4gICAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgICAgZHVyYXRpb246IDY1MCArIE1hdGgucmFuZG9tKCkgKiA2MDAsXG4gICAgICAgICAgZWFzZTogJ0N1YmljLk91dCcsXG4gICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gc3BhcmsuZGVzdHJveSgpLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduVW52ZWlsQnVyc3Qobng6IG51bWJlciwgbnk6IG51bWJlciwgY29sb3I6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHBvcyA9IHRoaXMubm9ybVRvU2NyZWVuKG54LCBueSk7XG4gICAgY29uc3QgcmluZyA9IHRoaXMuYWRkLmNpcmNsZShwb3MueCwgcG9zLnksIDEyLCBjb2xvciwgMC4xMikuc2V0RGVwdGgoMjYpO1xuICAgIHJpbmcuc2V0U3Ryb2tlU3R5bGUoMi41LCAweGZlZjNjNywgMC45NSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHJpbmcsXG4gICAgICBzY2FsZTogNC4yLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogOTUwLFxuICAgICAgZWFzZTogJ0N1YmljLk91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiByaW5nLmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltKGR0U2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc1BhdXNlZCkgcmV0dXJuO1xuICAgIHRoaXMuc2ltVGltZSArPSBkdFNlYztcblxuICAgIC8vIDEuIFNtb290aGx5IGNyb3NzZmFkZSB3YXZlbGVuZ3RoIGZpbHRlciB3ZWlnaHRzXG4gICAgY29uc3QgbGVycFJhdGUgPSBNYXRoLm1pbigxLCBkdFNlYyAqIDUuMik7XG4gICAgZm9yIChjb25zdCBrZXkgb2YgWydodWJibGUnLCAnbmlyY2FtJywgJ21pcmknXSBhcyBXYXZlbGVuZ3RoRmlsdGVyW10pIHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuYWN0aXZlRmlsdGVyID09PSBrZXkgPyAxIDogMDtcbiAgICAgIHRoaXMuZmlsdGVyV2VpZ2h0c1trZXldICs9ICh0YXJnZXQgLSB0aGlzLmZpbHRlcldlaWdodHNba2V5XSkgKiBsZXJwUmF0ZTtcbiAgICB9XG4gICAgdGhpcy5sYXllckh1YmJsZS5zZXRBbHBoYSgxKTtcbiAgICB0aGlzLmxheWVyTmlyY2FtLnNldEFscGhhKHRoaXMuZmlsdGVyV2VpZ2h0cy5uaXJjYW0pO1xuICAgIHRoaXMubGF5ZXJNaXJpLnNldEFscGhhKHRoaXMuZmlsdGVyV2VpZ2h0cy5taXJpKTtcblxuICAgIC8vIDIuIEFkdmFuY2UgVGltZS1MYXBzZSBFdm9sdXRpb24gaWYgcGxheWluZyAofjEyIHNlY29uZHMgZm9yIDEwMCwwMDAgeWVhcnMpXG4gICAgaWYgKHRoaXMudGltZUxhcHNlUGxheWluZyAmJiB0aGlzLmlzUGxheWluZykge1xuICAgICAgY29uc3QgbmV4dFllYXJzID0gdGhpcy55ZWFyc0VsYXBzZWQgKyBkdFNlYyAqIDgyMDA7XG4gICAgICBpZiAobmV4dFllYXJzID49IDEwMDAwMCkge1xuICAgICAgICB0aGlzLnNldFllYXJzRWxhcHNlZCgxMDAwMDApO1xuICAgICAgICB0aGlzLnRpbWVMYXBzZVBsYXlpbmcgPSBmYWxzZTtcbiAgICAgICAgZ2FtZUV2ZW50cy5lbWl0KCd0aW1lbGFwc2U6dXBkYXRlZCcsIHRoaXMueWVhcnNFbGFwc2VkLCBmYWxzZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNldFllYXJzRWxhcHNlZChuZXh0WWVhcnMpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIFVWIEJlYW1zIHNoaW1tZXIgJiBzdHJlbmd0aGVuIHdpdGggcGhvdG9ldmFwb3JhdGlvbiBwcm9ncmVzc1xuICAgIGNvbnN0IGVyb3Npb25GcmFjID0gdGhpcy55ZWFyc0VsYXBzZWQgLyAxMDAwMDA7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnV2QmVhbXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGJlYW0gPSB0aGlzLnV2QmVhbXNbaV07XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqICgwLjkgKyBpICogMC4yKSArIGkgKiAxLjQpO1xuICAgICAgY29uc3QgYmFzZUFscGhhID0gMC4wOCArIGVyb3Npb25GcmFjICogMC4xNjtcbiAgICAgIGNvbnN0IGZpbHRlck11bHQgPSB0aGlzLmFjdGl2ZUZpbHRlciA9PT0gJ21pcmknID8gMC41NSA6IDEuMDtcbiAgICAgIGJlYW0uc2V0QWxwaGEoKGJhc2VBbHBoYSArIHB1bHNlICogMC4wOCkgKiBmaWx0ZXJNdWx0KTtcbiAgICB9XG5cbiAgICAvLyA0LiBTdWJ0bGUgcGhvdG9ldmFwb3JhdGlvbiBpb25pemF0aW9uIGhhemUgYWxvbmcgdXBwZXIgcGlsbGFyIHNpbGhvdWV0dGVcbiAgICB0aGlzLmVyb3Npb25WZWlsLmNsZWFyKCk7XG4gICAgaWYgKGVyb3Npb25GcmFjID4gMC4wMikge1xuICAgICAgY29uc3QgcmltQ29sb3IgPSB0aGlzLmFjdGl2ZUZpbHRlciA9PT0gJ21pcmknID8gMHhmNDcyOTAgOiAweDdkZDNmYztcbiAgICAgIHRoaXMuZXJvc2lvblZlaWwuZmlsbFN0eWxlKHJpbUNvbG9yLCBlcm9zaW9uRnJhYyAqIDAuMDgpO1xuICAgICAgdGhpcy5lcm9zaW9uVmVpbC5maWxsUmVjdCgwLCAwLCB0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCAqIDAuNDIpO1xuICAgIH1cblxuICAgIC8vIDUuIFR3aW5rbGluZyBiYWNrZ3JvdW5kIHN0YXJzIChicmlnaHRlc3QgaW4gTklSQ2FtLCBzb2Z0ZXN0IGluIE1JUkkpXG4gICAgY29uc3Qgc3RhckZpbHRlck11bHQgPVxuICAgICAgdGhpcy5maWx0ZXJXZWlnaHRzLmh1YmJsZSAqIDAuODUgK1xuICAgICAgdGhpcy5maWx0ZXJXZWlnaHRzLm5pcmNhbSAqIDEuMzUgK1xuICAgICAgdGhpcy5maWx0ZXJXZWlnaHRzLm1pcmkgKiAwLjQ1O1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnN0YXJzKSB7XG4gICAgICBjb25zdCB0dyA9IDAuNDUgKyAwLjU1ICogTWF0aC5zaW4odGhpcy5zaW1UaW1lICogcy5zcGVlZCArIHMucGhhc2UpO1xuICAgICAgcy5zcHJpdGUuc2V0QWxwaGEoTWF0aC5taW4oMSwgcy5iYXNlQWxwaGEgKiB0dyAqIHN0YXJGaWx0ZXJNdWx0ICogcy5pckJvb3N0KSk7XG4gICAgfVxuXG4gICAgLy8gNi4gUGhvdG9ldmFwb3JhdGlvbiB3aXNweSBnYXMgc3RyZWFtaW5nIG9mZiBwaWxsYXIgcmltc1xuICAgIGNvbnN0IHJlbmRlcmVkVyA9IFdPUkxEX1cgKiB0aGlzLmNvdmVyU2NhbGU7XG4gICAgY29uc3QgcmVuZGVyZWRIID0gV09STERfSCAqIHRoaXMuY292ZXJTY2FsZTtcbiAgICBjb25zdCB3aXNwU3BlZWRNdWx0ID0gMC43ICsgZXJvc2lvbkZyYWMgKiAxLjg7XG4gICAgZm9yIChjb25zdCB3IG9mIHRoaXMud2lzcHMpIHtcbiAgICAgIHcubGlmZSArPSBkdFNlYyAqIHdpc3BTcGVlZE11bHQ7XG4gICAgICBpZiAody5saWZlID49IHcubWF4TGlmZSkge1xuICAgICAgICB3LmxpZmUgPSAwO1xuICAgICAgfVxuICAgICAgY29uc3QgcCA9IHcubGlmZSAvIHcubWF4TGlmZTtcbiAgICAgIGNvbnN0IG54ID0gdy5iYXNlTnggKyB3LnZ4ICogdy5saWZlO1xuICAgICAgY29uc3QgbnkgPSB3LmJhc2VOeSArIHcudnkgKiB3LmxpZmU7XG4gICAgICB3LnNwcml0ZS5zZXRQb3NpdGlvbihcbiAgICAgICAgdGhpcy53b3JsZE9yaWdpblggKyBueCAqIHJlbmRlcmVkVyxcbiAgICAgICAgdGhpcy53b3JsZE9yaWdpblkgKyBueSAqIHJlbmRlcmVkSFxuICAgICAgKTtcbiAgICAgIGNvbnN0IGZhZGUgPSBNYXRoLnNpbihwICogTWF0aC5QSSk7XG4gICAgICB3LnNwcml0ZS5zZXRBbHBoYShmYWRlICogKDAuMTQgKyBlcm9zaW9uRnJhYyAqIDAuMjQpKTtcbiAgICAgIHcuc3ByaXRlLnNldFNjYWxlKHcuc2NhbGUgKiAoMC43ICsgcCAqIDAuOSkgKiB0aGlzLmNvdmVyU2NhbGUpO1xuICAgIH1cblxuICAgIC8vIDcuIEhvdHNwb3QgaW5kaWNhdG9ycyAmIHBlcnNpc3RlbnQgSGVyYmlnLUhhcm8gYmlwb2xhciBqZXRzXG4gICAgZm9yIChjb25zdCBocyBvZiB0aGlzLmhvdHNwb3RzLnZhbHVlcygpKSB7XG4gICAgICBjb25zdCBjZmcgPSBocy5jb25maWc7XG4gICAgICBjb25zdCBleHBvc2VkQnlUaW1lID0gdGhpcy55ZWFyc0VsYXBzZWQgPj0gY2ZnLm1pblllYXJzVG9SZXZlYWw7XG4gICAgICBjb25zdCB2aXNpYmxlSW5GaWx0ZXIgPSBjZmcudmlzaWJsZUluRmlsdGVycy5pbmNsdWRlcyh0aGlzLmFjdGl2ZUZpbHRlcik7XG4gICAgICBjb25zdCBkaXNjb3ZlcmVkID0gdGhpcy5kaXNjb3ZlcmVkSWRzLmhhcyhjZmcuaWQpO1xuXG4gICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDMuMSArIGhzLnB1bHNlUGhhc2UpO1xuXG4gICAgICBpZiAoZGlzY292ZXJlZCkge1xuICAgICAgICBocy5jb250YWluZXIuc2V0QWxwaGEoMSk7XG4gICAgICAgIGhzLm91dGVyUmluZy5zZXRTdHJva2VTdHlsZSgyLCAweGZlZjNjNywgMC43NSk7XG4gICAgICAgIGhzLm91dGVyUmluZy5zZXRTY2FsZSgwLjc1ICsgcHVsc2UgKiAwLjE0KTtcbiAgICAgICAgaHMuaW5uZXJDb3JlLnNldFNjYWxlKDAuMzggKyBwdWxzZSAqIDAuMTIpO1xuICAgICAgICBocy5qZXRHcm91cC5zZXRBbHBoYSgwLjcyICsgcHVsc2UgKiAwLjI1KTtcbiAgICAgICAgY29uc3QgamV0TGVuID0gMC41MiArIHB1bHNlICogMC4xNDtcbiAgICAgICAgaHMuamV0QmVhbUEuc2V0U2NhbGUoamV0TGVuLCAwLjUyKTtcbiAgICAgICAgaHMuamV0QmVhbUIuc2V0U2NhbGUoamV0TGVuLCAwLjUyKTtcbiAgICAgIH0gZWxzZSBpZiAoZXhwb3NlZEJ5VGltZSAmJiB2aXNpYmxlSW5GaWx0ZXIpIHtcbiAgICAgICAgaHMuY29udGFpbmVyLnNldEFscGhhKHRoaXMuaXNQbGF5aW5nID8gMC45NSA6IDAuNDUpO1xuICAgICAgICBocy5vdXRlclJpbmcuc2V0U3Ryb2tlU3R5bGUoMi4yLCBjZmcuamV0Q29sb3JIZXgsIDAuNjUgKyBwdWxzZSAqIDAuMzUpO1xuICAgICAgICBocy5vdXRlclJpbmcuc2V0U2NhbGUoMC44NSArIHB1bHNlICogMC4zNSk7XG4gICAgICAgIGhzLmlubmVyQ29yZS5zZXRTY2FsZSgwLjI4ICsgcHVsc2UgKiAwLjE2KTtcbiAgICAgICAgaHMuamV0R3JvdXAuc2V0QWxwaGEoMCk7XG4gICAgICB9IGVsc2UgaWYgKGV4cG9zZWRCeVRpbWUgJiYgdGhpcy5hY3RpdmVGaWx0ZXIgPT09ICdodWJibGUnKSB7XG4gICAgICAgIC8vIFZlcnkgc3VidGxlIGhpbnQgb24gZGVuc2UgdGlwcyBpbiBIdWJibGUgVmlzaWJsZSBzbyBjdXJpb3VzIHBsYXllcnMgY2FuIGNsaWNrIHRoZW1cbiAgICAgICAgaHMuY29udGFpbmVyLnNldEFscGhhKHRoaXMuaXNQbGF5aW5nID8gMC4yOCA6IDApO1xuICAgICAgICBocy5vdXRlclJpbmcuc2V0U3Ryb2tlU3R5bGUoMS41LCAweDk0YTNiOCwgMC41NSk7XG4gICAgICAgIGhzLm91dGVyUmluZy5zZXRTY2FsZSgwLjggKyBwdWxzZSAqIDAuMSk7XG4gICAgICAgIGhzLmlubmVyQ29yZS5zZXRTY2FsZSgwLjE0KTtcbiAgICAgICAgaHMuamV0R3JvdXAuc2V0QWxwaGEoMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBocy5jb250YWluZXIuc2V0QWxwaGEoMCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHRTZWMgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFNpbShkdFNlYyk7XG4gIH1cbn1cblxuZXhwb3J0IHsgRklMVEVSX0lORk8gfTtcbiIsICJpbXBvcnQge1xuICBGSUxURVJfSU5GTyxcbiAgR0xPU1NBUllfRU5UUklFUyxcbiAgUFJPVE9TVEFSX0hPVFNQT1RTLFxuICBUVVRPUklBTF9TVEVQUyxcbn0gZnJvbSAnLi4vZGF0YS9hc3Ryb25vbXlEYXRhJztcbmltcG9ydCB7IGdhbWVFdmVudHMgfSBmcm9tICcuLi9ldmVudHMnO1xuaW1wb3J0IHsgQ29uY2VwdFBvcHVwLCBQcm9iZVJlYWRpbmcsIFdhdmVsZW5ndGhGaWx0ZXIgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBPYnNlcnZhdG9yeVVJIHtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YXJ0QnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB1aUxheWVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRQcm90b3N0YXJzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRGaWx0ZXJOYW1lOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRGaWx0ZXJEb3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdsb3NzYXJ5QnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRvcmlhbEJhbm5lcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxUZXh0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRvcmlhbFNraXBCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRvYXN0QmFubmVyOiBIVE1MRWxlbWVudDtcblxuICAvLyBUZWxlbWV0cnkgY2FyZFxuICBwcml2YXRlIHRlbGVtZXRyeUNhcmQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRlbFNpdGVOYW1lOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0ZWxTdGF0dXM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRlbERlbnNpdHk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRlbFRlbXA6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRlbE1vbGVjdWxlczogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGVsTm90ZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGVsQ2xvc2VCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIG9zY0NhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgb3NjQ3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQgfCBudWxsO1xuICBwcml2YXRlIG9zY1JhZklkID0gMDtcbiAgcHJpdmF0ZSBvc2NSZWFkaW5nOiBQcm9iZVJlYWRpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBvc2NQaGFzZSA9IDA7XG5cbiAgLy8gQm90dG9tIGNvbnNvbGVcbiAgcHJpdmF0ZSBmaWx0ZXJCdXR0b25zOiBOb2RlTGlzdE9mPEhUTUxCdXR0b25FbGVtZW50PjtcbiAgcHJpdmF0ZSB0aW1lbGFwc2VQbGF5QnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0aW1lbGFwc2VTbGlkZXI6IEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgdGltZWxhcHNlWWVhcnNMYWJlbDogSFRNTEVsZW1lbnQ7XG5cbiAgLy8gTW9kYWxzXG4gIHByaXZhdGUgY29uY2VwdE1vZGFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0QmFkZ2U6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2VwdEJvZHk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRWb2NhYlRlcm06IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbmNlcHRWb2NhYkRlZjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2VwdE9rQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGdsb3NzYXJ5TW9kYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdsb3NzYXJ5TGlzdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ2xvc3NhcnlDbG9zZUJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZU1vZGFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wbGV0ZVNjb3JlVGV4dDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29tcGxldGVDb250aW51ZUJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgY29tcGxldGVSZXN0YXJ0QnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHR1dG9yaWFsRGlzbWlzc2VkID0gZmFsc2U7XG4gIHByaXZhdGUgdG9hc3RUaW1lciA9IDA7XG4gIHByaXZhdGUgaXNDb2Fyc2VQb2ludGVyID0gZmFsc2U7XG4gIHByaXZhdGUgb25NdXRlVG9nZ2xlOiAoKSA9PiBib29sZWFuO1xuXG4gIGNvbnN0cnVjdG9yKG9uTXV0ZVRvZ2dsZTogKCkgPT4gYm9vbGVhbikge1xuICAgIHRoaXMub25NdXRlVG9nZ2xlID0gb25NdXRlVG9nZ2xlO1xuICAgIHRoaXMuaXNDb2Fyc2VQb2ludGVyID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKT8ubWF0Y2hlcyA/PyBmYWxzZTtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gICAgdGhpcy5zdGFydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFydC1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnVpTGF5ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktbGF5ZXInKSE7XG4gICAgdGhpcy5odWRQcm90b3N0YXJzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1wcm90b3N0YXJzJykhO1xuICAgIHRoaXMuaHVkRmlsdGVyTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZmlsdGVyLW5hbWUnKSE7XG4gICAgdGhpcy5odWRGaWx0ZXJEb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWZpbHRlci1kb3QnKSE7XG4gICAgdGhpcy5nbG9zc2FyeUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLm11dGVCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXV0ZS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnR1dG9yaWFsQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWJhbm5lcicpITtcbiAgICB0aGlzLnR1dG9yaWFsVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtdGl0bGUnKSE7XG4gICAgdGhpcy50dXRvcmlhbFRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtdGV4dCcpITtcbiAgICB0aGlzLnR1dG9yaWFsU2tpcEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1za2lwLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMudG9hc3RCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9hc3QtYmFubmVyJykhO1xuXG4gICAgdGhpcy50ZWxlbWV0cnlDYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlbGVtZXRyeS1jYXJkJykhO1xuICAgIHRoaXMudGVsU2l0ZU5hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVsLXNpdGUtbmFtZScpITtcbiAgICB0aGlzLnRlbFN0YXR1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZWwtc3RhdHVzJykhO1xuICAgIHRoaXMudGVsRGVuc2l0eSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZWwtZGVuc2l0eScpITtcbiAgICB0aGlzLnRlbFRlbXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVsLXRlbXAnKSE7XG4gICAgdGhpcy50ZWxNb2xlY3VsZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVsLW1vbGVjdWxlcycpITtcbiAgICB0aGlzLnRlbE5vdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVsLW5vdGUnKSE7XG4gICAgdGhpcy50ZWxDbG9zZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZWwtY2xvc2UtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5vc2NDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3NjaWxsb3Njb3BlLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMub3NjQ3R4ID0gdGhpcy5vc2NDYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcblxuICAgIHRoaXMuZmlsdGVyQnV0dG9ucyA9IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoJy5maWx0ZXItYnRuJyk7XG4gICAgdGhpcy50aW1lbGFwc2VQbGF5QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpbWVsYXBzZS1wbGF5LWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMudGltZWxhcHNlU2xpZGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpbWVsYXBzZS1zbGlkZXInKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICAgIHRoaXMudGltZWxhcHNlWWVhcnNMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aW1lbGFwc2UteWVhcnMtbGFiZWwnKSE7XG5cbiAgICB0aGlzLmNvbmNlcHRNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LW1vZGFsJykhO1xuICAgIHRoaXMuY29uY2VwdEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtYmFkZ2UnKSE7XG4gICAgdGhpcy5jb25jZXB0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXRsZScpITtcbiAgICB0aGlzLmNvbmNlcHRCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtYm9keScpITtcbiAgICB0aGlzLmNvbmNlcHRWb2NhYlRlcm0gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC12b2NhYi10ZXJtJykhO1xuICAgIHRoaXMuY29uY2VwdFZvY2FiRGVmID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdm9jYWItZGVmJykhO1xuICAgIHRoaXMuY29uY2VwdE9rQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtb2stYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmdsb3NzYXJ5TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktbW9kYWwnKSE7XG4gICAgdGhpcy5nbG9zc2FyeUxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktbGlzdCcpITtcbiAgICB0aGlzLmdsb3NzYXJ5Q2xvc2VCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktY2xvc2UtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmNvbXBsZXRlTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29tcGxldGUtbW9kYWwnKSE7XG4gICAgdGhpcy5jb21wbGV0ZVNjb3JlVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wbGV0ZS1zY29yZS10ZXh0JykhO1xuICAgIHRoaXMuY29tcGxldGVDb250aW51ZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wbGV0ZS1jb250aW51ZS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmNvbXBsZXRlUmVzdGFydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wbGV0ZS1yZXN0YXJ0LWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5wb3B1bGF0ZUdsb3NzYXJ5KCk7XG4gICAgdGhpcy5iaW5kRE9NRXZlbnRzKCk7XG4gICAgdGhpcy5iaW5kR2FtZUV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb3B1bGF0ZUdsb3NzYXJ5KCk6IHZvaWQge1xuICAgIHRoaXMuZ2xvc3NhcnlMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgZW50cnkgb2YgR0xPU1NBUllfRU5UUklFUykge1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAnZ2xvc3NhcnktaXRlbSc7XG4gICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWl0ZW0tdG9wXCI+XG4gICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZ2xvc3NhcnktdGVybVwiPiR7ZW50cnkudGVybX08L3NwYW4+XG4gICAgICAgICAgICAke2VudHJ5LnByb251bmNpYXRpb24gPyBgPHNwYW4gY2xhc3M9XCJnbG9zc2FyeS1wcm9uXCI+KCR7ZW50cnkucHJvbnVuY2lhdGlvbn0pPC9zcGFuPmAgOiAnJ31cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImdsb3NzYXJ5LWNhdFwiPiR7ZW50cnkuY2F0ZWdvcnl9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPHAgY2xhc3M9XCJnbG9zc2FyeS1zaG9ydFwiPjxzdHJvbmc+SW4gUGxhaW4gV29yZHM6PC9zdHJvbmc+ICR7ZW50cnkuc2hvcnREZWZ9PC9wPlxuICAgICAgICA8cCBjbGFzcz1cImdsb3NzYXJ5LWRldGFpbFwiPiR7ZW50cnkuZGV0YWlsZWREZWZ9PC9wPlxuICAgICAgICA8cCBjbGFzcz1cImdsb3NzYXJ5LXJlYWxcIj48c3Ryb25nPlJlYWwtV29ybGQgQ29ubmVjdGlvbjo8L3N0cm9uZz4gJHtlbnRyeS5yZWFsV29ybGRDb25uZWN0aW9ufTwvcD5cbiAgICAgIGA7XG4gICAgICB0aGlzLmdsb3NzYXJ5TGlzdC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRET01FdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZGlzbWlzc1RpdGxlKCk7XG4gICAgfSk7XG5cbiAgICAvLyBBbHNvIGFsbG93IHRhcHBpbmcgYW55d2hlcmUgb24gdGhlIHRpdGxlIGJhY2tkcm9wIG9uY2UgcmVhZHlcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMudGl0bGVPdmVybGF5ICYmICF0aGlzLnN0YXJ0QnRuLmRpc2FibGVkKSB7XG4gICAgICAgIHRoaXMuZGlzbWlzc1RpdGxlKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmZpbHRlckJ1dHRvbnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGZpbHRlciA9IGJ0bi5kYXRhc2V0LmZpbHRlciBhcyBXYXZlbGVuZ3RoRmlsdGVyO1xuICAgICAgICBpZiAoZmlsdGVyKSB7XG4gICAgICAgICAgZ2FtZUV2ZW50cy5lbWl0KCdmaWx0ZXI6cmVxdWVzdCcsIGZpbHRlcik7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy50aW1lbGFwc2VQbGF5QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgaXNQbGF5aW5nID0gdGhpcy50aW1lbGFwc2VQbGF5QnRuLmNsYXNzTGlzdC5jb250YWlucygncGxheWluZycpO1xuICAgICAgZ2FtZUV2ZW50cy5lbWl0KCd0aW1lbGFwc2U6dG9nZ2xlJywgIWlzUGxheWluZyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnRpbWVsYXBzZVNsaWRlci5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIGNvbnN0IHllYXJzID0gTnVtYmVyKHRoaXMudGltZWxhcHNlU2xpZGVyLnZhbHVlKTtcbiAgICAgIGdhbWVFdmVudHMuZW1pdCgndGltZWxhcHNlOnNldCcsIHllYXJzKTtcbiAgICB9KTtcblxuICAgIHRoaXMudGVsQ2xvc2VCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBnYW1lRXZlbnRzLmVtaXQoJ3NmeDpwbGF5JywgJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLnRlbGVtZXRyeUNhcmQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnN0b3BPc2NpbGxvc2NvcGUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMudHV0b3JpYWxTa2lwQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgZ2FtZUV2ZW50cy5lbWl0KCdzZng6cGxheScsICd1aV9jbGljaycpO1xuICAgICAgdGhpcy50dXRvcmlhbERpc21pc3NlZCA9IHRydWU7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jb25jZXB0T2tCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBnYW1lRXZlbnRzLmVtaXQoJ3NmeDpwbGF5JywgJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc3luY01vZGFsVmlzaWJpbGl0eSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5nbG9zc2FyeUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGdhbWVFdmVudHMuZW1pdCgnc2Z4OnBsYXknLCAndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc3luY01vZGFsVmlzaWJpbGl0eSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5nbG9zc2FyeUNsb3NlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgZ2FtZUV2ZW50cy5lbWl0KCdzZng6cGxheScsICd1aV9jbGljaycpO1xuICAgICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zeW5jTW9kYWxWaXNpYmlsaXR5KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLmdsb3NzYXJ5TW9kYWwpIHtcbiAgICAgICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLnN5bmNNb2RhbFZpc2liaWxpdHkoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMubXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5vbk11dGVUb2dnbGUoKTtcbiAgICAgIHRoaXMubXV0ZUJ0bi50ZXh0Q29udGVudCA9IG11dGVkID8gJ1NvdW5kOiBPZmYnIDogJ1NvdW5kOiBPbic7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNvbXBsZXRlQ29udGludWVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBnYW1lRXZlbnRzLmVtaXQoJ3NmeDpwbGF5JywgJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLmNvbXBsZXRlTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnN5bmNNb2RhbFZpc2liaWxpdHkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuY29tcGxldGVSZXN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgZ2FtZUV2ZW50cy5lbWl0KCdzZng6cGxheScsICd1aV9jbGljaycpO1xuICAgICAgdGhpcy5jb21wbGV0ZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5yZXNldEhVREZvck5ld1J1bigpO1xuICAgICAgZ2FtZUV2ZW50cy5lbWl0KCdnYW1lOnJlc3RhcnQnKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY01vZGFsVmlzaWJpbGl0eSgpOiB2b2lkIHtcbiAgICBjb25zdCBhbnlPcGVuID1cbiAgICAgICF0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpIHx8XG4gICAgICAhdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgfHxcbiAgICAgICF0aGlzLmNvbXBsZXRlTW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKTtcbiAgICBpZiAodGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgdGhpcy51aUxheWVyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGFueU9wZW4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEdhbWVFdmVudHMoKTogdm9pZCB7XG4gICAgZ2FtZUV2ZW50cy5vbignc2NlbmU6cmVhZHknLCAoKSA9PiB7XG4gICAgICB0aGlzLnN0YXJ0QnRuLmRpc2FibGVkID0gZmFsc2U7XG4gICAgICB0aGlzLnN0YXJ0QnRuLnRleHRDb250ZW50ID0gJ0JlZ2luIE9ic2VydmF0aW9uJztcbiAgICB9KTtcblxuICAgIGdhbWVFdmVudHMub24oJ2ZpbHRlcjpjaGFuZ2VkJywgKGZpbHRlcjogV2F2ZWxlbmd0aEZpbHRlcikgPT4ge1xuICAgICAgY29uc3QgaW5mbyA9IEZJTFRFUl9JTkZPW2ZpbHRlcl07XG4gICAgICB0aGlzLmh1ZEZpbHRlck5hbWUudGV4dENvbnRlbnQgPSBpbmZvLnNob3J0TGFiZWw7XG4gICAgICB0aGlzLmh1ZEZpbHRlckRvdC5zdHlsZS5iYWNrZ3JvdW5kID0gaW5mby5hY2NlbnRDb2xvcjtcbiAgICAgIHRoaXMuaHVkRmlsdGVyRG90LnN0eWxlLmJveFNoYWRvdyA9IGAwIDAgMTBweCAke2luZm8uYWNjZW50Q29sb3J9YDtcblxuICAgICAgdGhpcy5maWx0ZXJCdXR0b25zLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYnRuLmRhdGFzZXQuZmlsdGVyID09PSBmaWx0ZXIpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICBnYW1lRXZlbnRzLm9uKCd0aW1lbGFwc2U6dXBkYXRlZCcsICh5ZWFyczogbnVtYmVyLCBwbGF5aW5nOiBib29sZWFuKSA9PiB7XG4gICAgICB0aGlzLnRpbWVsYXBzZVNsaWRlci52YWx1ZSA9IFN0cmluZyhNYXRoLnJvdW5kKHllYXJzKSk7XG4gICAgICB0aGlzLnRpbWVsYXBzZVllYXJzTGFiZWwudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHllYXJzKS50b0xvY2FsZVN0cmluZygpfSB5cnNgO1xuICAgICAgdGhpcy50aW1lbGFwc2VQbGF5QnRuLnRleHRDb250ZW50ID0gcGxheWluZyA/ICdQYXVzZScgOiAnUGxheSc7XG4gICAgICB0aGlzLnRpbWVsYXBzZVBsYXlCdG4uY2xhc3NMaXN0LnRvZ2dsZSgncGxheWluZycsIHBsYXlpbmcpO1xuICAgIH0pO1xuXG4gICAgZ2FtZUV2ZW50cy5vbigncHJvdG9zdGFyOmRpc2NvdmVyZWQnLCAoX2lkOiBzdHJpbmcsIGNvdW50OiBudW1iZXIsIHRvdGFsOiBudW1iZXIpID0+IHtcbiAgICAgIHRoaXMuaHVkUHJvdG9zdGFycy50ZXh0Q29udGVudCA9IGAke2NvdW50fSAvICR7dG90YWx9YDtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KGBQcm90b3N0YXIgRGlzY292ZXJlZCEgKCR7Y291bnR9LyR7dG90YWx9KWApO1xuICAgIH0pO1xuXG4gICAgZ2FtZUV2ZW50cy5vbigna25vdDp1bnZlaWxlZCcsIChuYW1lOiBzdHJpbmcpID0+IHtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KGBVViBFcm9zaW9uIFVudmVpbGVkOiAke25hbWV9YCk7XG4gICAgfSk7XG5cbiAgICBnYW1lRXZlbnRzLm9uKCdwcm9iZTpyZWFkaW5nJywgKHJlYWRpbmc6IFByb2JlUmVhZGluZykgPT4ge1xuICAgICAgdGhpcy5zaG93VGVsZW1ldHJ5KHJlYWRpbmcpO1xuICAgIH0pO1xuXG4gICAgZ2FtZUV2ZW50cy5vbigndHV0b3JpYWw6dXBkYXRlJywgKHN0ZXA6IG51bWJlciwgY29tcGxldGVkOiBib29sZWFuKSA9PiB7XG4gICAgICBpZiAoY29tcGxldGVkIHx8IHRoaXMudHV0b3JpYWxEaXNtaXNzZWQpIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3QgY2ZnID0gVFVUT1JJQUxfU1RFUFNbc3RlcF07XG4gICAgICBpZiAoIWNmZykge1xuICAgICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICB0aGlzLnR1dG9yaWFsVGl0bGUudGV4dENvbnRlbnQgPSBjZmcudGl0bGU7XG4gICAgICBjb25zdCB0ZXh0ID0gdGhpcy5pc0NvYXJzZVBvaW50ZXJcbiAgICAgICAgPyBjZmcuaW5zdHJ1Y3Rpb24ucmVwbGFjZSgnQ2xpY2sgXCJKV1NUIE5lYXItSVJcIiBiZWxvdyAob3IgcHJlc3MgMiknLCAnVGFwIFwiSldTVCBOZWFyLUlSXCIgYmVsb3cnKS5yZXBsYWNlKCdDbGljayBvciB0YXAnLCAnVGFwJylcbiAgICAgICAgOiBjZmcuaW5zdHJ1Y3Rpb247XG4gICAgICB0aGlzLnR1dG9yaWFsVGV4dC50ZXh0Q29udGVudCA9IHRleHQ7XG4gICAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgZ2FtZUV2ZW50cy5vbignY29uY2VwdDp0cmlnZ2VyJywgKHBvcHVwOiBDb25jZXB0UG9wdXApID0+IHtcbiAgICAgIHRoaXMuc2hvd0NvbmNlcHRQb3B1cChwb3B1cCk7XG4gICAgfSk7XG5cbiAgICBnYW1lRXZlbnRzLm9uKCdtaXNzaW9uOmNvbXBsZXRlJywgKHNjb3JlOiBudW1iZXIpID0+IHtcbiAgICAgIHRoaXMuY29tcGxldGVTY29yZVRleHQudGV4dENvbnRlbnQgPSBgJHtQUk9UT1NUQVJfSE9UU1BPVFMubGVuZ3RofSAvICR7UFJPVE9TVEFSX0hPVFNQT1RTLmxlbmd0aH0gUHJvdG9zdGFycyBDYXRhbG9nZWQgXHUwMEI3ICR7c2NvcmV9IE9ic2VydmF0b3J5IERhdGEgUG9pbnRzYDtcbiAgICAgIHRoaXMuY29tcGxldGVNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc3luY01vZGFsVmlzaWJpbGl0eSgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGRpc21pc3NUaXRsZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkgcmV0dXJuO1xuICAgIGdhbWVFdmVudHMuZW1pdCgnc2Z4OnBsYXknLCAndWlfY2xpY2snKTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdmYWRlLW91dCcpO1xuICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0sIDMyMCk7XG4gICAgdGhpcy51aUxheWVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGdhbWVFdmVudHMuZW1pdCgnZ2FtZTpzdGFydCcpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0SFVERm9yTmV3UnVuKCk6IHZvaWQge1xuICAgIHRoaXMudHV0b3JpYWxEaXNtaXNzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmh1ZFByb3Rvc3RhcnMudGV4dENvbnRlbnQgPSBgMCAvICR7UFJPVE9TVEFSX0hPVFNQT1RTLmxlbmd0aH1gO1xuICAgIHRoaXMudGVsZW1ldHJ5Q2FyZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5jb21wbGV0ZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3luY01vZGFsVmlzaWJpbGl0eSgpO1xuICAgIHRoaXMuc3RvcE9zY2lsbG9zY29wZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93Q29uY2VwdFBvcHVwKHBvcHVwOiBDb25jZXB0UG9wdXApOiB2b2lkIHtcbiAgICB0aGlzLmNvbmNlcHRCYWRnZS50ZXh0Q29udGVudCA9IHBvcHVwLmJhZGdlO1xuICAgIHRoaXMuY29uY2VwdFRpdGxlLnRleHRDb250ZW50ID0gcG9wdXAudGl0bGU7XG4gICAgdGhpcy5jb25jZXB0Qm9keS50ZXh0Q29udGVudCA9IHBvcHVwLmJvZHk7XG4gICAgdGhpcy5jb25jZXB0Vm9jYWJUZXJtLnRleHRDb250ZW50ID0gYFZvY2FidWxhcnkgXHUwMEI3ICR7cG9wdXAudm9jYWJUZXJtfWA7XG4gICAgdGhpcy5jb25jZXB0Vm9jYWJEZWYudGV4dENvbnRlbnQgPSBwb3B1cC52b2NhYkRlZjtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN5bmNNb2RhbFZpc2liaWxpdHkoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1RvYXN0KG1lc3NhZ2U6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RCYW5uZXIudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRoaXMudG9hc3RCYW5uZXIuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVyKTtcbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnRvYXN0QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB9LCAzMjAwKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1RlbGVtZXRyeShyZWFkaW5nOiBQcm9iZVJlYWRpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnRlbFNpdGVOYW1lLnRleHRDb250ZW50ID0gcmVhZGluZy5zaXRlTmFtZTtcbiAgICB0aGlzLnRlbFN0YXR1cy50ZXh0Q29udGVudCA9IHJlYWRpbmcuc3RhdHVzVGV4dDtcbiAgICB0aGlzLnRlbFN0YXR1cy5jbGFzc05hbWUgPSBgdGVsZW1ldHJ5LXN0YXR1cyAke1xuICAgICAgcmVhZGluZy5pc1Byb3Rvc3RhciA/ICdwcm90b3N0YXInIDogcmVhZGluZy5pc09ic2N1cmVkID8gJ29ic2N1cmVkJyA6ICdhbWJpZW50J1xuICAgIH1gO1xuICAgIHRoaXMudGVsRGVuc2l0eS50ZXh0Q29udGVudCA9IHJlYWRpbmcuZGVuc2l0eUxhYmVsO1xuICAgIHRoaXMudGVsVGVtcC50ZXh0Q29udGVudCA9IGAke3JlYWRpbmcudGVtcGVyYXR1cmVLLnRvTG9jYWxlU3RyaW5nKCl9IEtgO1xuICAgIHRoaXMudGVsTW9sZWN1bGVzLnRleHRDb250ZW50ID0gcmVhZGluZy5kb21pbmFudE1vbGVjdWxlcztcbiAgICB0aGlzLnRlbE5vdGUudGV4dENvbnRlbnQgPSByZWFkaW5nLm5vdGVUZXh0O1xuICAgIHRoaXMudGVsZW1ldHJ5Q2FyZC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIHRoaXMub3NjUmVhZGluZyA9IHJlYWRpbmc7XG4gICAgdGhpcy5zdGFydE9zY2lsbG9zY29wZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydE9zY2lsbG9zY29wZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5vc2NSYWZJZCkgcmV0dXJuO1xuICAgIGNvbnN0IGRyYXcgPSAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMub3NjQ3R4IHx8IHRoaXMudGVsZW1ldHJ5Q2FyZC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICAgIHRoaXMub3NjUmFmSWQgPSAwO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICB0aGlzLm9zY1BoYXNlICs9IDAuMDg7XG4gICAgICBjb25zdCBjdHggPSB0aGlzLm9zY0N0eDtcbiAgICAgIGNvbnN0IHcgPSB0aGlzLm9zY0NhbnZhcy53aWR0aDtcbiAgICAgIGNvbnN0IGggPSB0aGlzLm9zY0NhbnZhcy5oZWlnaHQ7XG4gICAgICBjb25zdCByID0gdGhpcy5vc2NSZWFkaW5nO1xuXG4gICAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgICAvLyBTdWJ0bGUgb3NjaWxsb3Njb3BlIGdyaWRcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4xNCknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICBmb3IgKGxldCBneCA9IDA7IGd4IDwgdzsgZ3ggKz0gMjgpIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKGd4LCAwKTtcbiAgICAgICAgY3R4LmxpbmVUbyhneCwgaCk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgaCAvIDIpO1xuICAgICAgY3R4LmxpbmVUbyh3LCBoIC8gMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIE9wdGljYWwgd2F2ZSArIHNwZWN0cmFsIGVtaXNzaW9uIHNwaWtlXG4gICAgICBjb25zdCBmcmVxID0gciA/IChyLmZpbHRlclVzZWQgPT09ICdodWJibGUnID8gMC4xMyA6IHIuZmlsdGVyVXNlZCA9PT0gJ25pcmNhbScgPyAwLjA3NSA6IDAuMDQyKSA6IDAuMDg7XG4gICAgICBjb25zdCBjb2xvciA9IHI/LmlzUHJvdG9zdGFyXG4gICAgICAgID8gJyNmYmJmMjQnXG4gICAgICAgIDogcj8uZmlsdGVyVXNlZCA9PT0gJ21pcmknXG4gICAgICAgICAgPyAnI2Y0NzI5MCdcbiAgICAgICAgICA6ICcjMzhiZGY4JztcblxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gY29sb3I7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IHggPSAwOyB4IDwgdzsgeCsrKSB7XG4gICAgICAgIGNvbnN0IG5vcm1YID0geCAvIHc7XG4gICAgICAgIGNvbnN0IGJhc2VXYXZlID0gTWF0aC5zaW4oeCAqIGZyZXEgKyB0aGlzLm9zY1BoYXNlKSAqIChyPy5pc1Byb3Rvc3RhciA/IDExIDogNyk7XG4gICAgICAgIGNvbnN0IGhhcm1vbmljID0gTWF0aC5zaW4oeCAqIGZyZXEgKiAyLjMgLSB0aGlzLm9zY1BoYXNlICogMS40KSAqIDMuNTtcbiAgICAgICAgLy8gUHJvdG9zdGFyIGVtaXNzaW9uIHNwaWtlIGluIGNlbnRlci1yaWdodFxuICAgICAgICBjb25zdCBzcGlrZURpc3QgPSBNYXRoLmFicyhub3JtWCAtIDAuNjIpO1xuICAgICAgICBjb25zdCBzcGlrZSA9IHI/LmlzUHJvdG9zdGFyID8gTWF0aC5leHAoLXNwaWtlRGlzdCAqIHNwaWtlRGlzdCAqIDIyMCkgKiAtMTggOiAwO1xuICAgICAgICBjb25zdCB5ID0gaCAqIDAuNTYgKyBiYXNlV2F2ZSArIGhhcm1vbmljICsgc3Bpa2U7XG4gICAgICAgIGlmICh4ID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIFdhdmVsZW5ndGggbGFiZWxcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyMjYsIDIzMiwgMjQwLCAwLjc4KSc7XG4gICAgICBjdHguZm9udCA9ICdib2xkIDEwcHggQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnO1xuICAgICAgY29uc3QgbGFiZWwgPSByID8gYFx1MDNCQiBQZWFrICR7ci53YXZlbGVuZ3RoUGVha1VtLnRvRml4ZWQoMil9IFx1MDBCNW1gIDogJ1NwZWN0cnVtJztcbiAgICAgIGN0eC5maWxsVGV4dChsYWJlbCwgOCwgMTMpO1xuXG4gICAgICB0aGlzLm9zY1JhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGRyYXcpO1xuICAgIH07XG4gICAgdGhpcy5vc2NSYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZShkcmF3KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RvcE9zY2lsbG9zY29wZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5vc2NSYWZJZCkge1xuICAgICAgY2FuY2VsQW5pbWF0aW9uRnJhbWUodGhpcy5vc2NSYWZJZCk7XG4gICAgICB0aGlzLm9zY1JhZklkID0gMDtcbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLGdCQUFNLElBQUksVUFBVSxpQ0FBaUM7QUFBQSxRQUN2RDtBQUVBLFlBQUksV0FBVyxJQUFJLEdBQUcsSUFBSSxXQUFXLFNBQVMsSUFBSSxHQUM5QyxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxFQUFHLFNBQVEsUUFBUSxHQUFHLElBQUksVUFBVSxRQUFRO0FBQUEsaUJBQzNELENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRSxHQUFJLFNBQVEsUUFBUSxHQUFHLEVBQUUsS0FBSyxRQUFRO0FBQUEsWUFDaEUsU0FBUSxRQUFRLEdBQUcsSUFBSSxDQUFDLFFBQVEsUUFBUSxHQUFHLEdBQUcsUUFBUTtBQUUzRCxlQUFPO0FBQUEsTUFDVDtBQVNBLGVBQVMsV0FBVyxTQUFTLEtBQUs7QUFDaEMsWUFBSSxFQUFFLFFBQVEsaUJBQWlCLEVBQUcsU0FBUSxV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QUEsTUFDZCxjQUFjO0FBQUEsTUFDZCxtQkFBbUI7QUFBQSxNQUNuQixrQkFBa0I7QUFBQSxNQUNsQixhQUFhO0FBQUEsTUFDYixhQUFhO0FBQUEsTUFDYixrQkFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixJQUFJO0FBQUEsTUFDSixJQUFJO0FBQUEsTUFDSixrQkFBa0I7QUFBQSxNQUNsQixrQkFBa0IsQ0FBQyxVQUFVLE1BQU07QUFBQSxNQUNuQyxjQUNFO0FBQUEsTUFDRixjQUFjO0FBQUEsTUFDZCxjQUFjO0FBQUEsTUFDZCxjQUFjO0FBQUEsTUFDZCxtQkFBbUI7QUFBQSxNQUNuQixrQkFBa0I7QUFBQSxNQUNsQixhQUFhO0FBQUEsTUFDYixhQUFhO0FBQUEsTUFDYixrQkFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixJQUFJO0FBQUEsTUFDSixJQUFJO0FBQUEsTUFDSixrQkFBa0I7QUFBQSxNQUNsQixrQkFBa0IsQ0FBQyxVQUFVLE1BQU07QUFBQSxNQUNuQyxjQUNFO0FBQUEsTUFDRixjQUFjO0FBQUEsTUFDZCxjQUFjO0FBQUEsTUFDZCxjQUFjO0FBQUEsTUFDZCxtQkFBbUI7QUFBQSxNQUNuQixrQkFBa0I7QUFBQSxNQUNsQixhQUFhO0FBQUEsTUFDYixhQUFhO0FBQUEsTUFDYixrQkFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixJQUFJO0FBQUEsTUFDSixJQUFJO0FBQUEsTUFDSixrQkFBa0I7QUFBQSxNQUNsQixrQkFBa0IsQ0FBQyxNQUFNO0FBQUEsTUFDekIsY0FDRTtBQUFBLE1BQ0YsY0FBYztBQUFBLE1BQ2QsY0FBYztBQUFBLE1BQ2QsY0FBYztBQUFBLE1BQ2QsbUJBQW1CO0FBQUEsTUFDbkIsa0JBQWtCO0FBQUEsTUFDbEIsYUFBYTtBQUFBLE1BQ2IsYUFBYTtBQUFBLE1BQ2Isa0JBQ0U7QUFBQSxNQUNGLHNCQUFzQjtBQUFBLElBQ3hCO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsSUFBSTtBQUFBLE1BQ0osSUFBSTtBQUFBLE1BQ0osa0JBQWtCO0FBQUEsTUFDbEIsa0JBQWtCLENBQUMsVUFBVSxNQUFNO0FBQUEsTUFDbkMsY0FDRTtBQUFBLE1BQ0YsY0FBYztBQUFBLE1BQ2QsY0FBYztBQUFBLE1BQ2QsY0FBYztBQUFBLE1BQ2QsbUJBQW1CO0FBQUEsTUFDbkIsa0JBQWtCO0FBQUEsTUFDbEIsYUFBYTtBQUFBLE1BQ2IsYUFBYTtBQUFBLE1BQ2Isa0JBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsSUFBSTtBQUFBLE1BQ0osSUFBSTtBQUFBLE1BQ0osa0JBQWtCO0FBQUEsTUFDbEIsa0JBQWtCLENBQUMsVUFBVSxNQUFNO0FBQUEsTUFDbkMsY0FDRTtBQUFBLE1BQ0YsY0FBYztBQUFBLE1BQ2QsY0FBYztBQUFBLE1BQ2QsY0FBYztBQUFBLE1BQ2QsbUJBQW1CO0FBQUEsTUFDbkIsa0JBQWtCO0FBQUEsTUFDbEIsYUFBYTtBQUFBLE1BQ2IsYUFBYTtBQUFBLE1BQ2Isa0JBQ0U7QUFBQSxJQUNKO0FBQUEsRUFDRjtBQUVPLE1BQU0saUJBQStDO0FBQUEsSUFDMUQsZ0JBQWdCO0FBQUEsTUFDZCxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxVQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0EsYUFBYTtBQUFBLE1BQ1gsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsVUFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBLGtCQUFrQjtBQUFBLE1BQ2hCLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFVBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQSxXQUFXO0FBQUEsTUFDVCxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxVQUNFO0FBQUEsSUFDSjtBQUFBLEVBQ0Y7QUFFTyxNQUFNLG1CQUFvQztBQUFBLElBQy9DO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixlQUFlO0FBQUEsTUFDZixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixhQUNFO0FBQUEsTUFDRixxQkFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixlQUFlO0FBQUEsTUFDZixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixhQUNFO0FBQUEsTUFDRixxQkFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixlQUFlO0FBQUEsTUFDZixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixhQUNFO0FBQUEsTUFDRixxQkFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixlQUFlO0FBQUEsTUFDZixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixhQUNFO0FBQUEsTUFDRixxQkFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixlQUFlO0FBQUEsTUFDZixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixhQUNFO0FBQUEsTUFDRixxQkFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixlQUFlO0FBQUEsTUFDZixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixhQUNFO0FBQUEsTUFDRixxQkFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixlQUFlO0FBQUEsTUFDZixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixhQUNFO0FBQUEsTUFDRixxQkFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixlQUFlO0FBQUEsTUFDZixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixhQUNFO0FBQUEsTUFDRixxQkFDRTtBQUFBLElBQ0o7QUFBQSxFQUNGO0FBU08sTUFBTSxpQkFBdUM7QUFBQSxJQUNsRDtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsYUFDRTtBQUFBLE1BQ0YsTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxhQUNFO0FBQUEsTUFDRixNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLGFBQ0U7QUFBQSxNQUNGLE1BQU07QUFBQSxJQUNSO0FBQUEsRUFDRjs7O0FDOVZBLHFCQUF5QjtBQUd6QixNQUFPLHdCQUFRLGFBQUFDOzs7QUNrQlIsTUFBTSxhQUFhLElBQUksc0JBQXlCOzs7QUNyQnZELHNCQUFtQjtBQTBDbkIsTUFBTSxVQUFVO0FBQ2hCLE1BQU0sVUFBVTtBQUVULE1BQU0sY0FBTixjQUEwQixjQUFBQyxRQUFPLE1BQU07QUFBQSxJQUNwQztBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0EsVUFBc0MsQ0FBQztBQUFBLElBQ3ZDLFFBQXVCLENBQUM7QUFBQSxJQUN4QixRQUFvQixDQUFDO0FBQUEsSUFDckIsV0FBdUMsb0JBQUksSUFBSTtBQUFBLElBQy9DO0FBQUE7QUFBQSxJQUdELGVBQWlDO0FBQUEsSUFDaEMsZ0JBQWtEO0FBQUEsTUFDeEQsUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNPLGVBQWU7QUFBQSxJQUNmLG1CQUFtQjtBQUFBLElBQ25CLGdCQUE2QixvQkFBSSxJQUFJO0FBQUEsSUFDckMsUUFBUTtBQUFBLElBQ1IsWUFBWTtBQUFBLElBQ1osV0FBVztBQUFBLElBQ1YsVUFBVTtBQUFBO0FBQUEsSUFHVixnQkFBNkIsb0JBQUksSUFBSTtBQUFBLElBQ3RDLGVBQWU7QUFBQSxJQUNmLG9CQUFvQjtBQUFBO0FBQUEsSUFHbkIsYUFBYTtBQUFBLElBQ2IsYUFBYTtBQUFBLElBQ2IsVUFBVTtBQUFBLElBQ1YsVUFBVTtBQUFBLElBQ1YsYUFBYTtBQUFBLElBQ2IsWUFBWTtBQUFBLElBQ1osYUFBYTtBQUFBLElBQ2IsYUFBYTtBQUFBLElBQ2IsZ0JBQWdCO0FBQUEsSUFDaEIsZ0JBQWdCO0FBQUEsSUFDaEIsYUFBYTtBQUFBLElBQ2IsZUFBZTtBQUFBLElBQ2YsZUFBZTtBQUFBLElBRWY7QUFBQSxJQUVSLGNBQWM7QUFDWixZQUFNLEVBQUUsS0FBSyxjQUFjLENBQUM7QUFBQSxJQUM5QjtBQUFBLElBRU8sVUFBZ0I7QUFDckIsV0FBSyxLQUFLLE1BQU0sa0JBQWtCLHVDQUF1QztBQUN6RSxXQUFLLEtBQUssTUFBTSxrQkFBa0IsdUNBQXVDO0FBQ3pFLFdBQUssS0FBSyxNQUFNLGdCQUFnQixxQ0FBcUM7QUFBQSxJQUN2RTtBQUFBLElBRU8sU0FBZTtBQUVwQixXQUFLLGVBQWU7QUFDcEIsV0FBSyxnQkFBZ0IsRUFBRSxRQUFRLEdBQUcsUUFBUSxHQUFHLE1BQU0sRUFBRTtBQUNyRCxXQUFLLGVBQWU7QUFDcEIsV0FBSyxtQkFBbUI7QUFDeEIsV0FBSyxnQkFBZ0Isb0JBQUksSUFBSTtBQUM3QixXQUFLLFFBQVE7QUFDYixXQUFLLFlBQVk7QUFDakIsV0FBSyxXQUFXO0FBQ2hCLFdBQUssVUFBVTtBQUNmLFdBQUssZ0JBQWdCLG9CQUFJLElBQUk7QUFDN0IsV0FBSyxlQUFlO0FBQ3BCLFdBQUssb0JBQW9CO0FBQ3pCLFdBQUssYUFBYTtBQUNsQixXQUFLLGFBQWE7QUFDbEIsV0FBSyxVQUFVLENBQUM7QUFDaEIsV0FBSyxRQUFRLENBQUM7QUFDZCxXQUFLLFFBQVEsQ0FBQztBQUNkLFdBQUssV0FBVyxvQkFBSSxJQUFJO0FBRXhCLFdBQUsseUJBQXlCO0FBQzlCLFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssYUFBYTtBQUNsQixXQUFLLGVBQWU7QUFDcEIsV0FBSywyQkFBMkI7QUFDaEMsV0FBSyxjQUFjO0FBRW5CLFdBQUssaUJBQWlCLEtBQUssSUFBSSxVQUFVLEdBQUcsQ0FBQyxFQUFFLFNBQVMsRUFBRTtBQUUxRCxXQUFLLFdBQVc7QUFDaEIsV0FBSyxvQkFBb0I7QUFFekIsV0FBSyxhQUFhLEtBQUssTUFBTSxPQUFPLEtBQUssTUFBTSxNQUFNO0FBQ3JELFdBQUssY0FBYyxDQUFDLGFBQWtDO0FBQ3BELGFBQUssYUFBYSxTQUFTLE9BQU8sU0FBUyxNQUFNO0FBQUEsTUFDbkQ7QUFDQSxXQUFLLE1BQU0sR0FBRyxVQUFVLEtBQUssV0FBVztBQUV4QyxXQUFLLE9BQU8sS0FBSyxjQUFBQSxRQUFPLE9BQU8sT0FBTyxVQUFVLE1BQU07QUFDcEQsWUFBSSxLQUFLLGFBQWE7QUFDcEIsZUFBSyxNQUFNLElBQUksVUFBVSxLQUFLLFdBQVc7QUFBQSxRQUMzQztBQUNBLGFBQUsscUJBQXFCO0FBQUEsTUFDNUIsQ0FBQztBQUVELGlCQUFXLEtBQUssYUFBYTtBQUFBLElBQy9CO0FBQUEsSUFFUSwyQkFBaUM7QUFDdkMsVUFBSSxDQUFDLEtBQUssU0FBUyxPQUFPLFdBQVcsR0FBRztBQUN0QyxjQUFNLElBQUksS0FBSyxTQUFTLGFBQWEsYUFBYSxLQUFLLEdBQUc7QUFDMUQsWUFBSSxHQUFHO0FBQ0wsZ0JBQU0sTUFBTSxFQUFFLFdBQVc7QUFDekIsZ0JBQU0sSUFBSSxJQUFJLHFCQUFxQixJQUFJLElBQUksR0FBRyxJQUFJLElBQUksRUFBRTtBQUN4RCxZQUFFLGFBQWEsR0FBRyxxQkFBcUI7QUFDdkMsWUFBRSxhQUFhLE1BQU0sd0JBQXdCO0FBQzdDLFlBQUUsYUFBYSxLQUFLLHVCQUF1QjtBQUMzQyxZQUFFLGFBQWEsR0FBRyxvQkFBb0I7QUFDdEMsY0FBSSxZQUFZO0FBQ2hCLGNBQUksU0FBUyxHQUFHLEdBQUcsS0FBSyxHQUFHO0FBQzNCLFlBQUUsUUFBUTtBQUFBLFFBQ1o7QUFBQSxNQUNGO0FBRUEsVUFBSSxDQUFDLEtBQUssU0FBUyxPQUFPLFVBQVUsR0FBRztBQUNyQyxjQUFNLElBQUksS0FBSyxTQUFTLGFBQWEsWUFBWSxLQUFLLEVBQUU7QUFDeEQsWUFBSSxHQUFHO0FBQ0wsZ0JBQU0sTUFBTSxFQUFFLFdBQVc7QUFDekIsZ0JBQU0sSUFBSSxJQUFJLHFCQUFxQixHQUFHLElBQUksS0FBSyxFQUFFO0FBQ2pELFlBQUUsYUFBYSxHQUFHLHdCQUF3QjtBQUMxQyxZQUFFLGFBQWEsTUFBTSx3QkFBd0I7QUFDN0MsWUFBRSxhQUFhLEtBQUssd0JBQXdCO0FBQzVDLFlBQUUsYUFBYSxHQUFHLHFCQUFxQjtBQUN2QyxjQUFJLFlBQVk7QUFDaEIsY0FBSSxVQUFVO0FBQ2QsY0FBSSxPQUFPLEdBQUcsRUFBRTtBQUNoQixjQUFJLE9BQU8sS0FBSyxDQUFDO0FBQ2pCLGNBQUksT0FBTyxLQUFLLEVBQUU7QUFDbEIsY0FBSSxPQUFPLEdBQUcsRUFBRTtBQUNoQixjQUFJLFVBQVU7QUFDZCxjQUFJLEtBQUs7QUFDVCxZQUFFLFFBQVE7QUFBQSxRQUNaO0FBQUEsTUFDRjtBQUVBLFVBQUksQ0FBQyxLQUFLLFNBQVMsT0FBTyxVQUFVLEdBQUc7QUFDckMsY0FBTSxJQUFJLEtBQUssU0FBUyxhQUFhLFlBQVksS0FBSyxHQUFHO0FBQ3pELFlBQUksR0FBRztBQUNMLGdCQUFNLE1BQU0sRUFBRSxXQUFXO0FBQ3pCLGdCQUFNLElBQUksSUFBSSxxQkFBcUIsSUFBSSxHQUFHLElBQUksR0FBRztBQUNqRCxZQUFFLGFBQWEsR0FBRyx3QkFBd0I7QUFDMUMsWUFBRSxhQUFhLE1BQU0sdUJBQXVCO0FBQzVDLFlBQUUsYUFBYSxHQUFHLG9CQUFvQjtBQUN0QyxjQUFJLFlBQVk7QUFDaEIsY0FBSSxVQUFVO0FBQ2QsY0FBSSxPQUFPLElBQUksQ0FBQztBQUNoQixjQUFJLE9BQU8sS0FBSyxDQUFDO0FBQ2pCLGNBQUksT0FBTyxLQUFLLEdBQUc7QUFDbkIsY0FBSSxPQUFPLEdBQUcsR0FBRztBQUNqQixjQUFJLFVBQVU7QUFDZCxjQUFJLEtBQUs7QUFDVCxZQUFFLFFBQVE7QUFBQSxRQUNaO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLG9CQUEwQjtBQUNoQyxXQUFLLGNBQWMsS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLGdCQUFnQixFQUFFLFVBQVUsR0FBRyxDQUFDLEVBQUUsU0FBUyxDQUFDO0FBQ3BGLFdBQUssY0FBYyxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsZ0JBQWdCLEVBQUUsVUFBVSxHQUFHLENBQUMsRUFBRSxTQUFTLENBQUMsRUFBRSxTQUFTLENBQUM7QUFDaEcsV0FBSyxZQUFZLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxjQUFjLEVBQUUsVUFBVSxHQUFHLENBQUMsRUFBRSxTQUFTLENBQUMsRUFBRSxTQUFTLENBQUM7QUFDNUYsV0FBSyxjQUFjLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxDQUFDO0FBQUEsSUFDbkQ7QUFBQSxJQUVRLGVBQXFCO0FBQzNCLFlBQU0sY0FBYztBQUFBLFFBQ2xCLEVBQUUsSUFBSSxNQUFNLE9BQU8sSUFBSSxPQUFPLElBQUk7QUFBQSxRQUNsQyxFQUFFLElBQUksTUFBTSxPQUFPLElBQUksT0FBTyxJQUFJO0FBQUEsUUFDbEMsRUFBRSxJQUFJLE1BQU0sT0FBTyxHQUFHLE9BQU8sSUFBSTtBQUFBLFFBQ2pDLEVBQUUsSUFBSSxNQUFNLE9BQU8sSUFBSSxPQUFPLElBQUk7QUFBQSxNQUNwQztBQUNBLGlCQUFXLE9BQU8sYUFBYTtBQUM3QixjQUFNLE9BQU8sS0FBSyxJQUNmLE1BQU0sR0FBRyxHQUFHLFVBQVUsRUFDdEIsVUFBVSxLQUFLLENBQUMsRUFDaEIsU0FBUyxDQUFDLEVBQ1YsYUFBYSxjQUFBQSxRQUFPLFdBQVcsR0FBRyxFQUNsQyxTQUFTLElBQUksS0FBSyxFQUNsQixTQUFTLElBQUk7QUFDaEIsYUFBSyxRQUFRLE9BQU8sR0FBRztBQUN2QixhQUFLLFFBQVEsS0FBSyxJQUFJO0FBQUEsTUFDeEI7QUFBQSxJQUNGO0FBQUEsSUFFUSxpQkFBdUI7QUFDN0IsWUFBTSxRQUFRO0FBQ2QsZUFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFFOUIsY0FBTSxRQUFRLElBQUksS0FBSyxPQUFPO0FBQzlCLGNBQU0sS0FBTyxPQUFPLE1BQVEsTUFBUSxPQUFPO0FBQzNDLGNBQU0sS0FBUSxPQUFPLElBQUssTUFBUSxNQUFRLE9BQU87QUFDakQsY0FBTSxTQUFTLEtBQUssSUFDakIsTUFBTSxHQUFHLEdBQUcsV0FBVyxFQUN2QixTQUFTLENBQUMsRUFDVixhQUFhLGNBQUFBLFFBQU8sV0FBVyxHQUFHLEVBQ2xDLFNBQVMsT0FBUSxJQUFJLElBQUssS0FBSztBQUNsQyxjQUFNLE9BQU8sSUFBSSxNQUFNLElBQUksV0FBVyxJQUFJLE1BQU0sSUFBSSxXQUFXO0FBQy9ELGVBQU8sUUFBUSxJQUFJO0FBQ25CLGFBQUssTUFBTSxLQUFLO0FBQUEsVUFDZDtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsVUFDQSxXQUFXLE9BQVEsSUFBSSxJQUFLO0FBQUEsVUFDNUIsT0FBTyxNQUFPLElBQUksSUFBSztBQUFBLFVBQ3ZCLE9BQU8sSUFBSTtBQUFBLFVBQ1gsU0FBUyxJQUFJLE1BQU0sSUFBSSxPQUFPO0FBQUEsUUFDaEMsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGO0FBQUEsSUFFUSw2QkFBbUM7QUFFekMsWUFBTSxZQUFZO0FBQUEsUUFDaEIsRUFBRSxJQUFJLE1BQU0sSUFBSSxLQUFLO0FBQUEsUUFDckIsRUFBRSxJQUFJLE1BQU0sSUFBSSxLQUFLO0FBQUEsUUFDckIsRUFBRSxJQUFJLE1BQU0sSUFBSSxLQUFLO0FBQUEsUUFDckIsRUFBRSxJQUFJLE1BQU0sSUFBSSxLQUFLO0FBQUEsUUFDckIsRUFBRSxJQUFJLE1BQU0sSUFBSSxLQUFLO0FBQUEsUUFDckIsRUFBRSxJQUFJLE1BQU0sSUFBSSxLQUFLO0FBQUEsUUFDckIsRUFBRSxJQUFJLE1BQU0sSUFBSSxLQUFLO0FBQUEsUUFDckIsRUFBRSxJQUFJLEtBQU0sSUFBSSxLQUFLO0FBQUEsTUFDdkI7QUFDQSxlQUFTLElBQUksR0FBRyxJQUFJLElBQUksS0FBSztBQUMzQixjQUFNLFNBQVMsVUFBVSxJQUFJLFVBQVUsTUFBTTtBQUM3QyxjQUFNLFNBQVMsS0FBSyxJQUNqQixNQUFNLEdBQUcsR0FBRyxXQUFXLEVBQ3ZCLFNBQVMsQ0FBQyxFQUNWLGFBQWEsY0FBQUEsUUFBTyxXQUFXLEdBQUcsRUFDbEMsUUFBUSxJQUFJLE1BQU0sSUFBSSxVQUFXLFFBQVEsRUFDekMsU0FBUyxDQUFDO0FBQ2IsYUFBSyxNQUFNLEtBQUs7QUFBQSxVQUNkO0FBQUEsVUFDQSxRQUFRLE9BQU8sTUFBTyxJQUFJLElBQUssS0FBSztBQUFBLFVBQ3BDLFFBQVEsT0FBTyxNQUFPLElBQUksSUFBSyxLQUFLO0FBQUEsVUFDcEMsSUFBSSxRQUFVLElBQUksSUFBSztBQUFBLFVBQ3ZCLElBQUksU0FBVSxJQUFJLElBQUs7QUFBQSxVQUN2QixNQUFPLElBQUksS0FBTTtBQUFBLFVBQ2pCLFNBQVM7QUFBQSxVQUNULE9BQU8sT0FBUSxJQUFJLElBQUs7QUFBQSxRQUMxQixDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0Y7QUFBQSxJQUVRLGdCQUFzQjtBQUM1QixlQUFTLE1BQU0sR0FBRyxNQUFNLG1CQUFtQixRQUFRLE9BQU87QUFDeEQsY0FBTSxNQUFNLG1CQUFtQixHQUFHO0FBQ2xDLGNBQU0sWUFBWSxLQUFLLElBQUksVUFBVSxHQUFHLENBQUMsRUFBRSxTQUFTLEVBQUU7QUFFdEQsY0FBTSxXQUFXLEtBQUssSUFBSSxVQUFVLEdBQUcsQ0FBQyxFQUFFLFNBQVMsQ0FBQztBQUNwRCxjQUFNLFdBQVcsS0FBSyxJQUNuQixNQUFNLEdBQUcsR0FBRyxVQUFVLEVBQ3RCLFVBQVUsR0FBRyxHQUFHLEVBQ2hCLGFBQWEsY0FBQUEsUUFBTyxXQUFXLEdBQUcsRUFDbEMsUUFBUSxJQUFJLFdBQVcsRUFDdkIsU0FBUyxJQUFJLFdBQVcsRUFDeEIsU0FBUyxNQUFNLEdBQUc7QUFDckIsY0FBTSxXQUFXLEtBQUssSUFDbkIsTUFBTSxHQUFHLEdBQUcsVUFBVSxFQUN0QixVQUFVLEdBQUcsR0FBRyxFQUNoQixhQUFhLGNBQUFBLFFBQU8sV0FBVyxHQUFHLEVBQ2xDLFFBQVEsSUFBSSxXQUFXLEVBQ3ZCLFNBQVMsSUFBSSxjQUFjLEdBQUcsRUFDOUIsU0FBUyxNQUFNLEdBQUc7QUFDckIsaUJBQVMsSUFBSSxDQUFDLFVBQVUsUUFBUSxDQUFDO0FBRWpDLGNBQU0sWUFBWSxLQUFLLElBQUksT0FBTyxHQUFHLEdBQUcsSUFBSSxJQUFJLGFBQWEsSUFBSTtBQUNqRSxrQkFBVSxlQUFlLEdBQUcsSUFBSSxhQUFhLElBQUk7QUFFakQsY0FBTSxZQUFZLEtBQUssSUFDcEIsTUFBTSxHQUFHLEdBQUcsV0FBVyxFQUN2QixhQUFhLGNBQUFBLFFBQU8sV0FBVyxHQUFHLEVBQ2xDLFFBQVEsSUFBSSxXQUFXLEVBQ3ZCLFNBQVMsSUFBSTtBQUVoQixrQkFBVSxJQUFJLENBQUMsVUFBVSxXQUFXLFNBQVMsQ0FBQztBQUU5QyxhQUFLLFNBQVMsSUFBSSxJQUFJLElBQUk7QUFBQSxVQUN4QixRQUFRO0FBQUEsVUFDUjtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsVUFDQTtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsVUFDQSxZQUFZLE1BQU07QUFBQSxVQUNsQixrQkFBa0IsSUFBSSxxQkFBcUI7QUFBQSxRQUM3QyxDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0Y7QUFBQSxJQUVRLGFBQW1CO0FBQ3pCLFdBQUssTUFBTSxHQUFHLGVBQWUsQ0FBQyxZQUFrQztBQUM5RCxZQUFJLENBQUMsS0FBSyxhQUFhLEtBQUssU0FBVTtBQUN0QyxhQUFLLGFBQWE7QUFDbEIsYUFBSyxZQUFZO0FBQ2pCLGFBQUssYUFBYSxRQUFRO0FBQzFCLGFBQUssYUFBYSxRQUFRO0FBQzFCLGFBQUssZ0JBQWdCLEtBQUs7QUFDMUIsYUFBSyxnQkFBZ0IsS0FBSztBQUFBLE1BQzVCLENBQUM7QUFFRCxXQUFLLE1BQU0sR0FBRyxlQUFlLENBQUMsWUFBa0M7QUFDOUQsWUFBSSxDQUFDLEtBQUssY0FBYyxDQUFDLEtBQUssYUFBYSxLQUFLLFNBQVU7QUFDMUQsY0FBTSxLQUFLLFFBQVEsSUFBSSxLQUFLO0FBQzVCLGNBQU0sS0FBSyxRQUFRLElBQUksS0FBSztBQUM1QixZQUFJLEtBQUssTUFBTSxJQUFJLEVBQUUsSUFBSSxHQUFHO0FBQzFCLGVBQUssWUFBWTtBQUFBLFFBQ25CO0FBQ0EsWUFBSSxLQUFLLGNBQWMsS0FBSyxVQUFVLEtBQUssS0FBSyxVQUFVLElBQUk7QUFDNUQsZUFBSyxhQUFhLGNBQUFBLFFBQU8sS0FBSztBQUFBLFlBQzVCLEtBQUssZ0JBQWdCO0FBQUEsWUFDckIsQ0FBQyxLQUFLO0FBQUEsWUFDTixLQUFLO0FBQUEsVUFDUDtBQUNBLGVBQUssYUFBYSxjQUFBQSxRQUFPLEtBQUs7QUFBQSxZQUM1QixLQUFLLGdCQUFnQjtBQUFBLFlBQ3JCLENBQUMsS0FBSztBQUFBLFlBQ04sS0FBSztBQUFBLFVBQ1A7QUFDQSxlQUFLLHFCQUFxQjtBQUFBLFFBQzVCO0FBQUEsTUFDRixDQUFDO0FBRUQsV0FBSyxNQUFNLEdBQUcsYUFBYSxDQUFDLFlBQWtDO0FBQzVELFlBQUksQ0FBQyxLQUFLLFdBQVk7QUFDdEIsYUFBSyxhQUFhO0FBQ2xCLFlBQUksQ0FBQyxLQUFLLGFBQWEsS0FBSyxTQUFVO0FBQ3RDLFlBQUksQ0FBQyxLQUFLLFdBQVc7QUFDbkIsZUFBSyxrQkFBa0IsUUFBUSxHQUFHLFFBQVEsQ0FBQztBQUFBLFFBQzdDO0FBQUEsTUFDRixDQUFDO0FBR0QsV0FBSyxNQUFNLFVBQVUsR0FBRyxlQUFlLE1BQU07QUFDM0MsWUFBSSxLQUFLLFVBQVcsTUFBSyxVQUFVLFFBQVE7QUFBQSxNQUM3QyxDQUFDO0FBQ0QsV0FBSyxNQUFNLFVBQVUsR0FBRyxlQUFlLE1BQU07QUFDM0MsWUFBSSxLQUFLLFVBQVcsTUFBSyxVQUFVLFFBQVE7QUFBQSxNQUM3QyxDQUFDO0FBQ0QsV0FBSyxNQUFNLFVBQVUsR0FBRyxpQkFBaUIsTUFBTTtBQUM3QyxZQUFJLEtBQUssVUFBVyxNQUFLLFVBQVUsTUFBTTtBQUFBLE1BQzNDLENBQUM7QUFDRCxXQUFLLE1BQU0sVUFBVSxHQUFHLGlCQUFpQixNQUFNO0FBQzdDLFlBQUksS0FBSyxVQUFXLE1BQUssb0JBQW9CLENBQUMsS0FBSyxnQkFBZ0I7QUFBQSxNQUNyRSxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsa0JBQWtCLENBQUMsV0FBbUM7QUFDNUQsV0FBSyxVQUFVLE1BQU07QUFBQSxJQUN2QjtBQUFBLElBRVEsaUJBQWlCLENBQUMsVUFBd0I7QUFDaEQsV0FBSyxnQkFBZ0IsS0FBSztBQUFBLElBQzVCO0FBQUEsSUFFUSxvQkFBb0IsQ0FBQyxZQUEyQjtBQUN0RCxXQUFLLG9CQUFvQixPQUFPO0FBQUEsSUFDbEM7QUFBQSxJQUVRLGNBQWMsTUFBWTtBQUNoQyxXQUFLLFlBQVk7QUFDakIsaUJBQVcsS0FBSyxtQkFBbUIsS0FBSyxjQUFjLEtBQUssaUJBQWlCO0FBQzVFLGlCQUFXLEtBQUssa0JBQWtCLEtBQUssWUFBWTtBQUNuRCxpQkFBVyxLQUFLLHFCQUFxQixLQUFLLGNBQWMsS0FBSyxnQkFBZ0I7QUFBQSxJQUMvRTtBQUFBLElBRVEsZ0JBQWdCLE1BQVk7QUFDbEMsV0FBSyxNQUFNLFFBQVE7QUFBQSxJQUNyQjtBQUFBLElBRVEsc0JBQTRCO0FBQ2xDLGlCQUFXLEdBQUcsa0JBQWtCLEtBQUssZUFBZTtBQUNwRCxpQkFBVyxHQUFHLGlCQUFpQixLQUFLLGNBQWM7QUFDbEQsaUJBQVcsR0FBRyxvQkFBb0IsS0FBSyxpQkFBaUI7QUFDeEQsaUJBQVcsR0FBRyxjQUFjLEtBQUssV0FBVztBQUM1QyxpQkFBVyxHQUFHLGdCQUFnQixLQUFLLGFBQWE7QUFBQSxJQUNsRDtBQUFBLElBRVEsdUJBQTZCO0FBQ25DLGlCQUFXLElBQUksa0JBQWtCLEtBQUssZUFBZTtBQUNyRCxpQkFBVyxJQUFJLGlCQUFpQixLQUFLLGNBQWM7QUFDbkQsaUJBQVcsSUFBSSxvQkFBb0IsS0FBSyxpQkFBaUI7QUFDekQsaUJBQVcsSUFBSSxjQUFjLEtBQUssV0FBVztBQUM3QyxpQkFBVyxJQUFJLGdCQUFnQixLQUFLLGFBQWE7QUFBQSxJQUNuRDtBQUFBLElBRU8sYUFBYSxPQUFlLFFBQXNCO0FBQ3ZELFlBQU0sU0FBUyxRQUFRO0FBQ3ZCLFlBQU0sU0FBUyxTQUFTO0FBQ3hCLFdBQUssYUFBYSxLQUFLLElBQUksUUFBUSxNQUFNO0FBRXpDLFlBQU0sWUFBWSxVQUFVLEtBQUs7QUFDakMsWUFBTSxZQUFZLFVBQVUsS0FBSztBQUNqQyxXQUFLLFVBQVUsS0FBSyxJQUFJLElBQUksWUFBWSxTQUFTLEdBQUc7QUFDcEQsV0FBSyxVQUFVLEtBQUssSUFBSSxJQUFJLFlBQVksVUFBVSxHQUFHO0FBR3JELFVBQUksUUFBUSxVQUFVLEtBQUssZUFBZSxHQUFHO0FBQzNDLGNBQU0sYUFBYSxRQUFRO0FBQzNCLGFBQUssYUFBYSxjQUFBQSxRQUFPLEtBQUssTUFBTSxZQUFZLENBQUMsS0FBSyxTQUFTLEtBQUssT0FBTztBQUFBLE1BQzdFLE9BQU87QUFDTCxhQUFLLGFBQWEsY0FBQUEsUUFBTyxLQUFLLE1BQU0sS0FBSyxZQUFZLENBQUMsS0FBSyxTQUFTLEtBQUssT0FBTztBQUNoRixhQUFLLGFBQWEsY0FBQUEsUUFBTyxLQUFLLE1BQU0sS0FBSyxZQUFZLENBQUMsS0FBSyxTQUFTLEtBQUssT0FBTztBQUFBLE1BQ2xGO0FBRUEsV0FBSyxxQkFBcUI7QUFBQSxJQUM1QjtBQUFBLElBRVEsdUJBQTZCO0FBQ25DLFlBQU0sUUFBUSxLQUFLLE1BQU07QUFDekIsWUFBTSxTQUFTLEtBQUssTUFBTTtBQUMxQixZQUFNLFlBQVksVUFBVSxLQUFLO0FBQ2pDLFlBQU0sWUFBWSxVQUFVLEtBQUs7QUFHakMsWUFBTSxjQUFjLEtBQUssZUFBZTtBQUN4QyxZQUFNLGdCQUFnQixjQUFjLEtBQUssS0FBSztBQUU5QyxXQUFLLGdCQUFnQixRQUFRLGFBQWEsTUFBTSxLQUFLO0FBQ3JELFdBQUssZ0JBQWdCLFNBQVMsYUFBYSxNQUFNLEtBQUssYUFBYTtBQUVuRSxpQkFBVyxTQUFTLENBQUMsS0FBSyxhQUFhLEtBQUssYUFBYSxLQUFLLFNBQVMsR0FBRztBQUN4RSxjQUFNLFlBQVksS0FBSyxjQUFjLEtBQUssWUFBWTtBQUN0RCxjQUFNLFNBQVMsS0FBSyxVQUFVO0FBQUEsTUFDaEM7QUFFQSxpQkFBVyxRQUFRLEtBQUssU0FBUztBQUMvQixjQUFNLE1BQU0sS0FBSyxRQUFRLEtBQUs7QUFDOUIsYUFBSyxZQUFZLEtBQUssZUFBZSxJQUFJLEtBQUssV0FBVyxLQUFLLElBQUksR0FBRyxLQUFLLGVBQWUsRUFBRSxDQUFDO0FBQzVGLGFBQUssU0FBUyxJQUFJLFFBQVEsS0FBSyxZQUFhLFNBQVMsTUFBTyxJQUFJO0FBQUEsTUFDbEU7QUFFQSxpQkFBVyxLQUFLLEtBQUssT0FBTztBQUMxQixVQUFFLE9BQU87QUFBQSxVQUNQLEtBQUssZUFBZSxFQUFFLEtBQUs7QUFBQSxVQUMzQixLQUFLLGVBQWUsRUFBRSxLQUFLO0FBQUEsUUFDN0I7QUFBQSxNQUNGO0FBRUEsaUJBQVcsTUFBTSxLQUFLLFNBQVMsT0FBTyxHQUFHO0FBQ3ZDLGNBQU0sTUFBTSxLQUFLLGFBQWEsR0FBRyxPQUFPLElBQUksR0FBRyxPQUFPLEVBQUU7QUFDeEQsV0FBRyxVQUFVLFlBQVksSUFBSSxHQUFHLElBQUksQ0FBQztBQUFBLE1BQ3ZDO0FBQUEsSUFDRjtBQUFBLElBRVEsYUFBYSxJQUFZLElBQXNDO0FBQ3JFLGFBQU87QUFBQSxRQUNMLEdBQUcsS0FBSyxlQUFlLEtBQUssVUFBVSxLQUFLO0FBQUEsUUFDM0MsR0FBRyxLQUFLLGVBQWUsS0FBSyxVQUFVLEtBQUs7QUFBQSxNQUM3QztBQUFBLElBQ0Y7QUFBQSxJQUVRLGFBQWEsR0FBVyxHQUF1QztBQUNyRSxhQUFPO0FBQUEsUUFDTCxLQUFLLElBQUksS0FBSyxpQkFBaUIsVUFBVSxLQUFLO0FBQUEsUUFDOUMsS0FBSyxJQUFJLEtBQUssaUJBQWlCLFVBQVUsS0FBSztBQUFBLE1BQ2hEO0FBQUEsSUFDRjtBQUFBLElBRU8sVUFBVSxRQUFnQztBQUMvQyxVQUFJLEtBQUssaUJBQWlCLE9BQVE7QUFDbEMsV0FBSyxlQUFlO0FBQ3BCLGlCQUFXLEtBQUssWUFBWSxlQUFlO0FBQzNDLGlCQUFXLEtBQUssa0JBQWtCLE1BQU07QUFHeEMsVUFBSSxLQUFLLGlCQUFpQixNQUFNLFdBQVcsWUFBWSxXQUFXLFNBQVM7QUFDekUsYUFBSyxlQUFlO0FBQ3BCLG1CQUFXLEtBQUssbUJBQW1CLEtBQUssY0FBYyxLQUFLLGlCQUFpQjtBQUFBLE1BQzlFO0FBRUEsVUFBSSxXQUFXLFVBQVU7QUFDdkIsYUFBSyxtQkFBbUIsZ0JBQWdCO0FBQUEsTUFDMUMsV0FBVyxXQUFXLFFBQVE7QUFDNUIsYUFBSyxtQkFBbUIsV0FBVztBQUFBLE1BQ3JDO0FBQUEsSUFDRjtBQUFBLElBRU8sZ0JBQWdCLE9BQXFCO0FBQzFDLFlBQU0sVUFBVSxjQUFBQSxRQUFPLEtBQUssTUFBTSxLQUFLLE1BQU0sS0FBSyxHQUFHLEdBQUcsR0FBTTtBQUM5RCxVQUFJLFlBQVksS0FBSyxhQUFjO0FBQ25DLFlBQU0sT0FBTyxLQUFLO0FBQ2xCLFdBQUssZUFBZTtBQUNwQixXQUFLLHFCQUFxQjtBQUMxQixpQkFBVyxLQUFLLHFCQUFxQixLQUFLLGNBQWMsS0FBSyxnQkFBZ0I7QUFFN0UsVUFBSSxXQUFXLFFBQVMsT0FBTyxNQUFPO0FBQ3BDLGFBQUssbUJBQW1CLGtCQUFrQjtBQUFBLE1BQzVDO0FBRUEsVUFBSSxLQUFLLGlCQUFpQixLQUFLLFdBQVcsS0FBTztBQUMvQyxhQUFLLG9CQUFvQjtBQUN6QixtQkFBVyxLQUFLLG1CQUFtQixLQUFLLGNBQWMsSUFBSTtBQUFBLE1BQzVEO0FBR0EsaUJBQVcsTUFBTSxLQUFLLFNBQVMsT0FBTyxHQUFHO0FBQ3ZDLFlBQ0UsQ0FBQyxHQUFHLG9CQUNKLEdBQUcsT0FBTyxtQkFBbUIsS0FDN0IsS0FBSyxnQkFBZ0IsR0FBRyxPQUFPLGtCQUMvQjtBQUNBLGFBQUcsbUJBQW1CO0FBQ3RCLHFCQUFXLEtBQUssWUFBWSxhQUFhO0FBQ3pDLHFCQUFXLEtBQUssaUJBQWlCLEdBQUcsT0FBTyxJQUFJO0FBQy9DLGVBQUssaUJBQWlCLEdBQUcsT0FBTyxJQUFJLEdBQUcsT0FBTyxJQUFJLEdBQUcsT0FBTyxXQUFXO0FBQUEsUUFDekU7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRU8sb0JBQW9CLFNBQXdCO0FBQ2pELFVBQUksV0FBVyxLQUFLLGdCQUFnQixLQUFRO0FBQzFDLGFBQUssZUFBZTtBQUFBLE1BQ3RCO0FBQ0EsV0FBSyxtQkFBbUI7QUFDeEIsaUJBQVcsS0FBSyxZQUFZLFVBQVU7QUFDdEMsaUJBQVcsS0FBSyxxQkFBcUIsS0FBSyxjQUFjLEtBQUssZ0JBQWdCO0FBQzdFLFVBQUksU0FBUztBQUNYLGFBQUssbUJBQW1CLGtCQUFrQjtBQUFBLE1BQzVDO0FBQUEsSUFDRjtBQUFBLElBRVEsbUJBQW1CLElBQWtCO0FBQzNDLFVBQUksS0FBSyxjQUFjLElBQUksRUFBRSxFQUFHO0FBQ2hDLFlBQU0sUUFBUSxlQUFlLEVBQUU7QUFDL0IsVUFBSSxDQUFDLE1BQU87QUFDWixXQUFLLGNBQWMsSUFBSSxFQUFFO0FBQ3pCLGlCQUFXLEtBQUssbUJBQW1CLEtBQUs7QUFBQSxJQUMxQztBQUFBLElBRU8saUJBQWlCLElBQWtCO0FBQ3hDLFlBQU0sS0FBSyxLQUFLLFNBQVMsSUFBSSxFQUFFO0FBQy9CLFVBQUksQ0FBQyxHQUFJO0FBQ1QsWUFBTSxNQUFNLEtBQUssYUFBYSxHQUFHLE9BQU8sSUFBSSxHQUFHLE9BQU8sRUFBRTtBQUN4RCxXQUFLLGFBQWEsSUFBSSxHQUFHLElBQUksR0FBRyxFQUFFO0FBQUEsSUFDcEM7QUFBQSxJQUVRLGtCQUFrQixTQUFpQixTQUF1QjtBQUNoRSxVQUFJLFVBQWdDO0FBQ3BDLFVBQUksY0FBYztBQUVsQixpQkFBVyxNQUFNLEtBQUssU0FBUyxPQUFPLEdBQUc7QUFDdkMsY0FBTSxNQUFNLEtBQUssYUFBYSxHQUFHLE9BQU8sSUFBSSxHQUFHLE9BQU8sRUFBRTtBQUN4RCxjQUFNLElBQUksY0FBQUEsUUFBTyxLQUFLLFNBQVMsUUFBUSxTQUFTLFNBQVMsSUFBSSxHQUFHLElBQUksQ0FBQztBQUNyRSxZQUFJLElBQUksYUFBYTtBQUNuQix3QkFBYztBQUNkLG9CQUFVO0FBQUEsUUFDWjtBQUFBLE1BQ0Y7QUFFQSxXQUFLLGFBQWEsU0FBUyxTQUFTLE9BQU87QUFBQSxJQUM3QztBQUFBLElBRVEsYUFBYSxTQUFpQixTQUFpQixTQUFxQztBQUMxRixXQUFLLGtCQUFrQixTQUFTLE9BQU87QUFFdkMsVUFBSSxTQUFTO0FBQ1gsY0FBTSxNQUFNLFFBQVE7QUFDcEIsY0FBTSxnQkFBZ0IsS0FBSyxnQkFBZ0IsSUFBSTtBQUMvQyxjQUFNLGtCQUFrQixJQUFJLGlCQUFpQixTQUFTLEtBQUssWUFBWTtBQUV2RSxZQUFJLGlCQUFpQixpQkFBaUI7QUFDcEMsZ0JBQU0sUUFBUSxDQUFDLEtBQUssY0FBYyxJQUFJLElBQUksRUFBRTtBQUM1QyxjQUFJLE9BQU87QUFDVCxpQkFBSyxjQUFjLElBQUksSUFBSSxFQUFFO0FBQzdCLGlCQUFLLFNBQVM7QUFDZCx1QkFBVyxLQUFLLFlBQVksV0FBVztBQUN2Qyx1QkFBVztBQUFBLGNBQ1Q7QUFBQSxjQUNBLElBQUk7QUFBQSxjQUNKLEtBQUssY0FBYztBQUFBLGNBQ25CLG1CQUFtQjtBQUFBLFlBQ3JCO0FBQ0EsZ0JBQUksS0FBSyxpQkFBaUIsR0FBRztBQUMzQixtQkFBSyxlQUFlO0FBQ3BCLHlCQUFXLEtBQUssbUJBQW1CLEtBQUssY0FBYyxLQUFLLGlCQUFpQjtBQUFBLFlBQzlFO0FBQ0Esa0JBQU0sWUFBWSxJQUFJLHlCQUF5QixLQUFLLGNBQWMsU0FBUyxJQUFJLGdCQUFnQjtBQUMvRixnQkFBSSxXQUFXO0FBQ2IsbUJBQUssS0FBSyxZQUFZLE1BQU0sTUFBTTtBQUNoQyxxQkFBSyxtQkFBbUIsU0FBUztBQUFBLGNBQ25DLENBQUM7QUFBQSxZQUNIO0FBQ0EsZ0JBQUksS0FBSyxjQUFjLFNBQVMsbUJBQW1CLFFBQVE7QUFDekQsbUJBQUssS0FBSyxZQUFZLEtBQUssTUFBTTtBQUMvQiwyQkFBVyxLQUFLLG9CQUFvQixLQUFLLEtBQUs7QUFBQSxjQUNoRCxDQUFDO0FBQUEsWUFDSDtBQUFBLFVBQ0YsT0FBTztBQUNMLHVCQUFXLEtBQUssWUFBWSxZQUFZO0FBQUEsVUFDMUM7QUFFQSxlQUFLLGdCQUFnQixPQUFPO0FBRTVCLGdCQUFNQyxXQUF3QjtBQUFBLFlBQzVCLFVBQVUsSUFBSTtBQUFBLFlBQ2QsYUFBYTtBQUFBLFlBQ2IsZ0JBQWdCO0FBQUEsWUFDaEIsWUFBWTtBQUFBLFlBQ1osY0FBYyxJQUFJO0FBQUEsWUFDbEIsY0FBYyxJQUFJO0FBQUEsWUFDbEIsbUJBQW1CLElBQUk7QUFBQSxZQUN2QixrQkFBa0IsSUFBSTtBQUFBLFlBQ3RCLFlBQVksUUFDUixxREFDQTtBQUFBLFlBQ0osVUFBVSxJQUFJO0FBQUEsWUFDZCxZQUFZLEtBQUs7QUFBQSxZQUNqQixjQUFjLEtBQUs7QUFBQSxVQUNyQjtBQUNBLHFCQUFXLEtBQUssaUJBQWlCQSxRQUFPO0FBQ3hDO0FBQUEsUUFDRjtBQUdBLG1CQUFXLEtBQUssWUFBWSxZQUFZO0FBQ3hDLGNBQU1BLFdBQXdCO0FBQUEsVUFDNUIsVUFBVSxHQUFHLElBQUksSUFBSTtBQUFBLFVBQ3JCLGFBQWE7QUFBQSxVQUNiLGdCQUFnQjtBQUFBLFVBQ2hCLFlBQVk7QUFBQSxVQUNaLGNBQWM7QUFBQSxVQUNkLGNBQWM7QUFBQSxVQUNkLG1CQUFtQjtBQUFBLFVBQ25CLGtCQUFrQixLQUFLLGlCQUFpQixXQUFXLE9BQU87QUFBQSxVQUMxRCxZQUFZLGdCQUFnQiw2QkFBNkI7QUFBQSxVQUN6RCxVQUFVLElBQUk7QUFBQSxVQUNkLFlBQVksS0FBSztBQUFBLFVBQ2pCLGNBQWMsS0FBSztBQUFBLFFBQ3JCO0FBQ0EsbUJBQVcsS0FBSyxpQkFBaUJBLFFBQU87QUFDeEM7QUFBQSxNQUNGO0FBR0EsaUJBQVcsS0FBSyxZQUFZLFlBQVk7QUFDeEMsWUFBTSxPQUFPLEtBQUssYUFBYSxTQUFTLE9BQU87QUFDL0MsWUFBTSxpQkFDSixLQUFLLEtBQUssUUFBUSxLQUFLLEtBQUssUUFBUSxLQUFLLEtBQUssUUFBUSxLQUFLLEtBQUssUUFBUSxLQUFLLEtBQUssS0FBSyxLQUFLO0FBRTlGLFlBQU0sVUFBd0IsaUJBQzFCO0FBQUEsUUFDRSxVQUFVO0FBQUEsUUFDVixhQUFhO0FBQUEsUUFDYixnQkFBZ0I7QUFBQSxRQUNoQixZQUFZO0FBQUEsUUFDWixjQUFjO0FBQUEsUUFDZCxjQUFjLEtBQUssS0FBSyxNQUFPLEtBQUssZUFBZSxNQUFVLEVBQUU7QUFBQSxRQUMvRCxtQkFBbUI7QUFBQSxRQUNuQixrQkFBa0IsS0FBSyxpQkFBaUIsU0FBUyxPQUFPLEtBQUssaUJBQWlCLFdBQVcsTUFBTTtBQUFBLFFBQy9GLFlBQVk7QUFBQSxRQUNaLFVBQ0UsS0FBSyxpQkFBaUIsV0FDbEIsb0hBQ0E7QUFBQSxRQUNOLFlBQVksS0FBSztBQUFBLFFBQ2pCLGNBQWMsS0FBSztBQUFBLE1BQ3JCLElBQ0E7QUFBQSxRQUNFLFVBQVU7QUFBQSxRQUNWLGFBQWE7QUFBQSxRQUNiLGdCQUFnQjtBQUFBLFFBQ2hCLFlBQVk7QUFBQSxRQUNaLGNBQWM7QUFBQSxRQUNkLGNBQWM7QUFBQSxRQUNkLG1CQUFtQjtBQUFBLFFBQ25CLGtCQUFrQjtBQUFBLFFBQ2xCLFlBQVk7QUFBQSxRQUNaLFVBQ0U7QUFBQSxRQUNGLFlBQVksS0FBSztBQUFBLFFBQ2pCLGNBQWMsS0FBSztBQUFBLE1BQ3JCO0FBRUosaUJBQVcsS0FBSyxpQkFBaUIsT0FBTztBQUFBLElBQzFDO0FBQUEsSUFFUSxrQkFBa0IsR0FBVyxHQUFpQjtBQUNwRCxZQUFNLE9BQU8sS0FBSyxJQUFJLE9BQU8sR0FBRyxHQUFHLEdBQUcsVUFBVSxJQUFJLEVBQUUsU0FBUyxFQUFFO0FBQ2pFLFdBQUssZUFBZSxHQUFHLFVBQVUsSUFBSTtBQUNyQyxZQUFNLFFBQVEsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLEVBQUU7QUFDN0MsWUFBTSxVQUFVLEtBQUssU0FBVSxHQUFHO0FBQ2xDLFlBQU0sWUFBWSxJQUFJLElBQUksR0FBRyxJQUFJLEdBQUcsQ0FBQztBQUNyQyxZQUFNLFlBQVksSUFBSSxHQUFHLEdBQUcsSUFBSSxJQUFJLENBQUM7QUFDckMsWUFBTSxZQUFZLEdBQUcsSUFBSSxJQUFJLEdBQUcsSUFBSSxDQUFDO0FBQ3JDLFlBQU0sWUFBWSxHQUFHLElBQUksR0FBRyxHQUFHLElBQUksRUFBRTtBQUVyQyxXQUFLLE9BQU8sSUFBSTtBQUFBLFFBQ2QsU0FBUztBQUFBLFFBQ1QsT0FBTztBQUFBLFFBQ1AsT0FBTztBQUFBLFFBQ1AsVUFBVTtBQUFBLFFBQ1YsTUFBTTtBQUFBLFFBQ04sWUFBWSxNQUFNLEtBQUssUUFBUTtBQUFBLE1BQ2pDLENBQUM7QUFDRCxXQUFLLE9BQU8sSUFBSTtBQUFBLFFBQ2QsU0FBUztBQUFBLFFBQ1QsT0FBTztBQUFBLFFBQ1AsVUFBVTtBQUFBLFFBQ1YsTUFBTTtBQUFBLFFBQ04sWUFBWSxNQUFNLE1BQU0sUUFBUTtBQUFBLE1BQ2xDLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxnQkFBZ0IsSUFBeUI7QUFDL0MsWUFBTSxNQUFNLEtBQUssYUFBYSxHQUFHLE9BQU8sSUFBSSxHQUFHLE9BQU8sRUFBRTtBQUN4RCxZQUFNLFdBQVcsY0FBQUQsUUFBTyxLQUFLLFNBQVMsR0FBRyxPQUFPLFdBQVc7QUFDM0QsWUFBTSxRQUFRLEdBQUcsT0FBTztBQUd4QixZQUFNLFFBQVEsS0FBSyxJQUNoQixNQUFNLElBQUksR0FBRyxJQUFJLEdBQUcsV0FBVyxFQUMvQixTQUFTLEVBQUUsRUFDWCxhQUFhLGNBQUFBLFFBQU8sV0FBVyxHQUFHLEVBQ2xDLFFBQVEsUUFBUSxFQUNoQixTQUFTLEdBQUc7QUFFZixXQUFLLE9BQU8sSUFBSTtBQUFBLFFBQ2QsU0FBUztBQUFBLFFBQ1QsT0FBTztBQUFBLFFBQ1AsT0FBTztBQUFBLFFBQ1AsVUFBVTtBQUFBLFFBQ1YsTUFBTTtBQUFBLFFBQ04sWUFBWSxNQUFNLE1BQU0sUUFBUTtBQUFBLE1BQ2xDLENBQUM7QUFHRCxpQkFBVyxPQUFPLENBQUMsR0FBRyxFQUFFLEdBQUc7QUFDekIsY0FBTSxPQUFPLEtBQUssSUFDZixNQUFNLElBQUksR0FBRyxJQUFJLEdBQUcsVUFBVSxFQUM5QixVQUFVLEdBQUcsR0FBRyxFQUNoQixTQUFTLEVBQUUsRUFDWCxhQUFhLGNBQUFBLFFBQU8sV0FBVyxHQUFHLEVBQ2xDLFFBQVEsS0FBSyxFQUNiLFNBQVMsR0FBRyxPQUFPLGVBQWUsUUFBUSxLQUFLLE1BQU0sRUFBRSxFQUN2RCxTQUFTLE1BQU0sR0FBRztBQUVyQixhQUFLLE9BQU8sSUFBSTtBQUFBLFVBQ2QsU0FBUztBQUFBLFVBQ1QsUUFBUTtBQUFBLFVBQ1IsUUFBUTtBQUFBLFVBQ1IsT0FBTztBQUFBLFVBQ1AsVUFBVTtBQUFBLFVBQ1YsTUFBTTtBQUFBLFVBQ04sWUFBWSxNQUFNLEtBQUssUUFBUTtBQUFBLFFBQ2pDLENBQUM7QUFHRCxpQkFBUyxJQUFJLEdBQUcsSUFBSSxJQUFJLEtBQUs7QUFDM0IsZ0JBQU0sVUFBVSxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQ3ZDLGdCQUFNLElBQUksWUFBWSxRQUFRLEtBQUssS0FBSyxLQUFLLEtBQUs7QUFDbEQsZ0JBQU0sT0FBTyxLQUFLLEtBQUssT0FBTyxJQUFJO0FBQ2xDLGdCQUFNLFFBQVEsS0FBSyxJQUNoQixNQUFNLElBQUksR0FBRyxJQUFJLEdBQUcsV0FBVyxFQUMvQixTQUFTLEVBQUUsRUFDWCxhQUFhLGNBQUFBLFFBQU8sV0FBVyxHQUFHLEVBQ2xDLFFBQVEsSUFBSSxNQUFNLElBQUksV0FBVyxLQUFLLEVBQ3RDLFNBQVMsT0FBTyxLQUFLLE9BQU8sSUFBSSxJQUFJO0FBRXZDLGVBQUssT0FBTyxJQUFJO0FBQUEsWUFDZCxTQUFTO0FBQUEsWUFDVCxHQUFHLElBQUksSUFBSSxLQUFLLElBQUksQ0FBQyxJQUFJO0FBQUEsWUFDekIsR0FBRyxJQUFJLElBQUksS0FBSyxJQUFJLENBQUMsSUFBSTtBQUFBLFlBQ3pCLE9BQU87QUFBQSxZQUNQLE9BQU87QUFBQSxZQUNQLFVBQVUsTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUFBLFlBQ2hDLE1BQU07QUFBQSxZQUNOLFlBQVksTUFBTSxNQUFNLFFBQVE7QUFBQSxVQUNsQyxDQUFDO0FBQUEsUUFDSDtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxpQkFBaUIsSUFBWSxJQUFZLE9BQXFCO0FBQ3BFLFlBQU0sTUFBTSxLQUFLLGFBQWEsSUFBSSxFQUFFO0FBQ3BDLFlBQU0sT0FBTyxLQUFLLElBQUksT0FBTyxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksT0FBTyxJQUFJLEVBQUUsU0FBUyxFQUFFO0FBQ3ZFLFdBQUssZUFBZSxLQUFLLFVBQVUsSUFBSTtBQUN2QyxXQUFLLE9BQU8sSUFBSTtBQUFBLFFBQ2QsU0FBUztBQUFBLFFBQ1QsT0FBTztBQUFBLFFBQ1AsT0FBTztBQUFBLFFBQ1AsVUFBVTtBQUFBLFFBQ1YsTUFBTTtBQUFBLFFBQ04sWUFBWSxNQUFNLEtBQUssUUFBUTtBQUFBLE1BQ2pDLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTyxRQUFRLE9BQXFCO0FBQ2xDLFVBQUksS0FBSyxTQUFVO0FBQ25CLFdBQUssV0FBVztBQUdoQixZQUFNLFdBQVcsS0FBSyxJQUFJLEdBQUcsUUFBUSxHQUFHO0FBQ3hDLGlCQUFXLE9BQU8sQ0FBQyxVQUFVLFVBQVUsTUFBTSxHQUF5QjtBQUNwRSxjQUFNLFNBQVMsS0FBSyxpQkFBaUIsTUFBTSxJQUFJO0FBQy9DLGFBQUssY0FBYyxHQUFHLE1BQU0sU0FBUyxLQUFLLGNBQWMsR0FBRyxLQUFLO0FBQUEsTUFDbEU7QUFDQSxXQUFLLFlBQVksU0FBUyxDQUFDO0FBQzNCLFdBQUssWUFBWSxTQUFTLEtBQUssY0FBYyxNQUFNO0FBQ25ELFdBQUssVUFBVSxTQUFTLEtBQUssY0FBYyxJQUFJO0FBRy9DLFVBQUksS0FBSyxvQkFBb0IsS0FBSyxXQUFXO0FBQzNDLGNBQU0sWUFBWSxLQUFLLGVBQWUsUUFBUTtBQUM5QyxZQUFJLGFBQWEsS0FBUTtBQUN2QixlQUFLLGdCQUFnQixHQUFNO0FBQzNCLGVBQUssbUJBQW1CO0FBQ3hCLHFCQUFXLEtBQUsscUJBQXFCLEtBQUssY0FBYyxLQUFLO0FBQUEsUUFDL0QsT0FBTztBQUNMLGVBQUssZ0JBQWdCLFNBQVM7QUFBQSxRQUNoQztBQUFBLE1BQ0Y7QUFHQSxZQUFNLGNBQWMsS0FBSyxlQUFlO0FBQ3hDLGVBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxRQUFRLFFBQVEsS0FBSztBQUM1QyxjQUFNLE9BQU8sS0FBSyxRQUFRLENBQUM7QUFDM0IsY0FBTSxRQUFRLE1BQU0sTUFBTSxLQUFLLElBQUksS0FBSyxXQUFXLE1BQU0sSUFBSSxPQUFPLElBQUksR0FBRztBQUMzRSxjQUFNLFlBQVksT0FBTyxjQUFjO0FBQ3ZDLGNBQU0sYUFBYSxLQUFLLGlCQUFpQixTQUFTLE9BQU87QUFDekQsYUFBSyxVQUFVLFlBQVksUUFBUSxRQUFRLFVBQVU7QUFBQSxNQUN2RDtBQUdBLFdBQUssWUFBWSxNQUFNO0FBQ3ZCLFVBQUksY0FBYyxNQUFNO0FBQ3RCLGNBQU0sV0FBVyxLQUFLLGlCQUFpQixTQUFTLFdBQVc7QUFDM0QsYUFBSyxZQUFZLFVBQVUsVUFBVSxjQUFjLElBQUk7QUFDdkQsYUFBSyxZQUFZLFNBQVMsR0FBRyxHQUFHLEtBQUssTUFBTSxPQUFPLEtBQUssTUFBTSxTQUFTLElBQUk7QUFBQSxNQUM1RTtBQUdBLFlBQU0saUJBQ0osS0FBSyxjQUFjLFNBQVMsT0FDNUIsS0FBSyxjQUFjLFNBQVMsT0FDNUIsS0FBSyxjQUFjLE9BQU87QUFDNUIsaUJBQVcsS0FBSyxLQUFLLE9BQU87QUFDMUIsY0FBTSxLQUFLLE9BQU8sT0FBTyxLQUFLLElBQUksS0FBSyxVQUFVLEVBQUUsUUFBUSxFQUFFLEtBQUs7QUFDbEUsVUFBRSxPQUFPLFNBQVMsS0FBSyxJQUFJLEdBQUcsRUFBRSxZQUFZLEtBQUssaUJBQWlCLEVBQUUsT0FBTyxDQUFDO0FBQUEsTUFDOUU7QUFHQSxZQUFNLFlBQVksVUFBVSxLQUFLO0FBQ2pDLFlBQU0sWUFBWSxVQUFVLEtBQUs7QUFDakMsWUFBTSxnQkFBZ0IsTUFBTSxjQUFjO0FBQzFDLGlCQUFXLEtBQUssS0FBSyxPQUFPO0FBQzFCLFVBQUUsUUFBUSxRQUFRO0FBQ2xCLFlBQUksRUFBRSxRQUFRLEVBQUUsU0FBUztBQUN2QixZQUFFLE9BQU87QUFBQSxRQUNYO0FBQ0EsY0FBTSxJQUFJLEVBQUUsT0FBTyxFQUFFO0FBQ3JCLGNBQU0sS0FBSyxFQUFFLFNBQVMsRUFBRSxLQUFLLEVBQUU7QUFDL0IsY0FBTSxLQUFLLEVBQUUsU0FBUyxFQUFFLEtBQUssRUFBRTtBQUMvQixVQUFFLE9BQU87QUFBQSxVQUNQLEtBQUssZUFBZSxLQUFLO0FBQUEsVUFDekIsS0FBSyxlQUFlLEtBQUs7QUFBQSxRQUMzQjtBQUNBLGNBQU0sT0FBTyxLQUFLLElBQUksSUFBSSxLQUFLLEVBQUU7QUFDakMsVUFBRSxPQUFPLFNBQVMsUUFBUSxPQUFPLGNBQWMsS0FBSztBQUNwRCxVQUFFLE9BQU8sU0FBUyxFQUFFLFNBQVMsTUFBTSxJQUFJLE9BQU8sS0FBSyxVQUFVO0FBQUEsTUFDL0Q7QUFHQSxpQkFBVyxNQUFNLEtBQUssU0FBUyxPQUFPLEdBQUc7QUFDdkMsY0FBTSxNQUFNLEdBQUc7QUFDZixjQUFNLGdCQUFnQixLQUFLLGdCQUFnQixJQUFJO0FBQy9DLGNBQU0sa0JBQWtCLElBQUksaUJBQWlCLFNBQVMsS0FBSyxZQUFZO0FBQ3ZFLGNBQU0sYUFBYSxLQUFLLGNBQWMsSUFBSSxJQUFJLEVBQUU7QUFFaEQsY0FBTSxRQUFRLE1BQU0sTUFBTSxLQUFLLElBQUksS0FBSyxVQUFVLE1BQU0sR0FBRyxVQUFVO0FBRXJFLFlBQUksWUFBWTtBQUNkLGFBQUcsVUFBVSxTQUFTLENBQUM7QUFDdkIsYUFBRyxVQUFVLGVBQWUsR0FBRyxVQUFVLElBQUk7QUFDN0MsYUFBRyxVQUFVLFNBQVMsT0FBTyxRQUFRLElBQUk7QUFDekMsYUFBRyxVQUFVLFNBQVMsT0FBTyxRQUFRLElBQUk7QUFDekMsYUFBRyxTQUFTLFNBQVMsT0FBTyxRQUFRLElBQUk7QUFDeEMsZ0JBQU0sU0FBUyxPQUFPLFFBQVE7QUFDOUIsYUFBRyxTQUFTLFNBQVMsUUFBUSxJQUFJO0FBQ2pDLGFBQUcsU0FBUyxTQUFTLFFBQVEsSUFBSTtBQUFBLFFBQ25DLFdBQVcsaUJBQWlCLGlCQUFpQjtBQUMzQyxhQUFHLFVBQVUsU0FBUyxLQUFLLFlBQVksT0FBTyxJQUFJO0FBQ2xELGFBQUcsVUFBVSxlQUFlLEtBQUssSUFBSSxhQUFhLE9BQU8sUUFBUSxJQUFJO0FBQ3JFLGFBQUcsVUFBVSxTQUFTLE9BQU8sUUFBUSxJQUFJO0FBQ3pDLGFBQUcsVUFBVSxTQUFTLE9BQU8sUUFBUSxJQUFJO0FBQ3pDLGFBQUcsU0FBUyxTQUFTLENBQUM7QUFBQSxRQUN4QixXQUFXLGlCQUFpQixLQUFLLGlCQUFpQixVQUFVO0FBRTFELGFBQUcsVUFBVSxTQUFTLEtBQUssWUFBWSxPQUFPLENBQUM7QUFDL0MsYUFBRyxVQUFVLGVBQWUsS0FBSyxTQUFVLElBQUk7QUFDL0MsYUFBRyxVQUFVLFNBQVMsTUFBTSxRQUFRLEdBQUc7QUFDdkMsYUFBRyxVQUFVLFNBQVMsSUFBSTtBQUMxQixhQUFHLFNBQVMsU0FBUyxDQUFDO0FBQUEsUUFDeEIsT0FBTztBQUNMLGFBQUcsVUFBVSxTQUFTLENBQUM7QUFBQSxRQUN6QjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFTyxPQUFPLE9BQWUsT0FBcUI7QUFDaEQsWUFBTSxRQUFRLEtBQUssSUFBSSxRQUFRLEtBQU0sSUFBSTtBQUN6QyxXQUFLLFFBQVEsS0FBSztBQUFBLElBQ3BCO0FBQUEsRUFDRjs7O0FDbjdCTyxNQUFNLGdCQUFOLE1BQW9CO0FBQUEsSUFDakI7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQTtBQUFBLElBR0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBLFdBQVc7QUFBQSxJQUNYLGFBQWtDO0FBQUEsSUFDbEMsV0FBVztBQUFBO0FBQUEsSUFHWDtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBO0FBQUEsSUFHQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUVBLG9CQUFvQjtBQUFBLElBQ3BCLGFBQWE7QUFBQSxJQUNiLGtCQUFrQjtBQUFBLElBQ2xCO0FBQUEsSUFFUixZQUFZLGNBQTZCO0FBQ3ZDLFdBQUssZUFBZTtBQUNwQixXQUFLLGtCQUFrQixPQUFPLGFBQWEsbUJBQW1CLEdBQUcsV0FBVztBQUU1RSxXQUFLLGVBQWUsU0FBUyxlQUFlLGVBQWU7QUFDM0QsV0FBSyxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQ25ELFdBQUssVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUNqRCxXQUFLLGdCQUFnQixTQUFTLGVBQWUsZ0JBQWdCO0FBQzdELFdBQUssZ0JBQWdCLFNBQVMsZUFBZSxpQkFBaUI7QUFDOUQsV0FBSyxlQUFlLFNBQVMsZUFBZSxnQkFBZ0I7QUFDNUQsV0FBSyxjQUFjLFNBQVMsZUFBZSxjQUFjO0FBQ3pELFdBQUssVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUNqRCxXQUFLLGlCQUFpQixTQUFTLGVBQWUsaUJBQWlCO0FBQy9ELFdBQUssZ0JBQWdCLFNBQVMsZUFBZSxnQkFBZ0I7QUFDN0QsV0FBSyxlQUFlLFNBQVMsZUFBZSxlQUFlO0FBQzNELFdBQUssa0JBQWtCLFNBQVMsZUFBZSxtQkFBbUI7QUFDbEUsV0FBSyxjQUFjLFNBQVMsZUFBZSxjQUFjO0FBRXpELFdBQUssZ0JBQWdCLFNBQVMsZUFBZSxnQkFBZ0I7QUFDN0QsV0FBSyxjQUFjLFNBQVMsZUFBZSxlQUFlO0FBQzFELFdBQUssWUFBWSxTQUFTLGVBQWUsWUFBWTtBQUNyRCxXQUFLLGFBQWEsU0FBUyxlQUFlLGFBQWE7QUFDdkQsV0FBSyxVQUFVLFNBQVMsZUFBZSxVQUFVO0FBQ2pELFdBQUssZUFBZSxTQUFTLGVBQWUsZUFBZTtBQUMzRCxXQUFLLFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFDakQsV0FBSyxjQUFjLFNBQVMsZUFBZSxlQUFlO0FBQzFELFdBQUssWUFBWSxTQUFTLGVBQWUscUJBQXFCO0FBQzlELFdBQUssU0FBUyxLQUFLLFVBQVUsV0FBVyxJQUFJO0FBRTVDLFdBQUssZ0JBQWdCLFNBQVMsaUJBQWlCLGFBQWE7QUFDNUQsV0FBSyxtQkFBbUIsU0FBUyxlQUFlLG9CQUFvQjtBQUNwRSxXQUFLLGtCQUFrQixTQUFTLGVBQWUsa0JBQWtCO0FBQ2pFLFdBQUssc0JBQXNCLFNBQVMsZUFBZSx1QkFBdUI7QUFFMUUsV0FBSyxlQUFlLFNBQVMsZUFBZSxlQUFlO0FBQzNELFdBQUssZUFBZSxTQUFTLGVBQWUsZUFBZTtBQUMzRCxXQUFLLGVBQWUsU0FBUyxlQUFlLGVBQWU7QUFDM0QsV0FBSyxjQUFjLFNBQVMsZUFBZSxjQUFjO0FBQ3pELFdBQUssbUJBQW1CLFNBQVMsZUFBZSxvQkFBb0I7QUFDcEUsV0FBSyxrQkFBa0IsU0FBUyxlQUFlLG1CQUFtQjtBQUNsRSxXQUFLLGVBQWUsU0FBUyxlQUFlLGdCQUFnQjtBQUU1RCxXQUFLLGdCQUFnQixTQUFTLGVBQWUsZ0JBQWdCO0FBQzdELFdBQUssZUFBZSxTQUFTLGVBQWUsZUFBZTtBQUMzRCxXQUFLLG1CQUFtQixTQUFTLGVBQWUsb0JBQW9CO0FBRXBFLFdBQUssZ0JBQWdCLFNBQVMsZUFBZSxnQkFBZ0I7QUFDN0QsV0FBSyxvQkFBb0IsU0FBUyxlQUFlLHFCQUFxQjtBQUN0RSxXQUFLLHNCQUFzQixTQUFTLGVBQWUsdUJBQXVCO0FBQzFFLFdBQUsscUJBQXFCLFNBQVMsZUFBZSxzQkFBc0I7QUFFeEUsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxjQUFjO0FBQ25CLFdBQUssZUFBZTtBQUFBLElBQ3RCO0FBQUEsSUFFUSxtQkFBeUI7QUFDL0IsV0FBSyxhQUFhLFlBQVk7QUFDOUIsaUJBQVcsU0FBUyxrQkFBa0I7QUFDcEMsY0FBTSxPQUFPLFNBQVMsY0FBYyxLQUFLO0FBQ3pDLGFBQUssWUFBWTtBQUNqQixhQUFLLFlBQVk7QUFBQTtBQUFBO0FBQUEsMENBR21CLE1BQU0sSUFBSTtBQUFBLGNBQ3RDLE1BQU0sZ0JBQWdCLGdDQUFnQyxNQUFNLGFBQWEsYUFBYSxFQUFFO0FBQUE7QUFBQSx1Q0FFL0QsTUFBTSxRQUFRO0FBQUE7QUFBQSxxRUFFZ0IsTUFBTSxRQUFRO0FBQUEscUNBQzlDLE1BQU0sV0FBVztBQUFBLDJFQUNxQixNQUFNLG1CQUFtQjtBQUFBO0FBRTlGLGFBQUssYUFBYSxZQUFZLElBQUk7QUFBQSxNQUNwQztBQUFBLElBQ0Y7QUFBQSxJQUVRLGdCQUFzQjtBQUM1QixXQUFLLFNBQVMsaUJBQWlCLFNBQVMsTUFBTTtBQUM1QyxhQUFLLGFBQWE7QUFBQSxNQUNwQixDQUFDO0FBR0QsV0FBSyxhQUFhLGlCQUFpQixTQUFTLENBQUMsTUFBTTtBQUNqRCxZQUFJLEVBQUUsV0FBVyxLQUFLLGdCQUFnQixDQUFDLEtBQUssU0FBUyxVQUFVO0FBQzdELGVBQUssYUFBYTtBQUFBLFFBQ3BCO0FBQUEsTUFDRixDQUFDO0FBRUQsV0FBSyxjQUFjLFFBQVEsQ0FBQyxRQUFRO0FBQ2xDLFlBQUksaUJBQWlCLFNBQVMsTUFBTTtBQUNsQyxnQkFBTSxTQUFTLElBQUksUUFBUTtBQUMzQixjQUFJLFFBQVE7QUFDVix1QkFBVyxLQUFLLGtCQUFrQixNQUFNO0FBQUEsVUFDMUM7QUFBQSxRQUNGLENBQUM7QUFBQSxNQUNILENBQUM7QUFFRCxXQUFLLGlCQUFpQixpQkFBaUIsU0FBUyxNQUFNO0FBQ3BELGNBQU0sWUFBWSxLQUFLLGlCQUFpQixVQUFVLFNBQVMsU0FBUztBQUNwRSxtQkFBVyxLQUFLLG9CQUFvQixDQUFDLFNBQVM7QUFBQSxNQUNoRCxDQUFDO0FBRUQsV0FBSyxnQkFBZ0IsaUJBQWlCLFNBQVMsTUFBTTtBQUNuRCxjQUFNLFFBQVEsT0FBTyxLQUFLLGdCQUFnQixLQUFLO0FBQy9DLG1CQUFXLEtBQUssaUJBQWlCLEtBQUs7QUFBQSxNQUN4QyxDQUFDO0FBRUQsV0FBSyxZQUFZLGlCQUFpQixTQUFTLE1BQU07QUFDL0MsbUJBQVcsS0FBSyxZQUFZLFVBQVU7QUFDdEMsYUFBSyxjQUFjLFVBQVUsSUFBSSxRQUFRO0FBQ3pDLGFBQUssaUJBQWlCO0FBQUEsTUFDeEIsQ0FBQztBQUVELFdBQUssZ0JBQWdCLGlCQUFpQixTQUFTLE1BQU07QUFDbkQsbUJBQVcsS0FBSyxZQUFZLFVBQVU7QUFDdEMsYUFBSyxvQkFBb0I7QUFDekIsYUFBSyxlQUFlLFVBQVUsSUFBSSxRQUFRO0FBQUEsTUFDNUMsQ0FBQztBQUVELFdBQUssYUFBYSxpQkFBaUIsU0FBUyxNQUFNO0FBQ2hELG1CQUFXLEtBQUssWUFBWSxVQUFVO0FBQ3RDLGFBQUssYUFBYSxVQUFVLElBQUksUUFBUTtBQUN4QyxhQUFLLG9CQUFvQjtBQUFBLE1BQzNCLENBQUM7QUFFRCxXQUFLLFlBQVksaUJBQWlCLFNBQVMsTUFBTTtBQUMvQyxtQkFBVyxLQUFLLFlBQVksVUFBVTtBQUN0QyxhQUFLLGNBQWMsVUFBVSxPQUFPLFFBQVE7QUFDNUMsYUFBSyxvQkFBb0I7QUFBQSxNQUMzQixDQUFDO0FBRUQsV0FBSyxpQkFBaUIsaUJBQWlCLFNBQVMsTUFBTTtBQUNwRCxtQkFBVyxLQUFLLFlBQVksVUFBVTtBQUN0QyxhQUFLLGNBQWMsVUFBVSxJQUFJLFFBQVE7QUFDekMsYUFBSyxvQkFBb0I7QUFBQSxNQUMzQixDQUFDO0FBRUQsV0FBSyxjQUFjLGlCQUFpQixTQUFTLENBQUMsTUFBTTtBQUNsRCxZQUFJLEVBQUUsV0FBVyxLQUFLLGVBQWU7QUFDbkMsZUFBSyxjQUFjLFVBQVUsSUFBSSxRQUFRO0FBQ3pDLGVBQUssb0JBQW9CO0FBQUEsUUFDM0I7QUFBQSxNQUNGLENBQUM7QUFFRCxXQUFLLFFBQVEsaUJBQWlCLFNBQVMsTUFBTTtBQUMzQyxjQUFNLFFBQVEsS0FBSyxhQUFhO0FBQ2hDLGFBQUssUUFBUSxjQUFjLFFBQVEsZUFBZTtBQUFBLE1BQ3BELENBQUM7QUFFRCxXQUFLLG9CQUFvQixpQkFBaUIsU0FBUyxNQUFNO0FBQ3ZELG1CQUFXLEtBQUssWUFBWSxVQUFVO0FBQ3RDLGFBQUssY0FBYyxVQUFVLElBQUksUUFBUTtBQUN6QyxhQUFLLG9CQUFvQjtBQUFBLE1BQzNCLENBQUM7QUFFRCxXQUFLLG1CQUFtQixpQkFBaUIsU0FBUyxNQUFNO0FBQ3RELG1CQUFXLEtBQUssWUFBWSxVQUFVO0FBQ3RDLGFBQUssY0FBYyxVQUFVLElBQUksUUFBUTtBQUN6QyxhQUFLLGtCQUFrQjtBQUN2QixtQkFBVyxLQUFLLGNBQWM7QUFBQSxNQUNoQyxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsc0JBQTRCO0FBQ2xDLFlBQU0sVUFDSixDQUFDLEtBQUssYUFBYSxVQUFVLFNBQVMsUUFBUSxLQUM5QyxDQUFDLEtBQUssY0FBYyxVQUFVLFNBQVMsUUFBUSxLQUMvQyxDQUFDLEtBQUssY0FBYyxVQUFVLFNBQVMsUUFBUTtBQUNqRCxVQUFJLEtBQUssYUFBYSxVQUFVLFNBQVMsUUFBUSxHQUFHO0FBQ2xELGFBQUssUUFBUSxVQUFVLE9BQU8sVUFBVSxPQUFPO0FBQUEsTUFDakQ7QUFBQSxJQUNGO0FBQUEsSUFFUSxpQkFBdUI7QUFDN0IsaUJBQVcsR0FBRyxlQUFlLE1BQU07QUFDakMsYUFBSyxTQUFTLFdBQVc7QUFDekIsYUFBSyxTQUFTLGNBQWM7QUFBQSxNQUM5QixDQUFDO0FBRUQsaUJBQVcsR0FBRyxrQkFBa0IsQ0FBQyxXQUE2QjtBQUM1RCxjQUFNLE9BQU8sWUFBWSxNQUFNO0FBQy9CLGFBQUssY0FBYyxjQUFjLEtBQUs7QUFDdEMsYUFBSyxhQUFhLE1BQU0sYUFBYSxLQUFLO0FBQzFDLGFBQUssYUFBYSxNQUFNLFlBQVksWUFBWSxLQUFLLFdBQVc7QUFFaEUsYUFBSyxjQUFjLFFBQVEsQ0FBQyxRQUFRO0FBQ2xDLGNBQUksVUFBVSxPQUFPLFVBQVUsSUFBSSxRQUFRLFdBQVcsTUFBTTtBQUFBLFFBQzlELENBQUM7QUFBQSxNQUNILENBQUM7QUFFRCxpQkFBVyxHQUFHLHFCQUFxQixDQUFDLE9BQWUsWUFBcUI7QUFDdEUsYUFBSyxnQkFBZ0IsUUFBUSxPQUFPLEtBQUssTUFBTSxLQUFLLENBQUM7QUFDckQsYUFBSyxvQkFBb0IsY0FBYyxHQUFHLEtBQUssTUFBTSxLQUFLLEVBQUUsZUFBZSxDQUFDO0FBQzVFLGFBQUssaUJBQWlCLGNBQWMsVUFBVSxVQUFVO0FBQ3hELGFBQUssaUJBQWlCLFVBQVUsT0FBTyxXQUFXLE9BQU87QUFBQSxNQUMzRCxDQUFDO0FBRUQsaUJBQVcsR0FBRyx3QkFBd0IsQ0FBQyxLQUFhLE9BQWUsVUFBa0I7QUFDbkYsYUFBSyxjQUFjLGNBQWMsR0FBRyxLQUFLLE1BQU0sS0FBSztBQUNwRCxhQUFLLFVBQVUsMEJBQTBCLEtBQUssSUFBSSxLQUFLLEdBQUc7QUFBQSxNQUM1RCxDQUFDO0FBRUQsaUJBQVcsR0FBRyxpQkFBaUIsQ0FBQyxTQUFpQjtBQUMvQyxhQUFLLFVBQVUsd0JBQXdCLElBQUksRUFBRTtBQUFBLE1BQy9DLENBQUM7QUFFRCxpQkFBVyxHQUFHLGlCQUFpQixDQUFDLFlBQTBCO0FBQ3hELGFBQUssY0FBYyxPQUFPO0FBQUEsTUFDNUIsQ0FBQztBQUVELGlCQUFXLEdBQUcsbUJBQW1CLENBQUMsTUFBYyxjQUF1QjtBQUNyRSxZQUFJLGFBQWEsS0FBSyxtQkFBbUI7QUFDdkMsZUFBSyxlQUFlLFVBQVUsSUFBSSxRQUFRO0FBQzFDO0FBQUEsUUFDRjtBQUNBLGNBQU0sTUFBTSxlQUFlLElBQUk7QUFDL0IsWUFBSSxDQUFDLEtBQUs7QUFDUixlQUFLLGVBQWUsVUFBVSxJQUFJLFFBQVE7QUFDMUM7QUFBQSxRQUNGO0FBQ0EsYUFBSyxjQUFjLGNBQWMsSUFBSTtBQUNyQyxjQUFNLE9BQU8sS0FBSyxrQkFDZCxJQUFJLFlBQVksUUFBUSwyQ0FBMkMsMEJBQTBCLEVBQUUsUUFBUSxnQkFBZ0IsS0FBSyxJQUM1SCxJQUFJO0FBQ1IsYUFBSyxhQUFhLGNBQWM7QUFDaEMsYUFBSyxlQUFlLFVBQVUsT0FBTyxRQUFRO0FBQUEsTUFDL0MsQ0FBQztBQUVELGlCQUFXLEdBQUcsbUJBQW1CLENBQUMsVUFBd0I7QUFDeEQsYUFBSyxpQkFBaUIsS0FBSztBQUFBLE1BQzdCLENBQUM7QUFFRCxpQkFBVyxHQUFHLG9CQUFvQixDQUFDLFVBQWtCO0FBQ25ELGFBQUssa0JBQWtCLGNBQWMsR0FBRyxtQkFBbUIsTUFBTSxNQUFNLG1CQUFtQixNQUFNLDhCQUEyQixLQUFLO0FBQ2hJLGFBQUssY0FBYyxVQUFVLE9BQU8sUUFBUTtBQUM1QyxhQUFLLG9CQUFvQjtBQUFBLE1BQzNCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTyxlQUFxQjtBQUMxQixVQUFJLEtBQUssYUFBYSxVQUFVLFNBQVMsUUFBUSxFQUFHO0FBQ3BELGlCQUFXLEtBQUssWUFBWSxVQUFVO0FBQ3RDLFdBQUssYUFBYSxVQUFVLElBQUksVUFBVTtBQUMxQyxhQUFPLFdBQVcsTUFBTTtBQUN0QixhQUFLLGFBQWEsVUFBVSxJQUFJLFFBQVE7QUFBQSxNQUMxQyxHQUFHLEdBQUc7QUFDTixXQUFLLFFBQVEsVUFBVSxPQUFPLFFBQVE7QUFDdEMsaUJBQVcsS0FBSyxZQUFZO0FBQUEsSUFDOUI7QUFBQSxJQUVPLG9CQUEwQjtBQUMvQixXQUFLLG9CQUFvQjtBQUN6QixXQUFLLGNBQWMsY0FBYyxPQUFPLG1CQUFtQixNQUFNO0FBQ2pFLFdBQUssY0FBYyxVQUFVLElBQUksUUFBUTtBQUN6QyxXQUFLLGFBQWEsVUFBVSxJQUFJLFFBQVE7QUFDeEMsV0FBSyxjQUFjLFVBQVUsSUFBSSxRQUFRO0FBQ3pDLFdBQUssY0FBYyxVQUFVLElBQUksUUFBUTtBQUN6QyxXQUFLLG9CQUFvQjtBQUN6QixXQUFLLGlCQUFpQjtBQUFBLElBQ3hCO0FBQUEsSUFFUSxpQkFBaUIsT0FBMkI7QUFDbEQsV0FBSyxhQUFhLGNBQWMsTUFBTTtBQUN0QyxXQUFLLGFBQWEsY0FBYyxNQUFNO0FBQ3RDLFdBQUssWUFBWSxjQUFjLE1BQU07QUFDckMsV0FBSyxpQkFBaUIsY0FBYyxtQkFBZ0IsTUFBTSxTQUFTO0FBQ25FLFdBQUssZ0JBQWdCLGNBQWMsTUFBTTtBQUN6QyxXQUFLLGFBQWEsVUFBVSxPQUFPLFFBQVE7QUFDM0MsV0FBSyxvQkFBb0I7QUFBQSxJQUMzQjtBQUFBLElBRVEsVUFBVSxTQUF1QjtBQUN2QyxXQUFLLFlBQVksY0FBYztBQUMvQixXQUFLLFlBQVksVUFBVSxJQUFJLFNBQVM7QUFDeEMsYUFBTyxhQUFhLEtBQUssVUFBVTtBQUNuQyxXQUFLLGFBQWEsT0FBTyxXQUFXLE1BQU07QUFDeEMsYUFBSyxZQUFZLFVBQVUsT0FBTyxTQUFTO0FBQUEsTUFDN0MsR0FBRyxJQUFJO0FBQUEsSUFDVDtBQUFBLElBRVEsY0FBYyxTQUE2QjtBQUNqRCxXQUFLLFlBQVksY0FBYyxRQUFRO0FBQ3ZDLFdBQUssVUFBVSxjQUFjLFFBQVE7QUFDckMsV0FBSyxVQUFVLFlBQVksb0JBQ3pCLFFBQVEsY0FBYyxjQUFjLFFBQVEsYUFBYSxhQUFhLFNBQ3hFO0FBQ0EsV0FBSyxXQUFXLGNBQWMsUUFBUTtBQUN0QyxXQUFLLFFBQVEsY0FBYyxHQUFHLFFBQVEsYUFBYSxlQUFlLENBQUM7QUFDbkUsV0FBSyxhQUFhLGNBQWMsUUFBUTtBQUN4QyxXQUFLLFFBQVEsY0FBYyxRQUFRO0FBQ25DLFdBQUssY0FBYyxVQUFVLE9BQU8sUUFBUTtBQUU1QyxXQUFLLGFBQWE7QUFDbEIsV0FBSyxrQkFBa0I7QUFBQSxJQUN6QjtBQUFBLElBRVEsb0JBQTBCO0FBQ2hDLFVBQUksS0FBSyxTQUFVO0FBQ25CLFlBQU0sT0FBTyxNQUFNO0FBQ2pCLFlBQUksQ0FBQyxLQUFLLFVBQVUsS0FBSyxjQUFjLFVBQVUsU0FBUyxRQUFRLEdBQUc7QUFDbkUsZUFBSyxXQUFXO0FBQ2hCO0FBQUEsUUFDRjtBQUNBLGFBQUssWUFBWTtBQUNqQixjQUFNLE1BQU0sS0FBSztBQUNqQixjQUFNLElBQUksS0FBSyxVQUFVO0FBQ3pCLGNBQU0sSUFBSSxLQUFLLFVBQVU7QUFDekIsY0FBTSxJQUFJLEtBQUs7QUFFZixZQUFJLFVBQVUsR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUd4QixZQUFJLGNBQWM7QUFDbEIsWUFBSSxZQUFZO0FBQ2hCLGlCQUFTLEtBQUssR0FBRyxLQUFLLEdBQUcsTUFBTSxJQUFJO0FBQ2pDLGNBQUksVUFBVTtBQUNkLGNBQUksT0FBTyxJQUFJLENBQUM7QUFDaEIsY0FBSSxPQUFPLElBQUksQ0FBQztBQUNoQixjQUFJLE9BQU87QUFBQSxRQUNiO0FBQ0EsWUFBSSxVQUFVO0FBQ2QsWUFBSSxPQUFPLEdBQUcsSUFBSSxDQUFDO0FBQ25CLFlBQUksT0FBTyxHQUFHLElBQUksQ0FBQztBQUNuQixZQUFJLE9BQU87QUFHWCxjQUFNLE9BQU8sSUFBSyxFQUFFLGVBQWUsV0FBVyxPQUFPLEVBQUUsZUFBZSxXQUFXLFFBQVEsUUFBUztBQUNsRyxjQUFNLFFBQVEsR0FBRyxjQUNiLFlBQ0EsR0FBRyxlQUFlLFNBQ2hCLFlBQ0E7QUFFTixZQUFJLGNBQWM7QUFDbEIsWUFBSSxZQUFZO0FBQ2hCLFlBQUksVUFBVTtBQUNkLGlCQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSztBQUMxQixnQkFBTSxRQUFRLElBQUk7QUFDbEIsZ0JBQU0sV0FBVyxLQUFLLElBQUksSUFBSSxPQUFPLEtBQUssUUFBUSxLQUFLLEdBQUcsY0FBYyxLQUFLO0FBQzdFLGdCQUFNLFdBQVcsS0FBSyxJQUFJLElBQUksT0FBTyxNQUFNLEtBQUssV0FBVyxHQUFHLElBQUk7QUFFbEUsZ0JBQU0sWUFBWSxLQUFLLElBQUksUUFBUSxJQUFJO0FBQ3ZDLGdCQUFNLFFBQVEsR0FBRyxjQUFjLEtBQUssSUFBSSxDQUFDLFlBQVksWUFBWSxHQUFHLElBQUksTUFBTTtBQUM5RSxnQkFBTSxJQUFJLElBQUksT0FBTyxXQUFXLFdBQVc7QUFDM0MsY0FBSSxNQUFNLEVBQUcsS0FBSSxPQUFPLEdBQUcsQ0FBQztBQUFBLGNBQ3ZCLEtBQUksT0FBTyxHQUFHLENBQUM7QUFBQSxRQUN0QjtBQUNBLFlBQUksT0FBTztBQUdYLFlBQUksWUFBWTtBQUNoQixZQUFJLE9BQU87QUFDWCxjQUFNLFFBQVEsSUFBSSxlQUFVLEVBQUUsaUJBQWlCLFFBQVEsQ0FBQyxDQUFDLFdBQVE7QUFDakUsWUFBSSxTQUFTLE9BQU8sR0FBRyxFQUFFO0FBRXpCLGFBQUssV0FBVyxzQkFBc0IsSUFBSTtBQUFBLE1BQzVDO0FBQ0EsV0FBSyxXQUFXLHNCQUFzQixJQUFJO0FBQUEsSUFDNUM7QUFBQSxJQUVRLG1CQUF5QjtBQUMvQixVQUFJLEtBQUssVUFBVTtBQUNqQiw2QkFBcUIsS0FBSyxRQUFRO0FBQ2xDLGFBQUssV0FBVztBQUFBLE1BQ2xCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBUDNhQSxpQkFBZSxZQUEyQjtBQUN4QyxRQUFJLFNBQVMsU0FBUyxTQUFTLE1BQU0sT0FBTztBQUMxQyxZQUFNLFNBQVMsTUFBTTtBQUFBLElBQ3ZCO0FBRUEsVUFBTSxRQUFRLFlBQVk7QUFBQSxNQUN4QixXQUFXO0FBQUEsTUFDWCxXQUFXO0FBQUEsTUFDWCxnQkFBZ0I7QUFBQSxJQUNsQixDQUFDO0FBRUQsUUFBSSxjQUFjO0FBQ2xCLFFBQUksYUFBYTtBQUVqQixVQUFNLHNCQUFzQixZQUEyQjtBQUNyRCxZQUFNLE1BQU0sT0FBTztBQUNuQixVQUFJLENBQUMsYUFBYTtBQUNoQixzQkFBYztBQUNkLGNBQU0sTUFBTSxLQUFLO0FBQUEsVUFDZixLQUFLO0FBQUEsVUFDTCxlQUFlO0FBQUEsVUFDZixZQUFZO0FBQUEsVUFDWixXQUFXO0FBQUEsVUFDWCxVQUFVO0FBQUEsVUFDVixhQUFhO0FBQUEsUUFDZixDQUFDO0FBQUEsTUFDSDtBQUNBLFVBQUksQ0FBQyxZQUFZO0FBQ2YscUJBQWE7QUFDYixjQUFNLFFBQVEsT0FBTyxFQUFFLE1BQU0sTUFBTSxRQUFRLEtBQUssQ0FBQztBQUFBLE1BQ25EO0FBQUEsSUFDRjtBQUVBLFdBQU87QUFBQSxNQUNMO0FBQUEsTUFDQSxNQUFNO0FBQ0osYUFBSyxvQkFBb0I7QUFBQSxNQUMzQjtBQUFBLE1BQ0EsRUFBRSxNQUFNLEtBQUs7QUFBQSxJQUNmO0FBRUEsZUFBVyxHQUFHLFlBQVksQ0FBQyxRQUFRO0FBQ2pDLFVBQUksQ0FBQyxhQUFhO0FBQ2hCLGFBQUssb0JBQW9CLEVBQUUsS0FBSyxNQUFNO0FBQ3BDLGdCQUFNLFFBQVEsS0FBSyxFQUFFLFFBQVEsS0FBSyxDQUFDO0FBQUEsUUFDckMsQ0FBQztBQUNEO0FBQUEsTUFDRjtBQUNBLFlBQU0sUUFBUSxLQUFLLEVBQUUsUUFBUSxLQUFLLENBQUM7QUFBQSxJQUNyQyxDQUFDO0FBRUQsVUFBTSxLQUFLLElBQUksY0FBYyxNQUFNO0FBQ2pDLFdBQUssb0JBQW9CO0FBQ3pCLGFBQU8sTUFBTSxXQUFXO0FBQUEsSUFDMUIsQ0FBQztBQUVELFVBQU0sU0FBdUM7QUFBQSxNQUMzQyxNQUFNLGVBQUFFLFFBQU87QUFBQSxNQUNiLFFBQVE7QUFBQSxNQUNSLGlCQUFpQjtBQUFBLE1BQ2pCLE9BQU87QUFBQSxRQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsUUFDbkIsT0FBTyxPQUFPO0FBQUEsUUFDZCxRQUFRLE9BQU87QUFBQSxNQUNqQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxPQUFPLENBQUMsV0FBVztBQUFBLElBQ3JCO0FBRUEsVUFBTSxPQUFPLElBQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07QUFHbkMsU0FBSyxPQUFPLEtBQUssU0FBUyxNQUFNO0FBQzlCLFlBQU0sU0FBUyxLQUFLO0FBQ3BCLFVBQUksUUFBUTtBQUNWLGVBQU8saUJBQWlCLG9CQUFvQixDQUFDLE9BQU87QUFDbEQsYUFBRyxlQUFlO0FBQUEsUUFDcEIsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGLENBQUM7QUFFRCxVQUFNLFdBQVcsTUFBMEI7QUFDekMsYUFBUSxLQUFLLE1BQU0sU0FBUyxhQUFhLEtBQTRCO0FBQUEsSUFDdkU7QUFHQSxXQUFPLE9BQU87QUFBQSxNQUNaLElBQUksUUFBUTtBQUNWLGNBQU0sSUFBSSxTQUFTO0FBQ25CLGNBQU0sa0JBQWtCLElBQUksRUFBRSxjQUFjLE9BQU87QUFDbkQsWUFBSSxTQUFxQjtBQUN6QixZQUFJLEdBQUcsV0FBVztBQUNoQixtQkFBUyxtQkFBbUIsbUJBQW1CLFNBQVMsYUFBYTtBQUFBLFFBQ3ZFO0FBQ0EsZUFBTztBQUFBLFVBQ0w7QUFBQSxVQUNBLE9BQU8sR0FBRyxTQUFTO0FBQUEsVUFDbkIsT0FBTztBQUFBLFVBQ1AsUUFBUSxHQUFHLGdCQUFnQjtBQUFBLFVBQzNCLGNBQWMsR0FBRyxnQkFBZ0I7QUFBQSxVQUNqQyxrQkFBa0IsR0FBRyxvQkFBb0I7QUFBQSxVQUN6QztBQUFBLFVBQ0EsaUJBQWlCLG1CQUFtQjtBQUFBLFVBQ3BDLGNBQWMsR0FBRyxnQkFBZ0I7QUFBQSxVQUNqQyxtQkFBbUIsR0FBRyxxQkFBcUI7QUFBQSxVQUMzQyxRQUFRLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFFBQzNCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLElBQUksU0FBUztBQUNuQixZQUFJLENBQUMsRUFBRztBQUNSLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLEtBQUssVUFBVSxJQUFJLENBQUM7QUFDbkQsY0FBTSxLQUFLLFVBQVU7QUFDckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLFlBQUUsUUFBUSxFQUFFO0FBQUEsUUFDZDtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixjQUFNLElBQUksU0FBUztBQUNuQixZQUFJLEVBQUcsR0FBRSxXQUFXO0FBQUEsTUFDdEI7QUFBQSxNQUNBLFNBQVM7QUFDUCxjQUFNLElBQUksU0FBUztBQUNuQixZQUFJLEVBQUcsR0FBRSxXQUFXO0FBQUEsTUFDdEI7QUFBQSxNQUNBLFVBQVUsUUFBMEI7QUFDbEMsaUJBQVMsR0FBRyxVQUFVLE1BQU07QUFBQSxNQUM5QjtBQUFBLE1BQ0EsU0FBUyxPQUFlO0FBQ3RCLGlCQUFTLEdBQUcsZ0JBQWdCLEtBQUs7QUFBQSxNQUNuQztBQUFBLE1BQ0EsYUFBYSxJQUFZO0FBQ3ZCLGlCQUFTLEdBQUcsaUJBQWlCLEVBQUU7QUFBQSxNQUNqQztBQUFBLE1BQ0EsWUFBWTtBQUNWLFdBQUcsYUFBYTtBQUFBLE1BQ2xCO0FBQUEsTUFDQSxjQUFjO0FBQ1osV0FBRyxrQkFBa0I7QUFDckIsbUJBQVcsS0FBSyxjQUFjO0FBQzlCLGVBQU8sV0FBVyxNQUFNO0FBQ3RCLHFCQUFXLEtBQUssWUFBWTtBQUFBLFFBQzlCLEdBQUcsRUFBRTtBQUFBLE1BQ1A7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssVUFBVTsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciIsICJyZWFkaW5nIiwgIlBoYXNlciJdCn0K
