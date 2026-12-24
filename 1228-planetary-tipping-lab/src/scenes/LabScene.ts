import Phaser from 'phaser';
import type { ClimateDials, ClimateSnapshot, LoggedDataPoint, StarConfig, StarId } from '../types';
import { STARS } from '../data/stars';
import { sampleFeedbackCurve } from '../sim/climateModel';

interface LabSceneCallbacks {
  onReady: () => void;
  onTick: (dtSec: number) => void;
  getState: () => {
    star: StarConfig;
    dials: ClimateDials;
    snapshot: ClimateSnapshot;
    loggedPoints: LoggedDataPoint[];
    isPlaying: boolean;
  };
}

// Per-texture visual alignment derived from generated sprite `parts.body` boxes
const PLANET_META: Record<string, { bodySize: number; centerX: number; centerY: number }> = {
  planet_habitable: { bodySize: 461, centerX: 256.5, centerY: 255.5 },
  planet_snowball: { bodySize: 424, centerX: 256.0, centerY: 282.5 },
  planet_venus: { bodySize: 411, centerX: 255.5, centerY: 285.5 },
};

const STAR_META: Record<string, { bodySize: number; centerX: number; centerY: number }> = {
  star_yellow: { bodySize: 199, centerX: 128.5, centerY: 128.5 },
  star_red: { bodySize: 157, centerX: 127.5, centerY: 156.5 },
  star_blue: { bodySize: 156, centerX: 128.0, centerY: 153.0 },
};

interface AmbientParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  kind: 'ice' | 'steam' | 'spark';
}

export class LabScene extends Phaser.Scene {
  private callbacks!: LabSceneCallbacks;
  private bgImage!: Phaser.GameObjects.Image;
  private starSprite!: Phaser.GameObjects.Image;
  private planetHab!: Phaser.GameObjects.Image;
  private planetSnow!: Phaser.GameObjects.Image;
  private planetVenus!: Phaser.GameObjects.Image;
  private gfxBack!: Phaser.GameObjects.Graphics;
  private gfxFront!: Phaser.GameObjects.Graphics;

  // Canvas labels for Balance Scale & Feedback Curve
  private txtScaleTitle!: Phaser.GameObjects.Text;
  private txtPanLeft!: Phaser.GameObjects.Text;
  private txtPanRight!: Phaser.GameObjects.Text;
  private txtGraphTitle!: Phaser.GameObjects.Text;
  private txtGraphLeft!: Phaser.GameObjects.Text;
  private txtGraphMid!: Phaser.GameObjects.Text;
  private txtGraphRight!: Phaser.GameObjects.Text;
  private txtPlanetTag!: Phaser.GameObjects.Text;
  private txtStarTag!: Phaser.GameObjects.Text;

  private particles: AmbientParticle[] = [];
  private animTime = 0;
  private beamAngle = 0;
  private currentStarId: StarId = 'g_star';
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  // Computed layout regions
  private starX = 180;
  private starY = 260;
  private starRadius = 64;
  private planetX = 480;
  private planetY = 275;
  private planetRadius = 96;
  private fulcrumX = 480;
  private fulcrumY = 435;
  private fulcrumWidth = 220;
  private graphRect = { x: 760, y: 120, w: 340, h: 250 };
  private isCompact = false;

  constructor() {
    super('LabScene');
  }

  public bindCallbacks(cb: LabSceneCallbacks): void {
    this.callbacks = cb;
  }

  public preload(): void {
    this.load.image('space_lab_bg', 'assets/backgrounds/space_lab_bg.png');
    this.load.image('planet_habitable', 'assets/sprites/planet_habitable.png');
    this.load.image('planet_snowball', 'assets/sprites/planet_snowball.png');
    this.load.image('planet_venus', 'assets/sprites/planet_venus.png');
    this.load.image('star_yellow', 'assets/sprites/star_yellow.png');
    this.load.image('star_red', 'assets/sprites/star_red.png');
    this.load.image('star_blue', 'assets/sprites/star_blue.png');
  }

