import Phaser from 'phaser';
import {
  BINS,
  EXOPLANET_CARDS,
  FIELD_GUIDES,
  SHIFTS,
  getMisSortHint,
} from '../data/catalogData';
import { soundManager } from '../audio/soundManager';
import { getSave, persistSave } from '../storage/saveManager';
import type {
  BinConfig,
  BinId,
  ExoplanetCardData,
  GameStateSnapshot,
  ShiftConfig,
  StampType,
} from '../types';

export interface SceneHooks {
  onStateChanged: (state: GameStateSnapshot) => void;
  onToast: (message: string, kind: 'success' | 'hint', durationMs?: number) => void;
  onShowTutorial: () => void;
  onShowNewGuide: (guideId: string, shiftTitle: string, onContinue: () => void) => void;
  onShiftComplete: (summary: {
    shiftNumber: number;
    score: number;
    accuracy: number;
    curatedInShift: number;
    newlyEarnedBadges: string[];
  }) => void;
  onToggleFieldGuide: () => void;
}

interface CardEntity {
  data: ExoplanetCardData;
  container: Phaser.GameObjects.Container;
  bgGfx: Phaser.GameObjects.Graphics;
  stampContainer: Phaser.GameObjects.Container;
  stampType: StampType;
  isDragging: boolean;
  isRouting: boolean;
  beltX: number;
  targetBeltY: number;
}

interface BinEntity {
  config: BinConfig;
  index: number;
  container: Phaser.GameObjects.Container;
  bgGfx: Phaser.GameObjects.Graphics;
  badgeSprite: Phaser.GameObjects.Image;
  titleText: Phaser.GameObjects.Text;
  subText: Phaser.GameObjects.Text;
  keyBadgeText: Phaser.GameObjects.Text;
  rect: Phaser.Geom.Rectangle;
}

interface StarMote {
  sprite: Phaser.GameObjects.Arc;
  baseAlpha: number;
  phase: number;
  speed: number;
}

export class ArchiveScene extends Phaser.Scene {
  private hooks!: SceneHooks;

  // Visual layers
  private deskBg!: Phaser.GameObjects.Image;
  private beltTile!: Phaser.GameObjects.TileSprite;
  private gateGfx!: Phaser.GameObjects.Graphics;
  private gateLamp!: Phaser.GameObjects.Arc;
  private gateLabel!: Phaser.GameObjects.Text;
  private stampSprite!: Phaser.GameObjects.Image;
  private starMotes: StarMote[] = [];

  // Entities
  private cards: CardEntity[] = [];
  private bins: BinEntity[] = [];
  private activeCard: CardEntity | null = null;

  // Layout metrics
  private viewW = 1280;
  private viewH = 720;
  private beltY = 230;
  private beltH = 176;
  private beltLeftX = 0;
  private gateStopX = 960;
  private cardW = 248;
  private cardH = 142;

  // Game state
  private screenMode: 'title' | 'playing' | 'gameover' = 'title';
  private currentShift: ShiftConfig = SHIFTS[0];
  private spawnQueue: string[] = [];
  private spawnCooldown = 0;
  private score = 0;
  private shiftSorted = 0;
  private shiftAttempts = 0;
  private shiftCorrect = 0;
  private beltPaused = false;
  private modalPaused = false;
  private tickAccum = 0;
  private beltSpeed = 62; // gentle, relaxed px/sec

  // Key bindings
  private keyHandlersBound = false;

  constructor() {
    super({ key: 'ArchiveScene' });
  }

  public setHooks(hooks: SceneHooks): void {
    this.hooks = hooks;
  }

  public preload(): void {
    this.load.image('archive_desk', 'assets/backgrounds/archive_desk.png');
    this.load.image('conveyor_track', 'assets/backgrounds/conveyor_track.png');
    this.load.image('ink_stamp', 'assets/sprites/ink_stamp.png');
    this.load.image('badge_space', 'assets/sprites/badge_space.png');
    this.load.image('badge_ground', 'assets/sprites/badge_ground.png');
    this.load.image('badge_catalog', 'assets/sprites/badge_catalog.png');
    this.load.image('badge_star_reject', 'assets/sprites/badge_star_reject.png');
  }

