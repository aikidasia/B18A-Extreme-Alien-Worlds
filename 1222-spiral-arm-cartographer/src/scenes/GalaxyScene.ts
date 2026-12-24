import Phaser from 'phaser';
import { gameAudio } from '../audio';
import { BOUNTIES, getUpgradeCost, TUTORIAL_STEPS, UPGRADES } from '../content';
import {
  generateGalaxyCatalog,
  GHZ_INNER_KLY,
  GHZ_OUTER_KLY,
  MAX_GALAXY_KLY,
  sampleSector,
} from '../science';
import { attachSurveyAutoSave, createDefaultSave, loadSurveySave, persistSurveySave } from '../storage';
import {
  ConceptId,
  CosmicBurstState,
  PlotDot,
  RogueExoplanet,
  SaveData,
  SectorSample,
  StarSystem,
  StellarNursery,
  SupernovaRemnant,
  UpgradeId,
} from '../types';
import { UIManager } from '../uiManager';

interface AmbientStar {
  nx: number; // 0..1 viewport normalized
  ny: number;
  size: number;
  phase: number;
  speed: number;
  tint: number;
}

interface PulseRing {
  xNorm: number; // galaxy kly coords (-50..50)
  yNorm: number;
  age: number;
  duration: number;
  maxRadiusPx: number;
  color: number;
  lineWidth: number;
}

interface FloatingLabel {
  text: Phaser.GameObjects.Text;
  age: number;
  duration: number;
  startY: number;
}

export class GalaxyScene extends Phaser.Scene {
  private ui!: UIManager;
  private save: SaveData = createDefaultSave();
  private screenState: 'title' | 'playing' | 'gameover' = 'title';
  private paused = false;
  private modalPaused = false;
  private simTime = 0;

  // Layout metrics
  private cx = 640;
  private cy = 360;
  private galaxyRadiusPx = 280;

  // World data
  private systems: StarSystem[] = [];
  private remnants: SupernovaRemnant[] = [];
  private nurseries: StellarNursery[] = [];
  private rogues: RogueExoplanet[] = [];
  private plotDots: PlotDot[] = [];

  private burst: CosmicBurstState = {
    active: false,
    xNorm: 0,
    yNorm: 0,
    radiusKly: 16,
    remainingSec: 0,
    durationSec: 12,
  };
  private burstCooldownSec = 18;
  private rogueCooldownSec = 10;

  // Tutorial state
  private tutorialStep = 0;

  // Scanner & Probe state (in galaxy kly coordinates)
  private cursorKlyX = 26.0;
  private cursorKlyY = 0;
  private probeKlyX = 26.0;
  private probeKlyY = 0;
  private lastSample: SectorSample = sampleSector(26.0, 0);

  // Phaser display objects
  private bgStarGraphics!: Phaser.GameObjects.Graphics;
  private galaxyImage!: Phaser.GameObjects.Image;
  private ghzRingImage!: Phaser.GameObjects.Image;
  private overlayGraphics!: Phaser.GameObjects.Graphics;
  private fxGraphics!: Phaser.GameObjects.Graphics;
  private probeSprite!: Phaser.GameObjects.Image;

  private systemSprites: Map<string, Phaser.GameObjects.Image> = new Map();
  private remnantSprites: Map<string, Phaser.GameObjects.Image> = new Map();
  private nurserySprites: Map<string, Phaser.GameObjects.Image> = new Map();
  private rogueSprites: Map<string, Phaser.GameObjects.Image> = new Map();

  private ambientStars: AmbientStar[] = [];
  private pulseRings: PulseRing[] = [];
  private floatingLabels: FloatingLabel[] = [];
  private klyLabels: Phaser.GameObjects.Text[] = [];

  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd?: { W: Phaser.Input.Keyboard.Key; A: Phaser.Input.Keyboard.Key; S: Phaser.Input.Keyboard.Key; D: Phaser.Input.Keyboard.Key };
  private keySpace?: Phaser.Input.Keyboard.Key;
  private keyR?: Phaser.Input.Keyboard.Key;
  private keyM?: Phaser.Input.Keyboard.Key;

