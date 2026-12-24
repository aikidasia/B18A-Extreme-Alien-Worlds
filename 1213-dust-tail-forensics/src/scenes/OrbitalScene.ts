import Phaser from 'phaser';
import { EXOPLANET_CASES } from '../data/cases';
import { ExoplanetCase } from '../types';

export interface OrbitalSnapshot {
  phase: number;        // 0..1, where 0.25 is transit center (front of star, bottom of ellipse)
  hoursElapsed: number;
  fluxPct: number;      // e.g. 98.85..100.0
  inTransit: boolean;
  planetX: number;
  planetY: number;
}

interface DustParticle {
  sprite: Phaser.GameObjects.Image;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  baseScale: number;
  isCore: boolean;
}

/**
 * Computes an asymmetric transit light-curve flux (%) for a given orbital phase.
 * Transit center is at phase = 0.25 (planet crossing directly between star and Earth's telescope).
 * - Ingress (planet entering stellar disk): sharp, steep drop.
 * - Egress (trailing rocky dust tail exiting): long, gradual, asymmetric recovery!
 */
export function computeAsymmetricFlux(phase: number, planetCase: ExoplanetCase): number {
  let d = phase - 0.25;
  if (d > 0.5) d -= 1;
  if (d < -0.5) d += 1;

  const ingressWidth = 0.036;
  const egressWidth = ingressWidth * planetCase.trueAsymmetry;
  const depth = planetCase.trueDepthPct;

  let dip = 0;
  if (d < 0) {
    // Sharp planet ingress
    const u = d / ingressWidth;
    dip = depth * Math.exp(-u * u * 2.2);
  } else {
    // Gradual trailing dust tail egress
    const u = d / egressWidth;
    // Combine solid planet core + exponential dust-tail decay
    const coreDip = 0.35 * depth * Math.exp(-(d / ingressWidth) * (d / ingressWidth) * 2.4);
    const tailDip = 0.65 * depth * Math.exp(-u * 1.95) * (1 / (1 + Math.pow(u, 3.2) * 0.6));
    dip = coreDip + tailDip;
  }

  return Math.max(96.0, Math.min(100.0, 100.0 - dip));
}

/**
 * Symmetrical dust-free reference curve for visual comparison on the Light Curve graph.
 */
export function computeSymmetricReferenceFlux(phase: number, planetCase: ExoplanetCase): number {
  let d = phase - 0.25;
  if (d > 0.5) d -= 1;
  if (d < -0.5) d += 1;
  const width = 0.036;
  const u = d / width;
  const dip = planetCase.trueDepthPct * Math.exp(-u * u * 2.2);
  return Math.max(96.0, Math.min(100.0, 100.0 - dip));
}

export class OrbitalScene extends Phaser.Scene {
  private bgImage?: Phaser.GameObjects.Image;
  private starCoronaOuter?: Phaser.GameObjects.Image;
  private starCoronaInner?: Phaser.GameObjects.Image;
  private starSprite?: Phaser.GameObjects.Image;
  private orbitGraphics?: Phaser.GameObjects.Graphics;
  private sightLabel?: Phaser.GameObjects.Text;
  private planetGlow?: Phaser.GameObjects.Image;
  private planetSprite?: Phaser.GameObjects.Image;

  private dustPool: DustParticle[] = [];
  private dustCursor = 0;
  private emitAccum = 0;

  private activeCase: ExoplanetCase = EXOPLANET_CASES[0];
  private phase = 0.14; // Start just before transit so players see the action quickly!
  private speedMultiplier = 1;
  private simPaused = false;
  private wasInTransit = false;
  private elapsedVisual = 0;

  // Computed responsive orbital geometry
  private centerX = 400;
  private centerY = 360;
  private orbitRx = 200;
  private orbitRy = 86;
  private starDisplaySize = 148;
  private planetDisplaySize = 46;