  public create(): void {
    // Reset per-run state cleanly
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

    // 1. Background observatory desk
    this.deskBg = this.add.image(this.viewW / 2, this.viewH / 2, 'archive_desk').setDepth(0);

    // 2. Subtle ambient starlight motes
    for (let i = 0; i < 24; i++) {
      const mote = this.add
        .circle(
          Phaser.Math.Between(20, Math.max(40, this.viewW - 20)),
          Phaser.Math.Between(20, Math.max(40, this.viewH - 20)),
          Phaser.Math.FloatBetween(1.1, 2.4),
          0xf7e5b4,
          0.35,
        )
        .setDepth(1);
      this.starMotes.push({
        sprite: mote,
        baseAlpha: Phaser.Math.FloatBetween(0.15, 0.48),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
        speed: Phaser.Math.FloatBetween(0.7, 1.8),
      });
    }

    // 3. Hardware-repeating Conveyor Belt TileSprite
    this.beltTile = this.add
      .tileSprite(this.viewW / 2, this.beltY, this.viewW, this.beltH, 'conveyor_track')
      .setDepth(2);

    // 4. Brass Inspection Gate Stopper
    this.gateGfx = this.add.graphics().setDepth(4);
    this.gateLamp = this.add.circle(0, 0, 7, 0x5cd1be, 1).setDepth(5);
    this.gateLabel = this.add
      .text(0, 0, 'GATE', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#f0d290',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(5);

    // 5. Floating Ink Stamp tool visual (swoops down on stamp action!)
    this.stampSprite = this.add
      .image(0, 0, 'ink_stamp')
      .setDepth(30)
      .setVisible(false)
      .setScale(0.32);

    // Drag events
    this.input.on('dragstart', this.onCardDragStart, this);
    this.input.on('drag', this.onCardDrag, this);
    this.input.on('dragend', this.onCardDragEnd, this);

    // Keyboard shortcuts
    this.bindKeyboard();

    // Responsive resize
    this.layout(this.viewW, this.viewH);
    this.scale.on('resize', this.handleResize, this);

    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
      this.input.off('dragstart', this.onCardDragStart, this);
      this.input.off('drag', this.onCardDrag, this);
      this.input.off('dragend', this.onCardDragEnd, this);
    });

