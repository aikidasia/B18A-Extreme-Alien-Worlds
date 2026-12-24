import Phaser from 'phaser';
import {
  CONCEPT_POPUPS,
  FILTER_INFO,
  PROTOSTAR_HOTSPOTS,
} from '../data/astronomyData';
import { gameEvents } from '../events';
import { HotspotConfig, ProbeReading, WavelengthFilter } from '../types';

interface TwinkleStar {
  sprite: Phaser.GameObjects.Image;
  nx: number;
  ny: number;
  baseAlpha: number;
  speed: number;
  phase: number;
  irBoost: number;
}

interface EvapWisp {
  sprite: Phaser.GameObjects.Image;
  baseNx: number;
  baseNy: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  scale: number;
}

interface HotspotVisual {
  config: HotspotConfig;
  container: Phaser.GameObjects.Container;
  outerRing: Phaser.GameObjects.Arc;
  innerCore: Phaser.GameObjects.Image;
  jetGroup: Phaser.GameObjects.Container;
  jetBeamA: Phaser.GameObjects.Image;
  jetBeamB: Phaser.GameObjects.Image;
  pulsePhase: number;
  unveiledNotified: boolean;
}

const WORLD_W = 1920;
const WORLD_H = 1080;

export class NebulaScene extends Phaser.Scene {
  private layerHubble!: Phaser.GameObjects.Image;
  private layerNircam!: Phaser.GameObjects.Image;
  private layerMiri!: Phaser.GameObjects.Image;
  private erosionVeil!: Phaser.GameObjects.Graphics;
  private uvBeams: Phaser.GameObjects.Image[] = [];
  private stars: TwinkleStar[] = [];
  private wisps: EvapWisp[] = [];
  private hotspots: Map<string, HotspotVisual> = new Map();
  private probeContainer!: Phaser.GameObjects.Container;

  // Simulation state
  public activeFilter: WavelengthFilter = 'hubble';
  private filterWeights: Record<WavelengthFilter, number> = {
    hubble: 1,
    nircam: 0,
    miri: 0,
  };
  public yearsElapsed = 0;
  public timeLapsePlaying = false;
  public discoveredIds: Set<string> = new Set();
  public score = 0;
  public isPlaying = false;
  public isPaused = false;
  private simTime = 0;

  // Educational progression state
  private shownConcepts: Set<string> = new Set();
  public tutorialStep = 0;
  public tutorialCompleted = false;

  // Camera pan state for narrow/portrait viewports
  private panOffsetX = 0;
  private panOffsetY = 0;
  private maxPanX = 0;
  private maxPanY = 0;
  private isDragging = false;
  private dragMoved = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragStartPanX = 0;
  private dragStartPanY = 0;
  private coverScale = 1;
  private worldOriginX = 0;
  private worldOriginY = 0;