  public create(): void {
    this.particles = [];
    this.animTime = 0;
    this.beamAngle = 0;

    this.bgImage = this.add.image(0, 0, 'space_lab_bg').setOrigin(0.5, 0.5).setDepth(0);
    this.gfxBack = this.add.graphics().setDepth(2);

    this.starSprite = this.add.image(0, 0, 'star_yellow').setDepth(4);
    this.planetHab = this.add.image(0, 0, 'planet_habitable').setDepth(5);
    this.planetSnow = this.add.image(0, 0, 'planet_snowball').setDepth(6).setAlpha(0);
    this.planetVenus = this.add.image(0, 0, 'planet_venus').setDepth(7).setAlpha(0);

    this.gfxFront = this.add.graphics().setDepth(9);

    const fontLabel = {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#e8f4ff',
      stroke: '#050c1a',
      strokeThickness: 3,
    };

    const fontMono = {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#d4ecff',
      stroke: '#050c1a',
      strokeThickness: 3,
    };

    this.txtScaleTitle = this.add.text(0, 0, 'ENERGY BALANCE FULCRUM', { ...fontLabel, fontSize: '12px', color: '#9ed2ff' }).setOrigin(0.5).setDepth(11);
    this.txtPanLeft = this.add.text(0, 0, 'SUN IN\n240 W/m²', { ...fontMono, align: 'center', color: '#ffe394' }).setOrigin(0.5).setDepth(11);
    this.txtPanRight = this.add.text(0, 0, 'HEAT OUT\n240 W/m²', { ...fontMono, align: 'center', color: '#8eefff' }).setOrigin(0.5).setDepth(11);

    this.txtGraphTitle = this.add.text(0, 0, 'FEEDBACK CURVE & TIPPING CLIFFS', { ...fontLabel, fontSize: '12px', color: '#bfe4ff' }).setOrigin(0.5, 0).setDepth(11);
    this.txtGraphLeft = this.add.text(0, 0, 'SNOWBALL', { ...fontLabel, fontSize: '11px', color: '#74eeff' }).setOrigin(0, 1).setDepth(11);
    this.txtGraphMid = this.add.text(0, 0, 'HABITABLE', { ...fontLabel, fontSize: '11px', color: '#58f2a8' }).setOrigin(0.5, 1).setDepth(11);
    this.txtGraphRight = this.add.text(0, 0, 'VENUS', { ...fontLabel, fontSize: '11px', color: '#ff7d6b' }).setOrigin(1, 1).setDepth(11);

    this.txtPlanetTag = this.add.text(0, 0, '', { ...fontLabel, fontSize: '13px', color: '#eef7ff' }).setOrigin(0.5).setDepth(11);
    this.txtStarTag = this.add.text(0, 0, '', { ...fontLabel, fontSize: '12px', color: '#ffe394' }).setOrigin(0.5).setDepth(11);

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

    this.callbacks?.onReady();
  }

