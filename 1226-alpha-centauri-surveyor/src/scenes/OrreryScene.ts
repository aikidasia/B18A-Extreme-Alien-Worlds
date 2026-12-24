import Phaser from 'phaser';
import {
  evaluateOrbitStability,
  ORBIT_TOOLS,
  PLANET_TYPES,
  STARS,
} from '../astronomyData';
import {
  FlybyRouteId,
  GlossaryKey,
  PlanetTypeId,
  PlottedPlanet,
  ProbeFlight,
  SolarFlareWave,
  StabilityZone,
  StarId,
  ToolId,
  ViewScale,
} from '../types';

export interface OrreryCallbacks {
  onTelemetryTick: () => void;
  onGlossaryTrigger: (key: GlossaryKey) => void;
  onPlanetDeployed: (planet: PlottedPlanet) => void;
  onProbeStarVisited: (probe: ProbeFlight, star: StarId) => void;
  onProbeCompleted: (probe: ProbeFlight) => void;
  onFlareTriggered: (source: StarId) => void;
  onFlareShielded: () => void;
  onFlareHitProbe: () => void;
  onPlaySfx: (name: 'click' | 'chime' | 'orbitLock' | 'launch' | 'flare' | 'warn' | 'mastery') => void;
}

const AU_TO_PX = 42; // 1 AU around host star in orrery local scale
const BINARY_A_SEMI_PX = 165;
const BINARY_B_SEMI_PX = 200;
const BINARY_ECC = 0.42; // Visual clarity while preserving distinct elliptical 80-yr binary dance
const PROXIMA_ORBIT_RX = 790;
const PROXIMA_ORBIT_RY = 620;

export class OrreryScene extends Phaser.Scene {
  private callbacks!: OrreryCallbacks;

  private bgTile!: Phaser.GameObjects.TileSprite;
  private orbitGfx!: Phaser.GameObjects.Graphics;
  private previewGfx!: Phaser.GameObjects.Graphics;
  private flareGfx!: Phaser.GameObjects.Graphics;

  private starSprites: Record<StarId, Phaser.GameObjects.Image> = {} as Record<
    StarId,
    Phaser.GameObjects.Image
  >;
  private starGlows: Record<StarId, Phaser.GameObjects.Arc> = {} as Record<
    StarId,
    Phaser.GameObjects.Arc
  >;
  private starLabels: Record<StarId, Phaser.GameObjects.Text> = {} as Record<
    StarId,
    Phaser.GameObjects.Text
  >;
  private baryLabel!: Phaser.GameObjects.Text;

  private starPos: Record<StarId, { x: number; y: number }> = {
    A: { x: -150, y: 0 },
    B: { x: 180, y: 0 },
    P: { x: 640, y: -380 },
  };

  private planetSprites = new Map<string, Phaser.GameObjects.Image>();
  private planetTrails = new Map<string, Array<{ x: number; y: number }>>();
  private probeSprites = new Map<string, Phaser.GameObjects.Image>();
  private probeTrails = new Map<string, Array<{ x: number; y: number }>>();

  public year = 0;
  public binaryPhaseRad = 0.6;
  public proximaPhaseRad = -0.58;
  public timeScale = 1;
  public viewScale: ViewScale = 'binary';
  public isPlaying = false;
  public paused = false;

  // Draft orbit state
  public draftHost: 'A' | 'B' = 'A';
  public draftPlanetType: PlanetTypeId = 'terrestrial';
  public draftRadiusAU = 1.25;
  public draftEccentricity = 0.08;
  public activeTab: 'orbit' | 'flyby' | 'mastery' = 'orbit';

  // Draft flyby state
  public draftRoute: FlybyRouteId = 'binary';
  public draftTool: ToolId = 'standard';

