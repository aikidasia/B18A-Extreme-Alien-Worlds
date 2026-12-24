import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { PLANETS } from '../data/trappistData';
import type {
  GameScreen,
  HabitabilityClass,
  PlanetData,
  PlanetId,
  PlanetRuntimeState,
  ToolMode,
} from '../types';

interface RippleEffect {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: number;
  ringMode: boolean;
}

interface TwinkleStar {
  nx: number;
  ny: number;
  size: number;
  phase: number;
  speed: number;
}

export interface OrbitalSceneEvents {
  ready: () => void;
  planetLocked: (id: PlanetId, lockedCount: number) => void;
  planetTension: (id: PlanetId, message: string) => void;
  planetSelected: (id: PlanetId) => void;
  resonancePulse: () => void;
  stateChanged: () => void;
}

export class OrbitalScene extends Phaser.Scene {
  public readonly bus = new EventEmitter<OrbitalSceneEvents>();

  private bgImage!: Phaser.GameObjects.Image;
  private starSprite!: Phaser.GameObjects.Image;
  private starGlowGfx!: Phaser.GameObjects.Graphics;
  private orbitGfx!: Phaser.GameObjects.Graphics;
  private effectGfx!: Phaser.GameObjects.Graphics;
  private shadowGfx!: Phaser.GameObjects.Graphics;
  private reticleGfx!: Phaser.GameObjects.Graphics;

  private planetSprites = new Map<PlanetId, Phaser.GameObjects.Image>();
  private planetLabels = new Map<PlanetId, Phaser.GameObjects.Text>();
  private hzLabel!: Phaser.GameObjects.Text;
  private mercuryLabel!: Phaser.GameObjects.Text;
  private tensionText!: Phaser.GameObjects.Text;

  private states = new Map<PlanetId, PlanetRuntimeState>();
  private ripples: RippleEffect[] = [];
  private stars: TwinkleStar[] = [];

  private centerX = 640;
  private centerY = 360;
  private maxOrbitPx = 280;

  private screenMode: GameScreen = 'title';
  private toolMode: ToolMode = 'drag';
  private selectedPlanet: PlanetId | null = null;
  private draggingPlanet: PlanetId | null = null;
  private pointerDownPos = { x: 0, y: 0 };
  private pointerMovedDist = 0;
  private pointerDownPlanet: PlanetId | null = null;

