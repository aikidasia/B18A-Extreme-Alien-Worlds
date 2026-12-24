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

  // ../tmp/pf-build-phaser-shim-Oltedk/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-Oltedk/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/data/stars.ts
  var STARS = {
    g_star: {
      id: "g_star",
      name: "Sol-Type G-Star",
      shortName: "G-Star",
      spectralClass: "Yellow Dwarf",
      spriteKey: "star_yellow",
      colorHex: "#ffd166",
      colorInt: 16765286,
      baseInsolationWm2: 1361,
      iceAlbedoShift: 0,
      unlockBadgesRequired: 0,
      description: "A steady yellow star like our Sun. Offers a clear habitable ridge between Snowball Earth and Runaway Venus.",
      defaultDials: {
        insolationPct: 100,
        iceAlbedoPct: 62,
        vaporOpacityPct: 55
      }
    },
    m_star: {
      id: "m_star",
      name: "Proxima-Type M-Star",
      shortName: "Red Dwarf",
      spectralClass: "Red Dwarf",
      spriteKey: "star_red",
      colorHex: "#ff6b57",
      colorInt: 16739159,
      baseInsolationWm2: 1180,
      iceAlbedoShift: -0.09,
      unlockBadgesRequired: 2,
      description: "Red starlight carries more infrared energy, which ice absorbs more easily. Harder to freeze, but steam runaway arrives sooner!",
      defaultDials: {
        insolationPct: 112,
        iceAlbedoPct: 58,
        vaporOpacityPct: 56
      }
    },
    a_star: {
      id: "a_star",
      name: "Vega-Type A-Star",
      shortName: "Blue-White",
      spectralClass: "Blue-White Star",
      spriteKey: "star_blue",
      colorHex: "#7ce8ff",
      colorInt: 8186111,
      baseInsolationWm2: 1560,
      iceAlbedoShift: 0.08,
      unlockBadgesRequired: 4,
      description: "Blazing blue-white light reflects fiercely off ice! The stability ridge is razor-thin between instant freeze and steam runaway.",
      defaultDials: {
        insolationPct: 88,
        iceAlbedoPct: 68,
        vaporOpacityPct: 52
      }
    }
  };
  var STAR_ORDER = ["g_star", "m_star", "a_star"];

  // src/data/concepts.ts
  var CONCEPTS = {
    albedo: {
      id: "albedo",
      title: "Albedo (Surface Reflectivity)",
      tag: "Physics Term",
      summary: "Albedo is how much sunlight a surface bounces straight back into space. Dark ocean water absorbs most sunlight (low albedo), while bright white ice acts like a giant mirror (high albedo).",
      realWorld: "Everyday example: Wearing a white shirt on a sunny day keeps you cooler than a black shirt \u2014 glaciers do the exact same thing for an entire planet!"
    },
    greenhouse: {
      id: "greenhouse",
      title: "Water-Vapor Greenhouse Effect",
      tag: "Physics Term",
      summary: "Sunlight warms a planet\u2019s oceans, which radiate invisible heat (infrared) back toward space. Water vapor acts like a thermal blanket, trapping some of that outgoing heat and warming the surface.",
      realWorld: "Earth\u2019s mild greenhouse keeps our oceans liquid instead of frozen at -18\xB0C \u2014 but too much steam turns the blanket into a furnace."
    },
    positive_feedback: {
      id: "positive_feedback",
      title: "Positive Feedback Loop",
      tag: "Core Mechanism",
      summary: 'In physics, "positive" feedback doesn\u2019t mean good \u2014 it means a change amplifies itself! Cooling grows more ice, which reflects more sunlight, causing even faster cooling. Heating boils more steam, trapping more heat, causing even faster heating.',
      realWorld: "Think of a microphone held too close to a speaker: a tiny sound loops louder and louder until it squeals."
    },
    snowball_tipping: {
      id: "snowball_tipping",
      title: "Tipping Point: Snowball Earth",
      tag: "Outer Cliff",
      summary: "Once glaciers creep past the mid-latitudes, bright ice reflects so much sunlight that the planet plunges uncontrollably into a global deep freeze. Notice how hard it is to melt back out!",
      realWorld: "Geologists found ancient glacier marks near Earth\u2019s equator from ~700 million years ago \u2014 evidence of real Snowball Earth episodes!"
    },
    venus_tipping: {
      id: "venus_tipping",
      title: "Tipping Point: Runaway Venus",
      tag: "Inner Cliff",
      summary: "When oceans heat past the boiling cliff, thick water vapor floods the sky and blocks heat from escaping to space. Even steady sunlight now pushes temperatures sky-high.",
      realWorld: "Scientists think young Venus may once have had shallow oceans before a runaway greenhouse boiled them completely away."
    },
    habitable_ridge: {
      id: "habitable_ridge",
      title: "The Habitable Stability Ridge",
      tag: "Discovery",
      summary: "Between the freezing ice cliff and the boiling steam cliff lies a narrow zone where incoming sunlight balances outgoing heat, keeping liquid water stable across the surface.",
      realWorld: 'Astronomers search exoplanets inside this "Goldilocks Zone" around distant stars to find worlds where life could thrive.'
    }
  };

  // src/data/badges.ts
  var BADGES = [
    {
      id: "ridge_walker",
      title: "Ridge Walker",
      description: "Hold liquid water in the Habitable Zone (0\xB0C to 45\xB0C) for 8 continuous seconds.",
      icon: "\u{1F30A}"
    },
    {
      id: "snowball_explorer",
      title: "Snowball Explorer",
      description: "Trigger a Runaway Snowball Earth freeze below -35\xB0C.",
      icon: "\u2744\uFE0F"
    },
    {
      id: "venus_explorer",
      title: "Venus Explorer",
      description: "Trigger a Runaway Venus steam cascade above +95\xB0C.",
      icon: "\u{1F525}"
    },
    {
      id: "outer_cliff",
      title: "Outer Cliff Mapper",
      description: "Log a scientific data point near the Freezing Tipping Cliff (-10\xB0C to +4\xB0C).",
      icon: "\u{1F4C9}"
    },
    {
      id: "inner_cliff",
      title: "Inner Cliff Mapper",
      description: "Log a scientific data point near the Boiling Tipping Cliff (+36\xB0C to +62\xB0C).",
      icon: "\u{1F4C8}"
    },
    {
      id: "multi_star",
      title: "Multi-Star Physicist",
      description: "Stabilize a habitable ocean world around all 3 star types.",
      icon: "\u2B50"
    }
  ];

  // src/sim/climateModel.ts
  var OCEAN_ALBEDO = 0.14;
  var HEAT_CAPACITY = 18;
  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }
  function sigmoid(x) {
    return 1 / (1 + Math.exp(-x));
  }
  function targetIceFraction(tempC) {
    const cold = sigmoid(-(tempC - 1.5) / 6.5);
    return clamp(0.06 + 0.94 * cold, 0.05, 1);
  }
  function targetVaporFraction(tempC) {
    const hot = sigmoid((tempC - 46) / 10.5);
    return clamp(0.06 + 0.94 * hot, 0.05, 1);
  }
  function evaluateFlux(tempC, iceFraction, vaporFraction, dials, star) {
    const rawIceAlbedo = clamp(dials.iceAlbedoPct / 100 + star.iceAlbedoShift, 0.32, 0.92);
    const effectiveAlbedo = clamp(
      OCEAN_ALBEDO * (1 - iceFraction) + rawIceAlbedo * iceFraction,
      0.1,
      0.9
    );
    const incomingSolarWm2 = star.baseInsolationWm2 * (dials.insolationPct / 100) / 4;
    const reflectedSolarWm2 = incomingSolarWm2 * effectiveAlbedo;
    const absorbedSolarWm2 = incomingSolarWm2 - reflectedSolarWm2;
    const vaporStrength = dials.vaporOpacityPct / 100;
    const clearSkyOlr = 283 + 2.15 * (tempC - 15);
    const vaporTrapping = vaporStrength * (18 + 155 * vaporFraction);
    const uncappedOlr = Math.max(68, clearSkyOlr - vaporTrapping);
    const steamRadiationLimit = 285 - vaporStrength * 95 * vaporFraction;
    const outgoingIrWm2 = Math.min(uncappedOlr, Math.max(125, steamRadiationLimit));
    const netFluxWm2 = absorbedSolarWm2 - outgoingIrWm2;
    return {
      effectiveAlbedo,
      incomingSolarWm2,
      reflectedSolarWm2,
      absorbedSolarWm2,
      outgoingIrWm2,
      netFluxWm2
    };
  }
  function sampleFeedbackCurve(dials, star, steps = 48) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const tempC = -70 + i / steps * 210;
      const ice = targetIceFraction(tempC);
      const vapor = targetVaporFraction(tempC);
      const { netFluxWm2 } = evaluateFlux(tempC, ice, vapor, dials, star);
      pts.push({ tempC, netFluxWm2 });
    }
    return pts;
  }
  function classifyRegime(tempC, iceFraction, vaporFraction) {
    if (tempC <= -30 || iceFraction >= 0.9) return "snowball";
    if (tempC < 2) return "freezing_cliff";
    if (tempC <= 42) return "habitable";
    if (tempC < 88 && vaporFraction < 0.85) return "boiling_cliff";
    return "venus";
  }
  var ClimateSimulation = class {
    tempC = 15;
    iceFraction = 0.14;
    vaporFraction = 0.11;
    habitableStreakSec = 0;
    lastSnapshot;
    constructor(star, dials) {
      this.iceFraction = targetIceFraction(this.tempC);
      this.vaporFraction = targetVaporFraction(this.tempC);
      this.lastSnapshot = this.computeSnapshot(star, dials, 0);
    }
    reset(star, dials) {
      this.tempC = 15;
      this.iceFraction = targetIceFraction(this.tempC);
      this.vaporFraction = targetVaporFraction(this.tempC);
      this.habitableStreakSec = 0;
      this.lastSnapshot = this.computeSnapshot(star, dials, 0);
      return this.lastSnapshot;
    }
    step(dtSec, star, dials) {
      const dt = clamp(dtSec, 0, 0.2);
      const tIce = targetIceFraction(this.tempC);
      const tVapor = targetVaporFraction(this.tempC);
      this.iceFraction += (tIce - this.iceFraction) * Math.min(1, dt * 1.8);
      this.vaporFraction += (tVapor - this.vaporFraction) * Math.min(1, dt * 2.1);
      const flux = evaluateFlux(this.tempC, this.iceFraction, this.vaporFraction, dials, star);
      const dTdt = flux.netFluxWm2 / HEAT_CAPACITY;
      this.tempC = clamp(this.tempC + dTdt * dt, -85, 165);
      const regime = classifyRegime(this.tempC, this.iceFraction, this.vaporFraction);
      if (regime === "habitable") {
        this.habitableStreakSec += dt;
      } else {
        this.habitableStreakSec = Math.max(0, this.habitableStreakSec - dt * 1.8);
      }
      this.lastSnapshot = this.computeSnapshot(star, dials, dTdt);
      return this.lastSnapshot;
    }
    computeSnapshot(star, dials, dTdt) {
      const flux = evaluateFlux(this.tempC, this.iceFraction, this.vaporFraction, dials, star);
      const regime = classifyRegime(this.tempC, this.iceFraction, this.vaporFraction);
      let runawayAlert = "none";
      if (regime === "snowball" || regime === "freezing_cliff" && dTdt < -0.9) {
        runawayAlert = "ice";
      } else if (regime === "venus" || regime === "boiling_cliff" && dTdt > 0.9) {
        runawayAlert = "steam";
      }
      return {
        tempC: this.tempC,
        iceFraction: this.iceFraction,
        vaporFraction: this.vaporFraction,
        effectiveAlbedo: flux.effectiveAlbedo,
        incomingSolarWm2: flux.incomingSolarWm2,
        reflectedSolarWm2: flux.reflectedSolarWm2,
        absorbedSolarWm2: flux.absorbedSolarWm2,
        outgoingIrWm2: flux.outgoingIrWm2,
        netFluxWm2: flux.netFluxWm2,
        dTdt,
        regime,
        habitableStreakSec: this.habitableStreakSec,
        runawayAlert
      };
    }
  };

  // src/scenes/LabScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var PLANET_META = {
    planet_habitable: { bodySize: 461, centerX: 256.5, centerY: 255.5 },
    planet_snowball: { bodySize: 424, centerX: 256, centerY: 282.5 },
    planet_venus: { bodySize: 411, centerX: 255.5, centerY: 285.5 }
  };
  var STAR_META = {
    star_yellow: { bodySize: 199, centerX: 128.5, centerY: 128.5 },
    star_red: { bodySize: 157, centerX: 127.5, centerY: 156.5 },
    star_blue: { bodySize: 156, centerX: 128, centerY: 153 }
  };
  var LabScene = class extends import_phaser.default.Scene {
    callbacks;
    bgImage;
    starSprite;
    planetHab;
    planetSnow;
    planetVenus;
    gfxBack;
    gfxFront;
    // Canvas labels for Balance Scale & Feedback Curve
    txtScaleTitle;
    txtPanLeft;
    txtPanRight;
    txtGraphTitle;
    txtGraphLeft;
    txtGraphMid;
    txtGraphRight;
    txtPlanetTag;
    txtStarTag;
    particles = [];
    animTime = 0;
    beamAngle = 0;
    currentStarId = "g_star";
    resizeHandler;
    // Computed layout regions
    starX = 180;
    starY = 260;
    starRadius = 64;
    planetX = 480;
    planetY = 275;
    planetRadius = 96;
    fulcrumX = 480;
    fulcrumY = 435;
    fulcrumWidth = 220;
    graphRect = { x: 760, y: 120, w: 340, h: 250 };
    isCompact = false;
    constructor() {
      super("LabScene");
    }
    bindCallbacks(cb) {
      this.callbacks = cb;
    }
    preload() {
      this.load.image("space_lab_bg", "assets/backgrounds/space_lab_bg.png");
      this.load.image("planet_habitable", "assets/sprites/planet_habitable.png");
      this.load.image("planet_snowball", "assets/sprites/planet_snowball.png");
      this.load.image("planet_venus", "assets/sprites/planet_venus.png");
      this.load.image("star_yellow", "assets/sprites/star_yellow.png");
      this.load.image("star_red", "assets/sprites/star_red.png");
      this.load.image("star_blue", "assets/sprites/star_blue.png");
    }
    create() {
      this.particles = [];
      this.animTime = 0;
      this.beamAngle = 0;
      this.bgImage = this.add.image(0, 0, "space_lab_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.gfxBack = this.add.graphics().setDepth(2);
      this.starSprite = this.add.image(0, 0, "star_yellow").setDepth(4);
      this.planetHab = this.add.image(0, 0, "planet_habitable").setDepth(5);
      this.planetSnow = this.add.image(0, 0, "planet_snowball").setDepth(6).setAlpha(0);
      this.planetVenus = this.add.image(0, 0, "planet_venus").setDepth(7).setAlpha(0);
      this.gfxFront = this.add.graphics().setDepth(9);
      const fontLabel = {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#e8f4ff",
        stroke: "#050c1a",
        strokeThickness: 3
      };
      const fontMono = {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#d4ecff",
        stroke: "#050c1a",
        strokeThickness: 3
      };
      this.txtScaleTitle = this.add.text(0, 0, "ENERGY BALANCE FULCRUM", { ...fontLabel, fontSize: "12px", color: "#9ed2ff" }).setOrigin(0.5).setDepth(11);
      this.txtPanLeft = this.add.text(0, 0, "SUN IN\n240 W/m\xB2", { ...fontMono, align: "center", color: "#ffe394" }).setOrigin(0.5).setDepth(11);
      this.txtPanRight = this.add.text(0, 0, "HEAT OUT\n240 W/m\xB2", { ...fontMono, align: "center", color: "#8eefff" }).setOrigin(0.5).setDepth(11);
      this.txtGraphTitle = this.add.text(0, 0, "FEEDBACK CURVE & TIPPING CLIFFS", { ...fontLabel, fontSize: "12px", color: "#bfe4ff" }).setOrigin(0.5, 0).setDepth(11);
      this.txtGraphLeft = this.add.text(0, 0, "SNOWBALL", { ...fontLabel, fontSize: "11px", color: "#74eeff" }).setOrigin(0, 1).setDepth(11);
      this.txtGraphMid = this.add.text(0, 0, "HABITABLE", { ...fontLabel, fontSize: "11px", color: "#58f2a8" }).setOrigin(0.5, 1).setDepth(11);
      this.txtGraphRight = this.add.text(0, 0, "VENUS", { ...fontLabel, fontSize: "11px", color: "#ff7d6b" }).setOrigin(1, 1).setDepth(11);
      this.txtPlanetTag = this.add.text(0, 0, "", { ...fontLabel, fontSize: "13px", color: "#eef7ff" }).setOrigin(0.5).setDepth(11);
      this.txtStarTag = this.add.text(0, 0, "", { ...fontLabel, fontSize: "12px", color: "#ffe394" }).setOrigin(0.5).setDepth(11);
      this.layout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
      this.callbacks?.onReady();
    }
    layout(w, h) {
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      const portrait = h > w * 1.05;
      const shortLandscape = h < 500;
      this.isCompact = portrait || w < 860;
      const topSafe = shortLandscape ? 58 : portrait ? 108 : 78;
      const bottomSafe = shortLandscape ? 94 : portrait ? 245 : 138;
      const availH = Math.max(180, h - topSafe - bottomSafe);
      const midY = topSafe + availH * 0.45;
      if (portrait) {
        this.starRadius = Math.min(44, w * 0.11);
        this.planetRadius = Math.min(68, w * 0.17, availH * 0.18);
        this.starX = w * 0.17;
        this.starY = topSafe + this.planetRadius + 16;
        this.planetX = w * 0.56;
        this.planetY = this.starY;
        this.fulcrumX = w * 0.5;
        this.fulcrumY = this.planetY + this.planetRadius + 46;
        this.fulcrumWidth = Math.min(240, w * 0.62);
        const gTop = this.fulcrumY + 46;
        const gH = Math.max(115, Math.min(175, h - bottomSafe - gTop - 8));
        this.graphRect = {
          x: 16,
          y: gTop,
          w: w - 32,
          h: gH
        };
      } else {
        const graphW = Math.min(360, Math.max(220, w * 0.29));
        const graphH = Math.min(230, Math.max(135, availH * 0.54));
        this.graphRect = {
          x: w - graphW - 22,
          y: topSafe + 10,
          w: graphW,
          h: graphH
        };
        const stageW = this.graphRect.x - 24;
        this.starRadius = Math.min(68, stageW * 0.1, availH * 0.17);
        this.planetRadius = Math.min(104, stageW * 0.165, availH * 0.25);
        this.starX = Math.max(this.starRadius + 24, stageW * 0.18);
        this.starY = midY - availH * 0.06;
        this.planetX = stageW * 0.57;
        this.planetY = midY - availH * 0.08;
        this.fulcrumX = this.planetX;
        this.fulcrumY = this.planetY + this.planetRadius + (shortLandscape ? 38 : 66);
        this.fulcrumWidth = Math.min(260, stageW * 0.46);
      }
      this.positionCelestialSprites(this.currentStarId);
      this.txtGraphTitle.setPosition(this.graphRect.x + this.graphRect.w * 0.5, this.graphRect.y + 8);
      this.txtGraphLeft.setPosition(this.graphRect.x + 10, this.graphRect.y + this.graphRect.h - 6);
      this.txtGraphMid.setPosition(this.graphRect.x + this.graphRect.w * 0.47, this.graphRect.y + this.graphRect.h - 6);
      this.txtGraphRight.setPosition(this.graphRect.x + this.graphRect.w - 10, this.graphRect.y + this.graphRect.h - 6);
      this.txtScaleTitle.setPosition(this.fulcrumX, this.fulcrumY + (this.isCompact ? 26 : 32));
    }
    positionCelestialSprites(starId) {
      const starCfg = STARS[starId];
      if (this.starSprite.texture.key !== starCfg.spriteKey) {
        this.starSprite.setTexture(starCfg.spriteKey);
      }
      const sm = STAR_META[starCfg.spriteKey] ?? STAR_META.star_yellow;
      const starScale = this.starRadius * 2 / sm.bodySize;
      this.starSprite.setScale(starScale).setPosition(
        this.starX + (128 - sm.centerX) * starScale,
        this.starY + (128 - sm.centerY) * starScale
      );
      this.txtStarTag.setText(starCfg.shortName.toUpperCase()).setColor(starCfg.colorHex).setPosition(this.starX, this.starY + this.starRadius + 16);
      const alignPlanet = (img, key) => {
        const m = PLANET_META[key];
        const sc = this.planetRadius * 2 / m.bodySize;
        img.setScale(sc).setPosition(
          this.planetX + (256 - m.centerX) * sc,
          this.planetY + (256 - m.centerY) * sc
        );
      };
      alignPlanet(this.planetHab, "planet_habitable");
      alignPlanet(this.planetSnow, "planet_snowball");
      alignPlanet(this.planetVenus, "planet_venus");
      this.txtPlanetTag.setPosition(this.planetX, this.planetY - this.planetRadius - 16);
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.animTime += dt;
      this.callbacks?.onTick(dt);
      const state = this.callbacks?.getState();
      if (!state) return;
      if (state.star.id !== this.currentStarId) {
        this.currentStarId = state.star.id;
        this.positionCelestialSprites(this.currentStarId);
      }
      const { star, dials, snapshot, loggedPoints } = state;
      const snowAlpha = import_phaser.default.Math.Clamp((snapshot.iceFraction - 0.14) / 0.82, 0, 1);
      const venusAlpha = import_phaser.default.Math.Clamp((snapshot.vaporFraction - 0.18) / 0.78, 0, 1);
      this.planetSnow.setAlpha(snowAlpha);
      this.planetVenus.setAlpha(venusAlpha);
      const starPulse = 1 + Math.sin(this.animTime * 2.2) * 0.025;
      const sm = STAR_META[star.spriteKey] ?? STAR_META.star_yellow;
      const baseStarScale = this.starRadius * 2 / sm.bodySize;
      this.starSprite.setScale(baseStarScale * starPulse);
      const icePct = Math.round(snapshot.iceFraction * 100);
      const steamPct = Math.round(snapshot.vaporFraction * 100);
      this.txtPlanetTag.setText(`Ice ${icePct}%  \u2022  Steam ${steamPct}%  \u2022  Albedo ${Math.round(snapshot.effectiveAlbedo * 100)}%`);
      this.updateParticles(dt, snapshot);
      this.gfxBack.clear();
      this.gfxFront.clear();
      this.drawEnergyBeams(star, snapshot);
      this.drawPlanetAura(snapshot);
      this.drawParticles();
      this.drawBalanceFulcrum(snapshot);
      this.drawFeedbackGraph(star, dials, snapshot, loggedPoints);
    }
    updateParticles(dt, snap) {
      if (this.particles.length < 36) {
        if (snap.iceFraction > 0.35 && Math.random() < dt * 10 * snap.iceFraction) {
          const ang = Math.random() * Math.PI * 2;
          const r = this.planetRadius * (0.85 + Math.random() * 0.25);
          this.particles.push({
            x: this.planetX + Math.cos(ang) * r,
            y: this.planetY + Math.sin(ang) * r,
            vx: Math.cos(ang) * 14,
            vy: Math.sin(ang) * 14 - 4,
            life: 0,
            maxLife: 1.4 + Math.random() * 0.8,
            size: 2.5 + Math.random() * 2.5,
            kind: "ice"
          });
        }
        if (snap.vaporFraction > 0.3 && Math.random() < dt * 12 * snap.vaporFraction) {
          const ang = -Math.PI * 0.85 + Math.random() * Math.PI * 0.7;
          const r = this.planetRadius * 0.92;
          this.particles.push({
            x: this.planetX + Math.cos(ang) * r,
            y: this.planetY + Math.sin(ang) * r,
            vx: Math.cos(ang) * 18 + (Math.random() - 0.5) * 10,
            vy: Math.sin(ang) * 18 - 10,
            life: 0,
            maxLife: 1.2 + Math.random() * 0.8,
            size: 4 + Math.random() * 5,
            kind: "steam"
          });
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
        }
      }
    }
    drawParticles() {
      for (const p of this.particles) {
        const alpha = Math.sin(p.life / p.maxLife * Math.PI);
        if (p.kind === "ice") {
          this.gfxFront.fillStyle(10483455, alpha * 0.8);
          this.gfxFront.fillCircle(p.x, p.y, p.size);
        } else {
          this.gfxFront.fillStyle(16753755, alpha * 0.48);
          this.gfxFront.fillCircle(p.x, p.y, p.size * (1 + p.life * 0.5));
        }
      }
    }
    drawEnergyBeams(star, snap) {
      const g = this.gfxBack;
      const rayCount = 5;
      const dx = this.planetX - this.starX;
      const dy = this.planetY - this.starY;
      const dist = Math.hypot(dx, dy);
      const nx = dx / Math.max(1, dist);
      const ny = dy / Math.max(1, dist);
      const px = -ny;
      const py = nx;
      const solarStrength = import_phaser.default.Math.Clamp(snap.incomingSolarWm2 / 420, 0.35, 1.2);
      const startDist = this.starRadius * 0.9;
      const endDist = dist - this.planetRadius * 0.96;
      for (let i = 0; i < rayCount; i++) {
        const offsetFrac = (i / (rayCount - 1) - 0.5) * 1.25;
        const off = offsetFrac * this.planetRadius * 0.7;
        const sx = this.starX + nx * startDist + px * off * 0.45;
        const sy = this.starY + ny * startDist + py * off * 0.45;
        const ex = this.starX + nx * endDist + px * off;
        const ey = this.starY + ny * endDist + py * off;
        g.lineStyle(2 + solarStrength * 2.5, star.colorInt, 0.24 * solarStrength);
        g.beginPath();
        g.moveTo(sx, sy);
        g.lineTo(ex, ey);
        g.strokePath();
        const phase = (this.animTime * 0.85 + i * 0.21) % 1;
        const bx = import_phaser.default.Math.Linear(sx, ex, phase);
        const by = import_phaser.default.Math.Linear(sy, ey, phase);
        g.fillStyle(16777215, 0.72 * solarStrength);
        g.fillCircle(bx, by, 2.5 + solarStrength * 1.5);
      }
      const albedoPower = import_phaser.default.Math.Clamp(snap.effectiveAlbedo, 0.1, 0.9);
      const bounceCount = 3;
      for (let i = 0; i < bounceCount; i++) {
        const spread = (i - 1) * 0.52;
        const hitX = this.planetX - nx * this.planetRadius * 0.95 + px * spread * this.planetRadius * 0.55;
        const hitY = this.planetY - ny * this.planetRadius * 0.95 + py * spread * this.planetRadius * 0.55;
        const bounceAngle = Math.atan2(-ny, -nx) + (spread >= 0 ? 0.85 : -0.85) + spread * 0.35;
        const len = 34 + albedoPower * 68;
        const bx = hitX + Math.cos(bounceAngle) * len;
        const by = hitY + Math.sin(bounceAngle) * len;
        this.gfxFront.lineStyle(1.8 + albedoPower * 2.6, 8319743, 0.25 + albedoPower * 0.6);
        this.gfxFront.beginPath();
        this.gfxFront.moveTo(hitX, hitY);
        this.gfxFront.lineTo(bx, by);
        this.gfxFront.strokePath();
        const t = (this.animTime * 1.1 + i * 0.33) % 1;
        this.gfxFront.fillStyle(13040639, 0.85 * albedoPower);
        this.gfxFront.fillCircle(
          import_phaser.default.Math.Linear(hitX, bx, t),
          import_phaser.default.Math.Linear(hitY, by, t),
          2.5
        );
      }
      const irEscaping = import_phaser.default.Math.Clamp(snap.outgoingIrWm2 / 300, 0.2, 1.1);
      const trapRatio = import_phaser.default.Math.Clamp(snap.vaporFraction, 0.05, 1);
      for (let i = 0; i < 4; i++) {
        const ang = -0.75 + i * 0.5;
        const sx = this.planetX + Math.cos(ang) * (this.planetRadius * 1.04);
        const sy = this.planetY + Math.sin(ang) * (this.planetRadius * 1.04);
        const len = 32 + irEscaping * 46 * (1 - trapRatio * 0.45);
        const ex = this.planetX + Math.cos(ang) * (this.planetRadius * 1.04 + len);
        const ey = this.planetY + Math.sin(ang) * (this.planetRadius * 1.04 + len);
        const irColor = trapRatio > 0.55 ? 16736839 : 16757611;
        this.gfxFront.lineStyle(2, irColor, 0.45 + irEscaping * 0.35);
        this.gfxFront.beginPath();
        this.gfxFront.moveTo(sx, sy);
        this.gfxFront.lineTo(ex, ey);
        this.gfxFront.strokePath();
        if (trapRatio > 0.32) {
          this.gfxFront.lineStyle(1.8, 16731998, trapRatio * 0.65);
          this.gfxFront.strokeCircle(ex, ey, 4 + trapRatio * 4);
        }
      }
    }
    drawPlanetAura(snap) {
      const g = this.gfxBack;
      let haloColor = 4450715;
      let haloAlpha = 0.22;
      if (snap.regime === "snowball" || snap.regime === "freezing_cliff") {
        haloColor = 6219775;
        haloAlpha = 0.32;
      } else if (snap.regime === "venus" || snap.regime === "boiling_cliff") {
        haloColor = 16739143;
        haloAlpha = 0.36;
      }
      const pulse = 1 + Math.sin(this.animTime * 3) * 0.03;
      g.fillStyle(haloColor, haloAlpha * 0.5);
      g.fillCircle(this.planetX, this.planetY, this.planetRadius * 1.24 * pulse);
      g.lineStyle(2, haloColor, haloAlpha * 1.4);
      g.strokeCircle(this.planetX, this.planetY, this.planetRadius * 1.12 * pulse);
      if (snap.habitableStreakSec > 0.2) {
        const frac = Math.min(1, snap.habitableStreakSec / 8);
        this.gfxFront.lineStyle(4, 4450715, 0.9);
        this.gfxFront.beginPath();
        this.gfxFront.arc(
          this.planetX,
          this.planetY,
          this.planetRadius * 1.17,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * frac,
          false
        );
        this.gfxFront.strokePath();
      }
    }
    drawBalanceFulcrum(snap) {
      const g = this.gfxFront;
      const cx = this.fulcrumX;
      const cy = this.fulcrumY;
      const halfW = this.fulcrumWidth * 0.5;
      const targetAngle = import_phaser.default.Math.Clamp(snap.netFluxWm2 / 110 * 0.24, -0.24, 0.24);
      this.beamAngle += (targetAngle - this.beamAngle) * 0.12;
      const balanced = Math.abs(snap.netFluxWm2) < 9 && snap.regime === "habitable";
      const beamColor = balanced ? 4450715 : snap.netFluxWm2 < 0 ? 6219775 : 16743239;
      g.fillStyle(1452362, 0.95);
      g.lineStyle(2, beamColor, 0.9);
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx - 18, cy + 20);
      g.lineTo(cx + 18, cy + 20);
      g.closePath();
      g.fillPath();
      g.strokePath();
      const lx = cx - Math.cos(this.beamAngle) * halfW;
      const ly = cy - Math.sin(this.beamAngle) * halfW;
      const rx = cx + Math.cos(this.beamAngle) * halfW;
      const ry = cy + Math.sin(this.beamAngle) * halfW;
      g.lineStyle(5, beamColor, 0.95);
      g.beginPath();
      g.moveTo(lx, ly);
      g.lineTo(rx, ry);
      g.strokePath();
      g.fillStyle(16777215, 1);
      g.fillCircle(cx, cy, 5);
      g.fillStyle(726832, 0.9);
      g.lineStyle(2, 16765286, 0.85);
      g.fillRoundedRect(lx - 46, ly - 32, 92, 30, 8);
      g.strokeRoundedRect(lx - 46, ly - 32, 92, 30, 8);
      g.fillStyle(726832, 0.9);
      g.lineStyle(2, 6219775, 0.85);
      g.fillRoundedRect(rx - 46, ry - 32, 92, 30, 8);
      g.strokeRoundedRect(rx - 46, ry - 32, 92, 30, 8);
      this.txtPanLeft.setText(`IN ${Math.round(snap.absorbedSolarWm2)} W/m\xB2`).setPosition(lx, ly - 17);
      this.txtPanRight.setText(`OUT ${Math.round(snap.outgoingIrWm2)} W/m\xB2`).setPosition(rx, ry - 17);
    }
    drawFeedbackGraph(star, dials, snap, loggedPoints) {
      const g = this.gfxFront;
      const { x, y, w, h } = this.graphRect;
      g.fillStyle(528934, 0.84);
      g.lineStyle(1.5, 5211332, 0.5);
      g.fillRoundedRect(x, y, w, h, 14);
      g.strokeRoundedRect(x, y, w, h, 14);
      const padL = 14;
      const padR = 14;
      const padT = 30;
      const padB = 26;
      const px = x + padL;
      const py = y + padT;
      const pw = w - padL - padR;
      const ph = h - padT - padB;
      const mapX = (tempC) => px + import_phaser.default.Math.Clamp((tempC + 70) / 210, 0, 1) * pw;
      const mapY = (flux) => py + ph * 0.5 - import_phaser.default.Math.Clamp(flux / 160, -1, 1) * (ph * 0.45);
      const xFreeze = mapX(0);
      const xBoil = mapX(42);
      g.fillStyle(6219775, 0.11);
      g.fillRect(px, py, xFreeze - px, ph);
      g.fillStyle(4450715, 0.13);
      g.fillRect(xFreeze, py, xBoil - xFreeze, ph);
      g.fillStyle(16739143, 0.12);
      g.fillRect(xBoil, py, px + pw - xBoil, ph);
      const zeroY = mapY(0);
      g.lineStyle(1.5, 16777215, 0.35);
      g.beginPath();
      g.moveTo(px, zeroY);
      g.lineTo(px + pw, zeroY);
      g.strokePath();
      const curve = sampleFeedbackCurve(dials, star, 44);
      for (let i = 1; i < curve.length; i++) {
        const a = curve[i - 1];
        const b = curve[i];
        const segColor = b.tempC < 0 ? 6219775 : b.tempC <= 42 ? 4450715 : 16743239;
        g.lineStyle(3, segColor, 0.95);
        g.beginPath();
        g.moveTo(mapX(a.tempC), mapY(a.netFluxWm2));
        g.lineTo(mapX(b.tempC), mapY(b.netFluxWm2));
        g.strokePath();
      }
      for (const pt of loggedPoints) {
        if (pt.starId !== star.id) continue;
        const lx = mapX(pt.tempC);
        const ly = zeroY;
        g.fillStyle(16765286, 0.95);
        g.fillRect(lx - 3.5, ly - 3.5, 7, 7);
      }
      const dotX = mapX(snap.tempC);
      const dotY = mapY(snap.netFluxWm2);
      const dotColor = snap.regime === "snowball" || snap.regime === "freezing_cliff" ? 6219775 : snap.regime === "habitable" ? 4450715 : 16734815;
      g.fillStyle(dotColor, 0.32);
      g.fillCircle(dotX, dotY, 10 + Math.sin(this.animTime * 5) * 2.5);
      g.fillStyle(16777215, 1);
      g.lineStyle(2.5, dotColor, 1);
      g.fillCircle(dotX, dotY, 5.5);
      g.strokeCircle(dotX, dotY, 5.5);
    }
  };

  // src/ui/labUi.ts
  var TUTORIAL_STEPS = [
    {
      title: "1. Watch the Balance Scale",
      body: "Your planet stays livable when incoming sunlight (left pan) balances outgoing heat (right pan). Keep Global Temp in the green Habitable Ridge (0\xB0C to 42\xB0C).",
      actionHint: "Look at the glowing green dot on the Feedback Curve."
    },
    {
      title: "2. Test the Tipping Cliffs",
      body: "Try lowering Stellar Insolation below 85% to watch bright ice reflect sunlight into Snowball Earth \u2014 or raise it above 118% to watch steam boil into Runaway Venus!",
      actionHint: "Drag the Stellar Insolation slider to experiment."
    },
    {
      title: "3. Instant Reset & Experiment",
      body: 'Climate physicists run hundreds of trials! Hit "Instant Reset" anytime to jump back to the habitable ridge and test how Ice-Albedo or Water-Vapor shifts the cliffs.',
      actionHint: "Click Instant Reset or adjust another dial."
    },
    {
      title: "4. Log Data & Unlock Stars",
      body: 'Click "Log Data" near the freezing or boiling cliffs to pin tipping points on your chart, earn Scientific Data Badges, and unlock Red Dwarf & Blue-White stars!',
      actionHint: "You are ready to map the habitable zone!"
    }
  ];
  var LabUi = class {
    handlers;
    uiLayer = document.getElementById("ui-layer");
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start-lab");
    hudTemp = document.getElementById("hud-temp");
    hudFlux = document.getElementById("hud-flux");
    hudRegime = document.getElementById("hud-regime");
    starSwitcher = document.getElementById("star-switcher");
    badgeCount = document.getElementById("badge-count");
    btnBadges = document.getElementById("btn-badges");
    btnGlossary = document.getElementById("btn-glossary");
    btnTutorial = document.getElementById("btn-tutorial");
    btnMute = document.getElementById("btn-mute");
    btnLog = document.getElementById("btn-log-point");
    btnReset = document.getElementById("btn-reset");
    sliderInsolation = document.getElementById("slider-insolation");
    sliderAlbedo = document.getElementById("slider-albedo");
    sliderVapor = document.getElementById("slider-vapor");
    valInsolation = document.getElementById("val-insolation");
    valAlbedo = document.getElementById("val-albedo");
    valVapor = document.getElementById("val-vapor");
    feedbackBanner = document.getElementById("feedback-banner");
    feedbackText = document.getElementById("feedback-text");
    tutorialCard = document.getElementById("tutorial-card");
    tutStepLabel = document.getElementById("tut-step-label");
    tutTitle = document.getElementById("tut-title");
    tutBody = document.getElementById("tut-body");
    tutStatus = document.getElementById("tut-status");
    btnTutNext = document.getElementById("btn-tut-next");
    btnTutSkip = document.getElementById("btn-tut-skip");
    modalBackdrop = document.getElementById("modal-backdrop");
    modalContent = document.getElementById("modal-content");
    toastSlot = document.getElementById("toast-slot");
    tutorialStep = -1;
    modalOpen = false;
    lastSaveRef = null;
    constructor(handlers) {
      this.handlers = handlers;
      this.bindEvents();
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        this.hideTitle();
        this.handlers.onStartLab();
      });
      const emitDial = (changed) => {
        const dials = {
          insolationPct: Number(this.sliderInsolation.value),
          iceAlbedoPct: Number(this.sliderAlbedo.value),
          vaporOpacityPct: Number(this.sliderVapor.value)
        };
        this.syncDialLabels(dials);
        this.handlers.onDialsChange(dials, changed);
      };
      this.sliderInsolation.addEventListener("input", () => emitDial("insolationPct"));
      this.sliderAlbedo.addEventListener("input", () => emitDial("iceAlbedoPct"));
      this.sliderVapor.addEventListener("input", () => emitDial("vaporOpacityPct"));
      this.btnReset.addEventListener("click", () => this.handlers.onReset());
      this.btnLog.addEventListener("click", () => this.handlers.onLogPoint());
      this.btnMute.addEventListener("click", () => {
        const muted = this.handlers.onToggleMute();
        this.setMuteLabel(muted);
      });
      this.btnBadges.addEventListener("click", () => {
        if (this.lastSaveRef) this.openBadgesModal(this.lastSaveRef);
      });
      this.btnGlossary.addEventListener("click", () => {
        if (this.lastSaveRef) this.openLabNotesModal(this.lastSaveRef);
      });
      this.btnTutorial.addEventListener("click", () => {
        this.startTutorial();
      });
      this.btnTutNext.addEventListener("click", () => {
        if (this.tutorialStep < TUTORIAL_STEPS.length - 1) {
          this.tutorialStep++;
          this.renderTutorialStep();
        } else {
          this.finishTutorial();
        }
      });
      this.btnTutSkip.addEventListener("click", () => {
        this.finishTutorial();
      });
      this.modalBackdrop.addEventListener("click", (e) => {
        if (e.target === this.modalBackdrop) {
          this.closeModal();
        }
      });
    }
    hideTitle() {
      this.titleOverlay.classList.add("hidden");
      this.uiLayer.classList.remove("hidden");
    }
    setMuteLabel(muted) {
      this.btnMute.textContent = muted ? "Audio Off" : "Audio On";
    }
    syncDials(dials) {
      this.sliderInsolation.value = String(Math.round(dials.insolationPct));
      this.sliderAlbedo.value = String(Math.round(dials.iceAlbedoPct));
      this.sliderVapor.value = String(Math.round(dials.vaporOpacityPct));
      this.syncDialLabels(dials);
    }
    syncDialLabels(dials) {
      this.valInsolation.textContent = `${Math.round(dials.insolationPct)}%`;
      this.valAlbedo.textContent = `${Math.round(dials.iceAlbedoPct)}%`;
      this.valVapor.textContent = `${Math.round(dials.vaporOpacityPct)}%`;
    }
    renderStars(activeStarId, save) {
      this.lastSaveRef = save;
      this.badgeCount.textContent = `${save.earnedBadges.length}/${BADGES.length}`;
      this.starSwitcher.innerHTML = "";
      for (const id of STAR_ORDER) {
        const cfg = STARS[id];
        const unlocked = save.earnedBadges.length >= cfg.unlockBadgesRequired;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `star-btn${id === activeStarId ? " active" : ""}${unlocked ? "" : " locked"}`;
        btn.innerHTML = `<span class="star-dot" style="background:${cfg.colorHex};box-shadow:0 0 8px ${cfg.colorHex};"></span><span>${cfg.shortName}${unlocked ? "" : ` (${cfg.unlockBadgesRequired}\u2605)`}</span>`;
        btn.addEventListener("click", () => {
          if (!unlocked) {
            this.showToast(`Earn ${cfg.unlockBadgesRequired} Badges to unlock ${cfg.name}!`);
            return;
          }
          this.handlers.onSelectStar(id);
        });
        this.starSwitcher.appendChild(btn);
      }
    }
    updateTelemetry(snap) {
      const signT = snap.tempC >= 0 ? "+" : "";
      this.hudTemp.textContent = `${signT}${snap.tempC.toFixed(1)}\xB0C`;
      const signF = snap.netFluxWm2 >= 0 ? "+" : "";
      this.hudFlux.textContent = `${signF}${snap.netFluxWm2.toFixed(1)} W/m\xB2`;
      this.hudRegime.className = "regime-badge";
      if (snap.regime === "snowball") {
        this.hudRegime.classList.add("regime-ice");
        this.hudRegime.textContent = "Snowball Earth";
      } else if (snap.regime === "freezing_cliff") {
        this.hudRegime.classList.add("regime-ice");
        this.hudRegime.textContent = "Freezing Cliff";
      } else if (snap.regime === "habitable") {
        this.hudRegime.classList.add("regime-hab");
        this.hudRegime.textContent = "Habitable Ridge";
      } else if (snap.regime === "boiling_cliff") {
        this.hudRegime.classList.add("regime-warm");
        this.hudRegime.textContent = "Boiling Cliff";
      } else {
        this.hudRegime.classList.add("regime-venus");
        this.hudRegime.textContent = "Runaway Venus";
      }
      if (snap.runawayAlert === "ice") {
        this.feedbackBanner.classList.remove("hidden");
        this.feedbackText.textContent = "ICE-ALBEDO FEEDBACK: Bright ice is reflecting sunlight away, accelerating cooling toward Snowball Earth!";
      } else if (snap.runawayAlert === "steam") {
        this.feedbackBanner.classList.remove("hidden");
        this.feedbackText.textContent = "RUNAWAY STEAM FEEDBACK: Boiling oceans are trapping heat in the sky, spiking temperature toward Venus!";
      } else if (snap.regime === "habitable" && snap.habitableStreakSec >= 1.5 && snap.habitableStreakSec < 8) {
        this.feedbackBanner.classList.remove("hidden");
        const rem = Math.max(0, 8 - snap.habitableStreakSec).toFixed(1);
        this.feedbackText.textContent = `Walking the Stability Ridge! Hold liquid water for ${rem}s more for Ridge Walker data.`;
      } else {
        this.feedbackBanner.classList.add("hidden");
      }
    }
    startTutorial() {
      this.tutorialStep = 0;
      this.tutorialCard.classList.remove("hidden");
      this.renderTutorialStep();
    }
    renderTutorialStep() {
      const step = TUTORIAL_STEPS[this.tutorialStep];
      if (!step) return;
      this.tutStepLabel.textContent = `Lab Guide \u2022 Step ${this.tutorialStep + 1} of ${TUTORIAL_STEPS.length}`;
      this.tutTitle.textContent = step.title;
      this.tutBody.textContent = step.body;
      this.tutStatus.textContent = step.actionHint;
      this.btnTutNext.textContent = this.tutorialStep === TUTORIAL_STEPS.length - 1 ? "Start Exploring" : "Next";
    }
    finishTutorial() {
      this.tutorialStep = -1;
      this.tutorialCard.classList.add("hidden");
      this.handlers.onTutorialComplete();
    }
    openConceptModal(concept) {
      if (this.modalOpen) return;
      this.modalOpen = true;
      this.handlers.onPauseChange(true);
      this.modalContent.innerHTML = `
      <span class="modal-tag">${concept.tag}</span>
      <h2 class="modal-title">${concept.title}</h2>
      <p class="modal-body">${concept.summary}</p>
      <div class="modal-callout">${concept.realWorld}</div>
      <div style="display:flex;justify-content:flex-end;">
        <button id="modal-close-btn" class="btn-primary" type="button" style="padding:10px 22px;font-size:15px;min-height:44px;">Got It!</button>
      </div>
    `;
      this.modalBackdrop.classList.remove("hidden");
      document.getElementById("modal-close-btn")?.addEventListener("click", () => this.closeModal());
    }
    openBadgesModal(save) {
      this.modalOpen = true;
      this.handlers.onPauseChange(true);
      const cards = BADGES.map((b) => {
        const earned = save.earnedBadges.includes(b.id);
        return `
        <div class="badge-card${earned ? " earned" : ""}">
          <h4>${b.icon} ${b.title} ${earned ? "\u2713" : ""}</h4>
          <p>${b.description}</p>
        </div>
      `;
      }).join("");
      this.modalContent.innerHTML = `
      <span class="modal-tag">Scientific Progress \u2022 ${save.earnedBadges.length}/${BADGES.length} Badges</span>
      <h2 class="modal-title">Scientific Data Badges</h2>
      <p class="modal-body">Earn <strong>2 Badges</strong> to unlock the Red Dwarf star and <strong>4 Badges</strong> to unlock the Blue-White Star.</p>
      <div class="badge-grid">${cards}</div>
      <div style="display:flex;justify-content:flex-end;">
        <button id="modal-close-btn" class="btn-primary" type="button" style="padding:10px 22px;font-size:15px;min-height:44px;">Back to Lab</button>
      </div>
    `;
      this.modalBackdrop.classList.remove("hidden");
      document.getElementById("modal-close-btn")?.addEventListener("click", () => this.closeModal());
    }
    openLabNotesModal(save) {
      this.modalOpen = true;
      this.handlers.onPauseChange(true);
      const logRows = save.loggedPoints.length === 0 ? '<p style="color:#9db4d4;font-size:13px;">No tipping-point measurements logged yet. Click <strong>Log Data</strong> during an experiment!</p>' : save.loggedPoints.slice().reverse().slice(0, 8).map(
        (pt) => `
          <div class="log-row">
            <span><strong>${STARS[pt.starId].shortName}</strong> \u2022 ${pt.label}</span>
            <span style="font-family:SpaceMono,monospace;color:#7ef2ff;">${pt.tempC >= 0 ? "+" : ""}${pt.tempC.toFixed(1)}\xB0C | Sun ${pt.insolationPct}%</span>
          </div>`
      ).join("");
      const conceptCards = Object.values(CONCEPTS).map(
        (c) => `
        <div class="badge-card${save.seenConcepts.includes(c.id) ? " earned" : ""}">
          <h4>${c.title}</h4>
          <p>${c.summary}</p>
        </div>`
      ).join("");
      this.modalContent.innerHTML = `
      <span class="modal-tag">Climate Physicist Notebook</span>
      <h2 class="modal-title">Logged Data & Glossary</h2>
      <div class="log-list">${logRows}</div>
      <div class="badge-grid">${conceptCards}</div>
      <div style="display:flex;justify-content:flex-end;">
        <button id="modal-close-btn" class="btn-primary" type="button" style="padding:10px 22px;font-size:15px;min-height:44px;">Close Notes</button>
      </div>
    `;
      this.modalBackdrop.classList.remove("hidden");
      document.getElementById("modal-close-btn")?.addEventListener("click", () => this.closeModal());
    }
    closeModal() {
      this.modalOpen = false;
      this.modalBackdrop.classList.add("hidden");
      this.handlers.onPauseChange(false);
    }
    isModalOpen() {
      return this.modalOpen;
    }
    showToast(message) {
      const el = document.createElement("div");
      el.className = "toast-pill";
      el.textContent = message;
      this.toastSlot.appendChild(el);
      setTimeout(() => {
        el.remove();
      }, 3400);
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

  // src/audio/labAudio.ts
  var LabAudio = class {
    manager;
    droneOsc1 = null;
    droneOsc2 = null;
    droneGain = null;
    droneFilter = null;
    started = false;
    bgmLoaded = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.55,
        muteStorageKey: "planetary_tipping_lab_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async preload() {
      const res = await this.manager.load({
        ambient_lab: "assets/audio/ambient_lab.mp3"
      });
      this.bgmLoaded = res.loaded.includes("ambient_lab");
    }
    unlockAndStart() {
      this.manager.unlock();
      if (this.bgmLoaded && !this.started) {
        this.manager.playBgm("ambient_lab", { loop: true, volume: 0.36, fadeMs: 700 });
      }
      this.ensureDrone();
      this.started = true;
    }
    toggleMute() {
      const muted = this.manager.toggleMute();
      return muted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
    ensureDrone() {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.droneOsc1) return;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 600;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      const osc1 = ctx.createOscillator();
      osc1.type = "sine";
      osc1.frequency.value = 220;
      const osc2 = ctx.createOscillator();
      osc2.type = "triangle";
      osc2.frequency.value = 330;
      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      osc1.start();
      osc2.start();
      this.droneOsc1 = osc1;
      this.droneOsc2 = osc2;
      this.droneFilter = filter;
      this.droneGain = gain;
    }
    /**
     * Shifts pitch higher/tenser as temperature plunges toward Snowball Earth or spikes
     * toward Runaway Venus; settles to a warm calm harmonic fifth in the habitable ridge.
     */
    updateClimateTone(snap, active) {
      const ctx = this.manager.context;
      if (!ctx || !this.droneOsc1 || !this.droneOsc2 || !this.droneGain || !this.droneFilter) return;
      const now = ctx.currentTime;
      if (!active || this.manager.isMuted()) {
        this.droneGain.gain.setTargetAtTime(0, now, 0.15);
        return;
      }
      const coldStress = Math.max(0, (5 - snap.tempC) / 80);
      const hotStress = Math.max(0, (snap.tempC - 35) / 110);
      const stress = Math.min(1, Math.max(coldStress, hotStress));
      let baseHz = 196;
      let ratio = 1.5;
      let cutoff = 520;
      let vol = 0.032;
      if (coldStress > 0.05) {
        baseHz = 220 + coldStress * 420;
        ratio = 1.498 + coldStress * 0.18;
        cutoff = 900 + coldStress * 1900;
        vol = 0.035 + coldStress * 0.065;
      } else if (hotStress > 0.05) {
        baseHz = 210 + hotStress * 490;
        ratio = 1.414 + hotStress * 0.12;
        cutoff = 750 + hotStress * 2100;
        vol = 0.038 + hotStress * 0.075;
      } else {
        baseHz = 196 + (snap.tempC - 15) * 0.6;
        vol = 0.028 + stress * 0.02;
      }
      this.droneOsc1.frequency.setTargetAtTime(baseHz, now, 0.12);
      this.droneOsc2.frequency.setTargetAtTime(baseHz * ratio, now, 0.12);
      this.droneFilter.frequency.setTargetAtTime(cutoff, now, 0.12);
      this.droneGain.gain.setTargetAtTime(vol, now, 0.14);
    }
    playClick(pitch = 560) {
      this.playTone(pitch, pitch * 1.12, 0.055, "sine", 0.12);
    }
    playSliderTick(normalized) {
      const hz = 320 + normalized * 380;
      this.playTone(hz, hz * 1.03, 0.03, "triangle", 0.06);
    }
    playReset() {
      this.playTone(460, 260, 0.16, "sine", 0.16);
      setTimeout(() => this.playTone(340, 520, 0.14, "triangle", 0.14), 70);
    }
    playLogData() {
      this.playTone(523.25, 659.25, 0.12, "triangle", 0.18);
      setTimeout(() => this.playTone(659.25, 783.99, 0.16, "sine", 0.18), 85);
    }
    playBadgeUnlock() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        setTimeout(() => this.playTone(n, n * 1.01, 0.22, "triangle", 0.18), idx * 95);
      });
    }
    playTippingAlert(kind) {
      if (kind === "ice") {
        this.playTone(740, 980, 0.24, "sine", 0.15);
      } else {
        this.playTone(420, 680, 0.24, "sawtooth", 0.11);
      }
    }
    playTone(startHz, endHz, durationSec, type, peakGain) {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(startHz, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endHz), now + durationSec);
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + durationSec);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + durationSec + 0.02);
    }
    dispose() {
      try {
        this.droneOsc1?.stop();
        this.droneOsc2?.stop();
      } catch {
      }
      this.droneOsc1 = null;
      this.droneOsc2 = null;
      this.manager.dispose();
    }
  };

  // src/state/labStorage.ts
  var SAVE_KEY = "planetary_tipping_lab_save_v1";
  var DEFAULT_LAB_SAVE = {
    schemaVersion: 1,
    earnedBadges: [],
    seenConcepts: [],
    habitableStars: [],
    loggedPoints: [],
    tutorialCompleted: false,
    activeStarId: "g_star"
  };
  async function loadLabSave() {
    const raw = await loadState(SAVE_KEY, DEFAULT_LAB_SAVE);
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_LAB_SAVE);
    }
    const activeStarId = raw.activeStarId && raw.activeStarId in STARS ? raw.activeStarId : "g_star";
    return {
      schemaVersion: 1,
      earnedBadges: Array.isArray(raw.earnedBadges) ? raw.earnedBadges.filter((x) => typeof x === "string") : [],
      seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts.filter((x) => typeof x === "string") : [],
      habitableStars: Array.isArray(raw.habitableStars) ? raw.habitableStars.filter((x) => typeof x === "string" && x in STARS) : [],
      loggedPoints: Array.isArray(raw.loggedPoints) ? raw.loggedPoints.slice(-30) : [],
      tutorialCompleted: Boolean(raw.tutorialCompleted),
      activeStarId
    };
  }
  async function persistLabSave(save) {
    await saveState(SAVE_KEY, save);
  }
  function attachLabAutoSave(getSnapshot) {
    return registerAutoSave(() => ({ [SAVE_KEY]: getSnapshot() }), { intervalMs: 12e3 });
  }

  // src/main.ts
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const audio = new LabAudio();
    void audio.preload();
    let save = structuredClone(DEFAULT_LAB_SAVE);
    let activeStarId = "g_star";
    let dials = { ...STARS.g_star.defaultDials };
    const sim = new ClimateSimulation(STARS.g_star, dials);
    let screen = "title";
    let paused = false;
    let lastAlert = "none";
    let conceptCooldown = 0;
    const scene = new LabScene();
    const awardBadge = (badgeId) => {
      if (save.earnedBadges.includes(badgeId)) return;
      save.earnedBadges.push(badgeId);
      const def = BADGES.find((b) => b.id === badgeId);
      audio.playBadgeUnlock();
      ui.showToast(`Badge Earned: ${def ? `${def.icon} ${def.title}` : badgeId}`);
      ui.renderStars(activeStarId, save);
      void persistLabSave(save);
    };
    const triggerConcept = (conceptId) => {
      if (screen !== "playing" || ui.isModalOpen() || ui.tutorialStep >= 0 || conceptCooldown > 0) return;
      if (save.seenConcepts.includes(conceptId)) return;
      const entry = CONCEPTS[conceptId];
      if (!entry) return;
      save.seenConcepts.push(conceptId);
      conceptCooldown = 4;
      ui.openConceptModal(entry);
      void persistLabSave(save);
    };
    const checkProgress = () => {
      const snap = sim.lastSnapshot;
      if (snap.habitableStreakSec >= 8) {
        awardBadge("ridge_walker");
        if (!save.habitableStars.includes(activeStarId)) {
          save.habitableStars.push(activeStarId);
          void persistLabSave(save);
        }
        if (save.habitableStars.length >= 3) {
          awardBadge("multi_star");
        }
        triggerConcept("habitable_ridge");
      }
      if (snap.runawayAlert !== lastAlert) {
        if (snap.runawayAlert === "ice" || snap.runawayAlert === "steam") {
          audio.playTippingAlert(snap.runawayAlert);
          triggerConcept("positive_feedback");
        }
        lastAlert = snap.runawayAlert;
      }
      if (snap.tempC <= -35 && snap.iceFraction >= 0.9) {
        awardBadge("snowball_explorer");
        triggerConcept("snowball_tipping");
      }
      if (snap.tempC >= 95 && snap.vaporFraction >= 0.85) {
        awardBadge("venus_explorer");
        triggerConcept("venus_tipping");
      }
    };
    const selectStar = (starId) => {
      if (!(starId in STARS)) return;
      activeStarId = starId;
      save.activeStarId = starId;
      dials = { ...STARS[starId].defaultDials };
      sim.reset(STARS[starId], dials);
      lastAlert = "none";
      ui.syncDials(dials);
      ui.renderStars(activeStarId, save);
      ui.updateTelemetry(sim.lastSnapshot);
      audio.playClick(620);
      ui.showToast(`Loaded ${STARS[starId].name} (${STARS[starId].spectralClass})`);
      void persistLabSave(save);
    };
    const resetPlanet = () => {
      dials = { ...STARS[activeStarId].defaultDials };
      sim.reset(STARS[activeStarId], dials);
      lastAlert = "none";
      ui.syncDials(dials);
      ui.updateTelemetry(sim.lastSnapshot);
      audio.playReset();
      ui.showToast("Planet reset to Habitable Ridge");
    };
    const logPoint = () => {
      const snap = sim.lastSnapshot;
      const labelMap = {
        snowball: "Snowball Freeze",
        freezing_cliff: "Outer Freezing Cliff",
        habitable: "Habitable Ridge",
        boiling_cliff: "Inner Boiling Cliff",
        venus: "Runaway Venus"
      };
      const pt = {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        starId: activeStarId,
        insolationPct: Math.round(dials.insolationPct),
        iceAlbedoPct: Math.round(dials.iceAlbedoPct),
        vaporOpacityPct: Math.round(dials.vaporOpacityPct),
        tempC: Number(snap.tempC.toFixed(1)),
        regime: snap.regime,
        label: labelMap[snap.regime]
      };
      save.loggedPoints.push(pt);
      if (save.loggedPoints.length > 30) save.loggedPoints.shift();
      audio.playLogData();
      ui.showToast(`Logged: ${pt.label} (${pt.tempC >= 0 ? "+" : ""}${pt.tempC}\xB0C)`);
      if (snap.tempC >= -10 && snap.tempC <= 4) {
        awardBadge("outer_cliff");
      }
      if (snap.tempC >= 36 && snap.tempC <= 62) {
        awardBadge("inner_cliff");
      }
      void persistLabSave(save);
    };
    const ui = new LabUi({
      onStartLab: () => {
        screen = "playing";
        paused = false;
        audio.unlockAndStart();
        audio.playClick(580);
        if (!save.tutorialCompleted) {
          ui.startTutorial();
        }
      },
      onDialsChange: (nextDials, changedKey) => {
        audio.unlockAndStart();
        dials = nextDials;
        const norm = changedKey === "insolationPct" ? (dials.insolationPct - 65) / 90 : changedKey === "iceAlbedoPct" ? (dials.iceAlbedoPct - 42) / 43 : (dials.vaporOpacityPct - 25) / 65;
        audio.playSliderTick(norm);
        if (changedKey === "iceAlbedoPct") {
          triggerConcept("albedo");
        } else if (changedKey === "vaporOpacityPct") {
          triggerConcept("greenhouse");
        }
      },
      onReset: () => {
        audio.unlockAndStart();
        resetPlanet();
      },
      onLogPoint: () => {
        audio.unlockAndStart();
        logPoint();
      },
      onSelectStar: (id) => {
        audio.unlockAndStart();
        selectStar(id);
      },
      onToggleMute: () => {
        audio.unlockAndStart();
        return audio.toggleMute();
      },
      onPauseChange: (isPaused) => {
        paused = isPaused;
      },
      onTutorialComplete: () => {
        save.tutorialCompleted = true;
        void persistLabSave(save);
      }
    });
    const stepSimulation = (dtSec) => {
      if (conceptCooldown > 0) conceptCooldown = Math.max(0, conceptCooldown - dtSec);
      if (screen === "playing" && !paused) {
        sim.step(dtSec, STARS[activeStarId], dials);
        ui.updateTelemetry(sim.lastSnapshot);
        audio.updateClimateTone(sim.lastSnapshot, true);
        checkProgress();
      } else {
        audio.updateClimateTone(sim.lastSnapshot, false);
      }
      syncWindowHandle();
    };
    scene.bindCallbacks({
      onReady: () => {
        ui.syncDials(dials);
        ui.renderStars(activeStarId, save);
        ui.updateTelemetry(sim.lastSnapshot);
      },
      onTick: (dtSec) => {
        stepSimulation(dtSec);
      },
      getState: () => ({
        star: STARS[activeStarId],
        dials,
        snapshot: sim.lastSnapshot,
        loggedPoints: save.loggedPoints,
        isPlaying: screen === "playing"
      })
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#060b18",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    loadLabSave().then((loaded) => {
      save = loaded;
      const starCfg = STARS[save.activeStarId];
      if (starCfg && save.earnedBadges.length >= starCfg.unlockBadgesRequired) {
        activeStarId = save.activeStarId;
      } else {
        activeStarId = "g_star";
      }
      dials = { ...STARS[activeStarId].defaultDials };
      sim.reset(STARS[activeStarId], dials);
      ui.syncDials(dials);
      ui.renderStars(activeStarId, save);
      ui.updateTelemetry(sim.lastSnapshot);
      ui.setMuteLabel(audio.isMuted());
      syncWindowHandle();
    });
    attachLabAutoSave(() => save);
    window.addEventListener("keydown", (e) => {
      if (screen !== "playing") {
        if (e.code === "Enter" || e.code === "Space") {
          ui.hideTitle();
          screen = "playing";
          audio.unlockAndStart();
          if (!save.tutorialCompleted) ui.startTutorial();
        }
        return;
      }
      if (e.code === "KeyR") {
        resetPlanet();
      } else if (e.code === "KeyL") {
        logPoint();
      } else if (e.code === "Escape" && ui.isModalOpen()) {
        ui.closeModal();
      }
    });
    const handle = {
      state: {
        screen,
        score: 0,
        lives: 1,
        starId: activeStarId,
        tempC: sim.tempC,
        regime: sim.lastSnapshot.regime,
        badgesEarned: 0,
        loggedCount: 0,
        tutorialStep: ui.tutorialStep,
        paused
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          stepSimulation(dt);
        }
      },
      pause() {
        paused = true;
        syncWindowHandle();
      },
      resume() {
        paused = false;
        syncWindowHandle();
      },
      setDials(partial) {
        dials = { ...dials, ...partial };
        ui.syncDials(dials);
        syncWindowHandle();
      },
      resetPlanet,
      selectStar,
      logPoint
    };
    function syncWindowHandle() {
      handle.state.screen = screen;
      handle.state.score = save.earnedBadges.length * 100 + save.loggedPoints.length * 25;
      handle.state.starId = activeStarId;
      handle.state.tempC = Number(sim.tempC.toFixed(2));
      handle.state.regime = sim.lastSnapshot.regime;
      handle.state.badgesEarned = save.earnedBadges.length;
      handle.state.loggedCount = save.loggedPoints.length;
      handle.state.tutorialStep = ui.tutorialStep;
      handle.state.paused = paused;
    }
    window.game = handle;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLU9sdGVkay9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9kYXRhL3N0YXJzLnRzIiwgIi4uL3NyYy9kYXRhL2NvbmNlcHRzLnRzIiwgIi4uL3NyYy9kYXRhL2JhZGdlcy50cyIsICIuLi9zcmMvc2ltL2NsaW1hdGVNb2RlbC50cyIsICIuLi9zcmMvc2NlbmVzL0xhYlNjZW5lLnRzIiwgIi4uL3NyYy91aS9sYWJVaS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvL2xhYkF1ZGlvLnRzIiwgIi4uL3NyYy9zdGF0ZS9sYWJTdG9yYWdlLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB0eXBlIHsgQ2xpbWF0ZURpYWxzLCBDbGltYXRlUmVnaW1lLCBHYW1lSGFuZGxlLCBMb2dnZWREYXRhUG9pbnQsIFBlcnNpc3RlbnRMYWJTYXZlLCBTdGFySWQgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IFNUQVJTIH0gZnJvbSAnLi9kYXRhL3N0YXJzJztcbmltcG9ydCB7IENPTkNFUFRTIH0gZnJvbSAnLi9kYXRhL2NvbmNlcHRzJztcbmltcG9ydCB7IEJBREdFUyB9IGZyb20gJy4vZGF0YS9iYWRnZXMnO1xuaW1wb3J0IHsgQ2xpbWF0ZVNpbXVsYXRpb24gfSBmcm9tICcuL3NpbS9jbGltYXRlTW9kZWwnO1xuaW1wb3J0IHsgTGFiU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9MYWJTY2VuZSc7XG5pbXBvcnQgeyBMYWJVaSB9IGZyb20gJy4vdWkvbGFiVWknO1xuaW1wb3J0IHsgTGFiQXVkaW8gfSBmcm9tICcuL2F1ZGlvL2xhYkF1ZGlvJztcbmltcG9ydCB7IGF0dGFjaExhYkF1dG9TYXZlLCBERUZBVUxUX0xBQl9TQVZFLCBsb2FkTGFiU2F2ZSwgcGVyc2lzdExhYlNhdmUgfSBmcm9tICcuL3N0YXRlL2xhYlN0b3JhZ2UnO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICB0cnkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9IGNhdGNoIHtcbiAgICAvLyBpZ25vcmVcbiAgfVxuXG4gIGNvbnN0IGF1ZGlvID0gbmV3IExhYkF1ZGlvKCk7XG4gIHZvaWQgYXVkaW8ucHJlbG9hZCgpO1xuXG4gIGxldCBzYXZlOiBQZXJzaXN0ZW50TGFiU2F2ZSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX0xBQl9TQVZFKTtcbiAgbGV0IGFjdGl2ZVN0YXJJZDogU3RhcklkID0gJ2dfc3Rhcic7XG4gIGxldCBkaWFsczogQ2xpbWF0ZURpYWxzID0geyAuLi5TVEFSUy5nX3N0YXIuZGVmYXVsdERpYWxzIH07XG4gIGNvbnN0IHNpbSA9IG5ldyBDbGltYXRlU2ltdWxhdGlvbihTVEFSUy5nX3N0YXIsIGRpYWxzKTtcblxuICBsZXQgc2NyZWVuOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJyA9ICd0aXRsZSc7XG4gIGxldCBwYXVzZWQgPSBmYWxzZTtcbiAgbGV0IGxhc3RBbGVydDogJ25vbmUnIHwgJ2ljZScgfCAnc3RlYW0nID0gJ25vbmUnO1xuICBsZXQgY29uY2VwdENvb2xkb3duID0gMDtcblxuICBjb25zdCBzY2VuZSA9IG5ldyBMYWJTY2VuZSgpO1xuXG4gIGNvbnN0IGF3YXJkQmFkZ2UgPSAoYmFkZ2VJZDogc3RyaW5nKTogdm9pZCA9PiB7XG4gICAgaWYgKHNhdmUuZWFybmVkQmFkZ2VzLmluY2x1ZGVzKGJhZGdlSWQpKSByZXR1cm47XG4gICAgc2F2ZS5lYXJuZWRCYWRnZXMucHVzaChiYWRnZUlkKTtcbiAgICBjb25zdCBkZWYgPSBCQURHRVMuZmluZCgoYikgPT4gYi5pZCA9PT0gYmFkZ2VJZCk7XG4gICAgYXVkaW8ucGxheUJhZGdlVW5sb2NrKCk7XG4gICAgdWkuc2hvd1RvYXN0KGBCYWRnZSBFYXJuZWQ6ICR7ZGVmID8gYCR7ZGVmLmljb259ICR7ZGVmLnRpdGxlfWAgOiBiYWRnZUlkfWApO1xuICAgIHVpLnJlbmRlclN0YXJzKGFjdGl2ZVN0YXJJZCwgc2F2ZSk7XG4gICAgdm9pZCBwZXJzaXN0TGFiU2F2ZShzYXZlKTtcbiAgfTtcblxuICBjb25zdCB0cmlnZ2VyQ29uY2VwdCA9IChjb25jZXB0SWQ6IHN0cmluZyk6IHZvaWQgPT4ge1xuICAgIGlmIChzY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB1aS5pc01vZGFsT3BlbigpIHx8IHVpLnR1dG9yaWFsU3RlcCA+PSAwIHx8IGNvbmNlcHRDb29sZG93biA+IDApIHJldHVybjtcbiAgICBpZiAoc2F2ZS5zZWVuQ29uY2VwdHMuaW5jbHVkZXMoY29uY2VwdElkKSkgcmV0dXJuO1xuICAgIGNvbnN0IGVudHJ5ID0gQ09OQ0VQVFNbY29uY2VwdElkXTtcbiAgICBpZiAoIWVudHJ5KSByZXR1cm47XG4gICAgc2F2ZS5zZWVuQ29uY2VwdHMucHVzaChjb25jZXB0SWQpO1xuICAgIGNvbmNlcHRDb29sZG93biA9IDQuMDtcbiAgICB1aS5vcGVuQ29uY2VwdE1vZGFsKGVudHJ5KTtcbiAgICB2b2lkIHBlcnNpc3RMYWJTYXZlKHNhdmUpO1xuICB9O1xuXG4gIGNvbnN0IGNoZWNrUHJvZ3Jlc3MgPSAoKTogdm9pZCA9PiB7XG4gICAgY29uc3Qgc25hcCA9IHNpbS5sYXN0U25hcHNob3Q7XG5cbiAgICAvLyBIYWJpdGFibGUgc3RyZWFrIGJhZGdlICsgbXVsdGktc3RhciB0cmFja2luZ1xuICAgIGlmIChzbmFwLmhhYml0YWJsZVN0cmVha1NlYyA+PSA4LjApIHtcbiAgICAgIGF3YXJkQmFkZ2UoJ3JpZGdlX3dhbGtlcicpO1xuICAgICAgaWYgKCFzYXZlLmhhYml0YWJsZVN0YXJzLmluY2x1ZGVzKGFjdGl2ZVN0YXJJZCkpIHtcbiAgICAgICAgc2F2ZS5oYWJpdGFibGVTdGFycy5wdXNoKGFjdGl2ZVN0YXJJZCk7XG4gICAgICAgIHZvaWQgcGVyc2lzdExhYlNhdmUoc2F2ZSk7XG4gICAgICB9XG4gICAgICBpZiAoc2F2ZS5oYWJpdGFibGVTdGFycy5sZW5ndGggPj0gMykge1xuICAgICAgICBhd2FyZEJhZGdlKCdtdWx0aV9zdGFyJyk7XG4gICAgICB9XG4gICAgICB0cmlnZ2VyQ29uY2VwdCgnaGFiaXRhYmxlX3JpZGdlJyk7XG4gICAgfVxuXG4gICAgLy8gUnVuYXdheSBhbGVydHMgJiBiYWRnZXNcbiAgICBpZiAoc25hcC5ydW5hd2F5QWxlcnQgIT09IGxhc3RBbGVydCkge1xuICAgICAgaWYgKHNuYXAucnVuYXdheUFsZXJ0ID09PSAnaWNlJyB8fCBzbmFwLnJ1bmF3YXlBbGVydCA9PT0gJ3N0ZWFtJykge1xuICAgICAgICBhdWRpby5wbGF5VGlwcGluZ0FsZXJ0KHNuYXAucnVuYXdheUFsZXJ0KTtcbiAgICAgICAgdHJpZ2dlckNvbmNlcHQoJ3Bvc2l0aXZlX2ZlZWRiYWNrJyk7XG4gICAgICB9XG4gICAgICBsYXN0QWxlcnQgPSBzbmFwLnJ1bmF3YXlBbGVydDtcbiAgICB9XG5cbiAgICBpZiAoc25hcC50ZW1wQyA8PSAtMzUgJiYgc25hcC5pY2VGcmFjdGlvbiA+PSAwLjkpIHtcbiAgICAgIGF3YXJkQmFkZ2UoJ3Nub3diYWxsX2V4cGxvcmVyJyk7XG4gICAgICB0cmlnZ2VyQ29uY2VwdCgnc25vd2JhbGxfdGlwcGluZycpO1xuICAgIH1cblxuICAgIGlmIChzbmFwLnRlbXBDID49IDk1ICYmIHNuYXAudmFwb3JGcmFjdGlvbiA+PSAwLjg1KSB7XG4gICAgICBhd2FyZEJhZGdlKCd2ZW51c19leHBsb3JlcicpO1xuICAgICAgdHJpZ2dlckNvbmNlcHQoJ3ZlbnVzX3RpcHBpbmcnKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3Qgc2VsZWN0U3RhciA9IChzdGFySWQ6IFN0YXJJZCk6IHZvaWQgPT4ge1xuICAgIGlmICghKHN0YXJJZCBpbiBTVEFSUykpIHJldHVybjtcbiAgICBhY3RpdmVTdGFySWQgPSBzdGFySWQ7XG4gICAgc2F2ZS5hY3RpdmVTdGFySWQgPSBzdGFySWQ7XG4gICAgZGlhbHMgPSB7IC4uLlNUQVJTW3N0YXJJZF0uZGVmYXVsdERpYWxzIH07XG4gICAgc2ltLnJlc2V0KFNUQVJTW3N0YXJJZF0sIGRpYWxzKTtcbiAgICBsYXN0QWxlcnQgPSAnbm9uZSc7XG4gICAgdWkuc3luY0RpYWxzKGRpYWxzKTtcbiAgICB1aS5yZW5kZXJTdGFycyhhY3RpdmVTdGFySWQsIHNhdmUpO1xuICAgIHVpLnVwZGF0ZVRlbGVtZXRyeShzaW0ubGFzdFNuYXBzaG90KTtcbiAgICBhdWRpby5wbGF5Q2xpY2soNjIwKTtcbiAgICB1aS5zaG93VG9hc3QoYExvYWRlZCAke1NUQVJTW3N0YXJJZF0ubmFtZX0gKCR7U1RBUlNbc3RhcklkXS5zcGVjdHJhbENsYXNzfSlgKTtcbiAgICB2b2lkIHBlcnNpc3RMYWJTYXZlKHNhdmUpO1xuICB9O1xuXG4gIGNvbnN0IHJlc2V0UGxhbmV0ID0gKCk6IHZvaWQgPT4ge1xuICAgIGRpYWxzID0geyAuLi5TVEFSU1thY3RpdmVTdGFySWRdLmRlZmF1bHREaWFscyB9O1xuICAgIHNpbS5yZXNldChTVEFSU1thY3RpdmVTdGFySWRdLCBkaWFscyk7XG4gICAgbGFzdEFsZXJ0ID0gJ25vbmUnO1xuICAgIHVpLnN5bmNEaWFscyhkaWFscyk7XG4gICAgdWkudXBkYXRlVGVsZW1ldHJ5KHNpbS5sYXN0U25hcHNob3QpO1xuICAgIGF1ZGlvLnBsYXlSZXNldCgpO1xuICAgIHVpLnNob3dUb2FzdCgnUGxhbmV0IHJlc2V0IHRvIEhhYml0YWJsZSBSaWRnZScpO1xuICB9O1xuXG4gIGNvbnN0IGxvZ1BvaW50ID0gKCk6IHZvaWQgPT4ge1xuICAgIGNvbnN0IHNuYXAgPSBzaW0ubGFzdFNuYXBzaG90O1xuICAgIGNvbnN0IGxhYmVsTWFwOiBSZWNvcmQ8Q2xpbWF0ZVJlZ2ltZSwgc3RyaW5nPiA9IHtcbiAgICAgIHNub3diYWxsOiAnU25vd2JhbGwgRnJlZXplJyxcbiAgICAgIGZyZWV6aW5nX2NsaWZmOiAnT3V0ZXIgRnJlZXppbmcgQ2xpZmYnLFxuICAgICAgaGFiaXRhYmxlOiAnSGFiaXRhYmxlIFJpZGdlJyxcbiAgICAgIGJvaWxpbmdfY2xpZmY6ICdJbm5lciBCb2lsaW5nIENsaWZmJyxcbiAgICAgIHZlbnVzOiAnUnVuYXdheSBWZW51cycsXG4gICAgfTtcbiAgICBjb25zdCBwdDogTG9nZ2VkRGF0YVBvaW50ID0ge1xuICAgICAgaWQ6IGAke0RhdGUubm93KCl9XyR7TWF0aC5yYW5kb20oKS50b1N0cmluZygzNikuc2xpY2UoMiwgNil9YCxcbiAgICAgIHN0YXJJZDogYWN0aXZlU3RhcklkLFxuICAgICAgaW5zb2xhdGlvblBjdDogTWF0aC5yb3VuZChkaWFscy5pbnNvbGF0aW9uUGN0KSxcbiAgICAgIGljZUFsYmVkb1BjdDogTWF0aC5yb3VuZChkaWFscy5pY2VBbGJlZG9QY3QpLFxuICAgICAgdmFwb3JPcGFjaXR5UGN0OiBNYXRoLnJvdW5kKGRpYWxzLnZhcG9yT3BhY2l0eVBjdCksXG4gICAgICB0ZW1wQzogTnVtYmVyKHNuYXAudGVtcEMudG9GaXhlZCgxKSksXG4gICAgICByZWdpbWU6IHNuYXAucmVnaW1lLFxuICAgICAgbGFiZWw6IGxhYmVsTWFwW3NuYXAucmVnaW1lXSxcbiAgICB9O1xuICAgIHNhdmUubG9nZ2VkUG9pbnRzLnB1c2gocHQpO1xuICAgIGlmIChzYXZlLmxvZ2dlZFBvaW50cy5sZW5ndGggPiAzMCkgc2F2ZS5sb2dnZWRQb2ludHMuc2hpZnQoKTtcbiAgICBhdWRpby5wbGF5TG9nRGF0YSgpO1xuICAgIHVpLnNob3dUb2FzdChgTG9nZ2VkOiAke3B0LmxhYmVsfSAoJHtwdC50ZW1wQyA+PSAwID8gJysnIDogJyd9JHtwdC50ZW1wQ31cdTAwQjBDKWApO1xuXG4gICAgaWYgKHNuYXAudGVtcEMgPj0gLTEwICYmIHNuYXAudGVtcEMgPD0gNCkge1xuICAgICAgYXdhcmRCYWRnZSgnb3V0ZXJfY2xpZmYnKTtcbiAgICB9XG4gICAgaWYgKHNuYXAudGVtcEMgPj0gMzYgJiYgc25hcC50ZW1wQyA8PSA2Mikge1xuICAgICAgYXdhcmRCYWRnZSgnaW5uZXJfY2xpZmYnKTtcbiAgICB9XG4gICAgdm9pZCBwZXJzaXN0TGFiU2F2ZShzYXZlKTtcbiAgfTtcblxuICBjb25zdCB1aSA9IG5ldyBMYWJVaSh7XG4gICAgb25TdGFydExhYjogKCkgPT4ge1xuICAgICAgc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgcGF1c2VkID0gZmFsc2U7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgYXVkaW8ucGxheUNsaWNrKDU4MCk7XG4gICAgICBpZiAoIXNhdmUudHV0b3JpYWxDb21wbGV0ZWQpIHtcbiAgICAgICAgdWkuc3RhcnRUdXRvcmlhbCgpO1xuICAgICAgfVxuICAgIH0sXG4gICAgb25EaWFsc0NoYW5nZTogKG5leHREaWFscywgY2hhbmdlZEtleSkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIGRpYWxzID0gbmV4dERpYWxzO1xuICAgICAgY29uc3Qgbm9ybSA9XG4gICAgICAgIGNoYW5nZWRLZXkgPT09ICdpbnNvbGF0aW9uUGN0J1xuICAgICAgICAgID8gKGRpYWxzLmluc29sYXRpb25QY3QgLSA2NSkgLyA5MFxuICAgICAgICAgIDogY2hhbmdlZEtleSA9PT0gJ2ljZUFsYmVkb1BjdCdcbiAgICAgICAgICA/IChkaWFscy5pY2VBbGJlZG9QY3QgLSA0MikgLyA0M1xuICAgICAgICAgIDogKGRpYWxzLnZhcG9yT3BhY2l0eVBjdCAtIDI1KSAvIDY1O1xuICAgICAgYXVkaW8ucGxheVNsaWRlclRpY2sobm9ybSk7XG5cbiAgICAgIGlmIChjaGFuZ2VkS2V5ID09PSAnaWNlQWxiZWRvUGN0Jykge1xuICAgICAgICB0cmlnZ2VyQ29uY2VwdCgnYWxiZWRvJyk7XG4gICAgICB9IGVsc2UgaWYgKGNoYW5nZWRLZXkgPT09ICd2YXBvck9wYWNpdHlQY3QnKSB7XG4gICAgICAgIHRyaWdnZXJDb25jZXB0KCdncmVlbmhvdXNlJyk7XG4gICAgICB9XG4gICAgfSxcbiAgICBvblJlc2V0OiAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgcmVzZXRQbGFuZXQoKTtcbiAgICB9LFxuICAgIG9uTG9nUG9pbnQ6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICBsb2dQb2ludCgpO1xuICAgIH0sXG4gICAgb25TZWxlY3RTdGFyOiAoaWQpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICBzZWxlY3RTdGFyKGlkKTtcbiAgICB9LFxuICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIHJldHVybiBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgfSxcbiAgICBvblBhdXNlQ2hhbmdlOiAoaXNQYXVzZWQpID0+IHtcbiAgICAgIHBhdXNlZCA9IGlzUGF1c2VkO1xuICAgIH0sXG4gICAgb25UdXRvcmlhbENvbXBsZXRlOiAoKSA9PiB7XG4gICAgICBzYXZlLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICAgIHZvaWQgcGVyc2lzdExhYlNhdmUoc2F2ZSk7XG4gICAgfSxcbiAgfSk7XG5cbiAgY29uc3Qgc3RlcFNpbXVsYXRpb24gPSAoZHRTZWM6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIGlmIChjb25jZXB0Q29vbGRvd24gPiAwKSBjb25jZXB0Q29vbGRvd24gPSBNYXRoLm1heCgwLCBjb25jZXB0Q29vbGRvd24gLSBkdFNlYyk7XG4gICAgaWYgKHNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICFwYXVzZWQpIHtcbiAgICAgIHNpbS5zdGVwKGR0U2VjLCBTVEFSU1thY3RpdmVTdGFySWRdLCBkaWFscyk7XG4gICAgICB1aS51cGRhdGVUZWxlbWV0cnkoc2ltLmxhc3RTbmFwc2hvdCk7XG4gICAgICBhdWRpby51cGRhdGVDbGltYXRlVG9uZShzaW0ubGFzdFNuYXBzaG90LCB0cnVlKTtcbiAgICAgIGNoZWNrUHJvZ3Jlc3MoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgYXVkaW8udXBkYXRlQ2xpbWF0ZVRvbmUoc2ltLmxhc3RTbmFwc2hvdCwgZmFsc2UpO1xuICAgIH1cbiAgICBzeW5jV2luZG93SGFuZGxlKCk7XG4gIH07XG5cbiAgc2NlbmUuYmluZENhbGxiYWNrcyh7XG4gICAgb25SZWFkeTogKCkgPT4ge1xuICAgICAgdWkuc3luY0RpYWxzKGRpYWxzKTtcbiAgICAgIHVpLnJlbmRlclN0YXJzKGFjdGl2ZVN0YXJJZCwgc2F2ZSk7XG4gICAgICB1aS51cGRhdGVUZWxlbWV0cnkoc2ltLmxhc3RTbmFwc2hvdCk7XG4gICAgfSxcbiAgICBvblRpY2s6IChkdFNlYykgPT4ge1xuICAgICAgc3RlcFNpbXVsYXRpb24oZHRTZWMpO1xuICAgIH0sXG4gICAgZ2V0U3RhdGU6ICgpID0+ICh7XG4gICAgICBzdGFyOiBTVEFSU1thY3RpdmVTdGFySWRdLFxuICAgICAgZGlhbHMsXG4gICAgICBzbmFwc2hvdDogc2ltLmxhc3RTbmFwc2hvdCxcbiAgICAgIGxvZ2dlZFBvaW50czogc2F2ZS5sb2dnZWRQb2ludHMsXG4gICAgICBpc1BsYXlpbmc6IHNjcmVlbiA9PT0gJ3BsYXlpbmcnLFxuICAgIH0pLFxuICB9KTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDYwYjE4JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgLy8gTG9hZCBwZXJzaXN0ZWQgcGxheWVyIHByb2dyZXNzIGFzeW5jaHJvbm91c2x5XG4gIGxvYWRMYWJTYXZlKCkudGhlbigobG9hZGVkKSA9PiB7XG4gICAgc2F2ZSA9IGxvYWRlZDtcbiAgICBjb25zdCBzdGFyQ2ZnID0gU1RBUlNbc2F2ZS5hY3RpdmVTdGFySWRdO1xuICAgIGlmIChzdGFyQ2ZnICYmIHNhdmUuZWFybmVkQmFkZ2VzLmxlbmd0aCA+PSBzdGFyQ2ZnLnVubG9ja0JhZGdlc1JlcXVpcmVkKSB7XG4gICAgICBhY3RpdmVTdGFySWQgPSBzYXZlLmFjdGl2ZVN0YXJJZDtcbiAgICB9IGVsc2Uge1xuICAgICAgYWN0aXZlU3RhcklkID0gJ2dfc3Rhcic7XG4gICAgfVxuICAgIGRpYWxzID0geyAuLi5TVEFSU1thY3RpdmVTdGFySWRdLmRlZmF1bHREaWFscyB9O1xuICAgIHNpbS5yZXNldChTVEFSU1thY3RpdmVTdGFySWRdLCBkaWFscyk7XG4gICAgdWkuc3luY0RpYWxzKGRpYWxzKTtcbiAgICB1aS5yZW5kZXJTdGFycyhhY3RpdmVTdGFySWQsIHNhdmUpO1xuICAgIHVpLnVwZGF0ZVRlbGVtZXRyeShzaW0ubGFzdFNuYXBzaG90KTtcbiAgICB1aS5zZXRNdXRlTGFiZWwoYXVkaW8uaXNNdXRlZCgpKTtcbiAgICBzeW5jV2luZG93SGFuZGxlKCk7XG4gIH0pO1xuXG4gIGF0dGFjaExhYkF1dG9TYXZlKCgpID0+IHNhdmUpO1xuXG4gIC8vIEtleWJvYXJkIHNob3J0Y3V0cyBmb3IgcXVpY2sgbGFiIGV4cGVyaW1lbnRhdGlvblxuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgaWYgKHNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICBpZiAoZS5jb2RlID09PSAnRW50ZXInIHx8IGUuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICB1aS5oaWRlVGl0bGUoKTtcbiAgICAgICAgc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgICBhdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgICBpZiAoIXNhdmUudHV0b3JpYWxDb21wbGV0ZWQpIHVpLnN0YXJ0VHV0b3JpYWwoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKGUuY29kZSA9PT0gJ0tleVInKSB7XG4gICAgICByZXNldFBsYW5ldCgpO1xuICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnS2V5TCcpIHtcbiAgICAgIGxvZ1BvaW50KCk7XG4gICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdFc2NhcGUnICYmIHVpLmlzTW9kYWxPcGVuKCkpIHtcbiAgICAgIHVpLmNsb3NlTW9kYWwoKTtcbiAgICB9XG4gIH0pO1xuXG4gIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBzdGF0ZToge1xuICAgICAgc2NyZWVuLFxuICAgICAgc2NvcmU6IDAsXG4gICAgICBsaXZlczogMSxcbiAgICAgIHN0YXJJZDogYWN0aXZlU3RhcklkLFxuICAgICAgdGVtcEM6IHNpbS50ZW1wQyxcbiAgICAgIHJlZ2ltZTogc2ltLmxhc3RTbmFwc2hvdC5yZWdpbWUsXG4gICAgICBiYWRnZXNFYXJuZWQ6IDAsXG4gICAgICBsb2dnZWRDb3VudDogMCxcbiAgICAgIHR1dG9yaWFsU3RlcDogdWkudHV0b3JpYWxTdGVwLFxuICAgICAgcGF1c2VkLFxuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMDUpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgcGF1c2VkID0gdHJ1ZTtcbiAgICAgIHN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpOiB2b2lkIHtcbiAgICAgIHBhdXNlZCA9IGZhbHNlO1xuICAgICAgc3luY1dpbmRvd0hhbmRsZSgpO1xuICAgIH0sXG4gICAgc2V0RGlhbHMocGFydGlhbDogUGFydGlhbDxDbGltYXRlRGlhbHM+KTogdm9pZCB7XG4gICAgICBkaWFscyA9IHsgLi4uZGlhbHMsIC4uLnBhcnRpYWwgfTtcbiAgICAgIHVpLnN5bmNEaWFscyhkaWFscyk7XG4gICAgICBzeW5jV2luZG93SGFuZGxlKCk7XG4gICAgfSxcbiAgICByZXNldFBsYW5ldCxcbiAgICBzZWxlY3RTdGFyLFxuICAgIGxvZ1BvaW50LFxuICB9O1xuXG4gIGZ1bmN0aW9uIHN5bmNXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgaGFuZGxlLnN0YXRlLnNjcmVlbiA9IHNjcmVlbjtcbiAgICBoYW5kbGUuc3RhdGUuc2NvcmUgPSBzYXZlLmVhcm5lZEJhZGdlcy5sZW5ndGggKiAxMDAgKyBzYXZlLmxvZ2dlZFBvaW50cy5sZW5ndGggKiAyNTtcbiAgICBoYW5kbGUuc3RhdGUuc3RhcklkID0gYWN0aXZlU3RhcklkO1xuICAgIGhhbmRsZS5zdGF0ZS50ZW1wQyA9IE51bWJlcihzaW0udGVtcEMudG9GaXhlZCgyKSk7XG4gICAgaGFuZGxlLnN0YXRlLnJlZ2ltZSA9IHNpbS5sYXN0U25hcHNob3QucmVnaW1lO1xuICAgIGhhbmRsZS5zdGF0ZS5iYWRnZXNFYXJuZWQgPSBzYXZlLmVhcm5lZEJhZGdlcy5sZW5ndGg7XG4gICAgaGFuZGxlLnN0YXRlLmxvZ2dlZENvdW50ID0gc2F2ZS5sb2dnZWRQb2ludHMubGVuZ3RoO1xuICAgIGhhbmRsZS5zdGF0ZS50dXRvcmlhbFN0ZXAgPSB1aS50dXRvcmlhbFN0ZXA7XG4gICAgaGFuZGxlLnN0YXRlLnBhdXNlZCA9IHBhdXNlZDtcbiAgfVxuXG4gIHdpbmRvdy5nYW1lID0gaGFuZGxlO1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICJpbXBvcnQgdHlwZSB7IFN0YXJDb25maWcsIFN0YXJJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFNUQVJTOiBSZWNvcmQ8U3RhcklkLCBTdGFyQ29uZmlnPiA9IHtcbiAgZ19zdGFyOiB7XG4gICAgaWQ6ICdnX3N0YXInLFxuICAgIG5hbWU6ICdTb2wtVHlwZSBHLVN0YXInLFxuICAgIHNob3J0TmFtZTogJ0ctU3RhcicsXG4gICAgc3BlY3RyYWxDbGFzczogJ1llbGxvdyBEd2FyZicsXG4gICAgc3ByaXRlS2V5OiAnc3Rhcl95ZWxsb3cnLFxuICAgIGNvbG9ySGV4OiAnI2ZmZDE2NicsXG4gICAgY29sb3JJbnQ6IDB4ZmZkMTY2LFxuICAgIGJhc2VJbnNvbGF0aW9uV20yOiAxMzYxLFxuICAgIGljZUFsYmVkb1NoaWZ0OiAwLFxuICAgIHVubG9ja0JhZGdlc1JlcXVpcmVkOiAwLFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ0Egc3RlYWR5IHllbGxvdyBzdGFyIGxpa2Ugb3VyIFN1bi4gT2ZmZXJzIGEgY2xlYXIgaGFiaXRhYmxlIHJpZGdlIGJldHdlZW4gU25vd2JhbGwgRWFydGggYW5kIFJ1bmF3YXkgVmVudXMuJyxcbiAgICBkZWZhdWx0RGlhbHM6IHtcbiAgICAgIGluc29sYXRpb25QY3Q6IDEwMCxcbiAgICAgIGljZUFsYmVkb1BjdDogNjIsXG4gICAgICB2YXBvck9wYWNpdHlQY3Q6IDU1LFxuICAgIH0sXG4gIH0sXG4gIG1fc3Rhcjoge1xuICAgIGlkOiAnbV9zdGFyJyxcbiAgICBuYW1lOiAnUHJveGltYS1UeXBlIE0tU3RhcicsXG4gICAgc2hvcnROYW1lOiAnUmVkIER3YXJmJyxcbiAgICBzcGVjdHJhbENsYXNzOiAnUmVkIER3YXJmJyxcbiAgICBzcHJpdGVLZXk6ICdzdGFyX3JlZCcsXG4gICAgY29sb3JIZXg6ICcjZmY2YjU3JyxcbiAgICBjb2xvckludDogMHhmZjZiNTcsXG4gICAgYmFzZUluc29sYXRpb25XbTI6IDExODAsXG4gICAgaWNlQWxiZWRvU2hpZnQ6IC0wLjA5LFxuICAgIHVubG9ja0JhZGdlc1JlcXVpcmVkOiAyLFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ1JlZCBzdGFybGlnaHQgY2FycmllcyBtb3JlIGluZnJhcmVkIGVuZXJneSwgd2hpY2ggaWNlIGFic29yYnMgbW9yZSBlYXNpbHkuIEhhcmRlciB0byBmcmVlemUsIGJ1dCBzdGVhbSBydW5hd2F5IGFycml2ZXMgc29vbmVyIScsXG4gICAgZGVmYXVsdERpYWxzOiB7XG4gICAgICBpbnNvbGF0aW9uUGN0OiAxMTIsXG4gICAgICBpY2VBbGJlZG9QY3Q6IDU4LFxuICAgICAgdmFwb3JPcGFjaXR5UGN0OiA1NixcbiAgICB9LFxuICB9LFxuICBhX3N0YXI6IHtcbiAgICBpZDogJ2Ffc3RhcicsXG4gICAgbmFtZTogJ1ZlZ2EtVHlwZSBBLVN0YXInLFxuICAgIHNob3J0TmFtZTogJ0JsdWUtV2hpdGUnLFxuICAgIHNwZWN0cmFsQ2xhc3M6ICdCbHVlLVdoaXRlIFN0YXInLFxuICAgIHNwcml0ZUtleTogJ3N0YXJfYmx1ZScsXG4gICAgY29sb3JIZXg6ICcjN2NlOGZmJyxcbiAgICBjb2xvckludDogMHg3Y2U4ZmYsXG4gICAgYmFzZUluc29sYXRpb25XbTI6IDE1NjAsXG4gICAgaWNlQWxiZWRvU2hpZnQ6IDAuMDgsXG4gICAgdW5sb2NrQmFkZ2VzUmVxdWlyZWQ6IDQsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnQmxhemluZyBibHVlLXdoaXRlIGxpZ2h0IHJlZmxlY3RzIGZpZXJjZWx5IG9mZiBpY2UhIFRoZSBzdGFiaWxpdHkgcmlkZ2UgaXMgcmF6b3ItdGhpbiBiZXR3ZWVuIGluc3RhbnQgZnJlZXplIGFuZCBzdGVhbSBydW5hd2F5LicsXG4gICAgZGVmYXVsdERpYWxzOiB7XG4gICAgICBpbnNvbGF0aW9uUGN0OiA4OCxcbiAgICAgIGljZUFsYmVkb1BjdDogNjgsXG4gICAgICB2YXBvck9wYWNpdHlQY3Q6IDUyLFxuICAgIH0sXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgU1RBUl9PUkRFUjogU3RhcklkW10gPSBbJ2dfc3RhcicsICdtX3N0YXInLCAnYV9zdGFyJ107XG4iLCAiaW1wb3J0IHR5cGUgeyBDb25jZXB0RW50cnkgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBDT05DRVBUUzogUmVjb3JkPHN0cmluZywgQ29uY2VwdEVudHJ5PiA9IHtcbiAgYWxiZWRvOiB7XG4gICAgaWQ6ICdhbGJlZG8nLFxuICAgIHRpdGxlOiAnQWxiZWRvIChTdXJmYWNlIFJlZmxlY3Rpdml0eSknLFxuICAgIHRhZzogJ1BoeXNpY3MgVGVybScsXG4gICAgc3VtbWFyeTpcbiAgICAgICdBbGJlZG8gaXMgaG93IG11Y2ggc3VubGlnaHQgYSBzdXJmYWNlIGJvdW5jZXMgc3RyYWlnaHQgYmFjayBpbnRvIHNwYWNlLiBEYXJrIG9jZWFuIHdhdGVyIGFic29yYnMgbW9zdCBzdW5saWdodCAobG93IGFsYmVkbyksIHdoaWxlIGJyaWdodCB3aGl0ZSBpY2UgYWN0cyBsaWtlIGEgZ2lhbnQgbWlycm9yIChoaWdoIGFsYmVkbykuJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnRXZlcnlkYXkgZXhhbXBsZTogV2VhcmluZyBhIHdoaXRlIHNoaXJ0IG9uIGEgc3VubnkgZGF5IGtlZXBzIHlvdSBjb29sZXIgdGhhbiBhIGJsYWNrIHNoaXJ0IFx1MjAxNCBnbGFjaWVycyBkbyB0aGUgZXhhY3Qgc2FtZSB0aGluZyBmb3IgYW4gZW50aXJlIHBsYW5ldCEnLFxuICB9LFxuICBncmVlbmhvdXNlOiB7XG4gICAgaWQ6ICdncmVlbmhvdXNlJyxcbiAgICB0aXRsZTogJ1dhdGVyLVZhcG9yIEdyZWVuaG91c2UgRWZmZWN0JyxcbiAgICB0YWc6ICdQaHlzaWNzIFRlcm0nLFxuICAgIHN1bW1hcnk6XG4gICAgICAnU3VubGlnaHQgd2FybXMgYSBwbGFuZXRcdTIwMTlzIG9jZWFucywgd2hpY2ggcmFkaWF0ZSBpbnZpc2libGUgaGVhdCAoaW5mcmFyZWQpIGJhY2sgdG93YXJkIHNwYWNlLiBXYXRlciB2YXBvciBhY3RzIGxpa2UgYSB0aGVybWFsIGJsYW5rZXQsIHRyYXBwaW5nIHNvbWUgb2YgdGhhdCBvdXRnb2luZyBoZWF0IGFuZCB3YXJtaW5nIHRoZSBzdXJmYWNlLicsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ0VhcnRoXHUyMDE5cyBtaWxkIGdyZWVuaG91c2Uga2VlcHMgb3VyIG9jZWFucyBsaXF1aWQgaW5zdGVhZCBvZiBmcm96ZW4gYXQgLTE4XHUwMEIwQyBcdTIwMTQgYnV0IHRvbyBtdWNoIHN0ZWFtIHR1cm5zIHRoZSBibGFua2V0IGludG8gYSBmdXJuYWNlLicsXG4gIH0sXG4gIHBvc2l0aXZlX2ZlZWRiYWNrOiB7XG4gICAgaWQ6ICdwb3NpdGl2ZV9mZWVkYmFjaycsXG4gICAgdGl0bGU6ICdQb3NpdGl2ZSBGZWVkYmFjayBMb29wJyxcbiAgICB0YWc6ICdDb3JlIE1lY2hhbmlzbScsXG4gICAgc3VtbWFyeTpcbiAgICAgICdJbiBwaHlzaWNzLCBcInBvc2l0aXZlXCIgZmVlZGJhY2sgZG9lc25cdTIwMTl0IG1lYW4gZ29vZCBcdTIwMTQgaXQgbWVhbnMgYSBjaGFuZ2UgYW1wbGlmaWVzIGl0c2VsZiEgQ29vbGluZyBncm93cyBtb3JlIGljZSwgd2hpY2ggcmVmbGVjdHMgbW9yZSBzdW5saWdodCwgY2F1c2luZyBldmVuIGZhc3RlciBjb29saW5nLiBIZWF0aW5nIGJvaWxzIG1vcmUgc3RlYW0sIHRyYXBwaW5nIG1vcmUgaGVhdCwgY2F1c2luZyBldmVuIGZhc3RlciBoZWF0aW5nLicsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ1RoaW5rIG9mIGEgbWljcm9waG9uZSBoZWxkIHRvbyBjbG9zZSB0byBhIHNwZWFrZXI6IGEgdGlueSBzb3VuZCBsb29wcyBsb3VkZXIgYW5kIGxvdWRlciB1bnRpbCBpdCBzcXVlYWxzLicsXG4gIH0sXG4gIHNub3diYWxsX3RpcHBpbmc6IHtcbiAgICBpZDogJ3Nub3diYWxsX3RpcHBpbmcnLFxuICAgIHRpdGxlOiAnVGlwcGluZyBQb2ludDogU25vd2JhbGwgRWFydGgnLFxuICAgIHRhZzogJ091dGVyIENsaWZmJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ09uY2UgZ2xhY2llcnMgY3JlZXAgcGFzdCB0aGUgbWlkLWxhdGl0dWRlcywgYnJpZ2h0IGljZSByZWZsZWN0cyBzbyBtdWNoIHN1bmxpZ2h0IHRoYXQgdGhlIHBsYW5ldCBwbHVuZ2VzIHVuY29udHJvbGxhYmx5IGludG8gYSBnbG9iYWwgZGVlcCBmcmVlemUuIE5vdGljZSBob3cgaGFyZCBpdCBpcyB0byBtZWx0IGJhY2sgb3V0IScsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ0dlb2xvZ2lzdHMgZm91bmQgYW5jaWVudCBnbGFjaWVyIG1hcmtzIG5lYXIgRWFydGhcdTIwMTlzIGVxdWF0b3IgZnJvbSB+NzAwIG1pbGxpb24geWVhcnMgYWdvIFx1MjAxNCBldmlkZW5jZSBvZiByZWFsIFNub3diYWxsIEVhcnRoIGVwaXNvZGVzIScsXG4gIH0sXG4gIHZlbnVzX3RpcHBpbmc6IHtcbiAgICBpZDogJ3ZlbnVzX3RpcHBpbmcnLFxuICAgIHRpdGxlOiAnVGlwcGluZyBQb2ludDogUnVuYXdheSBWZW51cycsXG4gICAgdGFnOiAnSW5uZXIgQ2xpZmYnLFxuICAgIHN1bW1hcnk6XG4gICAgICAnV2hlbiBvY2VhbnMgaGVhdCBwYXN0IHRoZSBib2lsaW5nIGNsaWZmLCB0aGljayB3YXRlciB2YXBvciBmbG9vZHMgdGhlIHNreSBhbmQgYmxvY2tzIGhlYXQgZnJvbSBlc2NhcGluZyB0byBzcGFjZS4gRXZlbiBzdGVhZHkgc3VubGlnaHQgbm93IHB1c2hlcyB0ZW1wZXJhdHVyZXMgc2t5LWhpZ2guJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnU2NpZW50aXN0cyB0aGluayB5b3VuZyBWZW51cyBtYXkgb25jZSBoYXZlIGhhZCBzaGFsbG93IG9jZWFucyBiZWZvcmUgYSBydW5hd2F5IGdyZWVuaG91c2UgYm9pbGVkIHRoZW0gY29tcGxldGVseSBhd2F5LicsXG4gIH0sXG4gIGhhYml0YWJsZV9yaWRnZToge1xuICAgIGlkOiAnaGFiaXRhYmxlX3JpZGdlJyxcbiAgICB0aXRsZTogJ1RoZSBIYWJpdGFibGUgU3RhYmlsaXR5IFJpZGdlJyxcbiAgICB0YWc6ICdEaXNjb3ZlcnknLFxuICAgIHN1bW1hcnk6XG4gICAgICAnQmV0d2VlbiB0aGUgZnJlZXppbmcgaWNlIGNsaWZmIGFuZCB0aGUgYm9pbGluZyBzdGVhbSBjbGlmZiBsaWVzIGEgbmFycm93IHpvbmUgd2hlcmUgaW5jb21pbmcgc3VubGlnaHQgYmFsYW5jZXMgb3V0Z29pbmcgaGVhdCwga2VlcGluZyBsaXF1aWQgd2F0ZXIgc3RhYmxlIGFjcm9zcyB0aGUgc3VyZmFjZS4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdBc3Ryb25vbWVycyBzZWFyY2ggZXhvcGxhbmV0cyBpbnNpZGUgdGhpcyBcIkdvbGRpbG9ja3MgWm9uZVwiIGFyb3VuZCBkaXN0YW50IHN0YXJzIHRvIGZpbmQgd29ybGRzIHdoZXJlIGxpZmUgY291bGQgdGhyaXZlLicsXG4gIH0sXG59O1xuIiwgImltcG9ydCB0eXBlIHsgQmFkZ2VEZWYgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBCQURHRVM6IEJhZGdlRGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ3JpZGdlX3dhbGtlcicsXG4gICAgdGl0bGU6ICdSaWRnZSBXYWxrZXInLFxuICAgIGRlc2NyaXB0aW9uOiAnSG9sZCBsaXF1aWQgd2F0ZXIgaW4gdGhlIEhhYml0YWJsZSBab25lICgwXHUwMEIwQyB0byA0NVx1MDBCMEMpIGZvciA4IGNvbnRpbnVvdXMgc2Vjb25kcy4nLFxuICAgIGljb246ICdcdUQ4M0NcdURGMEEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzbm93YmFsbF9leHBsb3JlcicsXG4gICAgdGl0bGU6ICdTbm93YmFsbCBFeHBsb3JlcicsXG4gICAgZGVzY3JpcHRpb246ICdUcmlnZ2VyIGEgUnVuYXdheSBTbm93YmFsbCBFYXJ0aCBmcmVlemUgYmVsb3cgLTM1XHUwMEIwQy4nLFxuICAgIGljb246ICdcdTI3NDRcdUZFMEYnLFxuICB9LFxuICB7XG4gICAgaWQ6ICd2ZW51c19leHBsb3JlcicsXG4gICAgdGl0bGU6ICdWZW51cyBFeHBsb3JlcicsXG4gICAgZGVzY3JpcHRpb246ICdUcmlnZ2VyIGEgUnVuYXdheSBWZW51cyBzdGVhbSBjYXNjYWRlIGFib3ZlICs5NVx1MDBCMEMuJyxcbiAgICBpY29uOiAnXHVEODNEXHVERDI1JyxcbiAgfSxcbiAge1xuICAgIGlkOiAnb3V0ZXJfY2xpZmYnLFxuICAgIHRpdGxlOiAnT3V0ZXIgQ2xpZmYgTWFwcGVyJyxcbiAgICBkZXNjcmlwdGlvbjogJ0xvZyBhIHNjaWVudGlmaWMgZGF0YSBwb2ludCBuZWFyIHRoZSBGcmVlemluZyBUaXBwaW5nIENsaWZmICgtMTBcdTAwQjBDIHRvICs0XHUwMEIwQykuJyxcbiAgICBpY29uOiAnXHVEODNEXHVEQ0M5JyxcbiAgfSxcbiAge1xuICAgIGlkOiAnaW5uZXJfY2xpZmYnLFxuICAgIHRpdGxlOiAnSW5uZXIgQ2xpZmYgTWFwcGVyJyxcbiAgICBkZXNjcmlwdGlvbjogJ0xvZyBhIHNjaWVudGlmaWMgZGF0YSBwb2ludCBuZWFyIHRoZSBCb2lsaW5nIFRpcHBpbmcgQ2xpZmYgKCszNlx1MDBCMEMgdG8gKzYyXHUwMEIwQykuJyxcbiAgICBpY29uOiAnXHVEODNEXHVEQ0M4JyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbXVsdGlfc3RhcicsXG4gICAgdGl0bGU6ICdNdWx0aS1TdGFyIFBoeXNpY2lzdCcsXG4gICAgZGVzY3JpcHRpb246ICdTdGFiaWxpemUgYSBoYWJpdGFibGUgb2NlYW4gd29ybGQgYXJvdW5kIGFsbCAzIHN0YXIgdHlwZXMuJyxcbiAgICBpY29uOiAnXHUyQjUwJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHR5cGUgeyBDbGltYXRlRGlhbHMsIENsaW1hdGVSZWdpbWUsIENsaW1hdGVTbmFwc2hvdCwgU3RhckNvbmZpZyB9IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgT0NFQU5fQUxCRURPID0gMC4xNDtcbmNvbnN0IEhFQVRfQ0FQQUNJVFkgPSAxOC4wOyAvLyBDcmlzcCByZWFsLXRpbWUgY2FzY2FkZSAofjQtNnMgb25jZSBwYXN0IGEgdGlwcGluZyBjbGlmZilcblxuZnVuY3Rpb24gY2xhbXAodjogbnVtYmVyLCBsbzogbnVtYmVyLCBoaTogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KGxvLCBNYXRoLm1pbihoaSwgdikpO1xufVxuXG5mdW5jdGlvbiBzaWdtb2lkKHg6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiAxIC8gKDEgKyBNYXRoLmV4cCgteCkpO1xufVxuXG4vKipcbiAqIEVxdWlsaWJyaXVtIGljZSBjb3ZlciAoMC4uMSkgZnJvbSBnbG9iYWwgdGVtcGVyYXR1cmUgKFx1MDBCMEMpLlxuICogQmVsb3cgLTEyXHUwMEIwQyAtPiBTbm93YmFsbCBFYXJ0aCAofjEuMCk7IGFib3ZlICsxOFx1MDBCMEMgLT4gc21hbGwgcG9sYXIgY2FwcyAofjAuMDgpLlxuICovXG5leHBvcnQgZnVuY3Rpb24gdGFyZ2V0SWNlRnJhY3Rpb24odGVtcEM6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IGNvbGQgPSBzaWdtb2lkKC0odGVtcEMgLSAxLjUpIC8gNi41KTtcbiAgcmV0dXJuIGNsYW1wKDAuMDYgKyAwLjk0ICogY29sZCwgMC4wNSwgMS4wKTtcbn1cblxuLyoqXG4gKiBBdG1vc3BoZXJpYyB3YXRlci12YXBvciBsb2FkaW5nICgwLi4xKSBmcm9tIGdsb2JhbCB0ZW1wZXJhdHVyZSAoXHUwMEIwQykuXG4gKiBSaXNlcyBzdGVlcGx5IGFib3ZlICszNFx1MDBCMEMgKENsYXVzaXVzLUNsYXBleXJvbiBldmFwb3JhdGlvbiBydW5hd2F5KS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHRhcmdldFZhcG9yRnJhY3Rpb24odGVtcEM6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IGhvdCA9IHNpZ21vaWQoKHRlbXBDIC0gNDYuMCkgLyAxMC41KTtcbiAgcmV0dXJuIGNsYW1wKDAuMDYgKyAwLjk0ICogaG90LCAwLjA1LCAxLjApO1xufVxuXG4vKipcbiAqIFBoeXNpY2FsbHkgZ3JvdW5kZWQgMEQgRW5lcmd5IEJhbGFuY2UgTW9kZWwgd2l0aDpcbiAqIC0gSWNlLUFsYmVkbyBwb3NpdGl2ZSBmZWVkYmFjayAob3V0ZXIgU25vd2JhbGwgdGlwcGluZyBjbGlmZilcbiAqIC0gV2F0ZXItVmFwb3IgU2ltcHNvbi1OYWthamltYSByYWRpYXRpb24gbGltaXQgKGlubmVyIFJ1bmF3YXkgVmVudXMgY2xpZmYpXG4gKiBDYWxpYnJhdGVkIHNvIFNvbC1UeXBlIEctU3RhciBkZWZhdWx0IGRpYWxzIHNpdCBhdCArMTUuMFx1MDBCMEMgKE5ldCBGbHV4IFx1MjI0OCAwIFcvbVx1MDBCMikuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZUZsdXgoXG4gIHRlbXBDOiBudW1iZXIsXG4gIGljZUZyYWN0aW9uOiBudW1iZXIsXG4gIHZhcG9yRnJhY3Rpb246IG51bWJlcixcbiAgZGlhbHM6IENsaW1hdGVEaWFscyxcbiAgc3RhcjogU3RhckNvbmZpZyxcbik6IHtcbiAgZWZmZWN0aXZlQWxiZWRvOiBudW1iZXI7XG4gIGluY29taW5nU29sYXJXbTI6IG51bWJlcjtcbiAgcmVmbGVjdGVkU29sYXJXbTI6IG51bWJlcjtcbiAgYWJzb3JiZWRTb2xhcldtMjogbnVtYmVyO1xuICBvdXRnb2luZ0lyV20yOiBudW1iZXI7XG4gIG5ldEZsdXhXbTI6IG51bWJlcjtcbn0ge1xuICBjb25zdCByYXdJY2VBbGJlZG8gPSBjbGFtcChkaWFscy5pY2VBbGJlZG9QY3QgLyAxMDAgKyBzdGFyLmljZUFsYmVkb1NoaWZ0LCAwLjMyLCAwLjkyKTtcbiAgY29uc3QgZWZmZWN0aXZlQWxiZWRvID0gY2xhbXAoXG4gICAgT0NFQU5fQUxCRURPICogKDEgLSBpY2VGcmFjdGlvbikgKyByYXdJY2VBbGJlZG8gKiBpY2VGcmFjdGlvbixcbiAgICAwLjEsXG4gICAgMC45LFxuICApO1xuXG4gIC8vIEluY29taW5nIHN0ZWxsYXIgZmx1eCBhdmVyYWdlZCBvdmVyIHBsYW5ldGFyeSBzcGhlcmUgKFMgLyA0KVxuICBjb25zdCBpbmNvbWluZ1NvbGFyV20yID0gKHN0YXIuYmFzZUluc29sYXRpb25XbTIgKiAoZGlhbHMuaW5zb2xhdGlvblBjdCAvIDEwMCkpIC8gNDtcbiAgY29uc3QgcmVmbGVjdGVkU29sYXJXbTIgPSBpbmNvbWluZ1NvbGFyV20yICogZWZmZWN0aXZlQWxiZWRvO1xuICBjb25zdCBhYnNvcmJlZFNvbGFyV20yID0gaW5jb21pbmdTb2xhcldtMiAtIHJlZmxlY3RlZFNvbGFyV20yO1xuXG4gIC8vIExpbmVhcml6ZWQgKyBzdGVhbS1jYXBwZWQgT3V0Z29pbmcgTG9uZ3dhdmUgUmFkaWF0aW9uIChPTFIsIEJ1ZHlrby1TZWxsZXJzIC8gTmFrYWppbWEgc3R5bGUpOlxuICAvLyBDbGVhci1za3kgT0xSIGluY3JlYXNlcyB3aXRoIHRlbXBlcmF0dXJlICh+Mi4xNSBXL21cdTAwQjIvXHUwMEIwQyksIGF0dGVudWF0ZWQgYnkgd2F0ZXItdmFwb3IgZ3JlZW5ob3VzZVxuICAvLyBhbmQgY2FwcGVkIGF0IHRoZSBydW5hd2F5IHN0ZWFtIHJhZGlhdGlvbiBsaW1pdCBzbyBWZW51cyBjYXNjYWRlcyBzbW9vdGhseSFcbiAgY29uc3QgdmFwb3JTdHJlbmd0aCA9IGRpYWxzLnZhcG9yT3BhY2l0eVBjdCAvIDEwMDtcbiAgY29uc3QgY2xlYXJTa3lPbHIgPSAyODMgKyAyLjE1ICogKHRlbXBDIC0gMTUpO1xuICBjb25zdCB2YXBvclRyYXBwaW5nID0gdmFwb3JTdHJlbmd0aCAqICgxOCArIDE1NSAqIHZhcG9yRnJhY3Rpb24pO1xuICBjb25zdCB1bmNhcHBlZE9sciA9IE1hdGgubWF4KDY4LCBjbGVhclNreU9sciAtIHZhcG9yVHJhcHBpbmcpO1xuICBjb25zdCBzdGVhbVJhZGlhdGlvbkxpbWl0ID0gMjg1IC0gdmFwb3JTdHJlbmd0aCAqIDk1ICogdmFwb3JGcmFjdGlvbjtcbiAgY29uc3Qgb3V0Z29pbmdJcldtMiA9IE1hdGgubWluKHVuY2FwcGVkT2xyLCBNYXRoLm1heCgxMjUsIHN0ZWFtUmFkaWF0aW9uTGltaXQpKTtcblxuICBjb25zdCBuZXRGbHV4V20yID0gYWJzb3JiZWRTb2xhcldtMiAtIG91dGdvaW5nSXJXbTI7XG5cbiAgcmV0dXJuIHtcbiAgICBlZmZlY3RpdmVBbGJlZG8sXG4gICAgaW5jb21pbmdTb2xhcldtMixcbiAgICByZWZsZWN0ZWRTb2xhcldtMixcbiAgICBhYnNvcmJlZFNvbGFyV20yLFxuICAgIG91dGdvaW5nSXJXbTIsXG4gICAgbmV0Rmx1eFdtMixcbiAgfTtcbn1cblxuLyoqXG4gKiBTYW1wbGVzIHRoZSBuZXQtZmx1eCBjdXJ2ZSBhY3Jvc3MgdGVtcGVyYXR1cmVzICgtNzBcdTAwQjBDIHRvICsxNDBcdTAwQjBDKSBmb3IgdGhlIGxpdmUgZmVlZGJhY2sgZ3JhcGguXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzYW1wbGVGZWVkYmFja0N1cnZlKFxuICBkaWFsczogQ2xpbWF0ZURpYWxzLFxuICBzdGFyOiBTdGFyQ29uZmlnLFxuICBzdGVwcyA9IDQ4LFxuKTogQXJyYXk8eyB0ZW1wQzogbnVtYmVyOyBuZXRGbHV4V20yOiBudW1iZXIgfT4ge1xuICBjb25zdCBwdHM6IEFycmF5PHsgdGVtcEM6IG51bWJlcjsgbmV0Rmx1eFdtMjogbnVtYmVyIH0+ID0gW107XG4gIGZvciAobGV0IGkgPSAwOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICBjb25zdCB0ZW1wQyA9IC03MCArIChpIC8gc3RlcHMpICogMjEwO1xuICAgIGNvbnN0IGljZSA9IHRhcmdldEljZUZyYWN0aW9uKHRlbXBDKTtcbiAgICBjb25zdCB2YXBvciA9IHRhcmdldFZhcG9yRnJhY3Rpb24odGVtcEMpO1xuICAgIGNvbnN0IHsgbmV0Rmx1eFdtMiB9ID0gZXZhbHVhdGVGbHV4KHRlbXBDLCBpY2UsIHZhcG9yLCBkaWFscywgc3Rhcik7XG4gICAgcHRzLnB1c2goeyB0ZW1wQywgbmV0Rmx1eFdtMiB9KTtcbiAgfVxuICByZXR1cm4gcHRzO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY2xhc3NpZnlSZWdpbWUodGVtcEM6IG51bWJlciwgaWNlRnJhY3Rpb246IG51bWJlciwgdmFwb3JGcmFjdGlvbjogbnVtYmVyKTogQ2xpbWF0ZVJlZ2ltZSB7XG4gIGlmICh0ZW1wQyA8PSAtMzAgfHwgaWNlRnJhY3Rpb24gPj0gMC45KSByZXR1cm4gJ3Nub3diYWxsJztcbiAgaWYgKHRlbXBDIDwgMikgcmV0dXJuICdmcmVlemluZ19jbGlmZic7XG4gIGlmICh0ZW1wQyA8PSA0MikgcmV0dXJuICdoYWJpdGFibGUnO1xuICBpZiAodGVtcEMgPCA4OCAmJiB2YXBvckZyYWN0aW9uIDwgMC44NSkgcmV0dXJuICdib2lsaW5nX2NsaWZmJztcbiAgcmV0dXJuICd2ZW51cyc7XG59XG5cbmV4cG9ydCBjbGFzcyBDbGltYXRlU2ltdWxhdGlvbiB7XG4gIHB1YmxpYyB0ZW1wQyA9IDE1LjA7XG4gIHB1YmxpYyBpY2VGcmFjdGlvbiA9IDAuMTQ7XG4gIHB1YmxpYyB2YXBvckZyYWN0aW9uID0gMC4xMTtcbiAgcHVibGljIGhhYml0YWJsZVN0cmVha1NlYyA9IDA7XG4gIHB1YmxpYyBsYXN0U25hcHNob3Q6IENsaW1hdGVTbmFwc2hvdDtcblxuICBjb25zdHJ1Y3RvcihzdGFyOiBTdGFyQ29uZmlnLCBkaWFsczogQ2xpbWF0ZURpYWxzKSB7XG4gICAgdGhpcy5pY2VGcmFjdGlvbiA9IHRhcmdldEljZUZyYWN0aW9uKHRoaXMudGVtcEMpO1xuICAgIHRoaXMudmFwb3JGcmFjdGlvbiA9IHRhcmdldFZhcG9yRnJhY3Rpb24odGhpcy50ZW1wQyk7XG4gICAgdGhpcy5sYXN0U25hcHNob3QgPSB0aGlzLmNvbXB1dGVTbmFwc2hvdChzdGFyLCBkaWFscywgMCk7XG4gIH1cblxuICBwdWJsaWMgcmVzZXQoc3RhcjogU3RhckNvbmZpZywgZGlhbHM6IENsaW1hdGVEaWFscyk6IENsaW1hdGVTbmFwc2hvdCB7XG4gICAgdGhpcy50ZW1wQyA9IDE1LjA7XG4gICAgdGhpcy5pY2VGcmFjdGlvbiA9IHRhcmdldEljZUZyYWN0aW9uKHRoaXMudGVtcEMpO1xuICAgIHRoaXMudmFwb3JGcmFjdGlvbiA9IHRhcmdldFZhcG9yRnJhY3Rpb24odGhpcy50ZW1wQyk7XG4gICAgdGhpcy5oYWJpdGFibGVTdHJlYWtTZWMgPSAwO1xuICAgIHRoaXMubGFzdFNuYXBzaG90ID0gdGhpcy5jb21wdXRlU25hcHNob3Qoc3RhciwgZGlhbHMsIDApO1xuICAgIHJldHVybiB0aGlzLmxhc3RTbmFwc2hvdDtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0U2VjOiBudW1iZXIsIHN0YXI6IFN0YXJDb25maWcsIGRpYWxzOiBDbGltYXRlRGlhbHMpOiBDbGltYXRlU25hcHNob3Qge1xuICAgIGNvbnN0IGR0ID0gY2xhbXAoZHRTZWMsIDAsIDAuMik7XG5cbiAgICBjb25zdCB0SWNlID0gdGFyZ2V0SWNlRnJhY3Rpb24odGhpcy50ZW1wQyk7XG4gICAgY29uc3QgdFZhcG9yID0gdGFyZ2V0VmFwb3JGcmFjdGlvbih0aGlzLnRlbXBDKTtcbiAgICB0aGlzLmljZUZyYWN0aW9uICs9ICh0SWNlIC0gdGhpcy5pY2VGcmFjdGlvbikgKiBNYXRoLm1pbigxLCBkdCAqIDEuOCk7XG4gICAgdGhpcy52YXBvckZyYWN0aW9uICs9ICh0VmFwb3IgLSB0aGlzLnZhcG9yRnJhY3Rpb24pICogTWF0aC5taW4oMSwgZHQgKiAyLjEpO1xuXG4gICAgY29uc3QgZmx1eCA9IGV2YWx1YXRlRmx1eCh0aGlzLnRlbXBDLCB0aGlzLmljZUZyYWN0aW9uLCB0aGlzLnZhcG9yRnJhY3Rpb24sIGRpYWxzLCBzdGFyKTtcbiAgICBjb25zdCBkVGR0ID0gZmx1eC5uZXRGbHV4V20yIC8gSEVBVF9DQVBBQ0lUWTtcbiAgICB0aGlzLnRlbXBDID0gY2xhbXAodGhpcy50ZW1wQyArIGRUZHQgKiBkdCwgLTg1LCAxNjUpO1xuXG4gICAgY29uc3QgcmVnaW1lID0gY2xhc3NpZnlSZWdpbWUodGhpcy50ZW1wQywgdGhpcy5pY2VGcmFjdGlvbiwgdGhpcy52YXBvckZyYWN0aW9uKTtcbiAgICBpZiAocmVnaW1lID09PSAnaGFiaXRhYmxlJykge1xuICAgICAgdGhpcy5oYWJpdGFibGVTdHJlYWtTZWMgKz0gZHQ7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaGFiaXRhYmxlU3RyZWFrU2VjID0gTWF0aC5tYXgoMCwgdGhpcy5oYWJpdGFibGVTdHJlYWtTZWMgLSBkdCAqIDEuOCk7XG4gICAgfVxuXG4gICAgdGhpcy5sYXN0U25hcHNob3QgPSB0aGlzLmNvbXB1dGVTbmFwc2hvdChzdGFyLCBkaWFscywgZFRkdCk7XG4gICAgcmV0dXJuIHRoaXMubGFzdFNuYXBzaG90O1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlU25hcHNob3Qoc3RhcjogU3RhckNvbmZpZywgZGlhbHM6IENsaW1hdGVEaWFscywgZFRkdDogbnVtYmVyKTogQ2xpbWF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBmbHV4ID0gZXZhbHVhdGVGbHV4KHRoaXMudGVtcEMsIHRoaXMuaWNlRnJhY3Rpb24sIHRoaXMudmFwb3JGcmFjdGlvbiwgZGlhbHMsIHN0YXIpO1xuICAgIGNvbnN0IHJlZ2ltZSA9IGNsYXNzaWZ5UmVnaW1lKHRoaXMudGVtcEMsIHRoaXMuaWNlRnJhY3Rpb24sIHRoaXMudmFwb3JGcmFjdGlvbik7XG5cbiAgICBsZXQgcnVuYXdheUFsZXJ0OiAnbm9uZScgfCAnaWNlJyB8ICdzdGVhbScgPSAnbm9uZSc7XG4gICAgaWYgKHJlZ2ltZSA9PT0gJ3Nub3diYWxsJyB8fCAocmVnaW1lID09PSAnZnJlZXppbmdfY2xpZmYnICYmIGRUZHQgPCAtMC45KSkge1xuICAgICAgcnVuYXdheUFsZXJ0ID0gJ2ljZSc7XG4gICAgfSBlbHNlIGlmIChyZWdpbWUgPT09ICd2ZW51cycgfHwgKHJlZ2ltZSA9PT0gJ2JvaWxpbmdfY2xpZmYnICYmIGRUZHQgPiAwLjkpKSB7XG4gICAgICBydW5hd2F5QWxlcnQgPSAnc3RlYW0nO1xuICAgIH1cblxuICAgIHJldHVybiB7XG4gICAgICB0ZW1wQzogdGhpcy50ZW1wQyxcbiAgICAgIGljZUZyYWN0aW9uOiB0aGlzLmljZUZyYWN0aW9uLFxuICAgICAgdmFwb3JGcmFjdGlvbjogdGhpcy52YXBvckZyYWN0aW9uLFxuICAgICAgZWZmZWN0aXZlQWxiZWRvOiBmbHV4LmVmZmVjdGl2ZUFsYmVkbyxcbiAgICAgIGluY29taW5nU29sYXJXbTI6IGZsdXguaW5jb21pbmdTb2xhcldtMixcbiAgICAgIHJlZmxlY3RlZFNvbGFyV20yOiBmbHV4LnJlZmxlY3RlZFNvbGFyV20yLFxuICAgICAgYWJzb3JiZWRTb2xhcldtMjogZmx1eC5hYnNvcmJlZFNvbGFyV20yLFxuICAgICAgb3V0Z29pbmdJcldtMjogZmx1eC5vdXRnb2luZ0lyV20yLFxuICAgICAgbmV0Rmx1eFdtMjogZmx1eC5uZXRGbHV4V20yLFxuICAgICAgZFRkdCxcbiAgICAgIHJlZ2ltZSxcbiAgICAgIGhhYml0YWJsZVN0cmVha1NlYzogdGhpcy5oYWJpdGFibGVTdHJlYWtTZWMsXG4gICAgICBydW5hd2F5QWxlcnQsXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB0eXBlIHsgQ2xpbWF0ZURpYWxzLCBDbGltYXRlU25hcHNob3QsIExvZ2dlZERhdGFQb2ludCwgU3RhckNvbmZpZywgU3RhcklkIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgU1RBUlMgfSBmcm9tICcuLi9kYXRhL3N0YXJzJztcbmltcG9ydCB7IHNhbXBsZUZlZWRiYWNrQ3VydmUgfSBmcm9tICcuLi9zaW0vY2xpbWF0ZU1vZGVsJztcblxuaW50ZXJmYWNlIExhYlNjZW5lQ2FsbGJhY2tzIHtcbiAgb25SZWFkeTogKCkgPT4gdm9pZDtcbiAgb25UaWNrOiAoZHRTZWM6IG51bWJlcikgPT4gdm9pZDtcbiAgZ2V0U3RhdGU6ICgpID0+IHtcbiAgICBzdGFyOiBTdGFyQ29uZmlnO1xuICAgIGRpYWxzOiBDbGltYXRlRGlhbHM7XG4gICAgc25hcHNob3Q6IENsaW1hdGVTbmFwc2hvdDtcbiAgICBsb2dnZWRQb2ludHM6IExvZ2dlZERhdGFQb2ludFtdO1xuICAgIGlzUGxheWluZzogYm9vbGVhbjtcbiAgfTtcbn1cblxuLy8gUGVyLXRleHR1cmUgdmlzdWFsIGFsaWdubWVudCBkZXJpdmVkIGZyb20gZ2VuZXJhdGVkIHNwcml0ZSBgcGFydHMuYm9keWAgYm94ZXNcbmNvbnN0IFBMQU5FVF9NRVRBOiBSZWNvcmQ8c3RyaW5nLCB7IGJvZHlTaXplOiBudW1iZXI7IGNlbnRlclg6IG51bWJlcjsgY2VudGVyWTogbnVtYmVyIH0+ID0ge1xuICBwbGFuZXRfaGFiaXRhYmxlOiB7IGJvZHlTaXplOiA0NjEsIGNlbnRlclg6IDI1Ni41LCBjZW50ZXJZOiAyNTUuNSB9LFxuICBwbGFuZXRfc25vd2JhbGw6IHsgYm9keVNpemU6IDQyNCwgY2VudGVyWDogMjU2LjAsIGNlbnRlclk6IDI4Mi41IH0sXG4gIHBsYW5ldF92ZW51czogeyBib2R5U2l6ZTogNDExLCBjZW50ZXJYOiAyNTUuNSwgY2VudGVyWTogMjg1LjUgfSxcbn07XG5cbmNvbnN0IFNUQVJfTUVUQTogUmVjb3JkPHN0cmluZywgeyBib2R5U2l6ZTogbnVtYmVyOyBjZW50ZXJYOiBudW1iZXI7IGNlbnRlclk6IG51bWJlciB9PiA9IHtcbiAgc3Rhcl95ZWxsb3c6IHsgYm9keVNpemU6IDE5OSwgY2VudGVyWDogMTI4LjUsIGNlbnRlclk6IDEyOC41IH0sXG4gIHN0YXJfcmVkOiB7IGJvZHlTaXplOiAxNTcsIGNlbnRlclg6IDEyNy41LCBjZW50ZXJZOiAxNTYuNSB9LFxuICBzdGFyX2JsdWU6IHsgYm9keVNpemU6IDE1NiwgY2VudGVyWDogMTI4LjAsIGNlbnRlclk6IDE1My4wIH0sXG59O1xuXG5pbnRlcmZhY2UgQW1iaWVudFBhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGtpbmQ6ICdpY2UnIHwgJ3N0ZWFtJyB8ICdzcGFyayc7XG59XG5cbmV4cG9ydCBjbGFzcyBMYWJTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgY2FsbGJhY2tzITogTGFiU2NlbmVDYWxsYmFja3M7XG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzdGFyU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHBsYW5ldEhhYiE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwbGFuZXRTbm93ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHBsYW5ldFZlbnVzITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGdmeEJhY2shOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZ2Z4RnJvbnQhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgLy8gQ2FudmFzIGxhYmVscyBmb3IgQmFsYW5jZSBTY2FsZSAmIEZlZWRiYWNrIEN1cnZlXG4gIHByaXZhdGUgdHh0U2NhbGVUaXRsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHR4dFBhbkxlZnQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0eHRQYW5SaWdodCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHR4dEdyYXBoVGl0bGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0eHRHcmFwaExlZnQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0eHRHcmFwaE1pZCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHR4dEdyYXBoUmlnaHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0eHRQbGFuZXRUYWchOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0eHRTdGFyVGFnITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IEFtYmllbnRQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgYW5pbVRpbWUgPSAwO1xuICBwcml2YXRlIGJlYW1BbmdsZSA9IDA7XG4gIHByaXZhdGUgY3VycmVudFN0YXJJZDogU3RhcklkID0gJ2dfc3Rhcic7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICAvLyBDb21wdXRlZCBsYXlvdXQgcmVnaW9uc1xuICBwcml2YXRlIHN0YXJYID0gMTgwO1xuICBwcml2YXRlIHN0YXJZID0gMjYwO1xuICBwcml2YXRlIHN0YXJSYWRpdXMgPSA2NDtcbiAgcHJpdmF0ZSBwbGFuZXRYID0gNDgwO1xuICBwcml2YXRlIHBsYW5ldFkgPSAyNzU7XG4gIHByaXZhdGUgcGxhbmV0UmFkaXVzID0gOTY7XG4gIHByaXZhdGUgZnVsY3J1bVggPSA0ODA7XG4gIHByaXZhdGUgZnVsY3J1bVkgPSA0MzU7XG4gIHByaXZhdGUgZnVsY3J1bVdpZHRoID0gMjIwO1xuICBwcml2YXRlIGdyYXBoUmVjdCA9IHsgeDogNzYwLCB5OiAxMjAsIHc6IDM0MCwgaDogMjUwIH07XG4gIHByaXZhdGUgaXNDb21wYWN0ID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ0xhYlNjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgYmluZENhbGxiYWNrcyhjYjogTGFiU2NlbmVDYWxsYmFja3MpOiB2b2lkIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNiO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzcGFjZV9sYWJfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL3NwYWNlX2xhYl9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BsYW5ldF9oYWJpdGFibGUnLCAnYXNzZXRzL3Nwcml0ZXMvcGxhbmV0X2hhYml0YWJsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BsYW5ldF9zbm93YmFsbCcsICdhc3NldHMvc3ByaXRlcy9wbGFuZXRfc25vd2JhbGwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwbGFuZXRfdmVudXMnLCAnYXNzZXRzL3Nwcml0ZXMvcGxhbmV0X3ZlbnVzLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3Rhcl95ZWxsb3cnLCAnYXNzZXRzL3Nwcml0ZXMvc3Rhcl95ZWxsb3cucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdGFyX3JlZCcsICdhc3NldHMvc3ByaXRlcy9zdGFyX3JlZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N0YXJfYmx1ZScsICdhc3NldHMvc3ByaXRlcy9zdGFyX2JsdWUucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgdGhpcy5hbmltVGltZSA9IDA7XG4gICAgdGhpcy5iZWFtQW5nbGUgPSAwO1xuXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3NwYWNlX2xhYl9iZycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5nZnhCYWNrID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcblxuICAgIHRoaXMuc3RhclNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzdGFyX3llbGxvdycpLnNldERlcHRoKDQpO1xuICAgIHRoaXMucGxhbmV0SGFiID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3BsYW5ldF9oYWJpdGFibGUnKS5zZXREZXB0aCg1KTtcbiAgICB0aGlzLnBsYW5ldFNub3cgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncGxhbmV0X3Nub3diYWxsJykuc2V0RGVwdGgoNikuc2V0QWxwaGEoMCk7XG4gICAgdGhpcy5wbGFuZXRWZW51cyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdwbGFuZXRfdmVudXMnKS5zZXREZXB0aCg3KS5zZXRBbHBoYSgwKTtcblxuICAgIHRoaXMuZ2Z4RnJvbnQgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDkpO1xuXG4gICAgY29uc3QgZm9udExhYmVsID0ge1xuICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2U4ZjRmZicsXG4gICAgICBzdHJva2U6ICcjMDUwYzFhJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICB9O1xuXG4gICAgY29uc3QgZm9udE1vbm8gPSB7XG4gICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZDRlY2ZmJyxcbiAgICAgIHN0cm9rZTogJyMwNTBjMWEnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgIH07XG5cbiAgICB0aGlzLnR4dFNjYWxlVGl0bGUgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdFTkVSR1kgQkFMQU5DRSBGVUxDUlVNJywgeyAuLi5mb250TGFiZWwsIGZvbnRTaXplOiAnMTJweCcsIGNvbG9yOiAnIzllZDJmZicgfSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMTEpO1xuICAgIHRoaXMudHh0UGFuTGVmdCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1NVTiBJTlxcbjI0MCBXL21cdTAwQjInLCB7IC4uLmZvbnRNb25vLCBhbGlnbjogJ2NlbnRlcicsIGNvbG9yOiAnI2ZmZTM5NCcgfSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMTEpO1xuICAgIHRoaXMudHh0UGFuUmlnaHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdIRUFUIE9VVFxcbjI0MCBXL21cdTAwQjInLCB7IC4uLmZvbnRNb25vLCBhbGlnbjogJ2NlbnRlcicsIGNvbG9yOiAnIzhlZWZmZicgfSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMTEpO1xuXG4gICAgdGhpcy50eHRHcmFwaFRpdGxlID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnRkVFREJBQ0sgQ1VSVkUgJiBUSVBQSU5HIENMSUZGUycsIHsgLi4uZm9udExhYmVsLCBmb250U2l6ZTogJzEycHgnLCBjb2xvcjogJyNiZmU0ZmYnIH0pLnNldE9yaWdpbigwLjUsIDApLnNldERlcHRoKDExKTtcbiAgICB0aGlzLnR4dEdyYXBoTGVmdCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1NOT1dCQUxMJywgeyAuLi5mb250TGFiZWwsIGZvbnRTaXplOiAnMTFweCcsIGNvbG9yOiAnIzc0ZWVmZicgfSkuc2V0T3JpZ2luKDAsIDEpLnNldERlcHRoKDExKTtcbiAgICB0aGlzLnR4dEdyYXBoTWlkID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnSEFCSVRBQkxFJywgeyAuLi5mb250TGFiZWwsIGZvbnRTaXplOiAnMTFweCcsIGNvbG9yOiAnIzU4ZjJhOCcgfSkuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoMTEpO1xuICAgIHRoaXMudHh0R3JhcGhSaWdodCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1ZFTlVTJywgeyAuLi5mb250TGFiZWwsIGZvbnRTaXplOiAnMTFweCcsIGNvbG9yOiAnI2ZmN2Q2YicgfSkuc2V0T3JpZ2luKDEsIDEpLnNldERlcHRoKDExKTtcblxuICAgIHRoaXMudHh0UGxhbmV0VGFnID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywgeyAuLi5mb250TGFiZWwsIGZvbnRTaXplOiAnMTNweCcsIGNvbG9yOiAnI2VlZjdmZicgfSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMTEpO1xuICAgIHRoaXMudHh0U3RhclRhZyA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHsgLi4uZm9udExhYmVsLCBmb250U2l6ZTogJzEycHgnLCBjb2xvcjogJyNmZmUzOTQnIH0pLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDExKTtcblxuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgICAgdGhpcy5yZXNpemVIYW5kbGVyID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uUmVhZHkoKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gQ292ZXItc2NhbGUgYmFja2dyb3VuZFxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC41KS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIGNvbnN0IHBvcnRyYWl0ID0gaCA+IHcgKiAxLjA1O1xuICAgIGNvbnN0IHNob3J0TGFuZHNjYXBlID0gaCA8IDUwMDtcbiAgICB0aGlzLmlzQ29tcGFjdCA9IHBvcnRyYWl0IHx8IHcgPCA4NjA7XG5cbiAgICAvLyBTYWZlIHZlcnRpY2FsIHBsYXkgem9uZSBiZXR3ZWVuIHRvcCBIVUQgYW5kIGJvdHRvbSBjb250cm9sIGRlY2tcbiAgICBjb25zdCB0b3BTYWZlID0gc2hvcnRMYW5kc2NhcGUgPyA1OCA6IHBvcnRyYWl0ID8gMTA4IDogNzg7XG4gICAgY29uc3QgYm90dG9tU2FmZSA9IHNob3J0TGFuZHNjYXBlID8gOTQgOiBwb3J0cmFpdCA/IDI0NSA6IDEzODtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxODAsIGggLSB0b3BTYWZlIC0gYm90dG9tU2FmZSk7XG4gICAgY29uc3QgbWlkWSA9IHRvcFNhZmUgKyBhdmFpbEggKiAwLjQ1O1xuXG4gICAgaWYgKHBvcnRyYWl0KSB7XG4gICAgICAvLyBQb3J0cmFpdCBwaG9uZTogU3RhciB0b3AtbGVmdCwgUGxhbmV0IHRvcC1jZW50ZXItcmlnaHQsIEZ1bGNydW0gYmVsb3cgcGxhbmV0LCBHcmFwaCBiZWxvdyBmdWxjcnVtXG4gICAgICB0aGlzLnN0YXJSYWRpdXMgPSBNYXRoLm1pbig0NCwgdyAqIDAuMTEpO1xuICAgICAgdGhpcy5wbGFuZXRSYWRpdXMgPSBNYXRoLm1pbig2OCwgdyAqIDAuMTcsIGF2YWlsSCAqIDAuMTgpO1xuICAgICAgdGhpcy5zdGFyWCA9IHcgKiAwLjE3O1xuICAgICAgdGhpcy5zdGFyWSA9IHRvcFNhZmUgKyB0aGlzLnBsYW5ldFJhZGl1cyArIDE2O1xuICAgICAgdGhpcy5wbGFuZXRYID0gdyAqIDAuNTY7XG4gICAgICB0aGlzLnBsYW5ldFkgPSB0aGlzLnN0YXJZO1xuXG4gICAgICB0aGlzLmZ1bGNydW1YID0gdyAqIDAuNTtcbiAgICAgIHRoaXMuZnVsY3J1bVkgPSB0aGlzLnBsYW5ldFkgKyB0aGlzLnBsYW5ldFJhZGl1cyArIDQ2O1xuICAgICAgdGhpcy5mdWxjcnVtV2lkdGggPSBNYXRoLm1pbigyNDAsIHcgKiAwLjYyKTtcblxuICAgICAgY29uc3QgZ1RvcCA9IHRoaXMuZnVsY3J1bVkgKyA0NjtcbiAgICAgIGNvbnN0IGdIID0gTWF0aC5tYXgoMTE1LCBNYXRoLm1pbigxNzUsIGggLSBib3R0b21TYWZlIC0gZ1RvcCAtIDgpKTtcbiAgICAgIHRoaXMuZ3JhcGhSZWN0ID0ge1xuICAgICAgICB4OiAxNixcbiAgICAgICAgeTogZ1RvcCxcbiAgICAgICAgdzogdyAtIDMyLFxuICAgICAgICBoOiBnSCxcbiAgICAgIH07XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIERlc2t0b3AgJiBMYW5kc2NhcGUgcGhvbmU6IFN0YXIgbGVmdCB8IFBsYW5ldCArIEZ1bGNydW0gY2VudGVyIHwgRmVlZGJhY2sgQ3VydmUgcmlnaHRcbiAgICAgIGNvbnN0IGdyYXBoVyA9IE1hdGgubWluKDM2MCwgTWF0aC5tYXgoMjIwLCB3ICogMC4yOSkpO1xuICAgICAgY29uc3QgZ3JhcGhIID0gTWF0aC5taW4oMjMwLCBNYXRoLm1heCgxMzUsIGF2YWlsSCAqIDAuNTQpKTtcbiAgICAgIHRoaXMuZ3JhcGhSZWN0ID0ge1xuICAgICAgICB4OiB3IC0gZ3JhcGhXIC0gMjIsXG4gICAgICAgIHk6IHRvcFNhZmUgKyAxMCxcbiAgICAgICAgdzogZ3JhcGhXLFxuICAgICAgICBoOiBncmFwaEgsXG4gICAgICB9O1xuXG4gICAgICBjb25zdCBzdGFnZVcgPSB0aGlzLmdyYXBoUmVjdC54IC0gMjQ7XG4gICAgICB0aGlzLnN0YXJSYWRpdXMgPSBNYXRoLm1pbig2OCwgc3RhZ2VXICogMC4xLCBhdmFpbEggKiAwLjE3KTtcbiAgICAgIHRoaXMucGxhbmV0UmFkaXVzID0gTWF0aC5taW4oMTA0LCBzdGFnZVcgKiAwLjE2NSwgYXZhaWxIICogMC4yNSk7XG5cbiAgICAgIHRoaXMuc3RhclggPSBNYXRoLm1heCh0aGlzLnN0YXJSYWRpdXMgKyAyNCwgc3RhZ2VXICogMC4xOCk7XG4gICAgICB0aGlzLnN0YXJZID0gbWlkWSAtIGF2YWlsSCAqIDAuMDY7XG5cbiAgICAgIHRoaXMucGxhbmV0WCA9IHN0YWdlVyAqIDAuNTc7XG4gICAgICB0aGlzLnBsYW5ldFkgPSBtaWRZIC0gYXZhaWxIICogMC4wODtcblxuICAgICAgdGhpcy5mdWxjcnVtWCA9IHRoaXMucGxhbmV0WDtcbiAgICAgIHRoaXMuZnVsY3J1bVkgPSB0aGlzLnBsYW5ldFkgKyB0aGlzLnBsYW5ldFJhZGl1cyArIChzaG9ydExhbmRzY2FwZSA/IDM4IDogNjYpO1xuICAgICAgdGhpcy5mdWxjcnVtV2lkdGggPSBNYXRoLm1pbigyNjAsIHN0YWdlVyAqIDAuNDYpO1xuICAgIH1cblxuICAgIHRoaXMucG9zaXRpb25DZWxlc3RpYWxTcHJpdGVzKHRoaXMuY3VycmVudFN0YXJJZCk7XG5cbiAgICB0aGlzLnR4dEdyYXBoVGl0bGUuc2V0UG9zaXRpb24odGhpcy5ncmFwaFJlY3QueCArIHRoaXMuZ3JhcGhSZWN0LncgKiAwLjUsIHRoaXMuZ3JhcGhSZWN0LnkgKyA4KTtcbiAgICB0aGlzLnR4dEdyYXBoTGVmdC5zZXRQb3NpdGlvbih0aGlzLmdyYXBoUmVjdC54ICsgMTAsIHRoaXMuZ3JhcGhSZWN0LnkgKyB0aGlzLmdyYXBoUmVjdC5oIC0gNik7XG4gICAgdGhpcy50eHRHcmFwaE1pZC5zZXRQb3NpdGlvbih0aGlzLmdyYXBoUmVjdC54ICsgdGhpcy5ncmFwaFJlY3QudyAqIDAuNDcsIHRoaXMuZ3JhcGhSZWN0LnkgKyB0aGlzLmdyYXBoUmVjdC5oIC0gNik7XG4gICAgdGhpcy50eHRHcmFwaFJpZ2h0LnNldFBvc2l0aW9uKHRoaXMuZ3JhcGhSZWN0LnggKyB0aGlzLmdyYXBoUmVjdC53IC0gMTAsIHRoaXMuZ3JhcGhSZWN0LnkgKyB0aGlzLmdyYXBoUmVjdC5oIC0gNik7XG4gICAgdGhpcy50eHRTY2FsZVRpdGxlLnNldFBvc2l0aW9uKHRoaXMuZnVsY3J1bVgsIHRoaXMuZnVsY3J1bVkgKyAodGhpcy5pc0NvbXBhY3QgPyAyNiA6IDMyKSk7XG4gIH1cblxuICBwcml2YXRlIHBvc2l0aW9uQ2VsZXN0aWFsU3ByaXRlcyhzdGFySWQ6IFN0YXJJZCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJDZmcgPSBTVEFSU1tzdGFySWRdO1xuICAgIGlmICh0aGlzLnN0YXJTcHJpdGUudGV4dHVyZS5rZXkgIT09IHN0YXJDZmcuc3ByaXRlS2V5KSB7XG4gICAgICB0aGlzLnN0YXJTcHJpdGUuc2V0VGV4dHVyZShzdGFyQ2ZnLnNwcml0ZUtleSk7XG4gICAgfVxuICAgIGNvbnN0IHNtID0gU1RBUl9NRVRBW3N0YXJDZmcuc3ByaXRlS2V5XSA/PyBTVEFSX01FVEEuc3Rhcl95ZWxsb3c7XG4gICAgY29uc3Qgc3RhclNjYWxlID0gKHRoaXMuc3RhclJhZGl1cyAqIDIpIC8gc20uYm9keVNpemU7XG4gICAgdGhpcy5zdGFyU3ByaXRlXG4gICAgICAuc2V0U2NhbGUoc3RhclNjYWxlKVxuICAgICAgLnNldFBvc2l0aW9uKFxuICAgICAgICB0aGlzLnN0YXJYICsgKDEyOCAtIHNtLmNlbnRlclgpICogc3RhclNjYWxlLFxuICAgICAgICB0aGlzLnN0YXJZICsgKDEyOCAtIHNtLmNlbnRlclkpICogc3RhclNjYWxlLFxuICAgICAgKTtcblxuICAgIHRoaXMudHh0U3RhclRhZ1xuICAgICAgLnNldFRleHQoc3RhckNmZy5zaG9ydE5hbWUudG9VcHBlckNhc2UoKSlcbiAgICAgIC5zZXRDb2xvcihzdGFyQ2ZnLmNvbG9ySGV4KVxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMuc3RhclgsIHRoaXMuc3RhclkgKyB0aGlzLnN0YXJSYWRpdXMgKyAxNik7XG5cbiAgICBjb25zdCBhbGlnblBsYW5ldCA9IChpbWc6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZSwga2V5OiBzdHJpbmcpID0+IHtcbiAgICAgIGNvbnN0IG0gPSBQTEFORVRfTUVUQVtrZXldO1xuICAgICAgY29uc3Qgc2MgPSAodGhpcy5wbGFuZXRSYWRpdXMgKiAyKSAvIG0uYm9keVNpemU7XG4gICAgICBpbWdcbiAgICAgICAgLnNldFNjYWxlKHNjKVxuICAgICAgICAuc2V0UG9zaXRpb24oXG4gICAgICAgICAgdGhpcy5wbGFuZXRYICsgKDI1NiAtIG0uY2VudGVyWCkgKiBzYyxcbiAgICAgICAgICB0aGlzLnBsYW5ldFkgKyAoMjU2IC0gbS5jZW50ZXJZKSAqIHNjLFxuICAgICAgICApO1xuICAgIH07XG5cbiAgICBhbGlnblBsYW5ldCh0aGlzLnBsYW5ldEhhYiwgJ3BsYW5ldF9oYWJpdGFibGUnKTtcbiAgICBhbGlnblBsYW5ldCh0aGlzLnBsYW5ldFNub3csICdwbGFuZXRfc25vd2JhbGwnKTtcbiAgICBhbGlnblBsYW5ldCh0aGlzLnBsYW5ldFZlbnVzLCAncGxhbmV0X3ZlbnVzJyk7XG5cbiAgICB0aGlzLnR4dFBsYW5ldFRhZy5zZXRQb3NpdGlvbih0aGlzLnBsYW5ldFgsIHRoaXMucGxhbmV0WSAtIHRoaXMucGxhbmV0UmFkaXVzIC0gMTYpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMuYW5pbVRpbWUgKz0gZHQ7XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uVGljayhkdCk7XG5cbiAgICBjb25zdCBzdGF0ZSA9IHRoaXMuY2FsbGJhY2tzPy5nZXRTdGF0ZSgpO1xuICAgIGlmICghc3RhdGUpIHJldHVybjtcblxuICAgIGlmIChzdGF0ZS5zdGFyLmlkICE9PSB0aGlzLmN1cnJlbnRTdGFySWQpIHtcbiAgICAgIHRoaXMuY3VycmVudFN0YXJJZCA9IHN0YXRlLnN0YXIuaWQ7XG4gICAgICB0aGlzLnBvc2l0aW9uQ2VsZXN0aWFsU3ByaXRlcyh0aGlzLmN1cnJlbnRTdGFySWQpO1xuICAgIH1cblxuICAgIGNvbnN0IHsgc3RhciwgZGlhbHMsIHNuYXBzaG90LCBsb2dnZWRQb2ludHMgfSA9IHN0YXRlO1xuXG4gICAgLy8gQ3Jvc3MtZmFkZSBwbGFuZXQgc3RhdGVzIHNtb290aGx5XG4gICAgY29uc3Qgc25vd0FscGhhID0gUGhhc2VyLk1hdGguQ2xhbXAoKHNuYXBzaG90LmljZUZyYWN0aW9uIC0gMC4xNCkgLyAwLjgyLCAwLCAxKTtcbiAgICBjb25zdCB2ZW51c0FscGhhID0gUGhhc2VyLk1hdGguQ2xhbXAoKHNuYXBzaG90LnZhcG9yRnJhY3Rpb24gLSAwLjE4KSAvIDAuNzgsIDAsIDEpO1xuICAgIHRoaXMucGxhbmV0U25vdy5zZXRBbHBoYShzbm93QWxwaGEpO1xuICAgIHRoaXMucGxhbmV0VmVudXMuc2V0QWxwaGEodmVudXNBbHBoYSk7XG5cbiAgICAvLyBTdWJ0bGUgYnJlYXRoaW5nIC8gcm90YXRpb24gZmVlbCBvbiBzdGFyICYgcGxhbmV0XG4gICAgY29uc3Qgc3RhclB1bHNlID0gMSArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAyLjIpICogMC4wMjU7XG4gICAgY29uc3Qgc20gPSBTVEFSX01FVEFbc3Rhci5zcHJpdGVLZXldID8/IFNUQVJfTUVUQS5zdGFyX3llbGxvdztcbiAgICBjb25zdCBiYXNlU3RhclNjYWxlID0gKHRoaXMuc3RhclJhZGl1cyAqIDIpIC8gc20uYm9keVNpemU7XG4gICAgdGhpcy5zdGFyU3ByaXRlLnNldFNjYWxlKGJhc2VTdGFyU2NhbGUgKiBzdGFyUHVsc2UpO1xuXG4gICAgLy8gUGxhbmV0IHRhZ1xuICAgIGNvbnN0IGljZVBjdCA9IE1hdGgucm91bmQoc25hcHNob3QuaWNlRnJhY3Rpb24gKiAxMDApO1xuICAgIGNvbnN0IHN0ZWFtUGN0ID0gTWF0aC5yb3VuZChzbmFwc2hvdC52YXBvckZyYWN0aW9uICogMTAwKTtcbiAgICB0aGlzLnR4dFBsYW5ldFRhZy5zZXRUZXh0KGBJY2UgJHtpY2VQY3R9JSAgXHUyMDIyICBTdGVhbSAke3N0ZWFtUGN0fSUgIFx1MjAyMiAgQWxiZWRvICR7TWF0aC5yb3VuZChzbmFwc2hvdC5lZmZlY3RpdmVBbGJlZG8gKiAxMDApfSVgKTtcblxuICAgIC8vIFNwYXduIGFtYmllbnQgaWNlIGNyeXN0YWxzIG9yIHN0ZWFtIHB1ZmZzXG4gICAgdGhpcy51cGRhdGVQYXJ0aWNsZXMoZHQsIHNuYXBzaG90KTtcblxuICAgIC8vIFJlZHJhdyB2ZWN0b3IgZW5lcmd5IGZsb3dzLCBiYWxhbmNlIHNjYWxlIGZ1bGNydW0sIGFuZCBsaXZlIGZlZWRiYWNrIGN1cnZlXG4gICAgdGhpcy5nZnhCYWNrLmNsZWFyKCk7XG4gICAgdGhpcy5nZnhGcm9udC5jbGVhcigpO1xuXG4gICAgdGhpcy5kcmF3RW5lcmd5QmVhbXMoc3Rhciwgc25hcHNob3QpO1xuICAgIHRoaXMuZHJhd1BsYW5ldEF1cmEoc25hcHNob3QpO1xuICAgIHRoaXMuZHJhd1BhcnRpY2xlcygpO1xuICAgIHRoaXMuZHJhd0JhbGFuY2VGdWxjcnVtKHNuYXBzaG90KTtcbiAgICB0aGlzLmRyYXdGZWVkYmFja0dyYXBoKHN0YXIsIGRpYWxzLCBzbmFwc2hvdCwgbG9nZ2VkUG9pbnRzKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGFydGljbGVzKGR0OiBudW1iZXIsIHNuYXA6IENsaW1hdGVTbmFwc2hvdCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhcnRpY2xlcy5sZW5ndGggPCAzNikge1xuICAgICAgaWYgKHNuYXAuaWNlRnJhY3Rpb24gPiAwLjM1ICYmIE1hdGgucmFuZG9tKCkgPCBkdCAqIDEwICogc25hcC5pY2VGcmFjdGlvbikge1xuICAgICAgICBjb25zdCBhbmcgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICAgIGNvbnN0IHIgPSB0aGlzLnBsYW5ldFJhZGl1cyAqICgwLjg1ICsgTWF0aC5yYW5kb20oKSAqIDAuMjUpO1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICB4OiB0aGlzLnBsYW5ldFggKyBNYXRoLmNvcyhhbmcpICogcixcbiAgICAgICAgICB5OiB0aGlzLnBsYW5ldFkgKyBNYXRoLnNpbihhbmcpICogcixcbiAgICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIDE0LFxuICAgICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogMTQgLSA0LFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogMS40ICsgTWF0aC5yYW5kb20oKSAqIDAuOCxcbiAgICAgICAgICBzaXplOiAyLjUgKyBNYXRoLnJhbmRvbSgpICogMi41LFxuICAgICAgICAgIGtpbmQ6ICdpY2UnLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIGlmIChzbmFwLnZhcG9yRnJhY3Rpb24gPiAwLjMgJiYgTWF0aC5yYW5kb20oKSA8IGR0ICogMTIgKiBzbmFwLnZhcG9yRnJhY3Rpb24pIHtcbiAgICAgICAgY29uc3QgYW5nID0gLU1hdGguUEkgKiAwLjg1ICsgTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAwLjc7XG4gICAgICAgIGNvbnN0IHIgPSB0aGlzLnBsYW5ldFJhZGl1cyAqIDAuOTI7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICAgIHg6IHRoaXMucGxhbmV0WCArIE1hdGguY29zKGFuZykgKiByLFxuICAgICAgICAgIHk6IHRoaXMucGxhbmV0WSArIE1hdGguc2luKGFuZykgKiByLFxuICAgICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogMTggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMCxcbiAgICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIDE4IC0gMTAsXG4gICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICBtYXhMaWZlOiAxLjIgKyBNYXRoLnJhbmRvbSgpICogMC44LFxuICAgICAgICAgIHNpemU6IDQgKyBNYXRoLnJhbmRvbSgpICogNSxcbiAgICAgICAgICBraW5kOiAnc3RlYW0nLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BhcnRpY2xlcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5zaW4oKHAubGlmZSAvIHAubWF4TGlmZSkgKiBNYXRoLlBJKTtcbiAgICAgIGlmIChwLmtpbmQgPT09ICdpY2UnKSB7XG4gICAgICAgIHRoaXMuZ2Z4RnJvbnQuZmlsbFN0eWxlKDB4OWZmNmZmLCBhbHBoYSAqIDAuOCk7XG4gICAgICAgIHRoaXMuZ2Z4RnJvbnQuZmlsbENpcmNsZShwLngsIHAueSwgcC5zaXplKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZ2Z4RnJvbnQuZmlsbFN0eWxlKDB4ZmZhNDViLCBhbHBoYSAqIDAuNDgpO1xuICAgICAgICB0aGlzLmdmeEZyb250LmZpbGxDaXJjbGUocC54LCBwLnksIHAuc2l6ZSAqICgxICsgcC5saWZlICogMC41KSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RW5lcmd5QmVhbXMoc3RhcjogU3RhckNvbmZpZywgc25hcDogQ2xpbWF0ZVNuYXBzaG90KTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZ2Z4QmFjaztcblxuICAgIC8vIDEuIEluY29taW5nIFN1bmxpZ2h0IFJheXMgZnJvbSBTdGFyIC0+IFBsYW5ldFxuICAgIGNvbnN0IHJheUNvdW50ID0gNTtcbiAgICBjb25zdCBkeCA9IHRoaXMucGxhbmV0WCAtIHRoaXMuc3Rhclg7XG4gICAgY29uc3QgZHkgPSB0aGlzLnBsYW5ldFkgLSB0aGlzLnN0YXJZO1xuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgY29uc3QgbnggPSBkeCAvIE1hdGgubWF4KDEsIGRpc3QpO1xuICAgIGNvbnN0IG55ID0gZHkgLyBNYXRoLm1heCgxLCBkaXN0KTtcbiAgICBjb25zdCBweCA9IC1ueTtcbiAgICBjb25zdCBweSA9IG54O1xuXG4gICAgY29uc3Qgc29sYXJTdHJlbmd0aCA9IFBoYXNlci5NYXRoLkNsYW1wKHNuYXAuaW5jb21pbmdTb2xhcldtMiAvIDQyMCwgMC4zNSwgMS4yKTtcbiAgICBjb25zdCBzdGFydERpc3QgPSB0aGlzLnN0YXJSYWRpdXMgKiAwLjk7XG4gICAgY29uc3QgZW5kRGlzdCA9IGRpc3QgLSB0aGlzLnBsYW5ldFJhZGl1cyAqIDAuOTY7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHJheUNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IG9mZnNldEZyYWMgPSAoaSAvIChyYXlDb3VudCAtIDEpIC0gMC41KSAqIDEuMjU7XG4gICAgICBjb25zdCBvZmYgPSBvZmZzZXRGcmFjICogdGhpcy5wbGFuZXRSYWRpdXMgKiAwLjc7XG4gICAgICBjb25zdCBzeCA9IHRoaXMuc3RhclggKyBueCAqIHN0YXJ0RGlzdCArIHB4ICogb2ZmICogMC40NTtcbiAgICAgIGNvbnN0IHN5ID0gdGhpcy5zdGFyWSArIG55ICogc3RhcnREaXN0ICsgcHkgKiBvZmYgKiAwLjQ1O1xuICAgICAgY29uc3QgZXggPSB0aGlzLnN0YXJYICsgbnggKiBlbmREaXN0ICsgcHggKiBvZmY7XG4gICAgICBjb25zdCBleSA9IHRoaXMuc3RhclkgKyBueSAqIGVuZERpc3QgKyBweSAqIG9mZjtcblxuICAgICAgZy5saW5lU3R5bGUoMiArIHNvbGFyU3RyZW5ndGggKiAyLjUsIHN0YXIuY29sb3JJbnQsIDAuMjQgKiBzb2xhclN0cmVuZ3RoKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhzeCwgc3kpO1xuICAgICAgZy5saW5lVG8oZXgsIGV5KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBBbmltYXRlZCBsaWdodCBwdWxzZSB0cmF2ZWxpbmcgYWxvbmcgdGhlIHJheVxuICAgICAgY29uc3QgcGhhc2UgPSAodGhpcy5hbmltVGltZSAqIDAuODUgKyBpICogMC4yMSkgJSAxO1xuICAgICAgY29uc3QgYnggPSBQaGFzZXIuTWF0aC5MaW5lYXIoc3gsIGV4LCBwaGFzZSk7XG4gICAgICBjb25zdCBieSA9IFBoYXNlci5NYXRoLkxpbmVhcihzeSwgZXksIHBoYXNlKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjcyICogc29sYXJTdHJlbmd0aCk7XG4gICAgICBnLmZpbGxDaXJjbGUoYngsIGJ5LCAyLjUgKyBzb2xhclN0cmVuZ3RoICogMS41KTtcbiAgICB9XG5cbiAgICAvLyAyLiBSZWZsZWN0ZWQgQWxiZWRvIEJlYW1zIGJvdW5jaW5nIG9mZiB0aGUgcGxhbmV0J3Mgc3VubGl0IHNpZGVcbiAgICBjb25zdCBhbGJlZG9Qb3dlciA9IFBoYXNlci5NYXRoLkNsYW1wKHNuYXAuZWZmZWN0aXZlQWxiZWRvLCAwLjEsIDAuOSk7XG4gICAgY29uc3QgYm91bmNlQ291bnQgPSAzO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYm91bmNlQ291bnQ7IGkrKykge1xuICAgICAgY29uc3Qgc3ByZWFkID0gKGkgLSAxKSAqIDAuNTI7XG4gICAgICBjb25zdCBoaXRYID0gdGhpcy5wbGFuZXRYIC0gbnggKiB0aGlzLnBsYW5ldFJhZGl1cyAqIDAuOTUgKyBweCAqIHNwcmVhZCAqIHRoaXMucGxhbmV0UmFkaXVzICogMC41NTtcbiAgICAgIGNvbnN0IGhpdFkgPSB0aGlzLnBsYW5ldFkgLSBueSAqIHRoaXMucGxhbmV0UmFkaXVzICogMC45NSArIHB5ICogc3ByZWFkICogdGhpcy5wbGFuZXRSYWRpdXMgKiAwLjU1O1xuICAgICAgY29uc3QgYm91bmNlQW5nbGUgPSBNYXRoLmF0YW4yKC1ueSwgLW54KSArIChzcHJlYWQgPj0gMCA/IDAuODUgOiAtMC44NSkgKyBzcHJlYWQgKiAwLjM1O1xuICAgICAgY29uc3QgbGVuID0gMzQgKyBhbGJlZG9Qb3dlciAqIDY4O1xuICAgICAgY29uc3QgYnggPSBoaXRYICsgTWF0aC5jb3MoYm91bmNlQW5nbGUpICogbGVuO1xuICAgICAgY29uc3QgYnkgPSBoaXRZICsgTWF0aC5zaW4oYm91bmNlQW5nbGUpICogbGVuO1xuXG4gICAgICB0aGlzLmdmeEZyb250LmxpbmVTdHlsZSgxLjggKyBhbGJlZG9Qb3dlciAqIDIuNiwgMHg3ZWYyZmYsIDAuMjUgKyBhbGJlZG9Qb3dlciAqIDAuNik7XG4gICAgICB0aGlzLmdmeEZyb250LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5nZnhGcm9udC5tb3ZlVG8oaGl0WCwgaGl0WSk7XG4gICAgICB0aGlzLmdmeEZyb250LmxpbmVUbyhieCwgYnkpO1xuICAgICAgdGhpcy5nZnhGcm9udC5zdHJva2VQYXRoKCk7XG5cbiAgICAgIGNvbnN0IHQgPSAodGhpcy5hbmltVGltZSAqIDEuMSArIGkgKiAwLjMzKSAlIDE7XG4gICAgICB0aGlzLmdmeEZyb250LmZpbGxTdHlsZSgweGM2ZmJmZiwgMC44NSAqIGFsYmVkb1Bvd2VyKTtcbiAgICAgIHRoaXMuZ2Z4RnJvbnQuZmlsbENpcmNsZShcbiAgICAgICAgUGhhc2VyLk1hdGguTGluZWFyKGhpdFgsIGJ4LCB0KSxcbiAgICAgICAgUGhhc2VyLk1hdGguTGluZWFyKGhpdFksIGJ5LCB0KSxcbiAgICAgICAgMi41LFxuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyAzLiBPdXRnb2luZyBJbmZyYXJlZCBIZWF0IHZzLiBUcmFwcGVkIEdyZWVuaG91c2UgTG9vcHMgb24gdGhlIHJpZ2h0L291dGVyIGxpbWJcbiAgICBjb25zdCBpckVzY2FwaW5nID0gUGhhc2VyLk1hdGguQ2xhbXAoc25hcC5vdXRnb2luZ0lyV20yIC8gMzAwLCAwLjIsIDEuMSk7XG4gICAgY29uc3QgdHJhcFJhdGlvID0gUGhhc2VyLk1hdGguQ2xhbXAoc25hcC52YXBvckZyYWN0aW9uLCAwLjA1LCAxLjApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSAtMC43NSArIGkgKiAwLjU7XG4gICAgICBjb25zdCBzeCA9IHRoaXMucGxhbmV0WCArIE1hdGguY29zKGFuZykgKiAodGhpcy5wbGFuZXRSYWRpdXMgKiAxLjA0KTtcbiAgICAgIGNvbnN0IHN5ID0gdGhpcy5wbGFuZXRZICsgTWF0aC5zaW4oYW5nKSAqICh0aGlzLnBsYW5ldFJhZGl1cyAqIDEuMDQpO1xuICAgICAgY29uc3QgbGVuID0gMzIgKyBpckVzY2FwaW5nICogNDYgKiAoMSAtIHRyYXBSYXRpbyAqIDAuNDUpO1xuICAgICAgY29uc3QgZXggPSB0aGlzLnBsYW5ldFggKyBNYXRoLmNvcyhhbmcpICogKHRoaXMucGxhbmV0UmFkaXVzICogMS4wNCArIGxlbik7XG4gICAgICBjb25zdCBleSA9IHRoaXMucGxhbmV0WSArIE1hdGguc2luKGFuZykgKiAodGhpcy5wbGFuZXRSYWRpdXMgKiAxLjA0ICsgbGVuKTtcblxuICAgICAgY29uc3QgaXJDb2xvciA9IHRyYXBSYXRpbyA+IDAuNTUgPyAweGZmNjI0NyA6IDB4ZmZiMzZiO1xuICAgICAgdGhpcy5nZnhGcm9udC5saW5lU3R5bGUoMiwgaXJDb2xvciwgMC40NSArIGlyRXNjYXBpbmcgKiAwLjM1KTtcbiAgICAgIHRoaXMuZ2Z4RnJvbnQuYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLmdmeEZyb250Lm1vdmVUbyhzeCwgc3kpO1xuICAgICAgdGhpcy5nZnhGcm9udC5saW5lVG8oZXgsIGV5KTtcbiAgICAgIHRoaXMuZ2Z4RnJvbnQuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBXaGVuIHN0ZWFtIHRyYXBzIGhlYXQsIHNob3cgY3VydmVkIGJvdW5jZS1iYWNrIGFyYyB0b3dhcmQgcGxhbmV0XG4gICAgICBpZiAodHJhcFJhdGlvID4gMC4zMikge1xuICAgICAgICB0aGlzLmdmeEZyb250LmxpbmVTdHlsZSgxLjgsIDB4ZmY0ZjVlLCB0cmFwUmF0aW8gKiAwLjY1KTtcbiAgICAgICAgdGhpcy5nZnhGcm9udC5zdHJva2VDaXJjbGUoZXgsIGV5LCA0ICsgdHJhcFJhdGlvICogNCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGxhbmV0QXVyYShzbmFwOiBDbGltYXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5nZnhCYWNrO1xuICAgIGxldCBoYWxvQ29sb3IgPSAweDQzZTk5YjtcbiAgICBsZXQgaGFsb0FscGhhID0gMC4yMjtcbiAgICBpZiAoc25hcC5yZWdpbWUgPT09ICdzbm93YmFsbCcgfHwgc25hcC5yZWdpbWUgPT09ICdmcmVlemluZ19jbGlmZicpIHtcbiAgICAgIGhhbG9Db2xvciA9IDB4NWVlN2ZmO1xuICAgICAgaGFsb0FscGhhID0gMC4zMjtcbiAgICB9IGVsc2UgaWYgKHNuYXAucmVnaW1lID09PSAndmVudXMnIHx8IHNuYXAucmVnaW1lID09PSAnYm9pbGluZ19jbGlmZicpIHtcbiAgICAgIGhhbG9Db2xvciA9IDB4ZmY2YjQ3O1xuICAgICAgaGFsb0FscGhhID0gMC4zNjtcbiAgICB9XG5cbiAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogMy4wKSAqIDAuMDM7XG4gICAgZy5maWxsU3R5bGUoaGFsb0NvbG9yLCBoYWxvQWxwaGEgKiAwLjUpO1xuICAgIGcuZmlsbENpcmNsZSh0aGlzLnBsYW5ldFgsIHRoaXMucGxhbmV0WSwgdGhpcy5wbGFuZXRSYWRpdXMgKiAxLjI0ICogcHVsc2UpO1xuICAgIGcubGluZVN0eWxlKDIsIGhhbG9Db2xvciwgaGFsb0FscGhhICogMS40KTtcbiAgICBnLnN0cm9rZUNpcmNsZSh0aGlzLnBsYW5ldFgsIHRoaXMucGxhbmV0WSwgdGhpcy5wbGFuZXRSYWRpdXMgKiAxLjEyICogcHVsc2UpO1xuXG4gICAgLy8gSGFiaXRhYmxlIHN0cmVhayByaW5nIGFyb3VuZCBwbGFuZXQgd2hlbiB3YWxraW5nIHRoZSByaWRnZVxuICAgIGlmIChzbmFwLmhhYml0YWJsZVN0cmVha1NlYyA+IDAuMikge1xuICAgICAgY29uc3QgZnJhYyA9IE1hdGgubWluKDEsIHNuYXAuaGFiaXRhYmxlU3RyZWFrU2VjIC8gOC4wKTtcbiAgICAgIHRoaXMuZ2Z4RnJvbnQubGluZVN0eWxlKDQsIDB4NDNlOTliLCAwLjkpO1xuICAgICAgdGhpcy5nZnhGcm9udC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMuZ2Z4RnJvbnQuYXJjKFxuICAgICAgICB0aGlzLnBsYW5ldFgsXG4gICAgICAgIHRoaXMucGxhbmV0WSxcbiAgICAgICAgdGhpcy5wbGFuZXRSYWRpdXMgKiAxLjE3LFxuICAgICAgICAtTWF0aC5QSSAvIDIsXG4gICAgICAgIC1NYXRoLlBJIC8gMiArIE1hdGguUEkgKiAyICogZnJhYyxcbiAgICAgICAgZmFsc2UsXG4gICAgICApO1xuICAgICAgdGhpcy5nZnhGcm9udC5zdHJva2VQYXRoKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QmFsYW5jZUZ1bGNydW0oc25hcDogQ2xpbWF0ZVNuYXBzaG90KTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZ2Z4RnJvbnQ7XG4gICAgY29uc3QgY3ggPSB0aGlzLmZ1bGNydW1YO1xuICAgIGNvbnN0IGN5ID0gdGhpcy5mdWxjcnVtWTtcbiAgICBjb25zdCBoYWxmVyA9IHRoaXMuZnVsY3J1bVdpZHRoICogMC41O1xuXG4gICAgLy8gVGlsdCBiZWFtOiBwb3NpdGl2ZSBuZXRGbHV4IChtb3JlIHN1biBpbiB0aGFuIGhlYXQgb3V0KSB0aWx0cyByaWdodCAodG93YXJkIGhvdC9WZW51cyk7XG4gICAgLy8gbmVnYXRpdmUgbmV0Rmx1eCB0aWx0cyBsZWZ0ICh0b3dhcmQgY29sZC9Tbm93YmFsbCkuXG4gICAgY29uc3QgdGFyZ2V0QW5nbGUgPSBQaGFzZXIuTWF0aC5DbGFtcCgoc25hcC5uZXRGbHV4V20yIC8gMTEwKSAqIDAuMjQsIC0wLjI0LCAwLjI0KTtcbiAgICB0aGlzLmJlYW1BbmdsZSArPSAodGFyZ2V0QW5nbGUgLSB0aGlzLmJlYW1BbmdsZSkgKiAwLjEyO1xuXG4gICAgY29uc3QgYmFsYW5jZWQgPSBNYXRoLmFicyhzbmFwLm5ldEZsdXhXbTIpIDwgOSAmJiBzbmFwLnJlZ2ltZSA9PT0gJ2hhYml0YWJsZSc7XG4gICAgY29uc3QgYmVhbUNvbG9yID0gYmFsYW5jZWRcbiAgICAgID8gMHg0M2U5OWJcbiAgICAgIDogc25hcC5uZXRGbHV4V20yIDwgMFxuICAgICAgPyAweDVlZTdmZlxuICAgICAgOiAweGZmN2I0NztcblxuICAgIC8vIEZ1bGNydW0gdHJpYW5nbGUgYmFzZVxuICAgIGcuZmlsbFN0eWxlKDB4MTYyOTRhLCAwLjk1KTtcbiAgICBnLmxpbmVTdHlsZSgyLCBiZWFtQ29sb3IsIDAuOSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhjeCwgY3kpO1xuICAgIGcubGluZVRvKGN4IC0gMTgsIGN5ICsgMjApO1xuICAgIGcubGluZVRvKGN4ICsgMTgsIGN5ICsgMjApO1xuICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgZy5maWxsUGF0aCgpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gVGlsdGVkIGJhbGFuY2UgYmVhbVxuICAgIGNvbnN0IGx4ID0gY3ggLSBNYXRoLmNvcyh0aGlzLmJlYW1BbmdsZSkgKiBoYWxmVztcbiAgICBjb25zdCBseSA9IGN5IC0gTWF0aC5zaW4odGhpcy5iZWFtQW5nbGUpICogaGFsZlc7XG4gICAgY29uc3QgcnggPSBjeCArIE1hdGguY29zKHRoaXMuYmVhbUFuZ2xlKSAqIGhhbGZXO1xuICAgIGNvbnN0IHJ5ID0gY3kgKyBNYXRoLnNpbih0aGlzLmJlYW1BbmdsZSkgKiBoYWxmVztcblxuICAgIGcubGluZVN0eWxlKDUsIGJlYW1Db2xvciwgMC45NSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhseCwgbHkpO1xuICAgIGcubGluZVRvKHJ4LCByeSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBQaXZvdCBodWJcbiAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMSk7XG4gICAgZy5maWxsQ2lyY2xlKGN4LCBjeSwgNSk7XG5cbiAgICAvLyBMZWZ0ICYgUmlnaHQgYmFsYW5jZSBwYW5zXG4gICAgZy5maWxsU3R5bGUoMHgwYjE3MzAsIDAuOSk7XG4gICAgZy5saW5lU3R5bGUoMiwgMHhmZmQxNjYsIDAuODUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGx4IC0gNDYsIGx5IC0gMzIsIDkyLCAzMCwgOCk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChseCAtIDQ2LCBseSAtIDMyLCA5MiwgMzAsIDgpO1xuXG4gICAgZy5maWxsU3R5bGUoMHgwYjE3MzAsIDAuOSk7XG4gICAgZy5saW5lU3R5bGUoMiwgMHg1ZWU3ZmYsIDAuODUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHJ4IC0gNDYsIHJ5IC0gMzIsIDkyLCAzMCwgOCk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChyeCAtIDQ2LCByeSAtIDMyLCA5MiwgMzAsIDgpO1xuXG4gICAgdGhpcy50eHRQYW5MZWZ0XG4gICAgICAuc2V0VGV4dChgSU4gJHtNYXRoLnJvdW5kKHNuYXAuYWJzb3JiZWRTb2xhcldtMil9IFcvbVx1MDBCMmApXG4gICAgICAuc2V0UG9zaXRpb24obHgsIGx5IC0gMTcpO1xuICAgIHRoaXMudHh0UGFuUmlnaHRcbiAgICAgIC5zZXRUZXh0KGBPVVQgJHtNYXRoLnJvdW5kKHNuYXAub3V0Z29pbmdJcldtMil9IFcvbVx1MDBCMmApXG4gICAgICAuc2V0UG9zaXRpb24ocngsIHJ5IC0gMTcpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RmVlZGJhY2tHcmFwaChcbiAgICBzdGFyOiBTdGFyQ29uZmlnLFxuICAgIGRpYWxzOiBDbGltYXRlRGlhbHMsXG4gICAgc25hcDogQ2xpbWF0ZVNuYXBzaG90LFxuICAgIGxvZ2dlZFBvaW50czogTG9nZ2VkRGF0YVBvaW50W10sXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmdmeEZyb250O1xuICAgIGNvbnN0IHsgeCwgeSwgdywgaCB9ID0gdGhpcy5ncmFwaFJlY3Q7XG5cbiAgICAvLyBQYW5lbCBiYWNrZHJvcFxuICAgIGcuZmlsbFN0eWxlKDB4MDgxMjI2LCAwLjg0KTtcbiAgICBnLmxpbmVTdHlsZSgxLjUsIDB4NGY4NGM0LCAwLjUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHgsIHksIHcsIGgsIDE0KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHgsIHksIHcsIGgsIDE0KTtcblxuICAgIGNvbnN0IHBhZEwgPSAxNDtcbiAgICBjb25zdCBwYWRSID0gMTQ7XG4gICAgY29uc3QgcGFkVCA9IDMwO1xuICAgIGNvbnN0IHBhZEIgPSAyNjtcbiAgICBjb25zdCBweCA9IHggKyBwYWRMO1xuICAgIGNvbnN0IHB5ID0geSArIHBhZFQ7XG4gICAgY29uc3QgcHcgPSB3IC0gcGFkTCAtIHBhZFI7XG4gICAgY29uc3QgcGggPSBoIC0gcGFkVCAtIHBhZEI7XG5cbiAgICBjb25zdCBtYXBYID0gKHRlbXBDOiBudW1iZXIpID0+IHB4ICsgUGhhc2VyLk1hdGguQ2xhbXAoKHRlbXBDICsgNzApIC8gMjEwLCAwLCAxKSAqIHB3O1xuICAgIGNvbnN0IG1hcFkgPSAoZmx1eDogbnVtYmVyKSA9PiBweSArIHBoICogMC41IC0gUGhhc2VyLk1hdGguQ2xhbXAoZmx1eCAvIDE2MCwgLTEsIDEpICogKHBoICogMC40NSk7XG5cbiAgICAvLyBab25lIGJhbmRzOiBTbm93YmFsbCAoPDBcdTAwQjBDKSwgSGFiaXRhYmxlICgwLi40Mlx1MDBCMEMpLCBSdW5hd2F5IFZlbnVzICg+NDJcdTAwQjBDKVxuICAgIGNvbnN0IHhGcmVlemUgPSBtYXBYKDApO1xuICAgIGNvbnN0IHhCb2lsID0gbWFwWCg0Mik7XG4gICAgZy5maWxsU3R5bGUoMHg1ZWU3ZmYsIDAuMTEpO1xuICAgIGcuZmlsbFJlY3QocHgsIHB5LCB4RnJlZXplIC0gcHgsIHBoKTtcbiAgICBnLmZpbGxTdHlsZSgweDQzZTk5YiwgMC4xMyk7XG4gICAgZy5maWxsUmVjdCh4RnJlZXplLCBweSwgeEJvaWwgLSB4RnJlZXplLCBwaCk7XG4gICAgZy5maWxsU3R5bGUoMHhmZjZiNDcsIDAuMTIpO1xuICAgIGcuZmlsbFJlY3QoeEJvaWwsIHB5LCBweCArIHB3IC0geEJvaWwsIHBoKTtcblxuICAgIC8vIFplcm8gbmV0LWZsdXggZXF1aWxpYnJpdW0gYXhpc1xuICAgIGNvbnN0IHplcm9ZID0gbWFwWSgwKTtcbiAgICBnLmxpbmVTdHlsZSgxLjUsIDB4ZmZmZmZmLCAwLjM1KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKHB4LCB6ZXJvWSk7XG4gICAgZy5saW5lVG8ocHggKyBwdywgemVyb1kpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gU2FtcGxlICYgZHJhdyBsaXZlIGZlZWRiYWNrIGN1cnZlXG4gICAgY29uc3QgY3VydmUgPSBzYW1wbGVGZWVkYmFja0N1cnZlKGRpYWxzLCBzdGFyLCA0NCk7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCBjdXJ2ZS5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgYSA9IGN1cnZlW2kgLSAxXTtcbiAgICAgIGNvbnN0IGIgPSBjdXJ2ZVtpXTtcbiAgICAgIGNvbnN0IHNlZ0NvbG9yID1cbiAgICAgICAgYi50ZW1wQyA8IDAgPyAweDVlZTdmZiA6IGIudGVtcEMgPD0gNDIgPyAweDQzZTk5YiA6IDB4ZmY3YjQ3O1xuICAgICAgZy5saW5lU3R5bGUoMywgc2VnQ29sb3IsIDAuOTUpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKG1hcFgoYS50ZW1wQyksIG1hcFkoYS5uZXRGbHV4V20yKSk7XG4gICAgICBnLmxpbmVUbyhtYXBYKGIudGVtcEMpLCBtYXBZKGIubmV0Rmx1eFdtMikpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gTG9nZ2VkIHNjaWVudGlmaWMgZGF0YSBwaW5zIGZvciB0aGlzIHN0YXJcbiAgICBmb3IgKGNvbnN0IHB0IG9mIGxvZ2dlZFBvaW50cykge1xuICAgICAgaWYgKHB0LnN0YXJJZCAhPT0gc3Rhci5pZCkgY29udGludWU7XG4gICAgICBjb25zdCBseCA9IG1hcFgocHQudGVtcEMpO1xuICAgICAgY29uc3QgbHkgPSB6ZXJvWTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZkMTY2LCAwLjk1KTtcbiAgICAgIGcuZmlsbFJlY3QobHggLSAzLjUsIGx5IC0gMy41LCA3LCA3KTtcbiAgICB9XG5cbiAgICAvLyBDdXJyZW50IHBsYW5ldCBtYXJrZXIgb24gdGhlIGN1cnZlXG4gICAgY29uc3QgZG90WCA9IG1hcFgoc25hcC50ZW1wQyk7XG4gICAgY29uc3QgZG90WSA9IG1hcFkoc25hcC5uZXRGbHV4V20yKTtcbiAgICBjb25zdCBkb3RDb2xvciA9XG4gICAgICBzbmFwLnJlZ2ltZSA9PT0gJ3Nub3diYWxsJyB8fCBzbmFwLnJlZ2ltZSA9PT0gJ2ZyZWV6aW5nX2NsaWZmJ1xuICAgICAgICA/IDB4NWVlN2ZmXG4gICAgICAgIDogc25hcC5yZWdpbWUgPT09ICdoYWJpdGFibGUnXG4gICAgICAgID8gMHg0M2U5OWJcbiAgICAgICAgOiAweGZmNWE1ZjtcblxuICAgIGcuZmlsbFN0eWxlKGRvdENvbG9yLCAwLjMyKTtcbiAgICBnLmZpbGxDaXJjbGUoZG90WCwgZG90WSwgMTAgKyBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogNSkgKiAyLjUpO1xuICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAxKTtcbiAgICBnLmxpbmVTdHlsZSgyLjUsIGRvdENvbG9yLCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoZG90WCwgZG90WSwgNS41KTtcbiAgICBnLnN0cm9rZUNpcmNsZShkb3RYLCBkb3RZLCA1LjUpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUge1xuICBDbGltYXRlRGlhbHMsXG4gIENsaW1hdGVTbmFwc2hvdCxcbiAgQ29uY2VwdEVudHJ5LFxuICBMb2dnZWREYXRhUG9pbnQsXG4gIFBlcnNpc3RlbnRMYWJTYXZlLFxuICBTdGFySWQsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IFNUQVJTLCBTVEFSX09SREVSIH0gZnJvbSAnLi4vZGF0YS9zdGFycyc7XG5pbXBvcnQgeyBCQURHRVMgfSBmcm9tICcuLi9kYXRhL2JhZGdlcyc7XG5pbXBvcnQgeyBDT05DRVBUUyB9IGZyb20gJy4uL2RhdGEvY29uY2VwdHMnO1xuXG5pbnRlcmZhY2UgVHV0b3JpYWxTdGVwIHtcbiAgdGl0bGU6IHN0cmluZztcbiAgYm9keTogc3RyaW5nO1xuICBhY3Rpb25IaW50OiBzdHJpbmc7XG59XG5cbmNvbnN0IFRVVE9SSUFMX1NURVBTOiBUdXRvcmlhbFN0ZXBbXSA9IFtcbiAge1xuICAgIHRpdGxlOiAnMS4gV2F0Y2ggdGhlIEJhbGFuY2UgU2NhbGUnLFxuICAgIGJvZHk6ICdZb3VyIHBsYW5ldCBzdGF5cyBsaXZhYmxlIHdoZW4gaW5jb21pbmcgc3VubGlnaHQgKGxlZnQgcGFuKSBiYWxhbmNlcyBvdXRnb2luZyBoZWF0IChyaWdodCBwYW4pLiBLZWVwIEdsb2JhbCBUZW1wIGluIHRoZSBncmVlbiBIYWJpdGFibGUgUmlkZ2UgKDBcdTAwQjBDIHRvIDQyXHUwMEIwQykuJyxcbiAgICBhY3Rpb25IaW50OiAnTG9vayBhdCB0aGUgZ2xvd2luZyBncmVlbiBkb3Qgb24gdGhlIEZlZWRiYWNrIEN1cnZlLicsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJzIuIFRlc3QgdGhlIFRpcHBpbmcgQ2xpZmZzJyxcbiAgICBib2R5OiAnVHJ5IGxvd2VyaW5nIFN0ZWxsYXIgSW5zb2xhdGlvbiBiZWxvdyA4NSUgdG8gd2F0Y2ggYnJpZ2h0IGljZSByZWZsZWN0IHN1bmxpZ2h0IGludG8gU25vd2JhbGwgRWFydGggXHUyMDE0IG9yIHJhaXNlIGl0IGFib3ZlIDExOCUgdG8gd2F0Y2ggc3RlYW0gYm9pbCBpbnRvIFJ1bmF3YXkgVmVudXMhJyxcbiAgICBhY3Rpb25IaW50OiAnRHJhZyB0aGUgU3RlbGxhciBJbnNvbGF0aW9uIHNsaWRlciB0byBleHBlcmltZW50LicsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJzMuIEluc3RhbnQgUmVzZXQgJiBFeHBlcmltZW50JyxcbiAgICBib2R5OiAnQ2xpbWF0ZSBwaHlzaWNpc3RzIHJ1biBodW5kcmVkcyBvZiB0cmlhbHMhIEhpdCBcIkluc3RhbnQgUmVzZXRcIiBhbnl0aW1lIHRvIGp1bXAgYmFjayB0byB0aGUgaGFiaXRhYmxlIHJpZGdlIGFuZCB0ZXN0IGhvdyBJY2UtQWxiZWRvIG9yIFdhdGVyLVZhcG9yIHNoaWZ0cyB0aGUgY2xpZmZzLicsXG4gICAgYWN0aW9uSGludDogJ0NsaWNrIEluc3RhbnQgUmVzZXQgb3IgYWRqdXN0IGFub3RoZXIgZGlhbC4nLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICc0LiBMb2cgRGF0YSAmIFVubG9jayBTdGFycycsXG4gICAgYm9keTogJ0NsaWNrIFwiTG9nIERhdGFcIiBuZWFyIHRoZSBmcmVlemluZyBvciBib2lsaW5nIGNsaWZmcyB0byBwaW4gdGlwcGluZyBwb2ludHMgb24geW91ciBjaGFydCwgZWFybiBTY2llbnRpZmljIERhdGEgQmFkZ2VzLCBhbmQgdW5sb2NrIFJlZCBEd2FyZiAmIEJsdWUtV2hpdGUgc3RhcnMhJyxcbiAgICBhY3Rpb25IaW50OiAnWW91IGFyZSByZWFkeSB0byBtYXAgdGhlIGhhYml0YWJsZSB6b25lIScsXG4gIH0sXG5dO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVpSGFuZGxlcnMge1xuICBvblN0YXJ0TGFiOiAoKSA9PiB2b2lkO1xuICBvbkRpYWxzQ2hhbmdlOiAoZGlhbHM6IENsaW1hdGVEaWFscywgY2hhbmdlZEtleToga2V5b2YgQ2xpbWF0ZURpYWxzKSA9PiB2b2lkO1xuICBvblJlc2V0OiAoKSA9PiB2b2lkO1xuICBvbkxvZ1BvaW50OiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdFN0YXI6IChzdGFySWQ6IFN0YXJJZCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiBib29sZWFuO1xuICBvblBhdXNlQ2hhbmdlOiAocGF1c2VkOiBib29sZWFuKSA9PiB2b2lkO1xuICBvblR1dG9yaWFsQ29tcGxldGU6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBMYWJVaSB7XG4gIHByaXZhdGUgaGFuZGxlcnM6IFVpSGFuZGxlcnM7XG5cbiAgcHJpdmF0ZSB1aUxheWVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLWxheWVyJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtbGFiJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBodWRUZW1wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10ZW1wJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIGh1ZEZsdXggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWZsdXgnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkUmVnaW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1yZWdpbWUnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhclN3aXRjaGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXItc3dpdGNoZXInKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBiYWRnZUNvdW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JhZGdlLWNvdW50JykgYXMgSFRNTFNwYW5FbGVtZW50O1xuXG4gIHByaXZhdGUgYnRuQmFkZ2VzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1iYWRnZXMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5HbG9zc2FyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ2xvc3NhcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5UdXRvcmlhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0b3JpYWwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTG9nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1sb2ctcG9pbnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXNldCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzZXQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHNsaWRlckluc29sYXRpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLWluc29sYXRpb24nKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHNsaWRlckFsYmVkbyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItYWxiZWRvJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBzbGlkZXJWYXBvciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItdmFwb3InKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHZhbEluc29sYXRpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWluc29sYXRpb24nKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsQWxiZWRvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1hbGJlZG8nKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsVmFwb3IgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXZhcG9yJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuXG4gIHByaXZhdGUgZmVlZGJhY2tCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVlZGJhY2stYmFubmVyJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgZmVlZGJhY2tUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLXRleHQnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0dXRvcmlhbENhcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtY2FyZCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIHR1dFN0ZXBMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtc3RlcC1sYWJlbCcpIGFzIEhUTUxTcGFuRWxlbWVudDtcbiAgcHJpdmF0ZSB0dXRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtdGl0bGUnKSBhcyBIVE1MSGVhZGluZ0VsZW1lbnQ7XG4gIHByaXZhdGUgdHV0Qm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtYm9keScpIGFzIEhUTUxQYXJhZ3JhcGhFbGVtZW50O1xuICBwcml2YXRlIHR1dFN0YXR1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXQtc3RhdHVzJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIGJ0blR1dE5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dC1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVHV0U2tpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LXNraXAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIG1vZGFsQmFja2Ryb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYmFja2Ryb3AnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbENvbnRlbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY29udGVudCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIHRvYXN0U2xvdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2FzdC1zbG90JykgYXMgSFRNTERpdkVsZW1lbnQ7XG5cbiAgcHVibGljIHR1dG9yaWFsU3RlcCA9IC0xO1xuICBwcml2YXRlIG1vZGFsT3BlbiA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RTYXZlUmVmOiBQZXJzaXN0ZW50TGFiU2F2ZSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKGhhbmRsZXJzOiBVaUhhbmRsZXJzKSB7XG4gICAgdGhpcy5oYW5kbGVycyA9IGhhbmRsZXJzO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmhpZGVUaXRsZSgpO1xuICAgICAgdGhpcy5oYW5kbGVycy5vblN0YXJ0TGFiKCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBlbWl0RGlhbCA9IChjaGFuZ2VkOiBrZXlvZiBDbGltYXRlRGlhbHMpID0+IHtcbiAgICAgIGNvbnN0IGRpYWxzOiBDbGltYXRlRGlhbHMgPSB7XG4gICAgICAgIGluc29sYXRpb25QY3Q6IE51bWJlcih0aGlzLnNsaWRlckluc29sYXRpb24udmFsdWUpLFxuICAgICAgICBpY2VBbGJlZG9QY3Q6IE51bWJlcih0aGlzLnNsaWRlckFsYmVkby52YWx1ZSksXG4gICAgICAgIHZhcG9yT3BhY2l0eVBjdDogTnVtYmVyKHRoaXMuc2xpZGVyVmFwb3IudmFsdWUpLFxuICAgICAgfTtcbiAgICAgIHRoaXMuc3luY0RpYWxMYWJlbHMoZGlhbHMpO1xuICAgICAgdGhpcy5oYW5kbGVycy5vbkRpYWxzQ2hhbmdlKGRpYWxzLCBjaGFuZ2VkKTtcbiAgICB9O1xuXG4gICAgdGhpcy5zbGlkZXJJbnNvbGF0aW9uLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4gZW1pdERpYWwoJ2luc29sYXRpb25QY3QnKSk7XG4gICAgdGhpcy5zbGlkZXJBbGJlZG8uYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiBlbWl0RGlhbCgnaWNlQWxiZWRvUGN0JykpO1xuICAgIHRoaXMuc2xpZGVyVmFwb3IuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiBlbWl0RGlhbCgndmFwb3JPcGFjaXR5UGN0JykpO1xuXG4gICAgdGhpcy5idG5SZXNldC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlcnMub25SZXNldCgpKTtcbiAgICB0aGlzLmJ0bkxvZy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlcnMub25Mb2dQb2ludCgpKTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5oYW5kbGVycy5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc2V0TXV0ZUxhYmVsKG11dGVkKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQmFkZ2VzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMubGFzdFNhdmVSZWYpIHRoaXMub3BlbkJhZGdlc01vZGFsKHRoaXMubGFzdFNhdmVSZWYpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5HbG9zc2FyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmxhc3RTYXZlUmVmKSB0aGlzLm9wZW5MYWJOb3Rlc01vZGFsKHRoaXMubGFzdFNhdmVSZWYpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5UdXRvcmlhbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRUdXRvcmlhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5UdXROZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwIDwgVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSkge1xuICAgICAgICB0aGlzLnR1dG9yaWFsU3RlcCsrO1xuICAgICAgICB0aGlzLnJlbmRlclR1dG9yaWFsU3RlcCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5maW5pc2hUdXRvcmlhbCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5UdXRTa2lwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5maW5pc2hUdXRvcmlhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy5tb2RhbEJhY2tkcm9wKSB7XG4gICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGhpZGVUaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnVpTGF5ZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZUxhYmVsKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnQXVkaW8gT2ZmJyA6ICdBdWRpbyBPbic7XG4gIH1cblxuICBwdWJsaWMgc3luY0RpYWxzKGRpYWxzOiBDbGltYXRlRGlhbHMpOiB2b2lkIHtcbiAgICB0aGlzLnNsaWRlckluc29sYXRpb24udmFsdWUgPSBTdHJpbmcoTWF0aC5yb3VuZChkaWFscy5pbnNvbGF0aW9uUGN0KSk7XG4gICAgdGhpcy5zbGlkZXJBbGJlZG8udmFsdWUgPSBTdHJpbmcoTWF0aC5yb3VuZChkaWFscy5pY2VBbGJlZG9QY3QpKTtcbiAgICB0aGlzLnNsaWRlclZhcG9yLnZhbHVlID0gU3RyaW5nKE1hdGgucm91bmQoZGlhbHMudmFwb3JPcGFjaXR5UGN0KSk7XG4gICAgdGhpcy5zeW5jRGlhbExhYmVscyhkaWFscyk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNEaWFsTGFiZWxzKGRpYWxzOiBDbGltYXRlRGlhbHMpOiB2b2lkIHtcbiAgICB0aGlzLnZhbEluc29sYXRpb24udGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKGRpYWxzLmluc29sYXRpb25QY3QpfSVgO1xuICAgIHRoaXMudmFsQWxiZWRvLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChkaWFscy5pY2VBbGJlZG9QY3QpfSVgO1xuICAgIHRoaXMudmFsVmFwb3IudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKGRpYWxzLnZhcG9yT3BhY2l0eVBjdCl9JWA7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyU3RhcnMoYWN0aXZlU3RhcklkOiBTdGFySWQsIHNhdmU6IFBlcnNpc3RlbnRMYWJTYXZlKTogdm9pZCB7XG4gICAgdGhpcy5sYXN0U2F2ZVJlZiA9IHNhdmU7XG4gICAgdGhpcy5iYWRnZUNvdW50LnRleHRDb250ZW50ID0gYCR7c2F2ZS5lYXJuZWRCYWRnZXMubGVuZ3RofS8ke0JBREdFUy5sZW5ndGh9YDtcbiAgICB0aGlzLnN0YXJTd2l0Y2hlci5pbm5lckhUTUwgPSAnJztcblxuICAgIGZvciAoY29uc3QgaWQgb2YgU1RBUl9PUkRFUikge1xuICAgICAgY29uc3QgY2ZnID0gU1RBUlNbaWRdO1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSBzYXZlLmVhcm5lZEJhZGdlcy5sZW5ndGggPj0gY2ZnLnVubG9ja0JhZGdlc1JlcXVpcmVkO1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9IGBzdGFyLWJ0biR7aWQgPT09IGFjdGl2ZVN0YXJJZCA/ICcgYWN0aXZlJyA6ICcnfSR7dW5sb2NrZWQgPyAnJyA6ICcgbG9ja2VkJ31gO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cInN0YXItZG90XCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiR7Y2ZnLmNvbG9ySGV4fTtib3gtc2hhZG93OjAgMCA4cHggJHtjZmcuY29sb3JIZXh9O1wiPjwvc3Bhbj48c3Bhbj4ke2NmZy5zaG9ydE5hbWV9JHt1bmxvY2tlZCA/ICcnIDogYCAoJHtjZmcudW5sb2NrQmFkZ2VzUmVxdWlyZWR9XHUyNjA1KWB9PC9zcGFuPmA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmICghdW5sb2NrZWQpIHtcbiAgICAgICAgICB0aGlzLnNob3dUb2FzdChgRWFybiAke2NmZy51bmxvY2tCYWRnZXNSZXF1aXJlZH0gQmFkZ2VzIHRvIHVubG9jayAke2NmZy5uYW1lfSFgKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5oYW5kbGVycy5vblNlbGVjdFN0YXIoaWQpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLnN0YXJTd2l0Y2hlci5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVUZWxlbWV0cnkoc25hcDogQ2xpbWF0ZVNuYXBzaG90KTogdm9pZCB7XG4gICAgY29uc3Qgc2lnblQgPSBzbmFwLnRlbXBDID49IDAgPyAnKycgOiAnJztcbiAgICB0aGlzLmh1ZFRlbXAudGV4dENvbnRlbnQgPSBgJHtzaWduVH0ke3NuYXAudGVtcEMudG9GaXhlZCgxKX1cdTAwQjBDYDtcblxuICAgIGNvbnN0IHNpZ25GID0gc25hcC5uZXRGbHV4V20yID49IDAgPyAnKycgOiAnJztcbiAgICB0aGlzLmh1ZEZsdXgudGV4dENvbnRlbnQgPSBgJHtzaWduRn0ke3NuYXAubmV0Rmx1eFdtMi50b0ZpeGVkKDEpfSBXL21cdTAwQjJgO1xuXG4gICAgdGhpcy5odWRSZWdpbWUuY2xhc3NOYW1lID0gJ3JlZ2ltZS1iYWRnZSc7XG4gICAgaWYgKHNuYXAucmVnaW1lID09PSAnc25vd2JhbGwnKSB7XG4gICAgICB0aGlzLmh1ZFJlZ2ltZS5jbGFzc0xpc3QuYWRkKCdyZWdpbWUtaWNlJyk7XG4gICAgICB0aGlzLmh1ZFJlZ2ltZS50ZXh0Q29udGVudCA9ICdTbm93YmFsbCBFYXJ0aCc7XG4gICAgfSBlbHNlIGlmIChzbmFwLnJlZ2ltZSA9PT0gJ2ZyZWV6aW5nX2NsaWZmJykge1xuICAgICAgdGhpcy5odWRSZWdpbWUuY2xhc3NMaXN0LmFkZCgncmVnaW1lLWljZScpO1xuICAgICAgdGhpcy5odWRSZWdpbWUudGV4dENvbnRlbnQgPSAnRnJlZXppbmcgQ2xpZmYnO1xuICAgIH0gZWxzZSBpZiAoc25hcC5yZWdpbWUgPT09ICdoYWJpdGFibGUnKSB7XG4gICAgICB0aGlzLmh1ZFJlZ2ltZS5jbGFzc0xpc3QuYWRkKCdyZWdpbWUtaGFiJyk7XG4gICAgICB0aGlzLmh1ZFJlZ2ltZS50ZXh0Q29udGVudCA9ICdIYWJpdGFibGUgUmlkZ2UnO1xuICAgIH0gZWxzZSBpZiAoc25hcC5yZWdpbWUgPT09ICdib2lsaW5nX2NsaWZmJykge1xuICAgICAgdGhpcy5odWRSZWdpbWUuY2xhc3NMaXN0LmFkZCgncmVnaW1lLXdhcm0nKTtcbiAgICAgIHRoaXMuaHVkUmVnaW1lLnRleHRDb250ZW50ID0gJ0JvaWxpbmcgQ2xpZmYnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmh1ZFJlZ2ltZS5jbGFzc0xpc3QuYWRkKCdyZWdpbWUtdmVudXMnKTtcbiAgICAgIHRoaXMuaHVkUmVnaW1lLnRleHRDb250ZW50ID0gJ1J1bmF3YXkgVmVudXMnO1xuICAgIH1cblxuICAgIGlmIChzbmFwLnJ1bmF3YXlBbGVydCA9PT0gJ2ljZScpIHtcbiAgICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmZlZWRiYWNrVGV4dC50ZXh0Q29udGVudCA9XG4gICAgICAgICdJQ0UtQUxCRURPIEZFRURCQUNLOiBCcmlnaHQgaWNlIGlzIHJlZmxlY3Rpbmcgc3VubGlnaHQgYXdheSwgYWNjZWxlcmF0aW5nIGNvb2xpbmcgdG93YXJkIFNub3diYWxsIEVhcnRoISc7XG4gICAgfSBlbHNlIGlmIChzbmFwLnJ1bmF3YXlBbGVydCA9PT0gJ3N0ZWFtJykge1xuICAgICAgdGhpcy5mZWVkYmFja0Jhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZmVlZGJhY2tUZXh0LnRleHRDb250ZW50ID1cbiAgICAgICAgJ1JVTkFXQVkgU1RFQU0gRkVFREJBQ0s6IEJvaWxpbmcgb2NlYW5zIGFyZSB0cmFwcGluZyBoZWF0IGluIHRoZSBza3ksIHNwaWtpbmcgdGVtcGVyYXR1cmUgdG93YXJkIFZlbnVzISc7XG4gICAgfSBlbHNlIGlmIChzbmFwLnJlZ2ltZSA9PT0gJ2hhYml0YWJsZScgJiYgc25hcC5oYWJpdGFibGVTdHJlYWtTZWMgPj0gMS41ICYmIHNuYXAuaGFiaXRhYmxlU3RyZWFrU2VjIDwgOCkge1xuICAgICAgdGhpcy5mZWVkYmFja0Jhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIGNvbnN0IHJlbSA9IE1hdGgubWF4KDAsIDggLSBzbmFwLmhhYml0YWJsZVN0cmVha1NlYykudG9GaXhlZCgxKTtcbiAgICAgIHRoaXMuZmVlZGJhY2tUZXh0LnRleHRDb250ZW50ID0gYFdhbGtpbmcgdGhlIFN0YWJpbGl0eSBSaWRnZSEgSG9sZCBsaXF1aWQgd2F0ZXIgZm9yICR7cmVtfXMgbW9yZSBmb3IgUmlkZ2UgV2Fsa2VyIGRhdGEuYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5mZWVkYmFja0Jhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RhcnRUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IDA7XG4gICAgdGhpcy50dXRvcmlhbENhcmQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5yZW5kZXJUdXRvcmlhbFN0ZXAoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVHV0b3JpYWxTdGVwKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1t0aGlzLnR1dG9yaWFsU3RlcF07XG4gICAgaWYgKCFzdGVwKSByZXR1cm47XG4gICAgdGhpcy50dXRTdGVwTGFiZWwudGV4dENvbnRlbnQgPSBgTGFiIEd1aWRlIFx1MjAyMiBTdGVwICR7dGhpcy50dXRvcmlhbFN0ZXAgKyAxfSBvZiAke1RVVE9SSUFMX1NURVBTLmxlbmd0aH1gO1xuICAgIHRoaXMudHV0VGl0bGUudGV4dENvbnRlbnQgPSBzdGVwLnRpdGxlO1xuICAgIHRoaXMudHV0Qm9keS50ZXh0Q29udGVudCA9IHN0ZXAuYm9keTtcbiAgICB0aGlzLnR1dFN0YXR1cy50ZXh0Q29udGVudCA9IHN0ZXAuYWN0aW9uSGludDtcbiAgICB0aGlzLmJ0blR1dE5leHQudGV4dENvbnRlbnQgPSB0aGlzLnR1dG9yaWFsU3RlcCA9PT0gVFVUT1JJQUxfU1RFUFMubGVuZ3RoIC0gMSA/ICdTdGFydCBFeHBsb3JpbmcnIDogJ05leHQnO1xuICB9XG5cbiAgcHVibGljIGZpbmlzaFR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMudHV0b3JpYWxTdGVwID0gLTE7XG4gICAgdGhpcy50dXRvcmlhbENhcmQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5oYW5kbGVycy5vblR1dG9yaWFsQ29tcGxldGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBvcGVuQ29uY2VwdE1vZGFsKGNvbmNlcHQ6IENvbmNlcHRFbnRyeSk6IHZvaWQge1xuICAgIGlmICh0aGlzLm1vZGFsT3BlbikgcmV0dXJuO1xuICAgIHRoaXMubW9kYWxPcGVuID0gdHJ1ZTtcbiAgICB0aGlzLmhhbmRsZXJzLm9uUGF1c2VDaGFuZ2UodHJ1ZSk7XG4gICAgdGhpcy5tb2RhbENvbnRlbnQuaW5uZXJIVE1MID0gYFxuICAgICAgPHNwYW4gY2xhc3M9XCJtb2RhbC10YWdcIj4ke2NvbmNlcHQudGFnfTwvc3Bhbj5cbiAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtjb25jZXB0LnRpdGxlfTwvaDI+XG4gICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj4ke2NvbmNlcHQuc3VtbWFyeX08L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtY2FsbG91dFwiPiR7Y29uY2VwdC5yZWFsV29ybGR9PC9kaXY+XG4gICAgICA8ZGl2IHN0eWxlPVwiZGlzcGxheTpmbGV4O2p1c3RpZnktY29udGVudDpmbGV4LWVuZDtcIj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cIm1vZGFsLWNsb3NlLWJ0blwiIGNsYXNzPVwiYnRuLXByaW1hcnlcIiB0eXBlPVwiYnV0dG9uXCIgc3R5bGU9XCJwYWRkaW5nOjEwcHggMjJweDtmb250LXNpemU6MTVweDttaW4taGVpZ2h0OjQ0cHg7XCI+R290IEl0ITwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWNsb3NlLWJ0bicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2xvc2VNb2RhbCgpKTtcbiAgfVxuXG4gIHB1YmxpYyBvcGVuQmFkZ2VzTW9kYWwoc2F2ZTogUGVyc2lzdGVudExhYlNhdmUpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsT3BlbiA9IHRydWU7XG4gICAgdGhpcy5oYW5kbGVycy5vblBhdXNlQ2hhbmdlKHRydWUpO1xuICAgIGNvbnN0IGNhcmRzID0gQkFER0VTLm1hcCgoYikgPT4ge1xuICAgICAgY29uc3QgZWFybmVkID0gc2F2ZS5lYXJuZWRCYWRnZXMuaW5jbHVkZXMoYi5pZCk7XG4gICAgICByZXR1cm4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiYmFkZ2UtY2FyZCR7ZWFybmVkID8gJyBlYXJuZWQnIDogJyd9XCI+XG4gICAgICAgICAgPGg0PiR7Yi5pY29ufSAke2IudGl0bGV9ICR7ZWFybmVkID8gJ1x1MjcxMycgOiAnJ308L2g0PlxuICAgICAgICAgIDxwPiR7Yi5kZXNjcmlwdGlvbn08L3A+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9KS5qb2luKCcnKTtcblxuICAgIHRoaXMubW9kYWxDb250ZW50LmlubmVySFRNTCA9IGBcbiAgICAgIDxzcGFuIGNsYXNzPVwibW9kYWwtdGFnXCI+U2NpZW50aWZpYyBQcm9ncmVzcyBcdTIwMjIgJHtzYXZlLmVhcm5lZEJhZGdlcy5sZW5ndGh9LyR7QkFER0VTLmxlbmd0aH0gQmFkZ2VzPC9zcGFuPlxuICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5TY2llbnRpZmljIERhdGEgQmFkZ2VzPC9oMj5cbiAgICAgIDxwIGNsYXNzPVwibW9kYWwtYm9keVwiPkVhcm4gPHN0cm9uZz4yIEJhZGdlczwvc3Ryb25nPiB0byB1bmxvY2sgdGhlIFJlZCBEd2FyZiBzdGFyIGFuZCA8c3Ryb25nPjQgQmFkZ2VzPC9zdHJvbmc+IHRvIHVubG9jayB0aGUgQmx1ZS1XaGl0ZSBTdGFyLjwvcD5cbiAgICAgIDxkaXYgY2xhc3M9XCJiYWRnZS1ncmlkXCI+JHtjYXJkc308L2Rpdj5cbiAgICAgIDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7anVzdGlmeS1jb250ZW50OmZsZXgtZW5kO1wiPlxuICAgICAgICA8YnV0dG9uIGlkPVwibW9kYWwtY2xvc2UtYnRuXCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiIHR5cGU9XCJidXR0b25cIiBzdHlsZT1cInBhZGRpbmc6MTBweCAyMnB4O2ZvbnQtc2l6ZToxNXB4O21pbi1oZWlnaHQ6NDRweDtcIj5CYWNrIHRvIExhYjwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWNsb3NlLWJ0bicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2xvc2VNb2RhbCgpKTtcbiAgfVxuXG4gIHB1YmxpYyBvcGVuTGFiTm90ZXNNb2RhbChzYXZlOiBQZXJzaXN0ZW50TGFiU2F2ZSk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxPcGVuID0gdHJ1ZTtcbiAgICB0aGlzLmhhbmRsZXJzLm9uUGF1c2VDaGFuZ2UodHJ1ZSk7XG5cbiAgICBjb25zdCBsb2dSb3dzID1cbiAgICAgIHNhdmUubG9nZ2VkUG9pbnRzLmxlbmd0aCA9PT0gMFxuICAgICAgICA/ICc8cCBzdHlsZT1cImNvbG9yOiM5ZGI0ZDQ7Zm9udC1zaXplOjEzcHg7XCI+Tm8gdGlwcGluZy1wb2ludCBtZWFzdXJlbWVudHMgbG9nZ2VkIHlldC4gQ2xpY2sgPHN0cm9uZz5Mb2cgRGF0YTwvc3Ryb25nPiBkdXJpbmcgYW4gZXhwZXJpbWVudCE8L3A+J1xuICAgICAgICA6IHNhdmUubG9nZ2VkUG9pbnRzXG4gICAgICAgICAgICAuc2xpY2UoKVxuICAgICAgICAgICAgLnJldmVyc2UoKVxuICAgICAgICAgICAgLnNsaWNlKDAsIDgpXG4gICAgICAgICAgICAubWFwKFxuICAgICAgICAgICAgICAocHQ6IExvZ2dlZERhdGFQb2ludCkgPT4gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJsb2ctcm93XCI+XG4gICAgICAgICAgICA8c3Bhbj48c3Ryb25nPiR7U1RBUlNbcHQuc3RhcklkXS5zaG9ydE5hbWV9PC9zdHJvbmc+IFx1MjAyMiAke3B0LmxhYmVsfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIHN0eWxlPVwiZm9udC1mYW1pbHk6U3BhY2VNb25vLG1vbm9zcGFjZTtjb2xvcjojN2VmMmZmO1wiPiR7cHQudGVtcEMgPj0gMCA/ICcrJyA6ICcnfSR7cHQudGVtcEMudG9GaXhlZCgxKX1cdTAwQjBDIHwgU3VuICR7cHQuaW5zb2xhdGlvblBjdH0lPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PmAsXG4gICAgICAgICAgICApXG4gICAgICAgICAgICAuam9pbignJyk7XG5cbiAgICBjb25zdCBjb25jZXB0Q2FyZHMgPSBPYmplY3QudmFsdWVzKENPTkNFUFRTKVxuICAgICAgLm1hcChcbiAgICAgICAgKGMpID0+IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImJhZGdlLWNhcmQke3NhdmUuc2VlbkNvbmNlcHRzLmluY2x1ZGVzKGMuaWQpID8gJyBlYXJuZWQnIDogJyd9XCI+XG4gICAgICAgICAgPGg0PiR7Yy50aXRsZX08L2g0PlxuICAgICAgICAgIDxwPiR7Yy5zdW1tYXJ5fTwvcD5cbiAgICAgICAgPC9kaXY+YCxcbiAgICAgIClcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIHRoaXMubW9kYWxDb250ZW50LmlubmVySFRNTCA9IGBcbiAgICAgIDxzcGFuIGNsYXNzPVwibW9kYWwtdGFnXCI+Q2xpbWF0ZSBQaHlzaWNpc3QgTm90ZWJvb2s8L3NwYW4+XG4gICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPkxvZ2dlZCBEYXRhICYgR2xvc3Nhcnk8L2gyPlxuICAgICAgPGRpdiBjbGFzcz1cImxvZy1saXN0XCI+JHtsb2dSb3dzfTwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImJhZGdlLWdyaWRcIj4ke2NvbmNlcHRDYXJkc308L2Rpdj5cbiAgICAgIDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7anVzdGlmeS1jb250ZW50OmZsZXgtZW5kO1wiPlxuICAgICAgICA8YnV0dG9uIGlkPVwibW9kYWwtY2xvc2UtYnRuXCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiIHR5cGU9XCJidXR0b25cIiBzdHlsZT1cInBhZGRpbmc6MTBweCAyMnB4O2ZvbnQtc2l6ZToxNXB4O21pbi1oZWlnaHQ6NDRweDtcIj5DbG9zZSBOb3RlczwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWNsb3NlLWJ0bicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2xvc2VNb2RhbCgpKTtcbiAgfVxuXG4gIHB1YmxpYyBjbG9zZU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaGFuZGxlcnMub25QYXVzZUNoYW5nZShmYWxzZSk7XG4gIH1cblxuICBwdWJsaWMgaXNNb2RhbE9wZW4oKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubW9kYWxPcGVuO1xuICB9XG5cbiAgcHVibGljIHNob3dUb2FzdChtZXNzYWdlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIGVsLmNsYXNzTmFtZSA9ICd0b2FzdC1waWxsJztcbiAgICBlbC50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy50b2FzdFNsb3QuYXBwZW5kQ2hpbGQoZWwpO1xuICAgIHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgZWwucmVtb3ZlKCk7XG4gICAgfSwgMzQwMCk7XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IENsaW1hdGVTbmFwc2hvdCB9IGZyb20gJy4uL3R5cGVzJztcblxuLyoqXG4gKiBNYW5hZ2VzIGFtYmllbnQgQkdNLCBjcmlzcCBVSSBTRlgsIGFuZCBjb250aW51b3VzIHBpdGNoLXNoaWZ0aW5nIGNsaW1hdGUgZmVlZGJhY2tcbiAqIHJvdXRlZCBjbGVhbmx5IHRocm91Z2ggQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbydzIHNpbmdsZSBBdWRpb0NvbnRleHQgYW5kIGdhaW4gYnVzZXMuXG4gKi9cbmV4cG9ydCBjbGFzcyBMYWJBdWRpbyB7XG4gIHB1YmxpYyByZWFkb25seSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgZHJvbmVPc2MxOiBPc2NpbGxhdG9yTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyb25lT3NjMjogT3NjaWxsYXRvck5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcm9uZUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJvbmVGaWx0ZXI6IEJpcXVhZEZpbHRlck5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtTG9hZGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjU1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdwbGFuZXRhcnlfdGlwcGluZ19sYWJfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA1NSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IHJlcyA9IGF3YWl0IHRoaXMubWFuYWdlci5sb2FkKHtcbiAgICAgIGFtYmllbnRfbGFiOiAnYXNzZXRzL2F1ZGlvL2FtYmllbnRfbGFiLm1wMycsXG4gICAgfSk7XG4gICAgdGhpcy5iZ21Mb2FkZWQgPSByZXMubG9hZGVkLmluY2x1ZGVzKCdhbWJpZW50X2xhYicpO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0KCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAodGhpcy5iZ21Mb2FkZWQgJiYgIXRoaXMuc3RhcnRlZCkge1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2FtYmllbnRfbGFiJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzYsIGZhZGVNczogNzAwIH0pO1xuICAgIH1cbiAgICB0aGlzLmVuc3VyZURyb25lKCk7XG4gICAgdGhpcy5zdGFydGVkID0gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgZW5zdXJlRHJvbmUoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3QgYnVzID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWJ1cyB8fCB0aGlzLmRyb25lT3NjMSkgcmV0dXJuO1xuXG4gICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgIGZpbHRlci5mcmVxdWVuY3kudmFsdWUgPSA2MDA7XG5cbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBnYWluLmdhaW4udmFsdWUgPSAwLjA7XG5cbiAgICBjb25zdCBvc2MxID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBvc2MxLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjMS5mcmVxdWVuY3kudmFsdWUgPSAyMjA7XG5cbiAgICBjb25zdCBvc2MyID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBvc2MyLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYzIuZnJlcXVlbmN5LnZhbHVlID0gMzMwO1xuXG4gICAgb3NjMS5jb25uZWN0KGZpbHRlcik7XG4gICAgb3NjMi5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG5cbiAgICBvc2MxLnN0YXJ0KCk7XG4gICAgb3NjMi5zdGFydCgpO1xuXG4gICAgdGhpcy5kcm9uZU9zYzEgPSBvc2MxO1xuICAgIHRoaXMuZHJvbmVPc2MyID0gb3NjMjtcbiAgICB0aGlzLmRyb25lRmlsdGVyID0gZmlsdGVyO1xuICAgIHRoaXMuZHJvbmVHYWluID0gZ2FpbjtcbiAgfVxuXG4gIC8qKlxuICAgKiBTaGlmdHMgcGl0Y2ggaGlnaGVyL3RlbnNlciBhcyB0ZW1wZXJhdHVyZSBwbHVuZ2VzIHRvd2FyZCBTbm93YmFsbCBFYXJ0aCBvciBzcGlrZXNcbiAgICogdG93YXJkIFJ1bmF3YXkgVmVudXM7IHNldHRsZXMgdG8gYSB3YXJtIGNhbG0gaGFybW9uaWMgZmlmdGggaW4gdGhlIGhhYml0YWJsZSByaWRnZS5cbiAgICovXG4gIHB1YmxpYyB1cGRhdGVDbGltYXRlVG9uZShzbmFwOiBDbGltYXRlU25hcHNob3QsIGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGlmICghY3R4IHx8ICF0aGlzLmRyb25lT3NjMSB8fCAhdGhpcy5kcm9uZU9zYzIgfHwgIXRoaXMuZHJvbmVHYWluIHx8ICF0aGlzLmRyb25lRmlsdGVyKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgaWYgKCFhY3RpdmUgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkge1xuICAgICAgdGhpcy5kcm9uZUdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUoMCwgbm93LCAwLjE1KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBEaXN0YW5jZSBvdXRzaWRlIGNvbWZvcnRhYmxlICsxNVx1MDBCMEMgcmlkZ2VcbiAgICBjb25zdCBjb2xkU3RyZXNzID0gTWF0aC5tYXgoMCwgKDUgLSBzbmFwLnRlbXBDKSAvIDgwKTsgLy8gMC4uMStcbiAgICBjb25zdCBob3RTdHJlc3MgPSBNYXRoLm1heCgwLCAoc25hcC50ZW1wQyAtIDM1KSAvIDExMCk7IC8vIDAuLjErXG4gICAgY29uc3Qgc3RyZXNzID0gTWF0aC5taW4oMSwgTWF0aC5tYXgoY29sZFN0cmVzcywgaG90U3RyZXNzKSk7XG5cbiAgICBsZXQgYmFzZUh6ID0gMTk2OyAvLyBDYWxtIEczXG4gICAgbGV0IHJhdGlvID0gMS41OyAvLyBXYXJtIHBlcmZlY3QgZmlmdGhcbiAgICBsZXQgY3V0b2ZmID0gNTIwO1xuICAgIGxldCB2b2wgPSAwLjAzMjtcblxuICAgIGlmIChjb2xkU3RyZXNzID4gMC4wNSkge1xuICAgICAgLy8gQ3J5c3RhbGxpbmUgaGlnaCBwaXRjaCBzaGlmdCBhcyBwbGFuZXQgZnJlZXplc1xuICAgICAgYmFzZUh6ID0gMjIwICsgY29sZFN0cmVzcyAqIDQyMDtcbiAgICAgIHJhdGlvID0gMS40OTggKyBjb2xkU3RyZXNzICogMC4xODtcbiAgICAgIGN1dG9mZiA9IDkwMCArIGNvbGRTdHJlc3MgKiAxOTAwO1xuICAgICAgdm9sID0gMC4wMzUgKyBjb2xkU3RyZXNzICogMC4wNjU7XG4gICAgfSBlbHNlIGlmIChob3RTdHJlc3MgPiAwLjA1KSB7XG4gICAgICAvLyBUZW5zZSByaXNpbmcgcGl0Y2ggc2hpZnQgYXMgcGxhbmV0IGJvaWxzIGludG8gUnVuYXdheSBWZW51c1xuICAgICAgYmFzZUh6ID0gMjEwICsgaG90U3RyZXNzICogNDkwO1xuICAgICAgcmF0aW8gPSAxLjQxNCArIGhvdFN0cmVzcyAqIDAuMTI7IC8vIFRyaXRvbmUgdGVuc2lvblxuICAgICAgY3V0b2ZmID0gNzUwICsgaG90U3RyZXNzICogMjEwMDtcbiAgICAgIHZvbCA9IDAuMDM4ICsgaG90U3RyZXNzICogMC4wNzU7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIENhbG0gaGFiaXRhYmxlIHNoaW1tZXJcbiAgICAgIGJhc2VIeiA9IDE5NiArIChzbmFwLnRlbXBDIC0gMTUpICogMC42O1xuICAgICAgdm9sID0gMC4wMjggKyBzdHJlc3MgKiAwLjAyO1xuICAgIH1cblxuICAgIHRoaXMuZHJvbmVPc2MxLmZyZXF1ZW5jeS5zZXRUYXJnZXRBdFRpbWUoYmFzZUh6LCBub3csIDAuMTIpO1xuICAgIHRoaXMuZHJvbmVPc2MyLmZyZXF1ZW5jeS5zZXRUYXJnZXRBdFRpbWUoYmFzZUh6ICogcmF0aW8sIG5vdywgMC4xMik7XG4gICAgdGhpcy5kcm9uZUZpbHRlci5mcmVxdWVuY3kuc2V0VGFyZ2V0QXRUaW1lKGN1dG9mZiwgbm93LCAwLjEyKTtcbiAgICB0aGlzLmRyb25lR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSh2b2wsIG5vdywgMC4xNCk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNsaWNrKHBpdGNoID0gNTYwKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5VG9uZShwaXRjaCwgcGl0Y2ggKiAxLjEyLCAwLjA1NSwgJ3NpbmUnLCAwLjEyKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2xpZGVyVGljayhub3JtYWxpemVkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBoeiA9IDMyMCArIG5vcm1hbGl6ZWQgKiAzODA7XG4gICAgdGhpcy5wbGF5VG9uZShoeiwgaHogKiAxLjAzLCAwLjAzLCAndHJpYW5nbGUnLCAwLjA2KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5UmVzZXQoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5VG9uZSg0NjAsIDI2MCwgMC4xNiwgJ3NpbmUnLCAwLjE2KTtcbiAgICBzZXRUaW1lb3V0KCgpID0+IHRoaXMucGxheVRvbmUoMzQwLCA1MjAsIDAuMTQsICd0cmlhbmdsZScsIDAuMTQpLCA3MCk7XG4gIH1cblxuICBwdWJsaWMgcGxheUxvZ0RhdGEoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5VG9uZSg1MjMuMjUsIDY1OS4yNSwgMC4xMiwgJ3RyaWFuZ2xlJywgMC4xOCk7XG4gICAgc2V0VGltZW91dCgoKSA9PiB0aGlzLnBsYXlUb25lKDY1OS4yNSwgNzgzLjk5LCAwLjE2LCAnc2luZScsIDAuMTgpLCA4NSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUJhZGdlVW5sb2NrKCk6IHZvaWQge1xuICAgIGNvbnN0IG5vdGVzID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDEwNDYuNV07XG4gICAgbm90ZXMuZm9yRWFjaCgobiwgaWR4KSA9PiB7XG4gICAgICBzZXRUaW1lb3V0KCgpID0+IHRoaXMucGxheVRvbmUobiwgbiAqIDEuMDEsIDAuMjIsICd0cmlhbmdsZScsIDAuMTgpLCBpZHggKiA5NSk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVRpcHBpbmdBbGVydChraW5kOiAnaWNlJyB8ICdzdGVhbScpOiB2b2lkIHtcbiAgICBpZiAoa2luZCA9PT0gJ2ljZScpIHtcbiAgICAgIHRoaXMucGxheVRvbmUoNzQwLCA5ODAsIDAuMjQsICdzaW5lJywgMC4xNSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucGxheVRvbmUoNDIwLCA2ODAsIDAuMjQsICdzYXd0b290aCcsIDAuMTEpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGxheVRvbmUoXG4gICAgc3RhcnRIejogbnVtYmVyLFxuICAgIGVuZEh6OiBudW1iZXIsXG4gICAgZHVyYXRpb25TZWM6IG51bWJlcixcbiAgICB0eXBlOiBPc2NpbGxhdG9yVHlwZSxcbiAgICBwZWFrR2FpbjogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1hbmFnZXIuY29udGV4dDtcbiAgICBjb25zdCBidXMgPSB0aGlzLm1hbmFnZXIuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhYnVzIHx8IHRoaXMubWFuYWdlci5pc011dGVkKCkpIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gdHlwZTtcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKHN0YXJ0SHosIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKE1hdGgubWF4KDQwLCBlbmRIeiksIG5vdyArIGR1cmF0aW9uU2VjKTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHBlYWtHYWluLCBub3cgKyAwLjAxMik7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyBkdXJhdGlvblNlYyk7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoYnVzKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyBkdXJhdGlvblNlYyArIDAuMDIpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdHJ5IHtcbiAgICAgIHRoaXMuZHJvbmVPc2MxPy5zdG9wKCk7XG4gICAgICB0aGlzLmRyb25lT3NjMj8uc3RvcCgpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gaWdub3JlXG4gICAgfVxuICAgIHRoaXMuZHJvbmVPc2MxID0gbnVsbDtcbiAgICB0aGlzLmRyb25lT3NjMiA9IG51bGw7XG4gICAgdGhpcy5tYW5hZ2VyLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgdHlwZSB7IFBlcnNpc3RlbnRMYWJTYXZlLCBTdGFySWQgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBTVEFSUyB9IGZyb20gJy4uL2RhdGEvc3RhcnMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdwbGFuZXRhcnlfdGlwcGluZ19sYWJfc2F2ZV92MSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX0xBQl9TQVZFOiBQZXJzaXN0ZW50TGFiU2F2ZSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgZWFybmVkQmFkZ2VzOiBbXSxcbiAgc2VlbkNvbmNlcHRzOiBbXSxcbiAgaGFiaXRhYmxlU3RhcnM6IFtdLFxuICBsb2dnZWRQb2ludHM6IFtdLFxuICB0dXRvcmlhbENvbXBsZXRlZDogZmFsc2UsXG4gIGFjdGl2ZVN0YXJJZDogJ2dfc3RhcicsXG59O1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZExhYlNhdmUoKTogUHJvbWlzZTxQZXJzaXN0ZW50TGFiU2F2ZT4ge1xuICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxQZXJzaXN0ZW50TGFiU2F2ZT4+KFNBVkVfS0VZLCBERUZBVUxUX0xBQl9TQVZFKTtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4gc3RydWN0dXJlZENsb25lKERFRkFVTFRfTEFCX1NBVkUpO1xuICB9XG4gIGNvbnN0IGFjdGl2ZVN0YXJJZDogU3RhcklkID1cbiAgICByYXcuYWN0aXZlU3RhcklkICYmIHJhdy5hY3RpdmVTdGFySWQgaW4gU1RBUlMgPyByYXcuYWN0aXZlU3RhcklkIDogJ2dfc3Rhcic7XG5cbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGVhcm5lZEJhZGdlczogQXJyYXkuaXNBcnJheShyYXcuZWFybmVkQmFkZ2VzKSA/IHJhdy5lYXJuZWRCYWRnZXMuZmlsdGVyKCh4KSA9PiB0eXBlb2YgeCA9PT0gJ3N0cmluZycpIDogW10sXG4gICAgc2VlbkNvbmNlcHRzOiBBcnJheS5pc0FycmF5KHJhdy5zZWVuQ29uY2VwdHMpID8gcmF3LnNlZW5Db25jZXB0cy5maWx0ZXIoKHgpID0+IHR5cGVvZiB4ID09PSAnc3RyaW5nJykgOiBbXSxcbiAgICBoYWJpdGFibGVTdGFyczogQXJyYXkuaXNBcnJheShyYXcuaGFiaXRhYmxlU3RhcnMpXG4gICAgICA/IChyYXcuaGFiaXRhYmxlU3RhcnMuZmlsdGVyKCh4KTogeCBpcyBTdGFySWQgPT4gdHlwZW9mIHggPT09ICdzdHJpbmcnICYmIHggaW4gU1RBUlMpKVxuICAgICAgOiBbXSxcbiAgICBsb2dnZWRQb2ludHM6IEFycmF5LmlzQXJyYXkocmF3LmxvZ2dlZFBvaW50cykgPyByYXcubG9nZ2VkUG9pbnRzLnNsaWNlKC0zMCkgOiBbXSxcbiAgICB0dXRvcmlhbENvbXBsZXRlZDogQm9vbGVhbihyYXcudHV0b3JpYWxDb21wbGV0ZWQpLFxuICAgIGFjdGl2ZVN0YXJJZCxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RMYWJTYXZlKHNhdmU6IFBlcnNpc3RlbnRMYWJTYXZlKTogUHJvbWlzZTx2b2lkPiB7XG4gIGF3YWl0IHNhdmVTdGF0ZShTQVZFX0tFWSwgc2F2ZSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBhdHRhY2hMYWJBdXRvU2F2ZShnZXRTbmFwc2hvdDogKCkgPT4gUGVyc2lzdGVudExhYlNhdmUpOiAoKSA9PiB2b2lkIHtcbiAgcmV0dXJuIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHsgW1NBVkVfS0VZXTogZ2V0U25hcHNob3QoKSB9KSwgeyBpbnRlcnZhbE1zOiAxMjAwMCB9KTtcbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDRVosTUFBTSxRQUFvQztBQUFBLElBQy9DLFFBQVE7QUFBQSxNQUNOLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLGVBQWU7QUFBQSxNQUNmLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLG1CQUFtQjtBQUFBLE1BQ25CLGdCQUFnQjtBQUFBLE1BQ2hCLHNCQUFzQjtBQUFBLE1BQ3RCLGFBQ0U7QUFBQSxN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
