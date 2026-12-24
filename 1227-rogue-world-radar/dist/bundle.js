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

  // ../tmp/pf-build-phaser-shim-r0SIos/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-r0SIos/phaser-global-shim.cjs"(exports, module) {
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

  // src/data/astronomyData.ts
  var VOCABULARY = {
    infrared: {
      term: "Infrared Light",
      definition: "A kind of invisible heat light that shines right through thick space dust! Space telescopes use infrared cameras to spot warm baby planets hiding inside nebulae."
    },
    binary_rogue: {
      term: "Binary Rogue Worlds",
      definition: "Two giant, Jupiter-sized planets orbiting each other while drifting freely through space with no parent star at all."
    },
    jupiter_mass: {
      term: "Jupiter Mass (M_J)",
      definition: "A unit astronomers use to weigh giant planets. 1 M_J equals the mass of Jupiter, the largest planet in our Solar System."
    },
    mass_ratio: {
      term: "Mass Ratio (M\u2082 / M\u2081)",
      definition: "Compares the smaller partner to the larger partner. Closer to 1.0 means they are nearly twins (common in Cloud Fragmentation); a lower number means one is much heavier than the other (common in Planetary Scattering)."
    },
    binary_separation: {
      term: "Binary Separation (AU)",
      definition: "The distance between the two worlds measured in Astronomical Units (1 AU is the distance from Earth to the Sun). Wide pairs (>100 AU) often formed from collapsing gas; tighter pairs (<100 AU) are more likely ejected planets."
    },
    eccentricity: {
      term: "Orbital Eccentricity",
      definition: "Measures how stretched out an orbit is. A low number (0.1\u20130.25) is nearly a calm circle; a high number (0.50+) is a stretched oval caused by a dramatic gravitational kick."
    },
    spectroscopy: {
      term: "Spectroscopy",
      definition: "Splitting light into a rainbow-like bar code! Every chemical gas absorbs its own colors, letting astronomers read what a planet\u2019s atmosphere is made of from trillions of miles away."
    },
    cloud_fragmentation: {
      term: "Cloud Fragmentation",
      definition: 'The "tiny star" theory: a giant cloud of nebula gas collapses directly into two free-floating worlds side by side, leaving wider orbits, matched masses, and mostly primordial hydrogen/methane gas.'
    },
    planetary_scattering: {
      term: "Planetary-System Scattering",
      definition: 'The "cosmic slingshot" theory: giant planets form in a disk around a young star, then a close gravitational encounter flings a pair out into deep space together\u2014often with tighter, stretched orbits and extra heavy elements.'
    },
    volatile_anomaly: {
      term: "Rare Volatile Gases",
      definition: "Unusual chemical vapors like phosphine, hydrogen sulfide, or glowing silicate clouds that hint at active storms or unusual chemistry in a rogue world\u2019s atmosphere."
    },
    data_distortion: {
      term: "Data Distortion",
      definition: "Thick clouds of cosmic dust scatter infrared signals and add noisy static to your telescope\u2019s receiver, making it harder to keep a clean signal lock."
    },
    stellar_nursery: {
      term: "Stellar Nursery",
      definition: "A dense region of gas and dust\u2014like the Orion Nebula\u2014where thousands of brand-new stars and rogue worlds are being born right now."
    }
  };
  var SECTORS = [
    {
      id: "trapezium_core",
      name: "Trapezium Core",
      subtitle: "Bright Central Nursery",
      description: "The glowing heart of the Orion Nebula where bright infrared rogue world pairs stand out clearly between gentle dust filaments.",
      unlockCost: 0,
      dustCount: 6,
      dustSpeed: 22,
      tintHex: 16777215
    },
    {
      id: "molecular_edge",
      name: "Molecular Cloud Edge",
      subtitle: "Dense Dust & Faint Thermal Pairs",
      description: "Richer dust pillars hide cooler, dimmer rogue pairs. Publish your first paper to earn telescope time in this sector.",
      paperTitle: "Paper I: Mass Ratios of Free-Floating Orion Binaries",
      unlockCost: 180,
      dustCount: 9,
      dustSpeed: 30,
      tintHex: 16046335
    },
    {
      id: "protostellar_disks",
      name: "Protostellar Disks",
      subtitle: "Young Star Systems & Ejection Zones",
      description: "Crowded newborn star systems where gravitational slingshots frequently scatter planet pairs and stir rare volatile clouds.",
      paperTitle: "Paper II: Ejection vs. Fragmentation in Orion Nurseries",
      unlockCost: 320,
      dustCount: 11,
      dustSpeed: 38,
      tintHex: 16770256
    }
  ];
  var INSTRUMENTS = [
    {
      id: "spectroscopic_filter",
      name: "Spectroscopic Filters",
      shortLabel: "Filter",
      cost: 120,
      description: "Precision infrared band-pass filters that cut through cosmic dust noise 2.5\xD7 faster and protect your signal lock.",
      popupId: "instrument_filter"
    },
    {
      id: "heat_map",
      name: "Stellar Nursery Heat Map",
      shortLabel: "Heat Map",
      cost: 180,
      description: "Overlays a thermal glow map that reveals faint, cool binary rogue world signatures hiding across the nebula.",
      popupId: "instrument_heatmap"
    },
    {
      id: "trajectory_tracer",
      name: "Orbital Trajectory Tracers",
      shortLabel: "Trajectories",
      cost: 240,
      description: "Plots past & future binary motion arcs on the radar and awards +25% bonus Research Data on accurate analyses.",
      popupId: "instrument_tracer"
    }
  ];
  var BINARY_PAIRS = [
    // SECTOR 1: TRAPEZIUM CORE
    {
      id: "tc-01",
      designation: "ORION-JMB-01 A/B",
      sectorId: "trapezium_core",
      nx: 0.3,
      ny: 0.36,
      targetWavelength: 2.4,
      visualRadius: 26,
      massPrimaryMj: 4.4,
      massSecondaryMj: 3.9,
      separationAU: 215,
      eccentricity: 0.16,
      metallicityNote: "Primordial Nebula Gas",
      gases: [
        { name: "Water Vapor", formula: "H\u2082O", percent: 44, color: "#6de8d8" },
        { name: "Methane", formula: "CH\u2084", percent: 34, color: "#f6c970" },
        { name: "Ammonia", formula: "NH\u2083", percent: 16, color: "#f274a8" },
        { name: "Carbon Monoxide", formula: "CO", percent: 6, color: "#b78cff" }
      ],
      anomalyBonus: 0,
      origin: "fragmentation",
      explanation: "Spot on! A wide 215 AU separation, nearly twin masses (0.89 ratio), and calm circular motion are classic clues of Star-Like Cloud Fragmentation\u2014both worlds condensed directly from the same gas cloud.",
      baseReward: 85
    },
    {
      id: "tc-02",
      designation: "ORION-JMB-02 A/B",
      sectorId: "trapezium_core",
      nx: 0.72,
      ny: 0.34,
      targetWavelength: 3.6,
      visualRadius: 19,
      massPrimaryMj: 6.2,
      massSecondaryMj: 2.1,
      separationAU: 48,
      eccentricity: 0.64,
      metallicityNote: "Heavy-Element Enriched",
      gases: [
        { name: "Methane", formula: "CH\u2084", percent: 38, color: "#f6c970" },
        { name: "Water Vapor", formula: "H\u2082O", percent: 29, color: "#6de8d8" },
        { name: "Carbon Monoxide", formula: "CO", percent: 21, color: "#b78cff" },
        { name: "Phosphine", formula: "PH\u2083", percent: 12, color: "#72e8a8", isRareAnomaly: true }
      ],
      anomalyName: "Deep-Storm Phosphine (PH\u2083)",
      anomalyBonus: 45,
      origin: "scattering",
      explanation: "Great deduction! Tight 48 AU spacing, an unequal mass ratio (0.34), stretched 0.64 eccentricity, and heavy-element enrichment point strongly to Planetary-System Scattering.",
      baseReward: 95
    },
    {
      id: "tc-03",
      designation: "ORION-JMB-03 A/B",
      sectorId: "trapezium_core",
      nx: 0.68,
      ny: 0.72,
      targetWavelength: 1.75,
      visualRadius: 27,
      massPrimaryMj: 3.2,
      massSecondaryMj: 2.7,
      separationAU: 185,
      eccentricity: 0.21,
      metallicityNote: "Primordial Nebula Gas",
      gases: [
        { name: "Water Vapor", formula: "H\u2082O", percent: 46, color: "#6de8d8" },
        { name: "Methane", formula: "CH\u2084", percent: 31, color: "#f6c970" },
        { name: "Ammonia", formula: "NH\u2083", percent: 18, color: "#f274a8" },
        { name: "Carbon Monoxide", formula: "CO", percent: 5, color: "#b78cff" }
      ],
      anomalyBonus: 0,
      origin: "fragmentation",
      explanation: "Confirmed! Their wide 185 AU binary separation and closely matched masses (0.84 ratio) mirror how tiny binary stars form from fragmenting nebula filaments.",
      baseReward: 90
    },
    {
      id: "tc-04",
      designation: "ORION-JMB-04 A/B",
      sectorId: "trapezium_core",
      nx: 0.28,
      ny: 0.74,
      targetWavelength: 4.25,
      visualRadius: 18,
      massPrimaryMj: 5.5,
      massSecondaryMj: 2.4,
      separationAU: 62,
      eccentricity: 0.58,
      metallicityNote: "Disk-Enriched Metals",
      gases: [
        { name: "Carbon Monoxide", formula: "CO", percent: 33, color: "#b78cff" },
        { name: "Water Vapor", formula: "H\u2082O", percent: 31, color: "#6de8d8" },
        { name: "Methane", formula: "CH\u2084", percent: 26, color: "#f6c970" },
        { name: "Ammonia", formula: "NH\u2083", percent: 10, color: "#f274a8" }
      ],
      anomalyBonus: 0,
      origin: "scattering",
      explanation: "Accurate analysis! Unequal masses (0.44 ratio), high carbon monoxide metallicity, and a compact, eccentric 62 AU orbit indicate a gravitational slingshot ejection.",
      baseReward: 95
    },
    // SECTOR 2: MOLECULAR CLOUD EDGE
    {
      id: "me-01",
      designation: "ORION-EDGE-05 A/B",
      sectorId: "molecular_edge",
      nx: 0.24,
      ny: 0.3,
      targetWavelength: 2.95,
      visualRadius: 28,
      massPrimaryMj: 2.8,
      massSecondaryMj: 2.5,
      separationAU: 260,
      eccentricity: 0.14,
      metallicityNote: "Primordial Nebula Gas",
      gases: [
        { name: "Water Vapor", formula: "H\u2082O", percent: 42, color: "#6de8d8" },
        { name: "Methane", formula: "CH\u2084", percent: 35, color: "#f6c970" },
        { name: "Ammonia", formula: "NH\u2083", percent: 14, color: "#f274a8" },
        { name: "Hydrogen Sulfide", formula: "H\u2082S", percent: 9, color: "#72e8a8", isRareAnomaly: true }
      ],
      anomalyName: "Trace Hydrogen Sulfide (H\u2082S)",
      anomalyBonus: 55,
      origin: "fragmentation",
      explanation: "Excellent work! At 260 AU apart with nearly identical masses (0.89 ratio), this pair almost certainly collapsed gently out of the molecular cloud edge.",
      baseReward: 110
    },
    {
      id: "me-02",
      designation: "ORION-EDGE-06 A/B",
      sectorId: "molecular_edge",
      nx: 0.76,
      ny: 0.28,
      targetWavelength: 4.55,
      visualRadius: 18,
      massPrimaryMj: 7.4,
      massSecondaryMj: 2.6,
      separationAU: 39,
      eccentricity: 0.71,
      metallicityNote: "Heavy-Element Enriched",
      gases: [
        { name: "Carbon Monoxide", formula: "CO", percent: 37, color: "#b78cff" },
        { name: "Methane", formula: "CH\u2084", percent: 32, color: "#f6c970" },
        { name: "Water Vapor", formula: "H\u2082O", percent: 22, color: "#6de8d8" },
        { name: "Ammonia", formula: "NH\u2083", percent: 9, color: "#f274a8" }
      ],
      anomalyBonus: 0,
      isFaintThermal: true,
      origin: "scattering",
      explanation: "Brilliant! Even hiding in the cold cloud edge, its 0.71 eccentricity, tight 39 AU spacing, and heavy carbon monoxide signal reveal a violent planetary scattering event.",
      baseReward: 120
    },
    {
      id: "me-03",
      designation: "ORION-EDGE-07 A/B",
      sectorId: "molecular_edge",
      nx: 0.54,
      ny: 0.75,
      targetWavelength: 1.55,
      visualRadius: 26,
      massPrimaryMj: 5.1,
      massSecondaryMj: 4,
      separationAU: 170,
      eccentricity: 0.22,
      metallicityNote: "Low-Metallicity Primordial",
      gases: [
        { name: "Water Vapor", formula: "H\u2082O", percent: 48, color: "#6de8d8" },
        { name: "Methane", formula: "CH\u2084", percent: 33, color: "#f6c970" },
        { name: "Ammonia", formula: "NH\u2083", percent: 15, color: "#f274a8" },
        { name: "Carbon Monoxide", formula: "CO", percent: 4, color: "#b78cff" }
      ],
      anomalyBonus: 0,
      isFaintThermal: true,
      origin: "fragmentation",
      explanation: "Spot on! Low metallicity, a 0.78 mass ratio, and wide 170 AU orbit strongly match direct Cloud Fragmentation.",
      baseReward: 115
    },
    {
      id: "me-04",
      designation: "ORION-EDGE-08 A/B",
      sectorId: "molecular_edge",
      nx: 0.26,
      ny: 0.68,
      targetWavelength: 3.3,
      visualRadius: 20,
      massPrimaryMj: 4.9,
      massSecondaryMj: 1.9,
      separationAU: 54,
      eccentricity: 0.62,
      metallicityNote: "Silicate-Rich Disk Dust",
      gases: [
        { name: "Methane", formula: "CH\u2084", percent: 34, color: "#f6c970" },
        { name: "Water Vapor", formula: "H\u2082O", percent: 28, color: "#6de8d8" },
        { name: "Carbon Monoxide", formula: "CO", percent: 24, color: "#b78cff" },
        { name: "Silicate Clouds", formula: "SiO\u2082", percent: 14, color: "#72e8a8", isRareAnomaly: true }
      ],
      anomalyName: "Glowing Silicate Clouds (SiO\u2082)",
      anomalyBonus: 60,
      origin: "scattering",
      explanation: "Great catch! Rocky silicate cloud dust, unequal masses (0.39 ratio), and a tight 54 AU stretched orbit are signatures of planets born in a dusty disk and scattered out.",
      baseReward: 120
    },
    // SECTOR 3: PROTOSTELLAR DISKS
    {
      id: "pd-01",
      designation: "ORION-DISK-09 A/B",
      sectorId: "protostellar_disks",
      nx: 0.25,
      ny: 0.28,
      targetWavelength: 4.1,
      visualRadius: 17,
      massPrimaryMj: 8.1,
      massSecondaryMj: 2.3,
      separationAU: 32,
      eccentricity: 0.74,
      metallicityNote: "High-Metallicity Core",
      gases: [
        { name: "Carbon Monoxide", formula: "CO", percent: 36, color: "#b78cff" },
        { name: "Water Vapor", formula: "H\u2082O", percent: 27, color: "#6de8d8" },
        { name: "Methane", formula: "CH\u2084", percent: 24, color: "#f6c970" },
        { name: "Phosphine", formula: "PH\u2083", percent: 13, color: "#72e8a8", isRareAnomaly: true }
      ],
      anomalyName: "Upwelling Phosphine (PH\u2083)",
      anomalyBonus: 70,
      origin: "scattering",
      explanation: "Textbook Planetary Scattering! A super-tight 32 AU separation, dramatic 0.74 eccentricity, and lopsided 0.28 mass ratio show a recent disk ejection.",
      baseReward: 135
    },
    {
      id: "pd-02",
      designation: "ORION-DISK-10 A/B",
      sectorId: "protostellar_disks",
      nx: 0.75,
      ny: 0.3,
      targetWavelength: 2.05,
      visualRadius: 27,
      massPrimaryMj: 3.6,
      massSecondaryMj: 3.1,
      separationAU: 230,
      eccentricity: 0.19,
      metallicityNote: "Primordial Nebula Gas",
      gases: [
        { name: "Water Vapor", formula: "H\u2082O", percent: 45, color: "#6de8d8" },
        { name: "Methane", formula: "CH\u2084", percent: 34, color: "#f6c970" },
        { name: "Ammonia", formula: "NH\u2083", percent: 16, color: "#f274a8" },
        { name: "Carbon Monoxide", formula: "CO", percent: 5, color: "#b78cff" }
      ],
      anomalyBonus: 0,
      isFaintThermal: true,
      origin: "fragmentation",
      explanation: "Right on! Even near protostellar disks, some pairs still form via Cloud Fragmentation\u2014shown here by the wide 230 AU separation and 0.86 twin-like mass ratio.",
      baseReward: 130
    },
    {
      id: "pd-03",
      designation: "ORION-DISK-11 A/B",
      sectorId: "protostellar_disks",
      nx: 0.72,
      ny: 0.74,
      targetWavelength: 3.85,
      visualRadius: 19,
      massPrimaryMj: 6.8,
      massSecondaryMj: 2.9,
      separationAU: 44,
      eccentricity: 0.67,
      metallicityNote: "Heavy-Element Enriched",
      gases: [
        { name: "Methane", formula: "CH\u2084", percent: 32, color: "#f6c970" },
        { name: "Carbon Monoxide", formula: "CO", percent: 31, color: "#b78cff" },
        { name: "Water Vapor", formula: "H\u2082O", percent: 25, color: "#6de8d8" },
        { name: "Silicate Clouds", formula: "SiO\u2082", percent: 12, color: "#72e8a8", isRareAnomaly: true }
      ],
      anomalyName: "Warm Silicate Clouds (SiO\u2082)",
      anomalyBonus: 70,
      isFaintThermal: true,
      origin: "scattering",
      explanation: "Confirmed! Tight 44 AU spacing, silicate disk dust, and unequal masses (0.43 ratio) reveal two gas giants flung free from a crowded young star system.",
      baseReward: 140
    },
    {
      id: "pd-04",
      designation: "ORION-DISK-12 A/B",
      sectorId: "protostellar_disks",
      nx: 0.28,
      ny: 0.74,
      targetWavelength: 1.45,
      visualRadius: 28,
      massPrimaryMj: 4.8,
      massSecondaryMj: 4.1,
      separationAU: 245,
      eccentricity: 0.15,
      metallicityNote: "Primordial Nebula Gas",
      gases: [
        { name: "Water Vapor", formula: "H\u2082O", percent: 44, color: "#6de8d8" },
        { name: "Methane", formula: "CH\u2084", percent: 33, color: "#f6c970" },
        { name: "Ammonia", formula: "NH\u2083", percent: 13, color: "#f274a8" },
        { name: "Hydrogen Sulfide", formula: "H\u2082S", percent: 10, color: "#72e8a8", isRareAnomaly: true }
      ],
      anomalyName: "Deep Hydrogen Sulfide (H\u2082S)",
      anomalyBonus: 65,
      origin: "fragmentation",
      explanation: "Outstanding astronomy! Wide 245 AU separation, calm 0.15 orbit, and nearly equal masses (0.85 ratio) confirm Cloud Fragmentation\u2014plus you logged a rare H\u2082S anomaly!",
      baseReward: 140
    }
  ];
  var POPUP_CONCEPTS = {
    dust_distortion: {
      title: "Cosmic Dust & Data Distortion",
      html: `Your probe just entered a drifting <span class="vocab-term" data-term="data_distortion">cosmic dust cloud</span>! Dense dust scatters <span class="vocab-term" data-term="infrared">infrared</span> light, adding static noise that weakens your signal lock. Steer around thick clouds\u2014or unlock <strong>Spectroscopic Filters</strong> in the Lab to cut right through the noise!`
    },
    anomaly_bonus: {
      title: "Atmospheric Anomaly Bonus!",
      html: `Your <span class="vocab-term" data-term="spectroscopy">spectroscopy</span> scan detected <span class="vocab-term" data-term="volatile_anomaly">rare volatile gases</span> in this binary pair\u2019s clouds! Logging rare gases earns bonus Research Data and helps astronomers understand weather on rogue worlds.`
    },
    publish_ready: {
      title: "Ready to Publish & Upgrade!",
      html: `You have collected enough Research Data to unlock a new astronomical instrument or publish a paper in <strong>Lab &amp; Sectors</strong>! Real astronomers publish findings to earn telescope time in deeper parts of the <span class="vocab-term" data-term="stellar_nursery">Orion Nebula</span>.`
    },
    instrument_filter: {
      title: "Spectroscopic Filters Online",
      html: `Your new <strong>Spectroscopic Filters</strong> isolate clean infrared bands, slashing dust static penalties by 60% and recovering signal lock 2.5\xD7 faster. Toggle them anytime from the top bar!`
    },
    instrument_heatmap: {
      title: "Stellar Nursery Heat Map Online",
      html: `Activate the <strong>Heat Map</strong> button in the top bar to reveal faint thermal halos around cool, hidden <span class="vocab-term" data-term="binary_rogue">binary rogue worlds</span> that are otherwise nearly invisible until you fly right up to them.`
    },
    instrument_tracer: {
      title: "Orbital Trajectory Tracers Online",
      html: `With <strong>Trajectories</strong> toggled on, your radar projects each pair\u2019s orbital path\u2014making it easy to spot calm wide circles (<span class="vocab-term" data-term="cloud_fragmentation">Cloud Fragmentation</span>) versus tight stretched ovals (<span class="vocab-term" data-term="planetary_scattering">Planetary Scattering</span>)\u2014and grants +25% bonus Research Data!`
    }
  };
  var TUTORIAL_STEPS = [
    {
      step: 0,
      label: "Tutorial 1 of 4 \u2014 Steer the Probe",
      desktopHtml: 'Use <strong>WASD / Arrow Keys</strong> or <strong>drag on the radar</strong> to pilot your <span class="vocab-term" data-term="infrared">infrared</span> survey probe toward a glowing binary pair.',
      touchHtml: '<strong>Drag anywhere on the radar</strong> to pilot your <span class="vocab-term" data-term="infrared">infrared</span> survey probe toward a glowing binary pair.'
    },
    {
      step: 1,
      label: "Tutorial 2 of 4 \u2014 Approach a Binary Signature",
      desktopHtml: 'Fly close to a pulsing rose-gold <span class="vocab-term" data-term="binary_rogue">binary rogue world</span> ring while steering clear of dark drifting dust clouds.',
      touchHtml: 'Fly close to a pulsing rose-gold <span class="vocab-term" data-term="binary_rogue">binary rogue world</span> ring while steering clear of dark drifting dust clouds.'
    },
    {
      step: 2,
      label: "Tutorial 3 of 4 \u2014 Calibrate Wavelength Receiver",
      desktopHtml: "Adjust the <strong>Wavelength Slider</strong> (or press <strong>Q / E</strong>) until your golden wave matches the cyan target wave and <strong>Signal Lock</strong> reaches 100%.",
      touchHtml: "Slide the <strong>Wavelength Tuner</strong> (or tap <strong>\u2212 / +</strong>) until your golden wave matches the cyan target wave and <strong>Signal Lock</strong> hits 100%."
    },
    {
      step: 3,
      label: "Tutorial 4 of 4 \u2014 Classify the Origin",
      desktopHtml: 'Inspect the <span class="vocab-term" data-term="mass_ratio">Mass Ratio</span>, <span class="vocab-term" data-term="binary_separation">Separation</span>, and <span class="vocab-term" data-term="spectroscopy">Spectroscopy</span> chart, then pick <strong>Cloud Fragmentation</strong> or <strong>Planetary Scattering</strong>!',
      touchHtml: "Tap any teal term for a friendly definition, then compare the metrics and choose <strong>Cloud Fragmentation</strong> or <strong>Planetary Scattering</strong>!"
    }
  ];

  // src/scenes/RadarScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/systems/events.ts
  var gameEvents = new eventemitter3_default();

  // src/scenes/RadarScene.ts
  var RadarScene = class extends import_phaser.default.Scene {
    bgTile;
    starGfx;
    gridGfx;
    overlayGfx;
    probe;
    pairs = [];
    dustClouds = [];
    stars = [];
    worldWidth = 1400;
    worldHeight = 960;
    probeVx = 0;
    probeVy = 0;
    probeAngle = -Math.PI / 2;
    cursors;
    keys;
    pointerActive = false;
    pointerWorldX = 0;
    pointerWorldY = 0;
    isPlaying = false;
    isPaused = false;
    elapsed = 0;
    movedDistance = 0;
    receiverWavelength = 2.5;
    activeTarget = null;
    lockProgress = 0;
    inDust = false;
    dustSoundCooldown = 0;
    lastHudEmit = 0;
    getSave;
    audio;
    onResizeBound;
    constructor() {
      super({ key: "RadarScene" });
    }
    configure(getSave, audio) {
      this.getSave = getSave;
      this.audio = audio;
    }
    preload() {
      if (!this.textures.exists("nebula_bg")) {
        this.load.image("nebula_bg", "assets/backgrounds/orion_nebula_bg.png");
      }
      if (!this.textures.exists("probe")) {
        this.load.image("probe", "assets/sprites/probe_reticle.png");
      }
      if (!this.textures.exists("world_warm")) {
        this.load.image("world_warm", "assets/sprites/rogue_world_warm.png");
      }
      if (!this.textures.exists("world_cool")) {
        this.load.image("world_cool", "assets/sprites/rogue_world_cool.png");
      }
      if (!this.textures.exists("dust")) {
        this.load.image("dust", "assets/sprites/dust_cloud.png");
      }
    }
    create() {
      this.isPlaying = false;
      this.isPaused = false;
      this.elapsed = 0;
      this.movedDistance = 0;
      this.lockProgress = 0;
      this.activeTarget = null;
      this.inDust = false;
      this.pointerActive = false;
      this.pointerWorldX = 0;
      this.pointerWorldY = 0;
      this.pairs = [];
      this.dustClouds = [];
      const cam = this.cameras.main;
      cam.setBounds(0, 0, this.worldWidth, this.worldHeight);
      cam.setBackgroundColor("#140919");
      this.bgTile = this.add.tileSprite(0, 0, this.scale.width, this.scale.height, "nebula_bg").setOrigin(0, 0).setScrollFactor(0).setDepth(0);
      this.starGfx = this.add.graphics().setScrollFactor(0).setDepth(1);
      this.gridGfx = this.add.graphics().setDepth(2);
      this.overlayGfx = this.add.graphics().setDepth(5);
      this.initStars();
      this.probe = this.add.image(this.worldWidth * 0.5, this.worldHeight * 0.5, "probe").setScale(0.27).setDepth(8);
      cam.startFollow(this.probe, true, 0.1, 0.1);
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keys = {
          W: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          A: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          S: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          D: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          Q: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.Q),
          E: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.E)
        };
      }
      this.input.on("pointerdown", (pointer) => {
        if (!this.isPlaying || this.isPaused) return;
        this.pointerActive = true;
        const wp = cam.getWorldPoint(pointer.x, pointer.y);
        this.pointerWorldX = wp.x;
        this.pointerWorldY = wp.y;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.pointerActive || !this.isPlaying || this.isPaused) return;
        const wp = cam.getWorldPoint(pointer.x, pointer.y);
        this.pointerWorldX = wp.x;
        this.pointerWorldY = wp.y;
      });
      this.input.on("pointerup", () => {
        this.pointerActive = false;
      });
      this.input.on("pointerupoutside", () => {
        this.pointerActive = false;
      });
      this.onResizeBound = (gameSize) => {
        this.handleResize(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.onResizeBound);
      this.handleResize(this.scale.width, this.scale.height);
      const initialSector = this.getSave ? this.getSave().currentSector : "trapezium_core";
      this.loadSector(initialSector);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
        this.pointerActive = false;
      });
    }
    initStars() {
      this.stars = [];
      let seed = 1337;
      const rand = () => {
        seed = seed * 16807 % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let i = 0; i < 85; i++) {
        this.stars.push({
          x: rand() * 1600,
          y: rand() * 1e3,
          r: 0.9 + rand() * 1.9,
          alpha: 0.35 + rand() * 0.55,
          phase: rand() * Math.PI * 2,
          parallax: 0.15 + rand() * 0.25
        });
      }
    }
    handleResize(width, height) {
      if (!this.bgTile) return;
      const cam = this.cameras.main;
      const minDim = Math.min(width, height);
      const zoom = minDim < 520 ? 0.78 : minDim < 720 ? 0.9 : 1;
      cam.setZoom(zoom);
      this.bgTile.setOrigin(0.5, 0.5).setPosition(width * 0.5, height * 0.5).setSize(Math.ceil(width / zoom) + 8, Math.ceil(height / zoom) + 8);
    }
    setPlaying(playing) {
      this.isPlaying = playing;
      if (!playing) {
        this.pointerActive = false;
      }
    }
    setPaused(paused) {
      this.isPaused = paused;
      if (paused) {
        this.pointerActive = false;
      }
    }
    setReceiverWavelength(val) {
      this.receiverWavelength = import_phaser.default.Math.Clamp(Math.round(val * 100) / 100, 1, 5);
    }
    getReceiverWavelength() {
      return this.receiverWavelength;
    }
    getProbePosition() {
      return {
        x: this.probe ? Math.round(this.probe.x) : 0,
        y: this.probe ? Math.round(this.probe.y) : 0
      };
    }
    isInDust() {
      return this.inDust;
    }
    loadSector(sectorId) {
      for (const p of this.pairs) {
        p.planetA.destroy();
        p.planetB.destroy();
      }
      for (const d of this.dustClouds) {
        d.sprite.destroy();
      }
      this.pairs = [];
      this.dustClouds = [];
      this.activeTarget = null;
      this.lockProgress = 0;
      this.inDust = false;
      const sectorCfg = SECTORS.find((s) => s.id === sectorId) ?? SECTORS[0];
      if (this.bgTile) {
        this.bgTile.setTint(sectorCfg.tintHex);
      }
      if (this.probe) {
        this.probe.setPosition(this.worldWidth * 0.5, this.worldHeight * 0.5);
        this.probeVx = 0;
        this.probeVy = 0;
      }
      const sectorPairs = BINARY_PAIRS.filter((p) => p.sectorId === sectorId);
      for (let i = 0; i < sectorPairs.length; i++) {
        const data = sectorPairs[i];
        const cx = data.nx * this.worldWidth;
        const cy = data.ny * this.worldHeight;
        const scaleA = import_phaser.default.Math.Clamp(0.12 + data.massPrimaryMj * 0.012, 0.14, 0.24);
        const scaleB = import_phaser.default.Math.Clamp(0.11 + data.massSecondaryMj * 0.012, 0.12, 0.21);
        const planetA = this.add.image(cx, cy, "world_warm").setScale(scaleA).setDepth(6);
        const planetB = this.add.image(cx, cy, "world_cool").setScale(scaleB).setDepth(6);
        this.pairs.push({
          data,
          cx,
          cy,
          angle: i * 1.4,
          orbitSpeed: data.origin === "scattering" ? 0.85 : 0.42,
          planetA,
          planetB,
          pulsePhase: i * 1.1
        });
      }
      let seed = sectorId.length * 919 + 41;
      const rand = () => {
        seed = seed * 16807 % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let i = 0; i < sectorCfg.dustCount; i++) {
        let dx = 120 + rand() * (this.worldWidth - 240);
        let dy = 120 + rand() * (this.worldHeight - 240);
        if (import_phaser.default.Math.Distance.Between(dx, dy, this.worldWidth * 0.5, this.worldHeight * 0.5) < 180) {
          dx = dx < this.worldWidth * 0.5 ? dx - 210 : dx + 210;
        }
        const scale = 0.28 + rand() * 0.18;
        const angle = rand() * Math.PI * 2;
        const speed = sectorCfg.dustSpeed * (0.75 + rand() * 0.5);
        const sprite = this.add.image(dx, dy, "dust").setScale(scale).setAlpha(0.86).setDepth(7);
        const hitRadius = 104 * scale;
        this.dustClouds.push({
          sprite,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          rotSpeed: (rand() - 0.5) * 0.22,
          hitRadius
        });
      }
      this.drawRadarGrid();
    }
    drawRadarGrid() {
      const g = this.gridGfx;
      g.clear();
      const step = 120;
      g.lineStyle(1, 16173424, 0.11);
      for (let x = 0; x <= this.worldWidth; x += step) {
        g.lineBetween(x, 0, x, this.worldHeight);
      }
      for (let y = 0; y <= this.worldHeight; y += step) {
        g.lineBetween(0, y, this.worldWidth, y);
      }
      const cx = this.worldWidth * 0.5;
      const cy = this.worldHeight * 0.5;
      g.lineStyle(1.2, 15889576, 0.17);
      for (const radius of [180, 340, 500]) {
        g.strokeCircle(cx, cy, radius);
      }
      g.lineStyle(2, 16173424, 0.28);
      g.strokeRect(24, 24, this.worldWidth - 48, this.worldHeight - 48);
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    /** Deterministic step usable by both update() and window.game.sim(seconds) */
    stepSimulation(dt) {
      if (!this.probe || !this.bgTile) return;
      this.elapsed += dt;
      const cam = this.cameras.main;
      if (!this.isPlaying) {
        this.bgTile.tilePositionX += dt * 10;
        this.bgTile.tilePositionY += dt * 4;
        this.updatePairs(dt);
        this.updateDust(dt);
        this.drawStars(cam);
        this.drawOverlays();
        return;
      }
      if (this.isPaused) {
        this.drawStars(cam);
        this.drawOverlays();
        return;
      }
      this.updateProbeMovement(dt);
      this.updatePairs(dt);
      this.updateDust(dt);
      this.updateCalibration(dt);
      this.bgTile.tilePositionX = cam.scrollX * 0.42 + this.elapsed * 3;
      this.bgTile.tilePositionY = cam.scrollY * 0.42 + this.elapsed * 1.5;
      this.drawStars(cam);
      this.drawOverlays();
    }
    updateProbeMovement(dt) {
      let ix = 0;
      let iy = 0;
      if (this.cursors) {
        if (this.cursors.left.isDown || this.keys?.A.isDown) ix -= 1;
        if (this.cursors.right.isDown || this.keys?.D.isDown) ix += 1;
        if (this.cursors.up.isDown || this.keys?.W.isDown) iy -= 1;
        if (this.cursors.down.isDown || this.keys?.S.isDown) iy += 1;
      }
      if (this.keys?.Q.isDown) {
        this.setReceiverWavelength(this.receiverWavelength - dt * 1.35);
      }
      if (this.keys?.E.isDown) {
        this.setReceiverWavelength(this.receiverWavelength + dt * 1.35);
      }
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads && pads[0];
      if (pad) {
        const ax = pad.axes[0] ?? 0;
        const ay = pad.axes[1] ?? 0;
        if (Math.abs(ax) > 0.18) ix += ax;
        if (Math.abs(ay) > 0.18) iy += ay;
        if (pad.buttons[4]?.pressed) {
          this.setReceiverWavelength(this.receiverWavelength - dt * 1.35);
        }
        if (pad.buttons[5]?.pressed) {
          this.setReceiverWavelength(this.receiverWavelength + dt * 1.35);
        }
      }
      if (this.pointerActive && ix === 0 && iy === 0) {
        const dx = this.pointerWorldX - this.probe.x;
        const dy = this.pointerWorldY - this.probe.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 14) {
          const strength = Math.min(1, dist / 95);
          ix = dx / dist * strength;
          iy = dy / dist * strength;
        }
      }
      const mag = Math.hypot(ix, iy);
      if (mag > 1) {
        ix /= mag;
        iy /= mag;
      }
      const accel = 760;
      const maxSpeed = this.inDust ? 195 : 295;
      this.probeVx += ix * accel * dt;
      this.probeVy += iy * accel * dt;
      const damping = Math.exp(-3.4 * dt);
      this.probeVx *= damping;
      this.probeVy *= damping;
      const speed = Math.hypot(this.probeVx, this.probeVy);
      if (speed > maxSpeed) {
        this.probeVx = this.probeVx / speed * maxSpeed;
        this.probeVy = this.probeVy / speed * maxSpeed;
      }
      const prevX = this.probe.x;
      const prevY = this.probe.y;
      this.probe.x = import_phaser.default.Math.Clamp(this.probe.x + this.probeVx * dt, 52, this.worldWidth - 52);
      this.probe.y = import_phaser.default.Math.Clamp(this.probe.y + this.probeVy * dt, 52, this.worldHeight - 52);
      const stepDist = Math.hypot(this.probe.x - prevX, this.probe.y - prevY);
      this.movedDistance += stepDist;
      if (this.movedDistance > 90) {
        gameEvents.emit("tutorial:advance", 1);
      }
      if (speed > 18) {
        const targetAngle = Math.atan2(this.probeVy, this.probeVx) + Math.PI / 2;
        this.probeAngle = import_phaser.default.Math.Angle.RotateTo(this.probeAngle, targetAngle, dt * 6.5);
        this.probe.setRotation(this.probeAngle);
      }
    }
    updatePairs(dt) {
      const save = this.getSave ? this.getSave() : null;
      const heatMapOn = Boolean(save?.activeInstruments.heat_map);
      for (const pair of this.pairs) {
        pair.angle += pair.orbitSpeed * dt;
        pair.pulsePhase += dt * 2.2;
        const eccFactor = 1 - pair.data.eccentricity * 0.45;
        const rx = pair.data.visualRadius;
        const ry = pair.data.visualRadius * eccFactor;
        const ox = Math.cos(pair.angle) * rx;
        const oy = Math.sin(pair.angle) * ry;
        pair.planetA.setPosition(pair.cx + ox, pair.cy + oy);
        pair.planetB.setPosition(pair.cx - ox * 0.9, pair.cy - oy * 0.9);
        pair.planetA.rotation += dt * 0.18;
        pair.planetB.rotation -= dt * 0.22;
        const dist = this.probe ? import_phaser.default.Math.Distance.Between(this.probe.x, this.probe.y, pair.cx, pair.cy) : 999;
        const analyzed = Boolean(save?.analyzedPairIds.includes(pair.data.id));
        let alpha = 1;
        if (pair.data.isFaintThermal && !analyzed && !heatMapOn) {
          alpha = dist < 210 ? import_phaser.default.Math.Clamp(1 - (dist - 90) / 140, 0.2, 1) : 0.16;
        }
        if (this.inDust && !save?.activeInstruments.spectroscopic_filter && !analyzed) {
          alpha *= 0.52;
        }
        pair.planetA.setAlpha(alpha);
        pair.planetB.setAlpha(alpha);
      }
    }
    updateDust(dt) {
      let touchingDust = false;
      for (const d of this.dustClouds) {
        d.sprite.x += d.vx * dt;
        d.sprite.y += d.vy * dt;
        d.sprite.rotation += d.rotSpeed * dt;
        if (d.sprite.x < -80) d.sprite.x = this.worldWidth + 80;
        if (d.sprite.x > this.worldWidth + 80) d.sprite.x = -80;
        if (d.sprite.y < -80) d.sprite.y = this.worldHeight + 80;
        if (d.sprite.y > this.worldHeight + 80) d.sprite.y = -80;
        if (this.probe) {
          const dist = import_phaser.default.Math.Distance.Between(
            this.probe.x,
            this.probe.y,
            d.sprite.x,
            d.sprite.y
          );
          if (dist < d.hitRadius + 24) {
            touchingDust = true;
          }
        }
      }
      const wasInDust = this.inDust;
      this.inDust = touchingDust;
      this.dustSoundCooldown = Math.max(0, this.dustSoundCooldown - dt);
      if (this.inDust && !wasInDust && this.isPlaying) {
        if (this.dustSoundCooldown <= 0) {
          this.audio?.playSfx("static", { volume: 0.45 });
          this.dustSoundCooldown = 1.2;
        }
        gameEvents.emit("popup:trigger", "dust_distortion");
      }
    }
    updateCalibration(dt) {
      const save = this.getSave();
      const scanRadius = 155;
      let nearest = null;
      let bestDist = scanRadius;
      for (const pair of this.pairs) {
        if (save.analyzedPairIds.includes(pair.data.id)) continue;
        const dist = import_phaser.default.Math.Distance.Between(this.probe.x, this.probe.y, pair.cx, pair.cy);
        if (dist < bestDist) {
          bestDist = dist;
          nearest = pair;
        }
      }
      if (nearest !== this.activeTarget) {
        this.activeTarget = nearest;
        this.lockProgress = 0;
        if (nearest) {
          this.audio?.playSfx("ping", { volume: 0.5 });
          gameEvents.emit("tutorial:advance", 2);
        }
      }
      let alignmentQuality = 0;
      if (this.activeTarget) {
        const diff = Math.abs(this.receiverWavelength - this.activeTarget.data.targetWavelength);
        const tolerance = 0.28;
        alignmentQuality = import_phaser.default.Math.Clamp(1 - diff / 0.75, 0, 1);
        const filterActive = Boolean(save.activeInstruments.spectroscopic_filter);
        if (diff <= tolerance) {
          const baseRate = 0.46;
          const dustPenalty = this.inDust ? filterActive ? 0.75 : 0.24 : 1;
          const filterBoost = filterActive ? 1.25 : 1;
          this.lockProgress = Math.min(1, this.lockProgress + baseRate * dustPenalty * filterBoost * dt);
        } else {
          const decay = this.inDust && !filterActive ? 0.38 : 0.14;
          this.lockProgress = Math.max(0, this.lockProgress - decay * dt);
        }
        if (this.lockProgress >= 1) {
          const lockedPair = this.activeTarget.data;
          this.lockProgress = 0;
          this.activeTarget = null;
          this.audio?.playSfx("lock", { volume: 0.65 });
          gameEvents.emit("tutorial:advance", 3);
          gameEvents.emit("pair:locked", lockedPair);
        }
      } else {
        this.lockProgress = 0;
      }
      this.lastHudEmit += dt;
      if (this.lastHudEmit >= 0.04) {
        this.lastHudEmit = 0;
        gameEvents.emit("calibration:update", {
          pair: this.activeTarget ? this.activeTarget.data : null,
          receiverWavelength: this.receiverWavelength,
          lockProgress: this.lockProgress,
          inDust: this.inDust,
          alignmentQuality
        });
      }
    }
    drawStars(cam) {
      const g = this.starGfx;
      g.clear();
      const w = this.scale.width;
      const h = this.scale.height;
      for (const s of this.stars) {
        const sx = ((s.x - cam.scrollX * s.parallax) % w + w) % w;
        const sy = ((s.y - cam.scrollY * s.parallax) % h + h) % h;
        const twinkle = 0.65 + 0.35 * Math.sin(this.elapsed * 2.1 + s.phase);
        g.fillStyle(16770746, s.alpha * twinkle);
        g.fillCircle(sx, sy, s.r);
      }
    }
    drawOverlays() {
      const g = this.overlayGfx;
      g.clear();
      const save = this.getSave ? this.getSave() : null;
      const heatMapOn = Boolean(save?.activeInstruments.heat_map);
      const tracerOn = Boolean(save?.activeInstruments.trajectory_tracer);
      if (this.probe) {
        const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 3.5);
        const ringColor = this.inDust ? 16739194 : this.activeTarget ? 7203032 : 16173424;
        g.lineStyle(1.8, ringColor, 0.35 + pulse * 0.25);
        g.strokeCircle(this.probe.x, this.probe.y, 44 + pulse * 6);
        g.lineStyle(1, ringColor, 0.14);
        g.strokeCircle(this.probe.x, this.probe.y, 155);
      }
      for (const pair of this.pairs) {
        const analyzed = Boolean(save?.analyzedPairIds.includes(pair.data.id));
        const pulse = 0.5 + 0.5 * Math.sin(pair.pulsePhase);
        if (heatMapOn && !analyzed) {
          g.fillStyle(16739229, 0.11 + pulse * 0.06);
          g.fillCircle(pair.cx, pair.cy, 72 + pulse * 10);
          g.fillStyle(16173424, 0.16);
          g.fillCircle(pair.cx, pair.cy, 44);
        }
        const dist = this.probe ? import_phaser.default.Math.Distance.Between(this.probe.x, this.probe.y, pair.cx, pair.cy) : 999;
        const visibleSig = analyzed || heatMapOn || !pair.data.isFaintThermal || dist < 210;
        if (visibleSig) {
          const ringColor = analyzed ? 7530664 : this.activeTarget === pair ? 7203032 : 15889576;
          const alpha = analyzed ? 0.45 : 0.38 + pulse * 0.34;
          g.lineStyle(analyzed ? 1.5 : 2, ringColor, alpha);
          g.strokeCircle(pair.cx, pair.cy, pair.data.visualRadius + 20 + (analyzed ? 0 : pulse * 5));
          if (pair.data.anomalyName && !analyzed) {
            g.lineStyle(1.2, 7203032, 0.45 + pulse * 0.25);
            g.strokeCircle(pair.cx, pair.cy, pair.data.visualRadius + 30);
          }
        }
        if (tracerOn && visibleSig) {
          const eccFactor = 1 - pair.data.eccentricity * 0.45;
          const rx = pair.data.visualRadius;
          const ry = pair.data.visualRadius * eccFactor;
          const color = pair.data.origin === "fragmentation" ? 16173424 : 15889576;
          g.lineStyle(1.4, color, 0.55);
          g.strokeEllipse(pair.cx, pair.cy, rx * 2, ry * 2);
          const driftAngle = pair.data.origin === "scattering" ? -0.55 : 0.35;
          const x1 = pair.cx - Math.cos(driftAngle) * 52;
          const y1 = pair.cy - Math.sin(driftAngle) * 52;
          const x2 = pair.cx + Math.cos(driftAngle) * 52;
          const y2 = pair.cy + Math.sin(driftAngle) * 52;
          g.lineStyle(1.5, color, 0.4);
          g.lineBetween(x1, y1, x2, y2);
        }
        if (this.activeTarget === pair && this.probe) {
          g.lineStyle(2.2, 7203032, 0.55 + this.lockProgress * 0.4);
          g.lineBetween(this.probe.x, this.probe.y, pair.cx, pair.cy);
        }
      }
      if (this.inDust && this.probe && !save?.activeInstruments.spectroscopic_filter) {
        g.lineStyle(1.5, 16747942, 0.45);
        for (let i = 0; i < 6; i++) {
          const oy = (this.elapsed * 180 + i * 29) % 120 - 60;
          g.lineBetween(this.probe.x - 42, this.probe.y + oy, this.probe.x + 42, this.probe.y + oy);
        }
      }
    }
  };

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
  async function deleteState(key) {
    const storage = getPillowfort()?.storage;
    if (storage?.delete) {
      try {
        await callHostStorage(storage, () => storage.delete(key));
        return;
      } catch {
      }
    }
    try {
      globalThis.localStorage?.removeItem(key);
    } catch {
    }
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

  // src/systems/audio.ts
  var TRACKS = {
    bgm: "assets/audio/orion_ambient.mp3",
    click: "assets/audio/ui_click.wav",
    ping: "assets/audio/radar_ping.wav",
    lock: "assets/audio/lock_complete.wav",
    static: "assets/audio/dust_static.wav",
    success: "assets/audio/analysis_success.wav",
    retry: "assets/audio/analysis_retry.wav",
    anomaly: "assets/audio/anomaly_chime.wav",
    publish: "assets/audio/paper_publish.wav"
  };
  var AudioSystem = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "rogue_world_radar_muted",
        defaultSfxMinGapMs: 80
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load(TRACKS);
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    playSfx(key, opts) {
      if (key === "bgm") return;
      this.manager.playSfx(key, opts);
    }
    toggleMute() {
      const muted = this.manager.toggleMute();
      return muted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };

  // src/systems/storage.ts
  var SAVE_KEY = "rogue_world_radar_v1";
  var HIGH_SCORE_KEY = "high_score";
  var VALID_SECTORS = [
    "trapezium_core",
    "molecular_edge",
    "protostellar_disks"
  ];
  var VALID_INSTRUMENTS = [
    "spectroscopic_filter",
    "heat_map",
    "trajectory_tracer"
  ];
  function createDefaultSave() {
    return {
      schemaVersion: 1,
      researchData: 0,
      totalScore: 0,
      currentSector: "trapezium_core",
      unlockedSectors: ["trapezium_core"],
      analyzedPairIds: [],
      unlockedInstruments: [],
      activeInstruments: {
        spectroscopic_filter: false,
        heat_map: false,
        trajectory_tracer: false
      },
      seenPopups: [],
      tutorialStep: 0,
      tutorialComplete: false
    };
  }
  async function loadSurveySave() {
    const fallback = createDefaultSave();
    const raw = await loadState(SAVE_KEY, null);
    if (!raw || typeof raw !== "object") {
      return { save: fallback, hasExistingProgress: false };
    }
    const unlockedSectors = Array.isArray(raw.unlockedSectors) ? raw.unlockedSectors.filter((s) => VALID_SECTORS.includes(s)) : ["trapezium_core"];
    if (!unlockedSectors.includes("trapezium_core")) {
      unlockedSectors.unshift("trapezium_core");
    }
    const currentSector = raw.currentSector && unlockedSectors.includes(raw.currentSector) ? raw.currentSector : "trapezium_core";
    const unlockedInstruments = Array.isArray(raw.unlockedInstruments) ? raw.unlockedInstruments.filter(
      (i) => VALID_INSTRUMENTS.includes(i)
    ) : [];
    const activeRaw = raw.activeInstruments ?? {};
    const activeInstruments = {
      spectroscopic_filter: unlockedInstruments.includes("spectroscopic_filter") && Boolean(activeRaw.spectroscopic_filter),
      heat_map: unlockedInstruments.includes("heat_map") && Boolean(activeRaw.heat_map),
      trajectory_tracer: unlockedInstruments.includes("trajectory_tracer") && Boolean(activeRaw.trajectory_tracer)
    };
    const analyzedPairIds = Array.isArray(raw.analyzedPairIds) ? raw.analyzedPairIds.filter((id) => typeof id === "string") : [];
    const seenPopups = Array.isArray(raw.seenPopups) ? raw.seenPopups.filter((p) => typeof p === "string") : [];
    const save = {
      schemaVersion: 1,
      researchData: Number.isFinite(raw.researchData) ? Math.max(0, Number(raw.researchData)) : 0,
      totalScore: Number.isFinite(raw.totalScore) ? Math.max(0, Number(raw.totalScore)) : 0,
      currentSector,
      unlockedSectors,
      analyzedPairIds,
      unlockedInstruments,
      activeInstruments,
      seenPopups,
      tutorialStep: Number.isFinite(raw.tutorialStep) ? Math.max(0, Math.min(4, Number(raw.tutorialStep))) : 0,
      tutorialComplete: Boolean(raw.tutorialComplete)
    };
    const hasExistingProgress = save.analyzedPairIds.length > 0 || save.researchData > 0 || save.unlockedSectors.length > 1 || save.unlockedInstruments.length > 0;
    return { save, hasExistingProgress };
  }
  async function persistSurveySave(save) {
    await saveState(SAVE_KEY, save);
    const prevHigh = await loadState(HIGH_SCORE_KEY, 0);
    if (save.totalScore > prevHigh) {
      await saveState(HIGH_SCORE_KEY, save.totalScore);
    }
  }
  async function resetSurveySave() {
    await deleteState(SAVE_KEY);
    return createDefaultSave();
  }
  function bindSurveyAutoSave(getSave) {
    return registerAutoSave(() => getSave(), {
      key: SAVE_KEY,
      intervalMs: 1e4
    });
  }

  // src/ui/HudController.ts
  var HudController = class {
    save;
    hasExistingProgress;
    scene;
    audio;
    activeModal = null;
    activeSpectralPair = null;
    spectralSolved = false;
    toastTimer = null;
    isCoarsePointer = false;
    wavePhase = 0;
    // Cached DOM references
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start");
    btnNewSurvey = document.getElementById("btn-new-survey");
    btnTitleMute = document.getElementById("btn-title-mute");
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    hudSector = document.getElementById("hud-sector");
    hudProgress = document.getElementById("hud-progress");
    hudData = document.getElementById("hud-data");
    hudPapers = document.getElementById("hud-papers");
    btnInstFilter = document.getElementById("btn-inst-filter");
    btnInstHeatmap = document.getElementById("btn-inst-heatmap");
    btnInstTracer = document.getElementById("btn-inst-tracer");
    btnLab = document.getElementById("btn-lab");
    btnGlossary = document.getElementById("btn-glossary");
    btnMute = document.getElementById("btn-mute");
    tutorialBanner = document.getElementById("tutorial-banner");
    tutorialStepLabel = document.getElementById("tutorial-step-label");
    tutorialText = document.getElementById("tutorial-text");
    btnSkipTutorial = document.getElementById("btn-skip-tutorial");
    distortionAlert = document.getElementById("distortion-alert");
    calPanel = document.getElementById("calibration-panel");
    calPairName = document.getElementById("cal-pair-name");
    calWavelength = document.getElementById("cal-wavelength");
    waveCanvas = document.getElementById("wave-canvas");
    freqSlider = document.getElementById("freq-slider");
    btnFreqDown = document.getElementById("btn-freq-down");
    btnFreqUp = document.getElementById("btn-freq-up");
    lockBarFill = document.getElementById("lock-bar-fill");
    lockBarPct = document.getElementById("lock-bar-pct");
    radarHintBar = document.getElementById("radar-hint-bar");
    spectralModal = document.getElementById("spectral-modal");
    specTitle = document.getElementById("spec-title");
    specMassA = document.getElementById("spec-mass-a");
    specMassB = document.getElementById("spec-mass-b");
    specMassBarA = document.getElementById("spec-mass-bar-a");
    specMassBarB = document.getElementById("spec-mass-bar-b");
    specMassRatio = document.getElementById("spec-mass-ratio");
    specSeparation = document.getElementById("spec-separation");
    specEccentricity = document.getElementById("spec-eccentricity");
    specGasChart = document.getElementById("spec-gas-chart");
    specAnomalyBox = document.getElementById("spec-anomaly-box");
    btnHypFrag = document.getElementById("btn-hyp-frag");
    btnHypScat = document.getElementById("btn-hyp-scat");
    specFeedback = document.getElementById("spec-feedback");
    specContinueRow = document.getElementById("spec-continue-row");
    btnSpecContinue = document.getElementById("btn-spec-continue");
    btnCloseSpectral = document.getElementById("btn-close-spectral");
    labModal = document.getElementById("lab-modal");
    labDataSummary = document.getElementById("lab-data-summary");
    labSectorsGrid = document.getElementById("lab-sectors-grid");
    labInstrumentsGrid = document.getElementById("lab-instruments-grid");
    btnCloseLab = document.getElementById("btn-close-lab");
    glossaryModal = document.getElementById("glossary-modal");
    glossaryList = document.getElementById("glossary-list");
    btnCloseGlossary = document.getElementById("btn-close-glossary");
    popupModal = document.getElementById("popup-modal");
    popupTitle = document.getElementById("popup-title");
    popupBody = document.getElementById("popup-body");
    btnClosePopup = document.getElementById("btn-close-popup");
    vocabTooltip = document.getElementById("vocab-tooltip");
    vocabTipTitle = document.getElementById("vocab-tip-title");
    vocabTipBody = document.getElementById("vocab-tip-body");
    toastBanner = document.getElementById("toast-banner");
    started = false;
    constructor(save, hasExistingProgress, scene, audio) {
      this.save = save;
      this.hasExistingProgress = hasExistingProgress;
      this.scene = scene;
      this.audio = audio;
      this.isCoarsePointer = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      this.bindDomEvents();
      this.bindGameEvents();
      this.populateGlossary();
      this.syncTitleButtons();
      this.syncMuteLabels();
      this.updateHintBar();
    }
    getSave() {
      return this.save;
    }
    getActiveModal() {
      return this.activeModal;
    }
    isStarted() {
      return this.started;
    }
    bindDomEvents() {
      this.btnStart.addEventListener("click", () => {
        this.startSurvey();
      });
      this.btnNewSurvey.addEventListener("click", async () => {
        this.save = await resetSurveySave();
        this.hasExistingProgress = false;
        this.scene.loadSector(this.save.currentSector);
        this.startSurvey();
      });
      const onMuteClick = () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.syncMuteLabels();
      };
      this.btnTitleMute.addEventListener("click", onMuteClick);
      this.btnMute.addEventListener("click", onMuteClick);
      this.freqSlider.addEventListener("input", () => {
        this.scene.setReceiverWavelength(parseFloat(this.freqSlider.value));
      });
      this.btnFreqDown.addEventListener("click", () => {
        this.audio.playSfx("click", { volume: 0.4 });
        const next = this.scene.getReceiverWavelength() - 0.15;
        this.scene.setReceiverWavelength(next);
        this.freqSlider.value = this.scene.getReceiverWavelength().toFixed(2);
      });
      this.btnFreqUp.addEventListener("click", () => {
        this.audio.playSfx("click", { volume: 0.4 });
        const next = this.scene.getReceiverWavelength() + 0.15;
        this.scene.setReceiverWavelength(next);
        this.freqSlider.value = this.scene.getReceiverWavelength().toFixed(2);
      });
      this.btnInstFilter.addEventListener("click", () => this.toggleInstrument("spectroscopic_filter"));
      this.btnInstHeatmap.addEventListener("click", () => this.toggleInstrument("heat_map"));
      this.btnInstTracer.addEventListener("click", () => this.toggleInstrument("trajectory_tracer"));
      this.btnLab.addEventListener("click", () => {
        this.audio.playSfx("click", { volume: 0.45 });
        this.openLabModal();
      });
      this.btnCloseLab.addEventListener("click", () => this.closeAllModals());
      this.btnGlossary.addEventListener("click", () => {
        this.audio.playSfx("click", { volume: 0.45 });
        this.openGlossaryModal();
      });
      this.btnCloseGlossary.addEventListener("click", () => this.closeAllModals());
      this.btnCloseSpectral.addEventListener("click", () => this.closeAllModals());
      this.btnSpecContinue.addEventListener("click", () => this.closeAllModals());
      this.btnHypFrag.addEventListener("click", () => this.submitClassification("fragmentation"));
      this.btnHypScat.addEventListener("click", () => this.submitClassification("scattering"));
      this.btnClosePopup.addEventListener("click", () => {
        this.audio.playSfx("click", { volume: 0.4 });
        this.closeAllModals();
      });
      this.btnSkipTutorial.addEventListener("click", () => {
        this.audio.playSfx("click", { volume: 0.4 });
        this.save.tutorialComplete = true;
        this.save.tutorialStep = 4;
        this.syncHud();
        void persistSurveySave(this.save);
      });
      document.addEventListener("click", (e) => {
        const target = e.target;
        const vocabEl = target?.closest?.(".vocab-term");
        if (vocabEl) {
          e.stopPropagation();
          this.showVocabTooltip(vocabEl);
          return;
        }
        if (!target?.closest?.("#vocab-tooltip")) {
          this.hideVocabTooltip();
        }
      });
      document.addEventListener("mouseover", (e) => {
        if (this.isCoarsePointer) return;
        const target = e.target;
        const vocabEl = target?.closest?.(".vocab-term");
        if (vocabEl) {
          this.showVocabTooltip(vocabEl);
        }
      });
      document.addEventListener("mouseout", (e) => {
        if (this.isCoarsePointer) return;
        const target = e.target;
        if (target?.closest?.(".vocab-term")) {
          this.hideVocabTooltip();
        }
      });
    }
    bindGameEvents() {
      gameEvents.on("calibration:update", (snap) => this.renderCalibration(snap));
      gameEvents.on("pair:locked", (pair) => this.openSpectralModal(pair));
      gameEvents.on("popup:trigger", (conceptId) => this.triggerConceptPopup(conceptId));
      gameEvents.on("tutorial:advance", (minStep) => this.advanceTutorial(minStep));
      gameEvents.on("toast:show", (msg) => this.showToast(msg));
    }
    syncTitleButtons() {
      if (this.hasExistingProgress) {
        this.btnStart.textContent = "Continue Survey";
        this.btnNewSurvey.classList.remove("hidden");
      } else {
        this.btnStart.textContent = "Start Infrared Survey";
        this.btnNewSurvey.classList.add("hidden");
      }
    }
    syncMuteLabels() {
      const label = this.audio.isMuted() ? "Sound: OFF" : "Sound: ON";
      this.btnTitleMute.textContent = label;
      this.btnMute.textContent = label;
    }
    updateHintBar() {
      if (this.isCoarsePointer) {
        this.radarHintBar.textContent = "Drag on the nebula to steer \u2022 Tap teal terms for definitions \u2022 Dodge dark dust clouds";
      } else {
        this.radarHintBar.textContent = "WASD / Arrows or Drag to steer \u2022 Q / E or Slider to tune receiver \u2022 Click teal terms for definitions";
      }
    }
    startSurvey() {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("click", { volume: 0.5 });
      this.started = true;
      this.titleOverlay.classList.add("hidden");
      this.hudTop.classList.remove("hidden");
      this.hudBottom.classList.remove("hidden");
      this.scene.setPlaying(true);
      this.scene.setPaused(false);
      this.syncHud();
    }
    syncHud() {
      const sectorCfg = SECTORS.find((s) => s.id === this.save.currentSector) ?? SECTORS[0];
      const sectorPairs = BINARY_PAIRS.filter((p) => p.sectorId === this.save.currentSector);
      const sectorDone = sectorPairs.filter((p) => this.save.analyzedPairIds.includes(p.id)).length;
      const papersPublished = Math.max(0, this.save.unlockedSectors.length - 1);
      this.hudSector.textContent = sectorCfg.name;
      this.hudProgress.textContent = `${sectorDone} / ${sectorPairs.length}`;
      this.hudData.textContent = `${this.save.researchData}`;
      this.hudPapers.textContent = `${papersPublished} / ${SECTORS.length - 1}`;
      this.syncInstrumentButton(this.btnInstFilter, "spectroscopic_filter", "Filter");
      this.syncInstrumentButton(this.btnInstHeatmap, "heat_map", "Heat Map");
      this.syncInstrumentButton(this.btnInstTracer, "trajectory_tracer", "Trajectories");
      if (!this.save.tutorialComplete && this.save.tutorialStep < TUTORIAL_STEPS.length) {
        const def = TUTORIAL_STEPS[this.save.tutorialStep];
        this.tutorialStepLabel.textContent = def.label;
        this.tutorialText.innerHTML = this.isCoarsePointer ? def.touchHtml : def.desktopHtml;
        this.tutorialBanner.classList.remove("hidden");
      } else {
        this.tutorialBanner.classList.add("hidden");
      }
    }
    syncInstrumentButton(btn, id, label) {
      if (!this.save.unlockedInstruments.includes(id)) {
        btn.classList.add("hidden");
        return;
      }
      btn.classList.remove("hidden");
      const active = this.save.activeInstruments[id];
      btn.textContent = `${label}: ${active ? "ON" : "OFF"}`;
      btn.classList.toggle("btn-active", active);
      btn.classList.toggle("btn-ghost", !active);
    }
    toggleInstrument(id) {
      if (!this.save.unlockedInstruments.includes(id)) return;
      this.audio.playSfx("click", { volume: 0.45 });
      this.save.activeInstruments[id] = !this.save.activeInstruments[id];
      this.syncHud();
      void persistSurveySave(this.save);
    }
    advanceTutorial(minStep) {
      if (this.save.tutorialComplete) return;
      if (minStep > this.save.tutorialStep) {
        this.save.tutorialStep = minStep;
        this.syncHud();
        void persistSurveySave(this.save);
      }
    }
    renderCalibration(snap) {
      if (!this.started) return;
      this.distortionAlert.classList.toggle("hidden", !snap.inDust);
      if (!snap.pair || this.activeModal !== null) {
        this.calPanel.classList.add("hidden");
        return;
      }
      this.calPanel.classList.remove("hidden");
      this.calPairName.textContent = `Calibrating: ${snap.pair.designation}`;
      this.calWavelength.textContent = `Receiver: ${snap.receiverWavelength.toFixed(2)} \xB5m | Target: ${snap.pair.targetWavelength.toFixed(2)} \xB5m`;
      if (document.activeElement !== this.freqSlider) {
        this.freqSlider.value = snap.receiverWavelength.toFixed(2);
      }
      const pct = Math.round(snap.lockProgress * 100);
      this.lockBarFill.style.width = `${pct}%`;
      this.lockBarPct.textContent = `${pct}%`;
      this.drawWaveform(snap.pair.targetWavelength, snap.receiverWavelength, snap.inDust, snap.alignmentQuality);
    }
    drawWaveform(targetWl, receiverWl, inDust, quality) {
      const ctx = this.waveCanvas.getContext("2d");
      if (!ctx) return;
      const w = this.waveCanvas.width;
      const h = this.waveCanvas.height;
      this.wavePhase += 0.14;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(246, 201, 112, 0.2)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();
      const drawSine = (wl, color, width, noiseAmp) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        const freq = 0.015 + wl * 0.014;
        for (let x = 0; x <= w; x += 4) {
          const jitter = noiseAmp > 0 ? Math.sin(x * 0.7 + this.wavePhase * 3.1) * noiseAmp : 0;
          const y = h / 2 + Math.sin(x * freq + this.wavePhase) * (h * 0.32) + jitter;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      };
      const filterOn = this.save.activeInstruments.spectroscopic_filter;
      const noise = inDust ? filterOn ? 2.2 : 8.5 : 0;
      drawSine(targetWl, "rgba(109, 232, 216, 0.85)", 2.4, noise);
      drawSine(receiverWl, quality > 0.72 ? "#ffe4a3" : "#f274a8", 2.4, 0);
    }
    openSpectralModal(pair) {
      this.activeSpectralPair = pair;
      this.spectralSolved = this.save.analyzedPairIds.includes(pair.id);
      this.activeModal = "spectral";
      this.scene.setPaused(true);
      const ratio = pair.massSecondaryMj / pair.massPrimaryMj;
      const totalMass = pair.massPrimaryMj + pair.massSecondaryMj;
      const pctA = Math.round(pair.massPrimaryMj / totalMass * 100);
      const pctB = 100 - pctA;
      this.specTitle.textContent = `Spectral Breakdown: ${pair.designation}`;
      this.specMassA.textContent = `${pair.massPrimaryMj.toFixed(1)} M_J`;
      this.specMassB.textContent = `${pair.massSecondaryMj.toFixed(1)} M_J`;
      this.specMassBarA.style.width = `${pctA}%`;
      this.specMassBarB.style.width = `${pctB}%`;
      this.specMassRatio.textContent = `${ratio.toFixed(2)} (${ratio >= 0.65 ? "Similar" : "Unequal"})`;
      this.specSeparation.textContent = `${pair.separationAU} AU (${pair.separationAU >= 100 ? "Wide" : "Tight"})`;
      this.specEccentricity.textContent = `${pair.eccentricity.toFixed(2)} (${pair.eccentricity >= 0.45 ? "Stretched" : "Calm"})`;
      this.specGasChart.innerHTML = pair.gases.map(
        (g) => `
      <div class="gas-row">
        <div class="gas-label-line">
          <span>${g.name} (${g.formula})${g.isRareAnomaly ? " \u2605" : ""}</span>
          <strong style="color:${g.color}">${g.percent}%</strong>
        </div>
        <div class="gas-track">
          <div class="gas-fill" style="width:${g.percent}%; background:${g.color};"></div>
        </div>
      </div>`
      ).join("");
      if (pair.anomalyName) {
        this.specAnomalyBox.innerHTML = `<strong>Atmospheric Anomaly Bonus (+${pair.anomalyBonus} Data):</strong> Detected <span class="vocab-term" data-term="volatile_anomaly">${pair.anomalyName}</span>!`;
        this.specAnomalyBox.classList.remove("hidden");
        this.audio.playSfx("anomaly", { volume: 0.55 });
      } else {
        this.specAnomalyBox.classList.add("hidden");
      }
      this.specFeedback.classList.add("hidden");
      this.specContinueRow.classList.add("hidden");
      this.btnHypFrag.disabled = false;
      this.btnHypScat.disabled = false;
      this.spectralModal.classList.remove("hidden");
      this.calPanel.classList.add("hidden");
    }
    submitClassification(choice) {
      const pair = this.activeSpectralPair;
      if (!pair || this.spectralSolved) return;
      if (choice === pair.origin) {
        this.spectralSolved = true;
        this.btnHypFrag.disabled = true;
        this.btnHypScat.disabled = true;
        const tracerBonus = this.save.activeInstruments.trajectory_tracer ? Math.round(pair.baseReward * 0.25) : 0;
        const earned = pair.baseReward + pair.anomalyBonus + tracerBonus;
        if (!this.save.analyzedPairIds.includes(pair.id)) {
          this.save.analyzedPairIds.push(pair.id);
          this.save.researchData += earned;
          this.save.totalScore += earned;
        }
        if (!this.save.tutorialComplete) {
          this.save.tutorialComplete = true;
          this.save.tutorialStep = 4;
        }
        this.audio.playSfx("success", { volume: 0.65 });
        const bonusParts = [];
        if (pair.anomalyBonus > 0) bonusParts.push(`+${pair.anomalyBonus} Anomaly`);
        if (tracerBonus > 0) bonusParts.push(`+${tracerBonus} Trajectory Tracer`);
        const bonusStr = bonusParts.length > 0 ? ` (${bonusParts.join(", ")})` : "";
        this.specFeedback.className = "feedback-box success";
        this.specFeedback.innerHTML = `<strong>+${earned} Research Data${bonusStr}!</strong><br/>${pair.explanation}`;
        this.specFeedback.classList.remove("hidden");
        this.specContinueRow.classList.remove("hidden");
        this.syncHud();
        void persistSurveySave(this.save);
      } else {
        this.audio.playSfx("retry", { volume: 0.55 });
        const ratio = (pair.massSecondaryMj / pair.massPrimaryMj).toFixed(2);
        const hint = pair.origin === "fragmentation" ? `Look closely at the clues: the Binary Separation is wide (${pair.separationAU} AU) and the Mass Ratio is high (${ratio}), like tiny twin stars forming from one gas cloud.` : `Check the clues again: the Binary Separation is tight (${pair.separationAU} AU), the orbit is stretched (${pair.eccentricity.toFixed(2)}), and the Mass Ratio is unequal (${ratio})\u2014typical of an ejected planetary pair.`;
        this.specFeedback.className = "feedback-box retry";
        this.specFeedback.innerHTML = `<strong>Not quite \u2014 check the evidence!</strong><br/>${hint}`;
        this.specFeedback.classList.remove("hidden");
      }
    }
    openLabModal() {
      this.activeModal = "lab";
      this.scene.setPaused(true);
      this.renderLabModal();
      this.labModal.classList.remove("hidden");
    }
    renderLabModal() {
      this.labDataSummary.textContent = `Research Data Available: ${this.save.researchData} | Total Surveyed: ${this.save.analyzedPairIds.length} / ${BINARY_PAIRS.length}`;
      this.labSectorsGrid.innerHTML = SECTORS.map((sec) => {
        const unlocked = this.save.unlockedSectors.includes(sec.id);
        const isCurrent = this.save.currentSector === sec.id;
        const secPairs = BINARY_PAIRS.filter((p) => p.sectorId === sec.id);
        const secDone = secPairs.filter((p) => this.save.analyzedPairIds.includes(p.id)).length;
        const canAfford = this.save.researchData >= sec.unlockCost;
        let actionHtml = "";
        if (isCurrent) {
          actionHtml = `<button class="btn btn-active btn-sm" disabled>Active Sector</button>`;
        } else if (unlocked) {
          actionHtml = `<button class="btn btn-gold btn-sm" data-travel-sector="${sec.id}">Survey Sector</button>`;
        } else {
          actionHtml = `<button class="btn btn-gold btn-sm" data-unlock-sector="${sec.id}" ${canAfford ? "" : "disabled"}>Publish Paper (${sec.unlockCost} Data)</button>`;
        }
        return `
        <div class="lab-card ${unlocked ? "unlocked" : ""}">
          <div>
            <h5>${sec.name}</h5>
            <p style="color:var(--rose-bright);font-weight:700;margin-bottom:4px;">${sec.subtitle} \u2022 ${secDone}/${secPairs.length} Pairs</p>
            <p>${sec.description}</p>
            ${sec.paperTitle && !unlocked ? `<p style="color:var(--gold);margin-top:6px;"><em>${sec.paperTitle}</em></p>` : ""}
          </div>
          <div>${actionHtml}</div>
        </div>
      `;
      }).join("");
      this.labInstrumentsGrid.innerHTML = INSTRUMENTS.map((inst) => {
        const unlocked = this.save.unlockedInstruments.includes(inst.id);
        const active = this.save.activeInstruments[inst.id];
        const canAfford = this.save.researchData >= inst.cost;
        let actionHtml = "";
        if (unlocked) {
          actionHtml = `<button class="btn ${active ? "btn-active" : "btn-ghost"} btn-sm" data-toggle-inst="${inst.id}">${active ? "Enabled (ON)" : "Disabled (OFF)"}</button>`;
        } else {
          actionHtml = `<button class="btn btn-gold btn-sm" data-buy-inst="${inst.id}" ${canAfford ? "" : "disabled"}>Unlock (${inst.cost} Data)</button>`;
        }
        return `
        <div class="lab-card ${unlocked ? "unlocked" : ""}">
          <div>
            <h5>${inst.name}</h5>
            <p>${inst.description}</p>
          </div>
          <div>${actionHtml}</div>
        </div>
      `;
      }).join("");
      this.labSectorsGrid.querySelectorAll("[data-travel-sector]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const secId = btn.dataset.travelSector;
          this.audio.playSfx("click", { volume: 0.5 });
          this.save.currentSector = secId;
          this.scene.loadSector(secId);
          this.syncHud();
          void persistSurveySave(this.save);
          this.closeAllModals();
          this.showToast(`Arrived at ${SECTORS.find((s) => s.id === secId)?.name ?? secId}`);
        });
      });
      this.labSectorsGrid.querySelectorAll("[data-unlock-sector]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const secId = btn.dataset.unlockSector;
          const sec = SECTORS.find((s) => s.id === secId);
          if (!sec || this.save.researchData < sec.unlockCost) return;
          this.save.researchData -= sec.unlockCost;
          if (!this.save.unlockedSectors.includes(secId)) {
            this.save.unlockedSectors.push(secId);
          }
          this.save.currentSector = secId;
          this.audio.playSfx("publish", { volume: 0.65 });
          this.scene.loadSector(secId);
          this.syncHud();
          void persistSurveySave(this.save);
          this.closeAllModals();
          this.showToast(`Published Paper! Unlocked ${sec.name}`);
        });
      });
      this.labInstrumentsGrid.querySelectorAll("[data-buy-inst]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const instId = btn.dataset.buyInst;
          const inst = INSTRUMENTS.find((i) => i.id === instId);
          if (!inst || this.save.researchData < inst.cost) return;
          this.save.researchData -= inst.cost;
          if (!this.save.unlockedInstruments.includes(instId)) {
            this.save.unlockedInstruments.push(instId);
          }
          this.save.activeInstruments[instId] = true;
          this.audio.playSfx("publish", { volume: 0.6 });
          this.syncHud();
          void persistSurveySave(this.save);
          this.closeAllModals();
          this.triggerConceptPopup(inst.popupId);
        });
      });
      this.labInstrumentsGrid.querySelectorAll("[data-toggle-inst]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const instId = btn.dataset.toggleInst;
          this.toggleInstrument(instId);
          this.renderLabModal();
        });
      });
    }
    openGlossaryModal() {
      this.activeModal = "glossary";
      this.scene.setPaused(true);
      this.glossaryModal.classList.remove("hidden");
    }
    populateGlossary() {
      this.glossaryList.innerHTML = Object.values(VOCABULARY).map(
        (entry) => `
      <div class="glossary-item">
        <strong>${entry.term}</strong>
        <span>${entry.definition}</span>
      </div>`
      ).join("");
    }
    triggerConceptPopup(conceptId) {
      if (this.save.seenPopups.includes(conceptId)) return;
      if (this.activeModal !== null) return;
      const def = POPUP_CONCEPTS[conceptId];
      if (!def) return;
      this.save.seenPopups.push(conceptId);
      void persistSurveySave(this.save);
      this.activeModal = "popup";
      this.scene.setPaused(true);
      this.popupTitle.textContent = def.title;
      this.popupBody.innerHTML = def.html;
      this.popupModal.classList.remove("hidden");
    }
    closeAllModals() {
      const wasSpectralSolved = this.activeModal === "spectral" && this.spectralSolved;
      const lastPairHadAnomaly = Boolean(this.activeSpectralPair?.anomalyName);
      this.spectralModal.classList.add("hidden");
      this.labModal.classList.add("hidden");
      this.glossaryModal.classList.add("hidden");
      this.popupModal.classList.add("hidden");
      this.hideVocabTooltip();
      this.activeModal = null;
      this.activeSpectralPair = null;
      this.scene.setPaused(false);
      this.syncHud();
      if (wasSpectralSolved) {
        if (lastPairHadAnomaly && !this.save.seenPopups.includes("anomaly_bonus")) {
          this.triggerConceptPopup("anomaly_bonus");
        } else if (this.save.researchData >= 120 && !this.save.seenPopups.includes("publish_ready")) {
          this.triggerConceptPopup("publish_ready");
        }
      }
    }
    showVocabTooltip(anchor) {
      const key = anchor.dataset.term;
      if (!key || !VOCABULARY[key]) return;
      const entry = VOCABULARY[key];
      this.vocabTipTitle.textContent = entry.term;
      this.vocabTipBody.textContent = entry.definition;
      this.vocabTooltip.classList.remove("hidden");
      const rect = anchor.getBoundingClientRect();
      const tipRect = this.vocabTooltip.getBoundingClientRect();
      const left = Math.min(
        Math.max(12, rect.left + rect.width / 2 - tipRect.width / 2),
        window.innerWidth - tipRect.width - 12
      );
      const top = rect.top > tipRect.height + 16 ? rect.top - tipRect.height - 10 : Math.min(rect.bottom + 10, window.innerHeight - tipRect.height - 12);
      this.vocabTooltip.style.left = `${left}px`;
      this.vocabTooltip.style.top = `${top}px`;
    }
    hideVocabTooltip() {
      this.vocabTooltip.classList.add("hidden");
    }
    showToast(message) {
      this.toastBanner.textContent = message;
      this.toastBanner.classList.remove("hidden");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.toastBanner.classList.add("hidden");
        this.toastTimer = null;
      }, 3200);
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched || !texturer.run) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f?.u0 === 0 && f?.v0 === 1 && f?.u1 === 1 && f?.v1 === 0;
      if (submitter._renderOptions) {
        submitter._renderOptions.wrapFrame = !hwRepeat;
      }
      if (hwRepeat && this.uvMatrix) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  async function boot() {
    if (document.fonts?.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    }
    const audio = new AudioSystem();
    void audio.init();
    const { save, hasExistingProgress } = await loadSurveySave();
    const radarScene = new RadarScene();
    const hud = new HudController(save, hasExistingProgress, radarScene, audio);
    radarScene.configure(() => hud.getSave(), audio);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#140919",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [radarScene],
      callbacks: {
        postBoot: (bootedGame) => {
          enableTileSpriteHardwareRepeat(bootedGame);
          const canvas = bootedGame.canvas;
          if (canvas) {
            canvas.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
            });
          }
        }
      }
    });
    bindSurveyAutoSave(() => hud.getSave());
    window.game = {
      get state() {
        const current = hud.getSave();
        return {
          screen: hud.isStarted() ? "playing" : "title",
          score: current.totalScore,
          researchData: current.researchData,
          sector: current.currentSector,
          analyzedCount: current.analyzedPairIds.length,
          totalPairs: BINARY_PAIRS.length,
          inDust: radarScene.isInDust(),
          activeModal: hud.getActiveModal(),
          player: radarScene.getProbePosition()
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          radarScene.stepSimulation(dt);
        }
      },
      pause() {
        radarScene.setPaused(true);
      },
      resume() {
        radarScene.setPaused(false);
      },
      openSpectralForPair(pairId) {
        const pair = BINARY_PAIRS.find((p) => p.id === pairId);
        if (pair) {
          hud.openSpectralModal(pair);
        }
      }
    };
    void game;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXIwU0lvcy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvZGF0YS9hc3Ryb25vbXlEYXRhLnRzIiwgIi4uL3NyYy9zY2VuZXMvUmFkYXJTY2VuZS50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9zeXN0ZW1zL2V2ZW50cy50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL3N5c3RlbXMvYXVkaW8udHMiLCAiLi4vc3JjL3N5c3RlbXMvc3RvcmFnZS50cyIsICIuLi9zcmMvdWkvSHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQklOQVJZX1BBSVJTIH0gZnJvbSAnLi9kYXRhL2FzdHJvbm9teURhdGEnO1xuaW1wb3J0IHsgUmFkYXJTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1JhZGFyU2NlbmUnO1xuaW1wb3J0IHsgQXVkaW9TeXN0ZW0gfSBmcm9tICcuL3N5c3RlbXMvYXVkaW8nO1xuaW1wb3J0IHsgYmluZFN1cnZleUF1dG9TYXZlLCBsb2FkU3VydmV5U2F2ZSB9IGZyb20gJy4vc3lzdGVtcy9zdG9yYWdlJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL3VpL0h1ZENvbnRyb2xsZXInO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyB1bmtub3duIGFzIHtcbiAgICByZW5kZXJOb2Rlcz86IHsgZ2V0Tm9kZT86IChuYW1lOiBzdHJpbmcpID0+IFJlY29yZDxzdHJpbmcsIHVua25vd24+IH07XG4gIH0pPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpIGFzXG4gICAgfCB7IF9yZW5kZXJPcHRpb25zPzogeyB3cmFwRnJhbWU6IGJvb2xlYW4gfSB9XG4gICAgfCB1bmRlZmluZWQ7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJykgYXNcbiAgICB8IHtcbiAgICAgICAgX2h3UmVwZWF0UGF0Y2hlZD86IGJvb2xlYW47XG4gICAgICAgIHJ1bj86ICguLi5hcmdzOiB1bmtub3duW10pID0+IHZvaWQ7XG4gICAgICAgIGZyYW1lPzoge1xuICAgICAgICAgIHUwOiBudW1iZXI7XG4gICAgICAgICAgdjA6IG51bWJlcjtcbiAgICAgICAgICB1MTogbnVtYmVyO1xuICAgICAgICAgIHYxOiBudW1iZXI7XG4gICAgICAgICAgc291cmNlPzogeyBnbFRleHR1cmU/OiB7IHdyYXBTOiBudW1iZXI7IHdyYXBUOiBudW1iZXIgfSB9O1xuICAgICAgICB9O1xuICAgICAgICB1dk1hdHJpeD86IHsgcXVhZDogbnVtYmVyW10gfTtcbiAgICAgIH1cbiAgICB8IHVuZGVmaW5lZDtcbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgfHwgIXRleHR1cmVyLnJ1bikgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKGN0eDogdW5rbm93biwgZ286IHsgaXNDcm9wcGVkPzogYm9vbGVhbiB9LCBlbDogdW5rbm93bikge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZj8udTAgPT09IDAgJiZcbiAgICAgIGY/LnYwID09PSAxICYmXG4gICAgICBmPy51MSA9PT0gMSAmJlxuICAgICAgZj8udjEgPT09IDA7XG4gICAgaWYgKHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucykge1xuICAgICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICB9XG4gICAgaWYgKGh3UmVwZWF0ICYmIHRoaXMudXZNYXRyaXgpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGJyaWVmbHkgZm9yIG9mZmxpbmUgQGZvbnQtZmFjZSBmb250cyB0byBzZXR0bGVcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuICAgIF0pO1xuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgQXVkaW9TeXN0ZW0oKTtcbiAgdm9pZCBhdWRpby5pbml0KCk7XG5cbiAgY29uc3QgeyBzYXZlLCBoYXNFeGlzdGluZ1Byb2dyZXNzIH0gPSBhd2FpdCBsb2FkU3VydmV5U2F2ZSgpO1xuICBjb25zdCByYWRhclNjZW5lID0gbmV3IFJhZGFyU2NlbmUoKTtcbiAgY29uc3QgaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIoc2F2ZSwgaGFzRXhpc3RpbmdQcm9ncmVzcywgcmFkYXJTY2VuZSwgYXVkaW8pO1xuICByYWRhclNjZW5lLmNvbmZpZ3VyZSgoKSA9PiBodWQuZ2V0U2F2ZSgpLCBhdWRpbyk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMTQwOTE5JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbcmFkYXJTY2VuZV0sXG4gICAgY2FsbGJhY2tzOiB7XG4gICAgICBwb3N0Qm9vdDogKGJvb3RlZEdhbWUpID0+IHtcbiAgICAgICAgZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGJvb3RlZEdhbWUpO1xuICAgICAgICBjb25zdCBjYW52YXMgPSBib290ZWRHYW1lLmNhbnZhcztcbiAgICAgICAgaWYgKGNhbnZhcykge1xuICAgICAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICB9LFxuICB9KTtcblxuICBiaW5kU3VydmV5QXV0b1NhdmUoKCkgPT4gaHVkLmdldFNhdmUoKSk7XG5cbiAgLy8gRXhwb3NlIHR5cGVkIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgZGV0ZXJtaW5pc3RpYyBwbGF5dGVzdCBpbnNwZWN0aW9uXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIGNvbnN0IGN1cnJlbnQgPSBodWQuZ2V0U2F2ZSgpO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuOiBodWQuaXNTdGFydGVkKCkgPyAoJ3BsYXlpbmcnIGFzIGNvbnN0KSA6ICgndGl0bGUnIGFzIGNvbnN0KSxcbiAgICAgICAgc2NvcmU6IGN1cnJlbnQudG90YWxTY29yZSxcbiAgICAgICAgcmVzZWFyY2hEYXRhOiBjdXJyZW50LnJlc2VhcmNoRGF0YSxcbiAgICAgICAgc2VjdG9yOiBjdXJyZW50LmN1cnJlbnRTZWN0b3IsXG4gICAgICAgIGFuYWx5emVkQ291bnQ6IGN1cnJlbnQuYW5hbHl6ZWRQYWlySWRzLmxlbmd0aCxcbiAgICAgICAgdG90YWxQYWlyczogQklOQVJZX1BBSVJTLmxlbmd0aCxcbiAgICAgICAgaW5EdXN0OiByYWRhclNjZW5lLmlzSW5EdXN0KCksXG4gICAgICAgIGFjdGl2ZU1vZGFsOiBodWQuZ2V0QWN0aXZlTW9kYWwoKSxcbiAgICAgICAgcGxheWVyOiByYWRhclNjZW5lLmdldFByb2JlUG9zaXRpb24oKSxcbiAgICAgIH07XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gKDEgLyA2MCkpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHJhZGFyU2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICByYWRhclNjZW5lLnNldFBhdXNlZCh0cnVlKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHJhZGFyU2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIG9wZW5TcGVjdHJhbEZvclBhaXIocGFpcklkOiBzdHJpbmcpIHtcbiAgICAgIGNvbnN0IHBhaXIgPSBCSU5BUllfUEFJUlMuZmluZCgocCkgPT4gcC5pZCA9PT0gcGFpcklkKTtcbiAgICAgIGlmIChwYWlyKSB7XG4gICAgICAgIGh1ZC5vcGVuU3BlY3RyYWxNb2RhbChwYWlyKTtcbiAgICAgIH1cbiAgICB9LFxuICB9O1xuXG4gIC8vIFByZXZlbnQgdW51c2VkIGxpbnQgd2FybmluZyBvbiBnYW1lIHJlZmVyZW5jZVxuICB2b2lkIGdhbWU7XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgImltcG9ydCB0eXBlIHtcbiAgQmluYXJ5UGFpckRhdGEsXG4gIEluc3RydW1lbnRDb25maWcsXG4gIFBvcHVwQ29uY2VwdElkLFxuICBTZWN0b3JDb25maWcsXG4gIFZvY2FiRW50cnksXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFZPQ0FCVUxBUlk6IFJlY29yZDxzdHJpbmcsIFZvY2FiRW50cnk+ID0ge1xuICBpbmZyYXJlZDoge1xuICAgIHRlcm06ICdJbmZyYXJlZCBMaWdodCcsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdBIGtpbmQgb2YgaW52aXNpYmxlIGhlYXQgbGlnaHQgdGhhdCBzaGluZXMgcmlnaHQgdGhyb3VnaCB0aGljayBzcGFjZSBkdXN0ISBTcGFjZSB0ZWxlc2NvcGVzIHVzZSBpbmZyYXJlZCBjYW1lcmFzIHRvIHNwb3Qgd2FybSBiYWJ5IHBsYW5ldHMgaGlkaW5nIGluc2lkZSBuZWJ1bGFlLicsXG4gIH0sXG4gIGJpbmFyeV9yb2d1ZToge1xuICAgIHRlcm06ICdCaW5hcnkgUm9ndWUgV29ybGRzJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ1R3byBnaWFudCwgSnVwaXRlci1zaXplZCBwbGFuZXRzIG9yYml0aW5nIGVhY2ggb3RoZXIgd2hpbGUgZHJpZnRpbmcgZnJlZWx5IHRocm91Z2ggc3BhY2Ugd2l0aCBubyBwYXJlbnQgc3RhciBhdCBhbGwuJyxcbiAgfSxcbiAganVwaXRlcl9tYXNzOiB7XG4gICAgdGVybTogJ0p1cGl0ZXIgTWFzcyAoTV9KKScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdBIHVuaXQgYXN0cm9ub21lcnMgdXNlIHRvIHdlaWdoIGdpYW50IHBsYW5ldHMuIDEgTV9KIGVxdWFscyB0aGUgbWFzcyBvZiBKdXBpdGVyLCB0aGUgbGFyZ2VzdCBwbGFuZXQgaW4gb3VyIFNvbGFyIFN5c3RlbS4nLFxuICB9LFxuICBtYXNzX3JhdGlvOiB7XG4gICAgdGVybTogJ01hc3MgUmF0aW8gKE1cdTIwODIgLyBNXHUyMDgxKScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdDb21wYXJlcyB0aGUgc21hbGxlciBwYXJ0bmVyIHRvIHRoZSBsYXJnZXIgcGFydG5lci4gQ2xvc2VyIHRvIDEuMCBtZWFucyB0aGV5IGFyZSBuZWFybHkgdHdpbnMgKGNvbW1vbiBpbiBDbG91ZCBGcmFnbWVudGF0aW9uKTsgYSBsb3dlciBudW1iZXIgbWVhbnMgb25lIGlzIG11Y2ggaGVhdmllciB0aGFuIHRoZSBvdGhlciAoY29tbW9uIGluIFBsYW5ldGFyeSBTY2F0dGVyaW5nKS4nLFxuICB9LFxuICBiaW5hcnlfc2VwYXJhdGlvbjoge1xuICAgIHRlcm06ICdCaW5hcnkgU2VwYXJhdGlvbiAoQVUpJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ1RoZSBkaXN0YW5jZSBiZXR3ZWVuIHRoZSB0d28gd29ybGRzIG1lYXN1cmVkIGluIEFzdHJvbm9taWNhbCBVbml0cyAoMSBBVSBpcyB0aGUgZGlzdGFuY2UgZnJvbSBFYXJ0aCB0byB0aGUgU3VuKS4gV2lkZSBwYWlycyAoPjEwMCBBVSkgb2Z0ZW4gZm9ybWVkIGZyb20gY29sbGFwc2luZyBnYXM7IHRpZ2h0ZXIgcGFpcnMgKDwxMDAgQVUpIGFyZSBtb3JlIGxpa2VseSBlamVjdGVkIHBsYW5ldHMuJyxcbiAgfSxcbiAgZWNjZW50cmljaXR5OiB7XG4gICAgdGVybTogJ09yYml0YWwgRWNjZW50cmljaXR5JyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ01lYXN1cmVzIGhvdyBzdHJldGNoZWQgb3V0IGFuIG9yYml0IGlzLiBBIGxvdyBudW1iZXIgKDAuMVx1MjAxMzAuMjUpIGlzIG5lYXJseSBhIGNhbG0gY2lyY2xlOyBhIGhpZ2ggbnVtYmVyICgwLjUwKykgaXMgYSBzdHJldGNoZWQgb3ZhbCBjYXVzZWQgYnkgYSBkcmFtYXRpYyBncmF2aXRhdGlvbmFsIGtpY2suJyxcbiAgfSxcbiAgc3BlY3Ryb3Njb3B5OiB7XG4gICAgdGVybTogJ1NwZWN0cm9zY29weScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdTcGxpdHRpbmcgbGlnaHQgaW50byBhIHJhaW5ib3ctbGlrZSBiYXIgY29kZSEgRXZlcnkgY2hlbWljYWwgZ2FzIGFic29yYnMgaXRzIG93biBjb2xvcnMsIGxldHRpbmcgYXN0cm9ub21lcnMgcmVhZCB3aGF0IGEgcGxhbmV0XHUyMDE5cyBhdG1vc3BoZXJlIGlzIG1hZGUgb2YgZnJvbSB0cmlsbGlvbnMgb2YgbWlsZXMgYXdheS4nLFxuICB9LFxuICBjbG91ZF9mcmFnbWVudGF0aW9uOiB7XG4gICAgdGVybTogJ0Nsb3VkIEZyYWdtZW50YXRpb24nLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnVGhlIFwidGlueSBzdGFyXCIgdGhlb3J5OiBhIGdpYW50IGNsb3VkIG9mIG5lYnVsYSBnYXMgY29sbGFwc2VzIGRpcmVjdGx5IGludG8gdHdvIGZyZWUtZmxvYXRpbmcgd29ybGRzIHNpZGUgYnkgc2lkZSwgbGVhdmluZyB3aWRlciBvcmJpdHMsIG1hdGNoZWQgbWFzc2VzLCBhbmQgbW9zdGx5IHByaW1vcmRpYWwgaHlkcm9nZW4vbWV0aGFuZSBnYXMuJyxcbiAgfSxcbiAgcGxhbmV0YXJ5X3NjYXR0ZXJpbmc6IHtcbiAgICB0ZXJtOiAnUGxhbmV0YXJ5LVN5c3RlbSBTY2F0dGVyaW5nJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ1RoZSBcImNvc21pYyBzbGluZ3Nob3RcIiB0aGVvcnk6IGdpYW50IHBsYW5ldHMgZm9ybSBpbiBhIGRpc2sgYXJvdW5kIGEgeW91bmcgc3RhciwgdGhlbiBhIGNsb3NlIGdyYXZpdGF0aW9uYWwgZW5jb3VudGVyIGZsaW5ncyBhIHBhaXIgb3V0IGludG8gZGVlcCBzcGFjZSB0b2dldGhlclx1MjAxNG9mdGVuIHdpdGggdGlnaHRlciwgc3RyZXRjaGVkIG9yYml0cyBhbmQgZXh0cmEgaGVhdnkgZWxlbWVudHMuJyxcbiAgfSxcbiAgdm9sYXRpbGVfYW5vbWFseToge1xuICAgIHRlcm06ICdSYXJlIFZvbGF0aWxlIEdhc2VzJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ1VudXN1YWwgY2hlbWljYWwgdmFwb3JzIGxpa2UgcGhvc3BoaW5lLCBoeWRyb2dlbiBzdWxmaWRlLCBvciBnbG93aW5nIHNpbGljYXRlIGNsb3VkcyB0aGF0IGhpbnQgYXQgYWN0aXZlIHN0b3JtcyBvciB1bnVzdWFsIGNoZW1pc3RyeSBpbiBhIHJvZ3VlIHdvcmxkXHUyMDE5cyBhdG1vc3BoZXJlLicsXG4gIH0sXG4gIGRhdGFfZGlzdG9ydGlvbjoge1xuICAgIHRlcm06ICdEYXRhIERpc3RvcnRpb24nLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnVGhpY2sgY2xvdWRzIG9mIGNvc21pYyBkdXN0IHNjYXR0ZXIgaW5mcmFyZWQgc2lnbmFscyBhbmQgYWRkIG5vaXN5IHN0YXRpYyB0byB5b3VyIHRlbGVzY29wZVx1MjAxOXMgcmVjZWl2ZXIsIG1ha2luZyBpdCBoYXJkZXIgdG8ga2VlcCBhIGNsZWFuIHNpZ25hbCBsb2NrLicsXG4gIH0sXG4gIHN0ZWxsYXJfbnVyc2VyeToge1xuICAgIHRlcm06ICdTdGVsbGFyIE51cnNlcnknLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBkZW5zZSByZWdpb24gb2YgZ2FzIGFuZCBkdXN0XHUyMDE0bGlrZSB0aGUgT3Jpb24gTmVidWxhXHUyMDE0d2hlcmUgdGhvdXNhbmRzIG9mIGJyYW5kLW5ldyBzdGFycyBhbmQgcm9ndWUgd29ybGRzIGFyZSBiZWluZyBib3JuIHJpZ2h0IG5vdy4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFNFQ1RPUlM6IFNlY3RvckNvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6ICd0cmFwZXppdW1fY29yZScsXG4gICAgbmFtZTogJ1RyYXBleml1bSBDb3JlJyxcbiAgICBzdWJ0aXRsZTogJ0JyaWdodCBDZW50cmFsIE51cnNlcnknLFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ1RoZSBnbG93aW5nIGhlYXJ0IG9mIHRoZSBPcmlvbiBOZWJ1bGEgd2hlcmUgYnJpZ2h0IGluZnJhcmVkIHJvZ3VlIHdvcmxkIHBhaXJzIHN0YW5kIG91dCBjbGVhcmx5IGJldHdlZW4gZ2VudGxlIGR1c3QgZmlsYW1lbnRzLicsXG4gICAgdW5sb2NrQ29zdDogMCxcbiAgICBkdXN0Q291bnQ6IDYsXG4gICAgZHVzdFNwZWVkOiAyMixcbiAgICB0aW50SGV4OiAweGZmZmZmZixcbiAgfSxcbiAge1xuICAgIGlkOiAnbW9sZWN1bGFyX2VkZ2UnLFxuICAgIG5hbWU6ICdNb2xlY3VsYXIgQ2xvdWQgRWRnZScsXG4gICAgc3VidGl0bGU6ICdEZW5zZSBEdXN0ICYgRmFpbnQgVGhlcm1hbCBQYWlycycsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnUmljaGVyIGR1c3QgcGlsbGFycyBoaWRlIGNvb2xlciwgZGltbWVyIHJvZ3VlIHBhaXJzLiBQdWJsaXNoIHlvdXIgZmlyc3QgcGFwZXIgdG8gZWFybiB0ZWxlc2NvcGUgdGltZSBpbiB0aGlzIHNlY3Rvci4nLFxuICAgIHBhcGVyVGl0bGU6ICdQYXBlciBJOiBNYXNzIFJhdGlvcyBvZiBGcmVlLUZsb2F0aW5nIE9yaW9uIEJpbmFyaWVzJyxcbiAgICB1bmxvY2tDb3N0OiAxODAsXG4gICAgZHVzdENvdW50OiA5LFxuICAgIGR1c3RTcGVlZDogMzAsXG4gICAgdGludEhleDogMHhmNGQ4ZmYsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Byb3Rvc3RlbGxhcl9kaXNrcycsXG4gICAgbmFtZTogJ1Byb3Rvc3RlbGxhciBEaXNrcycsXG4gICAgc3VidGl0bGU6ICdZb3VuZyBTdGFyIFN5c3RlbXMgJiBFamVjdGlvbiBab25lcycsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnQ3Jvd2RlZCBuZXdib3JuIHN0YXIgc3lzdGVtcyB3aGVyZSBncmF2aXRhdGlvbmFsIHNsaW5nc2hvdHMgZnJlcXVlbnRseSBzY2F0dGVyIHBsYW5ldCBwYWlycyBhbmQgc3RpciByYXJlIHZvbGF0aWxlIGNsb3Vkcy4nLFxuICAgIHBhcGVyVGl0bGU6ICdQYXBlciBJSTogRWplY3Rpb24gdnMuIEZyYWdtZW50YXRpb24gaW4gT3Jpb24gTnVyc2VyaWVzJyxcbiAgICB1bmxvY2tDb3N0OiAzMjAsXG4gICAgZHVzdENvdW50OiAxMSxcbiAgICBkdXN0U3BlZWQ6IDM4LFxuICAgIHRpbnRIZXg6IDB4ZmZlNGQwLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IElOU1RSVU1FTlRTOiBJbnN0cnVtZW50Q29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogJ3NwZWN0cm9zY29waWNfZmlsdGVyJyxcbiAgICBuYW1lOiAnU3BlY3Ryb3Njb3BpYyBGaWx0ZXJzJyxcbiAgICBzaG9ydExhYmVsOiAnRmlsdGVyJyxcbiAgICBjb3N0OiAxMjAsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnUHJlY2lzaW9uIGluZnJhcmVkIGJhbmQtcGFzcyBmaWx0ZXJzIHRoYXQgY3V0IHRocm91Z2ggY29zbWljIGR1c3Qgbm9pc2UgMi41XHUwMEQ3IGZhc3RlciBhbmQgcHJvdGVjdCB5b3VyIHNpZ25hbCBsb2NrLicsXG4gICAgcG9wdXBJZDogJ2luc3RydW1lbnRfZmlsdGVyJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnaGVhdF9tYXAnLFxuICAgIG5hbWU6ICdTdGVsbGFyIE51cnNlcnkgSGVhdCBNYXAnLFxuICAgIHNob3J0TGFiZWw6ICdIZWF0IE1hcCcsXG4gICAgY29zdDogMTgwLFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ092ZXJsYXlzIGEgdGhlcm1hbCBnbG93IG1hcCB0aGF0IHJldmVhbHMgZmFpbnQsIGNvb2wgYmluYXJ5IHJvZ3VlIHdvcmxkIHNpZ25hdHVyZXMgaGlkaW5nIGFjcm9zcyB0aGUgbmVidWxhLicsXG4gICAgcG9wdXBJZDogJ2luc3RydW1lbnRfaGVhdG1hcCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3RyYWplY3RvcnlfdHJhY2VyJyxcbiAgICBuYW1lOiAnT3JiaXRhbCBUcmFqZWN0b3J5IFRyYWNlcnMnLFxuICAgIHNob3J0TGFiZWw6ICdUcmFqZWN0b3JpZXMnLFxuICAgIGNvc3Q6IDI0MCxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdQbG90cyBwYXN0ICYgZnV0dXJlIGJpbmFyeSBtb3Rpb24gYXJjcyBvbiB0aGUgcmFkYXIgYW5kIGF3YXJkcyArMjUlIGJvbnVzIFJlc2VhcmNoIERhdGEgb24gYWNjdXJhdGUgYW5hbHlzZXMuJyxcbiAgICBwb3B1cElkOiAnaW5zdHJ1bWVudF90cmFjZXInLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEJJTkFSWV9QQUlSUzogQmluYXJ5UGFpckRhdGFbXSA9IFtcbiAgLy8gU0VDVE9SIDE6IFRSQVBFWklVTSBDT1JFXG4gIHtcbiAgICBpZDogJ3RjLTAxJyxcbiAgICBkZXNpZ25hdGlvbjogJ09SSU9OLUpNQi0wMSBBL0InLFxuICAgIHNlY3RvcklkOiAndHJhcGV6aXVtX2NvcmUnLFxuICAgIG54OiAwLjMwLFxuICAgIG55OiAwLjM2LFxuICAgIHRhcmdldFdhdmVsZW5ndGg6IDIuNCxcbiAgICB2aXN1YWxSYWRpdXM6IDI2LFxuICAgIG1hc3NQcmltYXJ5TWo6IDQuNCxcbiAgICBtYXNzU2Vjb25kYXJ5TWo6IDMuOSxcbiAgICBzZXBhcmF0aW9uQVU6IDIxNSxcbiAgICBlY2NlbnRyaWNpdHk6IDAuMTYsXG4gICAgbWV0YWxsaWNpdHlOb3RlOiAnUHJpbW9yZGlhbCBOZWJ1bGEgR2FzJyxcbiAgICBnYXNlczogW1xuICAgICAgeyBuYW1lOiAnV2F0ZXIgVmFwb3InLCBmb3JtdWxhOiAnSFx1MjA4Mk8nLCBwZXJjZW50OiA0NCwgY29sb3I6ICcjNmRlOGQ4JyB9LFxuICAgICAgeyBuYW1lOiAnTWV0aGFuZScsIGZvcm11bGE6ICdDSFx1MjA4NCcsIHBlcmNlbnQ6IDM0LCBjb2xvcjogJyNmNmM5NzAnIH0sXG4gICAgICB7IG5hbWU6ICdBbW1vbmlhJywgZm9ybXVsYTogJ05IXHUyMDgzJywgcGVyY2VudDogMTYsIGNvbG9yOiAnI2YyNzRhOCcgfSxcbiAgICAgIHsgbmFtZTogJ0NhcmJvbiBNb25veGlkZScsIGZvcm11bGE6ICdDTycsIHBlcmNlbnQ6IDYsIGNvbG9yOiAnI2I3OGNmZicgfSxcbiAgICBdLFxuICAgIGFub21hbHlCb251czogMCxcbiAgICBvcmlnaW46ICdmcmFnbWVudGF0aW9uJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdTcG90IG9uISBBIHdpZGUgMjE1IEFVIHNlcGFyYXRpb24sIG5lYXJseSB0d2luIG1hc3NlcyAoMC44OSByYXRpbyksIGFuZCBjYWxtIGNpcmN1bGFyIG1vdGlvbiBhcmUgY2xhc3NpYyBjbHVlcyBvZiBTdGFyLUxpa2UgQ2xvdWQgRnJhZ21lbnRhdGlvblx1MjAxNGJvdGggd29ybGRzIGNvbmRlbnNlZCBkaXJlY3RseSBmcm9tIHRoZSBzYW1lIGdhcyBjbG91ZC4nLFxuICAgIGJhc2VSZXdhcmQ6IDg1LFxuICB9LFxuICB7XG4gICAgaWQ6ICd0Yy0wMicsXG4gICAgZGVzaWduYXRpb246ICdPUklPTi1KTUItMDIgQS9CJyxcbiAgICBzZWN0b3JJZDogJ3RyYXBleml1bV9jb3JlJyxcbiAgICBueDogMC43MixcbiAgICBueTogMC4zNCxcbiAgICB0YXJnZXRXYXZlbGVuZ3RoOiAzLjYsXG4gICAgdmlzdWFsUmFkaXVzOiAxOSxcbiAgICBtYXNzUHJpbWFyeU1qOiA2LjIsXG4gICAgbWFzc1NlY29uZGFyeU1qOiAyLjEsXG4gICAgc2VwYXJhdGlvbkFVOiA0OCxcbiAgICBlY2NlbnRyaWNpdHk6IDAuNjQsXG4gICAgbWV0YWxsaWNpdHlOb3RlOiAnSGVhdnktRWxlbWVudCBFbnJpY2hlZCcsXG4gICAgZ2FzZXM6IFtcbiAgICAgIHsgbmFtZTogJ01ldGhhbmUnLCBmb3JtdWxhOiAnQ0hcdTIwODQnLCBwZXJjZW50OiAzOCwgY29sb3I6ICcjZjZjOTcwJyB9LFxuICAgICAgeyBuYW1lOiAnV2F0ZXIgVmFwb3InLCBmb3JtdWxhOiAnSFx1MjA4Mk8nLCBwZXJjZW50OiAyOSwgY29sb3I6ICcjNmRlOGQ4JyB9LFxuICAgICAgeyBuYW1lOiAnQ2FyYm9uIE1vbm94aWRlJywgZm9ybXVsYTogJ0NPJywgcGVyY2VudDogMjEsIGNvbG9yOiAnI2I3OGNmZicgfSxcbiAgICAgIHsgbmFtZTogJ1Bob3NwaGluZScsIGZvcm11bGE6ICdQSFx1MjA4MycsIHBlcmNlbnQ6IDEyLCBjb2xvcjogJyM3MmU4YTgnLCBpc1JhcmVBbm9tYWx5OiB0cnVlIH0sXG4gICAgXSxcbiAgICBhbm9tYWx5TmFtZTogJ0RlZXAtU3Rvcm0gUGhvc3BoaW5lIChQSFx1MjA4MyknLFxuICAgIGFub21hbHlCb251czogNDUsXG4gICAgb3JpZ2luOiAnc2NhdHRlcmluZycsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnR3JlYXQgZGVkdWN0aW9uISBUaWdodCA0OCBBVSBzcGFjaW5nLCBhbiB1bmVxdWFsIG1hc3MgcmF0aW8gKDAuMzQpLCBzdHJldGNoZWQgMC42NCBlY2NlbnRyaWNpdHksIGFuZCBoZWF2eS1lbGVtZW50IGVucmljaG1lbnQgcG9pbnQgc3Ryb25nbHkgdG8gUGxhbmV0YXJ5LVN5c3RlbSBTY2F0dGVyaW5nLicsXG4gICAgYmFzZVJld2FyZDogOTUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3RjLTAzJyxcbiAgICBkZXNpZ25hdGlvbjogJ09SSU9OLUpNQi0wMyBBL0InLFxuICAgIHNlY3RvcklkOiAndHJhcGV6aXVtX2NvcmUnLFxuICAgIG54OiAwLjY4LFxuICAgIG55OiAwLjcyLFxuICAgIHRhcmdldFdhdmVsZW5ndGg6IDEuNzUsXG4gICAgdmlzdWFsUmFkaXVzOiAyNyxcbiAgICBtYXNzUHJpbWFyeU1qOiAzLjIsXG4gICAgbWFzc1NlY29uZGFyeU1qOiAyLjcsXG4gICAgc2VwYXJhdGlvbkFVOiAxODUsXG4gICAgZWNjZW50cmljaXR5OiAwLjIxLFxuICAgIG1ldGFsbGljaXR5Tm90ZTogJ1ByaW1vcmRpYWwgTmVidWxhIEdhcycsXG4gICAgZ2FzZXM6IFtcbiAgICAgIHsgbmFtZTogJ1dhdGVyIFZhcG9yJywgZm9ybXVsYTogJ0hcdTIwODJPJywgcGVyY2VudDogNDYsIGNvbG9yOiAnIzZkZThkOCcgfSxcbiAgICAgIHsgbmFtZTogJ01ldGhhbmUnLCBmb3JtdWxhOiAnQ0hcdTIwODQnLCBwZXJjZW50OiAzMSwgY29sb3I6ICcjZjZjOTcwJyB9LFxuICAgICAgeyBuYW1lOiAnQW1tb25pYScsIGZvcm11bGE6ICdOSFx1MjA4MycsIHBlcmNlbnQ6IDE4LCBjb2xvcjogJyNmMjc0YTgnIH0sXG4gICAgICB7IG5hbWU6ICdDYXJib24gTW9ub3hpZGUnLCBmb3JtdWxhOiAnQ08nLCBwZXJjZW50OiA1LCBjb2xvcjogJyNiNzhjZmYnIH0sXG4gICAgXSxcbiAgICBhbm9tYWx5Qm9udXM6IDAsXG4gICAgb3JpZ2luOiAnZnJhZ21lbnRhdGlvbicsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnQ29uZmlybWVkISBUaGVpciB3aWRlIDE4NSBBVSBiaW5hcnkgc2VwYXJhdGlvbiBhbmQgY2xvc2VseSBtYXRjaGVkIG1hc3NlcyAoMC44NCByYXRpbykgbWlycm9yIGhvdyB0aW55IGJpbmFyeSBzdGFycyBmb3JtIGZyb20gZnJhZ21lbnRpbmcgbmVidWxhIGZpbGFtZW50cy4nLFxuICAgIGJhc2VSZXdhcmQ6IDkwLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0Yy0wNCcsXG4gICAgZGVzaWduYXRpb246ICdPUklPTi1KTUItMDQgQS9CJyxcbiAgICBzZWN0b3JJZDogJ3RyYXBleml1bV9jb3JlJyxcbiAgICBueDogMC4yOCxcbiAgICBueTogMC43NCxcbiAgICB0YXJnZXRXYXZlbGVuZ3RoOiA0LjI1LFxuICAgIHZpc3VhbFJhZGl1czogMTgsXG4gICAgbWFzc1ByaW1hcnlNajogNS41LFxuICAgIG1hc3NTZWNvbmRhcnlNajogMi40LFxuICAgIHNlcGFyYXRpb25BVTogNjIsXG4gICAgZWNjZW50cmljaXR5OiAwLjU4LFxuICAgIG1ldGFsbGljaXR5Tm90ZTogJ0Rpc2stRW5yaWNoZWQgTWV0YWxzJyxcbiAgICBnYXNlczogW1xuICAgICAgeyBuYW1lOiAnQ2FyYm9uIE1vbm94aWRlJywgZm9ybXVsYTogJ0NPJywgcGVyY2VudDogMzMsIGNvbG9yOiAnI2I3OGNmZicgfSxcbiAgICAgIHsgbmFtZTogJ1dhdGVyIFZhcG9yJywgZm9ybXVsYTogJ0hcdTIwODJPJywgcGVyY2VudDogMzEsIGNvbG9yOiAnIzZkZThkOCcgfSxcbiAgICAgIHsgbmFtZTogJ01ldGhhbmUnLCBmb3JtdWxhOiAnQ0hcdTIwODQnLCBwZXJjZW50OiAyNiwgY29sb3I6ICcjZjZjOTcwJyB9LFxuICAgICAgeyBuYW1lOiAnQW1tb25pYScsIGZvcm11bGE6ICdOSFx1MjA4MycsIHBlcmNlbnQ6IDEwLCBjb2xvcjogJyNmMjc0YTgnIH0sXG4gICAgXSxcbiAgICBhbm9tYWx5Qm9udXM6IDAsXG4gICAgb3JpZ2luOiAnc2NhdHRlcmluZycsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnQWNjdXJhdGUgYW5hbHlzaXMhIFVuZXF1YWwgbWFzc2VzICgwLjQ0IHJhdGlvKSwgaGlnaCBjYXJib24gbW9ub3hpZGUgbWV0YWxsaWNpdHksIGFuZCBhIGNvbXBhY3QsIGVjY2VudHJpYyA2MiBBVSBvcmJpdCBpbmRpY2F0ZSBhIGdyYXZpdGF0aW9uYWwgc2xpbmdzaG90IGVqZWN0aW9uLicsXG4gICAgYmFzZVJld2FyZDogOTUsXG4gIH0sXG5cbiAgLy8gU0VDVE9SIDI6IE1PTEVDVUxBUiBDTE9VRCBFREdFXG4gIHtcbiAgICBpZDogJ21lLTAxJyxcbiAgICBkZXNpZ25hdGlvbjogJ09SSU9OLUVER0UtMDUgQS9CJyxcbiAgICBzZWN0b3JJZDogJ21vbGVjdWxhcl9lZGdlJyxcbiAgICBueDogMC4yNCxcbiAgICBueTogMC4zMCxcbiAgICB0YXJnZXRXYXZlbGVuZ3RoOiAyLjk1LFxuICAgIHZpc3VhbFJhZGl1czogMjgsXG4gICAgbWFzc1ByaW1hcnlNajogMi44LFxuICAgIG1hc3NTZWNvbmRhcnlNajogMi41LFxuICAgIHNlcGFyYXRpb25BVTogMjYwLFxuICAgIGVjY2VudHJpY2l0eTogMC4xNCxcbiAgICBtZXRhbGxpY2l0eU5vdGU6ICdQcmltb3JkaWFsIE5lYnVsYSBHYXMnLFxuICAgIGdhc2VzOiBbXG4gICAgICB7IG5hbWU6ICdXYXRlciBWYXBvcicsIGZvcm11bGE6ICdIXHUyMDgyTycsIHBlcmNlbnQ6IDQyLCBjb2xvcjogJyM2ZGU4ZDgnIH0sXG4gICAgICB7IG5hbWU6ICdNZXRoYW5lJywgZm9ybXVsYTogJ0NIXHUyMDg0JywgcGVyY2VudDogMzUsIGNvbG9yOiAnI2Y2Yzk3MCcgfSxcbiAgICAgIHsgbmFtZTogJ0FtbW9uaWEnLCBmb3JtdWxhOiAnTkhcdTIwODMnLCBwZXJjZW50OiAxNCwgY29sb3I6ICcjZjI3NGE4JyB9LFxuICAgICAgeyBuYW1lOiAnSHlkcm9nZW4gU3VsZmlkZScsIGZvcm11bGE6ICdIXHUyMDgyUycsIHBlcmNlbnQ6IDksIGNvbG9yOiAnIzcyZThhOCcsIGlzUmFyZUFub21hbHk6IHRydWUgfSxcbiAgICBdLFxuICAgIGFub21hbHlOYW1lOiAnVHJhY2UgSHlkcm9nZW4gU3VsZmlkZSAoSFx1MjA4MlMpJyxcbiAgICBhbm9tYWx5Qm9udXM6IDU1LFxuICAgIG9yaWdpbjogJ2ZyYWdtZW50YXRpb24nLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ0V4Y2VsbGVudCB3b3JrISBBdCAyNjAgQVUgYXBhcnQgd2l0aCBuZWFybHkgaWRlbnRpY2FsIG1hc3NlcyAoMC44OSByYXRpbyksIHRoaXMgcGFpciBhbG1vc3QgY2VydGFpbmx5IGNvbGxhcHNlZCBnZW50bHkgb3V0IG9mIHRoZSBtb2xlY3VsYXIgY2xvdWQgZWRnZS4nLFxuICAgIGJhc2VSZXdhcmQ6IDExMCxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWUtMDInLFxuICAgIGRlc2lnbmF0aW9uOiAnT1JJT04tRURHRS0wNiBBL0InLFxuICAgIHNlY3RvcklkOiAnbW9sZWN1bGFyX2VkZ2UnLFxuICAgIG54OiAwLjc2LFxuICAgIG55OiAwLjI4LFxuICAgIHRhcmdldFdhdmVsZW5ndGg6IDQuNTUsXG4gICAgdmlzdWFsUmFkaXVzOiAxOCxcbiAgICBtYXNzUHJpbWFyeU1qOiA3LjQsXG4gICAgbWFzc1NlY29uZGFyeU1qOiAyLjYsXG4gICAgc2VwYXJhdGlvbkFVOiAzOSxcbiAgICBlY2NlbnRyaWNpdHk6IDAuNzEsXG4gICAgbWV0YWxsaWNpdHlOb3RlOiAnSGVhdnktRWxlbWVudCBFbnJpY2hlZCcsXG4gICAgZ2FzZXM6IFtcbiAgICAgIHsgbmFtZTogJ0NhcmJvbiBNb25veGlkZScsIGZvcm11bGE6ICdDTycsIHBlcmNlbnQ6IDM3LCBjb2xvcjogJyNiNzhjZmYnIH0sXG4gICAgICB7IG5hbWU6ICdNZXRoYW5lJywgZm9ybXVsYTogJ0NIXHUyMDg0JywgcGVyY2VudDogMzIsIGNvbG9yOiAnI2Y2Yzk3MCcgfSxcbiAgICAgIHsgbmFtZTogJ1dhdGVyIFZhcG9yJywgZm9ybXVsYTogJ0hcdTIwODJPJywgcGVyY2VudDogMjIsIGNvbG9yOiAnIzZkZThkOCcgfSxcbiAgICAgIHsgbmFtZTogJ0FtbW9uaWEnLCBmb3JtdWxhOiAnTkhcdTIwODMnLCBwZXJjZW50OiA5LCBjb2xvcjogJyNmMjc0YTgnIH0sXG4gICAgXSxcbiAgICBhbm9tYWx5Qm9udXM6IDAsXG4gICAgaXNGYWludFRoZXJtYWw6IHRydWUsXG4gICAgb3JpZ2luOiAnc2NhdHRlcmluZycsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnQnJpbGxpYW50ISBFdmVuIGhpZGluZyBpbiB0aGUgY29sZCBjbG91ZCBlZGdlLCBpdHMgMC43MSBlY2NlbnRyaWNpdHksIHRpZ2h0IDM5IEFVIHNwYWNpbmcsIGFuZCBoZWF2eSBjYXJib24gbW9ub3hpZGUgc2lnbmFsIHJldmVhbCBhIHZpb2xlbnQgcGxhbmV0YXJ5IHNjYXR0ZXJpbmcgZXZlbnQuJyxcbiAgICBiYXNlUmV3YXJkOiAxMjAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21lLTAzJyxcbiAgICBkZXNpZ25hdGlvbjogJ09SSU9OLUVER0UtMDcgQS9CJyxcbiAgICBzZWN0b3JJZDogJ21vbGVjdWxhcl9lZGdlJyxcbiAgICBueDogMC41NCxcbiAgICBueTogMC43NSxcbiAgICB0YXJnZXRXYXZlbGVuZ3RoOiAxLjU1LFxuICAgIHZpc3VhbFJhZGl1czogMjYsXG4gICAgbWFzc1ByaW1hcnlNajogNS4xLFxuICAgIG1hc3NTZWNvbmRhcnlNajogNC4wLFxuICAgIHNlcGFyYXRpb25BVTogMTcwLFxuICAgIGVjY2VudHJpY2l0eTogMC4yMixcbiAgICBtZXRhbGxpY2l0eU5vdGU6ICdMb3ctTWV0YWxsaWNpdHkgUHJpbW9yZGlhbCcsXG4gICAgZ2FzZXM6IFtcbiAgICAgIHsgbmFtZTogJ1dhdGVyIFZhcG9yJywgZm9ybXVsYTogJ0hcdTIwODJPJywgcGVyY2VudDogNDgsIGNvbG9yOiAnIzZkZThkOCcgfSxcbiAgICAgIHsgbmFtZTogJ01ldGhhbmUnLCBmb3JtdWxhOiAnQ0hcdTIwODQnLCBwZXJjZW50OiAzMywgY29sb3I6ICcjZjZjOTcwJyB9LFxuICAgICAgeyBuYW1lOiAnQW1tb25pYScsIGZvcm11bGE6ICdOSFx1MjA4MycsIHBlcmNlbnQ6IDE1LCBjb2xvcjogJyNmMjc0YTgnIH0sXG4gICAgICB7IG5hbWU6ICdDYXJib24gTW9ub3hpZGUnLCBmb3JtdWxhOiAnQ08nLCBwZXJjZW50OiA0LCBjb2xvcjogJyNiNzhjZmYnIH0sXG4gICAgXSxcbiAgICBhbm9tYWx5Qm9udXM6IDAsXG4gICAgaXNGYWludFRoZXJtYWw6IHRydWUsXG4gICAgb3JpZ2luOiAnZnJhZ21lbnRhdGlvbicsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnU3BvdCBvbiEgTG93IG1ldGFsbGljaXR5LCBhIDAuNzggbWFzcyByYXRpbywgYW5kIHdpZGUgMTcwIEFVIG9yYml0IHN0cm9uZ2x5IG1hdGNoIGRpcmVjdCBDbG91ZCBGcmFnbWVudGF0aW9uLicsXG4gICAgYmFzZVJld2FyZDogMTE1LFxuICB9LFxuICB7XG4gICAgaWQ6ICdtZS0wNCcsXG4gICAgZGVzaWduYXRpb246ICdPUklPTi1FREdFLTA4IEEvQicsXG4gICAgc2VjdG9ySWQ6ICdtb2xlY3VsYXJfZWRnZScsXG4gICAgbng6IDAuMjYsXG4gICAgbnk6IDAuNjgsXG4gICAgdGFyZ2V0V2F2ZWxlbmd0aDogMy4zMCxcbiAgICB2aXN1YWxSYWRpdXM6IDIwLFxuICAgIG1hc3NQcmltYXJ5TWo6IDQuOSxcbiAgICBtYXNzU2Vjb25kYXJ5TWo6IDEuOSxcbiAgICBzZXBhcmF0aW9uQVU6IDU0LFxuICAgIGVjY2VudHJpY2l0eTogMC42MixcbiAgICBtZXRhbGxpY2l0eU5vdGU6ICdTaWxpY2F0ZS1SaWNoIERpc2sgRHVzdCcsXG4gICAgZ2FzZXM6IFtcbiAgICAgIHsgbmFtZTogJ01ldGhhbmUnLCBmb3JtdWxhOiAnQ0hcdTIwODQnLCBwZXJjZW50OiAzNCwgY29sb3I6ICcjZjZjOTcwJyB9LFxuICAgICAgeyBuYW1lOiAnV2F0ZXIgVmFwb3InLCBmb3JtdWxhOiAnSFx1MjA4Mk8nLCBwZXJjZW50OiAyOCwgY29sb3I6ICcjNmRlOGQ4JyB9LFxuICAgICAgeyBuYW1lOiAnQ2FyYm9uIE1vbm94aWRlJywgZm9ybXVsYTogJ0NPJywgcGVyY2VudDogMjQsIGNvbG9yOiAnI2I3OGNmZicgfSxcbiAgICAgIHsgbmFtZTogJ1NpbGljYXRlIENsb3VkcycsIGZvcm11bGE6ICdTaU9cdTIwODInLCBwZXJjZW50OiAxNCwgY29sb3I6ICcjNzJlOGE4JywgaXNSYXJlQW5vbWFseTogdHJ1ZSB9LFxuICAgIF0sXG4gICAgYW5vbWFseU5hbWU6ICdHbG93aW5nIFNpbGljYXRlIENsb3VkcyAoU2lPXHUyMDgyKScsXG4gICAgYW5vbWFseUJvbnVzOiA2MCxcbiAgICBvcmlnaW46ICdzY2F0dGVyaW5nJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdHcmVhdCBjYXRjaCEgUm9ja3kgc2lsaWNhdGUgY2xvdWQgZHVzdCwgdW5lcXVhbCBtYXNzZXMgKDAuMzkgcmF0aW8pLCBhbmQgYSB0aWdodCA1NCBBVSBzdHJldGNoZWQgb3JiaXQgYXJlIHNpZ25hdHVyZXMgb2YgcGxhbmV0cyBib3JuIGluIGEgZHVzdHkgZGlzayBhbmQgc2NhdHRlcmVkIG91dC4nLFxuICAgIGJhc2VSZXdhcmQ6IDEyMCxcbiAgfSxcblxuICAvLyBTRUNUT1IgMzogUFJPVE9TVEVMTEFSIERJU0tTXG4gIHtcbiAgICBpZDogJ3BkLTAxJyxcbiAgICBkZXNpZ25hdGlvbjogJ09SSU9OLURJU0stMDkgQS9CJyxcbiAgICBzZWN0b3JJZDogJ3Byb3Rvc3RlbGxhcl9kaXNrcycsXG4gICAgbng6IDAuMjUsXG4gICAgbnk6IDAuMjgsXG4gICAgdGFyZ2V0V2F2ZWxlbmd0aDogNC4xMCxcbiAgICB2aXN1YWxSYWRpdXM6IDE3LFxuICAgIG1hc3NQcmltYXJ5TWo6IDguMSxcbiAgICBtYXNzU2Vjb25kYXJ5TWo6IDIuMyxcbiAgICBzZXBhcmF0aW9uQVU6IDMyLFxuICAgIGVjY2VudHJpY2l0eTogMC43NCxcbiAgICBtZXRhbGxpY2l0eU5vdGU6ICdIaWdoLU1ldGFsbGljaXR5IENvcmUnLFxuICAgIGdhc2VzOiBbXG4gICAgICB7IG5hbWU6ICdDYXJib24gTW9ub3hpZGUnLCBmb3JtdWxhOiAnQ08nLCBwZXJjZW50OiAzNiwgY29sb3I6ICcjYjc4Y2ZmJyB9LFxuICAgICAgeyBuYW1lOiAnV2F0ZXIgVmFwb3InLCBmb3JtdWxhOiAnSFx1MjA4Mk8nLCBwZXJjZW50OiAyNywgY29sb3I6ICcjNmRlOGQ4JyB9LFxuICAgICAgeyBuYW1lOiAnTWV0aGFuZScsIGZvcm11bGE6ICdDSFx1MjA4NCcsIHBlcmNlbnQ6IDI0LCBjb2xvcjogJyNmNmM5NzAnIH0sXG4gICAgICB7IG5hbWU6ICdQaG9zcGhpbmUnLCBmb3JtdWxhOiAnUEhcdTIwODMnLCBwZXJjZW50OiAxMywgY29sb3I6ICcjNzJlOGE4JywgaXNSYXJlQW5vbWFseTogdHJ1ZSB9LFxuICAgIF0sXG4gICAgYW5vbWFseU5hbWU6ICdVcHdlbGxpbmcgUGhvc3BoaW5lIChQSFx1MjA4MyknLFxuICAgIGFub21hbHlCb251czogNzAsXG4gICAgb3JpZ2luOiAnc2NhdHRlcmluZycsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnVGV4dGJvb2sgUGxhbmV0YXJ5IFNjYXR0ZXJpbmchIEEgc3VwZXItdGlnaHQgMzIgQVUgc2VwYXJhdGlvbiwgZHJhbWF0aWMgMC43NCBlY2NlbnRyaWNpdHksIGFuZCBsb3BzaWRlZCAwLjI4IG1hc3MgcmF0aW8gc2hvdyBhIHJlY2VudCBkaXNrIGVqZWN0aW9uLicsXG4gICAgYmFzZVJld2FyZDogMTM1LFxuICB9LFxuICB7XG4gICAgaWQ6ICdwZC0wMicsXG4gICAgZGVzaWduYXRpb246ICdPUklPTi1ESVNLLTEwIEEvQicsXG4gICAgc2VjdG9ySWQ6ICdwcm90b3N0ZWxsYXJfZGlza3MnLFxuICAgIG54OiAwLjc1LFxuICAgIG55OiAwLjMwLFxuICAgIHRhcmdldFdhdmVsZW5ndGg6IDIuMDUsXG4gICAgdmlzdWFsUmFkaXVzOiAyNyxcbiAgICBtYXNzUHJpbWFyeU1qOiAzLjYsXG4gICAgbWFzc1NlY29uZGFyeU1qOiAzLjEsXG4gICAgc2VwYXJhdGlvbkFVOiAyMzAsXG4gICAgZWNjZW50cmljaXR5OiAwLjE5LFxuICAgIG1ldGFsbGljaXR5Tm90ZTogJ1ByaW1vcmRpYWwgTmVidWxhIEdhcycsXG4gICAgZ2FzZXM6IFtcbiAgICAgIHsgbmFtZTogJ1dhdGVyIFZhcG9yJywgZm9ybXVsYTogJ0hcdTIwODJPJywgcGVyY2VudDogNDUsIGNvbG9yOiAnIzZkZThkOCcgfSxcbiAgICAgIHsgbmFtZTogJ01ldGhhbmUnLCBmb3JtdWxhOiAnQ0hcdTIwODQnLCBwZXJjZW50OiAzNCwgY29sb3I6ICcjZjZjOTcwJyB9LFxuICAgICAgeyBuYW1lOiAnQW1tb25pYScsIGZvcm11bGE6ICdOSFx1MjA4MycsIHBlcmNlbnQ6IDE2LCBjb2xvcjogJyNmMjc0YTgnIH0sXG4gICAgICB7IG5hbWU6ICdDYXJib24gTW9ub3hpZGUnLCBmb3JtdWxhOiAnQ08nLCBwZXJjZW50OiA1LCBjb2xvcjogJyNiNzhjZmYnIH0sXG4gICAgXSxcbiAgICBhbm9tYWx5Qm9udXM6IDAsXG4gICAgaXNGYWludFRoZXJtYWw6IHRydWUsXG4gICAgb3JpZ2luOiAnZnJhZ21lbnRhdGlvbicsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnUmlnaHQgb24hIEV2ZW4gbmVhciBwcm90b3N0ZWxsYXIgZGlza3MsIHNvbWUgcGFpcnMgc3RpbGwgZm9ybSB2aWEgQ2xvdWQgRnJhZ21lbnRhdGlvblx1MjAxNHNob3duIGhlcmUgYnkgdGhlIHdpZGUgMjMwIEFVIHNlcGFyYXRpb24gYW5kIDAuODYgdHdpbi1saWtlIG1hc3MgcmF0aW8uJyxcbiAgICBiYXNlUmV3YXJkOiAxMzAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BkLTAzJyxcbiAgICBkZXNpZ25hdGlvbjogJ09SSU9OLURJU0stMTEgQS9CJyxcbiAgICBzZWN0b3JJZDogJ3Byb3Rvc3RlbGxhcl9kaXNrcycsXG4gICAgbng6IDAuNzIsXG4gICAgbnk6IDAuNzQsXG4gICAgdGFyZ2V0V2F2ZWxlbmd0aDogMy44NSxcbiAgICB2aXN1YWxSYWRpdXM6IDE5LFxuICAgIG1hc3NQcmltYXJ5TWo6IDYuOCxcbiAgICBtYXNzU2Vjb25kYXJ5TWo6IDIuOSxcbiAgICBzZXBhcmF0aW9uQVU6IDQ0LFxuICAgIGVjY2VudHJpY2l0eTogMC42NyxcbiAgICBtZXRhbGxpY2l0eU5vdGU6ICdIZWF2eS1FbGVtZW50IEVucmljaGVkJyxcbiAgICBnYXNlczogW1xuICAgICAgeyBuYW1lOiAnTWV0aGFuZScsIGZvcm11bGE6ICdDSFx1MjA4NCcsIHBlcmNlbnQ6IDMyLCBjb2xvcjogJyNmNmM5NzAnIH0sXG4gICAgICB7IG5hbWU6ICdDYXJib24gTW9ub3hpZGUnLCBmb3JtdWxhOiAnQ08nLCBwZXJjZW50OiAzMSwgY29sb3I6ICcjYjc4Y2ZmJyB9LFxuICAgICAgeyBuYW1lOiAnV2F0ZXIgVmFwb3InLCBmb3JtdWxhOiAnSFx1MjA4Mk8nLCBwZXJjZW50OiAyNSwgY29sb3I6ICcjNmRlOGQ4JyB9LFxuICAgICAgeyBuYW1lOiAnU2lsaWNhdGUgQ2xvdWRzJywgZm9ybXVsYTogJ1NpT1x1MjA4MicsIHBlcmNlbnQ6IDEyLCBjb2xvcjogJyM3MmU4YTgnLCBpc1JhcmVBbm9tYWx5OiB0cnVlIH0sXG4gICAgXSxcbiAgICBhbm9tYWx5TmFtZTogJ1dhcm0gU2lsaWNhdGUgQ2xvdWRzIChTaU9cdTIwODIpJyxcbiAgICBhbm9tYWx5Qm9udXM6IDcwLFxuICAgIGlzRmFpbnRUaGVybWFsOiB0cnVlLFxuICAgIG9yaWdpbjogJ3NjYXR0ZXJpbmcnLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ0NvbmZpcm1lZCEgVGlnaHQgNDQgQVUgc3BhY2luZywgc2lsaWNhdGUgZGlzayBkdXN0LCBhbmQgdW5lcXVhbCBtYXNzZXMgKDAuNDMgcmF0aW8pIHJldmVhbCB0d28gZ2FzIGdpYW50cyBmbHVuZyBmcmVlIGZyb20gYSBjcm93ZGVkIHlvdW5nIHN0YXIgc3lzdGVtLicsXG4gICAgYmFzZVJld2FyZDogMTQwLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwZC0wNCcsXG4gICAgZGVzaWduYXRpb246ICdPUklPTi1ESVNLLTEyIEEvQicsXG4gICAgc2VjdG9ySWQ6ICdwcm90b3N0ZWxsYXJfZGlza3MnLFxuICAgIG54OiAwLjI4LFxuICAgIG55OiAwLjc0LFxuICAgIHRhcmdldFdhdmVsZW5ndGg6IDEuNDUsXG4gICAgdmlzdWFsUmFkaXVzOiAyOCxcbiAgICBtYXNzUHJpbWFyeU1qOiA0LjgsXG4gICAgbWFzc1NlY29uZGFyeU1qOiA0LjEsXG4gICAgc2VwYXJhdGlvbkFVOiAyNDUsXG4gICAgZWNjZW50cmljaXR5OiAwLjE1LFxuICAgIG1ldGFsbGljaXR5Tm90ZTogJ1ByaW1vcmRpYWwgTmVidWxhIEdhcycsXG4gICAgZ2FzZXM6IFtcbiAgICAgIHsgbmFtZTogJ1dhdGVyIFZhcG9yJywgZm9ybXVsYTogJ0hcdTIwODJPJywgcGVyY2VudDogNDQsIGNvbG9yOiAnIzZkZThkOCcgfSxcbiAgICAgIHsgbmFtZTogJ01ldGhhbmUnLCBmb3JtdWxhOiAnQ0hcdTIwODQnLCBwZXJjZW50OiAzMywgY29sb3I6ICcjZjZjOTcwJyB9LFxuICAgICAgeyBuYW1lOiAnQW1tb25pYScsIGZvcm11bGE6ICdOSFx1MjA4MycsIHBlcmNlbnQ6IDEzLCBjb2xvcjogJyNmMjc0YTgnIH0sXG4gICAgICB7IG5hbWU6ICdIeWRyb2dlbiBTdWxmaWRlJywgZm9ybXVsYTogJ0hcdTIwODJTJywgcGVyY2VudDogMTAsIGNvbG9yOiAnIzcyZThhOCcsIGlzUmFyZUFub21hbHk6IHRydWUgfSxcbiAgICBdLFxuICAgIGFub21hbHlOYW1lOiAnRGVlcCBIeWRyb2dlbiBTdWxmaWRlIChIXHUyMDgyUyknLFxuICAgIGFub21hbHlCb251czogNjUsXG4gICAgb3JpZ2luOiAnZnJhZ21lbnRhdGlvbicsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnT3V0c3RhbmRpbmcgYXN0cm9ub215ISBXaWRlIDI0NSBBVSBzZXBhcmF0aW9uLCBjYWxtIDAuMTUgb3JiaXQsIGFuZCBuZWFybHkgZXF1YWwgbWFzc2VzICgwLjg1IHJhdGlvKSBjb25maXJtIENsb3VkIEZyYWdtZW50YXRpb25cdTIwMTRwbHVzIHlvdSBsb2dnZWQgYSByYXJlIEhcdTIwODJTIGFub21hbHkhJyxcbiAgICBiYXNlUmV3YXJkOiAxNDAsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgUE9QVVBfQ09OQ0VQVFM6IFJlY29yZDxcbiAgUG9wdXBDb25jZXB0SWQsXG4gIHsgdGl0bGU6IHN0cmluZzsgaHRtbDogc3RyaW5nIH1cbj4gPSB7XG4gIGR1c3RfZGlzdG9ydGlvbjoge1xuICAgIHRpdGxlOiAnQ29zbWljIER1c3QgJiBEYXRhIERpc3RvcnRpb24nLFxuICAgIGh0bWw6IGBZb3VyIHByb2JlIGp1c3QgZW50ZXJlZCBhIGRyaWZ0aW5nIDxzcGFuIGNsYXNzPVwidm9jYWItdGVybVwiIGRhdGEtdGVybT1cImRhdGFfZGlzdG9ydGlvblwiPmNvc21pYyBkdXN0IGNsb3VkPC9zcGFuPiEgRGVuc2UgZHVzdCBzY2F0dGVycyA8c3BhbiBjbGFzcz1cInZvY2FiLXRlcm1cIiBkYXRhLXRlcm09XCJpbmZyYXJlZFwiPmluZnJhcmVkPC9zcGFuPiBsaWdodCwgYWRkaW5nIHN0YXRpYyBub2lzZSB0aGF0IHdlYWtlbnMgeW91ciBzaWduYWwgbG9jay4gU3RlZXIgYXJvdW5kIHRoaWNrIGNsb3Vkc1x1MjAxNG9yIHVubG9jayA8c3Ryb25nPlNwZWN0cm9zY29waWMgRmlsdGVyczwvc3Ryb25nPiBpbiB0aGUgTGFiIHRvIGN1dCByaWdodCB0aHJvdWdoIHRoZSBub2lzZSFgLFxuICB9LFxuICBhbm9tYWx5X2JvbnVzOiB7XG4gICAgdGl0bGU6ICdBdG1vc3BoZXJpYyBBbm9tYWx5IEJvbnVzIScsXG4gICAgaHRtbDogYFlvdXIgPHNwYW4gY2xhc3M9XCJ2b2NhYi10ZXJtXCIgZGF0YS10ZXJtPVwic3BlY3Ryb3Njb3B5XCI+c3BlY3Ryb3Njb3B5PC9zcGFuPiBzY2FuIGRldGVjdGVkIDxzcGFuIGNsYXNzPVwidm9jYWItdGVybVwiIGRhdGEtdGVybT1cInZvbGF0aWxlX2Fub21hbHlcIj5yYXJlIHZvbGF0aWxlIGdhc2VzPC9zcGFuPiBpbiB0aGlzIGJpbmFyeSBwYWlyXHUyMDE5cyBjbG91ZHMhIExvZ2dpbmcgcmFyZSBnYXNlcyBlYXJucyBib251cyBSZXNlYXJjaCBEYXRhIGFuZCBoZWxwcyBhc3Ryb25vbWVycyB1bmRlcnN0YW5kIHdlYXRoZXIgb24gcm9ndWUgd29ybGRzLmAsXG4gIH0sXG4gIHB1Ymxpc2hfcmVhZHk6IHtcbiAgICB0aXRsZTogJ1JlYWR5IHRvIFB1Ymxpc2ggJiBVcGdyYWRlIScsXG4gICAgaHRtbDogYFlvdSBoYXZlIGNvbGxlY3RlZCBlbm91Z2ggUmVzZWFyY2ggRGF0YSB0byB1bmxvY2sgYSBuZXcgYXN0cm9ub21pY2FsIGluc3RydW1lbnQgb3IgcHVibGlzaCBhIHBhcGVyIGluIDxzdHJvbmc+TGFiICZhbXA7IFNlY3RvcnM8L3N0cm9uZz4hIFJlYWwgYXN0cm9ub21lcnMgcHVibGlzaCBmaW5kaW5ncyB0byBlYXJuIHRlbGVzY29wZSB0aW1lIGluIGRlZXBlciBwYXJ0cyBvZiB0aGUgPHNwYW4gY2xhc3M9XCJ2b2NhYi10ZXJtXCIgZGF0YS10ZXJtPVwic3RlbGxhcl9udXJzZXJ5XCI+T3Jpb24gTmVidWxhPC9zcGFuPi5gLFxuICB9LFxuICBpbnN0cnVtZW50X2ZpbHRlcjoge1xuICAgIHRpdGxlOiAnU3BlY3Ryb3Njb3BpYyBGaWx0ZXJzIE9ubGluZScsXG4gICAgaHRtbDogYFlvdXIgbmV3IDxzdHJvbmc+U3BlY3Ryb3Njb3BpYyBGaWx0ZXJzPC9zdHJvbmc+IGlzb2xhdGUgY2xlYW4gaW5mcmFyZWQgYmFuZHMsIHNsYXNoaW5nIGR1c3Qgc3RhdGljIHBlbmFsdGllcyBieSA2MCUgYW5kIHJlY292ZXJpbmcgc2lnbmFsIGxvY2sgMi41XHUwMEQ3IGZhc3Rlci4gVG9nZ2xlIHRoZW0gYW55dGltZSBmcm9tIHRoZSB0b3AgYmFyIWAsXG4gIH0sXG4gIGluc3RydW1lbnRfaGVhdG1hcDoge1xuICAgIHRpdGxlOiAnU3RlbGxhciBOdXJzZXJ5IEhlYXQgTWFwIE9ubGluZScsXG4gICAgaHRtbDogYEFjdGl2YXRlIHRoZSA8c3Ryb25nPkhlYXQgTWFwPC9zdHJvbmc+IGJ1dHRvbiBpbiB0aGUgdG9wIGJhciB0byByZXZlYWwgZmFpbnQgdGhlcm1hbCBoYWxvcyBhcm91bmQgY29vbCwgaGlkZGVuIDxzcGFuIGNsYXNzPVwidm9jYWItdGVybVwiIGRhdGEtdGVybT1cImJpbmFyeV9yb2d1ZVwiPmJpbmFyeSByb2d1ZSB3b3JsZHM8L3NwYW4+IHRoYXQgYXJlIG90aGVyd2lzZSBuZWFybHkgaW52aXNpYmxlIHVudGlsIHlvdSBmbHkgcmlnaHQgdXAgdG8gdGhlbS5gLFxuICB9LFxuICBpbnN0cnVtZW50X3RyYWNlcjoge1xuICAgIHRpdGxlOiAnT3JiaXRhbCBUcmFqZWN0b3J5IFRyYWNlcnMgT25saW5lJyxcbiAgICBodG1sOiBgV2l0aCA8c3Ryb25nPlRyYWplY3Rvcmllczwvc3Ryb25nPiB0b2dnbGVkIG9uLCB5b3VyIHJhZGFyIHByb2plY3RzIGVhY2ggcGFpclx1MjAxOXMgb3JiaXRhbCBwYXRoXHUyMDE0bWFraW5nIGl0IGVhc3kgdG8gc3BvdCBjYWxtIHdpZGUgY2lyY2xlcyAoPHNwYW4gY2xhc3M9XCJ2b2NhYi10ZXJtXCIgZGF0YS10ZXJtPVwiY2xvdWRfZnJhZ21lbnRhdGlvblwiPkNsb3VkIEZyYWdtZW50YXRpb248L3NwYW4+KSB2ZXJzdXMgdGlnaHQgc3RyZXRjaGVkIG92YWxzICg8c3BhbiBjbGFzcz1cInZvY2FiLXRlcm1cIiBkYXRhLXRlcm09XCJwbGFuZXRhcnlfc2NhdHRlcmluZ1wiPlBsYW5ldGFyeSBTY2F0dGVyaW5nPC9zcGFuPilcdTIwMTRhbmQgZ3JhbnRzICsyNSUgYm9udXMgUmVzZWFyY2ggRGF0YSFgLFxuICB9LFxufTtcblxuZXhwb3J0IGludGVyZmFjZSBUdXRvcmlhbFN0ZXBEZWYge1xuICBzdGVwOiBudW1iZXI7XG4gIGxhYmVsOiBzdHJpbmc7XG4gIGRlc2t0b3BIdG1sOiBzdHJpbmc7XG4gIHRvdWNoSHRtbDogc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcERlZltdID0gW1xuICB7XG4gICAgc3RlcDogMCxcbiAgICBsYWJlbDogJ1R1dG9yaWFsIDEgb2YgNCBcdTIwMTQgU3RlZXIgdGhlIFByb2JlJyxcbiAgICBkZXNrdG9wSHRtbDpcbiAgICAgICdVc2UgPHN0cm9uZz5XQVNEIC8gQXJyb3cgS2V5czwvc3Ryb25nPiBvciA8c3Ryb25nPmRyYWcgb24gdGhlIHJhZGFyPC9zdHJvbmc+IHRvIHBpbG90IHlvdXIgPHNwYW4gY2xhc3M9XCJ2b2NhYi10ZXJtXCIgZGF0YS10ZXJtPVwiaW5mcmFyZWRcIj5pbmZyYXJlZDwvc3Bhbj4gc3VydmV5IHByb2JlIHRvd2FyZCBhIGdsb3dpbmcgYmluYXJ5IHBhaXIuJyxcbiAgICB0b3VjaEh0bWw6XG4gICAgICAnPHN0cm9uZz5EcmFnIGFueXdoZXJlIG9uIHRoZSByYWRhcjwvc3Ryb25nPiB0byBwaWxvdCB5b3VyIDxzcGFuIGNsYXNzPVwidm9jYWItdGVybVwiIGRhdGEtdGVybT1cImluZnJhcmVkXCI+aW5mcmFyZWQ8L3NwYW4+IHN1cnZleSBwcm9iZSB0b3dhcmQgYSBnbG93aW5nIGJpbmFyeSBwYWlyLicsXG4gIH0sXG4gIHtcbiAgICBzdGVwOiAxLFxuICAgIGxhYmVsOiAnVHV0b3JpYWwgMiBvZiA0IFx1MjAxNCBBcHByb2FjaCBhIEJpbmFyeSBTaWduYXR1cmUnLFxuICAgIGRlc2t0b3BIdG1sOlxuICAgICAgJ0ZseSBjbG9zZSB0byBhIHB1bHNpbmcgcm9zZS1nb2xkIDxzcGFuIGNsYXNzPVwidm9jYWItdGVybVwiIGRhdGEtdGVybT1cImJpbmFyeV9yb2d1ZVwiPmJpbmFyeSByb2d1ZSB3b3JsZDwvc3Bhbj4gcmluZyB3aGlsZSBzdGVlcmluZyBjbGVhciBvZiBkYXJrIGRyaWZ0aW5nIGR1c3QgY2xvdWRzLicsXG4gICAgdG91Y2hIdG1sOlxuICAgICAgJ0ZseSBjbG9zZSB0byBhIHB1bHNpbmcgcm9zZS1nb2xkIDxzcGFuIGNsYXNzPVwidm9jYWItdGVybVwiIGRhdGEtdGVybT1cImJpbmFyeV9yb2d1ZVwiPmJpbmFyeSByb2d1ZSB3b3JsZDwvc3Bhbj4gcmluZyB3aGlsZSBzdGVlcmluZyBjbGVhciBvZiBkYXJrIGRyaWZ0aW5nIGR1c3QgY2xvdWRzLicsXG4gIH0sXG4gIHtcbiAgICBzdGVwOiAyLFxuICAgIGxhYmVsOiAnVHV0b3JpYWwgMyBvZiA0IFx1MjAxNCBDYWxpYnJhdGUgV2F2ZWxlbmd0aCBSZWNlaXZlcicsXG4gICAgZGVza3RvcEh0bWw6XG4gICAgICAnQWRqdXN0IHRoZSA8c3Ryb25nPldhdmVsZW5ndGggU2xpZGVyPC9zdHJvbmc+IChvciBwcmVzcyA8c3Ryb25nPlEgLyBFPC9zdHJvbmc+KSB1bnRpbCB5b3VyIGdvbGRlbiB3YXZlIG1hdGNoZXMgdGhlIGN5YW4gdGFyZ2V0IHdhdmUgYW5kIDxzdHJvbmc+U2lnbmFsIExvY2s8L3N0cm9uZz4gcmVhY2hlcyAxMDAlLicsXG4gICAgdG91Y2hIdG1sOlxuICAgICAgJ1NsaWRlIHRoZSA8c3Ryb25nPldhdmVsZW5ndGggVHVuZXI8L3N0cm9uZz4gKG9yIHRhcCA8c3Ryb25nPlx1MjIxMiAvICs8L3N0cm9uZz4pIHVudGlsIHlvdXIgZ29sZGVuIHdhdmUgbWF0Y2hlcyB0aGUgY3lhbiB0YXJnZXQgd2F2ZSBhbmQgPHN0cm9uZz5TaWduYWwgTG9jazwvc3Ryb25nPiBoaXRzIDEwMCUuJyxcbiAgfSxcbiAge1xuICAgIHN0ZXA6IDMsXG4gICAgbGFiZWw6ICdUdXRvcmlhbCA0IG9mIDQgXHUyMDE0IENsYXNzaWZ5IHRoZSBPcmlnaW4nLFxuICAgIGRlc2t0b3BIdG1sOlxuICAgICAgJ0luc3BlY3QgdGhlIDxzcGFuIGNsYXNzPVwidm9jYWItdGVybVwiIGRhdGEtdGVybT1cIm1hc3NfcmF0aW9cIj5NYXNzIFJhdGlvPC9zcGFuPiwgPHNwYW4gY2xhc3M9XCJ2b2NhYi10ZXJtXCIgZGF0YS10ZXJtPVwiYmluYXJ5X3NlcGFyYXRpb25cIj5TZXBhcmF0aW9uPC9zcGFuPiwgYW5kIDxzcGFuIGNsYXNzPVwidm9jYWItdGVybVwiIGRhdGEtdGVybT1cInNwZWN0cm9zY29weVwiPlNwZWN0cm9zY29weTwvc3Bhbj4gY2hhcnQsIHRoZW4gcGljayA8c3Ryb25nPkNsb3VkIEZyYWdtZW50YXRpb248L3N0cm9uZz4gb3IgPHN0cm9uZz5QbGFuZXRhcnkgU2NhdHRlcmluZzwvc3Ryb25nPiEnLFxuICAgIHRvdWNoSHRtbDpcbiAgICAgICdUYXAgYW55IHRlYWwgdGVybSBmb3IgYSBmcmllbmRseSBkZWZpbml0aW9uLCB0aGVuIGNvbXBhcmUgdGhlIG1ldHJpY3MgYW5kIGNob29zZSA8c3Ryb25nPkNsb3VkIEZyYWdtZW50YXRpb248L3N0cm9uZz4gb3IgPHN0cm9uZz5QbGFuZXRhcnkgU2NhdHRlcmluZzwvc3Ryb25nPiEnLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCSU5BUllfUEFJUlMsIFNFQ1RPUlMgfSBmcm9tICcuLi9kYXRhL2FzdHJvbm9teURhdGEnO1xuaW1wb3J0IHR5cGUgeyBBdWRpb1N5c3RlbSB9IGZyb20gJy4uL3N5c3RlbXMvYXVkaW8nO1xuaW1wb3J0IHsgZ2FtZUV2ZW50cyB9IGZyb20gJy4uL3N5c3RlbXMvZXZlbnRzJztcbmltcG9ydCB0eXBlIHsgQmluYXJ5UGFpckRhdGEsIFNhdmVTdGF0ZSwgU2VjdG9yQ29uZmlnLCBTZWN0b3JJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIFBhaXJFbnRpdHkge1xuICBkYXRhOiBCaW5hcnlQYWlyRGF0YTtcbiAgY3g6IG51bWJlcjtcbiAgY3k6IG51bWJlcjtcbiAgYW5nbGU6IG51bWJlcjtcbiAgb3JiaXRTcGVlZDogbnVtYmVyO1xuICBwbGFuZXRBOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHBsYW5ldEI6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHVsc2VQaGFzZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRHVzdEVudGl0eSB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICByb3RTcGVlZDogbnVtYmVyO1xuICBoaXRSYWRpdXM6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFN0YXJEb3Qge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBwYXJhbGxheDogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgUmFkYXJTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmdUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgc3RhckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBncmlkR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG92ZXJsYXlHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcHJvYmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG5cbiAgcHJpdmF0ZSBwYWlyczogUGFpckVudGl0eVtdID0gW107XG4gIHByaXZhdGUgZHVzdENsb3VkczogRHVzdEVudGl0eVtdID0gW107XG4gIHByaXZhdGUgc3RhcnM6IFN0YXJEb3RbXSA9IFtdO1xuXG4gIHByaXZhdGUgd29ybGRXaWR0aCA9IDE0MDA7XG4gIHByaXZhdGUgd29ybGRIZWlnaHQgPSA5NjA7XG5cbiAgcHJpdmF0ZSBwcm9iZVZ4ID0gMDtcbiAgcHJpdmF0ZSBwcm9iZVZ5ID0gMDtcbiAgcHJpdmF0ZSBwcm9iZUFuZ2xlID0gLU1hdGguUEkgLyAyO1xuXG4gIHByaXZhdGUgY3Vyc29ycyE6IFBoYXNlci5UeXBlcy5JbnB1dC5LZXlib2FyZC5DdXJzb3JLZXlzO1xuICBwcml2YXRlIGtleXMhOiB7XG4gICAgVzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBBOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFM6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgRDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBROiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIEU6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIH07XG5cbiAgcHJpdmF0ZSBwb2ludGVyQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgcG9pbnRlcldvcmxkWCA9IDA7XG4gIHByaXZhdGUgcG9pbnRlcldvcmxkWSA9IDA7XG5cbiAgcHJpdmF0ZSBpc1BsYXlpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBpc1BhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuICBwcml2YXRlIG1vdmVkRGlzdGFuY2UgPSAwO1xuXG4gIHByaXZhdGUgcmVjZWl2ZXJXYXZlbGVuZ3RoID0gMi41O1xuICBwcml2YXRlIGFjdGl2ZVRhcmdldDogUGFpckVudGl0eSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxvY2tQcm9ncmVzcyA9IDA7XG4gIHByaXZhdGUgaW5EdXN0ID0gZmFsc2U7XG4gIHByaXZhdGUgZHVzdFNvdW5kQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIGxhc3RIdWRFbWl0ID0gMDtcblxuICBwcml2YXRlIGdldFNhdmUhOiAoKSA9PiBTYXZlU3RhdGU7XG4gIHByaXZhdGUgYXVkaW8hOiBBdWRpb1N5c3RlbTtcblxuICBwcml2YXRlIG9uUmVzaXplQm91bmQ/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdSYWRhclNjZW5lJyB9KTtcbiAgfVxuXG4gIGNvbmZpZ3VyZShnZXRTYXZlOiAoKSA9PiBTYXZlU3RhdGUsIGF1ZGlvOiBBdWRpb1N5c3RlbSk6IHZvaWQge1xuICAgIHRoaXMuZ2V0U2F2ZSA9IGdldFNhdmU7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCduZWJ1bGFfYmcnKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCduZWJ1bGFfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL29yaW9uX25lYnVsYV9iZy5wbmcnKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygncHJvYmUnKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCdwcm9iZScsICdhc3NldHMvc3ByaXRlcy9wcm9iZV9yZXRpY2xlLnBuZycpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCd3b3JsZF93YXJtJykpIHtcbiAgICAgIHRoaXMubG9hZC5pbWFnZSgnd29ybGRfd2FybScsICdhc3NldHMvc3ByaXRlcy9yb2d1ZV93b3JsZF93YXJtLnBuZycpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCd3b3JsZF9jb29sJykpIHtcbiAgICAgIHRoaXMubG9hZC5pbWFnZSgnd29ybGRfY29vbCcsICdhc3NldHMvc3ByaXRlcy9yb2d1ZV93b3JsZF9jb29sLnBuZycpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdkdXN0JykpIHtcbiAgICAgIHRoaXMubG9hZC5pbWFnZSgnZHVzdCcsICdhc3NldHMvc3ByaXRlcy9kdXN0X2Nsb3VkLnBuZycpO1xuICAgIH1cbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmlzUGxheWluZyA9IGZhbHNlO1xuICAgIHRoaXMuaXNQYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuICAgIHRoaXMubW92ZWREaXN0YW5jZSA9IDA7XG4gICAgdGhpcy5sb2NrUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuYWN0aXZlVGFyZ2V0ID0gbnVsbDtcbiAgICB0aGlzLmluRHVzdCA9IGZhbHNlO1xuICAgIHRoaXMucG9pbnRlckFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMucG9pbnRlcldvcmxkWCA9IDA7XG4gICAgdGhpcy5wb2ludGVyV29ybGRZID0gMDtcbiAgICB0aGlzLnBhaXJzID0gW107XG4gICAgdGhpcy5kdXN0Q2xvdWRzID0gW107XG5cbiAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcbiAgICBjYW0uc2V0Qm91bmRzKDAsIDAsIHRoaXMud29ybGRXaWR0aCwgdGhpcy53b3JsZEhlaWdodCk7XG4gICAgY2FtLnNldEJhY2tncm91bmRDb2xvcignIzE0MDkxOScpO1xuXG4gICAgLy8gU2VhbWxlc3MgcmVwZWF0aW5nIE9yaW9uIE5lYnVsYSBUaWxlU3ByaXRlXG4gICAgdGhpcy5iZ1RpbGUgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoMCwgMCwgdGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQsICduZWJ1bGFfYmcnKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldFNjcm9sbEZhY3RvcigwKVxuICAgICAgLnNldERlcHRoKDApO1xuXG4gICAgLy8gU3VidGxlIHBhcmFsbGF4IHN0YXJzICYgcmFkYXIgZ3JpZGxpbmVzXG4gICAgdGhpcy5zdGFyR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXRTY3JvbGxGYWN0b3IoMCkuc2V0RGVwdGgoMSk7XG4gICAgdGhpcy5ncmlkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLm92ZXJsYXlHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuXG4gICAgdGhpcy5pbml0U3RhcnMoKTtcblxuICAgIC8vIEluZnJhcmVkIHN1cnZleSBwcm9iZVxuICAgIHRoaXMucHJvYmUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHRoaXMud29ybGRXaWR0aCAqIDAuNSwgdGhpcy53b3JsZEhlaWdodCAqIDAuNSwgJ3Byb2JlJylcbiAgICAgIC5zZXRTY2FsZSgwLjI3KVxuICAgICAgLnNldERlcHRoKDgpO1xuXG4gICAgY2FtLnN0YXJ0Rm9sbG93KHRoaXMucHJvYmUsIHRydWUsIDAuMSwgMC4xKTtcblxuICAgIC8vIEtleWJvYXJkIGlucHV0XG4gICAgaWYgKHRoaXMuaW5wdXQua2V5Ym9hcmQpIHtcbiAgICAgIHRoaXMuY3Vyc29ycyA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuY3JlYXRlQ3Vyc29yS2V5cygpO1xuICAgICAgdGhpcy5rZXlzID0ge1xuICAgICAgICBXOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVyksXG4gICAgICAgIEE6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5BKSxcbiAgICAgICAgUzogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlMpLFxuICAgICAgICBEOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRCksXG4gICAgICAgIFE6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5RKSxcbiAgICAgICAgRTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkUpLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICAvLyBEaXJlY3QgbW91c2UgLyB0b3VjaCBkcmFnIHN0ZWVyaW5nIG9uIHJhZGFyXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5pc1BsYXlpbmcgfHwgdGhpcy5pc1BhdXNlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5wb2ludGVyQWN0aXZlID0gdHJ1ZTtcbiAgICAgIGNvbnN0IHdwID0gY2FtLmdldFdvcmxkUG9pbnQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgdGhpcy5wb2ludGVyV29ybGRYID0gd3AueDtcbiAgICAgIHRoaXMucG9pbnRlcldvcmxkWSA9IHdwLnk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLnBvaW50ZXJBY3RpdmUgfHwgIXRoaXMuaXNQbGF5aW5nIHx8IHRoaXMuaXNQYXVzZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IHdwID0gY2FtLmdldFdvcmxkUG9pbnQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgdGhpcy5wb2ludGVyV29ybGRYID0gd3AueDtcbiAgICAgIHRoaXMucG9pbnRlcldvcmxkWSA9IHdwLnk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLnBvaW50ZXJBY3RpdmUgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cG91dHNpZGUnLCAoKSA9PiB7XG4gICAgICB0aGlzLnBvaW50ZXJBY3RpdmUgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIC8vIFJlc3BvbnNpdmUgbGF5b3V0IGhhbmRsZXJcbiAgICB0aGlzLm9uUmVzaXplQm91bmQgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlUmVzaXplKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICB0aGlzLmhhbmRsZVJlc2l6ZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICAvLyBMb2FkIGN1cnJlbnQgc2VjdG9yIGVudGl0aWVzXG4gICAgY29uc3QgaW5pdGlhbFNlY3RvciA9IHRoaXMuZ2V0U2F2ZSA/IHRoaXMuZ2V0U2F2ZSgpLmN1cnJlbnRTZWN0b3IgOiAndHJhcGV6aXVtX2NvcmUnO1xuICAgIHRoaXMubG9hZFNlY3Rvcihpbml0aWFsU2VjdG9yKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMub25SZXNpemVCb3VuZCkge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICAgIH1cbiAgICAgIHRoaXMucG9pbnRlckFjdGl2ZSA9IGZhbHNlO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0U3RhcnMoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFycyA9IFtdO1xuICAgIGxldCBzZWVkID0gMTMzNztcbiAgICBjb25zdCByYW5kID0gKCkgPT4ge1xuICAgICAgc2VlZCA9IChzZWVkICogMTY4MDcpICUgMjE0NzQ4MzY0NztcbiAgICAgIHJldHVybiAoc2VlZCAtIDEpIC8gMjE0NzQ4MzY0NjtcbiAgICB9O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgODU7IGkrKykge1xuICAgICAgdGhpcy5zdGFycy5wdXNoKHtcbiAgICAgICAgeDogcmFuZCgpICogMTYwMCxcbiAgICAgICAgeTogcmFuZCgpICogMTAwMCxcbiAgICAgICAgcjogMC45ICsgcmFuZCgpICogMS45LFxuICAgICAgICBhbHBoYTogMC4zNSArIHJhbmQoKSAqIDAuNTUsXG4gICAgICAgIHBoYXNlOiByYW5kKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgcGFyYWxsYXg6IDAuMTUgKyByYW5kKCkgKiAwLjI1LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmdUaWxlKSByZXR1cm47XG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgY29uc3QgbWluRGltID0gTWF0aC5taW4od2lkdGgsIGhlaWdodCk7XG4gICAgY29uc3Qgem9vbSA9IG1pbkRpbSA8IDUyMCA/IDAuNzggOiBtaW5EaW0gPCA3MjAgPyAwLjkgOiAxLjA7XG4gICAgY2FtLnNldFpvb20oem9vbSk7XG4gICAgdGhpcy5iZ1RpbGVcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0UG9zaXRpb24od2lkdGggKiAwLjUsIGhlaWdodCAqIDAuNSlcbiAgICAgIC5zZXRTaXplKE1hdGguY2VpbCh3aWR0aCAvIHpvb20pICsgOCwgTWF0aC5jZWlsKGhlaWdodCAvIHpvb20pICsgOCk7XG4gIH1cblxuICBzZXRQbGF5aW5nKHBsYXlpbmc6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmlzUGxheWluZyA9IHBsYXlpbmc7XG4gICAgaWYgKCFwbGF5aW5nKSB7XG4gICAgICB0aGlzLnBvaW50ZXJBY3RpdmUgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICBzZXRQYXVzZWQocGF1c2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5pc1BhdXNlZCA9IHBhdXNlZDtcbiAgICBpZiAocGF1c2VkKSB7XG4gICAgICB0aGlzLnBvaW50ZXJBY3RpdmUgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICBzZXRSZWNlaXZlcldhdmVsZW5ndGgodmFsOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnJlY2VpdmVyV2F2ZWxlbmd0aCA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgucm91bmQodmFsICogMTAwKSAvIDEwMCwgMS4wLCA1LjApO1xuICB9XG5cbiAgZ2V0UmVjZWl2ZXJXYXZlbGVuZ3RoKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMucmVjZWl2ZXJXYXZlbGVuZ3RoO1xuICB9XG5cbiAgZ2V0UHJvYmVQb3NpdGlvbigpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIHJldHVybiB7XG4gICAgICB4OiB0aGlzLnByb2JlID8gTWF0aC5yb3VuZCh0aGlzLnByb2JlLngpIDogMCxcbiAgICAgIHk6IHRoaXMucHJvYmUgPyBNYXRoLnJvdW5kKHRoaXMucHJvYmUueSkgOiAwLFxuICAgIH07XG4gIH1cblxuICBpc0luRHVzdCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5pbkR1c3Q7XG4gIH1cblxuICBsb2FkU2VjdG9yKHNlY3RvcklkOiBTZWN0b3JJZCk6IHZvaWQge1xuICAgIC8vIENsZWFuIHVwIHByZXZpb3VzIHNlY3RvciBlbnRpdGllc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhaXJzKSB7XG4gICAgICBwLnBsYW5ldEEuZGVzdHJveSgpO1xuICAgICAgcC5wbGFuZXRCLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZHVzdENsb3Vkcykge1xuICAgICAgZC5zcHJpdGUuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLnBhaXJzID0gW107XG4gICAgdGhpcy5kdXN0Q2xvdWRzID0gW107XG4gICAgdGhpcy5hY3RpdmVUYXJnZXQgPSBudWxsO1xuICAgIHRoaXMubG9ja1Byb2dyZXNzID0gMDtcbiAgICB0aGlzLmluRHVzdCA9IGZhbHNlO1xuXG4gICAgY29uc3Qgc2VjdG9yQ2ZnOiBTZWN0b3JDb25maWcgPVxuICAgICAgU0VDVE9SUy5maW5kKChzKSA9PiBzLmlkID09PSBzZWN0b3JJZCkgPz8gU0VDVE9SU1swXTtcblxuICAgIGlmICh0aGlzLmJnVGlsZSkge1xuICAgICAgdGhpcy5iZ1RpbGUuc2V0VGludChzZWN0b3JDZmcudGludEhleCk7XG4gICAgfVxuXG4gICAgLy8gQ2VudGVyIHByb2JlIGNsZWFubHkgaW4gdGhlIHNlY3RvclxuICAgIGlmICh0aGlzLnByb2JlKSB7XG4gICAgICB0aGlzLnByb2JlLnNldFBvc2l0aW9uKHRoaXMud29ybGRXaWR0aCAqIDAuNSwgdGhpcy53b3JsZEhlaWdodCAqIDAuNSk7XG4gICAgICB0aGlzLnByb2JlVnggPSAwO1xuICAgICAgdGhpcy5wcm9iZVZ5ID0gMDtcbiAgICB9XG5cbiAgICAvLyBTcGF3biBiaW5hcnkgcGFpcnMgZm9yIHRoaXMgc2VjdG9yXG4gICAgY29uc3Qgc2VjdG9yUGFpcnMgPSBCSU5BUllfUEFJUlMuZmlsdGVyKChwKSA9PiBwLnNlY3RvcklkID09PSBzZWN0b3JJZCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzZWN0b3JQYWlycy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgZGF0YSA9IHNlY3RvclBhaXJzW2ldO1xuICAgICAgY29uc3QgY3ggPSBkYXRhLm54ICogdGhpcy53b3JsZFdpZHRoO1xuICAgICAgY29uc3QgY3kgPSBkYXRhLm55ICogdGhpcy53b3JsZEhlaWdodDtcbiAgICAgIGNvbnN0IHNjYWxlQSA9IFBoYXNlci5NYXRoLkNsYW1wKDAuMTIgKyBkYXRhLm1hc3NQcmltYXJ5TWogKiAwLjAxMiwgMC4xNCwgMC4yNCk7XG4gICAgICBjb25zdCBzY2FsZUIgPSBQaGFzZXIuTWF0aC5DbGFtcCgwLjExICsgZGF0YS5tYXNzU2Vjb25kYXJ5TWogKiAwLjAxMiwgMC4xMiwgMC4yMSk7XG5cbiAgICAgIGNvbnN0IHBsYW5ldEEgPSB0aGlzLmFkZC5pbWFnZShjeCwgY3ksICd3b3JsZF93YXJtJykuc2V0U2NhbGUoc2NhbGVBKS5zZXREZXB0aCg2KTtcbiAgICAgIGNvbnN0IHBsYW5ldEIgPSB0aGlzLmFkZC5pbWFnZShjeCwgY3ksICd3b3JsZF9jb29sJykuc2V0U2NhbGUoc2NhbGVCKS5zZXREZXB0aCg2KTtcblxuICAgICAgdGhpcy5wYWlycy5wdXNoKHtcbiAgICAgICAgZGF0YSxcbiAgICAgICAgY3gsXG4gICAgICAgIGN5LFxuICAgICAgICBhbmdsZTogaSAqIDEuNCxcbiAgICAgICAgb3JiaXRTcGVlZDogZGF0YS5vcmlnaW4gPT09ICdzY2F0dGVyaW5nJyA/IDAuODUgOiAwLjQyLFxuICAgICAgICBwbGFuZXRBLFxuICAgICAgICBwbGFuZXRCLFxuICAgICAgICBwdWxzZVBoYXNlOiBpICogMS4xLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gU3Bhd24gZHJpZnRpbmcgY29zbWljIGR1c3QgY2xvdWRzIChhd2F5IGZyb20gaW5pdGlhbCBwcm9iZSBjZW50ZXIpXG4gICAgbGV0IHNlZWQgPSBzZWN0b3JJZC5sZW5ndGggKiA5MTkgKyA0MTtcbiAgICBjb25zdCByYW5kID0gKCkgPT4ge1xuICAgICAgc2VlZCA9IChzZWVkICogMTY4MDcpICUgMjE0NzQ4MzY0NztcbiAgICAgIHJldHVybiAoc2VlZCAtIDEpIC8gMjE0NzQ4MzY0NjtcbiAgICB9O1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzZWN0b3JDZmcuZHVzdENvdW50OyBpKyspIHtcbiAgICAgIGxldCBkeCA9IDEyMCArIHJhbmQoKSAqICh0aGlzLndvcmxkV2lkdGggLSAyNDApO1xuICAgICAgbGV0IGR5ID0gMTIwICsgcmFuZCgpICogKHRoaXMud29ybGRIZWlnaHQgLSAyNDApO1xuICAgICAgLy8gS2VlcCBzdGFydGluZyBzcGF3biB6b25lIGNsZWFyXG4gICAgICBpZiAoUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihkeCwgZHksIHRoaXMud29ybGRXaWR0aCAqIDAuNSwgdGhpcy53b3JsZEhlaWdodCAqIDAuNSkgPCAxODApIHtcbiAgICAgICAgZHggPSBkeCA8IHRoaXMud29ybGRXaWR0aCAqIDAuNSA/IGR4IC0gMjEwIDogZHggKyAyMTA7XG4gICAgICB9XG4gICAgICBjb25zdCBzY2FsZSA9IDAuMjggKyByYW5kKCkgKiAwLjE4O1xuICAgICAgY29uc3QgYW5nbGUgPSByYW5kKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZWVkID0gc2VjdG9yQ2ZnLmR1c3RTcGVlZCAqICgwLjc1ICsgcmFuZCgpICogMC41KTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShkeCwgZHksICdkdXN0JylcbiAgICAgICAgLnNldFNjYWxlKHNjYWxlKVxuICAgICAgICAuc2V0QWxwaGEoMC44NilcbiAgICAgICAgLnNldERlcHRoKDcpO1xuXG4gICAgICAvLyBIaXQgcmFkaXVzIGRlcml2ZWQgZnJvbSBkdXN0X2Nsb3VkLnBuZyBib2R5IHBhcnQgKDIxNnB4IGluc2lkZSA1MTJweCBjYW52YXMpXG4gICAgICBjb25zdCBoaXRSYWRpdXMgPSAxMDQgKiBzY2FsZTtcblxuICAgICAgdGhpcy5kdXN0Q2xvdWRzLnB1c2goe1xuICAgICAgICBzcHJpdGUsXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICByb3RTcGVlZDogKHJhbmQoKSAtIDAuNSkgKiAwLjIyLFxuICAgICAgICBoaXRSYWRpdXMsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmRyYXdSYWRhckdyaWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1JhZGFyR3JpZCgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5ncmlkR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIFN1YnRsZSByb3NlLWdvbGQgY29vcmRpbmF0ZSBncmlkXG4gICAgY29uc3Qgc3RlcCA9IDEyMDtcbiAgICBnLmxpbmVTdHlsZSgxLCAweGY2Yzk3MCwgMC4xMSk7XG4gICAgZm9yIChsZXQgeCA9IDA7IHggPD0gdGhpcy53b3JsZFdpZHRoOyB4ICs9IHN0ZXApIHtcbiAgICAgIGcubGluZUJldHdlZW4oeCwgMCwgeCwgdGhpcy53b3JsZEhlaWdodCk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSAwOyB5IDw9IHRoaXMud29ybGRIZWlnaHQ7IHkgKz0gc3RlcCkge1xuICAgICAgZy5saW5lQmV0d2VlbigwLCB5LCB0aGlzLndvcmxkV2lkdGgsIHkpO1xuICAgIH1cblxuICAgIC8vIENvbmNlbnRyaWMgb2JzZXJ2YXRvcnkgcmFkYXIgcmFuZ2UgcmluZ3MgYXJvdW5kIHNlY3RvciBjZW50ZXJcbiAgICBjb25zdCBjeCA9IHRoaXMud29ybGRXaWR0aCAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHRoaXMud29ybGRIZWlnaHQgKiAwLjU7XG4gICAgZy5saW5lU3R5bGUoMS4yLCAweGYyNzRhOCwgMC4xNyk7XG4gICAgZm9yIChjb25zdCByYWRpdXMgb2YgWzE4MCwgMzQwLCA1MDBdKSB7XG4gICAgICBnLnN0cm9rZUNpcmNsZShjeCwgY3ksIHJhZGl1cyk7XG4gICAgfVxuXG4gICAgLy8gT3V0ZXIgc3VydmV5IGJvdW5kYXJ5IGZyYW1lXG4gICAgZy5saW5lU3R5bGUoMiwgMHhmNmM5NzAsIDAuMjgpO1xuICAgIGcuc3Ryb2tlUmVjdCgyNCwgMjQsIHRoaXMud29ybGRXaWR0aCAtIDQ4LCB0aGlzLndvcmxkSGVpZ2h0IC0gNDgpO1xuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICAvKiogRGV0ZXJtaW5pc3RpYyBzdGVwIHVzYWJsZSBieSBib3RoIHVwZGF0ZSgpIGFuZCB3aW5kb3cuZ2FtZS5zaW0oc2Vjb25kcykgKi9cbiAgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5wcm9iZSB8fCAhdGhpcy5iZ1RpbGUpIHJldHVybjtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG5cbiAgICAvLyBHZW50bGUgbmVidWxhIHBhcmFsbGF4IHNjcm9sbCBldmVuIG9uIHRpdGxlIHNjcmVlblxuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgIGlmICghdGhpcy5pc1BsYXlpbmcpIHtcbiAgICAgIHRoaXMuYmdUaWxlLnRpbGVQb3NpdGlvblggKz0gZHQgKiAxMDtcbiAgICAgIHRoaXMuYmdUaWxlLnRpbGVQb3NpdGlvblkgKz0gZHQgKiA0O1xuICAgICAgdGhpcy51cGRhdGVQYWlycyhkdCk7XG4gICAgICB0aGlzLnVwZGF0ZUR1c3QoZHQpO1xuICAgICAgdGhpcy5kcmF3U3RhcnMoY2FtKTtcbiAgICAgIHRoaXMuZHJhd092ZXJsYXlzKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuaXNQYXVzZWQpIHtcbiAgICAgIHRoaXMuZHJhd1N0YXJzKGNhbSk7XG4gICAgICB0aGlzLmRyYXdPdmVybGF5cygpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlUHJvYmVNb3ZlbWVudChkdCk7XG4gICAgdGhpcy51cGRhdGVQYWlycyhkdCk7XG4gICAgdGhpcy51cGRhdGVEdXN0KGR0KTtcbiAgICB0aGlzLnVwZGF0ZUNhbGlicmF0aW9uKGR0KTtcblxuICAgIC8vIFN5bmMgbmVidWxhIHBhcmFsbGF4IHdpdGggY2FtZXJhXG4gICAgdGhpcy5iZ1RpbGUudGlsZVBvc2l0aW9uWCA9IGNhbS5zY3JvbGxYICogMC40MiArIHRoaXMuZWxhcHNlZCAqIDM7XG4gICAgdGhpcy5iZ1RpbGUudGlsZVBvc2l0aW9uWSA9IGNhbS5zY3JvbGxZICogMC40MiArIHRoaXMuZWxhcHNlZCAqIDEuNTtcblxuICAgIHRoaXMuZHJhd1N0YXJzKGNhbSk7XG4gICAgdGhpcy5kcmF3T3ZlcmxheXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUHJvYmVNb3ZlbWVudChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgbGV0IGl4ID0gMDtcbiAgICBsZXQgaXkgPSAwO1xuXG4gICAgaWYgKHRoaXMuY3Vyc29ycykge1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycy5sZWZ0LmlzRG93biB8fCB0aGlzLmtleXM/LkEuaXNEb3duKSBpeCAtPSAxO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycy5yaWdodC5pc0Rvd24gfHwgdGhpcy5rZXlzPy5ELmlzRG93bikgaXggKz0gMTtcbiAgICAgIGlmICh0aGlzLmN1cnNvcnMudXAuaXNEb3duIHx8IHRoaXMua2V5cz8uVy5pc0Rvd24pIGl5IC09IDE7XG4gICAgICBpZiAodGhpcy5jdXJzb3JzLmRvd24uaXNEb3duIHx8IHRoaXMua2V5cz8uUy5pc0Rvd24pIGl5ICs9IDE7XG4gICAgfVxuXG4gICAgLy8gV2F2ZWxlbmd0aCBmaW5lLXR1bmUgdmlhIFEgLyBFXG4gICAgaWYgKHRoaXMua2V5cz8uUS5pc0Rvd24pIHtcbiAgICAgIHRoaXMuc2V0UmVjZWl2ZXJXYXZlbGVuZ3RoKHRoaXMucmVjZWl2ZXJXYXZlbGVuZ3RoIC0gZHQgKiAxLjM1KTtcbiAgICB9XG4gICAgaWYgKHRoaXMua2V5cz8uRS5pc0Rvd24pIHtcbiAgICAgIHRoaXMuc2V0UmVjZWl2ZXJXYXZlbGVuZ3RoKHRoaXMucmVjZWl2ZXJXYXZlbGVuZ3RoICsgZHQgKiAxLjM1KTtcbiAgICB9XG5cbiAgICAvLyBIYXJkd2FyZSBnYW1lcGFkIHN1cHBvcnRcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICBjb25zdCBwYWQgPSBwYWRzICYmIHBhZHNbMF07XG4gICAgaWYgKHBhZCkge1xuICAgICAgY29uc3QgYXggPSBwYWQuYXhlc1swXSA/PyAwO1xuICAgICAgY29uc3QgYXkgPSBwYWQuYXhlc1sxXSA/PyAwO1xuICAgICAgaWYgKE1hdGguYWJzKGF4KSA+IDAuMTgpIGl4ICs9IGF4O1xuICAgICAgaWYgKE1hdGguYWJzKGF5KSA+IDAuMTgpIGl5ICs9IGF5O1xuICAgICAgaWYgKHBhZC5idXR0b25zWzRdPy5wcmVzc2VkKSB7XG4gICAgICAgIHRoaXMuc2V0UmVjZWl2ZXJXYXZlbGVuZ3RoKHRoaXMucmVjZWl2ZXJXYXZlbGVuZ3RoIC0gZHQgKiAxLjM1KTtcbiAgICAgIH1cbiAgICAgIGlmIChwYWQuYnV0dG9uc1s1XT8ucHJlc3NlZCkge1xuICAgICAgICB0aGlzLnNldFJlY2VpdmVyV2F2ZWxlbmd0aCh0aGlzLnJlY2VpdmVyV2F2ZWxlbmd0aCArIGR0ICogMS4zNSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRGlyZWN0IHRvdWNoIC8gbW91c2UgcG9pbnRlciBzdGVlcmluZ1xuICAgIGlmICh0aGlzLnBvaW50ZXJBY3RpdmUgJiYgaXggPT09IDAgJiYgaXkgPT09IDApIHtcbiAgICAgIGNvbnN0IGR4ID0gdGhpcy5wb2ludGVyV29ybGRYIC0gdGhpcy5wcm9iZS54O1xuICAgICAgY29uc3QgZHkgPSB0aGlzLnBvaW50ZXJXb3JsZFkgLSB0aGlzLnByb2JlLnk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgaWYgKGRpc3QgPiAxNCkge1xuICAgICAgICBjb25zdCBzdHJlbmd0aCA9IE1hdGgubWluKDEsIGRpc3QgLyA5NSk7XG4gICAgICAgIGl4ID0gKGR4IC8gZGlzdCkgKiBzdHJlbmd0aDtcbiAgICAgICAgaXkgPSAoZHkgLyBkaXN0KSAqIHN0cmVuZ3RoO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IG1hZyA9IE1hdGguaHlwb3QoaXgsIGl5KTtcbiAgICBpZiAobWFnID4gMSkge1xuICAgICAgaXggLz0gbWFnO1xuICAgICAgaXkgLz0gbWFnO1xuICAgIH1cblxuICAgIGNvbnN0IGFjY2VsID0gNzYwO1xuICAgIGNvbnN0IG1heFNwZWVkID0gdGhpcy5pbkR1c3QgPyAxOTUgOiAyOTU7XG4gICAgdGhpcy5wcm9iZVZ4ICs9IGl4ICogYWNjZWwgKiBkdDtcbiAgICB0aGlzLnByb2JlVnkgKz0gaXkgKiBhY2NlbCAqIGR0O1xuXG4gICAgLy8gU21vb3RoIHNwYWNlIGRyYWdcbiAgICBjb25zdCBkYW1waW5nID0gTWF0aC5leHAoLTMuNCAqIGR0KTtcbiAgICB0aGlzLnByb2JlVnggKj0gZGFtcGluZztcbiAgICB0aGlzLnByb2JlVnkgKj0gZGFtcGluZztcblxuICAgIGNvbnN0IHNwZWVkID0gTWF0aC5oeXBvdCh0aGlzLnByb2JlVngsIHRoaXMucHJvYmVWeSk7XG4gICAgaWYgKHNwZWVkID4gbWF4U3BlZWQpIHtcbiAgICAgIHRoaXMucHJvYmVWeCA9ICh0aGlzLnByb2JlVnggLyBzcGVlZCkgKiBtYXhTcGVlZDtcbiAgICAgIHRoaXMucHJvYmVWeSA9ICh0aGlzLnByb2JlVnkgLyBzcGVlZCkgKiBtYXhTcGVlZDtcbiAgICB9XG5cbiAgICBjb25zdCBwcmV2WCA9IHRoaXMucHJvYmUueDtcbiAgICBjb25zdCBwcmV2WSA9IHRoaXMucHJvYmUueTtcblxuICAgIHRoaXMucHJvYmUueCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucHJvYmUueCArIHRoaXMucHJvYmVWeCAqIGR0LCA1MiwgdGhpcy53b3JsZFdpZHRoIC0gNTIpO1xuICAgIHRoaXMucHJvYmUueSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucHJvYmUueSArIHRoaXMucHJvYmVWeSAqIGR0LCA1MiwgdGhpcy53b3JsZEhlaWdodCAtIDUyKTtcblxuICAgIGNvbnN0IHN0ZXBEaXN0ID0gTWF0aC5oeXBvdCh0aGlzLnByb2JlLnggLSBwcmV2WCwgdGhpcy5wcm9iZS55IC0gcHJldlkpO1xuICAgIHRoaXMubW92ZWREaXN0YW5jZSArPSBzdGVwRGlzdDtcbiAgICBpZiAodGhpcy5tb3ZlZERpc3RhbmNlID4gOTApIHtcbiAgICAgIGdhbWVFdmVudHMuZW1pdCgndHV0b3JpYWw6YWR2YW5jZScsIDEpO1xuICAgIH1cblxuICAgIGlmIChzcGVlZCA+IDE4KSB7XG4gICAgICBjb25zdCB0YXJnZXRBbmdsZSA9IE1hdGguYXRhbjIodGhpcy5wcm9iZVZ5LCB0aGlzLnByb2JlVngpICsgTWF0aC5QSSAvIDI7XG4gICAgICB0aGlzLnByb2JlQW5nbGUgPSBQaGFzZXIuTWF0aC5BbmdsZS5Sb3RhdGVUbyh0aGlzLnByb2JlQW5nbGUsIHRhcmdldEFuZ2xlLCBkdCAqIDYuNSk7XG4gICAgICB0aGlzLnByb2JlLnNldFJvdGF0aW9uKHRoaXMucHJvYmVBbmdsZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQYWlycyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2F2ZSA9IHRoaXMuZ2V0U2F2ZSA/IHRoaXMuZ2V0U2F2ZSgpIDogbnVsbDtcbiAgICBjb25zdCBoZWF0TWFwT24gPSBCb29sZWFuKHNhdmU/LmFjdGl2ZUluc3RydW1lbnRzLmhlYXRfbWFwKTtcblxuICAgIGZvciAoY29uc3QgcGFpciBvZiB0aGlzLnBhaXJzKSB7XG4gICAgICBwYWlyLmFuZ2xlICs9IHBhaXIub3JiaXRTcGVlZCAqIGR0O1xuICAgICAgcGFpci5wdWxzZVBoYXNlICs9IGR0ICogMi4yO1xuXG4gICAgICBjb25zdCBlY2NGYWN0b3IgPSAxIC0gcGFpci5kYXRhLmVjY2VudHJpY2l0eSAqIDAuNDU7XG4gICAgICBjb25zdCByeCA9IHBhaXIuZGF0YS52aXN1YWxSYWRpdXM7XG4gICAgICBjb25zdCByeSA9IHBhaXIuZGF0YS52aXN1YWxSYWRpdXMgKiBlY2NGYWN0b3I7XG4gICAgICBjb25zdCBveCA9IE1hdGguY29zKHBhaXIuYW5nbGUpICogcng7XG4gICAgICBjb25zdCBveSA9IE1hdGguc2luKHBhaXIuYW5nbGUpICogcnk7XG5cbiAgICAgIHBhaXIucGxhbmV0QS5zZXRQb3NpdGlvbihwYWlyLmN4ICsgb3gsIHBhaXIuY3kgKyBveSk7XG4gICAgICBwYWlyLnBsYW5ldEIuc2V0UG9zaXRpb24ocGFpci5jeCAtIG94ICogMC45LCBwYWlyLmN5IC0gb3kgKiAwLjkpO1xuICAgICAgcGFpci5wbGFuZXRBLnJvdGF0aW9uICs9IGR0ICogMC4xODtcbiAgICAgIHBhaXIucGxhbmV0Qi5yb3RhdGlvbiAtPSBkdCAqIDAuMjI7XG5cbiAgICAgIC8vIEZhaW50IHRoZXJtYWwgcGFpcnMgYXJlIGRpbSB1bnRpbCBIZWF0IE1hcCBpcyBhY3RpdmUgb3IgcHJvYmUgaXMgY2xvc2VcbiAgICAgIGNvbnN0IGRpc3QgPSB0aGlzLnByb2JlXG4gICAgICAgID8gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih0aGlzLnByb2JlLngsIHRoaXMucHJvYmUueSwgcGFpci5jeCwgcGFpci5jeSlcbiAgICAgICAgOiA5OTk7XG4gICAgICBjb25zdCBhbmFseXplZCA9IEJvb2xlYW4oc2F2ZT8uYW5hbHl6ZWRQYWlySWRzLmluY2x1ZGVzKHBhaXIuZGF0YS5pZCkpO1xuXG4gICAgICBsZXQgYWxwaGEgPSAxLjA7XG4gICAgICBpZiAocGFpci5kYXRhLmlzRmFpbnRUaGVybWFsICYmICFhbmFseXplZCAmJiAhaGVhdE1hcE9uKSB7XG4gICAgICAgIGFscGhhID0gZGlzdCA8IDIxMCA/IFBoYXNlci5NYXRoLkNsYW1wKDEgLSAoZGlzdCAtIDkwKSAvIDE0MCwgMC4yLCAxKSA6IDAuMTY7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5pbkR1c3QgJiYgIXNhdmU/LmFjdGl2ZUluc3RydW1lbnRzLnNwZWN0cm9zY29waWNfZmlsdGVyICYmICFhbmFseXplZCkge1xuICAgICAgICBhbHBoYSAqPSAwLjUyO1xuICAgICAgfVxuXG4gICAgICBwYWlyLnBsYW5ldEEuc2V0QWxwaGEoYWxwaGEpO1xuICAgICAgcGFpci5wbGFuZXRCLnNldEFscGhhKGFscGhhKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUR1c3QoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGxldCB0b3VjaGluZ0R1c3QgPSBmYWxzZTtcbiAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy5kdXN0Q2xvdWRzKSB7XG4gICAgICBkLnNwcml0ZS54ICs9IGQudnggKiBkdDtcbiAgICAgIGQuc3ByaXRlLnkgKz0gZC52eSAqIGR0O1xuICAgICAgZC5zcHJpdGUucm90YXRpb24gKz0gZC5yb3RTcGVlZCAqIGR0O1xuXG4gICAgICBpZiAoZC5zcHJpdGUueCA8IC04MCkgZC5zcHJpdGUueCA9IHRoaXMud29ybGRXaWR0aCArIDgwO1xuICAgICAgaWYgKGQuc3ByaXRlLnggPiB0aGlzLndvcmxkV2lkdGggKyA4MCkgZC5zcHJpdGUueCA9IC04MDtcbiAgICAgIGlmIChkLnNwcml0ZS55IDwgLTgwKSBkLnNwcml0ZS55ID0gdGhpcy53b3JsZEhlaWdodCArIDgwO1xuICAgICAgaWYgKGQuc3ByaXRlLnkgPiB0aGlzLndvcmxkSGVpZ2h0ICsgODApIGQuc3ByaXRlLnkgPSAtODA7XG5cbiAgICAgIGlmICh0aGlzLnByb2JlKSB7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKFxuICAgICAgICAgIHRoaXMucHJvYmUueCxcbiAgICAgICAgICB0aGlzLnByb2JlLnksXG4gICAgICAgICAgZC5zcHJpdGUueCxcbiAgICAgICAgICBkLnNwcml0ZS55LFxuICAgICAgICApO1xuICAgICAgICBpZiAoZGlzdCA8IGQuaGl0UmFkaXVzICsgMjQpIHtcbiAgICAgICAgICB0b3VjaGluZ0R1c3QgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3Qgd2FzSW5EdXN0ID0gdGhpcy5pbkR1c3Q7XG4gICAgdGhpcy5pbkR1c3QgPSB0b3VjaGluZ0R1c3Q7XG4gICAgdGhpcy5kdXN0U291bmRDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuZHVzdFNvdW5kQ29vbGRvd24gLSBkdCk7XG5cbiAgICBpZiAodGhpcy5pbkR1c3QgJiYgIXdhc0luRHVzdCAmJiB0aGlzLmlzUGxheWluZykge1xuICAgICAgaWYgKHRoaXMuZHVzdFNvdW5kQ29vbGRvd24gPD0gMCkge1xuICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCdzdGF0aWMnLCB7IHZvbHVtZTogMC40NSB9KTtcbiAgICAgICAgdGhpcy5kdXN0U291bmRDb29sZG93biA9IDEuMjtcbiAgICAgIH1cbiAgICAgIGdhbWVFdmVudHMuZW1pdCgncG9wdXA6dHJpZ2dlcicsICdkdXN0X2Rpc3RvcnRpb24nKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNhbGlicmF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzYXZlID0gdGhpcy5nZXRTYXZlKCk7XG4gICAgY29uc3Qgc2NhblJhZGl1cyA9IDE1NTtcbiAgICBsZXQgbmVhcmVzdDogUGFpckVudGl0eSB8IG51bGwgPSBudWxsO1xuICAgIGxldCBiZXN0RGlzdCA9IHNjYW5SYWRpdXM7XG5cbiAgICBmb3IgKGNvbnN0IHBhaXIgb2YgdGhpcy5wYWlycykge1xuICAgICAgaWYgKHNhdmUuYW5hbHl6ZWRQYWlySWRzLmluY2x1ZGVzKHBhaXIuZGF0YS5pZCkpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy5wcm9iZS54LCB0aGlzLnByb2JlLnksIHBhaXIuY3gsIHBhaXIuY3kpO1xuICAgICAgaWYgKGRpc3QgPCBiZXN0RGlzdCkge1xuICAgICAgICBiZXN0RGlzdCA9IGRpc3Q7XG4gICAgICAgIG5lYXJlc3QgPSBwYWlyO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChuZWFyZXN0ICE9PSB0aGlzLmFjdGl2ZVRhcmdldCkge1xuICAgICAgdGhpcy5hY3RpdmVUYXJnZXQgPSBuZWFyZXN0O1xuICAgICAgdGhpcy5sb2NrUHJvZ3Jlc3MgPSAwO1xuICAgICAgaWYgKG5lYXJlc3QpIHtcbiAgICAgICAgdGhpcy5hdWRpbz8ucGxheVNmeCgncGluZycsIHsgdm9sdW1lOiAwLjUgfSk7XG4gICAgICAgIGdhbWVFdmVudHMuZW1pdCgndHV0b3JpYWw6YWR2YW5jZScsIDIpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGxldCBhbGlnbm1lbnRRdWFsaXR5ID0gMDtcbiAgICBpZiAodGhpcy5hY3RpdmVUYXJnZXQpIHtcbiAgICAgIGNvbnN0IGRpZmYgPSBNYXRoLmFicyh0aGlzLnJlY2VpdmVyV2F2ZWxlbmd0aCAtIHRoaXMuYWN0aXZlVGFyZ2V0LmRhdGEudGFyZ2V0V2F2ZWxlbmd0aCk7XG4gICAgICBjb25zdCB0b2xlcmFuY2UgPSAwLjI4O1xuICAgICAgYWxpZ25tZW50UXVhbGl0eSA9IFBoYXNlci5NYXRoLkNsYW1wKDEgLSBkaWZmIC8gMC43NSwgMCwgMSk7XG5cbiAgICAgIGNvbnN0IGZpbHRlckFjdGl2ZSA9IEJvb2xlYW4oc2F2ZS5hY3RpdmVJbnN0cnVtZW50cy5zcGVjdHJvc2NvcGljX2ZpbHRlcik7XG4gICAgICBpZiAoZGlmZiA8PSB0b2xlcmFuY2UpIHtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSAwLjQ2O1xuICAgICAgICBjb25zdCBkdXN0UGVuYWx0eSA9IHRoaXMuaW5EdXN0ID8gKGZpbHRlckFjdGl2ZSA/IDAuNzUgOiAwLjI0KSA6IDEuMDtcbiAgICAgICAgY29uc3QgZmlsdGVyQm9vc3QgPSBmaWx0ZXJBY3RpdmUgPyAxLjI1IDogMS4wO1xuICAgICAgICB0aGlzLmxvY2tQcm9ncmVzcyA9IE1hdGgubWluKDEsIHRoaXMubG9ja1Byb2dyZXNzICsgYmFzZVJhdGUgKiBkdXN0UGVuYWx0eSAqIGZpbHRlckJvb3N0ICogZHQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgZGVjYXkgPSB0aGlzLmluRHVzdCAmJiAhZmlsdGVyQWN0aXZlID8gMC4zOCA6IDAuMTQ7XG4gICAgICAgIHRoaXMubG9ja1Byb2dyZXNzID0gTWF0aC5tYXgoMCwgdGhpcy5sb2NrUHJvZ3Jlc3MgLSBkZWNheSAqIGR0KTtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMubG9ja1Byb2dyZXNzID49IDEpIHtcbiAgICAgICAgY29uc3QgbG9ja2VkUGFpciA9IHRoaXMuYWN0aXZlVGFyZ2V0LmRhdGE7XG4gICAgICAgIHRoaXMubG9ja1Byb2dyZXNzID0gMDtcbiAgICAgICAgdGhpcy5hY3RpdmVUYXJnZXQgPSBudWxsO1xuICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCdsb2NrJywgeyB2b2x1bWU6IDAuNjUgfSk7XG4gICAgICAgIGdhbWVFdmVudHMuZW1pdCgndHV0b3JpYWw6YWR2YW5jZScsIDMpO1xuICAgICAgICBnYW1lRXZlbnRzLmVtaXQoJ3BhaXI6bG9ja2VkJywgbG9ja2VkUGFpcik7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubG9ja1Byb2dyZXNzID0gMDtcbiAgICB9XG5cbiAgICAvLyBUaHJvdHRsZSBVSSBzeW5jIHRvIH4yNCBIeiBmb3IgY3Jpc3AsIGxvdy1vdmVyaGVhZCBET00gdXBkYXRlc1xuICAgIHRoaXMubGFzdEh1ZEVtaXQgKz0gZHQ7XG4gICAgaWYgKHRoaXMubGFzdEh1ZEVtaXQgPj0gMC4wNCkge1xuICAgICAgdGhpcy5sYXN0SHVkRW1pdCA9IDA7XG4gICAgICBnYW1lRXZlbnRzLmVtaXQoJ2NhbGlicmF0aW9uOnVwZGF0ZScsIHtcbiAgICAgICAgcGFpcjogdGhpcy5hY3RpdmVUYXJnZXQgPyB0aGlzLmFjdGl2ZVRhcmdldC5kYXRhIDogbnVsbCxcbiAgICAgICAgcmVjZWl2ZXJXYXZlbGVuZ3RoOiB0aGlzLnJlY2VpdmVyV2F2ZWxlbmd0aCxcbiAgICAgICAgbG9ja1Byb2dyZXNzOiB0aGlzLmxvY2tQcm9ncmVzcyxcbiAgICAgICAgaW5EdXN0OiB0aGlzLmluRHVzdCxcbiAgICAgICAgYWxpZ25tZW50UXVhbGl0eSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N0YXJzKGNhbTogUGhhc2VyLkNhbWVyYXMuU2NlbmUyRC5DYW1lcmEpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5zdGFyR2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdGFycykge1xuICAgICAgY29uc3Qgc3ggPSAoKHMueCAtIGNhbS5zY3JvbGxYICogcy5wYXJhbGxheCkgJSB3ICsgdykgJSB3O1xuICAgICAgY29uc3Qgc3kgPSAoKHMueSAtIGNhbS5zY3JvbGxZICogcy5wYXJhbGxheCkgJSBoICsgaCkgJSBoO1xuICAgICAgY29uc3QgdHdpbmtsZSA9IDAuNjUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMi4xICsgcy5waGFzZSk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZTZiYSwgcy5hbHBoYSAqIHR3aW5rbGUpO1xuICAgICAgZy5maWxsQ2lyY2xlKHN4LCBzeSwgcy5yKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdPdmVybGF5cygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5vdmVybGF5R2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCBzYXZlID0gdGhpcy5nZXRTYXZlID8gdGhpcy5nZXRTYXZlKCkgOiBudWxsO1xuICAgIGNvbnN0IGhlYXRNYXBPbiA9IEJvb2xlYW4oc2F2ZT8uYWN0aXZlSW5zdHJ1bWVudHMuaGVhdF9tYXApO1xuICAgIGNvbnN0IHRyYWNlck9uID0gQm9vbGVhbihzYXZlPy5hY3RpdmVJbnN0cnVtZW50cy50cmFqZWN0b3J5X3RyYWNlcik7XG5cbiAgICAvLyBEcmF3IHByb2JlIHNjYW5uZXIgaGFsbyAmIGRpcmVjdGlvbmFsIGJlYWNvblxuICAgIGlmICh0aGlzLnByb2JlKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDMuNSk7XG4gICAgICBjb25zdCByaW5nQ29sb3IgPSB0aGlzLmluRHVzdCA/IDB4ZmY2YjdhIDogdGhpcy5hY3RpdmVUYXJnZXQgPyAweDZkZThkOCA6IDB4ZjZjOTcwO1xuICAgICAgZy5saW5lU3R5bGUoMS44LCByaW5nQ29sb3IsIDAuMzUgKyBwdWxzZSAqIDAuMjUpO1xuICAgICAgZy5zdHJva2VDaXJjbGUodGhpcy5wcm9iZS54LCB0aGlzLnByb2JlLnksIDQ0ICsgcHVsc2UgKiA2KTtcbiAgICAgIGcubGluZVN0eWxlKDEsIHJpbmdDb2xvciwgMC4xNCk7XG4gICAgICBnLnN0cm9rZUNpcmNsZSh0aGlzLnByb2JlLngsIHRoaXMucHJvYmUueSwgMTU1KTtcbiAgICB9XG5cbiAgICAvLyBEcmF3IGJpbmFyeSBwYWlyIHJpbmdzLCBoZWF0IG1hcHMsIHRyYWplY3RvcmllcywgYW5kIGxvY2sgbGlua1xuICAgIGZvciAoY29uc3QgcGFpciBvZiB0aGlzLnBhaXJzKSB7XG4gICAgICBjb25zdCBhbmFseXplZCA9IEJvb2xlYW4oc2F2ZT8uYW5hbHl6ZWRQYWlySWRzLmluY2x1ZGVzKHBhaXIuZGF0YS5pZCkpO1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbihwYWlyLnB1bHNlUGhhc2UpO1xuXG4gICAgICAvLyBTdGVsbGFyIE51cnNlcnkgSGVhdCBNYXAgdGhlcm1hbCBibG9vbVxuICAgICAgaWYgKGhlYXRNYXBPbiAmJiAhYW5hbHl6ZWQpIHtcbiAgICAgICAgZy5maWxsU3R5bGUoMHhmZjZiOWQsIDAuMTEgKyBwdWxzZSAqIDAuMDYpO1xuICAgICAgICBnLmZpbGxDaXJjbGUocGFpci5jeCwgcGFpci5jeSwgNzIgKyBwdWxzZSAqIDEwKTtcbiAgICAgICAgZy5maWxsU3R5bGUoMHhmNmM5NzAsIDAuMTYpO1xuICAgICAgICBnLmZpbGxDaXJjbGUocGFpci5jeCwgcGFpci5jeSwgNDQpO1xuICAgICAgfVxuXG4gICAgICAvLyBGYWludCB1bnJldmVhbGVkIHBhaXIgaGlkZXMgc2lnbmF0dXJlIHJpbmcgdW5sZXNzIGNsb3NlIG9yIEhlYXQgTWFwIGlzIG9uXG4gICAgICBjb25zdCBkaXN0ID0gdGhpcy5wcm9iZVxuICAgICAgICA/IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy5wcm9iZS54LCB0aGlzLnByb2JlLnksIHBhaXIuY3gsIHBhaXIuY3kpXG4gICAgICAgIDogOTk5O1xuICAgICAgY29uc3QgdmlzaWJsZVNpZyA9XG4gICAgICAgIGFuYWx5emVkIHx8IGhlYXRNYXBPbiB8fCAhcGFpci5kYXRhLmlzRmFpbnRUaGVybWFsIHx8IGRpc3QgPCAyMTA7XG5cbiAgICAgIGlmICh2aXNpYmxlU2lnKSB7XG4gICAgICAgIGNvbnN0IHJpbmdDb2xvciA9IGFuYWx5emVkXG4gICAgICAgICAgPyAweDcyZThhOFxuICAgICAgICAgIDogdGhpcy5hY3RpdmVUYXJnZXQgPT09IHBhaXJcbiAgICAgICAgICAgID8gMHg2ZGU4ZDhcbiAgICAgICAgICAgIDogMHhmMjc0YTg7XG4gICAgICAgIGNvbnN0IGFscGhhID0gYW5hbHl6ZWQgPyAwLjQ1IDogMC4zOCArIHB1bHNlICogMC4zNDtcbiAgICAgICAgZy5saW5lU3R5bGUoYW5hbHl6ZWQgPyAxLjUgOiAyLCByaW5nQ29sb3IsIGFscGhhKTtcbiAgICAgICAgZy5zdHJva2VDaXJjbGUocGFpci5jeCwgcGFpci5jeSwgcGFpci5kYXRhLnZpc3VhbFJhZGl1cyArIDIwICsgKGFuYWx5emVkID8gMCA6IHB1bHNlICogNSkpO1xuXG4gICAgICAgIC8vIFJhcmUgdm9sYXRpbGUgYW5vbWFseSBzcGFya2xlIHJpbmdcbiAgICAgICAgaWYgKHBhaXIuZGF0YS5hbm9tYWx5TmFtZSAmJiAhYW5hbHl6ZWQpIHtcbiAgICAgICAgICBnLmxpbmVTdHlsZSgxLjIsIDB4NmRlOGQ4LCAwLjQ1ICsgcHVsc2UgKiAwLjI1KTtcbiAgICAgICAgICBnLnN0cm9rZUNpcmNsZShwYWlyLmN4LCBwYWlyLmN5LCBwYWlyLmRhdGEudmlzdWFsUmFkaXVzICsgMzApO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIE9yYml0YWwgVHJhamVjdG9yeSBUcmFjZXJzIChzaG93cyBzbW9vdGggd2lkZSBjaXJjbGUgdnMgdGlnaHQgZWNjZW50cmljIG92YWwgKyBkcmlmdCB2ZWN0b3IpXG4gICAgICBpZiAodHJhY2VyT24gJiYgdmlzaWJsZVNpZykge1xuICAgICAgICBjb25zdCBlY2NGYWN0b3IgPSAxIC0gcGFpci5kYXRhLmVjY2VudHJpY2l0eSAqIDAuNDU7XG4gICAgICAgIGNvbnN0IHJ4ID0gcGFpci5kYXRhLnZpc3VhbFJhZGl1cztcbiAgICAgICAgY29uc3QgcnkgPSBwYWlyLmRhdGEudmlzdWFsUmFkaXVzICogZWNjRmFjdG9yO1xuICAgICAgICBjb25zdCBjb2xvciA9IHBhaXIuZGF0YS5vcmlnaW4gPT09ICdmcmFnbWVudGF0aW9uJyA/IDB4ZjZjOTcwIDogMHhmMjc0YTg7XG4gICAgICAgIGcubGluZVN0eWxlKDEuNCwgY29sb3IsIDAuNTUpO1xuICAgICAgICBnLnN0cm9rZUVsbGlwc2UocGFpci5jeCwgcGFpci5jeSwgcnggKiAyLCByeSAqIDIpO1xuXG4gICAgICAgIC8vIERyaWZ0IHRyYWplY3RvcnkgYXJyb3dcbiAgICAgICAgY29uc3QgZHJpZnRBbmdsZSA9IHBhaXIuZGF0YS5vcmlnaW4gPT09ICdzY2F0dGVyaW5nJyA/IC0wLjU1IDogMC4zNTtcbiAgICAgICAgY29uc3QgeDEgPSBwYWlyLmN4IC0gTWF0aC5jb3MoZHJpZnRBbmdsZSkgKiA1MjtcbiAgICAgICAgY29uc3QgeTEgPSBwYWlyLmN5IC0gTWF0aC5zaW4oZHJpZnRBbmdsZSkgKiA1MjtcbiAgICAgICAgY29uc3QgeDIgPSBwYWlyLmN4ICsgTWF0aC5jb3MoZHJpZnRBbmdsZSkgKiA1MjtcbiAgICAgICAgY29uc3QgeTIgPSBwYWlyLmN5ICsgTWF0aC5zaW4oZHJpZnRBbmdsZSkgKiA1MjtcbiAgICAgICAgZy5saW5lU3R5bGUoMS41LCBjb2xvciwgMC40KTtcbiAgICAgICAgZy5saW5lQmV0d2Vlbih4MSwgeTEsIHgyLCB5Mik7XG4gICAgICB9XG5cbiAgICAgIC8vIEFjdGl2ZSBiZWFtIGZyb20gcHJvYmUgdG8gY2FsaWJyYXRpbmcgdGFyZ2V0XG4gICAgICBpZiAodGhpcy5hY3RpdmVUYXJnZXQgPT09IHBhaXIgJiYgdGhpcy5wcm9iZSkge1xuICAgICAgICBnLmxpbmVTdHlsZSgyLjIsIDB4NmRlOGQ4LCAwLjU1ICsgdGhpcy5sb2NrUHJvZ3Jlc3MgKiAwLjQpO1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKHRoaXMucHJvYmUueCwgdGhpcy5wcm9iZS55LCBwYWlyLmN4LCBwYWlyLmN5KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgc3RhdGljIG5vaXNlIGxpbmVzIG92ZXIgcHJvYmUgd2hlbiBpbnNpZGUgY29zbWljIGR1c3RcbiAgICBpZiAodGhpcy5pbkR1c3QgJiYgdGhpcy5wcm9iZSAmJiAhc2F2ZT8uYWN0aXZlSW5zdHJ1bWVudHMuc3BlY3Ryb3Njb3BpY19maWx0ZXIpIHtcbiAgICAgIGcubGluZVN0eWxlKDEuNSwgMHhmZjhkYTYsIDAuNDUpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgICAgY29uc3Qgb3kgPSAoKHRoaXMuZWxhcHNlZCAqIDE4MCArIGkgKiAyOSkgJSAxMjApIC0gNjA7XG4gICAgICAgIGcubGluZUJldHdlZW4odGhpcy5wcm9iZS54IC0gNDIsIHRoaXMucHJvYmUueSArIG95LCB0aGlzLnByb2JlLnggKyA0MiwgdGhpcy5wcm9iZS55ICsgb3kpO1xuICAgICAgfVxuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgdHlwZSB7XG4gIEJpbmFyeVBhaXJEYXRhLFxuICBDYWxpYnJhdGlvblNuYXBzaG90LFxuICBJbnN0cnVtZW50SWQsXG4gIFBvcHVwQ29uY2VwdElkLFxuICBTZWN0b3JJZCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVFdmVudHMge1xuICAnaHVkOnN5bmMnOiAoKSA9PiB2b2lkO1xuICAnY2FsaWJyYXRpb246dXBkYXRlJzogKHNuYXA6IENhbGlicmF0aW9uU25hcHNob3QpID0+IHZvaWQ7XG4gICdwYWlyOmxvY2tlZCc6IChwYWlyOiBCaW5hcnlQYWlyRGF0YSkgPT4gdm9pZDtcbiAgJ3BvcHVwOnRyaWdnZXInOiAoY29uY2VwdElkOiBQb3B1cENvbmNlcHRJZCkgPT4gdm9pZDtcbiAgJ3R1dG9yaWFsOmFkdmFuY2UnOiAobWluU3RlcDogbnVtYmVyKSA9PiB2b2lkO1xuICAnc2VjdG9yOnN3aXRjaCc6IChzZWN0b3JJZDogU2VjdG9ySWQpID0+IHZvaWQ7XG4gICdpbnN0cnVtZW50OnRvZ2dsZSc6IChpbnN0cnVtZW50SWQ6IEluc3RydW1lbnRJZCkgPT4gdm9pZDtcbiAgJ3RvYXN0OnNob3cnOiAobWVzc2FnZTogc3RyaW5nKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY29uc3QgZ2FtZUV2ZW50cyA9IG5ldyBFdmVudEVtaXR0ZXI8R2FtZUV2ZW50cz4oKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IFRSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL29yaW9uX2FtYmllbnQubXAzJyxcbiAgY2xpY2s6ICdhc3NldHMvYXVkaW8vdWlfY2xpY2sud2F2JyxcbiAgcGluZzogJ2Fzc2V0cy9hdWRpby9yYWRhcl9waW5nLndhdicsXG4gIGxvY2s6ICdhc3NldHMvYXVkaW8vbG9ja19jb21wbGV0ZS53YXYnLFxuICBzdGF0aWM6ICdhc3NldHMvYXVkaW8vZHVzdF9zdGF0aWMud2F2JyxcbiAgc3VjY2VzczogJ2Fzc2V0cy9hdWRpby9hbmFseXNpc19zdWNjZXNzLndhdicsXG4gIHJldHJ5OiAnYXNzZXRzL2F1ZGlvL2FuYWx5c2lzX3JldHJ5LndhdicsXG4gIGFub21hbHk6ICdhc3NldHMvYXVkaW8vYW5vbWFseV9jaGltZS53YXYnLFxuICBwdWJsaXNoOiAnYXNzZXRzL2F1ZGlvL3BhcGVyX3B1Ymxpc2gud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBBdWRpb1N5c3RlbSB7XG4gIHByaXZhdGUgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3JvZ3VlX3dvcmxkX3JhZGFyX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogODAsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZChUUkFDS1MpO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDkwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5U2Z4KGtleToga2V5b2YgdHlwZW9mIFRSQUNLUywgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyByYXRlPzogbnVtYmVyOyBtaW5HYXBNcz86IG51bWJlciB9KTogdm9pZCB7XG4gICAgaWYgKGtleSA9PT0gJ2JnbScpIHJldHVybjtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeChrZXksIG9wdHMpO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIGRlbGV0ZVN0YXRlLFxuICBsb2FkU3RhdGUsXG4gIHJlZ2lzdGVyQXV0b1NhdmUsXG4gIHNhdmVTdGF0ZSxcbn0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgdHlwZSB7IEluc3RydW1lbnRJZCwgUG9wdXBDb25jZXB0SWQsIFNhdmVTdGF0ZSwgU2VjdG9ySWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3JvZ3VlX3dvcmxkX3JhZGFyX3YxJztcbmNvbnN0IEhJR0hfU0NPUkVfS0VZID0gJ2hpZ2hfc2NvcmUnO1xuXG5jb25zdCBWQUxJRF9TRUNUT1JTOiBTZWN0b3JJZFtdID0gW1xuICAndHJhcGV6aXVtX2NvcmUnLFxuICAnbW9sZWN1bGFyX2VkZ2UnLFxuICAncHJvdG9zdGVsbGFyX2Rpc2tzJyxcbl07XG5cbmNvbnN0IFZBTElEX0lOU1RSVU1FTlRTOiBJbnN0cnVtZW50SWRbXSA9IFtcbiAgJ3NwZWN0cm9zY29waWNfZmlsdGVyJyxcbiAgJ2hlYXRfbWFwJyxcbiAgJ3RyYWplY3RvcnlfdHJhY2VyJyxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVEZWZhdWx0U2F2ZSgpOiBTYXZlU3RhdGUge1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgcmVzZWFyY2hEYXRhOiAwLFxuICAgIHRvdGFsU2NvcmU6IDAsXG4gICAgY3VycmVudFNlY3RvcjogJ3RyYXBleml1bV9jb3JlJyxcbiAgICB1bmxvY2tlZFNlY3RvcnM6IFsndHJhcGV6aXVtX2NvcmUnXSxcbiAgICBhbmFseXplZFBhaXJJZHM6IFtdLFxuICAgIHVubG9ja2VkSW5zdHJ1bWVudHM6IFtdLFxuICAgIGFjdGl2ZUluc3RydW1lbnRzOiB7XG4gICAgICBzcGVjdHJvc2NvcGljX2ZpbHRlcjogZmFsc2UsXG4gICAgICBoZWF0X21hcDogZmFsc2UsXG4gICAgICB0cmFqZWN0b3J5X3RyYWNlcjogZmFsc2UsXG4gICAgfSxcbiAgICBzZWVuUG9wdXBzOiBbXSxcbiAgICB0dXRvcmlhbFN0ZXA6IDAsXG4gICAgdHV0b3JpYWxDb21wbGV0ZTogZmFsc2UsXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3VydmV5U2F2ZSgpOiBQcm9taXNlPHsgc2F2ZTogU2F2ZVN0YXRlOyBoYXNFeGlzdGluZ1Byb2dyZXNzOiBib29sZWFuIH0+IHtcbiAgY29uc3QgZmFsbGJhY2sgPSBjcmVhdGVEZWZhdWx0U2F2ZSgpO1xuICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlU3RhdGU+IHwgbnVsbD4oU0FWRV9LRVksIG51bGwpO1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiB7IHNhdmU6IGZhbGxiYWNrLCBoYXNFeGlzdGluZ1Byb2dyZXNzOiBmYWxzZSB9O1xuICB9XG5cbiAgY29uc3QgdW5sb2NrZWRTZWN0b3JzID0gQXJyYXkuaXNBcnJheShyYXcudW5sb2NrZWRTZWN0b3JzKVxuICAgID8gcmF3LnVubG9ja2VkU2VjdG9ycy5maWx0ZXIoKHMpOiBzIGlzIFNlY3RvcklkID0+IFZBTElEX1NFQ1RPUlMuaW5jbHVkZXMocyBhcyBTZWN0b3JJZCkpXG4gICAgOiBbJ3RyYXBleml1bV9jb3JlJyBhcyBTZWN0b3JJZF07XG4gIGlmICghdW5sb2NrZWRTZWN0b3JzLmluY2x1ZGVzKCd0cmFwZXppdW1fY29yZScpKSB7XG4gICAgdW5sb2NrZWRTZWN0b3JzLnVuc2hpZnQoJ3RyYXBleml1bV9jb3JlJyk7XG4gIH1cblxuICBjb25zdCBjdXJyZW50U2VjdG9yID1cbiAgICByYXcuY3VycmVudFNlY3RvciAmJiB1bmxvY2tlZFNlY3RvcnMuaW5jbHVkZXMocmF3LmN1cnJlbnRTZWN0b3IpXG4gICAgICA/IHJhdy5jdXJyZW50U2VjdG9yXG4gICAgICA6ICd0cmFwZXppdW1fY29yZSc7XG5cbiAgY29uc3QgdW5sb2NrZWRJbnN0cnVtZW50cyA9IEFycmF5LmlzQXJyYXkocmF3LnVubG9ja2VkSW5zdHJ1bWVudHMpXG4gICAgPyByYXcudW5sb2NrZWRJbnN0cnVtZW50cy5maWx0ZXIoKGkpOiBpIGlzIEluc3RydW1lbnRJZCA9PlxuICAgICAgICBWQUxJRF9JTlNUUlVNRU5UUy5pbmNsdWRlcyhpIGFzIEluc3RydW1lbnRJZCksXG4gICAgICApXG4gICAgOiBbXTtcblxuICBjb25zdCBhY3RpdmVSYXcgPSByYXcuYWN0aXZlSW5zdHJ1bWVudHMgPz8gKHt9IGFzIFJlY29yZDxJbnN0cnVtZW50SWQsIGJvb2xlYW4+KTtcbiAgY29uc3QgYWN0aXZlSW5zdHJ1bWVudHM6IFJlY29yZDxJbnN0cnVtZW50SWQsIGJvb2xlYW4+ID0ge1xuICAgIHNwZWN0cm9zY29waWNfZmlsdGVyOlxuICAgICAgdW5sb2NrZWRJbnN0cnVtZW50cy5pbmNsdWRlcygnc3BlY3Ryb3Njb3BpY19maWx0ZXInKSAmJlxuICAgICAgQm9vbGVhbihhY3RpdmVSYXcuc3BlY3Ryb3Njb3BpY19maWx0ZXIpLFxuICAgIGhlYXRfbWFwOlxuICAgICAgdW5sb2NrZWRJbnN0cnVtZW50cy5pbmNsdWRlcygnaGVhdF9tYXAnKSAmJiBCb29sZWFuKGFjdGl2ZVJhdy5oZWF0X21hcCksXG4gICAgdHJhamVjdG9yeV90cmFjZXI6XG4gICAgICB1bmxvY2tlZEluc3RydW1lbnRzLmluY2x1ZGVzKCd0cmFqZWN0b3J5X3RyYWNlcicpICYmXG4gICAgICBCb29sZWFuKGFjdGl2ZVJhdy50cmFqZWN0b3J5X3RyYWNlciksXG4gIH07XG5cbiAgY29uc3QgYW5hbHl6ZWRQYWlySWRzID0gQXJyYXkuaXNBcnJheShyYXcuYW5hbHl6ZWRQYWlySWRzKVxuICAgID8gcmF3LmFuYWx5emVkUGFpcklkcy5maWx0ZXIoKGlkKTogaWQgaXMgc3RyaW5nID0+IHR5cGVvZiBpZCA9PT0gJ3N0cmluZycpXG4gICAgOiBbXTtcblxuICBjb25zdCBzZWVuUG9wdXBzID0gQXJyYXkuaXNBcnJheShyYXcuc2VlblBvcHVwcylcbiAgICA/IChyYXcuc2VlblBvcHVwcy5maWx0ZXIoKHApOiBwIGlzIFBvcHVwQ29uY2VwdElkID0+IHR5cGVvZiBwID09PSAnc3RyaW5nJykpXG4gICAgOiBbXTtcblxuICBjb25zdCBzYXZlOiBTYXZlU3RhdGUgPSB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICByZXNlYXJjaERhdGE6IE51bWJlci5pc0Zpbml0ZShyYXcucmVzZWFyY2hEYXRhKSA/IE1hdGgubWF4KDAsIE51bWJlcihyYXcucmVzZWFyY2hEYXRhKSkgOiAwLFxuICAgIHRvdGFsU2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXcudG90YWxTY29yZSkgPyBNYXRoLm1heCgwLCBOdW1iZXIocmF3LnRvdGFsU2NvcmUpKSA6IDAsXG4gICAgY3VycmVudFNlY3RvcixcbiAgICB1bmxvY2tlZFNlY3RvcnMsXG4gICAgYW5hbHl6ZWRQYWlySWRzLFxuICAgIHVubG9ja2VkSW5zdHJ1bWVudHMsXG4gICAgYWN0aXZlSW5zdHJ1bWVudHMsXG4gICAgc2VlblBvcHVwcyxcbiAgICB0dXRvcmlhbFN0ZXA6IE51bWJlci5pc0Zpbml0ZShyYXcudHV0b3JpYWxTdGVwKSA/IE1hdGgubWF4KDAsIE1hdGgubWluKDQsIE51bWJlcihyYXcudHV0b3JpYWxTdGVwKSkpIDogMCxcbiAgICB0dXRvcmlhbENvbXBsZXRlOiBCb29sZWFuKHJhdy50dXRvcmlhbENvbXBsZXRlKSxcbiAgfTtcblxuICBjb25zdCBoYXNFeGlzdGluZ1Byb2dyZXNzID1cbiAgICBzYXZlLmFuYWx5emVkUGFpcklkcy5sZW5ndGggPiAwIHx8XG4gICAgc2F2ZS5yZXNlYXJjaERhdGEgPiAwIHx8XG4gICAgc2F2ZS51bmxvY2tlZFNlY3RvcnMubGVuZ3RoID4gMSB8fFxuICAgIHNhdmUudW5sb2NrZWRJbnN0cnVtZW50cy5sZW5ndGggPiAwO1xuXG4gIHJldHVybiB7IHNhdmUsIGhhc0V4aXN0aW5nUHJvZ3Jlc3MgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RTdXJ2ZXlTYXZlKHNhdmU6IFNhdmVTdGF0ZSk6IFByb21pc2U8dm9pZD4ge1xuICBhd2FpdCBzYXZlU3RhdGUoU0FWRV9LRVksIHNhdmUpO1xuICBjb25zdCBwcmV2SGlnaCA9IGF3YWl0IGxvYWRTdGF0ZTxudW1iZXI+KEhJR0hfU0NPUkVfS0VZLCAwKTtcbiAgaWYgKHNhdmUudG90YWxTY29yZSA+IHByZXZIaWdoKSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKEhJR0hfU0NPUkVfS0VZLCBzYXZlLnRvdGFsU2NvcmUpO1xuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiByZXNldFN1cnZleVNhdmUoKTogUHJvbWlzZTxTYXZlU3RhdGU+IHtcbiAgYXdhaXQgZGVsZXRlU3RhdGUoU0FWRV9LRVkpO1xuICByZXR1cm4gY3JlYXRlRGVmYXVsdFNhdmUoKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRTdXJ2ZXlBdXRvU2F2ZShnZXRTYXZlOiAoKSA9PiBTYXZlU3RhdGUpOiAoKSA9PiB2b2lkIHtcbiAgcmV0dXJuIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gZ2V0U2F2ZSgpLCB7XG4gICAga2V5OiBTQVZFX0tFWSxcbiAgICBpbnRlcnZhbE1zOiAxMDAwMCxcbiAgfSk7XG59XG4iLCAiaW1wb3J0IHtcbiAgQklOQVJZX1BBSVJTLFxuICBJTlNUUlVNRU5UUyxcbiAgUE9QVVBfQ09OQ0VQVFMsXG4gIFNFQ1RPUlMsXG4gIFRVVE9SSUFMX1NURVBTLFxuICBWT0NBQlVMQVJZLFxufSBmcm9tICcuLi9kYXRhL2FzdHJvbm9teURhdGEnO1xuaW1wb3J0IHR5cGUgeyBSYWRhclNjZW5lIH0gZnJvbSAnLi4vc2NlbmVzL1JhZGFyU2NlbmUnO1xuaW1wb3J0IHR5cGUgeyBBdWRpb1N5c3RlbSB9IGZyb20gJy4uL3N5c3RlbXMvYXVkaW8nO1xuaW1wb3J0IHsgZ2FtZUV2ZW50cyB9IGZyb20gJy4uL3N5c3RlbXMvZXZlbnRzJztcbmltcG9ydCB7IHBlcnNpc3RTdXJ2ZXlTYXZlLCByZXNldFN1cnZleVNhdmUgfSBmcm9tICcuLi9zeXN0ZW1zL3N0b3JhZ2UnO1xuaW1wb3J0IHR5cGUge1xuICBCaW5hcnlQYWlyRGF0YSxcbiAgQ2FsaWJyYXRpb25TbmFwc2hvdCxcbiAgSW5zdHJ1bWVudElkLFxuICBPcmlnaW5IeXBvdGhlc2lzLFxuICBQb3B1cENvbmNlcHRJZCxcbiAgU2F2ZVN0YXRlLFxuICBTZWN0b3JJZCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgc2F2ZTogU2F2ZVN0YXRlO1xuICBwcml2YXRlIGhhc0V4aXN0aW5nUHJvZ3Jlc3M6IGJvb2xlYW47XG4gIHByaXZhdGUgc2NlbmU6IFJhZGFyU2NlbmU7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvU3lzdGVtO1xuXG4gIHByaXZhdGUgYWN0aXZlTW9kYWw6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGFjdGl2ZVNwZWN0cmFsUGFpcjogQmluYXJ5UGFpckRhdGEgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzcGVjdHJhbFNvbHZlZCA9IGZhbHNlO1xuICBwcml2YXRlIHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGlzQ29hcnNlUG9pbnRlciA9IGZhbHNlO1xuICBwcml2YXRlIHdhdmVQaGFzZSA9IDA7XG5cbiAgLy8gQ2FjaGVkIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTmV3U3VydmV5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXctc3VydmV5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVGl0bGVNdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10aXRsZS1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBodWRUb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRvcCcpITtcbiAgcHJpdmF0ZSBodWRCb3R0b20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJvdHRvbScpITtcbiAgcHJpdmF0ZSBodWRTZWN0b3IgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNlY3RvcicpITtcbiAgcHJpdmF0ZSBodWRQcm9ncmVzcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcHJvZ3Jlc3MnKSE7XG4gIHByaXZhdGUgaHVkRGF0YSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZGF0YScpITtcbiAgcHJpdmF0ZSBodWRQYXBlcnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXBhcGVycycpITtcblxuICBwcml2YXRlIGJ0bkluc3RGaWx0ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWluc3QtZmlsdGVyJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuSW5zdEhlYXRtYXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWluc3QtaGVhdG1hcCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkluc3RUcmFjZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWluc3QtdHJhY2VyJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTGFiID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1sYWInKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5HbG9zc2FyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0dXRvcmlhbEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1iYW5uZXInKSE7XG4gIHByaXZhdGUgdHV0b3JpYWxTdGVwTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtc3RlcC1sYWJlbCcpITtcbiAgcHJpdmF0ZSB0dXRvcmlhbFRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtdGV4dCcpITtcbiAgcHJpdmF0ZSBidG5Ta2lwVHV0b3JpYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNraXAtdHV0b3JpYWwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGRpc3RvcnRpb25BbGVydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXN0b3J0aW9uLWFsZXJ0JykhO1xuICBwcml2YXRlIGNhbFBhbmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhbGlicmF0aW9uLXBhbmVsJykhO1xuICBwcml2YXRlIGNhbFBhaXJOYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhbC1wYWlyLW5hbWUnKSE7XG4gIHByaXZhdGUgY2FsV2F2ZWxlbmd0aCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYWwtd2F2ZWxlbmd0aCcpITtcbiAgcHJpdmF0ZSB3YXZlQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dhdmUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgZnJlcVNsaWRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmcmVxLXNsaWRlcicpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuRnJlcURvd24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWZyZXEtZG93bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkZyZXFVcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZnJlcS11cCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGxvY2tCYXJGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xvY2stYmFyLWZpbGwnKSE7XG4gIHByaXZhdGUgbG9ja0JhclBjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsb2NrLWJhci1wY3QnKSE7XG4gIHByaXZhdGUgcmFkYXJIaW50QmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JhZGFyLWhpbnQtYmFyJykhO1xuXG4gIHByaXZhdGUgc3BlY3RyYWxNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzcGVjdHJhbC1tb2RhbCcpITtcbiAgcHJpdmF0ZSBzcGVjVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BlYy10aXRsZScpITtcbiAgcHJpdmF0ZSBzcGVjTWFzc0EgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BlYy1tYXNzLWEnKSE7XG4gIHByaXZhdGUgc3BlY01hc3NCID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NwZWMtbWFzcy1iJykhO1xuICBwcml2YXRlIHNwZWNNYXNzQmFyQSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzcGVjLW1hc3MtYmFyLWEnKSE7XG4gIHByaXZhdGUgc3BlY01hc3NCYXJCID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NwZWMtbWFzcy1iYXItYicpITtcbiAgcHJpdmF0ZSBzcGVjTWFzc1JhdGlvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NwZWMtbWFzcy1yYXRpbycpITtcbiAgcHJpdmF0ZSBzcGVjU2VwYXJhdGlvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzcGVjLXNlcGFyYXRpb24nKSE7XG4gIHByaXZhdGUgc3BlY0VjY2VudHJpY2l0eSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzcGVjLWVjY2VudHJpY2l0eScpITtcbiAgcHJpdmF0ZSBzcGVjR2FzQ2hhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BlYy1nYXMtY2hhcnQnKSE7XG4gIHByaXZhdGUgc3BlY0Fub21hbHlCb3ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BlYy1hbm9tYWx5LWJveCcpITtcbiAgcHJpdmF0ZSBidG5IeXBGcmFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1oeXAtZnJhZycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkh5cFNjYXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWh5cC1zY2F0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgc3BlY0ZlZWRiYWNrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NwZWMtZmVlZGJhY2snKSE7XG4gIHByaXZhdGUgc3BlY0NvbnRpbnVlUm93ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NwZWMtY29udGludWUtcm93JykhO1xuICBwcml2YXRlIGJ0blNwZWNDb250aW51ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3BlYy1jb250aW51ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkNsb3NlU3BlY3RyYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLXNwZWN0cmFsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBsYWJNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYWItbW9kYWwnKSE7XG4gIHByaXZhdGUgbGFiRGF0YVN1bW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGFiLWRhdGEtc3VtbWFyeScpITtcbiAgcHJpdmF0ZSBsYWJTZWN0b3JzR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYWItc2VjdG9ycy1ncmlkJykhO1xuICBwcml2YXRlIGxhYkluc3RydW1lbnRzR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYWItaW5zdHJ1bWVudHMtZ3JpZCcpITtcbiAgcHJpdmF0ZSBidG5DbG9zZUxhYiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtbGFiJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBnbG9zc2FyeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dsb3NzYXJ5LW1vZGFsJykhO1xuICBwcml2YXRlIGdsb3NzYXJ5TGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnbG9zc2FyeS1saXN0JykhO1xuICBwcml2YXRlIGJ0bkNsb3NlR2xvc3NhcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLWdsb3NzYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBwb3B1cE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BvcHVwLW1vZGFsJykhO1xuICBwcml2YXRlIHBvcHVwVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncG9wdXAtdGl0bGUnKSE7XG4gIHByaXZhdGUgcG9wdXBCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BvcHVwLWJvZHknKSE7XG4gIHByaXZhdGUgYnRuQ2xvc2VQb3B1cCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtcG9wdXAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHZvY2FiVG9vbHRpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2b2NhYi10b29sdGlwJykhO1xuICBwcml2YXRlIHZvY2FiVGlwVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndm9jYWItdGlwLXRpdGxlJykhO1xuICBwcml2YXRlIHZvY2FiVGlwQm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2b2NhYi10aXAtYm9keScpITtcbiAgcHJpdmF0ZSB0b2FzdEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2FzdC1iYW5uZXInKSE7XG5cbiAgcHJpdmF0ZSBzdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoXG4gICAgc2F2ZTogU2F2ZVN0YXRlLFxuICAgIGhhc0V4aXN0aW5nUHJvZ3Jlc3M6IGJvb2xlYW4sXG4gICAgc2NlbmU6IFJhZGFyU2NlbmUsXG4gICAgYXVkaW86IEF1ZGlvU3lzdGVtLFxuICApIHtcbiAgICB0aGlzLnNhdmUgPSBzYXZlO1xuICAgIHRoaXMuaGFzRXhpc3RpbmdQcm9ncmVzcyA9IGhhc0V4aXN0aW5nUHJvZ3Jlc3M7XG4gICAgdGhpcy5zY2VuZSA9IHNjZW5lO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLmlzQ29hcnNlUG9pbnRlciA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyA/PyBmYWxzZTtcblxuICAgIHRoaXMuYmluZERvbUV2ZW50cygpO1xuICAgIHRoaXMuYmluZEdhbWVFdmVudHMoKTtcbiAgICB0aGlzLnBvcHVsYXRlR2xvc3NhcnkoKTtcbiAgICB0aGlzLnN5bmNUaXRsZUJ1dHRvbnMoKTtcbiAgICB0aGlzLnN5bmNNdXRlTGFiZWxzKCk7XG4gICAgdGhpcy51cGRhdGVIaW50QmFyKCk7XG4gIH1cblxuICBnZXRTYXZlKCk6IFNhdmVTdGF0ZSB7XG4gICAgcmV0dXJuIHRoaXMuc2F2ZTtcbiAgfVxuXG4gIGdldEFjdGl2ZU1vZGFsKCk6IHN0cmluZyB8IG51bGwge1xuICAgIHJldHVybiB0aGlzLmFjdGl2ZU1vZGFsO1xuICB9XG5cbiAgaXNTdGFydGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLnN0YXJ0ZWQ7XG4gIH1cblxuICBwcml2YXRlIGJpbmREb21FdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRTdXJ2ZXkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTmV3U3VydmV5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgYXN5bmMgKCkgPT4ge1xuICAgICAgdGhpcy5zYXZlID0gYXdhaXQgcmVzZXRTdXJ2ZXlTYXZlKCk7XG4gICAgICB0aGlzLmhhc0V4aXN0aW5nUHJvZ3Jlc3MgPSBmYWxzZTtcbiAgICAgIHRoaXMuc2NlbmUubG9hZFNlY3Rvcih0aGlzLnNhdmUuY3VycmVudFNlY3Rvcik7XG4gICAgICB0aGlzLnN0YXJ0U3VydmV5KCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBvbk11dGVDbGljayA9ICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zeW5jTXV0ZUxhYmVscygpO1xuICAgIH07XG4gICAgdGhpcy5idG5UaXRsZU11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBvbk11dGVDbGljayk7XG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgb25NdXRlQ2xpY2spO1xuXG4gICAgLy8gV2F2ZWxlbmd0aCB0dW5lciBjb250cm9sc1xuICAgIHRoaXMuZnJlcVNsaWRlci5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmUuc2V0UmVjZWl2ZXJXYXZlbGVuZ3RoKHBhcnNlRmxvYXQodGhpcy5mcmVxU2xpZGVyLnZhbHVlKSk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5GcmVxRG93bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC40IH0pO1xuICAgICAgY29uc3QgbmV4dCA9IHRoaXMuc2NlbmUuZ2V0UmVjZWl2ZXJXYXZlbGVuZ3RoKCkgLSAwLjE1O1xuICAgICAgdGhpcy5zY2VuZS5zZXRSZWNlaXZlcldhdmVsZW5ndGgobmV4dCk7XG4gICAgICB0aGlzLmZyZXFTbGlkZXIudmFsdWUgPSB0aGlzLnNjZW5lLmdldFJlY2VpdmVyV2F2ZWxlbmd0aCgpLnRvRml4ZWQoMik7XG4gICAgfSk7XG4gICAgdGhpcy5idG5GcmVxVXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNCB9KTtcbiAgICAgIGNvbnN0IG5leHQgPSB0aGlzLnNjZW5lLmdldFJlY2VpdmVyV2F2ZWxlbmd0aCgpICsgMC4xNTtcbiAgICAgIHRoaXMuc2NlbmUuc2V0UmVjZWl2ZXJXYXZlbGVuZ3RoKG5leHQpO1xuICAgICAgdGhpcy5mcmVxU2xpZGVyLnZhbHVlID0gdGhpcy5zY2VuZS5nZXRSZWNlaXZlcldhdmVsZW5ndGgoKS50b0ZpeGVkKDIpO1xuICAgIH0pO1xuXG4gICAgLy8gSW5zdHJ1bWVudCB0b2dnbGVzXG4gICAgdGhpcy5idG5JbnN0RmlsdGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy50b2dnbGVJbnN0cnVtZW50KCdzcGVjdHJvc2NvcGljX2ZpbHRlcicpKTtcbiAgICB0aGlzLmJ0bkluc3RIZWF0bWFwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy50b2dnbGVJbnN0cnVtZW50KCdoZWF0X21hcCcpKTtcbiAgICB0aGlzLmJ0bkluc3RUcmFjZXIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnRvZ2dsZUluc3RydW1lbnQoJ3RyYWplY3RvcnlfdHJhY2VyJykpO1xuXG4gICAgLy8gTW9kYWxzXG4gICAgdGhpcy5idG5MYWIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNDUgfSk7XG4gICAgICB0aGlzLm9wZW5MYWJNb2RhbCgpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuQ2xvc2VMYWIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNsb3NlQWxsTW9kYWxzKCkpO1xuXG4gICAgdGhpcy5idG5HbG9zc2FyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC40NSB9KTtcbiAgICAgIHRoaXMub3Blbkdsb3NzYXJ5TW9kYWwoKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0bkNsb3NlR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNsb3NlQWxsTW9kYWxzKCkpO1xuXG4gICAgdGhpcy5idG5DbG9zZVNwZWN0cmFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jbG9zZUFsbE1vZGFscygpKTtcbiAgICB0aGlzLmJ0blNwZWNDb250aW51ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2xvc2VBbGxNb2RhbHMoKSk7XG5cbiAgICB0aGlzLmJ0bkh5cEZyYWcuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnN1Ym1pdENsYXNzaWZpY2F0aW9uKCdmcmFnbWVudGF0aW9uJykpO1xuICAgIHRoaXMuYnRuSHlwU2NhdC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc3VibWl0Q2xhc3NpZmljYXRpb24oJ3NjYXR0ZXJpbmcnKSk7XG5cbiAgICB0aGlzLmJ0bkNsb3NlUG9wdXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNCB9KTtcbiAgICAgIHRoaXMuY2xvc2VBbGxNb2RhbHMoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuU2tpcFR1dG9yaWFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjQgfSk7XG4gICAgICB0aGlzLnNhdmUudHV0b3JpYWxDb21wbGV0ZSA9IHRydWU7XG4gICAgICB0aGlzLnNhdmUudHV0b3JpYWxTdGVwID0gNDtcbiAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgICAgdm9pZCBwZXJzaXN0U3VydmV5U2F2ZSh0aGlzLnNhdmUpO1xuICAgIH0pO1xuXG4gICAgLy8gQWNjZXNzaWJsZSBWb2NhYnVsYXJ5IFRvb2x0aXAgZGVsZWdhdGlvbiAoaG92ZXIgb24gZGVza3RvcCwgdGFwIG9uIG1vYmlsZS9kZXNrdG9wKVxuICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IGUudGFyZ2V0IGFzIEhUTUxFbGVtZW50IHwgbnVsbDtcbiAgICAgIGNvbnN0IHZvY2FiRWwgPSB0YXJnZXQ/LmNsb3Nlc3Q/LignLnZvY2FiLXRlcm0nKSBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgICBpZiAodm9jYWJFbCkge1xuICAgICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgICB0aGlzLnNob3dWb2NhYlRvb2x0aXAodm9jYWJFbCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICghdGFyZ2V0Py5jbG9zZXN0Py4oJyN2b2NhYi10b29sdGlwJykpIHtcbiAgICAgICAgdGhpcy5oaWRlVm9jYWJUb29sdGlwKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdtb3VzZW92ZXInLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuaXNDb2Fyc2VQb2ludGVyKSByZXR1cm47XG4gICAgICBjb25zdCB0YXJnZXQgPSBlLnRhcmdldCBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgICBjb25zdCB2b2NhYkVsID0gdGFyZ2V0Py5jbG9zZXN0Py4oJy52b2NhYi10ZXJtJykgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgICAgaWYgKHZvY2FiRWwpIHtcbiAgICAgICAgdGhpcy5zaG93Vm9jYWJUb29sdGlwKHZvY2FiRWwpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignbW91c2VvdXQnLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuaXNDb2Fyc2VQb2ludGVyKSByZXR1cm47XG4gICAgICBjb25zdCB0YXJnZXQgPSBlLnRhcmdldCBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgICBpZiAodGFyZ2V0Py5jbG9zZXN0Py4oJy52b2NhYi10ZXJtJykpIHtcbiAgICAgICAgdGhpcy5oaWRlVm9jYWJUb29sdGlwKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRHYW1lRXZlbnRzKCk6IHZvaWQge1xuICAgIGdhbWVFdmVudHMub24oJ2NhbGlicmF0aW9uOnVwZGF0ZScsIChzbmFwKSA9PiB0aGlzLnJlbmRlckNhbGlicmF0aW9uKHNuYXApKTtcbiAgICBnYW1lRXZlbnRzLm9uKCdwYWlyOmxvY2tlZCcsIChwYWlyKSA9PiB0aGlzLm9wZW5TcGVjdHJhbE1vZGFsKHBhaXIpKTtcbiAgICBnYW1lRXZlbnRzLm9uKCdwb3B1cDp0cmlnZ2VyJywgKGNvbmNlcHRJZCkgPT4gdGhpcy50cmlnZ2VyQ29uY2VwdFBvcHVwKGNvbmNlcHRJZCkpO1xuICAgIGdhbWVFdmVudHMub24oJ3R1dG9yaWFsOmFkdmFuY2UnLCAobWluU3RlcCkgPT4gdGhpcy5hZHZhbmNlVHV0b3JpYWwobWluU3RlcCkpO1xuICAgIGdhbWVFdmVudHMub24oJ3RvYXN0OnNob3cnLCAobXNnKSA9PiB0aGlzLnNob3dUb2FzdChtc2cpKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1RpdGxlQnV0dG9ucygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5oYXNFeGlzdGluZ1Byb2dyZXNzKSB7XG4gICAgICB0aGlzLmJ0blN0YXJ0LnRleHRDb250ZW50ID0gJ0NvbnRpbnVlIFN1cnZleSc7XG4gICAgICB0aGlzLmJ0bk5ld1N1cnZleS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5TdGFydC50ZXh0Q29udGVudCA9ICdTdGFydCBJbmZyYXJlZCBTdXJ2ZXknO1xuICAgICAgdGhpcy5idG5OZXdTdXJ2ZXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jTXV0ZUxhYmVscygpOiB2b2lkIHtcbiAgICBjb25zdCBsYWJlbCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ1NvdW5kOiBPRkYnIDogJ1NvdW5kOiBPTic7XG4gICAgdGhpcy5idG5UaXRsZU11dGUudGV4dENvbnRlbnQgPSBsYWJlbDtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBsYWJlbDtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSGludEJhcigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc0NvYXJzZVBvaW50ZXIpIHtcbiAgICAgIHRoaXMucmFkYXJIaW50QmFyLnRleHRDb250ZW50ID1cbiAgICAgICAgJ0RyYWcgb24gdGhlIG5lYnVsYSB0byBzdGVlciBcdTIwMjIgVGFwIHRlYWwgdGVybXMgZm9yIGRlZmluaXRpb25zIFx1MjAyMiBEb2RnZSBkYXJrIGR1c3QgY2xvdWRzJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yYWRhckhpbnRCYXIudGV4dENvbnRlbnQgPVxuICAgICAgICAnV0FTRCAvIEFycm93cyBvciBEcmFnIHRvIHN0ZWVyIFx1MjAyMiBRIC8gRSBvciBTbGlkZXIgdG8gdHVuZSByZWNlaXZlciBcdTIwMjIgQ2xpY2sgdGVhbCB0ZXJtcyBmb3IgZGVmaW5pdGlvbnMnO1xuICAgIH1cbiAgfVxuXG4gIHN0YXJ0U3VydmV5KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNSB9KTtcbiAgICB0aGlzLnN0YXJ0ZWQgPSB0cnVlO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkQm90dG9tLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc2NlbmUuc2V0UGxheWluZyh0cnVlKTtcbiAgICB0aGlzLnNjZW5lLnNldFBhdXNlZChmYWxzZSk7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gIH1cblxuICBzeW5jSHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlY3RvckNmZyA9IFNFQ1RPUlMuZmluZCgocykgPT4gcy5pZCA9PT0gdGhpcy5zYXZlLmN1cnJlbnRTZWN0b3IpID8/IFNFQ1RPUlNbMF07XG4gICAgY29uc3Qgc2VjdG9yUGFpcnMgPSBCSU5BUllfUEFJUlMuZmlsdGVyKChwKSA9PiBwLnNlY3RvcklkID09PSB0aGlzLnNhdmUuY3VycmVudFNlY3Rvcik7XG4gICAgY29uc3Qgc2VjdG9yRG9uZSA9IHNlY3RvclBhaXJzLmZpbHRlcigocCkgPT4gdGhpcy5zYXZlLmFuYWx5emVkUGFpcklkcy5pbmNsdWRlcyhwLmlkKSkubGVuZ3RoO1xuICAgIGNvbnN0IHBhcGVyc1B1Ymxpc2hlZCA9IE1hdGgubWF4KDAsIHRoaXMuc2F2ZS51bmxvY2tlZFNlY3RvcnMubGVuZ3RoIC0gMSk7XG5cbiAgICB0aGlzLmh1ZFNlY3Rvci50ZXh0Q29udGVudCA9IHNlY3RvckNmZy5uYW1lO1xuICAgIHRoaXMuaHVkUHJvZ3Jlc3MudGV4dENvbnRlbnQgPSBgJHtzZWN0b3JEb25lfSAvICR7c2VjdG9yUGFpcnMubGVuZ3RofWA7XG4gICAgdGhpcy5odWREYXRhLnRleHRDb250ZW50ID0gYCR7dGhpcy5zYXZlLnJlc2VhcmNoRGF0YX1gO1xuICAgIHRoaXMuaHVkUGFwZXJzLnRleHRDb250ZW50ID0gYCR7cGFwZXJzUHVibGlzaGVkfSAvICR7U0VDVE9SUy5sZW5ndGggLSAxfWA7XG5cbiAgICAvLyBJbnN0cnVtZW50IHRvZ2dsZSBidXR0b25zXG4gICAgdGhpcy5zeW5jSW5zdHJ1bWVudEJ1dHRvbih0aGlzLmJ0bkluc3RGaWx0ZXIsICdzcGVjdHJvc2NvcGljX2ZpbHRlcicsICdGaWx0ZXInKTtcbiAgICB0aGlzLnN5bmNJbnN0cnVtZW50QnV0dG9uKHRoaXMuYnRuSW5zdEhlYXRtYXAsICdoZWF0X21hcCcsICdIZWF0IE1hcCcpO1xuICAgIHRoaXMuc3luY0luc3RydW1lbnRCdXR0b24odGhpcy5idG5JbnN0VHJhY2VyLCAndHJhamVjdG9yeV90cmFjZXInLCAnVHJhamVjdG9yaWVzJyk7XG5cbiAgICAvLyBUdXRvcmlhbCBiYW5uZXJcbiAgICBpZiAoIXRoaXMuc2F2ZS50dXRvcmlhbENvbXBsZXRlICYmIHRoaXMuc2F2ZS50dXRvcmlhbFN0ZXAgPCBUVVRPUklBTF9TVEVQUy5sZW5ndGgpIHtcbiAgICAgIGNvbnN0IGRlZiA9IFRVVE9SSUFMX1NURVBTW3RoaXMuc2F2ZS50dXRvcmlhbFN0ZXBdO1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXBMYWJlbC50ZXh0Q29udGVudCA9IGRlZi5sYWJlbDtcbiAgICAgIHRoaXMudHV0b3JpYWxUZXh0LmlubmVySFRNTCA9IHRoaXMuaXNDb2Fyc2VQb2ludGVyID8gZGVmLnRvdWNoSHRtbCA6IGRlZi5kZXNrdG9wSHRtbDtcbiAgICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jSW5zdHJ1bWVudEJ1dHRvbihidG46IEhUTUxCdXR0b25FbGVtZW50LCBpZDogSW5zdHJ1bWVudElkLCBsYWJlbDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNhdmUudW5sb2NrZWRJbnN0cnVtZW50cy5pbmNsdWRlcyhpZCkpIHtcbiAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgYnRuLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuc2F2ZS5hY3RpdmVJbnN0cnVtZW50c1tpZF07XG4gICAgYnRuLnRleHRDb250ZW50ID0gYCR7bGFiZWx9OiAke2FjdGl2ZSA/ICdPTicgOiAnT0ZGJ31gO1xuICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdidG4tYWN0aXZlJywgYWN0aXZlKTtcbiAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYnRuLWdob3N0JywgIWFjdGl2ZSk7XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZUluc3RydW1lbnQoaWQ6IEluc3RydW1lbnRJZCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zYXZlLnVubG9ja2VkSW5zdHJ1bWVudHMuaW5jbHVkZXMoaWQpKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjQ1IH0pO1xuICAgIHRoaXMuc2F2ZS5hY3RpdmVJbnN0cnVtZW50c1tpZF0gPSAhdGhpcy5zYXZlLmFjdGl2ZUluc3RydW1lbnRzW2lkXTtcbiAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICB2b2lkIHBlcnNpc3RTdXJ2ZXlTYXZlKHRoaXMuc2F2ZSk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VUdXRvcmlhbChtaW5TdGVwOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zYXZlLnR1dG9yaWFsQ29tcGxldGUpIHJldHVybjtcbiAgICBpZiAobWluU3RlcCA+IHRoaXMuc2F2ZS50dXRvcmlhbFN0ZXApIHtcbiAgICAgIHRoaXMuc2F2ZS50dXRvcmlhbFN0ZXAgPSBtaW5TdGVwO1xuICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgICB2b2lkIHBlcnNpc3RTdXJ2ZXlTYXZlKHRoaXMuc2F2ZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDYWxpYnJhdGlvbihzbmFwOiBDYWxpYnJhdGlvblNuYXBzaG90KTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnN0YXJ0ZWQpIHJldHVybjtcblxuICAgIHRoaXMuZGlzdG9ydGlvbkFsZXJ0LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzbmFwLmluRHVzdCk7XG5cbiAgICBpZiAoIXNuYXAucGFpciB8fCB0aGlzLmFjdGl2ZU1vZGFsICE9PSBudWxsKSB7XG4gICAgICB0aGlzLmNhbFBhbmVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuY2FsUGFuZWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5jYWxQYWlyTmFtZS50ZXh0Q29udGVudCA9IGBDYWxpYnJhdGluZzogJHtzbmFwLnBhaXIuZGVzaWduYXRpb259YDtcbiAgICB0aGlzLmNhbFdhdmVsZW5ndGgudGV4dENvbnRlbnQgPSBgUmVjZWl2ZXI6ICR7c25hcC5yZWNlaXZlcldhdmVsZW5ndGgudG9GaXhlZCgyKX0gXHUwMEI1bSB8IFRhcmdldDogJHtzbmFwLnBhaXIudGFyZ2V0V2F2ZWxlbmd0aC50b0ZpeGVkKDIpfSBcdTAwQjVtYDtcblxuICAgIGlmIChkb2N1bWVudC5hY3RpdmVFbGVtZW50ICE9PSB0aGlzLmZyZXFTbGlkZXIpIHtcbiAgICAgIHRoaXMuZnJlcVNsaWRlci52YWx1ZSA9IHNuYXAucmVjZWl2ZXJXYXZlbGVuZ3RoLnRvRml4ZWQoMik7XG4gICAgfVxuXG4gICAgY29uc3QgcGN0ID0gTWF0aC5yb3VuZChzbmFwLmxvY2tQcm9ncmVzcyAqIDEwMCk7XG4gICAgdGhpcy5sb2NrQmFyRmlsbC5zdHlsZS53aWR0aCA9IGAke3BjdH0lYDtcbiAgICB0aGlzLmxvY2tCYXJQY3QudGV4dENvbnRlbnQgPSBgJHtwY3R9JWA7XG5cbiAgICB0aGlzLmRyYXdXYXZlZm9ybShzbmFwLnBhaXIudGFyZ2V0V2F2ZWxlbmd0aCwgc25hcC5yZWNlaXZlcldhdmVsZW5ndGgsIHNuYXAuaW5EdXN0LCBzbmFwLmFsaWdubWVudFF1YWxpdHkpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3V2F2ZWZvcm0odGFyZ2V0V2w6IG51bWJlciwgcmVjZWl2ZXJXbDogbnVtYmVyLCBpbkR1c3Q6IGJvb2xlYW4sIHF1YWxpdHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMud2F2ZUNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSByZXR1cm47XG4gICAgY29uc3QgdyA9IHRoaXMud2F2ZUNhbnZhcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy53YXZlQ2FudmFzLmhlaWdodDtcbiAgICB0aGlzLndhdmVQaGFzZSArPSAwLjE0O1xuXG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIENlbnRlciBiYXNlbGluZVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI0NiwgMjAxLCAxMTIsIDAuMiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDAsIGggLyAyKTtcbiAgICBjdHgubGluZVRvKHcsIGggLyAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjb25zdCBkcmF3U2luZSA9ICh3bDogbnVtYmVyLCBjb2xvcjogc3RyaW5nLCB3aWR0aDogbnVtYmVyLCBub2lzZUFtcDogbnVtYmVyKSA9PiB7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBjb2xvcjtcbiAgICAgIGN0eC5saW5lV2lkdGggPSB3aWR0aDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGNvbnN0IGZyZXEgPSAwLjAxNSArIHdsICogMC4wMTQ7XG4gICAgICBmb3IgKGxldCB4ID0gMDsgeCA8PSB3OyB4ICs9IDQpIHtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gbm9pc2VBbXAgPiAwID8gTWF0aC5zaW4oeCAqIDAuNyArIHRoaXMud2F2ZVBoYXNlICogMy4xKSAqIG5vaXNlQW1wIDogMDtcbiAgICAgICAgY29uc3QgeSA9IGggLyAyICsgTWF0aC5zaW4oeCAqIGZyZXEgKyB0aGlzLndhdmVQaGFzZSkgKiAoaCAqIDAuMzIpICsgaml0dGVyO1xuICAgICAgICBpZiAoeCA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgICAgfVxuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH07XG5cbiAgICBjb25zdCBmaWx0ZXJPbiA9IHRoaXMuc2F2ZS5hY3RpdmVJbnN0cnVtZW50cy5zcGVjdHJvc2NvcGljX2ZpbHRlcjtcbiAgICBjb25zdCBub2lzZSA9IGluRHVzdCA/IChmaWx0ZXJPbiA/IDIuMiA6IDguNSkgOiAwO1xuXG4gICAgLy8gVGFyZ2V0IGN5YW4gaW5mcmFyZWQgd2F2ZWZvcm1cbiAgICBkcmF3U2luZSh0YXJnZXRXbCwgJ3JnYmEoMTA5LCAyMzIsIDIxNiwgMC44NSknLCAyLjQsIG5vaXNlKTtcbiAgICAvLyBQbGF5ZXIgZ29sZGVuIHJlY2VpdmVyIHdhdmVmb3JtXG4gICAgZHJhd1NpbmUocmVjZWl2ZXJXbCwgcXVhbGl0eSA+IDAuNzIgPyAnI2ZmZTRhMycgOiAnI2YyNzRhOCcsIDIuNCwgMCk7XG4gIH1cblxuICBvcGVuU3BlY3RyYWxNb2RhbChwYWlyOiBCaW5hcnlQYWlyRGF0YSk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlU3BlY3RyYWxQYWlyID0gcGFpcjtcbiAgICB0aGlzLnNwZWN0cmFsU29sdmVkID0gdGhpcy5zYXZlLmFuYWx5emVkUGFpcklkcy5pbmNsdWRlcyhwYWlyLmlkKTtcbiAgICB0aGlzLmFjdGl2ZU1vZGFsID0gJ3NwZWN0cmFsJztcbiAgICB0aGlzLnNjZW5lLnNldFBhdXNlZCh0cnVlKTtcblxuICAgIGNvbnN0IHJhdGlvID0gcGFpci5tYXNzU2Vjb25kYXJ5TWogLyBwYWlyLm1hc3NQcmltYXJ5TWo7XG4gICAgY29uc3QgdG90YWxNYXNzID0gcGFpci5tYXNzUHJpbWFyeU1qICsgcGFpci5tYXNzU2Vjb25kYXJ5TWo7XG4gICAgY29uc3QgcGN0QSA9IE1hdGgucm91bmQoKHBhaXIubWFzc1ByaW1hcnlNaiAvIHRvdGFsTWFzcykgKiAxMDApO1xuICAgIGNvbnN0IHBjdEIgPSAxMDAgLSBwY3RBO1xuXG4gICAgdGhpcy5zcGVjVGl0bGUudGV4dENvbnRlbnQgPSBgU3BlY3RyYWwgQnJlYWtkb3duOiAke3BhaXIuZGVzaWduYXRpb259YDtcbiAgICB0aGlzLnNwZWNNYXNzQS50ZXh0Q29udGVudCA9IGAke3BhaXIubWFzc1ByaW1hcnlNai50b0ZpeGVkKDEpfSBNX0pgO1xuICAgIHRoaXMuc3BlY01hc3NCLnRleHRDb250ZW50ID0gYCR7cGFpci5tYXNzU2Vjb25kYXJ5TWoudG9GaXhlZCgxKX0gTV9KYDtcbiAgICB0aGlzLnNwZWNNYXNzQmFyQS5zdHlsZS53aWR0aCA9IGAke3BjdEF9JWA7XG4gICAgdGhpcy5zcGVjTWFzc0JhckIuc3R5bGUud2lkdGggPSBgJHtwY3RCfSVgO1xuICAgIHRoaXMuc3BlY01hc3NSYXRpby50ZXh0Q29udGVudCA9IGAke3JhdGlvLnRvRml4ZWQoMil9ICgke3JhdGlvID49IDAuNjUgPyAnU2ltaWxhcicgOiAnVW5lcXVhbCd9KWA7XG4gICAgdGhpcy5zcGVjU2VwYXJhdGlvbi50ZXh0Q29udGVudCA9IGAke3BhaXIuc2VwYXJhdGlvbkFVfSBBVSAoJHtwYWlyLnNlcGFyYXRpb25BVSA+PSAxMDAgPyAnV2lkZScgOiAnVGlnaHQnfSlgO1xuICAgIHRoaXMuc3BlY0VjY2VudHJpY2l0eS50ZXh0Q29udGVudCA9IGAke3BhaXIuZWNjZW50cmljaXR5LnRvRml4ZWQoMil9ICgke3BhaXIuZWNjZW50cmljaXR5ID49IDAuNDUgPyAnU3RyZXRjaGVkJyA6ICdDYWxtJ30pYDtcblxuICAgIC8vIFJlbmRlciBjaGVtaWNhbCBnYXMgYnJlYWtkb3duXG4gICAgdGhpcy5zcGVjR2FzQ2hhcnQuaW5uZXJIVE1MID0gcGFpci5nYXNlc1xuICAgICAgLm1hcChcbiAgICAgICAgKGcpID0+IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJnYXMtcm93XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJnYXMtbGFiZWwtbGluZVwiPlxuICAgICAgICAgIDxzcGFuPiR7Zy5uYW1lfSAoJHtnLmZvcm11bGF9KSR7Zy5pc1JhcmVBbm9tYWx5ID8gJyBcdTI2MDUnIDogJyd9PC9zcGFuPlxuICAgICAgICAgIDxzdHJvbmcgc3R5bGU9XCJjb2xvcjoke2cuY29sb3J9XCI+JHtnLnBlcmNlbnR9JTwvc3Ryb25nPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImdhcy10cmFja1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJnYXMtZmlsbFwiIHN0eWxlPVwid2lkdGg6JHtnLnBlcmNlbnR9JTsgYmFja2dyb3VuZDoke2cuY29sb3J9O1wiPjwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PmAsXG4gICAgICApXG4gICAgICAuam9pbignJyk7XG5cbiAgICBpZiAocGFpci5hbm9tYWx5TmFtZSkge1xuICAgICAgdGhpcy5zcGVjQW5vbWFseUJveC5pbm5lckhUTUwgPSBgPHN0cm9uZz5BdG1vc3BoZXJpYyBBbm9tYWx5IEJvbnVzICgrJHtwYWlyLmFub21hbHlCb251c30gRGF0YSk6PC9zdHJvbmc+IERldGVjdGVkIDxzcGFuIGNsYXNzPVwidm9jYWItdGVybVwiIGRhdGEtdGVybT1cInZvbGF0aWxlX2Fub21hbHlcIj4ke3BhaXIuYW5vbWFseU5hbWV9PC9zcGFuPiFgO1xuICAgICAgdGhpcy5zcGVjQW5vbWFseUJveC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnYW5vbWFseScsIHsgdm9sdW1lOiAwLjU1IH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNwZWNBbm9tYWx5Qm94LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIHRoaXMuc3BlY0ZlZWRiYWNrLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3BlY0NvbnRpbnVlUm93LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuYnRuSHlwRnJhZy5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIHRoaXMuYnRuSHlwU2NhdC5kaXNhYmxlZCA9IGZhbHNlO1xuXG4gICAgdGhpcy5zcGVjdHJhbE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuY2FsUGFuZWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHN1Ym1pdENsYXNzaWZpY2F0aW9uKGNob2ljZTogT3JpZ2luSHlwb3RoZXNpcyk6IHZvaWQge1xuICAgIGNvbnN0IHBhaXIgPSB0aGlzLmFjdGl2ZVNwZWN0cmFsUGFpcjtcbiAgICBpZiAoIXBhaXIgfHwgdGhpcy5zcGVjdHJhbFNvbHZlZCkgcmV0dXJuO1xuXG4gICAgaWYgKGNob2ljZSA9PT0gcGFpci5vcmlnaW4pIHtcbiAgICAgIHRoaXMuc3BlY3RyYWxTb2x2ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5idG5IeXBGcmFnLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYnRuSHlwU2NhdC5kaXNhYmxlZCA9IHRydWU7XG5cbiAgICAgIGNvbnN0IHRyYWNlckJvbnVzID0gdGhpcy5zYXZlLmFjdGl2ZUluc3RydW1lbnRzLnRyYWplY3RvcnlfdHJhY2VyXG4gICAgICAgID8gTWF0aC5yb3VuZChwYWlyLmJhc2VSZXdhcmQgKiAwLjI1KVxuICAgICAgICA6IDA7XG4gICAgICBjb25zdCBlYXJuZWQgPSBwYWlyLmJhc2VSZXdhcmQgKyBwYWlyLmFub21hbHlCb251cyArIHRyYWNlckJvbnVzO1xuXG4gICAgICBpZiAoIXRoaXMuc2F2ZS5hbmFseXplZFBhaXJJZHMuaW5jbHVkZXMocGFpci5pZCkpIHtcbiAgICAgICAgdGhpcy5zYXZlLmFuYWx5emVkUGFpcklkcy5wdXNoKHBhaXIuaWQpO1xuICAgICAgICB0aGlzLnNhdmUucmVzZWFyY2hEYXRhICs9IGVhcm5lZDtcbiAgICAgICAgdGhpcy5zYXZlLnRvdGFsU2NvcmUgKz0gZWFybmVkO1xuICAgICAgfVxuXG4gICAgICBpZiAoIXRoaXMuc2F2ZS50dXRvcmlhbENvbXBsZXRlKSB7XG4gICAgICAgIHRoaXMuc2F2ZS50dXRvcmlhbENvbXBsZXRlID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zYXZlLnR1dG9yaWFsU3RlcCA9IDQ7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc3VjY2VzcycsIHsgdm9sdW1lOiAwLjY1IH0pO1xuXG4gICAgICBjb25zdCBib251c1BhcnRzOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgaWYgKHBhaXIuYW5vbWFseUJvbnVzID4gMCkgYm9udXNQYXJ0cy5wdXNoKGArJHtwYWlyLmFub21hbHlCb251c30gQW5vbWFseWApO1xuICAgICAgaWYgKHRyYWNlckJvbnVzID4gMCkgYm9udXNQYXJ0cy5wdXNoKGArJHt0cmFjZXJCb251c30gVHJhamVjdG9yeSBUcmFjZXJgKTtcbiAgICAgIGNvbnN0IGJvbnVzU3RyID0gYm9udXNQYXJ0cy5sZW5ndGggPiAwID8gYCAoJHtib251c1BhcnRzLmpvaW4oJywgJyl9KWAgOiAnJztcblxuICAgICAgdGhpcy5zcGVjRmVlZGJhY2suY2xhc3NOYW1lID0gJ2ZlZWRiYWNrLWJveCBzdWNjZXNzJztcbiAgICAgIHRoaXMuc3BlY0ZlZWRiYWNrLmlubmVySFRNTCA9IGA8c3Ryb25nPiske2Vhcm5lZH0gUmVzZWFyY2ggRGF0YSR7Ym9udXNTdHJ9ITwvc3Ryb25nPjxici8+JHtwYWlyLmV4cGxhbmF0aW9ufWA7XG4gICAgICB0aGlzLnNwZWNGZWVkYmFjay5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc3BlY0NvbnRpbnVlUm93LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICAgIHZvaWQgcGVyc2lzdFN1cnZleVNhdmUodGhpcy5zYXZlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdyZXRyeScsIHsgdm9sdW1lOiAwLjU1IH0pO1xuICAgICAgY29uc3QgcmF0aW8gPSAocGFpci5tYXNzU2Vjb25kYXJ5TWogLyBwYWlyLm1hc3NQcmltYXJ5TWopLnRvRml4ZWQoMik7XG4gICAgICBjb25zdCBoaW50ID1cbiAgICAgICAgcGFpci5vcmlnaW4gPT09ICdmcmFnbWVudGF0aW9uJ1xuICAgICAgICAgID8gYExvb2sgY2xvc2VseSBhdCB0aGUgY2x1ZXM6IHRoZSBCaW5hcnkgU2VwYXJhdGlvbiBpcyB3aWRlICgke3BhaXIuc2VwYXJhdGlvbkFVfSBBVSkgYW5kIHRoZSBNYXNzIFJhdGlvIGlzIGhpZ2ggKCR7cmF0aW99KSwgbGlrZSB0aW55IHR3aW4gc3RhcnMgZm9ybWluZyBmcm9tIG9uZSBnYXMgY2xvdWQuYFxuICAgICAgICAgIDogYENoZWNrIHRoZSBjbHVlcyBhZ2FpbjogdGhlIEJpbmFyeSBTZXBhcmF0aW9uIGlzIHRpZ2h0ICgke3BhaXIuc2VwYXJhdGlvbkFVfSBBVSksIHRoZSBvcmJpdCBpcyBzdHJldGNoZWQgKCR7cGFpci5lY2NlbnRyaWNpdHkudG9GaXhlZCgyKX0pLCBhbmQgdGhlIE1hc3MgUmF0aW8gaXMgdW5lcXVhbCAoJHtyYXRpb30pXHUyMDE0dHlwaWNhbCBvZiBhbiBlamVjdGVkIHBsYW5ldGFyeSBwYWlyLmA7XG5cbiAgICAgIHRoaXMuc3BlY0ZlZWRiYWNrLmNsYXNzTmFtZSA9ICdmZWVkYmFjay1ib3ggcmV0cnknO1xuICAgICAgdGhpcy5zcGVjRmVlZGJhY2suaW5uZXJIVE1MID0gYDxzdHJvbmc+Tm90IHF1aXRlIFx1MjAxNCBjaGVjayB0aGUgZXZpZGVuY2UhPC9zdHJvbmc+PGJyLz4ke2hpbnR9YDtcbiAgICAgIHRoaXMuc3BlY0ZlZWRiYWNrLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb3BlbkxhYk1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlTW9kYWwgPSAnbGFiJztcbiAgICB0aGlzLnNjZW5lLnNldFBhdXNlZCh0cnVlKTtcbiAgICB0aGlzLnJlbmRlckxhYk1vZGFsKCk7XG4gICAgdGhpcy5sYWJNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTGFiTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5sYWJEYXRhU3VtbWFyeS50ZXh0Q29udGVudCA9IGBSZXNlYXJjaCBEYXRhIEF2YWlsYWJsZTogJHt0aGlzLnNhdmUucmVzZWFyY2hEYXRhfSB8IFRvdGFsIFN1cnZleWVkOiAke3RoaXMuc2F2ZS5hbmFseXplZFBhaXJJZHMubGVuZ3RofSAvICR7QklOQVJZX1BBSVJTLmxlbmd0aH1gO1xuXG4gICAgdGhpcy5sYWJTZWN0b3JzR3JpZC5pbm5lckhUTUwgPSBTRUNUT1JTLm1hcCgoc2VjKSA9PiB7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMuc2F2ZS51bmxvY2tlZFNlY3RvcnMuaW5jbHVkZXMoc2VjLmlkKTtcbiAgICAgIGNvbnN0IGlzQ3VycmVudCA9IHRoaXMuc2F2ZS5jdXJyZW50U2VjdG9yID09PSBzZWMuaWQ7XG4gICAgICBjb25zdCBzZWNQYWlycyA9IEJJTkFSWV9QQUlSUy5maWx0ZXIoKHApID0+IHAuc2VjdG9ySWQgPT09IHNlYy5pZCk7XG4gICAgICBjb25zdCBzZWNEb25lID0gc2VjUGFpcnMuZmlsdGVyKChwKSA9PiB0aGlzLnNhdmUuYW5hbHl6ZWRQYWlySWRzLmluY2x1ZGVzKHAuaWQpKS5sZW5ndGg7XG4gICAgICBjb25zdCBjYW5BZmZvcmQgPSB0aGlzLnNhdmUucmVzZWFyY2hEYXRhID49IHNlYy51bmxvY2tDb3N0O1xuXG4gICAgICBsZXQgYWN0aW9uSHRtbCA9ICcnO1xuICAgICAgaWYgKGlzQ3VycmVudCkge1xuICAgICAgICBhY3Rpb25IdG1sID0gYDxidXR0b24gY2xhc3M9XCJidG4gYnRuLWFjdGl2ZSBidG4tc21cIiBkaXNhYmxlZD5BY3RpdmUgU2VjdG9yPC9idXR0b24+YDtcbiAgICAgIH0gZWxzZSBpZiAodW5sb2NrZWQpIHtcbiAgICAgICAgYWN0aW9uSHRtbCA9IGA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1nb2xkIGJ0bi1zbVwiIGRhdGEtdHJhdmVsLXNlY3Rvcj1cIiR7c2VjLmlkfVwiPlN1cnZleSBTZWN0b3I8L2J1dHRvbj5gO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aW9uSHRtbCA9IGA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1nb2xkIGJ0bi1zbVwiIGRhdGEtdW5sb2NrLXNlY3Rvcj1cIiR7c2VjLmlkfVwiICR7Y2FuQWZmb3JkID8gJycgOiAnZGlzYWJsZWQnfT5QdWJsaXNoIFBhcGVyICgke3NlYy51bmxvY2tDb3N0fSBEYXRhKTwvYnV0dG9uPmA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJsYWItY2FyZCAke3VubG9ja2VkID8gJ3VubG9ja2VkJyA6ICcnfVwiPlxuICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICA8aDU+JHtzZWMubmFtZX08L2g1PlxuICAgICAgICAgICAgPHAgc3R5bGU9XCJjb2xvcjp2YXIoLS1yb3NlLWJyaWdodCk7Zm9udC13ZWlnaHQ6NzAwO21hcmdpbi1ib3R0b206NHB4O1wiPiR7c2VjLnN1YnRpdGxlfSBcdTIwMjIgJHtzZWNEb25lfS8ke3NlY1BhaXJzLmxlbmd0aH0gUGFpcnM8L3A+XG4gICAgICAgICAgICA8cD4ke3NlYy5kZXNjcmlwdGlvbn08L3A+XG4gICAgICAgICAgICAke3NlYy5wYXBlclRpdGxlICYmICF1bmxvY2tlZCA/IGA8cCBzdHlsZT1cImNvbG9yOnZhcigtLWdvbGQpO21hcmdpbi10b3A6NnB4O1wiPjxlbT4ke3NlYy5wYXBlclRpdGxlfTwvZW0+PC9wPmAgOiAnJ31cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2PiR7YWN0aW9uSHRtbH08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgIH0pLmpvaW4oJycpO1xuXG4gICAgdGhpcy5sYWJJbnN0cnVtZW50c0dyaWQuaW5uZXJIVE1MID0gSU5TVFJVTUVOVFMubWFwKChpbnN0KSA9PiB7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMuc2F2ZS51bmxvY2tlZEluc3RydW1lbnRzLmluY2x1ZGVzKGluc3QuaWQpO1xuICAgICAgY29uc3QgYWN0aXZlID0gdGhpcy5zYXZlLmFjdGl2ZUluc3RydW1lbnRzW2luc3QuaWRdO1xuICAgICAgY29uc3QgY2FuQWZmb3JkID0gdGhpcy5zYXZlLnJlc2VhcmNoRGF0YSA+PSBpbnN0LmNvc3Q7XG5cbiAgICAgIGxldCBhY3Rpb25IdG1sID0gJyc7XG4gICAgICBpZiAodW5sb2NrZWQpIHtcbiAgICAgICAgYWN0aW9uSHRtbCA9IGA8YnV0dG9uIGNsYXNzPVwiYnRuICR7YWN0aXZlID8gJ2J0bi1hY3RpdmUnIDogJ2J0bi1naG9zdCd9IGJ0bi1zbVwiIGRhdGEtdG9nZ2xlLWluc3Q9XCIke2luc3QuaWR9XCI+JHthY3RpdmUgPyAnRW5hYmxlZCAoT04pJyA6ICdEaXNhYmxlZCAoT0ZGKSd9PC9idXR0b24+YDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGlvbkh0bWwgPSBgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tZ29sZCBidG4tc21cIiBkYXRhLWJ1eS1pbnN0PVwiJHtpbnN0LmlkfVwiICR7Y2FuQWZmb3JkID8gJycgOiAnZGlzYWJsZWQnfT5VbmxvY2sgKCR7aW5zdC5jb3N0fSBEYXRhKTwvYnV0dG9uPmA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJsYWItY2FyZCAke3VubG9ja2VkID8gJ3VubG9ja2VkJyA6ICcnfVwiPlxuICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICA8aDU+JHtpbnN0Lm5hbWV9PC9oNT5cbiAgICAgICAgICAgIDxwPiR7aW5zdC5kZXNjcmlwdGlvbn08L3A+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdj4ke2FjdGlvbkh0bWx9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9KS5qb2luKCcnKTtcblxuICAgIC8vIFdpcmUgZHluYW1pYyBsYWIgYnV0dG9uc1xuICAgIHRoaXMubGFiU2VjdG9yc0dyaWQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLXRyYXZlbC1zZWN0b3JdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IHNlY0lkID0gYnRuLmRhdGFzZXQudHJhdmVsU2VjdG9yIGFzIFNlY3RvcklkO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNSB9KTtcbiAgICAgICAgdGhpcy5zYXZlLmN1cnJlbnRTZWN0b3IgPSBzZWNJZDtcbiAgICAgICAgdGhpcy5zY2VuZS5sb2FkU2VjdG9yKHNlY0lkKTtcbiAgICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgICAgIHZvaWQgcGVyc2lzdFN1cnZleVNhdmUodGhpcy5zYXZlKTtcbiAgICAgICAgdGhpcy5jbG9zZUFsbE1vZGFscygpO1xuICAgICAgICB0aGlzLnNob3dUb2FzdChgQXJyaXZlZCBhdCAke1NFQ1RPUlMuZmluZCgocykgPT4gcy5pZCA9PT0gc2VjSWQpPy5uYW1lID8/IHNlY0lkfWApO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmxhYlNlY3RvcnNHcmlkLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS11bmxvY2stc2VjdG9yXScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBzZWNJZCA9IGJ0bi5kYXRhc2V0LnVubG9ja1NlY3RvciBhcyBTZWN0b3JJZDtcbiAgICAgICAgY29uc3Qgc2VjID0gU0VDVE9SUy5maW5kKChzKSA9PiBzLmlkID09PSBzZWNJZCk7XG4gICAgICAgIGlmICghc2VjIHx8IHRoaXMuc2F2ZS5yZXNlYXJjaERhdGEgPCBzZWMudW5sb2NrQ29zdCkgcmV0dXJuO1xuICAgICAgICB0aGlzLnNhdmUucmVzZWFyY2hEYXRhIC09IHNlYy51bmxvY2tDb3N0O1xuICAgICAgICBpZiAoIXRoaXMuc2F2ZS51bmxvY2tlZFNlY3RvcnMuaW5jbHVkZXMoc2VjSWQpKSB7XG4gICAgICAgICAgdGhpcy5zYXZlLnVubG9ja2VkU2VjdG9ycy5wdXNoKHNlY0lkKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnNhdmUuY3VycmVudFNlY3RvciA9IHNlY0lkO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3B1Ymxpc2gnLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgICAgICAgdGhpcy5zY2VuZS5sb2FkU2VjdG9yKHNlY0lkKTtcbiAgICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgICAgIHZvaWQgcGVyc2lzdFN1cnZleVNhdmUodGhpcy5zYXZlKTtcbiAgICAgICAgdGhpcy5jbG9zZUFsbE1vZGFscygpO1xuICAgICAgICB0aGlzLnNob3dUb2FzdChgUHVibGlzaGVkIFBhcGVyISBVbmxvY2tlZCAke3NlYy5uYW1lfWApO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmxhYkluc3RydW1lbnRzR3JpZC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtYnV5LWluc3RdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGluc3RJZCA9IGJ0bi5kYXRhc2V0LmJ1eUluc3QgYXMgSW5zdHJ1bWVudElkO1xuICAgICAgICBjb25zdCBpbnN0ID0gSU5TVFJVTUVOVFMuZmluZCgoaSkgPT4gaS5pZCA9PT0gaW5zdElkKTtcbiAgICAgICAgaWYgKCFpbnN0IHx8IHRoaXMuc2F2ZS5yZXNlYXJjaERhdGEgPCBpbnN0LmNvc3QpIHJldHVybjtcbiAgICAgICAgdGhpcy5zYXZlLnJlc2VhcmNoRGF0YSAtPSBpbnN0LmNvc3Q7XG4gICAgICAgIGlmICghdGhpcy5zYXZlLnVubG9ja2VkSW5zdHJ1bWVudHMuaW5jbHVkZXMoaW5zdElkKSkge1xuICAgICAgICAgIHRoaXMuc2F2ZS51bmxvY2tlZEluc3RydW1lbnRzLnB1c2goaW5zdElkKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnNhdmUuYWN0aXZlSW5zdHJ1bWVudHNbaW5zdElkXSA9IHRydWU7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncHVibGlzaCcsIHsgdm9sdW1lOiAwLjYgfSk7XG4gICAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgICAgICB2b2lkIHBlcnNpc3RTdXJ2ZXlTYXZlKHRoaXMuc2F2ZSk7XG4gICAgICAgIHRoaXMuY2xvc2VBbGxNb2RhbHMoKTtcbiAgICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdFBvcHVwKGluc3QucG9wdXBJZCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMubGFiSW5zdHJ1bWVudHNHcmlkLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS10b2dnbGUtaW5zdF0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgaW5zdElkID0gYnRuLmRhdGFzZXQudG9nZ2xlSW5zdCBhcyBJbnN0cnVtZW50SWQ7XG4gICAgICAgIHRoaXMudG9nZ2xlSW5zdHJ1bWVudChpbnN0SWQpO1xuICAgICAgICB0aGlzLnJlbmRlckxhYk1vZGFsKCk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb3Blbkdsb3NzYXJ5TW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVNb2RhbCA9ICdnbG9zc2FyeSc7XG4gICAgdGhpcy5zY2VuZS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgdGhpcy5nbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb3B1bGF0ZUdsb3NzYXJ5KCk6IHZvaWQge1xuICAgIHRoaXMuZ2xvc3NhcnlMaXN0LmlubmVySFRNTCA9IE9iamVjdC52YWx1ZXMoVk9DQUJVTEFSWSlcbiAgICAgIC5tYXAoXG4gICAgICAgIChlbnRyeSkgPT4gYFxuICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWl0ZW1cIj5cbiAgICAgICAgPHN0cm9uZz4ke2VudHJ5LnRlcm19PC9zdHJvbmc+XG4gICAgICAgIDxzcGFuPiR7ZW50cnkuZGVmaW5pdGlvbn08L3NwYW4+XG4gICAgICA8L2Rpdj5gLFxuICAgICAgKVxuICAgICAgLmpvaW4oJycpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQ29uY2VwdFBvcHVwKGNvbmNlcHRJZDogUG9wdXBDb25jZXB0SWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zYXZlLnNlZW5Qb3B1cHMuaW5jbHVkZXMoY29uY2VwdElkKSkgcmV0dXJuO1xuICAgIGlmICh0aGlzLmFjdGl2ZU1vZGFsICE9PSBudWxsKSByZXR1cm47XG4gICAgY29uc3QgZGVmID0gUE9QVVBfQ09OQ0VQVFNbY29uY2VwdElkXTtcbiAgICBpZiAoIWRlZikgcmV0dXJuO1xuXG4gICAgdGhpcy5zYXZlLnNlZW5Qb3B1cHMucHVzaChjb25jZXB0SWQpO1xuICAgIHZvaWQgcGVyc2lzdFN1cnZleVNhdmUodGhpcy5zYXZlKTtcblxuICAgIHRoaXMuYWN0aXZlTW9kYWwgPSAncG9wdXAnO1xuICAgIHRoaXMuc2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIHRoaXMucG9wdXBUaXRsZS50ZXh0Q29udGVudCA9IGRlZi50aXRsZTtcbiAgICB0aGlzLnBvcHVwQm9keS5pbm5lckhUTUwgPSBkZWYuaHRtbDtcbiAgICB0aGlzLnBvcHVwTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBjbG9zZUFsbE1vZGFscygpOiB2b2lkIHtcbiAgICBjb25zdCB3YXNTcGVjdHJhbFNvbHZlZCA9IHRoaXMuYWN0aXZlTW9kYWwgPT09ICdzcGVjdHJhbCcgJiYgdGhpcy5zcGVjdHJhbFNvbHZlZDtcbiAgICBjb25zdCBsYXN0UGFpckhhZEFub21hbHkgPSBCb29sZWFuKHRoaXMuYWN0aXZlU3BlY3RyYWxQYWlyPy5hbm9tYWx5TmFtZSk7XG5cbiAgICB0aGlzLnNwZWN0cmFsTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5sYWJNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmdsb3NzYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5wb3B1cE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaGlkZVZvY2FiVG9vbHRpcCgpO1xuXG4gICAgdGhpcy5hY3RpdmVNb2RhbCA9IG51bGw7XG4gICAgdGhpcy5hY3RpdmVTcGVjdHJhbFBhaXIgPSBudWxsO1xuICAgIHRoaXMuc2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB0aGlzLnN5bmNIdWQoKTtcblxuICAgIC8vIEF1dG9tYXRpY2FsbHkgdHJpZ2dlciBlZHVjYXRpb25hbCBwb3B1cHMgb24gbWlsZXN0b25lcyBhZnRlciBjbG9zaW5nIHNwZWN0cmFsIGJyZWFrZG93blxuICAgIGlmICh3YXNTcGVjdHJhbFNvbHZlZCkge1xuICAgICAgaWYgKGxhc3RQYWlySGFkQW5vbWFseSAmJiAhdGhpcy5zYXZlLnNlZW5Qb3B1cHMuaW5jbHVkZXMoJ2Fub21hbHlfYm9udXMnKSkge1xuICAgICAgICB0aGlzLnRyaWdnZXJDb25jZXB0UG9wdXAoJ2Fub21hbHlfYm9udXMnKTtcbiAgICAgIH0gZWxzZSBpZiAoXG4gICAgICAgIHRoaXMuc2F2ZS5yZXNlYXJjaERhdGEgPj0gMTIwICYmXG4gICAgICAgICF0aGlzLnNhdmUuc2VlblBvcHVwcy5pbmNsdWRlcygncHVibGlzaF9yZWFkeScpXG4gICAgICApIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdFBvcHVwKCdwdWJsaXNoX3JlYWR5Jyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93Vm9jYWJUb29sdGlwKGFuY2hvcjogSFRNTEVsZW1lbnQpOiB2b2lkIHtcbiAgICBjb25zdCBrZXkgPSBhbmNob3IuZGF0YXNldC50ZXJtO1xuICAgIGlmICgha2V5IHx8ICFWT0NBQlVMQVJZW2tleV0pIHJldHVybjtcbiAgICBjb25zdCBlbnRyeSA9IFZPQ0FCVUxBUllba2V5XTtcblxuICAgIHRoaXMudm9jYWJUaXBUaXRsZS50ZXh0Q29udGVudCA9IGVudHJ5LnRlcm07XG4gICAgdGhpcy52b2NhYlRpcEJvZHkudGV4dENvbnRlbnQgPSBlbnRyeS5kZWZpbml0aW9uO1xuICAgIHRoaXMudm9jYWJUb29sdGlwLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgY29uc3QgcmVjdCA9IGFuY2hvci5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCB0aXBSZWN0ID0gdGhpcy52b2NhYlRvb2x0aXAuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgbGVmdCA9IE1hdGgubWluKFxuICAgICAgTWF0aC5tYXgoMTIsIHJlY3QubGVmdCArIHJlY3Qud2lkdGggLyAyIC0gdGlwUmVjdC53aWR0aCAvIDIpLFxuICAgICAgd2luZG93LmlubmVyV2lkdGggLSB0aXBSZWN0LndpZHRoIC0gMTIsXG4gICAgKTtcbiAgICBjb25zdCB0b3AgPVxuICAgICAgcmVjdC50b3AgPiB0aXBSZWN0LmhlaWdodCArIDE2XG4gICAgICAgID8gcmVjdC50b3AgLSB0aXBSZWN0LmhlaWdodCAtIDEwXG4gICAgICAgIDogTWF0aC5taW4ocmVjdC5ib3R0b20gKyAxMCwgd2luZG93LmlubmVySGVpZ2h0IC0gdGlwUmVjdC5oZWlnaHQgLSAxMik7XG5cbiAgICB0aGlzLnZvY2FiVG9vbHRpcC5zdHlsZS5sZWZ0ID0gYCR7bGVmdH1weGA7XG4gICAgdGhpcy52b2NhYlRvb2x0aXAuc3R5bGUudG9wID0gYCR7dG9wfXB4YDtcbiAgfVxuXG4gIHByaXZhdGUgaGlkZVZvY2FiVG9vbHRpcCgpOiB2b2lkIHtcbiAgICB0aGlzLnZvY2FiVG9vbHRpcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHNob3dUb2FzdChtZXNzYWdlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0QmFubmVyLnRleHRDb250ZW50ID0gbWVzc2FnZTtcbiAgICB0aGlzLnRvYXN0QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVyKTtcbiAgICB9XG4gICAgdGhpcy50b2FzdFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy50b2FzdEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudG9hc3RUaW1lciA9IG51bGw7XG4gICAgfSwgMzIwMCk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLGdCQUFNLElBQUksVUFBVSxpQ0FBaUM7QUFBQSxRQUN2RDtBQUVBLFlBQUksV0FBVyxJQUFJLEdBQUcsSUFBSSxXQUFXLFNBQVMsSUFBSSxHQUM5QyxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxFQUFHLFNBQVEsUUFBUSxHQUFHLElBQUksVUFBVSxRQUFRO0FBQUEsaUJBQzNELENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRSxHQUFJLFNBQVEsUUFBUSxHQUFHLEVBQUUsS0FBSyxRQUFRO0FBQUEsWUFDaEUsU0FBUSxRQUFRLEdBQUcsSUFBSSxDQUFDLFFBQVEsUUFBUSxHQUFHLEdBQUcsUUFBUTtBQUUzRCxlQUFPO0FBQUEsTUFDVDtBQVNBLGVBQVMsV0FBVyxTQUFTLEtBQUs7QUFDaEMsWUFBSSxFQUFFLFFBQVEsaUJBQWlCLEVBQUcsU0FBUSxVQUFVLElBQUksT0FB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LFVBQ3pCLFFBQVEsV0FBVyxTQUFTO0FBQUEsVUFDNUIsYUFBYSxJQUFJLGVBQWU7QUFBQSxVQUNoQyxRQUFRLFdBQVcsaUJBQWlCO0FBQUEsUUFDdEM7QUFBQSxNQUNGO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLEtBQUssV0FBVyxJQUFJLEdBQUcsQ0FBQztBQUN2RCxjQUFNLEtBQUssVUFBVTtBQUNyQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIscUJBQVcsZUFBZSxFQUFFO0FBQUEsUUFDOUI7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQ04sbUJBQVcsVUFBVSxJQUFJO0FBQUEsTUFDM0I7QUFBQSxNQUNBLFNBQVM7QUFDUCxtQkFBVyxVQUFVLEtBQUs7QUFBQSxNQUM1QjtBQUFBLE1BQ0Esb0JBQW9CLFFBQWdCO0FBQ2xDLGNBQU0sT0FBTyxhQUFhLEtBQUssQ0FBQyxNQUFNLEVBQUUsT0FBTyxNQUFNO0FBQ3JELFlBQUksTUFBTTtBQUNSLGNBQUksa0JBQWtCLElBQUk7QUFBQSxRQUM1QjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBR0EsU0FBSztBQUFBLEVBQ1A7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