  private layout(w: number, h: number): void {
    // Cover-scale background
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    const portrait = h > w * 1.05;
    const shortLandscape = h < 500;
    this.isCompact = portrait || w < 860;

    // Safe vertical play zone between top HUD and bottom control deck
    const topSafe = shortLandscape ? 58 : portrait ? 108 : 78;
    const bottomSafe = shortLandscape ? 94 : portrait ? 245 : 138;
    const availH = Math.max(180, h - topSafe - bottomSafe);
    const midY = topSafe + availH * 0.45;

    if (portrait) {
      // Portrait phone: Star top-left, Planet top-center-right, Fulcrum below planet, Graph below fulcrum
      this.starRadius = Math.min(44, w * 0.11);
      this.planetRadius = Math.min(68, w * 0.17, availH * 0.18);
      this.starX = w * 0.17;
      this.starY = topSafe + this.planetRadius + 16;
      this.planetX = w * 0.56;
      this.planetY = this.starY;

      this.fulcrumX = w * 0.5;
      this.fulcrumY = this.planetY + this.planetRadius + 46;
      this.fulcrumWidth = Math.min(240, w * 0.62);

      const gTop = this.fulcrumY + 46;
      const gH = Math.max(115, Math.min(175, h - bottomSafe - gTop - 8));
      this.graphRect = {
        x: 16,
        y: gTop,
        w: w - 32,
        h: gH,
      };
    } else {
      // Desktop & Landscape phone: Star left | Planet + Fulcrum center | Feedback Curve right
      const graphW = Math.min(360, Math.max(220, w * 0.29));
      const graphH = Math.min(230, Math.max(135, availH * 0.54));
      this.graphRect = {
        x: w - graphW - 22,
        y: topSafe + 10,
        w: graphW,
        h: graphH,
      };

      const stageW = this.graphRect.x - 24;
      this.starRadius = Math.min(68, stageW * 0.1, availH * 0.17);
      this.planetRadius = Math.min(104, stageW * 0.165, availH * 0.25);

      this.starX = Math.max(this.starRadius + 24, stageW * 0.18);
      this.starY = midY - availH * 0.06;

      this.planetX = stageW * 0.57;
      this.planetY = midY - availH * 0.08;

      this.fulcrumX = this.planetX;
      this.fulcrumY = this.planetY + this.planetRadius + (shortLandscape ? 38 : 66);
      this.fulcrumWidth = Math.min(260, stageW * 0.46);
    }

    this.positionCelestialSprites(this.currentStarId);

    this.txtGraphTitle.setPosition(this.graphRect.x + this.graphRect.w * 0.5, this.graphRect.y + 8);
    this.txtGraphLeft.setPosition(this.graphRect.x + 10, this.graphRect.y + this.graphRect.h - 6);
    this.txtGraphMid.setPosition(this.graphRect.x + this.graphRect.w * 0.47, this.graphRect.y + this.graphRect.h - 6);
    this.txtGraphRight.setPosition(this.graphRect.x + this.graphRect.w - 10, this.graphRect.y + this.graphRect.h - 6);
    this.txtScaleTitle.setPosition(this.fulcrumX, this.fulcrumY + (this.isCompact ? 26 : 32));
  }

  private positionCelestialSprites(starId: StarId): void {
    const starCfg = STARS[starId];
    if (this.starSprite.texture.key !== starCfg.spriteKey) {
      this.starSprite.setTexture(starCfg.spriteKey);
    }
    const sm = STAR_META[starCfg.spriteKey] ?? STAR_META.star_yellow;
    const starScale = (this.starRadius * 2) / sm.bodySize;
    this.starSprite
      .setScale(starScale)
      .setPosition(
        this.starX + (128 - sm.centerX) * starScale,
        this.starY + (128 - sm.centerY) * starScale,
      );

    this.txtStarTag
      .setText(starCfg.shortName.toUpperCase())
      .setColor(starCfg.colorHex)
      .setPosition(this.starX, this.starY + this.starRadius + 16);

    const alignPlanet = (img: Phaser.GameObjects.Image, key: string) => {
      const m = PLANET_META[key];
      const sc = (this.planetRadius * 2) / m.bodySize;
      img
        .setScale(sc)
        .setPosition(
          this.planetX + (256 - m.centerX) * sc,
          this.planetY + (256 - m.centerY) * sc,
        );
    };

    alignPlanet(this.planetHab, 'planet_habitable');
    alignPlanet(this.planetSnow, 'planet_snowball');
    alignPlanet(this.planetVenus, 'planet_venus');

    this.txtPlanetTag.setPosition(this.planetX, this.planetY - this.planetRadius - 16);
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.animTime += dt;
    this.callbacks?.onTick(dt);

    const state = this.callbacks?.getState();
    if (!state) return;

    if (state.star.id !== this.currentStarId) {
      this.currentStarId = state.star.id;
      this.positionCelestialSprites(this.currentStarId);
    }

    const { star, dials, snapshot, loggedPoints } = state;

    // Cross-fade planet states smoothly
    const snowAlpha = Phaser.Math.Clamp((snapshot.iceFraction - 0.14) / 0.82, 0, 1);
    const venusAlpha = Phaser.Math.Clamp((snapshot.vaporFraction - 0.18) / 0.78, 0, 1);
    this.planetSnow.setAlpha(snowAlpha);
    this.planetVenus.setAlpha(venusAlpha);

    // Subtle breathing / rotation feel on star & planet
    const starPulse = 1 + Math.sin(this.animTime * 2.2) * 0.025;
    const sm = STAR_META[star.spriteKey] ?? STAR_META.star_yellow;
    const baseStarScale = (this.starRadius * 2) / sm.bodySize;
    this.starSprite.setScale(baseStarScale * starPulse);

    // Planet tag
    const icePct = Math.round(snapshot.iceFraction * 100);
    const steamPct = Math.round(snapshot.vaporFraction * 100);
    this.txtPlanetTag.setText(`Ice ${icePct}%  •  Steam ${steamPct}%  •  Albedo ${Math.round(snapshot.effectiveAlbedo * 100)}%`);

    // Spawn ambient ice crystals or steam puffs
    this.updateParticles(dt, snapshot);

    // Redraw vector energy flows, balance scale fulcrum, and live feedback curve
    this.gfxBack.clear();
    this.gfxFront.clear();

    this.drawEnergyBeams(star, snapshot);
    this.drawPlanetAura(snapshot);
    this.drawParticles();
    this.drawBalanceFulcrum(snapshot);
    this.drawFeedbackGraph(star, dials, snapshot, loggedPoints);
  }

