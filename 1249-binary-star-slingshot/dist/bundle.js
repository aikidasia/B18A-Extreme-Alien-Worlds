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

  // ../tmp/pf-build-phaser-shim-HPIQA8/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-HPIQA8/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/ObservatoryScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/education.ts
  var MISSIONS = [
    {
      id: 1,
      title: "First Hills Slingshot",
      goalText: "Skim the Tidal Breakup Radius to eject a star at 1,000+ km/s, then trace it back to Sgr A*.",
      targetKmS: 1e3,
      spawnPos: { x: -300, y: 165 },
      binaryRadius: 15,
      binaryTightnessBoost: 1,
      defaultAimAngleDeg: 11,
      defaultPower: 0.72,
      logId: "log_hills_1988"
    },
    {
      id: 2,
      title: "Tight Binary Boost",
      goalText: "Tighter pairs store more orbital energy! Hit 1,250+ km/s and confirm its galactic-center origin.",
      targetKmS: 1250,
      spawnPos: { x: -315, y: -155 },
      binaryRadius: 12,
      binaryTightnessBoost: 1.15,
      defaultAimAngleDeg: -11,
      defaultPower: 0.72,
      logId: "log_hvs1_2005"
    },
    {
      id: 3,
      title: "Gaia Proper-Motion Trace",
      goalText: "Launch from a steep approach to slingshot a runaway above 1,450 km/s and lock Reverse Telemetry.",
      targetKmS: 1450,
      spawnPos: { x: 285, y: 185 },
      binaryRadius: 10.5,
      binaryTightnessBoost: 1.26,
      defaultAimAngleDeg: 171,
      defaultPower: 0.72,
      logId: "log_gaia_backtrace"
    },
    {
      id: 4,
      title: "Extreme Galactic Escape",
      goalText: "Graze the inner Tidal Zone with an ultra-tight pair to shatter 1,650+ km/s (S5-HVS1 class!).",
      targetKmS: 1650,
      spawnPos: { x: 300, y: -175 },
      binaryRadius: 9,
      binaryTightnessBoost: 1.38,
      defaultAimAngleDeg: -171,
      defaultPower: 0.72,
      logId: "log_s5_hvs1"
    }
  ];
  var TUTORIAL_STEPS = [
    {
      title: "Tutorial \u2022 Step 1 of 3 \u2014 Meet Sagittarius A*",
      body: "At the center sits Sagittarius A* (Sgr A*), our Milky Way\u2019s supermassive black hole\u20144 million times heavier than our Sun! Avoid its dark inner Event Horizon.",
      highlight: "sgr_a"
    },
    {
      title: "Tutorial \u2022 Step 2 of 3 \u2014 The Tidal Breakup Radius",
      body: "The glowing dashed ring is the Tidal Breakup Radius (Hills Radius). If a binary star pair passes inside this sweet spot, intense gravity rips the pair apart!",
      highlight: "hills_ring"
    },
    {
      title: "Tutorial \u2022 Step 3 of 3 \u2014 Drag to Aim & Slingshot",
      body: "Drag from the orbiting binary pair to aim the dashed path into the cyan-gold Tidal Zone, then release to launch. Watch one star get captured while its partner blasts away!",
      highlight: "binary"
    }
  ];
  var CONCEPTS = {
    tidal_breakup: {
      id: "tidal_breakup",
      eyebrow: "New Discovery \u2022 Gravitational Physics",
      title: "The Hills Mechanism",
      summary: "When a tight binary star pair skims inside a black hole\u2019s Tidal Breakup Radius, gravity pulls much harder on the closer star than the farther one. That tidal tug snaps their bond: one star is trapped in a tight orbit, while its partner steals the leftover orbital energy and rockets away!",
      vocab: "Tidal Force \u2014 the stretching pull of gravity when one side of an object (or star pair) is closer to a massive body than the other side.",
      realWorld: 'Astronomer Jack Hills predicted this exact slingshot in 1988\u2014and it also explains the fast "S-stars" orbiting tightly around Sagittarius A* today.'
    },
    hypervelocity_star: {
      id: "hypervelocity_star",
      eyebrow: "Milestone \u2022 1,000+ km/s Achieved!",
      title: "Hypervelocity Star (HVS)",
      summary: "Your ejected star is moving faster than 1,000 km/s\u2014over 2 million miles per hour! That is well above the Milky Way\u2019s escape speed (~550 km/s), meaning this star will leave our galaxy forever and sail into intergalactic space.",
      vocab: "Escape Velocity \u2014 the minimum speed needed to break completely free from a planet\u2019s or galaxy\u2019s gravitational pull without falling back.",
      realWorld: "At 1,000 km/s, a star could travel from Earth to the Moon in just 6 minutes. Dozens of real hypervelocity stars have been discovered streaking out of the Milky Way."
    },
    reverse_telemetry: {
      id: "reverse_telemetry",
      eyebrow: "Astronomy Workflow \u2022 Origin Verification",
      title: "Reverse Telemetry & Proper Motion",
      summary: "How do real astronomers prove a speeding star came from Sagittarius A*? They measure its sideways drift across the sky (proper motion) and its speed toward or away from us (radial velocity), then rewind its path millions of years backward!",
      vocab: "Proper Motion \u2014 a star\u2019s tiny apparent sideways motion across the night sky, measured in milliarcseconds per year (mas/yr).",
      realWorld: "The European Space Agency\u2019s Gaia space telescope tracks the 3D positions and motions of over a billion stars, letting investigators trace runaway stars straight back to the Galactic Center."
    },
    horizon_capture: {
      id: "horizon_capture",
      eyebrow: "Too Close \u2022 Event Horizon",
      title: "Horizon Capture",
      summary: "Your binary star pair crossed inside Sagittarius A*\u2019s Event Horizon\u2014the point of no return. Once anything crosses this boundary, even light moving at 300,000 km/s cannot escape.",
      vocab: "Event Horizon \u2014 the invisible boundary around a black hole beyond which gravity is so strong that nothing can ever escape.",
      realWorld: "Try aiming slightly wider so the dashed preview arc turns cyan-gold inside the Tidal Breakup Zone instead of red!"
    },
    intact_flyby: {
      id: "intact_flyby",
      eyebrow: "Safe Passage \u2022 Outside Hills Radius",
      title: "Intact Binary Flyby",
      summary: "Your binary pair curved around Sagittarius A*, but stayed outside the Tidal Breakup Radius. Because tidal stretching drops off rapidly with distance (1/r\xB3), the two stars stayed safely bound together.",
      vocab: "Periapsis \u2014 the closest point in an orbit to the central body (here, Sagittarius A*).",
      realWorld: "Most binary stars that pass near the galactic core stay outside the Hills Radius and survive intact. Aim closer to the glowing dashed ring to trigger a slingshot!"
    }
  };
  var JOURNAL_ENTRIES = [
    {
      id: "log_hills_1988",
      title: "Log #1: Jack Hills\u2019 1988 Prediction",
      year: "1988 \u2022 Theoretical Discovery",
      summary: "Astrophysicist Jack Hills calculated that a supermassive black hole could split a passing binary star system\u2014capturing one star while launching its partner at over 1,000 km/s.",
      workflow: "Method: 3-body gravitational simulation predicting tidal binary disruption around a central massive black hole.",
      unlockHint: "Complete Mission 1: Eject a 1,000+ km/s star and trace it back to Sgr A*."
    },
    {
      id: "log_hvs1_2005",
      title: "Log #2: HVS1 \u2014 The First Real Runaway",
      year: "2005 \u2022 MMT Observatory",
      summary: "Warren Brown and colleagues discovered HVS1, a massive blue star racing away from the Milky Way at ~709 km/s\u2014the first confirmed proof that Hills\u2019 black-hole slingshot actually happens!",
      workflow: "Method: Optical spectroscopy measuring Doppler redshift to determine radial velocity.",
      unlockHint: "Complete Mission 2: Reach 1,250+ km/s with a tighter binary and trace it back."
    },
    {
      id: "log_gaia_backtrace",
      title: "Log #3: Gaia 3D Proper-Motion Back-Tracing",
      year: "2018\u2013Present \u2022 ESA Gaia Mission",
      summary: "By combining ultra-precise proper motions from the Gaia spacecraft with ground-based spectra, astronomers rewind runaway star trajectories in 3D to pinpoint whether they launched from Sgr A* or a distant star cluster.",
      workflow: "Method: Backward orbital integration through the Milky Way\u2019s gravitational potential.",
      unlockHint: "Complete Mission 3: Reach 1,450+ km/s and lock Reverse Telemetry."
    },
    {
      id: "log_s5_hvs1",
      title: "Log #4: S5-HVS1 \u2014 1,755 km/s Galactic Cannonball",
      year: "2019 \u2022 Southern Stellar Stream Spectroscopic Survey",
      summary: "Discovered streaking through the constellation Grus at an astonishing 1,755 km/s, S5-HVS1 traced cleanly back to Sagittarius A*\u2014ejected roughly 4.8 million years ago!",
      workflow: "Method: Combined Gaia astrometry + radial velocity confirming Galactic Center ejection.",
      unlockHint: "Complete Mission 4: Shatter 1,650+ km/s and trace it back to Sgr A*."
    },
    {
      id: "log_event_horizon",
      title: "Field Note A: Event Horizon & Tidal Stretching",
      year: "Galactic Core Observation",
      summary: "Sagittarius A* packs 4.3 million solar masses into a radius smaller than Mercury\u2019s orbit. Stars crossing its Event Horizon vanish forever; stars skimming just outside can be torn apart by extreme tides.",
      workflow: "Observation: Event Horizon Telescope (EHT) radio interferometry imaged Sgr A*\u2019s glowing ring in 2022.",
      unlockHint: "Trigger a Horizon Capture to record this field note."
    },
    {
      id: "log_intact_flyby",
      title: "Field Note B: Why Most Binaries Survive",
      year: "Orbital Dynamics Note",
      summary: "Tidal gravity weakens with the cube of distance (1/r\xB3). Even a small increase in periapsis distance outside the Hills Radius lets a binary pair swing around the black hole completely intact.",
      workflow: "Observation: Infrared adaptive-optics monitoring of stars orbiting near the Galactic Center.",
      unlockHint: "Observe an Intact Binary Flyby outside the Tidal Breakup Radius."
    }
  ];

  // src/systems/physics.ts
  var GM = 125e5;
  var R_HORIZON = 44;
  var R_CAPTURE = 56;
  var R_HILLS_RING = 138;
  var R_HILLS_OUTER = 150;
  var R_TELEMETRY_EDGE = 395;
  var R_WORLD_BOUND = 470;
  var MIN_LAUNCH_SPEED = 95;
  var MAX_LAUNCH_SPEED = 245;
  function powerToSpeed(power) {
    const clamped = Math.max(0.12, Math.min(1, power));
    return MIN_LAUNCH_SPEED + clamped * (MAX_LAUNCH_SPEED - MIN_LAUNCH_SPEED);
  }
  function aimVectorFromAnglePower(angleDeg, power) {
    const rad = angleDeg * Math.PI / 180;
    const speed = powerToSpeed(power);
    return {
      x: Math.cos(rad) * speed,
      y: Math.sin(rad) * speed
    };
  }
  function computeEjectionKmS(periapsisDist, tightnessBoost) {
    const innerBest = R_CAPTURE + 8;
    const sweetness = Math.max(0, Math.min(1, (R_HILLS_OUTER - periapsisDist) / (R_HILLS_OUTER - innerBest)));
    const baseKmS = 840 + Math.pow(sweetness, 0.78) * 620;
    return Math.round(baseKmS * tightnessBoost);
  }
  function stepGravity(body, dt) {
    const r2 = body.x * body.x + body.y * body.y;
    const r = Math.sqrt(r2) || 1;
    const invR3 = -GM / (r2 * r);
    const ax0 = body.x * invR3;
    const ay0 = body.y * invR3;
    const nx = body.x + body.vx * dt + 0.5 * ax0 * dt * dt;
    const ny = body.y + body.vy * dt + 0.5 * ay0 * dt * dt;
    const nr2 = nx * nx + ny * ny;
    const nr = Math.sqrt(nr2) || 1;
    const nInvR3 = -GM / (nr2 * nr);
    const ax1 = nx * nInvR3;
    const ay1 = ny * nInvR3;
    body.x = nx;
    body.y = ny;
    body.vx += 0.5 * (ax0 + ax1) * dt;
    body.vy += 0.5 * (ay0 + ay1) * dt;
  }
  function predictTrajectory(spawn, angleDeg, power, mission) {
    const vel = aimVectorFromAnglePower(angleDeg, power);
    const body = { x: spawn.x, y: spawn.y, vx: vel.x, vy: vel.y };
    const points = [{ x: body.x, y: body.y }];
    const dt = 0.012;
    const maxSteps = 220;
    let minDist = Math.hypot(body.x, body.y);
    let outcome = "flyby";
    let periDist = minDist;
    let passedPeriapsis = false;
    for (let i = 0; i < maxSteps; i++) {
      const prevRdot = (body.x * body.vx + body.y * body.vy) / (Math.hypot(body.x, body.y) || 1);
      stepGravity(body, dt);
      const dist = Math.hypot(body.x, body.y);
      if (dist < minDist) {
        minDist = dist;
      }
      if (i % 3 === 0) {
        points.push({ x: body.x, y: body.y });
      }
      if (dist <= R_CAPTURE) {
        outcome = "horizon";
        periDist = dist;
        break;
      }
      const rdot = (body.x * body.vx + body.y * body.vy) / (dist || 1);
      if (!passedPeriapsis && prevRdot < 0 && rdot >= 0) {
        passedPeriapsis = true;
        periDist = dist;
        if (dist <= R_HILLS_OUTER) {
          outcome = "tidal";
          points.push({ x: body.x, y: body.y });
          break;
        }
      }
      if (dist > R_WORLD_BOUND + 30 && rdot > 0) {
        break;
      }
    }
    const estimatedKmS = outcome === "tidal" ? computeEjectionKmS(periDist, mission.binaryTightnessBoost) : 0;
    return {
      points,
      minDist,
      outcome,
      estimatedKmS
    };
  }
  function resolveHillsBreakup(barycenter, mission) {
    const r = Math.hypot(barycenter.x, barycenter.y) || 1;
    const rx = barycenter.x / r;
    const ry = barycenter.y / r;
    const speed = Math.hypot(barycenter.vx, barycenter.vy) || 1;
    const tx = barycenter.vx / speed;
    const ty = barycenter.vy / speed;
    const ejectionKmS = computeEjectionKmS(r, mission.binaryTightnessBoost);
    const capDist = Math.max(R_CAPTURE + 16, r - mission.binaryRadius * 0.9);
    const vCircCap = Math.sqrt(GM / capDist);
    const capSpeed = vCircCap * 0.9;
    const captured = {
      x: rx * capDist,
      y: ry * capDist,
      vx: tx * capSpeed,
      vy: ty * capSpeed,
      trail: [{ x: rx * capDist, y: ry * capDist }]
    };
    const ejDist = r + mission.binaryRadius * 0.9;
    const visualEscapeSpeed = 370 + Math.min(280, ejectionKmS / 1800 * 240);
    const dirX = tx * 0.94 + rx * 0.34;
    const dirY = ty * 0.94 + ry * 0.34;
    const dirLen = Math.hypot(dirX, dirY) || 1;
    const ejected = {
      x: rx * ejDist,
      y: ry * ejDist,
      vx: dirX / dirLen * visualEscapeSpeed,
      vy: dirY / dirLen * visualEscapeSpeed,
      trail: [{ x: rx * ejDist, y: ry * ejDist }]
    };
    const properMotionMasYr = Number((3.2 + ejectionKmS / 1e3 * 4.8).toFixed(2));
    const originErrorPc = Number((0.03 + Math.max(0, (r - R_CAPTURE) / 220) * 0.08).toFixed(2));
    return {
      captured,
      ejected,
      ejectionKmS,
      properMotionMasYr,
      originErrorPc
    };
  }
  function computeTraceProgress(pointer, ejectedEnd) {
    const sx = ejectedEnd.x;
    const sy = ejectedEnd.y;
    const len2 = sx * sx + sy * sy;
    if (len2 < 100) return null;
    const vx = -sx;
    const vy = -sy;
    const px = pointer.x - sx;
    const py = pointer.y - sy;
    const t = Math.max(0, Math.min(1, (px * vx + py * vy) / len2));
    const closestX = sx + vx * t;
    const closestY = sy + vy * t;
    const perpDist = Math.hypot(pointer.x - closestX, pointer.y - closestY);
    if (perpDist > 85) {
      return null;
    }
    return t;
  }

  // src/scenes/ObservatoryScene.ts
  var ObservatoryScene = class extends import_phaser.default.Scene {
    services;
    // Game & mission state
    screen = "title";
    phase = "aiming";
    missionIndex = 0;
    tutorialStep = -1;
    paused = false;
    // Aiming state
    aimAngleDeg = -22;
    aimPower = 0.64;
    isDraggingAim = false;
    dragStartWorld = null;
    dragMoved = false;
    preview = null;
    // Active simulation bodies
    binaryCenter = { x: -300, y: 165, vx: 0, vy: 0 };
    binaryOrbitAngle = 0;
    binaryTrail = [];
    capturedStar = null;
    ejectedStar = null;
    breakupPoint = null;
    ejectedEndPoint = null;
    // Telemetry & results
    ejectionKmS = 0;
    properMotionMasYr = 0;
    originErrorPc = 0;
    traceProgress = 0;
    isDraggingTrace = false;
    autoTracing = false;
    phaseTimer = 0;
    simTime = 0;
    demoAngle = 0;
    // Pending concept popup queue
    pendingConcept = null;
    resetAfterConcept = false;
    // Display objects
    bgSprite;
    sgrSprite;
    starWarmSprite;
    starCoolSprite;
    bgGraphics;
    ringGraphics;
    trailGraphics;
    fxGraphics;
    labelSgr;
    labelHills;
    labelSpeedTag;
    labelOriginTag;
    // Particles & ambient
    sparks = [];
    shockwaves = [];
    twinkleStars = [];
    // Keyboard cursors
    cursors;
    keyW;
    keyA;
    keyS;
    keyD;
    keySpace;
    keyEnter;
    keyR;
    keyT;
    keyJ;
    lastAimTickSound = 0;
    gamepadPrevLaunch = false;
    constructor() {
      super({ key: "ObservatoryScene" });
    }
    attachServices(services) {
      this.services = services;
    }
    preload() {
      this.load.image("galactic_core", "assets/backgrounds/galactic_core.png");
      this.load.image("sgr_a_star", "assets/sprites/sgr_a_star.png");
      this.load.image("star_warm", "assets/sprites/star_warm.png");
      this.load.image("star_cool", "assets/sprites/star_cool.png");
    }
    create() {
      this.paused = false;
      this.isDraggingAim = false;
      this.isDraggingTrace = false;
      this.autoTracing = false;
      this.sparks = [];
      this.shockwaves = [];
      this.twinkleStars = [];
      for (let i = 0; i < 90; i++) {
        const a = i * 137.5 * Math.PI / 180;
        const r = 90 + i * 73 % 520;
        this.twinkleStars.push({
          x: Math.cos(a) * r * 1.4,
          y: Math.sin(a) * r,
          size: 0.9 + i % 3 * 0.65,
          phase: i * 0.8,
          speed: 1.2 + i % 4 * 0.55
        });
      }
      this.bgSprite = this.add.image(0, 0, "galactic_core").setOrigin(0.5, 0.5).setDepth(0);
      this.bgGraphics = this.add.graphics().setDepth(1);
      this.ringGraphics = this.add.graphics().setDepth(2);
      this.sgrSprite = this.add.image(0, 0, "sgr_a_star").setOrigin(0.5, 0.5).setDisplaySize(220, 220).setDepth(3);
      this.trailGraphics = this.add.graphics().setDepth(4);
      this.starWarmSprite = this.add.image(-300, 165, "star_warm").setOrigin(0.5, 0.5).setDisplaySize(28, 28).setBlendMode(import_phaser.default.BlendModes.ADD).setDepth(6);
      this.starCoolSprite = this.add.image(-285, 165, "star_cool").setOrigin(0.5, 0.5).setDisplaySize(30, 30).setBlendMode(import_phaser.default.BlendModes.ADD).setDepth(6);
      this.fxGraphics = this.add.graphics().setDepth(7);
      const fontFamily = '"ChakraPetch", system-ui, sans-serif';
      this.labelSgr = this.add.text(0, R_HORIZON + 20, "SAGITTARIUS A*", {
        fontFamily,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#ffcf86",
        stroke: "#090b1a",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setVisible(false).setDepth(8);
      this.labelHills = this.add.text(0, -R_HILLS_RING - 16, "TIDAL BREAKUP RADIUS (HILLS ZONE)", {
        fontFamily,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#7ee8ff",
        stroke: "#090b1a",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setVisible(false).setDepth(8);
      this.labelSpeedTag = this.add.text(0, 0, "", {
        fontFamily,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#ffffff",
        backgroundColor: "#0e1738cc",
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5, 1.35).setVisible(false).setDepth(9);
      this.labelOriginTag = this.add.text(0, -R_HORIZON - 26, "ORIGIN CONFIRMED: SGR A*", {
        fontFamily,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#5cf2b4",
        backgroundColor: "#091a24dd",
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5, 0.5).setVisible(false).setDepth(9);
      this.cameras.main.centerOn(0, 0);
      this.handleResize(this.scale.gameSize);
      this.scale.on("resize", this.handleResize, this);
      this.setupPointerInput();
      this.setupKeyboardInput();
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
      const completed = this.services?.storage?.data.completedMissions ?? [];
      const nextIdx = MISSIONS.findIndex((m) => !completed.includes(m.id));
      this.missionIndex = nextIdx >= 0 ? nextIdx : 0;
      this.loadMission(this.missionIndex, false);
      this.services?.onReady();
    }
    handleResize(gameSize) {
      const w = Math.max(320, gameSize.width);
      const h = Math.max(320, gameSize.height);
      const cam = this.cameras.main;
      if (!cam) return;
      cam.centerOn(0, 0);
      const isPortrait = h > w * 1.1;
      const targetWorldW = isPortrait ? 760 : 940;
      const targetWorldH = isPortrait ? 900 : 660;
      const zoom = Math.max(0.42, Math.min(1.45, Math.min(w / targetWorldW, h / targetWorldH)));
      cam.setZoom(zoom);
      if (this.bgSprite) {
        const viewW = w / zoom;
        const viewH = h / zoom;
        const scale = Math.max(viewW / 2048, viewH / 1024) * 1.1;
        this.bgSprite.setScale(scale);
      }
    }
    setupPointerInput() {
      this.input.on("pointerdown", (pointer) => {
        if (this.screen !== "playing" || this.paused || this.services.ui.modalOpen) return;
        this.services.audio.unlockAndStartBgm();
        const world = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        if (this.phase === "aiming") {
          this.isDraggingAim = true;
          this.dragMoved = false;
          this.dragStartWorld = { x: world.x, y: world.y };
          this.updateAimFromPointer(world);
        } else if (this.phase === "tracing" && this.ejectedEndPoint) {
          this.isDraggingTrace = true;
          this.applyTracePointer(world);
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (this.screen !== "playing" || this.paused || this.services.ui.modalOpen) return;
        if (!pointer.isDown) return;
        const world = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        if (this.isDraggingAim && this.phase === "aiming") {
          if (this.dragStartWorld && Math.hypot(world.x - this.dragStartWorld.x, world.y - this.dragStartWorld.y) > 8) {
            this.dragMoved = true;
          }
          this.updateAimFromPointer(world);
        } else if (this.isDraggingTrace && this.phase === "tracing") {
          this.applyTracePointer(world);
        }
      });
      this.input.on("pointerup", () => {
        if (this.isDraggingAim && this.phase === "aiming") {
          this.isDraggingAim = false;
          if (this.dragMoved) {
            this.launchBinary();
          }
        }
        this.isDraggingTrace = false;
      });
    }
    setupKeyboardInput() {
      const kb = this.input.keyboard;
      if (!kb) return;
      this.cursors = kb.createCursorKeys();
      this.keyW = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W);
      this.keyA = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A);
      this.keyS = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S);
      this.keyD = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D);
      this.keySpace = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE);
      this.keyEnter = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ENTER);
      this.keyR = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.R);
      this.keyT = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.T);
      this.keyJ = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.J);
      kb.on("keydown-SPACE", () => {
        if (this.screen !== "playing" || this.services.ui.modalOpen) return;
        this.services.audio.unlockAndStartBgm();
        if (this.phase === "aiming") {
          this.launchBinary();
        } else if (this.phase === "tracing") {
          this.startAutoTrace();
        }
      });
      kb.on("keydown-ENTER", () => {
        if (this.screen === "title") {
          this.startInvestigation();
          return;
        }
        if (this.services.ui.modalOpen) return;
        if (this.phase === "aiming") {
          this.launchBinary();
        } else if (this.phase === "tracing") {
          this.startAutoTrace();
        }
      });
      kb.on("keydown-R", () => {
        if (this.screen === "playing" && !this.services.ui.modalOpen) {
          this.resetShot();
        }
      });
      kb.on("keydown-T", () => {
        if (this.screen === "playing" && !this.services.ui.modalOpen && this.phase === "tracing") {
          this.startAutoTrace();
        }
      });
      kb.on("keydown-J", () => {
        if (this.screen === "playing") {
          this.services.ui.toggleJournal();
        }
      });
    }
    startInvestigation() {
      if (this.screen === "playing") return;
      this.screen = "playing";
      this.labelSgr.setVisible(true);
      this.labelHills.setVisible(true);
      this.services.audio.unlockAndStartBgm();
      this.services.audio.play("ui_click");
      this.services.ui.showGameplay();
      if (!this.services.storage.data.tutorialDone) {
        this.tutorialStep = 0;
        this.services.ui.setTutorialStep(0);
      } else {
        this.tutorialStep = -1;
        this.services.ui.setTutorialStep(-1);
      }
      this.loadMission(this.missionIndex, false);
    }
    advanceTutorial() {
      this.services.audio.play("ui_click");
      if (this.tutorialStep < 0) return;
      this.tutorialStep++;
      if (this.tutorialStep >= TUTORIAL_STEPS.length) {
        this.completeTutorial();
      } else {
        this.services.ui.setTutorialStep(this.tutorialStep);
      }
    }
    completeTutorial() {
      this.tutorialStep = -1;
      this.services.storage.data.tutorialDone = true;
      this.services.ui.setTutorialStep(-1);
      void this.services.storage.persistNow();
    }
    getCurrentMission() {
      return MISSIONS[this.missionIndex % MISSIONS.length];
    }
    loadMission(index, showToast = false) {
      this.missionIndex = index % MISSIONS.length;
      const mission = this.getCurrentMission();
      this.aimAngleDeg = mission.defaultAimAngleDeg;
      this.aimPower = mission.defaultPower;
      this.resetShot();
      const allDone = this.services.storage.data.completedMissions.length >= MISSIONS.length;
      this.services.ui.updateMission(mission, this.missionIndex, allDone);
      if (showToast) {
        this.services.ui.showToast(`Next Experiment: ${mission.title}`);
      }
    }
    resetShot() {
      const mission = this.getCurrentMission();
      this.phase = "aiming";
      this.phaseTimer = 0;
      this.ejectionKmS = 0;
      this.traceProgress = 0;
      this.autoTracing = false;
      this.isDraggingAim = false;
      this.isDraggingTrace = false;
      this.binaryCenter = { x: mission.spawnPos.x, y: mission.spawnPos.y, vx: 0, vy: 0 };
      this.binaryTrail = [];
      this.capturedStar = null;
      this.ejectedStar = null;
      this.breakupPoint = null;
      this.ejectedEndPoint = null;
      this.labelSpeedTag.setVisible(false);
      this.labelOriginTag.setVisible(false);
      this.starWarmSprite.setVisible(true).setAlpha(1);
      this.starCoolSprite.setVisible(true).setAlpha(1);
      this.recomputePreview();
      this.services.ui.updateTraceBanner(false, 0, 0, 0);
      this.syncHudTelemetry();
    }
    updateAimFromPointer(world) {
      const mission = this.getCurrentMission();
      const dx = world.x - mission.spawnPos.x;
      const dy = world.y - mission.spawnPos.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 16) return;
      this.aimAngleDeg = Math.atan2(dy, dx) * 180 / Math.PI;
      this.aimPower = Math.max(0.18, Math.min(1, (dist - 16) / 210));
      this.recomputePreview();
      if (this.simTime - this.lastAimTickSound > 0.14) {
        this.lastAimTickSound = this.simTime;
        this.services.audio.play("aim_tick", { volume: 0.25, rate: 0.9 + this.aimPower * 0.35 });
      }
    }
    recomputePreview() {
      const mission = this.getCurrentMission();
      this.preview = predictTrajectory(mission.spawnPos, this.aimAngleDeg, this.aimPower, mission);
      this.services?.ui?.updateAimStatus(this.preview.outcome, this.preview.estimatedKmS, this.phase);
    }
    launchAim(angleDeg, power) {
      this.aimAngleDeg = angleDeg;
      this.aimPower = Math.max(0.15, Math.min(1, power));
      this.recomputePreview();
      this.launchBinary();
    }
    launchBinary() {
      if (this.phase !== "aiming") return;
      const mission = this.getCurrentMission();
      const vel = aimVectorFromAnglePower(this.aimAngleDeg, this.aimPower);
      this.binaryCenter = {
        x: mission.spawnPos.x,
        y: mission.spawnPos.y,
        vx: vel.x,
        vy: vel.y
      };
      this.binaryTrail = [{ x: mission.spawnPos.x, y: mission.spawnPos.y }];
      this.phase = "flying";
      this.phaseTimer = 0;
      if (this.tutorialStep === 2) {
        this.completeTutorial();
      }
      this.services.audio.play("launch_whoosh");
      this.services.ui.updateAimStatus("flyby", 0, this.phase);
      navigator.vibrate?.(12);
    }
    startAutoTrace() {
      if (this.phase !== "tracing") return;
      this.autoTracing = true;
      this.services.audio.play("ui_click");
    }
    completeTrace() {
      if (this.phase !== "tracing") return;
      this.traceProgress = 1;
      this.finishTraceLock();
    }
    applyTracePointer(world) {
      if (!this.ejectedEndPoint) return;
      const prog = computeTraceProgress(world, this.ejectedEndPoint);
      if (prog !== null && prog > this.traceProgress) {
        this.traceProgress = prog;
        this.services.ui.updateTraceBanner(true, this.traceProgress, this.ejectionKmS, this.properMotionMasYr);
        if (this.traceProgress >= 0.93) {
          this.finishTraceLock();
        }
      }
    }
    finishTraceLock() {
      if (this.phase !== "tracing") return;
      this.phase = "traced";
      this.autoTracing = false;
      this.traceProgress = 1;
      this.phaseTimer = 0;
      this.services.audio.play("telemetry_lock");
      navigator.vibrate?.(20);
      this.shockwaves.push({
        x: 0,
        y: 0,
        radius: R_HORIZON,
        maxRadius: R_HILLS_OUTER + 55,
        color: 6091444,
        alpha: 0.95
      });
      this.labelOriginTag.setVisible(true);
      this.services.ui.updateTraceBanner(false, 1, this.ejectionKmS, this.properMotionMasYr);
      const save = this.services.storage.data;
      const mission = this.getCurrentMission();
      save.bestVelocityKmS = Math.max(save.bestVelocityKmS, this.ejectionKmS);
      save.tracedCount += 1;
      save.score += Math.round(this.ejectionKmS);
      let unlockedTitle = "";
      const passedMission = this.ejectionKmS >= mission.targetKmS;
      if (passedMission) {
        if (!save.completedMissions.includes(mission.id)) {
          save.completedMissions.push(mission.id);
        }
        if (!save.unlockedLogs.includes(mission.logId)) {
          save.unlockedLogs.push(mission.logId);
          unlockedTitle = "New Field Journal Log Unlocked!";
        }
      }
      this.syncHudTelemetry();
      void this.services.storage.persistNow();
      if (passedMission) {
        this.services.ui.showToast(
          `Origin Confirmed: Sgr A* (${this.ejectionKmS.toLocaleString()} km/s)! ${unlockedTitle}`,
          3400
        );
        if (!this.maybeShowConcept("reverse_telemetry", false)) {
          this.time.delayedCall(2100, () => {
            if (this.phase === "traced") {
              this.loadMission(this.missionIndex + 1, true);
            }
          });
        }
      } else {
        this.services.ui.showToast(
          `Origin Traced (${this.ejectionKmS.toLocaleString()} km/s) \u2014 Aim closer to the inner Tidal Zone for ${mission.targetKmS.toLocaleString()}+ km/s!`,
          3600
        );
        this.time.delayedCall(2400, () => {
          if (this.phase === "traced") {
            this.resetShot();
          }
        });
      }
    }
    onConceptClosed() {
      this.paused = false;
      if (this.resetAfterConcept) {
        this.resetAfterConcept = false;
        this.resetShot();
      } else if (this.phase === "traced") {
        const mission = this.getCurrentMission();
        if (this.ejectionKmS >= mission.targetKmS) {
          this.loadMission(this.missionIndex + 1, true);
        } else {
          this.resetShot();
        }
      }
    }
    maybeShowConcept(id, resetOnClose) {
      const save = this.services.storage.data;
      if (save.seenConcepts.includes(id)) return false;
      save.seenConcepts.push(id);
      void this.services.storage.persistNow();
      this.pendingConcept = id;
      this.resetAfterConcept = resetOnClose;
      this.paused = true;
      this.services.ui.showConcept(id);
      return true;
    }
    syncHudTelemetry() {
      const save = this.services.storage.data;
      this.services.ui.updateTelemetry(
        this.ejectionKmS,
        save.completedMissions.length,
        save.unlockedLogs.length
      );
    }
    setPaused(p) {
      this.paused = p;
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSim(dt);
    }
    /**
     * Deterministic simulation step (also callable via window.game.sim(seconds)).
     */
    stepSim(dt) {
      this.simTime += dt;
      this.sgrSprite.rotation += dt * 0.24;
      if (this.screen === "title") {
        this.demoAngle += dt * 0.65;
        const orbitR = 235;
        const cx = Math.cos(this.demoAngle) * orbitR;
        const cy = Math.sin(this.demoAngle) * orbitR * 0.72;
        this.binaryOrbitAngle += dt * 4.5;
        const sep = 14;
        this.starWarmSprite.setPosition(
          cx + Math.cos(this.binaryOrbitAngle) * sep,
          cy + Math.sin(this.binaryOrbitAngle) * sep
        );
        this.starCoolSprite.setPosition(
          cx - Math.cos(this.binaryOrbitAngle) * sep,
          cy - Math.sin(this.binaryOrbitAngle) * sep
        );
        this.renderAll();
        return;
      }
      if (this.paused || this.services.ui.modalOpen) {
        this.renderAll();
        return;
      }
      this.pollKeyboardAndGamepad(dt);
      this.updatePhysics(dt);
      this.updateParticles(dt);
      this.renderAll();
    }
    pollKeyboardAndGamepad(dt) {
      if (this.phase === "aiming") {
        let changed = false;
        const rotSpeed = 52 * dt;
        const powSpeed = 0.42 * dt;
        if (this.cursors?.left.isDown || this.keyA?.isDown) {
          this.aimAngleDeg -= rotSpeed;
          changed = true;
        }
        if (this.cursors?.right.isDown || this.keyD?.isDown) {
          this.aimAngleDeg += rotSpeed;
          changed = true;
        }
        if (this.cursors?.up.isDown || this.keyW?.isDown) {
          this.aimPower = Math.min(1, this.aimPower + powSpeed);
          changed = true;
        }
        if (this.cursors?.down.isDown || this.keyS?.isDown) {
          this.aimPower = Math.max(0.18, this.aimPower - powSpeed);
          changed = true;
        }
        const pads = navigator.getGamepads?.();
        const pad = pads?.[0];
        if (pad) {
          const ax = pad.axes[0] ?? 0;
          const ay = pad.axes[1] ?? 0;
          if (Math.hypot(ax, ay) > 0.25) {
            this.aimAngleDeg = Math.atan2(ay, ax) * 180 / Math.PI;
            this.aimPower = Math.max(0.2, Math.min(1, Math.hypot(ax, ay)));
            changed = true;
          }
          const launchBtn = Boolean(pad.buttons[0]?.pressed);
          if (launchBtn && !this.gamepadPrevLaunch) {
            this.launchBinary();
          }
          this.gamepadPrevLaunch = launchBtn;
        }
        if (changed) {
          this.recomputePreview();
        }
      }
    }
    updatePhysics(dt) {
      const mission = this.getCurrentMission();
      this.binaryOrbitAngle += dt * (4.2 + (16 - mission.binaryRadius) * 0.25);
      if (this.phase === "aiming") {
        const sep = mission.binaryRadius;
        this.starWarmSprite.setPosition(
          this.binaryCenter.x + Math.cos(this.binaryOrbitAngle) * sep,
          this.binaryCenter.y + Math.sin(this.binaryOrbitAngle) * sep
        );
        this.starCoolSprite.setPosition(
          this.binaryCenter.x - Math.cos(this.binaryOrbitAngle) * sep,
          this.binaryCenter.y - Math.sin(this.binaryOrbitAngle) * sep
        );
        return;
      }
      if (this.phase === "flying") {
        const substeps = 4;
        const subDt = dt / substeps;
        for (let i = 0; i < substeps; i++) {
          const prevDist = Math.hypot(this.binaryCenter.x, this.binaryCenter.y) || 1;
          const prevRdot = (this.binaryCenter.x * this.binaryCenter.vx + this.binaryCenter.y * this.binaryCenter.vy) / prevDist;
          stepGravity(this.binaryCenter, subDt);
          const dist = Math.hypot(this.binaryCenter.x, this.binaryCenter.y) || 1;
          const rdot = (this.binaryCenter.x * this.binaryCenter.vx + this.binaryCenter.y * this.binaryCenter.vy) / dist;
          if (dist <= R_CAPTURE) {
            this.triggerHorizonCapture();
            return;
          }
          if (prevRdot < 0 && rdot >= 0 && dist <= R_HILLS_OUTER) {
            this.triggerHillsBreakup();
            return;
          }
          if (dist > R_WORLD_BOUND + 25 && rdot > 0) {
            this.triggerIntactFlyby();
            return;
          }
        }
        this.binaryTrail.push({ x: this.binaryCenter.x, y: this.binaryCenter.y });
        if (this.binaryTrail.length > 140) this.binaryTrail.shift();
        const sep = mission.binaryRadius;
        this.starWarmSprite.setPosition(
          this.binaryCenter.x + Math.cos(this.binaryOrbitAngle) * sep,
          this.binaryCenter.y + Math.sin(this.binaryOrbitAngle) * sep
        );
        this.starCoolSprite.setPosition(
          this.binaryCenter.x - Math.cos(this.binaryOrbitAngle) * sep,
          this.binaryCenter.y - Math.sin(this.binaryOrbitAngle) * sep
        );
        return;
      }
      if (this.phase === "breakup") {
        this.phaseTimer += dt;
        const substeps = 4;
        const subDt = dt / substeps;
        if (this.capturedStar) {
          for (let i = 0; i < substeps; i++) {
            stepGravity(this.capturedStar, subDt);
            const d = Math.hypot(this.capturedStar.x, this.capturedStar.y);
            if (d < R_CAPTURE + 8) {
              const scale = (R_CAPTURE + 8) / (d || 1);
              this.capturedStar.x *= scale;
              this.capturedStar.y *= scale;
            }
          }
          this.capturedStar.trail.push({ x: this.capturedStar.x, y: this.capturedStar.y });
          if (this.capturedStar.trail.length > 180) this.capturedStar.trail.shift();
          this.starWarmSprite.setPosition(this.capturedStar.x, this.capturedStar.y);
        }
        if (this.ejectedStar) {
          for (let i = 0; i < substeps; i++) {
            this.ejectedStar.x += this.ejectedStar.vx * subDt;
            this.ejectedStar.y += this.ejectedStar.vy * subDt;
          }
          this.ejectedStar.trail.push({ x: this.ejectedStar.x, y: this.ejectedStar.y });
          this.starCoolSprite.setPosition(this.ejectedStar.x, this.ejectedStar.y);
          const midX = this.breakupPoint ? (this.breakupPoint.x + this.ejectedStar.x) * 0.5 : this.ejectedStar.x * 0.7;
          const midY = this.breakupPoint ? (this.breakupPoint.y + this.ejectedStar.y) * 0.5 : this.ejectedStar.y * 0.7;
          this.labelSpeedTag.setPosition(midX, midY - 12).setText(`${this.ejectionKmS.toLocaleString()} km/s`).setVisible(true);
          this.sparks.push({
            x: this.ejectedStar.x + (Math.random() - 0.5) * 6,
            y: this.ejectedStar.y + (Math.random() - 0.5) * 6,
            vx: -this.ejectedStar.vx * 0.12 + (Math.random() - 0.5) * 35,
            vy: -this.ejectedStar.vy * 0.12 + (Math.random() - 0.5) * 35,
            life: 0.48,
            maxLife: 0.48,
            size: 2.6 + Math.random() * 2.2,
            color: Math.random() > 0.35 ? 16777215 : 8317183
          });
          const dist = Math.hypot(this.ejectedStar.x, this.ejectedStar.y);
          if (dist >= R_TELEMETRY_EDGE || this.phaseTimer > 1.75) {
            this.enterTracingPhase();
          }
        }
        return;
      }
      if (this.phase === "tracing" || this.phase === "traced") {
        if (this.capturedStar) {
          const substeps = 3;
          const subDt = dt / substeps;
          for (let i = 0; i < substeps; i++) {
            stepGravity(this.capturedStar, subDt);
            const d = Math.hypot(this.capturedStar.x, this.capturedStar.y);
            if (d < R_CAPTURE + 8) {
              const scale = (R_CAPTURE + 8) / (d || 1);
              this.capturedStar.x *= scale;
              this.capturedStar.y *= scale;
            }
          }
          this.capturedStar.trail.push({ x: this.capturedStar.x, y: this.capturedStar.y });
          if (this.capturedStar.trail.length > 180) this.capturedStar.trail.shift();
          this.starWarmSprite.setPosition(this.capturedStar.x, this.capturedStar.y);
        }
        if (this.phase === "tracing" && this.autoTracing) {
          this.traceProgress = Math.min(1, this.traceProgress + dt * 1.18);
          this.services.ui.updateTraceBanner(
            true,
            this.traceProgress,
            this.ejectionKmS,
            this.properMotionMasYr
          );
          if (this.traceProgress >= 1) {
            this.finishTraceLock();
          }
        }
        return;
      }
      if (this.phase === "captured" || this.phase === "flyby") {
        this.phaseTimer += dt;
        if (this.phase === "captured") {
          const shrink = Math.max(0, 1 - this.phaseTimer * 2.2);
          this.starWarmSprite.setAlpha(shrink);
          this.starCoolSprite.setAlpha(shrink);
        }
        if (this.phaseTimer > 1.35 && !this.services.ui.modalOpen) {
          this.resetShot();
        }
      }
    }
    triggerHillsBreakup() {
      const mission = this.getCurrentMission();
      const result = resolveHillsBreakup(this.binaryCenter, mission);
      this.capturedStar = result.captured;
      this.ejectedStar = result.ejected;
      this.ejectionKmS = result.ejectionKmS;
      this.properMotionMasYr = result.properMotionMasYr;
      this.originErrorPc = result.originErrorPc;
      this.breakupPoint = { x: this.binaryCenter.x, y: this.binaryCenter.y };
      this.phase = "breakup";
      this.phaseTimer = 0;
      this.services.audio.play("tidal_breakup");
      this.services.audio.play("hypervelocity_whoosh", { volume: 0.72 });
      this.cameras.main.shake(210, 6e-3);
      navigator.vibrate?.(25);
      this.shockwaves.push({
        x: this.breakupPoint.x,
        y: this.breakupPoint.y,
        radius: 10,
        maxRadius: 110,
        color: 16777215,
        alpha: 0.95
      });
      for (let i = 0; i < 24; i++) {
        const a = i / 24 * Math.PI * 2;
        const spd = 65 + Math.random() * 140;
        this.sparks.push({
          x: this.breakupPoint.x,
          y: this.breakupPoint.y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 0.65,
          maxLife: 0.65,
          size: 3 + Math.random() * 2,
          color: i % 2 === 0 ? 16777215 : 16760412
        });
      }
      this.syncHudTelemetry();
      if (!this.maybeShowConcept("tidal_breakup", false) && this.ejectionKmS >= 1e3) {
        this.maybeShowConcept("hypervelocity_star", false);
      }
    }
    enterTracingPhase() {
      if (!this.ejectedStar) return;
      this.phase = "tracing";
      this.ejectedEndPoint = { x: this.ejectedStar.x, y: this.ejectedStar.y };
      this.traceProgress = 0;
      this.autoTracing = false;
      this.services.ui.updateTraceBanner(
        true,
        0,
        this.ejectionKmS,
        this.properMotionMasYr
      );
    }
    triggerHorizonCapture() {
      this.phase = "captured";
      this.phaseTimer = 0;
      this.services.audio.play("horizon_capture");
      this.cameras.main.shake(260, 9e-3);
      navigator.vibrate?.(35);
      this.shockwaves.push({
        x: 0,
        y: 0,
        radius: R_CAPTURE,
        maxRadius: 14,
        color: 16739194,
        alpha: 0.9
      });
      const save = this.services.storage.data;
      if (!save.unlockedLogs.includes("log_event_horizon")) {
        save.unlockedLogs.push("log_event_horizon");
        this.syncHudTelemetry();
        void this.services.storage.persistNow();
      }
      if (!this.maybeShowConcept("horizon_capture", true)) {
        this.services.ui.showToast("Horizon Capture! Aim wider to skim the glowing Tidal Breakup Radius.");
      }
    }
    triggerIntactFlyby() {
      this.phase = "flyby";
      this.phaseTimer = 0;
      const save = this.services.storage.data;
      if (!save.unlockedLogs.includes("log_intact_flyby")) {
        save.unlockedLogs.push("log_intact_flyby");
        this.syncHudTelemetry();
        void this.services.storage.persistNow();
      }
      if (!this.maybeShowConcept("intact_flyby", true)) {
        this.services.ui.showToast("Intact Flyby! Aim closer inside the dashed Tidal Breakup Radius.");
      }
    }
    updateParticles(dt) {
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const p = this.sparks[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const s = this.shockwaves[i];
        s.radius += (s.maxRadius - s.radius) * Math.min(1, dt * 6.5);
        s.alpha -= dt * 1.45;
        if (s.alpha <= 0.02) {
          this.shockwaves.splice(i, 1);
        }
      }
    }
    renderAll() {
      this.renderBackgroundStars();
      this.renderRingsAndGuides();
      this.renderTrailsAndTelemetry();
      this.renderEffects();
    }
    renderBackgroundStars() {
      const g = this.bgGraphics;
      g.clear();
      for (const st of this.twinkleStars) {
        const alpha = 0.22 + 0.45 * (0.5 + 0.5 * Math.sin(this.simTime * st.speed + st.phase));
        g.fillStyle(14412542, alpha);
        g.fillCircle(st.x, st.y, st.size);
      }
    }
    renderRingsAndGuides() {
      const g = this.ringGraphics;
      g.clear();
      g.lineStyle(1, 3886476, 0.28);
      g.strokeCircle(0, 0, R_TELEMETRY_EDGE);
      const pulse = 0.5 + 0.5 * Math.sin(this.simTime * 2.4);
      const hillsHighlight = this.tutorialStep === 1 ? 0.22 + pulse * 0.12 : 0.07 + pulse * 0.04;
      g.lineStyle(R_HILLS_OUTER - R_CAPTURE, 3718648, hillsHighlight);
      g.strokeCircle(0, 0, (R_HILLS_OUTER + R_CAPTURE) * 0.5);
      const dashCount = 44;
      const rotOffset = this.simTime * 0.12;
      const ringAlpha = this.tutorialStep === 1 ? 0.95 : 0.72;
      g.lineStyle(this.tutorialStep === 1 ? 3.2 : 2.2, 6087167, ringAlpha);
      for (let i = 0; i < dashCount; i++) {
        const a0 = rotOffset + i / dashCount * Math.PI * 2;
        const a1 = a0 + Math.PI * 2 / (dashCount * 1.85);
        g.beginPath();
        g.arc(0, 0, R_HILLS_RING, a0, a1, false);
        g.strokePath();
      }
      g.fillStyle(197642, 0.98);
      g.fillCircle(0, 0, R_HORIZON);
      g.lineStyle(this.tutorialStep === 0 ? 3.5 : 2, 16760412, 0.85);
      g.strokeCircle(0, 0, R_HORIZON + 1);
      if (this.screen === "playing" && this.phase === "aiming") {
        const m = this.getCurrentMission();
        const ringColor = this.tutorialStep === 2 ? 6091444 : 6087167;
        g.lineStyle(1.6, ringColor, 0.45 + pulse * 0.3);
        g.strokeCircle(m.spawnPos.x, m.spawnPos.y, m.binaryRadius + 16 + pulse * 4);
        g.lineStyle(1, 16777215, 0.25);
        g.strokeCircle(m.spawnPos.x, m.spawnPos.y, m.binaryRadius);
      }
    }
    renderTrailsAndTelemetry() {
      const g = this.trailGraphics;
      g.clear();
      if (this.screen === "playing" && this.phase === "aiming" && this.preview) {
        const m = this.getCurrentMission();
        const color = this.preview.outcome === "tidal" ? 6091444 : this.preview.outcome === "horizon" ? 16739194 : 8038655;
        const pts = this.preview.points;
        for (let i = 0; i < pts.length - 1; i++) {
          if (i % 2 === 1) continue;
          const alpha = Math.max(0.15, 0.9 - i / pts.length * 0.7);
          g.lineStyle(2.6, color, alpha);
          g.beginPath();
          g.moveTo(pts[i].x, pts[i].y);
          g.lineTo(pts[i + 1].x, pts[i + 1].y);
          g.strokePath();
        }
        if (this.preview.outcome === "tidal" && pts.length > 0) {
          const last = pts[pts.length - 1];
          g.fillStyle(6091444, 0.92);
          g.fillCircle(last.x, last.y, 6);
          g.lineStyle(2, 16777215, 0.7);
          g.strokeCircle(last.x, last.y, 11);
        }
        const rad = this.aimAngleDeg * Math.PI / 180;
        const arrowLen = 42 + this.aimPower * 76;
        const tipX = m.spawnPos.x + Math.cos(rad) * arrowLen;
        const tipY = m.spawnPos.y + Math.sin(rad) * arrowLen;
        g.lineStyle(3, 16777215, 0.85);
        g.beginPath();
        g.moveTo(m.spawnPos.x, m.spawnPos.y);
        g.lineTo(tipX, tipY);
        g.strokePath();
        const headLen = 11;
        g.fillStyle(color, 0.95);
        g.fillTriangle(
          tipX,
          tipY,
          tipX - Math.cos(rad - 0.45) * headLen,
          tipY - Math.sin(rad - 0.45) * headLen,
          tipX - Math.cos(rad + 0.45) * headLen,
          tipY - Math.sin(rad + 0.45) * headLen
        );
      }
      if (this.binaryTrail.length > 1) {
        g.lineStyle(2.2, 9222399, 0.45);
        g.beginPath();
        g.moveTo(this.binaryTrail[0].x, this.binaryTrail[0].y);
        for (let i = 1; i < this.binaryTrail.length; i++) {
          g.lineTo(this.binaryTrail[i].x, this.binaryTrail[i].y);
        }
        g.strokePath();
      }
      if (this.capturedStar && this.capturedStar.trail.length > 1) {
        const tr = this.capturedStar.trail;
        for (let i = 1; i < tr.length; i++) {
          const alpha = i / tr.length * 0.78;
          g.lineStyle(2.6, 16760412, alpha);
          g.beginPath();
          g.moveTo(tr[i - 1].x, tr[i - 1].y);
          g.lineTo(tr[i].x, tr[i].y);
          g.strokePath();
        }
      }
      if (this.ejectedStar && this.ejectedStar.trail.length > 1) {
        const tr = this.ejectedStar.trail;
        g.lineStyle(11, 6087167, 0.24);
        g.beginPath();
        g.moveTo(tr[0].x, tr[0].y);
        for (let i = 1; i < tr.length; i++) g.lineTo(tr[i].x, tr[i].y);
        g.strokePath();
        g.lineStyle(5.5, 14743551, 0.65);
        g.beginPath();
        g.moveTo(tr[0].x, tr[0].y);
        for (let i = 1; i < tr.length; i++) g.lineTo(tr[i].x, tr[i].y);
        g.strokePath();
        g.lineStyle(2.4, 16777215, 1);
        g.beginPath();
        g.moveTo(tr[0].x, tr[0].y);
        for (let i = 1; i < tr.length; i++) g.lineTo(tr[i].x, tr[i].y);
        g.strokePath();
      }
      if ((this.phase === "tracing" || this.phase === "traced") && this.ejectedEndPoint) {
        const sx = this.ejectedEndPoint.x;
        const sy = this.ejectedEndPoint.y;
        const nodes = 8;
        for (let i = 0; i <= nodes; i++) {
          const t = i / nodes;
          const nx = sx * (1 - t);
          const ny = sy * (1 - t);
          const locked = t <= this.traceProgress;
          g.fillStyle(locked ? 6091444 : 16760412, locked ? 0.95 : 0.65);
          g.fillCircle(nx, ny, locked ? 5.5 : 4);
        }
        if (this.traceProgress > 0.01) {
          const curX = sx * (1 - this.traceProgress);
          const curY = sy * (1 - this.traceProgress);
          g.lineStyle(6, 6091444, 0.35);
          g.beginPath();
          g.moveTo(sx, sy);
          g.lineTo(curX, curY);
          g.strokePath();
          g.lineStyle(2.8, 6091444, 1);
          g.beginPath();
          g.moveTo(sx, sy);
          g.lineTo(curX, curY);
          g.strokePath();
        }
      }
    }
    renderEffects() {
      const g = this.fxGraphics;
      g.clear();
      for (const p of this.sparks) {
        const alpha = Math.max(0, p.life / p.maxLife);
        g.fillStyle(p.color, alpha);
        g.fillCircle(p.x, p.y, p.size * alpha);
      }
      for (const s of this.shockwaves) {
        g.lineStyle(3, s.color, Math.max(0, s.alpha));
        g.strokeCircle(s.x, s.y, s.radius);
      }
    }
    getStateSnapshot() {
      const save = this.services?.storage?.data;
      return {
        screen: this.screen,
        phase: this.phase,
        score: save?.score ?? 0,
        lives: 3,
        missionIndex: this.missionIndex,
        ejectionKmS: this.ejectionKmS,
        bestVelocityKmS: save?.bestVelocityKmS ?? 0,
        tracedCount: save?.tracedCount ?? 0,
        unlockedLogsCount: save?.unlockedLogs.length ?? 0,
        traceProgress: this.traceProgress,
        tutorialStep: this.tutorialStep,
        player: {
          x: Math.round(this.binaryCenter.x),
          y: Math.round(this.binaryCenter.y),
          aimAngleDeg: Math.round(this.aimAngleDeg),
          power: Number(this.aimPower.toFixed(2))
        }
      };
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
  var AUDIO_MANIFEST = {
    bgm: "assets/audio/cosmic_bgm.mp3",
    ui_click: "assets/audio/ui_click.wav",
    aim_tick: "assets/audio/aim_tick.wav",
    launch_whoosh: "assets/audio/launch_whoosh.wav",
    tidal_breakup: "assets/audio/tidal_breakup.wav",
    hypervelocity_whoosh: "assets/audio/hypervelocity_whoosh.wav",
    telemetry_lock: "assets/audio/telemetry_lock.wav",
    horizon_capture: "assets/audio/horizon_capture.wav"
  };
  var GameAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "binary_slingshot_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load(AUDIO_MANIFEST);
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    play(key, opts) {
      this.manager.playSfx(key, opts);
    }
    toggleMute() {
      const muted = this.manager.toggleMute();
      if (!muted && !this.bgmStarted) {
        this.unlockAndStartBgm();
      }
      return muted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/systems/storage.ts
  var SAVE_KEY = "binary_slingshot_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedLogs: [],
    completedMissions: [],
    seenConcepts: [],
    bestVelocityKmS: 0,
    tracedCount: 0,
    score: 0,
    tutorialDone: false
  };
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const obj = raw;
    return {
      schemaVersion: 1,
      unlockedLogs: Array.isArray(obj.unlockedLogs) ? obj.unlockedLogs.filter((x) => typeof x === "string") : [],
      completedMissions: Array.isArray(obj.completedMissions) ? obj.completedMissions.filter((x) => Number.isFinite(x)) : [],
      seenConcepts: Array.isArray(obj.seenConcepts) ? obj.seenConcepts.filter((x) => typeof x === "string") : [],
      bestVelocityKmS: Number.isFinite(obj.bestVelocityKmS) ? Math.max(0, obj.bestVelocityKmS) : 0,
      tracedCount: Number.isFinite(obj.tracedCount) ? Math.max(0, obj.tracedCount) : 0,
      score: Number.isFinite(obj.score) ? Math.max(0, obj.score) : 0,
      tutorialDone: Boolean(obj.tutorialDone)
    };
  }
  var GameStorage = class {
    data = structuredClone(DEFAULT_SAVE);
    unsubscribeAutoSave = null;
    async hydrate() {
      const raw = await loadState(SAVE_KEY, null);
      this.data = sanitizeSave(raw);
      return this.data;
    }
    startAutoSave() {
      if (this.unsubscribeAutoSave) return;
      this.unsubscribeAutoSave = registerAutoSave(() => this.data, {
        key: SAVE_KEY,
        intervalMs: 12e3
      });
    }
    async persistNow() {
      await saveState(SAVE_KEY, this.data);
    }
    dispose() {
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
    }
  };

  // src/systems/ui.ts
  var UIController = class {
    callbacks;
    isCoarsePointer;
    titleScreen = document.getElementById("title-screen");
    btnStart = document.getElementById("btn-start");
    titleHint = document.getElementById("title-hint");
    uiOverlay = document.getElementById("ui-overlay");
    hudMissionLabel = document.getElementById("hud-mission-label");
    hudMissionTitle = document.getElementById("hud-mission-title");
    hudMissionGoal = document.getElementById("hud-mission-goal");
    hudSpeed = document.getElementById("hud-speed");
    hudTraced = document.getElementById("hud-traced");
    btnJournal = document.getElementById("btn-journal");
    journalCount = document.getElementById("journal-count");
    btnReset = document.getElementById("btn-reset");
    btnMute = document.getElementById("btn-mute");
    tutorialBanner = document.getElementById("tutorial-banner");
    tutStepLabel = document.getElementById("tut-step-label");
    tutBody = document.getElementById("tut-body");
    btnTutSkip = document.getElementById("btn-tut-skip");
    btnTutNext = document.getElementById("btn-tut-next");
    traceBanner = document.getElementById("trace-banner");
    traceTitle = document.getElementById("trace-title");
    traceBody = document.getElementById("trace-body");
    traceBarFill = document.getElementById("trace-bar-fill");
    btnAutoTrace = document.getElementById("btn-auto-trace");
    aimStrip = document.getElementById("aim-strip");
    aimHintText = document.getElementById("aim-hint-text");
    aimStatusText = document.getElementById("aim-status-text");
    toast = document.getElementById("toast");
    toastTimer = null;
    conceptModal = document.getElementById("concept-modal");
    conceptEyebrow = document.getElementById("concept-eyebrow");
    conceptTitle = document.getElementById("concept-title");
    conceptSummary = document.getElementById("concept-summary");
    conceptVocab = document.getElementById("concept-vocab");
    conceptRealWorld = document.getElementById("concept-realworld");
    btnConceptClose = document.getElementById("btn-concept-close");
    journalModal = document.getElementById("journal-modal");
    journalList = document.getElementById("journal-list");
    journalStats = document.getElementById("journal-stats");
    btnJournalClose = document.getElementById("btn-journal-close");
    btnJournalDone = document.getElementById("btn-journal-done");
    modalOpen = false;
    journalOpen = false;
    conceptOpen = false;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.isCoarsePointer = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      this.bindEvents();
      this.updateDeviceCopy();
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        if (this.btnStart.disabled) return;
        this.callbacks.onStart();
      });
      this.btnReset.addEventListener("click", () => this.callbacks.onReset());
      this.btnMute.addEventListener("click", () => {
        const muted = this.callbacks.onToggleMute();
        this.setMutedLabel(muted);
      });
      this.btnTutNext.addEventListener("click", () => this.callbacks.onTutorialNext());
      this.btnTutSkip.addEventListener("click", () => this.callbacks.onTutorialSkip());
      this.btnAutoTrace.addEventListener("click", () => this.callbacks.onAutoTrace());
      this.btnConceptClose.addEventListener("click", () => {
        this.hideConcept();
        this.callbacks.onConceptClosed();
      });
      this.btnJournal.addEventListener("click", () => this.openJournal());
      this.btnJournalClose.addEventListener("click", () => this.closeJournal());
      this.btnJournalDone.addEventListener("click", () => this.closeJournal());
    }
    updateDeviceCopy() {
      if (this.isCoarsePointer) {
        this.titleHint.textContent = "Drag to aim binary stars \u2022 Trace hypervelocity streaks back to Sgr A*";
        this.aimHintText.textContent = "Drag from the binary pair to aim into the Tidal Breakup Radius";
      } else {
        this.titleHint.textContent = "Drag to aim (or Arrows + Space) \u2022 Trace hypervelocity streaks back to Sgr A*";
        this.aimHintText.textContent = "Drag from binary pair to aim (or Arrows + Space to launch)";
      }
    }
    setReady() {
      this.btnStart.disabled = false;
    }
    showTitle() {
      this.titleScreen.classList.remove("hidden");
      this.uiOverlay.classList.add("hidden");
    }
    showGameplay() {
      this.titleScreen.classList.add("hidden");
      this.uiOverlay.classList.remove("hidden");
    }
    setMutedLabel(muted) {
      this.btnMute.textContent = muted ? "Sound: Off" : "Sound: On";
    }
    updateMission(mission, missionIndex, allComplete) {
      if (allComplete) {
        this.hudMissionLabel.textContent = "Free Lab \u2022 All Missions Complete";
        this.hudMissionTitle.textContent = mission.title;
        this.hudMissionGoal.textContent = "Experiment freely or aim for new personal hypervelocity records!";
      } else {
        this.hudMissionLabel.textContent = `Mission ${missionIndex + 1} of ${MISSIONS.length}`;
        this.hudMissionTitle.textContent = mission.title;
        this.hudMissionGoal.textContent = mission.goalText;
      }
    }
    updateTelemetry(ejectionKmS, tracedCount, unlockedLogsCount) {
      this.hudSpeed.textContent = ejectionKmS > 0 ? `${ejectionKmS.toLocaleString()} km/s` : "0 km/s";
      this.hudSpeed.classList.toggle("hvs", ejectionKmS >= 1e3);
      this.hudTraced.textContent = `${tracedCount} / ${MISSIONS.length}`;
      this.journalCount.textContent = String(unlockedLogsCount);
    }
    updateAimStatus(outcome, estimatedKmS, phase) {
      if (phase !== "aiming") {
        this.aimStrip.classList.add("hidden");
        return;
      }
      this.aimStrip.classList.remove("hidden");
      if (outcome === "tidal") {
        this.aimStatusText.innerHTML = `<strong style="color:var(--accent-success)">Tidal Sweet Spot (~${estimatedKmS.toLocaleString()} km/s)</strong>`;
      } else if (outcome === "horizon") {
        this.aimStatusText.innerHTML = `<strong style="color:var(--accent-danger)">Warning: Event Horizon Capture</strong>`;
      } else {
        this.aimStatusText.innerHTML = `<strong style="color:var(--accent-cyan)">Outside Hills Radius (Intact Flyby)</strong>`;
      }
    }
    setTutorialStep(stepIndex) {
      if (stepIndex < 0 || stepIndex >= TUTORIAL_STEPS.length) {
        this.tutorialBanner.classList.add("hidden");
        return;
      }
      const step = TUTORIAL_STEPS[stepIndex];
      this.tutStepLabel.textContent = step.title;
      this.tutBody.textContent = step.body;
      this.btnTutNext.textContent = stepIndex === TUTORIAL_STEPS.length - 1 ? "Start Aiming" : "Next";
      this.tutorialBanner.classList.remove("hidden");
    }
    updateTraceBanner(visible, progress, ejectionKmS, properMotionMasYr) {
      if (!visible) {
        this.traceBanner.classList.add("hidden");
        return;
      }
      this.traceBanner.classList.remove("hidden");
      const pct = Math.round(Math.max(0, Math.min(1, progress)) * 100);
      this.traceBarFill.style.width = `${pct}%`;
      this.traceTitle.textContent = `Reverse Telemetry \u2022 ${ejectionKmS.toLocaleString()} km/s \u2022 ${pct}% Locked`;
      this.traceBody.textContent = `Proper Motion: ${properMotionMasYr} mas/yr \u2014 Drag along the white streak back to Sagittarius A* or tap Auto-Trace.`;
    }
    showConcept(id) {
      const content = CONCEPTS[id];
      if (!content) return;
      this.conceptEyebrow.textContent = content.eyebrow;
      this.conceptTitle.textContent = content.title;
      this.conceptSummary.textContent = content.summary;
      this.conceptVocab.textContent = content.vocab;
      this.conceptRealWorld.textContent = content.realWorld;
      this.conceptModal.classList.remove("hidden");
      this.conceptOpen = true;
      this.syncModalState();
    }
    hideConcept() {
      this.conceptModal.classList.add("hidden");
      this.conceptOpen = false;
      this.syncModalState();
    }
    renderJournal(save) {
      this.journalList.innerHTML = "";
      for (const entry of JOURNAL_ENTRIES) {
        const unlocked = save.unlockedLogs.includes(entry.id);
        const card = document.createElement("div");
        card.className = unlocked ? "journal-entry" : "journal-entry locked";
        const head = document.createElement("div");
        head.className = "journal-entry-head";
        const title = document.createElement("div");
        title.className = "journal-entry-title";
        title.textContent = entry.title;
        const tag = document.createElement("span");
        tag.className = unlocked ? "journal-tag" : "journal-tag locked";
        tag.textContent = unlocked ? "Unlocked" : "Locked";
        head.appendChild(title);
        head.appendChild(tag);
        card.appendChild(head);
        const body = document.createElement("div");
        body.style.fontSize = "14px";
        body.style.lineHeight = "1.45";
        body.textContent = unlocked ? entry.summary : entry.unlockHint;
        card.appendChild(body);
        if (unlocked) {
          const meta = document.createElement("div");
          meta.className = "journal-meta";
          meta.textContent = `${entry.year} \u2014 ${entry.workflow}`;
          card.appendChild(meta);
        }
        this.journalList.appendChild(card);
      }
      this.journalStats.textContent = `Best Speed: ${save.bestVelocityKmS.toLocaleString()} km/s \u2022 Logs: ${save.unlockedLogs.length}/${JOURNAL_ENTRIES.length}`;
    }
    openJournal() {
      this.journalModal.classList.remove("hidden");
      this.journalOpen = true;
      this.syncModalState();
      this.callbacks.onJournalToggled(true);
    }
    closeJournal() {
      this.journalModal.classList.add("hidden");
      this.journalOpen = false;
      this.syncModalState();
      this.callbacks.onJournalToggled(false);
    }
    toggleJournal() {
      if (this.journalOpen) {
        this.closeJournal();
      } else {
        this.openJournal();
      }
    }
    showToast(message, durationMs = 2800) {
      this.toast.textContent = message;
      this.toast.classList.remove("hidden");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.toast.classList.add("hidden");
        this.toastTimer = null;
      }, durationMs);
    }
    syncModalState() {
      this.modalOpen = this.conceptOpen || this.journalOpen;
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
    const audio = new GameAudio();
    const storage = new GameStorage();
    await storage.hydrate();
    storage.startAutoSave();
    void audio.preload();
    const scene = new ObservatoryScene();
    const ui = new UIController({
      onStart: () => scene.startInvestigation(),
      onReset: () => {
        audio.play("ui_click");
        scene.resetShot();
      },
      onToggleMute: () => audio.toggleMute(),
      onTutorialNext: () => scene.advanceTutorial(),
      onTutorialSkip: () => {
        audio.play("ui_click");
        scene.completeTutorial();
      },
      onAutoTrace: () => scene.startAutoTrace(),
      onConceptClosed: () => {
        audio.play("ui_click");
        scene.onConceptClosed();
      },
      onJournalToggled: (open) => {
        audio.play("ui_click");
        if (open) {
          ui.renderJournal(storage.data);
        }
        scene.setPaused(open);
      }
    });
    ui.setMutedLabel(audio.isMuted());
    ui.showTitle();
    scene.attachServices({
      audio,
      storage,
      ui,
      onReady: () => {
        ui.setReady();
      }
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      backgroundColor: "#090b1a",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      scene.setPaused(true);
    });
    game.canvas?.addEventListener("webglcontextrestored", () => {
      scene.setPaused(false);
    });
    window.game = {
      get state() {
        return scene.getStateSnapshot();
      },
      sim(seconds) {
        const clamped = Math.max(0, Math.min(30, Number(seconds) || 0));
        const step = 1 / 60;
        let remaining = clamped;
        while (remaining > 1e-4) {
          const dt = Math.min(step, remaining);
          scene.stepSim(dt);
          remaining -= dt;
        }
      },
      pause() {
        scene.setPaused(true);
      },
      resume() {
        scene.setPaused(false);
      },
      launchAim(angleDeg, power) {
        scene.launchAim(angleDeg, power);
      },
      completeTrace() {
        scene.completeTrace();
      },
      resetShot() {
        scene.resetShot();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUhQSVFBOC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvT2JzZXJ2YXRvcnlTY2VuZS50cyIsICIuLi9zcmMvZGF0YS9lZHVjYXRpb24udHMiLCAiLi4vc3JjL3N5c3RlbXMvcGh5c2ljcy50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL3N5c3RlbXMvYXVkaW8udHMiLCAiLi4vc3JjL3N5c3RlbXMvc3RvcmFnZS50cyIsICIuLi9zcmMvc3lzdGVtcy91aS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBPYnNlcnZhdG9yeVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvT2JzZXJ2YXRvcnlTY2VuZSc7XG5pbXBvcnQgeyBHYW1lQXVkaW8gfSBmcm9tICcuL3N5c3RlbXMvYXVkaW8nO1xuaW1wb3J0IHsgR2FtZVN0b3JhZ2UgfSBmcm9tICcuL3N5c3RlbXMvc3RvcmFnZSc7XG5pbXBvcnQgeyBVSUNvbnRyb2xsZXIgfSBmcm9tICcuL3N5c3RlbXMvdWknO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIEVuc3VyZSBvZmZsaW5lIENoYWtyYVBldGNoIGZvbnQgaXMgbG9hZGVkIGJlZm9yZSBjYW52YXMgdGV4dCByZW5kZXJzXG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBDb250aW51ZSB3aXRoIGZhbGxiYWNrIGlmIGZvbnRzIEFQSSByZWplY3RzXG4gICAgfVxuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgR2FtZUF1ZGlvKCk7XG4gIGNvbnN0IHN0b3JhZ2UgPSBuZXcgR2FtZVN0b3JhZ2UoKTtcbiAgYXdhaXQgc3RvcmFnZS5oeWRyYXRlKCk7XG4gIHN0b3JhZ2Uuc3RhcnRBdXRvU2F2ZSgpO1xuICB2b2lkIGF1ZGlvLnByZWxvYWQoKTtcblxuICBjb25zdCBzY2VuZSA9IG5ldyBPYnNlcnZhdG9yeVNjZW5lKCk7XG5cbiAgY29uc3QgdWkgPSBuZXcgVUlDb250cm9sbGVyKHtcbiAgICBvblN0YXJ0OiAoKSA9PiBzY2VuZS5zdGFydEludmVzdGlnYXRpb24oKSxcbiAgICBvblJlc2V0OiAoKSA9PiB7XG4gICAgICBhdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgc2NlbmUucmVzZXRTaG90KCk7XG4gICAgfSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IGF1ZGlvLnRvZ2dsZU11dGUoKSxcbiAgICBvblR1dG9yaWFsTmV4dDogKCkgPT4gc2NlbmUuYWR2YW5jZVR1dG9yaWFsKCksXG4gICAgb25UdXRvcmlhbFNraXA6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICBzY2VuZS5jb21wbGV0ZVR1dG9yaWFsKCk7XG4gICAgfSxcbiAgICBvbkF1dG9UcmFjZTogKCkgPT4gc2NlbmUuc3RhcnRBdXRvVHJhY2UoKSxcbiAgICBvbkNvbmNlcHRDbG9zZWQ6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICBzY2VuZS5vbkNvbmNlcHRDbG9zZWQoKTtcbiAgICB9LFxuICAgIG9uSm91cm5hbFRvZ2dsZWQ6IChvcGVuOiBib29sZWFuKSA9PiB7XG4gICAgICBhdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgaWYgKG9wZW4pIHtcbiAgICAgICAgdWkucmVuZGVySm91cm5hbChzdG9yYWdlLmRhdGEpO1xuICAgICAgfVxuICAgICAgc2NlbmUuc2V0UGF1c2VkKG9wZW4pO1xuICAgIH0sXG4gIH0pO1xuXG4gIHVpLnNldE11dGVkTGFiZWwoYXVkaW8uaXNNdXRlZCgpKTtcbiAgdWkuc2hvd1RpdGxlKCk7XG5cbiAgc2NlbmUuYXR0YWNoU2VydmljZXMoe1xuICAgIGF1ZGlvLFxuICAgIHN0b3JhZ2UsXG4gICAgdWksXG4gICAgb25SZWFkeTogKCkgPT4ge1xuICAgICAgdWkuc2V0UmVhZHkoKTtcbiAgICB9LFxuICB9KTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwOTBiMWEnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICBzY2VuZS5zZXRQYXVzZWQodHJ1ZSk7XG4gIH0pO1xuICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0cmVzdG9yZWQnLCAoKSA9PiB7XG4gICAgc2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgZGVidWcvcGxheXRlc3QgaGFuZGxlIG9uIHdpbmRvdy5nYW1lXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBzY2VuZS5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMzAsIE51bWJlcihzZWNvbmRzKSB8fCAwKSk7XG4gICAgICBjb25zdCBzdGVwID0gMSAvIDYwO1xuICAgICAgbGV0IHJlbWFpbmluZyA9IGNsYW1wZWQ7XG4gICAgICB3aGlsZSAocmVtYWluaW5nID4gMC4wMDAxKSB7XG4gICAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oc3RlcCwgcmVtYWluaW5nKTtcbiAgICAgICAgc2NlbmUuc3RlcFNpbShkdCk7XG4gICAgICAgIHJlbWFpbmluZyAtPSBkdDtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIGxhdW5jaEFpbShhbmdsZURlZzogbnVtYmVyLCBwb3dlcjogbnVtYmVyKSB7XG4gICAgICBzY2VuZS5sYXVuY2hBaW0oYW5nbGVEZWcsIHBvd2VyKTtcbiAgICB9LFxuICAgIGNvbXBsZXRlVHJhY2UoKSB7XG4gICAgICBzY2VuZS5jb21wbGV0ZVRyYWNlKCk7XG4gICAgfSxcbiAgICByZXNldFNob3QoKSB7XG4gICAgICBzY2VuZS5yZXNldFNob3QoKTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IE1JU1NJT05TLCBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4uL2RhdGEvZWR1Y2F0aW9uJztcbmltcG9ydCB0eXBlIHsgR2FtZUF1ZGlvIH0gZnJvbSAnLi4vc3lzdGVtcy9hdWRpbyc7XG5pbXBvcnQge1xuICBhaW1WZWN0b3JGcm9tQW5nbGVQb3dlcixcbiAgY29tcHV0ZVRyYWNlUHJvZ3Jlc3MsXG4gIHByZWRpY3RUcmFqZWN0b3J5LFxuICBSX0NBUFRVUkUsXG4gIFJfSElMTFNfT1VURVIsXG4gIFJfSElMTFNfUklORyxcbiAgUl9IT1JJWk9OLFxuICBSX1RFTEVNRVRSWV9FREdFLFxuICBSX1dPUkxEX0JPVU5ELFxuICByZXNvbHZlSGlsbHNCcmVha3VwLFxuICBzdGVwR3Jhdml0eSxcbiAgdHlwZSBTdGFyQm9keSxcbn0gZnJvbSAnLi4vc3lzdGVtcy9waHlzaWNzJztcbmltcG9ydCB0eXBlIHsgR2FtZVN0b3JhZ2UgfSBmcm9tICcuLi9zeXN0ZW1zL3N0b3JhZ2UnO1xuaW1wb3J0IHR5cGUgeyBVSUNvbnRyb2xsZXIgfSBmcm9tICcuLi9zeXN0ZW1zL3VpJztcbmltcG9ydCB0eXBlIHtcbiAgQ29uY2VwdElkLFxuICBHYW1lU2NyZWVuLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgTWlzc2lvbkNvbmZpZyxcbiAgU2ltUGhhc2UsXG4gIFRyYWplY3RvcnlQcmV2aWV3LFxuICBWZWMyLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBTcGFya1BhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTaG9ja3dhdmUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIG1heFJhZGl1czogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgVHdpbmtsZVN0YXIge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNjZW5lU2VydmljZXMge1xuICBhdWRpbzogR2FtZUF1ZGlvO1xuICBzdG9yYWdlOiBHYW1lU3RvcmFnZTtcbiAgdWk6IFVJQ29udHJvbGxlcjtcbiAgb25SZWFkeTogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIE9ic2VydmF0b3J5U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNlcnZpY2VzITogU2NlbmVTZXJ2aWNlcztcblxuICAvLyBHYW1lICYgbWlzc2lvbiBzdGF0ZVxuICBwdWJsaWMgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHVibGljIHBoYXNlOiBTaW1QaGFzZSA9ICdhaW1pbmcnO1xuICBwdWJsaWMgbWlzc2lvbkluZGV4ID0gMDtcbiAgcHVibGljIHR1dG9yaWFsU3RlcCA9IC0xO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIC8vIEFpbWluZyBzdGF0ZVxuICBwdWJsaWMgYWltQW5nbGVEZWcgPSAtMjI7XG4gIHB1YmxpYyBhaW1Qb3dlciA9IDAuNjQ7XG4gIHByaXZhdGUgaXNEcmFnZ2luZ0FpbSA9IGZhbHNlO1xuICBwcml2YXRlIGRyYWdTdGFydFdvcmxkOiBWZWMyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ01vdmVkID0gZmFsc2U7XG4gIHByaXZhdGUgcHJldmlldzogVHJhamVjdG9yeVByZXZpZXcgfCBudWxsID0gbnVsbDtcblxuICAvLyBBY3RpdmUgc2ltdWxhdGlvbiBib2RpZXNcbiAgcHJpdmF0ZSBiaW5hcnlDZW50ZXIgPSB7IHg6IC0zMDAsIHk6IDE2NSwgdng6IDAsIHZ5OiAwIH07XG4gIHByaXZhdGUgYmluYXJ5T3JiaXRBbmdsZSA9IDA7XG4gIHByaXZhdGUgYmluYXJ5VHJhaWw6IFZlYzJbXSA9IFtdO1xuICBwcml2YXRlIGNhcHR1cmVkU3RhcjogU3RhckJvZHkgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBlamVjdGVkU3RhcjogU3RhckJvZHkgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBicmVha3VwUG9pbnQ6IFZlYzIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBlamVjdGVkRW5kUG9pbnQ6IFZlYzIgfCBudWxsID0gbnVsbDtcblxuICAvLyBUZWxlbWV0cnkgJiByZXN1bHRzXG4gIHB1YmxpYyBlamVjdGlvbkttUyA9IDA7XG4gIHByaXZhdGUgcHJvcGVyTW90aW9uTWFzWXIgPSAwO1xuICBwcml2YXRlIG9yaWdpbkVycm9yUGMgPSAwO1xuICBwdWJsaWMgdHJhY2VQcm9ncmVzcyA9IDA7XG4gIHByaXZhdGUgaXNEcmFnZ2luZ1RyYWNlID0gZmFsc2U7XG4gIHByaXZhdGUgYXV0b1RyYWNpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwaGFzZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBzaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBkZW1vQW5nbGUgPSAwO1xuXG4gIC8vIFBlbmRpbmcgY29uY2VwdCBwb3B1cCBxdWV1ZVxuICBwcml2YXRlIHBlbmRpbmdDb25jZXB0OiBDb25jZXB0SWQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSByZXNldEFmdGVyQ29uY2VwdCA9IGZhbHNlO1xuXG4gIC8vIERpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIGJnU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNnclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzdGFyV2FybVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzdGFyQ29vbFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBiZ0dyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJpbmdHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0cmFpbEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSBsYWJlbFNnciE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxhYmVsSGlsbHMhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsYWJlbFNwZWVkVGFnITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGFiZWxPcmlnaW5UYWchOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBQYXJ0aWNsZXMgJiBhbWJpZW50XG4gIHByaXZhdGUgc3BhcmtzOiBTcGFya1BhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBzaG9ja3dhdmVzOiBTaG9ja3dhdmVbXSA9IFtdO1xuICBwcml2YXRlIHR3aW5rbGVTdGFyczogVHdpbmtsZVN0YXJbXSA9IFtdO1xuXG4gIC8vIEtleWJvYXJkIGN1cnNvcnNcbiAgcHJpdmF0ZSBjdXJzb3JzPzogUGhhc2VyLlR5cGVzLklucHV0LktleWJvYXJkLkN1cnNvcktleXM7XG4gIHByaXZhdGUga2V5Vz86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5QT86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5Uz86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5RD86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5U3BhY2U/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleUVudGVyPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlSPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlUPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlKPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBsYXN0QWltVGlja1NvdW5kID0gMDtcbiAgcHJpdmF0ZSBnYW1lcGFkUHJldkxhdW5jaCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnT2JzZXJ2YXRvcnlTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgYXR0YWNoU2VydmljZXMoc2VydmljZXM6IFNjZW5lU2VydmljZXMpOiB2b2lkIHtcbiAgICB0aGlzLnNlcnZpY2VzID0gc2VydmljZXM7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dhbGFjdGljX2NvcmUnLCAnYXNzZXRzL2JhY2tncm91bmRzL2dhbGFjdGljX2NvcmUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzZ3JfYV9zdGFyJywgJ2Fzc2V0cy9zcHJpdGVzL3Nncl9hX3N0YXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdGFyX3dhcm0nLCAnYXNzZXRzL3Nwcml0ZXMvc3Rhcl93YXJtLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3Rhcl9jb29sJywgJ2Fzc2V0cy9zcHJpdGVzL3N0YXJfY29vbC5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgcGVyLXJ1biBmbGFncyBjbGVhbmx5XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmlzRHJhZ2dpbmdBaW0gPSBmYWxzZTtcbiAgICB0aGlzLmlzRHJhZ2dpbmdUcmFjZSA9IGZhbHNlO1xuICAgIHRoaXMuYXV0b1RyYWNpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnNwYXJrcyA9IFtdO1xuICAgIHRoaXMuc2hvY2t3YXZlcyA9IFtdO1xuXG4gICAgLy8gR2VuZXJhdGUgZGV0ZXJtaW5pc3RpYyBhbWJpZW50IHR3aW5rbGUgc3RhcnNcbiAgICB0aGlzLnR3aW5rbGVTdGFycyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgOTA7IGkrKykge1xuICAgICAgY29uc3QgYSA9IChpICogMTM3LjUgKiBNYXRoLlBJKSAvIDE4MDtcbiAgICAgIGNvbnN0IHIgPSA5MCArICgoaSAqIDczKSAlIDUyMCk7XG4gICAgICB0aGlzLnR3aW5rbGVTdGFycy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5jb3MoYSkgKiByICogMS40LFxuICAgICAgICB5OiBNYXRoLnNpbihhKSAqIHIsXG4gICAgICAgIHNpemU6IDAuOSArIChpICUgMykgKiAwLjY1LFxuICAgICAgICBwaGFzZTogaSAqIDAuOCxcbiAgICAgICAgc3BlZWQ6IDEuMiArIChpICUgNCkgKiAwLjU1LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gQmFja2dyb3VuZFxuICAgIHRoaXMuYmdTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZ2FsYWN0aWNfY29yZScpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5iZ0dyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxKTtcbiAgICB0aGlzLnJpbmdHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG5cbiAgICAvLyBTYWdpdHRhcml1cyBBKiBzcHJpdGVcbiAgICB0aGlzLnNnclNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ3Nncl9hX3N0YXInKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREaXNwbGF5U2l6ZSgyMjAsIDIyMClcbiAgICAgIC5zZXREZXB0aCgzKTtcblxuICAgIHRoaXMudHJhaWxHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG5cbiAgICAvLyBCaW5hcnkgc3RhciBzcHJpdGVzXG4gICAgdGhpcy5zdGFyV2FybVNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoLTMwMCwgMTY1LCAnc3Rhcl93YXJtJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGlzcGxheVNpemUoMjgsIDI4KVxuICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpXG4gICAgICAuc2V0RGVwdGgoNik7XG5cbiAgICB0aGlzLnN0YXJDb29sU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgtMjg1LCAxNjUsICdzdGFyX2Nvb2wnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREaXNwbGF5U2l6ZSgzMCwgMzApXG4gICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERClcbiAgICAgIC5zZXREZXB0aCg2KTtcblxuICAgIHRoaXMuZnhHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNyk7XG5cbiAgICAvLyBXb3JsZC1zcGFjZSBvYnNlcnZhdG9yeSBsYWJlbHNcbiAgICBjb25zdCBmb250RmFtaWx5ID0gJ1wiQ2hha3JhUGV0Y2hcIiwgc3lzdGVtLXVpLCBzYW5zLXNlcmlmJztcbiAgICB0aGlzLmxhYmVsU2dyID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIFJfSE9SSVpPTiArIDIwLCAnU0FHSVRUQVJJVVMgQSonLCB7XG4gICAgICAgIGZvbnRGYW1pbHksXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmNmODYnLFxuICAgICAgICBzdHJva2U6ICcjMDkwYjFhJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSlcbiAgICAgIC5zZXREZXB0aCg4KTtcblxuICAgIHRoaXMubGFiZWxIaWxscyA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtUl9ISUxMU19SSU5HIC0gMTYsICdUSURBTCBCUkVBS1VQIFJBRElVUyAoSElMTFMgWk9ORSknLCB7XG4gICAgICAgIGZvbnRGYW1pbHksXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM3ZWU4ZmYnLFxuICAgICAgICBzdHJva2U6ICcjMDkwYjFhJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSlcbiAgICAgIC5zZXREZXB0aCg4KTtcblxuICAgIHRoaXMubGFiZWxTcGVlZFRhZyA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5LFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzBlMTczOGNjJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA4LCB5OiA0IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEuMzUpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSlcbiAgICAgIC5zZXREZXB0aCg5KTtcblxuICAgIHRoaXMubGFiZWxPcmlnaW5UYWcgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLVJfSE9SSVpPTiAtIDI2LCAnT1JJR0lOIENPTkZJUk1FRDogU0dSIEEqJywge1xuICAgICAgICBmb250RmFtaWx5LFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjNWNmMmI0JyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzA5MWEyNGRkJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA4LCB5OiA0IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKVxuICAgICAgLnNldERlcHRoKDkpO1xuXG4gICAgLy8gQ2FtZXJhICYgcmVzcG9uc2l2ZSByZXNpemVcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5jZW50ZXJPbigwLCAwKTtcbiAgICB0aGlzLmhhbmRsZVJlc2l6ZSh0aGlzLnNjYWxlLmdhbWVTaXplKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG5cbiAgICAvLyBJbnB1dCBoYW5kbGVyc1xuICAgIHRoaXMuc2V0dXBQb2ludGVySW5wdXQoKTtcbiAgICB0aGlzLnNldHVwS2V5Ym9hcmRJbnB1dCgpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIH0pO1xuXG4gICAgLy8gRGV0ZXJtaW5lIGluaXRpYWwgbWlzc2lvbiBiYXNlZCBvbiBzYXZlZCBwcm9ncmVzc1xuICAgIGNvbnN0IGNvbXBsZXRlZCA9IHRoaXMuc2VydmljZXM/LnN0b3JhZ2U/LmRhdGEuY29tcGxldGVkTWlzc2lvbnMgPz8gW107XG4gICAgY29uc3QgbmV4dElkeCA9IE1JU1NJT05TLmZpbmRJbmRleCgobSkgPT4gIWNvbXBsZXRlZC5pbmNsdWRlcyhtLmlkKSk7XG4gICAgdGhpcy5taXNzaW9uSW5kZXggPSBuZXh0SWR4ID49IDAgPyBuZXh0SWR4IDogMDtcbiAgICB0aGlzLmxvYWRNaXNzaW9uKHRoaXMubWlzc2lvbkluZGV4LCBmYWxzZSk7XG5cbiAgICB0aGlzLnNlcnZpY2VzPy5vblJlYWR5KCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSBNYXRoLm1heCgzMjAsIGdhbWVTaXplLndpZHRoKTtcbiAgICBjb25zdCBoID0gTWF0aC5tYXgoMzIwLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgIGlmICghY2FtKSByZXR1cm47XG5cbiAgICBjYW0uY2VudGVyT24oMCwgMCk7XG5cbiAgICAvLyBGaXQgd29ybGQgYXJlbmEgY2xlYW5seSBvbiBib3RoIGxhbmRzY2FwZSAoMTI4MHg3MjAsIDg0NHgzOTApIGFuZCBwb3J0cmFpdCAoMzkweDg0NClcbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gaCA+IHcgKiAxLjE7XG4gICAgY29uc3QgdGFyZ2V0V29ybGRXID0gaXNQb3J0cmFpdCA/IDc2MCA6IDk0MDtcbiAgICBjb25zdCB0YXJnZXRXb3JsZEggPSBpc1BvcnRyYWl0ID8gOTAwIDogNjYwO1xuICAgIGNvbnN0IHpvb20gPSBNYXRoLm1heCgwLjQyLCBNYXRoLm1pbigxLjQ1LCBNYXRoLm1pbih3IC8gdGFyZ2V0V29ybGRXLCBoIC8gdGFyZ2V0V29ybGRIKSkpO1xuICAgIGNhbS5zZXRab29tKHpvb20pO1xuXG4gICAgaWYgKHRoaXMuYmdTcHJpdGUpIHtcbiAgICAgIGNvbnN0IHZpZXdXID0gdyAvIHpvb207XG4gICAgICBjb25zdCB2aWV3SCA9IGggLyB6b29tO1xuICAgICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCh2aWV3VyAvIDIwNDgsIHZpZXdIIC8gMTAyNCkgKiAxLjE7XG4gICAgICB0aGlzLmJnU3ByaXRlLnNldFNjYWxlKHNjYWxlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNldHVwUG9pbnRlcklucHV0KCk6IHZvaWQge1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCB8fCB0aGlzLnNlcnZpY2VzLnVpLm1vZGFsT3BlbikgcmV0dXJuO1xuICAgICAgdGhpcy5zZXJ2aWNlcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgICBjb25zdCB3b3JsZCA9IHRoaXMuY2FtZXJhcy5tYWluLmdldFdvcmxkUG9pbnQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuXG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2FpbWluZycpIHtcbiAgICAgICAgdGhpcy5pc0RyYWdnaW5nQWltID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5kcmFnTW92ZWQgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5kcmFnU3RhcnRXb3JsZCA9IHsgeDogd29ybGQueCwgeTogd29ybGQueSB9O1xuICAgICAgICB0aGlzLnVwZGF0ZUFpbUZyb21Qb2ludGVyKHdvcmxkKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3RyYWNpbmcnICYmIHRoaXMuZWplY3RlZEVuZFBvaW50KSB7XG4gICAgICAgIHRoaXMuaXNEcmFnZ2luZ1RyYWNlID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5hcHBseVRyYWNlUG9pbnRlcih3b3JsZCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQgfHwgdGhpcy5zZXJ2aWNlcy51aS5tb2RhbE9wZW4pIHJldHVybjtcbiAgICAgIGlmICghcG9pbnRlci5pc0Rvd24pIHJldHVybjtcblxuICAgICAgY29uc3Qgd29ybGQgPSB0aGlzLmNhbWVyYXMubWFpbi5nZXRXb3JsZFBvaW50KHBvaW50ZXIueCwgcG9pbnRlci55KTtcblxuICAgICAgaWYgKHRoaXMuaXNEcmFnZ2luZ0FpbSAmJiB0aGlzLnBoYXNlID09PSAnYWltaW5nJykge1xuICAgICAgICBpZiAodGhpcy5kcmFnU3RhcnRXb3JsZCAmJiBNYXRoLmh5cG90KHdvcmxkLnggLSB0aGlzLmRyYWdTdGFydFdvcmxkLngsIHdvcmxkLnkgLSB0aGlzLmRyYWdTdGFydFdvcmxkLnkpID4gOCkge1xuICAgICAgICAgIHRoaXMuZHJhZ01vdmVkID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnVwZGF0ZUFpbUZyb21Qb2ludGVyKHdvcmxkKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5pc0RyYWdnaW5nVHJhY2UgJiYgdGhpcy5waGFzZSA9PT0gJ3RyYWNpbmcnKSB7XG4gICAgICAgIHRoaXMuYXBwbHlUcmFjZVBvaW50ZXIod29ybGQpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuaXNEcmFnZ2luZ0FpbSAmJiB0aGlzLnBoYXNlID09PSAnYWltaW5nJykge1xuICAgICAgICB0aGlzLmlzRHJhZ2dpbmdBaW0gPSBmYWxzZTtcbiAgICAgICAgaWYgKHRoaXMuZHJhZ01vdmVkKSB7XG4gICAgICAgICAgdGhpcy5sYXVuY2hCaW5hcnkoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5pc0RyYWdnaW5nVHJhY2UgPSBmYWxzZTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBLZXlib2FyZElucHV0KCk6IHZvaWQge1xuICAgIGNvbnN0IGtiID0gdGhpcy5pbnB1dC5rZXlib2FyZDtcbiAgICBpZiAoIWtiKSByZXR1cm47XG4gICAgdGhpcy5jdXJzb3JzID0ga2IuY3JlYXRlQ3Vyc29yS2V5cygpO1xuICAgIHRoaXMua2V5VyA9IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVyk7XG4gICAgdGhpcy5rZXlBID0ga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5BKTtcbiAgICB0aGlzLmtleVMgPSBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlMpO1xuICAgIHRoaXMua2V5RCA9IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRCk7XG4gICAgdGhpcy5rZXlTcGFjZSA9IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuU1BBQ0UpO1xuICAgIHRoaXMua2V5RW50ZXIgPSBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkVOVEVSKTtcbiAgICB0aGlzLmtleVIgPSBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlIpO1xuICAgIHRoaXMua2V5VCA9IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVCk7XG4gICAgdGhpcy5rZXlKID0ga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5KKTtcblxuICAgIGtiLm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zZXJ2aWNlcy51aS5tb2RhbE9wZW4pIHJldHVybjtcbiAgICAgIHRoaXMuc2VydmljZXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnYWltaW5nJykge1xuICAgICAgICB0aGlzLmxhdW5jaEJpbmFyeSgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAndHJhY2luZycpIHtcbiAgICAgICAgdGhpcy5zdGFydEF1dG9UcmFjZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAga2Iub24oJ2tleWRvd24tRU5URVInLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgdGhpcy5zdGFydEludmVzdGlnYXRpb24oKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2VydmljZXMudWkubW9kYWxPcGVuKSByZXR1cm47XG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2FpbWluZycpIHtcbiAgICAgICAgdGhpcy5sYXVuY2hCaW5hcnkoKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3RyYWNpbmcnKSB7XG4gICAgICAgIHRoaXMuc3RhcnRBdXRvVHJhY2UoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGtiLm9uKCdrZXlkb3duLVInLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5zZXJ2aWNlcy51aS5tb2RhbE9wZW4pIHtcbiAgICAgICAgdGhpcy5yZXNldFNob3QoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGtiLm9uKCdrZXlkb3duLVQnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5zZXJ2aWNlcy51aS5tb2RhbE9wZW4gJiYgdGhpcy5waGFzZSA9PT0gJ3RyYWNpbmcnKSB7XG4gICAgICAgIHRoaXMuc3RhcnRBdXRvVHJhY2UoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGtiLm9uKCdrZXlkb3duLUonLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLnNlcnZpY2VzLnVpLnRvZ2dsZUpvdXJuYWwoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEludmVzdGlnYXRpb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmxhYmVsU2dyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5sYWJlbEhpbGxzLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5zZXJ2aWNlcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc2VydmljZXMuYXVkaW8ucGxheSgndWlfY2xpY2snKTtcbiAgICB0aGlzLnNlcnZpY2VzLnVpLnNob3dHYW1lcGxheSgpO1xuXG4gICAgaWYgKCF0aGlzLnNlcnZpY2VzLnN0b3JhZ2UuZGF0YS50dXRvcmlhbERvbmUpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICAgIHRoaXMuc2VydmljZXMudWkuc2V0VHV0b3JpYWxTdGVwKDApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCA9IC0xO1xuICAgICAgdGhpcy5zZXJ2aWNlcy51aS5zZXRUdXRvcmlhbFN0ZXAoLTEpO1xuICAgIH1cblxuICAgIHRoaXMubG9hZE1pc3Npb24odGhpcy5taXNzaW9uSW5kZXgsIGZhbHNlKTtcbiAgfVxuXG4gIHB1YmxpYyBhZHZhbmNlVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy5zZXJ2aWNlcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA8IDApIHJldHVybjtcbiAgICB0aGlzLnR1dG9yaWFsU3RlcCsrO1xuICAgIGlmICh0aGlzLnR1dG9yaWFsU3RlcCA+PSBUVVRPUklBTF9TVEVQUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuY29tcGxldGVUdXRvcmlhbCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNlcnZpY2VzLnVpLnNldFR1dG9yaWFsU3RlcCh0aGlzLnR1dG9yaWFsU3RlcCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGNvbXBsZXRlVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAtMTtcbiAgICB0aGlzLnNlcnZpY2VzLnN0b3JhZ2UuZGF0YS50dXRvcmlhbERvbmUgPSB0cnVlO1xuICAgIHRoaXMuc2VydmljZXMudWkuc2V0VHV0b3JpYWxTdGVwKC0xKTtcbiAgICB2b2lkIHRoaXMuc2VydmljZXMuc3RvcmFnZS5wZXJzaXN0Tm93KCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0Q3VycmVudE1pc3Npb24oKTogTWlzc2lvbkNvbmZpZyB7XG4gICAgcmV0dXJuIE1JU1NJT05TW3RoaXMubWlzc2lvbkluZGV4ICUgTUlTU0lPTlMubGVuZ3RoXTtcbiAgfVxuXG4gIHB1YmxpYyBsb2FkTWlzc2lvbihpbmRleDogbnVtYmVyLCBzaG93VG9hc3QgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMubWlzc2lvbkluZGV4ID0gaW5kZXggJSBNSVNTSU9OUy5sZW5ndGg7XG4gICAgY29uc3QgbWlzc2lvbiA9IHRoaXMuZ2V0Q3VycmVudE1pc3Npb24oKTtcbiAgICB0aGlzLmFpbUFuZ2xlRGVnID0gbWlzc2lvbi5kZWZhdWx0QWltQW5nbGVEZWc7XG4gICAgdGhpcy5haW1Qb3dlciA9IG1pc3Npb24uZGVmYXVsdFBvd2VyO1xuICAgIHRoaXMucmVzZXRTaG90KCk7XG5cbiAgICBjb25zdCBhbGxEb25lID0gdGhpcy5zZXJ2aWNlcy5zdG9yYWdlLmRhdGEuY29tcGxldGVkTWlzc2lvbnMubGVuZ3RoID49IE1JU1NJT05TLmxlbmd0aDtcbiAgICB0aGlzLnNlcnZpY2VzLnVpLnVwZGF0ZU1pc3Npb24obWlzc2lvbiwgdGhpcy5taXNzaW9uSW5kZXgsIGFsbERvbmUpO1xuICAgIGlmIChzaG93VG9hc3QpIHtcbiAgICAgIHRoaXMuc2VydmljZXMudWkuc2hvd1RvYXN0KGBOZXh0IEV4cGVyaW1lbnQ6ICR7bWlzc2lvbi50aXRsZX1gKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVzZXRTaG90KCk6IHZvaWQge1xuICAgIGNvbnN0IG1pc3Npb24gPSB0aGlzLmdldEN1cnJlbnRNaXNzaW9uKCk7XG4gICAgdGhpcy5waGFzZSA9ICdhaW1pbmcnO1xuICAgIHRoaXMucGhhc2VUaW1lciA9IDA7XG4gICAgdGhpcy5lamVjdGlvbkttUyA9IDA7XG4gICAgdGhpcy50cmFjZVByb2dyZXNzID0gMDtcbiAgICB0aGlzLmF1dG9UcmFjaW5nID0gZmFsc2U7XG4gICAgdGhpcy5pc0RyYWdnaW5nQWltID0gZmFsc2U7XG4gICAgdGhpcy5pc0RyYWdnaW5nVHJhY2UgPSBmYWxzZTtcbiAgICB0aGlzLmJpbmFyeUNlbnRlciA9IHsgeDogbWlzc2lvbi5zcGF3blBvcy54LCB5OiBtaXNzaW9uLnNwYXduUG9zLnksIHZ4OiAwLCB2eTogMCB9O1xuICAgIHRoaXMuYmluYXJ5VHJhaWwgPSBbXTtcbiAgICB0aGlzLmNhcHR1cmVkU3RhciA9IG51bGw7XG4gICAgdGhpcy5lamVjdGVkU3RhciA9IG51bGw7XG4gICAgdGhpcy5icmVha3VwUG9pbnQgPSBudWxsO1xuICAgIHRoaXMuZWplY3RlZEVuZFBvaW50ID0gbnVsbDtcbiAgICB0aGlzLmxhYmVsU3BlZWRUYWcuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5sYWJlbE9yaWdpblRhZy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnN0YXJXYXJtU3ByaXRlLnNldFZpc2libGUodHJ1ZSkuc2V0QWxwaGEoMSk7XG4gICAgdGhpcy5zdGFyQ29vbFNwcml0ZS5zZXRWaXNpYmxlKHRydWUpLnNldEFscGhhKDEpO1xuXG4gICAgdGhpcy5yZWNvbXB1dGVQcmV2aWV3KCk7XG4gICAgdGhpcy5zZXJ2aWNlcy51aS51cGRhdGVUcmFjZUJhbm5lcihmYWxzZSwgMCwgMCwgMCk7XG4gICAgdGhpcy5zeW5jSHVkVGVsZW1ldHJ5KCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUFpbUZyb21Qb2ludGVyKHdvcmxkOiBWZWMyKTogdm9pZCB7XG4gICAgY29uc3QgbWlzc2lvbiA9IHRoaXMuZ2V0Q3VycmVudE1pc3Npb24oKTtcbiAgICBjb25zdCBkeCA9IHdvcmxkLnggLSBtaXNzaW9uLnNwYXduUG9zLng7XG4gICAgY29uc3QgZHkgPSB3b3JsZC55IC0gbWlzc2lvbi5zcGF3blBvcy55O1xuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgaWYgKGRpc3QgPCAxNikgcmV0dXJuO1xuXG4gICAgdGhpcy5haW1BbmdsZURlZyA9IChNYXRoLmF0YW4yKGR5LCBkeCkgKiAxODApIC8gTWF0aC5QSTtcbiAgICB0aGlzLmFpbVBvd2VyID0gTWF0aC5tYXgoMC4xOCwgTWF0aC5taW4oMSwgKGRpc3QgLSAxNikgLyAyMTApKTtcbiAgICB0aGlzLnJlY29tcHV0ZVByZXZpZXcoKTtcblxuICAgIGlmICh0aGlzLnNpbVRpbWUgLSB0aGlzLmxhc3RBaW1UaWNrU291bmQgPiAwLjE0KSB7XG4gICAgICB0aGlzLmxhc3RBaW1UaWNrU291bmQgPSB0aGlzLnNpbVRpbWU7XG4gICAgICB0aGlzLnNlcnZpY2VzLmF1ZGlvLnBsYXkoJ2FpbV90aWNrJywgeyB2b2x1bWU6IDAuMjUsIHJhdGU6IDAuOSArIHRoaXMuYWltUG93ZXIgKiAwLjM1IH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlUHJldmlldygpOiB2b2lkIHtcbiAgICBjb25zdCBtaXNzaW9uID0gdGhpcy5nZXRDdXJyZW50TWlzc2lvbigpO1xuICAgIHRoaXMucHJldmlldyA9IHByZWRpY3RUcmFqZWN0b3J5KG1pc3Npb24uc3Bhd25Qb3MsIHRoaXMuYWltQW5nbGVEZWcsIHRoaXMuYWltUG93ZXIsIG1pc3Npb24pO1xuICAgIHRoaXMuc2VydmljZXM/LnVpPy51cGRhdGVBaW1TdGF0dXModGhpcy5wcmV2aWV3Lm91dGNvbWUsIHRoaXMucHJldmlldy5lc3RpbWF0ZWRLbVMsIHRoaXMucGhhc2UpO1xuICB9XG5cbiAgcHVibGljIGxhdW5jaEFpbShhbmdsZURlZzogbnVtYmVyLCBwb3dlcjogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5haW1BbmdsZURlZyA9IGFuZ2xlRGVnO1xuICAgIHRoaXMuYWltUG93ZXIgPSBNYXRoLm1heCgwLjE1LCBNYXRoLm1pbigxLCBwb3dlcikpO1xuICAgIHRoaXMucmVjb21wdXRlUHJldmlldygpO1xuICAgIHRoaXMubGF1bmNoQmluYXJ5KCk7XG4gIH1cblxuICBwdWJsaWMgbGF1bmNoQmluYXJ5KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnYWltaW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IG1pc3Npb24gPSB0aGlzLmdldEN1cnJlbnRNaXNzaW9uKCk7XG4gICAgY29uc3QgdmVsID0gYWltVmVjdG9yRnJvbUFuZ2xlUG93ZXIodGhpcy5haW1BbmdsZURlZywgdGhpcy5haW1Qb3dlcik7XG4gICAgdGhpcy5iaW5hcnlDZW50ZXIgPSB7XG4gICAgICB4OiBtaXNzaW9uLnNwYXduUG9zLngsXG4gICAgICB5OiBtaXNzaW9uLnNwYXduUG9zLnksXG4gICAgICB2eDogdmVsLngsXG4gICAgICB2eTogdmVsLnksXG4gICAgfTtcbiAgICB0aGlzLmJpbmFyeVRyYWlsID0gW3sgeDogbWlzc2lvbi5zcGF3blBvcy54LCB5OiBtaXNzaW9uLnNwYXduUG9zLnkgfV07XG4gICAgdGhpcy5waGFzZSA9ICdmbHlpbmcnO1xuICAgIHRoaXMucGhhc2VUaW1lciA9IDA7XG5cbiAgICBpZiAodGhpcy50dXRvcmlhbFN0ZXAgPT09IDIpIHtcbiAgICAgIHRoaXMuY29tcGxldGVUdXRvcmlhbCgpO1xuICAgIH1cblxuICAgIHRoaXMuc2VydmljZXMuYXVkaW8ucGxheSgnbGF1bmNoX3dob29zaCcpO1xuICAgIHRoaXMuc2VydmljZXMudWkudXBkYXRlQWltU3RhdHVzKCdmbHlieScsIDAsIHRoaXMucGhhc2UpO1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTIpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0QXV0b1RyYWNlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAndHJhY2luZycpIHJldHVybjtcbiAgICB0aGlzLmF1dG9UcmFjaW5nID0gdHJ1ZTtcbiAgICB0aGlzLnNlcnZpY2VzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJyk7XG4gIH1cblxuICBwdWJsaWMgY29tcGxldGVUcmFjZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3RyYWNpbmcnKSByZXR1cm47XG4gICAgdGhpcy50cmFjZVByb2dyZXNzID0gMTtcbiAgICB0aGlzLmZpbmlzaFRyYWNlTG9jaygpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseVRyYWNlUG9pbnRlcih3b3JsZDogVmVjMik6IHZvaWQge1xuICAgIGlmICghdGhpcy5lamVjdGVkRW5kUG9pbnQpIHJldHVybjtcbiAgICBjb25zdCBwcm9nID0gY29tcHV0ZVRyYWNlUHJvZ3Jlc3Mod29ybGQsIHRoaXMuZWplY3RlZEVuZFBvaW50KTtcbiAgICBpZiAocHJvZyAhPT0gbnVsbCAmJiBwcm9nID4gdGhpcy50cmFjZVByb2dyZXNzKSB7XG4gICAgICB0aGlzLnRyYWNlUHJvZ3Jlc3MgPSBwcm9nO1xuICAgICAgdGhpcy5zZXJ2aWNlcy51aS51cGRhdGVUcmFjZUJhbm5lcih0cnVlLCB0aGlzLnRyYWNlUHJvZ3Jlc3MsIHRoaXMuZWplY3Rpb25LbVMsIHRoaXMucHJvcGVyTW90aW9uTWFzWXIpO1xuICAgICAgaWYgKHRoaXMudHJhY2VQcm9ncmVzcyA+PSAwLjkzKSB7XG4gICAgICAgIHRoaXMuZmluaXNoVHJhY2VMb2NrKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hUcmFjZUxvY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICd0cmFjaW5nJykgcmV0dXJuO1xuICAgIHRoaXMucGhhc2UgPSAndHJhY2VkJztcbiAgICB0aGlzLmF1dG9UcmFjaW5nID0gZmFsc2U7XG4gICAgdGhpcy50cmFjZVByb2dyZXNzID0gMTtcbiAgICB0aGlzLnBoYXNlVGltZXIgPSAwO1xuXG4gICAgdGhpcy5zZXJ2aWNlcy5hdWRpby5wbGF5KCd0ZWxlbWV0cnlfbG9jaycpO1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMjApO1xuXG4gICAgdGhpcy5zaG9ja3dhdmVzLnB1c2goe1xuICAgICAgeDogMCxcbiAgICAgIHk6IDAsXG4gICAgICByYWRpdXM6IFJfSE9SSVpPTixcbiAgICAgIG1heFJhZGl1czogUl9ISUxMU19PVVRFUiArIDU1LFxuICAgICAgY29sb3I6IDB4NWNmMmI0LFxuICAgICAgYWxwaGE6IDAuOTUsXG4gICAgfSk7XG4gICAgdGhpcy5sYWJlbE9yaWdpblRhZy5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMuc2VydmljZXMudWkudXBkYXRlVHJhY2VCYW5uZXIoZmFsc2UsIDEsIHRoaXMuZWplY3Rpb25LbVMsIHRoaXMucHJvcGVyTW90aW9uTWFzWXIpO1xuXG4gICAgY29uc3Qgc2F2ZSA9IHRoaXMuc2VydmljZXMuc3RvcmFnZS5kYXRhO1xuICAgIGNvbnN0IG1pc3Npb24gPSB0aGlzLmdldEN1cnJlbnRNaXNzaW9uKCk7XG4gICAgc2F2ZS5iZXN0VmVsb2NpdHlLbVMgPSBNYXRoLm1heChzYXZlLmJlc3RWZWxvY2l0eUttUywgdGhpcy5lamVjdGlvbkttUyk7XG4gICAgc2F2ZS50cmFjZWRDb3VudCArPSAxO1xuICAgIHNhdmUuc2NvcmUgKz0gTWF0aC5yb3VuZCh0aGlzLmVqZWN0aW9uS21TKTtcblxuICAgIGxldCB1bmxvY2tlZFRpdGxlID0gJyc7XG4gICAgY29uc3QgcGFzc2VkTWlzc2lvbiA9IHRoaXMuZWplY3Rpb25LbVMgPj0gbWlzc2lvbi50YXJnZXRLbVM7XG4gICAgaWYgKHBhc3NlZE1pc3Npb24pIHtcbiAgICAgIGlmICghc2F2ZS5jb21wbGV0ZWRNaXNzaW9ucy5pbmNsdWRlcyhtaXNzaW9uLmlkKSkge1xuICAgICAgICBzYXZlLmNvbXBsZXRlZE1pc3Npb25zLnB1c2gobWlzc2lvbi5pZCk7XG4gICAgICB9XG4gICAgICBpZiAoIXNhdmUudW5sb2NrZWRMb2dzLmluY2x1ZGVzKG1pc3Npb24ubG9nSWQpKSB7XG4gICAgICAgIHNhdmUudW5sb2NrZWRMb2dzLnB1c2gobWlzc2lvbi5sb2dJZCk7XG4gICAgICAgIHVubG9ja2VkVGl0bGUgPSAnTmV3IEZpZWxkIEpvdXJuYWwgTG9nIFVubG9ja2VkISc7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jSHVkVGVsZW1ldHJ5KCk7XG4gICAgdm9pZCB0aGlzLnNlcnZpY2VzLnN0b3JhZ2UucGVyc2lzdE5vdygpO1xuXG4gICAgaWYgKHBhc3NlZE1pc3Npb24pIHtcbiAgICAgIHRoaXMuc2VydmljZXMudWkuc2hvd1RvYXN0KFxuICAgICAgICBgT3JpZ2luIENvbmZpcm1lZDogU2dyIEEqICgke3RoaXMuZWplY3Rpb25LbVMudG9Mb2NhbGVTdHJpbmcoKX0ga20vcykhICR7dW5sb2NrZWRUaXRsZX1gLFxuICAgICAgICAzNDAwLFxuICAgICAgKTtcbiAgICAgIGlmICghdGhpcy5tYXliZVNob3dDb25jZXB0KCdyZXZlcnNlX3RlbGVtZXRyeScsIGZhbHNlKSkge1xuICAgICAgICAvLyBBZHZhbmNlIG1pc3Npb24gc21vb3RobHkgYWZ0ZXIgYnJpZWYgY2VsZWJyYXRpb25cbiAgICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDIxMDAsICgpID0+IHtcbiAgICAgICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3RyYWNlZCcpIHtcbiAgICAgICAgICAgIHRoaXMubG9hZE1pc3Npb24odGhpcy5taXNzaW9uSW5kZXggKyAxLCB0cnVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNlcnZpY2VzLnVpLnNob3dUb2FzdChcbiAgICAgICAgYE9yaWdpbiBUcmFjZWQgKCR7dGhpcy5lamVjdGlvbkttUy50b0xvY2FsZVN0cmluZygpfSBrbS9zKSBcdTIwMTQgQWltIGNsb3NlciB0byB0aGUgaW5uZXIgVGlkYWwgWm9uZSBmb3IgJHttaXNzaW9uLnRhcmdldEttUy50b0xvY2FsZVN0cmluZygpfSsga20vcyFgLFxuICAgICAgICAzNjAwLFxuICAgICAgKTtcbiAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgyNDAwLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnBoYXNlID09PSAndHJhY2VkJykge1xuICAgICAgICAgIHRoaXMucmVzZXRTaG90KCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBvbkNvbmNlcHRDbG9zZWQoKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICBpZiAodGhpcy5yZXNldEFmdGVyQ29uY2VwdCkge1xuICAgICAgdGhpcy5yZXNldEFmdGVyQ29uY2VwdCA9IGZhbHNlO1xuICAgICAgdGhpcy5yZXNldFNob3QoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICd0cmFjZWQnKSB7XG4gICAgICBjb25zdCBtaXNzaW9uID0gdGhpcy5nZXRDdXJyZW50TWlzc2lvbigpO1xuICAgICAgaWYgKHRoaXMuZWplY3Rpb25LbVMgPj0gbWlzc2lvbi50YXJnZXRLbVMpIHtcbiAgICAgICAgdGhpcy5sb2FkTWlzc2lvbih0aGlzLm1pc3Npb25JbmRleCArIDEsIHRydWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5yZXNldFNob3QoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG1heWJlU2hvd0NvbmNlcHQoaWQ6IENvbmNlcHRJZCwgcmVzZXRPbkNsb3NlOiBib29sZWFuKTogYm9vbGVhbiB7XG4gICAgY29uc3Qgc2F2ZSA9IHRoaXMuc2VydmljZXMuc3RvcmFnZS5kYXRhO1xuICAgIGlmIChzYXZlLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhpZCkpIHJldHVybiBmYWxzZTtcbiAgICBzYXZlLnNlZW5Db25jZXB0cy5wdXNoKGlkKTtcbiAgICB2b2lkIHRoaXMuc2VydmljZXMuc3RvcmFnZS5wZXJzaXN0Tm93KCk7XG4gICAgdGhpcy5wZW5kaW5nQ29uY2VwdCA9IGlkO1xuICAgIHRoaXMucmVzZXRBZnRlckNvbmNlcHQgPSByZXNldE9uQ2xvc2U7XG4gICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgIHRoaXMuc2VydmljZXMudWkuc2hvd0NvbmNlcHQoaWQpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jSHVkVGVsZW1ldHJ5KCk6IHZvaWQge1xuICAgIGNvbnN0IHNhdmUgPSB0aGlzLnNlcnZpY2VzLnN0b3JhZ2UuZGF0YTtcbiAgICB0aGlzLnNlcnZpY2VzLnVpLnVwZGF0ZVRlbGVtZXRyeShcbiAgICAgIHRoaXMuZWplY3Rpb25LbVMsXG4gICAgICBzYXZlLmNvbXBsZXRlZE1pc3Npb25zLmxlbmd0aCxcbiAgICAgIHNhdmUudW5sb2NrZWRMb2dzLmxlbmd0aCxcbiAgICApO1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBwO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMuc3RlcFNpbShkdCk7XG4gIH1cblxuICAvKipcbiAgICogRGV0ZXJtaW5pc3RpYyBzaW11bGF0aW9uIHN0ZXAgKGFsc28gY2FsbGFibGUgdmlhIHdpbmRvdy5nYW1lLnNpbShzZWNvbmRzKSkuXG4gICAqL1xuICBwdWJsaWMgc3RlcFNpbShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zaW1UaW1lICs9IGR0O1xuICAgIHRoaXMuc2dyU3ByaXRlLnJvdGF0aW9uICs9IGR0ICogMC4yNDtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgLy8gTGl2ZSBhbmltYXRlZCBnYWxhY3RpYyBjb3JlIGRlbW8gb24gVGl0bGUgc2NyZWVuXG4gICAgICB0aGlzLmRlbW9BbmdsZSArPSBkdCAqIDAuNjU7XG4gICAgICBjb25zdCBvcmJpdFIgPSAyMzU7XG4gICAgICBjb25zdCBjeCA9IE1hdGguY29zKHRoaXMuZGVtb0FuZ2xlKSAqIG9yYml0UjtcbiAgICAgIGNvbnN0IGN5ID0gTWF0aC5zaW4odGhpcy5kZW1vQW5nbGUpICogb3JiaXRSICogMC43MjtcbiAgICAgIHRoaXMuYmluYXJ5T3JiaXRBbmdsZSArPSBkdCAqIDQuNTtcbiAgICAgIGNvbnN0IHNlcCA9IDE0O1xuICAgICAgdGhpcy5zdGFyV2FybVNwcml0ZS5zZXRQb3NpdGlvbihcbiAgICAgICAgY3ggKyBNYXRoLmNvcyh0aGlzLmJpbmFyeU9yYml0QW5nbGUpICogc2VwLFxuICAgICAgICBjeSArIE1hdGguc2luKHRoaXMuYmluYXJ5T3JiaXRBbmdsZSkgKiBzZXAsXG4gICAgICApO1xuICAgICAgdGhpcy5zdGFyQ29vbFNwcml0ZS5zZXRQb3NpdGlvbihcbiAgICAgICAgY3ggLSBNYXRoLmNvcyh0aGlzLmJpbmFyeU9yYml0QW5nbGUpICogc2VwLFxuICAgICAgICBjeSAtIE1hdGguc2luKHRoaXMuYmluYXJ5T3JiaXRBbmdsZSkgKiBzZXAsXG4gICAgICApO1xuICAgICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5wYXVzZWQgfHwgdGhpcy5zZXJ2aWNlcy51aS5tb2RhbE9wZW4pIHtcbiAgICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5wb2xsS2V5Ym9hcmRBbmRHYW1lcGFkKGR0KTtcbiAgICB0aGlzLnVwZGF0ZVBoeXNpY3MoZHQpO1xuICAgIHRoaXMudXBkYXRlUGFydGljbGVzKGR0KTtcbiAgICB0aGlzLnJlbmRlckFsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsS2V5Ym9hcmRBbmRHYW1lcGFkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2FpbWluZycpIHtcbiAgICAgIGxldCBjaGFuZ2VkID0gZmFsc2U7XG4gICAgICBjb25zdCByb3RTcGVlZCA9IDUyICogZHQ7XG4gICAgICBjb25zdCBwb3dTcGVlZCA9IDAuNDIgKiBkdDtcblxuICAgICAgaWYgKHRoaXMuY3Vyc29ycz8ubGVmdC5pc0Rvd24gfHwgdGhpcy5rZXlBPy5pc0Rvd24pIHtcbiAgICAgICAgdGhpcy5haW1BbmdsZURlZyAtPSByb3RTcGVlZDtcbiAgICAgICAgY2hhbmdlZCA9IHRydWU7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5jdXJzb3JzPy5yaWdodC5pc0Rvd24gfHwgdGhpcy5rZXlEPy5pc0Rvd24pIHtcbiAgICAgICAgdGhpcy5haW1BbmdsZURlZyArPSByb3RTcGVlZDtcbiAgICAgICAgY2hhbmdlZCA9IHRydWU7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5jdXJzb3JzPy51cC5pc0Rvd24gfHwgdGhpcy5rZXlXPy5pc0Rvd24pIHtcbiAgICAgICAgdGhpcy5haW1Qb3dlciA9IE1hdGgubWluKDEsIHRoaXMuYWltUG93ZXIgKyBwb3dTcGVlZCk7XG4gICAgICAgIGNoYW5nZWQgPSB0cnVlO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuY3Vyc29ycz8uZG93bi5pc0Rvd24gfHwgdGhpcy5rZXlTPy5pc0Rvd24pIHtcbiAgICAgICAgdGhpcy5haW1Qb3dlciA9IE1hdGgubWF4KDAuMTgsIHRoaXMuYWltUG93ZXIgLSBwb3dTcGVlZCk7XG4gICAgICAgIGNoYW5nZWQgPSB0cnVlO1xuICAgICAgfVxuXG4gICAgICAvLyBIYXJkd2FyZSBnYW1lcGFkIHN1cHBvcnRcbiAgICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpO1xuICAgICAgY29uc3QgcGFkID0gcGFkcz8uWzBdO1xuICAgICAgaWYgKHBhZCkge1xuICAgICAgICBjb25zdCBheCA9IHBhZC5heGVzWzBdID8/IDA7XG4gICAgICAgIGNvbnN0IGF5ID0gcGFkLmF4ZXNbMV0gPz8gMDtcbiAgICAgICAgaWYgKE1hdGguaHlwb3QoYXgsIGF5KSA+IDAuMjUpIHtcbiAgICAgICAgICB0aGlzLmFpbUFuZ2xlRGVnID0gKE1hdGguYXRhbjIoYXksIGF4KSAqIDE4MCkgLyBNYXRoLlBJO1xuICAgICAgICAgIHRoaXMuYWltUG93ZXIgPSBNYXRoLm1heCgwLjIsIE1hdGgubWluKDEsIE1hdGguaHlwb3QoYXgsIGF5KSkpO1xuICAgICAgICAgIGNoYW5nZWQgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGxhdW5jaEJ0biA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQpO1xuICAgICAgICBpZiAobGF1bmNoQnRuICYmICF0aGlzLmdhbWVwYWRQcmV2TGF1bmNoKSB7XG4gICAgICAgICAgdGhpcy5sYXVuY2hCaW5hcnkoKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmdhbWVwYWRQcmV2TGF1bmNoID0gbGF1bmNoQnRuO1xuICAgICAgfVxuXG4gICAgICBpZiAoY2hhbmdlZCkge1xuICAgICAgICB0aGlzLnJlY29tcHV0ZVByZXZpZXcoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBoeXNpY3MoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG1pc3Npb24gPSB0aGlzLmdldEN1cnJlbnRNaXNzaW9uKCk7XG4gICAgdGhpcy5iaW5hcnlPcmJpdEFuZ2xlICs9IGR0ICogKDQuMiArICgxNiAtIG1pc3Npb24uYmluYXJ5UmFkaXVzKSAqIDAuMjUpO1xuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdhaW1pbmcnKSB7XG4gICAgICBjb25zdCBzZXAgPSBtaXNzaW9uLmJpbmFyeVJhZGl1cztcbiAgICAgIHRoaXMuc3Rhcldhcm1TcHJpdGUuc2V0UG9zaXRpb24oXG4gICAgICAgIHRoaXMuYmluYXJ5Q2VudGVyLnggKyBNYXRoLmNvcyh0aGlzLmJpbmFyeU9yYml0QW5nbGUpICogc2VwLFxuICAgICAgICB0aGlzLmJpbmFyeUNlbnRlci55ICsgTWF0aC5zaW4odGhpcy5iaW5hcnlPcmJpdEFuZ2xlKSAqIHNlcCxcbiAgICAgICk7XG4gICAgICB0aGlzLnN0YXJDb29sU3ByaXRlLnNldFBvc2l0aW9uKFxuICAgICAgICB0aGlzLmJpbmFyeUNlbnRlci54IC0gTWF0aC5jb3ModGhpcy5iaW5hcnlPcmJpdEFuZ2xlKSAqIHNlcCxcbiAgICAgICAgdGhpcy5iaW5hcnlDZW50ZXIueSAtIE1hdGguc2luKHRoaXMuYmluYXJ5T3JiaXRBbmdsZSkgKiBzZXAsXG4gICAgICApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnZmx5aW5nJykge1xuICAgICAgY29uc3Qgc3Vic3RlcHMgPSA0O1xuICAgICAgY29uc3Qgc3ViRHQgPSBkdCAvIHN1YnN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdWJzdGVwczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHByZXZEaXN0ID0gTWF0aC5oeXBvdCh0aGlzLmJpbmFyeUNlbnRlci54LCB0aGlzLmJpbmFyeUNlbnRlci55KSB8fCAxO1xuICAgICAgICBjb25zdCBwcmV2UmRvdCA9XG4gICAgICAgICAgKHRoaXMuYmluYXJ5Q2VudGVyLnggKiB0aGlzLmJpbmFyeUNlbnRlci52eCArIHRoaXMuYmluYXJ5Q2VudGVyLnkgKiB0aGlzLmJpbmFyeUNlbnRlci52eSkgL1xuICAgICAgICAgIHByZXZEaXN0O1xuXG4gICAgICAgIHN0ZXBHcmF2aXR5KHRoaXMuYmluYXJ5Q2VudGVyLCBzdWJEdCk7XG5cbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QodGhpcy5iaW5hcnlDZW50ZXIueCwgdGhpcy5iaW5hcnlDZW50ZXIueSkgfHwgMTtcbiAgICAgICAgY29uc3QgcmRvdCA9XG4gICAgICAgICAgKHRoaXMuYmluYXJ5Q2VudGVyLnggKiB0aGlzLmJpbmFyeUNlbnRlci52eCArIHRoaXMuYmluYXJ5Q2VudGVyLnkgKiB0aGlzLmJpbmFyeUNlbnRlci52eSkgL1xuICAgICAgICAgIGRpc3Q7XG5cbiAgICAgICAgaWYgKGRpc3QgPD0gUl9DQVBUVVJFKSB7XG4gICAgICAgICAgdGhpcy50cmlnZ2VySG9yaXpvbkNhcHR1cmUoKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBpZiAocHJldlJkb3QgPCAwICYmIHJkb3QgPj0gMCAmJiBkaXN0IDw9IFJfSElMTFNfT1VURVIpIHtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJIaWxsc0JyZWFrdXAoKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoZGlzdCA+IFJfV09STERfQk9VTkQgKyAyNSAmJiByZG90ID4gMCkge1xuICAgICAgICAgIHRoaXMudHJpZ2dlckludGFjdEZseWJ5KCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHRoaXMuYmluYXJ5VHJhaWwucHVzaCh7IHg6IHRoaXMuYmluYXJ5Q2VudGVyLngsIHk6IHRoaXMuYmluYXJ5Q2VudGVyLnkgfSk7XG4gICAgICBpZiAodGhpcy5iaW5hcnlUcmFpbC5sZW5ndGggPiAxNDApIHRoaXMuYmluYXJ5VHJhaWwuc2hpZnQoKTtcblxuICAgICAgY29uc3Qgc2VwID0gbWlzc2lvbi5iaW5hcnlSYWRpdXM7XG4gICAgICB0aGlzLnN0YXJXYXJtU3ByaXRlLnNldFBvc2l0aW9uKFxuICAgICAgICB0aGlzLmJpbmFyeUNlbnRlci54ICsgTWF0aC5jb3ModGhpcy5iaW5hcnlPcmJpdEFuZ2xlKSAqIHNlcCxcbiAgICAgICAgdGhpcy5iaW5hcnlDZW50ZXIueSArIE1hdGguc2luKHRoaXMuYmluYXJ5T3JiaXRBbmdsZSkgKiBzZXAsXG4gICAgICApO1xuICAgICAgdGhpcy5zdGFyQ29vbFNwcml0ZS5zZXRQb3NpdGlvbihcbiAgICAgICAgdGhpcy5iaW5hcnlDZW50ZXIueCAtIE1hdGguY29zKHRoaXMuYmluYXJ5T3JiaXRBbmdsZSkgKiBzZXAsXG4gICAgICAgIHRoaXMuYmluYXJ5Q2VudGVyLnkgLSBNYXRoLnNpbih0aGlzLmJpbmFyeU9yYml0QW5nbGUpICogc2VwLFxuICAgICAgKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2JyZWFrdXAnKSB7XG4gICAgICB0aGlzLnBoYXNlVGltZXIgKz0gZHQ7XG4gICAgICBjb25zdCBzdWJzdGVwcyA9IDQ7XG4gICAgICBjb25zdCBzdWJEdCA9IGR0IC8gc3Vic3RlcHM7XG5cbiAgICAgIGlmICh0aGlzLmNhcHR1cmVkU3Rhcikge1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN1YnN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzdGVwR3Jhdml0eSh0aGlzLmNhcHR1cmVkU3Rhciwgc3ViRHQpO1xuICAgICAgICAgIC8vIENsYW1wIG1pbmltdW0gZGlzdGFuY2Ugc2xpZ2h0bHkgb3V0c2lkZSBob3Jpem9uIGZvciBjbGVhbiB2aXN1YWwgUy1zdGFyIG9yYml0XG4gICAgICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QodGhpcy5jYXB0dXJlZFN0YXIueCwgdGhpcy5jYXB0dXJlZFN0YXIueSk7XG4gICAgICAgICAgaWYgKGQgPCBSX0NBUFRVUkUgKyA4KSB7XG4gICAgICAgICAgICBjb25zdCBzY2FsZSA9IChSX0NBUFRVUkUgKyA4KSAvIChkIHx8IDEpO1xuICAgICAgICAgICAgdGhpcy5jYXB0dXJlZFN0YXIueCAqPSBzY2FsZTtcbiAgICAgICAgICAgIHRoaXMuY2FwdHVyZWRTdGFyLnkgKj0gc2NhbGU7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIHRoaXMuY2FwdHVyZWRTdGFyLnRyYWlsLnB1c2goeyB4OiB0aGlzLmNhcHR1cmVkU3Rhci54LCB5OiB0aGlzLmNhcHR1cmVkU3Rhci55IH0pO1xuICAgICAgICBpZiAodGhpcy5jYXB0dXJlZFN0YXIudHJhaWwubGVuZ3RoID4gMTgwKSB0aGlzLmNhcHR1cmVkU3Rhci50cmFpbC5zaGlmdCgpO1xuICAgICAgICB0aGlzLnN0YXJXYXJtU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMuY2FwdHVyZWRTdGFyLngsIHRoaXMuY2FwdHVyZWRTdGFyLnkpO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5lamVjdGVkU3Rhcikge1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN1YnN0ZXBzOyBpKyspIHtcbiAgICAgICAgICAvLyBIeXBlcnZlbG9jaXR5IHN0YXIgbW92ZXMgbmVhcmx5IHN0cmFpZ2h0IG9uIGh5cGVyYm9saWMgZXNjYXBlXG4gICAgICAgICAgdGhpcy5lamVjdGVkU3Rhci54ICs9IHRoaXMuZWplY3RlZFN0YXIudnggKiBzdWJEdDtcbiAgICAgICAgICB0aGlzLmVqZWN0ZWRTdGFyLnkgKz0gdGhpcy5lamVjdGVkU3Rhci52eSAqIHN1YkR0O1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuZWplY3RlZFN0YXIudHJhaWwucHVzaCh7IHg6IHRoaXMuZWplY3RlZFN0YXIueCwgeTogdGhpcy5lamVjdGVkU3Rhci55IH0pO1xuICAgICAgICB0aGlzLnN0YXJDb29sU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMuZWplY3RlZFN0YXIueCwgdGhpcy5lamVjdGVkU3Rhci55KTtcbiAgICAgICAgY29uc3QgbWlkWCA9IHRoaXMuYnJlYWt1cFBvaW50XG4gICAgICAgICAgPyAodGhpcy5icmVha3VwUG9pbnQueCArIHRoaXMuZWplY3RlZFN0YXIueCkgKiAwLjVcbiAgICAgICAgICA6IHRoaXMuZWplY3RlZFN0YXIueCAqIDAuNztcbiAgICAgICAgY29uc3QgbWlkWSA9IHRoaXMuYnJlYWt1cFBvaW50XG4gICAgICAgICAgPyAodGhpcy5icmVha3VwUG9pbnQueSArIHRoaXMuZWplY3RlZFN0YXIueSkgKiAwLjVcbiAgICAgICAgICA6IHRoaXMuZWplY3RlZFN0YXIueSAqIDAuNztcbiAgICAgICAgdGhpcy5sYWJlbFNwZWVkVGFnXG4gICAgICAgICAgLnNldFBvc2l0aW9uKG1pZFgsIG1pZFkgLSAxMilcbiAgICAgICAgICAuc2V0VGV4dChgJHt0aGlzLmVqZWN0aW9uS21TLnRvTG9jYWxlU3RyaW5nKCl9IGttL3NgKVxuICAgICAgICAgIC5zZXRWaXNpYmxlKHRydWUpO1xuXG4gICAgICAgIC8vIEVtaXQgYmxhemluZyB3aGl0ZSBoeXBlcnZlbG9jaXR5IHNwYXJrc1xuICAgICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgICB4OiB0aGlzLmVqZWN0ZWRTdGFyLnggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA2LFxuICAgICAgICAgIHk6IHRoaXMuZWplY3RlZFN0YXIueSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDYsXG4gICAgICAgICAgdng6IC10aGlzLmVqZWN0ZWRTdGFyLnZ4ICogMC4xMiArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDM1LFxuICAgICAgICAgIHZ5OiAtdGhpcy5lamVjdGVkU3Rhci52eSAqIDAuMTIgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAzNSxcbiAgICAgICAgICBsaWZlOiAwLjQ4LFxuICAgICAgICAgIG1heExpZmU6IDAuNDgsXG4gICAgICAgICAgc2l6ZTogMi42ICsgTWF0aC5yYW5kb20oKSAqIDIuMixcbiAgICAgICAgICBjb2xvcjogTWF0aC5yYW5kb20oKSA+IDAuMzUgPyAweGZmZmZmZiA6IDB4N2VlOGZmLFxuICAgICAgICB9KTtcblxuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdCh0aGlzLmVqZWN0ZWRTdGFyLngsIHRoaXMuZWplY3RlZFN0YXIueSk7XG4gICAgICAgIGlmIChkaXN0ID49IFJfVEVMRU1FVFJZX0VER0UgfHwgdGhpcy5waGFzZVRpbWVyID4gMS43NSkge1xuICAgICAgICAgIHRoaXMuZW50ZXJUcmFjaW5nUGhhc2UoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAndHJhY2luZycgfHwgdGhpcy5waGFzZSA9PT0gJ3RyYWNlZCcpIHtcbiAgICAgIC8vIEtlZXAgdGhlIGNhcHR1cmVkIFMtc3RhciBncmFjZWZ1bGx5IG9yYml0aW5nIFNnciBBKiBkdXJpbmcgdHJhY2luZyFcbiAgICAgIGlmICh0aGlzLmNhcHR1cmVkU3Rhcikge1xuICAgICAgICBjb25zdCBzdWJzdGVwcyA9IDM7XG4gICAgICAgIGNvbnN0IHN1YkR0ID0gZHQgLyBzdWJzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdWJzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc3RlcEdyYXZpdHkodGhpcy5jYXB0dXJlZFN0YXIsIHN1YkR0KTtcbiAgICAgICAgICBjb25zdCBkID0gTWF0aC5oeXBvdCh0aGlzLmNhcHR1cmVkU3Rhci54LCB0aGlzLmNhcHR1cmVkU3Rhci55KTtcbiAgICAgICAgICBpZiAoZCA8IFJfQ0FQVFVSRSArIDgpIHtcbiAgICAgICAgICAgIGNvbnN0IHNjYWxlID0gKFJfQ0FQVFVSRSArIDgpIC8gKGQgfHwgMSk7XG4gICAgICAgICAgICB0aGlzLmNhcHR1cmVkU3Rhci54ICo9IHNjYWxlO1xuICAgICAgICAgICAgdGhpcy5jYXB0dXJlZFN0YXIueSAqPSBzY2FsZTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5jYXB0dXJlZFN0YXIudHJhaWwucHVzaCh7IHg6IHRoaXMuY2FwdHVyZWRTdGFyLngsIHk6IHRoaXMuY2FwdHVyZWRTdGFyLnkgfSk7XG4gICAgICAgIGlmICh0aGlzLmNhcHR1cmVkU3Rhci50cmFpbC5sZW5ndGggPiAxODApIHRoaXMuY2FwdHVyZWRTdGFyLnRyYWlsLnNoaWZ0KCk7XG4gICAgICAgIHRoaXMuc3Rhcldhcm1TcHJpdGUuc2V0UG9zaXRpb24odGhpcy5jYXB0dXJlZFN0YXIueCwgdGhpcy5jYXB0dXJlZFN0YXIueSk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAndHJhY2luZycgJiYgdGhpcy5hdXRvVHJhY2luZykge1xuICAgICAgICB0aGlzLnRyYWNlUHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCB0aGlzLnRyYWNlUHJvZ3Jlc3MgKyBkdCAqIDEuMTgpO1xuICAgICAgICB0aGlzLnNlcnZpY2VzLnVpLnVwZGF0ZVRyYWNlQmFubmVyKFxuICAgICAgICAgIHRydWUsXG4gICAgICAgICAgdGhpcy50cmFjZVByb2dyZXNzLFxuICAgICAgICAgIHRoaXMuZWplY3Rpb25LbVMsXG4gICAgICAgICAgdGhpcy5wcm9wZXJNb3Rpb25NYXNZcixcbiAgICAgICAgKTtcbiAgICAgICAgaWYgKHRoaXMudHJhY2VQcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgICAgdGhpcy5maW5pc2hUcmFjZUxvY2soKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnY2FwdHVyZWQnIHx8IHRoaXMucGhhc2UgPT09ICdmbHlieScpIHtcbiAgICAgIHRoaXMucGhhc2VUaW1lciArPSBkdDtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnY2FwdHVyZWQnKSB7XG4gICAgICAgIGNvbnN0IHNocmluayA9IE1hdGgubWF4KDAsIDEgLSB0aGlzLnBoYXNlVGltZXIgKiAyLjIpO1xuICAgICAgICB0aGlzLnN0YXJXYXJtU3ByaXRlLnNldEFscGhhKHNocmluayk7XG4gICAgICAgIHRoaXMuc3RhckNvb2xTcHJpdGUuc2V0QWxwaGEoc2hyaW5rKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnBoYXNlVGltZXIgPiAxLjM1ICYmICF0aGlzLnNlcnZpY2VzLnVpLm1vZGFsT3Blbikge1xuICAgICAgICB0aGlzLnJlc2V0U2hvdCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckhpbGxzQnJlYWt1cCgpOiB2b2lkIHtcbiAgICBjb25zdCBtaXNzaW9uID0gdGhpcy5nZXRDdXJyZW50TWlzc2lvbigpO1xuICAgIGNvbnN0IHJlc3VsdCA9IHJlc29sdmVIaWxsc0JyZWFrdXAodGhpcy5iaW5hcnlDZW50ZXIsIG1pc3Npb24pO1xuICAgIHRoaXMuY2FwdHVyZWRTdGFyID0gcmVzdWx0LmNhcHR1cmVkO1xuICAgIHRoaXMuZWplY3RlZFN0YXIgPSByZXN1bHQuZWplY3RlZDtcbiAgICB0aGlzLmVqZWN0aW9uS21TID0gcmVzdWx0LmVqZWN0aW9uS21TO1xuICAgIHRoaXMucHJvcGVyTW90aW9uTWFzWXIgPSByZXN1bHQucHJvcGVyTW90aW9uTWFzWXI7XG4gICAgdGhpcy5vcmlnaW5FcnJvclBjID0gcmVzdWx0Lm9yaWdpbkVycm9yUGM7XG4gICAgdGhpcy5icmVha3VwUG9pbnQgPSB7IHg6IHRoaXMuYmluYXJ5Q2VudGVyLngsIHk6IHRoaXMuYmluYXJ5Q2VudGVyLnkgfTtcbiAgICB0aGlzLnBoYXNlID0gJ2JyZWFrdXAnO1xuICAgIHRoaXMucGhhc2VUaW1lciA9IDA7XG5cbiAgICB0aGlzLnNlcnZpY2VzLmF1ZGlvLnBsYXkoJ3RpZGFsX2JyZWFrdXAnKTtcbiAgICB0aGlzLnNlcnZpY2VzLmF1ZGlvLnBsYXkoJ2h5cGVydmVsb2NpdHlfd2hvb3NoJywgeyB2b2x1bWU6IDAuNzIgfSk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjEwLCAwLjAwNik7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigyNSk7XG5cbiAgICAvLyBTaG9ja3dhdmUgJiBidXJzdCBzcGFya3MgYXQgYnJlYWt1cCBwb2ludFxuICAgIHRoaXMuc2hvY2t3YXZlcy5wdXNoKHtcbiAgICAgIHg6IHRoaXMuYnJlYWt1cFBvaW50LngsXG4gICAgICB5OiB0aGlzLmJyZWFrdXBQb2ludC55LFxuICAgICAgcmFkaXVzOiAxMCxcbiAgICAgIG1heFJhZGl1czogMTEwLFxuICAgICAgY29sb3I6IDB4ZmZmZmZmLFxuICAgICAgYWxwaGE6IDAuOTUsXG4gICAgfSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyNDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gKGkgLyAyNCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZCA9IDY1ICsgTWF0aC5yYW5kb20oKSAqIDE0MDtcbiAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICB4OiB0aGlzLmJyZWFrdXBQb2ludC54LFxuICAgICAgICB5OiB0aGlzLmJyZWFrdXBQb2ludC55LFxuICAgICAgICB2eDogTWF0aC5jb3MoYSkgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhKSAqIHNwZCxcbiAgICAgICAgbGlmZTogMC42NSxcbiAgICAgICAgbWF4TGlmZTogMC42NSxcbiAgICAgICAgc2l6ZTogMyArIE1hdGgucmFuZG9tKCkgKiAyLFxuICAgICAgICBjb2xvcjogaSAlIDIgPT09IDAgPyAweGZmZmZmZiA6IDB4ZmZiZTVjLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jSHVkVGVsZW1ldHJ5KCk7XG4gICAgaWYgKCF0aGlzLm1heWJlU2hvd0NvbmNlcHQoJ3RpZGFsX2JyZWFrdXAnLCBmYWxzZSkgJiYgdGhpcy5lamVjdGlvbkttUyA+PSAxMDAwKSB7XG4gICAgICB0aGlzLm1heWJlU2hvd0NvbmNlcHQoJ2h5cGVydmVsb2NpdHlfc3RhcicsIGZhbHNlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGVudGVyVHJhY2luZ1BoYXNlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5lamVjdGVkU3RhcikgcmV0dXJuO1xuICAgIHRoaXMucGhhc2UgPSAndHJhY2luZyc7XG4gICAgdGhpcy5lamVjdGVkRW5kUG9pbnQgPSB7IHg6IHRoaXMuZWplY3RlZFN0YXIueCwgeTogdGhpcy5lamVjdGVkU3Rhci55IH07XG4gICAgdGhpcy50cmFjZVByb2dyZXNzID0gMDtcbiAgICB0aGlzLmF1dG9UcmFjaW5nID0gZmFsc2U7XG4gICAgdGhpcy5zZXJ2aWNlcy51aS51cGRhdGVUcmFjZUJhbm5lcihcbiAgICAgIHRydWUsXG4gICAgICAwLFxuICAgICAgdGhpcy5lamVjdGlvbkttUyxcbiAgICAgIHRoaXMucHJvcGVyTW90aW9uTWFzWXIsXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckhvcml6b25DYXB0dXJlKCk6IHZvaWQge1xuICAgIHRoaXMucGhhc2UgPSAnY2FwdHVyZWQnO1xuICAgIHRoaXMucGhhc2VUaW1lciA9IDA7XG4gICAgdGhpcy5zZXJ2aWNlcy5hdWRpby5wbGF5KCdob3Jpem9uX2NhcHR1cmUnKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyNjAsIDAuMDA5KTtcbiAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDM1KTtcblxuICAgIHRoaXMuc2hvY2t3YXZlcy5wdXNoKHtcbiAgICAgIHg6IDAsXG4gICAgICB5OiAwLFxuICAgICAgcmFkaXVzOiBSX0NBUFRVUkUsXG4gICAgICBtYXhSYWRpdXM6IDE0LFxuICAgICAgY29sb3I6IDB4ZmY2YjdhLFxuICAgICAgYWxwaGE6IDAuOSxcbiAgICB9KTtcblxuICAgIGNvbnN0IHNhdmUgPSB0aGlzLnNlcnZpY2VzLnN0b3JhZ2UuZGF0YTtcbiAgICBpZiAoIXNhdmUudW5sb2NrZWRMb2dzLmluY2x1ZGVzKCdsb2dfZXZlbnRfaG9yaXpvbicpKSB7XG4gICAgICBzYXZlLnVubG9ja2VkTG9ncy5wdXNoKCdsb2dfZXZlbnRfaG9yaXpvbicpO1xuICAgICAgdGhpcy5zeW5jSHVkVGVsZW1ldHJ5KCk7XG4gICAgICB2b2lkIHRoaXMuc2VydmljZXMuc3RvcmFnZS5wZXJzaXN0Tm93KCk7XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLm1heWJlU2hvd0NvbmNlcHQoJ2hvcml6b25fY2FwdHVyZScsIHRydWUpKSB7XG4gICAgICB0aGlzLnNlcnZpY2VzLnVpLnNob3dUb2FzdCgnSG9yaXpvbiBDYXB0dXJlISBBaW0gd2lkZXIgdG8gc2tpbSB0aGUgZ2xvd2luZyBUaWRhbCBCcmVha3VwIFJhZGl1cy4nKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJJbnRhY3RGbHlieSgpOiB2b2lkIHtcbiAgICB0aGlzLnBoYXNlID0gJ2ZseWJ5JztcbiAgICB0aGlzLnBoYXNlVGltZXIgPSAwO1xuXG4gICAgY29uc3Qgc2F2ZSA9IHRoaXMuc2VydmljZXMuc3RvcmFnZS5kYXRhO1xuICAgIGlmICghc2F2ZS51bmxvY2tlZExvZ3MuaW5jbHVkZXMoJ2xvZ19pbnRhY3RfZmx5YnknKSkge1xuICAgICAgc2F2ZS51bmxvY2tlZExvZ3MucHVzaCgnbG9nX2ludGFjdF9mbHlieScpO1xuICAgICAgdGhpcy5zeW5jSHVkVGVsZW1ldHJ5KCk7XG4gICAgICB2b2lkIHRoaXMuc2VydmljZXMuc3RvcmFnZS5wZXJzaXN0Tm93KCk7XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLm1heWJlU2hvd0NvbmNlcHQoJ2ludGFjdF9mbHlieScsIHRydWUpKSB7XG4gICAgICB0aGlzLnNlcnZpY2VzLnVpLnNob3dUb2FzdCgnSW50YWN0IEZseWJ5ISBBaW0gY2xvc2VyIGluc2lkZSB0aGUgZGFzaGVkIFRpZGFsIEJyZWFrdXAgUmFkaXVzLicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGFydGljbGVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnNwYXJrc1tpXTtcbiAgICAgIHAubGlmZSAtPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc2hvY2t3YXZlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc2hvY2t3YXZlc1tpXTtcbiAgICAgIHMucmFkaXVzICs9IChzLm1heFJhZGl1cyAtIHMucmFkaXVzKSAqIE1hdGgubWluKDEsIGR0ICogNi41KTtcbiAgICAgIHMuYWxwaGEgLT0gZHQgKiAxLjQ1O1xuICAgICAgaWYgKHMuYWxwaGEgPD0gMC4wMikge1xuICAgICAgICB0aGlzLnNob2Nrd2F2ZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQWxsKCk6IHZvaWQge1xuICAgIHRoaXMucmVuZGVyQmFja2dyb3VuZFN0YXJzKCk7XG4gICAgdGhpcy5yZW5kZXJSaW5nc0FuZEd1aWRlcygpO1xuICAgIHRoaXMucmVuZGVyVHJhaWxzQW5kVGVsZW1ldHJ5KCk7XG4gICAgdGhpcy5yZW5kZXJFZmZlY3RzKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckJhY2tncm91bmRTdGFycygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5iZ0dyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IHN0IG9mIHRoaXMudHdpbmtsZVN0YXJzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IDAuMjIgKyAwLjQ1ICogKDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIHN0LnNwZWVkICsgc3QucGhhc2UpKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZGJlYWZlLCBhbHBoYSk7XG4gICAgICBnLmZpbGxDaXJjbGUoc3QueCwgc3QueSwgc3Quc2l6ZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJSaW5nc0FuZEd1aWRlcygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5yaW5nR3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gU3VidGxlIG91dGVyIHRlbGVtZXRyeSByYWRhciBjaXJjbGVcbiAgICBnLmxpbmVTdHlsZSgxLCAweDNiNGQ4YywgMC4yOCk7XG4gICAgZy5zdHJva2VDaXJjbGUoMCwgMCwgUl9URUxFTUVUUllfRURHRSk7XG5cbiAgICAvLyBUaWRhbCBCcmVha3VwIFN3ZWV0LVNwb3QgdHJhbnNsdWNlbnQgcmluZyBiYW5kIChiZXR3ZWVuIFJfQ0FQVFVSRSBhbmQgUl9ISUxMU19PVVRFUilcbiAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDIuNCk7XG4gICAgY29uc3QgaGlsbHNIaWdobGlnaHQgPVxuICAgICAgdGhpcy50dXRvcmlhbFN0ZXAgPT09IDEgPyAwLjIyICsgcHVsc2UgKiAwLjEyIDogMC4wNyArIHB1bHNlICogMC4wNDtcbiAgICBnLmxpbmVTdHlsZShSX0hJTExTX09VVEVSIC0gUl9DQVBUVVJFLCAweDM4YmRmOCwgaGlsbHNIaWdobGlnaHQpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKDAsIDAsIChSX0hJTExTX09VVEVSICsgUl9DQVBUVVJFKSAqIDAuNSk7XG5cbiAgICAvLyBEYXNoZWQgZ2xvd2luZyBUaWRhbCBCcmVha3VwIFJhZGl1cyAoSGlsbHMgUmFkaXVzKVxuICAgIGNvbnN0IGRhc2hDb3VudCA9IDQ0O1xuICAgIGNvbnN0IHJvdE9mZnNldCA9IHRoaXMuc2ltVGltZSAqIDAuMTI7XG4gICAgY29uc3QgcmluZ0FscGhhID0gdGhpcy50dXRvcmlhbFN0ZXAgPT09IDEgPyAwLjk1IDogMC43MjtcbiAgICBnLmxpbmVTdHlsZSh0aGlzLnR1dG9yaWFsU3RlcCA9PT0gMSA/IDMuMiA6IDIuMiwgMHg1Y2UxZmYsIHJpbmdBbHBoYSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBkYXNoQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYTAgPSByb3RPZmZzZXQgKyAoaSAvIGRhc2hDb3VudCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IGExID0gYTAgKyAoTWF0aC5QSSAqIDIpIC8gKGRhc2hDb3VudCAqIDEuODUpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcuYXJjKDAsIDAsIFJfSElMTFNfUklORywgYTAsIGExLCBmYWxzZSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBFdmVudCBIb3Jpem9uIGNvcmUgY2lyY2xlICsgcGhvdG9uIHJpbmdcbiAgICBnLmZpbGxTdHlsZSgweDAzMDQwYSwgMC45OCk7XG4gICAgZy5maWxsQ2lyY2xlKDAsIDAsIFJfSE9SSVpPTik7XG4gICAgZy5saW5lU3R5bGUodGhpcy50dXRvcmlhbFN0ZXAgPT09IDAgPyAzLjUgOiAyLCAweGZmYmU1YywgMC44NSk7XG4gICAgZy5zdHJva2VDaXJjbGUoMCwgMCwgUl9IT1JJWk9OICsgMSk7XG5cbiAgICAvLyBUdXRvcmlhbCBoaWdobGlnaHQgcmluZyBhcm91bmQgYmluYXJ5IGlmIG9uIHN0ZXAgMlxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMucGhhc2UgPT09ICdhaW1pbmcnKSB7XG4gICAgICBjb25zdCBtID0gdGhpcy5nZXRDdXJyZW50TWlzc2lvbigpO1xuICAgICAgY29uc3QgcmluZ0NvbG9yID0gdGhpcy50dXRvcmlhbFN0ZXAgPT09IDIgPyAweDVjZjJiNCA6IDB4NWNlMWZmO1xuICAgICAgZy5saW5lU3R5bGUoMS42LCByaW5nQ29sb3IsIDAuNDUgKyBwdWxzZSAqIDAuMyk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShtLnNwYXduUG9zLngsIG0uc3Bhd25Qb3MueSwgbS5iaW5hcnlSYWRpdXMgKyAxNiArIHB1bHNlICogNCk7XG4gICAgICBnLmxpbmVTdHlsZSgxLCAweGZmZmZmZiwgMC4yNSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShtLnNwYXduUG9zLngsIG0uc3Bhd25Qb3MueSwgbS5iaW5hcnlSYWRpdXMpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVHJhaWxzQW5kVGVsZW1ldHJ5KCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnRyYWlsR3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gQWltaW5nIHRyYWplY3RvcnkgcHJldmlldyAmIHZlY3RvciBhcnJvd1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMucGhhc2UgPT09ICdhaW1pbmcnICYmIHRoaXMucHJldmlldykge1xuICAgICAgY29uc3QgbSA9IHRoaXMuZ2V0Q3VycmVudE1pc3Npb24oKTtcbiAgICAgIGNvbnN0IGNvbG9yID1cbiAgICAgICAgdGhpcy5wcmV2aWV3Lm91dGNvbWUgPT09ICd0aWRhbCdcbiAgICAgICAgICA/IDB4NWNmMmI0XG4gICAgICAgICAgOiB0aGlzLnByZXZpZXcub3V0Y29tZSA9PT0gJ2hvcml6b24nXG4gICAgICAgICAgICA/IDB4ZmY2YjdhXG4gICAgICAgICAgICA6IDB4N2FhOGZmO1xuXG4gICAgICBjb25zdCBwdHMgPSB0aGlzLnByZXZpZXcucG9pbnRzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwdHMubGVuZ3RoIC0gMTsgaSsrKSB7XG4gICAgICAgIGlmIChpICUgMiA9PT0gMSkgY29udGludWU7XG4gICAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMC4xNSwgMC45IC0gKGkgLyBwdHMubGVuZ3RoKSAqIDAuNyk7XG4gICAgICAgIGcubGluZVN0eWxlKDIuNiwgY29sb3IsIGFscGhhKTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8ocHRzW2ldLngsIHB0c1tpXS55KTtcbiAgICAgICAgZy5saW5lVG8ocHRzW2kgKyAxXS54LCBwdHNbaSArIDFdLnkpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cblxuICAgICAgLy8gUHJlZGljdGVkIGJyZWFrdXAgbWFya2VyIGRvdFxuICAgICAgaWYgKHRoaXMucHJldmlldy5vdXRjb21lID09PSAndGlkYWwnICYmIHB0cy5sZW5ndGggPiAwKSB7XG4gICAgICAgIGNvbnN0IGxhc3QgPSBwdHNbcHRzLmxlbmd0aCAtIDFdO1xuICAgICAgICBnLmZpbGxTdHlsZSgweDVjZjJiNCwgMC45Mik7XG4gICAgICAgIGcuZmlsbENpcmNsZShsYXN0LngsIGxhc3QueSwgNik7XG4gICAgICAgIGcubGluZVN0eWxlKDIsIDB4ZmZmZmZmLCAwLjcpO1xuICAgICAgICBnLnN0cm9rZUNpcmNsZShsYXN0LngsIGxhc3QueSwgMTEpO1xuICAgICAgfVxuXG4gICAgICAvLyBBaW0gdmVjdG9yIGFycm93IGZyb20gYmluYXJ5IGNlbnRlclxuICAgICAgY29uc3QgcmFkID0gKHRoaXMuYWltQW5nbGVEZWcgKiBNYXRoLlBJKSAvIDE4MDtcbiAgICAgIGNvbnN0IGFycm93TGVuID0gNDIgKyB0aGlzLmFpbVBvd2VyICogNzY7XG4gICAgICBjb25zdCB0aXBYID0gbS5zcGF3blBvcy54ICsgTWF0aC5jb3MocmFkKSAqIGFycm93TGVuO1xuICAgICAgY29uc3QgdGlwWSA9IG0uc3Bhd25Qb3MueSArIE1hdGguc2luKHJhZCkgKiBhcnJvd0xlbjtcbiAgICAgIGcubGluZVN0eWxlKDMsIDB4ZmZmZmZmLCAwLjg1KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhtLnNwYXduUG9zLngsIG0uc3Bhd25Qb3MueSk7XG4gICAgICBnLmxpbmVUbyh0aXBYLCB0aXBZKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBBcnJvd2hlYWRcbiAgICAgIGNvbnN0IGhlYWRMZW4gPSAxMTtcbiAgICAgIGcuZmlsbFN0eWxlKGNvbG9yLCAwLjk1KTtcbiAgICAgIGcuZmlsbFRyaWFuZ2xlKFxuICAgICAgICB0aXBYLFxuICAgICAgICB0aXBZLFxuICAgICAgICB0aXBYIC0gTWF0aC5jb3MocmFkIC0gMC40NSkgKiBoZWFkTGVuLFxuICAgICAgICB0aXBZIC0gTWF0aC5zaW4ocmFkIC0gMC40NSkgKiBoZWFkTGVuLFxuICAgICAgICB0aXBYIC0gTWF0aC5jb3MocmFkICsgMC40NSkgKiBoZWFkTGVuLFxuICAgICAgICB0aXBZIC0gTWF0aC5zaW4ocmFkICsgMC40NSkgKiBoZWFkTGVuLFxuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyBBcHByb2FjaCBiaW5hcnkgdHJhaWxcbiAgICBpZiAodGhpcy5iaW5hcnlUcmFpbC5sZW5ndGggPiAxKSB7XG4gICAgICBnLmxpbmVTdHlsZSgyLjIsIDB4OGNiOGZmLCAwLjQ1KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyh0aGlzLmJpbmFyeVRyYWlsWzBdLngsIHRoaXMuYmluYXJ5VHJhaWxbMF0ueSk7XG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8IHRoaXMuYmluYXJ5VHJhaWwubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgZy5saW5lVG8odGhpcy5iaW5hcnlUcmFpbFtpXS54LCB0aGlzLmJpbmFyeVRyYWlsW2ldLnkpO1xuICAgICAgfVxuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gQ2FwdHVyZWQgUy1zdGFyIGdvbGRlbiBvcmJpdCB0cmFpbFxuICAgIGlmICh0aGlzLmNhcHR1cmVkU3RhciAmJiB0aGlzLmNhcHR1cmVkU3Rhci50cmFpbC5sZW5ndGggPiAxKSB7XG4gICAgICBjb25zdCB0ciA9IHRoaXMuY2FwdHVyZWRTdGFyLnRyYWlsO1xuICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPCB0ci5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBhbHBoYSA9IChpIC8gdHIubGVuZ3RoKSAqIDAuNzg7XG4gICAgICAgIGcubGluZVN0eWxlKDIuNiwgMHhmZmJlNWMsIGFscGhhKTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8odHJbaSAtIDFdLngsIHRyW2kgLSAxXS55KTtcbiAgICAgICAgZy5saW5lVG8odHJbaV0ueCwgdHJbaV0ueSk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEVqZWN0ZWQgaHlwZXJ2ZWxvY2l0eSBzdGFyIEJMQVpJTkcgV0hJVEUgU1RSRUFLXG4gICAgaWYgKHRoaXMuZWplY3RlZFN0YXIgJiYgdGhpcy5lamVjdGVkU3Rhci50cmFpbC5sZW5ndGggPiAxKSB7XG4gICAgICBjb25zdCB0ciA9IHRoaXMuZWplY3RlZFN0YXIudHJhaWw7XG4gICAgICAvLyBPdXRlciBjeWFuLWJsdWUgcmVsYXRpdmlzdGljIGdsb3dcbiAgICAgIGcubGluZVN0eWxlKDExLCAweDVjZTFmZiwgMC4yNCk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8odHJbMF0ueCwgdHJbMF0ueSk7XG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8IHRyLmxlbmd0aDsgaSsrKSBnLmxpbmVUbyh0cltpXS54LCB0cltpXS55KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBNaWQgYmxhemluZyB3aGl0ZSBoYWxvXG4gICAgICBnLmxpbmVTdHlsZSg1LjUsIDB4ZTBmN2ZmLCAwLjY1KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyh0clswXS54LCB0clswXS55KTtcbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgdHIubGVuZ3RoOyBpKyspIGcubGluZVRvKHRyW2ldLngsIHRyW2ldLnkpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIFJhem9yLXNoYXJwIHB1cmUgd2hpdGUgY29yZSBzdHJlYWtcbiAgICAgIGcubGluZVN0eWxlKDIuNCwgMHhmZmZmZmYsIDEuMCk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8odHJbMF0ueCwgdHJbMF0ueSk7XG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8IHRyLmxlbmd0aDsgaSsrKSBnLmxpbmVUbyh0cltpXS54LCB0cltpXS55KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIFJldmVyc2UgVGVsZW1ldHJ5IGJhY2stdHJhY2UgYmVhbSAmIG5vZGVzXG4gICAgaWYgKCh0aGlzLnBoYXNlID09PSAndHJhY2luZycgfHwgdGhpcy5waGFzZSA9PT0gJ3RyYWNlZCcpICYmIHRoaXMuZWplY3RlZEVuZFBvaW50KSB7XG4gICAgICBjb25zdCBzeCA9IHRoaXMuZWplY3RlZEVuZFBvaW50Lng7XG4gICAgICBjb25zdCBzeSA9IHRoaXMuZWplY3RlZEVuZFBvaW50Lnk7XG5cbiAgICAgIC8vIEd1aWRlIGRhc2hlZCB2ZWN0b3IgZnJvbSBlamVjdGVkIHN0YXIgZGlyZWN0bHkgYmFjayB0byBTZ3IgQSogKDAsIDApXG4gICAgICBjb25zdCBub2RlcyA9IDg7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBub2RlczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHQgPSBpIC8gbm9kZXM7XG4gICAgICAgIGNvbnN0IG54ID0gc3ggKiAoMSAtIHQpO1xuICAgICAgICBjb25zdCBueSA9IHN5ICogKDEgLSB0KTtcbiAgICAgICAgY29uc3QgbG9ja2VkID0gdCA8PSB0aGlzLnRyYWNlUHJvZ3Jlc3M7XG4gICAgICAgIGcuZmlsbFN0eWxlKGxvY2tlZCA/IDB4NWNmMmI0IDogMHhmZmJlNWMsIGxvY2tlZCA/IDAuOTUgOiAwLjY1KTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKG54LCBueSwgbG9ja2VkID8gNS41IDogNCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEFjdGl2ZSB0cmFjZWQgcmV2ZXJzZSBiZWFtXG4gICAgICBpZiAodGhpcy50cmFjZVByb2dyZXNzID4gMC4wMSkge1xuICAgICAgICBjb25zdCBjdXJYID0gc3ggKiAoMSAtIHRoaXMudHJhY2VQcm9ncmVzcyk7XG4gICAgICAgIGNvbnN0IGN1clkgPSBzeSAqICgxIC0gdGhpcy50cmFjZVByb2dyZXNzKTtcbiAgICAgICAgZy5saW5lU3R5bGUoNiwgMHg1Y2YyYjQsIDAuMzUpO1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLm1vdmVUbyhzeCwgc3kpO1xuICAgICAgICBnLmxpbmVUbyhjdXJYLCBjdXJZKTtcbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgICAgZy5saW5lU3R5bGUoMi44LCAweDVjZjJiNCwgMSk7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKHN4LCBzeSk7XG4gICAgICAgIGcubGluZVRvKGN1clgsIGN1clkpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckVmZmVjdHMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZnhHcmFwaGljcztcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5zcGFya3MpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgcC5saWZlIC8gcC5tYXhMaWZlKTtcbiAgICAgIGcuZmlsbFN0eWxlKHAuY29sb3IsIGFscGhhKTtcbiAgICAgIGcuZmlsbENpcmNsZShwLngsIHAueSwgcC5zaXplICogYWxwaGEpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNob2Nrd2F2ZXMpIHtcbiAgICAgIGcubGluZVN0eWxlKDMsIHMuY29sb3IsIE1hdGgubWF4KDAsIHMuYWxwaGEpKTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKHMueCwgcy55LCBzLnJhZGl1cyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IHNhdmUgPSB0aGlzLnNlcnZpY2VzPy5zdG9yYWdlPy5kYXRhO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICBzY29yZTogc2F2ZT8uc2NvcmUgPz8gMCxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgbWlzc2lvbkluZGV4OiB0aGlzLm1pc3Npb25JbmRleCxcbiAgICAgIGVqZWN0aW9uS21TOiB0aGlzLmVqZWN0aW9uS21TLFxuICAgICAgYmVzdFZlbG9jaXR5S21TOiBzYXZlPy5iZXN0VmVsb2NpdHlLbVMgPz8gMCxcbiAgICAgIHRyYWNlZENvdW50OiBzYXZlPy50cmFjZWRDb3VudCA/PyAwLFxuICAgICAgdW5sb2NrZWRMb2dzQ291bnQ6IHNhdmU/LnVubG9ja2VkTG9ncy5sZW5ndGggPz8gMCxcbiAgICAgIHRyYWNlUHJvZ3Jlc3M6IHRoaXMudHJhY2VQcm9ncmVzcyxcbiAgICAgIHR1dG9yaWFsU3RlcDogdGhpcy50dXRvcmlhbFN0ZXAsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLmJpbmFyeUNlbnRlci54KSxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLmJpbmFyeUNlbnRlci55KSxcbiAgICAgICAgYWltQW5nbGVEZWc6IE1hdGgucm91bmQodGhpcy5haW1BbmdsZURlZyksXG4gICAgICAgIHBvd2VyOiBOdW1iZXIodGhpcy5haW1Qb3dlci50b0ZpeGVkKDIpKSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQ29uY2VwdENvbnRlbnQsIENvbmNlcHRJZCwgSm91cm5hbEVudHJ5LCBNaXNzaW9uQ29uZmlnLCBUdXRvcmlhbFN0ZXAgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBNSVNTSU9OUzogTWlzc2lvbkNvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgdGl0bGU6ICdGaXJzdCBIaWxscyBTbGluZ3Nob3QnLFxuICAgIGdvYWxUZXh0OiAnU2tpbSB0aGUgVGlkYWwgQnJlYWt1cCBSYWRpdXMgdG8gZWplY3QgYSBzdGFyIGF0IDEsMDAwKyBrbS9zLCB0aGVuIHRyYWNlIGl0IGJhY2sgdG8gU2dyIEEqLicsXG4gICAgdGFyZ2V0S21TOiAxMDAwLFxuICAgIHNwYXduUG9zOiB7IHg6IC0zMDAsIHk6IDE2NSB9LFxuICAgIGJpbmFyeVJhZGl1czogMTUsXG4gICAgYmluYXJ5VGlnaHRuZXNzQm9vc3Q6IDEuMCxcbiAgICBkZWZhdWx0QWltQW5nbGVEZWc6IDExLFxuICAgIGRlZmF1bHRQb3dlcjogMC43MixcbiAgICBsb2dJZDogJ2xvZ19oaWxsc18xOTg4JyxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIHRpdGxlOiAnVGlnaHQgQmluYXJ5IEJvb3N0JyxcbiAgICBnb2FsVGV4dDogJ1RpZ2h0ZXIgcGFpcnMgc3RvcmUgbW9yZSBvcmJpdGFsIGVuZXJneSEgSGl0IDEsMjUwKyBrbS9zIGFuZCBjb25maXJtIGl0cyBnYWxhY3RpYy1jZW50ZXIgb3JpZ2luLicsXG4gICAgdGFyZ2V0S21TOiAxMjUwLFxuICAgIHNwYXduUG9zOiB7IHg6IC0zMTUsIHk6IC0xNTUgfSxcbiAgICBiaW5hcnlSYWRpdXM6IDEyLFxuICAgIGJpbmFyeVRpZ2h0bmVzc0Jvb3N0OiAxLjE1LFxuICAgIGRlZmF1bHRBaW1BbmdsZURlZzogLTExLFxuICAgIGRlZmF1bHRQb3dlcjogMC43MixcbiAgICBsb2dJZDogJ2xvZ19odnMxXzIwMDUnLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgdGl0bGU6ICdHYWlhIFByb3Blci1Nb3Rpb24gVHJhY2UnLFxuICAgIGdvYWxUZXh0OiAnTGF1bmNoIGZyb20gYSBzdGVlcCBhcHByb2FjaCB0byBzbGluZ3Nob3QgYSBydW5hd2F5IGFib3ZlIDEsNDUwIGttL3MgYW5kIGxvY2sgUmV2ZXJzZSBUZWxlbWV0cnkuJyxcbiAgICB0YXJnZXRLbVM6IDE0NTAsXG4gICAgc3Bhd25Qb3M6IHsgeDogMjg1LCB5OiAxODUgfSxcbiAgICBiaW5hcnlSYWRpdXM6IDEwLjUsXG4gICAgYmluYXJ5VGlnaHRuZXNzQm9vc3Q6IDEuMjYsXG4gICAgZGVmYXVsdEFpbUFuZ2xlRGVnOiAxNzEsXG4gICAgZGVmYXVsdFBvd2VyOiAwLjcyLFxuICAgIGxvZ0lkOiAnbG9nX2dhaWFfYmFja3RyYWNlJyxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIHRpdGxlOiAnRXh0cmVtZSBHYWxhY3RpYyBFc2NhcGUnLFxuICAgIGdvYWxUZXh0OiAnR3JhemUgdGhlIGlubmVyIFRpZGFsIFpvbmUgd2l0aCBhbiB1bHRyYS10aWdodCBwYWlyIHRvIHNoYXR0ZXIgMSw2NTArIGttL3MgKFM1LUhWUzEgY2xhc3MhKS4nLFxuICAgIHRhcmdldEttUzogMTY1MCxcbiAgICBzcGF3blBvczogeyB4OiAzMDAsIHk6IC0xNzUgfSxcbiAgICBiaW5hcnlSYWRpdXM6IDksXG4gICAgYmluYXJ5VGlnaHRuZXNzQm9vc3Q6IDEuMzgsXG4gICAgZGVmYXVsdEFpbUFuZ2xlRGVnOiAtMTcxLFxuICAgIGRlZmF1bHRQb3dlcjogMC43MixcbiAgICBsb2dJZDogJ2xvZ19zNV9odnMxJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBUVVRPUklBTF9TVEVQUzogVHV0b3JpYWxTdGVwW10gPSBbXG4gIHtcbiAgICB0aXRsZTogJ1R1dG9yaWFsIFx1MjAyMiBTdGVwIDEgb2YgMyBcdTIwMTQgTWVldCBTYWdpdHRhcml1cyBBKicsXG4gICAgYm9keTogJ0F0IHRoZSBjZW50ZXIgc2l0cyBTYWdpdHRhcml1cyBBKiAoU2dyIEEqKSwgb3VyIE1pbGt5IFdheVx1MjAxOXMgc3VwZXJtYXNzaXZlIGJsYWNrIGhvbGVcdTIwMTQ0IG1pbGxpb24gdGltZXMgaGVhdmllciB0aGFuIG91ciBTdW4hIEF2b2lkIGl0cyBkYXJrIGlubmVyIEV2ZW50IEhvcml6b24uJyxcbiAgICBoaWdobGlnaHQ6ICdzZ3JfYScsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJ1R1dG9yaWFsIFx1MjAyMiBTdGVwIDIgb2YgMyBcdTIwMTQgVGhlIFRpZGFsIEJyZWFrdXAgUmFkaXVzJyxcbiAgICBib2R5OiAnVGhlIGdsb3dpbmcgZGFzaGVkIHJpbmcgaXMgdGhlIFRpZGFsIEJyZWFrdXAgUmFkaXVzIChIaWxscyBSYWRpdXMpLiBJZiBhIGJpbmFyeSBzdGFyIHBhaXIgcGFzc2VzIGluc2lkZSB0aGlzIHN3ZWV0IHNwb3QsIGludGVuc2UgZ3Jhdml0eSByaXBzIHRoZSBwYWlyIGFwYXJ0IScsXG4gICAgaGlnaGxpZ2h0OiAnaGlsbHNfcmluZycsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJ1R1dG9yaWFsIFx1MjAyMiBTdGVwIDMgb2YgMyBcdTIwMTQgRHJhZyB0byBBaW0gJiBTbGluZ3Nob3QnLFxuICAgIGJvZHk6ICdEcmFnIGZyb20gdGhlIG9yYml0aW5nIGJpbmFyeSBwYWlyIHRvIGFpbSB0aGUgZGFzaGVkIHBhdGggaW50byB0aGUgY3lhbi1nb2xkIFRpZGFsIFpvbmUsIHRoZW4gcmVsZWFzZSB0byBsYXVuY2guIFdhdGNoIG9uZSBzdGFyIGdldCBjYXB0dXJlZCB3aGlsZSBpdHMgcGFydG5lciBibGFzdHMgYXdheSEnLFxuICAgIGhpZ2hsaWdodDogJ2JpbmFyeScsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ09OQ0VQVFM6IFJlY29yZDxDb25jZXB0SWQsIENvbmNlcHRDb250ZW50PiA9IHtcbiAgdGlkYWxfYnJlYWt1cDoge1xuICAgIGlkOiAndGlkYWxfYnJlYWt1cCcsXG4gICAgZXllYnJvdzogJ05ldyBEaXNjb3ZlcnkgXHUyMDIyIEdyYXZpdGF0aW9uYWwgUGh5c2ljcycsXG4gICAgdGl0bGU6ICdUaGUgSGlsbHMgTWVjaGFuaXNtJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ1doZW4gYSB0aWdodCBiaW5hcnkgc3RhciBwYWlyIHNraW1zIGluc2lkZSBhIGJsYWNrIGhvbGVcdTIwMTlzIFRpZGFsIEJyZWFrdXAgUmFkaXVzLCBncmF2aXR5IHB1bGxzIG11Y2ggaGFyZGVyIG9uIHRoZSBjbG9zZXIgc3RhciB0aGFuIHRoZSBmYXJ0aGVyIG9uZS4gVGhhdCB0aWRhbCB0dWcgc25hcHMgdGhlaXIgYm9uZDogb25lIHN0YXIgaXMgdHJhcHBlZCBpbiBhIHRpZ2h0IG9yYml0LCB3aGlsZSBpdHMgcGFydG5lciBzdGVhbHMgdGhlIGxlZnRvdmVyIG9yYml0YWwgZW5lcmd5IGFuZCByb2NrZXRzIGF3YXkhJyxcbiAgICB2b2NhYjpcbiAgICAgICdUaWRhbCBGb3JjZSBcdTIwMTQgdGhlIHN0cmV0Y2hpbmcgcHVsbCBvZiBncmF2aXR5IHdoZW4gb25lIHNpZGUgb2YgYW4gb2JqZWN0IChvciBzdGFyIHBhaXIpIGlzIGNsb3NlciB0byBhIG1hc3NpdmUgYm9keSB0aGFuIHRoZSBvdGhlciBzaWRlLicsXG4gICAgcmVhbFdvcmxkOlxuICAgICAgJ0FzdHJvbm9tZXIgSmFjayBIaWxscyBwcmVkaWN0ZWQgdGhpcyBleGFjdCBzbGluZ3Nob3QgaW4gMTk4OFx1MjAxNGFuZCBpdCBhbHNvIGV4cGxhaW5zIHRoZSBmYXN0IFwiUy1zdGFyc1wiIG9yYml0aW5nIHRpZ2h0bHkgYXJvdW5kIFNhZ2l0dGFyaXVzIEEqIHRvZGF5LicsXG4gIH0sXG4gIGh5cGVydmVsb2NpdHlfc3Rhcjoge1xuICAgIGlkOiAnaHlwZXJ2ZWxvY2l0eV9zdGFyJyxcbiAgICBleWVicm93OiAnTWlsZXN0b25lIFx1MjAyMiAxLDAwMCsga20vcyBBY2hpZXZlZCEnLFxuICAgIHRpdGxlOiAnSHlwZXJ2ZWxvY2l0eSBTdGFyIChIVlMpJyxcbiAgICBzdW1tYXJ5OlxuICAgICAgJ1lvdXIgZWplY3RlZCBzdGFyIGlzIG1vdmluZyBmYXN0ZXIgdGhhbiAxLDAwMCBrbS9zXHUyMDE0b3ZlciAyIG1pbGxpb24gbWlsZXMgcGVyIGhvdXIhIFRoYXQgaXMgd2VsbCBhYm92ZSB0aGUgTWlsa3kgV2F5XHUyMDE5cyBlc2NhcGUgc3BlZWQgKH41NTAga20vcyksIG1lYW5pbmcgdGhpcyBzdGFyIHdpbGwgbGVhdmUgb3VyIGdhbGF4eSBmb3JldmVyIGFuZCBzYWlsIGludG8gaW50ZXJnYWxhY3RpYyBzcGFjZS4nLFxuICAgIHZvY2FiOlxuICAgICAgJ0VzY2FwZSBWZWxvY2l0eSBcdTIwMTQgdGhlIG1pbmltdW0gc3BlZWQgbmVlZGVkIHRvIGJyZWFrIGNvbXBsZXRlbHkgZnJlZSBmcm9tIGEgcGxhbmV0XHUyMDE5cyBvciBnYWxheHlcdTIwMTlzIGdyYXZpdGF0aW9uYWwgcHVsbCB3aXRob3V0IGZhbGxpbmcgYmFjay4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdBdCAxLDAwMCBrbS9zLCBhIHN0YXIgY291bGQgdHJhdmVsIGZyb20gRWFydGggdG8gdGhlIE1vb24gaW4ganVzdCA2IG1pbnV0ZXMuIERvemVucyBvZiByZWFsIGh5cGVydmVsb2NpdHkgc3RhcnMgaGF2ZSBiZWVuIGRpc2NvdmVyZWQgc3RyZWFraW5nIG91dCBvZiB0aGUgTWlsa3kgV2F5LicsXG4gIH0sXG4gIHJldmVyc2VfdGVsZW1ldHJ5OiB7XG4gICAgaWQ6ICdyZXZlcnNlX3RlbGVtZXRyeScsXG4gICAgZXllYnJvdzogJ0FzdHJvbm9teSBXb3JrZmxvdyBcdTIwMjIgT3JpZ2luIFZlcmlmaWNhdGlvbicsXG4gICAgdGl0bGU6ICdSZXZlcnNlIFRlbGVtZXRyeSAmIFByb3BlciBNb3Rpb24nLFxuICAgIHN1bW1hcnk6XG4gICAgICAnSG93IGRvIHJlYWwgYXN0cm9ub21lcnMgcHJvdmUgYSBzcGVlZGluZyBzdGFyIGNhbWUgZnJvbSBTYWdpdHRhcml1cyBBKj8gVGhleSBtZWFzdXJlIGl0cyBzaWRld2F5cyBkcmlmdCBhY3Jvc3MgdGhlIHNreSAocHJvcGVyIG1vdGlvbikgYW5kIGl0cyBzcGVlZCB0b3dhcmQgb3IgYXdheSBmcm9tIHVzIChyYWRpYWwgdmVsb2NpdHkpLCB0aGVuIHJld2luZCBpdHMgcGF0aCBtaWxsaW9ucyBvZiB5ZWFycyBiYWNrd2FyZCEnLFxuICAgIHZvY2FiOlxuICAgICAgJ1Byb3BlciBNb3Rpb24gXHUyMDE0IGEgc3Rhclx1MjAxOXMgdGlueSBhcHBhcmVudCBzaWRld2F5cyBtb3Rpb24gYWNyb3NzIHRoZSBuaWdodCBza3ksIG1lYXN1cmVkIGluIG1pbGxpYXJjc2Vjb25kcyBwZXIgeWVhciAobWFzL3lyKS4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdUaGUgRXVyb3BlYW4gU3BhY2UgQWdlbmN5XHUyMDE5cyBHYWlhIHNwYWNlIHRlbGVzY29wZSB0cmFja3MgdGhlIDNEIHBvc2l0aW9ucyBhbmQgbW90aW9ucyBvZiBvdmVyIGEgYmlsbGlvbiBzdGFycywgbGV0dGluZyBpbnZlc3RpZ2F0b3JzIHRyYWNlIHJ1bmF3YXkgc3RhcnMgc3RyYWlnaHQgYmFjayB0byB0aGUgR2FsYWN0aWMgQ2VudGVyLicsXG4gIH0sXG4gIGhvcml6b25fY2FwdHVyZToge1xuICAgIGlkOiAnaG9yaXpvbl9jYXB0dXJlJyxcbiAgICBleWVicm93OiAnVG9vIENsb3NlIFx1MjAyMiBFdmVudCBIb3Jpem9uJyxcbiAgICB0aXRsZTogJ0hvcml6b24gQ2FwdHVyZScsXG4gICAgc3VtbWFyeTpcbiAgICAgICdZb3VyIGJpbmFyeSBzdGFyIHBhaXIgY3Jvc3NlZCBpbnNpZGUgU2FnaXR0YXJpdXMgQSpcdTIwMTlzIEV2ZW50IEhvcml6b25cdTIwMTR0aGUgcG9pbnQgb2Ygbm8gcmV0dXJuLiBPbmNlIGFueXRoaW5nIGNyb3NzZXMgdGhpcyBib3VuZGFyeSwgZXZlbiBsaWdodCBtb3ZpbmcgYXQgMzAwLDAwMCBrbS9zIGNhbm5vdCBlc2NhcGUuJyxcbiAgICB2b2NhYjpcbiAgICAgICdFdmVudCBIb3Jpem9uIFx1MjAxNCB0aGUgaW52aXNpYmxlIGJvdW5kYXJ5IGFyb3VuZCBhIGJsYWNrIGhvbGUgYmV5b25kIHdoaWNoIGdyYXZpdHkgaXMgc28gc3Ryb25nIHRoYXQgbm90aGluZyBjYW4gZXZlciBlc2NhcGUuJyxcbiAgICByZWFsV29ybGQ6XG4gICAgICAnVHJ5IGFpbWluZyBzbGlnaHRseSB3aWRlciBzbyB0aGUgZGFzaGVkIHByZXZpZXcgYXJjIHR1cm5zIGN5YW4tZ29sZCBpbnNpZGUgdGhlIFRpZGFsIEJyZWFrdXAgWm9uZSBpbnN0ZWFkIG9mIHJlZCEnLFxuICB9LFxuICBpbnRhY3RfZmx5Ynk6IHtcbiAgICBpZDogJ2ludGFjdF9mbHlieScsXG4gICAgZXllYnJvdzogJ1NhZmUgUGFzc2FnZSBcdTIwMjIgT3V0c2lkZSBIaWxscyBSYWRpdXMnLFxuICAgIHRpdGxlOiAnSW50YWN0IEJpbmFyeSBGbHlieScsXG4gICAgc3VtbWFyeTpcbiAgICAgICdZb3VyIGJpbmFyeSBwYWlyIGN1cnZlZCBhcm91bmQgU2FnaXR0YXJpdXMgQSosIGJ1dCBzdGF5ZWQgb3V0c2lkZSB0aGUgVGlkYWwgQnJlYWt1cCBSYWRpdXMuIEJlY2F1c2UgdGlkYWwgc3RyZXRjaGluZyBkcm9wcyBvZmYgcmFwaWRseSB3aXRoIGRpc3RhbmNlICgxL3JcdTAwQjMpLCB0aGUgdHdvIHN0YXJzIHN0YXllZCBzYWZlbHkgYm91bmQgdG9nZXRoZXIuJyxcbiAgICB2b2NhYjpcbiAgICAgICdQZXJpYXBzaXMgXHUyMDE0IHRoZSBjbG9zZXN0IHBvaW50IGluIGFuIG9yYml0IHRvIHRoZSBjZW50cmFsIGJvZHkgKGhlcmUsIFNhZ2l0dGFyaXVzIEEqKS4nLFxuICAgIHJlYWxXb3JsZDpcbiAgICAgICdNb3N0IGJpbmFyeSBzdGFycyB0aGF0IHBhc3MgbmVhciB0aGUgZ2FsYWN0aWMgY29yZSBzdGF5IG91dHNpZGUgdGhlIEhpbGxzIFJhZGl1cyBhbmQgc3Vydml2ZSBpbnRhY3QuIEFpbSBjbG9zZXIgdG8gdGhlIGdsb3dpbmcgZGFzaGVkIHJpbmcgdG8gdHJpZ2dlciBhIHNsaW5nc2hvdCEnLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEpPVVJOQUxfRU5UUklFUzogSm91cm5hbEVudHJ5W10gPSBbXG4gIHtcbiAgICBpZDogJ2xvZ19oaWxsc18xOTg4JyxcbiAgICB0aXRsZTogJ0xvZyAjMTogSmFjayBIaWxsc1x1MjAxOSAxOTg4IFByZWRpY3Rpb24nLFxuICAgIHllYXI6ICcxOTg4IFx1MjAyMiBUaGVvcmV0aWNhbCBEaXNjb3ZlcnknLFxuICAgIHN1bW1hcnk6XG4gICAgICAnQXN0cm9waHlzaWNpc3QgSmFjayBIaWxscyBjYWxjdWxhdGVkIHRoYXQgYSBzdXBlcm1hc3NpdmUgYmxhY2sgaG9sZSBjb3VsZCBzcGxpdCBhIHBhc3NpbmcgYmluYXJ5IHN0YXIgc3lzdGVtXHUyMDE0Y2FwdHVyaW5nIG9uZSBzdGFyIHdoaWxlIGxhdW5jaGluZyBpdHMgcGFydG5lciBhdCBvdmVyIDEsMDAwIGttL3MuJyxcbiAgICB3b3JrZmxvdzogJ01ldGhvZDogMy1ib2R5IGdyYXZpdGF0aW9uYWwgc2ltdWxhdGlvbiBwcmVkaWN0aW5nIHRpZGFsIGJpbmFyeSBkaXNydXB0aW9uIGFyb3VuZCBhIGNlbnRyYWwgbWFzc2l2ZSBibGFjayBob2xlLicsXG4gICAgdW5sb2NrSGludDogJ0NvbXBsZXRlIE1pc3Npb24gMTogRWplY3QgYSAxLDAwMCsga20vcyBzdGFyIGFuZCB0cmFjZSBpdCBiYWNrIHRvIFNnciBBKi4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdsb2dfaHZzMV8yMDA1JyxcbiAgICB0aXRsZTogJ0xvZyAjMjogSFZTMSBcdTIwMTQgVGhlIEZpcnN0IFJlYWwgUnVuYXdheScsXG4gICAgeWVhcjogJzIwMDUgXHUyMDIyIE1NVCBPYnNlcnZhdG9yeScsXG4gICAgc3VtbWFyeTpcbiAgICAgICdXYXJyZW4gQnJvd24gYW5kIGNvbGxlYWd1ZXMgZGlzY292ZXJlZCBIVlMxLCBhIG1hc3NpdmUgYmx1ZSBzdGFyIHJhY2luZyBhd2F5IGZyb20gdGhlIE1pbGt5IFdheSBhdCB+NzA5IGttL3NcdTIwMTR0aGUgZmlyc3QgY29uZmlybWVkIHByb29mIHRoYXQgSGlsbHNcdTIwMTkgYmxhY2staG9sZSBzbGluZ3Nob3QgYWN0dWFsbHkgaGFwcGVucyEnLFxuICAgIHdvcmtmbG93OiAnTWV0aG9kOiBPcHRpY2FsIHNwZWN0cm9zY29weSBtZWFzdXJpbmcgRG9wcGxlciByZWRzaGlmdCB0byBkZXRlcm1pbmUgcmFkaWFsIHZlbG9jaXR5LicsXG4gICAgdW5sb2NrSGludDogJ0NvbXBsZXRlIE1pc3Npb24gMjogUmVhY2ggMSwyNTArIGttL3Mgd2l0aCBhIHRpZ2h0ZXIgYmluYXJ5IGFuZCB0cmFjZSBpdCBiYWNrLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2xvZ19nYWlhX2JhY2t0cmFjZScsXG4gICAgdGl0bGU6ICdMb2cgIzM6IEdhaWEgM0QgUHJvcGVyLU1vdGlvbiBCYWNrLVRyYWNpbmcnLFxuICAgIHllYXI6ICcyMDE4XHUyMDEzUHJlc2VudCBcdTIwMjIgRVNBIEdhaWEgTWlzc2lvbicsXG4gICAgc3VtbWFyeTpcbiAgICAgICdCeSBjb21iaW5pbmcgdWx0cmEtcHJlY2lzZSBwcm9wZXIgbW90aW9ucyBmcm9tIHRoZSBHYWlhIHNwYWNlY3JhZnQgd2l0aCBncm91bmQtYmFzZWQgc3BlY3RyYSwgYXN0cm9ub21lcnMgcmV3aW5kIHJ1bmF3YXkgc3RhciB0cmFqZWN0b3JpZXMgaW4gM0QgdG8gcGlucG9pbnQgd2hldGhlciB0aGV5IGxhdW5jaGVkIGZyb20gU2dyIEEqIG9yIGEgZGlzdGFudCBzdGFyIGNsdXN0ZXIuJyxcbiAgICB3b3JrZmxvdzogJ01ldGhvZDogQmFja3dhcmQgb3JiaXRhbCBpbnRlZ3JhdGlvbiB0aHJvdWdoIHRoZSBNaWxreSBXYXlcdTIwMTlzIGdyYXZpdGF0aW9uYWwgcG90ZW50aWFsLicsXG4gICAgdW5sb2NrSGludDogJ0NvbXBsZXRlIE1pc3Npb24gMzogUmVhY2ggMSw0NTArIGttL3MgYW5kIGxvY2sgUmV2ZXJzZSBUZWxlbWV0cnkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbG9nX3M1X2h2czEnLFxuICAgIHRpdGxlOiAnTG9nICM0OiBTNS1IVlMxIFx1MjAxNCAxLDc1NSBrbS9zIEdhbGFjdGljIENhbm5vbmJhbGwnLFxuICAgIHllYXI6ICcyMDE5IFx1MjAyMiBTb3V0aGVybiBTdGVsbGFyIFN0cmVhbSBTcGVjdHJvc2NvcGljIFN1cnZleScsXG4gICAgc3VtbWFyeTpcbiAgICAgICdEaXNjb3ZlcmVkIHN0cmVha2luZyB0aHJvdWdoIHRoZSBjb25zdGVsbGF0aW9uIEdydXMgYXQgYW4gYXN0b25pc2hpbmcgMSw3NTUga20vcywgUzUtSFZTMSB0cmFjZWQgY2xlYW5seSBiYWNrIHRvIFNhZ2l0dGFyaXVzIEEqXHUyMDE0ZWplY3RlZCByb3VnaGx5IDQuOCBtaWxsaW9uIHllYXJzIGFnbyEnLFxuICAgIHdvcmtmbG93OiAnTWV0aG9kOiBDb21iaW5lZCBHYWlhIGFzdHJvbWV0cnkgKyByYWRpYWwgdmVsb2NpdHkgY29uZmlybWluZyBHYWxhY3RpYyBDZW50ZXIgZWplY3Rpb24uJyxcbiAgICB1bmxvY2tIaW50OiAnQ29tcGxldGUgTWlzc2lvbiA0OiBTaGF0dGVyIDEsNjUwKyBrbS9zIGFuZCB0cmFjZSBpdCBiYWNrIHRvIFNnciBBKi4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdsb2dfZXZlbnRfaG9yaXpvbicsXG4gICAgdGl0bGU6ICdGaWVsZCBOb3RlIEE6IEV2ZW50IEhvcml6b24gJiBUaWRhbCBTdHJldGNoaW5nJyxcbiAgICB5ZWFyOiAnR2FsYWN0aWMgQ29yZSBPYnNlcnZhdGlvbicsXG4gICAgc3VtbWFyeTpcbiAgICAgICdTYWdpdHRhcml1cyBBKiBwYWNrcyA0LjMgbWlsbGlvbiBzb2xhciBtYXNzZXMgaW50byBhIHJhZGl1cyBzbWFsbGVyIHRoYW4gTWVyY3VyeVx1MjAxOXMgb3JiaXQuIFN0YXJzIGNyb3NzaW5nIGl0cyBFdmVudCBIb3Jpem9uIHZhbmlzaCBmb3JldmVyOyBzdGFycyBza2ltbWluZyBqdXN0IG91dHNpZGUgY2FuIGJlIHRvcm4gYXBhcnQgYnkgZXh0cmVtZSB0aWRlcy4nLFxuICAgIHdvcmtmbG93OiAnT2JzZXJ2YXRpb246IEV2ZW50IEhvcml6b24gVGVsZXNjb3BlIChFSFQpIHJhZGlvIGludGVyZmVyb21ldHJ5IGltYWdlZCBTZ3IgQSpcdTIwMTlzIGdsb3dpbmcgcmluZyBpbiAyMDIyLicsXG4gICAgdW5sb2NrSGludDogJ1RyaWdnZXIgYSBIb3Jpem9uIENhcHR1cmUgdG8gcmVjb3JkIHRoaXMgZmllbGQgbm90ZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdsb2dfaW50YWN0X2ZseWJ5JyxcbiAgICB0aXRsZTogJ0ZpZWxkIE5vdGUgQjogV2h5IE1vc3QgQmluYXJpZXMgU3Vydml2ZScsXG4gICAgeWVhcjogJ09yYml0YWwgRHluYW1pY3MgTm90ZScsXG4gICAgc3VtbWFyeTpcbiAgICAgICdUaWRhbCBncmF2aXR5IHdlYWtlbnMgd2l0aCB0aGUgY3ViZSBvZiBkaXN0YW5jZSAoMS9yXHUwMEIzKS4gRXZlbiBhIHNtYWxsIGluY3JlYXNlIGluIHBlcmlhcHNpcyBkaXN0YW5jZSBvdXRzaWRlIHRoZSBIaWxscyBSYWRpdXMgbGV0cyBhIGJpbmFyeSBwYWlyIHN3aW5nIGFyb3VuZCB0aGUgYmxhY2sgaG9sZSBjb21wbGV0ZWx5IGludGFjdC4nLFxuICAgIHdvcmtmbG93OiAnT2JzZXJ2YXRpb246IEluZnJhcmVkIGFkYXB0aXZlLW9wdGljcyBtb25pdG9yaW5nIG9mIHN0YXJzIG9yYml0aW5nIG5lYXIgdGhlIEdhbGFjdGljIENlbnRlci4nLFxuICAgIHVubG9ja0hpbnQ6ICdPYnNlcnZlIGFuIEludGFjdCBCaW5hcnkgRmx5Ynkgb3V0c2lkZSB0aGUgVGlkYWwgQnJlYWt1cCBSYWRpdXMuJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHR5cGUgeyBNaXNzaW9uQ29uZmlnLCBQcmVkaWN0ZWRPdXRjb21lLCBUcmFqZWN0b3J5UHJldmlldywgVmVjMiB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEdNID0gMTJfNTAwXzAwMDtcbmV4cG9ydCBjb25zdCBSX0hPUklaT04gPSA0NDtcbmV4cG9ydCBjb25zdCBSX0NBUFRVUkUgPSA1NjtcbmV4cG9ydCBjb25zdCBSX0hJTExTX1JJTkcgPSAxMzg7XG5leHBvcnQgY29uc3QgUl9ISUxMU19PVVRFUiA9IDE1MDtcbmV4cG9ydCBjb25zdCBSX1RFTEVNRVRSWV9FREdFID0gMzk1O1xuZXhwb3J0IGNvbnN0IFJfV09STERfQk9VTkQgPSA0NzA7XG5cbmV4cG9ydCBjb25zdCBNSU5fTEFVTkNIX1NQRUVEID0gOTU7XG5leHBvcnQgY29uc3QgTUFYX0xBVU5DSF9TUEVFRCA9IDI0NTtcblxuZXhwb3J0IGludGVyZmFjZSBTdGFyQm9keSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICB0cmFpbDogVmVjMltdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcG93ZXJUb1NwZWVkKHBvd2VyOiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMC4xMiwgTWF0aC5taW4oMSwgcG93ZXIpKTtcbiAgcmV0dXJuIE1JTl9MQVVOQ0hfU1BFRUQgKyBjbGFtcGVkICogKE1BWF9MQVVOQ0hfU1BFRUQgLSBNSU5fTEFVTkNIX1NQRUVEKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGFpbVZlY3RvckZyb21BbmdsZVBvd2VyKGFuZ2xlRGVnOiBudW1iZXIsIHBvd2VyOiBudW1iZXIpOiBWZWMyIHtcbiAgY29uc3QgcmFkID0gKGFuZ2xlRGVnICogTWF0aC5QSSkgLyAxODA7XG4gIGNvbnN0IHNwZWVkID0gcG93ZXJUb1NwZWVkKHBvd2VyKTtcbiAgcmV0dXJuIHtcbiAgICB4OiBNYXRoLmNvcyhyYWQpICogc3BlZWQsXG4gICAgeTogTWF0aC5zaW4ocmFkKSAqIHNwZWVkLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUVqZWN0aW9uS21TKHBlcmlhcHNpc0Rpc3Q6IG51bWJlciwgdGlnaHRuZXNzQm9vc3Q6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IGlubmVyQmVzdCA9IFJfQ0FQVFVSRSArIDg7XG4gIGNvbnN0IHN3ZWV0bmVzcyA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIChSX0hJTExTX09VVEVSIC0gcGVyaWFwc2lzRGlzdCkgLyAoUl9ISUxMU19PVVRFUiAtIGlubmVyQmVzdCkpKTtcbiAgY29uc3QgYmFzZUttUyA9IDg0MCArIE1hdGgucG93KHN3ZWV0bmVzcywgMC43OCkgKiA2MjA7XG4gIHJldHVybiBNYXRoLnJvdW5kKGJhc2VLbVMgKiB0aWdodG5lc3NCb29zdCk7XG59XG5cbi8qKlxuICogSW50ZWdyYXRlcyBhIHNpbmdsZSBWZWxvY2l0eS1WZXJsZXQgc3RlcCB1bmRlciBTYWdpdHRhcml1cyBBKiBncmF2aXR5IGF0ICgwLCAwKS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHN0ZXBHcmF2aXR5KGJvZHk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHZ4OiBudW1iZXI7IHZ5OiBudW1iZXIgfSwgZHQ6IG51bWJlcik6IHZvaWQge1xuICBjb25zdCByMiA9IGJvZHkueCAqIGJvZHkueCArIGJvZHkueSAqIGJvZHkueTtcbiAgY29uc3QgciA9IE1hdGguc3FydChyMikgfHwgMTtcbiAgY29uc3QgaW52UjMgPSAtR00gLyAocjIgKiByKTtcbiAgY29uc3QgYXgwID0gYm9keS54ICogaW52UjM7XG4gIGNvbnN0IGF5MCA9IGJvZHkueSAqIGludlIzO1xuXG4gIGNvbnN0IG54ID0gYm9keS54ICsgYm9keS52eCAqIGR0ICsgMC41ICogYXgwICogZHQgKiBkdDtcbiAgY29uc3QgbnkgPSBib2R5LnkgKyBib2R5LnZ5ICogZHQgKyAwLjUgKiBheTAgKiBkdCAqIGR0O1xuXG4gIGNvbnN0IG5yMiA9IG54ICogbnggKyBueSAqIG55O1xuICBjb25zdCBuciA9IE1hdGguc3FydChucjIpIHx8IDE7XG4gIGNvbnN0IG5JbnZSMyA9IC1HTSAvIChucjIgKiBucik7XG4gIGNvbnN0IGF4MSA9IG54ICogbkludlIzO1xuICBjb25zdCBheTEgPSBueSAqIG5JbnZSMztcblxuICBib2R5LnggPSBueDtcbiAgYm9keS55ID0gbnk7XG4gIGJvZHkudnggKz0gMC41ICogKGF4MCArIGF4MSkgKiBkdDtcbiAgYm9keS52eSArPSAwLjUgKiAoYXkwICsgYXkxKSAqIGR0O1xufVxuXG4vKipcbiAqIFByZWRpY3RzIHRoZSBiaW5hcnkgYmFyeWNlbnRlcidzIEtlcGxlcmlhbiBhcHByb2FjaCBwYXRoIGFuZCBjbGFzc2lmaWVzIHRoZSBvdXRjb21lLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcHJlZGljdFRyYWplY3RvcnkoXG4gIHNwYXduOiBWZWMyLFxuICBhbmdsZURlZzogbnVtYmVyLFxuICBwb3dlcjogbnVtYmVyLFxuICBtaXNzaW9uOiBNaXNzaW9uQ29uZmlnLFxuKTogVHJhamVjdG9yeVByZXZpZXcge1xuICBjb25zdCB2ZWwgPSBhaW1WZWN0b3JGcm9tQW5nbGVQb3dlcihhbmdsZURlZywgcG93ZXIpO1xuICBjb25zdCBib2R5ID0geyB4OiBzcGF3bi54LCB5OiBzcGF3bi55LCB2eDogdmVsLngsIHZ5OiB2ZWwueSB9O1xuICBjb25zdCBwb2ludHM6IFZlYzJbXSA9IFt7IHg6IGJvZHkueCwgeTogYm9keS55IH1dO1xuXG4gIGNvbnN0IGR0ID0gMC4wMTI7XG4gIGNvbnN0IG1heFN0ZXBzID0gMjIwO1xuICBsZXQgbWluRGlzdCA9IE1hdGguaHlwb3QoYm9keS54LCBib2R5LnkpO1xuICBsZXQgb3V0Y29tZTogUHJlZGljdGVkT3V0Y29tZSA9ICdmbHlieSc7XG4gIGxldCBwZXJpRGlzdCA9IG1pbkRpc3Q7XG4gIGxldCBwYXNzZWRQZXJpYXBzaXMgPSBmYWxzZTtcblxuICBmb3IgKGxldCBpID0gMDsgaSA8IG1heFN0ZXBzOyBpKyspIHtcbiAgICBjb25zdCBwcmV2UmRvdCA9IChib2R5LnggKiBib2R5LnZ4ICsgYm9keS55ICogYm9keS52eSkgLyAoTWF0aC5oeXBvdChib2R5LngsIGJvZHkueSkgfHwgMSk7XG4gICAgc3RlcEdyYXZpdHkoYm9keSwgZHQpO1xuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGJvZHkueCwgYm9keS55KTtcbiAgICBpZiAoZGlzdCA8IG1pbkRpc3QpIHtcbiAgICAgIG1pbkRpc3QgPSBkaXN0O1xuICAgIH1cblxuICAgIGlmIChpICUgMyA9PT0gMCkge1xuICAgICAgcG9pbnRzLnB1c2goeyB4OiBib2R5LngsIHk6IGJvZHkueSB9KTtcbiAgICB9XG5cbiAgICBpZiAoZGlzdCA8PSBSX0NBUFRVUkUpIHtcbiAgICAgIG91dGNvbWUgPSAnaG9yaXpvbic7XG4gICAgICBwZXJpRGlzdCA9IGRpc3Q7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjb25zdCByZG90ID0gKGJvZHkueCAqIGJvZHkudnggKyBib2R5LnkgKiBib2R5LnZ5KSAvIChkaXN0IHx8IDEpO1xuICAgIGlmICghcGFzc2VkUGVyaWFwc2lzICYmIHByZXZSZG90IDwgMCAmJiByZG90ID49IDApIHtcbiAgICAgIHBhc3NlZFBlcmlhcHNpcyA9IHRydWU7XG4gICAgICBwZXJpRGlzdCA9IGRpc3Q7XG4gICAgICBpZiAoZGlzdCA8PSBSX0hJTExTX09VVEVSKSB7XG4gICAgICAgIG91dGNvbWUgPSAndGlkYWwnO1xuICAgICAgICAvLyBTdG9wIHByZXZpZXcgc2hvcnRseSBhZnRlciBicmVha3VwIHBvaW50IHNvIHRoZSBwbGF5ZXIgc2VlcyB0aGUgc3dlZXQtc3BvdCB6b25lIGNsZWFybHlcbiAgICAgICAgcG9pbnRzLnB1c2goeyB4OiBib2R5LngsIHk6IGJvZHkueSB9KTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGRpc3QgPiBSX1dPUkxEX0JPVU5EICsgMzAgJiYgcmRvdCA+IDApIHtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGVzdGltYXRlZEttUyA9XG4gICAgb3V0Y29tZSA9PT0gJ3RpZGFsJyA/IGNvbXB1dGVFamVjdGlvbkttUyhwZXJpRGlzdCwgbWlzc2lvbi5iaW5hcnlUaWdodG5lc3NCb29zdCkgOiAwO1xuXG4gIHJldHVybiB7XG4gICAgcG9pbnRzLFxuICAgIG1pbkRpc3QsXG4gICAgb3V0Y29tZSxcbiAgICBlc3RpbWF0ZWRLbVMsXG4gIH07XG59XG5cbi8qKlxuICogU3BsaXRzIHRoZSBiaW5hcnkgYmFyeWNlbnRlciBhdCBwZXJpYXBzaXMgaW50byBhIHRpZ2h0bHkgY2FwdHVyZWQgUy1zdGFyXG4gKiBhbmQgYSBoeXBlcnZlbG9jaXR5IGVqZWN0ZWQgc3RhciB2aWEgdGhlIEhpbGxzIE1lY2hhbmlzbS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlc29sdmVIaWxsc0JyZWFrdXAoXG4gIGJhcnljZW50ZXI6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHZ4OiBudW1iZXI7IHZ5OiBudW1iZXIgfSxcbiAgbWlzc2lvbjogTWlzc2lvbkNvbmZpZyxcbik6IHtcbiAgY2FwdHVyZWQ6IFN0YXJCb2R5O1xuICBlamVjdGVkOiBTdGFyQm9keTtcbiAgZWplY3Rpb25LbVM6IG51bWJlcjtcbiAgcHJvcGVyTW90aW9uTWFzWXI6IG51bWJlcjtcbiAgb3JpZ2luRXJyb3JQYzogbnVtYmVyO1xufSB7XG4gIGNvbnN0IHIgPSBNYXRoLmh5cG90KGJhcnljZW50ZXIueCwgYmFyeWNlbnRlci55KSB8fCAxO1xuICBjb25zdCByeCA9IGJhcnljZW50ZXIueCAvIHI7XG4gIGNvbnN0IHJ5ID0gYmFyeWNlbnRlci55IC8gcjtcblxuICBjb25zdCBzcGVlZCA9IE1hdGguaHlwb3QoYmFyeWNlbnRlci52eCwgYmFyeWNlbnRlci52eSkgfHwgMTtcbiAgY29uc3QgdHggPSBiYXJ5Y2VudGVyLnZ4IC8gc3BlZWQ7XG4gIGNvbnN0IHR5ID0gYmFyeWNlbnRlci52eSAvIHNwZWVkO1xuXG4gIGNvbnN0IGVqZWN0aW9uS21TID0gY29tcHV0ZUVqZWN0aW9uS21TKHIsIG1pc3Npb24uYmluYXJ5VGlnaHRuZXNzQm9vc3QpO1xuXG4gIC8vIENhcHR1cmVkIHN0YXI6IHB1bGxlZCBzbGlnaHRseSBpbndhcmQgaW50byBhIHRpZ2h0IGVjY2VudHJpYyBTLXN0YXIgb3JiaXQgYXJvdW5kIFNnciBBKlxuICBjb25zdCBjYXBEaXN0ID0gTWF0aC5tYXgoUl9DQVBUVVJFICsgMTYsIHIgLSBtaXNzaW9uLmJpbmFyeVJhZGl1cyAqIDAuOSk7XG4gIGNvbnN0IHZDaXJjQ2FwID0gTWF0aC5zcXJ0KEdNIC8gY2FwRGlzdCk7XG4gIGNvbnN0IGNhcFNwZWVkID0gdkNpcmNDYXAgKiAwLjk7XG4gIGNvbnN0IGNhcHR1cmVkOiBTdGFyQm9keSA9IHtcbiAgICB4OiByeCAqIGNhcERpc3QsXG4gICAgeTogcnkgKiBjYXBEaXN0LFxuICAgIHZ4OiB0eCAqIGNhcFNwZWVkLFxuICAgIHZ5OiB0eSAqIGNhcFNwZWVkLFxuICAgIHRyYWlsOiBbeyB4OiByeCAqIGNhcERpc3QsIHk6IHJ5ICogY2FwRGlzdCB9XSxcbiAgfTtcblxuICAvLyBFamVjdGVkIHN0YXI6IHNsaW5nc2hvdHRlZCB2aW9sZW50bHkgb3V0d2FyZCBvbiBhIGh5cGVyYm9saWMgZXNjYXBlIHRyYWplY3RvcnlcbiAgY29uc3QgZWpEaXN0ID0gciArIG1pc3Npb24uYmluYXJ5UmFkaXVzICogMC45O1xuICBjb25zdCB2aXN1YWxFc2NhcGVTcGVlZCA9IDM3MCArIE1hdGgubWluKDI4MCwgKGVqZWN0aW9uS21TIC8gMTgwMCkgKiAyNDApO1xuICAvLyBCbGVuZCB0YW5nZW50aWFsIHZlbG9jaXR5IHdpdGggc2xpZ2h0IG91dHdhcmQgcmFkaWFsIGtpY2sgc28gdGhlIGJsYXppbmcgc3RyZWFrIGNsZWFycyB0aGUgY29yZSBjbGVhbmx5XG4gIGNvbnN0IGRpclggPSB0eCAqIDAuOTQgKyByeCAqIDAuMzQ7XG4gIGNvbnN0IGRpclkgPSB0eSAqIDAuOTQgKyByeSAqIDAuMzQ7XG4gIGNvbnN0IGRpckxlbiA9IE1hdGguaHlwb3QoZGlyWCwgZGlyWSkgfHwgMTtcbiAgY29uc3QgZWplY3RlZDogU3RhckJvZHkgPSB7XG4gICAgeDogcnggKiBlakRpc3QsXG4gICAgeTogcnkgKiBlakRpc3QsXG4gICAgdng6IChkaXJYIC8gZGlyTGVuKSAqIHZpc3VhbEVzY2FwZVNwZWVkLFxuICAgIHZ5OiAoZGlyWSAvIGRpckxlbikgKiB2aXN1YWxFc2NhcGVTcGVlZCxcbiAgICB0cmFpbDogW3sgeDogcnggKiBlakRpc3QsIHk6IHJ5ICogZWpEaXN0IH1dLFxuICB9O1xuXG4gIC8vIFJlYWxpc3RpYy1mZWVsaW5nIEdhaWEgdGVsZW1ldHJ5IHZhbHVlcyBkZXJpdmVkIGZyb20gZWplY3Rpb24gdmVsb2NpdHlcbiAgY29uc3QgcHJvcGVyTW90aW9uTWFzWXIgPSBOdW1iZXIoKDMuMiArIChlamVjdGlvbkttUyAvIDEwMDApICogNC44KS50b0ZpeGVkKDIpKTtcbiAgY29uc3Qgb3JpZ2luRXJyb3JQYyA9IE51bWJlcigoMC4wMyArIE1hdGgubWF4KDAsIChyIC0gUl9DQVBUVVJFKSAvIDIyMCkgKiAwLjA4KS50b0ZpeGVkKDIpKTtcblxuICByZXR1cm4ge1xuICAgIGNhcHR1cmVkLFxuICAgIGVqZWN0ZWQsXG4gICAgZWplY3Rpb25LbVMsXG4gICAgcHJvcGVyTW90aW9uTWFzWXIsXG4gICAgb3JpZ2luRXJyb3JQYyxcbiAgfTtcbn1cblxuLyoqXG4gKiBQcm9qZWN0cyBhIHdvcmxkIHBvaW50ZXIgcG9zaXRpb24gb250byB0aGUgcmV2ZXJzZS10ZWxlbWV0cnkgcGF0aCBmcm9tIHRoZVxuICogZWplY3RlZCBzdGFyJ3Mgb3V0ZXIgcG9zaXRpb24gYmFjayB0byBTYWdpdHRhcml1cyBBKiAoMCwgMCkuXG4gKiBSZXR1cm5zIHByb2dyZXNzIGluIFswLCAxXSBpZiB0aGUgcG9pbnRlciBpcyByZWFzb25hYmx5IG5lYXIgdGhlIHBhdGgsIGVsc2UgbnVsbC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVUcmFjZVByb2dyZXNzKHBvaW50ZXI6IFZlYzIsIGVqZWN0ZWRFbmQ6IFZlYzIpOiBudW1iZXIgfCBudWxsIHtcbiAgY29uc3Qgc3ggPSBlamVjdGVkRW5kLng7XG4gIGNvbnN0IHN5ID0gZWplY3RlZEVuZC55O1xuICBjb25zdCBsZW4yID0gc3ggKiBzeCArIHN5ICogc3k7XG4gIGlmIChsZW4yIDwgMTAwKSByZXR1cm4gbnVsbDtcblxuICAvLyBTZWdtZW50IGdvZXMgZnJvbSBTIChlamVjdGVkRW5kLCB0PTApIHRvIE8gKDAsMCwgdD0xKVxuICBjb25zdCB2eCA9IC1zeDtcbiAgY29uc3QgdnkgPSAtc3k7XG4gIGNvbnN0IHB4ID0gcG9pbnRlci54IC0gc3g7XG4gIGNvbnN0IHB5ID0gcG9pbnRlci55IC0gc3k7XG5cbiAgY29uc3QgdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIChweCAqIHZ4ICsgcHkgKiB2eSkgLyBsZW4yKSk7XG4gIGNvbnN0IGNsb3Nlc3RYID0gc3ggKyB2eCAqIHQ7XG4gIGNvbnN0IGNsb3Nlc3RZID0gc3kgKyB2eSAqIHQ7XG4gIGNvbnN0IHBlcnBEaXN0ID0gTWF0aC5oeXBvdChwb2ludGVyLnggLSBjbG9zZXN0WCwgcG9pbnRlci55IC0gY2xvc2VzdFkpO1xuXG4gIGlmIChwZXJwRGlzdCA+IDg1KSB7XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cbiAgcmV0dXJuIHQ7XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICd1aV9jbGljaydcbiAgfCAnYWltX3RpY2snXG4gIHwgJ2xhdW5jaF93aG9vc2gnXG4gIHwgJ3RpZGFsX2JyZWFrdXAnXG4gIHwgJ2h5cGVydmVsb2NpdHlfd2hvb3NoJ1xuICB8ICd0ZWxlbWV0cnlfbG9jaydcbiAgfCAnaG9yaXpvbl9jYXB0dXJlJztcblxuY29uc3QgQVVESU9fTUFOSUZFU1Q6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGJnbTogJ2Fzc2V0cy9hdWRpby9jb3NtaWNfYmdtLm1wMycsXG4gIHVpX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG4gIGFpbV90aWNrOiAnYXNzZXRzL2F1ZGlvL2FpbV90aWNrLndhdicsXG4gIGxhdW5jaF93aG9vc2g6ICdhc3NldHMvYXVkaW8vbGF1bmNoX3dob29zaC53YXYnLFxuICB0aWRhbF9icmVha3VwOiAnYXNzZXRzL2F1ZGlvL3RpZGFsX2JyZWFrdXAud2F2JyxcbiAgaHlwZXJ2ZWxvY2l0eV93aG9vc2g6ICdhc3NldHMvYXVkaW8vaHlwZXJ2ZWxvY2l0eV93aG9vc2gud2F2JyxcbiAgdGVsZW1ldHJ5X2xvY2s6ICdhc3NldHMvYXVkaW8vdGVsZW1ldHJ5X2xvY2sud2F2JyxcbiAgaG9yaXpvbl9jYXB0dXJlOiAnYXNzZXRzL2F1ZGlvL2hvcml6b25fY2FwdHVyZS53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIEdhbWVBdWRpbyB7XG4gIHByaXZhdGUgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2JpbmFyeV9zbGluZ3Nob3RfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA1NSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZChBVURJT19NQU5JRkVTVCk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheShrZXk6IFNmeEtleSwgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyByYXRlPzogbnVtYmVyOyBtaW5HYXBNcz86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoa2V5LCBvcHRzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW11dGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB9XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIuZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB0eXBlIHsgQ29uY2VwdElkLCBTYXZlRGF0YSB9IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnYmluYXJ5X3NsaW5nc2hvdF9zYXZlX3YxJztcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIHVubG9ja2VkTG9nczogW10sXG4gIGNvbXBsZXRlZE1pc3Npb25zOiBbXSxcbiAgc2VlbkNvbmNlcHRzOiBbXSxcbiAgYmVzdFZlbG9jaXR5S21TOiAwLFxuICB0cmFjZWRDb3VudDogMCxcbiAgc2NvcmU6IDAsXG4gIHR1dG9yaWFsRG9uZTogZmFsc2UsXG59O1xuXG5mdW5jdGlvbiBzYW5pdGl6ZVNhdmUocmF3OiB1bmtub3duKTogU2F2ZURhdGEge1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgfVxuICBjb25zdCBvYmogPSByYXcgYXMgUGFydGlhbDxTYXZlRGF0YT47XG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICB1bmxvY2tlZExvZ3M6IEFycmF5LmlzQXJyYXkob2JqLnVubG9ja2VkTG9ncylcbiAgICAgID8gb2JqLnVubG9ja2VkTG9ncy5maWx0ZXIoKHgpOiB4IGlzIHN0cmluZyA9PiB0eXBlb2YgeCA9PT0gJ3N0cmluZycpXG4gICAgICA6IFtdLFxuICAgIGNvbXBsZXRlZE1pc3Npb25zOiBBcnJheS5pc0FycmF5KG9iai5jb21wbGV0ZWRNaXNzaW9ucylcbiAgICAgID8gb2JqLmNvbXBsZXRlZE1pc3Npb25zLmZpbHRlcigoeCk6IHggaXMgbnVtYmVyID0+IE51bWJlci5pc0Zpbml0ZSh4KSlcbiAgICAgIDogW10sXG4gICAgc2VlbkNvbmNlcHRzOiBBcnJheS5pc0FycmF5KG9iai5zZWVuQ29uY2VwdHMpXG4gICAgICA/IG9iai5zZWVuQ29uY2VwdHMuZmlsdGVyKCh4KTogeCBpcyBDb25jZXB0SWQgPT4gdHlwZW9mIHggPT09ICdzdHJpbmcnKVxuICAgICAgOiBbXSxcbiAgICBiZXN0VmVsb2NpdHlLbVM6IE51bWJlci5pc0Zpbml0ZShvYmouYmVzdFZlbG9jaXR5S21TKSA/IE1hdGgubWF4KDAsIG9iai5iZXN0VmVsb2NpdHlLbVMhKSA6IDAsXG4gICAgdHJhY2VkQ291bnQ6IE51bWJlci5pc0Zpbml0ZShvYmoudHJhY2VkQ291bnQpID8gTWF0aC5tYXgoMCwgb2JqLnRyYWNlZENvdW50ISkgOiAwLFxuICAgIHNjb3JlOiBOdW1iZXIuaXNGaW5pdGUob2JqLnNjb3JlKSA/IE1hdGgubWF4KDAsIG9iai5zY29yZSEpIDogMCxcbiAgICB0dXRvcmlhbERvbmU6IEJvb2xlYW4ob2JqLnR1dG9yaWFsRG9uZSksXG4gIH07XG59XG5cbmV4cG9ydCBjbGFzcyBHYW1lU3RvcmFnZSB7XG4gIHB1YmxpYyBkYXRhOiBTYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIHB1YmxpYyBhc3luYyBoeWRyYXRlKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8U2F2ZURhdGEgfCBudWxsPihTQVZFX0tFWSwgbnVsbCk7XG4gICAgdGhpcy5kYXRhID0gc2FuaXRpemVTYXZlKHJhdyk7XG4gICAgcmV0dXJuIHRoaXMuZGF0YTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEF1dG9TYXZlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUpIHJldHVybjtcbiAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSByZWdpc3RlckF1dG9TYXZlKCgpID0+IHRoaXMuZGF0YSwge1xuICAgICAga2V5OiBTQVZFX0tFWSxcbiAgICAgIGludGVydmFsTXM6IDEyMDAwLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHBlcnNpc3ROb3coKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKFNBVkVfS0VZLCB0aGlzLmRhdGEpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSkge1xuICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlKCk7XG4gICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSBudWxsO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IENPTkNFUFRTLCBKT1VSTkFMX0VOVFJJRVMsIE1JU1NJT05TLCBUVVRPUklBTF9TVEVQUyB9IGZyb20gJy4uL2RhdGEvZWR1Y2F0aW9uJztcbmltcG9ydCB0eXBlIHsgQ29uY2VwdElkLCBNaXNzaW9uQ29uZmlnLCBQcmVkaWN0ZWRPdXRjb21lLCBTYXZlRGF0YSwgU2ltUGhhc2UgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVUlDYWxsYmFja3Mge1xuICBvblN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblJlc2V0OiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IGJvb2xlYW47XG4gIG9uVHV0b3JpYWxOZXh0OiAoKSA9PiB2b2lkO1xuICBvblR1dG9yaWFsU2tpcDogKCkgPT4gdm9pZDtcbiAgb25BdXRvVHJhY2U6ICgpID0+IHZvaWQ7XG4gIG9uQ29uY2VwdENsb3NlZDogKCkgPT4gdm9pZDtcbiAgb25Kb3VybmFsVG9nZ2xlZDogKG9wZW46IGJvb2xlYW4pID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBVSUNvbnRyb2xsZXIge1xuICBwcml2YXRlIGNhbGxiYWNrczogVUlDYWxsYmFja3M7XG4gIHByaXZhdGUgaXNDb2Fyc2VQb2ludGVyOiBib29sZWFuO1xuXG4gIHByaXZhdGUgdGl0bGVTY3JlZW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtc2NyZWVuJykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRpdGxlSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1oaW50JykhO1xuXG4gIHByaXZhdGUgdWlPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgaHVkTWlzc2lvbkxhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1taXNzaW9uLWxhYmVsJykhO1xuICBwcml2YXRlIGh1ZE1pc3Npb25UaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbWlzc2lvbi10aXRsZScpITtcbiAgcHJpdmF0ZSBodWRNaXNzaW9uR29hbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbWlzc2lvbi1nb2FsJykhO1xuICBwcml2YXRlIGh1ZFNwZWVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zcGVlZCcpITtcbiAgcHJpdmF0ZSBodWRUcmFjZWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRyYWNlZCcpITtcblxuICBwcml2YXRlIGJ0bkpvdXJuYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWpvdXJuYWwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBqb3VybmFsQ291bnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnam91cm5hbC1jb3VudCcpITtcbiAgcHJpdmF0ZSBidG5SZXNldCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzZXQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0dXRvcmlhbEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0dXRvcmlhbC1iYW5uZXInKSE7XG4gIHByaXZhdGUgdHV0U3RlcExhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1dC1zdGVwLWxhYmVsJykhO1xuICBwcml2YXRlIHR1dEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHV0LWJvZHknKSE7XG4gIHByaXZhdGUgYnRuVHV0U2tpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdHV0LXNraXAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5UdXROZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10dXQtbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdHJhY2VCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHJhY2UtYmFubmVyJykhO1xuICBwcml2YXRlIHRyYWNlVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHJhY2UtdGl0bGUnKSE7XG4gIHByaXZhdGUgdHJhY2VCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RyYWNlLWJvZHknKSE7XG4gIHByaXZhdGUgdHJhY2VCYXJGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RyYWNlLWJhci1maWxsJykhO1xuICBwcml2YXRlIGJ0bkF1dG9UcmFjZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYXV0by10cmFjZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgYWltU3RyaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWltLXN0cmlwJykhO1xuICBwcml2YXRlIGFpbUhpbnRUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FpbS1oaW50LXRleHQnKSE7XG4gIHByaXZhdGUgYWltU3RhdHVzVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhaW0tc3RhdHVzLXRleHQnKSE7XG5cbiAgcHJpdmF0ZSB0b2FzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2FzdCcpITtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIGNvbmNlcHRNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LW1vZGFsJykhO1xuICBwcml2YXRlIGNvbmNlcHRFeWVicm93ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtZXllYnJvdycpITtcbiAgcHJpdmF0ZSBjb25jZXB0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2VwdC10aXRsZScpITtcbiAgcHJpdmF0ZSBjb25jZXB0U3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXN1bW1hcnknKSE7XG4gIHByaXZhdGUgY29uY2VwdFZvY2FiID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNlcHQtdm9jYWInKSE7XG4gIHByaXZhdGUgY29uY2VwdFJlYWxXb3JsZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jZXB0LXJlYWx3b3JsZCcpITtcbiAgcHJpdmF0ZSBidG5Db25jZXB0Q2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbmNlcHQtY2xvc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGpvdXJuYWxNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdqb3VybmFsLW1vZGFsJykhO1xuICBwcml2YXRlIGpvdXJuYWxMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2pvdXJuYWwtbGlzdCcpITtcbiAgcHJpdmF0ZSBqb3VybmFsU3RhdHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnam91cm5hbC1zdGF0cycpITtcbiAgcHJpdmF0ZSBidG5Kb3VybmFsQ2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWpvdXJuYWwtY2xvc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Kb3VybmFsRG9uZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tam91cm5hbC1kb25lJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHVibGljIG1vZGFsT3BlbiA9IGZhbHNlO1xuICBwcml2YXRlIGpvdXJuYWxPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgY29uY2VwdE9wZW4gPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IFVJQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5pc0NvYXJzZVBvaW50ZXIgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgPz8gZmFsc2U7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy51cGRhdGVEZXZpY2VDb3B5KCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmJ0blN0YXJ0LmRpc2FibGVkKSByZXR1cm47XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlc2V0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25SZXNldCgpKTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnNldE11dGVkTGFiZWwobXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5UdXROZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25UdXRvcmlhbE5leHQoKSk7XG4gICAgdGhpcy5idG5UdXRTa2lwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25UdXRvcmlhbFNraXAoKSk7XG5cbiAgICB0aGlzLmJ0bkF1dG9UcmFjZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uQXV0b1RyYWNlKCkpO1xuXG4gICAgdGhpcy5idG5Db25jZXB0Q2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmhpZGVDb25jZXB0KCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkNvbmNlcHRDbG9zZWQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuSm91cm5hbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMub3BlbkpvdXJuYWwoKSk7XG4gICAgdGhpcy5idG5Kb3VybmFsQ2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNsb3NlSm91cm5hbCgpKTtcbiAgICB0aGlzLmJ0bkpvdXJuYWxEb25lLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jbG9zZUpvdXJuYWwoKSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZURldmljZUNvcHkoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaXNDb2Fyc2VQb2ludGVyKSB7XG4gICAgICB0aGlzLnRpdGxlSGludC50ZXh0Q29udGVudCA9ICdEcmFnIHRvIGFpbSBiaW5hcnkgc3RhcnMgXHUyMDIyIFRyYWNlIGh5cGVydmVsb2NpdHkgc3RyZWFrcyBiYWNrIHRvIFNnciBBKic7XG4gICAgICB0aGlzLmFpbUhpbnRUZXh0LnRleHRDb250ZW50ID0gJ0RyYWcgZnJvbSB0aGUgYmluYXJ5IHBhaXIgdG8gYWltIGludG8gdGhlIFRpZGFsIEJyZWFrdXAgUmFkaXVzJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50aXRsZUhpbnQudGV4dENvbnRlbnQgPSAnRHJhZyB0byBhaW0gKG9yIEFycm93cyArIFNwYWNlKSBcdTIwMjIgVHJhY2UgaHlwZXJ2ZWxvY2l0eSBzdHJlYWtzIGJhY2sgdG8gU2dyIEEqJztcbiAgICAgIHRoaXMuYWltSGludFRleHQudGV4dENvbnRlbnQgPSAnRHJhZyBmcm9tIGJpbmFyeSBwYWlyIHRvIGFpbSAob3IgQXJyb3dzICsgU3BhY2UgdG8gbGF1bmNoKSc7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldFJlYWR5KCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuZGlzYWJsZWQgPSBmYWxzZTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93VGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZVNjcmVlbi5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnVpT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93R2FtZXBsYXkoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZVNjcmVlbi5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnVpT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZExhYmVsKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU291bmQ6IE9mZicgOiAnU291bmQ6IE9uJztcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVNaXNzaW9uKG1pc3Npb246IE1pc3Npb25Db25maWcsIG1pc3Npb25JbmRleDogbnVtYmVyLCBhbGxDb21wbGV0ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmIChhbGxDb21wbGV0ZSkge1xuICAgICAgdGhpcy5odWRNaXNzaW9uTGFiZWwudGV4dENvbnRlbnQgPSAnRnJlZSBMYWIgXHUyMDIyIEFsbCBNaXNzaW9ucyBDb21wbGV0ZSc7XG4gICAgICB0aGlzLmh1ZE1pc3Npb25UaXRsZS50ZXh0Q29udGVudCA9IG1pc3Npb24udGl0bGU7XG4gICAgICB0aGlzLmh1ZE1pc3Npb25Hb2FsLnRleHRDb250ZW50ID0gJ0V4cGVyaW1lbnQgZnJlZWx5IG9yIGFpbSBmb3IgbmV3IHBlcnNvbmFsIGh5cGVydmVsb2NpdHkgcmVjb3JkcyEnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmh1ZE1pc3Npb25MYWJlbC50ZXh0Q29udGVudCA9IGBNaXNzaW9uICR7bWlzc2lvbkluZGV4ICsgMX0gb2YgJHtNSVNTSU9OUy5sZW5ndGh9YDtcbiAgICAgIHRoaXMuaHVkTWlzc2lvblRpdGxlLnRleHRDb250ZW50ID0gbWlzc2lvbi50aXRsZTtcbiAgICAgIHRoaXMuaHVkTWlzc2lvbkdvYWwudGV4dENvbnRlbnQgPSBtaXNzaW9uLmdvYWxUZXh0O1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVUZWxlbWV0cnkoZWplY3Rpb25LbVM6IG51bWJlciwgdHJhY2VkQ291bnQ6IG51bWJlciwgdW5sb2NrZWRMb2dzQ291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuaHVkU3BlZWQudGV4dENvbnRlbnQgPSBlamVjdGlvbkttUyA+IDAgPyBgJHtlamVjdGlvbkttUy50b0xvY2FsZVN0cmluZygpfSBrbS9zYCA6ICcwIGttL3MnO1xuICAgIHRoaXMuaHVkU3BlZWQuY2xhc3NMaXN0LnRvZ2dsZSgnaHZzJywgZWplY3Rpb25LbVMgPj0gMTAwMCk7XG4gICAgdGhpcy5odWRUcmFjZWQudGV4dENvbnRlbnQgPSBgJHt0cmFjZWRDb3VudH0gLyAke01JU1NJT05TLmxlbmd0aH1gO1xuICAgIHRoaXMuam91cm5hbENvdW50LnRleHRDb250ZW50ID0gU3RyaW5nKHVubG9ja2VkTG9nc0NvdW50KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVBaW1TdGF0dXMob3V0Y29tZTogUHJlZGljdGVkT3V0Y29tZSwgZXN0aW1hdGVkS21TOiBudW1iZXIsIHBoYXNlOiBTaW1QaGFzZSk6IHZvaWQge1xuICAgIGlmIChwaGFzZSAhPT0gJ2FpbWluZycpIHtcbiAgICAgIHRoaXMuYWltU3RyaXAuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuYWltU3RyaXAuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICBpZiAob3V0Y29tZSA9PT0gJ3RpZGFsJykge1xuICAgICAgdGhpcy5haW1TdGF0dXNUZXh0LmlubmVySFRNTCA9IGA8c3Ryb25nIHN0eWxlPVwiY29sb3I6dmFyKC0tYWNjZW50LXN1Y2Nlc3MpXCI+VGlkYWwgU3dlZXQgU3BvdCAofiR7ZXN0aW1hdGVkS21TLnRvTG9jYWxlU3RyaW5nKCl9IGttL3MpPC9zdHJvbmc+YDtcbiAgICB9IGVsc2UgaWYgKG91dGNvbWUgPT09ICdob3Jpem9uJykge1xuICAgICAgdGhpcy5haW1TdGF0dXNUZXh0LmlubmVySFRNTCA9IGA8c3Ryb25nIHN0eWxlPVwiY29sb3I6dmFyKC0tYWNjZW50LWRhbmdlcilcIj5XYXJuaW5nOiBFdmVudCBIb3Jpem9uIENhcHR1cmU8L3N0cm9uZz5gO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmFpbVN0YXR1c1RleHQuaW5uZXJIVE1MID0gYDxzdHJvbmcgc3R5bGU9XCJjb2xvcjp2YXIoLS1hY2NlbnQtY3lhbilcIj5PdXRzaWRlIEhpbGxzIFJhZGl1cyAoSW50YWN0IEZseWJ5KTwvc3Ryb25nPmA7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldFR1dG9yaWFsU3RlcChzdGVwSW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmIChzdGVwSW5kZXggPCAwIHx8IHN0ZXBJbmRleCA+PSBUVVRPUklBTF9TVEVQUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMudHV0b3JpYWxCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHN0ZXAgPSBUVVRPUklBTF9TVEVQU1tzdGVwSW5kZXhdO1xuICAgIHRoaXMudHV0U3RlcExhYmVsLnRleHRDb250ZW50ID0gc3RlcC50aXRsZTtcbiAgICB0aGlzLnR1dEJvZHkudGV4dENvbnRlbnQgPSBzdGVwLmJvZHk7XG4gICAgdGhpcy5idG5UdXROZXh0LnRleHRDb250ZW50ID0gc3RlcEluZGV4ID09PSBUVVRPUklBTF9TVEVQUy5sZW5ndGggLSAxID8gJ1N0YXJ0IEFpbWluZycgOiAnTmV4dCc7XG4gICAgdGhpcy50dXRvcmlhbEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVUcmFjZUJhbm5lcihcbiAgICB2aXNpYmxlOiBib29sZWFuLFxuICAgIHByb2dyZXNzOiBudW1iZXIsXG4gICAgZWplY3Rpb25LbVM6IG51bWJlcixcbiAgICBwcm9wZXJNb3Rpb25NYXNZcjogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBpZiAoIXZpc2libGUpIHtcbiAgICAgIHRoaXMudHJhY2VCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMudHJhY2VCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgY29uc3QgcGN0ID0gTWF0aC5yb3VuZChNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBwcm9ncmVzcykpICogMTAwKTtcbiAgICB0aGlzLnRyYWNlQmFyRmlsbC5zdHlsZS53aWR0aCA9IGAke3BjdH0lYDtcbiAgICB0aGlzLnRyYWNlVGl0bGUudGV4dENvbnRlbnQgPSBgUmV2ZXJzZSBUZWxlbWV0cnkgXHUyMDIyICR7ZWplY3Rpb25LbVMudG9Mb2NhbGVTdHJpbmcoKX0ga20vcyBcdTIwMjIgJHtwY3R9JSBMb2NrZWRgO1xuICAgIHRoaXMudHJhY2VCb2R5LnRleHRDb250ZW50ID0gYFByb3BlciBNb3Rpb246ICR7cHJvcGVyTW90aW9uTWFzWXJ9IG1hcy95ciBcdTIwMTQgRHJhZyBhbG9uZyB0aGUgd2hpdGUgc3RyZWFrIGJhY2sgdG8gU2FnaXR0YXJpdXMgQSogb3IgdGFwIEF1dG8tVHJhY2UuYDtcbiAgfVxuXG4gIHB1YmxpYyBzaG93Q29uY2VwdChpZDogQ29uY2VwdElkKTogdm9pZCB7XG4gICAgY29uc3QgY29udGVudCA9IENPTkNFUFRTW2lkXTtcbiAgICBpZiAoIWNvbnRlbnQpIHJldHVybjtcbiAgICB0aGlzLmNvbmNlcHRFeWVicm93LnRleHRDb250ZW50ID0gY29udGVudC5leWVicm93O1xuICAgIHRoaXMuY29uY2VwdFRpdGxlLnRleHRDb250ZW50ID0gY29udGVudC50aXRsZTtcbiAgICB0aGlzLmNvbmNlcHRTdW1tYXJ5LnRleHRDb250ZW50ID0gY29udGVudC5zdW1tYXJ5O1xuICAgIHRoaXMuY29uY2VwdFZvY2FiLnRleHRDb250ZW50ID0gY29udGVudC52b2NhYjtcbiAgICB0aGlzLmNvbmNlcHRSZWFsV29ybGQudGV4dENvbnRlbnQgPSBjb250ZW50LnJlYWxXb3JsZDtcbiAgICB0aGlzLmNvbmNlcHRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNvbmNlcHRPcGVuID0gdHJ1ZTtcbiAgICB0aGlzLnN5bmNNb2RhbFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgaGlkZUNvbmNlcHQoKTogdm9pZCB7XG4gICAgdGhpcy5jb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5jb25jZXB0T3BlbiA9IGZhbHNlO1xuICAgIHRoaXMuc3luY01vZGFsU3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXJKb3VybmFsKHNhdmU6IFNhdmVEYXRhKTogdm9pZCB7XG4gICAgdGhpcy5qb3VybmFsTGlzdC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGVudHJ5IG9mIEpPVVJOQUxfRU5UUklFUykge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSBzYXZlLnVubG9ja2VkTG9ncy5pbmNsdWRlcyhlbnRyeS5pZCk7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9IHVubG9ja2VkID8gJ2pvdXJuYWwtZW50cnknIDogJ2pvdXJuYWwtZW50cnkgbG9ja2VkJztcblxuICAgICAgY29uc3QgaGVhZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgaGVhZC5jbGFzc05hbWUgPSAnam91cm5hbC1lbnRyeS1oZWFkJztcblxuICAgICAgY29uc3QgdGl0bGUgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHRpdGxlLmNsYXNzTmFtZSA9ICdqb3VybmFsLWVudHJ5LXRpdGxlJztcbiAgICAgIHRpdGxlLnRleHRDb250ZW50ID0gZW50cnkudGl0bGU7XG5cbiAgICAgIGNvbnN0IHRhZyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIHRhZy5jbGFzc05hbWUgPSB1bmxvY2tlZCA/ICdqb3VybmFsLXRhZycgOiAnam91cm5hbC10YWcgbG9ja2VkJztcbiAgICAgIHRhZy50ZXh0Q29udGVudCA9IHVubG9ja2VkID8gJ1VubG9ja2VkJyA6ICdMb2NrZWQnO1xuXG4gICAgICBoZWFkLmFwcGVuZENoaWxkKHRpdGxlKTtcbiAgICAgIGhlYWQuYXBwZW5kQ2hpbGQodGFnKTtcbiAgICAgIGNhcmQuYXBwZW5kQ2hpbGQoaGVhZCk7XG5cbiAgICAgIGNvbnN0IGJvZHkgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGJvZHkuc3R5bGUuZm9udFNpemUgPSAnMTRweCc7XG4gICAgICBib2R5LnN0eWxlLmxpbmVIZWlnaHQgPSAnMS40NSc7XG4gICAgICBib2R5LnRleHRDb250ZW50ID0gdW5sb2NrZWQgPyBlbnRyeS5zdW1tYXJ5IDogZW50cnkudW5sb2NrSGludDtcbiAgICAgIGNhcmQuYXBwZW5kQ2hpbGQoYm9keSk7XG5cbiAgICAgIGlmICh1bmxvY2tlZCkge1xuICAgICAgICBjb25zdCBtZXRhID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIG1ldGEuY2xhc3NOYW1lID0gJ2pvdXJuYWwtbWV0YSc7XG4gICAgICAgIG1ldGEudGV4dENvbnRlbnQgPSBgJHtlbnRyeS55ZWFyfSBcdTIwMTQgJHtlbnRyeS53b3JrZmxvd31gO1xuICAgICAgICBjYXJkLmFwcGVuZENoaWxkKG1ldGEpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmpvdXJuYWxMaXN0LmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cblxuICAgIHRoaXMuam91cm5hbFN0YXRzLnRleHRDb250ZW50ID0gYEJlc3QgU3BlZWQ6ICR7c2F2ZS5iZXN0VmVsb2NpdHlLbVMudG9Mb2NhbGVTdHJpbmcoKX0ga20vcyBcdTIwMjIgTG9nczogJHtzYXZlLnVubG9ja2VkTG9ncy5sZW5ndGh9LyR7Sk9VUk5BTF9FTlRSSUVTLmxlbmd0aH1gO1xuICB9XG5cbiAgcHVibGljIG9wZW5Kb3VybmFsKCk6IHZvaWQge1xuICAgIHRoaXMuam91cm5hbE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuam91cm5hbE9wZW4gPSB0cnVlO1xuICAgIHRoaXMuc3luY01vZGFsU3RhdGUoKTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vbkpvdXJuYWxUb2dnbGVkKHRydWUpO1xuICB9XG5cbiAgcHVibGljIGNsb3NlSm91cm5hbCgpOiB2b2lkIHtcbiAgICB0aGlzLmpvdXJuYWxNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmpvdXJuYWxPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5zeW5jTW9kYWxTdGF0ZSgpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uSm91cm5hbFRvZ2dsZWQoZmFsc2UpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZUpvdXJuYWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuam91cm5hbE9wZW4pIHtcbiAgICAgIHRoaXMuY2xvc2VKb3VybmFsKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMub3BlbkpvdXJuYWwoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2hvd1RvYXN0KG1lc3NhZ2U6IHN0cmluZywgZHVyYXRpb25NcyA9IDI4MDApOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0LnRleHRDb250ZW50ID0gbWVzc2FnZTtcbiAgICB0aGlzLnRvYXN0LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVyKTtcbiAgICB9XG4gICAgdGhpcy50b2FzdFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy50b2FzdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudG9hc3RUaW1lciA9IG51bGw7XG4gICAgfSwgZHVyYXRpb25Ncyk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNNb2RhbFN0YXRlKCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxPcGVuID0gdGhpcy5jb25jZXB0T3BlbiB8fCB0aGlzLmpvdXJuYWxPcGVuO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQ0VaLE1BQU0sV0FBNEI7QUFBQSxJQUN2QztBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLE1BQ1gsVUFBVSxFQUFFLEdBQUcsTUFBTSxHQUFHLElBQUk7QUFBQSxNQUM1QixjQUFjO0FBQUEsTUFDZCxzQkFBc0I7QUFBQSxNQUN0QixvQkFBb0I7QUFBQSxNQUNwQixjQUFjO0FBQUEsTUFDZCxPQUFPO0FBQUEsSUFDVDtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLFVBQVUsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLO0FBQUEsTUFDN0IsY0FBYztBQUFBLE1BQ2Qsc0JBQXNCO0FBQUEsTUFDdEIsb0JBQW9CO0FBQUEsTUFDcEIsY0FBYztBQUFBLE1BQ2QsT0FBTztBQUFBLElBQ1Q7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxVQUFVO0FBQUEsTUFDVixXQUFXO0FBQUEsTUFDWCxVQUFVLEVBQUUsR0FBRyxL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
