import Phaser from 'phaser';
import { ElementMix } from '../types';

interface DebrisMote {
  angle: number;
  radiusFrac: number;
  speed: number;
  size: number;
  alpha: number;
  color: number;
  eccentricity: number;
}

interface WindStreak {
  angle: number;
  dist: number;
  speed: number;
  len: number;
  alpha: number;
}

export class StarScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private starCore!: Phaser.GameObjects.Image;
  private starGlow!: Phaser.GameObjects.Arc;
  private debrisRingInner!: Phaser.GameObjects.Image;
  private debrisRingOuter!: Phaser.GameObjects.Image;
  private flareWave!: Phaser.GameObjects.Arc;
  private particleGfx!: Phaser.GameObjects.Graphics;

  private motes: DebrisMote[] = [];
  private windStreaks: WindStreak[] = [];
  private elapsedSec = 0;

  private starCenterX = 640;
  private starCenterY = 360;
  private baseRadius = 180;

  private currentMix: ElementMix = { Fe: 50, Mg: 50, Si: 50, O: 50 };
  private spectrumLocked = false;
  private flareIntensity = 0; // 0..1
  private windUrgency = 0; // 0..1 (higher when timer is low)
  private isTitleScreen = true;

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'StarScene' });
  }

  preload(): void {
    if (!this.textures.exists('deep_space')) {
      this.load.image('deep_space', 'assets/backgrounds/deep_space.png');
    }
    if (!this.textures.exists('white_dwarf_core')) {
      this.load.image('white_dwarf_core', 'assets/sprites/white_dwarf_core.png');
    }
    if (!this.textures.exists('debris_ring')) {
      this.load.image('debris_ring', 'assets/sprites/debris_ring.png');
    }
  }

  create(): void {
    this.elapsedSec = 0;
    this.flareIntensity = 0;
    this.windUrgency = 0;

    this.bg = this.add.image(0, 0, 'deep_space').setOrigin(0.5);

    // Subtle radial atmospheric glow behind the white dwarf
    this.starGlow = this.add.circle(0, 0, 120, 0x9be7ff, 0.16);
    this.starGlow.setBlendMode(Phaser.BlendModes.ADD);

    // Outer faint counter-rotating debris ring
    this.debrisRingOuter = this.add.image(0, 0, 'debris_ring').setOrigin(0.5);
    this.debrisRingOuter.setAlpha(0.45);

    // Inner bright planetary accretion ring
    this.debrisRingInner = this.add.image(0, 0, 'debris_ring').setOrigin(0.5);
    this.debrisRingInner.setAlpha(0.92);

    // Central blazing diamond-white dwarf star
    this.starCore = this.add.image(0, 0, 'white_dwarf_core').setOrigin(0.5);

    // Amber solar flare shockwave ring
    this.flareWave = this.add.circle(0, 0, 60, 0xff9f1c, 0);
    this.flareWave.setStrokeStyle(4, 0xffb703, 0);
    this.flareWave.setBlendMode(Phaser.BlendModes.ADD);

    // Procedural orbiting dust & stellar wind streak layer
    this.particleGfx = this.add.graphics();

    this.initParticles();
    this.layout(this.scale.width, this.scale.height);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });
  }

  private initParticles(): void {
    this.motes = [];
    const palette = [0xffb266, 0x70e8ff, 0xf6de7a, 0x72f0b0, 0xffffff];
    for (let i = 0; i < 42; i++) {
      this.motes.push({
        angle: (Math.PI * 2 * i) / 42 + Math.random() * 0.25,
        radiusFrac: 0.56 + Math.random() * 0.62,
        speed: (0.18 + Math.random() * 0.26) * (i % 3 === 0 ? -1 : 1),
        size: 1.4 + Math.random() * 2.4,
        alpha: 0.45 + Math.random() * 0.5,
        color: palette[i % palette.length],
        eccentricity: 0.92 + Math.random() * 0.14
      });
    }

    this.windStreaks = [];
    for (let i = 0; i < 20; i++) {
      this.windStreaks.push({
        angle: Math.random() * Math.PI * 2,
        dist: 0.3 + Math.random() * 1.4,
        speed: 0.35 + Math.random() * 0.45,
        len: 14 + Math.random() * 24,
        alpha: 0.18 + Math.random() * 0.28
      });
    }
  }

  public setMode(isTitle: boolean): void {
    if (this.isTitleScreen !== isTitle) {
      this.isTitleScreen = isTitle;
      if (this.scale) {
        this.layout(this.scale.width, this.scale.height);
      }
    }
  }

  public syncLabState(
    mix: ElementMix,
    locked: boolean,
    flareIntensity: number,
    windUrgency: number
  ): void {
    this.currentMix = mix;
    this.spectrumLocked = locked;
    this.flareIntensity = Phaser.Math.Clamp(flareIntensity, 0, 1);
    this.windUrgency = Phaser.Math.Clamp(windUrgency, 0, 1);
  }

  public stepSimulation(dtSec: number): void {
    const dt = Math.min(Math.max(dtSec, 0), 0.1);
    this.elapsedSec += dt;

    if (!this.starCore || !this.debrisRingInner) return;

    // Gentle star pulse + flare surge
    const baseStarScale = (this.baseRadius * 0.92) / 512;
    const pulse = 1 + Math.sin(this.elapsedSec * 2.4) * 0.025 + this.flareIntensity * 0.08;
    this.starCore.setScale(baseStarScale * pulse);
    this.starCore.rotation = this.elapsedSec * 0.04;

    // Glow halo
    const glowScale = 1 + Math.sin(this.elapsedSec * 1.8) * 0.08 + this.flareIntensity * 0.35;
    this.starGlow.setScale(glowScale);
    this.starGlow.setFillStyle(
      this.flareIntensity > 0.15 ? 0xffae33 : this.spectrumLocked ? 0x62f5b4 : 0x9be7ff,
      0.16 + this.flareIntensity * 0.24 + (this.spectrumLocked ? 0.08 : 0)
    );

    // Debris rings rotate smoothly; speed increases slightly under stellar wind pressure
    const speedMult = 1 + this.windUrgency * 0.8 + this.flareIntensity * 1.2;
    this.debrisRingInner.rotation += dt * 0.22 * speedMult;
    this.debrisRingOuter.rotation -= dt * 0.11 * speedMult;

    // Tint debris ring subtly toward dominant elemental mix or amber flare
    const ringTint = this.computeRingTint();
    this.debrisRingInner.setTint(ringTint);
    this.debrisRingOuter.setTint(ringTint);

    // Amber flare shockwave
    if (this.flareIntensity > 0.02) {
      const wavePhase = (this.elapsedSec * 1.4) % 1;
      const waveR = this.baseRadius * (0.42 + wavePhase * 1.15);
      this.flareWave.setPosition(this.starCenterX, this.starCenterY);
      this.flareWave.setRadius(waveR);
      this.flareWave.setStrokeStyle(
        3 + this.flareIntensity * 4,
        0xffa726,
        (1 - wavePhase) * this.flareIntensity * 0.78
      );
    } else {
      this.flareWave.setStrokeStyle(0, 0xffa726, 0);
    }

    // Draw orbiting debris motes and outward stellar wind streaks
    this.particleGfx.clear();

    for (const m of this.motes) {
      m.angle += dt * m.speed * speedMult;
      const r = this.baseRadius * m.radiusFrac;
      const x = this.starCenterX + Math.cos(m.angle) * r;
      const y = this.starCenterY + Math.sin(m.angle) * r * m.eccentricity;
      const col = this.flareIntensity > 0.25 ? 0xffb347 : m.color;
      this.particleGfx.fillStyle(col, m.alpha);
      this.particleGfx.fillCircle(x, y, m.size);
    }

    const windAlphaBase = 0.12 + this.windUrgency * 0.35 + this.flareIntensity * 0.35;
    const windColor = this.flareIntensity > 0.2 ? 0xffaa33 : 0xb8ecff;
    for (const w of this.windStreaks) {
      w.dist += dt * w.speed * (0.8 + this.windUrgency * 1.8 + this.flareIntensity * 1.6);
      if (w.dist > 1.75) {
        w.dist = 0.32 + Math.random() * 0.12;
        w.angle = Math.random() * Math.PI * 2;
      }
      const r0 = this.baseRadius * w.dist;
      const r1 = r0 + w.len * (1 + this.windUrgency * 0.7);
      const x0 = this.starCenterX + Math.cos(w.angle) * r0;
      const y0 = this.starCenterY + Math.sin(w.angle) * r0;
      const x1 = this.starCenterX + Math.cos(w.angle) * r1;
      const y1 = this.starCenterY + Math.sin(w.angle) * r1;
      const fade = Math.sin(Math.min(1, (w.dist - 0.3) / 1.45) * Math.PI);
      this.particleGfx.lineStyle(1.5, windColor, Math.max(0, fade * w.alpha * windAlphaBase * 2.2));
      this.particleGfx.beginPath();
      this.particleGfx.moveTo(x0, y0);
      this.particleGfx.lineTo(x1, y1);
      this.particleGfx.strokePath();
    }
  }

  private computeRingTint(): number {
    if (this.flareIntensity > 0.2) {
      return 0xffb85c;
    }
    const { Fe, Mg, Si, O } = this.currentMix;
    const total = Math.max(1, Fe + Mg + Si + O);
    // Blend subtle elemental hues while keeping white-star brightness high
    const r = Math.min(255, Math.round(185 + (Fe * 70 + Si * 60) / total));
    const g = Math.min(255, Math.round(190 + (Mg * 65 + O * 45 + Si * 40) / total));
    const b = Math.min(255, Math.round(180 + (O * 75 + Mg * 30) / total));
    return (r << 16) | (g << 8) | b;
  }

  private layout(width: number, height: number): void {
    if (!this.bg || !this.starCore) return;
    const w = Math.max(1, width);
    const h = Math.max(1, height);

    // Cover background cleanly
    this.bg.setPosition(w * 0.5, h * 0.5);
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setScale(bgScale * 1.03);

    const isPortrait = h > w * 1.05;
    if (this.isTitleScreen) {
      this.starCenterX = w * 0.5;
      this.starCenterY = isPortrait ? h * 0.28 : h * 0.31;
      this.baseRadius = Math.min(w, h) * (isPortrait ? 0.30 : 0.26);
    } else if (isPortrait) {
      // Portrait gameplay: star floats cleanly in upper-middle observatory band
      this.starCenterX = w * 0.5;
      this.starCenterY = Math.max(132, h * 0.21);
      this.baseRadius = Math.min(w * 0.28, h * 0.13);
    } else {
      // Landscape gameplay: star centered in the left/center viewport window beside the lab console
      const compact = w < 900;
      this.starCenterX = w * (compact ? 0.28 : 0.31);
      this.starCenterY = h * 0.54;
      this.baseRadius = Math.min(w * (compact ? 0.21 : 0.23), h * 0.34);
    }

    this.starCore.setPosition(this.starCenterX, this.starCenterY);
    this.starGlow.setPosition(this.starCenterX, this.starCenterY);
    this.starGlow.setRadius(this.baseRadius * 0.72);

    this.debrisRingInner.setPosition(this.starCenterX, this.starCenterY);
    this.debrisRingInner.setScale((this.baseRadius * 2.08) / 512);

    this.debrisRingOuter.setPosition(this.starCenterX, this.starCenterY);
    this.debrisRingOuter.setScale((this.baseRadius * 2.52) / 512);

    this.flareWave.setPosition(this.starCenterX, this.starCenterY);
  }

  public getStarPosition(): { x: number; y: number } {
    return { x: Math.round(this.starCenterX), y: Math.round(this.starCenterY) };
  }

  update(_time: number, delta: number): void {
    this.stepSimulation(delta / 1000);
  }
}
