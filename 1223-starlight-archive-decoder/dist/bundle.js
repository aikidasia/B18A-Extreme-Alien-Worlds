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

  // ../tmp/pf-build-phaser-shim-Hk06db/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-Hk06db/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/data/catalogData.ts
  var STAR_COLORS = {
    M: 15228234,
    // Red Dwarf
    K: 15900491,
    // Orange Dwarf
    G: 16242277,
    // Sun-like Yellow
    F: 16773304
    // Yellow-White
  };
  var EXOPLANET_CARDS = {
    // === SHIFT 1: KEPLER & DISCOVERY LETTERS + TRICK 'a' ===
    "kepler-186f": {
      id: "kepler-186f",
      designation: "Kepler-186f",
      prefix: "Kepler",
      starNumber: "186",
      letter: "f",
      isTrickStar: false,
      discoveryOrder: 5,
      orbitIndex: 5,
      totalOrbits: 5,
      starType: "Red Dwarf (M-type)",
      starColor: STAR_COLORS.M,
      planetColor: 4955347,
      shortNote: "5th planet discovered in system \u2022 Habitable zone",
      factOnCorrect: 'Kepler-186f was the first Earth-sized planet found in a star\u2019s habitable zone! Letter "f" = 5th planet discovered.',
      surveyGroup: "space"
    },
    "kepler-22b": {
      id: "kepler-22b",
      designation: "Kepler-22b",
      prefix: "Kepler",
      starNumber: "22",
      letter: "b",
      isTrickStar: false,
      discoveryOrder: 1,
      orbitIndex: 1,
      totalOrbits: 1,
      starType: "Sun-like (G-type)",
      starColor: STAR_COLORS.G,
      planetColor: 3909792,
      shortNote: "1st planet discovered around star Kepler-22",
      factOnCorrect: 'Correct! Lowercase "b" always marks the 1st planet discovered around a star \u2014 never "a"!',
      surveyGroup: "space"
    },
    "kepler-186a": {
      id: "kepler-186a",
      designation: "Kepler-186a",
      prefix: "Kepler",
      starNumber: "186",
      letter: "a",
      isTrickStar: true,
      discoveryOrder: 0,
      orbitIndex: 0,
      totalOrbits: 5,
      starType: "Red Dwarf (M-type)",
      starColor: STAR_COLORS.M,
      planetColor: STAR_COLORS.M,
      shortNote: 'Catalog check: Ends in lowercase "a"!',
      factOnCorrect: 'Sharp eyes! There is never a "Kepler-186a" planet \u2014 lowercase "a" belongs to the host star itself.',
      surveyGroup: "space"
    },
    "kepler-452b": {
      id: "kepler-452b",
      designation: "Kepler-452b",
      prefix: "Kepler",
      starNumber: "452",
      letter: "b",
      isTrickStar: false,
      discoveryOrder: 1,
      orbitIndex: 1,
      totalOrbits: 2,
      starType: "Sun-like (G-type)",
      starColor: STAR_COLORS.G,
      planetColor: 6071922,
      shortNote: "385-day orbit around a Sun-like star",
      factOnCorrect: "Kepler-452b orbits a G-type star very similar to our Sun, spotted by NASA\u2019s Kepler Space Telescope.",
      surveyGroup: "space"
    },
    "kepler-11c": {
      id: "kepler-11c",
      designation: "Kepler-11c",
      prefix: "Kepler",
      starNumber: "11",
      letter: "c",
      isTrickStar: false,
      discoveryOrder: 2,
      orbitIndex: 2,
      totalOrbits: 6,
      starType: "Sun-like (G-type)",
      starColor: STAR_COLORS.G,
      planetColor: 8031943,
      shortNote: "2nd planet discovered in a compact 6-planet system",
      factOnCorrect: 'Kepler-11c is the 2nd planet ("c") in one of the most tightly packed planetary systems ever found.',
      surveyGroup: "space"
    },
    "kepler-62e": {
      id: "kepler-62e",
      designation: "Kepler-62e",
      prefix: "Kepler",
      starNumber: "62",
      letter: "e",
      isTrickStar: false,
      discoveryOrder: 4,
      orbitIndex: 4,
      totalOrbits: 5,
      starType: "Orange Dwarf (K-type)",
      starColor: STAR_COLORS.K,
      planetColor: 5023433,
      shortNote: "4th planet discovered \u2022 Possible ocean world",
      factOnCorrect: 'Letter "e" = 4th planet discovered around Kepler-62 (b=1st, c=2nd, d=3rd, e=4th).',
      surveyGroup: "space"
    },
    "kepler-90a": {
      id: "kepler-90a",
      designation: "Kepler-90a",
      prefix: "Kepler",
      starNumber: "90",
      letter: "a",
      isTrickStar: true,
      discoveryOrder: 0,
      orbitIndex: 0,
      totalOrbits: 8,
      starType: "Sun-like (G-type)",
      starColor: STAR_COLORS.G,
      planetColor: STAR_COLORS.G,
      shortNote: 'Catalog check: Ends in lowercase "a"!',
      factOnCorrect: 'Nice catch! Kepler-90 has 8 planets (b through i), so "a" is the star at the center!',
      surveyGroup: "space"
    },
    "kepler-16b": {
      id: "kepler-16b",
      designation: "Kepler-16b",
      prefix: "Kepler",
      starNumber: "16",
      letter: "b",
      isTrickStar: false,
      discoveryOrder: 1,
      orbitIndex: 1,
      totalOrbits: 1,
      starType: "Orange Dwarf (K-type)",
      starColor: STAR_COLORS.K,
      planetColor: 13207643,
      shortNote: "Circumbinary planet orbiting TWO stars!",
      factOnCorrect: 'Kepler-16b orbits a pair of stars \u2014 a real-world "double sunset" world found by Kepler!',
      surveyGroup: "space"
    },
    // === SHIFT 2: TESS / TOI + KEPLER ===
    "toi-700d": {
      id: "toi-700d",
      designation: "TOI-700d",
      prefix: "TOI",
      starNumber: "700",
      letter: "d",
      isTrickStar: false,
      discoveryOrder: 3,
      orbitIndex: 4,
      // 4th from star even though discovered 3rd (TOI-700e was found later, closer in!)
      totalOrbits: 4,
      starType: "Red Dwarf (M-type)",
      starColor: STAR_COLORS.M,
      planetColor: 5089420,
      shortNote: 'Discovered 3rd ("d"), orbits 4th out from star!',
      factOnCorrect: "TOI-700d is TESS\u2019s first Earth-sized habitable-zone world \u2014 and TOI-700e orbits closer in because letters follow discovery order, not distance!",
      surveyGroup: "space"
    },
    "toi-700e": {
      id: "toi-700e",
      designation: "TOI-700e",
      prefix: "TOI",
      starNumber: "700",
      letter: "e",
      isTrickStar: false,
      discoveryOrder: 4,
      orbitIndex: 3,
      // Discovered 4th ("e"), orbits 3rd (between c and d)!
      totalOrbits: 4,
      starType: "Red Dwarf (M-type)",
      starColor: STAR_COLORS.M,
      planetColor: 6795406,
      shortNote: 'Discovered 4th ("e"), sits INSIDE planet d\u2019s orbit!',
      factOnCorrect: 'Great decode! TOI-700e was found AFTER planet d, so it got letter "e" even though it orbits closer to the star!',
      surveyGroup: "space"
    },
    "toi-1452b": {
      id: "toi-1452b",
      designation: "TOI-1452b",
      prefix: "TOI",
      starNumber: "1452",
      letter: "b",
      isTrickStar: false,
      discoveryOrder: 1,
      orbitIndex: 1,
      totalOrbits: 1,
      starType: "Red Dwarf (M-type)",
      starColor: STAR_COLORS.M,
      planetColor: 3901124,
      shortNote: "TESS Object of Interest \u2022 Deep ocean candidate",
      factOnCorrect: 'TOI stands for "TESS Object of Interest" \u2014 a planet candidate flagged by NASA\u2019s all-sky TESS space telescope.',
      surveyGroup: "space"
    },
    "toi-270c": {
      id: "toi-270c",
      designation: "TOI-270c",
      prefix: "TOI",
      starNumber: "270",
      letter: "c",
      isTrickStar: false,
      discoveryOrder: 2,
      orbitIndex: 2,
      totalOrbits: 3,
      starType: "Red Dwarf (M-type)",
      starColor: STAR_COLORS.M,
      planetColor: 8165329,
      shortNote: "2nd planet discovered \u2022 Mini-Neptune nearby",
      factOnCorrect: "TESS specializes in scanning nearby bright Red Dwarfs like TOI-270, only 73 light-years away.",
      surveyGroup: "space"
    },
    "toi-700a": {
      id: "toi-700a",
      designation: "TOI-700a",
      prefix: "TOI",
      starNumber: "700",
      letter: "a",
      isTrickStar: true,
      discoveryOrder: 0,
      orbitIndex: 0,
      totalOrbits: 4,
      starType: "Red Dwarf (M-type)",
      starColor: STAR_COLORS.M,
      planetColor: STAR_COLORS.M,
      shortNote: 'Catalog check: Ends in lowercase "a"!',
      factOnCorrect: "Caught it! TOI-700a refers to the Red Dwarf star itself, not one of its four planets (b, c, d, e).",
      surveyGroup: "space"
    },
    "kepler-442b": {
      id: "kepler-442b",
      designation: "Kepler-442b",
      prefix: "Kepler",
      starNumber: "442",
      letter: "b",
      isTrickStar: false,
      discoveryOrder: 1,
      orbitIndex: 1,
      totalOrbits: 1,
      starType: "Orange Dwarf (K-type)",
      starColor: STAR_COLORS.K,
      planetColor: 5940862,
      shortNote: "Rocky super-Earth around a steady K-type star",
      factOnCorrect: "Kepler-442b belongs in the Kepler bin \u2014 Orange Dwarf (K-type) stars shine steadily for tens of billions of years!",
      surveyGroup: "space"
    },
    "toi-1338b": {
      id: "toi-1338b",
      designation: "TOI-1338b",
      prefix: "TOI",
      starNumber: "1338",
      letter: "b",
      isTrickStar: false,
      discoveryOrder: 1,
      orbitIndex: 1,
      totalOrbits: 2,
      starType: "Sun-like (G-type)",
      starColor: STAR_COLORS.G,
      planetColor: 14259888,
      shortNote: "Spotted by a high school intern using TESS data!",
      factOnCorrect: "Fun fact: TOI-1338b was discovered by a 17-year-old NASA intern inspecting TESS light curves!",
      surveyGroup: "space"
    },
    "kepler-10b": {
      id: "kepler-10b",
      designation: "Kepler-10b",
      prefix: "Kepler",
      starNumber: "10",
      letter: "b",
      isTrickStar: false,
      discoveryOrder: 1,
      orbitIndex: 1,
      totalOrbits: 2,
      starType: "Sun-like (G-type)",
      starColor: STAR_COLORS.G,
      planetColor: 14248760,
      shortNote: "1st confirmed rocky planet found by Kepler",
      factOnCorrect: "Kepler-10b orbits so close to its star that one year lasts less than 21 Earth hours!",
      surveyGroup: "space"
    },
    // === SHIFT 3: GROUND SURVEYS (WASP & TRAPPIST) ===
    "wasp-12b": {
      id: "wasp-12b",
      designation: "WASP-12b",
      prefix: "WASP",
      starNumber: "12",
      letter: "b",
      isTrickStar: false,
      discoveryOrder: 1,
      orbitIndex: 1,
      totalOrbits: 1,
      starType: "Yellow-White (F-type)",
      starColor: STAR_COLORS.F,
      planetColor: 11881274,
      shortNote: "Ultra-hot Jupiter stretched into an egg shape",
      factOnCorrect: "WASP (Wide Angle Search for Planets) uses robotic ground cameras to catch giant Hot Jupiters like WASP-12b!",
      surveyGroup: "ground"
    },
    "trappist-1e": {
      id: "trappist-1e",
      designation: "TRAPPIST-1e",
      prefix: "TRAPPIST",
      starNumber: "1",
      letter: "e",
      isTrickStar: false,
      discoveryOrder: 4,
      orbitIndex: 4,
      totalOrbits: 7,
      starType: "Ultra-Cool Red Dwarf (M8V)",
      starColor: STAR_COLORS.M,
      planetColor: 4891573,
      shortNote: '4th planet ("e") of 7 Earth-sized worlds!',
      factOnCorrect: "TRAPPIST is a ground-based robotic telescope in Chile & Morocco that discovered 7 Earth-sized worlds around one tiny star!",
      surveyGroup: "ground"
    },
    "trappist-1d": {
      id: "trappist-1d",
      designation: "TRAPPIST-1d",
      prefix: "TRAPPIST",
      starNumber: "1",
      letter: "d",
      isTrickStar: false,
      discoveryOrder: 3,
      orbitIndex: 3,
      totalOrbits: 7,
      starType: "Ultra-Cool Red Dwarf (M8V)",
      starColor: STAR_COLORS.M,
      planetColor: 9155963,
      shortNote: '3rd planet ("d") \u2022 Compact rocky world',
      factOnCorrect: "All 7 TRAPPIST-1 planets (b through h) orbit closer to their tiny star than Mercury orbits our Sun.",
      surveyGroup: "ground"
    },
    "wasp-39b": {
      id: "wasp-39b",
      designation: "WASP-39b",
      prefix: "WASP",
      starNumber: "39",
      letter: "b",
      isTrickStar: false,
      discoveryOrder: 1,
      orbitIndex: 1,
      totalOrbits: 1,
      starType: "Sun-like (G-type)",
      starColor: STAR_COLORS.G,
      planetColor: 13737810,
      shortNote: "Puffy Saturn-mass planet \u2022 Ground survey find",
      factOnCorrect: "First found by the ground-based WASP survey, WASP-39b later had carbon dioxide detected in its sky!",
      surveyGroup: "ground"
    },
    "trappist-1a": {
      id: "trappist-1a",
      designation: "TRAPPIST-1a",
      prefix: "TRAPPIST",
      starNumber: "1",
      letter: "a",
      isTrickStar: true,
      discoveryOrder: 0,
      orbitIndex: 0,
      totalOrbits: 7,
      starType: "Ultra-Cool Red Dwarf (M8V)",
      starColor: STAR_COLORS.M,
      planetColor: STAR_COLORS.M,
      shortNote: 'Catalog check: Ends in lowercase "a"!',
      factOnCorrect: "Spot on! TRAPPIST-1a is the ultra-cool Red Dwarf star itself \u2014 barely larger than Jupiter!",
      surveyGroup: "ground"
    },
    "wasp-121b": {
      id: "wasp-121b",
      designation: "WASP-121b",
      prefix: "WASP",
      starNumber: "121",
      letter: "b",
      isTrickStar: false,
      discoveryOrder: 1,
      orbitIndex: 1,
      totalOrbits: 1,
      starType: "Yellow-White (F-type)",
      starColor: STAR_COLORS.F,
      planetColor: 13195890,
      shortNote: "Glowing hot gas giant with metal clouds",
      factOnCorrect: "WASP-121b was caught by the ground-based WASP survey \u2014 its dayside is hot enough to vaporize iron!",
      surveyGroup: "ground"
    },
    "trappist-1g": {
      id: "trappist-1g",
      designation: "TRAPPIST-1g",
      prefix: "TRAPPIST",
      starNumber: "1",
      letter: "g",
      isTrickStar: false,
      discoveryOrder: 6,
      orbitIndex: 6,
      totalOrbits: 7,
      starType: "Ultra-Cool Red Dwarf (M8V)",
      starColor: STAR_COLORS.M,
      planetColor: 6065604,
      shortNote: '6th planet ("g") \u2022 Largest in the TRAPPIST-1 system',
      factOnCorrect: 'Letter "g" = 6th planet (b=1, c=2, d=3, e=4, f=5, g=6), found by the TRAPPIST ground survey!',
      surveyGroup: "ground"
    },
    // === SHIFT 4: CLASSIC STAR CATALOGS (HD & GJ) ===
    "hd-209458b": {
      id: "hd-209458b",
      designation: "HD 209458b",
      prefix: "HD",
      starNumber: "209458",
      letter: "b",
      isTrickStar: false,
      discoveryOrder: 1,
      orbitIndex: 1,
      totalOrbits: 1,
      starType: "Sun-like (G-type)",
      starColor: STAR_COLORS.G,
      planetColor: 5208260,
      shortNote: "Henry Draper star catalog \u2022 1st transiting exoplanet",
      factOnCorrect: "HD stands for the Henry Draper Catalog \u2014 a century-old star list! HD 209458b was the first planet ever seen transiting its star.",
      surveyGroup: "catalog"
    },
    "gj-1214b": {
      id: "gj-1214b",
      designation: "GJ 1214b",
      prefix: "GJ",
      starNumber: "1214",
      letter: "b",
      isTrickStar: false,
      discoveryOrder: 1,
      orbitIndex: 1,
      totalOrbits: 1,
      starType: "Red Dwarf (M-type)",
      starColor: STAR_COLORS.M,
      planetColor: 6465720,
      shortNote: "Gliese-Jahrei\xDF nearby star \u2022 Steamy water-world",
      factOnCorrect: "GJ stands for Gliese-Jahrei\xDF, a classic catalog of our closest neighboring stars within ~80 light-years!",
      surveyGroup: "catalog"
    },
    "hd-189733b": {
      id: "hd-189733b",
      designation: "HD 189733b",
      prefix: "HD",
      starNumber: "189733",
      letter: "b",
      isTrickStar: false,
      discoveryOrder: 1,
      orbitIndex: 1,
      totalOrbits: 1,
      starType: "Orange Dwarf (K-type)",
      starColor: STAR_COLORS.K,
      planetColor: 2910392,
      shortNote: "Deep cobalt-blue gas giant \u2022 Henry Draper star",
      factOnCorrect: "HD 189733b gets its name from the classic Henry Draper (HD) star catalog \u2014 its deep blue sky rains sideways silicate glass!",
      surveyGroup: "catalog"
    },
    "gj-667cc": {
      id: "gj-667cc",
      designation: "GJ 667Cc",
      prefix: "GJ",
      starNumber: "667C",
      letter: "c",
      isTrickStar: false,
      discoveryOrder: 2,
      orbitIndex: 2,
      totalOrbits: 3,
      starType: "Red Dwarf (M-type)",
      starColor: STAR_COLORS.M,
      planetColor: 13204308,
      shortNote: 'Capital "C" = 3rd star; lowercase "c" = 2nd planet!',
      factOnCorrect: 'Pro-level decode! In GJ 667Cc, capital "C" names the 3rd star in a triple-star system, and lowercase "c" is its 2nd planet!',
      surveyGroup: "catalog"
    },
    "gj-1214a": {
      id: "gj-1214a",
      designation: "GJ 1214a",
      prefix: "GJ",
      starNumber: "1214",
      letter: "a",
      isTrickStar: true,
      discoveryOrder: 0,
      orbitIndex: 0,
      totalOrbits: 1,
      starType: "Red Dwarf (M-type)",
      starColor: STAR_COLORS.M,
      planetColor: STAR_COLORS.M,
      shortNote: 'Catalog check: Ends in lowercase "a"!',
      factOnCorrect: 'Eagle eyes! Lowercase "a" always belongs to the star \u2014 even in classic catalogs like Gliese-Jahrei\xDF (GJ).',
      surveyGroup: "catalog"
    },
    "hd-40307g": {
      id: "hd-40307g",
      designation: "HD 40307g",
      prefix: "HD",
      starNumber: "40307",
      letter: "g",
      isTrickStar: false,
      discoveryOrder: 6,
      orbitIndex: 6,
      totalOrbits: 6,
      starType: "Orange Dwarf (K-type)",
      starColor: STAR_COLORS.K,
      planetColor: 7054979,
      shortNote: '6th planet ("g") around a nearby Henry Draper star',
      factOnCorrect: "HD 40307g is a super-Earth in the habitable zone of a K-type star from the Henry Draper catalog.",
      surveyGroup: "catalog"
    },
    "gj-357d": {
      id: "gj-357d",
      designation: "GJ 357d",
      prefix: "GJ",
      starNumber: "357",
      letter: "d",
      isTrickStar: false,
      discoveryOrder: 3,
      orbitIndex: 3,
      totalOrbits: 3,
      starType: "Red Dwarf (M-type)",
      starColor: STAR_COLORS.M,
      planetColor: 6067896,
      shortNote: '3rd planet ("d") \u2022 Nearby Gliese star 31 ly away',
      factOnCorrect: "GJ 357d orbits a nearby Red Dwarf in the Gliese-Jahrei\xDF catalog \u2014 just 31 light-years from Earth!",
      surveyGroup: "catalog"
    },
    "wasp-17b": {
      id: "wasp-17b",
      designation: "WASP-17b",
      prefix: "WASP",
      starNumber: "17",
      letter: "b",
      isTrickStar: false,
      discoveryOrder: 1,
      orbitIndex: 1,
      totalOrbits: 1,
      starType: "Yellow-White (F-type)",
      starColor: STAR_COLORS.F,
      planetColor: 10185673,
      shortNote: "Orbits BACKWARDS around its host star!",
      factOnCorrect: "WASP-17b was the first planet discovered with a retrograde (backwards) orbit, spotted by the ground-based WASP survey.",
      surveyGroup: "ground"
    }
  };
  var BINS = {
    space: {
      id: "space",
      title: "Space Telescopes",
      subtitle: "Kepler \u2022 TOI (TESS)",
      spriteKey: "badge_space",
      accentColor: 2976936,
      hotkey: "1",
      accepts: (c) => !c.isTrickStar && c.surveyGroup === "space"
    },
    kepler: {
      id: "kepler",
      title: "Kepler Space",
      subtitle: "Prefix: Kepler-",
      spriteKey: "badge_space",
      accentColor: 2976936,
      hotkey: "1",
      accepts: (c) => !c.isTrickStar && c.prefix === "Kepler"
    },
    tess: {
      id: "tess",
      title: "TESS / TOI",
      subtitle: "Prefix: TOI-",
      spriteKey: "badge_space",
      accentColor: 2853502,
      hotkey: "2",
      accepts: (c) => !c.isTrickStar && c.prefix === "TOI"
    },
    ground: {
      id: "ground",
      title: "Ground Surveys",
      subtitle: "WASP \u2022 TRAPPIST",
      spriteKey: "badge_ground",
      accentColor: 2853502,
      hotkey: "2",
      accepts: (c) => !c.isTrickStar && c.surveyGroup === "ground"
    },
    catalog: {
      id: "catalog",
      title: "Star Catalogs",
      subtitle: "HD \u2022 GJ (Gliese)",
      spriteKey: "badge_catalog",
      accentColor: 10904358,
      hotkey: "3",
      accepts: (c) => !c.isTrickStar && c.surveyGroup === "catalog"
    },
    star_reject: {
      id: "star_reject",
      title: "Star Tray ('a')",
      subtitle: "Not a Planet!",
      spriteKey: "badge_star_reject",
      accentColor: 12073794,
      hotkey: "4",
      accepts: (c) => c.isTrickStar
    }
  };
  var FIELD_GUIDES = [
    {
      id: "letters",
      title: 'Why Is There Never a Planet "a"?',
      kicker: "Core Rule \u2022 Discovery Letters",
      spriteKey: "badge_star_reject",
      summary: 'Astronomers reserve lowercase "a" (or capital A) for the host STAR itself. The first planet discovered around a star gets lowercase "b", the second gets "c", then "d, e, f, g, h"...',
      howToSpot: 'Important twist: Letters follow the ORDER OF DISCOVERY, not distance from the star! If a card ends in lowercase "a" (like Kepler-186a), it is a trick Star card \u2014 flag it and send it to the Star Tray.',
      exampleCode: "Kepler-186f",
      exampleBreakdown: {
        prefix: "Kepler",
        prefixLabel: "Telescope",
        number: "186",
        numberLabel: "Star #",
        letter: "f",
        letterLabel: "5th planet found"
      },
      unlockShift: 1
    },
    {
      id: "kepler",
      title: "Kepler Space Telescope",
      kicker: "Space Survey \u2022 2009\u20132018",
      spriteKey: "badge_space",
      summary: 'NASA\u2019s Kepler Space Telescope stared at a patch of over 150,000 stars, watching for tiny dips in starlight when planets crossed in front ("transits"). It discovered over 2,600 confirmed exoplanets!',
      howToSpot: 'Look for the prefix "Kepler-" followed by a star number and a planet letter (b\u2013i). Route confirmed planets to the Space Telescopes / Kepler bin.',
      exampleCode: "Kepler-22b",
      exampleBreakdown: {
        prefix: "Kepler",
        prefixLabel: "Space Telescope",
        number: "22",
        numberLabel: "System #22",
        letter: "b",
        letterLabel: "1st planet found"
      },
      unlockShift: 1
    },
    {
      id: "tess",
      title: "TESS & TOI (TESS Object of Interest)",
      kicker: "Space Survey \u2022 2018\u2013Present",
      spriteKey: "badge_space",
      summary: "TESS stands for Transiting Exoplanet Survey Satellite. Unlike Kepler, TESS scans almost the ENTIRE sky, hunting for planets around bright, nearby stars (especially Red Dwarfs).",
      howToSpot: 'Look for "TOI-" (TESS Object of Interest). Remember: TOI-700e was discovered AFTER TOI-700d, so it has letter "e" even though it orbits closer to the star!',
      exampleCode: "TOI-700d",
      exampleBreakdown: {
        prefix: "TOI",
        prefixLabel: "TESS Satellite",
        number: "700",
        numberLabel: "Star #700",
        letter: "d",
        letterLabel: "3rd planet found"
      },
      unlockShift: 2
    },
    {
      id: "ground",
      title: "Ground Surveys: WASP & TRAPPIST",
      kicker: "Earth-Based Robotic Telescopes",
      spriteKey: "badge_ground",
      summary: "Not all planet hunters fly in space! WASP (Wide Angle Search for Planets) uses robotic camera arrays in the Canary Islands & South Africa to spot giant Hot Jupiters. TRAPPIST uses robotic telescopes in Chile & Morocco and found 7 Earth-sized worlds around one ultra-cool Red Dwarf!",
      howToSpot: 'Look for "WASP-" or "TRAPPIST-" at the start of the designation. Route them to the Ground Surveys bin (unless it ends in lowercase "a"!).',
      exampleCode: "TRAPPIST-1e",
      exampleBreakdown: {
        prefix: "TRAPPIST",
        prefixLabel: "Ground Telescope",
        number: "1",
        numberLabel: "Star #1",
        letter: "e",
        letterLabel: "4th planet found"
      },
      unlockShift: 3
    },
    {
      id: "catalogs",
      title: "Classic Star Catalogs: HD & GJ",
      kicker: "Historic Astronomical Catalogs",
      spriteKey: "badge_catalog",
      summary: "When a planet is found around a star that was already famous in an older star atlas, it keeps that classic catalog name! HD = Henry Draper Catalog (bright stars mapped over 100 years ago). GJ = Gliese-Jahrei\xDF Catalog (our closest neighboring stars within ~80 light-years).",
      howToSpot: 'Look for "HD " or "GJ " followed by a space and number. Watch out for capital letters like "GJ 667Cc" \u2014 capital C is the 3rd star, lowercase c is the 2nd planet!',
      exampleCode: "GJ 667Cc",
      exampleBreakdown: {
        prefix: "GJ",
        prefixLabel: "Gliese Catalog",
        number: "667C",
        numberLabel: "Star C in #667",
        letter: "c",
        letterLabel: "2nd planet found"
      },
      unlockShift: 4
    }
  ];
  var SHIFTS = [
    {
      shiftNumber: 1,
      name: "Shift 1: Kepler & Discovery Letters",
      subtitle: 'Learn why planets start at "b" \u2014 never "a"!',
      bins: ["kepler", "star_reject"],
      cardIds: [
        "kepler-22b",
        "kepler-186f",
        "kepler-186a",
        "kepler-11c",
        "kepler-452b",
        "kepler-62e",
        "kepler-90a",
        "kepler-16b"
      ],
      takeaway: 'You mastered the golden rule of exoplanet naming: lowercase "a" is always the host star, while planets get b, c, d, e, f... in the order they were discovered!',
      badgeRewardId: "letter_decoder"
    },
    {
      shiftNumber: 2,
      name: "Shift 2: TESS / TOI All-Sky Hunter",
      subtitle: "Distinguish Kepler from TESS Objects of Interest (TOI)",
      introGuideId: "tess",
      bins: ["kepler", "tess", "star_reject"],
      cardIds: [
        "toi-700d",
        "kepler-442b",
        "toi-1452b",
        "toi-700e",
        "toi-700a",
        "toi-270c",
        "kepler-10b",
        "toi-1338b"
      ],
      takeaway: "TESS (TOI) scans the whole sky for nearby stars, and TOI-700e proved that planet letters follow discovery order \u2014 not orbital distance!",
      badgeRewardId: "space_specialist"
    },
    {
      shiftNumber: 3,
      name: "Shift 3: Ground Surveys (WASP & TRAPPIST)",
      subtitle: "Separate Space Telescopes from Earth-Based Robotic Surveys",
      introGuideId: "ground",
      bins: ["space", "ground", "star_reject"],
      cardIds: [
        "wasp-12b",
        "trappist-1e",
        "toi-700d",
        "wasp-39b",
        "trappist-1a",
        "trappist-1d",
        "kepler-186f",
        "wasp-121b",
        "trappist-1g"
      ],
      takeaway: "Space telescopes (Kepler, TESS/TOI) and Earth-based robotic surveys (WASP, TRAPPIST) work together to uncover everything from scorching Hot Jupiters to 7-world Red Dwarf systems!",
      badgeRewardId: "ground_spotter"
    },
    {
      shiftNumber: 4,
      name: "Shift 4: Master Archive (HD & GJ Catalogs)",
      subtitle: "Full 4-bin sorting with Classic Star Catalogs & Trick Stars",
      introGuideId: "catalogs",
      bins: ["space", "ground", "catalog", "star_reject"],
      cardIds: [
        "hd-209458b",
        "gj-1214b",
        "trappist-1e",
        "toi-700e",
        "gj-1214a",
        "hd-189733b",
        "gj-667cc",
        "wasp-17b",
        "hd-40307g",
        "gj-357d"
      ],
      takeaway: "You are now a certified Starlight Archive Curator! You can read real astronomical designations from NASA space missions, ground observatories, and century-old star catalogs at a glance.",
      badgeRewardId: "master_archivist"
    },
    {
      shiftNumber: 5,
      name: "Endless Archive: Open Curator Desk",
      subtitle: "All catalogs mixed \u2014 sort at your own relaxed pace",
      bins: ["space", "ground", "catalog", "star_reject"],
      cardIds: Object.keys(EXOPLANET_CARDS),
      takeaway: "Every record you decode helps keep the observatory archive accurate!"
    }
  ];
  var CURATOR_BADGES = [
    {
      id: "letter_decoder",
      title: "Letter Decoder",
      description: "Completed Shift 1 and mastered b, c, d... discovery letters.",
      spriteKey: "badge_space"
    },
    {
      id: "space_specialist",
      title: "Space Telescope Specialist",
      description: "Completed Shift 2 sorting Kepler and TESS (TOI) worlds.",
      spriteKey: "badge_space"
    },
    {
      id: "ground_spotter",
      title: "Ground Survey Spotter",
      description: "Completed Shift 3 decoding WASP and TRAPPIST discoveries.",
      spriteKey: "badge_ground"
    },
    {
      id: "master_archivist",
      title: "Master Star Archivist",
      description: "Completed Shift 4 across all four astronomical catalog bins.",
      spriteKey: "badge_catalog"
    },
    {
      id: "star_checker",
      title: "Eagle-Eyed Fact Checker",
      description: 'Caught 4+ trick lowercase-"a" star cards before they entered planet bins.',
      spriteKey: "badge_star_reject"
    }
  ];
  function getMisSortHint(card, chosenBin) {
    if (card.isTrickStar) {
      return `Wait! "${card.designation}" ends in lowercase "a" \u2014 that\u2019s the host STAR itself, not a planet! Flag it and send it to the Star Tray ('a').`;
    }
    if (chosenBin === "star_reject") {
      return `"${card.designation}" ends in "${card.letter}" (planet #${card.discoveryOrder} discovered), so it IS a real planet \u2014 not a host star!`;
    }
    if (card.prefix === "Kepler") {
      return `"Kepler-" means NASA\u2019s Kepler Space Telescope discovered it! Route it to the Kepler / Space Telescopes bin.`;
    }
    if (card.prefix === "TOI") {
      return `"TOI-" stands for TESS Object of Interest \u2014 a Space Telescope survey (TESS)!`;
    }
    if (card.prefix === "WASP") {
      return `"WASP-" (Wide Angle Search for Planets) is an Earth-based Ground Survey, not a space telescope or old star atlas.`;
    }
    if (card.prefix === "TRAPPIST") {
      return `"TRAPPIST-" is a robotic Ground Survey telescope in Chile & Morocco!`;
    }
    if (card.prefix === "HD") {
      return `"HD" stands for the Henry Draper Catalog \u2014 a classic Star Catalog!`;
    }
    return `"GJ" stands for the Gliese-Jahrei\xDF Catalog of nearby stars \u2014 a classic Star Catalog!`;
  }

  // src/scenes/ArchiveScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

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

  // src/audio/soundManager.ts
  var TRACKS = {
    bgm: "assets/audio/bgm_archive.mp3",
    stamp: "assets/audio/sfx_stamp.wav",
    card_slide: "assets/audio/sfx_card_slide.wav",
    correct: "assets/audio/sfx_correct.wav",
    wrong: "assets/audio/sfx_wrong.wav",
    page_flip: "assets/audio/sfx_page_flip.wav",
    shift_complete: "assets/audio/sfx_shift_complete.wav",
    belt_tick: "assets/audio/sfx_belt_tick.wav"
  };
  var SoundManager = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "starlight_archive_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load(TRACKS);
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    play(key, opts) {
      this.audio.playSfx(key, {
        volume: opts?.volume ?? 0.75,
        rate: opts?.rate ?? 1,
        jitter: opts?.jitter ?? 0.04
      });
    }
    toggleMute() {
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };
  var soundManager = new SoundManager();

  // src/storage/saveManager.ts
  var SAVE_KEY = "starlight_archive_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highestShiftUnlocked: 1,
    totalCurated: 0,
    totalCorrect: 0,
    totalAttempts: 0,
    trickStarsCaught: 0,
    stampedCount: 0,
    unlockedGuides: ["letters", "kepler"],
    earnedBadges: [],
    tutorialCompleted: false,
    bestScore: 0
  };
  var cachedSave = structuredClone(DEFAULT_SAVE);
  var unsubscribeAutoSave = null;
  async function hydrateSave() {
    const raw = await loadState(SAVE_KEY, null);
    if (!raw || typeof raw !== "object") {
      cachedSave = structuredClone(DEFAULT_SAVE);
      return cachedSave;
    }
    cachedSave = {
      ...structuredClone(DEFAULT_SAVE),
      ...raw,
      highestShiftUnlocked: Number.isFinite(raw.highestShiftUnlocked) ? Math.max(1, Math.min(5, Math.floor(raw.highestShiftUnlocked))) : DEFAULT_SAVE.highestShiftUnlocked,
      totalCurated: Number.isFinite(raw.totalCurated) ? Math.max(0, raw.totalCurated) : 0,
      totalCorrect: Number.isFinite(raw.totalCorrect) ? Math.max(0, raw.totalCorrect) : 0,
      totalAttempts: Number.isFinite(raw.totalAttempts) ? Math.max(0, raw.totalAttempts) : 0,
      trickStarsCaught: Number.isFinite(raw.trickStarsCaught) ? Math.max(0, raw.trickStarsCaught) : 0,
      stampedCount: Number.isFinite(raw.stampedCount) ? Math.max(0, raw.stampedCount) : 0,
      bestScore: Number.isFinite(raw.bestScore) ? Math.max(0, raw.bestScore) : 0,
      unlockedGuides: Array.isArray(raw.unlockedGuides) ? Array.from(/* @__PURE__ */ new Set([...DEFAULT_SAVE.unlockedGuides, ...raw.unlockedGuides])) : [...DEFAULT_SAVE.unlockedGuides],
      earnedBadges: Array.isArray(raw.earnedBadges) ? Array.from(new Set(raw.earnedBadges)) : [],
      tutorialCompleted: Boolean(raw.tutorialCompleted)
    };
    if (!unsubscribeAutoSave) {
      unsubscribeAutoSave = registerAutoSave(
        () => ({ [SAVE_KEY]: cachedSave }),
        { intervalMs: 12e3 }
      );
    }
    return cachedSave;
  }
  function getSave() {
    return cachedSave;
  }
  async function persistSave(patch) {
    if (patch) {
      cachedSave = { ...cachedSave, ...patch };
    }
    await saveState(SAVE_KEY, cachedSave);
    return cachedSave;
  }

  // src/scenes/ArchiveScene.ts
  var ArchiveScene = class extends import_phaser.default.Scene {
    hooks;
    // Visual layers
    deskBg;
    beltTile;
    gateGfx;
    gateLamp;
    gateLabel;
    stampSprite;
    starMotes = [];
    // Entities
    cards = [];
    bins = [];
    activeCard = null;
    // Layout metrics
    viewW = 1280;
    viewH = 720;
    beltY = 230;
    beltH = 176;
    beltLeftX = 0;
    gateStopX = 960;
    cardW = 248;
    cardH = 142;
    // Game state
    screenMode = "title";
    currentShift = SHIFTS[0];
    spawnQueue = [];
    spawnCooldown = 0;
    score = 0;
    shiftSorted = 0;
    shiftAttempts = 0;
    shiftCorrect = 0;
    beltPaused = false;
    modalPaused = false;
    tickAccum = 0;
    beltSpeed = 62;
    // gentle, relaxed px/sec
    // Key bindings
    keyHandlersBound = false;
    constructor() {
      super({ key: "ArchiveScene" });
    }
    setHooks(hooks) {
      this.hooks = hooks;
    }
    preload() {
      this.load.image("archive_desk", "assets/backgrounds/archive_desk.png");
      this.load.image("conveyor_track", "assets/backgrounds/conveyor_track.png");
      this.load.image("ink_stamp", "assets/sprites/ink_stamp.png");
      this.load.image("badge_space", "assets/sprites/badge_space.png");
      this.load.image("badge_ground", "assets/sprites/badge_ground.png");
      this.load.image("badge_catalog", "assets/sprites/badge_catalog.png");
      this.load.image("badge_star_reject", "assets/sprites/badge_star_reject.png");
    }
    create() {
      this.cards = [];
      this.bins = [];
      this.activeCard = null;
      this.starMotes = [];
      this.spawnQueue = [];
      this.spawnCooldown = 0;
      this.beltPaused = false;
      this.modalPaused = false;
      this.viewW = this.scale.width || 1280;
      this.viewH = this.scale.height || 720;
      this.deskBg = this.add.image(this.viewW / 2, this.viewH / 2, "archive_desk").setDepth(0);
      for (let i = 0; i < 24; i++) {
        const mote = this.add.circle(
          import_phaser.default.Math.Between(20, Math.max(40, this.viewW - 20)),
          import_phaser.default.Math.Between(20, Math.max(40, this.viewH - 20)),
          import_phaser.default.Math.FloatBetween(1.1, 2.4),
          16246196,
          0.35
        ).setDepth(1);
        this.starMotes.push({
          sprite: mote,
          baseAlpha: import_phaser.default.Math.FloatBetween(0.15, 0.48),
          phase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2),
          speed: import_phaser.default.Math.FloatBetween(0.7, 1.8)
        });
      }
      this.beltTile = this.add.tileSprite(this.viewW / 2, this.beltY, this.viewW, this.beltH, "conveyor_track").setDepth(2);
      this.gateGfx = this.add.graphics().setDepth(4);
      this.gateLamp = this.add.circle(0, 0, 7, 6083006, 1).setDepth(5);
      this.gateLabel = this.add.text(0, 0, "GATE", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#f0d290",
        fontStyle: "bold"
      }).setOrigin(0.5).setDepth(5);
      this.stampSprite = this.add.image(0, 0, "ink_stamp").setDepth(30).setVisible(false).setScale(0.32);
      this.input.on("dragstart", this.onCardDragStart, this);
      this.input.on("drag", this.onCardDrag, this);
      this.input.on("dragend", this.onCardDragEnd, this);
      this.bindKeyboard();
      this.layout(this.viewW, this.viewH);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
        this.input.off("dragstart", this.onCardDragStart, this);
        this.input.off("drag", this.onCardDrag, this);
        this.input.off("dragend", this.onCardDragEnd, this);
      });
      this.startTitlePreview();
      this.emitState();
    }
    bindKeyboard() {
      if (this.keyHandlersBound || !this.input.keyboard) return;
      this.keyHandlersBound = true;
      this.input.keyboard.on("keydown", (ev) => {
        if (this.screenMode !== "playing") return;
        if (ev.code === "KeyG") {
          soundManager.play("page_flip");
          this.hooks?.onToggleFieldGuide();
          return;
        }
        if (this.modalPaused) return;
        if (ev.code === "Space") {
          ev.preventDefault();
          this.toggleBeltPause();
          return;
        }
        if (ev.code === "KeyS") {
          this.stampActiveCard("planet");
          return;
        }
        if (ev.code === "KeyF") {
          this.stampActiveCard("star");
          return;
        }
        const numMatch = /^Digit([1-4])$/.exec(ev.code);
        if (numMatch) {
          const idx = parseInt(numMatch[1], 10) - 1;
          const bin = this.bins[idx];
          if (bin) {
            this.routeActiveCardToBin(bin);
          }
        }
      });
    }
    handleResize(gameSize) {
      this.layout(gameSize.width, gameSize.height);
    }
    layout(w, h) {
      this.viewW = Math.max(320, w);
      this.viewH = Math.max(320, h);
      const bgScale = Math.max(this.viewW / 2048, this.viewH / 1024);
      this.deskBg.setPosition(this.viewW / 2, this.viewH / 2).setScale(bgScale);
      const isPortrait = this.viewH > this.viewW * 1.05;
      const isShort = this.viewH < 460;
      const topSafe = isShort ? 56 : isPortrait ? 112 : 90;
      const bottomSafe = isShort ? 62 : 76;
      const usableH = Math.max(200, this.viewH - topSafe - bottomSafe);
      if (isPortrait) {
        this.cardW = Math.min(264, Math.floor(this.viewW * 0.74));
        this.cardH = Math.min(144, Math.floor(usableH * 0.25));
      } else if (isShort) {
        this.cardW = Math.min(220, Math.floor(this.viewW * 0.28));
        this.cardH = Math.min(110, Math.floor(usableH * 0.42));
      } else {
        this.cardW = Math.min(268, Math.floor(this.viewW * 0.25));
        this.cardH = Math.min(148, Math.floor(usableH * 0.3));
      }
      this.beltH = Math.round(this.cardH + 30);
      this.beltY = Math.round(topSafe + this.beltH * 0.56);
      this.beltLeftX = -this.cardW * 0.6;
      this.gateStopX = Math.round(
        isPortrait ? this.viewW * 0.5 : Math.min(this.viewW - this.cardW * 0.65 - 42, this.viewW * 0.76)
      );
      const beltScaleY = this.beltH / 256;
      this.beltTile.setPosition(this.viewW / 2, this.beltY).setSize(this.viewW, 256).setScale(1, beltScaleY);
      this.drawGateStopper();
      for (const c of this.cards) {
        c.targetBeltY = this.beltY;
        if (!c.isDragging && !c.isRouting) {
          c.container.y = this.beltY;
          if (c.beltX > this.gateStopX) {
            c.beltX = this.gateStopX;
            c.container.x = this.gateStopX;
          }
        }
      }
      this.layoutBins(topSafe, bottomSafe, isPortrait, isShort);
    }
    drawGateStopper() {
      const gx = this.gateStopX + this.cardW * 0.5 + 14;
      const topY = this.beltY - this.beltH * 0.48;
      const botY = this.beltY + this.beltH * 0.48;
      const barW = 24;
      this.gateGfx.clear();
      this.gateGfx.fillStyle(2766152, 0.95);
      this.gateGfx.fillRoundedRect(gx - barW / 2, topY, barW, botY - topY, 6);
      this.gateGfx.lineStyle(2.5, 13938538, 1);
      this.gateGfx.strokeRoundedRect(gx - barW / 2, topY, barW, botY - topY, 6);
      this.gateGfx.fillStyle(13938538, 0.75);
      this.gateGfx.fillRect(gx - barW / 2 - 4, topY + 12, 5, botY - topY - 24);
      this.gateLamp.setPosition(gx, this.beltY - 14);
      this.gateLabel.setPosition(gx, this.beltY + 16).setAngle(-90);
    }
    buildBinsForShift(binIds) {
      for (const b of this.bins) {
        b.container.destroy();
      }
      this.bins = [];
      binIds.forEach((id, idx) => {
        const cfg = BINS[id];
        const container = this.add.container(0, 0).setDepth(6);
        const bgGfx = this.add.graphics();
        const badgeSprite = this.add.image(0, 0, cfg.spriteKey);
        const titleText = this.add.text(0, 0, cfg.title, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "18px",
          color: "#fbf4e4",
          fontStyle: "bold",
          align: "center",
          wordWrap: { width: 180 }
        }).setOrigin(0.5);
        const subText = this.add.text(0, 0, cfg.subtitle, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "12px",
          color: "#d4af6a",
          align: "center",
          wordWrap: { width: 180 }
        }).setOrigin(0.5);
        const keyBadgeText = this.add.text(0, 0, `[${idx + 1}]`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "12px",
          color: "#f0d290",
          backgroundColor: "#121b2b",
          padding: { left: 5, right: 5, top: 2, bottom: 2 }
        }).setOrigin(1, 0);
        container.add([bgGfx, badgeSprite, titleText, subText, keyBadgeText]);
        const binEntity = {
          config: { ...cfg, hotkey: String(idx + 1) },
          index: idx,
          container,
          bgGfx,
          badgeSprite,
          titleText,
          subText,
          keyBadgeText,
          rect: new import_phaser.default.Geom.Rectangle(0, 0, 160, 140)
        };
        container.setInteractive(
          new import_phaser.default.Geom.Rectangle(-90, -70, 180, 140),
          import_phaser.default.Geom.Rectangle.Contains
        );
        container.on("pointerdown", () => {
          if (this.screenMode !== "playing" || this.modalPaused) return;
          soundManager.unlockAndStartBgm();
          this.routeActiveCardToBin(binEntity);
        });
        container.on("pointerover", () => {
          if (this.screenMode !== "playing" || this.modalPaused) return;
          this.drawBinChrome(binEntity, true);
        });
        container.on("pointerout", () => {
          this.drawBinChrome(binEntity, false);
        });
        this.bins.push(binEntity);
      });
      const isPortrait = this.viewH > this.viewW * 1.05;
      const isShort = this.viewH < 460;
      this.layoutBins(isShort ? 56 : 74, isShort ? 62 : 76, isPortrait, isShort);
    }
    layoutBins(_topSafe, bottomSafe, isPortrait, isShort) {
      if (this.bins.length === 0) return;
      const areaTop = this.beltY + this.beltH * 0.5 + (isShort ? 10 : 20);
      const areaBottom = this.viewH - bottomSafe - 8;
      const areaH = Math.max(100, areaBottom - areaTop);
      const padX = isPortrait ? 14 : 28;
      const availW = Math.max(280, this.viewW - padX * 2);
      const count = this.bins.length;
      const useTwoRows = isPortrait && count >= 3;
      const cols = useTwoRows ? 2 : count;
      const rows = useTwoRows ? Math.ceil(count / 2) : 1;
      const gapX = isPortrait ? 10 : 18;
      const gapY = 12;
      const maxBinW = isPortrait ? 220 : 250;
      const binW = Math.min(maxBinW, Math.floor((availW - gapX * (cols - 1)) / cols));
      const binH = Math.min(isShort ? 132 : 196, Math.floor((areaH - gapY * (rows - 1)) / rows));
      const totalGridH = rows * binH + (rows - 1) * gapY;
      const startY = areaTop + (areaH - totalGridH) / 2 + binH / 2;
      this.bins.forEach((bin, i) => {
        const r = useTwoRows ? Math.floor(i / 2) : 0;
        const itemsInRow = useTwoRows ? r === rows - 1 && count % 2 === 1 ? 1 : 2 : count;
        const colInRow = useTwoRows ? i % 2 : i;
        const rowW = itemsInRow * binW + (itemsInRow - 1) * gapX;
        const startX = (this.viewW - rowW) / 2 + binW / 2;
        const cx = Math.round(startX + colInRow * (binW + gapX));
        const cy = Math.round(startY + r * (binH + gapY));
        bin.container.setPosition(cx, cy);
        bin.rect.setTo(cx - binW / 2, cy - binH / 2, binW, binH);
        bin.container.input?.hitArea.setTo(-binW / 2, -binH / 2, binW, binH);
        const compact = binH < 130;
        const badgeSize = compact ? 44 : Math.min(72, Math.floor(binH * 0.42));
        bin.badgeSprite.setPosition(0, compact ? -binH * 0.18 : -binH * 0.16).setDisplaySize(badgeSize, badgeSize);
        bin.titleText.setFontSize(compact ? "14px" : binW < 175 ? "15px" : "18px").setWordWrapWidth(binW - 18).setPosition(0, compact ? binH * 0.14 : binH * 0.18);
        bin.subText.setFontSize(compact ? "11px" : "12px").setWordWrapWidth(binW - 16).setPosition(0, compact ? binH * 0.34 : binH * 0.35);
        bin.keyBadgeText.setPosition(binW / 2 - 8, -binH / 2 + 8).setVisible(!window.matchMedia?.("(pointer: coarse)").matches);
        this.drawBinChrome(bin, false);
      });
    }
    drawBinChrome(bin, highlighted) {
      const w = bin.rect.width;
      const h = bin.rect.height;
      const g = bin.bgGfx;
      g.clear();
      g.fillStyle(461846, 0.55);
      g.fillRoundedRect(-w / 2 + 3, -h / 2 + 5, w, h, 14);
      g.fillStyle(highlighted ? 2242132 : 1385014, 0.94);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
      g.fillStyle(bin.config.accentColor, highlighted ? 1 : 0.85);
      g.fillRoundedRect(-w / 2 + 3, -h / 2 + 3, w - 6, 9, { tl: 10, tr: 10, bl: 0, br: 0 });
      g.lineStyle(highlighted ? 3 : 2, highlighted ? 16112797 : 13938538, highlighted ? 1 : 0.72);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
    }
    // === TITLE LIVE PREVIEW ===
    startTitlePreview() {
      this.screenMode = "title";
      this.clearCards();
      this.buildBinsForShift(["space", "ground", "catalog", "star_reject"]);
      this.spawnQueue = ["kepler-186f", "toi-700d", "trappist-1e", "hd-209458b"];
      this.spawnCard(EXOPLANET_CARDS["kepler-186f"], this.viewW * 0.32);
      this.spawnCard(EXOPLANET_CARDS["toi-700d"], this.viewW * 0.65);
    }
    // === START / CONTINUE SHIFT ===
    startShift(shiftNumber, showTutorialIfFirst = false) {
      const clamped = Math.max(1, Math.min(5, shiftNumber));
      this.currentShift = SHIFTS.find((s) => s.shiftNumber === clamped) ?? SHIFTS[0];
      this.screenMode = "playing";
      this.clearCards();
      this.shiftSorted = 0;
      this.shiftAttempts = 0;
      this.shiftCorrect = 0;
      this.beltPaused = false;
      this.buildBinsForShift(this.currentShift.bins);
      const ids = [...this.currentShift.cardIds];
      if (this.currentShift.shiftNumber === 5) {
        import_phaser.default.Utils.Array.Shuffle(ids);
      }
      this.spawnQueue = ids;
      this.spawnCooldown = 0.25;
      const save = getSave();
      const guideId = this.currentShift.introGuideId;
      if (guideId && !save.unlockedGuides.includes(guideId)) {
        save.unlockedGuides.push(guideId);
        void persistSave({ unlockedGuides: save.unlockedGuides });
      }
      const firstId = this.spawnQueue.shift();
      if (firstId && EXOPLANET_CARDS[firstId]) {
        this.spawnCard(EXOPLANET_CARDS[firstId], Math.max(120, this.viewW * 0.2));
      }
      if (showTutorialIfFirst && !save.tutorialCompleted && clamped === 1) {
        this.hooks?.onShowTutorial();
      } else if (guideId && FIELD_GUIDES.some((g) => g.id === guideId)) {
        this.hooks?.onShowNewGuide(guideId, this.currentShift.name, () => {
          this.setModalPaused(false);
        });
      }
      this.emitState();
    }
    clearCards() {
      for (const c of this.cards) {
        c.container.destroy();
      }
      this.cards = [];
      this.activeCard = null;
    }
    spawnCard(data, startX) {
      const x = startX ?? this.beltLeftX;
      const y = this.beltY;
      const w = this.cardW;
      const h = this.cardH;
      const container = this.add.container(x, y).setDepth(12);
      const bgGfx = this.add.graphics();
      container.add(bgGfx);
      const diagR = Math.min(38, Math.floor(h * 0.29));
      const diagX = -w / 2 + diagR + 14;
      const diagY = 6;
      const diagGfx = this.add.graphics();
      this.drawOrbitalDiagram(diagGfx, diagX, diagY, diagR, data);
      container.add(diagGfx);
      const textX = diagX + diagR + 12;
      const textAvailW = Math.max(96, w / 2 - textX - 10);
      const codeText = this.add.text(textX, -h * 0.28, data.designation, {
        fontFamily: "SpaceMono, monospace",
        fontSize: w < 230 ? "15px" : "18px",
        color: "#1b2333",
        fontStyle: "bold"
      }).setOrigin(0, 0.5);
      const starTypeText = this.add.text(textX, -h * 0.05, data.starType, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: w < 230 ? "11px" : "12px",
        color: "#4b5a73",
        wordWrap: { width: textAvailW }
      }).setOrigin(0, 0.5);
      const noteText = this.add.text(textX, h * 0.22, data.shortNote, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: w < 230 ? "11px" : "12px",
        color: "#2c3648",
        wordWrap: { width: textAvailW }
      }).setOrigin(0, 0.5);
      const stampContainer = this.add.container(w * 0.16, -h * 0.04).setVisible(false);
      stampContainer.setAngle(-9);
      container.add([codeText, starTypeText, noteText, stampContainer]);
      container.setSize(w, h);
      container.setInteractive({ draggable: true, useHandCursor: true });
      const entity = {
        data,
        container,
        bgGfx,
        stampContainer,
        stampType: "none",
        isDragging: false,
        isRouting: false,
        beltX: x,
        targetBeltY: y
      };
      container.on("pointerdown", () => {
        if (this.screenMode !== "playing" || this.modalPaused || entity.isRouting) return;
        soundManager.unlockAndStartBgm();
        this.setActiveCard(entity);
      });
      this.cards.push(entity);
      this.drawCardChrome(entity, false);
      if (!this.activeCard) {
        this.setActiveCard(entity);
      }
      if (this.screenMode === "playing") {
        soundManager.play("card_slide", { volume: 0.45 });
      }
    }
    drawCardChrome(card, isActive) {
      const w = this.cardW;
      const h = this.cardH;
      const g = card.bgGfx;
      g.clear();
      g.fillStyle(396052, 0.45);
      g.fillRoundedRect(-w / 2 + 4, -h / 2 + 6, w, h, 10);
      g.fillStyle(16183264, 1);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
      g.lineStyle(1, 8099512, 0.25);
      g.lineBetween(-w / 2 + 10, -h * 0.14, w / 2 - 10, -h * 0.14);
      g.lineBetween(-w / 2 + 10, h * 0.08, w / 2 - 10, h * 0.08);
      g.lineBetween(-w / 2 + 10, h * 0.3, w / 2 - 10, h * 0.3);
      g.fillStyle(13938538, 0.42);
      g.fillRoundedRect(-w / 2 + 2, -h / 2 + 2, w - 4, 14, { tl: 8, tr: 8, bl: 0, br: 0 });
      g.lineStyle(isActive ? 3.5 : 1.5, isActive ? 15911275 : 9076069, 1);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
    }
    drawOrbitalDiagram(g, cx, cy, radius, data) {
      g.fillStyle(1253430, 1);
      g.fillCircle(cx, cy, radius);
      g.lineStyle(1.5, 13083486, 0.85);
      g.strokeCircle(cx, cy, radius);
      const ringCount = Math.max(2, Math.min(4, data.totalOrbits));
      g.lineStyle(1, 9086921, 0.38);
      for (let i = 1; i <= ringCount; i++) {
        const r = radius * 0.82 * i / ringCount;
        g.strokeCircle(cx, cy, r);
      }
      g.fillStyle(data.starColor, 1);
      g.fillCircle(cx, cy, data.isTrickStar ? 9 : 6);
      if (data.isTrickStar) {
        g.lineStyle(2, 16739179, 0.95);
        g.strokeCircle(cx, cy, 13);
      } else {
        const normOrbit = Math.min(1, Math.max(0.32, data.orbitIndex / Math.max(1, data.totalOrbits)));
        const pRadius = radius * 0.8 * normOrbit;
        const angle = -0.65 + data.discoveryOrder * 0.9;
        const px = cx + Math.cos(angle) * pRadius;
        const py = cy + Math.sin(angle) * pRadius;
        g.fillStyle(data.planetColor, 1);
        g.fillCircle(px, py, 5);
        g.lineStyle(1.5, 16512228, 0.9);
        g.strokeCircle(px, py, 5);
      }
    }
    setActiveCard(card) {
      this.activeCard = card;
      for (const c of this.cards) {
        const isAct = c === card;
        this.drawCardChrome(c, isAct);
        c.container.setDepth(isAct ? 15 : 12);
      }
      this.emitState();
    }
    // === INK STAMP MECHANIC ===
    stampActiveCard(mode) {
      if (this.screenMode !== "playing" || this.modalPaused) return;
      const card = this.activeCard ?? this.getFrontmostCard();
      if (!card || card.isRouting) return;
      this.setActiveCard(card);
      card.stampType = mode;
      card.stampContainer.removeAll(true);
      const sealGfx = this.add.graphics();
      const isStar = mode === "star";
      const inkColor = isStar ? 12073794 : 1997421;
      const labelStr = isStar ? `STAR 'a' \u2022 NOT PLANET` : `PLANET #${Math.max(1, card.data.discoveryOrder)} (${card.data.letter})`;
      sealGfx.fillStyle(16183264, 0.92);
      sealGfx.fillRoundedRect(-76, -15, 152, 30, 5);
      sealGfx.lineStyle(2.5, inkColor, 0.95);
      sealGfx.strokeRoundedRect(-76, -15, 152, 30, 5);
      const sealTxt = this.add.text(0, 0, labelStr, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: isStar ? "#9e262d" : "#166358",
        fontStyle: "bold"
      }).setOrigin(0.5);
      card.stampContainer.add([sealGfx, sealTxt]);
      card.stampContainer.setVisible(true).setScale(1.35).setAlpha(0.2);
      const worldX = card.container.x + this.cardW * 0.16;
      const worldY = card.container.y - 6;
      this.stampSprite.setPosition(worldX + 26, worldY - 46).setScale(0.46).setAlpha(1).setVisible(true);
      this.tweens.killTweensOf(this.stampSprite);
      this.tweens.add({
        targets: this.stampSprite,
        x: worldX,
        y: worldY,
        scale: 0.3,
        duration: 110,
        ease: "Cubic.easeIn",
        onComplete: () => {
          soundManager.play("stamp");
          this.tweens.add({
            targets: card.stampContainer,
            scale: 1,
            alpha: 1,
            duration: 140,
            ease: "Back.easeOut"
          });
          this.tweens.add({
            targets: this.stampSprite,
            y: worldY - 40,
            alpha: 0,
            scale: 0.4,
            duration: 210,
            delay: 70,
            ease: "Quad.easeOut",
            onComplete: () => this.stampSprite.setVisible(false)
          });
        }
      });
      if (isStar && card.data.isTrickStar) {
        this.hooks?.onToast(
          `Stamped! "${card.data.designation}" ends in 'a' \u2014 send it to the Star Tray!`,
          "success",
          2800
        );
      } else if (!isStar && !card.data.isTrickStar) {
        this.hooks?.onToast(
          `Verified! "${card.data.letter}" = Planet #${card.data.discoveryOrder} discovered. Now pick its survey bin!`,
          "success",
          2800
        );
      } else if (isStar && !card.data.isTrickStar) {
        this.hooks?.onToast(
          `Careful! "${card.data.designation}" ends in "${card.data.letter}", not "a" \u2014 it IS a real planet!`,
          "hint",
          3200
        );
      } else {
        this.hooks?.onToast(
          `Look closely! "${card.data.designation}" ends in lowercase "a" \u2014 that\u2019s the host star!`,
          "hint",
          3200
        );
      }
      this.emitState();
    }
    // === DRAG & DROP ===
    onCardDragStart(_pointer, go) {
      if (this.screenMode !== "playing" || this.modalPaused) return;
      const card = this.cards.find((c) => c.container === go);
      if (!card || card.isRouting) return;
      soundManager.unlockAndStartBgm();
      card.isDragging = true;
      this.setActiveCard(card);
      card.container.setDepth(25);
      this.tweens.add({ targets: card.container, scale: 1.05, duration: 90 });
    }
    onCardDrag(_pointer, go, dragX, dragY) {
      const card = this.cards.find((c) => c.container === go);
      if (!card || !card.isDragging) return;
      card.container.setPosition(dragX, dragY);
      for (const bin of this.bins) {
        const over = bin.rect.contains(dragX, dragY);
        this.drawBinChrome(bin, over);
      }
    }
    onCardDragEnd(_pointer, go) {
      const card = this.cards.find((c) => c.container === go);
      if (!card || !card.isDragging) return;
      card.isDragging = false;
      this.tweens.add({ targets: card.container, scale: 1, duration: 90 });
      const droppedBin = this.bins.find((b) => b.rect.contains(card.container.x, card.container.y));
      for (const bin of this.bins) {
        this.drawBinChrome(bin, false);
      }
      if (droppedBin) {
        this.evaluateSort(card, droppedBin);
      } else {
        this.tweens.add({
          targets: card.container,
          x: card.beltX,
          y: card.targetBeltY,
          duration: 180,
          ease: "Quad.easeOut"
        });
      }
    }
    // === CLICK-BIN / KEYBOARD ROUTING ===
    routeActiveCardToBin(bin) {
      if (this.screenMode !== "playing" || this.modalPaused) return;
      const card = this.activeCard ?? this.getFrontmostCard();
      if (!card || card.isRouting) return;
      this.evaluateSort(card, bin);
    }
    evaluateSort(card, bin) {
      card.isRouting = true;
      this.shiftAttempts += 1;
      const isCorrect = bin.config.accepts(card.data);
      if (isCorrect) {
        this.shiftCorrect += 1;
        this.shiftSorted += 1;
        const accurateStamp = card.data.isTrickStar && card.stampType === "star" || !card.data.isTrickStar && card.stampType === "planet";
        const points = accurateStamp ? 135 : 100;
        this.score += points;
        const save = getSave();
        save.totalCurated += 1;
        save.totalCorrect += 1;
        save.totalAttempts += 1;
        if (card.data.isTrickStar) save.trickStarsCaught += 1;
        if (accurateStamp) save.stampedCount += 1;
        if (this.score > save.bestScore) save.bestScore = this.score;
        if (save.trickStarsCaught >= 4 && !save.earnedBadges.includes("star_checker")) {
          save.earnedBadges.push("star_checker");
        }
        soundManager.play("correct");
        this.hooks?.onToast(
          `${accurateStamp ? "\u2605 Stamp Bonus! " : ""}${card.data.factOnCorrect}`,
          "success",
          4400
        );
        this.tweens.add({
          targets: card.container,
          x: bin.container.x,
          y: bin.container.y,
          scale: 0.28,
          alpha: 0,
          duration: 280,
          ease: "Cubic.easeIn",
          onComplete: () => {
            this.spawnSparkles(bin.container.x, bin.container.y, bin.config.accentColor);
            card.container.destroy();
            this.cards = this.cards.filter((c) => c !== card);
            if (this.activeCard === card) {
              this.setActiveCard(this.getFrontmostCard());
            }
            this.checkShiftCompletion();
            this.emitState();
          }
        });
      } else {
        const save = getSave();
        save.totalAttempts += 1;
        soundManager.play("wrong");
        const hint = getMisSortHint(card.data, bin.config.id);
        this.hooks?.onToast(hint, "hint", 5200);
        this.tweens.add({
          targets: card.container,
          x: card.beltX,
          y: card.targetBeltY,
          duration: 260,
          ease: "Back.easeOut",
          onComplete: () => {
            card.isRouting = false;
            this.setActiveCard(card);
          }
        });
        this.emitState();
      }
    }
    spawnSparkles(x, y, color) {
      for (let i = 0; i < 8; i++) {
        const ang = Math.PI * 2 * i / 8 + import_phaser.default.Math.FloatBetween(-0.2, 0.2);
        const dist = import_phaser.default.Math.FloatBetween(26, 54);
        const p = this.add.circle(x, y, import_phaser.default.Math.FloatBetween(2.5, 4.5), i % 2 === 0 ? 16112797 : color).setDepth(28);
        this.tweens.add({
          targets: p,
          x: x + Math.cos(ang) * dist,
          y: y + Math.sin(ang) * dist,
          alpha: 0,
          scale: 0.2,
          duration: 380,
          ease: "Quad.easeOut",
          onComplete: () => p.destroy()
        });
      }
    }
    checkShiftCompletion() {
      const isEndless = this.currentShift.shiftNumber >= 5;
      if (isEndless) {
        if (this.spawnQueue.length < 3) {
          const more = Object.keys(EXOPLANET_CARDS);
          import_phaser.default.Utils.Array.Shuffle(more);
          this.spawnQueue.push(...more);
        }
        return;
      }
      if (this.shiftSorted >= this.currentShift.cardIds.length && this.cards.length === 0) {
        soundManager.play("shift_complete");
        const save = getSave();
        const newlyEarned = [];
        if (this.currentShift.badgeRewardId && !save.earnedBadges.includes(this.currentShift.badgeRewardId)) {
          save.earnedBadges.push(this.currentShift.badgeRewardId);
          newlyEarned.push(this.currentShift.badgeRewardId);
        }
        const nextUnlocked = Math.min(5, Math.max(save.highestShiftUnlocked, this.currentShift.shiftNumber + 1));
        save.highestShiftUnlocked = nextUnlocked;
        void persistSave(save);
        this.hooks?.onShiftComplete({
          shiftNumber: this.currentShift.shiftNumber,
          score: this.score,
          accuracy: this.getAccuracy(),
          curatedInShift: this.shiftSorted,
          newlyEarnedBadges: newlyEarned
        });
      }
    }
    getFrontmostCard() {
      let best = null;
      for (const c of this.cards) {
        if (c.isRouting) continue;
        if (!best || c.beltX > best.beltX) {
          best = c;
        }
      }
      return best;
    }
    toggleBeltPause() {
      this.beltPaused = !this.beltPaused;
      this.emitState();
    }
    setModalPaused(paused) {
      this.modalPaused = paused;
      this.emitState();
    }
    getAccuracy() {
      if (this.shiftAttempts === 0) return 100;
      return Math.round(this.shiftCorrect / this.shiftAttempts * 100);
    }
    getSnapshot() {
      const save = getSave();
      return {
        screen: this.screenMode,
        score: this.score,
        lives: 99,
        // Relaxed no-timer archive mode
        shiftNumber: this.currentShift.shiftNumber,
        shiftName: this.currentShift.name,
        cardsSortedInShift: this.shiftSorted,
        cardsTotalInShift: this.currentShift.cardIds.length,
        accuracy: this.getAccuracy(),
        beltPaused: this.beltPaused || this.modalPaused,
        modalOpen: this.modalPaused,
        activeCardDesignation: this.activeCard?.data.designation ?? null,
        activeCardStamped: this.activeCard?.stampType ?? "none",
        player: {
          curated: save.totalCurated,
          badges: save.earnedBadges.length
        }
      };
    }
    emitState() {
      this.hooks?.onStateChanged(this.getSnapshot());
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      for (const m of this.starMotes) {
        m.phase += dt * m.speed;
        m.sprite.setAlpha(m.baseAlpha + Math.sin(m.phase) * 0.14);
      }
      if (this.screenMode === "title") {
        this.beltTile.tilePositionX -= 28 * dt;
        for (const c of this.cards) {
          c.beltX += 28 * dt;
          if (c.beltX > this.viewW + this.cardW * 0.6) {
            c.beltX = -this.cardW * 0.6;
          }
          c.container.x = c.beltX;
        }
        return;
      }
      if (this.beltPaused || this.modalPaused) {
        this.gateLamp.setFillStyle(13938538, 0.65);
        return;
      }
      const beltCards = this.cards.filter((c) => !c.isDragging && !c.isRouting).sort((a, b) => b.beltX - a.beltX);
      const minSpacing = this.cardW + 22;
      let anyCardMoving = false;
      let cardWaitingAtGate = false;
      for (let i = 0; i < beltCards.length; i++) {
        const card = beltCards[i];
        let maxX = this.gateStopX;
        if (i > 0) {
          maxX = Math.min(maxX, beltCards[i - 1].beltX - minSpacing);
        }
        if (card.beltX < maxX - 0.5) {
          card.beltX = Math.min(maxX, card.beltX + this.beltSpeed * dt);
          card.container.x = card.beltX;
          anyCardMoving = true;
        } else if (i === 0 && card.beltX >= this.gateStopX - 2) {
          cardWaitingAtGate = true;
        }
      }
      if (anyCardMoving || beltCards.length === 0) {
        this.beltTile.tilePositionX -= this.beltSpeed * dt;
        this.tickAccum += dt;
        if (this.tickAccum > 1.6 && anyCardMoving) {
          this.tickAccum = 0;
          soundManager.play("belt_tick", { volume: 0.18 });
        }
      }
      if (cardWaitingAtGate) {
        const pulse = 0.65 + 0.35 * Math.sin(this.time.now * 6e-3);
        this.gateLamp.setFillStyle(6083006, pulse);
      } else {
        this.gateLamp.setFillStyle(13938538, 0.85);
      }
      if (!this.activeCard && beltCards.length > 0) {
        this.setActiveCard(beltCards[0]);
      }
      const maxVisibleOnBelt = this.viewW < 640 ? 2 : 3;
      if (this.spawnQueue.length > 0 && this.cards.length < maxVisibleOnBelt) {
        const leftmost = beltCards[beltCards.length - 1];
        const leftClear = !leftmost || leftmost.beltX > this.beltLeftX + minSpacing;
        if (leftClear) {
          this.spawnCooldown -= dt;
          if (this.spawnCooldown <= 0) {
            const nextId = this.spawnQueue.shift();
            if (nextId && EXOPLANET_CARDS[nextId]) {
              this.spawnCard(EXOPLANET_CARDS[nextId]);
              this.spawnCooldown = 0.9;
            }
          }
        }
      }
    }
  };

  // src/ui/overlayUI.ts
  var OverlayUI = class {
    cb;
    titleModal = document.getElementById("title-modal");
    dialogModal = document.getElementById("dialog-modal");
    dialogContent = document.getElementById("dialog-content");
    hudBar = document.getElementById("hud-bar");
    bottomBar = document.getElementById("bottom-bar");
    toastEl = document.getElementById("feedback-toast");
    shiftLabel = document.getElementById("hud-shift-label");
    progressFill = document.getElementById("hud-progress-fill");
    progressText = document.getElementById("hud-progress-text");
    scoreEl = document.getElementById("hud-score");
    accuracyEl = document.getElementById("hud-accuracy");
    pauseBeltLabel = document.getElementById("pause-belt-label");
    muteLabel = document.getElementById("mute-label");
    controlHintText = document.getElementById("control-hint-text");
    startBtn = document.getElementById("btn-start-game");
    continueBtn = document.getElementById("btn-continue-game");
    fieldGuideBtn = document.getElementById("btn-field-guide");
    pauseBeltBtn = document.getElementById("btn-pause-belt");
    muteBtn = document.getElementById("btn-mute");
    stampPlanetBtn = document.getElementById("btn-stamp-planet");
    stampStarBtn = document.getElementById("btn-stamp-star");
    toastTimer = null;
    tutorialStep = 0;
    isModalOpen = false;
    constructor(callbacks) {
      this.cb = callbacks;
      this.bindEvents();
      this.updateDeviceHint();
      this.syncMuteLabel();
    }
    bindEvents() {
      this.startBtn.addEventListener("click", () => {
        soundManager.unlockAndStartBgm();
        soundManager.play("page_flip");
        this.hideTitle();
        this.cb.onStartNewGame();
      });
      this.continueBtn.addEventListener("click", () => {
        soundManager.unlockAndStartBgm();
        soundManager.play("page_flip");
        this.hideTitle();
        const save = getSave();
        this.cb.onContinueGame(save.highestShiftUnlocked);
      });
      this.fieldGuideBtn.addEventListener("click", () => {
        soundManager.unlockAndStartBgm();
        soundManager.play("page_flip");
        this.showFullFieldGuide();
      });
      this.pauseBeltBtn.addEventListener("click", () => {
        soundManager.unlockAndStartBgm();
        soundManager.play("belt_tick");
        this.cb.onToggleBeltPause();
      });
      this.muteBtn.addEventListener("click", () => {
        soundManager.unlockAndStartBgm();
        soundManager.toggleMute();
        this.syncMuteLabel();
      });
      this.stampPlanetBtn.addEventListener("click", () => {
        soundManager.unlockAndStartBgm();
        this.cb.onStampPlanet();
      });
      this.stampStarBtn.addEventListener("click", () => {
        soundManager.unlockAndStartBgm();
        this.cb.onStampStar();
      });
    }
    updateDeviceHint() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      this.controlHintText.textContent = isCoarse ? "Tap a bin or drag card to sort \u2022 No timers \u2014 take your time!" : "Click a bin, drag a card, or press 1\u20134 \u2022 S/F to stamp \u2022 No timers!";
    }
    syncMuteLabel() {
      this.muteLabel.textContent = soundManager.isMuted() ? "Muted" : "Sound On";
    }
    syncContinueButton() {
      const save = getSave();
      if (save.highestShiftUnlocked > 1 || save.totalCurated > 0) {
        const label = save.highestShiftUnlocked >= 5 ? "Open Endless Archive" : `Continue Shift ${save.highestShiftUnlocked}`;
        this.continueBtn.textContent = label;
        this.continueBtn.classList.remove("hidden");
        this.startBtn.textContent = "Start Shift 1";
      } else {
        this.continueBtn.classList.add("hidden");
        this.startBtn.textContent = "Start Archive Shift";
      }
    }
    showTitle() {
      this.syncContinueButton();
      this.titleModal.classList.remove("hidden");
      this.hudBar.classList.add("hidden");
      this.bottomBar.classList.add("hidden");
      this.closeDialog(false);
    }
    hideTitle() {
      this.titleModal.classList.add("hidden");
      this.hudBar.classList.remove("hidden");
      this.bottomBar.classList.remove("hidden");
    }
    updateHud(state) {
      const isEndless = state.shiftNumber >= 5;
      this.shiftLabel.textContent = isEndless ? "Endless Archive" : `Shift ${state.shiftNumber}`;
      if (isEndless) {
        this.progressText.textContent = `${state.cardsSortedInShift} sorted`;
        this.progressFill.style.width = "100%";
      } else {
        this.progressText.textContent = `${state.cardsSortedInShift}/${state.cardsTotalInShift}`;
        const pct = state.cardsTotalInShift > 0 ? Math.min(100, Math.round(state.cardsSortedInShift / state.cardsTotalInShift * 100)) : 0;
        this.progressFill.style.width = `${pct}%`;
      }
      this.scoreEl.textContent = String(state.score);
      this.accuracyEl.textContent = `${state.accuracy}%`;
      this.pauseBeltLabel.textContent = state.beltPaused ? "Resume Belt" : "Pause Belt";
    }
    showToast(message, kind = "success", durationMs = 4200) {
      this.toastEl.textContent = message;
      this.toastEl.className = `show ${kind}`;
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.toastEl.classList.remove("show");
        this.toastTimer = null;
      }, durationMs);
    }
    showInteractiveTutorial() {
      this.tutorialStep = 0;
      this.renderTutorialStep();
    }
    renderTutorialStep() {
      const steps = [
        {
          kicker: "Curator Orientation \u2022 Step 1 of 3",
          title: 'Why Is There Never a "Kepler-186a" Planet?',
          sprite: "assets/sprites/badge_star_reject.png",
          html: `
          <p>Welcome to the <strong>Starlight Archive</strong>! Every exoplanet index card carries a real astronomical catalog code.</p>
          <div class="code-anatomy">
            <span class="code-part prefix">Kepler<small>Telescope</small></span>
            <span>-</span>
            <span class="code-part number">186<small>Star #</small></span>
            <span class="code-part letter">f<small>5th Planet</small></span>
          </div>
          <div class="callout-box warn">
            <strong>The Golden Rule:</strong> Lowercase <strong>"a"</strong> belongs to the <strong>host star itself</strong>! Planets start at <strong>b</strong> (1st found), <strong>c</strong> (2nd), <strong>d</strong> (3rd), <strong>e</strong> (4th), <strong>f</strong> (5th)... in <strong>order of discovery</strong> \u2014 not distance from the star!
          </div>
        `
        },
        {
          kicker: "Curator Orientation \u2022 Step 2 of 3",
          title: "Decode the Survey Prefix",
          sprite: "assets/sprites/badge_space.png",
          html: `
          <p>The letters at the front of a catalog code tell you <strong>which telescope or star atlas</strong> spotted the world.</p>
          <div class="callout-box">
            <strong>Shift 1 Focus \u2014 Kepler:</strong> Cards starting with <code>Kepler-</code> were discovered by NASA\u2019s <strong>Kepler Space Telescope</strong>. Watch out for trick cards ending in lowercase <strong>"a"</strong> (like <code>Kepler-186a</code>) \u2014 those belong in the <strong>Star Tray ('a')</strong>!
          </div>
          <p>Whenever a new telescope or catalog appears in later shifts, the conveyor will automatically pause and open a plain-language <strong>Field Guide</strong> for you.</p>
        `
        },
        {
          kicker: "Curator Orientation \u2022 Step 3 of 3",
          title: "Stamp, Inspect & Sort \u2014 Zero Timers!",
          sprite: "assets/sprites/ink_stamp.png",
          html: `
          <p>This is a relaxed, unhurried archive. If a card reaches the brass gate at the end of the conveyor, the belt gently waits for you.</p>
          <div class="callout-box">
            <strong>1. Ink Stamp (Optional Bonus):</strong> Tap <strong>Stamp Planet (b\u2013h)</strong> or <strong>Flag Star 'a'</strong> (keys <code>S</code> / <code>F</code>) to highlight the discovery order and earn bonus curator points.<br/><br/>
            <strong>2. Route the Card:</strong> Simply <strong>tap/click a Sorting Bin</strong> (or drag the card onto a bin, or press keys <code>1\u20134</code>) to file it!
          </div>
        `
        }
      ];
      const s = steps[this.tutorialStep];
      const isLast = this.tutorialStep === steps.length - 1;
      const dots = steps.map((_, i) => `<span class="step-dot ${i === this.tutorialStep ? "active" : ""}"></span>`).join("");
      this.openDialog(`
      <div class="modal-header">
        <div class="modal-header-left">
          <img src="${s.sprite}" alt="" />
          <div>
            <div class="modal-kicker">${s.kicker}</div>
            <h2>${s.title}</h2>
          </div>
        </div>
      </div>
      <div class="modal-body">${s.html}</div>
      <div class="modal-footer">
        <div class="step-dots">${dots}</div>
        ${this.tutorialStep > 0 ? '<button class="modal-btn" id="tut-prev" type="button">Back</button>' : ""}
        <button class="modal-btn primary" id="tut-next" type="button">
          ${isLast ? "Start Sorting!" : "Next Tip"}
        </button>
      </div>
    `);
      const prevBtn = document.getElementById("tut-prev");
      const nextBtn = document.getElementById("tut-next");
      prevBtn?.addEventListener("click", () => {
        soundManager.play("page_flip");
        this.tutorialStep = Math.max(0, this.tutorialStep - 1);
        this.renderTutorialStep();
      });
      nextBtn?.addEventListener("click", () => {
        soundManager.play("page_flip");
        if (isLast) {
          this.closeDialog(true);
          this.cb.onTutorialDone();
        } else {
          this.tutorialStep += 1;
          this.renderTutorialStep();
        }
      });
    }
    showNewGuidePopup(guide, shiftTitle, onContinue) {
      const bd = guide.exampleBreakdown;
      this.openDialog(`
      <div class="modal-header">
        <div class="modal-header-left">
          <img src="assets/sprites/${guide.spriteKey}.png" alt="" />
          <div>
            <div class="modal-kicker">New Catalog Unlocked \u2022 ${shiftTitle}</div>
            <h2>${guide.title}</h2>
          </div>
        </div>
      </div>
      <div class="modal-body">
        <p>${guide.summary}</p>
        <div class="code-anatomy">
          <span class="code-part prefix">${bd.prefix}<small>${bd.prefixLabel}</small></span>
          <span class="code-part number">${bd.number}<small>${bd.numberLabel}</small></span>
          <span class="code-part ${bd.isStarLetter ? "star-a" : "letter"}">${bd.letter}<small>${bd.letterLabel}</small></span>
        </div>
        <div class="callout-box">
          <strong>How to Spot It:</strong> ${guide.howToSpot}
        </div>
      </div>
      <div class="modal-footer">
        <button class="modal-btn primary" id="guide-resume-btn" type="button">Got It \u2014 Resume Conveyor</button>
      </div>
    `);
      document.getElementById("guide-resume-btn")?.addEventListener("click", () => {
        soundManager.play("page_flip");
        this.closeDialog(true);
        onContinue();
      });
    }
    showFullFieldGuide() {
      const save = getSave();
      const unlockedSet = new Set(save.unlockedGuides);
      const guidesHtml = FIELD_GUIDES.map((g) => {
        const unlocked = unlockedSet.has(g.id);
        if (!unlocked) {
          return `
          <div class="guide-item" style="opacity:0.55">
            <img src="assets/sprites/${g.spriteKey}.png" alt="" />
            <div>
              <h3>Locked Catalog (Unlocks in Shift ${g.unlockShift})</h3>
              <p>Complete earlier shifts to unlock this catalog\u2019s Field Guide entry.</p>
            </div>
          </div>
        `;
        }
        return `
        <div class="guide-item">
          <img src="assets/sprites/${g.spriteKey}.png" alt="" />
          <div>
            <h3>${g.title}</h3>
            <p>${g.summary}</p>
            <span class="example-tag">Example: ${g.exampleCode}</span>
          </div>
        </div>
      `;
      }).join("");
      const badgesHtml = CURATOR_BADGES.map((b) => {
        const earned = save.earnedBadges.includes(b.id);
        return `<span class="badge-chip ${earned ? "" : "locked"}" title="${b.description}">${earned ? "\u2605" : "\u25CB"} ${b.title}</span>`;
      }).join("");
      this.openDialog(`
      <div class="modal-header">
        <div class="modal-header-left">
          <img src="assets/sprites/badge_catalog.png" alt="" />
          <div>
            <div class="modal-kicker">Curator Reference Handbook (Conveyor Paused)</div>
            <h2>Exoplanet Catalog Field Guide</h2>
          </div>
        </div>
      </div>
      <div class="modal-body">
        <div class="guide-grid">${guidesHtml}</div>
        <div style="margin-top:14px;">
          <strong style="font-family:'Spectral',serif;font-size:17px;">Curator Badges (${save.earnedBadges.length}/${CURATOR_BADGES.length})</strong>
          <div class="badges-row">${badgesHtml}</div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="modal-btn primary" id="guide-close-btn" type="button">Return to Desk</button>
      </div>
    `);
      document.getElementById("guide-close-btn")?.addEventListener("click", () => {
        soundManager.play("page_flip");
        this.closeDialog(true);
      });
    }
    showShiftComplete(opts) {
      const shift = SHIFTS.find((s) => s.shiftNumber === opts.shiftNumber) ?? SHIFTS[0];
      const nextShift = opts.shiftNumber < 5 ? opts.shiftNumber + 1 : 5;
      const nextLabel = opts.shiftNumber < 4 ? `Start Shift ${nextShift}` : opts.shiftNumber === 4 ? "Open Endless Archive" : "Continue Archive";
      const badgeItems = opts.newlyEarnedBadges.map((id) => CURATOR_BADGES.find((b) => b.id === id)).filter(Boolean).map((b) => `<span class="badge-chip">\u2605 Unlocked: ${b.title}</span>`).join("");
      this.openDialog(`
      <div class="modal-header">
        <div class="modal-header-left">
          <img src="assets/sprites/badge_space.png" alt="" />
          <div>
            <div class="modal-kicker">Archive Shift Complete</div>
            <h2>${shift.name}</h2>
          </div>
        </div>
      </div>
      <div class="modal-body">
        <div class="stats-grid">
          <div class="stat-card">
            <span class="stat-val">${opts.curatedInShift}</span>
            <span class="stat-lbl">Cards Curated</span>
          </div>
          <div class="stat-card">
            <span class="stat-val">${opts.accuracy}%</span>
            <span class="stat-lbl">Accuracy</span>
          </div>
          <div class="stat-card">
            <span class="stat-val">${opts.score}</span>
            <span class="stat-lbl">Archive Score</span>
          </div>
        </div>
        ${badgeItems ? `<div class="badges-row" style="margin-bottom:12px;">${badgeItems}</div>` : ""}
        <div class="callout-box">
          <strong>Curator Takeaway:</strong> ${shift.takeaway}
        </div>
      </div>
      <div class="modal-footer">
        <button class="modal-btn" id="shift-replay-btn" type="button">Replay Shift</button>
        <button class="modal-btn primary" id="shift-next-btn" type="button">${nextLabel}</button>
      </div>
    `);
      document.getElementById("shift-replay-btn")?.addEventListener("click", () => {
        soundManager.play("page_flip");
        this.closeDialog(true);
        this.cb.onReplayShift(opts.shiftNumber);
      });
      document.getElementById("shift-next-btn")?.addEventListener("click", () => {
        soundManager.play("page_flip");
        this.closeDialog(true);
        this.cb.onNextShift(nextShift);
      });
    }
    onDialogKeyDown = (ev) => {
      if (!this.isModalOpen) return;
      if (ev.code === "Space" || ev.code === "Enter") {
        ev.preventDefault();
        const primary = this.dialogContent.querySelector(".modal-btn.primary");
        primary?.click();
      } else if (ev.code === "Escape") {
        const closeBtn = this.dialogContent.querySelector("#guide-close-btn");
        if (closeBtn) closeBtn.click();
      }
    };
    openDialog(html) {
      this.dialogContent.innerHTML = html;
      this.dialogModal.classList.remove("hidden");
      this.hudBar.classList.add("hidden");
      this.bottomBar.classList.add("hidden");
      if (!this.isModalOpen) {
        window.addEventListener("keydown", this.onDialogKeyDown);
      }
      this.isModalOpen = true;
      this.cb.onModalStateChange(true);
    }
    closeDialog(notify = true) {
      this.dialogModal.classList.add("hidden");
      window.removeEventListener("keydown", this.onDialogKeyDown);
      if (this.titleModal.classList.contains("hidden")) {
        this.hudBar.classList.remove("hidden");
        this.bottomBar.classList.remove("hidden");
      }
      if (this.isModalOpen) {
        this.isModalOpen = false;
        if (notify) {
          this.cb.onModalStateChange(false);
        }
      }
    }
    isDialogOpen() {
      return this.isModalOpen;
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
    try {
      await document.fonts.ready;
    } catch {
    }
    await hydrateSave();
    void soundManager.preload();
    const scene = new ArchiveScene();
    const ui = new OverlayUI({
      onStartNewGame: () => {
        scene.startShift(1, true);
      },
      onContinueGame: (shiftNum) => {
        scene.startShift(shiftNum, false);
      },
      onToggleBeltPause: () => {
        scene.toggleBeltPause();
      },
      onStampPlanet: () => {
        scene.stampActiveCard("planet");
      },
      onStampStar: () => {
        scene.stampActiveCard("star");
      },
      onModalStateChange: (open) => {
        scene.setModalPaused(open);
      },
      onNextShift: (nextShiftNum) => {
        scene.startShift(nextShiftNum, false);
      },
      onReplayShift: (shiftNum) => {
        scene.startShift(shiftNum, false);
      },
      onTutorialDone: () => {
        void persistSave({ tutorialCompleted: true });
        scene.setModalPaused(false);
      }
    });
    scene.setHooks({
      onStateChanged: (state) => {
        ui.updateHud(state);
        if (window.game) {
          window.game.state = state;
        }
      },
      onToast: (message, kind, durationMs) => {
        ui.showToast(message, kind, durationMs);
      },
      onShowTutorial: () => {
        ui.showInteractiveTutorial();
      },
      onShowNewGuide: (guideId, shiftTitle, onContinue) => {
        const entry = FIELD_GUIDES.find((g) => g.id === guideId);
        if (entry) {
          ui.showNewGuidePopup(entry, shiftTitle, onContinue);
        } else {
          onContinue();
        }
      },
      onShiftComplete: (summary) => {
        ui.showShiftComplete(summary);
      },
      onToggleFieldGuide: () => {
        if (ui.isDialogOpen()) {
          ui.closeDialog(true);
        } else {
          ui.showFullFieldGuide();
        }
      }
    });
    ui.showTitle();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#0e1624",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: [scene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    window.game = {
      state: scene.getSnapshot(),
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
        window.game.state = scene.getSnapshot();
      },
      pause() {
        scene.setModalPaused(true);
      },
      resume() {
        scene.setModalPaused(false);
      },
      startShift(shiftNumber) {
        ui.hideTitle();
        ui.closeDialog(false);
        scene.startShift(shiftNumber, false);
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUhrMDZkYi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9kYXRhL2NhdGFsb2dEYXRhLnRzIiwgIi4uL3NyYy9zY2VuZXMvQXJjaGl2ZVNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8vc291bmRNYW5hZ2VyLnRzIiwgIi4uL3NyYy9zdG9yYWdlL3NhdmVNYW5hZ2VyLnRzIiwgIi4uL3NyYy91aS9vdmVybGF5VUkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgRklFTERfR1VJREVTIH0gZnJvbSAnLi9kYXRhL2NhdGFsb2dEYXRhJztcbmltcG9ydCB7IEFyY2hpdmVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0FyY2hpdmVTY2VuZSc7XG5pbXBvcnQgeyBPdmVybGF5VUkgfSBmcm9tICcuL3VpL292ZXJsYXlVSSc7XG5pbXBvcnQgeyBzb3VuZE1hbmFnZXIgfSBmcm9tICcuL2F1ZGlvL3NvdW5kTWFuYWdlcic7XG5pbXBvcnQgeyBoeWRyYXRlU2F2ZSwgcGVyc2lzdFNhdmUgfSBmcm9tICcuL3N0b3JhZ2Uvc2F2ZU1hbmFnZXInO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyB1bmtub3duIGFzIHsgcmVuZGVyTm9kZXM/OiB7IGdldE5vZGU/OiAoazogc3RyaW5nKSA9PiBhbnkgfSB9KVxuICAgID8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKTtcbiAgY29uc3QgdGV4dHVyZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdUZXh0dXJlclRpbGVTcHJpdGUnKTtcbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQpIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uICh0aGlzOiBhbnksIGN0eDogYW55LCBnbzogYW55LCBlbDogYW55KSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmLnUwID09PSAwICYmXG4gICAgICBmLnYwID09PSAxICYmXG4gICAgICBmLnUxID09PSAxICYmXG4gICAgICBmLnYxID09PSAwO1xuICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgaWYgKGh3UmVwZWF0KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3IgbG9jYWwgT0ZMIGZvbnRzIHNvIENhbnZhcy9XZWJHTCB0eXBvZ3JhcGh5IHJlbmRlcnMgY3Jpc3BseVxuICB0cnkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9IGNhdGNoIHtcbiAgICAvLyBGYWxsYmFjayBpZiBmb250cyBBUEkgdW5hdmFpbGFibGVcbiAgfVxuXG4gIGF3YWl0IGh5ZHJhdGVTYXZlKCk7XG4gIHZvaWQgc291bmRNYW5hZ2VyLnByZWxvYWQoKTtcblxuICBjb25zdCBzY2VuZSA9IG5ldyBBcmNoaXZlU2NlbmUoKTtcblxuICBjb25zdCB1aSA9IG5ldyBPdmVybGF5VUkoe1xuICAgIG9uU3RhcnROZXdHYW1lOiAoKSA9PiB7XG4gICAgICBzY2VuZS5zdGFydFNoaWZ0KDEsIHRydWUpO1xuICAgIH0sXG4gICAgb25Db250aW51ZUdhbWU6IChzaGlmdE51bTogbnVtYmVyKSA9PiB7XG4gICAgICBzY2VuZS5zdGFydFNoaWZ0KHNoaWZ0TnVtLCBmYWxzZSk7XG4gICAgfSxcbiAgICBvblRvZ2dsZUJlbHRQYXVzZTogKCkgPT4ge1xuICAgICAgc2NlbmUudG9nZ2xlQmVsdFBhdXNlKCk7XG4gICAgfSxcbiAgICBvblN0YW1wUGxhbmV0OiAoKSA9PiB7XG4gICAgICBzY2VuZS5zdGFtcEFjdGl2ZUNhcmQoJ3BsYW5ldCcpO1xuICAgIH0sXG4gICAgb25TdGFtcFN0YXI6ICgpID0+IHtcbiAgICAgIHNjZW5lLnN0YW1wQWN0aXZlQ2FyZCgnc3RhcicpO1xuICAgIH0sXG4gICAgb25Nb2RhbFN0YXRlQ2hhbmdlOiAob3BlbjogYm9vbGVhbikgPT4ge1xuICAgICAgc2NlbmUuc2V0TW9kYWxQYXVzZWQob3Blbik7XG4gICAgfSxcbiAgICBvbk5leHRTaGlmdDogKG5leHRTaGlmdE51bTogbnVtYmVyKSA9PiB7XG4gICAgICBzY2VuZS5zdGFydFNoaWZ0KG5leHRTaGlmdE51bSwgZmFsc2UpO1xuICAgIH0sXG4gICAgb25SZXBsYXlTaGlmdDogKHNoaWZ0TnVtOiBudW1iZXIpID0+IHtcbiAgICAgIHNjZW5lLnN0YXJ0U2hpZnQoc2hpZnROdW0sIGZhbHNlKTtcbiAgICB9LFxuICAgIG9uVHV0b3JpYWxEb25lOiAoKSA9PiB7XG4gICAgICB2b2lkIHBlcnNpc3RTYXZlKHsgdHV0b3JpYWxDb21wbGV0ZWQ6IHRydWUgfSk7XG4gICAgICBzY2VuZS5zZXRNb2RhbFBhdXNlZChmYWxzZSk7XG4gICAgfSxcbiAgfSk7XG5cbiAgc2NlbmUuc2V0SG9va3Moe1xuICAgIG9uU3RhdGVDaGFuZ2VkOiAoc3RhdGUpID0+IHtcbiAgICAgIHVpLnVwZGF0ZUh1ZChzdGF0ZSk7XG4gICAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgICAgd2luZG93LmdhbWUuc3RhdGUgPSBzdGF0ZTtcbiAgICAgIH1cbiAgICB9LFxuICAgIG9uVG9hc3Q6IChtZXNzYWdlLCBraW5kLCBkdXJhdGlvbk1zKSA9PiB7XG4gICAgICB1aS5zaG93VG9hc3QobWVzc2FnZSwga2luZCwgZHVyYXRpb25Ncyk7XG4gICAgfSxcbiAgICBvblNob3dUdXRvcmlhbDogKCkgPT4ge1xuICAgICAgdWkuc2hvd0ludGVyYWN0aXZlVHV0b3JpYWwoKTtcbiAgICB9LFxuICAgIG9uU2hvd05ld0d1aWRlOiAoZ3VpZGVJZCwgc2hpZnRUaXRsZSwgb25Db250aW51ZSkgPT4ge1xuICAgICAgY29uc3QgZW50cnkgPSBGSUVMRF9HVUlERVMuZmluZCgoZykgPT4gZy5pZCA9PT0gZ3VpZGVJZCk7XG4gICAgICBpZiAoZW50cnkpIHtcbiAgICAgICAgdWkuc2hvd05ld0d1aWRlUG9wdXAoZW50cnksIHNoaWZ0VGl0bGUsIG9uQ29udGludWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgb25Db250aW51ZSgpO1xuICAgICAgfVxuICAgIH0sXG4gICAgb25TaGlmdENvbXBsZXRlOiAoc3VtbWFyeSkgPT4ge1xuICAgICAgdWkuc2hvd1NoaWZ0Q29tcGxldGUoc3VtbWFyeSk7XG4gICAgfSxcbiAgICBvblRvZ2dsZUZpZWxkR3VpZGU6ICgpID0+IHtcbiAgICAgIGlmICh1aS5pc0RpYWxvZ09wZW4oKSkge1xuICAgICAgICB1aS5jbG9zZURpYWxvZyh0cnVlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHVpLnNob3dGdWxsRmllbGRHdWlkZSgpO1xuICAgICAgfVxuICAgIH0sXG4gIH0pO1xuXG4gIHVpLnNob3dUaXRsZSgpO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtcm9vdCcsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwZTE2MjQnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgY2FsbGJhY2tzOiB7XG4gICAgICBwb3N0Qm9vdDogZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0LFxuICAgIH0sXG4gICAgc2NlbmU6IFtzY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyBkZWJ1Zy9wbGF5dGVzdCBoYW5kbGUgb24gd2luZG93LmdhbWVcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgc3RhdGU6IHNjZW5lLmdldFNuYXBzaG90KCksXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuICAgICAgd2luZG93LmdhbWUhLnN0YXRlID0gc2NlbmUuZ2V0U25hcHNob3QoKTtcbiAgICB9LFxuICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgc2NlbmUuc2V0TW9kYWxQYXVzZWQodHJ1ZSk7XG4gICAgfSxcbiAgICByZXN1bWUoKTogdm9pZCB7XG4gICAgICBzY2VuZS5zZXRNb2RhbFBhdXNlZChmYWxzZSk7XG4gICAgfSxcbiAgICBzdGFydFNoaWZ0KHNoaWZ0TnVtYmVyOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgIHVpLmhpZGVUaXRsZSgpO1xuICAgICAgdWkuY2xvc2VEaWFsb2coZmFsc2UpO1xuICAgICAgc2NlbmUuc3RhcnRTaGlmdChzaGlmdE51bWJlciwgZmFsc2UpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgImltcG9ydCB0eXBlIHtcbiAgQmluQ29uZmlnLFxuICBCaW5JZCxcbiAgQ3VyYXRvckJhZGdlLFxuICBFeG9wbGFuZXRDYXJkRGF0YSxcbiAgRmllbGRHdWlkZUVudHJ5LFxuICBTaGlmdENvbmZpZyxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgU1RBUl9DT0xPUlMgPSB7XG4gIE06IDB4ZTg1ZDRhLCAvLyBSZWQgRHdhcmZcbiAgSzogMHhmMjlmNGIsIC8vIE9yYW5nZSBEd2FyZlxuICBHOiAweGY3ZDY2NSwgLy8gU3VuLWxpa2UgWWVsbG93XG4gIEY6IDB4ZmZmMGI4LCAvLyBZZWxsb3ctV2hpdGVcbn07XG5cbmV4cG9ydCBjb25zdCBFWE9QTEFORVRfQ0FSRFM6IFJlY29yZDxzdHJpbmcsIEV4b3BsYW5ldENhcmREYXRhPiA9IHtcbiAgLy8gPT09IFNISUZUIDE6IEtFUExFUiAmIERJU0NPVkVSWSBMRVRURVJTICsgVFJJQ0sgJ2EnID09PVxuICAna2VwbGVyLTE4NmYnOiB7XG4gICAgaWQ6ICdrZXBsZXItMTg2ZicsXG4gICAgZGVzaWduYXRpb246ICdLZXBsZXItMTg2ZicsXG4gICAgcHJlZml4OiAnS2VwbGVyJyxcbiAgICBzdGFyTnVtYmVyOiAnMTg2JyxcbiAgICBsZXR0ZXI6ICdmJyxcbiAgICBpc1RyaWNrU3RhcjogZmFsc2UsXG4gICAgZGlzY292ZXJ5T3JkZXI6IDUsXG4gICAgb3JiaXRJbmRleDogNSxcbiAgICB0b3RhbE9yYml0czogNSxcbiAgICBzdGFyVHlwZTogJ1JlZCBEd2FyZiAoTS10eXBlKScsXG4gICAgc3RhckNvbG9yOiBTVEFSX0NPTE9SUy5NLFxuICAgIHBsYW5ldENvbG9yOiAweDRiOWNkMyxcbiAgICBzaG9ydE5vdGU6ICc1dGggcGxhbmV0IGRpc2NvdmVyZWQgaW4gc3lzdGVtIFx1MjAyMiBIYWJpdGFibGUgem9uZScsXG4gICAgZmFjdE9uQ29ycmVjdDogJ0tlcGxlci0xODZmIHdhcyB0aGUgZmlyc3QgRWFydGgtc2l6ZWQgcGxhbmV0IGZvdW5kIGluIGEgc3Rhclx1MjAxOXMgaGFiaXRhYmxlIHpvbmUhIExldHRlciBcImZcIiA9IDV0aCBwbGFuZXQgZGlzY292ZXJlZC4nLFxuICAgIHN1cnZleUdyb3VwOiAnc3BhY2UnLFxuICB9LFxuICAna2VwbGVyLTIyYic6IHtcbiAgICBpZDogJ2tlcGxlci0yMmInLFxuICAgIGRlc2lnbmF0aW9uOiAnS2VwbGVyLTIyYicsXG4gICAgcHJlZml4OiAnS2VwbGVyJyxcbiAgICBzdGFyTnVtYmVyOiAnMjInLFxuICAgIGxldHRlcjogJ2InLFxuICAgIGlzVHJpY2tTdGFyOiBmYWxzZSxcbiAgICBkaXNjb3ZlcnlPcmRlcjogMSxcbiAgICBvcmJpdEluZGV4OiAxLFxuICAgIHRvdGFsT3JiaXRzOiAxLFxuICAgIHN0YXJUeXBlOiAnU3VuLWxpa2UgKEctdHlwZSknLFxuICAgIHN0YXJDb2xvcjogU1RBUl9DT0xPUlMuRyxcbiAgICBwbGFuZXRDb2xvcjogMHgzYmE4YTAsXG4gICAgc2hvcnROb3RlOiAnMXN0IHBsYW5ldCBkaXNjb3ZlcmVkIGFyb3VuZCBzdGFyIEtlcGxlci0yMicsXG4gICAgZmFjdE9uQ29ycmVjdDogJ0NvcnJlY3QhIExvd2VyY2FzZSBcImJcIiBhbHdheXMgbWFya3MgdGhlIDFzdCBwbGFuZXQgZGlzY292ZXJlZCBhcm91bmQgYSBzdGFyIFx1MjAxNCBuZXZlciBcImFcIiEnLFxuICAgIHN1cnZleUdyb3VwOiAnc3BhY2UnLFxuICB9LFxuICAna2VwbGVyLTE4NmEnOiB7XG4gICAgaWQ6ICdrZXBsZXItMTg2YScsXG4gICAgZGVzaWduYXRpb246ICdLZXBsZXItMTg2YScsXG4gICAgcHJlZml4OiAnS2VwbGVyJyxcbiAgICBzdGFyTnVtYmVyOiAnMTg2JyxcbiAgICBsZXR0ZXI6ICdhJyxcbiAgICBpc1RyaWNrU3RhcjogdHJ1ZSxcbiAgICBkaXNjb3ZlcnlPcmRlcjogMCxcbiAgICBvcmJpdEluZGV4OiAwLFxuICAgIHRvdGFsT3JiaXRzOiA1LFxuICAgIHN0YXJUeXBlOiAnUmVkIER3YXJmIChNLXR5cGUpJyxcbiAgICBzdGFyQ29sb3I6IFNUQVJfQ09MT1JTLk0sXG4gICAgcGxhbmV0Q29sb3I6IFNUQVJfQ09MT1JTLk0sXG4gICAgc2hvcnROb3RlOiAnQ2F0YWxvZyBjaGVjazogRW5kcyBpbiBsb3dlcmNhc2UgXCJhXCIhJyxcbiAgICBmYWN0T25Db3JyZWN0OiAnU2hhcnAgZXllcyEgVGhlcmUgaXMgbmV2ZXIgYSBcIktlcGxlci0xODZhXCIgcGxhbmV0IFx1MjAxNCBsb3dlcmNhc2UgXCJhXCIgYmVsb25ncyB0byB0aGUgaG9zdCBzdGFyIGl0c2VsZi4nLFxuICAgIHN1cnZleUdyb3VwOiAnc3BhY2UnLFxuICB9LFxuICAna2VwbGVyLTQ1MmInOiB7XG4gICAgaWQ6ICdrZXBsZXItNDUyYicsXG4gICAgZGVzaWduYXRpb246ICdLZXBsZXItNDUyYicsXG4gICAgcHJlZml4OiAnS2VwbGVyJyxcbiAgICBzdGFyTnVtYmVyOiAnNDUyJyxcbiAgICBsZXR0ZXI6ICdiJyxcbiAgICBpc1RyaWNrU3RhcjogZmFsc2UsXG4gICAgZGlzY292ZXJ5T3JkZXI6IDEsXG4gICAgb3JiaXRJbmRleDogMSxcbiAgICB0b3RhbE9yYml0czogMixcbiAgICBzdGFyVHlwZTogJ1N1bi1saWtlIChHLXR5cGUpJyxcbiAgICBzdGFyQ29sb3I6IFNUQVJfQ09MT1JTLkcsXG4gICAgcGxhbmV0Q29sb3I6IDB4NWNhNjcyLFxuICAgIHNob3J0Tm90ZTogJzM4NS1kYXkgb3JiaXQgYXJvdW5kIGEgU3VuLWxpa2Ugc3RhcicsXG4gICAgZmFjdE9uQ29ycmVjdDogJ0tlcGxlci00NTJiIG9yYml0cyBhIEctdHlwZSBzdGFyIHZlcnkgc2ltaWxhciB0byBvdXIgU3VuLCBzcG90dGVkIGJ5IE5BU0FcdTIwMTlzIEtlcGxlciBTcGFjZSBUZWxlc2NvcGUuJyxcbiAgICBzdXJ2ZXlHcm91cDogJ3NwYWNlJyxcbiAgfSxcbiAgJ2tlcGxlci0xMWMnOiB7XG4gICAgaWQ6ICdrZXBsZXItMTFjJyxcbiAgICBkZXNpZ25hdGlvbjogJ0tlcGxlci0xMWMnLFxuICAgIHByZWZpeDogJ0tlcGxlcicsXG4gICAgc3Rhck51bWJlcjogJzExJyxcbiAgICBsZXR0ZXI6ICdjJyxcbiAgICBpc1RyaWNrU3RhcjogZmFsc2UsXG4gICAgZGlzY292ZXJ5T3JkZXI6IDIsXG4gICAgb3JiaXRJbmRleDogMixcbiAgICB0b3RhbE9yYml0czogNixcbiAgICBzdGFyVHlwZTogJ1N1bi1saWtlIChHLXR5cGUpJyxcbiAgICBzdGFyQ29sb3I6IFNUQVJfQ09MT1JTLkcsXG4gICAgcGxhbmV0Q29sb3I6IDB4N2E4ZWM3LFxuICAgIHNob3J0Tm90ZTogJzJuZCBwbGFuZXQgZGlzY292ZXJlZCBpbiBhIGNvbXBhY3QgNi1wbGFuZXQgc3lzdGVtJyxcbiAgICBmYWN0T25Db3JyZWN0OiAnS2VwbGVyLTExYyBpcyB0aGUgMm5kIHBsYW5ldCAoXCJjXCIpIGluIG9uZSBvZiB0aGUgbW9zdCB0aWdodGx5IHBhY2tlZCBwbGFuZXRhcnkgc3lzdGVtcyBldmVyIGZvdW5kLicsXG4gICAgc3VydmV5R3JvdXA6ICdzcGFjZScsXG4gIH0sXG4gICdrZXBsZXItNjJlJzoge1xuICAgIGlkOiAna2VwbGVyLTYyZScsXG4gICAgZGVzaWduYXRpb246ICdLZXBsZXItNjJlJyxcbiAgICBwcmVmaXg6ICdLZXBsZXInLFxuICAgIHN0YXJOdW1iZXI6ICc2MicsXG4gICAgbGV0dGVyOiAnZScsXG4gICAgaXNUcmlja1N0YXI6IGZhbHNlLFxuICAgIGRpc2NvdmVyeU9yZGVyOiA0LFxuICAgIG9yYml0SW5kZXg6IDQsXG4gICAgdG90YWxPcmJpdHM6IDUsXG4gICAgc3RhclR5cGU6ICdPcmFuZ2UgRHdhcmYgKEstdHlwZSknLFxuICAgIHN0YXJDb2xvcjogU1RBUl9DT0xPUlMuSyxcbiAgICBwbGFuZXRDb2xvcjogMHg0Y2E2YzksXG4gICAgc2hvcnROb3RlOiAnNHRoIHBsYW5ldCBkaXNjb3ZlcmVkIFx1MjAyMiBQb3NzaWJsZSBvY2VhbiB3b3JsZCcsXG4gICAgZmFjdE9uQ29ycmVjdDogJ0xldHRlciBcImVcIiA9IDR0aCBwbGFuZXQgZGlzY292ZXJlZCBhcm91bmQgS2VwbGVyLTYyIChiPTFzdCwgYz0ybmQsIGQ9M3JkLCBlPTR0aCkuJyxcbiAgICBzdXJ2ZXlHcm91cDogJ3NwYWNlJyxcbiAgfSxcbiAgJ2tlcGxlci05MGEnOiB7XG4gICAgaWQ6ICdrZXBsZXItOTBhJyxcbiAgICBkZXNpZ25hdGlvbjogJ0tlcGxlci05MGEnLFxuICAgIHByZWZpeDogJ0tlcGxlcicsXG4gICAgc3Rhck51bWJlcjogJzkwJyxcbiAgICBsZXR0ZXI6ICdhJyxcbiAgICBpc1RyaWNrU3RhcjogdHJ1ZSxcbiAgICBkaXNjb3ZlcnlPcmRlcjogMCxcbiAgICBvcmJpdEluZGV4OiAwLFxuICAgIHRvdGFsT3JiaXRzOiA4LFxuICAgIHN0YXJUeXBlOiAnU3VuLWxpa2UgKEctdHlwZSknLFxuICAgIHN0YXJDb2xvcjogU1RBUl9DT0xPUlMuRyxcbiAgICBwbGFuZXRDb2xvcjogU1RBUl9DT0xPUlMuRyxcbiAgICBzaG9ydE5vdGU6ICdDYXRhbG9nIGNoZWNrOiBFbmRzIGluIGxvd2VyY2FzZSBcImFcIiEnLFxuICAgIGZhY3RPbkNvcnJlY3Q6ICdOaWNlIGNhdGNoISBLZXBsZXItOTAgaGFzIDggcGxhbmV0cyAoYiB0aHJvdWdoIGkpLCBzbyBcImFcIiBpcyB0aGUgc3RhciBhdCB0aGUgY2VudGVyIScsXG4gICAgc3VydmV5R3JvdXA6ICdzcGFjZScsXG4gIH0sXG4gICdrZXBsZXItMTZiJzoge1xuICAgIGlkOiAna2VwbGVyLTE2YicsXG4gICAgZGVzaWduYXRpb246ICdLZXBsZXItMTZiJyxcbiAgICBwcmVmaXg6ICdLZXBsZXInLFxuICAgIHN0YXJOdW1iZXI6ICcxNicsXG4gICAgbGV0dGVyOiAnYicsXG4gICAgaXNUcmlja1N0YXI6IGZhbHNlLFxuICAgIGRpc2NvdmVyeU9yZGVyOiAxLFxuICAgIG9yYml0SW5kZXg6IDEsXG4gICAgdG90YWxPcmJpdHM6IDEsXG4gICAgc3RhclR5cGU6ICdPcmFuZ2UgRHdhcmYgKEstdHlwZSknLFxuICAgIHN0YXJDb2xvcjogU1RBUl9DT0xPUlMuSyxcbiAgICBwbGFuZXRDb2xvcjogMHhjOTg4NWIsXG4gICAgc2hvcnROb3RlOiAnQ2lyY3VtYmluYXJ5IHBsYW5ldCBvcmJpdGluZyBUV08gc3RhcnMhJyxcbiAgICBmYWN0T25Db3JyZWN0OiAnS2VwbGVyLTE2YiBvcmJpdHMgYSBwYWlyIG9mIHN0YXJzIFx1MjAxNCBhIHJlYWwtd29ybGQgXCJkb3VibGUgc3Vuc2V0XCIgd29ybGQgZm91bmQgYnkgS2VwbGVyIScsXG4gICAgc3VydmV5R3JvdXA6ICdzcGFjZScsXG4gIH0sXG5cbiAgLy8gPT09IFNISUZUIDI6IFRFU1MgLyBUT0kgKyBLRVBMRVIgPT09XG4gICd0b2ktNzAwZCc6IHtcbiAgICBpZDogJ3RvaS03MDBkJyxcbiAgICBkZXNpZ25hdGlvbjogJ1RPSS03MDBkJyxcbiAgICBwcmVmaXg6ICdUT0knLFxuICAgIHN0YXJOdW1iZXI6ICc3MDAnLFxuICAgIGxldHRlcjogJ2QnLFxuICAgIGlzVHJpY2tTdGFyOiBmYWxzZSxcbiAgICBkaXNjb3ZlcnlPcmRlcjogMyxcbiAgICBvcmJpdEluZGV4OiA0LCAvLyA0dGggZnJvbSBzdGFyIGV2ZW4gdGhvdWdoIGRpc2NvdmVyZWQgM3JkIChUT0ktNzAwZSB3YXMgZm91bmQgbGF0ZXIsIGNsb3NlciBpbiEpXG4gICAgdG90YWxPcmJpdHM6IDQsXG4gICAgc3RhclR5cGU6ICdSZWQgRHdhcmYgKE0tdHlwZSknLFxuICAgIHN0YXJDb2xvcjogU1RBUl9DT0xPUlMuTSxcbiAgICBwbGFuZXRDb2xvcjogMHg0ZGE4OGMsXG4gICAgc2hvcnROb3RlOiAnRGlzY292ZXJlZCAzcmQgKFwiZFwiKSwgb3JiaXRzIDR0aCBvdXQgZnJvbSBzdGFyIScsXG4gICAgZmFjdE9uQ29ycmVjdDogJ1RPSS03MDBkIGlzIFRFU1NcdTIwMTlzIGZpcnN0IEVhcnRoLXNpemVkIGhhYml0YWJsZS16b25lIHdvcmxkIFx1MjAxNCBhbmQgVE9JLTcwMGUgb3JiaXRzIGNsb3NlciBpbiBiZWNhdXNlIGxldHRlcnMgZm9sbG93IGRpc2NvdmVyeSBvcmRlciwgbm90IGRpc3RhbmNlIScsXG4gICAgc3VydmV5R3JvdXA6ICdzcGFjZScsXG4gIH0sXG4gICd0b2ktNzAwZSc6IHtcbiAgICBpZDogJ3RvaS03MDBlJyxcbiAgICBkZXNpZ25hdGlvbjogJ1RPSS03MDBlJyxcbiAgICBwcmVmaXg6ICdUT0knLFxuICAgIHN0YXJOdW1iZXI6ICc3MDAnLFxuICAgIGxldHRlcjogJ2UnLFxuICAgIGlzVHJpY2tTdGFyOiBmYWxzZSxcbiAgICBkaXNjb3ZlcnlPcmRlcjogNCxcbiAgICBvcmJpdEluZGV4OiAzLCAvLyBEaXNjb3ZlcmVkIDR0aCAoXCJlXCIpLCBvcmJpdHMgM3JkIChiZXR3ZWVuIGMgYW5kIGQpIVxuICAgIHRvdGFsT3JiaXRzOiA0LFxuICAgIHN0YXJUeXBlOiAnUmVkIER3YXJmIChNLXR5cGUpJyxcbiAgICBzdGFyQ29sb3I6IFNUQVJfQ09MT1JTLk0sXG4gICAgcGxhbmV0Q29sb3I6IDB4NjdiMDhlLFxuICAgIHNob3J0Tm90ZTogJ0Rpc2NvdmVyZWQgNHRoIChcImVcIiksIHNpdHMgSU5TSURFIHBsYW5ldCBkXHUyMDE5cyBvcmJpdCEnLFxuICAgIGZhY3RPbkNvcnJlY3Q6ICdHcmVhdCBkZWNvZGUhIFRPSS03MDBlIHdhcyBmb3VuZCBBRlRFUiBwbGFuZXQgZCwgc28gaXQgZ290IGxldHRlciBcImVcIiBldmVuIHRob3VnaCBpdCBvcmJpdHMgY2xvc2VyIHRvIHRoZSBzdGFyIScsXG4gICAgc3VydmV5R3JvdXA6ICdzcGFjZScsXG4gIH0sXG4gICd0b2ktMTQ1MmInOiB7XG4gICAgaWQ6ICd0b2ktMTQ1MmInLFxuICAgIGRlc2lnbmF0aW9uOiAnVE9JLTE0NTJiJyxcbiAgICBwcmVmaXg6ICdUT0knLFxuICAgIHN0YXJOdW1iZXI6ICcxNDUyJyxcbiAgICBsZXR0ZXI6ICdiJyxcbiAgICBpc1RyaWNrU3RhcjogZmFsc2UsXG4gICAgZGlzY292ZXJ5T3JkZXI6IDEsXG4gICAgb3JiaXRJbmRleDogMSxcbiAgICB0b3RhbE9yYml0czogMSxcbiAgICBzdGFyVHlwZTogJ1JlZCBEd2FyZiAoTS10eXBlKScsXG4gICAgc3RhckNvbG9yOiBTVEFSX0NPTE9SUy5NLFxuICAgIHBsYW5ldENvbG9yOiAweDNiODZjNCxcbiAgICBzaG9ydE5vdGU6ICdURVNTIE9iamVjdCBvZiBJbnRlcmVzdCBcdTIwMjIgRGVlcCBvY2VhbiBjYW5kaWRhdGUnLFxuICAgIGZhY3RPbkNvcnJlY3Q6ICdUT0kgc3RhbmRzIGZvciBcIlRFU1MgT2JqZWN0IG9mIEludGVyZXN0XCIgXHUyMDE0IGEgcGxhbmV0IGNhbmRpZGF0ZSBmbGFnZ2VkIGJ5IE5BU0FcdTIwMTlzIGFsbC1za3kgVEVTUyBzcGFjZSB0ZWxlc2NvcGUuJyxcbiAgICBzdXJ2ZXlHcm91cDogJ3NwYWNlJyxcbiAgfSxcbiAgJ3RvaS0yNzBjJzoge1xuICAgIGlkOiAndG9pLTI3MGMnLFxuICAgIGRlc2lnbmF0aW9uOiAnVE9JLTI3MGMnLFxuICAgIHByZWZpeDogJ1RPSScsXG4gICAgc3Rhck51bWJlcjogJzI3MCcsXG4gICAgbGV0dGVyOiAnYycsXG4gICAgaXNUcmlja1N0YXI6IGZhbHNlLFxuICAgIGRpc2NvdmVyeU9yZGVyOiAyLFxuICAgIG9yYml0SW5kZXg6IDIsXG4gICAgdG90YWxPcmJpdHM6IDMsXG4gICAgc3RhclR5cGU6ICdSZWQgRHdhcmYgKE0tdHlwZSknLFxuICAgIHN0YXJDb2xvcjogU1RBUl9DT0xPUlMuTSxcbiAgICBwbGFuZXRDb2xvcjogMHg3Yzk3ZDEsXG4gICAgc2hvcnROb3RlOiAnMm5kIHBsYW5ldCBkaXNjb3ZlcmVkIFx1MjAyMiBNaW5pLU5lcHR1bmUgbmVhcmJ5JyxcbiAgICBmYWN0T25Db3JyZWN0OiAnVEVTUyBzcGVjaWFsaXplcyBpbiBzY2FubmluZyBuZWFyYnkgYnJpZ2h0IFJlZCBEd2FyZnMgbGlrZSBUT0ktMjcwLCBvbmx5IDczIGxpZ2h0LXllYXJzIGF3YXkuJyxcbiAgICBzdXJ2ZXlHcm91cDogJ3NwYWNlJyxcbiAgfSxcbiAgJ3RvaS03MDBhJzoge1xuICAgIGlkOiAndG9pLTcwMGEnLFxuICAgIGRlc2lnbmF0aW9uOiAnVE9JLTcwMGEnLFxuICAgIHByZWZpeDogJ1RPSScsXG4gICAgc3Rhck51bWJlcjogJzcwMCcsXG4gICAgbGV0dGVyOiAnYScsXG4gICAgaXNUcmlja1N0YXI6IHRydWUsXG4gICAgZGlzY292ZXJ5T3JkZXI6IDAsXG4gICAgb3JiaXRJbmRleDogMCxcbiAgICB0b3RhbE9yYml0czogNCxcbiAgICBzdGFyVHlwZTogJ1JlZCBEd2FyZiAoTS10eXBlKScsXG4gICAgc3RhckNvbG9yOiBTVEFSX0NPTE9SUy5NLFxuICAgIHBsYW5ldENvbG9yOiBTVEFSX0NPTE9SUy5NLFxuICAgIHNob3J0Tm90ZTogJ0NhdGFsb2cgY2hlY2s6IEVuZHMgaW4gbG93ZXJjYXNlIFwiYVwiIScsXG4gICAgZmFjdE9uQ29ycmVjdDogJ0NhdWdodCBpdCEgVE9JLTcwMGEgcmVmZXJzIHRvIHRoZSBSZWQgRHdhcmYgc3RhciBpdHNlbGYsIG5vdCBvbmUgb2YgaXRzIGZvdXIgcGxhbmV0cyAoYiwgYywgZCwgZSkuJyxcbiAgICBzdXJ2ZXlHcm91cDogJ3NwYWNlJyxcbiAgfSxcbiAgJ2tlcGxlci00NDJiJzoge1xuICAgIGlkOiAna2VwbGVyLTQ0MmInLFxuICAgIGRlc2lnbmF0aW9uOiAnS2VwbGVyLTQ0MmInLFxuICAgIHByZWZpeDogJ0tlcGxlcicsXG4gICAgc3Rhck51bWJlcjogJzQ0MicsXG4gICAgbGV0dGVyOiAnYicsXG4gICAgaXNUcmlja1N0YXI6IGZhbHNlLFxuICAgIGRpc2NvdmVyeU9yZGVyOiAxLFxuICAgIG9yYml0SW5kZXg6IDEsXG4gICAgdG90YWxPcmJpdHM6IDEsXG4gICAgc3RhclR5cGU6ICdPcmFuZ2UgRHdhcmYgKEstdHlwZSknLFxuICAgIHN0YXJDb2xvcjogU1RBUl9DT0xPUlMuSyxcbiAgICBwbGFuZXRDb2xvcjogMHg1YWE2N2UsXG4gICAgc2hvcnROb3RlOiAnUm9ja3kgc3VwZXItRWFydGggYXJvdW5kIGEgc3RlYWR5IEstdHlwZSBzdGFyJyxcbiAgICBmYWN0T25Db3JyZWN0OiAnS2VwbGVyLTQ0MmIgYmVsb25ncyBpbiB0aGUgS2VwbGVyIGJpbiBcdTIwMTQgT3JhbmdlIER3YXJmIChLLXR5cGUpIHN0YXJzIHNoaW5lIHN0ZWFkaWx5IGZvciB0ZW5zIG9mIGJpbGxpb25zIG9mIHllYXJzIScsXG4gICAgc3VydmV5R3JvdXA6ICdzcGFjZScsXG4gIH0sXG4gICd0b2ktMTMzOGInOiB7XG4gICAgaWQ6ICd0b2ktMTMzOGInLFxuICAgIGRlc2lnbmF0aW9uOiAnVE9JLTEzMzhiJyxcbiAgICBwcmVmaXg6ICdUT0knLFxuICAgIHN0YXJOdW1iZXI6ICcxMzM4JyxcbiAgICBsZXR0ZXI6ICdiJyxcbiAgICBpc1RyaWNrU3RhcjogZmFsc2UsXG4gICAgZGlzY292ZXJ5T3JkZXI6IDEsXG4gICAgb3JiaXRJbmRleDogMSxcbiAgICB0b3RhbE9yYml0czogMixcbiAgICBzdGFyVHlwZTogJ1N1bi1saWtlIChHLXR5cGUpJyxcbiAgICBzdGFyQ29sb3I6IFNUQVJfQ09MT1JTLkcsXG4gICAgcGxhbmV0Q29sb3I6IDB4ZDk5NmIwLFxuICAgIHNob3J0Tm90ZTogJ1Nwb3R0ZWQgYnkgYSBoaWdoIHNjaG9vbCBpbnRlcm4gdXNpbmcgVEVTUyBkYXRhIScsXG4gICAgZmFjdE9uQ29ycmVjdDogJ0Z1biBmYWN0OiBUT0ktMTMzOGIgd2FzIGRpc2NvdmVyZWQgYnkgYSAxNy15ZWFyLW9sZCBOQVNBIGludGVybiBpbnNwZWN0aW5nIFRFU1MgbGlnaHQgY3VydmVzIScsXG4gICAgc3VydmV5R3JvdXA6ICdzcGFjZScsXG4gIH0sXG4gICdrZXBsZXItMTBiJzoge1xuICAgIGlkOiAna2VwbGVyLTEwYicsXG4gICAgZGVzaWduYXRpb246ICdLZXBsZXItMTBiJyxcbiAgICBwcmVmaXg6ICdLZXBsZXInLFxuICAgIHN0YXJOdW1iZXI6ICcxMCcsXG4gICAgbGV0dGVyOiAnYicsXG4gICAgaXNUcmlja1N0YXI6IGZhbHNlLFxuICAgIGRpc2NvdmVyeU9yZGVyOiAxLFxuICAgIG9yYml0SW5kZXg6IDEsXG4gICAgdG90YWxPcmJpdHM6IDIsXG4gICAgc3RhclR5cGU6ICdTdW4tbGlrZSAoRy10eXBlKScsXG4gICAgc3RhckNvbG9yOiBTVEFSX0NPTE9SUy5HLFxuICAgIHBsYW5ldENvbG9yOiAweGQ5NmIzOCxcbiAgICBzaG9ydE5vdGU6ICcxc3QgY29uZmlybWVkIHJvY2t5IHBsYW5ldCBmb3VuZCBieSBLZXBsZXInLFxuICAgIGZhY3RPbkNvcnJlY3Q6ICdLZXBsZXItMTBiIG9yYml0cyBzbyBjbG9zZSB0byBpdHMgc3RhciB0aGF0IG9uZSB5ZWFyIGxhc3RzIGxlc3MgdGhhbiAyMSBFYXJ0aCBob3VycyEnLFxuICAgIHN1cnZleUdyb3VwOiAnc3BhY2UnLFxuICB9LFxuXG4gIC8vID09PSBTSElGVCAzOiBHUk9VTkQgU1VSVkVZUyAoV0FTUCAmIFRSQVBQSVNUKSA9PT1cbiAgJ3dhc3AtMTJiJzoge1xuICAgIGlkOiAnd2FzcC0xMmInLFxuICAgIGRlc2lnbmF0aW9uOiAnV0FTUC0xMmInLFxuICAgIHByZWZpeDogJ1dBU1AnLFxuICAgIHN0YXJOdW1iZXI6ICcxMicsXG4gICAgbGV0dGVyOiAnYicsXG4gICAgaXNUcmlja1N0YXI6IGZhbHNlLFxuICAgIGRpc2NvdmVyeU9yZGVyOiAxLFxuICAgIG9yYml0SW5kZXg6IDEsXG4gICAgdG90YWxPcmJpdHM6IDEsXG4gICAgc3RhclR5cGU6ICdZZWxsb3ctV2hpdGUgKEYtdHlwZSknLFxuICAgIHN0YXJDb2xvcjogU1RBUl9DT0xPUlMuRixcbiAgICBwbGFuZXRDb2xvcjogMHhiNTRiM2EsXG4gICAgc2hvcnROb3RlOiAnVWx0cmEtaG90IEp1cGl0ZXIgc3RyZXRjaGVkIGludG8gYW4gZWdnIHNoYXBlJyxcbiAgICBmYWN0T25Db3JyZWN0OiAnV0FTUCAoV2lkZSBBbmdsZSBTZWFyY2ggZm9yIFBsYW5ldHMpIHVzZXMgcm9ib3RpYyBncm91bmQgY2FtZXJhcyB0byBjYXRjaCBnaWFudCBIb3QgSnVwaXRlcnMgbGlrZSBXQVNQLTEyYiEnLFxuICAgIHN1cnZleUdyb3VwOiAnZ3JvdW5kJyxcbiAgfSxcbiAgJ3RyYXBwaXN0LTFlJzoge1xuICAgIGlkOiAndHJhcHBpc3QtMWUnLFxuICAgIGRlc2lnbmF0aW9uOiAnVFJBUFBJU1QtMWUnLFxuICAgIHByZWZpeDogJ1RSQVBQSVNUJyxcbiAgICBzdGFyTnVtYmVyOiAnMScsXG4gICAgbGV0dGVyOiAnZScsXG4gICAgaXNUcmlja1N0YXI6IGZhbHNlLFxuICAgIGRpc2NvdmVyeU9yZGVyOiA0LFxuICAgIG9yYml0SW5kZXg6IDQsXG4gICAgdG90YWxPcmJpdHM6IDcsXG4gICAgc3RhclR5cGU6ICdVbHRyYS1Db29sIFJlZCBEd2FyZiAoTThWKScsXG4gICAgc3RhckNvbG9yOiBTVEFSX0NPTE9SUy5NLFxuICAgIHBsYW5ldENvbG9yOiAweDRhYTNiNSxcbiAgICBzaG9ydE5vdGU6ICc0dGggcGxhbmV0IChcImVcIikgb2YgNyBFYXJ0aC1zaXplZCB3b3JsZHMhJyxcbiAgICBmYWN0T25Db3JyZWN0OiAnVFJBUFBJU1QgaXMgYSBncm91bmQtYmFzZWQgcm9ib3RpYyB0ZWxlc2NvcGUgaW4gQ2hpbGUgJiBNb3JvY2NvIHRoYXQgZGlzY292ZXJlZCA3IEVhcnRoLXNpemVkIHdvcmxkcyBhcm91bmQgb25lIHRpbnkgc3RhciEnLFxuICAgIHN1cnZleUdyb3VwOiAnZ3JvdW5kJyxcbiAgfSxcbiAgJ3RyYXBwaXN0LTFkJzoge1xuICAgIGlkOiAndHJhcHBpc3QtMWQnLFxuICAgIGRlc2lnbmF0aW9uOiAnVFJBUFBJU1QtMWQnLFxuICAgIHByZWZpeDogJ1RSQVBQSVNUJyxcbiAgICBzdGFyTnVtYmVyOiAnMScsXG4gICAgbGV0dGVyOiAnZCcsXG4gICAgaXNUcmlja1N0YXI6IGZhbHNlLFxuICAgIGRpc2NvdmVyeU9yZGVyOiAzLFxuICAgIG9yYml0SW5kZXg6IDMsXG4gICAgdG90YWxPcmJpdHM6IDcsXG4gICAgc3RhclR5cGU6ICdVbHRyYS1Db29sIFJlZCBEd2FyZiAoTThWKScsXG4gICAgc3RhckNvbG9yOiBTVEFSX0NPTE9SUy5NLFxuICAgIHBsYW5ldENvbG9yOiAweDhiYjU3YixcbiAgICBzaG9ydE5vdGU6ICczcmQgcGxhbmV0IChcImRcIikgXHUyMDIyIENvbXBhY3Qgcm9ja3kgd29ybGQnLFxuICAgIGZhY3RPbkNvcnJlY3Q6ICdBbGwgNyBUUkFQUElTVC0xIHBsYW5ldHMgKGIgdGhyb3VnaCBoKSBvcmJpdCBjbG9zZXIgdG8gdGhlaXIgdGlueSBzdGFyIHRoYW4gTWVyY3VyeSBvcmJpdHMgb3VyIFN1bi4nLFxuICAgIHN1cnZleUdyb3VwOiAnZ3JvdW5kJyxcbiAgfSxcbiAgJ3dhc3AtMzliJzoge1xuICAgIGlkOiAnd2FzcC0zOWInLFxuICAgIGRlc2lnbmF0aW9uOiAnV0FTUC0zOWInLFxuICAgIHByZWZpeDogJ1dBU1AnLFxuICAgIHN0YXJOdW1iZXI6ICczOScsXG4gICAgbGV0dGVyOiAnYicsXG4gICAgaXNUcmlja1N0YXI6IGZhbHNlLFxuICAgIGRpc2NvdmVyeU9yZGVyOiAxLFxuICAgIG9yYml0SW5kZXg6IDEsXG4gICAgdG90YWxPcmJpdHM6IDEsXG4gICAgc3RhclR5cGU6ICdTdW4tbGlrZSAoRy10eXBlKScsXG4gICAgc3RhckNvbG9yOiBTVEFSX0NPTE9SUy5HLFxuICAgIHBsYW5ldENvbG9yOiAweGQxOWY1MixcbiAgICBzaG9ydE5vdGU6ICdQdWZmeSBTYXR1cm4tbWFzcyBwbGFuZXQgXHUyMDIyIEdyb3VuZCBzdXJ2ZXkgZmluZCcsXG4gICAgZmFjdE9uQ29ycmVjdDogJ0ZpcnN0IGZvdW5kIGJ5IHRoZSBncm91bmQtYmFzZWQgV0FTUCBzdXJ2ZXksIFdBU1AtMzliIGxhdGVyIGhhZCBjYXJib24gZGlveGlkZSBkZXRlY3RlZCBpbiBpdHMgc2t5IScsXG4gICAgc3VydmV5R3JvdXA6ICdncm91bmQnLFxuICB9LFxuICAndHJhcHBpc3QtMWEnOiB7XG4gICAgaWQ6ICd0cmFwcGlzdC0xYScsXG4gICAgZGVzaWduYXRpb246ICdUUkFQUElTVC0xYScsXG4gICAgcHJlZml4OiAnVFJBUFBJU1QnLFxuICAgIHN0YXJOdW1iZXI6ICcxJyxcbiAgICBsZXR0ZXI6ICdhJyxcbiAgICBpc1RyaWNrU3RhcjogdHJ1ZSxcbiAgICBkaXNjb3ZlcnlPcmRlcjogMCxcbiAgICBvcmJpdEluZGV4OiAwLFxuICAgIHRvdGFsT3JiaXRzOiA3LFxuICAgIHN0YXJUeXBlOiAnVWx0cmEtQ29vbCBSZWQgRHdhcmYgKE04ViknLFxuICAgIHN0YXJDb2xvcjogU1RBUl9DT0xPUlMuTSxcbiAgICBwbGFuZXRDb2xvcjogU1RBUl9DT0xPUlMuTSxcbiAgICBzaG9ydE5vdGU6ICdDYXRhbG9nIGNoZWNrOiBFbmRzIGluIGxvd2VyY2FzZSBcImFcIiEnLFxuICAgIGZhY3RPbkNvcnJlY3Q6ICdTcG90IG9uISBUUkFQUElTVC0xYSBpcyB0aGUgdWx0cmEtY29vbCBSZWQgRHdhcmYgc3RhciBpdHNlbGYgXHUyMDE0IGJhcmVseSBsYXJnZXIgdGhhbiBKdXBpdGVyIScsXG4gICAgc3VydmV5R3JvdXA6ICdncm91bmQnLFxuICB9LFxuICAnd2FzcC0xMjFiJzoge1xuICAgIGlkOiAnd2FzcC0xMjFiJyxcbiAgICBkZXNpZ25hdGlvbjogJ1dBU1AtMTIxYicsXG4gICAgcHJlZml4OiAnV0FTUCcsXG4gICAgc3Rhck51bWJlcjogJzEyMScsXG4gICAgbGV0dGVyOiAnYicsXG4gICAgaXNUcmlja1N0YXI6IGZhbHNlLFxuICAgIGRpc2NvdmVyeU9yZGVyOiAxLFxuICAgIG9yYml0SW5kZXg6IDEsXG4gICAgdG90YWxPcmJpdHM6IDEsXG4gICAgc3RhclR5cGU6ICdZZWxsb3ctV2hpdGUgKEYtdHlwZSknLFxuICAgIHN0YXJDb2xvcjogU1RBUl9DT0xPUlMuRixcbiAgICBwbGFuZXRDb2xvcjogMHhjOTVhNzIsXG4gICAgc2hvcnROb3RlOiAnR2xvd2luZyBob3QgZ2FzIGdpYW50IHdpdGggbWV0YWwgY2xvdWRzJyxcbiAgICBmYWN0T25Db3JyZWN0OiAnV0FTUC0xMjFiIHdhcyBjYXVnaHQgYnkgdGhlIGdyb3VuZC1iYXNlZCBXQVNQIHN1cnZleSBcdTIwMTQgaXRzIGRheXNpZGUgaXMgaG90IGVub3VnaCB0byB2YXBvcml6ZSBpcm9uIScsXG4gICAgc3VydmV5R3JvdXA6ICdncm91bmQnLFxuICB9LFxuICAndHJhcHBpc3QtMWcnOiB7XG4gICAgaWQ6ICd0cmFwcGlzdC0xZycsXG4gICAgZGVzaWduYXRpb246ICdUUkFQUElTVC0xZycsXG4gICAgcHJlZml4OiAnVFJBUFBJU1QnLFxuICAgIHN0YXJOdW1iZXI6ICcxJyxcbiAgICBsZXR0ZXI6ICdnJyxcbiAgICBpc1RyaWNrU3RhcjogZmFsc2UsXG4gICAgZGlzY292ZXJ5T3JkZXI6IDYsXG4gICAgb3JiaXRJbmRleDogNixcbiAgICB0b3RhbE9yYml0czogNyxcbiAgICBzdGFyVHlwZTogJ1VsdHJhLUNvb2wgUmVkIER3YXJmIChNOFYpJyxcbiAgICBzdGFyQ29sb3I6IFNUQVJfQ09MT1JTLk0sXG4gICAgcGxhbmV0Q29sb3I6IDB4NWM4ZGM0LFxuICAgIHNob3J0Tm90ZTogJzZ0aCBwbGFuZXQgKFwiZ1wiKSBcdTIwMjIgTGFyZ2VzdCBpbiB0aGUgVFJBUFBJU1QtMSBzeXN0ZW0nLFxuICAgIGZhY3RPbkNvcnJlY3Q6ICdMZXR0ZXIgXCJnXCIgPSA2dGggcGxhbmV0IChiPTEsIGM9MiwgZD0zLCBlPTQsIGY9NSwgZz02KSwgZm91bmQgYnkgdGhlIFRSQVBQSVNUIGdyb3VuZCBzdXJ2ZXkhJyxcbiAgICBzdXJ2ZXlHcm91cDogJ2dyb3VuZCcsXG4gIH0sXG5cbiAgLy8gPT09IFNISUZUIDQ6IENMQVNTSUMgU1RBUiBDQVRBTE9HUyAoSEQgJiBHSikgPT09XG4gICdoZC0yMDk0NThiJzoge1xuICAgIGlkOiAnaGQtMjA5NDU4YicsXG4gICAgZGVzaWduYXRpb246ICdIRCAyMDk0NThiJyxcbiAgICBwcmVmaXg6ICdIRCcsXG4gICAgc3Rhck51bWJlcjogJzIwOTQ1OCcsXG4gICAgbGV0dGVyOiAnYicsXG4gICAgaXNUcmlja1N0YXI6IGZhbHNlLFxuICAgIGRpc2NvdmVyeU9yZGVyOiAxLFxuICAgIG9yYml0SW5kZXg6IDEsXG4gICAgdG90YWxPcmJpdHM6IDEsXG4gICAgc3RhclR5cGU6ICdTdW4tbGlrZSAoRy10eXBlKScsXG4gICAgc3RhckNvbG9yOiBTVEFSX0NPTE9SUy5HLFxuICAgIHBsYW5ldENvbG9yOiAweDRmNzhjNCxcbiAgICBzaG9ydE5vdGU6ICdIZW5yeSBEcmFwZXIgc3RhciBjYXRhbG9nIFx1MjAyMiAxc3QgdHJhbnNpdGluZyBleG9wbGFuZXQnLFxuICAgIGZhY3RPbkNvcnJlY3Q6ICdIRCBzdGFuZHMgZm9yIHRoZSBIZW5yeSBEcmFwZXIgQ2F0YWxvZyBcdTIwMTQgYSBjZW50dXJ5LW9sZCBzdGFyIGxpc3QhIEhEIDIwOTQ1OGIgd2FzIHRoZSBmaXJzdCBwbGFuZXQgZXZlciBzZWVuIHRyYW5zaXRpbmcgaXRzIHN0YXIuJyxcbiAgICBzdXJ2ZXlHcm91cDogJ2NhdGFsb2cnLFxuICB9LFxuICAnZ2otMTIxNGInOiB7XG4gICAgaWQ6ICdnai0xMjE0YicsXG4gICAgZGVzaWduYXRpb246ICdHSiAxMjE0YicsXG4gICAgcHJlZml4OiAnR0onLFxuICAgIHN0YXJOdW1iZXI6ICcxMjE0JyxcbiAgICBsZXR0ZXI6ICdiJyxcbiAgICBpc1RyaWNrU3RhcjogZmFsc2UsXG4gICAgZGlzY292ZXJ5T3JkZXI6IDEsXG4gICAgb3JiaXRJbmRleDogMSxcbiAgICB0b3RhbE9yYml0czogMSxcbiAgICBzdGFyVHlwZTogJ1JlZCBEd2FyZiAoTS10eXBlKScsXG4gICAgc3RhckNvbG9yOiBTVEFSX0NPTE9SUy5NLFxuICAgIHBsYW5ldENvbG9yOiAweDYyYThiOCxcbiAgICBzaG9ydE5vdGU6ICdHbGllc2UtSmFocmVpXHUwMERGIG5lYXJieSBzdGFyIFx1MjAyMiBTdGVhbXkgd2F0ZXItd29ybGQnLFxuICAgIGZhY3RPbkNvcnJlY3Q6ICdHSiBzdGFuZHMgZm9yIEdsaWVzZS1KYWhyZWlcdTAwREYsIGEgY2xhc3NpYyBjYXRhbG9nIG9mIG91ciBjbG9zZXN0IG5laWdoYm9yaW5nIHN0YXJzIHdpdGhpbiB+ODAgbGlnaHQteWVhcnMhJyxcbiAgICBzdXJ2ZXlHcm91cDogJ2NhdGFsb2cnLFxuICB9LFxuICAnaGQtMTg5NzMzYic6IHtcbiAgICBpZDogJ2hkLTE4OTczM2InLFxuICAgIGRlc2lnbmF0aW9uOiAnSEQgMTg5NzMzYicsXG4gICAgcHJlZml4OiAnSEQnLFxuICAgIHN0YXJOdW1iZXI6ICcxODk3MzMnLFxuICAgIGxldHRlcjogJ2InLFxuICAgIGlzVHJpY2tTdGFyOiBmYWxzZSxcbiAgICBkaXNjb3ZlcnlPcmRlcjogMSxcbiAgICBvcmJpdEluZGV4OiAxLFxuICAgIHRvdGFsT3JiaXRzOiAxLFxuICAgIHN0YXJUeXBlOiAnT3JhbmdlIER3YXJmIChLLXR5cGUpJyxcbiAgICBzdGFyQ29sb3I6IFNUQVJfQ09MT1JTLkssXG4gICAgcGxhbmV0Q29sb3I6IDB4MmM2OGI4LFxuICAgIHNob3J0Tm90ZTogJ0RlZXAgY29iYWx0LWJsdWUgZ2FzIGdpYW50IFx1MjAyMiBIZW5yeSBEcmFwZXIgc3RhcicsXG4gICAgZmFjdE9uQ29ycmVjdDogJ0hEIDE4OTczM2IgZ2V0cyBpdHMgbmFtZSBmcm9tIHRoZSBjbGFzc2ljIEhlbnJ5IERyYXBlciAoSEQpIHN0YXIgY2F0YWxvZyBcdTIwMTQgaXRzIGRlZXAgYmx1ZSBza3kgcmFpbnMgc2lkZXdheXMgc2lsaWNhdGUgZ2xhc3MhJyxcbiAgICBzdXJ2ZXlHcm91cDogJ2NhdGFsb2cnLFxuICB9LFxuICAnZ2otNjY3Y2MnOiB7XG4gICAgaWQ6ICdnai02NjdjYycsXG4gICAgZGVzaWduYXRpb246ICdHSiA2NjdDYycsXG4gICAgcHJlZml4OiAnR0onLFxuICAgIHN0YXJOdW1iZXI6ICc2NjdDJyxcbiAgICBsZXR0ZXI6ICdjJyxcbiAgICBpc1RyaWNrU3RhcjogZmFsc2UsXG4gICAgZGlzY292ZXJ5T3JkZXI6IDIsXG4gICAgb3JiaXRJbmRleDogMixcbiAgICB0b3RhbE9yYml0czogMyxcbiAgICBzdGFyVHlwZTogJ1JlZCBEd2FyZiAoTS10eXBlKScsXG4gICAgc3RhckNvbG9yOiBTVEFSX0NPTE9SUy5NLFxuICAgIHBsYW5ldENvbG9yOiAweGM5N2I1NCxcbiAgICBzaG9ydE5vdGU6ICdDYXBpdGFsIFwiQ1wiID0gM3JkIHN0YXI7IGxvd2VyY2FzZSBcImNcIiA9IDJuZCBwbGFuZXQhJyxcbiAgICBmYWN0T25Db3JyZWN0OiAnUHJvLWxldmVsIGRlY29kZSEgSW4gR0ogNjY3Q2MsIGNhcGl0YWwgXCJDXCIgbmFtZXMgdGhlIDNyZCBzdGFyIGluIGEgdHJpcGxlLXN0YXIgc3lzdGVtLCBhbmQgbG93ZXJjYXNlIFwiY1wiIGlzIGl0cyAybmQgcGxhbmV0IScsXG4gICAgc3VydmV5R3JvdXA6ICdjYXRhbG9nJyxcbiAgfSxcbiAgJ2dqLTEyMTRhJzoge1xuICAgIGlkOiAnZ2otMTIxNGEnLFxuICAgIGRlc2lnbmF0aW9uOiAnR0ogMTIxNGEnLFxuICAgIHByZWZpeDogJ0dKJyxcbiAgICBzdGFyTnVtYmVyOiAnMTIxNCcsXG4gICAgbGV0dGVyOiAnYScsXG4gICAgaXNUcmlja1N0YXI6IHRydWUsXG4gICAgZGlzY292ZXJ5T3JkZXI6IDAsXG4gICAgb3JiaXRJbmRleDogMCxcbiAgICB0b3RhbE9yYml0czogMSxcbiAgICBzdGFyVHlwZTogJ1JlZCBEd2FyZiAoTS10eXBlKScsXG4gICAgc3RhckNvbG9yOiBTVEFSX0NPTE9SUy5NLFxuICAgIHBsYW5ldENvbG9yOiBTVEFSX0NPTE9SUy5NLFxuICAgIHNob3J0Tm90ZTogJ0NhdGFsb2cgY2hlY2s6IEVuZHMgaW4gbG93ZXJjYXNlIFwiYVwiIScsXG4gICAgZmFjdE9uQ29ycmVjdDogJ0VhZ2xlIGV5ZXMhIExvd2VyY2FzZSBcImFcIiBhbHdheXMgYmVsb25ncyB0byB0aGUgc3RhciBcdTIwMTQgZXZlbiBpbiBjbGFzc2ljIGNhdGFsb2dzIGxpa2UgR2xpZXNlLUphaHJlaVx1MDBERiAoR0opLicsXG4gICAgc3VydmV5R3JvdXA6ICdjYXRhbG9nJyxcbiAgfSxcbiAgJ2hkLTQwMzA3Zyc6IHtcbiAgICBpZDogJ2hkLTQwMzA3ZycsXG4gICAgZGVzaWduYXRpb246ICdIRCA0MDMwN2cnLFxuICAgIHByZWZpeDogJ0hEJyxcbiAgICBzdGFyTnVtYmVyOiAnNDAzMDcnLFxuICAgIGxldHRlcjogJ2cnLFxuICAgIGlzVHJpY2tTdGFyOiBmYWxzZSxcbiAgICBkaXNjb3ZlcnlPcmRlcjogNixcbiAgICBvcmJpdEluZGV4OiA2LFxuICAgIHRvdGFsT3JiaXRzOiA2LFxuICAgIHN0YXJUeXBlOiAnT3JhbmdlIER3YXJmIChLLXR5cGUpJyxcbiAgICBzdGFyQ29sb3I6IFNUQVJfQ09MT1JTLkssXG4gICAgcGxhbmV0Q29sb3I6IDB4NmJhNjgzLFxuICAgIHNob3J0Tm90ZTogJzZ0aCBwbGFuZXQgKFwiZ1wiKSBhcm91bmQgYSBuZWFyYnkgSGVucnkgRHJhcGVyIHN0YXInLFxuICAgIGZhY3RPbkNvcnJlY3Q6ICdIRCA0MDMwN2cgaXMgYSBzdXBlci1FYXJ0aCBpbiB0aGUgaGFiaXRhYmxlIHpvbmUgb2YgYSBLLXR5cGUgc3RhciBmcm9tIHRoZSBIZW5yeSBEcmFwZXIgY2F0YWxvZy4nLFxuICAgIHN1cnZleUdyb3VwOiAnY2F0YWxvZycsXG4gIH0sXG4gICdnai0zNTdkJzoge1xuICAgIGlkOiAnZ2otMzU3ZCcsXG4gICAgZGVzaWduYXRpb246ICdHSiAzNTdkJyxcbiAgICBwcmVmaXg6ICdHSicsXG4gICAgc3Rhck51bWJlcjogJzM1NycsXG4gICAgbGV0dGVyOiAnZCcsXG4gICAgaXNUcmlja1N0YXI6IGZhbHNlLFxuICAgIGRpc2NvdmVyeU9yZGVyOiAzLFxuICAgIG9yYml0SW5kZXg6IDMsXG4gICAgdG90YWxPcmJpdHM6IDMsXG4gICAgc3RhclR5cGU6ICdSZWQgRHdhcmYgKE0tdHlwZSknLFxuICAgIHN0YXJDb2xvcjogU1RBUl9DT0xPUlMuTSxcbiAgICBwbGFuZXRDb2xvcjogMHg1Yzk2YjgsXG4gICAgc2hvcnROb3RlOiAnM3JkIHBsYW5ldCAoXCJkXCIpIFx1MjAyMiBOZWFyYnkgR2xpZXNlIHN0YXIgMzEgbHkgYXdheScsXG4gICAgZmFjdE9uQ29ycmVjdDogJ0dKIDM1N2Qgb3JiaXRzIGEgbmVhcmJ5IFJlZCBEd2FyZiBpbiB0aGUgR2xpZXNlLUphaHJlaVx1MDBERiBjYXRhbG9nIFx1MjAxNCBqdXN0IDMxIGxpZ2h0LXllYXJzIGZyb20gRWFydGghJyxcbiAgICBzdXJ2ZXlHcm91cDogJ2NhdGFsb2cnLFxuICB9LFxuICAnd2FzcC0xN2InOiB7XG4gICAgaWQ6ICd3YXNwLTE3YicsXG4gICAgZGVzaWduYXRpb246ICdXQVNQLTE3YicsXG4gICAgcHJlZml4OiAnV0FTUCcsXG4gICAgc3Rhck51bWJlcjogJzE3JyxcbiAgICBsZXR0ZXI6ICdiJyxcbiAgICBpc1RyaWNrU3RhcjogZmFsc2UsXG4gICAgZGlzY292ZXJ5T3JkZXI6IDEsXG4gICAgb3JiaXRJbmRleDogMSxcbiAgICB0b3RhbE9yYml0czogMSxcbiAgICBzdGFyVHlwZTogJ1llbGxvdy1XaGl0ZSAoRi10eXBlKScsXG4gICAgc3RhckNvbG9yOiBTVEFSX0NPTE9SUy5GLFxuICAgIHBsYW5ldENvbG9yOiAweDliNmJjOSxcbiAgICBzaG9ydE5vdGU6ICdPcmJpdHMgQkFDS1dBUkRTIGFyb3VuZCBpdHMgaG9zdCBzdGFyIScsXG4gICAgZmFjdE9uQ29ycmVjdDogJ1dBU1AtMTdiIHdhcyB0aGUgZmlyc3QgcGxhbmV0IGRpc2NvdmVyZWQgd2l0aCBhIHJldHJvZ3JhZGUgKGJhY2t3YXJkcykgb3JiaXQsIHNwb3R0ZWQgYnkgdGhlIGdyb3VuZC1iYXNlZCBXQVNQIHN1cnZleS4nLFxuICAgIHN1cnZleUdyb3VwOiAnZ3JvdW5kJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBCSU5TOiBSZWNvcmQ8QmluSWQsIEJpbkNvbmZpZz4gPSB7XG4gIHNwYWNlOiB7XG4gICAgaWQ6ICdzcGFjZScsXG4gICAgdGl0bGU6ICdTcGFjZSBUZWxlc2NvcGVzJyxcbiAgICBzdWJ0aXRsZTogJ0tlcGxlciBcdTIwMjIgVE9JIChURVNTKScsXG4gICAgc3ByaXRlS2V5OiAnYmFkZ2Vfc3BhY2UnLFxuICAgIGFjY2VudENvbG9yOiAweDJkNmNhOCxcbiAgICBob3RrZXk6ICcxJyxcbiAgICBhY2NlcHRzOiAoYykgPT4gIWMuaXNUcmlja1N0YXIgJiYgYy5zdXJ2ZXlHcm91cCA9PT0gJ3NwYWNlJyxcbiAgfSxcbiAga2VwbGVyOiB7XG4gICAgaWQ6ICdrZXBsZXInLFxuICAgIHRpdGxlOiAnS2VwbGVyIFNwYWNlJyxcbiAgICBzdWJ0aXRsZTogJ1ByZWZpeDogS2VwbGVyLScsXG4gICAgc3ByaXRlS2V5OiAnYmFkZ2Vfc3BhY2UnLFxuICAgIGFjY2VudENvbG9yOiAweDJkNmNhOCxcbiAgICBob3RrZXk6ICcxJyxcbiAgICBhY2NlcHRzOiAoYykgPT4gIWMuaXNUcmlja1N0YXIgJiYgYy5wcmVmaXggPT09ICdLZXBsZXInLFxuICB9LFxuICB0ZXNzOiB7XG4gICAgaWQ6ICd0ZXNzJyxcbiAgICB0aXRsZTogJ1RFU1MgLyBUT0knLFxuICAgIHN1YnRpdGxlOiAnUHJlZml4OiBUT0ktJyxcbiAgICBzcHJpdGVLZXk6ICdiYWRnZV9zcGFjZScsXG4gICAgYWNjZW50Q29sb3I6IDB4MmI4YTdlLFxuICAgIGhvdGtleTogJzInLFxuICAgIGFjY2VwdHM6IChjKSA9PiAhYy5pc1RyaWNrU3RhciAmJiBjLnByZWZpeCA9PT0gJ1RPSScsXG4gIH0sXG4gIGdyb3VuZDoge1xuICAgIGlkOiAnZ3JvdW5kJyxcbiAgICB0aXRsZTogJ0dyb3VuZCBTdXJ2ZXlzJyxcbiAgICBzdWJ0aXRsZTogJ1dBU1AgXHUyMDIyIFRSQVBQSVNUJyxcbiAgICBzcHJpdGVLZXk6ICdiYWRnZV9ncm91bmQnLFxuICAgIGFjY2VudENvbG9yOiAweDJiOGE3ZSxcbiAgICBob3RrZXk6ICcyJyxcbiAgICBhY2NlcHRzOiAoYykgPT4gIWMuaXNUcmlja1N0YXIgJiYgYy5zdXJ2ZXlHcm91cCA9PT0gJ2dyb3VuZCcsXG4gIH0sXG4gIGNhdGFsb2c6IHtcbiAgICBpZDogJ2NhdGFsb2cnLFxuICAgIHRpdGxlOiAnU3RhciBDYXRhbG9ncycsXG4gICAgc3VidGl0bGU6ICdIRCBcdTIwMjIgR0ogKEdsaWVzZSknLFxuICAgIHNwcml0ZUtleTogJ2JhZGdlX2NhdGFsb2cnLFxuICAgIGFjY2VudENvbG9yOiAweGE2NjMyNixcbiAgICBob3RrZXk6ICczJyxcbiAgICBhY2NlcHRzOiAoYykgPT4gIWMuaXNUcmlja1N0YXIgJiYgYy5zdXJ2ZXlHcm91cCA9PT0gJ2NhdGFsb2cnLFxuICB9LFxuICBzdGFyX3JlamVjdDoge1xuICAgIGlkOiAnc3Rhcl9yZWplY3QnLFxuICAgIHRpdGxlOiBcIlN0YXIgVHJheSAoJ2EnKVwiLFxuICAgIHN1YnRpdGxlOiAnTm90IGEgUGxhbmV0IScsXG4gICAgc3ByaXRlS2V5OiAnYmFkZ2Vfc3Rhcl9yZWplY3QnLFxuICAgIGFjY2VudENvbG9yOiAweGI4M2I0MixcbiAgICBob3RrZXk6ICc0JyxcbiAgICBhY2NlcHRzOiAoYykgPT4gYy5pc1RyaWNrU3RhcixcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBGSUVMRF9HVUlERVM6IEZpZWxkR3VpZGVFbnRyeVtdID0gW1xuICB7XG4gICAgaWQ6ICdsZXR0ZXJzJyxcbiAgICB0aXRsZTogJ1doeSBJcyBUaGVyZSBOZXZlciBhIFBsYW5ldCBcImFcIj8nLFxuICAgIGtpY2tlcjogJ0NvcmUgUnVsZSBcdTIwMjIgRGlzY292ZXJ5IExldHRlcnMnLFxuICAgIHNwcml0ZUtleTogJ2JhZGdlX3N0YXJfcmVqZWN0JyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ0FzdHJvbm9tZXJzIHJlc2VydmUgbG93ZXJjYXNlIFwiYVwiIChvciBjYXBpdGFsIEEpIGZvciB0aGUgaG9zdCBTVEFSIGl0c2VsZi4gVGhlIGZpcnN0IHBsYW5ldCBkaXNjb3ZlcmVkIGFyb3VuZCBhIHN0YXIgZ2V0cyBsb3dlcmNhc2UgXCJiXCIsIHRoZSBzZWNvbmQgZ2V0cyBcImNcIiwgdGhlbiBcImQsIGUsIGYsIGcsIGhcIi4uLicsXG4gICAgaG93VG9TcG90OlxuICAgICAgJ0ltcG9ydGFudCB0d2lzdDogTGV0dGVycyBmb2xsb3cgdGhlIE9SREVSIE9GIERJU0NPVkVSWSwgbm90IGRpc3RhbmNlIGZyb20gdGhlIHN0YXIhIElmIGEgY2FyZCBlbmRzIGluIGxvd2VyY2FzZSBcImFcIiAobGlrZSBLZXBsZXItMTg2YSksIGl0IGlzIGEgdHJpY2sgU3RhciBjYXJkIFx1MjAxNCBmbGFnIGl0IGFuZCBzZW5kIGl0IHRvIHRoZSBTdGFyIFRyYXkuJyxcbiAgICBleGFtcGxlQ29kZTogJ0tlcGxlci0xODZmJyxcbiAgICBleGFtcGxlQnJlYWtkb3duOiB7XG4gICAgICBwcmVmaXg6ICdLZXBsZXInLFxuICAgICAgcHJlZml4TGFiZWw6ICdUZWxlc2NvcGUnLFxuICAgICAgbnVtYmVyOiAnMTg2JyxcbiAgICAgIG51bWJlckxhYmVsOiAnU3RhciAjJyxcbiAgICAgIGxldHRlcjogJ2YnLFxuICAgICAgbGV0dGVyTGFiZWw6ICc1dGggcGxhbmV0IGZvdW5kJyxcbiAgICB9LFxuICAgIHVubG9ja1NoaWZ0OiAxLFxuICB9LFxuICB7XG4gICAgaWQ6ICdrZXBsZXInLFxuICAgIHRpdGxlOiAnS2VwbGVyIFNwYWNlIFRlbGVzY29wZScsXG4gICAga2lja2VyOiAnU3BhY2UgU3VydmV5IFx1MjAyMiAyMDA5XHUyMDEzMjAxOCcsXG4gICAgc3ByaXRlS2V5OiAnYmFkZ2Vfc3BhY2UnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnTkFTQVx1MjAxOXMgS2VwbGVyIFNwYWNlIFRlbGVzY29wZSBzdGFyZWQgYXQgYSBwYXRjaCBvZiBvdmVyIDE1MCwwMDAgc3RhcnMsIHdhdGNoaW5nIGZvciB0aW55IGRpcHMgaW4gc3RhcmxpZ2h0IHdoZW4gcGxhbmV0cyBjcm9zc2VkIGluIGZyb250IChcInRyYW5zaXRzXCIpLiBJdCBkaXNjb3ZlcmVkIG92ZXIgMiw2MDAgY29uZmlybWVkIGV4b3BsYW5ldHMhJyxcbiAgICBob3dUb1Nwb3Q6XG4gICAgICAnTG9vayBmb3IgdGhlIHByZWZpeCBcIktlcGxlci1cIiBmb2xsb3dlZCBieSBhIHN0YXIgbnVtYmVyIGFuZCBhIHBsYW5ldCBsZXR0ZXIgKGJcdTIwMTNpKS4gUm91dGUgY29uZmlybWVkIHBsYW5ldHMgdG8gdGhlIFNwYWNlIFRlbGVzY29wZXMgLyBLZXBsZXIgYmluLicsXG4gICAgZXhhbXBsZUNvZGU6ICdLZXBsZXItMjJiJyxcbiAgICBleGFtcGxlQnJlYWtkb3duOiB7XG4gICAgICBwcmVmaXg6ICdLZXBsZXInLFxuICAgICAgcHJlZml4TGFiZWw6ICdTcGFjZSBUZWxlc2NvcGUnLFxuICAgICAgbnVtYmVyOiAnMjInLFxuICAgICAgbnVtYmVyTGFiZWw6ICdTeXN0ZW0gIzIyJyxcbiAgICAgIGxldHRlcjogJ2InLFxuICAgICAgbGV0dGVyTGFiZWw6ICcxc3QgcGxhbmV0IGZvdW5kJyxcbiAgICB9LFxuICAgIHVubG9ja1NoaWZ0OiAxLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0ZXNzJyxcbiAgICB0aXRsZTogJ1RFU1MgJiBUT0kgKFRFU1MgT2JqZWN0IG9mIEludGVyZXN0KScsXG4gICAga2lja2VyOiAnU3BhY2UgU3VydmV5IFx1MjAyMiAyMDE4XHUyMDEzUHJlc2VudCcsXG4gICAgc3ByaXRlS2V5OiAnYmFkZ2Vfc3BhY2UnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnVEVTUyBzdGFuZHMgZm9yIFRyYW5zaXRpbmcgRXhvcGxhbmV0IFN1cnZleSBTYXRlbGxpdGUuIFVubGlrZSBLZXBsZXIsIFRFU1Mgc2NhbnMgYWxtb3N0IHRoZSBFTlRJUkUgc2t5LCBodW50aW5nIGZvciBwbGFuZXRzIGFyb3VuZCBicmlnaHQsIG5lYXJieSBzdGFycyAoZXNwZWNpYWxseSBSZWQgRHdhcmZzKS4nLFxuICAgIGhvd1RvU3BvdDpcbiAgICAgICdMb29rIGZvciBcIlRPSS1cIiAoVEVTUyBPYmplY3Qgb2YgSW50ZXJlc3QpLiBSZW1lbWJlcjogVE9JLTcwMGUgd2FzIGRpc2NvdmVyZWQgQUZURVIgVE9JLTcwMGQsIHNvIGl0IGhhcyBsZXR0ZXIgXCJlXCIgZXZlbiB0aG91Z2ggaXQgb3JiaXRzIGNsb3NlciB0byB0aGUgc3RhciEnLFxuICAgIGV4YW1wbGVDb2RlOiAnVE9JLTcwMGQnLFxuICAgIGV4YW1wbGVCcmVha2Rvd246IHtcbiAgICAgIHByZWZpeDogJ1RPSScsXG4gICAgICBwcmVmaXhMYWJlbDogJ1RFU1MgU2F0ZWxsaXRlJyxcbiAgICAgIG51bWJlcjogJzcwMCcsXG4gICAgICBudW1iZXJMYWJlbDogJ1N0YXIgIzcwMCcsXG4gICAgICBsZXR0ZXI6ICdkJyxcbiAgICAgIGxldHRlckxhYmVsOiAnM3JkIHBsYW5ldCBmb3VuZCcsXG4gICAgfSxcbiAgICB1bmxvY2tTaGlmdDogMixcbiAgfSxcbiAge1xuICAgIGlkOiAnZ3JvdW5kJyxcbiAgICB0aXRsZTogJ0dyb3VuZCBTdXJ2ZXlzOiBXQVNQICYgVFJBUFBJU1QnLFxuICAgIGtpY2tlcjogJ0VhcnRoLUJhc2VkIFJvYm90aWMgVGVsZXNjb3BlcycsXG4gICAgc3ByaXRlS2V5OiAnYmFkZ2VfZ3JvdW5kJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ05vdCBhbGwgcGxhbmV0IGh1bnRlcnMgZmx5IGluIHNwYWNlISBXQVNQIChXaWRlIEFuZ2xlIFNlYXJjaCBmb3IgUGxhbmV0cykgdXNlcyByb2JvdGljIGNhbWVyYSBhcnJheXMgaW4gdGhlIENhbmFyeSBJc2xhbmRzICYgU291dGggQWZyaWNhIHRvIHNwb3QgZ2lhbnQgSG90IEp1cGl0ZXJzLiBUUkFQUElTVCB1c2VzIHJvYm90aWMgdGVsZXNjb3BlcyBpbiBDaGlsZSAmIE1vcm9jY28gYW5kIGZvdW5kIDcgRWFydGgtc2l6ZWQgd29ybGRzIGFyb3VuZCBvbmUgdWx0cmEtY29vbCBSZWQgRHdhcmYhJyxcbiAgICBob3dUb1Nwb3Q6XG4gICAgICAnTG9vayBmb3IgXCJXQVNQLVwiIG9yIFwiVFJBUFBJU1QtXCIgYXQgdGhlIHN0YXJ0IG9mIHRoZSBkZXNpZ25hdGlvbi4gUm91dGUgdGhlbSB0byB0aGUgR3JvdW5kIFN1cnZleXMgYmluICh1bmxlc3MgaXQgZW5kcyBpbiBsb3dlcmNhc2UgXCJhXCIhKS4nLFxuICAgIGV4YW1wbGVDb2RlOiAnVFJBUFBJU1QtMWUnLFxuICAgIGV4YW1wbGVCcmVha2Rvd246IHtcbiAgICAgIHByZWZpeDogJ1RSQVBQSVNUJyxcbiAgICAgIHByZWZpeExhYmVsOiAnR3JvdW5kIFRlbGVzY29wZScsXG4gICAgICBudW1iZXI6ICcxJyxcbiAgICAgIG51bWJlckxhYmVsOiAnU3RhciAjMScsXG4gICAgICBsZXR0ZXI6ICdlJyxcbiAgICAgIGxldHRlckxhYmVsOiAnNHRoIHBsYW5ldCBmb3VuZCcsXG4gICAgfSxcbiAgICB1bmxvY2tTaGlmdDogMyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2F0YWxvZ3MnLFxuICAgIHRpdGxlOiAnQ2xhc3NpYyBTdGFyIENhdGFsb2dzOiBIRCAmIEdKJyxcbiAgICBraWNrZXI6ICdIaXN0b3JpYyBBc3Ryb25vbWljYWwgQ2F0YWxvZ3MnLFxuICAgIHNwcml0ZUtleTogJ2JhZGdlX2NhdGFsb2cnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnV2hlbiBhIHBsYW5ldCBpcyBmb3VuZCBhcm91bmQgYSBzdGFyIHRoYXQgd2FzIGFscmVhZHkgZmFtb3VzIGluIGFuIG9sZGVyIHN0YXIgYXRsYXMsIGl0IGtlZXBzIHRoYXQgY2xhc3NpYyBjYXRhbG9nIG5hbWUhIEhEID0gSGVucnkgRHJhcGVyIENhdGFsb2cgKGJyaWdodCBzdGFycyBtYXBwZWQgb3ZlciAxMDAgeWVhcnMgYWdvKS4gR0ogPSBHbGllc2UtSmFocmVpXHUwMERGIENhdGFsb2cgKG91ciBjbG9zZXN0IG5laWdoYm9yaW5nIHN0YXJzIHdpdGhpbiB+ODAgbGlnaHQteWVhcnMpLicsXG4gICAgaG93VG9TcG90OlxuICAgICAgJ0xvb2sgZm9yIFwiSEQgXCIgb3IgXCJHSiBcIiBmb2xsb3dlZCBieSBhIHNwYWNlIGFuZCBudW1iZXIuIFdhdGNoIG91dCBmb3IgY2FwaXRhbCBsZXR0ZXJzIGxpa2UgXCJHSiA2NjdDY1wiIFx1MjAxNCBjYXBpdGFsIEMgaXMgdGhlIDNyZCBzdGFyLCBsb3dlcmNhc2UgYyBpcyB0aGUgMm5kIHBsYW5ldCEnLFxuICAgIGV4YW1wbGVDb2RlOiAnR0ogNjY3Q2MnLFxuICAgIGV4YW1wbGVCcmVha2Rvd246IHtcbiAgICAgIHByZWZpeDogJ0dKJyxcbiAgICAgIHByZWZpeExhYmVsOiAnR2xpZXNlIENhdGFsb2cnLFxuICAgICAgbnVtYmVyOiAnNjY3QycsXG4gICAgICBudW1iZXJMYWJlbDogJ1N0YXIgQyBpbiAjNjY3JyxcbiAgICAgIGxldHRlcjogJ2MnLFxuICAgICAgbGV0dGVyTGFiZWw6ICcybmQgcGxhbmV0IGZvdW5kJyxcbiAgICB9LFxuICAgIHVubG9ja1NoaWZ0OiA0LFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFNISUZUUzogU2hpZnRDb25maWdbXSA9IFtcbiAge1xuICAgIHNoaWZ0TnVtYmVyOiAxLFxuICAgIG5hbWU6ICdTaGlmdCAxOiBLZXBsZXIgJiBEaXNjb3ZlcnkgTGV0dGVycycsXG4gICAgc3VidGl0bGU6ICdMZWFybiB3aHkgcGxhbmV0cyBzdGFydCBhdCBcImJcIiBcdTIwMTQgbmV2ZXIgXCJhXCIhJyxcbiAgICBiaW5zOiBbJ2tlcGxlcicsICdzdGFyX3JlamVjdCddLFxuICAgIGNhcmRJZHM6IFtcbiAgICAgICdrZXBsZXItMjJiJyxcbiAgICAgICdrZXBsZXItMTg2ZicsXG4gICAgICAna2VwbGVyLTE4NmEnLFxuICAgICAgJ2tlcGxlci0xMWMnLFxuICAgICAgJ2tlcGxlci00NTJiJyxcbiAgICAgICdrZXBsZXItNjJlJyxcbiAgICAgICdrZXBsZXItOTBhJyxcbiAgICAgICdrZXBsZXItMTZiJyxcbiAgICBdLFxuICAgIHRha2Vhd2F5OlxuICAgICAgJ1lvdSBtYXN0ZXJlZCB0aGUgZ29sZGVuIHJ1bGUgb2YgZXhvcGxhbmV0IG5hbWluZzogbG93ZXJjYXNlIFwiYVwiIGlzIGFsd2F5cyB0aGUgaG9zdCBzdGFyLCB3aGlsZSBwbGFuZXRzIGdldCBiLCBjLCBkLCBlLCBmLi4uIGluIHRoZSBvcmRlciB0aGV5IHdlcmUgZGlzY292ZXJlZCEnLFxuICAgIGJhZGdlUmV3YXJkSWQ6ICdsZXR0ZXJfZGVjb2RlcicsXG4gIH0sXG4gIHtcbiAgICBzaGlmdE51bWJlcjogMixcbiAgICBuYW1lOiAnU2hpZnQgMjogVEVTUyAvIFRPSSBBbGwtU2t5IEh1bnRlcicsXG4gICAgc3VidGl0bGU6ICdEaXN0aW5ndWlzaCBLZXBsZXIgZnJvbSBURVNTIE9iamVjdHMgb2YgSW50ZXJlc3QgKFRPSSknLFxuICAgIGludHJvR3VpZGVJZDogJ3Rlc3MnLFxuICAgIGJpbnM6IFsna2VwbGVyJywgJ3Rlc3MnLCAnc3Rhcl9yZWplY3QnXSxcbiAgICBjYXJkSWRzOiBbXG4gICAgICAndG9pLTcwMGQnLFxuICAgICAgJ2tlcGxlci00NDJiJyxcbiAgICAgICd0b2ktMTQ1MmInLFxuICAgICAgJ3RvaS03MDBlJyxcbiAgICAgICd0b2ktNzAwYScsXG4gICAgICAndG9pLTI3MGMnLFxuICAgICAgJ2tlcGxlci0xMGInLFxuICAgICAgJ3RvaS0xMzM4YicsXG4gICAgXSxcbiAgICB0YWtlYXdheTpcbiAgICAgICdURVNTIChUT0kpIHNjYW5zIHRoZSB3aG9sZSBza3kgZm9yIG5lYXJieSBzdGFycywgYW5kIFRPSS03MDBlIHByb3ZlZCB0aGF0IHBsYW5ldCBsZXR0ZXJzIGZvbGxvdyBkaXNjb3Zlcnkgb3JkZXIgXHUyMDE0IG5vdCBvcmJpdGFsIGRpc3RhbmNlIScsXG4gICAgYmFkZ2VSZXdhcmRJZDogJ3NwYWNlX3NwZWNpYWxpc3QnLFxuICB9LFxuICB7XG4gICAgc2hpZnROdW1iZXI6IDMsXG4gICAgbmFtZTogJ1NoaWZ0IDM6IEdyb3VuZCBTdXJ2ZXlzIChXQVNQICYgVFJBUFBJU1QpJyxcbiAgICBzdWJ0aXRsZTogJ1NlcGFyYXRlIFNwYWNlIFRlbGVzY29wZXMgZnJvbSBFYXJ0aC1CYXNlZCBSb2JvdGljIFN1cnZleXMnLFxuICAgIGludHJvR3VpZGVJZDogJ2dyb3VuZCcsXG4gICAgYmluczogWydzcGFjZScsICdncm91bmQnLCAnc3Rhcl9yZWplY3QnXSxcbiAgICBjYXJkSWRzOiBbXG4gICAgICAnd2FzcC0xMmInLFxuICAgICAgJ3RyYXBwaXN0LTFlJyxcbiAgICAgICd0b2ktNzAwZCcsXG4gICAgICAnd2FzcC0zOWInLFxuICAgICAgJ3RyYXBwaXN0LTFhJyxcbiAgICAgICd0cmFwcGlzdC0xZCcsXG4gICAgICAna2VwbGVyLTE4NmYnLFxuICAgICAgJ3dhc3AtMTIxYicsXG4gICAgICAndHJhcHBpc3QtMWcnLFxuICAgIF0sXG4gICAgdGFrZWF3YXk6XG4gICAgICAnU3BhY2UgdGVsZXNjb3BlcyAoS2VwbGVyLCBURVNTL1RPSSkgYW5kIEVhcnRoLWJhc2VkIHJvYm90aWMgc3VydmV5cyAoV0FTUCwgVFJBUFBJU1QpIHdvcmsgdG9nZXRoZXIgdG8gdW5jb3ZlciBldmVyeXRoaW5nIGZyb20gc2NvcmNoaW5nIEhvdCBKdXBpdGVycyB0byA3LXdvcmxkIFJlZCBEd2FyZiBzeXN0ZW1zIScsXG4gICAgYmFkZ2VSZXdhcmRJZDogJ2dyb3VuZF9zcG90dGVyJyxcbiAgfSxcbiAge1xuICAgIHNoaWZ0TnVtYmVyOiA0LFxuICAgIG5hbWU6ICdTaGlmdCA0OiBNYXN0ZXIgQXJjaGl2ZSAoSEQgJiBHSiBDYXRhbG9ncyknLFxuICAgIHN1YnRpdGxlOiAnRnVsbCA0LWJpbiBzb3J0aW5nIHdpdGggQ2xhc3NpYyBTdGFyIENhdGFsb2dzICYgVHJpY2sgU3RhcnMnLFxuICAgIGludHJvR3VpZGVJZDogJ2NhdGFsb2dzJyxcbiAgICBiaW5zOiBbJ3NwYWNlJywgJ2dyb3VuZCcsICdjYXRhbG9nJywgJ3N0YXJfcmVqZWN0J10sXG4gICAgY2FyZElkczogW1xuICAgICAgJ2hkLTIwOTQ1OGInLFxuICAgICAgJ2dqLTEyMTRiJyxcbiAgICAgICd0cmFwcGlzdC0xZScsXG4gICAgICAndG9pLTcwMGUnLFxuICAgICAgJ2dqLTEyMTRhJyxcbiAgICAgICdoZC0xODk3MzNiJyxcbiAgICAgICdnai02NjdjYycsXG4gICAgICAnd2FzcC0xN2InLFxuICAgICAgJ2hkLTQwMzA3ZycsXG4gICAgICAnZ2otMzU3ZCcsXG4gICAgXSxcbiAgICB0YWtlYXdheTpcbiAgICAgICdZb3UgYXJlIG5vdyBhIGNlcnRpZmllZCBTdGFybGlnaHQgQXJjaGl2ZSBDdXJhdG9yISBZb3UgY2FuIHJlYWQgcmVhbCBhc3Ryb25vbWljYWwgZGVzaWduYXRpb25zIGZyb20gTkFTQSBzcGFjZSBtaXNzaW9ucywgZ3JvdW5kIG9ic2VydmF0b3JpZXMsIGFuZCBjZW50dXJ5LW9sZCBzdGFyIGNhdGFsb2dzIGF0IGEgZ2xhbmNlLicsXG4gICAgYmFkZ2VSZXdhcmRJZDogJ21hc3Rlcl9hcmNoaXZpc3QnLFxuICB9LFxuICB7XG4gICAgc2hpZnROdW1iZXI6IDUsXG4gICAgbmFtZTogJ0VuZGxlc3MgQXJjaGl2ZTogT3BlbiBDdXJhdG9yIERlc2snLFxuICAgIHN1YnRpdGxlOiAnQWxsIGNhdGFsb2dzIG1peGVkIFx1MjAxNCBzb3J0IGF0IHlvdXIgb3duIHJlbGF4ZWQgcGFjZScsXG4gICAgYmluczogWydzcGFjZScsICdncm91bmQnLCAnY2F0YWxvZycsICdzdGFyX3JlamVjdCddLFxuICAgIGNhcmRJZHM6IE9iamVjdC5rZXlzKEVYT1BMQU5FVF9DQVJEUyksXG4gICAgdGFrZWF3YXk6ICdFdmVyeSByZWNvcmQgeW91IGRlY29kZSBoZWxwcyBrZWVwIHRoZSBvYnNlcnZhdG9yeSBhcmNoaXZlIGFjY3VyYXRlIScsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ1VSQVRPUl9CQURHRVM6IEN1cmF0b3JCYWRnZVtdID0gW1xuICB7XG4gICAgaWQ6ICdsZXR0ZXJfZGVjb2RlcicsXG4gICAgdGl0bGU6ICdMZXR0ZXIgRGVjb2RlcicsXG4gICAgZGVzY3JpcHRpb246ICdDb21wbGV0ZWQgU2hpZnQgMSBhbmQgbWFzdGVyZWQgYiwgYywgZC4uLiBkaXNjb3ZlcnkgbGV0dGVycy4nLFxuICAgIHNwcml0ZUtleTogJ2JhZGdlX3NwYWNlJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3BhY2Vfc3BlY2lhbGlzdCcsXG4gICAgdGl0bGU6ICdTcGFjZSBUZWxlc2NvcGUgU3BlY2lhbGlzdCcsXG4gICAgZGVzY3JpcHRpb246ICdDb21wbGV0ZWQgU2hpZnQgMiBzb3J0aW5nIEtlcGxlciBhbmQgVEVTUyAoVE9JKSB3b3JsZHMuJyxcbiAgICBzcHJpdGVLZXk6ICdiYWRnZV9zcGFjZScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dyb3VuZF9zcG90dGVyJyxcbiAgICB0aXRsZTogJ0dyb3VuZCBTdXJ2ZXkgU3BvdHRlcicsXG4gICAgZGVzY3JpcHRpb246ICdDb21wbGV0ZWQgU2hpZnQgMyBkZWNvZGluZyBXQVNQIGFuZCBUUkFQUElTVCBkaXNjb3Zlcmllcy4nLFxuICAgIHNwcml0ZUtleTogJ2JhZGdlX2dyb3VuZCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21hc3Rlcl9hcmNoaXZpc3QnLFxuICAgIHRpdGxlOiAnTWFzdGVyIFN0YXIgQXJjaGl2aXN0JyxcbiAgICBkZXNjcmlwdGlvbjogJ0NvbXBsZXRlZCBTaGlmdCA0IGFjcm9zcyBhbGwgZm91ciBhc3Ryb25vbWljYWwgY2F0YWxvZyBiaW5zLicsXG4gICAgc3ByaXRlS2V5OiAnYmFkZ2VfY2F0YWxvZycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3N0YXJfY2hlY2tlcicsXG4gICAgdGl0bGU6ICdFYWdsZS1FeWVkIEZhY3QgQ2hlY2tlcicsXG4gICAgZGVzY3JpcHRpb246ICdDYXVnaHQgNCsgdHJpY2sgbG93ZXJjYXNlLVwiYVwiIHN0YXIgY2FyZHMgYmVmb3JlIHRoZXkgZW50ZXJlZCBwbGFuZXQgYmlucy4nLFxuICAgIHNwcml0ZUtleTogJ2JhZGdlX3N0YXJfcmVqZWN0JyxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRNaXNTb3J0SGludChjYXJkOiBFeG9wbGFuZXRDYXJkRGF0YSwgY2hvc2VuQmluOiBCaW5JZCk6IHN0cmluZyB7XG4gIGlmIChjYXJkLmlzVHJpY2tTdGFyKSB7XG4gICAgcmV0dXJuIGBXYWl0ISBcIiR7Y2FyZC5kZXNpZ25hdGlvbn1cIiBlbmRzIGluIGxvd2VyY2FzZSBcImFcIiBcdTIwMTQgdGhhdFx1MjAxOXMgdGhlIGhvc3QgU1RBUiBpdHNlbGYsIG5vdCBhIHBsYW5ldCEgRmxhZyBpdCBhbmQgc2VuZCBpdCB0byB0aGUgU3RhciBUcmF5ICgnYScpLmA7XG4gIH1cbiAgaWYgKGNob3NlbkJpbiA9PT0gJ3N0YXJfcmVqZWN0Jykge1xuICAgIHJldHVybiBgXCIke2NhcmQuZGVzaWduYXRpb259XCIgZW5kcyBpbiBcIiR7Y2FyZC5sZXR0ZXJ9XCIgKHBsYW5ldCAjJHtjYXJkLmRpc2NvdmVyeU9yZGVyfSBkaXNjb3ZlcmVkKSwgc28gaXQgSVMgYSByZWFsIHBsYW5ldCBcdTIwMTQgbm90IGEgaG9zdCBzdGFyIWA7XG4gIH1cbiAgaWYgKGNhcmQucHJlZml4ID09PSAnS2VwbGVyJykge1xuICAgIHJldHVybiBgXCJLZXBsZXItXCIgbWVhbnMgTkFTQVx1MjAxOXMgS2VwbGVyIFNwYWNlIFRlbGVzY29wZSBkaXNjb3ZlcmVkIGl0ISBSb3V0ZSBpdCB0byB0aGUgS2VwbGVyIC8gU3BhY2UgVGVsZXNjb3BlcyBiaW4uYDtcbiAgfVxuICBpZiAoY2FyZC5wcmVmaXggPT09ICdUT0knKSB7XG4gICAgcmV0dXJuIGBcIlRPSS1cIiBzdGFuZHMgZm9yIFRFU1MgT2JqZWN0IG9mIEludGVyZXN0IFx1MjAxNCBhIFNwYWNlIFRlbGVzY29wZSBzdXJ2ZXkgKFRFU1MpIWA7XG4gIH1cbiAgaWYgKGNhcmQucHJlZml4ID09PSAnV0FTUCcpIHtcbiAgICByZXR1cm4gYFwiV0FTUC1cIiAoV2lkZSBBbmdsZSBTZWFyY2ggZm9yIFBsYW5ldHMpIGlzIGFuIEVhcnRoLWJhc2VkIEdyb3VuZCBTdXJ2ZXksIG5vdCBhIHNwYWNlIHRlbGVzY29wZSBvciBvbGQgc3RhciBhdGxhcy5gO1xuICB9XG4gIGlmIChjYXJkLnByZWZpeCA9PT0gJ1RSQVBQSVNUJykge1xuICAgIHJldHVybiBgXCJUUkFQUElTVC1cIiBpcyBhIHJvYm90aWMgR3JvdW5kIFN1cnZleSB0ZWxlc2NvcGUgaW4gQ2hpbGUgJiBNb3JvY2NvIWA7XG4gIH1cbiAgaWYgKGNhcmQucHJlZml4ID09PSAnSEQnKSB7XG4gICAgcmV0dXJuIGBcIkhEXCIgc3RhbmRzIGZvciB0aGUgSGVucnkgRHJhcGVyIENhdGFsb2cgXHUyMDE0IGEgY2xhc3NpYyBTdGFyIENhdGFsb2chYDtcbiAgfVxuICByZXR1cm4gYFwiR0pcIiBzdGFuZHMgZm9yIHRoZSBHbGllc2UtSmFocmVpXHUwMERGIENhdGFsb2cgb2YgbmVhcmJ5IHN0YXJzIFx1MjAxNCBhIGNsYXNzaWMgU3RhciBDYXRhbG9nIWA7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHtcbiAgQklOUyxcbiAgRVhPUExBTkVUX0NBUkRTLFxuICBGSUVMRF9HVUlERVMsXG4gIFNISUZUUyxcbiAgZ2V0TWlzU29ydEhpbnQsXG59IGZyb20gJy4uL2RhdGEvY2F0YWxvZ0RhdGEnO1xuaW1wb3J0IHsgc291bmRNYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8vc291bmRNYW5hZ2VyJztcbmltcG9ydCB7IGdldFNhdmUsIHBlcnNpc3RTYXZlIH0gZnJvbSAnLi4vc3RvcmFnZS9zYXZlTWFuYWdlcic7XG5pbXBvcnQgdHlwZSB7XG4gIEJpbkNvbmZpZyxcbiAgQmluSWQsXG4gIEV4b3BsYW5ldENhcmREYXRhLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgU2hpZnRDb25maWcsXG4gIFN0YW1wVHlwZSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNjZW5lSG9va3Mge1xuICBvblN0YXRlQ2hhbmdlZDogKHN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdCkgPT4gdm9pZDtcbiAgb25Ub2FzdDogKG1lc3NhZ2U6IHN0cmluZywga2luZDogJ3N1Y2Nlc3MnIHwgJ2hpbnQnLCBkdXJhdGlvbk1zPzogbnVtYmVyKSA9PiB2b2lkO1xuICBvblNob3dUdXRvcmlhbDogKCkgPT4gdm9pZDtcbiAgb25TaG93TmV3R3VpZGU6IChndWlkZUlkOiBzdHJpbmcsIHNoaWZ0VGl0bGU6IHN0cmluZywgb25Db250aW51ZTogKCkgPT4gdm9pZCkgPT4gdm9pZDtcbiAgb25TaGlmdENvbXBsZXRlOiAoc3VtbWFyeToge1xuICAgIHNoaWZ0TnVtYmVyOiBudW1iZXI7XG4gICAgc2NvcmU6IG51bWJlcjtcbiAgICBhY2N1cmFjeTogbnVtYmVyO1xuICAgIGN1cmF0ZWRJblNoaWZ0OiBudW1iZXI7XG4gICAgbmV3bHlFYXJuZWRCYWRnZXM6IHN0cmluZ1tdO1xuICB9KSA9PiB2b2lkO1xuICBvblRvZ2dsZUZpZWxkR3VpZGU6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBDYXJkRW50aXR5IHtcbiAgZGF0YTogRXhvcGxhbmV0Q2FyZERhdGE7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgYmdHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgc3RhbXBDb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHN0YW1wVHlwZTogU3RhbXBUeXBlO1xuICBpc0RyYWdnaW5nOiBib29sZWFuO1xuICBpc1JvdXRpbmc6IGJvb2xlYW47XG4gIGJlbHRYOiBudW1iZXI7XG4gIHRhcmdldEJlbHRZOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBCaW5FbnRpdHkge1xuICBjb25maWc6IEJpbkNvbmZpZztcbiAgaW5kZXg6IG51bWJlcjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBiZ0dmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBiYWRnZVNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB0aXRsZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBzdWJUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAga2V5QmFkZ2VUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcmVjdDogUGhhc2VyLkdlb20uUmVjdGFuZ2xlO1xufVxuXG5pbnRlcmZhY2UgU3Rhck1vdGUge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIGJhc2VBbHBoYTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgQXJjaGl2ZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBob29rcyE6IFNjZW5lSG9va3M7XG5cbiAgLy8gVmlzdWFsIGxheWVyc1xuICBwcml2YXRlIGRlc2tCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBiZWx0VGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIGdhdGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZ2F0ZUxhbXAhOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBwcml2YXRlIGdhdGVMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0YW1wU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHN0YXJNb3RlczogU3Rhck1vdGVbXSA9IFtdO1xuXG4gIC8vIEVudGl0aWVzXG4gIHByaXZhdGUgY2FyZHM6IENhcmRFbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIGJpbnM6IEJpbkVudGl0eVtdID0gW107XG4gIHByaXZhdGUgYWN0aXZlQ2FyZDogQ2FyZEVudGl0eSB8IG51bGwgPSBudWxsO1xuXG4gIC8vIExheW91dCBtZXRyaWNzXG4gIHByaXZhdGUgdmlld1cgPSAxMjgwO1xuICBwcml2YXRlIHZpZXdIID0gNzIwO1xuICBwcml2YXRlIGJlbHRZID0gMjMwO1xuICBwcml2YXRlIGJlbHRIID0gMTc2O1xuICBwcml2YXRlIGJlbHRMZWZ0WCA9IDA7XG4gIHByaXZhdGUgZ2F0ZVN0b3BYID0gOTYwO1xuICBwcml2YXRlIGNhcmRXID0gMjQ4O1xuICBwcml2YXRlIGNhcmRIID0gMTQyO1xuXG4gIC8vIEdhbWUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW5Nb2RlOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJyA9ICd0aXRsZSc7XG4gIHByaXZhdGUgY3VycmVudFNoaWZ0OiBTaGlmdENvbmZpZyA9IFNISUZUU1swXTtcbiAgcHJpdmF0ZSBzcGF3blF1ZXVlOiBzdHJpbmdbXSA9IFtdO1xuICBwcml2YXRlIHNwYXduQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzaGlmdFNvcnRlZCA9IDA7XG4gIHByaXZhdGUgc2hpZnRBdHRlbXB0cyA9IDA7XG4gIHByaXZhdGUgc2hpZnRDb3JyZWN0ID0gMDtcbiAgcHJpdmF0ZSBiZWx0UGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbW9kYWxQYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB0aWNrQWNjdW0gPSAwO1xuICBwcml2YXRlIGJlbHRTcGVlZCA9IDYyOyAvLyBnZW50bGUsIHJlbGF4ZWQgcHgvc2VjXG5cbiAgLy8gS2V5IGJpbmRpbmdzXG4gIHByaXZhdGUga2V5SGFuZGxlcnNCb3VuZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQXJjaGl2ZVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRIb29rcyhob29rczogU2NlbmVIb29rcyk6IHZvaWQge1xuICAgIHRoaXMuaG9va3MgPSBob29rcztcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYXJjaGl2ZV9kZXNrJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9hcmNoaXZlX2Rlc2sucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjb252ZXlvcl90cmFjaycsICdhc3NldHMvYmFja2dyb3VuZHMvY29udmV5b3JfdHJhY2sucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdpbmtfc3RhbXAnLCAnYXNzZXRzL3Nwcml0ZXMvaW5rX3N0YW1wLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmFkZ2Vfc3BhY2UnLCAnYXNzZXRzL3Nwcml0ZXMvYmFkZ2Vfc3BhY2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiYWRnZV9ncm91bmQnLCAnYXNzZXRzL3Nwcml0ZXMvYmFkZ2VfZ3JvdW5kLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmFkZ2VfY2F0YWxvZycsICdhc3NldHMvc3ByaXRlcy9iYWRnZV9jYXRhbG9nLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmFkZ2Vfc3Rhcl9yZWplY3QnLCAnYXNzZXRzL3Nwcml0ZXMvYmFkZ2Vfc3Rhcl9yZWplY3QucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIFJlc2V0IHBlci1ydW4gc3RhdGUgY2xlYW5seVxuICAgIHRoaXMuY2FyZHMgPSBbXTtcbiAgICB0aGlzLmJpbnMgPSBbXTtcbiAgICB0aGlzLmFjdGl2ZUNhcmQgPSBudWxsO1xuICAgIHRoaXMuc3Rhck1vdGVzID0gW107XG4gICAgdGhpcy5zcGF3blF1ZXVlID0gW107XG4gICAgdGhpcy5zcGF3bkNvb2xkb3duID0gMDtcbiAgICB0aGlzLmJlbHRQYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLm1vZGFsUGF1c2VkID0gZmFsc2U7XG5cbiAgICB0aGlzLnZpZXdXID0gdGhpcy5zY2FsZS53aWR0aCB8fCAxMjgwO1xuICAgIHRoaXMudmlld0ggPSB0aGlzLnNjYWxlLmhlaWdodCB8fCA3MjA7XG5cbiAgICAvLyAxLiBCYWNrZ3JvdW5kIG9ic2VydmF0b3J5IGRlc2tcbiAgICB0aGlzLmRlc2tCZyA9IHRoaXMuYWRkLmltYWdlKHRoaXMudmlld1cgLyAyLCB0aGlzLnZpZXdIIC8gMiwgJ2FyY2hpdmVfZGVzaycpLnNldERlcHRoKDApO1xuXG4gICAgLy8gMi4gU3VidGxlIGFtYmllbnQgc3RhcmxpZ2h0IG1vdGVzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyNDsgaSsrKSB7XG4gICAgICBjb25zdCBtb3RlID0gdGhpcy5hZGRcbiAgICAgICAgLmNpcmNsZShcbiAgICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKDIwLCBNYXRoLm1heCg0MCwgdGhpcy52aWV3VyAtIDIwKSksXG4gICAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigyMCwgTWF0aC5tYXgoNDAsIHRoaXMudmlld0ggLSAyMCkpLFxuICAgICAgICAgIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigxLjEsIDIuNCksXG4gICAgICAgICAgMHhmN2U1YjQsXG4gICAgICAgICAgMC4zNSxcbiAgICAgICAgKVxuICAgICAgICAuc2V0RGVwdGgoMSk7XG4gICAgICB0aGlzLnN0YXJNb3Rlcy5wdXNoKHtcbiAgICAgICAgc3ByaXRlOiBtb3RlLFxuICAgICAgICBiYXNlQWxwaGE6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjE1LCAwLjQ4KSxcbiAgICAgICAgcGhhc2U6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLCBNYXRoLlBJICogMiksXG4gICAgICAgIHNwZWVkOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC43LCAxLjgpLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gMy4gSGFyZHdhcmUtcmVwZWF0aW5nIENvbnZleW9yIEJlbHQgVGlsZVNwcml0ZVxuICAgIHRoaXMuYmVsdFRpbGUgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUodGhpcy52aWV3VyAvIDIsIHRoaXMuYmVsdFksIHRoaXMudmlld1csIHRoaXMuYmVsdEgsICdjb252ZXlvcl90cmFjaycpXG4gICAgICAuc2V0RGVwdGgoMik7XG5cbiAgICAvLyA0LiBCcmFzcyBJbnNwZWN0aW9uIEdhdGUgU3RvcHBlclxuICAgIHRoaXMuZ2F0ZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5nYXRlTGFtcCA9IHRoaXMuYWRkLmNpcmNsZSgwLCAwLCA3LCAweDVjZDFiZSwgMSkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5nYXRlTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0dBVEUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnI2YwZDI5MCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDUpO1xuXG4gICAgLy8gNS4gRmxvYXRpbmcgSW5rIFN0YW1wIHRvb2wgdmlzdWFsIChzd29vcHMgZG93biBvbiBzdGFtcCBhY3Rpb24hKVxuICAgIHRoaXMuc3RhbXBTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdpbmtfc3RhbXAnKVxuICAgICAgLnNldERlcHRoKDMwKVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpXG4gICAgICAuc2V0U2NhbGUoMC4zMik7XG5cbiAgICAvLyBEcmFnIGV2ZW50c1xuICAgIHRoaXMuaW5wdXQub24oJ2RyYWdzdGFydCcsIHRoaXMub25DYXJkRHJhZ1N0YXJ0LCB0aGlzKTtcbiAgICB0aGlzLmlucHV0Lm9uKCdkcmFnJywgdGhpcy5vbkNhcmREcmFnLCB0aGlzKTtcbiAgICB0aGlzLmlucHV0Lm9uKCdkcmFnZW5kJywgdGhpcy5vbkNhcmREcmFnRW5kLCB0aGlzKTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHRoaXMuYmluZEtleWJvYXJkKCk7XG5cbiAgICAvLyBSZXNwb25zaXZlIHJlc2l6ZVxuICAgIHRoaXMubGF5b3V0KHRoaXMudmlld1csIHRoaXMudmlld0gpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICAgIHRoaXMuaW5wdXQub2ZmKCdkcmFnc3RhcnQnLCB0aGlzLm9uQ2FyZERyYWdTdGFydCwgdGhpcyk7XG4gICAgICB0aGlzLmlucHV0Lm9mZignZHJhZycsIHRoaXMub25DYXJkRHJhZywgdGhpcyk7XG4gICAgICB0aGlzLmlucHV0Lm9mZignZHJhZ2VuZCcsIHRoaXMub25DYXJkRHJhZ0VuZCwgdGhpcyk7XG4gICAgfSk7XG5cbiAgICAvLyBTcGF3biBnZW50bGUgZGVjb3JhdGl2ZSBwcmV2aWV3IGNhcmRzIGJlaGluZCB0aXRsZSBzY3JlZW5cbiAgICB0aGlzLnN0YXJ0VGl0bGVQcmV2aWV3KCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEtleWJvYXJkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmtleUhhbmRsZXJzQm91bmQgfHwgIXRoaXMuaW5wdXQua2V5Ym9hcmQpIHJldHVybjtcbiAgICB0aGlzLmtleUhhbmRsZXJzQm91bmQgPSB0cnVlO1xuXG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZC5vbigna2V5ZG93bicsIChldjogS2V5Ym9hcmRFdmVudCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuTW9kZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAgIGlmIChldi5jb2RlID09PSAnS2V5RycpIHtcbiAgICAgICAgc291bmRNYW5hZ2VyLnBsYXkoJ3BhZ2VfZmxpcCcpO1xuICAgICAgICB0aGlzLmhvb2tzPy5vblRvZ2dsZUZpZWxkR3VpZGUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5tb2RhbFBhdXNlZCkgcmV0dXJuO1xuXG4gICAgICBpZiAoZXYuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnRvZ2dsZUJlbHRQYXVzZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoZXYuY29kZSA9PT0gJ0tleVMnKSB7XG4gICAgICAgIHRoaXMuc3RhbXBBY3RpdmVDYXJkKCdwbGFuZXQnKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGV2LmNvZGUgPT09ICdLZXlGJykge1xuICAgICAgICB0aGlzLnN0YW1wQWN0aXZlQ2FyZCgnc3RhcicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IG51bU1hdGNoID0gL15EaWdpdChbMS00XSkkLy5leGVjKGV2LmNvZGUpO1xuICAgICAgaWYgKG51bU1hdGNoKSB7XG4gICAgICAgIGNvbnN0IGlkeCA9IHBhcnNlSW50KG51bU1hdGNoWzFdLCAxMCkgLSAxO1xuICAgICAgICBjb25zdCBiaW4gPSB0aGlzLmJpbnNbaWR4XTtcbiAgICAgICAgaWYgKGJpbikge1xuICAgICAgICAgIHRoaXMucm91dGVBY3RpdmVDYXJkVG9CaW4oYmluKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpOiB2b2lkIHtcbiAgICB0aGlzLmxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy52aWV3VyA9IE1hdGgubWF4KDMyMCwgdyk7XG4gICAgdGhpcy52aWV3SCA9IE1hdGgubWF4KDMyMCwgaCk7XG5cbiAgICAvLyBDb3ZlciBkZXNrIGJhY2tncm91bmRcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodGhpcy52aWV3VyAvIDIwNDgsIHRoaXMudmlld0ggLyAxMDI0KTtcbiAgICB0aGlzLmRlc2tCZy5zZXRQb3NpdGlvbih0aGlzLnZpZXdXIC8gMiwgdGhpcy52aWV3SCAvIDIpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IHRoaXMudmlld0ggPiB0aGlzLnZpZXdXICogMS4wNTtcbiAgICBjb25zdCBpc1Nob3J0ID0gdGhpcy52aWV3SCA8IDQ2MDtcblxuICAgIC8vIFRvcCBIVUQgdGFrZXMgfjY0cHggb24gZGVza3RvcCAofjEwNHB4IHdyYXBwZWQgb24gbmFycm93IHBvcnRyYWl0IHBob25lcyksIGJvdHRvbSBzdGFtcCBiYXIgdGFrZXMgfjY4cHhcbiAgICBjb25zdCB0b3BTYWZlID0gaXNTaG9ydCA/IDU2IDogaXNQb3J0cmFpdCA/IDExMiA6IDkwO1xuICAgIGNvbnN0IGJvdHRvbVNhZmUgPSBpc1Nob3J0ID8gNjIgOiA3NjtcbiAgICBjb25zdCB1c2FibGVIID0gTWF0aC5tYXgoMjAwLCB0aGlzLnZpZXdIIC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuXG4gICAgLy8gQ2FyZCBkaW1lbnNpb25zIHNjYWxlZCBjbGVhbmx5IGZvciB2aWV3cG9ydFxuICAgIGlmIChpc1BvcnRyYWl0KSB7XG4gICAgICB0aGlzLmNhcmRXID0gTWF0aC5taW4oMjY0LCBNYXRoLmZsb29yKHRoaXMudmlld1cgKiAwLjc0KSk7XG4gICAgICB0aGlzLmNhcmRIID0gTWF0aC5taW4oMTQ0LCBNYXRoLmZsb29yKHVzYWJsZUggKiAwLjI1KSk7XG4gICAgfSBlbHNlIGlmIChpc1Nob3J0KSB7XG4gICAgICB0aGlzLmNhcmRXID0gTWF0aC5taW4oMjIwLCBNYXRoLmZsb29yKHRoaXMudmlld1cgKiAwLjI4KSk7XG4gICAgICB0aGlzLmNhcmRIID0gTWF0aC5taW4oMTEwLCBNYXRoLmZsb29yKHVzYWJsZUggKiAwLjQyKSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY2FyZFcgPSBNYXRoLm1pbigyNjgsIE1hdGguZmxvb3IodGhpcy52aWV3VyAqIDAuMjUpKTtcbiAgICAgIHRoaXMuY2FyZEggPSBNYXRoLm1pbigxNDgsIE1hdGguZmxvb3IodXNhYmxlSCAqIDAuMzApKTtcbiAgICB9XG5cbiAgICB0aGlzLmJlbHRIID0gTWF0aC5yb3VuZCh0aGlzLmNhcmRIICsgMzApO1xuICAgIHRoaXMuYmVsdFkgPSBNYXRoLnJvdW5kKHRvcFNhZmUgKyB0aGlzLmJlbHRIICogMC41Nik7XG4gICAgdGhpcy5iZWx0TGVmdFggPSAtdGhpcy5jYXJkVyAqIDAuNjtcbiAgICB0aGlzLmdhdGVTdG9wWCA9IE1hdGgucm91bmQoXG4gICAgICBpc1BvcnRyYWl0XG4gICAgICAgID8gdGhpcy52aWV3VyAqIDAuNVxuICAgICAgICA6IE1hdGgubWluKHRoaXMudmlld1cgLSB0aGlzLmNhcmRXICogMC42NSAtIDQyLCB0aGlzLnZpZXdXICogMC43NiksXG4gICAgKTtcblxuICAgIC8vIFBvc2l0aW9uIGNvbnZleW9yIFRpbGVTcHJpdGVcbiAgICBjb25zdCBiZWx0U2NhbGVZID0gdGhpcy5iZWx0SCAvIDI1NjtcbiAgICB0aGlzLmJlbHRUaWxlXG4gICAgICAuc2V0UG9zaXRpb24odGhpcy52aWV3VyAvIDIsIHRoaXMuYmVsdFkpXG4gICAgICAuc2V0U2l6ZSh0aGlzLnZpZXdXLCAyNTYpXG4gICAgICAuc2V0U2NhbGUoMSwgYmVsdFNjYWxlWSk7XG5cbiAgICB0aGlzLmRyYXdHYXRlU3RvcHBlcigpO1xuXG4gICAgLy8gUmVwb3NpdGlvbiBhY3RpdmUgY2FyZHMgc21vb3RobHkgb250byBiZWx0WVxuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNhcmRzKSB7XG4gICAgICBjLnRhcmdldEJlbHRZID0gdGhpcy5iZWx0WTtcbiAgICAgIGlmICghYy5pc0RyYWdnaW5nICYmICFjLmlzUm91dGluZykge1xuICAgICAgICBjLmNvbnRhaW5lci55ID0gdGhpcy5iZWx0WTtcbiAgICAgICAgaWYgKGMuYmVsdFggPiB0aGlzLmdhdGVTdG9wWCkge1xuICAgICAgICAgIGMuYmVsdFggPSB0aGlzLmdhdGVTdG9wWDtcbiAgICAgICAgICBjLmNvbnRhaW5lci54ID0gdGhpcy5nYXRlU3RvcFg7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBMYXlvdXQgYmlucyBiZWxvdyB0aGUgY29udmV5b3IgYmVsdFxuICAgIHRoaXMubGF5b3V0Qmlucyh0b3BTYWZlLCBib3R0b21TYWZlLCBpc1BvcnRyYWl0LCBpc1Nob3J0KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0dhdGVTdG9wcGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGd4ID0gdGhpcy5nYXRlU3RvcFggKyB0aGlzLmNhcmRXICogMC41ICsgMTQ7XG4gICAgY29uc3QgdG9wWSA9IHRoaXMuYmVsdFkgLSB0aGlzLmJlbHRIICogMC40ODtcbiAgICBjb25zdCBib3RZID0gdGhpcy5iZWx0WSArIHRoaXMuYmVsdEggKiAwLjQ4O1xuICAgIGNvbnN0IGJhclcgPSAyNDtcblxuICAgIHRoaXMuZ2F0ZUdmeC5jbGVhcigpO1xuICAgIC8vIEJyYXNzIHN0b3BwZXIgcGlsbGFyXG4gICAgdGhpcy5nYXRlR2Z4LmZpbGxTdHlsZSgweDJhMzU0OCwgMC45NSk7XG4gICAgdGhpcy5nYXRlR2Z4LmZpbGxSb3VuZGVkUmVjdChneCAtIGJhclcgLyAyLCB0b3BZLCBiYXJXLCBib3RZIC0gdG9wWSwgNik7XG4gICAgdGhpcy5nYXRlR2Z4LmxpbmVTdHlsZSgyLjUsIDB4ZDRhZjZhLCAxKTtcbiAgICB0aGlzLmdhdGVHZnguc3Ryb2tlUm91bmRlZFJlY3QoZ3ggLSBiYXJXIC8gMiwgdG9wWSwgYmFyVywgYm90WSAtIHRvcFksIDYpO1xuXG4gICAgLy8gQ2F1dGlvbiBicmFzcyBjaGV2cm9ucyBvbiBidW1wZXJcbiAgICB0aGlzLmdhdGVHZnguZmlsbFN0eWxlKDB4ZDRhZjZhLCAwLjc1KTtcbiAgICB0aGlzLmdhdGVHZnguZmlsbFJlY3QoZ3ggLSBiYXJXIC8gMiAtIDQsIHRvcFkgKyAxMiwgNSwgYm90WSAtIHRvcFkgLSAyNCk7XG5cbiAgICB0aGlzLmdhdGVMYW1wLnNldFBvc2l0aW9uKGd4LCB0aGlzLmJlbHRZIC0gMTQpO1xuICAgIHRoaXMuZ2F0ZUxhYmVsLnNldFBvc2l0aW9uKGd4LCB0aGlzLmJlbHRZICsgMTYpLnNldEFuZ2xlKC05MCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQmluc0ZvclNoaWZ0KGJpbklkczogQmluSWRbXSk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJpbnMpIHtcbiAgICAgIGIuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5iaW5zID0gW107XG5cbiAgICBiaW5JZHMuZm9yRWFjaCgoaWQsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgY2ZnID0gQklOU1tpZF07XG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNik7XG4gICAgICBjb25zdCBiZ0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBiYWRnZVNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsIGNmZy5zcHJpdGVLZXkpO1xuICAgICAgY29uc3QgdGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgY2ZnLnRpdGxlLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmYmY0ZTQnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogMTgwIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3Qgc3ViVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGNmZy5zdWJ0aXRsZSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBjb2xvcjogJyNkNGFmNmEnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogMTgwIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3Qga2V5QmFkZ2VUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgYFske2lkeCArIDF9XWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgY29sb3I6ICcjZjBkMjkwJyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMTIxYjJiJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IGxlZnQ6IDUsIHJpZ2h0OiA1LCB0b3A6IDIsIGJvdHRvbTogMiB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDEsIDApO1xuXG4gICAgICBjb250YWluZXIuYWRkKFtiZ0dmeCwgYmFkZ2VTcHJpdGUsIHRpdGxlVGV4dCwgc3ViVGV4dCwga2V5QmFkZ2VUZXh0XSk7XG5cbiAgICAgIGNvbnN0IGJpbkVudGl0eTogQmluRW50aXR5ID0ge1xuICAgICAgICBjb25maWc6IHsgLi4uY2ZnLCBob3RrZXk6IFN0cmluZyhpZHggKyAxKSB9LFxuICAgICAgICBpbmRleDogaWR4LFxuICAgICAgICBjb250YWluZXIsXG4gICAgICAgIGJnR2Z4LFxuICAgICAgICBiYWRnZVNwcml0ZSxcbiAgICAgICAgdGl0bGVUZXh0LFxuICAgICAgICBzdWJUZXh0LFxuICAgICAgICBrZXlCYWRnZVRleHQsXG4gICAgICAgIHJlY3Q6IG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoMCwgMCwgMTYwLCAxNDApLFxuICAgICAgfTtcblxuICAgICAgY29udGFpbmVyLnNldEludGVyYWN0aXZlKFxuICAgICAgICBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC05MCwgLTcwLCAxODAsIDE0MCksXG4gICAgICAgIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWlucyxcbiAgICAgICk7XG4gICAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW5Nb2RlICE9PSAncGxheWluZycgfHwgdGhpcy5tb2RhbFBhdXNlZCkgcmV0dXJuO1xuICAgICAgICBzb3VuZE1hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5yb3V0ZUFjdGl2ZUNhcmRUb0JpbihiaW5FbnRpdHkpO1xuICAgICAgfSk7XG4gICAgICBjb250YWluZXIub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW5Nb2RlICE9PSAncGxheWluZycgfHwgdGhpcy5tb2RhbFBhdXNlZCkgcmV0dXJuO1xuICAgICAgICB0aGlzLmRyYXdCaW5DaHJvbWUoYmluRW50aXR5LCB0cnVlKTtcbiAgICAgIH0pO1xuICAgICAgY29udGFpbmVyLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgICB0aGlzLmRyYXdCaW5DaHJvbWUoYmluRW50aXR5LCBmYWxzZSk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5iaW5zLnB1c2goYmluRW50aXR5KTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSB0aGlzLnZpZXdIID4gdGhpcy52aWV3VyAqIDEuMDU7XG4gICAgY29uc3QgaXNTaG9ydCA9IHRoaXMudmlld0ggPCA0NjA7XG4gICAgdGhpcy5sYXlvdXRCaW5zKGlzU2hvcnQgPyA1NiA6IDc0LCBpc1Nob3J0ID8gNjIgOiA3NiwgaXNQb3J0cmFpdCwgaXNTaG9ydCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dEJpbnMoX3RvcFNhZmU6IG51bWJlciwgYm90dG9tU2FmZTogbnVtYmVyLCBpc1BvcnRyYWl0OiBib29sZWFuLCBpc1Nob3J0OiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYmlucy5sZW5ndGggPT09IDApIHJldHVybjtcblxuICAgIGNvbnN0IGFyZWFUb3AgPSB0aGlzLmJlbHRZICsgdGhpcy5iZWx0SCAqIDAuNSArIChpc1Nob3J0ID8gMTAgOiAyMCk7XG4gICAgY29uc3QgYXJlYUJvdHRvbSA9IHRoaXMudmlld0ggLSBib3R0b21TYWZlIC0gODtcbiAgICBjb25zdCBhcmVhSCA9IE1hdGgubWF4KDEwMCwgYXJlYUJvdHRvbSAtIGFyZWFUb3ApO1xuICAgIGNvbnN0IHBhZFggPSBpc1BvcnRyYWl0ID8gMTQgOiAyODtcbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyODAsIHRoaXMudmlld1cgLSBwYWRYICogMik7XG5cbiAgICBjb25zdCBjb3VudCA9IHRoaXMuYmlucy5sZW5ndGg7XG4gICAgY29uc3QgdXNlVHdvUm93cyA9IGlzUG9ydHJhaXQgJiYgY291bnQgPj0gMztcbiAgICBjb25zdCBjb2xzID0gdXNlVHdvUm93cyA/IDIgOiBjb3VudDtcbiAgICBjb25zdCByb3dzID0gdXNlVHdvUm93cyA/IE1hdGguY2VpbChjb3VudCAvIDIpIDogMTtcblxuICAgIGNvbnN0IGdhcFggPSBpc1BvcnRyYWl0ID8gMTAgOiAxODtcbiAgICBjb25zdCBnYXBZID0gMTI7XG5cbiAgICBjb25zdCBtYXhCaW5XID0gaXNQb3J0cmFpdCA/IDIyMCA6IDI1MDtcbiAgICBjb25zdCBiaW5XID0gTWF0aC5taW4obWF4QmluVywgTWF0aC5mbG9vcigoYXZhaWxXIC0gZ2FwWCAqIChjb2xzIC0gMSkpIC8gY29scykpO1xuICAgIGNvbnN0IGJpbkggPSBNYXRoLm1pbihpc1Nob3J0ID8gMTMyIDogMTk2LCBNYXRoLmZsb29yKChhcmVhSCAtIGdhcFkgKiAocm93cyAtIDEpKSAvIHJvd3MpKTtcblxuICAgIGNvbnN0IHRvdGFsR3JpZEggPSByb3dzICogYmluSCArIChyb3dzIC0gMSkgKiBnYXBZO1xuICAgIGNvbnN0IHN0YXJ0WSA9IGFyZWFUb3AgKyAoYXJlYUggLSB0b3RhbEdyaWRIKSAvIDIgKyBiaW5IIC8gMjtcblxuICAgIHRoaXMuYmlucy5mb3JFYWNoKChiaW4sIGkpID0+IHtcbiAgICAgIGNvbnN0IHIgPSB1c2VUd29Sb3dzID8gTWF0aC5mbG9vcihpIC8gMikgOiAwO1xuICAgICAgY29uc3QgaXRlbXNJblJvdyA9IHVzZVR3b1Jvd3NcbiAgICAgICAgPyByID09PSByb3dzIC0gMSAmJiBjb3VudCAlIDIgPT09IDFcbiAgICAgICAgICA/IDFcbiAgICAgICAgICA6IDJcbiAgICAgICAgOiBjb3VudDtcbiAgICAgIGNvbnN0IGNvbEluUm93ID0gdXNlVHdvUm93cyA/IGkgJSAyIDogaTtcblxuICAgICAgY29uc3Qgcm93VyA9IGl0ZW1zSW5Sb3cgKiBiaW5XICsgKGl0ZW1zSW5Sb3cgLSAxKSAqIGdhcFg7XG4gICAgICBjb25zdCBzdGFydFggPSAodGhpcy52aWV3VyAtIHJvd1cpIC8gMiArIGJpblcgLyAyO1xuXG4gICAgICBjb25zdCBjeCA9IE1hdGgucm91bmQoc3RhcnRYICsgY29sSW5Sb3cgKiAoYmluVyArIGdhcFgpKTtcbiAgICAgIGNvbnN0IGN5ID0gTWF0aC5yb3VuZChzdGFydFkgKyByICogKGJpbkggKyBnYXBZKSk7XG5cbiAgICAgIGJpbi5jb250YWluZXIuc2V0UG9zaXRpb24oY3gsIGN5KTtcbiAgICAgIGJpbi5yZWN0LnNldFRvKGN4IC0gYmluVyAvIDIsIGN5IC0gYmluSCAvIDIsIGJpblcsIGJpbkgpO1xuXG4gICAgICAvLyBVcGRhdGUgaGl0IGFyZWFcbiAgICAgIGJpbi5jb250YWluZXIuaW5wdXQ/LmhpdEFyZWEuc2V0VG8oLWJpblcgLyAyLCAtYmluSCAvIDIsIGJpblcsIGJpbkgpO1xuXG4gICAgICBjb25zdCBjb21wYWN0ID0gYmluSCA8IDEzMDtcbiAgICAgIGNvbnN0IGJhZGdlU2l6ZSA9IGNvbXBhY3QgPyA0NCA6IE1hdGgubWluKDcyLCBNYXRoLmZsb29yKGJpbkggKiAwLjQyKSk7XG4gICAgICBiaW4uYmFkZ2VTcHJpdGVcbiAgICAgICAgLnNldFBvc2l0aW9uKDAsIGNvbXBhY3QgPyAtYmluSCAqIDAuMTggOiAtYmluSCAqIDAuMTYpXG4gICAgICAgIC5zZXREaXNwbGF5U2l6ZShiYWRnZVNpemUsIGJhZGdlU2l6ZSk7XG5cbiAgICAgIGJpbi50aXRsZVRleHRcbiAgICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTRweCcgOiBiaW5XIDwgMTc1ID8gJzE1cHgnIDogJzE4cHgnKVxuICAgICAgICAuc2V0V29yZFdyYXBXaWR0aChiaW5XIC0gMTgpXG4gICAgICAgIC5zZXRQb3NpdGlvbigwLCBjb21wYWN0ID8gYmluSCAqIDAuMTQgOiBiaW5IICogMC4xOCk7XG5cbiAgICAgIGJpbi5zdWJUZXh0XG4gICAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEycHgnKVxuICAgICAgICAuc2V0V29yZFdyYXBXaWR0aChiaW5XIC0gMTYpXG4gICAgICAgIC5zZXRQb3NpdGlvbigwLCBjb21wYWN0ID8gYmluSCAqIDAuMzQgOiBiaW5IICogMC4zNSk7XG5cbiAgICAgIGJpbi5rZXlCYWRnZVRleHRcbiAgICAgICAgLnNldFBvc2l0aW9uKGJpblcgLyAyIC0gOCwgLWJpbkggLyAyICsgOClcbiAgICAgICAgLnNldFZpc2libGUoIXdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyk7XG5cbiAgICAgIHRoaXMuZHJhd0JpbkNocm9tZShiaW4sIGZhbHNlKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JpbkNocm9tZShiaW46IEJpbkVudGl0eSwgaGlnaGxpZ2h0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gYmluLnJlY3Qud2lkdGg7XG4gICAgY29uc3QgaCA9IGJpbi5yZWN0LmhlaWdodDtcbiAgICBjb25zdCBnID0gYmluLmJnR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIERyb3Agc2hhZG93XG4gICAgZy5maWxsU3R5bGUoMHgwNzBjMTYsIDAuNTUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiArIDMsIC1oIC8gMiArIDUsIHcsIGgsIDE0KTtcblxuICAgIC8vIFRyYXkgYm9keVxuICAgIGcuZmlsbFN0eWxlKGhpZ2hsaWdodGVkID8gMHgyMjM2NTQgOiAweDE1MjIzNiwgMC45NCk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDE0KTtcblxuICAgIC8vIFRvcCBjb2xvci1jb2RlZCBhY2NlbnQgYmFyXG4gICAgZy5maWxsU3R5bGUoYmluLmNvbmZpZy5hY2NlbnRDb2xvciwgaGlnaGxpZ2h0ZWQgPyAxIDogMC44NSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyICsgMywgLWggLyAyICsgMywgdyAtIDYsIDksIHsgdGw6IDEwLCB0cjogMTAsIGJsOiAwLCBicjogMCB9KTtcblxuICAgIC8vIEJyYXNzIHJpbVxuICAgIGcubGluZVN0eWxlKGhpZ2hsaWdodGVkID8gMyA6IDIsIGhpZ2hsaWdodGVkID8gMHhmNWRjOWQgOiAweGQ0YWY2YSwgaGlnaGxpZ2h0ZWQgPyAxIDogMC43Mik7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTQpO1xuICB9XG5cbiAgLy8gPT09IFRJVExFIExJVkUgUFJFVklFVyA9PT1cbiAgcHJpdmF0ZSBzdGFydFRpdGxlUHJldmlldygpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICAgIHRoaXMuY2xlYXJDYXJkcygpO1xuICAgIHRoaXMuYnVpbGRCaW5zRm9yU2hpZnQoWydzcGFjZScsICdncm91bmQnLCAnY2F0YWxvZycsICdzdGFyX3JlamVjdCddKTtcbiAgICB0aGlzLnNwYXduUXVldWUgPSBbJ2tlcGxlci0xODZmJywgJ3RvaS03MDBkJywgJ3RyYXBwaXN0LTFlJywgJ2hkLTIwOTQ1OGInXTtcbiAgICB0aGlzLnNwYXduQ2FyZChFWE9QTEFORVRfQ0FSRFNbJ2tlcGxlci0xODZmJ10sIHRoaXMudmlld1cgKiAwLjMyKTtcbiAgICB0aGlzLnNwYXduQ2FyZChFWE9QTEFORVRfQ0FSRFNbJ3RvaS03MDBkJ10sIHRoaXMudmlld1cgKiAwLjY1KTtcbiAgfVxuXG4gIC8vID09PSBTVEFSVCAvIENPTlRJTlVFIFNISUZUID09PVxuICBwdWJsaWMgc3RhcnRTaGlmdChzaGlmdE51bWJlcjogbnVtYmVyLCBzaG93VHV0b3JpYWxJZkZpcnN0ID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMSwgTWF0aC5taW4oNSwgc2hpZnROdW1iZXIpKTtcbiAgICB0aGlzLmN1cnJlbnRTaGlmdCA9IFNISUZUUy5maW5kKChzKSA9PiBzLnNoaWZ0TnVtYmVyID09PSBjbGFtcGVkKSA/PyBTSElGVFNbMF07XG4gICAgdGhpcy5zY3JlZW5Nb2RlID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuY2xlYXJDYXJkcygpO1xuXG4gICAgdGhpcy5zaGlmdFNvcnRlZCA9IDA7XG4gICAgdGhpcy5zaGlmdEF0dGVtcHRzID0gMDtcbiAgICB0aGlzLnNoaWZ0Q29ycmVjdCA9IDA7XG4gICAgdGhpcy5iZWx0UGF1c2VkID0gZmFsc2U7XG5cbiAgICAvLyBCdWlsZCBiaW5zIGZvciB0aGlzIHNoaWZ0XG4gICAgdGhpcy5idWlsZEJpbnNGb3JTaGlmdCh0aGlzLmN1cnJlbnRTaGlmdC5iaW5zKTtcblxuICAgIC8vIFByZXBhcmUgY2FyZCBxdWV1ZVxuICAgIGNvbnN0IGlkcyA9IFsuLi50aGlzLmN1cnJlbnRTaGlmdC5jYXJkSWRzXTtcbiAgICBpZiAodGhpcy5jdXJyZW50U2hpZnQuc2hpZnROdW1iZXIgPT09IDUpIHtcbiAgICAgIFBoYXNlci5VdGlscy5BcnJheS5TaHVmZmxlKGlkcyk7XG4gICAgfVxuICAgIHRoaXMuc3Bhd25RdWV1ZSA9IGlkcztcbiAgICB0aGlzLnNwYXduQ29vbGRvd24gPSAwLjI1O1xuXG4gICAgLy8gVW5sb2NrIHRoaXMgc2hpZnQncyBGaWVsZCBHdWlkZSBpZiBuZWVkZWRcbiAgICBjb25zdCBzYXZlID0gZ2V0U2F2ZSgpO1xuICAgIGNvbnN0IGd1aWRlSWQgPSB0aGlzLmN1cnJlbnRTaGlmdC5pbnRyb0d1aWRlSWQ7XG4gICAgaWYgKGd1aWRlSWQgJiYgIXNhdmUudW5sb2NrZWRHdWlkZXMuaW5jbHVkZXMoZ3VpZGVJZCkpIHtcbiAgICAgIHNhdmUudW5sb2NrZWRHdWlkZXMucHVzaChndWlkZUlkKTtcbiAgICAgIHZvaWQgcGVyc2lzdFNhdmUoeyB1bmxvY2tlZEd1aWRlczogc2F2ZS51bmxvY2tlZEd1aWRlcyB9KTtcbiAgICB9XG5cbiAgICAvLyBTcGF3biBmaXJzdCBjYXJkIGltbWVkaWF0ZWx5IG9udG8gdGhlIGxlZnQgc2lkZSBvZiB0aGUgYmVsdCBzbyB0aGUgZGVzayBmZWVscyBhbGl2ZVxuICAgIGNvbnN0IGZpcnN0SWQgPSB0aGlzLnNwYXduUXVldWUuc2hpZnQoKTtcbiAgICBpZiAoZmlyc3RJZCAmJiBFWE9QTEFORVRfQ0FSRFNbZmlyc3RJZF0pIHtcbiAgICAgIHRoaXMuc3Bhd25DYXJkKEVYT1BMQU5FVF9DQVJEU1tmaXJzdElkXSwgTWF0aC5tYXgoMTIwLCB0aGlzLnZpZXdXICogMC4yKSk7XG4gICAgfVxuXG4gICAgLy8gU2hvdyBvbmJvYXJkaW5nIHR1dG9yaWFsIG9yIG5ldyBjYXRhbG9nIEZpZWxkIEd1aWRlIHBvcC11cCAocGF1c2VzIGJlbHQgYXV0b21hdGljYWxseSlcbiAgICBpZiAoc2hvd1R1dG9yaWFsSWZGaXJzdCAmJiAhc2F2ZS50dXRvcmlhbENvbXBsZXRlZCAmJiBjbGFtcGVkID09PSAxKSB7XG4gICAgICB0aGlzLmhvb2tzPy5vblNob3dUdXRvcmlhbCgpO1xuICAgIH0gZWxzZSBpZiAoZ3VpZGVJZCAmJiBGSUVMRF9HVUlERVMuc29tZSgoZykgPT4gZy5pZCA9PT0gZ3VpZGVJZCkpIHtcbiAgICAgIHRoaXMuaG9va3M/Lm9uU2hvd05ld0d1aWRlKGd1aWRlSWQsIHRoaXMuY3VycmVudFNoaWZ0Lm5hbWUsICgpID0+IHtcbiAgICAgICAgdGhpcy5zZXRNb2RhbFBhdXNlZChmYWxzZSk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckNhcmRzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNhcmRzKSB7XG4gICAgICBjLmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuY2FyZHMgPSBbXTtcbiAgICB0aGlzLmFjdGl2ZUNhcmQgPSBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkNhcmQoZGF0YTogRXhvcGxhbmV0Q2FyZERhdGEsIHN0YXJ0WD86IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHggPSBzdGFydFggPz8gdGhpcy5iZWx0TGVmdFg7XG4gICAgY29uc3QgeSA9IHRoaXMuYmVsdFk7XG4gICAgY29uc3QgdyA9IHRoaXMuY2FyZFc7XG4gICAgY29uc3QgaCA9IHRoaXMuY2FyZEg7XG5cbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoeCwgeSkuc2V0RGVwdGgoMTIpO1xuICAgIGNvbnN0IGJnR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb250YWluZXIuYWRkKGJnR2Z4KTtcblxuICAgIC8vIE1pbmkgT3JiaXRhbCBEaWFncmFtIG9uIHRoZSBsZWZ0IHNpZGUgb2YgdGhlIGluZGV4IGNhcmRcbiAgICBjb25zdCBkaWFnUiA9IE1hdGgubWluKDM4LCBNYXRoLmZsb29yKGggKiAwLjI5KSk7XG4gICAgY29uc3QgZGlhZ1ggPSAtdyAvIDIgKyBkaWFnUiArIDE0O1xuICAgIGNvbnN0IGRpYWdZID0gNjtcbiAgICBjb25zdCBkaWFnR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmRyYXdPcmJpdGFsRGlhZ3JhbShkaWFnR2Z4LCBkaWFnWCwgZGlhZ1ksIGRpYWdSLCBkYXRhKTtcbiAgICBjb250YWluZXIuYWRkKGRpYWdHZngpO1xuXG4gICAgLy8gVGV4dCBjb2x1bW4gb24gdGhlIHJpZ2h0IHNpZGUgb2YgdGhlIGluZGV4IGNhcmRcbiAgICBjb25zdCB0ZXh0WCA9IGRpYWdYICsgZGlhZ1IgKyAxMjtcbiAgICBjb25zdCB0ZXh0QXZhaWxXID0gTWF0aC5tYXgoOTYsIHcgLyAyIC0gdGV4dFggLSAxMCk7XG5cbiAgICBjb25zdCBjb2RlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh0ZXh0WCwgLWggKiAwLjI4LCBkYXRhLmRlc2lnbmF0aW9uLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiB3IDwgMjMwID8gJzE1cHgnIDogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyMxYjIzMzMnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICBjb25zdCBzdGFyVHlwZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQodGV4dFgsIC1oICogMC4wNSwgZGF0YS5zdGFyVHlwZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogdyA8IDIzMCA/ICcxMXB4JyA6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjNGI1YTczJyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IHRleHRBdmFpbFcgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICBjb25zdCBub3RlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh0ZXh0WCwgaCAqIDAuMjIsIGRhdGEuc2hvcnROb3RlLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiB3IDwgMjMwID8gJzExcHgnIDogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyMyYzM2NDgnLFxuICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogdGV4dEF2YWlsVyB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIC8vIFN0YW1wIHNlYWwgY29udGFpbmVyIChoaWRkZW4gdW50aWwgc3RhbXBlZClcbiAgICBjb25zdCBzdGFtcENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcih3ICogMC4xNiwgLWggKiAwLjA0KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBzdGFtcENvbnRhaW5lci5zZXRBbmdsZSgtOSk7XG5cbiAgICBjb250YWluZXIuYWRkKFtjb2RlVGV4dCwgc3RhclR5cGVUZXh0LCBub3RlVGV4dCwgc3RhbXBDb250YWluZXJdKTtcblxuICAgIGNvbnRhaW5lci5zZXRTaXplKHcsIGgpO1xuICAgIGNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZSh7IGRyYWdnYWJsZTogdHJ1ZSwgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIGNvbnN0IGVudGl0eTogQ2FyZEVudGl0eSA9IHtcbiAgICAgIGRhdGEsXG4gICAgICBjb250YWluZXIsXG4gICAgICBiZ0dmeCxcbiAgICAgIHN0YW1wQ29udGFpbmVyLFxuICAgICAgc3RhbXBUeXBlOiAnbm9uZScsXG4gICAgICBpc0RyYWdnaW5nOiBmYWxzZSxcbiAgICAgIGlzUm91dGluZzogZmFsc2UsXG4gICAgICBiZWx0WDogeCxcbiAgICAgIHRhcmdldEJlbHRZOiB5LFxuICAgIH07XG5cbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuTW9kZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMubW9kYWxQYXVzZWQgfHwgZW50aXR5LmlzUm91dGluZykgcmV0dXJuO1xuICAgICAgc291bmRNYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNldEFjdGl2ZUNhcmQoZW50aXR5KTtcbiAgICB9KTtcblxuICAgIHRoaXMuY2FyZHMucHVzaChlbnRpdHkpO1xuICAgIHRoaXMuZHJhd0NhcmRDaHJvbWUoZW50aXR5LCBmYWxzZSk7XG5cbiAgICBpZiAoIXRoaXMuYWN0aXZlQ2FyZCkge1xuICAgICAgdGhpcy5zZXRBY3RpdmVDYXJkKGVudGl0eSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBzb3VuZE1hbmFnZXIucGxheSgnY2FyZF9zbGlkZScsIHsgdm9sdW1lOiAwLjQ1IH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NhcmRDaHJvbWUoY2FyZDogQ2FyZEVudGl0eSwgaXNBY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5jYXJkVztcbiAgICBjb25zdCBoID0gdGhpcy5jYXJkSDtcbiAgICBjb25zdCBnID0gY2FyZC5iZ0dmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyBTb2Z0IGRyb3Agc2hhZG93XG4gICAgZy5maWxsU3R5bGUoMHgwNjBiMTQsIDAuNDUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiArIDQsIC1oIC8gMiArIDYsIHcsIGgsIDEwKTtcblxuICAgIC8vIFdhcm0gYXJjaGl2YWwgcGFyY2htZW50IGluZGV4IGNhcmQgYm9keVxuICAgIGcuZmlsbFN0eWxlKDB4ZjZlZmUwLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTApO1xuXG4gICAgLy8gU3VidGxlIHJ1bGVkIGluZGV4LWNhcmQgbGluZXNcbiAgICBnLmxpbmVTdHlsZSgxLCAweDdiOTZiOCwgMC4yNSk7XG4gICAgZy5saW5lQmV0d2VlbigtdyAvIDIgKyAxMCwgLWggKiAwLjE0LCB3IC8gMiAtIDEwLCAtaCAqIDAuMTQpO1xuICAgIGcubGluZUJldHdlZW4oLXcgLyAyICsgMTAsIGggKiAwLjA4LCB3IC8gMiAtIDEwLCBoICogMC4wOCk7XG4gICAgZy5saW5lQmV0d2VlbigtdyAvIDIgKyAxMCwgaCAqIDAuMzAsIHcgLyAyIC0gMTAsIGggKiAwLjMwKTtcblxuICAgIC8vIFRvcCBhcmNoaXZhbCBoZWFkZXIgc3RyaXBcbiAgICBnLmZpbGxTdHlsZSgweGQ0YWY2YSwgMC40Mik7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyICsgMiwgLWggLyAyICsgMiwgdyAtIDQsIDE0LCB7IHRsOiA4LCB0cjogOCwgYmw6IDAsIGJyOiAwIH0pO1xuXG4gICAgLy8gQm9yZGVyIChoaWdobGlnaHRlZCBnb2xkIHJpbSB3aGVuIGFjdGl2ZSlcbiAgICBnLmxpbmVTdHlsZShpc0FjdGl2ZSA/IDMuNSA6IDEuNSwgaXNBY3RpdmUgPyAweGYyYzk2YiA6IDB4OGE3ZDY1LCAxKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCAxMCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdPcmJpdGFsRGlhZ3JhbShcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHJhZGl1czogbnVtYmVyLFxuICAgIGRhdGE6IEV4b3BsYW5ldENhcmREYXRhLFxuICApOiB2b2lkIHtcbiAgICAvLyBEZWVwIG5hdnkgY2lyY3VsYXIgY2hhcnQgbWVkYWxsaW9uXG4gICAgZy5maWxsU3R5bGUoMHgxMzIwMzYsIDEpO1xuICAgIGcuZmlsbENpcmNsZShjeCwgY3ksIHJhZGl1cyk7XG4gICAgZy5saW5lU3R5bGUoMS41LCAweGM3YTM1ZSwgMC44NSk7XG4gICAgZy5zdHJva2VDaXJjbGUoY3gsIGN5LCByYWRpdXMpO1xuXG4gICAgLy8gQ29uY2VudHJpYyBvcmJpdGFsIHJpbmdzXG4gICAgY29uc3QgcmluZ0NvdW50ID0gTWF0aC5tYXgoMiwgTWF0aC5taW4oNCwgZGF0YS50b3RhbE9yYml0cykpO1xuICAgIGcubGluZVN0eWxlKDEsIDB4OGFhN2M5LCAwLjM4KTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8PSByaW5nQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgciA9IChyYWRpdXMgKiAwLjgyICogaSkgLyByaW5nQ291bnQ7XG4gICAgICBnLnN0cm9rZUNpcmNsZShjeCwgY3ksIHIpO1xuICAgIH1cblxuICAgIC8vIEhvc3Qgc3RhciBpbiBjZW50ZXJcbiAgICBnLmZpbGxTdHlsZShkYXRhLnN0YXJDb2xvciwgMSk7XG4gICAgZy5maWxsQ2lyY2xlKGN4LCBjeSwgZGF0YS5pc1RyaWNrU3RhciA/IDkgOiA2KTtcblxuICAgIGlmIChkYXRhLmlzVHJpY2tTdGFyKSB7XG4gICAgICAvLyBIaWdobGlnaHQgcmluZyBhcm91bmQgdGhlIHN0YXIgaXRzZWxmIChcImFcIiEpXG4gICAgICBnLmxpbmVTdHlsZSgyLCAweGZmNmI2YiwgMC45NSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShjeCwgY3ksIDEzKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gSGlnaGxpZ2h0IHBsYW5ldCBkb3Qgb24gaXRzIG9yYml0YWwgcmluZ1xuICAgICAgY29uc3Qgbm9ybU9yYml0ID0gTWF0aC5taW4oMSwgTWF0aC5tYXgoMC4zMiwgZGF0YS5vcmJpdEluZGV4IC8gTWF0aC5tYXgoMSwgZGF0YS50b3RhbE9yYml0cykpKTtcbiAgICAgIGNvbnN0IHBSYWRpdXMgPSByYWRpdXMgKiAwLjggKiBub3JtT3JiaXQ7XG4gICAgICBjb25zdCBhbmdsZSA9IC0wLjY1ICsgZGF0YS5kaXNjb3ZlcnlPcmRlciAqIDAuOTtcbiAgICAgIGNvbnN0IHB4ID0gY3ggKyBNYXRoLmNvcyhhbmdsZSkgKiBwUmFkaXVzO1xuICAgICAgY29uc3QgcHkgPSBjeSArIE1hdGguc2luKGFuZ2xlKSAqIHBSYWRpdXM7XG5cbiAgICAgIGcuZmlsbFN0eWxlKGRhdGEucGxhbmV0Q29sb3IsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKHB4LCBweSwgNSk7XG4gICAgICBnLmxpbmVTdHlsZSgxLjUsIDB4ZmJmNGU0LCAwLjkpO1xuICAgICAgZy5zdHJva2VDaXJjbGUocHgsIHB5LCA1KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNldEFjdGl2ZUNhcmQoY2FyZDogQ2FyZEVudGl0eSB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZUNhcmQgPSBjYXJkO1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNhcmRzKSB7XG4gICAgICBjb25zdCBpc0FjdCA9IGMgPT09IGNhcmQ7XG4gICAgICB0aGlzLmRyYXdDYXJkQ2hyb21lKGMsIGlzQWN0KTtcbiAgICAgIGMuY29udGFpbmVyLnNldERlcHRoKGlzQWN0ID8gMTUgOiAxMik7XG4gICAgfVxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICAvLyA9PT0gSU5LIFNUQU1QIE1FQ0hBTklDID09PVxuICBwdWJsaWMgc3RhbXBBY3RpdmVDYXJkKG1vZGU6ICdwbGFuZXQnIHwgJ3N0YXInKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuTW9kZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMubW9kYWxQYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBjYXJkID0gdGhpcy5hY3RpdmVDYXJkID8/IHRoaXMuZ2V0RnJvbnRtb3N0Q2FyZCgpO1xuICAgIGlmICghY2FyZCB8fCBjYXJkLmlzUm91dGluZykgcmV0dXJuO1xuXG4gICAgdGhpcy5zZXRBY3RpdmVDYXJkKGNhcmQpO1xuICAgIGNhcmQuc3RhbXBUeXBlID0gbW9kZTtcblxuICAgIC8vIEJ1aWxkIHZpc3VhbCBpbmsgc2VhbCBvbiB0aGUgY2FyZFxuICAgIGNhcmQuc3RhbXBDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIGNvbnN0IHNlYWxHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGlzU3RhciA9IG1vZGUgPT09ICdzdGFyJztcbiAgICBjb25zdCBpbmtDb2xvciA9IGlzU3RhciA/IDB4YjgzYjQyIDogMHgxZTdhNmQ7XG4gICAgY29uc3QgbGFiZWxTdHIgPSBpc1N0YXJcbiAgICAgID8gYFNUQVIgJ2EnIFx1MjAyMiBOT1QgUExBTkVUYFxuICAgICAgOiBgUExBTkVUICMke01hdGgubWF4KDEsIGNhcmQuZGF0YS5kaXNjb3ZlcnlPcmRlcil9ICgke2NhcmQuZGF0YS5sZXR0ZXJ9KWA7XG5cbiAgICBzZWFsR2Z4LmZpbGxTdHlsZSgweGY2ZWZlMCwgMC45Mik7XG4gICAgc2VhbEdmeC5maWxsUm91bmRlZFJlY3QoLTc2LCAtMTUsIDE1MiwgMzAsIDUpO1xuICAgIHNlYWxHZngubGluZVN0eWxlKDIuNSwgaW5rQ29sb3IsIDAuOTUpO1xuICAgIHNlYWxHZnguc3Ryb2tlUm91bmRlZFJlY3QoLTc2LCAtMTUsIDE1MiwgMzAsIDUpO1xuXG4gICAgY29uc3Qgc2VhbFR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBsYWJlbFN0ciwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogaXNTdGFyID8gJyM5ZTI2MmQnIDogJyMxNjYzNTgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjYXJkLnN0YW1wQ29udGFpbmVyLmFkZChbc2VhbEdmeCwgc2VhbFR4dF0pO1xuICAgIGNhcmQuc3RhbXBDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKS5zZXRTY2FsZSgxLjM1KS5zZXRBbHBoYSgwLjIpO1xuXG4gICAgLy8gQW5pbWF0ZSB0aGUgcGh5c2ljYWwgd2FsbnV0LWFuZC1icmFzcyBpbmsgc3RhbXAgcHJlc3Npbmcgb250byB0aGUgY2FyZCFcbiAgICBjb25zdCB3b3JsZFggPSBjYXJkLmNvbnRhaW5lci54ICsgdGhpcy5jYXJkVyAqIDAuMTY7XG4gICAgY29uc3Qgd29ybGRZID0gY2FyZC5jb250YWluZXIueSAtIDY7XG5cbiAgICB0aGlzLnN0YW1wU3ByaXRlXG4gICAgICAuc2V0UG9zaXRpb24od29ybGRYICsgMjYsIHdvcmxkWSAtIDQ2KVxuICAgICAgLnNldFNjYWxlKDAuNDYpXG4gICAgICAuc2V0QWxwaGEoMSlcbiAgICAgIC5zZXRWaXNpYmxlKHRydWUpO1xuXG4gICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHRoaXMuc3RhbXBTcHJpdGUpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnN0YW1wU3ByaXRlLFxuICAgICAgeDogd29ybGRYLFxuICAgICAgeTogd29ybGRZLFxuICAgICAgc2NhbGU6IDAuMzAsXG4gICAgICBkdXJhdGlvbjogMTEwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VJbicsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIHNvdW5kTWFuYWdlci5wbGF5KCdzdGFtcCcpO1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IGNhcmQuc3RhbXBDb250YWluZXIsXG4gICAgICAgICAgc2NhbGU6IDEsXG4gICAgICAgICAgYWxwaGE6IDEsXG4gICAgICAgICAgZHVyYXRpb246IDE0MCxcbiAgICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogdGhpcy5zdGFtcFNwcml0ZSxcbiAgICAgICAgICB5OiB3b3JsZFkgLSA0MCxcbiAgICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgICBzY2FsZTogMC40LFxuICAgICAgICAgIGR1cmF0aW9uOiAyMTAsXG4gICAgICAgICAgZGVsYXk6IDcwLFxuICAgICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHRoaXMuc3RhbXBTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSksXG4gICAgICAgIH0pO1xuICAgICAgfSxcbiAgICB9KTtcblxuICAgIC8vIEdpdmUgaW1tZWRpYXRlIGhlbHBmdWwgZmVlZGJhY2sgaWYgc3RhbXBlZCBhY2N1cmF0ZWx5XG4gICAgaWYgKGlzU3RhciAmJiBjYXJkLmRhdGEuaXNUcmlja1N0YXIpIHtcbiAgICAgIHRoaXMuaG9va3M/Lm9uVG9hc3QoXG4gICAgICAgIGBTdGFtcGVkISBcIiR7Y2FyZC5kYXRhLmRlc2lnbmF0aW9ufVwiIGVuZHMgaW4gJ2EnIFx1MjAxNCBzZW5kIGl0IHRvIHRoZSBTdGFyIFRyYXkhYCxcbiAgICAgICAgJ3N1Y2Nlc3MnLFxuICAgICAgICAyODAwLFxuICAgICAgKTtcbiAgICB9IGVsc2UgaWYgKCFpc1N0YXIgJiYgIWNhcmQuZGF0YS5pc1RyaWNrU3Rhcikge1xuICAgICAgdGhpcy5ob29rcz8ub25Ub2FzdChcbiAgICAgICAgYFZlcmlmaWVkISBcIiR7Y2FyZC5kYXRhLmxldHRlcn1cIiA9IFBsYW5ldCAjJHtjYXJkLmRhdGEuZGlzY292ZXJ5T3JkZXJ9IGRpc2NvdmVyZWQuIE5vdyBwaWNrIGl0cyBzdXJ2ZXkgYmluIWAsXG4gICAgICAgICdzdWNjZXNzJyxcbiAgICAgICAgMjgwMCxcbiAgICAgICk7XG4gICAgfSBlbHNlIGlmIChpc1N0YXIgJiYgIWNhcmQuZGF0YS5pc1RyaWNrU3Rhcikge1xuICAgICAgdGhpcy5ob29rcz8ub25Ub2FzdChcbiAgICAgICAgYENhcmVmdWwhIFwiJHtjYXJkLmRhdGEuZGVzaWduYXRpb259XCIgZW5kcyBpbiBcIiR7Y2FyZC5kYXRhLmxldHRlcn1cIiwgbm90IFwiYVwiIFx1MjAxNCBpdCBJUyBhIHJlYWwgcGxhbmV0IWAsXG4gICAgICAgICdoaW50JyxcbiAgICAgICAgMzIwMCxcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaG9va3M/Lm9uVG9hc3QoXG4gICAgICAgIGBMb29rIGNsb3NlbHkhIFwiJHtjYXJkLmRhdGEuZGVzaWduYXRpb259XCIgZW5kcyBpbiBsb3dlcmNhc2UgXCJhXCIgXHUyMDE0IHRoYXRcdTIwMTlzIHRoZSBob3N0IHN0YXIhYCxcbiAgICAgICAgJ2hpbnQnLFxuICAgICAgICAzMjAwLFxuICAgICAgKTtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgLy8gPT09IERSQUcgJiBEUk9QID09PVxuICBwcml2YXRlIG9uQ2FyZERyYWdTdGFydChfcG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIGdvOiBQaGFzZXIuR2FtZU9iamVjdHMuR2FtZU9iamVjdCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLm1vZGFsUGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgY2FyZCA9IHRoaXMuY2FyZHMuZmluZCgoYykgPT4gYy5jb250YWluZXIgPT09IGdvKTtcbiAgICBpZiAoIWNhcmQgfHwgY2FyZC5pc1JvdXRpbmcpIHJldHVybjtcbiAgICBzb3VuZE1hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBjYXJkLmlzRHJhZ2dpbmcgPSB0cnVlO1xuICAgIHRoaXMuc2V0QWN0aXZlQ2FyZChjYXJkKTtcbiAgICBjYXJkLmNvbnRhaW5lci5zZXREZXB0aCgyNSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHsgdGFyZ2V0czogY2FyZC5jb250YWluZXIsIHNjYWxlOiAxLjA1LCBkdXJhdGlvbjogOTAgfSk7XG4gIH1cblxuICBwcml2YXRlIG9uQ2FyZERyYWcoXG4gICAgX3BvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLFxuICAgIGdvOiBQaGFzZXIuR2FtZU9iamVjdHMuR2FtZU9iamVjdCxcbiAgICBkcmFnWDogbnVtYmVyLFxuICAgIGRyYWdZOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmNhcmRzLmZpbmQoKGMpID0+IGMuY29udGFpbmVyID09PSBnbyk7XG4gICAgaWYgKCFjYXJkIHx8ICFjYXJkLmlzRHJhZ2dpbmcpIHJldHVybjtcbiAgICBjYXJkLmNvbnRhaW5lci5zZXRQb3NpdGlvbihkcmFnWCwgZHJhZ1kpO1xuXG4gICAgLy8gSGlnaGxpZ2h0IGhvdmVyZWQgYmluXG4gICAgZm9yIChjb25zdCBiaW4gb2YgdGhpcy5iaW5zKSB7XG4gICAgICBjb25zdCBvdmVyID0gYmluLnJlY3QuY29udGFpbnMoZHJhZ1gsIGRyYWdZKTtcbiAgICAgIHRoaXMuZHJhd0JpbkNocm9tZShiaW4sIG92ZXIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb25DYXJkRHJhZ0VuZChfcG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIGdvOiBQaGFzZXIuR2FtZU9iamVjdHMuR2FtZU9iamVjdCk6IHZvaWQge1xuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmNhcmRzLmZpbmQoKGMpID0+IGMuY29udGFpbmVyID09PSBnbyk7XG4gICAgaWYgKCFjYXJkIHx8ICFjYXJkLmlzRHJhZ2dpbmcpIHJldHVybjtcbiAgICBjYXJkLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoeyB0YXJnZXRzOiBjYXJkLmNvbnRhaW5lciwgc2NhbGU6IDEsIGR1cmF0aW9uOiA5MCB9KTtcblxuICAgIGNvbnN0IGRyb3BwZWRCaW4gPSB0aGlzLmJpbnMuZmluZCgoYikgPT4gYi5yZWN0LmNvbnRhaW5zKGNhcmQuY29udGFpbmVyLngsIGNhcmQuY29udGFpbmVyLnkpKTtcbiAgICBmb3IgKGNvbnN0IGJpbiBvZiB0aGlzLmJpbnMpIHtcbiAgICAgIHRoaXMuZHJhd0JpbkNocm9tZShiaW4sIGZhbHNlKTtcbiAgICB9XG5cbiAgICBpZiAoZHJvcHBlZEJpbikge1xuICAgICAgdGhpcy5ldmFsdWF0ZVNvcnQoY2FyZCwgZHJvcHBlZEJpbik7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFNuYXAgYmFjayB0byBpdHMgc3BvdCBvbiB0aGUgYmVsdFxuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogY2FyZC5jb250YWluZXIsXG4gICAgICAgIHg6IGNhcmQuYmVsdFgsXG4gICAgICAgIHk6IGNhcmQudGFyZ2V0QmVsdFksXG4gICAgICAgIGR1cmF0aW9uOiAxODAsXG4gICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgLy8gPT09IENMSUNLLUJJTiAvIEtFWUJPQVJEIFJPVVRJTkcgPT09XG4gIHB1YmxpYyByb3V0ZUFjdGl2ZUNhcmRUb0JpbihiaW46IEJpbkVudGl0eSk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLm1vZGFsUGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgY2FyZCA9IHRoaXMuYWN0aXZlQ2FyZCA/PyB0aGlzLmdldEZyb250bW9zdENhcmQoKTtcbiAgICBpZiAoIWNhcmQgfHwgY2FyZC5pc1JvdXRpbmcpIHJldHVybjtcbiAgICB0aGlzLmV2YWx1YXRlU29ydChjYXJkLCBiaW4pO1xuICB9XG5cbiAgcHJpdmF0ZSBldmFsdWF0ZVNvcnQoY2FyZDogQ2FyZEVudGl0eSwgYmluOiBCaW5FbnRpdHkpOiB2b2lkIHtcbiAgICBjYXJkLmlzUm91dGluZyA9IHRydWU7XG4gICAgdGhpcy5zaGlmdEF0dGVtcHRzICs9IDE7XG5cbiAgICBjb25zdCBpc0NvcnJlY3QgPSBiaW4uY29uZmlnLmFjY2VwdHMoY2FyZC5kYXRhKTtcblxuICAgIGlmIChpc0NvcnJlY3QpIHtcbiAgICAgIHRoaXMuc2hpZnRDb3JyZWN0ICs9IDE7XG4gICAgICB0aGlzLnNoaWZ0U29ydGVkICs9IDE7XG5cbiAgICAgIC8vIFNjb3JlOiAxMDAgYmFzZSArIDM1IGJvbnVzIGlmIHN0YW1wZWQgYWNjdXJhdGVseSFcbiAgICAgIGNvbnN0IGFjY3VyYXRlU3RhbXAgPVxuICAgICAgICAoY2FyZC5kYXRhLmlzVHJpY2tTdGFyICYmIGNhcmQuc3RhbXBUeXBlID09PSAnc3RhcicpIHx8XG4gICAgICAgICghY2FyZC5kYXRhLmlzVHJpY2tTdGFyICYmIGNhcmQuc3RhbXBUeXBlID09PSAncGxhbmV0Jyk7XG4gICAgICBjb25zdCBwb2ludHMgPSBhY2N1cmF0ZVN0YW1wID8gMTM1IDogMTAwO1xuICAgICAgdGhpcy5zY29yZSArPSBwb2ludHM7XG5cbiAgICAgIC8vIFBlcnNpc3QgbGlmZXRpbWUgc3RhdHNcbiAgICAgIGNvbnN0IHNhdmUgPSBnZXRTYXZlKCk7XG4gICAgICBzYXZlLnRvdGFsQ3VyYXRlZCArPSAxO1xuICAgICAgc2F2ZS50b3RhbENvcnJlY3QgKz0gMTtcbiAgICAgIHNhdmUudG90YWxBdHRlbXB0cyArPSAxO1xuICAgICAgaWYgKGNhcmQuZGF0YS5pc1RyaWNrU3Rhcikgc2F2ZS50cmlja1N0YXJzQ2F1Z2h0ICs9IDE7XG4gICAgICBpZiAoYWNjdXJhdGVTdGFtcCkgc2F2ZS5zdGFtcGVkQ291bnQgKz0gMTtcbiAgICAgIGlmICh0aGlzLnNjb3JlID4gc2F2ZS5iZXN0U2NvcmUpIHNhdmUuYmVzdFNjb3JlID0gdGhpcy5zY29yZTtcblxuICAgICAgLy8gQ2hlY2sgRWFnbGUtRXllZCBGYWN0IENoZWNrZXIgYmFkZ2VcbiAgICAgIGlmIChzYXZlLnRyaWNrU3RhcnNDYXVnaHQgPj0gNCAmJiAhc2F2ZS5lYXJuZWRCYWRnZXMuaW5jbHVkZXMoJ3N0YXJfY2hlY2tlcicpKSB7XG4gICAgICAgIHNhdmUuZWFybmVkQmFkZ2VzLnB1c2goJ3N0YXJfY2hlY2tlcicpO1xuICAgICAgfVxuXG4gICAgICBzb3VuZE1hbmFnZXIucGxheSgnY29ycmVjdCcpO1xuICAgICAgdGhpcy5ob29rcz8ub25Ub2FzdChcbiAgICAgICAgYCR7YWNjdXJhdGVTdGFtcCA/ICdcdTI2MDUgU3RhbXAgQm9udXMhICcgOiAnJ30ke2NhcmQuZGF0YS5mYWN0T25Db3JyZWN0fWAsXG4gICAgICAgICdzdWNjZXNzJyxcbiAgICAgICAgNDQwMCxcbiAgICAgICk7XG5cbiAgICAgIC8vIEFuaW1hdGUgY2FyZCBnbGlkaW5nIGNsZWFubHkgaW50byBiaW5cbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGNhcmQuY29udGFpbmVyLFxuICAgICAgICB4OiBiaW4uY29udGFpbmVyLngsXG4gICAgICAgIHk6IGJpbi5jb250YWluZXIueSxcbiAgICAgICAgc2NhbGU6IDAuMjgsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBkdXJhdGlvbjogMjgwLFxuICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZUluJyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgIHRoaXMuc3Bhd25TcGFya2xlcyhiaW4uY29udGFpbmVyLngsIGJpbi5jb250YWluZXIueSwgYmluLmNvbmZpZy5hY2NlbnRDb2xvcik7XG4gICAgICAgICAgY2FyZC5jb250YWluZXIuZGVzdHJveSgpO1xuICAgICAgICAgIHRoaXMuY2FyZHMgPSB0aGlzLmNhcmRzLmZpbHRlcigoYykgPT4gYyAhPT0gY2FyZCk7XG4gICAgICAgICAgaWYgKHRoaXMuYWN0aXZlQ2FyZCA9PT0gY2FyZCkge1xuICAgICAgICAgICAgdGhpcy5zZXRBY3RpdmVDYXJkKHRoaXMuZ2V0RnJvbnRtb3N0Q2FyZCgpKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgdGhpcy5jaGVja1NoaWZ0Q29tcGxldGlvbigpO1xuICAgICAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICAgIH0sXG4gICAgICB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gR2VudGxlIGVkdWNhdGlvbmFsIGJvdW5jZS1iYWNrIVxuICAgICAgY29uc3Qgc2F2ZSA9IGdldFNhdmUoKTtcbiAgICAgIHNhdmUudG90YWxBdHRlbXB0cyArPSAxO1xuICAgICAgc291bmRNYW5hZ2VyLnBsYXkoJ3dyb25nJyk7XG4gICAgICBjb25zdCBoaW50ID0gZ2V0TWlzU29ydEhpbnQoY2FyZC5kYXRhLCBiaW4uY29uZmlnLmlkKTtcbiAgICAgIHRoaXMuaG9va3M/Lm9uVG9hc3QoaGludCwgJ2hpbnQnLCA1MjAwKTtcblxuICAgICAgLy8gQnJpZWZseSBudWRnZSB0b3dhcmQgYmluIHRoZW4gYm91bmNlIGJhY2sgZ2VudGx5IHRvIGJlbHRcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGNhcmQuY29udGFpbmVyLFxuICAgICAgICB4OiBjYXJkLmJlbHRYLFxuICAgICAgICB5OiBjYXJkLnRhcmdldEJlbHRZLFxuICAgICAgICBkdXJhdGlvbjogMjYwLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgIGNhcmQuaXNSb3V0aW5nID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy5zZXRBY3RpdmVDYXJkKGNhcmQpO1xuICAgICAgICB9LFxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNwYXJrbGVzKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IChNYXRoLlBJICogMiAqIGkpIC8gOCArIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMC4yLCAwLjIpO1xuICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigyNiwgNTQpO1xuICAgICAgY29uc3QgcCA9IHRoaXMuYWRkLmNpcmNsZSh4LCB5LCBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMi41LCA0LjUpLCBpICUgMiA9PT0gMCA/IDB4ZjVkYzlkIDogY29sb3IpLnNldERlcHRoKDI4KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHAsXG4gICAgICAgIHg6IHggKyBNYXRoLmNvcyhhbmcpICogZGlzdCxcbiAgICAgICAgeTogeSArIE1hdGguc2luKGFuZykgKiBkaXN0LFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgc2NhbGU6IDAuMixcbiAgICAgICAgZHVyYXRpb246IDM4MCxcbiAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHAuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjaGVja1NoaWZ0Q29tcGxldGlvbigpOiB2b2lkIHtcbiAgICBjb25zdCBpc0VuZGxlc3MgPSB0aGlzLmN1cnJlbnRTaGlmdC5zaGlmdE51bWJlciA+PSA1O1xuICAgIGlmIChpc0VuZGxlc3MpIHtcbiAgICAgIC8vIFJlZmlsbCBlbmRsZXNzIHF1ZXVlIHNlYW1sZXNzbHlcbiAgICAgIGlmICh0aGlzLnNwYXduUXVldWUubGVuZ3RoIDwgMykge1xuICAgICAgICBjb25zdCBtb3JlID0gT2JqZWN0LmtleXMoRVhPUExBTkVUX0NBUkRTKTtcbiAgICAgICAgUGhhc2VyLlV0aWxzLkFycmF5LlNodWZmbGUobW9yZSk7XG4gICAgICAgIHRoaXMuc3Bhd25RdWV1ZS5wdXNoKC4uLm1vcmUpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNoaWZ0U29ydGVkID49IHRoaXMuY3VycmVudFNoaWZ0LmNhcmRJZHMubGVuZ3RoICYmIHRoaXMuY2FyZHMubGVuZ3RoID09PSAwKSB7XG4gICAgICBzb3VuZE1hbmFnZXIucGxheSgnc2hpZnRfY29tcGxldGUnKTtcbiAgICAgIGNvbnN0IHNhdmUgPSBnZXRTYXZlKCk7XG4gICAgICBjb25zdCBuZXdseUVhcm5lZDogc3RyaW5nW10gPSBbXTtcblxuICAgICAgaWYgKFxuICAgICAgICB0aGlzLmN1cnJlbnRTaGlmdC5iYWRnZVJld2FyZElkICYmXG4gICAgICAgICFzYXZlLmVhcm5lZEJhZGdlcy5pbmNsdWRlcyh0aGlzLmN1cnJlbnRTaGlmdC5iYWRnZVJld2FyZElkKVxuICAgICAgKSB7XG4gICAgICAgIHNhdmUuZWFybmVkQmFkZ2VzLnB1c2godGhpcy5jdXJyZW50U2hpZnQuYmFkZ2VSZXdhcmRJZCk7XG4gICAgICAgIG5ld2x5RWFybmVkLnB1c2godGhpcy5jdXJyZW50U2hpZnQuYmFkZ2VSZXdhcmRJZCk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IG5leHRVbmxvY2tlZCA9IE1hdGgubWluKDUsIE1hdGgubWF4KHNhdmUuaGlnaGVzdFNoaWZ0VW5sb2NrZWQsIHRoaXMuY3VycmVudFNoaWZ0LnNoaWZ0TnVtYmVyICsgMSkpO1xuICAgICAgc2F2ZS5oaWdoZXN0U2hpZnRVbmxvY2tlZCA9IG5leHRVbmxvY2tlZDtcbiAgICAgIHZvaWQgcGVyc2lzdFNhdmUoc2F2ZSk7XG5cbiAgICAgIHRoaXMuaG9va3M/Lm9uU2hpZnRDb21wbGV0ZSh7XG4gICAgICAgIHNoaWZ0TnVtYmVyOiB0aGlzLmN1cnJlbnRTaGlmdC5zaGlmdE51bWJlcixcbiAgICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICAgIGFjY3VyYWN5OiB0aGlzLmdldEFjY3VyYWN5KCksXG4gICAgICAgIGN1cmF0ZWRJblNoaWZ0OiB0aGlzLnNoaWZ0U29ydGVkLFxuICAgICAgICBuZXdseUVhcm5lZEJhZGdlczogbmV3bHlFYXJuZWQsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldEZyb250bW9zdENhcmQoKTogQ2FyZEVudGl0eSB8IG51bGwge1xuICAgIGxldCBiZXN0OiBDYXJkRW50aXR5IHwgbnVsbCA9IG51bGw7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2FyZHMpIHtcbiAgICAgIGlmIChjLmlzUm91dGluZykgY29udGludWU7XG4gICAgICBpZiAoIWJlc3QgfHwgYy5iZWx0WCA+IGJlc3QuYmVsdFgpIHtcbiAgICAgICAgYmVzdCA9IGM7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZUJlbHRQYXVzZSgpOiB2b2lkIHtcbiAgICB0aGlzLmJlbHRQYXVzZWQgPSAhdGhpcy5iZWx0UGF1c2VkO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0TW9kYWxQYXVzZWQocGF1c2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbFBhdXNlZCA9IHBhdXNlZDtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIGdldEFjY3VyYWN5KCk6IG51bWJlciB7XG4gICAgaWYgKHRoaXMuc2hpZnRBdHRlbXB0cyA9PT0gMCkgcmV0dXJuIDEwMDtcbiAgICByZXR1cm4gTWF0aC5yb3VuZCgodGhpcy5zaGlmdENvcnJlY3QgLyB0aGlzLnNoaWZ0QXR0ZW1wdHMpICogMTAwKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3Qgc2F2ZSA9IGdldFNhdmUoKTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbk1vZGUsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiA5OSwgLy8gUmVsYXhlZCBuby10aW1lciBhcmNoaXZlIG1vZGVcbiAgICAgIHNoaWZ0TnVtYmVyOiB0aGlzLmN1cnJlbnRTaGlmdC5zaGlmdE51bWJlcixcbiAgICAgIHNoaWZ0TmFtZTogdGhpcy5jdXJyZW50U2hpZnQubmFtZSxcbiAgICAgIGNhcmRzU29ydGVkSW5TaGlmdDogdGhpcy5zaGlmdFNvcnRlZCxcbiAgICAgIGNhcmRzVG90YWxJblNoaWZ0OiB0aGlzLmN1cnJlbnRTaGlmdC5jYXJkSWRzLmxlbmd0aCxcbiAgICAgIGFjY3VyYWN5OiB0aGlzLmdldEFjY3VyYWN5KCksXG4gICAgICBiZWx0UGF1c2VkOiB0aGlzLmJlbHRQYXVzZWQgfHwgdGhpcy5tb2RhbFBhdXNlZCxcbiAgICAgIG1vZGFsT3BlbjogdGhpcy5tb2RhbFBhdXNlZCxcbiAgICAgIGFjdGl2ZUNhcmREZXNpZ25hdGlvbjogdGhpcy5hY3RpdmVDYXJkPy5kYXRhLmRlc2lnbmF0aW9uID8/IG51bGwsXG4gICAgICBhY3RpdmVDYXJkU3RhbXBlZDogdGhpcy5hY3RpdmVDYXJkPy5zdGFtcFR5cGUgPz8gJ25vbmUnLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIGN1cmF0ZWQ6IHNhdmUudG90YWxDdXJhdGVkLFxuICAgICAgICBiYWRnZXM6IHNhdmUuZWFybmVkQmFkZ2VzLmxlbmd0aCxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdFN0YXRlKCk6IHZvaWQge1xuICAgIHRoaXMuaG9va3M/Lm9uU3RhdGVDaGFuZ2VkKHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwdWJsaWMgb3ZlcnJpZGUgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhIC8gMTAwMCk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIDEuIFR3aW5rbGUgYW1iaWVudCBzdGFybGlnaHQgbW90ZXNcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5zdGFyTW90ZXMpIHtcbiAgICAgIG0ucGhhc2UgKz0gZHQgKiBtLnNwZWVkO1xuICAgICAgbS5zcHJpdGUuc2V0QWxwaGEobS5iYXNlQWxwaGEgKyBNYXRoLnNpbihtLnBoYXNlKSAqIDAuMTQpO1xuICAgIH1cblxuICAgIC8vIDIuIFRpdGxlIHNjcmVlbiBnZW50bGUgbG9vcFxuICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuYmVsdFRpbGUudGlsZVBvc2l0aW9uWCAtPSAyOCAqIGR0O1xuICAgICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2FyZHMpIHtcbiAgICAgICAgYy5iZWx0WCArPSAyOCAqIGR0O1xuICAgICAgICBpZiAoYy5iZWx0WCA+IHRoaXMudmlld1cgKyB0aGlzLmNhcmRXICogMC42KSB7XG4gICAgICAgICAgYy5iZWx0WCA9IC10aGlzLmNhcmRXICogMC42O1xuICAgICAgICB9XG4gICAgICAgIGMuY29udGFpbmVyLnggPSBjLmJlbHRYO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmJlbHRQYXVzZWQgfHwgdGhpcy5tb2RhbFBhdXNlZCkge1xuICAgICAgdGhpcy5nYXRlTGFtcC5zZXRGaWxsU3R5bGUoMHhkNGFmNmEsIDAuNjUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIDMuIFNvcnQgY2FyZHMgYnkgWCBkZXNjZW5kaW5nIChmcm9udG1vc3QgZmlyc3QpIHNvIGNhcmRzIHF1ZXVlIGNsZWFubHkgd2l0aG91dCBvdmVybGFwcGluZ1xuICAgIGNvbnN0IGJlbHRDYXJkcyA9IHRoaXMuY2FyZHNcbiAgICAgIC5maWx0ZXIoKGMpID0+ICFjLmlzRHJhZ2dpbmcgJiYgIWMuaXNSb3V0aW5nKVxuICAgICAgLnNvcnQoKGEsIGIpID0+IGIuYmVsdFggLSBhLmJlbHRYKTtcblxuICAgIGNvbnN0IG1pblNwYWNpbmcgPSB0aGlzLmNhcmRXICsgMjI7XG4gICAgbGV0IGFueUNhcmRNb3ZpbmcgPSBmYWxzZTtcbiAgICBsZXQgY2FyZFdhaXRpbmdBdEdhdGUgPSBmYWxzZTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYmVsdENhcmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBjYXJkID0gYmVsdENhcmRzW2ldO1xuICAgICAgbGV0IG1heFggPSB0aGlzLmdhdGVTdG9wWDtcbiAgICAgIGlmIChpID4gMCkge1xuICAgICAgICBtYXhYID0gTWF0aC5taW4obWF4WCwgYmVsdENhcmRzW2kgLSAxXS5iZWx0WCAtIG1pblNwYWNpbmcpO1xuICAgICAgfVxuXG4gICAgICBpZiAoY2FyZC5iZWx0WCA8IG1heFggLSAwLjUpIHtcbiAgICAgICAgY2FyZC5iZWx0WCA9IE1hdGgubWluKG1heFgsIGNhcmQuYmVsdFggKyB0aGlzLmJlbHRTcGVlZCAqIGR0KTtcbiAgICAgICAgY2FyZC5jb250YWluZXIueCA9IGNhcmQuYmVsdFg7XG4gICAgICAgIGFueUNhcmRNb3ZpbmcgPSB0cnVlO1xuICAgICAgfSBlbHNlIGlmIChpID09PSAwICYmIGNhcmQuYmVsdFggPj0gdGhpcy5nYXRlU3RvcFggLSAyKSB7XG4gICAgICAgIGNhcmRXYWl0aW5nQXRHYXRlID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTY3JvbGwgYmVsdCBvbmx5IHdoaWxlIGNhcmRzIGFyZSBhZHZhbmNpbmcgKG9yIGJlbHQgaXMgb3BlbilcbiAgICBpZiAoYW55Q2FyZE1vdmluZyB8fCBiZWx0Q2FyZHMubGVuZ3RoID09PSAwKSB7XG4gICAgICB0aGlzLmJlbHRUaWxlLnRpbGVQb3NpdGlvblggLT0gdGhpcy5iZWx0U3BlZWQgKiBkdDtcbiAgICAgIHRoaXMudGlja0FjY3VtICs9IGR0O1xuICAgICAgaWYgKHRoaXMudGlja0FjY3VtID4gMS42ICYmIGFueUNhcmRNb3ZpbmcpIHtcbiAgICAgICAgdGhpcy50aWNrQWNjdW0gPSAwO1xuICAgICAgICBzb3VuZE1hbmFnZXIucGxheSgnYmVsdF90aWNrJywgeyB2b2x1bWU6IDAuMTggfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUHVsc2UgZ2F0ZSBsYW1wIHdhcm1seSB3aGVuIGEgY2FyZCBpcyB3YWl0aW5nIGZvciBpbnNwZWN0aW9uXG4gICAgaWYgKGNhcmRXYWl0aW5nQXRHYXRlKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNjUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy50aW1lLm5vdyAqIDAuMDA2KTtcbiAgICAgIHRoaXMuZ2F0ZUxhbXAuc2V0RmlsbFN0eWxlKDB4NWNkMWJlLCBwdWxzZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZ2F0ZUxhbXAuc2V0RmlsbFN0eWxlKDB4ZDRhZjZhLCAwLjg1KTtcbiAgICB9XG5cbiAgICAvLyBFbnN1cmUgZnJvbnRtb3N0IGNhcmQgaXMgc2VsZWN0ZWQgaWYgbm9uZSBzZWxlY3RlZFxuICAgIGlmICghdGhpcy5hY3RpdmVDYXJkICYmIGJlbHRDYXJkcy5sZW5ndGggPiAwKSB7XG4gICAgICB0aGlzLnNldEFjdGl2ZUNhcmQoYmVsdENhcmRzWzBdKTtcbiAgICB9XG5cbiAgICAvLyA0LiBTcGF3biBuZXh0IGNhcmQgZnJvbSBxdWV1ZSB3aGVuIHNwYWNlIGlzIGNsZWFyIG9uIHRoZSBsZWZ0XG4gICAgY29uc3QgbWF4VmlzaWJsZU9uQmVsdCA9IHRoaXMudmlld1cgPCA2NDAgPyAyIDogMztcbiAgICBpZiAodGhpcy5zcGF3blF1ZXVlLmxlbmd0aCA+IDAgJiYgdGhpcy5jYXJkcy5sZW5ndGggPCBtYXhWaXNpYmxlT25CZWx0KSB7XG4gICAgICBjb25zdCBsZWZ0bW9zdCA9IGJlbHRDYXJkc1tiZWx0Q2FyZHMubGVuZ3RoIC0gMV07XG4gICAgICBjb25zdCBsZWZ0Q2xlYXIgPSAhbGVmdG1vc3QgfHwgbGVmdG1vc3QuYmVsdFggPiB0aGlzLmJlbHRMZWZ0WCArIG1pblNwYWNpbmc7XG4gICAgICBpZiAobGVmdENsZWFyKSB7XG4gICAgICAgIHRoaXMuc3Bhd25Db29sZG93biAtPSBkdDtcbiAgICAgICAgaWYgKHRoaXMuc3Bhd25Db29sZG93biA8PSAwKSB7XG4gICAgICAgICAgY29uc3QgbmV4dElkID0gdGhpcy5zcGF3blF1ZXVlLnNoaWZ0KCk7XG4gICAgICAgICAgaWYgKG5leHRJZCAmJiBFWE9QTEFORVRfQ0FSRFNbbmV4dElkXSkge1xuICAgICAgICAgICAgdGhpcy5zcGF3bkNhcmQoRVhPUExBTkVUX0NBUkRTW25leHRJZF0pO1xuICAgICAgICAgICAgdGhpcy5zcGF3bkNvb2xkb3duID0gMC45O1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnc3RhbXAnXG4gIHwgJ2NhcmRfc2xpZGUnXG4gIHwgJ2NvcnJlY3QnXG4gIHwgJ3dyb25nJ1xuICB8ICdwYWdlX2ZsaXAnXG4gIHwgJ3NoaWZ0X2NvbXBsZXRlJ1xuICB8ICdiZWx0X3RpY2snO1xuXG5jb25zdCBUUkFDS1M6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fYXJjaGl2ZS5tcDMnLFxuICBzdGFtcDogJ2Fzc2V0cy9hdWRpby9zZnhfc3RhbXAud2F2JyxcbiAgY2FyZF9zbGlkZTogJ2Fzc2V0cy9hdWRpby9zZnhfY2FyZF9zbGlkZS53YXYnLFxuICBjb3JyZWN0OiAnYXNzZXRzL2F1ZGlvL3NmeF9jb3JyZWN0LndhdicsXG4gIHdyb25nOiAnYXNzZXRzL2F1ZGlvL3NmeF93cm9uZy53YXYnLFxuICBwYWdlX2ZsaXA6ICdhc3NldHMvYXVkaW8vc2Z4X3BhZ2VfZmxpcC53YXYnLFxuICBzaGlmdF9jb21wbGV0ZTogJ2Fzc2V0cy9hdWRpby9zZnhfc2hpZnRfY29tcGxldGUud2F2JyxcbiAgYmVsdF90aWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9iZWx0X3RpY2sud2F2Jyxcbn07XG5cbmNsYXNzIFNvdW5kTWFuYWdlciB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnc3RhcmxpZ2h0X2FyY2hpdmVfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0MCxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKFRSQUNLUyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBOb24tZmF0YWwgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzIHdpdGhvdXQgYXVkaW8gZGV2aWNlXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheShrZXk6IFNmeEtleSwgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyByYXRlPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXIgfSk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChrZXksIHtcbiAgICAgIHZvbHVtZTogb3B0cz8udm9sdW1lID8/IDAuNzUsXG4gICAgICByYXRlOiBvcHRzPy5yYXRlID8/IDEsXG4gICAgICBqaXR0ZXI6IG9wdHM/LmppdHRlciA/PyAwLjA0LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBzb3VuZE1hbmFnZXIgPSBuZXcgU291bmRNYW5hZ2VyKCk7XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB0eXBlIHsgU2F2ZURhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3N0YXJsaWdodF9hcmNoaXZlX3NhdmVfdjEnO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaGVzdFNoaWZ0VW5sb2NrZWQ6IDEsXG4gIHRvdGFsQ3VyYXRlZDogMCxcbiAgdG90YWxDb3JyZWN0OiAwLFxuICB0b3RhbEF0dGVtcHRzOiAwLFxuICB0cmlja1N0YXJzQ2F1Z2h0OiAwLFxuICBzdGFtcGVkQ291bnQ6IDAsXG4gIHVubG9ja2VkR3VpZGVzOiBbJ2xldHRlcnMnLCAna2VwbGVyJ10sXG4gIGVhcm5lZEJhZGdlczogW10sXG4gIHR1dG9yaWFsQ29tcGxldGVkOiBmYWxzZSxcbiAgYmVzdFNjb3JlOiAwLFxufTtcblxubGV0IGNhY2hlZFNhdmU6IFNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG5sZXQgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBoeWRyYXRlU2F2ZSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPiB8IG51bGw+KFNBVkVfS0VZLCBudWxsKTtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICBjYWNoZWRTYXZlID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gICAgcmV0dXJuIGNhY2hlZFNhdmU7XG4gIH1cblxuICBjYWNoZWRTYXZlID0ge1xuICAgIC4uLnN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpLFxuICAgIC4uLnJhdyxcbiAgICBoaWdoZXN0U2hpZnRVbmxvY2tlZDogTnVtYmVyLmlzRmluaXRlKHJhdy5oaWdoZXN0U2hpZnRVbmxvY2tlZClcbiAgICAgID8gTWF0aC5tYXgoMSwgTWF0aC5taW4oNSwgTWF0aC5mbG9vcihyYXcuaGlnaGVzdFNoaWZ0VW5sb2NrZWQhKSkpXG4gICAgICA6IERFRkFVTFRfU0FWRS5oaWdoZXN0U2hpZnRVbmxvY2tlZCxcbiAgICB0b3RhbEN1cmF0ZWQ6IE51bWJlci5pc0Zpbml0ZShyYXcudG90YWxDdXJhdGVkKSA/IE1hdGgubWF4KDAsIHJhdy50b3RhbEN1cmF0ZWQhKSA6IDAsXG4gICAgdG90YWxDb3JyZWN0OiBOdW1iZXIuaXNGaW5pdGUocmF3LnRvdGFsQ29ycmVjdCkgPyBNYXRoLm1heCgwLCByYXcudG90YWxDb3JyZWN0ISkgOiAwLFxuICAgIHRvdGFsQXR0ZW1wdHM6IE51bWJlci5pc0Zpbml0ZShyYXcudG90YWxBdHRlbXB0cykgPyBNYXRoLm1heCgwLCByYXcudG90YWxBdHRlbXB0cyEpIDogMCxcbiAgICB0cmlja1N0YXJzQ2F1Z2h0OiBOdW1iZXIuaXNGaW5pdGUocmF3LnRyaWNrU3RhcnNDYXVnaHQpID8gTWF0aC5tYXgoMCwgcmF3LnRyaWNrU3RhcnNDYXVnaHQhKSA6IDAsXG4gICAgc3RhbXBlZENvdW50OiBOdW1iZXIuaXNGaW5pdGUocmF3LnN0YW1wZWRDb3VudCkgPyBNYXRoLm1heCgwLCByYXcuc3RhbXBlZENvdW50ISkgOiAwLFxuICAgIGJlc3RTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdy5iZXN0U2NvcmUpID8gTWF0aC5tYXgoMCwgcmF3LmJlc3RTY29yZSEpIDogMCxcbiAgICB1bmxvY2tlZEd1aWRlczogQXJyYXkuaXNBcnJheShyYXcudW5sb2NrZWRHdWlkZXMpXG4gICAgICA/IEFycmF5LmZyb20obmV3IFNldChbLi4uREVGQVVMVF9TQVZFLnVubG9ja2VkR3VpZGVzLCAuLi5yYXcudW5sb2NrZWRHdWlkZXNdKSlcbiAgICAgIDogWy4uLkRFRkFVTFRfU0FWRS51bmxvY2tlZEd1aWRlc10sXG4gICAgZWFybmVkQmFkZ2VzOiBBcnJheS5pc0FycmF5KHJhdy5lYXJuZWRCYWRnZXMpID8gQXJyYXkuZnJvbShuZXcgU2V0KHJhdy5lYXJuZWRCYWRnZXMpKSA6IFtdLFxuICAgIHR1dG9yaWFsQ29tcGxldGVkOiBCb29sZWFuKHJhdy50dXRvcmlhbENvbXBsZXRlZCksXG4gIH07XG5cbiAgaWYgKCF1bnN1YnNjcmliZUF1dG9TYXZlKSB7XG4gICAgdW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgICAoKSA9PiAoeyBbU0FWRV9LRVldOiBjYWNoZWRTYXZlIH0pLFxuICAgICAgeyBpbnRlcnZhbE1zOiAxMjAwMCB9LFxuICAgICk7XG4gIH1cblxuICByZXR1cm4gY2FjaGVkU2F2ZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFNhdmUoKTogU2F2ZURhdGEge1xuICByZXR1cm4gY2FjaGVkU2F2ZTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RTYXZlKHBhdGNoPzogUGFydGlhbDxTYXZlRGF0YT4pOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGlmIChwYXRjaCkge1xuICAgIGNhY2hlZFNhdmUgPSB7IC4uLmNhY2hlZFNhdmUsIC4uLnBhdGNoIH07XG4gIH1cbiAgYXdhaXQgc2F2ZVN0YXRlKFNBVkVfS0VZLCBjYWNoZWRTYXZlKTtcbiAgcmV0dXJuIGNhY2hlZFNhdmU7XG59XG4iLCAiaW1wb3J0IHsgQ1VSQVRPUl9CQURHRVMsIEZJRUxEX0dVSURFUywgU0hJRlRTIH0gZnJvbSAnLi4vZGF0YS9jYXRhbG9nRGF0YSc7XG5pbXBvcnQgeyBzb3VuZE1hbmFnZXIgfSBmcm9tICcuLi9hdWRpby9zb3VuZE1hbmFnZXInO1xuaW1wb3J0IHsgZ2V0U2F2ZSB9IGZyb20gJy4uL3N0b3JhZ2Uvc2F2ZU1hbmFnZXInO1xuaW1wb3J0IHR5cGUgeyBGaWVsZEd1aWRlRW50cnksIEdhbWVTdGF0ZVNuYXBzaG90IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIE92ZXJsYXlDYWxsYmFja3Mge1xuICBvblN0YXJ0TmV3R2FtZTogKCkgPT4gdm9pZDtcbiAgb25Db250aW51ZUdhbWU6IChzaGlmdE51bWJlcjogbnVtYmVyKSA9PiB2b2lkO1xuICBvblRvZ2dsZUJlbHRQYXVzZTogKCkgPT4gdm9pZDtcbiAgb25TdGFtcFBsYW5ldDogKCkgPT4gdm9pZDtcbiAgb25TdGFtcFN0YXI6ICgpID0+IHZvaWQ7XG4gIG9uTW9kYWxTdGF0ZUNoYW5nZTogKG9wZW46IGJvb2xlYW4pID0+IHZvaWQ7XG4gIG9uTmV4dFNoaWZ0OiAobmV4dFNoaWZ0TnVtYmVyOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uUmVwbGF5U2hpZnQ6IChzaGlmdE51bWJlcjogbnVtYmVyKSA9PiB2b2lkO1xuICBvblR1dG9yaWFsRG9uZTogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIE92ZXJsYXlVSSB7XG4gIHByaXZhdGUgY2I6IE92ZXJsYXlDYWxsYmFja3M7XG4gIHByaXZhdGUgdGl0bGVNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1tb2RhbCcpITtcbiAgcHJpdmF0ZSBkaWFsb2dNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaWFsb2ctbW9kYWwnKSE7XG4gIHByaXZhdGUgZGlhbG9nQ29udGVudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaWFsb2ctY29udGVudCcpITtcbiAgcHJpdmF0ZSBodWRCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJhcicpITtcbiAgcHJpdmF0ZSBib3R0b21CYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYm90dG9tLWJhcicpITtcbiAgcHJpdmF0ZSB0b2FzdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLXRvYXN0JykhO1xuXG4gIHByaXZhdGUgc2hpZnRMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2hpZnQtbGFiZWwnKSE7XG4gIHByaXZhdGUgcHJvZ3Jlc3NGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1wcm9ncmVzcy1maWxsJykhO1xuICBwcml2YXRlIHByb2dyZXNzVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcHJvZ3Jlc3MtdGV4dCcpITtcbiAgcHJpdmF0ZSBzY29yZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgcHJpdmF0ZSBhY2N1cmFjeUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1hY2N1cmFjeScpITtcbiAgcHJpdmF0ZSBwYXVzZUJlbHRMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYXVzZS1iZWx0LWxhYmVsJykhO1xuICBwcml2YXRlIG11dGVMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtdXRlLWxhYmVsJykhO1xuICBwcml2YXRlIGNvbnRyb2xIaW50VGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250cm9sLWhpbnQtdGV4dCcpITtcblxuICBwcml2YXRlIHN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1nYW1lJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgY29udGludWVCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbnRpbnVlLWdhbWUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBmaWVsZEd1aWRlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1maWVsZC1ndWlkZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHBhdXNlQmVsdEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGF1c2UtYmVsdCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIG11dGVCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGFtcFBsYW5ldEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhbXAtcGxhbmV0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhbXBTdGFyQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFtcC1zdGFyJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0b2FzdFRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB0dXRvcmlhbFN0ZXAgPSAwO1xuICBwcml2YXRlIGlzTW9kYWxPcGVuID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBPdmVybGF5Q2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYiA9IGNhbGxiYWNrcztcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnVwZGF0ZURldmljZUhpbnQoKTtcbiAgICB0aGlzLnN5bmNNdXRlTGFiZWwoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmRNYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBzb3VuZE1hbmFnZXIucGxheSgncGFnZV9mbGlwJyk7XG4gICAgICB0aGlzLmhpZGVUaXRsZSgpO1xuICAgICAgdGhpcy5jYi5vblN0YXJ0TmV3R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jb250aW51ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc291bmRNYW5hZ2VyLnBsYXkoJ3BhZ2VfZmxpcCcpO1xuICAgICAgdGhpcy5oaWRlVGl0bGUoKTtcbiAgICAgIGNvbnN0IHNhdmUgPSBnZXRTYXZlKCk7XG4gICAgICB0aGlzLmNiLm9uQ29udGludWVHYW1lKHNhdmUuaGlnaGVzdFNoaWZ0VW5sb2NrZWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5maWVsZEd1aWRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmRNYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBzb3VuZE1hbmFnZXIucGxheSgncGFnZV9mbGlwJyk7XG4gICAgICB0aGlzLnNob3dGdWxsRmllbGRHdWlkZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5wYXVzZUJlbHRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZE1hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHNvdW5kTWFuYWdlci5wbGF5KCdiZWx0X3RpY2snKTtcbiAgICAgIHRoaXMuY2Iub25Ub2dnbGVCZWx0UGF1c2UoKTtcbiAgICB9KTtcblxuICAgIHRoaXMubXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc291bmRNYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc3luY011dGVMYWJlbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zdGFtcFBsYW5ldEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5jYi5vblN0YW1wUGxhbmV0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnN0YW1wU3RhckJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5jYi5vblN0YW1wU3RhcigpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVEZXZpY2VIaW50KCk6IHZvaWQge1xuICAgIGNvbnN0IGlzQ29hcnNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgIHRoaXMuY29udHJvbEhpbnRUZXh0LnRleHRDb250ZW50ID0gaXNDb2Fyc2VcbiAgICAgID8gJ1RhcCBhIGJpbiBvciBkcmFnIGNhcmQgdG8gc29ydCBcdTIwMjIgTm8gdGltZXJzIFx1MjAxNCB0YWtlIHlvdXIgdGltZSEnXG4gICAgICA6ICdDbGljayBhIGJpbiwgZHJhZyBhIGNhcmQsIG9yIHByZXNzIDFcdTIwMTM0IFx1MjAyMiBTL0YgdG8gc3RhbXAgXHUyMDIyIE5vIHRpbWVycyEnO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jTXV0ZUxhYmVsKCk6IHZvaWQge1xuICAgIHRoaXMubXV0ZUxhYmVsLnRleHRDb250ZW50ID0gc291bmRNYW5hZ2VyLmlzTXV0ZWQoKSA/ICdNdXRlZCcgOiAnU291bmQgT24nO1xuICB9XG5cbiAgcHVibGljIHN5bmNDb250aW51ZUJ1dHRvbigpOiB2b2lkIHtcbiAgICBjb25zdCBzYXZlID0gZ2V0U2F2ZSgpO1xuICAgIGlmIChzYXZlLmhpZ2hlc3RTaGlmdFVubG9ja2VkID4gMSB8fCBzYXZlLnRvdGFsQ3VyYXRlZCA+IDApIHtcbiAgICAgIGNvbnN0IGxhYmVsID0gc2F2ZS5oaWdoZXN0U2hpZnRVbmxvY2tlZCA+PSA1XG4gICAgICAgID8gJ09wZW4gRW5kbGVzcyBBcmNoaXZlJ1xuICAgICAgICA6IGBDb250aW51ZSBTaGlmdCAke3NhdmUuaGlnaGVzdFNoaWZ0VW5sb2NrZWR9YDtcbiAgICAgIHRoaXMuY29udGludWVCdG4udGV4dENvbnRlbnQgPSBsYWJlbDtcbiAgICAgIHRoaXMuY29udGludWVCdG4uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnN0YXJ0QnRuLnRleHRDb250ZW50ID0gJ1N0YXJ0IFNoaWZ0IDEnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNvbnRpbnVlQnRuLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zdGFydEJ0bi50ZXh0Q29udGVudCA9ICdTdGFydCBBcmNoaXZlIFNoaWZ0JztcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2hvd1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMuc3luY0NvbnRpbnVlQnV0dG9uKCk7XG4gICAgdGhpcy50aXRsZU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkQmFyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuYm90dG9tQmFyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuY2xvc2VEaWFsb2coZmFsc2UpO1xuICB9XG5cbiAgcHVibGljIGhpZGVUaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRCYXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5ib3R0b21CYXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlSHVkKHN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IGlzRW5kbGVzcyA9IHN0YXRlLnNoaWZ0TnVtYmVyID49IDU7XG4gICAgdGhpcy5zaGlmdExhYmVsLnRleHRDb250ZW50ID0gaXNFbmRsZXNzID8gJ0VuZGxlc3MgQXJjaGl2ZScgOiBgU2hpZnQgJHtzdGF0ZS5zaGlmdE51bWJlcn1gO1xuICAgIGlmIChpc0VuZGxlc3MpIHtcbiAgICAgIHRoaXMucHJvZ3Jlc3NUZXh0LnRleHRDb250ZW50ID0gYCR7c3RhdGUuY2FyZHNTb3J0ZWRJblNoaWZ0fSBzb3J0ZWRgO1xuICAgICAgdGhpcy5wcm9ncmVzc0ZpbGwuc3R5bGUud2lkdGggPSAnMTAwJSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucHJvZ3Jlc3NUZXh0LnRleHRDb250ZW50ID0gYCR7c3RhdGUuY2FyZHNTb3J0ZWRJblNoaWZ0fS8ke3N0YXRlLmNhcmRzVG90YWxJblNoaWZ0fWA7XG4gICAgICBjb25zdCBwY3QgPSBzdGF0ZS5jYXJkc1RvdGFsSW5TaGlmdCA+IDBcbiAgICAgICAgPyBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoKHN0YXRlLmNhcmRzU29ydGVkSW5TaGlmdCAvIHN0YXRlLmNhcmRzVG90YWxJblNoaWZ0KSAqIDEwMCkpXG4gICAgICAgIDogMDtcbiAgICAgIHRoaXMucHJvZ3Jlc3NGaWxsLnN0eWxlLndpZHRoID0gYCR7cGN0fSVgO1xuICAgIH1cbiAgICB0aGlzLnNjb3JlRWwudGV4dENvbnRlbnQgPSBTdHJpbmcoc3RhdGUuc2NvcmUpO1xuICAgIHRoaXMuYWNjdXJhY3lFbC50ZXh0Q29udGVudCA9IGAke3N0YXRlLmFjY3VyYWN5fSVgO1xuICAgIHRoaXMucGF1c2VCZWx0TGFiZWwudGV4dENvbnRlbnQgPSBzdGF0ZS5iZWx0UGF1c2VkID8gJ1Jlc3VtZSBCZWx0JyA6ICdQYXVzZSBCZWx0JztcbiAgfVxuXG4gIHB1YmxpYyBzaG93VG9hc3QobWVzc2FnZTogc3RyaW5nLCBraW5kOiAnc3VjY2VzcycgfCAnaGludCcgPSAnc3VjY2VzcycsIGR1cmF0aW9uTXMgPSA0MjAwKTogdm9pZCB7XG4gICAgdGhpcy50b2FzdEVsLnRleHRDb250ZW50ID0gbWVzc2FnZTtcbiAgICB0aGlzLnRvYXN0RWwuY2xhc3NOYW1lID0gYHNob3cgJHtraW5kfWA7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnRvYXN0RWwuY2xhc3NMaXN0LnJlbW92ZSgnc2hvdycpO1xuICAgICAgdGhpcy50b2FzdFRpbWVyID0gbnVsbDtcbiAgICB9LCBkdXJhdGlvbk1zKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93SW50ZXJhY3RpdmVUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgdGhpcy5yZW5kZXJUdXRvcmlhbFN0ZXAoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVHV0b3JpYWxTdGVwKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXBzID0gW1xuICAgICAge1xuICAgICAgICBraWNrZXI6ICdDdXJhdG9yIE9yaWVudGF0aW9uIFx1MjAyMiBTdGVwIDEgb2YgMycsXG4gICAgICAgIHRpdGxlOiAnV2h5IElzIFRoZXJlIE5ldmVyIGEgXCJLZXBsZXItMTg2YVwiIFBsYW5ldD8nLFxuICAgICAgICBzcHJpdGU6ICdhc3NldHMvc3ByaXRlcy9iYWRnZV9zdGFyX3JlamVjdC5wbmcnLFxuICAgICAgICBodG1sOiBgXG4gICAgICAgICAgPHA+V2VsY29tZSB0byB0aGUgPHN0cm9uZz5TdGFybGlnaHQgQXJjaGl2ZTwvc3Ryb25nPiEgRXZlcnkgZXhvcGxhbmV0IGluZGV4IGNhcmQgY2FycmllcyBhIHJlYWwgYXN0cm9ub21pY2FsIGNhdGFsb2cgY29kZS48L3A+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNvZGUtYW5hdG9teVwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjb2RlLXBhcnQgcHJlZml4XCI+S2VwbGVyPHNtYWxsPlRlbGVzY29wZTwvc21hbGw+PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4+LTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY29kZS1wYXJ0IG51bWJlclwiPjE4NjxzbWFsbD5TdGFyICM8L3NtYWxsPjwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY29kZS1wYXJ0IGxldHRlclwiPmY8c21hbGw+NXRoIFBsYW5ldDwvc21hbGw+PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYWxsb3V0LWJveCB3YXJuXCI+XG4gICAgICAgICAgICA8c3Ryb25nPlRoZSBHb2xkZW4gUnVsZTo8L3N0cm9uZz4gTG93ZXJjYXNlIDxzdHJvbmc+XCJhXCI8L3N0cm9uZz4gYmVsb25ncyB0byB0aGUgPHN0cm9uZz5ob3N0IHN0YXIgaXRzZWxmPC9zdHJvbmc+ISBQbGFuZXRzIHN0YXJ0IGF0IDxzdHJvbmc+Yjwvc3Ryb25nPiAoMXN0IGZvdW5kKSwgPHN0cm9uZz5jPC9zdHJvbmc+ICgybmQpLCA8c3Ryb25nPmQ8L3N0cm9uZz4gKDNyZCksIDxzdHJvbmc+ZTwvc3Ryb25nPiAoNHRoKSwgPHN0cm9uZz5mPC9zdHJvbmc+ICg1dGgpLi4uIGluIDxzdHJvbmc+b3JkZXIgb2YgZGlzY292ZXJ5PC9zdHJvbmc+IFx1MjAxNCBub3QgZGlzdGFuY2UgZnJvbSB0aGUgc3RhciFcbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGtpY2tlcjogJ0N1cmF0b3IgT3JpZW50YXRpb24gXHUyMDIyIFN0ZXAgMiBvZiAzJyxcbiAgICAgICAgdGl0bGU6ICdEZWNvZGUgdGhlIFN1cnZleSBQcmVmaXgnLFxuICAgICAgICBzcHJpdGU6ICdhc3NldHMvc3ByaXRlcy9iYWRnZV9zcGFjZS5wbmcnLFxuICAgICAgICBodG1sOiBgXG4gICAgICAgICAgPHA+VGhlIGxldHRlcnMgYXQgdGhlIGZyb250IG9mIGEgY2F0YWxvZyBjb2RlIHRlbGwgeW91IDxzdHJvbmc+d2hpY2ggdGVsZXNjb3BlIG9yIHN0YXIgYXRsYXM8L3N0cm9uZz4gc3BvdHRlZCB0aGUgd29ybGQuPC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYWxsb3V0LWJveFwiPlxuICAgICAgICAgICAgPHN0cm9uZz5TaGlmdCAxIEZvY3VzIFx1MjAxNCBLZXBsZXI6PC9zdHJvbmc+IENhcmRzIHN0YXJ0aW5nIHdpdGggPGNvZGU+S2VwbGVyLTwvY29kZT4gd2VyZSBkaXNjb3ZlcmVkIGJ5IE5BU0FcdTIwMTlzIDxzdHJvbmc+S2VwbGVyIFNwYWNlIFRlbGVzY29wZTwvc3Ryb25nPi4gV2F0Y2ggb3V0IGZvciB0cmljayBjYXJkcyBlbmRpbmcgaW4gbG93ZXJjYXNlIDxzdHJvbmc+XCJhXCI8L3N0cm9uZz4gKGxpa2UgPGNvZGU+S2VwbGVyLTE4NmE8L2NvZGU+KSBcdTIwMTQgdGhvc2UgYmVsb25nIGluIHRoZSA8c3Ryb25nPlN0YXIgVHJheSAoJ2EnKTwvc3Ryb25nPiFcbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8cD5XaGVuZXZlciBhIG5ldyB0ZWxlc2NvcGUgb3IgY2F0YWxvZyBhcHBlYXJzIGluIGxhdGVyIHNoaWZ0cywgdGhlIGNvbnZleW9yIHdpbGwgYXV0b21hdGljYWxseSBwYXVzZSBhbmQgb3BlbiBhIHBsYWluLWxhbmd1YWdlIDxzdHJvbmc+RmllbGQgR3VpZGU8L3N0cm9uZz4gZm9yIHlvdS48L3A+XG4gICAgICAgIGAsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBraWNrZXI6ICdDdXJhdG9yIE9yaWVudGF0aW9uIFx1MjAyMiBTdGVwIDMgb2YgMycsXG4gICAgICAgIHRpdGxlOiAnU3RhbXAsIEluc3BlY3QgJiBTb3J0IFx1MjAxNCBaZXJvIFRpbWVycyEnLFxuICAgICAgICBzcHJpdGU6ICdhc3NldHMvc3ByaXRlcy9pbmtfc3RhbXAucG5nJyxcbiAgICAgICAgaHRtbDogYFxuICAgICAgICAgIDxwPlRoaXMgaXMgYSByZWxheGVkLCB1bmh1cnJpZWQgYXJjaGl2ZS4gSWYgYSBjYXJkIHJlYWNoZXMgdGhlIGJyYXNzIGdhdGUgYXQgdGhlIGVuZCBvZiB0aGUgY29udmV5b3IsIHRoZSBiZWx0IGdlbnRseSB3YWl0cyBmb3IgeW91LjwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FsbG91dC1ib3hcIj5cbiAgICAgICAgICAgIDxzdHJvbmc+MS4gSW5rIFN0YW1wIChPcHRpb25hbCBCb251cyk6PC9zdHJvbmc+IFRhcCA8c3Ryb25nPlN0YW1wIFBsYW5ldCAoYlx1MjAxM2gpPC9zdHJvbmc+IG9yIDxzdHJvbmc+RmxhZyBTdGFyICdhJzwvc3Ryb25nPiAoa2V5cyA8Y29kZT5TPC9jb2RlPiAvIDxjb2RlPkY8L2NvZGU+KSB0byBoaWdobGlnaHQgdGhlIGRpc2NvdmVyeSBvcmRlciBhbmQgZWFybiBib251cyBjdXJhdG9yIHBvaW50cy48YnIvPjxici8+XG4gICAgICAgICAgICA8c3Ryb25nPjIuIFJvdXRlIHRoZSBDYXJkOjwvc3Ryb25nPiBTaW1wbHkgPHN0cm9uZz50YXAvY2xpY2sgYSBTb3J0aW5nIEJpbjwvc3Ryb25nPiAob3IgZHJhZyB0aGUgY2FyZCBvbnRvIGEgYmluLCBvciBwcmVzcyBrZXlzIDxjb2RlPjFcdTIwMTM0PC9jb2RlPikgdG8gZmlsZSBpdCFcbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYCxcbiAgICAgIH0sXG4gICAgXTtcblxuICAgIGNvbnN0IHMgPSBzdGVwc1t0aGlzLnR1dG9yaWFsU3RlcF07XG4gICAgY29uc3QgaXNMYXN0ID0gdGhpcy50dXRvcmlhbFN0ZXAgPT09IHN0ZXBzLmxlbmd0aCAtIDE7XG4gICAgY29uc3QgZG90cyA9IHN0ZXBzXG4gICAgICAubWFwKChfLCBpKSA9PiBgPHNwYW4gY2xhc3M9XCJzdGVwLWRvdCAke2kgPT09IHRoaXMudHV0b3JpYWxTdGVwID8gJ2FjdGl2ZScgOiAnJ31cIj48L3NwYW4+YClcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIHRoaXMub3BlbkRpYWxvZyhgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oZWFkZXItbGVmdFwiPlxuICAgICAgICAgIDxpbWcgc3JjPVwiJHtzLnNwcml0ZX1cIiBhbHQ9XCJcIiAvPlxuICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwta2lja2VyXCI+JHtzLmtpY2tlcn08L2Rpdj5cbiAgICAgICAgICAgIDxoMj4ke3MudGl0bGV9PC9oMj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1ib2R5XCI+JHtzLmh0bWx9PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGVwLWRvdHNcIj4ke2RvdHN9PC9kaXY+XG4gICAgICAgICR7dGhpcy50dXRvcmlhbFN0ZXAgPiAwID8gJzxidXR0b24gY2xhc3M9XCJtb2RhbC1idG5cIiBpZD1cInR1dC1wcmV2XCIgdHlwZT1cImJ1dHRvblwiPkJhY2s8L2J1dHRvbj4nIDogJyd9XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJtb2RhbC1idG4gcHJpbWFyeVwiIGlkPVwidHV0LW5leHRcIiB0eXBlPVwiYnV0dG9uXCI+XG4gICAgICAgICAgJHtpc0xhc3QgPyAnU3RhcnQgU29ydGluZyEnIDogJ05leHQgVGlwJ31cbiAgICAgICAgPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgKTtcblxuICAgIGNvbnN0IHByZXZCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LXByZXYnKTtcbiAgICBjb25zdCBuZXh0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1uZXh0Jyk7XG5cbiAgICBwcmV2QnRuPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kTWFuYWdlci5wbGF5KCdwYWdlX2ZsaXAnKTtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gTWF0aC5tYXgoMCwgdGhpcy50dXRvcmlhbFN0ZXAgLSAxKTtcbiAgICAgIHRoaXMucmVuZGVyVHV0b3JpYWxTdGVwKCk7XG4gICAgfSk7XG5cbiAgICBuZXh0QnRuPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kTWFuYWdlci5wbGF5KCdwYWdlX2ZsaXAnKTtcbiAgICAgIGlmIChpc0xhc3QpIHtcbiAgICAgICAgdGhpcy5jbG9zZURpYWxvZyh0cnVlKTtcbiAgICAgICAgdGhpcy5jYi5vblR1dG9yaWFsRG9uZSgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgKz0gMTtcbiAgICAgICAgdGhpcy5yZW5kZXJUdXRvcmlhbFN0ZXAoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93TmV3R3VpZGVQb3B1cChndWlkZTogRmllbGRHdWlkZUVudHJ5LCBzaGlmdFRpdGxlOiBzdHJpbmcsIG9uQ29udGludWU6ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICBjb25zdCBiZCA9IGd1aWRlLmV4YW1wbGVCcmVha2Rvd247XG4gICAgdGhpcy5vcGVuRGlhbG9nKGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oZWFkZXJcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWhlYWRlci1sZWZ0XCI+XG4gICAgICAgICAgPGltZyBzcmM9XCJhc3NldHMvc3ByaXRlcy8ke2d1aWRlLnNwcml0ZUtleX0ucG5nXCIgYWx0PVwiXCIgLz5cbiAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPk5ldyBDYXRhbG9nIFVubG9ja2VkIFx1MjAyMiAke3NoaWZ0VGl0bGV9PC9kaXY+XG4gICAgICAgICAgICA8aDI+JHtndWlkZS50aXRsZX08L2gyPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJvZHlcIj5cbiAgICAgICAgPHA+JHtndWlkZS5zdW1tYXJ5fTwvcD5cbiAgICAgICAgPGRpdiBjbGFzcz1cImNvZGUtYW5hdG9teVwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY29kZS1wYXJ0IHByZWZpeFwiPiR7YmQucHJlZml4fTxzbWFsbD4ke2JkLnByZWZpeExhYmVsfTwvc21hbGw+PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY29kZS1wYXJ0IG51bWJlclwiPiR7YmQubnVtYmVyfTxzbWFsbD4ke2JkLm51bWJlckxhYmVsfTwvc21hbGw+PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY29kZS1wYXJ0ICR7YmQuaXNTdGFyTGV0dGVyID8gJ3N0YXItYScgOiAnbGV0dGVyJ31cIj4ke2JkLmxldHRlcn08c21hbGw+JHtiZC5sZXR0ZXJMYWJlbH08L3NtYWxsPjwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjYWxsb3V0LWJveFwiPlxuICAgICAgICAgIDxzdHJvbmc+SG93IHRvIFNwb3QgSXQ6PC9zdHJvbmc+ICR7Z3VpZGUuaG93VG9TcG90fVxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWZvb3RlclwiPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwibW9kYWwtYnRuIHByaW1hcnlcIiBpZD1cImd1aWRlLXJlc3VtZS1idG5cIiB0eXBlPVwiYnV0dG9uXCI+R290IEl0IFx1MjAxNCBSZXN1bWUgQ29udmV5b3I8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGApO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2d1aWRlLXJlc3VtZS1idG4nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZE1hbmFnZXIucGxheSgncGFnZV9mbGlwJyk7XG4gICAgICB0aGlzLmNsb3NlRGlhbG9nKHRydWUpO1xuICAgICAgb25Db250aW51ZSgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNob3dGdWxsRmllbGRHdWlkZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzYXZlID0gZ2V0U2F2ZSgpO1xuICAgIGNvbnN0IHVubG9ja2VkU2V0ID0gbmV3IFNldChzYXZlLnVubG9ja2VkR3VpZGVzKTtcblxuICAgIGNvbnN0IGd1aWRlc0h0bWwgPSBGSUVMRF9HVUlERVMubWFwKChnKSA9PiB7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IHVubG9ja2VkU2V0LmhhcyhnLmlkKTtcbiAgICAgIGlmICghdW5sb2NrZWQpIHtcbiAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ3VpZGUtaXRlbVwiIHN0eWxlPVwib3BhY2l0eTowLjU1XCI+XG4gICAgICAgICAgICA8aW1nIHNyYz1cImFzc2V0cy9zcHJpdGVzLyR7Zy5zcHJpdGVLZXl9LnBuZ1wiIGFsdD1cIlwiIC8+XG4gICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICA8aDM+TG9ja2VkIENhdGFsb2cgKFVubG9ja3MgaW4gU2hpZnQgJHtnLnVubG9ja1NoaWZ0fSk8L2gzPlxuICAgICAgICAgICAgICA8cD5Db21wbGV0ZSBlYXJsaWVyIHNoaWZ0cyB0byB1bmxvY2sgdGhpcyBjYXRhbG9nXHUyMDE5cyBGaWVsZCBHdWlkZSBlbnRyeS48L3A+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgIH1cbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS1pdGVtXCI+XG4gICAgICAgICAgPGltZyBzcmM9XCJhc3NldHMvc3ByaXRlcy8ke2cuc3ByaXRlS2V5fS5wbmdcIiBhbHQ9XCJcIiAvPlxuICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICA8aDM+JHtnLnRpdGxlfTwvaDM+XG4gICAgICAgICAgICA8cD4ke2cuc3VtbWFyeX08L3A+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImV4YW1wbGUtdGFnXCI+RXhhbXBsZTogJHtnLmV4YW1wbGVDb2RlfTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgIH0pLmpvaW4oJycpO1xuXG4gICAgY29uc3QgYmFkZ2VzSHRtbCA9IENVUkFUT1JfQkFER0VTLm1hcCgoYikgPT4ge1xuICAgICAgY29uc3QgZWFybmVkID0gc2F2ZS5lYXJuZWRCYWRnZXMuaW5jbHVkZXMoYi5pZCk7XG4gICAgICByZXR1cm4gYDxzcGFuIGNsYXNzPVwiYmFkZ2UtY2hpcCAke2Vhcm5lZCA/ICcnIDogJ2xvY2tlZCd9XCIgdGl0bGU9XCIke2IuZGVzY3JpcHRpb259XCI+JHtlYXJuZWQgPyAnXHUyNjA1JyA6ICdcdTI1Q0InfSAke2IudGl0bGV9PC9zcGFuPmA7XG4gICAgfSkuam9pbignJyk7XG5cbiAgICB0aGlzLm9wZW5EaWFsb2coYFxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWhlYWRlclwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyLWxlZnRcIj5cbiAgICAgICAgICA8aW1nIHNyYz1cImFzc2V0cy9zcHJpdGVzL2JhZGdlX2NhdGFsb2cucG5nXCIgYWx0PVwiXCIgLz5cbiAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPkN1cmF0b3IgUmVmZXJlbmNlIEhhbmRib29rIChDb252ZXlvciBQYXVzZWQpPC9kaXY+XG4gICAgICAgICAgICA8aDI+RXhvcGxhbmV0IENhdGFsb2cgRmllbGQgR3VpZGU8L2gyPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJvZHlcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLWdyaWRcIj4ke2d1aWRlc0h0bWx9PC9kaXY+XG4gICAgICAgIDxkaXYgc3R5bGU9XCJtYXJnaW4tdG9wOjE0cHg7XCI+XG4gICAgICAgICAgPHN0cm9uZyBzdHlsZT1cImZvbnQtZmFtaWx5OidTcGVjdHJhbCcsc2VyaWY7Zm9udC1zaXplOjE3cHg7XCI+Q3VyYXRvciBCYWRnZXMgKCR7c2F2ZS5lYXJuZWRCYWRnZXMubGVuZ3RofS8ke0NVUkFUT1JfQkFER0VTLmxlbmd0aH0pPC9zdHJvbmc+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImJhZGdlcy1yb3dcIj4ke2JhZGdlc0h0bWx9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtZm9vdGVyXCI+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJtb2RhbC1idG4gcHJpbWFyeVwiIGlkPVwiZ3VpZGUtY2xvc2UtYnRuXCIgdHlwZT1cImJ1dHRvblwiPlJldHVybiB0byBEZXNrPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWlkZS1jbG9zZS1idG4nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZE1hbmFnZXIucGxheSgncGFnZV9mbGlwJyk7XG4gICAgICB0aGlzLmNsb3NlRGlhbG9nKHRydWUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNob3dTaGlmdENvbXBsZXRlKG9wdHM6IHtcbiAgICBzaGlmdE51bWJlcjogbnVtYmVyO1xuICAgIHNjb3JlOiBudW1iZXI7XG4gICAgYWNjdXJhY3k6IG51bWJlcjtcbiAgICBjdXJhdGVkSW5TaGlmdDogbnVtYmVyO1xuICAgIG5ld2x5RWFybmVkQmFkZ2VzOiBzdHJpbmdbXTtcbiAgfSk6IHZvaWQge1xuICAgIGNvbnN0IHNoaWZ0ID0gU0hJRlRTLmZpbmQoKHMpID0+IHMuc2hpZnROdW1iZXIgPT09IG9wdHMuc2hpZnROdW1iZXIpID8/IFNISUZUU1swXTtcbiAgICBjb25zdCBuZXh0U2hpZnQgPSBvcHRzLnNoaWZ0TnVtYmVyIDwgNSA/IG9wdHMuc2hpZnROdW1iZXIgKyAxIDogNTtcbiAgICBjb25zdCBuZXh0TGFiZWwgPVxuICAgICAgb3B0cy5zaGlmdE51bWJlciA8IDRcbiAgICAgICAgPyBgU3RhcnQgU2hpZnQgJHtuZXh0U2hpZnR9YFxuICAgICAgICA6IG9wdHMuc2hpZnROdW1iZXIgPT09IDRcbiAgICAgICAgICA/ICdPcGVuIEVuZGxlc3MgQXJjaGl2ZSdcbiAgICAgICAgICA6ICdDb250aW51ZSBBcmNoaXZlJztcblxuICAgIGNvbnN0IGJhZGdlSXRlbXMgPSBvcHRzLm5ld2x5RWFybmVkQmFkZ2VzXG4gICAgICAubWFwKChpZCkgPT4gQ1VSQVRPUl9CQURHRVMuZmluZCgoYikgPT4gYi5pZCA9PT0gaWQpKVxuICAgICAgLmZpbHRlcihCb29sZWFuKVxuICAgICAgLm1hcCgoYikgPT4gYDxzcGFuIGNsYXNzPVwiYmFkZ2UtY2hpcFwiPlx1MjYwNSBVbmxvY2tlZDogJHtiIS50aXRsZX08L3NwYW4+YClcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIHRoaXMub3BlbkRpYWxvZyhgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oZWFkZXItbGVmdFwiPlxuICAgICAgICAgIDxpbWcgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvYmFkZ2Vfc3BhY2UucG5nXCIgYWx0PVwiXCIgLz5cbiAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWtpY2tlclwiPkFyY2hpdmUgU2hpZnQgQ29tcGxldGU8L2Rpdj5cbiAgICAgICAgICAgIDxoMj4ke3NoaWZ0Lm5hbWV9PC9oMj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1ib2R5XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0cy1ncmlkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtY2FyZFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGF0LXZhbFwiPiR7b3B0cy5jdXJhdGVkSW5TaGlmdH08L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXQtbGJsXCI+Q2FyZHMgQ3VyYXRlZDwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1jYXJkXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXQtdmFsXCI+JHtvcHRzLmFjY3VyYWN5fSU8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXQtbGJsXCI+QWNjdXJhY3k8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtY2FyZFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGF0LXZhbFwiPiR7b3B0cy5zY29yZX08L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXQtbGJsXCI+QXJjaGl2ZSBTY29yZTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgICR7YmFkZ2VJdGVtcyA/IGA8ZGl2IGNsYXNzPVwiYmFkZ2VzLXJvd1wiIHN0eWxlPVwibWFyZ2luLWJvdHRvbToxMnB4O1wiPiR7YmFkZ2VJdGVtc308L2Rpdj5gIDogJyd9XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjYWxsb3V0LWJveFwiPlxuICAgICAgICAgIDxzdHJvbmc+Q3VyYXRvciBUYWtlYXdheTo8L3N0cm9uZz4gJHtzaGlmdC50YWtlYXdheX1cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1mb290ZXJcIj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cIm1vZGFsLWJ0blwiIGlkPVwic2hpZnQtcmVwbGF5LWJ0blwiIHR5cGU9XCJidXR0b25cIj5SZXBsYXkgU2hpZnQ8L2J1dHRvbj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cIm1vZGFsLWJ0biBwcmltYXJ5XCIgaWQ9XCJzaGlmdC1uZXh0LWJ0blwiIHR5cGU9XCJidXR0b25cIj4ke25leHRMYWJlbH08L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGApO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NoaWZ0LXJlcGxheS1idG4nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZE1hbmFnZXIucGxheSgncGFnZV9mbGlwJyk7XG4gICAgICB0aGlzLmNsb3NlRGlhbG9nKHRydWUpO1xuICAgICAgdGhpcy5jYi5vblJlcGxheVNoaWZ0KG9wdHMuc2hpZnROdW1iZXIpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NoaWZ0LW5leHQtYnRuJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmRNYW5hZ2VyLnBsYXkoJ3BhZ2VfZmxpcCcpO1xuICAgICAgdGhpcy5jbG9zZURpYWxvZyh0cnVlKTtcbiAgICAgIHRoaXMuY2Iub25OZXh0U2hpZnQobmV4dFNoaWZ0KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb25EaWFsb2dLZXlEb3duID0gKGV2OiBLZXlib2FyZEV2ZW50KTogdm9pZCA9PiB7XG4gICAgaWYgKCF0aGlzLmlzTW9kYWxPcGVuKSByZXR1cm47XG4gICAgaWYgKGV2LmNvZGUgPT09ICdTcGFjZScgfHwgZXYuY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGNvbnN0IHByaW1hcnkgPSB0aGlzLmRpYWxvZ0NvbnRlbnQucXVlcnlTZWxlY3RvcjxIVE1MQnV0dG9uRWxlbWVudD4oJy5tb2RhbC1idG4ucHJpbWFyeScpO1xuICAgICAgcHJpbWFyeT8uY2xpY2soKTtcbiAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdFc2NhcGUnKSB7XG4gICAgICBjb25zdCBjbG9zZUJ0biA9IHRoaXMuZGlhbG9nQ29udGVudC5xdWVyeVNlbGVjdG9yPEhUTUxCdXR0b25FbGVtZW50PignI2d1aWRlLWNsb3NlLWJ0bicpO1xuICAgICAgaWYgKGNsb3NlQnRuKSBjbG9zZUJ0bi5jbGljaygpO1xuICAgIH1cbiAgfTtcblxuICBwcml2YXRlIG9wZW5EaWFsb2coaHRtbDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5kaWFsb2dDb250ZW50LmlubmVySFRNTCA9IGh0bWw7XG4gICAgdGhpcy5kaWFsb2dNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZEJhci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmJvdHRvbUJhci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBpZiAoIXRoaXMuaXNNb2RhbE9wZW4pIHtcbiAgICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdGhpcy5vbkRpYWxvZ0tleURvd24pO1xuICAgIH1cbiAgICB0aGlzLmlzTW9kYWxPcGVuID0gdHJ1ZTtcbiAgICB0aGlzLmNiLm9uTW9kYWxTdGF0ZUNoYW5nZSh0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyBjbG9zZURpYWxvZyhub3RpZnkgPSB0cnVlKTogdm9pZCB7XG4gICAgdGhpcy5kaWFsb2dNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHRoaXMub25EaWFsb2dLZXlEb3duKTtcbiAgICBpZiAodGhpcy50aXRsZU1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgIHRoaXMuaHVkQmFyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5ib3R0b21CYXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfVxuICAgIGlmICh0aGlzLmlzTW9kYWxPcGVuKSB7XG4gICAgICB0aGlzLmlzTW9kYWxPcGVuID0gZmFsc2U7XG4gICAgICBpZiAobm90aWZ5KSB7XG4gICAgICAgIHRoaXMuY2Iub25Nb2RhbFN0YXRlQ2hhbmdlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaXNEaWFsb2dPcGVuKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmlzTW9kYWxPcGVuO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ1NaLE1BQU0sY0FBYztBQUFBLElBQ3pCLEdBQUc7QUFBQTtBQUFBLElBQ0gsR0FBRztBQUFBO0FBQUEsSUFDSCxHQUFHO0FBQUE7QUFBQSxJQUNILEdBQUc7QUFBQTtBQUFBLEVBQ0w7QUFFTyxNQUFNLGtCQUFxRDtBQUFBO0FBQUEsSUFFaEUsZUFBZTtBQUFBLE1BQ2IsSUFBSTtBQUFBLE1BQ0osYUFBYTtBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsWUFBWTtBQUFBLE1BQ1osUUFBUTtBQUFBLE1BQ1IsYUFBYTtBQUFBLE1BQ2IsZ0JBQWdCO0FBQUEsTUFDaEIsWUFBWTtBQUFBLE1BQ1osYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLE1BQ1YsV0FBVyxZQUFZO0FBQUEsTUFDdkIsYUFBYTtBQUFBLE1BQ2IsV0FBVztBQUFBLE1BQ1gsZUFBZTtBQUFBLE1BQ2YsYUFBYTtBQUFBLElBQ2Y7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Q2hCLFFBQVE7QUFBQSxRQUNSLGFBQWE7QUFBQSxRQUNiLFFBQVE7QUFBQSxRQUNSLGFBQWE7QUFBQSxRQUNiLFFBQVE7QUFBQSxRQUNSLGFBQWE7QUFBQSxNQUNmO0FBQUEsTUFDQSxhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLFFBQVE7QUFBQSxNQUNSLFdBQVc7QUFBQSxNQUNYLFNBQ0U7QUFBQSxNQUNGLFdBQ0U7QUFBQSxNQUNGLGFBQWE7QUFBQSxNQUNiLGtCQUFrQjtBQUFBLFFBQ2hCLFFBQVE7QUFBQSxRQUNSLGFBQWE7QUFBQSxRQUNiLFFBQVE7QUFBQSxRQUNSLGFBQWE7QUFBQSxRQUNiLFFBQVE7QUFBQSxRQUNSLGFBQWE7QUFBQSxNQUNmO0FBQUEsTUFDQSxhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLFFBQVE7QUFBQSxNQUNSLFdBQVc7QUFBQSxNQUNYLFNBQ0U7QUFBQSxNQUNGLFdBQ0U7QUFBQSxNQUNGLGFBQWE7QUFBQSxNQUNiLGtCQUFrQjtBQUFBLFFBQ2hCLFFBQVE7QUFBQSxRQUNSLGFBQWE7QUFBQSxRQUNiLFFBQVE7QUFBQSxRQUNSLGFBQWE7QUFBQSxRQUNiLFFBQVE7QUFBQSxRQUNSLGFBQWE7QUFBQSxNQUNmO0FBQUEsTUFDQSxhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLFFBQVE7QUFBQSxNQUNSLFdBQVc7QUFBQSxNQUNYLFNBQ0U7QUFBQSxNQUNGLFdBQ0U7QUFBQSxNQUNGLGFBQWE7QUFBQSxNQUNiLGtCQUFrQjtBQUFBLFFBQ2hCLFFBQVE7QUFBQSxRQUNSLGFBQWE7QUFBQSxRQUNiLFFBQVE7QUFBQSxRQUNSLGFBQWE7QUFBQSxRQUNiLFFBQVE7QUFBQSxRQUNSLGFBQWE7QUFBQSxNQUNmO0FBQUEsTUFDQSxhQUFhO0FBQUEsSUFDZjtBQUFBLElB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