  // Live simulation collections
  public planets: PlottedPlanet[] = [];
  public probes: ProbeFlight[] = [];
  public flares: SolarFlareWave[] = [];
  public flareParticles: Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    maxLife: number;
    color: number;
    size: number;
  }> = [];

  private flareCooldown = 9.5;
  public flareWarningTimer = 0;
  private targetZoom = 0.95;
  private targetScrollX = 0;
  private targetScrollY = 0;
  private uiTickAccum = 0;
  private isDraggingPan = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragMoved = false;

  constructor() {
    super({ key: 'OrreryScene' });
  }

  public bindCallbacks(cb: OrreryCallbacks): void {
    this.callbacks = cb;
  }

  preload(): void {
    this.load.image('starfield_bg', 'assets/backgrounds/starfield_bg.png');
    this.load.image('star_cen_a', 'assets/sprites/star_cen_a.png');
    this.load.image('star_cen_b', 'assets/sprites/star_cen_b.png');
    this.load.image('star_proxima', 'assets/sprites/star_proxima.png');
    this.load.spritesheet('planets_sheet', 'assets/sprites/planets_sheet_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.image('probe_sprite', 'assets/sprites/probe.png');
  }

  create(): void {
    // Reset per-run state cleanly
    this.planetSprites.clear();
    this.planetTrails.clear();
    this.probeSprites.clear();
    this.probeTrails.clear();
    this.planets = [];
    this.probes = [];
    this.flares = [];
    this.flareParticles = [];
    this.year = 0;
    this.binaryPhaseRad = 0.55;
    this.proximaPhaseRad = -0.58;
    this.flareCooldown = 10;
    this.flareWarningTimer = 0;
    this.draftRadiusAU = 1.25;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.isDraggingPan = false;
    this.dragMoved = false;

    // Seamless tiling starfield backdrop fixed to viewport
    this.bgTile = this.add
      .tileSprite(0, 0, this.scale.width, this.scale.height, 'starfield_bg')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(-20);

    this.orbitGfx = this.add.graphics().setDepth(1);
    this.previewGfx = this.add.graphics().setDepth(4);
    this.flareGfx = this.add.graphics().setDepth(9);

    // Create star glows + sprites + crisp labels
    this.createStarVisual('A', 'star_cen_a', 0.21, 0xffd564, 'Alpha Cen A (Rigil Kentaurus)');
    this.createStarVisual('B', 'star_cen_b', 0.17, 0xff8d3b, 'Alpha Cen B (Toliman)');
    this.createStarVisual('P', 'star_proxima', 0.135, 0xff3b5c, 'Proxima Centauri (Red Dwarf)');

    this.baryLabel = this.add
      .text(0, 18, 'Barycenter', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '11px',
        color: '#ffe29c',
        stroke: '#0b0e1f',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0)
      .setDepth(5);

    this.cameras.main.centerOn(0, 0);
    this.updateCameraTargets();
    this.cameras.main.setZoom(this.targetZoom);

    // Input: click on canvas to set draft orbit radius around nearest inner star, or drag to pan
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.isDraggingPan = true;
      this.dragStartX = pointer.x;
      this.dragStartY = pointer.y;
      this.dragMoved = false;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isDraggingPan || !pointer.isDown) return;
      const dx = pointer.x - this.dragStartX;
      const dy = pointer.y - this.dragStartY;
      if (Math.hypot(dx, dy) > 8) {
        this.dragMoved = true;
      }
      if (this.dragMoved) {
        const z = this.cameras.main.zoom;
        this.targetScrollX -= (pointer.x - pointer.prevPosition.x) / z;
        this.targetScrollY -= (pointer.y - pointer.prevPosition.y) / z;
        this.targetScrollX = Phaser.Math.Clamp(this.targetScrollX, -760, 760);
        this.targetScrollY = Phaser.Math.Clamp(this.targetScrollY, -540, 540);
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (!this.dragMoved && this.isPlaying && this.activeTab === 'orbit') {
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        const dA = Phaser.Math.Distance.Between(worldPt.x, worldPt.y, this.starPos.A.x, this.starPos.A.y);
        const dB = Phaser.Math.Distance.Between(worldPt.x, worldPt.y, this.starPos.B.x, this.starPos.B.y);
        const chosen: 'A' | 'B' = dA <= dB ? 'A' : 'B';
        const distPx = Math.min(dA, dB);
        if (distPx >= 18 && distPx <= 190) {
          this.draftHost = chosen;
          this.draftRadiusAU = Number(Phaser.Math.Clamp(distPx / AU_TO_PX, 0.4, 3.8).toFixed(2));
          this.callbacks?.onPlaySfx('click');
          this.callbacks?.onTelemetryTick();
        }
      }
      this.isDraggingPan = false;
    });

    this.input.on('wheel', (_pointer: Phaser.Input.Pointer, _gos: unknown, _dx: number, dy: number) => {
      if (!this.isPlaying) return;
      this.targetZoom = Phaser.Math.Clamp(this.targetZoom * (dy > 0 ? 0.9 : 1.1), 0.36, 1.8);
    });

    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });

    this.handleResize();
    this.updateStarPositions();
    this.redrawOrrery();
  }

  private createStarVisual(
    id: StarId,
    textureKey: string,
    scale: number,
    glowColor: number,
    labelText: string,
  ): void {
    const glow = this.add
      .circle(0, 0, 512 * scale * 0.72, glowColor, 0.22)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(2);
    const sprite = this.add.image(0, 0, textureKey).setScale(scale).setDepth(3);
    const label = this.add
      .text(0, 512 * scale * 0.52 + 8, labelText, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#fff6e0',
        stroke: '#090c1c',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0)
      .setDepth(6);

    this.starGlows[id] = glow;
    this.starSprites[id] = sprite;
    this.starLabels[id] = label;
  }

  private handleResize(): void {
    if (!this.bgTile) return;
    const w = this.scale.width;
    const h = this.scale.height;
    this.bgTile.setSize(w, h);
    this.updateCameraTargets();
  }

  public setViewScale(scale: ViewScale): void {
    this.viewScale = scale;
    this.targetScrollX = 0;
    this.targetScrollY = 0;
    this.updateCameraTargets();
    if (scale === 'system') {
      this.callbacks?.onGlossaryTrigger('red_dwarf_flare');
    }
  }

  private updateCameraTargets(): void {
    const minDim = Math.min(this.scale.width, this.scale.height);
    if (this.viewScale === 'binary') {
      this.targetZoom = Phaser.Math.Clamp(minDim / 720, 0.52, 1.15);
    } else {
      this.targetZoom = Phaser.Math.Clamp(minDim / 1580, 0.34, 0.62);
    }
  }

  public getDraftStability(): StabilityZone {
    return evaluateOrbitStability(this.draftHost, this.draftRadiusAU, this.draftEccentricity);
  }

  public deployDraftPlanet(): PlottedPlanet | null {
    const stability = this.getDraftStability();
    if (stability === 'unstable') {
      this.callbacks?.onPlaySfx('warn');
      this.callbacks?.onGlossaryTrigger('stability_limit');
      this.spawnFloatingText(
        this.starPos[this.draftHost].x,
        this.starPos[this.draftHost].y - 54,
        'Unstable! Companion gravity perturbs this orbit!',
        '#ff6b86',
      );
      return null;
    }

    const planetId = `pl_${Date.now()}_${this.planets.length}`;
    const hostStar = STARS[this.draftHost];
    const typeInfo = PLANET_TYPES[this.draftPlanetType];
    const planet: PlottedPlanet = {
      id: planetId,
      name: `${hostStar.properName} ${String.fromCharCode(98 + this.planets.length)}`,
      host: this.draftHost,
      planetType: this.draftPlanetType,
      semiMajorAU: this.draftRadiusAU,
      eccentricity: this.draftEccentricity,
      angleRad: Math.random() * Math.PI * 2,
      stability,
      angularSpeed: 1.55 / Math.pow(this.draftRadiusAU, 1.5),
    };

    this.planets.push(planet);
    const sprite = this.add
      .image(0, 0, 'planets_sheet', typeInfo.frameIndex)
      .setScale(0.064)
      .setDepth(7);
    this.planetSprites.set(planet.id, sprite);
    this.planetTrails.set(planet.id, []);

    this.callbacks?.onPlaySfx('orbitLock');
    this.callbacks?.onGlossaryTrigger(stability === 'habitable' ? 'habitable_zone' : 's_type_orbit');
    this.callbacks?.onPlanetDeployed(planet);

    this.spawnFloatingText(
      this.starPos[this.draftHost].x,
      this.starPos[this.draftHost].y - 50,
      stability === 'habitable' ? `Habitable World Deployed! +XP` : `Safe S-Type Orbit Locked!`,
      stability === 'habitable' ? '#44e5a0' : '#ffca57',
    );
    return planet;
  }

  public launchProbe(): ProbeFlight {
    const toolSpec = ORBIT_TOOLS[this.draftTool];
    if (this.draftRoute === 'grand' && this.viewScale !== 'system') {
      this.setViewScale('system');
    }

    const probe: ProbeFlight = {
      id: `pr_${Date.now()}_${this.probes.length}`,
      route: this.draftRoute,
      tool: this.draftTool,
      progress: 0,
      speedC: toolSpec.speedC,
      deltaV: toolSpec.deltaV,
      x: this.starPos.A.x,
      y: this.starPos.A.y,
      vx: 1,
      vy: 0,
      shieldTimer: this.draftTool === 'solarsail' ? 12 : 0,
      disruptedTimer: 0,
      visitedStars: ['A'],
      completed: false,
      flaresSurvived: 0,
    };

    this.probes.push(probe);
    const sprite = this.add.image(probe.x, probe.y, 'probe_sprite').setScale(0.16).setDepth(8);
    this.probeSprites.set(probe.id, sprite);
    this.probeTrails.set(probe.id, [{ x: probe.x, y: probe.y }]);

    this.callbacks?.onPlaySfx('launch');
    this.callbacks?.onGlossaryTrigger('relativistic_flyby');
    if (this.draftTool === 'slingshot') {
      this.callbacks?.onGlossaryTrigger('gravity_assist');
    } else if (this.draftTool === 'solarsail') {
      this.callbacks?.onGlossaryTrigger('solar_sail');
    }
    this.spawnFloatingText(probe.x, probe.y - 36, `Probe Launched (${toolSpec.speedC}c)!`, '#5ce1ff');
    return probe;
  }

  public activatePulseShield(): boolean {
    if (this.probes.length === 0) return false;
    let activated = false;
    for (const p of this.probes) {
      if (!p.completed) {
        p.shieldTimer = Math.max(p.shieldTimer, 4.5);
        activated = true;
      }
    }
    if (activated) {
      this.callbacks?.onPlaySfx('chime');
      const p0 = this.probes.find((p) => !p.completed);
      if (p0) {
        this.spawnFloatingText(p0.x, p0.y - 30, 'Magnetic Pulse Shield Active!', '#5ce1ff');
      }
    }
    return activated;
  }

  public triggerSolarFlare(source: StarId = 'P'): void {
    const pos = this.starPos[source];
    const flare: SolarFlareWave = {
      id: `fl_${Date.now()}_${this.flares.length}`,
      source,
      x: pos.x,
      y: pos.y,
      radius: 26,
      maxRadius: source === 'P' ? 1180 : 460,
      speed: source === 'P' ? 240 : 185,
      alpha: 0.95,
      active: true,
      hitProbeIds: [],
    };
    this.flares.push(flare);
    this.flareWarningTimer = 0;

    // Crimson radial burst particles
    for (let i = 0; i < 36; i++) {
      const ang = (i / 36) * Math.PI * 2 + Math.random() * 0.14;
      const spd = 85 + Math.random() * 190;
      this.flareParticles.push({
        x: pos.x + Math.cos(ang) * 20,
        y: pos.y + Math.sin(ang) * 20,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0,
        maxLife: 1.1 + Math.random() * 0.9,
        color: i % 3 === 0 ? 0xff9a52 : 0xff2a55,
        size: 2.5 + Math.random() * 3.5,
      });
    }

    this.callbacks?.onPlaySfx('flare');
    this.callbacks?.onFlareTriggered(source);
    this.callbacks?.onGlossaryTrigger('red_dwarf_flare');
  }

  private spawnFloatingText(x: number, y: number, message: string, color: string): void {
    const txt = this.add
      .text(x, y, message, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color,
        stroke: '#090c1c',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(15);

    this.tweens.add({
      targets: txt,
      y: y - 42,
      alpha: 0,
      duration: 1850,
      ease: 'Cubic.Out',
      onComplete: () => txt.destroy(),
    });
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSim(dt);
  }

  public stepSim(dt: number): void {
    if (this.paused) return;

    const simDt = dt * this.timeScale;
    // Smooth camera easing
    const cam = this.cameras.main;
    cam.zoom = Phaser.Math.Linear(cam.zoom, this.targetZoom, Math.min(1, dt * 6));
    const desiredCenterX = this.targetScrollX;
    const desiredCenterY = this.targetScrollY;
    cam.scrollX = Phaser.Math.Linear(
      cam.scrollX,
      desiredCenterX - cam.width / 2,
      Math.min(1, dt * 6),
    );
    cam.scrollY = Phaser.Math.Linear(
      cam.scrollY,
      desiredCenterY - cam.height / 2,
      Math.min(1, dt * 6),
    );

    // Subtle parallax scroll of starfield
    if (this.bgTile) {
      this.bgTile.tilePositionX += dt * 4;
      this.bgTile.tilePositionY += dt * 1.5;
    }

    // Advance binary 80-year orbit (1 sim second = ~0.55 Earth years at 1x)
    const yearsDelta = simDt * 0.55;
    this.year += yearsDelta;
    this.binaryPhaseRad += (yearsDelta / 79.91) * Math.PI * 2;
    this.proximaPhaseRad += (yearsDelta / 5500) * Math.PI * 2; // Compressed visual angular motion

    this.updateStarPositions();
    this.updatePlanets(simDt);
    this.updateProbes(simDt);
    this.updateFlares(simDt);
    this.redrawOrrery();

    this.uiTickAccum += dt;
    if (this.uiTickAccum >= 0.14) {
      this.uiTickAccum = 0;
      this.callbacks?.onTelemetryTick();
    }
  }

  private updateStarPositions(): void {
    const cosT = Math.cos(this.binaryPhaseRad);
    const sinT = Math.sin(this.binaryPhaseRad);

    // Alpha Cen A and B orbit shared barycenter (0, 0) on opposite sides
    const rA = (BINARY_A_SEMI_PX * (1 - BINARY_ECC * BINARY_ECC)) / (1 + BINARY_ECC * cosT);
    const rB = (BINARY_B_SEMI_PX * (1 - BINARY_ECC * BINARY_ECC)) / (1 + BINARY_ECC * cosT);

    this.starPos.A.x = -rA * cosT;
    this.starPos.A.y = -rA * sinT * 0.86;
    this.starPos.B.x = rB * cosT;
    this.starPos.B.y = rB * sinT * 0.86;

    // Distant Proxima Centauri
    this.starPos.P.x = Math.cos(this.proximaPhaseRad) * PROXIMA_ORBIT_RX;
    this.starPos.P.y = Math.sin(this.proximaPhaseRad) * PROXIMA_ORBIT_RY;

    const pulse = 1 + Math.sin(this.year * 6) * 0.04;
    (['A', 'B', 'P'] as StarId[]).forEach((id) => {
      const p = this.starPos[id];
      const sprite = this.starSprites[id];
      const glow = this.starGlows[id];
      const label = this.starLabels[id];
      if (!sprite) return;
      sprite.setPosition(p.x, p.y);
      sprite.rotation += 0.0025;
      glow.setPosition(p.x, p.y);
      glow.setScale(pulse);
      label.setPosition(p.x, p.y + sprite.displayHeight * 0.5 + 7);
    });
  }

  private updatePlanets(simDt: number): void {
    for (const pl of this.planets) {
      pl.angleRad += pl.angularSpeed * simDt;
      const host = this.starPos[pl.host];
      const aPx = pl.semiMajorAU * AU_TO_PX;
      const bPx = aPx * Math.sqrt(1 - pl.eccentricity * pl.eccentricity);
      const focusShift = aPx * pl.eccentricity;
      const px = host.x + Math.cos(pl.angleRad) * aPx - focusShift;
      const py = host.y + Math.sin(pl.angleRad) * bPx;

      const sp = this.planetSprites.get(pl.id);
      if (sp) {
        sp.setPosition(px, py);
        sp.rotation += simDt * 0.7;
      }

      const trail = this.planetTrails.get(pl.id);
      if (trail) {
        trail.push({ x: px, y: py });
        if (trail.length > 28) trail.shift();
      }
    }
  }

  private sampleProbeRoute(route: FlybyRouteId, t: number): { x: number; y: number } {
    const pA = this.starPos.A;
    const pB = this.starPos.B;
    const pP = this.starPos.P;

    if (route === 'binary') {
      // Smooth curved arc from Cen A around Cen B and back toward barycenter observatory
      const ctrlX = (pA.x + pB.x) * 0.5;
      const ctrlY = (pA.y + pB.y) * 0.5 - 150;
      const u = 1 - t;
      return {
        x: u * u * pA.x + 2 * u * t * ctrlX + t * t * pB.x,
        y: u * u * pA.y + 2 * u * t * ctrlY + t * t * pB.y,
      };
    }

    // Grand tour: A -> B -> Proxima
    if (t <= 0.45) {
      const lt = t / 0.45;
      const ctrlX = (pA.x + pB.x) * 0.5;
      const ctrlY = (pA.y + pB.y) * 0.5 - 135;
      const u = 1 - lt;
      return {
        x: u * u * pA.x + 2 * u * lt * ctrlX + lt * lt * pB.x,
        y: u * u * pA.y + 2 * u * lt * ctrlY + lt * lt * pB.y,
      };
    } else {
      const lt = (t - 0.45) / 0.55;
      const ctrlX = (pB.x + pP.x) * 0.5 + 140;
      const ctrlY = (pB.y + pP.y) * 0.5 - 160;
      const u = 1 - lt;
      return {
        x: u * u * pB.x + 2 * u * lt * ctrlX + lt * lt * pP.x,
        y: u * u * pB.y + 2 * u * lt * ctrlY + lt * lt * pP.y,
      };
    }
  }

  private updateProbes(simDt: number): void {
    for (const pr of this.probes) {
      if (pr.completed) continue;
      if (pr.shieldTimer > 0) pr.shieldTimer = Math.max(0, pr.shieldTimer - simDt);
      if (pr.disruptedTimer > 0) pr.disruptedTimer = Math.max(0, pr.disruptedTimer - simDt);

      const slowFactor = pr.disruptedTimer > 0 ? 0.38 : 1;
      const baseRate = pr.route === 'binary' ? 0.17 : 0.115;
      const speedMult = pr.speedC / 0.12;
      pr.progress = Math.min(1, pr.progress + simDt * baseRate * speedMult * slowFactor);

      const prevX = pr.x;
      const prevY = pr.y;
      const pt = this.sampleProbeRoute(pr.route, pr.progress);
      pr.x = pt.x;
      pr.y = pt.y;
      pr.vx = pr.x - prevX;
      pr.vy = pr.y - prevY;

      const sp = this.probeSprites.get(pr.id);
      if (sp) {
        sp.setPosition(pr.x, pr.y);
        if (Math.hypot(pr.vx, pr.vy) > 0.05) {
          sp.rotation = Math.atan2(pr.vy, pr.vx);
        }
        if (pr.disruptedTimer > 0) {
          sp.setTint(0xff4d6d);
        } else if (pr.shieldTimer > 0) {
          sp.setTint(0x7beeff);
        } else {
          sp.clearTint();
        }
      }

      const trail = this.probeTrails.get(pr.id);
      if (trail) {
        trail.push({ x: pr.x, y: pr.y });
        if (trail.length > 42) trail.shift();
      }

      // Check star flyby milestones
      const checkVisit = (starId: StarId, thresh: number) => {
        if (pr.visitedStars.includes(starId)) return;
        const d = Phaser.Math.Distance.Between(pr.x, pr.y, this.starPos[starId].x, this.starPos[starId].y);
        if (d < thresh) {
          pr.visitedStars.push(starId);
          this.callbacks?.onPlaySfx('chime');
          this.callbacks?.onProbeStarVisited(pr, starId);
          this.spawnFloatingText(pr.x, pr.y - 30, `${STARS[starId].properName} Surveyed!`, '#44e5a0');
        }
      };
      checkVisit('B', 75);
      if (pr.route === 'grand') checkVisit('P', 90);

      if (pr.progress >= 1) {
        pr.completed = true;
        this.callbacks?.onPlaySfx('mastery');
        this.callbacks?.onProbeCompleted(pr);
        this.spawnFloatingText(pr.x, pr.y - 34, 'Flyby Telemetry Complete!', '#ffca57');
        const oldSprite = this.probeSprites.get(pr.id);
        if (oldSprite) {
          this.tweens.add({
            targets: oldSprite,
            alpha: 0,
            duration: 700,
            onComplete: () => {
              oldSprite.destroy();
              this.probeSprites.delete(pr.id);
              this.probeTrails.delete(pr.id);
            },
          });
        }
      }
    }
  }

  private updateFlares(simDt: number): void {
    // Periodic Proxima solar flares during gameplay
    if (this.isPlaying) {
      this.flareCooldown -= simDt;
      if (this.flareCooldown <= 3.0 && this.flareCooldown > 0) {
        this.flareWarningTimer = this.flareCooldown;
      }
      if (this.flareCooldown <= 0) {
        this.triggerSolarFlare('P');
        this.flareCooldown = 13 + Math.random() * 7;
      }
    }

    for (const f of this.flares) {
      if (!f.active) continue;
      f.radius += f.speed * simDt;
      f.alpha = Math.max(0, 1 - f.radius / f.maxRadius);
      if (f.radius >= f.maxRadius) {
        f.active = false;
        continue;
      }

      // Check shockwave collision with active probes
      for (const pr of this.probes) {
        if (pr.completed || f.hitProbeIds.includes(pr.id)) continue;
        const dist = Phaser.Math.Distance.Between(pr.x, pr.y, f.x, f.y);
        if (Math.abs(dist - f.radius) < 26) {
          f.hitProbeIds.push(pr.id);
          const resist = ORBIT_TOOLS[pr.tool].flareResist;
          if (pr.shieldTimer > 0 || resist >= 0.8) {
            pr.flaresSurvived += 1;
            this.callbacks?.onPlaySfx('chime');
            this.callbacks?.onFlareShielded();
            this.spawnFloatingText(pr.x, pr.y - 32, 'Flare Deflected! +Bonus XP', '#5ce1ff');
          } else {
            pr.disruptedTimer = 3.2 * (1 - resist);
            this.callbacks?.onPlaySfx('warn');
            this.callbacks?.onFlareHitProbe();
            this.spawnFloatingText(pr.x, pr.y - 32, 'Crimson Flare Disruption!', '#ff4769');
          }
        }
      }
    }
    this.flares = this.flares.filter((f) => f.active);

    // Update crimson particles
    for (const pt of this.flareParticles) {
      pt.life += simDt;
      pt.x += pt.vx * simDt;
      pt.y += pt.vy * simDt;
      pt.vx *= 0.985;
      pt.vy *= 0.985;
    }
    this.flareParticles = this.flareParticles.filter((pt) => pt.life < pt.maxLife);
  }

  private redrawOrrery(): void {
    const g = this.orbitGfx;
    g.clear();

    // 1. Proxima wide crimson outer orbit loop
    g.lineStyle(2, 0xff3b5c, 0.28);
    g.strokeEllipse(0, 0, PROXIMA_ORBIT_RX * 2, PROXIMA_ORBIT_RY * 2);

    // 2. Binary orbital paths of Cen A (gold) & Cen B (orange)
    g.lineStyle(1.6, 0xffd564, 0.34);
    this.drawKeplerEllipse(g, -BINARY_A_SEMI_PX, BINARY_ECC);
    g.lineStyle(1.6, 0xff8d3b, 0.34);
    this.drawKeplerEllipse(g, BINARY_B_SEMI_PX, BINARY_ECC);

    // 3. Shared Barycenter crosshair
    g.lineStyle(1.5, 0xffe29c, 0.85);
    g.lineBetween(-9, 0, 9, 0);
    g.lineBetween(0, -9, 0, 9);
    g.strokeCircle(0, 0, 5);

    // 4. Plotted planets' stable orbit ellipses & trails
    for (const pl of this.planets) {
      const host = this.starPos[pl.host];
      const aPx = pl.semiMajorAU * AU_TO_PX;
      const bPx = aPx * Math.sqrt(1 - pl.eccentricity * pl.eccentricity);
      const focusShift = aPx * pl.eccentricity;
      const col = pl.stability === 'habitable' ? 0x44e5a0 : 0xffca57;
      g.lineStyle(1.5, col, 0.55);
      g.strokeEllipse(host.x - focusShift, host.y, aPx * 2, bPx * 2);

      const trail = this.planetTrails.get(pl.id);
      if (trail && trail.length > 2) {
        g.lineStyle(2.2, col, 0.45);
        g.beginPath();
        g.moveTo(trail[0].x, trail[0].y);
        for (let i = 1; i < trail.length; i++) {
          g.lineTo(trail[i].x, trail[i].y);
        }
        g.strokePath();
      }
    }

    // 5. Preview layer (either S-Type Orbit zones + draft ellipse OR Flyby trajectory arc)
    const pg = this.previewGfx;
    pg.clear();

    if (this.isPlaying && this.activeTab === 'orbit') {
      const host = this.starPos[this.draftHost];
      const spec = STARS[this.draftHost];

      // Habitable Zone luminous ring
      const habInner = spec.habitableInnerAU * AU_TO_PX;
      const habOuter = spec.habitableOuterAU * AU_TO_PX;
      const habMid = (habInner + habOuter) * 0.5;
      pg.lineStyle(habOuter - habInner, 0x44e5a0, 0.14);
      pg.strokeCircle(host.x, host.y, habMid);

      // Stability limit warning ring
      pg.lineStyle(1.5, 0xff4769, 0.45);
      pg.strokeCircle(host.x, host.y, spec.stabilityLimitAU * AU_TO_PX);

      // Draft orbit ellipse
      const stab = this.getDraftStability();
      const draftCol = stab === 'habitable' ? 0x44e5a0 : stab === 'safe' ? 0xffca57 : 0xff3b5c;
      const aPx = this.draftRadiusAU * AU_TO_PX;
      const bPx = aPx * Math.sqrt(1 - this.draftEccentricity * this.draftEccentricity);
      const focusShift = aPx * this.draftEccentricity;
      pg.lineStyle(2.6, draftCol, 0.92);
      pg.strokeEllipse(host.x - focusShift, host.y, aPx * 2, bPx * 2);
    }

    if (this.isPlaying && this.activeTab === 'flyby') {
      // Draw planned relativistic flyby curve
      pg.lineStyle(2.4, 0x5ce1ff, 0.65);
      pg.beginPath();
      const steps = 40;
      for (let i = 0; i <= steps; i++) {
        const pt = this.sampleProbeRoute(this.draftRoute, i / steps);
        if (i === 0) pg.moveTo(pt.x, pt.y);
        else pg.lineTo(pt.x, pt.y);
      }
      pg.strokePath();
    }

    // Active probe trails & shield rings
    for (const pr of this.probes) {
      const trail = this.probeTrails.get(pr.id);
      if (trail && trail.length > 1) {
        pg.lineStyle(2.5, 0x5ce1ff, 0.72);
        pg.beginPath();
        pg.moveTo(trail[0].x, trail[0].y);
        for (let i = 1; i < trail.length; i++) {
          pg.lineTo(trail[i].x, trail[i].y);
        }
        pg.strokePath();
      }
      if (!pr.completed && pr.shieldTimer > 0) {
        pg.lineStyle(2.2, 0x5ce1ff, 0.85);
        pg.strokeCircle(pr.x, pr.y, 26);
      }
    }

    // 6. Crimson Flare Shockwaves & Particles
    const fg = this.flareGfx;
    fg.clear();

    // Telegraph ring around Proxima before eruption
    if (this.flareWarningTimer > 0) {
      const pPos = this.starPos.P;
      const pulseR = 45 + Math.sin(this.year * 24) * 10;
      fg.lineStyle(3, 0xff3b5c, 0.85);
      fg.strokeCircle(pPos.x, pPos.y, pulseR);
    }

    for (const f of this.flares) {
      // Outer bright crimson energy ripple
      fg.lineStyle(5, 0xff2a55, f.alpha * 0.88);
      fg.strokeCircle(f.x, f.y, f.radius);
      // Secondary trailing orange-crimson harmonic ripple
      if (f.radius > 22) {
        fg.lineStyle(2.5, 0xff8c42, f.alpha * 0.55);
        fg.strokeCircle(f.x, f.y, f.radius - 18);
      }
    }

    for (const pt of this.flareParticles) {
      const a = Math.max(0, 1 - pt.life / pt.maxLife);
      fg.fillStyle(pt.color, a);
      fg.fillCircle(pt.x, pt.y, pt.size);
    }
  }

  private drawKeplerEllipse(g: Phaser.GameObjects.Graphics, signedSemiPx: number, ecc: number): void {
    const steps = 64;
    g.beginPath();
    for (let i = 0; i <= steps; i++) {
      const ang = (i / steps) * Math.PI * 2;
      const r = (Math.abs(signedSemiPx) * (1 - ecc * ecc)) / (1 + ecc * Math.cos(ang));
      const sign = signedSemiPx < 0 ? -1 : 1;
      const x = sign * r * Math.cos(ang);
      const y = sign * r * Math.sin(ang) * 0.86;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
    g.strokePath();
  }
}