  private simTime = 0;
  private timeScale = 1.0;
  private showMercuryCompare = false;
  private isPaused = false;
  private lastPulseTime = -10;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'OrbitalScene' });
  }

  init(): void {
    this.planetSprites.clear();
    this.planetLabels.clear();
    this.ripples = [];
    this.draggingPlanet = null;
    this.pointerDownPlanet = null;
    this.isPaused = false;
    this.simTime = 0;

    // Seed procedural twinkling stars deterministically
    this.stars = [];
    for (let i = 0; i < 65; i++) {
      const seed = (i * 9301 + 49297) % 233280;
      const r1 = seed / 233280;
      const seed2 = (seed * 9301 + 49297) % 233280;
      const r2 = seed2 / 233280;
      this.stars.push({
        nx: r1,
        ny: r2,
        size: 0.9 + (i % 3) * 0.6,
        phase: (i * 1.37) % (Math.PI * 2),
        speed: 0.9 + (i % 5) * 0.35,
      });
    }

    if (this.states.size === 0) {
      this.resetPlanetStates();
    }
  }

  preload(): void {
    this.load.image('deep_space_crimson', 'assets/backgrounds/deep_space_crimson.png');
    this.load.image('trappist1_star', 'assets/sprites/trappist1_star.png');
    for (const p of PLANETS) {
      this.load.image(p.spriteKey, `assets/sprites/${p.spriteKey}.png`);
    }
  }

  create(): void {
    this.bgImage = this.add.image(0, 0, 'deep_space_crimson').setOrigin(0.5, 0.5).setDepth(0);
    this.starGlowGfx = this.add.graphics().setDepth(1);
    this.orbitGfx = this.add.graphics().setDepth(2);

    this.starSprite = this.add
      .image(0, 0, 'trappist1_star')
      .setOrigin(0.5, 0.5)
      .setDepth(4);

    this.effectGfx = this.add.graphics().setDepth(5);

    for (const p of PLANETS) {
      const sprite = this.add
        .image(0, 0, p.spriteKey)
        .setOrigin(0.5, 0.5)
        .setDepth(6)
        .setInteractive({ useHandCursor: true });

      sprite.setData('planetId', p.id);
      this.planetSprites.set(p.id, sprite);

      const label = this.add
        .text(0, 0, `1${p.id}`, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#ffe5dc',
          stroke: '#0a0710',
          strokeThickness: 4,
        })
        .setOrigin(0.5, 0)
        .setDepth(9);
      this.planetLabels.set(p.id, label);
    }

    this.shadowGfx = this.add.graphics().setDepth(7);
    this.reticleGfx = this.add.graphics().setDepth(8);

    this.hzLabel = this.add
      .text(0, 0, 'HABITABLE ZONE (d–g)', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '11px',
        color: '#6fffe9',
        stroke: '#09070f',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5)
      .setAlpha(0.72)
      .setDepth(3);

    this.mercuryLabel = this.add
      .text(0, 0, 'ALL 7 WORLDS FIT INSIDE 16% OF MERCURY’S ORBIT (0.39 AU)', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '11px',
        color: '#ffd166',
        stroke: '#09070f',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5)
      .setVisible(false)
      .setDepth(3);

    this.tensionText = this.add
      .text(0, 0, '', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#ff9b7a',
        backgroundColor: 'rgba(24, 9, 16, 0.86)',
        padding: { x: 10, y: 5 },
      })
      .setOrigin(0.5, 1)
      .setDepth(12)
      .setVisible(false);

    this.bindPointerInput();

    this.handleResize(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.handleResize(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });

    this.updatePlanetPositionsAndVisuals();
    this.bus.emit('ready');
  }

  public resetPlanetStates(): void {
    this.states.clear();
    PLANETS.forEach((p, idx) => {
      this.states.set(p.id, {
        id: p.id,
        currentRadiusNorm: p.initialRadiusNorm,
        targetRadiusNorm: p.targetRadiusNorm,
        angleRad: (idx * 1.15 + 0.4) % (Math.PI * 2),
        locked: false,
        inspected: false,
        evaluated: false,
        evaluatedClass: null,
        tensionTimer: 0,
        tensionMessage: '',
      });
    });
  }

  public hydrateFromSave(lockedIds: PlanetId[], evaluatedIds: PlanetId[]): void {
    for (const p of PLANETS) {
      const st = this.states.get(p.id);
      if (!st) continue;
      if (lockedIds.includes(p.id)) {
        st.locked = true;
        st.currentRadiusNorm = p.targetRadiusNorm;
      }
      if (evaluatedIds.includes(p.id)) {
        st.inspected = true;
        st.evaluated = true;
        st.evaluatedClass = p.habClass;
      }
    }
    this.bus.emit('stateChanged');
  }

  public setScreenMode(mode: GameScreen): void {
    this.screenMode = mode;
    if (mode === 'planetarium') {
      // Ensure all planets sit in exact resonance in planetarium mode
      for (const p of PLANETS) {
        const st = this.states.get(p.id);
        if (st) {
          st.currentRadiusNorm = p.targetRadiusNorm;
        }
      }
    }
    this.handleResize(this.scale.width, this.scale.height);
  }

  public setToolMode(mode: ToolMode): void {
    this.toolMode = mode;
  }

  public setSelectedPlanet(id: PlanetId | null): void {
    this.selectedPlanet = id;
    if (id) {
      const st = this.states.get(id);
      if (st) st.inspected = true;
    }
    this.handleResize(this.scale.width, this.scale.height);
  }

  public setTimeScale(scale: number): void {
    this.timeScale = Math.max(0.2, Math.min(4.0, scale));
  }

  public setMercuryCompare(show: boolean): void {
    this.showMercuryCompare = show;
    if (this.mercuryLabel) {
      this.mercuryLabel.setVisible(show);
    }
  }

  public setPaused(paused: boolean): void {
    this.isPaused = paused;
  }

  public getPlanetStates(): Map<PlanetId, PlanetRuntimeState> {
    return this.states;
  }

  public getLockedCount(): number {
    let count = 0;
    this.states.forEach((s) => {
      if (s.locked) count++;
    });
    return count;
  }

  public getEvaluatedCount(): number {
    let count = 0;
    this.states.forEach((s) => {
      if (s.evaluated) count++;
    });
    return count;
  }

  public getResonanceStability(): number {
    let sum = 0;
    for (const p of PLANETS) {
      const st = this.states.get(p.id);
      if (!st) continue;
      if (st.locked) {
        sum += 1;
      } else {
        const err = Math.abs(st.currentRadiusNorm - p.targetRadiusNorm);
        sum += Math.max(0, 1 - err / 0.14) * 0.55;
      }
    }
    return Math.round((sum / PLANETS.length) * 100);
  }

  public markEvaluated(id: PlanetId, choice: HabitabilityClass): void {
    const st = this.states.get(id);
    if (!st) return;
    st.inspected = true;
    st.evaluated = true;
    st.evaluatedClass = choice;
    const pos = this.getPlanetScreenPos(id);
    this.ripples.push({
      x: pos.x,
      y: pos.y,
      radius: 14,
      maxRadius: 68,
      alpha: 0.95,
      color: 0x4ee6c8,
      ringMode: false,
    });
    this.bus.emit('stateChanged');
  }

  public lockPlanet(id: PlanetId): boolean {
    const st = this.states.get(id);
    const data = PLANETS.find((p) => p.id === id);
    if (!st || !data || st.locked) return false;

    st.locked = true;
    st.currentRadiusNorm = data.targetRadiusNorm;
    st.tensionTimer = 0;
    st.tensionMessage = '';

    // Expanding harmonic ring ripple from center
    this.ripples.push({
      x: this.centerX,
      y: this.centerY,
      radius: data.targetRadiusNorm * this.maxOrbitPx,
      maxRadius: data.targetRadiusNorm * this.maxOrbitPx + 38,
      alpha: 0.95,
      color: 0x64dfdf,
      ringMode: true,
    });

    const pos = this.getPlanetScreenPos(id);
    this.ripples.push({
      x: pos.x,
      y: pos.y,
      radius: 12,
      maxRadius: 56,
      alpha: 0.95,
      color: 0xffd166,
      ringMode: false,
    });

    this.bus.emit('planetLocked', id, this.getLockedCount());
    this.bus.emit('stateChanged');
    return true;
  }

  public getPlanetScreenPos(id: PlanetId): { x: number; y: number } {
    const st = this.states.get(id);
    if (!st) return { x: this.centerX, y: this.centerY };
    const r = st.currentRadiusNorm * this.maxOrbitPx;
    return {
      x: this.centerX + Math.cos(st.angleRad) * r,
      y: this.centerY + Math.sin(st.angleRad) * r,
    };
  }

  public getCenter(): { x: number; y: number } {
    return { x: this.centerX, y: this.centerY };
  }

  private bindPointerInput(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screenMode === 'title') return;
      this.pointerDownPos = { x: pointer.x, y: pointer.y };
      this.pointerMovedDist = 0;

      const hitId = this.findPlanetAt(pointer.x, pointer.y);
      this.pointerDownPlanet = hitId;

      if (hitId && this.toolMode === 'drag' && this.screenMode === 'playing') {
        const st = this.states.get(hitId);
        if (st && !st.locked) {
          this.draggingPlanet = hitId;
        }
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!pointer.isDown) return;
      const dx = pointer.x - this.pointerDownPos.x;
      const dy = pointer.y - this.pointerDownPos.y;
      this.pointerMovedDist = Math.hypot(dx, dy);

      if (this.draggingPlanet) {
        const st = this.states.get(this.draggingPlanet);
        if (!st || st.locked) return;
        const distPx = Math.hypot(pointer.x - this.centerX, pointer.y - this.centerY);
        const norm = Phaser.Math.Clamp(distPx / Math.max(80, this.maxOrbitPx), 0.16, 0.99);
        st.currentRadiusNorm = norm;
        st.angleRad = Math.atan2(pointer.y - this.centerY, pointer.x - this.centerX);
      }
    });

    this.input.on('pointerup', () => {
      if (this.draggingPlanet) {
        const id = this.draggingPlanet;
        this.draggingPlanet = null;
        if (this.pointerMovedDist < 9) {
          // Treat as a tap/click to inspect with JWST!
          this.selectPlanet(id);
        } else {
          this.releaseDraggedPlanet(id);
        }
        this.pointerDownPlanet = null;
        return;
      }

      if (this.pointerDownPlanet && this.pointerMovedDist < 12) {
        this.selectPlanet(this.pointerDownPlanet);
      }
      this.pointerDownPlanet = null;
    });
  }

  private selectPlanet(id: PlanetId): void {
    this.selectedPlanet = id;
    const st = this.states.get(id);
    if (st) st.inspected = true;
    this.bus.emit('planetSelected', id);
    this.bus.emit('stateChanged');
  }

  private releaseDraggedPlanet(id: PlanetId): void {
    const st = this.states.get(id);
    const data = PLANETS.find((p) => p.id === id);
    if (!st || !data || st.locked) return;

    const diff = st.currentRadiusNorm - data.targetRadiusNorm;
    const snapTolerance = 0.048;

    if (Math.abs(diff) <= snapTolerance) {
      this.lockPlanet(id);
    } else {
      // Gentle gravity-tension nudge back slightly toward resonant ring
      const dirMsg =
        diff < 0
          ? `${data.name}: Too close! Gravity tugs outward toward its resonant ring.`
          : `${data.name}: Too far! Pull inward toward its resonant ring.`;
      st.currentRadiusNorm = st.currentRadiusNorm - diff * 0.25;
      st.tensionTimer = 2.6;
      st.tensionMessage = dirMsg;

      const pos = this.getPlanetScreenPos(id);
      this.ripples.push({
        x: pos.x,
        y: pos.y,
        radius: 10,
        maxRadius: 46,
        alpha: 0.9,
        color: 0xff5964,
        ringMode: false,
      });

      this.bus.emit('planetTension', id, dirMsg);
      this.bus.emit('stateChanged');
    }
  }

  private findPlanetAt(x: number, y: number): PlanetId | null {
    let closest: PlanetId | null = null;
    let bestDist = 42; // generous 44px+ touch-friendly hit radius
    for (const p of PLANETS) {
      const pos = this.getPlanetScreenPos(p.id);
      const d = Math.hypot(x - pos.x, y - pos.y);
      if (d < bestDist) {
        bestDist = d;
        closest = p.id;
      }
    }
    return closest;
  }

  private handleResize(width: number, height: number): void {
    if (!this.bgImage) return;

    const isPortrait = height > width;
    const hudTop = isPortrait ? 92 : 70;
    const hudBottom = isPortrait ? 86 : 64;
    const rightReserve =
      !isPortrait && this.selectedPlanet && this.screenMode === 'playing'
        ? Math.min(370, width * 0.34)
        : 0;

    const availW = Math.max(220, width - rightReserve - 32);
    const availH = Math.max(220, height - hudTop - hudBottom);

    this.centerX = (width - rightReserve) * 0.5;
    this.centerY = hudTop + availH * 0.5;
    this.maxOrbitPx = Math.max(105, Math.min(availW, availH) * 0.465);

    // Cover background seamlessly
    const bgScale = Math.max(width / 2048, height / 1024);
    this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(bgScale);

    // Scale central Red Dwarf star proportionally
    const starDisplayPx = Math.max(46, Math.min(92, this.maxOrbitPx * 0.29));
    this.starSprite
      .setPosition(this.centerX, this.centerY)
      .setScale(starDisplayPx / 347);

    // Position habitable zone & Mercury comparison labels
    const hzMidR = ((0.45 + 0.81) * 0.5) * this.maxOrbitPx;
    this.hzLabel.setPosition(this.centerX, this.centerY - hzMidR - 2);
    this.mercuryLabel.setPosition(this.centerX, this.centerY + this.maxOrbitPx + 18);
  }

  update(_time: number, deltaMs: number): void {
    if (this.isPaused) return;
    const dt = Math.min(0.05, deltaMs / 1000);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.simTime += dt * this.timeScale;

    // Gentle pulse on central Red Dwarf
    if (this.starSprite) {
      this.starSprite.rotation += dt * 0.08 * this.timeScale;
    }

    // Update orbital angles using Kepler's 3rd Law scaled to Laplace ratios
    // Locked worlds orbit at exact 24:15:9:6:4:3:2 harmonic speeds
    const baseOuterOmega = 0.24; // rad/sec for planet h (resonanceNumber 2)
    let lockedAlignedCount = 0;

    for (const p of PLANETS) {
      const st = this.states.get(p.id);
      if (!st) continue;

      if (st.tensionTimer > 0) {
        st.tensionTimer = Math.max(0, st.tensionTimer - dt);
      }

      if (this.draggingPlanet !== p.id) {
        // Exact resonance speed when locked; Keplerian r^(-3/2) shift when displaced
        const lockedOmega = baseOuterOmega * (p.resonanceNumber / 2);
        const radiusRatio = p.targetRadiusNorm / Math.max(0.12, st.currentRadiusNorm);
        const omega = st.locked ? lockedOmega : lockedOmega * Math.pow(radiusRatio, 1.5);
        st.angleRad = (st.angleRad + omega * dt * this.timeScale) % (Math.PI * 2);
      }

      if (st.locked && Math.abs(Math.sin(st.angleRad)) < 0.06 && Math.cos(st.angleRad) > 0) {
        lockedAlignedCount++;
      }
    }

    // Trigger subtle harmonic pulse when 2+ locked planets cross conjunction together
    if (
      this.screenMode !== 'title' &&
      lockedAlignedCount >= 2 &&
      this.simTime - this.lastPulseTime > 2.2
    ) {
      this.lastPulseTime = this.simTime;
      this.ripples.push({
        x: this.centerX,
        y: this.centerY,
        radius: this.maxOrbitPx * 0.16,
        maxRadius: this.maxOrbitPx * 0.96,
        alpha: 0.35,
        color: 0xff6b6b,
        ringMode: true,
      });
      this.bus.emit('resonancePulse');
    }

    // Update ripples
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.radius += (r.maxRadius - r.radius) * Math.min(1, dt * 4.2) + dt * 24;
      r.alpha -= dt * 1.15;
      if (r.alpha <= 0.02 || r.radius >= r.maxRadius) {
        this.ripples.splice(i, 1);
      }
    }

    this.updatePlanetPositionsAndVisuals();
  }

  private updatePlanetPositionsAndVisuals(): void {
    if (!this.orbitGfx || !this.starGlowGfx) return;

    const w = this.scale.width;
    const h = this.scale.height;

    // 1. Twinkling stars + crimson starlight radial bloom
    this.starGlowGfx.clear();
    for (const s of this.stars) {
      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(this.simTime * s.speed + s.phase));
      this.starGlowGfx.fillStyle(0xffd9cf, alpha);
      this.starGlowGfx.fillCircle(s.nx * w, s.ny * h, s.size);
    }

    const pulse = 1 + 0.045 * Math.sin(this.simTime * 2.4);
    const glowLayers = [
      { r: this.maxOrbitPx * 0.85 * pulse, a: 0.045, c: 0xb81d24 },
      { r: this.maxOrbitPx * 0.52 * pulse, a: 0.075, c: 0xd9262e },
      { r: this.maxOrbitPx * 0.28 * pulse, a: 0.14, c: 0xff4d3d },
      { r: this.maxOrbitPx * 0.17 * pulse, a: 0.22, c: 0xff8552 },
    ];
    for (const g of glowLayers) {
      this.starGlowGfx.fillStyle(g.c, g.a);
      this.starGlowGfx.fillCircle(this.centerX, this.centerY, g.r);
    }

    // 2. Habitable zone band & orbital rings
    this.orbitGfx.clear();

    // Subtle Habitable Zone annular tint (orbits d to g)
    const hzInner = 0.42 * this.maxOrbitPx;
    const hzOuter = 0.84 * this.maxOrbitPx;
    const hzSteps = 10;
    for (let i = 0; i < hzSteps; i++) {
      const r = hzInner + ((hzOuter - hzInner) * i) / hzSteps;
      const strokeW = (hzOuter - hzInner) / hzSteps + 1;
      this.orbitGfx.lineStyle(strokeW, 0x38d9a9, 0.045);
      this.orbitGfx.strokeCircle(this.centerX, this.centerY, r);
    }

    // Mercury comparison outer dashed guide in Planetarium mode
    if (this.showMercuryCompare) {
      this.drawDashedCircle(this.orbitGfx, this.centerX, this.centerY, this.maxOrbitPx * 1.03, 0xffd166, 0.55, 2, 42);
    }

    // Draw each planet's target Laplace resonance ring + displaced orbit if unlocked
    for (const p of PLANETS) {
      const st = this.states.get(p.id);
      if (!st) continue;
      const targetR = p.targetRadiusNorm * this.maxOrbitPx;
      const isDraggingThis = this.draggingPlanet === p.id;
      const isSelected = this.selectedPlanet === p.id;

      if (st.locked) {
        this.orbitGfx.lineStyle(isSelected ? 2.4 : 1.5, isSelected ? 0x64dfdf : 0xffb4a2, isSelected ? 0.85 : 0.42);
        this.orbitGfx.strokeCircle(this.centerX, this.centerY, targetR);
      } else {
        // Dashed target resonance slot
        const ringColor = isDraggingThis ? 0x64dfdf : 0xff8c78;
        const ringAlpha = isDraggingThis ? 0.85 : 0.34;
        this.drawDashedCircle(this.orbitGfx, this.centerX, this.centerY, targetR, ringColor, ringAlpha, isDraggingThis ? 2.2 : 1.3, 36);

        // Faint displaced current orbit
        const curR = st.currentRadiusNorm * this.maxOrbitPx;
        this.orbitGfx.lineStyle(1, st.tensionTimer > 0 ? 0xff4d6d : 0x9aa5b1, st.tensionTimer > 0 ? 0.65 : 0.18);
        this.orbitGfx.strokeCircle(this.centerX, this.centerY, curR);
      }
    }

    // 3. Draw harmonic ripples & gravity tension lines
    this.effectGfx.clear();
    for (const r of this.ripples) {
      this.effectGfx.lineStyle(r.ringMode ? 2.4 : 2.0, r.color, Math.max(0, r.alpha));
      this.effectGfx.strokeCircle(r.x, r.y, r.radius);
    }

    // 4. Update planets, tidal-locked terminator shadow crescents, labels & reticle
    this.shadowGfx.clear();
    this.reticleGfx.clear();

    let activeTensionPlanet: PlanetData | null = null;
    let activeTensionState: PlanetRuntimeState | null = null;

    const basePlanetPx = Math.max(18, Math.min(34, this.maxOrbitPx * 0.105));

    for (const p of PLANETS) {
      const st = this.states.get(p.id);
      const sprite = this.planetSprites.get(p.id);
      const label = this.planetLabels.get(p.id);
      if (!st || !sprite || !label) continue;

      const pos = this.getPlanetScreenPos(p.id);
      const pxSize = basePlanetPx * p.displayScale;
      sprite.setPosition(pos.x, pos.y);
      sprite.setScale(pxSize / 244);

      // Draw tidal-locked nightside shadow crescent pointing away from the Red Dwarf
      const awayAngle = Math.atan2(pos.y - this.centerY, pos.x - this.centerX);
      const rPx = pxSize * 0.49;
      this.shadowGfx.fillStyle(0x06040b, 0.68);
      this.shadowGfx.beginPath();
      this.shadowGfx.arc(pos.x, pos.y, rPx, awayAngle - Math.PI * 0.5, awayAngle + Math.PI * 0.5, false);
      this.shadowGfx.closePath();
      this.shadowGfx.fillPath();

      // Subtle crimson-lit dayside rim glow facing the star
      this.shadowGfx.lineStyle(1.6, 0xff6b4a, 0.72);
      this.shadowGfx.beginPath();
      this.shadowGfx.arc(pos.x, pos.y, rPx, awayAngle + Math.PI * 0.55, awayAngle + Math.PI * 1.45, false);
      this.shadowGfx.strokePath();

      // Status indicator dot on label: locked + evaluated
      const lockMark = st.locked ? '✓' : '○';
      const evalMark = st.evaluated ? ' ★' : '';
      label.setText(`1${p.id} ${lockMark}${evalMark}`);
      label.setColor(st.evaluated ? '#6fffe9' : st.locked ? '#ffd166' : '#ffe5dc');
      label.setPosition(pos.x, pos.y + rPx + 4);

      // Selected JWST targeting reticle
      if (this.selectedPlanet === p.id && this.screenMode !== 'title') {
        const retR = rPx + 8 + Math.sin(this.simTime * 5) * 2;
        this.reticleGfx.lineStyle(2, 0x64dfdf, 0.95);
        for (let k = 0; k < 4; k++) {
          const a = this.simTime * 0.8 + (k * Math.PI) / 2;
          this.reticleGfx.beginPath();
          this.reticleGfx.arc(pos.x, pos.y, retR, a - 0.32, a + 0.32, false);
          this.reticleGfx.strokePath();
        }
      }

      // Gravity tension guidance beam to target ring
      if (st.tensionTimer > 0 && !st.locked) {
        activeTensionPlanet = p;
        activeTensionState = st;
        const targetX = this.centerX + Math.cos(st.angleRad) * (p.targetRadiusNorm * this.maxOrbitPx);
        const targetY = this.centerY + Math.sin(st.angleRad) * (p.targetRadiusNorm * this.maxOrbitPx);
        this.effectGfx.lineStyle(2.2, 0xff5964, 0.85);
        this.effectGfx.lineBetween(pos.x, pos.y, targetX, targetY);
        this.effectGfx.fillStyle(0xff5964, 0.9);
        this.effectGfx.fillCircle(targetX, targetY, 4.5);
      }
    }

    if (activeTensionPlanet && activeTensionState) {
      const pos = this.getPlanetScreenPos(activeTensionPlanet.id);
      const clampedX = Phaser.Math.Clamp(pos.x, 150, w - 150);
      const clampedY = Phaser.Math.Clamp(pos.y - 26, 95, h - 70);
      this.tensionText
        .setText(activeTensionState.tensionMessage)
        .setPosition(clampedX, clampedY)
        .setVisible(true);
    } else {
      this.tensionText.setVisible(false);
    }
  }

  private drawDashedCircle(
    gfx: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    radius: number,
    color: number,
    alpha: number,
    lineWidth: number,
    segments: number,
  ): void {
    gfx.lineStyle(lineWidth, color, alpha);
    const step = (Math.PI * 2) / segments;
    for (let i = 0; i < segments; i += 2) {
      const a0 = i * step;
      const a1 = a0 + step * 0.62;
      gfx.beginPath();
      gfx.arc(cx, cy, radius, a0, a1, false);
      gfx.strokePath();
    }
  }
}
