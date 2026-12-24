import Phaser from 'phaser';
import { labBus } from '../sim/bus';
import {
  PLANET_PRESETS,
  PROPULSION_SPECS,
  computeLaunchPhysics,
  formatMassRatio,
} from '../sim/physics';
import type {
  FlightPhase,
  LabSnapshot,
  LaunchCalculation,
  MilestoneProgress,
  PlanetParams,
  PropulsionId,
} from '../types';

interface ExhaustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
}

interface SpentStage {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  vAngle: number;
  life: number;
  length: number;
  width: number;
}

interface PulseRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: number;
}

export class LabScene extends Phaser.Scene {
  private screenMode: 'title' | 'playing' | 'gameover' = 'title';
  private planet: PlanetParams = { ...PLANET_PRESETS.super };
  private propulsion: PropulsionId = 'chemical';
  private calc: LaunchCalculation = computeLaunchPhysics(this.planet, this.propulsion);
  private phase: FlightPhase = 'ready';
  private simSpeed = 1;
  private isPaused = false;

  private milestones: MilestoneProgress = {
    earthBaseline: false,
    chemicalTrap: false,
    superEarthOrbit: false,
    megaEarthOrbit: false,
  };

  // Layout geometry (updated on resize & create)
  private viewW = 1280;
  private viewH = 720;
  private stageCenterX = 460;
  private stageCenterY = 380;
  private planetCenterX = 460;
  private planetCenterY = 580;
  private planetDrawRadius = 170;
  private orbitDrawRadius = 265;
  private isPortrait = false;

  // Graphics layers
  private bgGfx!: Phaser.GameObjects.Graphics;
  private wellGfx!: Phaser.GameObjects.Graphics;
  private worldGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private overlayGfx!: Phaser.GameObjects.Graphics;

  // Sprites
  private rocketSprite!: Phaser.GameObjects.Image;
  private satelliteSprite!: Phaser.GameObjects.Image;
  private laserTowerSprite!: Phaser.GameObjects.Image;
  private skyhookSprite!: Phaser.GameObjects.Image;

  // Canvas blueprint callout texts
  private dimLabel!: Phaser.GameObjects.Text;
  private wellLabel!: Phaser.GameObjects.Text;
  private orbitStampText!: Phaser.GameObjects.Text;
  private telemetryText!: Phaser.GameObjects.Text;

  // Flight state
  private simTime = 0;
  private flightProgress = 0; // 0..1 ascent
  private orbitAngle = -Math.PI / 2;
  private skyhookAngle = -Math.PI / 2 - 0.55;
  private orbitLockTimer = 0;
  private crashTimer = 0;
  private stagesDropped = 0;
  private tetherCaught = false;
  private displayedRocketScale = 1.0;

