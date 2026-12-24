import Phaser from 'phaser';
import type { ClimateState } from '../types';

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
}

export class HorizonScene extends Phaser.Scene {
  private bgTile!: Phaser.GameObjects.TileSprite;
  private zoneGraphics!: Phaser.GameObjects.Graphics;
  private starGlowGraphics!: Phaser.GameObjects.Graphics;
  private starSprite!: Phaser.GameObjects.Image;
  private planetSprite!: Phaser.GameObjects.Image;
  private atmosphereGraphics!: Phaser.GameObjects.Graphics;
  private fxGraphics!: Phaser.GameObjects.Graphics;

  private radiatorSprites: Phaser.GameObjects.Image[] = [];
  private cmeSprites = new Map<number, Phaser.GameObjects.Image>();
  private auLabels: Phaser.GameObjects.Text[] = [];
  private planetLabel!: Phaser.GameObjects.Text;
  private starLabel!: Phaser.GameObjects.Text;
  private zoneLegendText!: Phaser.GameObjects.Text;

  private sparks: SparkParticle[] = [];
  private orbitPhase = 0;
  private visualTime = 0;

  // Layout geometry computed on create() and resize
  private starX = 0;
  private centerY = 0;
  private pxPerAU = 360;
  private planetX = 0;
  private planetBaseRadius = 56;
  private starBaseRadius = 110;

  private getState: () => ClimateState;
  private onStepFrame: (dtSec: number) => void;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor(getState: () => ClimateState, onStepFrame: (dtSec: number) => void) {
    super({ key: 'HorizonScene' });
    this.getState = getState;
    this.onStepFrame = onStepFrame;
  }

  preload(): void {
    this.load.image('bg_horizon', 'assets/backgrounds/cosmic_horizon.png');
    this.load.image('star_kepler452', 'assets/sprites/star_kepler452.png');
    this.load.image('planet_kepler452b', 'assets/sprites/planet_kepler452b.png');
    this.load.image('radiator_array', 'assets/sprites/radiator_array.png');
    this.load.image('solar_cme', 'assets/sprites/solar_cme.png');
  }

  create(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.bgTile = this.add.tileSprite(0, 0, w, h, 'bg_horizon').setOrigin(0, 0).setDepth(0);
    this.zoneGraphics = this.add.graphics().setDepth(2);
    this.starGlowGraphics = this.add.graphics().setDepth(3);

    this.starSprite = this.add.image(0, 0, 'star_kepler452').setDepth(4);
    this.atmosphereGraphics = this.add.graphics().setDepth(5);
    this.planetSprite = this.add.image(0, 0, 'planet_kepler452b').setDepth(6);
    this.fxGraphics = this.add.graphics().setDepth(9);

    // Pre-create up to 5 orbital thermal radiator sprites
    this.radiatorSprites = [];
    for (let i = 0; i < 5; i++) {
      const rad = this.add.image(0, 0, 'radiator_array').setDepth(8).setVisible(false);
      this.radiatorSprites.push(rad);
    }

    // World-space educational labels
    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '12px',
      color: '#d9e5ff',
      stroke: '#0a0f22',
      strokeThickness: 3
    };

    this.auLabels = [];
    const auTicks = [0.8, 1.3, 1.6, 2.0];
    for (const au of auTicks) {
      const txt = this.add
        .text(0, 0, `${au.toFixed(2)} AU`, labelStyle)
        .setOrigin(0.5, 0)
        .setDepth(5)
        .setAlpha(0.75);
      this.auLabels.push(txt);
    }

