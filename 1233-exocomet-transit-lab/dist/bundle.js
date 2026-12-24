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

  // ../tmp/pf-build-phaser-shim-z4esIF/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-z4esIF/phaser-global-shim.cjs"(exports, module) {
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

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data/education.ts
  var GLOSSARY_TERMS = {
    exocomet: {
      id: "exocomet",
      term: "Exocomet",
      plain: "An icy comet orbiting a star outside our own Solar System. Just like comets around our Sun, exocomets are frozen mixtures of water ice, rock, and dust.",
      realScience: "Astronomers have spotted hundreds of exocomets plunging toward Beta Pictoris every year using space telescopes like TESS and Hubble."
    },
    transit: {
      id: "transit",
      term: "Transit",
      plain: "When a planet or comet passes directly between its star and our telescope, blocking a tiny sliver of starlight like a moth flying across a porch lamp.",
      realScience: "Because Beta Pictoris and its debris disk are tilted nearly edge-on toward Earth, transits happen frequently and are easy for telescopes to catch."
    },
    shark_fin: {
      id: "shark_fin",
      term: "Shark-Fin Light Curve",
      plain: "The lop-sided dip in starlight made by an evaporating comet: brightness drops steeply when the comet head crosses the star, then rises slowly as its long tail clears out.",
      realScience: 'Planets make symmetrical U-shaped dips, so a sharp-drop, slow-recovery "shark-fin" shape is the unmistakable fingerprint of a dusty exocomet tail.'
    },
    redshift: {
      id: "redshift",
      term: "Redshift",
      plain: "When a glowing or absorbing gas cloud moves away from Earth, its light waves stretch slightly longer\u2014shifting toward the red end of the rainbow.",
      realScience: "Comet gas plunging from our line of sight straight into Beta Pictoris moves away from us at 20 to 100 km/s, creating a clear redshifted signal!"
    },
    calcium_gas: {
      id: "calcium_gas",
      term: "Calcium II Gas",
      plain: "Vaporized calcium atoms released when starlight bakes an icy comet near the star. Even tiny amounts absorb a very sharp, bright fingerprint of violet starlight.",
      realScience: "At 393.4 nanometers (the Calcium II K line), spectrographs detect fleeting redshifted absorption dips almost every week around Beta Pictoris."
    },
    debris_disk: {
      id: "debris_disk",
      term: "Debris Disk",
      plain: "A giant pancake-shaped ring of leftover cosmic dust, ice, and rocky boulders orbiting a young star while newborn planets are still growing.",
      realScience: "Beta Pictoris is only about 20 million years old\u2014a cosmic toddler compared to our 4.6-billion-year-old Sun\u2014so its debris disk glows brightly."
    },
    shepherding: {
      id: "shepherding",
      term: "Orbital Shepherding",
      plain: "When a heavy giant planet uses its gravity to nudge smaller icy bodies out of calm outer orbits and send them diving inward toward the star.",
      realScience: "Giant planet Beta Pictoris b (~11 times Jupiter's mass) tugs on icy swarms through orbital resonances, steering comets toward the inner rocky zone."
    },
    feb: {
      id: "feb",
      term: "Falling Evaporating Body (FEB)",
      plain: "The formal astronomy nickname for an exocomet diving closely toward its star while boiling away into a bright trail of gas and dust.",
      realScience: 'Astronomers first coined "FEB" in the 1980s after watching weekly redshifted calcium events around Beta Pictoris.'
    },
    hydration: {
      id: "hydration",
      term: "Planetary Hydration",
      plain: "Delivering water to dry, newborn rocky planets via impacts from icy comets and asteroids\u2014turning parched worlds into future ocean worlds.",
      realScience: "Many planetary scientists think early Earth received a major share of its ocean water from icy comets and outer-disk bodies during its youth."
    }
  };
  var TUTORIAL_STEPS = [
    {
      id: "welcome",
      stepNum: 1,
      totalSteps: 4,
      bodyHtml: 'Welcome to <strong>Beta Pictoris</strong>! We are viewing its glowing <span class="vocab-term" data-term="debris_disk">debris disk</span> edge-on. Your mission: catch diving <span class="vocab-term" data-term="exocomet">exocomets</span> and track how they deliver water to newborn rocky world <strong>Pic-1</strong>.',
      requiresAction: false
    },
    {
      id: "spot_dip",
      stepNum: 2,
      totalSteps: 4,
      bodyHtml: 'Look at the <strong>Starlight Curve</strong> below! An evaporating comet is crossing the star, carving an asymmetric <span class="vocab-term" data-term="shark_fin">shark-fin dip</span>. <strong>Click the glowing FEB dip tag</strong> (or click the dip on the graph) to lock onto the signal!',
      requiresAction: true,
      actionHint: "Click the pulsing FEB dip button below the Light Curve"
    },
    {
      id: "match_comet",
      stepNum: 3,
      totalSteps: 4,
      bodyHtml: "Signal locked! Now look at the orbital view above and <strong>click the highlighted diving exocomet</strong> streaking past Beta Pictoris to log your detection and deliver <strong>H2O</strong> to Pic-1!",
      requiresAction: true,
      actionHint: "Click the highlighted diving exocomet near the star"
    },
    {
      id: "shepherd_intro",
      stepNum: 4,
      totalSteps: 4,
      bodyHtml: 'Awesome catch! Now meet giant planet <strong>Beta Pictoris b</strong>. Click <strong>Shepherd Pulse</strong> (or click the amber giant planet) to use <span class="vocab-term" data-term="shepherding">orbital shepherding</span> and send a fresh swarm of icy comets inward!',
      requiresAction: true,
      actionHint: "Click Shepherd Pulse or Beta Pictoris b"
    }
  ];
  var PHASE_WIZARDS = {
    phase2_spectrograph: {
      id: "phase2_spectrograph",
      kicker: "PHASE 2 UNLOCKED \u2022 SPECTROGRAPH WORKFLOW",
      title: "Reading Redshifted Calcium Gas",
      pages: [
        {
          heading: "Why Is the Comet Gas Redshifted?",
          bodyHtml: 'You just logged multiple <span class="vocab-term" data-term="feb">Falling Evaporating Bodies</span>! Look at the <strong>Ca II Spectrograph</strong> on the bottom-right. As a comet plunges from our view straight into Beta Pictoris, its boiling <span class="vocab-term" data-term="calcium_gas">Calcium II gas</span> moves <em>away</em> from Earth.',
          calloutHtml: '<strong>Real Astronomer Rule:</strong> Light from gas moving away from our telescope stretches to longer wavelengths\u2014that is <span class="vocab-term" data-term="redshift">Redshift</span>! Faster dives shift the dark absorption line further to the right.'
        },
        {
          heading: "Spectrograph Bonus Active!",
          bodyHtml: `From now on, your observatory automatically logs the comet's radial velocity (in km/s) alongside every <span class="vocab-term" data-term="shark_fin">shark-fin</span> detection.`,
          calloutHtml: "<strong>Upgrade Earned:</strong> High-speed redshifted comets (+50 km/s or faster) now award <strong>+10 Bonus H2O</strong> and extra Observatory Score!"
        }
      ]
    },
    phase3_hydration: {
      id: "phase3_hydration",
      kicker: "PHASE 3 UNLOCKED \u2022 OCEAN WORLD FORMED",
      title: "Pic-1 Is Hydrated! Meet Pic-2",
      pages: [
        {
          heading: "Water Delivery Complete on Pic-1!",
          bodyHtml: 'Through steady <span class="vocab-term" data-term="hydration">planetary hydration</span>, icy exocomets have delivered enough water to transform dry, cratered <strong>Pic-1</strong> into a shimmering blue ocean world!',
          calloutHtml: "<strong>Real-World Connection:</strong> Young Earth likely received a huge share of its oceans the very same way\u2014when giant planets like Jupiter nudged icy comets inward 4 billion years ago."
        },
        {
          heading: "Second Rocky World Discovered: Pic-2",
          bodyHtml: 'Your deeper transit catalog has revealed a second rocky protoplanet, <strong>Pic-2</strong>, orbiting in the cooler habitable zone. Keep triggering <span class="vocab-term" data-term="shepherding">orbital shepherding</span> pulses with Beta Pictoris b to hydrate Pic-2 to 100%!',
          calloutHtml: "<strong>Pro Tip:</strong> Use <strong>2x</strong> or <strong>5x</strong> time speed between swarms, then slow down to <strong>1x</strong> when multiple shark-fin dips appear together."
        }
      ]
    },
    phase4_complete: {
      id: "phase4_complete",
      kicker: "OBSERVATORY MISSION COMPLETE",
      title: "Beta Pictoris Water Budget Mapped!",
      pages: [
        {
          heading: "Both Rocky Worlds Hydrated!",
          bodyHtml: 'Congratulations, Astronomer! You spotted <span class="vocab-term" data-term="shark_fin">shark-fin transit dips</span>, measured <span class="vocab-term" data-term="redshift">redshifted Calcium II gas</span>, and mapped how <strong>Beta Pictoris b</strong> shepherds icy comets to hydrate both <strong>Pic-1</strong> and <strong>Pic-2</strong>.',
          calloutHtml: "<strong>Keep Exploring:</strong> Close this report to continue free-play observing in the Beta Pictoris sandbox, or open the Glossary anytime to review astronomy terms with students and parents."
        }
      ]
    }
  };

  // src/simulation/OrbitalEngine.ts
  var OrbitalEngine = class extends eventemitter3_default {
    screen = "title";
    paused = false;
    speedMultiplier = 1;
    simTime = 0;
    score = 0;
    loggedComets = 0;
    h2oDelivered = 0;
    phase = 1;
    // Onboarding tutorial state
    tutorialActive = false;
    tutorialStepIndex = 0;
    tutorialCompleted = false;
    triggeredWizards = /* @__PURE__ */ new Set();
    // Beta Pictoris b (outer giant shepherd planet)
    betaPicB = {
      semiMajorX: 0.72,
      tiltY: 0.085,
      angle: 0.45,
      speed: 0.24,
      x: 0.65,
      y: 0.04,
      z: 0.43
    };
    shepherdCharge = 1;
    // 0..1 (recharges in 7s)
    shepherdWaves = [];
    // Inner rocky worlds
    planets = [
      {
        id: "pic1",
        name: "Pic-1",
        semiMajorAu: 0.25,
        orbitSpeed: 0.78,
        phase: 2.1,
        inclinationY: 0.042,
        hydration: 0,
        unlocked: true,
        x: -0.12,
        y: 0.02,
        z: 0.21
      },
      {
        id: "pic2",
        name: "Pic-2",
        semiMajorAu: 0.43,
        orbitSpeed: 0.48,
        phase: 5.2,
        inclinationY: 0.06,
        hydration: 0,
        unlocked: false,
        x: 0.22,
        y: -0.03,
        z: -0.35
      }
    ];
    // Ambient debris disk motes
    debrisMotes = [];
    // Active diving exocomets (FEBs)
    comets = [];
    nextCometSeq = 1;
    spawnCooldown = 1.6;
    // Light Curve & Transit Dips
    lightCurve = [];
    maxCurveWindowSec = 24;
    sampleAccum = 0;
    dips = [];
    selectedDipId = null;
    currentFlux = 1;
    currentRedshiftKmS = 0;
    // Visual water delivery arcs
    waterArcs = [];
    nextArcSeq = 1;
    // Deterministic pseudo-random seed for repeatable simulation
    rngState = 133742;
    constructor() {
      super();
      this.initDebrisDisk();
      this.seedInitialLightCurve();
      this.spawnAmbientTitleComets();
    }
    rand() {
      this.rngState = this.rngState + 1831565813 | 0;
      let t = Math.imul(this.rngState ^ this.rngState >>> 15, 1 | this.rngState);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    }
    initDebrisDisk() {
      this.debrisMotes = [];
      const palette = [8246268, 12248829, 3718648, 16639626, 12891645, 14742270];
      for (let i = 0; i < 165; i++) {
        const r = 0.2 + this.rand() * 0.82;
        this.debrisMotes.push({
          radiusX: r,
          tiltY: (0.028 + r * 0.065) * (0.7 + this.rand() * 0.65),
          angle: this.rand() * Math.PI * 2,
          speed: (0.14 + (1 - r * 0.65) * 0.35) * (0.85 + this.rand() * 0.3),
          size: 1 + this.rand() * 2.4,
          tint: palette[Math.floor(this.rand() * palette.length)],
          alpha: 0.25 + this.rand() * 0.55
        });
      }
    }
    seedInitialLightCurve() {
      this.lightCurve = [];
      const step = 0.1;
      for (let t = -this.maxCurveWindowSec; t <= 0; t += step) {
        this.lightCurve.push({
          simTime: t,
          flux: 1 + (this.rand() - 0.5) * 14e-4,
          dipId: null
        });
      }
    }
    spawnAmbientTitleComets() {
      this.comets = [];
      this.spawnComet({ willTransit: false, startT: -0.45 });
      this.spawnComet({ willTransit: false, startT: 0.15 });
    }
    startNewObservation(skipTutorial = false) {
      this.screen = "playing";
      this.paused = false;
      this.speedMultiplier = 1;
      this.score = 0;
      this.loggedComets = 0;
      this.h2oDelivered = 0;
      this.phase = 1;
      this.shepherdCharge = 1;
      this.shepherdWaves = [];
      this.waterArcs = [];
      this.dips = [];
      this.selectedDipId = null;
      this.triggeredWizards.clear();
      this.nextCometSeq = 1;
      this.planets[0].hydration = 0;
      this.planets[0].unlocked = true;
      this.planets[1].hydration = 0;
      this.planets[1].unlocked = false;
      this.comets = [];
      this.simTime = 0;
      this.seedInitialLightCurve();
      if (!skipTutorial) {
        this.tutorialActive = true;
        this.tutorialStepIndex = 0;
        this.spawnCooldown = 4;
        this.spawnComet({ willTransit: false, startT: -0.55 });
      } else {
        this.tutorialActive = false;
        this.tutorialCompleted = true;
        this.spawnCooldown = 1.2;
        this.spawnComet({ willTransit: true, startT: -0.22 });
      }
      this.emit("state-change");
      this.emit("tutorial-change");
    }
    advanceTutorialStep() {
      if (!this.tutorialActive) return;
      if (this.tutorialStepIndex === 0) {
        this.tutorialStepIndex = 1;
        const tutComet = this.spawnComet({
          willTransit: true,
          startT: -0.04,
          speed: 0.085,
          isTutorial: true
        });
        this.triggerDipForComet(tutComet);
        this.emit("tutorial-change");
        this.emit("state-change");
        return;
      }
      if (this.tutorialStepIndex < TUTORIAL_STEPS.length - 1) {
        this.tutorialStepIndex++;
        this.emit("tutorial-change");
      } else {
        this.completeTutorial();
      }
    }
    skipTutorial() {
      this.tutorialActive = false;
      this.tutorialCompleted = true;
      if (this.getActiveDips().length === 0) {
        this.spawnComet({ willTransit: true, startT: -0.14 });
      }
      this.emit("tutorial-change");
      this.emit("state-change");
    }
    completeTutorial() {
      this.tutorialActive = false;
      this.tutorialCompleted = true;
      this.emit("tutorial-change");
      this.emit("toast", "Tutorial complete! Keep logging shark-fin dips to hydrate Pic-1.");
      this.emit("state-change");
    }
    setPaused(p) {
      this.paused = p;
      this.emit("state-change");
    }
    setSpeed(mult) {
      this.speedMultiplier = mult;
      this.emit("state-change");
    }
    spawnComet(opts) {
      const seq = this.nextCometSeq++;
      const label = `FEB-${String(seq).padStart(2, "0")}`;
      const willTransit = opts?.willTransit ?? true;
      const direction = opts?.fromShepherd ? this.betaPicB.x >= 0 ? 1 : -1 : this.rand() > 0.5 ? 1 : -1;
      const speed = opts?.speed ?? 0.11 + this.rand() * 0.055;
      const redshiftKmS = Math.round(24 + this.rand() * 64);
      const h2oValue = opts?.isTutorial ? 25 : Math.round(20 + this.rand() * 14);
      const comet = {
        id: `comet_${seq}`,
        label,
        t: opts?.startT ?? -0.82,
        speed,
        aphelionX: 0.78 + this.rand() * 0.16,
        perihelionX: 0.06 + this.rand() * 0.05,
        tiltY: (this.rand() - 0.5) * 0.14,
        willTransit,
        direction,
        evaporation: 0,
        redshiftKmS,
        h2oValue,
        dipTriggered: false,
        logged: false,
        isTutorial: opts?.isTutorial,
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0
      };
      this.updateCometKinematics(comet);
      this.comets.push(comet);
      return comet;
    }
    updateCometKinematics(c) {
      const t = c.t;
      const prevX = c.x;
      const prevY = c.y;
      const sign = c.direction;
      c.x = sign * (-t * c.aphelionX * 1.15);
      const distNorm = Math.abs(t);
      c.y = c.tiltY * (0.25 + distNorm * 0.9) + Math.sin(t * Math.PI) * 0.035;
      c.z = c.willTransit ? Math.cos(t * Math.PI * 0.6) * 0.55 : -0.35;
      c.vx = c.x - prevX;
      c.vy = c.y - prevY;
      const closeness = Math.exp(-Math.pow(t / 0.34, 2));
      c.evaporation = Math.max(0.08, closeness);
    }
    triggerDipForComet(c) {
      c.dipTriggered = true;
      const dip = {
        id: `dip_${c.id}`,
        cometId: c.id,
        label: c.label,
        startTime: this.simTime,
        depth: 0.024 + c.h2oValue / 35 * 0.022,
        egressDuration: c.isTutorial ? 6.5 : 4.2 + this.rand() * 2.2,
        redshiftKmS: c.redshiftKmS,
        logged: false,
        expired: false
      };
      this.dips.push(dip);
      this.emit("dip-started", dip);
      return dip;
    }
    getActiveDips() {
      return this.dips.filter((d) => !d.logged && !d.expired);
    }
    selectDip(dipId) {
      if (!dipId) {
        this.selectedDipId = null;
        this.emit("state-change");
        return false;
      }
      const dip = this.dips.find((d) => d.id === dipId && !d.logged && !d.expired);
      if (!dip) return false;
      this.selectedDipId = dip.id;
      if (this.tutorialActive && this.tutorialStepIndex === 1) {
        this.tutorialStepIndex = 2;
        this.emit("tutorial-change");
      }
      this.emit("state-change");
      return true;
    }
    selectFirstActiveDip() {
      const active = this.getActiveDips();
      if (active.length === 0) return false;
      return this.selectDip(active[0].id);
    }
    /**
     * Called when player clicks a diving comet in the orbital view.
     * Works seamlessly whether they locked the shark-fin dip first OR clicked a transiting comet directly!
     */
    handleCometClick(cometId) {
      const comet = this.comets.find((c) => c.id === cometId);
      if (!comet) return { matched: false, message: "" };
      if (comet.logged) {
        return { matched: false, message: `${comet.label} is already logged in your catalog!` };
      }
      const matchingDip = this.dips.find((d) => d.cometId === comet.id && !d.logged && !d.expired);
      if (this.selectedDipId) {
        const selectedDip = this.dips.find((d) => d.id === this.selectedDipId);
        if (selectedDip && selectedDip.cometId === comet.id) {
          this.logCometDetection(comet, selectedDip);
          return { matched: true, message: `Matched ${comet.label}!` };
        } else if (matchingDip) {
          this.logCometDetection(comet, matchingDip);
          return { matched: true, message: `Matched ${comet.label}!` };
        } else {
          this.emit("toast", `${comet.label} is not transiting the star right now \u2014 look for the highlighted diving comet!`);
          return { matched: false, message: "Not transiting" };
        }
      }
      if (matchingDip) {
        if (this.tutorialActive && this.tutorialStepIndex === 1) {
          this.selectDip(matchingDip.id);
          this.emit("toast", `Locked ${matchingDip.label} dip! Click the comet once more to log it.`);
          return { matched: false, message: "Locked dip" };
        }
        this.logCometDetection(comet, matchingDip);
        return { matched: true, message: `Logged ${comet.label}!` };
      }
      this.emit("toast", `${comet.label} is approaching \u2014 wait for its shark-fin dip on the Light Curve!`);
      return { matched: false, message: "Approaching" };
    }
    matchSelectedDipDirect() {
      if (!this.selectedDipId) return false;
      const dip = this.dips.find((d) => d.id === this.selectedDipId && !d.logged && !d.expired);
      if (!dip) return false;
      const comet = this.comets.find((c) => c.id === dip.cometId);
      if (!comet) return false;
      this.logCometDetection(comet, dip);
      return true;
    }
    logCometDetection(comet, dip) {
      comet.logged = true;
      dip.logged = true;
      if (this.selectedDipId === dip.id) {
        this.selectedDipId = null;
      }
      this.loggedComets += 1;
      const redshiftBonus = this.phase >= 2 && comet.redshiftKmS >= 50 ? 10 : 0;
      const totalH2o = comet.h2oValue + redshiftBonus;
      const points = 120 + totalH2o * 5 + (redshiftBonus > 0 ? 50 : 0);
      this.score += points;
      this.h2oDelivered += totalH2o;
      const targetPlanet = this.planets[0].hydration < 100 ? this.planets[0] : this.planets[1].unlocked ? this.planets[1] : this.planets[0];
      this.waterArcs.push({
        id: `arc_${this.nextArcSeq++}`,
        fromX: comet.x,
        fromY: comet.y,
        targetPlanetId: targetPlanet.id,
        progress: 0,
        h2oAmount: totalH2o
      });
      targetPlanet.hydration = Math.min(100, targetPlanet.hydration + totalH2o);
      const bonusText = redshiftBonus > 0 ? ` (+${redshiftBonus} Redshift Bonus!)` : "";
      this.emit(
        "toast",
        `${comet.label} Logged! +${totalH2o} H2O to ${targetPlanet.name} (Ca II +${comet.redshiftKmS} km/s)${bonusText}`
      );
      this.emit("comet-logged", { comet, dip, totalH2o, targetPlanetId: targetPlanet.id });
      if (this.tutorialActive && this.tutorialStepIndex === 2) {
        this.tutorialStepIndex = 3;
        this.shepherdCharge = 1;
        this.emit("tutorial-change");
      }
      this.checkMilestones();
      this.emit("state-change");
    }
    triggerShepherdPulse() {
      if (this.screen !== "playing") return false;
      if (this.shepherdCharge < 0.99) return false;
      this.shepherdCharge = 0;
      this.shepherdWaves.push({
        x: this.betaPicB.x,
        y: this.betaPicB.y,
        radius: 0.04,
        alpha: 1
      });
      this.spawnComet({ willTransit: true, startT: -0.22, fromShepherd: true, speed: 0.115 });
      this.spawnComet({ willTransit: true, startT: -0.58, fromShepherd: true, speed: 0.125 });
      this.spawnComet({ willTransit: false, startT: -0.4, fromShepherd: true, speed: 0.14 });
      this.emit("shepherd-pulse");
      this.emit("toast", "Beta Pictoris b Gravity Pulse! Icy exocomet swarm diving inward!");
      if (this.tutorialActive && this.tutorialStepIndex === 3) {
        this.completeTutorial();
      }
      this.emit("state-change");
      return true;
    }
    checkMilestones() {
      if (this.phase === 1 && this.loggedComets >= 2 && !this.triggeredWizards.has("phase2_spectrograph")) {
        this.phase = 2;
        this.triggeredWizards.add("phase2_spectrograph");
        this.emit("wizard-trigger", "phase2_spectrograph");
      }
      if (this.planets[0].hydration >= 100 && !this.planets[1].unlocked) {
        this.planets[1].unlocked = true;
        this.phase = 3;
        if (!this.triggeredWizards.has("phase3_hydration")) {
          this.triggeredWizards.add("phase3_hydration");
          this.emit("wizard-trigger", "phase3_hydration");
        }
      }
      if (this.planets[0].hydration >= 100 && this.planets[1].unlocked && this.planets[1].hydration >= 100 && this.phase < 4) {
        this.phase = 4;
        if (!this.triggeredWizards.has("phase4_complete")) {
          this.triggeredWizards.add("phase4_complete");
          this.emit("wizard-trigger", "phase4_complete");
        }
      }
    }
    step(rawDt) {
      const dt = Math.min(rawDt, 0.1);
      if (this.paused && this.screen === "playing") return;
      const effectiveDt = this.screen === "playing" ? dt * this.speedMultiplier : dt * 0.7;
      this.simTime += effectiveDt;
      for (const m of this.debrisMotes) {
        m.angle += m.speed * effectiveDt;
      }
      this.betaPicB.angle += this.betaPicB.speed * effectiveDt;
      this.betaPicB.x = Math.cos(this.betaPicB.angle) * this.betaPicB.semiMajorX;
      this.betaPicB.y = Math.sin(this.betaPicB.angle) * this.betaPicB.tiltY;
      this.betaPicB.z = Math.sin(this.betaPicB.angle);
      if (this.screen === "playing" && this.shepherdCharge < 1) {
        this.shepherdCharge = Math.min(1, this.shepherdCharge + effectiveDt / 7.5);
      }
      for (let i = this.shepherdWaves.length - 1; i >= 0; i--) {
        const w = this.shepherdWaves[i];
        w.radius += effectiveDt * 0.48;
        w.alpha -= effectiveDt * 0.75;
        if (w.alpha <= 0) this.shepherdWaves.splice(i, 1);
      }
      for (const p of this.planets) {
        p.phase += p.orbitSpeed * effectiveDt;
        p.x = Math.cos(p.phase) * p.semiMajorAu;
        p.y = Math.sin(p.phase) * p.inclinationY;
        p.z = Math.sin(p.phase);
      }
      if (this.screen === "playing") {
        this.spawnCooldown -= effectiveDt;
        const activeComets = this.comets.length;
        if (this.spawnCooldown <= 0 && activeComets < 8) {
          const needsTransit = this.getActiveDips().length < 2;
          this.spawnComet({ willTransit: needsTransit || this.rand() > 0.35 });
          this.spawnCooldown = 4.6 + this.rand() * 2.4;
        }
      } else if (this.comets.length < 3) {
        this.spawnComet({ willTransit: false, startT: -0.9 });
      }
      for (let i = this.comets.length - 1; i >= 0; i--) {
        const c = this.comets[i];
        let speedFactor = 1;
        if (c.isTutorial && !c.logged && c.t > -0.02 && c.t < 0.25) {
          speedFactor = 0.16;
        }
        c.t += c.speed * speedFactor * effectiveDt;
        this.updateCometKinematics(c);
        if (this.screen === "playing" && c.willTransit && !c.dipTriggered && c.t >= -0.05 && c.t <= 0.12) {
          this.triggerDipForComet(c);
        }
        if (c.t > 1.05) {
          this.comets.splice(i, 1);
        }
      }
      let fluxDrop = 0;
      let dominantDipId = null;
      let peakRedshift = 0;
      for (const dip of this.dips) {
        const age = this.simTime - dip.startTime;
        const totalWindow = 0.45 + dip.egressDuration + 3.2;
        if (age >= 0 && age < 0.45 + dip.egressDuration) {
          let localDrop = 0;
          if (age < 0.45) {
            localDrop = dip.depth * Math.pow(age / 0.45, 0.62);
          } else {
            const egressT = age - 0.45;
            localDrop = dip.depth * Math.exp(-egressT / (dip.egressDuration * 0.36));
          }
          fluxDrop += localDrop;
          if (localDrop > 4e-3 && !dip.logged) {
            dominantDipId = dip.id;
          }
          if (localDrop > 3e-3) {
            peakRedshift = Math.max(peakRedshift, dip.redshiftKmS * Math.min(1, localDrop / (dip.depth * 0.55)));
          }
        }
        const comet = this.comets.find((c) => c.id === dip.cometId);
        const isTut = comet?.isTutorial;
        if (!dip.logged && !dip.expired && !isTut && age > totalWindow + 3) {
          dip.expired = true;
          if (this.selectedDipId === dip.id) {
            this.selectedDipId = null;
          }
        }
      }
      if (this.dips.length > 24) {
        this.dips = this.dips.filter((d) => this.simTime - d.startTime < this.maxCurveWindowSec + 4);
      }
      const noise = (Math.sin(this.simTime * 19.3) * 0.5 + Math.cos(this.simTime * 31.7) * 0.5) * 7e-4;
      this.currentFlux = Math.max(0.92, 1 - fluxDrop + noise);
      this.currentRedshiftKmS = Math.round(peakRedshift);
      this.sampleAccum += effectiveDt;
      if (this.sampleAccum >= 0.08) {
        this.sampleAccum = 0;
        this.lightCurve.push({
          simTime: this.simTime,
          flux: this.currentFlux,
          dipId: dominantDipId
        });
        const cutoff = this.simTime - this.maxCurveWindowSec;
        while (this.lightCurve.length > 2 && this.lightCurve[0].simTime < cutoff) {
          this.lightCurve.shift();
        }
      }
      for (let i = this.waterArcs.length - 1; i >= 0; i--) {
        const arc = this.waterArcs[i];
        arc.progress += dt * 1.15;
        if (arc.progress >= 1) {
          this.emit("water-delivered", arc);
          this.waterArcs.splice(i, 1);
        }
      }
    }
    getSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        lives: 3,
        loggedComets: this.loggedComets,
        h2oDelivered: this.h2oDelivered,
        phase: this.phase,
        paused: this.paused,
        speedMultiplier: this.speedMultiplier,
        pic1Hydration: Math.round(this.planets[0].hydration),
        pic2Hydration: Math.round(this.planets[1].hydration),
        pic2Unlocked: this.planets[1].unlocked,
        activeDipCount: this.getActiveDips().length,
        selectedDipId: this.selectedDipId,
        shepherdCharge: Math.round(this.shepherdCharge * 100) / 100,
        currentRedshiftKmS: this.currentRedshiftKmS,
        tutorialActive: this.tutorialActive,
        tutorialStepIndex: this.tutorialStepIndex,
        player: {
          x: Math.round(this.betaPicB.x * 100) / 100,
          y: Math.round(this.betaPicB.y * 100) / 100,
          activeComets: this.comets.length
        }
      };
    }
  };

  // src/scenes/ObservatoryScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var ObservatoryScene = class extends import_phaser.default.Scene {
    engine;
    onCometSelected;
    onShepherdClicked;
    bgImage;
    diskGraphics;
    backMotesGraphics;
    frontMotesGraphics;
    tailGraphics;
    fxGraphics;
    starSprite;
    starCorona;
    betaPicBSprite;
    betaPicBLabel;
    pic1Dry;
    pic1Hydrated;
    pic1Label;
    pic2Dry;
    pic2Hydrated;
    pic2Label;
    cometVisuals = /* @__PURE__ */ new Map();
    // Layout parameters computed from viewport size
    centerX = 640;
    centerY = 280;
    orbitScaleX = 480;
    orbitScaleY = 280;
    unitScale = 1;
    onResizeBound;
    constructor() {
      super({ key: "ObservatoryScene" });
    }
    init(data) {
      this.engine = data.engine;
      this.onCometSelected = data.onCometSelected;
      this.onShepherdClicked = data.onShepherdClicked;
      this.cometVisuals.clear();
    }
    preload() {
      this.load.image("space_backdrop", "assets/backgrounds/space_backdrop.png");
      this.load.image("star", "assets/sprites/beta_pictoris_star.png");
      this.load.image("beta_pic_b", "assets/sprites/beta_pictoris_b.png");
      this.load.image("rocky_dry", "assets/sprites/rocky_world_dry.png");
      this.load.image("rocky_hydrated", "assets/sprites/rocky_world_hydrated.png");
      this.load.image("comet_nucleus", "assets/sprites/exocomet_nucleus.png");
    }
    create() {
      if (!this.textures.exists("star_corona_glow")) {
        const tex = this.textures.createCanvas("star_corona_glow", 256, 256);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 126);
          grad.addColorStop(0, "rgba(255, 252, 235, 0.85)");
          grad.addColorStop(0.28, "rgba(125, 211, 252, 0.52)");
          grad.addColorStop(0.62, "rgba(56, 189, 248, 0.16)");
          grad.addColorStop(1, "rgba(56, 189, 248, 0.0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 256, 256);
          tex.refresh();
        }
      }
      this.bgImage = this.add.image(0, 0, "space_backdrop").setOrigin(0.5, 0.5).setDepth(0);
      this.diskGraphics = this.add.graphics().setDepth(2);
      this.backMotesGraphics = this.add.graphics().setDepth(4);
      this.starCorona = this.add.image(0, 0, "star_corona_glow").setOrigin(0.5, 0.5).setBlendMode(import_phaser.default.BlendModes.ADD).setDepth(9);
      this.starSprite = this.add.image(0, 0, "star").setOrigin(0.5, 0.5).setDepth(10);
      this.pic1Dry = this.add.image(0, 0, "rocky_dry").setOrigin(0.5, 0.5).setDepth(12);
      this.pic1Hydrated = this.add.image(0, 0, "rocky_hydrated").setOrigin(0.5, 0.5).setDepth(13).setAlpha(0);
      this.pic1Label = this.add.text(0, 0, "Pic-1", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#bae6fd",
        stroke: "#040916",
        strokeThickness: 3
      }).setOrigin(0.5, 0).setDepth(22);
      this.pic2Dry = this.add.image(0, 0, "rocky_dry").setOrigin(0.5, 0.5).setDepth(12).setVisible(false);
      this.pic2Hydrated = this.add.image(0, 0, "rocky_hydrated").setOrigin(0.5, 0.5).setDepth(13).setAlpha(0).setVisible(false);
      this.pic2Label = this.add.text(0, 0, "Pic-2", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#a7f3d0",
        stroke: "#040916",
        strokeThickness: 3
      }).setOrigin(0.5, 0).setDepth(22).setVisible(false);
      this.betaPicBSprite = this.add.image(0, 0, "beta_pic_b").setOrigin(0.5, 0.5).setDepth(15);
      this.betaPicBLabel = this.add.text(0, 0, "Beta Pic b", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#fde68a",
        stroke: "#040916",
        strokeThickness: 3
      }).setOrigin(0.5, 0).setDepth(22);
      this.frontMotesGraphics = this.add.graphics().setDepth(16);
      this.tailGraphics = this.add.graphics().setDepth(17);
      this.fxGraphics = this.add.graphics().setDepth(24);
      this.input.on("pointerdown", (pointer) => {
        if (this.engine.screen !== "playing") return;
        this.handleWorldClick(pointer.x, pointer.y);
      });
      this.layoutScene(this.scale.width, this.scale.height);
      this.onResizeBound = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
          this.onResizeBound = void 0;
        }
        for (const vis of this.cometVisuals.values()) {
          vis.container.destroy(true);
        }
        this.cometVisuals.clear();
      });
    }
    layoutScene(width, height) {
      const w = Math.max(width, 320);
      const h = Math.max(height, 320);
      const bgTex = this.textures.get("space_backdrop").getSourceImage();
      const bgW = bgTex ? bgTex.width : 2048;
      const bgH = bgTex ? bgTex.height : 1024;
      const coverScale = Math.max(w / bgW, h / bgH);
      this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(coverScale);
      const isNarrow = w < 820;
      this.centerX = w * 0.5;
      this.centerY = isNarrow ? h * 0.36 : h * 0.41;
      this.orbitScaleX = Math.min(w * 0.45, 580);
      this.orbitScaleY = Math.min(h * 0.28, 220);
      this.unitScale = Math.max(0.58, Math.min(1.12, Math.min(w / 1180, h / 680)));
      this.starSprite.setPosition(this.centerX, this.centerY).setScale(0.28 * this.unitScale);
      const bScale = 0.22 * this.unitScale;
      this.betaPicBSprite.setScale(bScale);
      const p1Scale = 0.135 * this.unitScale;
      this.pic1Dry.setScale(p1Scale);
      this.pic1Hydrated.setScale(p1Scale);
      const p2Scale = 0.145 * this.unitScale;
      this.pic2Dry.setScale(p2Scale);
      this.pic2Hydrated.setScale(p2Scale);
      this.drawDebrisDiskBackdrop();
    }
    toScreen(nx, ny) {
      return {
        sx: this.centerX + nx * this.orbitScaleX,
        sy: this.centerY + ny * this.orbitScaleY
      };
    }
    drawDebrisDiskBackdrop() {
      const g = this.diskGraphics;
      g.clear();
      const rxOuter = this.orbitScaleX * 1.04;
      const ryOuter = this.orbitScaleY * 0.24;
      g.fillStyle(3718648, 0.055);
      g.fillEllipse(this.centerX, this.centerY, rxOuter * 2.05, ryOuter * 2.5);
      g.fillStyle(8246268, 0.075);
      g.fillEllipse(this.centerX, this.centerY, rxOuter * 1.78, ryOuter * 1.45);
      g.fillStyle(16760412, 0.05);
      g.fillEllipse(this.centerX, this.centerY, rxOuter * 0.92, ryOuter * 0.78);
      g.lineStyle(1, 6219519, 0.16);
      g.strokeEllipse(
        this.centerX,
        this.centerY,
        this.engine.planets[0].semiMajorAu * this.orbitScaleX * 2,
        this.engine.planets[0].inclinationY * this.orbitScaleY * 2
      );
      if (this.engine.planets[1].unlocked) {
        g.lineStyle(1, 3462041, 0.16);
        g.strokeEllipse(
          this.centerX,
          this.centerY,
          this.engine.planets[1].semiMajorAu * this.orbitScaleX * 2,
          this.engine.planets[1].inclinationY * this.orbitScaleY * 2
        );
      }
      g.lineStyle(1.2, 16760412, 0.2);
      g.strokeEllipse(
        this.centerX,
        this.centerY,
        this.engine.betaPicB.semiMajorX * this.orbitScaleX * 2,
        this.engine.betaPicB.tiltY * this.orbitScaleY * 2
      );
    }
    handleWorldClick(px, py) {
      let bestCometId = null;
      let bestDist = 48;
      for (const c of this.engine.comets) {
        const pos = this.toScreen(c.x, c.y);
        const d = import_phaser.default.Math.Distance.Between(px, py, pos.sx, pos.sy);
        const priorityBias = c.dipTriggered && !c.logged ? -12 : 0;
        if (d + priorityBias < bestDist) {
          bestDist = d + priorityBias;
          bestCometId = c.id;
        }
      }
      if (bestCometId) {
        this.onCometSelected(bestCometId);
        return;
      }
      const bPos = this.toScreen(this.engine.betaPicB.x, this.engine.betaPicB.y);
      const bDist = import_phaser.default.Math.Distance.Between(px, py, bPos.sx, bPos.sy);
      if (bDist <= 46) {
        this.onShepherdClicked();
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.engine.step(dt);
      this.renderSystem();
    }
    renderSystem() {
      const simT = this.engine.simTime;
      if (this.engine.planets[1].unlocked && !this.pic2Dry.visible) {
        this.pic2Dry.setVisible(true);
        this.pic2Hydrated.setVisible(true);
        this.pic2Label.setVisible(true);
        this.drawDebrisDiskBackdrop();
      }
      const pulse = 1 + Math.sin(simT * 2.4) * 0.055;
      this.starCorona.setPosition(this.centerX, this.centerY).setScale(0.95 * this.unitScale * pulse);
      this.starSprite.rotation = simT * 0.04;
      const backG = this.backMotesGraphics;
      const frontG = this.frontMotesGraphics;
      backG.clear();
      frontG.clear();
      for (const m of this.engine.debrisMotes) {
        const nx = Math.cos(m.angle) * m.radiusX;
        const ny = Math.sin(m.angle) * m.tiltY;
        const nz = Math.sin(m.angle);
        const { sx, sy } = this.toScreen(nx, ny);
        const targetG = nz >= 0 ? frontG : backG;
        targetG.fillStyle(m.tint, m.alpha * (nz >= 0 ? 1 : 0.55));
        targetG.fillCircle(sx, sy, m.size * this.unitScale);
      }
      const b = this.engine.betaPicB;
      const bPos = this.toScreen(b.x, b.y);
      const bDepth = b.z >= 0 ? 15 : 6;
      const bDepthScale = (0.21 + b.z * 0.025) * this.unitScale;
      this.betaPicBSprite.setPosition(bPos.sx, bPos.sy).setDepth(bDepth).setScale(bDepthScale);
      this.betaPicBLabel.setPosition(bPos.sx, bPos.sy + 30 * this.unitScale);
      const p1 = this.engine.planets[0];
      const p1Pos = this.toScreen(p1.x, p1.y);
      const p1Depth = p1.z >= 0 ? 13 : 7;
      this.pic1Dry.setPosition(p1Pos.sx, p1Pos.sy).setDepth(p1Depth);
      this.pic1Hydrated.setPosition(p1Pos.sx, p1Pos.sy).setDepth(p1Depth + 0.5).setAlpha(p1.hydration / 100);
      this.pic1Label.setPosition(p1Pos.sx, p1Pos.sy + 19 * this.unitScale);
      const p2 = this.engine.planets[1];
      if (p2.unlocked) {
        const p2Pos = this.toScreen(p2.x, p2.y);
        const p2Depth = p2.z >= 0 ? 13 : 7;
        this.pic2Dry.setPosition(p2Pos.sx, p2Pos.sy).setDepth(p2Depth);
        this.pic2Hydrated.setPosition(p2Pos.sx, p2Pos.sy).setDepth(p2Depth + 0.5).setAlpha(p2.hydration / 100);
        this.pic2Label.setPosition(p2Pos.sx, p2Pos.sy + 20 * this.unitScale);
      }
      const tails = this.tailGraphics;
      const fx = this.fxGraphics;
      tails.clear();
      fx.clear();
      if (this.engine.screen === "playing" && this.engine.shepherdCharge >= 0.99) {
        const ringR = (31 + Math.sin(simT * 4) * 3) * this.unitScale;
        fx.lineStyle(1.8, 16760412, 0.55 + Math.sin(simT * 4) * 0.2);
        fx.strokeCircle(bPos.sx, bPos.sy, ringR);
      }
      for (const w of this.engine.shepherdWaves) {
        const wPos = this.toScreen(w.x, w.y);
        fx.lineStyle(2.5, 16760412, Math.max(0, w.alpha));
        fx.strokeEllipse(wPos.sx, wPos.sy, w.radius * this.orbitScaleX * 2, w.radius * this.orbitScaleY * 1.15);
      }
      if (p1.hydration > 15) {
        fx.lineStyle(1.5, 3718648, p1.hydration / 100 * 0.55);
        fx.strokeCircle(p1Pos.sx, p1Pos.sy, 21 * this.unitScale);
      }
      if (p2.unlocked && p2.hydration > 15) {
        const p2Pos = this.toScreen(p2.x, p2.y);
        fx.lineStyle(1.5, 3462041, p2.hydration / 100 * 0.55);
        fx.strokeCircle(p2Pos.sx, p2Pos.sy, 22 * this.unitScale);
      }
      const activeCometIds = /* @__PURE__ */ new Set();
      const selectedDip = this.engine.dips.find((d) => d.id === this.engine.selectedDipId);
      for (const c of this.engine.comets) {
        activeCometIds.add(c.id);
        const pos = this.toScreen(c.x, c.y);
        let vis = this.cometVisuals.get(c.id);
        if (!vis) {
          const sprite = this.add.image(0, 0, "comet_nucleus").setOrigin(0.5, 0.5);
          const label = this.add.text(0, -18, c.label, {
            fontFamily: "Space Mono, monospace",
            fontSize: "10px",
            color: "#e0f7ff",
            backgroundColor: "rgba(6, 18, 42, 0.72)",
            padding: { x: 4, y: 1 }
          }).setOrigin(0.5, 1);
          const container = this.add.container(pos.sx, pos.sy, [sprite, label]).setDepth(19);
          vis = { container, sprite, label };
          this.cometVisuals.set(c.id, vis);
        }
        const cometScale = (0.068 + c.evaporation * 0.028) * this.unitScale;
        vis.container.setPosition(pos.sx, pos.sy).setDepth(c.z >= 0 ? 19 : 8);
        vis.sprite.setScale(cometScale);
        vis.sprite.rotation += 0.025;
        vis.label.setVisible(this.engine.screen === "playing" && (c.dipTriggered || c.logged));
        vis.label.setColor(c.logged ? "#34d399" : "#7dd3fc");
        const dxStar = pos.sx - this.centerX;
        const dyStar = pos.sy - this.centerY;
        const distStar = Math.max(18, Math.hypot(dxStar, dyStar));
        const awayX = dxStar / distStar;
        const awayY = dyStar / distStar;
        const trailX = awayX * 0.55 - c.direction * 0.65;
        const trailY = awayY * 0.55 - c.tiltY * 0.5;
        const trailLen = (26 + c.evaporation * 95) * this.unitScale;
        const normT = Math.max(0.01, Math.hypot(trailX, trailY));
        const ux = trailX / normT;
        const uy = trailY / normT;
        const px = -uy;
        const py = ux;
        const tailAlpha = 0.14 + c.evaporation * 0.34;
        tails.fillStyle(3718648, tailAlpha * 0.55);
        tails.fillTriangle(
          pos.sx + px * 4,
          pos.sy + py * 4,
          pos.sx - px * 4,
          pos.sy - py * 4,
          pos.sx + ux * trailLen * 1.25,
          pos.sy + uy * trailLen * 1.25
        );
        tails.fillStyle(14743551, tailAlpha * 0.85);
        tails.fillTriangle(
          pos.sx + px * 2.2,
          pos.sy + py * 2.2,
          pos.sx - px * 2.2,
          pos.sy - py * 2.2,
          pos.sx + ux * trailLen * 0.72,
          pos.sy + uy * trailLen * 0.72
        );
        if (c.evaporation > 0.45 && c.willTransit) {
          tails.fillStyle(12616956, (c.evaporation - 0.45) * 0.45);
          tails.fillCircle(pos.sx + ux * 12, pos.sy + uy * 12, (8 + c.evaporation * 8) * this.unitScale);
        }
        if (this.engine.screen === "playing" && c.dipTriggered && !c.logged) {
          const isSelectedMatch = selectedDip?.cometId === c.id;
          const r = (isSelectedMatch ? 24 : 18) * this.unitScale + Math.sin(simT * 7) * 3;
          const color = isSelectedMatch ? 16760412 : 6219519;
          fx.lineStyle(isSelectedMatch ? 2.6 : 1.8, color, isSelectedMatch ? 0.95 : 0.72);
          fx.strokeCircle(pos.sx, pos.sy, r);
        }
      }
      for (const [id, vis] of this.cometVisuals.entries()) {
        if (!activeCometIds.has(id)) {
          vis.container.destroy(true);
          this.cometVisuals.delete(id);
        }
      }
      for (const arc of this.engine.waterArcs) {
        const target = this.engine.planets.find((p) => p.id === arc.targetPlanetId);
        if (!target) continue;
        const start = this.toScreen(arc.fromX, arc.fromY);
        const end = this.toScreen(target.x, target.y);
        const t = arc.progress;
        const ctrlX = (start.sx + end.sx) * 0.5;
        const ctrlY = Math.min(start.sy, end.sy) - 65 * this.unitScale;
        const omt = 1 - t;
        const bx = omt * omt * start.sx + 2 * omt * t * ctrlX + t * t * end.sx;
        const by = omt * omt * start.sy + 2 * omt * t * ctrlY + t * t * end.sy;
        fx.fillStyle(3718648, 0.95);
        fx.fillCircle(bx, by, 6 * this.unitScale);
        fx.fillStyle(14743551, 0.9);
        fx.fillCircle(bx, by, 3 * this.unitScale);
        for (let k = 1; k <= 3; k++) {
          const kt = Math.max(0, t - k * 0.06);
          const komt = 1 - kt;
          const kx = komt * komt * start.sx + 2 * komt * kt * ctrlX + kt * kt * end.sx;
          const ky = komt * komt * start.sy + 2 * komt * kt * ctrlY + kt * kt * end.sy;
          fx.fillStyle(8246268, 0.6 - k * 0.14);
          fx.fillCircle(kx, ky, (4.5 - k * 0.8) * this.unitScale);
        }
      }
    }
  };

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
        bgmVolume: 0.34,
        sfxVolume: 0.62,
        muteStorageKey: "exocomet_transit_lab_muted",
        defaultSfxMinGapMs: 60
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/ambient_space.mp3",
        click: "assets/audio/ui_click.wav",
        dip: "assets/audio/dip_alert.wav",
        detect: "assets/audio/detect.wav",
        water: "assets/audio/water_deliver.wav",
        shepherd: "assets/audio/shepherd_pulse.wav",
        milestone: "assets/audio/milestone.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, fadeMs: 1200 });
      }
    }
    playClick() {
      this.audio.playSfx("click", { volume: 0.55, jitter: 0.04 });
    }
    playDipAlert() {
      this.audio.playSfx("dip", { volume: 0.45, jitter: 0.05, minGapMs: 800 });
    }
    playDetect() {
      this.audio.playSfx("detect", { volume: 0.72, jitter: 0.03 });
    }
    playWaterDeliver() {
      this.audio.playSfx("water", { volume: 0.68, jitter: 0.06 });
    }
    playShepherd() {
      this.audio.playSfx("shepherd", { volume: 0.75 });
    }
    playMilestone() {
      this.audio.playSfx("milestone", { volume: 0.8 });
    }
    toggleMute() {
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };
  var observatoryAudio = new ObservatoryAudio();

  // src/ui/ObservatoryUI.ts
  var ObservatoryUI = class {
    engine;
    onStartClicked;
    // DOM Elements
    titleOverlay = document.getElementById("title-overlay");
    uiRoot = document.getElementById("ui-root");
    btnStartLab = document.getElementById("btn-start-lab");
    btnTitleGlossary = document.getElementById("btn-title-glossary");
    statLogged = document.getElementById("stat-logged");
    statH2o = document.getElementById("stat-h2o");
    statScore = document.getElementById("stat-score");
    pic1Pct = document.getElementById("pic1-pct");
    pic1Bar = document.getElementById("pic1-bar");
    meterPic2 = document.getElementById("meter-pic2");
    pic2Pct = document.getElementById("pic2-pct");
    pic2Bar = document.getElementById("pic2-bar");
    btnPause = document.getElementById("btn-pause");
    btnSpeed1 = document.getElementById("btn-speed-1");
    btnSpeed2 = document.getElementById("btn-speed-2");
    btnSpeed5 = document.getElementById("btn-speed-5");
    btnGlossary = document.getElementById("btn-glossary");
    btnToggleDock = document.getElementById("btn-toggle-dock");
    btnMute = document.getElementById("btn-mute");
    guideBanner = document.getElementById("guide-banner");
    guideStepTag = document.getElementById("guide-step-tag");
    guideBody = document.getElementById("guide-body");
    btnGuideNext = document.getElementById("btn-guide-next");
    btnGuideSkip = document.getElementById("btn-guide-skip");
    bottomDock = document.getElementById("bottom-dock");
    detectiveStatus = document.getElementById("detective-status");
    lightCurveCanvas = document.getElementById("lightcurve-canvas");
    lightCurveCtx = this.lightCurveCanvas.getContext("2d");
    dipChips = document.getElementById("dip-chips");
    spectroCanvas = document.getElementById("spectro-canvas");
    spectroCtx = this.spectroCanvas.getContext("2d");
    spectroVel = document.getElementById("spectro-vel");
    spectroCaption = document.getElementById("spectro-caption");
    shepherdStatus = document.getElementById("shepherd-status");
    btnShepherd = document.getElementById("btn-shepherd");
    toastBanner = document.getElementById("toast-banner");
    toastTimer = 0;
    // Wizard Modal
    wizardModal = document.getElementById("wizard-modal");
    wizardKicker = document.getElementById("wizard-kicker");
    wizardTitle = document.getElementById("wizard-title");
    wizardBody = document.getElementById("wizard-body");
    wizardCallout = document.getElementById("wizard-callout");
    wizardDots = document.getElementById("wizard-dots");
    btnWizardClose = document.getElementById("btn-wizard-close");
    btnWizardPrev = document.getElementById("btn-wizard-prev");
    btnWizardNext = document.getElementById("btn-wizard-next");
    activeWizard = null;
    wizardPageIndex = 0;
    // Glossary Modal & Term Popover
    glossaryModal = document.getElementById("glossary-modal");
    glossaryList = document.getElementById("glossary-list");
    btnGlossaryClose = document.getElementById("btn-glossary-close");
    termPopover = document.getElementById("term-popover");
    termPopTitle = document.getElementById("term-pop-title");
    termPopBody = document.getElementById("term-pop-body");
    termPopFact = document.getElementById("term-pop-fact");
    btnTermPopClose = document.getElementById("btn-term-pop-close");
    dockVisible = true;
    lastDipSignature = "";
    constructor(engine, onStartClicked) {
      this.engine = engine;
      this.onStartClicked = onStartClicked;
      this.buildGlossaryList();
      this.bindEvents();
      this.syncMuteLabel();
    }
    bindEvents() {
      this.btnStartLab.addEventListener("click", () => {
        observatoryAudio.unlockAndStartBgm();
        observatoryAudio.playClick();
        this.onStartClicked();
      });
      this.btnTitleGlossary.addEventListener("click", () => {
        observatoryAudio.unlockAndStartBgm();
        observatoryAudio.playClick();
        this.openGlossary();
      });
      this.btnPause.addEventListener("click", () => {
        observatoryAudio.playClick();
        this.engine.setPaused(!this.engine.paused);
      });
      this.btnSpeed1.addEventListener("click", () => {
        observatoryAudio.playClick();
        this.engine.setSpeed(1);
      });
      this.btnSpeed2.addEventListener("click", () => {
        observatoryAudio.playClick();
        this.engine.setSpeed(2);
      });
      this.btnSpeed5.addEventListener("click", () => {
        observatoryAudio.playClick();
        this.engine.setSpeed(5);
      });
      this.btnGlossary.addEventListener("click", () => {
        observatoryAudio.playClick();
        this.openGlossary();
      });
      this.btnToggleDock.addEventListener("click", () => {
        observatoryAudio.playClick();
        this.dockVisible = !this.dockVisible;
        this.bottomDock.classList.toggle("hidden", !this.dockVisible);
        this.btnToggleDock.classList.toggle("active", !this.dockVisible);
      });
      this.btnMute.addEventListener("click", () => {
        observatoryAudio.unlockAndStartBgm();
        observatoryAudio.toggleMute();
        this.syncMuteLabel();
      });
      this.btnGuideNext.addEventListener("click", () => {
        observatoryAudio.playClick();
        this.engine.advanceTutorialStep();
      });
      this.btnGuideSkip.addEventListener("click", () => {
        observatoryAudio.playClick();
        this.engine.skipTutorial();
      });
      this.btnShepherd.addEventListener("click", () => {
        if (this.engine.triggerShepherdPulse()) {
          observatoryAudio.playShepherd();
        }
      });
      this.lightCurveCanvas.addEventListener("click", () => {
        const active = this.engine.getActiveDips();
        if (active.length > 0) {
          observatoryAudio.playClick();
          this.engine.selectDip(active[0].id);
        }
      });
      this.btnWizardClose.addEventListener("click", () => {
        observatoryAudio.playClick();
        this.closeWizard();
      });
      this.btnWizardPrev.addEventListener("click", () => {
        observatoryAudio.playClick();
        if (this.wizardPageIndex > 0) {
          this.wizardPageIndex--;
          this.renderWizardPage();
        }
      });
      this.btnWizardNext.addEventListener("click", () => {
        observatoryAudio.playClick();
        if (!this.activeWizard) return;
        if (this.wizardPageIndex < this.activeWizard.pages.length - 1) {
          this.wizardPageIndex++;
          this.renderWizardPage();
        } else {
          this.closeWizard();
        }
      });
      this.btnGlossaryClose.addEventListener("click", () => {
        observatoryAudio.playClick();
        this.glossaryModal.classList.add("hidden");
      });
      this.btnTermPopClose.addEventListener("click", () => {
        observatoryAudio.playClick();
        this.termPopover.classList.add("hidden");
      });
      document.addEventListener("click", (ev) => {
        const target = ev.target;
        const vocabEl = target?.closest?.(".vocab-term");
        if (vocabEl) {
          ev.stopPropagation();
          const termId = vocabEl.dataset.term;
          if (termId && GLOSSARY_TERMS[termId]) {
            observatoryAudio.playClick();
            this.showTermPopover(termId);
          }
        }
      });
      this.engine.on("state-change", () => this.syncHUD());
      this.engine.on("tutorial-change", () => this.syncTutorialBanner());
      this.engine.on("toast", (msg) => this.showToast(msg));
      this.engine.on("dip-started", () => observatoryAudio.playDipAlert());
      this.engine.on("comet-logged", () => observatoryAudio.playDetect());
      this.engine.on("water-delivered", () => observatoryAudio.playWaterDeliver());
      this.engine.on("wizard-trigger", (wizardId) => {
        observatoryAudio.playMilestone();
        this.openWizard(wizardId);
      });
    }
    buildGlossaryList() {
      this.glossaryList.innerHTML = "";
      for (const entry of Object.values(GLOSSARY_TERMS)) {
        const card = document.createElement("div");
        card.className = "glossary-item";
        card.dataset.termId = entry.id;
        card.innerHTML = `
        <div class="glossary-term-name">${entry.term}</div>
        <div class="glossary-plain">${entry.plain}</div>
        <div class="glossary-fact">Real Science: ${entry.realScience}</div>
      `;
        this.glossaryList.appendChild(card);
      }
    }
    openGlossary(highlightTermId) {
      this.termPopover.classList.add("hidden");
      this.glossaryModal.classList.remove("hidden");
      const items = this.glossaryList.querySelectorAll(".glossary-item");
      items.forEach((el) => {
        const h = el.dataset.termId === highlightTermId;
        el.classList.toggle("highlight", h);
        if (h) el.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }
    showTermPopover(termId) {
      const entry = GLOSSARY_TERMS[termId];
      if (!entry) return;
      this.termPopTitle.textContent = entry.term;
      this.termPopBody.textContent = entry.plain;
      this.termPopFact.textContent = `Real Science: ${entry.realScience}`;
      this.termPopover.classList.remove("hidden");
    }
    openWizard(wizardId) {
      const cfg = PHASE_WIZARDS[wizardId];
      if (!cfg) return;
      this.activeWizard = cfg;
      this.wizardPageIndex = 0;
      this.engine.setPaused(true);
      this.wizardKicker.textContent = cfg.kicker;
      this.wizardTitle.textContent = cfg.title;
      this.renderWizardPage();
      this.wizardModal.classList.remove("hidden");
    }
    renderWizardPage() {
      if (!this.activeWizard) return;
      const page = this.activeWizard.pages[this.wizardPageIndex];
      this.wizardBody.innerHTML = `<strong style="color:var(--accent-cyan);display:block;margin-bottom:5px;">${page.heading}</strong>${page.bodyHtml}`;
      this.wizardCallout.innerHTML = page.calloutHtml;
      this.wizardDots.innerHTML = "";
      this.activeWizard.pages.forEach((_, idx) => {
        const dot = document.createElement("span");
        dot.className = "step-dot" + (idx === this.wizardPageIndex ? " active" : "");
        this.wizardDots.appendChild(dot);
      });
      this.btnWizardPrev.disabled = this.wizardPageIndex === 0;
      const isLast = this.wizardPageIndex === this.activeWizard.pages.length - 1;
      this.btnWizardNext.textContent = isLast ? "Continue Observing" : "Next";
    }
    closeWizard() {
      this.wizardModal.classList.add("hidden");
      this.activeWizard = null;
      this.engine.setPaused(false);
    }
    showGameHUD() {
      this.titleOverlay.classList.add("hidden");
      this.uiRoot.classList.remove("hidden");
      this.syncHUD();
      this.syncTutorialBanner();
    }
    syncMuteLabel() {
      this.btnMute.textContent = observatoryAudio.isMuted() ? "Sound: Off" : "Sound: On";
    }
    showToast(message) {
      this.toastBanner.textContent = message;
      this.toastBanner.classList.add("show");
      window.clearTimeout(this.toastTimer);
      this.toastTimer = window.setTimeout(() => {
        this.toastBanner.classList.remove("show");
      }, 3400);
    }
    syncTutorialBanner() {
      if (!this.engine.tutorialActive || this.engine.screen !== "playing") {
        this.guideBanner.classList.add("hidden");
        return;
      }
      const step = TUTORIAL_STEPS[this.engine.tutorialStepIndex];
      if (!step) {
        this.guideBanner.classList.add("hidden");
        return;
      }
      this.guideBanner.classList.remove("hidden");
      this.guideStepTag.textContent = `GUIDED LAB \u2022 STEP ${step.stepNum} OF ${step.totalSteps}`;
      this.guideBody.innerHTML = step.bodyHtml;
      this.btnGuideNext.classList.toggle("hidden", step.requiresAction);
    }
    syncHUD() {
      const snap = this.engine.getSnapshot();
      this.statLogged.textContent = String(snap.loggedComets);
      this.statH2o.textContent = `${snap.h2oDelivered} u`;
      this.statScore.textContent = String(snap.score);
      this.pic1Pct.textContent = `${snap.pic1Hydration}%`;
      this.pic1Bar.style.width = `${snap.pic1Hydration}%`;
      this.pic1Bar.classList.toggle("done", snap.pic1Hydration >= 100);
      this.meterPic2.classList.toggle("hidden", !snap.pic2Unlocked);
      if (snap.pic2Unlocked) {
        this.pic2Pct.textContent = `${snap.pic2Hydration}%`;
        this.pic2Bar.style.width = `${snap.pic2Hydration}%`;
        this.pic2Bar.classList.toggle("done", snap.pic2Hydration >= 100);
      }
      this.btnPause.textContent = snap.paused ? "Resume" : "Pause";
      this.btnPause.classList.toggle("active", snap.paused);
      this.btnSpeed1.classList.toggle("active", snap.speedMultiplier === 1);
      this.btnSpeed2.classList.toggle("active", snap.speedMultiplier === 2);
      this.btnSpeed5.classList.toggle("active", snap.speedMultiplier === 5);
      const ready = snap.shepherdCharge >= 0.99;
      this.btnShepherd.disabled = !ready;
      this.shepherdStatus.textContent = ready ? "Gravity shepherd ready" : `Recharging resonance (${Math.round(snap.shepherdCharge * 100)}%)`;
    }
    /** Called every animation frame to draw crisp live Light Curve & Spectrograph canvases */
    renderInstruments() {
      if (this.engine.screen !== "playing" || !this.dockVisible) return;
      this.syncHUD();
      this.renderDipChips();
      this.drawLightCurve();
      this.drawSpectrograph();
    }
    renderDipChips() {
      const active = this.engine.getActiveDips();
      const sig = active.map((d) => `${d.id}:${this.engine.selectedDipId === d.id ? "1" : "0"}`).join("|");
      if (sig === this.lastDipSignature) return;
      this.lastDipSignature = sig;
      this.dipChips.innerHTML = "";
      if (active.length === 0) {
        const hint = document.createElement("span");
        hint.className = "dock-subtitle";
        hint.textContent = "Scanning starlight... trigger Shepherd Pulse or wait for an exocomet transit.";
        this.dipChips.appendChild(hint);
        return;
      }
      for (const dip of active) {
        const btn = document.createElement("button");
        btn.type = "button";
        const isSelected = this.engine.selectedDipId === dip.id;
        btn.className = "dip-chip" + (isSelected ? " selected" : "");
        btn.textContent = isSelected ? `${dip.label} LOCKED \u2014 Click Comet!` : `Shark-Fin Dip: ${dip.label} (+${dip.redshiftKmS} km/s)`;
        btn.addEventListener("click", () => {
          observatoryAudio.playClick();
          this.engine.selectDip(dip.id);
        });
        this.dipChips.appendChild(btn);
      }
    }
    drawLightCurve() {
      const canvas = this.lightCurveCanvas;
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.floor(rect.width * dpr);
      const h = Math.floor(rect.height * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const ctx = this.lightCurveCtx;
      ctx.save();
      ctx.scale(dpr, dpr);
      const cw = rect.width;
      const ch = rect.height;
      ctx.clearRect(0, 0, cw, ch);
      ctx.strokeStyle = "rgba(94, 230, 255, 0.1)";
      ctx.lineWidth = 1;
      for (let i = 1; i <= 3; i++) {
        const y = ch / 4 * i;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(cw, y);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(166, 196, 224, 0.65)";
      ctx.font = '10px "Space Mono", monospace';
      ctx.fillText("100%", 6, 18);
      ctx.fillText("97%", 6, ch * 0.56);
      ctx.fillText("94%", 6, ch - 6);
      const samples = this.engine.lightCurve;
      if (samples.length < 2) {
        ctx.restore();
        return;
      }
      const maxT = this.engine.simTime;
      const minT = maxT - this.engine.maxCurveWindowSec;
      const mapX = (t) => 38 + (t - minT) / this.engine.maxCurveWindowSec * (cw - 46);
      const mapY = (flux) => {
        const norm = (1.005 - flux) / 0.07;
        return 10 + Math.max(0, Math.min(1, norm)) * (ch - 20);
      };
      const baseY = mapY(1);
      ctx.strokeStyle = "rgba(94, 230, 255, 0.25)";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(38, baseY);
      ctx.lineTo(cw - 8, baseY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(mapX(samples[0].simTime), baseY);
      for (const s of samples) {
        ctx.lineTo(mapX(s.simTime), mapY(s.flux));
      }
      ctx.lineTo(mapX(samples[samples.length - 1].simTime), baseY);
      ctx.closePath();
      ctx.fillStyle = "rgba(56, 189, 248, 0.16)";
      ctx.fill();
      ctx.beginPath();
      for (let i = 0; i < samples.length; i++) {
        const sx = mapX(samples[i].simTime);
        const sy = mapY(samples[i].flux);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.strokeStyle = "#5ee6ff";
      ctx.lineWidth = 2.2;
      ctx.stroke();
      for (const dip of this.engine.dips) {
        if (dip.startTime < minT - 2) continue;
        const peakX = mapX(dip.startTime + 0.45);
        const peakY = mapY(1 - dip.depth);
        if (peakX < 38 || peakX > cw - 8) continue;
        const isSelected = this.engine.selectedDipId === dip.id;
        ctx.fillStyle = dip.logged ? "#34d399" : isSelected ? "#ffbe5c" : "#5ee6ff";
        ctx.beginPath();
        ctx.arc(peakX, peakY, isSelected ? 5.5 : 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = 'bold 10px "Space Mono", monospace';
        ctx.fillText(dip.label, Math.min(cw - 48, peakX - 14), Math.max(12, peakY - 8));
      }
      const pct = (this.engine.currentFlux * 100).toFixed(2);
      const activeCount = this.engine.getActiveDips().length;
      if (this.engine.selectedDipId) {
        this.detectiveStatus.textContent = "Dip locked! Click the highlighted diving exocomet above.";
        this.detectiveStatus.style.color = "#ffbe5c";
      } else if (activeCount > 0) {
        this.detectiveStatus.textContent = `Shark-fin dip detected! Flux: ${pct}% \u2014 Click dip to lock`;
        this.detectiveStatus.style.color = "#5ee6ff";
      } else {
        this.detectiveStatus.textContent = `Beta Pictoris Flux: ${pct}% (Baseline 100%)`;
        this.detectiveStatus.style.color = "#a6c4e0";
      }
      ctx.restore();
    }
    drawSpectrograph() {
      const canvas = this.spectroCanvas;
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.floor(rect.width * dpr);
      const h = Math.floor(rect.height * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const ctx = this.spectroCtx;
      ctx.save();
      ctx.scale(dpr, dpr);
      const cw = rect.width;
      const ch = rect.height;
      const grad = ctx.createLinearGradient(0, 0, cw, 0);
      grad.addColorStop(0, "rgba(99, 102, 241, 0.25)");
      grad.addColorStop(0.45, "rgba(139, 92, 246, 0.28)");
      grad.addColorStop(0.8, "rgba(236, 72, 153, 0.22)");
      grad.addColorStop(1, "rgba(244, 63, 94, 0.28)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, cw, ch);
      const restX = cw * 0.34;
      ctx.strokeStyle = "rgba(224, 242, 254, 0.5)";
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(restX, 4);
      ctx.lineTo(restX, ch - 4);
      ctx.stroke();
      ctx.setLineDash([]);
      const vel = this.engine.currentRedshiftKmS;
      const shiftPx = vel / 100 * (cw * 0.48);
      const dipCenterX = restX + shiftPx;
      const dipStrength = vel > 2 ? Math.min(1, vel / 55) : 0;
      ctx.beginPath();
      for (let x = 0; x <= cw; x += 2) {
        const stellarDip = 0.28 * Math.exp(-Math.pow((x - restX) / 5.5, 2));
        const cometDip = dipStrength * 0.62 * Math.exp(-Math.pow((x - dipCenterX) / 11, 2));
        const y = 10 + (stellarDip + cometDip) * (ch - 18);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = vel > 2 ? "#e879f9" : "#93c5fd";
      ctx.lineWidth = 2;
      ctx.stroke();
      if (vel > 4) {
        ctx.strokeStyle = "#fb7185";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(restX + 4, ch * 0.35);
        ctx.lineTo(dipCenterX - 3, ch * 0.35);
        ctx.stroke();
      }
      this.spectroVel.textContent = `+${vel} km/s`;
      this.spectroCaption.textContent = vel > 4 ? "Ca II diving into star (Redshift!)" : "Baseline Ca II (No diving gas)";
      ctx.restore();
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestScore: 0,
    totalLoggedLifetime: 0,
    tutorialCompleted: false
  };
  async function bootstrap() {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    } catch {
    }
    let saved = structuredClone(DEFAULT_SAVE);
    try {
      const loaded = await loadState("exocomet_lab_records", DEFAULT_SAVE);
      if (loaded && typeof loaded === "object") {
        saved = {
          ...DEFAULT_SAVE,
          ...loaded,
          bestScore: Number.isFinite(loaded.bestScore) ? loaded.bestScore : 0,
          totalLoggedLifetime: Number.isFinite(loaded.totalLoggedLifetime) ? loaded.totalLoggedLifetime : 0
        };
      }
    } catch {
    }
    const engine = new OrbitalEngine();
    observatoryAudio.init().catch(() => {
    });
    const startLab = () => {
      observatoryAudio.unlockAndStartBgm();
      engine.startNewObservation(false);
      ui.showGameHUD();
    };
    const ui = new ObservatoryUI(engine, startLab);
    const phaserConfig = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#040916",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [ObservatoryScene]
    };
    const phaserGame = new import_phaser2.default.Game(phaserConfig);
    phaserGame.scene.start("ObservatoryScene", {
      engine,
      onCometSelected: (cometId) => {
        engine.handleCometClick(cometId);
      },
      onShepherdClicked: () => {
        if (engine.triggerShepherdPulse()) {
          observatoryAudio.playShepherd();
        }
      }
    });
    phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    const renderLoop = () => {
      ui.renderInstruments();
      requestAnimationFrame(renderLoop);
    };
    requestAnimationFrame(renderLoop);
    engine.on("comet-logged", () => {
      saved.totalLoggedLifetime += 1;
      saved.bestScore = Math.max(saved.bestScore, engine.score);
      saveState("exocomet_lab_records", saved).catch(() => {
      });
    });
    registerAutoSave(
      () => ({
        exocomet_lab_records: {
          ...saved,
          bestScore: Math.max(saved.bestScore, engine.score),
          tutorialCompleted: saved.tutorialCompleted || engine.tutorialCompleted
        }
      }),
      { intervalMs: 12e3 }
    );
    window.addEventListener("keydown", (e) => {
      if (engine.screen !== "playing") return;
      if (e.code === "Space") {
        e.preventDefault();
        if (engine.selectedDipId) {
          engine.matchSelectedDipDirect();
        } else {
          engine.selectFirstActiveDip();
        }
      } else if (e.key === "p" || e.key === "P") {
        engine.setPaused(!engine.paused);
      } else if (e.key === "1") {
        engine.setSpeed(1);
      } else if (e.key === "2") {
        engine.setSpeed(2);
      } else if (e.key === "3" || e.key === "5") {
        engine.setSpeed(5);
      } else if (e.key === "s" || e.key === "S") {
        if (engine.triggerShepherdPulse()) {
          observatoryAudio.playShepherd();
        }
      } else if (e.key === "g" || e.key === "G") {
        ui.openGlossary();
      }
    });
    window.game = {
      get state() {
        return engine.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.016));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          engine.step(dt);
        }
        const scene = phaserGame.scene.getScene("ObservatoryScene");
        scene?.renderSystem();
        ui.renderInstruments();
      },
      pause() {
        engine.setPaused(true);
      },
      resume() {
        engine.setPaused(false);
      },
      startLab,
      triggerShepherd() {
        engine.triggerShepherdPulse();
      },
      selectFirstDip() {
        return engine.selectFirstActiveDip();
      },
      matchSelectedDip() {
        return engine.matchSelectedDipDirect();
      }
    };
  }
  bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXo0ZXNJRi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL2RhdGEvZWR1Y2F0aW9uLnRzIiwgIi4uL3NyYy9zaW11bGF0aW9uL09yYml0YWxFbmdpbmUudHMiLCAiLi4vc3JjL3NjZW5lcy9PYnNlcnZhdG9yeVNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy91aS9PYnNlcnZhdG9yeVVJLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgT3JiaXRhbEVuZ2luZSB9IGZyb20gJy4vc2ltdWxhdGlvbi9PcmJpdGFsRW5naW5lJztcbmltcG9ydCB7IE9ic2VydmF0b3J5U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9PYnNlcnZhdG9yeVNjZW5lJztcbmltcG9ydCB7IE9ic2VydmF0b3J5VUkgfSBmcm9tICcuL3VpL09ic2VydmF0b3J5VUknO1xuaW1wb3J0IHsgb2JzZXJ2YXRvcnlBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBiZXN0U2NvcmU6IDAsXG4gIHRvdGFsTG9nZ2VkTGlmZXRpbWU6IDAsXG4gIHR1dG9yaWFsQ29tcGxldGVkOiBmYWxzZSxcbn07XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBicmllZmx5IGZvciBvZmZsaW5lIE9GTCBmb250cyBzbyBDYW52YXMgdGV4dCByZW5kZXJzIGNyaXNwbHlcbiAgdHJ5IHtcbiAgICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA2MDApKSxcbiAgICBdKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gQ29udGludWUgZXZlbiBpZiBmb250cyBBUEkgaXMgdW5hdmFpbGFibGVcbiAgfVxuXG4gIC8vIExvYWQgcGVyc2lzdGVkIGxpZmV0aW1lIHJlY29yZHMgc2FmZWx5XG4gIGxldCBzYXZlZCA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICB0cnkge1xuICAgIGNvbnN0IGxvYWRlZCA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlRGF0YT4oJ2V4b2NvbWV0X2xhYl9yZWNvcmRzJywgREVGQVVMVF9TQVZFKTtcbiAgICBpZiAobG9hZGVkICYmIHR5cGVvZiBsb2FkZWQgPT09ICdvYmplY3QnKSB7XG4gICAgICBzYXZlZCA9IHtcbiAgICAgICAgLi4uREVGQVVMVF9TQVZFLFxuICAgICAgICAuLi5sb2FkZWQsXG4gICAgICAgIGJlc3RTY29yZTogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC5iZXN0U2NvcmUpID8gbG9hZGVkLmJlc3RTY29yZSA6IDAsXG4gICAgICAgIHRvdGFsTG9nZ2VkTGlmZXRpbWU6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQudG90YWxMb2dnZWRMaWZldGltZSlcbiAgICAgICAgICA/IGxvYWRlZC50b3RhbExvZ2dlZExpZmV0aW1lXG4gICAgICAgICAgOiAwLFxuICAgICAgfTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIEZhbGxiYWNrIHRvIGRlZmF1bHRzXG4gIH1cblxuICBjb25zdCBlbmdpbmUgPSBuZXcgT3JiaXRhbEVuZ2luZSgpO1xuICBvYnNlcnZhdG9yeUF1ZGlvLmluaXQoKS5jYXRjaCgoKSA9PiB7fSk7XG5cbiAgY29uc3Qgc3RhcnRMYWIgPSAoKTogdm9pZCA9PiB7XG4gICAgb2JzZXJ2YXRvcnlBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGVuZ2luZS5zdGFydE5ld09ic2VydmF0aW9uKGZhbHNlKTtcbiAgICB1aS5zaG93R2FtZUhVRCgpO1xuICB9O1xuXG4gIGNvbnN0IHVpID0gbmV3IE9ic2VydmF0b3J5VUkoZW5naW5lLCBzdGFydExhYik7XG5cbiAgY29uc3QgcGhhc2VyQ29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzA0MDkxNicsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW09ic2VydmF0b3J5U2NlbmVdLFxuICB9O1xuXG4gIGNvbnN0IHBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUocGhhc2VyQ29uZmlnKTtcbiAgcGhhc2VyR2FtZS5zY2VuZS5zdGFydCgnT2JzZXJ2YXRvcnlTY2VuZScsIHtcbiAgICBlbmdpbmUsXG4gICAgb25Db21ldFNlbGVjdGVkOiAoY29tZXRJZDogc3RyaW5nKSA9PiB7XG4gICAgICBlbmdpbmUuaGFuZGxlQ29tZXRDbGljayhjb21ldElkKTtcbiAgICB9LFxuICAgIG9uU2hlcGhlcmRDbGlja2VkOiAoKSA9PiB7XG4gICAgICBpZiAoZW5naW5lLnRyaWdnZXJTaGVwaGVyZFB1bHNlKCkpIHtcbiAgICAgICAgb2JzZXJ2YXRvcnlBdWRpby5wbGF5U2hlcGhlcmQoKTtcbiAgICAgIH1cbiAgICB9LFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgcGhhc2VyR2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgLy8gUmVuZGVyIGxpdmUgSFVEIGluc3RydW1lbnRzIHN5bmNocm9uaXplZCB3aXRoIGFuaW1hdGlvbiBmcmFtZXNcbiAgY29uc3QgcmVuZGVyTG9vcCA9ICgpOiB2b2lkID0+IHtcbiAgICB1aS5yZW5kZXJJbnN0cnVtZW50cygpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZShyZW5kZXJMb29wKTtcbiAgfTtcbiAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHJlbmRlckxvb3ApO1xuXG4gIC8vIFBlcnNpc3QgbGlmZXRpbWUgcmVjb3JkcyBvbiBkaXNjcmV0ZSBtaWxlc3RvbmVzICsgYXV0by1zYXZlXG4gIGVuZ2luZS5vbignY29tZXQtbG9nZ2VkJywgKCkgPT4ge1xuICAgIHNhdmVkLnRvdGFsTG9nZ2VkTGlmZXRpbWUgKz0gMTtcbiAgICBzYXZlZC5iZXN0U2NvcmUgPSBNYXRoLm1heChzYXZlZC5iZXN0U2NvcmUsIGVuZ2luZS5zY29yZSk7XG4gICAgc2F2ZVN0YXRlKCdleG9jb21ldF9sYWJfcmVjb3JkcycsIHNhdmVkKS5jYXRjaCgoKSA9PiB7fSk7XG4gIH0pO1xuXG4gIHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgKCkgPT4gKHtcbiAgICAgIGV4b2NvbWV0X2xhYl9yZWNvcmRzOiB7XG4gICAgICAgIC4uLnNhdmVkLFxuICAgICAgICBiZXN0U2NvcmU6IE1hdGgubWF4KHNhdmVkLmJlc3RTY29yZSwgZW5naW5lLnNjb3JlKSxcbiAgICAgICAgdHV0b3JpYWxDb21wbGV0ZWQ6IHNhdmVkLnR1dG9yaWFsQ29tcGxldGVkIHx8IGVuZ2luZS50dXRvcmlhbENvbXBsZXRlZCxcbiAgICAgIH0sXG4gICAgfSksXG4gICAgeyBpbnRlcnZhbE1zOiAxMjAwMCB9LFxuICApO1xuXG4gIC8vIEtleWJvYXJkIHNob3J0Y3V0cyBmb3IgZGVza3RvcCBhY2Nlc3NpYmlsaXR5XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICBpZiAoZW5naW5lLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgaWYgKGVuZ2luZS5zZWxlY3RlZERpcElkKSB7XG4gICAgICAgIGVuZ2luZS5tYXRjaFNlbGVjdGVkRGlwRGlyZWN0KCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBlbmdpbmUuc2VsZWN0Rmlyc3RBY3RpdmVEaXAoKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAncCcgfHwgZS5rZXkgPT09ICdQJykge1xuICAgICAgZW5naW5lLnNldFBhdXNlZCghZW5naW5lLnBhdXNlZCk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzEnKSB7XG4gICAgICBlbmdpbmUuc2V0U3BlZWQoMSk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzInKSB7XG4gICAgICBlbmdpbmUuc2V0U3BlZWQoMik7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzMnIHx8IGUua2V5ID09PSAnNScpIHtcbiAgICAgIGVuZ2luZS5zZXRTcGVlZCg1KTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAncycgfHwgZS5rZXkgPT09ICdTJykge1xuICAgICAgaWYgKGVuZ2luZS50cmlnZ2VyU2hlcGhlcmRQdWxzZSgpKSB7XG4gICAgICAgIG9ic2VydmF0b3J5QXVkaW8ucGxheVNoZXBoZXJkKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ2cnIHx8IGUua2V5ID09PSAnRycpIHtcbiAgICAgIHVpLm9wZW5HbG9zc2FyeSgpO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciB0ZXN0aW5nICYgaW5zcGVjdGlvblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gZW5naW5lLmdldFNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gMC4wMTYpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIGVuZ2luZS5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNjZW5lID0gcGhhc2VyR2FtZS5zY2VuZS5nZXRTY2VuZSgnT2JzZXJ2YXRvcnlTY2VuZScpIGFzIE9ic2VydmF0b3J5U2NlbmUgfCB1bmRlZmluZWQ7XG4gICAgICBzY2VuZT8ucmVuZGVyU3lzdGVtKCk7XG4gICAgICB1aS5yZW5kZXJJbnN0cnVtZW50cygpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBlbmdpbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgZW5naW5lLnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSxcbiAgICBzdGFydExhYixcbiAgICB0cmlnZ2VyU2hlcGhlcmQoKSB7XG4gICAgICBlbmdpbmUudHJpZ2dlclNoZXBoZXJkUHVsc2UoKTtcbiAgICB9LFxuICAgIHNlbGVjdEZpcnN0RGlwKCkge1xuICAgICAgcmV0dXJuIGVuZ2luZS5zZWxlY3RGaXJzdEFjdGl2ZURpcCgpO1xuICAgIH0sXG4gICAgbWF0Y2hTZWxlY3RlZERpcCgpIHtcbiAgICAgIHJldHVybiBlbmdpbmUubWF0Y2hTZWxlY3RlZERpcERpcmVjdCgpO1xuICAgIH0sXG4gIH07XG59XG5cbmJvb3RzdHJhcCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCB0eXBlIHsgR2xvc3NhcnlUZXJtLCBUdXRvcmlhbFN0ZXAsIFdpemFyZENvbmZpZyB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZX1RFUk1TOiBSZWNvcmQ8c3RyaW5nLCBHbG9zc2FyeVRlcm0+ID0ge1xuICBleG9jb21ldDoge1xuICAgIGlkOiAnZXhvY29tZXQnLFxuICAgIHRlcm06ICdFeG9jb21ldCcsXG4gICAgcGxhaW46XG4gICAgICAnQW4gaWN5IGNvbWV0IG9yYml0aW5nIGEgc3RhciBvdXRzaWRlIG91ciBvd24gU29sYXIgU3lzdGVtLiBKdXN0IGxpa2UgY29tZXRzIGFyb3VuZCBvdXIgU3VuLCBleG9jb21ldHMgYXJlIGZyb3plbiBtaXh0dXJlcyBvZiB3YXRlciBpY2UsIHJvY2ssIGFuZCBkdXN0LicsXG4gICAgcmVhbFNjaWVuY2U6XG4gICAgICAnQXN0cm9ub21lcnMgaGF2ZSBzcG90dGVkIGh1bmRyZWRzIG9mIGV4b2NvbWV0cyBwbHVuZ2luZyB0b3dhcmQgQmV0YSBQaWN0b3JpcyBldmVyeSB5ZWFyIHVzaW5nIHNwYWNlIHRlbGVzY29wZXMgbGlrZSBURVNTIGFuZCBIdWJibGUuJyxcbiAgfSxcbiAgdHJhbnNpdDoge1xuICAgIGlkOiAndHJhbnNpdCcsXG4gICAgdGVybTogJ1RyYW5zaXQnLFxuICAgIHBsYWluOlxuICAgICAgJ1doZW4gYSBwbGFuZXQgb3IgY29tZXQgcGFzc2VzIGRpcmVjdGx5IGJldHdlZW4gaXRzIHN0YXIgYW5kIG91ciB0ZWxlc2NvcGUsIGJsb2NraW5nIGEgdGlueSBzbGl2ZXIgb2Ygc3RhcmxpZ2h0IGxpa2UgYSBtb3RoIGZseWluZyBhY3Jvc3MgYSBwb3JjaCBsYW1wLicsXG4gICAgcmVhbFNjaWVuY2U6XG4gICAgICAnQmVjYXVzZSBCZXRhIFBpY3RvcmlzIGFuZCBpdHMgZGVicmlzIGRpc2sgYXJlIHRpbHRlZCBuZWFybHkgZWRnZS1vbiB0b3dhcmQgRWFydGgsIHRyYW5zaXRzIGhhcHBlbiBmcmVxdWVudGx5IGFuZCBhcmUgZWFzeSBmb3IgdGVsZXNjb3BlcyB0byBjYXRjaC4nLFxuICB9LFxuICBzaGFya19maW46IHtcbiAgICBpZDogJ3NoYXJrX2ZpbicsXG4gICAgdGVybTogJ1NoYXJrLUZpbiBMaWdodCBDdXJ2ZScsXG4gICAgcGxhaW46XG4gICAgICAnVGhlIGxvcC1zaWRlZCBkaXAgaW4gc3RhcmxpZ2h0IG1hZGUgYnkgYW4gZXZhcG9yYXRpbmcgY29tZXQ6IGJyaWdodG5lc3MgZHJvcHMgc3RlZXBseSB3aGVuIHRoZSBjb21ldCBoZWFkIGNyb3NzZXMgdGhlIHN0YXIsIHRoZW4gcmlzZXMgc2xvd2x5IGFzIGl0cyBsb25nIHRhaWwgY2xlYXJzIG91dC4nLFxuICAgIHJlYWxTY2llbmNlOlxuICAgICAgJ1BsYW5ldHMgbWFrZSBzeW1tZXRyaWNhbCBVLXNoYXBlZCBkaXBzLCBzbyBhIHNoYXJwLWRyb3AsIHNsb3ctcmVjb3ZlcnkgXCJzaGFyay1maW5cIiBzaGFwZSBpcyB0aGUgdW5taXN0YWthYmxlIGZpbmdlcnByaW50IG9mIGEgZHVzdHkgZXhvY29tZXQgdGFpbC4nLFxuICB9LFxuICByZWRzaGlmdDoge1xuICAgIGlkOiAncmVkc2hpZnQnLFxuICAgIHRlcm06ICdSZWRzaGlmdCcsXG4gICAgcGxhaW46XG4gICAgICAnV2hlbiBhIGdsb3dpbmcgb3IgYWJzb3JiaW5nIGdhcyBjbG91ZCBtb3ZlcyBhd2F5IGZyb20gRWFydGgsIGl0cyBsaWdodCB3YXZlcyBzdHJldGNoIHNsaWdodGx5IGxvbmdlclx1MjAxNHNoaWZ0aW5nIHRvd2FyZCB0aGUgcmVkIGVuZCBvZiB0aGUgcmFpbmJvdy4nLFxuICAgIHJlYWxTY2llbmNlOlxuICAgICAgJ0NvbWV0IGdhcyBwbHVuZ2luZyBmcm9tIG91ciBsaW5lIG9mIHNpZ2h0IHN0cmFpZ2h0IGludG8gQmV0YSBQaWN0b3JpcyBtb3ZlcyBhd2F5IGZyb20gdXMgYXQgMjAgdG8gMTAwIGttL3MsIGNyZWF0aW5nIGEgY2xlYXIgcmVkc2hpZnRlZCBzaWduYWwhJyxcbiAgfSxcbiAgY2FsY2l1bV9nYXM6IHtcbiAgICBpZDogJ2NhbGNpdW1fZ2FzJyxcbiAgICB0ZXJtOiAnQ2FsY2l1bSBJSSBHYXMnLFxuICAgIHBsYWluOlxuICAgICAgJ1ZhcG9yaXplZCBjYWxjaXVtIGF0b21zIHJlbGVhc2VkIHdoZW4gc3RhcmxpZ2h0IGJha2VzIGFuIGljeSBjb21ldCBuZWFyIHRoZSBzdGFyLiBFdmVuIHRpbnkgYW1vdW50cyBhYnNvcmIgYSB2ZXJ5IHNoYXJwLCBicmlnaHQgZmluZ2VycHJpbnQgb2YgdmlvbGV0IHN0YXJsaWdodC4nLFxuICAgIHJlYWxTY2llbmNlOlxuICAgICAgJ0F0IDM5My40IG5hbm9tZXRlcnMgKHRoZSBDYWxjaXVtIElJIEsgbGluZSksIHNwZWN0cm9ncmFwaHMgZGV0ZWN0IGZsZWV0aW5nIHJlZHNoaWZ0ZWQgYWJzb3JwdGlvbiBkaXBzIGFsbW9zdCBldmVyeSB3ZWVrIGFyb3VuZCBCZXRhIFBpY3RvcmlzLicsXG4gIH0sXG4gIGRlYnJpc19kaXNrOiB7XG4gICAgaWQ6ICdkZWJyaXNfZGlzaycsXG4gICAgdGVybTogJ0RlYnJpcyBEaXNrJyxcbiAgICBwbGFpbjpcbiAgICAgICdBIGdpYW50IHBhbmNha2Utc2hhcGVkIHJpbmcgb2YgbGVmdG92ZXIgY29zbWljIGR1c3QsIGljZSwgYW5kIHJvY2t5IGJvdWxkZXJzIG9yYml0aW5nIGEgeW91bmcgc3RhciB3aGlsZSBuZXdib3JuIHBsYW5ldHMgYXJlIHN0aWxsIGdyb3dpbmcuJyxcbiAgICByZWFsU2NpZW5jZTpcbiAgICAgICdCZXRhIFBpY3RvcmlzIGlzIG9ubHkgYWJvdXQgMjAgbWlsbGlvbiB5ZWFycyBvbGRcdTIwMTRhIGNvc21pYyB0b2RkbGVyIGNvbXBhcmVkIHRvIG91ciA0LjYtYmlsbGlvbi15ZWFyLW9sZCBTdW5cdTIwMTRzbyBpdHMgZGVicmlzIGRpc2sgZ2xvd3MgYnJpZ2h0bHkuJyxcbiAgfSxcbiAgc2hlcGhlcmRpbmc6IHtcbiAgICBpZDogJ3NoZXBoZXJkaW5nJyxcbiAgICB0ZXJtOiAnT3JiaXRhbCBTaGVwaGVyZGluZycsXG4gICAgcGxhaW46XG4gICAgICAnV2hlbiBhIGhlYXZ5IGdpYW50IHBsYW5ldCB1c2VzIGl0cyBncmF2aXR5IHRvIG51ZGdlIHNtYWxsZXIgaWN5IGJvZGllcyBvdXQgb2YgY2FsbSBvdXRlciBvcmJpdHMgYW5kIHNlbmQgdGhlbSBkaXZpbmcgaW53YXJkIHRvd2FyZCB0aGUgc3Rhci4nLFxuICAgIHJlYWxTY2llbmNlOlxuICAgICAgJ0dpYW50IHBsYW5ldCBCZXRhIFBpY3RvcmlzIGIgKH4xMSB0aW1lcyBKdXBpdGVyXFwncyBtYXNzKSB0dWdzIG9uIGljeSBzd2FybXMgdGhyb3VnaCBvcmJpdGFsIHJlc29uYW5jZXMsIHN0ZWVyaW5nIGNvbWV0cyB0b3dhcmQgdGhlIGlubmVyIHJvY2t5IHpvbmUuJyxcbiAgfSxcbiAgZmViOiB7XG4gICAgaWQ6ICdmZWInLFxuICAgIHRlcm06ICdGYWxsaW5nIEV2YXBvcmF0aW5nIEJvZHkgKEZFQiknLFxuICAgIHBsYWluOlxuICAgICAgJ1RoZSBmb3JtYWwgYXN0cm9ub215IG5pY2tuYW1lIGZvciBhbiBleG9jb21ldCBkaXZpbmcgY2xvc2VseSB0b3dhcmQgaXRzIHN0YXIgd2hpbGUgYm9pbGluZyBhd2F5IGludG8gYSBicmlnaHQgdHJhaWwgb2YgZ2FzIGFuZCBkdXN0LicsXG4gICAgcmVhbFNjaWVuY2U6XG4gICAgICAnQXN0cm9ub21lcnMgZmlyc3QgY29pbmVkIFwiRkVCXCIgaW4gdGhlIDE5ODBzIGFmdGVyIHdhdGNoaW5nIHdlZWtseSByZWRzaGlmdGVkIGNhbGNpdW0gZXZlbnRzIGFyb3VuZCBCZXRhIFBpY3RvcmlzLicsXG4gIH0sXG4gIGh5ZHJhdGlvbjoge1xuICAgIGlkOiAnaHlkcmF0aW9uJyxcbiAgICB0ZXJtOiAnUGxhbmV0YXJ5IEh5ZHJhdGlvbicsXG4gICAgcGxhaW46XG4gICAgICAnRGVsaXZlcmluZyB3YXRlciB0byBkcnksIG5ld2Jvcm4gcm9ja3kgcGxhbmV0cyB2aWEgaW1wYWN0cyBmcm9tIGljeSBjb21ldHMgYW5kIGFzdGVyb2lkc1x1MjAxNHR1cm5pbmcgcGFyY2hlZCB3b3JsZHMgaW50byBmdXR1cmUgb2NlYW4gd29ybGRzLicsXG4gICAgcmVhbFNjaWVuY2U6XG4gICAgICAnTWFueSBwbGFuZXRhcnkgc2NpZW50aXN0cyB0aGluayBlYXJseSBFYXJ0aCByZWNlaXZlZCBhIG1ham9yIHNoYXJlIG9mIGl0cyBvY2VhbiB3YXRlciBmcm9tIGljeSBjb21ldHMgYW5kIG91dGVyLWRpc2sgYm9kaWVzIGR1cmluZyBpdHMgeW91dGguJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICBpZDogJ3dlbGNvbWUnLFxuICAgIHN0ZXBOdW06IDEsXG4gICAgdG90YWxTdGVwczogNCxcbiAgICBib2R5SHRtbDpcbiAgICAgICdXZWxjb21lIHRvIDxzdHJvbmc+QmV0YSBQaWN0b3Jpczwvc3Ryb25nPiEgV2UgYXJlIHZpZXdpbmcgaXRzIGdsb3dpbmcgPHNwYW4gY2xhc3M9XCJ2b2NhYi10ZXJtXCIgZGF0YS10ZXJtPVwiZGVicmlzX2Rpc2tcIj5kZWJyaXMgZGlzazwvc3Bhbj4gZWRnZS1vbi4gWW91ciBtaXNzaW9uOiBjYXRjaCBkaXZpbmcgPHNwYW4gY2xhc3M9XCJ2b2NhYi10ZXJtXCIgZGF0YS10ZXJtPVwiZXhvY29tZXRcIj5leG9jb21ldHM8L3NwYW4+IGFuZCB0cmFjayBob3cgdGhleSBkZWxpdmVyIHdhdGVyIHRvIG5ld2Jvcm4gcm9ja3kgd29ybGQgPHN0cm9uZz5QaWMtMTwvc3Ryb25nPi4nLFxuICAgIHJlcXVpcmVzQWN0aW9uOiBmYWxzZSxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3BvdF9kaXAnLFxuICAgIHN0ZXBOdW06IDIsXG4gICAgdG90YWxTdGVwczogNCxcbiAgICBib2R5SHRtbDpcbiAgICAgICdMb29rIGF0IHRoZSA8c3Ryb25nPlN0YXJsaWdodCBDdXJ2ZTwvc3Ryb25nPiBiZWxvdyEgQW4gZXZhcG9yYXRpbmcgY29tZXQgaXMgY3Jvc3NpbmcgdGhlIHN0YXIsIGNhcnZpbmcgYW4gYXN5bW1ldHJpYyA8c3BhbiBjbGFzcz1cInZvY2FiLXRlcm1cIiBkYXRhLXRlcm09XCJzaGFya19maW5cIj5zaGFyay1maW4gZGlwPC9zcGFuPi4gPHN0cm9uZz5DbGljayB0aGUgZ2xvd2luZyBGRUIgZGlwIHRhZzwvc3Ryb25nPiAob3IgY2xpY2sgdGhlIGRpcCBvbiB0aGUgZ3JhcGgpIHRvIGxvY2sgb250byB0aGUgc2lnbmFsIScsXG4gICAgcmVxdWlyZXNBY3Rpb246IHRydWUsXG4gICAgYWN0aW9uSGludDogJ0NsaWNrIHRoZSBwdWxzaW5nIEZFQiBkaXAgYnV0dG9uIGJlbG93IHRoZSBMaWdodCBDdXJ2ZScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21hdGNoX2NvbWV0JyxcbiAgICBzdGVwTnVtOiAzLFxuICAgIHRvdGFsU3RlcHM6IDQsXG4gICAgYm9keUh0bWw6XG4gICAgICAnU2lnbmFsIGxvY2tlZCEgTm93IGxvb2sgYXQgdGhlIG9yYml0YWwgdmlldyBhYm92ZSBhbmQgPHN0cm9uZz5jbGljayB0aGUgaGlnaGxpZ2h0ZWQgZGl2aW5nIGV4b2NvbWV0PC9zdHJvbmc+IHN0cmVha2luZyBwYXN0IEJldGEgUGljdG9yaXMgdG8gbG9nIHlvdXIgZGV0ZWN0aW9uIGFuZCBkZWxpdmVyIDxzdHJvbmc+SDJPPC9zdHJvbmc+IHRvIFBpYy0xIScsXG4gICAgcmVxdWlyZXNBY3Rpb246IHRydWUsXG4gICAgYWN0aW9uSGludDogJ0NsaWNrIHRoZSBoaWdobGlnaHRlZCBkaXZpbmcgZXhvY29tZXQgbmVhciB0aGUgc3RhcicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NoZXBoZXJkX2ludHJvJyxcbiAgICBzdGVwTnVtOiA0LFxuICAgIHRvdGFsU3RlcHM6IDQsXG4gICAgYm9keUh0bWw6XG4gICAgICAnQXdlc29tZSBjYXRjaCEgTm93IG1lZXQgZ2lhbnQgcGxhbmV0IDxzdHJvbmc+QmV0YSBQaWN0b3JpcyBiPC9zdHJvbmc+LiBDbGljayA8c3Ryb25nPlNoZXBoZXJkIFB1bHNlPC9zdHJvbmc+IChvciBjbGljayB0aGUgYW1iZXIgZ2lhbnQgcGxhbmV0KSB0byB1c2UgPHNwYW4gY2xhc3M9XCJ2b2NhYi10ZXJtXCIgZGF0YS10ZXJtPVwic2hlcGhlcmRpbmdcIj5vcmJpdGFsIHNoZXBoZXJkaW5nPC9zcGFuPiBhbmQgc2VuZCBhIGZyZXNoIHN3YXJtIG9mIGljeSBjb21ldHMgaW53YXJkIScsXG4gICAgcmVxdWlyZXNBY3Rpb246IHRydWUsXG4gICAgYWN0aW9uSGludDogJ0NsaWNrIFNoZXBoZXJkIFB1bHNlIG9yIEJldGEgUGljdG9yaXMgYicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgUEhBU0VfV0laQVJEUzogUmVjb3JkPHN0cmluZywgV2l6YXJkQ29uZmlnPiA9IHtcbiAgcGhhc2UyX3NwZWN0cm9ncmFwaDoge1xuICAgIGlkOiAncGhhc2UyX3NwZWN0cm9ncmFwaCcsXG4gICAga2lja2VyOiAnUEhBU0UgMiBVTkxPQ0tFRCBcdTIwMjIgU1BFQ1RST0dSQVBIIFdPUktGTE9XJyxcbiAgICB0aXRsZTogJ1JlYWRpbmcgUmVkc2hpZnRlZCBDYWxjaXVtIEdhcycsXG4gICAgcGFnZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaGVhZGluZzogJ1doeSBJcyB0aGUgQ29tZXQgR2FzIFJlZHNoaWZ0ZWQ/JyxcbiAgICAgICAgYm9keUh0bWw6XG4gICAgICAgICAgJ1lvdSBqdXN0IGxvZ2dlZCBtdWx0aXBsZSA8c3BhbiBjbGFzcz1cInZvY2FiLXRlcm1cIiBkYXRhLXRlcm09XCJmZWJcIj5GYWxsaW5nIEV2YXBvcmF0aW5nIEJvZGllczwvc3Bhbj4hIExvb2sgYXQgdGhlIDxzdHJvbmc+Q2EgSUkgU3BlY3Ryb2dyYXBoPC9zdHJvbmc+IG9uIHRoZSBib3R0b20tcmlnaHQuIEFzIGEgY29tZXQgcGx1bmdlcyBmcm9tIG91ciB2aWV3IHN0cmFpZ2h0IGludG8gQmV0YSBQaWN0b3JpcywgaXRzIGJvaWxpbmcgPHNwYW4gY2xhc3M9XCJ2b2NhYi10ZXJtXCIgZGF0YS10ZXJtPVwiY2FsY2l1bV9nYXNcIj5DYWxjaXVtIElJIGdhczwvc3Bhbj4gbW92ZXMgPGVtPmF3YXk8L2VtPiBmcm9tIEVhcnRoLicsXG4gICAgICAgIGNhbGxvdXRIdG1sOlxuICAgICAgICAgICc8c3Ryb25nPlJlYWwgQXN0cm9ub21lciBSdWxlOjwvc3Ryb25nPiBMaWdodCBmcm9tIGdhcyBtb3ZpbmcgYXdheSBmcm9tIG91ciB0ZWxlc2NvcGUgc3RyZXRjaGVzIHRvIGxvbmdlciB3YXZlbGVuZ3Roc1x1MjAxNHRoYXQgaXMgPHNwYW4gY2xhc3M9XCJ2b2NhYi10ZXJtXCIgZGF0YS10ZXJtPVwicmVkc2hpZnRcIj5SZWRzaGlmdDwvc3Bhbj4hIEZhc3RlciBkaXZlcyBzaGlmdCB0aGUgZGFyayBhYnNvcnB0aW9uIGxpbmUgZnVydGhlciB0byB0aGUgcmlnaHQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGhlYWRpbmc6ICdTcGVjdHJvZ3JhcGggQm9udXMgQWN0aXZlIScsXG4gICAgICAgIGJvZHlIdG1sOlxuICAgICAgICAgICdGcm9tIG5vdyBvbiwgeW91ciBvYnNlcnZhdG9yeSBhdXRvbWF0aWNhbGx5IGxvZ3MgdGhlIGNvbWV0XFwncyByYWRpYWwgdmVsb2NpdHkgKGluIGttL3MpIGFsb25nc2lkZSBldmVyeSA8c3BhbiBjbGFzcz1cInZvY2FiLXRlcm1cIiBkYXRhLXRlcm09XCJzaGFya19maW5cIj5zaGFyay1maW48L3NwYW4+IGRldGVjdGlvbi4nLFxuICAgICAgICBjYWxsb3V0SHRtbDpcbiAgICAgICAgICAnPHN0cm9uZz5VcGdyYWRlIEVhcm5lZDo8L3N0cm9uZz4gSGlnaC1zcGVlZCByZWRzaGlmdGVkIGNvbWV0cyAoKzUwIGttL3Mgb3IgZmFzdGVyKSBub3cgYXdhcmQgPHN0cm9uZz4rMTAgQm9udXMgSDJPPC9zdHJvbmc+IGFuZCBleHRyYSBPYnNlcnZhdG9yeSBTY29yZSEnLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICBwaGFzZTNfaHlkcmF0aW9uOiB7XG4gICAgaWQ6ICdwaGFzZTNfaHlkcmF0aW9uJyxcbiAgICBraWNrZXI6ICdQSEFTRSAzIFVOTE9DS0VEIFx1MjAyMiBPQ0VBTiBXT1JMRCBGT1JNRUQnLFxuICAgIHRpdGxlOiAnUGljLTEgSXMgSHlkcmF0ZWQhIE1lZXQgUGljLTInLFxuICAgIHBhZ2VzOiBbXG4gICAgICB7XG4gICAgICAgIGhlYWRpbmc6ICdXYXRlciBEZWxpdmVyeSBDb21wbGV0ZSBvbiBQaWMtMSEnLFxuICAgICAgICBib2R5SHRtbDpcbiAgICAgICAgICAnVGhyb3VnaCBzdGVhZHkgPHNwYW4gY2xhc3M9XCJ2b2NhYi10ZXJtXCIgZGF0YS10ZXJtPVwiaHlkcmF0aW9uXCI+cGxhbmV0YXJ5IGh5ZHJhdGlvbjwvc3Bhbj4sIGljeSBleG9jb21ldHMgaGF2ZSBkZWxpdmVyZWQgZW5vdWdoIHdhdGVyIHRvIHRyYW5zZm9ybSBkcnksIGNyYXRlcmVkIDxzdHJvbmc+UGljLTE8L3N0cm9uZz4gaW50byBhIHNoaW1tZXJpbmcgYmx1ZSBvY2VhbiB3b3JsZCEnLFxuICAgICAgICBjYWxsb3V0SHRtbDpcbiAgICAgICAgICAnPHN0cm9uZz5SZWFsLVdvcmxkIENvbm5lY3Rpb246PC9zdHJvbmc+IFlvdW5nIEVhcnRoIGxpa2VseSByZWNlaXZlZCBhIGh1Z2Ugc2hhcmUgb2YgaXRzIG9jZWFucyB0aGUgdmVyeSBzYW1lIHdheVx1MjAxNHdoZW4gZ2lhbnQgcGxhbmV0cyBsaWtlIEp1cGl0ZXIgbnVkZ2VkIGljeSBjb21ldHMgaW53YXJkIDQgYmlsbGlvbiB5ZWFycyBhZ28uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGhlYWRpbmc6ICdTZWNvbmQgUm9ja3kgV29ybGQgRGlzY292ZXJlZDogUGljLTInLFxuICAgICAgICBib2R5SHRtbDpcbiAgICAgICAgICAnWW91ciBkZWVwZXIgdHJhbnNpdCBjYXRhbG9nIGhhcyByZXZlYWxlZCBhIHNlY29uZCByb2NreSBwcm90b3BsYW5ldCwgPHN0cm9uZz5QaWMtMjwvc3Ryb25nPiwgb3JiaXRpbmcgaW4gdGhlIGNvb2xlciBoYWJpdGFibGUgem9uZS4gS2VlcCB0cmlnZ2VyaW5nIDxzcGFuIGNsYXNzPVwidm9jYWItdGVybVwiIGRhdGEtdGVybT1cInNoZXBoZXJkaW5nXCI+b3JiaXRhbCBzaGVwaGVyZGluZzwvc3Bhbj4gcHVsc2VzIHdpdGggQmV0YSBQaWN0b3JpcyBiIHRvIGh5ZHJhdGUgUGljLTIgdG8gMTAwJSEnLFxuICAgICAgICBjYWxsb3V0SHRtbDpcbiAgICAgICAgICAnPHN0cm9uZz5Qcm8gVGlwOjwvc3Ryb25nPiBVc2UgPHN0cm9uZz4yeDwvc3Ryb25nPiBvciA8c3Ryb25nPjV4PC9zdHJvbmc+IHRpbWUgc3BlZWQgYmV0d2VlbiBzd2FybXMsIHRoZW4gc2xvdyBkb3duIHRvIDxzdHJvbmc+MXg8L3N0cm9uZz4gd2hlbiBtdWx0aXBsZSBzaGFyay1maW4gZGlwcyBhcHBlYXIgdG9nZXRoZXIuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAgcGhhc2U0X2NvbXBsZXRlOiB7XG4gICAgaWQ6ICdwaGFzZTRfY29tcGxldGUnLFxuICAgIGtpY2tlcjogJ09CU0VSVkFUT1JZIE1JU1NJT04gQ09NUExFVEUnLFxuICAgIHRpdGxlOiAnQmV0YSBQaWN0b3JpcyBXYXRlciBCdWRnZXQgTWFwcGVkIScsXG4gICAgcGFnZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaGVhZGluZzogJ0JvdGggUm9ja3kgV29ybGRzIEh5ZHJhdGVkIScsXG4gICAgICAgIGJvZHlIdG1sOlxuICAgICAgICAgICdDb25ncmF0dWxhdGlvbnMsIEFzdHJvbm9tZXIhIFlvdSBzcG90dGVkIDxzcGFuIGNsYXNzPVwidm9jYWItdGVybVwiIGRhdGEtdGVybT1cInNoYXJrX2ZpblwiPnNoYXJrLWZpbiB0cmFuc2l0IGRpcHM8L3NwYW4+LCBtZWFzdXJlZCA8c3BhbiBjbGFzcz1cInZvY2FiLXRlcm1cIiBkYXRhLXRlcm09XCJyZWRzaGlmdFwiPnJlZHNoaWZ0ZWQgQ2FsY2l1bSBJSSBnYXM8L3NwYW4+LCBhbmQgbWFwcGVkIGhvdyA8c3Ryb25nPkJldGEgUGljdG9yaXMgYjwvc3Ryb25nPiBzaGVwaGVyZHMgaWN5IGNvbWV0cyB0byBoeWRyYXRlIGJvdGggPHN0cm9uZz5QaWMtMTwvc3Ryb25nPiBhbmQgPHN0cm9uZz5QaWMtMjwvc3Ryb25nPi4nLFxuICAgICAgICBjYWxsb3V0SHRtbDpcbiAgICAgICAgICAnPHN0cm9uZz5LZWVwIEV4cGxvcmluZzo8L3N0cm9uZz4gQ2xvc2UgdGhpcyByZXBvcnQgdG8gY29udGludWUgZnJlZS1wbGF5IG9ic2VydmluZyBpbiB0aGUgQmV0YSBQaWN0b3JpcyBzYW5kYm94LCBvciBvcGVuIHRoZSBHbG9zc2FyeSBhbnl0aW1lIHRvIHJldmlldyBhc3Ryb25vbXkgdGVybXMgd2l0aCBzdHVkZW50cyBhbmQgcGFyZW50cy4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxufTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHR5cGUge1xuICBEZWJyaXNNb3RlLFxuICBEaXZpbmdDb21ldCxcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIExpZ2h0Q3VydmVTYW1wbGUsXG4gIE9ic2VydmF0b3J5UGhhc2UsXG4gIFBsYW5ldFN0YXRlLFxuICBUcmFuc2l0RGlwLFxuICBXYXRlckRlbGl2ZXJ5QXJjLFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4uL2RhdGEvZWR1Y2F0aW9uJztcblxuZXhwb3J0IGludGVyZmFjZSBTaGVwaGVyZFdhdmUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBPcmJpdGFsRW5naW5lIGV4dGVuZHMgRXZlbnRFbWl0dGVyIHtcbiAgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcGF1c2VkID0gZmFsc2U7XG4gIHNwZWVkTXVsdGlwbGllcjogMSB8IDIgfCA1ID0gMTtcbiAgc2ltVGltZSA9IDA7XG5cbiAgc2NvcmUgPSAwO1xuICBsb2dnZWRDb21ldHMgPSAwO1xuICBoMm9EZWxpdmVyZWQgPSAwO1xuICBwaGFzZTogT2JzZXJ2YXRvcnlQaGFzZSA9IDE7XG5cbiAgLy8gT25ib2FyZGluZyB0dXRvcmlhbCBzdGF0ZVxuICB0dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICB0dXRvcmlhbFN0ZXBJbmRleCA9IDA7XG4gIHR1dG9yaWFsQ29tcGxldGVkID0gZmFsc2U7XG4gIHByaXZhdGUgdHJpZ2dlcmVkV2l6YXJkcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuXG4gIC8vIEJldGEgUGljdG9yaXMgYiAob3V0ZXIgZ2lhbnQgc2hlcGhlcmQgcGxhbmV0KVxuICBiZXRhUGljQiA9IHtcbiAgICBzZW1pTWFqb3JYOiAwLjcyLFxuICAgIHRpbHRZOiAwLjA4NSxcbiAgICBhbmdsZTogMC40NSxcbiAgICBzcGVlZDogMC4yNCxcbiAgICB4OiAwLjY1LFxuICAgIHk6IDAuMDQsXG4gICAgejogMC40MyxcbiAgfTtcbiAgc2hlcGhlcmRDaGFyZ2UgPSAxLjA7IC8vIDAuLjEgKHJlY2hhcmdlcyBpbiA3cylcbiAgc2hlcGhlcmRXYXZlczogU2hlcGhlcmRXYXZlW10gPSBbXTtcblxuICAvLyBJbm5lciByb2NreSB3b3JsZHNcbiAgcGxhbmV0czogUGxhbmV0U3RhdGVbXSA9IFtcbiAgICB7XG4gICAgICBpZDogJ3BpYzEnLFxuICAgICAgbmFtZTogJ1BpYy0xJyxcbiAgICAgIHNlbWlNYWpvckF1OiAwLjI1LFxuICAgICAgb3JiaXRTcGVlZDogMC43OCxcbiAgICAgIHBoYXNlOiAyLjEsXG4gICAgICBpbmNsaW5hdGlvblk6IDAuMDQyLFxuICAgICAgaHlkcmF0aW9uOiAwLFxuICAgICAgdW5sb2NrZWQ6IHRydWUsXG4gICAgICB4OiAtMC4xMixcbiAgICAgIHk6IDAuMDIsXG4gICAgICB6OiAwLjIxLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdwaWMyJyxcbiAgICAgIG5hbWU6ICdQaWMtMicsXG4gICAgICBzZW1pTWFqb3JBdTogMC40MyxcbiAgICAgIG9yYml0U3BlZWQ6IDAuNDgsXG4gICAgICBwaGFzZTogNS4yLFxuICAgICAgaW5jbGluYXRpb25ZOiAwLjA2LFxuICAgICAgaHlkcmF0aW9uOiAwLFxuICAgICAgdW5sb2NrZWQ6IGZhbHNlLFxuICAgICAgeDogMC4yMixcbiAgICAgIHk6IC0wLjAzLFxuICAgICAgejogLTAuMzUsXG4gICAgfSxcbiAgXTtcblxuICAvLyBBbWJpZW50IGRlYnJpcyBkaXNrIG1vdGVzXG4gIGRlYnJpc01vdGVzOiBEZWJyaXNNb3RlW10gPSBbXTtcblxuICAvLyBBY3RpdmUgZGl2aW5nIGV4b2NvbWV0cyAoRkVCcylcbiAgY29tZXRzOiBEaXZpbmdDb21ldFtdID0gW107XG4gIHByaXZhdGUgbmV4dENvbWV0U2VxID0gMTtcbiAgcHJpdmF0ZSBzcGF3bkNvb2xkb3duID0gMS42O1xuXG4gIC8vIExpZ2h0IEN1cnZlICYgVHJhbnNpdCBEaXBzXG4gIGxpZ2h0Q3VydmU6IExpZ2h0Q3VydmVTYW1wbGVbXSA9IFtdO1xuICByZWFkb25seSBtYXhDdXJ2ZVdpbmRvd1NlYyA9IDI0O1xuICBwcml2YXRlIHNhbXBsZUFjY3VtID0gMDtcbiAgZGlwczogVHJhbnNpdERpcFtdID0gW107XG4gIHNlbGVjdGVkRGlwSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBjdXJyZW50Rmx1eCA9IDEuMDtcbiAgY3VycmVudFJlZHNoaWZ0S21TID0gMDtcblxuICAvLyBWaXN1YWwgd2F0ZXIgZGVsaXZlcnkgYXJjc1xuICB3YXRlckFyY3M6IFdhdGVyRGVsaXZlcnlBcmNbXSA9IFtdO1xuICBwcml2YXRlIG5leHRBcmNTZXEgPSAxO1xuXG4gIC8vIERldGVybWluaXN0aWMgcHNldWRvLXJhbmRvbSBzZWVkIGZvciByZXBlYXRhYmxlIHNpbXVsYXRpb25cbiAgcHJpdmF0ZSBybmdTdGF0ZSA9IDEzMzc0MjtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcigpO1xuICAgIHRoaXMuaW5pdERlYnJpc0Rpc2soKTtcbiAgICB0aGlzLnNlZWRJbml0aWFsTGlnaHRDdXJ2ZSgpO1xuICAgIHRoaXMuc3Bhd25BbWJpZW50VGl0bGVDb21ldHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmFuZCgpOiBudW1iZXIge1xuICAgIC8vIE11bGJlcnJ5MzItc3R5bGUgZGV0ZXJtaW5pc3RpYyBQUk5HXG4gICAgdGhpcy5ybmdTdGF0ZSA9ICh0aGlzLnJuZ1N0YXRlICsgMHg2ZDJiNzlmNSkgfCAwO1xuICAgIGxldCB0ID0gTWF0aC5pbXVsKHRoaXMucm5nU3RhdGUgXiAodGhpcy5ybmdTdGF0ZSA+Pj4gMTUpLCAxIHwgdGhpcy5ybmdTdGF0ZSk7XG4gICAgdCA9ICh0ICsgTWF0aC5pbXVsKHQgXiAodCA+Pj4gNyksIDYxIHwgdCkpIF4gdDtcbiAgICByZXR1cm4gKCh0IF4gKHQgPj4+IDE0KSkgPj4+IDApIC8gNDI5NDk2NzI5NjtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdERlYnJpc0Rpc2soKTogdm9pZCB7XG4gICAgdGhpcy5kZWJyaXNNb3RlcyA9IFtdO1xuICAgIGNvbnN0IHBhbGV0dGUgPSBbMHg3ZGQzZmMsIDB4YmFlNmZkLCAweDM4YmRmOCwgMHhmZGU2OGEsIDB4YzRiNWZkLCAweGUwZjJmZV07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNjU7IGkrKykge1xuICAgICAgY29uc3QgciA9IDAuMiArIHRoaXMucmFuZCgpICogMC44MjtcbiAgICAgIHRoaXMuZGVicmlzTW90ZXMucHVzaCh7XG4gICAgICAgIHJhZGl1c1g6IHIsXG4gICAgICAgIHRpbHRZOiAoMC4wMjggKyByICogMC4wNjUpICogKDAuNyArIHRoaXMucmFuZCgpICogMC42NSksXG4gICAgICAgIGFuZ2xlOiB0aGlzLnJhbmQoKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICBzcGVlZDogKDAuMTQgKyAoMSAtIHIgKiAwLjY1KSAqIDAuMzUpICogKDAuODUgKyB0aGlzLnJhbmQoKSAqIDAuMyksXG4gICAgICAgIHNpemU6IDEuMCArIHRoaXMucmFuZCgpICogMi40LFxuICAgICAgICB0aW50OiBwYWxldHRlW01hdGguZmxvb3IodGhpcy5yYW5kKCkgKiBwYWxldHRlLmxlbmd0aCldLFxuICAgICAgICBhbHBoYTogMC4yNSArIHRoaXMucmFuZCgpICogMC41NSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2VlZEluaXRpYWxMaWdodEN1cnZlKCk6IHZvaWQge1xuICAgIHRoaXMubGlnaHRDdXJ2ZSA9IFtdO1xuICAgIGNvbnN0IHN0ZXAgPSAwLjE7XG4gICAgZm9yIChsZXQgdCA9IC10aGlzLm1heEN1cnZlV2luZG93U2VjOyB0IDw9IDA7IHQgKz0gc3RlcCkge1xuICAgICAgdGhpcy5saWdodEN1cnZlLnB1c2goe1xuICAgICAgICBzaW1UaW1lOiB0LFxuICAgICAgICBmbHV4OiAxLjAgKyAodGhpcy5yYW5kKCkgLSAwLjUpICogMC4wMDE0LFxuICAgICAgICBkaXBJZDogbnVsbCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25BbWJpZW50VGl0bGVDb21ldHMoKTogdm9pZCB7XG4gICAgdGhpcy5jb21ldHMgPSBbXTtcbiAgICAvLyBTcGF3biAyIHNjZW5pYyBkaXZpbmcgY29tZXRzIGZvciB0aGUgbGl2ZSBhbmltYXRlZCB0aXRsZSBzY3JlZW5cbiAgICB0aGlzLnNwYXduQ29tZXQoeyB3aWxsVHJhbnNpdDogZmFsc2UsIHN0YXJ0VDogLTAuNDUgfSk7XG4gICAgdGhpcy5zcGF3bkNvbWV0KHsgd2lsbFRyYW5zaXQ6IGZhbHNlLCBzdGFydFQ6IDAuMTUgfSk7XG4gIH1cblxuICBzdGFydE5ld09ic2VydmF0aW9uKHNraXBUdXRvcmlhbCA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNwZWVkTXVsdGlwbGllciA9IDE7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5sb2dnZWRDb21ldHMgPSAwO1xuICAgIHRoaXMuaDJvRGVsaXZlcmVkID0gMDtcbiAgICB0aGlzLnBoYXNlID0gMTtcbiAgICB0aGlzLnNoZXBoZXJkQ2hhcmdlID0gMS4wO1xuICAgIHRoaXMuc2hlcGhlcmRXYXZlcyA9IFtdO1xuICAgIHRoaXMud2F0ZXJBcmNzID0gW107XG4gICAgdGhpcy5kaXBzID0gW107XG4gICAgdGhpcy5zZWxlY3RlZERpcElkID0gbnVsbDtcbiAgICB0aGlzLnRyaWdnZXJlZFdpemFyZHMuY2xlYXIoKTtcbiAgICB0aGlzLm5leHRDb21ldFNlcSA9IDE7XG5cbiAgICB0aGlzLnBsYW5ldHNbMF0uaHlkcmF0aW9uID0gMDtcbiAgICB0aGlzLnBsYW5ldHNbMF0udW5sb2NrZWQgPSB0cnVlO1xuICAgIHRoaXMucGxhbmV0c1sxXS5oeWRyYXRpb24gPSAwO1xuICAgIHRoaXMucGxhbmV0c1sxXS51bmxvY2tlZCA9IGZhbHNlO1xuXG4gICAgdGhpcy5jb21ldHMgPSBbXTtcbiAgICB0aGlzLnNpbVRpbWUgPSAwO1xuICAgIHRoaXMuc2VlZEluaXRpYWxMaWdodEN1cnZlKCk7XG5cbiAgICBpZiAoIXNraXBUdXRvcmlhbCkge1xuICAgICAgdGhpcy50dXRvcmlhbEFjdGl2ZSA9IHRydWU7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcEluZGV4ID0gMDtcbiAgICAgIHRoaXMuc3Bhd25Db29sZG93biA9IDQuMDtcbiAgICAgIC8vIFNwYXduIG9uZSBzY2VuaWMgYmFja2dyb3VuZCBjb21ldCB3aGlsZSByZWFkaW5nIHN0ZXAgMVxuICAgICAgdGhpcy5zcGF3bkNvbWV0KHsgd2lsbFRyYW5zaXQ6IGZhbHNlLCBzdGFydFQ6IC0wLjU1IH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgICB0aGlzLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuc3Bhd25Db29sZG93biA9IDEuMjtcbiAgICAgIHRoaXMuc3Bhd25Db21ldCh7IHdpbGxUcmFuc2l0OiB0cnVlLCBzdGFydFQ6IC0wLjIyIH0pO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdCgnc3RhdGUtY2hhbmdlJyk7XG4gICAgdGhpcy5lbWl0KCd0dXRvcmlhbC1jaGFuZ2UnKTtcbiAgfVxuXG4gIGFkdmFuY2VUdXRvcmlhbFN0ZXAoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnR1dG9yaWFsQWN0aXZlKSByZXR1cm47XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwSW5kZXggPT09IDApIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwSW5kZXggPSAxO1xuICAgICAgLy8gR3VhcmFudGVlIGEgc2xvdywgc3VwZXIgY2xlYXIgc2hhcmstZmluIHRyYW5zaXQgY29tZXQgcmlnaHQgYXdheSFcbiAgICAgIGNvbnN0IHR1dENvbWV0ID0gdGhpcy5zcGF3bkNvbWV0KHtcbiAgICAgICAgd2lsbFRyYW5zaXQ6IHRydWUsXG4gICAgICAgIHN0YXJ0VDogLTAuMDQsXG4gICAgICAgIHNwZWVkOiAwLjA4NSxcbiAgICAgICAgaXNUdXRvcmlhbDogdHJ1ZSxcbiAgICAgIH0pO1xuICAgICAgdGhpcy50cmlnZ2VyRGlwRm9yQ29tZXQodHV0Q29tZXQpO1xuICAgICAgdGhpcy5lbWl0KCd0dXRvcmlhbC1jaGFuZ2UnKTtcbiAgICAgIHRoaXMuZW1pdCgnc3RhdGUtY2hhbmdlJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwSW5kZXggPCBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcEluZGV4Kys7XG4gICAgICB0aGlzLmVtaXQoJ3R1dG9yaWFsLWNoYW5nZScpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNvbXBsZXRlVHV0b3JpYWwoKTtcbiAgICB9XG4gIH1cblxuICBza2lwVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMudHV0b3JpYWxDb21wbGV0ZWQgPSB0cnVlO1xuICAgIC8vIEVuc3VyZSBhIHRyYW5zaXRpbmcgY29tZXQgaXMgYWN0aXZlIHNvb24gc28gcGxheWVyIGhhcyBpbW1lZGlhdGUgYWN0aW9uXG4gICAgaWYgKHRoaXMuZ2V0QWN0aXZlRGlwcygpLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5zcGF3bkNvbWV0KHsgd2lsbFRyYW5zaXQ6IHRydWUsIHN0YXJ0VDogLTAuMTQgfSk7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgndHV0b3JpYWwtY2hhbmdlJyk7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZS1jaGFuZ2UnKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy50dXRvcmlhbENvbXBsZXRlZCA9IHRydWU7XG4gICAgdGhpcy5lbWl0KCd0dXRvcmlhbC1jaGFuZ2UnKTtcbiAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ1R1dG9yaWFsIGNvbXBsZXRlISBLZWVwIGxvZ2dpbmcgc2hhcmstZmluIGRpcHMgdG8gaHlkcmF0ZSBQaWMtMS4nKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlLWNoYW5nZScpO1xuICB9XG5cbiAgc2V0UGF1c2VkKHA6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHA7XG4gICAgdGhpcy5lbWl0KCdzdGF0ZS1jaGFuZ2UnKTtcbiAgfVxuXG4gIHNldFNwZWVkKG11bHQ6IDEgfCAyIHwgNSk6IHZvaWQge1xuICAgIHRoaXMuc3BlZWRNdWx0aXBsaWVyID0gbXVsdDtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlLWNoYW5nZScpO1xuICB9XG5cbiAgc3Bhd25Db21ldChvcHRzPzoge1xuICAgIHdpbGxUcmFuc2l0PzogYm9vbGVhbjtcbiAgICBzdGFydFQ/OiBudW1iZXI7XG4gICAgc3BlZWQ/OiBudW1iZXI7XG4gICAgaXNUdXRvcmlhbD86IGJvb2xlYW47XG4gICAgZnJvbVNoZXBoZXJkPzogYm9vbGVhbjtcbiAgfSk6IERpdmluZ0NvbWV0IHtcbiAgICBjb25zdCBzZXEgPSB0aGlzLm5leHRDb21ldFNlcSsrO1xuICAgIGNvbnN0IGxhYmVsID0gYEZFQi0ke1N0cmluZyhzZXEpLnBhZFN0YXJ0KDIsICcwJyl9YDtcbiAgICBjb25zdCB3aWxsVHJhbnNpdCA9IG9wdHM/LndpbGxUcmFuc2l0ID8/IHRydWU7XG4gICAgY29uc3QgZGlyZWN0aW9uOiAxIHwgLTEgPSBvcHRzPy5mcm9tU2hlcGhlcmRcbiAgICAgID8gdGhpcy5iZXRhUGljQi54ID49IDBcbiAgICAgICAgPyAxXG4gICAgICAgIDogLTFcbiAgICAgIDogdGhpcy5yYW5kKCkgPiAwLjVcbiAgICAgICAgPyAxXG4gICAgICAgIDogLTE7XG4gICAgY29uc3Qgc3BlZWQgPSBvcHRzPy5zcGVlZCA/PyAoMC4xMSArIHRoaXMucmFuZCgpICogMC4wNTUpO1xuICAgIGNvbnN0IHJlZHNoaWZ0S21TID0gTWF0aC5yb3VuZCgyNCArIHRoaXMucmFuZCgpICogNjQpO1xuICAgIGNvbnN0IGgyb1ZhbHVlID0gb3B0cz8uaXNUdXRvcmlhbCA/IDI1IDogTWF0aC5yb3VuZCgyMCArIHRoaXMucmFuZCgpICogMTQpO1xuXG4gICAgY29uc3QgY29tZXQ6IERpdmluZ0NvbWV0ID0ge1xuICAgICAgaWQ6IGBjb21ldF8ke3NlcX1gLFxuICAgICAgbGFiZWwsXG4gICAgICB0OiBvcHRzPy5zdGFydFQgPz8gLTAuODIsXG4gICAgICBzcGVlZCxcbiAgICAgIGFwaGVsaW9uWDogMC43OCArIHRoaXMucmFuZCgpICogMC4xNixcbiAgICAgIHBlcmloZWxpb25YOiAwLjA2ICsgdGhpcy5yYW5kKCkgKiAwLjA1LFxuICAgICAgdGlsdFk6ICh0aGlzLnJhbmQoKSAtIDAuNSkgKiAwLjE0LFxuICAgICAgd2lsbFRyYW5zaXQsXG4gICAgICBkaXJlY3Rpb24sXG4gICAgICBldmFwb3JhdGlvbjogMCxcbiAgICAgIHJlZHNoaWZ0S21TLFxuICAgICAgaDJvVmFsdWUsXG4gICAgICBkaXBUcmlnZ2VyZWQ6IGZhbHNlLFxuICAgICAgbG9nZ2VkOiBmYWxzZSxcbiAgICAgIGlzVHV0b3JpYWw6IG9wdHM/LmlzVHV0b3JpYWwsXG4gICAgICB4OiAwLFxuICAgICAgeTogMCxcbiAgICAgIHo6IDAsXG4gICAgICB2eDogMCxcbiAgICAgIHZ5OiAwLFxuICAgIH07XG4gICAgdGhpcy51cGRhdGVDb21ldEtpbmVtYXRpY3MoY29tZXQpO1xuICAgIHRoaXMuY29tZXRzLnB1c2goY29tZXQpO1xuICAgIHJldHVybiBjb21ldDtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ29tZXRLaW5lbWF0aWNzKGM6IERpdmluZ0NvbWV0KTogdm9pZCB7XG4gICAgLy8gU21vb3RoIGVjY2VudHJpYyBkaXZpbmcgdHJhamVjdG9yeSBwYXNzaW5nIGNsb3NlIHRvIHRoZSBzdGFyICgwLDApIG5lYXIgdCA9IDBcbiAgICAvLyB4IG1vdmVzIGFjcm9zcyB0aGUgc3RhciBhbG9uZyBlZGdlLW9uIHBsYW5lOyB6ID4gMCBuZWFyIHQ9MCBpZiB3aWxsVHJhbnNpdFxuICAgIGNvbnN0IHQgPSBjLnQ7XG4gICAgY29uc3QgcHJldlggPSBjLng7XG4gICAgY29uc3QgcHJldlkgPSBjLnk7XG5cbiAgICAvLyBIb3Jpem9udGFsIG1vdGlvbjogc3dvb3BzIGlud2FyZCBmcm9tIG91dGVyIGRpc2ssIGNyb3NzZXMgeD0wIGF0IHQ9MCwgbG9vcHMgYXJvdW5kXG4gICAgY29uc3Qgc2lnbiA9IGMuZGlyZWN0aW9uO1xuICAgIGMueCA9IHNpZ24gKiAoLXQgKiBjLmFwaGVsaW9uWCAqIDEuMTUpO1xuICAgIC8vIFZlcnRpY2FsIHNsaWdodCBpbmNsaW5hdGlvbiAoZmxhdHRlbmVkIGVkZ2Utb24pXG4gICAgY29uc3QgZGlzdE5vcm0gPSBNYXRoLmFicyh0KTtcbiAgICBjLnkgPSBjLnRpbHRZICogKDAuMjUgKyBkaXN0Tm9ybSAqIDAuOSkgKyBNYXRoLnNpbih0ICogTWF0aC5QSSkgKiAwLjAzNTtcbiAgICAvLyBEZXB0aDogdHJhbnNpdGluZyBjb21ldHMgcGFzcyBpbiBmcm9udCAoeiA+IDApIG5lYXIgdCA9IDBcbiAgICBjLnogPSBjLndpbGxUcmFuc2l0ID8gTWF0aC5jb3ModCAqIE1hdGguUEkgKiAwLjYpICogMC41NSA6IC0wLjM1O1xuXG4gICAgYy52eCA9IGMueCAtIHByZXZYO1xuICAgIGMudnkgPSBjLnkgLSBwcmV2WTtcblxuICAgIC8vIEV2YXBvcmF0aW9uIHBlYWtzIG5lYXIgcGVyaWhlbGlvbiAodCBuZWFyIDApXG4gICAgY29uc3QgY2xvc2VuZXNzID0gTWF0aC5leHAoLU1hdGgucG93KHQgLyAwLjM0LCAyKSk7XG4gICAgYy5ldmFwb3JhdGlvbiA9IE1hdGgubWF4KDAuMDgsIGNsb3NlbmVzcyk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJEaXBGb3JDb21ldChjOiBEaXZpbmdDb21ldCk6IFRyYW5zaXREaXAge1xuICAgIGMuZGlwVHJpZ2dlcmVkID0gdHJ1ZTtcbiAgICBjb25zdCBkaXA6IFRyYW5zaXREaXAgPSB7XG4gICAgICBpZDogYGRpcF8ke2MuaWR9YCxcbiAgICAgIGNvbWV0SWQ6IGMuaWQsXG4gICAgICBsYWJlbDogYy5sYWJlbCxcbiAgICAgIHN0YXJ0VGltZTogdGhpcy5zaW1UaW1lLFxuICAgICAgZGVwdGg6IDAuMDI0ICsgKGMuaDJvVmFsdWUgLyAzNSkgKiAwLjAyMixcbiAgICAgIGVncmVzc0R1cmF0aW9uOiBjLmlzVHV0b3JpYWwgPyA2LjUgOiA0LjIgKyB0aGlzLnJhbmQoKSAqIDIuMixcbiAgICAgIHJlZHNoaWZ0S21TOiBjLnJlZHNoaWZ0S21TLFxuICAgICAgbG9nZ2VkOiBmYWxzZSxcbiAgICAgIGV4cGlyZWQ6IGZhbHNlLFxuICAgIH07XG4gICAgdGhpcy5kaXBzLnB1c2goZGlwKTtcbiAgICB0aGlzLmVtaXQoJ2RpcC1zdGFydGVkJywgZGlwKTtcbiAgICByZXR1cm4gZGlwO1xuICB9XG5cbiAgZ2V0QWN0aXZlRGlwcygpOiBUcmFuc2l0RGlwW10ge1xuICAgIHJldHVybiB0aGlzLmRpcHMuZmlsdGVyKChkKSA9PiAhZC5sb2dnZWQgJiYgIWQuZXhwaXJlZCk7XG4gIH1cblxuICBzZWxlY3REaXAoZGlwSWQ6IHN0cmluZyB8IG51bGwpOiBib29sZWFuIHtcbiAgICBpZiAoIWRpcElkKSB7XG4gICAgICB0aGlzLnNlbGVjdGVkRGlwSWQgPSBudWxsO1xuICAgICAgdGhpcy5lbWl0KCdzdGF0ZS1jaGFuZ2UnKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgY29uc3QgZGlwID0gdGhpcy5kaXBzLmZpbmQoKGQpID0+IGQuaWQgPT09IGRpcElkICYmICFkLmxvZ2dlZCAmJiAhZC5leHBpcmVkKTtcbiAgICBpZiAoIWRpcCkgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMuc2VsZWN0ZWREaXBJZCA9IGRpcC5pZDtcblxuICAgIC8vIFR1dG9yaWFsIHN0ZXAgMiAtPiBzdGVwIDMgcHJvZ3Jlc3Npb25cbiAgICBpZiAodGhpcy50dXRvcmlhbEFjdGl2ZSAmJiB0aGlzLnR1dG9yaWFsU3RlcEluZGV4ID09PSAxKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcEluZGV4ID0gMjtcbiAgICAgIHRoaXMuZW1pdCgndHV0b3JpYWwtY2hhbmdlJyk7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCdzdGF0ZS1jaGFuZ2UnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHNlbGVjdEZpcnN0QWN0aXZlRGlwKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuZ2V0QWN0aXZlRGlwcygpO1xuICAgIGlmIChhY3RpdmUubGVuZ3RoID09PSAwKSByZXR1cm4gZmFsc2U7XG4gICAgcmV0dXJuIHRoaXMuc2VsZWN0RGlwKGFjdGl2ZVswXS5pZCk7XG4gIH1cblxuICAvKipcbiAgICogQ2FsbGVkIHdoZW4gcGxheWVyIGNsaWNrcyBhIGRpdmluZyBjb21ldCBpbiB0aGUgb3JiaXRhbCB2aWV3LlxuICAgKiBXb3JrcyBzZWFtbGVzc2x5IHdoZXRoZXIgdGhleSBsb2NrZWQgdGhlIHNoYXJrLWZpbiBkaXAgZmlyc3QgT1IgY2xpY2tlZCBhIHRyYW5zaXRpbmcgY29tZXQgZGlyZWN0bHkhXG4gICAqL1xuICBoYW5kbGVDb21ldENsaWNrKGNvbWV0SWQ6IHN0cmluZyk6IHsgbWF0Y2hlZDogYm9vbGVhbjsgbWVzc2FnZTogc3RyaW5nIH0ge1xuICAgIGNvbnN0IGNvbWV0ID0gdGhpcy5jb21ldHMuZmluZCgoYykgPT4gYy5pZCA9PT0gY29tZXRJZCk7XG4gICAgaWYgKCFjb21ldCkgcmV0dXJuIHsgbWF0Y2hlZDogZmFsc2UsIG1lc3NhZ2U6ICcnIH07XG4gICAgaWYgKGNvbWV0LmxvZ2dlZCkge1xuICAgICAgcmV0dXJuIHsgbWF0Y2hlZDogZmFsc2UsIG1lc3NhZ2U6IGAke2NvbWV0LmxhYmVsfSBpcyBhbHJlYWR5IGxvZ2dlZCBpbiB5b3VyIGNhdGFsb2chYCB9O1xuICAgIH1cblxuICAgIC8vIEZpbmQgbWF0Y2hpbmcgYWN0aXZlIGRpcCBmb3IgdGhpcyBjb21ldFxuICAgIGNvbnN0IG1hdGNoaW5nRGlwID0gdGhpcy5kaXBzLmZpbmQoKGQpID0+IGQuY29tZXRJZCA9PT0gY29tZXQuaWQgJiYgIWQubG9nZ2VkICYmICFkLmV4cGlyZWQpO1xuXG4gICAgaWYgKHRoaXMuc2VsZWN0ZWREaXBJZCkge1xuICAgICAgY29uc3Qgc2VsZWN0ZWREaXAgPSB0aGlzLmRpcHMuZmluZCgoZCkgPT4gZC5pZCA9PT0gdGhpcy5zZWxlY3RlZERpcElkKTtcbiAgICAgIGlmIChzZWxlY3RlZERpcCAmJiBzZWxlY3RlZERpcC5jb21ldElkID09PSBjb21ldC5pZCkge1xuICAgICAgICB0aGlzLmxvZ0NvbWV0RGV0ZWN0aW9uKGNvbWV0LCBzZWxlY3RlZERpcCk7XG4gICAgICAgIHJldHVybiB7IG1hdGNoZWQ6IHRydWUsIG1lc3NhZ2U6IGBNYXRjaGVkICR7Y29tZXQubGFiZWx9IWAgfTtcbiAgICAgIH0gZWxzZSBpZiAobWF0Y2hpbmdEaXApIHtcbiAgICAgICAgLy8gUGxheWVyIGNsaWNrZWQgYW5vdGhlciB2YWxpZCB0cmFuc2l0aW5nIGNvbWV0IFx1MjAxNCBzd2l0Y2ggJiBsb2cgY2xlYW5seVxuICAgICAgICB0aGlzLmxvZ0NvbWV0RGV0ZWN0aW9uKGNvbWV0LCBtYXRjaGluZ0RpcCk7XG4gICAgICAgIHJldHVybiB7IG1hdGNoZWQ6IHRydWUsIG1lc3NhZ2U6IGBNYXRjaGVkICR7Y29tZXQubGFiZWx9IWAgfTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgJHtjb21ldC5sYWJlbH0gaXMgbm90IHRyYW5zaXRpbmcgdGhlIHN0YXIgcmlnaHQgbm93IFx1MjAxNCBsb29rIGZvciB0aGUgaGlnaGxpZ2h0ZWQgZGl2aW5nIGNvbWV0IWApO1xuICAgICAgICByZXR1cm4geyBtYXRjaGVkOiBmYWxzZSwgbWVzc2FnZTogJ05vdCB0cmFuc2l0aW5nJyB9O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIE5vIGRpcCBzZWxlY3RlZCB5ZXQ6IGlmIHRoaXMgY29tZXQgaGFzIGFuIGFjdGl2ZSBkaXAsIGxvZyBpdCBkaXJlY3RseSFcbiAgICBpZiAobWF0Y2hpbmdEaXApIHtcbiAgICAgIC8vIER1cmluZyB0dXRvcmlhbCBzdGVwIDIsIGVuY291cmFnZSBjbGlja2luZyB0aGUgZGlwIGZpcnN0LCBvciBhdXRvLWFkdmFuY2UgY2xlYW5seVxuICAgICAgaWYgKHRoaXMudHV0b3JpYWxBY3RpdmUgJiYgdGhpcy50dXRvcmlhbFN0ZXBJbmRleCA9PT0gMSkge1xuICAgICAgICB0aGlzLnNlbGVjdERpcChtYXRjaGluZ0RpcC5pZCk7XG4gICAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgTG9ja2VkICR7bWF0Y2hpbmdEaXAubGFiZWx9IGRpcCEgQ2xpY2sgdGhlIGNvbWV0IG9uY2UgbW9yZSB0byBsb2cgaXQuYCk7XG4gICAgICAgIHJldHVybiB7IG1hdGNoZWQ6IGZhbHNlLCBtZXNzYWdlOiAnTG9ja2VkIGRpcCcgfTtcbiAgICAgIH1cbiAgICAgIHRoaXMubG9nQ29tZXREZXRlY3Rpb24oY29tZXQsIG1hdGNoaW5nRGlwKTtcbiAgICAgIHJldHVybiB7IG1hdGNoZWQ6IHRydWUsIG1lc3NhZ2U6IGBMb2dnZWQgJHtjb21ldC5sYWJlbH0hYCB9O1xuICAgIH1cblxuICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgJHtjb21ldC5sYWJlbH0gaXMgYXBwcm9hY2hpbmcgXHUyMDE0IHdhaXQgZm9yIGl0cyBzaGFyay1maW4gZGlwIG9uIHRoZSBMaWdodCBDdXJ2ZSFgKTtcbiAgICByZXR1cm4geyBtYXRjaGVkOiBmYWxzZSwgbWVzc2FnZTogJ0FwcHJvYWNoaW5nJyB9O1xuICB9XG5cbiAgbWF0Y2hTZWxlY3RlZERpcERpcmVjdCgpOiBib29sZWFuIHtcbiAgICBpZiAoIXRoaXMuc2VsZWN0ZWREaXBJZCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGRpcCA9IHRoaXMuZGlwcy5maW5kKChkKSA9PiBkLmlkID09PSB0aGlzLnNlbGVjdGVkRGlwSWQgJiYgIWQubG9nZ2VkICYmICFkLmV4cGlyZWQpO1xuICAgIGlmICghZGlwKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY29tZXQgPSB0aGlzLmNvbWV0cy5maW5kKChjKSA9PiBjLmlkID09PSBkaXAuY29tZXRJZCk7XG4gICAgaWYgKCFjb21ldCkgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMubG9nQ29tZXREZXRlY3Rpb24oY29tZXQsIGRpcCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIGxvZ0NvbWV0RGV0ZWN0aW9uKGNvbWV0OiBEaXZpbmdDb21ldCwgZGlwOiBUcmFuc2l0RGlwKTogdm9pZCB7XG4gICAgY29tZXQubG9nZ2VkID0gdHJ1ZTtcbiAgICBkaXAubG9nZ2VkID0gdHJ1ZTtcbiAgICBpZiAodGhpcy5zZWxlY3RlZERpcElkID09PSBkaXAuaWQpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWREaXBJZCA9IG51bGw7XG4gICAgfVxuXG4gICAgdGhpcy5sb2dnZWRDb21ldHMgKz0gMTtcblxuICAgIC8vIFBoYXNlIDIgc3BlY3Ryb2dyYXBoIGJvbnVzIGZvciBoaWdoLXJlZHNoaWZ0IGRpdmluZyBjb21ldHNcbiAgICBjb25zdCByZWRzaGlmdEJvbnVzID0gdGhpcy5waGFzZSA+PSAyICYmIGNvbWV0LnJlZHNoaWZ0S21TID49IDUwID8gMTAgOiAwO1xuICAgIGNvbnN0IHRvdGFsSDJvID0gY29tZXQuaDJvVmFsdWUgKyByZWRzaGlmdEJvbnVzO1xuICAgIGNvbnN0IHBvaW50cyA9IDEyMCArIHRvdGFsSDJvICogNSArIChyZWRzaGlmdEJvbnVzID4gMCA/IDUwIDogMCk7XG5cbiAgICB0aGlzLnNjb3JlICs9IHBvaW50cztcbiAgICB0aGlzLmgyb0RlbGl2ZXJlZCArPSB0b3RhbEgybztcblxuICAgIC8vIENob29zZSB0YXJnZXQgcm9ja3kgcGxhbmV0IHRvIGh5ZHJhdGVcbiAgICBjb25zdCB0YXJnZXRQbGFuZXQgPVxuICAgICAgdGhpcy5wbGFuZXRzWzBdLmh5ZHJhdGlvbiA8IDEwMFxuICAgICAgICA/IHRoaXMucGxhbmV0c1swXVxuICAgICAgICA6IHRoaXMucGxhbmV0c1sxXS51bmxvY2tlZFxuICAgICAgICAgID8gdGhpcy5wbGFuZXRzWzFdXG4gICAgICAgICAgOiB0aGlzLnBsYW5ldHNbMF07XG5cbiAgICB0aGlzLndhdGVyQXJjcy5wdXNoKHtcbiAgICAgIGlkOiBgYXJjXyR7dGhpcy5uZXh0QXJjU2VxKyt9YCxcbiAgICAgIGZyb21YOiBjb21ldC54LFxuICAgICAgZnJvbVk6IGNvbWV0LnksXG4gICAgICB0YXJnZXRQbGFuZXRJZDogdGFyZ2V0UGxhbmV0LmlkLFxuICAgICAgcHJvZ3Jlc3M6IDAsXG4gICAgICBoMm9BbW91bnQ6IHRvdGFsSDJvLFxuICAgIH0pO1xuXG4gICAgLy8gQXBwbHkgaHlkcmF0aW9uIGltbWVkaWF0ZWx5IHNvIEhVRCAmIHNpbSgpIHJlZmxlY3QgcHJvZ3Jlc3MgZGV0ZXJtaW5pc3RpY2FsbHlcbiAgICB0YXJnZXRQbGFuZXQuaHlkcmF0aW9uID0gTWF0aC5taW4oMTAwLCB0YXJnZXRQbGFuZXQuaHlkcmF0aW9uICsgdG90YWxIMm8pO1xuXG4gICAgY29uc3QgYm9udXNUZXh0ID0gcmVkc2hpZnRCb251cyA+IDAgPyBgICgrJHtyZWRzaGlmdEJvbnVzfSBSZWRzaGlmdCBCb251cyEpYCA6ICcnO1xuICAgIHRoaXMuZW1pdChcbiAgICAgICd0b2FzdCcsXG4gICAgICBgJHtjb21ldC5sYWJlbH0gTG9nZ2VkISArJHt0b3RhbEgyb30gSDJPIHRvICR7dGFyZ2V0UGxhbmV0Lm5hbWV9IChDYSBJSSArJHtjb21ldC5yZWRzaGlmdEttU30ga20vcykke2JvbnVzVGV4dH1gLFxuICAgICk7XG4gICAgdGhpcy5lbWl0KCdjb21ldC1sb2dnZWQnLCB7IGNvbWV0LCBkaXAsIHRvdGFsSDJvLCB0YXJnZXRQbGFuZXRJZDogdGFyZ2V0UGxhbmV0LmlkIH0pO1xuXG4gICAgLy8gVHV0b3JpYWwgc3RlcCAzIC0+IHN0ZXAgNFxuICAgIGlmICh0aGlzLnR1dG9yaWFsQWN0aXZlICYmIHRoaXMudHV0b3JpYWxTdGVwSW5kZXggPT09IDIpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwSW5kZXggPSAzO1xuICAgICAgdGhpcy5zaGVwaGVyZENoYXJnZSA9IDEuMDtcbiAgICAgIHRoaXMuZW1pdCgndHV0b3JpYWwtY2hhbmdlJyk7XG4gICAgfVxuXG4gICAgdGhpcy5jaGVja01pbGVzdG9uZXMoKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlLWNoYW5nZScpO1xuICB9XG5cbiAgdHJpZ2dlclNoZXBoZXJkUHVsc2UoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy5zaGVwaGVyZENoYXJnZSA8IDAuOTkpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuc2hlcGhlcmRDaGFyZ2UgPSAwO1xuICAgIHRoaXMuc2hlcGhlcmRXYXZlcy5wdXNoKHtcbiAgICAgIHg6IHRoaXMuYmV0YVBpY0IueCxcbiAgICAgIHk6IHRoaXMuYmV0YVBpY0IueSxcbiAgICAgIHJhZGl1czogMC4wNCxcbiAgICAgIGFscGhhOiAxLjAsXG4gICAgfSk7XG5cbiAgICAvLyBMYXVuY2ggYSBzaGVwaGVyZGVkIHN3YXJtIG9mIGljeSBleG9jb21ldHMhXG4gICAgdGhpcy5zcGF3bkNvbWV0KHsgd2lsbFRyYW5zaXQ6IHRydWUsIHN0YXJ0VDogLTAuMjIsIGZyb21TaGVwaGVyZDogdHJ1ZSwgc3BlZWQ6IDAuMTE1IH0pO1xuICAgIHRoaXMuc3Bhd25Db21ldCh7IHdpbGxUcmFuc2l0OiB0cnVlLCBzdGFydFQ6IC0wLjU4LCBmcm9tU2hlcGhlcmQ6IHRydWUsIHNwZWVkOiAwLjEyNSB9KTtcbiAgICB0aGlzLnNwYXduQ29tZXQoeyB3aWxsVHJhbnNpdDogZmFsc2UsIHN0YXJ0VDogLTAuNCwgZnJvbVNoZXBoZXJkOiB0cnVlLCBzcGVlZDogMC4xNCB9KTtcblxuICAgIHRoaXMuZW1pdCgnc2hlcGhlcmQtcHVsc2UnKTtcbiAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ0JldGEgUGljdG9yaXMgYiBHcmF2aXR5IFB1bHNlISBJY3kgZXhvY29tZXQgc3dhcm0gZGl2aW5nIGlud2FyZCEnKTtcblxuICAgIGlmICh0aGlzLnR1dG9yaWFsQWN0aXZlICYmIHRoaXMudHV0b3JpYWxTdGVwSW5kZXggPT09IDMpIHtcbiAgICAgIHRoaXMuY29tcGxldGVUdXRvcmlhbCgpO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdCgnc3RhdGUtY2hhbmdlJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrTWlsZXN0b25lcygpOiB2b2lkIHtcbiAgICAvLyBQaGFzZSAyOiBSZWRzaGlmdGVkIENhbGNpdW0gSUkgU3BlY3Ryb2dyYXBoIHVubG9jayBhdCAyIGxvZ2dlZCBjb21ldHNcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gMSAmJiB0aGlzLmxvZ2dlZENvbWV0cyA+PSAyICYmICF0aGlzLnRyaWdnZXJlZFdpemFyZHMuaGFzKCdwaGFzZTJfc3BlY3Ryb2dyYXBoJykpIHtcbiAgICAgIHRoaXMucGhhc2UgPSAyO1xuICAgICAgdGhpcy50cmlnZ2VyZWRXaXphcmRzLmFkZCgncGhhc2UyX3NwZWN0cm9ncmFwaCcpO1xuICAgICAgdGhpcy5lbWl0KCd3aXphcmQtdHJpZ2dlcicsICdwaGFzZTJfc3BlY3Ryb2dyYXBoJyk7XG4gICAgfVxuXG4gICAgLy8gUGhhc2UgMzogUGljLTEgaGl0cyAxMDAlIGh5ZHJhdGlvbiAtPiB1bmxvY2sgUGljLTJcbiAgICBpZiAodGhpcy5wbGFuZXRzWzBdLmh5ZHJhdGlvbiA+PSAxMDAgJiYgIXRoaXMucGxhbmV0c1sxXS51bmxvY2tlZCkge1xuICAgICAgdGhpcy5wbGFuZXRzWzFdLnVubG9ja2VkID0gdHJ1ZTtcbiAgICAgIHRoaXMucGhhc2UgPSAzO1xuICAgICAgaWYgKCF0aGlzLnRyaWdnZXJlZFdpemFyZHMuaGFzKCdwaGFzZTNfaHlkcmF0aW9uJykpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyZWRXaXphcmRzLmFkZCgncGhhc2UzX2h5ZHJhdGlvbicpO1xuICAgICAgICB0aGlzLmVtaXQoJ3dpemFyZC10cmlnZ2VyJywgJ3BoYXNlM19oeWRyYXRpb24nKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBQaGFzZSA0OiBCb3RoIHJvY2t5IHdvcmxkcyByZWFjaCAxMDAlIGh5ZHJhdGlvbiFcbiAgICBpZiAoXG4gICAgICB0aGlzLnBsYW5ldHNbMF0uaHlkcmF0aW9uID49IDEwMCAmJlxuICAgICAgdGhpcy5wbGFuZXRzWzFdLnVubG9ja2VkICYmXG4gICAgICB0aGlzLnBsYW5ldHNbMV0uaHlkcmF0aW9uID49IDEwMCAmJlxuICAgICAgdGhpcy5waGFzZSA8IDRcbiAgICApIHtcbiAgICAgIHRoaXMucGhhc2UgPSA0O1xuICAgICAgaWYgKCF0aGlzLnRyaWdnZXJlZFdpemFyZHMuaGFzKCdwaGFzZTRfY29tcGxldGUnKSkge1xuICAgICAgICB0aGlzLnRyaWdnZXJlZFdpemFyZHMuYWRkKCdwaGFzZTRfY29tcGxldGUnKTtcbiAgICAgICAgdGhpcy5lbWl0KCd3aXphcmQtdHJpZ2dlcicsICdwaGFzZTRfY29tcGxldGUnKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBzdGVwKHJhd0R0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKHJhd0R0LCAwLjEpO1xuICAgIGlmICh0aGlzLnBhdXNlZCAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBjb25zdCBlZmZlY3RpdmVEdCA9IHRoaXMuc2NyZWVuID09PSAncGxheWluZycgPyBkdCAqIHRoaXMuc3BlZWRNdWx0aXBsaWVyIDogZHQgKiAwLjc7XG4gICAgdGhpcy5zaW1UaW1lICs9IGVmZmVjdGl2ZUR0O1xuXG4gICAgLy8gMS4gVXBkYXRlIGRlYnJpcyBkaXNrIG1vdGVzXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMuZGVicmlzTW90ZXMpIHtcbiAgICAgIG0uYW5nbGUgKz0gbS5zcGVlZCAqIGVmZmVjdGl2ZUR0O1xuICAgIH1cblxuICAgIC8vIDIuIFVwZGF0ZSBCZXRhIFBpY3RvcmlzIGJcbiAgICB0aGlzLmJldGFQaWNCLmFuZ2xlICs9IHRoaXMuYmV0YVBpY0Iuc3BlZWQgKiBlZmZlY3RpdmVEdDtcbiAgICB0aGlzLmJldGFQaWNCLnggPSBNYXRoLmNvcyh0aGlzLmJldGFQaWNCLmFuZ2xlKSAqIHRoaXMuYmV0YVBpY0Iuc2VtaU1ham9yWDtcbiAgICB0aGlzLmJldGFQaWNCLnkgPSBNYXRoLnNpbih0aGlzLmJldGFQaWNCLmFuZ2xlKSAqIHRoaXMuYmV0YVBpY0IudGlsdFk7XG4gICAgdGhpcy5iZXRhUGljQi56ID0gTWF0aC5zaW4odGhpcy5iZXRhUGljQi5hbmdsZSk7XG5cbiAgICAvLyBSZWNoYXJnZSBTaGVwaGVyZCBQdWxzZVxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMuc2hlcGhlcmRDaGFyZ2UgPCAxLjApIHtcbiAgICAgIHRoaXMuc2hlcGhlcmRDaGFyZ2UgPSBNYXRoLm1pbigxLjAsIHRoaXMuc2hlcGhlcmRDaGFyZ2UgKyBlZmZlY3RpdmVEdCAvIDcuNSk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHNoZXBoZXJkIHdhdmUgdmlzdWFsc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnNoZXBoZXJkV2F2ZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHcgPSB0aGlzLnNoZXBoZXJkV2F2ZXNbaV07XG4gICAgICB3LnJhZGl1cyArPSBlZmZlY3RpdmVEdCAqIDAuNDg7XG4gICAgICB3LmFscGhhIC09IGVmZmVjdGl2ZUR0ICogMC43NTtcbiAgICAgIGlmICh3LmFscGhhIDw9IDApIHRoaXMuc2hlcGhlcmRXYXZlcy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuXG4gICAgLy8gMy4gVXBkYXRlIGlubmVyIHJvY2t5IHdvcmxkc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBsYW5ldHMpIHtcbiAgICAgIHAucGhhc2UgKz0gcC5vcmJpdFNwZWVkICogZWZmZWN0aXZlRHQ7XG4gICAgICBwLnggPSBNYXRoLmNvcyhwLnBoYXNlKSAqIHAuc2VtaU1ham9yQXU7XG4gICAgICBwLnkgPSBNYXRoLnNpbihwLnBoYXNlKSAqIHAuaW5jbGluYXRpb25ZO1xuICAgICAgcC56ID0gTWF0aC5zaW4ocC5waGFzZSk7XG4gICAgfVxuXG4gICAgLy8gNC4gU3Bhd24gJiB1cGRhdGUgZGl2aW5nIGV4b2NvbWV0c1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnNwYXduQ29vbGRvd24gLT0gZWZmZWN0aXZlRHQ7XG4gICAgICBjb25zdCBhY3RpdmVDb21ldHMgPSB0aGlzLmNvbWV0cy5sZW5ndGg7XG4gICAgICBpZiAodGhpcy5zcGF3bkNvb2xkb3duIDw9IDAgJiYgYWN0aXZlQ29tZXRzIDwgOCkge1xuICAgICAgICBjb25zdCBuZWVkc1RyYW5zaXQgPSB0aGlzLmdldEFjdGl2ZURpcHMoKS5sZW5ndGggPCAyO1xuICAgICAgICB0aGlzLnNwYXduQ29tZXQoeyB3aWxsVHJhbnNpdDogbmVlZHNUcmFuc2l0IHx8IHRoaXMucmFuZCgpID4gMC4zNSB9KTtcbiAgICAgICAgdGhpcy5zcGF3bkNvb2xkb3duID0gNC42ICsgdGhpcy5yYW5kKCkgKiAyLjQ7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLmNvbWV0cy5sZW5ndGggPCAzKSB7XG4gICAgICB0aGlzLnNwYXduQ29tZXQoeyB3aWxsVHJhbnNpdDogZmFsc2UsIHN0YXJ0VDogLTAuOSB9KTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5jb21ldHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmNvbWV0c1tpXTtcbiAgICAgIC8vIFNsb3cgZG93biB0dXRvcmlhbCBjb21ldCBuZWFyIHBlcmloZWxpb24gc28gc3R1ZGVudCBoYXMgcGxlbnR5IG9mIHRpbWUgdG8gc3BvdCAmIGNsaWNrIGl0XG4gICAgICBsZXQgc3BlZWRGYWN0b3IgPSAxLjA7XG4gICAgICBpZiAoYy5pc1R1dG9yaWFsICYmICFjLmxvZ2dlZCAmJiBjLnQgPiAtMC4wMiAmJiBjLnQgPCAwLjI1KSB7XG4gICAgICAgIHNwZWVkRmFjdG9yID0gMC4xNjtcbiAgICAgIH1cbiAgICAgIGMudCArPSBjLnNwZWVkICogc3BlZWRGYWN0b3IgKiBlZmZlY3RpdmVEdDtcbiAgICAgIHRoaXMudXBkYXRlQ29tZXRLaW5lbWF0aWNzKGMpO1xuXG4gICAgICAvLyBUcmlnZ2VyIHNoYXJrLWZpbiB0cmFuc2l0IGRpcCBhcyBjb21ldCBjcm9zc2VzIGluIGZyb250IG9mIEJldGEgUGljdG9yaXMgKHQgY3Jvc3NlcyAtMC4wNSlcbiAgICAgIGlmIChcbiAgICAgICAgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJlxuICAgICAgICBjLndpbGxUcmFuc2l0ICYmXG4gICAgICAgICFjLmRpcFRyaWdnZXJlZCAmJlxuICAgICAgICBjLnQgPj0gLTAuMDUgJiZcbiAgICAgICAgYy50IDw9IDAuMTJcbiAgICAgICkge1xuICAgICAgICB0aGlzLnRyaWdnZXJEaXBGb3JDb21ldChjKTtcbiAgICAgIH1cblxuICAgICAgaWYgKGMudCA+IDEuMDUpIHtcbiAgICAgICAgdGhpcy5jb21ldHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDUuIENvbXB1dGUgbGl2ZSBTaGFyay1GaW4gTGlnaHQgQ3VydmUgZmx1eCAmIENhIElJIFJlZHNoaWZ0IHZlbG9jaXR5XG4gICAgbGV0IGZsdXhEcm9wID0gMDtcbiAgICBsZXQgZG9taW5hbnREaXBJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IHBlYWtSZWRzaGlmdCA9IDA7XG5cbiAgICBmb3IgKGNvbnN0IGRpcCBvZiB0aGlzLmRpcHMpIHtcbiAgICAgIGNvbnN0IGFnZSA9IHRoaXMuc2ltVGltZSAtIGRpcC5zdGFydFRpbWU7XG4gICAgICBjb25zdCB0b3RhbFdpbmRvdyA9IDAuNDUgKyBkaXAuZWdyZXNzRHVyYXRpb24gKyAzLjI7XG5cbiAgICAgIGlmIChhZ2UgPj0gMCAmJiBhZ2UgPCAwLjQ1ICsgZGlwLmVncmVzc0R1cmF0aW9uKSB7XG4gICAgICAgIGxldCBsb2NhbERyb3AgPSAwO1xuICAgICAgICBpZiAoYWdlIDwgMC40NSkge1xuICAgICAgICAgIC8vIFNoYXJwIGluZ3Jlc3Mgb2YgY29tZXQgbnVjbGV1cy9jb21hXG4gICAgICAgICAgbG9jYWxEcm9wID0gZGlwLmRlcHRoICogTWF0aC5wb3coYWdlIC8gMC40NSwgMC42Mik7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gR3JhZHVhbCBhc3ltbWV0cmljIHNoYXJrLWZpbiB0YWlsIGVncmVzc1xuICAgICAgICAgIGNvbnN0IGVncmVzc1QgPSBhZ2UgLSAwLjQ1O1xuICAgICAgICAgIGxvY2FsRHJvcCA9IGRpcC5kZXB0aCAqIE1hdGguZXhwKC1lZ3Jlc3NUIC8gKGRpcC5lZ3Jlc3NEdXJhdGlvbiAqIDAuMzYpKTtcbiAgICAgICAgfVxuICAgICAgICBmbHV4RHJvcCArPSBsb2NhbERyb3A7XG4gICAgICAgIGlmIChsb2NhbERyb3AgPiAwLjAwNCAmJiAhZGlwLmxvZ2dlZCkge1xuICAgICAgICAgIGRvbWluYW50RGlwSWQgPSBkaXAuaWQ7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGxvY2FsRHJvcCA+IDAuMDAzKSB7XG4gICAgICAgICAgcGVha1JlZHNoaWZ0ID0gTWF0aC5tYXgocGVha1JlZHNoaWZ0LCBkaXAucmVkc2hpZnRLbVMgKiBNYXRoLm1pbigxLCBsb2NhbERyb3AgLyAoZGlwLmRlcHRoICogMC41NSkpKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBFeHBpcmUgdW5sb2dnZWQgZGlwcyBhZnRlciBnZW5lcm91cyB3aW5kb3cgKG5ldmVyIGV4cGlyZSBhY3RpdmUgdHV0b3JpYWwgZGlwKVxuICAgICAgY29uc3QgY29tZXQgPSB0aGlzLmNvbWV0cy5maW5kKChjKSA9PiBjLmlkID09PSBkaXAuY29tZXRJZCk7XG4gICAgICBjb25zdCBpc1R1dCA9IGNvbWV0Py5pc1R1dG9yaWFsO1xuICAgICAgaWYgKCFkaXAubG9nZ2VkICYmICFkaXAuZXhwaXJlZCAmJiAhaXNUdXQgJiYgYWdlID4gdG90YWxXaW5kb3cgKyAzLjApIHtcbiAgICAgICAgZGlwLmV4cGlyZWQgPSB0cnVlO1xuICAgICAgICBpZiAodGhpcy5zZWxlY3RlZERpcElkID09PSBkaXAuaWQpIHtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkRGlwSWQgPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2xlYW4gdmVyeSBvbGQgZGlwc1xuICAgIGlmICh0aGlzLmRpcHMubGVuZ3RoID4gMjQpIHtcbiAgICAgIHRoaXMuZGlwcyA9IHRoaXMuZGlwcy5maWx0ZXIoKGQpID0+IHRoaXMuc2ltVGltZSAtIGQuc3RhcnRUaW1lIDwgdGhpcy5tYXhDdXJ2ZVdpbmRvd1NlYyArIDQpO1xuICAgIH1cblxuICAgIGNvbnN0IG5vaXNlID0gKE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDE5LjMpICogMC41ICsgTWF0aC5jb3ModGhpcy5zaW1UaW1lICogMzEuNykgKiAwLjUpICogMC4wMDA3O1xuICAgIHRoaXMuY3VycmVudEZsdXggPSBNYXRoLm1heCgwLjkyLCAxLjAgLSBmbHV4RHJvcCArIG5vaXNlKTtcbiAgICB0aGlzLmN1cnJlbnRSZWRzaGlmdEttUyA9IE1hdGgucm91bmQocGVha1JlZHNoaWZ0KTtcblxuICAgIC8vIFJlY29yZCBsaWdodCBjdXJ2ZSBzYW1wbGVzIGF0IH4xMiBIeiBzaW0gdGltZVxuICAgIHRoaXMuc2FtcGxlQWNjdW0gKz0gZWZmZWN0aXZlRHQ7XG4gICAgaWYgKHRoaXMuc2FtcGxlQWNjdW0gPj0gMC4wOCkge1xuICAgICAgdGhpcy5zYW1wbGVBY2N1bSA9IDA7XG4gICAgICB0aGlzLmxpZ2h0Q3VydmUucHVzaCh7XG4gICAgICAgIHNpbVRpbWU6IHRoaXMuc2ltVGltZSxcbiAgICAgICAgZmx1eDogdGhpcy5jdXJyZW50Rmx1eCxcbiAgICAgICAgZGlwSWQ6IGRvbWluYW50RGlwSWQsXG4gICAgICB9KTtcbiAgICAgIGNvbnN0IGN1dG9mZiA9IHRoaXMuc2ltVGltZSAtIHRoaXMubWF4Q3VydmVXaW5kb3dTZWM7XG4gICAgICB3aGlsZSAodGhpcy5saWdodEN1cnZlLmxlbmd0aCA+IDIgJiYgdGhpcy5saWdodEN1cnZlWzBdLnNpbVRpbWUgPCBjdXRvZmYpIHtcbiAgICAgICAgdGhpcy5saWdodEN1cnZlLnNoaWZ0KCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNi4gVXBkYXRlIEgyTyB3YXRlciBkZWxpdmVyeSBhcmNzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMud2F0ZXJBcmNzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBhcmMgPSB0aGlzLndhdGVyQXJjc1tpXTtcbiAgICAgIGFyYy5wcm9ncmVzcyArPSBkdCAqIDEuMTU7XG4gICAgICBpZiAoYXJjLnByb2dyZXNzID49IDEuMCkge1xuICAgICAgICB0aGlzLmVtaXQoJ3dhdGVyLWRlbGl2ZXJlZCcsIGFyYyk7XG4gICAgICAgIHRoaXMud2F0ZXJBcmNzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBnZXRTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgbG9nZ2VkQ29tZXRzOiB0aGlzLmxvZ2dlZENvbWV0cyxcbiAgICAgIGgyb0RlbGl2ZXJlZDogdGhpcy5oMm9EZWxpdmVyZWQsXG4gICAgICBwaGFzZTogdGhpcy5waGFzZSxcbiAgICAgIHBhdXNlZDogdGhpcy5wYXVzZWQsXG4gICAgICBzcGVlZE11bHRpcGxpZXI6IHRoaXMuc3BlZWRNdWx0aXBsaWVyLFxuICAgICAgcGljMUh5ZHJhdGlvbjogTWF0aC5yb3VuZCh0aGlzLnBsYW5ldHNbMF0uaHlkcmF0aW9uKSxcbiAgICAgIHBpYzJIeWRyYXRpb246IE1hdGgucm91bmQodGhpcy5wbGFuZXRzWzFdLmh5ZHJhdGlvbiksXG4gICAgICBwaWMyVW5sb2NrZWQ6IHRoaXMucGxhbmV0c1sxXS51bmxvY2tlZCxcbiAgICAgIGFjdGl2ZURpcENvdW50OiB0aGlzLmdldEFjdGl2ZURpcHMoKS5sZW5ndGgsXG4gICAgICBzZWxlY3RlZERpcElkOiB0aGlzLnNlbGVjdGVkRGlwSWQsXG4gICAgICBzaGVwaGVyZENoYXJnZTogTWF0aC5yb3VuZCh0aGlzLnNoZXBoZXJkQ2hhcmdlICogMTAwKSAvIDEwMCxcbiAgICAgIGN1cnJlbnRSZWRzaGlmdEttUzogdGhpcy5jdXJyZW50UmVkc2hpZnRLbVMsXG4gICAgICB0dXRvcmlhbEFjdGl2ZTogdGhpcy50dXRvcmlhbEFjdGl2ZSxcbiAgICAgIHR1dG9yaWFsU3RlcEluZGV4OiB0aGlzLnR1dG9yaWFsU3RlcEluZGV4LFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5iZXRhUGljQi54ICogMTAwKSAvIDEwMCxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLmJldGFQaWNCLnkgKiAxMDApIC8gMTAwLFxuICAgICAgICBhY3RpdmVDb21ldHM6IHRoaXMuY29tZXRzLmxlbmd0aCxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB0eXBlIHsgT3JiaXRhbEVuZ2luZSB9IGZyb20gJy4uL3NpbXVsYXRpb24vT3JiaXRhbEVuZ2luZSc7XG5cbmludGVyZmFjZSBDb21ldFZpc3VhbCB7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbn1cblxuZXhwb3J0IGNsYXNzIE9ic2VydmF0b3J5U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGVuZ2luZSE6IE9yYml0YWxFbmdpbmU7XG4gIHByaXZhdGUgb25Db21ldFNlbGVjdGVkITogKGNvbWV0SWQ6IHN0cmluZykgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvblNoZXBoZXJkQ2xpY2tlZCE6ICgpID0+IHZvaWQ7XG5cbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGRpc2tHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBiYWNrTW90ZXNHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmcm9udE1vdGVzR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdGFpbEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSBzdGFyU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHN0YXJDb3JvbmEhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG5cbiAgcHJpdmF0ZSBiZXRhUGljQlNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBiZXRhUGljQkxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBwaWMxRHJ5ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHBpYzFIeWRyYXRlZCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwaWMxTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIHBpYzJEcnkhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcGljMkh5ZHJhdGVkITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHBpYzJMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgY29tZXRWaXN1YWxzID0gbmV3IE1hcDxzdHJpbmcsIENvbWV0VmlzdWFsPigpO1xuXG4gIC8vIExheW91dCBwYXJhbWV0ZXJzIGNvbXB1dGVkIGZyb20gdmlld3BvcnQgc2l6ZVxuICBwcml2YXRlIGNlbnRlclggPSA2NDA7XG4gIHByaXZhdGUgY2VudGVyWSA9IDI4MDtcbiAgcHJpdmF0ZSBvcmJpdFNjYWxlWCA9IDQ4MDtcbiAgcHJpdmF0ZSBvcmJpdFNjYWxlWSA9IDI4MDtcbiAgcHJpdmF0ZSB1bml0U2NhbGUgPSAxO1xuXG4gIHByaXZhdGUgb25SZXNpemVCb3VuZD86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ09ic2VydmF0b3J5U2NlbmUnIH0pO1xuICB9XG5cbiAgaW5pdChkYXRhOiB7XG4gICAgZW5naW5lOiBPcmJpdGFsRW5naW5lO1xuICAgIG9uQ29tZXRTZWxlY3RlZDogKGNvbWV0SWQ6IHN0cmluZykgPT4gdm9pZDtcbiAgICBvblNoZXBoZXJkQ2xpY2tlZDogKCkgPT4gdm9pZDtcbiAgfSk6IHZvaWQge1xuICAgIHRoaXMuZW5naW5lID0gZGF0YS5lbmdpbmU7XG4gICAgdGhpcy5vbkNvbWV0U2VsZWN0ZWQgPSBkYXRhLm9uQ29tZXRTZWxlY3RlZDtcbiAgICB0aGlzLm9uU2hlcGhlcmRDbGlja2VkID0gZGF0YS5vblNoZXBoZXJkQ2xpY2tlZDtcbiAgICB0aGlzLmNvbWV0VmlzdWFscy5jbGVhcigpO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NwYWNlX2JhY2tkcm9wJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9zcGFjZV9iYWNrZHJvcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N0YXInLCAnYXNzZXRzL3Nwcml0ZXMvYmV0YV9waWN0b3Jpc19zdGFyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmV0YV9waWNfYicsICdhc3NldHMvc3ByaXRlcy9iZXRhX3BpY3RvcmlzX2IucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdyb2NreV9kcnknLCAnYXNzZXRzL3Nwcml0ZXMvcm9ja3lfd29ybGRfZHJ5LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncm9ja3lfaHlkcmF0ZWQnLCAnYXNzZXRzL3Nwcml0ZXMvcm9ja3lfd29ybGRfaHlkcmF0ZWQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjb21ldF9udWNsZXVzJywgJ2Fzc2V0cy9zcHJpdGVzL2V4b2NvbWV0X251Y2xldXMucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gMC4gU21vb3RoIHJhZGlhbCBjb3JvbmEgZ2xvdyB0ZXh0dXJlIChwb3dlci1vZi10d28gMjU2eDI1NilcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdzdGFyX2Nvcm9uYV9nbG93JykpIHtcbiAgICAgIGNvbnN0IHRleCA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCdzdGFyX2Nvcm9uYV9nbG93JywgMjU2LCAyNTYpO1xuICAgICAgaWYgKHRleCkge1xuICAgICAgICBjb25zdCBjdHggPSB0ZXguZ2V0Q29udGV4dCgpO1xuICAgICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDEyOCwgMTI4LCAxMiwgMTI4LCAxMjgsIDEyNik7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuMCwgJ3JnYmEoMjU1LCAyNTIsIDIzNSwgMC44NSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC4yOCwgJ3JnYmEoMTI1LCAyMTEsIDI1MiwgMC41MiknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC42MiwgJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjE2KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLjAsICdyZ2JhKDU2LCAxODksIDI0OCwgMC4wKScpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIDI1NiwgMjU2KTtcbiAgICAgICAgdGV4LnJlZnJlc2goKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAxLiBEZWVwIHNwYWNlIGJhY2tkcm9wXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3NwYWNlX2JhY2tkcm9wJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIDIuIExheWVyZWQgb3JiaXRhbCBncmFwaGljc1xuICAgIHRoaXMuZGlza0dyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLmJhY2tNb3Rlc0dyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcbiAgICB0aGlzLnN0YXJDb3JvbmEgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdzdGFyX2Nvcm9uYV9nbG93JylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERClcbiAgICAgIC5zZXREZXB0aCg5KTtcblxuICAgIC8vIDMuIEJldGEgUGljdG9yaXMgU3RhclxuICAgIHRoaXMuc3RhclNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzdGFyJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgxMCk7XG5cbiAgICAvLyA0LiBJbm5lciBSb2NreSBXb3JsZHMgKFBpYy0xICYgUGljLTIpXG4gICAgdGhpcy5waWMxRHJ5ID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3JvY2t5X2RyeScpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMTIpO1xuICAgIHRoaXMucGljMUh5ZHJhdGVkID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3JvY2t5X2h5ZHJhdGVkJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgxMykuc2V0QWxwaGEoMCk7XG4gICAgdGhpcy5waWMxTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1BpYy0xJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhIFBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2JhZTZmZCcsXG4gICAgICAgIHN0cm9rZTogJyMwNDA5MTYnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAuc2V0RGVwdGgoMjIpO1xuXG4gICAgdGhpcy5waWMyRHJ5ID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3JvY2t5X2RyeScpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMTIpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMucGljMkh5ZHJhdGVkID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAncm9ja3lfaHlkcmF0ZWQnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMylcbiAgICAgIC5zZXRBbHBoYSgwKVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMucGljMkxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdQaWMtMicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYSBQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNhN2YzZDAnLFxuICAgICAgICBzdHJva2U6ICcjMDQwOTE2JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgLnNldERlcHRoKDIyKVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gNS4gR2lhbnQgU2hlcGhlcmQgUGxhbmV0IEJldGEgUGljdG9yaXMgYlxuICAgIHRoaXMuYmV0YVBpY0JTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYmV0YV9waWNfYicpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMTUpO1xuICAgIHRoaXMuYmV0YVBpY0JMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQmV0YSBQaWMgYicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYSBQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZGU2OGEnLFxuICAgICAgICBzdHJva2U6ICcjMDQwOTE2JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgLnNldERlcHRoKDIyKTtcblxuICAgIC8vIDYuIEZyb250IGRlYnJpcyBtb3RlcywgY29tZXQgdGFpbHMgJiB3YXRlciBkZWxpdmVyeSBGWFxuICAgIHRoaXMuZnJvbnRNb3Rlc0dyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNik7XG4gICAgdGhpcy50YWlsR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE3KTtcbiAgICB0aGlzLmZ4R3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDI0KTtcblxuICAgIC8vIFBvaW50ZXIgaW50ZXJhY3Rpb24gZm9yIGNsaWNraW5nIGNvbWV0cyBvciBCZXRhIFBpY3RvcmlzIGJcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuZW5naW5lLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLmhhbmRsZVdvcmxkQ2xpY2socG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgIH0pO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSBsYXlvdXRcbiAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLm9uUmVzaXplQm91bmQgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0U2NlbmUoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5vblJlc2l6ZUJvdW5kKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgICAgICB0aGlzLm9uUmVzaXplQm91bmQgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICBmb3IgKGNvbnN0IHZpcyBvZiB0aGlzLmNvbWV0VmlzdWFscy52YWx1ZXMoKSkge1xuICAgICAgICB2aXMuY29udGFpbmVyLmRlc3Ryb3kodHJ1ZSk7XG4gICAgICB9XG4gICAgICB0aGlzLmNvbWV0VmlzdWFscy5jbGVhcigpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRTY2VuZSh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHcgPSBNYXRoLm1heCh3aWR0aCwgMzIwKTtcbiAgICBjb25zdCBoID0gTWF0aC5tYXgoaGVpZ2h0LCAzMjApO1xuXG4gICAgLy8gQ292ZXIgYmFja2dyb3VuZCBwcm9wb3J0aW9uYWxseVxuICAgIGNvbnN0IGJnVGV4ID0gdGhpcy50ZXh0dXJlcy5nZXQoJ3NwYWNlX2JhY2tkcm9wJykuZ2V0U291cmNlSW1hZ2UoKTtcbiAgICBjb25zdCBiZ1cgPSBiZ1RleCA/IGJnVGV4LndpZHRoIDogMjA0ODtcbiAgICBjb25zdCBiZ0ggPSBiZ1RleCA/IGJnVGV4LmhlaWdodCA6IDEwMjQ7XG4gICAgY29uc3QgY292ZXJTY2FsZSA9IE1hdGgubWF4KHcgLyBiZ1csIGggLyBiZ0gpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC41KS5zZXRTY2FsZShjb3ZlclNjYWxlKTtcblxuICAgIC8vIFBvc2l0aW9uIHRoZSBlZGdlLW9uIG9yYml0YWwgcGxhbmUgY29tZm9ydGFibHkgYWJvdmUgdGhlIGJvdHRvbSBkb2NrXG4gICAgY29uc3QgaXNOYXJyb3cgPSB3IDwgODIwO1xuICAgIHRoaXMuY2VudGVyWCA9IHcgKiAwLjU7XG4gICAgdGhpcy5jZW50ZXJZID0gaXNOYXJyb3cgPyBoICogMC4zNiA6IGggKiAwLjQxO1xuXG4gICAgdGhpcy5vcmJpdFNjYWxlWCA9IE1hdGgubWluKHcgKiAwLjQ1LCA1ODApO1xuICAgIHRoaXMub3JiaXRTY2FsZVkgPSBNYXRoLm1pbihoICogMC4yOCwgMjIwKTtcbiAgICB0aGlzLnVuaXRTY2FsZSA9IE1hdGgubWF4KDAuNTgsIE1hdGgubWluKDEuMTIsIE1hdGgubWluKHcgLyAxMTgwLCBoIC8gNjgwKSkpO1xuXG4gICAgLy8gU2l6ZSBjZWxlc3RpYWwgYm9kaWVzIGNsZWFubHkgcmVsYXRpdmUgdG8gdmlld3BvcnRcbiAgICB0aGlzLnN0YXJTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclkpLnNldFNjYWxlKDAuMjggKiB0aGlzLnVuaXRTY2FsZSk7XG4gICAgY29uc3QgYlNjYWxlID0gMC4yMiAqIHRoaXMudW5pdFNjYWxlO1xuICAgIHRoaXMuYmV0YVBpY0JTcHJpdGUuc2V0U2NhbGUoYlNjYWxlKTtcbiAgICBjb25zdCBwMVNjYWxlID0gMC4xMzUgKiB0aGlzLnVuaXRTY2FsZTtcbiAgICB0aGlzLnBpYzFEcnkuc2V0U2NhbGUocDFTY2FsZSk7XG4gICAgdGhpcy5waWMxSHlkcmF0ZWQuc2V0U2NhbGUocDFTY2FsZSk7XG4gICAgY29uc3QgcDJTY2FsZSA9IDAuMTQ1ICogdGhpcy51bml0U2NhbGU7XG4gICAgdGhpcy5waWMyRHJ5LnNldFNjYWxlKHAyU2NhbGUpO1xuICAgIHRoaXMucGljMkh5ZHJhdGVkLnNldFNjYWxlKHAyU2NhbGUpO1xuXG4gICAgdGhpcy5kcmF3RGVicmlzRGlza0JhY2tkcm9wKCk7XG4gIH1cblxuICBwcml2YXRlIHRvU2NyZWVuKG54OiBudW1iZXIsIG55OiBudW1iZXIpOiB7IHN4OiBudW1iZXI7IHN5OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHN4OiB0aGlzLmNlbnRlclggKyBueCAqIHRoaXMub3JiaXRTY2FsZVgsXG4gICAgICBzeTogdGhpcy5jZW50ZXJZICsgbnkgKiB0aGlzLm9yYml0U2NhbGVZLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGRyYXdEZWJyaXNEaXNrQmFja2Ryb3AoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZGlza0dyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIEx1bWlub3VzIGVkZ2Utb24gZGVicmlzIGRpc2sgYmFuZHMgKHdpZGUgaWN5LWJsdWUgJiB3YXJtIGlubmVyIGR1c3QgZ2xvdylcbiAgICBjb25zdCByeE91dGVyID0gdGhpcy5vcmJpdFNjYWxlWCAqIDEuMDQ7XG4gICAgY29uc3QgcnlPdXRlciA9IHRoaXMub3JiaXRTY2FsZVkgKiAwLjI0O1xuXG4gICAgLy8gT3V0ZXIgaWN5IGhhbG9cbiAgICBnLmZpbGxTdHlsZSgweDM4YmRmOCwgMC4wNTUpO1xuICAgIGcuZmlsbEVsbGlwc2UodGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclksIHJ4T3V0ZXIgKiAyLjA1LCByeU91dGVyICogMi41KTtcbiAgICBnLmZpbGxTdHlsZSgweDdkZDNmYywgMC4wNzUpO1xuICAgIGcuZmlsbEVsbGlwc2UodGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclksIHJ4T3V0ZXIgKiAxLjc4LCByeU91dGVyICogMS40NSk7XG4gICAgLy8gV2FybSBpbm5lciBkdXN0IHBsYW5lXG4gICAgZy5maWxsU3R5bGUoMHhmZmJlNWMsIDAuMDUpO1xuICAgIGcuZmlsbEVsbGlwc2UodGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclksIHJ4T3V0ZXIgKiAwLjkyLCByeU91dGVyICogMC43OCk7XG5cbiAgICAvLyBTdWJ0bGUgZWRnZS1vbiBvcmJpdGFsIGd1aWRlIGVsbGlwc2VzXG4gICAgZy5saW5lU3R5bGUoMSwgMHg1ZWU2ZmYsIDAuMTYpO1xuICAgIGcuc3Ryb2tlRWxsaXBzZShcbiAgICAgIHRoaXMuY2VudGVyWCxcbiAgICAgIHRoaXMuY2VudGVyWSxcbiAgICAgIHRoaXMuZW5naW5lLnBsYW5ldHNbMF0uc2VtaU1ham9yQXUgKiB0aGlzLm9yYml0U2NhbGVYICogMixcbiAgICAgIHRoaXMuZW5naW5lLnBsYW5ldHNbMF0uaW5jbGluYXRpb25ZICogdGhpcy5vcmJpdFNjYWxlWSAqIDIsXG4gICAgKTtcblxuICAgIGlmICh0aGlzLmVuZ2luZS5wbGFuZXRzWzFdLnVubG9ja2VkKSB7XG4gICAgICBnLmxpbmVTdHlsZSgxLCAweDM0ZDM5OSwgMC4xNik7XG4gICAgICBnLnN0cm9rZUVsbGlwc2UoXG4gICAgICAgIHRoaXMuY2VudGVyWCxcbiAgICAgICAgdGhpcy5jZW50ZXJZLFxuICAgICAgICB0aGlzLmVuZ2luZS5wbGFuZXRzWzFdLnNlbWlNYWpvckF1ICogdGhpcy5vcmJpdFNjYWxlWCAqIDIsXG4gICAgICAgIHRoaXMuZW5naW5lLnBsYW5ldHNbMV0uaW5jbGluYXRpb25ZICogdGhpcy5vcmJpdFNjYWxlWSAqIDIsXG4gICAgICApO1xuICAgIH1cblxuICAgIGcubGluZVN0eWxlKDEuMiwgMHhmZmJlNWMsIDAuMik7XG4gICAgZy5zdHJva2VFbGxpcHNlKFxuICAgICAgdGhpcy5jZW50ZXJYLFxuICAgICAgdGhpcy5jZW50ZXJZLFxuICAgICAgdGhpcy5lbmdpbmUuYmV0YVBpY0Iuc2VtaU1ham9yWCAqIHRoaXMub3JiaXRTY2FsZVggKiAyLFxuICAgICAgdGhpcy5lbmdpbmUuYmV0YVBpY0IudGlsdFkgKiB0aGlzLm9yYml0U2NhbGVZICogMixcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVXb3JsZENsaWNrKHB4OiBudW1iZXIsIHB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyAxLiBDaGVjayBkaXZpbmcgZXhvY29tZXRzIGZpcnN0IChnZW5lcm91cyB0b3VjaC1mcmllbmRseSA0NnB4IGhpdCByYWRpdXMpXG4gICAgbGV0IGJlc3RDb21ldElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSA0ODtcblxuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmVuZ2luZS5jb21ldHMpIHtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMudG9TY3JlZW4oYy54LCBjLnkpO1xuICAgICAgY29uc3QgZCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4ocHgsIHB5LCBwb3Muc3gsIHBvcy5zeSk7XG4gICAgICAvLyBQcmlvcml0aXplIHVubG9nZ2VkIHRyYW5zaXRpbmcgY29tZXRzIHNsaWdodGx5XG4gICAgICBjb25zdCBwcmlvcml0eUJpYXMgPSBjLmRpcFRyaWdnZXJlZCAmJiAhYy5sb2dnZWQgPyAtMTIgOiAwO1xuICAgICAgaWYgKGQgKyBwcmlvcml0eUJpYXMgPCBiZXN0RGlzdCkge1xuICAgICAgICBiZXN0RGlzdCA9IGQgKyBwcmlvcml0eUJpYXM7XG4gICAgICAgIGJlc3RDb21ldElkID0gYy5pZDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoYmVzdENvbWV0SWQpIHtcbiAgICAgIHRoaXMub25Db21ldFNlbGVjdGVkKGJlc3RDb21ldElkKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyAyLiBDaGVjayBCZXRhIFBpY3RvcmlzIGIgY2xpY2sgdG8gdHJpZ2dlciBTaGVwaGVyZCBQdWxzZVxuICAgIGNvbnN0IGJQb3MgPSB0aGlzLnRvU2NyZWVuKHRoaXMuZW5naW5lLmJldGFQaWNCLngsIHRoaXMuZW5naW5lLmJldGFQaWNCLnkpO1xuICAgIGNvbnN0IGJEaXN0ID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihweCwgcHksIGJQb3Muc3gsIGJQb3Muc3kpO1xuICAgIGlmIChiRGlzdCA8PSA0Nikge1xuICAgICAgdGhpcy5vblNoZXBoZXJkQ2xpY2tlZCgpO1xuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuZW5naW5lLnN0ZXAoZHQpO1xuICAgIHRoaXMucmVuZGVyU3lzdGVtKCk7XG4gIH1cblxuICByZW5kZXJTeXN0ZW0oKTogdm9pZCB7XG4gICAgY29uc3Qgc2ltVCA9IHRoaXMuZW5naW5lLnNpbVRpbWU7XG5cbiAgICAvLyBSZWRyYXcgc3VidGxlIG9yYml0IHJpbmdzIGlmIFBpYy0yIGp1c3QgdW5sb2NrZWRcbiAgICBpZiAodGhpcy5lbmdpbmUucGxhbmV0c1sxXS51bmxvY2tlZCAmJiAhdGhpcy5waWMyRHJ5LnZpc2libGUpIHtcbiAgICAgIHRoaXMucGljMkRyeS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdGhpcy5waWMySHlkcmF0ZWQuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIHRoaXMucGljMkxhYmVsLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLmRyYXdEZWJyaXNEaXNrQmFja2Ryb3AoKTtcbiAgICB9XG5cbiAgICAvLyAxLiBTdGFyIGNvcm9uYSBwdWxzZSAoc21vb3RoIGFkZGl0aXZlIHJhZGlhbCBoYWxvKVxuICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHNpbVQgKiAyLjQpICogMC4wNTU7XG4gICAgdGhpcy5zdGFyQ29yb25hLnNldFBvc2l0aW9uKHRoaXMuY2VudGVyWCwgdGhpcy5jZW50ZXJZKS5zZXRTY2FsZSgwLjk1ICogdGhpcy51bml0U2NhbGUgKiBwdWxzZSk7XG4gICAgdGhpcy5zdGFyU3ByaXRlLnJvdGF0aW9uID0gc2ltVCAqIDAuMDQ7XG5cbiAgICAvLyAyLiBSZW5kZXIgZGVicmlzIGRpc2sgbW90ZXMgc3BsaXQgYnkgZGVwdGggKGJlaGluZCBzdGFyIHZzIGluIGZyb250KVxuICAgIGNvbnN0IGJhY2tHID0gdGhpcy5iYWNrTW90ZXNHcmFwaGljcztcbiAgICBjb25zdCBmcm9udEcgPSB0aGlzLmZyb250TW90ZXNHcmFwaGljcztcbiAgICBiYWNrRy5jbGVhcigpO1xuICAgIGZyb250Ry5jbGVhcigpO1xuXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMuZW5naW5lLmRlYnJpc01vdGVzKSB7XG4gICAgICBjb25zdCBueCA9IE1hdGguY29zKG0uYW5nbGUpICogbS5yYWRpdXNYO1xuICAgICAgY29uc3QgbnkgPSBNYXRoLnNpbihtLmFuZ2xlKSAqIG0udGlsdFk7XG4gICAgICBjb25zdCBueiA9IE1hdGguc2luKG0uYW5nbGUpO1xuICAgICAgY29uc3QgeyBzeCwgc3kgfSA9IHRoaXMudG9TY3JlZW4obngsIG55KTtcbiAgICAgIGNvbnN0IHRhcmdldEcgPSBueiA+PSAwID8gZnJvbnRHIDogYmFja0c7XG4gICAgICB0YXJnZXRHLmZpbGxTdHlsZShtLnRpbnQsIG0uYWxwaGEgKiAobnogPj0gMCA/IDEuMCA6IDAuNTUpKTtcbiAgICAgIHRhcmdldEcuZmlsbENpcmNsZShzeCwgc3ksIG0uc2l6ZSAqIHRoaXMudW5pdFNjYWxlKTtcbiAgICB9XG5cbiAgICAvLyAzLiBQb3NpdGlvbiBCZXRhIFBpY3RvcmlzIGIgd2l0aCBkZXB0aCBzb3J0aW5nXG4gICAgY29uc3QgYiA9IHRoaXMuZW5naW5lLmJldGFQaWNCO1xuICAgIGNvbnN0IGJQb3MgPSB0aGlzLnRvU2NyZWVuKGIueCwgYi55KTtcbiAgICBjb25zdCBiRGVwdGggPSBiLnogPj0gMCA/IDE1IDogNjtcbiAgICBjb25zdCBiRGVwdGhTY2FsZSA9ICgwLjIxICsgYi56ICogMC4wMjUpICogdGhpcy51bml0U2NhbGU7XG4gICAgdGhpcy5iZXRhUGljQlNwcml0ZS5zZXRQb3NpdGlvbihiUG9zLnN4LCBiUG9zLnN5KS5zZXREZXB0aChiRGVwdGgpLnNldFNjYWxlKGJEZXB0aFNjYWxlKTtcbiAgICB0aGlzLmJldGFQaWNCTGFiZWwuc2V0UG9zaXRpb24oYlBvcy5zeCwgYlBvcy5zeSArIDMwICogdGhpcy51bml0U2NhbGUpO1xuXG4gICAgLy8gNC4gUG9zaXRpb24gSW5uZXIgUm9ja3kgV29ybGRzIChQaWMtMSAmIFBpYy0yKSArIEh5ZHJhdGlvbiBibGVuZFxuICAgIGNvbnN0IHAxID0gdGhpcy5lbmdpbmUucGxhbmV0c1swXTtcbiAgICBjb25zdCBwMVBvcyA9IHRoaXMudG9TY3JlZW4ocDEueCwgcDEueSk7XG4gICAgY29uc3QgcDFEZXB0aCA9IHAxLnogPj0gMCA/IDEzIDogNztcbiAgICB0aGlzLnBpYzFEcnkuc2V0UG9zaXRpb24ocDFQb3Muc3gsIHAxUG9zLnN5KS5zZXREZXB0aChwMURlcHRoKTtcbiAgICB0aGlzLnBpYzFIeWRyYXRlZFxuICAgICAgLnNldFBvc2l0aW9uKHAxUG9zLnN4LCBwMVBvcy5zeSlcbiAgICAgIC5zZXREZXB0aChwMURlcHRoICsgMC41KVxuICAgICAgLnNldEFscGhhKHAxLmh5ZHJhdGlvbiAvIDEwMCk7XG4gICAgdGhpcy5waWMxTGFiZWwuc2V0UG9zaXRpb24ocDFQb3Muc3gsIHAxUG9zLnN5ICsgMTkgKiB0aGlzLnVuaXRTY2FsZSk7XG5cbiAgICBjb25zdCBwMiA9IHRoaXMuZW5naW5lLnBsYW5ldHNbMV07XG4gICAgaWYgKHAyLnVubG9ja2VkKSB7XG4gICAgICBjb25zdCBwMlBvcyA9IHRoaXMudG9TY3JlZW4ocDIueCwgcDIueSk7XG4gICAgICBjb25zdCBwMkRlcHRoID0gcDIueiA+PSAwID8gMTMgOiA3O1xuICAgICAgdGhpcy5waWMyRHJ5LnNldFBvc2l0aW9uKHAyUG9zLnN4LCBwMlBvcy5zeSkuc2V0RGVwdGgocDJEZXB0aCk7XG4gICAgICB0aGlzLnBpYzJIeWRyYXRlZFxuICAgICAgICAuc2V0UG9zaXRpb24ocDJQb3Muc3gsIHAyUG9zLnN5KVxuICAgICAgICAuc2V0RGVwdGgocDJEZXB0aCArIDAuNSlcbiAgICAgICAgLnNldEFscGhhKHAyLmh5ZHJhdGlvbiAvIDEwMCk7XG4gICAgICB0aGlzLnBpYzJMYWJlbC5zZXRQb3NpdGlvbihwMlBvcy5zeCwgcDJQb3Muc3kgKyAyMCAqIHRoaXMudW5pdFNjYWxlKTtcbiAgICB9XG5cbiAgICAvLyA1LiBSZW5kZXIgZGl2aW5nIGV4b2NvbWV0cyArIGR5bmFtaWMgZXZhcG9yYXRpbmcgdGFpbHMgKyB0YXJnZXQgcmV0aWNsZXNcbiAgICBjb25zdCB0YWlscyA9IHRoaXMudGFpbEdyYXBoaWNzO1xuICAgIGNvbnN0IGZ4ID0gdGhpcy5meEdyYXBoaWNzO1xuICAgIHRhaWxzLmNsZWFyKCk7XG4gICAgZnguY2xlYXIoKTtcblxuICAgIC8vIFJlYWR5LXRvLXB1bHNlIGdvbGRlbiByZXNvbmFuY2UgcmluZyBhcm91bmQgQmV0YSBQaWN0b3JpcyBiXG4gICAgaWYgKHRoaXMuZW5naW5lLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMuZW5naW5lLnNoZXBoZXJkQ2hhcmdlID49IDAuOTkpIHtcbiAgICAgIGNvbnN0IHJpbmdSID0gKDMxICsgTWF0aC5zaW4oc2ltVCAqIDQpICogMykgKiB0aGlzLnVuaXRTY2FsZTtcbiAgICAgIGZ4LmxpbmVTdHlsZSgxLjgsIDB4ZmZiZTVjLCAwLjU1ICsgTWF0aC5zaW4oc2ltVCAqIDQpICogMC4yKTtcbiAgICAgIGZ4LnN0cm9rZUNpcmNsZShiUG9zLnN4LCBiUG9zLnN5LCByaW5nUik7XG4gICAgfVxuXG4gICAgLy8gRXhwYW5kaW5nIHNoZXBoZXJkIGdyYXZpdGF0aW9uYWwgc2hvY2t3YXZlc1xuICAgIGZvciAoY29uc3QgdyBvZiB0aGlzLmVuZ2luZS5zaGVwaGVyZFdhdmVzKSB7XG4gICAgICBjb25zdCB3UG9zID0gdGhpcy50b1NjcmVlbih3LngsIHcueSk7XG4gICAgICBmeC5saW5lU3R5bGUoMi41LCAweGZmYmU1YywgTWF0aC5tYXgoMCwgdy5hbHBoYSkpO1xuICAgICAgZnguc3Ryb2tlRWxsaXBzZSh3UG9zLnN4LCB3UG9zLnN5LCB3LnJhZGl1cyAqIHRoaXMub3JiaXRTY2FsZVggKiAyLCB3LnJhZGl1cyAqIHRoaXMub3JiaXRTY2FsZVkgKiAxLjE1KTtcbiAgICB9XG5cbiAgICAvLyBPY2VhbiBoeWRyYXRpb24gYXVyYSBhcm91bmQgUGljLTEgJiBQaWMtMiB3aGVuIGh5ZHJhdGVkXG4gICAgaWYgKHAxLmh5ZHJhdGlvbiA+IDE1KSB7XG4gICAgICBmeC5saW5lU3R5bGUoMS41LCAweDM4YmRmOCwgKHAxLmh5ZHJhdGlvbiAvIDEwMCkgKiAwLjU1KTtcbiAgICAgIGZ4LnN0cm9rZUNpcmNsZShwMVBvcy5zeCwgcDFQb3Muc3ksIDIxICogdGhpcy51bml0U2NhbGUpO1xuICAgIH1cbiAgICBpZiAocDIudW5sb2NrZWQgJiYgcDIuaHlkcmF0aW9uID4gMTUpIHtcbiAgICAgIGNvbnN0IHAyUG9zID0gdGhpcy50b1NjcmVlbihwMi54LCBwMi55KTtcbiAgICAgIGZ4LmxpbmVTdHlsZSgxLjUsIDB4MzRkMzk5LCAocDIuaHlkcmF0aW9uIC8gMTAwKSAqIDAuNTUpO1xuICAgICAgZnguc3Ryb2tlQ2lyY2xlKHAyUG9zLnN4LCBwMlBvcy5zeSwgMjIgKiB0aGlzLnVuaXRTY2FsZSk7XG4gICAgfVxuXG4gICAgY29uc3QgYWN0aXZlQ29tZXRJZHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgICBjb25zdCBzZWxlY3RlZERpcCA9IHRoaXMuZW5naW5lLmRpcHMuZmluZCgoZCkgPT4gZC5pZCA9PT0gdGhpcy5lbmdpbmUuc2VsZWN0ZWREaXBJZCk7XG5cbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5lbmdpbmUuY29tZXRzKSB7XG4gICAgICBhY3RpdmVDb21ldElkcy5hZGQoYy5pZCk7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLnRvU2NyZWVuKGMueCwgYy55KTtcblxuICAgICAgbGV0IHZpcyA9IHRoaXMuY29tZXRWaXN1YWxzLmdldChjLmlkKTtcbiAgICAgIGlmICghdmlzKSB7XG4gICAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjb21ldF9udWNsZXVzJykuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICAgICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgICAgIC50ZXh0KDAsIC0xOCwgYy5sYWJlbCwge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlIE1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgICBmb250U2l6ZTogJzEwcHgnLFxuICAgICAgICAgICAgY29sb3I6ICcjZTBmN2ZmJyxcbiAgICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoNiwgMTgsIDQyLCAwLjcyKScsXG4gICAgICAgICAgICBwYWRkaW5nOiB7IHg6IDQsIHk6IDEgfSxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41LCAxKTtcbiAgICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKHBvcy5zeCwgcG9zLnN5LCBbc3ByaXRlLCBsYWJlbF0pLnNldERlcHRoKDE5KTtcbiAgICAgICAgdmlzID0geyBjb250YWluZXIsIHNwcml0ZSwgbGFiZWwgfTtcbiAgICAgICAgdGhpcy5jb21ldFZpc3VhbHMuc2V0KGMuaWQsIHZpcyk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGNvbWV0U2NhbGUgPSAoMC4wNjggKyBjLmV2YXBvcmF0aW9uICogMC4wMjgpICogdGhpcy51bml0U2NhbGU7XG4gICAgICB2aXMuY29udGFpbmVyLnNldFBvc2l0aW9uKHBvcy5zeCwgcG9zLnN5KS5zZXREZXB0aChjLnogPj0gMCA/IDE5IDogOCk7XG4gICAgICB2aXMuc3ByaXRlLnNldFNjYWxlKGNvbWV0U2NhbGUpO1xuICAgICAgdmlzLnNwcml0ZS5yb3RhdGlvbiArPSAwLjAyNTtcbiAgICAgIHZpcy5sYWJlbC5zZXRWaXNpYmxlKHRoaXMuZW5naW5lLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIChjLmRpcFRyaWdnZXJlZCB8fCBjLmxvZ2dlZCkpO1xuICAgICAgdmlzLmxhYmVsLnNldENvbG9yKGMubG9nZ2VkID8gJyMzNGQzOTknIDogJyM3ZGQzZmMnKTtcblxuICAgICAgLy8gRHJhdyBsdW1pbm91cyBldmFwb3JhdGluZyBjb21ldGFyeSB0YWlsIChwb2ludGluZyBhd2F5IGZyb20gc3RhciArIHRyYWlsaW5nIG1vdGlvbilcbiAgICAgIGNvbnN0IGR4U3RhciA9IHBvcy5zeCAtIHRoaXMuY2VudGVyWDtcbiAgICAgIGNvbnN0IGR5U3RhciA9IHBvcy5zeSAtIHRoaXMuY2VudGVyWTtcbiAgICAgIGNvbnN0IGRpc3RTdGFyID0gTWF0aC5tYXgoMTgsIE1hdGguaHlwb3QoZHhTdGFyLCBkeVN0YXIpKTtcbiAgICAgIGNvbnN0IGF3YXlYID0gZHhTdGFyIC8gZGlzdFN0YXI7XG4gICAgICBjb25zdCBhd2F5WSA9IGR5U3RhciAvIGRpc3RTdGFyO1xuICAgICAgLy8gQmxlbmQgcmFkaWFsIGFudGktc29sYXIgaW9uIHRhaWwgd2l0aCBvcmJpdGFsIGR1c3QgdHJhaWxcbiAgICAgIGNvbnN0IHRyYWlsWCA9IGF3YXlYICogMC41NSAtIGMuZGlyZWN0aW9uICogMC42NTtcbiAgICAgIGNvbnN0IHRyYWlsWSA9IGF3YXlZICogMC41NSAtIGMudGlsdFkgKiAwLjU7XG4gICAgICBjb25zdCB0cmFpbExlbiA9ICgyNiArIGMuZXZhcG9yYXRpb24gKiA5NSkgKiB0aGlzLnVuaXRTY2FsZTtcbiAgICAgIGNvbnN0IG5vcm1UID0gTWF0aC5tYXgoMC4wMSwgTWF0aC5oeXBvdCh0cmFpbFgsIHRyYWlsWSkpO1xuICAgICAgY29uc3QgdXggPSB0cmFpbFggLyBub3JtVDtcbiAgICAgIGNvbnN0IHV5ID0gdHJhaWxZIC8gbm9ybVQ7XG4gICAgICBjb25zdCBweCA9IC11eTtcbiAgICAgIGNvbnN0IHB5ID0gdXg7XG5cbiAgICAgIC8vIE91dGVyIENhbGNpdW0gSUkgdmlvbGV0LWN5YW4gaW9uIHRhaWxcbiAgICAgIGNvbnN0IHRhaWxBbHBoYSA9IDAuMTQgKyBjLmV2YXBvcmF0aW9uICogMC4zNDtcbiAgICAgIHRhaWxzLmZpbGxTdHlsZSgweDM4YmRmOCwgdGFpbEFscGhhICogMC41NSk7XG4gICAgICB0YWlscy5maWxsVHJpYW5nbGUoXG4gICAgICAgIHBvcy5zeCArIHB4ICogNCxcbiAgICAgICAgcG9zLnN5ICsgcHkgKiA0LFxuICAgICAgICBwb3Muc3ggLSBweCAqIDQsXG4gICAgICAgIHBvcy5zeSAtIHB5ICogNCxcbiAgICAgICAgcG9zLnN4ICsgdXggKiB0cmFpbExlbiAqIDEuMjUsXG4gICAgICAgIHBvcy5zeSArIHV5ICogdHJhaWxMZW4gKiAxLjI1LFxuICAgICAgKTtcblxuICAgICAgLy8gSW5uZXIgYnJpZ2h0IGljeS13aGl0ZSBjb21hIHRhaWxcbiAgICAgIHRhaWxzLmZpbGxTdHlsZSgweGUwZjdmZiwgdGFpbEFscGhhICogMC44NSk7XG4gICAgICB0YWlscy5maWxsVHJpYW5nbGUoXG4gICAgICAgIHBvcy5zeCArIHB4ICogMi4yLFxuICAgICAgICBwb3Muc3kgKyBweSAqIDIuMixcbiAgICAgICAgcG9zLnN4IC0gcHggKiAyLjIsXG4gICAgICAgIHBvcy5zeSAtIHB5ICogMi4yLFxuICAgICAgICBwb3Muc3ggKyB1eCAqIHRyYWlsTGVuICogMC43MixcbiAgICAgICAgcG9zLnN5ICsgdXkgKiB0cmFpbExlbiAqIDAuNzIsXG4gICAgICApO1xuXG4gICAgICAvLyBSZWRzaGlmdGVkIENhbGNpdW0gSUkgdGludCBuZWFyIHBlcmloZWxpb25cbiAgICAgIGlmIChjLmV2YXBvcmF0aW9uID4gMC40NSAmJiBjLndpbGxUcmFuc2l0KSB7XG4gICAgICAgIHRhaWxzLmZpbGxTdHlsZSgweGMwODRmYywgKGMuZXZhcG9yYXRpb24gLSAwLjQ1KSAqIDAuNDUpO1xuICAgICAgICB0YWlscy5maWxsQ2lyY2xlKHBvcy5zeCArIHV4ICogMTIsIHBvcy5zeSArIHV5ICogMTIsICg4ICsgYy5ldmFwb3JhdGlvbiAqIDgpICogdGhpcy51bml0U2NhbGUpO1xuICAgICAgfVxuXG4gICAgICAvLyBIaWdobGlnaHQgcmV0aWNsZSBmb3IgYWN0aXZlIHRyYW5zaXRpbmcgY29tZXRzXG4gICAgICBpZiAodGhpcy5lbmdpbmUuc2NyZWVuID09PSAncGxheWluZycgJiYgYy5kaXBUcmlnZ2VyZWQgJiYgIWMubG9nZ2VkKSB7XG4gICAgICAgIGNvbnN0IGlzU2VsZWN0ZWRNYXRjaCA9IHNlbGVjdGVkRGlwPy5jb21ldElkID09PSBjLmlkO1xuICAgICAgICBjb25zdCByID0gKGlzU2VsZWN0ZWRNYXRjaCA/IDI0IDogMTgpICogdGhpcy51bml0U2NhbGUgKyBNYXRoLnNpbihzaW1UICogNykgKiAzO1xuICAgICAgICBjb25zdCBjb2xvciA9IGlzU2VsZWN0ZWRNYXRjaCA/IDB4ZmZiZTVjIDogMHg1ZWU2ZmY7XG4gICAgICAgIGZ4LmxpbmVTdHlsZShpc1NlbGVjdGVkTWF0Y2ggPyAyLjYgOiAxLjgsIGNvbG9yLCBpc1NlbGVjdGVkTWF0Y2ggPyAwLjk1IDogMC43Mik7XG4gICAgICAgIGZ4LnN0cm9rZUNpcmNsZShwb3Muc3gsIHBvcy5zeSwgcik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUmVtb3ZlIHZpc3VhbHMgZm9yIGNvbWV0cyB0aGF0IGxlZnQgdGhlIHN5c3RlbVxuICAgIGZvciAoY29uc3QgW2lkLCB2aXNdIG9mIHRoaXMuY29tZXRWaXN1YWxzLmVudHJpZXMoKSkge1xuICAgICAgaWYgKCFhY3RpdmVDb21ldElkcy5oYXMoaWQpKSB7XG4gICAgICAgIHZpcy5jb250YWluZXIuZGVzdHJveSh0cnVlKTtcbiAgICAgICAgdGhpcy5jb21ldFZpc3VhbHMuZGVsZXRlKGlkKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA2LiBSZW5kZXIgSDJPIHdhdGVyIGRlbGl2ZXJ5IGFyY3MgZmx5aW5nIHRvIHRoZSB0YXJnZXQgcm9ja3kgd29ybGRcbiAgICBmb3IgKGNvbnN0IGFyYyBvZiB0aGlzLmVuZ2luZS53YXRlckFyY3MpIHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuZW5naW5lLnBsYW5ldHMuZmluZCgocCkgPT4gcC5pZCA9PT0gYXJjLnRhcmdldFBsYW5ldElkKTtcbiAgICAgIGlmICghdGFyZ2V0KSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHN0YXJ0ID0gdGhpcy50b1NjcmVlbihhcmMuZnJvbVgsIGFyYy5mcm9tWSk7XG4gICAgICBjb25zdCBlbmQgPSB0aGlzLnRvU2NyZWVuKHRhcmdldC54LCB0YXJnZXQueSk7XG4gICAgICBjb25zdCB0ID0gYXJjLnByb2dyZXNzO1xuICAgICAgY29uc3QgY3RybFggPSAoc3RhcnQuc3ggKyBlbmQuc3gpICogMC41O1xuICAgICAgY29uc3QgY3RybFkgPSBNYXRoLm1pbihzdGFydC5zeSwgZW5kLnN5KSAtIDY1ICogdGhpcy51bml0U2NhbGU7XG5cbiAgICAgIC8vIFF1YWRyYXRpYyBCZXppZXIgcG9pbnRcbiAgICAgIGNvbnN0IG9tdCA9IDEgLSB0O1xuICAgICAgY29uc3QgYnggPSBvbXQgKiBvbXQgKiBzdGFydC5zeCArIDIgKiBvbXQgKiB0ICogY3RybFggKyB0ICogdCAqIGVuZC5zeDtcbiAgICAgIGNvbnN0IGJ5ID0gb210ICogb210ICogc3RhcnQuc3kgKyAyICogb210ICogdCAqIGN0cmxZICsgdCAqIHQgKiBlbmQuc3k7XG5cbiAgICAgIGZ4LmZpbGxTdHlsZSgweDM4YmRmOCwgMC45NSk7XG4gICAgICBmeC5maWxsQ2lyY2xlKGJ4LCBieSwgNiAqIHRoaXMudW5pdFNjYWxlKTtcbiAgICAgIGZ4LmZpbGxTdHlsZSgweGUwZjdmZiwgMC45KTtcbiAgICAgIGZ4LmZpbGxDaXJjbGUoYngsIGJ5LCAzICogdGhpcy51bml0U2NhbGUpO1xuXG4gICAgICAvLyBTdWJ0bGUgdHJhaWxpbmcgZHJvcGxldHNcbiAgICAgIGZvciAobGV0IGsgPSAxOyBrIDw9IDM7IGsrKykge1xuICAgICAgICBjb25zdCBrdCA9IE1hdGgubWF4KDAsIHQgLSBrICogMC4wNik7XG4gICAgICAgIGNvbnN0IGtvbXQgPSAxIC0ga3Q7XG4gICAgICAgIGNvbnN0IGt4ID0ga29tdCAqIGtvbXQgKiBzdGFydC5zeCArIDIgKiBrb210ICoga3QgKiBjdHJsWCArIGt0ICoga3QgKiBlbmQuc3g7XG4gICAgICAgIGNvbnN0IGt5ID0ga29tdCAqIGtvbXQgKiBzdGFydC5zeSArIDIgKiBrb210ICoga3QgKiBjdHJsWSArIGt0ICoga3QgKiBlbmQuc3k7XG4gICAgICAgIGZ4LmZpbGxTdHlsZSgweDdkZDNmYywgMC42IC0gayAqIDAuMTQpO1xuICAgICAgICBmeC5maWxsQ2lyY2xlKGt4LCBreSwgKDQuNSAtIGsgKiAwLjgpICogdGhpcy51bml0U2NhbGUpO1xuICAgICAgfVxuICAgIH1cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY2xhc3MgT2JzZXJ2YXRvcnlBdWRpbyB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC42MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnZXhvY29tZXRfdHJhbnNpdF9sYWJfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA2MCxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vYW1iaWVudF9zcGFjZS5tcDMnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vdWlfY2xpY2sud2F2JyxcbiAgICAgIGRpcDogJ2Fzc2V0cy9hdWRpby9kaXBfYWxlcnQud2F2JyxcbiAgICAgIGRldGVjdDogJ2Fzc2V0cy9hdWRpby9kZXRlY3Qud2F2JyxcbiAgICAgIHdhdGVyOiAnYXNzZXRzL2F1ZGlvL3dhdGVyX2RlbGl2ZXIud2F2JyxcbiAgICAgIHNoZXBoZXJkOiAnYXNzZXRzL2F1ZGlvL3NoZXBoZXJkX3B1bHNlLndhdicsXG4gICAgICBtaWxlc3RvbmU6ICdhc3NldHMvYXVkaW8vbWlsZXN0b25lLndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIGZhZGVNczogMTIwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjU1LCBqaXR0ZXI6IDAuMDQgfSk7XG4gIH1cblxuICBwbGF5RGlwQWxlcnQoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdkaXAnLCB7IHZvbHVtZTogMC40NSwgaml0dGVyOiAwLjA1LCBtaW5HYXBNczogODAwIH0pO1xuICB9XG5cbiAgcGxheURldGVjdCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2RldGVjdCcsIHsgdm9sdW1lOiAwLjcyLCBqaXR0ZXI6IDAuMDMgfSk7XG4gIH1cblxuICBwbGF5V2F0ZXJEZWxpdmVyKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnd2F0ZXInLCB7IHZvbHVtZTogMC42OCwgaml0dGVyOiAwLjA2IH0pO1xuICB9XG5cbiAgcGxheVNoZXBoZXJkKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2hlcGhlcmQnLCB7IHZvbHVtZTogMC43NSB9KTtcbiAgfVxuXG4gIHBsYXlNaWxlc3RvbmUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdtaWxlc3RvbmUnLCB7IHZvbHVtZTogMC44IH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxufVxuXG5leHBvcnQgY29uc3Qgb2JzZXJ2YXRvcnlBdWRpbyA9IG5ldyBPYnNlcnZhdG9yeUF1ZGlvKCk7XG4iLCAiaW1wb3J0IHR5cGUgeyBPcmJpdGFsRW5naW5lIH0gZnJvbSAnLi4vc2ltdWxhdGlvbi9PcmJpdGFsRW5naW5lJztcbmltcG9ydCB7IEdMT1NTQVJZX1RFUk1TLCBQSEFTRV9XSVpBUkRTLCBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4uL2RhdGEvZWR1Y2F0aW9uJztcbmltcG9ydCB0eXBlIHsgV2l6YXJkQ29uZmlnIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgb2JzZXJ2YXRvcnlBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIE9ic2VydmF0b3J5VUkge1xuICBwcml2YXRlIGVuZ2luZTogT3JiaXRhbEVuZ2luZTtcbiAgcHJpdmF0ZSBvblN0YXJ0Q2xpY2tlZDogKCkgPT4gdm9pZDtcblxuICAvLyBET00gRWxlbWVudHNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSB1aVJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktcm9vdCcpITtcbiAgcHJpdmF0ZSBidG5TdGFydExhYiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtbGFiJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVGl0bGVHbG9zc2FyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdGl0bGUtZ2xvc3NhcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHN0YXRMb2dnZWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1sb2dnZWQnKSE7XG4gIHByaXZhdGUgc3RhdEgybyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWgybycpITtcbiAgcHJpdmF0ZSBzdGF0U2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1zY29yZScpITtcblxuICBwcml2YXRlIHBpYzFQY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGljMS1wY3QnKSE7XG4gIHByaXZhdGUgcGljMUJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwaWMxLWJhcicpITtcbiAgcHJpdmF0ZSBtZXRlclBpYzIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWV0ZXItcGljMicpITtcbiAgcHJpdmF0ZSBwaWMyUGN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BpYzItcGN0JykhO1xuICBwcml2YXRlIHBpYzJCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGljMi1iYXInKSE7XG5cbiAgcHJpdmF0ZSBidG5QYXVzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGF1c2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TcGVlZDEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNwZWVkLTEnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TcGVlZDIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNwZWVkLTInKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TcGVlZDUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNwZWVkLTUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5HbG9zc2FyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Ub2dnbGVEb2NrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10b2dnbGUtZG9jaycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGd1aWRlQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2d1aWRlLWJhbm5lcicpITtcbiAgcHJpdmF0ZSBndWlkZVN0ZXBUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3VpZGUtc3RlcC10YWcnKSE7XG4gIHByaXZhdGUgZ3VpZGVCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2d1aWRlLWJvZHknKSE7XG4gIHByaXZhdGUgYnRuR3VpZGVOZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ndWlkZS1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuR3VpZGVTa2lwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ndWlkZS1za2lwJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBib3R0b21Eb2NrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JvdHRvbS1kb2NrJykhO1xuICBwcml2YXRlIGRldGVjdGl2ZVN0YXR1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZXRlY3RpdmUtc3RhdHVzJykhO1xuICBwcml2YXRlIGxpZ2h0Q3VydmVDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGlnaHRjdXJ2ZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBsaWdodEN1cnZlQ3R4ID0gdGhpcy5saWdodEN1cnZlQ2FudmFzLmdldENvbnRleHQoJzJkJykhO1xuICBwcml2YXRlIGRpcENoaXBzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RpcC1jaGlwcycpITtcblxuICBwcml2YXRlIHNwZWN0cm9DYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BlY3Ryby1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBzcGVjdHJvQ3R4ID0gdGhpcy5zcGVjdHJvQ2FudmFzLmdldENvbnRleHQoJzJkJykhO1xuICBwcml2YXRlIHNwZWN0cm9WZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BlY3Ryby12ZWwnKSE7XG4gIHByaXZhdGUgc3BlY3Ryb0NhcHRpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BlY3Ryby1jYXB0aW9uJykhO1xuICBwcml2YXRlIHNoZXBoZXJkU3RhdHVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NoZXBoZXJkLXN0YXR1cycpITtcbiAgcHJpdmF0ZSBidG5TaGVwaGVyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2hlcGhlcmQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHRvYXN0QmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvYXN0LWJhbm5lcicpITtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyID0gMDtcblxuICAvLyBXaXphcmQgTW9kYWxcbiAgcHJpdmF0ZSB3aXphcmRNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aXphcmQtbW9kYWwnKSE7XG4gIHByaXZhdGUgd2l6YXJkS2lja2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dpemFyZC1raWNrZXInKSE7XG4gIHByaXZhdGUgd2l6YXJkVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2l6YXJkLXRpdGxlJykhO1xuICBwcml2YXRlIHdpemFyZEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2l6YXJkLWJvZHknKSE7XG4gIHByaXZhdGUgd2l6YXJkQ2FsbG91dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aXphcmQtY2FsbG91dCcpITtcbiAgcHJpdmF0ZSB3aXphcmREb3RzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dpemFyZC1kb3RzJykhO1xuICBwcml2YXRlIGJ0bldpemFyZENsb3NlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi13aXphcmQtY2xvc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5XaXphcmRQcmV2ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi13aXphcmQtcHJldicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bldpemFyZE5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXdpemFyZC1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYWN0aXZlV2l6YXJkOiBXaXphcmRDb25maWcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB3aXphcmRQYWdlSW5kZXggPSAwO1xuXG4gIC8vIEdsb3NzYXJ5IE1vZGFsICYgVGVybSBQb3BvdmVyXG4gIHByaXZhdGUgZ2xvc3NhcnlNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1tb2RhbCcpITtcbiAgcHJpdmF0ZSBnbG9zc2FyeUxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xvc3NhcnktbGlzdCcpITtcbiAgcHJpdmF0ZSBidG5HbG9zc2FyeUNsb3NlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbG9zc2FyeS1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdGVybVBvcG92ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVybS1wb3BvdmVyJykhO1xuICBwcml2YXRlIHRlcm1Qb3BUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZXJtLXBvcC10aXRsZScpITtcbiAgcHJpdmF0ZSB0ZXJtUG9wQm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZXJtLXBvcC1ib2R5JykhO1xuICBwcml2YXRlIHRlcm1Qb3BGYWN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Rlcm0tcG9wLWZhY3QnKSE7XG4gIHByaXZhdGUgYnRuVGVybVBvcENsb3NlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10ZXJtLXBvcC1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZG9ja1Zpc2libGUgPSB0cnVlO1xuICBwcml2YXRlIGxhc3REaXBTaWduYXR1cmUgPSAnJztcblxuICBjb25zdHJ1Y3RvcihlbmdpbmU6IE9yYml0YWxFbmdpbmUsIG9uU3RhcnRDbGlja2VkOiAoKSA9PiB2b2lkKSB7XG4gICAgdGhpcy5lbmdpbmUgPSBlbmdpbmU7XG4gICAgdGhpcy5vblN0YXJ0Q2xpY2tlZCA9IG9uU3RhcnRDbGlja2VkO1xuXG4gICAgdGhpcy5idWlsZEdsb3NzYXJ5TGlzdCgpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMuc3luY011dGVMYWJlbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnRMYWIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBvYnNlcnZhdG9yeUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBvYnNlcnZhdG9yeUF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5vblN0YXJ0Q2xpY2tlZCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5UaXRsZUdsb3NzYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgb2JzZXJ2YXRvcnlBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgb2JzZXJ2YXRvcnlBdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMub3Blbkdsb3NzYXJ5KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blBhdXNlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgb2JzZXJ2YXRvcnlBdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuZW5naW5lLnNldFBhdXNlZCghdGhpcy5lbmdpbmUucGF1c2VkKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU3BlZWQxLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgb2JzZXJ2YXRvcnlBdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuZW5naW5lLnNldFNwZWVkKDEpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuU3BlZWQyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgb2JzZXJ2YXRvcnlBdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuZW5naW5lLnNldFNwZWVkKDIpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuU3BlZWQ1LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgb2JzZXJ2YXRvcnlBdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuZW5naW5lLnNldFNwZWVkKDUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5HbG9zc2FyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIG9ic2VydmF0b3J5QXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLm9wZW5HbG9zc2FyeSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Ub2dnbGVEb2NrLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgb2JzZXJ2YXRvcnlBdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuZG9ja1Zpc2libGUgPSAhdGhpcy5kb2NrVmlzaWJsZTtcbiAgICAgIHRoaXMuYm90dG9tRG9jay5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhdGhpcy5kb2NrVmlzaWJsZSk7XG4gICAgICB0aGlzLmJ0blRvZ2dsZURvY2suY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgIXRoaXMuZG9ja1Zpc2libGUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgb2JzZXJ2YXRvcnlBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgb2JzZXJ2YXRvcnlBdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnN5bmNNdXRlTGFiZWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR3VpZGVOZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgb2JzZXJ2YXRvcnlBdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuZW5naW5lLmFkdmFuY2VUdXRvcmlhbFN0ZXAoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR3VpZGVTa2lwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgb2JzZXJ2YXRvcnlBdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuZW5naW5lLnNraXBUdXRvcmlhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TaGVwaGVyZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmVuZ2luZS50cmlnZ2VyU2hlcGhlcmRQdWxzZSgpKSB7XG4gICAgICAgIG9ic2VydmF0b3J5QXVkaW8ucGxheVNoZXBoZXJkKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBDbGlja2luZyBkaXJlY3RseSBvbiB0aGUgTGlnaHQgQ3VydmUgY2FudmFzIGxvY2tzIG9udG8gdGhlIG5lYXJlc3QgYWN0aXZlIGRpcFxuICAgIHRoaXMubGlnaHRDdXJ2ZUNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuZW5naW5lLmdldEFjdGl2ZURpcHMoKTtcbiAgICAgIGlmIChhY3RpdmUubGVuZ3RoID4gMCkge1xuICAgICAgICBvYnNlcnZhdG9yeUF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLmVuZ2luZS5zZWxlY3REaXAoYWN0aXZlWzBdLmlkKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFdpemFyZCBtb2RhbCBuYXZpZ2F0aW9uXG4gICAgdGhpcy5idG5XaXphcmRDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIG9ic2VydmF0b3J5QXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlV2l6YXJkKCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5XaXphcmRQcmV2LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgb2JzZXJ2YXRvcnlBdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIGlmICh0aGlzLndpemFyZFBhZ2VJbmRleCA+IDApIHtcbiAgICAgICAgdGhpcy53aXphcmRQYWdlSW5kZXgtLTtcbiAgICAgICAgdGhpcy5yZW5kZXJXaXphcmRQYWdlKCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5idG5XaXphcmROZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgb2JzZXJ2YXRvcnlBdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIGlmICghdGhpcy5hY3RpdmVXaXphcmQpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLndpemFyZFBhZ2VJbmRleCA8IHRoaXMuYWN0aXZlV2l6YXJkLnBhZ2VzLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgdGhpcy53aXphcmRQYWdlSW5kZXgrKztcbiAgICAgICAgdGhpcy5yZW5kZXJXaXphcmRQYWdlKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNsb3NlV2l6YXJkKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkdsb3NzYXJ5Q2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBvYnNlcnZhdG9yeUF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5UZXJtUG9wQ2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBvYnNlcnZhdG9yeUF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy50ZXJtUG9wb3Zlci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIC8vIEdsb2JhbCBkZWxlZ2F0ZWQgY2xpY2sgaGFuZGxlciBmb3IgYW55IGlubGluZSBjbGlja2FibGUgdm9jYWJ1bGFyeSB0ZXJtXG4gICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZXYpID0+IHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IGV2LnRhcmdldCBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgICBjb25zdCB2b2NhYkVsID0gdGFyZ2V0Py5jbG9zZXN0Py4oJy52b2NhYi10ZXJtJykgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgICAgaWYgKHZvY2FiRWwpIHtcbiAgICAgICAgZXYuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIGNvbnN0IHRlcm1JZCA9IHZvY2FiRWwuZGF0YXNldC50ZXJtO1xuICAgICAgICBpZiAodGVybUlkICYmIEdMT1NTQVJZX1RFUk1TW3Rlcm1JZF0pIHtcbiAgICAgICAgICBvYnNlcnZhdG9yeUF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICAgIHRoaXMuc2hvd1Rlcm1Qb3BvdmVyKHRlcm1JZCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIEVuZ2luZSBldmVudCBiaW5kaW5nc1xuICAgIHRoaXMuZW5naW5lLm9uKCdzdGF0ZS1jaGFuZ2UnLCAoKSA9PiB0aGlzLnN5bmNIVUQoKSk7XG4gICAgdGhpcy5lbmdpbmUub24oJ3R1dG9yaWFsLWNoYW5nZScsICgpID0+IHRoaXMuc3luY1R1dG9yaWFsQmFubmVyKCkpO1xuICAgIHRoaXMuZW5naW5lLm9uKCd0b2FzdCcsIChtc2c6IHN0cmluZykgPT4gdGhpcy5zaG93VG9hc3QobXNnKSk7XG4gICAgdGhpcy5lbmdpbmUub24oJ2RpcC1zdGFydGVkJywgKCkgPT4gb2JzZXJ2YXRvcnlBdWRpby5wbGF5RGlwQWxlcnQoKSk7XG4gICAgdGhpcy5lbmdpbmUub24oJ2NvbWV0LWxvZ2dlZCcsICgpID0+IG9ic2VydmF0b3J5QXVkaW8ucGxheURldGVjdCgpKTtcbiAgICB0aGlzLmVuZ2luZS5vbignd2F0ZXItZGVsaXZlcmVkJywgKCkgPT4gb2JzZXJ2YXRvcnlBdWRpby5wbGF5V2F0ZXJEZWxpdmVyKCkpO1xuICAgIHRoaXMuZW5naW5lLm9uKCd3aXphcmQtdHJpZ2dlcicsICh3aXphcmRJZDogc3RyaW5nKSA9PiB7XG4gICAgICBvYnNlcnZhdG9yeUF1ZGlvLnBsYXlNaWxlc3RvbmUoKTtcbiAgICAgIHRoaXMub3BlbldpemFyZCh3aXphcmRJZCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkR2xvc3NhcnlMaXN0KCk6IHZvaWQge1xuICAgIHRoaXMuZ2xvc3NhcnlMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgZW50cnkgb2YgT2JqZWN0LnZhbHVlcyhHTE9TU0FSWV9URVJNUykpIHtcbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gJ2dsb3NzYXJ5LWl0ZW0nO1xuICAgICAgY2FyZC5kYXRhc2V0LnRlcm1JZCA9IGVudHJ5LmlkO1xuICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS10ZXJtLW5hbWVcIj4ke2VudHJ5LnRlcm19PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1wbGFpblwiPiR7ZW50cnkucGxhaW59PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1mYWN0XCI+UmVhbCBTY2llbmNlOiAke2VudHJ5LnJlYWxTY2llbmNlfTwvZGl2PlxuICAgICAgYDtcbiAgICAgIHRoaXMuZ2xvc3NhcnlMaXN0LmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cbiAgfVxuXG4gIG9wZW5HbG9zc2FyeShoaWdobGlnaHRUZXJtSWQ/OiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnRlcm1Qb3BvdmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZ2xvc3NhcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBjb25zdCBpdGVtcyA9IHRoaXMuZ2xvc3NhcnlMaXN0LnF1ZXJ5U2VsZWN0b3JBbGwoJy5nbG9zc2FyeS1pdGVtJyk7XG4gICAgaXRlbXMuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgIGNvbnN0IGggPSAoZWwgYXMgSFRNTEVsZW1lbnQpLmRhdGFzZXQudGVybUlkID09PSBoaWdobGlnaHRUZXJtSWQ7XG4gICAgICBlbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWdobGlnaHQnLCBoKTtcbiAgICAgIGlmIChoKSBlbC5zY3JvbGxJbnRvVmlldyh7IGJlaGF2aW9yOiAnc21vb3RoJywgYmxvY2s6ICdjZW50ZXInIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgc2hvd1Rlcm1Qb3BvdmVyKHRlcm1JZDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgZW50cnkgPSBHTE9TU0FSWV9URVJNU1t0ZXJtSWRdO1xuICAgIGlmICghZW50cnkpIHJldHVybjtcbiAgICB0aGlzLnRlcm1Qb3BUaXRsZS50ZXh0Q29udGVudCA9IGVudHJ5LnRlcm07XG4gICAgdGhpcy50ZXJtUG9wQm9keS50ZXh0Q29udGVudCA9IGVudHJ5LnBsYWluO1xuICAgIHRoaXMudGVybVBvcEZhY3QudGV4dENvbnRlbnQgPSBgUmVhbCBTY2llbmNlOiAke2VudHJ5LnJlYWxTY2llbmNlfWA7XG4gICAgdGhpcy50ZXJtUG9wb3Zlci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIG9wZW5XaXphcmQod2l6YXJkSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGNmZyA9IFBIQVNFX1dJWkFSRFNbd2l6YXJkSWRdO1xuICAgIGlmICghY2ZnKSByZXR1cm47XG4gICAgdGhpcy5hY3RpdmVXaXphcmQgPSBjZmc7XG4gICAgdGhpcy53aXphcmRQYWdlSW5kZXggPSAwO1xuICAgIHRoaXMuZW5naW5lLnNldFBhdXNlZCh0cnVlKTtcbiAgICB0aGlzLndpemFyZEtpY2tlci50ZXh0Q29udGVudCA9IGNmZy5raWNrZXI7XG4gICAgdGhpcy53aXphcmRUaXRsZS50ZXh0Q29udGVudCA9IGNmZy50aXRsZTtcbiAgICB0aGlzLnJlbmRlcldpemFyZFBhZ2UoKTtcbiAgICB0aGlzLndpemFyZE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJXaXphcmRQYWdlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5hY3RpdmVXaXphcmQpIHJldHVybjtcbiAgICBjb25zdCBwYWdlID0gdGhpcy5hY3RpdmVXaXphcmQucGFnZXNbdGhpcy53aXphcmRQYWdlSW5kZXhdO1xuICAgIHRoaXMud2l6YXJkQm9keS5pbm5lckhUTUwgPSBgPHN0cm9uZyBzdHlsZT1cImNvbG9yOnZhcigtLWFjY2VudC1jeWFuKTtkaXNwbGF5OmJsb2NrO21hcmdpbi1ib3R0b206NXB4O1wiPiR7cGFnZS5oZWFkaW5nfTwvc3Ryb25nPiR7cGFnZS5ib2R5SHRtbH1gO1xuICAgIHRoaXMud2l6YXJkQ2FsbG91dC5pbm5lckhUTUwgPSBwYWdlLmNhbGxvdXRIdG1sO1xuXG4gICAgdGhpcy53aXphcmREb3RzLmlubmVySFRNTCA9ICcnO1xuICAgIHRoaXMuYWN0aXZlV2l6YXJkLnBhZ2VzLmZvckVhY2goKF8sIGlkeCkgPT4ge1xuICAgICAgY29uc3QgZG90ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgZG90LmNsYXNzTmFtZSA9ICdzdGVwLWRvdCcgKyAoaWR4ID09PSB0aGlzLndpemFyZFBhZ2VJbmRleCA/ICcgYWN0aXZlJyA6ICcnKTtcbiAgICAgIHRoaXMud2l6YXJkRG90cy5hcHBlbmRDaGlsZChkb3QpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5XaXphcmRQcmV2LmRpc2FibGVkID0gdGhpcy53aXphcmRQYWdlSW5kZXggPT09IDA7XG4gICAgY29uc3QgaXNMYXN0ID0gdGhpcy53aXphcmRQYWdlSW5kZXggPT09IHRoaXMuYWN0aXZlV2l6YXJkLnBhZ2VzLmxlbmd0aCAtIDE7XG4gICAgdGhpcy5idG5XaXphcmROZXh0LnRleHRDb250ZW50ID0gaXNMYXN0ID8gJ0NvbnRpbnVlIE9ic2VydmluZycgOiAnTmV4dCc7XG4gIH1cblxuICBwcml2YXRlIGNsb3NlV2l6YXJkKCk6IHZvaWQge1xuICAgIHRoaXMud2l6YXJkTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5hY3RpdmVXaXphcmQgPSBudWxsO1xuICAgIHRoaXMuZW5naW5lLnNldFBhdXNlZChmYWxzZSk7XG4gIH1cblxuICBzaG93R2FtZUhVRCgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnVpUm9vdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN5bmNIVUQoKTtcbiAgICB0aGlzLnN5bmNUdXRvcmlhbEJhbm5lcigpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jTXV0ZUxhYmVsKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG9ic2VydmF0b3J5QXVkaW8uaXNNdXRlZCgpID8gJ1NvdW5kOiBPZmYnIDogJ1NvdW5kOiBPbic7XG4gIH1cblxuICBzaG93VG9hc3QobWVzc2FnZTogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy50b2FzdEJhbm5lci50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy50b2FzdEJhbm5lci5jbGFzc0xpc3QuYWRkKCdzaG93Jyk7XG4gICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgIHRoaXMudG9hc3RUaW1lciA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMudG9hc3RCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnc2hvdycpO1xuICAgIH0sIDM0MDApO1xuICB9XG5cbiAgc3luY1R1dG9yaWFsQmFubmVyKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5lbmdpbmUudHV0b3JpYWxBY3RpdmUgfHwgdGhpcy5lbmdpbmUuc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuZ3VpZGVCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1t0aGlzLmVuZ2luZS50dXRvcmlhbFN0ZXBJbmRleF07XG4gICAgaWYgKCFzdGVwKSB7XG4gICAgICB0aGlzLmd1aWRlQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmd1aWRlQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuZ3VpZGVTdGVwVGFnLnRleHRDb250ZW50ID0gYEdVSURFRCBMQUIgXHUyMDIyIFNURVAgJHtzdGVwLnN0ZXBOdW19IE9GICR7c3RlcC50b3RhbFN0ZXBzfWA7XG4gICAgdGhpcy5ndWlkZUJvZHkuaW5uZXJIVE1MID0gc3RlcC5ib2R5SHRtbDtcbiAgICB0aGlzLmJ0bkd1aWRlTmV4dC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzdGVwLnJlcXVpcmVzQWN0aW9uKTtcbiAgfVxuXG4gIHN5bmNIVUQoKTogdm9pZCB7XG4gICAgY29uc3Qgc25hcCA9IHRoaXMuZW5naW5lLmdldFNuYXBzaG90KCk7XG4gICAgdGhpcy5zdGF0TG9nZ2VkLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAubG9nZ2VkQ29tZXRzKTtcbiAgICB0aGlzLnN0YXRIMm8udGV4dENvbnRlbnQgPSBgJHtzbmFwLmgyb0RlbGl2ZXJlZH0gdWA7XG4gICAgdGhpcy5zdGF0U2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5zY29yZSk7XG5cbiAgICB0aGlzLnBpYzFQY3QudGV4dENvbnRlbnQgPSBgJHtzbmFwLnBpYzFIeWRyYXRpb259JWA7XG4gICAgdGhpcy5waWMxQmFyLnN0eWxlLndpZHRoID0gYCR7c25hcC5waWMxSHlkcmF0aW9ufSVgO1xuICAgIHRoaXMucGljMUJhci5jbGFzc0xpc3QudG9nZ2xlKCdkb25lJywgc25hcC5waWMxSHlkcmF0aW9uID49IDEwMCk7XG5cbiAgICB0aGlzLm1ldGVyUGljMi5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc25hcC5waWMyVW5sb2NrZWQpO1xuICAgIGlmIChzbmFwLnBpYzJVbmxvY2tlZCkge1xuICAgICAgdGhpcy5waWMyUGN0LnRleHRDb250ZW50ID0gYCR7c25hcC5waWMySHlkcmF0aW9ufSVgO1xuICAgICAgdGhpcy5waWMyQmFyLnN0eWxlLndpZHRoID0gYCR7c25hcC5waWMySHlkcmF0aW9ufSVgO1xuICAgICAgdGhpcy5waWMyQmFyLmNsYXNzTGlzdC50b2dnbGUoJ2RvbmUnLCBzbmFwLnBpYzJIeWRyYXRpb24gPj0gMTAwKTtcbiAgICB9XG5cbiAgICB0aGlzLmJ0blBhdXNlLnRleHRDb250ZW50ID0gc25hcC5wYXVzZWQgPyAnUmVzdW1lJyA6ICdQYXVzZSc7XG4gICAgdGhpcy5idG5QYXVzZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzbmFwLnBhdXNlZCk7XG4gICAgdGhpcy5idG5TcGVlZDEuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc25hcC5zcGVlZE11bHRpcGxpZXIgPT09IDEpO1xuICAgIHRoaXMuYnRuU3BlZWQyLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHNuYXAuc3BlZWRNdWx0aXBsaWVyID09PSAyKTtcbiAgICB0aGlzLmJ0blNwZWVkNS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzbmFwLnNwZWVkTXVsdGlwbGllciA9PT0gNSk7XG5cbiAgICBjb25zdCByZWFkeSA9IHNuYXAuc2hlcGhlcmRDaGFyZ2UgPj0gMC45OTtcbiAgICB0aGlzLmJ0blNoZXBoZXJkLmRpc2FibGVkID0gIXJlYWR5O1xuICAgIHRoaXMuc2hlcGhlcmRTdGF0dXMudGV4dENvbnRlbnQgPSByZWFkeVxuICAgICAgPyAnR3Jhdml0eSBzaGVwaGVyZCByZWFkeSdcbiAgICAgIDogYFJlY2hhcmdpbmcgcmVzb25hbmNlICgke01hdGgucm91bmQoc25hcC5zaGVwaGVyZENoYXJnZSAqIDEwMCl9JSlgO1xuICB9XG5cbiAgLyoqIENhbGxlZCBldmVyeSBhbmltYXRpb24gZnJhbWUgdG8gZHJhdyBjcmlzcCBsaXZlIExpZ2h0IEN1cnZlICYgU3BlY3Ryb2dyYXBoIGNhbnZhc2VzICovXG4gIHJlbmRlckluc3RydW1lbnRzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmVuZ2luZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhdGhpcy5kb2NrVmlzaWJsZSkgcmV0dXJuO1xuXG4gICAgdGhpcy5zeW5jSFVEKCk7XG4gICAgdGhpcy5yZW5kZXJEaXBDaGlwcygpO1xuICAgIHRoaXMuZHJhd0xpZ2h0Q3VydmUoKTtcbiAgICB0aGlzLmRyYXdTcGVjdHJvZ3JhcGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRGlwQ2hpcHMoKTogdm9pZCB7XG4gICAgY29uc3QgYWN0aXZlID0gdGhpcy5lbmdpbmUuZ2V0QWN0aXZlRGlwcygpO1xuICAgIGNvbnN0IHNpZyA9IGFjdGl2ZS5tYXAoKGQpID0+IGAke2QuaWR9OiR7dGhpcy5lbmdpbmUuc2VsZWN0ZWREaXBJZCA9PT0gZC5pZCA/ICcxJyA6ICcwJ31gKS5qb2luKCd8Jyk7XG5cbiAgICBpZiAoc2lnID09PSB0aGlzLmxhc3REaXBTaWduYXR1cmUpIHJldHVybjtcbiAgICB0aGlzLmxhc3REaXBTaWduYXR1cmUgPSBzaWc7XG5cbiAgICB0aGlzLmRpcENoaXBzLmlubmVySFRNTCA9ICcnO1xuICAgIGlmIChhY3RpdmUubGVuZ3RoID09PSAwKSB7XG4gICAgICBjb25zdCBoaW50ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgaGludC5jbGFzc05hbWUgPSAnZG9jay1zdWJ0aXRsZSc7XG4gICAgICBoaW50LnRleHRDb250ZW50ID0gJ1NjYW5uaW5nIHN0YXJsaWdodC4uLiB0cmlnZ2VyIFNoZXBoZXJkIFB1bHNlIG9yIHdhaXQgZm9yIGFuIGV4b2NvbWV0IHRyYW5zaXQuJztcbiAgICAgIHRoaXMuZGlwQ2hpcHMuYXBwZW5kQ2hpbGQoaGludCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBkaXAgb2YgYWN0aXZlKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gdGhpcy5lbmdpbmUuc2VsZWN0ZWREaXBJZCA9PT0gZGlwLmlkO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdkaXAtY2hpcCcgKyAoaXNTZWxlY3RlZCA/ICcgc2VsZWN0ZWQnIDogJycpO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gaXNTZWxlY3RlZFxuICAgICAgICA/IGAke2RpcC5sYWJlbH0gTE9DS0VEIFx1MjAxNCBDbGljayBDb21ldCFgXG4gICAgICAgIDogYFNoYXJrLUZpbiBEaXA6ICR7ZGlwLmxhYmVsfSAoKyR7ZGlwLnJlZHNoaWZ0S21TfSBrbS9zKWA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIG9ic2VydmF0b3J5QXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuZW5naW5lLnNlbGVjdERpcChkaXAuaWQpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmRpcENoaXBzLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TGlnaHRDdXJ2ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjYW52YXMgPSB0aGlzLmxpZ2h0Q3VydmVDYW52YXM7XG4gICAgY29uc3QgcmVjdCA9IGNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBpZiAocmVjdC53aWR0aCA8IDEwIHx8IHJlY3QuaGVpZ2h0IDwgMTApIHJldHVybjtcblxuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIGNvbnN0IHcgPSBNYXRoLmZsb29yKHJlY3Qud2lkdGggKiBkcHIpO1xuICAgIGNvbnN0IGggPSBNYXRoLmZsb29yKHJlY3QuaGVpZ2h0ICogZHByKTtcbiAgICBpZiAoY2FudmFzLndpZHRoICE9PSB3IHx8IGNhbnZhcy5oZWlnaHQgIT09IGgpIHtcbiAgICAgIGNhbnZhcy53aWR0aCA9IHc7XG4gICAgICBjYW52YXMuaGVpZ2h0ID0gaDtcbiAgICB9XG5cbiAgICBjb25zdCBjdHggPSB0aGlzLmxpZ2h0Q3VydmVDdHg7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUoZHByLCBkcHIpO1xuICAgIGNvbnN0IGN3ID0gcmVjdC53aWR0aDtcbiAgICBjb25zdCBjaCA9IHJlY3QuaGVpZ2h0O1xuXG4gICAgLy8gQmFja2dyb3VuZCBncmlkXG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCBjdywgY2gpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDk0LCAyMzAsIDI1NSwgMC4xKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPD0gMzsgaSsrKSB7XG4gICAgICBjb25zdCB5ID0gKGNoIC8gNCkgKiBpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygwLCB5KTtcbiAgICAgIGN0eC5saW5lVG8oY3csIHkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIEZsdXggbGFiZWxzXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE2NiwgMTk2LCAyMjQsIDAuNjUpJztcbiAgICBjdHguZm9udCA9ICcxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsVGV4dCgnMTAwJScsIDYsIDE4KTtcbiAgICBjdHguZmlsbFRleHQoJzk3JScsIDYsIGNoICogMC41Nik7XG4gICAgY3R4LmZpbGxUZXh0KCc5NCUnLCA2LCBjaCAtIDYpO1xuXG4gICAgY29uc3Qgc2FtcGxlcyA9IHRoaXMuZW5naW5lLmxpZ2h0Q3VydmU7XG4gICAgaWYgKHNhbXBsZXMubGVuZ3RoIDwgMikge1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBtYXhUID0gdGhpcy5lbmdpbmUuc2ltVGltZTtcbiAgICBjb25zdCBtaW5UID0gbWF4VCAtIHRoaXMuZW5naW5lLm1heEN1cnZlV2luZG93U2VjO1xuICAgIGNvbnN0IG1hcFggPSAodDogbnVtYmVyKSA9PiAzOCArICgodCAtIG1pblQpIC8gdGhpcy5lbmdpbmUubWF4Q3VydmVXaW5kb3dTZWMpICogKGN3IC0gNDYpO1xuICAgIGNvbnN0IG1hcFkgPSAoZmx1eDogbnVtYmVyKSA9PiB7XG4gICAgICAvLyBGbHV4IDEuMDA1IC0+IHRvcCAoMTBweCksIEZsdXggMC45MzUgLT4gYm90dG9tIChjaCAtIDEwcHgpXG4gICAgICBjb25zdCBub3JtID0gKDEuMDA1IC0gZmx1eCkgLyAwLjA3O1xuICAgICAgcmV0dXJuIDEwICsgTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgbm9ybSkpICogKGNoIC0gMjApO1xuICAgIH07XG5cbiAgICAvLyBCYXNlbGluZSAxLjAwMCByZWZlcmVuY2VcbiAgICBjb25zdCBiYXNlWSA9IG1hcFkoMS4wKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg5NCwgMjMwLCAyNTUsIDAuMjUpJztcbiAgICBjdHguc2V0TGluZURhc2goWzQsIDRdKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygzOCwgYmFzZVkpO1xuICAgIGN0eC5saW5lVG8oY3cgLSA4LCBiYXNlWSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAvLyBTaGFkZWQgYXJlYSB1bmRlciBjdXJ2ZSB3aGVuIGRpcHBpbmdcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhtYXBYKHNhbXBsZXNbMF0uc2ltVGltZSksIGJhc2VZKTtcbiAgICBmb3IgKGNvbnN0IHMgb2Ygc2FtcGxlcykge1xuICAgICAgY3R4LmxpbmVUbyhtYXBYKHMuc2ltVGltZSksIG1hcFkocy5mbHV4KSk7XG4gICAgfVxuICAgIGN0eC5saW5lVG8obWFwWChzYW1wbGVzW3NhbXBsZXMubGVuZ3RoIC0gMV0uc2ltVGltZSksIGJhc2VZKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4xNiknO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBHbG93aW5nIGxpZ2h0IGN1cnZlIHN0cm9rZVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNhbXBsZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHN4ID0gbWFwWChzYW1wbGVzW2ldLnNpbVRpbWUpO1xuICAgICAgY29uc3Qgc3kgPSBtYXBZKHNhbXBsZXNbaV0uZmx1eCk7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyhzeCwgc3kpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHN4LCBzeSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjNWVlNmZmJztcbiAgICBjdHgubGluZVdpZHRoID0gMi4yO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIEFubm90YXRlIGFjdGl2ZSBzaGFyay1maW4gZGlwcyBkaXJlY3RseSBvbiB0aGUgZ3JhcGhcbiAgICBmb3IgKGNvbnN0IGRpcCBvZiB0aGlzLmVuZ2luZS5kaXBzKSB7XG4gICAgICBpZiAoZGlwLnN0YXJ0VGltZSA8IG1pblQgLSAyKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHBlYWtYID0gbWFwWChkaXAuc3RhcnRUaW1lICsgMC40NSk7XG4gICAgICBjb25zdCBwZWFrWSA9IG1hcFkoMS4wIC0gZGlwLmRlcHRoKTtcbiAgICAgIGlmIChwZWFrWCA8IDM4IHx8IHBlYWtYID4gY3cgLSA4KSBjb250aW51ZTtcblxuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IHRoaXMuZW5naW5lLnNlbGVjdGVkRGlwSWQgPT09IGRpcC5pZDtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBkaXAubG9nZ2VkID8gJyMzNGQzOTknIDogaXNTZWxlY3RlZCA/ICcjZmZiZTVjJyA6ICcjNWVlNmZmJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocGVha1gsIHBlYWtZLCBpc1NlbGVjdGVkID8gNS41IDogNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgY3R4LmZvbnQgPSAnYm9sZCAxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LmZpbGxUZXh0KGRpcC5sYWJlbCwgTWF0aC5taW4oY3cgLSA0OCwgcGVha1ggLSAxNCksIE1hdGgubWF4KDEyLCBwZWFrWSAtIDgpKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgZmx1eCBoZWFkZXIgdGV4dFxuICAgIGNvbnN0IHBjdCA9ICh0aGlzLmVuZ2luZS5jdXJyZW50Rmx1eCAqIDEwMCkudG9GaXhlZCgyKTtcbiAgICBjb25zdCBhY3RpdmVDb3VudCA9IHRoaXMuZW5naW5lLmdldEFjdGl2ZURpcHMoKS5sZW5ndGg7XG4gICAgaWYgKHRoaXMuZW5naW5lLnNlbGVjdGVkRGlwSWQpIHtcbiAgICAgIHRoaXMuZGV0ZWN0aXZlU3RhdHVzLnRleHRDb250ZW50ID0gJ0RpcCBsb2NrZWQhIENsaWNrIHRoZSBoaWdobGlnaHRlZCBkaXZpbmcgZXhvY29tZXQgYWJvdmUuJztcbiAgICAgIHRoaXMuZGV0ZWN0aXZlU3RhdHVzLnN0eWxlLmNvbG9yID0gJyNmZmJlNWMnO1xuICAgIH0gZWxzZSBpZiAoYWN0aXZlQ291bnQgPiAwKSB7XG4gICAgICB0aGlzLmRldGVjdGl2ZVN0YXR1cy50ZXh0Q29udGVudCA9IGBTaGFyay1maW4gZGlwIGRldGVjdGVkISBGbHV4OiAke3BjdH0lIFx1MjAxNCBDbGljayBkaXAgdG8gbG9ja2A7XG4gICAgICB0aGlzLmRldGVjdGl2ZVN0YXR1cy5zdHlsZS5jb2xvciA9ICcjNWVlNmZmJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kZXRlY3RpdmVTdGF0dXMudGV4dENvbnRlbnQgPSBgQmV0YSBQaWN0b3JpcyBGbHV4OiAke3BjdH0lIChCYXNlbGluZSAxMDAlKWA7XG4gICAgICB0aGlzLmRldGVjdGl2ZVN0YXR1cy5zdHlsZS5jb2xvciA9ICcjYTZjNGUwJztcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3BlY3Ryb2dyYXBoKCk6IHZvaWQge1xuICAgIGNvbnN0IGNhbnZhcyA9IHRoaXMuc3BlY3Ryb0NhbnZhcztcbiAgICBjb25zdCByZWN0ID0gY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGlmIChyZWN0LndpZHRoIDwgMTAgfHwgcmVjdC5oZWlnaHQgPCAxMCkgcmV0dXJuO1xuXG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgY29uc3QgdyA9IE1hdGguZmxvb3IocmVjdC53aWR0aCAqIGRwcik7XG4gICAgY29uc3QgaCA9IE1hdGguZmxvb3IocmVjdC5oZWlnaHQgKiBkcHIpO1xuICAgIGlmIChjYW52YXMud2lkdGggIT09IHcgfHwgY2FudmFzLmhlaWdodCAhPT0gaCkge1xuICAgICAgY2FudmFzLndpZHRoID0gdztcbiAgICAgIGNhbnZhcy5oZWlnaHQgPSBoO1xuICAgIH1cblxuICAgIGNvbnN0IGN0eCA9IHRoaXMuc3BlY3Ryb0N0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zY2FsZShkcHIsIGRwcik7XG4gICAgY29uc3QgY3cgPSByZWN0LndpZHRoO1xuICAgIGNvbnN0IGNoID0gcmVjdC5oZWlnaHQ7XG5cbiAgICAvLyBTdWJ0bGUgdmlvbGV0LXRvLWJsdWUtdG8tcmVkIHNwZWN0cnVtIGdyYWRpZW50IGJhY2tncm91bmRcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIDAsIGN3LCAwKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSg5OSwgMTAyLCAyNDEsIDAuMjUpJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC40NSwgJ3JnYmEoMTM5LCA5MiwgMjQ2LCAwLjI4KScpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuOCwgJ3JnYmEoMjM2LCA3MiwgMTUzLCAwLjIyKScpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI0NCwgNjMsIDk0LCAwLjI4KScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCBjdywgY2gpO1xuXG4gICAgY29uc3QgcmVzdFggPSBjdyAqIDAuMzQ7XG4gICAgLy8gUmVzdCB3YXZlbGVuZ3RoIHZlcnRpY2FsIGRhc2hlZCBtYXJrZXIgKDM5My40IG5tKVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIyNCwgMjQyLCAyNTQsIDAuNSknO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbMywgM10pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHJlc3RYLCA0KTtcbiAgICBjdHgubGluZVRvKHJlc3RYLCBjaCAtIDQpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgY29uc3QgdmVsID0gdGhpcy5lbmdpbmUuY3VycmVudFJlZHNoaWZ0S21TO1xuICAgIGNvbnN0IHNoaWZ0UHggPSAodmVsIC8gMTAwKSAqIChjdyAqIDAuNDgpO1xuICAgIGNvbnN0IGRpcENlbnRlclggPSByZXN0WCArIHNoaWZ0UHg7XG4gICAgY29uc3QgZGlwU3RyZW5ndGggPSB2ZWwgPiAyID8gTWF0aC5taW4oMSwgdmVsIC8gNTUpIDogMDtcblxuICAgIC8vIERyYXcgYWJzb3JwdGlvbiBzcGVjdHJ1bSBjdXJ2ZSAoc3RlbGxhciByZXN0IGRpcCArIHJlZHNoaWZ0ZWQgY29tZXQgQ2EgSUkgZGlwKVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCB4ID0gMDsgeCA8PSBjdzsgeCArPSAyKSB7XG4gICAgICAvLyBOYXJyb3cgc3RhdGlvbmFyeSBzdGVsbGFyIENhIElJIGNvcmUgYXQgcmVzdFhcbiAgICAgIGNvbnN0IHN0ZWxsYXJEaXAgPSAwLjI4ICogTWF0aC5leHAoLU1hdGgucG93KCh4IC0gcmVzdFgpIC8gNS41LCAyKSk7XG4gICAgICAvLyBSZWRzaGlmdGVkIGZhbGxpbmcgY29tZXQgZ2FzIGFic29ycHRpb24gdHJvdWdoIHRvIHRoZSByaWdodFxuICAgICAgY29uc3QgY29tZXREaXAgPSBkaXBTdHJlbmd0aCAqIDAuNjIgKiBNYXRoLmV4cCgtTWF0aC5wb3coKHggLSBkaXBDZW50ZXJYKSAvIDExLCAyKSk7XG4gICAgICBjb25zdCB5ID0gMTAgKyAoc3RlbGxhckRpcCArIGNvbWV0RGlwKSAqIChjaCAtIDE4KTtcbiAgICAgIGlmICh4ID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSB2ZWwgPiAyID8gJyNlODc5ZjknIDogJyM5M2M1ZmQnO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFJlZHNoaWZ0IGFycm93IGluZGljYXRvciB3aGVuIGdhcyBpcyBmYWxsaW5nIGludG8gc3RhclxuICAgIGlmICh2ZWwgPiA0KSB7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZiNzE4NSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhyZXN0WCArIDQsIGNoICogMC4zNSk7XG4gICAgICBjdHgubGluZVRvKGRpcENlbnRlclggLSAzLCBjaCAqIDAuMzUpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIHRoaXMuc3BlY3Ryb1ZlbC50ZXh0Q29udGVudCA9IGArJHt2ZWx9IGttL3NgO1xuICAgIHRoaXMuc3BlY3Ryb0NhcHRpb24udGV4dENvbnRlbnQgPVxuICAgICAgdmVsID4gNCA/ICdDYSBJSSBkaXZpbmcgaW50byBzdGFyIChSZWRzaGlmdCEpJyA6ICdCYXNlbGluZSBDYSBJSSAoTm8gZGl2aW5nIGdhcyknO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxNQUFNO0FBQzdCLGFBQUssS0FBSztBQUNWLGFBQUssVUFBVTtBQUNmLGFBQUssT0FBTyxRQUFRO0FBQUEsTUFDdEI7QUFhQSxlQUFTLFlBQVksU0FBUyxPQUFPLElBQUksU0FBUyxNQUFNO0FBQ3RELFlBQUksT0FBTyxPQUFPLFlBQVk7QUFDNUIsZ0JBQU0sSUFBSSxVQUFVLGlDQUFpQztBQUFBLFFBQ3ZEO0FBRUEsWUFBSSxXQUFXLElBQUksR0FBRyxJQUFJLFdBQVcsU0FBUyxJQUFJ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
