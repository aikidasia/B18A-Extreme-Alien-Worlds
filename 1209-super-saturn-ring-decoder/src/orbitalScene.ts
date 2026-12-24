import Phaser from 'phaser';
import {
  BadgeTier,
  DustStormState,
  LevelConfig,
  PlayerModelState
} from './types';
import {
  TOTAL_DAYS,
  dayToDiskRadius,
  evaluateOpticalDepthAtRadius,
  getBadgeLabel
} from './simulation';

export interface OrbitalRenderState {
  level: LevelConfig;
  model: PlayerModelState;
  transitDay: number;
  accuracy: number;
  badgeTier: BadgeTier;
  storm: DustStormState;
  highlightedBand: number | null;
  highlightedGap: number | null;
  isTitle: boolean;
}

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

export class OrbitalScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private starSprite!: Phaser.GameObjects.Image;
  private starGlow!: Phaser.GameObjects.Graphics;
  private orbitGuideGfx!: Phaser.GameObjects.Graphics;
  private ringGfx!: Phaser.GameObjects.Graphics;
  private planetSprite!: Phaser.GameObjects.Image;
  private exomoonSprites: Phaser.GameObjects.Image[] = [];
  private dustGfx!: Phaser.GameObjects.Graphics;

  // Rotating trophy zoom badge floating above the star system
  private trophyContainer!: Phaser.GameObjects.Container;
  private trophyHalo!: Phaser.GameObjects.Graphics;
  private trophySprite!: Phaser.GameObjects.Image;
  private trophyAccText!: Phaser.GameObjects.Text;
  private trophyRankText!: Phaser.GameObjects.Text;

  // Ambient twinkling stars + dust storm particles
  private ambientStars: Array<{ x: number; y: number; r: number; phase: number }> = [];
  private dustParticles: DustParticle[] = [];

  private state: OrbitalRenderState | null = null;
  private elapsed = 0;
  private lastBadgeTier: BadgeTier = 'none';
  private badgeZoomPulse = 0;
  private onResizeBound?: () => void;

  // Cached layout geometry
  private centerX = 640;
  private centerY = 260;
  private diskMaxPx = 155;
  private starX = 640;
  private starY = 260;

  constructor() {
    super({ key: 'OrbitalScene' });
  }

  public preload(): void {
    this.load.image('deep_space', 'assets/backgrounds/deep_space.png');
    this.load.image('young_star', 'assets/sprites/young_star.png');
    this.load.image('super_saturn_core', 'assets/sprites/super_saturn_core.png');
    this.load.image('exomoon', 'assets/sprites/exomoon.png');
    this.load.image('trophy_badge', 'assets/sprites/trophy_badge.png');
  }

  public create(): void {
    this.exomoonSprites = [];
    this.elapsed = 0;

    // Background
    this.bg = this.add.image(0, 0, 'deep_space').setOrigin(0.5);

    // Subtle procedural starfield twinkle layer
    this.ambientStars = [];
    for (let i = 0; i < 65; i++) {
      this.ambientStars.push({
        x: Phaser.Math.FloatBetween(0, 1),
        y: Phaser.Math.FloatBetween(0, 1),
        r: Phaser.Math.FloatBetween(0.7, 2.0),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2)
      });
    }

    // Graphics layers in proper depth order
    this.orbitGuideGfx = this.add.graphics();
    this.starGlow = this.add.graphics();

    // Glowing young star J1407
    this.starSprite = this.add.image(0, 0, 'young_star').setOrigin(0.5);

    // Concentric golden ring system (drawn dynamically in front of star)
    this.ringGfx = this.add.graphics();

    // Central gas giant planet core
    this.planetSprite = this.add.image(0, 0, 'super_saturn_core').setOrigin(0.5);

    // Exomoon pool (up to 3)
    for (let i = 0; i < 3; i++) {
      const m = this.add.image(0, 0, 'exomoon').setOrigin(0.5).setVisible(false);
      this.exomoonSprites.push(m);
    }

    // Micrometeorite dust storm particles
    this.dustGfx = this.add.graphics();
    this.dustParticles = [];
    for (let i = 0; i < 90; i++) {
      this.dustParticles.push({
        x: Math.random(),
        y: Math.random(),
        vx: Phaser.Math.FloatBetween(0.18, 0.48),
        vy: Phaser.Math.FloatBetween(-0.06, 0.08),
        size: Phaser.Math.FloatBetween(1.4, 3.6),
        alpha: Phaser.Math.FloatBetween(0.35, 0.9)
      });
    }

    // Rotating Trophy Zoom Badge floating above the star system
    this.trophyHalo = this.add.graphics();
    this.trophySprite = this.add.image(0, 0, 'trophy_badge').setOrigin(0.5);
    this.trophyAccText = this.add
      .text(0, 34, '0.0%', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '13px',
        color: '#ffe28a',
        stroke: '#050916',
        strokeThickness: 4
      })
      .setOrigin(0.5);
    this.trophyRankText = this.add
      .text(0, 49, 'CALIBRATING', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '10px',
        color: '#5ce1ff',
        stroke: '#050916',
        strokeThickness: 3
      })
      .setOrigin(0.5);

    this.trophyContainer = this.add.container(0, 0, [
      this.trophyHalo,
      this.trophySprite,
      this.trophyAccText,
      this.trophyRankText
    ]);
    this.trophyContainer.setDepth(20);

    this.layout();
    this.onResizeBound = () => this.layout();
    this.scale.on('resize', this.onResizeBound);
    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
    });

    this.game.events.emit('orbital-ready');
  }

  public setRenderState(next: OrbitalRenderState): void {
    if (next.badgeTier !== this.lastBadgeTier && next.badgeTier !== 'none') {
      this.badgeZoomPulse = 1.0;
    }
    this.lastBadgeTier = next.badgeTier;
    this.state = next;
  }

  public getPlanetScreenPos(): { x: number; y: number } {
    return {
      x: Math.round(this.planetSprite ? this.planetSprite.x : this.centerX),
      y: Math.round(this.planetSprite ? this.planetSprite.y : this.centerY)
    };
  }

  private layout(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    // Cover-scale deep space background
    const scaleX = w / this.bg.width;
    const scaleY = h / this.bg.height;
    const cover = Math.max(scaleX, scaleY);
    this.bg.setPosition(w * 0.5, h * 0.5).setScale(cover);

    // Position orbital stage in the open upper-center band above the bottom console
    const isPortrait = h > w;
    const isShortLandscape = h < 460;
    const stageTop = isShortLandscape ? 54 : 74;
    const consoleReserve = this.state?.isTitle
      ? Math.min(220, h * 0.34)
      : isPortrait
        ? Math.min(350, h * 0.45)
        : isShortLandscape
          ? Math.min(185, h * 0.48)
          : Math.min(250, h * 0.37);

    const usableH = Math.max(120, h - stageTop - consoleReserve);
    this.centerX = w * 0.5;
    this.centerY = stageTop + usableH * 0.54;
    this.starX = this.centerX;
    this.starY = this.centerY;

    // Scale ring disk cleanly to available stage height & width
    this.diskMaxPx = Math.max(64, Math.min(usableH * 0.44, w * 0.24, 175));

    // Scale celestial sprites consistently
    const starDisplaySize = Math.max(42, this.diskMaxPx * 0.42);
    this.starSprite
      .setPosition(this.starX, this.starY)
      .setScale(starDisplaySize / 256);

    const planetDisplaySize = Math.max(24, this.diskMaxPx * 0.27);
    this.planetSprite.setScale(planetDisplaySize / 256);

    const moonDisplaySize = Math.max(12, this.diskMaxPx * 0.11);
    for (const m of this.exomoonSprites) {
      m.setScale(moonDisplaySize / 256);
    }

    // Float rotating trophy zoom badge above the star system (top-right of orbital stage)
    const trophyScale = isShortLandscape ? 0.19 : 0.24;
    this.trophySprite.setScale(trophyScale);
    const trophyX = Math.min(w - 72, this.centerX + this.diskMaxPx * 1.48);
    const trophyY = Math.max(stageTop + 34, this.centerY - this.diskMaxPx * 0.62);
    this.trophyContainer.setPosition(
      isPortrait ? w - 64 : trophyX,
      isPortrait ? stageTop + 42 : trophyY
    );
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.elapsed += dt;
    if (this.badgeZoomPulse > 0) {
      this.badgeZoomPulse = Math.max(0, this.badgeZoomPulse - dt * 1.6);
    }

    if (!this.state) return;

    this.layout();

    const { level, model, transitDay, accuracy, badgeTier, storm, isTitle } = this.state;

    // Planet horizontal transit offset relative to star (Day 0 = left, Day 28 = centered, Day 56 = right)
    const normX = ((transitDay - TOTAL_DAYS / 2) / (TOTAL_DAYS / 2)) * 1.06;
    const planetX = this.starX + normX * this.diskMaxPx;
    const planetY = this.starY - level.impactParam * this.diskMaxPx;

    // Current star attenuation from the ring disk
    const rNow = dayToDiskRadius(transitDay, level.impactParam);
    const currentTau = evaluateOpticalDepthAtRadius(
      level,
      model.densities,
      model.gapWidths,
      rNow
    );
    const starBrightness = 1 - currentTau;

    // 1. Draw ambient twinkling stars + orbital transit track
    this.orbitGuideGfx.clear();
    const w = this.scale.width;
    const h = this.scale.height;
    for (const s of this.ambientStars) {
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(this.elapsed * 1.4 + s.phase));
      this.orbitGuideGfx.fillStyle(0xdfeaff, tw * 0.55);
      this.orbitGuideGfx.fillCircle(s.x * w, s.y * h, s.r);
    }

    // Subtle dashed orbital transit path line
    this.orbitGuideGfx.lineStyle(1.2, 0x5ce1ff, 0.22);
    this.orbitGuideGfx.beginPath();
    this.orbitGuideGfx.moveTo(this.starX - this.diskMaxPx * 1.35, planetY);
    this.orbitGuideGfx.lineTo(this.starX + this.diskMaxPx * 1.35, planetY);
    this.orbitGuideGfx.strokePath();

    // 2. Draw young star corona glow (soft feathered gradient, dims live during eclipse!)
    this.starGlow.clear();
    const maxGlowR = this.diskMaxPx * (0.48 + 0.16 * starBrightness);
    const glowLayers = 10;
    for (let i = glowLayers; i >= 1; i--) {
      const t = i / glowLayers;
      const r = maxGlowR * t;
      const alpha = (1 - t) * (1 - t) * (0.09 + 0.16 * starBrightness);
      const col = t > 0.55 ? 0xffae42 : 0xffe6a3;
      this.starGlow.fillStyle(col, alpha);
      this.starGlow.fillCircle(this.starX, this.starY, r);
    }

    this.starSprite.setAlpha(0.45 + 0.55 * starBrightness);
    this.starSprite.rotation += dt * 0.08;

    // 3. Draw colossal concentric golden ring disk
    this.ringGfx.clear();
    const ringsCount = 46;
    const rStart = 0.15;
    const rEnd = 0.99;
    const dr = (rEnd - rStart) / ringsCount;

    for (let i = 0; i < ringsCount; i++) {
      const rMid = rStart + (i + 0.5) * dr;
      const tau = evaluateOpticalDepthAtRadius(
        level,
        model.densities,
        model.gapWidths,
        rMid
      );
      if (tau <= 0.025) continue;

      // Determine band color + highlight glow
      let color = 0xf6c453;
      let isHighlighted = false;
      for (let b = 0; b < level.bands.length; b++) {
        const band = level.bands[b];
        if (rMid >= band.innerRadius && rMid <= band.outerRadius) {
          color = band.colorHex;
          if (this.state.highlightedBand === b) {
            isHighlighted = true;
          }
          break;
        }
      }

      const pxRadius = rMid * this.diskMaxPx;
      const strokeW = Math.max(1.8, dr * this.diskMaxPx * 1.18);
      const alpha = Phaser.Math.Clamp(tau * 0.88, 0.06, 0.92);

      this.ringGfx.lineStyle(
        strokeW,
        isHighlighted ? 0xfff0a6 : color,
        isHighlighted ? Math.min(1, alpha + 0.22) : alpha
      );
      this.ringGfx.strokeCircle(planetX, planetY, pxRadius);
    }

    // Subtle cyan outline on highlighted exomoon gap
    if (this.state.highlightedGap !== null) {
      const g = level.gaps[this.state.highlightedGap];
      if (g) {
        const gRadius = g.centerRadius * this.diskMaxPx;
        this.ringGfx.lineStyle(1.6, 0x5ce1ff, 0.65);
        this.ringGfx.strokeCircle(planetX, planetY, gRadius);
      }
    }

    // Position planet core
    this.planetSprite.setPosition(planetX, planetY);
    this.planetSprite.rotation -= dt * 0.12;

    // Position orbiting exomoons inside each carved gap
    for (let i = 0; i < this.exomoonSprites.length; i++) {
      const sprite = this.exomoonSprites[i];
      const gap = level.gaps[i];
      if (!gap) {
        sprite.setVisible(false);
        continue;
      }
      sprite.setVisible(true);
      const angle = this.elapsed * gap.orbitSpeed + i * 2.1;
      const orbitR = gap.centerRadius * this.diskMaxPx;
      sprite.setPosition(
        planetX + Math.cos(angle) * orbitR,
        planetY + Math.sin(angle) * orbitR
      );
      // Scale exomoon subtly with player's gap width slider so carving feels tangible
      const widthFactor = 0.72 + 0.45 * (model.gapWidths[i] ?? gap.initialWidth);
      const baseScale = Math.max(12, this.diskMaxPx * 0.11) / 256;
      sprite.setScale(baseScale * widthFactor);
    }

    // 4. Update Rotating Trophy Zoom Badge floating above the star system
    this.trophyContainer.setVisible(!isTitle);
    if (!isTitle) {
      this.trophySprite.rotation = Math.sin(this.elapsed * 0.9) * 0.25 + this.elapsed * 0.32;
      const pulseScale = 1 + Math.sin(this.elapsed * 2.2) * 0.03 + this.badgeZoomPulse * 0.26;
      this.trophyContainer.setScale(pulseScale);

      this.trophyHalo.clear();
      const haloColor =
        badgeTier === 'ace'
          ? 0x5cf2a2
          : badgeTier === 'gold'
            ? 0xffe28a
            : badgeTier === 'silver'
              ? 0x9be7ff
              : 0xf6c453;
      this.trophyHalo.lineStyle(2, haloColor, 0.5 + 0.25 * Math.sin(this.elapsed * 3));
      this.trophyHalo.strokeCircle(0, 0, 32);
      this.trophyHalo.fillStyle(haloColor, 0.12);
      this.trophyHalo.fillCircle(0, 0, 30);

      this.trophyAccText.setText(`${accuracy.toFixed(1)}%`);
      this.trophyRankText.setText(getBadgeLabel(badgeTier).toUpperCase());
    }

    // 5. Render Micrometeorite Dust Storm particles when active
    this.dustGfx.clear();
    if (storm.active && storm.intensity > 0.02) {
      for (const p of this.dustParticles) {
        p.x = (p.x + p.vx * dt * (0.6 + storm.intensity)) % 1;
        p.y = (p.y + p.vy * dt + 1) % 1;
        this.dustGfx.fillStyle(0xffa95c, p.alpha * storm.intensity * 0.8);
        this.dustGfx.fillCircle(p.x * w, p.y * h, p.size);
        this.dustGfx.lineStyle(1, 0xffd59e, p.alpha * storm.intensity * 0.45);
        this.dustGfx.lineBetween(
          p.x * w,
          p.y * h,
          p.x * w - p.vx * 36,
          p.y * h - p.vy * 36
        );
      }
    }
  }
}
