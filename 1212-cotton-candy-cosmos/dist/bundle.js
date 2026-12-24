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

  // ../tmp/pf-build-phaser-shim-FcBPtC/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-FcBPtC/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/CosmosScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data/scienceData.ts
  var WORLD_PRESETS = [
    {
      id: "kepler-51b",
      name: "Kepler-51b",
      nickname: "Cotton-Puff",
      coreRadiusEarth: 1.32,
      initialRadiusEarth: 7.1,
      coreMassEarth: 1.9,
      initialEnvMassEarth: 0.25,
      orbitalPeriodDays: 45.2,
      tintHex: 16754392,
      description: "A classic super-puff! Nearly as wide as Saturn, yet weighing only twice as much as Earth."
    },
    {
      id: "kepler-51c",
      name: "Kepler-51c",
      nickname: "Sugar-Cloud",
      coreRadiusEarth: 1.4,
      initialRadiusEarth: 9,
      coreMassEarth: 3.6,
      initialEnvMassEarth: 0.4,
      orbitalPeriodDays: 85.3,
      tintHex: 14070015,
      description: "An ultra-fluffy world puffed up by warm hydrogen gas and swirling high-altitude haze."
    },
    {
      id: "kepler-51d",
      name: "Kepler-51d",
      nickname: "Foam-Giant",
      coreRadiusEarth: 1.36,
      initialRadiusEarth: 9.7,
      coreMassEarth: 5.1,
      initialEnvMassEarth: 0.6,
      orbitalPeriodDays: 130.2,
      tintHex: 16762536,
      description: "Bigger than Saturn but lighter than Styrofoam! Its thick haze keeps it looking extra giant."
    }
  ];
  var SPECTRAL_ELEMENTS = [
    {
      id: "hydrogen",
      symbol: "H\u2082",
      name: "Hydrogen Gas",
      wavelengthNm: "656 nm (H-alpha)",
      colorHex: 16745928,
      cssColor: "#ff9fd6",
      rewardRp: 25,
      fact: "Hydrogen is the lightest element in the universe. Young-star UV light heats it up fast so it escapes into space like steam from a kettle!"
    },
    {
      id: "helium",
      symbol: "He",
      name: "Helium Tail",
      wavelengthNm: "1083 nm (Near-IR)",
      colorHex: 16769162,
      cssColor: "#ffe08a",
      rewardRp: 25,
      fact: "Escaping helium forms a giant glowing comet-like tail behind super-puff planets, helping astronomers measure how fast the air is blowing away!"
    },
    {
      id: "methane_haze",
      symbol: "CH\u2084",
      name: "Photochemical Haze",
      wavelengthNm: "1400 nm (Smog Band)",
      colorHex: 9434588,
      cssColor: "#8ff5dc",
      rewardRp: 30,
      fact: "Sunlight breaks methane into tiny floating soot-like particles. This high-altitude haze blocks light and makes the planet look way bigger than its rocky core!"
    }
  ];
  var SCIENCE_CONCEPTS = {
    super_puff: {
      id: "super_puff",
      badge: "Concept 1 \xB7 Exoplanet Density",
      title: 'What Is a "Super-Puff" Planet?',
      explanation: "Super-puffs are young exoplanets that are as wide as Jupiter or Saturn, but have only a few times Earth\u2019s mass. That gives them a bulk density below 0.1 g/cm\xB3!",
      everydayAnalogy: "Think of a giant cloud of cotton candy or a block of Styrofoam (~0.05 g/cm\xB3). Earth\u2019s rock and iron core is over 100 times denser (5.5 g/cm\xB3)!"
    },
    photoevaporation: {
      id: "photoevaporation",
      badge: "Concept 2 \xB7 Atmospheric Escape",
      title: "Stellar UV Photoevaporation",
      explanation: "Young stars blast out intense ultraviolet (UV) radiation during their first 100 million years. That UV energy heats the top of a planet\u2019s hydrogen atmosphere until the gas moves fast enough to escape gravity!",
      everydayAnalogy: "It\u2019s like pointing a warm hair dryer at a scoop of cotton candy \u2014 the fluffy outer layers melt and blow away into a trailing wind stream."
    },
    photochemical_haze: {
      id: "photochemical_haze",
      badge: "Concept 3 \xB7 Optical Illusion",
      title: "High-Altitude Photochemical Haze",
      explanation: "When UV light hits methane gas high in the atmosphere, it creates wispy photochemical smog. This haze floats far above the planet, blocking starlight and making the planet look extra puffy!",
      everydayAnalogy: "Just like a fluffy winter coat makes you look wider than you really are, high-altitude haze makes a small rocky planet look giant through a telescope."
    },
    radius_valley: {
      id: "radius_valley",
      badge: "Concept 4 \xB7 The Cosmic Gap",
      title: "The Fulton Radius Valley (1.5\u20132.0 R\u2295)",
      explanation: "When astronomers measured thousands of exoplanets, they found a mysterious gap: lots of rocky Super-Earths (< 1.5 Earth radii) and puffy Sub-Neptunes (> 2.0 Earth radii), but very few in between!",
      everydayAnalogy: "Once UV wind strips a planet down to 2.0 R\u2295, the last bit of light hydrogen vanishes quickly \u2014 so planets zip right across the valley instead of stopping inside it."
    },
    super_earth_core: {
      id: "super_earth_core",
      badge: "Concept 5 \xB7 Transformation Complete",
      title: "Rocky Super-Earth Exposed!",
      explanation: "After millions of years of UV photoevaporation, your super-puff lost its cotton-candy hydrogen shell. All that remains is the dense rocky-and-icy core underneath \u2014 now a Super-Earth!",
      everydayAnalogy: "Like finishing a giant cotton-candy cone and discovering the sturdy paper cone at the center \u2014 much smaller, but way denser!"
    },
    spectrometer: {
      id: "spectrometer",
      badge: "Concept 6 \xB7 Real-World Tool",
      title: "How a Spectrometer Reads Gas Clouds",
      explanation: "Every gas absorbs its own special colors (wavelengths) of starlight like a barcode. Astronomers aim space spectrometers at escaping gas clouds to identify Hydrogen, Helium, and Methane haze!",
      everydayAnalogy: "It\u2019s like shining a flashlight through colored jellybeans \u2014 each gas leaves its own unmistakable color fingerprint in the light."
    }
  };
  var TUTORIAL_STEPS = [
    {
      stepNumber: 1,
      title: "Welcome, Exoplanet Physicist!",
      body: 'Meet Kepler-51b \u2014 a "super-puff" planet lighter than cotton candy! Look at its tiny rocky core hidden inside that huge pastel hydrogen cloud. Tap the planet to hear it squeak!'
    },
    {
      stepNumber: 2,
      title: "Crank Up the Young-Star UV Wind",
      body: "Drag the Stellar UV Output slider on the bottom left to blast glowing UV streams across the cosmos. You can also adjust Atmospheric Haze to see how smog puffs up the planet."
    },
    {
      stepNumber: 3,
      title: "Watch 100 Million Years Unfold",
      body: "Press \u25B6 Play (or drag the 100 Myr Timeline) and watch the dot on the Fulton Radius Valley chart dive from Sub-Neptune (> 2.0 R\u2295) across the Valley Gap down to a rocky Super-Earth (< 1.5 R\u2295)!"
    },
    {
      stepNumber: 4,
      title: "Scan the Escaping Gas Cloud!",
      body: "Click Scan Gas to launch your Spectrometer Probe. Move or tap the scanner over the glowing H\u2082, He, and CH\u2084 gas packets drifting behind the planet to earn Research Points!"
    }
  ];
  var CATALOG_EXOPLANETS = (() => {
    const dots = [];
    let seed = 1337;
    const rand = () => {
      seed = seed * 16807 % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 34; i++) {
      dots.push({
        xNorm: 0.08 + rand() * 0.86,
        radiusEarth: 0.95 + rand() * 0.52
      });
    }
    for (let i = 0; i < 36; i++) {
      const isSuperPuff = rand() < 0.22;
      dots.push({
        xNorm: 0.06 + rand() * 0.88,
        radiusEarth: isSuperPuff ? 4.5 + rand() * 5.2 : 2.08 + rand() * 2.1
      });
    }
    for (let i = 0; i < 5; i++) {
      dots.push({
        xNorm: 0.15 + rand() * 0.7,
        radiusEarth: 1.58 + rand() * 0.34
      });
    }
    return dots;
  })();

  // src/physics/photoevaporation.ts
  function getPresetById(id) {
    return WORLD_PRESETS.find((p) => p.id === id) ?? WORLD_PRESETS[0];
  }
  function evaluatePlanetAt(preset, uvOutput, hazeDensity, timeMyr) {
    const t = Math.max(0, Math.min(100, timeMyr));
    const uv = Math.max(0.2, Math.min(3, uvOutput));
    const haze = Math.max(0, Math.min(1, hazeDensity));
    const doseFactor = (Math.pow(1 + t / 18, 0.42) - 1) / (Math.pow(1 + 100 / 18, 0.42) - 1);
    const gravityHold = Math.pow(preset.coreMassEarth / 2.2, 0.35);
    const hazeShield = 1 - 0.18 * haze;
    const stripStrength = uv * 1.18 * hazeShield / gravityHold;
    const rawRemaining = Math.exp(-2.85 * stripStrength * doseFactor);
    let envelopeFraction = rawRemaining;
    if (envelopeFraction < 0.14) {
      const norm = Math.max(0, (envelopeFraction - 0.02) / 0.12);
      envelopeFraction = 0.14 * Math.pow(norm, 1.85);
    }
    envelopeFraction = Math.max(0, Math.min(1, envelopeFraction));
    const baseEnvThickness = preset.initialRadiusEarth - preset.coreRadiusEarth;
    const hazeBoost = 1 + 0.32 * (haze - 0.5) * Math.pow(envelopeFraction, 0.45);
    const envelopeRadiusEarth = Math.max(0, baseEnvThickness * Math.pow(envelopeFraction, 0.62) * hazeBoost);
    const radiusEarth = Math.max(preset.coreRadiusEarth, preset.coreRadiusEarth + envelopeRadiusEarth);
    const massEarth = preset.coreMassEarth + preset.initialEnvMassEarth * envelopeFraction;
    const densityGcm3 = massEarth / Math.pow(radiusEarth, 3) * 5.51;
    const instantUvFlux = uv / Math.pow(1 + t / 24, 0.65);
    const massLossRate = envelopeFraction > 4e-3 ? Math.min(1, 0.18 + 0.36 * instantUvFlux * Math.pow(envelopeFraction, 0.35)) : 0;
    const { zone, zoneLabel } = classifyZone(radiusEarth, densityGcm3);
    const densityComparison = describeDensity(densityGcm3);
    return {
      timeMyr: t,
      radiusEarth,
      coreRadiusEarth: preset.coreRadiusEarth,
      envelopeRadiusEarth,
      massEarth,
      densityGcm3,
      envelopeFraction,
      massLossRate,
      zone,
      zoneLabel,
      densityComparison
    };
  }
  function classifyZone(radiusEarth, densityGcm3) {
    if (radiusEarth < 1.5) {
      return { zone: "super-earth", zoneLabel: "Super-Earth" };
    }
    if (radiusEarth <= 2) {
      return { zone: "radius-valley", zoneLabel: "Radius Valley!" };
    }
    if (densityGcm3 < 0.12 && radiusEarth > 3.5) {
      return { zone: "super-puff", zoneLabel: "Super-Puff" };
    }
    return { zone: "sub-neptune", zoneLabel: "Sub-Neptune" };
  }
  function describeDensity(densityGcm3) {
    if (densityGcm3 < 0.05) {
      return "Lighter than Cotton Candy (0.05 g/cm\xB3)!";
    }
    if (densityGcm3 < 0.09) {
      return "Fluffy as Styrofoam (~0.05 g/cm\xB3)!";
    }
    if (densityGcm3 < 0.35) {
      return "Soft as a Marshmallow (~0.25 g/cm\xB3)!";
    }
    if (densityGcm3 < 1.1) {
      return "Lighter than Water (1.0 g/cm\xB3) \u2014 it would float!";
    }
    if (densityGcm3 < 3.2) {
      return "Dense Icy Sub-Neptune (~2.0 g/cm\xB3)";
    }
    return "Solid Rocky Super-Earth (~5.5 g/cm\xB3)!";
  }
  function sampleTrajectory(preset, uvOutput, hazeDensity, steps = 50) {
    const out = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps * 100;
      out.push(evaluatePlanetAt(preset, uvOutput, hazeDensity, t));
    }
    return out;
  }

  // src/scenes/CosmosScene.ts
  var CosmosScene = class extends import_phaser.default.Scene {
    bus = new eventemitter3_default();
    params = {
      presetId: "kepler-51b",
      uvOutput: 1.4,
      hazeDensity: 0.65,
      timeMyr: 0,
      playing: false,
      speedMyrPerSec: 6.5
    };
    snapshot = evaluatePlanetAt(
      getPresetById("kepler-51b"),
      1.4,
      0.65,
      0
    );
    spectroActive = false;
    scannedElements = /* @__PURE__ */ new Set();
    // Scene display objects (recreated in create())
    bgTile;
    uvGraphics;
    gasGraphics;
    spectroGraphics;
    starGlowOuter;
    starGlowInner;
    starSprite;
    planetContainer;
    hazeHalo;
    puffOuter;
    puffInner;
    coreSprite;
    probeSprite;
    probePos = { x: 640, y: 360 };
    probeTarget = { x: 640, y: 360 };
    cursors;
    wasd;
    // Dynamic layout coordinates
    viewW = 1280;
    viewH = 720;
    starX = 180;
    starY = 360;
    planetX = 560;
    planetY = 360;
    baseScale = 1;
    // VFX pools
    uvStreaks = [];
    gasPuffs = [];
    packets = [];
    elapsedSec = 0;
    wobbleAmp = 0;
    wobbleTime = 0;
    gasSpawnAccum = 0;
    lastPingSec = 0;
    lastSwooshSec = 0;
    boundResize;
    constructor() {
      super({ key: "CosmosScene" });
    }
    preload() {
      this.load.image("cosmos_bg", "assets/backgrounds/cosmos_bg.png");
      this.load.image("young_star", "assets/sprites/young_star.png");
      this.load.image("planet_core", "assets/sprites/planet_core.png");
      this.load.image("cotton_puff_cloud", "assets/sprites/cotton_puff_cloud.png");
      this.load.image("spectrometer_probe", "assets/sprites/spectrometer_probe.png");
    }
    create() {
      this.elapsedSec = 0;
      this.wobbleAmp = 0;
      this.uvStreaks = [];
      this.gasPuffs = [];
      this.bgTile = this.add.tileSprite(0, 0, this.scale.width, this.scale.height, "cosmos_bg").setOrigin(0, 0);
      this.bgTile.setDepth(0);
      this.uvGraphics = this.add.graphics().setDepth(2);
      this.starGlowOuter = this.add.circle(0, 0, 140, 13073919, 0.16).setDepth(3);
      this.starGlowInner = this.add.circle(0, 0, 95, 16769162, 0.25).setDepth(3);
      this.starSprite = this.add.image(0, 0, "young_star").setDepth(4);
      this.gasGraphics = this.add.graphics().setDepth(5);
      this.planetContainer = this.add.container(0, 0).setDepth(6);
      this.hazeHalo = this.add.circle(0, 0, 100, 16757734, 0.18);
      this.puffOuter = this.add.image(0, 0, "cotton_puff_cloud").setAlpha(0.76);
      this.puffInner = this.add.image(0, 0, "cotton_puff_cloud").setAlpha(0.62);
      this.coreSprite = this.add.image(0, 0, "planet_core");
      this.planetContainer.add([this.hazeHalo, this.puffOuter, this.puffInner, this.coreSprite]);
      this.coreSprite.setInteractive({ useHandCursor: true });
      this.puffOuter.setInteractive({ useHandCursor: true });
      const onPlanetPoke = () => {
        if (this.spectroActive) return;
        this.triggerPlanetWobble(0.18);
        this.bus.emit("planet-squeak");
      };
      this.coreSprite.on("pointerdown", onPlanetPoke);
      this.puffOuter.on("pointerdown", onPlanetPoke);
      this.spectroGraphics = this.add.graphics().setDepth(10);
      this.probeSprite = this.add.image(0, 0, "spectrometer_probe").setDepth(12).setVisible(false);
      this.initSpectralPackets();
      this.input.on("pointermove", (p) => {
        if (this.spectroActive) {
          this.probeTarget.x = p.x;
          this.probeTarget.y = p.y;
        }
      });
      this.input.on("pointerdown", (p) => {
        if (this.spectroActive) {
          this.probeTarget.x = p.x;
          this.probeTarget.y = p.y;
        }
      });
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = {
          W: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          A: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          S: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          D: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D)
        };
      }
      for (let i = 0; i < 42; i++) {
        this.uvStreaks.push(this.createUvStreak(true));
      }
      this.applyLayout(this.scale.width, this.scale.height);
      this.boundResize = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.boundResize);
      this.events.once("shutdown", () => {
        if (this.boundResize) {
          this.scale.off("resize", this.boundResize);
        }
        this.packets.forEach((pk) => pk.labelText?.destroy());
        this.packets = [];
      });
      this.recomputeSnapshot();
      this.bus.emit("scene-ready");
    }
    initSpectralPackets() {
      this.packets.forEach((pk) => pk.labelText?.destroy());
      const offsets = [
        { ox: 120, oy: -55 },
        { ox: 185, oy: 12 },
        { ox: 135, oy: 68 }
      ];
      this.packets = SPECTRAL_ELEMENTS.map((el, i) => {
        const label = this.add.text(0, 0, el.symbol, {
          fontFamily: '"Lilita One", sans-serif',
          fontSize: "18px",
          color: "#ffffff",
          stroke: "#1c1038",
          strokeThickness: 4
        }).setOrigin(0.5).setDepth(11).setVisible(false);
        return {
          id: el.id,
          symbol: el.symbol,
          colorHex: el.colorHex,
          x: 0,
          y: 0,
          baseOffsetX: offsets[i].ox,
          baseOffsetY: offsets[i].oy,
          phase: i * 2.1,
          scanProgress: this.scannedElements.has(el.id) ? 1 : 0,
          scanned: this.scannedElements.has(el.id),
          labelText: label
        };
      });
    }
    applyLayout(w, h) {
      this.viewW = Math.max(320, w);
      this.viewH = Math.max(300, h);
      if (this.bgTile) {
        this.bgTile.setSize(this.viewW, this.viewH);
        const scaleY = this.viewH / 1024;
        this.bgTile.setTileScale(scaleY, scaleY);
      }
      const isPortrait = this.viewH > this.viewW * 1.08;
      this.baseScale = Math.max(0.55, Math.min(1.15, Math.min(this.viewW / 1100, this.viewH / 640)));
      if (isPortrait) {
        this.starX = this.viewW * 0.14;
        this.starY = this.viewH * 0.48;
        this.planetX = this.viewW * 0.56;
        this.planetY = this.viewH * 0.48;
      } else {
        const rightReserve = this.viewW > 720 ? 310 : 40;
        const playW = this.viewW - rightReserve;
        this.starX = Math.max(76, playW * 0.17);
        this.starY = this.viewH * 0.45;
        this.planetX = Math.max(this.starX + 165, playW * 0.57);
        this.planetY = this.viewH * 0.45;
      }
      if (this.starSprite) {
        this.starSprite.setPosition(this.starX, this.starY);
        this.starGlowOuter.setPosition(this.starX, this.starY);
        this.starGlowInner.setPosition(this.starX, this.starY);
      }
      if (this.planetContainer) {
        this.planetContainer.setPosition(this.planetX, this.planetY);
      }
      if (!this.spectroActive) {
        this.probePos.x = this.planetX + 145 * this.baseScale;
        this.probePos.y = this.planetY - 20;
        this.probeTarget.x = this.probePos.x;
        this.probeTarget.y = this.probePos.y;
      }
    }
    setParams(partial) {
      const prevUv = this.params.uvOutput;
      const prevPreset = this.params.presetId;
      Object.assign(this.params, partial);
      if (partial.uvOutput !== void 0 && Math.abs(partial.uvOutput - prevUv) > 0.15) {
        this.triggerPlanetWobble(0.09);
        if (this.elapsedSec - this.lastSwooshSec > 0.45) {
          this.lastSwooshSec = this.elapsedSec;
          this.bus.emit("uv-swoosh");
        }
      }
      if (partial.presetId && partial.presetId !== prevPreset) {
        this.triggerPlanetWobble(0.16);
        this.bus.emit("planet-squeak");
      }
      this.recomputeSnapshot();
    }
    setSpectrometerActive(active) {
      this.spectroActive = active;
      if (this.probeSprite) {
        this.probeSprite.setVisible(active);
      }
      this.packets.forEach((pk) => pk.labelText?.setVisible(active));
      if (active) {
        this.probeTarget.x = this.planetX + 150 * this.baseScale;
        this.probeTarget.y = this.planetY;
        this.probePos.x = this.probeTarget.x;
        this.probePos.y = this.probeTarget.y;
      } else if (this.spectroGraphics) {
        this.spectroGraphics.clear();
      }
    }
    syncScannedElements(ids) {
      this.scannedElements = new Set(ids);
      for (const pk of this.packets) {
        if (this.scannedElements.has(pk.id)) {
          pk.scanned = true;
          pk.scanProgress = 1;
        }
      }
    }
    triggerPlanetWobble(intensity = 0.14) {
      this.wobbleAmp = Math.min(0.24, Math.max(this.wobbleAmp, intensity));
    }
    recomputeSnapshot() {
      const preset = getPresetById(this.params.presetId);
      const prevZone = this.snapshot.zone;
      this.snapshot = evaluatePlanetAt(
        preset,
        this.params.uvOutput,
        this.params.hazeDensity,
        this.params.timeMyr
      );
      this.bus.emit("snapshot-updated", this.snapshot, prevZone);
    }
    createUvStreak(randomX) {
      const colors = [13929471, 9234431, 16769162, 16754402];
      const spreadY = Math.min(this.viewH * 0.42, 230 * this.baseScale);
      return {
        x: randomX ? this.starX + Math.random() * (this.viewW - this.starX) : this.starX + 36 * this.baseScale,
        y: this.starY + (Math.random() - 0.5) * 2 * spreadY,
        vx: 210 + Math.random() * 190,
        len: 28 + Math.random() * 52,
        alpha: 0.25 + Math.random() * 0.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        wavePhase: Math.random() * Math.PI * 2,
        waveAmp: 4 + Math.random() * 10
      };
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    /**
     * Deterministic simulation step (called by Phaser update and window.game.sim).
     */
    stepSimulation(dt) {
      this.elapsedSec += dt;
      if (this.params.playing) {
        const nextT = this.params.timeMyr + this.params.speedMyrPerSec * dt;
        if (nextT >= 100) {
          this.params.timeMyr = 100;
          this.params.playing = false;
          this.recomputeSnapshot();
          this.bus.emit("timeline-finished");
        } else {
          this.params.timeMyr = nextT;
          this.recomputeSnapshot();
        }
      }
      if (this.bgTile) {
        this.bgTile.tilePositionX += (10 + this.params.uvOutput * 6) * dt;
      }
      const uvNorm = (this.params.uvOutput - 0.2) / 2.8;
      const starPulse = 1 + Math.sin(this.elapsedSec * (2.6 + uvNorm * 3.5)) * (0.03 + uvNorm * 0.04);
      const starScale = (0.38 + uvNorm * 0.09) * this.baseScale * starPulse;
      if (this.starSprite) {
        this.starSprite.setScale(starScale);
        this.starSprite.setRotation(Math.sin(this.elapsedSec * 0.7) * 0.06);
        this.starGlowOuter.setScale((0.85 + uvNorm * 0.55) * this.baseScale * starPulse);
        this.starGlowOuter.setAlpha(0.12 + uvNorm * 0.16);
        this.starGlowInner.setScale((0.85 + uvNorm * 0.35) * this.baseScale * starPulse);
        this.starGlowInner.setAlpha(0.18 + uvNorm * 0.18);
      }
      this.updateUvStreaks(dt, uvNorm);
      this.updatePlanetVisuals(dt, uvNorm);
      this.updateGasTail(dt);
      if (this.spectroActive) {
        this.updateSpectrometer(dt);
      }
      this.bus.emit("frame-tick", dt);
    }
    updateUvStreaks(dt, uvNorm) {
      const speedMult = 0.65 + uvNorm * 1.45;
      const activeCount = Math.floor(16 + uvNorm * 26);
      this.uvGraphics.clear();
      for (let i = 0; i < this.uvStreaks.length; i++) {
        const s = this.uvStreaks[i];
        if (i >= activeCount) continue;
        s.x += s.vx * speedMult * dt;
        s.wavePhase += 4.5 * dt;
        const drawY = s.y + Math.sin(s.wavePhase) * s.waveAmp;
        if (s.x - s.len > this.viewW + 40) {
          const fresh = this.createUvStreak(false);
          this.uvStreaks[i] = fresh;
          continue;
        }
        const lineW = (1.6 + uvNorm * 2.2) * this.baseScale;
        const alpha = Math.min(0.88, s.alpha * (0.55 + uvNorm * 0.75));
        this.uvGraphics.lineStyle(lineW, s.color, alpha);
        this.uvGraphics.beginPath();
        this.uvGraphics.moveTo(s.x - s.len * (0.7 + uvNorm * 0.6), drawY);
        this.uvGraphics.lineTo(s.x, drawY + Math.cos(s.wavePhase) * 2.5);
        this.uvGraphics.strokePath();
        this.uvGraphics.fillStyle(16777215, alpha * 0.8);
        this.uvGraphics.fillCircle(s.x, drawY, lineW * 0.75);
      }
    }
    updatePlanetVisuals(dt, uvNorm) {
      if (!this.planetContainer) return;
      this.wobbleTime += dt * 11;
      this.wobbleAmp = Math.max(0, this.wobbleAmp - dt * 0.32);
      const bobY = Math.sin(this.elapsedSec * 1.9) * 8 * this.baseScale;
      this.planetContainer.setPosition(this.planetX, this.planetY + bobY);
      const preset = getPresetById(this.params.presetId);
      const snap = this.snapshot;
      const coreScale = 0.115 * this.baseScale * (snap.coreRadiusEarth / 1.32);
      this.coreSprite.setScale(coreScale);
      this.coreSprite.setRotation(this.elapsedSec * 0.08);
      const envFrac = Math.max(0, Math.min(1, (snap.radiusEarth - snap.coreRadiusEarth) / 8.8));
      const puffBaseScale = envFrac > 8e-3 ? (0.13 + envFrac * 0.44) * this.baseScale : 0;
      const flutter = Math.sin(this.elapsedSec * (4.2 + uvNorm * 4)) * (0.014 + uvNorm * 0.012);
      const squash = Math.sin(this.wobbleTime) * this.wobbleAmp;
      const scaleX = puffBaseScale * (1 + squash + flutter);
      const scaleY = puffBaseScale * (1 - squash * 0.85 - flutter * 0.6);
      this.puffOuter.setVisible(puffBaseScale > 0.01);
      this.puffInner.setVisible(puffBaseScale > 0.01);
      this.hazeHalo.setVisible(puffBaseScale > 0.01);
      if (puffBaseScale > 0.01) {
        this.puffOuter.setScale(scaleX, scaleY);
        this.puffOuter.setRotation(this.elapsedSec * 0.16);
        this.puffOuter.setTint(preset.tintHex);
        this.puffOuter.setAlpha(Math.min(0.84, 0.34 + envFrac * 0.42 + this.params.hazeDensity * 0.14));
        this.puffInner.setScale(scaleX * 0.78, scaleY * 0.78);
        this.puffInner.setRotation(-this.elapsedSec * 0.24);
        this.puffInner.setAlpha(Math.min(0.7, 0.26 + envFrac * 0.36));
        const haloRadius = puffBaseScale * 265;
        this.hazeHalo.setRadius(haloRadius);
        this.hazeHalo.setFillStyle(
          this.params.hazeDensity > 0.5 ? 16759014 : 13215743,
          0.08 + this.params.hazeDensity * 0.18 * envFrac
        );
      }
    }
    updateGasTail(dt) {
      const snap = this.snapshot;
      const preset = getPresetById(this.params.presetId);
      const puffVisualRadius = Math.max(26, snap.radiusEarth / 9.5 * 115) * this.baseScale;
      if (snap.massLossRate > 0.02) {
        const ratePerSec = 8 + snap.massLossRate * 26;
        this.gasSpawnAccum += ratePerSec * dt;
        while (this.gasSpawnAccum >= 1 && this.gasPuffs.length < 95) {
          this.gasSpawnAccum -= 1;
          const angle = (Math.random() - 0.5) * 1.7;
          const palette = [preset.tintHex, 16762602, 14203135, 10287074];
          this.gasPuffs.push({
            x: this.planetX + Math.cos(angle) * puffVisualRadius * 0.75,
            y: this.planetY + Math.sin(angle) * puffVisualRadius * 0.75,
            vx: (68 + snap.massLossRate * 115 + Math.random() * 45) * this.baseScale,
            vy: (Math.random() - 0.5) * 34 * this.baseScale + Math.sin(angle) * 22,
            scale: (9 + Math.random() * 18) * this.baseScale * (0.55 + snap.envelopeFraction * 0.6),
            maxLife: 1.5 + Math.random() * 1.4,
            life: 0,
            color: palette[Math.floor(Math.random() * palette.length)],
            rotSpeed: (Math.random() - 0.5) * 2,
            rot: Math.random() * Math.PI * 2
          });
        }
      }
      this.gasGraphics.clear();
      for (let i = this.gasPuffs.length - 1; i >= 0; i--) {
        const p = this.gasPuffs[i];
        p.life += dt;
        if (p.life >= p.maxLife || p.x > this.viewW + 60) {
          this.gasPuffs.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt + Math.sin(this.elapsedSec * 3 + i) * 10 * dt;
        const t = p.life / p.maxLife;
        const alpha = Math.sin(Math.PI * t) * 0.45;
        const r = p.scale * (0.75 + t * 0.95);
        this.gasGraphics.fillStyle(p.color, alpha);
        this.gasGraphics.fillCircle(p.x, p.y, r);
        this.gasGraphics.fillStyle(16777215, alpha * 0.35);
        this.gasGraphics.fillCircle(p.x - r * 0.25, p.y - r * 0.25, r * 0.45);
      }
    }
    updateSpectrometer(dt) {
      const moveSpeed = 360 * dt;
      let dx = 0;
      let dy = 0;
      if (this.cursors?.left.isDown || this.wasd?.A.isDown) dx -= 1;
      if (this.cursors?.right.isDown || this.wasd?.D.isDown) dx += 1;
      if (this.cursors?.up.isDown || this.wasd?.W.isDown) dy -= 1;
      if (this.cursors?.down.isDown || this.wasd?.S.isDown) dy += 1;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (pad) {
        if (Math.abs(pad.axes[0] || 0) > 0.2) dx += pad.axes[0];
        if (Math.abs(pad.axes[1] || 0) > 0.2) dy += pad.axes[1];
      }
      if (dx !== 0 || dy !== 0) {
        this.probeTarget.x = import_phaser.default.Math.Clamp(this.probeTarget.x + dx * moveSpeed, 40, this.viewW - 40);
        this.probeTarget.y = import_phaser.default.Math.Clamp(this.probeTarget.y + dy * moveSpeed, 70, this.viewH - 90);
      }
      const lerp = Math.min(1, dt * 11);
      this.probePos.x += (this.probeTarget.x - this.probePos.x) * lerp;
      this.probePos.y += (this.probeTarget.y - this.probePos.y) * lerp;
      const probeOffset = 46 * this.baseScale;
      this.probeSprite.setPosition(this.probePos.x + probeOffset, this.probePos.y);
      this.probeSprite.setScale(0.32 * this.baseScale);
      this.spectroGraphics.clear();
      this.spectroGraphics.fillStyle(9234431, 0.14);
      this.spectroGraphics.beginPath();
      this.spectroGraphics.moveTo(this.probePos.x + probeOffset - 22 * this.baseScale, this.probePos.y - 8 * this.baseScale);
      this.spectroGraphics.lineTo(this.probePos.x - 28 * this.baseScale, this.probePos.y - 28 * this.baseScale);
      this.spectroGraphics.lineTo(this.probePos.x - 28 * this.baseScale, this.probePos.y + 28 * this.baseScale);
      this.spectroGraphics.lineTo(this.probePos.x + probeOffset - 22 * this.baseScale, this.probePos.y + 8 * this.baseScale);
      this.spectroGraphics.closePath();
      this.spectroGraphics.fillPath();
      const reticleR = 36 * this.baseScale;
      this.spectroGraphics.lineStyle(2.5, 9234431, 0.9);
      this.spectroGraphics.strokeCircle(this.probePos.x, this.probePos.y, reticleR);
      this.spectroGraphics.lineStyle(1.5, 16777215, 0.6);
      this.spectroGraphics.strokeCircle(this.probePos.x, this.probePos.y, reticleR * 0.55);
      for (const pk of this.packets) {
        pk.phase += dt * 1.45;
        pk.x = this.planetX + (pk.baseOffsetX + Math.sin(pk.phase * 0.9) * 26) * this.baseScale;
        pk.y = this.planetY + (pk.baseOffsetY + Math.cos(pk.phase * 1.2) * 20) * this.baseScale;
        const pkRadius = 28 * this.baseScale;
        const dist = import_phaser.default.Math.Distance.Between(this.probePos.x, this.probePos.y, pk.x, pk.y);
        const inRange = dist < reticleR + pkRadius * 0.7;
        if (inRange && !pk.scanned) {
          pk.scanProgress = Math.min(1, pk.scanProgress + dt * 0.95);
          if (this.elapsedSec - this.lastPingSec > 0.24) {
            this.lastPingSec = this.elapsedSec;
            this.bus.emit("scan-ping");
          }
          if (pk.scanProgress >= 1) {
            pk.scanned = true;
            this.scannedElements.add(pk.id);
            this.bus.emit("element-scanned", pk.id);
          }
        } else if (!pk.scanned) {
          pk.scanProgress = Math.max(0, pk.scanProgress - dt * 0.45);
        }
        const pulse = 1 + Math.sin(this.elapsedSec * 4 + pk.phase) * 0.1;
        this.spectroGraphics.fillStyle(pk.colorHex, pk.scanned ? 0.24 : 0.38);
        this.spectroGraphics.fillCircle(pk.x, pk.y, pkRadius * pulse);
        this.spectroGraphics.lineStyle(2.5, pk.scanned ? 16777215 : pk.colorHex, pk.scanned ? 0.95 : 0.85);
        this.spectroGraphics.strokeCircle(pk.x, pk.y, pkRadius * 0.82);
        if (pk.scanProgress > 0 && !pk.scanned) {
          this.spectroGraphics.lineStyle(5, 16777215, 0.95);
          this.spectroGraphics.beginPath();
          this.spectroGraphics.arc(
            pk.x,
            pk.y,
            pkRadius * 1.08,
            -Math.PI / 2,
            -Math.PI / 2 + Math.PI * 2 * pk.scanProgress,
            false
          );
          this.spectroGraphics.strokePath();
        }
        if (pk.labelText) {
          pk.labelText.setPosition(pk.x, pk.y);
          pk.labelText.setText(pk.scanned ? `\u2713 ${pk.symbol}` : pk.symbol);
        }
      }
    }
    getProbePosition() {
      return { x: Math.round(this.probePos.x), y: Math.round(this.probePos.y) };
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

  // src/ui/RadiusValleyChart.ts
  var RadiusValleyChart = class {
    canvas;
    ctx;
    onScrub;
    dragging = false;
    // Chart inner plot margins (CSS px)
    pad = { left: 34, right: 12, top: 14, bottom: 22 };
    minR = 0.85;
    maxR = 12.5;
    constructor(canvas, onScrub) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not initialize 2D context for RadiusValleyChart");
      this.ctx = ctx;
      this.onScrub = onScrub;
      this.bindInput();
    }
    bindInput() {
      const scrubFromEvent = (e) => {
        const rect = this.canvas.getBoundingClientRect();
        if (rect.width <= 0) return;
        const xCss = e.clientX - rect.left;
        const plotW = Math.max(1, rect.width - this.pad.left - this.pad.right);
        const frac = Math.max(0, Math.min(1, (xCss - this.pad.left) / plotW));
        this.onScrub(Math.round(frac * 200) / 2);
      };
      this.canvas.addEventListener("pointerdown", (e) => {
        this.dragging = true;
        this.canvas.setPointerCapture(e.pointerId);
        scrubFromEvent(e);
      });
      this.canvas.addEventListener("pointermove", (e) => {
        if (this.dragging) scrubFromEvent(e);
      });
      const endDrag = () => {
        this.dragging = false;
      };
      this.canvas.addEventListener("pointerup", endDrag);
      this.canvas.addEventListener("pointercancel", endDrag);
    }
    radiusToY(r, plotTop, plotH) {
      const clamped = Math.max(this.minR, Math.min(this.maxR, r));
      const logMin = Math.log10(this.minR);
      const logMax = Math.log10(this.maxR);
      const norm = (Math.log10(clamped) - logMin) / (logMax - logMin);
      return plotTop + plotH * (1 - norm);
    }
    render(trajectory, current, pulseTimeSec) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = this.canvas.clientWidth || 286;
      const cssH = this.canvas.clientHeight || 175;
      const targetW = Math.round(cssW * dpr);
      const targetH = Math.round(cssH * dpr);
      if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
        this.canvas.width = targetW;
        this.canvas.height = targetH;
      }
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, cssW, cssH);
      const { left, right, top, bottom } = this.pad;
      const plotW = Math.max(10, cssW - left - right);
      const plotH = Math.max(10, cssH - top - bottom);
      const y20 = this.radiusToY(2, top, plotH);
      const y15 = this.radiusToY(1.5, top, plotH);
      ctx.fillStyle = "rgba(255, 159, 214, 0.11)";
      ctx.fillRect(left, top, plotW, y20 - top);
      ctx.fillStyle = "rgba(255, 224, 138, 0.22)";
      ctx.fillRect(left, y20, plotW, y15 - y20);
      ctx.fillStyle = "rgba(143, 245, 220, 0.11)";
      ctx.fillRect(left, y15, plotW, top + plotH - y15);
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "rgba(255, 224, 138, 0.65)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(left, y20);
      ctx.lineTo(left + plotW, y20);
      ctx.moveTo(left, y15);
      ctx.lineTo(left + plotW, y15);
      ctx.stroke();
      ctx.restore();
      for (const dot of CATALOG_EXOPLANETS) {
        const dx = left + dot.xNorm * plotW;
        const dy = this.radiusToY(dot.radiusEarth, top, plotH);
        ctx.fillStyle = dot.radiusEarth < 1.5 ? "rgba(143, 245, 220, 0.34)" : dot.radiusEarth > 2 ? "rgba(255, 175, 224, 0.34)" : "rgba(255, 224, 138, 0.32)";
        ctx.beginPath();
        ctx.arc(dx, dy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(left, top);
      ctx.lineTo(left, top + plotH);
      ctx.lineTo(left + plotW, top + plotH);
      ctx.stroke();
      ctx.font = '10px "Varela Round", sans-serif';
      ctx.fillStyle = "#d2c6f0";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (const tickR of [1, 1.5, 2, 4, 8]) {
        const ty = this.radiusToY(tickR, top, plotH);
        ctx.fillText(`${tickR}`, left - 5, ty);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
        ctx.beginPath();
        ctx.moveTo(left, ty);
        ctx.lineTo(left + plotW, ty);
        ctx.stroke();
      }
      ctx.textBaseline = "top";
      for (const tTick of [0, 50, 100]) {
        const tx = left + tTick / 100 * plotW;
        ctx.textAlign = tTick === 0 ? "left" : tTick === 100 ? "right" : "center";
        ctx.fillText(`${tTick} Myr`, tx, top + plotH + 5);
      }
      ctx.font = 'bold 9.5px "Varela Round", sans-serif';
      ctx.fillStyle = "rgba(255, 236, 175, 0.92)";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText("RADIUS VALLEY", left + plotW - 4, (y15 + y20) * 0.5);
      ctx.save();
      ctx.font = '10px "Varela Round", sans-serif';
      ctx.fillStyle = "#ffbce3";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText("R\u2295", 4, 2);
      ctx.restore();
      if (trajectory.length > 1) {
        ctx.save();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
        ctx.lineWidth = 2;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        trajectory.forEach((pt, idx) => {
          const px = left + pt.timeMyr / 100 * plotW;
          const py = this.radiusToY(pt.radiusEarth, top, plotH);
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
        ctx.restore();
        const grad = ctx.createLinearGradient(left, top, left + plotW, top + plotH);
        grad.addColorStop(0, "#ff9fd6");
        grad.addColorStop(0.55, "#ffe08a");
        grad.addColorStop(1, "#8ff5dc");
        ctx.save();
        ctx.strokeStyle = grad;
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.beginPath();
        let started = false;
        for (const pt of trajectory) {
          if (pt.timeMyr > current.timeMyr) break;
          const px = left + pt.timeMyr / 100 * plotW;
          const py = this.radiusToY(pt.radiusEarth, top, plotH);
          if (!started) {
            ctx.moveTo(px, py);
            started = true;
          } else {
            ctx.lineTo(px, py);
          }
        }
        const curX2 = left + current.timeMyr / 100 * plotW;
        const curY2 = this.radiusToY(current.radiusEarth, top, plotH);
        if (!started) ctx.moveTo(curX2, curY2);
        else ctx.lineTo(curX2, curY2);
        ctx.stroke();
        ctx.restore();
      }
      const curX = left + current.timeMyr / 100 * plotW;
      const curY = this.radiusToY(current.radiusEarth, top, plotH);
      const pulse = 7 + Math.sin(pulseTimeSec * 5.2) * 2.2;
      ctx.fillStyle = "rgba(255, 224, 138, 0.35)";
      ctx.beginPath();
      ctx.arc(curX, curY, pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#ff6ec7";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(curX, curY, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  };

  // src/ui/HudController.ts
  var SAVE_KEY = "cotton_candy_cosmos_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    researchPoints: 0,
    discoveredConcepts: [],
    scannedElements: [],
    tutorialCompleted: false
  };
  var HudController = class {
    scene;
    audio;
    chart;
    screen = "title";
    save = structuredClone(DEFAULT_SAVE);
    tutorialIndex = 0;
    tutorialVisible = false;
    modalOpen = false;
    pulseClock = 0;
    audioLoaded = false;
    audioUnlocked = false;
    stopAutoSave;
    // Cached DOM references
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start-game");
    hudRoot = document.getElementById("hud-root");
    presetPills = document.getElementById("preset-pills");
    rpBadge = document.getElementById("rp-badge");
    guideCount = document.getElementById("guide-count");
    btnFieldGuide = document.getElementById("btn-field-guide");
    btnMute = document.getElementById("btn-mute");
    btnToggleChart = document.getElementById("btn-toggle-chart");
    chartPanel = document.getElementById("chart-panel");
    hudPlanetName = document.getElementById("hud-planet-name");
    hudZoneChip = document.getElementById("hud-zone-chip");
    hudDensity = document.getElementById("hud-density");
    hudDensityCompare = document.getElementById("hud-density-compare");
    hudRadius = document.getElementById("hud-radius");
    hudTime = document.getElementById("hud-time");
    hudEnv = document.getElementById("hud-env");
    sliderUv = document.getElementById("slider-uv");
    valUv = document.getElementById("val-uv");
    sliderHaze = document.getElementById("slider-haze");
    valHaze = document.getElementById("val-haze");
    sliderTime = document.getElementById("slider-time");
    valTime = document.getElementById("val-time");
    btnPlayPause = document.getElementById("btn-play-pause");
    btnRewind = document.getElementById("btn-rewind");
    btnSpectro = document.getElementById("btn-spectro");
    spectroBar = document.getElementById("spectro-bar");
    tutorialBanner = document.getElementById("tutorial-banner");
    tutStepTag = document.getElementById("tut-step-tag");
    tutBody = document.getElementById("tut-body");
    btnTutNext = document.getElementById("btn-tut-next");
    btnTutSkip = document.getElementById("btn-tut-skip");
    scienceModal = document.getElementById("science-modal");
    modalCardContent = document.getElementById("modal-card-content");
    constructor(scene) {
      this.scene = scene;
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "ccc_muted",
        defaultSfxMinGapMs: 70
      });
      const chartCanvas = document.getElementById("valley-chart-canvas");
      this.chart = new RadiusValleyChart(chartCanvas, (timeMyr) => {
        this.scene.setParams({ timeMyr, playing: false });
        this.updatePlayButton();
      });
      this.buildPresetButtons();
      this.bindDomEvents();
      this.bindSceneEvents();
      this.hydrateSave();
      this.updateMuteIcon();
    }
    async hydrateSave() {
      try {
        const loaded = await loadState(SAVE_KEY, DEFAULT_SAVE);
        if (loaded && typeof loaded === "object") {
          this.save = {
            ...structuredClone(DEFAULT_SAVE),
            ...loaded,
            researchPoints: Number.isFinite(loaded.researchPoints) ? loaded.researchPoints : 0,
            discoveredConcepts: Array.isArray(loaded.discoveredConcepts) ? loaded.discoveredConcepts : [],
            scannedElements: Array.isArray(loaded.scannedElements) ? loaded.scannedElements : [],
            tutorialCompleted: Boolean(loaded.tutorialCompleted)
          };
        }
      } catch {
        this.save = structuredClone(DEFAULT_SAVE);
      }
      this.scene.syncScannedElements(this.save.scannedElements);
      this.refreshProgressBadges();
      this.refreshSpectroChips();
      this.stopAutoSave = registerAutoSave(() => ({ [SAVE_KEY]: this.save }), {
        intervalMs: 12e3
      });
    }
    persistSave() {
      saveState(SAVE_KEY, this.save).catch(() => {
      });
    }
    async unlockAndStartAudio() {
      if (!this.audioUnlocked) {
        this.audioUnlocked = true;
        await this.audio.unlock();
      }
      if (!this.audioLoaded) {
        this.audioLoaded = true;
        await this.audio.load({
          bgm: "assets/audio/cosmos_bgm.mp3",
          uv_swoosh: "assets/audio/uv_swoosh.wav",
          planet_squeak: "assets/audio/planet_squeak.wav",
          ui_click: "assets/audio/ui_click.wav",
          scan_chime: "assets/audio/scan_chime.wav",
          discovery: "assets/audio/discovery.wav",
          scan_ping: "assets/audio/scan_ping.wav"
        });
      }
      this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
    }
    playClick() {
      if (this.audioLoaded) this.audio.playSfx("ui_click", { volume: 0.55, jitter: 0.08 });
    }
    buildPresetButtons() {
      this.presetPills.innerHTML = "";
      for (const preset of WORLD_PRESETS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `pill-btn${preset.id === this.scene.params.presetId ? " active" : ""}`;
        btn.textContent = `${preset.name}`;
        btn.title = `${preset.name} (${preset.nickname})`;
        btn.dataset.presetId = preset.id;
        btn.addEventListener("click", () => {
          this.playClick();
          this.scene.setParams({ presetId: preset.id, timeMyr: 0, playing: false });
          this.updatePresetActive();
          this.updatePlayButton();
        });
        this.presetPills.appendChild(btn);
      }
    }
    updatePresetActive() {
      const btns = this.presetPills.querySelectorAll(".pill-btn");
      btns.forEach((b) => {
        b.classList.toggle("active", b.dataset.presetId === this.scene.params.presetId);
      });
    }
    startGame() {
      if (this.screen === "playing") return;
      this.screen = "playing";
      this.titleOverlay.classList.add("hidden");
      this.hudRoot.classList.remove("hidden");
      this.unlockAndStartAudio().then(() => {
        this.playClick();
      });
      if (!this.save.tutorialCompleted) {
        this.tutorialIndex = 0;
        this.showTutorialStep(0);
      } else {
        this.unlockConcept("super_puff", false);
      }
      this.syncHudFromSnapshot(this.scene.snapshot);
    }
    bindDomEvents() {
      this.btnStart.addEventListener("click", () => this.startGame());
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) this.startGame();
      });
      this.sliderUv.addEventListener("input", () => {
        const uv = parseFloat(this.sliderUv.value);
        this.scene.setParams({ uvOutput: uv });
        this.valUv.textContent = `${uv.toFixed(1)}\xD7 UV`;
        if (uv >= 2) {
          this.unlockConcept("photoevaporation", true);
        }
        if (this.tutorialVisible && this.tutorialIndex === 1) {
          this.showTutorialStep(2);
        }
      });
      this.sliderHaze.addEventListener("input", () => {
        const pct = parseFloat(this.sliderHaze.value);
        this.scene.setParams({ hazeDensity: pct / 100 });
        this.valHaze.textContent = `${Math.round(pct)}%`;
        this.unlockConcept("photochemical_haze", true);
      });
      this.sliderTime.addEventListener("input", () => {
        const t = parseFloat(this.sliderTime.value);
        this.scene.setParams({ timeMyr: t, playing: false });
        this.updatePlayButton();
      });
      this.btnPlayPause.addEventListener("click", () => {
        this.playClick();
        const willPlay = !this.scene.params.playing;
        if (willPlay && this.scene.params.timeMyr >= 99.5) {
          this.scene.setParams({ timeMyr: 0, playing: true });
        } else {
          this.scene.setParams({ playing: willPlay });
        }
        this.updatePlayButton();
        if (willPlay) {
          this.unlockConcept("photoevaporation", false);
          if (this.tutorialVisible && this.tutorialIndex === 2) {
            this.showTutorialStep(3);
          }
        }
      });
      this.btnRewind.addEventListener("click", () => {
        this.playClick();
        this.scene.setParams({ timeMyr: 0, playing: false });
        this.updatePlayButton();
      });
      this.btnSpectro.addEventListener("click", () => {
        this.playClick();
        this.toggleSpectrometer();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.toggleMute();
        this.updateMuteIcon();
      });
      this.btnFieldGuide.addEventListener("click", () => {
        this.playClick();
        this.openFieldGuideModal();
      });
      this.btnToggleChart.addEventListener("click", () => {
        this.playClick();
        this.chartPanel.classList.toggle("mobile-collapsed");
      });
      this.btnTutNext.addEventListener("click", () => {
        this.playClick();
        if (this.tutorialIndex < TUTORIAL_STEPS.length - 1) {
          this.showTutorialStep(this.tutorialIndex + 1);
        } else {
          this.finishTutorial();
        }
      });
      this.btnTutSkip.addEventListener("click", () => {
        this.playClick();
        this.finishTutorial();
      });
    }
    toggleSpectrometer(force) {
      const next = force !== void 0 ? force : !this.scene.spectroActive;
      this.scene.setSpectrometerActive(next);
      this.btnSpectro.classList.toggle("active", next);
      this.btnSpectro.textContent = next ? "Exit Scan" : "Scan Gas";
      this.spectroBar.classList.toggle("hidden", !next);
      if (next) {
        this.unlockConcept("spectrometer", true);
        if (this.tutorialVisible && this.tutorialIndex === 3) {
          this.finishTutorial();
        }
      }
    }
    bindSceneEvents() {
      this.scene.bus.on("snapshot-updated", (snap, prevZone) => {
        this.syncHudFromSnapshot(snap);
        if (this.screen === "playing" && !this.tutorialVisible) {
          if (snap.zone === "radius-valley" && prevZone !== "radius-valley") {
            this.unlockConcept("radius_valley", true);
          } else if (snap.zone === "super-earth" && prevZone !== "super-earth") {
            this.unlockConcept("super_earth_core", true);
          }
        }
      });
      this.scene.bus.on("timeline-finished", () => {
        this.updatePlayButton();
      });
      this.scene.bus.on("planet-squeak", () => {
        if (this.audioLoaded) this.audio.playSfx("planet_squeak", { volume: 0.7, jitter: 0.14 });
        if (this.screen === "playing") {
          this.unlockConcept("super_puff", !this.tutorialVisible);
        }
      });
      this.scene.bus.on("uv-swoosh", () => {
        if (this.audioLoaded) this.audio.playSfx("uv_swoosh", { volume: 0.52, jitter: 0.12 });
      });
      this.scene.bus.on("scan-ping", () => {
        if (this.audioLoaded) this.audio.playSfx("scan_ping", { volume: 0.42, jitter: 0.08 });
      });
      this.scene.bus.on("element-scanned", (elemId) => {
        const info = SPECTRAL_ELEMENTS.find((e) => e.id === elemId);
        if (!info) return;
        if (this.audioLoaded) this.audio.playSfx("scan_chime", { volume: 0.78 });
        if (!this.save.scannedElements.includes(elemId)) {
          this.save.scannedElements.push(elemId);
          this.save.researchPoints += info.rewardRp;
          this.persistSave();
        }
        this.refreshProgressBadges();
        this.refreshSpectroChips();
        this.openSpectralDiscoveryModal(info.name, info.symbol, info.wavelengthNm, info.fact, info.rewardRp);
      });
    }
    showTutorialStep(index) {
      this.tutorialIndex = index;
      this.tutorialVisible = true;
      const step = TUTORIAL_STEPS[index];
      this.tutStepTag.textContent = `Lab Step ${step.stepNumber} of ${TUTORIAL_STEPS.length} \xB7 ${step.title}`;
      this.tutBody.textContent = step.body;
      this.btnTutNext.textContent = index === TUTORIAL_STEPS.length - 1 ? "Got It! \u2713" : "Next \u2192";
      this.tutorialBanner.classList.remove("hidden");
    }
    finishTutorial() {
      this.tutorialVisible = false;
      this.tutorialBanner.classList.add("hidden");
      this.save.tutorialCompleted = true;
      this.unlockConcept("super_puff", false);
      this.persistSave();
    }
    unlockConcept(id, showPopup) {
      const isNew = !this.save.discoveredConcepts.includes(id);
      if (isNew) {
        this.save.discoveredConcepts.push(id);
        this.save.researchPoints += 15;
        this.persistSave();
        this.refreshProgressBadges();
        if (showPopup && !this.modalOpen) {
          if (this.audioLoaded) this.audio.playSfx("discovery", { volume: 0.65 });
          this.openConceptModal(id);
        }
      }
    }
    openConceptModal(id) {
      const c = SCIENCE_CONCEPTS[id];
      if (!c) return;
      this.modalOpen = true;
      this.modalCardContent.innerHTML = `
      <div class="modal-badge">${c.badge}</div>
      <h2 class="modal-title">${c.title}</h2>
      <p class="modal-text">${c.explanation}</p>
      <div class="modal-analogy"><strong>Everyday Comparison:</strong> ${c.everydayAnalogy}</div>
      <div class="modal-footer">
        <button id="btn-modal-close" class="mini-ctrl-btn" type="button">Awesome! (+15 RP)</button>
      </div>
    `;
      this.scienceModal.classList.remove("hidden");
      document.getElementById("btn-modal-close")?.addEventListener("click", () => {
        this.playClick();
        this.closeModal();
      });
    }
    openSpectralDiscoveryModal(name, symbol, wavelength, fact, rp) {
      this.modalOpen = true;
      this.modalCardContent.innerHTML = `
      <div class="modal-badge">Spectrometer Match \xB7 ${wavelength}</div>
      <h2 class="modal-title">${symbol} \u2014 ${name} Detected!</h2>
      <p class="modal-text">${fact}</p>
      <div class="modal-analogy"><strong>Lab Reward:</strong> +${rp} Research Points logged to your Exoplanet Field Guide!</div>
      <div class="modal-footer">
        <button id="btn-modal-close" class="mini-ctrl-btn" type="button">Keep Scanning \u2192</button>
      </div>
    `;
      this.scienceModal.classList.remove("hidden");
      document.getElementById("btn-modal-close")?.addEventListener("click", () => {
        this.playClick();
        this.closeModal();
      });
    }
    openFieldGuideModal() {
      this.modalOpen = true;
      const allIds = Object.keys(SCIENCE_CONCEPTS);
      const itemsHtml = allIds.map((id) => {
        const c = SCIENCE_CONCEPTS[id];
        const unlocked = this.save.discoveredConcepts.includes(id);
        return `
          <div class="guide-item${unlocked ? "" : " locked"}">
            <h4>${unlocked ? "\u2605 " : "\u{1F512} "}${c.title}</h4>
            <p>${unlocked ? `${c.explanation} ${c.everydayAnalogy}` : "Keep experimenting with UV wind, haze, the timeline, and the spectrometer to discover this concept!"}</p>
          </div>
        `;
      }).join("");
      this.modalCardContent.innerHTML = `
      <div class="modal-badge">K\u201312 Atmospheric Escape Field Guide</div>
      <h2 class="modal-title">Science Notebook (${this.save.discoveredConcepts.length}/${allIds.length})</h2>
      <div class="guide-list">${itemsHtml}</div>
      <div class="modal-footer">
        <button id="btn-restart-tut" class="mini-ctrl-btn secondary" type="button">Replay Tutorial</button>
        <button id="btn-modal-close" class="mini-ctrl-btn" type="button">Close Guide</button>
      </div>
    `;
      this.scienceModal.classList.remove("hidden");
      document.getElementById("btn-modal-close")?.addEventListener("click", () => {
        this.playClick();
        this.closeModal();
      });
      document.getElementById("btn-restart-tut")?.addEventListener("click", () => {
        this.playClick();
        this.closeModal();
        this.showTutorialStep(0);
      });
    }
    closeModal() {
      this.modalOpen = false;
      this.scienceModal.classList.add("hidden");
    }
    updatePlayButton() {
      this.btnPlayPause.textContent = this.scene.params.playing ? "\u275A\u275A Pause" : "\u25B6 Play";
    }
    updateMuteIcon() {
      this.btnMute.textContent = this.audio.isMuted() ? "Muted" : "Sound";
    }
    refreshProgressBadges() {
      this.rpBadge.textContent = `\u2605 ${this.save.researchPoints} RP`;
      this.guideCount.textContent = `${this.save.discoveredConcepts.length}/6`;
    }
    refreshSpectroChips() {
      const chips = this.spectroBar.querySelectorAll(".elem-chip");
      chips.forEach((chip) => {
        const id = chip.dataset.elem;
        const found = this.save.scannedElements.includes(id);
        chip.classList.toggle("found", found);
      });
    }
    syncHudFromSnapshot(snap) {
      const preset = getPresetById(this.scene.params.presetId);
      this.hudPlanetName.textContent = `${preset.name} \xB7 ${preset.nickname}`;
      this.hudZoneChip.textContent = snap.zoneLabel;
      this.hudZoneChip.className = `zone-chip zone-${snap.zone}`;
      this.hudDensity.textContent = snap.densityGcm3 < 1 ? snap.densityGcm3.toFixed(2) : snap.densityGcm3.toFixed(1);
      this.hudDensityCompare.textContent = snap.densityComparison;
      this.hudRadius.textContent = `${snap.radiusEarth.toFixed(2)} R\u2295`;
      this.hudTime.textContent = `${snap.timeMyr.toFixed(0)} Myr`;
      this.hudEnv.textContent = `${Math.round(snap.envelopeFraction * 100)}%`;
      this.sliderUv.value = String(this.scene.params.uvOutput);
      this.valUv.textContent = `${this.scene.params.uvOutput.toFixed(1)}\xD7 UV`;
      this.sliderHaze.value = String(Math.round(this.scene.params.hazeDensity * 100));
      this.valHaze.textContent = `${Math.round(this.scene.params.hazeDensity * 100)}%`;
      this.sliderTime.value = String(snap.timeMyr);
      this.valTime.textContent = `${snap.timeMyr.toFixed(1)} / 100 Myr`;
      const trajectory = sampleTrajectory(preset, this.scene.params.uvOutput, this.scene.params.hazeDensity, 50);
      this.chart.render(trajectory, snap, this.pulseClock);
    }
    tickVisuals(dt) {
      this.pulseClock += dt;
      if (this.screen === "playing") {
        const preset = getPresetById(this.scene.params.presetId);
        const trajectory = sampleTrajectory(preset, this.scene.params.uvOutput, this.scene.params.hazeDensity, 50);
        this.chart.render(trajectory, this.scene.snapshot, this.pulseClock);
      }
    }
    dispose() {
      this.stopAutoSave?.();
      this.audio.dispose();
    }
  };

  // src/main.ts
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
  async function boot() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const cosmosScene = new CosmosScene();
    const hud = new HudController(cosmosScene);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#140f2d",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [cosmosScene],
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      }
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    cosmosScene.bus.on("frame-tick", (dt) => {
      hud.tickVisuals(dt);
    });
    const handle = {
      get state() {
        const snap = cosmosScene.snapshot;
        const probe = cosmosScene.getProbePosition();
        return {
          screen: hud.screen,
          score: hud.save.researchPoints,
          lives: 3,
          player: {
            x: probe.x,
            y: probe.y,
            spectroActive: cosmosScene.spectroActive
          },
          presetId: cosmosScene.params.presetId,
          timeMyr: Math.round(snap.timeMyr * 10) / 10,
          uvOutput: cosmosScene.params.uvOutput,
          hazeDensity: cosmosScene.params.hazeDensity,
          radiusEarth: Math.round(snap.radiusEarth * 100) / 100,
          densityGcm3: Math.round(snap.densityGcm3 * 1e3) / 1e3,
          zone: snap.zone,
          discoveredCount: hud.save.discoveredConcepts.length,
          scannedCount: hud.save.scannedElements.length
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          cosmosScene.stepSimulation(dt);
          hud.tickVisuals(dt);
        }
      },
      pause() {
        cosmosScene.setParams({ playing: false });
        game.loop.sleep();
      },
      resume() {
        game.loop.wake();
      },
      startGame() {
        hud.startGame();
      },
      setUv(uv) {
        cosmosScene.setParams({ uvOutput: uv });
      },
      setHaze(haze) {
        cosmosScene.setParams({ hazeDensity: haze });
      },
      setTime(myr) {
        cosmosScene.setParams({ timeMyr: myr });
      },
      toggleSpectrometer(force) {
        hud.toggleSpectrometer(force);
      }
    };
    window.game = handle;
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUZjQlB0Qy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvc2NlbmVzL0Nvc21vc1NjZW5lLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL2RhdGEvc2NpZW5jZURhdGEudHMiLCAiLi4vc3JjL3BoeXNpY3MvcGhvdG9ldmFwb3JhdGlvbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL3VpL1JhZGl1c1ZhbGxleUNoYXJ0LnRzIiwgIi4uL3NyYy91aS9IdWRDb250cm9sbGVyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBDb3Ntb3NTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Nvc21vc1NjZW5lJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL3VpL0h1ZENvbnRyb2xsZXInO1xuaW1wb3J0IHsgR2FtZUhhbmRsZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyB1bmtub3duIGFzIHsgcmVuZGVyTm9kZXM/OiB7IGdldE5vZGU/OiAoazogc3RyaW5nKSA9PiBhbnkgfSB9KT8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKTtcbiAgY29uc3QgdGV4dHVyZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdUZXh0dXJlclRpbGVTcHJpdGUnKTtcbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQpIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uICh0aGlzOiBhbnksIGN0eDogYW55LCBnbzogYW55LCBlbDogYW55KSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmLnUwID09PSAwICYmXG4gICAgICBmLnYwID09PSAxICYmXG4gICAgICBmLnUxID09PSAxICYmXG4gICAgICBmLnYxID09PSAwO1xuICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgaWYgKGh3UmVwZWF0KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgZXZlbiBpZiBmb250IHJlYWRpbmVzcyByZWplY3RzXG4gICAgfVxuICB9XG5cbiAgY29uc3QgY29zbW9zU2NlbmUgPSBuZXcgQ29zbW9zU2NlbmUoKTtcbiAgY29uc3QgaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIoY29zbW9zU2NlbmUpO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzE0MGYyZCcsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW2Nvc21vc1NjZW5lXSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQsXG4gICAgfSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIC8vIEtlZXAgY2hhcnQgcHVsc2UgYW5pbWF0aW9uIHJ1bm5pbmcgY2xlYW5seSBvbiBzY2VuZSBzdGVwXG4gIGNvc21vc1NjZW5lLmJ1cy5vbignZnJhbWUtdGljaycsIChkdDogbnVtYmVyKSA9PiB7XG4gICAgaHVkLnRpY2tWaXN1YWxzKGR0KTtcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyAmIGluc3BlY3Rpb25cbiAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIGNvbnN0IHNuYXAgPSBjb3Ntb3NTY2VuZS5zbmFwc2hvdDtcbiAgICAgIGNvbnN0IHByb2JlID0gY29zbW9zU2NlbmUuZ2V0UHJvYmVQb3NpdGlvbigpO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuOiBodWQuc2NyZWVuLFxuICAgICAgICBzY29yZTogaHVkLnNhdmUucmVzZWFyY2hQb2ludHMsXG4gICAgICAgIGxpdmVzOiAzLFxuICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICB4OiBwcm9iZS54LFxuICAgICAgICAgIHk6IHByb2JlLnksXG4gICAgICAgICAgc3BlY3Ryb0FjdGl2ZTogY29zbW9zU2NlbmUuc3BlY3Ryb0FjdGl2ZSxcbiAgICAgICAgfSxcbiAgICAgICAgcHJlc2V0SWQ6IGNvc21vc1NjZW5lLnBhcmFtcy5wcmVzZXRJZCxcbiAgICAgICAgdGltZU15cjogTWF0aC5yb3VuZChzbmFwLnRpbWVNeXIgKiAxMCkgLyAxMCxcbiAgICAgICAgdXZPdXRwdXQ6IGNvc21vc1NjZW5lLnBhcmFtcy51dk91dHB1dCxcbiAgICAgICAgaGF6ZURlbnNpdHk6IGNvc21vc1NjZW5lLnBhcmFtcy5oYXplRGVuc2l0eSxcbiAgICAgICAgcmFkaXVzRWFydGg6IE1hdGgucm91bmQoc25hcC5yYWRpdXNFYXJ0aCAqIDEwMCkgLyAxMDAsXG4gICAgICAgIGRlbnNpdHlHY20zOiBNYXRoLnJvdW5kKHNuYXAuZGVuc2l0eUdjbTMgKiAxMDAwKSAvIDEwMDAsXG4gICAgICAgIHpvbmU6IHNuYXAuem9uZSxcbiAgICAgICAgZGlzY292ZXJlZENvdW50OiBodWQuc2F2ZS5kaXNjb3ZlcmVkQ29uY2VwdHMubGVuZ3RoLFxuICAgICAgICBzY2FubmVkQ291bnQ6IGh1ZC5zYXZlLnNjYW5uZWRFbGVtZW50cy5sZW5ndGgsXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgY29zbW9zU2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgICBodWQudGlja1Zpc3VhbHMoZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBjb3Ntb3NTY2VuZS5zZXRQYXJhbXMoeyBwbGF5aW5nOiBmYWxzZSB9KTtcbiAgICAgIGdhbWUubG9vcC5zbGVlcCgpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgZ2FtZS5sb29wLndha2UoKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIGh1ZC5zdGFydEdhbWUoKTtcbiAgICB9LFxuICAgIHNldFV2KHV2OiBudW1iZXIpIHtcbiAgICAgIGNvc21vc1NjZW5lLnNldFBhcmFtcyh7IHV2T3V0cHV0OiB1diB9KTtcbiAgICB9LFxuICAgIHNldEhhemUoaGF6ZTogbnVtYmVyKSB7XG4gICAgICBjb3Ntb3NTY2VuZS5zZXRQYXJhbXMoeyBoYXplRGVuc2l0eTogaGF6ZSB9KTtcbiAgICB9LFxuICAgIHNldFRpbWUobXlyOiBudW1iZXIpIHtcbiAgICAgIGNvc21vc1NjZW5lLnNldFBhcmFtcyh7IHRpbWVNeXI6IG15ciB9KTtcbiAgICB9LFxuICAgIHRvZ2dsZVNwZWN0cm9tZXRlcihmb3JjZT86IGJvb2xlYW4pIHtcbiAgICAgIGh1ZC50b2dnbGVTcGVjdHJvbWV0ZXIoZm9yY2UpO1xuICAgIH0sXG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG59XG5cbmJvb3QoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgU1BFQ1RSQUxfRUxFTUVOVFMgfSBmcm9tICcuLi9kYXRhL3NjaWVuY2VEYXRhJztcbmltcG9ydCB7IGV2YWx1YXRlUGxhbmV0QXQsIGdldFByZXNldEJ5SWQgfSBmcm9tICcuLi9waHlzaWNzL3Bob3RvZXZhcG9yYXRpb24nO1xuaW1wb3J0IHsgRWxlbWVudElkLCBQbGFuZXRTbmFwc2hvdCwgU2ltUGFyYW1zIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgVXZTdHJlYWsge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgbGVuOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIHdhdmVQaGFzZTogbnVtYmVyO1xuICB3YXZlQW1wOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBHYXNQdWZmIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHNjYWxlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICByb3RTcGVlZDogbnVtYmVyO1xuICByb3Q6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFNwZWN0cmFsUGFja2V0IHtcbiAgaWQ6IEVsZW1lbnRJZDtcbiAgc3ltYm9sOiBzdHJpbmc7XG4gIGNvbG9ySGV4OiBudW1iZXI7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBiYXNlT2Zmc2V0WDogbnVtYmVyO1xuICBiYXNlT2Zmc2V0WTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBzY2FuUHJvZ3Jlc3M6IG51bWJlcjsgLy8gMC4uMVxuICBzY2FubmVkOiBib29sZWFuO1xuICBsYWJlbFRleHQ/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbn1cblxuZXhwb3J0IGNsYXNzIENvc21vc1NjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHVibGljIGJ1cyA9IG5ldyBFdmVudEVtaXR0ZXIoKTtcblxuICBwdWJsaWMgcGFyYW1zOiBTaW1QYXJhbXMgPSB7XG4gICAgcHJlc2V0SWQ6ICdrZXBsZXItNTFiJyxcbiAgICB1dk91dHB1dDogMS40LFxuICAgIGhhemVEZW5zaXR5OiAwLjY1LFxuICAgIHRpbWVNeXI6IDAsXG4gICAgcGxheWluZzogZmFsc2UsXG4gICAgc3BlZWRNeXJQZXJTZWM6IDYuNSxcbiAgfTtcblxuICBwdWJsaWMgc25hcHNob3Q6IFBsYW5ldFNuYXBzaG90ID0gZXZhbHVhdGVQbGFuZXRBdChcbiAgICBnZXRQcmVzZXRCeUlkKCdrZXBsZXItNTFiJyksXG4gICAgMS40LFxuICAgIDAuNjUsXG4gICAgMFxuICApO1xuXG4gIHB1YmxpYyBzcGVjdHJvQWN0aXZlID0gZmFsc2U7XG4gIHB1YmxpYyBzY2FubmVkRWxlbWVudHMgPSBuZXcgU2V0PEVsZW1lbnRJZD4oKTtcblxuICAvLyBTY2VuZSBkaXNwbGF5IG9iamVjdHMgKHJlY3JlYXRlZCBpbiBjcmVhdGUoKSlcbiAgcHJpdmF0ZSBiZ1RpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSB1dkdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGdhc0dyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNwZWN0cm9HcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIHN0YXJHbG93T3V0ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBwcml2YXRlIHN0YXJHbG93SW5uZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBwcml2YXRlIHN0YXJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG5cbiAgcHJpdmF0ZSBwbGFuZXRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGhhemVIYWxvITogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgcHJpdmF0ZSBwdWZmT3V0ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcHVmZklubmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNvcmVTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG5cbiAgcHJpdmF0ZSBwcm9iZVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwcm9iZVBvcyA9IHsgeDogNjQwLCB5OiAzNjAgfTtcbiAgcHJpdmF0ZSBwcm9iZVRhcmdldCA9IHsgeDogNjQwLCB5OiAzNjAgfTtcbiAgcHJpdmF0ZSBjdXJzb3JzPzogUGhhc2VyLlR5cGVzLklucHV0LktleWJvYXJkLkN1cnNvcktleXM7XG4gIHByaXZhdGUgd2FzZD86IFJlY29yZDxzdHJpbmcsIFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk+O1xuXG4gIC8vIER5bmFtaWMgbGF5b3V0IGNvb3JkaW5hdGVzXG4gIHByaXZhdGUgdmlld1cgPSAxMjgwO1xuICBwcml2YXRlIHZpZXdIID0gNzIwO1xuICBwcml2YXRlIHN0YXJYID0gMTgwO1xuICBwcml2YXRlIHN0YXJZID0gMzYwO1xuICBwcml2YXRlIHBsYW5ldFggPSA1NjA7XG4gIHByaXZhdGUgcGxhbmV0WSA9IDM2MDtcbiAgcHJpdmF0ZSBiYXNlU2NhbGUgPSAxO1xuXG4gIC8vIFZGWCBwb29sc1xuICBwcml2YXRlIHV2U3RyZWFrczogVXZTdHJlYWtbXSA9IFtdO1xuICBwcml2YXRlIGdhc1B1ZmZzOiBHYXNQdWZmW10gPSBbXTtcbiAgcHJpdmF0ZSBwYWNrZXRzOiBTcGVjdHJhbFBhY2tldFtdID0gW107XG4gIHByaXZhdGUgZWxhcHNlZFNlYyA9IDA7XG4gIHByaXZhdGUgd29iYmxlQW1wID0gMDtcbiAgcHJpdmF0ZSB3b2JibGVUaW1lID0gMDtcbiAgcHJpdmF0ZSBnYXNTcGF3bkFjY3VtID0gMDtcbiAgcHJpdmF0ZSBsYXN0UGluZ1NlYyA9IDA7XG4gIHByaXZhdGUgbGFzdFN3b29zaFNlYyA9IDA7XG5cbiAgcHJpdmF0ZSBib3VuZFJlc2l6ZT86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Nvc21vc1NjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29zbW9zX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9jb3Ntb3NfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd5b3VuZ19zdGFyJywgJ2Fzc2V0cy9zcHJpdGVzL3lvdW5nX3N0YXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwbGFuZXRfY29yZScsICdhc3NldHMvc3ByaXRlcy9wbGFuZXRfY29yZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NvdHRvbl9wdWZmX2Nsb3VkJywgJ2Fzc2V0cy9zcHJpdGVzL2NvdHRvbl9wdWZmX2Nsb3VkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3BlY3Ryb21ldGVyX3Byb2JlJywgJ2Fzc2V0cy9zcHJpdGVzL3NwZWN0cm9tZXRlcl9wcm9iZS5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkU2VjID0gMDtcbiAgICB0aGlzLndvYmJsZUFtcCA9IDA7XG4gICAgdGhpcy51dlN0cmVha3MgPSBbXTtcbiAgICB0aGlzLmdhc1B1ZmZzID0gW107XG5cbiAgICAvLyAxLiBCYWNrZ3JvdW5kIG5lYnVsYSBUaWxlU3ByaXRlXG4gICAgdGhpcy5iZ1RpbGUgPSB0aGlzLmFkZC50aWxlU3ByaXRlKDAsIDAsIHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0LCAnY29zbW9zX2JnJykuc2V0T3JpZ2luKDAsIDApO1xuICAgIHRoaXMuYmdUaWxlLnNldERlcHRoKDApO1xuXG4gICAgLy8gMi4gVVYgV2luZC1TdHJlYW0gZ3JhcGhpY3MgbGF5ZXJcbiAgICB0aGlzLnV2R3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuXG4gICAgLy8gMy4gWW91bmcgSG9zdCBTdGFyXG4gICAgdGhpcy5zdGFyR2xvd091dGVyID0gdGhpcy5hZGQuY2lyY2xlKDAsIDAsIDE0MCwgMHhjNzdkZmYsIDAuMTYpLnNldERlcHRoKDMpO1xuICAgIHRoaXMuc3Rhckdsb3dJbm5lciA9IHRoaXMuYWRkLmNpcmNsZSgwLCAwLCA5NSwgMHhmZmUwOGEsIDAuMjUpLnNldERlcHRoKDMpO1xuICAgIHRoaXMuc3RhclNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd5b3VuZ19zdGFyJykuc2V0RGVwdGgoNCk7XG5cbiAgICAvLyA0LiBFc2NhcGluZyBHYXMgQ2xvdWQgdGFpbCBncmFwaGljc1xuICAgIHRoaXMuZ2FzR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuXG4gICAgLy8gNS4gU3VwZXItUHVmZiBQbGFuZXQgYXNzZW1ibHlcbiAgICB0aGlzLnBsYW5ldENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLmhhemVIYWxvID0gdGhpcy5hZGQuY2lyY2xlKDAsIDAsIDEwMCwgMHhmZmIzZTYsIDAuMTgpO1xuICAgIHRoaXMucHVmZk91dGVyID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2NvdHRvbl9wdWZmX2Nsb3VkJykuc2V0QWxwaGEoMC43Nik7XG4gICAgdGhpcy5wdWZmSW5uZXIgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY290dG9uX3B1ZmZfY2xvdWQnKS5zZXRBbHBoYSgwLjYyKTtcbiAgICB0aGlzLmNvcmVTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncGxhbmV0X2NvcmUnKTtcbiAgICB0aGlzLnBsYW5ldENvbnRhaW5lci5hZGQoW3RoaXMuaGF6ZUhhbG8sIHRoaXMucHVmZk91dGVyLCB0aGlzLnB1ZmZJbm5lciwgdGhpcy5jb3JlU3ByaXRlXSk7XG5cbiAgICAvLyBNYWtlIHBsYW5ldCBpbnRlcmFjdGl2ZTogdGFwIHRvIHNxdWlzaCAmIHNxdWVhayFcbiAgICB0aGlzLmNvcmVTcHJpdGUuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMucHVmZk91dGVyLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBjb25zdCBvblBsYW5ldFBva2UgPSAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zcGVjdHJvQWN0aXZlKSByZXR1cm47XG4gICAgICB0aGlzLnRyaWdnZXJQbGFuZXRXb2JibGUoMC4xOCk7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCdwbGFuZXQtc3F1ZWFrJyk7XG4gICAgfTtcbiAgICB0aGlzLmNvcmVTcHJpdGUub24oJ3BvaW50ZXJkb3duJywgb25QbGFuZXRQb2tlKTtcbiAgICB0aGlzLnB1ZmZPdXRlci5vbigncG9pbnRlcmRvd24nLCBvblBsYW5ldFBva2UpO1xuXG4gICAgLy8gNi4gU3BlY3Ryb21ldGVyIHNjYW4gZ3JhcGhpY3MgJiBwcm9iZVxuICAgIHRoaXMuc3BlY3Ryb0dyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMCk7XG4gICAgdGhpcy5wcm9iZVNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzcGVjdHJvbWV0ZXJfcHJvYmUnKS5zZXREZXB0aCgxMikuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBDcmVhdGUgc3BlY3RyYWwgZ2FzIHBhY2tldHNcbiAgICB0aGlzLmluaXRTcGVjdHJhbFBhY2tldHMoKTtcblxuICAgIC8vIFBvaW50ZXIgaW5wdXQgZm9yIGFpbWluZyBzcGVjdHJvbWV0ZXIgcHJvYmVcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc3BlY3Ryb0FjdGl2ZSkge1xuICAgICAgICB0aGlzLnByb2JlVGFyZ2V0LnggPSBwLng7XG4gICAgICAgIHRoaXMucHJvYmVUYXJnZXQueSA9IHAueTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc3BlY3Ryb0FjdGl2ZSkge1xuICAgICAgICB0aGlzLnByb2JlVGFyZ2V0LnggPSBwLng7XG4gICAgICAgIHRoaXMucHJvYmVUYXJnZXQueSA9IHAueTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIE9wdGlvbmFsIGtleWJvYXJkIG1vdmVtZW50IGZvciBzcGVjdHJvbWV0ZXIgcHJvYmVcbiAgICBpZiAodGhpcy5pbnB1dC5rZXlib2FyZCkge1xuICAgICAgdGhpcy5jdXJzb3JzID0gdGhpcy5pbnB1dC5rZXlib2FyZC5jcmVhdGVDdXJzb3JLZXlzKCk7XG4gICAgICB0aGlzLndhc2QgPSB7XG4gICAgICAgIFc6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5XKSxcbiAgICAgICAgQTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkEpLFxuICAgICAgICBTOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUyksXG4gICAgICAgIEQ6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5EKSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgLy8gU2VlZCBpbml0aWFsIFVWIHN0cmVha3NcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQyOyBpKyspIHtcbiAgICAgIHRoaXMudXZTdHJlYWtzLnB1c2godGhpcy5jcmVhdGVVdlN0cmVhayh0cnVlKSk7XG4gICAgfVxuXG4gICAgLy8gSW5pdGlhbCByZXNwb25zaXZlIGxheW91dFxuICAgIHRoaXMuYXBwbHlMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuYm91bmRSZXNpemUgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMuYXBwbHlMYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmJvdW5kUmVzaXplKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuYm91bmRSZXNpemUpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuYm91bmRSZXNpemUpO1xuICAgICAgfVxuICAgICAgdGhpcy5wYWNrZXRzLmZvckVhY2goKHBrKSA9PiBway5sYWJlbFRleHQ/LmRlc3Ryb3koKSk7XG4gICAgICB0aGlzLnBhY2tldHMgPSBbXTtcbiAgICB9KTtcblxuICAgIHRoaXMucmVjb21wdXRlU25hcHNob3QoKTtcbiAgICB0aGlzLmJ1cy5lbWl0KCdzY2VuZS1yZWFkeScpO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0U3BlY3RyYWxQYWNrZXRzKCk6IHZvaWQge1xuICAgIHRoaXMucGFja2V0cy5mb3JFYWNoKChwaykgPT4gcGsubGFiZWxUZXh0Py5kZXN0cm95KCkpO1xuICAgIGNvbnN0IG9mZnNldHMgPSBbXG4gICAgICB7IG94OiAxMjAsIG95OiAtNTUgfSxcbiAgICAgIHsgb3g6IDE4NSwgb3k6IDEyIH0sXG4gICAgICB7IG94OiAxMzUsIG95OiA2OCB9LFxuICAgIF07XG4gICAgdGhpcy5wYWNrZXRzID0gU1BFQ1RSQUxfRUxFTUVOVFMubWFwKChlbCwgaSkgPT4ge1xuICAgICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBlbC5zeW1ib2wsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgICBzdHJva2U6ICcjMWMxMDM4JyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0RGVwdGgoMTEpXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGlkOiBlbC5pZCxcbiAgICAgICAgc3ltYm9sOiBlbC5zeW1ib2wsXG4gICAgICAgIGNvbG9ySGV4OiBlbC5jb2xvckhleCxcbiAgICAgICAgeDogMCxcbiAgICAgICAgeTogMCxcbiAgICAgICAgYmFzZU9mZnNldFg6IG9mZnNldHNbaV0ub3gsXG4gICAgICAgIGJhc2VPZmZzZXRZOiBvZmZzZXRzW2ldLm95LFxuICAgICAgICBwaGFzZTogaSAqIDIuMSxcbiAgICAgICAgc2NhblByb2dyZXNzOiB0aGlzLnNjYW5uZWRFbGVtZW50cy5oYXMoZWwuaWQpID8gMSA6IDAsXG4gICAgICAgIHNjYW5uZWQ6IHRoaXMuc2Nhbm5lZEVsZW1lbnRzLmhhcyhlbC5pZCksXG4gICAgICAgIGxhYmVsVGV4dDogbGFiZWwsXG4gICAgICB9O1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFwcGx5TGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy52aWV3VyA9IE1hdGgubWF4KDMyMCwgdyk7XG4gICAgdGhpcy52aWV3SCA9IE1hdGgubWF4KDMwMCwgaCk7XG5cbiAgICBpZiAodGhpcy5iZ1RpbGUpIHtcbiAgICAgIHRoaXMuYmdUaWxlLnNldFNpemUodGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG4gICAgICBjb25zdCBzY2FsZVkgPSB0aGlzLnZpZXdIIC8gMTAyNDtcbiAgICAgIHRoaXMuYmdUaWxlLnNldFRpbGVTY2FsZShzY2FsZVksIHNjYWxlWSk7XG4gICAgfVxuXG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IHRoaXMudmlld0ggPiB0aGlzLnZpZXdXICogMS4wODtcbiAgICB0aGlzLmJhc2VTY2FsZSA9IE1hdGgubWF4KDAuNTUsIE1hdGgubWluKDEuMTUsIE1hdGgubWluKHRoaXMudmlld1cgLyAxMTAwLCB0aGlzLnZpZXdIIC8gNjQwKSkpO1xuXG4gICAgaWYgKGlzUG9ydHJhaXQpIHtcbiAgICAgIHRoaXMuc3RhclggPSB0aGlzLnZpZXdXICogMC4xNDtcbiAgICAgIHRoaXMuc3RhclkgPSB0aGlzLnZpZXdIICogMC40ODtcbiAgICAgIHRoaXMucGxhbmV0WCA9IHRoaXMudmlld1cgKiAwLjU2O1xuICAgICAgdGhpcy5wbGFuZXRZID0gdGhpcy52aWV3SCAqIDAuNDg7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIExlYXZlIGNvbWZvcnRhYmxlIHJvb20gb24gdGhlIHJpZ2h0IGZvciB0aGUgRnVsdG9uIFJhZGl1cyBWYWxsZXkgY2hhcnQgb24gZGVza3RvcFxuICAgICAgY29uc3QgcmlnaHRSZXNlcnZlID0gdGhpcy52aWV3VyA+IDcyMCA/IDMxMCA6IDQwO1xuICAgICAgY29uc3QgcGxheVcgPSB0aGlzLnZpZXdXIC0gcmlnaHRSZXNlcnZlO1xuICAgICAgdGhpcy5zdGFyWCA9IE1hdGgubWF4KDc2LCBwbGF5VyAqIDAuMTcpO1xuICAgICAgdGhpcy5zdGFyWSA9IHRoaXMudmlld0ggKiAwLjQ1O1xuICAgICAgdGhpcy5wbGFuZXRYID0gTWF0aC5tYXgodGhpcy5zdGFyWCArIDE2NSwgcGxheVcgKiAwLjU3KTtcbiAgICAgIHRoaXMucGxhbmV0WSA9IHRoaXMudmlld0ggKiAwLjQ1O1xuICAgIH1cblxuICAgIGlmICh0aGlzLnN0YXJTcHJpdGUpIHtcbiAgICAgIHRoaXMuc3RhclNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLnN0YXJYLCB0aGlzLnN0YXJZKTtcbiAgICAgIHRoaXMuc3Rhckdsb3dPdXRlci5zZXRQb3NpdGlvbih0aGlzLnN0YXJYLCB0aGlzLnN0YXJZKTtcbiAgICAgIHRoaXMuc3Rhckdsb3dJbm5lci5zZXRQb3NpdGlvbih0aGlzLnN0YXJYLCB0aGlzLnN0YXJZKTtcbiAgICB9XG4gICAgaWYgKHRoaXMucGxhbmV0Q29udGFpbmVyKSB7XG4gICAgICB0aGlzLnBsYW5ldENvbnRhaW5lci5zZXRQb3NpdGlvbih0aGlzLnBsYW5ldFgsIHRoaXMucGxhbmV0WSk7XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLnNwZWN0cm9BY3RpdmUpIHtcbiAgICAgIHRoaXMucHJvYmVQb3MueCA9IHRoaXMucGxhbmV0WCArIDE0NSAqIHRoaXMuYmFzZVNjYWxlO1xuICAgICAgdGhpcy5wcm9iZVBvcy55ID0gdGhpcy5wbGFuZXRZIC0gMjA7XG4gICAgICB0aGlzLnByb2JlVGFyZ2V0LnggPSB0aGlzLnByb2JlUG9zLng7XG4gICAgICB0aGlzLnByb2JlVGFyZ2V0LnkgPSB0aGlzLnByb2JlUG9zLnk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldFBhcmFtcyhwYXJ0aWFsOiBQYXJ0aWFsPFNpbVBhcmFtcz4pOiB2b2lkIHtcbiAgICBjb25zdCBwcmV2VXYgPSB0aGlzLnBhcmFtcy51dk91dHB1dDtcbiAgICBjb25zdCBwcmV2UHJlc2V0ID0gdGhpcy5wYXJhbXMucHJlc2V0SWQ7XG4gICAgT2JqZWN0LmFzc2lnbih0aGlzLnBhcmFtcywgcGFydGlhbCk7XG5cbiAgICBpZiAocGFydGlhbC51dk91dHB1dCAhPT0gdW5kZWZpbmVkICYmIE1hdGguYWJzKHBhcnRpYWwudXZPdXRwdXQgLSBwcmV2VXYpID4gMC4xNSkge1xuICAgICAgdGhpcy50cmlnZ2VyUGxhbmV0V29iYmxlKDAuMDkpO1xuICAgICAgaWYgKHRoaXMuZWxhcHNlZFNlYyAtIHRoaXMubGFzdFN3b29zaFNlYyA+IDAuNDUpIHtcbiAgICAgICAgdGhpcy5sYXN0U3dvb3NoU2VjID0gdGhpcy5lbGFwc2VkU2VjO1xuICAgICAgICB0aGlzLmJ1cy5lbWl0KCd1di1zd29vc2gnKTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHBhcnRpYWwucHJlc2V0SWQgJiYgcGFydGlhbC5wcmVzZXRJZCAhPT0gcHJldlByZXNldCkge1xuICAgICAgdGhpcy50cmlnZ2VyUGxhbmV0V29iYmxlKDAuMTYpO1xuICAgICAgdGhpcy5idXMuZW1pdCgncGxhbmV0LXNxdWVhaycpO1xuICAgIH1cblxuICAgIHRoaXMucmVjb21wdXRlU25hcHNob3QoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTcGVjdHJvbWV0ZXJBY3RpdmUoYWN0aXZlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zcGVjdHJvQWN0aXZlID0gYWN0aXZlO1xuICAgIGlmICh0aGlzLnByb2JlU3ByaXRlKSB7XG4gICAgICB0aGlzLnByb2JlU3ByaXRlLnNldFZpc2libGUoYWN0aXZlKTtcbiAgICB9XG4gICAgdGhpcy5wYWNrZXRzLmZvckVhY2goKHBrKSA9PiBway5sYWJlbFRleHQ/LnNldFZpc2libGUoYWN0aXZlKSk7XG4gICAgaWYgKGFjdGl2ZSkge1xuICAgICAgdGhpcy5wcm9iZVRhcmdldC54ID0gdGhpcy5wbGFuZXRYICsgMTUwICogdGhpcy5iYXNlU2NhbGU7XG4gICAgICB0aGlzLnByb2JlVGFyZ2V0LnkgPSB0aGlzLnBsYW5ldFk7XG4gICAgICB0aGlzLnByb2JlUG9zLnggPSB0aGlzLnByb2JlVGFyZ2V0Lng7XG4gICAgICB0aGlzLnByb2JlUG9zLnkgPSB0aGlzLnByb2JlVGFyZ2V0Lnk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNwZWN0cm9HcmFwaGljcykge1xuICAgICAgdGhpcy5zcGVjdHJvR3JhcGhpY3MuY2xlYXIoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3luY1NjYW5uZWRFbGVtZW50cyhpZHM6IEVsZW1lbnRJZFtdKTogdm9pZCB7XG4gICAgdGhpcy5zY2FubmVkRWxlbWVudHMgPSBuZXcgU2V0KGlkcyk7XG4gICAgZm9yIChjb25zdCBwayBvZiB0aGlzLnBhY2tldHMpIHtcbiAgICAgIGlmICh0aGlzLnNjYW5uZWRFbGVtZW50cy5oYXMocGsuaWQpKSB7XG4gICAgICAgIHBrLnNjYW5uZWQgPSB0cnVlO1xuICAgICAgICBway5zY2FuUHJvZ3Jlc3MgPSAxO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyUGxhbmV0V29iYmxlKGludGVuc2l0eSA9IDAuMTQpOiB2b2lkIHtcbiAgICB0aGlzLndvYmJsZUFtcCA9IE1hdGgubWluKDAuMjQsIE1hdGgubWF4KHRoaXMud29iYmxlQW1wLCBpbnRlbnNpdHkpKTtcbiAgfVxuXG4gIHB1YmxpYyByZWNvbXB1dGVTbmFwc2hvdCgpOiB2b2lkIHtcbiAgICBjb25zdCBwcmVzZXQgPSBnZXRQcmVzZXRCeUlkKHRoaXMucGFyYW1zLnByZXNldElkKTtcbiAgICBjb25zdCBwcmV2Wm9uZSA9IHRoaXMuc25hcHNob3Quem9uZTtcbiAgICB0aGlzLnNuYXBzaG90ID0gZXZhbHVhdGVQbGFuZXRBdChcbiAgICAgIHByZXNldCxcbiAgICAgIHRoaXMucGFyYW1zLnV2T3V0cHV0LFxuICAgICAgdGhpcy5wYXJhbXMuaGF6ZURlbnNpdHksXG4gICAgICB0aGlzLnBhcmFtcy50aW1lTXlyXG4gICAgKTtcbiAgICB0aGlzLmJ1cy5lbWl0KCdzbmFwc2hvdC11cGRhdGVkJywgdGhpcy5zbmFwc2hvdCwgcHJldlpvbmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVVdlN0cmVhayhyYW5kb21YOiBib29sZWFuKTogVXZTdHJlYWsge1xuICAgIGNvbnN0IGNvbG9ycyA9IFsweGQ0OGJmZiwgMHg4Y2U3ZmYsIDB4ZmZlMDhhLCAweGZmYTZlMl07XG4gICAgY29uc3Qgc3ByZWFkWSA9IE1hdGgubWluKHRoaXMudmlld0ggKiAwLjQyLCAyMzAgKiB0aGlzLmJhc2VTY2FsZSk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IHJhbmRvbVggPyB0aGlzLnN0YXJYICsgTWF0aC5yYW5kb20oKSAqICh0aGlzLnZpZXdXIC0gdGhpcy5zdGFyWCkgOiB0aGlzLnN0YXJYICsgMzYgKiB0aGlzLmJhc2VTY2FsZSxcbiAgICAgIHk6IHRoaXMuc3RhclkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyICogc3ByZWFkWSxcbiAgICAgIHZ4OiAyMTAgKyBNYXRoLnJhbmRvbSgpICogMTkwLFxuICAgICAgbGVuOiAyOCArIE1hdGgucmFuZG9tKCkgKiA1MixcbiAgICAgIGFscGhhOiAwLjI1ICsgTWF0aC5yYW5kb20oKSAqIDAuNSxcbiAgICAgIGNvbG9yOiBjb2xvcnNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogY29sb3JzLmxlbmd0aCldLFxuICAgICAgd2F2ZVBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICB3YXZlQW1wOiA0ICsgTWF0aC5yYW5kb20oKSAqIDEwLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhIC8gMTAwMCk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICAvKipcbiAgICogRGV0ZXJtaW5pc3RpYyBzaW11bGF0aW9uIHN0ZXAgKGNhbGxlZCBieSBQaGFzZXIgdXBkYXRlIGFuZCB3aW5kb3cuZ2FtZS5zaW0pLlxuICAgKi9cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWRTZWMgKz0gZHQ7XG5cbiAgICAvLyAxLiBBZHZhbmNlIHRpbWVsaW5lIHdoZW4gcGxheWluZ1xuICAgIGlmICh0aGlzLnBhcmFtcy5wbGF5aW5nKSB7XG4gICAgICBjb25zdCBuZXh0VCA9IHRoaXMucGFyYW1zLnRpbWVNeXIgKyB0aGlzLnBhcmFtcy5zcGVlZE15clBlclNlYyAqIGR0O1xuICAgICAgaWYgKG5leHRUID49IDEwMCkge1xuICAgICAgICB0aGlzLnBhcmFtcy50aW1lTXlyID0gMTAwO1xuICAgICAgICB0aGlzLnBhcmFtcy5wbGF5aW5nID0gZmFsc2U7XG4gICAgICAgIHRoaXMucmVjb21wdXRlU25hcHNob3QoKTtcbiAgICAgICAgdGhpcy5idXMuZW1pdCgndGltZWxpbmUtZmluaXNoZWQnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucGFyYW1zLnRpbWVNeXIgPSBuZXh0VDtcbiAgICAgICAgdGhpcy5yZWNvbXB1dGVTbmFwc2hvdCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIFNsb3cgY29zbWljIGRyaWZ0IG9uIG5lYnVsYSBiYWNrZ3JvdW5kXG4gICAgaWYgKHRoaXMuYmdUaWxlKSB7XG4gICAgICB0aGlzLmJnVGlsZS50aWxlUG9zaXRpb25YICs9ICgxMCArIHRoaXMucGFyYW1zLnV2T3V0cHV0ICogNikgKiBkdDtcbiAgICB9XG5cbiAgICAvLyAzLiBBbmltYXRlIFlvdW5nIEhvc3QgU3RhciAocHVsc2VzIHdpdGggVVYgb3V0cHV0KVxuICAgIGNvbnN0IHV2Tm9ybSA9ICh0aGlzLnBhcmFtcy51dk91dHB1dCAtIDAuMikgLyAyLjg7IC8vIDAuLjFcbiAgICBjb25zdCBzdGFyUHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkU2VjICogKDIuNiArIHV2Tm9ybSAqIDMuNSkpICogKDAuMDMgKyB1dk5vcm0gKiAwLjA0KTtcbiAgICBjb25zdCBzdGFyU2NhbGUgPSAoMC4zOCArIHV2Tm9ybSAqIDAuMDkpICogdGhpcy5iYXNlU2NhbGUgKiBzdGFyUHVsc2U7XG4gICAgaWYgKHRoaXMuc3RhclNwcml0ZSkge1xuICAgICAgdGhpcy5zdGFyU3ByaXRlLnNldFNjYWxlKHN0YXJTY2FsZSk7XG4gICAgICB0aGlzLnN0YXJTcHJpdGUuc2V0Um90YXRpb24oTWF0aC5zaW4odGhpcy5lbGFwc2VkU2VjICogMC43KSAqIDAuMDYpO1xuICAgICAgdGhpcy5zdGFyR2xvd091dGVyLnNldFNjYWxlKCgwLjg1ICsgdXZOb3JtICogMC41NSkgKiB0aGlzLmJhc2VTY2FsZSAqIHN0YXJQdWxzZSk7XG4gICAgICB0aGlzLnN0YXJHbG93T3V0ZXIuc2V0QWxwaGEoMC4xMiArIHV2Tm9ybSAqIDAuMTYpO1xuICAgICAgdGhpcy5zdGFyR2xvd0lubmVyLnNldFNjYWxlKCgwLjg1ICsgdXZOb3JtICogMC4zNSkgKiB0aGlzLmJhc2VTY2FsZSAqIHN0YXJQdWxzZSk7XG4gICAgICB0aGlzLnN0YXJHbG93SW5uZXIuc2V0QWxwaGEoMC4xOCArIHV2Tm9ybSAqIDAuMTgpO1xuICAgIH1cblxuICAgIC8vIDQuIFVwZGF0ZSAmIGRyYXcgVVYgd2luZC1zdHJlYW0gcmliYm9uc1xuICAgIHRoaXMudXBkYXRlVXZTdHJlYWtzKGR0LCB1dk5vcm0pO1xuXG4gICAgLy8gNS4gQW5pbWF0ZSBTdXBlci1QdWZmIFBsYW5ldCAoY29yZSArIGJpbGxvd2luZyBjb3R0b24tY2FuZHkgZW52ZWxvcGUgKyBoYXplKVxuICAgIHRoaXMudXBkYXRlUGxhbmV0VmlzdWFscyhkdCwgdXZOb3JtKTtcblxuICAgIC8vIDYuIFVwZGF0ZSBlc2NhcGluZyBjb3R0b24tY2FuZHkgZ2FzIGNsb3VkIHRhaWxcbiAgICB0aGlzLnVwZGF0ZUdhc1RhaWwoZHQpO1xuXG4gICAgLy8gNy4gVXBkYXRlIFNwZWN0cm9tZXRlciBzY2FuIG1pbmktZ2FtZVxuICAgIGlmICh0aGlzLnNwZWN0cm9BY3RpdmUpIHtcbiAgICAgIHRoaXMudXBkYXRlU3BlY3Ryb21ldGVyKGR0KTtcbiAgICB9XG5cbiAgICB0aGlzLmJ1cy5lbWl0KCdmcmFtZS10aWNrJywgZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVVdlN0cmVha3MoZHQ6IG51bWJlciwgdXZOb3JtOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzcGVlZE11bHQgPSAwLjY1ICsgdXZOb3JtICogMS40NTtcbiAgICBjb25zdCBhY3RpdmVDb3VudCA9IE1hdGguZmxvb3IoMTYgKyB1dk5vcm0gKiAyNik7XG5cbiAgICB0aGlzLnV2R3JhcGhpY3MuY2xlYXIoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMudXZTdHJlYWtzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy51dlN0cmVha3NbaV07XG4gICAgICBpZiAoaSA+PSBhY3RpdmVDb3VudCkgY29udGludWU7XG5cbiAgICAgIHMueCArPSBzLnZ4ICogc3BlZWRNdWx0ICogZHQ7XG4gICAgICBzLndhdmVQaGFzZSArPSA0LjUgKiBkdDtcbiAgICAgIGNvbnN0IGRyYXdZID0gcy55ICsgTWF0aC5zaW4ocy53YXZlUGhhc2UpICogcy53YXZlQW1wO1xuXG4gICAgICBpZiAocy54IC0gcy5sZW4gPiB0aGlzLnZpZXdXICsgNDApIHtcbiAgICAgICAgY29uc3QgZnJlc2ggPSB0aGlzLmNyZWF0ZVV2U3RyZWFrKGZhbHNlKTtcbiAgICAgICAgdGhpcy51dlN0cmVha3NbaV0gPSBmcmVzaDtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGxpbmVXID0gKDEuNiArIHV2Tm9ybSAqIDIuMikgKiB0aGlzLmJhc2VTY2FsZTtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5taW4oMC44OCwgcy5hbHBoYSAqICgwLjU1ICsgdXZOb3JtICogMC43NSkpO1xuICAgICAgdGhpcy51dkdyYXBoaWNzLmxpbmVTdHlsZShsaW5lVywgcy5jb2xvciwgYWxwaGEpO1xuICAgICAgdGhpcy51dkdyYXBoaWNzLmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy51dkdyYXBoaWNzLm1vdmVUbyhzLnggLSBzLmxlbiAqICgwLjcgKyB1dk5vcm0gKiAwLjYpLCBkcmF3WSk7XG4gICAgICB0aGlzLnV2R3JhcGhpY3MubGluZVRvKHMueCwgZHJhd1kgKyBNYXRoLmNvcyhzLndhdmVQaGFzZSkgKiAyLjUpO1xuICAgICAgdGhpcy51dkdyYXBoaWNzLnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gVGlueSBzcGFya2xpbmcgaGVhZFxuICAgICAgdGhpcy51dkdyYXBoaWNzLmZpbGxTdHlsZSgweGZmZmZmZiwgYWxwaGEgKiAwLjgpO1xuICAgICAgdGhpcy51dkdyYXBoaWNzLmZpbGxDaXJjbGUocy54LCBkcmF3WSwgbGluZVcgKiAwLjc1KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBsYW5ldFZpc3VhbHMoZHQ6IG51bWJlciwgdXZOb3JtOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMucGxhbmV0Q29udGFpbmVyKSByZXR1cm47XG5cbiAgICB0aGlzLndvYmJsZVRpbWUgKz0gZHQgKiAxMTtcbiAgICB0aGlzLndvYmJsZUFtcCA9IE1hdGgubWF4KDAsIHRoaXMud29iYmxlQW1wIC0gZHQgKiAwLjMyKTtcblxuICAgIGNvbnN0IGJvYlkgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWRTZWMgKiAxLjkpICogOCAqIHRoaXMuYmFzZVNjYWxlO1xuICAgIHRoaXMucGxhbmV0Q29udGFpbmVyLnNldFBvc2l0aW9uKHRoaXMucGxhbmV0WCwgdGhpcy5wbGFuZXRZICsgYm9iWSk7XG5cbiAgICBjb25zdCBwcmVzZXQgPSBnZXRQcmVzZXRCeUlkKHRoaXMucGFyYW1zLnByZXNldElkKTtcbiAgICBjb25zdCBzbmFwID0gdGhpcy5zbmFwc2hvdDtcblxuICAgIC8vIENvcmUgc2l6ZSAocm9ja3kgU3VwZXItRWFydGggY29yZSBzdGF5cyBjb25zdGFudCB+NTJweCBkaWFtZXRlciBhdCBiYXNlU2NhbGU9MSlcbiAgICBjb25zdCBjb3JlU2NhbGUgPSAwLjExNSAqIHRoaXMuYmFzZVNjYWxlICogKHNuYXAuY29yZVJhZGl1c0VhcnRoIC8gMS4zMik7XG4gICAgdGhpcy5jb3JlU3ByaXRlLnNldFNjYWxlKGNvcmVTY2FsZSk7XG4gICAgdGhpcy5jb3JlU3ByaXRlLnNldFJvdGF0aW9uKHRoaXMuZWxhcHNlZFNlYyAqIDAuMDgpO1xuXG4gICAgLy8gQ290dG9uLWNhbmR5IGVudmVsb3BlIHZpc3VhbCByYWRpdXMgc2NhbGVzIHNtb290aGx5IGZyb20gY29yZSB1cCB0byBodWdlIHN1cGVyLXB1ZmYhXG4gICAgLy8gTWFwIHJhZGl1c0VhcnRoICgxLjMgLi4gMTEuNSkgdG8gc3ByaXRlIHNjYWxlICgwLjAgLi4gMC41NilcbiAgICBjb25zdCBlbnZGcmFjID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgKHNuYXAucmFkaXVzRWFydGggLSBzbmFwLmNvcmVSYWRpdXNFYXJ0aCkgLyA4LjgpKTtcbiAgICBjb25zdCBwdWZmQmFzZVNjYWxlID0gZW52RnJhYyA+IDAuMDA4ID8gKDAuMTMgKyBlbnZGcmFjICogMC40NCkgKiB0aGlzLmJhc2VTY2FsZSA6IDA7XG5cbiAgICAvLyBCb3VuY3kgd29iYmxlICsgZ2VudGxlIFVWIHdpbmQgZmx1dHRlclxuICAgIGNvbnN0IGZsdXR0ZXIgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWRTZWMgKiAoNC4yICsgdXZOb3JtICogNCkpICogKDAuMDE0ICsgdXZOb3JtICogMC4wMTIpO1xuICAgIGNvbnN0IHNxdWFzaCA9IE1hdGguc2luKHRoaXMud29iYmxlVGltZSkgKiB0aGlzLndvYmJsZUFtcDtcbiAgICBjb25zdCBzY2FsZVggPSBwdWZmQmFzZVNjYWxlICogKDEgKyBzcXVhc2ggKyBmbHV0dGVyKTtcbiAgICBjb25zdCBzY2FsZVkgPSBwdWZmQmFzZVNjYWxlICogKDEgLSBzcXVhc2ggKiAwLjg1IC0gZmx1dHRlciAqIDAuNik7XG5cbiAgICB0aGlzLnB1ZmZPdXRlci5zZXRWaXNpYmxlKHB1ZmZCYXNlU2NhbGUgPiAwLjAxKTtcbiAgICB0aGlzLnB1ZmZJbm5lci5zZXRWaXNpYmxlKHB1ZmZCYXNlU2NhbGUgPiAwLjAxKTtcbiAgICB0aGlzLmhhemVIYWxvLnNldFZpc2libGUocHVmZkJhc2VTY2FsZSA+IDAuMDEpO1xuXG4gICAgaWYgKHB1ZmZCYXNlU2NhbGUgPiAwLjAxKSB7XG4gICAgICB0aGlzLnB1ZmZPdXRlci5zZXRTY2FsZShzY2FsZVgsIHNjYWxlWSk7XG4gICAgICB0aGlzLnB1ZmZPdXRlci5zZXRSb3RhdGlvbih0aGlzLmVsYXBzZWRTZWMgKiAwLjE2KTtcbiAgICAgIHRoaXMucHVmZk91dGVyLnNldFRpbnQocHJlc2V0LnRpbnRIZXgpO1xuICAgICAgdGhpcy5wdWZmT3V0ZXIuc2V0QWxwaGEoTWF0aC5taW4oMC44NCwgMC4zNCArIGVudkZyYWMgKiAwLjQyICsgdGhpcy5wYXJhbXMuaGF6ZURlbnNpdHkgKiAwLjE0KSk7XG5cbiAgICAgIHRoaXMucHVmZklubmVyLnNldFNjYWxlKHNjYWxlWCAqIDAuNzgsIHNjYWxlWSAqIDAuNzgpO1xuICAgICAgdGhpcy5wdWZmSW5uZXIuc2V0Um90YXRpb24oLXRoaXMuZWxhcHNlZFNlYyAqIDAuMjQpO1xuICAgICAgdGhpcy5wdWZmSW5uZXIuc2V0QWxwaGEoTWF0aC5taW4oMC43LCAwLjI2ICsgZW52RnJhYyAqIDAuMzYpKTtcblxuICAgICAgY29uc3QgaGFsb1JhZGl1cyA9IHB1ZmZCYXNlU2NhbGUgKiAyNjU7XG4gICAgICB0aGlzLmhhemVIYWxvLnNldFJhZGl1cyhoYWxvUmFkaXVzKTtcbiAgICAgIHRoaXMuaGF6ZUhhbG8uc2V0RmlsbFN0eWxlKFxuICAgICAgICB0aGlzLnBhcmFtcy5oYXplRGVuc2l0eSA+IDAuNSA/IDB4ZmZiOGU2IDogMHhjOWE3ZmYsXG4gICAgICAgIDAuMDggKyB0aGlzLnBhcmFtcy5oYXplRGVuc2l0eSAqIDAuMTggKiBlbnZGcmFjXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlR2FzVGFpbChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc25hcCA9IHRoaXMuc25hcHNob3Q7XG4gICAgY29uc3QgcHJlc2V0ID0gZ2V0UHJlc2V0QnlJZCh0aGlzLnBhcmFtcy5wcmVzZXRJZCk7XG4gICAgY29uc3QgcHVmZlZpc3VhbFJhZGl1cyA9IE1hdGgubWF4KDI2LCAoc25hcC5yYWRpdXNFYXJ0aCAvIDkuNSkgKiAxMTUpICogdGhpcy5iYXNlU2NhbGU7XG5cbiAgICAvLyBTcGF3biBlc2NhcGluZyBnYXMgY2xvdWQgcHVmZnMgcHJvcG9ydGlvbmFsIHRvIG1hc3NMb3NzUmF0ZVxuICAgIGlmIChzbmFwLm1hc3NMb3NzUmF0ZSA+IDAuMDIpIHtcbiAgICAgIGNvbnN0IHJhdGVQZXJTZWMgPSA4ICsgc25hcC5tYXNzTG9zc1JhdGUgKiAyNjtcbiAgICAgIHRoaXMuZ2FzU3Bhd25BY2N1bSArPSByYXRlUGVyU2VjICogZHQ7XG4gICAgICB3aGlsZSAodGhpcy5nYXNTcGF3bkFjY3VtID49IDEgJiYgdGhpcy5nYXNQdWZmcy5sZW5ndGggPCA5NSkge1xuICAgICAgICB0aGlzLmdhc1NwYXduQWNjdW0gLT0gMTtcbiAgICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxLjc7XG4gICAgICAgIGNvbnN0IHBhbGV0dGUgPSBbcHJlc2V0LnRpbnRIZXgsIDB4ZmZjNmVhLCAweGQ4YjhmZiwgMHg5Y2Y3ZTJdO1xuICAgICAgICB0aGlzLmdhc1B1ZmZzLnB1c2goe1xuICAgICAgICAgIHg6IHRoaXMucGxhbmV0WCArIE1hdGguY29zKGFuZ2xlKSAqIHB1ZmZWaXN1YWxSYWRpdXMgKiAwLjc1LFxuICAgICAgICAgIHk6IHRoaXMucGxhbmV0WSArIE1hdGguc2luKGFuZ2xlKSAqIHB1ZmZWaXN1YWxSYWRpdXMgKiAwLjc1LFxuICAgICAgICAgIHZ4OiAoNjggKyBzbmFwLm1hc3NMb3NzUmF0ZSAqIDExNSArIE1hdGgucmFuZG9tKCkgKiA0NSkgKiB0aGlzLmJhc2VTY2FsZSxcbiAgICAgICAgICB2eTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMzQgKiB0aGlzLmJhc2VTY2FsZSArIE1hdGguc2luKGFuZ2xlKSAqIDIyLFxuICAgICAgICAgIHNjYWxlOiAoOSArIE1hdGgucmFuZG9tKCkgKiAxOCkgKiB0aGlzLmJhc2VTY2FsZSAqICgwLjU1ICsgc25hcC5lbnZlbG9wZUZyYWN0aW9uICogMC42KSxcbiAgICAgICAgICBtYXhMaWZlOiAxLjUgKyBNYXRoLnJhbmRvbSgpICogMS40LFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgY29sb3I6IHBhbGV0dGVbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogcGFsZXR0ZS5sZW5ndGgpXSxcbiAgICAgICAgICByb3RTcGVlZDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMixcbiAgICAgICAgICByb3Q6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5nYXNHcmFwaGljcy5jbGVhcigpO1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmdhc1B1ZmZzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5nYXNQdWZmc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlIHx8IHAueCA+IHRoaXMudmlld1cgKyA2MCkge1xuICAgICAgICB0aGlzLmdhc1B1ZmZzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdCArIE1hdGguc2luKHRoaXMuZWxhcHNlZFNlYyAqIDMgKyBpKSAqIDEwICogZHQ7XG4gICAgICBjb25zdCB0ID0gcC5saWZlIC8gcC5tYXhMaWZlO1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLnNpbihNYXRoLlBJICogdCkgKiAwLjQ1O1xuICAgICAgY29uc3QgciA9IHAuc2NhbGUgKiAoMC43NSArIHQgKiAwLjk1KTtcbiAgICAgIHRoaXMuZ2FzR3JhcGhpY3MuZmlsbFN0eWxlKHAuY29sb3IsIGFscGhhKTtcbiAgICAgIHRoaXMuZ2FzR3JhcGhpY3MuZmlsbENpcmNsZShwLngsIHAueSwgcik7XG4gICAgICB0aGlzLmdhc0dyYXBoaWNzLmZpbGxTdHlsZSgweGZmZmZmZiwgYWxwaGEgKiAwLjM1KTtcbiAgICAgIHRoaXMuZ2FzR3JhcGhpY3MuZmlsbENpcmNsZShwLnggLSByICogMC4yNSwgcC55IC0gciAqIDAuMjUsIHIgKiAwLjQ1KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVNwZWN0cm9tZXRlcihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gU3VwcG9ydCBrZXlib2FyZC9nYW1lcGFkIG1vdmVtZW50IGluIGFkZGl0aW9uIHRvIHBvaW50ZXIvdG91Y2hcbiAgICBjb25zdCBtb3ZlU3BlZWQgPSAzNjAgKiBkdDtcbiAgICBsZXQgZHggPSAwO1xuICAgIGxldCBkeSA9IDA7XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8ubGVmdC5pc0Rvd24gfHwgdGhpcy53YXNkPy5BLmlzRG93bikgZHggLT0gMTtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy5yaWdodC5pc0Rvd24gfHwgdGhpcy53YXNkPy5ELmlzRG93bikgZHggKz0gMTtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy51cC5pc0Rvd24gfHwgdGhpcy53YXNkPy5XLmlzRG93bikgZHkgLT0gMTtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy5kb3duLmlzRG93biB8fCB0aGlzLndhc2Q/LlMuaXNEb3duKSBkeSArPSAxO1xuXG4gICAgLy8gSGFyZHdhcmUgZ2FtZXBhZCBzdXBwb3J0XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgY29uc3QgcGFkID0gcGFkc1swXTtcbiAgICBpZiAocGFkKSB7XG4gICAgICBpZiAoTWF0aC5hYnMocGFkLmF4ZXNbMF0gfHwgMCkgPiAwLjIpIGR4ICs9IHBhZC5heGVzWzBdO1xuICAgICAgaWYgKE1hdGguYWJzKHBhZC5heGVzWzFdIHx8IDApID4gMC4yKSBkeSArPSBwYWQuYXhlc1sxXTtcbiAgICB9XG5cbiAgICBpZiAoZHggIT09IDAgfHwgZHkgIT09IDApIHtcbiAgICAgIHRoaXMucHJvYmVUYXJnZXQueCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucHJvYmVUYXJnZXQueCArIGR4ICogbW92ZVNwZWVkLCA0MCwgdGhpcy52aWV3VyAtIDQwKTtcbiAgICAgIHRoaXMucHJvYmVUYXJnZXQueSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucHJvYmVUYXJnZXQueSArIGR5ICogbW92ZVNwZWVkLCA3MCwgdGhpcy52aWV3SCAtIDkwKTtcbiAgICB9XG5cbiAgICAvLyBTbW9vdGhseSBnbGlkZSBwcm9iZSB0b3dhcmQgdGFyZ2V0XG4gICAgY29uc3QgbGVycCA9IE1hdGgubWluKDEsIGR0ICogMTEpO1xuICAgIHRoaXMucHJvYmVQb3MueCArPSAodGhpcy5wcm9iZVRhcmdldC54IC0gdGhpcy5wcm9iZVBvcy54KSAqIGxlcnA7XG4gICAgdGhpcy5wcm9iZVBvcy55ICs9ICh0aGlzLnByb2JlVGFyZ2V0LnkgLSB0aGlzLnByb2JlUG9zLnkpICogbGVycDtcblxuICAgIGNvbnN0IHByb2JlT2Zmc2V0ID0gNDYgKiB0aGlzLmJhc2VTY2FsZTtcbiAgICB0aGlzLnByb2JlU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMucHJvYmVQb3MueCArIHByb2JlT2Zmc2V0LCB0aGlzLnByb2JlUG9zLnkpO1xuICAgIHRoaXMucHJvYmVTcHJpdGUuc2V0U2NhbGUoMC4zMiAqIHRoaXMuYmFzZVNjYWxlKTtcblxuICAgIHRoaXMuc3BlY3Ryb0dyYXBoaWNzLmNsZWFyKCk7XG5cbiAgICAvLyBEcmF3IHNjYW5uaW5nIGJlYW0gY29uZSBmcm9tIHByb2JlIGxlbnMgdG8gcmV0aWNsZSBjZW50ZXJcbiAgICB0aGlzLnNwZWN0cm9HcmFwaGljcy5maWxsU3R5bGUoMHg4Y2U3ZmYsIDAuMTQpO1xuICAgIHRoaXMuc3BlY3Ryb0dyYXBoaWNzLmJlZ2luUGF0aCgpO1xuICAgIHRoaXMuc3BlY3Ryb0dyYXBoaWNzLm1vdmVUbyh0aGlzLnByb2JlUG9zLnggKyBwcm9iZU9mZnNldCAtIDIyICogdGhpcy5iYXNlU2NhbGUsIHRoaXMucHJvYmVQb3MueSAtIDggKiB0aGlzLmJhc2VTY2FsZSk7XG4gICAgdGhpcy5zcGVjdHJvR3JhcGhpY3MubGluZVRvKHRoaXMucHJvYmVQb3MueCAtIDI4ICogdGhpcy5iYXNlU2NhbGUsIHRoaXMucHJvYmVQb3MueSAtIDI4ICogdGhpcy5iYXNlU2NhbGUpO1xuICAgIHRoaXMuc3BlY3Ryb0dyYXBoaWNzLmxpbmVUbyh0aGlzLnByb2JlUG9zLnggLSAyOCAqIHRoaXMuYmFzZVNjYWxlLCB0aGlzLnByb2JlUG9zLnkgKyAyOCAqIHRoaXMuYmFzZVNjYWxlKTtcbiAgICB0aGlzLnNwZWN0cm9HcmFwaGljcy5saW5lVG8odGhpcy5wcm9iZVBvcy54ICsgcHJvYmVPZmZzZXQgLSAyMiAqIHRoaXMuYmFzZVNjYWxlLCB0aGlzLnByb2JlUG9zLnkgKyA4ICogdGhpcy5iYXNlU2NhbGUpO1xuICAgIHRoaXMuc3BlY3Ryb0dyYXBoaWNzLmNsb3NlUGF0aCgpO1xuICAgIHRoaXMuc3BlY3Ryb0dyYXBoaWNzLmZpbGxQYXRoKCk7XG5cbiAgICAvLyBSZXRpY2xlIHJpbmcgYXQgcHJvYmVQb3NcbiAgICBjb25zdCByZXRpY2xlUiA9IDM2ICogdGhpcy5iYXNlU2NhbGU7XG4gICAgdGhpcy5zcGVjdHJvR3JhcGhpY3MubGluZVN0eWxlKDIuNSwgMHg4Y2U3ZmYsIDAuOSk7XG4gICAgdGhpcy5zcGVjdHJvR3JhcGhpY3Muc3Ryb2tlQ2lyY2xlKHRoaXMucHJvYmVQb3MueCwgdGhpcy5wcm9iZVBvcy55LCByZXRpY2xlUik7XG4gICAgdGhpcy5zcGVjdHJvR3JhcGhpY3MubGluZVN0eWxlKDEuNSwgMHhmZmZmZmYsIDAuNik7XG4gICAgdGhpcy5zcGVjdHJvR3JhcGhpY3Muc3Ryb2tlQ2lyY2xlKHRoaXMucHJvYmVQb3MueCwgdGhpcy5wcm9iZVBvcy55LCByZXRpY2xlUiAqIDAuNTUpO1xuXG4gICAgLy8gVXBkYXRlICYgZHJhdyB0aGUgMyBkcmlmdGluZyBzcGVjdHJhbCBnYXMgcGFja2V0cyBpbiB0aGUgZXNjYXBpbmcgdGFpbFxuICAgIGZvciAoY29uc3QgcGsgb2YgdGhpcy5wYWNrZXRzKSB7XG4gICAgICBway5waGFzZSArPSBkdCAqIDEuNDU7XG4gICAgICBway54ID0gdGhpcy5wbGFuZXRYICsgKHBrLmJhc2VPZmZzZXRYICsgTWF0aC5zaW4ocGsucGhhc2UgKiAwLjkpICogMjYpICogdGhpcy5iYXNlU2NhbGU7XG4gICAgICBway55ID0gdGhpcy5wbGFuZXRZICsgKHBrLmJhc2VPZmZzZXRZICsgTWF0aC5jb3MocGsucGhhc2UgKiAxLjIpICogMjApICogdGhpcy5iYXNlU2NhbGU7XG5cbiAgICAgIGNvbnN0IHBrUmFkaXVzID0gMjggKiB0aGlzLmJhc2VTY2FsZTtcbiAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHRoaXMucHJvYmVQb3MueCwgdGhpcy5wcm9iZVBvcy55LCBway54LCBway55KTtcbiAgICAgIGNvbnN0IGluUmFuZ2UgPSBkaXN0IDwgcmV0aWNsZVIgKyBwa1JhZGl1cyAqIDAuNztcblxuICAgICAgaWYgKGluUmFuZ2UgJiYgIXBrLnNjYW5uZWQpIHtcbiAgICAgICAgcGsuc2NhblByb2dyZXNzID0gTWF0aC5taW4oMSwgcGsuc2NhblByb2dyZXNzICsgZHQgKiAwLjk1KTtcbiAgICAgICAgaWYgKHRoaXMuZWxhcHNlZFNlYyAtIHRoaXMubGFzdFBpbmdTZWMgPiAwLjI0KSB7XG4gICAgICAgICAgdGhpcy5sYXN0UGluZ1NlYyA9IHRoaXMuZWxhcHNlZFNlYztcbiAgICAgICAgICB0aGlzLmJ1cy5lbWl0KCdzY2FuLXBpbmcnKTtcbiAgICAgICAgfVxuICAgICAgICBpZiAocGsuc2NhblByb2dyZXNzID49IDEpIHtcbiAgICAgICAgICBway5zY2FubmVkID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLnNjYW5uZWRFbGVtZW50cy5hZGQocGsuaWQpO1xuICAgICAgICAgIHRoaXMuYnVzLmVtaXQoJ2VsZW1lbnQtc2Nhbm5lZCcsIHBrLmlkKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICghcGsuc2Nhbm5lZCkge1xuICAgICAgICBway5zY2FuUHJvZ3Jlc3MgPSBNYXRoLm1heCgwLCBway5zY2FuUHJvZ3Jlc3MgLSBkdCAqIDAuNDUpO1xuICAgICAgfVxuXG4gICAgICAvLyBEcmF3IGdsb3dpbmcgZ2FzIHBhY2tldFxuICAgICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkU2VjICogNCArIHBrLnBoYXNlKSAqIDAuMTtcbiAgICAgIHRoaXMuc3BlY3Ryb0dyYXBoaWNzLmZpbGxTdHlsZShway5jb2xvckhleCwgcGsuc2Nhbm5lZCA/IDAuMjQgOiAwLjM4KTtcbiAgICAgIHRoaXMuc3BlY3Ryb0dyYXBoaWNzLmZpbGxDaXJjbGUocGsueCwgcGsueSwgcGtSYWRpdXMgKiBwdWxzZSk7XG4gICAgICB0aGlzLnNwZWN0cm9HcmFwaGljcy5saW5lU3R5bGUoMi41LCBway5zY2FubmVkID8gMHhmZmZmZmYgOiBway5jb2xvckhleCwgcGsuc2Nhbm5lZCA/IDAuOTUgOiAwLjg1KTtcbiAgICAgIHRoaXMuc3BlY3Ryb0dyYXBoaWNzLnN0cm9rZUNpcmNsZShway54LCBway55LCBwa1JhZGl1cyAqIDAuODIpO1xuXG4gICAgICAvLyBTY2FuIHByb2dyZXNzIGFyY1xuICAgICAgaWYgKHBrLnNjYW5Qcm9ncmVzcyA+IDAgJiYgIXBrLnNjYW5uZWQpIHtcbiAgICAgICAgdGhpcy5zcGVjdHJvR3JhcGhpY3MubGluZVN0eWxlKDUsIDB4ZmZmZmZmLCAwLjk1KTtcbiAgICAgICAgdGhpcy5zcGVjdHJvR3JhcGhpY3MuYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMuc3BlY3Ryb0dyYXBoaWNzLmFyYyhcbiAgICAgICAgICBway54LFxuICAgICAgICAgIHBrLnksXG4gICAgICAgICAgcGtSYWRpdXMgKiAxLjA4LFxuICAgICAgICAgIC1NYXRoLlBJIC8gMixcbiAgICAgICAgICAtTWF0aC5QSSAvIDIgKyBNYXRoLlBJICogMiAqIHBrLnNjYW5Qcm9ncmVzcyxcbiAgICAgICAgICBmYWxzZVxuICAgICAgICApO1xuICAgICAgICB0aGlzLnNwZWN0cm9HcmFwaGljcy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG5cbiAgICAgIGlmIChway5sYWJlbFRleHQpIHtcbiAgICAgICAgcGsubGFiZWxUZXh0LnNldFBvc2l0aW9uKHBrLngsIHBrLnkpO1xuICAgICAgICBway5sYWJlbFRleHQuc2V0VGV4dChway5zY2FubmVkID8gYFx1MjcxMyAke3BrLnN5bWJvbH1gIDogcGsuc3ltYm9sKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0UHJvYmVQb3NpdGlvbigpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIHJldHVybiB7IHg6IE1hdGgucm91bmQodGhpcy5wcm9iZVBvcy54KSwgeTogTWF0aC5yb3VuZCh0aGlzLnByb2JlUG9zLnkpIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgeyBDb25jZXB0SWQsIFNjaWVuY2VDb25jZXB0LCBTcGVjdHJhbEVsZW1lbnRJbmZvLCBUdXRvcmlhbFN0ZXAsIFdvcmxkUHJlc2V0IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgV09STERfUFJFU0VUUzogV29ybGRQcmVzZXRbXSA9IFtcbiAge1xuICAgIGlkOiAna2VwbGVyLTUxYicsXG4gICAgbmFtZTogJ0tlcGxlci01MWInLFxuICAgIG5pY2tuYW1lOiAnQ290dG9uLVB1ZmYnLFxuICAgIGNvcmVSYWRpdXNFYXJ0aDogMS4zMixcbiAgICBpbml0aWFsUmFkaXVzRWFydGg6IDcuMSxcbiAgICBjb3JlTWFzc0VhcnRoOiAxLjksXG4gICAgaW5pdGlhbEVudk1hc3NFYXJ0aDogMC4yNSxcbiAgICBvcmJpdGFsUGVyaW9kRGF5czogNDUuMixcbiAgICB0aW50SGV4OiAweGZmYTZkOCxcbiAgICBkZXNjcmlwdGlvbjogJ0EgY2xhc3NpYyBzdXBlci1wdWZmISBOZWFybHkgYXMgd2lkZSBhcyBTYXR1cm4sIHlldCB3ZWlnaGluZyBvbmx5IHR3aWNlIGFzIG11Y2ggYXMgRWFydGguJyxcbiAgfSxcbiAge1xuICAgIGlkOiAna2VwbGVyLTUxYycsXG4gICAgbmFtZTogJ0tlcGxlci01MWMnLFxuICAgIG5pY2tuYW1lOiAnU3VnYXItQ2xvdWQnLFxuICAgIGNvcmVSYWRpdXNFYXJ0aDogMS40LFxuICAgIGluaXRpYWxSYWRpdXNFYXJ0aDogOS4wLFxuICAgIGNvcmVNYXNzRWFydGg6IDMuNixcbiAgICBpbml0aWFsRW52TWFzc0VhcnRoOiAwLjQsXG4gICAgb3JiaXRhbFBlcmlvZERheXM6IDg1LjMsXG4gICAgdGludEhleDogMHhkNmIwZmYsXG4gICAgZGVzY3JpcHRpb246ICdBbiB1bHRyYS1mbHVmZnkgd29ybGQgcHVmZmVkIHVwIGJ5IHdhcm0gaHlkcm9nZW4gZ2FzIGFuZCBzd2lybGluZyBoaWdoLWFsdGl0dWRlIGhhemUuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAna2VwbGVyLTUxZCcsXG4gICAgbmFtZTogJ0tlcGxlci01MWQnLFxuICAgIG5pY2tuYW1lOiAnRm9hbS1HaWFudCcsXG4gICAgY29yZVJhZGl1c0VhcnRoOiAxLjM2LFxuICAgIGluaXRpYWxSYWRpdXNFYXJ0aDogOS43LFxuICAgIGNvcmVNYXNzRWFydGg6IDUuMSxcbiAgICBpbml0aWFsRW52TWFzc0VhcnRoOiAwLjYsXG4gICAgb3JiaXRhbFBlcmlvZERheXM6IDEzMC4yLFxuICAgIHRpbnRIZXg6IDB4ZmZjNmE4LFxuICAgIGRlc2NyaXB0aW9uOiAnQmlnZ2VyIHRoYW4gU2F0dXJuIGJ1dCBsaWdodGVyIHRoYW4gU3R5cm9mb2FtISBJdHMgdGhpY2sgaGF6ZSBrZWVwcyBpdCBsb29raW5nIGV4dHJhIGdpYW50LicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgU1BFQ1RSQUxfRUxFTUVOVFM6IFNwZWN0cmFsRWxlbWVudEluZm9bXSA9IFtcbiAge1xuICAgIGlkOiAnaHlkcm9nZW4nLFxuICAgIHN5bWJvbDogJ0hcdTIwODInLFxuICAgIG5hbWU6ICdIeWRyb2dlbiBHYXMnLFxuICAgIHdhdmVsZW5ndGhObTogJzY1NiBubSAoSC1hbHBoYSknLFxuICAgIGNvbG9ySGV4OiAweGZmODVjOCxcbiAgICBjc3NDb2xvcjogJyNmZjlmZDYnLFxuICAgIHJld2FyZFJwOiAyNSxcbiAgICBmYWN0OiAnSHlkcm9nZW4gaXMgdGhlIGxpZ2h0ZXN0IGVsZW1lbnQgaW4gdGhlIHVuaXZlcnNlLiBZb3VuZy1zdGFyIFVWIGxpZ2h0IGhlYXRzIGl0IHVwIGZhc3Qgc28gaXQgZXNjYXBlcyBpbnRvIHNwYWNlIGxpa2Ugc3RlYW0gZnJvbSBhIGtldHRsZSEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdoZWxpdW0nLFxuICAgIHN5bWJvbDogJ0hlJyxcbiAgICBuYW1lOiAnSGVsaXVtIFRhaWwnLFxuICAgIHdhdmVsZW5ndGhObTogJzEwODMgbm0gKE5lYXItSVIpJyxcbiAgICBjb2xvckhleDogMHhmZmUwOGEsXG4gICAgY3NzQ29sb3I6ICcjZmZlMDhhJyxcbiAgICByZXdhcmRScDogMjUsXG4gICAgZmFjdDogJ0VzY2FwaW5nIGhlbGl1bSBmb3JtcyBhIGdpYW50IGdsb3dpbmcgY29tZXQtbGlrZSB0YWlsIGJlaGluZCBzdXBlci1wdWZmIHBsYW5ldHMsIGhlbHBpbmcgYXN0cm9ub21lcnMgbWVhc3VyZSBob3cgZmFzdCB0aGUgYWlyIGlzIGJsb3dpbmcgYXdheSEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtZXRoYW5lX2hhemUnLFxuICAgIHN5bWJvbDogJ0NIXHUyMDg0JyxcbiAgICBuYW1lOiAnUGhvdG9jaGVtaWNhbCBIYXplJyxcbiAgICB3YXZlbGVuZ3RoTm06ICcxNDAwIG5tIChTbW9nIEJhbmQpJyxcbiAgICBjb2xvckhleDogMHg4ZmY1ZGMsXG4gICAgY3NzQ29sb3I6ICcjOGZmNWRjJyxcbiAgICByZXdhcmRScDogMzAsXG4gICAgZmFjdDogJ1N1bmxpZ2h0IGJyZWFrcyBtZXRoYW5lIGludG8gdGlueSBmbG9hdGluZyBzb290LWxpa2UgcGFydGljbGVzLiBUaGlzIGhpZ2gtYWx0aXR1ZGUgaGF6ZSBibG9ja3MgbGlnaHQgYW5kIG1ha2VzIHRoZSBwbGFuZXQgbG9vayB3YXkgYmlnZ2VyIHRoYW4gaXRzIHJvY2t5IGNvcmUhJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBTQ0lFTkNFX0NPTkNFUFRTOiBSZWNvcmQ8Q29uY2VwdElkLCBTY2llbmNlQ29uY2VwdD4gPSB7XG4gIHN1cGVyX3B1ZmY6IHtcbiAgICBpZDogJ3N1cGVyX3B1ZmYnLFxuICAgIGJhZGdlOiAnQ29uY2VwdCAxIFx1MDBCNyBFeG9wbGFuZXQgRGVuc2l0eScsXG4gICAgdGl0bGU6ICdXaGF0IElzIGEgXCJTdXBlci1QdWZmXCIgUGxhbmV0PycsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnU3VwZXItcHVmZnMgYXJlIHlvdW5nIGV4b3BsYW5ldHMgdGhhdCBhcmUgYXMgd2lkZSBhcyBKdXBpdGVyIG9yIFNhdHVybiwgYnV0IGhhdmUgb25seSBhIGZldyB0aW1lcyBFYXJ0aFx1MjAxOXMgbWFzcy4gVGhhdCBnaXZlcyB0aGVtIGEgYnVsayBkZW5zaXR5IGJlbG93IDAuMSBnL2NtXHUwMEIzIScsXG4gICAgZXZlcnlkYXlBbmFsb2d5OlxuICAgICAgJ1RoaW5rIG9mIGEgZ2lhbnQgY2xvdWQgb2YgY290dG9uIGNhbmR5IG9yIGEgYmxvY2sgb2YgU3R5cm9mb2FtICh+MC4wNSBnL2NtXHUwMEIzKS4gRWFydGhcdTIwMTlzIHJvY2sgYW5kIGlyb24gY29yZSBpcyBvdmVyIDEwMCB0aW1lcyBkZW5zZXIgKDUuNSBnL2NtXHUwMEIzKSEnLFxuICB9LFxuICBwaG90b2V2YXBvcmF0aW9uOiB7XG4gICAgaWQ6ICdwaG90b2V2YXBvcmF0aW9uJyxcbiAgICBiYWRnZTogJ0NvbmNlcHQgMiBcdTAwQjcgQXRtb3NwaGVyaWMgRXNjYXBlJyxcbiAgICB0aXRsZTogJ1N0ZWxsYXIgVVYgUGhvdG9ldmFwb3JhdGlvbicsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnWW91bmcgc3RhcnMgYmxhc3Qgb3V0IGludGVuc2UgdWx0cmF2aW9sZXQgKFVWKSByYWRpYXRpb24gZHVyaW5nIHRoZWlyIGZpcnN0IDEwMCBtaWxsaW9uIHllYXJzLiBUaGF0IFVWIGVuZXJneSBoZWF0cyB0aGUgdG9wIG9mIGEgcGxhbmV0XHUyMDE5cyBoeWRyb2dlbiBhdG1vc3BoZXJlIHVudGlsIHRoZSBnYXMgbW92ZXMgZmFzdCBlbm91Z2ggdG8gZXNjYXBlIGdyYXZpdHkhJyxcbiAgICBldmVyeWRheUFuYWxvZ3k6XG4gICAgICAnSXRcdTIwMTlzIGxpa2UgcG9pbnRpbmcgYSB3YXJtIGhhaXIgZHJ5ZXIgYXQgYSBzY29vcCBvZiBjb3R0b24gY2FuZHkgXHUyMDE0IHRoZSBmbHVmZnkgb3V0ZXIgbGF5ZXJzIG1lbHQgYW5kIGJsb3cgYXdheSBpbnRvIGEgdHJhaWxpbmcgd2luZCBzdHJlYW0uJyxcbiAgfSxcbiAgcGhvdG9jaGVtaWNhbF9oYXplOiB7XG4gICAgaWQ6ICdwaG90b2NoZW1pY2FsX2hhemUnLFxuICAgIGJhZGdlOiAnQ29uY2VwdCAzIFx1MDBCNyBPcHRpY2FsIElsbHVzaW9uJyxcbiAgICB0aXRsZTogJ0hpZ2gtQWx0aXR1ZGUgUGhvdG9jaGVtaWNhbCBIYXplJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdXaGVuIFVWIGxpZ2h0IGhpdHMgbWV0aGFuZSBnYXMgaGlnaCBpbiB0aGUgYXRtb3NwaGVyZSwgaXQgY3JlYXRlcyB3aXNweSBwaG90b2NoZW1pY2FsIHNtb2cuIFRoaXMgaGF6ZSBmbG9hdHMgZmFyIGFib3ZlIHRoZSBwbGFuZXQsIGJsb2NraW5nIHN0YXJsaWdodCBhbmQgbWFraW5nIHRoZSBwbGFuZXQgbG9vayBleHRyYSBwdWZmeSEnLFxuICAgIGV2ZXJ5ZGF5QW5hbG9neTpcbiAgICAgICdKdXN0IGxpa2UgYSBmbHVmZnkgd2ludGVyIGNvYXQgbWFrZXMgeW91IGxvb2sgd2lkZXIgdGhhbiB5b3UgcmVhbGx5IGFyZSwgaGlnaC1hbHRpdHVkZSBoYXplIG1ha2VzIGEgc21hbGwgcm9ja3kgcGxhbmV0IGxvb2sgZ2lhbnQgdGhyb3VnaCBhIHRlbGVzY29wZS4nLFxuICB9LFxuICByYWRpdXNfdmFsbGV5OiB7XG4gICAgaWQ6ICdyYWRpdXNfdmFsbGV5JyxcbiAgICBiYWRnZTogJ0NvbmNlcHQgNCBcdTAwQjcgVGhlIENvc21pYyBHYXAnLFxuICAgIHRpdGxlOiAnVGhlIEZ1bHRvbiBSYWRpdXMgVmFsbGV5ICgxLjVcdTIwMTMyLjAgUlx1MjI5NSknLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ1doZW4gYXN0cm9ub21lcnMgbWVhc3VyZWQgdGhvdXNhbmRzIG9mIGV4b3BsYW5ldHMsIHRoZXkgZm91bmQgYSBteXN0ZXJpb3VzIGdhcDogbG90cyBvZiByb2NreSBTdXBlci1FYXJ0aHMgKDwgMS41IEVhcnRoIHJhZGlpKSBhbmQgcHVmZnkgU3ViLU5lcHR1bmVzICg+IDIuMCBFYXJ0aCByYWRpaSksIGJ1dCB2ZXJ5IGZldyBpbiBiZXR3ZWVuIScsXG4gICAgZXZlcnlkYXlBbmFsb2d5OlxuICAgICAgJ09uY2UgVVYgd2luZCBzdHJpcHMgYSBwbGFuZXQgZG93biB0byAyLjAgUlx1MjI5NSwgdGhlIGxhc3QgYml0IG9mIGxpZ2h0IGh5ZHJvZ2VuIHZhbmlzaGVzIHF1aWNrbHkgXHUyMDE0IHNvIHBsYW5ldHMgemlwIHJpZ2h0IGFjcm9zcyB0aGUgdmFsbGV5IGluc3RlYWQgb2Ygc3RvcHBpbmcgaW5zaWRlIGl0LicsXG4gIH0sXG4gIHN1cGVyX2VhcnRoX2NvcmU6IHtcbiAgICBpZDogJ3N1cGVyX2VhcnRoX2NvcmUnLFxuICAgIGJhZGdlOiAnQ29uY2VwdCA1IFx1MDBCNyBUcmFuc2Zvcm1hdGlvbiBDb21wbGV0ZScsXG4gICAgdGl0bGU6ICdSb2NreSBTdXBlci1FYXJ0aCBFeHBvc2VkIScsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnQWZ0ZXIgbWlsbGlvbnMgb2YgeWVhcnMgb2YgVVYgcGhvdG9ldmFwb3JhdGlvbiwgeW91ciBzdXBlci1wdWZmIGxvc3QgaXRzIGNvdHRvbi1jYW5keSBoeWRyb2dlbiBzaGVsbC4gQWxsIHRoYXQgcmVtYWlucyBpcyB0aGUgZGVuc2Ugcm9ja3ktYW5kLWljeSBjb3JlIHVuZGVybmVhdGggXHUyMDE0IG5vdyBhIFN1cGVyLUVhcnRoIScsXG4gICAgZXZlcnlkYXlBbmFsb2d5OlxuICAgICAgJ0xpa2UgZmluaXNoaW5nIGEgZ2lhbnQgY290dG9uLWNhbmR5IGNvbmUgYW5kIGRpc2NvdmVyaW5nIHRoZSBzdHVyZHkgcGFwZXIgY29uZSBhdCB0aGUgY2VudGVyIFx1MjAxNCBtdWNoIHNtYWxsZXIsIGJ1dCB3YXkgZGVuc2VyIScsXG4gIH0sXG4gIHNwZWN0cm9tZXRlcjoge1xuICAgIGlkOiAnc3BlY3Ryb21ldGVyJyxcbiAgICBiYWRnZTogJ0NvbmNlcHQgNiBcdTAwQjcgUmVhbC1Xb3JsZCBUb29sJyxcbiAgICB0aXRsZTogJ0hvdyBhIFNwZWN0cm9tZXRlciBSZWFkcyBHYXMgQ2xvdWRzJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdFdmVyeSBnYXMgYWJzb3JicyBpdHMgb3duIHNwZWNpYWwgY29sb3JzICh3YXZlbGVuZ3Rocykgb2Ygc3RhcmxpZ2h0IGxpa2UgYSBiYXJjb2RlLiBBc3Ryb25vbWVycyBhaW0gc3BhY2Ugc3BlY3Ryb21ldGVycyBhdCBlc2NhcGluZyBnYXMgY2xvdWRzIHRvIGlkZW50aWZ5IEh5ZHJvZ2VuLCBIZWxpdW0sIGFuZCBNZXRoYW5lIGhhemUhJyxcbiAgICBldmVyeWRheUFuYWxvZ3k6XG4gICAgICAnSXRcdTIwMTlzIGxpa2Ugc2hpbmluZyBhIGZsYXNobGlnaHQgdGhyb3VnaCBjb2xvcmVkIGplbGx5YmVhbnMgXHUyMDE0IGVhY2ggZ2FzIGxlYXZlcyBpdHMgb3duIHVubWlzdGFrYWJsZSBjb2xvciBmaW5nZXJwcmludCBpbiB0aGUgbGlnaHQuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICBzdGVwTnVtYmVyOiAxLFxuICAgIHRpdGxlOiAnV2VsY29tZSwgRXhvcGxhbmV0IFBoeXNpY2lzdCEnLFxuICAgIGJvZHk6ICdNZWV0IEtlcGxlci01MWIgXHUyMDE0IGEgXCJzdXBlci1wdWZmXCIgcGxhbmV0IGxpZ2h0ZXIgdGhhbiBjb3R0b24gY2FuZHkhIExvb2sgYXQgaXRzIHRpbnkgcm9ja3kgY29yZSBoaWRkZW4gaW5zaWRlIHRoYXQgaHVnZSBwYXN0ZWwgaHlkcm9nZW4gY2xvdWQuIFRhcCB0aGUgcGxhbmV0IHRvIGhlYXIgaXQgc3F1ZWFrIScsXG4gIH0sXG4gIHtcbiAgICBzdGVwTnVtYmVyOiAyLFxuICAgIHRpdGxlOiAnQ3JhbmsgVXAgdGhlIFlvdW5nLVN0YXIgVVYgV2luZCcsXG4gICAgYm9keTogJ0RyYWcgdGhlIFN0ZWxsYXIgVVYgT3V0cHV0IHNsaWRlciBvbiB0aGUgYm90dG9tIGxlZnQgdG8gYmxhc3QgZ2xvd2luZyBVViBzdHJlYW1zIGFjcm9zcyB0aGUgY29zbW9zLiBZb3UgY2FuIGFsc28gYWRqdXN0IEF0bW9zcGhlcmljIEhhemUgdG8gc2VlIGhvdyBzbW9nIHB1ZmZzIHVwIHRoZSBwbGFuZXQuJyxcbiAgfSxcbiAge1xuICAgIHN0ZXBOdW1iZXI6IDMsXG4gICAgdGl0bGU6ICdXYXRjaCAxMDAgTWlsbGlvbiBZZWFycyBVbmZvbGQnLFxuICAgIGJvZHk6ICdQcmVzcyBcdTI1QjYgUGxheSAob3IgZHJhZyB0aGUgMTAwIE15ciBUaW1lbGluZSkgYW5kIHdhdGNoIHRoZSBkb3Qgb24gdGhlIEZ1bHRvbiBSYWRpdXMgVmFsbGV5IGNoYXJ0IGRpdmUgZnJvbSBTdWItTmVwdHVuZSAoPiAyLjAgUlx1MjI5NSkgYWNyb3NzIHRoZSBWYWxsZXkgR2FwIGRvd24gdG8gYSByb2NreSBTdXBlci1FYXJ0aCAoPCAxLjUgUlx1MjI5NSkhJyxcbiAgfSxcbiAge1xuICAgIHN0ZXBOdW1iZXI6IDQsXG4gICAgdGl0bGU6ICdTY2FuIHRoZSBFc2NhcGluZyBHYXMgQ2xvdWQhJyxcbiAgICBib2R5OiAnQ2xpY2sgU2NhbiBHYXMgdG8gbGF1bmNoIHlvdXIgU3BlY3Ryb21ldGVyIFByb2JlLiBNb3ZlIG9yIHRhcCB0aGUgc2Nhbm5lciBvdmVyIHRoZSBnbG93aW5nIEhcdTIwODIsIEhlLCBhbmQgQ0hcdTIwODQgZ2FzIHBhY2tldHMgZHJpZnRpbmcgYmVoaW5kIHRoZSBwbGFuZXQgdG8gZWFybiBSZXNlYXJjaCBQb2ludHMhJyxcbiAgfSxcbl07XG5cbi8vIERldGVybWluaXN0aWMgYmFja2dyb3VuZCBleG9wbGFuZXQgc2NhdHRlciBwb2ludHMgKHRpbWUvcGVyaW9kIHByb3h5IHggaW4gMC4uMTAwLCByYWRpdXNFYXJ0aCB5KVxuLy8gQ2xlYXJseSBpbGx1c3RyYXRlcyB0aGUgYmltb2RhbCBGdWx0b24gUmFkaXVzIFZhbGxleSBnYXAgYmV0d2VlbiAxLjUgYW5kIDIuMCBSXHUyMjk1IVxuZXhwb3J0IGludGVyZmFjZSBDYXRhbG9nRG90IHtcbiAgeE5vcm06IG51bWJlcjsgLy8gMC4uMSBhY3Jvc3MgY2hhcnQgWFxuICByYWRpdXNFYXJ0aDogbnVtYmVyO1xufVxuXG5leHBvcnQgY29uc3QgQ0FUQUxPR19FWE9QTEFORVRTOiBDYXRhbG9nRG90W10gPSAoKCkgPT4ge1xuICBjb25zdCBkb3RzOiBDYXRhbG9nRG90W10gPSBbXTtcbiAgbGV0IHNlZWQgPSAxMzM3O1xuICBjb25zdCByYW5kID0gKCkgPT4ge1xuICAgIHNlZWQgPSAoc2VlZCAqIDE2ODA3KSAlIDIxNDc0ODM2NDc7XG4gICAgcmV0dXJuIChzZWVkIC0gMSkgLyAyMTQ3NDgzNjQ2O1xuICB9O1xuICAvLyBTdXBlci1FYXJ0aCBjbHVzdGVyICg8IDEuNSBSXHUyMjk1KVxuICBmb3IgKGxldCBpID0gMDsgaSA8IDM0OyBpKyspIHtcbiAgICBkb3RzLnB1c2goe1xuICAgICAgeE5vcm06IDAuMDggKyByYW5kKCkgKiAwLjg2LFxuICAgICAgcmFkaXVzRWFydGg6IDAuOTUgKyByYW5kKCkgKiAwLjUyLFxuICAgIH0pO1xuICB9XG4gIC8vIFN1Yi1OZXB0dW5lIC8gU3VwZXItUHVmZiBjbHVzdGVyICg+IDIuMCBSXHUyMjk1KVxuICBmb3IgKGxldCBpID0gMDsgaSA8IDM2OyBpKyspIHtcbiAgICBjb25zdCBpc1N1cGVyUHVmZiA9IHJhbmQoKSA8IDAuMjI7XG4gICAgZG90cy5wdXNoKHtcbiAgICAgIHhOb3JtOiAwLjA2ICsgcmFuZCgpICogMC44OCxcbiAgICAgIHJhZGl1c0VhcnRoOiBpc1N1cGVyUHVmZiA/IDQuNSArIHJhbmQoKSAqIDUuMiA6IDIuMDggKyByYW5kKCkgKiAyLjEsXG4gICAgfSk7XG4gIH1cbiAgLy8gU3BhcnNlIHZhbGxleSBpbmhhYml0YW50cyAoMS41NS4uMS45NSBSXHUyMjk1KVxuICBmb3IgKGxldCBpID0gMDsgaSA8IDU7IGkrKykge1xuICAgIGRvdHMucHVzaCh7XG4gICAgICB4Tm9ybTogMC4xNSArIHJhbmQoKSAqIDAuNyxcbiAgICAgIHJhZGl1c0VhcnRoOiAxLjU4ICsgcmFuZCgpICogMC4zNCxcbiAgICB9KTtcbiAgfVxuICByZXR1cm4gZG90cztcbn0pKCk7XG4iLCAiaW1wb3J0IHsgUGxhbmV0U25hcHNob3QsIFBsYW5ldFpvbmUsIFdvcmxkUHJlc2V0IH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgV09STERfUFJFU0VUUyB9IGZyb20gJy4uL2RhdGEvc2NpZW5jZURhdGEnO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0UHJlc2V0QnlJZChpZDogc3RyaW5nKTogV29ybGRQcmVzZXQge1xuICByZXR1cm4gV09STERfUFJFU0VUUy5maW5kKChwKSA9PiBwLmlkID09PSBpZCkgPz8gV09STERfUFJFU0VUU1swXTtcbn1cblxuLyoqXG4gKiBEZXRlcm1pbmlzdGljIHBob3RvZXZhcG9yYXRpb24gbW9kZWwgb3ZlciB0IGluIFswLCAxMDBdIE15ci5cbiAqIE1vZGVscyB5b3VuZy1zdGFyIFhVViBkZWNheSwgZW5lcmd5LWxpbWl0ZWQgSC9IZSBlbnZlbG9wZSBzdHJpcHBpbmcsXG4gKiBwaG90b2NoZW1pY2FsIGhhemUgaW5mbGF0aW9uLCBhbmQgcmFwaWQgY3Jvc3Npbmcgb2YgdGhlIEZ1bHRvbiBSYWRpdXMgVmFsbGV5ICgxLjUgLSAyLjAgUlx1MjI5NSkuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZVBsYW5ldEF0KFxuICBwcmVzZXQ6IFdvcmxkUHJlc2V0LFxuICB1dk91dHB1dDogbnVtYmVyLFxuICBoYXplRGVuc2l0eTogbnVtYmVyLFxuICB0aW1lTXlyOiBudW1iZXJcbik6IFBsYW5ldFNuYXBzaG90IHtcbiAgY29uc3QgdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgdGltZU15cikpO1xuICBjb25zdCB1diA9IE1hdGgubWF4KDAuMiwgTWF0aC5taW4oMy4wLCB1dk91dHB1dCkpO1xuICBjb25zdCBoYXplID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgaGF6ZURlbnNpdHkpKTtcblxuICAvLyBDdW11bGF0aXZlIFVWIGRvc2Ugb3ZlciBbMCwgdF0gTXlyIHdpdGggeW91bmctc3RhciBzYXR1cmF0aW9uICYgZGVjYXlcbiAgLy8gSW50ZWdyYWwgb2YgMSAvICgxICsgeC8yMileMC43NSBpcyBwcm9wb3J0aW9uYWwgdG8gKDEgKyB0LzIyKV4wLjI1IC0gMVxuICBjb25zdCBkb3NlRmFjdG9yID0gKE1hdGgucG93KDEgKyB0IC8gMTgsIDAuNDIpIC0gMSkgLyAoTWF0aC5wb3coMSArIDEwMCAvIDE4LCAwLjQyKSAtIDEpO1xuXG4gIC8vIEhpZ2hlciBjb3JlIG1hc3MgaG9sZHMgb250byBnYXMgc2xpZ2h0bHkgYmV0dGVyOyBoZWF2eSBoYXplIHByb3ZpZGVzIG1pbGQgVVYgc2hpZWxkaW5nICh+MTglKVxuICBjb25zdCBncmF2aXR5SG9sZCA9IE1hdGgucG93KHByZXNldC5jb3JlTWFzc0VhcnRoIC8gMi4yLCAwLjM1KTtcbiAgY29uc3QgaGF6ZVNoaWVsZCA9IDEgLSAwLjE4ICogaGF6ZTtcblxuICAvLyBTdHJpcHBpbmcgc3RyZW5ndGg6IGF0IHV2PTEuNCwgS2VwbGVyLTUxYiBsb3NlcyBpdHMgZW52ZWxvcGUgYXJvdW5kIH42NSBNeXIgYW5kIGNyb3NzZXMgdGhlIHZhbGxleSBjbGVhbmx5XG4gIGNvbnN0IHN0cmlwU3RyZW5ndGggPSAodXYgKiAxLjE4ICogaGF6ZVNoaWVsZCkgLyBncmF2aXR5SG9sZDtcbiAgY29uc3QgcmF3UmVtYWluaW5nID0gTWF0aC5leHAoLTIuODUgKiBzdHJpcFN0cmVuZ3RoICogZG9zZUZhY3Rvcik7XG5cbiAgLy8gUnVuYXdheSB2YWxsZXkgY3Jvc3Npbmc6IG9uY2UgZW52ZWxvcGUgZHJvcHMgYmVsb3cgfjEyJSwgdGhlIGxhc3QgbGlnaHQgSC9IZSBlc2NhcGVzIHJhcGlkbHlcbiAgbGV0IGVudmVsb3BlRnJhY3Rpb24gPSByYXdSZW1haW5pbmc7XG4gIGlmIChlbnZlbG9wZUZyYWN0aW9uIDwgMC4xNCkge1xuICAgIGNvbnN0IG5vcm0gPSBNYXRoLm1heCgwLCAoZW52ZWxvcGVGcmFjdGlvbiAtIDAuMDIpIC8gMC4xMik7XG4gICAgZW52ZWxvcGVGcmFjdGlvbiA9IDAuMTQgKiBNYXRoLnBvdyhub3JtLCAxLjg1KTtcbiAgfVxuICBlbnZlbG9wZUZyYWN0aW9uID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgZW52ZWxvcGVGcmFjdGlvbikpO1xuXG4gIC8vIEJhc2UgSC9IZSBwdWZmeSBlbnZlbG9wZSB0aGlja25lc3MgYWJvdmUgY29yZVxuICBjb25zdCBiYXNlRW52VGhpY2tuZXNzID0gcHJlc2V0LmluaXRpYWxSYWRpdXNFYXJ0aCAtIHByZXNldC5jb3JlUmFkaXVzRWFydGg7XG4gIC8vIFBob3RvY2hlbWljYWwgaGF6ZSBpbmZsYXRlcyB0aGUgYXBwYXJlbnQgb3B0aWNhbCB0cmFuc2l0IHJhZGl1cyBieSB1cCB0byArMzIlIHdoaWxlIGdhcyBpcyBwcmVzZW50XG4gIGNvbnN0IGhhemVCb29zdCA9IDEgKyAwLjMyICogKGhhemUgLSAwLjUpICogTWF0aC5wb3coZW52ZWxvcGVGcmFjdGlvbiwgMC40NSk7XG4gIGNvbnN0IGVudmVsb3BlUmFkaXVzRWFydGggPSBNYXRoLm1heCgwLCBiYXNlRW52VGhpY2tuZXNzICogTWF0aC5wb3coZW52ZWxvcGVGcmFjdGlvbiwgMC42MikgKiBoYXplQm9vc3QpO1xuICBjb25zdCByYWRpdXNFYXJ0aCA9IE1hdGgubWF4KHByZXNldC5jb3JlUmFkaXVzRWFydGgsIHByZXNldC5jb3JlUmFkaXVzRWFydGggKyBlbnZlbG9wZVJhZGl1c0VhcnRoKTtcblxuICAvLyBNYXNzICYgYnVsayBkZW5zaXR5IChFYXJ0aCBidWxrIGRlbnNpdHkgPSA1LjUxIGcvY21eMylcbiAgY29uc3QgbWFzc0VhcnRoID0gcHJlc2V0LmNvcmVNYXNzRWFydGggKyBwcmVzZXQuaW5pdGlhbEVudk1hc3NFYXJ0aCAqIGVudmVsb3BlRnJhY3Rpb247XG4gIGNvbnN0IGRlbnNpdHlHY20zID0gKG1hc3NFYXJ0aCAvIE1hdGgucG93KHJhZGl1c0VhcnRoLCAzKSkgKiA1LjUxO1xuXG4gIC8vIEluc3RhbnRhbmVvdXMgbm9ybWFsaXplZCBtYXNzLWxvc3MgcmF0ZSBmb3IgcGFydGljbGUgVkZYXG4gIGNvbnN0IGluc3RhbnRVdkZsdXggPSB1diAvIE1hdGgucG93KDEgKyB0IC8gMjQsIDAuNjUpO1xuICBjb25zdCBtYXNzTG9zc1JhdGUgPSBlbnZlbG9wZUZyYWN0aW9uID4gMC4wMDRcbiAgICA/IE1hdGgubWluKDEsIDAuMTggKyAwLjM2ICogaW5zdGFudFV2Rmx1eCAqIE1hdGgucG93KGVudmVsb3BlRnJhY3Rpb24sIDAuMzUpKVxuICAgIDogMDtcblxuICBjb25zdCB7IHpvbmUsIHpvbmVMYWJlbCB9ID0gY2xhc3NpZnlab25lKHJhZGl1c0VhcnRoLCBkZW5zaXR5R2NtMyk7XG4gIGNvbnN0IGRlbnNpdHlDb21wYXJpc29uID0gZGVzY3JpYmVEZW5zaXR5KGRlbnNpdHlHY20zKTtcblxuICByZXR1cm4ge1xuICAgIHRpbWVNeXI6IHQsXG4gICAgcmFkaXVzRWFydGgsXG4gICAgY29yZVJhZGl1c0VhcnRoOiBwcmVzZXQuY29yZVJhZGl1c0VhcnRoLFxuICAgIGVudmVsb3BlUmFkaXVzRWFydGgsXG4gICAgbWFzc0VhcnRoLFxuICAgIGRlbnNpdHlHY20zLFxuICAgIGVudmVsb3BlRnJhY3Rpb24sXG4gICAgbWFzc0xvc3NSYXRlLFxuICAgIHpvbmUsXG4gICAgem9uZUxhYmVsLFxuICAgIGRlbnNpdHlDb21wYXJpc29uLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY2xhc3NpZnlab25lKHJhZGl1c0VhcnRoOiBudW1iZXIsIGRlbnNpdHlHY20zOiBudW1iZXIpOiB7IHpvbmU6IFBsYW5ldFpvbmU7IHpvbmVMYWJlbDogc3RyaW5nIH0ge1xuICBpZiAocmFkaXVzRWFydGggPCAxLjUpIHtcbiAgICByZXR1cm4geyB6b25lOiAnc3VwZXItZWFydGgnLCB6b25lTGFiZWw6ICdTdXBlci1FYXJ0aCcgfTtcbiAgfVxuICBpZiAocmFkaXVzRWFydGggPD0gMi4wKSB7XG4gICAgcmV0dXJuIHsgem9uZTogJ3JhZGl1cy12YWxsZXknLCB6b25lTGFiZWw6ICdSYWRpdXMgVmFsbGV5IScgfTtcbiAgfVxuICBpZiAoZGVuc2l0eUdjbTMgPCAwLjEyICYmIHJhZGl1c0VhcnRoID4gMy41KSB7XG4gICAgcmV0dXJuIHsgem9uZTogJ3N1cGVyLXB1ZmYnLCB6b25lTGFiZWw6ICdTdXBlci1QdWZmJyB9O1xuICB9XG4gIHJldHVybiB7IHpvbmU6ICdzdWItbmVwdHVuZScsIHpvbmVMYWJlbDogJ1N1Yi1OZXB0dW5lJyB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZGVzY3JpYmVEZW5zaXR5KGRlbnNpdHlHY20zOiBudW1iZXIpOiBzdHJpbmcge1xuICBpZiAoZGVuc2l0eUdjbTMgPCAwLjA1KSB7XG4gICAgcmV0dXJuICdMaWdodGVyIHRoYW4gQ290dG9uIENhbmR5ICgwLjA1IGcvY21cdTAwQjMpISc7XG4gIH1cbiAgaWYgKGRlbnNpdHlHY20zIDwgMC4wOSkge1xuICAgIHJldHVybiAnRmx1ZmZ5IGFzIFN0eXJvZm9hbSAofjAuMDUgZy9jbVx1MDBCMykhJztcbiAgfVxuICBpZiAoZGVuc2l0eUdjbTMgPCAwLjM1KSB7XG4gICAgcmV0dXJuICdTb2Z0IGFzIGEgTWFyc2htYWxsb3cgKH4wLjI1IGcvY21cdTAwQjMpISc7XG4gIH1cbiAgaWYgKGRlbnNpdHlHY20zIDwgMS4xKSB7XG4gICAgcmV0dXJuICdMaWdodGVyIHRoYW4gV2F0ZXIgKDEuMCBnL2NtXHUwMEIzKSBcdTIwMTQgaXQgd291bGQgZmxvYXQhJztcbiAgfVxuICBpZiAoZGVuc2l0eUdjbTMgPCAzLjIpIHtcbiAgICByZXR1cm4gJ0RlbnNlIEljeSBTdWItTmVwdHVuZSAofjIuMCBnL2NtXHUwMEIzKSc7XG4gIH1cbiAgcmV0dXJuICdTb2xpZCBSb2NreSBTdXBlci1FYXJ0aCAofjUuNSBnL2NtXHUwMEIzKSEnO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc2FtcGxlVHJhamVjdG9yeShcbiAgcHJlc2V0OiBXb3JsZFByZXNldCxcbiAgdXZPdXRwdXQ6IG51bWJlcixcbiAgaGF6ZURlbnNpdHk6IG51bWJlcixcbiAgc3RlcHMgPSA1MFxuKTogUGxhbmV0U25hcHNob3RbXSB7XG4gIGNvbnN0IG91dDogUGxhbmV0U25hcHNob3RbXSA9IFtdO1xuICBmb3IgKGxldCBpID0gMDsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgY29uc3QgdCA9IChpIC8gc3RlcHMpICogMTAwO1xuICAgIG91dC5wdXNoKGV2YWx1YXRlUGxhbmV0QXQocHJlc2V0LCB1dk91dHB1dCwgaGF6ZURlbnNpdHksIHQpKTtcbiAgfVxuICByZXR1cm4gb3V0O1xufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBDQVRBTE9HX0VYT1BMQU5FVFMgfSBmcm9tICcuLi9kYXRhL3NjaWVuY2VEYXRhJztcbmltcG9ydCB7IFBsYW5ldFNuYXBzaG90IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgUmFkaXVzVmFsbGV5Q2hhcnQge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgb25TY3J1YjogKHRpbWVNeXI6IG51bWJlcikgPT4gdm9pZDtcbiAgcHJpdmF0ZSBkcmFnZ2luZyA9IGZhbHNlO1xuXG4gIC8vIENoYXJ0IGlubmVyIHBsb3QgbWFyZ2lucyAoQ1NTIHB4KVxuICBwcml2YXRlIHBhZCA9IHsgbGVmdDogMzQsIHJpZ2h0OiAxMiwgdG9wOiAxNCwgYm90dG9tOiAyMiB9O1xuICBwcml2YXRlIG1pblIgPSAwLjg1O1xuICBwcml2YXRlIG1heFIgPSAxMi41O1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsIG9uU2NydWI6ICh0aW1lTXlyOiBudW1iZXIpID0+IHZvaWQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgaW5pdGlhbGl6ZSAyRCBjb250ZXh0IGZvciBSYWRpdXNWYWxsZXlDaGFydCcpO1xuICAgIHRoaXMuY3R4ID0gY3R4O1xuICAgIHRoaXMub25TY3J1YiA9IG9uU2NydWI7XG4gICAgdGhpcy5iaW5kSW5wdXQoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZElucHV0KCk6IHZvaWQge1xuICAgIGNvbnN0IHNjcnViRnJvbUV2ZW50ID0gKGU6IFBvaW50ZXJFdmVudCkgPT4ge1xuICAgICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgaWYgKHJlY3Qud2lkdGggPD0gMCkgcmV0dXJuO1xuICAgICAgY29uc3QgeENzcyA9IGUuY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgICAgIGNvbnN0IHBsb3RXID0gTWF0aC5tYXgoMSwgcmVjdC53aWR0aCAtIHRoaXMucGFkLmxlZnQgLSB0aGlzLnBhZC5yaWdodCk7XG4gICAgICBjb25zdCBmcmFjID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgKHhDc3MgLSB0aGlzLnBhZC5sZWZ0KSAvIHBsb3RXKSk7XG4gICAgICB0aGlzLm9uU2NydWIoTWF0aC5yb3VuZChmcmFjICogMjAwKSAvIDIpOyAvLyAwLjUgTXlyIHN0ZXBzXG4gICAgfTtcblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICAgIHRoaXMuZHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgdGhpcy5jYW52YXMuc2V0UG9pbnRlckNhcHR1cmUoZS5wb2ludGVySWQpO1xuICAgICAgc2NydWJGcm9tRXZlbnQoZSk7XG4gICAgfSk7XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuZHJhZ2dpbmcpIHNjcnViRnJvbUV2ZW50KGUpO1xuICAgIH0pO1xuICAgIGNvbnN0IGVuZERyYWcgPSAoKSA9PiB7XG4gICAgICB0aGlzLmRyYWdnaW5nID0gZmFsc2U7XG4gICAgfTtcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBlbmREcmFnKTtcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgZW5kRHJhZyk7XG4gIH1cblxuICBwcml2YXRlIHJhZGl1c1RvWShyOiBudW1iZXIsIHBsb3RUb3A6IG51bWJlciwgcGxvdEg6IG51bWJlcik6IG51bWJlciB7XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KHRoaXMubWluUiwgTWF0aC5taW4odGhpcy5tYXhSLCByKSk7XG4gICAgY29uc3QgbG9nTWluID0gTWF0aC5sb2cxMCh0aGlzLm1pblIpO1xuICAgIGNvbnN0IGxvZ01heCA9IE1hdGgubG9nMTAodGhpcy5tYXhSKTtcbiAgICBjb25zdCBub3JtID0gKE1hdGgubG9nMTAoY2xhbXBlZCkgLSBsb2dNaW4pIC8gKGxvZ01heCAtIGxvZ01pbik7XG4gICAgcmV0dXJuIHBsb3RUb3AgKyBwbG90SCAqICgxIC0gbm9ybSk7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKHRyYWplY3Rvcnk6IFBsYW5ldFNuYXBzaG90W10sIGN1cnJlbnQ6IFBsYW5ldFNuYXBzaG90LCBwdWxzZVRpbWVTZWM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIGNvbnN0IGNzc1cgPSB0aGlzLmNhbnZhcy5jbGllbnRXaWR0aCB8fCAyODY7XG4gICAgY29uc3QgY3NzSCA9IHRoaXMuY2FudmFzLmNsaWVudEhlaWdodCB8fCAxNzU7XG4gICAgY29uc3QgdGFyZ2V0VyA9IE1hdGgucm91bmQoY3NzVyAqIGRwcik7XG4gICAgY29uc3QgdGFyZ2V0SCA9IE1hdGgucm91bmQoY3NzSCAqIGRwcik7XG4gICAgaWYgKHRoaXMuY2FudmFzLndpZHRoICE9PSB0YXJnZXRXIHx8IHRoaXMuY2FudmFzLmhlaWdodCAhPT0gdGFyZ2V0SCkge1xuICAgICAgdGhpcy5jYW52YXMud2lkdGggPSB0YXJnZXRXO1xuICAgICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gdGFyZ2V0SDtcbiAgICB9XG5cbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zY2FsZShkcHIsIGRwcik7XG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCBjc3NXLCBjc3NIKTtcblxuICAgIGNvbnN0IHsgbGVmdCwgcmlnaHQsIHRvcCwgYm90dG9tIH0gPSB0aGlzLnBhZDtcbiAgICBjb25zdCBwbG90VyA9IE1hdGgubWF4KDEwLCBjc3NXIC0gbGVmdCAtIHJpZ2h0KTtcbiAgICBjb25zdCBwbG90SCA9IE1hdGgubWF4KDEwLCBjc3NIIC0gdG9wIC0gYm90dG9tKTtcblxuICAgIC8vIDEuIFpvbmUgYmFja2dyb3VuZCBiYW5kc1xuICAgIGNvbnN0IHkyMCA9IHRoaXMucmFkaXVzVG9ZKDIuMCwgdG9wLCBwbG90SCk7XG4gICAgY29uc3QgeTE1ID0gdGhpcy5yYWRpdXNUb1koMS41LCB0b3AsIHBsb3RIKTtcblxuICAgIC8vIFN1Yi1OZXB0dW5lIC8gU3VwZXItUHVmZiB6b25lICg+IDIuMCBSXHUyMjk1KVxuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTUsIDE1OSwgMjE0LCAwLjExKSc7XG4gICAgY3R4LmZpbGxSZWN0KGxlZnQsIHRvcCwgcGxvdFcsIHkyMCAtIHRvcCk7XG5cbiAgICAvLyBGdWx0b24gUmFkaXVzIFZhbGxleSAoMS41IC0gMi4wIFJcdTIyOTUpXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI1NSwgMjI0LCAxMzgsIDAuMjIpJztcbiAgICBjdHguZmlsbFJlY3QobGVmdCwgeTIwLCBwbG90VywgeTE1IC0geTIwKTtcblxuICAgIC8vIFN1cGVyLUVhcnRoIHpvbmUgKDwgMS41IFJcdTIyOTUpXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE0MywgMjQ1LCAyMjAsIDAuMTEpJztcbiAgICBjdHguZmlsbFJlY3QobGVmdCwgeTE1LCBwbG90VywgdG9wICsgcGxvdEggLSB5MTUpO1xuXG4gICAgLy8gVmFsbGV5IGRhc2hlZCBib3VuZGFyaWVzXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2V0TGluZURhc2goWzQsIDRdKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDIyNCwgMTM4LCAwLjY1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8obGVmdCwgeTIwKTtcbiAgICBjdHgubGluZVRvKGxlZnQgKyBwbG90VywgeTIwKTtcbiAgICBjdHgubW92ZVRvKGxlZnQsIHkxNSk7XG4gICAgY3R4LmxpbmVUbyhsZWZ0ICsgcGxvdFcsIHkxNSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyAyLiBCYWNrZ3JvdW5kIGV4b3BsYW5ldCBjYXRhbG9nIHNjYXR0ZXIgZG90c1xuICAgIGZvciAoY29uc3QgZG90IG9mIENBVEFMT0dfRVhPUExBTkVUUykge1xuICAgICAgY29uc3QgZHggPSBsZWZ0ICsgZG90LnhOb3JtICogcGxvdFc7XG4gICAgICBjb25zdCBkeSA9IHRoaXMucmFkaXVzVG9ZKGRvdC5yYWRpdXNFYXJ0aCwgdG9wLCBwbG90SCk7XG4gICAgICBjdHguZmlsbFN0eWxlID1cbiAgICAgICAgZG90LnJhZGl1c0VhcnRoIDwgMS41XG4gICAgICAgICAgPyAncmdiYSgxNDMsIDI0NSwgMjIwLCAwLjM0KSdcbiAgICAgICAgICA6IGRvdC5yYWRpdXNFYXJ0aCA+IDIuMFxuICAgICAgICAgICAgPyAncmdiYSgyNTUsIDE3NSwgMjI0LCAwLjM0KSdcbiAgICAgICAgICAgIDogJ3JnYmEoMjU1LCAyMjQsIDEzOCwgMC4zMiknO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhkeCwgZHksIDIuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyAzLiBBeGVzICYgWS1heGlzIHRpY2tzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC4yMiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGxlZnQsIHRvcCk7XG4gICAgY3R4LmxpbmVUbyhsZWZ0LCB0b3AgKyBwbG90SCk7XG4gICAgY3R4LmxpbmVUbyhsZWZ0ICsgcGxvdFcsIHRvcCArIHBsb3RIKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZm9udCA9ICcxMHB4IFwiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2QyYzZmMCc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGZvciAoY29uc3QgdGlja1Igb2YgWzEsIDEuNSwgMiwgNCwgOF0pIHtcbiAgICAgIGNvbnN0IHR5ID0gdGhpcy5yYWRpdXNUb1kodGlja1IsIHRvcCwgcGxvdEgpO1xuICAgICAgY3R4LmZpbGxUZXh0KGAke3RpY2tSfWAsIGxlZnQgLSA1LCB0eSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjA4KSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGxlZnQsIHR5KTtcbiAgICAgIGN0eC5saW5lVG8obGVmdCArIHBsb3RXLCB0eSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gWC1heGlzIHRpY2tzICgwLCA1MCwgMTAwIE15cilcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ3RvcCc7XG4gICAgZm9yIChjb25zdCB0VGljayBvZiBbMCwgNTAsIDEwMF0pIHtcbiAgICAgIGNvbnN0IHR4ID0gbGVmdCArICh0VGljayAvIDEwMCkgKiBwbG90VztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSB0VGljayA9PT0gMCA/ICdsZWZ0JyA6IHRUaWNrID09PSAxMDAgPyAncmlnaHQnIDogJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFRleHQoYCR7dFRpY2t9IE15cmAsIHR4LCB0b3AgKyBwbG90SCArIDUpO1xuICAgIH1cblxuICAgIC8vIFZhbGxleSBpbmxpbmUgbGFiZWxcbiAgICBjdHguZm9udCA9ICdib2xkIDkuNXB4IFwiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTUsIDIzNiwgMTc1LCAwLjkyKSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dCgnUkFESVVTIFZBTExFWScsIGxlZnQgKyBwbG90VyAtIDQsICh5MTUgKyB5MjApICogMC41KTtcblxuICAgIC8vIFktYXhpcyB0aXRsZVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZvbnQgPSAnMTBweCBcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZmJjZTMnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgIGN0eC5maWxsVGV4dCgnUlx1MjI5NScsIDQsIDIpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyA0LiBGdWxsIHByZWRpY3RlZCB0cmFqZWN0b3J5IGN1cnZlICgwLi4xMDAgTXlyKVxuICAgIGlmICh0cmFqZWN0b3J5Lmxlbmd0aCA+IDEpIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjM1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbMywgM10pO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgdHJhamVjdG9yeS5mb3JFYWNoKChwdCwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IHB4ID0gbGVmdCArIChwdC50aW1lTXlyIC8gMTAwKSAqIHBsb3RXO1xuICAgICAgICBjb25zdCBweSA9IHRoaXMucmFkaXVzVG9ZKHB0LnJhZGl1c0VhcnRoLCB0b3AsIHBsb3RIKTtcbiAgICAgICAgaWYgKGlkeCA9PT0gMCkgY3R4Lm1vdmVUbyhweCwgcHkpO1xuICAgICAgICBlbHNlIGN0eC5saW5lVG8ocHgsIHB5KTtcbiAgICAgIH0pO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcblxuICAgICAgLy8gRWxhcHNlZCBnbG93aW5nIHRyYWlsIHVwIHRvIGN1cnJlbnQudGltZU15clxuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChsZWZ0LCB0b3AsIGxlZnQgKyBwbG90VywgdG9wICsgcGxvdEgpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJyNmZjlmZDYnKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNTUsICcjZmZlMDhhJyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAnIzhmZjVkYycpO1xuXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgbGV0IHN0YXJ0ZWQgPSBmYWxzZTtcbiAgICAgIGZvciAoY29uc3QgcHQgb2YgdHJhamVjdG9yeSkge1xuICAgICAgICBpZiAocHQudGltZU15ciA+IGN1cnJlbnQudGltZU15cikgYnJlYWs7XG4gICAgICAgIGNvbnN0IHB4ID0gbGVmdCArIChwdC50aW1lTXlyIC8gMTAwKSAqIHBsb3RXO1xuICAgICAgICBjb25zdCBweSA9IHRoaXMucmFkaXVzVG9ZKHB0LnJhZGl1c0VhcnRoLCB0b3AsIHBsb3RIKTtcbiAgICAgICAgaWYgKCFzdGFydGVkKSB7XG4gICAgICAgICAgY3R4Lm1vdmVUbyhweCwgcHkpO1xuICAgICAgICAgIHN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGN0eC5saW5lVG8ocHgsIHB5KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgY29uc3QgY3VyWCA9IGxlZnQgKyAoY3VycmVudC50aW1lTXlyIC8gMTAwKSAqIHBsb3RXO1xuICAgICAgY29uc3QgY3VyWSA9IHRoaXMucmFkaXVzVG9ZKGN1cnJlbnQucmFkaXVzRWFydGgsIHRvcCwgcGxvdEgpO1xuICAgICAgaWYgKCFzdGFydGVkKSBjdHgubW92ZVRvKGN1clgsIGN1clkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKGN1clgsIGN1clkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyA1LiBDdXJyZW50IHBsYW5ldCBwdWxzaW5nIG1hcmtlclxuICAgIGNvbnN0IGN1clggPSBsZWZ0ICsgKGN1cnJlbnQudGltZU15ciAvIDEwMCkgKiBwbG90VztcbiAgICBjb25zdCBjdXJZID0gdGhpcy5yYWRpdXNUb1koY3VycmVudC5yYWRpdXNFYXJ0aCwgdG9wLCBwbG90SCk7XG4gICAgY29uc3QgcHVsc2UgPSA3ICsgTWF0aC5zaW4ocHVsc2VUaW1lU2VjICogNS4yKSAqIDIuMjtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTUsIDIyNCwgMTM4LCAwLjM1KSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3VyWCwgY3VyWSwgcHVsc2UsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmZmZmJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmNmVjNyc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjdXJYLCBjdXJZLCA0LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHtcbiAgU0NJRU5DRV9DT05DRVBUUyxcbiAgU1BFQ1RSQUxfRUxFTUVOVFMsXG4gIFRVVE9SSUFMX1NURVBTLFxuICBXT1JMRF9QUkVTRVRTLFxufSBmcm9tICcuLi9kYXRhL3NjaWVuY2VEYXRhJztcbmltcG9ydCB7IGdldFByZXNldEJ5SWQsIHNhbXBsZVRyYWplY3RvcnkgfSBmcm9tICcuLi9waHlzaWNzL3Bob3RvZXZhcG9yYXRpb24nO1xuaW1wb3J0IHsgQ29zbW9zU2NlbmUgfSBmcm9tICcuLi9zY2VuZXMvQ29zbW9zU2NlbmUnO1xuaW1wb3J0IHsgQ29uY2VwdElkLCBFbGVtZW50SWQsIFBsYW5ldFNuYXBzaG90LCBQbGFuZXRab25lLCBTYXZlRGF0YSB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IFJhZGl1c1ZhbGxleUNoYXJ0IH0gZnJvbSAnLi9SYWRpdXNWYWxsZXlDaGFydCc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2NvdHRvbl9jYW5keV9jb3Ntb3NfdjEnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICByZXNlYXJjaFBvaW50czogMCxcbiAgZGlzY292ZXJlZENvbmNlcHRzOiBbXSxcbiAgc2Nhbm5lZEVsZW1lbnRzOiBbXSxcbiAgdHV0b3JpYWxDb21wbGV0ZWQ6IGZhbHNlLFxufTtcblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIHNjZW5lOiBDb3Ntb3NTY2VuZTtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGNoYXJ0OiBSYWRpdXNWYWxsZXlDaGFydDtcblxuICBwdWJsaWMgc2NyZWVuOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJyA9ICd0aXRsZSc7XG4gIHB1YmxpYyBzYXZlOiBTYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuXG4gIHByaXZhdGUgdHV0b3JpYWxJbmRleCA9IDA7XG4gIHByaXZhdGUgdHV0b3JpYWxWaXNpYmxlID0gZmFsc2U7XG4gIHByaXZhdGUgbW9kYWxPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgcHVsc2VDbG9jayA9IDA7XG4gIHByaXZhdGUgYXVkaW9Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBhdWRpb1VubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgc3RvcEF1dG9TYXZlPzogKCkgPT4gdm9pZDtcblxuICAvLyBDYWNoZWQgRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtZ2FtZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGh1ZFJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJvb3QnKSE7XG4gIHByaXZhdGUgcHJlc2V0UGlsbHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHJlc2V0LXBpbGxzJykhO1xuICBwcml2YXRlIHJwQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncnAtYmFkZ2UnKSE7XG4gIHByaXZhdGUgZ3VpZGVDb3VudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWlkZS1jb3VudCcpITtcbiAgcHJpdmF0ZSBidG5GaWVsZEd1aWRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1maWVsZC1ndWlkZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Ub2dnbGVDaGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdG9nZ2xlLWNoYXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgY2hhcnRQYW5lbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaGFydC1wYW5lbCcpITtcblxuICBwcml2YXRlIGh1ZFBsYW5ldE5hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXBsYW5ldC1uYW1lJykhO1xuICBwcml2YXRlIGh1ZFpvbmVDaGlwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC16b25lLWNoaXAnKSE7XG4gIHByaXZhdGUgaHVkRGVuc2l0eSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZGVuc2l0eScpITtcbiAgcHJpdmF0ZSBodWREZW5zaXR5Q29tcGFyZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZGVuc2l0eS1jb21wYXJlJykhO1xuICBwcml2YXRlIGh1ZFJhZGl1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcmFkaXVzJykhO1xuICBwcml2YXRlIGh1ZFRpbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRpbWUnKSE7XG4gIHByaXZhdGUgaHVkRW52ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1lbnYnKSE7XG5cbiAgcHJpdmF0ZSBzbGlkZXJVdiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItdXYnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHZhbFV2ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC11dicpITtcbiAgcHJpdmF0ZSBzbGlkZXJIYXplID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1oYXplJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxIYXplID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1oYXplJykhO1xuICBwcml2YXRlIHNsaWRlclRpbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLXRpbWUnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHZhbFRpbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXRpbWUnKSE7XG4gIHByaXZhdGUgYnRuUGxheVBhdXNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wbGF5LXBhdXNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmV3aW5kID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXdpbmQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TcGVjdHJvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zcGVjdHJvJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgc3BlY3Ryb0JhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzcGVjdHJvLWJhcicpITtcblxuICBwcml2YXRlIHR1dG9yaWFsQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLWJhbm5lcicpITtcbiAgcHJpdmF0ZSB0dXRTdGVwVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1zdGVwLXRhZycpITtcbiAgcHJpdmF0ZSB0dXRCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1ib2R5JykhO1xuICBwcml2YXRlIGJ0blR1dE5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dC1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVHV0U2tpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LXNraXAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHNjaWVuY2VNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY2llbmNlLW1vZGFsJykhO1xuICBwcml2YXRlIG1vZGFsQ2FyZENvbnRlbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY2FyZC1jb250ZW50JykhO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBDb3Ntb3NTY2VuZSkge1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdjY2NfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA3MCxcbiAgICB9KTtcblxuICAgIGNvbnN0IGNoYXJ0Q2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbGxleS1jaGFydC1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLmNoYXJ0ID0gbmV3IFJhZGl1c1ZhbGxleUNoYXJ0KGNoYXJ0Q2FudmFzLCAodGltZU15cikgPT4ge1xuICAgICAgdGhpcy5zY2VuZS5zZXRQYXJhbXMoeyB0aW1lTXlyLCBwbGF5aW5nOiBmYWxzZSB9KTtcbiAgICAgIHRoaXMudXBkYXRlUGxheUJ1dHRvbigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idWlsZFByZXNldEJ1dHRvbnMoKTtcbiAgICB0aGlzLmJpbmREb21FdmVudHMoKTtcbiAgICB0aGlzLmJpbmRTY2VuZUV2ZW50cygpO1xuICAgIHRoaXMuaHlkcmF0ZVNhdmUoKTtcbiAgICB0aGlzLnVwZGF0ZU11dGVJY29uKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4+KFNBVkVfS0VZLCBERUZBVUxUX1NBVkUpO1xuICAgICAgaWYgKGxvYWRlZCAmJiB0eXBlb2YgbG9hZGVkID09PSAnb2JqZWN0Jykge1xuICAgICAgICB0aGlzLnNhdmUgPSB7XG4gICAgICAgICAgLi4uc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSksXG4gICAgICAgICAgLi4ubG9hZGVkLFxuICAgICAgICAgIHJlc2VhcmNoUG9pbnRzOiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkLnJlc2VhcmNoUG9pbnRzKSA/IGxvYWRlZC5yZXNlYXJjaFBvaW50cyEgOiAwLFxuICAgICAgICAgIGRpc2NvdmVyZWRDb25jZXB0czogQXJyYXkuaXNBcnJheShsb2FkZWQuZGlzY292ZXJlZENvbmNlcHRzKSA/IGxvYWRlZC5kaXNjb3ZlcmVkQ29uY2VwdHMgOiBbXSxcbiAgICAgICAgICBzY2FubmVkRWxlbWVudHM6IEFycmF5LmlzQXJyYXkobG9hZGVkLnNjYW5uZWRFbGVtZW50cykgPyBsb2FkZWQuc2Nhbm5lZEVsZW1lbnRzIDogW10sXG4gICAgICAgICAgdHV0b3JpYWxDb21wbGV0ZWQ6IEJvb2xlYW4obG9hZGVkLnR1dG9yaWFsQ29tcGxldGVkKSxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuc2F2ZSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICAgIH1cblxuICAgIHRoaXMuc2NlbmUuc3luY1NjYW5uZWRFbGVtZW50cyh0aGlzLnNhdmUuc2Nhbm5lZEVsZW1lbnRzKTtcbiAgICB0aGlzLnJlZnJlc2hQcm9ncmVzc0JhZGdlcygpO1xuICAgIHRoaXMucmVmcmVzaFNwZWN0cm9DaGlwcygpO1xuXG4gICAgdGhpcy5zdG9wQXV0b1NhdmUgPSByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IFtTQVZFX0tFWV06IHRoaXMuc2F2ZSB9KSwge1xuICAgICAgaW50ZXJ2YWxNczogMTIwMDAsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3RTYXZlKCk6IHZvaWQge1xuICAgIHNhdmVTdGF0ZShTQVZFX0tFWSwgdGhpcy5zYXZlKS5jYXRjaCgoKSA9PiB7fSk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIHVubG9ja0FuZFN0YXJ0QXVkaW8oKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKCF0aGlzLmF1ZGlvVW5sb2NrZWQpIHtcbiAgICAgIHRoaXMuYXVkaW9VbmxvY2tlZCA9IHRydWU7XG4gICAgICBhd2FpdCB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYXVkaW9Mb2FkZWQpIHtcbiAgICAgIHRoaXMuYXVkaW9Mb2FkZWQgPSB0cnVlO1xuICAgICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2Nvc21vc19iZ20ubXAzJyxcbiAgICAgICAgdXZfc3dvb3NoOiAnYXNzZXRzL2F1ZGlvL3V2X3N3b29zaC53YXYnLFxuICAgICAgICBwbGFuZXRfc3F1ZWFrOiAnYXNzZXRzL2F1ZGlvL3BsYW5ldF9zcXVlYWsud2F2JyxcbiAgICAgICAgdWlfY2xpY2s6ICdhc3NldHMvYXVkaW8vdWlfY2xpY2sud2F2JyxcbiAgICAgICAgc2Nhbl9jaGltZTogJ2Fzc2V0cy9hdWRpby9zY2FuX2NoaW1lLndhdicsXG4gICAgICAgIGRpc2NvdmVyeTogJ2Fzc2V0cy9hdWRpby9kaXNjb3Zlcnkud2F2JyxcbiAgICAgICAgc2Nhbl9waW5nOiAnYXNzZXRzL2F1ZGlvL3NjYW5fcGluZy53YXYnLFxuICAgICAgfSk7XG4gICAgfVxuICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYXVkaW9Mb2FkZWQpIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snLCB7IHZvbHVtZTogMC41NSwgaml0dGVyOiAwLjA4IH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFByZXNldEJ1dHRvbnMoKTogdm9pZCB7XG4gICAgdGhpcy5wcmVzZXRQaWxscy5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHByZXNldCBvZiBXT1JMRF9QUkVTRVRTKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYHBpbGwtYnRuJHtwcmVzZXQuaWQgPT09IHRoaXMuc2NlbmUucGFyYW1zLnByZXNldElkID8gJyBhY3RpdmUnIDogJyd9YDtcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IGAke3ByZXNldC5uYW1lfWA7XG4gICAgICBidG4udGl0bGUgPSBgJHtwcmVzZXQubmFtZX0gKCR7cHJlc2V0Lm5pY2tuYW1lfSlgO1xuICAgICAgYnRuLmRhdGFzZXQucHJlc2V0SWQgPSBwcmVzZXQuaWQ7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuc2NlbmUuc2V0UGFyYW1zKHsgcHJlc2V0SWQ6IHByZXNldC5pZCwgdGltZU15cjogMCwgcGxheWluZzogZmFsc2UgfSk7XG4gICAgICAgIHRoaXMudXBkYXRlUHJlc2V0QWN0aXZlKCk7XG4gICAgICAgIHRoaXMudXBkYXRlUGxheUJ1dHRvbigpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLnByZXNldFBpbGxzLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQcmVzZXRBY3RpdmUoKTogdm9pZCB7XG4gICAgY29uc3QgYnRucyA9IHRoaXMucHJlc2V0UGlsbHMucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5waWxsLWJ0bicpO1xuICAgIGJ0bnMuZm9yRWFjaCgoYikgPT4ge1xuICAgICAgYi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBiLmRhdGFzZXQucHJlc2V0SWQgPT09IHRoaXMuc2NlbmUucGFyYW1zLnByZXNldElkKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZFJvb3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICB0aGlzLnVubG9ja0FuZFN0YXJ0QXVkaW8oKS50aGVuKCgpID0+IHtcbiAgICAgIHRoaXMucGxheUNsaWNrKCk7XG4gICAgfSk7XG5cbiAgICAvLyBCZWdpbiBmcmllbmRseSBpbnRlcmFjdGl2ZSBvbmJvYXJkaW5nIHR1dG9yaWFsIG9uIGZpcnN0IHNlc3Npb25cbiAgICBpZiAoIXRoaXMuc2F2ZS50dXRvcmlhbENvbXBsZXRlZCkge1xuICAgICAgdGhpcy50dXRvcmlhbEluZGV4ID0gMDtcbiAgICAgIHRoaXMuc2hvd1R1dG9yaWFsU3RlcCgwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy51bmxvY2tDb25jZXB0KCdzdXBlcl9wdWZmJywgZmFsc2UpO1xuICAgIH1cblxuICAgIHRoaXMuc3luY0h1ZEZyb21TbmFwc2hvdCh0aGlzLnNjZW5lLnNuYXBzaG90KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZERvbUV2ZW50cygpOiB2b2lkIHtcbiAgICAvLyBBbGxvdyBjbGlja2luZyBTdGFydCBidXR0b24gb3IgYW55d2hlcmUgb24gdGl0bGUgY2FyZCB0byBiZWdpbiBpbW1lZGlhdGVseVxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpKTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMudGl0bGVPdmVybGF5KSB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zbGlkZXJVdi5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIGNvbnN0IHV2ID0gcGFyc2VGbG9hdCh0aGlzLnNsaWRlclV2LnZhbHVlKTtcbiAgICAgIHRoaXMuc2NlbmUuc2V0UGFyYW1zKHsgdXZPdXRwdXQ6IHV2IH0pO1xuICAgICAgdGhpcy52YWxVdi50ZXh0Q29udGVudCA9IGAke3V2LnRvRml4ZWQoMSl9XHUwMEQ3IFVWYDtcbiAgICAgIGlmICh1diA+PSAyLjApIHtcbiAgICAgICAgdGhpcy51bmxvY2tDb25jZXB0KCdwaG90b2V2YXBvcmF0aW9uJywgdHJ1ZSk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy50dXRvcmlhbFZpc2libGUgJiYgdGhpcy50dXRvcmlhbEluZGV4ID09PSAxKSB7XG4gICAgICAgIHRoaXMuc2hvd1R1dG9yaWFsU3RlcCgyKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuc2xpZGVySGF6ZS5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIGNvbnN0IHBjdCA9IHBhcnNlRmxvYXQodGhpcy5zbGlkZXJIYXplLnZhbHVlKTtcbiAgICAgIHRoaXMuc2NlbmUuc2V0UGFyYW1zKHsgaGF6ZURlbnNpdHk6IHBjdCAvIDEwMCB9KTtcbiAgICAgIHRoaXMudmFsSGF6ZS50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQocGN0KX0lYDtcbiAgICAgIHRoaXMudW5sb2NrQ29uY2VwdCgncGhvdG9jaGVtaWNhbF9oYXplJywgdHJ1ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNsaWRlclRpbWUuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICBjb25zdCB0ID0gcGFyc2VGbG9hdCh0aGlzLnNsaWRlclRpbWUudmFsdWUpO1xuICAgICAgdGhpcy5zY2VuZS5zZXRQYXJhbXMoeyB0aW1lTXlyOiB0LCBwbGF5aW5nOiBmYWxzZSB9KTtcbiAgICAgIHRoaXMudXBkYXRlUGxheUJ1dHRvbigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5QbGF5UGF1c2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnBsYXlDbGljaygpO1xuICAgICAgY29uc3Qgd2lsbFBsYXkgPSAhdGhpcy5zY2VuZS5wYXJhbXMucGxheWluZztcbiAgICAgIGlmICh3aWxsUGxheSAmJiB0aGlzLnNjZW5lLnBhcmFtcy50aW1lTXlyID49IDk5LjUpIHtcbiAgICAgICAgdGhpcy5zY2VuZS5zZXRQYXJhbXMoeyB0aW1lTXlyOiAwLCBwbGF5aW5nOiB0cnVlIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zY2VuZS5zZXRQYXJhbXMoeyBwbGF5aW5nOiB3aWxsUGxheSB9KTtcbiAgICAgIH1cbiAgICAgIHRoaXMudXBkYXRlUGxheUJ1dHRvbigpO1xuICAgICAgaWYgKHdpbGxQbGF5KSB7XG4gICAgICAgIHRoaXMudW5sb2NrQ29uY2VwdCgncGhvdG9ldmFwb3JhdGlvbicsIGZhbHNlKTtcbiAgICAgICAgaWYgKHRoaXMudHV0b3JpYWxWaXNpYmxlICYmIHRoaXMudHV0b3JpYWxJbmRleCA9PT0gMikge1xuICAgICAgICAgIHRoaXMuc2hvd1R1dG9yaWFsU3RlcCgzKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZXdpbmQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zY2VuZS5zZXRQYXJhbXMoeyB0aW1lTXlyOiAwLCBwbGF5aW5nOiBmYWxzZSB9KTtcbiAgICAgIHRoaXMudXBkYXRlUGxheUJ1dHRvbigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TcGVjdHJvLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMudG9nZ2xlU3BlY3Ryb21ldGVyKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUljb24oKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuRmllbGRHdWlkZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLm9wZW5GaWVsZEd1aWRlTW9kYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVG9nZ2xlQ2hhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jaGFydFBhbmVsLmNsYXNzTGlzdC50b2dnbGUoJ21vYmlsZS1jb2xsYXBzZWQnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVHV0TmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMucGxheUNsaWNrKCk7XG4gICAgICBpZiAodGhpcy50dXRvcmlhbEluZGV4IDwgVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSkge1xuICAgICAgICB0aGlzLnNob3dUdXRvcmlhbFN0ZXAodGhpcy50dXRvcmlhbEluZGV4ICsgMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmZpbmlzaFR1dG9yaWFsKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blR1dFNraXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5maW5pc2hUdXRvcmlhbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZVNwZWN0cm9tZXRlcihmb3JjZT86IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0ID0gZm9yY2UgIT09IHVuZGVmaW5lZCA/IGZvcmNlIDogIXRoaXMuc2NlbmUuc3BlY3Ryb0FjdGl2ZTtcbiAgICB0aGlzLnNjZW5lLnNldFNwZWN0cm9tZXRlckFjdGl2ZShuZXh0KTtcbiAgICB0aGlzLmJ0blNwZWN0cm8uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgbmV4dCk7XG4gICAgdGhpcy5idG5TcGVjdHJvLnRleHRDb250ZW50ID0gbmV4dCA/ICdFeGl0IFNjYW4nIDogJ1NjYW4gR2FzJztcbiAgICB0aGlzLnNwZWN0cm9CYXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIW5leHQpO1xuXG4gICAgaWYgKG5leHQpIHtcbiAgICAgIHRoaXMudW5sb2NrQ29uY2VwdCgnc3BlY3Ryb21ldGVyJywgdHJ1ZSk7XG4gICAgICBpZiAodGhpcy50dXRvcmlhbFZpc2libGUgJiYgdGhpcy50dXRvcmlhbEluZGV4ID09PSAzKSB7XG4gICAgICAgIHRoaXMuZmluaXNoVHV0b3JpYWwoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRTY2VuZUV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLnNjZW5lLmJ1cy5vbignc25hcHNob3QtdXBkYXRlZCcsIChzbmFwOiBQbGFuZXRTbmFwc2hvdCwgcHJldlpvbmU6IFBsYW5ldFpvbmUpID0+IHtcbiAgICAgIHRoaXMuc3luY0h1ZEZyb21TbmFwc2hvdChzbmFwKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnR1dG9yaWFsVmlzaWJsZSkge1xuICAgICAgICBpZiAoc25hcC56b25lID09PSAncmFkaXVzLXZhbGxleScgJiYgcHJldlpvbmUgIT09ICdyYWRpdXMtdmFsbGV5Jykge1xuICAgICAgICAgIHRoaXMudW5sb2NrQ29uY2VwdCgncmFkaXVzX3ZhbGxleScsIHRydWUpO1xuICAgICAgICB9IGVsc2UgaWYgKHNuYXAuem9uZSA9PT0gJ3N1cGVyLWVhcnRoJyAmJiBwcmV2Wm9uZSAhPT0gJ3N1cGVyLWVhcnRoJykge1xuICAgICAgICAgIHRoaXMudW5sb2NrQ29uY2VwdCgnc3VwZXJfZWFydGhfY29yZScsIHRydWUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnNjZW5lLmJ1cy5vbigndGltZWxpbmUtZmluaXNoZWQnLCAoKSA9PiB7XG4gICAgICB0aGlzLnVwZGF0ZVBsYXlCdXR0b24oKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2NlbmUuYnVzLm9uKCdwbGFuZXQtc3F1ZWFrJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuYXVkaW9Mb2FkZWQpIHRoaXMuYXVkaW8ucGxheVNmeCgncGxhbmV0X3NxdWVhaycsIHsgdm9sdW1lOiAwLjcsIGppdHRlcjogMC4xNCB9KTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMudW5sb2NrQ29uY2VwdCgnc3VwZXJfcHVmZicsICF0aGlzLnR1dG9yaWFsVmlzaWJsZSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnNjZW5lLmJ1cy5vbigndXYtc3dvb3NoJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuYXVkaW9Mb2FkZWQpIHRoaXMuYXVkaW8ucGxheVNmeCgndXZfc3dvb3NoJywgeyB2b2x1bWU6IDAuNTIsIGppdHRlcjogMC4xMiB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2NlbmUuYnVzLm9uKCdzY2FuLXBpbmcnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5hdWRpb0xvYWRlZCkgdGhpcy5hdWRpby5wbGF5U2Z4KCdzY2FuX3BpbmcnLCB7IHZvbHVtZTogMC40Miwgaml0dGVyOiAwLjA4IH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zY2VuZS5idXMub24oJ2VsZW1lbnQtc2Nhbm5lZCcsIChlbGVtSWQ6IEVsZW1lbnRJZCkgPT4ge1xuICAgICAgY29uc3QgaW5mbyA9IFNQRUNUUkFMX0VMRU1FTlRTLmZpbmQoKGUpID0+IGUuaWQgPT09IGVsZW1JZCk7XG4gICAgICBpZiAoIWluZm8pIHJldHVybjtcbiAgICAgIGlmICh0aGlzLmF1ZGlvTG9hZGVkKSB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NjYW5fY2hpbWUnLCB7IHZvbHVtZTogMC43OCB9KTtcblxuICAgICAgaWYgKCF0aGlzLnNhdmUuc2Nhbm5lZEVsZW1lbnRzLmluY2x1ZGVzKGVsZW1JZCkpIHtcbiAgICAgICAgdGhpcy5zYXZlLnNjYW5uZWRFbGVtZW50cy5wdXNoKGVsZW1JZCk7XG4gICAgICAgIHRoaXMuc2F2ZS5yZXNlYXJjaFBvaW50cyArPSBpbmZvLnJld2FyZFJwO1xuICAgICAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgICB9XG4gICAgICB0aGlzLnJlZnJlc2hQcm9ncmVzc0JhZGdlcygpO1xuICAgICAgdGhpcy5yZWZyZXNoU3BlY3Ryb0NoaXBzKCk7XG5cbiAgICAgIHRoaXMub3BlblNwZWN0cmFsRGlzY292ZXJ5TW9kYWwoaW5mby5uYW1lLCBpbmZvLnN5bWJvbCwgaW5mby53YXZlbGVuZ3RoTm0sIGluZm8uZmFjdCwgaW5mby5yZXdhcmRScCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNob3dUdXRvcmlhbFN0ZXAoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudHV0b3JpYWxJbmRleCA9IGluZGV4O1xuICAgIHRoaXMudHV0b3JpYWxWaXNpYmxlID0gdHJ1ZTtcbiAgICBjb25zdCBzdGVwID0gVFVUT1JJQUxfU1RFUFNbaW5kZXhdO1xuICAgIHRoaXMudHV0U3RlcFRhZy50ZXh0Q29udGVudCA9IGBMYWIgU3RlcCAke3N0ZXAuc3RlcE51bWJlcn0gb2YgJHtUVVRPUklBTF9TVEVQUy5sZW5ndGh9IFx1MDBCNyAke3N0ZXAudGl0bGV9YDtcbiAgICB0aGlzLnR1dEJvZHkudGV4dENvbnRlbnQgPSBzdGVwLmJvZHk7XG4gICAgdGhpcy5idG5UdXROZXh0LnRleHRDb250ZW50ID0gaW5kZXggPT09IFRVVE9SSUFMX1NURVBTLmxlbmd0aCAtIDEgPyAnR290IEl0ISBcdTI3MTMnIDogJ05leHQgXHUyMTkyJztcbiAgICB0aGlzLnR1dG9yaWFsQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsVmlzaWJsZSA9IGZhbHNlO1xuICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zYXZlLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICB0aGlzLnVubG9ja0NvbmNlcHQoJ3N1cGVyX3B1ZmYnLCBmYWxzZSk7XG4gICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1bmxvY2tDb25jZXB0KGlkOiBDb25jZXB0SWQsIHNob3dQb3B1cDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGlzTmV3ID0gIXRoaXMuc2F2ZS5kaXNjb3ZlcmVkQ29uY2VwdHMuaW5jbHVkZXMoaWQpO1xuICAgIGlmIChpc05ldykge1xuICAgICAgdGhpcy5zYXZlLmRpc2NvdmVyZWRDb25jZXB0cy5wdXNoKGlkKTtcbiAgICAgIHRoaXMuc2F2ZS5yZXNlYXJjaFBvaW50cyArPSAxNTtcbiAgICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcbiAgICAgIHRoaXMucmVmcmVzaFByb2dyZXNzQmFkZ2VzKCk7XG4gICAgICBpZiAoc2hvd1BvcHVwICYmICF0aGlzLm1vZGFsT3Blbikge1xuICAgICAgICBpZiAodGhpcy5hdWRpb0xvYWRlZCkgdGhpcy5hdWRpby5wbGF5U2Z4KCdkaXNjb3ZlcnknLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgICAgICAgdGhpcy5vcGVuQ29uY2VwdE1vZGFsKGlkKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9wZW5Db25jZXB0TW9kYWwoaWQ6IENvbmNlcHRJZCk6IHZvaWQge1xuICAgIGNvbnN0IGMgPSBTQ0lFTkNFX0NPTkNFUFRTW2lkXTtcbiAgICBpZiAoIWMpIHJldHVybjtcbiAgICB0aGlzLm1vZGFsT3BlbiA9IHRydWU7XG4gICAgdGhpcy5tb2RhbENhcmRDb250ZW50LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWRnZVwiPiR7Yy5iYWRnZX08L2Rpdj5cbiAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtjLnRpdGxlfTwvaDI+XG4gICAgICA8cCBjbGFzcz1cIm1vZGFsLXRleHRcIj4ke2MuZXhwbGFuYXRpb259PC9wPlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWFuYWxvZ3lcIj48c3Ryb25nPkV2ZXJ5ZGF5IENvbXBhcmlzb246PC9zdHJvbmc+ICR7Yy5ldmVyeWRheUFuYWxvZ3l9PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4tbW9kYWwtY2xvc2VcIiBjbGFzcz1cIm1pbmktY3RybC1idG5cIiB0eXBlPVwiYnV0dG9uXCI+QXdlc29tZSEgKCsxNSBSUCk8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gICAgdGhpcy5zY2llbmNlTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tb2RhbC1jbG9zZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlblNwZWN0cmFsRGlzY292ZXJ5TW9kYWwoXG4gICAgbmFtZTogc3RyaW5nLFxuICAgIHN5bWJvbDogc3RyaW5nLFxuICAgIHdhdmVsZW5ndGg6IHN0cmluZyxcbiAgICBmYWN0OiBzdHJpbmcsXG4gICAgcnA6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsT3BlbiA9IHRydWU7XG4gICAgdGhpcy5tb2RhbENhcmRDb250ZW50LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWRnZVwiPlNwZWN0cm9tZXRlciBNYXRjaCBcdTAwQjcgJHt3YXZlbGVuZ3RofTwvZGl2PlxuICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj4ke3N5bWJvbH0gXHUyMDE0ICR7bmFtZX0gRGV0ZWN0ZWQhPC9oMj5cbiAgICAgIDxwIGNsYXNzPVwibW9kYWwtdGV4dFwiPiR7ZmFjdH08L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYW5hbG9neVwiPjxzdHJvbmc+TGFiIFJld2FyZDo8L3N0cm9uZz4gKyR7cnB9IFJlc2VhcmNoIFBvaW50cyBsb2dnZWQgdG8geW91ciBFeG9wbGFuZXQgRmllbGQgR3VpZGUhPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4tbW9kYWwtY2xvc2VcIiBjbGFzcz1cIm1pbmktY3RybC1idG5cIiB0eXBlPVwiYnV0dG9uXCI+S2VlcCBTY2FubmluZyBcdTIxOTI8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gICAgdGhpcy5zY2llbmNlTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tb2RhbC1jbG9zZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkZpZWxkR3VpZGVNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsT3BlbiA9IHRydWU7XG4gICAgY29uc3QgYWxsSWRzID0gT2JqZWN0LmtleXMoU0NJRU5DRV9DT05DRVBUUykgYXMgQ29uY2VwdElkW107XG4gICAgY29uc3QgaXRlbXNIdG1sID0gYWxsSWRzXG4gICAgICAubWFwKChpZCkgPT4ge1xuICAgICAgICBjb25zdCBjID0gU0NJRU5DRV9DT05DRVBUU1tpZF07XG4gICAgICAgIGNvbnN0IHVubG9ja2VkID0gdGhpcy5zYXZlLmRpc2NvdmVyZWRDb25jZXB0cy5pbmNsdWRlcyhpZCk7XG4gICAgICAgIHJldHVybiBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLWl0ZW0ke3VubG9ja2VkID8gJycgOiAnIGxvY2tlZCd9XCI+XG4gICAgICAgICAgICA8aDQ+JHt1bmxvY2tlZCA/ICdcdTI2MDUgJyA6ICdcdUQ4M0RcdUREMTIgJ30ke2MudGl0bGV9PC9oND5cbiAgICAgICAgICAgIDxwPiR7dW5sb2NrZWQgPyBgJHtjLmV4cGxhbmF0aW9ufSAke2MuZXZlcnlkYXlBbmFsb2d5fWAgOiAnS2VlcCBleHBlcmltZW50aW5nIHdpdGggVVYgd2luZCwgaGF6ZSwgdGhlIHRpbWVsaW5lLCBhbmQgdGhlIHNwZWN0cm9tZXRlciB0byBkaXNjb3ZlciB0aGlzIGNvbmNlcHQhJ308L3A+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGA7XG4gICAgICB9KVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgdGhpcy5tb2RhbENhcmRDb250ZW50LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWRnZVwiPktcdTIwMTMxMiBBdG1vc3BoZXJpYyBFc2NhcGUgRmllbGQgR3VpZGU8L2Rpdj5cbiAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+U2NpZW5jZSBOb3RlYm9vayAoJHt0aGlzLnNhdmUuZGlzY292ZXJlZENvbmNlcHRzLmxlbmd0aH0vJHthbGxJZHMubGVuZ3RofSk8L2gyPlxuICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLWxpc3RcIj4ke2l0ZW1zSHRtbH08L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cImJ0bi1yZXN0YXJ0LXR1dFwiIGNsYXNzPVwibWluaS1jdHJsLWJ0biBzZWNvbmRhcnlcIiB0eXBlPVwiYnV0dG9uXCI+UmVwbGF5IFR1dG9yaWFsPC9idXR0b24+XG4gICAgICAgIDxidXR0b24gaWQ9XCJidG4tbW9kYWwtY2xvc2VcIiBjbGFzcz1cIm1pbmktY3RybC1idG5cIiB0eXBlPVwiYnV0dG9uXCI+Q2xvc2UgR3VpZGU8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gICAgdGhpcy5zY2llbmNlTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW1vZGFsLWNsb3NlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdGFydC10dXQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICB0aGlzLnNob3dUdXRvcmlhbFN0ZXAoMCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNsb3NlTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbE9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLnNjaWVuY2VNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGxheUJ1dHRvbigpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blBsYXlQYXVzZS50ZXh0Q29udGVudCA9IHRoaXMuc2NlbmUucGFyYW1zLnBsYXlpbmcgPyAnXHUyNzVBXHUyNzVBIFBhdXNlJyA6ICdcdTI1QjYgUGxheSc7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVJY29uKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ011dGVkJyA6ICdTb3VuZCc7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hQcm9ncmVzc0JhZGdlcygpOiB2b2lkIHtcbiAgICB0aGlzLnJwQmFkZ2UudGV4dENvbnRlbnQgPSBgXHUyNjA1ICR7dGhpcy5zYXZlLnJlc2VhcmNoUG9pbnRzfSBSUGA7XG4gICAgdGhpcy5ndWlkZUNvdW50LnRleHRDb250ZW50ID0gYCR7dGhpcy5zYXZlLmRpc2NvdmVyZWRDb25jZXB0cy5sZW5ndGh9LzZgO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoU3BlY3Ryb0NoaXBzKCk6IHZvaWQge1xuICAgIGNvbnN0IGNoaXBzID0gdGhpcy5zcGVjdHJvQmFyLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCcuZWxlbS1jaGlwJyk7XG4gICAgY2hpcHMuZm9yRWFjaCgoY2hpcCkgPT4ge1xuICAgICAgY29uc3QgaWQgPSBjaGlwLmRhdGFzZXQuZWxlbSBhcyBFbGVtZW50SWQ7XG4gICAgICBjb25zdCBmb3VuZCA9IHRoaXMuc2F2ZS5zY2FubmVkRWxlbWVudHMuaW5jbHVkZXMoaWQpO1xuICAgICAgY2hpcC5jbGFzc0xpc3QudG9nZ2xlKCdmb3VuZCcsIGZvdW5kKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzeW5jSHVkRnJvbVNuYXBzaG90KHNuYXA6IFBsYW5ldFNuYXBzaG90KTogdm9pZCB7XG4gICAgY29uc3QgcHJlc2V0ID0gZ2V0UHJlc2V0QnlJZCh0aGlzLnNjZW5lLnBhcmFtcy5wcmVzZXRJZCk7XG4gICAgdGhpcy5odWRQbGFuZXROYW1lLnRleHRDb250ZW50ID0gYCR7cHJlc2V0Lm5hbWV9IFx1MDBCNyAke3ByZXNldC5uaWNrbmFtZX1gO1xuICAgIHRoaXMuaHVkWm9uZUNoaXAudGV4dENvbnRlbnQgPSBzbmFwLnpvbmVMYWJlbDtcbiAgICB0aGlzLmh1ZFpvbmVDaGlwLmNsYXNzTmFtZSA9IGB6b25lLWNoaXAgem9uZS0ke3NuYXAuem9uZX1gO1xuXG4gICAgdGhpcy5odWREZW5zaXR5LnRleHRDb250ZW50ID0gc25hcC5kZW5zaXR5R2NtMyA8IDEgPyBzbmFwLmRlbnNpdHlHY20zLnRvRml4ZWQoMikgOiBzbmFwLmRlbnNpdHlHY20zLnRvRml4ZWQoMSk7XG4gICAgdGhpcy5odWREZW5zaXR5Q29tcGFyZS50ZXh0Q29udGVudCA9IHNuYXAuZGVuc2l0eUNvbXBhcmlzb247XG4gICAgdGhpcy5odWRSYWRpdXMudGV4dENvbnRlbnQgPSBgJHtzbmFwLnJhZGl1c0VhcnRoLnRvRml4ZWQoMil9IFJcdTIyOTVgO1xuICAgIHRoaXMuaHVkVGltZS50ZXh0Q29udGVudCA9IGAke3NuYXAudGltZU15ci50b0ZpeGVkKDApfSBNeXJgO1xuICAgIHRoaXMuaHVkRW52LnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzbmFwLmVudmVsb3BlRnJhY3Rpb24gKiAxMDApfSVgO1xuXG4gICAgdGhpcy5zbGlkZXJVdi52YWx1ZSA9IFN0cmluZyh0aGlzLnNjZW5lLnBhcmFtcy51dk91dHB1dCk7XG4gICAgdGhpcy52YWxVdi50ZXh0Q29udGVudCA9IGAke3RoaXMuc2NlbmUucGFyYW1zLnV2T3V0cHV0LnRvRml4ZWQoMSl9XHUwMEQ3IFVWYDtcbiAgICB0aGlzLnNsaWRlckhhemUudmFsdWUgPSBTdHJpbmcoTWF0aC5yb3VuZCh0aGlzLnNjZW5lLnBhcmFtcy5oYXplRGVuc2l0eSAqIDEwMCkpO1xuICAgIHRoaXMudmFsSGF6ZS50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQodGhpcy5zY2VuZS5wYXJhbXMuaGF6ZURlbnNpdHkgKiAxMDApfSVgO1xuICAgIHRoaXMuc2xpZGVyVGltZS52YWx1ZSA9IFN0cmluZyhzbmFwLnRpbWVNeXIpO1xuICAgIHRoaXMudmFsVGltZS50ZXh0Q29udGVudCA9IGAke3NuYXAudGltZU15ci50b0ZpeGVkKDEpfSAvIDEwMCBNeXJgO1xuXG4gICAgY29uc3QgdHJhamVjdG9yeSA9IHNhbXBsZVRyYWplY3RvcnkocHJlc2V0LCB0aGlzLnNjZW5lLnBhcmFtcy51dk91dHB1dCwgdGhpcy5zY2VuZS5wYXJhbXMuaGF6ZURlbnNpdHksIDUwKTtcbiAgICB0aGlzLmNoYXJ0LnJlbmRlcih0cmFqZWN0b3J5LCBzbmFwLCB0aGlzLnB1bHNlQ2xvY2spO1xuICB9XG5cbiAgcHVibGljIHRpY2tWaXN1YWxzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnB1bHNlQ2xvY2sgKz0gZHQ7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGNvbnN0IHByZXNldCA9IGdldFByZXNldEJ5SWQodGhpcy5zY2VuZS5wYXJhbXMucHJlc2V0SWQpO1xuICAgICAgY29uc3QgdHJhamVjdG9yeSA9IHNhbXBsZVRyYWplY3RvcnkocHJlc2V0LCB0aGlzLnNjZW5lLnBhcmFtcy51dk91dHB1dCwgdGhpcy5zY2VuZS5wYXJhbXMuaGF6ZURlbnNpdHksIDUwKTtcbiAgICAgIHRoaXMuY2hhcnQucmVuZGVyKHRyYWplY3RvcnksIHRoaXMuc2NlbmUuc25hcHNob3QsIHRoaXMucHVsc2VDbG9jayk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5zdG9wQXV0b1NhdmU/LigpO1xuICAgIHRoaXMuYXVkaW8uZGlzcG9zZSgpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMsWUFBWSxTQUFTLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDdEQsWUFBSSxPQUFPLE9BQU8sWUFBWTtBQUM1QixnQkFBTSxJQUFJLFVBQVUsaUNBQWlDO0FBQUEsUUFDdkQ7QUFFQSxZQUFJLFdBQVcsSUFBSSxHQUFHLElBQUksV0FBVyxTQUFTLElBQUksR0FDOUMsTUFBTSxTQUFTLFNBQVMsUUFBUTtBQUVwQyxZQUFJLENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRyxTQUFRLFFBQVEsR0FBRyxJQUFJLFVBQVUsUUFBUTtBQUFBLGlCQUMzRCxDQUFDLFFBQVEsUUFBUSxHQUFHLEVBQUUsR0FBSSxTQUFRLFFBQVEsR0FBRyxFQUFFLEtBQUssUUFBUTtBQUFBLFlBQ2hFLFNBQVEsUUFBUSxHQUFHLElBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxHQUFHLFFBQVE7QUFFM0QsZUFBTztBQUFBLE1BQ1Q7QUFTQSxlQUFTLFdBQVcsU0FBUyxLQUFLO0FBQ2hDLFlBQUksRUFBRSxRQUFRLGlCQUFpQixFQUFHLFNBQVEsVUFBVSxJQUFJLE9BQU87QUFBQSxZQUMxRCxRQUFPLFFBQVEsUUFBUSxHQUFHO0FBQUEsTUFDakM7QUFTQSxlQUFTQSxnQkFBZTtBQUN0QixhQUFLLFVBQVUsSUFBSSxPQUFPO0FBQzFCLGFBQUssZUFBZTtBQUFBLE1BQ3RCO0FBU0EsTUFBQUEsY0FBYSxVQUFVLGFBQWEsU0FBUyxhQUFhO0FBQ3hELFlBQUksUUFBUSxDQUFDLEdBQ1QsUUFDQTtBQUVKLFlBQUksS0FBSyxpQkFBaUIsRUFBRyxRQUFPO0FBRXBDLGFBQUssUUFBUyxTQUFTLEtBQUssU0FBVTtBQUNwQyxjQUFJLElBQUksS0FBSyxRQUFRLElBQUksRUFBRyxPQUFNLEtBQUssU0FBUyxLQUFLLE1BQU0sQ0FBQyxJQUFJLElBQUk7QUFBQSxRQUN0RTtBQUVBLFlBQUksT0FBTyx1QkFBdUI7QUFDaEMsaUJBQU8sTUFBTSxPQUFPLE9BQU8sc0JBQXNCLE1BQU0sQ0FBQztBQUFBLFFBQzFEO0FBRUEsZUFBTztBQUFBLE1BQ1Q7QUFTQSxNQUFBQSxjQUFhLFVBQVUsWUFBWSxTQUFTLFVBQVUsT0FBTztBQUMzRCxZQUFJLE1BQU0sU0FBUyxTQUFTLFFBQVEsT0FDaEMsV0FBVyxLQUFLLFFBQVEsR0FBRztBQUUvQixZQUFJLENBQUMsU0FBVSxRQUFPLENBQUM7QUFDdkIsWUFBSSxTQUFTLEdBQUksUUFBTyxDQUFDLFNBQVMsRUFBRTtBQUVwQyxpQkFBUyxJQUFJLEdBQUcsSUFBSSxTQUFTLFFBQVEsS0FBSyxJQUFJLE1BQU0sQ0FBQyxHQUFHLElBQUksR0FBRyxLQUFLO0FBQ2xFLGFBQUcsQ0FBQyxJQUFJLFNBQVMsQ0FBQyxFQUFFO0FBQUEsUUFDdEI7QUFFQSxlQUFPO0FBQUEsTUFDVDtBQVNBLE1BQUFBLGNBQWEsVUFBVSxnQkFBZ0IsU0FBUyxjQUFjLE9BQU87QUFDbkUsWUFBSSxNQUFNLFNBQVMsU0FBUyxRQUFRLE9BQ2hDLFlBQVksS0FBSyxRQUFRLEdBQUc7QUFFaEMsWUFBSSxDQUFDLFVBQVcsUUFBTztBQUN2QixZQUFJLFVBQVUsR0FBSSxRQUFPO0FBQ3pCLGVBQU8sVUFBVTtBQUFBLE1BQ25CO0FBU0EsTUFBQUEsY0FBYSxVQUFVLE9BQU8sU0FBUyxLQUFLLE9BQU8sSUFBSSxJQUFJLElBQUksSUFBSSxJQUFJO0FBQ3JFLFlBQUksTUFBTSxTQUFTLFNBQVMsUUFBUTtBQUVwQyxZQUFJLENBQUMsS0FBSyxRQUFRLEdBQUcsRUFBRyxRQUFPO0FBRS9CLFlBQUksWUFBWSxLQUFLLFFBQVEsR0FBRyxHQUM1QixNQUFNLFVBQVUsUUFDaEIsTUFDQTtBQUVKLFlBQUksVUFBVSxJQUFJO0FBQ2hCLGNBQUksVUFBVSxLQUFNLE1BQUssZUFBZSxPQUFPLFVBQVUsSUFBSSxRQUFXLElBQUk7QUFFNUUsa0JBQVEsS0FBSztBQUFBLFlBQ1gsS0FBSztBQUFHLHFCQUFPLFVBQVUsR0FBRyxLQUFLLFVBQVUsT0FBTyxHQUFHO0FBQUEsWUFDckQsS0FBSztBQUFHLHFCQUFPLFVBQVUsR0FBRyxLQUFLLFVBQVUsU0FBUyxFQUFFLEdBQUc7QUFBQSxZQUN6RCxLQUFLO0FBQUcscUJBQU8sVUFBVSxHQUFHLEtBQUssVUFBVSxTQUFTLElBQUksRUFBRSxHQUFHO0FBQUEsWUFDN0QsS0FBSztBQUFHLHFCQUFPLFVBQVUsR0FBRyxLQUFLLFVBQVUsU0FBUyxJQUFJLElBQUksRUFBRSxHQUFHO0FBQUEsWUFDakUsS0FBSztBQUFHLHFCQUFPLFVBQVUsR0FBRyxLQUFLLFVBQVUsU0FBUyxJQUFJLElBQUksSUFBSSxFQUFFLEdBQUc7QUFBQSxZQUNyRSxLQUFLO0FBQUcscUJBQU8sVUFBVSxHQUFHLEtBQUssVUFBVSxTQUFTLElBQUksSUFBSSxJQUFJLElBQUksRUFBRSxHQUFHO0FBQUEsVUFDM0U7QUFFQSxlQUFLLElBQUksR0FBRyxPQUFPLElBQUksTUFBTSxNQUFLLENBQUMsR0FBRyxJQUFJLEtBQUssS0FBSztBQUNsRCxpQkFBSyxJQUFJLENBQUMsSUFBSSxVQUFVLENBQUM7QUFBQSxVQUMzQjtBQUVBLG9CQUFVLEdBQUcsTUFBTSxVQUFVLFNBQVMsSUFBSTtBQUFBLFFBQzVDLE9BQU87QUFDTCxjQUFJLFNBQVMsVUFBVSxRQUNuQjtBQUVKLGVBQUssSUFBSSxHQUFHLElBQUksUUFBUSxLQUFLO0FBQzNCLGdCQUFJLFVBQVUsQ0FBQyxFQUFFLEtBQU0sTUFBSyxlQUFlLE9BQU8sVUFBVSxDQUFDLEVBQUUsSUFBSSxRQUFXLElBQUk7QUFFbEYsb0JBQVEsS0FBSztBQUFBLGNBQ1gsS0FBSztBQUFHLDBCQUFVLENBQUMsRUFBRSxHQUFHLEtBQUssVUFBVSxDQUFDLEVBQUUsT0FBTztBQUFHO0FBQUEsY0FDcEQsS0FBSztBQUFHLDBCQUFVLENBQUMsRUFBRSxHQUFHLEtBQUssVUFBVSxDQUFDLEVBQUUsU0FBUyxFQUFFO0FBQUc7QUFBQSxjQUN4RCxLQUFLO0FBQUcsMEJBQVUsQ0FBQyxFQUFFLEdBQUcsS0FBSyxVQUFVLENBQUMsRUFBRSxTQUFTLElBQUksRUFBRTtBQUFHO0FBQUEsY0FDNUQsS0FBSztBQUFHLDBCQUFVLENBQUMsRUFBRSxHQUFHLEtBQUssVUFBVSxDQUFDLEVBQUUsU0FBUyxJQUFJLElBQUksRUFBRTtBQUFHO0FBQUEsY0FDaEU7QUFDRSxvQkFBSSxDQUFDLEtBQU0sTUFBSyxJQUFJLEdBQUcsT0FBTyxJQUFJLE1BQU0sTUFBSyxDQUFDLEdBQUcsSUFBSSxLQUFLLEtBQUs7QUFDN0QsdUJBQUssSUFBSSxDQUFDLElBQUksVUFBVSxDQUFDO0FBQUEsZ0JBQzNCO0FBRUEsMEJBQVUsQ0FBQyxFQUFFLEdBQUcsTUFBTSxVQUFVLENBQUMsRUFBRSxTQUFTLElBQUk7QUFBQSxZQUNwRDtBQUFBLFVBQ0Y7QUFBQSxRQUNGO0FBRUEsZUFBTztBQUFBLE1BQ1Q7QUFXQSxNQUFBQSxjQUFhLFVBQVUsS0FBSyxTQUFTLEdBQUcsT0FBTyxJQUFJLFNBQVM7QUFDMUQsZUFBTyxZQUFZLE1BQU0sT0FBTyxJQUFJLFNBQVMsS0FBSztBQUFBLE1BQ3BEO0FBV0EsTUFBQUEsY0FBYSxVQUFVLE9BQU8sU0FBUyxLQUFLLE9BQU8sSUFBSSxTQUFTO0FBQzlELGVBQU8sWUFBWSxNQUFNLE9BQU8sSUFBSSxTQUFTLElBQUk7QUFBQSxNQUNuRDtBQVlBLE1BQUFBLGNBQWEsVUFBVSxpQkFBaUIsU0FBUyxlQUFlLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDeEYsWUFBSSxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxLQUFLLFFBQVEsR0FBRyxFQUFHLFFBQU87QUFDL0IsWUFBSSxDQUFDLElBQUk7QUFDUCxxQkFBVyxNQUFNLEdBQUc7QUFDcEIsaUJBQU87QUFBQSxRQUNUO0FBRUEsWUFBSSxZQUFZLEtBQUssUUFBUSxHQUFHO0FBRWhDLFlBQUksVUFBVSxJQUFJO0FBQ2hCLGNBQ0UsVUFBVSxPQUFPLE9BQ2hCLENBQUMsUUFBUSxVQUFVLFVBQ25CLENBQUMsV0FBVyxVQUFVLFlBQVksVUFDbkM7QUFDQSx1QkFBVyxNQUFNLEdBQUc7QUFBQSxVQUN0QjtBQUFBLFFBQ0YsT0FBTztBQUNMLG1CQUFTLElBQUksR0FBRyxTQUFTLENBQUMsR0FBRyxTQUFTLFVBQVUsUUFBUSxJQUFJLFFBQVEsS0FBSztBQUN2RSxnQkFDRSxVQUFVLENBQUMsRUFBRSxPQUFPLE1BQ25CLFFBQVEsQ0FBQyxVQUFVLENBQUMsRUFBRSxRQUN0QixXQUFXLFVBQVUsQ0FBQyxFQUFFLFlBQVksU0FDckM7QUFDQSxxQkFBTyxLQUFLLFVBQVUsQ0FBQyxDQUFDO0FBQUEsWUFDMUI7QUFBQSxVQUNGO0FBS0EsY0FBSSxPQUFPLE9BQVEsTUFBSyxRQUFRLEdBQUcsSUFBSSxPQUFPLFdBQVcsSUFBSSxPQUFPLENBQUMsSUFBSTtBQUFBLGNBQ3BFLFlBQVcsTUFBTSxHQUFHO0FBQUEsUUFDM0I7QUFFQSxlQUFPO0FBQUEsTUFDVDtBQVNBLE1BQUFBLGNBQWEsVUFBVSxxQkFBcUIsU0FBUyxtQkFBbUIsT0FBTztBQUM3RSxZQUFJO0FBRUosWUFBSSxPQUFPO0FBQ1QsZ0JBQU0sU0FBUyxTQUFTLFFBQVE7QUFDaEMsY0FBSSxLQUFLLFFBQVEsR0FBRyxFQUFHLFlBQVcsTUFBTSxHQUFHO0FBQUEsUUFDN0MsT0FBTztBQUNMLGVBQUssVUFBVSxJQUFJLE9BQU87QUFDMUIsZUFBSyxlQUFlO0FBQUEsUUFDdEI7QUFFQSxlQUFPO0FBQUEsTUFDVDtBQUtBLE1BQUFBLGNBQWEsVUFBVSxNQUFNQSxjQUFhLFVBQVU7QUFDcEQsTUFBQUEsY0FBYSxVQUFVLGNBQWNBLGNBQWEsVUFBVTtBQUs1RCxNQUFBQSxjQUFhLFdBQVc7QUFLeEIsTUFBQUEsY0FBYSxlQUFlQTtBQUs1QixVQUFJLGdCQUFnQixPQUFPLFFBQVE7QUFDakMsZUFBTyxVQUFVQTtBQUFBLE1BQ25CO0FBQUE7QUFBQTs7O0FDL1VBLE1BQUFDLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDQW5CLHFCQUF5QjtBQUd6QixNQUFPLHdCQUFRLGFBQUFDOzs7QUNEUixNQUFNLGdCQUErQjtBQUFBLElBQzFDO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixpQkFBaUI7QUFBQSxNQUNqQixvQkFBb0I7QUFBQSxNQUNwQixlQUFlO0FBQUEsTUFDZixxQkFBcUI7QUFBQSxNQUNyQixtQkFBbUI7QUFBQSxNQUNuQixTQUFTO0FBQUEsTUFDVCxhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLGlCQUFpQjtBQUFBLE1BQ2pCLG9CQUFvQjtBQUFBLE1BQ3BCLGVBQWU7QUFBQSxNQUNmLHFCQUFxQjtBQUFBLE1BQ3JCLG1CQUFtQjtBQUFBLE1BQ25CLFNBQVM7QUFBQSxNQUNULGFBQWE7QUFBQSxJQUNmO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsaUJBQWlCO0FBQUEsTUFDakIsb0JBQW9CO0FBQUEsTUFDcEIsZUFBZTtBQUFBLE1BQ2YscUJBQXFCO0FBQUEsTUFDckIsbUJBQW1CO0FBQUEsTUFDbkIsU0FBUztBQUFBLE1BQ1QsYUFBYTtBQUFBLElBQ2Y7QUFBQSxFQUNGO0FBRU8sTUFBTSxvQkFBMkM7QUFBQSxJQUN0RDtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sY0FBYztBQUFBLE1BQ2QsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixNQUFNO0FBQUEsTUFDTixjQUFjO0FBQUEsTUFDZCxVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFFBQVE7QUFBQSxNQUNSLE1BQU07QUFBQSxNQUNOLGNBQWM7QUFBQSxNQUNkLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLE1BQU07QUFBQSxJQUNSO0FBQUEsRUFDRjtBQUVPLE1BQU0sbUJBQXNEO0FBQUEsSUFDakUsWUFBWTtBQUFBLE1BQ1YsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsYUFDRTtBQUFBLE1BQ0YsaUJBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQSxrQkFBa0I7QUFBQSxNQUNoQixJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxhQUNFO0FBQUEsTUFDRixpQkFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBLG9CQUFvQjtBQUFBLE1BQ2xCLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLGFBQ0U7QUFBQSxNQUNGLGlCQUNFO0FBQUEsSUFDSjtBQUFBLElBQ0EsZUFBZTtBQUFBLE1BQ2IsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsYUFDRTtBQUFBLE1BQ0YsaUJBQ0U7QUFBQSxJQUNKO0FBQUEsSUFDQSxrQkFBa0I7QUFBQSxNQUNoQixJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxhQUNFO0FBQUEsTUFDRixpQkFDRTtBQUFBLElBQ0o7QUFBQSxJQUNBLGNBQWM7QUFBQSxNQUNaLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLGFBQ0U7QUFBQSxNQUNGLGlCQUNFO0FBQUEsSUFDSjtBQUFBLEVBQ0Y7QUFFTyxNQUFNLGlCQUFpQztBQUFBLElBQzVDO0FBQUEsTUFDRSxZQUFZO0FBQUEsTUFDWixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0E7QUFBQSxNQUNFLFlBQVk7QUFBQSxNQUNaLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQTtBQUFBLE1BQ0UsWUFBWTtBQUFBLE1BQ1osT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxZQUFZO0FBQUEsTUFDWixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsSUFDUjtBQUFBLEVBQ0Y7QUFTTyxNQUFNLHNCQUFvQyxNQUFNO0FBQ3JELFVBQU0sT0FBcUIsQ0FBQztBQUM1QixRQUFJLE9BQU87QUFDWCxVQUFNLE9BQU8sTUFBTTtBQUNqQixhQUFRLE9BQU8sUUFBUztBQUN4QixjQUFRLE9BQU8sS0FBSztBQUFBLElBQ3RCO0FBRUEsYUFBUyxJQUFJLEdBQUcsSUFBSSxJQUFJLEtBQUs7QUFDM0IsV0FBSyxLQUFLO0FBQUEsUUFDUixPQUFPLE9BQU8sS0FBSyxJQUFJO0FBQUEsUUFDdkIsYUFBYSxPQUFPLEtBQUssSUFBSTtBQUFBLE1BQy9CLENBQUM7QUFBQSxJQUNIO0FBRUEsYUFBUyxJQUFJLEdBQUcsSUFBSSxJQUFJLEtBQUs7QUFDM0IsWUFBTSxjQUFjLEtBQUssSUFBSTtBQUM3QixXQUFLLEtBQUs7QUFBQSxRQUNSLE9BQU8sT0FBTyxLQUFLLElBQUk7QUFBQSxRQUN2QixhQUFhLGNBQWMsTUFBTSxLQUFLLElBQUksTUFBTSxPQUFPLEtBQUssSUFBSTtBQUFBLE1BQ2xFLENBQUM7QUFBQSxJQUNIO0FBRUEsYUFBUyxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDMUIsV0FBSyxLQUFLO0FBQUEsUUFDUixPQUFPLE9BQU8sS0FBSyxJQUFJO0FBQUEsUUFDdkIsYUFBYSxPQUFPLEtBQUssSUFBSTtBQUFBLE1BQy9CLENBQUM7QUFBQSxJQUNIO0FBQ0EsV0FBTztBQUFBLEVBQ1QsR0FBRzs7O0FDNUxJLFdBQVMsY0FBYyxJQUF5QjtBQUNyRCxXQUFPLGNBQWMsS0FBSyxDQUFDLE1BQU0sRUFBRSxPQUFPLEVBQUUsS0FBSyxjQUFjLENBQUM7QUFBQSxFQUNsRTtBQU9PLFdBQVMsaUJBQ2QsUUFDQSxVQUNBLGFBQ0EsU0FDZ0I7QUFDaEIsVUFBTSxJQUFJLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxLQUFLLE9BQU8sQ0FBQztBQUM1QyxVQUFNLEtBQUssS0FBSyxJQUFJLEtBQUssS0FBSyxJQUFJLEdBQUssUUFBUSxDQUFDO0FBQ2hELFVBQU0sT0FBTyxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxXQUFXLENBQUM7QUFJakQsVUFBTSxjQUFjLEtBQUssSUFBSSxJQUFJLElBQUksSUFBSSxJQUFJLElBQUksTUFBTSxLQUFLLElBQUksSUFBSSxNQUFNLElBQUksSUFBSSxJQUFJO0FBR3RGLFVBQU0sY0FBYyxLQUFLLElBQUksT0FBTyxnQkFBZ0IsS0FBSyxJQUFJO0FBQzdELFVBQU0sYUFBYSxJQUFJLE9BQU87QUFHOUIsVUFBTSxnQkFBaUIsS0FBSyxPQUFPLGFBQWM7QUFDakQsVUFBTSxlQUFlLEtBQUssSUFBSSxRQUFRLGdCQUFnQixVQUFVO0FBR2hFLFFBQUksbUJBQW1CO0FBQ3ZCLFFBQUksbUJBQW1CLE1BQU07QUFDM0IsWUFBTSxPQUFPLEtBQUssSUFBSSxJQUFJLG1CQUFtQixRQUFRLElBQUk7QUFDekQseUJBQW1CLE9BQU8sS0FBSyxJQUFJLE1BQU0sSUFBSTtBQUFBLElBQy9DO0FBQ0EsdUJBQW1CLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxHQUFHLGdCQUFnQixDQUFDO0FBRzVELFVBQU0sbUJBQW1CLE9BQU8scUJBQXFCLE9BQU87QUFFNUQsVUFBTSxZQUFZLElBQUksUUFBUSxPQUFPLE9BQU8sS0FBSyxJQUFJLGtCQUFrQixJQUFJO0FBQzNFLFVBQU0sc0JBQXNCLEtBQUssSUFBSSxHQUFHLG1CQUFtQixLQUFLLElBQUksa0JBQWtCLElBQUksSUFBSSxTQUFTO0FBQ3ZHLFVBQU0sY0FBYyxLQUFLLElBQUksT0FBTyxpQkFBaUIsT0FBTyxrQkFBa0IsbUJBQW1CO0FBR2pHLFVBQU0sWUFBWSxPQUFPLGdCQUFnQixPQUFPLHNCQUFzQjtBQUN0RSxVQUFNLGNBQWUsWUFBWSxLQUFLLElBQUksYUFBYSxDQUFDLElBQUs7QUFHN0QsVUFBTSxnQkFBZ0IsS0FBSyxLQUFLLElBQUksSUFBSSxJQUFJLElBQUksSUFBSTtBQUNwRCxVQUFNLGVBQWUsbUJBQW1CLE9BQ3BDLEtBQUssSUFBSSxHQUFHLE9BQU8sT0FBTyxnQkFBZ0IsS0FBSyxJQUFJLGtCQUFrQixJQUFJLENBQUMsSUFDMUU7QUFFSixVQUFNLEVBQUUsTUFBTSxVQUFVLElBQUksYUFBYSxhQUFhLFdBQVc7QUFDakUsVUFBTSxvQkFBb0IsZ0JBQWdCLFdBQVc7QUFFckQsV0FBTztBQUFBLE1BQ0wsU0FBUztBQUFBLE1BQ1Q7QUFBQSxNQUNBLGlCQUFpQixPQUFPO0FBQUEsTUFDeEI7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFTyxXQUFTLGFBQWEsYUFBcUIsYUFBOEQ7QUFDOUcsUUFBSSxjQUFjLEtBQUs7QUFDckIsYUFBTyxFQUFFLE1BQU0sZUFBZSxXQUFXLGNBQWM7QUFBQSxJQUN6RDtBQUNBLFFBQUksZUFBZSxHQUFLO0FBQ3RCLGFBQU8sRUFBRSxNQUFNLGlCQUFpQixXQUFXLGlCQUFpQjtBQUFBLElBQzlEO0FBQ0EsUUFBSSxjQUFjLFFBQVEsY0FBYyxLQUFLO0FBQzNDLGFBQU8sRUFBRSxNQUFNLGNBQWMsV0FBVyxhQUFhO0FBQUEsSUFDdkQ7QUFDQSxXQUFPLEVBQUUsTUFBTSxlQUFlLFdBQVcsY0FBYztBQUFBLEVBQ3pEO0FBRU8sV0FBUyxnQkFBZ0IsYUFBNkI7QUFDM0QsUUFBSSxjQUFjLE1BQU07QUFDdEIsYUFBTztBQUFBLElBQ1Q7QUFDQSxRQUFJLGNBQWMsTUFBTTtBQUN0QixhQUFPO0FBQUEsSUFDVDtBQUNBLFFBQUksY0FBYyxNQUFNO0FBQ3RCLGFBQU87QUFBQSxJQUNUO0FBQ0EsUUFBSSxjQUFjLEtBQUs7QUFDckIsYUFBTztBQUFBLElBQ1Q7QUFDQSxRQUFJLGNBQWMsS0FBSztBQUNyQixhQUFPO0FBQUEsSUFDVDtBQUNBLFdBQU87QUFBQSxFQUNUO0FBRU8sV0FBUyxpQkFDZCxRQUNBLFVBQ0EsYUFDQSxRQUFRLElBQ1U7QUFDbEIsVUFBTSxNQUF3QixDQUFDO0FBQy9CLGFBQVMsSUFBSSxHQUFHLEtBQUssT0FBTyxLQUFLO0FBQy9CLFlBQU0sSUFBSyxJQUFJLFFBQVM7QUFDeEIsVUFBSSxLQUFLLGlCQUFpQixRQUFRLFVBQVUsYUFBYSxDQUFDLENBQUM7QUFBQSxJQUM3RDtBQUNBLFdBQU87QUFBQSxFQUNUOzs7QUg3RU8sTUFBTSxjQUFOLGNBQTBCLGNBQUFDLFFBQU8sTUFBTTtBQUFBLElBQ3JDLE1BQU0sSUFBSSxzQkFBYTtBQUFBLElBRXZCLFNBQW9CO0FBQUEsTUFDekIsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsYUFBYTtBQUFBLE1BQ2IsU0FBUztBQUFBLE1BQ1QsU0FBUztBQUFBLE1BQ1QsZ0JBQWdCO0FBQUEsSUFDbEI7QUFBQSxJQUVPLFdBQTJCO0FBQUEsTUFDaEMsY0FBYyxZQUFZO0FBQUEsTUFDMUI7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLElBQ0Y7QUFBQSxJQUVPLGdCQUFnQjtBQUFBLElBQ2hCLGtCQUFrQixvQkFBSSxJQUFlO0FBQUE7QUFBQSxJQUdwQztBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFQTtBQUFBLElBQ0EsV0FBVyxFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxJQUM1QixjQUFjLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLElBQy9CO0FBQUEsSUFDQTtBQUFBO0FBQUEsSUFHQSxRQUFRO0FBQUEsSUFDUixRQUFRO0FBQUEsSUFDUixRQUFRO0FBQUEsSUFDUixRQUFRO0FBQUEsSUFDUixVQUFVO0FBQUEsSUFDVixVQUFVO0FBQUEsSUFDVixZQUFZO0FBQUE7QUFBQSxJQUdaLFlBQXdCLENBQUM7QUFBQSxJQUN6QixXQUFzQixDQUFDO0FBQUEsSUFDdkIsVUFBNEIsQ0FBQztBQUFBLElBQzdCLGFBQWE7QUFBQSxJQUNiLFlBQVk7QUFBQSxJQUNaLGFBQWE7QUFBQSxJQUNiLGdCQUFnQjtBQUFBLElBQ2hCLGNBQWM7QUFBQSxJQUNkLGdCQUFnQjtBQUFBLElBRWhCO0FBQUEsSUFFUixjQUFjO0FBQ1osWUFBTSxFQUFFLEtBQUssY0FBYyxDQUFDO0FBQUEsSUFDOUI7QUFBQSxJQUVPLFVBQWdCO0FBQ3JCLFdBQUssS0FBSyxNQUFNLGFBQWEsa0NBQWtDO0FBQy9ELFdBQUssS0FBSyxNQUFNLGNBQWMsK0JBQStCO0FBQzdELFdBQUssS0FBSyxNQUFNLGVBQWUsZ0NBQWdDO0FBQy9ELFdBQUssS0FBSyxNQUFNLHFCQUFxQixzQ0FBc0M7QUFDM0UsV0FBSyxLQUFLLE1BQU0sc0JBQXNCLHVDQUF1QztBQUFBLElBQy9FO0FBQUEsSUFFTyxTQUFlO0FBQ3BCLFdBQUssYUFBYTtBQUNsQixXQUFLLFlBQVk7QUFDakIsV0FBSyxZQUFZLENBQUM7QUFDbEIsV0FBSyxXQUFXLENBQUM7QUFHakIsV0FBSyxTQUFTLEtBQUssSUFBSSxXQUFXLEdBQUcsR0FBRyxLQUFLLE1BQU0sT0FBTyxLQUFLLE1BQU0sUUFBUSxXQUFXLEVBQUUsVUFBVSxHQUFHLENBQUM7QUFDeEcsV0FBSyxPQUFPLFNBQVMsQ0FBQztBQUd0QixXQUFLLGFBQWEsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLENBQUM7QUFHaEQsV0FBSyxnQkFBZ0IsS0FBSyxJQUFJLE9BQU8sR0FBRyxHQUFHLEtBQUssVUFBVSxJQUFJLEVBQUUsU0FBUyxDQUFDO0FBQzFFLFdBQUssZ0JBQWdCLEtBQUssSUFBSSxPQUFPLEdBQUcsR0FBRyxJQUFJLFVBQVUsSUFBSSxFQUFFLFNBQVMsQ0FBQztBQUN6RSxXQUFLLGFBQWEsS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLFlBQVksRUFBRSxTQUFTLENBQUM7QUFHL0QsV0FBSyxjQUFjLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxDQUFDO0FBR2pELFdBQUssa0JBQWtCLEtBQUssSUFBSSxVQUFVLEdBQUcsQ0FBQyxFQUFFLFNBQVMsQ0FBQztBQUMxRCxXQUFLLFdBQVcsS0FBSyxJQUFJLE9BQU8sR0FBRyxHQUFHLEtBQUssVUFBVSxJQUFJO0FBQ3pELFdBQUssWUFBWSxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsbUJBQW1CLEVBQUUsU0FBUyxJQUFJO0FBQ3hFLFdBQUssWUFBWSxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsbUJBQW1CLEVBQUUsU0FBUyxJQUFJO0FBQ3hFLFdBQUssYUFBYSxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsYUFBYTtBQUNwRCxXQUFLLGdCQUFnQixJQUFJLENBQUMsS0FBSyxVQUFVLEtBQUssV0FBVyxLQUFLLFdBQVcsS0FBSyxVQUFVLENBQUM7QUFHekYsV0FBSyxXQUFXLGVBQWUsRUFBRSxlQUFlLEtBQUssQ0FBQztBQUN0RCxXQUFLLFVBQVUsZUFBZSxFQUFFLGVBQWUsS0FBSyxDQUFDO0FBQ3JELFlBQU0sZUFBZSxNQUFNO0FBQ3pCLFlBQUksS0FBSyxjQUFlO0FBQ3hCLGFBQUssb0JBQW9CLElBQUk7QUFDN0IsYUFBSyxJQUFJLEtBQUssZUFBZTtBQUFBLE1BQy9CO0FBQ0EsV0FBSyxXQUFXLEdBQUcsZUFBZSxZQUFZO0FBQzlDLFdBQUssVUFBVSxHQUFHLGVBQWUsWUFBWTtBQUc3QyxXQUFLLGtCQUFrQixLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsRUFBRTtBQUN0RCxXQUFLLGNBQWMsS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLG9CQUFvQixFQUFFLFNBQVMsRUFBRSxFQUFFLFdBQVcsS0FBSztBQUczRixXQUFLLG9CQUFvQjtBQUd6QixXQUFLLE1BQU0sR0FBRyxlQUFlLENBQUMsTUFBNEI7QUFDeEQsWUFBSSxLQUFLLGVBQWU7QUFDdEIsZUFBSyxZQUFZLElBQUksRUFBRTtBQUN2QixlQUFLLFlBQVksSUFBSSxFQUFFO0FBQUEsUUFDekI7QUFBQSxNQUNGLENBQUM7QUFDRCxXQUFLLE1BQU0sR0FBRyxlQUFlLENBQUMsTUFBNEI7QUFDeEQsWUFBSSxLQUFLLGVBQWU7QUFDdEIsZUFBSyxZQUFZLElBQUksRUFBRTtBQUN2QixlQUFLLFlBQVksSUFBSSxFQUFFO0FBQUEsUUFDekI7QUFBQSxNQUNGLENBQUM7QUFHRCxVQUFJLEtBQUssTUFBTSxVQUFVO0FBQ3ZCLGFBQUssVUFBVSxLQUFLLE1BQU0sU0FBUyxpQkFBaUI7QUFDcEQsYUFBSyxPQUFPO0FBQUEsVUFDVixHQUFHLEtBQUssTUFBTSxTQUFTLE9BQU8sY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxDQUFDO0FBQUEsVUFDOUQsR0FBRyxLQUFLLE1BQU0sU0FBUyxPQUFPLGNBQUFBLFFBQU8sTUFBTSxTQUFTLFNBQVMsQ0FBQztBQUFBLFVBQzlELEdBQUcsS0FBSyxNQUFNLFNBQVMsT0FBTyxjQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLENBQUM7QUFBQSxVQUM5RCxHQUFHLEtBQUssTUFBTSxTQUFTLE9BQU8sY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxDQUFDO0FBQUEsUUFDaEU7QUFBQSxNQUNGO0FBR0EsZUFBUyxJQUFJLEdBQUcsSUFBSSxJQUFJLEtBQUs7QUFDM0IsYUFBSyxVQUFVLEtBQUssS0FBSyxlQUFlLElBQUksQ0FBQztBQUFBLE1BQy9DO0FBR0EsV0FBSyxZQUFZLEtBQUssTUFBTSxPQUFPLEtBQUssTUFBTSxNQUFNO0FBQ3BELFdBQUssY0FBYyxDQUFDLGFBQWtDO0FBQ3BELGFBQUssWUFBWSxTQUFTLE9BQU8sU0FBUyxNQUFNO0FBQUEsTUFDbEQ7QUFDQSxXQUFLLE1BQU0sR0FBRyxVQUFVLEtBQUssV0FBVztBQUV4QyxXQUFLLE9BQU8sS0FBSyxZQUFZLE1BQU07QUFDakMsWUFBSSxLQUFLLGFBQWE7QUFDcEIsZUFBSyxNQUFNLElBQUksVUFBVSxLQUFLLFdBQVc7QUFBQSxRQUMzQztBQUNBLGFBQUssUUFBUSxRQUFRLENBQUMsT0FBTyxHQUFHLFdBQVcsUUFBUSxDQUFDO0FBQ3BELGFBQUssVUFBVSxDQUFDO0FBQUEsTUFDbEIsQ0FBQztBQUVELFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssSUFBSSxLQUFLLGFBQWE7QUFBQSxJQUM3QjtBQUFBLElBRVEsc0JBQTRCO0FBQ2xDLFdBQUssUUFBUSxRQUFRLENBQUMsT0FBTyxHQUFHLFdBQVcsUUFBUSxDQUFDO0FBQ3BELFlBQU0sVUFBVTtBQUFBLFFBQ2QsRUFBRSxJQUFJLEtBQUssSUFBSSxJQUFJO0FBQUEsUUFDbkIsRUFBRSxJQUFJLEtBQUssSUFBSSxHQUFHO0FBQUEsUUFDbEIsRUFBRSxJQUFJLEtBQUssSUFBSSxHQUFHO0FBQUEsTUFDcEI7QUFDQSxXQUFLLFVBQVUsa0JBQWtCLElBQUksQ0FBQyxJQUFJLE1BQU07QUFDOUMsY0FBTSxRQUFRLEtBQUssSUFDaEIsS0FBSyxHQUFHLEdBQUcsR0FBRyxRQUFRO0FBQUEsVUFDckIsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsT0FBTztBQUFBLFVBQ1AsUUFBUTtBQUFBLFVBQ1IsaUJBQWlCO0FBQUEsUUFDbkIsQ0FBQyxFQUNBLFVBQVUsR0FBRyxFQUNiLFNBQVMsRUFBRSxFQUNYLFdBQVcsS0FBSztBQUNuQixlQUFPO0FBQUEsVUFDTCxJQUFJLEdBQUc7QUFBQSxVQUNQLFFBQVEsR0FBRztBQUFBLFVBQ1gsVUFBVSxHQUFHO0FBQUEsVUFDYixHQUFHO0FBQUEsVUFDSCxHQUFHO0FBQUEsVUFDSCxhQUFhLFFBQVEsQ0FBQyxFQUFFO0FBQUEsVUFDeEIsYUFBYSxRQUFRLENBQUMsRUFBRTtBQUFBLFVBQ3hCLE9BQU8sSUFBSTtBQUFBLFVBQ1gsY0FBYyxLQUFLLGdCQUFnQixJQUFJLEdBQUcsRUFBRSxJQUFJLElBQUk7QUFBQSxVQUNwRCxTQUFTLEtBQUssZ0JBQWdCLElBQUksR0FBRyxFQUFFO0FBQUEsVUFDdkMsV0FBVztBQUFBLFFBQ2I7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTyxZQUFZLEdBQVcsR0FBaUI7QUFDN0MsV0FBSyxRQUFRLEtBQUssSUFBSSxLQUFLLENBQUM7QUFDNUIsV0FBSyxRQUFRLEtBQUssSUFBSSxLQUFLLENBQUM7QUFFNUIsVUFBSSxLQUFLLFFBQVE7QUFDZixhQUFLLE9BQU8sUUFBUSxLQUFLLE9BQU8sS0FBSyxLQUFLO0FBQzFDLGNBQU0sU0FBUyxLQUFLLFFBQVE7QUFDNUIsYUFBSyxPQUFPLGFBQWEsUUFBUSxNQUFNO0FBQUEsTUFDekM7QUFFQSxZQUFNLGFBQWEsS0FBSyxRQUFRLEtBQUssUUFBUTtBQUM3QyxXQUFLLFlBQVksS0FBSyxJQUFJLE1BQU0sS0FBSyxJQUFJLE1BQU0sS0FBSyxJQUFJLEtBQUssUUFBUSxNQUFNLEtBQUssUUFBUSxHQUFHLENBQUMsQ0FBQztBQUU3RixVQUFJLFlBQVk7QUFDZCxhQUFLLFFBQVEsS0FBSyxRQUFRO0FBQzFCLGFBQUssUUFBUSxLQUFLLFFBQVE7QUFDMUIsYUFBSyxVQUFVLEtBQUssUUFBUTtBQUM1QixhQUFLLFVBQVUsS0FBSyxRQUFRO0FBQUEsTUFDOUIsT0FBTztBQUVMLGNBQU0sZUFBZSxLQUFLLFFBQVEsTUFBTSxNQUFNO0FBQzlDLGNBQU0sUUFBUSxLQUFLLFFBQVE7QUFDM0IsYUFBSyxRQUFRLEtBQUssSUFBSSxJQUFJLFFBQVEsSUFBSTtBQUN0QyxhQUFLLFFBQVEsS0FBSyxRQUFRO0FBQzFCLGFBQUssVUFBVSxLQUFLLElBQUksS0FBSyxRQUFRLEtBQUssUUFBUSxJQUFJO0FBQ3RELGFBQUssVUFBVSxLQUFLLFFBQVE7QUFBQSxNQUM5QjtBQUVBLFVBQUksS0FBSyxZQUFZO0FBQ25CLGFBQUssV0FBVyxZQUFZLEtBQUssT0FBTyxLQUFLLEtBQUs7QUFDbEQsYUFBSyxjQUFjLFlBQVksS0FBSyxPQUFPLEtBQUssS0FBSztBQUNyRCxhQUFLLGNBQWMsWUFBWSxLQUFLLE9BQU8sS0FBSyxLQUFLO0FBQUEsTUFDdkQ7QUFDQSxVQUFJLEtBQUssaUJBQWlCO0FBQ3hCLGFBQUssZ0JBQWdCLFlBQVksS0FBSyxTQUFTLEtBQUssT0FBTztBQUFBLE1BQzdEO0FBRUEsVUFBSSxDQUFDLEtBQUssZUFBZTtBQUN2QixhQUFLLFNBQVMsSUFBSSxLQUFLLFVBQVUsTUFBTSxLQUFLO0FBQzVDLGFBQUssU0FBUyxJQUFJLEtBQUssVUFBVTtBQUNqQyxhQUFLLFlBQVksSUFBSSxLQUFLLFNBQVM7QUFDbkMsYUFBSyxZQUFZLElBQUksS0FBSyxTQUFTO0FBQUEsTUFDckM7QUFBQSxJQUNGO0FBQUEsSUFFTyxVQUFVLFNBQW1DO0FBQ2xELFlBQU0sU0FBUyxLQUFLLE9BQU87QUFDM0IsWUFBTSxhQUFhLEtBQUssT0FBTztBQUMvQixhQUFPLE9BQU8sS0FBSyxRQUFRLE9BQU87QUFFbEMsVUFBSSxRQUFRLGFBQWEsVUFBYSxLQUFLLElBQUksUUFBUSxXQUFXLE1BQU0sSUFBSSxNQUFNO0FBQ2hGLGFBQUssb0JBQW9CLElBQUk7QUFDN0IsWUFBSSxLQUFLLGFBQWEsS0FBSyxnQkFBZ0IsTUFBTTtBQUMvQyxlQUFLLGdCQUFnQixLQUFLO0FBQzFCLGVBQUssSUFBSSxLQUFLLFdBQVc7QUFBQSxRQUMzQjtBQUFBLE1BQ0Y7QUFDQSxVQUFJLFFBQVEsWUFBWSxRQUFRLGFBQWEsWUFBWTtBQUN2RCxhQUFLLG9CQUFvQixJQUFJO0FBQzdCLGFBQUssSUFBSSxLQUFLLGVBQWU7QUFBQSxNQUMvQjtBQUVBLFdBQUssa0JBQWtCO0FBQUEsSUFDekI7QUFBQSxJQUVPLHNCQUFzQixRQUF1QjtBQUNsRCxXQUFLLGdCQUFnQjtBQUNyQixVQUFJLEtBQUssYUFBYTtBQUNwQixhQUFLLFlBQVksV0FBVyxNQUFNO0FBQUEsTUFDcEM7QUFDQSxXQUFLLFFBQVEsUUFBUSxDQUFDLE9BQU8sR0FBRyxXQUFXLFdBQVcsTUFBTSxDQUFDO0FBQzdELFVBQUksUUFBUTtBQUNWLGFBQUssWUFBWSxJQUFJLEtBQUssVUFBVSxNQUFNLEtBQUs7QUFDL0MsYUFBSyxZQUFZLElBQUksS0FBSztBQUMxQixhQUFLLFNBQVMsSUFBSSxLQUFLLFlBQVk7QUFDbkMsYUFBSyxTQUFTLElBQUksS0FBSyxZQUFZO0FBQUEsTUFDckMsV0FBVyxLQUFLLGlCQUFpQjtBQUMvQixhQUFLLGdCQUFnQixNQUFNO0FBQUEsTUFDN0I7QUFBQSxJQUNGO0FBQUEsSUFFTyxvQkFBb0IsS0FBd0I7QUFDakQsV0FBSyxrQkFBa0IsSUFBSSxJQUFJLEdBQUc7QUFDbEMsaUJBQVcsTUFBTSxLQUFLLFNBQVM7QUFDN0IsWUFBSSxLQUFLLGdCQUFnQixJQUFJLEdBQUcsRUFBRSxHQUFHO0FBQ25DLGFBQUcsVUFBVTtBQUNiLGFBQUcsZUFBZTtBQUFBLFFBQ3BCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVPLG9CQUFvQixZQUFZLE1BQVk7QUFDakQsV0FBSyxZQUFZLEtBQUssSUFBSSxNQUFNLEtBQUssSUFBSSxLQUFLLFdBQVcsU0FBUyxDQUFDO0FBQUEsSUFDckU7QUFBQSxJQUVPLG9CQUEwQjtBQUMvQixZQUFNLFNBQVMsY0FBYyxLQUFLLE9BQU8sUUFBUTtBQUNqRCxZQUFNLFdBQVcsS0FBSyxTQUFTO0FBQy9CLFdBQUssV0FBVztBQUFBLFFBQ2Q7QUFBQSxRQUNBLEtBQUssT0FBTztBQUFBLFFBQ1osS0FBSyxPQUFPO0FBQUEsUUFDWixLQUFLLE9BQU87QUFBQSxNQUNkO0FBQ0EsV0FBSyxJQUFJLEtBQUssb0JBQW9CLEtBQUssVUFBVSxRQUFRO0FBQUEsSUFDM0Q7QUFBQSxJQUVRLGVBQWUsU0FBNEI7QUFDakQsWUFBTSxTQUFTLENBQUMsVUFBVSxTQUFVLFVBQVUsUUFBUTtBQUN0RCxZQUFNLFVBQVUsS0FBSyxJQUFJLEtBQUssUUFBUSxNQUFNLE1BQU0sS0FBSyxTQUFTO0FBQ2hFLGFBQU87QUFBQSxRQUNMLEdBQUcsVUFBVSxLQUFLLFFBQVEsS0FBSyxPQUFPLEtBQUssS0FBSyxRQUFRLEtBQUssU0FBUyxLQUFLLFFBQVEsS0FBSyxLQUFLO0FBQUEsUUFDN0YsR0FBRyxLQUFLLFNBQVMsS0FBSyxPQUFPLElBQUksT0FBTyxJQUFJO0FBQUEsUUFDNUMsSUFBSSxNQUFNLEtBQUssT0FBTyxJQUFJO0FBQUEsUUFDMUIsS0FBSyxLQUFLLEtBQUssT0FBTyxJQUFJO0FBQUEsUUFDMUIsT0FBTyxPQUFPLEtBQUssT0FBTyxJQUFJO0FBQUEsUUFDOUIsT0FBTyxPQUFPLEtBQUssTUFBTSxLQUFLLE9BQU8sSUFBSSxPQUFPLE1BQU0sQ0FBQztBQUFBLFFBQ3ZELFdBQVcsS0FBSyxPQUFPLElBQUksS0FBSyxLQUFLO0FBQUEsUUFDckMsU0FBUyxJQUFJLEtBQUssT0FBTyxJQUFJO0FBQUEsTUFDL0I7QUFBQSxJQUNGO0FBQUEsSUFFTyxPQUFPLE9BQWUsT0FBcUI7QUFDaEQsWUFBTSxLQUFLLEtBQUssSUFBSSxNQUFNLFFBQVEsR0FBSTtBQUN0QyxXQUFLLGVBQWUsRUFBRTtBQUFBLElBQ3hCO0FBQUE7QUFBQTtBQUFBO0FBQUEsSUFLTyxlQUFlLElBQWtCO0FBQ3RDLFdBQUssY0FBYztBQUduQixVQUFJLEtBQUssT0FBTyxTQUFTO0FBQ3ZCLGNBQU0sUUFBUSxLQUFLLE9BQU8sVUFBVSxLQUFLLE9BQU8saUJBQWlCO0FBQ2pFLFlBQUksU0FBUyxLQUFLO0FBQ2hCLGVBQUssT0FBTyxVQUFVO0FBQ3RCLGVBQUssT0FBTyxVQUFVO0FBQ3RCLGVBQUssa0JBQWtCO0FBQ3ZCLGVBQUssSUFBSSxLQUFLLG1CQUFtQjtBQUFBLFFBQ25DLE9BQU87QUFDTCxlQUFLLE9BQU8sVUFBVTtBQUN0QixlQUFLLGtCQUFrQjtBQUFBLFFBQ3pCO0FBQUEsTUFDRjtBQUdBLFVBQUksS0FBSyxRQUFRO0FBQ2YsYUFBSyxPQUFPLGtCQUFrQixLQUFLLEtBQUssT0FBTyxXQUFXLEtBQUs7QUFBQSxNQUNqRTtBQUdBLFlBQU0sVUFBVSxLQUFLLE9BQU8sV0FBVyxPQUFPO0FBQzlDLFlBQU0sWUFBWSxJQUFJLEtBQUssSUFBSSxLQUFLLGNBQWMsTUFBTSxTQUFTLElBQUksS0FBSyxPQUFPLFNBQVM7QUFDMUYsWUFBTSxhQUFhLE9BQU8sU0FBUyxRQUFRLEtBQUssWUFBWTtBQUM1RCxVQUFJLEtBQUssWUFBWTtBQUNuQixhQUFLLFdBQVcsU0FBUyxTQUFTO0FBQ2xDLGFBQUssV0FBVyxZQUFZLEtBQUssSUFBSSxLQUFLLGFBQWEsR0FBRyxJQUFJLElBQUk7QUFDbEUsYUFBSyxjQUFjLFVBQVUsT0FBTyxTQUFTLFFBQVEsS0FBSyxZQUFZLFNBQVM7QUFDL0UsYUFBSyxjQUFjLFNBQVMsT0FBTyxTQUFTLElBQUk7QUFDaEQsYUFBSyxjQUFjLFVBQVUsT0FBTyxTQUFTLFFBQVEsS0FBSyxZQUFZLFNBQVM7QUFDL0UsYUFBSyxjQUFjLFNBQVMsT0FBTyxTQUFTLElBQUk7QUFBQSxNQUNsRDtBQUdBLFdBQUssZ0JBQWdCLElBQUksTUFBTTtBQUcvQixXQUFLLG9CQUFvQixJQUFJLE1BQU07QUFHbkMsV0FBSyxjQUFjLEVBQUU7QUFHckIsVUFBSSxLQUFLLGVBQWU7QUFDdEIsYUFBSyxtQkFBbUIsRUFBRTtBQUFBLE1BQzVCO0FBRUEsV0FBSyxJQUFJLEtBQUssY0FBYyxFQUFFO0FBQUEsSUFDaEM7QUFBQSxJQUVRLGdCQUFnQixJQUFZLFFBQXNCO0FBQ3hELFlBQU0sWUFBWSxPQUFPLFNBQVM7QUFDbEMsWUFBTSxjQUFjLEtBQUssTUFBTSxLQUFLLFNBQVMsRUFBRTtBQUUvQyxXQUFLLFdBQVcsTUFBTTtBQUN0QixlQUFTLElBQUksR0FBRyxJQUFJLEtBQUssVUFBVSxRQUFRLEtBQUs7QUFDOUMsY0FBTSxJQUFJLEtBQUssVUFBVSxDQUFDO0FBQzFCLFlBQUksS0FBSyxZQUFhO0FBRXRCLFVBQUUsS0FBSyxFQUFFLEtBQUssWUFBWTtBQUMxQixVQUFFLGFBQWEsTUFBTTtBQUNyQixjQUFNLFFBQVEsRUFBRSxJQUFJLEtBQUssSUFBSSxFQUFFLFNBQVMsSUFBSSxFQUFFO0FBRTlDLFlBQUksRUFBRSxJQUFJLEVBQUUsTUFBTSxLQUFLLFFBQVEsSUFBSTtBQUNqQyxnQkFBTSxRQUFRLEtBQUssZUFBZSxLQUFLO0FBQ3ZDLGVBQUssVUFBVSxDQUFDLElBQUk7QUFDcEI7QUFBQSxRQUNGO0FBRUEsY0FBTSxTQUFTLE1BQU0sU0FBUyxPQUFPLEtBQUs7QUFDMUMsY0FBTSxRQUFRLEtBQUssSUFBSSxNQUFNLEVBQUUsU0FBUyxPQUFPLFNBQVMsS0FBSztBQUM3RCxhQUFLLFdBQVcsVUFBVSxPQUFPLEVBQUUsT0FBTyxLQUFLO0FBQy9DLGFBQUssV0FBVyxVQUFVO0FBQzFCLGFBQUssV0FBVyxPQUFPLEVBQUUsSUFBSSxFQUFFLE9BQU8sTUFBTSxTQUFTLE1BQU0sS0FBSztBQUNoRSxhQUFLLFdBQVcsT0FBTyxFQUFFLEdBQUcsUUFBUSxLQUFLLElBQUksRUFBRSxTQUFTLElBQUksR0FBRztBQUMvRCxhQUFLLFdBQVcsV0FBVztBQUczQixhQUFLLFdBQVcsVUFBVSxVQUFVLFFBQVEsR0FBRztBQUMvQyxhQUFLLFdBQVcsV0FBVyxFQUFFLEdBQUcsT0FBTyxRQUFRLElBQUk7QUFBQSxNQUNyRDtBQUFBLElBQ0Y7QUFBQSxJQUVRLG9CQUFvQixJQUFZLFFBQXNCO0FBQzVELFVBQUksQ0FBQyxLQUFLLGdCQUFpQjtBQUUzQixXQUFLLGNBQWMsS0FBSztBQUN4QixXQUFLLFlBQVksS0FBSyxJQUFJLEdBQUcsS0FBSyxZQUFZLEtBQUssSUFBSTtBQUV2RCxZQUFNLE9BQU8sS0FBSyxJQUFJLEtBQUssYUFBYSxHQUFHLElBQUksSUFBSSxLQUFLO0FBQ3hELFdBQUssZ0JBQWdCLFlBQVksS0FBSyxTQUFTLEtBQUssVUFBVSxJQUFJO0FBRWxFLFlBQU0sU0FBUyxjQUFjLEtBQUssT0FBTyxRQUFRO0FBQ2pELFlBQU0sT0FBTyxLQUFLO0FBR2xCLFlBQU0sWUFBWSxRQUFRLEtBQUssYUFBYSxLQUFLLGtCQUFrQjtBQUNuRSxXQUFLLFdBQVcsU0FBUyxTQUFTO0FBQ2xDLFdBQUssV0FBVyxZQUFZLEtBQUssYUFBYSxJQUFJO0FBSWxELFlBQU0sVUFBVSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksSUFBSSxLQUFLLGNBQWMsS0FBSyxtQkFBbUIsR0FBRyxDQUFDO0FBQ3hGLFlBQU0sZ0JBQWdCLFVBQVUsUUFBUyxPQUFPLFVBQVUsUUFBUSxLQUFLLFlBQVk7QUFHbkYsWUFBTSxVQUFVLEtBQUssSUFBSSxLQUFLLGNBQWMsTUFBTSxTQUFTLEVBQUUsS0FBSyxRQUFRLFNBQVM7QUFDbkYsWUFBTSxTQUFTLEtBQUssSUFBSSxLQUFLLFVBQVUsSUFBSSxLQUFLO0FBQ2hELFlBQU0sU0FBUyxpQkFBaUIsSUFBSSxTQUFTO0FBQzdDLFlBQU0sU0FBUyxpQkFBaUIsSUFBSSxTQUFTLE9BQU8sVUFBVTtBQUU5RCxXQUFLLFVBQVUsV0FBVyxnQkFBZ0IsSUFBSTtBQUM5QyxXQUFLLFVBQVUsV0FBVyxnQkFBZ0IsSUFBSTtBQUM5QyxXQUFLLFNBQVMsV0FBVyxnQkFBZ0IsSUFBSTtBQUU3QyxVQUFJLGdCQUFnQixNQUFNO0FBQ3hCLGFBQUssVUFBVSxTQUFTLFFBQVEsTUFBTTtBQUN0QyxhQUFLLFVBQVUsWUFBWSxLQUFLLGFBQWEsSUFBSTtBQUNqRCxhQUFLLFVBQVUsUUFBUSxPQUFPLE9BQU87QUFDckMsYUFBSyxVQUFVLFNBQVMsS0FBSyxJQUFJLE1BQU0sT0FBTyxVQUFVLE9BQU8sS0FBSyxPQUFPLGNBQWMsSUFBSSxDQUFDO0FBRTlGLGFBQUssVUFBVSxTQUFTLFNBQVMsTUFBTSxTQUFTLElBQUk7QUFDcEQsYUFBSyxVQUFVLFlBQVksQ0FBQyxLQUFLLGFBQWEsSUFBSTtBQUNsRCxhQUFLLFVBQVUsU0FBUyxLQUFLLElBQUksS0FBSyxPQUFPLFVBQVUsSUFBSSxDQUFDO0FBRTVELGNBQU0sYUFBYSxnQkFBZ0I7QUFDbkMsYUFBSyxTQUFTLFVBQVUsVUFBVTtBQUNsQyxhQUFLLFNBQVM7QUFBQSxVQUNaLEtBQUssT0FBTyxjQUFjLE1BQU0sV0FBVztBQUFBLFVBQzNDLE9BQU8sS0FBSyxPQUFPLGNBQWMsT0FBTztBQUFBLFFBQzFDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGNBQWMsSUFBa0I7QUFDdEMsWUFBTSxPQUFPLEtBQUs7QUFDbEIsWUFBTSxTQUFTLGNBQWMsS0FBSyxPQUFPLFFBQVE7QUFDakQsWUFBTSxtQkFBbUIsS0FBSyxJQUFJLElBQUssS0FBSyxjQUFjLE1BQU8sR0FBRyxJQUFJLEtBQUs7QUFHN0UsVUFBSSxLQUFLLGVBQWUsTUFBTTtBQUM1QixjQUFNLGFBQWEsSUFBSSxLQUFLLGVBQWU7QUFDM0MsYUFBSyxpQkFBaUIsYUFBYTtBQUNuQyxlQUFPLEtBQUssaUJBQWlCLEtBQUssS0FBSyxTQUFTLFNBQVMsSUFBSTtBQUMzRCxlQUFLLGlCQUFpQjtBQUN0QixnQkFBTSxTQUFTLEtBQUssT0FBTyxJQUFJLE9BQU87QUFDdEMsZ0JBQU0sVUFBVSxDQUFDLE9BQU8sU0FBUyxVQUFVLFVBQVUsUUFBUTtBQUM3RCxlQUFLLFNBQVMsS0FBSztBQUFBLFlBQ2pCLEdBQUcsS0FBSyxVQUFVLEtBQUssSUFBSSxLQUFLLElBQUksbUJBQW1CO0FBQUEsWUFDdkQsR0FBRyxLQUFLLFVBQVUsS0FBSyxJQUFJLEtBQUssSUFBSSxtQkFBbUI7QUFBQSxZQUN2RCxLQUFLLEtBQUssS0FBSyxlQUFlLE1BQU0sS0FBSyxPQUFPLElBQUksTUFBTSxLQUFLO0FBQUEsWUFDL0QsS0FBSyxLQUFLLE9BQU8sSUFBSSxPQUFPLEtBQUssS0FBSyxZQUFZLEtBQUssSUFBSSxLQUFLLElBQUk7QUFBQSxZQUNwRSxRQUFRLElBQUksS0FBSyxPQUFPLElBQUksTUFBTSxLQUFLLGFBQWEsT0FBTyxLQUFLLG1CQUFtQjtBQUFBLFlBQ25GLFNBQVMsTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUFBLFlBQy9CLE1BQU07QUFBQSxZQUNOLE9BQU8sUUFBUSxLQUFLLE1BQU0sS0FBSyxPQUFPLElBQUksUUFBUSxNQUFNLENBQUM7QUFBQSxZQUN6RCxXQUFXLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxZQUNsQyxLQUFLLEtBQUssT0FBTyxJQUFJLEtBQUssS0FBSztBQUFBLFVBQ2pDLENBQUM7QUFBQSxRQUNIO0FBQUEsTUFDRjtBQUVBLFdBQUssWUFBWSxNQUFNO0FBQ3ZCLGVBQVMsSUFBSSxLQUFLLFNBQVMsU0FBUyxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQ2xELGNBQU0sSUFBSSxLQUFLLFNBQVMsQ0FBQztBQUN6QixVQUFFLFFBQVE7QUFDVixZQUFJLEVBQUUsUUFBUSxFQUFFLFdBQVcsRUFBRSxJQUFJLEtBQUssUUFBUSxJQUFJO0FBQ2hELGVBQUssU0FBUyxPQUFPLEdBQUcsQ0FBQztBQUN6QjtBQUFBLFFBQ0Y7QUFDQSxVQUFFLEtBQUssRUFBRSxLQUFLO0FBQ2QsVUFBRSxLQUFLLEVBQUUsS0FBSyxLQUFLLEtBQUssSUFBSSxLQUFLLGFBQWEsSUFBSSxDQUFDLElBQUksS0FBSztBQUM1RCxjQUFNLElBQUksRUFBRSxPQUFPLEVBQUU7QUFDckIsY0FBTSxRQUFRLEtBQUssSUFBSSxLQUFLLEtBQUssQ0FBQyxJQUFJO0FBQ3RDLGNBQU0sSUFBSSxFQUFFLFNBQVMsT0FBTyxJQUFJO0FBQ2hDLGFBQUssWUFBWSxVQUFVLEVBQUUsT0FBTyxLQUFLO0FBQ3pDLGFBQUssWUFBWSxXQUFXLEVBQUUsR0FBRyxFQUFFLEdBQUcsQ0FBQztBQUN2QyxhQUFLLFlBQVksVUFBVSxVQUFVLFFBQVEsSUFBSTtBQUNqRCxhQUFLLFlBQVksV0FBVyxFQUFFLElBQUksSUFBSSxNQUFNLEVBQUUsSUFBSSxJQUFJLE1BQU0sSUFBSSxJQUFJO0FBQUEsTUFDdEU7QUFBQSxJQUNGO0FBQUEsSUFFUSxtQkFBbUIsSUFBa0I7QUFFM0MsWUFBTSxZQUFZLE1BQU07QUFDeEIsVUFBSSxLQUFLO0FBQ1QsVUFBSSxLQUFLO0FBQ1QsVUFBSSxLQUFLLFNBQVMsS0FBSyxVQUFVLEtBQUssTUFBTSxFQUFFLE9BQVEsT0FBTTtBQUM1RCxVQUFJLEtBQUssU0FBUyxNQUFNLFVBQVUsS0FBSyxNQUFNLEVBQUUsT0FBUSxPQUFNO0FBQzdELFVBQUksS0FBSyxTQUFTLEdBQUcsVUFBVSxLQUFLLE1BQU0sRUFBRSxPQUFRLE9BQU07QUFDMUQsVUFBSSxLQUFLLFNBQVMsS0FBSyxVQUFVLEtBQUssTUFBTSxFQUFFLE9BQVEsT0FBTTtBQUc1RCxZQUFNLE9BQU8sVUFBVSxjQUFjLFVBQVUsWUFBWSxJQUFJLENBQUM7QUFDaEUsWUFBTSxNQUFNLEtBQUssQ0FBQztBQUNsQixVQUFJLEtBQUs7QUFDUCxZQUFJLEtBQUssSUFBSSxJQUFJLEtBQUssQ0FBQyxLQUFLLENBQUMsSUFBSSxJQUFLLE9BQU0sSUFBSSxLQUFLLENBQUM7QUFDdEQsWUFBSSxLQUFLLElBQUksSUFBSSxLQUFLLENBQUMsS0FBSyxDQUFDLElBQUksSUFBSyxPQUFNLElBQUksS0FBSyxDQUFDO0FBQUEsTUFDeEQ7QUFFQSxVQUFJLE9BQU8sS0FBSyxPQUFPLEdBQUc7QUFDeEIsYUFBSyxZQUFZLElBQUksY0FBQUEsUUFBTyxLQUFLLE1BQU0sS0FBSyxZQUFZLElBQUksS0FBSyxXQUFXLElBQUksS0FBSyxRQUFRLEVBQUU7QUFDL0YsYUFBSyxZQUFZLElBQUksY0FBQUEsUUFBTyxLQUFLLE1BQU0sS0FBSyxZQUFZLElBQUksS0FBSyxXQUFXLElBQUksS0FBSyxRQUFRLEVBQUU7QUFBQSxNQUNqRztBQUdBLFlBQU0sT0FBTyxLQUFLLElBQUksR0FBRyxLQUFLLEVBQUU7QUFDaEMsV0FBSyxTQUFTLE1BQU0sS0FBSyxZQUFZLElBQUksS0FBSyxTQUFTLEtBQUs7QUFDNUQsV0FBSyxTQUFTLE1BQU0sS0FBSyxZQUFZLElBQUksS0FBSyxTQUFTLEtBQUs7QUFFNUQsWUFBTSxjQUFjLEtBQUssS0FBSztBQUM5QixXQUFLLFlBQVksWUFBWSxLQUFLLFNBQVMsSUFBSSxhQUFhLEtBQUssU0FBUyxDQUFDO0FBQzNFLFdBQUssWUFBWSxTQUFTLE9BQU8sS0FBSyxTQUFTO0FBRS9DLFdBQUssZ0JBQWdCLE1BQU07QUFHM0IsV0FBSyxnQkFBZ0IsVUFBVSxTQUFVLElBQUk7QUFDN0MsV0FBSyxnQkFBZ0IsVUFBVTtBQUMvQixXQUFLLGdCQUFnQixPQUFPLEtBQUssU0FBUyxJQUFJLGNBQWMsS0FBSyxLQUFLLFdBQVcsS0FBSyxTQUFTLElBQUksSUFBSSxLQUFLLFNBQVM7QUFDckgsV0FBSyxnQkFBZ0IsT0FBTyxLQUFLLFNBQVMsSUFBSSxLQUFLLEtBQUssV0FBVyxLQUFLLFNBQVMsSUFBSSxLQUFLLEtBQUssU0FBUztBQUN4RyxXQUFLLGdCQUFnQixPQUFPLEtBQUssU0FBUyxJQUFJLEtBQUssS0FBSyxXQUFXLEtBQUssU0FBUyxJQUFJLEtBQUssS0FBSyxTQUFTO0FBQ3hHLFdBQUssZ0JBQWdCLE9BQU8sS0FBSyxTQUFTLElBQUksY0FBYyxLQUFLLEtBQUssV0FBVyxLQUFLLFNBQVMsSUFBSSxJQUFJLEtBQUssU0FBUztBQUNySCxXQUFLLGdCQUFnQixVQUFVO0FBQy9CLFdBQUssZ0JBQWdCLFNBQVM7QUFHOUIsWUFBTSxXQUFXLEtBQUssS0FBSztBQUMzQixXQUFLLGdCQUFnQixVQUFVLEtBQUssU0FBVSxHQUFHO0FBQ2pELFdBQUssZ0JBQWdCLGFBQWEsS0FBSyxTQUFTLEdBQUcsS0FBSyxTQUFTLEdBQUcsUUFBUTtBQUM1RSxXQUFLLGdCQUFnQixVQUFVLEtBQUssVUFBVSxHQUFHO0FBQ2pELFdBQUssZ0JBQWdCLGFBQWEsS0FBSyxTQUFTLEdBQUcsS0FBSyxTQUFTLEdBQUcsV0FBVyxJQUFJO0FBR25GLGlCQUFXLE1BQU0sS0FBSyxTQUFTO0FBQzdCLFdBQUcsU0FBUyxLQUFLO0FBQ2pCLFdBQUcsSUFBSSxLQUFLLFdBQVcsR0FBRyxjQUFjLEtBQUssSUFBSSxHQUFHLFFBQVEsR0FBRyxJQUFJLE1BQU0sS0FBSztBQUM5RSxXQUFHLElBQUksS0FBSyxXQUFXLEdBQUcsY0FBYyxLQUFLLElBQUksR0FBRyxRQUFRLEdBQUcsSUFBSSxNQUFNLEtBQUs7QUFFOUUsY0FBTSxXQUFXLEtBQUssS0FBSztBQUMzQixjQUFNLE9BQU8sY0FBQUEsUUFBTyxLQUFLLFNBQVMsUUFBUSxLQUFLLFNBQVMsR0FBRyxLQUFLLFNBQVMsR0FBRyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQ3RGLGNBQU0sVUFBVSxPQUFPLFdBQVcsV0FBVztBQUU3QyxZQUFJLFdBQVcsQ0FBQyxHQUFHLFNBQVM7QUFDMUIsYUFBRyxlQUFlLEtBQUssSUFBSSxHQUFHLEdBQUcsZUFBZSxLQUFLLElBQUk7QUFDekQsY0FBSSxLQUFLLGFBQWEsS0FBSyxjQUFjLE1BQU07QUFDN0MsaUJBQUssY0FBYyxLQUFLO0FBQ3hCLGlCQUFLLElBQUksS0FBSyxXQUFXO0FBQUEsVUFDM0I7QUFDQSxjQUFJLEdBQUcsZ0JBQWdCLEdBQUc7QUFDeEIsZUFBRyxVQUFVO0FBQ2IsaUJBQUssZ0JBQWdCLElBQUksR0FBRyxFQUFFO0FBQzlCLGlCQUFLLElBQUksS0FBSyxtQkFBbUIsR0FBRyxFQUFFO0FBQUEsVUFDeEM7QUFBQSxRQUNGLFdBQVcsQ0FBQyxHQUFHLFNBQVM7QUFDdEIsYUFBRyxlQUFlLEtBQUssSUFBSSxHQUFHLEdBQUcsZUFBZSxLQUFLLElBQUk7QUFBQSxRQUMzRDtBQUdBLGNBQU0sUUFBUSxJQUFJLEtBQUssSUFBSSxLQUFLLGFBQWEsSUFBSSxHQUFHLEtBQUssSUFBSTtBQUM3RCxhQUFLLGdCQUFnQixVQUFVLEdBQUcsVUFBVSxHQUFHLFVBQVUsT0FBTyxJQUFJO0FBQ3BFLGFBQUssZ0JBQWdCLFdBQVcsR0FBRyxHQUFHLEdBQUcsR0FBRyxXQUFXLEtBQUs7QUFDNUQsYUFBSyxnQkFBZ0IsVUFBVSxLQUFLLEdBQUcsVUFBVSxXQUFXLEdBQUcsVUFBVSxHQUFHLFVBQVUsT0FBTyxJQUFJO0FBQ2pHLGFBQUssZ0JBQWdCLGFBQWEsR0FBRyxHQUFHLEdBQUcsR0FBRyxXQUFXLElBQUk7QUFHN0QsWUFBSSxHQUFHLGVBQWUsS0FBSyxDQUFDLEdBQUcsU0FBUztBQUN0QyxlQUFLLGdCQUFnQixVQUFVLEdBQUcsVUFBVSxJQUFJO0FBQ2hELGVBQUssZ0JBQWdCLFVBQVU7QUFDL0IsZUFBSyxnQkFBZ0I7QUFBQSxZQUNuQixHQUFHO0FBQUEsWUFDSCxHQUFHO0FBQUEsWUFDSCxXQUFXO0FBQUEsWUFDWCxDQUFDLEtBQUssS0FBSztBQUFBLFlBQ1gsQ0FBQyxLQUFLLEtBQUssSUFBSSxLQUFLLEtBQUssSUFBSSxHQUFHO0FBQUEsWUFDaEM7QUFBQSxVQUNGO0FBQ0EsZUFBSyxnQkFBZ0IsV0FBVztBQUFBLFFBQ2xDO0FBRUEsWUFBSSxHQUFHLFdBQVc7QUFDaEIsYUFBRyxVQUFVLFlBQVksR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUNuQyxhQUFHLFVBQVUsUUFBUSxHQUFHLFVBQVUsVUFBSyxHQUFHLE1BQU0sS0FBSyxHQUFHLE1BQU07QUFBQSxRQUNoRTtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFTyxtQkFBNkM7QUFDbEQsYUFBTyxFQUFFLEdBQUcsS0FBSyxNQUFNLEtBQUssU0FBUyxDQUFDLEdBQUcsR0FBRyxLQUFLLE1BQU0sS0FBSyxTQUFTLENBQUMsRUFBRTtBQUFBLElBQzFFO0FBQUEsRUFDRjs7O0FJdm1CQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1YsbUJBQU8sR0FBRztBQUFBLFVBQ1o7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0osQ0FBQztBQUFBLEVBQ0g7QUFFQSxXQUFTLGlCQUFvQixLQUFhLGNBQW9CO0FBQzVELFFBQUk7QUFDRixZQUFNLE1BQU0sV0FBVyxjQUFjLFFBQVEsR0FBRztBQUNoRCxVQUFJLFFBQVEsUUFBUSxRQUFRLE9BQVcsUUFBTztBQUM5QyxhQUFPLEtBQUssTUFBTSxHQUFHO0FBQUEsSUFDdkIsUUFBUTtBQUNOLGFBQU87QUFBQSxJQUNUO0FBQUEsRUFDRjtBQUVBLFdBQVMsa0JBQWtCLEtBQWEsT0FBc0I7QUFDNUQsUUFBSTtBQUNGLFVBQUksVUFBVSxRQUFXO0FBQ3ZCLG1CQUFXLGNBQWMsV0FBVyxHQUFHO0FBQ3ZDO0FBQUEsTUFDRjtBQUNBLFlBQU0sYUFBYSxLQUFLLFVBQVUsS0FBSztBQUN2QyxVQUFJLGVBQWUsUUFBVztBQUM1QixtQkFBVyxjQUFjLFFBQVEsS0FBSyxVQUFVO0FBQUEsTUFDbEQ7QUFBQSxJQUNGLFFBQVE7QUFBQSxJQUVSO0FBQUEsRUFDRjtBQU1BLGlCQUFzQixVQUFhLEtBQWEsY0FBNkI7QUFDM0UsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsY0FBTSxRQUFRLE1BQU07QUFBQSxVQUFnQjtBQUFBLFVBQVMsTUFDM0MsUUFBUSxJQUFPLEtBQUssWUFBWTtBQUFBLFFBQ2xDO0FBQ0EsZUFBTyxVQUFVLFFBQVEsVUFBVSxTQUFZLGVBQWU7QUFBQSxNQUNoRSxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxXQUFPLGlCQUFpQixLQUFLLFlBQVk7QUFBQSxFQUMzQztBQU1BLGlCQUFzQixVQUFhLEtBQWEsT0FBc0I7QUFDcEUsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsZUFBTyxNQUFNLGdCQUFnQixTQUFTLE1BQU0sUUFBUSxJQUFJLEtBQUssS0FBSyxDQUFDO0FBQUEsTUFDckUsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQ0Esc0JBQWtCLEtBQUssS0FBSztBQUM1QixXQUFPO0FBQUEsRUFDVDtBQW9CQSxXQUFTLDZCQUNQLE1BQ0EsU0FDTTtBQUNOLFFBQUksU0FBUyxVQUFhLFNBQVMsS0FBTTtBQUN6QyxRQUFJLFFBQVEsS0FBSztBQUNmLHdCQUFrQixRQUFRLEtBQUssSUFBSTtBQUFBLElBQ3JDLFdBQVcsT0FBTyxTQUFTLFlBQVksQ0FBQyxNQUFNLFFBQVEsSUFBSSxHQUFHO0FBQzNELGlCQUFXLENBQUMsR0FBRyxDQUFDLEtBQUssT0FBTyxRQUFRLElBQStCLEdBQUc7QUFDcEUsWUFBSSxNQUFNLE9BQVcsbUJBQWtCLEdBQUcsQ0FBQztBQUFBLE1BQzdDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxpQkFBZSxzQkFDYixNQUNBLFNBQ2U7QUFDZixRQUFJLFNBQVMsVUFBYSxTQUFTLEtBQU07QUFDekMsUUFBSSxRQUFRLEtBQUs7QUFDZixZQUFNLFVBQVUsUUFBUSxLQUFLLElBQUk7QUFBQSxJQUNuQyxXQUFXLE9BQU8sU0FBUyxZQUFZLENBQUMsTUFBTSxRQUFRLElBQUksR0FBRztBQUMzRCxZQUFNLFFBQVE7QUFBQSxRQUNaLE9BQU8sUUFBUSxJQUErQixFQUMzQyxPQUFPLENBQUMsQ0FBQyxFQUFFLENBQUMsTUFBTSxNQUFNLE1BQVMsRUFDakMsSUFBSSxDQUFDLENBQUMsR0FBRyxDQUFDLE1BQU0sVUFBVSxHQUFHLENBQUMsQ0FBQztBQUFBLE1BQ3BDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFPTyxXQUFTLGlCQUNkLFVBQ0EsVUFBMkIsQ0FBQyxHQUNoQjtBQUNaLFVBQU0sVUFBVSxjQUFjLEdBQUc7QUFDakMsUUFBSSxTQUFTLGNBQWMsQ0FBQyxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDekQsYUFBTyxRQUFRLFdBQVcsT0FBTyxXQUFXO0FBQzFDLGNBQU0sT0FBTyxNQUFNLFNBQVMsTUFBTTtBQUNsQyxZQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxnQkFBTSxzQkFBc0IsTUFBTSxPQUFPO0FBQ3pDLGlCQUFPO0FBQUEsUUFDVDtBQUlBLHFDQUE2QixNQUFNLE9BQU87QUFDMUMsZUFBTztBQUFBLE1BQ1QsR0FBRyxPQUFPO0FBQUEsSUFDWjtBQUVBLFFBQUksV0FBVztBQUNmLFVBQU0sTUFBTSxPQUFPLFdBQW1CO0FBQ3BDLFVBQUksU0FBVTtBQUNkLFVBQUk7QUFDRixjQUFNLE9BQU8sTUFBTSxTQUFTLE1BQU07QUFDbEMsY0FBTSxzQkFBc0IsTUFBTSxPQUFPO0FBQUEsTUFDM0MsU0FBUyxPQUFPO0FBQ2QsZ0JBQVEsTUFBTSx3QkFBd0IsS0FBSztBQUFBLE1BQzdDO0FBQUEsSUFDRjtBQUVBLFVBQU0sUUFBUSxJQUFJLGdCQUFnQjtBQUNsQyxVQUFNLGVBQWUsRUFBQyxRQUFRLE1BQU0sT0FBTTtBQUMxQyxVQUFNLE1BQU8sV0FBcUM7QUFDbEQsVUFBTSxNQUFPLFdBQWlDO0FBQzlDLFNBQUs7QUFBQSxNQUNIO0FBQUEsTUFDQSxNQUFNO0FBQ0osWUFBSSxLQUFLLG9CQUFvQixTQUFVLE1BQUssSUFBSSxrQkFBa0I7QUFBQSxNQUNwRTtBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQ0EsU0FBSyxpQkFBaUIsWUFBWSxNQUFNLEtBQUssSUFBSSxVQUFVLEdBQUcsWUFBWTtBQUUxRSxVQUFNLGNBQWMsUUFBUSxjQUFjO0FBQzFDLFFBQUksUUFBK0M7QUFDbkQsUUFBSSxPQUFPLFNBQVMsV0FBVyxLQUFLLGNBQWMsR0FBRztBQUNuRCxZQUFNLFlBQVksS0FBSyxJQUFJLEtBQU0sV0FBVztBQUM1QyxjQUFRLFlBQVksTUFBTSxLQUFLLElBQUksVUFBVSxHQUFHLFNBQVM7QUFBQSxJQUMzRDtBQUVBLFdBQU8sTUFBTTtBQUNYLGlCQUFXO0FBQ1gsWUFBTSxNQUFNO0FBQ1osVUFBSSxVQUFVLEtBQU0sZUFBYyxLQUFLO0FBQUEsSUFDekM7QUFBQSxFQUNGOzs7QUN2TUEsV0FBUyxRQUFRLEdBQW1CO0FBQ2xDLFdBQU8sT0FBTyxTQUFTLENBQUMsSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxDQUFDLENBQUMsSUFBSTtBQUFBLEVBQzVEO0FBRUEsaUJBQWUsY0FBYyxLQUFzQztBQUNqRSxVQUFNLE1BQU0sTUFBTSxVQUEwQixLQUFLLElBQUk7QUFDckQsV0FBTyxPQUFPLFFBQVEsWUFBWSxNQUFNO0FBQUEsRUFDMUM7QUFFQSxXQUFTLGVBQWUsS0FBYSxPQUFzQjtBQUN6RCxTQUFLLFVBQVUsS0FBSyxLQUFLO0FBQUEsRUFDM0I7QUFHTyxXQUFTLFlBQVksVUFBd0IsQ0FBQyxHQUFpQjtBQUNwRSxRQUFJLFlBQVksUUFBUSxRQUFRLGFBQWEsR0FBRztBQUNoRCxRQUFJLFlBQVksUUFBUSxRQUFRLGFBQWEsR0FBRztBQUNoRCxRQUFJLFFBQVEsUUFBUSxRQUFRLFNBQVMsS0FBSztBQUMxQyxVQUFNLGlCQUFpQixRQUFRO0FBQy9CLFVBQU0scUJBQXFCLEtBQUssSUFBSSxHQUFHLFFBQVEsc0JBQXNCLEVBQUU7QUFDdkUsVUFBTSxNQUFNLFFBQVEsUUFBUSxNQUFNLFlBQVksSUFBSTtBQUVsRCxRQUFJLE1BQTJCO0FBQy9CLFFBQUksYUFBOEI7QUFDbEMsUUFBSSxVQUEyQjtBQUMvQixRQUFJLFVBQTJCO0FBQy9CLFFBQUksV0FBVztBQUNmLFFBQUksb0JBQW9CO0FBRXhCLFVBQU0sV0FBVyxvQkFBSSxJQUF5QjtBQUM5QyxVQUFNLFVBQVUsb0JBQUksSUFBeUI7QUFDN0MsVUFBTSxlQUFlLG9CQUFJLElBQTJCO0FBQ3BELFVBQU0saUJBQWlCLG9CQUFJLElBQVk7QUFDdkMsVUFBTSxpQkFBaUIsb0JBQUksSUFBeUM7QUFDcEUsVUFBTSxZQUFZLG9CQUFJLElBQW9CO0FBRTFDLFFBQUksYUFJTztBQUNYLFFBQUksYUFBeUQ7QUFDN0QsUUFBSSxnQkFBK0I7QUFDbkMsUUFBSSxnQkFBZ0I7QUFFcEIsUUFBSSxnQkFBZ0I7QUFDbEIsV0FBSyxjQUFjLGNBQWMsRUFBRSxLQUFLLENBQUMsVUFBVTtBQUNqRCxZQUFJLENBQUMsWUFBWSxDQUFDLHFCQUFxQixVQUFVLE1BQU07QUFDckQsa0JBQVE7QUFDUixvQkFBVTtBQUFBLFFBQ1o7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBRUEsYUFBUyxZQUFrQjtBQUN6QixVQUFJLFdBQVksWUFBVyxLQUFLLFFBQVEsUUFBUSxJQUFJO0FBQ3BELFVBQUksUUFBUyxTQUFRLEtBQUssUUFBUTtBQUNsQyxVQUFJLFFBQVMsU0FBUSxLQUFLLFFBQVE7QUFBQSxJQUNwQztBQUVBLGFBQVMsZ0JBQXFDO0FBQzVDLFVBQUksU0FBVSxRQUFPO0FBQ3JCLFVBQUksSUFBSyxRQUFPO0FBQ2hCLFlBQU0sT0FDSixRQUFRLGtCQUNQLE1BQU07QUFDTCxjQUFNLFdBQ0osV0FBVyxnQkFDVixXQUNFO0FBQ0wsWUFBSSxDQUFDLFNBQVUsT0FBTSxJQUFJLE1BQU0sMEJBQTBCO0FBQ3pELGVBQU8sSUFBSSxTQUFTO0FBQUEsTUFDdEI7QUFDRixVQUFJO0FBQ0YsY0FBTSxLQUFLO0FBQ1gscUJBQWEsSUFBSSxXQUFXO0FBQzVCLGtCQUFVLElBQUksV0FBVztBQUN6QixrQkFBVSxJQUFJLFdBQVc7QUFDekIsZ0JBQVEsUUFBUSxVQUFVO0FBQzFCLGdCQUFRLFFBQVEsVUFBVTtBQUMxQixtQkFBVyxRQUFRLElBQUksV0FBVztBQUNsQyxrQkFBVTtBQUNWLGVBQU87QUFBQSxNQUNULFFBQVE7QUFDTixjQUFNO0FBQ04sZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBRUEsbUJBQWUsV0FBVyxLQUFnRDtBQUN4RSxVQUFJO0FBRUYsY0FBTSxNQUFNLE1BQU0sTUFBTSxPQUFPLEdBQUcsQ0FBQztBQUNuQyxZQUFJLENBQUMsSUFBSSxHQUFJLFFBQU87QUFDcEIsZUFBTyxNQUFNLElBQUksWUFBWTtBQUFBLE1BQy9CLFFBQVE7QUFDTixlQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFFQSxtQkFBZSxjQUFjLFVBQStDO0FBQzFFLFVBQUksU0FBVSxRQUFPO0FBQ3JCLFlBQU0sU0FBUyxRQUFRLElBQUksUUFBUTtBQUNuQyxVQUFJLE9BQVEsUUFBTztBQUNuQixZQUFNLFdBQVcsZUFBZSxJQUFJLFFBQVE7QUFDNUMsVUFBSSxTQUFVLFFBQU87QUFFckIsWUFBTSxRQUFRLFlBQVk7QUFDeEIsWUFBSTtBQUNGLGdCQUFNLGNBQWMsYUFBYSxJQUFJLFFBQVE7QUFDN0MsY0FBSSxhQUFhO0FBQ2Ysa0JBQU07QUFDTixnQkFBSSxTQUFVLFFBQU87QUFDckIsa0JBQU0sWUFBWSxRQUFRLElBQUksUUFBUTtBQUN0QyxnQkFBSSxVQUFXLFFBQU87QUFBQSxVQUN4QjtBQUNBLGdCQUFNLFdBQVcsY0FBYztBQUMvQixjQUFJLENBQUMsU0FBVSxRQUFPO0FBQ3RCLGNBQUksUUFBUSxTQUFTLElBQUksUUFBUTtBQUNqQyxjQUFJLENBQUMsT0FBTztBQUNWLGdCQUFJLGVBQWUsSUFBSSxRQUFRLEVBQUcsUUFBTztBQUN6QyxrQkFBTSxVQUFVLE1BQU0sV0FBVyxRQUFRO0FBQ3pDLGdCQUFJLENBQUMsV0FBVyxTQUFVLFFBQU87QUFDakMsb0JBQVE7QUFBQSxVQUNWO0FBRUEsZ0JBQU0sTUFBTSxNQUFNLFNBQVMsZ0JBQWdCLE1BQU0sTUFBTSxDQUFDLENBQUM7QUFDekQsY0FBSSxTQUFVLFFBQU87QUFDckIsbUJBQVMsT0FBTyxRQUFRO0FBQ3hCLGtCQUFRLElBQUksVUFBVSxHQUFHO0FBQ3pCLGlCQUFPO0FBQUEsUUFDVCxRQUFRO0FBQ04sbUJBQVMsT0FBTyxRQUFRO0FBQ3hCLGlCQUFPO0FBQUEsUUFDVCxVQUFFO0FBQ0EseUJBQWUsT0FBTyxRQUFRO0FBQUEsUUFDaEM7QUFBQSxNQUNGLEdBQUc7QUFDSCxxQkFBZSxJQUFJLFVBQVUsSUFBSTtBQUNqQyxhQUFPO0FBQUEsSUFDVDtBQUVBLGFBQVMsUUFBUSxTQUFTLEdBQVM7QUFDakM7QUFDQSxtQkFBYTtBQUNiLHNCQUFnQjtBQUNoQixVQUFJLENBQUMsV0FBWTtBQUNqQixZQUFNLFNBQVM7QUFDZixtQkFBYTtBQUNiLFVBQUk7QUFDRixZQUFJLFNBQVMsS0FBSyxPQUFPLE9BQU8sS0FBSyxLQUFLLHlCQUF5QjtBQUNqRSxnQkFBTSxJQUFJLElBQUk7QUFDZCxpQkFBTyxLQUFLLEtBQUssd0JBQXdCLENBQUM7QUFDMUMsaUJBQU8sS0FBSyxLQUFLLGlCQUFpQixPQUFPLEtBQUssS0FBSyxPQUFPLENBQUM7QUFDM0QsaUJBQU8sS0FBSyxLQUFLLHdCQUF3QixHQUFHLElBQUksU0FBUyxHQUFJO0FBQzdELGlCQUFPLE9BQU8sS0FBSyxJQUFJLFNBQVMsR0FBSTtBQUFBLFFBQ3RDLE9BQU87QUFDTCxpQkFBTyxPQUFPLEtBQUs7QUFBQSxRQUNyQjtBQUFBLE1BQ0YsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBRUEsYUFBUyxZQUFZLEtBQWEsTUFBc0IsS0FBbUI7QUFDekUsc0JBQWdCO0FBQ2hCLFdBQUssY0FBYyxHQUFHLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDdkMsWUFBSSxRQUFRLGlCQUFpQixrQkFBa0IsS0FBSztBQUNsRCwwQkFBZ0I7QUFBQSxRQUNsQjtBQUNBLFlBQUksWUFBWSxRQUFRLGlCQUFpQixDQUFDLFVBQVUsQ0FBQyxPQUFPLENBQUMsU0FBUztBQUNwRTtBQUFBLFFBQ0Y7QUFDQSxZQUFJLElBQUksVUFBVSxhQUFhO0FBQzdCLHVCQUFhLEVBQUMsS0FBSyxLQUFJO0FBQ3ZCO0FBQUEsUUFDRjtBQUNBLGNBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxjQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLGNBQU0sWUFBWSxRQUFRLEtBQUssVUFBVSxDQUFDO0FBQzFDLGVBQU8sU0FBUztBQUNoQixlQUFPLE9BQU8sS0FBSyxRQUFRO0FBQzNCLGVBQU8sUUFBUSxJQUFJO0FBQ25CLGFBQUssUUFBUSxPQUFPO0FBQ3BCLGNBQU0sU0FBUyxLQUFLLElBQUksR0FBRyxLQUFLLFVBQVUsQ0FBQztBQUMzQyxZQUFJLFNBQVMsS0FBSyxLQUFLLEtBQUsseUJBQXlCO0FBQ25ELGdCQUFNLElBQUksSUFBSTtBQUNkLGVBQUssS0FBSyxpQkFBaUIsR0FBRyxDQUFDO0FBQy9CLGVBQUssS0FBSyx3QkFBd0IsV0FBVyxJQUFJLFNBQVMsR0FBSTtBQUFBLFFBQ2hFLE9BQU87QUFDTCxlQUFLLEtBQUssUUFBUTtBQUFBLFFBQ3BCO0FBQ0EsZUFBTyxVQUFVLE1BQU07QUFDckIsY0FBSSxZQUFZLFdBQVcsUUFBUTtBQUNqQyx5QkFBYTtBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQ0EsZUFBTyxNQUFNO0FBQ2IscUJBQWEsRUFBQyxLQUFLLFFBQVEsS0FBSTtBQUFBLE1BQ2pDLENBQUM7QUFBQSxJQUNIO0FBRUEsYUFBUyxRQUFRLFVBQWtCLE9BQXVCLENBQUMsR0FBUztBQUNsRSxVQUFJLFNBQVU7QUFDZCxVQUFJLFlBQVksUUFBUSxZQUFZLGtCQUFrQixTQUFVO0FBQ2hFLGNBQVEsS0FBSyxVQUFVLENBQUM7QUFDeEIsWUFBTSxNQUFNLEVBQUU7QUFDZCxZQUFNLFdBQVcsY0FBYztBQUMvQixVQUFJLENBQUMsWUFBWSxTQUFTLFVBQVUsYUFBYTtBQUMvQyxxQkFBYSxFQUFDLEtBQUssVUFBVSxLQUFJO0FBQ2pDO0FBQUEsTUFDRjtBQUNBLGtCQUFZLFVBQVUsTUFBTSxHQUFHO0FBQUEsSUFDakM7QUFFQSxtQkFBZSxTQUF3QjtBQUNyQyxVQUFJLFNBQVU7QUFDZCxZQUFNLFdBQVcsY0FBYztBQUMvQixVQUFJLENBQUMsU0FBVTtBQUNmLFVBQUksU0FBUyxVQUFVLGFBQWE7QUFDbEMsWUFBSTtBQUNGLGdCQUFNLFNBQVMsT0FBTztBQUFBLFFBQ3hCLFFBQVE7QUFDTjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQ0EsVUFBSSxTQUFTLFVBQVUsV0FBVztBQUNoQyxjQUFNLE1BQU07QUFDWixZQUFJLGNBQWMsQ0FBQyxVQUFVO0FBQzNCLGdCQUFNLEVBQUMsS0FBSyxLQUFJLElBQUk7QUFDcEIsdUJBQWE7QUFDYixzQkFBWSxLQUFLLE1BQU0sYUFBYTtBQUFBLFFBQ3RDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFFQSxVQUFNLFFBQVEsSUFBSSxnQkFBZ0I7QUFDbEMsVUFBTSxNQUFPLFdBQWlDO0FBQzlDLFFBQUksS0FBSyxrQkFBa0I7QUFDekIsWUFBTSxZQUFZLE1BQU07QUFDdEIsYUFBSyxPQUFPO0FBQUEsTUFDZDtBQUNBLFVBQUksaUJBQWlCLGVBQWUsV0FBVyxFQUFDLFFBQVEsTUFBTSxPQUFNLENBQUM7QUFDckUsVUFBSSxpQkFBaUIsV0FBVyxXQUFXLEVBQUMsUUFBUSxNQUFNLE9BQU0sQ0FBQztBQUFBLElBQ25FO0FBRUEsV0FBTztBQUFBLE1BQ0wsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0E7QUFBQSxNQUNBLE1BQU0sS0FBSyxRQUFRO0FBQ2pCLFlBQUksU0FBVSxRQUFPLEVBQUMsUUFBUSxDQUFDLEdBQUcsUUFBUSxPQUFPLEtBQUssTUFBTSxFQUFDO0FBQzdELGNBQU0sU0FBbUIsQ0FBQztBQUMxQixjQUFNLFNBQW1CLENBQUM7QUFDMUIsY0FBTSxRQUFRO0FBQUEsVUFDWixPQUFPLFFBQVEsTUFBTSxFQUFFLElBQUksQ0FBQyxDQUFDLEtBQUssR0FBRyxNQUFNO0FBQ3pDLDJCQUFlLElBQUksR0FBRztBQUN0QixrQkFBTSxRQUFRLFlBQVk7QUFDeEIsb0JBQU0sUUFBUSxNQUFNLFdBQVcsR0FBRztBQUNsQyxrQkFBSSxDQUFDLFNBQVMsVUFBVTtBQUN0Qix1QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGNBQ0Y7QUFDQSxrQkFBSSxLQUFLO0FBQ1Asb0JBQUk7QUFDRix3QkFBTSxNQUFNLE1BQU0sSUFBSSxnQkFBZ0IsTUFBTSxNQUFNLENBQUMsQ0FBQztBQUNwRCxzQkFBSSxVQUFVO0FBQ1osMkJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxrQkFDRjtBQUNBLDBCQUFRLElBQUksS0FBSyxHQUFHO0FBQ3BCLHlCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsZ0JBQ0YsUUFBUTtBQUNOLHlCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsZ0JBQ0Y7QUFBQSxjQUNGO0FBQ0EsdUJBQVMsSUFBSSxLQUFLLEtBQUs7QUFDdkIscUJBQU8sS0FBSyxHQUFHO0FBQUEsWUFDakIsR0FBRztBQUNILGtCQUFNLFVBQVUsS0FBSyxRQUFRLE1BQU07QUFDakMsa0JBQUksYUFBYSxJQUFJLEdBQUcsTUFBTSxTQUFTO0FBQ3JDLDZCQUFhLE9BQU8sR0FBRztBQUFBLGNBQ3pCO0FBQUEsWUFDRixDQUFDO0FBQ0QseUJBQWEsSUFBSSxLQUFLLE9BQU87QUFDN0IsbUJBQU87QUFBQSxVQUNULENBQUM7QUFBQSxRQUNIO0FBQ0EsZUFBTyxFQUFDLFFBQVEsT0FBTTtBQUFBLE1BQ3hCO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBLFFBQVEsVUFBVSxPQUFPLENBQUMsR0FBRztBQUMzQixZQUFJLFlBQVksTUFBTztBQUN2QixjQUFNLFdBQVcsY0FBYztBQUMvQixZQUFJLENBQUMsWUFBWSxTQUFTLFVBQVUsZUFBZSxDQUFDLFFBQVM7QUFDN0QsY0FBTSxTQUFTLEtBQUssWUFBWTtBQUNoQyxjQUFNLElBQUksSUFBSTtBQUNkLGNBQU0sT0FBTyxVQUFVLElBQUksUUFBUTtBQUNuQyxZQUFJLFNBQVMsS0FBSyxTQUFTLFVBQWEsSUFBSSxPQUFPLE9BQVE7QUFDM0Qsa0JBQVUsSUFBSSxVQUFVLENBQUM7QUFFekIsYUFBSyxjQUFjLFFBQVEsRUFBRSxLQUFLLENBQUMsV0FBVztBQUM1QyxjQUFJLFlBQVksU0FBUyxDQUFDLFVBQVUsQ0FBQyxPQUFPLENBQUMsUUFBUztBQUN0RCxnQkFBTSxTQUFTLElBQUksbUJBQW1CO0FBQ3RDLGdCQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLGlCQUFPLFNBQVM7QUFDaEIsZ0JBQU0sV0FBVyxLQUFLLFFBQVE7QUFDOUIsZ0JBQU0sU0FBUyxLQUFLLFVBQVU7QUFDOUIsY0FBSSxPQUFPLGNBQWM7QUFDdkIsbUJBQU8sYUFBYSxRQUNsQixTQUFTLElBQ0wsS0FBSyxJQUFJLE1BQU0sWUFBWSxLQUFLLE9BQU8sSUFBSSxJQUFJLEtBQUssTUFBTSxJQUMxRDtBQUFBLFVBQ1I7QUFDQSxlQUFLLEtBQUssUUFBUSxRQUFRLEtBQUssVUFBVSxDQUFDO0FBQzFDLGlCQUFPLFFBQVEsSUFBSTtBQUNuQixlQUFLLFFBQVEsT0FBTztBQUNwQixpQkFBTyxNQUFNO0FBQUEsUUFDZixDQUFDO0FBQUEsTUFDSDtBQUFBLE1BQ0EsU0FBUyxNQUFNO0FBQ2IsNEJBQW9CO0FBQ3BCLGdCQUFRLFFBQVEsSUFBSTtBQUNwQixrQkFBVTtBQUNWLFlBQUksZUFBZ0IsZ0JBQWUsZ0JBQWdCLEtBQUs7QUFBQSxNQUMxRDtBQUFBLE1BQ0EsYUFBYTtBQUNYLDRCQUFvQjtBQUNwQixnQkFBUSxDQUFDO0FBQ1Qsa0JBQVU7QUFDVixZQUFJLGVBQWdCLGdCQUFlLGdCQUFnQixLQUFLO0FBQ3hELGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxTQUFTLE1BQU07QUFBQSxNQUNmLGFBQWEsUUFBUTtBQUNuQixvQkFBWSxRQUFRLE1BQU07QUFDMUIsa0JBQVU7QUFBQSxNQUNaO0FBQUEsTUFDQSxhQUFhLFFBQVE7QUFDbkIsb0JBQVksUUFBUSxNQUFNO0FBQzFCLGtCQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsVUFBVTtBQUNSLG1CQUFXO0FBQ1gsZ0JBQVE7QUFDUixjQUFNLE1BQU07QUFDWixjQUFNLFVBQVU7QUFDaEIsY0FBTTtBQUNOLHFCQUFhO0FBQ2Isa0JBQVU7QUFDVixrQkFBVTtBQUNWLGFBQUssU0FBUyxRQUFRLEVBQUUsTUFBTSxNQUFNO0FBQUEsUUFBQyxDQUFDO0FBQUEsTUFDeEM7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDemJPLE1BQU0sb0JBQU4sTUFBd0I7QUFBQSxJQUNyQjtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQSxXQUFXO0FBQUE7QUFBQSxJQUdYLE1BQU0sRUFBRSxNQUFNLElBQUksT0FBTyxJQUFJLEtBQUssSUFBSSxRQUFRLEdBQUc7QUFBQSxJQUNqRCxPQUFPO0FBQUEsSUFDUCxPQUFPO0FBQUEsSUFFZixZQUFZLFFBQTJCLFNBQW9DO0FBQ3pFLFdBQUssU0FBUztBQUNkLFlBQU0sTUFBTSxPQUFPLFdBQVcsSUFBSTtBQUNsQyxVQUFJLENBQUMsSUFBSyxPQUFNLElBQUksTUFBTSx1REFBdUQ7QUFDakYsV0FBSyxNQUFNO0FBQ1gsV0FBSyxVQUFVO0FBQ2YsV0FBSyxVQUFVO0FBQUEsSUFDakI7QUFBQSxJQUVRLFlBQWtCO0FBQ3hCLFlBQU0saUJBQWlCLENBQUMsTUFBb0I7QUFDMUMsY0FBTSxPQUFPLEtBQUssT0FBTyxzQkFBc0I7QUFDL0MsWUFBSSxLQUFLLFNBQVMsRUFBRztBQUNyQixjQUFNLE9BQU8sRUFBRSxVQUFVLEtBQUs7QUFDOUIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssUUFBUSxLQUFLLElBQUksT0FBTyxLQUFLLElBQUksS0FBSztBQUNyRSxjQUFNLE9BQU8sS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLElBQUksT0FBTyxLQUFLLElBQUksUUFBUSxLQUFLLENBQUM7QUFDcEUsYUFBSyxRQUFRLEtBQUssTUFBTSxPQUFPLEdBQUcsSUFBSSxDQUFDO0FBQUEsTUFDekM7QUFFQSxXQUFLLE9BQU8saUJBQWlCLGVBQWUsQ0FBQyxNQUFNO0FBQ2pELGFBQUssV0FBVztBQUNoQixhQUFLLE9BQU8sa0JBQWtCLEVBQUUsU0FBUztBQUN6Qyx1QkFBZSxDQUFDO0FBQUEsTUFDbEIsQ0FBQztBQUNELFdBQUssT0FBTyxpQkFBaUIsZUFBZSxDQUFDLE1BQU07QUFDakQsWUFBSSxLQUFLLFNBQVUsZ0JBQWUsQ0FBQztBQUFBLE1BQ3JDLENBQUM7QUFDRCxZQUFNLFVBQVUsTUFBTTtBQUNwQixhQUFLLFdBQVc7QUFBQSxNQUNsQjtBQUNBLFdBQUssT0FBTyxpQkFBaUIsYUFBYSxPQUFPO0FBQ2pELFdBQUssT0FBTyxpQkFBaUIsaUJBQWlCLE9BQU87QUFBQSxJQUN2RDtBQUFBLElBRVEsVUFBVSxHQUFXLFNBQWlCLE9BQXVCO0FBQ25FLFlBQU0sVUFBVSxLQUFLLElBQUksS0FBSyxNQUFNLEtBQUssSUFBSSxLQUFLLE1BQU0sQ0FBQyxDQUFDO0FBQzFELFlBQU0sU0FBUyxLQUFLLE1BQU0sS0FBSyxJQUFJO0FBQ25DLFlBQU0sU0FBUyxLQUFLLE1BQU0sS0FBSyxJQUFJO0FBQ25DLFlBQU0sUUFBUSxLQUFLLE1BQU0sT0FBTyxJQUFJLFdBQVcsU0FBUztBQUN4RCxhQUFPLFVBQVUsU0FBUyxJQUFJO0FBQUEsSUFDaEM7QUFBQSxJQUVPLE9BQU8sWUFBOEIsU0FBeUIsY0FBNEI7QUFDL0YsWUFBTSxNQUFNLEtBQUssSUFBSSxPQUFPLG9CQUFvQixHQUFHLENBQUM7QUFDcEQsWUFBTSxPQUFPLEtBQUssT0FBTyxlQUFlO0FBQ3hDLFlBQU0sT0FBTyxLQUFLLE9BQU8sZ0JBQWdCO0FBQ3pDLFlBQU0sVUFBVSxLQUFLLE1BQU0sT0FBTyxHQUFHO0FBQ3JDLFlBQU0sVUFBVSxLQUFLLE1BQU0sT0FBTyxHQUFHO0FBQ3JDLFVBQUksS0FBSyxPQUFPLFVBQVUsV0FBVyxLQUFLLE9BQU8sV0FBVyxTQUFTO0FBQ25FLGFBQUssT0FBTyxRQUFRO0FBQ3BCLGFBQUssT0FBTyxTQUFTO0FBQUEsTUFDdkI7QUFFQSxZQUFNLE1BQU0sS0FBSztBQUNqQixVQUFJLEtBQUs7QUFDVCxVQUFJLE1BQU0sS0FBSyxHQUFHO0FBQ2xCLFVBQUksVUFBVSxHQUFHLEdBQUcsTUFBTSxJQUFJO0FBRTlCLFlBQU0sRUFBRSxNQUFNLE9BQU8sS0FBSyxPQUFPLElBQUksS0FBSztBQUMxQyxZQUFNLFFBQVEsS0FBSyxJQUFJLElBQUksT0FBTyxPQUFPLEtBQUs7QUFDOUMsWUFBTSxRQUFRLEtBQUssSUFBSSxJQUFJLE9BQU8sTUFBTSxNQUFNO0FBRzlDLFlBQU0sTUFBTSxLQUFLLFVBQVUsR0FBSyxLQUFLLEtBQUs7QUFDMUMsWUFBTSxNQUFNLEtBQUssVUFBVSxLQUFLLEtBQUssS0FBSztBQUcxQyxVQUFJLFlBQVk7QUFDaEIsVUFBSSxTQUFTLE1BQU0sS0FBSyxPQUFPLE1BQU0sR0FBRztBQUd4QyxVQUFJLFlBQVk7QUFDaEIsVUFBSSxTQUFTLE1BQU0sS0FBSyxPQUFPLE1BQU0sR0FBRztBQUd4QyxVQUFJLFlBQVk7QUFDaEIsVUFBSSxTQUFTLE1BQU0sS0FBSyxPQUFPLE1BQU0sUUFBUSxHQUFHO0FBR2hELFVBQUksS0FBSztBQUNULFVBQUksWUFBWSxDQUFDLEdBQUcsQ0FBQyxDQUFDO0FBQ3RCLFVBQUksY0FBYztBQUNsQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxPQUFPLE1BQU0sR0FBRztBQUNwQixVQUFJLE9BQU8sT0FBTyxPQUFPLEdBQUc7QUFDNUIsVUFBSSxPQUFPLE1BQU0sR0FBRztBQUNwQixVQUFJLE9BQU8sT0FBTyxPQUFPLEdBQUc7QUFDNUIsVUFBSSxPQUFPO0FBQ1gsVUFBSSxRQUFRO0FBR1osaUJBQVcsT0FBTyxvQkFBb0I7QUFDcEMsY0FBTSxLQUFLLE9BQU8sSUFBSSxRQUFRO0FBQzlCLGNBQU0sS0FBSyxLQUFLLFVBQVUsSUFBSSxhQUFhLEtBQUssS0FBSztBQUNyRCxZQUFJLFlBQ0YsSUFBSSxjQUFjLE1BQ2QsOEJBQ0EsSUFBSSxjQUFjLElBQ2hCLDhCQUNBO0FBQ1IsWUFBSSxVQUFVO0FBQ2QsWUFBSSxJQUFJLElBQUksSUFBSSxLQUFLLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDbkMsWUFBSSxLQUFLO0FBQUEsTUFDWDtBQUdBLFVBQUksY0FBYztBQUNsQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxPQUFPLE1BQU0sR0FBRztBQUNwQixVQUFJLE9BQU8sTUFBTSxNQUFNLEtBQUs7QUFDNUIsVUFBSSxPQUFPLE9BQU8sT0FBTyxNQUFNLEtBQUs7QUFDcEMsVUFBSSxPQUFPO0FBRVgsVUFBSSxPQUFPO0FBQ1gsVUFBSSxZQUFZO0FBQ2hCLFVBQUksWUFBWTtBQUNoQixVQUFJLGVBQWU7QUFDbkIsaUJBQVcsU0FBUyxDQUFDLEdBQUcsS0FBSyxHQUFHLEdBQUcsQ0FBQyxHQUFHO0FBQ3JDLGNBQU0sS0FBSyxLQUFLLFVBQVUsT0FBTyxLQUFLLEtBQUs7QUFDM0MsWUFBSSxTQUFTLEdBQUcsS0FBSyxJQUFJLE9BQU8sR0FBRyxFQUFFO0FBQ3JDLFlBQUksY0FBYztBQUNsQixZQUFJLFVBQVU7QUFDZCxZQUFJLE9BQU8sTUFBTSxFQUFFO0FBQ25CLFlBQUksT0FBTyxPQUFPLE9BQU8sRUFBRTtBQUMzQixZQUFJLE9BQU87QUFBQSxNQUNiO0FBR0EsVUFBSSxlQUFlO0FBQ25CLGlCQUFXLFNBQVMsQ0FBQyxHQUFHLElBQUksR0FBRyxHQUFHO0FBQ2hDLGNBQU0sS0FBSyxPQUFRLFFBQVEsTUFBTztBQUNsQyxZQUFJLFlBQVksVUFBVSxJQUFJLFNBQVMsVUFBVSxNQUFNLFVBQVU7QUFDakUsWUFBSSxTQUFTLEdBQUcsS0FBSyxRQUFRLElBQUksTUFBTSxRQUFRLENBQUM7QUFBQSxNQUNsRDtBQUdBLFVBQUksT0FBTztBQUNYLFVBQUksWUFBWTtBQUNoQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxlQUFlO0FBQ25CLFVBQUksU0FBUyxpQkFBaUIsT0FBTyxRQUFRLElBQUksTUFBTSxPQUFPLEdBQUc7QUFHakUsVUFBSSxLQUFLO0FBQ1QsVUFBSSxPQUFPO0FBQ1gsVUFBSSxZQUFZO0FBQ2hCLFVBQUksWUFBWTtBQUNoQixVQUFJLGVBQWU7QUFDbkIsVUFBSSxTQUFTLFdBQU0sR0FBRyxDQUFDO0FBQ3ZCLFVBQUksUUFBUTtBQUdaLFVBQUksV0FBVyxTQUFTLEdBQUc7QUFDekIsWUFBSSxLQUFLO0FBQ1QsWUFBSSxjQUFjO0FBQ2xCLFlBQUksWUFBWTtBQUNoQixZQUFJLFlBQVksQ0FBQyxHQUFHLENBQUMsQ0FBQztBQUN0QixZQUFJLFVBQVU7QUFDZCxtQkFBVyxRQUFRLENBQUMsSUFBSSxRQUFRO0FBQzlCLGdCQUFNLEtBQUssT0FBUSxHQUFHLFVBQVUsTUFBTztBQUN2QyxnQkFBTSxLQUFLLEtBQUssVUFBVSxHQUFHLGFBQWEsS0FBSyxLQUFLO0FBQ3BELGNBQUksUUFBUSxFQUFHLEtBQUksT0FBTyxJQUFJLEVBQUU7QUFBQSxjQUMzQixLQUFJLE9BQU8sSUFBSSxFQUFFO0FBQUEsUUFDeEIsQ0FBQztBQUNELFlBQUksT0FBTztBQUNYLFlBQUksUUFBUTtBQUdaLGNBQU0sT0FBTyxJQUFJLHFCQUFxQixNQUFNLEtBQUssT0FBTyxPQUFPLE1BQU0sS0FBSztBQUMxRSxhQUFLLGFBQWEsR0FBRyxTQUFTO0FBQzlCLGFBQUssYUFBYSxNQUFNLFNBQVM7QUFDakMsYUFBSyxhQUFhLEdBQUcsU0FBUztBQUU5QixZQUFJLEtBQUs7QUFDVCxZQUFJLGNBQWM7QUFDbEIsWUFBSSxZQUFZO0FBQ2hCLFlBQUksVUFBVTtBQUNkLFlBQUksVUFBVTtBQUNkLFlBQUksVUFBVTtBQUNkLG1CQUFXLE1BQU0sWUFBWTtBQUMzQixjQUFJLEdBQUcsVUFBVSxRQUFRLFFBQVM7QUFDbEMsZ0JBQU0sS0FBSyxPQUFRLEdBQUcsVUFBVSxNQUFPO0FBQ3ZDLGdCQUFNLEtBQUssS0FBSyxVQUFVLEdBQUcsYUFBYSxLQUFLLEtBQUs7QUFDcEQsY0FBSSxDQUFDLFNBQVM7QUFDWixnQkFBSSxPQUFPLElBQUksRUFBRTtBQUNqQixzQkFBVTtBQUFBLFVBQ1osT0FBTztBQUNMLGdCQUFJLE9BQU8sSUFBSSxFQUFFO0FBQUEsVUFDbkI7QUFBQSxRQUNGO0FBQ0EsY0FBTUMsUUFBTyxPQUFRLFFBQVEsVUFBVSxNQUFPO0FBQzlDLGNBQU1DLFFBQU8sS0FBSyxVQUFVLFFBQVEsYUFBYSxLQUFLLEtBQUs7QUFDM0QsWUFBSSxDQUFDLFFBQVMsS0FBSSxPQUFPRCxPQUFNQyxLQUFJO0FBQUEsWUFDOUIsS0FBSSxPQUFPRCxPQUFNQyxLQUFJO0FBQzFCLFlBQUksT0FBTztBQUNYLFlBQUksUUFBUTtBQUFBLE1BQ2Q7QUFHQSxZQUFNLE9BQU8sT0FBUSxRQUFRLFVBQVUsTUFBTztBQUM5QyxZQUFNLE9BQU8sS0FBSyxVQUFVLFFBQVEsYUFBYSxLQUFLLEtBQUs7QUFDM0QsWUFBTSxRQUFRLElBQUksS0FBSyxJQUFJLGVBQWUsR0FBRyxJQUFJO0FBRWpELFVBQUksWUFBWTtBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJLElBQUksTUFBTSxNQUFNLE9BQU8sR0FBRyxLQUFLLEtBQUssQ0FBQztBQUN6QyxVQUFJLEtBQUs7QUFFVCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJLElBQUksTUFBTSxNQUFNLEtBQUssR0FBRyxLQUFLLEtBQUssQ0FBQztBQUN2QyxVQUFJLEtBQUs7QUFDVCxVQUFJLE9BQU87QUFFWCxVQUFJLFFBQVE7QUFBQSxJQUNkO0FBQUEsRUFDRjs7O0FDN05BLE1BQU0sV0FBVztBQUVqQixNQUFNLGVBQXlCO0FBQUEsSUFDN0IsZUFBZTtBQUFBLElBQ2YsZ0JBQWdCO0FBQUEsSUFDaEIsb0JBQW9CLENBQUM7QUFBQSxJQUNyQixpQkFBaUIsQ0FBQztBQUFBLElBQ2xCLG1CQUFtQjtBQUFBLEVBQ3JCO0FBRU8sTUFBTSxnQkFBTixNQUFvQjtBQUFBLElBQ2pCO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUVELFNBQTJDO0FBQUEsSUFDM0MsT0FBaUIsZ0JBQWdCLFlBQVk7QUFBQSxJQUU1QyxnQkFBZ0I7QUFBQSxJQUNoQixrQkFBa0I7QUFBQSxJQUNsQixZQUFZO0FBQUEsSUFDWixhQUFhO0FBQUEsSUFDYixjQUFjO0FBQUEsSUFDZCxnQkFBZ0I7QUFBQSxJQUNoQjtBQUFBO0FBQUEsSUFHQSxlQUFlLFNBQVMsZUFBZSxlQUFlO0FBQUEsSUFDdEQsV0FBVyxTQUFTLGVBQWUsZ0JBQWdCO0FBQUEsSUFDbkQsVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUFBLElBQzVDLGNBQWMsU0FBUyxlQUFlLGNBQWM7QUFBQSxJQUNwRCxVQUFVLFNBQVMsZUFBZSxVQUFVO0FBQUEsSUFDNUMsYUFBYSxTQUFTLGVBQWUsYUFBYTtBQUFBLElBQ2xELGdCQUFnQixTQUFTLGVBQWUsaUJBQWlCO0FBQUEsSUFDekQsVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUFBLElBQzVDLGlCQUFpQixTQUFTLGVBQWUsa0JBQWtCO0FBQUEsSUFDM0QsYUFBYSxTQUFTLGVBQWUsYUFBYTtBQUFBLElBRWxELGdCQUFnQixTQUFTLGVBQWUsaUJBQWlCO0FBQUEsSUFDekQsY0FBYyxTQUFTLGVBQWUsZUFBZTtBQUFBLElBQ3JELGFBQWEsU0FBUyxlQUFlLGFBQWE7QUFBQSxJQUNsRCxvQkFBb0IsU0FBUyxlQUFlLHFCQUFxQjtBQUFBLElBQ2pFLFlBQVksU0FBUyxlQUFlLFlBQVk7QUFBQSxJQUNoRCxVQUFVLFNBQVMsZUFBZSxVQUFVO0FBQUEsSUFDNUMsU0FBUyxTQUFTLGVBQWUsU0FBUztBQUFBLElBRTFDLFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFBQSxJQUM5QyxRQUFRLFNBQVMsZUFBZSxRQUFRO0FBQUEsSUFDeEMsYUFBYSxTQUFTLGVBQWUsYUFBYTtBQUFBLElBQ2xELFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUM1QyxhQUFhLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFDbEQsVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUFBLElBQzVDLGVBQWUsU0FBUyxlQUFlLGdCQUFnQjtBQUFBLElBQ3ZELFlBQVksU0FBUyxlQUFlLFlBQVk7QUFBQSxJQUNoRCxhQUFhLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFDbEQsYUFBYSxTQUFTLGVBQWUsYUFBYTtBQUFBLElBRWxELGlCQUFpQixTQUFTLGVBQWUsaUJBQWlCO0FBQUEsSUFDMUQsYUFBYSxTQUFTLGVBQWUsY0FBYztBQUFBLElBQ25ELFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUM1QyxhQUFhLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDbkQsYUFBYSxTQUFTLGVBQWUsY0FBYztBQUFBLElBRW5ELGVBQWUsU0FBUyxlQUFlLGVBQWU7QUFBQSxJQUN0RCxtQkFBbUIsU0FBUyxlQUFlLG9CQUFvQjtBQUFBLElBRXZFLFlBQVksT0FBb0I7QUFDOUIsV0FBSyxRQUFRO0FBQ2IsV0FBSyxRQUFRLFlBQVk7QUFBQSxRQUN2QixXQUFXO0FBQUEsUUFDWCxXQUFXO0FBQUEsUUFDWCxnQkFBZ0I7QUFBQSxRQUNoQixvQkFBb0I7QUFBQSxNQUN0QixDQUFDO0FBRUQsWUFBTSxjQUFjLFNBQVMsZUFBZSxxQkFBcUI7QUFDakUsV0FBSyxRQUFRLElBQUksa0JBQWtCLGFBQWEsQ0FBQyxZQUFZO0FBQzNELGFBQUssTUFBTSxVQUFVLEVBQUUsU0FBUyxTQUFTLE1BQU0sQ0FBQztBQUNoRCxhQUFLLGlCQUFpQjtBQUFBLE1BQ3hCLENBQUM7QUFFRCxXQUFLLG1CQUFtQjtBQUN4QixXQUFLLGNBQWM7QUFDbkIsV0FBSyxnQkFBZ0I7QUFDckIsV0FBSyxZQUFZO0FBQ2pCLFdBQUssZUFBZTtBQUFBLElBQ3RCO0FBQUEsSUFFQSxNQUFjLGNBQTZCO0FBQ3pDLFVBQUk7QUFDRixjQUFNLFNBQVMsTUFBTSxVQUE2QixVQUFVLFlBQVk7QUFDeEUsWUFBSSxVQUFVLE9BQU8sV0FBVyxVQUFVO0FBQ3hDLGVBQUssT0FBTztBQUFBLFlBQ1YsR0FBRyxnQkFBZ0IsWUFBWTtBQUFBLFlBQy9CLEdBQUc7QUFBQSxZQUNILGdCQUFnQixPQUFPLFNBQVMsT0FBTyxjQUFjLElBQUksT0FBTyxpQkFBa0I7QUFBQSxZQUNsRixvQkFBb0IsTUFBTSxRQUFRLE9BQU8sa0JBQWtCLElBQUksT0FBTyxxQkFBcUIsQ0FBQztBQUFBLFlBQzVGLGlCQUFpQixNQUFNLFFBQVEsT0FBTyxlQUFlLElBQUksT0FBTyxrQkFBa0IsQ0FBQztBQUFBLFlBQ25GLG1CQUFtQixRQUFRLE9BQU8saUJBQWlCO0FBQUEsVUFDckQ7QUFBQSxRQUNGO0FBQUEsTUFDRixRQUFRO0FBQ04sYUFBSyxPQUFPLGdCQUFnQixZQUFZO0FBQUEsTUFDMUM7QUFFQSxXQUFLLE1BQU0sb0JBQW9CLEtBQUssS0FBSyxlQUFlO0FBQ3hELFdBQUssc0JBQXNCO0FBQzNCLFdBQUssb0JBQW9CO0FBRXpCLFdBQUssZUFBZSxpQkFBaUIsT0FBTyxFQUFFLENBQUMsUUFBUSxHQUFHLEtBQUssS0FBSyxJQUFJO0FBQUEsUUFDdEUsWUFBWTtBQUFBLE1BQ2QsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLGNBQW9CO0FBQzFCLGdCQUFVLFVBQVUsS0FBSyxJQUFJLEVBQUUsTUFBTSxNQUFNO0FBQUEsTUFBQyxDQUFDO0FBQUEsSUFDL0M7QUFBQSxJQUVBLE1BQWMsc0JBQXFDO0FBQ2pELFVBQUksQ0FBQyxLQUFLLGVBQWU7QUFDdkIsYUFBSyxnQkFBZ0I7QUFDckIsY0FBTSxLQUFLLE1BQU0sT0FBTztBQUFBLE1BQzFCO0FBQ0EsVUFBSSxDQUFDLEtBQUssYUFBYTtBQUNyQixhQUFLLGNBQWM7QUFDbkIsY0FBTSxLQUFLLE1BQU0sS0FBSztBQUFBLFVBQ3BCLEtBQUs7QUFBQSxVQUNMLFdBQVc7QUFBQSxVQUNYLGVBQWU7QUFBQSxVQUNmLFVBQVU7QUFBQSxVQUNWLFlBQVk7QUFBQSxVQUNaLFdBQVc7QUFBQSxVQUNYLFdBQVc7QUFBQSxRQUNiLENBQUM7QUFBQSxNQUNIO0FBQ0EsV0FBSyxNQUFNLFFBQVEsT0FBTyxFQUFFLE1BQU0sTUFBTSxRQUFRLE1BQU0sUUFBUSxJQUFJLENBQUM7QUFBQSxJQUNyRTtBQUFBLElBRVEsWUFBa0I7QUFDeEIsVUFBSSxLQUFLLFlBQWEsTUFBSyxNQUFNLFFBQVEsWUFBWSxFQUFFLFFBQVEsTUFBTSxRQUFRLEtBQUssQ0FBQztBQUFBLElBQ3JGO0FBQUEsSUFFUSxxQkFBMkI7QUFDakMsV0FBSyxZQUFZLFlBQVk7QUFDN0IsaUJBQVcsVUFBVSxlQUFlO0FBQ2xDLGNBQU0sTUFBTSxTQUFTLGNBQWMsUUFBUTtBQUMzQyxZQUFJLE9BQU87QUFDWCxZQUFJLFlBQVksV0FBVyxPQUFPLE9BQU8sS0FBSyxNQUFNLE9BQU8sV0FBVyxZQUFZLEVBQUU7QUFDcEYsWUFBSSxjQUFjLEdBQUcsT0FBTyxJQUFJO0FBQ2hDLFlBQUksUUFBUSxHQUFHLE9BQU8sSUFBSSxLQUFLLE9BQU8sUUFBUTtBQUM5QyxZQUFJLFFBQVEsV0FBVyxPQUFPO0FBQzlCLFlBQUksaUJBQWlCLFNBQVMsTUFBTTtBQUNsQyxlQUFLLFVBQVU7QUFDZixlQUFLLE1BQU0sVUFBVSxFQUFFLFVBQVUsT0FBTyxJQUFJLFNBQVMsR0FBRyxTQUFTLE1BQU0sQ0FBQztBQUN4RSxlQUFLLG1CQUFtQjtBQUN4QixlQUFLLGlCQUFpQjtBQUFBLFFBQ3hCLENBQUM7QUFDRCxhQUFLLFlBQVksWUFBWSxHQUFHO0FBQUEsTUFDbEM7QUFBQSxJQUNGO0FBQUEsSUFFUSxxQkFBMkI7QUFDakMsWUFBTSxPQUFPLEtBQUssWUFBWSxpQkFBb0MsV0FBVztBQUM3RSxXQUFLLFFBQVEsQ0FBQyxNQUFNO0FBQ2xCLFVBQUUsVUFBVSxPQUFPLFVBQVUsRUFBRSxRQUFRLGFBQWEsS0FBSyxNQUFNLE9BQU8sUUFBUTtBQUFBLE1BQ2hGLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTyxZQUFrQjtBQUN2QixVQUFJLEtBQUssV0FBVyxVQUFXO0FBQy9CLFdBQUssU0FBUztBQUNkLFdBQUssYUFBYSxVQUFVLElBQUksUUFBUTtBQUN4QyxXQUFLLFFBQVEsVUFBVSxPQUFPLFFBQVE7QUFFdEMsV0FBSyxvQkFBb0IsRUFBRSxLQUFLLE1BQU07QUFDcEMsYUFBSyxVQUFVO0FBQUEsTUFDakIsQ0FBQztBQUdELFVBQUksQ0FBQyxLQUFLLEtBQUssbUJBQW1CO0FBQ2hDLGFBQUssZ0JBQWdCO0FBQ3JCLGFBQUssaUJBQWlCLENBQUM7QUFBQSxNQUN6QixPQUFPO0FBQ0wsYUFBSyxjQUFjLGNBQWMsS0FBSztBQUFBLE1BQ3hDO0FBRUEsV0FBSyxvQkFBb0IsS0FBSyxNQUFNLFFBQVE7QUFBQSxJQUM5QztBQUFBLElBRVEsZ0JBQXNCO0FBRTVCLFdBQUssU0FBUyxpQkFBaUIsU0FBUyxNQUFNLEtBQUssVUFBVSxDQUFDO0FBQzlELFdBQUssYUFBYSxpQkFBaUIsU0FBUyxDQUFDLE1BQU07QUFDakQsWUFBSSxFQUFFLFdBQVcsS0FBSyxhQUFjLE1BQUssVUFBVTtBQUFBLE1BQ3JELENBQUM7QUFFRCxXQUFLLFNBQVMsaUJBQWlCLFNBQVMsTUFBTTtBQUM1QyxjQUFNLEtBQUssV0FBVyxLQUFLLFNBQVMsS0FBSztBQUN6QyxhQUFLLE1BQU0sVUFBVSxFQUFFLFVBQVUsR0FBRyxDQUFDO0FBQ3JDLGFBQUssTUFBTSxjQUFjLEdBQUcsR0FBRyxRQUFRLENBQUMsQ0FBQztBQUN6QyxZQUFJLE1BQU0sR0FBSztBQUNiLGVBQUssY0FBYyxvQkFBb0IsSUFBSTtBQUFBLFFBQzdDO0FBQ0EsWUFBSSxLQUFLLG1CQUFtQixLQUFLLGtCQUFrQixHQUFHO0FBQ3BELGVBQUssaUJBQWlCLENBQUM7QUFBQSxRQUN6QjtBQUFBLE1BQ0YsQ0FBQztBQUVELFdBQUssV0FBVyxpQkFBaUIsU0FBUyxNQUFNO0FBQzlDLGNBQU0sTUFBTSxXQUFXLEtBQUssV0FBVyxLQUFLO0FBQzVDLGFBQUssTUFBTSxVQUFVLEVBQUUsYUFBYSxNQUFNLElBQUksQ0FBQztBQUMvQyxhQUFLLFFBQVEsY0FBYyxHQUFHLEtBQUssTUFBTSxHQUFHLENBQUM7QUFDN0MsYUFBSyxjQUFjLHNCQUFzQixJQUFJO0FBQUEsTUFDL0MsQ0FBQztBQUVELFdBQUssV0FBVyxpQkFBaUIsU0FBUyxNQUFNO0FBQzlDLGNBQU0sSUFBSSxXQUFXLEtBQUssV0FBVyxLQUFLO0FBQzFDLGFBQUssTUFBTSxVQUFVLEVBQUUsU0FBUyxHQUFHLFNBQVMsTUFBTSxDQUFDO0FBQ25ELGFBQUssaUJBQWlCO0FBQUEsTUFDeEIsQ0FBQztBQUVELFdBQUssYUFBYSxpQkFBaUIsU0FBUyxNQUFNO0FBQ2hELGFBQUssVUFBVTtBQUNmLGNBQU0sV0FBVyxDQUFDLEtBQUssTUFBTSxPQUFPO0FBQ3BDLFlBQUksWUFBWSxLQUFLLE1BQU0sT0FBTyxXQUFXLE1BQU07QUFDakQsZUFBSyxNQUFNLFVBQVUsRUFBRSxTQUFTLEdBQUcsU0FBUyxLQUFLLENBQUM7QUFBQSxRQUNwRCxPQUFPO0FBQ0wsZUFBSyxNQUFNLFVBQVUsRUFBRSxTQUFTLFNBQVMsQ0FBQztBQUFBLFFBQzVDO0FBQ0EsYUFBSyxpQkFBaUI7QUFDdEIsWUFBSSxVQUFVO0FBQ1osZUFBSyxjQUFjLG9CQUFvQixLQUFLO0FBQzVDLGNBQUksS0FBSyxtQkFBbUIsS0FBSyxrQkFBa0IsR0FBRztBQUNwRCxpQkFBSyxpQkFBaUIsQ0FBQztBQUFBLFVBQ3pCO0FBQUEsUUFDRjtBQUFBLE1BQ0YsQ0FBQztBQUVELFdBQUssVUFBVSxpQkFBaUIsU0FBUyxNQUFNO0FBQzdDLGFBQUssVUFBVTtBQUNmLGFBQUssTUFBTSxVQUFVLEVBQUUsU0FBUyxHQUFHLFNBQVMsTUFBTSxDQUFDO0FBQ25ELGFBQUssaUJBQWlCO0FBQUEsTUFDeEIsQ0FBQztBQUVELFdBQUssV0FBVyxpQkFBaUIsU0FBUyxNQUFNO0FBQzlDLGFBQUssVUFBVTtBQUNmLGFBQUssbUJBQW1CO0FBQUEsTUFDMUIsQ0FBQztBQUVELFdBQUssUUFBUSxpQkFBaUIsU0FBUyxNQUFNO0FBQzNDLGFBQUssTUFBTSxXQUFXO0FBQ3RCLGFBQUssZUFBZTtBQUFBLE1BQ3RCLENBQUM7QUFFRCxXQUFLLGNBQWMsaUJBQWlCLFNBQVMsTUFBTTtBQUNqRCxhQUFLLFVBQVU7QUFDZixhQUFLLG9CQUFvQjtBQUFBLE1BQzNCLENBQUM7QUFFRCxXQUFLLGVBQWUsaUJBQWlCLFNBQVMsTUFBTTtBQUNsRCxhQUFLLFVBQVU7QUFDZixhQUFLLFdBQVcsVUFBVSxPQUFPLGtCQUFrQjtBQUFBLE1BQ3JELENBQUM7QUFFRCxXQUFLLFdBQVcsaUJBQWlCLFNBQVMsTUFBTTtBQUM5QyxhQUFLLFVBQVU7QUFDZixZQUFJLEtBQUssZ0JBQWdCLGVBQWUsU0FBUyxHQUFHO0FBQ2xELGVBQUssaUJBQWlCLEtBQUssZ0JBQWdCLENBQUM7QUFBQSxRQUM5QyxPQUFPO0FBQ0wsZUFBSyxlQUFlO0FBQUEsUUFDdEI7QUFBQSxNQUNGLENBQUM7QUFFRCxXQUFLLFdBQVcsaUJBQWlCLFNBQVMsTUFBTTtBQUM5QyxhQUFLLFVBQVU7QUFDZixhQUFLLGVBQWU7QUFBQSxNQUN0QixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRU8sbUJBQW1CLE9BQXVCO0FBQy9DLFlBQU0sT0FBTyxVQUFVLFNBQVksUUFBUSxDQUFDLEtBQUssTUFBTTtBQUN2RCxXQUFLLE1BQU0sc0JBQXNCLElBQUk7QUFDckMsV0FBSyxXQUFXLFVBQVUsT0FBTyxVQUFVLElBQUk7QUFDL0MsV0FBSyxXQUFXLGNBQWMsT0FBTyxjQUFjO0FBQ25ELFdBQUssV0FBVyxVQUFVLE9BQU8sVUFBVSxDQUFDLElBQUk7QUFFaEQsVUFBSSxNQUFNO0FBQ1IsYUFBSyxjQUFjLGdCQUFnQixJQUFJO0FBQ3ZDLFlBQUksS0FBSyxtQkFBbUIsS0FBSyxrQkFBa0IsR0FBRztBQUNwRCxlQUFLLGVBQWU7QUFBQSxRQUN0QjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxrQkFBd0I7QUFDOUIsV0FBSyxNQUFNLElBQUksR0FBRyxvQkFBb0IsQ0FBQyxNQUFzQixhQUF5QjtBQUNwRixhQUFLLG9CQUFvQixJQUFJO0FBQzdCLFlBQUksS0FBSyxXQUFXLGFBQWEsQ0FBQyxLQUFLLGlCQUFpQjtBQUN0RCxjQUFJLEtBQUssU0FBUyxtQkFBbUIsYUFBYSxpQkFBaUI7QUFDakUsaUJBQUssY0FBYyxpQkFBaUIsSUFBSTtBQUFBLFVBQzFDLFdBQVcsS0FBSyxTQUFTLGlCQUFpQixhQUFhLGVBQWU7QUFDcEUsaUJBQUssY0FBYyxvQkFBb0IsSUFBSTtBQUFBLFVBQzdDO0FBQUEsUUFDRjtBQUFBLE1BQ0YsQ0FBQztBQUVELFdBQUssTUFBTSxJQUFJLEdBQUcscUJBQXFCLE1BQU07QUFDM0MsYUFBSyxpQkFBaUI7QUFBQSxNQUN4QixDQUFDO0FBRUQsV0FBSyxNQUFNLElBQUksR0FBRyxpQkFBaUIsTUFBTTtBQUN2QyxZQUFJLEtBQUssWUFBYSxNQUFLLE1BQU0sUUFBUSxpQkFBaUIsRUFBRSxRQUFRLEtBQUssUUFBUSxLQUFLLENBQUM7QUFDdkYsWUFBSSxLQUFLLFdBQVcsV0FBVztBQUM3QixlQUFLLGNBQWMsY0FBYyxDQUFDLEtBQUssZUFBZTtBQUFBLFFBQ3hEO0FBQUEsTUFDRixDQUFDO0FBRUQsV0FBSyxNQUFNLElBQUksR0FBRyxhQUFhLE1BQU07QUFDbkMsWUFBSSxLQUFLLFlBQWEsTUFBSyxNQUFNLFFBQVEsYUFBYSxFQUFFLFFBQVEsTUFBTSxRQUFRLEtBQUssQ0FBQztBQUFBLE1BQ3RGLENBQUM7QUFFRCxXQUFLLE1BQU0sSUFBSSxHQUFHLGFBQWEsTUFBTTtBQUNuQyxZQUFJLEtBQUssWUFBYSxNQUFLLE1BQU0sUUFBUSxhQUFhLEVBQUUsUUFBUSxNQUFNLFFBQVEsS0FBSyxDQUFDO0FBQUEsTUFDdEYsQ0FBQztBQUVELFdBQUssTUFBTSxJQUFJLEdBQUcsbUJBQW1CLENBQUMsV0FBc0I7QUFDMUQsY0FBTSxPQUFPLGtCQUFrQixLQUFLLENBQUMsTUFBTSxFQUFFLE9BQU8sTUFBTTtBQUMxRCxZQUFJLENBQUMsS0FBTTtBQUNYLFlBQUksS0FBSyxZQUFhLE1BQUssTUFBTSxRQUFRLGNBQWMsRUFBRSxRQUFRLEtBQUssQ0FBQztBQUV2RSxZQUFJLENBQUMsS0FBSyxLQUFLLGdCQUFnQixTQUFTLE1BQU0sR0FBRztBQUMvQyxlQUFLLEtBQUssZ0JBQWdCLEtBQUssTUFBTTtBQUNyQyxlQUFLLEtBQUssa0JBQWtCLEtBQUs7QUFDakMsZUFBSyxZQUFZO0FBQUEsUUFDbkI7QUFDQSxhQUFLLHNCQUFzQjtBQUMzQixhQUFLLG9CQUFvQjtBQUV6QixhQUFLLDJCQUEyQixLQUFLLE1BQU0sS0FBSyxRQUFRLEtBQUssY0FBYyxLQUFLLE1BQU0sS0FBSyxRQUFRO0FBQUEsTUFDckcsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLGlCQUFpQixPQUFxQjtBQUM1QyxXQUFLLGdCQUFnQjtBQUNyQixXQUFLLGtCQUFrQjtBQUN2QixZQUFNLE9BQU8sZUFBZSxLQUFLO0FBQ2pDLFdBQUssV0FBVyxjQUFjLFlBQVksS0FBSyxVQUFVLE9BQU8sZUFBZSxNQUFNLFNBQU0sS0FBSyxLQUFLO0FBQ3JHLFdBQUssUUFBUSxjQUFjLEtBQUs7QUFDaEMsV0FBSyxXQUFXLGNBQWMsVUFBVSxlQUFlLFNBQVMsSUFBSSxtQkFBYztBQUNsRixXQUFLLGVBQWUsVUFBVSxPQUFPLFFBQVE7QUFBQSxJQUMvQztBQUFBLElBRVEsaUJBQXVCO0FBQzdCLFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssZUFBZSxVQUFVLElBQUksUUFBUTtBQUMxQyxXQUFLLEtBQUssb0JBQW9CO0FBQzlCLFdBQUssY0FBYyxjQUFjLEtBQUs7QUFDdEMsV0FBSyxZQUFZO0FBQUEsSUFDbkI7QUFBQSxJQUVRLGNBQWMsSUFBZSxXQUEwQjtBQUM3RCxZQUFNLFFBQVEsQ0FBQyxLQUFLLEtBQUssbUJBQW1CLFNBQVMsRUFBRTtBQUN2RCxVQUFJLE9BQU87QUFDVCxhQUFLLEtBQUssbUJBQW1CLEtBQUssRUFBRTtBQUNwQyxhQUFLLEtBQUssa0JBQWtCO0FBQzVCLGFBQUssWUFBWTtBQUNqQixhQUFLLHNCQUFzQjtBQUMzQixZQUFJLGFBQWEsQ0FBQyxLQUFLLFdBQVc7QUFDaEMsY0FBSSxLQUFLLFlBQWEsTUFBSyxNQUFNLFFBQVEsYUFBYSxFQUFFLFFBQVEsS0FBSyxDQUFDO0FBQ3RFLGVBQUssaUJBQWlCLEVBQUU7QUFBQSxRQUMxQjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxpQkFBaUIsSUFBcUI7QUFDNUMsWUFBTSxJQUFJLGlCQUFpQixFQUFFO0FBQzdCLFVBQUksQ0FBQyxFQUFHO0FBQ1IsV0FBSyxZQUFZO0FBQ2pCLFdBQUssaUJBQWlCLFlBQVk7QUFBQSxpQ0FDTCxFQUFFLEtBQUs7QUFBQSxnQ0FDUixFQUFFLEtBQUs7QUFBQSw4QkFDVCxFQUFFLFdBQVc7QUFBQSx5RUFDOEIsRUFBRSxlQUFlO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFLdEYsV0FBSyxhQUFhLFVBQVUsT0FBTyxRQUFRO0FBQzNDLGVBQVMsZUFBZSxpQkFBaUIsR0FBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQzFFLGFBQUssVUFBVTtBQUNmLGFBQUssV0FBVztBQUFBLE1BQ2xCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSwyQkFDTixNQUNBLFFBQ0EsWUFDQSxNQUNBLElBQ007QUFDTixXQUFLLFlBQVk7QUFDakIsV0FBSyxpQkFBaUIsWUFBWTtBQUFBLHlEQUNnQixVQUFVO0FBQUEsZ0NBQ2hDLE1BQU0sV0FBTSxJQUFJO0FBQUEsOEJBQ2xCLElBQUk7QUFBQSxpRUFDK0IsRUFBRTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBSy9ELFdBQUssYUFBYSxVQUFVLE9BQU8sUUFBUTtBQUMzQyxlQUFTLGVBQWUsaUJBQWlCLEdBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUMxRSxhQUFLLFVBQVU7QUFDZixhQUFLLFdBQVc7QUFBQSxNQUNsQixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsc0JBQTRCO0FBQ2xDLFdBQUssWUFBWTtBQUNqQixZQUFNLFNBQVMsT0FBTyxLQUFLLGdCQUFnQjtBQUMzQyxZQUFNLFlBQVksT0FDZixJQUFJLENBQUMsT0FBTztBQUNYLGNBQU0sSUFBSSxpQkFBaUIsRUFBRTtBQUM3QixjQUFNLFdBQVcsS0FBSyxLQUFLLG1CQUFtQixTQUFTLEVBQUU7QUFDekQsZUFBTztBQUFBLGtDQUNtQixXQUFXLEtBQUssU0FBUztBQUFBLGtCQUN6QyxXQUFXLFlBQU8sWUFBSyxHQUFHLEVBQUUsS0FBSztBQUFBLGlCQUNsQyxXQUFXLEdBQUcsRUFBRSxXQUFXLElBQUksRUFBRSxlQUFlLEtBQUsscUdBQXFHO0FBQUE7QUFBQTtBQUFBLE1BR3JLLENBQUMsRUFDQSxLQUFLLEVBQUU7QUFFVixXQUFLLGlCQUFpQixZQUFZO0FBQUE7QUFBQSxrREFFWSxLQUFLLEtBQUssbUJBQW1CLE1BQU0sSUFBSSxPQUFPLE1BQU07QUFBQSxnQ0FDdEUsU0FBUztBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFNckMsV0FBSyxhQUFhLFVBQVUsT0FBTyxRQUFRO0FBRTNDLGVBQVMsZUFBZSxpQkFBaUIsR0FBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQzFFLGFBQUssVUFBVTtBQUNmLGFBQUssV0FBVztBQUFBLE1BQ2xCLENBQUM7QUFDRCxlQUFTLGVBQWUsaUJBQWlCLEdBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUMxRSxhQUFLLFVBQVU7QUFDZixhQUFLLFdBQVc7QUFDaEIsYUFBSyxpQkFBaUIsQ0FBQztBQUFBLE1BQ3pCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxhQUFtQjtBQUN6QixXQUFLLFlBQVk7QUFDakIsV0FBSyxhQUFhLFVBQVUsSUFBSSxRQUFRO0FBQUEsSUFDMUM7QUFBQSxJQUVRLG1CQUF5QjtBQUMvQixXQUFLLGFBQWEsY0FBYyxLQUFLLE1BQU0sT0FBTyxVQUFVLHVCQUFhO0FBQUEsSUFDM0U7QUFBQSxJQUVRLGlCQUF1QjtBQUM3QixXQUFLLFFBQVEsY0FBYyxLQUFLLE1BQU0sUUFBUSxJQUFJLFVBQVU7QUFBQSxJQUM5RDtBQUFBLElBRVEsd0JBQThCO0FBQ3BDLFdBQUssUUFBUSxjQUFjLFVBQUssS0FBSyxLQUFLLGNBQWM7QUFDeEQsV0FBSyxXQUFXLGNBQWMsR0FBRyxLQUFLLEtBQUssbUJBQW1CLE1BQU07QUFBQSxJQUN0RTtBQUFBLElBRVEsc0JBQTRCO0FBQ2xDLFlBQU0sUUFBUSxLQUFLLFdBQVcsaUJBQThCLFlBQVk7QUFDeEUsWUFBTSxRQUFRLENBQUMsU0FBUztBQUN0QixjQUFNLEtBQUssS0FBSyxRQUFRO0FBQ3hCLGNBQU0sUUFBUSxLQUFLLEtBQUssZ0JBQWdCLFNBQVMsRUFBRTtBQUNuRCxhQUFLLFVBQVUsT0FBTyxTQUFTLEtBQUs7QUFBQSxNQUN0QyxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRU8sb0JBQW9CLE1BQTRCO0FBQ3JELFlBQU0sU0FBUyxjQUFjLEtBQUssTUFBTSxPQUFPLFFBQVE7QUFDdkQsV0FBSyxjQUFjLGNBQWMsR0FBRyxPQUFPLElBQUksU0FBTSxPQUFPLFFBQVE7QUFDcEUsV0FBSyxZQUFZLGNBQWMsS0FBSztBQUNwQyxXQUFLLFlBQVksWUFBWSxrQkFBa0IsS0FBSyxJQUFJO0FBRXhELFdBQUssV0FBVyxjQUFjLEtBQUssY0FBYyxJQUFJLEtBQUssWUFBWSxRQUFRLENBQUMsSUFBSSxLQUFLLFlBQVksUUFBUSxDQUFDO0FBQzdHLFdBQUssa0JBQWtCLGNBQWMsS0FBSztBQUMxQyxXQUFLLFVBQVUsY0FBYyxHQUFHLEtBQUssWUFBWSxRQUFRLENBQUMsQ0FBQztBQUMzRCxXQUFLLFFBQVEsY0FBYyxHQUFHLEtBQUssUUFBUSxRQUFRLENBQUMsQ0FBQztBQUNyRCxXQUFLLE9BQU8sY0FBYyxHQUFHLEtBQUssTUFBTSxLQUFLLG1CQUFtQixHQUFHLENBQUM7QUFFcEUsV0FBSyxTQUFTLFFBQVEsT0FBTyxLQUFLLE1BQU0sT0FBTyxRQUFRO0FBQ3ZELFdBQUssTUFBTSxjQUFjLEdBQUcsS0FBSyxNQUFNLE9BQU8sU0FBUyxRQUFRLENBQUMsQ0FBQztBQUNqRSxXQUFLLFdBQVcsUUFBUSxPQUFPLEtBQUssTUFBTSxLQUFLLE1BQU0sT0FBTyxjQUFjLEdBQUcsQ0FBQztBQUM5RSxXQUFLLFFBQVEsY0FBYyxHQUFHLEtBQUssTUFBTSxLQUFLLE1BQU0sT0FBTyxjQUFjLEdBQUcsQ0FBQztBQUM3RSxXQUFLLFdBQVcsUUFBUSxPQUFPLEtBQUssT0FBTztBQUMzQyxXQUFLLFFBQVEsY0FBYyxHQUFHLEtBQUssUUFBUSxRQUFRLENBQUMsQ0FBQztBQUVyRCxZQUFNLGFBQWEsaUJBQWlCLFFBQVEsS0FBSyxNQUFNLE9BQU8sVUFBVSxLQUFLLE1BQU0sT0FBTyxhQUFhLEVBQUU7QUFDekcsV0FBSyxNQUFNLE9BQU8sWUFBWSxNQUFNLEtBQUssVUFBVTtBQUFBLElBQ3JEO0FBQUEsSUFFTyxZQUFZLElBQWtCO0FBQ25DLFdBQUssY0FBYztBQUNuQixVQUFJLEtBQUssV0FBVyxXQUFXO0FBQzdCLGNBQU0sU0FBUyxjQUFjLEtBQUssTUFBTSxPQUFPLFFBQVE7QUFDdkQsY0FBTSxhQUFhLGlCQUFpQixRQUFRLEtBQUssTUFBTSxPQUFPLFVBQVUsS0FBSyxNQUFNLE9BQU8sYUFBYSxFQUFFO0FBQ3pHLGFBQUssTUFBTSxPQUFPLFlBQVksS0FBSyxNQUFNLFVBQVUsS0FBSyxVQUFVO0FBQUEsTUFDcEU7QUFBQSxJQUNGO0FBQUEsSUFFTyxVQUFnQjtBQUNyQixXQUFLLGVBQWU7QUFDcEIsV0FBSyxNQUFNLFFBQVE7QUFBQSxJQUNyQjtBQUFBLEVBQ0Y7OztBUi9nQkEsV0FBUywrQkFBK0IsTUFBeUI7QUFDL0QsVUFBTSxRQUFTLEtBQUssVUFBNEU7QUFDaEcsVUFBTSxZQUFZLE9BQU8sVUFBVSxxQkFBcUI7QUFDeEQsVUFBTSxXQUFXLE9BQU8sVUFBVSxvQkFBb0I7QUFDdEQsUUFBSSxDQUFDLGFBQWEsQ0FBQyxZQUFZLFNBQVMsaUJBQWtCO0FBQzFELGFBQVMsbUJBQW1CO0FBQzVCLFVBQU0sVUFBVSxTQUFTO0FBQ3pCLGFBQVMsTUFBTSxTQUFxQixLQUFVLElBQVMsSUFBUztBQUM5RCxjQUFRLEtBQUssTUFBTSxLQUFLLElBQUksRUFBRTtBQUM5QixZQUFNLElBQUksS0FBSztBQUNmLFlBQU0sUUFBUSxHQUFHLFFBQVE7QUFDekIsWUFBTSxXQUNKLENBQUMsR0FBRyxhQUNKLE9BQU8sVUFBVSxlQUFBQyxRQUFPLFNBQVMsU0FBUyxVQUMxQyxPQUFPLFVBQVUsZUFBQUEsUUFBTyxTQUFTLFNBQVMsVUFDMUMsRUFBRSxPQUFPLEtBQ1QsRUFBRSxPQUFPLEtBQ1QsRUFBRSxPQUFPLEtBQ1QsRUFBRSxPQUFPO0FBQ1gsZ0JBQVUsZUFBZSxZQUFZLENBQUM7QUFDdEMsVUFBSSxVQUFVO0FBQ1osY0FBTSxJQUFJLEtBQUssU0FBUztBQUN4QixVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUNkLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQ2QsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFDZCxVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUFBLE1BQ2hCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxpQkFBZSxPQUFzQjtBQUNuQyxRQUFJLFNBQVMsT0FBTyxPQUFPO0FBQ3pCLFVBQUk7QUFDRixjQUFNLFNBQVMsTUFBTTtBQUFBLE1BQ3ZCLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUVBLFVBQU0sY0FBYyxJQUFJLFlBQVk7QUFDcEMsVUFBTSxNQUFNLElBQUksY0FBYyxXQUFXO0FBRXpDLFVBQU0sT0FBTyxJQUFJLGVBQUFBLFFBQU8sS0FBSztBQUFBLE1BQzNCLE1BQU0sZUFBQUEsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsT0FBTyxPQUFPO0FBQUEsTUFDZCxRQUFRLE9BQU87QUFBQSxNQUNmLGlCQUFpQjtBQUFBLE1BQ2pCLE9BQU87QUFBQSxRQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsUUFDbkIsWUFBWSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUMzQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxPQUFPLENBQUMsV0FBVztBQUFBLE1BQ25CLFdBQVc7QUFBQSxRQUNULFVBQVU7QUFBQSxNQUNaO0FBQUEsSUFDRixDQUFDO0FBR0QsU0FBSyxRQUFRLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ3ZELFFBQUUsZUFBZTtBQUFBLElBQ25CLENBQUM7QUFHRCxnQkFBWSxJQUFJLEdBQUcsY0FBYyxDQUFDLE9BQWU7QUFDL0MsVUFBSSxZQUFZLEVBQUU7QUFBQSxJQUNwQixDQUFDO0FBR0QsVUFBTSxTQUFxQjtBQUFBLE1BQ3pCLElBQUksUUFBUTtBQUNWLGNBQU0sT0FBTyxZQUFZO0FBQ3pCLGNBQU0sUUFBUSxZQUFZLGlCQUFpQjtBQUMzQyxlQUFPO0FBQUEsVUFDTCxRQUFRLElBQUk7QUFBQSxVQUNaLE9BQU8sSUFBSSxLQUFLO0FBQUEsVUFDaEIsT0FBTztBQUFBLFVBQ1AsUUFBUTtBQUFBLFlBQ04sR0FBRyxNQUFNO0FBQUEsWUFDVCxHQUFHLE1BQU07QUFBQSxZQUNULGVBQWUsWUFBWTtBQUFBLFVBQzdCO0FBQUEsVUFDQSxVQUFVLFlBQVksT0FBTztBQUFBLFVBQzdCLFNBQVMsS0FBSyxNQUFNLEtBQUssVUFBVSxFQUFFLElBQUk7QUFBQSxVQUN6QyxVQUFVLFlBQVksT0FBTztBQUFBLFVBQzdCLGFBQWEsWUFBWSxPQUFPO0FBQUEsVUFDaEMsYUFBYSxLQUFLLE1BQU0sS0FBSyxjQUFjLEdBQUcsSUFBSTtBQUFBLFVBQ2xELGFBQWEsS0FBSyxNQUFNLEtBQUssY0FBYyxHQUFJLElBQUk7QUFBQSxVQUNuRCxNQUFNLEtBQUs7QUFBQSxVQUNYLGlCQUFpQixJQUFJLEtBQUssbUJBQW1CO0FBQUEsVUFDN0MsY0FBYyxJQUFJLEtBQUssZ0JBQWdCO0FBQUEsUUFDekM7QUFBQSxNQUNGO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsY0FBTSxLQUFLLFVBQVU7QUFDckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLHNCQUFZLGVBQWUsRUFBRTtBQUM3QixjQUFJLFlBQVksRUFBRTtBQUFBLFFBQ3BCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUNOLG9CQUFZLFVBQVUsRUFBRSxTQUFTLE1BQU0sQ0FBQztBQUN4QyxhQUFLLEtBQUssTUFBTTtBQUFBLE1BQ2xCO0FBQUEsTUFDQSxTQUFTO0FBQ1AsYUFBSyxLQUFLLEtBQUs7QUFBQSxNQUNqQjtBQUFBLE1BQ0EsWUFBWTtBQUNWLFlBQUksVUFBVTtBQUFBLE1BQ2hCO0FBQUEsTUFDQSxNQUFNLElBQVk7QUFDaEIsb0JBQVksVUFBVSxFQUFFLFVBQVUsR0FBRyxDQUFDO0FBQUEsTUFDeEM7QUFBQSxNQUNBLFFBQVEsTUFBYztBQUNwQixvQkFBWSxVQUFVLEVBQUUsYUFBYSxLQUFLLENBQUM7QUFBQSxNQUM3QztBQUFBLE1BQ0EsUUFBUSxLQUFhO0FBQ25CLG9CQUFZLFVBQVUsRUFBRSxTQUFTLElBQUksQ0FBQztBQUFBLE1BQ3hDO0FBQUEsTUFDQSxtQkFBbUIsT0FBaUI7QUFDbEMsWUFBSSxtQkFBbUIsS0FBSztBQUFBLE1BQzlCO0FBQUEsSUFDRjtBQUVBLFdBQU8sT0FBTztBQUFBLEVBQ2hCO0FBRUEsT0FBSzsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciIsICJjdXJYIiwgImN1clkiLCAiUGhhc2VyIl0KfQo=