    // Spawn gentle decorative preview cards behind title screen
    this.startTitlePreview();
    this.emitState();
  }

  private bindKeyboard(): void {
    if (this.keyHandlersBound || !this.input.keyboard) return;
    this.keyHandlersBound = true;

    this.input.keyboard.on('keydown', (ev: KeyboardEvent) => {
      if (this.screenMode !== 'playing') return;

      if (ev.code === 'KeyG') {
        soundManager.play('page_flip');
        this.hooks?.onToggleFieldGuide();
        return;
      }

      if (this.modalPaused) return;

      if (ev.code === 'Space') {
        ev.preventDefault();
        this.toggleBeltPause();
        return;
      }
      if (ev.code === 'KeyS') {
        this.stampActiveCard('planet');
        return;
      }
      if (ev.code === 'KeyF') {
        this.stampActiveCard('star');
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

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layout(gameSize.width, gameSize.height);
  }

  private layout(w: number, h: number): void {
    this.viewW = Math.max(320, w);
    this.viewH = Math.max(320, h);

    // Cover desk background
    const bgScale = Math.max(this.viewW / 2048, this.viewH / 1024);
    this.deskBg.setPosition(this.viewW / 2, this.viewH / 2).setScale(bgScale);

    const isPortrait = this.viewH > this.viewW * 1.05;
    const isShort = this.viewH < 460;

    // Top HUD takes ~64px on desktop (~104px wrapped on narrow portrait phones), bottom stamp bar takes ~68px
    const topSafe = isShort ? 56 : isPortrait ? 112 : 90;
    const bottomSafe = isShort ? 62 : 76;
    const usableH = Math.max(200, this.viewH - topSafe - bottomSafe);

    // Card dimensions scaled cleanly for viewport
    if (isPortrait) {
      this.cardW = Math.min(264, Math.floor(this.viewW * 0.74));
      this.cardH = Math.min(144, Math.floor(usableH * 0.25));
    } else if (isShort) {
      this.cardW = Math.min(220, Math.floor(this.viewW * 0.28));
      this.cardH = Math.min(110, Math.floor(usableH * 0.42));
    } else {
      this.cardW = Math.min(268, Math.floor(this.viewW * 0.25));
      this.cardH = Math.min(148, Math.floor(usableH * 0.30));
    }

    this.beltH = Math.round(this.cardH + 30);
    this.beltY = Math.round(topSafe + this.beltH * 0.56);
    this.beltLeftX = -this.cardW * 0.6;
    this.gateStopX = Math.round(
      isPortrait
        ? this.viewW * 0.5
        : Math.min(this.viewW - this.cardW * 0.65 - 42, this.viewW * 0.76),
    );

    // Position conveyor TileSprite
    const beltScaleY = this.beltH / 256;
    this.beltTile
      .setPosition(this.viewW / 2, this.beltY)
      .setSize(this.viewW, 256)
      .setScale(1, beltScaleY);

    this.drawGateStopper();

    // Reposition active cards smoothly onto beltY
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

    // Layout bins below the conveyor belt
    this.layoutBins(topSafe, bottomSafe, isPortrait, isShort);
  }

  private drawGateStopper(): void {
    const gx = this.gateStopX + this.cardW * 0.5 + 14;
    const topY = this.beltY - this.beltH * 0.48;
    const botY = this.beltY + this.beltH * 0.48;
    const barW = 24;

    this.gateGfx.clear();
    // Brass stopper pillar
    this.gateGfx.fillStyle(0x2a3548, 0.95);
    this.gateGfx.fillRoundedRect(gx - barW / 2, topY, barW, botY - topY, 6);
    this.gateGfx.lineStyle(2.5, 0xd4af6a, 1);
    this.gateGfx.strokeRoundedRect(gx - barW / 2, topY, barW, botY - topY, 6);

    // Caution brass chevrons on bumper
    this.gateGfx.fillStyle(0xd4af6a, 0.75);
    this.gateGfx.fillRect(gx - barW / 2 - 4, topY + 12, 5, botY - topY - 24);

    this.gateLamp.setPosition(gx, this.beltY - 14);
    this.gateLabel.setPosition(gx, this.beltY + 16).setAngle(-90);
  }

  private buildBinsForShift(binIds: BinId[]): void {
    for (const b of this.bins) {
      b.container.destroy();
    }
    this.bins = [];

    binIds.forEach((id, idx) => {
      const cfg = BINS[id];
      const container = this.add.container(0, 0).setDepth(6);
      const bgGfx = this.add.graphics();
      const badgeSprite = this.add.image(0, 0, cfg.spriteKey);
      const titleText = this.add
        .text(0, 0, cfg.title, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '18px',
          color: '#fbf4e4',
          fontStyle: 'bold',
          align: 'center',
          wordWrap: { width: 180 },
        })
        .setOrigin(0.5);

      const subText = this.add
        .text(0, 0, cfg.subtitle, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '12px',
          color: '#d4af6a',
          align: 'center',
          wordWrap: { width: 180 },
        })
        .setOrigin(0.5);

      const keyBadgeText = this.add
        .text(0, 0, `[${idx + 1}]`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '12px',
          color: '#f0d290',
          backgroundColor: '#121b2b',
          padding: { left: 5, right: 5, top: 2, bottom: 2 },
        })
        .setOrigin(1, 0);

      container.add([bgGfx, badgeSprite, titleText, subText, keyBadgeText]);

      const binEntity: BinEntity = {
        config: { ...cfg, hotkey: String(idx + 1) },
        index: idx,
        container,
        bgGfx,
        badgeSprite,
        titleText,
        subText,
        keyBadgeText,
        rect: new Phaser.Geom.Rectangle(0, 0, 160, 140),
      };

      container.setInteractive(
        new Phaser.Geom.Rectangle(-90, -70, 180, 140),
        Phaser.Geom.Rectangle.Contains,
      );
      container.on('pointerdown', () => {
        if (this.screenMode !== 'playing' || this.modalPaused) return;
        soundManager.unlockAndStartBgm();
        this.routeActiveCardToBin(binEntity);
      });
      container.on('pointerover', () => {
        if (this.screenMode !== 'playing' || this.modalPaused) return;
        this.drawBinChrome(binEntity, true);
      });
      container.on('pointerout', () => {
        this.drawBinChrome(binEntity, false);
      });

      this.bins.push(binEntity);
    });

    const isPortrait = this.viewH > this.viewW * 1.05;
    const isShort = this.viewH < 460;
    this.layoutBins(isShort ? 56 : 74, isShort ? 62 : 76, isPortrait, isShort);
  }

  private layoutBins(_topSafe: number, bottomSafe: number, isPortrait: boolean, isShort: boolean): void {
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
      const itemsInRow = useTwoRows
        ? r === rows - 1 && count % 2 === 1
          ? 1
          : 2
        : count;
      const colInRow = useTwoRows ? i % 2 : i;

      const rowW = itemsInRow * binW + (itemsInRow - 1) * gapX;
      const startX = (this.viewW - rowW) / 2 + binW / 2;

      const cx = Math.round(startX + colInRow * (binW + gapX));
      const cy = Math.round(startY + r * (binH + gapY));

      bin.container.setPosition(cx, cy);
      bin.rect.setTo(cx - binW / 2, cy - binH / 2, binW, binH);

      // Update hit area
      bin.container.input?.hitArea.setTo(-binW / 2, -binH / 2, binW, binH);

      const compact = binH < 130;
      const badgeSize = compact ? 44 : Math.min(72, Math.floor(binH * 0.42));
      bin.badgeSprite
        .setPosition(0, compact ? -binH * 0.18 : -binH * 0.16)
        .setDisplaySize(badgeSize, badgeSize);

      bin.titleText
        .setFontSize(compact ? '14px' : binW < 175 ? '15px' : '18px')
        .setWordWrapWidth(binW - 18)
        .setPosition(0, compact ? binH * 0.14 : binH * 0.18);

      bin.subText
        .setFontSize(compact ? '11px' : '12px')
        .setWordWrapWidth(binW - 16)
        .setPosition(0, compact ? binH * 0.34 : binH * 0.35);

      bin.keyBadgeText
        .setPosition(binW / 2 - 8, -binH / 2 + 8)
        .setVisible(!window.matchMedia?.('(pointer: coarse)').matches);

      this.drawBinChrome(bin, false);
    });
  }

  private drawBinChrome(bin: BinEntity, highlighted: boolean): void {
    const w = bin.rect.width;
    const h = bin.rect.height;
    const g = bin.bgGfx;
    g.clear();

    // Drop shadow
    g.fillStyle(0x070c16, 0.55);
    g.fillRoundedRect(-w / 2 + 3, -h / 2 + 5, w, h, 14);

    // Tray body
    g.fillStyle(highlighted ? 0x223654 : 0x152236, 0.94);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 14);

    // Top color-coded accent bar
    g.fillStyle(bin.config.accentColor, highlighted ? 1 : 0.85);
    g.fillRoundedRect(-w / 2 + 3, -h / 2 + 3, w - 6, 9, { tl: 10, tr: 10, bl: 0, br: 0 });

    // Brass rim
    g.lineStyle(highlighted ? 3 : 2, highlighted ? 0xf5dc9d : 0xd4af6a, highlighted ? 1 : 0.72);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
  }

  // === TITLE LIVE PREVIEW ===
  private startTitlePreview(): void {
    this.screenMode = 'title';
    this.clearCards();
    this.buildBinsForShift(['space', 'ground', 'catalog', 'star_reject']);
    this.spawnQueue = ['kepler-186f', 'toi-700d', 'trappist-1e', 'hd-209458b'];
    this.spawnCard(EXOPLANET_CARDS['kepler-186f'], this.viewW * 0.32);
    this.spawnCard(EXOPLANET_CARDS['toi-700d'], this.viewW * 0.65);
  }

  // === START / CONTINUE SHIFT ===
  public startShift(shiftNumber: number, showTutorialIfFirst = false): void {
    const clamped = Math.max(1, Math.min(5, shiftNumber));
    this.currentShift = SHIFTS.find((s) => s.shiftNumber === clamped) ?? SHIFTS[0];
    this.screenMode = 'playing';
    this.clearCards();

    this.shiftSorted = 0;
    this.shiftAttempts = 0;
    this.shiftCorrect = 0;
    this.beltPaused = false;

    // Build bins for this shift
    this.buildBinsForShift(this.currentShift.bins);

    // Prepare card queue
    const ids = [...this.currentShift.cardIds];
    if (this.currentShift.shiftNumber === 5) {
      Phaser.Utils.Array.Shuffle(ids);
    }
    this.spawnQueue = ids;
    this.spawnCooldown = 0.25;

    // Unlock this shift's Field Guide if needed
    const save = getSave();
    const guideId = this.currentShift.introGuideId;
    if (guideId && !save.unlockedGuides.includes(guideId)) {
      save.unlockedGuides.push(guideId);
      void persistSave({ unlockedGuides: save.unlockedGuides });
    }

    // Spawn first card immediately onto the left side of the belt so the desk feels alive
    const firstId = this.spawnQueue.shift();
    if (firstId && EXOPLANET_CARDS[firstId]) {
      this.spawnCard(EXOPLANET_CARDS[firstId], Math.max(120, this.viewW * 0.2));
    }

    // Show onboarding tutorial or new catalog Field Guide pop-up (pauses belt automatically)
    if (showTutorialIfFirst && !save.tutorialCompleted && clamped === 1) {
      this.hooks?.onShowTutorial();
    } else if (guideId && FIELD_GUIDES.some((g) => g.id === guideId)) {
      this.hooks?.onShowNewGuide(guideId, this.currentShift.name, () => {
        this.setModalPaused(false);
      });
    }

    this.emitState();
  }

  private clearCards(): void {
    for (const c of this.cards) {
      c.container.destroy();
    }
    this.cards = [];
    this.activeCard = null;
  }

  private spawnCard(data: ExoplanetCardData, startX?: number): void {
    const x = startX ?? this.beltLeftX;
    const y = this.beltY;
    const w = this.cardW;
    const h = this.cardH;

    const container = this.add.container(x, y).setDepth(12);
    const bgGfx = this.add.graphics();
    container.add(bgGfx);

    // Mini Orbital Diagram on the left side of the index card
    const diagR = Math.min(38, Math.floor(h * 0.29));
    const diagX = -w / 2 + diagR + 14;
    const diagY = 6;
    const diagGfx = this.add.graphics();
    this.drawOrbitalDiagram(diagGfx, diagX, diagY, diagR, data);
    container.add(diagGfx);

    // Text column on the right side of the index card
    const textX = diagX + diagR + 12;
    const textAvailW = Math.max(96, w / 2 - textX - 10);

    const codeText = this.add
      .text(textX, -h * 0.28, data.designation, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: w < 230 ? '15px' : '18px',
        color: '#1b2333',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0.5);

    const starTypeText = this.add
      .text(textX, -h * 0.05, data.starType, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: w < 230 ? '11px' : '12px',
        color: '#4b5a73',
        wordWrap: { width: textAvailW },
      })
      .setOrigin(0, 0.5);

    const noteText = this.add
      .text(textX, h * 0.22, data.shortNote, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: w < 230 ? '11px' : '12px',
        color: '#2c3648',
        wordWrap: { width: textAvailW },
      })
      .setOrigin(0, 0.5);

    // Stamp seal container (hidden until stamped)
    const stampContainer = this.add.container(w * 0.16, -h * 0.04).setVisible(false);
    stampContainer.setAngle(-9);

    container.add([codeText, starTypeText, noteText, stampContainer]);

    container.setSize(w, h);
    container.setInteractive({ draggable: true, useHandCursor: true });

    const entity: CardEntity = {
      data,
      container,
      bgGfx,
      stampContainer,
      stampType: 'none',
      isDragging: false,
      isRouting: false,
      beltX: x,
      targetBeltY: y,
    };

    container.on('pointerdown', () => {
      if (this.screenMode !== 'playing' || this.modalPaused || entity.isRouting) return;
      soundManager.unlockAndStartBgm();
      this.setActiveCard(entity);
    });

    this.cards.push(entity);
    this.drawCardChrome(entity, false);

    if (!this.activeCard) {
      this.setActiveCard(entity);
    }

    if (this.screenMode === 'playing') {
      soundManager.play('card_slide', { volume: 0.45 });
    }
  }

  private drawCardChrome(card: CardEntity, isActive: boolean): void {
    const w = this.cardW;
    const h = this.cardH;
    const g = card.bgGfx;
    g.clear();

    // Soft drop shadow
    g.fillStyle(0x060b14, 0.45);
    g.fillRoundedRect(-w / 2 + 4, -h / 2 + 6, w, h, 10);

    // Warm archival parchment index card body
    g.fillStyle(0xf6efe0, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 10);

    // Subtle ruled index-card lines
    g.lineStyle(1, 0x7b96b8, 0.25);
    g.lineBetween(-w / 2 + 10, -h * 0.14, w / 2 - 10, -h * 0.14);
    g.lineBetween(-w / 2 + 10, h * 0.08, w / 2 - 10, h * 0.08);
    g.lineBetween(-w / 2 + 10, h * 0.30, w / 2 - 10, h * 0.30);

    // Top archival header strip
    g.fillStyle(0xd4af6a, 0.42);
    g.fillRoundedRect(-w / 2 + 2, -h / 2 + 2, w - 4, 14, { tl: 8, tr: 8, bl: 0, br: 0 });

    // Border (highlighted gold rim when active)
    g.lineStyle(isActive ? 3.5 : 1.5, isActive ? 0xf2c96b : 0x8a7d65, 1);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
  }

  private drawOrbitalDiagram(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    radius: number,
    data: ExoplanetCardData,
  ): void {
    // Deep navy circular chart medallion
    g.fillStyle(0x132036, 1);
    g.fillCircle(cx, cy, radius);
    g.lineStyle(1.5, 0xc7a35e, 0.85);
    g.strokeCircle(cx, cy, radius);

    // Concentric orbital rings
    const ringCount = Math.max(2, Math.min(4, data.totalOrbits));
    g.lineStyle(1, 0x8aa7c9, 0.38);
    for (let i = 1; i <= ringCount; i++) {
      const r = (radius * 0.82 * i) / ringCount;
      g.strokeCircle(cx, cy, r);
    }

    // Host star in center
    g.fillStyle(data.starColor, 1);
    g.fillCircle(cx, cy, data.isTrickStar ? 9 : 6);

    if (data.isTrickStar) {
      // Highlight ring around the star itself ("a"!)
      g.lineStyle(2, 0xff6b6b, 0.95);
      g.strokeCircle(cx, cy, 13);
    } else {
      // Highlight planet dot on its orbital ring
      const normOrbit = Math.min(1, Math.max(0.32, data.orbitIndex / Math.max(1, data.totalOrbits)));
      const pRadius = radius * 0.8 * normOrbit;
      const angle = -0.65 + data.discoveryOrder * 0.9;
      const px = cx + Math.cos(angle) * pRadius;
      const py = cy + Math.sin(angle) * pRadius;

      g.fillStyle(data.planetColor, 1);
      g.fillCircle(px, py, 5);
      g.lineStyle(1.5, 0xfbf4e4, 0.9);
      g.strokeCircle(px, py, 5);
    }
  }

  private setActiveCard(card: CardEntity | null): void {
    this.activeCard = card;
    for (const c of this.cards) {
      const isAct = c === card;
      this.drawCardChrome(c, isAct);
      c.container.setDepth(isAct ? 15 : 12);
    }
    this.emitState();
  }

  // === INK STAMP MECHANIC ===
  public stampActiveCard(mode: 'planet' | 'star'): void {
    if (this.screenMode !== 'playing' || this.modalPaused) return;
    const card = this.activeCard ?? this.getFrontmostCard();
    if (!card || card.isRouting) return;

    this.setActiveCard(card);
    card.stampType = mode;

    // Build visual ink seal on the card
    card.stampContainer.removeAll(true);
    const sealGfx = this.add.graphics();
    const isStar = mode === 'star';
    const inkColor = isStar ? 0xb83b42 : 0x1e7a6d;
    const labelStr = isStar
      ? `STAR 'a' • NOT PLANET`
      : `PLANET #${Math.max(1, card.data.discoveryOrder)} (${card.data.letter})`;

    sealGfx.fillStyle(0xf6efe0, 0.92);
    sealGfx.fillRoundedRect(-76, -15, 152, 30, 5);
    sealGfx.lineStyle(2.5, inkColor, 0.95);
    sealGfx.strokeRoundedRect(-76, -15, 152, 30, 5);

    const sealTxt = this.add
      .text(0, 0, labelStr, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: isStar ? '#9e262d' : '#166358',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    card.stampContainer.add([sealGfx, sealTxt]);
    card.stampContainer.setVisible(true).setScale(1.35).setAlpha(0.2);

    // Animate the physical walnut-and-brass ink stamp pressing onto the card!
    const worldX = card.container.x + this.cardW * 0.16;
    const worldY = card.container.y - 6;

    this.stampSprite
      .setPosition(worldX + 26, worldY - 46)
      .setScale(0.46)
      .setAlpha(1)
      .setVisible(true);

    this.tweens.killTweensOf(this.stampSprite);
    this.tweens.add({
      targets: this.stampSprite,
      x: worldX,
      y: worldY,
      scale: 0.30,
      duration: 110,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        soundManager.play('stamp');
        this.tweens.add({
          targets: card.stampContainer,
          scale: 1,
          alpha: 1,
          duration: 140,
          ease: 'Back.easeOut',
        });
        this.tweens.add({
          targets: this.stampSprite,
          y: worldY - 40,
          alpha: 0,
          scale: 0.4,
          duration: 210,
          delay: 70,
          ease: 'Quad.easeOut',
          onComplete: () => this.stampSprite.setVisible(false),
        });
      },
    });

    // Give immediate helpful feedback if stamped accurately
    if (isStar && card.data.isTrickStar) {
      this.hooks?.onToast(
        `Stamped! "${card.data.designation}" ends in 'a' — send it to the Star Tray!`,
        'success',
        2800,
      );
    } else if (!isStar && !card.data.isTrickStar) {
      this.hooks?.onToast(
        `Verified! "${card.data.letter}" = Planet #${card.data.discoveryOrder} discovered. Now pick its survey bin!`,
        'success',
        2800,
      );
    } else if (isStar && !card.data.isTrickStar) {
      this.hooks?.onToast(
        `Careful! "${card.data.designation}" ends in "${card.data.letter}", not "a" — it IS a real planet!`,
        'hint',
        3200,
      );
    } else {
      this.hooks?.onToast(
        `Look closely! "${card.data.designation}" ends in lowercase "a" — that’s the host star!`,
        'hint',
        3200,
      );
    }

    this.emitState();
  }

  // === DRAG & DROP ===
  private onCardDragStart(_pointer: Phaser.Input.Pointer, go: Phaser.GameObjects.GameObject): void {
    if (this.screenMode !== 'playing' || this.modalPaused) return;
    const card = this.cards.find((c) => c.container === go);
    if (!card || card.isRouting) return;
    soundManager.unlockAndStartBgm();
    card.isDragging = true;
    this.setActiveCard(card);
    card.container.setDepth(25);
    this.tweens.add({ targets: card.container, scale: 1.05, duration: 90 });
  }

  private onCardDrag(
    _pointer: Phaser.Input.Pointer,
    go: Phaser.GameObjects.GameObject,
    dragX: number,
    dragY: number,
  ): void {
    const card = this.cards.find((c) => c.container === go);
    if (!card || !card.isDragging) return;
    card.container.setPosition(dragX, dragY);

    // Highlight hovered bin
    for (const bin of this.bins) {
      const over = bin.rect.contains(dragX, dragY);
      this.drawBinChrome(bin, over);
    }
  }

  private onCardDragEnd(_pointer: Phaser.Input.Pointer, go: Phaser.GameObjects.GameObject): void {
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
      // Snap back to its spot on the belt
      this.tweens.add({
        targets: card.container,
        x: card.beltX,
        y: card.targetBeltY,
        duration: 180,
        ease: 'Quad.easeOut',
      });
    }
  }

  // === CLICK-BIN / KEYBOARD ROUTING ===
  public routeActiveCardToBin(bin: BinEntity): void {
    if (this.screenMode !== 'playing' || this.modalPaused) return;
    const card = this.activeCard ?? this.getFrontmostCard();
    if (!card || card.isRouting) return;
    this.evaluateSort(card, bin);
  }

  private evaluateSort(card: CardEntity, bin: BinEntity): void {
    card.isRouting = true;
    this.shiftAttempts += 1;

    const isCorrect = bin.config.accepts(card.data);

    if (isCorrect) {
      this.shiftCorrect += 1;
      this.shiftSorted += 1;

      // Score: 100 base + 35 bonus if stamped accurately!
      const accurateStamp =
        (card.data.isTrickStar && card.stampType === 'star') ||
        (!card.data.isTrickStar && card.stampType === 'planet');
      const points = accurateStamp ? 135 : 100;
      this.score += points;

      // Persist lifetime stats
      const save = getSave();
      save.totalCurated += 1;
      save.totalCorrect += 1;
      save.totalAttempts += 1;
      if (card.data.isTrickStar) save.trickStarsCaught += 1;
      if (accurateStamp) save.stampedCount += 1;
      if (this.score > save.bestScore) save.bestScore = this.score;

      // Check Eagle-Eyed Fact Checker badge
      if (save.trickStarsCaught >= 4 && !save.earnedBadges.includes('star_checker')) {
        save.earnedBadges.push('star_checker');
      }

      soundManager.play('correct');
      this.hooks?.onToast(
        `${accurateStamp ? '★ Stamp Bonus! ' : ''}${card.data.factOnCorrect}`,
        'success',
        4400,
      );

      // Animate card gliding cleanly into bin
      this.tweens.add({
        targets: card.container,
        x: bin.container.x,
        y: bin.container.y,
        scale: 0.28,
        alpha: 0,
        duration: 280,
        ease: 'Cubic.easeIn',
        onComplete: () => {
          this.spawnSparkles(bin.container.x, bin.container.y, bin.config.accentColor);
          card.container.destroy();
          this.cards = this.cards.filter((c) => c !== card);
          if (this.activeCard === card) {
            this.setActiveCard(this.getFrontmostCard());
          }
          this.checkShiftCompletion();
          this.emitState();
        },
      });
    } else {
      // Gentle educational bounce-back!
      const save = getSave();
      save.totalAttempts += 1;
      soundManager.play('wrong');
      const hint = getMisSortHint(card.data, bin.config.id);
      this.hooks?.onToast(hint, 'hint', 5200);

      // Briefly nudge toward bin then bounce back gently to belt
      this.tweens.add({
        targets: card.container,
        x: card.beltX,
        y: card.targetBeltY,
        duration: 260,
        ease: 'Back.easeOut',
        onComplete: () => {
          card.isRouting = false;
          this.setActiveCard(card);
        },
      });

      this.emitState();
    }
  }

  private spawnSparkles(x: number, y: number, color: number): void {
    for (let i = 0; i < 8; i++) {
      const ang = (Math.PI * 2 * i) / 8 + Phaser.Math.FloatBetween(-0.2, 0.2);
      const dist = Phaser.Math.FloatBetween(26, 54);
      const p = this.add.circle(x, y, Phaser.Math.FloatBetween(2.5, 4.5), i % 2 === 0 ? 0xf5dc9d : color).setDepth(28);
      this.tweens.add({
        targets: p,
        x: x + Math.cos(ang) * dist,
        y: y + Math.sin(ang) * dist,
        alpha: 0,
        scale: 0.2,
        duration: 380,
        ease: 'Quad.easeOut',
        onComplete: () => p.destroy(),
      });
    }
  }

  private checkShiftCompletion(): void {
    const isEndless = this.currentShift.shiftNumber >= 5;
    if (isEndless) {
      // Refill endless queue seamlessly
      if (this.spawnQueue.length < 3) {
        const more = Object.keys(EXOPLANET_CARDS);
        Phaser.Utils.Array.Shuffle(more);
        this.spawnQueue.push(...more);
      }
      return;
    }

    if (this.shiftSorted >= this.currentShift.cardIds.length && this.cards.length === 0) {
      soundManager.play('shift_complete');
      const save = getSave();
      const newlyEarned: string[] = [];

      if (
        this.currentShift.badgeRewardId &&
        !save.earnedBadges.includes(this.currentShift.badgeRewardId)
      ) {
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
        newlyEarnedBadges: newlyEarned,
      });
    }
  }

  private getFrontmostCard(): CardEntity | null {
    let best: CardEntity | null = null;
    for (const c of this.cards) {
      if (c.isRouting) continue;
      if (!best || c.beltX > best.beltX) {
        best = c;
      }
    }
    return best;
  }

  public toggleBeltPause(): void {
    this.beltPaused = !this.beltPaused;
    this.emitState();
  }

  public setModalPaused(paused: boolean): void {
    this.modalPaused = paused;
    this.emitState();
  }

  public getAccuracy(): number {
    if (this.shiftAttempts === 0) return 100;
    return Math.round((this.shiftCorrect / this.shiftAttempts) * 100);
  }

  public getSnapshot(): GameStateSnapshot {
    const save = getSave();
    return {
      screen: this.screenMode,
      score: this.score,
      lives: 99, // Relaxed no-timer archive mode
      shiftNumber: this.currentShift.shiftNumber,
      shiftName: this.currentShift.name,
      cardsSortedInShift: this.shiftSorted,
      cardsTotalInShift: this.currentShift.cardIds.length,
      accuracy: this.getAccuracy(),
      beltPaused: this.beltPaused || this.modalPaused,
      modalOpen: this.modalPaused,
      activeCardDesignation: this.activeCard?.data.designation ?? null,
      activeCardStamped: this.activeCard?.stampType ?? 'none',
      player: {
        curated: save.totalCurated,
        badges: save.earnedBadges.length,
      },
    };
  }

  private emitState(): void {
    this.hooks?.onStateChanged(this.getSnapshot());
  }

  public override update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    // 1. Twinkle ambient starlight motes
    for (const m of this.starMotes) {
      m.phase += dt * m.speed;
      m.sprite.setAlpha(m.baseAlpha + Math.sin(m.phase) * 0.14);
    }

    // 2. Title screen gentle loop
    if (this.screenMode === 'title') {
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
      this.gateLamp.setFillStyle(0xd4af6a, 0.65);
      return;
    }

    // 3. Sort cards by X descending (frontmost first) so cards queue cleanly without overlapping
    const beltCards = this.cards
      .filter((c) => !c.isDragging && !c.isRouting)
      .sort((a, b) => b.beltX - a.beltX);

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

    // Scroll belt only while cards are advancing (or belt is open)
    if (anyCardMoving || beltCards.length === 0) {
      this.beltTile.tilePositionX -= this.beltSpeed * dt;
      this.tickAccum += dt;
      if (this.tickAccum > 1.6 && anyCardMoving) {
        this.tickAccum = 0;
        soundManager.play('belt_tick', { volume: 0.18 });
      }
    }

    // Pulse gate lamp warmly when a card is waiting for inspection
    if (cardWaitingAtGate) {
      const pulse = 0.65 + 0.35 * Math.sin(this.time.now * 0.006);
      this.gateLamp.setFillStyle(0x5cd1be, pulse);
    } else {
      this.gateLamp.setFillStyle(0xd4af6a, 0.85);
    }

    // Ensure frontmost card is selected if none selected
    if (!this.activeCard && beltCards.length > 0) {
      this.setActiveCard(beltCards[0]);
    }

    // 4. Spawn next card from queue when space is clear on the left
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
}
