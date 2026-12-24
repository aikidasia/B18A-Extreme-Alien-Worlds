import Phaser from 'phaser';
import {
  SPECTRAL_CLASSES,
  SPECTRAL_ORDER,
  getRankForSorted,
} from '../data/spectralData';
import type { AudioController } from '../systems/audioController';
import { createMiniBarcodeCanvas } from '../systems/spectrumRenderer';
import type {
  ConceptDialogPayload,
  GameRuntimeState,
  SaveProgress,
  SpectralClassId,
  StarInstanceData,
} from '../types';
import type { HudController } from '../ui/hudController';

interface ConveyorStarEntity {
  data: StarInstanceData;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  ring: Phaser.GameObjects.Arc;
  barcodeImg: Phaser.GameObjects.Image;
  tempLabel: Phaser.GameObjects.Text;
  /** Normalized progress along the conveyor [0..1] */
  t: number;
  dragging: boolean;
  sortAnim: boolean;
  pulsePhase: number;
}

interface GateEntity {
  id: SpectralClassId;
  container: Phaser.GameObjects.Container;
  padImg: Phaser.GameObjects.Image;
  rimGlow: Phaser.GameObjects.Arc;
  letterText: Phaser.GameObjects.Text;
  tempText: Phaser.GameObjects.Text;
  hitZone: Phaser.GameObjects.Zone;
  x: number;
  y: number;
  radius: number;
}

const COMPACT_TEMP_HINT: Record<SpectralClassId, string> = {
  O: '>30k K',
  B: '10–30k K',
  A: '7.5–10k',
  F: '6–7.5k',
  G: '5.2–6k',
  K: '3.7–5.2k',
  M: '<3.7k K',
};

/** Curated opening sequence so K-12 learners meet contrasting classes step by step */
const CURATED_SEQUENCE: SpectralClassId[] = [
  'G', // 1. Familiar Sun-like anchor
  'A', // 2. Peak Hydrogen Balmer lines
  'M', // 3. Broad Titanium-Oxide bands
  'O', // 4. Blazing 3-million-year blue supergiant
  'K', // 5. Long-lived 20–50 billion-year orange dwarf
  'B', // 6. Blue-white neutral helium
  'F', // 7. Yellow-white ionized calcium
];

export class ObservatoryScene extends Phaser.Scene {
  private hud!: HudController;
  private audio!: AudioController;
  private progress!: SaveProgress;
  private onSaveNeeded!: (p: SaveProgress) => void;

  private bgImage!: Phaser.GameObjects.Image;
  private starfieldGfx!: Phaser.GameObjects.Graphics;
  private conveyorGfx!: Phaser.GameObjects.Graphics;
  private beamGfx!: Phaser.GameObjects.Graphics;

  private bgStars: Array<{ x: number; y: number; r: number; phase: number; alpha: number }> = [];
  private gates: GateEntity[] = [];
  private activeStars: ConveyorStarEntity[] = [];
  private selectedStar: ConveyorStarEntity | null = null;
  private draggedStar: ConveyorStarEntity | null = null;

  private screenMode: 'title' | 'playing' | 'gameover' = 'title';
  private score = 0;
  private sortedCount = 0;
  private streak = 0;
  private userPaused = false;
  private modalPaused = false;
  private tipPauseRemaining = 0;

  private spawnTimer = 0;
  private nextUid = 1;
  private spawnIndex = 0;
  private chevronOffset = 0;
  private elapsedTime = 0;
  private unlockedSet = new Set<SpectralClassId>();
  private seenConcepts = new Set<string>();
  private lastRankLevel = 1;

  // Responsive layout bounds
  private trackLeft = 80;
  private trackRight = 1200;
  private trackY = 230;
  private trackHeight = 112;
  private starScale = 0.34;
  private hoveredGateId: SpectralClassId | null = null;

  private resizeHandler?: () => void;
  private keyDownHandler?: (ev: KeyboardEvent) => void;

  constructor() {
    super({ key: 'ObservatoryScene' });
  }

