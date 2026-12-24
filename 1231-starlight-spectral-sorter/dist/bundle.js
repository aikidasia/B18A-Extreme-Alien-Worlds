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

  // ../tmp/pf-build-phaser-shim-Ttkq8I/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-Ttkq8I/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/ObservatoryScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/spectralData.ts
  var SPECTRAL_ORDER = ["O", "B", "A", "F", "G", "K", "M"];
  var SPECTRAL_CLASSES = {
    O: {
      id: "O",
      mnemonicWord: "Oh",
      title: "O-Type Blue Supergiant",
      colorHex: "#63a8ff",
      colorNum: 6531327,
      spriteKey: "star_O",
      tempMinK: 31e3,
      tempMaxK: 44e3,
      tempRangeLabel: "> 30,000 K",
      luminosityLabel: "30,000\u2013500,000 L\u2609",
      lifespanLabel: "~3 million years",
      habitableZoneAu: "170 \u2013 380 AU",
      keySignature: "Ionized Helium (He II) lines, very weak Hydrogen",
      shortClue: "Blazing blue (>30,000 K) with crisp Ionized Helium (He II) lines.",
      plainExplanation: "O-type stars are the hottest, brightest giants in the sky. Because they burn through their fuel at a ferocious pace, they only live about 3 million years before exploding as supernovae!",
      realWorldFact: "Their extreme heat rips electrons right off helium atoms, creating telltale Ionized Helium (He II) absorption lines in the blue-violet spectrum.",
      lines: [
        { nm: 420, widthNm: 3, strength: 0.72, label: "He II", group: "helium" },
        { nm: 447.1, widthNm: 2.8, strength: 0.58, label: "He I", group: "helium" },
        { nm: 454.1, widthNm: 3.2, strength: 0.78, label: "He II", group: "helium" },
        { nm: 468.6, widthNm: 4, strength: 0.94, label: "He II", group: "helium" },
        { nm: 486.1, widthNm: 2.4, strength: 0.28, label: "H\u03B2", group: "balmer" },
        { nm: 541.1, widthNm: 3.2, strength: 0.8, label: "He II", group: "helium" },
        { nm: 656.3, widthNm: 2.5, strength: 0.25, label: "H\u03B1", group: "balmer" }
      ],
      exoplanet: {
        name: "Naos-Prime b",
        orbitAu: "215 AU",
        summary: "A newborn gas giant bathed in fierce ultraviolet light\u2014far too young and intense for Earth-like life."
      },
      sampleNames: ["Naos Alpha", "Alnitak-9", "Mintaka-Blue", "Zeta Puppis-II"]
    },
    B: {
      id: "B",
      mnemonicWord: "Be",
      title: "B-Type Blue-White Star",
      colorHex: "#9acbff",
      colorNum: 10144767,
      spriteKey: "star_B",
      tempMinK: 10500,
      tempMaxK: 28e3,
      tempRangeLabel: "10,000 \u2013 30,000 K",
      luminosityLabel: "25 \u2013 30,000 L\u2609",
      lifespanLabel: "~10\u2013100 million years",
      habitableZoneAu: "12 \u2013 45 AU",
      keySignature: "Strong Neutral Helium (He I) & growing Hydrogen Balmer",
      shortClue: "Blue-white (10k\u201330k K) with strong Neutral Helium (He I) + growing H lines.",
      plainExplanation: "B-type stars glow an icy blue-white and shine thousands of times brighter than our Sun. They are cool enough for helium atoms to hold onto their electrons, making Neutral Helium lines stand out.",
      realWorldFact: "Famous constellation beacons like Rigel and Spica are B-type stars. Their habitable zone sits way out past where Uranus and Neptune orbit our Sun!",
      lines: [
        { nm: 402.6, widthNm: 3.4, strength: 0.88, label: "He I", group: "helium" },
        { nm: 410.2, widthNm: 3.2, strength: 0.55, label: "H\u03B4", group: "balmer" },
        { nm: 434, widthNm: 3.6, strength: 0.62, label: "H\u03B3", group: "balmer" },
        { nm: 447.1, widthNm: 4, strength: 0.92, label: "He I", group: "helium" },
        { nm: 486.1, widthNm: 4, strength: 0.65, label: "H\u03B2", group: "balmer" },
        { nm: 587.6, widthNm: 3.6, strength: 0.84, label: "He I", group: "helium" },
        { nm: 656.3, widthNm: 4, strength: 0.62, label: "H\u03B1", group: "balmer" }
      ],
      exoplanet: {
        name: "Spica-Mist IV",
        orbitAu: "24 AU",
        summary: "A young ocean world shrouded in bright sapphire auroras and rapid storm belts."
      },
      sampleNames: ["Rigel-V", "Spica Minor", "Bellatrix-3", "Regulus-Arc"]
    },
    A: {
      id: "A",
      mnemonicWord: "A",
      title: "A-Type White Star",
      colorHex: "#f2f7ff",
      colorNum: 15923199,
      spriteKey: "star_A",
      tempMinK: 7600,
      tempMaxK: 9900,
      tempRangeLabel: "7,500 \u2013 10,000 K",
      luminosityLabel: "5 \u2013 25 L\u2609",
      lifespanLabel: "~0.5\u20132 billion years",
      habitableZoneAu: "2.5 \u2013 6.0 AU",
      keySignature: "Hydrogen Balmer lines at PEAK strength (H\u03B4, H\u03B3, H\u03B2, H\u03B1)",
      shortClue: "Pure white (7,500\u201310,000 K) with 4 ultra-bold Hydrogen Balmer lines!",
      plainExplanation: 'A-type stars are dazzling pure white beacons like Sirius and Vega. Their temperature is the exact "sweet spot" for hydrogen gas to absorb visible light, creating the boldest Hydrogen Balmer barcode in the cosmos!',
      realWorldFact: "Hydrogen Balmer lines appear at 410 nm, 434 nm, 486 nm, and 656 nm. When you see four thick, clean dark bars dominating a spectrum, you have found an A-type star!",
      lines: [
        { nm: 410.2, widthNm: 6.2, strength: 0.96, label: "H\u03B4", group: "balmer" },
        { nm: 434, widthNm: 6.8, strength: 0.98, label: "H\u03B3", group: "balmer" },
        { nm: 486.1, widthNm: 7.4, strength: 1, label: "H\u03B2", group: "balmer" },
        { nm: 656.3, widthNm: 7.4, strength: 0.98, label: "H\u03B1", group: "balmer" }
      ],
      exoplanet: {
        name: "Vega-Lumen c",
        orbitAu: "4.1 AU",
        summary: "A bright crystalline-cloud world basking under crisp diamond-white skies."
      },
      sampleNames: ["Vega-Prime", "Sirius-Arc", "Altair-7", "Denebola-White"]
    },
    F: {
      id: "F",
      mnemonicWord: "Fine",
      title: "F-Type Yellow-White Star",
      colorHex: "#fff3c4",
      colorNum: 16774084,
      spriteKey: "star_F",
      tempMinK: 6050,
      tempMaxK: 7450,
      tempRangeLabel: "6,000 \u2013 7,500 K",
      luminosityLabel: "1.5 \u2013 5 L\u2609",
      lifespanLabel: "~3\u20136 billion years",
      habitableZoneAu: "1.4 \u2013 2.4 AU",
      keySignature: "Medium Hydrogen Balmer + emerging Ionized Calcium (Ca II)",
      shortClue: "Yellow-white (6,000\u20137,500 K): softer Hydrogen + new Violet Calcium (Ca II) lines.",
      plainExplanation: "F-type stars are warm yellow-white suns slightly hotter and larger than our own Sun. Hydrogen lines grow thinner here while Ionized Calcium (Ca II) lines begin standing out on the violet end.",
      realWorldFact: "Planets in an F-star Goldilocks zone receive brighter, bluer daylight\u2014and need a strong ozone layer to shield life from extra UV rays.",
      lines: [
        { nm: 396.8, widthNm: 4.8, strength: 0.84, label: "Ca II", group: "metal" },
        { nm: 410.2, widthNm: 3.6, strength: 0.6, label: "H\u03B4", group: "balmer" },
        { nm: 434, widthNm: 3.8, strength: 0.64, label: "H\u03B3", group: "balmer" },
        { nm: 486.1, widthNm: 4, strength: 0.66, label: "H\u03B2", group: "balmer" },
        { nm: 517.5, widthNm: 2.6, strength: 0.48, label: "Mg/Fe", group: "metal" },
        { nm: 527, widthNm: 2.5, strength: 0.44, label: "Fe I", group: "metal" },
        { nm: 656.3, widthNm: 4, strength: 0.62, label: "H\u03B1", group: "balmer" }
      ],
      exoplanet: {
        name: "Procyon-Verdant b",
        orbitAu: "1.85 AU",
        summary: "A sunlit savanna planet with tall turquoise seas and a thick protective ozone shield."
      },
      sampleNames: ["Procyon-B2", "Canopus-Near", "Polaris-F4", "Gamma Vir-1"]
    },
    G: {
      id: "G",
      mnemonicWord: "Girl/Guy,",
      title: "G-Type Yellow Sun-Like Star",
      colorHex: "#ffd866",
      colorNum: 16767078,
      spriteKey: "star_G",
      tempMinK: 5250,
      tempMaxK: 5980,
      tempRangeLabel: "5,200 \u2013 6,000 K",
      luminosityLabel: "0.6 \u2013 1.5 L\u2609",
      lifespanLabel: "~10 billion years",
      habitableZoneAu: "0.95 \u2013 1.37 AU",
      keySignature: "Strong Ca II, Iron (Fe I), & Sodium D doublet (589 nm)",
      shortClue: "Golden yellow (5,200\u20136,000 K) like our Sun: strong Ca II, Iron, & Sodium D!",
      plainExplanation: "G-type stars are golden yellow dwarfs just like our own Sun! They shine steadily for about 10 billion years, giving planets in their Goldilocks zone plenty of time for oceans and life to thrive.",
      realWorldFact: "Look for strong Ionized Calcium at the violet edge (397 nm), clusters of Iron lines in the green, and the classic Sodium D line in the yellow (589 nm).",
      lines: [
        { nm: 396.8, widthNm: 6, strength: 0.95, label: "Ca II", group: "metal" },
        { nm: 430.8, widthNm: 4.2, strength: 0.78, label: "G-band", group: "metal" },
        { nm: 486.1, widthNm: 2.6, strength: 0.42, label: "H\u03B2", group: "balmer" },
        { nm: 517.5, widthNm: 3.8, strength: 0.76, label: "Mg I", group: "metal" },
        { nm: 527, widthNm: 3.4, strength: 0.72, label: "Fe I", group: "metal" },
        { nm: 589.3, widthNm: 4, strength: 0.86, label: "Na D", group: "metal" },
        { nm: 656.3, widthNm: 2.6, strength: 0.4, label: "H\u03B1", group: "balmer" }
      ],
      exoplanet: {
        name: "Solara-Terra e",
        orbitAu: "1.04 AU",
        summary: "A temperate blue-water world orbiting at almost Earth\u2019s exact distance from a steady golden sun."
      },
      sampleNames: ["Sol-Twin 452", "Alpha Cen-G", "Tau Ceti-Arc", "Kepler-Sun 18"]
    },
    K: {
      id: "K",
      mnemonicWord: "Kiss",
      title: "K-Type Orange Dwarf",
      colorHex: "#ff9d47",
      colorNum: 16751943,
      spriteKey: "star_K",
      tempMinK: 3750,
      tempMaxK: 5150,
      tempRangeLabel: "3,700 \u2013 5,200 K",
      luminosityLabel: "0.08 \u2013 0.6 L\u2609",
      lifespanLabel: "~20\u201350 billion years",
      habitableZoneAu: "0.38 \u2013 0.72 AU",
      keySignature: "Dense neutral metals (Fe I, Ca I, Na D) \u2014 very weak Hydrogen",
      shortClue: "Warm orange (3,700\u20135,200 K) packed with dense metal lines & strong Sodium D.",
      plainExplanation: 'K-type orange dwarfs are cooler and smaller than our Sun, but they burn their fuel so gently that they shine for 20 to 50 billion years\u2014many astronomers call them "Goldilocks stars" for life!',
      realWorldFact: "Hydrogen lines nearly vanish in K-dwarfs, replaced by a rich barcode of neutral metal lines (Iron, Calcium, and a bold Sodium D line at 589 nm).",
      lines: [
        { nm: 396.8, widthNm: 5.2, strength: 0.88, label: "Ca II", group: "metal" },
        { nm: 422.7, widthNm: 4.8, strength: 0.9, label: "Ca I", group: "metal" },
        { nm: 430.8, widthNm: 4.5, strength: 0.84, label: "CH", group: "metal" },
        { nm: 468, widthNm: 3.4, strength: 0.66, label: "Fe I", group: "metal" },
        { nm: 517.5, widthNm: 5, strength: 0.88, label: "Mg I", group: "metal" },
        { nm: 527, widthNm: 4.2, strength: 0.82, label: "Fe I", group: "metal" },
        { nm: 589.3, widthNm: 5.4, strength: 0.96, label: "Na D", group: "metal" },
        { nm: 616, widthNm: 3.6, strength: 0.7, label: "Ca I", group: "metal" }
      ],
      exoplanet: {
        name: "Aurelia-Haven b",
        orbitAu: "0.52 AU",
        summary: 'A calm, amber-lit "super-habitable" garden world with 35 billion years of gentle sunlight ahead.'
      },
      sampleNames: ["Epsilon Eri-K", "61 Cygni-A", "Aldebaran-Dwarf", "Kepler-K442"]
    },
    M: {
      id: "M",
      mnemonicWord: "Me",
      title: "M-Type Red Dwarf",
      colorHex: "#ff5247",
      colorNum: 16732743,
      spriteKey: "star_M",
      tempMinK: 2550,
      tempMaxK: 3650,
      tempRangeLabel: "< 3,700 K",
      luminosityLabel: "0.0001 \u2013 0.08 L\u2609",
      lifespanLabel: "Up to 10 trillion years",
      habitableZoneAu: "0.04 \u2013 0.18 AU",
      keySignature: "Broad Titanium-Oxide (TiO) molecular absorption bands",
      shortClue: "Cool red (<3,700 K) with wide, thick Titanium-Oxide (TiO) dark bands!",
      plainExplanation: "M-type red dwarfs are the coolest, smallest, and most common stars in the Milky Way! Because they sip fuel so slowly, they can shine for up to 10 trillion years\u2014nearly 1,000 times the current age of the universe!",
      realWorldFact: "M-dwarfs are cool enough for molecules\u2014not just single atoms\u2014to survive in their atmospheres. Titanium-Oxide (TiO) molecules stamp wide, unmistakable dark bands across their rainbow barcode.",
      lines: [
        { nm: 422.7, widthNm: 5.2, strength: 0.88, label: "Ca I", group: "metal" },
        { nm: 495.5, widthNm: 14, strength: 0.86, label: "TiO", group: "tio" },
        { nm: 516.7, widthNm: 16, strength: 0.9, label: "TiO", group: "tio" },
        { nm: 544.8, widthNm: 16, strength: 0.92, label: "TiO", group: "tio" },
        { nm: 589.3, widthNm: 15, strength: 0.95, label: "TiO/Na", group: "tio" },
        { nm: 615.9, widthNm: 20, strength: 0.96, label: "TiO", group: "tio" },
        { nm: 665, widthNm: 22, strength: 0.94, label: "TiO", group: "tio" }
      ],
      exoplanet: {
        name: "Proxima-Crimson d",
        orbitAu: "0.08 AU",
        summary: "A cozy, tidally locked planet with a ring of perpetual golden-red twilight and liquid lakes."
      },
      sampleNames: ["Proxima-Arc", "TRAPPIST-Red", "Barnard-M4", "Ross-128 Ember"]
    }
  };
  var RANK_TIERS = [
    {
      level: 1,
      title: "Apprentice Observer",
      minSorted: 0,
      toolName: "Basic Prism",
      toolDescription: "Splits starlight into a rainbow absorption barcode and measures Kelvin surface temperature."
    },
    {
      level: 2,
      title: "Prism Analyst",
      minSorted: 3,
      toolName: "Wavelength Ruler (nm)",
      toolDescription: "Adds nanometer (nm) tick marks from 400 nm to 700 nm so you can pinpoint exact line positions."
    },
    {
      level: 3,
      title: "Balmer Specialist",
      minSorted: 6,
      toolName: "Element Tag Pins",
      toolDescription: "Automatically labels key chemical fingerprints (He II, H-Balmer, Ca II, Na D, and TiO bands)!"
    },
    {
      level: 4,
      title: "Exoplanet Cartographer",
      minSorted: 10,
      toolName: "Goldilocks Radar",
      toolDescription: "Highlights habitable-zone targets and awards +50 bonus observatory data points per sort."
    },
    {
      level: 5,
      title: "Chief Astrophysicist",
      minSorted: 15,
      toolName: "Full Spectral Suite",
      toolDescription: "Mastery of all seven OBAFGKM spectral classes\u2014from 3-million-year O-stars to 10-trillion-year M-dwarfs!"
    }
  ];
  var GLOSSARY_TERMS = [
    {
      term: 'Absorption Spectrum ("Star Barcode")',
      definition: "When starlight passes through a prism, it spreads into a rainbow. Cooler gases in the star\u2019s outer layer absorb specific colors, leaving dark lines that act like a chemical barcode."
    },
    {
      term: "O-B-A-F-G-K-M Mnemonic",
      definition: '"Oh Be A Fine Girl/Guy, Kiss Me" orders stars from hottest (blue O-stars) to coolest (red M-dwarfs).'
    },
    {
      term: "Kelvin (K)",
      definition: "The temperature scale astronomers use for stars. Water boils at 373 K, our Sun\u2019s surface is ~5,800 K, and O-stars soar above 30,000 K!"
    },
    {
      term: "Hydrogen Balmer Lines",
      definition: "Four famous visible-light absorption lines from hydrogen (410, 434, 486, 656 nm). They peak at maximum strength in white A-type stars (7,500\u201310,000 K)."
    },
    {
      term: "Titanium-Oxide (TiO) Bands",
      definition: "Wide, dark molecular absorption bands found in cool red M-dwarfs (<3,700 K). Hotter stars break TiO molecules apart!"
    },
    {
      term: "Goldilocks (Habitable) Zone",
      definition: 'The orbital distance ring around a star where it is "just right"\u2014not too hot and not too cold\u2014for liquid water to exist on a rocky planet\u2019s surface.'
    },
    {
      term: "AU (Astronomical Unit)",
      definition: "The average distance from Earth to our Sun (~150 million km). Earth orbits at 1.0 AU."
    },
    {
      term: "Main-Sequence Lifetime",
      definition: "How long a star steadily fuses hydrogen in its core. Huge hot O-stars burn out in ~3 million years, while tiny M-dwarfs last up to 10 trillion years!"
    }
  ];
  function getRankForSorted(sortedCount) {
    let current = RANK_TIERS[0];
    for (const tier of RANK_TIERS) {
      if (sortedCount >= tier.minSorted) {
        current = tier;
      }
    }
    return current;
  }

  // src/systems/spectrumRenderer.ts
  var MIN_NM = 390;
  var MAX_NM = 700;
  function wavelengthToRgb(nm) {
    let r = 0;
    let g = 0;
    let b = 0;
    if (nm >= 380 && nm < 440) {
      r = -(nm - 440) / (440 - 380);
      g = 0;
      b = 1;
    } else if (nm >= 440 && nm < 490) {
      r = 0;
      g = (nm - 440) / (490 - 440);
      b = 1;
    } else if (nm >= 490 && nm < 510) {
      r = 0;
      g = 1;
      b = -(nm - 510) / (510 - 490);
    } else if (nm >= 510 && nm < 580) {
      r = (nm - 510) / (580 - 510);
      g = 1;
      b = 0;
    } else if (nm >= 580 && nm < 645) {
      r = 1;
      g = -(nm - 645) / (645 - 580);
      b = 0;
    } else if (nm >= 645 && nm <= 750) {
      r = 1;
      g = 0;
      b = 0;
    }
    let factor = 1;
    if (nm < 420) {
      factor = 0.45 + 0.55 * (nm - 380) / (420 - 380);
    } else if (nm > 665) {
      factor = 0.5 + 0.5 * (740 - nm) / (740 - 665);
    }
    const gamma = 0.82;
    const toByte = (v) => Math.round(255 * Math.pow(Math.max(0, Math.min(1, v * factor)), gamma));
    return [toByte(r), toByte(g), toByte(b)];
  }
  function drawAbsorptionBarcode(canvas, spectralClass, options) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const spec = SPECTRAL_CLASSES[spectralClass];
    ctx.clearRect(0, 0, w, h);
    const topPad = options.showElementTags ? 16 : 3;
    const botPad = options.showWavelengthRuler ? 15 : 3;
    const barH = Math.max(18, h - topPad - botPad);
    ctx.fillStyle = "#060a1c";
    ctx.fillRect(0, 0, w, h);
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    const steps = 24;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const nm = MIN_NM + t * (MAX_NM - MIN_NM);
      const [r, g, b] = wavelengthToRgb(nm);
      grad.addColorStop(t, `rgb(${r},${g},${b})`);
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, topPad, w, barH);
    const sheen = ctx.createLinearGradient(0, topPad, 0, topPad + barH);
    sheen.addColorStop(0, "rgba(255,255,255,0.22)");
    sheen.addColorStop(0.28, "rgba(255,255,255,0.0)");
    sheen.addColorStop(0.75, "rgba(0,0,0,0.0)");
    sheen.addColorStop(1, "rgba(0,0,0,0.28)");
    ctx.fillStyle = sheen;
    ctx.fillRect(0, topPad, w, barH);
    const seed = options.jitterSeed ?? 0;
    for (let i = 0; i < spec.lines.length; i++) {
      const line = spec.lines[i];
      const normX = (line.nm - MIN_NM) / (MAX_NM - MIN_NM);
      if (normX < 0 || normX > 1) continue;
      const cx = normX * w;
      const pxWidth = Math.max(2.5, line.widthNm / (MAX_NM - MIN_NM) * w);
      const jitter = 0.94 + (seed * 31 + i * 17) % 13 / 100;
      const alpha = Math.min(0.98, line.strength * jitter);
      if (line.group === "tio") {
        const bandGrad = ctx.createLinearGradient(cx - pxWidth * 0.35, 0, cx + pxWidth * 0.65, 0);
        bandGrad.addColorStop(0, `rgba(5, 7, 18, ${alpha})`);
        bandGrad.addColorStop(0.35, `rgba(7, 9, 22, ${alpha * 0.92})`);
        bandGrad.addColorStop(1, `rgba(7, 9, 22, ${alpha * 0.15})`);
        ctx.fillStyle = bandGrad;
        ctx.fillRect(cx - pxWidth * 0.35, topPad, pxWidth, barH);
      } else {
        const wingGrad = ctx.createLinearGradient(cx - pxWidth, 0, cx + pxWidth, 0);
        wingGrad.addColorStop(0, "rgba(5, 7, 18, 0)");
        wingGrad.addColorStop(0.35, `rgba(5, 7, 18, ${alpha * 0.85})`);
        wingGrad.addColorStop(0.5, `rgba(3, 5, 14, ${alpha})`);
        wingGrad.addColorStop(0.65, `rgba(5, 7, 18, ${alpha * 0.85})`);
        wingGrad.addColorStop(1, "rgba(5, 7, 18, 0)");
        ctx.fillStyle = wingGrad;
        ctx.fillRect(cx - pxWidth, topPad, pxWidth * 2, barH);
      }
    }
    if (options.showElementTags) {
      ctx.font = "bold 10px ChakraPetch, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      let lastLabelX = -100;
      for (const line of spec.lines) {
        if (line.strength < 0.55) continue;
        const cx = (line.nm - MIN_NM) / (MAX_NM - MIN_NM) * w;
        if (cx < 18 || cx > w - 18 || cx - lastLabelX < 34) continue;
        lastLabelX = cx;
        const tagColor = line.group === "balmer" ? "#7ef0ff" : line.group === "tio" ? "#ff8577" : line.group === "helium" ? "#a5c8ff" : "#ffe07a";
        ctx.fillStyle = tagColor;
        ctx.fillText(line.label, cx, 2);
        ctx.fillRect(cx - 0.75, topPad - 3, 1.5, 4);
      }
    }
    if (options.showWavelengthRuler) {
      ctx.font = "10px ChakraPetch, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillStyle = "#9ec4eb";
      ctx.strokeStyle = "rgba(158, 196, 235, 0.45)";
      ctx.lineWidth = 1;
      for (let nm = 400; nm <= 700; nm += 50) {
        const x = (nm - MIN_NM) / (MAX_NM - MIN_NM) * w;
        ctx.beginPath();
        ctx.moveTo(x, topPad + barH);
        ctx.lineTo(x, topPad + barH + 4);
        ctx.stroke();
        const clampedX = Math.max(18, Math.min(w - 18, x));
        ctx.fillText(`${nm}`, clampedX, h - 1);
      }
    }
  }
  function createMiniBarcodeCanvas(spectralClass) {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 32;
    drawAbsorptionBarcode(canvas, spectralClass, {
      showWavelengthRuler: false,
      showElementTags: false
    });
    return canvas;
  }

  // src/scenes/ObservatoryScene.ts
  var COMPACT_TEMP_HINT = {
    O: ">30k K",
    B: "10\u201330k K",
    A: "7.5\u201310k",
    F: "6\u20137.5k",
    G: "5.2\u20136k",
    K: "3.7\u20135.2k",
    M: "<3.7k K"
  };
  var CURATED_SEQUENCE = [
    "G",
    // 1. Familiar Sun-like anchor
    "A",
    // 2. Peak Hydrogen Balmer lines
    "M",
    // 3. Broad Titanium-Oxide bands
    "O",
    // 4. Blazing 3-million-year blue supergiant
    "K",
    // 5. Long-lived 20–50 billion-year orange dwarf
    "B",
    // 6. Blue-white neutral helium
    "F"
    // 7. Yellow-white ionized calcium
  ];
  var ObservatoryScene = class extends import_phaser.default.Scene {
    hud;
    audio;
    progress;
    onSaveNeeded;
    bgImage;
    starfieldGfx;
    conveyorGfx;
    beamGfx;
    bgStars = [];
    gates = [];
    activeStars = [];
    selectedStar = null;
    draggedStar = null;
    screenMode = "title";
    score = 0;
    sortedCount = 0;
    streak = 0;
    userPaused = false;
    modalPaused = false;
    tipPauseRemaining = 0;
    spawnTimer = 0;
    nextUid = 1;
    spawnIndex = 0;
    chevronOffset = 0;
    elapsedTime = 0;
    unlockedSet = /* @__PURE__ */ new Set();
    seenConcepts = /* @__PURE__ */ new Set();
    lastRankLevel = 1;
    // Responsive layout bounds
    trackLeft = 80;
    trackRight = 1200;
    trackY = 230;
    trackHeight = 112;
    starScale = 0.34;
    hoveredGateId = null;
    resizeHandler;
    keyDownHandler;
    constructor() {
      super({ key: "ObservatoryScene" });
    }
    configure(deps) {
      this.hud = deps.hud;
      this.audio = deps.audio;
      this.progress = deps.progress;
      this.onSaveNeeded = deps.onSaveNeeded;
    }
    preload() {
      this.load.image("observatory_bg", "assets/backgrounds/observatory_bg.png");
      this.load.image("spectral_gate", "assets/sprites/spectral_gate.png");
      for (const id of SPECTRAL_ORDER) {
        this.load.image(`star_${id}`, `assets/sprites/star_${id}.png`);
      }
    }
    create() {
      this.gates = [];
      this.activeStars = [];
      this.selectedStar = null;
      this.draggedStar = null;
      this.screenMode = "title";
      this.score = 0;
      this.sortedCount = 0;
      this.streak = 0;
      this.userPaused = false;
      this.modalPaused = false;
      this.tipPauseRemaining = 0;
      this.spawnTimer = 0;
      this.spawnIndex = 0;
      this.hoveredGateId = null;
      this.unlockedSet = new Set(this.progress?.unlockedClasses ?? []);
      this.seenConcepts = new Set(this.progress?.seenConcepts ?? []);
      this.lastRankLevel = getRankForSorted(this.sortedCount).level;
      for (const id of SPECTRAL_ORDER) {
        const texKey = `barcode_mini_${id}`;
        if (!this.textures.exists(texKey)) {
          const canvas = createMiniBarcodeCanvas(id);
          this.textures.addCanvas(texKey, canvas);
        }
      }
      this.bgImage = this.add.image(0, 0, "observatory_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.bgStars = [];
      for (let i = 0; i < 64; i++) {
        this.bgStars.push({
          x: Math.random(),
          y: Math.random(),
          r: 0.8 + Math.random() * 1.7,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.25 + Math.random() * 0.55
        });
      }
      this.starfieldGfx = this.add.graphics().setDepth(1);
      this.conveyorGfx = this.add.graphics().setDepth(3);
      this.beamGfx = this.add.graphics().setDepth(14);
      this.createGates();
      this.input.on("pointermove", (pointer) => {
        if (!this.draggedStar || !this.draggedStar.dragging) return;
        this.draggedStar.container.setPosition(pointer.x, pointer.y);
        this.hoveredGateId = this.findNearestGate(pointer.x, pointer.y)?.id ?? null;
      });
      this.input.on("pointerup", (pointer) => {
        if (!this.draggedStar || !this.draggedStar.dragging) return;
        const star = this.draggedStar;
        star.dragging = false;
        this.draggedStar = null;
        this.hoveredGateId = null;
        const gate = this.findNearestGate(pointer.x, pointer.y);
        if (gate) {
          this.attemptSort(star, gate);
        } else {
          this.snapStarToTrack(star);
        }
      });
      this.keyDownHandler = (ev) => {
        if (this.screenMode !== "playing") return;
        if (this.hud.isModalOpen()) {
          if (ev.key === "Enter" || ev.key === "Escape" || ev.key === " ") {
            this.hud.dismissAnyModal();
          }
          return;
        }
        const key = ev.key.toUpperCase();
        if (key === " ") {
          ev.preventDefault();
          this.toggleUserPause();
          return;
        }
        const letterIdx = SPECTRAL_ORDER.indexOf(key);
        if (letterIdx >= 0) {
          this.sortSelectedInto(SPECTRAL_ORDER[letterIdx]);
          return;
        }
        const numIdx = Number(key) - 1;
        if (numIdx >= 0 && numIdx < SPECTRAL_ORDER.length) {
          this.sortSelectedInto(SPECTRAL_ORDER[numIdx]);
        }
      };
      window.addEventListener("keydown", this.keyDownHandler);
      this.resizeHandler = () => this.layoutScene();
      this.scale.on("resize", this.resizeHandler);
      this.layoutScene();
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        if (this.keyDownHandler) {
          window.removeEventListener("keydown", this.keyDownHandler);
        }
      });
      this.spawnStar("O", 0.25);
      this.spawnStar("G", 0.55);
      this.spawnStar("M", 0.82);
    }
    createGates() {
      for (const id of SPECTRAL_ORDER) {
        const spec = SPECTRAL_CLASSES[id];
        const container = this.add.container(0, 0).setDepth(6);
        const rimGlow = this.add.circle(0, 0, 44, spec.colorNum, 0.16);
        rimGlow.setStrokeStyle(3, spec.colorNum, 0.92);
        const padImg = this.add.image(0, 0, "spectral_gate").setOrigin(0.5, 0.5);
        const letterText = this.add.text(0, -3, id, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "28px",
          fontStyle: "bold",
          color: spec.colorHex,
          stroke: "#040817",
          strokeThickness: 6
        }).setOrigin(0.5, 0.5);
        const tempText = this.add.text(0, 48, COMPACT_TEMP_HINT[id], {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#dcebff",
          backgroundColor: "rgba(8, 14, 34, 0.84)",
          padding: { x: 5, y: 2 }
        }).setOrigin(0.5, 0.5);
        const hitZone = this.add.zone(0, 0, 96, 108).setInteractive({ useHandCursor: true });
        hitZone.on("pointerdown", () => {
          if (this.screenMode !== "playing" || this.hud.isModalOpen()) return;
          this.sortSelectedInto(id);
        });
        hitZone.on("pointerover", () => {
          if (this.screenMode === "playing") {
            this.hoveredGateId = id;
          }
        });
        hitZone.on("pointerout", () => {
          if (this.hoveredGateId === id) {
            this.hoveredGateId = null;
          }
        });
        container.add([rimGlow, padImg, letterText, tempText, hitZone]);
        this.gates.push({
          id,
          container,
          padImg,
          rimGlow,
          letterText,
          tempText,
          hitZone,
          x: 0,
          y: 0,
          radius: 44
        });
      }
    }
    layoutScene() {
      const w = this.scale.width;
      const h = this.scale.height;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      const isPortrait = w < 620;
      const isShort = h < 480;
      const topSafe = isShort ? 52 : isPortrait ? 132 : 66;
      const bottomSafe = isShort ? 104 : isPortrait ? 248 : 138;
      const usableH = Math.max(160, h - topSafe - bottomSafe);
      this.trackLeft = Math.max(36, w * 0.05);
      this.trackRight = Math.min(w - 36, w * 0.95);
      this.trackY = topSafe + usableH * (isPortrait ? 0.19 : 0.31);
      this.trackHeight = Math.max(72, Math.min(122, usableH * (isPortrait ? 0.25 : 0.34)));
      this.starScale = Math.max(0.22, Math.min(0.38, this.trackHeight * 0.72 / 216));
      if (isPortrait) {
        const row1Y = topSafe + usableH * 0.56;
        const row2Y = topSafe + usableH * 0.85;
        const maxRadius = Math.min(31, (w - 36) / 9.8, usableH * 0.11);
        const topRowCount = 4;
        const botRowCount = 3;
        const padX = Math.max(38, maxRadius + 14);
        this.gates.forEach((gate, i) => {
          const isTop = i < topRowCount;
          const idx = isTop ? i : i - topRowCount;
          const count = isTop ? topRowCount : botRowCount;
          const span = Math.max(120, w - padX * 2);
          const gx = padX + idx / (count - 1) * span;
          const gy = isTop ? row1Y : row2Y;
          this.positionGate(gate, gx, gy, maxRadius);
        });
      } else {
        const gateY = topSafe + usableH * 0.76;
        const availW = w - 64;
        const maxRadius = Math.min(46, availW / 16.2, usableH * 0.2);
        const stepX = availW / 7;
        const startX = 32 + stepX * 0.5;
        this.gates.forEach((gate, i) => {
          this.positionGate(gate, startX + i * stepX, gateY, maxRadius);
        });
      }
      for (const s of this.activeStars) {
        if (!s.dragging && !s.sortAnim) {
          this.snapStarToTrack(s);
        }
        s.sprite.setScale(this.starScale);
        const miniW = Math.max(54, Math.min(82, this.trackHeight * 0.74));
        s.barcodeImg.setDisplaySize(miniW, miniW * 0.22);
        s.barcodeImg.setY(this.trackHeight * 0.37);
        s.tempLabel.setY(this.trackHeight * 0.55);
        s.ring.setRadius(this.trackHeight * 0.34);
      }
      this.drawConveyor();
    }
    positionGate(gate, x, y, radius) {
      gate.x = x;
      gate.y = y;
      gate.radius = radius;
      gate.container.setPosition(x, y);
      gate.rimGlow.setRadius(radius + 4);
      const padScale = radius * 2.08 / 246;
      gate.padImg.setScale(padScale);
      gate.letterText.setFontSize(`${Math.round(Math.max(18, radius * 0.64))}px`);
      gate.tempText.setY(radius + 14);
      gate.tempText.setFontSize(`${Math.round(Math.max(10, Math.min(13, radius * 0.29)))}px`);
      gate.hitZone.setSize(Math.max(56, radius * 2.3), Math.max(60, radius * 2.5));
    }
    startShift() {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      for (const s of this.activeStars) {
        s.container.destroy();
      }
      this.activeStars = [];
      this.selectedStar = null;
      this.draggedStar = null;
      this.screenMode = "playing";
      this.score = 0;
      this.sortedCount = 0;
      this.streak = 0;
      this.userPaused = false;
      this.modalPaused = false;
      this.tipPauseRemaining = 0;
      this.spawnIndex = 0;
      this.spawnTimer = 0;
      this.lastRankLevel = 1;
      this.hud.showGameplayHud();
      this.hud.setPauseLabel(false);
      this.hud.setMuteLabel(this.audio.isMuted());
      this.hud.updateStats(this.score, this.sortedCount, Array.from(this.unlockedSet));
      const first = this.spawnStar("G", 0.2);
      this.selectStar(first, false);
      this.triggerConceptOnce({
        id: "tutorial_welcome",
        badge: "Interactive Tutorial \xB7 Step 1",
        title: "Welcome, Stellar Spectroscopist!",
        body: "Each glowing star on the conveyor has a rainbow Absorption Barcode in the Spectrometer below. Dark lines in the rainbow act like chemical fingerprints, revealing the star\u2019s temperature and class from O (hottest blue) to M (coolest red).",
        callout: "Try sorting your first star! It is a golden ~5,780 K Sun-like star. Click the G gate (or drag the star into G) to unlock its Goldilocks habitable zone!",
        buttonLabel: "Start Classifying!"
      });
    }
    toggleUserPause() {
      if (this.screenMode !== "playing") return;
      this.userPaused = !this.userPaused;
      this.hud.setPauseLabel(this.userPaused);
    }
    setModalPaused(paused) {
      this.modalPaused = paused;
    }
    isConveyorPaused() {
      return this.userPaused || this.modalPaused || this.tipPauseRemaining > 0;
    }
    spawnStar(forcedClass, initialT = 0.02) {
      let spectralClass;
      if (forcedClass) {
        spectralClass = forcedClass;
      } else if (this.spawnIndex < CURATED_SEQUENCE.length) {
        spectralClass = CURATED_SEQUENCE[this.spawnIndex];
      } else {
        spectralClass = SPECTRAL_ORDER[Math.floor(Math.random() * SPECTRAL_ORDER.length)];
      }
      this.spawnIndex++;
      const spec = SPECTRAL_CLASSES[spectralClass];
      const tempK = Math.round(
        spec.tempMinK + Math.random() * (spec.tempMaxK - spec.tempMinK)
      );
      const nameBase = spec.sampleNames[this.nextUid % spec.sampleNames.length];
      const data = {
        uid: this.nextUid++,
        spectralClass,
        name: `${nameBase}`,
        tempK,
        luminosityText: spec.luminosityLabel,
        jitterSeed: this.nextUid
      };
      const container = this.add.container(0, this.trackY).setDepth(10);
      const ring = this.add.circle(0, 0, this.trackHeight * 0.34, spec.colorNum, 0.08);
      ring.setStrokeStyle(2.5, 6219775, 0);
      const sprite = this.add.image(0, 0, spec.spriteKey).setScale(this.starScale);
      const miniW = Math.max(54, Math.min(82, this.trackHeight * 0.74));
      const barcodeImg = this.add.image(0, this.trackHeight * 0.37, `barcode_mini_${spectralClass}`).setDisplaySize(miniW, miniW * 0.22);
      const tempLabel = this.add.text(0, this.trackHeight * 0.55, `${tempK.toLocaleString()} K`, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#eef5ff",
        backgroundColor: "rgba(6, 10, 26, 0.85)",
        padding: { x: 5, y: 1 }
      }).setOrigin(0.5, 0.5);
      container.add([ring, sprite, barcodeImg, tempLabel]);
      const hitRadius = Math.max(36, this.trackHeight * 0.42);
      container.setSize(hitRadius * 2, hitRadius * 2);
      container.setInteractive({ useHandCursor: true });
      const entity = {
        data,
        container,
        sprite,
        ring,
        barcodeImg,
        tempLabel,
        t: initialT,
        dragging: false,
        sortAnim: false,
        pulsePhase: Math.random() * Math.PI * 2
      };
      container.on("pointerdown", () => {
        if (this.screenMode !== "playing" || this.hud.isModalOpen() || entity.sortAnim) return;
        this.selectStar(entity, true);
        entity.dragging = true;
        this.draggedStar = entity;
        container.setDepth(16);
      });
      this.snapStarToTrack(entity);
      this.activeStars.push(entity);
      if (this.screenMode === "playing") {
        this.maybeTriggerClassIntro(spectralClass);
      }
      return entity;
    }
    maybeTriggerClassIntro(id) {
      const spec = SPECTRAL_CLASSES[id];
      const introMap = {
        A: {
          id: "intro_A_balmer",
          badge: "New Spectral Clue \xB7 Hydrogen Balmer Peak",
          title: "Spot the 4 Bold Hydrogen Balmer Lines!",
          body: spec.plainExplanation,
          callout: spec.realWorldFact
        },
        M: {
          id: "intro_M_tio",
          badge: "New Spectral Clue \xB7 Molecular Bands",
          title: "Red Dwarfs & Titanium-Oxide (TiO) Bands",
          body: spec.plainExplanation,
          callout: spec.realWorldFact
        },
        O: {
          id: "intro_O_supergiant",
          badge: "Extreme Star \xB7 3-Million-Year Lifespan",
          title: "Blazing Blue O-Type Supergiants",
          body: spec.plainExplanation,
          callout: spec.realWorldFact
        },
        K: {
          id: "intro_K_dwarf",
          badge: "Long-Lived Goldilocks Star",
          title: "K-Type Orange Dwarfs (20\u201350 Billion Years)",
          body: spec.plainExplanation,
          callout: spec.realWorldFact
        },
        B: {
          id: "intro_B_helium",
          badge: "Hot Blue-White Beacon",
          title: "B-Type Stars & Neutral Helium",
          body: spec.plainExplanation,
          callout: spec.realWorldFact
        },
        F: {
          id: "intro_F_calcium",
          badge: "Completing OBAFGKM",
          title: "F-Type Yellow-White Stars",
          body: spec.plainExplanation,
          callout: spec.realWorldFact
        }
      };
      const payload = introMap[id];
      if (payload) {
        this.triggerConceptOnce(payload);
      }
    }
    triggerConceptOnce(payload) {
      if (this.seenConcepts.has(payload.id)) return;
      this.seenConcepts.add(payload.id);
      this.syncProgress();
      this.hud.enqueueConcept(payload);
    }
    snapStarToTrack(star) {
      const x = this.trackLeft + star.t * (this.trackRight - this.trackLeft);
      star.container.setPosition(x, this.trackY);
      star.container.setDepth(star === this.selectedStar ? 12 : 10);
    }
    selectStar(star, playAudio) {
      if (this.selectedStar && this.selectedStar !== star) {
        this.selectedStar.ring.setStrokeStyle(2.5, 6219775, 0);
        this.selectedStar.container.setDepth(10);
      }
      this.selectedStar = star;
      if (star) {
        star.ring.setStrokeStyle(3, 6219775, 0.95);
        star.container.setDepth(12);
        this.hud.updateInspector(star.data);
        if (playAudio) {
          this.audio.playScan();
        }
      } else {
        this.hud.updateInspector(null);
      }
    }
    findNearestGate(x, y) {
      let best = null;
      let bestDist = Infinity;
      for (const gate of this.gates) {
        const dist = import_phaser.default.Math.Distance.Between(x, y, gate.x, gate.y);
        if (dist <= gate.radius * 1.55 && dist < bestDist) {
          best = gate;
          bestDist = dist;
        }
      }
      return best;
    }
    sortSelectedInto(gateClass) {
      if (this.screenMode !== "playing") return false;
      const star = this.selectedStar ?? this.activeStars.find((s) => !s.sortAnim) ?? null;
      if (!star) return false;
      const gate = this.gates.find((g) => g.id === gateClass);
      if (!gate) return false;
      return this.attemptSort(star, gate);
    }
    attemptSort(star, gate) {
      if (star.sortAnim) return false;
      if (star.data.spectralClass === gate.id) {
        this.handleCorrectSort(star, gate);
        return true;
      } else {
        this.handleMisplacedSort(star, gate);
        return false;
      }
    }
    handleCorrectSort(star, gate) {
      star.sortAnim = true;
      star.dragging = false;
      if (this.selectedStar === star) {
        this.selectedStar = null;
      }
      const spec = SPECTRAL_CLASSES[gate.id];
      const isNewClass = !this.unlockedSet.has(gate.id);
      this.unlockedSet.add(gate.id);
      this.sortedCount++;
      this.streak++;
      const rank = getRankForSorted(this.sortedCount);
      const rankBonus = rank.level >= 4 ? 50 : 0;
      const points = 100 + Math.min(100, (this.streak - 1) * 20) + rankBonus;
      this.score += points;
      this.audio.playCorrect();
      navigator.vibrate?.(15);
      this.spawnSortLightPulse(star.container.x, star.container.y, gate.x, gate.y, spec.colorNum);
      this.tweens.add({
        targets: star.container,
        x: gate.x,
        y: gate.y,
        scaleX: 0.2,
        scaleY: 0.2,
        alpha: 0,
        duration: 320,
        ease: "Cubic.easeIn",
        onComplete: () => {
          const idx = this.activeStars.indexOf(star);
          if (idx >= 0) this.activeStars.splice(idx, 1);
          star.container.destroy();
          this.ensureSelectedStar();
        }
      });
      this.tweens.add({
        targets: gate.container,
        scaleX: 1.15,
        scaleY: 1.15,
        duration: 160,
        yoyo: true,
        ease: "Sine.easeOut"
      });
      this.hud.updateStats(this.score, this.sortedCount, Array.from(this.unlockedSet));
      this.hud.showDiscoveryToast(gate.id, star.data.name, isNewClass);
      if (this.sortedCount === 1) {
        this.triggerConceptOnce({
          id: "concept_goldilocks",
          badge: "Discovery Unlocked \xB7 Habitable Zone",
          title: "What Is the Goldilocks Zone?",
          body: "Every time you classify a star, our observatory calculates its Goldilocks (Habitable) Zone\u2014the orbital ring where a planet is neither too hot nor too cold for liquid water!",
          callout: "Hot blue stars push their Goldilocks zone hundreds of AU away, while cool red M-dwarfs pull it in super close (0.04\u20130.18 AU). Check the Star Catalog anytime to inspect your unlocked exoplanets!"
        });
      }
      if (rank.level > this.lastRankLevel) {
        this.lastRankLevel = rank.level;
        this.audio.playUnlock();
        this.triggerConceptOnce({
          id: `rank_unlock_${rank.level}`,
          badge: `Promotion \xB7 Rank ${rank.level}`,
          title: `Rank Up: ${rank.title}!`,
          body: `You unlocked a real observatory tool: ${rank.toolName}.`,
          callout: rank.toolDescription,
          buttonLabel: "Awesome!"
        });
      }
      this.syncProgress();
      if (this.activeStars.filter((s) => !s.sortAnim).length === 0) {
        const nextStar = this.spawnStar(void 0, 0.08);
        this.selectStar(nextStar, false);
      }
    }
    handleMisplacedSort(star, gate) {
      this.streak = 0;
      this.tipPauseRemaining = 2;
      this.audio.playTip();
      this.snapStarToTrack(star);
      this.selectStar(star, false);
      this.tweens.add({
        targets: gate.container,
        x: gate.x + 5,
        duration: 60,
        yoyo: true,
        repeat: 2,
        onComplete: () => gate.container.setX(gate.x)
      });
      const amberRing = this.add.circle(star.container.x, star.container.y, this.trackHeight * 0.36, 16757575, 0.2).setStrokeStyle(3, 16757575, 0.95).setDepth(15);
      this.tweens.add({
        targets: amberRing,
        scaleX: 1.5,
        scaleY: 1.5,
        alpha: 0,
        duration: 550,
        onComplete: () => amberRing.destroy()
      });
      this.hud.showCoachingTip(star.data, gate.id);
    }
    spawnSortLightPulse(sx, sy, gx, gy, colorNum) {
      const ring = this.add.circle(gx, gy, 24, colorNum, 0.28).setStrokeStyle(4, 16777215, 0.95).setDepth(15);
      this.tweens.add({
        targets: ring,
        scaleX: 3.1,
        scaleY: 3.1,
        alpha: 0,
        duration: 520,
        ease: "Cubic.easeOut",
        onComplete: () => ring.destroy()
      });
      for (let i = 0; i < 12; i++) {
        const angle = i / 12 * Math.PI * 2 + Math.random() * 0.3;
        const dist = 36 + Math.random() * 48;
        const dot = this.add.circle(gx, gy, 3 + Math.random() * 3, colorNum, 0.95).setDepth(15);
        this.tweens.add({
          targets: dot,
          x: gx + Math.cos(angle) * dist,
          y: gy + Math.sin(angle) * dist,
          alpha: 0,
          scaleX: 0.2,
          scaleY: 0.2,
          duration: 420 + Math.random() * 200,
          ease: "Quad.easeOut",
          onComplete: () => dot.destroy()
        });
      }
      const beam = this.add.graphics().setDepth(14);
      beam.lineStyle(5, colorNum, 0.85);
      beam.lineBetween(sx, sy, gx, gy);
      beam.lineStyle(2, 16777215, 0.9);
      beam.lineBetween(sx, sy, gx, gy);
      this.tweens.add({
        targets: beam,
        alpha: 0,
        duration: 340,
        onComplete: () => beam.destroy()
      });
    }
    ensureSelectedStar() {
      if (this.selectedStar && !this.selectedStar.sortAnim && this.activeStars.includes(this.selectedStar)) {
        return;
      }
      const candidates = this.activeStars.filter((s) => !s.sortAnim);
      if (candidates.length === 0) {
        this.selectStar(null, false);
        return;
      }
      candidates.sort((a, b) => b.t - a.t);
      this.selectStar(candidates[0], false);
    }
    syncProgress() {
      this.progress = {
        schemaVersion: 1,
        highScore: Math.max(this.progress?.highScore ?? 0, this.score),
        totalSorted: Math.max(this.progress?.totalSorted ?? 0, this.sortedCount),
        unlockedClasses: Array.from(this.unlockedSet),
        seenConcepts: Array.from(this.seenConcepts)
      };
      this.onSaveNeeded(this.progress);
    }
    getProgressSnapshot() {
      return {
        schemaVersion: 1,
        highScore: Math.max(this.progress?.highScore ?? 0, this.score),
        totalSorted: Math.max(this.progress?.totalSorted ?? 0, this.sortedCount),
        unlockedClasses: Array.from(this.unlockedSet),
        seenConcepts: Array.from(this.seenConcepts)
      };
    }
    getRuntimeState() {
      const sel = this.selectedStar;
      return {
        screen: this.screenMode,
        score: this.score,
        sortedCount: this.sortedCount,
        streak: this.streak,
        lives: 3,
        paused: this.isConveyorPaused(),
        rankIndex: getRankForSorted(this.sortedCount).level,
        unlockedClasses: Array.from(this.unlockedSet),
        activeStarCount: this.activeStars.filter((s) => !s.sortAnim).length,
        selectedStarClass: sel ? sel.data.spectralClass : null,
        player: {
          x: sel ? Math.round(sel.container.x) : Math.round(this.scale.width * 0.5),
          y: sel ? Math.round(sel.container.y) : Math.round(this.trackY)
        }
      };
    }
    stepSimulation(dtSec) {
      const dt = Math.min(0.1, Math.max(0, dtSec));
      this.elapsedTime += dt;
      this.drawStarfield();
      if (this.tipPauseRemaining > 0) {
        this.tipPauseRemaining = Math.max(0, this.tipPauseRemaining - dt);
      }
      const moving = this.screenMode === "title" || this.screenMode === "playing" && !this.isConveyorPaused();
      if (moving) {
        this.chevronOffset = (this.chevronOffset + dt * 42) % 44;
        const speedNorm = this.screenMode === "title" ? 0.032 : Math.min(0.056, 0.03 + this.sortedCount * 12e-4);
        for (const star of this.activeStars) {
          if (star.sortAnim) continue;
          star.pulsePhase += dt * 2.4;
          const pulse = 1 + Math.sin(star.pulsePhase) * 0.035;
          star.sprite.setScale(this.starScale * pulse);
          star.sprite.rotation += dt * 0.18;
          if (!star.dragging) {
            star.t += speedNorm * dt;
            if (star.t > 0.96) {
              star.t = 0.02;
            }
            this.snapStarToTrack(star);
          }
        }
        if (this.screenMode === "playing") {
          const liveStars = this.activeStars.filter((s) => !s.sortAnim);
          this.spawnTimer += dt;
          const maxOnBelt = this.sortedCount < 3 ? 2 : 3;
          const interval = this.sortedCount < 3 ? 5.2 : 4.2;
          const leftMostT = liveStars.reduce((min, s) => Math.min(min, s.t), 1);
          if (liveStars.length === 0 || liveStars.length < maxOnBelt && this.spawnTimer >= interval && leftMostT > 0.24) {
            this.spawnTimer = 0;
            const spawned = this.spawnStar();
            if (!this.selectedStar) {
              this.selectStar(spawned, false);
            }
          }
          this.ensureSelectedStar();
        }
      }
      this.drawConveyor();
      this.drawDragBeam();
      this.updateGateHighlights();
    }
    update(_time, delta) {
      this.stepSimulation(delta / 1e3);
    }
    drawStarfield() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.starfieldGfx.clear();
      for (const s of this.bgStars) {
        const a = s.alpha * (0.65 + 0.35 * Math.sin(this.elapsedTime * 1.8 + s.phase));
        this.starfieldGfx.fillStyle(14281983, a);
        this.starfieldGfx.fillCircle(s.x * w, s.y * h, s.r);
      }
    }
    drawConveyor() {
      const g = this.conveyorGfx;
      g.clear();
      const x0 = this.trackLeft - 18;
      const width = this.trackRight - this.trackLeft + 36;
      const y0 = this.trackY - this.trackHeight * 0.5;
      const h = this.trackHeight;
      g.fillStyle(660272, 0.72);
      g.fillRoundedRect(x0, y0, width, h, 18);
      const railColor = this.tipPauseRemaining > 0 ? 16757575 : 5032447;
      g.lineStyle(2, railColor, 0.55);
      g.strokeRoundedRect(x0, y0, width, h, 18);
      g.lineStyle(2, railColor, 0.22);
      const cy = this.trackY;
      for (let cx = x0 + 26 + this.chevronOffset; cx < x0 + width - 22; cx += 44) {
        g.beginPath();
        g.moveTo(cx - 8, cy - 14);
        g.lineTo(cx + 6, cy);
        g.lineTo(cx - 8, cy + 14);
        g.strokePath();
      }
      g.fillStyle(6219775, 0.22);
      g.fillRoundedRect(x0 + 2, y0 + 8, 8, h - 16, 4);
      g.fillRoundedRect(x0 + width - 10, y0 + 8, 8, h - 16, 4);
    }
    drawDragBeam() {
      const g = this.beamGfx;
      g.clear();
      if (!this.draggedStar || !this.draggedStar.dragging) return;
      const spec = SPECTRAL_CLASSES[this.draggedStar.data.spectralClass];
      const originX = this.trackLeft + this.draggedStar.t * (this.trackRight - this.trackLeft);
      g.lineStyle(3, spec.colorNum, 0.45);
      g.lineBetween(originX, this.trackY, this.draggedStar.container.x, this.draggedStar.container.y);
    }
    updateGateHighlights() {
      for (const gate of this.gates) {
        const spec = SPECTRAL_CLASSES[gate.id];
        const hovered = this.hoveredGateId === gate.id;
        const unlocked = this.unlockedSet.has(gate.id);
        gate.rimGlow.setFillStyle(spec.colorNum, hovered ? 0.38 : unlocked ? 0.2 : 0.1);
        gate.rimGlow.setStrokeStyle(hovered ? 4.5 : 2.5, spec.colorNum, hovered ? 1 : 0.85);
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

  // src/systems/audioController.ts
  var AudioController = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.38,
        sfxVolume: 0.72,
        muteStorageKey: "starlight_spectral_sorter_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/observatory_bgm.mp3",
        correct: "assets/audio/sfx_correct.wav",
        tip: "assets/audio/sfx_tip.wav",
        click: "assets/audio/sfx_click.wav",
        unlock: "assets/audio/sfx_unlock.wav",
        scan: "assets/audio/sfx_scan.wav"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 900 });
      }
    }
    playCorrect() {
      this.manager.playSfx("correct", { volume: 0.8, jitter: 0.04 });
    }
    playTip() {
      this.manager.playSfx("tip", { volume: 0.72 });
    }
    playClick() {
      this.manager.playSfx("click", { volume: 0.65, jitter: 0.06 });
    }
    playUnlock() {
      this.manager.playSfx("unlock", { volume: 0.82 });
    }
    playScan() {
      this.manager.playSfx("scan", { volume: 0.55, jitter: 0.05 });
    }
    toggleMute() {
      this.manager.unlock();
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };

  // src/systems/storageController.ts
  var SAVE_KEY = "starlight_spectral_progress_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    totalSorted: 0,
    unlockedClasses: [],
    seenConcepts: []
  };
  async function hydrateProgress() {
    const raw = await loadState(SAVE_KEY, null);
    if (!raw || typeof raw !== "object") {
      return {
        ...DEFAULT_SAVE,
        unlockedClasses: [],
        seenConcepts: []
      };
    }
    const validSet = new Set(SPECTRAL_ORDER);
    const unlockedClasses = Array.isArray(raw.unlockedClasses) ? raw.unlockedClasses.filter((c) => typeof c === "string" && validSet.has(c)) : [];
    const seenConcepts = Array.isArray(raw.seenConcepts) ? raw.seenConcepts.filter((s) => typeof s === "string") : [];
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(raw.highScore) ? Math.max(0, Math.floor(raw.highScore)) : 0,
      totalSorted: Number.isFinite(raw.totalSorted) ? Math.max(0, Math.floor(raw.totalSorted)) : 0,
      unlockedClasses: Array.from(new Set(unlockedClasses)),
      seenConcepts: Array.from(new Set(seenConcepts))
    };
  }
  async function persistProgress(progress) {
    await saveState(SAVE_KEY, progress);
  }
  function bindAutoSave(getSnapshot) {
    return registerAutoSave(
      () => ({
        [SAVE_KEY]: getSnapshot()
      }),
      { intervalMs: 12e3 }
    );
  }

  // src/ui/hudController.ts
  var HudController = class {
    titleScreen = document.getElementById("title-screen");
    btnStart = document.getElementById("btn-start");
    uiOverlay = document.getElementById("ui-overlay");
    hudRank = document.getElementById("hud-rank");
    hudSorted = document.getElementById("hud-sorted");
    hudScore = document.getElementById("hud-score");
    hudCatalogCount = document.getElementById("hud-catalog-count");
    btnCatalog = document.getElementById("btn-catalog");
    btnPause = document.getElementById("btn-pause");
    btnMute = document.getElementById("btn-mute");
    inspectorSwatch = document.getElementById("inspector-swatch");
    inspectorName = document.getElementById("inspector-name");
    inspectorTemp = document.getElementById("inspector-temp");
    inspectorLum = document.getElementById("inspector-lum");
    inspectorClue = document.getElementById("inspector-clue");
    inspectorToolTag = document.getElementById("inspector-tool-tag");
    inspectorControlHint = document.getElementById("inspector-control-hint");
    barcodeCanvas = document.getElementById("barcode-canvas");
    feedbackStack = document.getElementById("feedback-stack");
    conceptModal = document.getElementById("concept-modal");
    conceptBadge = document.getElementById("concept-badge");
    conceptTitle = document.getElementById("concept-title");
    conceptBody = document.getElementById("concept-body");
    conceptCallout = document.getElementById("concept-callout");
    conceptOk = document.getElementById("concept-ok");
    catalogModal = document.getElementById("catalog-modal");
    catalogClose = document.getElementById("catalog-close");
    tabClasses = document.getElementById("tab-classes");
    tabGlossary = document.getElementById("tab-glossary");
    catalogClassesView = document.getElementById("catalog-classes-view");
    catalogGlossaryView = document.getElementById("catalog-glossary-view");
    callbacks;
    conceptQueue = [];
    activeConcept = null;
    catalogOpen = false;
    unlockedClasses = /* @__PURE__ */ new Set();
    currentRankLevel = 1;
    lastSelectedStar = null;
    feedbackTimer = null;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.bindEvents();
      this.updatePointerCopy();
      this.renderGlossary();
      this.renderCatalog();
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        this.callbacks.onStartShift();
      });
      this.btnPause.addEventListener("click", () => {
        this.callbacks.onClickSound();
        this.callbacks.onTogglePause();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.callbacks.onToggleMute();
        this.setMuteLabel(muted);
      });
      this.btnCatalog.addEventListener("click", () => {
        this.callbacks.onClickSound();
        this.openCatalog();
      });
      this.catalogClose.addEventListener("click", () => {
        this.callbacks.onClickSound();
        this.closeCatalog();
      });
      this.tabClasses.addEventListener("click", () => {
        this.callbacks.onClickSound();
        this.catalogClassesView.classList.remove("hidden");
        this.catalogGlossaryView.classList.add("hidden");
      });
      this.tabGlossary.addEventListener("click", () => {
        this.callbacks.onClickSound();
        this.catalogGlossaryView.classList.remove("hidden");
        this.catalogClassesView.classList.add("hidden");
      });
      this.conceptOk.addEventListener("click", () => {
        this.callbacks.onClickSound();
        this.dismissConcept();
      });
    }
    updatePointerCopy() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      this.inspectorControlHint.textContent = isCoarse ? "Tap star + gate, or drag star into gate" : "Click star + gate, drag star, or press O B A F G K M";
    }
    showGameplayHud() {
      this.titleScreen.classList.add("hidden");
      this.uiOverlay.classList.remove("hidden");
    }
    setPauseLabel(paused) {
      this.btnPause.textContent = paused ? "Resume" : "Pause";
    }
    setMuteLabel(muted) {
      this.btnMute.textContent = muted ? "Audio: Off" : "Audio: On";
    }
    updateStats(score, sortedCount, unlocked) {
      const rank = getRankForSorted(sortedCount);
      this.currentRankLevel = rank.level;
      this.hudRank.textContent = rank.title;
      this.hudSorted.textContent = String(sortedCount);
      this.hudScore.textContent = String(score);
      this.hudCatalogCount.textContent = `${unlocked.length}/7`;
      this.inspectorToolTag.textContent = `Tool: ${rank.toolName}`;
      this.unlockedClasses = new Set(unlocked);
      if (this.lastSelectedStar) {
        this.updateInspector(this.lastSelectedStar);
      }
      if (this.catalogOpen) {
        this.renderCatalog();
      }
    }
    updateInspector(star) {
      this.lastSelectedStar = star;
      if (!star) {
        this.inspectorName.textContent = "Awaiting Starlight...";
        this.inspectorSwatch.style.backgroundColor = "#5ee7ff";
        this.inspectorSwatch.style.color = "#5ee7ff";
        this.inspectorTemp.textContent = "\u2014 K";
        this.inspectorLum.textContent = "\u2014";
        this.inspectorClue.textContent = "Stars arrive along the observatory conveyor.";
        const ctx = this.barcodeCanvas.getContext("2d");
        ctx?.clearRect(0, 0, this.barcodeCanvas.width, this.barcodeCanvas.height);
        return;
      }
      const spec = SPECTRAL_CLASSES[star.spectralClass];
      this.inspectorName.textContent = star.name;
      this.inspectorSwatch.style.backgroundColor = spec.colorHex;
      this.inspectorSwatch.style.color = spec.colorHex;
      this.inspectorTemp.textContent = `${star.tempK.toLocaleString()} K`;
      this.inspectorLum.textContent = star.luminosityText;
      this.inspectorClue.textContent = spec.shortClue;
      drawAbsorptionBarcode(this.barcodeCanvas, star.spectralClass, {
        showWavelengthRuler: this.currentRankLevel >= 2,
        showElementTags: this.currentRankLevel >= 3,
        jitterSeed: star.jitterSeed
      });
    }
    showDiscoveryToast(spectralClass, starName, isNewClass) {
      const spec = SPECTRAL_CLASSES[spectralClass];
      const header = isNewClass ? `New Class Unlocked: ${spec.title}!` : `Sorted ${starName} -> ${spec.id}-Type Gate!`;
      this.showBanner(
        "discovery",
        header,
        `Exoplanet Found: ${spec.exoplanet.name} (${spec.exoplanet.orbitAu}) \u2014 ${spec.exoplanet.summary}`,
        [
          `Goldilocks Zone: ${spec.habitableZoneAu}`,
          `Lifespan: ${spec.lifespanLabel}`,
          `Temp: ${spec.tempRangeLabel}`
        ],
        4800
      );
    }
    showCoachingTip(star, chosenGate) {
      const actual = SPECTRAL_CLASSES[star.spectralClass];
      const chosen = SPECTRAL_CLASSES[chosenGate];
      const hotterOrCooler = SPECTRAL_ORDER.indexOf(star.spectralClass) < SPECTRAL_ORDER.indexOf(chosenGate) ? `hotter than ${chosenGate}-type (${chosen.tempRangeLabel})` : `cooler than ${chosenGate}-type (${chosen.tempRangeLabel})`;
      this.showBanner(
        "tip",
        `Quick Spectral Tip \u2014 Try Again!`,
        `${star.name} is ${star.tempK.toLocaleString()} K, which is ${hotterOrCooler}. Clue: ${actual.shortClue} Match it to the ${actual.id} ("${actual.mnemonicWord}") gate!`,
        [`Target Temp: ${actual.tempRangeLabel}`, `Key Feature: ${actual.keySignature}`],
        5200
      );
    }
    showBanner(kind, title, body, chips, durationMs) {
      if (this.feedbackTimer !== null) {
        window.clearTimeout(this.feedbackTimer);
        this.feedbackTimer = null;
      }
      this.feedbackStack.innerHTML = "";
      const el = document.createElement("div");
      el.className = `feedback-banner ${kind === "tip" ? "feedback-tip" : "feedback-discovery"}`;
      const content = document.createElement("div");
      const h = document.createElement("div");
      h.className = "feedback-title";
      h.textContent = title;
      const p = document.createElement("p");
      p.className = "feedback-body";
      p.textContent = body;
      content.appendChild(h);
      content.appendChild(p);
      if (chips.length > 0) {
        const chipWrap = document.createElement("div");
        chipWrap.className = "discovery-chips";
        for (const text of chips) {
          const span = document.createElement("span");
          span.className = "chip";
          span.textContent = text;
          chipWrap.appendChild(span);
        }
        content.appendChild(chipWrap);
      }
      const closeBtn = document.createElement("button");
      closeBtn.className = "btn-secondary";
      closeBtn.type = "button";
      closeBtn.textContent = "\xD7";
      closeBtn.setAttribute("aria-label", "Dismiss message");
      closeBtn.style.minHeight = "32px";
      closeBtn.style.padding = "4px 10px";
      closeBtn.addEventListener("click", () => {
        this.feedbackStack.innerHTML = "";
      });
      el.appendChild(content);
      el.appendChild(closeBtn);
      this.feedbackStack.appendChild(el);
      this.feedbackTimer = window.setTimeout(() => {
        this.feedbackStack.innerHTML = "";
        this.feedbackTimer = null;
      }, durationMs);
    }
    enqueueConcept(payload) {
      if (this.activeConcept?.id === payload.id) return;
      if (this.conceptQueue.some((c) => c.id === payload.id)) return;
      this.conceptQueue.push(payload);
      if (!this.activeConcept && !this.catalogOpen) {
        this.presentNextConcept();
      }
    }
    presentNextConcept() {
      const next = this.conceptQueue.shift();
      if (!next) {
        this.activeConcept = null;
        this.conceptModal.classList.add("hidden");
        this.callbacks.onModalOpenChange(this.catalogOpen);
        return;
      }
      this.activeConcept = next;
      this.conceptBadge.textContent = next.badge;
      this.conceptTitle.textContent = next.title;
      this.conceptBody.textContent = next.body;
      this.conceptCallout.textContent = next.callout;
      this.conceptOk.textContent = next.buttonLabel ?? "Got It!";
      this.conceptModal.classList.remove("hidden");
      this.callbacks.onModalOpenChange(true);
    }
    dismissConcept() {
      if (!this.activeConcept) return;
      this.activeConcept = null;
      if (this.conceptQueue.length > 0) {
        this.presentNextConcept();
      } else {
        this.conceptModal.classList.add("hidden");
        this.callbacks.onModalOpenChange(this.catalogOpen);
      }
    }
    dismissAnyModal() {
      if (this.catalogOpen) {
        this.closeCatalog();
      } else if (this.activeConcept) {
        this.dismissConcept();
      }
    }
    isModalOpen() {
      return this.catalogOpen || this.activeConcept !== null;
    }
    openCatalog() {
      this.renderCatalog();
      this.catalogOpen = true;
      this.catalogModal.classList.remove("hidden");
      this.callbacks.onModalOpenChange(true);
    }
    closeCatalog() {
      this.catalogOpen = false;
      this.catalogModal.classList.add("hidden");
      if (this.activeConcept === null && this.conceptQueue.length > 0) {
        this.presentNextConcept();
      } else {
        this.callbacks.onModalOpenChange(this.activeConcept !== null);
      }
    }
    renderCatalog() {
      this.catalogClassesView.innerHTML = "";
      for (const id of SPECTRAL_ORDER) {
        const spec = SPECTRAL_CLASSES[id];
        const unlocked = this.unlockedClasses.has(id);
        const card = document.createElement("div");
        card.className = `catalog-item${unlocked ? "" : " locked"}`;
        const head = document.createElement("div");
        head.className = "catalog-item-head";
        const badge = document.createElement("span");
        badge.className = "class-badge";
        badge.style.background = spec.colorHex;
        badge.textContent = `${spec.id} \xB7 "${spec.mnemonicWord}"`;
        const temp = document.createElement("span");
        temp.style.fontSize = "13px";
        temp.style.color = "#a6bddf";
        temp.textContent = spec.tempRangeLabel;
        head.appendChild(badge);
        head.appendChild(temp);
        card.appendChild(head);
        const miniBar = document.createElement("canvas");
        miniBar.width = 220;
        miniBar.height = 28;
        miniBar.style.width = "100%";
        miniBar.style.height = "24px";
        miniBar.style.borderRadius = "6px";
        drawAbsorptionBarcode(miniBar, id, {
          showWavelengthRuler: false,
          showElementTags: false
        });
        card.appendChild(miniBar);
        if (unlocked) {
          const lines = [
            `<strong>${spec.title}</strong>`,
            `<strong>Barcode:</strong> ${spec.keySignature}`,
            `<strong>Lifespan:</strong> ${spec.lifespanLabel}`,
            `<strong>Goldilocks Zone:</strong> ${spec.habitableZoneAu}`,
            `<strong>Exoplanet:</strong> ${spec.exoplanet.name} (${spec.exoplanet.orbitAu})`
          ];
          for (const html of lines) {
            const d = document.createElement("div");
            d.className = "catalog-stat";
            d.innerHTML = html;
            card.appendChild(d);
          }
        } else {
          const d = document.createElement("div");
          d.className = "catalog-stat";
          d.textContent = `Sort an ${spec.id}-type star (${spec.tempRangeLabel}) to unlock its Goldilocks zone and exoplanet card!`;
          card.appendChild(d);
        }
        this.catalogClassesView.appendChild(card);
      }
    }
    renderGlossary() {
      this.catalogGlossaryView.innerHTML = "";
      for (const item of GLOSSARY_TERMS) {
        const card = document.createElement("div");
        card.className = "glossary-card";
        const h4 = document.createElement("h4");
        h4.textContent = item.term;
        const p = document.createElement("p");
        p.textContent = item.definition;
        card.appendChild(h4);
        card.appendChild(p);
        this.catalogGlossaryView.appendChild(card);
      }
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const audio = new AudioController();
    void audio.preload();
    let progress = { ...DEFAULT_SAVE, unlockedClasses: [], seenConcepts: [] };
    try {
      progress = await hydrateProgress();
    } catch {
    }
    const scene = new ObservatoryScene();
    const hud = new HudController({
      onStartShift: () => scene.startShift(),
      onTogglePause: () => scene.toggleUserPause(),
      onToggleMute: () => audio.toggleMute(),
      onModalOpenChange: (isOpen) => scene.setModalPaused(isOpen),
      onClickSound: () => audio.playClick()
    });
    scene.configure({
      hud,
      audio,
      progress,
      onSaveNeeded: (updated) => {
        void persistProgress(updated);
      }
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#060918",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        powerPreference: "high-performance"
      },
      scene: [scene]
    });
    game.canvas?.addEventListener("webglcontextlost", (ev) => {
      ev.preventDefault();
    });
    bindAutoSave(() => scene.getProgressSnapshot());
    const handle = {
      get state() {
        return scene.getRuntimeState();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
      },
      pause() {
        scene.toggleUserPause();
      },
      resume() {
        if (scene.getRuntimeState().paused) {
          scene.toggleUserPause();
        }
      },
      startShift() {
        scene.startShift();
      },
      sortSelectedInto(gateClass) {
        return scene.sortSelectedInto(gateClass);
      },
      dismissModal() {
        hud.dismissAnyModal();
      }
    };
    window.game = handle;
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVR0a3E4SS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvT2JzZXJ2YXRvcnlTY2VuZS50cyIsICIuLi9zcmMvZGF0YS9zcGVjdHJhbERhdGEudHMiLCAiLi4vc3JjL3N5c3RlbXMvc3BlY3RydW1SZW5kZXJlci50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL3N5c3RlbXMvYXVkaW9Db250cm9sbGVyLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL3N0b3JhZ2VDb250cm9sbGVyLnRzIiwgIi4uL3NyYy91aS9odWRDb250cm9sbGVyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IE9ic2VydmF0b3J5U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9PYnNlcnZhdG9yeVNjZW5lJztcbmltcG9ydCB7IEF1ZGlvQ29udHJvbGxlciB9IGZyb20gJy4vc3lzdGVtcy9hdWRpb0NvbnRyb2xsZXInO1xuaW1wb3J0IHtcbiAgREVGQVVMVF9TQVZFLFxuICBiaW5kQXV0b1NhdmUsXG4gIGh5ZHJhdGVQcm9ncmVzcyxcbiAgcGVyc2lzdFByb2dyZXNzLFxufSBmcm9tICcuL3N5c3RlbXMvc3RvcmFnZUNvbnRyb2xsZXInO1xuaW1wb3J0IHR5cGUgeyBHYW1lSGFuZGxlLCBTYXZlUHJvZ3Jlc3MsIFNwZWN0cmFsQ2xhc3NJZCB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vdWkvaHVkQ29udHJvbGxlcic7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3Igb2ZmbGluZSBDaGFrcmFQZXRjaCBmb250IGZhY2VzIHNvIGNhbnZhcyB0ZXh0IHJlbmRlcnMgY3Jpc3BseVxuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbGJhY2sgdG8gc3lzdGVtIHNhbnMtc2VyaWYgaWYgZm9udCByZWFkaW5lc3MgcmVqZWN0c1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGF1ZGlvID0gbmV3IEF1ZGlvQ29udHJvbGxlcigpO1xuICB2b2lkIGF1ZGlvLnByZWxvYWQoKTtcblxuICBsZXQgcHJvZ3Jlc3M6IFNhdmVQcm9ncmVzcyA9IHsgLi4uREVGQVVMVF9TQVZFLCB1bmxvY2tlZENsYXNzZXM6IFtdLCBzZWVuQ29uY2VwdHM6IFtdIH07XG4gIHRyeSB7XG4gICAgcHJvZ3Jlc3MgPSBhd2FpdCBoeWRyYXRlUHJvZ3Jlc3MoKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gVXNlIGRlZmF1bHQgc2F2ZVxuICB9XG5cbiAgY29uc3Qgc2NlbmUgPSBuZXcgT2JzZXJ2YXRvcnlTY2VuZSgpO1xuXG4gIGNvbnN0IGh1ZCA9IG5ldyBIdWRDb250cm9sbGVyKHtcbiAgICBvblN0YXJ0U2hpZnQ6ICgpID0+IHNjZW5lLnN0YXJ0U2hpZnQoKSxcbiAgICBvblRvZ2dsZVBhdXNlOiAoKSA9PiBzY2VuZS50b2dnbGVVc2VyUGF1c2UoKSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IGF1ZGlvLnRvZ2dsZU11dGUoKSxcbiAgICBvbk1vZGFsT3BlbkNoYW5nZTogKGlzT3BlbikgPT4gc2NlbmUuc2V0TW9kYWxQYXVzZWQoaXNPcGVuKSxcbiAgICBvbkNsaWNrU291bmQ6ICgpID0+IGF1ZGlvLnBsYXlDbGljaygpLFxuICB9KTtcblxuICBzY2VuZS5jb25maWd1cmUoe1xuICAgIGh1ZCxcbiAgICBhdWRpbyxcbiAgICBwcm9ncmVzcyxcbiAgICBvblNhdmVOZWVkZWQ6ICh1cGRhdGVkKSA9PiB7XG4gICAgICB2b2lkIHBlcnNpc3RQcm9ncmVzcyh1cGRhdGVkKTtcbiAgICB9LFxuICB9KTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDYwOTE4JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICAgIHBvd2VyUHJlZmVyZW5jZTogJ2hpZ2gtcGVyZm9ybWFuY2UnLFxuICAgIH0sXG4gICAgc2NlbmU6IFtzY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChldikgPT4ge1xuICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIGJpbmRBdXRvU2F2ZSgoKSA9PiBzY2VuZS5nZXRQcm9ncmVzc1NuYXBzaG90KCkpO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIGhhbmRsZSBmb3IgYXV0b21hdGVkIHRlc3RpbmcgJiB2ZXJpZmljYXRpb25cbiAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBzY2VuZS5nZXRSdW50aW1lU3RhdGUoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2NlbmUudG9nZ2xlVXNlclBhdXNlKCk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBpZiAoc2NlbmUuZ2V0UnVudGltZVN0YXRlKCkucGF1c2VkKSB7XG4gICAgICAgIHNjZW5lLnRvZ2dsZVVzZXJQYXVzZSgpO1xuICAgICAgfVxuICAgIH0sXG4gICAgc3RhcnRTaGlmdCgpIHtcbiAgICAgIHNjZW5lLnN0YXJ0U2hpZnQoKTtcbiAgICB9LFxuICAgIHNvcnRTZWxlY3RlZEludG8oZ2F0ZUNsYXNzOiBTcGVjdHJhbENsYXNzSWQpIHtcbiAgICAgIHJldHVybiBzY2VuZS5zb3J0U2VsZWN0ZWRJbnRvKGdhdGVDbGFzcyk7XG4gICAgfSxcbiAgICBkaXNtaXNzTW9kYWwoKSB7XG4gICAgICBodWQuZGlzbWlzc0FueU1vZGFsKCk7XG4gICAgfSxcbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQge1xuICBTUEVDVFJBTF9DTEFTU0VTLFxuICBTUEVDVFJBTF9PUkRFUixcbiAgZ2V0UmFua0ZvclNvcnRlZCxcbn0gZnJvbSAnLi4vZGF0YS9zcGVjdHJhbERhdGEnO1xuaW1wb3J0IHR5cGUgeyBBdWRpb0NvbnRyb2xsZXIgfSBmcm9tICcuLi9zeXN0ZW1zL2F1ZGlvQ29udHJvbGxlcic7XG5pbXBvcnQgeyBjcmVhdGVNaW5pQmFyY29kZUNhbnZhcyB9IGZyb20gJy4uL3N5c3RlbXMvc3BlY3RydW1SZW5kZXJlcic7XG5pbXBvcnQgdHlwZSB7XG4gIENvbmNlcHREaWFsb2dQYXlsb2FkLFxuICBHYW1lUnVudGltZVN0YXRlLFxuICBTYXZlUHJvZ3Jlc3MsXG4gIFNwZWN0cmFsQ2xhc3NJZCxcbiAgU3Rhckluc3RhbmNlRGF0YSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHR5cGUgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi4vdWkvaHVkQ29udHJvbGxlcic7XG5cbmludGVyZmFjZSBDb252ZXlvclN0YXJFbnRpdHkge1xuICBkYXRhOiBTdGFySW5zdGFuY2VEYXRhO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICByaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBiYXJjb2RlSW1nOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHRlbXBMYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIC8qKiBOb3JtYWxpemVkIHByb2dyZXNzIGFsb25nIHRoZSBjb252ZXlvciBbMC4uMV0gKi9cbiAgdDogbnVtYmVyO1xuICBkcmFnZ2luZzogYm9vbGVhbjtcbiAgc29ydEFuaW06IGJvb2xlYW47XG4gIHB1bHNlUGhhc2U6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEdhdGVFbnRpdHkge1xuICBpZDogU3BlY3RyYWxDbGFzc0lkO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHBhZEltZzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICByaW1HbG93OiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBsZXR0ZXJUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgdGVtcFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBoaXRab25lOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xufVxuXG5jb25zdCBDT01QQUNUX1RFTVBfSElOVDogUmVjb3JkPFNwZWN0cmFsQ2xhc3NJZCwgc3RyaW5nPiA9IHtcbiAgTzogJz4zMGsgSycsXG4gIEI6ICcxMFx1MjAxMzMwayBLJyxcbiAgQTogJzcuNVx1MjAxMzEwaycsXG4gIEY6ICc2XHUyMDEzNy41aycsXG4gIEc6ICc1LjJcdTIwMTM2aycsXG4gIEs6ICczLjdcdTIwMTM1LjJrJyxcbiAgTTogJzwzLjdrIEsnLFxufTtcblxuLyoqIEN1cmF0ZWQgb3BlbmluZyBzZXF1ZW5jZSBzbyBLLTEyIGxlYXJuZXJzIG1lZXQgY29udHJhc3RpbmcgY2xhc3NlcyBzdGVwIGJ5IHN0ZXAgKi9cbmNvbnN0IENVUkFURURfU0VRVUVOQ0U6IFNwZWN0cmFsQ2xhc3NJZFtdID0gW1xuICAnRycsIC8vIDEuIEZhbWlsaWFyIFN1bi1saWtlIGFuY2hvclxuICAnQScsIC8vIDIuIFBlYWsgSHlkcm9nZW4gQmFsbWVyIGxpbmVzXG4gICdNJywgLy8gMy4gQnJvYWQgVGl0YW5pdW0tT3hpZGUgYmFuZHNcbiAgJ08nLCAvLyA0LiBCbGF6aW5nIDMtbWlsbGlvbi15ZWFyIGJsdWUgc3VwZXJnaWFudFxuICAnSycsIC8vIDUuIExvbmctbGl2ZWQgMjBcdTIwMTM1MCBiaWxsaW9uLXllYXIgb3JhbmdlIGR3YXJmXG4gICdCJywgLy8gNi4gQmx1ZS13aGl0ZSBuZXV0cmFsIGhlbGl1bVxuICAnRicsIC8vIDcuIFllbGxvdy13aGl0ZSBpb25pemVkIGNhbGNpdW1cbl07XG5cbmV4cG9ydCBjbGFzcyBPYnNlcnZhdG9yeVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBodWQhOiBIdWRDb250cm9sbGVyO1xuICBwcml2YXRlIGF1ZGlvITogQXVkaW9Db250cm9sbGVyO1xuICBwcml2YXRlIHByb2dyZXNzITogU2F2ZVByb2dyZXNzO1xuICBwcml2YXRlIG9uU2F2ZU5lZWRlZCE6IChwOiBTYXZlUHJvZ3Jlc3MpID0+IHZvaWQ7XG5cbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHN0YXJmaWVsZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjb252ZXlvckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBiZWFtR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgYmdTdGFyczogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlcjsgcjogbnVtYmVyOyBwaGFzZTogbnVtYmVyOyBhbHBoYTogbnVtYmVyIH0+ID0gW107XG4gIHByaXZhdGUgZ2F0ZXM6IEdhdGVFbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIGFjdGl2ZVN0YXJzOiBDb252ZXlvclN0YXJFbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIHNlbGVjdGVkU3RhcjogQ29udmV5b3JTdGFyRW50aXR5IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ2dlZFN0YXI6IENvbnZleW9yU3RhckVudGl0eSB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgc2NyZWVuTW9kZTogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3ZlcicgPSAndGl0bGUnO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzb3J0ZWRDb3VudCA9IDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSB1c2VyUGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbW9kYWxQYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB0aXBQYXVzZVJlbWFpbmluZyA9IDA7XG5cbiAgcHJpdmF0ZSBzcGF3blRpbWVyID0gMDtcbiAgcHJpdmF0ZSBuZXh0VWlkID0gMTtcbiAgcHJpdmF0ZSBzcGF3bkluZGV4ID0gMDtcbiAgcHJpdmF0ZSBjaGV2cm9uT2Zmc2V0ID0gMDtcbiAgcHJpdmF0ZSBlbGFwc2VkVGltZSA9IDA7XG4gIHByaXZhdGUgdW5sb2NrZWRTZXQgPSBuZXcgU2V0PFNwZWN0cmFsQ2xhc3NJZD4oKTtcbiAgcHJpdmF0ZSBzZWVuQ29uY2VwdHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBsYXN0UmFua0xldmVsID0gMTtcblxuICAvLyBSZXNwb25zaXZlIGxheW91dCBib3VuZHNcbiAgcHJpdmF0ZSB0cmFja0xlZnQgPSA4MDtcbiAgcHJpdmF0ZSB0cmFja1JpZ2h0ID0gMTIwMDtcbiAgcHJpdmF0ZSB0cmFja1kgPSAyMzA7XG4gIHByaXZhdGUgdHJhY2tIZWlnaHQgPSAxMTI7XG4gIHByaXZhdGUgc3RhclNjYWxlID0gMC4zNDtcbiAgcHJpdmF0ZSBob3ZlcmVkR2F0ZUlkOiBTcGVjdHJhbENsYXNzSWQgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIGtleURvd25IYW5kbGVyPzogKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnT2JzZXJ2YXRvcnlTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgY29uZmlndXJlKGRlcHM6IHtcbiAgICBodWQ6IEh1ZENvbnRyb2xsZXI7XG4gICAgYXVkaW86IEF1ZGlvQ29udHJvbGxlcjtcbiAgICBwcm9ncmVzczogU2F2ZVByb2dyZXNzO1xuICAgIG9uU2F2ZU5lZWRlZDogKHA6IFNhdmVQcm9ncmVzcykgPT4gdm9pZDtcbiAgfSk6IHZvaWQge1xuICAgIHRoaXMuaHVkID0gZGVwcy5odWQ7XG4gICAgdGhpcy5hdWRpbyA9IGRlcHMuYXVkaW87XG4gICAgdGhpcy5wcm9ncmVzcyA9IGRlcHMucHJvZ3Jlc3M7XG4gICAgdGhpcy5vblNhdmVOZWVkZWQgPSBkZXBzLm9uU2F2ZU5lZWRlZDtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnb2JzZXJ2YXRvcnlfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL29ic2VydmF0b3J5X2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3BlY3RyYWxfZ2F0ZScsICdhc3NldHMvc3ByaXRlcy9zcGVjdHJhbF9nYXRlLnBuZycpO1xuICAgIGZvciAoY29uc3QgaWQgb2YgU1BFQ1RSQUxfT1JERVIpIHtcbiAgICAgIHRoaXMubG9hZC5pbWFnZShgc3Rhcl8ke2lkfWAsIGBhc3NldHMvc3ByaXRlcy9zdGFyXyR7aWR9LnBuZ2ApO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgc2luZ2xldG9uIHNjZW5lIHN0YXRlIGNsZWFubHlcbiAgICB0aGlzLmdhdGVzID0gW107XG4gICAgdGhpcy5hY3RpdmVTdGFycyA9IFtdO1xuICAgIHRoaXMuc2VsZWN0ZWRTdGFyID0gbnVsbDtcbiAgICB0aGlzLmRyYWdnZWRTdGFyID0gbnVsbDtcbiAgICB0aGlzLnNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc29ydGVkQ291bnQgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLnVzZXJQYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLm1vZGFsUGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy50aXBQYXVzZVJlbWFpbmluZyA9IDA7XG4gICAgdGhpcy5zcGF3blRpbWVyID0gMDtcbiAgICB0aGlzLnNwYXduSW5kZXggPSAwO1xuICAgIHRoaXMuaG92ZXJlZEdhdGVJZCA9IG51bGw7XG5cbiAgICB0aGlzLnVubG9ja2VkU2V0ID0gbmV3IFNldCh0aGlzLnByb2dyZXNzPy51bmxvY2tlZENsYXNzZXMgPz8gW10pO1xuICAgIHRoaXMuc2VlbkNvbmNlcHRzID0gbmV3IFNldCh0aGlzLnByb2dyZXNzPy5zZWVuQ29uY2VwdHMgPz8gW10pO1xuICAgIHRoaXMubGFzdFJhbmtMZXZlbCA9IGdldFJhbmtGb3JTb3J0ZWQodGhpcy5zb3J0ZWRDb3VudCkubGV2ZWw7XG5cbiAgICAvLyBHZW5lcmF0ZSBtaW5pIGJhcmNvZGUgdGV4dHVyZXMgb25jZSBnbG9iYWxseVxuICAgIGZvciAoY29uc3QgaWQgb2YgU1BFQ1RSQUxfT1JERVIpIHtcbiAgICAgIGNvbnN0IHRleEtleSA9IGBiYXJjb2RlX21pbmlfJHtpZH1gO1xuICAgICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cyh0ZXhLZXkpKSB7XG4gICAgICAgIGNvbnN0IGNhbnZhcyA9IGNyZWF0ZU1pbmlCYXJjb2RlQ2FudmFzKGlkKTtcbiAgICAgICAgdGhpcy50ZXh0dXJlcy5hZGRDYW52YXModGV4S2V5LCBjYW52YXMpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDEuIERlZXAtc3BhY2Ugb2JzZXJ2YXRvcnkgYmFja2Ryb3BcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnb2JzZXJ2YXRvcnlfYmcnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuXG4gICAgLy8gMi4gVHdpbmtsaW5nIGJhY2tncm91bmQgc3RhcmZpZWxkXG4gICAgdGhpcy5iZ1N0YXJzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2NDsgaSsrKSB7XG4gICAgICB0aGlzLmJnU3RhcnMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHI6IDAuOCArIE1hdGgucmFuZG9tKCkgKiAxLjcsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIGFscGhhOiAwLjI1ICsgTWF0aC5yYW5kb20oKSAqIDAuNTUsXG4gICAgICB9KTtcbiAgICB9XG4gICAgdGhpcy5zdGFyZmllbGRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEpO1xuXG4gICAgLy8gMy4gQ29udmV5b3IgdHJhY2sgJiBsaWdodC1iZWFtIGdyYXBoaWNzXG4gICAgdGhpcy5jb252ZXlvckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMyk7XG4gICAgdGhpcy5iZWFtR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNCk7XG5cbiAgICAvLyA0LiBDcmVhdGUgdGhlIDcgTy1CLUEtRi1HLUstTSBzcGVjdHJvbWV0ZXIgZ2F0ZXNcbiAgICB0aGlzLmNyZWF0ZUdhdGVzKCk7XG5cbiAgICAvLyA1LiBQb2ludGVyIGRyYWcgaGFuZGxpbmcgYWNyb3NzIHRoZSB3aG9sZSBjYW52YXNcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmRyYWdnZWRTdGFyIHx8ICF0aGlzLmRyYWdnZWRTdGFyLmRyYWdnaW5nKSByZXR1cm47XG4gICAgICB0aGlzLmRyYWdnZWRTdGFyLmNvbnRhaW5lci5zZXRQb3NpdGlvbihwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICB0aGlzLmhvdmVyZWRHYXRlSWQgPSB0aGlzLmZpbmROZWFyZXN0R2F0ZShwb2ludGVyLngsIHBvaW50ZXIueSk/LmlkID8/IG51bGw7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5kcmFnZ2VkU3RhciB8fCAhdGhpcy5kcmFnZ2VkU3Rhci5kcmFnZ2luZykgcmV0dXJuO1xuICAgICAgY29uc3Qgc3RhciA9IHRoaXMuZHJhZ2dlZFN0YXI7XG4gICAgICBzdGFyLmRyYWdnaW5nID0gZmFsc2U7XG4gICAgICB0aGlzLmRyYWdnZWRTdGFyID0gbnVsbDtcbiAgICAgIHRoaXMuaG92ZXJlZEdhdGVJZCA9IG51bGw7XG5cbiAgICAgIGNvbnN0IGdhdGUgPSB0aGlzLmZpbmROZWFyZXN0R2F0ZShwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICBpZiAoZ2F0ZSkge1xuICAgICAgICB0aGlzLmF0dGVtcHRTb3J0KHN0YXIsIGdhdGUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gU25hcCBzbW9vdGhseSBiYWNrIG9udG8gY29udmV5b3IgdHJhY2tcbiAgICAgICAgdGhpcy5zbmFwU3RhclRvVHJhY2soc3Rhcik7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyA2LiBLZXlib2FyZCBzaG9ydGN1dHMgZm9yIGRlc2t0b3AgYWNjZXNzaWJpbGl0eSAoTywgQiwgQSwgRiwgRywgSywgTSBvciAxLTcpXG4gICAgdGhpcy5rZXlEb3duSGFuZGxlciA9IChldjogS2V5Ym9hcmRFdmVudCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuTW9kZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBpZiAodGhpcy5odWQuaXNNb2RhbE9wZW4oKSkge1xuICAgICAgICBpZiAoZXYua2V5ID09PSAnRW50ZXInIHx8IGV2LmtleSA9PT0gJ0VzY2FwZScgfHwgZXYua2V5ID09PSAnICcpIHtcbiAgICAgICAgICB0aGlzLmh1ZC5kaXNtaXNzQW55TW9kYWwoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBrZXkgPSBldi5rZXkudG9VcHBlckNhc2UoKTtcbiAgICAgIGlmIChrZXkgPT09ICcgJykge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnRvZ2dsZVVzZXJQYXVzZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBsZXR0ZXJJZHggPSBTUEVDVFJBTF9PUkRFUi5pbmRleE9mKGtleSBhcyBTcGVjdHJhbENsYXNzSWQpO1xuICAgICAgaWYgKGxldHRlcklkeCA+PSAwKSB7XG4gICAgICAgIHRoaXMuc29ydFNlbGVjdGVkSW50byhTUEVDVFJBTF9PUkRFUltsZXR0ZXJJZHhdKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3QgbnVtSWR4ID0gTnVtYmVyKGtleSkgLSAxO1xuICAgICAgaWYgKG51bUlkeCA+PSAwICYmIG51bUlkeCA8IFNQRUNUUkFMX09SREVSLmxlbmd0aCkge1xuICAgICAgICB0aGlzLnNvcnRTZWxlY3RlZEludG8oU1BFQ1RSQUxfT1JERVJbbnVtSWR4XSk7XG4gICAgICB9XG4gICAgfTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHRoaXMua2V5RG93bkhhbmRsZXIpO1xuXG4gICAgLy8gNy4gSW5pdGlhbCBsYXlvdXQgKyByZXNpemUgc3Vic2NyaXB0aW9uXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKCkgPT4gdGhpcy5sYXlvdXRTY2VuZSgpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5sYXlvdXRTY2VuZSgpO1xuXG4gICAgLy8gQ2xlYW4gdXAgbGlzdGVuZXJzIG9uIHNjZW5lIHNodXRkb3duXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMua2V5RG93bkhhbmRsZXIpIHtcbiAgICAgICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB0aGlzLmtleURvd25IYW5kbGVyKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFNwYXduIGEgY291cGxlIG9mIGFtYmllbnQgcHJldmlldyBzdGFycyBkcmlmdGluZyBvbiB0aGUgdGl0bGUgc2NyZWVuXG4gICAgdGhpcy5zcGF3blN0YXIoJ08nLCAwLjI1KTtcbiAgICB0aGlzLnNwYXduU3RhcignRycsIDAuNTUpO1xuICAgIHRoaXMuc3Bhd25TdGFyKCdNJywgMC44Mik7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUdhdGVzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgaWQgb2YgU1BFQ1RSQUxfT1JERVIpIHtcbiAgICAgIGNvbnN0IHNwZWMgPSBTUEVDVFJBTF9DTEFTU0VTW2lkXTtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg2KTtcblxuICAgICAgY29uc3QgcmltR2xvdyA9IHRoaXMuYWRkLmNpcmNsZSgwLCAwLCA0NCwgc3BlYy5jb2xvck51bSwgMC4xNik7XG4gICAgICByaW1HbG93LnNldFN0cm9rZVN0eWxlKDMsIHNwZWMuY29sb3JOdW0sIDAuOTIpO1xuXG4gICAgICBjb25zdCBwYWRJbWcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc3BlY3RyYWxfZ2F0ZScpLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgIGNvbnN0IGxldHRlclRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAtMywgaWQsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMjhweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6IHNwZWMuY29sb3JIZXgsXG4gICAgICAgICAgc3Ryb2tlOiAnIzA0MDgxNycsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgICAgY29uc3QgdGVtcFRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCA0OCwgQ09NUEFDVF9URU1QX0hJTlRbaWRdLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2RjZWJmZicsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSg4LCAxNCwgMzQsIDAuODQpJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDUsIHk6IDIgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgIGNvbnN0IGhpdFpvbmUgPSB0aGlzLmFkZC56b25lKDAsIDAsIDk2LCAxMDgpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGhpdFpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW5Nb2RlICE9PSAncGxheWluZycgfHwgdGhpcy5odWQuaXNNb2RhbE9wZW4oKSkgcmV0dXJuO1xuICAgICAgICB0aGlzLnNvcnRTZWxlY3RlZEludG8oaWQpO1xuICAgICAgfSk7XG4gICAgICBoaXRab25lLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgdGhpcy5ob3ZlcmVkR2F0ZUlkID0gaWQ7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgICAgaGl0Wm9uZS5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuaG92ZXJlZEdhdGVJZCA9PT0gaWQpIHtcbiAgICAgICAgICB0aGlzLmhvdmVyZWRHYXRlSWQgPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgY29udGFpbmVyLmFkZChbcmltR2xvdywgcGFkSW1nLCBsZXR0ZXJUZXh0LCB0ZW1wVGV4dCwgaGl0Wm9uZV0pO1xuXG4gICAgICB0aGlzLmdhdGVzLnB1c2goe1xuICAgICAgICBpZCxcbiAgICAgICAgY29udGFpbmVyLFxuICAgICAgICBwYWRJbWcsXG4gICAgICAgIHJpbUdsb3csXG4gICAgICAgIGxldHRlclRleHQsXG4gICAgICAgIHRlbXBUZXh0LFxuICAgICAgICBoaXRab25lLFxuICAgICAgICB4OiAwLFxuICAgICAgICB5OiAwLFxuICAgICAgICByYWRpdXM6IDQ0LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRTY2VuZSgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICAvLyBDb3Zlci1zY2FsZSBkZWVwLXNwYWNlIGJhY2tkcm9wXG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyAyMDQ4LCBoIC8gMTAyNCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IHcgPCA2MjA7XG4gICAgY29uc3QgaXNTaG9ydCA9IGggPCA0ODA7XG5cbiAgICBjb25zdCB0b3BTYWZlID0gaXNTaG9ydCA/IDUyIDogaXNQb3J0cmFpdCA/IDEzMiA6IDY2O1xuICAgIGNvbnN0IGJvdHRvbVNhZmUgPSBpc1Nob3J0ID8gMTA0IDogaXNQb3J0cmFpdCA/IDI0OCA6IDEzODtcbiAgICBjb25zdCB1c2FibGVIID0gTWF0aC5tYXgoMTYwLCBoIC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuXG4gICAgLy8gQ29udmV5b3IgYmFuZCBzaXRzIGluIHRoZSB1cHBlciBwb3J0aW9uIG9mIHVzYWJsZSBzcGFjZVxuICAgIHRoaXMudHJhY2tMZWZ0ID0gTWF0aC5tYXgoMzYsIHcgKiAwLjA1KTtcbiAgICB0aGlzLnRyYWNrUmlnaHQgPSBNYXRoLm1pbih3IC0gMzYsIHcgKiAwLjk1KTtcbiAgICB0aGlzLnRyYWNrWSA9IHRvcFNhZmUgKyB1c2FibGVIICogKGlzUG9ydHJhaXQgPyAwLjE5IDogMC4zMSk7XG4gICAgdGhpcy50cmFja0hlaWdodCA9IE1hdGgubWF4KDcyLCBNYXRoLm1pbigxMjIsIHVzYWJsZUggKiAoaXNQb3J0cmFpdCA/IDAuMjUgOiAwLjM0KSkpO1xuICAgIHRoaXMuc3RhclNjYWxlID0gTWF0aC5tYXgoMC4yMiwgTWF0aC5taW4oMC4zOCwgKHRoaXMudHJhY2tIZWlnaHQgKiAwLjcyKSAvIDIxNikpO1xuXG4gICAgLy8gTGF5b3V0IHRoZSA3IE9CQUZHS00gZ2F0ZXMgaW4gdGhlIGxvd2VyIHBvcnRpb24gb2YgdXNhYmxlIHNwYWNlXG4gICAgaWYgKGlzUG9ydHJhaXQpIHtcbiAgICAgIC8vIDIgY2xlYW4gcm93czogNCBnYXRlcyBvbiB0b3AgKE8gQiBBIEYpLCAzIGdhdGVzIG9uIGJvdHRvbSAoRyBLIE0pXG4gICAgICBjb25zdCByb3cxWSA9IHRvcFNhZmUgKyB1c2FibGVIICogMC41NjtcbiAgICAgIGNvbnN0IHJvdzJZID0gdG9wU2FmZSArIHVzYWJsZUggKiAwLjg1O1xuICAgICAgY29uc3QgbWF4UmFkaXVzID0gTWF0aC5taW4oMzEsICh3IC0gMzYpIC8gOS44LCB1c2FibGVIICogMC4xMSk7XG5cbiAgICAgIGNvbnN0IHRvcFJvd0NvdW50ID0gNDtcbiAgICAgIGNvbnN0IGJvdFJvd0NvdW50ID0gMztcbiAgICAgIGNvbnN0IHBhZFggPSBNYXRoLm1heCgzOCwgbWF4UmFkaXVzICsgMTQpO1xuXG4gICAgICB0aGlzLmdhdGVzLmZvckVhY2goKGdhdGUsIGkpID0+IHtcbiAgICAgICAgY29uc3QgaXNUb3AgPSBpIDwgdG9wUm93Q291bnQ7XG4gICAgICAgIGNvbnN0IGlkeCA9IGlzVG9wID8gaSA6IGkgLSB0b3BSb3dDb3VudDtcbiAgICAgICAgY29uc3QgY291bnQgPSBpc1RvcCA/IHRvcFJvd0NvdW50IDogYm90Um93Q291bnQ7XG4gICAgICAgIGNvbnN0IHNwYW4gPSBNYXRoLm1heCgxMjAsIHcgLSBwYWRYICogMik7XG4gICAgICAgIGNvbnN0IGd4ID0gcGFkWCArIChpZHggLyAoY291bnQgLSAxKSkgKiBzcGFuO1xuICAgICAgICBjb25zdCBneSA9IGlzVG9wID8gcm93MVkgOiByb3cyWTtcbiAgICAgICAgdGhpcy5wb3NpdGlvbkdhdGUoZ2F0ZSwgZ3gsIGd5LCBtYXhSYWRpdXMpO1xuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFNpbmdsZSBzbGVlayBob3Jpem9udGFsIHJvdyBvZiA3IGdhdGVzXG4gICAgICBjb25zdCBnYXRlWSA9IHRvcFNhZmUgKyB1c2FibGVIICogMC43NjtcbiAgICAgIGNvbnN0IGF2YWlsVyA9IHcgLSA2NDtcbiAgICAgIGNvbnN0IG1heFJhZGl1cyA9IE1hdGgubWluKDQ2LCBhdmFpbFcgLyAxNi4yLCB1c2FibGVIICogMC4yKTtcbiAgICAgIGNvbnN0IHN0ZXBYID0gYXZhaWxXIC8gNztcbiAgICAgIGNvbnN0IHN0YXJ0WCA9IDMyICsgc3RlcFggKiAwLjU7XG5cbiAgICAgIHRoaXMuZ2F0ZXMuZm9yRWFjaCgoZ2F0ZSwgaSkgPT4ge1xuICAgICAgICB0aGlzLnBvc2l0aW9uR2F0ZShnYXRlLCBzdGFydFggKyBpICogc3RlcFgsIGdhdGVZLCBtYXhSYWRpdXMpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gUmVwb3NpdGlvbiBhY3RpdmUgc3RhcnMgYWxvbmcgdXBkYXRlZCB0cmFja1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLmFjdGl2ZVN0YXJzKSB7XG4gICAgICBpZiAoIXMuZHJhZ2dpbmcgJiYgIXMuc29ydEFuaW0pIHtcbiAgICAgICAgdGhpcy5zbmFwU3RhclRvVHJhY2socyk7XG4gICAgICB9XG4gICAgICBzLnNwcml0ZS5zZXRTY2FsZSh0aGlzLnN0YXJTY2FsZSk7XG4gICAgICBjb25zdCBtaW5pVyA9IE1hdGgubWF4KDU0LCBNYXRoLm1pbig4MiwgdGhpcy50cmFja0hlaWdodCAqIDAuNzQpKTtcbiAgICAgIHMuYmFyY29kZUltZy5zZXREaXNwbGF5U2l6ZShtaW5pVywgbWluaVcgKiAwLjIyKTtcbiAgICAgIHMuYmFyY29kZUltZy5zZXRZKHRoaXMudHJhY2tIZWlnaHQgKiAwLjM3KTtcbiAgICAgIHMudGVtcExhYmVsLnNldFkodGhpcy50cmFja0hlaWdodCAqIDAuNTUpO1xuICAgICAgcy5yaW5nLnNldFJhZGl1cyh0aGlzLnRyYWNrSGVpZ2h0ICogMC4zNCk7XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3Q29udmV5b3IoKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9zaXRpb25HYXRlKGdhdGU6IEdhdGVFbnRpdHksIHg6IG51bWJlciwgeTogbnVtYmVyLCByYWRpdXM6IG51bWJlcik6IHZvaWQge1xuICAgIGdhdGUueCA9IHg7XG4gICAgZ2F0ZS55ID0geTtcbiAgICBnYXRlLnJhZGl1cyA9IHJhZGl1cztcbiAgICBnYXRlLmNvbnRhaW5lci5zZXRQb3NpdGlvbih4LCB5KTtcbiAgICBnYXRlLnJpbUdsb3cuc2V0UmFkaXVzKHJhZGl1cyArIDQpO1xuICAgIGNvbnN0IHBhZFNjYWxlID0gKHJhZGl1cyAqIDIuMDgpIC8gMjQ2O1xuICAgIGdhdGUucGFkSW1nLnNldFNjYWxlKHBhZFNjYWxlKTtcbiAgICBnYXRlLmxldHRlclRleHQuc2V0Rm9udFNpemUoYCR7TWF0aC5yb3VuZChNYXRoLm1heCgxOCwgcmFkaXVzICogMC42NCkpfXB4YCk7XG4gICAgZ2F0ZS50ZW1wVGV4dC5zZXRZKHJhZGl1cyArIDE0KTtcbiAgICBnYXRlLnRlbXBUZXh0LnNldEZvbnRTaXplKGAke01hdGgucm91bmQoTWF0aC5tYXgoMTAsIE1hdGgubWluKDEzLCByYWRpdXMgKiAwLjI5KSkpfXB4YCk7XG4gICAgZ2F0ZS5oaXRab25lLnNldFNpemUoTWF0aC5tYXgoNTYsIHJhZGl1cyAqIDIuMyksIE1hdGgubWF4KDYwLCByYWRpdXMgKiAyLjUpKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydFNoaWZ0KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuXG4gICAgLy8gQ2xlYXIgdGl0bGUtc2NyZWVuIHByZXZpZXcgc3RhcnNcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5hY3RpdmVTdGFycykge1xuICAgICAgcy5jb250YWluZXIuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmFjdGl2ZVN0YXJzID0gW107XG4gICAgdGhpcy5zZWxlY3RlZFN0YXIgPSBudWxsO1xuICAgIHRoaXMuZHJhZ2dlZFN0YXIgPSBudWxsO1xuXG4gICAgdGhpcy5zY3JlZW5Nb2RlID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc29ydGVkQ291bnQgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLnVzZXJQYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLm1vZGFsUGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy50aXBQYXVzZVJlbWFpbmluZyA9IDA7XG4gICAgdGhpcy5zcGF3bkluZGV4ID0gMDtcbiAgICB0aGlzLnNwYXduVGltZXIgPSAwO1xuICAgIHRoaXMubGFzdFJhbmtMZXZlbCA9IDE7XG5cbiAgICB0aGlzLmh1ZC5zaG93R2FtZXBsYXlIdWQoKTtcbiAgICB0aGlzLmh1ZC5zZXRQYXVzZUxhYmVsKGZhbHNlKTtcbiAgICB0aGlzLmh1ZC5zZXRNdXRlTGFiZWwodGhpcy5hdWRpby5pc011dGVkKCkpO1xuICAgIHRoaXMuaHVkLnVwZGF0ZVN0YXRzKHRoaXMuc2NvcmUsIHRoaXMuc29ydGVkQ291bnQsIEFycmF5LmZyb20odGhpcy51bmxvY2tlZFNldCkpO1xuXG4gICAgLy8gU3Bhd24gdGhlIHZlcnkgZmlyc3QgdHV0b3JpYWwgc3RhciAoRy10eXBlIFN1bi1saWtlKSBuZWFyIHRoZSBsZWZ0LWNlbnRlclxuICAgIGNvbnN0IGZpcnN0ID0gdGhpcy5zcGF3blN0YXIoJ0cnLCAwLjIpO1xuICAgIHRoaXMuc2VsZWN0U3RhcihmaXJzdCwgZmFsc2UpO1xuXG4gICAgLy8gSW50ZXJhY3RpdmUgb25ib2FyZGluZyB0dXRvcmlhbCBvbiBmaXJzdCBzaGlmdFxuICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKHtcbiAgICAgIGlkOiAndHV0b3JpYWxfd2VsY29tZScsXG4gICAgICBiYWRnZTogJ0ludGVyYWN0aXZlIFR1dG9yaWFsIFx1MDBCNyBTdGVwIDEnLFxuICAgICAgdGl0bGU6ICdXZWxjb21lLCBTdGVsbGFyIFNwZWN0cm9zY29waXN0IScsXG4gICAgICBib2R5OlxuICAgICAgICAnRWFjaCBnbG93aW5nIHN0YXIgb24gdGhlIGNvbnZleW9yIGhhcyBhIHJhaW5ib3cgQWJzb3JwdGlvbiBCYXJjb2RlIGluIHRoZSBTcGVjdHJvbWV0ZXIgYmVsb3cuIERhcmsgbGluZXMgaW4gdGhlIHJhaW5ib3cgYWN0IGxpa2UgY2hlbWljYWwgZmluZ2VycHJpbnRzLCByZXZlYWxpbmcgdGhlIHN0YXJcdTIwMTlzIHRlbXBlcmF0dXJlIGFuZCBjbGFzcyBmcm9tIE8gKGhvdHRlc3QgYmx1ZSkgdG8gTSAoY29vbGVzdCByZWQpLicsXG4gICAgICBjYWxsb3V0OlxuICAgICAgICAnVHJ5IHNvcnRpbmcgeW91ciBmaXJzdCBzdGFyISBJdCBpcyBhIGdvbGRlbiB+NSw3ODAgSyBTdW4tbGlrZSBzdGFyLiBDbGljayB0aGUgRyBnYXRlIChvciBkcmFnIHRoZSBzdGFyIGludG8gRykgdG8gdW5sb2NrIGl0cyBHb2xkaWxvY2tzIGhhYml0YWJsZSB6b25lIScsXG4gICAgICBidXR0b25MYWJlbDogJ1N0YXJ0IENsYXNzaWZ5aW5nIScsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlVXNlclBhdXNlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMudXNlclBhdXNlZCA9ICF0aGlzLnVzZXJQYXVzZWQ7XG4gICAgdGhpcy5odWQuc2V0UGF1c2VMYWJlbCh0aGlzLnVzZXJQYXVzZWQpO1xuICB9XG5cbiAgcHVibGljIHNldE1vZGFsUGF1c2VkKHBhdXNlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubW9kYWxQYXVzZWQgPSBwYXVzZWQ7XG4gIH1cblxuICBwcml2YXRlIGlzQ29udmV5b3JQYXVzZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMudXNlclBhdXNlZCB8fCB0aGlzLm1vZGFsUGF1c2VkIHx8IHRoaXMudGlwUGF1c2VSZW1haW5pbmcgPiAwO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blN0YXIoZm9yY2VkQ2xhc3M/OiBTcGVjdHJhbENsYXNzSWQsIGluaXRpYWxUID0gMC4wMik6IENvbnZleW9yU3RhckVudGl0eSB7XG4gICAgbGV0IHNwZWN0cmFsQ2xhc3M6IFNwZWN0cmFsQ2xhc3NJZDtcbiAgICBpZiAoZm9yY2VkQ2xhc3MpIHtcbiAgICAgIHNwZWN0cmFsQ2xhc3MgPSBmb3JjZWRDbGFzcztcbiAgICB9IGVsc2UgaWYgKHRoaXMuc3Bhd25JbmRleCA8IENVUkFURURfU0VRVUVOQ0UubGVuZ3RoKSB7XG4gICAgICBzcGVjdHJhbENsYXNzID0gQ1VSQVRFRF9TRVFVRU5DRVt0aGlzLnNwYXduSW5kZXhdO1xuICAgIH0gZWxzZSB7XG4gICAgICBzcGVjdHJhbENsYXNzID0gU1BFQ1RSQUxfT1JERVJbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogU1BFQ1RSQUxfT1JERVIubGVuZ3RoKV07XG4gICAgfVxuICAgIHRoaXMuc3Bhd25JbmRleCsrO1xuXG4gICAgY29uc3Qgc3BlYyA9IFNQRUNUUkFMX0NMQVNTRVNbc3BlY3RyYWxDbGFzc107XG4gICAgY29uc3QgdGVtcEsgPSBNYXRoLnJvdW5kKFxuICAgICAgc3BlYy50ZW1wTWluSyArIE1hdGgucmFuZG9tKCkgKiAoc3BlYy50ZW1wTWF4SyAtIHNwZWMudGVtcE1pbkspLFxuICAgICk7XG4gICAgY29uc3QgbmFtZUJhc2UgPSBzcGVjLnNhbXBsZU5hbWVzW3RoaXMubmV4dFVpZCAlIHNwZWMuc2FtcGxlTmFtZXMubGVuZ3RoXTtcbiAgICBjb25zdCBkYXRhOiBTdGFySW5zdGFuY2VEYXRhID0ge1xuICAgICAgdWlkOiB0aGlzLm5leHRVaWQrKyxcbiAgICAgIHNwZWN0cmFsQ2xhc3MsXG4gICAgICBuYW1lOiBgJHtuYW1lQmFzZX1gLFxuICAgICAgdGVtcEssXG4gICAgICBsdW1pbm9zaXR5VGV4dDogc3BlYy5sdW1pbm9zaXR5TGFiZWwsXG4gICAgICBqaXR0ZXJTZWVkOiB0aGlzLm5leHRVaWQsXG4gICAgfTtcblxuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCB0aGlzLnRyYWNrWSkuc2V0RGVwdGgoMTApO1xuICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgdGhpcy50cmFja0hlaWdodCAqIDAuMzQsIHNwZWMuY29sb3JOdW0sIDAuMDgpO1xuICAgIHJpbmcuc2V0U3Ryb2tlU3R5bGUoMi41LCAweDVlZTdmZiwgMCk7XG5cbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCBzcGVjLnNwcml0ZUtleSkuc2V0U2NhbGUodGhpcy5zdGFyU2NhbGUpO1xuXG4gICAgY29uc3QgbWluaVcgPSBNYXRoLm1heCg1NCwgTWF0aC5taW4oODIsIHRoaXMudHJhY2tIZWlnaHQgKiAwLjc0KSk7XG4gICAgY29uc3QgYmFyY29kZUltZyA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgdGhpcy50cmFja0hlaWdodCAqIDAuMzcsIGBiYXJjb2RlX21pbmlfJHtzcGVjdHJhbENsYXNzfWApXG4gICAgICAuc2V0RGlzcGxheVNpemUobWluaVcsIG1pbmlXICogMC4yMik7XG5cbiAgICBjb25zdCB0ZW1wTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgdGhpcy50cmFja0hlaWdodCAqIDAuNTUsIGAke3RlbXBLLnRvTG9jYWxlU3RyaW5nKCl9IEtgLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNlZWY1ZmYnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDYsIDEwLCAyNiwgMC44NSknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDUsIHk6IDEgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIGNvbnRhaW5lci5hZGQoW3JpbmcsIHNwcml0ZSwgYmFyY29kZUltZywgdGVtcExhYmVsXSk7XG5cbiAgICBjb25zdCBoaXRSYWRpdXMgPSBNYXRoLm1heCgzNiwgdGhpcy50cmFja0hlaWdodCAqIDAuNDIpO1xuICAgIGNvbnRhaW5lci5zZXRTaXplKGhpdFJhZGl1cyAqIDIsIGhpdFJhZGl1cyAqIDIpO1xuICAgIGNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICBjb25zdCBlbnRpdHk6IENvbnZleW9yU3RhckVudGl0eSA9IHtcbiAgICAgIGRhdGEsXG4gICAgICBjb250YWluZXIsXG4gICAgICBzcHJpdGUsXG4gICAgICByaW5nLFxuICAgICAgYmFyY29kZUltZyxcbiAgICAgIHRlbXBMYWJlbCxcbiAgICAgIHQ6IGluaXRpYWxULFxuICAgICAgZHJhZ2dpbmc6IGZhbHNlLFxuICAgICAgc29ydEFuaW06IGZhbHNlLFxuICAgICAgcHVsc2VQaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgIH07XG5cbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuTW9kZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaHVkLmlzTW9kYWxPcGVuKCkgfHwgZW50aXR5LnNvcnRBbmltKSByZXR1cm47XG4gICAgICB0aGlzLnNlbGVjdFN0YXIoZW50aXR5LCB0cnVlKTtcbiAgICAgIGVudGl0eS5kcmFnZ2luZyA9IHRydWU7XG4gICAgICB0aGlzLmRyYWdnZWRTdGFyID0gZW50aXR5O1xuICAgICAgY29udGFpbmVyLnNldERlcHRoKDE2KTtcbiAgICB9KTtcblxuICAgIHRoaXMuc25hcFN0YXJUb1RyYWNrKGVudGl0eSk7XG4gICAgdGhpcy5hY3RpdmVTdGFycy5wdXNoKGVudGl0eSk7XG5cbiAgICAvLyBUcmlnZ2VyIEstMTIgY29uY2VwdCBwb3B1cHMgdGhlIGZpcnN0IHRpbWUga2V5IHNwZWN0cmFsIGNsYXNzZXMgYXBwZWFyXG4gICAgaWYgKHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLm1heWJlVHJpZ2dlckNsYXNzSW50cm8oc3BlY3RyYWxDbGFzcyk7XG4gICAgfVxuXG4gICAgcmV0dXJuIGVudGl0eTtcbiAgfVxuXG4gIHByaXZhdGUgbWF5YmVUcmlnZ2VyQ2xhc3NJbnRybyhpZDogU3BlY3RyYWxDbGFzc0lkKTogdm9pZCB7XG4gICAgY29uc3Qgc3BlYyA9IFNQRUNUUkFMX0NMQVNTRVNbaWRdO1xuICAgIGNvbnN0IGludHJvTWFwOiBQYXJ0aWFsPFJlY29yZDxTcGVjdHJhbENsYXNzSWQsIENvbmNlcHREaWFsb2dQYXlsb2FkPj4gPSB7XG4gICAgICBBOiB7XG4gICAgICAgIGlkOiAnaW50cm9fQV9iYWxtZXInLFxuICAgICAgICBiYWRnZTogJ05ldyBTcGVjdHJhbCBDbHVlIFx1MDBCNyBIeWRyb2dlbiBCYWxtZXIgUGVhaycsXG4gICAgICAgIHRpdGxlOiAnU3BvdCB0aGUgNCBCb2xkIEh5ZHJvZ2VuIEJhbG1lciBMaW5lcyEnLFxuICAgICAgICBib2R5OiBzcGVjLnBsYWluRXhwbGFuYXRpb24sXG4gICAgICAgIGNhbGxvdXQ6IHNwZWMucmVhbFdvcmxkRmFjdCxcbiAgICAgIH0sXG4gICAgICBNOiB7XG4gICAgICAgIGlkOiAnaW50cm9fTV90aW8nLFxuICAgICAgICBiYWRnZTogJ05ldyBTcGVjdHJhbCBDbHVlIFx1MDBCNyBNb2xlY3VsYXIgQmFuZHMnLFxuICAgICAgICB0aXRsZTogJ1JlZCBEd2FyZnMgJiBUaXRhbml1bS1PeGlkZSAoVGlPKSBCYW5kcycsXG4gICAgICAgIGJvZHk6IHNwZWMucGxhaW5FeHBsYW5hdGlvbixcbiAgICAgICAgY2FsbG91dDogc3BlYy5yZWFsV29ybGRGYWN0LFxuICAgICAgfSxcbiAgICAgIE86IHtcbiAgICAgICAgaWQ6ICdpbnRyb19PX3N1cGVyZ2lhbnQnLFxuICAgICAgICBiYWRnZTogJ0V4dHJlbWUgU3RhciBcdTAwQjcgMy1NaWxsaW9uLVllYXIgTGlmZXNwYW4nLFxuICAgICAgICB0aXRsZTogJ0JsYXppbmcgQmx1ZSBPLVR5cGUgU3VwZXJnaWFudHMnLFxuICAgICAgICBib2R5OiBzcGVjLnBsYWluRXhwbGFuYXRpb24sXG4gICAgICAgIGNhbGxvdXQ6IHNwZWMucmVhbFdvcmxkRmFjdCxcbiAgICAgIH0sXG4gICAgICBLOiB7XG4gICAgICAgIGlkOiAnaW50cm9fS19kd2FyZicsXG4gICAgICAgIGJhZGdlOiAnTG9uZy1MaXZlZCBHb2xkaWxvY2tzIFN0YXInLFxuICAgICAgICB0aXRsZTogJ0stVHlwZSBPcmFuZ2UgRHdhcmZzICgyMFx1MjAxMzUwIEJpbGxpb24gWWVhcnMpJyxcbiAgICAgICAgYm9keTogc3BlYy5wbGFpbkV4cGxhbmF0aW9uLFxuICAgICAgICBjYWxsb3V0OiBzcGVjLnJlYWxXb3JsZEZhY3QsXG4gICAgICB9LFxuICAgICAgQjoge1xuICAgICAgICBpZDogJ2ludHJvX0JfaGVsaXVtJyxcbiAgICAgICAgYmFkZ2U6ICdIb3QgQmx1ZS1XaGl0ZSBCZWFjb24nLFxuICAgICAgICB0aXRsZTogJ0ItVHlwZSBTdGFycyAmIE5ldXRyYWwgSGVsaXVtJyxcbiAgICAgICAgYm9keTogc3BlYy5wbGFpbkV4cGxhbmF0aW9uLFxuICAgICAgICBjYWxsb3V0OiBzcGVjLnJlYWxXb3JsZEZhY3QsXG4gICAgICB9LFxuICAgICAgRjoge1xuICAgICAgICBpZDogJ2ludHJvX0ZfY2FsY2l1bScsXG4gICAgICAgIGJhZGdlOiAnQ29tcGxldGluZyBPQkFGR0tNJyxcbiAgICAgICAgdGl0bGU6ICdGLVR5cGUgWWVsbG93LVdoaXRlIFN0YXJzJyxcbiAgICAgICAgYm9keTogc3BlYy5wbGFpbkV4cGxhbmF0aW9uLFxuICAgICAgICBjYWxsb3V0OiBzcGVjLnJlYWxXb3JsZEZhY3QsXG4gICAgICB9LFxuICAgIH07XG4gICAgY29uc3QgcGF5bG9hZCA9IGludHJvTWFwW2lkXTtcbiAgICBpZiAocGF5bG9hZCkge1xuICAgICAgdGhpcy50cmlnZ2VyQ29uY2VwdE9uY2UocGF5bG9hZCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQ29uY2VwdE9uY2UocGF5bG9hZDogQ29uY2VwdERpYWxvZ1BheWxvYWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zZWVuQ29uY2VwdHMuaGFzKHBheWxvYWQuaWQpKSByZXR1cm47XG4gICAgdGhpcy5zZWVuQ29uY2VwdHMuYWRkKHBheWxvYWQuaWQpO1xuICAgIHRoaXMuc3luY1Byb2dyZXNzKCk7XG4gICAgdGhpcy5odWQuZW5xdWV1ZUNvbmNlcHQocGF5bG9hZCk7XG4gIH1cblxuICBwcml2YXRlIHNuYXBTdGFyVG9UcmFjayhzdGFyOiBDb252ZXlvclN0YXJFbnRpdHkpOiB2b2lkIHtcbiAgICBjb25zdCB4ID0gdGhpcy50cmFja0xlZnQgKyBzdGFyLnQgKiAodGhpcy50cmFja1JpZ2h0IC0gdGhpcy50cmFja0xlZnQpO1xuICAgIHN0YXIuY29udGFpbmVyLnNldFBvc2l0aW9uKHgsIHRoaXMudHJhY2tZKTtcbiAgICBzdGFyLmNvbnRhaW5lci5zZXREZXB0aChzdGFyID09PSB0aGlzLnNlbGVjdGVkU3RhciA/IDEyIDogMTApO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWxlY3RTdGFyKHN0YXI6IENvbnZleW9yU3RhckVudGl0eSB8IG51bGwsIHBsYXlBdWRpbzogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNlbGVjdGVkU3RhciAmJiB0aGlzLnNlbGVjdGVkU3RhciAhPT0gc3Rhcikge1xuICAgICAgdGhpcy5zZWxlY3RlZFN0YXIucmluZy5zZXRTdHJva2VTdHlsZSgyLjUsIDB4NWVlN2ZmLCAwKTtcbiAgICAgIHRoaXMuc2VsZWN0ZWRTdGFyLmNvbnRhaW5lci5zZXREZXB0aCgxMCk7XG4gICAgfVxuICAgIHRoaXMuc2VsZWN0ZWRTdGFyID0gc3RhcjtcbiAgICBpZiAoc3Rhcikge1xuICAgICAgc3Rhci5yaW5nLnNldFN0cm9rZVN0eWxlKDMsIDB4NWVlN2ZmLCAwLjk1KTtcbiAgICAgIHN0YXIuY29udGFpbmVyLnNldERlcHRoKDEyKTtcbiAgICAgIHRoaXMuaHVkLnVwZGF0ZUluc3BlY3RvcihzdGFyLmRhdGEpO1xuICAgICAgaWYgKHBsYXlBdWRpbykge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTY2FuKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaHVkLnVwZGF0ZUluc3BlY3RvcihudWxsKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGZpbmROZWFyZXN0R2F0ZSh4OiBudW1iZXIsIHk6IG51bWJlcik6IEdhdGVFbnRpdHkgfCBudWxsIHtcbiAgICBsZXQgYmVzdDogR2F0ZUVudGl0eSB8IG51bGwgPSBudWxsO1xuICAgIGxldCBiZXN0RGlzdCA9IEluZmluaXR5O1xuICAgIGZvciAoY29uc3QgZ2F0ZSBvZiB0aGlzLmdhdGVzKSB7XG4gICAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih4LCB5LCBnYXRlLngsIGdhdGUueSk7XG4gICAgICBpZiAoZGlzdCA8PSBnYXRlLnJhZGl1cyAqIDEuNTUgJiYgZGlzdCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3QgPSBnYXRlO1xuICAgICAgICBiZXN0RGlzdCA9IGRpc3Q7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgcHVibGljIHNvcnRTZWxlY3RlZEludG8oZ2F0ZUNsYXNzOiBTcGVjdHJhbENsYXNzSWQpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW5Nb2RlICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBzdGFyID0gdGhpcy5zZWxlY3RlZFN0YXIgPz8gdGhpcy5hY3RpdmVTdGFycy5maW5kKChzKSA9PiAhcy5zb3J0QW5pbSkgPz8gbnVsbDtcbiAgICBpZiAoIXN0YXIpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBnYXRlID0gdGhpcy5nYXRlcy5maW5kKChnKSA9PiBnLmlkID09PSBnYXRlQ2xhc3MpO1xuICAgIGlmICghZ2F0ZSkgcmV0dXJuIGZhbHNlO1xuICAgIHJldHVybiB0aGlzLmF0dGVtcHRTb3J0KHN0YXIsIGdhdGUpO1xuICB9XG5cbiAgcHJpdmF0ZSBhdHRlbXB0U29ydChzdGFyOiBDb252ZXlvclN0YXJFbnRpdHksIGdhdGU6IEdhdGVFbnRpdHkpOiBib29sZWFuIHtcbiAgICBpZiAoc3Rhci5zb3J0QW5pbSkgcmV0dXJuIGZhbHNlO1xuXG4gICAgaWYgKHN0YXIuZGF0YS5zcGVjdHJhbENsYXNzID09PSBnYXRlLmlkKSB7XG4gICAgICB0aGlzLmhhbmRsZUNvcnJlY3RTb3J0KHN0YXIsIGdhdGUpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaGFuZGxlTWlzcGxhY2VkU29ydChzdGFyLCBnYXRlKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUNvcnJlY3RTb3J0KHN0YXI6IENvbnZleW9yU3RhckVudGl0eSwgZ2F0ZTogR2F0ZUVudGl0eSk6IHZvaWQge1xuICAgIHN0YXIuc29ydEFuaW0gPSB0cnVlO1xuICAgIHN0YXIuZHJhZ2dpbmcgPSBmYWxzZTtcbiAgICBpZiAodGhpcy5zZWxlY3RlZFN0YXIgPT09IHN0YXIpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRTdGFyID0gbnVsbDtcbiAgICB9XG5cbiAgICBjb25zdCBzcGVjID0gU1BFQ1RSQUxfQ0xBU1NFU1tnYXRlLmlkXTtcbiAgICBjb25zdCBpc05ld0NsYXNzID0gIXRoaXMudW5sb2NrZWRTZXQuaGFzKGdhdGUuaWQpO1xuICAgIHRoaXMudW5sb2NrZWRTZXQuYWRkKGdhdGUuaWQpO1xuXG4gICAgdGhpcy5zb3J0ZWRDb3VudCsrO1xuICAgIHRoaXMuc3RyZWFrKys7XG4gICAgY29uc3QgcmFuayA9IGdldFJhbmtGb3JTb3J0ZWQodGhpcy5zb3J0ZWRDb3VudCk7XG4gICAgY29uc3QgcmFua0JvbnVzID0gcmFuay5sZXZlbCA+PSA0ID8gNTAgOiAwO1xuICAgIGNvbnN0IHBvaW50cyA9IDEwMCArIE1hdGgubWluKDEwMCwgKHRoaXMuc3RyZWFrIC0gMSkgKiAyMCkgKyByYW5rQm9udXM7XG4gICAgdGhpcy5zY29yZSArPSBwb2ludHM7XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXlDb3JyZWN0KCk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxNSk7XG5cbiAgICAvLyBSYWRpYW50IGxpZ2h0LXB1bHNlIGVmZmVjdCBmcm9tIHN0YXIgdG8gZ2F0ZVxuICAgIHRoaXMuc3Bhd25Tb3J0TGlnaHRQdWxzZShzdGFyLmNvbnRhaW5lci54LCBzdGFyLmNvbnRhaW5lci55LCBnYXRlLngsIGdhdGUueSwgc3BlYy5jb2xvck51bSk7XG5cbiAgICAvLyBBbmltYXRlIHN0YXIgZ2xpZGluZyBzbW9vdGhseSBpbnRvIHRoZSBzcGVjdHJvbWV0ZXIgZ2F0ZVxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBzdGFyLmNvbnRhaW5lcixcbiAgICAgIHg6IGdhdGUueCxcbiAgICAgIHk6IGdhdGUueSxcbiAgICAgIHNjYWxlWDogMC4yLFxuICAgICAgc2NhbGVZOiAwLjIsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiAzMjAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZUluJyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgY29uc3QgaWR4ID0gdGhpcy5hY3RpdmVTdGFycy5pbmRleE9mKHN0YXIpO1xuICAgICAgICBpZiAoaWR4ID49IDApIHRoaXMuYWN0aXZlU3RhcnMuc3BsaWNlKGlkeCwgMSk7XG4gICAgICAgIHN0YXIuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5lbnN1cmVTZWxlY3RlZFN0YXIoKTtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICAvLyBHYXRlIGx1bWlub3VzIHB1bHNlXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGdhdGUuY29udGFpbmVyLFxuICAgICAgc2NhbGVYOiAxLjE1LFxuICAgICAgc2NhbGVZOiAxLjE1LFxuICAgICAgZHVyYXRpb246IDE2MCxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICBlYXNlOiAnU2luZS5lYXNlT3V0JyxcbiAgICB9KTtcblxuICAgIHRoaXMuaHVkLnVwZGF0ZVN0YXRzKHRoaXMuc2NvcmUsIHRoaXMuc29ydGVkQ291bnQsIEFycmF5LmZyb20odGhpcy51bmxvY2tlZFNldCkpO1xuICAgIHRoaXMuaHVkLnNob3dEaXNjb3ZlcnlUb2FzdChnYXRlLmlkLCBzdGFyLmRhdGEubmFtZSwgaXNOZXdDbGFzcyk7XG5cbiAgICAvLyBDaGVjayBmb3IgR29sZGlsb2NrcyBjb25jZXB0IGV4cGxhbmF0aW9uIGFmdGVyIGZpcnN0IHN1Y2Nlc3NmdWwgc29ydFxuICAgIGlmICh0aGlzLnNvcnRlZENvdW50ID09PSAxKSB7XG4gICAgICB0aGlzLnRyaWdnZXJDb25jZXB0T25jZSh7XG4gICAgICAgIGlkOiAnY29uY2VwdF9nb2xkaWxvY2tzJyxcbiAgICAgICAgYmFkZ2U6ICdEaXNjb3ZlcnkgVW5sb2NrZWQgXHUwMEI3IEhhYml0YWJsZSBab25lJyxcbiAgICAgICAgdGl0bGU6ICdXaGF0IElzIHRoZSBHb2xkaWxvY2tzIFpvbmU/JyxcbiAgICAgICAgYm9keTpcbiAgICAgICAgICAnRXZlcnkgdGltZSB5b3UgY2xhc3NpZnkgYSBzdGFyLCBvdXIgb2JzZXJ2YXRvcnkgY2FsY3VsYXRlcyBpdHMgR29sZGlsb2NrcyAoSGFiaXRhYmxlKSBab25lXHUyMDE0dGhlIG9yYml0YWwgcmluZyB3aGVyZSBhIHBsYW5ldCBpcyBuZWl0aGVyIHRvbyBob3Qgbm9yIHRvbyBjb2xkIGZvciBsaXF1aWQgd2F0ZXIhJyxcbiAgICAgICAgY2FsbG91dDpcbiAgICAgICAgICAnSG90IGJsdWUgc3RhcnMgcHVzaCB0aGVpciBHb2xkaWxvY2tzIHpvbmUgaHVuZHJlZHMgb2YgQVUgYXdheSwgd2hpbGUgY29vbCByZWQgTS1kd2FyZnMgcHVsbCBpdCBpbiBzdXBlciBjbG9zZSAoMC4wNFx1MjAxMzAuMTggQVUpLiBDaGVjayB0aGUgU3RhciBDYXRhbG9nIGFueXRpbWUgdG8gaW5zcGVjdCB5b3VyIHVubG9ja2VkIGV4b3BsYW5ldHMhJyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGZvciBTcGVjdHJvc2NvcGlzdCBSYW5rIC8gVG9vbCB1bmxvY2shXG4gICAgaWYgKHJhbmsubGV2ZWwgPiB0aGlzLmxhc3RSYW5rTGV2ZWwpIHtcbiAgICAgIHRoaXMubGFzdFJhbmtMZXZlbCA9IHJhbmsubGV2ZWw7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVbmxvY2soKTtcbiAgICAgIHRoaXMudHJpZ2dlckNvbmNlcHRPbmNlKHtcbiAgICAgICAgaWQ6IGByYW5rX3VubG9ja18ke3JhbmsubGV2ZWx9YCxcbiAgICAgICAgYmFkZ2U6IGBQcm9tb3Rpb24gXHUwMEI3IFJhbmsgJHtyYW5rLmxldmVsfWAsXG4gICAgICAgIHRpdGxlOiBgUmFuayBVcDogJHtyYW5rLnRpdGxlfSFgLFxuICAgICAgICBib2R5OiBgWW91IHVubG9ja2VkIGEgcmVhbCBvYnNlcnZhdG9yeSB0b29sOiAke3JhbmsudG9vbE5hbWV9LmAsXG4gICAgICAgIGNhbGxvdXQ6IHJhbmsudG9vbERlc2NyaXB0aW9uLFxuICAgICAgICBidXR0b25MYWJlbDogJ0F3ZXNvbWUhJyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuc3luY1Byb2dyZXNzKCk7XG5cbiAgICAvLyBFbnN1cmUgdGhlcmUgaXMgYWx3YXlzIGEgc3RhciByZWFkeSB0byBpbnNwZWN0XG4gICAgaWYgKHRoaXMuYWN0aXZlU3RhcnMuZmlsdGVyKChzKSA9PiAhcy5zb3J0QW5pbSkubGVuZ3RoID09PSAwKSB7XG4gICAgICBjb25zdCBuZXh0U3RhciA9IHRoaXMuc3Bhd25TdGFyKHVuZGVmaW5lZCwgMC4wOCk7XG4gICAgICB0aGlzLnNlbGVjdFN0YXIobmV4dFN0YXIsIGZhbHNlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZU1pc3BsYWNlZFNvcnQoc3RhcjogQ29udmV5b3JTdGFyRW50aXR5LCBnYXRlOiBHYXRlRW50aXR5KTogdm9pZCB7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMudGlwUGF1c2VSZW1haW5pbmcgPSAyLjA7IC8vIEJyaWVmLCBnZW50bGUgcGF1c2Ugd2l0aG91dCBoYXJzaCBwZW5hbHRpZXNcbiAgICB0aGlzLmF1ZGlvLnBsYXlUaXAoKTtcblxuICAgIC8vIFNuYXAgc3RhciBnZW50bHkgYmFjayB0byBjb252ZXlvciBhbmQgZ2l2ZSBhIHdhcm0gYW1iZXIgcHVsc2VcbiAgICB0aGlzLnNuYXBTdGFyVG9UcmFjayhzdGFyKTtcbiAgICB0aGlzLnNlbGVjdFN0YXIoc3RhciwgZmFsc2UpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGdhdGUuY29udGFpbmVyLFxuICAgICAgeDogZ2F0ZS54ICsgNSxcbiAgICAgIGR1cmF0aW9uOiA2MCxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICByZXBlYXQ6IDIsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiBnYXRlLmNvbnRhaW5lci5zZXRYKGdhdGUueCksXG4gICAgfSk7XG5cbiAgICBjb25zdCBhbWJlclJpbmcgPSB0aGlzLmFkZFxuICAgICAgLmNpcmNsZShzdGFyLmNvbnRhaW5lci54LCBzdGFyLmNvbnRhaW5lci55LCB0aGlzLnRyYWNrSGVpZ2h0ICogMC4zNiwgMHhmZmIzNDcsIDAuMilcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgzLCAweGZmYjM0NywgMC45NSlcbiAgICAgIC5zZXREZXB0aCgxNSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGFtYmVyUmluZyxcbiAgICAgIHNjYWxlWDogMS41LFxuICAgICAgc2NhbGVZOiAxLjUsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiA1NTAsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiBhbWJlclJpbmcuZGVzdHJveSgpLFxuICAgIH0pO1xuXG4gICAgdGhpcy5odWQuc2hvd0NvYWNoaW5nVGlwKHN0YXIuZGF0YSwgZ2F0ZS5pZCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU29ydExpZ2h0UHVsc2UoXG4gICAgc3g6IG51bWJlcixcbiAgICBzeTogbnVtYmVyLFxuICAgIGd4OiBudW1iZXIsXG4gICAgZ3k6IG51bWJlcixcbiAgICBjb2xvck51bTogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICAvLyBFeHBhbmRpbmcgc2hvY2t3YXZlIHJpbmcgYXQgZ2F0ZVxuICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZC5jaXJjbGUoZ3gsIGd5LCAyNCwgY29sb3JOdW0sIDAuMjgpLnNldFN0cm9rZVN0eWxlKDQsIDB4ZmZmZmZmLCAwLjk1KS5zZXREZXB0aCgxNSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHJpbmcsXG4gICAgICBzY2FsZVg6IDMuMSxcbiAgICAgIHNjYWxlWTogMy4xLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogNTIwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gcmluZy5kZXN0cm95KCksXG4gICAgfSk7XG5cbiAgICAvLyBSYWRpYW50IGxpZ2h0IHNwYXJrbGVzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMjsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChpIC8gMTIpICogTWF0aC5QSSAqIDIgKyBNYXRoLnJhbmRvbSgpICogMC4zO1xuICAgICAgY29uc3QgZGlzdCA9IDM2ICsgTWF0aC5yYW5kb20oKSAqIDQ4O1xuICAgICAgY29uc3QgZG90ID0gdGhpcy5hZGQuY2lyY2xlKGd4LCBneSwgMyArIE1hdGgucmFuZG9tKCkgKiAzLCBjb2xvck51bSwgMC45NSkuc2V0RGVwdGgoMTUpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogZG90LFxuICAgICAgICB4OiBneCArIE1hdGguY29zKGFuZ2xlKSAqIGRpc3QsXG4gICAgICAgIHk6IGd5ICsgTWF0aC5zaW4oYW5nbGUpICogZGlzdCxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIHNjYWxlWDogMC4yLFxuICAgICAgICBzY2FsZVk6IDAuMixcbiAgICAgICAgZHVyYXRpb246IDQyMCArIE1hdGgucmFuZG9tKCkgKiAyMDAsXG4gICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBkb3QuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gQnJpZWYgZ2xvd2luZyB0cmFuc2ZlciBiZWFtXG4gICAgY29uc3QgYmVhbSA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTQpO1xuICAgIGJlYW0ubGluZVN0eWxlKDUsIGNvbG9yTnVtLCAwLjg1KTtcbiAgICBiZWFtLmxpbmVCZXR3ZWVuKHN4LCBzeSwgZ3gsIGd5KTtcbiAgICBiZWFtLmxpbmVTdHlsZSgyLCAweGZmZmZmZiwgMC45KTtcbiAgICBiZWFtLmxpbmVCZXR3ZWVuKHN4LCBzeSwgZ3gsIGd5KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogYmVhbSxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDM0MCxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IGJlYW0uZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBlbnN1cmVTZWxlY3RlZFN0YXIoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRTdGFyICYmICF0aGlzLnNlbGVjdGVkU3Rhci5zb3J0QW5pbSAmJiB0aGlzLmFjdGl2ZVN0YXJzLmluY2x1ZGVzKHRoaXMuc2VsZWN0ZWRTdGFyKSkge1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICAvLyBBdXRvLXNlbGVjdCB0aGUgc3RhciBmdXJ0aGVzdCBhbG9uZyB0aGUgY29udmV5b3IgKGxlYWQgc3RhcilcbiAgICBjb25zdCBjYW5kaWRhdGVzID0gdGhpcy5hY3RpdmVTdGFycy5maWx0ZXIoKHMpID0+ICFzLnNvcnRBbmltKTtcbiAgICBpZiAoY2FuZGlkYXRlcy5sZW5ndGggPT09IDApIHtcbiAgICAgIHRoaXMuc2VsZWN0U3RhcihudWxsLCBmYWxzZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNhbmRpZGF0ZXMuc29ydCgoYSwgYikgPT4gYi50IC0gYS50KTtcbiAgICB0aGlzLnNlbGVjdFN0YXIoY2FuZGlkYXRlc1swXSwgZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jUHJvZ3Jlc3MoKTogdm9pZCB7XG4gICAgdGhpcy5wcm9ncmVzcyA9IHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KHRoaXMucHJvZ3Jlc3M/LmhpZ2hTY29yZSA/PyAwLCB0aGlzLnNjb3JlKSxcbiAgICAgIHRvdGFsU29ydGVkOiBNYXRoLm1heCh0aGlzLnByb2dyZXNzPy50b3RhbFNvcnRlZCA/PyAwLCB0aGlzLnNvcnRlZENvdW50KSxcbiAgICAgIHVubG9ja2VkQ2xhc3NlczogQXJyYXkuZnJvbSh0aGlzLnVubG9ja2VkU2V0KSxcbiAgICAgIHNlZW5Db25jZXB0czogQXJyYXkuZnJvbSh0aGlzLnNlZW5Db25jZXB0cyksXG4gICAgfTtcbiAgICB0aGlzLm9uU2F2ZU5lZWRlZCh0aGlzLnByb2dyZXNzKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRQcm9ncmVzc1NuYXBzaG90KCk6IFNhdmVQcm9ncmVzcyB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KHRoaXMucHJvZ3Jlc3M/LmhpZ2hTY29yZSA/PyAwLCB0aGlzLnNjb3JlKSxcbiAgICAgIHRvdGFsU29ydGVkOiBNYXRoLm1heCh0aGlzLnByb2dyZXNzPy50b3RhbFNvcnRlZCA/PyAwLCB0aGlzLnNvcnRlZENvdW50KSxcbiAgICAgIHVubG9ja2VkQ2xhc3NlczogQXJyYXkuZnJvbSh0aGlzLnVubG9ja2VkU2V0KSxcbiAgICAgIHNlZW5Db25jZXB0czogQXJyYXkuZnJvbSh0aGlzLnNlZW5Db25jZXB0cyksXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRSdW50aW1lU3RhdGUoKTogR2FtZVJ1bnRpbWVTdGF0ZSB7XG4gICAgY29uc3Qgc2VsID0gdGhpcy5zZWxlY3RlZFN0YXI7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW5Nb2RlLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBzb3J0ZWRDb3VudDogdGhpcy5zb3J0ZWRDb3VudCxcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICBsaXZlczogMyxcbiAgICAgIHBhdXNlZDogdGhpcy5pc0NvbnZleW9yUGF1c2VkKCksXG4gICAgICByYW5rSW5kZXg6IGdldFJhbmtGb3JTb3J0ZWQodGhpcy5zb3J0ZWRDb3VudCkubGV2ZWwsXG4gICAgICB1bmxvY2tlZENsYXNzZXM6IEFycmF5LmZyb20odGhpcy51bmxvY2tlZFNldCksXG4gICAgICBhY3RpdmVTdGFyQ291bnQ6IHRoaXMuYWN0aXZlU3RhcnMuZmlsdGVyKChzKSA9PiAhcy5zb3J0QW5pbSkubGVuZ3RoLFxuICAgICAgc2VsZWN0ZWRTdGFyQ2xhc3M6IHNlbCA/IHNlbC5kYXRhLnNwZWN0cmFsQ2xhc3MgOiBudWxsLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IHNlbCA/IE1hdGgucm91bmQoc2VsLmNvbnRhaW5lci54KSA6IE1hdGgucm91bmQodGhpcy5zY2FsZS53aWR0aCAqIDAuNSksXG4gICAgICAgIHk6IHNlbCA/IE1hdGgucm91bmQoc2VsLmNvbnRhaW5lci55KSA6IE1hdGgucm91bmQodGhpcy50cmFja1kpLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0U2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMSwgTWF0aC5tYXgoMCwgZHRTZWMpKTtcbiAgICB0aGlzLmVsYXBzZWRUaW1lICs9IGR0O1xuXG4gICAgLy8gVHdpbmtsaW5nIGJhY2tncm91bmQgc3RhcnNcbiAgICB0aGlzLmRyYXdTdGFyZmllbGQoKTtcblxuICAgIGlmICh0aGlzLnRpcFBhdXNlUmVtYWluaW5nID4gMCkge1xuICAgICAgdGhpcy50aXBQYXVzZVJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHRoaXMudGlwUGF1c2VSZW1haW5pbmcgLSBkdCk7XG4gICAgfVxuXG4gICAgY29uc3QgbW92aW5nID0gdGhpcy5zY3JlZW5Nb2RlID09PSAndGl0bGUnIHx8ICh0aGlzLnNjcmVlbk1vZGUgPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5pc0NvbnZleW9yUGF1c2VkKCkpO1xuXG4gICAgaWYgKG1vdmluZykge1xuICAgICAgdGhpcy5jaGV2cm9uT2Zmc2V0ID0gKHRoaXMuY2hldnJvbk9mZnNldCArIGR0ICogNDIpICUgNDQ7XG5cbiAgICAgIC8vIEdlbnRsZSBjb252ZXlvciBzcGVlZDogY29tZm9ydGFibGUgZm9yIEstMTIgcmVhZGluZyAmIGluc3BlY3Rpb25cbiAgICAgIGNvbnN0IHNwZWVkTm9ybSA9IHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3RpdGxlJyA/IDAuMDMyIDogTWF0aC5taW4oMC4wNTYsIDAuMDMgKyB0aGlzLnNvcnRlZENvdW50ICogMC4wMDEyKTtcblxuICAgICAgZm9yIChjb25zdCBzdGFyIG9mIHRoaXMuYWN0aXZlU3RhcnMpIHtcbiAgICAgICAgaWYgKHN0YXIuc29ydEFuaW0pIGNvbnRpbnVlO1xuICAgICAgICBzdGFyLnB1bHNlUGhhc2UgKz0gZHQgKiAyLjQ7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHN0YXIucHVsc2VQaGFzZSkgKiAwLjAzNTtcbiAgICAgICAgc3Rhci5zcHJpdGUuc2V0U2NhbGUodGhpcy5zdGFyU2NhbGUgKiBwdWxzZSk7XG4gICAgICAgIHN0YXIuc3ByaXRlLnJvdGF0aW9uICs9IGR0ICogMC4xODtcblxuICAgICAgICBpZiAoIXN0YXIuZHJhZ2dpbmcpIHtcbiAgICAgICAgICBzdGFyLnQgKz0gc3BlZWROb3JtICogZHQ7XG4gICAgICAgICAgaWYgKHN0YXIudCA+IDAuOTYpIHtcbiAgICAgICAgICAgIC8vIEdlbnRseSBsb29wIHVuc29ydGVkIHN0YXIgYmFjayB0byBpbnRha2UgcG9ydGFsICh6ZXJvIGhhcnNoIHBlbmFsdHkhKVxuICAgICAgICAgICAgc3Rhci50ID0gMC4wMjtcbiAgICAgICAgICB9XG4gICAgICAgICAgdGhpcy5zbmFwU3RhclRvVHJhY2soc3Rhcik7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGNvbnN0IGxpdmVTdGFycyA9IHRoaXMuYWN0aXZlU3RhcnMuZmlsdGVyKChzKSA9PiAhcy5zb3J0QW5pbSk7XG4gICAgICAgIHRoaXMuc3Bhd25UaW1lciArPSBkdDtcbiAgICAgICAgY29uc3QgbWF4T25CZWx0ID0gdGhpcy5zb3J0ZWRDb3VudCA8IDMgPyAyIDogMztcbiAgICAgICAgY29uc3QgaW50ZXJ2YWwgPSB0aGlzLnNvcnRlZENvdW50IDwgMyA/IDUuMiA6IDQuMjtcbiAgICAgICAgY29uc3QgbGVmdE1vc3RUID0gbGl2ZVN0YXJzLnJlZHVjZSgobWluLCBzKSA9PiBNYXRoLm1pbihtaW4sIHMudCksIDEpO1xuXG4gICAgICAgIGlmIChsaXZlU3RhcnMubGVuZ3RoID09PSAwIHx8IChsaXZlU3RhcnMubGVuZ3RoIDwgbWF4T25CZWx0ICYmIHRoaXMuc3Bhd25UaW1lciA+PSBpbnRlcnZhbCAmJiBsZWZ0TW9zdFQgPiAwLjI0KSkge1xuICAgICAgICAgIHRoaXMuc3Bhd25UaW1lciA9IDA7XG4gICAgICAgICAgY29uc3Qgc3Bhd25lZCA9IHRoaXMuc3Bhd25TdGFyKCk7XG4gICAgICAgICAgaWYgKCF0aGlzLnNlbGVjdGVkU3Rhcikge1xuICAgICAgICAgICAgdGhpcy5zZWxlY3RTdGFyKHNwYXduZWQsIGZhbHNlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5lbnN1cmVTZWxlY3RlZFN0YXIoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmRyYXdDb252ZXlvcigpO1xuICAgIHRoaXMuZHJhd0RyYWdCZWFtKCk7XG4gICAgdGhpcy51cGRhdGVHYXRlSGlnaGxpZ2h0cygpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkZWx0YSAvIDEwMDApO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3RhcmZpZWxkKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICB0aGlzLnN0YXJmaWVsZEdmeC5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLmJnU3RhcnMpIHtcbiAgICAgIGNvbnN0IGEgPSBzLmFscGhhICogKDAuNjUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkVGltZSAqIDEuOCArIHMucGhhc2UpKTtcbiAgICAgIHRoaXMuc3RhcmZpZWxkR2Z4LmZpbGxTdHlsZSgweGQ5ZWNmZiwgYSk7XG4gICAgICB0aGlzLnN0YXJmaWVsZEdmeC5maWxsQ2lyY2xlKHMueCAqIHcsIHMueSAqIGgsIHMucik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q29udmV5b3IoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuY29udmV5b3JHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgeDAgPSB0aGlzLnRyYWNrTGVmdCAtIDE4O1xuICAgIGNvbnN0IHdpZHRoID0gdGhpcy50cmFja1JpZ2h0IC0gdGhpcy50cmFja0xlZnQgKyAzNjtcbiAgICBjb25zdCB5MCA9IHRoaXMudHJhY2tZIC0gdGhpcy50cmFja0hlaWdodCAqIDAuNTtcbiAgICBjb25zdCBoID0gdGhpcy50cmFja0hlaWdodDtcblxuICAgIC8vIFJlY2Vzc2VkIHNsZWVrIG9wdGljYWwgdHJhY2sgYmVkXG4gICAgZy5maWxsU3R5bGUoMHgwYTEzMzAsIDAuNzIpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHgwLCB5MCwgd2lkdGgsIGgsIDE4KTtcblxuICAgIC8vIFN1YnRsZSBnbG93aW5nIHRvcCBhbmQgYm90dG9tIHJhaWxzXG4gICAgY29uc3QgcmFpbENvbG9yID0gdGhpcy50aXBQYXVzZVJlbWFpbmluZyA+IDAgPyAweGZmYjM0NyA6IDB4NGNjOWZmO1xuICAgIGcubGluZVN0eWxlKDIsIHJhaWxDb2xvciwgMC41NSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCh4MCwgeTAsIHdpZHRoLCBoLCAxOCk7XG5cbiAgICAvLyBBbmltYXRlZCBkaXJlY3Rpb25hbCBjaGV2cm9ucyBhbG9uZyB0aGUgY29udmV5b3IgY2VudGVyXG4gICAgZy5saW5lU3R5bGUoMiwgcmFpbENvbG9yLCAwLjIyKTtcbiAgICBjb25zdCBjeSA9IHRoaXMudHJhY2tZO1xuICAgIGZvciAobGV0IGN4ID0geDAgKyAyNiArIHRoaXMuY2hldnJvbk9mZnNldDsgY3ggPCB4MCArIHdpZHRoIC0gMjI7IGN4ICs9IDQ0KSB7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oY3ggLSA4LCBjeSAtIDE0KTtcbiAgICAgIGcubGluZVRvKGN4ICsgNiwgY3kpO1xuICAgICAgZy5saW5lVG8oY3ggLSA4LCBjeSArIDE0KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIEludGFrZSAmIGxvb3AgcG9ydGFsIGdsb3cgY2Fwc1xuICAgIGcuZmlsbFN0eWxlKDB4NWVlN2ZmLCAwLjIyKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCh4MCArIDIsIHkwICsgOCwgOCwgaCAtIDE2LCA0KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCh4MCArIHdpZHRoIC0gMTAsIHkwICsgOCwgOCwgaCAtIDE2LCA0KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0RyYWdCZWFtKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmJlYW1HZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGlmICghdGhpcy5kcmFnZ2VkU3RhciB8fCAhdGhpcy5kcmFnZ2VkU3Rhci5kcmFnZ2luZykgcmV0dXJuO1xuICAgIGNvbnN0IHNwZWMgPSBTUEVDVFJBTF9DTEFTU0VTW3RoaXMuZHJhZ2dlZFN0YXIuZGF0YS5zcGVjdHJhbENsYXNzXTtcbiAgICBjb25zdCBvcmlnaW5YID0gdGhpcy50cmFja0xlZnQgKyB0aGlzLmRyYWdnZWRTdGFyLnQgKiAodGhpcy50cmFja1JpZ2h0IC0gdGhpcy50cmFja0xlZnQpO1xuICAgIGcubGluZVN0eWxlKDMsIHNwZWMuY29sb3JOdW0sIDAuNDUpO1xuICAgIGcubGluZUJldHdlZW4ob3JpZ2luWCwgdGhpcy50cmFja1ksIHRoaXMuZHJhZ2dlZFN0YXIuY29udGFpbmVyLngsIHRoaXMuZHJhZ2dlZFN0YXIuY29udGFpbmVyLnkpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVHYXRlSGlnaGxpZ2h0cygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGdhdGUgb2YgdGhpcy5nYXRlcykge1xuICAgICAgY29uc3Qgc3BlYyA9IFNQRUNUUkFMX0NMQVNTRVNbZ2F0ZS5pZF07XG4gICAgICBjb25zdCBob3ZlcmVkID0gdGhpcy5ob3ZlcmVkR2F0ZUlkID09PSBnYXRlLmlkO1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLnVubG9ja2VkU2V0LmhhcyhnYXRlLmlkKTtcbiAgICAgIGdhdGUucmltR2xvdy5zZXRGaWxsU3R5bGUoc3BlYy5jb2xvck51bSwgaG92ZXJlZCA/IDAuMzggOiB1bmxvY2tlZCA/IDAuMiA6IDAuMSk7XG4gICAgICBnYXRlLnJpbUdsb3cuc2V0U3Ryb2tlU3R5bGUoaG92ZXJlZCA/IDQuNSA6IDIuNSwgc3BlYy5jb2xvck51bSwgaG92ZXJlZCA/IDEgOiAwLjg1KTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IFJhbmtUaWVyLCBTcGVjdHJhbENsYXNzSWQsIFNwZWN0cmFsQ2xhc3NTcGVjIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgU1BFQ1RSQUxfT1JERVI6IFNwZWN0cmFsQ2xhc3NJZFtdID0gWydPJywgJ0InLCAnQScsICdGJywgJ0cnLCAnSycsICdNJ107XG5cbmV4cG9ydCBjb25zdCBTUEVDVFJBTF9DTEFTU0VTOiBSZWNvcmQ8U3BlY3RyYWxDbGFzc0lkLCBTcGVjdHJhbENsYXNzU3BlYz4gPSB7XG4gIE86IHtcbiAgICBpZDogJ08nLFxuICAgIG1uZW1vbmljV29yZDogJ09oJyxcbiAgICB0aXRsZTogJ08tVHlwZSBCbHVlIFN1cGVyZ2lhbnQnLFxuICAgIGNvbG9ySGV4OiAnIzYzYThmZicsXG4gICAgY29sb3JOdW06IDB4NjNhOGZmLFxuICAgIHNwcml0ZUtleTogJ3N0YXJfTycsXG4gICAgdGVtcE1pbks6IDMxMDAwLFxuICAgIHRlbXBNYXhLOiA0NDAwMCxcbiAgICB0ZW1wUmFuZ2VMYWJlbDogJz4gMzAsMDAwIEsnLFxuICAgIGx1bWlub3NpdHlMYWJlbDogJzMwLDAwMFx1MjAxMzUwMCwwMDAgTFx1MjYwOScsXG4gICAgbGlmZXNwYW5MYWJlbDogJ34zIG1pbGxpb24geWVhcnMnLFxuICAgIGhhYml0YWJsZVpvbmVBdTogJzE3MCBcdTIwMTMgMzgwIEFVJyxcbiAgICBrZXlTaWduYXR1cmU6ICdJb25pemVkIEhlbGl1bSAoSGUgSUkpIGxpbmVzLCB2ZXJ5IHdlYWsgSHlkcm9nZW4nLFxuICAgIHNob3J0Q2x1ZTogJ0JsYXppbmcgYmx1ZSAoPjMwLDAwMCBLKSB3aXRoIGNyaXNwIElvbml6ZWQgSGVsaXVtIChIZSBJSSkgbGluZXMuJyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ08tdHlwZSBzdGFycyBhcmUgdGhlIGhvdHRlc3QsIGJyaWdodGVzdCBnaWFudHMgaW4gdGhlIHNreS4gQmVjYXVzZSB0aGV5IGJ1cm4gdGhyb3VnaCB0aGVpciBmdWVsIGF0IGEgZmVyb2Npb3VzIHBhY2UsIHRoZXkgb25seSBsaXZlIGFib3V0IDMgbWlsbGlvbiB5ZWFycyBiZWZvcmUgZXhwbG9kaW5nIGFzIHN1cGVybm92YWUhJyxcbiAgICByZWFsV29ybGRGYWN0OlxuICAgICAgJ1RoZWlyIGV4dHJlbWUgaGVhdCByaXBzIGVsZWN0cm9ucyByaWdodCBvZmYgaGVsaXVtIGF0b21zLCBjcmVhdGluZyB0ZWxsdGFsZSBJb25pemVkIEhlbGl1bSAoSGUgSUkpIGFic29ycHRpb24gbGluZXMgaW4gdGhlIGJsdWUtdmlvbGV0IHNwZWN0cnVtLicsXG4gICAgbGluZXM6IFtcbiAgICAgIHsgbm06IDQyMC4wLCB3aWR0aE5tOiAzLjAsIHN0cmVuZ3RoOiAwLjcyLCBsYWJlbDogJ0hlIElJJywgZ3JvdXA6ICdoZWxpdW0nIH0sXG4gICAgICB7IG5tOiA0NDcuMSwgd2lkdGhObTogMi44LCBzdHJlbmd0aDogMC41OCwgbGFiZWw6ICdIZSBJJywgZ3JvdXA6ICdoZWxpdW0nIH0sXG4gICAgICB7IG5tOiA0NTQuMSwgd2lkdGhObTogMy4yLCBzdHJlbmd0aDogMC43OCwgbGFiZWw6ICdIZSBJSScsIGdyb3VwOiAnaGVsaXVtJyB9LFxuICAgICAgeyBubTogNDY4LjYsIHdpZHRoTm06IDQuMCwgc3RyZW5ndGg6IDAuOTQsIGxhYmVsOiAnSGUgSUknLCBncm91cDogJ2hlbGl1bScgfSxcbiAgICAgIHsgbm06IDQ4Ni4xLCB3aWR0aE5tOiAyLjQsIHN0cmVuZ3RoOiAwLjI4LCBsYWJlbDogJ0hcdTAzQjInLCBncm91cDogJ2JhbG1lcicgfSxcbiAgICAgIHsgbm06IDU0MS4xLCB3aWR0aE5tOiAzLjIsIHN0cmVuZ3RoOiAwLjgwLCBsYWJlbDogJ0hlIElJJywgZ3JvdXA6ICdoZWxpdW0nIH0sXG4gICAgICB7IG5tOiA2NTYuMywgd2lkdGhObTogMi41LCBzdHJlbmd0aDogMC4yNSwgbGFiZWw6ICdIXHUwM0IxJywgZ3JvdXA6ICdiYWxtZXInIH0sXG4gICAgXSxcbiAgICBleG9wbGFuZXQ6IHtcbiAgICAgIG5hbWU6ICdOYW9zLVByaW1lIGInLFxuICAgICAgb3JiaXRBdTogJzIxNSBBVScsXG4gICAgICBzdW1tYXJ5OiAnQSBuZXdib3JuIGdhcyBnaWFudCBiYXRoZWQgaW4gZmllcmNlIHVsdHJhdmlvbGV0IGxpZ2h0XHUyMDE0ZmFyIHRvbyB5b3VuZyBhbmQgaW50ZW5zZSBmb3IgRWFydGgtbGlrZSBsaWZlLicsXG4gICAgfSxcbiAgICBzYW1wbGVOYW1lczogWydOYW9zIEFscGhhJywgJ0Fsbml0YWstOScsICdNaW50YWthLUJsdWUnLCAnWmV0YSBQdXBwaXMtSUknXSxcbiAgfSxcbiAgQjoge1xuICAgIGlkOiAnQicsXG4gICAgbW5lbW9uaWNXb3JkOiAnQmUnLFxuICAgIHRpdGxlOiAnQi1UeXBlIEJsdWUtV2hpdGUgU3RhcicsXG4gICAgY29sb3JIZXg6ICcjOWFjYmZmJyxcbiAgICBjb2xvck51bTogMHg5YWNiZmYsXG4gICAgc3ByaXRlS2V5OiAnc3Rhcl9CJyxcbiAgICB0ZW1wTWluSzogMTA1MDAsXG4gICAgdGVtcE1heEs6IDI4MDAwLFxuICAgIHRlbXBSYW5nZUxhYmVsOiAnMTAsMDAwIFx1MjAxMyAzMCwwMDAgSycsXG4gICAgbHVtaW5vc2l0eUxhYmVsOiAnMjUgXHUyMDEzIDMwLDAwMCBMXHUyNjA5JyxcbiAgICBsaWZlc3BhbkxhYmVsOiAnfjEwXHUyMDEzMTAwIG1pbGxpb24geWVhcnMnLFxuICAgIGhhYml0YWJsZVpvbmVBdTogJzEyIFx1MjAxMyA0NSBBVScsXG4gICAga2V5U2lnbmF0dXJlOiAnU3Ryb25nIE5ldXRyYWwgSGVsaXVtIChIZSBJKSAmIGdyb3dpbmcgSHlkcm9nZW4gQmFsbWVyJyxcbiAgICBzaG9ydENsdWU6ICdCbHVlLXdoaXRlICgxMGtcdTIwMTMzMGsgSykgd2l0aCBzdHJvbmcgTmV1dHJhbCBIZWxpdW0gKEhlIEkpICsgZ3Jvd2luZyBIIGxpbmVzLicsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdCLXR5cGUgc3RhcnMgZ2xvdyBhbiBpY3kgYmx1ZS13aGl0ZSBhbmQgc2hpbmUgdGhvdXNhbmRzIG9mIHRpbWVzIGJyaWdodGVyIHRoYW4gb3VyIFN1bi4gVGhleSBhcmUgY29vbCBlbm91Z2ggZm9yIGhlbGl1bSBhdG9tcyB0byBob2xkIG9udG8gdGhlaXIgZWxlY3Ryb25zLCBtYWtpbmcgTmV1dHJhbCBIZWxpdW0gbGluZXMgc3RhbmQgb3V0LicsXG4gICAgcmVhbFdvcmxkRmFjdDpcbiAgICAgICdGYW1vdXMgY29uc3RlbGxhdGlvbiBiZWFjb25zIGxpa2UgUmlnZWwgYW5kIFNwaWNhIGFyZSBCLXR5cGUgc3RhcnMuIFRoZWlyIGhhYml0YWJsZSB6b25lIHNpdHMgd2F5IG91dCBwYXN0IHdoZXJlIFVyYW51cyBhbmQgTmVwdHVuZSBvcmJpdCBvdXIgU3VuIScsXG4gICAgbGluZXM6IFtcbiAgICAgIHsgbm06IDQwMi42LCB3aWR0aE5tOiAzLjQsIHN0cmVuZ3RoOiAwLjg4LCBsYWJlbDogJ0hlIEknLCBncm91cDogJ2hlbGl1bScgfSxcbiAgICAgIHsgbm06IDQxMC4yLCB3aWR0aE5tOiAzLjIsIHN0cmVuZ3RoOiAwLjU1LCBsYWJlbDogJ0hcdTAzQjQnLCBncm91cDogJ2JhbG1lcicgfSxcbiAgICAgIHsgbm06IDQzNC4wLCB3aWR0aE5tOiAzLjYsIHN0cmVuZ3RoOiAwLjYyLCBsYWJlbDogJ0hcdTAzQjMnLCBncm91cDogJ2JhbG1lcicgfSxcbiAgICAgIHsgbm06IDQ0Ny4xLCB3aWR0aE5tOiA0LjAsIHN0cmVuZ3RoOiAwLjkyLCBsYWJlbDogJ0hlIEknLCBncm91cDogJ2hlbGl1bScgfSxcbiAgICAgIHsgbm06IDQ4Ni4xLCB3aWR0aE5tOiA0LjAsIHN0cmVuZ3RoOiAwLjY1LCBsYWJlbDogJ0hcdTAzQjInLCBncm91cDogJ2JhbG1lcicgfSxcbiAgICAgIHsgbm06IDU4Ny42LCB3aWR0aE5tOiAzLjYsIHN0cmVuZ3RoOiAwLjg0LCBsYWJlbDogJ0hlIEknLCBncm91cDogJ2hlbGl1bScgfSxcbiAgICAgIHsgbm06IDY1Ni4zLCB3aWR0aE5tOiA0LjAsIHN0cmVuZ3RoOiAwLjYyLCBsYWJlbDogJ0hcdTAzQjEnLCBncm91cDogJ2JhbG1lcicgfSxcbiAgICBdLFxuICAgIGV4b3BsYW5ldDoge1xuICAgICAgbmFtZTogJ1NwaWNhLU1pc3QgSVYnLFxuICAgICAgb3JiaXRBdTogJzI0IEFVJyxcbiAgICAgIHN1bW1hcnk6ICdBIHlvdW5nIG9jZWFuIHdvcmxkIHNocm91ZGVkIGluIGJyaWdodCBzYXBwaGlyZSBhdXJvcmFzIGFuZCByYXBpZCBzdG9ybSBiZWx0cy4nLFxuICAgIH0sXG4gICAgc2FtcGxlTmFtZXM6IFsnUmlnZWwtVicsICdTcGljYSBNaW5vcicsICdCZWxsYXRyaXgtMycsICdSZWd1bHVzLUFyYyddLFxuICB9LFxuICBBOiB7XG4gICAgaWQ6ICdBJyxcbiAgICBtbmVtb25pY1dvcmQ6ICdBJyxcbiAgICB0aXRsZTogJ0EtVHlwZSBXaGl0ZSBTdGFyJyxcbiAgICBjb2xvckhleDogJyNmMmY3ZmYnLFxuICAgIGNvbG9yTnVtOiAweGYyZjdmZixcbiAgICBzcHJpdGVLZXk6ICdzdGFyX0EnLFxuICAgIHRlbXBNaW5LOiA3NjAwLFxuICAgIHRlbXBNYXhLOiA5OTAwLFxuICAgIHRlbXBSYW5nZUxhYmVsOiAnNyw1MDAgXHUyMDEzIDEwLDAwMCBLJyxcbiAgICBsdW1pbm9zaXR5TGFiZWw6ICc1IFx1MjAxMyAyNSBMXHUyNjA5JyxcbiAgICBsaWZlc3BhbkxhYmVsOiAnfjAuNVx1MjAxMzIgYmlsbGlvbiB5ZWFycycsXG4gICAgaGFiaXRhYmxlWm9uZUF1OiAnMi41IFx1MjAxMyA2LjAgQVUnLFxuICAgIGtleVNpZ25hdHVyZTogJ0h5ZHJvZ2VuIEJhbG1lciBsaW5lcyBhdCBQRUFLIHN0cmVuZ3RoIChIXHUwM0I0LCBIXHUwM0IzLCBIXHUwM0IyLCBIXHUwM0IxKScsXG4gICAgc2hvcnRDbHVlOiAnUHVyZSB3aGl0ZSAoNyw1MDBcdTIwMTMxMCwwMDAgSykgd2l0aCA0IHVsdHJhLWJvbGQgSHlkcm9nZW4gQmFsbWVyIGxpbmVzIScsXG4gICAgcGxhaW5FeHBsYW5hdGlvbjpcbiAgICAgICdBLXR5cGUgc3RhcnMgYXJlIGRhenpsaW5nIHB1cmUgd2hpdGUgYmVhY29ucyBsaWtlIFNpcml1cyBhbmQgVmVnYS4gVGhlaXIgdGVtcGVyYXR1cmUgaXMgdGhlIGV4YWN0IFwic3dlZXQgc3BvdFwiIGZvciBoeWRyb2dlbiBnYXMgdG8gYWJzb3JiIHZpc2libGUgbGlnaHQsIGNyZWF0aW5nIHRoZSBib2xkZXN0IEh5ZHJvZ2VuIEJhbG1lciBiYXJjb2RlIGluIHRoZSBjb3Ntb3MhJyxcbiAgICByZWFsV29ybGRGYWN0OlxuICAgICAgJ0h5ZHJvZ2VuIEJhbG1lciBsaW5lcyBhcHBlYXIgYXQgNDEwIG5tLCA0MzQgbm0sIDQ4NiBubSwgYW5kIDY1NiBubS4gV2hlbiB5b3Ugc2VlIGZvdXIgdGhpY2ssIGNsZWFuIGRhcmsgYmFycyBkb21pbmF0aW5nIGEgc3BlY3RydW0sIHlvdSBoYXZlIGZvdW5kIGFuIEEtdHlwZSBzdGFyIScsXG4gICAgbGluZXM6IFtcbiAgICAgIHsgbm06IDQxMC4yLCB3aWR0aE5tOiA2LjIsIHN0cmVuZ3RoOiAwLjk2LCBsYWJlbDogJ0hcdTAzQjQnLCBncm91cDogJ2JhbG1lcicgfSxcbiAgICAgIHsgbm06IDQzNC4wLCB3aWR0aE5tOiA2LjgsIHN0cmVuZ3RoOiAwLjk4LCBsYWJlbDogJ0hcdTAzQjMnLCBncm91cDogJ2JhbG1lcicgfSxcbiAgICAgIHsgbm06IDQ4Ni4xLCB3aWR0aE5tOiA3LjQsIHN0cmVuZ3RoOiAxLjAsIGxhYmVsOiAnSFx1MDNCMicsIGdyb3VwOiAnYmFsbWVyJyB9LFxuICAgICAgeyBubTogNjU2LjMsIHdpZHRoTm06IDcuNCwgc3RyZW5ndGg6IDAuOTgsIGxhYmVsOiAnSFx1MDNCMScsIGdyb3VwOiAnYmFsbWVyJyB9LFxuICAgIF0sXG4gICAgZXhvcGxhbmV0OiB7XG4gICAgICBuYW1lOiAnVmVnYS1MdW1lbiBjJyxcbiAgICAgIG9yYml0QXU6ICc0LjEgQVUnLFxuICAgICAgc3VtbWFyeTogJ0EgYnJpZ2h0IGNyeXN0YWxsaW5lLWNsb3VkIHdvcmxkIGJhc2tpbmcgdW5kZXIgY3Jpc3AgZGlhbW9uZC13aGl0ZSBza2llcy4nLFxuICAgIH0sXG4gICAgc2FtcGxlTmFtZXM6IFsnVmVnYS1QcmltZScsICdTaXJpdXMtQXJjJywgJ0FsdGFpci03JywgJ0RlbmVib2xhLVdoaXRlJ10sXG4gIH0sXG4gIEY6IHtcbiAgICBpZDogJ0YnLFxuICAgIG1uZW1vbmljV29yZDogJ0ZpbmUnLFxuICAgIHRpdGxlOiAnRi1UeXBlIFllbGxvdy1XaGl0ZSBTdGFyJyxcbiAgICBjb2xvckhleDogJyNmZmYzYzQnLFxuICAgIGNvbG9yTnVtOiAweGZmZjNjNCxcbiAgICBzcHJpdGVLZXk6ICdzdGFyX0YnLFxuICAgIHRlbXBNaW5LOiA2MDUwLFxuICAgIHRlbXBNYXhLOiA3NDUwLFxuICAgIHRlbXBSYW5nZUxhYmVsOiAnNiwwMDAgXHUyMDEzIDcsNTAwIEsnLFxuICAgIGx1bWlub3NpdHlMYWJlbDogJzEuNSBcdTIwMTMgNSBMXHUyNjA5JyxcbiAgICBsaWZlc3BhbkxhYmVsOiAnfjNcdTIwMTM2IGJpbGxpb24geWVhcnMnLFxuICAgIGhhYml0YWJsZVpvbmVBdTogJzEuNCBcdTIwMTMgMi40IEFVJyxcbiAgICBrZXlTaWduYXR1cmU6ICdNZWRpdW0gSHlkcm9nZW4gQmFsbWVyICsgZW1lcmdpbmcgSW9uaXplZCBDYWxjaXVtIChDYSBJSSknLFxuICAgIHNob3J0Q2x1ZTogJ1llbGxvdy13aGl0ZSAoNiwwMDBcdTIwMTM3LDUwMCBLKTogc29mdGVyIEh5ZHJvZ2VuICsgbmV3IFZpb2xldCBDYWxjaXVtIChDYSBJSSkgbGluZXMuJyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ0YtdHlwZSBzdGFycyBhcmUgd2FybSB5ZWxsb3ctd2hpdGUgc3VucyBzbGlnaHRseSBob3R0ZXIgYW5kIGxhcmdlciB0aGFuIG91ciBvd24gU3VuLiBIeWRyb2dlbiBsaW5lcyBncm93IHRoaW5uZXIgaGVyZSB3aGlsZSBJb25pemVkIENhbGNpdW0gKENhIElJKSBsaW5lcyBiZWdpbiBzdGFuZGluZyBvdXQgb24gdGhlIHZpb2xldCBlbmQuJyxcbiAgICByZWFsV29ybGRGYWN0OlxuICAgICAgJ1BsYW5ldHMgaW4gYW4gRi1zdGFyIEdvbGRpbG9ja3Mgem9uZSByZWNlaXZlIGJyaWdodGVyLCBibHVlciBkYXlsaWdodFx1MjAxNGFuZCBuZWVkIGEgc3Ryb25nIG96b25lIGxheWVyIHRvIHNoaWVsZCBsaWZlIGZyb20gZXh0cmEgVVYgcmF5cy4nLFxuICAgIGxpbmVzOiBbXG4gICAgICB7IG5tOiAzOTYuOCwgd2lkdGhObTogNC44LCBzdHJlbmd0aDogMC44NCwgbGFiZWw6ICdDYSBJSScsIGdyb3VwOiAnbWV0YWwnIH0sXG4gICAgICB7IG5tOiA0MTAuMiwgd2lkdGhObTogMy42LCBzdHJlbmd0aDogMC42MCwgbGFiZWw6ICdIXHUwM0I0JywgZ3JvdXA6ICdiYWxtZXInIH0sXG4gICAgICB7IG5tOiA0MzQuMCwgd2lkdGhObTogMy44LCBzdHJlbmd0aDogMC42NCwgbGFiZWw6ICdIXHUwM0IzJywgZ3JvdXA6ICdiYWxtZXInIH0sXG4gICAgICB7IG5tOiA0ODYuMSwgd2lkdGhObTogNC4wLCBzdHJlbmd0aDogMC42NiwgbGFiZWw6ICdIXHUwM0IyJywgZ3JvdXA6ICdiYWxtZXInIH0sXG4gICAgICB7IG5tOiA1MTcuNSwgd2lkdGhObTogMi42LCBzdHJlbmd0aDogMC40OCwgbGFiZWw6ICdNZy9GZScsIGdyb3VwOiAnbWV0YWwnIH0sXG4gICAgICB7IG5tOiA1MjcuMCwgd2lkdGhObTogMi41LCBzdHJlbmd0aDogMC40NCwgbGFiZWw6ICdGZSBJJywgZ3JvdXA6ICdtZXRhbCcgfSxcbiAgICAgIHsgbm06IDY1Ni4zLCB3aWR0aE5tOiA0LjAsIHN0cmVuZ3RoOiAwLjYyLCBsYWJlbDogJ0hcdTAzQjEnLCBncm91cDogJ2JhbG1lcicgfSxcbiAgICBdLFxuICAgIGV4b3BsYW5ldDoge1xuICAgICAgbmFtZTogJ1Byb2N5b24tVmVyZGFudCBiJyxcbiAgICAgIG9yYml0QXU6ICcxLjg1IEFVJyxcbiAgICAgIHN1bW1hcnk6ICdBIHN1bmxpdCBzYXZhbm5hIHBsYW5ldCB3aXRoIHRhbGwgdHVycXVvaXNlIHNlYXMgYW5kIGEgdGhpY2sgcHJvdGVjdGl2ZSBvem9uZSBzaGllbGQuJyxcbiAgICB9LFxuICAgIHNhbXBsZU5hbWVzOiBbJ1Byb2N5b24tQjInLCAnQ2Fub3B1cy1OZWFyJywgJ1BvbGFyaXMtRjQnLCAnR2FtbWEgVmlyLTEnXSxcbiAgfSxcbiAgRzoge1xuICAgIGlkOiAnRycsXG4gICAgbW5lbW9uaWNXb3JkOiAnR2lybC9HdXksJyxcbiAgICB0aXRsZTogJ0ctVHlwZSBZZWxsb3cgU3VuLUxpa2UgU3RhcicsXG4gICAgY29sb3JIZXg6ICcjZmZkODY2JyxcbiAgICBjb2xvck51bTogMHhmZmQ4NjYsXG4gICAgc3ByaXRlS2V5OiAnc3Rhcl9HJyxcbiAgICB0ZW1wTWluSzogNTI1MCxcbiAgICB0ZW1wTWF4SzogNTk4MCxcbiAgICB0ZW1wUmFuZ2VMYWJlbDogJzUsMjAwIFx1MjAxMyA2LDAwMCBLJyxcbiAgICBsdW1pbm9zaXR5TGFiZWw6ICcwLjYgXHUyMDEzIDEuNSBMXHUyNjA5JyxcbiAgICBsaWZlc3BhbkxhYmVsOiAnfjEwIGJpbGxpb24geWVhcnMnLFxuICAgIGhhYml0YWJsZVpvbmVBdTogJzAuOTUgXHUyMDEzIDEuMzcgQVUnLFxuICAgIGtleVNpZ25hdHVyZTogJ1N0cm9uZyBDYSBJSSwgSXJvbiAoRmUgSSksICYgU29kaXVtIEQgZG91YmxldCAoNTg5IG5tKScsXG4gICAgc2hvcnRDbHVlOiAnR29sZGVuIHllbGxvdyAoNSwyMDBcdTIwMTM2LDAwMCBLKSBsaWtlIG91ciBTdW46IHN0cm9uZyBDYSBJSSwgSXJvbiwgJiBTb2RpdW0gRCEnLFxuICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAnRy10eXBlIHN0YXJzIGFyZSBnb2xkZW4geWVsbG93IGR3YXJmcyBqdXN0IGxpa2Ugb3VyIG93biBTdW4hIFRoZXkgc2hpbmUgc3RlYWRpbHkgZm9yIGFib3V0IDEwIGJpbGxpb24geWVhcnMsIGdpdmluZyBwbGFuZXRzIGluIHRoZWlyIEdvbGRpbG9ja3Mgem9uZSBwbGVudHkgb2YgdGltZSBmb3Igb2NlYW5zIGFuZCBsaWZlIHRvIHRocml2ZS4nLFxuICAgIHJlYWxXb3JsZEZhY3Q6XG4gICAgICAnTG9vayBmb3Igc3Ryb25nIElvbml6ZWQgQ2FsY2l1bSBhdCB0aGUgdmlvbGV0IGVkZ2UgKDM5NyBubSksIGNsdXN0ZXJzIG9mIElyb24gbGluZXMgaW4gdGhlIGdyZWVuLCBhbmQgdGhlIGNsYXNzaWMgU29kaXVtIEQgbGluZSBpbiB0aGUgeWVsbG93ICg1ODkgbm0pLicsXG4gICAgbGluZXM6IFtcbiAgICAgIHsgbm06IDM5Ni44LCB3aWR0aE5tOiA2LjAsIHN0cmVuZ3RoOiAwLjk1LCBsYWJlbDogJ0NhIElJJywgZ3JvdXA6ICdtZXRhbCcgfSxcbiAgICAgIHsgbm06IDQzMC44LCB3aWR0aE5tOiA0LjIsIHN0cmVuZ3RoOiAwLjc4LCBsYWJlbDogJ0ctYmFuZCcsIGdyb3VwOiAnbWV0YWwnIH0sXG4gICAgICB7IG5tOiA0ODYuMSwgd2lkdGhObTogMi42LCBzdHJlbmd0aDogMC40MiwgbGFiZWw6ICdIXHUwM0IyJywgZ3JvdXA6ICdiYWxtZXInIH0sXG4gICAgICB7IG5tOiA1MTcuNSwgd2lkdGhObTogMy44LCBzdHJlbmd0aDogMC43NiwgbGFiZWw6ICdNZyBJJywgZ3JvdXA6ICdtZXRhbCcgfSxcbiAgICAgIHsgbm06IDUyNy4wLCB3aWR0aE5tOiAzLjQsIHN0cmVuZ3RoOiAwLjcyLCBsYWJlbDogJ0ZlIEknLCBncm91cDogJ21ldGFsJyB9LFxuICAgICAgeyBubTogNTg5LjMsIHdpZHRoTm06IDQuMCwgc3RyZW5ndGg6IDAuODYsIGxhYmVsOiAnTmEgRCcsIGdyb3VwOiAnbWV0YWwnIH0sXG4gICAgICB7IG5tOiA2NTYuMywgd2lkdGhObTogMi42LCBzdHJlbmd0aDogMC40MCwgbGFiZWw6ICdIXHUwM0IxJywgZ3JvdXA6ICdiYWxtZXInIH0sXG4gICAgXSxcbiAgICBleG9wbGFuZXQ6IHtcbiAgICAgIG5hbWU6ICdTb2xhcmEtVGVycmEgZScsXG4gICAgICBvcmJpdEF1OiAnMS4wNCBBVScsXG4gICAgICBzdW1tYXJ5OiAnQSB0ZW1wZXJhdGUgYmx1ZS13YXRlciB3b3JsZCBvcmJpdGluZyBhdCBhbG1vc3QgRWFydGhcdTIwMTlzIGV4YWN0IGRpc3RhbmNlIGZyb20gYSBzdGVhZHkgZ29sZGVuIHN1bi4nLFxuICAgIH0sXG4gICAgc2FtcGxlTmFtZXM6IFsnU29sLVR3aW4gNDUyJywgJ0FscGhhIENlbi1HJywgJ1RhdSBDZXRpLUFyYycsICdLZXBsZXItU3VuIDE4J10sXG4gIH0sXG4gIEs6IHtcbiAgICBpZDogJ0snLFxuICAgIG1uZW1vbmljV29yZDogJ0tpc3MnLFxuICAgIHRpdGxlOiAnSy1UeXBlIE9yYW5nZSBEd2FyZicsXG4gICAgY29sb3JIZXg6ICcjZmY5ZDQ3JyxcbiAgICBjb2xvck51bTogMHhmZjlkNDcsXG4gICAgc3ByaXRlS2V5OiAnc3Rhcl9LJyxcbiAgICB0ZW1wTWluSzogMzc1MCxcbiAgICB0ZW1wTWF4SzogNTE1MCxcbiAgICB0ZW1wUmFuZ2VMYWJlbDogJzMsNzAwIFx1MjAxMyA1LDIwMCBLJyxcbiAgICBsdW1pbm9zaXR5TGFiZWw6ICcwLjA4IFx1MjAxMyAwLjYgTFx1MjYwOScsXG4gICAgbGlmZXNwYW5MYWJlbDogJ34yMFx1MjAxMzUwIGJpbGxpb24geWVhcnMnLFxuICAgIGhhYml0YWJsZVpvbmVBdTogJzAuMzggXHUyMDEzIDAuNzIgQVUnLFxuICAgIGtleVNpZ25hdHVyZTogJ0RlbnNlIG5ldXRyYWwgbWV0YWxzIChGZSBJLCBDYSBJLCBOYSBEKSBcdTIwMTQgdmVyeSB3ZWFrIEh5ZHJvZ2VuJyxcbiAgICBzaG9ydENsdWU6ICdXYXJtIG9yYW5nZSAoMyw3MDBcdTIwMTM1LDIwMCBLKSBwYWNrZWQgd2l0aCBkZW5zZSBtZXRhbCBsaW5lcyAmIHN0cm9uZyBTb2RpdW0gRC4nLFxuICAgIHBsYWluRXhwbGFuYXRpb246XG4gICAgICAnSy10eXBlIG9yYW5nZSBkd2FyZnMgYXJlIGNvb2xlciBhbmQgc21hbGxlciB0aGFuIG91ciBTdW4sIGJ1dCB0aGV5IGJ1cm4gdGhlaXIgZnVlbCBzbyBnZW50bHkgdGhhdCB0aGV5IHNoaW5lIGZvciAyMCB0byA1MCBiaWxsaW9uIHllYXJzXHUyMDE0bWFueSBhc3Ryb25vbWVycyBjYWxsIHRoZW0gXCJHb2xkaWxvY2tzIHN0YXJzXCIgZm9yIGxpZmUhJyxcbiAgICByZWFsV29ybGRGYWN0OlxuICAgICAgJ0h5ZHJvZ2VuIGxpbmVzIG5lYXJseSB2YW5pc2ggaW4gSy1kd2FyZnMsIHJlcGxhY2VkIGJ5IGEgcmljaCBiYXJjb2RlIG9mIG5ldXRyYWwgbWV0YWwgbGluZXMgKElyb24sIENhbGNpdW0sIGFuZCBhIGJvbGQgU29kaXVtIEQgbGluZSBhdCA1ODkgbm0pLicsXG4gICAgbGluZXM6IFtcbiAgICAgIHsgbm06IDM5Ni44LCB3aWR0aE5tOiA1LjIsIHN0cmVuZ3RoOiAwLjg4LCBsYWJlbDogJ0NhIElJJywgZ3JvdXA6ICdtZXRhbCcgfSxcbiAgICAgIHsgbm06IDQyMi43LCB3aWR0aE5tOiA0LjgsIHN0cmVuZ3RoOiAwLjkwLCBsYWJlbDogJ0NhIEknLCBncm91cDogJ21ldGFsJyB9LFxuICAgICAgeyBubTogNDMwLjgsIHdpZHRoTm06IDQuNSwgc3RyZW5ndGg6IDAuODQsIGxhYmVsOiAnQ0gnLCBncm91cDogJ21ldGFsJyB9LFxuICAgICAgeyBubTogNDY4LjAsIHdpZHRoTm06IDMuNCwgc3RyZW5ndGg6IDAuNjYsIGxhYmVsOiAnRmUgSScsIGdyb3VwOiAnbWV0YWwnIH0sXG4gICAgICB7IG5tOiA1MTcuNSwgd2lkdGhObTogNS4wLCBzdHJlbmd0aDogMC44OCwgbGFiZWw6ICdNZyBJJywgZ3JvdXA6ICdtZXRhbCcgfSxcbiAgICAgIHsgbm06IDUyNy4wLCB3aWR0aE5tOiA0LjIsIHN0cmVuZ3RoOiAwLjgyLCBsYWJlbDogJ0ZlIEknLCBncm91cDogJ21ldGFsJyB9LFxuICAgICAgeyBubTogNTg5LjMsIHdpZHRoTm06IDUuNCwgc3RyZW5ndGg6IDAuOTYsIGxhYmVsOiAnTmEgRCcsIGdyb3VwOiAnbWV0YWwnIH0sXG4gICAgICB7IG5tOiA2MTYuMCwgd2lkdGhObTogMy42LCBzdHJlbmd0aDogMC43MCwgbGFiZWw6ICdDYSBJJywgZ3JvdXA6ICdtZXRhbCcgfSxcbiAgICBdLFxuICAgIGV4b3BsYW5ldDoge1xuICAgICAgbmFtZTogJ0F1cmVsaWEtSGF2ZW4gYicsXG4gICAgICBvcmJpdEF1OiAnMC41MiBBVScsXG4gICAgICBzdW1tYXJ5OiAnQSBjYWxtLCBhbWJlci1saXQgXCJzdXBlci1oYWJpdGFibGVcIiBnYXJkZW4gd29ybGQgd2l0aCAzNSBiaWxsaW9uIHllYXJzIG9mIGdlbnRsZSBzdW5saWdodCBhaGVhZC4nLFxuICAgIH0sXG4gICAgc2FtcGxlTmFtZXM6IFsnRXBzaWxvbiBFcmktSycsICc2MSBDeWduaS1BJywgJ0FsZGViYXJhbi1Ed2FyZicsICdLZXBsZXItSzQ0MiddLFxuICB9LFxuICBNOiB7XG4gICAgaWQ6ICdNJyxcbiAgICBtbmVtb25pY1dvcmQ6ICdNZScsXG4gICAgdGl0bGU6ICdNLVR5cGUgUmVkIER3YXJmJyxcbiAgICBjb2xvckhleDogJyNmZjUyNDcnLFxuICAgIGNvbG9yTnVtOiAweGZmNTI0NyxcbiAgICBzcHJpdGVLZXk6ICdzdGFyX00nLFxuICAgIHRlbXBNaW5LOiAyNTUwLFxuICAgIHRlbXBNYXhLOiAzNjUwLFxuICAgIHRlbXBSYW5nZUxhYmVsOiAnPCAzLDcwMCBLJyxcbiAgICBsdW1pbm9zaXR5TGFiZWw6ICcwLjAwMDEgXHUyMDEzIDAuMDggTFx1MjYwOScsXG4gICAgbGlmZXNwYW5MYWJlbDogJ1VwIHRvIDEwIHRyaWxsaW9uIHllYXJzJyxcbiAgICBoYWJpdGFibGVab25lQXU6ICcwLjA0IFx1MjAxMyAwLjE4IEFVJyxcbiAgICBrZXlTaWduYXR1cmU6ICdCcm9hZCBUaXRhbml1bS1PeGlkZSAoVGlPKSBtb2xlY3VsYXIgYWJzb3JwdGlvbiBiYW5kcycsXG4gICAgc2hvcnRDbHVlOiAnQ29vbCByZWQgKDwzLDcwMCBLKSB3aXRoIHdpZGUsIHRoaWNrIFRpdGFuaXVtLU94aWRlIChUaU8pIGRhcmsgYmFuZHMhJyxcbiAgICBwbGFpbkV4cGxhbmF0aW9uOlxuICAgICAgJ00tdHlwZSByZWQgZHdhcmZzIGFyZSB0aGUgY29vbGVzdCwgc21hbGxlc3QsIGFuZCBtb3N0IGNvbW1vbiBzdGFycyBpbiB0aGUgTWlsa3kgV2F5ISBCZWNhdXNlIHRoZXkgc2lwIGZ1ZWwgc28gc2xvd2x5LCB0aGV5IGNhbiBzaGluZSBmb3IgdXAgdG8gMTAgdHJpbGxpb24geWVhcnNcdTIwMTRuZWFybHkgMSwwMDAgdGltZXMgdGhlIGN1cnJlbnQgYWdlIG9mIHRoZSB1bml2ZXJzZSEnLFxuICAgIHJlYWxXb3JsZEZhY3Q6XG4gICAgICAnTS1kd2FyZnMgYXJlIGNvb2wgZW5vdWdoIGZvciBtb2xlY3VsZXNcdTIwMTRub3QganVzdCBzaW5nbGUgYXRvbXNcdTIwMTR0byBzdXJ2aXZlIGluIHRoZWlyIGF0bW9zcGhlcmVzLiBUaXRhbml1bS1PeGlkZSAoVGlPKSBtb2xlY3VsZXMgc3RhbXAgd2lkZSwgdW5taXN0YWthYmxlIGRhcmsgYmFuZHMgYWNyb3NzIHRoZWlyIHJhaW5ib3cgYmFyY29kZS4nLFxuICAgIGxpbmVzOiBbXG4gICAgICB7IG5tOiA0MjIuNywgd2lkdGhObTogNS4yLCBzdHJlbmd0aDogMC44OCwgbGFiZWw6ICdDYSBJJywgZ3JvdXA6ICdtZXRhbCcgfSxcbiAgICAgIHsgbm06IDQ5NS41LCB3aWR0aE5tOiAxNC4wLCBzdHJlbmd0aDogMC44NiwgbGFiZWw6ICdUaU8nLCBncm91cDogJ3RpbycgfSxcbiAgICAgIHsgbm06IDUxNi43LCB3aWR0aE5tOiAxNi4wLCBzdHJlbmd0aDogMC45MCwgbGFiZWw6ICdUaU8nLCBncm91cDogJ3RpbycgfSxcbiAgICAgIHsgbm06IDU0NC44LCB3aWR0aE5tOiAxNi4wLCBzdHJlbmd0aDogMC45MiwgbGFiZWw6ICdUaU8nLCBncm91cDogJ3RpbycgfSxcbiAgICAgIHsgbm06IDU4OS4zLCB3aWR0aE5tOiAxNS4wLCBzdHJlbmd0aDogMC45NSwgbGFiZWw6ICdUaU8vTmEnLCBncm91cDogJ3RpbycgfSxcbiAgICAgIHsgbm06IDYxNS45LCB3aWR0aE5tOiAyMC4wLCBzdHJlbmd0aDogMC45NiwgbGFiZWw6ICdUaU8nLCBncm91cDogJ3RpbycgfSxcbiAgICAgIHsgbm06IDY2NS4wLCB3aWR0aE5tOiAyMi4wLCBzdHJlbmd0aDogMC45NCwgbGFiZWw6ICdUaU8nLCBncm91cDogJ3RpbycgfSxcbiAgICBdLFxuICAgIGV4b3BsYW5ldDoge1xuICAgICAgbmFtZTogJ1Byb3hpbWEtQ3JpbXNvbiBkJyxcbiAgICAgIG9yYml0QXU6ICcwLjA4IEFVJyxcbiAgICAgIHN1bW1hcnk6ICdBIGNvenksIHRpZGFsbHkgbG9ja2VkIHBsYW5ldCB3aXRoIGEgcmluZyBvZiBwZXJwZXR1YWwgZ29sZGVuLXJlZCB0d2lsaWdodCBhbmQgbGlxdWlkIGxha2VzLicsXG4gICAgfSxcbiAgICBzYW1wbGVOYW1lczogWydQcm94aW1hLUFyYycsICdUUkFQUElTVC1SZWQnLCAnQmFybmFyZC1NNCcsICdSb3NzLTEyOCBFbWJlciddLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFJBTktfVElFUlM6IFJhbmtUaWVyW10gPSBbXG4gIHtcbiAgICBsZXZlbDogMSxcbiAgICB0aXRsZTogJ0FwcHJlbnRpY2UgT2JzZXJ2ZXInLFxuICAgIG1pblNvcnRlZDogMCxcbiAgICB0b29sTmFtZTogJ0Jhc2ljIFByaXNtJyxcbiAgICB0b29sRGVzY3JpcHRpb246ICdTcGxpdHMgc3RhcmxpZ2h0IGludG8gYSByYWluYm93IGFic29ycHRpb24gYmFyY29kZSBhbmQgbWVhc3VyZXMgS2VsdmluIHN1cmZhY2UgdGVtcGVyYXR1cmUuJyxcbiAgfSxcbiAge1xuICAgIGxldmVsOiAyLFxuICAgIHRpdGxlOiAnUHJpc20gQW5hbHlzdCcsXG4gICAgbWluU29ydGVkOiAzLFxuICAgIHRvb2xOYW1lOiAnV2F2ZWxlbmd0aCBSdWxlciAobm0pJyxcbiAgICB0b29sRGVzY3JpcHRpb246ICdBZGRzIG5hbm9tZXRlciAobm0pIHRpY2sgbWFya3MgZnJvbSA0MDAgbm0gdG8gNzAwIG5tIHNvIHlvdSBjYW4gcGlucG9pbnQgZXhhY3QgbGluZSBwb3NpdGlvbnMuJyxcbiAgfSxcbiAge1xuICAgIGxldmVsOiAzLFxuICAgIHRpdGxlOiAnQmFsbWVyIFNwZWNpYWxpc3QnLFxuICAgIG1pblNvcnRlZDogNixcbiAgICB0b29sTmFtZTogJ0VsZW1lbnQgVGFnIFBpbnMnLFxuICAgIHRvb2xEZXNjcmlwdGlvbjogJ0F1dG9tYXRpY2FsbHkgbGFiZWxzIGtleSBjaGVtaWNhbCBmaW5nZXJwcmludHMgKEhlIElJLCBILUJhbG1lciwgQ2EgSUksIE5hIEQsIGFuZCBUaU8gYmFuZHMpIScsXG4gIH0sXG4gIHtcbiAgICBsZXZlbDogNCxcbiAgICB0aXRsZTogJ0V4b3BsYW5ldCBDYXJ0b2dyYXBoZXInLFxuICAgIG1pblNvcnRlZDogMTAsXG4gICAgdG9vbE5hbWU6ICdHb2xkaWxvY2tzIFJhZGFyJyxcbiAgICB0b29sRGVzY3JpcHRpb246ICdIaWdobGlnaHRzIGhhYml0YWJsZS16b25lIHRhcmdldHMgYW5kIGF3YXJkcyArNTAgYm9udXMgb2JzZXJ2YXRvcnkgZGF0YSBwb2ludHMgcGVyIHNvcnQuJyxcbiAgfSxcbiAge1xuICAgIGxldmVsOiA1LFxuICAgIHRpdGxlOiAnQ2hpZWYgQXN0cm9waHlzaWNpc3QnLFxuICAgIG1pblNvcnRlZDogMTUsXG4gICAgdG9vbE5hbWU6ICdGdWxsIFNwZWN0cmFsIFN1aXRlJyxcbiAgICB0b29sRGVzY3JpcHRpb246ICdNYXN0ZXJ5IG9mIGFsbCBzZXZlbiBPQkFGR0tNIHNwZWN0cmFsIGNsYXNzZXNcdTIwMTRmcm9tIDMtbWlsbGlvbi15ZWFyIE8tc3RhcnMgdG8gMTAtdHJpbGxpb24teWVhciBNLWR3YXJmcyEnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZX1RFUk1TOiBBcnJheTx7IHRlcm06IHN0cmluZzsgZGVmaW5pdGlvbjogc3RyaW5nIH0+ID0gW1xuICB7XG4gICAgdGVybTogJ0Fic29ycHRpb24gU3BlY3RydW0gKFwiU3RhciBCYXJjb2RlXCIpJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ1doZW4gc3RhcmxpZ2h0IHBhc3NlcyB0aHJvdWdoIGEgcHJpc20sIGl0IHNwcmVhZHMgaW50byBhIHJhaW5ib3cuIENvb2xlciBnYXNlcyBpbiB0aGUgc3Rhclx1MjAxOXMgb3V0ZXIgbGF5ZXIgYWJzb3JiIHNwZWNpZmljIGNvbG9ycywgbGVhdmluZyBkYXJrIGxpbmVzIHRoYXQgYWN0IGxpa2UgYSBjaGVtaWNhbCBiYXJjb2RlLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnTy1CLUEtRi1HLUstTSBNbmVtb25pYycsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdcIk9oIEJlIEEgRmluZSBHaXJsL0d1eSwgS2lzcyBNZVwiIG9yZGVycyBzdGFycyBmcm9tIGhvdHRlc3QgKGJsdWUgTy1zdGFycykgdG8gY29vbGVzdCAocmVkIE0tZHdhcmZzKS4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0tlbHZpbiAoSyknLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnVGhlIHRlbXBlcmF0dXJlIHNjYWxlIGFzdHJvbm9tZXJzIHVzZSBmb3Igc3RhcnMuIFdhdGVyIGJvaWxzIGF0IDM3MyBLLCBvdXIgU3VuXHUyMDE5cyBzdXJmYWNlIGlzIH41LDgwMCBLLCBhbmQgTy1zdGFycyBzb2FyIGFib3ZlIDMwLDAwMCBLIScsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnSHlkcm9nZW4gQmFsbWVyIExpbmVzJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0ZvdXIgZmFtb3VzIHZpc2libGUtbGlnaHQgYWJzb3JwdGlvbiBsaW5lcyBmcm9tIGh5ZHJvZ2VuICg0MTAsIDQzNCwgNDg2LCA2NTYgbm0pLiBUaGV5IHBlYWsgYXQgbWF4aW11bSBzdHJlbmd0aCBpbiB3aGl0ZSBBLXR5cGUgc3RhcnMgKDcsNTAwXHUyMDEzMTAsMDAwIEspLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnVGl0YW5pdW0tT3hpZGUgKFRpTykgQmFuZHMnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnV2lkZSwgZGFyayBtb2xlY3VsYXIgYWJzb3JwdGlvbiBiYW5kcyBmb3VuZCBpbiBjb29sIHJlZCBNLWR3YXJmcyAoPDMsNzAwIEspLiBIb3R0ZXIgc3RhcnMgYnJlYWsgVGlPIG1vbGVjdWxlcyBhcGFydCEnLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0dvbGRpbG9ja3MgKEhhYml0YWJsZSkgWm9uZScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdUaGUgb3JiaXRhbCBkaXN0YW5jZSByaW5nIGFyb3VuZCBhIHN0YXIgd2hlcmUgaXQgaXMgXCJqdXN0IHJpZ2h0XCJcdTIwMTRub3QgdG9vIGhvdCBhbmQgbm90IHRvbyBjb2xkXHUyMDE0Zm9yIGxpcXVpZCB3YXRlciB0byBleGlzdCBvbiBhIHJvY2t5IHBsYW5ldFx1MjAxOXMgc3VyZmFjZS4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0FVIChBc3Ryb25vbWljYWwgVW5pdCknLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnVGhlIGF2ZXJhZ2UgZGlzdGFuY2UgZnJvbSBFYXJ0aCB0byBvdXIgU3VuICh+MTUwIG1pbGxpb24ga20pLiBFYXJ0aCBvcmJpdHMgYXQgMS4wIEFVLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnTWFpbi1TZXF1ZW5jZSBMaWZldGltZScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdIb3cgbG9uZyBhIHN0YXIgc3RlYWRpbHkgZnVzZXMgaHlkcm9nZW4gaW4gaXRzIGNvcmUuIEh1Z2UgaG90IE8tc3RhcnMgYnVybiBvdXQgaW4gfjMgbWlsbGlvbiB5ZWFycywgd2hpbGUgdGlueSBNLWR3YXJmcyBsYXN0IHVwIHRvIDEwIHRyaWxsaW9uIHllYXJzIScsXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0UmFua0ZvclNvcnRlZChzb3J0ZWRDb3VudDogbnVtYmVyKTogUmFua1RpZXIge1xuICBsZXQgY3VycmVudCA9IFJBTktfVElFUlNbMF07XG4gIGZvciAoY29uc3QgdGllciBvZiBSQU5LX1RJRVJTKSB7XG4gICAgaWYgKHNvcnRlZENvdW50ID49IHRpZXIubWluU29ydGVkKSB7XG4gICAgICBjdXJyZW50ID0gdGllcjtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIGN1cnJlbnQ7XG59XG4iLCAiaW1wb3J0IHsgU1BFQ1RSQUxfQ0xBU1NFUyB9IGZyb20gJy4uL2RhdGEvc3BlY3RyYWxEYXRhJztcbmltcG9ydCB0eXBlIHsgU3BlY3RyYWxDbGFzc0lkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5jb25zdCBNSU5fTk0gPSAzOTA7XG5jb25zdCBNQVhfTk0gPSA3MDA7XG5cbi8qKiBBcHByb3hpbWF0ZSB2aXNpYmxlLWxpZ2h0IHdhdmVsZW5ndGggKG5tKSB0byBSR0IgY29sb3IgZm9yIHJhZGlhbnQgc3BlY3RydW0gYmFycy4gKi9cbmV4cG9ydCBmdW5jdGlvbiB3YXZlbGVuZ3RoVG9SZ2Iobm06IG51bWJlcik6IFtudW1iZXIsIG51bWJlciwgbnVtYmVyXSB7XG4gIGxldCByID0gMDtcbiAgbGV0IGcgPSAwO1xuICBsZXQgYiA9IDA7XG4gIGlmIChubSA+PSAzODAgJiYgbm0gPCA0NDApIHtcbiAgICByID0gLShubSAtIDQ0MCkgLyAoNDQwIC0gMzgwKTtcbiAgICBnID0gMDtcbiAgICBiID0gMTtcbiAgfSBlbHNlIGlmIChubSA+PSA0NDAgJiYgbm0gPCA0OTApIHtcbiAgICByID0gMDtcbiAgICBnID0gKG5tIC0gNDQwKSAvICg0OTAgLSA0NDApO1xuICAgIGIgPSAxO1xuICB9IGVsc2UgaWYgKG5tID49IDQ5MCAmJiBubSA8IDUxMCkge1xuICAgIHIgPSAwO1xuICAgIGcgPSAxO1xuICAgIGIgPSAtKG5tIC0gNTEwKSAvICg1MTAgLSA0OTApO1xuICB9IGVsc2UgaWYgKG5tID49IDUxMCAmJiBubSA8IDU4MCkge1xuICAgIHIgPSAobm0gLSA1MTApIC8gKDU4MCAtIDUxMCk7XG4gICAgZyA9IDE7XG4gICAgYiA9IDA7XG4gIH0gZWxzZSBpZiAobm0gPj0gNTgwICYmIG5tIDwgNjQ1KSB7XG4gICAgciA9IDE7XG4gICAgZyA9IC0obm0gLSA2NDUpIC8gKDY0NSAtIDU4MCk7XG4gICAgYiA9IDA7XG4gIH0gZWxzZSBpZiAobm0gPj0gNjQ1ICYmIG5tIDw9IDc1MCkge1xuICAgIHIgPSAxO1xuICAgIGcgPSAwO1xuICAgIGIgPSAwO1xuICB9XG5cbiAgbGV0IGZhY3RvciA9IDE7XG4gIGlmIChubSA8IDQyMCkge1xuICAgIGZhY3RvciA9IDAuNDUgKyAoMC41NSAqIChubSAtIDM4MCkpIC8gKDQyMCAtIDM4MCk7XG4gIH0gZWxzZSBpZiAobm0gPiA2NjUpIHtcbiAgICBmYWN0b3IgPSAwLjUgKyAoMC41ICogKDc0MCAtIG5tKSkgLyAoNzQwIC0gNjY1KTtcbiAgfVxuXG4gIGNvbnN0IGdhbW1hID0gMC44MjtcbiAgY29uc3QgdG9CeXRlID0gKHY6IG51bWJlcikgPT4gTWF0aC5yb3VuZCgyNTUgKiBNYXRoLnBvdyhNYXRoLm1heCgwLCBNYXRoLm1pbigxLCB2ICogZmFjdG9yKSksIGdhbW1hKSk7XG4gIHJldHVybiBbdG9CeXRlKHIpLCB0b0J5dGUoZyksIHRvQnl0ZShiKV07XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgQmFyY29kZURyYXdPcHRpb25zIHtcbiAgc2hvd1dhdmVsZW5ndGhSdWxlcjogYm9vbGVhbjtcbiAgc2hvd0VsZW1lbnRUYWdzOiBib29sZWFuO1xuICBqaXR0ZXJTZWVkPzogbnVtYmVyO1xufVxuXG4vKiogRHJhd3MgYSByYWRpYW50IDJEIHJhaW5ib3cgYWJzb3JwdGlvbi1zcGVjdHJ1bSBiYXJjb2RlIG9udG8gYSAyRCBjYW52YXMuICovXG5leHBvcnQgZnVuY3Rpb24gZHJhd0Fic29ycHRpb25CYXJjb2RlKFxuICBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50LFxuICBzcGVjdHJhbENsYXNzOiBTcGVjdHJhbENsYXNzSWQsXG4gIG9wdGlvbnM6IEJhcmNvZGVEcmF3T3B0aW9ucyxcbik6IHZvaWQge1xuICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgaWYgKCFjdHgpIHJldHVybjtcblxuICBjb25zdCB3ID0gY2FudmFzLndpZHRoO1xuICBjb25zdCBoID0gY2FudmFzLmhlaWdodDtcbiAgY29uc3Qgc3BlYyA9IFNQRUNUUkFMX0NMQVNTRVNbc3BlY3RyYWxDbGFzc107XG5cbiAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcblxuICBjb25zdCB0b3BQYWQgPSBvcHRpb25zLnNob3dFbGVtZW50VGFncyA/IDE2IDogMztcbiAgY29uc3QgYm90UGFkID0gb3B0aW9ucy5zaG93V2F2ZWxlbmd0aFJ1bGVyID8gMTUgOiAzO1xuICBjb25zdCBiYXJIID0gTWF0aC5tYXgoMTgsIGggLSB0b3BQYWQgLSBib3RQYWQpO1xuXG4gIC8vIERhcmsgaW5zdHJ1bWVudCBmcmFtZSBiZWhpbmQgc3BlY3RydW1cbiAgY3R4LmZpbGxTdHlsZSA9ICcjMDYwYTFjJztcbiAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gIC8vIDEuIENvbnRpbnVvdXMgcmFpbmJvdyBlbWlzc2lvbiBjb250aW51dW1cbiAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCAwLCB3LCAwKTtcbiAgY29uc3Qgc3RlcHMgPSAyNDtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc3RlcHM7IGkrKykge1xuICAgIGNvbnN0IHQgPSBpIC8gc3RlcHM7XG4gICAgY29uc3Qgbm0gPSBNSU5fTk0gKyB0ICogKE1BWF9OTSAtIE1JTl9OTSk7XG4gICAgY29uc3QgW3IsIGcsIGJdID0gd2F2ZWxlbmd0aFRvUmdiKG5tKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCh0LCBgcmdiKCR7cn0sJHtnfSwke2J9KWApO1xuICB9XG4gIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICBjdHguZmlsbFJlY3QoMCwgdG9wUGFkLCB3LCBiYXJIKTtcblxuICAvLyBTdWJ0bGUgdmVydGljYWwgbHVtaW5vdXMgc2hlZW5cbiAgY29uc3Qgc2hlZW4gPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgdG9wUGFkLCAwLCB0b3BQYWQgKyBiYXJIKTtcbiAgc2hlZW4uYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwyNTUsMjU1LDAuMjIpJyk7XG4gIHNoZWVuLmFkZENvbG9yU3RvcCgwLjI4LCAncmdiYSgyNTUsMjU1LDI1NSwwLjApJyk7XG4gIHNoZWVuLmFkZENvbG9yU3RvcCgwLjc1LCAncmdiYSgwLDAsMCwwLjApJyk7XG4gIHNoZWVuLmFkZENvbG9yU3RvcCgxLCAncmdiYSgwLDAsMCwwLjI4KScpO1xuICBjdHguZmlsbFN0eWxlID0gc2hlZW47XG4gIGN0eC5maWxsUmVjdCgwLCB0b3BQYWQsIHcsIGJhckgpO1xuXG4gIC8vIDIuIERhcmsgYWJzb3JwdGlvbiBsaW5lcyAvIG1vbGVjdWxhciBiYW5kc1xuICBjb25zdCBzZWVkID0gb3B0aW9ucy5qaXR0ZXJTZWVkID8/IDA7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgc3BlYy5saW5lcy5sZW5ndGg7IGkrKykge1xuICAgIGNvbnN0IGxpbmUgPSBzcGVjLmxpbmVzW2ldO1xuICAgIGNvbnN0IG5vcm1YID0gKGxpbmUubm0gLSBNSU5fTk0pIC8gKE1BWF9OTSAtIE1JTl9OTSk7XG4gICAgaWYgKG5vcm1YIDwgMCB8fCBub3JtWCA+IDEpIGNvbnRpbnVlO1xuICAgIGNvbnN0IGN4ID0gbm9ybVggKiB3O1xuICAgIGNvbnN0IHB4V2lkdGggPSBNYXRoLm1heCgyLjUsIChsaW5lLndpZHRoTm0gLyAoTUFYX05NIC0gTUlOX05NKSkgKiB3KTtcbiAgICBjb25zdCBqaXR0ZXIgPSAwLjk0ICsgKCgoc2VlZCAqIDMxICsgaSAqIDE3KSAlIDEzKSAvIDEwMCk7XG4gICAgY29uc3QgYWxwaGEgPSBNYXRoLm1pbigwLjk4LCBsaW5lLnN0cmVuZ3RoICogaml0dGVyKTtcblxuICAgIGlmIChsaW5lLmdyb3VwID09PSAndGlvJykge1xuICAgICAgLy8gRmx1dGVkIG1vbGVjdWxhciBhYnNvcnB0aW9uIGJhbmQgKHNoYXJwIG9uIGJsdWUvbGVmdCBlZGdlLCBzaGFkaW5nIHRvd2FyZCByZWQpXG4gICAgICBjb25zdCBiYW5kR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChjeCAtIHB4V2lkdGggKiAwLjM1LCAwLCBjeCArIHB4V2lkdGggKiAwLjY1LCAwKTtcbiAgICAgIGJhbmRHcmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSg1LCA3LCAxOCwgJHthbHBoYX0pYCk7XG4gICAgICBiYW5kR3JhZC5hZGRDb2xvclN0b3AoMC4zNSwgYHJnYmEoNywgOSwgMjIsICR7YWxwaGEgKiAwLjkyfSlgKTtcbiAgICAgIGJhbmRHcmFkLmFkZENvbG9yU3RvcCgxLCBgcmdiYSg3LCA5LCAyMiwgJHthbHBoYSAqIDAuMTV9KWApO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGJhbmRHcmFkO1xuICAgICAgY3R4LmZpbGxSZWN0KGN4IC0gcHhXaWR0aCAqIDAuMzUsIHRvcFBhZCwgcHhXaWR0aCwgYmFySCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEF0b21pYyBhYnNvcnB0aW9uIGxpbmUgd2l0aCBzb2Z0IGNvcmUtdG8td2luZyBwcm9maWxlXG4gICAgICBjb25zdCB3aW5nR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChjeCAtIHB4V2lkdGgsIDAsIGN4ICsgcHhXaWR0aCwgMCk7XG4gICAgICB3aW5nR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoNSwgNywgMTgsIDApJyk7XG4gICAgICB3aW5nR3JhZC5hZGRDb2xvclN0b3AoMC4zNSwgYHJnYmEoNSwgNywgMTgsICR7YWxwaGEgKiAwLjg1fSlgKTtcbiAgICAgIHdpbmdHcmFkLmFkZENvbG9yU3RvcCgwLjUsIGByZ2JhKDMsIDUsIDE0LCAke2FscGhhfSlgKTtcbiAgICAgIHdpbmdHcmFkLmFkZENvbG9yU3RvcCgwLjY1LCBgcmdiYSg1LCA3LCAxOCwgJHthbHBoYSAqIDAuODV9KWApO1xuICAgICAgd2luZ0dyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDUsIDcsIDE4LCAwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHdpbmdHcmFkO1xuICAgICAgY3R4LmZpbGxSZWN0KGN4IC0gcHhXaWR0aCwgdG9wUGFkLCBweFdpZHRoICogMiwgYmFySCk7XG4gICAgfVxuICB9XG5cbiAgLy8gMy4gT3B0aW9uYWwgRWxlbWVudCBUYWcgUGlucyAoUmFuayA+PSAzKVxuICBpZiAob3B0aW9ucy5zaG93RWxlbWVudFRhZ3MpIHtcbiAgICBjdHguZm9udCA9ICdib2xkIDEwcHggQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ3RvcCc7XG4gICAgbGV0IGxhc3RMYWJlbFggPSAtMTAwO1xuICAgIGZvciAoY29uc3QgbGluZSBvZiBzcGVjLmxpbmVzKSB7XG4gICAgICBpZiAobGluZS5zdHJlbmd0aCA8IDAuNTUpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgY3ggPSAoKGxpbmUubm0gLSBNSU5fTk0pIC8gKE1BWF9OTSAtIE1JTl9OTSkpICogdztcbiAgICAgIGlmIChjeCA8IDE4IHx8IGN4ID4gdyAtIDE4IHx8IGN4IC0gbGFzdExhYmVsWCA8IDM0KSBjb250aW51ZTtcbiAgICAgIGxhc3RMYWJlbFggPSBjeDtcblxuICAgICAgY29uc3QgdGFnQ29sb3IgPVxuICAgICAgICBsaW5lLmdyb3VwID09PSAnYmFsbWVyJ1xuICAgICAgICAgID8gJyM3ZWYwZmYnXG4gICAgICAgICAgOiBsaW5lLmdyb3VwID09PSAndGlvJ1xuICAgICAgICAgICAgPyAnI2ZmODU3NydcbiAgICAgICAgICAgIDogbGluZS5ncm91cCA9PT0gJ2hlbGl1bSdcbiAgICAgICAgICAgICAgPyAnI2E1YzhmZidcbiAgICAgICAgICAgICAgOiAnI2ZmZTA3YSc7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSB0YWdDb2xvcjtcbiAgICAgIGN0eC5maWxsVGV4dChsaW5lLmxhYmVsLCBjeCwgMik7XG5cbiAgICAgIC8vIFRpbnkgZG93bndhcmQgcG9pbnRlciB0aWNrXG4gICAgICBjdHguZmlsbFJlY3QoY3ggLSAwLjc1LCB0b3BQYWQgLSAzLCAxLjUsIDQpO1xuICAgIH1cbiAgfVxuXG4gIC8vIDQuIE9wdGlvbmFsIFdhdmVsZW5ndGggUnVsZXIgKFJhbmsgPj0gMilcbiAgaWYgKG9wdGlvbnMuc2hvd1dhdmVsZW5ndGhSdWxlcikge1xuICAgIGN0eC5mb250ID0gJzEwcHggQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ2JvdHRvbSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjOWVjNGViJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNTgsIDE5NiwgMjM1LCAwLjQ1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG5cbiAgICBmb3IgKGxldCBubSA9IDQwMDsgbm0gPD0gNzAwOyBubSArPSA1MCkge1xuICAgICAgY29uc3QgeCA9ICgobm0gLSBNSU5fTk0pIC8gKE1BWF9OTSAtIE1JTl9OTSkpICogdztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgdG9wUGFkICsgYmFySCk7XG4gICAgICBjdHgubGluZVRvKHgsIHRvcFBhZCArIGJhckggKyA0KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGNvbnN0IGNsYW1wZWRYID0gTWF0aC5tYXgoMTgsIE1hdGgubWluKHcgLSAxOCwgeCkpO1xuICAgICAgY3R4LmZpbGxUZXh0KGAke25tfWAsIGNsYW1wZWRYLCBoIC0gMSk7XG4gICAgfVxuICB9XG59XG5cbi8qKlxuICogR2VuZXJhdGVzIGEgY29tcGFjdCBvZmZzY3JlZW4gY2FudmFzIHdpdGggdGhlIHJhaW5ib3cgYWJzb3JwdGlvbiBiYXJjb2RlIGZvclxuICogUGhhc2VyIHNwcml0ZXMgZmxvYXRpbmcgb24gdGhlIGNvbnZleW9yLlxuICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlTWluaUJhcmNvZGVDYW52YXMoc3BlY3RyYWxDbGFzczogU3BlY3RyYWxDbGFzc0lkKTogSFRNTENhbnZhc0VsZW1lbnQge1xuICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdjYW52YXMnKTtcbiAgY2FudmFzLndpZHRoID0gMTI4O1xuICBjYW52YXMuaGVpZ2h0ID0gMzI7XG4gIGRyYXdBYnNvcnB0aW9uQmFyY29kZShjYW52YXMsIHNwZWN0cmFsQ2xhc3MsIHtcbiAgICBzaG93V2F2ZWxlbmd0aFJ1bGVyOiBmYWxzZSxcbiAgICBzaG93RWxlbWVudFRhZ3M6IGZhbHNlLFxuICB9KTtcbiAgcmV0dXJuIGNhbnZhcztcbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBBdWRpb0NvbnRyb2xsZXIge1xuICBwcml2YXRlIG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM4LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdzdGFybGlnaHRfc3BlY3RyYWxfc29ydGVyX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNTUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL29ic2VydmF0b3J5X2JnbS5tcDMnLFxuICAgICAgY29ycmVjdDogJ2Fzc2V0cy9hdWRpby9zZnhfY29ycmVjdC53YXYnLFxuICAgICAgdGlwOiAnYXNzZXRzL2F1ZGlvL3NmeF90aXAud2F2JyxcbiAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICAgICAgdW5sb2NrOiAnYXNzZXRzL2F1ZGlvL3NmeF91bmxvY2sud2F2JyxcbiAgICAgIHNjYW46ICdhc3NldHMvYXVkaW8vc2Z4X3NjYW4ud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzYsIGZhZGVNczogOTAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q29ycmVjdCgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnY29ycmVjdCcsIHsgdm9sdW1lOiAwLjgsIGppdHRlcjogMC4wNCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5VGlwKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCd0aXAnLCB7IHZvbHVtZTogMC43MiB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNjUsIGppdHRlcjogMC4wNiB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5VW5sb2NrKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCd1bmxvY2snLCB7IHZvbHVtZTogMC44MiB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2NhbigpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnc2NhbicsIHsgdm9sdW1lOiAwLjU1LCBqaXR0ZXI6IDAuMDUgfSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTUEVDVFJBTF9PUkRFUiB9IGZyb20gJy4uL2RhdGEvc3BlY3RyYWxEYXRhJztcbmltcG9ydCB0eXBlIHsgU2F2ZVByb2dyZXNzLCBTcGVjdHJhbENsYXNzSWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3N0YXJsaWdodF9zcGVjdHJhbF9wcm9ncmVzc192MSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVQcm9ncmVzcyA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICB0b3RhbFNvcnRlZDogMCxcbiAgdW5sb2NrZWRDbGFzc2VzOiBbXSxcbiAgc2VlbkNvbmNlcHRzOiBbXSxcbn07XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBoeWRyYXRlUHJvZ3Jlc3MoKTogUHJvbWlzZTxTYXZlUHJvZ3Jlc3M+IHtcbiAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZVByb2dyZXNzPiB8IG51bGw+KFNBVkVfS0VZLCBudWxsKTtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4ge1xuICAgICAgLi4uREVGQVVMVF9TQVZFLFxuICAgICAgdW5sb2NrZWRDbGFzc2VzOiBbXSxcbiAgICAgIHNlZW5Db25jZXB0czogW10sXG4gICAgfTtcbiAgfVxuICBjb25zdCB2YWxpZFNldCA9IG5ldyBTZXQ8c3RyaW5nPihTUEVDVFJBTF9PUkRFUik7XG4gIGNvbnN0IHVubG9ja2VkQ2xhc3NlcyA9IEFycmF5LmlzQXJyYXkocmF3LnVubG9ja2VkQ2xhc3NlcylcbiAgICA/IChyYXcudW5sb2NrZWRDbGFzc2VzLmZpbHRlcigoYyk6IGMgaXMgU3BlY3RyYWxDbGFzc0lkID0+IHR5cGVvZiBjID09PSAnc3RyaW5nJyAmJiB2YWxpZFNldC5oYXMoYykpKVxuICAgIDogW107XG4gIGNvbnN0IHNlZW5Db25jZXB0cyA9IEFycmF5LmlzQXJyYXkocmF3LnNlZW5Db25jZXB0cylcbiAgICA/IHJhdy5zZWVuQ29uY2VwdHMuZmlsdGVyKChzKTogcyBpcyBzdHJpbmcgPT4gdHlwZW9mIHMgPT09ICdzdHJpbmcnKVxuICAgIDogW107XG5cbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdy5oaWdoU2NvcmUpID8gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihyYXcuaGlnaFNjb3JlISkpIDogMCxcbiAgICB0b3RhbFNvcnRlZDogTnVtYmVyLmlzRmluaXRlKHJhdy50b3RhbFNvcnRlZCkgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHJhdy50b3RhbFNvcnRlZCEpKSA6IDAsXG4gICAgdW5sb2NrZWRDbGFzc2VzOiBBcnJheS5mcm9tKG5ldyBTZXQodW5sb2NrZWRDbGFzc2VzKSksXG4gICAgc2VlbkNvbmNlcHRzOiBBcnJheS5mcm9tKG5ldyBTZXQoc2VlbkNvbmNlcHRzKSksXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBwZXJzaXN0UHJvZ3Jlc3MocHJvZ3Jlc3M6IFNhdmVQcm9ncmVzcyk6IFByb21pc2U8dm9pZD4ge1xuICBhd2FpdCBzYXZlU3RhdGUoU0FWRV9LRVksIHByb2dyZXNzKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRBdXRvU2F2ZShnZXRTbmFwc2hvdDogKCkgPT4gU2F2ZVByb2dyZXNzKTogKCkgPT4gdm9pZCB7XG4gIHJldHVybiByZWdpc3RlckF1dG9TYXZlKFxuICAgICgpID0+ICh7XG4gICAgICBbU0FWRV9LRVldOiBnZXRTbmFwc2hvdCgpLFxuICAgIH0pLFxuICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfSxcbiAgKTtcbn1cbiIsICJpbXBvcnQge1xuICBHTE9TU0FSWV9URVJNUyxcbiAgU1BFQ1RSQUxfQ0xBU1NFUyxcbiAgU1BFQ1RSQUxfT1JERVIsXG4gIGdldFJhbmtGb3JTb3J0ZWQsXG59IGZyb20gJy4uL2RhdGEvc3BlY3RyYWxEYXRhJztcbmltcG9ydCB7IGRyYXdBYnNvcnB0aW9uQmFyY29kZSB9IGZyb20gJy4uL3N5c3RlbXMvc3BlY3RydW1SZW5kZXJlcic7XG5pbXBvcnQgdHlwZSB7XG4gIENvbmNlcHREaWFsb2dQYXlsb2FkLFxuICBTcGVjdHJhbENsYXNzSWQsXG4gIFN0YXJJbnN0YW5jZURhdGEsXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBIdWRDYWxsYmFja3Mge1xuICBvblN0YXJ0U2hpZnQ6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlUGF1c2U6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYm9vbGVhbjtcbiAgb25Nb2RhbE9wZW5DaGFuZ2U6IChpc09wZW46IGJvb2xlYW4pID0+IHZvaWQ7XG4gIG9uQ2xpY2tTb3VuZDogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIHRpdGxlU2NyZWVuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLXNjcmVlbicpITtcbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB1aU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktb3ZlcmxheScpITtcblxuICBwcml2YXRlIGh1ZFJhbmsgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJhbmsnKSE7XG4gIHByaXZhdGUgaHVkU29ydGVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zb3J0ZWQnKSE7XG4gIHByaXZhdGUgaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICBwcml2YXRlIGh1ZENhdGFsb2dDb3VudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY2F0YWxvZy1jb3VudCcpITtcbiAgcHJpdmF0ZSBidG5DYXRhbG9nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jYXRhbG9nJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUGF1c2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBhdXNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgaW5zcGVjdG9yU3dhdGNoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3BlY3Rvci1zd2F0Y2gnKSE7XG4gIHByaXZhdGUgaW5zcGVjdG9yTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwZWN0b3ItbmFtZScpITtcbiAgcHJpdmF0ZSBpbnNwZWN0b3JUZW1wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3BlY3Rvci10ZW1wJykhO1xuICBwcml2YXRlIGluc3BlY3Rvckx1bSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwZWN0b3ItbHVtJykhO1xuICBwcml2YXRlIGluc3BlY3RvckNsdWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zcGVjdG9yLWNsdWUnKSE7XG4gIHByaXZhdGUgaW5zcGVjdG9yVG9vbFRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwZWN0b3ItdG9vbC10YWcnKSE7XG4gIHByaXZhdGUgaW5zcGVjdG9yQ29udHJvbEhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zcGVjdG9yLWNvbnRyb2wtaGludCcpITtcbiAgcHJpdmF0ZSBiYXJjb2RlQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JhcmNvZGUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBmZWVkYmFja1N0YWNrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLXN0YWNrJykhO1xuXG4gIHByaXZhdGUgY29uY2VwdE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtbW9kYWwnKSE7XG4gIHByaXZhdGUgY29uY2VwdEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtYmFkZ2UnKSE7XG4gIHByaXZhdGUgY29uY2VwdFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdGl0bGUnKSE7XG4gIHByaXZhdGUgY29uY2VwdEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1ib2R5JykhO1xuICBwcml2YXRlIGNvbmNlcHRDYWxsb3V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtY2FsbG91dCcpITtcbiAgcHJpdmF0ZSBjb25jZXB0T2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC1vaycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgY2F0YWxvZ01vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhdGFsb2ctbW9kYWwnKSE7XG4gIHByaXZhdGUgY2F0YWxvZ0Nsb3NlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhdGFsb2ctY2xvc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0YWJDbGFzc2VzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhYi1jbGFzc2VzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdGFiR2xvc3NhcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFiLWdsb3NzYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgY2F0YWxvZ0NsYXNzZXNWaWV3ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhdGFsb2ctY2xhc3Nlcy12aWV3JykhO1xuICBwcml2YXRlIGNhdGFsb2dHbG9zc2FyeVZpZXcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2F0YWxvZy1nbG9zc2FyeS12aWV3JykhO1xuXG4gIHByaXZhdGUgY2FsbGJhY2tzOiBIdWRDYWxsYmFja3M7XG4gIHByaXZhdGUgY29uY2VwdFF1ZXVlOiBDb25jZXB0RGlhbG9nUGF5bG9hZFtdID0gW107XG4gIHByaXZhdGUgYWN0aXZlQ29uY2VwdDogQ29uY2VwdERpYWxvZ1BheWxvYWQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBjYXRhbG9nT3BlbiA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkQ2xhc3NlcyA9IG5ldyBTZXQ8U3BlY3RyYWxDbGFzc0lkPigpO1xuICBwcml2YXRlIGN1cnJlbnRSYW5rTGV2ZWwgPSAxO1xuICBwcml2YXRlIGxhc3RTZWxlY3RlZFN0YXI6IFN0YXJJbnN0YW5jZURhdGEgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBmZWVkYmFja1RpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IEh1ZENhbGxiYWNrcykge1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMudXBkYXRlUG9pbnRlckNvcHkoKTtcbiAgICB0aGlzLnJlbmRlckdsb3NzYXJ5KCk7XG4gICAgdGhpcy5yZW5kZXJDYXRhbG9nKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhcnRTaGlmdCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5QYXVzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ2xpY2tTb3VuZCgpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVQYXVzZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc2V0TXV0ZUxhYmVsKG11dGVkKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ2F0YWxvZy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ2xpY2tTb3VuZCgpO1xuICAgICAgdGhpcy5vcGVuQ2F0YWxvZygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jYXRhbG9nQ2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkNsaWNrU291bmQoKTtcbiAgICAgIHRoaXMuY2xvc2VDYXRhbG9nKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnRhYkNsYXNzZXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkNsaWNrU291bmQoKTtcbiAgICAgIHRoaXMuY2F0YWxvZ0NsYXNzZXNWaWV3LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5jYXRhbG9nR2xvc3NhcnlWaWV3LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy50YWJHbG9zc2FyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ2xpY2tTb3VuZCgpO1xuICAgICAgdGhpcy5jYXRhbG9nR2xvc3NhcnlWaWV3LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5jYXRhbG9nQ2xhc3Nlc1ZpZXcuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNvbmNlcHRPay5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ2xpY2tTb3VuZCgpO1xuICAgICAgdGhpcy5kaXNtaXNzQ29uY2VwdCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQb2ludGVyQ29weSgpOiB2b2lkIHtcbiAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICB0aGlzLmluc3BlY3RvckNvbnRyb2xIaW50LnRleHRDb250ZW50ID0gaXNDb2Fyc2VcbiAgICAgID8gJ1RhcCBzdGFyICsgZ2F0ZSwgb3IgZHJhZyBzdGFyIGludG8gZ2F0ZSdcbiAgICAgIDogJ0NsaWNrIHN0YXIgKyBnYXRlLCBkcmFnIHN0YXIsIG9yIHByZXNzIE8gQiBBIEYgRyBLIE0nO1xuICB9XG5cbiAgcHVibGljIHNob3dHYW1lcGxheUh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlU2NyZWVuLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudWlPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlTGFiZWwocGF1c2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5idG5QYXVzZS50ZXh0Q29udGVudCA9IHBhdXNlZCA/ICdSZXN1bWUnIDogJ1BhdXNlJztcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlTGFiZWwobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdBdWRpbzogT2ZmJyA6ICdBdWRpbzogT24nO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZVN0YXRzKFxuICAgIHNjb3JlOiBudW1iZXIsXG4gICAgc29ydGVkQ291bnQ6IG51bWJlcixcbiAgICB1bmxvY2tlZDogU3BlY3RyYWxDbGFzc0lkW10sXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHJhbmsgPSBnZXRSYW5rRm9yU29ydGVkKHNvcnRlZENvdW50KTtcbiAgICB0aGlzLmN1cnJlbnRSYW5rTGV2ZWwgPSByYW5rLmxldmVsO1xuICAgIHRoaXMuaHVkUmFuay50ZXh0Q29udGVudCA9IHJhbmsudGl0bGU7XG4gICAgdGhpcy5odWRTb3J0ZWQudGV4dENvbnRlbnQgPSBTdHJpbmcoc29ydGVkQ291bnQpO1xuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc2NvcmUpO1xuICAgIHRoaXMuaHVkQ2F0YWxvZ0NvdW50LnRleHRDb250ZW50ID0gYCR7dW5sb2NrZWQubGVuZ3RofS83YDtcbiAgICB0aGlzLmluc3BlY3RvclRvb2xUYWcudGV4dENvbnRlbnQgPSBgVG9vbDogJHtyYW5rLnRvb2xOYW1lfWA7XG5cbiAgICB0aGlzLnVubG9ja2VkQ2xhc3NlcyA9IG5ldyBTZXQodW5sb2NrZWQpO1xuICAgIGlmICh0aGlzLmxhc3RTZWxlY3RlZFN0YXIpIHtcbiAgICAgIHRoaXMudXBkYXRlSW5zcGVjdG9yKHRoaXMubGFzdFNlbGVjdGVkU3Rhcik7XG4gICAgfVxuICAgIGlmICh0aGlzLmNhdGFsb2dPcGVuKSB7XG4gICAgICB0aGlzLnJlbmRlckNhdGFsb2coKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlSW5zcGVjdG9yKHN0YXI6IFN0YXJJbnN0YW5jZURhdGEgfCBudWxsKTogdm9pZCB7XG4gICAgdGhpcy5sYXN0U2VsZWN0ZWRTdGFyID0gc3RhcjtcbiAgICBpZiAoIXN0YXIpIHtcbiAgICAgIHRoaXMuaW5zcGVjdG9yTmFtZS50ZXh0Q29udGVudCA9ICdBd2FpdGluZyBTdGFybGlnaHQuLi4nO1xuICAgICAgdGhpcy5pbnNwZWN0b3JTd2F0Y2guc3R5bGUuYmFja2dyb3VuZENvbG9yID0gJyM1ZWU3ZmYnO1xuICAgICAgdGhpcy5pbnNwZWN0b3JTd2F0Y2guc3R5bGUuY29sb3IgPSAnIzVlZTdmZic7XG4gICAgICB0aGlzLmluc3BlY3RvclRlbXAudGV4dENvbnRlbnQgPSAnXHUyMDE0IEsnO1xuICAgICAgdGhpcy5pbnNwZWN0b3JMdW0udGV4dENvbnRlbnQgPSAnXHUyMDE0JztcbiAgICAgIHRoaXMuaW5zcGVjdG9yQ2x1ZS50ZXh0Q29udGVudCA9ICdTdGFycyBhcnJpdmUgYWxvbmcgdGhlIG9ic2VydmF0b3J5IGNvbnZleW9yLic7XG4gICAgICBjb25zdCBjdHggPSB0aGlzLmJhcmNvZGVDYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICAgIGN0eD8uY2xlYXJSZWN0KDAsIDAsIHRoaXMuYmFyY29kZUNhbnZhcy53aWR0aCwgdGhpcy5iYXJjb2RlQ2FudmFzLmhlaWdodCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3Qgc3BlYyA9IFNQRUNUUkFMX0NMQVNTRVNbc3Rhci5zcGVjdHJhbENsYXNzXTtcbiAgICB0aGlzLmluc3BlY3Rvck5hbWUudGV4dENvbnRlbnQgPSBzdGFyLm5hbWU7XG4gICAgdGhpcy5pbnNwZWN0b3JTd2F0Y2guc3R5bGUuYmFja2dyb3VuZENvbG9yID0gc3BlYy5jb2xvckhleDtcbiAgICB0aGlzLmluc3BlY3RvclN3YXRjaC5zdHlsZS5jb2xvciA9IHNwZWMuY29sb3JIZXg7XG4gICAgdGhpcy5pbnNwZWN0b3JUZW1wLnRleHRDb250ZW50ID0gYCR7c3Rhci50ZW1wSy50b0xvY2FsZVN0cmluZygpfSBLYDtcbiAgICB0aGlzLmluc3BlY3Rvckx1bS50ZXh0Q29udGVudCA9IHN0YXIubHVtaW5vc2l0eVRleHQ7XG4gICAgdGhpcy5pbnNwZWN0b3JDbHVlLnRleHRDb250ZW50ID0gc3BlYy5zaG9ydENsdWU7XG5cbiAgICBkcmF3QWJzb3JwdGlvbkJhcmNvZGUodGhpcy5iYXJjb2RlQ2FudmFzLCBzdGFyLnNwZWN0cmFsQ2xhc3MsIHtcbiAgICAgIHNob3dXYXZlbGVuZ3RoUnVsZXI6IHRoaXMuY3VycmVudFJhbmtMZXZlbCA+PSAyLFxuICAgICAgc2hvd0VsZW1lbnRUYWdzOiB0aGlzLmN1cnJlbnRSYW5rTGV2ZWwgPj0gMyxcbiAgICAgIGppdHRlclNlZWQ6IHN0YXIuaml0dGVyU2VlZCxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93RGlzY292ZXJ5VG9hc3QoXG4gICAgc3BlY3RyYWxDbGFzczogU3BlY3RyYWxDbGFzc0lkLFxuICAgIHN0YXJOYW1lOiBzdHJpbmcsXG4gICAgaXNOZXdDbGFzczogYm9vbGVhbixcbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgc3BlYyA9IFNQRUNUUkFMX0NMQVNTRVNbc3BlY3RyYWxDbGFzc107XG4gICAgY29uc3QgaGVhZGVyID0gaXNOZXdDbGFzc1xuICAgICAgPyBgTmV3IENsYXNzIFVubG9ja2VkOiAke3NwZWMudGl0bGV9IWBcbiAgICAgIDogYFNvcnRlZCAke3N0YXJOYW1lfSAtPiAke3NwZWMuaWR9LVR5cGUgR2F0ZSFgO1xuXG4gICAgdGhpcy5zaG93QmFubmVyKFxuICAgICAgJ2Rpc2NvdmVyeScsXG4gICAgICBoZWFkZXIsXG4gICAgICBgRXhvcGxhbmV0IEZvdW5kOiAke3NwZWMuZXhvcGxhbmV0Lm5hbWV9ICgke3NwZWMuZXhvcGxhbmV0Lm9yYml0QXV9KSBcdTIwMTQgJHtzcGVjLmV4b3BsYW5ldC5zdW1tYXJ5fWAsXG4gICAgICBbXG4gICAgICAgIGBHb2xkaWxvY2tzIFpvbmU6ICR7c3BlYy5oYWJpdGFibGVab25lQXV9YCxcbiAgICAgICAgYExpZmVzcGFuOiAke3NwZWMubGlmZXNwYW5MYWJlbH1gLFxuICAgICAgICBgVGVtcDogJHtzcGVjLnRlbXBSYW5nZUxhYmVsfWAsXG4gICAgICBdLFxuICAgICAgNDgwMCxcbiAgICApO1xuICB9XG5cbiAgcHVibGljIHNob3dDb2FjaGluZ1RpcChcbiAgICBzdGFyOiBTdGFySW5zdGFuY2VEYXRhLFxuICAgIGNob3NlbkdhdGU6IFNwZWN0cmFsQ2xhc3NJZCxcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgYWN0dWFsID0gU1BFQ1RSQUxfQ0xBU1NFU1tzdGFyLnNwZWN0cmFsQ2xhc3NdO1xuICAgIGNvbnN0IGNob3NlbiA9IFNQRUNUUkFMX0NMQVNTRVNbY2hvc2VuR2F0ZV07XG4gICAgY29uc3QgaG90dGVyT3JDb29sZXIgPVxuICAgICAgU1BFQ1RSQUxfT1JERVIuaW5kZXhPZihzdGFyLnNwZWN0cmFsQ2xhc3MpIDwgU1BFQ1RSQUxfT1JERVIuaW5kZXhPZihjaG9zZW5HYXRlKVxuICAgICAgICA/IGBob3R0ZXIgdGhhbiAke2Nob3NlbkdhdGV9LXR5cGUgKCR7Y2hvc2VuLnRlbXBSYW5nZUxhYmVsfSlgXG4gICAgICAgIDogYGNvb2xlciB0aGFuICR7Y2hvc2VuR2F0ZX0tdHlwZSAoJHtjaG9zZW4udGVtcFJhbmdlTGFiZWx9KWA7XG5cbiAgICB0aGlzLnNob3dCYW5uZXIoXG4gICAgICAndGlwJyxcbiAgICAgIGBRdWljayBTcGVjdHJhbCBUaXAgXHUyMDE0IFRyeSBBZ2FpbiFgLFxuICAgICAgYCR7c3Rhci5uYW1lfSBpcyAke3N0YXIudGVtcEsudG9Mb2NhbGVTdHJpbmcoKX0gSywgd2hpY2ggaXMgJHtob3R0ZXJPckNvb2xlcn0uIENsdWU6ICR7YWN0dWFsLnNob3J0Q2x1ZX0gTWF0Y2ggaXQgdG8gdGhlICR7YWN0dWFsLmlkfSAoXCIke2FjdHVhbC5tbmVtb25pY1dvcmR9XCIpIGdhdGUhYCxcbiAgICAgIFtgVGFyZ2V0IFRlbXA6ICR7YWN0dWFsLnRlbXBSYW5nZUxhYmVsfWAsIGBLZXkgRmVhdHVyZTogJHthY3R1YWwua2V5U2lnbmF0dXJlfWBdLFxuICAgICAgNTIwMCxcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93QmFubmVyKFxuICAgIGtpbmQ6ICd0aXAnIHwgJ2Rpc2NvdmVyeScsXG4gICAgdGl0bGU6IHN0cmluZyxcbiAgICBib2R5OiBzdHJpbmcsXG4gICAgY2hpcHM6IHN0cmluZ1tdLFxuICAgIGR1cmF0aW9uTXM6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZmVlZGJhY2tUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLmZlZWRiYWNrVGltZXIpO1xuICAgICAgdGhpcy5mZWVkYmFja1RpbWVyID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5mZWVkYmFja1N0YWNrLmlubmVySFRNTCA9ICcnO1xuXG4gICAgY29uc3QgZWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBlbC5jbGFzc05hbWUgPSBgZmVlZGJhY2stYmFubmVyICR7a2luZCA9PT0gJ3RpcCcgPyAnZmVlZGJhY2stdGlwJyA6ICdmZWVkYmFjay1kaXNjb3ZlcnknfWA7XG5cbiAgICBjb25zdCBjb250ZW50ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgY29uc3QgaCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIGguY2xhc3NOYW1lID0gJ2ZlZWRiYWNrLXRpdGxlJztcbiAgICBoLnRleHRDb250ZW50ID0gdGl0bGU7XG4gICAgY29uc3QgcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3AnKTtcbiAgICBwLmNsYXNzTmFtZSA9ICdmZWVkYmFjay1ib2R5JztcbiAgICBwLnRleHRDb250ZW50ID0gYm9keTtcbiAgICBjb250ZW50LmFwcGVuZENoaWxkKGgpO1xuICAgIGNvbnRlbnQuYXBwZW5kQ2hpbGQocCk7XG5cbiAgICBpZiAoY2hpcHMubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgY2hpcFdyYXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNoaXBXcmFwLmNsYXNzTmFtZSA9ICdkaXNjb3ZlcnktY2hpcHMnO1xuICAgICAgZm9yIChjb25zdCB0ZXh0IG9mIGNoaXBzKSB7XG4gICAgICAgIGNvbnN0IHNwYW4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgIHNwYW4uY2xhc3NOYW1lID0gJ2NoaXAnO1xuICAgICAgICBzcGFuLnRleHRDb250ZW50ID0gdGV4dDtcbiAgICAgICAgY2hpcFdyYXAuYXBwZW5kQ2hpbGQoc3Bhbik7XG4gICAgICB9XG4gICAgICBjb250ZW50LmFwcGVuZENoaWxkKGNoaXBXcmFwKTtcbiAgICB9XG5cbiAgICBjb25zdCBjbG9zZUJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgIGNsb3NlQnRuLmNsYXNzTmFtZSA9ICdidG4tc2Vjb25kYXJ5JztcbiAgICBjbG9zZUJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgY2xvc2VCdG4udGV4dENvbnRlbnQgPSAnXHUwMEQ3JztcbiAgICBjbG9zZUJ0bi5zZXRBdHRyaWJ1dGUoJ2FyaWEtbGFiZWwnLCAnRGlzbWlzcyBtZXNzYWdlJyk7XG4gICAgY2xvc2VCdG4uc3R5bGUubWluSGVpZ2h0ID0gJzMycHgnO1xuICAgIGNsb3NlQnRuLnN0eWxlLnBhZGRpbmcgPSAnNHB4IDEwcHgnO1xuICAgIGNsb3NlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5mZWVkYmFja1N0YWNrLmlubmVySFRNTCA9ICcnO1xuICAgIH0pO1xuXG4gICAgZWwuYXBwZW5kQ2hpbGQoY29udGVudCk7XG4gICAgZWwuYXBwZW5kQ2hpbGQoY2xvc2VCdG4pO1xuICAgIHRoaXMuZmVlZGJhY2tTdGFjay5hcHBlbmRDaGlsZChlbCk7XG5cbiAgICB0aGlzLmZlZWRiYWNrVGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLmZlZWRiYWNrU3RhY2suaW5uZXJIVE1MID0gJyc7XG4gICAgICB0aGlzLmZlZWRiYWNrVGltZXIgPSBudWxsO1xuICAgIH0sIGR1cmF0aW9uTXMpO1xuICB9XG5cbiAgcHVibGljIGVucXVldWVDb25jZXB0KHBheWxvYWQ6IENvbmNlcHREaWFsb2dQYXlsb2FkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYWN0aXZlQ29uY2VwdD8uaWQgPT09IHBheWxvYWQuaWQpIHJldHVybjtcbiAgICBpZiAodGhpcy5jb25jZXB0UXVldWUuc29tZSgoYykgPT4gYy5pZCA9PT0gcGF5bG9hZC5pZCkpIHJldHVybjtcbiAgICB0aGlzLmNvbmNlcHRRdWV1ZS5wdXNoKHBheWxvYWQpO1xuICAgIGlmICghdGhpcy5hY3RpdmVDb25jZXB0ICYmICF0aGlzLmNhdGFsb2dPcGVuKSB7XG4gICAgICB0aGlzLnByZXNlbnROZXh0Q29uY2VwdCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcHJlc2VudE5leHRDb25jZXB0KCk6IHZvaWQge1xuICAgIGNvbnN0IG5leHQgPSB0aGlzLmNvbmNlcHRRdWV1ZS5zaGlmdCgpO1xuICAgIGlmICghbmV4dCkge1xuICAgICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gbnVsbDtcbiAgICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Nb2RhbE9wZW5DaGFuZ2UodGhpcy5jYXRhbG9nT3Blbik7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gbmV4dDtcbiAgICB0aGlzLmNvbmNlcHRCYWRnZS50ZXh0Q29udGVudCA9IG5leHQuYmFkZ2U7XG4gICAgdGhpcy5jb25jZXB0VGl0bGUudGV4dENvbnRlbnQgPSBuZXh0LnRpdGxlO1xuICAgIHRoaXMuY29uY2VwdEJvZHkudGV4dENvbnRlbnQgPSBuZXh0LmJvZHk7XG4gICAgdGhpcy5jb25jZXB0Q2FsbG91dC50ZXh0Q29udGVudCA9IG5leHQuY2FsbG91dDtcbiAgICB0aGlzLmNvbmNlcHRPay50ZXh0Q29udGVudCA9IG5leHQuYnV0dG9uTGFiZWwgPz8gJ0dvdCBJdCEnO1xuICAgIHRoaXMuY29uY2VwdE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uTW9kYWxPcGVuQ2hhbmdlKHRydWUpO1xuICB9XG5cbiAgcHVibGljIGRpc21pc3NDb25jZXB0KCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5hY3RpdmVDb25jZXB0KSByZXR1cm47XG4gICAgdGhpcy5hY3RpdmVDb25jZXB0ID0gbnVsbDtcbiAgICBpZiAodGhpcy5jb25jZXB0UXVldWUubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy5wcmVzZW50TmV4dENvbmNlcHQoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbk1vZGFsT3BlbkNoYW5nZSh0aGlzLmNhdGFsb2dPcGVuKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZGlzbWlzc0FueU1vZGFsKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmNhdGFsb2dPcGVuKSB7XG4gICAgICB0aGlzLmNsb3NlQ2F0YWxvZygpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5hY3RpdmVDb25jZXB0KSB7XG4gICAgICB0aGlzLmRpc21pc3NDb25jZXB0KCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGlzTW9kYWxPcGVuKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmNhdGFsb2dPcGVuIHx8IHRoaXMuYWN0aXZlQ29uY2VwdCAhPT0gbnVsbDtcbiAgfVxuXG4gIHB1YmxpYyBvcGVuQ2F0YWxvZygpOiB2b2lkIHtcbiAgICB0aGlzLnJlbmRlckNhdGFsb2coKTtcbiAgICB0aGlzLmNhdGFsb2dPcGVuID0gdHJ1ZTtcbiAgICB0aGlzLmNhdGFsb2dNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vbk1vZGFsT3BlbkNoYW5nZSh0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyBjbG9zZUNhdGFsb2coKTogdm9pZCB7XG4gICAgdGhpcy5jYXRhbG9nT3BlbiA9IGZhbHNlO1xuICAgIHRoaXMuY2F0YWxvZ01vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIGlmICh0aGlzLmFjdGl2ZUNvbmNlcHQgPT09IG51bGwgJiYgdGhpcy5jb25jZXB0UXVldWUubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy5wcmVzZW50TmV4dENvbmNlcHQoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Nb2RhbE9wZW5DaGFuZ2UodGhpcy5hY3RpdmVDb25jZXB0ICE9PSBudWxsKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNhdGFsb2coKTogdm9pZCB7XG4gICAgdGhpcy5jYXRhbG9nQ2xhc3Nlc1ZpZXcuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBpZCBvZiBTUEVDVFJBTF9PUkRFUikge1xuICAgICAgY29uc3Qgc3BlYyA9IFNQRUNUUkFMX0NMQVNTRVNbaWRdO1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLnVubG9ja2VkQ2xhc3Nlcy5oYXMoaWQpO1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSBgY2F0YWxvZy1pdGVtJHt1bmxvY2tlZCA/ICcnIDogJyBsb2NrZWQnfWA7XG5cbiAgICAgIGNvbnN0IGhlYWQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGhlYWQuY2xhc3NOYW1lID0gJ2NhdGFsb2ctaXRlbS1oZWFkJztcblxuICAgICAgY29uc3QgYmFkZ2UgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBiYWRnZS5jbGFzc05hbWUgPSAnY2xhc3MtYmFkZ2UnO1xuICAgICAgYmFkZ2Uuc3R5bGUuYmFja2dyb3VuZCA9IHNwZWMuY29sb3JIZXg7XG4gICAgICBiYWRnZS50ZXh0Q29udGVudCA9IGAke3NwZWMuaWR9IFx1MDBCNyBcIiR7c3BlYy5tbmVtb25pY1dvcmR9XCJgO1xuXG4gICAgICBjb25zdCB0ZW1wID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgdGVtcC5zdHlsZS5mb250U2l6ZSA9ICcxM3B4JztcbiAgICAgIHRlbXAuc3R5bGUuY29sb3IgPSAnI2E2YmRkZic7XG4gICAgICB0ZW1wLnRleHRDb250ZW50ID0gc3BlYy50ZW1wUmFuZ2VMYWJlbDtcblxuICAgICAgaGVhZC5hcHBlbmRDaGlsZChiYWRnZSk7XG4gICAgICBoZWFkLmFwcGVuZENoaWxkKHRlbXApO1xuICAgICAgY2FyZC5hcHBlbmRDaGlsZChoZWFkKTtcblxuICAgICAgY29uc3QgbWluaUJhciA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2NhbnZhcycpO1xuICAgICAgbWluaUJhci53aWR0aCA9IDIyMDtcbiAgICAgIG1pbmlCYXIuaGVpZ2h0ID0gMjg7XG4gICAgICBtaW5pQmFyLnN0eWxlLndpZHRoID0gJzEwMCUnO1xuICAgICAgbWluaUJhci5zdHlsZS5oZWlnaHQgPSAnMjRweCc7XG4gICAgICBtaW5pQmFyLnN0eWxlLmJvcmRlclJhZGl1cyA9ICc2cHgnO1xuICAgICAgZHJhd0Fic29ycHRpb25CYXJjb2RlKG1pbmlCYXIsIGlkLCB7XG4gICAgICAgIHNob3dXYXZlbGVuZ3RoUnVsZXI6IGZhbHNlLFxuICAgICAgICBzaG93RWxlbWVudFRhZ3M6IGZhbHNlLFxuICAgICAgfSk7XG4gICAgICBjYXJkLmFwcGVuZENoaWxkKG1pbmlCYXIpO1xuXG4gICAgICBpZiAodW5sb2NrZWQpIHtcbiAgICAgICAgY29uc3QgbGluZXMgPSBbXG4gICAgICAgICAgYDxzdHJvbmc+JHtzcGVjLnRpdGxlfTwvc3Ryb25nPmAsXG4gICAgICAgICAgYDxzdHJvbmc+QmFyY29kZTo8L3N0cm9uZz4gJHtzcGVjLmtleVNpZ25hdHVyZX1gLFxuICAgICAgICAgIGA8c3Ryb25nPkxpZmVzcGFuOjwvc3Ryb25nPiAke3NwZWMubGlmZXNwYW5MYWJlbH1gLFxuICAgICAgICAgIGA8c3Ryb25nPkdvbGRpbG9ja3MgWm9uZTo8L3N0cm9uZz4gJHtzcGVjLmhhYml0YWJsZVpvbmVBdX1gLFxuICAgICAgICAgIGA8c3Ryb25nPkV4b3BsYW5ldDo8L3N0cm9uZz4gJHtzcGVjLmV4b3BsYW5ldC5uYW1lfSAoJHtzcGVjLmV4b3BsYW5ldC5vcmJpdEF1fSlgLFxuICAgICAgICBdO1xuICAgICAgICBmb3IgKGNvbnN0IGh0bWwgb2YgbGluZXMpIHtcbiAgICAgICAgICBjb25zdCBkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgICAgZC5jbGFzc05hbWUgPSAnY2F0YWxvZy1zdGF0JztcbiAgICAgICAgICBkLmlubmVySFRNTCA9IGh0bWw7XG4gICAgICAgICAgY2FyZC5hcHBlbmRDaGlsZChkKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBkLmNsYXNzTmFtZSA9ICdjYXRhbG9nLXN0YXQnO1xuICAgICAgICBkLnRleHRDb250ZW50ID0gYFNvcnQgYW4gJHtzcGVjLmlkfS10eXBlIHN0YXIgKCR7c3BlYy50ZW1wUmFuZ2VMYWJlbH0pIHRvIHVubG9jayBpdHMgR29sZGlsb2NrcyB6b25lIGFuZCBleG9wbGFuZXQgY2FyZCFgO1xuICAgICAgICBjYXJkLmFwcGVuZENoaWxkKGQpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmNhdGFsb2dDbGFzc2VzVmlldy5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckdsb3NzYXJ5KCk6IHZvaWQge1xuICAgIHRoaXMuY2F0YWxvZ0dsb3NzYXJ5Vmlldy5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgR0xPU1NBUllfVEVSTVMpIHtcbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gJ2dsb3NzYXJ5LWNhcmQnO1xuICAgICAgY29uc3QgaDQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdoNCcpO1xuICAgICAgaDQudGV4dENvbnRlbnQgPSBpdGVtLnRlcm07XG4gICAgICBjb25zdCBwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgncCcpO1xuICAgICAgcC50ZXh0Q29udGVudCA9IGl0ZW0uZGVmaW5pdGlvbjtcbiAgICAgIGNhcmQuYXBwZW5kQ2hpbGQoaDQpO1xuICAgICAgY2FyZC5hcHBlbmRDaGlsZChwKTtcbiAgICAgIHRoaXMuY2F0YWxvZ0dsb3NzYXJ5Vmlldy5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDRVosTUFBTSxpQkFBb0MsQ0FBQyxLQUFLLEtBQUssS0FBSyxLQUFLLEtBQUssS0FBSyxHQUFHO0FBRTVFLE1BQU0sbUJBQStEO0FBQUEsSUFDMUUsR0FBRztBQUFBLE1BQ0QsSUFBSTtBQUFBLE1BQ0osY0FBYztBQUFBLE1BQ2QsT0FBTztBQUFBLE1BQ1AsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFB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