  private updateParticles(dt: number, snap: ClimateSnapshot): void {
    if (this.particles.length < 36) {
      if (snap.iceFraction > 0.35 && Math.random() < dt * 10 * snap.iceFraction) {
        const ang = Math.random() * Math.PI * 2;
        const r = this.planetRadius * (0.85 + Math.random() * 0.25);
        this.particles.push({
          x: this.planetX + Math.cos(ang) * r,
          y: this.planetY + Math.sin(ang) * r,
          vx: Math.cos(ang) * 14,
          vy: Math.sin(ang) * 14 - 4,
          life: 0,
          maxLife: 1.4 + Math.random() * 0.8,
          size: 2.5 + Math.random() * 2.5,
          kind: 'ice',
        });
      }
      if (snap.vaporFraction > 0.3 && Math.random() < dt * 12 * snap.vaporFraction) {
        const ang = -Math.PI * 0.85 + Math.random() * Math.PI * 0.7;
        const r = this.planetRadius * 0.92;
        this.particles.push({
          x: this.planetX + Math.cos(ang) * r,
          y: this.planetY + Math.sin(ang) * r,
          vx: Math.cos(ang) * 18 + (Math.random() - 0.5) * 10,
          vy: Math.sin(ang) * 18 - 10,
          life: 0,
          maxLife: 1.2 + Math.random() * 0.8,
          size: 4 + Math.random() * 5,
          kind: 'steam',
        });
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
      }
    }
  }

  private drawParticles(): void {
    for (const p of this.particles) {
      const alpha = Math.sin((p.life / p.maxLife) * Math.PI);
      if (p.kind === 'ice') {
        this.gfxFront.fillStyle(0x9ff6ff, alpha * 0.8);
        this.gfxFront.fillCircle(p.x, p.y, p.size);
      } else {
        this.gfxFront.fillStyle(0xffa45b, alpha * 0.48);
        this.gfxFront.fillCircle(p.x, p.y, p.size * (1 + p.life * 0.5));
      }
    }
  }