  public configure(deps: {
    hud: HudController;
    audio: AudioController;
    progress: SaveProgress;
    onSaveNeeded: (p: SaveProgress) => void;
  }): void {
    this.hud = deps.hud;
    this.audio = deps.audio;
    this.progress = deps.progress;
    this.onSaveNeeded = deps.onSaveNeeded;
  }

  public preload(): void {
    this.load.image('observatory_bg', 'assets/backgrounds/observatory_bg.png');
    this.load.image('spectral_gate', 'assets/sprites/spectral_gate.png');
    for (const id of SPECTRAL_ORDER) {
      this.load.image(`star_${id}`, `assets/sprites/star_${id}.png`);
    }
  }

  public create(): void {
    // Reset singleton scene state cleanly
    this.gates = [];
    this.activeStars = [];
    this.selectedStar = null;
    this.draggedStar = null;
    this.screenMode = 'title';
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

    // Generate mini barcode textures once globally
    for (const id of SPECTRAL_ORDER) {
      const texKey = `barcode_mini_${id}`;
      if (!this.textures.exists(texKey)) {
        const canvas = createMiniBarcodeCanvas(id);
        this.textures.addCanvas(texKey, canvas);
      }
    }

    // 1. Deep-space observatory backdrop
    this.bgImage = this.add.image(0, 0, 'observatory_bg').setOrigin(0.5, 0.5).setDepth(0);

    // 2. Twinkling background starfield
    this.bgStars = [];
    for (let i = 0; i < 64; i++) {
      this.bgStars.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.8 + Math.random() * 1.7,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.25 + Math.random() * 0.55,
      });
    }
    this.starfieldGfx = this.add.graphics().setDepth(1);

    // 3. Conveyor track & light-beam graphics
    this.conveyorGfx = this.add.graphics().setDepth(3);
    this.beamGfx = this.add.graphics().setDepth(14);

    // 4. Create the 7 O-B-A-F-G-K-M spectrometer gates
    this.createGates();

    // 5. Pointer drag handling across the whole canvas
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.draggedStar || !this.draggedStar.dragging) return;
      this.draggedStar.container.setPosition(pointer.x, pointer.y);
      this.hoveredGateId = this.findNearestGate(pointer.x, pointer.y)?.id ?? null;
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (!this.draggedStar || !this.draggedStar.dragging) return;
      const star = this.draggedStar;
      star.dragging = false;
      this.draggedStar = null;
      this.hoveredGateId = null;

      const gate = this.findNearestGate(pointer.x, pointer.y);
      if (gate) {
        this.attemptSort(star, gate);
      } else {
        // Snap smoothly back onto conveyor track
        this.snapStarToTrack(star);
      }
    });

    // 6. Keyboard shortcuts for desktop accessibility (O, B, A, F, G, K, M or 1-7)
    this.keyDownHandler = (ev: KeyboardEvent) => {
      if (this.screenMode !== 'playing') return;
      if (this.hud.isModalOpen()) {
        if (ev.key === 'Enter' || ev.key === 'Escape' || ev.key === ' ') {
          this.hud.dismissAnyModal();
        }
        return;
      }
      const key = ev.key.toUpperCase();
      if (key === ' ') {
        ev.preventDefault();
        this.toggleUserPause();
        return;
      }
      const letterIdx = SPECTRAL_ORDER.indexOf(key as SpectralClassId);
      if (letterIdx >= 0) {
        this.sortSelectedInto(SPECTRAL_ORDER[letterIdx]);
        return;
      }
      const numIdx = Number(key) - 1;
      if (numIdx >= 0 && numIdx < SPECTRAL_ORDER.length) {
        this.sortSelectedInto(SPECTRAL_ORDER[numIdx]);
      }
    };
    window.addEventListener('keydown', this.keyDownHandler);

    // 7. Initial layout + resize subscription
    this.resizeHandler = () => this.layoutScene();
    this.scale.on('resize', this.resizeHandler);
    this.layoutScene();

    // Clean up listeners on scene shutdown
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      if (this.keyDownHandler) {
        window.removeEventListener('keydown', this.keyDownHandler);
      }
    });

    // Spawn a couple of ambient preview stars drifting on the title screen
    this.spawnStar('O', 0.25);
    this.spawnStar('G', 0.55);
    this.spawnStar('M', 0.82);
  }

  private createGates(): void {
    for (const id of SPECTRAL_ORDER) {
      const spec = SPECTRAL_CLASSES[id];
      const container = this.add.container(0, 0).setDepth(6);

      const rimGlow = this.add.circle(0, 0, 44, spec.colorNum, 0.16);
      rimGlow.setStrokeStyle(3, spec.colorNum, 0.92);

      const padImg = this.add.image(0, 0, 'spectral_gate').setOrigin(0.5, 0.5);

      const letterText = this.add
        .text(0, -3, id, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '28px',
          fontStyle: 'bold',
          color: spec.colorHex,
          stroke: '#040817',
          strokeThickness: 6,
        })
        .setOrigin(0.5, 0.5);

      const tempText = this.add
        .text(0, 48, COMPACT_TEMP_HINT[id], {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#dcebff',
          backgroundColor: 'rgba(8, 14, 34, 0.84)',
          padding: { x: 5, y: 2 },
        })
        .setOrigin(0.5, 0.5);

      const hitZone = this.add.zone(0, 0, 96, 108).setInteractive({ useHandCursor: true });
      hitZone.on('pointerdown', () => {
        if (this.screenMode !== 'playing' || this.hud.isModalOpen()) return;
        this.sortSelectedInto(id);
      });
      hitZone.on('pointerover', () => {
        if (this.screenMode === 'playing') {
          this.hoveredGateId = id;
        }
      });
      hitZone.on('pointerout', () => {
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
        radius: 44,
      });
    }
  }

  private layoutScene(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    // Cover-scale deep-space backdrop
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    const isPortrait = w < 620;
    const isShort = h < 480;

    const topSafe = isShort ? 52 : isPortrait ? 132 : 66;
    const bottomSafe = isShort ? 104 : isPortrait ? 248 : 138;
    const usableH = Math.max(160, h - topSafe - bottomSafe);

    // Conveyor band sits in the upper portion of usable space
    this.trackLeft = Math.max(36, w * 0.05);
    this.trackRight = Math.min(w - 36, w * 0.95);
    this.trackY = topSafe + usableH * (isPortrait ? 0.19 : 0.31);
    this.trackHeight = Math.max(72, Math.min(122, usableH * (isPortrait ? 0.25 : 0.34)));
    this.starScale = Math.max(0.22, Math.min(0.38, (this.trackHeight * 0.72) / 216));

    // Layout the 7 OBAFGKM gates in the lower portion of usable space
    if (isPortrait) {
      // 2 clean rows: 4 gates on top (O B A F), 3 gates on bottom (G K M)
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
        const gx = padX + (idx / (count - 1)) * span;
        const gy = isTop ? row1Y : row2Y;
        this.positionGate(gate, gx, gy, maxRadius);
      });
    } else {
      // Single sleek horizontal row of 7 gates
      const gateY = topSafe + usableH * 0.76;
      const availW = w - 64;
      const maxRadius = Math.min(46, availW / 16.2, usableH * 0.2);
      const stepX = availW / 7;
      const startX = 32 + stepX * 0.5;

      this.gates.forEach((gate, i) => {
        this.positionGate(gate, startX + i * stepX, gateY, maxRadius);
      });
    }

    // Reposition active stars along updated track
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

  private positionGate(gate: GateEntity, x: number, y: number, radius: number): void {
    gate.x = x;
    gate.y = y;
    gate.radius = radius;
    gate.container.setPosition(x, y);
    gate.rimGlow.setRadius(radius + 4);
    const padScale = (radius * 2.08) / 246;
    gate.padImg.setScale(padScale);
    gate.letterText.setFontSize(`${Math.round(Math.max(18, radius * 0.64))}px`);
    gate.tempText.setY(radius + 14);
    gate.tempText.setFontSize(`${Math.round(Math.max(10, Math.min(13, radius * 0.29)))}px`);
    gate.hitZone.setSize(Math.max(56, radius * 2.3), Math.max(60, radius * 2.5));
  }

  public startShift(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playClick();

    // Clear title-screen preview stars
    for (const s of this.activeStars) {
      s.container.destroy();
    }
    this.activeStars = [];
    this.selectedStar = null;
    this.draggedStar = null;

    this.screenMode = 'playing';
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

    // Spawn the very first tutorial star (G-type Sun-like) near the left-center
    const first = this.spawnStar('G', 0.2);
    this.selectStar(first, false);

    // Interactive onboarding tutorial on first shift
    this.triggerConceptOnce({
      id: 'tutorial_welcome',
      badge: 'Interactive Tutorial · Step 1',
      title: 'Welcome, Stellar Spectroscopist!',
      body:
        'Each glowing star on the conveyor has a rainbow Absorption Barcode in the Spectrometer below. Dark lines in the rainbow act like chemical fingerprints, revealing the star’s temperature and class from O (hottest blue) to M (coolest red).',
      callout:
        'Try sorting your first star! It is a golden ~5,780 K Sun-like star. Click the G gate (or drag the star into G) to unlock its Goldilocks habitable zone!',
      buttonLabel: 'Start Classifying!',
    });
  }

  public toggleUserPause(): void {
    if (this.screenMode !== 'playing') return;
    this.userPaused = !this.userPaused;
    this.hud.setPauseLabel(this.userPaused);
  }

  public setModalPaused(paused: boolean): void {
    this.modalPaused = paused;
  }

  private isConveyorPaused(): boolean {
    return this.userPaused || this.modalPaused || this.tipPauseRemaining > 0;
  }

  private spawnStar(forcedClass?: SpectralClassId, initialT = 0.02): ConveyorStarEntity {
    let spectralClass: SpectralClassId;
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
      spec.tempMinK + Math.random() * (spec.tempMaxK - spec.tempMinK),
    );
    const nameBase = spec.sampleNames[this.nextUid % spec.sampleNames.length];
    const data: StarInstanceData = {
      uid: this.nextUid++,
      spectralClass,
      name: `${nameBase}`,
      tempK,
      luminosityText: spec.luminosityLabel,
      jitterSeed: this.nextUid,
    };

    const container = this.add.container(0, this.trackY).setDepth(10);
    const ring = this.add.circle(0, 0, this.trackHeight * 0.34, spec.colorNum, 0.08);
    ring.setStrokeStyle(2.5, 0x5ee7ff, 0);

    const sprite = this.add.image(0, 0, spec.spriteKey).setScale(this.starScale);

    const miniW = Math.max(54, Math.min(82, this.trackHeight * 0.74));
    const barcodeImg = this.add
      .image(0, this.trackHeight * 0.37, `barcode_mini_${spectralClass}`)
      .setDisplaySize(miniW, miniW * 0.22);

    const tempLabel = this.add
      .text(0, this.trackHeight * 0.55, `${tempK.toLocaleString()} K`, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#eef5ff',
        backgroundColor: 'rgba(6, 10, 26, 0.85)',
        padding: { x: 5, y: 1 },
      })
      .setOrigin(0.5, 0.5);

    container.add([ring, sprite, barcodeImg, tempLabel]);

    const hitRadius = Math.max(36, this.trackHeight * 0.42);
    container.setSize(hitRadius * 2, hitRadius * 2);
    container.setInteractive({ useHandCursor: true });

    const entity: ConveyorStarEntity = {
      data,
      container,
      sprite,
      ring,
      barcodeImg,
      tempLabel,
      t: initialT,
      dragging: false,
      sortAnim: false,
      pulsePhase: Math.random() * Math.PI * 2,
    };

    container.on('pointerdown', () => {
      if (this.screenMode !== 'playing' || this.hud.isModalOpen() || entity.sortAnim) return;
      this.selectStar(entity, true);
      entity.dragging = true;
      this.draggedStar = entity;
      container.setDepth(16);
    });

    this.snapStarToTrack(entity);
    this.activeStars.push(entity);

    // Trigger K-12 concept popups the first time key spectral classes appear
    if (this.screenMode === 'playing') {
      this.maybeTriggerClassIntro(spectralClass);
    }

    return entity;
  }

  private maybeTriggerClassIntro(id: SpectralClassId): void {
    const spec = SPECTRAL_CLASSES[id];
    const introMap: Partial<Record<SpectralClassId, ConceptDialogPayload>> = {
      A: {
        id: 'intro_A_balmer',
        badge: 'New Spectral Clue · Hydrogen Balmer Peak',
        title: 'Spot the 4 Bold Hydrogen Balmer Lines!',
        body: spec.plainExplanation,
        callout: spec.realWorldFact,
      },
      M: {
        id: 'intro_M_tio',
        badge: 'New Spectral Clue · Molecular Bands',
        title: 'Red Dwarfs & Titanium-Oxide (TiO) Bands',
        body: spec.plainExplanation,
        callout: spec.realWorldFact,
      },
      O: {
        id: 'intro_O_supergiant',
        badge: 'Extreme Star · 3-Million-Year Lifespan',
        title: 'Blazing Blue O-Type Supergiants',
        body: spec.plainExplanation,
        callout: spec.realWorldFact,
      },
      K: {
        id: 'intro_K_dwarf',
        badge: 'Long-Lived Goldilocks Star',
        title: 'K-Type Orange Dwarfs (20–50 Billion Years)',
        body: spec.plainExplanation,
        callout: spec.realWorldFact,
      },
      B: {
        id: 'intro_B_helium',
        badge: 'Hot Blue-White Beacon',
        title: 'B-Type Stars & Neutral Helium',
        body: spec.plainExplanation,
        callout: spec.realWorldFact,
      },
      F: {
        id: 'intro_F_calcium',
        badge: 'Completing OBAFGKM',
        title: 'F-Type Yellow-White Stars',
        body: spec.plainExplanation,
        callout: spec.realWorldFact,
      },
    };
    const payload = introMap[id];
    if (payload) {
      this.triggerConceptOnce(payload);
    }
  }

  private triggerConceptOnce(payload: ConceptDialogPayload): void {
    if (this.seenConcepts.has(payload.id)) return;
    this.seenConcepts.add(payload.id);
    this.syncProgress();
    this.hud.enqueueConcept(payload);
  }

  private snapStarToTrack(star: ConveyorStarEntity): void {
    const x = this.trackLeft + star.t * (this.trackRight - this.trackLeft);
    star.container.setPosition(x, this.trackY);
    star.container.setDepth(star === this.selectedStar ? 12 : 10);
  }

  private selectStar(star: ConveyorStarEntity | null, playAudio: boolean): void {
    if (this.selectedStar && this.selectedStar !== star) {
      this.selectedStar.ring.setStrokeStyle(2.5, 0x5ee7ff, 0);
      this.selectedStar.container.setDepth(10);
    }
    this.selectedStar = star;
    if (star) {
      star.ring.setStrokeStyle(3, 0x5ee7ff, 0.95);
      star.container.setDepth(12);
      this.hud.updateInspector(star.data);
      if (playAudio) {
        this.audio.playScan();
      }
    } else {
      this.hud.updateInspector(null);
    }
  }

  private findNearestGate(x: number, y: number): GateEntity | null {
    let best: GateEntity | null = null;
    let bestDist = Infinity;
    for (const gate of this.gates) {
      const dist = Phaser.Math.Distance.Between(x, y, gate.x, gate.y);
      if (dist <= gate.radius * 1.55 && dist < bestDist) {
        best = gate;
        bestDist = dist;
      }
    }
    return best;
  }

  public sortSelectedInto(gateClass: SpectralClassId): boolean {
    if (this.screenMode !== 'playing') return false;
    const star = this.selectedStar ?? this.activeStars.find((s) => !s.sortAnim) ?? null;
    if (!star) return false;
    const gate = this.gates.find((g) => g.id === gateClass);
    if (!gate) return false;
    return this.attemptSort(star, gate);
  }

  private attemptSort(star: ConveyorStarEntity, gate: GateEntity): boolean {
    if (star.sortAnim) return false;

    if (star.data.spectralClass === gate.id) {
      this.handleCorrectSort(star, gate);
      return true;
    } else {
      this.handleMisplacedSort(star, gate);
      return false;
    }
  }

  private handleCorrectSort(star: ConveyorStarEntity, gate: GateEntity): void {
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

    // Radiant light-pulse effect from star to gate
    this.spawnSortLightPulse(star.container.x, star.container.y, gate.x, gate.y, spec.colorNum);

    // Animate star gliding smoothly into the spectrometer gate
    this.tweens.add({
      targets: star.container,
      x: gate.x,
      y: gate.y,
      scaleX: 0.2,
      scaleY: 0.2,
      alpha: 0,
      duration: 320,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        const idx = this.activeStars.indexOf(star);
        if (idx >= 0) this.activeStars.splice(idx, 1);
        star.container.destroy();
        this.ensureSelectedStar();
      },
    });

    // Gate luminous pulse
    this.tweens.add({
      targets: gate.container,
      scaleX: 1.15,
      scaleY: 1.15,
      duration: 160,
      yoyo: true,
      ease: 'Sine.easeOut',
    });

    this.hud.updateStats(this.score, this.sortedCount, Array.from(this.unlockedSet));
    this.hud.showDiscoveryToast(gate.id, star.data.name, isNewClass);

    // Check for Goldilocks concept explanation after first successful sort
    if (this.sortedCount === 1) {
      this.triggerConceptOnce({
        id: 'concept_goldilocks',
        badge: 'Discovery Unlocked · Habitable Zone',
        title: 'What Is the Goldilocks Zone?',
        body:
          'Every time you classify a star, our observatory calculates its Goldilocks (Habitable) Zone—the orbital ring where a planet is neither too hot nor too cold for liquid water!',
        callout:
          'Hot blue stars push their Goldilocks zone hundreds of AU away, while cool red M-dwarfs pull it in super close (0.04–0.18 AU). Check the Star Catalog anytime to inspect your unlocked exoplanets!',
      });
    }

    // Check for Spectroscopist Rank / Tool unlock!
    if (rank.level > this.lastRankLevel) {
      this.lastRankLevel = rank.level;
      this.audio.playUnlock();
      this.triggerConceptOnce({
        id: `rank_unlock_${rank.level}`,
        badge: `Promotion · Rank ${rank.level}`,
        title: `Rank Up: ${rank.title}!`,
        body: `You unlocked a real observatory tool: ${rank.toolName}.`,
        callout: rank.toolDescription,
        buttonLabel: 'Awesome!',
      });
    }

    this.syncProgress();

    // Ensure there is always a star ready to inspect
    if (this.activeStars.filter((s) => !s.sortAnim).length === 0) {
      const nextStar = this.spawnStar(undefined, 0.08);
      this.selectStar(nextStar, false);
    }
  }

  private handleMisplacedSort(star: ConveyorStarEntity, gate: GateEntity): void {
    this.streak = 0;
    this.tipPauseRemaining = 2.0; // Brief, gentle pause without harsh penalties
    this.audio.playTip();

    // Snap star gently back to conveyor and give a warm amber pulse
    this.snapStarToTrack(star);
    this.selectStar(star, false);

    this.tweens.add({
      targets: gate.container,
      x: gate.x + 5,
      duration: 60,
      yoyo: true,
      repeat: 2,
      onComplete: () => gate.container.setX(gate.x),
    });

    const amberRing = this.add
      .circle(star.container.x, star.container.y, this.trackHeight * 0.36, 0xffb347, 0.2)
      .setStrokeStyle(3, 0xffb347, 0.95)
      .setDepth(15);
    this.tweens.add({
      targets: amberRing,
      scaleX: 1.5,
      scaleY: 1.5,
      alpha: 0,
      duration: 550,
      onComplete: () => amberRing.destroy(),
    });

    this.hud.showCoachingTip(star.data, gate.id);
  }

  private spawnSortLightPulse(
    sx: number,
    sy: number,
    gx: number,
    gy: number,
    colorNum: number,
  ): void {
    // Expanding shockwave ring at gate
    const ring = this.add.circle(gx, gy, 24, colorNum, 0.28).setStrokeStyle(4, 0xffffff, 0.95).setDepth(15);
    this.tweens.add({
      targets: ring,
      scaleX: 3.1,
      scaleY: 3.1,
      alpha: 0,
      duration: 520,
      ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy(),
    });

    // Radiant light sparkles
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2 + Math.random() * 0.3;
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
        ease: 'Quad.easeOut',
        onComplete: () => dot.destroy(),
      });
    }

    // Brief glowing transfer beam
    const beam = this.add.graphics().setDepth(14);
    beam.lineStyle(5, colorNum, 0.85);
    beam.lineBetween(sx, sy, gx, gy);
    beam.lineStyle(2, 0xffffff, 0.9);
    beam.lineBetween(sx, sy, gx, gy);
    this.tweens.add({
      targets: beam,
      alpha: 0,
      duration: 340,
      onComplete: () => beam.destroy(),
    });
  }

  private ensureSelectedStar(): void {
    if (this.selectedStar && !this.selectedStar.sortAnim && this.activeStars.includes(this.selectedStar)) {
      return;
    }
    // Auto-select the star furthest along the conveyor (lead star)
    const candidates = this.activeStars.filter((s) => !s.sortAnim);
    if (candidates.length === 0) {
      this.selectStar(null, false);
      return;
    }
    candidates.sort((a, b) => b.t - a.t);
    this.selectStar(candidates[0], false);
  }

  private syncProgress(): void {
    this.progress = {
      schemaVersion: 1,
      highScore: Math.max(this.progress?.highScore ?? 0, this.score),
      totalSorted: Math.max(this.progress?.totalSorted ?? 0, this.sortedCount),
      unlockedClasses: Array.from(this.unlockedSet),
      seenConcepts: Array.from(this.seenConcepts),
    };
    this.onSaveNeeded(this.progress);
  }

  public getProgressSnapshot(): SaveProgress {
    return {
      schemaVersion: 1,
      highScore: Math.max(this.progress?.highScore ?? 0, this.score),
      totalSorted: Math.max(this.progress?.totalSorted ?? 0, this.sortedCount),
      unlockedClasses: Array.from(this.unlockedSet),
      seenConcepts: Array.from(this.seenConcepts),
    };
  }

  public getRuntimeState(): GameRuntimeState {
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
        y: sel ? Math.round(sel.container.y) : Math.round(this.trackY),
      },
    };
  }

  public stepSimulation(dtSec: number): void {
    const dt = Math.min(0.1, Math.max(0, dtSec));
    this.elapsedTime += dt;

    // Twinkling background stars
    this.drawStarfield();

    if (this.tipPauseRemaining > 0) {
      this.tipPauseRemaining = Math.max(0, this.tipPauseRemaining - dt);
    }

    const moving = this.screenMode === 'title' || (this.screenMode === 'playing' && !this.isConveyorPaused());

    if (moving) {
      this.chevronOffset = (this.chevronOffset + dt * 42) % 44;

      // Gentle conveyor speed: comfortable for K-12 reading & inspection
      const speedNorm = this.screenMode === 'title' ? 0.032 : Math.min(0.056, 0.03 + this.sortedCount * 0.0012);

      for (const star of this.activeStars) {
        if (star.sortAnim) continue;
        star.pulsePhase += dt * 2.4;
        const pulse = 1 + Math.sin(star.pulsePhase) * 0.035;
        star.sprite.setScale(this.starScale * pulse);
        star.sprite.rotation += dt * 0.18;

        if (!star.dragging) {
          star.t += speedNorm * dt;
          if (star.t > 0.96) {
            // Gently loop unsorted star back to intake portal (zero harsh penalty!)
            star.t = 0.02;
          }
          this.snapStarToTrack(star);
        }
      }

      if (this.screenMode === 'playing') {
        const liveStars = this.activeStars.filter((s) => !s.sortAnim);
        this.spawnTimer += dt;
        const maxOnBelt = this.sortedCount < 3 ? 2 : 3;
        const interval = this.sortedCount < 3 ? 5.2 : 4.2;
        const leftMostT = liveStars.reduce((min, s) => Math.min(min, s.t), 1);

        if (liveStars.length === 0 || (liveStars.length < maxOnBelt && this.spawnTimer >= interval && leftMostT > 0.24)) {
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

  public update(_time: number, delta: number): void {
    this.stepSimulation(delta / 1000);
  }

  private drawStarfield(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    this.starfieldGfx.clear();
    for (const s of this.bgStars) {
      const a = s.alpha * (0.65 + 0.35 * Math.sin(this.elapsedTime * 1.8 + s.phase));
      this.starfieldGfx.fillStyle(0xd9ecff, a);
      this.starfieldGfx.fillCircle(s.x * w, s.y * h, s.r);
    }
  }

  private drawConveyor(): void {
    const g = this.conveyorGfx;
    g.clear();

    const x0 = this.trackLeft - 18;
    const width = this.trackRight - this.trackLeft + 36;
    const y0 = this.trackY - this.trackHeight * 0.5;
    const h = this.trackHeight;

    // Recessed sleek optical track bed
    g.fillStyle(0x0a1330, 0.72);
    g.fillRoundedRect(x0, y0, width, h, 18);

    // Subtle glowing top and bottom rails
    const railColor = this.tipPauseRemaining > 0 ? 0xffb347 : 0x4cc9ff;
    g.lineStyle(2, railColor, 0.55);
    g.strokeRoundedRect(x0, y0, width, h, 18);

    // Animated directional chevrons along the conveyor center
    g.lineStyle(2, railColor, 0.22);
    const cy = this.trackY;
    for (let cx = x0 + 26 + this.chevronOffset; cx < x0 + width - 22; cx += 44) {
      g.beginPath();
      g.moveTo(cx - 8, cy - 14);
      g.lineTo(cx + 6, cy);
      g.lineTo(cx - 8, cy + 14);
      g.strokePath();
    }

    // Intake & loop portal glow caps
    g.fillStyle(0x5ee7ff, 0.22);
    g.fillRoundedRect(x0 + 2, y0 + 8, 8, h - 16, 4);
    g.fillRoundedRect(x0 + width - 10, y0 + 8, 8, h - 16, 4);
  }

  private drawDragBeam(): void {
    const g = this.beamGfx;
    g.clear();
    if (!this.draggedStar || !this.draggedStar.dragging) return;
    const spec = SPECTRAL_CLASSES[this.draggedStar.data.spectralClass];
    const originX = this.trackLeft + this.draggedStar.t * (this.trackRight - this.trackLeft);
    g.lineStyle(3, spec.colorNum, 0.45);
    g.lineBetween(originX, this.trackY, this.draggedStar.container.x, this.draggedStar.container.y);
  }

  private updateGateHighlights(): void {
    for (const gate of this.gates) {
      const spec = SPECTRAL_CLASSES[gate.id];
      const hovered = this.hoveredGateId === gate.id;
      const unlocked = this.unlockedSet.has(gate.id);
      gate.rimGlow.setFillStyle(spec.colorNum, hovered ? 0.38 : unlocked ? 0.2 : 0.1);
      gate.rimGlow.setStrokeStyle(hovered ? 4.5 : 2.5, spec.colorNum, hovered ? 1 : 0.85);
    }
  }
}
