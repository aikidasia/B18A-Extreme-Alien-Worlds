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

  // ../tmp/pf-build-phaser-shim-0vJafj/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-0vJafj/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/data/science.ts
  var MISSIONS = [
    {
      id: "G",
      index: 0,
      name: "Sol (G-Type Yellow Star)",
      shortName: "G: Sol",
      starClass: "G2V Main-Sequence",
      temperatureK: 5778,
      subtitle: "Bright yellow-white sunlight peaking in blue-green wavelengths",
      starColorHex: "#ffe066",
      lampTint: 16773288,
      skyTint: 3894949,
      emission: { uv: 24, blue: 82, green: 100, red: 76, ir: 34 },
      totalFlux: 1.18,
      overheatLimit: 188,
      durationSec: 15,
      targetBiomass: 100,
      flares: [],
      introConceptId: "blackbody",
      idealHint: "Absorb Blue & Red while reflecting Green (like Earth chlorophyll!) to avoid overheating."
    },
    {
      id: "K",
      index: 1,
      name: "Epsilon Eridani (K-Type)",
      shortName: "K: Orange",
      starClass: "K2V Orange Dwarf",
      temperatureK: 5080,
      subtitle: "Warm amber starlight rich in Green, Red, and near-Infrared",
      starColorHex: "#ff9f43",
      lampTint: 16758892,
      skyTint: 7227195,
      emission: { uv: 32, blue: 46, green: 84, red: 100, ir: 72 },
      totalFlux: 0.98,
      overheatLimit: 195,
      durationSec: 16,
      targetBiomass: 100,
      flares: [{ time: 7, warnSec: 2.4, activeSec: 3, intensity: 3.1 }],
      introConceptId: "infrared",
      idealHint: "Capture abundant Red, Green & Infrared photons, and watch for the UV Solar Flare!"
    },
    {
      id: "M",
      index: 2,
      name: "Kepler-186 (M-Type Dwarf)",
      shortName: "M: Kepler-186",
      starClass: "M1V Red Dwarf",
      temperatureK: 3755,
      subtitle: "Dim crimson starlight peaking in Infrared with fierce UV superflares",
      starColorHex: "#ff4d6d",
      lampTint: 16735864,
      skyTint: 6037301,
      emission: { uv: 26, blue: 18, green: 36, red: 82, ir: 100 },
      totalFlux: 0.78,
      overheatLimit: 240,
      durationSec: 18,
      targetBiomass: 100,
      flares: [
        { time: 5.5, warnSec: 2.3, activeSec: 3, intensity: 3.8 },
        { time: 12.2, warnSec: 2.1, activeSec: 3, intensity: 4.2 }
      ],
      introConceptId: "black_flora",
      idealHint: "Light is scarce! Absorb nearly all Red, Infrared, Green & Blue (Pitch-Black flora) and shield flares!"
    },
    {
      id: "F",
      index: 3,
      name: "Procyon-A (F-Type Hot Star)",
      shortName: "F: Hot Star",
      starClass: "F5IV Blue-White Star",
      temperatureK: 6530,
      subtitle: "Blazing blue-white starlight with intense UV radiation and heat",
      starColorHex: "#74d7ff",
      lampTint: 11922687,
      skyTint: 2772879,
      emission: { uv: 68, blue: 100, green: 86, red: 52, ir: 20 },
      totalFlux: 1.38,
      overheatLimit: 175,
      durationSec: 18,
      targetBiomass: 100,
      flares: [
        { time: 4.8, warnSec: 2.2, activeSec: 3.2, intensity: 2.8 },
        { time: 11.6, warnSec: 2, activeSec: 3.4, intensity: 3.2 }
      ],
      introConceptId: "photo_inhibition",
      idealHint: "Keep UV Shielding high and reflect excess Blue/Green to prevent leaf overheating!"
    }
  ];
  var MISSION_MAP = {
    G: MISSIONS[0],
    K: MISSIONS[1],
    M: MISSIONS[2],
    F: MISSIONS[3]
  };
  var PIGMENT_PRESETS = [
    {
      id: "emerald",
      name: "Emerald",
      swatch: "#22c55e",
      curve: { uvShield: 35, blue: 85, green: 18, red: 85, ir: 15 }
    },
    {
      id: "teal",
      name: "Teal",
      swatch: "#14b8a6",
      curve: { uvShield: 72, blue: 30, green: 35, red: 88, ir: 50 }
    },
    {
      id: "crimson",
      name: "Crimson",
      swatch: "#e11d48",
      curve: { uvShield: 50, blue: 88, green: 85, red: 28, ir: 80 }
    },
    {
      id: "black",
      name: "Pitch-Black",
      swatch: "#1e1b2e",
      curve: { uvShield: 55, blue: 92, green: 92, red: 94, ir: 98 }
    }
  ];
  var CONCEPTS = {
    blackbody: {
      id: "blackbody",
      tag: "ASTROPHYSICS CONCEPT",
      title: "Starlight & Blackbody Spectrum",
      body: "Every star glows like a giant heated lamp! Hotter stars shine mostly Blue and UV light, while cooler stars shine mostly Red and Infrared light. The glowing curve on the graph shows how many photons of each color this star sends to your plant.",
      realWorld: "Real astro-botanists use spectrographs on space telescopes to measure a host star\u2019s spectrum before predicting what color alien forests might be."
    },
    green_leaves: {
      id: "green_leaves",
      tag: "BOTANY CONCEPT",
      title: "Why Are Earth Plants Green?",
      body: "A leaf looks the color of the light it REFLECTS, not what it absorbs! Earth plants use chlorophyll to soak up Blue and Red sunlight while bouncing away excess Green light\u2014so our eyes see green leaves.",
      realWorld: "Too much absorbed energy at once can overheat a leaf\u2019s cells, so reflecting some middle-spectrum light keeps plants safe under our bright Sun."
    },
    infrared: {
      id: "infrared",
      tag: "EXOPLANET SCIENCE",
      title: "Infrared Photons & Orange Dwarfs",
      body: "Orange K-type stars are cooler than our Sun, so they emit lots of Red and invisible Infrared photons! Tuning your plant to absorb deeper Red and Infrared wavelengths unlocks energy that Earth chlorophyll misses.",
      realWorld: "Some Earth bacteria already use bacteriochlorophyll to harvest near-infrared light in dim, shaded environments."
    },
    uv_flare: {
      id: "uv_flare",
      tag: "HAZARD ALERT",
      title: "UV Solar Flares & Photo-Damage",
      body: "Active stars suddenly erupt with bursts of high-energy Ultraviolet (UV) light! Without a protective UV Shielding layer, UV photons break down leaf cells and scorch your specimen.",
      realWorld: "Plants produce natural sunscreen pigments called flavonoids and anthocyanins to block harmful UV rays\u2014just like you can activate with SHIELD SHIFT!"
    },
    black_flora: {
      id: "black_flora",
      tag: "KEPLER-186F DISCOVERY",
      title: "Why Red Dwarf Plants May Be Pitch-Black!",
      body: "Kepler-186 is a dim M-type Red Dwarf star! Photons are so scarce that alien leaves cannot afford to reflect any visible light. By absorbing Blue, Green, Red, AND Infrared, the leaves appear pitch-black or deep velvety crimson!",
      realWorld: "NASA astrobiologists predict that planets orbiting M-dwarfs could host dark charcoal, black, or deep-red jungles adapted to harvest every single photon."
    },
    photo_inhibition: {
      id: "photo_inhibition",
      tag: "STRESS MECHANISM",
      title: "Too Much Light: Photo-Inhibition",
      body: "Blazing F-type stars flood planets with intense Blue and UV energy! If your plant absorbs too much high-energy light at once, its photosynthetic machinery overheats (Photo-Inhibition) and slows growth.",
      realWorld: "On sunny days, Earth leaves trigger non-photochemical quenching to safely vent excess light energy as gentle heat."
    }
  };
  function classifyLeafArchetype(curve) {
    const avgVis = (curve.blue + curve.green + curve.red) / 3;
    if (avgVis >= 74 && curve.ir >= 62) {
      return { archetype: "black", name: "Pitch-Black (Broadband IR)", hex: "#261c38" };
    }
    if (curve.red <= curve.blue - 14 && curve.red <= curve.green - 14) {
      return { archetype: "crimson", name: "Deep Crimson (Carotenoid)", hex: "#e11d48" };
    }
    if (curve.blue <= 58 && curve.green <= 58 && curve.red >= 52) {
      return { archetype: "teal", name: "Luminous Teal (Phycobilin)", hex: "#14b8a6" };
    }
    if (curve.green <= curve.blue - 10 && curve.green <= curve.red - 10) {
      return { archetype: "emerald", name: "Emerald (Chlorophyll)", hex: "#22c55e" };
    }
    if (avgVis >= 70) {
      return { archetype: "black", name: "Pitch-Black (Solar Sponge)", hex: "#261c38" };
    }
    if (curve.red <= curve.green && curve.red <= curve.blue) {
      return { archetype: "crimson", name: "Deep Crimson (Carotenoid)", hex: "#e11d48" };
    }
    if (curve.blue <= curve.green) {
      return { archetype: "teal", name: "Luminous Teal (Reflective)", hex: "#14b8a6" };
    }
    return { archetype: "emerald", name: "Emerald (Chlorophyll)", hex: "#22c55e" };
  }
  function evaluateSpectrum(mission, curve, flareActive, flareIntensity, shieldBoostActive) {
    const effectiveUvShield = shieldBoostActive ? Math.max(96, curve.uvShield + 45) : curve.uvShield;
    const screenTransmission = 1 - curve.uvShield / 100 * 0.12;
    const flux = mission.totalFlux * screenTransmission;
    const capBlue = mission.emission.blue * (curve.blue / 100) * 1.05 * flux;
    const capGreen = mission.emission.green * (curve.green / 100) * 0.98 * flux;
    const capRed = mission.emission.red * (curve.red / 100) * 0.92 * flux;
    const capIr = mission.emission.ir * (curve.ir / 100) * 0.78 * flux;
    const grossEnergy = capBlue + capGreen + capRed + capIr;
    const totalPigmentLoad = curve.blue + curve.green + curve.red + curve.ir;
    const metabolicCost = totalPigmentLoad / 400 * 26;
    const highEnergyLoad = capBlue * 1.15 + capGreen * 1 + capRed * 0.7;
    const overheatExcess = Math.max(0, highEnergyLoad - mission.overheatLimit);
    const overheatPenalty = overheatExcess * 0.75;
    const netRaw = Math.max(0, grossEnergy - metabolicCost - overheatPenalty);
    const netEnergyRate = netRaw * 0.058;
    const effectiveUvFlux = mission.emission.uv * (flareActive ? flareIntensity : 1);
    const uvBlockFactor = effectiveUvShield / 100;
    const unblockedUv = effectiveUvFlux * (1 - uvBlockFactor * 0.94);
    const uvExcess = Math.max(0, unblockedUv - 18);
    const uvDamageRate = uvExcess * 0.34;
    let uvRiskLevel = "SAFE";
    if (uvDamageRate >= 12) uvRiskLevel = "CRITICAL";
    else if (uvDamageRate >= 4) uvRiskLevel = "HIGH";
    else if (uvDamageRate >= 0.8) uvRiskLevel = "LOW";
    let heatStatus = "OPTIMAL";
    if (overheatExcess > 16) heatStatus = "OVERHEAT";
    else if (netEnergyRate < 5.2) heatStatus = "SCARCE";
    const leaf = classifyLeafArchetype(curve);
    const efficiencyPct = Math.min(100, Math.round(netEnergyRate / 10.5 * 100));
    return {
      grossEnergy,
      metabolicCost,
      overheatPenalty,
      netEnergyRate,
      uvDamageRate,
      uvRiskLevel,
      heatStatus,
      archetype: leaf.archetype,
      leafColorName: leaf.name,
      leafHex: leaf.hex,
      efficiencyPct,
      bandCaptures: {
        blue: capBlue,
        green: capGreen,
        red: capRed,
        ir: capIr
      }
    };
  }

  // src/scenes/LabScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var BAND_COLORS = {
    uv: 12616956,
    blue: 3718648,
    green: 4906624,
    red: 16478597,
    ir: 15221651
  };
  var PLANT_BODY_HEIGHTS = {
    emerald: 367,
    teal: 375,
    crimson: 384,
    black: 379
  };
  var LabScene = class extends import_phaser.default.Scene {
    bg;
    skyOverlay;
    lampBeam;
    podSprite;
    plantSprites;
    fxGraphics;
    shieldGraphics;
    glassOverlay;
    photons = [];
    dust = [];
    spawnAccum = 0;
    elapsed = 0;
    // Dynamic visual state driven by LabController
    activeArchetype = "emerald";
    lampColor = 16773288;
    skyColor = 3894949;
    isTesting = false;
    biomassPct = 20;
    healthPct = 100;
    flarePhase = "none";
    shieldStrength = 0.4;
    // 0..1
    shieldBoostActive = false;
    scorchFlash = 0;
    currentMission = null;
    currentCurve = { uvShield: 40, blue: 80, green: 20, red: 80, ir: 15 };
    // Computed terrarium layout anchor
    podX = 320;
    podY = 380;
    podScale = 0.85;
    lampY = 90;
    plantBaseY = 440;
    plantTargetHeight = 170;
    onReadyCb;
    onStepCb;
    onPhotonAbsorbedCb;
    constructor() {
      super({ key: "LabScene" });
    }
    bindCallbacks(cbs) {
      this.onReadyCb = cbs.onReady;
      this.onStepCb = cbs.onStep;
      this.onPhotonAbsorbedCb = cbs.onPhotonAbsorbed;
    }
    preload() {
      this.load.image("lab_bg", "assets/backgrounds/lab_bg.png");
      this.load.image("terrarium_pod", "assets/sprites/terrarium_pod.png");
      this.load.image("plant_emerald", "assets/sprites/plant_emerald.png");
      this.load.image("plant_teal", "assets/sprites/plant_teal.png");
      this.load.image("plant_crimson", "assets/sprites/plant_crimson.png");
      this.load.image("plant_black", "assets/sprites/plant_black.png");
    }
    create() {
      this.photons = [];
      this.dust = [];
      this.elapsed = 0;
      this.spawnAccum = 0;
      this.shieldStrength = 0.35;
      this.bg = this.add.image(0, 0, "lab_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.skyOverlay = this.add.rectangle(0, 0, 100, 100, this.skyColor, 0.16).setOrigin(0, 0).setBlendMode(import_phaser.default.BlendModes.SCREEN).setDepth(2);
      this.lampBeam = this.add.graphics().setDepth(6);
      this.podSprite = this.add.image(this.podX, this.podY, "terrarium_pod").setOrigin(0.5, 0.5).setDepth(10);
      const archetypes = ["emerald", "teal", "crimson", "black"];
      this.plantSprites = {};
      for (const arch of archetypes) {
        const sp = this.add.image(this.podX, this.plantBaseY, `plant_${arch}`).setOrigin(0.5, 0.96).setDepth(14).setAlpha(arch === this.activeArchetype ? 1 : 0);
        this.plantSprites[arch] = sp;
      }
      this.fxGraphics = this.add.graphics().setDepth(18);
      this.glassOverlay = this.add.graphics().setDepth(20);
      this.shieldGraphics = this.add.graphics().setDepth(22);
      for (let i = 0; i < 26; i++) {
        this.dust.push({
          x: Math.random() * this.scale.width,
          y: Math.random() * this.scale.height,
          vx: (Math.random() - 0.5) * 10,
          vy: -4 - Math.random() * 10,
          r: 1.2 + Math.random() * 2.2,
          alpha: 0.15 + Math.random() * 0.35
        });
      }
      this.layoutScene(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
      this.onReadyCb?.();
    }
    layoutScene(w, h) {
      if (!this.bg || !this.podSprite) return;
      const bgScale = Math.max(w / this.bg.width, h / this.bg.height);
      this.bg.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      this.skyOverlay.setSize(w, h);
      const isPortrait = w <= 760;
      const isCompactLandscape = h <= 460 && w > 600;
      if (isPortrait) {
        this.podX = w * 0.5;
        this.podY = h * 0.22;
        const maxPodH = Math.max(150, h * 0.3);
        this.podScale = maxPodH / 512;
        this.lampY = Math.max(24, this.podY - 235 * this.podScale);
      } else if (isCompactLandscape) {
        this.podX = w * 0.23;
        this.podY = h * 0.52;
        const maxPodH = Math.max(180, h * 0.62);
        this.podScale = maxPodH / 512;
        this.lampY = Math.max(24, this.podY - 255 * this.podScale);
      } else {
        this.podX = w * 0.235;
        this.podY = h * 0.5;
        const maxPodH = Math.min(440, h * 0.58, w * 0.36);
        this.podScale = maxPodH / 512;
        this.lampY = Math.max(46, this.podY - 260 * this.podScale);
      }
      this.podSprite.setPosition(this.podX, this.podY).setScale(this.podScale);
      this.plantBaseY = this.podY + 96 * this.podScale;
      this.plantTargetHeight = 225 * this.podScale;
      for (const arch of Object.keys(this.plantSprites)) {
        this.plantSprites[arch].setPosition(this.podX, this.plantBaseY);
      }
      this.drawGlassSheen();
    }
    syncVisualState(params) {
      this.currentMission = params.mission;
      this.currentCurve = params.curve;
      this.activeArchetype = params.archetype;
      this.lampColor = params.mission.lampTint;
      this.skyColor = params.mission.skyTint;
      this.isTesting = params.isTesting;
      this.biomassPct = params.biomassPct;
      this.healthPct = params.healthPct;
      this.flarePhase = params.flarePhase;
      this.shieldStrength = params.shieldBoostActive ? 1 : params.curve.uvShield / 100;
      this.shieldBoostActive = params.shieldBoostActive;
      if (this.skyOverlay) {
        this.skyOverlay.setFillStyle(
          params.flarePhase === "active" ? 12138751 : this.skyColor,
          params.flarePhase === "active" ? 0.32 : params.flarePhase === "warning" ? 0.24 : 0.16
        );
      }
    }
    triggerScorchEffect() {
      this.scorchFlash = 0.28;
      if (this.cameras?.main) {
        this.cameras.main.shake(120, 45e-4);
      }
    }
    getPlantAnchor() {
      return { x: Math.round(this.podX), y: Math.round(this.plantBaseY) };
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.onStepCb?.(dt);
      this.stepVisuals(dt);
    }
    stepVisuals(dt) {
      this.elapsed += dt;
      if (this.scorchFlash > 0) {
        this.scorchFlash = Math.max(0, this.scorchFlash - dt);
      }
      const growthFactor = 0.56 + Math.min(100, Math.max(0, this.biomassPct)) / 100 * 0.52;
      const sway = Math.sin(this.elapsed * (this.isTesting ? 2.8 : 1.5)) * 0.025;
      const breathe = 1 + Math.sin(this.elapsed * 2.2) * 0.015;
      for (const arch of Object.keys(this.plantSprites)) {
        const sp = this.plantSprites[arch];
        const targetAlpha = arch === this.activeArchetype ? 1 : 0;
        const nextAlpha = import_phaser.default.Math.Linear(sp.alpha, targetAlpha, Math.min(1, dt * 8));
        sp.setAlpha(nextAlpha);
        const baseScale = this.plantTargetHeight / PLANT_BODY_HEIGHTS[arch] * growthFactor;
        sp.setScale(baseScale * breathe, baseScale * (2 - breathe));
        sp.setRotation(sway);
        if (this.scorchFlash > 0.01) {
          sp.setTint(16733491).setTintMode(import_phaser.default.TintModes.FILL);
        } else if (this.healthPct < 45) {
          sp.setTint(13142136).setTintMode(import_phaser.default.TintModes.MULTIPLY);
        } else {
          sp.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
        }
      }
      this.drawLampBeam();
      const spawnRate = this.isTesting ? this.flarePhase === "active" ? 42 : 24 : 4.5;
      this.spawnAccum += dt * spawnRate;
      while (this.spawnAccum >= 1) {
        this.spawnAccum -= 1;
        this.spawnPhoton();
      }
      this.updatePhotons(dt);
      const w = this.scale.width;
      const h = this.scale.height;
      for (const d of this.dust) {
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        if (d.y < -8) {
          d.y = h + 8;
          d.x = Math.random() * w;
        }
        if (d.x < -8) d.x = w + 8;
        if (d.x > w + 8) d.x = -8;
      }
      this.drawParticles();
      this.drawShieldDome();
    }
    drawLampBeam() {
      this.lampBeam.clear();
      const beamTopW = 54 * this.podScale;
      const beamBotW = 195 * this.podScale;
      const topY = this.lampY;
      const botY = this.plantBaseY + 12 * this.podScale;
      const beamAlpha = this.isTesting ? this.flarePhase === "active" ? 0.36 : 0.24 : 0.09;
      const color = this.flarePhase === "active" ? 13659135 : this.flarePhase === "warning" ? Math.sin(this.elapsed * 16) > 0 ? 14710783 : this.lampColor : this.lampColor;
      this.lampBeam.fillStyle(color, beamAlpha);
      this.lampBeam.beginPath();
      this.lampBeam.moveTo(this.podX - beamTopW, topY);
      this.lampBeam.lineTo(this.podX + beamTopW, topY);
      this.lampBeam.lineTo(this.podX + beamBotW, botY);
      this.lampBeam.lineTo(this.podX - beamBotW, botY);
      this.lampBeam.closePath();
      this.lampBeam.fillPath();
      this.lampBeam.fillStyle(16777215, beamAlpha * 0.42);
      this.lampBeam.beginPath();
      this.lampBeam.moveTo(this.podX - beamTopW * 0.5, topY);
      this.lampBeam.lineTo(this.podX + beamTopW * 0.5, topY);
      this.lampBeam.lineTo(this.podX + beamBotW * 0.45, botY);
      this.lampBeam.lineTo(this.podX - beamBotW * 0.45, botY);
      this.lampBeam.closePath();
      this.lampBeam.fillPath();
      this.lampBeam.fillStyle(color, this.isTesting ? 0.92 : 0.45);
      this.lampBeam.fillRoundedRect(
        this.podX - beamTopW * 0.95,
        topY - 6 * this.podScale,
        beamTopW * 1.9,
        12 * this.podScale,
        6 * this.podScale
      );
    }
    drawGlassSheen() {
      this.glassOverlay.clear();
      const domeW = 104 * this.podScale;
      const domeTop = this.podY - 190 * this.podScale;
      const domeH = 260 * this.podScale;
      this.glassOverlay.lineStyle(3 * this.podScale, 14219519, 0.22);
      this.glassOverlay.beginPath();
      this.glassOverlay.moveTo(this.podX - domeW * 0.72, domeTop + 26 * this.podScale);
      this.glassOverlay.lineTo(this.podX - domeW * 0.72, domeTop + domeH);
      this.glassOverlay.strokePath();
    }
    spawnPhoton() {
      if (!this.currentMission || this.photons.length > 90) return;
      const em = this.currentMission.emission;
      const uvWeight = em.uv * (this.flarePhase === "active" ? 4.2 : 0.7);
      const weights = [
        { band: "uv", w: uvWeight },
        { band: "blue", w: em.blue },
        { band: "green", w: em.green },
        { band: "red", w: em.red },
        { band: "ir", w: em.ir }
      ];
      const sum = weights.reduce((acc, item) => acc + item.w, 0);
      let r = Math.random() * sum;
      let band = "green";
      for (const item of weights) {
        r -= item.w;
        if (r <= 0) {
          band = item.band;
          break;
        }
      }
      const spread = 85 * this.podScale;
      this.photons.push({
        x: this.podX + (Math.random() - 0.5) * spread * 1.5,
        y: this.lampY + 8 * this.podScale,
        vx: (Math.random() - 0.5) * 18,
        vy: (band === "uv" && this.flarePhase === "active" ? 290 : 185) * Math.max(0.65, this.podScale),
        band,
        color: BAND_COLORS[band],
        radius: (band === "uv" && this.flarePhase === "active" ? 5.2 : 3.6) * Math.max(0.75, this.podScale),
        state: "falling",
        life: 0,
        maxLife: 1.8
      });
    }
    updatePhotons(dt) {
      const leafHitY = this.plantBaseY - 75 * this.podScale;
      const shieldHitY = this.plantBaseY - 145 * this.podScale;
      for (let i = this.photons.length - 1; i >= 0; i--) {
        const p = this.photons[i];
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.state === "falling") {
          if (p.band === "uv" && p.y >= shieldHitY) {
            const blockChance = this.shieldBoostActive ? 0.96 : this.currentCurve.uvShield / 100;
            if (Math.random() < blockChance) {
              p.state = "deflected";
              p.vx = (p.x < this.podX ? -1 : 1) * (95 + Math.random() * 80);
              p.vy = -70 - Math.random() * 60;
              p.color = 6809849;
              p.life = 0;
              p.maxLife = 0.42;
              continue;
            }
          }
          if (p.y >= leafHitY) {
            if (p.band === "uv") {
              p.state = "absorbed";
              p.vx = (Math.random() - 0.5) * 90;
              p.vy = -40;
              p.color = 16731501;
              p.life = 0;
              p.maxLife = 0.35;
            } else {
              const absorbProb = this.currentCurve[p.band] / 100;
              if (Math.random() < absorbProb) {
                p.state = "absorbed";
                p.vx = (Math.random() - 0.5) * 28;
                p.vy = -52 - Math.random() * 35;
                p.color = 8322226;
                p.life = 0;
                p.maxLife = 0.65;
                if (this.isTesting && Math.random() < 0.16) {
                  this.onPhotonAbsorbedCb?.();
                }
              } else {
                p.state = "reflected";
                p.vx = (p.x < this.podX ? -1 : 1) * (75 + Math.random() * 75);
                p.vy = -55 - Math.random() * 65;
                p.life = 0;
                p.maxLife = 0.55;
              }
            }
          }
        }
        if (p.life >= p.maxLife || p.y > this.plantBaseY + 40) {
          this.photons.splice(i, 1);
        }
      }
    }
    drawParticles() {
      this.fxGraphics.clear();
      for (const d of this.dust) {
        this.fxGraphics.fillStyle(10217471, d.alpha);
        this.fxGraphics.fillCircle(d.x, d.y, d.r);
      }
      for (const p of this.photons) {
        const fade = 1 - p.life / p.maxLife;
        const alpha = p.state === "falling" ? 0.9 : Math.max(0, fade);
        this.fxGraphics.fillStyle(p.color, alpha * 0.32);
        this.fxGraphics.fillCircle(p.x, p.y, p.radius * 2.1);
        this.fxGraphics.fillStyle(p.color, alpha);
        this.fxGraphics.fillCircle(p.x, p.y, p.radius);
        if (p.state === "falling") {
          this.fxGraphics.lineStyle(2, p.color, alpha * 0.55);
          this.fxGraphics.beginPath();
          this.fxGraphics.moveTo(p.x, p.y);
          this.fxGraphics.lineTo(p.x - p.vx * 0.04, p.y - p.vy * 0.045);
          this.fxGraphics.strokePath();
        }
      }
    }
    drawShieldDome() {
      this.shieldGraphics.clear();
      if (this.shieldStrength < 0.25 && !this.shieldBoostActive) return;
      const pulse = 0.85 + Math.sin(this.elapsed * (this.shieldBoostActive ? 10 : 3)) * 0.15;
      const alpha = this.shieldBoostActive ? 0.62 * pulse : (this.shieldStrength - 0.2) / 0.8 * 0.28 * pulse;
      const color = this.shieldBoostActive ? 6809849 : 12616956;
      const rx = 114 * this.podScale;
      const ry = 172 * this.podScale;
      const cy = this.podY - 22 * this.podScale;
      this.shieldGraphics.lineStyle(this.shieldBoostActive ? 4 : 2.5, color, alpha);
      this.shieldGraphics.strokeEllipse(this.podX, cy, rx * 2, ry * 2);
      if (this.shieldBoostActive) {
        this.shieldGraphics.fillStyle(3718648, 0.11 * pulse);
        this.shieldGraphics.fillEllipse(this.podX, cy, rx * 2, ry * 2);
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

  // src/systems/audio.ts
  var LabAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.55,
        muteStorageKey: "starlight_pigment_lab_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        bgm: "assets/audio/lab_bgm.mp3",
        slider: "assets/audio/sfx_slider.wav",
        photon: "assets/audio/sfx_photon.wav",
        test_start: "assets/audio/sfx_test_start.wav",
        flare_warn: "assets/audio/sfx_flare_warn.wav",
        shield: "assets/audio/sfx_shield.wav",
        scorch: "assets/audio/sfx_scorch.wav",
        success: "assets/audio/sfx_success.wav",
        fail: "assets/audio/sfx_fail.wav"
      });
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 600 });
      }
    }
    play(key, opts) {
      this.mgr.playSfx(key, opts);
    }
    toggleMute() {
      return this.mgr.toggleMute();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    dispose() {
      this.mgr.dispose();
    }
  };

  // src/systems/storage.ts
  var SAVE_KEY = "starlight_pigment_lab_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    unlockedIndex: 0,
    bestStars: { G: 0, K: 0, M: 0, F: 0 },
    bestScores: { G: 0, K: 0, M: 0, F: 0 },
    seenConcepts: [],
    tutorialDone: false
  };
  async function loadLabSave() {
    const raw = await loadState(SAVE_KEY, null);
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const stars = raw.bestStars && typeof raw.bestStars === "object" ? raw.bestStars : {};
    const scores = raw.bestScores && typeof raw.bestScores === "object" ? raw.bestScores : {};
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(raw.highScore) ? Math.max(0, raw.highScore) : 0,
      unlockedIndex: Number.isFinite(raw.unlockedIndex) ? Math.min(3, Math.max(0, raw.unlockedIndex)) : 0,
      bestStars: {
        G: Number.isFinite(stars.G) ? stars.G : 0,
        K: Number.isFinite(stars.K) ? stars.K : 0,
        M: Number.isFinite(stars.M) ? stars.M : 0,
        F: Number.isFinite(stars.F) ? stars.F : 0
      },
      bestScores: {
        G: Number.isFinite(scores.G) ? scores.G : 0,
        K: Number.isFinite(scores.K) ? scores.K : 0,
        M: Number.isFinite(scores.M) ? scores.M : 0,
        F: Number.isFinite(scores.F) ? scores.F : 0
      },
      seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts.filter((c) => typeof c === "string") : [],
      tutorialDone: Boolean(raw.tutorialDone)
    };
  }
  function saveLabState(data) {
    void saveState(SAVE_KEY, data);
  }
  function setupLabAutoSave(getSnapshot) {
    return registerAutoSave(() => getSnapshot(), { key: SAVE_KEY, intervalMs: 12e3 });
  }

  // src/ui/SpectrumCanvas.ts
  var HANDLES = [
    { key: "uvShield", label: "UV", nm: "320nm", color: "#c084fc", xFrac: 0.1 },
    { key: "blue", label: "Blue", nm: "450nm", color: "#38bdf8", xFrac: 0.3 },
    { key: "green", label: "Green", nm: "540nm", color: "#4ade80", xFrac: 0.5 },
    { key: "red", label: "Red", nm: "660nm", color: "#fb7185", xFrac: 0.7 },
    { key: "ir", label: "IR", nm: "850nm", color: "#f472b6", xFrac: 0.9 }
  ];
  var SpectrumCanvas = class {
    canvas;
    ctx;
    draggingKey = null;
    onCurveChange;
    padLeft = 28;
    padRight = 14;
    padTop = 22;
    padBottom = 26;
    constructor(canvas, onCurveChange) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable for spectrum canvas");
      this.ctx = ctx;
      this.onCurveChange = onCurveChange;
      this.bindPointerEvents();
    }
    bindPointerEvents() {
      const getPos = (e) => {
        const rect = this.canvas.getBoundingClientRect();
        return {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          w: rect.width,
          h: rect.height
        };
      };
      const applyY = (key, y, h) => {
        const plotH = Math.max(20, h - this.padTop - this.padBottom);
        const norm = 1 - (y - this.padTop) / plotH;
        const val = Math.round(Math.min(100, Math.max(0, norm * 100)));
        this.onCurveChange(key, val);
      };
      this.canvas.addEventListener("pointerdown", (e) => {
        const { x, y, w, h } = getPos(e);
        const plotW = w - this.padLeft - this.padRight;
        let bestKey = "blue";
        let bestDist = Infinity;
        for (const hSpec of HANDLES) {
          const hx = this.padLeft + hSpec.xFrac * plotW;
          const d = Math.abs(x - hx);
          if (d < bestDist) {
            bestDist = d;
            bestKey = hSpec.key;
          }
        }
        this.draggingKey = bestKey;
        this.canvas.setPointerCapture(e.pointerId);
        applyY(bestKey, y, h);
      });
      this.canvas.addEventListener("pointermove", (e) => {
        if (!this.draggingKey) return;
        const { y, h } = getPos(e);
        applyY(this.draggingKey, y, h);
      });
      const endDrag = (e) => {
        if (!this.draggingKey) return;
        this.draggingKey = null;
        if (this.canvas.hasPointerCapture(e.pointerId)) {
          this.canvas.releasePointerCapture(e.pointerId);
        }
      };
      this.canvas.addEventListener("pointerup", endDrag);
      this.canvas.addEventListener("pointercancel", endDrag);
    }
    render(mission, curve, flarePhase, shieldBoostActive, pulsePhase) {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
        this.canvas.width = targetW;
        this.canvas.height = targetH;
      }
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(dpr, dpr);
      const w = rect.width;
      const h = rect.height;
      const plotW = w - this.padLeft - this.padRight;
      const plotH = h - this.padTop - this.padBottom;
      const baseY = this.padTop + plotH;
      ctx.clearRect(0, 0, w, h);
      const bgGrad = ctx.createLinearGradient(this.padLeft, 0, this.padLeft + plotW, 0);
      bgGrad.addColorStop(0, "rgba(139, 92, 246, 0.16)");
      bgGrad.addColorStop(0.26, "rgba(56, 189, 248, 0.14)");
      bgGrad.addColorStop(0.5, "rgba(74, 222, 128, 0.14)");
      bgGrad.addColorStop(0.72, "rgba(251, 113, 133, 0.15)");
      bgGrad.addColorStop(1, "rgba(190, 24, 93, 0.18)");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(this.padLeft, this.padTop, plotW, plotH);
      ctx.strokeStyle = "rgba(148, 197, 235, 0.14)";
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const gy = this.padTop + plotH * i / 4;
        ctx.beginPath();
        ctx.moveTo(this.padLeft, gy);
        ctx.lineTo(this.padLeft + plotW, gy);
        ctx.stroke();
      }
      const uvVal = Math.min(
        100,
        mission.emission.uv * (flarePhase === "active" ? 2.4 : flarePhase === "warning" ? 1.55 : 1)
      );
      const starVals = [
        uvVal,
        mission.emission.blue,
        mission.emission.green,
        mission.emission.red,
        mission.emission.ir
      ];
      const starPts = HANDLES.map((hSpec, i) => ({
        x: this.padLeft + hSpec.xFrac * plotW,
        y: baseY - starVals[i] / 100 * plotH
      }));
      const starGrad = ctx.createLinearGradient(this.padLeft, 0, this.padLeft + plotW, 0);
      starGrad.addColorStop(0, flarePhase === "active" ? "rgba(216, 70, 255, 0.65)" : "rgba(168, 85, 247, 0.42)");
      starGrad.addColorStop(0.28, "rgba(56, 189, 248, 0.45)");
      starGrad.addColorStop(0.5, "rgba(74, 222, 128, 0.45)");
      starGrad.addColorStop(0.72, "rgba(251, 113, 133, 0.48)");
      starGrad.addColorStop(1, "rgba(232, 67, 147, 0.48)");
      ctx.beginPath();
      ctx.moveTo(this.padLeft, baseY);
      ctx.lineTo(starPts[0].x, starPts[0].y);
      this.traceSmooth(ctx, starPts);
      ctx.lineTo(this.padLeft + plotW, baseY);
      ctx.closePath();
      ctx.fillStyle = starGrad;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(starPts[0].x, starPts[0].y);
      this.traceSmooth(ctx, starPts);
      ctx.strokeStyle = mission.starColorHex;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      const plantPts = HANDLES.slice(1).map((hSpec) => ({
        x: this.padLeft + hSpec.xFrac * plotW,
        y: baseY - curve[hSpec.key] / 100 * plotH
      }));
      const overlapPts = HANDLES.slice(1).map((hSpec, idx) => {
        const sVal = starVals[idx + 1];
        const pVal = curve[hSpec.key];
        const cap = Math.min(sVal, pVal);
        return {
          x: this.padLeft + hSpec.xFrac * plotW,
          y: baseY - cap / 100 * plotH
        };
      });
      ctx.beginPath();
      ctx.moveTo(overlapPts[0].x, baseY);
      ctx.lineTo(overlapPts[0].x, overlapPts[0].y);
      this.traceSmooth(ctx, overlapPts);
      ctx.lineTo(overlapPts[overlapPts.length - 1].x, baseY);
      ctx.closePath();
      ctx.fillStyle = "rgba(62, 240, 220, 0.22)";
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(plantPts[0].x, plantPts[0].y);
      this.traceSmooth(ctx, plantPts);
      ctx.strokeStyle = "#3ef0dc";
      ctx.lineWidth = 3;
      ctx.stroke();
      const uvX = this.padLeft + HANDLES[0].xFrac * plotW;
      const effShield = shieldBoostActive ? Math.max(96, curve.uvShield + 45) : curve.uvShield;
      const uvY = baseY - effShield / 100 * plotH;
      ctx.strokeStyle = shieldBoostActive ? "#67e8f9" : "#c084fc";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(uvX, baseY);
      ctx.lineTo(uvX, uvY);
      ctx.stroke();
      for (let i = 0; i < HANDLES.length; i++) {
        const hSpec = HANDLES[i];
        const hx = this.padLeft + hSpec.xFrac * plotW;
        const val = hSpec.key === "uvShield" && shieldBoostActive ? Math.max(96, curve.uvShield + 45) : curve[hSpec.key];
        const hy = baseY - val / 100 * plotH;
        const isDragging = this.draggingKey === hSpec.key;
        const radius = isDragging ? 9 : 7;
        ctx.beginPath();
        ctx.arc(hx, hy, radius + 4, 0, Math.PI * 2);
        ctx.fillStyle = hSpec.color + (isDragging ? "66" : "33");
        ctx.fill();
        ctx.beginPath();
        ctx.arc(hx, hy, radius, 0, Math.PI * 2);
        ctx.fillStyle = "#071324";
        ctx.fill();
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = hSpec.color;
        ctx.stroke();
        ctx.font = '700 11px "Chakra Petch", sans-serif';
        ctx.fillStyle = hSpec.color;
        ctx.textAlign = "center";
        ctx.fillText(hSpec.label, hx, h - 10);
      }
      ctx.font = '700 10px "Chakra Petch", sans-serif';
      ctx.textAlign = "left";
      ctx.fillStyle = mission.starColorHex;
      ctx.fillText("--- Starlight", this.padLeft + 4, 14);
      ctx.fillStyle = "#3ef0dc";
      ctx.fillText("\u2501\u2501 Leaf Absorption", this.padLeft + 90, 14);
      if (flarePhase !== "none") {
        const a = 0.25 + Math.abs(Math.sin(pulsePhase * 6)) * 0.4;
        ctx.strokeStyle = `rgba(232, 121, 249, ${a.toFixed(2)})`;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(this.padLeft + 1, this.padTop + 1, plotW * 0.21, plotH - 2);
      }
      ctx.restore();
    }
    traceSmooth(ctx, pts) {
      for (let i = 0; i < pts.length - 1; i++) {
        const midX = (pts[i].x + pts[i + 1].x) / 2;
        const midY = (pts[i].y + pts[i + 1].y) / 2;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
      }
      const last = pts[pts.length - 1];
      ctx.lineTo(last.x, last.y);
    }
  };

  // src/ui/LabUI.ts
  var TUTORIAL_STEPS = [
    {
      step: "STEP 1 OF 4 \u2022 READ THE SPECTRUM",
      text: "Look at the glowing dashed curve! It shows what colors of light our host star emits\u2014from UV to Infrared.",
      needsAction: false
    },
    {
      step: "STEP 2 OF 4 \u2022 TUNE LEAF PIGMENTS",
      text: "Drag a point on the graph or move any Pigment Slider (or tap a Preset) to shape what light your alien leaf absorbs!",
      needsAction: true
    },
    {
      step: "STEP 3 OF 4 \u2022 RUN A GROWTH TEST",
      text: "Great tuning! Now press RUN GROWTH TEST to turn on the Star Lamp and watch photons fuel your plant.",
      needsAction: true
    },
    {
      step: "STEP 4 OF 4 \u2022 WATCH BIOMASS GROW",
      text: "Absorbed photons spark into green bio-energy while reflected photons bounce off\u2014giving your plant its leaf color!",
      needsAction: false
    }
  ];
  var LabUI = class {
    cbs;
    spectrumCanvas;
    // DOM refs
    titleOverlay = document.getElementById("title-overlay");
    topBar = document.getElementById("top-bar");
    labWorkspace = document.getElementById("lab-workspace");
    missionTabsEl = document.getElementById("mission-tabs");
    hudScoreEl = document.getElementById("hud-score");
    btnMute = document.getElementById("btn-mute");
    btnGuide = document.getElementById("btn-guide");
    btnStartGame = document.getElementById("btn-start-game");
    starDot = document.getElementById("star-dot");
    starName = document.getElementById("star-name");
    starDesc = document.getElementById("star-desc");
    flareBanner = document.getElementById("flare-banner");
    leafSwatch = document.getElementById("leaf-swatch");
    leafLabel = document.getElementById("leaf-label");
    testTimer = document.getElementById("test-timer");
    valGrowth = document.getElementById("val-growth");
    barGrowth = document.getElementById("bar-growth");
    valHealth = document.getElementById("val-health");
    barHealth = document.getElementById("bar-health");
    btnShieldShift = document.getElementById("btn-shield-shift");
    shieldHint = document.getElementById("shield-hint");
    presetRow = document.getElementById("preset-row");
    btnRunTest = document.getElementById("btn-run-test");
    sliders;
    sliderLabels;
    metricEnergy = document.getElementById("metric-energy");
    metricUv = document.getElementById("metric-uv");
    metricHeat = document.getElementById("metric-heat");
    tutorialBar = document.getElementById("tutorial-bar");
    tutorialStepEl = document.getElementById("tutorial-step");
    tutorialTextEl = document.getElementById("tutorial-text");
    btnTutNext = document.getElementById("btn-tut-next");
    btnTutSkip = document.getElementById("btn-tut-skip");
    modalOverlay = document.getElementById("modal-overlay");
    modalCard = document.getElementById("modal-card");
    tutorialIndex = -1;
    isTouchDevice = false;
    constructor(cbs) {
      this.cbs = cbs;
      this.isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
      const canvasEl = document.getElementById("spectrum-canvas");
      this.spectrumCanvas = new SpectrumCanvas(canvasEl, (key, val) => {
        this.cbs.onPigmentChange(key, val);
      });
      this.sliders = {
        uvShield: document.getElementById("sl-uv"),
        blue: document.getElementById("sl-blue"),
        green: document.getElementById("sl-green"),
        red: document.getElementById("sl-red"),
        ir: document.getElementById("sl-ir")
      };
      this.sliderLabels = {
        uvShield: document.getElementById("lbl-uv"),
        blue: document.getElementById("lbl-blue"),
        green: document.getElementById("lbl-green"),
        red: document.getElementById("lbl-red"),
        ir: document.getElementById("lbl-ir")
      };
      if (this.isTouchDevice) {
        this.shieldHint.textContent = "(TAP)";
      }
      this.buildPresetButtons();
      this.bindEvents();
    }
    buildPresetButtons() {
      this.presetRow.innerHTML = "";
      for (const preset of PIGMENT_PRESETS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "preset-btn";
        btn.innerHTML = `<span class="leaf-swatch" style="background:${preset.swatch}; width:9px; height:9px;"></span>${preset.name}`;
        btn.addEventListener("click", () => {
          this.cbs.onApplyPreset({ ...preset.curve });
        });
        this.presetRow.appendChild(btn);
      }
    }
    bindEvents() {
      this.btnStartGame.addEventListener("click", () => this.cbs.onStartGame());
      this.btnRunTest.addEventListener("click", () => this.cbs.onToggleTest());
      this.btnShieldShift.addEventListener("click", () => this.cbs.onShieldShift());
      this.btnMute.addEventListener("click", () => this.cbs.onToggleMute());
      this.btnGuide.addEventListener("click", () => this.openFieldGuide());
      for (const key of Object.keys(this.sliders)) {
        this.sliders[key].addEventListener("input", () => {
          const val = Number(this.sliders[key].value);
          this.cbs.onPigmentChange(key, val);
        });
      }
      this.btnTutNext.addEventListener("click", () => this.advanceTutorial(true));
      this.btnTutSkip.addEventListener("click", () => this.endTutorial());
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.topBar.classList.add("hidden");
      this.labWorkspace.classList.add("hidden");
      this.tutorialBar.classList.add("hidden");
    }
    showLab() {
      this.titleOverlay.classList.add("hidden");
      this.topBar.classList.remove("hidden");
      this.labWorkspace.classList.remove("hidden");
    }
    renderMissionTabs(currentId, save) {
      this.missionTabsEl.innerHTML = "";
      for (const m of MISSIONS) {
        const unlocked = m.index <= save.unlockedIndex;
        const stars = save.bestStars[m.id] || 0;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mission-tab" + (m.id === currentId ? " active" : "");
        btn.disabled = !unlocked;
        const starBadge = stars > 0 ? ` ${"\u2605".repeat(stars)}` : unlocked ? "" : " \u{1F512}";
        btn.innerHTML = `<span class="mission-dot" style="background:${m.starColorHex};"></span><span>${m.shortName}${starBadge}</span>`;
        btn.addEventListener("click", () => {
          if (unlocked) this.cbs.onSelectMission(m.id);
        });
        this.missionTabsEl.appendChild(btn);
      }
    }
    updateMuteLabel(muted) {
      this.btnMute.textContent = muted ? "Muted" : "SFX On";
    }
    updateScore(score) {
      this.hudScoreEl.textContent = String(Math.round(score));
    }
    updateMissionHeader(mission) {
      this.starDot.style.background = mission.starColorHex;
      this.starName.textContent = mission.name;
      this.starDesc.textContent = `${mission.starClass} \u2022 ${mission.temperatureK.toLocaleString()} K \u2014 ${mission.subtitle}`;
    }
    syncSliders(curve) {
      for (const key of Object.keys(this.sliders)) {
        const v = Math.round(curve[key]);
        if (Number(this.sliders[key].value) !== v) {
          this.sliders[key].value = String(v);
        }
        this.sliderLabels[key].textContent = `${v}%`;
      }
    }
    updateTelemetry(params) {
      const { evalRes, testing, biomass, health, timeRemaining, flarePhase, shieldBoostActive, shieldCooldown } = params;
      this.leafSwatch.style.background = evalRes.leafHex;
      this.leafLabel.textContent = evalRes.leafColorName;
      const gPct = Math.min(100, Math.max(0, Math.round(biomass)));
      const hPct = Math.min(100, Math.max(0, Math.round(health)));
      this.valGrowth.textContent = `${gPct}%`;
      this.barGrowth.style.width = `${gPct}%`;
      this.valHealth.textContent = `${hPct}%`;
      this.barHealth.style.width = `${hPct}%`;
      this.barHealth.style.background = hPct < 35 ? "linear-gradient(90deg, #ef4444, #f97316)" : hPct < 65 ? "linear-gradient(90deg, #f59e0b, #eab308)" : "linear-gradient(90deg, #39e58c, #a3e635)";
      this.testTimer.textContent = testing ? `${timeRemaining.toFixed(1)}s` : "READY";
      this.metricEnergy.textContent = `+${evalRes.netEnergyRate.toFixed(1)}/s`;
      this.metricEnergy.style.color = evalRes.netEnergyRate >= 7.2 ? "#39e58c" : evalRes.netEnergyRate >= 4.5 ? "#ffbe4f" : "#fb7185";
      this.metricUv.textContent = evalRes.uvRiskLevel;
      this.metricUv.style.color = evalRes.uvRiskLevel === "SAFE" ? "#3ef0dc" : evalRes.uvRiskLevel === "LOW" ? "#a3e635" : evalRes.uvRiskLevel === "HIGH" ? "#ffbe4f" : "#ff4d6d";
      this.metricHeat.textContent = evalRes.heatStatus;
      this.metricHeat.style.color = evalRes.heatStatus === "OPTIMAL" ? "#39e58c" : evalRes.heatStatus === "SCARCE" ? "#60a5fa" : "#ff6b6b";
      if (testing && flarePhase !== "none") {
        this.flareBanner.classList.remove("hidden");
        const titleEl = this.flareBanner.querySelector(".flare-banner-title");
        titleEl.textContent = flarePhase === "warning" ? "UV SOLAR FLARE INCOMING!" : "UV FLARE STRIKING NOW!";
      } else {
        this.flareBanner.classList.add("hidden");
      }
      this.btnShieldShift.disabled = !testing || shieldCooldown > 0;
      this.btnShieldShift.classList.toggle("urgent", testing && flarePhase !== "none" && !shieldBoostActive);
      this.btnShieldShift.classList.toggle("active-shield", shieldBoostActive);
      const firstSpan = this.btnShieldShift.querySelector("span");
      if (shieldBoostActive) {
        firstSpan.textContent = "UV SHIELD ACTIVE!";
      } else if (shieldCooldown > 0) {
        firstSpan.textContent = `RECHARGING (${shieldCooldown.toFixed(1)}s)`;
      } else {
        firstSpan.textContent = "ACTIVATE UV SHIELD SHIFT";
      }
      this.btnRunTest.textContent = testing ? "STOP GROWTH TEST" : "RUN GROWTH TEST";
      this.btnRunTest.classList.toggle("running", testing);
    }
    // Interactive Tutorial
    startTutorial() {
      this.tutorialIndex = 0;
      this.renderTutorialStep();
    }
    notifyTutorialAction(action) {
      if (this.tutorialIndex === 1 && action === "pigment_tuned") {
        this.advanceTutorial(true);
      } else if (this.tutorialIndex === 2 && action === "test_started") {
        this.advanceTutorial(true);
      }
    }
    advanceTutorial(force) {
      if (this.tutorialIndex < 0) return;
      if (!force && TUTORIAL_STEPS[this.tutorialIndex]?.needsAction) return;
      this.tutorialIndex += 1;
      if (this.tutorialIndex >= TUTORIAL_STEPS.length) {
        this.endTutorial();
      } else {
        this.renderTutorialStep();
      }
    }
    renderTutorialStep() {
      const step = TUTORIAL_STEPS[this.tutorialIndex];
      if (!step) {
        this.tutorialBar.classList.add("hidden");
        return;
      }
      this.tutorialBar.classList.remove("hidden");
      this.tutorialStepEl.textContent = step.step;
      this.tutorialTextEl.textContent = step.text;
      this.btnTutNext.textContent = this.tutorialIndex === TUTORIAL_STEPS.length - 1 ? "Done" : "Next";
      this.btnTutNext.classList.toggle("hidden", step.needsAction);
    }
    endTutorial() {
      this.tutorialIndex = -1;
      this.tutorialBar.classList.add("hidden");
      this.cbs.onTutorialDone();
    }
    // Concept Pop-up Dialogue
    showConceptModal(concept) {
      this.modalCard.innerHTML = `
      <div class="modal-header">
        <img class="modal-portrait" src="assets/sprites/botanist_portrait.png" alt="Dr. Lin" />
        <div>
          <div class="modal-tag">${concept.tag}</div>
          <h2 class="modal-title">${concept.title}</h2>
        </div>
      </div>
      <p class="modal-body">${concept.body}</p>
      <div class="real-world-box">
        <strong>Real-World Astro-Botany</strong>
        ${concept.realWorld}
      </div>
      <div class="modal-btn-row">
        <button id="modal-close-btn" class="primary-btn" type="button" style="flex:0 0 auto; min-width:140px;">Got It!</button>
      </div>
    `;
      this.modalOverlay.classList.remove("hidden");
      document.getElementById("modal-close-btn")?.addEventListener("click", () => {
        this.closeModal();
      });
    }
    // Mission Complete / Scorched Summary Modal
    showResultModal(params) {
      const starStr = params.won ? "\u2605".repeat(params.stars) + "\u2606".repeat(3 - params.stars) : "\u2606\u2606\u2606";
      const title = params.won ? "SPECIMEN THRIVED!" : "SPECIMEN SCORCHED / STALLED";
      const tag = params.won ? `${params.mission.shortName} \u2022 GROWTH COMPLETE` : `${params.mission.shortName} \u2022 TRY ADJUSTING PIGMENTS`;
      const body = params.won ? `Your ${params.leafColorName} specimen thrived under ${params.mission.name}! You captured enough starlight to reach full bloom while keeping the leaves healthy.` : params.health <= 0 ? `Intense UV radiation scorched your plant! Try raising the UV Shielding slider or triggering SHIELD SHIFT during solar flares.` : `Your plant didn't capture enough net energy before the test ended. Hint: ${params.mission.idealHint}`;
      this.modalCard.innerHTML = `
      <div class="modal-header">
        <img class="modal-portrait" src="assets/sprites/botanist_portrait.png" alt="Dr. Lin" />
        <div>
          <div class="modal-tag">${tag}</div>
          <h2 class="modal-title">${title}</h2>
        </div>
      </div>
      <div class="stars-display" style="color:${params.won ? "#ffbe4f" : "#64748b"};">${starStr}</div>
      <div class="result-stats">
        <div class="metric-card">
          <div class="metric-card-label">Biomass</div>
          <div class="metric-card-val" style="color:#39e58c;">${Math.round(params.biomass)}%</div>
        </div>
        <div class="metric-card">
          <div class="metric-card-label">Health</div>
          <div class="metric-card-val" style="color:#3ef0dc;">${Math.round(params.health)}%</div>
        </div>
        <div class="metric-card">
          <div class="metric-card-label">Score</div>
          <div class="metric-card-val" style="color:#ffbe4f;">+${params.scoreEarned}</div>
        </div>
      </div>
      <p class="modal-body">${body}</p>
      <div class="modal-btn-row">
        <button id="modal-retry-btn" class="secondary-btn" type="button">Tune Again</button>
        ${params.won && params.nextMissionId ? `<button id="modal-next-btn" class="primary-btn" type="button" style="flex:0 0 auto; min-width:160px;">Next Star \u2192</button>` : ""}
      </div>
    `;
      this.modalOverlay.classList.remove("hidden");
      document.getElementById("modal-retry-btn")?.addEventListener("click", () => {
        this.closeModal();
        params.onRetry();
      });
      document.getElementById("modal-next-btn")?.addEventListener("click", () => {
        this.closeModal();
        params.onNext();
      });
    }
    openFieldGuide() {
      const itemsHtml = Object.values(CONCEPTS).map(
        (c) => `
        <div class="guide-item">
          <h4>${c.title}</h4>
          <p>${c.body}</p>
        </div>`
      ).join("");
      this.modalCard.innerHTML = `
      <div class="modal-header">
        <img class="modal-portrait" src="assets/sprites/botanist_portrait.png" alt="Dr. Lin" />
        <div>
          <div class="modal-tag">KEPLER-186F RESEARCH ARCHIVE</div>
          <h2 class="modal-title">Astro-Botany Field Guide</h2>
        </div>
      </div>
      <div class="guide-list">${itemsHtml}</div>
      <div class="modal-btn-row">
        <button id="modal-close-btn" class="primary-btn" type="button" style="flex:0 0 auto; min-width:130px;">Close Guide</button>
      </div>
    `;
      this.modalOverlay.classList.remove("hidden");
      document.getElementById("modal-close-btn")?.addEventListener("click", () => {
        this.closeModal();
      });
    }
    isModalOpen() {
      return !this.modalOverlay.classList.contains("hidden");
    }
    closeModal() {
      this.modalOverlay.classList.add("hidden");
      this.cbs.onModalClosed();
    }
  };

  // src/main.ts
  var StarlightPigmentLabApp = class {
    game;
    scene;
    ui;
    audio = new LabAudio();
    save = structuredClone(DEFAULT_SAVE);
    screen = "title";
    paused = false;
    missionId = "G";
    curve = { uvShield: 35, blue: 85, green: 20, red: 85, ir: 15 };
    // Growth Test runtime state
    testing = false;
    elapsedTest = 0;
    biomass = 18;
    health = 100;
    totalScore = 0;
    flarePhase = "none";
    activeFlareIntensity = 1;
    lastFlareWarnIndex = -1;
    shieldBoostTimer = 0;
    shieldCooldown = 0;
    scorchSfxTimer = 0;
    pulseTime = 0;
    async boot() {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      this.save = await loadLabSave();
      this.totalScore = Object.values(this.save.bestScores).reduce((a, b) => a + b, 0);
      void this.audio.init();
      this.ui = new LabUI({
        onStartGame: () => this.startLab(),
        onSelectMission: (id) => this.selectMission(id),
        onPigmentChange: (key, val) => this.onPigmentChange(key, val),
        onApplyPreset: (curve) => this.applyPreset(curve),
        onToggleTest: () => this.toggleTest(),
        onShieldShift: () => this.triggerShieldShift(),
        onToggleMute: () => this.toggleMute(),
        onModalClosed: () => {
          this.paused = false;
        },
        onTutorialDone: () => {
          this.save.tutorialDone = true;
          saveLabState(this.save);
        }
      });
      this.ui.updateMuteLabel(this.audio.isMuted());
      this.ui.updateScore(this.totalScore);
      this.ui.showTitle();
      this.scene = new LabScene();
      this.scene.bindCallbacks({
        onReady: () => this.syncAllVisuals(),
        onStep: (dt) => this.step(dt),
        onPhotonAbsorbed: () => {
          this.audio.play("photon", { volume: 0.22, rate: 0.9 + Math.random() * 0.35, minGapMs: 140 });
        }
      });
      this.game = new import_phaser2.default.Game({
        type: import_phaser2.default.AUTO,
        parent: "game-container",
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#060b16",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          autoCenter: import_phaser2.default.Scale.NO_CENTER
        },
        render: {
          mipmapFilter: "LINEAR_MIPMAP_LINEAR",
          antialias: true
        },
        scene: [this.scene]
      });
      const canvas = this.game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          this.paused = true;
        });
        canvas.addEventListener("webglcontextrestored", () => {
          this.paused = false;
        });
      }
      this.bindKeyboard();
      setupLabAutoSave(() => this.save);
      this.registerWindowHandle();
    }
    bindKeyboard() {
      window.addEventListener("keydown", (e) => {
        if (e.code === "Space") {
          if (this.screen === "title") {
            e.preventDefault();
            this.startLab();
          } else if (this.ui.isModalOpen()) {
            e.preventDefault();
            this.ui.closeModal();
          } else if (this.testing) {
            e.preventDefault();
            this.triggerShieldShift();
          }
        } else if (e.code === "Enter") {
          if (this.screen === "title") {
            e.preventDefault();
            this.startLab();
          } else if (this.ui.isModalOpen()) {
            e.preventDefault();
            this.ui.closeModal();
          }
        } else if (e.code === "KeyM") {
          this.toggleMute();
        }
      });
    }
    getMission() {
      return MISSION_MAP[this.missionId];
    }
    startLab() {
      this.audio.unlockAndStartBgm();
      this.screen = "playing";
      this.ui.showLab();
      this.selectMission(this.missionId, true);
      if (!this.save.tutorialDone) {
        this.ui.startTutorial();
      } else {
        this.maybeShowConcept(this.getMission().introConceptId);
      }
    }
    selectMission(id, silent = false) {
      this.missionId = id;
      this.testing = false;
      this.elapsedTest = 0;
      this.biomass = 18;
      this.health = 100;
      this.flarePhase = "none";
      this.activeFlareIntensity = 1;
      this.lastFlareWarnIndex = -1;
      this.shieldBoostTimer = 0;
      this.shieldCooldown = 0;
      const mission = this.getMission();
      this.ui.renderMissionTabs(this.missionId, this.save);
      this.ui.updateMissionHeader(mission);
      this.ui.syncSliders(this.curve);
      this.syncAllVisuals();
      if (!silent) {
        this.audio.play("slider", { volume: 0.45, rate: 1.1 });
        this.maybeShowConcept(mission.introConceptId);
      }
    }
    maybeShowConcept(conceptId) {
      if (this.save.seenConcepts.includes(conceptId)) return;
      const entry = CONCEPTS[conceptId];
      if (!entry) return;
      this.save.seenConcepts.push(conceptId);
      saveLabState(this.save);
      this.paused = true;
      this.ui.showConceptModal(entry);
    }
    onPigmentChange(key, val) {
      this.audio.unlockAndStartBgm();
      this.curve[key] = Math.min(100, Math.max(0, val));
      this.ui.syncSliders(this.curve);
      this.audio.play("slider", { volume: 0.25, rate: 0.85 + val / 100 * 0.4, minGapMs: 70 });
      this.ui.notifyTutorialAction("pigment_tuned");
      this.syncAllVisuals();
    }
    applyPreset(curve) {
      this.audio.unlockAndStartBgm();
      this.curve = { ...curve };
      this.ui.syncSliders(this.curve);
      this.audio.play("slider", { volume: 0.4, rate: 1.25 });
      this.ui.notifyTutorialAction("pigment_tuned");
      this.syncAllVisuals();
    }
    toggleTest() {
      this.audio.unlockAndStartBgm();
      if (this.testing) {
        this.testing = false;
        this.flarePhase = "none";
        this.shieldBoostTimer = 0;
        this.syncAllVisuals();
        return;
      }
      this.runTest();
    }
    runTest() {
      this.audio.unlockAndStartBgm();
      this.testing = true;
      this.elapsedTest = 0;
      this.biomass = 10;
      this.health = 100;
      this.flarePhase = "none";
      this.activeFlareIntensity = 1;
      this.lastFlareWarnIndex = -1;
      this.shieldBoostTimer = 0;
      this.shieldCooldown = 0;
      this.audio.play("test_start", { volume: 0.55 });
      this.ui.notifyTutorialAction("test_started");
      this.syncAllVisuals();
    }
    triggerShieldShift() {
      if (!this.testing || this.shieldCooldown > 0) return;
      this.shieldBoostTimer = 3.8;
      this.shieldCooldown = 6.2;
      this.audio.play("shield", { volume: 0.65 });
      navigator.vibrate?.(18);
      this.syncAllVisuals();
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      this.ui.updateMuteLabel(muted);
    }
    step(dt) {
      this.pulseTime += dt;
      const mission = this.getMission();
      this.ui.spectrumCanvas.render(
        mission,
        this.curve,
        this.flarePhase,
        this.shieldBoostTimer > 0,
        this.pulseTime
      );
      if (this.paused || this.screen !== "playing") return;
      if (this.testing) {
        this.elapsedTest += dt;
        if (this.shieldBoostTimer > 0) {
          this.shieldBoostTimer = Math.max(0, this.shieldBoostTimer - dt);
        }
        if (this.shieldCooldown > 0) {
          this.shieldCooldown = Math.max(0, this.shieldCooldown - dt);
        }
        if (this.scorchSfxTimer > 0) {
          this.scorchSfxTimer = Math.max(0, this.scorchSfxTimer - dt);
        }
        let nextFlarePhase = "none";
        let nextIntensity = 1;
        for (let i = 0; i < mission.flares.length; i++) {
          const f = mission.flares[i];
          if (this.elapsedTest >= f.time && this.elapsedTest < f.time + f.warnSec) {
            nextFlarePhase = "warning";
            nextIntensity = 1.4;
            if (this.lastFlareWarnIndex !== i) {
              this.lastFlareWarnIndex = i;
              this.audio.play("flare_warn", { volume: 0.65 });
              navigator.vibrate?.([20, 40, 20]);
              this.maybeShowConcept("uv_flare");
            }
          } else if (this.elapsedTest >= f.time + f.warnSec && this.elapsedTest < f.time + f.warnSec + f.activeSec) {
            nextFlarePhase = "active";
            nextIntensity = f.intensity;
          }
        }
        this.flarePhase = nextFlarePhase;
        this.activeFlareIntensity = nextIntensity;
        const evalRes = evaluateSpectrum(
          mission,
          this.curve,
          this.flarePhase === "active",
          this.activeFlareIntensity,
          this.shieldBoostTimer > 0
        );
        this.biomass = Math.min(100, this.biomass + evalRes.netEnergyRate * dt);
        if (evalRes.uvDamageRate > 0.4) {
          this.health = Math.max(0, this.health - evalRes.uvDamageRate * dt);
          if (this.scorchSfxTimer <= 0) {
            this.scorchSfxTimer = 0.45;
            this.audio.play("scorch", { volume: 0.45 });
            this.scene.triggerScorchEffect();
          }
        } else {
          this.health = Math.min(100, this.health + 1.2 * dt);
        }
        if (this.health <= 0) {
          this.finishTest(false, evalRes.leafColorName);
        } else if (this.biomass >= mission.targetBiomass) {
          this.finishTest(true, evalRes.leafColorName);
        } else if (this.elapsedTest >= mission.durationSec) {
          this.finishTest(this.biomass >= 78, evalRes.leafColorName);
        }
      }
      this.syncAllVisuals();
    }
    finishTest(won, leafColorName) {
      this.testing = false;
      this.flarePhase = "none";
      this.shieldBoostTimer = 0;
      const mission = this.getMission();
      const timeBonus = Math.max(0, Math.round((mission.durationSec - this.elapsedTest) * 18));
      const healthBonus = Math.round(this.health * 5);
      const biomassScore = Math.round(this.biomass * 4);
      const scoreEarned = won ? biomassScore + healthBonus + timeBonus : Math.round(biomassScore * 0.4);
      let stars = 0;
      if (won) {
        stars = 1;
        if (this.health >= 72 && this.biomass >= 95) stars = 2;
        if (this.health >= 88 && this.biomass >= 100) stars = 3;
        this.save.bestStars[mission.id] = Math.max(this.save.bestStars[mission.id] || 0, stars);
        this.save.bestScores[mission.id] = Math.max(this.save.bestScores[mission.id] || 0, scoreEarned);
        this.save.unlockedIndex = Math.min(MISSIONS.length - 1, Math.max(this.save.unlockedIndex, mission.index + 1));
        this.totalScore = Object.values(this.save.bestScores).reduce((a, b) => a + b, 0);
        this.save.highScore = Math.max(this.save.highScore, this.totalScore);
        saveLabState(this.save);
        this.ui.updateScore(this.totalScore);
        this.ui.renderMissionTabs(this.missionId, this.save);
        this.audio.play("success", { volume: 0.65 });
        if (mission.id === "G" && !this.save.seenConcepts.includes("green_leaves")) {
          this.save.seenConcepts.push("green_leaves");
          saveLabState(this.save);
        }
      } else {
        this.audio.play("fail", { volume: 0.55 });
      }
      const nextMission = MISSIONS[mission.index + 1] ?? null;
      this.paused = true;
      this.ui.showResultModal({
        won,
        mission,
        stars,
        scoreEarned,
        biomass: this.biomass,
        health: this.health,
        leafColorName,
        nextMissionId: nextMission ? nextMission.id : null,
        onNext: () => {
          if (nextMission) this.selectMission(nextMission.id);
        },
        onRetry: () => {
          this.biomass = 18;
          this.health = 100;
          this.syncAllVisuals();
        }
      });
    }
    syncAllVisuals() {
      const mission = this.getMission();
      const evalRes = evaluateSpectrum(
        mission,
        this.curve,
        this.flarePhase === "active",
        this.activeFlareIntensity,
        this.shieldBoostTimer > 0
      );
      const timeRemaining = Math.max(0, mission.durationSec - this.elapsedTest);
      this.ui.updateTelemetry({
        evalRes,
        testing: this.testing,
        biomass: this.biomass,
        health: this.health,
        timeRemaining,
        flarePhase: this.flarePhase,
        shieldBoostActive: this.shieldBoostTimer > 0,
        shieldCooldown: this.shieldCooldown
      });
      if (this.scene) {
        this.scene.syncVisualState({
          mission,
          curve: this.curve,
          archetype: evalRes.archetype,
          isTesting: this.testing,
          biomassPct: this.biomass,
          healthPct: this.health,
          flarePhase: this.flarePhase,
          shieldBoostActive: this.shieldBoostTimer > 0
        });
      }
    }
    getSnapshot() {
      const mission = this.getMission();
      const evalRes = evaluateSpectrum(
        mission,
        this.curve,
        this.flarePhase === "active",
        this.activeFlareIntensity,
        this.shieldBoostTimer > 0
      );
      return {
        screen: this.screen,
        missionId: this.missionId,
        testing: this.testing,
        score: this.totalScore,
        lives: Math.max(0, Math.ceil(this.health / 34)),
        biomass: Math.round(this.biomass),
        health: Math.round(this.health),
        timeRemaining: Math.max(0, Number((mission.durationSec - this.elapsedTest).toFixed(2))),
        flarePhase: this.flarePhase,
        shieldBoostActive: this.shieldBoostTimer > 0,
        archetype: evalRes.archetype,
        player: this.scene ? this.scene.getPlantAnchor() : { x: 300, y: 380 }
      };
    }
    registerWindowHandle() {
      const app2 = this;
      const handle = {
        get state() {
          return app2.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            app2.step(dt);
            app2.scene?.stepVisuals(dt);
          }
        },
        pause() {
          app2.paused = true;
        },
        resume() {
          app2.paused = false;
        },
        startLab() {
          app2.startLab();
        },
        selectMission(id) {
          app2.selectMission(id);
        },
        runTest() {
          app2.runTest();
        },
        triggerShieldShift() {
          app2.triggerShieldShift();
        },
        setPigment(partial) {
          app2.curve = { ...app2.curve, ...partial };
          app2.ui.syncSliders(app2.curve);
          app2.syncAllVisuals();
        }
      };
      window.game = handle;
    }
  };
  var app = new StarlightPigmentLabApp();
  void app.boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTB2SmFmai9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9kYXRhL3NjaWVuY2UudHMiLCAiLi4vc3JjL3NjZW5lcy9MYWJTY2VuZS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL3N5c3RlbXMvYXVkaW8udHMiLCAiLi4vc3JjL3N5c3RlbXMvc3RvcmFnZS50cyIsICIuLi9zcmMvdWkvU3BlY3RydW1DYW52YXMudHMiLCAiLi4vc3JjL3VpL0xhYlVJLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IENPTkNFUFRTLCBldmFsdWF0ZVNwZWN0cnVtLCBNSVNTSU9OX01BUCwgTUlTU0lPTlMgfSBmcm9tICcuL2RhdGEvc2NpZW5jZSc7XG5pbXBvcnQgeyBMYWJTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0xhYlNjZW5lJztcbmltcG9ydCB7IExhYkF1ZGlvIH0gZnJvbSAnLi9zeXN0ZW1zL2F1ZGlvJztcbmltcG9ydCB7IERFRkFVTFRfU0FWRSwgbG9hZExhYlNhdmUsIHNhdmVMYWJTdGF0ZSwgc2V0dXBMYWJBdXRvU2F2ZSB9IGZyb20gJy4vc3lzdGVtcy9zdG9yYWdlJztcbmltcG9ydCB7IEdhbWVIYW5kbGUsIEdhbWVTdGF0ZVNuYXBzaG90LCBNaXNzaW9uQ29uZmlnLCBQaWdtZW50Q3VydmUsIFNhdmVEYXRhLCBTdGFySWQgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IExhYlVJIH0gZnJvbSAnLi91aS9MYWJVSSc7XG5cbmNsYXNzIFN0YXJsaWdodFBpZ21lbnRMYWJBcHAge1xuICBwcml2YXRlIGdhbWUhOiBQaGFzZXIuR2FtZTtcbiAgcHJpdmF0ZSBzY2VuZSE6IExhYlNjZW5lO1xuICBwcml2YXRlIHVpITogTGFiVUk7XG4gIHByaXZhdGUgYXVkaW8gPSBuZXcgTGFiQXVkaW8oKTtcbiAgcHJpdmF0ZSBzYXZlOiBTYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuXG4gIHByaXZhdGUgc2NyZWVuOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJyA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbWlzc2lvbklkOiBTdGFySWQgPSAnRyc7XG4gIHByaXZhdGUgY3VydmU6IFBpZ21lbnRDdXJ2ZSA9IHsgdXZTaGllbGQ6IDM1LCBibHVlOiA4NSwgZ3JlZW46IDIwLCByZWQ6IDg1LCBpcjogMTUgfTtcblxuICAvLyBHcm93dGggVGVzdCBydW50aW1lIHN0YXRlXG4gIHByaXZhdGUgdGVzdGluZyA9IGZhbHNlO1xuICBwcml2YXRlIGVsYXBzZWRUZXN0ID0gMDtcbiAgcHJpdmF0ZSBiaW9tYXNzID0gMTg7XG4gIHByaXZhdGUgaGVhbHRoID0gMTAwO1xuICBwcml2YXRlIHRvdGFsU2NvcmUgPSAwO1xuICBwcml2YXRlIGZsYXJlUGhhc2U6ICdub25lJyB8ICd3YXJuaW5nJyB8ICdhY3RpdmUnID0gJ25vbmUnO1xuICBwcml2YXRlIGFjdGl2ZUZsYXJlSW50ZW5zaXR5ID0gMS4wO1xuICBwcml2YXRlIGxhc3RGbGFyZVdhcm5JbmRleCA9IC0xO1xuICBwcml2YXRlIHNoaWVsZEJvb3N0VGltZXIgPSAwO1xuICBwcml2YXRlIHNoaWVsZENvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBzY29yY2hTZnhUaW1lciA9IDA7XG4gIHByaXZhdGUgcHVsc2VUaW1lID0gMDtcblxuICBhc3luYyBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH1cblxuICAgIHRoaXMuc2F2ZSA9IGF3YWl0IGxvYWRMYWJTYXZlKCk7XG4gICAgdGhpcy50b3RhbFNjb3JlID0gT2JqZWN0LnZhbHVlcyh0aGlzLnNhdmUuYmVzdFNjb3JlcykucmVkdWNlKChhLCBiKSA9PiBhICsgYiwgMCk7XG4gICAgdm9pZCB0aGlzLmF1ZGlvLmluaXQoKTtcblxuICAgIHRoaXMudWkgPSBuZXcgTGFiVUkoe1xuICAgICAgb25TdGFydEdhbWU6ICgpID0+IHRoaXMuc3RhcnRMYWIoKSxcbiAgICAgIG9uU2VsZWN0TWlzc2lvbjogKGlkKSA9PiB0aGlzLnNlbGVjdE1pc3Npb24oaWQpLFxuICAgICAgb25QaWdtZW50Q2hhbmdlOiAoa2V5LCB2YWwpID0+IHRoaXMub25QaWdtZW50Q2hhbmdlKGtleSwgdmFsKSxcbiAgICAgIG9uQXBwbHlQcmVzZXQ6IChjdXJ2ZSkgPT4gdGhpcy5hcHBseVByZXNldChjdXJ2ZSksXG4gICAgICBvblRvZ2dsZVRlc3Q6ICgpID0+IHRoaXMudG9nZ2xlVGVzdCgpLFxuICAgICAgb25TaGllbGRTaGlmdDogKCkgPT4gdGhpcy50cmlnZ2VyU2hpZWxkU2hpZnQoKSxcbiAgICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdGhpcy50b2dnbGVNdXRlKCksXG4gICAgICBvbk1vZGFsQ2xvc2VkOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgb25UdXRvcmlhbERvbmU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zYXZlLnR1dG9yaWFsRG9uZSA9IHRydWU7XG4gICAgICAgIHNhdmVMYWJTdGF0ZSh0aGlzLnNhdmUpO1xuICAgICAgfSxcbiAgICB9KTtcblxuICAgIHRoaXMudWkudXBkYXRlTXV0ZUxhYmVsKHRoaXMuYXVkaW8uaXNNdXRlZCgpKTtcbiAgICB0aGlzLnVpLnVwZGF0ZVNjb3JlKHRoaXMudG90YWxTY29yZSk7XG4gICAgdGhpcy51aS5zaG93VGl0bGUoKTtcblxuICAgIHRoaXMuc2NlbmUgPSBuZXcgTGFiU2NlbmUoKTtcbiAgICB0aGlzLnNjZW5lLmJpbmRDYWxsYmFja3Moe1xuICAgICAgb25SZWFkeTogKCkgPT4gdGhpcy5zeW5jQWxsVmlzdWFscygpLFxuICAgICAgb25TdGVwOiAoZHQpID0+IHRoaXMuc3RlcChkdCksXG4gICAgICBvblBob3RvbkFic29yYmVkOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgncGhvdG9uJywgeyB2b2x1bWU6IDAuMjIsIHJhdGU6IDAuOSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LCBtaW5HYXBNczogMTQwIH0pO1xuICAgICAgfSxcbiAgICB9KTtcblxuICAgIHRoaXMuZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzA2MGIxNicsXG4gICAgICBzY2FsZToge1xuICAgICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgICAgfSxcbiAgICAgIHJlbmRlcjoge1xuICAgICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICBzY2VuZTogW3RoaXMuc2NlbmVdLFxuICAgIH0pO1xuXG4gICAgLy8gV2ViR0wgY29udGV4dCBsb3NzIGd1YXJkXG4gICAgY29uc3QgY2FudmFzID0gdGhpcy5nYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSk7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0cmVzdG9yZWQnLCAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmJpbmRLZXlib2FyZCgpO1xuICAgIHNldHVwTGFiQXV0b1NhdmUoKCkgPT4gdGhpcy5zYXZlKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRLZXlib2FyZCgpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS5jb2RlID09PSAnU3BhY2UnKSB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnN0YXJ0TGFiKCk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy51aS5pc01vZGFsT3BlbigpKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMudWkuY2xvc2VNb2RhbCgpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMudGVzdGluZykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJTaGllbGRTaGlmdCgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zdGFydExhYigpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMudWkuaXNNb2RhbE9wZW4oKSkge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnVpLmNsb3NlTW9kYWwoKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlNJykge1xuICAgICAgICB0aGlzLnRvZ2dsZU11dGUoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0TWlzc2lvbigpOiBNaXNzaW9uQ29uZmlnIHtcbiAgICByZXR1cm4gTUlTU0lPTl9NQVBbdGhpcy5taXNzaW9uSWRdO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TGFiKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnVpLnNob3dMYWIoKTtcbiAgICB0aGlzLnNlbGVjdE1pc3Npb24odGhpcy5taXNzaW9uSWQsIHRydWUpO1xuXG4gICAgaWYgKCF0aGlzLnNhdmUudHV0b3JpYWxEb25lKSB7XG4gICAgICB0aGlzLnVpLnN0YXJ0VHV0b3JpYWwoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5tYXliZVNob3dDb25jZXB0KHRoaXMuZ2V0TWlzc2lvbigpLmludHJvQ29uY2VwdElkKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0TWlzc2lvbihpZDogU3RhcklkLCBzaWxlbnQgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMubWlzc2lvbklkID0gaWQ7XG4gICAgdGhpcy50ZXN0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5lbGFwc2VkVGVzdCA9IDA7XG4gICAgdGhpcy5iaW9tYXNzID0gMTg7XG4gICAgdGhpcy5oZWFsdGggPSAxMDA7XG4gICAgdGhpcy5mbGFyZVBoYXNlID0gJ25vbmUnO1xuICAgIHRoaXMuYWN0aXZlRmxhcmVJbnRlbnNpdHkgPSAxLjA7XG4gICAgdGhpcy5sYXN0RmxhcmVXYXJuSW5kZXggPSAtMTtcbiAgICB0aGlzLnNoaWVsZEJvb3N0VGltZXIgPSAwO1xuICAgIHRoaXMuc2hpZWxkQ29vbGRvd24gPSAwO1xuXG4gICAgY29uc3QgbWlzc2lvbiA9IHRoaXMuZ2V0TWlzc2lvbigpO1xuICAgIHRoaXMudWkucmVuZGVyTWlzc2lvblRhYnModGhpcy5taXNzaW9uSWQsIHRoaXMuc2F2ZSk7XG4gICAgdGhpcy51aS51cGRhdGVNaXNzaW9uSGVhZGVyKG1pc3Npb24pO1xuICAgIHRoaXMudWkuc3luY1NsaWRlcnModGhpcy5jdXJ2ZSk7XG4gICAgdGhpcy5zeW5jQWxsVmlzdWFscygpO1xuXG4gICAgaWYgKCFzaWxlbnQpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2xpZGVyJywgeyB2b2x1bWU6IDAuNDUsIHJhdGU6IDEuMSB9KTtcbiAgICAgIHRoaXMubWF5YmVTaG93Q29uY2VwdChtaXNzaW9uLmludHJvQ29uY2VwdElkKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG1heWJlU2hvd0NvbmNlcHQoY29uY2VwdElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zYXZlLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhjb25jZXB0SWQpKSByZXR1cm47XG4gICAgY29uc3QgZW50cnkgPSBDT05DRVBUU1tjb25jZXB0SWRdO1xuICAgIGlmICghZW50cnkpIHJldHVybjtcbiAgICB0aGlzLnNhdmUuc2VlbkNvbmNlcHRzLnB1c2goY29uY2VwdElkKTtcbiAgICBzYXZlTGFiU3RhdGUodGhpcy5zYXZlKTtcbiAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgdGhpcy51aS5zaG93Q29uY2VwdE1vZGFsKGVudHJ5KTtcbiAgfVxuXG4gIHByaXZhdGUgb25QaWdtZW50Q2hhbmdlKGtleToga2V5b2YgUGlnbWVudEN1cnZlLCB2YWw6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmN1cnZlW2tleV0gPSBNYXRoLm1pbigxMDAsIE1hdGgubWF4KDAsIHZhbCkpO1xuICAgIHRoaXMudWkuc3luY1NsaWRlcnModGhpcy5jdXJ2ZSk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdzbGlkZXInLCB7IHZvbHVtZTogMC4yNSwgcmF0ZTogMC44NSArICh2YWwgLyAxMDApICogMC40LCBtaW5HYXBNczogNzAgfSk7XG4gICAgdGhpcy51aS5ub3RpZnlUdXRvcmlhbEFjdGlvbigncGlnbWVudF90dW5lZCcpO1xuICAgIHRoaXMuc3luY0FsbFZpc3VhbHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlQcmVzZXQoY3VydmU6IFBpZ21lbnRDdXJ2ZSk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmN1cnZlID0geyAuLi5jdXJ2ZSB9O1xuICAgIHRoaXMudWkuc3luY1NsaWRlcnModGhpcy5jdXJ2ZSk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdzbGlkZXInLCB7IHZvbHVtZTogMC40LCByYXRlOiAxLjI1IH0pO1xuICAgIHRoaXMudWkubm90aWZ5VHV0b3JpYWxBY3Rpb24oJ3BpZ21lbnRfdHVuZWQnKTtcbiAgICB0aGlzLnN5bmNBbGxWaXN1YWxzKCk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlVGVzdCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaWYgKHRoaXMudGVzdGluZykge1xuICAgICAgdGhpcy50ZXN0aW5nID0gZmFsc2U7XG4gICAgICB0aGlzLmZsYXJlUGhhc2UgPSAnbm9uZSc7XG4gICAgICB0aGlzLnNoaWVsZEJvb3N0VGltZXIgPSAwO1xuICAgICAgdGhpcy5zeW5jQWxsVmlzdWFscygpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnJ1blRlc3QoKTtcbiAgfVxuXG4gIHB1YmxpYyBydW5UZXN0KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnRlc3RpbmcgPSB0cnVlO1xuICAgIHRoaXMuZWxhcHNlZFRlc3QgPSAwO1xuICAgIHRoaXMuYmlvbWFzcyA9IDEwO1xuICAgIHRoaXMuaGVhbHRoID0gMTAwO1xuICAgIHRoaXMuZmxhcmVQaGFzZSA9ICdub25lJztcbiAgICB0aGlzLmFjdGl2ZUZsYXJlSW50ZW5zaXR5ID0gMS4wO1xuICAgIHRoaXMubGFzdEZsYXJlV2FybkluZGV4ID0gLTE7XG4gICAgdGhpcy5zaGllbGRCb29zdFRpbWVyID0gMDtcbiAgICB0aGlzLnNoaWVsZENvb2xkb3duID0gMDtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3Rlc3Rfc3RhcnQnLCB7IHZvbHVtZTogMC41NSB9KTtcbiAgICB0aGlzLnVpLm5vdGlmeVR1dG9yaWFsQWN0aW9uKCd0ZXN0X3N0YXJ0ZWQnKTtcbiAgICB0aGlzLnN5bmNBbGxWaXN1YWxzKCk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclNoaWVsZFNoaWZ0KCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50ZXN0aW5nIHx8IHRoaXMuc2hpZWxkQ29vbGRvd24gPiAwKSByZXR1cm47XG4gICAgdGhpcy5zaGllbGRCb29zdFRpbWVyID0gMy44O1xuICAgIHRoaXMuc2hpZWxkQ29vbGRvd24gPSA2LjI7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdzaGllbGQnLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDE4KTtcbiAgICB0aGlzLnN5bmNBbGxWaXN1YWxzKCk7XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZU11dGUoKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICB0aGlzLnVpLnVwZGF0ZU11dGVMYWJlbChtdXRlZCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wdWxzZVRpbWUgKz0gZHQ7XG5cbiAgICAvLyBBbHdheXMgcmVuZGVyIGludGVyYWN0aXZlIHNwZWN0cnVtIGdyYXBoIHNtb290aGx5XG4gICAgY29uc3QgbWlzc2lvbiA9IHRoaXMuZ2V0TWlzc2lvbigpO1xuICAgIHRoaXMudWkuc3BlY3RydW1DYW52YXMucmVuZGVyKFxuICAgICAgbWlzc2lvbixcbiAgICAgIHRoaXMuY3VydmUsXG4gICAgICB0aGlzLmZsYXJlUGhhc2UsXG4gICAgICB0aGlzLnNoaWVsZEJvb3N0VGltZXIgPiAwLFxuICAgICAgdGhpcy5wdWxzZVRpbWVcbiAgICApO1xuXG4gICAgaWYgKHRoaXMucGF1c2VkIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIGlmICh0aGlzLnRlc3RpbmcpIHtcbiAgICAgIHRoaXMuZWxhcHNlZFRlc3QgKz0gZHQ7XG4gICAgICBpZiAodGhpcy5zaGllbGRCb29zdFRpbWVyID4gMCkge1xuICAgICAgICB0aGlzLnNoaWVsZEJvb3N0VGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnNoaWVsZEJvb3N0VGltZXIgLSBkdCk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zaGllbGRDb29sZG93biA+IDApIHtcbiAgICAgICAgdGhpcy5zaGllbGRDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuc2hpZWxkQ29vbGRvd24gLSBkdCk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY29yY2hTZnhUaW1lciA+IDApIHtcbiAgICAgICAgdGhpcy5zY29yY2hTZnhUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuc2NvcmNoU2Z4VGltZXIgLSBkdCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIHNvbGFyIGZsYXJlIHNjaGVkdWxlXG4gICAgICBsZXQgbmV4dEZsYXJlUGhhc2U6ICdub25lJyB8ICd3YXJuaW5nJyB8ICdhY3RpdmUnID0gJ25vbmUnO1xuICAgICAgbGV0IG5leHRJbnRlbnNpdHkgPSAxLjA7XG5cbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbWlzc2lvbi5mbGFyZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgY29uc3QgZiA9IG1pc3Npb24uZmxhcmVzW2ldO1xuICAgICAgICBpZiAodGhpcy5lbGFwc2VkVGVzdCA+PSBmLnRpbWUgJiYgdGhpcy5lbGFwc2VkVGVzdCA8IGYudGltZSArIGYud2FyblNlYykge1xuICAgICAgICAgIG5leHRGbGFyZVBoYXNlID0gJ3dhcm5pbmcnO1xuICAgICAgICAgIG5leHRJbnRlbnNpdHkgPSAxLjQ7XG4gICAgICAgICAgaWYgKHRoaXMubGFzdEZsYXJlV2FybkluZGV4ICE9PSBpKSB7XG4gICAgICAgICAgICB0aGlzLmxhc3RGbGFyZVdhcm5JbmRleCA9IGk7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2ZsYXJlX3dhcm4nLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgICAgICAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oWzIwLCA0MCwgMjBdKTtcbiAgICAgICAgICAgIHRoaXMubWF5YmVTaG93Q29uY2VwdCgndXZfZmxhcmUnKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSBpZiAoXG4gICAgICAgICAgdGhpcy5lbGFwc2VkVGVzdCA+PSBmLnRpbWUgKyBmLndhcm5TZWMgJiZcbiAgICAgICAgICB0aGlzLmVsYXBzZWRUZXN0IDwgZi50aW1lICsgZi53YXJuU2VjICsgZi5hY3RpdmVTZWNcbiAgICAgICAgKSB7XG4gICAgICAgICAgbmV4dEZsYXJlUGhhc2UgPSAnYWN0aXZlJztcbiAgICAgICAgICBuZXh0SW50ZW5zaXR5ID0gZi5pbnRlbnNpdHk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgdGhpcy5mbGFyZVBoYXNlID0gbmV4dEZsYXJlUGhhc2U7XG4gICAgICB0aGlzLmFjdGl2ZUZsYXJlSW50ZW5zaXR5ID0gbmV4dEludGVuc2l0eTtcblxuICAgICAgY29uc3QgZXZhbFJlcyA9IGV2YWx1YXRlU3BlY3RydW0oXG4gICAgICAgIG1pc3Npb24sXG4gICAgICAgIHRoaXMuY3VydmUsXG4gICAgICAgIHRoaXMuZmxhcmVQaGFzZSA9PT0gJ2FjdGl2ZScsXG4gICAgICAgIHRoaXMuYWN0aXZlRmxhcmVJbnRlbnNpdHksXG4gICAgICAgIHRoaXMuc2hpZWxkQm9vc3RUaW1lciA+IDBcbiAgICAgICk7XG5cbiAgICAgIC8vIFVwZGF0ZSBiaW9tYXNzICYgaGVhbHRoXG4gICAgICB0aGlzLmJpb21hc3MgPSBNYXRoLm1pbigxMDAsIHRoaXMuYmlvbWFzcyArIGV2YWxSZXMubmV0RW5lcmd5UmF0ZSAqIGR0KTtcbiAgICAgIGlmIChldmFsUmVzLnV2RGFtYWdlUmF0ZSA+IDAuNCkge1xuICAgICAgICB0aGlzLmhlYWx0aCA9IE1hdGgubWF4KDAsIHRoaXMuaGVhbHRoIC0gZXZhbFJlcy51dkRhbWFnZVJhdGUgKiBkdCk7XG4gICAgICAgIGlmICh0aGlzLnNjb3JjaFNmeFRpbWVyIDw9IDApIHtcbiAgICAgICAgICB0aGlzLnNjb3JjaFNmeFRpbWVyID0gMC40NTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3Njb3JjaCcsIHsgdm9sdW1lOiAwLjQ1IH0pO1xuICAgICAgICAgIHRoaXMuc2NlbmUudHJpZ2dlclNjb3JjaEVmZmVjdCgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBHZW50bGUgbGVhZiByZWNvdmVyeSB3aGVuIHNhZmVcbiAgICAgICAgdGhpcy5oZWFsdGggPSBNYXRoLm1pbigxMDAsIHRoaXMuaGVhbHRoICsgMS4yICogZHQpO1xuICAgICAgfVxuXG4gICAgICAvLyBGaW5pc2ggY29uZGl0aW9uc1xuICAgICAgaWYgKHRoaXMuaGVhbHRoIDw9IDApIHtcbiAgICAgICAgdGhpcy5maW5pc2hUZXN0KGZhbHNlLCBldmFsUmVzLmxlYWZDb2xvck5hbWUpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLmJpb21hc3MgPj0gbWlzc2lvbi50YXJnZXRCaW9tYXNzKSB7XG4gICAgICAgIHRoaXMuZmluaXNoVGVzdCh0cnVlLCBldmFsUmVzLmxlYWZDb2xvck5hbWUpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLmVsYXBzZWRUZXN0ID49IG1pc3Npb24uZHVyYXRpb25TZWMpIHtcbiAgICAgICAgdGhpcy5maW5pc2hUZXN0KHRoaXMuYmlvbWFzcyA+PSA3OCwgZXZhbFJlcy5sZWFmQ29sb3JOYW1lKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnN5bmNBbGxWaXN1YWxzKCk7XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFRlc3Qod29uOiBib29sZWFuLCBsZWFmQ29sb3JOYW1lOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnRlc3RpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmZsYXJlUGhhc2UgPSAnbm9uZSc7XG4gICAgdGhpcy5zaGllbGRCb29zdFRpbWVyID0gMDtcblxuICAgIGNvbnN0IG1pc3Npb24gPSB0aGlzLmdldE1pc3Npb24oKTtcbiAgICBjb25zdCB0aW1lQm9udXMgPSBNYXRoLm1heCgwLCBNYXRoLnJvdW5kKChtaXNzaW9uLmR1cmF0aW9uU2VjIC0gdGhpcy5lbGFwc2VkVGVzdCkgKiAxOCkpO1xuICAgIGNvbnN0IGhlYWx0aEJvbnVzID0gTWF0aC5yb3VuZCh0aGlzLmhlYWx0aCAqIDUpO1xuICAgIGNvbnN0IGJpb21hc3NTY29yZSA9IE1hdGgucm91bmQodGhpcy5iaW9tYXNzICogNCk7XG4gICAgY29uc3Qgc2NvcmVFYXJuZWQgPSB3b24gPyBiaW9tYXNzU2NvcmUgKyBoZWFsdGhCb251cyArIHRpbWVCb251cyA6IE1hdGgucm91bmQoYmlvbWFzc1Njb3JlICogMC40KTtcblxuICAgIGxldCBzdGFycyA9IDA7XG4gICAgaWYgKHdvbikge1xuICAgICAgc3RhcnMgPSAxO1xuICAgICAgaWYgKHRoaXMuaGVhbHRoID49IDcyICYmIHRoaXMuYmlvbWFzcyA+PSA5NSkgc3RhcnMgPSAyO1xuICAgICAgaWYgKHRoaXMuaGVhbHRoID49IDg4ICYmIHRoaXMuYmlvbWFzcyA+PSAxMDApIHN0YXJzID0gMztcblxuICAgICAgdGhpcy5zYXZlLmJlc3RTdGFyc1ttaXNzaW9uLmlkXSA9IE1hdGgubWF4KHRoaXMuc2F2ZS5iZXN0U3RhcnNbbWlzc2lvbi5pZF0gfHwgMCwgc3RhcnMpO1xuICAgICAgdGhpcy5zYXZlLmJlc3RTY29yZXNbbWlzc2lvbi5pZF0gPSBNYXRoLm1heCh0aGlzLnNhdmUuYmVzdFNjb3Jlc1ttaXNzaW9uLmlkXSB8fCAwLCBzY29yZUVhcm5lZCk7XG4gICAgICB0aGlzLnNhdmUudW5sb2NrZWRJbmRleCA9IE1hdGgubWluKE1JU1NJT05TLmxlbmd0aCAtIDEsIE1hdGgubWF4KHRoaXMuc2F2ZS51bmxvY2tlZEluZGV4LCBtaXNzaW9uLmluZGV4ICsgMSkpO1xuICAgICAgdGhpcy50b3RhbFNjb3JlID0gT2JqZWN0LnZhbHVlcyh0aGlzLnNhdmUuYmVzdFNjb3JlcykucmVkdWNlKChhLCBiKSA9PiBhICsgYiwgMCk7XG4gICAgICB0aGlzLnNhdmUuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5zYXZlLmhpZ2hTY29yZSwgdGhpcy50b3RhbFNjb3JlKTtcbiAgICAgIHNhdmVMYWJTdGF0ZSh0aGlzLnNhdmUpO1xuXG4gICAgICB0aGlzLnVpLnVwZGF0ZVNjb3JlKHRoaXMudG90YWxTY29yZSk7XG4gICAgICB0aGlzLnVpLnJlbmRlck1pc3Npb25UYWJzKHRoaXMubWlzc2lvbklkLCB0aGlzLnNhdmUpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdzdWNjZXNzJywgeyB2b2x1bWU6IDAuNjUgfSk7XG5cbiAgICAgIGlmIChtaXNzaW9uLmlkID09PSAnRycgJiYgIXRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMuaW5jbHVkZXMoJ2dyZWVuX2xlYXZlcycpKSB7XG4gICAgICAgIHRoaXMuc2F2ZS5zZWVuQ29uY2VwdHMucHVzaCgnZ3JlZW5fbGVhdmVzJyk7XG4gICAgICAgIHNhdmVMYWJTdGF0ZSh0aGlzLnNhdmUpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2ZhaWwnLCB7IHZvbHVtZTogMC41NSB9KTtcbiAgICB9XG5cbiAgICBjb25zdCBuZXh0TWlzc2lvbiA9IE1JU1NJT05TW21pc3Npb24uaW5kZXggKyAxXSA/PyBudWxsO1xuICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICB0aGlzLnVpLnNob3dSZXN1bHRNb2RhbCh7XG4gICAgICB3b24sXG4gICAgICBtaXNzaW9uLFxuICAgICAgc3RhcnMsXG4gICAgICBzY29yZUVhcm5lZCxcbiAgICAgIGJpb21hc3M6IHRoaXMuYmlvbWFzcyxcbiAgICAgIGhlYWx0aDogdGhpcy5oZWFsdGgsXG4gICAgICBsZWFmQ29sb3JOYW1lLFxuICAgICAgbmV4dE1pc3Npb25JZDogbmV4dE1pc3Npb24gPyBuZXh0TWlzc2lvbi5pZCA6IG51bGwsXG4gICAgICBvbk5leHQ6ICgpID0+IHtcbiAgICAgICAgaWYgKG5leHRNaXNzaW9uKSB0aGlzLnNlbGVjdE1pc3Npb24obmV4dE1pc3Npb24uaWQpO1xuICAgICAgfSxcbiAgICAgIG9uUmV0cnk6ICgpID0+IHtcbiAgICAgICAgdGhpcy5iaW9tYXNzID0gMTg7XG4gICAgICAgIHRoaXMuaGVhbHRoID0gMTAwO1xuICAgICAgICB0aGlzLnN5bmNBbGxWaXN1YWxzKCk7XG4gICAgICB9LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jQWxsVmlzdWFscygpOiB2b2lkIHtcbiAgICBjb25zdCBtaXNzaW9uID0gdGhpcy5nZXRNaXNzaW9uKCk7XG4gICAgY29uc3QgZXZhbFJlcyA9IGV2YWx1YXRlU3BlY3RydW0oXG4gICAgICBtaXNzaW9uLFxuICAgICAgdGhpcy5jdXJ2ZSxcbiAgICAgIHRoaXMuZmxhcmVQaGFzZSA9PT0gJ2FjdGl2ZScsXG4gICAgICB0aGlzLmFjdGl2ZUZsYXJlSW50ZW5zaXR5LFxuICAgICAgdGhpcy5zaGllbGRCb29zdFRpbWVyID4gMFxuICAgICk7XG5cbiAgICBjb25zdCB0aW1lUmVtYWluaW5nID0gTWF0aC5tYXgoMCwgbWlzc2lvbi5kdXJhdGlvblNlYyAtIHRoaXMuZWxhcHNlZFRlc3QpO1xuXG4gICAgdGhpcy51aS51cGRhdGVUZWxlbWV0cnkoe1xuICAgICAgZXZhbFJlcyxcbiAgICAgIHRlc3Rpbmc6IHRoaXMudGVzdGluZyxcbiAgICAgIGJpb21hc3M6IHRoaXMuYmlvbWFzcyxcbiAgICAgIGhlYWx0aDogdGhpcy5oZWFsdGgsXG4gICAgICB0aW1lUmVtYWluaW5nLFxuICAgICAgZmxhcmVQaGFzZTogdGhpcy5mbGFyZVBoYXNlLFxuICAgICAgc2hpZWxkQm9vc3RBY3RpdmU6IHRoaXMuc2hpZWxkQm9vc3RUaW1lciA+IDAsXG4gICAgICBzaGllbGRDb29sZG93bjogdGhpcy5zaGllbGRDb29sZG93bixcbiAgICB9KTtcblxuICAgIGlmICh0aGlzLnNjZW5lKSB7XG4gICAgICB0aGlzLnNjZW5lLnN5bmNWaXN1YWxTdGF0ZSh7XG4gICAgICAgIG1pc3Npb24sXG4gICAgICAgIGN1cnZlOiB0aGlzLmN1cnZlLFxuICAgICAgICBhcmNoZXR5cGU6IGV2YWxSZXMuYXJjaGV0eXBlLFxuICAgICAgICBpc1Rlc3Rpbmc6IHRoaXMudGVzdGluZyxcbiAgICAgICAgYmlvbWFzc1BjdDogdGhpcy5iaW9tYXNzLFxuICAgICAgICBoZWFsdGhQY3Q6IHRoaXMuaGVhbHRoLFxuICAgICAgICBmbGFyZVBoYXNlOiB0aGlzLmZsYXJlUGhhc2UsXG4gICAgICAgIHNoaWVsZEJvb3N0QWN0aXZlOiB0aGlzLnNoaWVsZEJvb3N0VGltZXIgPiAwLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgbWlzc2lvbiA9IHRoaXMuZ2V0TWlzc2lvbigpO1xuICAgIGNvbnN0IGV2YWxSZXMgPSBldmFsdWF0ZVNwZWN0cnVtKFxuICAgICAgbWlzc2lvbixcbiAgICAgIHRoaXMuY3VydmUsXG4gICAgICB0aGlzLmZsYXJlUGhhc2UgPT09ICdhY3RpdmUnLFxuICAgICAgdGhpcy5hY3RpdmVGbGFyZUludGVuc2l0eSxcbiAgICAgIHRoaXMuc2hpZWxkQm9vc3RUaW1lciA+IDBcbiAgICApO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgbWlzc2lvbklkOiB0aGlzLm1pc3Npb25JZCxcbiAgICAgIHRlc3Rpbmc6IHRoaXMudGVzdGluZyxcbiAgICAgIHNjb3JlOiB0aGlzLnRvdGFsU2NvcmUsXG4gICAgICBsaXZlczogTWF0aC5tYXgoMCwgTWF0aC5jZWlsKHRoaXMuaGVhbHRoIC8gMzQpKSxcbiAgICAgIGJpb21hc3M6IE1hdGgucm91bmQodGhpcy5iaW9tYXNzKSxcbiAgICAgIGhlYWx0aDogTWF0aC5yb3VuZCh0aGlzLmhlYWx0aCksXG4gICAgICB0aW1lUmVtYWluaW5nOiBNYXRoLm1heCgwLCBOdW1iZXIoKG1pc3Npb24uZHVyYXRpb25TZWMgLSB0aGlzLmVsYXBzZWRUZXN0KS50b0ZpeGVkKDIpKSksXG4gICAgICBmbGFyZVBoYXNlOiB0aGlzLmZsYXJlUGhhc2UsXG4gICAgICBzaGllbGRCb29zdEFjdGl2ZTogdGhpcy5zaGllbGRCb29zdFRpbWVyID4gMCxcbiAgICAgIGFyY2hldHlwZTogZXZhbFJlcy5hcmNoZXR5cGUsXG4gICAgICBwbGF5ZXI6IHRoaXMuc2NlbmUgPyB0aGlzLnNjZW5lLmdldFBsYW50QW5jaG9yKCkgOiB7IHg6IDMwMCwgeTogMzgwIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3QgYXBwID0gdGhpcztcbiAgICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgICBnZXQgc3RhdGUoKSB7XG4gICAgICAgIHJldHVybiBhcHAuZ2V0U25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIGFwcC5zdGVwKGR0KTtcbiAgICAgICAgICBhcHAuc2NlbmU/LnN0ZXBWaXN1YWxzKGR0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlKCkge1xuICAgICAgICBhcHAucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKSB7XG4gICAgICAgIGFwcC5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydExhYigpIHtcbiAgICAgICAgYXBwLnN0YXJ0TGFiKCk7XG4gICAgICB9LFxuICAgICAgc2VsZWN0TWlzc2lvbihpZDogU3RhcklkKSB7XG4gICAgICAgIGFwcC5zZWxlY3RNaXNzaW9uKGlkKTtcbiAgICAgIH0sXG4gICAgICBydW5UZXN0KCkge1xuICAgICAgICBhcHAucnVuVGVzdCgpO1xuICAgICAgfSxcbiAgICAgIHRyaWdnZXJTaGllbGRTaGlmdCgpIHtcbiAgICAgICAgYXBwLnRyaWdnZXJTaGllbGRTaGlmdCgpO1xuICAgICAgfSxcbiAgICAgIHNldFBpZ21lbnQocGFydGlhbDogUGFydGlhbDxQaWdtZW50Q3VydmU+KSB7XG4gICAgICAgIGFwcC5jdXJ2ZSA9IHsgLi4uYXBwLmN1cnZlLCAuLi5wYXJ0aWFsIH07XG4gICAgICAgIGFwcC51aS5zeW5jU2xpZGVycyhhcHAuY3VydmUpO1xuICAgICAgICBhcHAuc3luY0FsbFZpc3VhbHMoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbiAgfVxufVxuXG5jb25zdCBhcHAgPSBuZXcgU3RhcmxpZ2h0UGlnbWVudExhYkFwcCgpO1xudm9pZCBhcHAuYm9vdCgpO1xuIiwgImltcG9ydCB7XG4gIENvbmNlcHRFbnRyeSxcbiAgRXZhbHVhdGlvblJlc3VsdCxcbiAgTWlzc2lvbkNvbmZpZyxcbiAgUGlnbWVudEN1cnZlLFxuICBQaWdtZW50UHJlc2V0LFxuICBQbGFudEFyY2hldHlwZSxcbiAgU3RhcklkLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBNSVNTSU9OUzogTWlzc2lvbkNvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6ICdHJyxcbiAgICBpbmRleDogMCxcbiAgICBuYW1lOiAnU29sIChHLVR5cGUgWWVsbG93IFN0YXIpJyxcbiAgICBzaG9ydE5hbWU6ICdHOiBTb2wnLFxuICAgIHN0YXJDbGFzczogJ0cyViBNYWluLVNlcXVlbmNlJyxcbiAgICB0ZW1wZXJhdHVyZUs6IDU3NzgsXG4gICAgc3VidGl0bGU6ICdCcmlnaHQgeWVsbG93LXdoaXRlIHN1bmxpZ2h0IHBlYWtpbmcgaW4gYmx1ZS1ncmVlbiB3YXZlbGVuZ3RocycsXG4gICAgc3RhckNvbG9ySGV4OiAnI2ZmZTA2NicsXG4gICAgbGFtcFRpbnQ6IDB4ZmZmMGE4LFxuICAgIHNreVRpbnQ6IDB4M2I2ZWE1LFxuICAgIGVtaXNzaW9uOiB7IHV2OiAyNCwgYmx1ZTogODIsIGdyZWVuOiAxMDAsIHJlZDogNzYsIGlyOiAzNCB9LFxuICAgIHRvdGFsRmx1eDogMS4xOCxcbiAgICBvdmVyaGVhdExpbWl0OiAxODgsXG4gICAgZHVyYXRpb25TZWM6IDE1LFxuICAgIHRhcmdldEJpb21hc3M6IDEwMCxcbiAgICBmbGFyZXM6IFtdLFxuICAgIGludHJvQ29uY2VwdElkOiAnYmxhY2tib2R5JyxcbiAgICBpZGVhbEhpbnQ6ICdBYnNvcmIgQmx1ZSAmIFJlZCB3aGlsZSByZWZsZWN0aW5nIEdyZWVuIChsaWtlIEVhcnRoIGNobG9yb3BoeWxsISkgdG8gYXZvaWQgb3ZlcmhlYXRpbmcuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnSycsXG4gICAgaW5kZXg6IDEsXG4gICAgbmFtZTogJ0Vwc2lsb24gRXJpZGFuaSAoSy1UeXBlKScsXG4gICAgc2hvcnROYW1lOiAnSzogT3JhbmdlJyxcbiAgICBzdGFyQ2xhc3M6ICdLMlYgT3JhbmdlIER3YXJmJyxcbiAgICB0ZW1wZXJhdHVyZUs6IDUwODAsXG4gICAgc3VidGl0bGU6ICdXYXJtIGFtYmVyIHN0YXJsaWdodCByaWNoIGluIEdyZWVuLCBSZWQsIGFuZCBuZWFyLUluZnJhcmVkJyxcbiAgICBzdGFyQ29sb3JIZXg6ICcjZmY5ZjQzJyxcbiAgICBsYW1wVGludDogMHhmZmI4NmMsXG4gICAgc2t5VGludDogMHg2ZTQ3M2IsXG4gICAgZW1pc3Npb246IHsgdXY6IDMyLCBibHVlOiA0NiwgZ3JlZW46IDg0LCByZWQ6IDEwMCwgaXI6IDcyIH0sXG4gICAgdG90YWxGbHV4OiAwLjk4LFxuICAgIG92ZXJoZWF0TGltaXQ6IDE5NSxcbiAgICBkdXJhdGlvblNlYzogMTYsXG4gICAgdGFyZ2V0QmlvbWFzczogMTAwLFxuICAgIGZsYXJlczogW3sgdGltZTogNy4wLCB3YXJuU2VjOiAyLjQsIGFjdGl2ZVNlYzogMy4wLCBpbnRlbnNpdHk6IDMuMSB9XSxcbiAgICBpbnRyb0NvbmNlcHRJZDogJ2luZnJhcmVkJyxcbiAgICBpZGVhbEhpbnQ6ICdDYXB0dXJlIGFidW5kYW50IFJlZCwgR3JlZW4gJiBJbmZyYXJlZCBwaG90b25zLCBhbmQgd2F0Y2ggZm9yIHRoZSBVViBTb2xhciBGbGFyZSEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdNJyxcbiAgICBpbmRleDogMixcbiAgICBuYW1lOiAnS2VwbGVyLTE4NiAoTS1UeXBlIER3YXJmKScsXG4gICAgc2hvcnROYW1lOiAnTTogS2VwbGVyLTE4NicsXG4gICAgc3RhckNsYXNzOiAnTTFWIFJlZCBEd2FyZicsXG4gICAgdGVtcGVyYXR1cmVLOiAzNzU1LFxuICAgIHN1YnRpdGxlOiAnRGltIGNyaW1zb24gc3RhcmxpZ2h0IHBlYWtpbmcgaW4gSW5mcmFyZWQgd2l0aCBmaWVyY2UgVVYgc3VwZXJmbGFyZXMnLFxuICAgIHN0YXJDb2xvckhleDogJyNmZjRkNmQnLFxuICAgIGxhbXBUaW50OiAweGZmNWU3OCxcbiAgICBza3lUaW50OiAweDVjMWYzNSxcbiAgICBlbWlzc2lvbjogeyB1djogMjYsIGJsdWU6IDE4LCBncmVlbjogMzYsIHJlZDogODIsIGlyOiAxMDAgfSxcbiAgICB0b3RhbEZsdXg6IDAuNzgsXG4gICAgb3ZlcmhlYXRMaW1pdDogMjQwLFxuICAgIGR1cmF0aW9uU2VjOiAxOCxcbiAgICB0YXJnZXRCaW9tYXNzOiAxMDAsXG4gICAgZmxhcmVzOiBbXG4gICAgICB7IHRpbWU6IDUuNSwgd2FyblNlYzogMi4zLCBhY3RpdmVTZWM6IDMuMCwgaW50ZW5zaXR5OiAzLjggfSxcbiAgICAgIHsgdGltZTogMTIuMiwgd2FyblNlYzogMi4xLCBhY3RpdmVTZWM6IDMuMCwgaW50ZW5zaXR5OiA0LjIgfSxcbiAgICBdLFxuICAgIGludHJvQ29uY2VwdElkOiAnYmxhY2tfZmxvcmEnLFxuICAgIGlkZWFsSGludDogJ0xpZ2h0IGlzIHNjYXJjZSEgQWJzb3JiIG5lYXJseSBhbGwgUmVkLCBJbmZyYXJlZCwgR3JlZW4gJiBCbHVlIChQaXRjaC1CbGFjayBmbG9yYSkgYW5kIHNoaWVsZCBmbGFyZXMhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnRicsXG4gICAgaW5kZXg6IDMsXG4gICAgbmFtZTogJ1Byb2N5b24tQSAoRi1UeXBlIEhvdCBTdGFyKScsXG4gICAgc2hvcnROYW1lOiAnRjogSG90IFN0YXInLFxuICAgIHN0YXJDbGFzczogJ0Y1SVYgQmx1ZS1XaGl0ZSBTdGFyJyxcbiAgICB0ZW1wZXJhdHVyZUs6IDY1MzAsXG4gICAgc3VidGl0bGU6ICdCbGF6aW5nIGJsdWUtd2hpdGUgc3RhcmxpZ2h0IHdpdGggaW50ZW5zZSBVViByYWRpYXRpb24gYW5kIGhlYXQnLFxuICAgIHN0YXJDb2xvckhleDogJyM3NGQ3ZmYnLFxuICAgIGxhbXBUaW50OiAweGI1ZWNmZixcbiAgICBza3lUaW50OiAweDJhNGY4ZixcbiAgICBlbWlzc2lvbjogeyB1djogNjgsIGJsdWU6IDEwMCwgZ3JlZW46IDg2LCByZWQ6IDUyLCBpcjogMjAgfSxcbiAgICB0b3RhbEZsdXg6IDEuMzgsXG4gICAgb3ZlcmhlYXRMaW1pdDogMTc1LFxuICAgIGR1cmF0aW9uU2VjOiAxOCxcbiAgICB0YXJnZXRCaW9tYXNzOiAxMDAsXG4gICAgZmxhcmVzOiBbXG4gICAgICB7IHRpbWU6IDQuOCwgd2FyblNlYzogMi4yLCBhY3RpdmVTZWM6IDMuMiwgaW50ZW5zaXR5OiAyLjggfSxcbiAgICAgIHsgdGltZTogMTEuNiwgd2FyblNlYzogMi4wLCBhY3RpdmVTZWM6IDMuNCwgaW50ZW5zaXR5OiAzLjIgfSxcbiAgICBdLFxuICAgIGludHJvQ29uY2VwdElkOiAncGhvdG9faW5oaWJpdGlvbicsXG4gICAgaWRlYWxIaW50OiAnS2VlcCBVViBTaGllbGRpbmcgaGlnaCBhbmQgcmVmbGVjdCBleGNlc3MgQmx1ZS9HcmVlbiB0byBwcmV2ZW50IGxlYWYgb3ZlcmhlYXRpbmchJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBNSVNTSU9OX01BUDogUmVjb3JkPFN0YXJJZCwgTWlzc2lvbkNvbmZpZz4gPSB7XG4gIEc6IE1JU1NJT05TWzBdLFxuICBLOiBNSVNTSU9OU1sxXSxcbiAgTTogTUlTU0lPTlNbMl0sXG4gIEY6IE1JU1NJT05TWzNdLFxufTtcblxuZXhwb3J0IGNvbnN0IFBJR01FTlRfUFJFU0VUUzogUGlnbWVudFByZXNldFtdID0gW1xuICB7XG4gICAgaWQ6ICdlbWVyYWxkJyxcbiAgICBuYW1lOiAnRW1lcmFsZCcsXG4gICAgc3dhdGNoOiAnIzIyYzU1ZScsXG4gICAgY3VydmU6IHsgdXZTaGllbGQ6IDM1LCBibHVlOiA4NSwgZ3JlZW46IDE4LCByZWQ6IDg1LCBpcjogMTUgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAndGVhbCcsXG4gICAgbmFtZTogJ1RlYWwnLFxuICAgIHN3YXRjaDogJyMxNGI4YTYnLFxuICAgIGN1cnZlOiB7IHV2U2hpZWxkOiA3MiwgYmx1ZTogMzAsIGdyZWVuOiAzNSwgcmVkOiA4OCwgaXI6IDUwIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NyaW1zb24nLFxuICAgIG5hbWU6ICdDcmltc29uJyxcbiAgICBzd2F0Y2g6ICcjZTExZDQ4JyxcbiAgICBjdXJ2ZTogeyB1dlNoaWVsZDogNTAsIGJsdWU6IDg4LCBncmVlbjogODUsIHJlZDogMjgsIGlyOiA4MCB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdibGFjaycsXG4gICAgbmFtZTogJ1BpdGNoLUJsYWNrJyxcbiAgICBzd2F0Y2g6ICcjMWUxYjJlJyxcbiAgICBjdXJ2ZTogeyB1dlNoaWVsZDogNTUsIGJsdWU6IDkyLCBncmVlbjogOTIsIHJlZDogOTQsIGlyOiA5OCB9LFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRTOiBSZWNvcmQ8c3RyaW5nLCBDb25jZXB0RW50cnk+ID0ge1xuICBibGFja2JvZHk6IHtcbiAgICBpZDogJ2JsYWNrYm9keScsXG4gICAgdGFnOiAnQVNUUk9QSFlTSUNTIENPTkNFUFQnLFxuICAgIHRpdGxlOiAnU3RhcmxpZ2h0ICYgQmxhY2tib2R5IFNwZWN0cnVtJyxcbiAgICBib2R5OiAnRXZlcnkgc3RhciBnbG93cyBsaWtlIGEgZ2lhbnQgaGVhdGVkIGxhbXAhIEhvdHRlciBzdGFycyBzaGluZSBtb3N0bHkgQmx1ZSBhbmQgVVYgbGlnaHQsIHdoaWxlIGNvb2xlciBzdGFycyBzaGluZSBtb3N0bHkgUmVkIGFuZCBJbmZyYXJlZCBsaWdodC4gVGhlIGdsb3dpbmcgY3VydmUgb24gdGhlIGdyYXBoIHNob3dzIGhvdyBtYW55IHBob3RvbnMgb2YgZWFjaCBjb2xvciB0aGlzIHN0YXIgc2VuZHMgdG8geW91ciBwbGFudC4nLFxuICAgIHJlYWxXb3JsZDogJ1JlYWwgYXN0cm8tYm90YW5pc3RzIHVzZSBzcGVjdHJvZ3JhcGhzIG9uIHNwYWNlIHRlbGVzY29wZXMgdG8gbWVhc3VyZSBhIGhvc3Qgc3Rhclx1MjAxOXMgc3BlY3RydW0gYmVmb3JlIHByZWRpY3Rpbmcgd2hhdCBjb2xvciBhbGllbiBmb3Jlc3RzIG1pZ2h0IGJlLicsXG4gIH0sXG4gIGdyZWVuX2xlYXZlczoge1xuICAgIGlkOiAnZ3JlZW5fbGVhdmVzJyxcbiAgICB0YWc6ICdCT1RBTlkgQ09OQ0VQVCcsXG4gICAgdGl0bGU6ICdXaHkgQXJlIEVhcnRoIFBsYW50cyBHcmVlbj8nLFxuICAgIGJvZHk6ICdBIGxlYWYgbG9va3MgdGhlIGNvbG9yIG9mIHRoZSBsaWdodCBpdCBSRUZMRUNUUywgbm90IHdoYXQgaXQgYWJzb3JicyEgRWFydGggcGxhbnRzIHVzZSBjaGxvcm9waHlsbCB0byBzb2FrIHVwIEJsdWUgYW5kIFJlZCBzdW5saWdodCB3aGlsZSBib3VuY2luZyBhd2F5IGV4Y2VzcyBHcmVlbiBsaWdodFx1MjAxNHNvIG91ciBleWVzIHNlZSBncmVlbiBsZWF2ZXMuJyxcbiAgICByZWFsV29ybGQ6ICdUb28gbXVjaCBhYnNvcmJlZCBlbmVyZ3kgYXQgb25jZSBjYW4gb3ZlcmhlYXQgYSBsZWFmXHUyMDE5cyBjZWxscywgc28gcmVmbGVjdGluZyBzb21lIG1pZGRsZS1zcGVjdHJ1bSBsaWdodCBrZWVwcyBwbGFudHMgc2FmZSB1bmRlciBvdXIgYnJpZ2h0IFN1bi4nLFxuICB9LFxuICBpbmZyYXJlZDoge1xuICAgIGlkOiAnaW5mcmFyZWQnLFxuICAgIHRhZzogJ0VYT1BMQU5FVCBTQ0lFTkNFJyxcbiAgICB0aXRsZTogJ0luZnJhcmVkIFBob3RvbnMgJiBPcmFuZ2UgRHdhcmZzJyxcbiAgICBib2R5OiAnT3JhbmdlIEstdHlwZSBzdGFycyBhcmUgY29vbGVyIHRoYW4gb3VyIFN1biwgc28gdGhleSBlbWl0IGxvdHMgb2YgUmVkIGFuZCBpbnZpc2libGUgSW5mcmFyZWQgcGhvdG9ucyEgVHVuaW5nIHlvdXIgcGxhbnQgdG8gYWJzb3JiIGRlZXBlciBSZWQgYW5kIEluZnJhcmVkIHdhdmVsZW5ndGhzIHVubG9ja3MgZW5lcmd5IHRoYXQgRWFydGggY2hsb3JvcGh5bGwgbWlzc2VzLicsXG4gICAgcmVhbFdvcmxkOiAnU29tZSBFYXJ0aCBiYWN0ZXJpYSBhbHJlYWR5IHVzZSBiYWN0ZXJpb2NobG9yb3BoeWxsIHRvIGhhcnZlc3QgbmVhci1pbmZyYXJlZCBsaWdodCBpbiBkaW0sIHNoYWRlZCBlbnZpcm9ubWVudHMuJyxcbiAgfSxcbiAgdXZfZmxhcmU6IHtcbiAgICBpZDogJ3V2X2ZsYXJlJyxcbiAgICB0YWc6ICdIQVpBUkQgQUxFUlQnLFxuICAgIHRpdGxlOiAnVVYgU29sYXIgRmxhcmVzICYgUGhvdG8tRGFtYWdlJyxcbiAgICBib2R5OiAnQWN0aXZlIHN0YXJzIHN1ZGRlbmx5IGVydXB0IHdpdGggYnVyc3RzIG9mIGhpZ2gtZW5lcmd5IFVsdHJhdmlvbGV0IChVVikgbGlnaHQhIFdpdGhvdXQgYSBwcm90ZWN0aXZlIFVWIFNoaWVsZGluZyBsYXllciwgVVYgcGhvdG9ucyBicmVhayBkb3duIGxlYWYgY2VsbHMgYW5kIHNjb3JjaCB5b3VyIHNwZWNpbWVuLicsXG4gICAgcmVhbFdvcmxkOiAnUGxhbnRzIHByb2R1Y2UgbmF0dXJhbCBzdW5zY3JlZW4gcGlnbWVudHMgY2FsbGVkIGZsYXZvbm9pZHMgYW5kIGFudGhvY3lhbmlucyB0byBibG9jayBoYXJtZnVsIFVWIHJheXNcdTIwMTRqdXN0IGxpa2UgeW91IGNhbiBhY3RpdmF0ZSB3aXRoIFNISUVMRCBTSElGVCEnLFxuICB9LFxuICBibGFja19mbG9yYToge1xuICAgIGlkOiAnYmxhY2tfZmxvcmEnLFxuICAgIHRhZzogJ0tFUExFUi0xODZGIERJU0NPVkVSWScsXG4gICAgdGl0bGU6ICdXaHkgUmVkIER3YXJmIFBsYW50cyBNYXkgQmUgUGl0Y2gtQmxhY2shJyxcbiAgICBib2R5OiAnS2VwbGVyLTE4NiBpcyBhIGRpbSBNLXR5cGUgUmVkIER3YXJmIHN0YXIhIFBob3RvbnMgYXJlIHNvIHNjYXJjZSB0aGF0IGFsaWVuIGxlYXZlcyBjYW5ub3QgYWZmb3JkIHRvIHJlZmxlY3QgYW55IHZpc2libGUgbGlnaHQuIEJ5IGFic29yYmluZyBCbHVlLCBHcmVlbiwgUmVkLCBBTkQgSW5mcmFyZWQsIHRoZSBsZWF2ZXMgYXBwZWFyIHBpdGNoLWJsYWNrIG9yIGRlZXAgdmVsdmV0eSBjcmltc29uIScsXG4gICAgcmVhbFdvcmxkOiAnTkFTQSBhc3Ryb2Jpb2xvZ2lzdHMgcHJlZGljdCB0aGF0IHBsYW5ldHMgb3JiaXRpbmcgTS1kd2FyZnMgY291bGQgaG9zdCBkYXJrIGNoYXJjb2FsLCBibGFjaywgb3IgZGVlcC1yZWQganVuZ2xlcyBhZGFwdGVkIHRvIGhhcnZlc3QgZXZlcnkgc2luZ2xlIHBob3Rvbi4nLFxuICB9LFxuICBwaG90b19pbmhpYml0aW9uOiB7XG4gICAgaWQ6ICdwaG90b19pbmhpYml0aW9uJyxcbiAgICB0YWc6ICdTVFJFU1MgTUVDSEFOSVNNJyxcbiAgICB0aXRsZTogJ1RvbyBNdWNoIExpZ2h0OiBQaG90by1JbmhpYml0aW9uJyxcbiAgICBib2R5OiAnQmxhemluZyBGLXR5cGUgc3RhcnMgZmxvb2QgcGxhbmV0cyB3aXRoIGludGVuc2UgQmx1ZSBhbmQgVVYgZW5lcmd5ISBJZiB5b3VyIHBsYW50IGFic29yYnMgdG9vIG11Y2ggaGlnaC1lbmVyZ3kgbGlnaHQgYXQgb25jZSwgaXRzIHBob3Rvc3ludGhldGljIG1hY2hpbmVyeSBvdmVyaGVhdHMgKFBob3RvLUluaGliaXRpb24pIGFuZCBzbG93cyBncm93dGguJyxcbiAgICByZWFsV29ybGQ6ICdPbiBzdW5ueSBkYXlzLCBFYXJ0aCBsZWF2ZXMgdHJpZ2dlciBub24tcGhvdG9jaGVtaWNhbCBxdWVuY2hpbmcgdG8gc2FmZWx5IHZlbnQgZXhjZXNzIGxpZ2h0IGVuZXJneSBhcyBnZW50bGUgaGVhdC4nLFxuICB9LFxufTtcblxuZXhwb3J0IGZ1bmN0aW9uIGNsYXNzaWZ5TGVhZkFyY2hldHlwZShjdXJ2ZTogUGlnbWVudEN1cnZlKToge1xuICBhcmNoZXR5cGU6IFBsYW50QXJjaGV0eXBlO1xuICBuYW1lOiBzdHJpbmc7XG4gIGhleDogc3RyaW5nO1xufSB7XG4gIGNvbnN0IGF2Z1ZpcyA9IChjdXJ2ZS5ibHVlICsgY3VydmUuZ3JlZW4gKyBjdXJ2ZS5yZWQpIC8gMztcblxuICAvLyBBYnNvcmJpbmcgYWxtb3N0IGV2ZXJ5dGhpbmcgLT4gUGl0Y2gtQmxhY2sgKEluZnJhcmVkIHNwZWNpYWxpc3QpXG4gIGlmIChhdmdWaXMgPj0gNzQgJiYgY3VydmUuaXIgPj0gNjIpIHtcbiAgICByZXR1cm4geyBhcmNoZXR5cGU6ICdibGFjaycsIG5hbWU6ICdQaXRjaC1CbGFjayAoQnJvYWRiYW5kIElSKScsIGhleDogJyMyNjFjMzgnIH07XG4gIH1cblxuICAvLyBSZWZsZWN0aW5nIG1vc3RseSBSZWQgd2hpbGUgYWJzb3JiaW5nIEJsdWUvR3JlZW4gLT4gQ3JpbXNvblxuICBpZiAoY3VydmUucmVkIDw9IGN1cnZlLmJsdWUgLSAxNCAmJiBjdXJ2ZS5yZWQgPD0gY3VydmUuZ3JlZW4gLSAxNCkge1xuICAgIHJldHVybiB7IGFyY2hldHlwZTogJ2NyaW1zb24nLCBuYW1lOiAnRGVlcCBDcmltc29uIChDYXJvdGVub2lkKScsIGhleDogJyNlMTFkNDgnIH07XG4gIH1cblxuICAvLyBSZWZsZWN0aW5nIEJsdWUgKyBHcmVlbiB3aGlsZSBhYnNvcmJpbmcgUmVkIC0+IFRlYWxcbiAgaWYgKGN1cnZlLmJsdWUgPD0gNTggJiYgY3VydmUuZ3JlZW4gPD0gNTggJiYgY3VydmUucmVkID49IDUyKSB7XG4gICAgcmV0dXJuIHsgYXJjaGV0eXBlOiAndGVhbCcsIG5hbWU6ICdMdW1pbm91cyBUZWFsIChQaHljb2JpbGluKScsIGhleDogJyMxNGI4YTYnIH07XG4gIH1cblxuICAvLyBSZWZsZWN0aW5nIEdyZWVuIG1vc3QgLT4gRW1lcmFsZFxuICBpZiAoY3VydmUuZ3JlZW4gPD0gY3VydmUuYmx1ZSAtIDEwICYmIGN1cnZlLmdyZWVuIDw9IGN1cnZlLnJlZCAtIDEwKSB7XG4gICAgcmV0dXJuIHsgYXJjaGV0eXBlOiAnZW1lcmFsZCcsIG5hbWU6ICdFbWVyYWxkIChDaGxvcm9waHlsbCknLCBoZXg6ICcjMjJjNTVlJyB9O1xuICB9XG5cbiAgLy8gRmFsbGJhY2sgYnkgbG93ZXN0IHJlZmxlY3RlZCBiYW5kXG4gIGlmIChhdmdWaXMgPj0gNzApIHtcbiAgICByZXR1cm4geyBhcmNoZXR5cGU6ICdibGFjaycsIG5hbWU6ICdQaXRjaC1CbGFjayAoU29sYXIgU3BvbmdlKScsIGhleDogJyMyNjFjMzgnIH07XG4gIH1cbiAgaWYgKGN1cnZlLnJlZCA8PSBjdXJ2ZS5ncmVlbiAmJiBjdXJ2ZS5yZWQgPD0gY3VydmUuYmx1ZSkge1xuICAgIHJldHVybiB7IGFyY2hldHlwZTogJ2NyaW1zb24nLCBuYW1lOiAnRGVlcCBDcmltc29uIChDYXJvdGVub2lkKScsIGhleDogJyNlMTFkNDgnIH07XG4gIH1cbiAgaWYgKGN1cnZlLmJsdWUgPD0gY3VydmUuZ3JlZW4pIHtcbiAgICByZXR1cm4geyBhcmNoZXR5cGU6ICd0ZWFsJywgbmFtZTogJ0x1bWlub3VzIFRlYWwgKFJlZmxlY3RpdmUpJywgaGV4OiAnIzE0YjhhNicgfTtcbiAgfVxuICByZXR1cm4geyBhcmNoZXR5cGU6ICdlbWVyYWxkJywgbmFtZTogJ0VtZXJhbGQgKENobG9yb3BoeWxsKScsIGhleDogJyMyMmM1NWUnIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZVNwZWN0cnVtKFxuICBtaXNzaW9uOiBNaXNzaW9uQ29uZmlnLFxuICBjdXJ2ZTogUGlnbWVudEN1cnZlLFxuICBmbGFyZUFjdGl2ZTogYm9vbGVhbixcbiAgZmxhcmVJbnRlbnNpdHk6IG51bWJlcixcbiAgc2hpZWxkQm9vc3RBY3RpdmU6IGJvb2xlYW5cbik6IEV2YWx1YXRpb25SZXN1bHQge1xuICAvLyBFZmZlY3RpdmUgVVYgc2hpZWxkICgwLi4xMDApLiBBY3RpdmUgU2hpZWxkIFNoaWZ0IGJvb3N0cyBwcm90ZWN0aW9uIHRvIGF0IGxlYXN0IDk1JSFcbiAgY29uc3QgZWZmZWN0aXZlVXZTaGllbGQgPSBzaGllbGRCb29zdEFjdGl2ZVxuICAgID8gTWF0aC5tYXgoOTYsIGN1cnZlLnV2U2hpZWxkICsgNDUpXG4gICAgOiBjdXJ2ZS51dlNoaWVsZDtcblxuICAvLyBIZWF2eSBwZXJtYW5lbnQgVVYgc3Vuc2NyZWVuIHNsaWdodGx5IGRpbXMgdmlzaWJsZSB0cmFuc21pc3Npb24gKHVwIHRvIDEyJSlcbiAgY29uc3Qgc2NyZWVuVHJhbnNtaXNzaW9uID0gMSAtIChjdXJ2ZS51dlNoaWVsZCAvIDEwMCkgKiAwLjEyO1xuXG4gIGNvbnN0IGZsdXggPSBtaXNzaW9uLnRvdGFsRmx1eCAqIHNjcmVlblRyYW5zbWlzc2lvbjtcblxuICAvLyBQZXItYmFuZCBwaG90b24gZW5lcmd5IGNhcHR1cmUgKElSIHBob3RvbnMgY2Fycnkgc2xpZ2h0bHkgbGVzcyBlbmVyZ3kgcGVyIHBob3RvbiB0aGFuIGJsdWUsIG1vZGVsZWQgcmVhbGlzdGljYWxseSlcbiAgY29uc3QgY2FwQmx1ZSA9IG1pc3Npb24uZW1pc3Npb24uYmx1ZSAqIChjdXJ2ZS5ibHVlIC8gMTAwKSAqIDEuMDUgKiBmbHV4O1xuICBjb25zdCBjYXBHcmVlbiA9IG1pc3Npb24uZW1pc3Npb24uZ3JlZW4gKiAoY3VydmUuZ3JlZW4gLyAxMDApICogMC45OCAqIGZsdXg7XG4gIGNvbnN0IGNhcFJlZCA9IG1pc3Npb24uZW1pc3Npb24ucmVkICogKGN1cnZlLnJlZCAvIDEwMCkgKiAwLjkyICogZmx1eDtcbiAgY29uc3QgY2FwSXIgPSBtaXNzaW9uLmVtaXNzaW9uLmlyICogKGN1cnZlLmlyIC8gMTAwKSAqIDAuNzggKiBmbHV4O1xuXG4gIGNvbnN0IGdyb3NzRW5lcmd5ID0gY2FwQmx1ZSArIGNhcEdyZWVuICsgY2FwUmVkICsgY2FwSXI7XG5cbiAgLy8gTWV0YWJvbGljIGNvc3Qgb2Ygc3ludGhlc2l6aW5nIGRlbnNlIGJyb2FkYmFuZCBwaWdtZW50c1xuICBjb25zdCB0b3RhbFBpZ21lbnRMb2FkID0gY3VydmUuYmx1ZSArIGN1cnZlLmdyZWVuICsgY3VydmUucmVkICsgY3VydmUuaXI7XG4gIGNvbnN0IG1ldGFib2xpY0Nvc3QgPSAodG90YWxQaWdtZW50TG9hZCAvIDQwMCkgKiAyNjtcblxuICAvLyBQaG90by1pbmhpYml0aW9uIC8gb3ZlcmhlYXRpbmcgd2hlbiB2aXNpYmxlIGhpZ2gtZW5lcmd5IGNhcHR1cmUgZXhjZWVkcyBzdGFyJ3Mgc2FmZSBsaW1pdFxuICBjb25zdCBoaWdoRW5lcmd5TG9hZCA9IGNhcEJsdWUgKiAxLjE1ICsgY2FwR3JlZW4gKiAxLjAgKyBjYXBSZWQgKiAwLjc7XG4gIGNvbnN0IG92ZXJoZWF0RXhjZXNzID0gTWF0aC5tYXgoMCwgaGlnaEVuZXJneUxvYWQgLSBtaXNzaW9uLm92ZXJoZWF0TGltaXQpO1xuICBjb25zdCBvdmVyaGVhdFBlbmFsdHkgPSBvdmVyaGVhdEV4Y2VzcyAqIDAuNzU7XG5cbiAgY29uc3QgbmV0UmF3ID0gTWF0aC5tYXgoMCwgZ3Jvc3NFbmVyZ3kgLSBtZXRhYm9saWNDb3N0IC0gb3ZlcmhlYXRQZW5hbHR5KTtcblxuICAvLyBDb252ZXJ0IG5ldFJhdyBpbnRvIGJpb21hc3MgJSBwZXIgc2Vjb25kICh0dW5lZCBzbyBhIGdvb2Qgc2V0dXAgcmVhY2hlcyAxMDAlIGluIH4xMS0xM3MpXG4gIGNvbnN0IG5ldEVuZXJneVJhdGUgPSBuZXRSYXcgKiAwLjA1ODtcblxuICAvLyBVViBwaG90by1kYW1hZ2UgY2FsY3VsYXRpb25cbiAgY29uc3QgZWZmZWN0aXZlVXZGbHV4ID0gbWlzc2lvbi5lbWlzc2lvbi51diAqIChmbGFyZUFjdGl2ZSA/IGZsYXJlSW50ZW5zaXR5IDogMS4wKTtcbiAgY29uc3QgdXZCbG9ja0ZhY3RvciA9IGVmZmVjdGl2ZVV2U2hpZWxkIC8gMTAwO1xuICBjb25zdCB1bmJsb2NrZWRVdiA9IGVmZmVjdGl2ZVV2Rmx1eCAqICgxIC0gdXZCbG9ja0ZhY3RvciAqIDAuOTQpO1xuXG4gIC8vIEJhc2VsaW5lIHNhZmUgVVYgdGhyZXNob2xkIGlzIDE4OyBhYm92ZSB0aGF0LCBsZWF2ZXMgdGFrZSBkYW1hZ2VcbiAgY29uc3QgdXZFeGNlc3MgPSBNYXRoLm1heCgwLCB1bmJsb2NrZWRVdiAtIDE4KTtcbiAgY29uc3QgdXZEYW1hZ2VSYXRlID0gdXZFeGNlc3MgKiAwLjM0O1xuXG4gIGxldCB1dlJpc2tMZXZlbDogRXZhbHVhdGlvblJlc3VsdFsndXZSaXNrTGV2ZWwnXSA9ICdTQUZFJztcbiAgaWYgKHV2RGFtYWdlUmF0ZSA+PSAxMikgdXZSaXNrTGV2ZWwgPSAnQ1JJVElDQUwnO1xuICBlbHNlIGlmICh1dkRhbWFnZVJhdGUgPj0gNCkgdXZSaXNrTGV2ZWwgPSAnSElHSCc7XG4gIGVsc2UgaWYgKHV2RGFtYWdlUmF0ZSA+PSAwLjgpIHV2Umlza0xldmVsID0gJ0xPVyc7XG5cbiAgbGV0IGhlYXRTdGF0dXM6IEV2YWx1YXRpb25SZXN1bHRbJ2hlYXRTdGF0dXMnXSA9ICdPUFRJTUFMJztcbiAgaWYgKG92ZXJoZWF0RXhjZXNzID4gMTYpIGhlYXRTdGF0dXMgPSAnT1ZFUkhFQVQnO1xuICBlbHNlIGlmIChuZXRFbmVyZ3lSYXRlIDwgNS4yKSBoZWF0U3RhdHVzID0gJ1NDQVJDRSc7XG5cbiAgY29uc3QgbGVhZiA9IGNsYXNzaWZ5TGVhZkFyY2hldHlwZShjdXJ2ZSk7XG4gIGNvbnN0IGVmZmljaWVuY3lQY3QgPSBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoKG5ldEVuZXJneVJhdGUgLyAxMC41KSAqIDEwMCkpO1xuXG4gIHJldHVybiB7XG4gICAgZ3Jvc3NFbmVyZ3ksXG4gICAgbWV0YWJvbGljQ29zdCxcbiAgICBvdmVyaGVhdFBlbmFsdHksXG4gICAgbmV0RW5lcmd5UmF0ZSxcbiAgICB1dkRhbWFnZVJhdGUsXG4gICAgdXZSaXNrTGV2ZWwsXG4gICAgaGVhdFN0YXR1cyxcbiAgICBhcmNoZXR5cGU6IGxlYWYuYXJjaGV0eXBlLFxuICAgIGxlYWZDb2xvck5hbWU6IGxlYWYubmFtZSxcbiAgICBsZWFmSGV4OiBsZWFmLmhleCxcbiAgICBlZmZpY2llbmN5UGN0LFxuICAgIGJhbmRDYXB0dXJlczoge1xuICAgICAgYmx1ZTogY2FwQmx1ZSxcbiAgICAgIGdyZWVuOiBjYXBHcmVlbixcbiAgICAgIHJlZDogY2FwUmVkLFxuICAgICAgaXI6IGNhcElyLFxuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgTWlzc2lvbkNvbmZpZywgUGlnbWVudEN1cnZlLCBQbGFudEFyY2hldHlwZSB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIFBob3RvblBhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGJhbmQ6ICd1dicgfCAnYmx1ZScgfCAnZ3JlZW4nIHwgJ3JlZCcgfCAnaXInO1xuICBjb2xvcjogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgc3RhdGU6ICdmYWxsaW5nJyB8ICdyZWZsZWN0ZWQnIHwgJ2Fic29yYmVkJyB8ICdkZWZsZWN0ZWQnO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIER1c3RNb3RlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbn1cblxuY29uc3QgQkFORF9DT0xPUlM6IFJlY29yZDxQaG90b25QYXJ0aWNsZVsnYmFuZCddLCBudW1iZXI+ID0ge1xuICB1djogMHhjMDg0ZmMsXG4gIGJsdWU6IDB4MzhiZGY4LFxuICBncmVlbjogMHg0YWRlODAsXG4gIHJlZDogMHhmYjcxODUsXG4gIGlyOiAweGU4NDM5Myxcbn07XG5cbi8vIEJhc2UgYm9keSBoZWlnaHRzIGZyb20gZ2VuZXJhdGVkIHNwcml0ZSBtZXRhZGF0YSBzbyBhbGwgNCBwbGFudHMgbWF0Y2ggMToxIGluIGhlaWdodFxuY29uc3QgUExBTlRfQk9EWV9IRUlHSFRTOiBSZWNvcmQ8UGxhbnRBcmNoZXR5cGUsIG51bWJlcj4gPSB7XG4gIGVtZXJhbGQ6IDM2NyxcbiAgdGVhbDogMzc1LFxuICBjcmltc29uOiAzODQsXG4gIGJsYWNrOiAzNzksXG59O1xuXG5leHBvcnQgY2xhc3MgTGFiU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNreU92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGxhbXBCZWFtITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBvZFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwbGFudFNwcml0ZXMhOiBSZWNvcmQ8UGxhbnRBcmNoZXR5cGUsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT47XG4gIHByaXZhdGUgZnhHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzaGllbGRHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBnbGFzc092ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSBwaG90b25zOiBQaG90b25QYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgZHVzdDogRHVzdE1vdGVbXSA9IFtdO1xuICBwcml2YXRlIHNwYXduQWNjdW0gPSAwO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuXG4gIC8vIER5bmFtaWMgdmlzdWFsIHN0YXRlIGRyaXZlbiBieSBMYWJDb250cm9sbGVyXG4gIHByaXZhdGUgYWN0aXZlQXJjaGV0eXBlOiBQbGFudEFyY2hldHlwZSA9ICdlbWVyYWxkJztcbiAgcHJpdmF0ZSBsYW1wQ29sb3IgPSAweGZmZjBhODtcbiAgcHJpdmF0ZSBza3lDb2xvciA9IDB4M2I2ZWE1O1xuICBwcml2YXRlIGlzVGVzdGluZyA9IGZhbHNlO1xuICBwcml2YXRlIGJpb21hc3NQY3QgPSAyMDtcbiAgcHJpdmF0ZSBoZWFsdGhQY3QgPSAxMDA7XG4gIHByaXZhdGUgZmxhcmVQaGFzZTogJ25vbmUnIHwgJ3dhcm5pbmcnIHwgJ2FjdGl2ZScgPSAnbm9uZSc7XG4gIHByaXZhdGUgc2hpZWxkU3RyZW5ndGggPSAwLjQ7IC8vIDAuLjFcbiAgcHJpdmF0ZSBzaGllbGRCb29zdEFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIHNjb3JjaEZsYXNoID0gMDtcbiAgcHJpdmF0ZSBjdXJyZW50TWlzc2lvbjogTWlzc2lvbkNvbmZpZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGN1cnJlbnRDdXJ2ZTogUGlnbWVudEN1cnZlID0geyB1dlNoaWVsZDogNDAsIGJsdWU6IDgwLCBncmVlbjogMjAsIHJlZDogODAsIGlyOiAxNSB9O1xuXG4gIC8vIENvbXB1dGVkIHRlcnJhcml1bSBsYXlvdXQgYW5jaG9yXG4gIHByaXZhdGUgcG9kWCA9IDMyMDtcbiAgcHJpdmF0ZSBwb2RZID0gMzgwO1xuICBwcml2YXRlIHBvZFNjYWxlID0gMC44NTtcbiAgcHJpdmF0ZSBsYW1wWSA9IDkwO1xuICBwcml2YXRlIHBsYW50QmFzZVkgPSA0NDA7XG4gIHByaXZhdGUgcGxhbnRUYXJnZXRIZWlnaHQgPSAxNzA7XG5cbiAgcHJpdmF0ZSBvblJlYWR5Q2I/OiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uU3RlcENiPzogKGR0OiBudW1iZXIpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25QaG90b25BYnNvcmJlZENiPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0xhYlNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBiaW5kQ2FsbGJhY2tzKGNiczoge1xuICAgIG9uUmVhZHk/OiAoKSA9PiB2b2lkO1xuICAgIG9uU3RlcD86IChkdDogbnVtYmVyKSA9PiB2b2lkO1xuICAgIG9uUGhvdG9uQWJzb3JiZWQ/OiAoKSA9PiB2b2lkO1xuICB9KTogdm9pZCB7XG4gICAgdGhpcy5vblJlYWR5Q2IgPSBjYnMub25SZWFkeTtcbiAgICB0aGlzLm9uU3RlcENiID0gY2JzLm9uU3RlcDtcbiAgICB0aGlzLm9uUGhvdG9uQWJzb3JiZWRDYiA9IGNicy5vblBob3RvbkFic29yYmVkO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xhYl9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvbGFiX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndGVycmFyaXVtX3BvZCcsICdhc3NldHMvc3ByaXRlcy90ZXJyYXJpdW1fcG9kLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGxhbnRfZW1lcmFsZCcsICdhc3NldHMvc3ByaXRlcy9wbGFudF9lbWVyYWxkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGxhbnRfdGVhbCcsICdhc3NldHMvc3ByaXRlcy9wbGFudF90ZWFsLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGxhbnRfY3JpbXNvbicsICdhc3NldHMvc3ByaXRlcy9wbGFudF9jcmltc29uLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGxhbnRfYmxhY2snLCAnYXNzZXRzL3Nwcml0ZXMvcGxhbnRfYmxhY2sucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5waG90b25zID0gW107XG4gICAgdGhpcy5kdXN0ID0gW107XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgICB0aGlzLnNwYXduQWNjdW0gPSAwO1xuICAgIHRoaXMuc2hpZWxkU3RyZW5ndGggPSAwLjM1O1xuXG4gICAgLy8gMS4gQmFja2dyb3VuZCBpbWFnZVxuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnbGFiX2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIDIuIFN1YnRsZSBhdG1vc3BoZXJpYyBzdGFyIHRpbnQgb3ZlcmxheVxuICAgIHRoaXMuc2t5T3ZlcmxheSA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAxMDAsIDEwMCwgdGhpcy5za3lDb2xvciwgMC4xNilcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuU0NSRUVOKVxuICAgICAgLnNldERlcHRoKDIpO1xuXG4gICAgLy8gMy4gU3RhciBMYW1wIGxpZ2h0IGJlYW0gYmVoaW5kIGdsYXNzXG4gICAgdGhpcy5sYW1wQmVhbSA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNik7XG5cbiAgICAvLyA0LiBCaW8tVGVycmFyaXVtIFBvZFxuICAgIHRoaXMucG9kU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UodGhpcy5wb2RYLCB0aGlzLnBvZFksICd0ZXJyYXJpdW1fcG9kJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMTApO1xuXG4gICAgLy8gNS4gQWxsIDQgYWxpZW4gcGxhbnQgc3ByaXRlcyAoYW5jaG9yZWQgYm90dG9tLWNlbnRlciBpbiB0aGUgc29pbCBiZWQpXG4gICAgY29uc3QgYXJjaGV0eXBlczogUGxhbnRBcmNoZXR5cGVbXSA9IFsnZW1lcmFsZCcsICd0ZWFsJywgJ2NyaW1zb24nLCAnYmxhY2snXTtcbiAgICB0aGlzLnBsYW50U3ByaXRlcyA9IHt9IGFzIFJlY29yZDxQbGFudEFyY2hldHlwZSwgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlPjtcbiAgICBmb3IgKGNvbnN0IGFyY2ggb2YgYXJjaGV0eXBlcykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZC5pbWFnZSh0aGlzLnBvZFgsIHRoaXMucGxhbnRCYXNlWSwgYHBsYW50XyR7YXJjaH1gKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC45NilcbiAgICAgICAgLnNldERlcHRoKDE0KVxuICAgICAgICAuc2V0QWxwaGEoYXJjaCA9PT0gdGhpcy5hY3RpdmVBcmNoZXR5cGUgPyAxIDogMCk7XG4gICAgICB0aGlzLnBsYW50U3ByaXRlc1thcmNoXSA9IHNwO1xuICAgIH1cblxuICAgIC8vIDYuIFBob3RvbnMgJiBlbmVyZ3kgbW90ZXMgZ3JhcGhpY3NcbiAgICB0aGlzLmZ4R3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE4KTtcblxuICAgIC8vIDcuIEdsYXNzIHNwZWN1bGFyIGhpZ2hsaWdodCArIGRvbWUgcmltXG4gICAgdGhpcy5nbGFzc092ZXJsYXkgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIwKTtcblxuICAgIC8vIDguIFVWIFNoaWVsZCBEb21lIG92ZXJsYXlcbiAgICB0aGlzLnNoaWVsZEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyMik7XG5cbiAgICAvLyBTZWVkIGFtYmllbnQgbGFiIGR1c3QgbW90ZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI2OyBpKyspIHtcbiAgICAgIHRoaXMuZHVzdC5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSAqIHRoaXMuc2NhbGUud2lkdGgsXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCkgKiB0aGlzLnNjYWxlLmhlaWdodCxcbiAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEwLFxuICAgICAgICB2eTogLTQgLSBNYXRoLnJhbmRvbSgpICogMTAsXG4gICAgICAgIHI6IDEuMiArIE1hdGgucmFuZG9tKCkgKiAyLjIsXG4gICAgICAgIGFscGhhOiAwLjE1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIGNvbnN0IG9uUmVzaXplID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dFNjZW5lKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgb25SZXNpemUpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICB9KTtcblxuICAgIHRoaXMub25SZWFkeUNiPy4oKTtcbiAgfVxuXG4gIHB1YmxpYyBsYXlvdXRTY2VuZSh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZyB8fCAhdGhpcy5wb2RTcHJpdGUpIHJldHVybjtcblxuICAgIC8vIENvdmVyLXNjYWxlIGJhY2tncm91bmRcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIHRoaXMuYmcud2lkdGgsIGggLyB0aGlzLmJnLmhlaWdodCk7XG4gICAgdGhpcy5iZy5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC41KS5zZXRTY2FsZShiZ1NjYWxlKTtcbiAgICB0aGlzLnNreU92ZXJsYXkuc2V0U2l6ZSh3LCBoKTtcblxuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSB3IDw9IDc2MDtcbiAgICBjb25zdCBpc0NvbXBhY3RMYW5kc2NhcGUgPSBoIDw9IDQ2MCAmJiB3ID4gNjAwO1xuXG4gICAgaWYgKGlzUG9ydHJhaXQpIHtcbiAgICAgIC8vIFRlcnJhcml1bSBzaXRzIGluIHRoZSB0b3AgMzYlIHpvbmVcbiAgICAgIHRoaXMucG9kWCA9IHcgKiAwLjU7XG4gICAgICB0aGlzLnBvZFkgPSBoICogMC4yMjtcbiAgICAgIGNvbnN0IG1heFBvZEggPSBNYXRoLm1heCgxNTAsIGggKiAwLjMwKTtcbiAgICAgIHRoaXMucG9kU2NhbGUgPSBtYXhQb2RIIC8gNTEyO1xuICAgICAgdGhpcy5sYW1wWSA9IE1hdGgubWF4KDI0LCB0aGlzLnBvZFkgLSAyMzUgKiB0aGlzLnBvZFNjYWxlKTtcbiAgICB9IGVsc2UgaWYgKGlzQ29tcGFjdExhbmRzY2FwZSkge1xuICAgICAgdGhpcy5wb2RYID0gdyAqIDAuMjM7XG4gICAgICB0aGlzLnBvZFkgPSBoICogMC41MjtcbiAgICAgIGNvbnN0IG1heFBvZEggPSBNYXRoLm1heCgxODAsIGggKiAwLjYyKTtcbiAgICAgIHRoaXMucG9kU2NhbGUgPSBtYXhQb2RIIC8gNTEyO1xuICAgICAgdGhpcy5sYW1wWSA9IE1hdGgubWF4KDI0LCB0aGlzLnBvZFkgLSAyNTUgKiB0aGlzLnBvZFNjYWxlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gRGVza3RvcCAvIHdpZGUgdGFibGV0OiBUZXJyYXJpdW0gY2VudGVyZWQgaW4gbGVmdCA0NiUgYXJlYVxuICAgICAgdGhpcy5wb2RYID0gdyAqIDAuMjM1O1xuICAgICAgdGhpcy5wb2RZID0gaCAqIDAuNTA7XG4gICAgICBjb25zdCBtYXhQb2RIID0gTWF0aC5taW4oNDQwLCBoICogMC41OCwgdyAqIDAuMzYpO1xuICAgICAgdGhpcy5wb2RTY2FsZSA9IG1heFBvZEggLyA1MTI7XG4gICAgICB0aGlzLmxhbXBZID0gTWF0aC5tYXgoNDYsIHRoaXMucG9kWSAtIDI2MCAqIHRoaXMucG9kU2NhbGUpO1xuICAgIH1cblxuICAgIHRoaXMucG9kU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMucG9kWCwgdGhpcy5wb2RZKS5zZXRTY2FsZSh0aGlzLnBvZFNjYWxlKTtcblxuICAgIC8vIFNvaWwgdG9wIHNpdHMgcm91Z2hseSBhdCB5ID0gKzk2cHggZnJvbSBjZW50ZXIgb2YgNTEycHggcG9kIGltYWdlXG4gICAgdGhpcy5wbGFudEJhc2VZID0gdGhpcy5wb2RZICsgOTYgKiB0aGlzLnBvZFNjYWxlO1xuICAgIHRoaXMucGxhbnRUYXJnZXRIZWlnaHQgPSAyMjUgKiB0aGlzLnBvZFNjYWxlO1xuXG4gICAgZm9yIChjb25zdCBhcmNoIG9mIE9iamVjdC5rZXlzKHRoaXMucGxhbnRTcHJpdGVzKSBhcyBQbGFudEFyY2hldHlwZVtdKSB7XG4gICAgICB0aGlzLnBsYW50U3ByaXRlc1thcmNoXS5zZXRQb3NpdGlvbih0aGlzLnBvZFgsIHRoaXMucGxhbnRCYXNlWSk7XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3R2xhc3NTaGVlbigpO1xuICB9XG5cbiAgcHVibGljIHN5bmNWaXN1YWxTdGF0ZShwYXJhbXM6IHtcbiAgICBtaXNzaW9uOiBNaXNzaW9uQ29uZmlnO1xuICAgIGN1cnZlOiBQaWdtZW50Q3VydmU7XG4gICAgYXJjaGV0eXBlOiBQbGFudEFyY2hldHlwZTtcbiAgICBpc1Rlc3Rpbmc6IGJvb2xlYW47XG4gICAgYmlvbWFzc1BjdDogbnVtYmVyO1xuICAgIGhlYWx0aFBjdDogbnVtYmVyO1xuICAgIGZsYXJlUGhhc2U6ICdub25lJyB8ICd3YXJuaW5nJyB8ICdhY3RpdmUnO1xuICAgIHNoaWVsZEJvb3N0QWN0aXZlOiBib29sZWFuO1xuICB9KTogdm9pZCB7XG4gICAgdGhpcy5jdXJyZW50TWlzc2lvbiA9IHBhcmFtcy5taXNzaW9uO1xuICAgIHRoaXMuY3VycmVudEN1cnZlID0gcGFyYW1zLmN1cnZlO1xuICAgIHRoaXMuYWN0aXZlQXJjaGV0eXBlID0gcGFyYW1zLmFyY2hldHlwZTtcbiAgICB0aGlzLmxhbXBDb2xvciA9IHBhcmFtcy5taXNzaW9uLmxhbXBUaW50O1xuICAgIHRoaXMuc2t5Q29sb3IgPSBwYXJhbXMubWlzc2lvbi5za3lUaW50O1xuICAgIHRoaXMuaXNUZXN0aW5nID0gcGFyYW1zLmlzVGVzdGluZztcbiAgICB0aGlzLmJpb21hc3NQY3QgPSBwYXJhbXMuYmlvbWFzc1BjdDtcbiAgICB0aGlzLmhlYWx0aFBjdCA9IHBhcmFtcy5oZWFsdGhQY3Q7XG4gICAgdGhpcy5mbGFyZVBoYXNlID0gcGFyYW1zLmZsYXJlUGhhc2U7XG4gICAgdGhpcy5zaGllbGRTdHJlbmd0aCA9IHBhcmFtcy5zaGllbGRCb29zdEFjdGl2ZVxuICAgICAgPyAxXG4gICAgICA6IHBhcmFtcy5jdXJ2ZS51dlNoaWVsZCAvIDEwMDtcbiAgICB0aGlzLnNoaWVsZEJvb3N0QWN0aXZlID0gcGFyYW1zLnNoaWVsZEJvb3N0QWN0aXZlO1xuXG4gICAgaWYgKHRoaXMuc2t5T3ZlcmxheSkge1xuICAgICAgdGhpcy5za3lPdmVybGF5LnNldEZpbGxTdHlsZShcbiAgICAgICAgcGFyYW1zLmZsYXJlUGhhc2UgPT09ICdhY3RpdmUnID8gMHhiOTM4ZmYgOiB0aGlzLnNreUNvbG9yLFxuICAgICAgICBwYXJhbXMuZmxhcmVQaGFzZSA9PT0gJ2FjdGl2ZScgPyAwLjMyIDogcGFyYW1zLmZsYXJlUGhhc2UgPT09ICd3YXJuaW5nJyA/IDAuMjQgOiAwLjE2XG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyU2NvcmNoRWZmZWN0KCk6IHZvaWQge1xuICAgIHRoaXMuc2NvcmNoRmxhc2ggPSAwLjI4O1xuICAgIGlmICh0aGlzLmNhbWVyYXM/Lm1haW4pIHtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDEyMCwgMC4wMDQ1KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0UGxhbnRBbmNob3IoKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4geyB4OiBNYXRoLnJvdW5kKHRoaXMucG9kWCksIHk6IE1hdGgucm91bmQodGhpcy5wbGFudEJhc2VZKSB9O1xuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5vblN0ZXBDYj8uKGR0KTtcbiAgICB0aGlzLnN0ZXBWaXN1YWxzKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwVmlzdWFscyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuICAgIGlmICh0aGlzLnNjb3JjaEZsYXNoID4gMCkge1xuICAgICAgdGhpcy5zY29yY2hGbGFzaCA9IE1hdGgubWF4KDAsIHRoaXMuc2NvcmNoRmxhc2ggLSBkdCk7XG4gICAgfVxuXG4gICAgLy8gMS4gQ3Jvc3MtZmFkZSBhbmQgb3JnYW5pY2FsbHkgc2NhbGUgdGhlIGFjdGl2ZSBhbGllbiBwbGFudFxuICAgIGNvbnN0IGdyb3d0aEZhY3RvciA9IDAuNTYgKyAoTWF0aC5taW4oMTAwLCBNYXRoLm1heCgwLCB0aGlzLmJpb21hc3NQY3QpKSAvIDEwMCkgKiAwLjUyO1xuICAgIGNvbnN0IHN3YXkgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAodGhpcy5pc1Rlc3RpbmcgPyAyLjggOiAxLjUpKSAqIDAuMDI1O1xuICAgIGNvbnN0IGJyZWF0aGUgPSAxICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMi4yKSAqIDAuMDE1O1xuXG4gICAgZm9yIChjb25zdCBhcmNoIG9mIE9iamVjdC5rZXlzKHRoaXMucGxhbnRTcHJpdGVzKSBhcyBQbGFudEFyY2hldHlwZVtdKSB7XG4gICAgICBjb25zdCBzcCA9IHRoaXMucGxhbnRTcHJpdGVzW2FyY2hdO1xuICAgICAgY29uc3QgdGFyZ2V0QWxwaGEgPSBhcmNoID09PSB0aGlzLmFjdGl2ZUFyY2hldHlwZSA/IDEgOiAwO1xuICAgICAgY29uc3QgbmV4dEFscGhhID0gUGhhc2VyLk1hdGguTGluZWFyKHNwLmFscGhhLCB0YXJnZXRBbHBoYSwgTWF0aC5taW4oMSwgZHQgKiA4KSk7XG4gICAgICBzcC5zZXRBbHBoYShuZXh0QWxwaGEpO1xuXG4gICAgICBjb25zdCBiYXNlU2NhbGUgPSAodGhpcy5wbGFudFRhcmdldEhlaWdodCAvIFBMQU5UX0JPRFlfSEVJR0hUU1thcmNoXSkgKiBncm93dGhGYWN0b3I7XG4gICAgICBzcC5zZXRTY2FsZShiYXNlU2NhbGUgKiBicmVhdGhlLCBiYXNlU2NhbGUgKiAoMiAtIGJyZWF0aGUpKTtcbiAgICAgIHNwLnNldFJvdGF0aW9uKHN3YXkpO1xuXG4gICAgICAvLyBTY29yY2ggLyBoZWFsdGggZmVlZGJhY2sgdGludCAodXNpbmcgUGhhc2VyIDQgVGludE1vZGVzKVxuICAgICAgaWYgKHRoaXMuc2NvcmNoRmxhc2ggPiAwLjAxKSB7XG4gICAgICAgIHNwLnNldFRpbnQoMHhmZjU1MzMpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuRklMTCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuaGVhbHRoUGN0IDwgNDUpIHtcbiAgICAgICAgc3Auc2V0VGludCgweGM4ODg3OCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzcC5jbGVhclRpbnQoKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBEcmF3IHZvbHVtZXRyaWMgU3RhciBMYW1wIGJlYW1cbiAgICB0aGlzLmRyYXdMYW1wQmVhbSgpO1xuXG4gICAgLy8gMy4gU3Bhd24gJiB1cGRhdGUgcGhvdG9uc1xuICAgIGNvbnN0IHNwYXduUmF0ZSA9IHRoaXMuaXNUZXN0aW5nID8gKHRoaXMuZmxhcmVQaGFzZSA9PT0gJ2FjdGl2ZScgPyA0MiA6IDI0KSA6IDQuNTtcbiAgICB0aGlzLnNwYXduQWNjdW0gKz0gZHQgKiBzcGF3blJhdGU7XG4gICAgd2hpbGUgKHRoaXMuc3Bhd25BY2N1bSA+PSAxKSB7XG4gICAgICB0aGlzLnNwYXduQWNjdW0gLT0gMTtcbiAgICAgIHRoaXMuc3Bhd25QaG90b24oKTtcbiAgICB9XG4gICAgdGhpcy51cGRhdGVQaG90b25zKGR0KTtcblxuICAgIC8vIDQuIFVwZGF0ZSBhbWJpZW50IGxhYiBkdXN0XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLmR1c3QpIHtcbiAgICAgIGQueCArPSBkLnZ4ICogZHQ7XG4gICAgICBkLnkgKz0gZC52eSAqIGR0O1xuICAgICAgaWYgKGQueSA8IC04KSB7XG4gICAgICAgIGQueSA9IGggKyA4O1xuICAgICAgICBkLnggPSBNYXRoLnJhbmRvbSgpICogdztcbiAgICAgIH1cbiAgICAgIGlmIChkLnggPCAtOCkgZC54ID0gdyArIDg7XG4gICAgICBpZiAoZC54ID4gdyArIDgpIGQueCA9IC04O1xuICAgIH1cblxuICAgIC8vIDUuIFJlbmRlciBwYXJ0aWNsZXMgJiBVViBzaGllbGQgZG9tZVxuICAgIHRoaXMuZHJhd1BhcnRpY2xlcygpO1xuICAgIHRoaXMuZHJhd1NoaWVsZERvbWUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0xhbXBCZWFtKCk6IHZvaWQge1xuICAgIHRoaXMubGFtcEJlYW0uY2xlYXIoKTtcbiAgICBjb25zdCBiZWFtVG9wVyA9IDU0ICogdGhpcy5wb2RTY2FsZTtcbiAgICBjb25zdCBiZWFtQm90VyA9IDE5NSAqIHRoaXMucG9kU2NhbGU7XG4gICAgY29uc3QgdG9wWSA9IHRoaXMubGFtcFk7XG4gICAgY29uc3QgYm90WSA9IHRoaXMucGxhbnRCYXNlWSArIDEyICogdGhpcy5wb2RTY2FsZTtcblxuICAgIGNvbnN0IGJlYW1BbHBoYSA9IHRoaXMuaXNUZXN0aW5nXG4gICAgICA/IHRoaXMuZmxhcmVQaGFzZSA9PT0gJ2FjdGl2ZSdcbiAgICAgICAgPyAwLjM2XG4gICAgICAgIDogMC4yNFxuICAgICAgOiAwLjA5O1xuXG4gICAgY29uc3QgY29sb3IgPVxuICAgICAgdGhpcy5mbGFyZVBoYXNlID09PSAnYWN0aXZlJ1xuICAgICAgICA/IDB4ZDA2YmZmXG4gICAgICAgIDogdGhpcy5mbGFyZVBoYXNlID09PSAnd2FybmluZydcbiAgICAgICAgPyAoTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMTYpID4gMCA/IDB4ZTA3N2ZmIDogdGhpcy5sYW1wQ29sb3IpXG4gICAgICAgIDogdGhpcy5sYW1wQ29sb3I7XG5cbiAgICAvLyBPdXRlciBzb2Z0IGJlYW0gY29uZVxuICAgIHRoaXMubGFtcEJlYW0uZmlsbFN0eWxlKGNvbG9yLCBiZWFtQWxwaGEpO1xuICAgIHRoaXMubGFtcEJlYW0uYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5sYW1wQmVhbS5tb3ZlVG8odGhpcy5wb2RYIC0gYmVhbVRvcFcsIHRvcFkpO1xuICAgIHRoaXMubGFtcEJlYW0ubGluZVRvKHRoaXMucG9kWCArIGJlYW1Ub3BXLCB0b3BZKTtcbiAgICB0aGlzLmxhbXBCZWFtLmxpbmVUbyh0aGlzLnBvZFggKyBiZWFtQm90VywgYm90WSk7XG4gICAgdGhpcy5sYW1wQmVhbS5saW5lVG8odGhpcy5wb2RYIC0gYmVhbUJvdFcsIGJvdFkpO1xuICAgIHRoaXMubGFtcEJlYW0uY2xvc2VQYXRoKCk7XG4gICAgdGhpcy5sYW1wQmVhbS5maWxsUGF0aCgpO1xuXG4gICAgLy8gSW5uZXIgYnJpZ2h0IGNvcmUgY29uZVxuICAgIHRoaXMubGFtcEJlYW0uZmlsbFN0eWxlKDB4ZmZmZmZmLCBiZWFtQWxwaGEgKiAwLjQyKTtcbiAgICB0aGlzLmxhbXBCZWFtLmJlZ2luUGF0aCgpO1xuICAgIHRoaXMubGFtcEJlYW0ubW92ZVRvKHRoaXMucG9kWCAtIGJlYW1Ub3BXICogMC41LCB0b3BZKTtcbiAgICB0aGlzLmxhbXBCZWFtLmxpbmVUbyh0aGlzLnBvZFggKyBiZWFtVG9wVyAqIDAuNSwgdG9wWSk7XG4gICAgdGhpcy5sYW1wQmVhbS5saW5lVG8odGhpcy5wb2RYICsgYmVhbUJvdFcgKiAwLjQ1LCBib3RZKTtcbiAgICB0aGlzLmxhbXBCZWFtLmxpbmVUbyh0aGlzLnBvZFggLSBiZWFtQm90VyAqIDAuNDUsIGJvdFkpO1xuICAgIHRoaXMubGFtcEJlYW0uY2xvc2VQYXRoKCk7XG4gICAgdGhpcy5sYW1wQmVhbS5maWxsUGF0aCgpO1xuXG4gICAgLy8gRW1pdHRlciBiYXIgZ2xvdyBhdCB0b3Agb2YgcG9kXG4gICAgdGhpcy5sYW1wQmVhbS5maWxsU3R5bGUoY29sb3IsIHRoaXMuaXNUZXN0aW5nID8gMC45MiA6IDAuNDUpO1xuICAgIHRoaXMubGFtcEJlYW0uZmlsbFJvdW5kZWRSZWN0KFxuICAgICAgdGhpcy5wb2RYIC0gYmVhbVRvcFcgKiAwLjk1LFxuICAgICAgdG9wWSAtIDYgKiB0aGlzLnBvZFNjYWxlLFxuICAgICAgYmVhbVRvcFcgKiAxLjksXG4gICAgICAxMiAqIHRoaXMucG9kU2NhbGUsXG4gICAgICA2ICogdGhpcy5wb2RTY2FsZVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdHbGFzc1NoZWVuKCk6IHZvaWQge1xuICAgIHRoaXMuZ2xhc3NPdmVybGF5LmNsZWFyKCk7XG4gICAgY29uc3QgZG9tZVcgPSAxMDQgKiB0aGlzLnBvZFNjYWxlO1xuICAgIGNvbnN0IGRvbWVUb3AgPSB0aGlzLnBvZFkgLSAxOTAgKiB0aGlzLnBvZFNjYWxlO1xuICAgIGNvbnN0IGRvbWVIID0gMjYwICogdGhpcy5wb2RTY2FsZTtcbiAgICB0aGlzLmdsYXNzT3ZlcmxheS5saW5lU3R5bGUoMyAqIHRoaXMucG9kU2NhbGUsIDB4ZDhmOGZmLCAwLjIyKTtcbiAgICB0aGlzLmdsYXNzT3ZlcmxheS5iZWdpblBhdGgoKTtcbiAgICB0aGlzLmdsYXNzT3ZlcmxheS5tb3ZlVG8odGhpcy5wb2RYIC0gZG9tZVcgKiAwLjcyLCBkb21lVG9wICsgMjYgKiB0aGlzLnBvZFNjYWxlKTtcbiAgICB0aGlzLmdsYXNzT3ZlcmxheS5saW5lVG8odGhpcy5wb2RYIC0gZG9tZVcgKiAwLjcyLCBkb21lVG9wICsgZG9tZUgpO1xuICAgIHRoaXMuZ2xhc3NPdmVybGF5LnN0cm9rZVBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25QaG90b24oKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN1cnJlbnRNaXNzaW9uIHx8IHRoaXMucGhvdG9ucy5sZW5ndGggPiA5MCkgcmV0dXJuO1xuXG4gICAgY29uc3QgZW0gPSB0aGlzLmN1cnJlbnRNaXNzaW9uLmVtaXNzaW9uO1xuICAgIGNvbnN0IHV2V2VpZ2h0ID0gZW0udXYgKiAodGhpcy5mbGFyZVBoYXNlID09PSAnYWN0aXZlJyA/IDQuMiA6IDAuNyk7XG4gICAgY29uc3Qgd2VpZ2h0czogQXJyYXk8eyBiYW5kOiBQaG90b25QYXJ0aWNsZVsnYmFuZCddOyB3OiBudW1iZXIgfT4gPSBbXG4gICAgICB7IGJhbmQ6ICd1dicsIHc6IHV2V2VpZ2h0IH0sXG4gICAgICB7IGJhbmQ6ICdibHVlJywgdzogZW0uYmx1ZSB9LFxuICAgICAgeyBiYW5kOiAnZ3JlZW4nLCB3OiBlbS5ncmVlbiB9LFxuICAgICAgeyBiYW5kOiAncmVkJywgdzogZW0ucmVkIH0sXG4gICAgICB7IGJhbmQ6ICdpcicsIHc6IGVtLmlyIH0sXG4gICAgXTtcbiAgICBjb25zdCBzdW0gPSB3ZWlnaHRzLnJlZHVjZSgoYWNjLCBpdGVtKSA9PiBhY2MgKyBpdGVtLncsIDApO1xuICAgIGxldCByID0gTWF0aC5yYW5kb20oKSAqIHN1bTtcbiAgICBsZXQgYmFuZDogUGhvdG9uUGFydGljbGVbJ2JhbmQnXSA9ICdncmVlbic7XG4gICAgZm9yIChjb25zdCBpdGVtIG9mIHdlaWdodHMpIHtcbiAgICAgIHIgLT0gaXRlbS53O1xuICAgICAgaWYgKHIgPD0gMCkge1xuICAgICAgICBiYW5kID0gaXRlbS5iYW5kO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBzcHJlYWQgPSA4NSAqIHRoaXMucG9kU2NhbGU7XG4gICAgdGhpcy5waG90b25zLnB1c2goe1xuICAgICAgeDogdGhpcy5wb2RYICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogc3ByZWFkICogMS41LFxuICAgICAgeTogdGhpcy5sYW1wWSArIDggKiB0aGlzLnBvZFNjYWxlLFxuICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE4LFxuICAgICAgdnk6IChiYW5kID09PSAndXYnICYmIHRoaXMuZmxhcmVQaGFzZSA9PT0gJ2FjdGl2ZScgPyAyOTAgOiAxODUpICogTWF0aC5tYXgoMC42NSwgdGhpcy5wb2RTY2FsZSksXG4gICAgICBiYW5kLFxuICAgICAgY29sb3I6IEJBTkRfQ09MT1JTW2JhbmRdLFxuICAgICAgcmFkaXVzOiAoYmFuZCA9PT0gJ3V2JyAmJiB0aGlzLmZsYXJlUGhhc2UgPT09ICdhY3RpdmUnID8gNS4yIDogMy42KSAqIE1hdGgubWF4KDAuNzUsIHRoaXMucG9kU2NhbGUpLFxuICAgICAgc3RhdGU6ICdmYWxsaW5nJyxcbiAgICAgIGxpZmU6IDAsXG4gICAgICBtYXhMaWZlOiAxLjgsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBob3RvbnMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGxlYWZIaXRZID0gdGhpcy5wbGFudEJhc2VZIC0gNzUgKiB0aGlzLnBvZFNjYWxlO1xuICAgIGNvbnN0IHNoaWVsZEhpdFkgPSB0aGlzLnBsYW50QmFzZVkgLSAxNDUgKiB0aGlzLnBvZFNjYWxlO1xuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGhvdG9ucy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGhvdG9uc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuXG4gICAgICBpZiAocC5zdGF0ZSA9PT0gJ2ZhbGxpbmcnKSB7XG4gICAgICAgIC8vIFVWIHNoaWVsZCBpbnRlcmNlcHRpb24gbmVhciBkb21lIHRvcFxuICAgICAgICBpZiAocC5iYW5kID09PSAndXYnICYmIHAueSA+PSBzaGllbGRIaXRZKSB7XG4gICAgICAgICAgY29uc3QgYmxvY2tDaGFuY2UgPSB0aGlzLnNoaWVsZEJvb3N0QWN0aXZlID8gMC45NiA6IHRoaXMuY3VycmVudEN1cnZlLnV2U2hpZWxkIC8gMTAwO1xuICAgICAgICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgYmxvY2tDaGFuY2UpIHtcbiAgICAgICAgICAgIHAuc3RhdGUgPSAnZGVmbGVjdGVkJztcbiAgICAgICAgICAgIHAudnggPSAocC54IDwgdGhpcy5wb2RYID8gLTEgOiAxKSAqICg5NSArIE1hdGgucmFuZG9tKCkgKiA4MCk7XG4gICAgICAgICAgICBwLnZ5ID0gLTcwIC0gTWF0aC5yYW5kb20oKSAqIDYwO1xuICAgICAgICAgICAgcC5jb2xvciA9IDB4NjdlOGY5O1xuICAgICAgICAgICAgcC5saWZlID0gMDtcbiAgICAgICAgICAgIHAubWF4TGlmZSA9IDAuNDI7XG4gICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBQbGFudCBsZWFmIGhpdFxuICAgICAgICBpZiAocC55ID49IGxlYWZIaXRZKSB7XG4gICAgICAgICAgaWYgKHAuYmFuZCA9PT0gJ3V2Jykge1xuICAgICAgICAgICAgLy8gVW5zaGllbGRlZCBVViBoaXRcbiAgICAgICAgICAgIHAuc3RhdGUgPSAnYWJzb3JiZWQnO1xuICAgICAgICAgICAgcC52eCA9IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDkwO1xuICAgICAgICAgICAgcC52eSA9IC00MDtcbiAgICAgICAgICAgIHAuY29sb3IgPSAweGZmNGQ2ZDtcbiAgICAgICAgICAgIHAubGlmZSA9IDA7XG4gICAgICAgICAgICBwLm1heExpZmUgPSAwLjM1O1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBjb25zdCBhYnNvcmJQcm9iID0gdGhpcy5jdXJyZW50Q3VydmVbcC5iYW5kXSAvIDEwMDtcbiAgICAgICAgICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgYWJzb3JiUHJvYikge1xuICAgICAgICAgICAgICAvLyBBYnNvcmJlZCEgVHVybiBpbnRvIHJpc2luZyBnb2xkZW4tZW1lcmFsZCBBVFAgYmlvLWVuZXJneSBvcmJcbiAgICAgICAgICAgICAgcC5zdGF0ZSA9ICdhYnNvcmJlZCc7XG4gICAgICAgICAgICAgIHAudnggPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyODtcbiAgICAgICAgICAgICAgcC52eSA9IC01MiAtIE1hdGgucmFuZG9tKCkgKiAzNTtcbiAgICAgICAgICAgICAgcC5jb2xvciA9IDB4N2VmY2IyO1xuICAgICAgICAgICAgICBwLmxpZmUgPSAwO1xuICAgICAgICAgICAgICBwLm1heExpZmUgPSAwLjY1O1xuICAgICAgICAgICAgICBpZiAodGhpcy5pc1Rlc3RpbmcgJiYgTWF0aC5yYW5kb20oKSA8IDAuMTYpIHtcbiAgICAgICAgICAgICAgICB0aGlzLm9uUGhvdG9uQWJzb3JiZWRDYj8uKCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIC8vIFJlZmxlY3RlZCEgQm91bmNlcyBvZmYgdGhlIGxlYXZlcyBpbiBpdHMgb3duIHdhdmVsZW5ndGggY29sb3JcbiAgICAgICAgICAgICAgcC5zdGF0ZSA9ICdyZWZsZWN0ZWQnO1xuICAgICAgICAgICAgICBwLnZ4ID0gKHAueCA8IHRoaXMucG9kWCA/IC0xIDogMSkgKiAoNzUgKyBNYXRoLnJhbmRvbSgpICogNzUpO1xuICAgICAgICAgICAgICBwLnZ5ID0gLTU1IC0gTWF0aC5yYW5kb20oKSAqIDY1O1xuICAgICAgICAgICAgICBwLmxpZmUgPSAwO1xuICAgICAgICAgICAgICBwLm1heExpZmUgPSAwLjU1O1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSB8fCBwLnkgPiB0aGlzLnBsYW50QmFzZVkgKyA0MCkge1xuICAgICAgICB0aGlzLnBob3RvbnMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BhcnRpY2xlcygpOiB2b2lkIHtcbiAgICB0aGlzLmZ4R3JhcGhpY3MuY2xlYXIoKTtcblxuICAgIC8vIEFtYmllbnQgbGFiIGR1c3QgbW90ZXNcbiAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy5kdXN0KSB7XG4gICAgICB0aGlzLmZ4R3JhcGhpY3MuZmlsbFN0eWxlKDB4OWJlN2ZmLCBkLmFscGhhKTtcbiAgICAgIHRoaXMuZnhHcmFwaGljcy5maWxsQ2lyY2xlKGQueCwgZC55LCBkLnIpO1xuICAgIH1cblxuICAgIC8vIFBob3RvbnNcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5waG90b25zKSB7XG4gICAgICBjb25zdCBmYWRlID0gMSAtIHAubGlmZSAvIHAubWF4TGlmZTtcbiAgICAgIGNvbnN0IGFscGhhID0gcC5zdGF0ZSA9PT0gJ2ZhbGxpbmcnID8gMC45IDogTWF0aC5tYXgoMCwgZmFkZSk7XG4gICAgICB0aGlzLmZ4R3JhcGhpY3MuZmlsbFN0eWxlKHAuY29sb3IsIGFscGhhICogMC4zMik7XG4gICAgICB0aGlzLmZ4R3JhcGhpY3MuZmlsbENpcmNsZShwLngsIHAueSwgcC5yYWRpdXMgKiAyLjEpO1xuICAgICAgdGhpcy5meEdyYXBoaWNzLmZpbGxTdHlsZShwLmNvbG9yLCBhbHBoYSk7XG4gICAgICB0aGlzLmZ4R3JhcGhpY3MuZmlsbENpcmNsZShwLngsIHAueSwgcC5yYWRpdXMpO1xuICAgICAgaWYgKHAuc3RhdGUgPT09ICdmYWxsaW5nJykge1xuICAgICAgICB0aGlzLmZ4R3JhcGhpY3MubGluZVN0eWxlKDIsIHAuY29sb3IsIGFscGhhICogMC41NSk7XG4gICAgICAgIHRoaXMuZnhHcmFwaGljcy5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5meEdyYXBoaWNzLm1vdmVUbyhwLngsIHAueSk7XG4gICAgICAgIHRoaXMuZnhHcmFwaGljcy5saW5lVG8ocC54IC0gcC52eCAqIDAuMDQsIHAueSAtIHAudnkgKiAwLjA0NSk7XG4gICAgICAgIHRoaXMuZnhHcmFwaGljcy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U2hpZWxkRG9tZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNoaWVsZEdyYXBoaWNzLmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuc2hpZWxkU3RyZW5ndGggPCAwLjI1ICYmICF0aGlzLnNoaWVsZEJvb3N0QWN0aXZlKSByZXR1cm47XG5cbiAgICBjb25zdCBwdWxzZSA9IDAuODUgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAodGhpcy5zaGllbGRCb29zdEFjdGl2ZSA/IDEwIDogMykpICogMC4xNTtcbiAgICBjb25zdCBhbHBoYSA9IHRoaXMuc2hpZWxkQm9vc3RBY3RpdmVcbiAgICAgID8gMC42MiAqIHB1bHNlXG4gICAgICA6ICgodGhpcy5zaGllbGRTdHJlbmd0aCAtIDAuMikgLyAwLjgpICogMC4yOCAqIHB1bHNlO1xuXG4gICAgY29uc3QgY29sb3IgPSB0aGlzLnNoaWVsZEJvb3N0QWN0aXZlID8gMHg2N2U4ZjkgOiAweGMwODRmYztcbiAgICBjb25zdCByeCA9IDExNCAqIHRoaXMucG9kU2NhbGU7XG4gICAgY29uc3QgcnkgPSAxNzIgKiB0aGlzLnBvZFNjYWxlO1xuICAgIGNvbnN0IGN5ID0gdGhpcy5wb2RZIC0gMjIgKiB0aGlzLnBvZFNjYWxlO1xuXG4gICAgdGhpcy5zaGllbGRHcmFwaGljcy5saW5lU3R5bGUodGhpcy5zaGllbGRCb29zdEFjdGl2ZSA/IDQgOiAyLjUsIGNvbG9yLCBhbHBoYSk7XG4gICAgdGhpcy5zaGllbGRHcmFwaGljcy5zdHJva2VFbGxpcHNlKHRoaXMucG9kWCwgY3ksIHJ4ICogMiwgcnkgKiAyKTtcblxuICAgIGlmICh0aGlzLnNoaWVsZEJvb3N0QWN0aXZlKSB7XG4gICAgICB0aGlzLnNoaWVsZEdyYXBoaWNzLmZpbGxTdHlsZSgweDM4YmRmOCwgMC4xMSAqIHB1bHNlKTtcbiAgICAgIHRoaXMuc2hpZWxkR3JhcGhpY3MuZmlsbEVsbGlwc2UodGhpcy5wb2RYLCBjeSwgcnggKiAyLCByeSAqIDIpO1xuICAgIH1cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIExhYkF1ZGlvIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzIsXG4gICAgICBzZnhWb2x1bWU6IDAuNTUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3N0YXJsaWdodF9waWdtZW50X2xhYl9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDU1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5tZ3IubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vbGFiX2JnbS5tcDMnLFxuICAgICAgc2xpZGVyOiAnYXNzZXRzL2F1ZGlvL3NmeF9zbGlkZXIud2F2JyxcbiAgICAgIHBob3RvbjogJ2Fzc2V0cy9hdWRpby9zZnhfcGhvdG9uLndhdicsXG4gICAgICB0ZXN0X3N0YXJ0OiAnYXNzZXRzL2F1ZGlvL3NmeF90ZXN0X3N0YXJ0LndhdicsXG4gICAgICBmbGFyZV93YXJuOiAnYXNzZXRzL2F1ZGlvL3NmeF9mbGFyZV93YXJuLndhdicsXG4gICAgICBzaGllbGQ6ICdhc3NldHMvYXVkaW8vc2Z4X3NoaWVsZC53YXYnLFxuICAgICAgc2NvcmNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9zY29yY2gud2F2JyxcbiAgICAgIHN1Y2Nlc3M6ICdhc3NldHMvYXVkaW8vc2Z4X3N1Y2Nlc3Mud2F2JyxcbiAgICAgIGZhaWw6ICdhc3NldHMvYXVkaW8vc2Z4X2ZhaWwud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tZ3IucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzIsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXkoa2V5OiAnc2xpZGVyJyB8ICdwaG90b24nIHwgJ3Rlc3Rfc3RhcnQnIHwgJ2ZsYXJlX3dhcm4nIHwgJ3NoaWVsZCcgfCAnc2NvcmNoJyB8ICdzdWNjZXNzJyB8ICdmYWlsJywgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyByYXRlPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXI7IG1pbkdhcE1zPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KGtleSwgb3B0cyk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTYXZlRGF0YSwgU3RhcklkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdzdGFybGlnaHRfcGlnbWVudF9sYWJfdjEnO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICB1bmxvY2tlZEluZGV4OiAwLFxuICBiZXN0U3RhcnM6IHsgRzogMCwgSzogMCwgTTogMCwgRjogMCB9LFxuICBiZXN0U2NvcmVzOiB7IEc6IDAsIEs6IDAsIE06IDAsIEY6IDAgfSxcbiAgc2VlbkNvbmNlcHRzOiBbXSxcbiAgdHV0b3JpYWxEb25lOiBmYWxzZSxcbn07XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkTGFiU2F2ZSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPiB8IG51bGw+KFNBVkVfS0VZLCBudWxsKTtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIH1cbiAgY29uc3Qgc3RhcnMgPSByYXcuYmVzdFN0YXJzICYmIHR5cGVvZiByYXcuYmVzdFN0YXJzID09PSAnb2JqZWN0JyA/IHJhdy5iZXN0U3RhcnMgOiB7fTtcbiAgY29uc3Qgc2NvcmVzID0gcmF3LmJlc3RTY29yZXMgJiYgdHlwZW9mIHJhdy5iZXN0U2NvcmVzID09PSAnb2JqZWN0JyA/IHJhdy5iZXN0U2NvcmVzIDoge307XG5cbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdy5oaWdoU2NvcmUpID8gTWF0aC5tYXgoMCwgcmF3LmhpZ2hTY29yZSBhcyBudW1iZXIpIDogMCxcbiAgICB1bmxvY2tlZEluZGV4OiBOdW1iZXIuaXNGaW5pdGUocmF3LnVubG9ja2VkSW5kZXgpXG4gICAgICA/IE1hdGgubWluKDMsIE1hdGgubWF4KDAsIHJhdy51bmxvY2tlZEluZGV4IGFzIG51bWJlcikpXG4gICAgICA6IDAsXG4gICAgYmVzdFN0YXJzOiB7XG4gICAgICBHOiBOdW1iZXIuaXNGaW5pdGUoKHN0YXJzIGFzIFJlY29yZDxTdGFySWQsIG51bWJlcj4pLkcpID8gKHN0YXJzIGFzIFJlY29yZDxTdGFySWQsIG51bWJlcj4pLkcgOiAwLFxuICAgICAgSzogTnVtYmVyLmlzRmluaXRlKChzdGFycyBhcyBSZWNvcmQ8U3RhcklkLCBudW1iZXI+KS5LKSA/IChzdGFycyBhcyBSZWNvcmQ8U3RhcklkLCBudW1iZXI+KS5LIDogMCxcbiAgICAgIE06IE51bWJlci5pc0Zpbml0ZSgoc3RhcnMgYXMgUmVjb3JkPFN0YXJJZCwgbnVtYmVyPikuTSkgPyAoc3RhcnMgYXMgUmVjb3JkPFN0YXJJZCwgbnVtYmVyPikuTSA6IDAsXG4gICAgICBGOiBOdW1iZXIuaXNGaW5pdGUoKHN0YXJzIGFzIFJlY29yZDxTdGFySWQsIG51bWJlcj4pLkYpID8gKHN0YXJzIGFzIFJlY29yZDxTdGFySWQsIG51bWJlcj4pLkYgOiAwLFxuICAgIH0sXG4gICAgYmVzdFNjb3Jlczoge1xuICAgICAgRzogTnVtYmVyLmlzRmluaXRlKChzY29yZXMgYXMgUmVjb3JkPFN0YXJJZCwgbnVtYmVyPikuRykgPyAoc2NvcmVzIGFzIFJlY29yZDxTdGFySWQsIG51bWJlcj4pLkcgOiAwLFxuICAgICAgSzogTnVtYmVyLmlzRmluaXRlKChzY29yZXMgYXMgUmVjb3JkPFN0YXJJZCwgbnVtYmVyPikuSykgPyAoc2NvcmVzIGFzIFJlY29yZDxTdGFySWQsIG51bWJlcj4pLksgOiAwLFxuICAgICAgTTogTnVtYmVyLmlzRmluaXRlKChzY29yZXMgYXMgUmVjb3JkPFN0YXJJZCwgbnVtYmVyPikuTSkgPyAoc2NvcmVzIGFzIFJlY29yZDxTdGFySWQsIG51bWJlcj4pLk0gOiAwLFxuICAgICAgRjogTnVtYmVyLmlzRmluaXRlKChzY29yZXMgYXMgUmVjb3JkPFN0YXJJZCwgbnVtYmVyPikuRikgPyAoc2NvcmVzIGFzIFJlY29yZDxTdGFySWQsIG51bWJlcj4pLkYgOiAwLFxuICAgIH0sXG4gICAgc2VlbkNvbmNlcHRzOiBBcnJheS5pc0FycmF5KHJhdy5zZWVuQ29uY2VwdHMpID8gcmF3LnNlZW5Db25jZXB0cy5maWx0ZXIoKGMpID0+IHR5cGVvZiBjID09PSAnc3RyaW5nJykgOiBbXSxcbiAgICB0dXRvcmlhbERvbmU6IEJvb2xlYW4ocmF3LnR1dG9yaWFsRG9uZSksXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzYXZlTGFiU3RhdGUoZGF0YTogU2F2ZURhdGEpOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIGRhdGEpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc2V0dXBMYWJBdXRvU2F2ZShnZXRTbmFwc2hvdDogKCkgPT4gU2F2ZURhdGEpOiAoKSA9PiB2b2lkIHtcbiAgcmV0dXJuIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gZ2V0U25hcHNob3QoKSwgeyBrZXk6IFNBVkVfS0VZLCBpbnRlcnZhbE1zOiAxMjAwMCB9KTtcbn1cbiIsICJpbXBvcnQgeyBNaXNzaW9uQ29uZmlnLCBQaWdtZW50Q3VydmUgfSBmcm9tICcuLi90eXBlcyc7XG5cbnR5cGUgQmFuZEtleSA9IGtleW9mIFBpZ21lbnRDdXJ2ZTtcblxuaW50ZXJmYWNlIEhhbmRsZVNwZWMge1xuICBrZXk6IEJhbmRLZXk7XG4gIGxhYmVsOiBzdHJpbmc7XG4gIG5tOiBzdHJpbmc7XG4gIGNvbG9yOiBzdHJpbmc7XG4gIHhGcmFjOiBudW1iZXI7XG59XG5cbmNvbnN0IEhBTkRMRVM6IEhhbmRsZVNwZWNbXSA9IFtcbiAgeyBrZXk6ICd1dlNoaWVsZCcsIGxhYmVsOiAnVVYnLCBubTogJzMyMG5tJywgY29sb3I6ICcjYzA4NGZjJywgeEZyYWM6IDAuMTAgfSxcbiAgeyBrZXk6ICdibHVlJywgbGFiZWw6ICdCbHVlJywgbm06ICc0NTBubScsIGNvbG9yOiAnIzM4YmRmOCcsIHhGcmFjOiAwLjMwIH0sXG4gIHsga2V5OiAnZ3JlZW4nLCBsYWJlbDogJ0dyZWVuJywgbm06ICc1NDBubScsIGNvbG9yOiAnIzRhZGU4MCcsIHhGcmFjOiAwLjUwIH0sXG4gIHsga2V5OiAncmVkJywgbGFiZWw6ICdSZWQnLCBubTogJzY2MG5tJywgY29sb3I6ICcjZmI3MTg1JywgeEZyYWM6IDAuNzAgfSxcbiAgeyBrZXk6ICdpcicsIGxhYmVsOiAnSVInLCBubTogJzg1MG5tJywgY29sb3I6ICcjZjQ3MmI2JywgeEZyYWM6IDAuOTAgfSxcbl07XG5cbmV4cG9ydCBjbGFzcyBTcGVjdHJ1bUNhbnZhcyB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBkcmFnZ2luZ0tleTogQmFuZEtleSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG9uQ3VydmVDaGFuZ2U6IChrZXk6IEJhbmRLZXksIHZhbHVlOiBudW1iZXIpID0+IHZvaWQ7XG5cbiAgcHJpdmF0ZSBwYWRMZWZ0ID0gMjg7XG4gIHByaXZhdGUgcGFkUmlnaHQgPSAxNDtcbiAgcHJpdmF0ZSBwYWRUb3AgPSAyMjtcbiAgcHJpdmF0ZSBwYWRCb3R0b20gPSAyNjtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50LCBvbkN1cnZlQ2hhbmdlOiAoa2V5OiBCYW5kS2V5LCB2YWx1ZTogbnVtYmVyKSA9PiB2b2lkKSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignMkQgY29udGV4dCB1bmF2YWlsYWJsZSBmb3Igc3BlY3RydW0gY2FudmFzJyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gICAgdGhpcy5vbkN1cnZlQ2hhbmdlID0gb25DdXJ2ZUNoYW5nZTtcblxuICAgIHRoaXMuYmluZFBvaW50ZXJFdmVudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFBvaW50ZXJFdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3QgZ2V0UG9zID0gKGU6IFBvaW50ZXJFdmVudCkgPT4ge1xuICAgICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgeDogZS5jbGllbnRYIC0gcmVjdC5sZWZ0LFxuICAgICAgICB5OiBlLmNsaWVudFkgLSByZWN0LnRvcCxcbiAgICAgICAgdzogcmVjdC53aWR0aCxcbiAgICAgICAgaDogcmVjdC5oZWlnaHQsXG4gICAgICB9O1xuICAgIH07XG5cbiAgICBjb25zdCBhcHBseVkgPSAoa2V5OiBCYW5kS2V5LCB5OiBudW1iZXIsIGg6IG51bWJlcikgPT4ge1xuICAgICAgY29uc3QgcGxvdEggPSBNYXRoLm1heCgyMCwgaCAtIHRoaXMucGFkVG9wIC0gdGhpcy5wYWRCb3R0b20pO1xuICAgICAgY29uc3Qgbm9ybSA9IDEgLSAoeSAtIHRoaXMucGFkVG9wKSAvIHBsb3RIO1xuICAgICAgY29uc3QgdmFsID0gTWF0aC5yb3VuZChNYXRoLm1pbigxMDAsIE1hdGgubWF4KDAsIG5vcm0gKiAxMDApKSk7XG4gICAgICB0aGlzLm9uQ3VydmVDaGFuZ2Uoa2V5LCB2YWwpO1xuICAgIH07XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICBjb25zdCB7IHgsIHksIHcsIGggfSA9IGdldFBvcyhlKTtcbiAgICAgIGNvbnN0IHBsb3RXID0gdyAtIHRoaXMucGFkTGVmdCAtIHRoaXMucGFkUmlnaHQ7XG4gICAgICBsZXQgYmVzdEtleTogQmFuZEtleSA9ICdibHVlJztcbiAgICAgIGxldCBiZXN0RGlzdCA9IEluZmluaXR5O1xuICAgICAgZm9yIChjb25zdCBoU3BlYyBvZiBIQU5ETEVTKSB7XG4gICAgICAgIGNvbnN0IGh4ID0gdGhpcy5wYWRMZWZ0ICsgaFNwZWMueEZyYWMgKiBwbG90VztcbiAgICAgICAgY29uc3QgZCA9IE1hdGguYWJzKHggLSBoeCk7XG4gICAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgICAgYmVzdEtleSA9IGhTcGVjLmtleTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5kcmFnZ2luZ0tleSA9IGJlc3RLZXk7XG4gICAgICB0aGlzLmNhbnZhcy5zZXRQb2ludGVyQ2FwdHVyZShlLnBvaW50ZXJJZCk7XG4gICAgICBhcHBseVkoYmVzdEtleSwgeSwgaCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuZHJhZ2dpbmdLZXkpIHJldHVybjtcbiAgICAgIGNvbnN0IHsgeSwgaCB9ID0gZ2V0UG9zKGUpO1xuICAgICAgYXBwbHlZKHRoaXMuZHJhZ2dpbmdLZXksIHksIGgpO1xuICAgIH0pO1xuXG4gICAgY29uc3QgZW5kRHJhZyA9IChlOiBQb2ludGVyRXZlbnQpID0+IHtcbiAgICAgIGlmICghdGhpcy5kcmFnZ2luZ0tleSkgcmV0dXJuO1xuICAgICAgdGhpcy5kcmFnZ2luZ0tleSA9IG51bGw7XG4gICAgICBpZiAodGhpcy5jYW52YXMuaGFzUG9pbnRlckNhcHR1cmUoZS5wb2ludGVySWQpKSB7XG4gICAgICAgIHRoaXMuY2FudmFzLnJlbGVhc2VQb2ludGVyQ2FwdHVyZShlLnBvaW50ZXJJZCk7XG4gICAgICB9XG4gICAgfTtcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBlbmREcmFnKTtcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgZW5kRHJhZyk7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKFxuICAgIG1pc3Npb246IE1pc3Npb25Db25maWcsXG4gICAgY3VydmU6IFBpZ21lbnRDdXJ2ZSxcbiAgICBmbGFyZVBoYXNlOiAnbm9uZScgfCAnd2FybmluZycgfCAnYWN0aXZlJyxcbiAgICBzaGllbGRCb29zdEFjdGl2ZTogYm9vbGVhbixcbiAgICBwdWxzZVBoYXNlOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGlmIChyZWN0LndpZHRoIDwgMTAgfHwgcmVjdC5oZWlnaHQgPCAxMCkgcmV0dXJuO1xuXG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgY29uc3QgdGFyZ2V0VyA9IE1hdGgucm91bmQocmVjdC53aWR0aCAqIGRwcik7XG4gICAgY29uc3QgdGFyZ2V0SCA9IE1hdGgucm91bmQocmVjdC5oZWlnaHQgKiBkcHIpO1xuICAgIGlmICh0aGlzLmNhbnZhcy53aWR0aCAhPT0gdGFyZ2V0VyB8fCB0aGlzLmNhbnZhcy5oZWlnaHQgIT09IHRhcmdldEgpIHtcbiAgICAgIHRoaXMuY2FudmFzLndpZHRoID0gdGFyZ2V0VztcbiAgICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IHRhcmdldEg7XG4gICAgfVxuXG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUoZHByLCBkcHIpO1xuXG4gICAgY29uc3QgdyA9IHJlY3Qud2lkdGg7XG4gICAgY29uc3QgaCA9IHJlY3QuaGVpZ2h0O1xuICAgIGNvbnN0IHBsb3RXID0gdyAtIHRoaXMucGFkTGVmdCAtIHRoaXMucGFkUmlnaHQ7XG4gICAgY29uc3QgcGxvdEggPSBoIC0gdGhpcy5wYWRUb3AgLSB0aGlzLnBhZEJvdHRvbTtcbiAgICBjb25zdCBiYXNlWSA9IHRoaXMucGFkVG9wICsgcGxvdEg7XG5cbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gMS4gU3VidGxlIHNwZWN0cmFsIHdhdmVsZW5ndGggYmFja2dyb3VuZCBiYW5kc1xuICAgIGNvbnN0IGJnR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCh0aGlzLnBhZExlZnQsIDAsIHRoaXMucGFkTGVmdCArIHBsb3RXLCAwKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDAuMCwgJ3JnYmEoMTM5LCA5MiwgMjQ2LCAwLjE2KScpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMC4yNiwgJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjE0KScpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMC41MCwgJ3JnYmEoNzQsIDIyMiwgMTI4LCAwLjE0KScpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMC43MiwgJ3JnYmEoMjUxLCAxMTMsIDEzMywgMC4xNSknKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDEuMCwgJ3JnYmEoMTkwLCAyNCwgOTMsIDAuMTgpJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJnR3JhZDtcbiAgICBjdHguZmlsbFJlY3QodGhpcy5wYWRMZWZ0LCB0aGlzLnBhZFRvcCwgcGxvdFcsIHBsb3RIKTtcblxuICAgIC8vIDIuIEdyaWQgbGluZXNcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNDgsIDE5NywgMjM1LCAwLjE0KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gNDsgaSsrKSB7XG4gICAgICBjb25zdCBneSA9IHRoaXMucGFkVG9wICsgKHBsb3RIICogaSkgLyA0O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh0aGlzLnBhZExlZnQsIGd5KTtcbiAgICAgIGN0eC5saW5lVG8odGhpcy5wYWRMZWZ0ICsgcGxvdFcsIGd5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyAzLiBTdGFyIEJsYWNrYm9keSBFbWlzc2lvbiBDdXJ2ZSBwb2ludHNcbiAgICBjb25zdCB1dlZhbCA9IE1hdGgubWluKFxuICAgICAgMTAwLFxuICAgICAgbWlzc2lvbi5lbWlzc2lvbi51diAqIChmbGFyZVBoYXNlID09PSAnYWN0aXZlJyA/IDIuNCA6IGZsYXJlUGhhc2UgPT09ICd3YXJuaW5nJyA/IDEuNTUgOiAxLjApXG4gICAgKTtcbiAgICBjb25zdCBzdGFyVmFscyA9IFtcbiAgICAgIHV2VmFsLFxuICAgICAgbWlzc2lvbi5lbWlzc2lvbi5ibHVlLFxuICAgICAgbWlzc2lvbi5lbWlzc2lvbi5ncmVlbixcbiAgICAgIG1pc3Npb24uZW1pc3Npb24ucmVkLFxuICAgICAgbWlzc2lvbi5lbWlzc2lvbi5pcixcbiAgICBdO1xuICAgIGNvbnN0IHN0YXJQdHMgPSBIQU5ETEVTLm1hcCgoaFNwZWMsIGkpID0+ICh7XG4gICAgICB4OiB0aGlzLnBhZExlZnQgKyBoU3BlYy54RnJhYyAqIHBsb3RXLFxuICAgICAgeTogYmFzZVkgLSAoc3RhclZhbHNbaV0gLyAxMDApICogcGxvdEgsXG4gICAgfSkpO1xuXG4gICAgLy8gRHJhdyBTdGFyIEVtaXNzaW9uIGZpbGxlZCBhcmVhXG4gICAgY29uc3Qgc3RhckdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQodGhpcy5wYWRMZWZ0LCAwLCB0aGlzLnBhZExlZnQgKyBwbG90VywgMCk7XG4gICAgc3RhckdyYWQuYWRkQ29sb3JTdG9wKDAuMCwgZmxhcmVQaGFzZSA9PT0gJ2FjdGl2ZScgPyAncmdiYSgyMTYsIDcwLCAyNTUsIDAuNjUpJyA6ICdyZ2JhKDE2OCwgODUsIDI0NywgMC40MiknKTtcbiAgICBzdGFyR3JhZC5hZGRDb2xvclN0b3AoMC4yOCwgJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjQ1KScpO1xuICAgIHN0YXJHcmFkLmFkZENvbG9yU3RvcCgwLjUwLCAncmdiYSg3NCwgMjIyLCAxMjgsIDAuNDUpJyk7XG4gICAgc3RhckdyYWQuYWRkQ29sb3JTdG9wKDAuNzIsICdyZ2JhKDI1MSwgMTEzLCAxMzMsIDAuNDgpJyk7XG4gICAgc3RhckdyYWQuYWRkQ29sb3JTdG9wKDEuMCwgJ3JnYmEoMjMyLCA2NywgMTQ3LCAwLjQ4KScpO1xuXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8odGhpcy5wYWRMZWZ0LCBiYXNlWSk7XG4gICAgY3R4LmxpbmVUbyhzdGFyUHRzWzBdLngsIHN0YXJQdHNbMF0ueSk7XG4gICAgdGhpcy50cmFjZVNtb290aChjdHgsIHN0YXJQdHMpO1xuICAgIGN0eC5saW5lVG8odGhpcy5wYWRMZWZ0ICsgcGxvdFcsIGJhc2VZKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHN0YXJHcmFkO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBTdGFyIEVtaXNzaW9uIHN0cm9rZVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHN0YXJQdHNbMF0ueCwgc3RhclB0c1swXS55KTtcbiAgICB0aGlzLnRyYWNlU21vb3RoKGN0eCwgc3RhclB0cyk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gbWlzc2lvbi5zdGFyQ29sb3JIZXg7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuMjtcbiAgICBjdHguc2V0TGluZURhc2goWzUsIDRdKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIC8vIDQuIFBsYW50IEFic29ycHRpb24gQ3VydmUgKEJsdWUgLT4gR3JlZW4gLT4gUmVkIC0+IElSKSArIEVuZXJneSBPdmVybGFwIEhpZ2hsaWdodFxuICAgIGNvbnN0IHBsYW50UHRzID0gSEFORExFUy5zbGljZSgxKS5tYXAoKGhTcGVjKSA9PiAoe1xuICAgICAgeDogdGhpcy5wYWRMZWZ0ICsgaFNwZWMueEZyYWMgKiBwbG90VyxcbiAgICAgIHk6IGJhc2VZIC0gKGN1cnZlW2hTcGVjLmtleV0gLyAxMDApICogcGxvdEgsXG4gICAgfSkpO1xuXG4gICAgLy8gT3ZlcmxhcCBmaWxsIGZvciB2aXNpYmxlICsgSVIgZW5lcmd5IGNhcHR1cmVcbiAgICBjb25zdCBvdmVybGFwUHRzID0gSEFORExFUy5zbGljZSgxKS5tYXAoKGhTcGVjLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHNWYWwgPSBzdGFyVmFsc1tpZHggKyAxXTtcbiAgICAgIGNvbnN0IHBWYWwgPSBjdXJ2ZVtoU3BlYy5rZXldO1xuICAgICAgY29uc3QgY2FwID0gTWF0aC5taW4oc1ZhbCwgcFZhbCk7XG4gICAgICByZXR1cm4ge1xuICAgICAgICB4OiB0aGlzLnBhZExlZnQgKyBoU3BlYy54RnJhYyAqIHBsb3RXLFxuICAgICAgICB5OiBiYXNlWSAtIChjYXAgLyAxMDApICogcGxvdEgsXG4gICAgICB9O1xuICAgIH0pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKG92ZXJsYXBQdHNbMF0ueCwgYmFzZVkpO1xuICAgIGN0eC5saW5lVG8ob3ZlcmxhcFB0c1swXS54LCBvdmVybGFwUHRzWzBdLnkpO1xuICAgIHRoaXMudHJhY2VTbW9vdGgoY3R4LCBvdmVybGFwUHRzKTtcbiAgICBjdHgubGluZVRvKG92ZXJsYXBQdHNbb3ZlcmxhcFB0cy5sZW5ndGggLSAxXS54LCBiYXNlWSk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg2MiwgMjQwLCAyMjAsIDAuMjIpJztcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gUGxhbnQgUGlnbWVudCBDdXJ2ZSBMaW5lXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ocGxhbnRQdHNbMF0ueCwgcGxhbnRQdHNbMF0ueSk7XG4gICAgdGhpcy50cmFjZVNtb290aChjdHgsIHBsYW50UHRzKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzNlZjBkYyc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gNS4gVVYgU2hpZWxkIEJhciBJbmRpY2F0b3Igb24gdGhlIFVWIGNvbHVtblxuICAgIGNvbnN0IHV2WCA9IHRoaXMucGFkTGVmdCArIEhBTkRMRVNbMF0ueEZyYWMgKiBwbG90VztcbiAgICBjb25zdCBlZmZTaGllbGQgPSBzaGllbGRCb29zdEFjdGl2ZSA/IE1hdGgubWF4KDk2LCBjdXJ2ZS51dlNoaWVsZCArIDQ1KSA6IGN1cnZlLnV2U2hpZWxkO1xuICAgIGNvbnN0IHV2WSA9IGJhc2VZIC0gKGVmZlNoaWVsZCAvIDEwMCkgKiBwbG90SDtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBzaGllbGRCb29zdEFjdGl2ZSA/ICcjNjdlOGY5JyA6ICcjYzA4NGZjJztcbiAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh1dlgsIGJhc2VZKTtcbiAgICBjdHgubGluZVRvKHV2WCwgdXZZKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyA2LiBEcmFnZ2FibGUgSGFuZGxlc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgSEFORExFUy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgaFNwZWMgPSBIQU5ETEVTW2ldO1xuICAgICAgY29uc3QgaHggPSB0aGlzLnBhZExlZnQgKyBoU3BlYy54RnJhYyAqIHBsb3RXO1xuICAgICAgY29uc3QgdmFsID0gaFNwZWMua2V5ID09PSAndXZTaGllbGQnICYmIHNoaWVsZEJvb3N0QWN0aXZlID8gTWF0aC5tYXgoOTYsIGN1cnZlLnV2U2hpZWxkICsgNDUpIDogY3VydmVbaFNwZWMua2V5XTtcbiAgICAgIGNvbnN0IGh5ID0gYmFzZVkgLSAodmFsIC8gMTAwKSAqIHBsb3RIO1xuXG4gICAgICBjb25zdCBpc0RyYWdnaW5nID0gdGhpcy5kcmFnZ2luZ0tleSA9PT0gaFNwZWMua2V5O1xuICAgICAgY29uc3QgcmFkaXVzID0gaXNEcmFnZ2luZyA/IDkgOiA3O1xuXG4gICAgICAvLyBPdXRlciBnbG93XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGh4LCBoeSwgcmFkaXVzICsgNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGhTcGVjLmNvbG9yICsgKGlzRHJhZ2dpbmcgPyAnNjYnIDogJzMzJyk7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBDb3JlIGRvdFxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhoeCwgaHksIHJhZGl1cywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMDcxMzI0JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi42O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaFNwZWMuY29sb3I7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIEJvdHRvbSBiYW5kIGxhYmVsc1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDExcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgICBjdHguZmlsbFN0eWxlID0gaFNwZWMuY29sb3I7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFRleHQoaFNwZWMubGFiZWwsIGh4LCBoIC0gMTApO1xuICAgIH1cblxuICAgIC8vIDcuIExlZ2VuZCBhdCB0b3AtbGVmdFxuICAgIGN0eC5mb250ID0gJzcwMCAxMHB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LmZpbGxTdHlsZSA9IG1pc3Npb24uc3RhckNvbG9ySGV4O1xuICAgIGN0eC5maWxsVGV4dCgnLS0tIFN0YXJsaWdodCcsIHRoaXMucGFkTGVmdCArIDQsIDE0KTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyMzZWYwZGMnO1xuICAgIGN0eC5maWxsVGV4dCgnXHUyNTAxXHUyNTAxIExlYWYgQWJzb3JwdGlvbicsIHRoaXMucGFkTGVmdCArIDkwLCAxNCk7XG5cbiAgICAvLyBGbGFyZSBwdWxzZSBib3JkZXIgb24gVVYgem9uZVxuICAgIGlmIChmbGFyZVBoYXNlICE9PSAnbm9uZScpIHtcbiAgICAgIGNvbnN0IGEgPSAwLjI1ICsgTWF0aC5hYnMoTWF0aC5zaW4ocHVsc2VQaGFzZSAqIDYpKSAqIDAuNDtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDIzMiwgMTIxLCAyNDksICR7YS50b0ZpeGVkKDIpfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICAgIGN0eC5zdHJva2VSZWN0KHRoaXMucGFkTGVmdCArIDEsIHRoaXMucGFkVG9wICsgMSwgcGxvdFcgKiAwLjIxLCBwbG90SCAtIDIpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIHRyYWNlU21vb3RoKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBwdHM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT4pOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHB0cy5sZW5ndGggLSAxOyBpKyspIHtcbiAgICAgIGNvbnN0IG1pZFggPSAocHRzW2ldLnggKyBwdHNbaSArIDFdLngpIC8gMjtcbiAgICAgIGNvbnN0IG1pZFkgPSAocHRzW2ldLnkgKyBwdHNbaSArIDFdLnkpIC8gMjtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHB0c1tpXS54LCBwdHNbaV0ueSwgbWlkWCwgbWlkWSk7XG4gICAgfVxuICAgIGNvbnN0IGxhc3QgPSBwdHNbcHRzLmxlbmd0aCAtIDFdO1xuICAgIGN0eC5saW5lVG8obGFzdC54LCBsYXN0LnkpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQ09OQ0VQVFMsIE1JU1NJT05TLCBQSUdNRU5UX1BSRVNFVFMgfSBmcm9tICcuLi9kYXRhL3NjaWVuY2UnO1xuaW1wb3J0IHtcbiAgQ29uY2VwdEVudHJ5LFxuICBFdmFsdWF0aW9uUmVzdWx0LFxuICBNaXNzaW9uQ29uZmlnLFxuICBQaWdtZW50Q3VydmUsXG4gIFNhdmVEYXRhLFxuICBTdGFySWQsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IFNwZWN0cnVtQ2FudmFzIH0gZnJvbSAnLi9TcGVjdHJ1bUNhbnZhcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgTGFiVUlDYWxsYmFja3Mge1xuICBvblN0YXJ0R2FtZTogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3RNaXNzaW9uOiAoaWQ6IFN0YXJJZCkgPT4gdm9pZDtcbiAgb25QaWdtZW50Q2hhbmdlOiAoa2V5OiBrZXlvZiBQaWdtZW50Q3VydmUsIHZhbDogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkFwcGx5UHJlc2V0OiAoY3VydmU6IFBpZ21lbnRDdXJ2ZSkgPT4gdm9pZDtcbiAgb25Ub2dnbGVUZXN0OiAoKSA9PiB2b2lkO1xuICBvblNoaWVsZFNoaWZ0OiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IHZvaWQ7XG4gIG9uTW9kYWxDbG9zZWQ6ICgpID0+IHZvaWQ7XG4gIG9uVHV0b3JpYWxEb25lOiAoKSA9PiB2b2lkO1xufVxuXG5jb25zdCBUVVRPUklBTF9TVEVQUyA9IFtcbiAge1xuICAgIHN0ZXA6ICdTVEVQIDEgT0YgNCBcdTIwMjIgUkVBRCBUSEUgU1BFQ1RSVU0nLFxuICAgIHRleHQ6ICdMb29rIGF0IHRoZSBnbG93aW5nIGRhc2hlZCBjdXJ2ZSEgSXQgc2hvd3Mgd2hhdCBjb2xvcnMgb2YgbGlnaHQgb3VyIGhvc3Qgc3RhciBlbWl0c1x1MjAxNGZyb20gVVYgdG8gSW5mcmFyZWQuJyxcbiAgICBuZWVkc0FjdGlvbjogZmFsc2UsXG4gIH0sXG4gIHtcbiAgICBzdGVwOiAnU1RFUCAyIE9GIDQgXHUyMDIyIFRVTkUgTEVBRiBQSUdNRU5UUycsXG4gICAgdGV4dDogJ0RyYWcgYSBwb2ludCBvbiB0aGUgZ3JhcGggb3IgbW92ZSBhbnkgUGlnbWVudCBTbGlkZXIgKG9yIHRhcCBhIFByZXNldCkgdG8gc2hhcGUgd2hhdCBsaWdodCB5b3VyIGFsaWVuIGxlYWYgYWJzb3JicyEnLFxuICAgIG5lZWRzQWN0aW9uOiB0cnVlLFxuICB9LFxuICB7XG4gICAgc3RlcDogJ1NURVAgMyBPRiA0IFx1MjAyMiBSVU4gQSBHUk9XVEggVEVTVCcsXG4gICAgdGV4dDogJ0dyZWF0IHR1bmluZyEgTm93IHByZXNzIFJVTiBHUk9XVEggVEVTVCB0byB0dXJuIG9uIHRoZSBTdGFyIExhbXAgYW5kIHdhdGNoIHBob3RvbnMgZnVlbCB5b3VyIHBsYW50LicsXG4gICAgbmVlZHNBY3Rpb246IHRydWUsXG4gIH0sXG4gIHtcbiAgICBzdGVwOiAnU1RFUCA0IE9GIDQgXHUyMDIyIFdBVENIIEJJT01BU1MgR1JPVycsXG4gICAgdGV4dDogJ0Fic29yYmVkIHBob3RvbnMgc3BhcmsgaW50byBncmVlbiBiaW8tZW5lcmd5IHdoaWxlIHJlZmxlY3RlZCBwaG90b25zIGJvdW5jZSBvZmZcdTIwMTRnaXZpbmcgeW91ciBwbGFudCBpdHMgbGVhZiBjb2xvciEnLFxuICAgIG5lZWRzQWN0aW9uOiBmYWxzZSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjbGFzcyBMYWJVSSB7XG4gIHByaXZhdGUgY2JzOiBMYWJVSUNhbGxiYWNrcztcbiAgcHVibGljIHNwZWN0cnVtQ2FudmFzOiBTcGVjdHJ1bUNhbnZhcztcblxuICAvLyBET00gcmVmc1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIHRvcEJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b3AtYmFyJykhO1xuICBwcml2YXRlIGxhYldvcmtzcGFjZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYWItd29ya3NwYWNlJykhO1xuICBwcml2YXRlIG1pc3Npb25UYWJzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWlzc2lvbi10YWJzJykhO1xuICBwcml2YXRlIGh1ZFNjb3JlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5HdWlkZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ3VpZGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TdGFydEdhbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LWdhbWUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHN0YXJEb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3Rhci1kb3QnKSE7XG4gIHByaXZhdGUgc3Rhck5hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3Rhci1uYW1lJykhO1xuICBwcml2YXRlIHN0YXJEZXNjID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXItZGVzYycpITtcbiAgcHJpdmF0ZSBmbGFyZUJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmbGFyZS1iYW5uZXInKSE7XG4gIHByaXZhdGUgbGVhZlN3YXRjaCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsZWFmLXN3YXRjaCcpITtcbiAgcHJpdmF0ZSBsZWFmTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGVhZi1sYWJlbCcpITtcbiAgcHJpdmF0ZSB0ZXN0VGltZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVzdC10aW1lcicpITtcbiAgcHJpdmF0ZSB2YWxHcm93dGggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWdyb3d0aCcpITtcbiAgcHJpdmF0ZSBiYXJHcm93dGggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLWdyb3d0aCcpITtcbiAgcHJpdmF0ZSB2YWxIZWFsdGggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWhlYWx0aCcpITtcbiAgcHJpdmF0ZSBiYXJIZWFsdGggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLWhlYWx0aCcpITtcbiAgcHJpdmF0ZSBidG5TaGllbGRTaGlmdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2hpZWxkLXNoaWZ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgc2hpZWxkSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzaGllbGQtaGludCcpITtcblxuICBwcml2YXRlIHByZXNldFJvdyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcmVzZXQtcm93JykhO1xuICBwcml2YXRlIGJ0blJ1blRlc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJ1bi10ZXN0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzbGlkZXJzOiBSZWNvcmQ8a2V5b2YgUGlnbWVudEN1cnZlLCBIVE1MSW5wdXRFbGVtZW50PjtcbiAgcHJpdmF0ZSBzbGlkZXJMYWJlbHM6IFJlY29yZDxrZXlvZiBQaWdtZW50Q3VydmUsIEhUTUxFbGVtZW50PjtcblxuICBwcml2YXRlIG1ldHJpY0VuZXJneSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtZXRyaWMtZW5lcmd5JykhO1xuICBwcml2YXRlIG1ldHJpY1V2ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21ldHJpYy11dicpITtcbiAgcHJpdmF0ZSBtZXRyaWNIZWF0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21ldHJpYy1oZWF0JykhO1xuXG4gIHByaXZhdGUgdHV0b3JpYWxCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtYmFyJykhO1xuICBwcml2YXRlIHR1dG9yaWFsU3RlcEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dG9yaWFsLXN0ZXAnKSE7XG4gIHByaXZhdGUgdHV0b3JpYWxUZXh0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0b3JpYWwtdGV4dCcpITtcbiAgcHJpdmF0ZSBidG5UdXROZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blR1dFNraXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR1dC1za2lwJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBtb2RhbE92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBtb2RhbENhcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtY2FyZCcpITtcblxuICBwcml2YXRlIHR1dG9yaWFsSW5kZXggPSAtMTtcbiAgcHJpdmF0ZSBpc1RvdWNoRGV2aWNlID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoY2JzOiBMYWJVSUNhbGxiYWNrcykge1xuICAgIHRoaXMuY2JzID0gY2JzO1xuICAgIHRoaXMuaXNUb3VjaERldmljZSA9IHdpbmRvdy5tYXRjaE1lZGlhKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG5cbiAgICBjb25zdCBjYW52YXNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzcGVjdHJ1bS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLnNwZWN0cnVtQ2FudmFzID0gbmV3IFNwZWN0cnVtQ2FudmFzKGNhbnZhc0VsLCAoa2V5LCB2YWwpID0+IHtcbiAgICAgIHRoaXMuY2JzLm9uUGlnbWVudENoYW5nZShrZXksIHZhbCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNsaWRlcnMgPSB7XG4gICAgICB1dlNoaWVsZDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsLXV2JykgYXMgSFRNTElucHV0RWxlbWVudCxcbiAgICAgIGJsdWU6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbC1ibHVlJykgYXMgSFRNTElucHV0RWxlbWVudCxcbiAgICAgIGdyZWVuOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2wtZ3JlZW4nKSBhcyBIVE1MSW5wdXRFbGVtZW50LFxuICAgICAgcmVkOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2wtcmVkJykgYXMgSFRNTElucHV0RWxlbWVudCxcbiAgICAgIGlyOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2wtaXInKSBhcyBIVE1MSW5wdXRFbGVtZW50LFxuICAgIH07XG5cbiAgICB0aGlzLnNsaWRlckxhYmVscyA9IHtcbiAgICAgIHV2U2hpZWxkOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGJsLXV2JykhLFxuICAgICAgYmx1ZTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xibC1ibHVlJykhLFxuICAgICAgZ3JlZW46IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYmwtZ3JlZW4nKSEsXG4gICAgICByZWQ6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYmwtcmVkJykhLFxuICAgICAgaXI6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYmwtaXInKSEsXG4gICAgfTtcblxuICAgIGlmICh0aGlzLmlzVG91Y2hEZXZpY2UpIHtcbiAgICAgIHRoaXMuc2hpZWxkSGludC50ZXh0Q29udGVudCA9ICcoVEFQKSc7XG4gICAgfVxuXG4gICAgdGhpcy5idWlsZFByZXNldEJ1dHRvbnMoKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRQcmVzZXRCdXR0b25zKCk6IHZvaWQge1xuICAgIHRoaXMucHJlc2V0Um93LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgcHJlc2V0IG9mIFBJR01FTlRfUFJFU0VUUykge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdwcmVzZXQtYnRuJztcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJsZWFmLXN3YXRjaFwiIHN0eWxlPVwiYmFja2dyb3VuZDoke3ByZXNldC5zd2F0Y2h9OyB3aWR0aDo5cHg7IGhlaWdodDo5cHg7XCI+PC9zcGFuPiR7cHJlc2V0Lm5hbWV9YDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5jYnMub25BcHBseVByZXNldCh7IC4uLnByZXNldC5jdXJ2ZSB9KTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5wcmVzZXRSb3cuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydEdhbWUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNicy5vblN0YXJ0R2FtZSgpKTtcbiAgICB0aGlzLmJ0blJ1blRlc3QuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNicy5vblRvZ2dsZVRlc3QoKSk7XG4gICAgdGhpcy5idG5TaGllbGRTaGlmdC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2JzLm9uU2hpZWxkU2hpZnQoKSk7XG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYnMub25Ub2dnbGVNdXRlKCkpO1xuICAgIHRoaXMuYnRuR3VpZGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLm9wZW5GaWVsZEd1aWRlKCkpO1xuXG4gICAgZm9yIChjb25zdCBrZXkgb2YgT2JqZWN0LmtleXModGhpcy5zbGlkZXJzKSBhcyBBcnJheTxrZXlvZiBQaWdtZW50Q3VydmU+KSB7XG4gICAgICB0aGlzLnNsaWRlcnNba2V5XS5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgICAgY29uc3QgdmFsID0gTnVtYmVyKHRoaXMuc2xpZGVyc1trZXldLnZhbHVlKTtcbiAgICAgICAgdGhpcy5jYnMub25QaWdtZW50Q2hhbmdlKGtleSwgdmFsKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuYnRuVHV0TmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWR2YW5jZVR1dG9yaWFsKHRydWUpKTtcbiAgICB0aGlzLmJ0blR1dFNraXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmVuZFR1dG9yaWFsKCkpO1xuICB9XG5cbiAgcHVibGljIHNob3dUaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnRvcEJhci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmxhYldvcmtzcGFjZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnR1dG9yaWFsQmFyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHNob3dMYWIoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy50b3BCYXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5sYWJXb3Jrc3BhY2UuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyTWlzc2lvblRhYnMoY3VycmVudElkOiBTdGFySWQsIHNhdmU6IFNhdmVEYXRhKTogdm9pZCB7XG4gICAgdGhpcy5taXNzaW9uVGFic0VsLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgbSBvZiBNSVNTSU9OUykge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSBtLmluZGV4IDw9IHNhdmUudW5sb2NrZWRJbmRleDtcbiAgICAgIGNvbnN0IHN0YXJzID0gc2F2ZS5iZXN0U3RhcnNbbS5pZF0gfHwgMDtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnbWlzc2lvbi10YWInICsgKG0uaWQgPT09IGN1cnJlbnRJZCA/ICcgYWN0aXZlJyA6ICcnKTtcbiAgICAgIGJ0bi5kaXNhYmxlZCA9ICF1bmxvY2tlZDtcbiAgICAgIGNvbnN0IHN0YXJCYWRnZSA9IHN0YXJzID4gMCA/IGAgJHsnXHUyNjA1Jy5yZXBlYXQoc3RhcnMpfWAgOiB1bmxvY2tlZCA/ICcnIDogJyBcdUQ4M0RcdUREMTInO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cIm1pc3Npb24tZG90XCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiR7bS5zdGFyQ29sb3JIZXh9O1wiPjwvc3Bhbj48c3Bhbj4ke20uc2hvcnROYW1lfSR7c3RhckJhZGdlfTwvc3Bhbj5gO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBpZiAodW5sb2NrZWQpIHRoaXMuY2JzLm9uU2VsZWN0TWlzc2lvbihtLmlkKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5taXNzaW9uVGFic0VsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZU11dGVMYWJlbChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ011dGVkJyA6ICdTRlggT24nO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZVNjb3JlKHNjb3JlOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZFNjb3JlRWwudGV4dENvbnRlbnQgPSBTdHJpbmcoTWF0aC5yb3VuZChzY29yZSkpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZU1pc3Npb25IZWFkZXIobWlzc2lvbjogTWlzc2lvbkNvbmZpZyk6IHZvaWQge1xuICAgIHRoaXMuc3RhckRvdC5zdHlsZS5iYWNrZ3JvdW5kID0gbWlzc2lvbi5zdGFyQ29sb3JIZXg7XG4gICAgdGhpcy5zdGFyTmFtZS50ZXh0Q29udGVudCA9IG1pc3Npb24ubmFtZTtcbiAgICB0aGlzLnN0YXJEZXNjLnRleHRDb250ZW50ID0gYCR7bWlzc2lvbi5zdGFyQ2xhc3N9IFx1MjAyMiAke21pc3Npb24udGVtcGVyYXR1cmVLLnRvTG9jYWxlU3RyaW5nKCl9IEsgXHUyMDE0ICR7bWlzc2lvbi5zdWJ0aXRsZX1gO1xuICB9XG5cbiAgcHVibGljIHN5bmNTbGlkZXJzKGN1cnZlOiBQaWdtZW50Q3VydmUpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGtleSBvZiBPYmplY3Qua2V5cyh0aGlzLnNsaWRlcnMpIGFzIEFycmF5PGtleW9mIFBpZ21lbnRDdXJ2ZT4pIHtcbiAgICAgIGNvbnN0IHYgPSBNYXRoLnJvdW5kKGN1cnZlW2tleV0pO1xuICAgICAgaWYgKE51bWJlcih0aGlzLnNsaWRlcnNba2V5XS52YWx1ZSkgIT09IHYpIHtcbiAgICAgICAgdGhpcy5zbGlkZXJzW2tleV0udmFsdWUgPSBTdHJpbmcodik7XG4gICAgICB9XG4gICAgICB0aGlzLnNsaWRlckxhYmVsc1trZXldLnRleHRDb250ZW50ID0gYCR7dn0lYDtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlVGVsZW1ldHJ5KHBhcmFtczoge1xuICAgIGV2YWxSZXM6IEV2YWx1YXRpb25SZXN1bHQ7XG4gICAgdGVzdGluZzogYm9vbGVhbjtcbiAgICBiaW9tYXNzOiBudW1iZXI7XG4gICAgaGVhbHRoOiBudW1iZXI7XG4gICAgdGltZVJlbWFpbmluZzogbnVtYmVyO1xuICAgIGZsYXJlUGhhc2U6ICdub25lJyB8ICd3YXJuaW5nJyB8ICdhY3RpdmUnO1xuICAgIHNoaWVsZEJvb3N0QWN0aXZlOiBib29sZWFuO1xuICAgIHNoaWVsZENvb2xkb3duOiBudW1iZXI7XG4gIH0pOiB2b2lkIHtcbiAgICBjb25zdCB7IGV2YWxSZXMsIHRlc3RpbmcsIGJpb21hc3MsIGhlYWx0aCwgdGltZVJlbWFpbmluZywgZmxhcmVQaGFzZSwgc2hpZWxkQm9vc3RBY3RpdmUsIHNoaWVsZENvb2xkb3duIH0gPSBwYXJhbXM7XG5cbiAgICB0aGlzLmxlYWZTd2F0Y2guc3R5bGUuYmFja2dyb3VuZCA9IGV2YWxSZXMubGVhZkhleDtcbiAgICB0aGlzLmxlYWZMYWJlbC50ZXh0Q29udGVudCA9IGV2YWxSZXMubGVhZkNvbG9yTmFtZTtcblxuICAgIGNvbnN0IGdQY3QgPSBNYXRoLm1pbigxMDAsIE1hdGgubWF4KDAsIE1hdGgucm91bmQoYmlvbWFzcykpKTtcbiAgICBjb25zdCBoUGN0ID0gTWF0aC5taW4oMTAwLCBNYXRoLm1heCgwLCBNYXRoLnJvdW5kKGhlYWx0aCkpKTtcbiAgICB0aGlzLnZhbEdyb3d0aC50ZXh0Q29udGVudCA9IGAke2dQY3R9JWA7XG4gICAgdGhpcy5iYXJHcm93dGguc3R5bGUud2lkdGggPSBgJHtnUGN0fSVgO1xuICAgIHRoaXMudmFsSGVhbHRoLnRleHRDb250ZW50ID0gYCR7aFBjdH0lYDtcbiAgICB0aGlzLmJhckhlYWx0aC5zdHlsZS53aWR0aCA9IGAke2hQY3R9JWA7XG4gICAgdGhpcy5iYXJIZWFsdGguc3R5bGUuYmFja2dyb3VuZCA9XG4gICAgICBoUGN0IDwgMzVcbiAgICAgICAgPyAnbGluZWFyLWdyYWRpZW50KDkwZGVnLCAjZWY0NDQ0LCAjZjk3MzE2KSdcbiAgICAgICAgOiBoUGN0IDwgNjVcbiAgICAgICAgPyAnbGluZWFyLWdyYWRpZW50KDkwZGVnLCAjZjU5ZTBiLCAjZWFiMzA4KSdcbiAgICAgICAgOiAnbGluZWFyLWdyYWRpZW50KDkwZGVnLCAjMzllNThjLCAjYTNlNjM1KSc7XG5cbiAgICB0aGlzLnRlc3RUaW1lci50ZXh0Q29udGVudCA9IHRlc3RpbmcgPyBgJHt0aW1lUmVtYWluaW5nLnRvRml4ZWQoMSl9c2AgOiAnUkVBRFknO1xuXG4gICAgLy8gTWV0cmljc1xuICAgIHRoaXMubWV0cmljRW5lcmd5LnRleHRDb250ZW50ID0gYCske2V2YWxSZXMubmV0RW5lcmd5UmF0ZS50b0ZpeGVkKDEpfS9zYDtcbiAgICB0aGlzLm1ldHJpY0VuZXJneS5zdHlsZS5jb2xvciA9XG4gICAgICBldmFsUmVzLm5ldEVuZXJneVJhdGUgPj0gNy4yXG4gICAgICAgID8gJyMzOWU1OGMnXG4gICAgICAgIDogZXZhbFJlcy5uZXRFbmVyZ3lSYXRlID49IDQuNVxuICAgICAgICA/ICcjZmZiZTRmJ1xuICAgICAgICA6ICcjZmI3MTg1JztcblxuICAgIHRoaXMubWV0cmljVXYudGV4dENvbnRlbnQgPSBldmFsUmVzLnV2Umlza0xldmVsO1xuICAgIHRoaXMubWV0cmljVXYuc3R5bGUuY29sb3IgPVxuICAgICAgZXZhbFJlcy51dlJpc2tMZXZlbCA9PT0gJ1NBRkUnXG4gICAgICAgID8gJyMzZWYwZGMnXG4gICAgICAgIDogZXZhbFJlcy51dlJpc2tMZXZlbCA9PT0gJ0xPVydcbiAgICAgICAgPyAnI2EzZTYzNSdcbiAgICAgICAgOiBldmFsUmVzLnV2Umlza0xldmVsID09PSAnSElHSCdcbiAgICAgICAgPyAnI2ZmYmU0ZidcbiAgICAgICAgOiAnI2ZmNGQ2ZCc7XG5cbiAgICB0aGlzLm1ldHJpY0hlYXQudGV4dENvbnRlbnQgPSBldmFsUmVzLmhlYXRTdGF0dXM7XG4gICAgdGhpcy5tZXRyaWNIZWF0LnN0eWxlLmNvbG9yID1cbiAgICAgIGV2YWxSZXMuaGVhdFN0YXR1cyA9PT0gJ09QVElNQUwnXG4gICAgICAgID8gJyMzOWU1OGMnXG4gICAgICAgIDogZXZhbFJlcy5oZWF0U3RhdHVzID09PSAnU0NBUkNFJ1xuICAgICAgICA/ICcjNjBhNWZhJ1xuICAgICAgICA6ICcjZmY2YjZiJztcblxuICAgIC8vIEZsYXJlIGFsZXJ0IGJhbm5lclxuICAgIGlmICh0ZXN0aW5nICYmIGZsYXJlUGhhc2UgIT09ICdub25lJykge1xuICAgICAgdGhpcy5mbGFyZUJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIGNvbnN0IHRpdGxlRWwgPSB0aGlzLmZsYXJlQmFubmVyLnF1ZXJ5U2VsZWN0b3IoJy5mbGFyZS1iYW5uZXItdGl0bGUnKSE7XG4gICAgICB0aXRsZUVsLnRleHRDb250ZW50ID1cbiAgICAgICAgZmxhcmVQaGFzZSA9PT0gJ3dhcm5pbmcnID8gJ1VWIFNPTEFSIEZMQVJFIElOQ09NSU5HIScgOiAnVVYgRkxBUkUgU1RSSUtJTkcgTk9XISc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZmxhcmVCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgLy8gU2hpZWxkIHNoaWZ0IGJ1dHRvblxuICAgIHRoaXMuYnRuU2hpZWxkU2hpZnQuZGlzYWJsZWQgPSAhdGVzdGluZyB8fCBzaGllbGRDb29sZG93biA+IDA7XG4gICAgdGhpcy5idG5TaGllbGRTaGlmdC5jbGFzc0xpc3QudG9nZ2xlKCd1cmdlbnQnLCB0ZXN0aW5nICYmIGZsYXJlUGhhc2UgIT09ICdub25lJyAmJiAhc2hpZWxkQm9vc3RBY3RpdmUpO1xuICAgIHRoaXMuYnRuU2hpZWxkU2hpZnQuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlLXNoaWVsZCcsIHNoaWVsZEJvb3N0QWN0aXZlKTtcblxuICAgIGNvbnN0IGZpcnN0U3BhbiA9IHRoaXMuYnRuU2hpZWxkU2hpZnQucXVlcnlTZWxlY3Rvcignc3BhbicpITtcbiAgICBpZiAoc2hpZWxkQm9vc3RBY3RpdmUpIHtcbiAgICAgIGZpcnN0U3Bhbi50ZXh0Q29udGVudCA9ICdVViBTSElFTEQgQUNUSVZFISc7XG4gICAgfSBlbHNlIGlmIChzaGllbGRDb29sZG93biA+IDApIHtcbiAgICAgIGZpcnN0U3Bhbi50ZXh0Q29udGVudCA9IGBSRUNIQVJHSU5HICgke3NoaWVsZENvb2xkb3duLnRvRml4ZWQoMSl9cylgO1xuICAgIH0gZWxzZSB7XG4gICAgICBmaXJzdFNwYW4udGV4dENvbnRlbnQgPSAnQUNUSVZBVEUgVVYgU0hJRUxEIFNISUZUJztcbiAgICB9XG5cbiAgICAvLyBSdW4gVGVzdCBidXR0b25cbiAgICB0aGlzLmJ0blJ1blRlc3QudGV4dENvbnRlbnQgPSB0ZXN0aW5nID8gJ1NUT1AgR1JPV1RIIFRFU1QnIDogJ1JVTiBHUk9XVEggVEVTVCc7XG4gICAgdGhpcy5idG5SdW5UZXN0LmNsYXNzTGlzdC50b2dnbGUoJ3J1bm5pbmcnLCB0ZXN0aW5nKTtcbiAgfVxuXG4gIC8vIEludGVyYWN0aXZlIFR1dG9yaWFsXG4gIHB1YmxpYyBzdGFydFR1dG9yaWFsKCk6IHZvaWQge1xuICAgIHRoaXMudHV0b3JpYWxJbmRleCA9IDA7XG4gICAgdGhpcy5yZW5kZXJUdXRvcmlhbFN0ZXAoKTtcbiAgfVxuXG4gIHB1YmxpYyBub3RpZnlUdXRvcmlhbEFjdGlvbihhY3Rpb246ICdwaWdtZW50X3R1bmVkJyB8ICd0ZXN0X3N0YXJ0ZWQnKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudHV0b3JpYWxJbmRleCA9PT0gMSAmJiBhY3Rpb24gPT09ICdwaWdtZW50X3R1bmVkJykge1xuICAgICAgdGhpcy5hZHZhbmNlVHV0b3JpYWwodHJ1ZSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnR1dG9yaWFsSW5kZXggPT09IDIgJiYgYWN0aW9uID09PSAndGVzdF9zdGFydGVkJykge1xuICAgICAgdGhpcy5hZHZhbmNlVHV0b3JpYWwodHJ1ZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlVHV0b3JpYWwoZm9yY2U6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAodGhpcy50dXRvcmlhbEluZGV4IDwgMCkgcmV0dXJuO1xuICAgIGlmICghZm9yY2UgJiYgVFVUT1JJQUxfU1RFUFNbdGhpcy50dXRvcmlhbEluZGV4XT8ubmVlZHNBY3Rpb24pIHJldHVybjtcbiAgICB0aGlzLnR1dG9yaWFsSW5kZXggKz0gMTtcbiAgICBpZiAodGhpcy50dXRvcmlhbEluZGV4ID49IFRVVE9SSUFMX1NURVBTLmxlbmd0aCkge1xuICAgICAgdGhpcy5lbmRUdXRvcmlhbCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnJlbmRlclR1dG9yaWFsU3RlcCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVHV0b3JpYWxTdGVwKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1t0aGlzLnR1dG9yaWFsSW5kZXhdO1xuICAgIGlmICghc3RlcCkge1xuICAgICAgdGhpcy50dXRvcmlhbEJhci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy50dXRvcmlhbEJhci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcEVsLnRleHRDb250ZW50ID0gc3RlcC5zdGVwO1xuICAgIHRoaXMudHV0b3JpYWxUZXh0RWwudGV4dENvbnRlbnQgPSBzdGVwLnRleHQ7XG4gICAgdGhpcy5idG5UdXROZXh0LnRleHRDb250ZW50ID0gdGhpcy50dXRvcmlhbEluZGV4ID09PSBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxID8gJ0RvbmUnIDogJ05leHQnO1xuICAgIHRoaXMuYnRuVHV0TmV4dC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzdGVwLm5lZWRzQWN0aW9uKTtcbiAgfVxuXG4gIHB1YmxpYyBlbmRUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsSW5kZXggPSAtMTtcbiAgICB0aGlzLnR1dG9yaWFsQmFyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuY2JzLm9uVHV0b3JpYWxEb25lKCk7XG4gIH1cblxuICAvLyBDb25jZXB0IFBvcC11cCBEaWFsb2d1ZVxuICBwdWJsaWMgc2hvd0NvbmNlcHRNb2RhbChjb25jZXB0OiBDb25jZXB0RW50cnkpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgIDxpbWcgY2xhc3M9XCJtb2RhbC1wb3J0cmFpdFwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL2JvdGFuaXN0X3BvcnRyYWl0LnBuZ1wiIGFsdD1cIkRyLiBMaW5cIiAvPlxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC10YWdcIj4ke2NvbmNlcHQudGFnfTwvZGl2PlxuICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHtjb25jZXB0LnRpdGxlfTwvaDI+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8cCBjbGFzcz1cIm1vZGFsLWJvZHlcIj4ke2NvbmNlcHQuYm9keX08L3A+XG4gICAgICA8ZGl2IGNsYXNzPVwicmVhbC13b3JsZC1ib3hcIj5cbiAgICAgICAgPHN0cm9uZz5SZWFsLVdvcmxkIEFzdHJvLUJvdGFueTwvc3Ryb25nPlxuICAgICAgICAke2NvbmNlcHQucmVhbFdvcmxkfVxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYnRuLXJvd1wiPlxuICAgICAgICA8YnV0dG9uIGlkPVwibW9kYWwtY2xvc2UtYnRuXCIgY2xhc3M9XCJwcmltYXJ5LWJ0blwiIHR5cGU9XCJidXR0b25cIiBzdHlsZT1cImZsZXg6MCAwIGF1dG87IG1pbi13aWR0aDoxNDBweDtcIj5Hb3QgSXQhPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICAgIHRoaXMubW9kYWxPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1jbG9zZS1idG4nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vIE1pc3Npb24gQ29tcGxldGUgLyBTY29yY2hlZCBTdW1tYXJ5IE1vZGFsXG4gIHB1YmxpYyBzaG93UmVzdWx0TW9kYWwocGFyYW1zOiB7XG4gICAgd29uOiBib29sZWFuO1xuICAgIG1pc3Npb246IE1pc3Npb25Db25maWc7XG4gICAgc3RhcnM6IG51bWJlcjtcbiAgICBzY29yZUVhcm5lZDogbnVtYmVyO1xuICAgIGJpb21hc3M6IG51bWJlcjtcbiAgICBoZWFsdGg6IG51bWJlcjtcbiAgICBsZWFmQ29sb3JOYW1lOiBzdHJpbmc7XG4gICAgbmV4dE1pc3Npb25JZDogU3RhcklkIHwgbnVsbDtcbiAgICBvbk5leHQ6ICgpID0+IHZvaWQ7XG4gICAgb25SZXRyeTogKCkgPT4gdm9pZDtcbiAgfSk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJTdHIgPSBwYXJhbXMud29uID8gJ1x1MjYwNScucmVwZWF0KHBhcmFtcy5zdGFycykgKyAnXHUyNjA2Jy5yZXBlYXQoMyAtIHBhcmFtcy5zdGFycykgOiAnXHUyNjA2XHUyNjA2XHUyNjA2JztcbiAgICBjb25zdCB0aXRsZSA9IHBhcmFtcy53b24gPyAnU1BFQ0lNRU4gVEhSSVZFRCEnIDogJ1NQRUNJTUVOIFNDT1JDSEVEIC8gU1RBTExFRCc7XG4gICAgY29uc3QgdGFnID0gcGFyYW1zLndvbiA/IGAke3BhcmFtcy5taXNzaW9uLnNob3J0TmFtZX0gXHUyMDIyIEdST1dUSCBDT01QTEVURWAgOiBgJHtwYXJhbXMubWlzc2lvbi5zaG9ydE5hbWV9IFx1MjAyMiBUUlkgQURKVVNUSU5HIFBJR01FTlRTYDtcbiAgICBjb25zdCBib2R5ID0gcGFyYW1zLndvblxuICAgICAgPyBgWW91ciAke3BhcmFtcy5sZWFmQ29sb3JOYW1lfSBzcGVjaW1lbiB0aHJpdmVkIHVuZGVyICR7cGFyYW1zLm1pc3Npb24ubmFtZX0hIFlvdSBjYXB0dXJlZCBlbm91Z2ggc3RhcmxpZ2h0IHRvIHJlYWNoIGZ1bGwgYmxvb20gd2hpbGUga2VlcGluZyB0aGUgbGVhdmVzIGhlYWx0aHkuYFxuICAgICAgOiBwYXJhbXMuaGVhbHRoIDw9IDBcbiAgICAgID8gYEludGVuc2UgVVYgcmFkaWF0aW9uIHNjb3JjaGVkIHlvdXIgcGxhbnQhIFRyeSByYWlzaW5nIHRoZSBVViBTaGllbGRpbmcgc2xpZGVyIG9yIHRyaWdnZXJpbmcgU0hJRUxEIFNISUZUIGR1cmluZyBzb2xhciBmbGFyZXMuYFxuICAgICAgOiBgWW91ciBwbGFudCBkaWRuJ3QgY2FwdHVyZSBlbm91Z2ggbmV0IGVuZXJneSBiZWZvcmUgdGhlIHRlc3QgZW5kZWQuIEhpbnQ6ICR7cGFyYW1zLm1pc3Npb24uaWRlYWxIaW50fWA7XG5cbiAgICB0aGlzLm1vZGFsQ2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtaGVhZGVyXCI+XG4gICAgICAgIDxpbWcgY2xhc3M9XCJtb2RhbC1wb3J0cmFpdFwiIHNyYz1cImFzc2V0cy9zcHJpdGVzL2JvdGFuaXN0X3BvcnRyYWl0LnBuZ1wiIGFsdD1cIkRyLiBMaW5cIiAvPlxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC10YWdcIj4ke3RhZ308L2Rpdj5cbiAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPiR7dGl0bGV9PC9oMj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJzdGFycy1kaXNwbGF5XCIgc3R5bGU9XCJjb2xvcjoke3BhcmFtcy53b24gPyAnI2ZmYmU0ZicgOiAnIzY0NzQ4Yid9O1wiPiR7c3RhclN0cn08L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJyZXN1bHQtc3RhdHNcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy1jYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy1jYXJkLWxhYmVsXCI+QmlvbWFzczwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtY2FyZC12YWxcIiBzdHlsZT1cImNvbG9yOiMzOWU1OGM7XCI+JHtNYXRoLnJvdW5kKHBhcmFtcy5iaW9tYXNzKX0lPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWNhcmRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWNhcmQtbGFiZWxcIj5IZWFsdGg8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWNhcmQtdmFsXCIgc3R5bGU9XCJjb2xvcjojM2VmMGRjO1wiPiR7TWF0aC5yb3VuZChwYXJhbXMuaGVhbHRoKX0lPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWNhcmRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWNhcmQtbGFiZWxcIj5TY29yZTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtY2FyZC12YWxcIiBzdHlsZT1cImNvbG9yOiNmZmJlNGY7XCI+KyR7cGFyYW1zLnNjb3JlRWFybmVkfTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPHAgY2xhc3M9XCJtb2RhbC1ib2R5XCI+JHtib2R5fTwvcD5cbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1idG4tcm93XCI+XG4gICAgICAgIDxidXR0b24gaWQ9XCJtb2RhbC1yZXRyeS1idG5cIiBjbGFzcz1cInNlY29uZGFyeS1idG5cIiB0eXBlPVwiYnV0dG9uXCI+VHVuZSBBZ2FpbjwvYnV0dG9uPlxuICAgICAgICAke1xuICAgICAgICAgIHBhcmFtcy53b24gJiYgcGFyYW1zLm5leHRNaXNzaW9uSWRcbiAgICAgICAgICAgID8gYDxidXR0b24gaWQ9XCJtb2RhbC1uZXh0LWJ0blwiIGNsYXNzPVwicHJpbWFyeS1idG5cIiB0eXBlPVwiYnV0dG9uXCIgc3R5bGU9XCJmbGV4OjAgMCBhdXRvOyBtaW4td2lkdGg6MTYwcHg7XCI+TmV4dCBTdGFyIFx1MjE5MjwvYnV0dG9uPmBcbiAgICAgICAgICAgIDogJydcbiAgICAgICAgfVxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLm1vZGFsT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtcmV0cnktYnRuJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICBwYXJhbXMub25SZXRyeSgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1uZXh0LWJ0bicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgcGFyYW1zLm9uTmV4dCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIG9wZW5GaWVsZEd1aWRlKCk6IHZvaWQge1xuICAgIGNvbnN0IGl0ZW1zSHRtbCA9IE9iamVjdC52YWx1ZXMoQ09OQ0VQVFMpXG4gICAgICAubWFwKFxuICAgICAgICAoYykgPT4gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ3VpZGUtaXRlbVwiPlxuICAgICAgICAgIDxoND4ke2MudGl0bGV9PC9oND5cbiAgICAgICAgICA8cD4ke2MuYm9keX08L3A+XG4gICAgICAgIDwvZGl2PmBcbiAgICAgIClcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIHRoaXMubW9kYWxDYXJkLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1oZWFkZXJcIj5cbiAgICAgICAgPGltZyBjbGFzcz1cIm1vZGFsLXBvcnRyYWl0XCIgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvYm90YW5pc3RfcG9ydHJhaXQucG5nXCIgYWx0PVwiRHIuIExpblwiIC8+XG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLXRhZ1wiPktFUExFUi0xODZGIFJFU0VBUkNIIEFSQ0hJVkU8L2Rpdj5cbiAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPkFzdHJvLUJvdGFueSBGaWVsZCBHdWlkZTwvaDI+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiZ3VpZGUtbGlzdFwiPiR7aXRlbXNIdG1sfTwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJ0bi1yb3dcIj5cbiAgICAgICAgPGJ1dHRvbiBpZD1cIm1vZGFsLWNsb3NlLWJ0blwiIGNsYXNzPVwicHJpbWFyeS1idG5cIiB0eXBlPVwiYnV0dG9uXCIgc3R5bGU9XCJmbGV4OjAgMCBhdXRvOyBtaW4td2lkdGg6MTMwcHg7XCI+Q2xvc2UgR3VpZGU8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gICAgdGhpcy5tb2RhbE92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWNsb3NlLWJ0bicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGlzTW9kYWxPcGVuKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiAhdGhpcy5tb2RhbE92ZXJsYXkuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBjbG9zZU1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuY2JzLm9uTW9kYWxDbG9zZWQoKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNVWixNQUFNLFdBQTRCO0FBQUEsSUFDdkM7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxNQUNYLGNBQWM7QUFBQSxNQUNkLFVBQVU7QUFBQSxNQUNWLGNBQWM7QUFBQSxNQUNkLFVBQVU7QUFBQSxNQUNWLFNBQVM7QUFBQSxNQUNULFVBQVUsRUFBRSxJQUFJLElBQUksTUFBTSxJQUFJLE9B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O0FBQ04sVUFBQUEsS0FBSSxTQUFTO0FBQUEsUUFDZjtBQUFBLFFBQ0EsU0FBUztBQUNQLFVBQUFBLEtBQUksU0FBUztBQUFBLFFBQ2Y7QUFBQSxRQUNBLFdBQVc7QUFDVCxVQUFBQSxLQUFJLFNBQVM7QUFBQSxRQUNmO0FBQUEsUUFDQSxjQUFjLElBQVk7QUFDeEIsVUFBQUEsS0FBSSxjQUFjLEVBQUU7QUFBQSxRQUN0QjtBQUFBLFFBQ0EsVUFBVTtBQUNSLFVBQUFBLEtBQUksUUFBUTtBQUFBLFFBQ2Q7QUFBQSxRQUNBLHFCQUFxQjtBQUNuQixVQUFBQSxLQUFJLG1CQUFtQjtBQUFBLFFBQ3pCO0FBQUEsUUFDQSxXQUFXLFNBQWdDO0FBQ3pDLFVBQUFBLEtBQUksUUFBUSxFQUFFLEdBQUdBLEtBQUksT0FBTyxHQUFHLFFBQVE7QUFDdkMsVUFBQUEsS0FBSSxHQUFHLFlBQVlBLEtBQUksS0FBSztBQUM1QixVQUFBQSxLQUFJLGVBQWU7QUFBQSxRQUNyQjtBQUFBLE1BQ0Y7QUFDQSxhQUFPLE9BQU87QUFBQSxJQUNoQjtBQUFBLEVBQ0Y7QUFFQSxNQUFNLE1BQU0sSUFBSSx1QkFBdUI7QUFDdkMsT0FBSyxJQUFJLEtBQUs7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciIsICJhcHAiXQp9Cg==
