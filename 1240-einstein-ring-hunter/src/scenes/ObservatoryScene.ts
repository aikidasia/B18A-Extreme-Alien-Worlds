import Phaser from 'phaser';
import {
  buildFriendlyHint,
  LENS_CLASSES,
  NEIGHBORHOODS,
  TOOLS,
} from '../data/curriculum';
import { createLensingEvent, evaluateCurveAt } from '../physics/microlensing';
import { SoundManager } from '../audio/soundManager';
import {
  GamePhase,
  GameStateSnapshot,
  LensClass,
  LensingEvent,
  NeighborhoodId,
  SaveData,
} from '../types';
import { HudController } from '../ui/hudController';

interface StarNode {
  sprite: Phaser.GameObjects.Image;
  nx: number; // normalized [0.08..0.92]
  ny: number; // normalized [0.16..0.72] (stays clear of top HUD and bottom oscilloscope)
  baseScale: number;
  baseAlpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
  tint: number;
}

export interface ObservatoryDeps {
  sound: SoundManager;
  hud: HudController;
  save: SaveData;
  onSaveChanged: () => void;
}

export class ObservatoryScene extends Phaser.Scene {
  private deps!: ObservatoryDeps;

  private bgImage!: Phaser.GameObjects.Image;
  private stars: StarNode[] = [];
  private reticle!: Phaser.GameObjects.Image;
  private beaconRing!: Phaser.GameObjects.Arc;
  private einsteinRing!: Phaser.GameObjects.Image;
  private revealedPlanet!: Phaser.GameObjects.Image;
  private revealedMoon!: Phaser.GameObjects.Arc;
  private pulseRing!: Phaser.GameObjects.Arc;
  private lensIndicator!: Phaser.GameObjects.Arc;

  private phase: GamePhase = 'title';
  private activeEvent: LensingEvent | null = null;
  private tutorialStep = 0;

  private reticleX = 640;
  private reticleY = 300;
  private alignOffset = 0; // -1..1
  private targetAlignOffset = 0; // gentle drift target during tracking
  private alignmentQuality = 0.5;
  private einsteinChimePlayed = false;
  private blipSoundPlayed = false;
  private idleTime = 0;
  private isPaused = false;

  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keysWASD?: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    SPACE: Phaser.Input.Keyboard.Key;
    ENTER: Phaser.Input.Keyboard.Key;
  };

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'ObservatoryScene' });
  }

  setDependencies(deps: ObservatoryDeps): void {
    this.deps = deps;
  }

  preload(): void {
    this.load.image('bg_galactic_bulge', 'assets/backgrounds/galactic_bulge.png');
    this.load.image('bg_dense_core', 'assets/backgrounds/dense_core.png');
    this.load.image('bg_outer_halo', 'assets/backgrounds/outer_halo.png');
    this.load.image('reticle_ring', 'assets/sprites/reticle_ring.png');
    this.load.image('einstein_ring_glow', 'assets/sprites/einstein_ring_glow.png');
    this.load.image('rogue_planet_earth', 'assets/sprites/rogue_planet_earth.png');
    this.load.image('rogue_planet_jupiter', 'assets/sprites/rogue_planet_jupiter.png');
    this.load.image('rogue_brown_dwarf', 'assets/sprites/rogue_brown_dwarf.png');
  }

  create(): void {
    this.ensureStarTexture();

    const w = this.scale.width;
    const h = this.scale.height;

    const currentNeighborhood = this.deps.save.currentNeighborhood;
    const nDef = NEIGHBORHOODS[currentNeighborhood];

    this.bgImage = this.add.image(w / 2, h / 2, nDef.bgKey).setDepth(0);
    this.stars = [];
    this.spawnStarfield(nDef.starCount);

    // Optical beacon ring that pulses gently around an active lensing candidate star
    this.beaconRing = this.add
      .circle(w / 2, h / 2, 26, 0xf7c95c, 0)
      .setStrokeStyle(2.2, 0xf7c95c, 0.85)
      .setDepth(5)
      .setVisible(false);

    // Subtle faint shadow indicator showing the invisible lens drifting closer when locked
    this.lensIndicator = this.add
      .circle(w / 2, h / 2, 8, 0x090e1f, 0.72)
      .setStrokeStyle(1.4, 0x67e8f9, 0.55)
      .setDepth(6)
      .setVisible(false);

    // Brilliant Golden Einstein Ring sprite
    this.einsteinRing = this.add
      .image(w / 2, h / 2, 'einstein_ring_glow')
      .setDepth(7)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0)
      .setScale(0.25);

    // Revealed Rogue Planet sprite (hidden until confirmed!)
    this.revealedPlanet = this.add
      .image(w / 2, h / 2, 'rogue_planet_earth')
      .setDepth(8)
      .setAlpha(0)
      .setScale(0.22);

    this.revealedMoon = this.add
      .circle(w / 2, h / 2, 5, 0x67e8f9, 0.95)
      .setStrokeStyle(1.5, 0xffffff, 0.9)
      .setDepth(9)
      .setVisible(false);

    // Golden Einstein Ring pulse screen effect
    this.pulseRing = this.add
      .circle(w / 2, h / 2, 18, 0xffe699, 0)
      .setStrokeStyle(2.5, 0xffe699, 0.9)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(12)
      .setVisible(false);

    // Optical Telescope Reticle
    this.reticleX = w / 2;
    this.reticleY = h * 0.42;
    this.reticle = this.add
      .image(this.reticleX, this.reticleY, 'reticle_ring')
      .setDepth(10)
      .setScale(0.34)
      .setAlpha(0.92);

    this.layoutViewport(w, h);

    // Pointer controls (mouse + touch)
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.phase === 'title' || this.isPaused) return;
      this.deps.sound.unlockAndStartBgm();
      if (this.phase === 'scanning') {
        this.reticleX = pointer.x;
        this.reticleY = pointer.y;
        this.tryLockNear(pointer.x, pointer.y);
      } else if (this.phase === 'tracking') {
        this.updateAlignFromPointer(pointer.x);
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.phase === 'title' || this.isPaused) return;
      if (this.phase === 'scanning') {
        if (pointer.isDown || !pointer.wasTouch) {
          this.reticleX = pointer.x;
          this.reticleY = pointer.y;
        }
      } else if (this.phase === 'tracking' && pointer.isDown) {
        this.updateAlignFromPointer(pointer.x);
      }
    });

    // Keyboard controls
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keysWASD = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        SPACE: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        ENTER: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER),
      };
    }

    // Resize listener with clean teardown
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutViewport(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    // Sync initial HUD
    this.deps.hud.setMuteLabel(this.deps.sound.isMuted());
    this.syncHudStats();
    this.deps.hud.showTitle();
  }

  private ensureStarTexture(): void {
    if (this.textures.exists('star_dot')) return;
    const size = 64;
    const canvasTex = this.textures.createCanvas('star_dot', size, size);
    if (!canvasTex) return;
    const ctx = canvasTex.getContext();
    const cx = size / 2;
    const grad = ctx.createRadialGradient(cx, cx, 1, cx, cx, cx);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.22, 'rgba(255, 244, 214, 0.92)');
    grad.addColorStop(0.55, 'rgba(247, 201, 92, 0.25)');
    grad.addColorStop(1, 'rgba(247, 201, 92, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    canvasTex.refresh();
  }

  private spawnStarfield(count: number): void {
    for (const s of this.stars) {
      s.sprite.destroy();
    }
    this.stars = [];
    const tints = [0xfff6dc, 0xffe4a3, 0xdbeafe, 0xfef3c7, 0xbae6fd];
    for (let i = 0; i < count; i++) {
      // Keep stars distributed across visible safe playfield (clear of top HUD and bottom dock)
      const nx = 0.08 + Math.random() * 0.84;
      const ny = 0.16 + Math.random() * 0.50;
      const baseScale = 0.12 + Math.random() * 0.22;
      const tint = tints[i % tints.length];
      const sprite = this.add
        .image(nx * this.scale.width, ny * this.scale.height, 'star_dot')
        .setDepth(2)
        .setScale(baseScale)
        .setTint(tint)
        .setBlendMode(Phaser.BlendModes.ADD);

      this.stars.push({
        sprite,
        nx,
        ny,
        baseScale,
        baseAlpha: 0.58 + Math.random() * 0.38,
        twinkleSpeed: 1.2 + Math.random() * 2.4,
        twinklePhase: Math.random() * Math.PI * 2,
        tint,
      });
    }
  }

  private layoutViewport(width: number, height: number): void {
    if (!this.bgImage) return;
    this.bgImage.setPosition(width / 2, height / 2);
    const scaleX = width / this.bgImage.width;
    const scaleY = height / this.bgImage.height;
    this.bgImage.setScale(Math.max(scaleX, scaleY) * 1.03);

    for (const s of this.stars) {
      s.sprite.setPosition(s.nx * width, s.ny * height);
    }

    const minDim = Math.min(width, height);
    const reticleScale = Phaser.Math.Clamp(minDim / 1800, 0.24, 0.40);
    this.reticle.setScale(reticleScale);

    this.reticleX = Phaser.Math.Clamp(this.reticleX, 40, width - 40);
    this.reticleY = Phaser.Math.Clamp(this.reticleY, 70, height - 150);
  }

  startGame(): void {
    this.deps.sound.unlockAndStartBgm();
    this.deps.sound.playSfx('tick', 0.8);
    this.deps.hud.showGameplay();

    this.tutorialStep = this.deps.save.tutorialCompleted ? 0 : 1;
    this.phase = 'scanning';
    this.spawnNextEvent(this.tutorialStep === 1);
    this.syncAllUI();
  }

  selectNeighborhood(id: NeighborhoodId): void {
    if (!this.deps.save.unlockedNeighborhoods.includes(id)) return;
    this.deps.sound.playSfx('tick', 0.8);
    this.deps.save.currentNeighborhood = id;
    this.deps.onSaveChanged();

    const def = NEIGHBORHOODS[id];
    this.bgImage.setTexture(def.bgKey);
    this.layoutViewport(this.scale.width, this.scale.height);
    this.spawnStarfield(def.starCount);

    this.phase = 'scanning';
    this.spawnNextEvent(false);
    this.syncHudStats();
    this.syncAllUI();
  }

  replayTutorial(): void {
    this.deps.sound.playSfx('tick', 0.8);
    this.tutorialStep = 1;
    this.phase = 'scanning';
    this.spawnNextEvent(true);
    this.syncAllUI();
  }

  skipTutorial(): void {
    this.deps.sound.playSfx('tick', 0.7);
    this.tutorialStep = 0;
    this.deps.save.tutorialCompleted = true;
    this.deps.onSaveChanged();
    this.deps.hud.updateTutorialCoach(0, this.phase);
  }

  setAlignFromSlider(normVal: number): void {
    this.alignOffset = Phaser.Math.Clamp(normVal, -1, 1);
  }

  private updateAlignFromPointer(pointerX: number): void {
    if (!this.activeEvent) return;
    const star = this.stars[this.activeEvent.starIndex];
    if (!star) return;
    const dx = (pointerX - star.sprite.x) / 110;
    this.alignOffset = Phaser.Math.Clamp(dx, -1, 1);
    this.deps.hud.setAlignSliderValue(this.alignOffset);
  }

  private spawnNextEvent(isTutorialEvent: boolean): void {
    const nDef = NEIGHBORHOODS[this.deps.save.currentNeighborhood];
    // Pick a well-positioned central star so it is never hidden behind HUD
    const candidates = this.stars
      .map((s, idx) => ({ s, idx }))
      .filter(({ s }) => s.nx > 0.22 && s.nx < 0.78 && s.ny > 0.22 && s.ny < 0.56);
    const chosen =
      candidates.length > 0
        ? candidates[Math.floor(Math.random() * candidates.length)].idx
        : 0;

    let lensClass: LensClass;
    let forcedDuration: number | undefined;
    if (isTutorialEvent) {
      lensClass = 'earth_rogue';
      forcedDuration = 1.6;
    } else {
      const pool = nDef.allowedClasses;
      lensClass = pool[Math.floor(Math.random() * pool.length)];
    }

    this.activeEvent = createLensingEvent(
      chosen,
      lensClass,
      nDef.driftSpeedMult,
      forcedDuration
    );
    this.alignOffset = (Math.random() < 0.5 ? -1 : 1) * 0.42;
    this.targetAlignOffset = 0;
    this.alignmentQuality = 0.45;
    this.einsteinChimePlayed = false;
    this.blipSoundPlayed = false;

    this.revealedPlanet.setAlpha(0);
    this.revealedMoon.setVisible(false);
    this.einsteinRing.setAlpha(0);
    this.lensIndicator.setVisible(false);
    this.deps.hud.clearHint();
    this.deps.hud.setAlignSliderValue(this.alignOffset);
  }

  lockActiveEvent(): boolean {
    if (!this.activeEvent || this.phase !== 'scanning') return false;
    const star = this.stars[this.activeEvent.starIndex];
    if (!star) return false;

    this.activeEvent.locked = true;
    this.activeEvent.progress = -0.95;
    this.phase = 'tracking';
    this.reticleX = star.sprite.x;
    this.reticleY = star.sprite.y;
    this.deps.sound.playSfx('lock', 0.9);

    if (this.tutorialStep === 1) {
      this.tutorialStep = 2;
    }
    this.syncAllUI();
    return true;
  }

  private tryLockNear(x: number, y: number): void {
    if (!this.activeEvent || this.phase !== 'scanning') return;
    const star = this.stars[this.activeEvent.starIndex];
    if (!star) return;
    const dist = Phaser.Math.Distance.Between(x, y, star.sprite.x, star.sprite.y);
    if (dist <= 78) {
      this.lockActiveEvent();
    } else {
      this.deps.sound.playSfx('tick', 0.45);
    }
  }

  captureCurrentEvent(): boolean {
    if (!this.activeEvent || this.phase !== 'tracking') return false;
    this.activeEvent.captured = true;
    this.activeEvent.bestAlignmentQuality = Math.max(
      this.activeEvent.bestAlignmentQuality,
      this.alignmentQuality,
      0.82
    );
    const { amp } = evaluateCurveAt(this.activeEvent, 0, this.activeEvent.bestAlignmentQuality);
    this.activeEvent.peakMagnification = Math.max(this.activeEvent.peakMagnification, amp);
    this.phase = 'analyzing';

    const star = this.stars[this.activeEvent.starIndex];
    if (star) {
      this.triggerEinsteinPulse(star.sprite.x, star.sprite.y);
    }
    this.deps.sound.playSfx('einstein_ring', 0.95);

    if (this.tutorialStep === 2) {
      this.tutorialStep = 3;
    }

    // Explain planetary blip the first time the player captures one
    if (
      this.activeEvent.hasBlip &&
      !this.deps.save.seenConcepts.includes('planetary_blip')
    ) {
      this.deps.save.seenConcepts.push('planetary_blip');
      this.deps.onSaveChanged();
      this.deps.hud.queueWizard(
        'New Discovery Pattern',
        'Twin-Peaked Planetary Blip!',
        'Look at the oscilloscope wave—there is a sharp extra mini-spike on the side of the main brightness hill! That twin-peaked "planetary blip" happens when a wandering planet has an orbiting moon or companion world bending the starlight too.'
      );
    }

    this.syncAllUI();
    return true;
  }

  submitGuess(guessed: LensClass): boolean {
    if (!this.activeEvent || this.phase !== 'analyzing') return false;
    const ev = this.activeEvent;

    if (guessed !== ev.lensClass) {
      this.deps.sound.playSfx('hint', 0.85);
      const hint = buildFriendlyHint(guessed, ev.lensClass, ev.durationDays, ev.hasBlip);
      this.deps.hud.showHint(hint);
      return false;
    }

    // Correct classification!
    ev.revealed = true;
    this.phase = 'celebrating';
    this.deps.hud.clearHint();

    const def = LENS_CLASSES[ev.lensClass];
    const precisionBonus = Math.round(ev.bestAlignmentQuality * 50);
    const pointsEarned = def.points + precisionBonus;

    this.deps.save.score += pointsEarned;
    this.deps.save.discoveries += 1;

    if (this.tutorialStep > 0) {
      this.tutorialStep = 0;
      this.deps.save.tutorialCompleted = true;
    }

    // Reveal the previously invisible rogue planet inside the Einstein ring!
    const star = this.stars[ev.starIndex];
    if (star) {
      this.revealedPlanet
        .setTexture(def.spriteKey)
        .setPosition(star.sprite.x, star.sprite.y)
        .setScale(0.08)
        .setAlpha(0);
      this.tweens.add({
        targets: this.revealedPlanet,
        alpha: 1,
        scale: 0.27,
        duration: 460,
        ease: 'Back.easeOut',
      });
      if (ev.hasBlip) {
        this.revealedMoon
          .setPosition(star.sprite.x + 36, star.sprite.y - 18)
          .setVisible(true);
      }
      this.triggerEinsteinPulse(star.sprite.x, star.sprite.y);
    }

    this.deps.sound.playSfx('confirm', 0.95);
    this.checkMilestonesAndUnlocks();
    this.deps.onSaveChanged();

    this.deps.hud.showDiscoverySuccess(ev, pointsEarned);
    this.syncHudStats();
    this.syncAllUI();
    return true;
  }

  private checkMilestonesAndUnlocks(): void {
    const disc = this.deps.save.discoveries;

    for (const tool of TOOLS) {
      if (
        disc >= tool.unlockDiscoveries &&
        !this.deps.save.unlockedTools.includes(tool.id)
      ) {
        this.deps.save.unlockedTools.push(tool.id);
        this.deps.sound.playSfx('unlock', 0.95);
        this.deps.hud.queueWizard('Curriculum Milestone', tool.wizardTitle, tool.wizardBody);
      }
    }

    if (disc >= 2 && !this.deps.save.unlockedNeighborhoods.includes('dense_core')) {
      this.deps.save.unlockedNeighborhoods.push('dense_core');
    }
    if (disc >= 5 && !this.deps.save.unlockedNeighborhoods.includes('outer_halo')) {
      this.deps.save.unlockedNeighborhoods.push('outer_halo');
    }
  }

  nextScan(): void {
    this.deps.sound.playSfx('tick', 0.8);
    this.phase = 'scanning';
    this.spawnNextEvent(false);
    this.syncAllUI();
  }

  private triggerEinsteinPulse(x: number, y: number): void {
    this.pulseRing
      .setPosition(x, y)
      .setScale(0.6)
      .setAlpha(0.95)
      .setVisible(true);
    this.tweens.killTweensOf(this.pulseRing);
    this.tweens.add({
      targets: this.pulseRing,
      scale: 9.5,
      alpha: 0,
      duration: 850,
      ease: 'Cubic.easeOut',
      onComplete: () => this.pulseRing.setVisible(false),
    });
  }

  private syncHudStats(): void {
    this.deps.hud.updateStats(
      this.deps.save.score,
      this.deps.save.discoveries,
      this.deps.save.currentNeighborhood,
      this.deps.save.unlockedNeighborhoods,
      this.deps.save.unlockedTools
    );
  }

  private syncAllUI(): void {
    this.deps.hud.updateTutorialCoach(this.tutorialStep, this.phase);
    this.deps.hud.syncPhaseUI(
      this.phase,
      this.activeEvent,
      this.alignmentQuality,
      this.deps.save.currentNeighborhood,
      this.deps.save.unlockedTools
    );
  }

  stepSimulation(dt: number): void {
    if (this.isPaused) return;
    this.idleTime += dt;

    // Gentle starfield twinkle
    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      const twinkle = 0.82 + 0.18 * Math.sin(this.idleTime * s.twinkleSpeed + s.twinklePhase);
      s.sprite.setAlpha(s.baseAlpha * twinkle);
      s.sprite.setScale(s.baseScale);
    }

    // Keyboard reticle & alignment controls
    this.handleKeyboard(dt);

    if (this.phase === 'title') {
      // Animate a subtle ambient Einstein ring shimmer on the title screen
      this.reticle.setVisible(false);
      this.beaconRing.setVisible(false);
      const cx = this.scale.width * 0.5;
      const cy = this.scale.height * 0.44;
      this.einsteinRing
        .setPosition(cx, cy)
        .setAlpha(0.32 + 0.12 * Math.sin(this.idleTime * 1.6))
        .setScale(0.68 + 0.04 * Math.sin(this.idleTime * 1.1))
        .setRotation(this.idleTime * 0.14);
      return;
    }

    this.reticle.setVisible(true);

    const ev = this.activeEvent;
    if (!ev) {
      this.deps.hud.renderOscilloscope(null, 0, this.deps.save.unlockedTools, this.idleTime);
      return;
    }

    const star = this.stars[ev.starIndex];
    if (!star) return;

    if (this.phase === 'scanning') {
      // Smoothly move reticle to cursor/keys
      this.reticle.x = Phaser.Math.Linear(this.reticle.x, this.reticleX, Math.min(1, dt * 14));
      this.reticle.y = Phaser.Math.Linear(this.reticle.y, this.reticleY, Math.min(1, dt * 14));
      this.reticle.rotation += dt * 0.25;

      // Pulse target star & golden optical beacon so player can spot the lensing event
      const pulse = 0.5 + 0.5 * Math.sin(this.idleTime * 4.2);
      star.sprite.setScale(star.baseScale * (1.5 + pulse * 0.85));
      star.sprite.setAlpha(1);

      this.beaconRing
        .setVisible(true)
        .setPosition(star.sprite.x, star.sprite.y)
        .setScale(0.8 + pulse * 0.55)
        .setAlpha(0.4 + (1 - pulse) * 0.55);

      this.einsteinRing.setAlpha(0.14 + pulse * 0.14).setPosition(star.sprite.x, star.sprite.y).setScale(0.24);
      this.lensIndicator.setVisible(false);
    } else if (this.phase === 'tracking') {
      this.beaconRing.setVisible(false);

      // Advance lens crossing across the star
      ev.progress += ev.speed * dt;

      // Gentle target alignment drift (smooth & approachable for K-12)
      this.targetAlignOffset = Math.sin(this.idleTime * 0.9) * 0.12;
      const err = Math.abs(this.alignOffset - this.targetAlignOffset);
      this.alignmentQuality = Phaser.Math.Clamp(1 - err * 1.35, 0.1, 1.0);
      ev.bestAlignmentQuality = Math.max(ev.bestAlignmentQuality, this.alignmentQuality);

      const { amp, isBlip } = evaluateCurveAt(ev, ev.progress, this.alignmentQuality);
      ev.peakMagnification = Math.max(ev.peakMagnification, amp);

      if (isBlip && !this.blipSoundPlayed) {
        this.blipSoundPlayed = true;
        this.deps.sound.playSfx('blip', 0.8);
      }

      // Position reticle with slight offset showing alignment error
      this.reticle.setPosition(
        star.sprite.x + (this.alignOffset - this.targetAlignOffset) * 34,
        star.sprite.y
      );
      this.reticle.rotation += dt * (0.4 + this.alignmentQuality * 0.9);

      // Show faint invisible lens transit silhouette
      this.lensIndicator
        .setVisible(true)
        .setPosition(star.sprite.x + ev.progress * 44, star.sprite.y + (this.alignOffset - this.targetAlignOffset) * 14);

      // Swell the star and golden Einstein Ring as magnification peaks!
      const ringIntensity = Phaser.Math.Clamp((amp - 1.15) / 4.2, 0, 1);
      star.sprite.setScale(star.baseScale * (1.3 + ringIntensity * 2.2));
      star.sprite.setAlpha(1);

      this.einsteinRing
        .setPosition(star.sprite.x, star.sprite.y)
        .setAlpha(0.18 + ringIntensity * 0.82)
        .setScale(0.24 + ringIntensity * 0.36)
        .setRotation(this.idleTime * 0.55);

      if (ringIntensity > 0.72 && !this.einsteinChimePlayed) {
        this.einsteinChimePlayed = true;
        this.deps.sound.playSfx('einstein_ring', 0.72);
      }

      this.syncAllUI();

      // Auto-capture cleanly once the lens crosses past the peak
      if (ev.progress >= 0.88) {
        this.captureCurrentEvent();
      }
    } else if (this.phase === 'analyzing' || this.phase === 'celebrating') {
      this.beaconRing.setVisible(false);
      this.lensIndicator.setVisible(false);
      this.reticle.setPosition(star.sprite.x, star.sprite.y);
      this.reticle.rotation += dt * 0.3;

      const glowPulse = 0.86 + 0.14 * Math.sin(this.idleTime * 3.0);
      this.einsteinRing
        .setPosition(star.sprite.x, star.sprite.y)
        .setAlpha(glowPulse)
        .setScale(0.56 + 0.03 * Math.sin(this.idleTime * 2.2))
        .setRotation(this.idleTime * 0.38);

      if (this.phase === 'celebrating' && ev.hasBlip) {
        const orbitAngle = this.idleTime * 2.1;
        this.revealedMoon.setPosition(
          star.sprite.x + Math.cos(orbitAngle) * 42,
          star.sprite.y + Math.sin(orbitAngle) * 42
        );
      }
    }

    this.deps.hud.renderOscilloscope(
      ev,
      this.alignmentQuality,
      this.deps.save.unlockedTools,
      this.idleTime
    );
  }

  private handleKeyboard(dt: number): void {
    if (!this.cursors || !this.keysWASD) return;
    const moveLeft = this.cursors.left.isDown || this.keysWASD.A.isDown;
    const moveRight = this.cursors.right.isDown || this.keysWASD.D.isDown;
    const moveUp = this.cursors.up.isDown || this.keysWASD.W.isDown;
    const moveDown = this.cursors.down.isDown || this.keysWASD.S.isDown;

    if (this.phase === 'scanning') {
      const speed = 340 * dt;
      if (moveLeft) this.reticleX -= speed;
      if (moveRight) this.reticleX += speed;
      if (moveUp) this.reticleY -= speed;
      if (moveDown) this.reticleY += speed;
      this.reticleX = Phaser.Math.Clamp(this.reticleX, 40, this.scale.width - 40);
      this.reticleY = Phaser.Math.Clamp(this.reticleY, 70, this.scale.height - 150);

      if (
        Phaser.Input.Keyboard.JustDown(this.keysWASD.SPACE) ||
        Phaser.Input.Keyboard.JustDown(this.keysWASD.ENTER)
      ) {
        this.tryLockNear(this.reticleX, this.reticleY);
      }
    } else if (this.phase === 'tracking') {
      if (moveLeft) {
        this.alignOffset = Phaser.Math.Clamp(this.alignOffset - 1.3 * dt, -1, 1);
        this.deps.hud.setAlignSliderValue(this.alignOffset);
      }
      if (moveRight) {
        this.alignOffset = Phaser.Math.Clamp(this.alignOffset + 1.3 * dt, -1, 1);
        this.deps.hud.setAlignSliderValue(this.alignOffset);
      }
      if (
        (Phaser.Input.Keyboard.JustDown(this.keysWASD.SPACE) ||
          Phaser.Input.Keyboard.JustDown(this.keysWASD.ENTER)) &&
        this.alignmentQuality >= 0.62 &&
        this.activeEvent &&
        this.activeEvent.progress >= -0.35
      ) {
        this.captureCurrentEvent();
      }
    }
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  setPaused(paused: boolean): void {
    this.isPaused = paused;
  }

  getStateSnapshot(): GameStateSnapshot {
    const ev = this.activeEvent;
    return {
      screen: this.phase === 'title' ? 'title' : 'playing',
      phase: this.phase,
      score: this.deps.save.score,
      lives: 3,
      discoveries: this.deps.save.discoveries,
      neighborhood: this.deps.save.currentNeighborhood,
      tutorialStep: this.tutorialStep,
      player: {
        x: Math.round(this.reticleX),
        y: Math.round(this.reticleY),
      },
      activeEvent: ev
        ? {
            id: ev.id,
            lensClass: ev.lensClass,
            durationDays: ev.durationDays,
            hasBlip: ev.hasBlip,
            locked: ev.locked,
            captured: ev.captured,
            peakMagnification: +ev.peakMagnification.toFixed(2),
            alignmentQuality: +this.alignmentQuality.toFixed(2),
          }
        : null,
    };
  }
}