  private onSnapshot?: (snap: OrbitalSnapshot) => void;
  private onTransitStart?: () => void;
  private onReady?: () => void;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'OrbitalScene' });
  }

  setCallbacks(cbs: {
    onSnapshot?: (snap: OrbitalSnapshot) => void;
    onTransitStart?: () => void;
    onReady?: () => void;
  }): void {
    this.onSnapshot = cbs.onSnapshot;
    this.onTransitStart = cbs.onTransitStart;
    this.onReady = cbs.onReady;
  }

  preload(): void {
    this.load.image('space_backdrop', 'assets/backgrounds/space_backdrop.png');
    this.load.image('star_host', 'assets/sprites/star_host.png');
    this.load.image('planet_pyro', 'assets/sprites/planet_pyro.png');
    this.load.image('planet_magma', 'assets/sprites/planet_magma.png');
    this.load.image('planet_cinder', 'assets/sprites/planet_cinder.png');
  }

  create(): void {
    this.createGlowTexture();
    this.dustPool = [];
    this.dustCursor = 0;
    this.emitAccum = 0;
    this.phase = 0.14;
    this.wasInTransit = false;
    this.elapsedVisual = 0;

    // Full-bleed space backdrop
    this.bgImage = this.add.image(0, 0, 'space_backdrop').setOrigin(0.5, 0.5).setDepth(0);

    // Orbital track + line-of-sight guide graphics
    this.orbitGraphics = this.add.graphics().setDepth(2);

    // Subtle telescope line-of-sight label
    this.sightLabel = this.add
      .text(0, 0, '▼ TO EARTH TELESCOPES (TRANSIT LINE OF SIGHT) ▼', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: '#38bdf8',
        backgroundColor: 'rgba(6, 11, 24, 0.65)',
        padding: { x: 8, y: 3 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(3)
      .setAlpha(0.85);

    // Host Star + Layered Additive Corona
    this.starCoronaOuter = this.add
      .image(0, 0, 'soft_glow')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(0xff6b2b)
      .setAlpha(0.45)
      .setDepth(4);

    this.starCoronaInner = this.add
      .image(0, 0, 'soft_glow')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(0xffd27d)
      .setAlpha(0.55)
      .setDepth(5);

    this.starSprite = this.add.image(0, 0, 'star_host').setDepth(6);

    // Pre-allocate dust tail particle pool (96 glowing rocky dust & ember particles)
    for (let i = 0; i < 96; i++) {
      const sp = this.add
        .image(-9999, -9999, 'soft_glow')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setAlpha(0)
        .setDepth(7);
      this.dustPool.push({
        sprite: sp,
        x: -9999,
        y: -9999,
        vx: 0,
        vy: 0,
        age: 999,
        life: 1,
        baseScale: 0.4,
        isCore: i % 3 === 0,
      });
    }

    // Planet dayside thermal glow + planet sprite
    this.planetGlow = this.add
      .image(0, 0, 'soft_glow')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(this.activeCase.tailColorHex)
      .setAlpha(0.6)
      .setDepth(8);

    this.planetSprite = this.add.image(0, 0, this.activeCase.planetSpriteKey).setDepth(9);

    this.layoutViewport(this.scale.width, this.scale.height);
    this.prewarmDustTail();

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutViewport(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    this.onReady?.();
    this.emitSnapshot();
  }

  private createGlowTexture(): void {
    if (this.textures.exists('soft_glow')) return;
    const size = 64;
    const canvasTex = this.textures.createCanvas('soft_glow', size, size);
    if (!canvasTex) return;
    const ctx = canvasTex.getContext();
    const g = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(255, 255, 255, 1)');
    g.addColorStop(0.35, 'rgba(255, 235, 200, 0.65)');
    g.addColorStop(0.7, 'rgba(255, 160, 80, 0.18)');
    g.addColorStop(1, 'rgba(255, 100, 30, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    canvasTex.refresh();
  }

  setCase(planetCase: ExoplanetCase): void {
    this.activeCase = planetCase;
    this.phase = 0.14;
    this.wasInTransit = false;
    if (this.planetSprite && this.textures.exists(planetCase.planetSpriteKey)) {
      this.planetSprite.setTexture(planetCase.planetSpriteKey);
    }
    if (this.planetGlow) {
      this.planetGlow.setTint(planetCase.tailColorHex);
    }
    this.layoutViewport(this.scale.width, this.scale.height);
    this.prewarmDustTail();
    this.emitSnapshot();
  }

  setSpeed(mult: number): void {
    this.speedMultiplier = mult;
  }

  setPaused(paused: boolean): void {
    this.simPaused = paused;
  }

  isPaused(): boolean {
    return this.simPaused;
  }

  getSpeed(): number {
    return this.speedMultiplier;
  }

  jumpToTransit(): void {
    this.phase = 0.19;
    this.wasInTransit = false;
    this.prewarmDustTail();
    this.emitSnapshot();
  }

  stepSimulation(dtSeconds: number): void {
    const dt = Math.min(0.1, Math.max(0, dtSeconds));
    this.elapsedVisual += dt;

    // Base orbital rate: 1 full orbit in ~24 seconds at 1x speed (so players enjoy watching transits!)
    const baseOrbitsPerSec = (1 / 24) * (10 / this.activeCase.orbitalPeriodHours);
    const effectiveSpeed = this.simPaused ? 0 : this.speedMultiplier;

    if (effectiveSpeed > 0) {
      this.phase = (this.phase + dt * baseOrbitsPerSec * effectiveSpeed) % 1;
    }

    this.updateOrbitVisuals(dt, effectiveSpeed);
    this.emitSnapshot();
  }

  update(_time: number, delta: number): void {
    this.stepSimulation(delta / 1000);
  }

  private getPlanetPosAtPhase(p: number): { x: number; y: number; sinA: number; cosA: number } {
    const angle = p * Math.PI * 2;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    return {
      x: this.centerX + cosA * this.orbitRx,
      y: this.centerY + sinA * this.orbitRy,
      sinA,
      cosA,
    };
  }

  private prewarmDustTail(): void {
    // Seed a visible sweeping curved dust tail immediately so the scene looks dramatic on frame 1!
    for (let i = 0; i < this.dustPool.length; i++) {
      const frac = i / this.dustPool.length;
      const pastPhase = (this.phase - frac * 0.22 * (this.activeCase.trueAsymmetry / 2.8) + 1) % 1;
      const pos = this.getPlanetPosAtPhase(pastPhase);
      const dx = pos.x - this.centerX;
      const dy = pos.y - this.centerY;
      const dist = Math.hypot(dx, dy) || 1;
      // Radiation pressure curves the dust tail outward away from the star!
      const outwardPush = frac * frac * (38 + this.activeCase.trueAsymmetry * 9);
      const spread = (Math.sin(i * 17.3) * 0.5) * (4 + frac * 18);

      const p = this.dustPool[i];
      p.x = pos.x + (dx / dist) * outwardPush + (-dy / dist) * spread;
      p.y = pos.y + (dy / dist) * outwardPush + (dx / dist) * spread;
      p.vx = (dx / dist) * 26;
      p.vy = (dy / dist) * 26;
      p.life = 1.4;
      p.age = frac * p.life;
      p.baseScale = 0.26 + frac * 0.62;
    }
    this.updateOrbitVisuals(0.016, 0);
  }

  private updateOrbitVisuals(dt: number, effectiveSpeed: number): void {
    if (!this.starSprite || !this.planetSprite || !this.planetGlow) return;

    // Gentle star corona breathing
    const pulse = 1 + Math.sin(this.elapsedVisual * 2.4) * 0.035;
    this.starSprite.setRotation(this.elapsedVisual * 0.04);
    this.starCoronaOuter?.setDisplaySize(this.starDisplaySize * 2.15 * pulse, this.starDisplaySize * 2.15 * pulse);
    this.starCoronaInner?.setDisplaySize(this.starDisplaySize * 1.48 * pulse, this.starDisplaySize * 1.48 * pulse);

    const pos = this.getPlanetPosAtPhase(this.phase);
    const inFront = pos.sinA >= 0;

    // Depth ordering: planet passes IN FRONT of the star at bottom of ellipse (sinA > 0) and BEHIND at top (sinA < 0)
    const planetDepth = inFront ? 9 : 3.5;
    this.planetSprite.setDepth(planetDepth);
    this.planetGlow.setDepth(planetDepth - 0.1);

    // Subtle 3D perspective scale cue
    const depthScale = 0.88 + (pos.sinA + 1) * 0.12;
    const pSize = this.planetDisplaySize * depthScale;
    this.planetSprite.setPosition(pos.x, pos.y).setDisplaySize(pSize, pSize);
    this.planetSprite.setRotation(this.elapsedVisual * 0.4);
    this.planetGlow
      .setPosition(pos.x, pos.y)
      .setDisplaySize(pSize * 2.1, pSize * 2.1)
      .setAlpha(inFront ? 0.65 : 0.35);

    // Emit new dust particles along planet's wake
    if (effectiveSpeed > 0) {
      const rate = 55 * Math.min(4, Math.max(1, effectiveSpeed * 0.5));
      this.emitAccum += dt * rate;
      while (this.emitAccum >= 1) {
        this.emitAccum -= 1;
        this.spawnDustParticle(pos.x, pos.y, effectiveSpeed);
      }
    }

    // Update dust tail particles
    const stepDt = effectiveSpeed > 0 ? dt * Math.min(3.5, Math.max(0.8, effectiveSpeed * 0.45)) : 0;
    for (let i = 0; i < this.dustPool.length; i++) {
      const p = this.dustPool[i];
      if (stepDt > 0) {
        p.age += stepDt;
        p.x += p.vx * stepDt;
        p.y += p.vy * stepDt;
      }
      const t = p.age / p.life;
      if (t >= 1) {
        p.sprite.setAlpha(0);
      } else {
        const alpha = (1 - t) * (1 - t) * (p.isCore ? 0.78 : 0.45);
        const sc = p.baseScale * (0.65 + t * 0.95) * (this.planetDisplaySize / 46);
        p.sprite
          .setPosition(p.x, p.y)
          .setScale(sc)
          .setTint(p.isCore ? this.activeCase.tailCoreHex : this.activeCase.tailColorHex)
          .setAlpha(alpha)
          .setDepth(inFront ? 7.5 : 3.2);
      }
    }
  }

  private spawnDustParticle(px: number, py: number, effectiveSpeed: number): void {
    const p = this.dustPool[this.dustCursor];
    this.dustCursor = (this.dustCursor + 1) % this.dustPool.length;

    const dx = px - this.centerX;
    const dy = py - this.centerY;
    const dist = Math.hypot(dx, dy) || 1;
    // Outward stellar wind + slight trailing tangent
    const outX = dx / dist;
    const outY = dy / dist;
    const tanX = -outY;
    const tanY = outX;

    const jitter = (Math.random() - 0.5) * 14;
    p.x = px + (Math.random() - 0.5) * 8;
    p.y = py + (Math.random() - 0.5) * 8;
    const windSpeed = 28 + this.activeCase.trueAsymmetry * 10 + Math.random() * 14;
    const dragBack = -18 - Math.random() * 14;
    p.vx = outX * windSpeed + tanX * (dragBack + jitter);
    p.vy = outY * windSpeed + tanY * (dragBack + jitter);
    p.age = 0;
    p.life = (0.95 + this.activeCase.trueAsymmetry * 0.22) / Math.max(1, Math.sqrt(effectiveSpeed * 0.45));
    p.baseScale = p.isCore ? 0.28 + Math.random() * 0.16 : 0.42 + Math.random() * 0.34;
  }

  private layoutViewport(w: number, h: number): void {
    // Cover backdrop cleanly without distortion
    if (this.bgImage) {
      const scale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w / 2, h / 2).setScale(scale);
    }

    const isPortrait = h > w && w <= 700;
    let availW = w;
    let availH = h;
    let offsetX = 0;
    let offsetY = 0;

    if (isPortrait) {
      // Portrait phone: orbital viewport sits cleanly in the upper space band below the top header
      offsetX = 0;
      offsetY = 92;
      availW = w;
      availH = Math.max(170, Math.min(280, h * 0.33));
    } else {
      // Desktop / Editor Pane / Landscape phone: right column holds the Instrument Dock
      const dockW = w <= 960 ? 350 : 426;
      offsetX = 0;
      offsetY = 54;
      availW = Math.max(260, w - dockW);
      availH = Math.max(200, h - 118);
    }

    this.centerX = offsetX + availW * 0.5;
    this.centerY = offsetY + availH * 0.5;

    const minDim = Math.min(availW, availH);
    const radiusFactor = this.activeCase.orbitRadiusFactor;
    this.orbitRx = Math.min(availW * 0.41, minDim * 0.48) * (0.85 + radiusFactor * 0.15);
    this.orbitRy = Math.min(availH * 0.33, this.orbitRx * 0.42);
    this.starDisplaySize = Math.max(66, Math.min(168, minDim * 0.34));
    this.planetDisplaySize = Math.max(24, Math.min(54, this.starDisplaySize * 0.32));

    this.starSprite?.setPosition(this.centerX, this.centerY).setDisplaySize(this.starDisplaySize, this.starDisplaySize);
    this.starCoronaOuter?.setPosition(this.centerX, this.centerY);
    this.starCoronaInner?.setPosition(this.centerX, this.centerY);

    // Redraw orbital track ellipse + telescope sightline
    if (this.orbitGraphics) {
      this.orbitGraphics.clear();
      this.orbitGraphics.lineStyle(1.5, 0x38bdf8, 0.3);
      this.orbitGraphics.strokeEllipse(this.centerX, this.centerY, this.orbitRx * 2, this.orbitRy * 2);

      // Highlight transit arc across the front of the star
      this.orbitGraphics.lineStyle(2.5, 0xfb923c, 0.55);
      this.orbitGraphics.beginPath();
      for (let i = 0; i <= 24; i++) {
        const p = 0.21 + (i / 24) * 0.08;
        const pt = this.getPlanetPosAtPhase(p);
        if (i === 0) this.orbitGraphics.moveTo(pt.x, pt.y);
        else this.orbitGraphics.lineTo(pt.x, pt.y);
      }
      this.orbitGraphics.strokePath();
    }

    if (this.sightLabel) {
      this.sightLabel.setPosition(this.centerX, this.centerY + this.orbitRy + 24);
      this.sightLabel.setVisible(!isPortrait || availH >= 200);
    }
  }

  private emitSnapshot(): void {
    const fluxPct = computeAsymmetricFlux(this.phase, this.activeCase);
    const inTransit = fluxPct < 99.92;
    if (inTransit && !this.wasInTransit) {
      this.onTransitStart?.();
    }
    this.wasInTransit = inTransit;

    const pos = this.getPlanetPosAtPhase(this.phase);
    this.onSnapshot?.({
      phase: this.phase,
      hoursElapsed: this.phase * this.activeCase.orbitalPeriodHours,
      fluxPct,
      inTransit,
      planetX: Math.round(pos.x),
      planetY: Math.round(pos.y),
    });
  }
}