  private boundResize?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'NebulaScene' });
  }

  public preload(): void {
    this.load.image('pillars_hubble', 'assets/backgrounds/pillars_hubble.png');
    this.load.image('pillars_nircam', 'assets/backgrounds/pillars_nircam.png');
    this.load.image('pillars_miri', 'assets/backgrounds/pillars_miri.png');
  }

  public create(): void {
    // Reset per-run state safely for scene restarts
    this.activeFilter = 'hubble';
    this.filterWeights = { hubble: 1, nircam: 0, miri: 0 };
    this.yearsElapsed = 0;
    this.timeLapsePlaying = false;
    this.discoveredIds = new Set();
    this.score = 0;
    this.isPlaying = false;
    this.isPaused = false;
    this.simTime = 0;
    this.shownConcepts = new Set();
    this.tutorialStep = 0;
    this.tutorialCompleted = false;
    this.panOffsetX = 0;
    this.panOffsetY = 0;
    this.uvBeams = [];
    this.stars = [];
    this.wisps = [];
    this.hotspots = new Map();

    this.createProceduralTextures();
    this.buildNebulaLayers();
    this.buildUVBeams();
    this.buildStarfield();
    this.buildPhotoevaporationWisps();
    this.buildHotspots();

    this.probeContainer = this.add.container(0, 0).setDepth(30);

    this.setupInput();
    this.setupEventListeners();

    this.updateLayout(this.scale.width, this.scale.height);
    this.boundResize = (gameSize: Phaser.Structs.Size) => {
      this.updateLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.boundResize);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.boundResize) {
        this.scale.off('resize', this.boundResize);
      }
      this.removeEventListeners();
    });

    gameEvents.emit('scene:ready');
  }

  private createProceduralTextures(): void {
    if (!this.textures.exists('soft_glow')) {
      const c = this.textures.createCanvas('soft_glow', 128, 128);
      if (c) {
        const ctx = c.getContext();
        const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
        g.addColorStop(0, 'rgba(255,255,255,1)');
        g.addColorStop(0.25, 'rgba(255,244,210,0.65)');
        g.addColorStop(0.6, 'rgba(255,180,90,0.18)');
        g.addColorStop(1, 'rgba(255,180,90,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 128, 128);
        c.refresh();
      }
    }

    if (!this.textures.exists('jet_beam')) {
      const c = this.textures.createCanvas('jet_beam', 256, 32);
      if (c) {
        const ctx = c.getContext();
        const g = ctx.createLinearGradient(0, 16, 256, 16);
        g.addColorStop(0, 'rgba(255,255,245,0.95)');
        g.addColorStop(0.22, 'rgba(255,195,110,0.85)');
        g.addColorStop(0.6, 'rgba(244,114,144,0.45)');
        g.addColorStop(1, 'rgba(244,114,144,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, 13);
        ctx.lineTo(256, 4);
        ctx.lineTo(256, 28);
        ctx.lineTo(0, 19);
        ctx.closePath();
        ctx.fill();
        c.refresh();
      }
    }

    if (!this.textures.exists('uv_shaft')) {
      const c = this.textures.createCanvas('uv_shaft', 160, 512);
      if (c) {
        const ctx = c.getContext();
        const g = ctx.createLinearGradient(80, 0, 80, 512);
        g.addColorStop(0, 'rgba(147,215,255,0.52)');
        g.addColorStop(0.45, 'rgba(56,189,248,0.18)');
        g.addColorStop(1, 'rgba(56,189,248,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(42, 0);
        ctx.lineTo(118, 0);
        ctx.lineTo(160, 512);
        ctx.lineTo(0, 512);
        ctx.closePath();
        ctx.fill();
        c.refresh();
      }
    }
  }

  private buildNebulaLayers(): void {
    this.layerHubble = this.add.image(0, 0, 'pillars_hubble').setOrigin(0, 0).setDepth(1);
    this.layerNircam = this.add.image(0, 0, 'pillars_nircam').setOrigin(0, 0).setDepth(2).setAlpha(0);
    this.layerMiri = this.add.image(0, 0, 'pillars_miri').setOrigin(0, 0).setDepth(3).setAlpha(0);
    this.erosionVeil = this.add.graphics().setDepth(4);
  }

  private buildUVBeams(): void {
    const beamConfigs = [
      { nx: 0.44, angle: 16, width: 1.5 },
      { nx: 0.56, angle: 12, width: 1.9 },
      { nx: 0.69, angle: 8, width: 1.6 },
      { nx: 0.34, angle: 21, width: 1.2 },
    ];
    for (const cfg of beamConfigs) {
      const beam = this.add
        .image(0, 0, 'uv_shaft')
        .setOrigin(0.5, 0)
        .setDepth(5)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setAngle(cfg.angle)
        .setAlpha(0.14);
      beam.setData('cfg', cfg);
      this.uvBeams.push(beam);
    }
  }

  private buildStarfield(): void {
    const count = 48;
    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random scatter so layout is consistent & artistic
      const seed = (i + 1) * 9301 + 49297;
      const nx = ((seed % 1000) / 1000) * 0.96 + 0.02;
      const ny = (((seed * 7) % 1000) / 1000) * 0.92 + 0.04;
      const sprite = this.add
        .image(0, 0, 'soft_glow')
        .setDepth(6)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setScale(0.08 + (i % 5) * 0.035);
      const tint = i % 3 === 0 ? 0xfef3c7 : i % 3 === 1 ? 0xbae6fd : 0xfda4af;
      sprite.setTint(tint);
      this.stars.push({
        sprite,
        nx,
        ny,
        baseAlpha: 0.25 + (i % 4) * 0.14,
        speed: 1.1 + (i % 6) * 0.38,
        phase: i * 1.13,
        irBoost: i % 2 === 0 ? 1.45 : 0.9,
      });
    }
  }

  private buildPhotoevaporationWisps(): void {
    // Wisps originate along the UV-lit upper rims of the three pillars
    const rimPoints = [
      { nx: 0.66, ny: 0.14 },
      { nx: 0.61, ny: 0.19 },
      { nx: 0.52, ny: 0.31 },
      { nx: 0.44, ny: 0.39 },
      { nx: 0.72, ny: 0.41 },
      { nx: 0.66, ny: 0.48 },
      { nx: 0.71, ny: 0.64 },
      { nx: 0.30, ny: 0.69 },
    ];
    for (let i = 0; i < 24; i++) {
      const origin = rimPoints[i % rimPoints.length];
      const sprite = this.add
        .image(0, 0, 'soft_glow')
        .setDepth(7)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(i % 2 === 0 ? 0x7dd3fc : 0xfde68a)
        .setAlpha(0);
      this.wisps.push({
        sprite,
        baseNx: origin.nx + ((i % 3) - 1) * 0.015,
        baseNy: origin.ny + ((i % 5) - 2) * 0.008,
        vx: -0.004 - (i % 4) * 0.002,
        vy: -0.014 - (i % 5) * 0.004,
        life: (i / 24) * 4.5,
        maxLife: 4.5,
        scale: 0.22 + (i % 4) * 0.09,
      });
    }
  }

  private buildHotspots(): void {
    for (let idx = 0; idx < PROTOSTAR_HOTSPOTS.length; idx++) {
      const cfg = PROTOSTAR_HOTSPOTS[idx];
      const container = this.add.container(0, 0).setDepth(14);

      const jetGroup = this.add.container(0, 0).setAlpha(0);
      const jetBeamA = this.add
        .image(0, 0, 'jet_beam')
        .setOrigin(0, 0.5)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(cfg.jetColorHex)
        .setAngle(cfg.jetAngleDeg)
        .setScale(0.55, 0.6);
      const jetBeamB = this.add
        .image(0, 0, 'jet_beam')
        .setOrigin(0, 0.5)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(cfg.jetColorHex)
        .setAngle(cfg.jetAngleDeg + 180)
        .setScale(0.55, 0.6);
      jetGroup.add([jetBeamA, jetBeamB]);

      const outerRing = this.add.circle(0, 0, 22, cfg.jetColorHex, 0.08);
      outerRing.setStrokeStyle(2, cfg.jetColorHex, 0.85);

      const innerCore = this.add
        .image(0, 0, 'soft_glow')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(cfg.jetColorHex)
        .setScale(0.32);

      container.add([jetGroup, outerRing, innerCore]);

      this.hotspots.set(cfg.id, {
        config: cfg,
        container,
        outerRing,
        innerCore,
        jetGroup,
        jetBeamA,
        jetBeamB,
        pulsePhase: idx * 0.9,
        unveiledNotified: cfg.minYearsToReveal === 0,
      });
    }
  }

  private setupInput(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!this.isPlaying || this.isPaused) return;
      this.isDragging = true;
      this.dragMoved = false;
      this.dragStartX = pointer.x;
      this.dragStartY = pointer.y;
      this.dragStartPanX = this.panOffsetX;
      this.dragStartPanY = this.panOffsetY;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isDragging || !this.isPlaying || this.isPaused) return;
      const dx = pointer.x - this.dragStartX;
      const dy = pointer.y - this.dragStartY;
      if (Math.hypot(dx, dy) > 8) {
        this.dragMoved = true;
      }
      if (this.dragMoved && (this.maxPanX > 2 || this.maxPanY > 2)) {
        this.panOffsetX = Phaser.Math.Clamp(
          this.dragStartPanX + dx,
          -this.maxPanX,
          this.maxPanX
        );
        this.panOffsetY = Phaser.Math.Clamp(
          this.dragStartPanY + dy,
          -this.maxPanY,
          this.maxPanY
        );
        this.positionWorldObjects();
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      if (!this.isPlaying || this.isPaused) return;
      if (!this.dragMoved) {
        this.handleCanvasProbe(pointer.x, pointer.y);
      }
    });

    // Keyboard shortcuts 1/2/3 for wavelength filters, Space for Time-Lapse
    this.input.keyboard?.on('keydown-ONE', () => {
      if (this.isPlaying) this.setFilter('hubble');
    });
    this.input.keyboard?.on('keydown-TWO', () => {
      if (this.isPlaying) this.setFilter('nircam');
    });
    this.input.keyboard?.on('keydown-THREE', () => {
      if (this.isPlaying) this.setFilter('miri');
    });
    this.input.keyboard?.on('keydown-SPACE', () => {
      if (this.isPlaying) this.setTimeLapsePlaying(!this.timeLapsePlaying);
    });
  }

  private onFilterRequest = (filter: WavelengthFilter): void => {
    this.setFilter(filter);
  };

  private onTimeLapseSet = (years: number): void => {
    this.setYearsElapsed(years);
  };

  private onTimeLapseToggle = (playing: boolean): void => {
    this.setTimeLapsePlaying(playing);
  };

  private onGameStart = (): void => {
    this.isPlaying = true;
    gameEvents.emit('tutorial:update', this.tutorialStep, this.tutorialCompleted);
    gameEvents.emit('filter:changed', this.activeFilter);
    gameEvents.emit('timelapse:updated', this.yearsElapsed, this.timeLapsePlaying);
  };

  private onGameRestart = (): void => {
    this.scene.restart();
  };

  private setupEventListeners(): void {
    gameEvents.on('filter:request', this.onFilterRequest);
    gameEvents.on('timelapse:set', this.onTimeLapseSet);
    gameEvents.on('timelapse:toggle', this.onTimeLapseToggle);
    gameEvents.on('game:start', this.onGameStart);
    gameEvents.on('game:restart', this.onGameRestart);
  }

  private removeEventListeners(): void {
    gameEvents.off('filter:request', this.onFilterRequest);
    gameEvents.off('timelapse:set', this.onTimeLapseSet);
    gameEvents.off('timelapse:toggle', this.onTimeLapseToggle);
    gameEvents.off('game:start', this.onGameStart);
    gameEvents.off('game:restart', this.onGameRestart);
  }

  public updateLayout(width: number, height: number): void {
    const scaleX = width / WORLD_W;
    const scaleY = height / WORLD_H;
    this.coverScale = Math.max(scaleX, scaleY);

    const renderedW = WORLD_W * this.coverScale;
    const renderedH = WORLD_H * this.coverScale;
    this.maxPanX = Math.max(0, (renderedW - width) * 0.5);
    this.maxPanY = Math.max(0, (renderedH - height) * 0.5);

    // On portrait phones, gently bias framing toward the 3 pillars center (nx ~ 0.54)
    if (width < height && this.panOffsetX === 0) {
      const targetBias = -0.04 * renderedW;
      this.panOffsetX = Phaser.Math.Clamp(targetBias, -this.maxPanX, this.maxPanX);
    } else {
      this.panOffsetX = Phaser.Math.Clamp(this.panOffsetX, -this.maxPanX, this.maxPanX);
      this.panOffsetY = Phaser.Math.Clamp(this.panOffsetY, -this.maxPanY, this.maxPanY);
    }

    this.positionWorldObjects();
  }

  private positionWorldObjects(): void {
    const width = this.scale.width;
    const height = this.scale.height;
    const renderedW = WORLD_W * this.coverScale;
    const renderedH = WORLD_H * this.coverScale;

    // Slight vertical recession as pillars erode over 100,000 years
    const erosionFrac = this.yearsElapsed / 100000;
    const erosionShiftY = erosionFrac * 18 * this.coverScale;

    this.worldOriginX = (width - renderedW) * 0.5 + this.panOffsetX;
    this.worldOriginY = (height - renderedH) * 0.5 + this.panOffsetY + erosionShiftY;

    for (const layer of [this.layerHubble, this.layerNircam, this.layerMiri]) {
      layer.setPosition(this.worldOriginX, this.worldOriginY);
      layer.setScale(this.coverScale);
    }

    for (const beam of this.uvBeams) {
      const cfg = beam.getData('cfg') as { nx: number; angle: number; width: number };
      beam.setPosition(this.worldOriginX + cfg.nx * renderedW, Math.min(0, this.worldOriginY - 20));
      beam.setScale(cfg.width * this.coverScale, (height / 440) * 1.15);
    }

    for (const s of this.stars) {
      s.sprite.setPosition(
        this.worldOriginX + s.nx * renderedW,
        this.worldOriginY + s.ny * renderedH
      );
    }

    for (const hs of this.hotspots.values()) {
      const pos = this.normToScreen(hs.config.nx, hs.config.ny);
      hs.container.setPosition(pos.x, pos.y);
    }
  }

  private normToScreen(nx: number, ny: number): { x: number; y: number } {
    return {
      x: this.worldOriginX + nx * WORLD_W * this.coverScale,
      y: this.worldOriginY + ny * WORLD_H * this.coverScale,
    };
  }

  private screenToNorm(x: number, y: number): { nx: number; ny: number } {
    return {
      nx: (x - this.worldOriginX) / (WORLD_W * this.coverScale),
      ny: (y - this.worldOriginY) / (WORLD_H * this.coverScale),
    };
  }

  public setFilter(filter: WavelengthFilter): void {
    if (this.activeFilter === filter) return;
    this.activeFilter = filter;
    gameEvents.emit('sfx:play', 'filter_switch');
    gameEvents.emit('filter:changed', filter);

    // Tutorial Step 0 -> 1 when switching to Near-IR or Mid-IR
    if (this.tutorialStep === 0 && (filter === 'nircam' || filter === 'miri')) {
      this.tutorialStep = 1;
      gameEvents.emit('tutorial:update', this.tutorialStep, this.tutorialCompleted);
    }

    if (filter === 'nircam') {
      this.triggerConceptOnce('infrared_light');
    } else if (filter === 'miri') {
      this.triggerConceptOnce('miri_dust');
    }
  }

  public setYearsElapsed(years: number): void {
    const clamped = Phaser.Math.Clamp(Math.round(years), 0, 100000);
    if (clamped === this.yearsElapsed) return;
    const prev = this.yearsElapsed;
    this.yearsElapsed = clamped;
    this.positionWorldObjects();
    gameEvents.emit('timelapse:updated', this.yearsElapsed, this.timeLapsePlaying);

    if (clamped >= 15000 && prev < 15000) {
      this.triggerConceptOnce('photoevaporation');
    }

    if (this.tutorialStep === 2 && clamped >= 30000) {
      this.tutorialCompleted = true;
      gameEvents.emit('tutorial:update', this.tutorialStep, true);
    }

    // Check if any time-lapse-locked hotspot was just exposed
    for (const hs of this.hotspots.values()) {
      if (
        !hs.unveiledNotified &&
        hs.config.minYearsToReveal > 0 &&
        this.yearsElapsed >= hs.config.minYearsToReveal
      ) {
        hs.unveiledNotified = true;
        gameEvents.emit('sfx:play', 'knot_reveal');
        gameEvents.emit('knot:unveiled', hs.config.name);
        this.spawnUnveilBurst(hs.config.nx, hs.config.ny, hs.config.jetColorHex);
      }
    }
  }

  public setTimeLapsePlaying(playing: boolean): void {
    if (playing && this.yearsElapsed >= 100000) {
      this.yearsElapsed = 0;
    }
    this.timeLapsePlaying = playing;
    gameEvents.emit('sfx:play', 'ui_click');
    gameEvents.emit('timelapse:updated', this.yearsElapsed, this.timeLapsePlaying);
    if (playing) {
      this.triggerConceptOnce('photoevaporation');
    }
  }

  private triggerConceptOnce(id: string): void {
    if (this.shownConcepts.has(id)) return;
    const popup = CONCEPT_POPUPS[id];
    if (!popup) return;
    this.shownConcepts.add(id);
    gameEvents.emit('concept:trigger', popup);
  }

  public probeHotspotById(id: string): void {
    const hs = this.hotspots.get(id);
    if (!hs) return;
    const pos = this.normToScreen(hs.config.nx, hs.config.ny);
    this.executeProbe(pos.x, pos.y, hs);
  }

  private handleCanvasProbe(screenX: number, screenY: number): void {
    let closest: HotspotVisual | null = null;
    let closestDist = 52; // comfortable tap radius

    for (const hs of this.hotspots.values()) {
      const pos = this.normToScreen(hs.config.nx, hs.config.ny);
      const d = Phaser.Math.Distance.Between(screenX, screenY, pos.x, pos.y);
      if (d < closestDist) {
        closestDist = d;
        closest = hs;
      }
    }

    this.executeProbe(screenX, screenY, closest);
  }

  private executeProbe(screenX: number, screenY: number, hotspot: HotspotVisual | null): void {
    this.spawnProbeReticle(screenX, screenY);

    if (hotspot) {
      const cfg = hotspot.config;
      const exposedByTime = this.yearsElapsed >= cfg.minYearsToReveal;
      const visibleInFilter = cfg.visibleInFilters.includes(this.activeFilter);

      if (exposedByTime && visibleInFilter) {
        const isNew = !this.discoveredIds.has(cfg.id);
        if (isNew) {
          this.discoveredIds.add(cfg.id);
          this.score += 150;
          gameEvents.emit('sfx:play', 'jet_chime');
          gameEvents.emit(
            'protostar:discovered',
            cfg.id,
            this.discoveredIds.size,
            PROTOSTAR_HOTSPOTS.length
          );
          if (this.tutorialStep === 1) {
            this.tutorialStep = 2;
            gameEvents.emit('tutorial:update', this.tutorialStep, this.tutorialCompleted);
          }
          const conceptId = cfg.educationalConceptId ?? (this.discoveredIds.size === 1 ? 'herbig_haro' : undefined);
          if (conceptId) {
            this.time.delayedCall(1150, () => {
              this.triggerConceptOnce(conceptId);
            });
          }
          if (this.discoveredIds.size === PROTOSTAR_HOTSPOTS.length) {
            this.time.delayedCall(900, () => {
              gameEvents.emit('mission:complete', this.score);
            });
          }
        } else {
          gameEvents.emit('sfx:play', 'probe_scan');
        }

        this.triggerJetSpark(hotspot);

        const reading: ProbeReading = {
          siteName: cfg.name,
          isProtostar: true,
          isNewDiscovery: isNew,
          isObscured: false,
          densityLabel: cfg.densityLabel,
          temperatureK: cfg.temperatureK,
          dominantMolecules: cfg.dominantMolecules,
          wavelengthPeakUm: cfg.wavelengthPeakUm,
          statusText: isNew
            ? 'NEW PROTOSTAR DISCOVERED — HERBIG-HARO JET!'
            : 'CATALOGED PROTOSTAR — HERBIG-HARO ACTIVE',
          noteText: cfg.discoverySummary,
          filterUsed: this.activeFilter,
          yearsElapsed: this.yearsElapsed,
        };
        gameEvents.emit('probe:reading', reading);
        return;
      }

      // Obscured hotspot (wrong filter or needs more UV erosion)
      gameEvents.emit('sfx:play', 'probe_scan');
      const reading: ProbeReading = {
        siteName: `${cfg.name} (Dense Tip)`,
        isProtostar: false,
        isNewDiscovery: false,
        isObscured: true,
        densityLabel: '9.5 × 10⁴ molecules/cm³',
        temperatureK: 32,
        dominantMolecules: 'Cold H₂, Opaque Silicate Dust',
        wavelengthPeakUm: this.activeFilter === 'hubble' ? 0.65 : 2.1,
        statusText: exposedByTime ? 'OBSCURED BY DUST CURTAIN' : 'BURIED DEEP INSIDE PILLAR',
        noteText: cfg.obscuredHint,
        filterUsed: this.activeFilter,
        yearsElapsed: this.yearsElapsed,
      };
      gameEvents.emit('probe:reading', reading);
      return;
    }

    // Clicked general nebula gas or open space
    gameEvents.emit('sfx:play', 'probe_scan');
    const norm = this.screenToNorm(screenX, screenY);
    const inPillarRegion =
      norm.nx > 0.18 && norm.nx < 0.78 && norm.ny > 0.12 && norm.ny < 0.92 && norm.nx + norm.ny > 0.68;

    const reading: ProbeReading = inPillarRegion
      ? {
          siteName: 'Molecular Pillar Dust Column',
          isProtostar: false,
          isNewDiscovery: false,
          isObscured: false,
          densityLabel: '4.2 × 10⁴ molecules/cm³',
          temperatureK: 24 + Math.round((this.yearsElapsed / 100000) * 18),
          dominantMolecules: 'Cold H₂, CO, Carbonaceous Dust',
          wavelengthPeakUm: this.activeFilter === 'miri' ? 11.3 : this.activeFilter === 'nircam' ? 2.8 : 0.67,
          statusText: 'COLD MOLECULAR GAS — NO JET HERE',
          noteText:
            this.activeFilter === 'hubble'
              ? 'This cold dust column blocks visible light. Switch to JWST Near-IR or Mid-IR and probe the glowing pillar tips!'
              : 'Dense hydrogen and dust fill the pillar body. Look for pulsing glowing rings at the dense tips to find newborn protostars.',
          filterUsed: this.activeFilter,
          yearsElapsed: this.yearsElapsed,
        }
      : {
          siteName: 'Ionized Interstellar Space',
          isProtostar: false,
          isNewDiscovery: false,
          isObscured: false,
          densityLabel: '1.8 × 10² ions/cm³',
          temperatureK: 8400,
          dominantMolecules: 'Ionized Hydrogen (H II), O III',
          wavelengthPeakUm: 0.5,
          statusText: 'UV-HEATED NEBULA CAVITY',
          noteText:
            'Fierce ultraviolet light from newborn giant O-stars above superheats this thin gas to over 8,000 K while carving away the pillars below.',
          filterUsed: this.activeFilter,
          yearsElapsed: this.yearsElapsed,
        };

    gameEvents.emit('probe:reading', reading);
  }

  private spawnProbeReticle(x: number, y: number): void {
    const ring = this.add.circle(x, y, 8, 0xf5b841, 0.15).setDepth(30);
    ring.setStrokeStyle(2, 0xfde68a, 0.95);
    const cross = this.add.graphics().setDepth(30);
    cross.lineStyle(1.5, 0x38bdf8, 0.9);
    cross.lineBetween(x - 18, y, x - 7, y);
    cross.lineBetween(x + 7, y, x + 18, y);
    cross.lineBetween(x, y - 18, x, y - 7);
    cross.lineBetween(x, y + 7, x, y + 18);

    this.tweens.add({
      targets: ring,
      scale: 3.1,
      alpha: 0,
      duration: 620,
      ease: 'Cubic.Out',
      onComplete: () => ring.destroy(),
    });
    this.tweens.add({
      targets: cross,
      alpha: 0,
      duration: 520,
      ease: 'Quad.Out',
      onComplete: () => cross.destroy(),
    });
  }

  private triggerJetSpark(hs: HotspotVisual): void {
    const pos = this.normToScreen(hs.config.nx, hs.config.ny);
    const angleRad = Phaser.Math.DegToRad(hs.config.jetAngleDeg);
    const color = hs.config.jetColorHex;

    // Bright core flash
    const flash = this.add
      .image(pos.x, pos.y, 'soft_glow')
      .setDepth(28)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(0xffffff)
      .setScale(0.2);

    this.tweens.add({
      targets: flash,
      scale: 1.5,
      alpha: 0,
      duration: 680,
      ease: 'Cubic.Out',
      onComplete: () => flash.destroy(),
    });

    // Twin opposing Herbig-Haro supersonic plasma sparks
    for (const dir of [1, -1]) {
      const beam = this.add
        .image(pos.x, pos.y, 'jet_beam')
        .setOrigin(0, 0.5)
        .setDepth(27)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(color)
        .setAngle(hs.config.jetAngleDeg + (dir === -1 ? 180 : 0))
        .setScale(0.08, 0.9);

      this.tweens.add({
        targets: beam,
        scaleX: 1.25,
        scaleY: 0.35,
        alpha: 0,
        duration: 1150,
        ease: 'Expo.Out',
        onComplete: () => beam.destroy(),
      });

      // Individual luminous shock-knot sparks shooting outward into the dark dust
      for (let i = 0; i < 10; i++) {
        const spread = (Math.random() - 0.5) * 0.22;
        const a = angleRad + (dir === -1 ? Math.PI : 0) + spread;
        const dist = 55 + Math.random() * 145;
        const spark = this.add
          .image(pos.x, pos.y, 'soft_glow')
          .setDepth(29)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setTint(i % 2 === 0 ? 0xfffbeb : color)
          .setScale(0.09 + Math.random() * 0.14);

        this.tweens.add({
          targets: spark,
          x: pos.x + Math.cos(a) * dist,
          y: pos.y + Math.sin(a) * dist,
          scale: 0.02,
          alpha: 0,
          duration: 650 + Math.random() * 600,
          ease: 'Cubic.Out',
          onComplete: () => spark.destroy(),
        });
      }
    }
  }

  private spawnUnveilBurst(nx: number, ny: number, color: number): void {
    const pos = this.normToScreen(nx, ny);
    const ring = this.add.circle(pos.x, pos.y, 12, color, 0.12).setDepth(26);
    ring.setStrokeStyle(2.5, 0xfef3c7, 0.95);
    this.tweens.add({
      targets: ring,
      scale: 4.2,
      alpha: 0,
      duration: 950,
      ease: 'Cubic.Out',
      onComplete: () => ring.destroy(),
    });
  }

  public stepSim(dtSec: number): void {
    if (this.isPaused) return;
    this.simTime += dtSec;

    // 1. Smoothly crossfade wavelength filter weights
    const lerpRate = Math.min(1, dtSec * 5.2);
    for (const key of ['hubble', 'nircam', 'miri'] as WavelengthFilter[]) {
      const target = this.activeFilter === key ? 1 : 0;
      this.filterWeights[key] += (target - this.filterWeights[key]) * lerpRate;
    }
    this.layerHubble.setAlpha(1);
    this.layerNircam.setAlpha(this.filterWeights.nircam);
    this.layerMiri.setAlpha(this.filterWeights.miri);

    // 2. Advance Time-Lapse Evolution if playing (~12 seconds for 100,000 years)
    if (this.timeLapsePlaying && this.isPlaying) {
      const nextYears = this.yearsElapsed + dtSec * 8200;
      if (nextYears >= 100000) {
        this.setYearsElapsed(100000);
        this.timeLapsePlaying = false;
        gameEvents.emit('timelapse:updated', this.yearsElapsed, false);
      } else {
        this.setYearsElapsed(nextYears);
      }
    }

    // 3. UV Beams shimmer & strengthen with photoevaporation progress
    const erosionFrac = this.yearsElapsed / 100000;
    for (let i = 0; i < this.uvBeams.length; i++) {
      const beam = this.uvBeams[i];
      const pulse = 0.5 + 0.5 * Math.sin(this.simTime * (0.9 + i * 0.2) + i * 1.4);
      const baseAlpha = 0.08 + erosionFrac * 0.16;
      const filterMult = this.activeFilter === 'miri' ? 0.55 : 1.0;
      beam.setAlpha((baseAlpha + pulse * 0.08) * filterMult);
    }

    // 4. Subtle photoevaporation ionization haze along upper pillar silhouette
    this.erosionVeil.clear();
    if (erosionFrac > 0.02) {
      const rimColor = this.activeFilter === 'miri' ? 0xf47290 : 0x7dd3fc;
      this.erosionVeil.fillStyle(rimColor, erosionFrac * 0.08);
      this.erosionVeil.fillRect(0, 0, this.scale.width, this.scale.height * 0.42);
    }

    // 5. Twinkling background stars (brightest in NIRCam, softest in MIRI)
    const starFilterMult =
      this.filterWeights.hubble * 0.85 +
      this.filterWeights.nircam * 1.35 +
      this.filterWeights.miri * 0.45;
    for (const s of this.stars) {
      const tw = 0.45 + 0.55 * Math.sin(this.simTime * s.speed + s.phase);
      s.sprite.setAlpha(Math.min(1, s.baseAlpha * tw * starFilterMult * s.irBoost));
    }

    // 6. Photoevaporation wispy gas streaming off pillar rims
    const renderedW = WORLD_W * this.coverScale;
    const renderedH = WORLD_H * this.coverScale;
    const wispSpeedMult = 0.7 + erosionFrac * 1.8;
    for (const w of this.wisps) {
      w.life += dtSec * wispSpeedMult;
      if (w.life >= w.maxLife) {
        w.life = 0;
      }
      const p = w.life / w.maxLife;
      const nx = w.baseNx + w.vx * w.life;
      const ny = w.baseNy + w.vy * w.life;
      w.sprite.setPosition(
        this.worldOriginX + nx * renderedW,
        this.worldOriginY + ny * renderedH
      );
      const fade = Math.sin(p * Math.PI);
      w.sprite.setAlpha(fade * (0.14 + erosionFrac * 0.24));
      w.sprite.setScale(w.scale * (0.7 + p * 0.9) * this.coverScale);
    }

    // 7. Hotspot indicators & persistent Herbig-Haro bipolar jets
    for (const hs of this.hotspots.values()) {
      const cfg = hs.config;
      const exposedByTime = this.yearsElapsed >= cfg.minYearsToReveal;
      const visibleInFilter = cfg.visibleInFilters.includes(this.activeFilter);
      const discovered = this.discoveredIds.has(cfg.id);

      const pulse = 0.5 + 0.5 * Math.sin(this.simTime * 3.1 + hs.pulsePhase);

      if (discovered) {
        hs.container.setAlpha(1);
        hs.outerRing.setStrokeStyle(2, 0xfef3c7, 0.75);
        hs.outerRing.setScale(0.75 + pulse * 0.14);
        hs.innerCore.setScale(0.38 + pulse * 0.12);
        hs.jetGroup.setAlpha(0.72 + pulse * 0.25);
        const jetLen = 0.52 + pulse * 0.14;
        hs.jetBeamA.setScale(jetLen, 0.52);
        hs.jetBeamB.setScale(jetLen, 0.52);
      } else if (exposedByTime && visibleInFilter) {
        hs.container.setAlpha(this.isPlaying ? 0.95 : 0.45);
        hs.outerRing.setStrokeStyle(2.2, cfg.jetColorHex, 0.65 + pulse * 0.35);
        hs.outerRing.setScale(0.85 + pulse * 0.35);
        hs.innerCore.setScale(0.28 + pulse * 0.16);
        hs.jetGroup.setAlpha(0);
      } else if (exposedByTime && this.activeFilter === 'hubble') {
        // Very subtle hint on dense tips in Hubble Visible so curious players can click them
        hs.container.setAlpha(this.isPlaying ? 0.28 : 0);
        hs.outerRing.setStrokeStyle(1.5, 0x94a3b8, 0.55);
        hs.outerRing.setScale(0.8 + pulse * 0.1);
        hs.innerCore.setScale(0.14);
        hs.jetGroup.setAlpha(0);
      } else {
        hs.container.setAlpha(0);
      }
    }
  }

  public update(_time: number, delta: number): void {
    const dtSec = Math.min(delta / 1000, 0.05);
    this.stepSim(dtSec);
  }
}

export { FILTER_INFO };