  private drawEnergyBeams(star: StarConfig, snap: ClimateSnapshot): void {
    const g = this.gfxBack;

    // 1. Incoming Sunlight Rays from Star -> Planet
    const rayCount = 5;
    const dx = this.planetX - this.starX;
    const dy = this.planetY - this.starY;
    const dist = Math.hypot(dx, dy);
    const nx = dx / Math.max(1, dist);
    const ny = dy / Math.max(1, dist);
    const px = -ny;
    const py = nx;

    const solarStrength = Phaser.Math.Clamp(snap.incomingSolarWm2 / 420, 0.35, 1.2);
    const startDist = this.starRadius * 0.9;
    const endDist = dist - this.planetRadius * 0.96;

    for (let i = 0; i < rayCount; i++) {
      const offsetFrac = (i / (rayCount - 1) - 0.5) * 1.25;
      const off = offsetFrac * this.planetRadius * 0.7;
      const sx = this.starX + nx * startDist + px * off * 0.45;
      const sy = this.starY + ny * startDist + py * off * 0.45;
      const ex = this.starX + nx * endDist + px * off;
      const ey = this.starY + ny * endDist + py * off;

      g.lineStyle(2 + solarStrength * 2.5, star.colorInt, 0.24 * solarStrength);
      g.beginPath();
      g.moveTo(sx, sy);
      g.lineTo(ex, ey);
      g.strokePath();

      // Animated light pulse traveling along the ray
      const phase = (this.animTime * 0.85 + i * 0.21) % 1;
      const bx = Phaser.Math.Linear(sx, ex, phase);
      const by = Phaser.Math.Linear(sy, ey, phase);
      g.fillStyle(0xffffff, 0.72 * solarStrength);
      g.fillCircle(bx, by, 2.5 + solarStrength * 1.5);
    }

    // 2. Reflected Albedo Beams bouncing off the planet's sunlit side
    const albedoPower = Phaser.Math.Clamp(snap.effectiveAlbedo, 0.1, 0.9);
    const bounceCount = 3;
    for (let i = 0; i < bounceCount; i++) {
      const spread = (i - 1) * 0.52;
      const hitX = this.planetX - nx * this.planetRadius * 0.95 + px * spread * this.planetRadius * 0.55;
      const hitY = this.planetY - ny * this.planetRadius * 0.95 + py * spread * this.planetRadius * 0.55;
      const bounceAngle = Math.atan2(-ny, -nx) + (spread >= 0 ? 0.85 : -0.85) + spread * 0.35;
      const len = 34 + albedoPower * 68;
      const bx = hitX + Math.cos(bounceAngle) * len;
      const by = hitY + Math.sin(bounceAngle) * len;

      this.gfxFront.lineStyle(1.8 + albedoPower * 2.6, 0x7ef2ff, 0.25 + albedoPower * 0.6);
      this.gfxFront.beginPath();
      this.gfxFront.moveTo(hitX, hitY);
      this.gfxFront.lineTo(bx, by);
      this.gfxFront.strokePath();

      const t = (this.animTime * 1.1 + i * 0.33) % 1;
      this.gfxFront.fillStyle(0xc6fbff, 0.85 * albedoPower);
      this.gfxFront.fillCircle(
        Phaser.Math.Linear(hitX, bx, t),
        Phaser.Math.Linear(hitY, by, t),
        2.5,
      );
    }

    // 3. Outgoing Infrared Heat vs. Trapped Greenhouse Loops on the right/outer limb
    const irEscaping = Phaser.Math.Clamp(snap.outgoingIrWm2 / 300, 0.2, 1.1);
    const trapRatio = Phaser.Math.Clamp(snap.vaporFraction, 0.05, 1.0);
    for (let i = 0; i < 4; i++) {
      const ang = -0.75 + i * 0.5;
      const sx = this.planetX + Math.cos(ang) * (this.planetRadius * 1.04);
      const sy = this.planetY + Math.sin(ang) * (this.planetRadius * 1.04);
      const len = 32 + irEscaping * 46 * (1 - trapRatio * 0.45);
      const ex = this.planetX + Math.cos(ang) * (this.planetRadius * 1.04 + len);
      const ey = this.planetY + Math.sin(ang) * (this.planetRadius * 1.04 + len);

      const irColor = trapRatio > 0.55 ? 0xff6247 : 0xffb36b;
      this.gfxFront.lineStyle(2, irColor, 0.45 + irEscaping * 0.35);
      this.gfxFront.beginPath();
      this.gfxFront.moveTo(sx, sy);
      this.gfxFront.lineTo(ex, ey);
      this.gfxFront.strokePath();

      // When steam traps heat, show curved bounce-back arc toward planet
      if (trapRatio > 0.32) {
        this.gfxFront.lineStyle(1.8, 0xff4f5e, trapRatio * 0.65);
        this.gfxFront.strokeCircle(ex, ey, 4 + trapRatio * 4);
      }
    }
  }

