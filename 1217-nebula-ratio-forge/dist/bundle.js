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

  // ../tmp/pf-build-phaser-shim-n2oQQD/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-n2oQQD/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/PlanetLabScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/cosmochemistry.ts
  var SOLAR_CO = 0.55;
  var CARBON_THRESHOLD_CO = 0.8;
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  function lerp(a, b, t) {
    return a + (b - a) * clamp(t, 0, 1);
  }
  function hexToRgb(hex) {
    const clean = hex.replace("#", "");
    const n = parseInt(clean, 16);
    return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  function rgbToHex(r, g, b) {
    const toHex = (c) => clamp(Math.round(c), 0, 255).toString(16).padStart(2, "0");
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }
  function lerpColor(hexA, hexB, t) {
    const [r1, g1, b1] = hexToRgb(hexA);
    const [r2, g2, b2] = hexToRgb(hexB);
    return rgbToHex(lerp(r1, r2, t), lerp(g1, g2, t), lerp(b1, b2, t));
  }
  function computePlanetRecipe(coRaw, mgsiRaw, zone) {
    const co = Math.round(clamp(coRaw, 0.3, 1.2) * 100) / 100;
    const mgsi = Math.round(clamp(mgsiRaw, 0.6, 1.6) * 100) / 100;
    const params = { co, mgsi, zone };
    let regime = "silicate";
    if (co >= 0.85) {
      regime = "carbon";
    } else if (co >= 0.75) {
      regime = "transition";
    }
    const carbonBlend = clamp((co - 0.72) / 0.18, 0, 1);
    const olivineBlend = clamp((mgsi - 0.75) / 0.7, 0, 1);
    const diamondThicknessKm = co < 0.76 ? 0 : Math.round(lerp(40, 1450, clamp((co - 0.76) / 0.42, 0, 1)) * lerp(1.12, 0.88, olivineBlend));
    const quartzPercent = Math.round(lerp(48, 2, carbonBlend) * lerp(1.22, 0.72, olivineBlend));
    const carbidePercent = Math.round(lerp(0, 56, carbonBlend) * lerp(1.15, 0.82, olivineBlend));
    const olivinePercent = Math.round(lerp(22, 68, olivineBlend) * (1 - carbonBlend * 0.88));
    const pyroxenePercent = Math.round(lerp(54, 14, olivineBlend) * (1 - carbonBlend * 0.88));
    const sparkleIntensity = regime === "carbon" ? clamp(0.65 + (co - 0.85) * 1, 0.65, 1) : regime === "transition" ? 0.45 : clamp(0.22 + (1 - olivineBlend) * 0.18, 0.18, 0.42);
    let planetClass = "Silicate Earth";
    let tagline = "Oxygen-rich rock, quartz continents, and liquid water oceans.";
    if (regime === "silicate") {
      if (zone === "hot") {
        planetClass = mgsi >= 1.28 ? "Scorched Olivine Lava World" : "Molten Silicate Super-Earth";
        tagline = "Too close to its star for oceans\u2014rivers of glowing silicate lava coat its quartz crust.";
      } else if (mgsi >= 1.28) {
        planetClass = "Olivine-Rich Tectonic Earth";
        tagline = "Extra magnesium builds a soft, emerald-green olivine mantle that supercharges plate tectonics.";
      } else if (mgsi <= 0.85) {
        planetClass = "Pyroxene-Rich Quartz World";
        tagline = "Extra silicon packs the crust with shimmering quartz and a stiffer bronze pyroxene mantle.";
      } else {
        planetClass = "Silicate Earth";
        tagline = "Balanced like our Solar System\u2014oxygen bonds with silicon to build quartz rock and blue oceans.";
      }
    } else if (regime === "transition") {
      if (zone === "hot") {
        planetClass = "Scorched Hybrid Carbide World";
        tagline = "Right on the 0.80 chemical tipping point\u2014silicate lava collides with sparkling carbide ridges.";
      } else {
        planetClass = "Hybrid Silicate-Carbide World";
        tagline = "A rare cosmic crossroads where quartz cliffs border dark graphite shores and early diamond seams.";
      }
    } else {
      if (zone === "hot") {
        planetClass = co >= 0.95 ? "Scorched Diamond-Carbide World" : "Hot Carbon Super-Earth";
        tagline = "Like exoplanet 55 Cancri e: blistering graphite plains over a glittering kilometer-thick diamond mantle!";
      } else if (co >= 0.95) {
        planetClass = "Diamond-Mantle Carbon World";
        tagline = "Carbon steals all the oxygen! Expect tar lakes, silicon-carbide mountains, and a vast diamond mantle.";
      } else {
        planetClass = "Graphite-Crust Carbon World";
        tagline = "Past the 0.80 threshold\u2014silicon bonds with carbon instead of oxygen, forging dark graphite continents.";
      }
    }
    const silMantleOuter = lerpColor("#c95f3c", "#5fa66e", olivineBlend);
    const silMantleInner = lerpColor("#f28b3b", "#8cd46c", olivineBlend * 0.45);
    const carbMantleOuter = "#7ee8fa";
    const carbMantleInner = "#d8f9ff";
    const palette = {
      atmosphere: zone === "hot" ? lerpColor("#ff7b3b", "#ff4d6d", carbonBlend) : lerpColor("#4cc9f0", "#e0a94f", carbonBlend),
      surfaceBase: zone === "hot" ? lerpColor("#6b2a1e", "#26232b", carbonBlend) : lerpColor("#c46d45", "#2a2d36", carbonBlend),
      surfaceAccent: zone === "hot" ? lerpColor("#ff9138", "#45d1c6", carbonBlend) : lerpColor("#4f9d69", "#38a3a5", carbonBlend),
      surfaceLiquid: zone === "hot" ? lerpColor("#ff5e1a", "#ff3b5c", carbonBlend) : lerpColor("#1d7ec2", "#1c1824", carbonBlend),
      crustOuter: lerpColor("#c85a3a", "#303642", carbonBlend),
      crustInner: lerpColor("#e08a58", "#2a9d8f", carbonBlend),
      crustVein: lerpColor("#ffd9b3", "#72efdd", carbonBlend),
      mantleOuter: lerpColor(silMantleOuter, carbMantleOuter, carbonBlend),
      mantleInner: lerpColor(silMantleInner, carbMantleInner, carbonBlend),
      mantleSparkle: lerpColor("#ffe79e", "#ffffff", carbonBlend),
      coreOuter: lerpColor("#ff8c2b", "#b892ff", carbonBlend),
      coreInner: lerpColor("#fff3b0", "#e0f7ff", carbonBlend),
      nebulaTint: carbonBlend < 0.45 ? 14711365 : carbonBlend > 0.6 ? 3721673 : 13935690,
      starColor: carbonBlend < 0.45 ? 16770206 : carbonBlend > 0.6 ? 10088703 : 16763256
    };
    const minerals = regime === "silicate" ? [
      { name: "Olivine", formula: "Mg\u2082SiO\u2084", percent: Math.max(12, olivinePercent), color: "#64c47a" },
      { name: "Pyroxene", formula: "MgSiO\u2083", percent: Math.max(12, pyroxenePercent), color: "#d97b4a" },
      { name: "Quartz", formula: "SiO\u2082", percent: Math.max(8, quartzPercent), color: "#f2b880" },
      { name: "Iron Core", formula: "Fe-Ni", percent: 24, color: "#ff9e4a" }
    ] : regime === "transition" ? [
      { name: "Silicon Carbide", formula: "SiC", percent: Math.max(18, carbidePercent), color: "#38c9b9" },
      { name: "Silicates", formula: "MgSiO\u2083", percent: 30, color: "#d9884a" },
      { name: "Diamond/Graphite", formula: "C", percent: 26, color: "#a8f0ff" },
      { name: "Iron-Carbide", formula: "Fe\u2083C", percent: 22, color: "#c49bff" }
    ] : [
      { name: "Diamond", formula: "C (crystal)", percent: Math.round(lerp(28, 44, clamp((co - 0.85) / 0.35, 0, 1))), color: "#bdf7ff" },
      { name: "Silicon Carbide", formula: "SiC", percent: Math.max(16, carbidePercent - 18), color: "#2ec4b6" },
      { name: "Graphite", formula: "C (layers)", percent: 18, color: "#5c667a" },
      { name: "Iron-Carbide", formula: "Fe\u2083C", percent: 20, color: "#b892ff" }
    ];
    const totalMin = minerals.reduce((acc, m) => acc + m.percent, 0);
    if (totalMin > 0) {
      let running = 0;
      for (let i = 0; i < minerals.length; i++) {
        if (i === minerals.length - 1) {
          minerals[i].percent = Math.max(5, 100 - running);
        } else {
          minerals[i].percent = Math.round(minerals[i].percent / totalMin * 100);
          running += minerals[i].percent;
        }
      }
    }
    const layers = buildLayerExplanations(params, regime, diamondThicknessKm);
    return {
      params,
      regime,
      planetClass,
      tagline,
      diamondThicknessKm,
      quartzPercent,
      carbidePercent,
      olivinePercent,
      pyroxenePercent,
      sparkleIntensity,
      palette,
      minerals,
      layers
    };
  }
  function buildLayerExplanations(params, regime, diamondThicknessKm) {
    const { co, mgsi, zone } = params;
    const core = regime === "silicate" ? {
      id: "core",
      title: "Planetary Core",
      mineralHeadline: "Iron-Nickel Alloy",
      formula: "Fe \xB7 Ni",
      summary: "A blazing-hot metallic ball at the planet\u2019s center that powers a protective magnetic field.",
      whyItFormed: "Iron is heavy! While the young planet was molten, dense iron and nickel sank to the center like marbles in honey.",
      realWorldFact: "Earth\u2019s core is nearly as hot as the surface of the Sun (~5,500 \xB0C).",
      badgeColor: "#ff9436"
    } : {
      id: "core",
      title: "Planetary Core",
      mineralHeadline: "Iron-Carbide Core",
      formula: "Fe\u2083C",
      summary: "A dense metallic core infused with dissolved carbon, forming ultra-hard iron carbide.",
      whyItFormed: `With C/O at ${co.toFixed(2)}, extra carbon dissolves right into sinking molten iron during planet formation.`,
      realWorldFact: "Iron carbide (cementite) is the same compound that makes high-carbon steel super strong!",
      badgeColor: "#b892ff"
    };
    const mantle = regime === "silicate" ? mgsi >= 1.25 ? {
      id: "mantle",
      title: "Planetary Mantle",
      mineralHeadline: "Olivine-Rich Peridotite",
      formula: "Mg\u2082SiO\u2084",
      summary: "A deep, glowing emerald-green rock layer that flows smoothly over millions of years.",
      whyItFormed: `High Mg/Si (${mgsi.toFixed(2)}) gives silicon plenty of magnesium partners to build Olivine instead of Pyroxene.`,
      realWorldFact: "Gem-quality olivine is the August birthstone Peridot\u2014and it helps continents drift!",
      badgeColor: "#64c47a"
    } : mgsi <= 0.85 ? {
      id: "mantle",
      title: "Planetary Mantle",
      mineralHeadline: "Pyroxene-Rich Silicate",
      formula: "MgSiO\u2083",
      summary: "A stiffer, bronze-ochre silicate rock mantle rich in chain-shaped silicon crystals.",
      whyItFormed: `Lower Mg/Si (${mgsi.toFixed(2)}) leaves less magnesium per silicon atom, favoring stiffer Pyroxene rock.`,
      realWorldFact: "A stiffer mantle slows down plate tectonics, making giant long-lived volcanoes more common.",
      badgeColor: "#d97b4a"
    } : {
      id: "mantle",
      title: "Planetary Mantle",
      mineralHeadline: "Balanced Silicate Mantle",
      formula: "Mg\u2082SiO\u2084 + MgSiO\u2083",
      summary: "A churning layer of hot magnesium-silicate rock, closely matching Earth\u2019s own interior.",
      whyItFormed: `Oxygen outnumbers carbon (C/O = ${co.toFixed(2)}), so leftover oxygen bonds with silicon and magnesium.`,
      realWorldFact: "Earth\u2019s mantle makes up about 84% of our planet\u2019s total volume!",
      badgeColor: "#e08b45"
    } : regime === "transition" ? {
      id: "mantle",
      title: "Planetary Mantle",
      mineralHeadline: "Hybrid Silicate & Diamond Seams",
      formula: "MgSiO\u2083 + C",
      summary: `A rare mixed mantle where silicate rock is streaked with ~${diamondThicknessKm} km of diamond veins!`,
      whyItFormed: `Near C/O = 0.80, carbon and oxygen almost cancel out as CO gas\u2014so both silicates and carbon crystals form.`,
      realWorldFact: "Even a tiny 0.05 shift in a star\u2019s C/O ratio can completely rewrite a planet\u2019s geology.",
      badgeColor: "#6fd9d9"
    } : {
      id: "mantle",
      title: "Planetary Mantle",
      mineralHeadline: `Kilometer-Thick Diamond Layer`,
      formula: "C (Diamond)",
      summary: `Crushing interior pressure squeezes pure carbon into a ~${diamondThicknessKm} km sparkling diamond mantle!`,
      whyItFormed: `Above C/O = 0.80, carbon locks up ALL oxygen as CO gas. Leftover carbon sinks and crystallizes into diamond.`,
      realWorldFact: "Diamond conducts heat 5\xD7 better than copper, cooling carbon planets differently from Earth.",
      badgeColor: "#8ef0ff"
    };
    const crust = regime === "silicate" ? {
      id: "crust",
      title: "Planetary Crust",
      mineralHeadline: "Quartz & Granite Rock",
      formula: "SiO\u2082",
      summary: "A bright terracotta-and-sandstone shell built from silicon-oxygen crystals like quartz and feldspar.",
      whyItFormed: "Because oxygen was abundant in the nebula, silicon easily bonded with oxygen to form lightweight silica rock.",
      realWorldFact: "Most beach sand on Earth is made of tiny worn-down grains of quartz (SiO\u2082)!",
      badgeColor: "#e08a58"
    } : regime === "transition" ? {
      id: "crust",
      title: "Planetary Crust",
      mineralHeadline: "Quartz & Silicon-Carbide Mix",
      formula: "SiO\u2082 + SiC",
      summary: "Patchwork continents combining reddish quartz rock with dark, shimmering silicon-carbide ridges.",
      whyItFormed: "In the 0.75\u20130.85 transition zone, local pockets of oxygen and carbon create neighboring silicate and carbide rocks.",
      realWorldFact: "Silicon carbide (Moissanite) is nearly as hard as diamond and sparkles with rainbow fire.",
      badgeColor: "#48b8a8"
    } : {
      id: "crust",
      title: "Planetary Crust",
      mineralHeadline: "Graphite & Silicon Carbide",
      formula: "C + SiC",
      summary: "A sleek charcoal-black crust of slippery graphite sheets reinforced by iridescent silicon-carbide stone.",
      whyItFormed: "Without spare oxygen, silicon bonds directly with carbon to form SiC, topped by pure carbon graphite!",
      realWorldFact: "Graphite is the same carbon mineral inside a wooden pencil\u2014here it forms entire mountain ranges!",
      badgeColor: "#38c9b9"
    };
    const surface = zone === "hot" ? regime === "silicate" ? {
      id: "surface",
      title: "Surface & Skies",
      mineralHeadline: "Molten Lava Oceans",
      formula: "SiO\u2082 (liquid)",
      summary: "Scorched at ~1,200 K! Any water boiled away long ago, leaving glowing rivers of melted silicate rock.",
      whyItFormed: "Orbiting close to its host star keeps the surface hotter than a volcano\u2014too hot for liquid water.",
      realWorldFact: "Exoplanet Kepler-10b orbits so close to its star that its day-side is a permanent lava ocean.",
      badgeColor: "#ff6b35"
    } : {
      id: "surface",
      title: "Surface & Skies",
      mineralHeadline: "Incandescent Graphite Plains",
      formula: "C + CO",
      summary: "Blistering charcoal plains glowing with hot fissures under a hazy carbon-monoxide sky.",
      whyItFormed: "Extreme stellar heat bakes away tar lakes, leaving heat-resistant graphite and silicon carbide behind.",
      realWorldFact: "Super-Earth 55 Cancri e orbits in just 18 hours and was a famous candidate for a carbon world!",
      badgeColor: "#ff5c77"
    } : regime === "silicate" ? {
      id: "surface",
      title: "Surface & Hydrosphere",
      mineralHeadline: "Liquid Water Oceans",
      formula: "H\u2082O",
      summary: "Cool habitable temperatures (~300 K) allow oxygen and hydrogen to pool into sparkling blue oceans.",
      whyItFormed: "Spare oxygen bonded with hydrogen to make abundant water vapor, which rained down into oceans!",
      realWorldFact: "Earth\u2019s oceans cover 71% of the surface and make our world uniquely hospitable for life.",
      badgeColor: "#38a3f1"
    } : {
      id: "surface",
      title: "Surface & Hydrosphere",
      mineralHeadline: "Hydrocarbon & Tar Lakes",
      formula: "CH\u2084 \xB7 C\u2099H\u2098",
      summary: "Instead of water, dark oily lakes of methane and liquid tar shimmer under golden smog clouds!",
      whyItFormed: "Because carbon stole all the oxygen, hydrogen had to bond with carbon\u2014forming hydrocarbons instead of H\u2082O.",
      realWorldFact: "Saturn\u2019s moon Titan already has real liquid methane lakes\u2014carbon planets scale that up planet-wide!",
      badgeColor: "#d99b38"
    };
    return { core, mantle, crust, surface };
  }
  var MISSIONS = [
    {
      id: "m1_silicate_earth",
      number: 1,
      title: "Forge a Silicate Earth",
      shortGoal: "C/O 0.45\u20130.65 \xB7 Mg/Si 0.95\u20131.20 \xB7 Habitable",
      brief: "Match our Sun\u2019s recipe! Tune your nebula to oxygen-rich Solar ratios in the Habitable Zone to condense quartz continents and blue water oceans.",
      hint: "Aim near the Sun\u2019s notch: C/O \u2248 0.55, Mg/Si \u2248 1.05, Habitable Zone.",
      rewardPoints: 100,
      check: (p) => p.co >= 0.45 && p.co <= 0.65 && p.mgsi >= 0.95 && p.mgsi <= 1.2 && p.zone === "habitable"
    },
    {
      id: "m2_carbon_threshold",
      number: 2,
      title: "Cross the Carbon Threshold",
      shortGoal: "C/O \u2265 0.85 (Carbon World)",
      brief: "Push Carbon past the 0.80 tipping point! Starve silicon of oxygen so the nebula forges silicon-carbide stone and graphite crust.",
      hint: "Slide C/O to 0.85 or higher, then press Synthesize Planet.",
      rewardPoints: 150,
      unlockTool: "spectrum",
      unlockLabel: "Stellar Spectrum Analyzer",
      check: (p) => p.co >= 0.85
    },
    {
      id: "m3_diamond_mantle",
      number: 3,
      title: "Build a Diamond-Mantle World",
      shortGoal: "C/O \u2265 0.96 \xB7 Mg/Si 0.70\u20131.10 \xB7 Habitable",
      brief: "Synthesize a cool carbon-rich world with hydrocarbon tar lakes and a massive, kilometer-thick sparkling diamond mantle.",
      hint: "Set C/O \u2265 0.96, Mg/Si between 0.70 and 1.10, and Habitable Zone.",
      rewardPoints: 200,
      unlockTool: "phase",
      unlockLabel: "Mineral Phase Diagram",
      check: (p) => p.co >= 0.96 && p.mgsi >= 0.7 && p.mgsi <= 1.1 && p.zone === "habitable"
    },
    {
      id: "m4_cancri_e",
      number: 4,
      title: "Match Exoplanet 55 Cancri e",
      shortGoal: "C/O 0.86\u20131.12 \xB7 Mg/Si 0.80\u20131.25 \xB7 Inner Hot",
      brief: "Recreate the famous scorching super-Earth candidate 55 Cancri e! Use carbon-rich ratios in the Inner Hot Zone.",
      hint: "Switch to Inner Hot Zone (1200 K), C/O \u2248 0.95\u20131.05, Mg/Si \u2248 1.00. Tip: check your Spectrum Analyzer presets!",
      rewardPoints: 250,
      check: (p) => p.co >= 0.86 && p.co <= 1.12 && p.mgsi >= 0.8 && p.mgsi <= 1.25 && p.zone === "hot"
    },
    {
      id: "m5_olivine_superearth",
      number: 5,
      title: "Olivine Tectonic Super-Earth",
      shortGoal: "C/O 0.35\u20130.60 \xB7 Mg/Si \u2265 1.35 \xB7 Habitable",
      brief: "Engineer an oxygen-rich ocean world packed with soft, emerald-green Olivine in its mantle to supercharge plate tectonics!",
      hint: "Lower C/O to 0.35\u20130.60, boost Mg/Si to 1.35+, and keep Habitable Zone.",
      rewardPoints: 300,
      check: (p) => p.co >= 0.35 && p.co <= 0.6 && p.mgsi >= 1.35 && p.zone === "habitable"
    }
  ];
  var CONCEPTS = {
    silicate_basics: {
      id: "silicate_basics",
      title: "Why Earth Is Made of Silicate Rock",
      tag: "OXYGEN-RICH CHEMISTRY (C/O < 0.75)",
      plainDefinition: 'A "silicate" is any rock built from Silicon (Si) and Oxygen (O)\u2014like beach sand (Quartz) and volcanic basalt.',
      howItWorks: "Our Sun has almost twice as much Oxygen as Carbon (C/O \u2248 0.55). Carbon grabs some oxygen to make CO gas, leaving tons of leftover oxygen to build quartz rock and liquid water (H\u2082O)!",
      kitchenAnalogy: "Think of Oxygen as flour and Carbon as cocoa: with plenty of extra flour left over, you can still bake a whole loaf of quartz crust!"
    },
    carbon_threshold: {
      id: "carbon_threshold",
      title: "You Crossed the 0.80 Carbon Threshold!",
      tag: "NEW PHASE: CARBON PLANETS",
      plainDefinition: "When a star\u2019s C/O ratio passes 0.80, Carbon outcompetes Silicon for Oxygen\u2014completely flipping what planets are made of.",
      howItWorks: "Carbon and Oxygen bond tightly into Carbon Monoxide (CO) gas first. With ZERO oxygen left for silicon, silicon bonds with carbon to make Silicon Carbide (SiC), while extra carbon forms graphite crust and crushes into a sparkling DIAMOND mantle!",
      kitchenAnalogy: "It\u2019s like a game of musical chairs: Carbon grabs every Oxygen chair first, so Silicon has to pair up with leftover Carbon instead."
    },
    transition_zone: {
      id: "transition_zone",
      title: "The Cosmic Tipping Point (0.75\u20130.85)",
      tag: "HYBRID TRANSITION ZONE",
      plainDefinition: "Between C/O 0.75 and 0.85, a nebula sits right on the razor\u2019s edge between Earth-like worlds and Carbon worlds.",
      howItWorks: "Small temperature pockets decide whether local dust condenses into reddish quartz rock or dark silicon-carbide crystals, creating striped hybrid worlds.",
      kitchenAnalogy: "Like freezing rain right at 0 \xB0C\u2014just a tiny nudge tips the entire world from icy crust to liquid!"
    },
    mgsi_balance: {
      id: "mgsi_balance",
      title: "Mg/Si Ratio: Olivine vs. Pyroxene",
      tag: "MANTLE MINERALOGY",
      plainDefinition: "The Mg/Si ratio compares Magnesium (Mg) to Silicon (Si) atoms, controlling how easily a planet\u2019s mantle flows.",
      howItWorks: "High Mg/Si (> 1.25) builds soft emerald-green Olivine, which helps plate tectonics recycle carbon and stabilize climate. Low Mg/Si (< 0.85) builds stiffer bronze Pyroxene rock.",
      kitchenAnalogy: "Olivine flows like warm taffy inside the planet, while Pyroxene bends more like chilled modeling clay."
    },
    tool_spectrum: {
      id: "tool_spectrum",
      title: "Unlocked: Stellar Spectrum Analyzer!",
      tag: "REAL-WORLD ASTRONOMY TOOL",
      plainDefinition: "A spectrograph splits starlight into a rainbow so astronomers can read a star\u2019s chemical recipe from light-years away.",
      howItWorks: "Every element (C, O, Mg, Si) absorbs its own unique dark barcode lines in starlight. Deeper lines mean more of that element\u2014letting scientists predict unseen planet interiors!",
      kitchenAnalogy: "Every element leaves a distinct barcode on starlight, just like scanning items at a grocery store."
    },
    tool_phase: {
      id: "tool_phase",
      title: "Unlocked: Mineral Phase Diagram!",
      tag: "REAL-WORLD COSMOCHEMISTRY MAP",
      plainDefinition: "A Phase Diagram is a scientific map showing which rock minerals form at every combination of C/O and Mg/Si.",
      howItWorks: "Geologists and planetary scientists plot C/O on the horizontal axis and Mg/Si on the vertical axis. Tap anywhere on the diagram to jump straight to that star\u2019s recipe!",
      kitchenAnalogy: "Think of it like a weather map, except instead of rain and snow, it predicts Quartz, Olivine, or Diamond!"
    }
  };
  var STAR_PRESETS = [
    {
      id: "sun",
      name: "The Sun (Sol)",
      constellation: "Our Solar System",
      co: 0.55,
      mgsi: 1.05,
      zone: "habitable",
      note: "Oxygen-rich G-type star\u2014the benchmark recipe for silicate rocky worlds like Earth and Mars."
    },
    {
      id: "cancri55",
      name: "55 Cancri A",
      constellation: "Cancer (41 light-years)",
      co: 0.98,
      mgsi: 1.02,
      zone: "hot",
      note: "Hosts scorching super-Earth 55 Cancri e\u2014a famous early candidate for a diamond-mantle carbon planet!"
    },
    {
      id: "hd19994",
      name: "HD 19994",
      constellation: "Cetus (73 light-years)",
      co: 0.82,
      mgsi: 0.94,
      zone: "habitable",
      note: "Right near the 0.80 transition threshold where hybrid silicate-carbide planets could condense."
    },
    {
      id: "kepler10",
      name: "Kepler-10",
      constellation: "Draco (608 light-years)",
      co: 0.48,
      mgsi: 1.38,
      zone: "habitable",
      note: "High Mg/Si oxygen-rich star\u2014ideal for forging olivine-rich rocky worlds with active mantles."
    }
  ];
  var TUTORIAL_STEPS = [
    {
      id: 0,
      title: "Welcome to Nebula Ratio Forge!",
      body: "Planets are built from the same gas cloud (nebula) as their star. By tuning just two chemical ratios\u2014Carbon-to-Oxygen (C/O) and Magnesium-to-Silicon (Mg/Si)\u2014you decide whether a star forges an Earth-like quartz world or a sparkling diamond planet!",
      targetSelector: "#planet-stage-hint",
      actionHint: "Click Next to learn your Lab Mixer controls."
    },
    {
      id: 1,
      title: "Step 1: Dial the C/O Ratio",
      body: "This slider sets Carbon divided by Oxygen. Below 0.80 (like our Sun at 0.55), extra oxygen builds quartz rock and water oceans. Above 0.80, carbon steals all the oxygen\u2014forming graphite crusts and diamond mantles!",
      targetSelector: "#co-control-box",
      actionHint: "Try sliding C/O now, or click Next."
    },
    {
      id: 2,
      title: "Step 2: Tune Mg/Si & Zone",
      body: "Mg/Si balances emerald Olivine (high) vs. bronze Pyroxene (low) inside the mantle. The Condensation Zone switches between cool Habitable oceans/tar lakes and scorching Inner Hot lava worlds.",
      targetSelector: "#mgsi-control-box",
      actionHint: "Click Next to see how to inspect planet layers."
    },
    {
      id: 3,
      title: "Step 3: Inspect Layers & Synthesize!",
      body: 'Tap any layer on the cutaway planet (or the layer buttons below it) to learn what minerals formed and why. When your ratios match the top Mission goal, hit "Synthesize Planet" to lock it in!',
      targetSelector: "#btn-synthesize",
      actionHint: "Ready? Click Start Forging!"
    }
  ];

  // src/scenes/PlanetLabScene.ts
  var CUTAWAY_START = -Math.PI * 0.48;
  var CUTAWAY_END = Math.PI * 0.14;
  var LAYER_RADII = {
    core: [0, 0.3],
    mantle: [0.3, 0.73],
    crust: [0.73, 0.89],
    surface: [0.89, 1]
  };
  var PlanetLabScene = class extends import_phaser.default.Scene {
    eventsBus;
    bgImage;
    nebulaRingGfx;
    fxGfx;
    planetCanvasTex;
    planetSprite;
    calloutGfx;
    calloutLabel;
    recipe = computePlanetRecipe(0.55, 1.05, "habitable");
    selectedLayer = "mantle";
    hoveredLayer = null;
    isTitleMode = true;
    planetCx = 420;
    planetCy = 360;
    planetRadius = 175;
    elapsed = 0;
    synthesisFlash = 0;
    shockwaveRadius = 0;
    sparkles = [];
    dust = [];
    bursts = [];
    resizeHandler;
    constructor() {
      super({ key: "PlanetLabScene" });
    }
    init(data) {
      this.eventsBus = data.events ?? new eventemitter3_default();
      if (data.recipe) this.recipe = data.recipe;
      this.isTitleMode = data.titleMode ?? true;
      this.selectedLayer = "mantle";
      this.hoveredLayer = null;
      this.elapsed = 0;
      this.synthesisFlash = 0;
      this.shockwaveRadius = 0;
      this.bursts = [];
    }
    preload() {
      if (!this.textures.exists("observatory_bg")) {
        this.load.image("observatory_bg", "assets/backgrounds/observatory_nebula.png");
      }
    }
    create() {
      this.bgImage = this.add.image(0, 0, "observatory_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.nebulaRingGfx = this.add.graphics().setDepth(2);
      if (this.textures.exists("cutaway_planet_tex")) {
        this.textures.remove("cutaway_planet_tex");
      }
      this.planetCanvasTex = this.textures.createCanvas("cutaway_planet_tex", 512, 512);
      this.planetSprite = this.add.image(0, 0, "cutaway_planet_tex").setDepth(4);
      this.fxGfx = this.add.graphics().setDepth(6);
      this.calloutGfx = this.add.graphics().setDepth(8);
      this.calloutLabel = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#f7fbff",
        backgroundColor: "#0c162be6",
        padding: { x: 8, y: 4 }
      }).setDepth(9).setOrigin(0, 0.5);
      this.seedParticles();
      this.redrawPlanetTexture();
      this.input.on("pointermove", (pointer) => {
        if (this.isTitleMode) return;
        const hit = this.hitTestLayer(pointer.x, pointer.y);
        if (hit !== this.hoveredLayer) {
          this.hoveredLayer = hit;
          this.input.setDefaultCursor(hit ? "pointer" : "default");
          this.redrawPlanetTexture();
        }
      });
      this.input.on("pointerdown", (pointer) => {
        if (this.isTitleMode) return;
        const hit = this.hitTestLayer(pointer.x, pointer.y);
        if (hit) {
          this.setSelectedLayer(hit);
          this.eventsBus.emit("canvas:layerClicked", hit);
        }
      });
      const onRecipeUpdate = (recipe) => {
        this.recipe = recipe;
        this.redrawPlanetTexture();
      };
      const onLayerSelect = (layer) => {
        this.setSelectedLayer(layer);
      };
      const onSynthesizeFx = (isMissionWin) => {
        this.triggerSynthesisEffect(isMissionWin);
      };
      const onModeChange = (titleMode) => {
        this.isTitleMode = titleMode;
        this.layout(this.scale.width, this.scale.height);
      };
      this.eventsBus.on("recipe:updated", onRecipeUpdate);
      this.eventsBus.on("layer:selected", onLayerSelect);
      this.eventsBus.on("fx:synthesize", onSynthesizeFx);
      this.eventsBus.on("mode:title", onModeChange);
      this.layout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        this.eventsBus.off("recipe:updated", onRecipeUpdate);
        this.eventsBus.off("layer:selected", onLayerSelect);
        this.eventsBus.off("fx:synthesize", onSynthesizeFx);
        this.eventsBus.off("mode:title", onModeChange);
      });
      this.eventsBus.emit("scene:ready");
    }
    setSelectedLayer(layer) {
      this.selectedLayer = layer;
      this.redrawPlanetTexture();
    }
    getPlanetCenter() {
      return { x: this.planetCx, y: this.planetCy };
    }
    stepSimulation(dtSeconds) {
      this.elapsed += dtSeconds;
      if (this.synthesisFlash > 0) {
        this.synthesisFlash = Math.max(0, this.synthesisFlash - dtSeconds * 1.45);
        this.shockwaveRadius += dtSeconds * this.planetRadius * 2.1;
      }
      for (let i = this.bursts.length - 1; i >= 0; i--) {
        const b = this.bursts[i];
        b.life -= dtSeconds;
        if (b.life <= 0) {
          this.bursts.splice(i, 1);
        } else {
          b.x += b.vx * dtSeconds;
          b.y += b.vy * dtSeconds;
          b.vx *= 0.96;
          b.vy *= 0.96;
        }
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
      this.renderLiveOverlays();
    }
    layout(w, h) {
      if (this.bgImage) {
        const texW = this.bgImage.width || 2048;
        const texH = this.bgImage.height || 1024;
        const scale = Math.max(w / texW, h / texH);
        this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(scale);
      }
      const isPortrait = h > w * 1.05;
      if (this.isTitleMode) {
        this.planetCx = w * 0.5;
        this.planetCy = h * 0.52;
        this.planetRadius = clamp(Math.min(w, h) * 0.28, 95, 220);
      } else if (isPortrait) {
        const topSafe = 68;
        const stageH = h * 0.44;
        this.planetCx = w * 0.5;
        this.planetCy = topSafe + stageH * 0.48;
        this.planetRadius = clamp(Math.min(w * 0.34, stageH * 0.4), 78, 138);
      } else {
        const rightPanelW = w >= 1024 ? 380 : w >= 760 ? 320 : 280;
        const stageW = Math.max(260, w - rightPanelW);
        const topBarH = h < 460 ? 52 : 70;
        const bottomBarH = h < 460 ? 44 : 58;
        const availH = Math.max(180, h - topBarH - bottomBarH);
        this.planetCx = stageW * 0.5;
        this.planetCy = topBarH + availH * 0.5;
        this.planetRadius = clamp(Math.min(stageW * 0.35, availH * 0.42), 82, 195);
      }
      if (this.planetSprite) {
        const displayScale = this.planetRadius / 204;
        this.planetSprite.setPosition(this.planetCx, this.planetCy).setScale(displayScale);
      }
    }
    hitTestLayer(px, py) {
      const dx = px - this.planetCx;
      const dy = py - this.planetCy;
      const dist = Math.hypot(dx, dy);
      if (dist > this.planetRadius * 1.04) return null;
      const frac = dist / this.planetRadius;
      const angle = Math.atan2(dy, dx);
      const inCutaway = angle >= CUTAWAY_START - 0.08 && angle <= CUTAWAY_END + 0.08;
      if (inCutaway) {
        if (frac <= LAYER_RADII.core[1]) return "core";
        if (frac <= LAYER_RADII.mantle[1]) return "mantle";
        if (frac <= LAYER_RADII.crust[1]) return "crust";
        return "surface";
      }
      return frac > 0.85 ? "surface" : "crust";
    }
    seedParticles() {
      this.sparkles = [];
      for (let i = 0; i < 42; i++) {
        const inCutaway = i < 30;
        const angle = inCutaway ? CUTAWAY_START + 0.08 + i * 37 % 100 / 100 * (CUTAWAY_END - CUTAWAY_START - 0.16) : i / 42 * Math.PI * 2;
        const radiusFrac = inCutaway ? 0.33 + i * 53 % 100 / 100 * 0.5 : 0.76 + i * 29 % 100 / 100 * 0.22;
        this.sparkles.push({
          angle,
          radiusFrac,
          phase: i * 0.71 % (Math.PI * 2),
          speed: 1.8 + i % 5 * 0.55,
          size: 2.2 + i % 4 * 1.15,
          inCutaway
        });
      }
      this.dust = [];
      for (let i = 0; i < 55; i++) {
        this.dust.push({
          angle: i / 55 * Math.PI * 2,
          dist: 1.24 + i * 19 % 100 / 100 * 0.52,
          speed: 0.12 + i % 6 * 0.04,
          size: 1.4 + i % 3 * 0.9,
          alpha: 0.28 + i % 5 * 0.12,
          tilt: 0.3 + i * 13 % 10 * 0.012
        });
      }
    }
    triggerSynthesisEffect(isMissionWin) {
      this.synthesisFlash = 1;
      this.shockwaveRadius = this.planetRadius * 0.65;
      const count = isMissionWin ? 46 : 28;
      const pal = this.recipe.palette;
      const c1 = import_phaser.default.Display.Color.HexStringToColor(pal.mantleSparkle).color;
      const c2 = import_phaser.default.Display.Color.HexStringToColor(pal.crustVein).color;
      const c3 = isMissionWin ? 16765286 : pal.nebulaTint;
      for (let i = 0; i < count; i++) {
        const a = i / count * Math.PI * 2 + Math.random() * 0.25;
        const spd = (75 + Math.random() * 140) * (isMissionWin ? 1.25 : 1);
        this.bursts.push({
          x: this.planetCx + Math.cos(a) * this.planetRadius * 0.45,
          y: this.planetCy + Math.sin(a) * this.planetRadius * 0.45,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 0.75 + Math.random() * 0.55,
          maxLife: 1.3,
          size: 2.5 + Math.random() * 3.5,
          color: i % 3 === 0 ? c1 : i % 3 === 1 ? c2 : c3
        });
      }
    }
    redrawPlanetTexture() {
      const ctx = this.planetCanvasTex.context;
      const W = 512;
      const H = 512;
      const cx = W * 0.5;
      const cy = H * 0.5;
      const R = 204;
      ctx.clearRect(0, 0, W, H);
      const { palette, regime, params } = this.recipe;
      const carbonFactor = clamp((params.co - 0.72) / 0.18, 0, 1);
      const halo = ctx.createRadialGradient(cx, cy, R * 0.88, cx, cy, R * 1.22);
      halo.addColorStop(0, `${palette.atmosphere}66`);
      halo.addColorStop(0.55, `${palette.atmosphere}22`);
      halo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.clip();
      const surfGrad = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.3, R * 0.1, cx, cy, R * 1.05);
      surfGrad.addColorStop(0, palette.surfaceLiquid);
      surfGrad.addColorStop(0.75, palette.surfaceLiquid);
      surfGrad.addColorStop(1, "#080c18");
      ctx.fillStyle = surfGrad;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
      ctx.fillStyle = palette.surfaceBase;
      const blobs = [
        { x: -0.48, y: -0.32, rx: 0.44, ry: 0.28, rot: -0.4 },
        { x: -0.52, y: 0.3, rx: 0.36, ry: 0.3, rot: 0.35 },
        { x: -0.1, y: 0.58, rx: 0.42, ry: 0.24, rot: -0.2 },
        { x: 0.34, y: 0.52, rx: 0.32, ry: 0.2, rot: 0.5 },
        { x: -0.16, y: -0.68, rx: 0.34, ry: 0.18, rot: 0.15 }
      ];
      for (const b of blobs) {
        ctx.save();
        ctx.translate(cx + b.x * R, cy + b.y * R);
        ctx.rotate(b.rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, b.rx * R, b.ry * R, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.strokeStyle = palette.surfaceAccent;
      ctx.lineWidth = params.zone === "hot" ? 4 : 7;
      ctx.lineCap = "round";
      ctx.globalAlpha = params.zone === "hot" ? 0.85 : 0.65;
      const veins = [
        [-0.65, -0.35, -0.3, -0.22, -0.45, -0.05],
        [-0.6, 0.2, -0.35, 0.35, -0.52, 0.52],
        [-0.2, 0.5, 0.08, 0.62, 0.25, 0.48]
      ];
      for (const v of veins) {
        ctx.beginPath();
        ctx.moveTo(cx + v[0] * R, cy + v[1] * R);
        ctx.quadraticCurveTo(cx + v[2] * R, cy + v[3] * R, cx + v[4] * R, cy + v[5] * R);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = params.zone === "hot" ? "rgba(255, 165, 95, 0.16)" : carbonFactor > 0.5 ? "rgba(235, 195, 110, 0.22)" : "rgba(255, 255, 255, 0.26)";
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.ellipse(
          cx - R * (0.28 + i * 0.08),
          cy + R * (-0.52 + i * 0.36),
          R * (0.34 - i * 0.03),
          R * 0.065,
          -0.18,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      const sphereShade = ctx.createRadialGradient(cx - R * 0.36, cy - R * 0.36, R * 0.15, cx, cy, R);
      sphereShade.addColorStop(0, "rgba(255,255,255,0.12)");
      sphereShade.addColorStop(0.55, "rgba(0,0,0,0.0)");
      sphereShade.addColorStop(1, "rgba(4,8,20,0.68)");
      ctx.fillStyle = sphereShade;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, R + 1, CUTAWAY_START, CUTAWAY_END);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = "#090e1c";
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
      ctx.fillStyle = palette.surfaceLiquid;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();
      const crustGrad = ctx.createRadialGradient(cx, cy, R * 0.72, cx, cy, R * 0.9);
      crustGrad.addColorStop(0, palette.crustInner);
      crustGrad.addColorStop(0.6, palette.crustOuter);
      crustGrad.addColorStop(1, "#181c28");
      ctx.fillStyle = crustGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, R * LAYER_RADII.crust[1], 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = palette.crustVein;
      ctx.lineWidth = 2.6;
      ctx.globalAlpha = 0.7;
      for (let i = 0; i < 8; i++) {
        const a = CUTAWAY_START + 0.12 + i / 8 * (CUTAWAY_END - CUTAWAY_START - 0.22);
        const r1 = R * 0.75;
        const r2 = R * 0.87;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        ctx.lineTo(cx + Math.cos(a + 0.04) * r2, cy + Math.sin(a + 0.04) * r2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      const mantleGrad = ctx.createRadialGradient(cx, cy, R * 0.3, cx, cy, R * 0.74);
      mantleGrad.addColorStop(0, palette.mantleInner);
      mantleGrad.addColorStop(0.68, palette.mantleOuter);
      mantleGrad.addColorStop(1, "#1d2230");
      ctx.fillStyle = mantleGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, R * LAYER_RADII.mantle[1], 0, Math.PI * 2);
      ctx.fill();
      if (carbonFactor > 0.25) {
        ctx.save();
        ctx.globalAlpha = clamp(carbonFactor * 1.1, 0.25, 0.95);
        const rings = [0.36, 0.48, 0.6, 0.71];
        for (let ri = 0; ri < rings.length - 1; ri++) {
          const rIn = R * rings[ri];
          const rOut = R * rings[ri + 1];
          const segs = 7 + ri * 2;
          for (let s = 0; s < segs; s++) {
            const a0 = CUTAWAY_START + s / segs * (CUTAWAY_END - CUTAWAY_START);
            const a1 = CUTAWAY_START + (s + 1) / segs * (CUTAWAY_END - CUTAWAY_START);
            const aMid = (a0 + a1) * 0.5;
            ctx.fillStyle = (s + ri) % 2 === 0 ? "rgba(255, 255, 255, 0.36)" : "rgba(120, 232, 255, 0.22)";
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(a0) * rIn, cy + Math.sin(a0) * rIn);
            ctx.lineTo(cx + Math.cos(aMid) * rOut, cy + Math.sin(aMid) * rOut);
            ctx.lineTo(cx + Math.cos(a1) * rIn, cy + Math.sin(a1) * rIn);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = "rgba(230, 252, 255, 0.55)";
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }
        }
        ctx.restore();
      }
      if (carbonFactor < 0.85) {
        ctx.save();
        ctx.globalAlpha = (1 - carbonFactor) * 0.55;
        ctx.strokeStyle = "#fff0c2";
        ctx.lineWidth = 4;
        for (let i = 0; i < 4; i++) {
          const rr = R * (0.39 + i * 0.085);
          ctx.beginPath();
          ctx.arc(cx, cy, rr, CUTAWAY_START + 0.14 + i * 0.04, CUTAWAY_END - 0.12 - i * 0.03);
          ctx.stroke();
        }
        ctx.restore();
      }
      const coreGrad = ctx.createRadialGradient(cx + 6, cy - 6, 4, cx, cy, R * LAYER_RADII.core[1]);
      coreGrad.addColorStop(0, "#ffffff");
      coreGrad.addColorStop(0.32, palette.coreInner);
      coreGrad.addColorStop(0.82, palette.coreOuter);
      coreGrad.addColorStop(1, "#3b1c2e");
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, R * LAYER_RADII.core[1], 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(10, 14, 28, 0.65)";
      ctx.lineWidth = 2;
      for (const rFrac of [0.3, 0.73, 0.89]) {
        ctx.beginPath();
        ctx.arc(cx, cy, R * rFrac, CUTAWAY_START, CUTAWAY_END);
        ctx.stroke();
      }
      const activeLayer = this.hoveredLayer ?? this.selectedLayer;
      if (activeLayer) {
        const [rMin, rMax] = LAYER_RADII[activeLayer];
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, R * rMax, CUTAWAY_START, CUTAWAY_END);
        if (rMin > 0) {
          ctx.arc(cx, cy, R * rMin, CUTAWAY_END, CUTAWAY_START, true);
        } else {
          ctx.lineTo(cx, cy);
        }
        ctx.closePath();
        ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
        ctx.fill();
        ctx.strokeStyle = "#ffe985";
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
      ctx.strokeStyle = regime === "carbon" ? "#9cf6ff" : "#ffd59e";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(CUTAWAY_START) * R, cy + Math.sin(CUTAWAY_START) * R);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + Math.cos(CUTAWAY_END) * R, cy + Math.sin(CUTAWAY_END) * R);
      ctx.stroke();
      ctx.strokeStyle = `${palette.atmosphere}aa`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();
      this.planetCanvasTex.refresh();
    }
    renderLiveOverlays() {
      const { palette, sparkleIntensity } = this.recipe;
      const cx = this.planetCx;
      const cy = this.planetCy;
      const R = this.planetRadius;
      this.nebulaRingGfx.clear();
      this.nebulaRingGfx.lineStyle(1.5, palette.nebulaTint, 0.25);
      this.nebulaRingGfx.strokeEllipse(cx, cy, R * 3.1, R * 0.92);
      for (const d of this.dust) {
        const a2 = d.angle + this.elapsed * d.speed;
        const x = cx + Math.cos(a2) * R * d.dist * 1.25;
        const y = cy + Math.sin(a2) * R * d.dist * d.tilt;
        this.nebulaRingGfx.fillStyle(palette.nebulaTint, d.alpha);
        this.nebulaRingGfx.fillCircle(x, y, d.size);
      }
      const starAngle = -Math.PI * 0.78 + Math.sin(this.elapsed * 0.35) * 0.08;
      const starX = cx + Math.cos(starAngle) * R * 1.48;
      const starY = cy + Math.sin(starAngle) * R * 1.18;
      this.nebulaRingGfx.fillStyle(palette.starColor, 0.2);
      this.nebulaRingGfx.fillCircle(starX, starY, 24 + Math.sin(this.elapsed * 3) * 3);
      this.nebulaRingGfx.fillStyle(palette.starColor, 0.5);
      this.nebulaRingGfx.fillCircle(starX, starY, 13);
      this.nebulaRingGfx.fillStyle(16777215, 0.95);
      this.nebulaRingGfx.fillCircle(starX, starY, 7);
      this.fxGfx.clear();
      const sparkleColor = import_phaser.default.Display.Color.HexStringToColor(palette.mantleSparkle).color;
      const activeCount = Math.floor(this.sparkles.length * clamp(sparkleIntensity + 0.15, 0.25, 1));
      for (let i = 0; i < activeCount; i++) {
        const s = this.sparkles[i];
        const twinkle = 0.5 + 0.5 * Math.sin(this.elapsed * s.speed + s.phase);
        if (twinkle < 0.35) continue;
        const alpha = (twinkle - 0.35) / 0.65 * sparkleIntensity;
        const sx = cx + Math.cos(s.angle) * R * s.radiusFrac;
        const sy = cy + Math.sin(s.angle) * R * s.radiusFrac;
        const sz = s.size * (0.7 + twinkle * 0.6);
        this.fxGfx.fillStyle(sparkleColor, alpha);
        this.fxGfx.fillRect(sx - sz, sy - 0.8, sz * 2, 1.6);
        this.fxGfx.fillRect(sx - 0.8, sy - sz, 1.6, sz * 2);
        this.fxGfx.fillStyle(16777215, alpha);
        this.fxGfx.fillCircle(sx, sy, sz * 0.35);
      }
      if (this.synthesisFlash > 0) {
        this.fxGfx.lineStyle(4 * this.synthesisFlash, 16777215, this.synthesisFlash * 0.85);
        this.fxGfx.strokeCircle(cx, cy, this.shockwaveRadius);
        this.fxGfx.lineStyle(2.5 * this.synthesisFlash, palette.nebulaTint, this.synthesisFlash * 0.7);
        this.fxGfx.strokeCircle(cx, cy, this.shockwaveRadius * 0.82);
      }
      for (const b of this.bursts) {
        const a2 = clamp(b.life / b.maxLife, 0, 1);
        this.fxGfx.fillStyle(b.color, a2);
        this.fxGfx.fillCircle(b.x, b.y, b.size * a2);
      }
      this.calloutGfx.clear();
      if (this.isTitleMode) {
        this.calloutLabel.setVisible(false);
        return;
      }
      const focusLayer = this.hoveredLayer ?? this.selectedLayer;
      const [rMin, rMax] = LAYER_RADII[focusLayer];
      const midR = R * ((rMin + rMax) * 0.5);
      const angleByLayer = {
        core: -0.22,
        mantle: -0.58,
        crust: -0.95,
        surface: -1.28
      };
      const a = angleByLayer[focusLayer];
      const ax = cx + Math.cos(a) * midR;
      const ay = cy + Math.sin(a) * midR;
      const ex = cx + Math.cos(a) * (R + 24);
      const ey = cy + Math.sin(a) * (R + 24);
      const lx = ex + (ex >= cx ? 14 : -14);
      this.calloutGfx.lineStyle(2, 16771461, 0.92);
      this.calloutGfx.beginPath();
      this.calloutGfx.moveTo(ax, ay);
      this.calloutGfx.lineTo(ex, ey);
      this.calloutGfx.lineTo(lx, ey);
      this.calloutGfx.strokePath();
      this.calloutGfx.fillStyle(16771461, 1);
      this.calloutGfx.fillCircle(ax, ay, 4);
      const layerInfo = this.recipe.layers[focusLayer];
      this.calloutLabel.setVisible(true);
      this.calloutLabel.setText(`${layerInfo.title.replace("Planetary ", "")}: ${layerInfo.formula}`);
      this.calloutLabel.setOrigin(ex >= cx ? 0 : 1, 0.5);
      this.calloutLabel.setPosition(
        clamp(lx + (ex >= cx ? 4 : -4), 12, this.scale.width - 14),
        clamp(ey, 64, this.scale.height - 64)
      );
    }
  };

  // src/ui/LabUI.ts
  var LabUI = class {
    cb;
    events;
    titleOverlay;
    hudRoot;
    startBtn;
    coSlider;
    mgsiSlider;
    coValEl;
    mgsiValEl;
    coTagEl;
    mgsiTagEl;
    zoneHabBtn;
    zoneHotBtn;
    synthBtn;
    planetClassEl;
    planetTaglineEl;
    diamondStatEl;
    mineralBarsEl;
    layerTitleEl;
    layerFormulaEl;
    layerSummaryEl;
    layerWhyEl;
    layerFactEl;
    layerPills;
    missionBadgeEl;
    missionTitleEl;
    missionGoalEl;
    scoreEl;
    muteBtn;
    btnSpectrum;
    btnPhase;
    btnGlossary;
    btnHelp;
    tutorialCard;
    tutStepBadge;
    tutTitle;
    tutBody;
    tutNextBtn;
    tutSkipBtn;
    conceptModal;
    conceptTag;
    conceptTitle;
    conceptDef;
    conceptHow;
    conceptAnalogy;
    conceptCloseBtn;
    toolModal;
    toolModalTitle;
    toolModalBody;
    toolModalCloseBtn;
    toastEl;
    toastTimer = null;
    currentRecipe;
    currentLayer = "mantle";
    tutorialStep = -1;
    activeTool = null;
    lastSave;
    constructor(events, cb) {
      this.events = events;
      this.cb = cb;
      this.titleOverlay = document.getElementById("title-overlay");
      this.hudRoot = document.getElementById("hud-root");
      this.startBtn = document.getElementById("btn-start");
      this.coSlider = document.getElementById("slider-co");
      this.mgsiSlider = document.getElementById("slider-mgsi");
      this.coValEl = document.getElementById("val-co");
      this.mgsiValEl = document.getElementById("val-mgsi");
      this.coTagEl = document.getElementById("tag-co");
      this.mgsiTagEl = document.getElementById("tag-mgsi");
      this.zoneHabBtn = document.getElementById("btn-zone-hab");
      this.zoneHotBtn = document.getElementById("btn-zone-hot");
      this.synthBtn = document.getElementById("btn-synthesize");
      this.planetClassEl = document.getElementById("planet-class-name");
      this.planetTaglineEl = document.getElementById("planet-class-tagline");
      this.diamondStatEl = document.getElementById("diamond-stat");
      this.mineralBarsEl = document.getElementById("mineral-bars");
      this.layerTitleEl = document.getElementById("layer-title");
      this.layerFormulaEl = document.getElementById("layer-formula");
      this.layerSummaryEl = document.getElementById("layer-summary");
      this.layerWhyEl = document.getElementById("layer-why");
      this.layerFactEl = document.getElementById("layer-fact");
      this.layerPills = document.querySelectorAll(".layer-pill");
      this.missionBadgeEl = document.getElementById("mission-badge");
      this.missionTitleEl = document.getElementById("mission-title");
      this.missionGoalEl = document.getElementById("mission-goal");
      this.scoreEl = document.getElementById("score-val");
      this.muteBtn = document.getElementById("btn-mute");
      this.btnSpectrum = document.getElementById("btn-tool-spectrum");
      this.btnPhase = document.getElementById("btn-tool-phase");
      this.btnGlossary = document.getElementById("btn-tool-glossary");
      this.btnHelp = document.getElementById("btn-help");
      this.tutorialCard = document.getElementById("tutorial-card");
      this.tutStepBadge = document.getElementById("tut-step-badge");
      this.tutTitle = document.getElementById("tut-title");
      this.tutBody = document.getElementById("tut-body");
      this.tutNextBtn = document.getElementById("btn-tut-next");
      this.tutSkipBtn = document.getElementById("btn-tut-skip");
      this.conceptModal = document.getElementById("concept-modal");
      this.conceptTag = document.getElementById("concept-tag");
      this.conceptTitle = document.getElementById("concept-title");
      this.conceptDef = document.getElementById("concept-def");
      this.conceptHow = document.getElementById("concept-how");
      this.conceptAnalogy = document.getElementById("concept-analogy");
      this.conceptCloseBtn = document.getElementById("btn-concept-close");
      this.toolModal = document.getElementById("tool-modal");
      this.toolModalTitle = document.getElementById("tool-modal-title");
      this.toolModalBody = document.getElementById("tool-modal-body");
      this.toolModalCloseBtn = document.getElementById("btn-tool-close");
      this.toastEl = document.getElementById("lab-toast");
      this.bindEvents();
    }
    bindEvents() {
      this.startBtn.addEventListener("click", () => {
        this.cb.onStartGame();
      });
      const emitRatios = () => {
        const co = parseFloat(this.coSlider.value);
        const mgsi = parseFloat(this.mgsiSlider.value);
        const zone = this.zoneHotBtn.classList.contains("active") ? "hot" : "habitable";
        this.cb.onParamsChange({ co, mgsi, zone });
      };
      this.coSlider.addEventListener("input", emitRatios);
      this.mgsiSlider.addEventListener("input", emitRatios);
      this.zoneHabBtn.addEventListener("click", () => {
        this.cb.onClickAudio();
        this.zoneHabBtn.classList.add("active");
        this.zoneHotBtn.classList.remove("active");
        emitRatios();
      });
      this.zoneHotBtn.addEventListener("click", () => {
        this.cb.onClickAudio();
        this.zoneHotBtn.classList.add("active");
        this.zoneHabBtn.classList.remove("active");
        emitRatios();
      });
      this.synthBtn.addEventListener("click", () => {
        this.cb.onSynthesize();
      });
      this.layerPills.forEach((pill) => {
        pill.addEventListener("click", () => {
          const layer = pill.dataset.layer;
          if (layer) this.cb.onSelectLayer(layer);
        });
      });
      this.muteBtn.addEventListener("click", () => {
        const muted = this.cb.onToggleMute();
        this.updateMuteButton(muted);
      });
      this.btnHelp.addEventListener("click", () => {
        this.cb.onClickAudio();
        this.startTutorial();
      });
      this.btnSpectrum.addEventListener("click", () => {
        this.cb.onClickAudio();
        if (!this.lastSave?.unlockedSpectrum) {
          this.showToast("Complete Mission 2 (Cross the Carbon Threshold) to unlock the Spectrum Analyzer!");
          return;
        }
        this.openToolModal("spectrum");
      });
      this.btnPhase.addEventListener("click", () => {
        this.cb.onClickAudio();
        if (!this.lastSave?.unlockedPhase) {
          this.showToast("Complete Mission 3 (Diamond-Mantle World) to unlock the Mineral Phase Diagram!");
          return;
        }
        this.openToolModal("phase");
      });
      this.btnGlossary.addEventListener("click", () => {
        this.cb.onClickAudio();
        this.openToolModal("glossary");
      });
      this.tutNextBtn.addEventListener("click", () => {
        this.cb.onClickAudio();
        this.advanceTutorial();
      });
      this.tutSkipBtn.addEventListener("click", () => {
        this.cb.onClickAudio();
        this.endTutorial();
      });
      this.conceptCloseBtn.addEventListener("click", () => {
        this.cb.onClickAudio();
        this.conceptModal.classList.add("hidden");
      });
      this.toolModalCloseBtn.addEventListener("click", () => {
        this.cb.onClickAudio();
        this.activeTool = null;
        this.toolModal.classList.add("hidden");
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          this.conceptModal.classList.add("hidden");
          this.toolModal.classList.add("hidden");
          this.activeTool = null;
        }
      });
    }
    setReady() {
      this.startBtn.disabled = false;
      this.startBtn.textContent = "Start Lab";
    }
    showGameplay() {
      this.titleOverlay.classList.add("hidden");
      this.hudRoot.classList.remove("hidden");
    }
    updateMuteButton(muted) {
      this.muteBtn.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      this.muteBtn.title = muted ? "Unmute Audio" : "Mute Audio";
    }
    renderRecipe(recipe, selectedLayer) {
      this.currentRecipe = recipe;
      this.currentLayer = selectedLayer;
      const { co, mgsi, zone } = recipe.params;
      this.coSlider.value = co.toFixed(2);
      this.mgsiSlider.value = mgsi.toFixed(2);
      this.coValEl.textContent = co.toFixed(2);
      this.mgsiValEl.textContent = mgsi.toFixed(2);
      this.zoneHabBtn.classList.toggle("active", zone === "habitable");
      this.zoneHotBtn.classList.toggle("active", zone === "hot");
      if (recipe.regime === "carbon") {
        this.coTagEl.textContent = "Carbon World";
        this.coTagEl.className = "ratio-chip carbon";
      } else if (recipe.regime === "transition") {
        this.coTagEl.textContent = "Transition Zone";
        this.coTagEl.className = "ratio-chip transition";
      } else {
        this.coTagEl.textContent = Math.abs(co - SOLAR_CO) <= 0.05 ? "Solar Silicate" : "Silicate Rock";
        this.coTagEl.className = "ratio-chip silicate";
      }
      if (mgsi >= 1.25) {
        this.mgsiTagEl.textContent = "Olivine-Rich";
        this.mgsiTagEl.className = "ratio-chip olivine";
      } else if (mgsi <= 0.85) {
        this.mgsiTagEl.textContent = "Pyroxene-Rich";
        this.mgsiTagEl.className = "ratio-chip pyroxene";
      } else {
        this.mgsiTagEl.textContent = "Balanced Mantle";
        this.mgsiTagEl.className = "ratio-chip balanced";
      }
      this.planetClassEl.textContent = recipe.planetClass;
      this.planetTaglineEl.textContent = recipe.tagline;
      if (recipe.diamondThicknessKm > 0) {
        this.diamondStatEl.textContent = `\u{1F48E} Diamond Mantle: ~${recipe.diamondThicknessKm} km`;
        this.diamondStatEl.className = "diamond-pill active";
      } else {
        this.diamondStatEl.textContent = `\u{1FAA8} Quartz Crust: ~${recipe.quartzPercent}% SiO\u2082`;
        this.diamondStatEl.className = "diamond-pill silicate";
      }
      this.mineralBarsEl.innerHTML = recipe.minerals.map(
        (m) => `
        <div class="mineral-chip">
          <span class="mineral-dot" style="background:${m.color}"></span>
          <span class="mineral-name">${m.name}</span>
          <span class="mineral-pct">${m.percent}%</span>
        </div>`
      ).join("");
      this.renderLayerCard(recipe, selectedLayer);
      if (this.activeTool === "spectrum") {
        this.drawSpectrumCanvas();
      } else if (this.activeTool === "phase") {
        this.drawPhaseDiagramCanvas();
      }
    }
    renderLayerCard(recipe, layer) {
      this.currentLayer = layer;
      const info = recipe.layers[layer];
      this.layerTitleEl.textContent = `${info.title} \u2014 ${info.mineralHeadline}`;
      this.layerFormulaEl.textContent = info.formula;
      this.layerFormulaEl.style.borderColor = info.badgeColor;
      this.layerFormulaEl.style.color = info.badgeColor;
      this.layerSummaryEl.textContent = info.summary;
      this.layerWhyEl.textContent = info.whyItFormed;
      this.layerFactEl.textContent = info.realWorldFact;
      this.layerPills.forEach((pill) => {
        pill.classList.toggle("active", pill.dataset.layer === layer);
      });
    }
    renderProgress(save, activeMission) {
      this.lastSave = save;
      this.scoreEl.textContent = `${save.score} pts`;
      if (activeMission) {
        this.missionBadgeEl.textContent = `MISSION ${activeMission.number}/${MISSIONS.length}`;
        this.missionTitleEl.textContent = activeMission.title;
        this.missionGoalEl.textContent = activeMission.shortGoal;
      } else {
        this.missionBadgeEl.textContent = "FREE FORGE";
        this.missionTitleEl.textContent = "Master Cosmochemist!";
        this.missionGoalEl.textContent = "All 5 missions complete \u2014 experiment freely!";
      }
      this.btnSpectrum.classList.toggle("locked", !save.unlockedSpectrum);
      this.btnSpectrum.textContent = save.unlockedSpectrum ? "\u{1F308} Spectrum" : "\u{1F512} Spectrum";
      this.btnPhase.classList.toggle("locked", !save.unlockedPhase);
      this.btnPhase.textContent = save.unlockedPhase ? "\u{1F5FA} Phase Map" : "\u{1F512} Phase Map";
    }
    startTutorial() {
      this.tutorialStep = 0;
      this.renderTutorialStep();
    }
    getTutorialStep() {
      return this.tutorialStep;
    }
    advanceTutorial() {
      if (this.tutorialStep + 1 >= TUTORIAL_STEPS.length) {
        this.endTutorial();
      } else {
        this.tutorialStep += 1;
        this.renderTutorialStep();
      }
    }
    endTutorial() {
      this.tutorialStep = -1;
      this.clearTutorialHighlights();
      this.tutorialCard.classList.add("hidden");
      this.cb.onTutorialComplete();
    }
    clearTutorialHighlights() {
      document.querySelectorAll(".tut-highlight").forEach((el) => el.classList.remove("tut-highlight"));
    }
    renderTutorialStep() {
      const step = TUTORIAL_STEPS[this.tutorialStep];
      if (!step) return;
      this.clearTutorialHighlights();
      this.tutorialCard.classList.remove("hidden");
      this.tutStepBadge.textContent = `GUIDE ${this.tutorialStep + 1} / ${TUTORIAL_STEPS.length}`;
      this.tutTitle.textContent = step.title;
      this.tutBody.textContent = step.body;
      this.tutNextBtn.textContent = this.tutorialStep === TUTORIAL_STEPS.length - 1 ? "Start Forging!" : "Next \u2192";
      const target = document.querySelector(step.targetSelector);
      if (target) {
        target.classList.add("tut-highlight");
      }
    }
    showConceptPopup(concept) {
      if (this.tutorialStep >= 0) return;
      this.conceptTag.textContent = concept.tag;
      this.conceptTitle.textContent = concept.title;
      this.conceptDef.textContent = concept.plainDefinition;
      this.conceptHow.textContent = concept.howItWorks;
      this.conceptAnalogy.textContent = concept.kitchenAnalogy;
      this.conceptModal.classList.remove("hidden");
    }
    showToast(msg, isSuccess = false) {
      this.toastEl.textContent = msg;
      this.toastEl.classList.toggle("success", isSuccess);
      this.toastEl.classList.remove("hidden");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.toastEl.classList.add("hidden");
      }, 3400);
    }
    openToolModal(tool) {
      this.activeTool = tool;
      this.toolModal.classList.remove("hidden");
      if (tool === "spectrum") {
        this.toolModalTitle.textContent = "\u{1F308} Stellar Spectrum Analyzer";
        this.toolModalBody.innerHTML = `
        <p class="tool-intro">Astronomers measure a star's <strong>C/O</strong> and <strong>Mg/Si</strong> ratios from dark absorption lines in its starlight. Select a real star below to load its nebula recipe into the Forge!</p>
        <div class="spectrum-wrap">
          <canvas id="spectrum-canvas" width="540" height="120"></canvas>
          <div class="spectrum-axis">
            <span>400 nm (Violet)</span>
            <span>518 nm Mg</span>
            <span>615 nm O</span>
            <span>658 nm C</span>
            <span>700 nm (Red)</span>
          </div>
        </div>
        <div class="star-preset-grid">
          ${STAR_PRESETS.map(
          (s) => `
            <button class="star-preset-btn" data-star="${s.id}">
              <div class="star-preset-top">
                <strong>${s.name}</strong>
                <span>C/O ${s.co.toFixed(2)} \xB7 Mg/Si ${s.mgsi.toFixed(2)}</span>
              </div>
              <div class="star-preset-note">${s.note}</div>
            </button>`
        ).join("")}
        </div>
      `;
        this.drawSpectrumCanvas();
        this.toolModalBody.querySelectorAll(".star-preset-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            const id = btn.dataset.star;
            const preset = STAR_PRESETS.find((s) => s.id === id);
            if (preset) {
              this.cb.onClickAudio();
              this.cb.onSelectStarPreset(preset.co, preset.mgsi, preset.zone);
              this.showToast(`Loaded ${preset.name} ratios into the Nebula Forge!`, true);
              this.activeTool = null;
              this.toolModal.classList.add("hidden");
            }
          });
        });
      } else if (tool === "phase") {
        this.toolModalTitle.textContent = "\u{1F5FA} Cosmochemistry Mineral Phase Diagram";
        this.toolModalBody.innerHTML = `
        <p class="tool-intro">This scientific map plots <strong>C/O Ratio</strong> (left to right) against <strong>Mg/Si Ratio</strong> (bottom to top). <strong>Tap anywhere on the chart</strong> to dial your nebula straight to that mineral zone!</p>
        <div class="phase-wrap">
          <canvas id="phase-canvas" width="520" height="270"></canvas>
        </div>
      `;
        this.drawPhaseDiagramCanvas();
        const canvas = document.getElementById("phase-canvas");
        if (canvas) {
          canvas.addEventListener("click", (ev) => {
            const rect = canvas.getBoundingClientRect();
            const nx = (ev.clientX - rect.left) / rect.width;
            const ny = (ev.clientY - rect.top) / rect.height;
            const padL = 52 / 520;
            const padR = 18 / 520;
            const padT = 18 / 270;
            const padB = 38 / 270;
            const u = Math.max(0, Math.min(1, (nx - padL) / (1 - padL - padR)));
            const v = Math.max(0, Math.min(1, 1 - (ny - padT) / (1 - padT - padB)));
            const co = Math.round((0.3 + u * 0.9) * 100) / 100;
            const mgsi = Math.round((0.6 + v * 1) * 100) / 100;
            this.cb.onClickAudio();
            this.cb.onSelectStarPreset(co, mgsi, this.currentRecipe.params.zone);
            this.drawPhaseDiagramCanvas();
          });
        }
      } else {
        this.toolModalTitle.textContent = "\u{1F4D6} Cosmochemistry Field Guide";
        const seen = new Set(this.lastSave?.seenConcepts ?? []);
        this.toolModalBody.innerHTML = `
        <p class="tool-intro">Plain-language K\u201312 glossary of every planetary chemistry rule and mineral you have discovered.</p>
        <div class="glossary-list">
          ${Object.values(CONCEPTS).map((c) => {
          const unlocked = seen.has(c.id);
          return `
                <div class="glossary-item ${unlocked ? "" : "locked"}">
                  <div class="glossary-tag">${c.tag}</div>
                  <h4>${unlocked ? c.title : "\u{1F512} Undiscovered Concept"}</h4>
                  <p>${unlocked ? c.plainDefinition : "Keep experimenting with C/O, Mg/Si, and missions to discover this concept!"}</p>
                  ${unlocked ? `<p class="glossary-analogy">\u{1F4A1} <em>${c.kitchenAnalogy}</em></p>` : ""}
                </div>`;
        }).join("")}
        </div>
      `;
      }
    }
    drawSpectrumCanvas() {
      const canvas = document.getElementById("spectrum-canvas");
      if (!canvas || !this.currentRecipe) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const W = canvas.width;
      const H = canvas.height;
      const { co, mgsi } = this.currentRecipe.params;
      const grad = ctx.createLinearGradient(0, 0, W, 0);
      grad.addColorStop(0, "#4d28b5");
      grad.addColorStop(0.18, "#2866e8");
      grad.addColorStop(0.36, "#23c4c4");
      grad.addColorStop(0.52, "#4ad64a");
      grad.addColorStop(0.68, "#f0dc32");
      grad.addColorStop(0.84, "#f27824");
      grad.addColorStop(1, "#b51d2a");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      const lines = [
        { x: 0.22, label: "Si I", strength: Math.max(0.25, 1 - (mgsi - 0.6) * 0.55) },
        { x: 0.39, label: "Mg I", strength: Math.min(1, 0.3 + (mgsi - 0.6) * 0.68) },
        { x: 0.57, label: "O I", strength: Math.max(0.18, 1.05 - co * 0.68) },
        { x: 0.72, label: "O I", strength: Math.max(0.18, 1 - co * 0.65) },
        { x: 0.86, label: "C I", strength: Math.min(1, 0.15 + (co - 0.25) * 0.88) },
        { x: 0.91, label: "C\u2082", strength: Math.min(1, Math.max(0.05, (co - 0.62) * 1.45)) }
      ];
      for (const l of lines) {
        const px = l.x * W;
        const lw = 2 + l.strength * 7;
        ctx.fillStyle = `rgba(6, 10, 22, ${0.45 + l.strength * 0.52})`;
        ctx.fillRect(px - lw / 2, 0, lw, H);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 12px SpaceMono, monospace";
        ctx.textAlign = "center";
        ctx.fillText(l.label, px, 18);
      }
    }
    drawPhaseDiagramCanvas() {
      const canvas = document.getElementById("phase-canvas");
      if (!canvas || !this.currentRecipe) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const W = canvas.width;
      const H = canvas.height;
      const padL = 52;
      const padR = 18;
      const padT = 18;
      const padB = 38;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;
      const xOfCo = (co) => padL + (co - 0.3) / 0.9 * plotW;
      const yOfMgSi = (mgsi) => padT + (1 - (mgsi - 0.6) / 1) * plotH;
      ctx.fillStyle = "#0a1224";
      ctx.fillRect(0, 0, W, H);
      const x75 = xOfCo(0.75);
      const x85 = xOfCo(0.85);
      const y10 = yOfMgSi(1.05);
      ctx.fillStyle = "rgba(72, 168, 108, 0.32)";
      ctx.fillRect(padL, padT, x75 - padL, y10 - padT);
      ctx.fillStyle = "rgba(214, 118, 62, 0.34)";
      ctx.fillRect(padL, y10, x75 - padL, padT + plotH - y10);
      ctx.fillStyle = "rgba(224, 178, 72, 0.32)";
      ctx.fillRect(x75, padT, x85 - x75, plotH);
      ctx.fillStyle = "rgba(64, 214, 224, 0.30)";
      ctx.fillRect(x85, padT, padL + plotW - x85, plotH);
      const x80 = xOfCo(CARBON_THRESHOLD_CO);
      ctx.strokeStyle = "#ffdf75";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(x80, padT);
      ctx.lineTo(x80, padT + plotH);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#e7f4ff";
      ctx.font = "bold 12px ChakraPetch, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("OLIVINE SILICATE", (padL + x75) / 2, padT + 42);
      ctx.fillText("PYROXENE / QUARTZ", (padL + x75) / 2, y10 + 54);
      ctx.fillText("DIAMOND & SiC", (x85 + padL + plotW) / 2, padT + plotH * 0.5);
      const sx = xOfCo(SOLAR_CO);
      const sy = yOfMgSi(1.05);
      ctx.fillStyle = "#ffe066";
      ctx.beginPath();
      ctx.arc(sx, sy, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "bold 11px SpaceMono, monospace";
      ctx.fillText("\u2600 Sun", sx, sy - 9);
      const px = xOfCo(this.currentRecipe.params.co);
      const py = yOfMgSi(this.currentRecipe.params.mgsi);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#72efdd";
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#6c85b0";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(padL, padT, plotW, plotH);
      ctx.fillStyle = "#b9cde8";
      ctx.font = "12px SpaceMono, monospace";
      ctx.textAlign = "center";
      ctx.fillText("C/O Ratio (0.30 \u2192 1.20)   [0.80 = Carbon Threshold]", padL + plotW / 2, H - 10);
      ctx.save();
      ctx.translate(16, padT + plotH / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText("Mg/Si (0.60 \u2192 1.60)", 0, 0);
      ctx.restore();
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
  var LabAudio = class {
    audio;
    loaded = false;
    loadingPromise = null;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "nebula_ratio_forge_muted",
        defaultSfxMinGapMs: 40
      });
    }
    unlockAndStart() {
      this.audio.unlock();
      if (!this.loadingPromise) {
        this.loadingPromise = this.audio.load({
          bgm: "assets/audio/cosmic_lab_bgm.mp3",
          dial: "assets/audio/dial_tick.wav",
          click: "assets/audio/ui_click.wav",
          inspect: "assets/audio/layer_inspect.wav",
          discovery: "assets/audio/discovery_pop.wav",
          synthesize: "assets/audio/synthesize.wav",
          mission: "assets/audio/mission_complete.wav"
        }).then(() => {
          this.loaded = true;
          if (!this.bgmStarted) {
            this.bgmStarted = true;
            this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
          }
        }).catch(() => {
        });
      } else if (this.loaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playDial(pitch = 1) {
      if (!this.loaded) return;
      this.audio.playSfx("dial", { volume: 0.35, rate: pitch, minGapMs: 55 });
    }
    playClick() {
      if (!this.loaded) return;
      this.audio.playSfx("click", { volume: 0.45, jitter: 0.04, minGapMs: 40 });
    }
    playInspect(layerIndex = 0) {
      if (!this.loaded) return;
      const rates = [0.85, 1, 1.15, 1.32];
      this.audio.playSfx("inspect", { volume: 0.55, rate: rates[layerIndex % rates.length], minGapMs: 70 });
    }
    playDiscovery() {
      if (!this.loaded) return;
      this.audio.playSfx("discovery", { volume: 0.62, minGapMs: 120 });
    }
    playSynthesize() {
      if (!this.loaded) return;
      this.audio.playSfx("synthesize", { volume: 0.72, minGapMs: 200 });
    }
    playMissionComplete() {
      if (!this.loaded) return;
      this.audio.playSfx("mission", { volume: 0.75, minGapMs: 250 });
    }
    toggleMute() {
      this.audio.unlock();
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/main.ts
  var SAVE_KEY = "nebula_ratio_forge_v1";
  var DEFAULT_SAVE = {
    score: 0,
    completedMissions: [],
    seenConcepts: [],
    tutorialDone: false,
    synthesizedCount: 0,
    unlockedSpectrum: false,
    unlockedPhase: false,
    lastParams: { co: 0.55, mgsi: 1.05, zone: "habitable" }
  };
  var NebulaRatioForgeApp = class {
    events = new eventemitter3_default();
    audio = new LabAudio();
    ui;
    phaserGame;
    scene = null;
    screen = "title";
    save = { ...DEFAULT_SAVE, lastParams: { ...DEFAULT_SAVE.lastParams } };
    params = { co: 0.55, mgsi: 1.05, zone: "habitable" };
    recipe = computePlanetRecipe(0.55, 1.05, "habitable");
    selectedLayer = "mantle";
    constructor() {
      this.ui = new LabUI(this.events, {
        onStartGame: () => this.startGame(),
        onParamsChange: (p) => this.updateParams(p, true),
        onSynthesize: () => this.synthesizePlanet(),
        onSelectLayer: (layer) => this.selectLayer(layer, true),
        onToggleMute: () => this.audio.toggleMute(),
        onTutorialComplete: () => {
          this.save.tutorialDone = true;
          this.persist();
          this.maybeTriggerConcept("silicate_basics");
        },
        onSelectStarPreset: (co, mgsi, zone) => {
          this.updateParams({ co, mgsi, zone }, true);
        },
        onClickAudio: () => this.audio.playClick()
      });
      this.events.on("scene:ready", () => {
        this.scene = this.phaserGame.scene.getScene("PlanetLabScene");
        this.ui.setReady();
        this.syncHandle();
      });
      this.events.on("canvas:layerClicked", (layer) => {
        this.selectLayer(layer, true);
      });
      this.init();
    }
    async init() {
      try {
        await document.fonts.ready;
      } catch {
      }
      try {
        const loaded = await loadState(SAVE_KEY, DEFAULT_SAVE);
        if (loaded && typeof loaded.score === "number") {
          this.save = {
            ...DEFAULT_SAVE,
            ...loaded,
            completedMissions: Array.isArray(loaded.completedMissions) ? loaded.completedMissions : [],
            seenConcepts: Array.isArray(loaded.seenConcepts) ? loaded.seenConcepts : [],
            lastParams: loaded.lastParams ?? { ...DEFAULT_SAVE.lastParams }
          };
          this.params = { ...this.save.lastParams };
          this.recipe = computePlanetRecipe(this.params.co, this.params.mgsi, this.params.zone);
        }
      } catch {
      }
      this.ui.updateMuteButton(this.audio.isMuted());
      this.ui.renderRecipe(this.recipe, this.selectedLayer);
      this.ui.renderProgress(this.save, this.getActiveMission());
      const container = document.getElementById("game-container");
      this.phaserGame = new import_phaser2.default.Game({
        type: import_phaser2.default.AUTO,
        parent: container,
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#070b17",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          autoCenter: import_phaser2.default.Scale.NO_CENTER
        },
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        scene: [PlanetLabScene]
      });
      this.phaserGame.scene.start("PlanetLabScene", {
        events: this.events,
        recipe: this.recipe,
        titleMode: true
      });
      const canvas = this.phaserGame.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
      this.registerWindowHandle();
    }
    getActiveMission() {
      return MISSIONS.find((m) => !this.save.completedMissions.includes(m.id)) ?? null;
    }
    startGame() {
      this.audio.unlockAndStart();
      this.audio.playClick();
      this.screen = "playing";
      this.ui.showGameplay();
      this.events.emit("mode:title", false);
      this.events.emit("recipe:updated", this.recipe);
      this.ui.renderRecipe(this.recipe, this.selectedLayer);
      this.ui.renderProgress(this.save, this.getActiveMission());
      if (!this.save.tutorialDone) {
        this.ui.startTutorial();
      }
      this.syncHandle();
    }
    updateParams(next, fromUser = false) {
      const prevRegime = this.recipe.regime;
      this.params = {
        co: Math.round(Math.max(0.3, Math.min(1.2, next.co)) * 100) / 100,
        mgsi: Math.round(Math.max(0.6, Math.min(1.6, next.mgsi)) * 100) / 100,
        zone: next.zone
      };
      this.recipe = computePlanetRecipe(this.params.co, this.params.mgsi, this.params.zone);
      this.save.lastParams = { ...this.params };
      if (fromUser) {
        const pitch = 0.8 + (this.params.co - 0.3) / 0.9 * 0.55;
        this.audio.playDial(pitch);
      }
      this.events.emit("recipe:updated", this.recipe);
      this.ui.renderRecipe(this.recipe, this.selectedLayer);
      if (this.screen === "playing") {
        if (this.recipe.regime === "carbon" && prevRegime !== "carbon") {
          this.maybeTriggerConcept("carbon_threshold");
        } else if (this.recipe.regime === "transition" && prevRegime !== "transition") {
          this.maybeTriggerConcept("transition_zone");
        } else if (this.params.mgsi >= 1.32 || this.params.mgsi <= 0.82) {
          this.maybeTriggerConcept("mgsi_balance");
        }
      }
      this.syncHandle();
    }
    selectLayer(layer, playSfx = false) {
      this.selectedLayer = layer;
      if (playSfx) {
        const order = ["core", "mantle", "crust", "surface"];
        this.audio.playInspect(order.indexOf(layer));
      }
      this.events.emit("layer:selected", layer);
      this.ui.renderLayerCard(this.recipe, layer);
      this.syncHandle();
    }
    synthesizePlanet() {
      if (this.screen !== "playing") return;
      this.audio.unlockAndStart();
      this.save.synthesizedCount += 1;
      const activeMission = this.getActiveMission();
      let missionWon = false;
      if (activeMission && activeMission.check(this.params, this.recipe)) {
        missionWon = true;
        this.save.completedMissions.push(activeMission.id);
        this.save.score += activeMission.rewardPoints;
        let unlockMsg = "";
        if (activeMission.unlockTool === "spectrum") {
          this.save.unlockedSpectrum = true;
          unlockMsg = " Unlocked Stellar Spectrum Analyzer!";
          this.maybeTriggerConcept("tool_spectrum");
        } else if (activeMission.unlockTool === "phase") {
          this.save.unlockedPhase = true;
          unlockMsg = " Unlocked Mineral Phase Diagram!";
          this.maybeTriggerConcept("tool_phase");
        }
        this.audio.playMissionComplete();
        this.ui.showToast(
          `\u2605 Mission ${activeMission.number} Complete! +${activeMission.rewardPoints} pts.${unlockMsg}`,
          true
        );
      } else {
        this.save.score += 15;
        this.audio.playSynthesize();
        if (activeMission) {
          this.ui.showToast(
            `Synthesized ${this.recipe.planetClass}! (+15 pts) Tip: ${activeMission.hint}`
          );
        } else {
          this.ui.showToast(`Synthesized ${this.recipe.planetClass}! (+15 pts)`, true);
        }
      }
      this.events.emit("fx:synthesize", missionWon);
      this.ui.renderProgress(this.save, this.getActiveMission());
      this.persist();
      this.syncHandle();
    }
    maybeTriggerConcept(conceptId) {
      if (this.save.seenConcepts.includes(conceptId)) return;
      const def = CONCEPTS[conceptId];
      if (!def) return;
      if (this.ui.getTutorialStep() >= 0) return;
      this.save.seenConcepts.push(conceptId);
      this.save.score += 25;
      this.audio.playDiscovery();
      this.ui.showConceptPopup(def);
      this.ui.renderProgress(this.save, this.getActiveMission());
      this.persist();
    }
    persist() {
      saveState(SAVE_KEY, this.save).catch(() => {
      });
    }
    registerWindowHandle() {
      const handle = {
        state: {
          screen: this.screen,
          score: this.save.score,
          lives: 3,
          player: { x: 420, y: 360 },
          co: this.params.co,
          mgsi: this.params.mgsi,
          zone: this.params.zone,
          regime: this.recipe.regime,
          planetClass: this.recipe.planetClass,
          selectedLayer: this.selectedLayer,
          activeMissionIndex: this.save.completedMissions.length,
          completedMissions: this.save.completedMissions.length,
          tutorialStep: this.ui.getTutorialStep(),
          synthesizedCount: this.save.synthesizedCount
        },
        sim: (seconds) => {
          if (this.scene) {
            const steps = Math.max(1, Math.ceil(seconds / 0.05));
            const dt = seconds / steps;
            for (let i = 0; i < steps; i++) {
              this.scene.stepSimulation(dt);
            }
          }
          this.syncHandle();
        },
        pause: () => {
          this.phaserGame?.scene.pause("PlanetLabScene");
        },
        resume: () => {
          this.phaserGame?.scene.resume("PlanetLabScene");
        },
        setRatios: (co, mgsi, zone) => {
          this.updateParams({ co, mgsi, zone: zone ?? this.params.zone }, false);
        },
        synthesize: () => {
          this.synthesizePlanet();
        },
        selectLayer: (layer) => {
          this.selectLayer(layer, false);
        },
        startGame: () => {
          this.startGame();
        }
      };
      window.game = handle;
    }
    syncHandle() {
      if (!window.game) return;
      const center = this.scene?.getPlanetCenter() ?? { x: 420, y: 360 };
      window.game.state.screen = this.screen;
      window.game.state.score = this.save.score;
      window.game.state.player = center;
      window.game.state.co = this.params.co;
      window.game.state.mgsi = this.params.mgsi;
      window.game.state.zone = this.params.zone;
      window.game.state.regime = this.recipe.regime;
      window.game.state.planetClass = this.recipe.planetClass;
      window.game.state.selectedLayer = this.selectedLayer;
      window.game.state.activeMissionIndex = this.save.completedMissions.length;
      window.game.state.completedMissions = this.save.completedMissions.length;
      window.game.state.tutorialStep = this.ui.getTutorialStep();
      window.game.state.synthesizedCount = this.save.synthesizedCount;
    }
  };
  window.addEventListener("DOMContentLoaded", () => {
    new NebulaRatioForgeApp();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLW4yb1FRRC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9QbGFuZXRMYWJTY2VuZS50cyIsICIuLi9zcmMvZGF0YS9jb3Ntb2NoZW1pc3RyeS50cyIsICIuLi9zcmMvdWkvTGFiVUkudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgUGxhbmV0TGFiU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9QbGFuZXRMYWJTY2VuZSc7XG5pbXBvcnQgeyBMYWJVSSB9IGZyb20gJy4vdWkvTGFiVUknO1xuaW1wb3J0IHsgTGFiQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IENPTkNFUFRTLCBNSVNTSU9OUywgY29tcHV0ZVBsYW5ldFJlY2lwZSB9IGZyb20gJy4vZGF0YS9jb3Ntb2NoZW1pc3RyeSc7XG5pbXBvcnQgdHlwZSB7IEdhbWVIYW5kbGUsIExheWVySWQsIFJhdGlvUGFyYW1zLCBTYXZlRGF0YSwgU2NyZWVuU3RhdGUsIFpvbmVUeXBlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ25lYnVsYV9yYXRpb19mb3JnZV92MSc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjb3JlOiAwLFxuICBjb21wbGV0ZWRNaXNzaW9uczogW10sXG4gIHNlZW5Db25jZXB0czogW10sXG4gIHR1dG9yaWFsRG9uZTogZmFsc2UsXG4gIHN5bnRoZXNpemVkQ291bnQ6IDAsXG4gIHVubG9ja2VkU3BlY3RydW06IGZhbHNlLFxuICB1bmxvY2tlZFBoYXNlOiBmYWxzZSxcbiAgbGFzdFBhcmFtczogeyBjbzogMC41NSwgbWdzaTogMS4wNSwgem9uZTogJ2hhYml0YWJsZScgfSxcbn07XG5cbmNsYXNzIE5lYnVsYVJhdGlvRm9yZ2VBcHAge1xuICBwcml2YXRlIGV2ZW50cyA9IG5ldyBFdmVudEVtaXR0ZXIoKTtcbiAgcHJpdmF0ZSBhdWRpbyA9IG5ldyBMYWJBdWRpbygpO1xuICBwcml2YXRlIHVpOiBMYWJVSTtcbiAgcHJpdmF0ZSBwaGFzZXJHYW1lITogUGhhc2VyLkdhbWU7XG4gIHByaXZhdGUgc2NlbmU6IFBsYW5ldExhYlNjZW5lIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBzYXZlOiBTYXZlRGF0YSA9IHsgLi4uREVGQVVMVF9TQVZFLCBsYXN0UGFyYW1zOiB7IC4uLkRFRkFVTFRfU0FWRS5sYXN0UGFyYW1zIH0gfTtcbiAgcHJpdmF0ZSBwYXJhbXM6IFJhdGlvUGFyYW1zID0geyBjbzogMC41NSwgbWdzaTogMS4wNSwgem9uZTogJ2hhYml0YWJsZScgfTtcbiAgcHJpdmF0ZSByZWNpcGUgPSBjb21wdXRlUGxhbmV0UmVjaXBlKDAuNTUsIDEuMDUsICdoYWJpdGFibGUnKTtcbiAgcHJpdmF0ZSBzZWxlY3RlZExheWVyOiBMYXllcklkID0gJ21hbnRsZSc7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy51aSA9IG5ldyBMYWJVSSh0aGlzLmV2ZW50cywge1xuICAgICAgb25TdGFydEdhbWU6ICgpID0+IHRoaXMuc3RhcnRHYW1lKCksXG4gICAgICBvblBhcmFtc0NoYW5nZTogKHApID0+IHRoaXMudXBkYXRlUGFyYW1zKHAsIHRydWUpLFxuICAgICAgb25TeW50aGVzaXplOiAoKSA9PiB0aGlzLnN5bnRoZXNpemVQbGFuZXQoKSxcbiAgICAgIG9uU2VsZWN0TGF5ZXI6IChsYXllcikgPT4gdGhpcy5zZWxlY3RMYXllcihsYXllciwgdHJ1ZSksXG4gICAgICBvblRvZ2dsZU11dGU6ICgpID0+IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpLFxuICAgICAgb25UdXRvcmlhbENvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuc2F2ZS50dXRvcmlhbERvbmUgPSB0cnVlO1xuICAgICAgICB0aGlzLnBlcnNpc3QoKTtcbiAgICAgICAgLy8gR2VudGx5IHRyaWdnZXIgZmlyc3Qgc2lsaWNhdGUgY29uY2VwdCBpZiBuZXZlciBzZWVuXG4gICAgICAgIHRoaXMubWF5YmVUcmlnZ2VyQ29uY2VwdCgnc2lsaWNhdGVfYmFzaWNzJyk7XG4gICAgICB9LFxuICAgICAgb25TZWxlY3RTdGFyUHJlc2V0OiAoY28sIG1nc2ksIHpvbmUpID0+IHtcbiAgICAgICAgdGhpcy51cGRhdGVQYXJhbXMoeyBjbywgbWdzaSwgem9uZSB9LCB0cnVlKTtcbiAgICAgIH0sXG4gICAgICBvbkNsaWNrQXVkaW86ICgpID0+IHRoaXMuYXVkaW8ucGxheUNsaWNrKCksXG4gICAgfSk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbignc2NlbmU6cmVhZHknLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lID0gdGhpcy5waGFzZXJHYW1lLnNjZW5lLmdldFNjZW5lKCdQbGFuZXRMYWJTY2VuZScpIGFzIFBsYW5ldExhYlNjZW5lO1xuICAgICAgdGhpcy51aS5zZXRSZWFkeSgpO1xuICAgICAgdGhpcy5zeW5jSGFuZGxlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbignY2FudmFzOmxheWVyQ2xpY2tlZCcsIChsYXllcjogTGF5ZXJJZCkgPT4ge1xuICAgICAgdGhpcy5zZWxlY3RMYXllcihsYXllciwgdHJ1ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmluaXQoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICAvLyBXYWl0IGZvciBsb2NhbCBPRkwgZm9udHMgc28gQ2FudmFzL1BoYXNlciB0eXBvZ3JhcGh5IHJlbmRlcnMgY2xlYW5seVxuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZVxuICAgIH1cblxuICAgIC8vIEh5ZHJhdGUgc2F2ZWQgcHJvZ3Jlc3Mgc2FmZWx5XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGxvYWRlZCA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlRGF0YT4oU0FWRV9LRVksIERFRkFVTFRfU0FWRSk7XG4gICAgICBpZiAobG9hZGVkICYmIHR5cGVvZiBsb2FkZWQuc2NvcmUgPT09ICdudW1iZXInKSB7XG4gICAgICAgIHRoaXMuc2F2ZSA9IHtcbiAgICAgICAgICAuLi5ERUZBVUxUX1NBVkUsXG4gICAgICAgICAgLi4ubG9hZGVkLFxuICAgICAgICAgIGNvbXBsZXRlZE1pc3Npb25zOiBBcnJheS5pc0FycmF5KGxvYWRlZC5jb21wbGV0ZWRNaXNzaW9ucykgPyBsb2FkZWQuY29tcGxldGVkTWlzc2lvbnMgOiBbXSxcbiAgICAgICAgICBzZWVuQ29uY2VwdHM6IEFycmF5LmlzQXJyYXkobG9hZGVkLnNlZW5Db25jZXB0cykgPyBsb2FkZWQuc2VlbkNvbmNlcHRzIDogW10sXG4gICAgICAgICAgbGFzdFBhcmFtczogbG9hZGVkLmxhc3RQYXJhbXMgPz8geyAuLi5ERUZBVUxUX1NBVkUubGFzdFBhcmFtcyB9LFxuICAgICAgICB9O1xuICAgICAgICB0aGlzLnBhcmFtcyA9IHsgLi4udGhpcy5zYXZlLmxhc3RQYXJhbXMgfTtcbiAgICAgICAgdGhpcy5yZWNpcGUgPSBjb21wdXRlUGxhbmV0UmVjaXBlKHRoaXMucGFyYW1zLmNvLCB0aGlzLnBhcmFtcy5tZ3NpLCB0aGlzLnBhcmFtcy56b25lKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGxiYWNrIHRvIGRlZmF1bHQgc2F2ZVxuICAgIH1cblxuICAgIHRoaXMudWkudXBkYXRlTXV0ZUJ1dHRvbih0aGlzLmF1ZGlvLmlzTXV0ZWQoKSk7XG4gICAgdGhpcy51aS5yZW5kZXJSZWNpcGUodGhpcy5yZWNpcGUsIHRoaXMuc2VsZWN0ZWRMYXllcik7XG4gICAgdGhpcy51aS5yZW5kZXJQcm9ncmVzcyh0aGlzLnNhdmUsIHRoaXMuZ2V0QWN0aXZlTWlzc2lvbigpKTtcblxuICAgIGNvbnN0IGNvbnRhaW5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNvbnRhaW5lcicpITtcbiAgICB0aGlzLnBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgICBwYXJlbnQ6IGNvbnRhaW5lcixcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzA3MGIxNycsXG4gICAgICBzY2FsZToge1xuICAgICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgICAgfSxcbiAgICAgIHJlbmRlcjoge1xuICAgICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICAgIH0sXG4gICAgICBzY2VuZTogW1BsYW5ldExhYlNjZW5lXSxcbiAgICB9KTtcblxuICAgIHRoaXMucGhhc2VyR2FtZS5zY2VuZS5zdGFydCgnUGxhbmV0TGFiU2NlbmUnLCB7XG4gICAgICBldmVudHM6IHRoaXMuZXZlbnRzLFxuICAgICAgcmVjaXBlOiB0aGlzLnJlY2lwZSxcbiAgICAgIHRpdGxlTW9kZTogdHJ1ZSxcbiAgICB9KTtcblxuICAgIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICAgIGNvbnN0IGNhbnZhcyA9IHRoaXMucGhhc2VyR2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGdldEFjdGl2ZU1pc3Npb24oKSB7XG4gICAgcmV0dXJuIE1JU1NJT05TLmZpbmQoKG0pID0+ICF0aGlzLnNhdmUuY29tcGxldGVkTWlzc2lvbnMuaW5jbHVkZXMobS5pZCkpID8/IG51bGw7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudWkuc2hvd0dhbWVwbGF5KCk7XG4gICAgdGhpcy5ldmVudHMuZW1pdCgnbW9kZTp0aXRsZScsIGZhbHNlKTtcbiAgICB0aGlzLmV2ZW50cy5lbWl0KCdyZWNpcGU6dXBkYXRlZCcsIHRoaXMucmVjaXBlKTtcbiAgICB0aGlzLnVpLnJlbmRlclJlY2lwZSh0aGlzLnJlY2lwZSwgdGhpcy5zZWxlY3RlZExheWVyKTtcbiAgICB0aGlzLnVpLnJlbmRlclByb2dyZXNzKHRoaXMuc2F2ZSwgdGhpcy5nZXRBY3RpdmVNaXNzaW9uKCkpO1xuXG4gICAgaWYgKCF0aGlzLnNhdmUudHV0b3JpYWxEb25lKSB7XG4gICAgICB0aGlzLnVpLnN0YXJ0VHV0b3JpYWwoKTtcbiAgICB9XG4gICAgdGhpcy5zeW5jSGFuZGxlKCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlUGFyYW1zKG5leHQ6IFJhdGlvUGFyYW1zLCBmcm9tVXNlciA9IGZhbHNlKTogdm9pZCB7XG4gICAgY29uc3QgcHJldlJlZ2ltZSA9IHRoaXMucmVjaXBlLnJlZ2ltZTtcbiAgICB0aGlzLnBhcmFtcyA9IHtcbiAgICAgIGNvOiBNYXRoLnJvdW5kKE1hdGgubWF4KDAuMywgTWF0aC5taW4oMS4yLCBuZXh0LmNvKSkgKiAxMDApIC8gMTAwLFxuICAgICAgbWdzaTogTWF0aC5yb3VuZChNYXRoLm1heCgwLjYsIE1hdGgubWluKDEuNiwgbmV4dC5tZ3NpKSkgKiAxMDApIC8gMTAwLFxuICAgICAgem9uZTogbmV4dC56b25lLFxuICAgIH07XG4gICAgdGhpcy5yZWNpcGUgPSBjb21wdXRlUGxhbmV0UmVjaXBlKHRoaXMucGFyYW1zLmNvLCB0aGlzLnBhcmFtcy5tZ3NpLCB0aGlzLnBhcmFtcy56b25lKTtcbiAgICB0aGlzLnNhdmUubGFzdFBhcmFtcyA9IHsgLi4udGhpcy5wYXJhbXMgfTtcblxuICAgIGlmIChmcm9tVXNlcikge1xuICAgICAgY29uc3QgcGl0Y2ggPSAwLjggKyAoKHRoaXMucGFyYW1zLmNvIC0gMC4zKSAvIDAuOSkgKiAwLjU1O1xuICAgICAgdGhpcy5hdWRpby5wbGF5RGlhbChwaXRjaCk7XG4gICAgfVxuXG4gICAgdGhpcy5ldmVudHMuZW1pdCgncmVjaXBlOnVwZGF0ZWQnLCB0aGlzLnJlY2lwZSk7XG4gICAgdGhpcy51aS5yZW5kZXJSZWNpcGUodGhpcy5yZWNpcGUsIHRoaXMuc2VsZWN0ZWRMYXllcik7XG5cbiAgICAvLyBBdXRvLXRyaWdnZXIgZWR1Y2F0aW9uYWwgcG9wLXVwcyB3aGVuIGNyb3NzaW5nIG1ham9yIHNjaWVudGlmaWMgdGhyZXNob2xkc1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBpZiAodGhpcy5yZWNpcGUucmVnaW1lID09PSAnY2FyYm9uJyAmJiBwcmV2UmVnaW1lICE9PSAnY2FyYm9uJykge1xuICAgICAgICB0aGlzLm1heWJlVHJpZ2dlckNvbmNlcHQoJ2NhcmJvbl90aHJlc2hvbGQnKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5yZWNpcGUucmVnaW1lID09PSAndHJhbnNpdGlvbicgJiYgcHJldlJlZ2ltZSAhPT0gJ3RyYW5zaXRpb24nKSB7XG4gICAgICAgIHRoaXMubWF5YmVUcmlnZ2VyQ29uY2VwdCgndHJhbnNpdGlvbl96b25lJyk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMucGFyYW1zLm1nc2kgPj0gMS4zMiB8fCB0aGlzLnBhcmFtcy5tZ3NpIDw9IDAuODIpIHtcbiAgICAgICAgdGhpcy5tYXliZVRyaWdnZXJDb25jZXB0KCdtZ3NpX2JhbGFuY2UnKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnN5bmNIYW5kbGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RMYXllcihsYXllcjogTGF5ZXJJZCwgcGxheVNmeCA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RlZExheWVyID0gbGF5ZXI7XG4gICAgaWYgKHBsYXlTZngpIHtcbiAgICAgIGNvbnN0IG9yZGVyOiBMYXllcklkW10gPSBbJ2NvcmUnLCAnbWFudGxlJywgJ2NydXN0JywgJ3N1cmZhY2UnXTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUluc3BlY3Qob3JkZXIuaW5kZXhPZihsYXllcikpO1xuICAgIH1cbiAgICB0aGlzLmV2ZW50cy5lbWl0KCdsYXllcjpzZWxlY3RlZCcsIGxheWVyKTtcbiAgICB0aGlzLnVpLnJlbmRlckxheWVyQ2FyZCh0aGlzLnJlY2lwZSwgbGF5ZXIpO1xuICAgIHRoaXMuc3luY0hhbmRsZSgpO1xuICB9XG5cbiAgcHVibGljIHN5bnRoZXNpemVQbGFuZXQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgdGhpcy5zYXZlLnN5bnRoZXNpemVkQ291bnQgKz0gMTtcblxuICAgIGNvbnN0IGFjdGl2ZU1pc3Npb24gPSB0aGlzLmdldEFjdGl2ZU1pc3Npb24oKTtcbiAgICBsZXQgbWlzc2lvbldvbiA9IGZhbHNlO1xuXG4gICAgaWYgKGFjdGl2ZU1pc3Npb24gJiYgYWN0aXZlTWlzc2lvbi5jaGVjayh0aGlzLnBhcmFtcywgdGhpcy5yZWNpcGUpKSB7XG4gICAgICBtaXNzaW9uV29uID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2F2ZS5jb21wbGV0ZWRNaXNzaW9ucy5wdXNoKGFjdGl2ZU1pc3Npb24uaWQpO1xuICAgICAgdGhpcy5zYXZlLnNjb3JlICs9IGFjdGl2ZU1pc3Npb24ucmV3YXJkUG9pbnRzO1xuXG4gICAgICBsZXQgdW5sb2NrTXNnID0gJyc7XG4gICAgICBpZiAoYWN0aXZlTWlzc2lvbi51bmxvY2tUb29sID09PSAnc3BlY3RydW0nKSB7XG4gICAgICAgIHRoaXMuc2F2ZS51bmxvY2tlZFNwZWN0cnVtID0gdHJ1ZTtcbiAgICAgICAgdW5sb2NrTXNnID0gJyBVbmxvY2tlZCBTdGVsbGFyIFNwZWN0cnVtIEFuYWx5emVyISc7XG4gICAgICAgIHRoaXMubWF5YmVUcmlnZ2VyQ29uY2VwdCgndG9vbF9zcGVjdHJ1bScpO1xuICAgICAgfSBlbHNlIGlmIChhY3RpdmVNaXNzaW9uLnVubG9ja1Rvb2wgPT09ICdwaGFzZScpIHtcbiAgICAgICAgdGhpcy5zYXZlLnVubG9ja2VkUGhhc2UgPSB0cnVlO1xuICAgICAgICB1bmxvY2tNc2cgPSAnIFVubG9ja2VkIE1pbmVyYWwgUGhhc2UgRGlhZ3JhbSEnO1xuICAgICAgICB0aGlzLm1heWJlVHJpZ2dlckNvbmNlcHQoJ3Rvb2xfcGhhc2UnKTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5hdWRpby5wbGF5TWlzc2lvbkNvbXBsZXRlKCk7XG4gICAgICB0aGlzLnVpLnNob3dUb2FzdChcbiAgICAgICAgYFx1MjYwNSBNaXNzaW9uICR7YWN0aXZlTWlzc2lvbi5udW1iZXJ9IENvbXBsZXRlISArJHthY3RpdmVNaXNzaW9uLnJld2FyZFBvaW50c30gcHRzLiR7dW5sb2NrTXNnfWAsXG4gICAgICAgIHRydWVcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEF3YXJkIHNtYWxsIGRpc2NvdmVyeSBwb2ludHMgZm9yIHN5bnRoZXNpemluZyBuZXcgd29ybGRzXG4gICAgICB0aGlzLnNhdmUuc2NvcmUgKz0gMTU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTeW50aGVzaXplKCk7XG4gICAgICBpZiAoYWN0aXZlTWlzc2lvbikge1xuICAgICAgICB0aGlzLnVpLnNob3dUb2FzdChcbiAgICAgICAgICBgU3ludGhlc2l6ZWQgJHt0aGlzLnJlY2lwZS5wbGFuZXRDbGFzc30hICgrMTUgcHRzKSBUaXA6ICR7YWN0aXZlTWlzc2lvbi5oaW50fWBcbiAgICAgICAgKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMudWkuc2hvd1RvYXN0KGBTeW50aGVzaXplZCAke3RoaXMucmVjaXBlLnBsYW5ldENsYXNzfSEgKCsxNSBwdHMpYCwgdHJ1ZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5ldmVudHMuZW1pdCgnZng6c3ludGhlc2l6ZScsIG1pc3Npb25Xb24pO1xuICAgIHRoaXMudWkucmVuZGVyUHJvZ3Jlc3ModGhpcy5zYXZlLCB0aGlzLmdldEFjdGl2ZU1pc3Npb24oKSk7XG4gICAgdGhpcy5wZXJzaXN0KCk7XG4gICAgdGhpcy5zeW5jSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIG1heWJlVHJpZ2dlckNvbmNlcHQoY29uY2VwdElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zYXZlLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhjb25jZXB0SWQpKSByZXR1cm47XG4gICAgY29uc3QgZGVmID0gQ09OQ0VQVFNbY29uY2VwdElkXTtcbiAgICBpZiAoIWRlZikgcmV0dXJuO1xuICAgIC8vIFdhaXQgdW50aWwgdHV0b3JpYWwgZmluaXNoZXMgYmVmb3JlIG1hcmtpbmcgJiBzaG93aW5nIHBvcHVwc1xuICAgIGlmICh0aGlzLnVpLmdldFR1dG9yaWFsU3RlcCgpID49IDApIHJldHVybjtcblxuICAgIHRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMucHVzaChjb25jZXB0SWQpO1xuICAgIHRoaXMuc2F2ZS5zY29yZSArPSAyNTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlEaXNjb3ZlcnkoKTtcbiAgICB0aGlzLnVpLnNob3dDb25jZXB0UG9wdXAoZGVmKTtcbiAgICB0aGlzLnVpLnJlbmRlclByb2dyZXNzKHRoaXMuc2F2ZSwgdGhpcy5nZXRBY3RpdmVNaXNzaW9uKCkpO1xuICAgIHRoaXMucGVyc2lzdCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwZXJzaXN0KCk6IHZvaWQge1xuICAgIHNhdmVTdGF0ZShTQVZFX0tFWSwgdGhpcy5zYXZlKS5jYXRjaCgoKSA9PiB7XG4gICAgICAvLyBpZ25vcmUgc3RvcmFnZSBlcnJvcnNcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgICAgc3RhdGU6IHtcbiAgICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IHRoaXMuc2F2ZS5zY29yZSxcbiAgICAgICAgbGl2ZXM6IDMsXG4gICAgICAgIHBsYXllcjogeyB4OiA0MjAsIHk6IDM2MCB9LFxuICAgICAgICBjbzogdGhpcy5wYXJhbXMuY28sXG4gICAgICAgIG1nc2k6IHRoaXMucGFyYW1zLm1nc2ksXG4gICAgICAgIHpvbmU6IHRoaXMucGFyYW1zLnpvbmUsXG4gICAgICAgIHJlZ2ltZTogdGhpcy5yZWNpcGUucmVnaW1lLFxuICAgICAgICBwbGFuZXRDbGFzczogdGhpcy5yZWNpcGUucGxhbmV0Q2xhc3MsXG4gICAgICAgIHNlbGVjdGVkTGF5ZXI6IHRoaXMuc2VsZWN0ZWRMYXllcixcbiAgICAgICAgYWN0aXZlTWlzc2lvbkluZGV4OiB0aGlzLnNhdmUuY29tcGxldGVkTWlzc2lvbnMubGVuZ3RoLFxuICAgICAgICBjb21wbGV0ZWRNaXNzaW9uczogdGhpcy5zYXZlLmNvbXBsZXRlZE1pc3Npb25zLmxlbmd0aCxcbiAgICAgICAgdHV0b3JpYWxTdGVwOiB0aGlzLnVpLmdldFR1dG9yaWFsU3RlcCgpLFxuICAgICAgICBzeW50aGVzaXplZENvdW50OiB0aGlzLnNhdmUuc3ludGhlc2l6ZWRDb3VudCxcbiAgICAgIH0sXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NlbmUpIHtcbiAgICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gMC4wNSkpO1xuICAgICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgICAgdGhpcy5zY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIHRoaXMuc3luY0hhbmRsZSgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGhhc2VyR2FtZT8uc2NlbmUucGF1c2UoJ1BsYW5ldExhYlNjZW5lJyk7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGhhc2VyR2FtZT8uc2NlbmUucmVzdW1lKCdQbGFuZXRMYWJTY2VuZScpO1xuICAgICAgfSxcbiAgICAgIHNldFJhdGlvczogKGNvOiBudW1iZXIsIG1nc2k6IG51bWJlciwgem9uZT86IFpvbmVUeXBlKSA9PiB7XG4gICAgICAgIHRoaXMudXBkYXRlUGFyYW1zKHsgY28sIG1nc2ksIHpvbmU6IHpvbmUgPz8gdGhpcy5wYXJhbXMuem9uZSB9LCBmYWxzZSk7XG4gICAgICB9LFxuICAgICAgc3ludGhlc2l6ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnN5bnRoZXNpemVQbGFuZXQoKTtcbiAgICAgIH0sXG4gICAgICBzZWxlY3RMYXllcjogKGxheWVyOiBMYXllcklkKSA9PiB7XG4gICAgICAgIHRoaXMuc2VsZWN0TGF5ZXIobGF5ZXIsIGZhbHNlKTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0hhbmRsZSgpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgY29uc3QgY2VudGVyID0gdGhpcy5zY2VuZT8uZ2V0UGxhbmV0Q2VudGVyKCkgPz8geyB4OiA0MjAsIHk6IDM2MCB9O1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjcmVlbiA9IHRoaXMuc2NyZWVuO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjb3JlID0gdGhpcy5zYXZlLnNjb3JlO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnBsYXllciA9IGNlbnRlcjtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5jbyA9IHRoaXMucGFyYW1zLmNvO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLm1nc2kgPSB0aGlzLnBhcmFtcy5tZ3NpO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnpvbmUgPSB0aGlzLnBhcmFtcy56b25lO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnJlZ2ltZSA9IHRoaXMucmVjaXBlLnJlZ2ltZTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5wbGFuZXRDbGFzcyA9IHRoaXMucmVjaXBlLnBsYW5ldENsYXNzO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNlbGVjdGVkTGF5ZXIgPSB0aGlzLnNlbGVjdGVkTGF5ZXI7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuYWN0aXZlTWlzc2lvbkluZGV4ID0gdGhpcy5zYXZlLmNvbXBsZXRlZE1pc3Npb25zLmxlbmd0aDtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5jb21wbGV0ZWRNaXNzaW9ucyA9IHRoaXMuc2F2ZS5jb21wbGV0ZWRNaXNzaW9ucy5sZW5ndGg7XG4gICAgd2luZG93LmdhbWUuc3RhdGUudHV0b3JpYWxTdGVwID0gdGhpcy51aS5nZXRUdXRvcmlhbFN0ZXAoKTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zeW50aGVzaXplZENvdW50ID0gdGhpcy5zYXZlLnN5bnRoZXNpemVkQ291bnQ7XG4gIH1cbn1cblxud2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ0RPTUNvbnRlbnRMb2FkZWQnLCAoKSA9PiB7XG4gIG5ldyBOZWJ1bGFSYXRpb0ZvcmdlQXBwKCk7XG59KTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHR5cGUgeyBMYXllcklkLCBQbGFuZXRSZWNpcGUgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBjb21wdXRlUGxhbmV0UmVjaXBlLCBjbGFtcCB9IGZyb20gJy4uL2RhdGEvY29zbW9jaGVtaXN0cnknO1xuXG5pbnRlcmZhY2UgU3BhcmtsZURvdCB7XG4gIGFuZ2xlOiBudW1iZXI7XG4gIHJhZGl1c0ZyYWM6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBpbkN1dGF3YXk6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBEdXN0UGFydGljbGUge1xuICBhbmdsZTogbnVtYmVyO1xuICBkaXN0OiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgdGlsdDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQnVyc3RQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xufVxuXG5jb25zdCBDVVRBV0FZX1NUQVJUID0gLU1hdGguUEkgKiAwLjQ4OyAvLyB+IC04NiBkZWcgKHRvcC1yaWdodClcbmNvbnN0IENVVEFXQVlfRU5EID0gTWF0aC5QSSAqIDAuMTQ7ICAgIC8vIH4gKzI1IGRlZyAobWlkLXJpZ2h0KVxuXG5jb25zdCBMQVlFUl9SQURJSTogUmVjb3JkPExheWVySWQsIFtudW1iZXIsIG51bWJlcl0+ID0ge1xuICBjb3JlOiBbMCwgMC4zMF0sXG4gIG1hbnRsZTogWzAuMzAsIDAuNzNdLFxuICBjcnVzdDogWzAuNzMsIDAuODldLFxuICBzdXJmYWNlOiBbMC44OSwgMS4wXSxcbn07XG5cbmV4cG9ydCBjbGFzcyBQbGFuZXRMYWJTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgZXZlbnRzQnVzITogRXZlbnRFbWl0dGVyO1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbmVidWxhUmluZ0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwbGFuZXRDYW52YXNUZXghOiBQaGFzZXIuVGV4dHVyZXMuQ2FudmFzVGV4dHVyZTtcbiAgcHJpdmF0ZSBwbGFuZXRTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY2FsbG91dEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjYWxsb3V0TGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIHJlY2lwZTogUGxhbmV0UmVjaXBlID0gY29tcHV0ZVBsYW5ldFJlY2lwZSgwLjU1LCAxLjA1LCAnaGFiaXRhYmxlJyk7XG4gIHByaXZhdGUgc2VsZWN0ZWRMYXllcjogTGF5ZXJJZCA9ICdtYW50bGUnO1xuICBwcml2YXRlIGhvdmVyZWRMYXllcjogTGF5ZXJJZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGlzVGl0bGVNb2RlID0gdHJ1ZTtcblxuICBwcml2YXRlIHBsYW5ldEN4ID0gNDIwO1xuICBwcml2YXRlIHBsYW5ldEN5ID0gMzYwO1xuICBwcml2YXRlIHBsYW5ldFJhZGl1cyA9IDE3NTtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSBzeW50aGVzaXNGbGFzaCA9IDA7XG4gIHByaXZhdGUgc2hvY2t3YXZlUmFkaXVzID0gMDtcblxuICBwcml2YXRlIHNwYXJrbGVzOiBTcGFya2xlRG90W10gPSBbXTtcbiAgcHJpdmF0ZSBkdXN0OiBEdXN0UGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIGJ1cnN0czogQnVyc3RQYXJ0aWNsZVtdID0gW107XG5cbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnUGxhbmV0TGFiU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGluaXQoZGF0YTogeyBldmVudHM/OiBFdmVudEVtaXR0ZXI7IHJlY2lwZT86IFBsYW5ldFJlY2lwZTsgdGl0bGVNb2RlPzogYm9vbGVhbiB9KTogdm9pZCB7XG4gICAgdGhpcy5ldmVudHNCdXMgPSBkYXRhLmV2ZW50cyA/PyBuZXcgRXZlbnRFbWl0dGVyKCk7XG4gICAgaWYgKGRhdGEucmVjaXBlKSB0aGlzLnJlY2lwZSA9IGRhdGEucmVjaXBlO1xuICAgIHRoaXMuaXNUaXRsZU1vZGUgPSBkYXRhLnRpdGxlTW9kZSA/PyB0cnVlO1xuICAgIHRoaXMuc2VsZWN0ZWRMYXllciA9ICdtYW50bGUnO1xuICAgIHRoaXMuaG92ZXJlZExheWVyID0gbnVsbDtcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuICAgIHRoaXMuc3ludGhlc2lzRmxhc2ggPSAwO1xuICAgIHRoaXMuc2hvY2t3YXZlUmFkaXVzID0gMDtcbiAgICB0aGlzLmJ1cnN0cyA9IFtdO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnb2JzZXJ2YXRvcnlfYmcnKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCdvYnNlcnZhdG9yeV9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvb2JzZXJ2YXRvcnlfbmVidWxhLnBuZycpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ29ic2VydmF0b3J5X2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIHRoaXMubmVidWxhUmluZ0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG5cbiAgICAvLyBDcmVhdGUgcmV1c2FibGUgNTEyeDUxMiBwb3dlci1vZi10d28gY2FudmFzIHRleHR1cmUgZm9yIHRoZSBjdXRhd2F5IHBsYW5ldFxuICAgIGlmICh0aGlzLnRleHR1cmVzLmV4aXN0cygnY3V0YXdheV9wbGFuZXRfdGV4JykpIHtcbiAgICAgIHRoaXMudGV4dHVyZXMucmVtb3ZlKCdjdXRhd2F5X3BsYW5ldF90ZXgnKTtcbiAgICB9XG4gICAgdGhpcy5wbGFuZXRDYW52YXNUZXggPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnY3V0YXdheV9wbGFuZXRfdGV4JywgNTEyLCA1MTIpITtcbiAgICB0aGlzLnBsYW5ldFNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjdXRhd2F5X3BsYW5ldF90ZXgnKS5zZXREZXB0aCg0KTtcblxuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDYpO1xuICAgIHRoaXMuY2FsbG91dEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOCk7XG4gICAgdGhpcy5jYWxsb3V0TGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y3ZmJmZicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMwYzE2MmJlNicsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogOCwgeTogNCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXREZXB0aCg5KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy5zZWVkUGFydGljbGVzKCk7XG4gICAgdGhpcy5yZWRyYXdQbGFuZXRUZXh0dXJlKCk7XG5cbiAgICAvLyBQb2ludGVyIGludGVyYWN0aW9uIGZvciBpbnNwZWN0aW5nIGN1dGF3YXkgbGF5ZXJzIGRpcmVjdGx5IG9uIGNhbnZhc1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5pc1RpdGxlTW9kZSkgcmV0dXJuO1xuICAgICAgY29uc3QgaGl0ID0gdGhpcy5oaXRUZXN0TGF5ZXIocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgaWYgKGhpdCAhPT0gdGhpcy5ob3ZlcmVkTGF5ZXIpIHtcbiAgICAgICAgdGhpcy5ob3ZlcmVkTGF5ZXIgPSBoaXQ7XG4gICAgICAgIHRoaXMuaW5wdXQuc2V0RGVmYXVsdEN1cnNvcihoaXQgPyAncG9pbnRlcicgOiAnZGVmYXVsdCcpO1xuICAgICAgICB0aGlzLnJlZHJhd1BsYW5ldFRleHR1cmUoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5pc1RpdGxlTW9kZSkgcmV0dXJuO1xuICAgICAgY29uc3QgaGl0ID0gdGhpcy5oaXRUZXN0TGF5ZXIocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgaWYgKGhpdCkge1xuICAgICAgICB0aGlzLnNldFNlbGVjdGVkTGF5ZXIoaGl0KTtcbiAgICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnY2FudmFzOmxheWVyQ2xpY2tlZCcsIGhpdCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBMaXN0ZW4gdG8gZXh0ZXJuYWwgZXZlbnRzIGZyb20gTGFiVUkgLyBtYWluXG4gICAgY29uc3Qgb25SZWNpcGVVcGRhdGUgPSAocmVjaXBlOiBQbGFuZXRSZWNpcGUpID0+IHtcbiAgICAgIHRoaXMucmVjaXBlID0gcmVjaXBlO1xuICAgICAgdGhpcy5yZWRyYXdQbGFuZXRUZXh0dXJlKCk7XG4gICAgfTtcbiAgICBjb25zdCBvbkxheWVyU2VsZWN0ID0gKGxheWVyOiBMYXllcklkKSA9PiB7XG4gICAgICB0aGlzLnNldFNlbGVjdGVkTGF5ZXIobGF5ZXIpO1xuICAgIH07XG4gICAgY29uc3Qgb25TeW50aGVzaXplRnggPSAoaXNNaXNzaW9uV2luOiBib29sZWFuKSA9PiB7XG4gICAgICB0aGlzLnRyaWdnZXJTeW50aGVzaXNFZmZlY3QoaXNNaXNzaW9uV2luKTtcbiAgICB9O1xuICAgIGNvbnN0IG9uTW9kZUNoYW5nZSA9ICh0aXRsZU1vZGU6IGJvb2xlYW4pID0+IHtcbiAgICAgIHRoaXMuaXNUaXRsZU1vZGUgPSB0aXRsZU1vZGU7XG4gICAgICB0aGlzLmxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgfTtcblxuICAgIHRoaXMuZXZlbnRzQnVzLm9uKCdyZWNpcGU6dXBkYXRlZCcsIG9uUmVjaXBlVXBkYXRlKTtcbiAgICB0aGlzLmV2ZW50c0J1cy5vbignbGF5ZXI6c2VsZWN0ZWQnLCBvbkxheWVyU2VsZWN0KTtcbiAgICB0aGlzLmV2ZW50c0J1cy5vbignZng6c3ludGhlc2l6ZScsIG9uU3ludGhlc2l6ZUZ4KTtcbiAgICB0aGlzLmV2ZW50c0J1cy5vbignbW9kZTp0aXRsZScsIG9uTW9kZUNoYW5nZSk7XG5cbiAgICAvLyBSZXNwb25zaXZlIGxheW91dFxuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZXZlbnRzQnVzLm9mZigncmVjaXBlOnVwZGF0ZWQnLCBvblJlY2lwZVVwZGF0ZSk7XG4gICAgICB0aGlzLmV2ZW50c0J1cy5vZmYoJ2xheWVyOnNlbGVjdGVkJywgb25MYXllclNlbGVjdCk7XG4gICAgICB0aGlzLmV2ZW50c0J1cy5vZmYoJ2Z4OnN5bnRoZXNpemUnLCBvblN5bnRoZXNpemVGeCk7XG4gICAgICB0aGlzLmV2ZW50c0J1cy5vZmYoJ21vZGU6dGl0bGUnLCBvbk1vZGVDaGFuZ2UpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnc2NlbmU6cmVhZHknKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTZWxlY3RlZExheWVyKGxheWVyOiBMYXllcklkKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RlZExheWVyID0gbGF5ZXI7XG4gICAgdGhpcy5yZWRyYXdQbGFuZXRUZXh0dXJlKCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0UGxhbmV0Q2VudGVyKCk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHsgeDogdGhpcy5wbGFuZXRDeCwgeTogdGhpcy5wbGFuZXRDeSB9O1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0U2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0U2Vjb25kcztcbiAgICBpZiAodGhpcy5zeW50aGVzaXNGbGFzaCA+IDApIHtcbiAgICAgIHRoaXMuc3ludGhlc2lzRmxhc2ggPSBNYXRoLm1heCgwLCB0aGlzLnN5bnRoZXNpc0ZsYXNoIC0gZHRTZWNvbmRzICogMS40NSk7XG4gICAgICB0aGlzLnNob2Nrd2F2ZVJhZGl1cyArPSBkdFNlY29uZHMgKiB0aGlzLnBsYW5ldFJhZGl1cyAqIDIuMTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5idXJzdHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLmJ1cnN0c1tpXTtcbiAgICAgIGIubGlmZSAtPSBkdFNlY29uZHM7XG4gICAgICBpZiAoYi5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5idXJzdHMuc3BsaWNlKGksIDEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYi54ICs9IGIudnggKiBkdFNlY29uZHM7XG4gICAgICAgIGIueSArPSBiLnZ5ICogZHRTZWNvbmRzO1xuICAgICAgICBiLnZ4ICo9IDAuOTY7XG4gICAgICAgIGIudnkgKj0gMC45NjtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgdGhpcy5yZW5kZXJMaXZlT3ZlcmxheXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gQ292ZXItZml0IGJhY2tncm91bmQgaW1hZ2VcbiAgICBpZiAodGhpcy5iZ0ltYWdlKSB7XG4gICAgICBjb25zdCB0ZXhXID0gdGhpcy5iZ0ltYWdlLndpZHRoIHx8IDIwNDg7XG4gICAgICBjb25zdCB0ZXhIID0gdGhpcy5iZ0ltYWdlLmhlaWdodCB8fCAxMDI0O1xuICAgICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCh3IC8gdGV4VywgaCAvIHRleEgpO1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpLnNldFNjYWxlKHNjYWxlKTtcbiAgICB9XG5cbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gaCA+IHcgKiAxLjA1O1xuICAgIGlmICh0aGlzLmlzVGl0bGVNb2RlKSB7XG4gICAgICB0aGlzLnBsYW5ldEN4ID0gdyAqIDAuNTtcbiAgICAgIHRoaXMucGxhbmV0Q3kgPSBoICogMC41MjtcbiAgICAgIHRoaXMucGxhbmV0UmFkaXVzID0gY2xhbXAoTWF0aC5taW4odywgaCkgKiAwLjI4LCA5NSwgMjIwKTtcbiAgICB9IGVsc2UgaWYgKGlzUG9ydHJhaXQpIHtcbiAgICAgIC8vIFBvcnRyYWl0IHBob25lOiB1cHBlciBzdGFnZSBhYm92ZSB0aGUgZG9ja2VkIG1peGVyIGRyYXdlclxuICAgICAgY29uc3QgdG9wU2FmZSA9IDY4O1xuICAgICAgY29uc3Qgc3RhZ2VIID0gaCAqIDAuNDQ7XG4gICAgICB0aGlzLnBsYW5ldEN4ID0gdyAqIDAuNTtcbiAgICAgIHRoaXMucGxhbmV0Q3kgPSB0b3BTYWZlICsgc3RhZ2VIICogMC40ODtcbiAgICAgIHRoaXMucGxhbmV0UmFkaXVzID0gY2xhbXAoTWF0aC5taW4odyAqIDAuMzQsIHN0YWdlSCAqIDAuNDApLCA3OCwgMTM4KTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gRGVza3RvcCAmIGxhbmRzY2FwZSBwaG9uZTogb3BlbiBsZWZ0LWNlbnRlciBzdGFnZSBiZXNpZGUgdGhlIHJpZ2h0IExhYiBNaXhlciBjb25zb2xlXG4gICAgICBjb25zdCByaWdodFBhbmVsVyA9IHcgPj0gMTAyNCA/IDM4MCA6IHcgPj0gNzYwID8gMzIwIDogMjgwO1xuICAgICAgY29uc3Qgc3RhZ2VXID0gTWF0aC5tYXgoMjYwLCB3IC0gcmlnaHRQYW5lbFcpO1xuICAgICAgY29uc3QgdG9wQmFySCA9IGggPCA0NjAgPyA1MiA6IDcwO1xuICAgICAgY29uc3QgYm90dG9tQmFySCA9IGggPCA0NjAgPyA0NCA6IDU4O1xuICAgICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTgwLCBoIC0gdG9wQmFySCAtIGJvdHRvbUJhckgpO1xuICAgICAgdGhpcy5wbGFuZXRDeCA9IHN0YWdlVyAqIDAuNTtcbiAgICAgIHRoaXMucGxhbmV0Q3kgPSB0b3BCYXJIICsgYXZhaWxIICogMC41O1xuICAgICAgdGhpcy5wbGFuZXRSYWRpdXMgPSBjbGFtcChNYXRoLm1pbihzdGFnZVcgKiAwLjM1LCBhdmFpbEggKiAwLjQyKSwgODIsIDE5NSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGxhbmV0U3ByaXRlKSB7XG4gICAgICAvLyBQbGFuZXQgb2NjdXBpZXMgcmFkaXVzIDIwNHB4IGluc2lkZSB0aGUgNTEycHggdGV4dHVyZVxuICAgICAgY29uc3QgZGlzcGxheVNjYWxlID0gdGhpcy5wbGFuZXRSYWRpdXMgLyAyMDQ7XG4gICAgICB0aGlzLnBsYW5ldFNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLnBsYW5ldEN4LCB0aGlzLnBsYW5ldEN5KS5zZXRTY2FsZShkaXNwbGF5U2NhbGUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGl0VGVzdExheWVyKHB4OiBudW1iZXIsIHB5OiBudW1iZXIpOiBMYXllcklkIHwgbnVsbCB7XG4gICAgY29uc3QgZHggPSBweCAtIHRoaXMucGxhbmV0Q3g7XG4gICAgY29uc3QgZHkgPSBweSAtIHRoaXMucGxhbmV0Q3k7XG4gICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICBpZiAoZGlzdCA+IHRoaXMucGxhbmV0UmFkaXVzICogMS4wNCkgcmV0dXJuIG51bGw7XG5cbiAgICBjb25zdCBmcmFjID0gZGlzdCAvIHRoaXMucGxhbmV0UmFkaXVzO1xuICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5hdGFuMihkeSwgZHgpO1xuICAgIGNvbnN0IGluQ3V0YXdheSA9IGFuZ2xlID49IENVVEFXQVlfU1RBUlQgLSAwLjA4ICYmIGFuZ2xlIDw9IENVVEFXQVlfRU5EICsgMC4wODtcblxuICAgIC8vIEluc2lkZSBjdXRhd2F5IHdlZGdlLCBwaWNrIGV4YWN0IGRlcHRoIGxheWVyOyBvdXRzaWRlIHdlZGdlLCBjbGlja2luZyBzdXJmYWNlIHNlbGVjdHMgc3VyZmFjZS9jcnVzdFxuICAgIGlmIChpbkN1dGF3YXkpIHtcbiAgICAgIGlmIChmcmFjIDw9IExBWUVSX1JBRElJLmNvcmVbMV0pIHJldHVybiAnY29yZSc7XG4gICAgICBpZiAoZnJhYyA8PSBMQVlFUl9SQURJSS5tYW50bGVbMV0pIHJldHVybiAnbWFudGxlJztcbiAgICAgIGlmIChmcmFjIDw9IExBWUVSX1JBRElJLmNydXN0WzFdKSByZXR1cm4gJ2NydXN0JztcbiAgICAgIHJldHVybiAnc3VyZmFjZSc7XG4gICAgfVxuICAgIHJldHVybiBmcmFjID4gMC44NSA/ICdzdXJmYWNlJyA6ICdjcnVzdCc7XG4gIH1cblxuICBwcml2YXRlIHNlZWRQYXJ0aWNsZXMoKTogdm9pZCB7XG4gICAgdGhpcy5zcGFya2xlcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDI7IGkrKykge1xuICAgICAgY29uc3QgaW5DdXRhd2F5ID0gaSA8IDMwO1xuICAgICAgY29uc3QgYW5nbGUgPSBpbkN1dGF3YXlcbiAgICAgICAgPyBDVVRBV0FZX1NUQVJUICsgMC4wOCArICgoaSAqIDM3KSAlIDEwMCkgLyAxMDAgKiAoQ1VUQVdBWV9FTkQgLSBDVVRBV0FZX1NUQVJUIC0gMC4xNilcbiAgICAgICAgOiAoaSAvIDQyKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3QgcmFkaXVzRnJhYyA9IGluQ3V0YXdheVxuICAgICAgICA/IDAuMzMgKyAoKChpICogNTMpICUgMTAwKSAvIDEwMCkgKiAwLjUwXG4gICAgICAgIDogMC43NiArICgoKGkgKiAyOSkgJSAxMDApIC8gMTAwKSAqIDAuMjI7XG4gICAgICB0aGlzLnNwYXJrbGVzLnB1c2goe1xuICAgICAgICBhbmdsZSxcbiAgICAgICAgcmFkaXVzRnJhYyxcbiAgICAgICAgcGhhc2U6IChpICogMC43MSkgJSAoTWF0aC5QSSAqIDIpLFxuICAgICAgICBzcGVlZDogMS44ICsgKGkgJSA1KSAqIDAuNTUsXG4gICAgICAgIHNpemU6IDIuMiArIChpICUgNCkgKiAxLjE1LFxuICAgICAgICBpbkN1dGF3YXksXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmR1c3QgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDU1OyBpKyspIHtcbiAgICAgIHRoaXMuZHVzdC5wdXNoKHtcbiAgICAgICAgYW5nbGU6IChpIC8gNTUpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIGRpc3Q6IDEuMjQgKyAoKGkgKiAxOSkgJSAxMDApIC8gMTAwICogMC41MixcbiAgICAgICAgc3BlZWQ6IDAuMTIgKyAoaSAlIDYpICogMC4wNCxcbiAgICAgICAgc2l6ZTogMS40ICsgKGkgJSAzKSAqIDAuOSxcbiAgICAgICAgYWxwaGE6IDAuMjggKyAoaSAlIDUpICogMC4xMixcbiAgICAgICAgdGlsdDogMC4zMCArICgoaSAqIDEzKSAlIDEwKSAqIDAuMDEyLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRyaWdnZXJTeW50aGVzaXNFZmZlY3QoaXNNaXNzaW9uV2luOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zeW50aGVzaXNGbGFzaCA9IDEuMDtcbiAgICB0aGlzLnNob2Nrd2F2ZVJhZGl1cyA9IHRoaXMucGxhbmV0UmFkaXVzICogMC42NTtcbiAgICBjb25zdCBjb3VudCA9IGlzTWlzc2lvbldpbiA/IDQ2IDogMjg7XG4gICAgY29uc3QgcGFsID0gdGhpcy5yZWNpcGUucGFsZXR0ZTtcbiAgICBjb25zdCBjMSA9IFBoYXNlci5EaXNwbGF5LkNvbG9yLkhleFN0cmluZ1RvQ29sb3IocGFsLm1hbnRsZVNwYXJrbGUpLmNvbG9yO1xuICAgIGNvbnN0IGMyID0gUGhhc2VyLkRpc3BsYXkuQ29sb3IuSGV4U3RyaW5nVG9Db2xvcihwYWwuY3J1c3RWZWluKS5jb2xvcjtcbiAgICBjb25zdCBjMyA9IGlzTWlzc2lvbldpbiA/IDB4ZmZkMTY2IDogcGFsLm5lYnVsYVRpbnQ7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSAoaSAvIGNvdW50KSAqIE1hdGguUEkgKiAyICsgTWF0aC5yYW5kb20oKSAqIDAuMjU7XG4gICAgICBjb25zdCBzcGQgPSAoNzUgKyBNYXRoLnJhbmRvbSgpICogMTQwKSAqIChpc01pc3Npb25XaW4gPyAxLjI1IDogMS4wKTtcbiAgICAgIHRoaXMuYnVyc3RzLnB1c2goe1xuICAgICAgICB4OiB0aGlzLnBsYW5ldEN4ICsgTWF0aC5jb3MoYSkgKiB0aGlzLnBsYW5ldFJhZGl1cyAqIDAuNDUsXG4gICAgICAgIHk6IHRoaXMucGxhbmV0Q3kgKyBNYXRoLnNpbihhKSAqIHRoaXMucGxhbmV0UmFkaXVzICogMC40NSxcbiAgICAgICAgdng6IE1hdGguY29zKGEpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYSkgKiBzcGQsXG4gICAgICAgIGxpZmU6IDAuNzUgKyBNYXRoLnJhbmRvbSgpICogMC41NSxcbiAgICAgICAgbWF4TGlmZTogMS4zLFxuICAgICAgICBzaXplOiAyLjUgKyBNYXRoLnJhbmRvbSgpICogMy41LFxuICAgICAgICBjb2xvcjogaSAlIDMgPT09IDAgPyBjMSA6IGkgJSAzID09PSAxID8gYzIgOiBjMyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3UGxhbmV0VGV4dHVyZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLnBsYW5ldENhbnZhc1RleC5jb250ZXh0O1xuICAgIGNvbnN0IFcgPSA1MTI7XG4gICAgY29uc3QgSCA9IDUxMjtcbiAgICBjb25zdCBjeCA9IFcgKiAwLjU7XG4gICAgY29uc3QgY3kgPSBIICogMC41O1xuICAgIGNvbnN0IFIgPSAyMDQ7XG5cbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIFcsIEgpO1xuXG4gICAgY29uc3QgeyBwYWxldHRlLCByZWdpbWUsIHBhcmFtcyB9ID0gdGhpcy5yZWNpcGU7XG4gICAgY29uc3QgY2FyYm9uRmFjdG9yID0gY2xhbXAoKHBhcmFtcy5jbyAtIDAuNzIpIC8gMC4xOCwgMCwgMSk7XG5cbiAgICAvLyAxLiBTb2Z0IGF0bW9zcGhlcmljIG91dGVyIGhhbG9cbiAgICBjb25zdCBoYWxvID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCBjeSwgUiAqIDAuODgsIGN4LCBjeSwgUiAqIDEuMjIpO1xuICAgIGhhbG8uYWRkQ29sb3JTdG9wKDAsIGAke3BhbGV0dGUuYXRtb3NwaGVyZX02NmApO1xuICAgIGhhbG8uYWRkQ29sb3JTdG9wKDAuNTUsIGAke3BhbGV0dGUuYXRtb3NwaGVyZX0yMmApO1xuICAgIGhhbG8uYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDAsMCwwLDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGhhbG87XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCBSICogMS4yMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyAyLiBGdWxsIGV4dGVyaW9yIHBsYW5ldGFyeSBnbG9iZSAobGVmdC9ib3R0b20vb3V0ZXIpXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIFIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguY2xpcCgpO1xuXG4gICAgLy8gT2NlYW4gLyBUYXIgLyBNYWdtYSBiYXNlXG4gICAgY29uc3Qgc3VyZkdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY3ggLSBSICogMC4zNSwgY3kgLSBSICogMC4zLCBSICogMC4xLCBjeCwgY3ksIFIgKiAxLjA1KTtcbiAgICBzdXJmR3JhZC5hZGRDb2xvclN0b3AoMCwgcGFsZXR0ZS5zdXJmYWNlTGlxdWlkKTtcbiAgICBzdXJmR3JhZC5hZGRDb2xvclN0b3AoMC43NSwgcGFsZXR0ZS5zdXJmYWNlTGlxdWlkKTtcbiAgICBzdXJmR3JhZC5hZGRDb2xvclN0b3AoMSwgJyMwODBjMTgnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gc3VyZkdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KGN4IC0gUiwgY3kgLSBSLCBSICogMiwgUiAqIDIpO1xuXG4gICAgLy8gQ29udGluZW50cyAvIEdyYXBoaXRlIHBsYXRlcyAvIFNjb3JjaGVkIGxhbmRtYXNzZXNcbiAgICBjdHguZmlsbFN0eWxlID0gcGFsZXR0ZS5zdXJmYWNlQmFzZTtcbiAgICBjb25zdCBibG9icyA9IFtcbiAgICAgIHsgeDogLTAuNDgsIHk6IC0wLjMyLCByeDogMC40NCwgcnk6IDAuMjgsIHJvdDogLTAuNCB9LFxuICAgICAgeyB4OiAtMC41MiwgeTogMC4zMCwgcng6IDAuMzYsIHJ5OiAwLjMwLCByb3Q6IDAuMzUgfSxcbiAgICAgIHsgeDogLTAuMTAsIHk6IDAuNTgsIHJ4OiAwLjQyLCByeTogMC4yNCwgcm90OiAtMC4yIH0sXG4gICAgICB7IHg6IDAuMzQsIHk6IDAuNTIsIHJ4OiAwLjMyLCByeTogMC4yMCwgcm90OiAwLjUgfSxcbiAgICAgIHsgeDogLTAuMTYsIHk6IC0wLjY4LCByeDogMC4zNCwgcnk6IDAuMTgsIHJvdDogMC4xNSB9LFxuICAgIF07XG4gICAgZm9yIChjb25zdCBiIG9mIGJsb2JzKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnRyYW5zbGF0ZShjeCArIGIueCAqIFIsIGN5ICsgYi55ICogUik7XG4gICAgICBjdHgucm90YXRlKGIucm90KTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDAsIDAsIGIucnggKiBSLCBiLnJ5ICogUiwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gU2Vjb25kYXJ5IHZlZ2V0YXRpb24gLyBpcmlkZXNjZW50IGNhcmJpZGUgLyBtYWdtYSByaWZ0IHZlaW5zXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gcGFsZXR0ZS5zdXJmYWNlQWNjZW50O1xuICAgIGN0eC5saW5lV2lkdGggPSBwYXJhbXMuem9uZSA9PT0gJ2hvdCcgPyA0IDogNztcbiAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gcGFyYW1zLnpvbmUgPT09ICdob3QnID8gMC44NSA6IDAuNjU7XG4gICAgY29uc3QgdmVpbnMgPSBbXG4gICAgICBbLTAuNjUsIC0wLjM1LCAtMC4zMCwgLTAuMjIsIC0wLjQ1LCAtMC4wNV0sXG4gICAgICBbLTAuNjAsIDAuMjAsIC0wLjM1LCAwLjM1LCAtMC41MiwgMC41Ml0sXG4gICAgICBbLTAuMjAsIDAuNTAsIDAuMDgsIDAuNjIsIDAuMjUsIDAuNDhdLFxuICAgIF07XG4gICAgZm9yIChjb25zdCB2IG9mIHZlaW5zKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGN4ICsgdlswXSAqIFIsIGN5ICsgdlsxXSAqIFIpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oY3ggKyB2WzJdICogUiwgY3kgKyB2WzNdICogUiwgY3ggKyB2WzRdICogUiwgY3kgKyB2WzVdICogUik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5nbG9iYWxBbHBoYSA9IDE7XG5cbiAgICAvLyBDbG91ZCAvIEhhemUgYmFuZHMgb24gZXh0ZXJpb3JcbiAgICBjdHguZmlsbFN0eWxlID0gcGFyYW1zLnpvbmUgPT09ICdob3QnID8gJ3JnYmEoMjU1LCAxNjUsIDk1LCAwLjE2KScgOiBjYXJib25GYWN0b3IgPiAwLjUgPyAncmdiYSgyMzUsIDE5NSwgMTEwLCAwLjIyKScgOiAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjI2KSc7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKFxuICAgICAgICBjeCAtIFIgKiAoMC4yOCArIGkgKiAwLjA4KSxcbiAgICAgICAgY3kgKyBSICogKC0wLjUyICsgaSAqIDAuMzYpLFxuICAgICAgICBSICogKDAuMzQgLSBpICogMC4wMyksXG4gICAgICAgIFIgKiAwLjA2NSxcbiAgICAgICAgLTAuMTgsXG4gICAgICAgIDAsXG4gICAgICAgIE1hdGguUEkgKiAyXG4gICAgICApO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyBTcGhlcmljYWwgM0Qgc2hhZG93IHNoYWRpbmdcbiAgICBjb25zdCBzcGhlcmVTaGFkZSA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCAtIFIgKiAwLjM2LCBjeSAtIFIgKiAwLjM2LCBSICogMC4xNSwgY3gsIGN5LCBSKTtcbiAgICBzcGhlcmVTaGFkZS5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LDI1NSwyNTUsMC4xMiknKTtcbiAgICBzcGhlcmVTaGFkZS5hZGRDb2xvclN0b3AoMC41NSwgJ3JnYmEoMCwwLDAsMC4wKScpO1xuICAgIHNwaGVyZVNoYWRlLmFkZENvbG9yU3RvcCgxLCAncmdiYSg0LDgsMjAsMC42OCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gc3BoZXJlU2hhZGU7XG4gICAgY3R4LmZpbGxSZWN0KGN4IC0gUiwgY3kgLSBSLCBSICogMiwgUiAqIDIpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIDMuIEdlb2xvZ2ljYWwgQ3V0YXdheSBXZWRnZSAoZnJvbnQtcmlnaHQgMTAzIGRlZyBzbGljZSlcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGN4LCBjeSk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIFIgKyAxLCBDVVRBV0FZX1NUQVJULCBDVVRBV0FZX0VORCk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICAvLyBEYXJrIHJlY2Vzc2VkIGludGVyaW9yIGJhY2tpbmdcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwOTBlMWMnO1xuICAgIGN0eC5maWxsUmVjdChjeCAtIFIsIGN5IC0gUiwgUiAqIDIsIFIgKiAyKTtcblxuICAgIC8vIDNBLiBTdXJmYWNlIC8gSHlkcm9zcGhlcmUgUmltICgwLjg5IC0+IDEuMDAgUilcbiAgICBjdHguZmlsbFN0eWxlID0gcGFsZXR0ZS5zdXJmYWNlTGlxdWlkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyAzQi4gQ3J1c3QgTGF5ZXIgKDAuNzMgLT4gMC44OSBSKVxuICAgIGNvbnN0IGNydXN0R3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgY3ksIFIgKiAwLjcyLCBjeCwgY3ksIFIgKiAwLjkwKTtcbiAgICBjcnVzdEdyYWQuYWRkQ29sb3JTdG9wKDAsIHBhbGV0dGUuY3J1c3RJbm5lcik7XG4gICAgY3J1c3RHcmFkLmFkZENvbG9yU3RvcCgwLjYsIHBhbGV0dGUuY3J1c3RPdXRlcik7XG4gICAgY3J1c3RHcmFkLmFkZENvbG9yU3RvcCgxLCAnIzE4MWMyOCcpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBjcnVzdEdyYWQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCBSICogTEFZRVJfUkFESUkuY3J1c3RbMV0sIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gQ3J1c3QgbWluZXJhbCB2ZWlucyAocXVhcnR6IGZsZWNrcyB2cy4gdGVhbCBzaWxpY29uLWNhcmJpZGUgdmVpbnMpXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gcGFsZXR0ZS5jcnVzdFZlaW47XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuNjtcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjc7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSBDVVRBV0FZX1NUQVJUICsgMC4xMiArIChpIC8gOCkgKiAoQ1VUQVdBWV9FTkQgLSBDVVRBV0FZX1NUQVJUIC0gMC4yMik7XG4gICAgICBjb25zdCByMSA9IFIgKiAwLjc1O1xuICAgICAgY29uc3QgcjIgPSBSICogMC44NztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oY3ggKyBNYXRoLmNvcyhhKSAqIHIxLCBjeSArIE1hdGguc2luKGEpICogcjEpO1xuICAgICAgY3R4LmxpbmVUbyhjeCArIE1hdGguY29zKGEgKyAwLjA0KSAqIHIyLCBjeSArIE1hdGguc2luKGEgKyAwLjA0KSAqIHIyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcblxuICAgIC8vIDNDLiBNYW50bGUgTGF5ZXIgKDAuMzAgLT4gMC43MyBSKVxuICAgIGNvbnN0IG1hbnRsZUdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY3gsIGN5LCBSICogMC4zMCwgY3gsIGN5LCBSICogMC43NCk7XG4gICAgbWFudGxlR3JhZC5hZGRDb2xvclN0b3AoMCwgcGFsZXR0ZS5tYW50bGVJbm5lcik7XG4gICAgbWFudGxlR3JhZC5hZGRDb2xvclN0b3AoMC42OCwgcGFsZXR0ZS5tYW50bGVPdXRlcik7XG4gICAgbWFudGxlR3JhZC5hZGRDb2xvclN0b3AoMSwgJyMxZDIyMzAnKTtcbiAgICBjdHguZmlsbFN0eWxlID0gbWFudGxlR3JhZDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIFIgKiBMQVlFUl9SQURJSS5tYW50bGVbMV0sIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gTWFudGxlIHByb2NlZHVyYWwgZ2VvbG9neTogU2lsaWNhdGUgY29udmVjdGlvbiBwbHVtZXMgdnMuIEZhY2V0ZWQgRGlhbW9uZCBDcnlzdGFsIExhdHRpY2UhXG4gICAgaWYgKGNhcmJvbkZhY3RvciA+IDAuMjUpIHtcbiAgICAgIC8vIFNwYXJrbGluZyBmYWNldGVkIGRpYW1vbmQgbGF0dGljZSFcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBjbGFtcChjYXJib25GYWN0b3IgKiAxLjEsIDAuMjUsIDAuOTUpO1xuICAgICAgY29uc3QgcmluZ3MgPSBbMC4zNiwgMC40OCwgMC42MCwgMC43MV07XG4gICAgICBmb3IgKGxldCByaSA9IDA7IHJpIDwgcmluZ3MubGVuZ3RoIC0gMTsgcmkrKykge1xuICAgICAgICBjb25zdCBySW4gPSBSICogcmluZ3NbcmldO1xuICAgICAgICBjb25zdCByT3V0ID0gUiAqIHJpbmdzW3JpICsgMV07XG4gICAgICAgIGNvbnN0IHNlZ3MgPSA3ICsgcmkgKiAyO1xuICAgICAgICBmb3IgKGxldCBzID0gMDsgcyA8IHNlZ3M7IHMrKykge1xuICAgICAgICAgIGNvbnN0IGEwID0gQ1VUQVdBWV9TVEFSVCArIChzIC8gc2VncykgKiAoQ1VUQVdBWV9FTkQgLSBDVVRBV0FZX1NUQVJUKTtcbiAgICAgICAgICBjb25zdCBhMSA9IENVVEFXQVlfU1RBUlQgKyAoKHMgKyAxKSAvIHNlZ3MpICogKENVVEFXQVlfRU5EIC0gQ1VUQVdBWV9TVEFSVCk7XG4gICAgICAgICAgY29uc3QgYU1pZCA9IChhMCArIGExKSAqIDAuNTtcbiAgICAgICAgICAvLyBGYWNldCB0cmlhbmdsZSAxXG4gICAgICAgICAgY3R4LmZpbGxTdHlsZSA9IChzICsgcmkpICUgMiA9PT0gMCA/ICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMzYpJyA6ICdyZ2JhKDEyMCwgMjMyLCAyNTUsIDAuMjIpJztcbiAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgY3R4Lm1vdmVUbyhjeCArIE1hdGguY29zKGEwKSAqIHJJbiwgY3kgKyBNYXRoLnNpbihhMCkgKiBySW4pO1xuICAgICAgICAgIGN0eC5saW5lVG8oY3ggKyBNYXRoLmNvcyhhTWlkKSAqIHJPdXQsIGN5ICsgTWF0aC5zaW4oYU1pZCkgKiByT3V0KTtcbiAgICAgICAgICBjdHgubGluZVRvKGN4ICsgTWF0aC5jb3MoYTEpICogckluLCBjeSArIE1hdGguc2luKGExKSAqIHJJbik7XG4gICAgICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjMwLCAyNTIsIDI1NSwgMC41NSknO1xuICAgICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIGlmIChjYXJib25GYWN0b3IgPCAwLjg1KSB7XG4gICAgICAvLyBTaWxpY2F0ZSBvbGl2aW5lL3B5cm94ZW5lIGNvbnZlY3Rpb24gYXJjc1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9ICgxIC0gY2FyYm9uRmFjdG9yKSAqIDAuNTU7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmZjBjMic7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHJyID0gUiAqICgwLjM5ICsgaSAqIDAuMDg1KTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKGN4LCBjeSwgcnIsIENVVEFXQVlfU1RBUlQgKyAwLjE0ICsgaSAqIDAuMDQsIENVVEFXQVlfRU5EIC0gMC4xMiAtIGkgKiAwLjAzKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyAzRC4gUGxhbmV0YXJ5IENvcmUgKDAgLT4gMC4zMCBSKVxuICAgIGNvbnN0IGNvcmVHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4ICsgNiwgY3kgLSA2LCA0LCBjeCwgY3ksIFIgKiBMQVlFUl9SQURJSS5jb3JlWzFdKTtcbiAgICBjb3JlR3JhZC5hZGRDb2xvclN0b3AoMCwgJyNmZmZmZmYnKTtcbiAgICBjb3JlR3JhZC5hZGRDb2xvclN0b3AoMC4zMiwgcGFsZXR0ZS5jb3JlSW5uZXIpO1xuICAgIGNvcmVHcmFkLmFkZENvbG9yU3RvcCgwLjgyLCBwYWxldHRlLmNvcmVPdXRlcik7XG4gICAgY29yZUdyYWQuYWRkQ29sb3JTdG9wKDEsICcjM2IxYzJlJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGNvcmVHcmFkO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgUiAqIExBWUVSX1JBRElJLmNvcmVbMV0sIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gU3VidGxlIGNvbmNlbnRyaWMgYm91bmRhcnkgcmluZ3MgaW5zaWRlIGN1dGF3YXlcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMCwgMTQsIDI4LCAwLjY1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgZm9yIChjb25zdCByRnJhYyBvZiBbMC4zMCwgMC43MywgMC44OV0pIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoY3gsIGN5LCBSICogckZyYWMsIENVVEFXQVlfU1RBUlQsIENVVEFXQVlfRU5EKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBIaWdobGlnaHQgYWN0aXZlIChzZWxlY3RlZCBvciBob3ZlcmVkKSBsYXllciBpbnNpZGUgY3V0YXdheSFcbiAgICBjb25zdCBhY3RpdmVMYXllciA9IHRoaXMuaG92ZXJlZExheWVyID8/IHRoaXMuc2VsZWN0ZWRMYXllcjtcbiAgICBpZiAoYWN0aXZlTGF5ZXIpIHtcbiAgICAgIGNvbnN0IFtyTWluLCByTWF4XSA9IExBWUVSX1JBRElJW2FjdGl2ZUxheWVyXTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgUiAqIHJNYXgsIENVVEFXQVlfU1RBUlQsIENVVEFXQVlfRU5EKTtcbiAgICAgIGlmIChyTWluID4gMCkge1xuICAgICAgICBjdHguYXJjKGN4LCBjeSwgUiAqIHJNaW4sIENVVEFXQVlfRU5ELCBDVVRBV0FZX1NUQVJULCB0cnVlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGN0eC5saW5lVG8oY3gsIGN5KTtcbiAgICAgIH1cbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjE0KSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZmU5ODUnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7IC8vIGVuZCBjdXRhd2F5IGNsaXBcblxuICAgIC8vIDQuIENyaXNwIGN1dGF3YXkgYmV2ZWwgZWRnZXMgKDNEIGNyb3NzLXNlY3Rpb24gd2FsbHMpXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gcmVnaW1lID09PSAnY2FyYm9uJyA/ICcjOWNmNmZmJyA6ICcjZmZkNTllJztcbiAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhjeCArIE1hdGguY29zKENVVEFXQVlfU1RBUlQpICogUiwgY3kgKyBNYXRoLnNpbihDVVRBV0FZX1NUQVJUKSAqIFIpO1xuICAgIGN0eC5saW5lVG8oY3gsIGN5KTtcbiAgICBjdHgubGluZVRvKGN4ICsgTWF0aC5jb3MoQ1VUQVdBWV9FTkQpICogUiwgY3kgKyBNYXRoLnNpbihDVVRBV0FZX0VORCkgKiBSKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBPdXRlciBwbGFuZXQgcmltIGNyaXNwbmVzc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGAke3BhbGV0dGUuYXRtb3NwaGVyZX1hYWA7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIFIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICB0aGlzLnBsYW5ldENhbnZhc1RleC5yZWZyZXNoKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckxpdmVPdmVybGF5cygpOiB2b2lkIHtcbiAgICBjb25zdCB7IHBhbGV0dGUsIHNwYXJrbGVJbnRlbnNpdHkgfSA9IHRoaXMucmVjaXBlO1xuICAgIGNvbnN0IGN4ID0gdGhpcy5wbGFuZXRDeDtcbiAgICBjb25zdCBjeSA9IHRoaXMucGxhbmV0Q3k7XG4gICAgY29uc3QgUiA9IHRoaXMucGxhbmV0UmFkaXVzO1xuXG4gICAgLy8gMS4gUHJvdG9wbGFuZXRhcnkgbmVidWxhIGR1c3Qgb3JiaXQgcmluZyBiZWhpbmQvYXJvdW5kIHBsYW5ldFxuICAgIHRoaXMubmVidWxhUmluZ0dmeC5jbGVhcigpO1xuICAgIHRoaXMubmVidWxhUmluZ0dmeC5saW5lU3R5bGUoMS41LCBwYWxldHRlLm5lYnVsYVRpbnQsIDAuMjUpO1xuICAgIHRoaXMubmVidWxhUmluZ0dmeC5zdHJva2VFbGxpcHNlKGN4LCBjeSwgUiAqIDMuMSwgUiAqIDAuOTIpO1xuXG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZHVzdCkge1xuICAgICAgY29uc3QgYSA9IGQuYW5nbGUgKyB0aGlzLmVsYXBzZWQgKiBkLnNwZWVkO1xuICAgICAgY29uc3QgeCA9IGN4ICsgTWF0aC5jb3MoYSkgKiBSICogZC5kaXN0ICogMS4yNTtcbiAgICAgIGNvbnN0IHkgPSBjeSArIE1hdGguc2luKGEpICogUiAqIGQuZGlzdCAqIGQudGlsdDtcbiAgICAgIHRoaXMubmVidWxhUmluZ0dmeC5maWxsU3R5bGUocGFsZXR0ZS5uZWJ1bGFUaW50LCBkLmFscGhhKTtcbiAgICAgIHRoaXMubmVidWxhUmluZ0dmeC5maWxsQ2lyY2xlKHgsIHksIGQuc2l6ZSk7XG4gICAgfVxuXG4gICAgLy8gTWluaSBvcmJpdGluZyBob3N0IHN0YXIgKHVwcGVyLWxlZnQgb2YgcGxhbmV0KVxuICAgIGNvbnN0IHN0YXJBbmdsZSA9IC1NYXRoLlBJICogMC43OCArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDAuMzUpICogMC4wODtcbiAgICBjb25zdCBzdGFyWCA9IGN4ICsgTWF0aC5jb3Moc3RhckFuZ2xlKSAqIFIgKiAxLjQ4O1xuICAgIGNvbnN0IHN0YXJZID0gY3kgKyBNYXRoLnNpbihzdGFyQW5nbGUpICogUiAqIDEuMTg7XG4gICAgdGhpcy5uZWJ1bGFSaW5nR2Z4LmZpbGxTdHlsZShwYWxldHRlLnN0YXJDb2xvciwgMC4yKTtcbiAgICB0aGlzLm5lYnVsYVJpbmdHZnguZmlsbENpcmNsZShzdGFyWCwgc3RhclksIDI0ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMykgKiAzKTtcbiAgICB0aGlzLm5lYnVsYVJpbmdHZnguZmlsbFN0eWxlKHBhbGV0dGUuc3RhckNvbG9yLCAwLjUpO1xuICAgIHRoaXMubmVidWxhUmluZ0dmeC5maWxsQ2lyY2xlKHN0YXJYLCBzdGFyWSwgMTMpO1xuICAgIHRoaXMubmVidWxhUmluZ0dmeC5maWxsU3R5bGUoMHhmZmZmZmYsIDAuOTUpO1xuICAgIHRoaXMubmVidWxhUmluZ0dmeC5maWxsQ2lyY2xlKHN0YXJYLCBzdGFyWSwgNyk7XG5cbiAgICAvLyAyLiBMaXZlIGNyeXN0YWxsaW5lIHNwYXJrbGVzIG9uIHRoZSBwbGFuZXQgY3V0YXdheSArIHN5bnRoZXNpcyBidXJzdCBWRlhcbiAgICB0aGlzLmZ4R2Z4LmNsZWFyKCk7XG4gICAgY29uc3Qgc3BhcmtsZUNvbG9yID0gUGhhc2VyLkRpc3BsYXkuQ29sb3IuSGV4U3RyaW5nVG9Db2xvcihwYWxldHRlLm1hbnRsZVNwYXJrbGUpLmNvbG9yO1xuICAgIGNvbnN0IGFjdGl2ZUNvdW50ID0gTWF0aC5mbG9vcih0aGlzLnNwYXJrbGVzLmxlbmd0aCAqIGNsYW1wKHNwYXJrbGVJbnRlbnNpdHkgKyAwLjE1LCAwLjI1LCAxLjApKTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYWN0aXZlQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc3BhcmtsZXNbaV07XG4gICAgICBjb25zdCB0d2lua2xlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogcy5zcGVlZCArIHMucGhhc2UpO1xuICAgICAgaWYgKHR3aW5rbGUgPCAwLjM1KSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGFscGhhID0gKHR3aW5rbGUgLSAwLjM1KSAvIDAuNjUgKiBzcGFya2xlSW50ZW5zaXR5O1xuICAgICAgY29uc3Qgc3ggPSBjeCArIE1hdGguY29zKHMuYW5nbGUpICogUiAqIHMucmFkaXVzRnJhYztcbiAgICAgIGNvbnN0IHN5ID0gY3kgKyBNYXRoLnNpbihzLmFuZ2xlKSAqIFIgKiBzLnJhZGl1c0ZyYWM7XG4gICAgICBjb25zdCBzeiA9IHMuc2l6ZSAqICgwLjcgKyB0d2lua2xlICogMC42KTtcblxuICAgICAgLy8gNC1wb2ludCBkaWFtb25kIHN0YXIgZ2xpbnRcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKHNwYXJrbGVDb2xvciwgYWxwaGEpO1xuICAgICAgdGhpcy5meEdmeC5maWxsUmVjdChzeCAtIHN6LCBzeSAtIDAuOCwgc3ogKiAyLCAxLjYpO1xuICAgICAgdGhpcy5meEdmeC5maWxsUmVjdChzeCAtIDAuOCwgc3kgLSBzeiwgMS42LCBzeiAqIDIpO1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUoMHhmZmZmZmYsIGFscGhhKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbENpcmNsZShzeCwgc3ksIHN6ICogMC4zNSk7XG4gICAgfVxuXG4gICAgLy8gU3ludGhlc2lzIHNob2Nrd2F2ZSArIGJ1cnN0c1xuICAgIGlmICh0aGlzLnN5bnRoZXNpc0ZsYXNoID4gMCkge1xuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoNCAqIHRoaXMuc3ludGhlc2lzRmxhc2gsIDB4ZmZmZmZmLCB0aGlzLnN5bnRoZXNpc0ZsYXNoICogMC44NSk7XG4gICAgICB0aGlzLmZ4R2Z4LnN0cm9rZUNpcmNsZShjeCwgY3ksIHRoaXMuc2hvY2t3YXZlUmFkaXVzKTtcbiAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDIuNSAqIHRoaXMuc3ludGhlc2lzRmxhc2gsIHBhbGV0dGUubmVidWxhVGludCwgdGhpcy5zeW50aGVzaXNGbGFzaCAqIDAuNyk7XG4gICAgICB0aGlzLmZ4R2Z4LnN0cm9rZUNpcmNsZShjeCwgY3ksIHRoaXMuc2hvY2t3YXZlUmFkaXVzICogMC44Mik7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYnVyc3RzKSB7XG4gICAgICBjb25zdCBhID0gY2xhbXAoYi5saWZlIC8gYi5tYXhMaWZlLCAwLCAxKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKGIuY29sb3IsIGEpO1xuICAgICAgdGhpcy5meEdmeC5maWxsQ2lyY2xlKGIueCwgYi55LCBiLnNpemUgKiBhKTtcbiAgICB9XG5cbiAgICAvLyAzLiBDYWxsb3V0IHBvaW50ZXIgbGluZSB0byBzZWxlY3RlZC9ob3ZlcmVkIGN1dGF3YXkgbGF5ZXIgKGhpZGRlbiBpbiB0aXRsZSBtb2RlKVxuICAgIHRoaXMuY2FsbG91dEdmeC5jbGVhcigpO1xuICAgIGlmICh0aGlzLmlzVGl0bGVNb2RlKSB7XG4gICAgICB0aGlzLmNhbGxvdXRMYWJlbC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBmb2N1c0xheWVyID0gdGhpcy5ob3ZlcmVkTGF5ZXIgPz8gdGhpcy5zZWxlY3RlZExheWVyO1xuICAgIGNvbnN0IFtyTWluLCByTWF4XSA9IExBWUVSX1JBRElJW2ZvY3VzTGF5ZXJdO1xuICAgIGNvbnN0IG1pZFIgPSBSICogKChyTWluICsgck1heCkgKiAwLjUpO1xuICAgIGNvbnN0IGFuZ2xlQnlMYXllcjogUmVjb3JkPExheWVySWQsIG51bWJlcj4gPSB7XG4gICAgICBjb3JlOiAtMC4yMixcbiAgICAgIG1hbnRsZTogLTAuNTgsXG4gICAgICBjcnVzdDogLTAuOTUsXG4gICAgICBzdXJmYWNlOiAtMS4yOCxcbiAgICB9O1xuICAgIGNvbnN0IGEgPSBhbmdsZUJ5TGF5ZXJbZm9jdXNMYXllcl07XG4gICAgY29uc3QgYXggPSBjeCArIE1hdGguY29zKGEpICogbWlkUjtcbiAgICBjb25zdCBheSA9IGN5ICsgTWF0aC5zaW4oYSkgKiBtaWRSO1xuICAgIGNvbnN0IGV4ID0gY3ggKyBNYXRoLmNvcyhhKSAqIChSICsgMjQpO1xuICAgIGNvbnN0IGV5ID0gY3kgKyBNYXRoLnNpbihhKSAqIChSICsgMjQpO1xuICAgIGNvbnN0IGx4ID0gZXggKyAoZXggPj0gY3ggPyAxNCA6IC0xNCk7XG5cbiAgICB0aGlzLmNhbGxvdXRHZngubGluZVN0eWxlKDIsIDB4ZmZlOTg1LCAwLjkyKTtcbiAgICB0aGlzLmNhbGxvdXRHZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5jYWxsb3V0R2Z4Lm1vdmVUbyhheCwgYXkpO1xuICAgIHRoaXMuY2FsbG91dEdmeC5saW5lVG8oZXgsIGV5KTtcbiAgICB0aGlzLmNhbGxvdXRHZngubGluZVRvKGx4LCBleSk7XG4gICAgdGhpcy5jYWxsb3V0R2Z4LnN0cm9rZVBhdGgoKTtcbiAgICB0aGlzLmNhbGxvdXRHZnguZmlsbFN0eWxlKDB4ZmZlOTg1LCAxKTtcbiAgICB0aGlzLmNhbGxvdXRHZnguZmlsbENpcmNsZShheCwgYXksIDQpO1xuXG4gICAgY29uc3QgbGF5ZXJJbmZvID0gdGhpcy5yZWNpcGUubGF5ZXJzW2ZvY3VzTGF5ZXJdO1xuICAgIHRoaXMuY2FsbG91dExhYmVsLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5jYWxsb3V0TGFiZWwuc2V0VGV4dChgJHtsYXllckluZm8udGl0bGUucmVwbGFjZSgnUGxhbmV0YXJ5ICcsICcnKX06ICR7bGF5ZXJJbmZvLmZvcm11bGF9YCk7XG4gICAgdGhpcy5jYWxsb3V0TGFiZWwuc2V0T3JpZ2luKGV4ID49IGN4ID8gMCA6IDEsIDAuNSk7XG4gICAgdGhpcy5jYWxsb3V0TGFiZWwuc2V0UG9zaXRpb24oXG4gICAgICBjbGFtcChseCArIChleCA+PSBjeCA/IDQgOiAtNCksIDEyLCB0aGlzLnNjYWxlLndpZHRoIC0gMTQpLFxuICAgICAgY2xhbXAoZXksIDY0LCB0aGlzLnNjYWxlLmhlaWdodCAtIDY0KVxuICAgICk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7XG4gIENvbmNlcHREZWYsXG4gIExheWVySWQsXG4gIExheWVySW5mbyxcbiAgTWluZXJhbFNoYXJlLFxuICBNaXNzaW9uRGVmLFxuICBQbGFuZXRQYWxldHRlLFxuICBQbGFuZXRSZWNpcGUsXG4gIFJhdGlvUGFyYW1zLFxuICBSZWdpbWVUeXBlLFxuICBTdGFyUHJlc2V0LFxuICBab25lVHlwZSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgU09MQVJfQ08gPSAwLjU1O1xuZXhwb3J0IGNvbnN0IENBUkJPTl9USFJFU0hPTERfQ08gPSAwLjgwO1xuZXhwb3J0IGNvbnN0IFNPTEFSX01HU0kgPSAxLjA1O1xuXG5leHBvcnQgZnVuY3Rpb24gY2xhbXAodjogbnVtYmVyLCBtaW46IG51bWJlciwgbWF4OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5tYXgobWluLCBNYXRoLm1pbihtYXgsIHYpKTtcbn1cblxuZnVuY3Rpb24gbGVycChhOiBudW1iZXIsIGI6IG51bWJlciwgdDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIGEgKyAoYiAtIGEpICogY2xhbXAodCwgMCwgMSk7XG59XG5cbmZ1bmN0aW9uIGhleFRvUmdiKGhleDogc3RyaW5nKTogW251bWJlciwgbnVtYmVyLCBudW1iZXJdIHtcbiAgY29uc3QgY2xlYW4gPSBoZXgucmVwbGFjZSgnIycsICcnKTtcbiAgY29uc3QgbiA9IHBhcnNlSW50KGNsZWFuLCAxNik7XG4gIHJldHVybiBbKG4gPj4gMTYpICYgMjU1LCAobiA+PiA4KSAmIDI1NSwgbiAmIDI1NV07XG59XG5cbmZ1bmN0aW9uIHJnYlRvSGV4KHI6IG51bWJlciwgZzogbnVtYmVyLCBiOiBudW1iZXIpOiBzdHJpbmcge1xuICBjb25zdCB0b0hleCA9IChjOiBudW1iZXIpID0+IGNsYW1wKE1hdGgucm91bmQoYyksIDAsIDI1NSkudG9TdHJpbmcoMTYpLnBhZFN0YXJ0KDIsICcwJyk7XG4gIHJldHVybiBgIyR7dG9IZXgocil9JHt0b0hleChnKX0ke3RvSGV4KGIpfWA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBsZXJwQ29sb3IoaGV4QTogc3RyaW5nLCBoZXhCOiBzdHJpbmcsIHQ6IG51bWJlcik6IHN0cmluZyB7XG4gIGNvbnN0IFtyMSwgZzEsIGIxXSA9IGhleFRvUmdiKGhleEEpO1xuICBjb25zdCBbcjIsIGcyLCBiMl0gPSBoZXhUb1JnYihoZXhCKTtcbiAgcmV0dXJuIHJnYlRvSGV4KGxlcnAocjEsIHIyLCB0KSwgbGVycChnMSwgZzIsIHQpLCBsZXJwKGIxLCBiMiwgdCkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZVBsYW5ldFJlY2lwZShjb1JhdzogbnVtYmVyLCBtZ3NpUmF3OiBudW1iZXIsIHpvbmU6IFpvbmVUeXBlKTogUGxhbmV0UmVjaXBlIHtcbiAgY29uc3QgY28gPSBNYXRoLnJvdW5kKGNsYW1wKGNvUmF3LCAwLjMwLCAxLjIwKSAqIDEwMCkgLyAxMDA7XG4gIGNvbnN0IG1nc2kgPSBNYXRoLnJvdW5kKGNsYW1wKG1nc2lSYXcsIDAuNjAsIDEuNjApICogMTAwKSAvIDEwMDtcbiAgY29uc3QgcGFyYW1zOiBSYXRpb1BhcmFtcyA9IHsgY28sIG1nc2ksIHpvbmUgfTtcblxuICBsZXQgcmVnaW1lOiBSZWdpbWVUeXBlID0gJ3NpbGljYXRlJztcbiAgaWYgKGNvID49IDAuODUpIHtcbiAgICByZWdpbWUgPSAnY2FyYm9uJztcbiAgfSBlbHNlIGlmIChjbyA+PSAwLjc1KSB7XG4gICAgcmVnaW1lID0gJ3RyYW5zaXRpb24nO1xuICB9XG5cbiAgLy8gQ2FyYm9uIGJsZW5kIGZhY3RvciBhY3Jvc3MgdGhlIDAuNzIgLT4gMC45MCB0cmFuc2l0aW9uIGZvciBzbW9vdGggdmlzdWFsIGludGVycG9sYXRpb25cbiAgY29uc3QgY2FyYm9uQmxlbmQgPSBjbGFtcCgoY28gLSAwLjcyKSAvIDAuMTgsIDAsIDEpO1xuICAvLyBPbGl2aW5lIHZzIFB5cm94ZW5lIGJsZW5kIGZvciBNZy9TaSAoMC42MCAtPiAxLjYwKVxuICBjb25zdCBvbGl2aW5lQmxlbmQgPSBjbGFtcCgobWdzaSAtIDAuNzUpIC8gMC43MCwgMCwgMSk7XG5cbiAgLy8gQ2FsY3VsYXRlIG1pbmVyYWwgc2hhcmVzICYgcGh5c2ljYWwgbWV0cmljc1xuICBjb25zdCBkaWFtb25kVGhpY2tuZXNzS20gPVxuICAgIGNvIDwgMC43NlxuICAgICAgPyAwXG4gICAgICA6IE1hdGgucm91bmQobGVycCg0MCwgMTQ1MCwgY2xhbXAoKGNvIC0gMC43NikgLyAwLjQyLCAwLCAxKSkgKiBsZXJwKDEuMTIsIDAuODgsIG9saXZpbmVCbGVuZCkpO1xuXG4gIGNvbnN0IHF1YXJ0elBlcmNlbnQgPSBNYXRoLnJvdW5kKGxlcnAoNDgsIDIsIGNhcmJvbkJsZW5kKSAqIGxlcnAoMS4yMiwgMC43Miwgb2xpdmluZUJsZW5kKSk7XG4gIGNvbnN0IGNhcmJpZGVQZXJjZW50ID0gTWF0aC5yb3VuZChsZXJwKDAsIDU2LCBjYXJib25CbGVuZCkgKiBsZXJwKDEuMTUsIDAuODIsIG9saXZpbmVCbGVuZCkpO1xuICBjb25zdCBvbGl2aW5lUGVyY2VudCA9IE1hdGgucm91bmQobGVycCgyMiwgNjgsIG9saXZpbmVCbGVuZCkgKiAoMSAtIGNhcmJvbkJsZW5kICogMC44OCkpO1xuICBjb25zdCBweXJveGVuZVBlcmNlbnQgPSBNYXRoLnJvdW5kKGxlcnAoNTQsIDE0LCBvbGl2aW5lQmxlbmQpICogKDEgLSBjYXJib25CbGVuZCAqIDAuODgpKTtcblxuICBjb25zdCBzcGFya2xlSW50ZW5zaXR5ID1cbiAgICByZWdpbWUgPT09ICdjYXJib24nXG4gICAgICA/IGNsYW1wKDAuNjUgKyAoY28gLSAwLjg1KSAqIDEuMCwgMC42NSwgMS4wKVxuICAgICAgOiByZWdpbWUgPT09ICd0cmFuc2l0aW9uJ1xuICAgICAgICA/IDAuNDVcbiAgICAgICAgOiBjbGFtcCgwLjIyICsgKDEgLSBvbGl2aW5lQmxlbmQpICogMC4xOCwgMC4xOCwgMC40Mik7XG5cbiAgLy8gQnVpbGQgUGxhbmV0IENsYXNzaWZpY2F0aW9uICYgVGFnbGluZVxuICBsZXQgcGxhbmV0Q2xhc3MgPSAnU2lsaWNhdGUgRWFydGgnO1xuICBsZXQgdGFnbGluZSA9ICdPeHlnZW4tcmljaCByb2NrLCBxdWFydHogY29udGluZW50cywgYW5kIGxpcXVpZCB3YXRlciBvY2VhbnMuJztcblxuICBpZiAocmVnaW1lID09PSAnc2lsaWNhdGUnKSB7XG4gICAgaWYgKHpvbmUgPT09ICdob3QnKSB7XG4gICAgICBwbGFuZXRDbGFzcyA9IG1nc2kgPj0gMS4yOCA/ICdTY29yY2hlZCBPbGl2aW5lIExhdmEgV29ybGQnIDogJ01vbHRlbiBTaWxpY2F0ZSBTdXBlci1FYXJ0aCc7XG4gICAgICB0YWdsaW5lID0gJ1RvbyBjbG9zZSB0byBpdHMgc3RhciBmb3Igb2NlYW5zXHUyMDE0cml2ZXJzIG9mIGdsb3dpbmcgc2lsaWNhdGUgbGF2YSBjb2F0IGl0cyBxdWFydHogY3J1c3QuJztcbiAgICB9IGVsc2UgaWYgKG1nc2kgPj0gMS4yOCkge1xuICAgICAgcGxhbmV0Q2xhc3MgPSAnT2xpdmluZS1SaWNoIFRlY3RvbmljIEVhcnRoJztcbiAgICAgIHRhZ2xpbmUgPSAnRXh0cmEgbWFnbmVzaXVtIGJ1aWxkcyBhIHNvZnQsIGVtZXJhbGQtZ3JlZW4gb2xpdmluZSBtYW50bGUgdGhhdCBzdXBlcmNoYXJnZXMgcGxhdGUgdGVjdG9uaWNzLic7XG4gICAgfSBlbHNlIGlmIChtZ3NpIDw9IDAuODUpIHtcbiAgICAgIHBsYW5ldENsYXNzID0gJ1B5cm94ZW5lLVJpY2ggUXVhcnR6IFdvcmxkJztcbiAgICAgIHRhZ2xpbmUgPSAnRXh0cmEgc2lsaWNvbiBwYWNrcyB0aGUgY3J1c3Qgd2l0aCBzaGltbWVyaW5nIHF1YXJ0eiBhbmQgYSBzdGlmZmVyIGJyb256ZSBweXJveGVuZSBtYW50bGUuJztcbiAgICB9IGVsc2Uge1xuICAgICAgcGxhbmV0Q2xhc3MgPSAnU2lsaWNhdGUgRWFydGgnO1xuICAgICAgdGFnbGluZSA9ICdCYWxhbmNlZCBsaWtlIG91ciBTb2xhciBTeXN0ZW1cdTIwMTRveHlnZW4gYm9uZHMgd2l0aCBzaWxpY29uIHRvIGJ1aWxkIHF1YXJ0eiByb2NrIGFuZCBibHVlIG9jZWFucy4nO1xuICAgIH1cbiAgfSBlbHNlIGlmIChyZWdpbWUgPT09ICd0cmFuc2l0aW9uJykge1xuICAgIGlmICh6b25lID09PSAnaG90Jykge1xuICAgICAgcGxhbmV0Q2xhc3MgPSAnU2NvcmNoZWQgSHlicmlkIENhcmJpZGUgV29ybGQnO1xuICAgICAgdGFnbGluZSA9ICdSaWdodCBvbiB0aGUgMC44MCBjaGVtaWNhbCB0aXBwaW5nIHBvaW50XHUyMDE0c2lsaWNhdGUgbGF2YSBjb2xsaWRlcyB3aXRoIHNwYXJrbGluZyBjYXJiaWRlIHJpZGdlcy4nO1xuICAgIH0gZWxzZSB7XG4gICAgICBwbGFuZXRDbGFzcyA9ICdIeWJyaWQgU2lsaWNhdGUtQ2FyYmlkZSBXb3JsZCc7XG4gICAgICB0YWdsaW5lID0gJ0EgcmFyZSBjb3NtaWMgY3Jvc3Nyb2FkcyB3aGVyZSBxdWFydHogY2xpZmZzIGJvcmRlciBkYXJrIGdyYXBoaXRlIHNob3JlcyBhbmQgZWFybHkgZGlhbW9uZCBzZWFtcy4nO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBpZiAoem9uZSA9PT0gJ2hvdCcpIHtcbiAgICAgIHBsYW5ldENsYXNzID0gY28gPj0gMC45NSA/ICdTY29yY2hlZCBEaWFtb25kLUNhcmJpZGUgV29ybGQnIDogJ0hvdCBDYXJib24gU3VwZXItRWFydGgnO1xuICAgICAgdGFnbGluZSA9ICdMaWtlIGV4b3BsYW5ldCA1NSBDYW5jcmkgZTogYmxpc3RlcmluZyBncmFwaGl0ZSBwbGFpbnMgb3ZlciBhIGdsaXR0ZXJpbmcga2lsb21ldGVyLXRoaWNrIGRpYW1vbmQgbWFudGxlISc7XG4gICAgfSBlbHNlIGlmIChjbyA+PSAwLjk1KSB7XG4gICAgICBwbGFuZXRDbGFzcyA9ICdEaWFtb25kLU1hbnRsZSBDYXJib24gV29ybGQnO1xuICAgICAgdGFnbGluZSA9ICdDYXJib24gc3RlYWxzIGFsbCB0aGUgb3h5Z2VuISBFeHBlY3QgdGFyIGxha2VzLCBzaWxpY29uLWNhcmJpZGUgbW91bnRhaW5zLCBhbmQgYSB2YXN0IGRpYW1vbmQgbWFudGxlLic7XG4gICAgfSBlbHNlIHtcbiAgICAgIHBsYW5ldENsYXNzID0gJ0dyYXBoaXRlLUNydXN0IENhcmJvbiBXb3JsZCc7XG4gICAgICB0YWdsaW5lID0gJ1Bhc3QgdGhlIDAuODAgdGhyZXNob2xkXHUyMDE0c2lsaWNvbiBib25kcyB3aXRoIGNhcmJvbiBpbnN0ZWFkIG9mIG94eWdlbiwgZm9yZ2luZyBkYXJrIGdyYXBoaXRlIGNvbnRpbmVudHMuJztcbiAgICB9XG4gIH1cblxuICAvLyBDb21wdXRlIGNvaGVzaXZlIHBhbGV0dGUgY29udHJhc3RpbmcgUXVhcnR6LVJlZC9PY2hyZSBTaWxpY2F0ZSBXb3JsZHMgd2l0aCBEaWFtb25kLUNoYXJjb2FsIENhcmJvbiBXb3JsZHNcbiAgY29uc3Qgc2lsTWFudGxlT3V0ZXIgPSBsZXJwQ29sb3IoJyNjOTVmM2MnLCAnIzVmYTY2ZScsIG9saXZpbmVCbGVuZCk7IC8vIHB5cm94ZW5lIG9jaHJlLXJlZCAtPiBvbGl2aW5lIGVtZXJhbGRcbiAgY29uc3Qgc2lsTWFudGxlSW5uZXIgPSBsZXJwQ29sb3IoJyNmMjhiM2InLCAnIzhjZDQ2YycsIG9saXZpbmVCbGVuZCAqIDAuNDUpO1xuICBjb25zdCBjYXJiTWFudGxlT3V0ZXIgPSAnIzdlZThmYSc7IC8vIHNwYXJrbGluZyBkaWFtb25kIGN5YW4td2hpdGVcbiAgY29uc3QgY2FyYk1hbnRsZUlubmVyID0gJyNkOGY5ZmYnO1xuXG4gIGNvbnN0IHBhbGV0dGU6IFBsYW5ldFBhbGV0dGUgPSB7XG4gICAgYXRtb3NwaGVyZTpcbiAgICAgIHpvbmUgPT09ICdob3QnXG4gICAgICAgID8gbGVycENvbG9yKCcjZmY3YjNiJywgJyNmZjRkNmQnLCBjYXJib25CbGVuZClcbiAgICAgICAgOiBsZXJwQ29sb3IoJyM0Y2M5ZjAnLCAnI2UwYTk0ZicsIGNhcmJvbkJsZW5kKSxcbiAgICBzdXJmYWNlQmFzZTpcbiAgICAgIHpvbmUgPT09ICdob3QnXG4gICAgICAgID8gbGVycENvbG9yKCcjNmIyYTFlJywgJyMyNjIzMmInLCBjYXJib25CbGVuZClcbiAgICAgICAgOiBsZXJwQ29sb3IoJyNjNDZkNDUnLCAnIzJhMmQzNicsIGNhcmJvbkJsZW5kKSxcbiAgICBzdXJmYWNlQWNjZW50OlxuICAgICAgem9uZSA9PT0gJ2hvdCdcbiAgICAgICAgPyBsZXJwQ29sb3IoJyNmZjkxMzgnLCAnIzQ1ZDFjNicsIGNhcmJvbkJsZW5kKVxuICAgICAgICA6IGxlcnBDb2xvcignIzRmOWQ2OScsICcjMzhhM2E1JywgY2FyYm9uQmxlbmQpLFxuICAgIHN1cmZhY2VMaXF1aWQ6XG4gICAgICB6b25lID09PSAnaG90J1xuICAgICAgICA/IGxlcnBDb2xvcignI2ZmNWUxYScsICcjZmYzYjVjJywgY2FyYm9uQmxlbmQpXG4gICAgICAgIDogbGVycENvbG9yKCcjMWQ3ZWMyJywgJyMxYzE4MjQnLCBjYXJib25CbGVuZCksXG4gICAgY3J1c3RPdXRlcjogbGVycENvbG9yKCcjYzg1YTNhJywgJyMzMDM2NDInLCBjYXJib25CbGVuZCksXG4gICAgY3J1c3RJbm5lcjogbGVycENvbG9yKCcjZTA4YTU4JywgJyMyYTlkOGYnLCBjYXJib25CbGVuZCksXG4gICAgY3J1c3RWZWluOiBsZXJwQ29sb3IoJyNmZmQ5YjMnLCAnIzcyZWZkZCcsIGNhcmJvbkJsZW5kKSxcbiAgICBtYW50bGVPdXRlcjogbGVycENvbG9yKHNpbE1hbnRsZU91dGVyLCBjYXJiTWFudGxlT3V0ZXIsIGNhcmJvbkJsZW5kKSxcbiAgICBtYW50bGVJbm5lcjogbGVycENvbG9yKHNpbE1hbnRsZUlubmVyLCBjYXJiTWFudGxlSW5uZXIsIGNhcmJvbkJsZW5kKSxcbiAgICBtYW50bGVTcGFya2xlOiBsZXJwQ29sb3IoJyNmZmU3OWUnLCAnI2ZmZmZmZicsIGNhcmJvbkJsZW5kKSxcbiAgICBjb3JlT3V0ZXI6IGxlcnBDb2xvcignI2ZmOGMyYicsICcjYjg5MmZmJywgY2FyYm9uQmxlbmQpLFxuICAgIGNvcmVJbm5lcjogbGVycENvbG9yKCcjZmZmM2IwJywgJyNlMGY3ZmYnLCBjYXJib25CbGVuZCksXG4gICAgbmVidWxhVGludDogY2FyYm9uQmxlbmQgPCAwLjQ1ID8gMHhlMDdhNDUgOiBjYXJib25CbGVuZCA+IDAuNiA/IDB4MzhjOWM5IDogMHhkNGE0NGEsXG4gICAgc3RhckNvbG9yOiBjYXJib25CbGVuZCA8IDAuNDUgPyAweGZmZTQ5ZSA6IGNhcmJvbkJsZW5kID4gMC42ID8gMHg5OWYwZmYgOiAweGZmYzk3OCxcbiAgfTtcblxuICAvLyBUb3AgNCBtaW5lcmFsIGJyZWFrZG93biBmb3IgcmVhZG91dCBiYXJcbiAgY29uc3QgbWluZXJhbHM6IE1pbmVyYWxTaGFyZVtdID1cbiAgICByZWdpbWUgPT09ICdzaWxpY2F0ZSdcbiAgICAgID8gW1xuICAgICAgICAgIHsgbmFtZTogJ09saXZpbmUnLCBmb3JtdWxhOiAnTWdcdTIwODJTaU9cdTIwODQnLCBwZXJjZW50OiBNYXRoLm1heCgxMiwgb2xpdmluZVBlcmNlbnQpLCBjb2xvcjogJyM2NGM0N2EnIH0sXG4gICAgICAgICAgeyBuYW1lOiAnUHlyb3hlbmUnLCBmb3JtdWxhOiAnTWdTaU9cdTIwODMnLCBwZXJjZW50OiBNYXRoLm1heCgxMiwgcHlyb3hlbmVQZXJjZW50KSwgY29sb3I6ICcjZDk3YjRhJyB9LFxuICAgICAgICAgIHsgbmFtZTogJ1F1YXJ0eicsIGZvcm11bGE6ICdTaU9cdTIwODInLCBwZXJjZW50OiBNYXRoLm1heCg4LCBxdWFydHpQZXJjZW50KSwgY29sb3I6ICcjZjJiODgwJyB9LFxuICAgICAgICAgIHsgbmFtZTogJ0lyb24gQ29yZScsIGZvcm11bGE6ICdGZS1OaScsIHBlcmNlbnQ6IDI0LCBjb2xvcjogJyNmZjllNGEnIH0sXG4gICAgICAgIF1cbiAgICAgIDogcmVnaW1lID09PSAndHJhbnNpdGlvbidcbiAgICAgICAgPyBbXG4gICAgICAgICAgICB7IG5hbWU6ICdTaWxpY29uIENhcmJpZGUnLCBmb3JtdWxhOiAnU2lDJywgcGVyY2VudDogTWF0aC5tYXgoMTgsIGNhcmJpZGVQZXJjZW50KSwgY29sb3I6ICcjMzhjOWI5JyB9LFxuICAgICAgICAgICAgeyBuYW1lOiAnU2lsaWNhdGVzJywgZm9ybXVsYTogJ01nU2lPXHUyMDgzJywgcGVyY2VudDogMzAsIGNvbG9yOiAnI2Q5ODg0YScgfSxcbiAgICAgICAgICAgIHsgbmFtZTogJ0RpYW1vbmQvR3JhcGhpdGUnLCBmb3JtdWxhOiAnQycsIHBlcmNlbnQ6IDI2LCBjb2xvcjogJyNhOGYwZmYnIH0sXG4gICAgICAgICAgICB7IG5hbWU6ICdJcm9uLUNhcmJpZGUnLCBmb3JtdWxhOiAnRmVcdTIwODNDJywgcGVyY2VudDogMjIsIGNvbG9yOiAnI2M0OWJmZicgfSxcbiAgICAgICAgICBdXG4gICAgICAgIDogW1xuICAgICAgICAgICAgeyBuYW1lOiAnRGlhbW9uZCcsIGZvcm11bGE6ICdDIChjcnlzdGFsKScsIHBlcmNlbnQ6IE1hdGgucm91bmQobGVycCgyOCwgNDQsIGNsYW1wKChjbyAtIDAuODUpIC8gMC4zNSwgMCwgMSkpKSwgY29sb3I6ICcjYmRmN2ZmJyB9LFxuICAgICAgICAgICAgeyBuYW1lOiAnU2lsaWNvbiBDYXJiaWRlJywgZm9ybXVsYTogJ1NpQycsIHBlcmNlbnQ6IE1hdGgubWF4KDE2LCBjYXJiaWRlUGVyY2VudCAtIDE4KSwgY29sb3I6ICcjMmVjNGI2JyB9LFxuICAgICAgICAgICAgeyBuYW1lOiAnR3JhcGhpdGUnLCBmb3JtdWxhOiAnQyAobGF5ZXJzKScsIHBlcmNlbnQ6IDE4LCBjb2xvcjogJyM1YzY2N2EnIH0sXG4gICAgICAgICAgICB7IG5hbWU6ICdJcm9uLUNhcmJpZGUnLCBmb3JtdWxhOiAnRmVcdTIwODNDJywgcGVyY2VudDogMjAsIGNvbG9yOiAnI2I4OTJmZicgfSxcbiAgICAgICAgICBdO1xuXG4gIC8vIE5vcm1hbGl6ZSBtaW5lcmFsIHBlcmNlbnRhZ2VzIHRvIHN1bSB0byAxMDBcbiAgY29uc3QgdG90YWxNaW4gPSBtaW5lcmFscy5yZWR1Y2UoKGFjYywgbSkgPT4gYWNjICsgbS5wZXJjZW50LCAwKTtcbiAgaWYgKHRvdGFsTWluID4gMCkge1xuICAgIGxldCBydW5uaW5nID0gMDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IG1pbmVyYWxzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoaSA9PT0gbWluZXJhbHMubGVuZ3RoIC0gMSkge1xuICAgICAgICBtaW5lcmFsc1tpXS5wZXJjZW50ID0gTWF0aC5tYXgoNSwgMTAwIC0gcnVubmluZyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBtaW5lcmFsc1tpXS5wZXJjZW50ID0gTWF0aC5yb3VuZCgobWluZXJhbHNbaV0ucGVyY2VudCAvIHRvdGFsTWluKSAqIDEwMCk7XG4gICAgICAgIHJ1bm5pbmcgKz0gbWluZXJhbHNbaV0ucGVyY2VudDtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyBQbGFpbi1sYW5ndWFnZSBLLTEyIGV4cGxhbmF0aW9ucyBmb3IgZWFjaCBjdXRhd2F5IGxheWVyXG4gIGNvbnN0IGxheWVyczogUmVjb3JkPExheWVySWQsIExheWVySW5mbz4gPSBidWlsZExheWVyRXhwbGFuYXRpb25zKHBhcmFtcywgcmVnaW1lLCBkaWFtb25kVGhpY2tuZXNzS20pO1xuXG4gIHJldHVybiB7XG4gICAgcGFyYW1zLFxuICAgIHJlZ2ltZSxcbiAgICBwbGFuZXRDbGFzcyxcbiAgICB0YWdsaW5lLFxuICAgIGRpYW1vbmRUaGlja25lc3NLbSxcbiAgICBxdWFydHpQZXJjZW50LFxuICAgIGNhcmJpZGVQZXJjZW50LFxuICAgIG9saXZpbmVQZXJjZW50LFxuICAgIHB5cm94ZW5lUGVyY2VudCxcbiAgICBzcGFya2xlSW50ZW5zaXR5LFxuICAgIHBhbGV0dGUsXG4gICAgbWluZXJhbHMsXG4gICAgbGF5ZXJzLFxuICB9O1xufVxuXG5mdW5jdGlvbiBidWlsZExheWVyRXhwbGFuYXRpb25zKFxuICBwYXJhbXM6IFJhdGlvUGFyYW1zLFxuICByZWdpbWU6IFJlZ2ltZVR5cGUsXG4gIGRpYW1vbmRUaGlja25lc3NLbTogbnVtYmVyXG4pOiBSZWNvcmQ8TGF5ZXJJZCwgTGF5ZXJJbmZvPiB7XG4gIGNvbnN0IHsgY28sIG1nc2ksIHpvbmUgfSA9IHBhcmFtcztcblxuICBjb25zdCBjb3JlOiBMYXllckluZm8gPVxuICAgIHJlZ2ltZSA9PT0gJ3NpbGljYXRlJ1xuICAgICAgPyB7XG4gICAgICAgICAgaWQ6ICdjb3JlJyxcbiAgICAgICAgICB0aXRsZTogJ1BsYW5ldGFyeSBDb3JlJyxcbiAgICAgICAgICBtaW5lcmFsSGVhZGxpbmU6ICdJcm9uLU5pY2tlbCBBbGxveScsXG4gICAgICAgICAgZm9ybXVsYTogJ0ZlIFx1MDBCNyBOaScsXG4gICAgICAgICAgc3VtbWFyeTogJ0EgYmxhemluZy1ob3QgbWV0YWxsaWMgYmFsbCBhdCB0aGUgcGxhbmV0XHUyMDE5cyBjZW50ZXIgdGhhdCBwb3dlcnMgYSBwcm90ZWN0aXZlIG1hZ25ldGljIGZpZWxkLicsXG4gICAgICAgICAgd2h5SXRGb3JtZWQ6XG4gICAgICAgICAgICAnSXJvbiBpcyBoZWF2eSEgV2hpbGUgdGhlIHlvdW5nIHBsYW5ldCB3YXMgbW9sdGVuLCBkZW5zZSBpcm9uIGFuZCBuaWNrZWwgc2FuayB0byB0aGUgY2VudGVyIGxpa2UgbWFyYmxlcyBpbiBob25leS4nLFxuICAgICAgICAgIHJlYWxXb3JsZEZhY3Q6ICdFYXJ0aFx1MjAxOXMgY29yZSBpcyBuZWFybHkgYXMgaG90IGFzIHRoZSBzdXJmYWNlIG9mIHRoZSBTdW4gKH41LDUwMCBcdTAwQjBDKS4nLFxuICAgICAgICAgIGJhZGdlQ29sb3I6ICcjZmY5NDM2JyxcbiAgICAgICAgfVxuICAgICAgOiB7XG4gICAgICAgICAgaWQ6ICdjb3JlJyxcbiAgICAgICAgICB0aXRsZTogJ1BsYW5ldGFyeSBDb3JlJyxcbiAgICAgICAgICBtaW5lcmFsSGVhZGxpbmU6ICdJcm9uLUNhcmJpZGUgQ29yZScsXG4gICAgICAgICAgZm9ybXVsYTogJ0ZlXHUyMDgzQycsXG4gICAgICAgICAgc3VtbWFyeTogJ0EgZGVuc2UgbWV0YWxsaWMgY29yZSBpbmZ1c2VkIHdpdGggZGlzc29sdmVkIGNhcmJvbiwgZm9ybWluZyB1bHRyYS1oYXJkIGlyb24gY2FyYmlkZS4nLFxuICAgICAgICAgIHdoeUl0Rm9ybWVkOlxuICAgICAgICAgICAgYFdpdGggQy9PIGF0ICR7Y28udG9GaXhlZCgyKX0sIGV4dHJhIGNhcmJvbiBkaXNzb2x2ZXMgcmlnaHQgaW50byBzaW5raW5nIG1vbHRlbiBpcm9uIGR1cmluZyBwbGFuZXQgZm9ybWF0aW9uLmAsXG4gICAgICAgICAgcmVhbFdvcmxkRmFjdDogJ0lyb24gY2FyYmlkZSAoY2VtZW50aXRlKSBpcyB0aGUgc2FtZSBjb21wb3VuZCB0aGF0IG1ha2VzIGhpZ2gtY2FyYm9uIHN0ZWVsIHN1cGVyIHN0cm9uZyEnLFxuICAgICAgICAgIGJhZGdlQ29sb3I6ICcjYjg5MmZmJyxcbiAgICAgICAgfTtcblxuICBjb25zdCBtYW50bGU6IExheWVySW5mbyA9XG4gICAgcmVnaW1lID09PSAnc2lsaWNhdGUnXG4gICAgICA/IG1nc2kgPj0gMS4yNVxuICAgICAgICA/IHtcbiAgICAgICAgICAgIGlkOiAnbWFudGxlJyxcbiAgICAgICAgICAgIHRpdGxlOiAnUGxhbmV0YXJ5IE1hbnRsZScsXG4gICAgICAgICAgICBtaW5lcmFsSGVhZGxpbmU6ICdPbGl2aW5lLVJpY2ggUGVyaWRvdGl0ZScsXG4gICAgICAgICAgICBmb3JtdWxhOiAnTWdcdTIwODJTaU9cdTIwODQnLFxuICAgICAgICAgICAgc3VtbWFyeTogJ0EgZGVlcCwgZ2xvd2luZyBlbWVyYWxkLWdyZWVuIHJvY2sgbGF5ZXIgdGhhdCBmbG93cyBzbW9vdGhseSBvdmVyIG1pbGxpb25zIG9mIHllYXJzLicsXG4gICAgICAgICAgICB3aHlJdEZvcm1lZDpcbiAgICAgICAgICAgICAgYEhpZ2ggTWcvU2kgKCR7bWdzaS50b0ZpeGVkKDIpfSkgZ2l2ZXMgc2lsaWNvbiBwbGVudHkgb2YgbWFnbmVzaXVtIHBhcnRuZXJzIHRvIGJ1aWxkIE9saXZpbmUgaW5zdGVhZCBvZiBQeXJveGVuZS5gLFxuICAgICAgICAgICAgcmVhbFdvcmxkRmFjdDogJ0dlbS1xdWFsaXR5IG9saXZpbmUgaXMgdGhlIEF1Z3VzdCBiaXJ0aHN0b25lIFBlcmlkb3RcdTIwMTRhbmQgaXQgaGVscHMgY29udGluZW50cyBkcmlmdCEnLFxuICAgICAgICAgICAgYmFkZ2VDb2xvcjogJyM2NGM0N2EnLFxuICAgICAgICAgIH1cbiAgICAgICAgOiBtZ3NpIDw9IDAuODVcbiAgICAgICAgICA/IHtcbiAgICAgICAgICAgICAgaWQ6ICdtYW50bGUnLFxuICAgICAgICAgICAgICB0aXRsZTogJ1BsYW5ldGFyeSBNYW50bGUnLFxuICAgICAgICAgICAgICBtaW5lcmFsSGVhZGxpbmU6ICdQeXJveGVuZS1SaWNoIFNpbGljYXRlJyxcbiAgICAgICAgICAgICAgZm9ybXVsYTogJ01nU2lPXHUyMDgzJyxcbiAgICAgICAgICAgICAgc3VtbWFyeTogJ0Egc3RpZmZlciwgYnJvbnplLW9jaHJlIHNpbGljYXRlIHJvY2sgbWFudGxlIHJpY2ggaW4gY2hhaW4tc2hhcGVkIHNpbGljb24gY3J5c3RhbHMuJyxcbiAgICAgICAgICAgICAgd2h5SXRGb3JtZWQ6XG4gICAgICAgICAgICAgICAgYExvd2VyIE1nL1NpICgke21nc2kudG9GaXhlZCgyKX0pIGxlYXZlcyBsZXNzIG1hZ25lc2l1bSBwZXIgc2lsaWNvbiBhdG9tLCBmYXZvcmluZyBzdGlmZmVyIFB5cm94ZW5lIHJvY2suYCxcbiAgICAgICAgICAgICAgcmVhbFdvcmxkRmFjdDogJ0Egc3RpZmZlciBtYW50bGUgc2xvd3MgZG93biBwbGF0ZSB0ZWN0b25pY3MsIG1ha2luZyBnaWFudCBsb25nLWxpdmVkIHZvbGNhbm9lcyBtb3JlIGNvbW1vbi4nLFxuICAgICAgICAgICAgICBiYWRnZUNvbG9yOiAnI2Q5N2I0YScsXG4gICAgICAgICAgICB9XG4gICAgICAgICAgOiB7XG4gICAgICAgICAgICAgIGlkOiAnbWFudGxlJyxcbiAgICAgICAgICAgICAgdGl0bGU6ICdQbGFuZXRhcnkgTWFudGxlJyxcbiAgICAgICAgICAgICAgbWluZXJhbEhlYWRsaW5lOiAnQmFsYW5jZWQgU2lsaWNhdGUgTWFudGxlJyxcbiAgICAgICAgICAgICAgZm9ybXVsYTogJ01nXHUyMDgyU2lPXHUyMDg0ICsgTWdTaU9cdTIwODMnLFxuICAgICAgICAgICAgICBzdW1tYXJ5OiAnQSBjaHVybmluZyBsYXllciBvZiBob3QgbWFnbmVzaXVtLXNpbGljYXRlIHJvY2ssIGNsb3NlbHkgbWF0Y2hpbmcgRWFydGhcdTIwMTlzIG93biBpbnRlcmlvci4nLFxuICAgICAgICAgICAgICB3aHlJdEZvcm1lZDpcbiAgICAgICAgICAgICAgICBgT3h5Z2VuIG91dG51bWJlcnMgY2FyYm9uIChDL08gPSAke2NvLnRvRml4ZWQoMil9KSwgc28gbGVmdG92ZXIgb3h5Z2VuIGJvbmRzIHdpdGggc2lsaWNvbiBhbmQgbWFnbmVzaXVtLmAsXG4gICAgICAgICAgICAgIHJlYWxXb3JsZEZhY3Q6ICdFYXJ0aFx1MjAxOXMgbWFudGxlIG1ha2VzIHVwIGFib3V0IDg0JSBvZiBvdXIgcGxhbmV0XHUyMDE5cyB0b3RhbCB2b2x1bWUhJyxcbiAgICAgICAgICAgICAgYmFkZ2VDb2xvcjogJyNlMDhiNDUnLFxuICAgICAgICAgICAgfVxuICAgICAgOiByZWdpbWUgPT09ICd0cmFuc2l0aW9uJ1xuICAgICAgICA/IHtcbiAgICAgICAgICAgIGlkOiAnbWFudGxlJyxcbiAgICAgICAgICAgIHRpdGxlOiAnUGxhbmV0YXJ5IE1hbnRsZScsXG4gICAgICAgICAgICBtaW5lcmFsSGVhZGxpbmU6ICdIeWJyaWQgU2lsaWNhdGUgJiBEaWFtb25kIFNlYW1zJyxcbiAgICAgICAgICAgIGZvcm11bGE6ICdNZ1NpT1x1MjA4MyArIEMnLFxuICAgICAgICAgICAgc3VtbWFyeTogYEEgcmFyZSBtaXhlZCBtYW50bGUgd2hlcmUgc2lsaWNhdGUgcm9jayBpcyBzdHJlYWtlZCB3aXRoIH4ke2RpYW1vbmRUaGlja25lc3NLbX0ga20gb2YgZGlhbW9uZCB2ZWlucyFgLFxuICAgICAgICAgICAgd2h5SXRGb3JtZWQ6XG4gICAgICAgICAgICAgIGBOZWFyIEMvTyA9IDAuODAsIGNhcmJvbiBhbmQgb3h5Z2VuIGFsbW9zdCBjYW5jZWwgb3V0IGFzIENPIGdhc1x1MjAxNHNvIGJvdGggc2lsaWNhdGVzIGFuZCBjYXJib24gY3J5c3RhbHMgZm9ybS5gLFxuICAgICAgICAgICAgcmVhbFdvcmxkRmFjdDogJ0V2ZW4gYSB0aW55IDAuMDUgc2hpZnQgaW4gYSBzdGFyXHUyMDE5cyBDL08gcmF0aW8gY2FuIGNvbXBsZXRlbHkgcmV3cml0ZSBhIHBsYW5ldFx1MjAxOXMgZ2VvbG9neS4nLFxuICAgICAgICAgICAgYmFkZ2VDb2xvcjogJyM2ZmQ5ZDknLFxuICAgICAgICAgIH1cbiAgICAgICAgOiB7XG4gICAgICAgICAgICBpZDogJ21hbnRsZScsXG4gICAgICAgICAgICB0aXRsZTogJ1BsYW5ldGFyeSBNYW50bGUnLFxuICAgICAgICAgICAgbWluZXJhbEhlYWRsaW5lOiBgS2lsb21ldGVyLVRoaWNrIERpYW1vbmQgTGF5ZXJgLFxuICAgICAgICAgICAgZm9ybXVsYTogJ0MgKERpYW1vbmQpJyxcbiAgICAgICAgICAgIHN1bW1hcnk6IGBDcnVzaGluZyBpbnRlcmlvciBwcmVzc3VyZSBzcXVlZXplcyBwdXJlIGNhcmJvbiBpbnRvIGEgfiR7ZGlhbW9uZFRoaWNrbmVzc0ttfSBrbSBzcGFya2xpbmcgZGlhbW9uZCBtYW50bGUhYCxcbiAgICAgICAgICAgIHdoeUl0Rm9ybWVkOlxuICAgICAgICAgICAgICBgQWJvdmUgQy9PID0gMC44MCwgY2FyYm9uIGxvY2tzIHVwIEFMTCBveHlnZW4gYXMgQ08gZ2FzLiBMZWZ0b3ZlciBjYXJib24gc2lua3MgYW5kIGNyeXN0YWxsaXplcyBpbnRvIGRpYW1vbmQuYCxcbiAgICAgICAgICAgIHJlYWxXb3JsZEZhY3Q6ICdEaWFtb25kIGNvbmR1Y3RzIGhlYXQgNVx1MDBENyBiZXR0ZXIgdGhhbiBjb3BwZXIsIGNvb2xpbmcgY2FyYm9uIHBsYW5ldHMgZGlmZmVyZW50bHkgZnJvbSBFYXJ0aC4nLFxuICAgICAgICAgICAgYmFkZ2VDb2xvcjogJyM4ZWYwZmYnLFxuICAgICAgICAgIH07XG5cbiAgY29uc3QgY3J1c3Q6IExheWVySW5mbyA9XG4gICAgcmVnaW1lID09PSAnc2lsaWNhdGUnXG4gICAgICA/IHtcbiAgICAgICAgICBpZDogJ2NydXN0JyxcbiAgICAgICAgICB0aXRsZTogJ1BsYW5ldGFyeSBDcnVzdCcsXG4gICAgICAgICAgbWluZXJhbEhlYWRsaW5lOiAnUXVhcnR6ICYgR3Jhbml0ZSBSb2NrJyxcbiAgICAgICAgICBmb3JtdWxhOiAnU2lPXHUyMDgyJyxcbiAgICAgICAgICBzdW1tYXJ5OiAnQSBicmlnaHQgdGVycmFjb3R0YS1hbmQtc2FuZHN0b25lIHNoZWxsIGJ1aWx0IGZyb20gc2lsaWNvbi1veHlnZW4gY3J5c3RhbHMgbGlrZSBxdWFydHogYW5kIGZlbGRzcGFyLicsXG4gICAgICAgICAgd2h5SXRGb3JtZWQ6XG4gICAgICAgICAgICAnQmVjYXVzZSBveHlnZW4gd2FzIGFidW5kYW50IGluIHRoZSBuZWJ1bGEsIHNpbGljb24gZWFzaWx5IGJvbmRlZCB3aXRoIG94eWdlbiB0byBmb3JtIGxpZ2h0d2VpZ2h0IHNpbGljYSByb2NrLicsXG4gICAgICAgICAgcmVhbFdvcmxkRmFjdDogJ01vc3QgYmVhY2ggc2FuZCBvbiBFYXJ0aCBpcyBtYWRlIG9mIHRpbnkgd29ybi1kb3duIGdyYWlucyBvZiBxdWFydHogKFNpT1x1MjA4MikhJyxcbiAgICAgICAgICBiYWRnZUNvbG9yOiAnI2UwOGE1OCcsXG4gICAgICAgIH1cbiAgICAgIDogcmVnaW1lID09PSAndHJhbnNpdGlvbidcbiAgICAgICAgPyB7XG4gICAgICAgICAgICBpZDogJ2NydXN0JyxcbiAgICAgICAgICAgIHRpdGxlOiAnUGxhbmV0YXJ5IENydXN0JyxcbiAgICAgICAgICAgIG1pbmVyYWxIZWFkbGluZTogJ1F1YXJ0eiAmIFNpbGljb24tQ2FyYmlkZSBNaXgnLFxuICAgICAgICAgICAgZm9ybXVsYTogJ1NpT1x1MjA4MiArIFNpQycsXG4gICAgICAgICAgICBzdW1tYXJ5OiAnUGF0Y2h3b3JrIGNvbnRpbmVudHMgY29tYmluaW5nIHJlZGRpc2ggcXVhcnR6IHJvY2sgd2l0aCBkYXJrLCBzaGltbWVyaW5nIHNpbGljb24tY2FyYmlkZSByaWRnZXMuJyxcbiAgICAgICAgICAgIHdoeUl0Rm9ybWVkOlxuICAgICAgICAgICAgICAnSW4gdGhlIDAuNzVcdTIwMTMwLjg1IHRyYW5zaXRpb24gem9uZSwgbG9jYWwgcG9ja2V0cyBvZiBveHlnZW4gYW5kIGNhcmJvbiBjcmVhdGUgbmVpZ2hib3Jpbmcgc2lsaWNhdGUgYW5kIGNhcmJpZGUgcm9ja3MuJyxcbiAgICAgICAgICAgIHJlYWxXb3JsZEZhY3Q6ICdTaWxpY29uIGNhcmJpZGUgKE1vaXNzYW5pdGUpIGlzIG5lYXJseSBhcyBoYXJkIGFzIGRpYW1vbmQgYW5kIHNwYXJrbGVzIHdpdGggcmFpbmJvdyBmaXJlLicsXG4gICAgICAgICAgICBiYWRnZUNvbG9yOiAnIzQ4YjhhOCcsXG4gICAgICAgICAgfVxuICAgICAgICA6IHtcbiAgICAgICAgICAgIGlkOiAnY3J1c3QnLFxuICAgICAgICAgICAgdGl0bGU6ICdQbGFuZXRhcnkgQ3J1c3QnLFxuICAgICAgICAgICAgbWluZXJhbEhlYWRsaW5lOiAnR3JhcGhpdGUgJiBTaWxpY29uIENhcmJpZGUnLFxuICAgICAgICAgICAgZm9ybXVsYTogJ0MgKyBTaUMnLFxuICAgICAgICAgICAgc3VtbWFyeTogJ0Egc2xlZWsgY2hhcmNvYWwtYmxhY2sgY3J1c3Qgb2Ygc2xpcHBlcnkgZ3JhcGhpdGUgc2hlZXRzIHJlaW5mb3JjZWQgYnkgaXJpZGVzY2VudCBzaWxpY29uLWNhcmJpZGUgc3RvbmUuJyxcbiAgICAgICAgICAgIHdoeUl0Rm9ybWVkOlxuICAgICAgICAgICAgICAnV2l0aG91dCBzcGFyZSBveHlnZW4sIHNpbGljb24gYm9uZHMgZGlyZWN0bHkgd2l0aCBjYXJib24gdG8gZm9ybSBTaUMsIHRvcHBlZCBieSBwdXJlIGNhcmJvbiBncmFwaGl0ZSEnLFxuICAgICAgICAgICAgcmVhbFdvcmxkRmFjdDogJ0dyYXBoaXRlIGlzIHRoZSBzYW1lIGNhcmJvbiBtaW5lcmFsIGluc2lkZSBhIHdvb2RlbiBwZW5jaWxcdTIwMTRoZXJlIGl0IGZvcm1zIGVudGlyZSBtb3VudGFpbiByYW5nZXMhJyxcbiAgICAgICAgICAgIGJhZGdlQ29sb3I6ICcjMzhjOWI5JyxcbiAgICAgICAgICB9O1xuXG4gIGNvbnN0IHN1cmZhY2U6IExheWVySW5mbyA9XG4gICAgem9uZSA9PT0gJ2hvdCdcbiAgICAgID8gcmVnaW1lID09PSAnc2lsaWNhdGUnXG4gICAgICAgID8ge1xuICAgICAgICAgICAgaWQ6ICdzdXJmYWNlJyxcbiAgICAgICAgICAgIHRpdGxlOiAnU3VyZmFjZSAmIFNraWVzJyxcbiAgICAgICAgICAgIG1pbmVyYWxIZWFkbGluZTogJ01vbHRlbiBMYXZhIE9jZWFucycsXG4gICAgICAgICAgICBmb3JtdWxhOiAnU2lPXHUyMDgyIChsaXF1aWQpJyxcbiAgICAgICAgICAgIHN1bW1hcnk6ICdTY29yY2hlZCBhdCB+MSwyMDAgSyEgQW55IHdhdGVyIGJvaWxlZCBhd2F5IGxvbmcgYWdvLCBsZWF2aW5nIGdsb3dpbmcgcml2ZXJzIG9mIG1lbHRlZCBzaWxpY2F0ZSByb2NrLicsXG4gICAgICAgICAgICB3aHlJdEZvcm1lZDpcbiAgICAgICAgICAgICAgJ09yYml0aW5nIGNsb3NlIHRvIGl0cyBob3N0IHN0YXIga2VlcHMgdGhlIHN1cmZhY2UgaG90dGVyIHRoYW4gYSB2b2xjYW5vXHUyMDE0dG9vIGhvdCBmb3IgbGlxdWlkIHdhdGVyLicsXG4gICAgICAgICAgICByZWFsV29ybGRGYWN0OiAnRXhvcGxhbmV0IEtlcGxlci0xMGIgb3JiaXRzIHNvIGNsb3NlIHRvIGl0cyBzdGFyIHRoYXQgaXRzIGRheS1zaWRlIGlzIGEgcGVybWFuZW50IGxhdmEgb2NlYW4uJyxcbiAgICAgICAgICAgIGJhZGdlQ29sb3I6ICcjZmY2YjM1JyxcbiAgICAgICAgICB9XG4gICAgICAgIDoge1xuICAgICAgICAgICAgaWQ6ICdzdXJmYWNlJyxcbiAgICAgICAgICAgIHRpdGxlOiAnU3VyZmFjZSAmIFNraWVzJyxcbiAgICAgICAgICAgIG1pbmVyYWxIZWFkbGluZTogJ0luY2FuZGVzY2VudCBHcmFwaGl0ZSBQbGFpbnMnLFxuICAgICAgICAgICAgZm9ybXVsYTogJ0MgKyBDTycsXG4gICAgICAgICAgICBzdW1tYXJ5OiAnQmxpc3RlcmluZyBjaGFyY29hbCBwbGFpbnMgZ2xvd2luZyB3aXRoIGhvdCBmaXNzdXJlcyB1bmRlciBhIGhhenkgY2FyYm9uLW1vbm94aWRlIHNreS4nLFxuICAgICAgICAgICAgd2h5SXRGb3JtZWQ6XG4gICAgICAgICAgICAgICdFeHRyZW1lIHN0ZWxsYXIgaGVhdCBiYWtlcyBhd2F5IHRhciBsYWtlcywgbGVhdmluZyBoZWF0LXJlc2lzdGFudCBncmFwaGl0ZSBhbmQgc2lsaWNvbiBjYXJiaWRlIGJlaGluZC4nLFxuICAgICAgICAgICAgcmVhbFdvcmxkRmFjdDogJ1N1cGVyLUVhcnRoIDU1IENhbmNyaSBlIG9yYml0cyBpbiBqdXN0IDE4IGhvdXJzIGFuZCB3YXMgYSBmYW1vdXMgY2FuZGlkYXRlIGZvciBhIGNhcmJvbiB3b3JsZCEnLFxuICAgICAgICAgICAgYmFkZ2VDb2xvcjogJyNmZjVjNzcnLFxuICAgICAgICAgIH1cbiAgICAgIDogcmVnaW1lID09PSAnc2lsaWNhdGUnXG4gICAgICAgID8ge1xuICAgICAgICAgICAgaWQ6ICdzdXJmYWNlJyxcbiAgICAgICAgICAgIHRpdGxlOiAnU3VyZmFjZSAmIEh5ZHJvc3BoZXJlJyxcbiAgICAgICAgICAgIG1pbmVyYWxIZWFkbGluZTogJ0xpcXVpZCBXYXRlciBPY2VhbnMnLFxuICAgICAgICAgICAgZm9ybXVsYTogJ0hcdTIwODJPJyxcbiAgICAgICAgICAgIHN1bW1hcnk6ICdDb29sIGhhYml0YWJsZSB0ZW1wZXJhdHVyZXMgKH4zMDAgSykgYWxsb3cgb3h5Z2VuIGFuZCBoeWRyb2dlbiB0byBwb29sIGludG8gc3BhcmtsaW5nIGJsdWUgb2NlYW5zLicsXG4gICAgICAgICAgICB3aHlJdEZvcm1lZDpcbiAgICAgICAgICAgICAgJ1NwYXJlIG94eWdlbiBib25kZWQgd2l0aCBoeWRyb2dlbiB0byBtYWtlIGFidW5kYW50IHdhdGVyIHZhcG9yLCB3aGljaCByYWluZWQgZG93biBpbnRvIG9jZWFucyEnLFxuICAgICAgICAgICAgcmVhbFdvcmxkRmFjdDogJ0VhcnRoXHUyMDE5cyBvY2VhbnMgY292ZXIgNzElIG9mIHRoZSBzdXJmYWNlIGFuZCBtYWtlIG91ciB3b3JsZCB1bmlxdWVseSBob3NwaXRhYmxlIGZvciBsaWZlLicsXG4gICAgICAgICAgICBiYWRnZUNvbG9yOiAnIzM4YTNmMScsXG4gICAgICAgICAgfVxuICAgICAgICA6IHtcbiAgICAgICAgICAgIGlkOiAnc3VyZmFjZScsXG4gICAgICAgICAgICB0aXRsZTogJ1N1cmZhY2UgJiBIeWRyb3NwaGVyZScsXG4gICAgICAgICAgICBtaW5lcmFsSGVhZGxpbmU6ICdIeWRyb2NhcmJvbiAmIFRhciBMYWtlcycsXG4gICAgICAgICAgICBmb3JtdWxhOiAnQ0hcdTIwODQgXHUwMEI3IENcdTIwOTlIXHUyMDk4JyxcbiAgICAgICAgICAgIHN1bW1hcnk6ICdJbnN0ZWFkIG9mIHdhdGVyLCBkYXJrIG9pbHkgbGFrZXMgb2YgbWV0aGFuZSBhbmQgbGlxdWlkIHRhciBzaGltbWVyIHVuZGVyIGdvbGRlbiBzbW9nIGNsb3VkcyEnLFxuICAgICAgICAgICAgd2h5SXRGb3JtZWQ6XG4gICAgICAgICAgICAgICdCZWNhdXNlIGNhcmJvbiBzdG9sZSBhbGwgdGhlIG94eWdlbiwgaHlkcm9nZW4gaGFkIHRvIGJvbmQgd2l0aCBjYXJib25cdTIwMTRmb3JtaW5nIGh5ZHJvY2FyYm9ucyBpbnN0ZWFkIG9mIEhcdTIwODJPLicsXG4gICAgICAgICAgICByZWFsV29ybGRGYWN0OiAnU2F0dXJuXHUyMDE5cyBtb29uIFRpdGFuIGFscmVhZHkgaGFzIHJlYWwgbGlxdWlkIG1ldGhhbmUgbGFrZXNcdTIwMTRjYXJib24gcGxhbmV0cyBzY2FsZSB0aGF0IHVwIHBsYW5ldC13aWRlIScsXG4gICAgICAgICAgICBiYWRnZUNvbG9yOiAnI2Q5OWIzOCcsXG4gICAgICAgICAgfTtcblxuICByZXR1cm4geyBjb3JlLCBtYW50bGUsIGNydXN0LCBzdXJmYWNlIH07XG59XG5cbmV4cG9ydCBjb25zdCBNSVNTSU9OUzogTWlzc2lvbkRlZltdID0gW1xuICB7XG4gICAgaWQ6ICdtMV9zaWxpY2F0ZV9lYXJ0aCcsXG4gICAgbnVtYmVyOiAxLFxuICAgIHRpdGxlOiAnRm9yZ2UgYSBTaWxpY2F0ZSBFYXJ0aCcsXG4gICAgc2hvcnRHb2FsOiAnQy9PIDAuNDVcdTIwMTMwLjY1IFx1MDBCNyBNZy9TaSAwLjk1XHUyMDEzMS4yMCBcdTAwQjcgSGFiaXRhYmxlJyxcbiAgICBicmllZjpcbiAgICAgICdNYXRjaCBvdXIgU3VuXHUyMDE5cyByZWNpcGUhIFR1bmUgeW91ciBuZWJ1bGEgdG8gb3h5Z2VuLXJpY2ggU29sYXIgcmF0aW9zIGluIHRoZSBIYWJpdGFibGUgWm9uZSB0byBjb25kZW5zZSBxdWFydHogY29udGluZW50cyBhbmQgYmx1ZSB3YXRlciBvY2VhbnMuJyxcbiAgICBoaW50OiAnQWltIG5lYXIgdGhlIFN1blx1MjAxOXMgbm90Y2g6IEMvTyBcdTIyNDggMC41NSwgTWcvU2kgXHUyMjQ4IDEuMDUsIEhhYml0YWJsZSBab25lLicsXG4gICAgcmV3YXJkUG9pbnRzOiAxMDAsXG4gICAgY2hlY2s6IChwKSA9PiBwLmNvID49IDAuNDUgJiYgcC5jbyA8PSAwLjY1ICYmIHAubWdzaSA+PSAwLjk1ICYmIHAubWdzaSA8PSAxLjIwICYmIHAuem9uZSA9PT0gJ2hhYml0YWJsZScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ20yX2NhcmJvbl90aHJlc2hvbGQnLFxuICAgIG51bWJlcjogMixcbiAgICB0aXRsZTogJ0Nyb3NzIHRoZSBDYXJib24gVGhyZXNob2xkJyxcbiAgICBzaG9ydEdvYWw6ICdDL08gXHUyMjY1IDAuODUgKENhcmJvbiBXb3JsZCknLFxuICAgIGJyaWVmOlxuICAgICAgJ1B1c2ggQ2FyYm9uIHBhc3QgdGhlIDAuODAgdGlwcGluZyBwb2ludCEgU3RhcnZlIHNpbGljb24gb2Ygb3h5Z2VuIHNvIHRoZSBuZWJ1bGEgZm9yZ2VzIHNpbGljb24tY2FyYmlkZSBzdG9uZSBhbmQgZ3JhcGhpdGUgY3J1c3QuJyxcbiAgICBoaW50OiAnU2xpZGUgQy9PIHRvIDAuODUgb3IgaGlnaGVyLCB0aGVuIHByZXNzIFN5bnRoZXNpemUgUGxhbmV0LicsXG4gICAgcmV3YXJkUG9pbnRzOiAxNTAsXG4gICAgdW5sb2NrVG9vbDogJ3NwZWN0cnVtJyxcbiAgICB1bmxvY2tMYWJlbDogJ1N0ZWxsYXIgU3BlY3RydW0gQW5hbHl6ZXInLFxuICAgIGNoZWNrOiAocCkgPT4gcC5jbyA+PSAwLjg1LFxuICB9LFxuICB7XG4gICAgaWQ6ICdtM19kaWFtb25kX21hbnRsZScsXG4gICAgbnVtYmVyOiAzLFxuICAgIHRpdGxlOiAnQnVpbGQgYSBEaWFtb25kLU1hbnRsZSBXb3JsZCcsXG4gICAgc2hvcnRHb2FsOiAnQy9PIFx1MjI2NSAwLjk2IFx1MDBCNyBNZy9TaSAwLjcwXHUyMDEzMS4xMCBcdTAwQjcgSGFiaXRhYmxlJyxcbiAgICBicmllZjpcbiAgICAgICdTeW50aGVzaXplIGEgY29vbCBjYXJib24tcmljaCB3b3JsZCB3aXRoIGh5ZHJvY2FyYm9uIHRhciBsYWtlcyBhbmQgYSBtYXNzaXZlLCBraWxvbWV0ZXItdGhpY2sgc3BhcmtsaW5nIGRpYW1vbmQgbWFudGxlLicsXG4gICAgaGludDogJ1NldCBDL08gXHUyMjY1IDAuOTYsIE1nL1NpIGJldHdlZW4gMC43MCBhbmQgMS4xMCwgYW5kIEhhYml0YWJsZSBab25lLicsXG4gICAgcmV3YXJkUG9pbnRzOiAyMDAsXG4gICAgdW5sb2NrVG9vbDogJ3BoYXNlJyxcbiAgICB1bmxvY2tMYWJlbDogJ01pbmVyYWwgUGhhc2UgRGlhZ3JhbScsXG4gICAgY2hlY2s6IChwKSA9PiBwLmNvID49IDAuOTYgJiYgcC5tZ3NpID49IDAuNzAgJiYgcC5tZ3NpIDw9IDEuMTAgJiYgcC56b25lID09PSAnaGFiaXRhYmxlJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbTRfY2FuY3JpX2UnLFxuICAgIG51bWJlcjogNCxcbiAgICB0aXRsZTogJ01hdGNoIEV4b3BsYW5ldCA1NSBDYW5jcmkgZScsXG4gICAgc2hvcnRHb2FsOiAnQy9PIDAuODZcdTIwMTMxLjEyIFx1MDBCNyBNZy9TaSAwLjgwXHUyMDEzMS4yNSBcdTAwQjcgSW5uZXIgSG90JyxcbiAgICBicmllZjpcbiAgICAgICdSZWNyZWF0ZSB0aGUgZmFtb3VzIHNjb3JjaGluZyBzdXBlci1FYXJ0aCBjYW5kaWRhdGUgNTUgQ2FuY3JpIGUhIFVzZSBjYXJib24tcmljaCByYXRpb3MgaW4gdGhlIElubmVyIEhvdCBab25lLicsXG4gICAgaGludDogJ1N3aXRjaCB0byBJbm5lciBIb3QgWm9uZSAoMTIwMCBLKSwgQy9PIFx1MjI0OCAwLjk1XHUyMDEzMS4wNSwgTWcvU2kgXHUyMjQ4IDEuMDAuIFRpcDogY2hlY2sgeW91ciBTcGVjdHJ1bSBBbmFseXplciBwcmVzZXRzIScsXG4gICAgcmV3YXJkUG9pbnRzOiAyNTAsXG4gICAgY2hlY2s6IChwKSA9PiBwLmNvID49IDAuODYgJiYgcC5jbyA8PSAxLjEyICYmIHAubWdzaSA+PSAwLjgwICYmIHAubWdzaSA8PSAxLjI1ICYmIHAuem9uZSA9PT0gJ2hvdCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ201X29saXZpbmVfc3VwZXJlYXJ0aCcsXG4gICAgbnVtYmVyOiA1LFxuICAgIHRpdGxlOiAnT2xpdmluZSBUZWN0b25pYyBTdXBlci1FYXJ0aCcsXG4gICAgc2hvcnRHb2FsOiAnQy9PIDAuMzVcdTIwMTMwLjYwIFx1MDBCNyBNZy9TaSBcdTIyNjUgMS4zNSBcdTAwQjcgSGFiaXRhYmxlJyxcbiAgICBicmllZjpcbiAgICAgICdFbmdpbmVlciBhbiBveHlnZW4tcmljaCBvY2VhbiB3b3JsZCBwYWNrZWQgd2l0aCBzb2Z0LCBlbWVyYWxkLWdyZWVuIE9saXZpbmUgaW4gaXRzIG1hbnRsZSB0byBzdXBlcmNoYXJnZSBwbGF0ZSB0ZWN0b25pY3MhJyxcbiAgICBoaW50OiAnTG93ZXIgQy9PIHRvIDAuMzVcdTIwMTMwLjYwLCBib29zdCBNZy9TaSB0byAxLjM1KywgYW5kIGtlZXAgSGFiaXRhYmxlIFpvbmUuJyxcbiAgICByZXdhcmRQb2ludHM6IDMwMCxcbiAgICBjaGVjazogKHApID0+IHAuY28gPj0gMC4zNSAmJiBwLmNvIDw9IDAuNjAgJiYgcC5tZ3NpID49IDEuMzUgJiYgcC56b25lID09PSAnaGFiaXRhYmxlJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUUzogUmVjb3JkPHN0cmluZywgQ29uY2VwdERlZj4gPSB7XG4gIHNpbGljYXRlX2Jhc2ljczoge1xuICAgIGlkOiAnc2lsaWNhdGVfYmFzaWNzJyxcbiAgICB0aXRsZTogJ1doeSBFYXJ0aCBJcyBNYWRlIG9mIFNpbGljYXRlIFJvY2snLFxuICAgIHRhZzogJ09YWUdFTi1SSUNIIENIRU1JU1RSWSAoQy9PIDwgMC43NSknLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdBIFwic2lsaWNhdGVcIiBpcyBhbnkgcm9jayBidWlsdCBmcm9tIFNpbGljb24gKFNpKSBhbmQgT3h5Z2VuIChPKVx1MjAxNGxpa2UgYmVhY2ggc2FuZCAoUXVhcnR6KSBhbmQgdm9sY2FuaWMgYmFzYWx0LicsXG4gICAgaG93SXRXb3JrczpcbiAgICAgICdPdXIgU3VuIGhhcyBhbG1vc3QgdHdpY2UgYXMgbXVjaCBPeHlnZW4gYXMgQ2FyYm9uIChDL08gXHUyMjQ4IDAuNTUpLiBDYXJib24gZ3JhYnMgc29tZSBveHlnZW4gdG8gbWFrZSBDTyBnYXMsIGxlYXZpbmcgdG9ucyBvZiBsZWZ0b3ZlciBveHlnZW4gdG8gYnVpbGQgcXVhcnR6IHJvY2sgYW5kIGxpcXVpZCB3YXRlciAoSFx1MjA4Mk8pIScsXG4gICAga2l0Y2hlbkFuYWxvZ3k6XG4gICAgICAnVGhpbmsgb2YgT3h5Z2VuIGFzIGZsb3VyIGFuZCBDYXJib24gYXMgY29jb2E6IHdpdGggcGxlbnR5IG9mIGV4dHJhIGZsb3VyIGxlZnQgb3ZlciwgeW91IGNhbiBzdGlsbCBiYWtlIGEgd2hvbGUgbG9hZiBvZiBxdWFydHogY3J1c3QhJyxcbiAgfSxcbiAgY2FyYm9uX3RocmVzaG9sZDoge1xuICAgIGlkOiAnY2FyYm9uX3RocmVzaG9sZCcsXG4gICAgdGl0bGU6ICdZb3UgQ3Jvc3NlZCB0aGUgMC44MCBDYXJib24gVGhyZXNob2xkIScsXG4gICAgdGFnOiAnTkVXIFBIQVNFOiBDQVJCT04gUExBTkVUUycsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ1doZW4gYSBzdGFyXHUyMDE5cyBDL08gcmF0aW8gcGFzc2VzIDAuODAsIENhcmJvbiBvdXRjb21wZXRlcyBTaWxpY29uIGZvciBPeHlnZW5cdTIwMTRjb21wbGV0ZWx5IGZsaXBwaW5nIHdoYXQgcGxhbmV0cyBhcmUgbWFkZSBvZi4nLFxuICAgIGhvd0l0V29ya3M6XG4gICAgICAnQ2FyYm9uIGFuZCBPeHlnZW4gYm9uZCB0aWdodGx5IGludG8gQ2FyYm9uIE1vbm94aWRlIChDTykgZ2FzIGZpcnN0LiBXaXRoIFpFUk8gb3h5Z2VuIGxlZnQgZm9yIHNpbGljb24sIHNpbGljb24gYm9uZHMgd2l0aCBjYXJib24gdG8gbWFrZSBTaWxpY29uIENhcmJpZGUgKFNpQyksIHdoaWxlIGV4dHJhIGNhcmJvbiBmb3JtcyBncmFwaGl0ZSBjcnVzdCBhbmQgY3J1c2hlcyBpbnRvIGEgc3BhcmtsaW5nIERJQU1PTkQgbWFudGxlIScsXG4gICAga2l0Y2hlbkFuYWxvZ3k6XG4gICAgICAnSXRcdTIwMTlzIGxpa2UgYSBnYW1lIG9mIG11c2ljYWwgY2hhaXJzOiBDYXJib24gZ3JhYnMgZXZlcnkgT3h5Z2VuIGNoYWlyIGZpcnN0LCBzbyBTaWxpY29uIGhhcyB0byBwYWlyIHVwIHdpdGggbGVmdG92ZXIgQ2FyYm9uIGluc3RlYWQuJyxcbiAgfSxcbiAgdHJhbnNpdGlvbl96b25lOiB7XG4gICAgaWQ6ICd0cmFuc2l0aW9uX3pvbmUnLFxuICAgIHRpdGxlOiAnVGhlIENvc21pYyBUaXBwaW5nIFBvaW50ICgwLjc1XHUyMDEzMC44NSknLFxuICAgIHRhZzogJ0hZQlJJRCBUUkFOU0lUSU9OIFpPTkUnLFxuICAgIHBsYWluRGVmaW5pdGlvbjpcbiAgICAgICdCZXR3ZWVuIEMvTyAwLjc1IGFuZCAwLjg1LCBhIG5lYnVsYSBzaXRzIHJpZ2h0IG9uIHRoZSByYXpvclx1MjAxOXMgZWRnZSBiZXR3ZWVuIEVhcnRoLWxpa2Ugd29ybGRzIGFuZCBDYXJib24gd29ybGRzLicsXG4gICAgaG93SXRXb3JrczpcbiAgICAgICdTbWFsbCB0ZW1wZXJhdHVyZSBwb2NrZXRzIGRlY2lkZSB3aGV0aGVyIGxvY2FsIGR1c3QgY29uZGVuc2VzIGludG8gcmVkZGlzaCBxdWFydHogcm9jayBvciBkYXJrIHNpbGljb24tY2FyYmlkZSBjcnlzdGFscywgY3JlYXRpbmcgc3RyaXBlZCBoeWJyaWQgd29ybGRzLicsXG4gICAga2l0Y2hlbkFuYWxvZ3k6XG4gICAgICAnTGlrZSBmcmVlemluZyByYWluIHJpZ2h0IGF0IDAgXHUwMEIwQ1x1MjAxNGp1c3QgYSB0aW55IG51ZGdlIHRpcHMgdGhlIGVudGlyZSB3b3JsZCBmcm9tIGljeSBjcnVzdCB0byBsaXF1aWQhJyxcbiAgfSxcbiAgbWdzaV9iYWxhbmNlOiB7XG4gICAgaWQ6ICdtZ3NpX2JhbGFuY2UnLFxuICAgIHRpdGxlOiAnTWcvU2kgUmF0aW86IE9saXZpbmUgdnMuIFB5cm94ZW5lJyxcbiAgICB0YWc6ICdNQU5UTEUgTUlORVJBTE9HWScsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ1RoZSBNZy9TaSByYXRpbyBjb21wYXJlcyBNYWduZXNpdW0gKE1nKSB0byBTaWxpY29uIChTaSkgYXRvbXMsIGNvbnRyb2xsaW5nIGhvdyBlYXNpbHkgYSBwbGFuZXRcdTIwMTlzIG1hbnRsZSBmbG93cy4nLFxuICAgIGhvd0l0V29ya3M6XG4gICAgICAnSGlnaCBNZy9TaSAoPiAxLjI1KSBidWlsZHMgc29mdCBlbWVyYWxkLWdyZWVuIE9saXZpbmUsIHdoaWNoIGhlbHBzIHBsYXRlIHRlY3RvbmljcyByZWN5Y2xlIGNhcmJvbiBhbmQgc3RhYmlsaXplIGNsaW1hdGUuIExvdyBNZy9TaSAoPCAwLjg1KSBidWlsZHMgc3RpZmZlciBicm9uemUgUHlyb3hlbmUgcm9jay4nLFxuICAgIGtpdGNoZW5BbmFsb2d5OlxuICAgICAgJ09saXZpbmUgZmxvd3MgbGlrZSB3YXJtIHRhZmZ5IGluc2lkZSB0aGUgcGxhbmV0LCB3aGlsZSBQeXJveGVuZSBiZW5kcyBtb3JlIGxpa2UgY2hpbGxlZCBtb2RlbGluZyBjbGF5LicsXG4gIH0sXG4gIHRvb2xfc3BlY3RydW06IHtcbiAgICBpZDogJ3Rvb2xfc3BlY3RydW0nLFxuICAgIHRpdGxlOiAnVW5sb2NrZWQ6IFN0ZWxsYXIgU3BlY3RydW0gQW5hbHl6ZXIhJyxcbiAgICB0YWc6ICdSRUFMLVdPUkxEIEFTVFJPTk9NWSBUT09MJyxcbiAgICBwbGFpbkRlZmluaXRpb246XG4gICAgICAnQSBzcGVjdHJvZ3JhcGggc3BsaXRzIHN0YXJsaWdodCBpbnRvIGEgcmFpbmJvdyBzbyBhc3Ryb25vbWVycyBjYW4gcmVhZCBhIHN0YXJcdTIwMTlzIGNoZW1pY2FsIHJlY2lwZSBmcm9tIGxpZ2h0LXllYXJzIGF3YXkuJyxcbiAgICBob3dJdFdvcmtzOlxuICAgICAgJ0V2ZXJ5IGVsZW1lbnQgKEMsIE8sIE1nLCBTaSkgYWJzb3JicyBpdHMgb3duIHVuaXF1ZSBkYXJrIGJhcmNvZGUgbGluZXMgaW4gc3RhcmxpZ2h0LiBEZWVwZXIgbGluZXMgbWVhbiBtb3JlIG9mIHRoYXQgZWxlbWVudFx1MjAxNGxldHRpbmcgc2NpZW50aXN0cyBwcmVkaWN0IHVuc2VlbiBwbGFuZXQgaW50ZXJpb3JzIScsXG4gICAga2l0Y2hlbkFuYWxvZ3k6XG4gICAgICAnRXZlcnkgZWxlbWVudCBsZWF2ZXMgYSBkaXN0aW5jdCBiYXJjb2RlIG9uIHN0YXJsaWdodCwganVzdCBsaWtlIHNjYW5uaW5nIGl0ZW1zIGF0IGEgZ3JvY2VyeSBzdG9yZS4nLFxuICB9LFxuICB0b29sX3BoYXNlOiB7XG4gICAgaWQ6ICd0b29sX3BoYXNlJyxcbiAgICB0aXRsZTogJ1VubG9ja2VkOiBNaW5lcmFsIFBoYXNlIERpYWdyYW0hJyxcbiAgICB0YWc6ICdSRUFMLVdPUkxEIENPU01PQ0hFTUlTVFJZIE1BUCcsXG4gICAgcGxhaW5EZWZpbml0aW9uOlxuICAgICAgJ0EgUGhhc2UgRGlhZ3JhbSBpcyBhIHNjaWVudGlmaWMgbWFwIHNob3dpbmcgd2hpY2ggcm9jayBtaW5lcmFscyBmb3JtIGF0IGV2ZXJ5IGNvbWJpbmF0aW9uIG9mIEMvTyBhbmQgTWcvU2kuJyxcbiAgICBob3dJdFdvcmtzOlxuICAgICAgJ0dlb2xvZ2lzdHMgYW5kIHBsYW5ldGFyeSBzY2llbnRpc3RzIHBsb3QgQy9PIG9uIHRoZSBob3Jpem9udGFsIGF4aXMgYW5kIE1nL1NpIG9uIHRoZSB2ZXJ0aWNhbCBheGlzLiBUYXAgYW55d2hlcmUgb24gdGhlIGRpYWdyYW0gdG8ganVtcCBzdHJhaWdodCB0byB0aGF0IHN0YXJcdTIwMTlzIHJlY2lwZSEnLFxuICAgIGtpdGNoZW5BbmFsb2d5OlxuICAgICAgJ1RoaW5rIG9mIGl0IGxpa2UgYSB3ZWF0aGVyIG1hcCwgZXhjZXB0IGluc3RlYWQgb2YgcmFpbiBhbmQgc25vdywgaXQgcHJlZGljdHMgUXVhcnR6LCBPbGl2aW5lLCBvciBEaWFtb25kIScsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgU1RBUl9QUkVTRVRTOiBTdGFyUHJlc2V0W10gPSBbXG4gIHtcbiAgICBpZDogJ3N1bicsXG4gICAgbmFtZTogJ1RoZSBTdW4gKFNvbCknLFxuICAgIGNvbnN0ZWxsYXRpb246ICdPdXIgU29sYXIgU3lzdGVtJyxcbiAgICBjbzogMC41NSxcbiAgICBtZ3NpOiAxLjA1LFxuICAgIHpvbmU6ICdoYWJpdGFibGUnLFxuICAgIG5vdGU6ICdPeHlnZW4tcmljaCBHLXR5cGUgc3Rhclx1MjAxNHRoZSBiZW5jaG1hcmsgcmVjaXBlIGZvciBzaWxpY2F0ZSByb2NreSB3b3JsZHMgbGlrZSBFYXJ0aCBhbmQgTWFycy4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjYW5jcmk1NScsXG4gICAgbmFtZTogJzU1IENhbmNyaSBBJyxcbiAgICBjb25zdGVsbGF0aW9uOiAnQ2FuY2VyICg0MSBsaWdodC15ZWFycyknLFxuICAgIGNvOiAwLjk4LFxuICAgIG1nc2k6IDEuMDIsXG4gICAgem9uZTogJ2hvdCcsXG4gICAgbm90ZTogJ0hvc3RzIHNjb3JjaGluZyBzdXBlci1FYXJ0aCA1NSBDYW5jcmkgZVx1MjAxNGEgZmFtb3VzIGVhcmx5IGNhbmRpZGF0ZSBmb3IgYSBkaWFtb25kLW1hbnRsZSBjYXJib24gcGxhbmV0IScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2hkMTk5OTQnLFxuICAgIG5hbWU6ICdIRCAxOTk5NCcsXG4gICAgY29uc3RlbGxhdGlvbjogJ0NldHVzICg3MyBsaWdodC15ZWFycyknLFxuICAgIGNvOiAwLjgyLFxuICAgIG1nc2k6IDAuOTQsXG4gICAgem9uZTogJ2hhYml0YWJsZScsXG4gICAgbm90ZTogJ1JpZ2h0IG5lYXIgdGhlIDAuODAgdHJhbnNpdGlvbiB0aHJlc2hvbGQgd2hlcmUgaHlicmlkIHNpbGljYXRlLWNhcmJpZGUgcGxhbmV0cyBjb3VsZCBjb25kZW5zZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdrZXBsZXIxMCcsXG4gICAgbmFtZTogJ0tlcGxlci0xMCcsXG4gICAgY29uc3RlbGxhdGlvbjogJ0RyYWNvICg2MDggbGlnaHQteWVhcnMpJyxcbiAgICBjbzogMC40OCxcbiAgICBtZ3NpOiAxLjM4LFxuICAgIHpvbmU6ICdoYWJpdGFibGUnLFxuICAgIG5vdGU6ICdIaWdoIE1nL1NpIG94eWdlbi1yaWNoIHN0YXJcdTIwMTRpZGVhbCBmb3IgZm9yZ2luZyBvbGl2aW5lLXJpY2ggcm9ja3kgd29ybGRzIHdpdGggYWN0aXZlIG1hbnRsZXMuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBpbnRlcmZhY2UgVHV0b3JpYWxTdGVwRGVmIHtcbiAgaWQ6IG51bWJlcjtcbiAgdGl0bGU6IHN0cmluZztcbiAgYm9keTogc3RyaW5nO1xuICB0YXJnZXRTZWxlY3Rvcjogc3RyaW5nO1xuICBhY3Rpb25IaW50OiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwRGVmW10gPSBbXG4gIHtcbiAgICBpZDogMCxcbiAgICB0aXRsZTogJ1dlbGNvbWUgdG8gTmVidWxhIFJhdGlvIEZvcmdlIScsXG4gICAgYm9keTogJ1BsYW5ldHMgYXJlIGJ1aWx0IGZyb20gdGhlIHNhbWUgZ2FzIGNsb3VkIChuZWJ1bGEpIGFzIHRoZWlyIHN0YXIuIEJ5IHR1bmluZyBqdXN0IHR3byBjaGVtaWNhbCByYXRpb3NcdTIwMTRDYXJib24tdG8tT3h5Z2VuIChDL08pIGFuZCBNYWduZXNpdW0tdG8tU2lsaWNvbiAoTWcvU2kpXHUyMDE0eW91IGRlY2lkZSB3aGV0aGVyIGEgc3RhciBmb3JnZXMgYW4gRWFydGgtbGlrZSBxdWFydHogd29ybGQgb3IgYSBzcGFya2xpbmcgZGlhbW9uZCBwbGFuZXQhJyxcbiAgICB0YXJnZXRTZWxlY3RvcjogJyNwbGFuZXQtc3RhZ2UtaGludCcsXG4gICAgYWN0aW9uSGludDogJ0NsaWNrIE5leHQgdG8gbGVhcm4geW91ciBMYWIgTWl4ZXIgY29udHJvbHMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAxLFxuICAgIHRpdGxlOiAnU3RlcCAxOiBEaWFsIHRoZSBDL08gUmF0aW8nLFxuICAgIGJvZHk6ICdUaGlzIHNsaWRlciBzZXRzIENhcmJvbiBkaXZpZGVkIGJ5IE94eWdlbi4gQmVsb3cgMC44MCAobGlrZSBvdXIgU3VuIGF0IDAuNTUpLCBleHRyYSBveHlnZW4gYnVpbGRzIHF1YXJ0eiByb2NrIGFuZCB3YXRlciBvY2VhbnMuIEFib3ZlIDAuODAsIGNhcmJvbiBzdGVhbHMgYWxsIHRoZSBveHlnZW5cdTIwMTRmb3JtaW5nIGdyYXBoaXRlIGNydXN0cyBhbmQgZGlhbW9uZCBtYW50bGVzIScsXG4gICAgdGFyZ2V0U2VsZWN0b3I6ICcjY28tY29udHJvbC1ib3gnLFxuICAgIGFjdGlvbkhpbnQ6ICdUcnkgc2xpZGluZyBDL08gbm93LCBvciBjbGljayBOZXh0LicsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICB0aXRsZTogJ1N0ZXAgMjogVHVuZSBNZy9TaSAmIFpvbmUnLFxuICAgIGJvZHk6ICdNZy9TaSBiYWxhbmNlcyBlbWVyYWxkIE9saXZpbmUgKGhpZ2gpIHZzLiBicm9uemUgUHlyb3hlbmUgKGxvdykgaW5zaWRlIHRoZSBtYW50bGUuIFRoZSBDb25kZW5zYXRpb24gWm9uZSBzd2l0Y2hlcyBiZXR3ZWVuIGNvb2wgSGFiaXRhYmxlIG9jZWFucy90YXIgbGFrZXMgYW5kIHNjb3JjaGluZyBJbm5lciBIb3QgbGF2YSB3b3JsZHMuJyxcbiAgICB0YXJnZXRTZWxlY3RvcjogJyNtZ3NpLWNvbnRyb2wtYm94JyxcbiAgICBhY3Rpb25IaW50OiAnQ2xpY2sgTmV4dCB0byBzZWUgaG93IHRvIGluc3BlY3QgcGxhbmV0IGxheWVycy4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgdGl0bGU6ICdTdGVwIDM6IEluc3BlY3QgTGF5ZXJzICYgU3ludGhlc2l6ZSEnLFxuICAgIGJvZHk6ICdUYXAgYW55IGxheWVyIG9uIHRoZSBjdXRhd2F5IHBsYW5ldCAob3IgdGhlIGxheWVyIGJ1dHRvbnMgYmVsb3cgaXQpIHRvIGxlYXJuIHdoYXQgbWluZXJhbHMgZm9ybWVkIGFuZCB3aHkuIFdoZW4geW91ciByYXRpb3MgbWF0Y2ggdGhlIHRvcCBNaXNzaW9uIGdvYWwsIGhpdCBcIlN5bnRoZXNpemUgUGxhbmV0XCIgdG8gbG9jayBpdCBpbiEnLFxuICAgIHRhcmdldFNlbGVjdG9yOiAnI2J0bi1zeW50aGVzaXplJyxcbiAgICBhY3Rpb25IaW50OiAnUmVhZHk/IENsaWNrIFN0YXJ0IEZvcmdpbmchJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIENBUkJPTl9USFJFU0hPTERfQ08sXG4gIENPTkNFUFRTLFxuICBNSVNTSU9OUyxcbiAgU09MQVJfQ08sXG4gIFNUQVJfUFJFU0VUUyxcbiAgVFVUT1JJQUxfU1RFUFMsXG59IGZyb20gJy4uL2RhdGEvY29zbW9jaGVtaXN0cnknO1xuaW1wb3J0IHR5cGUge1xuICBDb25jZXB0RGVmLFxuICBMYXllcklkLFxuICBNaXNzaW9uRGVmLFxuICBQbGFuZXRSZWNpcGUsXG4gIFJhdGlvUGFyYW1zLFxuICBTYXZlRGF0YSxcbiAgWm9uZVR5cGUsXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBMYWJVSUNhbGxiYWNrcyB7XG4gIG9uU3RhcnRHYW1lOiAoKSA9PiB2b2lkO1xuICBvblBhcmFtc0NoYW5nZTogKHBhcmFtczogUmF0aW9QYXJhbXMpID0+IHZvaWQ7XG4gIG9uU3ludGhlc2l6ZTogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3RMYXllcjogKGxheWVyOiBMYXllcklkKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IGJvb2xlYW47XG4gIG9uVHV0b3JpYWxDb21wbGV0ZTogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3RTdGFyUHJlc2V0OiAoY286IG51bWJlciwgbWdzaTogbnVtYmVyLCB6b25lOiBab25lVHlwZSkgPT4gdm9pZDtcbiAgb25DbGlja0F1ZGlvOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgTGFiVUkge1xuICBwcml2YXRlIGNiOiBMYWJVSUNhbGxiYWNrcztcbiAgcHJpdmF0ZSBldmVudHM6IEV2ZW50RW1pdHRlcjtcblxuICBwcml2YXRlIHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkUm9vdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhcnRCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgY29TbGlkZXI6IEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgbWdzaVNsaWRlcjogSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBjb1ZhbEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtZ3NpVmFsRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvVGFnRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1nc2lUYWdFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgem9uZUhhYkJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgem9uZUhvdEJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgc3ludGhCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcGxhbmV0Q2xhc3NFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcGxhbmV0VGFnbGluZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkaWFtb25kU3RhdEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtaW5lcmFsQmFyc0VsOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGxheWVyVGl0bGVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbGF5ZXJGb3JtdWxhRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGxheWVyU3VtbWFyeUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBsYXllcldoeUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBsYXllckZhY3RFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbGF5ZXJQaWxsczogTm9kZUxpc3RPZjxIVE1MQnV0dG9uRWxlbWVudD47XG5cbiAgcHJpdmF0ZSBtaXNzaW9uQmFkZ2VFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWlzc2lvblRpdGxlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1pc3Npb25Hb2FsRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNjb3JlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG11dGVCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blNwZWN0cnVtOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5QaGFzZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuR2xvc3Nhcnk6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkhlbHA6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdHV0b3JpYWxDYXJkOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRTdGVwQmFkZ2U6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHR1dFRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRCb2R5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXROZXh0QnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRTa2lwQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGNvbmNlcHRNb2RhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2VwdFRhZzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2VwdFRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0RGVmOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0SG93OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25jZXB0QW5hbG9neTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2VwdENsb3NlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHRvb2xNb2RhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdG9vbE1vZGFsVGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRvb2xNb2RhbEJvZHk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRvb2xNb2RhbENsb3NlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHRvYXN0RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgY3VycmVudFJlY2lwZSE6IFBsYW5ldFJlY2lwZTtcbiAgcHJpdmF0ZSBjdXJyZW50TGF5ZXI6IExheWVySWQgPSAnbWFudGxlJztcbiAgcHJpdmF0ZSB0dXRvcmlhbFN0ZXAgPSAtMTtcbiAgcHJpdmF0ZSBhY3RpdmVUb29sOiAnc3BlY3RydW0nIHwgJ3BoYXNlJyB8ICdnbG9zc2FyeScgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsYXN0U2F2ZSE6IFNhdmVEYXRhO1xuXG4gIGNvbnN0cnVjdG9yKGV2ZW50czogRXZlbnRFbWl0dGVyLCBjYjogTGFiVUlDYWxsYmFja3MpIHtcbiAgICB0aGlzLmV2ZW50cyA9IGV2ZW50cztcbiAgICB0aGlzLmNiID0gY2I7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICAgIHRoaXMuaHVkUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcm9vdCcpITtcbiAgICB0aGlzLnN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5jb1NsaWRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItY28nKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICAgIHRoaXMubWdzaVNsaWRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItbWdzaScpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gICAgdGhpcy5jb1ZhbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1jbycpITtcbiAgICB0aGlzLm1nc2lWYWxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtbWdzaScpITtcbiAgICB0aGlzLmNvVGFnRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFnLWNvJykhO1xuICAgIHRoaXMubWdzaVRhZ0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhZy1tZ3NpJykhO1xuICAgIHRoaXMuem9uZUhhYkJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tem9uZS1oYWInKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnpvbmVIb3RCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXpvbmUtaG90JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5zeW50aEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3ludGhlc2l6ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5wbGFuZXRDbGFzc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BsYW5ldC1jbGFzcy1uYW1lJykhO1xuICAgIHRoaXMucGxhbmV0VGFnbGluZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BsYW5ldC1jbGFzcy10YWdsaW5lJykhO1xuICAgIHRoaXMuZGlhbW9uZFN0YXRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaWFtb25kLXN0YXQnKSE7XG4gICAgdGhpcy5taW5lcmFsQmFyc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21pbmVyYWwtYmFycycpITtcblxuICAgIHRoaXMubGF5ZXJUaXRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xheWVyLXRpdGxlJykhO1xuICAgIHRoaXMubGF5ZXJGb3JtdWxhRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGF5ZXItZm9ybXVsYScpITtcbiAgICB0aGlzLmxheWVyU3VtbWFyeUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xheWVyLXN1bW1hcnknKSE7XG4gICAgdGhpcy5sYXllcldoeUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xheWVyLXdoeScpITtcbiAgICB0aGlzLmxheWVyRmFjdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xheWVyLWZhY3QnKSE7XG4gICAgdGhpcy5sYXllclBpbGxzID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnLmxheWVyLXBpbGwnKTtcblxuICAgIHRoaXMubWlzc2lvbkJhZGdlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWlzc2lvbi1iYWRnZScpITtcbiAgICB0aGlzLm1pc3Npb25UaXRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21pc3Npb24tdGl0bGUnKSE7XG4gICAgdGhpcy5taXNzaW9uR29hbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21pc3Npb24tZ29hbCcpITtcbiAgICB0aGlzLnNjb3JlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2NvcmUtdmFsJykhO1xuICAgIHRoaXMubXV0ZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuU3BlY3RydW0gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRvb2wtc3BlY3RydW0nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0blBoYXNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10b29sLXBoYXNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5HbG9zc2FyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdG9vbC1nbG9zc2FyeScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuSGVscCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taGVscCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy50dXRvcmlhbENhcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtY2FyZCcpITtcbiAgICB0aGlzLnR1dFN0ZXBCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtc3RlcC1iYWRnZScpITtcbiAgICB0aGlzLnR1dFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC10aXRsZScpITtcbiAgICB0aGlzLnR1dEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LWJvZHknKSE7XG4gICAgdGhpcy50dXROZXh0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMudHV0U2tpcEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LXNraXAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuY29uY2VwdE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtbW9kYWwnKSE7XG4gICAgdGhpcy5jb25jZXB0VGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdGFnJykhO1xuICAgIHRoaXMuY29uY2VwdFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdGl0bGUnKSE7XG4gICAgdGhpcy5jb25jZXB0RGVmID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtZGVmJykhO1xuICAgIHRoaXMuY29uY2VwdEhvdyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LWhvdycpITtcbiAgICB0aGlzLmNvbmNlcHRBbmFsb2d5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtYW5hbG9neScpITtcbiAgICB0aGlzLmNvbmNlcHRDbG9zZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29uY2VwdC1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy50b29sTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbC1tb2RhbCcpITtcbiAgICB0aGlzLnRvb2xNb2RhbFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Rvb2wtbW9kYWwtdGl0bGUnKSE7XG4gICAgdGhpcy50b29sTW9kYWxCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Rvb2wtbW9kYWwtYm9keScpITtcbiAgICB0aGlzLnRvb2xNb2RhbENsb3NlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10b29sLWNsb3NlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLnRvYXN0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGFiLXRvYXN0JykhO1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25TdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGVtaXRSYXRpb3MgPSAoKSA9PiB7XG4gICAgICBjb25zdCBjbyA9IHBhcnNlRmxvYXQodGhpcy5jb1NsaWRlci52YWx1ZSk7XG4gICAgICBjb25zdCBtZ3NpID0gcGFyc2VGbG9hdCh0aGlzLm1nc2lTbGlkZXIudmFsdWUpO1xuICAgICAgY29uc3Qgem9uZTogWm9uZVR5cGUgPSB0aGlzLnpvbmVIb3RCdG4uY2xhc3NMaXN0LmNvbnRhaW5zKCdhY3RpdmUnKSA/ICdob3QnIDogJ2hhYml0YWJsZSc7XG4gICAgICB0aGlzLmNiLm9uUGFyYW1zQ2hhbmdlKHsgY28sIG1nc2ksIHpvbmUgfSk7XG4gICAgfTtcblxuICAgIHRoaXMuY29TbGlkZXIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCBlbWl0UmF0aW9zKTtcbiAgICB0aGlzLm1nc2lTbGlkZXIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCBlbWl0UmF0aW9zKTtcblxuICAgIHRoaXMuem9uZUhhYkJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25DbGlja0F1ZGlvKCk7XG4gICAgICB0aGlzLnpvbmVIYWJCdG4uY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgICB0aGlzLnpvbmVIb3RCdG4uY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJyk7XG4gICAgICBlbWl0UmF0aW9zKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnpvbmVIb3RCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uQ2xpY2tBdWRpbygpO1xuICAgICAgdGhpcy56b25lSG90QnRuLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgICAgdGhpcy56b25lSGFiQnRuLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xuICAgICAgZW1pdFJhdGlvcygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zeW50aEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25TeW50aGVzaXplKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmxheWVyUGlsbHMuZm9yRWFjaCgocGlsbCkgPT4ge1xuICAgICAgcGlsbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgbGF5ZXIgPSBwaWxsLmRhdGFzZXQubGF5ZXIgYXMgTGF5ZXJJZDtcbiAgICAgICAgaWYgKGxheWVyKSB0aGlzLmNiLm9uU2VsZWN0TGF5ZXIobGF5ZXIpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuY2Iub25Ub2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24obXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5IZWxwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vbkNsaWNrQXVkaW8oKTtcbiAgICAgIHRoaXMuc3RhcnRUdXRvcmlhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TcGVjdHJ1bS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25DbGlja0F1ZGlvKCk7XG4gICAgICBpZiAoIXRoaXMubGFzdFNhdmU/LnVubG9ja2VkU3BlY3RydW0pIHtcbiAgICAgICAgdGhpcy5zaG93VG9hc3QoJ0NvbXBsZXRlIE1pc3Npb24gMiAoQ3Jvc3MgdGhlIENhcmJvbiBUaHJlc2hvbGQpIHRvIHVubG9jayB0aGUgU3BlY3RydW0gQW5hbHl6ZXIhJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIHRoaXMub3BlblRvb2xNb2RhbCgnc3BlY3RydW0nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUGhhc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uQ2xpY2tBdWRpbygpO1xuICAgICAgaWYgKCF0aGlzLmxhc3RTYXZlPy51bmxvY2tlZFBoYXNlKSB7XG4gICAgICAgIHRoaXMuc2hvd1RvYXN0KCdDb21wbGV0ZSBNaXNzaW9uIDMgKERpYW1vbmQtTWFudGxlIFdvcmxkKSB0byB1bmxvY2sgdGhlIE1pbmVyYWwgUGhhc2UgRGlhZ3JhbSEnKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgdGhpcy5vcGVuVG9vbE1vZGFsKCdwaGFzZScpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5HbG9zc2FyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25DbGlja0F1ZGlvKCk7XG4gICAgICB0aGlzLm9wZW5Ub29sTW9kYWwoJ2dsb3NzYXJ5Jyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnR1dE5leHRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uQ2xpY2tBdWRpbygpO1xuICAgICAgdGhpcy5hZHZhbmNlVHV0b3JpYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMudHV0U2tpcEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25DbGlja0F1ZGlvKCk7XG4gICAgICB0aGlzLmVuZFR1dG9yaWFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNvbmNlcHRDbG9zZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25DbGlja0F1ZGlvKCk7XG4gICAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMudG9vbE1vZGFsQ2xvc2VCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uQ2xpY2tBdWRpbygpO1xuICAgICAgdGhpcy5hY3RpdmVUb29sID0gbnVsbDtcbiAgICAgIHRoaXMudG9vbE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIGZvciBkZXNrdG9wIGFjY2Vzc2liaWxpdHlcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLnRvb2xNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgdGhpcy5hY3RpdmVUb29sID0gbnVsbDtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRSZWFkeSgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0QnRuLmRpc2FibGVkID0gZmFsc2U7XG4gICAgdGhpcy5zdGFydEJ0bi50ZXh0Q29udGVudCA9ICdTdGFydCBMYWInO1xuICB9XG5cbiAgcHVibGljIHNob3dHYW1lcGxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZFJvb3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlTXV0ZUJ1dHRvbihtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZUJ0bi50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcbiAgICB0aGlzLm11dGVCdG4udGl0bGUgPSBtdXRlZCA/ICdVbm11dGUgQXVkaW8nIDogJ011dGUgQXVkaW8nO1xuICB9XG5cbiAgcHVibGljIHJlbmRlclJlY2lwZShyZWNpcGU6IFBsYW5ldFJlY2lwZSwgc2VsZWN0ZWRMYXllcjogTGF5ZXJJZCk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudFJlY2lwZSA9IHJlY2lwZTtcbiAgICB0aGlzLmN1cnJlbnRMYXllciA9IHNlbGVjdGVkTGF5ZXI7XG4gICAgY29uc3QgeyBjbywgbWdzaSwgem9uZSB9ID0gcmVjaXBlLnBhcmFtcztcblxuICAgIHRoaXMuY29TbGlkZXIudmFsdWUgPSBjby50b0ZpeGVkKDIpO1xuICAgIHRoaXMubWdzaVNsaWRlci52YWx1ZSA9IG1nc2kudG9GaXhlZCgyKTtcbiAgICB0aGlzLmNvVmFsRWwudGV4dENvbnRlbnQgPSBjby50b0ZpeGVkKDIpO1xuICAgIHRoaXMubWdzaVZhbEVsLnRleHRDb250ZW50ID0gbWdzaS50b0ZpeGVkKDIpO1xuXG4gICAgdGhpcy56b25lSGFiQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHpvbmUgPT09ICdoYWJpdGFibGUnKTtcbiAgICB0aGlzLnpvbmVIb3RCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgem9uZSA9PT0gJ2hvdCcpO1xuXG4gICAgLy8gUmVnaW1lIHRhZyBvbiBDL08gcmVhZG91dFxuICAgIGlmIChyZWNpcGUucmVnaW1lID09PSAnY2FyYm9uJykge1xuICAgICAgdGhpcy5jb1RhZ0VsLnRleHRDb250ZW50ID0gJ0NhcmJvbiBXb3JsZCc7XG4gICAgICB0aGlzLmNvVGFnRWwuY2xhc3NOYW1lID0gJ3JhdGlvLWNoaXAgY2FyYm9uJztcbiAgICB9IGVsc2UgaWYgKHJlY2lwZS5yZWdpbWUgPT09ICd0cmFuc2l0aW9uJykge1xuICAgICAgdGhpcy5jb1RhZ0VsLnRleHRDb250ZW50ID0gJ1RyYW5zaXRpb24gWm9uZSc7XG4gICAgICB0aGlzLmNvVGFnRWwuY2xhc3NOYW1lID0gJ3JhdGlvLWNoaXAgdHJhbnNpdGlvbic7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY29UYWdFbC50ZXh0Q29udGVudCA9IE1hdGguYWJzKGNvIC0gU09MQVJfQ08pIDw9IDAuMDUgPyAnU29sYXIgU2lsaWNhdGUnIDogJ1NpbGljYXRlIFJvY2snO1xuICAgICAgdGhpcy5jb1RhZ0VsLmNsYXNzTmFtZSA9ICdyYXRpby1jaGlwIHNpbGljYXRlJztcbiAgICB9XG5cbiAgICAvLyBNZy9TaSB0YWdcbiAgICBpZiAobWdzaSA+PSAxLjI1KSB7XG4gICAgICB0aGlzLm1nc2lUYWdFbC50ZXh0Q29udGVudCA9ICdPbGl2aW5lLVJpY2gnO1xuICAgICAgdGhpcy5tZ3NpVGFnRWwuY2xhc3NOYW1lID0gJ3JhdGlvLWNoaXAgb2xpdmluZSc7XG4gICAgfSBlbHNlIGlmIChtZ3NpIDw9IDAuODUpIHtcbiAgICAgIHRoaXMubWdzaVRhZ0VsLnRleHRDb250ZW50ID0gJ1B5cm94ZW5lLVJpY2gnO1xuICAgICAgdGhpcy5tZ3NpVGFnRWwuY2xhc3NOYW1lID0gJ3JhdGlvLWNoaXAgcHlyb3hlbmUnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm1nc2lUYWdFbC50ZXh0Q29udGVudCA9ICdCYWxhbmNlZCBNYW50bGUnO1xuICAgICAgdGhpcy5tZ3NpVGFnRWwuY2xhc3NOYW1lID0gJ3JhdGlvLWNoaXAgYmFsYW5jZWQnO1xuICAgIH1cblxuICAgIHRoaXMucGxhbmV0Q2xhc3NFbC50ZXh0Q29udGVudCA9IHJlY2lwZS5wbGFuZXRDbGFzcztcbiAgICB0aGlzLnBsYW5ldFRhZ2xpbmVFbC50ZXh0Q29udGVudCA9IHJlY2lwZS50YWdsaW5lO1xuXG4gICAgaWYgKHJlY2lwZS5kaWFtb25kVGhpY2tuZXNzS20gPiAwKSB7XG4gICAgICB0aGlzLmRpYW1vbmRTdGF0RWwudGV4dENvbnRlbnQgPSBgXHVEODNEXHVEQzhFIERpYW1vbmQgTWFudGxlOiB+JHtyZWNpcGUuZGlhbW9uZFRoaWNrbmVzc0ttfSBrbWA7XG4gICAgICB0aGlzLmRpYW1vbmRTdGF0RWwuY2xhc3NOYW1lID0gJ2RpYW1vbmQtcGlsbCBhY3RpdmUnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmRpYW1vbmRTdGF0RWwudGV4dENvbnRlbnQgPSBgXHVEODNFXHVERUE4IFF1YXJ0eiBDcnVzdDogfiR7cmVjaXBlLnF1YXJ0elBlcmNlbnR9JSBTaU9cdTIwODJgO1xuICAgICAgdGhpcy5kaWFtb25kU3RhdEVsLmNsYXNzTmFtZSA9ICdkaWFtb25kLXBpbGwgc2lsaWNhdGUnO1xuICAgIH1cblxuICAgIC8vIE1pbmVyYWwgYnJlYWtkb3duIHN0YWNrZWQgYmFyXG4gICAgdGhpcy5taW5lcmFsQmFyc0VsLmlubmVySFRNTCA9IHJlY2lwZS5taW5lcmFsc1xuICAgICAgLm1hcChcbiAgICAgICAgKG0pID0+IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cIm1pbmVyYWwtY2hpcFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWluZXJhbC1kb3RcIiBzdHlsZT1cImJhY2tncm91bmQ6JHttLmNvbG9yfVwiPjwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1pbmVyYWwtbmFtZVwiPiR7bS5uYW1lfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1pbmVyYWwtcGN0XCI+JHttLnBlcmNlbnR9JTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+YFxuICAgICAgKVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgdGhpcy5yZW5kZXJMYXllckNhcmQocmVjaXBlLCBzZWxlY3RlZExheWVyKTtcblxuICAgIC8vIElmIFNwZWN0cnVtIG9yIFBoYXNlIG1vZGFsIGlzIG9wZW4sIGtlZXAgaXQgbGl2ZS1zeW5jZWQhXG4gICAgaWYgKHRoaXMuYWN0aXZlVG9vbCA9PT0gJ3NwZWN0cnVtJykge1xuICAgICAgdGhpcy5kcmF3U3BlY3RydW1DYW52YXMoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuYWN0aXZlVG9vbCA9PT0gJ3BoYXNlJykge1xuICAgICAgdGhpcy5kcmF3UGhhc2VEaWFncmFtQ2FudmFzKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlckxheWVyQ2FyZChyZWNpcGU6IFBsYW5ldFJlY2lwZSwgbGF5ZXI6IExheWVySWQpOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRMYXllciA9IGxheWVyO1xuICAgIGNvbnN0IGluZm8gPSByZWNpcGUubGF5ZXJzW2xheWVyXTtcbiAgICB0aGlzLmxheWVyVGl0bGVFbC50ZXh0Q29udGVudCA9IGAke2luZm8udGl0bGV9IFx1MjAxNCAke2luZm8ubWluZXJhbEhlYWRsaW5lfWA7XG4gICAgdGhpcy5sYXllckZvcm11bGFFbC50ZXh0Q29udGVudCA9IGluZm8uZm9ybXVsYTtcbiAgICB0aGlzLmxheWVyRm9ybXVsYUVsLnN0eWxlLmJvcmRlckNvbG9yID0gaW5mby5iYWRnZUNvbG9yO1xuICAgIHRoaXMubGF5ZXJGb3JtdWxhRWwuc3R5bGUuY29sb3IgPSBpbmZvLmJhZGdlQ29sb3I7XG4gICAgdGhpcy5sYXllclN1bW1hcnlFbC50ZXh0Q29udGVudCA9IGluZm8uc3VtbWFyeTtcbiAgICB0aGlzLmxheWVyV2h5RWwudGV4dENvbnRlbnQgPSBpbmZvLndoeUl0Rm9ybWVkO1xuICAgIHRoaXMubGF5ZXJGYWN0RWwudGV4dENvbnRlbnQgPSBpbmZvLnJlYWxXb3JsZEZhY3Q7XG5cbiAgICB0aGlzLmxheWVyUGlsbHMuZm9yRWFjaCgocGlsbCkgPT4ge1xuICAgICAgcGlsbC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBwaWxsLmRhdGFzZXQubGF5ZXIgPT09IGxheWVyKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXJQcm9ncmVzcyhzYXZlOiBTYXZlRGF0YSwgYWN0aXZlTWlzc2lvbjogTWlzc2lvbkRlZiB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLmxhc3RTYXZlID0gc2F2ZTtcbiAgICB0aGlzLnNjb3JlRWwudGV4dENvbnRlbnQgPSBgJHtzYXZlLnNjb3JlfSBwdHNgO1xuXG4gICAgaWYgKGFjdGl2ZU1pc3Npb24pIHtcbiAgICAgIHRoaXMubWlzc2lvbkJhZGdlRWwudGV4dENvbnRlbnQgPSBgTUlTU0lPTiAke2FjdGl2ZU1pc3Npb24ubnVtYmVyfS8ke01JU1NJT05TLmxlbmd0aH1gO1xuICAgICAgdGhpcy5taXNzaW9uVGl0bGVFbC50ZXh0Q29udGVudCA9IGFjdGl2ZU1pc3Npb24udGl0bGU7XG4gICAgICB0aGlzLm1pc3Npb25Hb2FsRWwudGV4dENvbnRlbnQgPSBhY3RpdmVNaXNzaW9uLnNob3J0R29hbDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5taXNzaW9uQmFkZ2VFbC50ZXh0Q29udGVudCA9ICdGUkVFIEZPUkdFJztcbiAgICAgIHRoaXMubWlzc2lvblRpdGxlRWwudGV4dENvbnRlbnQgPSAnTWFzdGVyIENvc21vY2hlbWlzdCEnO1xuICAgICAgdGhpcy5taXNzaW9uR29hbEVsLnRleHRDb250ZW50ID0gJ0FsbCA1IG1pc3Npb25zIGNvbXBsZXRlIFx1MjAxNCBleHBlcmltZW50IGZyZWVseSEnO1xuICAgIH1cblxuICAgIHRoaXMuYnRuU3BlY3RydW0uY2xhc3NMaXN0LnRvZ2dsZSgnbG9ja2VkJywgIXNhdmUudW5sb2NrZWRTcGVjdHJ1bSk7XG4gICAgdGhpcy5idG5TcGVjdHJ1bS50ZXh0Q29udGVudCA9IHNhdmUudW5sb2NrZWRTcGVjdHJ1bSA/ICdcdUQ4M0NcdURGMDggU3BlY3RydW0nIDogJ1x1RDgzRFx1REQxMiBTcGVjdHJ1bSc7XG5cbiAgICB0aGlzLmJ0blBoYXNlLmNsYXNzTGlzdC50b2dnbGUoJ2xvY2tlZCcsICFzYXZlLnVubG9ja2VkUGhhc2UpO1xuICAgIHRoaXMuYnRuUGhhc2UudGV4dENvbnRlbnQgPSBzYXZlLnVubG9ja2VkUGhhc2UgPyAnXHVEODNEXHVEREZBIFBoYXNlIE1hcCcgOiAnXHVEODNEXHVERDEyIFBoYXNlIE1hcCc7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgdGhpcy5yZW5kZXJUdXRvcmlhbFN0ZXAoKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRUdXRvcmlhbFN0ZXAoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy50dXRvcmlhbFN0ZXA7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgKyAxID49IFRVVE9SSUFMX1NURVBTLmxlbmd0aCkge1xuICAgICAgdGhpcy5lbmRUdXRvcmlhbCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCArPSAxO1xuICAgICAgdGhpcy5yZW5kZXJUdXRvcmlhbFN0ZXAoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZW5kVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAtMTtcbiAgICB0aGlzLmNsZWFyVHV0b3JpYWxIaWdobGlnaHRzKCk7XG4gICAgdGhpcy50dXRvcmlhbENhcmQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5jYi5vblR1dG9yaWFsQ29tcGxldGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJUdXRvcmlhbEhpZ2hsaWdodHMoKTogdm9pZCB7XG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnLnR1dC1oaWdobGlnaHQnKS5mb3JFYWNoKChlbCkgPT4gZWwuY2xhc3NMaXN0LnJlbW92ZSgndHV0LWhpZ2hsaWdodCcpKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVHV0b3JpYWxTdGVwKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1t0aGlzLnR1dG9yaWFsU3RlcF07XG4gICAgaWYgKCFzdGVwKSByZXR1cm47XG4gICAgdGhpcy5jbGVhclR1dG9yaWFsSGlnaGxpZ2h0cygpO1xuICAgIHRoaXMudHV0b3JpYWxDYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMudHV0U3RlcEJhZGdlLnRleHRDb250ZW50ID0gYEdVSURFICR7dGhpcy50dXRvcmlhbFN0ZXAgKyAxfSAvICR7VFVUT1JJQUxfU1RFUFMubGVuZ3RofWA7XG4gICAgdGhpcy50dXRUaXRsZS50ZXh0Q29udGVudCA9IHN0ZXAudGl0bGU7XG4gICAgdGhpcy50dXRCb2R5LnRleHRDb250ZW50ID0gc3RlcC5ib2R5O1xuICAgIHRoaXMudHV0TmV4dEJ0bi50ZXh0Q29udGVudCA9XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9PT0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSA/ICdTdGFydCBGb3JnaW5nIScgOiAnTmV4dCBcdTIxOTInO1xuXG4gICAgY29uc3QgdGFyZ2V0ID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvcihzdGVwLnRhcmdldFNlbGVjdG9yKTtcbiAgICBpZiAodGFyZ2V0KSB7XG4gICAgICB0YXJnZXQuY2xhc3NMaXN0LmFkZCgndHV0LWhpZ2hsaWdodCcpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzaG93Q29uY2VwdFBvcHVwKGNvbmNlcHQ6IENvbmNlcHREZWYpOiB2b2lkIHtcbiAgICAvLyBEbyBub3QgaW50ZXJydXB0IGFjdGl2ZSB0dXRvcmlhbCBjYXJkOyBxdWV1ZSBvciBzaG93IGNsZWFubHlcbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPj0gMCkgcmV0dXJuO1xuICAgIHRoaXMuY29uY2VwdFRhZy50ZXh0Q29udGVudCA9IGNvbmNlcHQudGFnO1xuICAgIHRoaXMuY29uY2VwdFRpdGxlLnRleHRDb250ZW50ID0gY29uY2VwdC50aXRsZTtcbiAgICB0aGlzLmNvbmNlcHREZWYudGV4dENvbnRlbnQgPSBjb25jZXB0LnBsYWluRGVmaW5pdGlvbjtcbiAgICB0aGlzLmNvbmNlcHRIb3cudGV4dENvbnRlbnQgPSBjb25jZXB0Lmhvd0l0V29ya3M7XG4gICAgdGhpcy5jb25jZXB0QW5hbG9neS50ZXh0Q29udGVudCA9IGNvbmNlcHQua2l0Y2hlbkFuYWxvZ3k7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1RvYXN0KG1zZzogc3RyaW5nLCBpc1N1Y2Nlc3MgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RFbC50ZXh0Q29udGVudCA9IG1zZztcbiAgICB0aGlzLnRvYXN0RWwuY2xhc3NMaXN0LnRvZ2dsZSgnc3VjY2VzcycsIGlzU3VjY2Vzcyk7XG4gICAgdGhpcy50b2FzdEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVyKTtcbiAgICB9XG4gICAgdGhpcy50b2FzdFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy50b2FzdEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0sIDM0MDApO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuVG9vbE1vZGFsKHRvb2w6ICdzcGVjdHJ1bScgfCAncGhhc2UnIHwgJ2dsb3NzYXJ5Jyk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlVG9vbCA9IHRvb2w7XG4gICAgdGhpcy50b29sTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICBpZiAodG9vbCA9PT0gJ3NwZWN0cnVtJykge1xuICAgICAgdGhpcy50b29sTW9kYWxUaXRsZS50ZXh0Q29udGVudCA9ICdcdUQ4M0NcdURGMDggU3RlbGxhciBTcGVjdHJ1bSBBbmFseXplcic7XG4gICAgICB0aGlzLnRvb2xNb2RhbEJvZHkuaW5uZXJIVE1MID0gYFxuICAgICAgICA8cCBjbGFzcz1cInRvb2wtaW50cm9cIj5Bc3Ryb25vbWVycyBtZWFzdXJlIGEgc3RhcidzIDxzdHJvbmc+Qy9PPC9zdHJvbmc+IGFuZCA8c3Ryb25nPk1nL1NpPC9zdHJvbmc+IHJhdGlvcyBmcm9tIGRhcmsgYWJzb3JwdGlvbiBsaW5lcyBpbiBpdHMgc3RhcmxpZ2h0LiBTZWxlY3QgYSByZWFsIHN0YXIgYmVsb3cgdG8gbG9hZCBpdHMgbmVidWxhIHJlY2lwZSBpbnRvIHRoZSBGb3JnZSE8L3A+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzcGVjdHJ1bS13cmFwXCI+XG4gICAgICAgICAgPGNhbnZhcyBpZD1cInNwZWN0cnVtLWNhbnZhc1wiIHdpZHRoPVwiNTQwXCIgaGVpZ2h0PVwiMTIwXCI+PC9jYW52YXM+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNwZWN0cnVtLWF4aXNcIj5cbiAgICAgICAgICAgIDxzcGFuPjQwMCBubSAoVmlvbGV0KTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuPjUxOCBubSBNZzwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuPjYxNSBubSBPPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4+NjU4IG5tIEM8L3NwYW4+XG4gICAgICAgICAgICA8c3Bhbj43MDAgbm0gKFJlZCk8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3Rhci1wcmVzZXQtZ3JpZFwiPlxuICAgICAgICAgICR7U1RBUl9QUkVTRVRTLm1hcChcbiAgICAgICAgICAgIChzKSA9PiBgXG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwic3Rhci1wcmVzZXQtYnRuXCIgZGF0YS1zdGFyPVwiJHtzLmlkfVwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3Rhci1wcmVzZXQtdG9wXCI+XG4gICAgICAgICAgICAgICAgPHN0cm9uZz4ke3MubmFtZX08L3N0cm9uZz5cbiAgICAgICAgICAgICAgICA8c3Bhbj5DL08gJHtzLmNvLnRvRml4ZWQoMil9IFx1MDBCNyBNZy9TaSAke3MubWdzaS50b0ZpeGVkKDIpfTwvc3Bhbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGFyLXByZXNldC1ub3RlXCI+JHtzLm5vdGV9PC9kaXY+XG4gICAgICAgICAgICA8L2J1dHRvbj5gXG4gICAgICAgICAgKS5qb2luKCcnKX1cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgdGhpcy5kcmF3U3BlY3RydW1DYW52YXMoKTtcbiAgICAgIHRoaXMudG9vbE1vZGFsQm9keS5xdWVyeVNlbGVjdG9yQWxsKCcuc3Rhci1wcmVzZXQtYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICBjb25zdCBpZCA9IChidG4gYXMgSFRNTEVsZW1lbnQpLmRhdGFzZXQuc3RhcjtcbiAgICAgICAgICBjb25zdCBwcmVzZXQgPSBTVEFSX1BSRVNFVFMuZmluZCgocykgPT4gcy5pZCA9PT0gaWQpO1xuICAgICAgICAgIGlmIChwcmVzZXQpIHtcbiAgICAgICAgICAgIHRoaXMuY2Iub25DbGlja0F1ZGlvKCk7XG4gICAgICAgICAgICB0aGlzLmNiLm9uU2VsZWN0U3RhclByZXNldChwcmVzZXQuY28sIHByZXNldC5tZ3NpLCBwcmVzZXQuem9uZSk7XG4gICAgICAgICAgICB0aGlzLnNob3dUb2FzdChgTG9hZGVkICR7cHJlc2V0Lm5hbWV9IHJhdGlvcyBpbnRvIHRoZSBOZWJ1bGEgRm9yZ2UhYCwgdHJ1ZSk7XG4gICAgICAgICAgICB0aGlzLmFjdGl2ZVRvb2wgPSBudWxsO1xuICAgICAgICAgICAgdGhpcy50b29sTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAodG9vbCA9PT0gJ3BoYXNlJykge1xuICAgICAgdGhpcy50b29sTW9kYWxUaXRsZS50ZXh0Q29udGVudCA9ICdcdUQ4M0RcdURERkEgQ29zbW9jaGVtaXN0cnkgTWluZXJhbCBQaGFzZSBEaWFncmFtJztcbiAgICAgIHRoaXMudG9vbE1vZGFsQm9keS5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxwIGNsYXNzPVwidG9vbC1pbnRyb1wiPlRoaXMgc2NpZW50aWZpYyBtYXAgcGxvdHMgPHN0cm9uZz5DL08gUmF0aW88L3N0cm9uZz4gKGxlZnQgdG8gcmlnaHQpIGFnYWluc3QgPHN0cm9uZz5NZy9TaSBSYXRpbzwvc3Ryb25nPiAoYm90dG9tIHRvIHRvcCkuIDxzdHJvbmc+VGFwIGFueXdoZXJlIG9uIHRoZSBjaGFydDwvc3Ryb25nPiB0byBkaWFsIHlvdXIgbmVidWxhIHN0cmFpZ2h0IHRvIHRoYXQgbWluZXJhbCB6b25lITwvcD5cbiAgICAgICAgPGRpdiBjbGFzcz1cInBoYXNlLXdyYXBcIj5cbiAgICAgICAgICA8Y2FudmFzIGlkPVwicGhhc2UtY2FudmFzXCIgd2lkdGg9XCI1MjBcIiBoZWlnaHQ9XCIyNzBcIj48L2NhbnZhcz5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgdGhpcy5kcmF3UGhhc2VEaWFncmFtQ2FudmFzKCk7XG4gICAgICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGhhc2UtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQgfCBudWxsO1xuICAgICAgaWYgKGNhbnZhcykge1xuICAgICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZXYpID0+IHtcbiAgICAgICAgICBjb25zdCByZWN0ID0gY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgICAgIGNvbnN0IG54ID0gKGV2LmNsaWVudFggLSByZWN0LmxlZnQpIC8gcmVjdC53aWR0aDtcbiAgICAgICAgICBjb25zdCBueSA9IChldi5jbGllbnRZIC0gcmVjdC50b3ApIC8gcmVjdC5oZWlnaHQ7XG4gICAgICAgICAgLy8gUGxvdCBtYXJnaW5zIG1hdGNoIGRyYXdQaGFzZURpYWdyYW1DYW52YXNcbiAgICAgICAgICBjb25zdCBwYWRMID0gNTIgLyA1MjA7XG4gICAgICAgICAgY29uc3QgcGFkUiA9IDE4IC8gNTIwO1xuICAgICAgICAgIGNvbnN0IHBhZFQgPSAxOCAvIDI3MDtcbiAgICAgICAgICBjb25zdCBwYWRCID0gMzggLyAyNzA7XG4gICAgICAgICAgY29uc3QgdSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIChueCAtIHBhZEwpIC8gKDEgLSBwYWRMIC0gcGFkUikpKTtcbiAgICAgICAgICBjb25zdCB2ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgMSAtIChueSAtIHBhZFQpIC8gKDEgLSBwYWRUIC0gcGFkQikpKTtcbiAgICAgICAgICBjb25zdCBjbyA9IE1hdGgucm91bmQoKDAuMzAgKyB1ICogMC45MCkgKiAxMDApIC8gMTAwO1xuICAgICAgICAgIGNvbnN0IG1nc2kgPSBNYXRoLnJvdW5kKCgwLjYwICsgdiAqIDEuMDApICogMTAwKSAvIDEwMDtcbiAgICAgICAgICB0aGlzLmNiLm9uQ2xpY2tBdWRpbygpO1xuICAgICAgICAgIHRoaXMuY2Iub25TZWxlY3RTdGFyUHJlc2V0KGNvLCBtZ3NpLCB0aGlzLmN1cnJlbnRSZWNpcGUucGFyYW1zLnpvbmUpO1xuICAgICAgICAgIHRoaXMuZHJhd1BoYXNlRGlhZ3JhbUNhbnZhcygpO1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50b29sTW9kYWxUaXRsZS50ZXh0Q29udGVudCA9ICdcdUQ4M0RcdURDRDYgQ29zbW9jaGVtaXN0cnkgRmllbGQgR3VpZGUnO1xuICAgICAgY29uc3Qgc2VlbiA9IG5ldyBTZXQodGhpcy5sYXN0U2F2ZT8uc2VlbkNvbmNlcHRzID8/IFtdKTtcbiAgICAgIHRoaXMudG9vbE1vZGFsQm9keS5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxwIGNsYXNzPVwidG9vbC1pbnRyb1wiPlBsYWluLWxhbmd1YWdlIEtcdTIwMTMxMiBnbG9zc2FyeSBvZiBldmVyeSBwbGFuZXRhcnkgY2hlbWlzdHJ5IHJ1bGUgYW5kIG1pbmVyYWwgeW91IGhhdmUgZGlzY292ZXJlZC48L3A+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1saXN0XCI+XG4gICAgICAgICAgJHtPYmplY3QudmFsdWVzKENPTkNFUFRTKVxuICAgICAgICAgICAgLm1hcCgoYykgPT4ge1xuICAgICAgICAgICAgICBjb25zdCB1bmxvY2tlZCA9IHNlZW4uaGFzKGMuaWQpO1xuICAgICAgICAgICAgICByZXR1cm4gYFxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJnbG9zc2FyeS1pdGVtICR7dW5sb2NrZWQgPyAnJyA6ICdsb2NrZWQnfVwiPlxuICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LXRhZ1wiPiR7Yy50YWd9PC9kaXY+XG4gICAgICAgICAgICAgICAgICA8aDQ+JHt1bmxvY2tlZCA/IGMudGl0bGUgOiAnXHVEODNEXHVERDEyIFVuZGlzY292ZXJlZCBDb25jZXB0J308L2g0PlxuICAgICAgICAgICAgICAgICAgPHA+JHt1bmxvY2tlZCA/IGMucGxhaW5EZWZpbml0aW9uIDogJ0tlZXAgZXhwZXJpbWVudGluZyB3aXRoIEMvTywgTWcvU2ksIGFuZCBtaXNzaW9ucyB0byBkaXNjb3ZlciB0aGlzIGNvbmNlcHQhJ308L3A+XG4gICAgICAgICAgICAgICAgICAke3VubG9ja2VkID8gYDxwIGNsYXNzPVwiZ2xvc3NhcnktYW5hbG9neVwiPlx1RDgzRFx1RENBMSA8ZW0+JHtjLmtpdGNoZW5BbmFsb2d5fTwvZW0+PC9wPmAgOiAnJ31cbiAgICAgICAgICAgICAgICA8L2Rpdj5gO1xuICAgICAgICAgICAgfSlcbiAgICAgICAgICAgIC5qb2luKCcnKX1cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NwZWN0cnVtQ2FudmFzKCk6IHZvaWQge1xuICAgIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzcGVjdHJ1bS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudCB8IG51bGw7XG4gICAgaWYgKCFjYW52YXMgfHwgIXRoaXMuY3VycmVudFJlY2lwZSkgcmV0dXJuO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSByZXR1cm47XG5cbiAgICBjb25zdCBXID0gY2FudmFzLndpZHRoO1xuICAgIGNvbnN0IEggPSBjYW52YXMuaGVpZ2h0O1xuICAgIGNvbnN0IHsgY28sIG1nc2kgfSA9IHRoaXMuY3VycmVudFJlY2lwZS5wYXJhbXM7XG5cbiAgICAvLyBDb250aW51b3VzIHJhaW5ib3cgc3RlbGxhciBzcGVjdHJ1bVxuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgMCwgVywgMCk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC4wLCAnIzRkMjhiNScpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuMTgsICcjMjg2NmU4Jyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC4zNiwgJyMyM2M0YzQnKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLjUyLCAnIzRhZDY0YScpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNjgsICcjZjBkYzMyJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC44NCwgJyNmMjc4MjQnKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLjAsICcjYjUxZDJhJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIFcsIEgpO1xuXG4gICAgLy8gRHJhdyBkYXJrIGVsZW1lbnQgYWJzb3JwdGlvbiBsaW5lcyBzY2FsZWQgYnkgY3VycmVudCBDL08gYW5kIE1nL1NpXG4gICAgY29uc3QgbGluZXMgPSBbXG4gICAgICB7IHg6IDAuMjIsIGxhYmVsOiAnU2kgSScsIHN0cmVuZ3RoOiBNYXRoLm1heCgwLjI1LCAxLjAgLSAobWdzaSAtIDAuNikgKiAwLjU1KSB9LFxuICAgICAgeyB4OiAwLjM5LCBsYWJlbDogJ01nIEknLCBzdHJlbmd0aDogTWF0aC5taW4oMS4wLCAwLjMwICsgKG1nc2kgLSAwLjYpICogMC42OCkgfSxcbiAgICAgIHsgeDogMC41NywgbGFiZWw6ICdPIEknLCBzdHJlbmd0aDogTWF0aC5tYXgoMC4xOCwgMS4wNSAtIGNvICogMC42OCkgfSxcbiAgICAgIHsgeDogMC43MiwgbGFiZWw6ICdPIEknLCBzdHJlbmd0aDogTWF0aC5tYXgoMC4xOCwgMS4wIC0gY28gKiAwLjY1KSB9LFxuICAgICAgeyB4OiAwLjg2LCBsYWJlbDogJ0MgSScsIHN0cmVuZ3RoOiBNYXRoLm1pbigxLjAsIDAuMTUgKyAoY28gLSAwLjI1KSAqIDAuODgpIH0sXG4gICAgICB7IHg6IDAuOTEsIGxhYmVsOiAnQ1x1MjA4MicsIHN0cmVuZ3RoOiBNYXRoLm1pbigxLjAsIE1hdGgubWF4KDAuMDUsIChjbyAtIDAuNjIpICogMS40NSkpIH0sXG4gICAgXTtcblxuICAgIGZvciAoY29uc3QgbCBvZiBsaW5lcykge1xuICAgICAgY29uc3QgcHggPSBsLnggKiBXO1xuICAgICAgY29uc3QgbHcgPSAyICsgbC5zdHJlbmd0aCAqIDc7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoNiwgMTAsIDIyLCAkezAuNDUgKyBsLnN0cmVuZ3RoICogMC41Mn0pYDtcbiAgICAgIGN0eC5maWxsUmVjdChweCAtIGx3IC8gMiwgMCwgbHcsIEgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICAgICAgY3R4LmZvbnQgPSAnYm9sZCAxMnB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dChsLmxhYmVsLCBweCwgMTgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BoYXNlRGlhZ3JhbUNhbnZhcygpOiB2b2lkIHtcbiAgICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGhhc2UtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQgfCBudWxsO1xuICAgIGlmICghY2FudmFzIHx8ICF0aGlzLmN1cnJlbnRSZWNpcGUpIHJldHVybjtcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgcmV0dXJuO1xuXG4gICAgY29uc3QgVyA9IGNhbnZhcy53aWR0aDtcbiAgICBjb25zdCBIID0gY2FudmFzLmhlaWdodDtcbiAgICBjb25zdCBwYWRMID0gNTI7XG4gICAgY29uc3QgcGFkUiA9IDE4O1xuICAgIGNvbnN0IHBhZFQgPSAxODtcbiAgICBjb25zdCBwYWRCID0gMzg7XG4gICAgY29uc3QgcGxvdFcgPSBXIC0gcGFkTCAtIHBhZFI7XG4gICAgY29uc3QgcGxvdEggPSBIIC0gcGFkVCAtIHBhZEI7XG5cbiAgICBjb25zdCB4T2ZDbyA9IChjbzogbnVtYmVyKSA9PiBwYWRMICsgKChjbyAtIDAuMzApIC8gMC45MCkgKiBwbG90VztcbiAgICBjb25zdCB5T2ZNZ1NpID0gKG1nc2k6IG51bWJlcikgPT4gcGFkVCArICgxIC0gKG1nc2kgLSAwLjYwKSAvIDEuMDApICogcGxvdEg7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyMwYTEyMjQnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCBXLCBIKTtcblxuICAgIGNvbnN0IHg3NSA9IHhPZkNvKDAuNzUpO1xuICAgIGNvbnN0IHg4NSA9IHhPZkNvKDAuODUpO1xuICAgIGNvbnN0IHkxMCA9IHlPZk1nU2koMS4wNSk7XG5cbiAgICAvLyBSZWdpb24gZmlsbHNcbiAgICAvLyBTaWxpY2F0ZSBPbGl2aW5lLVJpY2ggKHRvcC1sZWZ0KVxuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg3MiwgMTY4LCAxMDgsIDAuMzIpJztcbiAgICBjdHguZmlsbFJlY3QocGFkTCwgcGFkVCwgeDc1IC0gcGFkTCwgeTEwIC0gcGFkVCk7XG4gICAgLy8gU2lsaWNhdGUgUHlyb3hlbmUtUmljaCAoYm90dG9tLWxlZnQpXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDIxNCwgMTE4LCA2MiwgMC4zNCknO1xuICAgIGN0eC5maWxsUmVjdChwYWRMLCB5MTAsIHg3NSAtIHBhZEwsIHBhZFQgKyBwbG90SCAtIHkxMCk7XG4gICAgLy8gSHlicmlkIFRyYW5zaXRpb24gKGNlbnRlciBiYW5kKVxuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyMjQsIDE3OCwgNzIsIDAuMzIpJztcbiAgICBjdHguZmlsbFJlY3QoeDc1LCBwYWRULCB4ODUgLSB4NzUsIHBsb3RIKTtcbiAgICAvLyBDYXJib24gRGlhbW9uZCBXb3JsZCAocmlnaHQpXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDY0LCAyMTQsIDIyNCwgMC4zMCknO1xuICAgIGN0eC5maWxsUmVjdCh4ODUsIHBhZFQsIHBhZEwgKyBwbG90VyAtIHg4NSwgcGxvdEgpO1xuXG4gICAgLy8gMC44MCBDYXJib24gVGhyZXNob2xkIGRhc2hlZCBsaW5lXG4gICAgY29uc3QgeDgwID0geE9mQ28oQ0FSQk9OX1RIUkVTSE9MRF9DTyk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZmRmNzUnO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNSwgNF0pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHg4MCwgcGFkVCk7XG4gICAgY3R4LmxpbmVUbyh4ODAsIHBhZFQgKyBwbG90SCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAvLyBSZWdpb24gbGFiZWxzXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZTdmNGZmJztcbiAgICBjdHguZm9udCA9ICdib2xkIDEycHggQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHguZmlsbFRleHQoJ09MSVZJTkUgU0lMSUNBVEUnLCAocGFkTCArIHg3NSkgLyAyLCBwYWRUICsgNDIpO1xuICAgIGN0eC5maWxsVGV4dCgnUFlST1hFTkUgLyBRVUFSVFonLCAocGFkTCArIHg3NSkgLyAyLCB5MTAgKyA1NCk7XG4gICAgY3R4LmZpbGxUZXh0KCdESUFNT05EICYgU2lDJywgKHg4NSArIHBhZEwgKyBwbG90VykgLyAyLCBwYWRUICsgcGxvdEggKiAwLjUpO1xuXG4gICAgLy8gUGxvdCBTb2xhciBtYXJrZXJcbiAgICBjb25zdCBzeCA9IHhPZkNvKFNPTEFSX0NPKTtcbiAgICBjb25zdCBzeSA9IHlPZk1nU2koMS4wNSk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZlMDY2JztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhzeCwgc3ksIDUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5mb250ID0gJ2JvbGQgMTFweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxUZXh0KCdcdTI2MDAgU3VuJywgc3gsIHN5IC0gOSk7XG5cbiAgICAvLyBQbG90IEN1cnJlbnQgUmVjaXBlIGNyb3NzaGFpclxuICAgIGNvbnN0IHB4ID0geE9mQ28odGhpcy5jdXJyZW50UmVjaXBlLnBhcmFtcy5jbyk7XG4gICAgY29uc3QgcHkgPSB5T2ZNZ1NpKHRoaXMuY3VycmVudFJlY2lwZS5wYXJhbXMubWdzaSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZmZmZmYnO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHB4LCBweSwgOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyM3MmVmZGQnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHB4LCBweSwgNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBBeGVzICYgbGFiZWxzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyM2Yzg1YjAnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY3R4LnN0cm9rZVJlY3QocGFkTCwgcGFkVCwgcGxvdFcsIHBsb3RIKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2I5Y2RlOCc7XG4gICAgY3R4LmZvbnQgPSAnMTJweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC5maWxsVGV4dCgnQy9PIFJhdGlvICgwLjMwIFx1MjE5MiAxLjIwKSAgIFswLjgwID0gQ2FyYm9uIFRocmVzaG9sZF0nLCBwYWRMICsgcGxvdFcgLyAyLCBIIC0gMTApO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKDE2LCBwYWRUICsgcGxvdEggLyAyKTtcbiAgICBjdHgucm90YXRlKC1NYXRoLlBJIC8gMik7XG4gICAgY3R4LmZpbGxUZXh0KCdNZy9TaSAoMC42MCBcdTIxOTIgMS42MCknLCAwLCAwKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgTGFiQXVkaW8ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGluZ1Byb21pc2U6IFByb21pc2U8dm9pZD4gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnbmVidWxhX3JhdGlvX2ZvcmdlX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDAsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnQoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMubG9hZGluZ1Byb21pc2UpIHtcbiAgICAgIHRoaXMubG9hZGluZ1Byb21pc2UgPSB0aGlzLmF1ZGlvXG4gICAgICAgIC5sb2FkKHtcbiAgICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vY29zbWljX2xhYl9iZ20ubXAzJyxcbiAgICAgICAgICBkaWFsOiAnYXNzZXRzL2F1ZGlvL2RpYWxfdGljay53YXYnLFxuICAgICAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG4gICAgICAgICAgaW5zcGVjdDogJ2Fzc2V0cy9hdWRpby9sYXllcl9pbnNwZWN0LndhdicsXG4gICAgICAgICAgZGlzY292ZXJ5OiAnYXNzZXRzL2F1ZGlvL2Rpc2NvdmVyeV9wb3Aud2F2JyxcbiAgICAgICAgICBzeW50aGVzaXplOiAnYXNzZXRzL2F1ZGlvL3N5bnRoZXNpemUud2F2JyxcbiAgICAgICAgICBtaXNzaW9uOiAnYXNzZXRzL2F1ZGlvL21pc3Npb25fY29tcGxldGUud2F2JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnRoZW4oKCkgPT4ge1xuICAgICAgICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICAgICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfSlcbiAgICAgICAgLmNhdGNoKCgpID0+IHtcbiAgICAgICAgICAvLyBBdWRpbyBsb2FkIGZhaWx1cmUgc2hvdWxkIG5ldmVyIGJyZWFrIGdhbWVwbGF5XG4gICAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAodGhpcy5sb2FkZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5RGlhbChwaXRjaCA9IDEuMCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2RpYWwnLCB7IHZvbHVtZTogMC4zNSwgcmF0ZTogcGl0Y2gsIG1pbkdhcE1zOiA1NSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC40NSwgaml0dGVyOiAwLjA0LCBtaW5HYXBNczogNDAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUluc3BlY3QobGF5ZXJJbmRleCA9IDApOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgY29uc3QgcmF0ZXMgPSBbMC44NSwgMS4wLCAxLjE1LCAxLjMyXTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2luc3BlY3QnLCB7IHZvbHVtZTogMC41NSwgcmF0ZTogcmF0ZXNbbGF5ZXJJbmRleCAlIHJhdGVzLmxlbmd0aF0sIG1pbkdhcE1zOiA3MCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RGlzY292ZXJ5KCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2Rpc2NvdmVyeScsIHsgdm9sdW1lOiAwLjYyLCBtaW5HYXBNczogMTIwIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlTeW50aGVzaXplKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3N5bnRoZXNpemUnLCB7IHZvbHVtZTogMC43MiwgbWluR2FwTXM6IDIwMCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5TWlzc2lvbkNvbXBsZXRlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ21pc3Npb24nLCB7IHZvbHVtZTogMC43NSwgbWluR2FwTXM6IDI1MCB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8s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QUssWUFBWSxNQUFNLE9BQU8sZ0JBQWdCO0FBQUEsUUFDaEQ7QUFBQSxRQUNBLFdBQVcsQ0FBQyxJQUFZLE1BQWMsU0FBb0I7QUFDeEQsZUFBSyxhQUFhLEVBQUUsSUFBSSxNQUFNLE1BQU0sUUFBUSxLQUFLLE9BQU8sS0FBSyxHQUFHLEtBQUs7QUFBQSxRQUN2RTtBQUFBLFFBQ0EsWUFBWSxNQUFNO0FBQ2hCLGVBQUssaUJBQWlCO0FBQUEsUUFDeEI7QUFBQSxRQUNBLGFBQWEsQ0FBQyxVQUFtQjtBQUMvQixlQUFLLFlBQVksT0FBTyxLQUFLO0FBQUEsUUFDL0I7QUFBQSxRQUNBLFdBQVcsTUFBTTtBQUNmLGVBQUssVUFBVTtBQUFBLFFBQ2pCO0FBQUEsTUFDRjtBQUNBLGFBQU8sT0FBTztBQUFBLElBQ2hCO0FBQUEsSUFFUSxhQUFtQjtBQUN6QixVQUFJLENBQUMsT0FBTyxLQUFNO0FBQ2xCLFlBQU0sU0FBUyxLQUFLLE9BQU8sZ0JBQWdCLEtBQUssRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQ2pFLGFBQU8sS0FBSyxNQUFNLFNBQVMsS0FBSztBQUNoQyxhQUFPLEtBQUssTUFBTSxRQUFRLEtBQUssS0FBSztBQUNwQyxhQUFPLEtBQUssTUFBTSxTQUFTO0FBQzNCLGFBQU8sS0FBSyxNQUFNLEtBQUssS0FBSyxPQUFPO0FBQ25DLGFBQU8sS0FBSyxNQUFNLE9BQU8sS0FBSyxPQUFPO0FBQ3JDLGFBQU8sS0FBSyxNQUFNLE9BQU8sS0FBSyxPQUFPO0FBQ3JDLGFBQU8sS0FBSyxNQUFNLFNBQVMsS0FBSyxPQUFPO0FBQ3ZDLGFBQU8sS0FBSyxNQUFNLGNBQWMsS0FBSyxPQUFPO0FBQzVDLGFBQU8sS0FBSyxNQUFNLGdCQUFnQixLQUFLO0FBQ3ZDLGFBQU8sS0FBSyxNQUFNLHFCQUFxQixLQUFLLEtBQUssa0JBQWtCO0FBQ25FLGFBQU8sS0FBSyxNQUFNLG9CQUFvQixLQUFLLEtBQUssa0JBQWtCO0FBQ2xFLGFBQU8sS0FBSyxNQUFNLGVBQWUsS0FBSyxHQUFHLGdCQUFnQjtBQUN6RCxhQUFPLEtBQUssTUFBTSxtQkFBbUIsS0FBSyxLQUFLO0FBQUEsSUFDakQ7QUFBQSxFQUNGO0FBRUEsU0FBTyxpQkFBaUIsb0JBQW9CLE1BQU07QUFDaEQsUUFBSSxvQkFBb0I7QUFBQSxFQUMxQixDQUFDOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIiwgImEiLCAiUGhhc2VyIl0KfQo=