    this.starLabel = this.add
      .text(0, 0, 'Kepler-452 (G-Type Star)', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ffe299',
        stroke: '#0a0f22',
        strokeThickness: 4
      })
      .setOrigin(0, 1)
      .setDepth(10);

    this.planetLabel = this.add
      .text(0, 0, 'Kepler-452b', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#8ee6ff',
        stroke: '#0a0f22',
        strokeThickness: 4
      })
      .setOrigin(0.5, 0)
      .setDepth(10);

    this.zoneLegendText = this.add
      .text(0, 0, 'Habitable Zone Rings:  ● Runaway   ● Moist Greenhouse   ● Liquid Ocean Zone', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        color: '#d8e3fa',
        stroke: '#0a0f22',
        strokeThickness: 3
      })
      .setOrigin(0.5, 1)
      .setDepth(10)
      .setAlpha(0.86);

    this.cmeSprites.clear();
    this.sparks = [];

    this.applyLayout(w, h);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      this.cmeSprites.clear();
    });
  }

  public spawnDeflectionBurst(golden: boolean): void {
    const colorA = golden ? 0xffe299 : 0x5ed7f7;
    const colorB = golden ? 0xf58a3d : 0x9ef0ff;
    const count = golden ? 28 : 16;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const speed = 75 + Math.random() * 145;
      this.sparks.push({
        x: this.planetX - this.planetBaseRadius * 0.45,
        y: this.centerY + (Math.random() - 0.5) * 26,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.35,
        size: 2.5 + Math.random() * 3.5,
        color: i % 2 === 0 ? colorA : colorB
      });
    }
  }

  public spawnImpactBurst(): void {
    for (let i = 0; i < 20; i++) {
      const angle = -Math.PI * 0.6 + Math.random() * Math.PI * 1.2;
      const speed = 55 + Math.random() * 120;
      this.sparks.push({
        x: this.planetX - this.planetBaseRadius * 0.3,
        y: this.centerY + (Math.random() - 0.5) * 34,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 0.4 + Math.random() * 0.3,
        size: 3 + Math.random() * 3,
        color: i % 2 === 0 ? 0xff6157 : 0xffb347
      });
    }
    this.cameras.main.shake(180, 0.005);
  }

  private applyLayout(w: number, h: number): void {
    if (!this.bgTile) return;
    this.bgTile.setSize(w, h);
    const scaleBg = Math.max(w / 2048, h / 1024);
    this.bgTile.setTileScale(scaleBg, scaleBg);

    const isPortrait = h > w * 1.05;
    // Keep clear of top HUD (~78px) and bottom dock (~100-135px on mobile)
    const topSafe = isPortrait ? 130 : 84;
    const bottomSafe = isPortrait ? 185 : 108;
    const usableH = Math.max(180, h - topSafe - bottomSafe);
    this.centerY = topSafe + usableH * 0.5;

    // Star anchored cleanly on the left horizon
    this.starX = isPortrait ? w * 0.06 : w * 0.1;
    // Kepler-452b sits comfortably at ~56% width so outer HZ rings have room to march right
    const orbitSpanPx = Math.max(150, (isPortrait ? w * 0.52 : w * 0.46));
    this.pxPerAU = orbitSpanPx / 1.046;
    this.planetX = this.starX + 1.046 * this.pxPerAU;

    this.starBaseRadius = Math.min(usableH * 0.32, isPortrait ? 78 : 118);
    this.planetBaseRadius = Math.min(usableH * 0.16, isPortrait ? 40 : 58);

    this.starSprite.setPosition(this.starX, this.centerY);
    this.planetSprite.setPosition(this.planetX, this.centerY);

    this.starLabel.setPosition(Math.max(14, this.starX + 10), Math.min(h - bottomSafe - 8, this.centerY + this.starBaseRadius + 24));
    this.planetLabel.setPosition(this.planetX, this.centerY + this.planetBaseRadius + 16);
    this.zoneLegendText.setPosition(w * 0.5, h - bottomSafe - 6);
    this.zoneLegendText.setVisible(w >= 540);
  }

  update(_time: number, deltaMs: number): void {
    const dt = Math.min(0.05, deltaMs / 1000);
    this.visualTime += dt;
    this.onStepFrame(dt);

    const state = this.getState();

    // Gentle cosmic parallax drift
    this.bgTile.tilePositionX += dt * (state.screen === 'playing' && !state.paused && !state.modalPaused ? 8 * state.speedMultiplier : 3);

    this.renderHabitableZones(state);
    this.renderStar(state);
    this.renderPlanetAndAtmosphere(state, dt);
    this.renderRadiators(state, dt);
    this.renderCmes(state);
    this.renderShockwavesAndSparks(state, dt);
  }

  private drawRingBand(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    innerR: number,
    outerR: number,
    color: number,
    alpha: number,
    segments = 64
  ): void {
    const rIn = Math.max(4, innerR);
    const rOut = Math.max(rIn + 2, outerR);
    // Only draw the visible right half-arc (-PI/2 .. +PI/2) around the left-anchored star
    const startA = -Math.PI * 0.58;
    const endA = Math.PI * 0.58;
    g.fillStyle(color, alpha);
    g.beginPath();
    for (let i = 0; i <= segments; i++) {
      const a = startA + ((endA - startA) * i) / segments;
      const x = cx + Math.cos(a) * rOut;
      const y = cy + Math.sin(a) * rOut;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    for (let i = segments; i >= 0; i--) {
      const a = startA + ((endA - startA) * i) / segments;
      g.lineTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
    }
    g.closePath();
    g.fillPath();
  }

  private drawSmoothArc(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    radius: number,
    startAngle: number,
    endAngle: number,
    lineWidth: number,
    color: number,
    alpha: number,
    segments = 48
  ): void {
    if (Math.abs(endAngle - startAngle) < 0.005) return;
    g.lineStyle(lineWidth, color, alpha);
    g.beginPath();
    for (let i = 0; i <= segments; i++) {
      const a = startAngle + ((endAngle - startAngle) * i) / segments;
      const x = cx + Math.cos(a) * radius;
      const y = cy + Math.sin(a) * radius;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.strokePath();
  }

  private renderHabitableZones(state: ClimateState): void {
    const g = this.zoneGraphics;
    g.clear();

    const rRunaway = state.hzInnerRunawayAU * this.pxPerAU;
    const rMoist = state.hzMoistEdgeAU * this.pxPerAU;
    const rOuter = state.hzOuterAU * this.pxPerAU;

    // 1. Temperate Habitable Zone (silky smooth emerald-cyan band)
    this.drawRingBand(g, this.starX, this.centerY, rMoist, rOuter, 0x3bd493, 0.14);
    this.drawSmoothArc(g, this.starX, this.centerY, rOuter, -Math.PI * 0.56, Math.PI * 0.56, 2, 0x52d999, 0.62, 64);

    // 2. Moist-Greenhouse Horizon Band (warm golden-amber)
    this.drawRingBand(g, this.starX, this.centerY, rRunaway, rMoist, 0xf59e3d, 0.2);
    this.drawSmoothArc(g, this.starX, this.centerY, rMoist, -Math.PI * 0.56, Math.PI * 0.56, 2.2, 0xf7c35c, 0.78, 64);

    // 3. Inner Runaway Heat Edge (crimson-orange)
    this.drawSmoothArc(g, this.starX, this.centerY, rRunaway, -Math.PI * 0.56, Math.PI * 0.56, 2.2, 0xff6157, 0.72, 64);

    // 4. Orbital track line from star through Kepler-452b
    const trackEnd = this.scale.width - 20;
    g.lineStyle(1.5, 0x8ea6db, 0.28);
    g.beginPath();
    g.moveTo(this.starX + this.starBaseRadius * 0.8, this.centerY);
    g.lineTo(trackEnd, this.centerY);
    g.strokePath();

    // Update AU distance tick marks along the cosmic track
    const auTicks = [0.8, 1.3, 1.6, 2.0];
    for (let i = 0; i < auTicks.length; i++) {
      const au = auTicks[i];
      const tx = this.starX + au * this.pxPerAU;
      const lbl = this.auLabels[i];
      const visible = tx > this.starX + this.starBaseRadius + 18 && tx < this.scale.width - 36;
      lbl.setVisible(visible);
      if (visible) {
        g.lineStyle(1.5, 0xb8c8ec, 0.45);
        g.beginPath();
        g.moveTo(tx, this.centerY - 7);
        g.lineTo(tx, this.centerY + 7);
        g.strokePath();
        lbl.setPosition(tx, this.centerY + 12);
      }
    }
  }

  private renderStar(state: ClimateState): void {
    const lumFactor = 1 + (state.luminosity - 1.0) * 0.32;
    const pulse = 1 + Math.sin(this.visualTime * 2.1) * 0.018;
    const displayDiam = this.starBaseRadius * 2 * lumFactor * pulse;
    const scale = displayDiam / 512;
    this.starSprite.setScale(scale);
    this.starSprite.setRotation(this.visualTime * 0.035);

    // Layered warm corona glow
    const g = this.starGlowGraphics;
    g.clear();
    const r = displayDiam * 0.5;
    g.fillStyle(0xf7b944, 0.11 + (state.luminosity - 1) * 0.06);
    g.fillCircle(this.starX, this.centerY, r * 1.48);
    g.fillStyle(0xffd275, 0.16);
    g.fillCircle(this.starX, this.centerY, r * 1.22);
    g.fillStyle(0xfff0c2, 0.18);
    g.fillCircle(this.starX, this.centerY, r * 1.06);
  }

  private renderPlanetAndAtmosphere(state: ClimateState, dt: number): void {
    const bobY = Math.sin(this.visualTime * 1.3) * 4;
    const py = this.centerY + bobY;
    const displayDiam = this.planetBaseRadius * 2;
    this.planetSprite.setPosition(this.planetX, py);
    this.planetSprite.setScale(displayDiam / 512);
    this.planetSprite.setRotation(Math.sin(this.visualTime * 0.25) * 0.04);

    // Tint planet subtly warmer as oceans heat up or desiccate
    if (state.zonePhase === 'runaway') {
      this.planetSprite.setTint(0xffb58a);
    } else if (state.zonePhase === 'moist_greenhouse') {
      this.planetSprite.setTint(0xffe1b8);
    } else if (state.zonePhase === 'cool') {
      this.planetSprite.setTint(0xcceeff);
    } else {
      this.planetSprite.clearTint();
    }

    this.planetLabel.setPosition(this.planetX, py + this.planetBaseRadius + 16);
    const phaseTag =
      state.zonePhase === 'moist_greenhouse'
        ? 'Moist Greenhouse'
        : state.zonePhase === 'runaway'
        ? 'Runaway Heat!'
        : state.zonePhase === 'cool'
        ? 'Glacial Cool'
        : 'Liquid Oceans';
    this.planetLabel.setText(`Kepler-452b · ${phaseTag}`);

    // Draw atmospheric vapor halo + ocean level ring + magnetosphere shield using smooth polylines
    const g = this.atmosphereGraphics;
    g.clear();

    // Albedo reflector shimmer ring
    const albedoAlpha = Math.max(0.1, ((state.albedoPct - 20) / 55) * 0.55);
    this.drawSmoothArc(g, this.planetX, py, this.planetBaseRadius + 6, 0, Math.PI * 2, 2, 0xe8f6ff, albedoAlpha, 48);

    // Rising Moist-Greenhouse golden vapor halo
    if (state.vaporLayer > 0.15) {
      const vaporThickness = 3 + state.vaporLayer * 10;
      this.drawSmoothArc(
        g,
        this.planetX,
        py,
        this.planetBaseRadius + 9 + vaporThickness * 0.35,
        0,
        Math.PI * 2,
        vaporThickness,
        0xf7b952,
        state.vaporLayer * 0.3,
        48
      );
    }

    // Ocean level circular arc indicator around planet
    const oceanFrac = Math.max(0, Math.min(1, state.oceanPct / 100));
    const arcRadius = this.planetBaseRadius + 15;
    this.drawSmoothArc(g, this.planetX, py, arcRadius, 0, Math.PI * 2, 3, 0x1b2b4a, 0.55, 48);
    const oceanColor = oceanFrac > 0.5 ? 0x5ed7f7 : oceanFrac > 0.25 ? 0xf7c35c : 0xff6157;
    this.drawSmoothArc(
      g,
      this.planetX,
      py,
      arcRadius,
      -Math.PI / 2,
      -Math.PI / 2 + Math.PI * 2 * oceanFrac,
      3.5,
      oceanColor,
      0.9,
      48
    );

    // Magnetosphere bow-shock shield facing the star (left side)
    const magActive = state.magneticTimer > 0;
    const shieldRadius = this.planetBaseRadius + 26;
    const shieldAlpha = magActive ? 0.92 : 0.32;
    const shieldWidth = magActive ? 4.5 : 2.2;
    this.drawSmoothArc(g, this.planetX, py, shieldRadius, Math.PI * 0.62, Math.PI * 1.38, shieldWidth, 0x5ed7f7, shieldAlpha, 32);

    if (magActive) {
      this.drawSmoothArc(g, this.planetX, py, shieldRadius + 4, Math.PI * 0.58, Math.PI * 1.42, 7, 0x5ed7f7, 0.18, 32);
    }

    // Subtle rising vapor sparks when in Moist Greenhouse
    if (state.screen === 'playing' && !state.paused && !state.modalPaused && state.vaporLayer > 0.45 && Math.random() < dt * 9) {
      const a = Math.random() * Math.PI * 2;
      this.sparks.push({
        x: this.planetX + Math.cos(a) * (this.planetBaseRadius + 4),
        y: py + Math.sin(a) * (this.planetBaseRadius + 4),
        vx: Math.cos(a) * 18 + 20,
        vy: Math.sin(a) * 18,
        life: 0,
        maxLife: 0.7,
        size: 2.2,
        color: 0xffd27d
      });
    }
  }

  private renderRadiators(state: ClimateState, dt: number): void {
    const activeSpeed = state.radiatorOverdrive ? 1.55 : 0.78;
    if (!state.paused && !state.modalPaused) {
      this.orbitPhase += dt * activeSpeed;
    }

    const orbitR = this.planetBaseRadius + 40;
    const py = this.planetSprite.y;
    const radScale = (this.planetBaseRadius * 0.54) / 256;

    for (let i = 0; i < this.radiatorSprites.length; i++) {
      const sprite = this.radiatorSprites[i];
      if (i < state.radiators) {
        sprite.setVisible(true);
        const angle = this.orbitPhase + (Math.PI * 2 * i) / Math.max(1, state.radiators);
        const rx = this.planetX + Math.cos(angle) * orbitR;
        const ry = py + Math.sin(angle) * orbitR * 0.72;
        sprite.setPosition(rx, ry);
        sprite.setScale(radScale);
        sprite.setRotation(angle + Math.PI * 0.5);
        if (state.radiatorOverdrive) {
          sprite.setTint(0xfff0b3);
        } else {
          sprite.clearTint();
        }
      } else {
        sprite.setVisible(false);
      }
    }
  }

  private renderCmes(state: ClimateState): void {
    const activeIds = new Set<number>();
    const startX = this.starX + this.starBaseRadius * 0.75;
    const endX = this.planetX - this.planetBaseRadius * 0.5;
    const py = this.planetSprite.y;
    const cmeScale = (this.planetBaseRadius * 1.45) / 256;

    for (const cme of state.cmes) {
      activeIds.add(cme.id);
      let sprite = this.cmeSprites.get(cme.id);
      if (!sprite) {
        sprite = this.add.image(startX, py, 'solar_cme').setDepth(8);
        this.cmeSprites.set(cme.id, sprite);
      }

      const cx = startX + (endX - startX) * cme.progress;
      const waveY = py + Math.sin(cme.progress * 7 + cme.id) * 10;
      sprite.setPosition(cx, waveY);

      if (cme.state === 'incoming') {
        const pulse = 1 + Math.sin(this.visualTime * 14) * 0.06;
        sprite.setScale(cmeScale * (0.75 + cme.progress * 0.35) * pulse);
        sprite.setAlpha(0.96);
        sprite.clearTint();
      } else if (cme.state === 'deflected') {
        const t = Math.max(0, cme.resolvedTimer / 0.85);
        sprite.setScale(cmeScale * (1.25 + (1 - t) * 0.55));
        sprite.setAlpha(t * 0.85);
        sprite.setTint(0xffe9a6);
      } else {
        const t = Math.max(0, cme.resolvedTimer / 0.7);
        sprite.setScale(cmeScale * (1.1 + (1 - t) * 0.4));
        sprite.setAlpha(t * 0.8);
        sprite.setTint(0xff6157);
      }
    }

    // Clean up expired CME sprites
    for (const [id, sprite] of this.cmeSprites.entries()) {
      if (!activeIds.has(id)) {
        sprite.destroy();
        this.cmeSprites.delete(id);
      }
    }
  }

  private renderShockwavesAndSparks(state: ClimateState, dt: number): void {
    const g = this.fxGraphics;
    g.clear();
    const py = this.planetSprite.y;

    // Resonant golden shockwaves & magnetic pulse ripples (drawn as smooth segmented rings)
    for (const sw of state.shockwaves) {
      const maxR = sw.kind === 'resonant' ? this.planetBaseRadius * 4.4 : this.planetBaseRadius * 2.5;
      const r = this.planetBaseRadius * 0.85 + sw.radiusNorm * maxR;
      const color = sw.kind === 'resonant' ? 0xffdb78 : 0x5ed7f7;
      this.drawSmoothArc(g, this.planetX, py, r, 0, Math.PI * 2, sw.kind === 'resonant' ? 5 : 3.2, color, sw.alpha * 0.92, 56);
      if (sw.kind === 'resonant') {
        this.drawSmoothArc(g, this.planetX, py, r * 0.92, 0, Math.PI * 2, 10, 0xf59e3d, sw.alpha * 0.24, 56);
      }
    }

    // Particles
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const p = this.sparks[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.sparks.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const alpha = 1 - p.life / p.maxLife;
      g.fillStyle(p.color, alpha);
      g.fillCircle(p.x, p.y, p.size * (0.5 + alpha * 0.5));
    }
  }
}