  // Live craft telemetry
  private craftX = 0;
  private craftY = 0;
  private craftAngle = 0;
  private altitudeKm = 0;
  private velocityKmS = 0;
  private trailPoints: Array<{ x: number; y: number }> = [];
  private particles: ExhaustParticle[] = [];
  private spentStages: SpentStage[] = [];
  private pulseRings: PulseRing[] = [];
  private scanLineY = 0;

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'LabScene' });
  }

  public preload(): void {
    this.load.image('rocket_chemical', 'assets/sprites/rocket_chemical.png');
    this.load.image('rocket_nuclear', 'assets/sprites/rocket_nuclear.png');
    this.load.image('rocket_laser', 'assets/sprites/rocket_laser.png');
    this.load.image('rocket_tether', 'assets/sprites/rocket_tether.png');
    this.load.image('satellite', 'assets/sprites/satellite.png');
    this.load.image('station_skyhook', 'assets/sprites/station_skyhook.png');
    this.load.image('laser_tower', 'assets/sprites/laser_tower.png');
  }

  public create(): void {
    this.bgGfx = this.add.graphics().setDepth(0);
    this.wellGfx = this.add.graphics().setDepth(2);
    this.worldGfx = this.add.graphics().setDepth(4);
    this.fxGfx = this.add.graphics().setDepth(8);
    this.overlayGfx = this.add.graphics().setDepth(12);

    this.laserTowerSprite = this.add
      .image(0, 0, 'laser_tower')
      .setOrigin(0.5, 0.92)
      .setDepth(6)
      .setVisible(false);

    this.skyhookSprite = this.add
      .image(0, 0, 'station_skyhook')
      .setOrigin(0.5, 0.5)
      .setDepth(7)
      .setVisible(false);

    this.rocketSprite = this.add
      .image(0, 0, PROPULSION_SPECS[this.propulsion].spriteKey)
      .setOrigin(0.5, 0.94)
      .setDepth(9);

    this.satelliteSprite = this.add
      .image(0, 0, 'satellite')
      .setOrigin(0.5, 0.5)
      .setDepth(10)
      .setVisible(false);

    const monoFont = '"Space Mono", monospace';
    const uiFont = '"Chakra Petch", sans-serif';

    this.dimLabel = this.add
      .text(0, 0, '', {
        fontFamily: monoFont,
        fontSize: '12px',
        color: '#ffae38',
        backgroundColor: 'rgba(7, 17, 32, 0.82)',
        padding: { x: 6, y: 3 },
      })
      .setOrigin(0, 0.5)
      .setDepth(13);

    this.wellLabel = this.add
      .text(0, 0, 'GRAVITY WELL (-- Earth)', {
        fontFamily: monoFont,
        fontSize: '10px',
        color: '#9cecff',
      })
      .setOrigin(0, 0)
      .setDepth(13);

    this.orbitStampText = this.add
      .text(0, 0, '', {
        fontFamily: uiFont,
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#36f59e',
        backgroundColor: 'rgba(7, 22, 34, 0.88)',
        padding: { x: 12, y: 6 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(15)
      .setVisible(false);

    this.telemetryText = this.add
      .text(0, 0, '', {
        fontFamily: monoFont,
        fontSize: '12px',
        color: '#eef7ff',
        backgroundColor: 'rgba(7, 17, 32, 0.80)',
        padding: { x: 7, y: 4 },
      })
      .setOrigin(0.5, 1)
      .setDepth(14)
      .setVisible(false);

    this.bindBusEvents();
    this.updateLayout(this.scale.width, this.scale.height);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.updateLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      this.unbindBusEvents();
    });

    this.displayedRocketScale = this.calc.rocketVisualScale;
    this.resetToLaunchpad(false);
    this.emitSnapshot();
  }

  private onRequestPlanet = (planet: PlanetParams) => {
    this.setPlanet(planet);
  };

  private onRequestPropulsion = (prop: PropulsionId) => {
    this.setPropulsion(prop);
  };

  private onRequestLaunch = () => {
    this.launch();
  };

  private onRequestReset = () => {
    this.resetToLaunchpad(true);
  };

  private onRequestSimSpeed = (speed: number) => {
    this.simSpeed = speed;
    this.emitSnapshot();
  };

  private onRequestStartLab = () => {
    this.startLab();
  };

  private bindBusEvents(): void {
    labBus.on('requestPlanet', this.onRequestPlanet);
    labBus.on('requestPropulsion', this.onRequestPropulsion);
    labBus.on('requestLaunch', this.onRequestLaunch);
    labBus.on('requestReset', this.onRequestReset);
    labBus.on('requestSimSpeed', this.onRequestSimSpeed);
    labBus.on('requestStartLab', this.onRequestStartLab);
  }

  private unbindBusEvents(): void {
    labBus.off('requestPlanet', this.onRequestPlanet);
    labBus.off('requestPropulsion', this.onRequestPropulsion);
    labBus.off('requestLaunch', this.onRequestLaunch);
    labBus.off('requestReset', this.onRequestReset);
    labBus.off('requestSimSpeed', this.onRequestSimSpeed);
    labBus.off('requestStartLab', this.onRequestStartLab);
  }

  public setMilestones(saved: Partial<MilestoneProgress>): void {
    this.milestones = {
      earthBaseline: Boolean(saved.earthBaseline),
      chemicalTrap: Boolean(saved.chemicalTrap),
      superEarthOrbit: Boolean(saved.superEarthOrbit),
      megaEarthOrbit: Boolean(saved.megaEarthOrbit),
    };
    this.emitSnapshot();
  }

  public startLab(): void {
    this.screenMode = 'playing';
    this.emitSnapshot();
  }

  public setPlanet(planet: PlanetParams): void {
    this.planet = { ...planet };
    this.calc = computeLaunchPhysics(this.planet, this.propulsion);
    if (this.phase !== 'ready') {
      this.resetToLaunchpad(false);
    }
    this.updateLayout(this.viewW, this.viewH);
    this.emitSnapshot();
  }

  public setPropulsion(prop: PropulsionId): void {
    this.propulsion = prop;
    this.calc = computeLaunchPhysics(this.planet, this.propulsion);
    if (this.rocketSprite) {
      this.rocketSprite.setTexture(PROPULSION_SPECS[prop].spriteKey);
    }
    if (this.phase !== 'ready') {
      this.resetToLaunchpad(false);
    }
    this.emitSnapshot();
  }

  public setPaused(paused: boolean): void {
    this.isPaused = paused;
  }

  public launch(): void {
    if (this.screenMode === 'title') {
      this.screenMode = 'playing';
    }
    if (this.phase === 'ascending' || this.phase === 'tether_catch') {
      return;
    }
    this.resetToLaunchpad(false);
    this.phase = 'ascending';
    this.flightProgress = 0;
    this.stagesDropped = 0;
    this.tetherCaught = false;
    this.orbitLockTimer = 0;
    this.crashTimer = 0;
    this.trailPoints = [];
    this.particles = [];
    this.spentStages = [];
    this.pulseRings = [];
    this.skyhookAngle = -Math.PI / 2 - 0.55;

    const spec = PROPULSION_SPECS[this.propulsion];
    labBus.emit('sfx', this.propulsion === 'laser' ? 'laser' : 'ignite');
    labBus.emit('flightEvent', {
      type: 'launch',
      title: `LIFTOFF · ${spec.name.toUpperCase()}`,
      body: this.calc.canReachOrbit
        ? `Climbing toward ${this.calc.orbitalVelocityKmS.toFixed(1)} km/s orbital speed (${this.calc.stagesNeeded} stages).`
        : `Warning: Massive ${formatMassRatio(this.calc.realisticMassRatio)} fuel ratio! Fighting exponential gravity losses...`,
      tone: this.calc.canReachOrbit ? 'info' : 'warn',
    });

    this.pulseRings.push({
      x: this.planetCenterX,
      y: this.planetCenterY - this.planetDrawRadius,
      radius: 10,
      maxRadius: 95,
      life: 0,
      maxLife: 0.75,
      color: spec.accentColor,
    });

    this.emitSnapshot();
  }

  public resetToLaunchpad(notify = true): void {
    this.phase = 'ready';
    this.flightProgress = 0;
    this.orbitLockTimer = 0;
    this.crashTimer = 0;
    this.stagesDropped = 0;
    this.tetherCaught = false;
    this.altitudeKm = 0;
    this.velocityKmS = 0;
    this.trailPoints = [];
    this.particles = [];
    this.spentStages = [];
    this.pulseRings = [];

    if (this.rocketSprite) {
      this.rocketSprite.setVisible(true).setAlpha(1).setRotation(0);
    }
    if (this.satelliteSprite) {
      this.satelliteSprite.setVisible(false);
    }
    if (this.orbitStampText) {
      this.orbitStampText.setVisible(false);
    }
    if (this.telemetryText) {
      this.telemetryText.setVisible(false);
    }

    if (notify) {
      labBus.emit('sfx', 'click');
      labBus.emit('flightEvent', {
        type: 'reset',
        title: 'LAUNCHPAD RESET',
        body: 'Adjust planet mass/radius or switch propulsion tech, then press LAUNCH.',
        tone: 'info',
      });
    }
    this.emitSnapshot();
  }

  private updateLayout(width: number, height: number): void {
    this.viewW = Math.max(320, width);
    this.viewH = Math.max(320, height);
    this.isPortrait = this.viewW <= 780 || (this.viewH > this.viewW && this.viewW <= 900);

    const topSafe = this.isPortrait ? 96 : 58;
    let availW = this.viewW;
    let availH = this.viewH - topSafe;

    if (this.isPortrait) {
      // Control deck sits at bottom (~46% height)
      const deckH = Math.min(this.viewH * 0.47, 385);
      availH = Math.max(175, this.viewH - topSafe - deckH);
      this.stageCenterX = this.viewW * 0.5;
      this.stageCenterY = topSafe + availH * 0.54;
    } else {
      // Control deck sits on the right (~328px wide)
      const deckW = Math.min(Math.max(280, this.viewW * 0.32), 336);
      availW = Math.max(260, this.viewW - deckW - 18);
      this.stageCenterX = availW * 0.5;
      this.stageCenterY = topSafe + availH * 0.53;
    }

    const minDim = Math.min(availW, availH);
    // Planet draw radius scales gently with planet radius slider (0.8..3.0 R_earth)
    const radiusFactor = 0.78 + ((this.planet.radiusEarths - 0.8) / 2.2) * 0.34;
    this.planetDrawRadius = Math.max(66, minDim * 0.24 * radiusFactor);
    this.orbitDrawRadius = Math.max(this.planetDrawRadius + 58, minDim * 0.41);

    this.planetCenterX = this.stageCenterX;
    this.planetCenterY = this.stageCenterY + this.planetDrawRadius * 0.16;

    // Position static ground laser tower just right of launchpad apex
    if (this.laserTowerSprite) {
      const towerAngle = -Math.PI / 2 + 0.24;
      const tx = this.planetCenterX + Math.cos(towerAngle) * (this.planetDrawRadius - 2);
      const ty = this.planetCenterY + Math.sin(towerAngle) * (this.planetDrawRadius - 2);
      const towerScale = Math.max(0.14, Math.min(0.24, minDim / 2400));
      this.laserTowerSprite
        .setPosition(tx, ty)
        .setRotation(towerAngle + Math.PI / 2)
        .setScale(towerScale);
    }

    this.drawBlueprintGrid();
  }

  private drawBlueprintGrid(): void {
    if (!this.bgGfx) return;
    this.bgGfx.clear();

    // Deep blueprint navy backdrop
    this.bgGfx.fillStyle(0x071324, 1);
    this.bgGfx.fillRect(0, 0, this.viewW, this.viewH);

    // Subtle radial vignette around stage center
    this.bgGfx.fillStyle(0x0d213d, 0.55);
    this.bgGfx.fillCircle(this.planetCenterX, this.planetCenterY, this.orbitDrawRadius * 1.45);
    this.bgGfx.fillStyle(0x112b4e, 0.35);
    this.bgGfx.fillCircle(this.planetCenterX, this.planetCenterY, this.orbitDrawRadius * 0.95);

    // Minor grid (32px)
    const minor = 32;
    this.bgGfx.lineStyle(1, 0x38e8ff, 0.06);
    for (let x = 0; x <= this.viewW; x += minor) {
      this.bgGfx.lineBetween(x, 0, x, this.viewH);
    }
    for (let y = 0; y <= this.viewH; y += minor) {
      this.bgGfx.lineBetween(0, y, this.viewW, y);
    }

    // Major grid (128px)
    const major = 128;
    this.bgGfx.lineStyle(1, 0x38e8ff, 0.14);
    for (let x = 0; x <= this.viewW; x += major) {
      this.bgGfx.lineBetween(x, 0, x, this.viewH);
    }
    for (let y = 0; y <= this.viewH; y += major) {
      this.bgGfx.lineBetween(0, y, this.viewW, y);
    }

    // Technical corner registration ticks
    this.bgGfx.lineStyle(1.5, 0x38e8ff, 0.32);
    const pad = 16;
    this.bgGfx.lineBetween(pad, this.viewH - pad, pad + 18, this.viewH - pad);
    this.bgGfx.lineBetween(pad, this.viewH - pad, pad, this.viewH - pad - 18);
  }

  public update(_time: number, delta: number): void {
    if (this.isPaused) return;
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.simTime += dt;
    this.scanLineY = (this.scanLineY + dt * 36) % Math.max(1, this.viewH);

    // Smoothly interpolate launchpad rocket scale so changing planet/tech feels alive
    this.displayedRocketScale +=
      (this.calc.rocketVisualScale - this.displayedRocketScale) * Math.min(1, dt * 8);

    // Rotate skyhook smoothly
    if (this.phase === 'ready') {
      this.skyhookAngle += dt * 0.42;
    } else if (this.phase === 'ascending' && this.propulsion === 'tether') {
      // Synchronize skyhook to meet the shuttle at flightProgress = 0.62
      const targetMeetAngle = -Math.PI / 2 + 0.68;
      const startAngle = targetMeetAngle - 0.85;
      const t = Math.min(1, this.flightProgress / 0.62);
      this.skyhookAngle = startAngle + (targetMeetAngle - startAngle) * t;
    } else if (this.phase === 'tether_catch' || this.phase === 'orbit_locked') {
      this.skyhookAngle += dt * this.simSpeed * 0.72;
    }

    const effDt = dt * this.simSpeed;

    if (this.phase === 'ascending' || this.phase === 'tether_catch') {
      this.updateFlight(effDt);
    } else if (this.phase === 'orbit_locked') {
      this.orbitLockTimer += dt;
      this.orbitAngle += effDt * 0.85;
      this.craftX = this.planetCenterX + Math.cos(this.orbitAngle) * this.orbitDrawRadius;
      this.craftY = this.planetCenterY + Math.sin(this.orbitAngle) * this.orbitDrawRadius;
      this.craftAngle = this.orbitAngle + Math.PI / 2;
      this.altitudeKm = 420;
      this.velocityKmS = this.calc.orbitalVelocityKmS;
    } else if (this.phase === 'suborbital_crash') {
      this.crashTimer += dt;
    } else {
      // Ready on launchpad
      this.craftX = this.planetCenterX;
      this.craftY = this.planetCenterY - this.planetDrawRadius;
      this.craftAngle = 0;
      this.altitudeKm = 0;
      this.velocityKmS = 0;
    }

    this.updateParticles(dt);
    this.renderFrame();
  }

  private getTrajectoryPoint(t: number, succeeds: boolean): { x: number; y: number; angle: number } {
    const startAngle = -Math.PI / 2;
    const r0 = this.planetDrawRadius;
    const rOrb = this.orbitDrawRadius;

    if (succeeds) {
      // Smooth gravity turn into circular orbit
      const easeR = 1 - Math.pow(1 - t, 2.2);
      const r = r0 + (rOrb - r0) * easeR;
      const sweep = Math.pow(t, 1.55) * 1.45;
      const theta = startAngle + sweep;
      const x = this.planetCenterX + Math.cos(theta) * r;
      const y = this.planetCenterY + Math.sin(theta) * r;

      // Tangent angle
      const tNext = Math.min(1, t + 0.01);
      const rNext = r0 + (rOrb - r0) * (1 - Math.pow(1 - tNext, 2.2));
      const thNext = startAngle + Math.pow(tNext, 1.55) * 1.45;
      const x2 = this.planetCenterX + Math.cos(thNext) * rNext;
      const y2 = this.planetCenterY + Math.sin(thNext) * rNext;
      const angle = Math.atan2(y2 - y, x2 - x) + Math.PI / 2;
      return { x, y, angle };
    } else {
      // Suborbital arc: climbs partway, stalls short of orbital velocity, plunges back!
      const peakFrac = Math.max(0.28, Math.min(0.76, this.calc.marginRatio * 0.85));
      const maxAlt = (rOrb - r0) * peakFrac;
      const alt = Math.sin(t * Math.PI) * maxAlt;
      const r = r0 + Math.max(0, alt);
      const sweep = t * (0.65 + peakFrac * 0.55);
      const theta = startAngle + sweep;
      const x = this.planetCenterX + Math.cos(theta) * r;
      const y = this.planetCenterY + Math.sin(theta) * r;

      const tNext = Math.min(1, t + 0.01);
      const rNext = r0 + Math.max(0, Math.sin(tNext * Math.PI) * maxAlt);
      const thNext = startAngle + tNext * (0.65 + peakFrac * 0.55);
      const x2 = this.planetCenterX + Math.cos(thNext) * rNext;
      const y2 = this.planetCenterY + Math.sin(thNext) * rNext;
      const angle = Math.atan2(y2 - y, x2 - x) + Math.PI / 2;
      return { x, y, angle };
    }
  }

  private updateFlight(dt: number): void {
    const flightDuration = 4.6; // seconds at 1x speed
    this.flightProgress = Math.min(1, this.flightProgress + dt / flightDuration);
    const succeeds = this.calc.canReachOrbit;

    const pt = this.getTrajectoryPoint(this.flightProgress, succeeds);
    this.craftX = pt.x;
    this.craftY = pt.y;
    this.craftAngle = pt.angle;

    // Telemetry
    const altFrac = Math.max(
      0,
      (Math.hypot(pt.x - this.planetCenterX, pt.y - this.planetCenterY) - this.planetDrawRadius) /
        Math.max(1, this.orbitDrawRadius - this.planetDrawRadius),
    );
    this.altitudeKm = Math.round(altFrac * 420);
    if (succeeds) {
      this.velocityKmS = this.calc.orbitalVelocityKmS * Math.pow(this.flightProgress, 0.85);
    } else {
      const peakVel = this.calc.orbitalVelocityKmS * Math.min(0.72, this.calc.marginRatio * 0.78);
      this.velocityKmS = peakVel * Math.sin(this.flightProgress * Math.PI * 0.85);
    }

    // Record blueprint trail
    if (
      this.trailPoints.length === 0 ||
      Math.hypot(
        pt.x - this.trailPoints[this.trailPoints.length - 1].x,
        pt.y - this.trailPoints[this.trailPoints.length - 1].y,
      ) > 5
    ) {
      this.trailPoints.push({ x: pt.x, y: pt.y });
    }

    // Stage separation milestones during ascent (for chemical & nuclear)
    if (this.propulsion === 'chemical' || this.propulsion === 'nuclear') {
      const stageMarks = [0.28, 0.54, 0.76];
      const maxDrops = Math.min(stageMarks.length, this.calc.stagesNeeded - 1);
      if (this.stagesDropped < maxDrops && this.flightProgress >= stageMarks[this.stagesDropped]) {
        this.stagesDropped++;
        this.spawnSpentStage();
        labBus.emit('sfx', 'stage');
      }
    }

    // Orbital Tether catch event at t = 0.62
    if (this.propulsion === 'tether' && succeeds && !this.tetherCaught && this.flightProgress >= 0.62) {
      this.tetherCaught = true;
      this.phase = 'tether_catch';
      labBus.emit('sfx', 'tether_catch');
      this.pulseRings.push({
        x: this.craftX,
        y: this.craftY,
        radius: 6,
        maxRadius: 72,
        life: 0,
        maxLife: 0.65,
        color: 0xc084fc,
      });
      labBus.emit('flightEvent', {
        type: 'tether_catch',
        title: 'SKYHOOK TETHER LATCHED!',
        body: 'Momentum transfer engaged — slinging the 100 kg satellite into stable orbit!',
        tone: 'info',
      });
    }

    // Exhaust particles (stop after burnout on failed flights)
    const burning = succeeds ? this.flightProgress < 0.96 : this.flightProgress < 0.56;
    if (burning && !(this.propulsion === 'tether' && this.tetherCaught)) {
      this.spawnExhaust();
    }

    // End of flight check
    if (this.flightProgress >= 1) {
      if (succeeds) {
        this.onOrbitLocked();
      } else {
        this.onSuborbitalCrash();
      }
    }
  }

  private spawnExhaust(): void {
    const spec = PROPULSION_SPECS[this.propulsion];
    const backAngle = this.craftAngle + Math.PI / 2;
    const nozzleDist = 20;
    const nx = this.craftX + Math.cos(backAngle) * nozzleDist;
    const ny = this.craftY + Math.sin(backAngle) * nozzleDist;

    for (let i = 0; i < 2; i++) {
      const spread = (Math.random() - 0.5) * 0.45;
      const spd = 65 + Math.random() * 85;
      this.particles.push({
        x: nx,
        y: ny,
        vx: Math.cos(backAngle + spread) * spd,
        vy: Math.sin(backAngle + spread) * spd,
        life: 0,
        maxLife: 0.28 + Math.random() * 0.22,
        size: 2.5 + Math.random() * 3.5,
        color: this.propulsion === 'chemical' ? (i === 0 ? 0xffae38 : 0xff5a36) : spec.accentColor,
      });
    }
  }

  private spawnSpentStage(): void {
    const backAngle = this.craftAngle + Math.PI / 2;
    this.spentStages.push({
      x: this.craftX + Math.cos(backAngle) * 14,
      y: this.craftY + Math.sin(backAngle) * 14,
      vx: Math.cos(backAngle) * 32 + (Math.random() - 0.5) * 18,
      vy: Math.sin(backAngle) * 32 + 25,
      angle: this.craftAngle,
      vAngle: (Math.random() > 0.5 ? 1 : -1) * (1.8 + Math.random() * 1.4),
      life: 0,
      length: 14,
      width: 6,
    });
  }

  private onOrbitLocked(): void {
    this.phase = 'orbit_locked';
    this.orbitLockTimer = 0;
    this.orbitAngle = Math.atan2(
      this.craftY - this.planetCenterY,
      this.craftX - this.planetCenterX,
    );

    this.rocketSprite.setVisible(false);
    this.satelliteSprite.setVisible(true);

    labBus.emit('sfx', 'orbit_lock');

    // Triumphant blueprint pulse rings
    for (let i = 0; i < 3; i++) {
      this.pulseRings.push({
        x: this.craftX,
        y: this.craftY,
        radius: 8 + i * 10,
        maxRadius: 95 + i * 38,
        life: -i * 0.14,
        maxLife: 0.95,
        color: i === 1 ? 0x38e8ff : 0x36f59e,
      });
    }

    // Evaluate Educational Milestones
    const unlocked: string[] = [];
    if (
      !this.milestones.earthBaseline &&
      this.planet.massEarths <= 1.2 &&
      this.planet.radiusEarths <= 1.15 &&
      this.propulsion === 'chemical'
    ) {
      this.milestones.earthBaseline = true;
      unlocked.push('Earth Baseline Orbit');
    }
    if (!this.milestones.superEarthOrbit && this.planet.massEarths >= 8.0) {
      this.milestones.superEarthOrbit = true;
      unlocked.push('Conquer Super-Earth Orbit');
    }
    if (!this.milestones.megaEarthOrbit && this.planet.massEarths >= 13.0) {
      this.milestones.megaEarthOrbit = true;
      unlocked.push('Mega-Earth Mastery');
    }

    const spec = PROPULSION_SPECS[this.propulsion];
    labBus.emit('flightEvent', {
      type: 'orbit_locked',
      title: '★ STABLE ORBIT ACHIEVED!',
      body: `The 100 kg CubeSat locked into orbit at ${this.calc.orbitalVelocityKmS.toFixed(1)} km/s using ${spec.name}!${unlocked.length ? ` Unlocked: ${unlocked.join(', ')}!` : ''}`,
      tone: 'success',
    });

    for (const u of unlocked) {
      labBus.emit('milestoneUnlocked', u);
    }
    this.emitSnapshot();
  }

  private onSuborbitalCrash(): void {
    this.phase = 'suborbital_crash';
    this.crashTimer = 0;
    this.rocketSprite.setVisible(false);

    labBus.emit('sfx', 'crash');

    for (let i = 0; i < 2; i++) {
      this.pulseRings.push({
        x: this.craftX,
        y: this.craftY,
        radius: 6,
        maxRadius: 72 + i * 28,
        life: -i * 0.1,
        maxLife: 0.85,
        color: i === 0 ? 0xff4d6d : 0xffae38,
      });
    }

    for (let i = 0; i < 18; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 30 + Math.random() * 90;
      this.particles.push({
        x: this.craftX,
        y: this.craftY,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.35,
        size: 2.5 + Math.random() * 3,
        color: i % 2 === 0 ? 0xff4d6d : 0xffae38,
      });
    }

    const unlocked: string[] = [];
    if (
      !this.milestones.chemicalTrap &&
      this.planet.massEarths >= 8.0 &&
      this.propulsion === 'chemical'
    ) {
      this.milestones.chemicalTrap = true;
      unlocked.push('Witness the Rocket Equation Trap');
    }

    labBus.emit('flightEvent', {
      type: 'suborbital_crash',
      title: 'SUBORBITAL IMPACT — ROCKET EQUATION TRAP!',
      body: `Fuel ran out short of ${this.calc.orbitalVelocityKmS.toFixed(1)} km/s! Try Nuclear-Thermal, Laser-Beam, or Orbital Tether to break out of this gravity well.`,
      tone: 'danger',
    });

    for (const u of unlocked) {
      labBus.emit('milestoneUnlocked', u);
    }
    this.emitSnapshot();
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    for (let i = this.spentStages.length - 1; i >= 0; i--) {
      const s = this.spentStages[i];
      s.life += dt;
      if (s.life > 2.2) {
        this.spentStages.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.angle += s.vAngle * dt;
    }

    for (let i = this.pulseRings.length - 1; i >= 0; i--) {
      const r = this.pulseRings[i];
      r.life += dt;
      if (r.life >= r.maxLife) {
        this.pulseRings.splice(i, 1);
      }
    }
  }

  private renderFrame(): void {
    this.worldGfx.clear();
    this.fxGfx.clear();
    this.overlayGfx.clear();
    this.wellGfx.clear();

    // Subtle blueprint scanner line
    this.overlayGfx.lineStyle(1, 0x38e8ff, 0.08);
    this.overlayGfx.lineBetween(0, this.scanLineY, this.viewW, this.scanLineY);

    // 1. Target Orbit Ring (dashed blueprint circle)
    const orbitColor = this.phase === 'orbit_locked' ? 0x36f59e : 0x38e8ff;
    const orbitAlpha = this.phase === 'orbit_locked' ? 0.85 : 0.34;
    this.drawDashedCircle(
      this.worldGfx,
      this.planetCenterX,
      this.planetCenterY,
      this.orbitDrawRadius,
      orbitColor,
      orbitAlpha,
      this.phase === 'orbit_locked' ? 2.5 : 1.5,
    );

    // 2. Planet Atmospheric Halo & Surface Blueprint Sphere
    const atmoR = this.planetDrawRadius * (1.13 + Math.min(0.08, this.calc.surfaceGravityG * 0.02));
    this.worldGfx.fillStyle(0x1b6ca8, 0.16);
    this.worldGfx.fillCircle(this.planetCenterX, this.planetCenterY, atmoR);
    this.worldGfx.lineStyle(1, 0x38e8ff, 0.28);
    this.worldGfx.strokeCircle(this.planetCenterX, this.planetCenterY, atmoR);

    // Planet body fill (deep blueprint slate-indigo)
    this.worldGfx.fillStyle(0x0d2747, 1);
    this.worldGfx.fillCircle(this.planetCenterX, this.planetCenterY, this.planetDrawRadius);

    // Blueprint latitude / longitude schematic arcs inside planet
    this.worldGfx.lineStyle(1, 0x38e8ff, 0.18);
    this.worldGfx.strokeCircle(this.planetCenterX, this.planetCenterY, this.planetDrawRadius * 0.66);
    this.worldGfx.strokeCircle(this.planetCenterX, this.planetCenterY, this.planetDrawRadius * 0.33);
    this.worldGfx.lineBetween(
      this.planetCenterX - this.planetDrawRadius,
      this.planetCenterY,
      this.planetCenterX + this.planetDrawRadius,
      this.planetCenterY,
    );
    this.worldGfx.lineBetween(
      this.planetCenterX,
      this.planetCenterY - this.planetDrawRadius,
      this.planetCenterX,
      this.planetCenterY + this.planetDrawRadius,
    );

    // Crisp planet rim
    const rimColor =
      this.planet.massEarths >= 13 ? 0xff6b8b : this.planet.massEarths >= 6 ? 0xffae38 : 0x38e8ff;
    this.worldGfx.lineStyle(2.5, rimColor, 0.9);
    this.worldGfx.strokeCircle(this.planetCenterX, this.planetCenterY, this.planetDrawRadius);

    // Launchpad gantry platform at top of planet
    const padX = this.planetCenterX;
    const padY = this.planetCenterY - this.planetDrawRadius;
    this.worldGfx.lineStyle(2, 0x9cecff, 0.9);
    this.worldGfx.lineBetween(padX - 24, padY, padX + 24, padY);
    this.worldGfx.lineStyle(1.5, 0x38e8ff, 0.65);
    this.worldGfx.lineBetween(padX - 18, padY, padX - 18, padY - 18);
    this.worldGfx.lineBetween(padX - 18, padY - 18, padX - 8, padY - 18);

    // 3. Predicted Trajectory Arc (dashed)
    const predColor = this.calc.canReachOrbit ? 0x36f59e : 0xff4d6d;
    this.worldGfx.lineStyle(2, predColor, this.phase === 'ready' ? 0.62 : 0.25);
    let prev = this.getTrajectoryPoint(0, this.calc.canReachOrbit);
    for (let i = 1; i <= 36; i++) {
      const t = i / 36;
      const cur = this.getTrajectoryPoint(t, this.calc.canReachOrbit);
      if (i % 2 === 1) {
        this.worldGfx.lineBetween(prev.x, prev.y, cur.x, cur.y);
      }
      prev = cur;
    }

    // 4. Live Flight Trail
    if (this.trailPoints.length > 1) {
      const spec = PROPULSION_SPECS[this.propulsion];
      const trailColor = this.phase === 'suborbital_crash' ? 0xff4d6d : spec.accentColor;
      this.fxGfx.lineStyle(2.5, trailColor, 0.92);
      this.fxGfx.beginPath();
      this.fxGfx.moveTo(this.trailPoints[0].x, this.trailPoints[0].y);
      for (let i = 1; i < this.trailPoints.length; i++) {
        this.fxGfx.lineTo(this.trailPoints[i].x, this.trailPoints[i].y);
      }
      this.fxGfx.strokePath();
    }

    // 5. Laser Tower & Active Beamed-Energy Laser
    const isLaser = this.propulsion === 'laser';
    this.laserTowerSprite.setVisible(isLaser);
    if (isLaser && this.phase === 'ascending' && this.flightProgress < 0.95) {
      const dishX = this.laserTowerSprite.x;
      const dishY = this.laserTowerSprite.y - 16;
      const pulse = 0.65 + 0.35 * Math.sin(this.simTime * 28);
      this.fxGfx.lineStyle(6, 0x36f59e, 0.24 * pulse);
      this.fxGfx.lineBetween(dishX, dishY, this.craftX, this.craftY);
      this.fxGfx.lineStyle(2.5, 0x9cecff, 0.95);
      this.fxGfx.lineBetween(dishX, dishY, this.craftX, this.craftY);
    }

    // 6. Orbital Tether / Skyhook Station & Cable
    const isTether = this.propulsion === 'tether';
    this.skyhookSprite.setVisible(isTether);
    if (isTether) {
      const hubR = this.orbitDrawRadius + 16;
      const hx = this.planetCenterX + Math.cos(this.skyhookAngle) * hubR;
      const hy = this.planetCenterY + Math.sin(this.skyhookAngle) * hubR;
      const hubScale = Math.max(0.11, Math.min(0.17, this.orbitDrawRadius / 1900));
      this.skyhookSprite
        .setPosition(hx, hy)
        .setRotation(this.skyhookAngle + Math.PI / 2)
        .setScale(hubScale);

      // Tether cable extending inward toward the upper atmosphere (or to latched shuttle!)
      const tipX =
        this.tetherCaught && this.phase === 'tether_catch'
          ? this.craftX
          : this.planetCenterX + Math.cos(this.skyhookAngle) * (this.orbitDrawRadius - 36);
      const tipY =
        this.tetherCaught && this.phase === 'tether_catch'
          ? this.craftY
          : this.planetCenterY + Math.sin(this.skyhookAngle) * (this.orbitDrawRadius - 36);

      this.fxGfx.lineStyle(2, 0xc084fc, 0.88);
      this.fxGfx.lineBetween(hx, hy, tipX, tipY);
      this.fxGfx.fillStyle(0xffae38, 1);
      this.fxGfx.fillCircle(tipX, tipY, 4);
    }

    // 7. Rocket Sprite (scales dramatically on launchpad based on Tsiolkovsky Mass Ratio!)
    const baseRocketH = Math.max(50, Math.min(82, this.orbitDrawRadius * 0.26));
    const readyScale = (baseRocketH / 512) * this.displayedRocketScale;
    const flightScale = Math.max(0.085, (baseRocketH / 512) * (0.72 + this.displayedRocketScale * 0.16));

    if (this.phase === 'ready') {
      this.rocketSprite
        .setVisible(true)
        .setPosition(padX, padY + 2)
        .setRotation(0)
        .setScale(readyScale);

      // Blueprint vertical dimension callout bracket beside the rocket
      const visH = 360 * readyScale;
      const bx = padX + Math.max(26, 36 * this.displayedRocketScale);
      const topY = padY - visH;
      const bracketColor =
        this.calc.severity === 'danger'
          ? 0xff4d6d
          : this.calc.severity === 'warn'
            ? 0xffae38
            : 0x36f59e;

      this.overlayGfx.lineStyle(1.5, bracketColor, 0.85);
      this.overlayGfx.lineBetween(bx, padY, bx, topY);
      this.overlayGfx.lineBetween(bx - 5, padY, bx + 5, padY);
      this.overlayGfx.lineBetween(bx - 5, topY, bx + 5, topY);

      const weightStr =
        this.calc.totalLiftoffTons >= 1000
          ? `${Math.round(this.calc.totalLiftoffTons).toLocaleString()} t`
          : `${this.calc.totalLiftoffTons.toFixed(1)} t`;
      const trapTag = !this.calc.canReachOrbit ? '\nMOUNTAIN TRAP!' : '';
      this.dimLabel
        .setVisible(true)
        .setPosition(bx + 8, (padY + topY) * 0.5)
        .setColor(
          this.calc.severity === 'danger'
            ? '#ff4d6d'
            : this.calc.severity === 'warn'
              ? '#ffae38'
              : '#36f59e',
        )
        .setText(`${weightStr}\n${formatMassRatio(this.calc.realisticMassRatio)} fuel${trapTag}`);
    } else if (this.phase === 'ascending' || this.phase === 'tether_catch') {
      this.rocketSprite
        .setVisible(true)
        .setPosition(this.craftX, this.craftY)
        .setRotation(this.craftAngle)
        .setScale(flightScale);
      this.dimLabel.setVisible(false);
    } else {
      this.rocketSprite.setVisible(false);
      this.dimLabel.setVisible(false);
    }

    // 8. Satellite & Triumphant Orbital Lock Animation
    if (this.phase === 'orbit_locked') {
      const satScale = Math.max(0.09, Math.min(0.14, this.orbitDrawRadius / 2200));
      this.satelliteSprite
        .setVisible(true)
        .setPosition(this.craftX, this.craftY)
        .setRotation(this.orbitAngle + Math.PI / 2)
        .setScale(satScale);

      // Rotating blueprint lock-on brackets around satellite
      const lockPulse = 22 + Math.sin(this.orbitLockTimer * 5) * 4;
      this.overlayGfx.lineStyle(2, 0x36f59e, 0.9);
      this.overlayGfx.strokeCircle(this.craftX, this.craftY, lockPulse);
      this.overlayGfx.lineStyle(1.5, 0x38e8ff, 0.75);
      this.overlayGfx.lineBetween(
        this.craftX - lockPulse - 6,
        this.craftY,
        this.craftX - lockPulse + 4,
        this.craftY,
      );
      this.overlayGfx.lineBetween(
        this.craftX + lockPulse - 4,
        this.craftY,
        this.craftX + lockPulse + 6,
        this.craftY,
      );

      // Celebratory Blueprint Stamp
      this.orbitStampText
        .setVisible(true)
        .setPosition(this.planetCenterX, this.planetCenterY)
        .setColor('#36f59e')
        .setText(`★ ORBITAL LOCK CONFIRMED\n100 kg SAT · ${this.calc.orbitalVelocityKmS.toFixed(1)} km/s`);
    } else if (this.phase === 'suborbital_crash') {
      this.satelliteSprite.setVisible(false);
      this.orbitStampText
        .setVisible(true)
        .setPosition(this.planetCenterX, this.planetCenterY)
        .setColor('#ff4d6d')
        .setText('✕ SUBORBITAL IMPACT\nROCKET EQUATION TRAP');
    } else {
      this.satelliteSprite.setVisible(false);
      this.orbitStampText.setVisible(false);
    }

    // 9. Live In-Flight Telemetry Tag
    if (this.phase === 'ascending' || this.phase === 'tether_catch') {
      this.telemetryText
        .setVisible(true)
        .setPosition(this.planetCenterX, this.planetCenterY + 12)
        .setText(
          `ALT: ${this.altitudeKm} km  |  VEL: ${this.velocityKmS.toFixed(1)} / ${this.calc.orbitalVelocityKmS.toFixed(1)} km/s`,
        );
    } else {
      this.telemetryText.setVisible(false);
    }

    // 10. Particles, Spent Stages & Pulse Rings
    for (const p of this.particles) {
      const a = 1 - p.life / p.maxLife;
      this.fxGfx.fillStyle(p.color, a);
      this.fxGfx.fillCircle(p.x, p.y, p.size * a);
    }

    for (const s of this.spentStages) {
      const a = Math.max(0, 1 - s.life / 2.2);
      const dx = Math.cos(s.angle) * s.length * 0.5;
      const dy = Math.sin(s.angle) * s.length * 0.5;
      this.fxGfx.lineStyle(s.width, 0x9cecff, a * 0.85);
      this.fxGfx.lineBetween(s.x - dx, s.y - dy, s.x + dx, s.y + dy);
    }

    for (const r of this.pulseRings) {
      if (r.life < 0) continue;
      const frac = r.life / r.maxLife;
      const curR = r.radius + (r.maxRadius - r.radius) * frac;
      this.fxGfx.lineStyle(2.5 * (1 - frac), r.color, 1 - frac);
      this.fxGfx.strokeCircle(r.x, r.y, curR);
    }

    // 11. Gravity-Well Depth Comparison Diagram (bottom-left inset on desktop/landscape)
    this.drawGravityWellInset();
  }

  private drawGravityWellInset(): void {
    const showWell = !this.isPortrait && this.viewH >= 460 && this.viewW >= 780;
    this.wellLabel.setVisible(showWell);
    if (!showWell) return;

    const w = 186;
    const h = 104;
    const x0 = 16;
    const y0 = this.viewH - h - 16;

    this.wellGfx.fillStyle(0x071324, 0.84);
    this.wellGfx.fillRoundedRect(x0, y0, w, h, 6);
    this.wellGfx.lineStyle(1, 0x38e8ff, 0.36);
    this.wellGfx.strokeRoundedRect(x0, y0, w, h, 6);

    this.wellLabel.setPosition(x0 + 8, y0 + 6);

    const topY = y0 + 28;
    const cx = x0 + w * 0.5;
    const halfW = w * 0.44;

    // Reference Earth shallow funnel (dashed cyan)
    const earthDepth = 16;
    this.wellGfx.lineStyle(1.5, 0x38e8ff, 0.45);
    this.drawWellCurve(cx, topY, halfW, earthDepth, true);

    // Current Planet gravity well depth scales with M / R (potential energy well!)
    const wellRatio = this.planet.massEarths / this.planet.radiusEarths;
    const curDepth = Math.min(68, Math.max(10, earthDepth * Math.pow(wellRatio, 0.72)));
    const wellColor = wellRatio >= 4.5 ? 0xff4d6d : wellRatio >= 2.2 ? 0xffae38 : 0x36f59e;
    this.wellGfx.lineStyle(2.2, wellColor, 0.95);
    this.drawWellCurve(cx, topY, halfW, curDepth, false);
  }

  private drawWellCurve(
    cx: number,
    topY: number,
    halfW: number,
    depth: number,
    dashed: boolean,
  ): void {
    const steps = 28;
    let prevX = cx - halfW;
    let prevY = topY;
    for (let i = 1; i <= steps; i++) {
      const u = (i / steps) * 2 - 1; // -1..1
      const x = cx + u * halfW;
      const dip = 1 / (1 + Math.pow(u * 3.1, 2));
      const y = topY + dip * depth;
      if (!dashed || i % 2 === 1) {
        this.wellGfx.lineBetween(prevX, prevY, x, y);
      }
      prevX = x;
      prevY = y;
    }
  }

  private drawDashedCircle(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    radius: number,
    color: number,
    alpha: number,
    lineWidth: number,
  ): void {
    g.lineStyle(lineWidth, color, alpha);
    const segments = 64;
    for (let i = 0; i < segments; i += 2) {
      const a1 = (i / segments) * Math.PI * 2;
      const a2 = ((i + 1) / segments) * Math.PI * 2;
      g.beginPath();
      g.arc(cx, cy, radius, a1, a2, false);
      g.strokePath();
    }
  }

  public getSnapshot(): LabSnapshot {
    const completedCount = Object.values(this.milestones).filter(Boolean).length;
    return {
      screen: this.screenMode,
      phase: this.phase,
      planet: { ...this.planet },
      propulsion: this.propulsion,
      calc: { ...this.calc },
      simSpeed: this.simSpeed,
      flightProgress: this.flightProgress,
      altitudeKm: this.altitudeKm,
      velocityKmS: this.velocityKmS,
      milestones: { ...this.milestones },
      score: completedCount * 250,
      lives: 3,
      player: {
        x: Math.round(this.craftX),
        y: Math.round(this.craftY),
        propulsion: this.propulsion,
        phase: this.phase,
      },
    };
  }

  private emitSnapshot(): void {
    labBus.emit('stateChanged', this.getSnapshot());
  }
}