  private drawPlanetAura(snap: ClimateSnapshot): void {
    const g = this.gfxBack;
    let haloColor = 0x43e99b;
    let haloAlpha = 0.22;
    if (snap.regime === 'snowball' || snap.regime === 'freezing_cliff') {
      haloColor = 0x5ee7ff;
      haloAlpha = 0.32;
    } else if (snap.regime === 'venus' || snap.regime === 'boiling_cliff') {
      haloColor = 0xff6b47;
      haloAlpha = 0.36;
    }

    const pulse = 1 + Math.sin(this.animTime * 3.0) * 0.03;
    g.fillStyle(haloColor, haloAlpha * 0.5);
    g.fillCircle(this.planetX, this.planetY, this.planetRadius * 1.24 * pulse);
    g.lineStyle(2, haloColor, haloAlpha * 1.4);
    g.strokeCircle(this.planetX, this.planetY, this.planetRadius * 1.12 * pulse);

    // Habitable streak ring around planet when walking the ridge
    if (snap.habitableStreakSec > 0.2) {
      const frac = Math.min(1, snap.habitableStreakSec / 8.0);
      this.gfxFront.lineStyle(4, 0x43e99b, 0.9);
      this.gfxFront.beginPath();
      this.gfxFront.arc(
        this.planetX,
        this.planetY,
        this.planetRadius * 1.17,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * frac,
        false,
      );
      this.gfxFront.strokePath();
    }
  }

  private drawBalanceFulcrum(snap: ClimateSnapshot): void {
    const g = this.gfxFront;
    const cx = this.fulcrumX;
    const cy = this.fulcrumY;
    const halfW = this.fulcrumWidth * 0.5;

    // Tilt beam: positive netFlux (more sun in than heat out) tilts right (toward hot/Venus);
    // negative netFlux tilts left (toward cold/Snowball).
    const targetAngle = Phaser.Math.Clamp((snap.netFluxWm2 / 110) * 0.24, -0.24, 0.24);
    this.beamAngle += (targetAngle - this.beamAngle) * 0.12;

    const balanced = Math.abs(snap.netFluxWm2) < 9 && snap.regime === 'habitable';
    const beamColor = balanced
      ? 0x43e99b
      : snap.netFluxWm2 < 0
      ? 0x5ee7ff
      : 0xff7b47;

    // Fulcrum triangle base
    g.fillStyle(0x16294a, 0.95);
    g.lineStyle(2, beamColor, 0.9);
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx - 18, cy + 20);
    g.lineTo(cx + 18, cy + 20);
    g.closePath();
    g.fillPath();
    g.strokePath();

    // Tilted balance beam
    const lx = cx - Math.cos(this.beamAngle) * halfW;
    const ly = cy - Math.sin(this.beamAngle) * halfW;
    const rx = cx + Math.cos(this.beamAngle) * halfW;
    const ry = cy + Math.sin(this.beamAngle) * halfW;

    g.lineStyle(5, beamColor, 0.95);
    g.beginPath();
    g.moveTo(lx, ly);
    g.lineTo(rx, ry);
    g.strokePath();

    // Pivot hub
    g.fillStyle(0xffffff, 1);
    g.fillCircle(cx, cy, 5);

    // Left & Right balance pans
    g.fillStyle(0x0b1730, 0.9);
    g.lineStyle(2, 0xffd166, 0.85);
    g.fillRoundedRect(lx - 46, ly - 32, 92, 30, 8);
    g.strokeRoundedRect(lx - 46, ly - 32, 92, 30, 8);

    g.fillStyle(0x0b1730, 0.9);
    g.lineStyle(2, 0x5ee7ff, 0.85);
    g.fillRoundedRect(rx - 46, ry - 32, 92, 30, 8);
    g.strokeRoundedRect(rx - 46, ry - 32, 92, 30, 8);