  private pointerDownPos: { x: number; y: number } | null = null;
  private unsubscribeAutoSave: (() => void) | null = null;
  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'GalaxyScene' });
  }

  public bindUI(ui: UIManager): void {
    this.ui = ui;
  }

  public preload(): void {
    this.load.image('milky_way_bg', 'assets/backgrounds/milky_way_bg.png');
    this.load.image('habitable_world', 'assets/sprites/habitable_world.png');
    this.load.image('rogue_exoplanet', 'assets/sprites/rogue_exoplanet.png');
    this.load.image('stellar_nursery', 'assets/sprites/stellar_nursery.png');
    this.load.image('supernova_remnant', 'assets/sprites/supernova_remnant.png');
    this.load.image('research_probe', 'assets/sprites/research_probe.png');
  }

  public init(): void {
    this.screenState = 'title';
    this.paused = false;
    this.modalPaused = false;
    this.simTime = 0;
    this.rogues = [];
    this.plotDots = [];
    this.pulseRings = [];
    this.floatingLabels = [];
    this.systemSprites.clear();
    this.remnantSprites.clear();
    this.nurserySprites.clear();
    this.rogueSprites.clear();
    this.klyLabels = [];
    this.burst.active = false;
    this.burstCooldownSec = 18;
    this.rogueCooldownSec = 10;
    this.tutorialStep = 0;
    this.cursorKlyX = 24;
    this.cursorKlyY = -6;
    this.probeKlyX = 24;
    this.probeKlyY = -6;
  }

  public create(): void {
    const catalog = generateGalaxyCatalog();
    this.systems = catalog.systems;
    this.remnants = catalog.remnants;
    this.nurseries = catalog.nurseries;

    // Generate ambient background stars
    this.ambientStars = [];
    for (let i = 0; i < 110; i++) {
      this.ambientStars.push({
        nx: Math.random(),
        ny: Math.random(),
        size: 0.8 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
        speed: 0.7 + Math.random() * 1.8,
        tint: i % 5 === 0 ? 0x93c5fd : i % 7 === 0 ? 0xfde68a : 0xf8fafc,
      });
    }

    // Create smooth radial-gradient emerald GHZ ring texture (512x512 power-of-two)
    if (!this.textures.exists('ghz_ring_tex')) {
      const tex = this.textures.createCanvas('ghz_ring_tex', 512, 512);
      if (tex) {
        const ctx = tex.getContext();
        const half = 256;
        const innerNorm = GHZ_INNER_KLY / MAX_GALAXY_KLY;
        const outerNorm = GHZ_OUTER_KLY / MAX_GALAXY_KLY;
        const midNorm = (innerNorm + outerNorm) * 0.5;
        const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
        grad.addColorStop(0, 'rgba(16, 185, 129, 0)');
        grad.addColorStop(Math.max(0, innerNorm - 0.04), 'rgba(16, 185, 129, 0)');
        grad.addColorStop(innerNorm, 'rgba(16, 185, 129, 0.25)');
        grad.addColorStop(midNorm, 'rgba(52, 211, 153, 0.55)');
        grad.addColorStop(outerNorm, 'rgba(16, 185, 129, 0.25)');
        grad.addColorStop(Math.min(1, outerNorm + 0.05), 'rgba(16, 185, 129, 0)');
        grad.addColorStop(1, 'rgba(16, 185, 129, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 512, 512);
        tex.refresh();
      }
    }

    // Layered graphics & sprites
    this.bgStarGraphics = this.add.graphics().setDepth(0);
    this.galaxyImage = this.add
      .image(0, 0, 'milky_way_bg')
      .setDepth(2)
      .setAlpha(0.95)
      .setBlendMode(Phaser.BlendModes.SCREEN);
    this.ghzRingImage = this.add
      .image(0, 0, 'ghz_ring_tex')
      .setDepth(3)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.45);
    this.overlayGraphics = this.add.graphics().setDepth(4);

    // Supernova remnant sprites
    for (const sn of this.remnants) {
      const sp = this.add.image(0, 0, 'supernova_remnant').setDepth(6).setAlpha(0.86);
      this.remnantSprites.set(sn.id, sp);
    }

    // Stellar nursery sprites
    for (const nur of this.nurseries) {
      const sp = this.add.image(0, 0, 'stellar_nursery').setDepth(6).setAlpha(0.76);
      this.nurserySprites.set(nur.id, sp);
    }

    // Star system sprites (habitable worlds revealed when charted)
    for (const sys of this.systems) {
      const sp = this.add.image(0, 0, 'habitable_world').setDepth(7).setVisible(false);
      this.systemSprites.set(sys.id, sp);
    }

    // Axis kly labels
    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '11px',
      color: '#94a3b8',
    };
    for (const r of [10, 20, 30, 40]) {
      const t = this.add.text(0, 0, `${r} kly`, labelStyle).setOrigin(0.5, 0).setDepth(5).setAlpha(0.68);
      this.klyLabels.push(t);
    }

    // Research Probe & FX layer
    this.fxGraphics = this.add.graphics().setDepth(9);
    this.probeSprite = this.add.image(0, 0, 'research_probe').setDepth(10);

    // Input bindings
    this.bindInput();

    // Responsive layout
    this.layoutGalaxy(this.scale.width, this.scale.height);
    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.layoutGalaxy(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResizeBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
    });

    // Hydrate saved state
    loadSurveySave().then(({ data, hasExistingProgress }) => {
      this.save = data;
      this.ui.setResumeAvailable(hasExistingProgress);
      this.ui.updateHud(this.save);
    });

    // Wire UI events
    this.ui.removeAllListeners();
    this.ui.on('startMission', (resume: boolean) => this.startMission(resume));
    this.ui.on('skipTutorial', () => this.completeTutorial());
    this.ui.on('recalibrateBurst', () => this.recalibrateBurst());
    this.ui.on('buyUpgrade', (id: UpgradeId) => this.purchaseUpgrade(id));
    this.ui.on('modalStateChanged', (open: boolean) => {
      this.modalPaused = open;
    });

    // Start preloading audio in background
    gameAudio.preload();

    // Update initial telemetry preview
    this.lastSample = sampleSector(26.0, 0, this.remnants);
    this.ui.updateTelemetry(this.lastSample, this.plotDots, false);
  }

  private bindInput(): void {
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.screenState !== 'playing' || this.modalPaused) return;
      this.updateCursorFromScreen(pointer.x, pointer.y);
    });

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screenState !== 'playing' || this.modalPaused) return;
      gameAudio.unlockAndStartBgm();
      this.pointerDownPos = { x: pointer.x, y: pointer.y };
      this.updateCursorFromScreen(pointer.x, pointer.y);
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (this.screenState !== 'playing' || this.modalPaused) return;
      this.updateCursorFromScreen(pointer.x, pointer.y);
      // Scan on tap or short drag
      if (this.pointerDownPos) {
        const dist = Math.hypot(pointer.x - this.pointerDownPos.x, pointer.y - this.pointerDownPos.y);
        if (dist < 42) {
          this.performScanAt(this.cursorKlyX, this.cursorKlyY);
        }
      }
      this.pointerDownPos = null;
    });

    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      };
      this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.keyR = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R);
      this.keyM = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.M);

      this.keySpace.on('down', () => {
        if (this.screenState === 'playing' && !this.modalPaused) {
          this.performScanAt(this.cursorKlyX, this.cursorKlyY);
        }
      });
      this.keyR.on('down', () => {
        if (this.screenState === 'playing' && this.burst.active && !this.modalPaused) {
          this.recalibrateBurst();
        }
      });
      this.keyM.on('down', () => {
        gameAudio.toggleMute();
        this.ui.syncMuteButton();
      });
    }
  }

  public startMission(resume = false): void {
    if (!resume) {
      this.save = createDefaultSave();
      for (const s of this.systems) s.charted = false;
      for (const n of this.nurseries) n.scanned = false;
      this.plotDots = [];
      for (const sp of this.systemSprites.values()) sp.setVisible(false);
    }

    this.screenState = 'playing';
    this.tutorialStep = this.save.tutorialDone ? TUTORIAL_STEPS.length : 0;
    this.ui.showGameplay();
    this.ui.updateHud(this.save);
    this.ui.updateTutorial(this.tutorialStep, this.save.tutorialDone);

    if (!this.unsubscribeAutoSave) {
      this.unsubscribeAutoSave = attachSurveyAutoSave(() => this.save);
    }

    // Center scanner softly in the habitable ring to start
    this.cursorKlyX = 24;
    this.cursorKlyY = -6;
    this.probeKlyX = 24;
    this.probeKlyY = -6;
    this.refreshTelemetry();
  }

  private completeTutorial(): void {
    this.save.tutorialDone = true;
    this.tutorialStep = TUTORIAL_STEPS.length;
    this.ui.updateTutorial(this.tutorialStep, true);
    persistSurveySave(this.save);
  }

  private layoutGalaxy(width: number, height: number): void {
    const isPortraitPhone = width <= 640 && height > width;
    const isLandscapePhone = height <= 460;

    if (isPortraitPhone) {
      // Leave room for top HUD and bottom radar panel
      const usableH = Math.max(220, height - 300);
      this.cx = width * 0.5;
      this.cy = 104 + usableH * 0.48;
      this.galaxyRadiusPx = Math.min(width * 0.44, usableH * 0.48);
    } else if (isLandscapePhone) {
      // Shift slightly left of right-docked radar panel
      const usableW = Math.max(260, width - 256);
      this.cx = usableW * 0.5;
      this.cy = height * 0.54;
      this.galaxyRadiusPx = Math.min(usableW * 0.44, (height - 76) * 0.46);
    } else {
      // Desktop & editor pane: slight left offset when narrow so radar panel never crowds the rim
      const narrowDesktop = width < 1050;
      this.cx = narrowDesktop ? width * 0.42 : width * 0.46;
      this.cy = height * 0.52;
      this.galaxyRadiusPx = Math.min(width * 0.36, (height - 96) * 0.46);
    }

    this.galaxyRadiusPx = Math.max(120, this.galaxyRadiusPx);
    const bgDiameter = this.galaxyRadiusPx * 2.15;
    this.galaxyImage.setPosition(this.cx, this.cy).setDisplaySize(bgDiameter, bgDiameter);
    this.ghzRingImage
      .setPosition(this.cx, this.cy)
      .setDisplaySize(this.galaxyRadiusPx * 2, this.galaxyRadiusPx * 2);

    // Position kly axis labels
    const labelRadii = [10, 20, 30, 40];
    labelRadii.forEach((r, idx) => {
      const lbl = this.klyLabels[idx];
      if (!lbl) return;
      const px = this.cx + (r / MAX_GALAXY_KLY) * this.galaxyRadiusPx;
      lbl.setPosition(px, this.cy + 5);
    });

    // Reposition static celestial sprites
    this.syncStaticSpritePositions();
  }

  private klyToScreen(klyX: number, klyY: number): { x: number; y: number } {
    const scale = this.galaxyRadiusPx / MAX_GALAXY_KLY;
    return {
      x: this.cx + klyX * scale,
      y: this.cy + klyY * scale,
    };
  }

  private screenToKly(sx: number, sy: number): { x: number; y: number } {
    const scale = this.galaxyRadiusPx / MAX_GALAXY_KLY;
    let kx = (sx - this.cx) / scale;
    let ky = (sy - this.cy) / scale;
    const r = Math.hypot(kx, ky);
    if (r > MAX_GALAXY_KLY) {
      kx = (kx / r) * MAX_GALAXY_KLY;
      ky = (ky / r) * MAX_GALAXY_KLY;
    }
    return { x: kx, y: ky };
  }

  private syncStaticSpritePositions(): void {
    const baseUnit = Math.max(22, this.galaxyRadiusPx * 0.095);

    for (const sn of this.remnants) {
      const sp = this.remnantSprites.get(sn.id);
      if (!sp) continue;
      const pos = this.klyToScreen(Math.cos(sn.angleRad) * sn.radiusKly, Math.sin(sn.angleRad) * sn.radiusKly);
      sp.setPosition(pos.x, pos.y).setDisplaySize(baseUnit * 1.05, baseUnit * 1.05);
    }

    for (const nur of this.nurseries) {
      const sp = this.nurserySprites.get(nur.id);
      if (!sp) continue;
      const pos = this.klyToScreen(Math.cos(nur.angleRad) * nur.radiusKly, Math.sin(nur.angleRad) * nur.radiusKly);
      sp.setPosition(pos.x, pos.y).setDisplaySize(baseUnit * 1.15, baseUnit * 1.15);
    }

    for (const sys of this.systems) {
      const sp = this.systemSprites.get(sys.id);
      if (!sp) continue;
      const pos = this.klyToScreen(Math.cos(sys.angleRad) * sys.radiusKly, Math.sin(sys.angleRad) * sys.radiusKly);
      const size = sys.isSol ? baseUnit * 1.08 : baseUnit * 0.88;
      sp.setPosition(pos.x, pos.y).setDisplaySize(size, size);
    }

    const probeSize = Math.max(28, this.galaxyRadiusPx * 0.13);
    this.probeSprite.setDisplaySize(probeSize, probeSize);
  }

  private updateCursorFromScreen(sx: number, sy: number): void {
    const kly = this.screenToKly(sx, sy);
    this.cursorKlyX = kly.x;
    this.cursorKlyY = kly.y;
    this.refreshTelemetry();
  }

  private refreshTelemetry(): void {
    const r = Math.hypot(this.cursorKlyX, this.cursorKlyY);
    const angle = Math.atan2(this.cursorKlyY, this.cursorKlyX);
    this.lastSample = sampleSector(r, angle, this.remnants);
    const scrambled = this.isPointScrambled(this.cursorKlyX, this.cursorKlyY);
    this.ui.updateTelemetry(this.lastSample, this.plotDots, scrambled);
  }

  private isPointScrambled(kx: number, ky: number): boolean {
    if (!this.burst.active) return false;
    return Math.hypot(kx - this.burst.xNorm, ky - this.burst.yNorm) <= this.burst.radiusKly;
  }

  private getScanRadiusKly(): number {
    return 4.6 + this.save.upgrades.wide_mirror * 1.5;
  }

  private getRpMultiplier(): number {
    return 1 + this.save.upgrades.spectrograph * 0.3;
  }

  public scanAtKly(radiusKly: number, angleRad = 0): void {
    const kx = Math.cos(angleRad) * radiusKly;
    const ky = Math.sin(angleRad) * radiusKly;
    this.cursorKlyX = kx;
    this.cursorKlyY = ky;
    this.probeKlyX = kx;
    this.probeKlyY = ky;
    this.performScanAt(kx, ky);
  }

  private performScanAt(kx: number, ky: number): void {
    const radiusKly = Math.hypot(kx, ky);
    const angleRad = Math.atan2(ky, kx);
    const sample = sampleSector(radiusKly, angleRad, this.remnants);
    this.lastSample = sample;

    if (this.isPointScrambled(kx, ky)) {
      gameAudio.playHazardAlert();
      this.spawnPulse(kx, ky, 0xf43f5e, this.galaxyRadiusPx * 0.14, 0.55);
      this.ui.showToast('Readings scrambled by Cosmic Ray Burst! Tap Recalibrate Shield.', 'coral');
      return;
    }

    const scanRangeKly = this.getScanRadiusKly();
    const scanPx = (scanRangeKly / MAX_GALAXY_KLY) * this.galaxyRadiusPx;
    const rpMult = this.getRpMultiplier();

    // Base radar ping visual + sound
    gameAudio.playScanPing();
    this.spawnPulse(kx, ky, 0x38bdf8, scanPx * 1.35, 0.65);

    this.save.totalSectorsCharted += 1;
    this.plotDots.push({
      radiusKly: sample.radiusKly,
      metallicityDex: sample.metallicityDex,
      radiationPct: sample.radiationPct,
      zone: sample.zone,
    });
    if (this.plotDots.length > 48) {
      this.plotDots.shift();
    }

    let foundSpecial = false;

    // 1. Check Rogue Exoplanets inside scan radius
    for (const rogue of this.rogues) {
      if (rogue.scanned) continue;
      if (Math.hypot(rogue.xNorm - kx, rogue.yNorm - ky) <= scanRangeKly + 2.2) {
        rogue.scanned = true;
        foundSpecial = true;
        this.save.roguesScanned += 1;
        const reward = Math.round(45 * rpMult);
        this.addRp(reward);
        gameAudio.playRogueCatch();
        this.spawnPulse(rogue.xNorm, rogue.yNorm, 0xc084fc, scanPx * 1.9, 0.95);
        this.spawnFloatingLabel(rogue.xNorm, rogue.yNorm, `${rogue.name} +${reward} RP`, '#e9d5ff');
        this.ui.showToast(`Tracked Rogue Exoplanet ${rogue.name}! +${reward} RP`, 'violet');
        this.triggerConceptOnce('rogue_exoplanet');
      }
    }

    // 2. Check Stellar Nurseries inside scan radius
    for (const nur of this.nurseries) {
      if (nur.scanned) continue;
      const nx = Math.cos(nur.angleRad) * nur.radiusKly;
      const ny = Math.sin(nur.angleRad) * nur.radiusKly;
      if (Math.hypot(nx - kx, ny - ky) <= scanRangeKly + 1.8) {
        nur.scanned = true;
        foundSpecial = true;
        this.save.nurseriesScanned += 1;
        const reward = Math.round(35 * rpMult);
        this.addRp(reward);
        gameAudio.playNurseryDiscover();
        this.spawnPulse(nx, ny, 0xf472b6, scanPx * 1.8, 0.95);
        this.spawnFloatingLabel(nx, ny, `${nur.name} (${nur.starCount} newborn stars) +${reward} RP`, '#fbcfe8');
        this.ui.showToast(`Stellar Nursery scanned: ${nur.name}! +${reward} RP`, 'violet');
        this.triggerConceptOnce('stellar_nursery');
      }
    }

    // 3. Check Star Systems inside scan radius
    let chartedHabitableHere = false;
    for (const sys of this.systems) {
      if (sys.charted) continue;
      const sx = Math.cos(sys.angleRad) * sys.radiusKly;
      const sy = Math.sin(sys.angleRad) * sys.radiusKly;
      if (Math.hypot(sx - kx, sy - ky) <= scanRangeKly) {
        sys.charted = true;
        foundSpecial = true;

        if (sys.zone === 'habitable') {
          chartedHabitableHere = true;
          this.save.habitableCharted += 1;
          if (sys.isSol) {
            this.save.solFound = true;
          }
          const sp = this.systemSprites.get(sys.id);
          if (sp) {
            sp.setVisible(true).setScale(0.05);
            const targetSize = (sys.isSol ? 1.08 : 0.88) * Math.max(22, this.galaxyRadiusPx * 0.095);
            this.tweens.add({
              targets: sp,
              displayWidth: targetSize,
              displayHeight: targetSize,
              duration: 420,
              ease: 'Back.easeOut',
            });
          }
          const reward = Math.round((sys.isSol ? 50 : 30) * rpMult);
          this.addRp(reward);
          // Soothing green beacon pulse + soft chime!
          this.spawnPulse(sx, sy, 0x34d399, scanPx * 2.2, 1.15, 3.2);
          this.spawnPulse(sx, sy, 0x6ee7b7, scanPx * 1.4, 0.85, 2.0);
          this.spawnFloatingLabel(sx, sy, `${sys.name} +${reward} RP`, '#6ee7b7');
          this.ui.showToast(
            sys.isSol
              ? `Home Found! Sol (Our Sun & Earth) at 26.0 kly! +${reward} RP`
              : `Habitable World Charted: ${sys.name}! +${reward} RP`,
            'emerald'
          );
        } else {
          const reward = Math.round(10 * rpMult);
          this.addRp(reward);
          const color = sys.zone === 'core_sterilized' ? 0xfb7185 : 0x38bdf8;
          this.spawnPulse(sx, sy, color, scanPx * 1.2, 0.65);
          this.spawnFloatingLabel(sx, sy, `${sys.name} +${reward} RP`, sys.zone === 'core_sterilized' ? '#fda4af' : '#7dd3fc');
        }
      }
    }

    // If player scanned open habitable ring space (no pre-placed system right underneath), still reward discovery!
    if (chartedHabitableHere) {
      gameAudio.playHabitableChime();
      this.triggerConceptOnce('ghz_overview');
      if (navigator.vibrate) navigator.vibrate(15);
    } else if (!foundSpecial) {
      if (sample.zone === 'habitable') {
        const reward = Math.round(12 * rpMult);
        this.addRp(reward);
        gameAudio.playHabitableChime();
        this.spawnPulse(kx, ky, 0x34d399, scanPx * 1.75, 1.0, 2.6);
        this.spawnFloatingLabel(kx, ky, `Habitable Corridor +${reward} RP`, '#6ee7b7');
        this.triggerConceptOnce('ghz_overview');
      } else if (sample.zone === 'core_sterilized') {
        const reward = Math.round(6 * rpMult);
        this.addRp(reward);
        gameAudio.playHazardAlert();
        this.spawnPulse(kx, ky, 0xfb7185, scanPx * 1.25, 0.7);
        this.spawnFloatingLabel(kx, ky, `High Radiation (${sample.radiationPct}%) +${reward} RP`, '#fda4af');
        this.triggerConceptOnce('supernova_radiation');
      } else {
        const reward = Math.round(6 * rpMult);
        this.addRp(reward);
        gameAudio.playHazardAlert();
        this.spawnPulse(kx, ky, 0x38bdf8, scanPx * 1.25, 0.7);
        this.spawnFloatingLabel(kx, ky, `Low Metals (${sample.metallicityDex.toFixed(2)}) +${reward} RP`, '#7dd3fc');
        this.triggerConceptOnce('metallicity');
      }
    } else {
      // Trigger zone concept if a core or rim system was charted
      if (sample.zone === 'core_sterilized') this.triggerConceptOnce('supernova_radiation');
      if (sample.zone === 'rim_metal_poor') this.triggerConceptOnce('metallicity');
    }

    // Prompt telescope upgrades concept once player earns >= 50 RP
    if (this.save.rp >= 50) {
      this.triggerConceptOnce('telescope_upgrades');
    }

    // Advance interactive onboarding tutorial
    this.advanceTutorialIfMatched(sample.zone);

    // Check active bounty completion
    this.checkBounties();

    this.ui.updateHud(this.save);
    this.refreshTelemetry();
    persistSurveySave(this.save);
  }

  private advanceTutorialIfMatched(zone: SectorSample['zone']): void {
    if (this.save.tutorialDone) return;
    const step = TUTORIAL_STEPS[this.tutorialStep];
    if (!step) return;

    if (step.targetZone === 'any' || step.targetZone === zone) {
      this.tutorialStep += 1;
      if (this.tutorialStep >= TUTORIAL_STEPS.length - 1) {
        // Show final congratulatory banner briefly, then complete
        this.ui.updateTutorial(this.tutorialStep, false);
        this.time.delayedCall(4200, () => {
          this.completeTutorial();
        });
      } else {
        this.ui.updateTutorial(this.tutorialStep, false);
      }
    }
  }

  private triggerConceptOnce(id: ConceptId): void {
    if (this.save.seenConcepts.includes(id)) return;
    this.save.seenConcepts.push(id);
    this.ui.queueConcept(id);
  }

  private addRp(amount: number): void {
    this.save.rp += amount;
    this.save.totalRpEarned += amount;
  }

  private checkBounties(): void {
    const bounty = BOUNTIES[this.save.activeBountyIndex];
    if (!bounty) return;

    let current = 0;
    switch (bounty.metric) {
      case 'habitable_charted':
        current = this.save.habitableCharted;
        break;
      case 'nurseries_scanned':
        current = this.save.nurseriesScanned;
        break;
      case 'rogues_scanned':
        current = this.save.roguesScanned;
        break;
      case 'bursts_recalibrated':
        current = this.save.burstsRecalibrated;
        break;
      case 'sol_found':
        current = this.save.solFound ? 1 : 0;
        break;
      case 'total_sectors':
        current = this.save.totalSectorsCharted;
        break;
    }

    if (current >= bounty.target) {
      this.addRp(bounty.rewardRp);
      if (!this.save.earnedBadges.includes(bounty.badgeId)) {
        this.save.earnedBadges.push(bounty.badgeId);
      }
      this.save.activeBountyIndex += 1;
      gameAudio.playBadgeFanfare();
      this.ui.showToast(`Bounty Complete: ${bounty.title}! +${bounty.rewardRp} RP & New Badge!`, 'gold');
    }
  }

  private purchaseUpgrade(id: UpgradeId): void {
    const def = UPGRADES.find((u) => u.id === id);
    if (!def) return;
    const lvl = this.save.upgrades[id];
    if (lvl >= def.maxLevel) return;
    const cost = getUpgradeCost(def, lvl);
    if (this.save.rp < cost) return;

    this.save.rp -= cost;
    this.save.upgrades[id] = lvl + 1;
    gameAudio.playUpgradeChime();
    this.ui.showToast(`Upgraded ${def.name} to Lv ${lvl + 1}!`, 'gold');
    this.ui.updateHud(this.save);
    persistSurveySave(this.save);
  }

  private triggerCosmicBurst(): void {
    const angle = Math.random() * Math.PI * 2;
    const dist = 16 + Math.random() * 16;
    const duration = Math.max(6, 13 - this.save.upgrades.rad_shield * 2.2);
    this.burst = {
      active: true,
      xNorm: Math.cos(angle) * dist,
      yNorm: Math.sin(angle) * dist,
      radiusKly: 18,
      remainingSec: duration,
      durationSec: duration,
    };
    gameAudio.playCosmicBurst();
    this.ui.updateCosmicBurst(true, duration);
    this.triggerConceptOnce('cosmic_ray_burst');
    this.refreshTelemetry();
  }

  private recalibrateBurst(): void {
    if (!this.burst.active) return;
    this.burst.active = false;
    this.burst.remainingSec = 0;
    this.burstCooldownSec = 26 + Math.random() * 14;
    this.save.burstsRecalibrated += 1;
    const bonus = Math.round((25 + this.save.upgrades.rad_shield * 12) * this.getRpMultiplier());
    this.addRp(bonus);
    gameAudio.playUpgradeChime();
    this.spawnPulse(this.burst.xNorm, this.burst.yNorm, 0x34d399, this.galaxyRadiusPx * 0.35, 0.9);
    this.ui.updateCosmicBurst(false, 0);
    this.ui.showToast(`Shield Recalibrated! Cosmic static cleared (+${bonus} RP)`, 'emerald');
    this.checkBounties();
    this.ui.updateHud(this.save);
    this.refreshTelemetry();
    persistSurveySave(this.save);
  }

  private spawnRogueExoplanet(): void {
    if (this.rogues.length >= 2) return;
    const edgeAngle = Math.random() * Math.PI * 2;
    const startX = Math.cos(edgeAngle) * 46;
    const startY = Math.sin(edgeAngle) * 46;
    // Aim across the mid-disk
    const targetAngle = edgeAngle + Math.PI + (Math.random() - 0.5) * 0.7;
    const speed = 2.6 + Math.random() * 1.1;
    const id = `rogue-${Date.now()}-${Math.floor(Math.random() * 999)}`;
    const names = ['Nomad-7', 'Vespera', 'Drift-9', 'Cinder', 'Oort-X', 'Borealis'];
    const name = names[Math.floor(Math.random() * names.length)];

    const rogue: RogueExoplanet = {
      id,
      name,
      xNorm: startX,
      yNorm: startY,
      vxNorm: Math.cos(targetAngle) * speed,
      vyNorm: Math.sin(targetAngle) * speed,
      scanned: false,
      ageSec: 0,
      maxAgeSec: 28,
    };
    this.rogues.push(rogue);

    const sp = this.add.image(0, 0, 'rogue_exoplanet').setDepth(8);
    const size = Math.max(22, this.galaxyRadiusPx * 0.09);
    sp.setDisplaySize(size, size);
    this.rogueSprites.set(id, sp);

    this.ui.showToast(`Rogue Exoplanet (${name}) drifting through the disk!`, 'violet');
  }

  private spawnPulse(
    xNorm: number,
    yNorm: number,
    color: number,
    maxRadiusPx: number,
    duration: number,
    lineWidth = 2.2
  ): void {
    this.pulseRings.push({ xNorm, yNorm, age: 0, duration, maxRadiusPx, color, lineWidth });
  }

  private spawnFloatingLabel(xNorm: number, yNorm: number, message: string, color: string): void {
    const pos = this.klyToScreen(xNorm, yNorm);
    const text = this.add
      .text(pos.x, pos.y - 16, message, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color,
        stroke: '#020617',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 1)
      .setDepth(12);
    this.floatingLabels.push({ text, age: 0, duration: 1.6, startY: pos.y - 16 });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    if (this.paused) return;
    this.simTime += dt;

    // Gentle rotation on supernova remnants & breathing on nurseries
    for (const sn of this.remnants) {
      const sp = this.remnantSprites.get(sn.id);
      if (sp) sp.rotation += dt * 0.25;
    }
    for (let i = 0; i < this.nurseries.length; i++) {
      const nur = this.nurseries[i];
      const sp = this.nurserySprites.get(nur.id);
      if (sp) {
        sp.rotation -= dt * 0.08;
        const pulse = 0.72 + 0.16 * Math.sin(this.simTime * 2 + i);
        sp.setAlpha(nur.scanned ? 0.95 : pulse);
      }
    }

    // Smooth keyboard & hardware gamepad movement
    if (this.screenState === 'playing' && !this.modalPaused) {
      let mx = 0;
      let my = 0;
      if (this.cursors?.left.isDown || this.wasd?.A.isDown) mx -= 1;
      if (this.cursors?.right.isDown || this.wasd?.D.isDown) mx += 1;
      if (this.cursors?.up.isDown || this.wasd?.W.isDown) my -= 1;
      if (this.cursors?.down.isDown || this.wasd?.S.isDown) my += 1;

      const gamepads = navigator.getGamepads?.() ?? [];
      const pad = gamepads[0];
      if (pad) {
        if (Math.abs(pad.axes[0] ?? 0) > 0.2) mx += pad.axes[0];
        if (Math.abs(pad.axes[1] ?? 0) > 0.2) my += pad.axes[1];
      }

      if (mx !== 0 || my !== 0) {
        const len = Math.hypot(mx, my);
        const speedKly = 24;
        this.cursorKlyX += (mx / len) * speedKly * dt;
        this.cursorKlyY += (my / len) * speedKly * dt;
        const r = Math.hypot(this.cursorKlyX, this.cursorKlyY);
        if (r > MAX_GALAXY_KLY) {
          this.cursorKlyX = (this.cursorKlyX / r) * MAX_GALAXY_KLY;
          this.cursorKlyY = (this.cursorKlyY / r) * MAX_GALAXY_KLY;
        }
        this.refreshTelemetry();
      }
    }

    // Smoothly glide Research Probe toward cursor
    const lerp = 1 - Math.exp(-dt * 10);
    this.probeKlyX += (this.cursorKlyX - this.probeKlyX) * lerp;
    this.probeKlyY += (this.cursorKlyY - this.probeKlyY) * lerp;

    const probeScreen = this.klyToScreen(this.probeKlyX, this.probeKlyY);
    this.probeSprite.setPosition(probeScreen.x, probeScreen.y);
    this.probeSprite.setVisible(this.screenState === 'playing');
    this.probeSprite.rotation = Math.sin(this.simTime * 1.4) * 0.14;

    // Dynamic events (only after tutorial or 3+ scans, and paused while modal is open)
    if (this.screenState === 'playing' && !this.modalPaused && (this.save.tutorialDone || this.save.totalSectorsCharted >= 3)) {
      if (this.burst.active) {
        this.burst.remainingSec -= dt;
        if (this.burst.remainingSec <= 0) {
          this.burst.active = false;
          this.burstCooldownSec = 24 + Math.random() * 14;
          this.ui.updateCosmicBurst(false, 0);
          this.refreshTelemetry();
        } else {
          this.ui.updateCosmicBurst(true, this.burst.remainingSec);
        }
      } else {
        this.burstCooldownSec -= dt;
        if (this.burstCooldownSec <= 0) {
          this.triggerCosmicBurst();
        }
      }

      this.rogueCooldownSec -= dt;
      if (this.rogueCooldownSec <= 0) {
        this.spawnRogueExoplanet();
        this.rogueCooldownSec = 22 + Math.random() * 14;
      }
    }

    // Update drifting Rogue Exoplanets
    for (let i = this.rogues.length - 1; i >= 0; i--) {
      const rogue = this.rogues[i];
      rogue.ageSec += dt;
      rogue.xNorm += rogue.vxNorm * dt;
      rogue.yNorm += rogue.vyNorm * dt;
      const sp = this.rogueSprites.get(rogue.id);
      if (sp) {
        const pos = this.klyToScreen(rogue.xNorm, rogue.yNorm);
        sp.setPosition(pos.x, pos.y);
        sp.rotation += dt * 0.6;
        sp.setAlpha(rogue.scanned ? 0.45 : 0.96);
      }
      if (rogue.ageSec >= rogue.maxAgeSec || Math.hypot(rogue.xNorm, rogue.yNorm) > 54) {
        sp?.destroy();
        this.rogueSprites.delete(rogue.id);
        this.rogues.splice(i, 1);
      }
    }

    // Update pulse rings
    for (let i = this.pulseRings.length - 1; i >= 0; i--) {
      const p = this.pulseRings[i];
      p.age += dt;
      if (p.age >= p.duration) {
        this.pulseRings.splice(i, 1);
      }
    }

    // Update floating labels
    for (let i = this.floatingLabels.length - 1; i >= 0; i--) {
      const fl = this.floatingLabels[i];
      fl.age += dt;
      const t = fl.age / fl.duration;
      fl.text.setY(fl.startY - t * 28);
      fl.text.setAlpha(Math.max(0, 1 - t * t));
      if (fl.age >= fl.duration) {
        fl.text.destroy();
        this.floatingLabels.splice(i, 1);
      }
    }

    this.drawFrameGraphics();
  }

  private drawFrameGraphics(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    // 1. Twinkling background stars
    this.bgStarGraphics.clear();
    for (const s of this.ambientStars) {
      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(this.simTime * s.speed + s.phase));
      this.bgStarGraphics.fillStyle(s.tint, alpha);
      this.bgStarGraphics.fillCircle(s.nx * w, s.ny * h, s.size);
    }

    // 2. Coordinate Radar Grid + Glowing Emerald Habitable Ring
    this.overlayGraphics.clear();

    // Emerging emerald ring intensity grows as habitable worlds are charted
    const ghzBaseAlpha = this.screenState === 'title' ? 0.52 : 0.34 + Math.min(0.42, this.save.habitableCharted * 0.055);
    const ghzPulse = ghzBaseAlpha + 0.08 * Math.sin(this.simTime * 1.6);
    this.ghzRingImage.setAlpha(ghzPulse);

    const innerR = (GHZ_INNER_KLY / MAX_GALAXY_KLY) * this.galaxyRadiusPx;
    const outerR = (GHZ_OUTER_KLY / MAX_GALAXY_KLY) * this.galaxyRadiusPx;

    // Crisp inner & outer emerald ring borders
    this.overlayGraphics.lineStyle(1.4, 0x34d399, Math.min(0.75, ghzPulse * 0.85));
    this.overlayGraphics.strokeCircle(this.cx, this.cy, innerR);
    this.overlayGraphics.strokeCircle(this.cx, this.cy, outerR);

    // Concentric kly radar circles
    this.overlayGraphics.lineStyle(1, 0x94a3b8, 0.18);
    for (const r of [10, 20, 30, 40, 50]) {
      this.overlayGraphics.strokeCircle(this.cx, this.cy, (r / MAX_GALAXY_KLY) * this.galaxyRadiusPx);
    }

    // 8 radial spokes
    this.overlayGraphics.lineStyle(1, 0x94a3b8, 0.11);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      this.overlayGraphics.beginPath();
      this.overlayGraphics.moveTo(this.cx, this.cy);
      this.overlayGraphics.lineTo(
        this.cx + Math.cos(a) * this.galaxyRadiusPx,
        this.cy + Math.sin(a) * this.galaxyRadiusPx
      );
      this.overlayGraphics.strokePath();
    }

    // Uncharted star system markers & charted core/rim indicators
    for (const sys of this.systems) {
      const pos = this.klyToScreen(Math.cos(sys.angleRad) * sys.radiusKly, Math.sin(sys.angleRad) * sys.radiusKly);
      if (!sys.charted) {
        const twinkle = 0.55 + 0.35 * Math.sin(this.simTime * 2.5 + sys.angleRad * 4);
        if (sys.isSol) {
          // Subtle golden-emerald beacon for Sol
          this.overlayGraphics.fillStyle(0xfef08a, twinkle);
          this.overlayGraphics.fillCircle(pos.x, pos.y, 4.2);
          this.overlayGraphics.lineStyle(1.2, 0x34d399, twinkle * 0.8);
          this.overlayGraphics.strokeCircle(pos.x, pos.y, 8 + Math.sin(this.simTime * 3) * 2);
        } else {
          this.overlayGraphics.fillStyle(0xe2e8f0, twinkle * 0.85);
          this.overlayGraphics.fillCircle(pos.x, pos.y, 2.7);
        }
      } else if (sys.zone !== 'habitable') {
        const color = sys.zone === 'core_sterilized' ? 0xfb7185 : 0x38bdf8;
        this.overlayGraphics.fillStyle(color, 0.9);
        this.overlayGraphics.fillCircle(pos.x, pos.y, 4);
        this.overlayGraphics.lineStyle(1.2, color, 0.55);
        this.overlayGraphics.strokeCircle(pos.x, pos.y, 7.5);
      } else {
        // Soft emerald halo around charted habitable world
        this.overlayGraphics.lineStyle(1.5, 0x34d399, 0.65);
        this.overlayGraphics.strokeCircle(pos.x, pos.y, Math.max(13, this.galaxyRadiusPx * 0.055));
      }
    }

    // Interferometer upgrade highlights for unscanned nurseries & rogues
    const hasInterferometer = this.save.upgrades.interferometer > 0;
    for (const nur of this.nurseries) {
      if (nur.scanned) continue;
      const pos = this.klyToScreen(Math.cos(nur.angleRad) * nur.radiusKly, Math.sin(nur.angleRad) * nur.radiusKly);
      const ringAlpha = hasInterferometer ? 0.65 : 0.25;
      this.overlayGraphics.lineStyle(1.3, 0xf472b6, ringAlpha);
      this.overlayGraphics.strokeCircle(pos.x, pos.y, 15 + Math.sin(this.simTime * 2.5) * 3);
    }

    // 3. FX Layer: Rogue trails, Cosmic Ray Burst zone, Pulse Rings, Scanner Reticle
    this.fxGraphics.clear();

    // Rogue exoplanet trajectory rings
    for (const rogue of this.rogues) {
      const pos = this.klyToScreen(rogue.xNorm, rogue.yNorm);
      const tail = this.klyToScreen(rogue.xNorm - rogue.vxNorm * 1.4, rogue.yNorm - rogue.vyNorm * 1.4);
      this.fxGraphics.lineStyle(2, 0xc084fc, 0.55);
      this.fxGraphics.beginPath();
      this.fxGraphics.moveTo(tail.x, tail.y);
      this.fxGraphics.lineTo(pos.x, pos.y);
      this.fxGraphics.strokePath();
      if (!rogue.scanned) {
        this.fxGraphics.lineStyle(1.5, 0xe879f9, hasInterferometer ? 0.9 : 0.65);
        this.fxGraphics.strokeCircle(pos.x, pos.y, 16 + Math.sin(this.simTime * 5) * 3);
      }
    }

    // Active Cosmic Ray Burst interference field
    if (this.burst.active) {
      const bPos = this.klyToScreen(this.burst.xNorm, this.burst.yNorm);
      const bRadPx = (this.burst.radiusKly / MAX_GALAXY_KLY) * this.galaxyRadiusPx;
      const pulse = 0.16 + 0.08 * Math.sin(this.simTime * 8);
      this.fxGraphics.fillStyle(0xf43f5e, pulse);
      this.fxGraphics.fillCircle(bPos.x, bPos.y, bRadPx);
      this.fxGraphics.lineStyle(2, 0xfb7185, 0.72);
      this.fxGraphics.strokeCircle(bPos.x, bPos.y, bRadPx);
    }

    // Expanding discovery & radar pulse rings
    for (const p of this.pulseRings) {
      const t = p.age / p.duration;
      const pos = this.klyToScreen(p.xNorm, p.yNorm);
      const r = 8 + t * p.maxRadiusPx;
      this.fxGraphics.lineStyle(p.lineWidth, p.color, Math.max(0, 1 - t));
      this.fxGraphics.strokeCircle(pos.x, pos.y, r);
    }

    // Scanner Reticle around probe during gameplay
    if (this.screenState === 'playing') {
      const probePos = this.klyToScreen(this.probeKlyX, this.probeKlyY);
      const reticlePx = (this.getScanRadiusKly() / MAX_GALAXY_KLY) * this.galaxyRadiusPx;
      const scrambled = this.isPointScrambled(this.probeKlyX, this.probeKlyY);
      const reticleColor = scrambled
        ? 0xf43f5e
        : this.lastSample.zone === 'habitable'
          ? 0x34d399
          : this.lastSample.zone === 'core_sterilized'
            ? 0xfb7185
            : 0x38bdf8;

      this.fxGraphics.lineStyle(1.8, reticleColor, 0.75);
      this.fxGraphics.strokeCircle(probePos.x, probePos.y, reticlePx);

      // Rotating subtle corner ticks on reticle
      for (let i = 0; i < 4; i++) {
        const a = this.simTime * 0.7 + (i * Math.PI) / 2;
        const x1 = probePos.x + Math.cos(a) * (reticlePx - 5);
        const y1 = probePos.y + Math.sin(a) * (reticlePx - 5);
        const x2 = probePos.x + Math.cos(a) * (reticlePx + 5);
        const y2 = probePos.y + Math.sin(a) * (reticlePx + 5);
        this.fxGraphics.beginPath();
        this.fxGraphics.moveTo(x1, y1);
        this.fxGraphics.lineTo(x2, y2);
        this.fxGraphics.strokePath();
      }
    }
  }

  public getPublicState() {
    return {
      screen: this.screenState,
      score: this.save.totalRpEarned,
      lives: 3,
      player: {
        x: Math.round(this.probeKlyX * 10) / 10,
        y: Math.round(this.probeKlyY * 10) / 10,
        radiusKly: Math.round(Math.hypot(this.probeKlyX, this.probeKlyY) * 10) / 10,
      },
      rp: this.save.rp,
      habitableCharted: this.save.habitableCharted,
      tutorialStep: this.tutorialStep,
      tutorialDone: this.save.tutorialDone,
      activeBurst: this.burst.active,
      earnedBadges: this.save.earnedBadges.length,
    };
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }
}