    this.txtPanLeft
      .setText(`IN ${Math.round(snap.absorbedSolarWm2)} W/m²`)
      .setPosition(lx, ly - 17);
    this.txtPanRight
      .setText(`OUT ${Math.round(snap.outgoingIrWm2)} W/m²`)
      .setPosition(rx, ry - 17);
  }

  private drawFeedbackGraph(
    star: StarConfig,
    dials: ClimateDials,
    snap: ClimateSnapshot,
    loggedPoints: LoggedDataPoint[],
  ): void {
    const g = this.gfxFront;
    const { x, y, w, h } = this.graphRect;

    // Panel backdrop
    g.fillStyle(0x081226, 0.84);
    g.lineStyle(1.5, 0x4f84c4, 0.5);
    g.fillRoundedRect(x, y, w, h, 14);
    g.strokeRoundedRect(x, y, w, h, 14);

    const padL = 14;
    const padR = 14;
    const padT = 30;
    const padB = 26;
    const px = x + padL;
    const py = y + padT;
    const pw = w - padL - padR;
    const ph = h - padT - padB;

    const mapX = (tempC: number) => px + Phaser.Math.Clamp((tempC + 70) / 210, 0, 1) * pw;
    const mapY = (flux: number) => py + ph * 0.5 - Phaser.Math.Clamp(flux / 160, -1, 1) * (ph * 0.45);

    // Zone bands: Snowball (<0°C), Habitable (0..42°C), Runaway Venus (>42°C)
    const xFreeze = mapX(0);
    const xBoil = mapX(42);
    g.fillStyle(0x5ee7ff, 0.11);
    g.fillRect(px, py, xFreeze - px, ph);
    g.fillStyle(0x43e99b, 0.13);
    g.fillRect(xFreeze, py, xBoil - xFreeze, ph);
    g.fillStyle(0xff6b47, 0.12);
    g.fillRect(xBoil, py, px + pw - xBoil, ph);

    // Zero net-flux equilibrium axis
    const zeroY = mapY(0);
    g.lineStyle(1.5, 0xffffff, 0.35);
    g.beginPath();
    g.moveTo(px, zeroY);
    g.lineTo(px + pw, zeroY);
    g.strokePath();

    // Sample & draw live feedback curve
    const curve = sampleFeedbackCurve(dials, star, 44);
    for (let i = 1; i < curve.length; i++) {
      const a = curve[i - 1];
      const b = curve[i];
      const segColor =
        b.tempC < 0 ? 0x5ee7ff : b.tempC <= 42 ? 0x43e99b : 0xff7b47;
      g.lineStyle(3, segColor, 0.95);
      g.beginPath();
      g.moveTo(mapX(a.tempC), mapY(a.netFluxWm2));
      g.lineTo(mapX(b.tempC), mapY(b.netFluxWm2));
      g.strokePath();
    }

    // Logged scientific data pins for this star
    for (const pt of loggedPoints) {
      if (pt.starId !== star.id) continue;
      const lx = mapX(pt.tempC);
      const ly = zeroY;
      g.fillStyle(0xffd166, 0.95);
      g.fillRect(lx - 3.5, ly - 3.5, 7, 7);
    }

    // Current planet marker on the curve
    const dotX = mapX(snap.tempC);
    const dotY = mapY(snap.netFluxWm2);
    const dotColor =
      snap.regime === 'snowball' || snap.regime === 'freezing_cliff'
        ? 0x5ee7ff
        : snap.regime === 'habitable'
        ? 0x43e99b
        : 0xff5a5f;

    g.fillStyle(dotColor, 0.32);
    g.fillCircle(dotX, dotY, 10 + Math.sin(this.animTime * 5) * 2.5);
    g.fillStyle(0xffffff, 1);
    g.lineStyle(2.5, dotColor, 1);
    g.fillCircle(dotX, dotY, 5.5);
    g.strokeCircle(dotX, dotY, 5.5);
  }
}
