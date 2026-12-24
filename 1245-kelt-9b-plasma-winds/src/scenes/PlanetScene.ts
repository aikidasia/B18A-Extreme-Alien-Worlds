import Phaser from 'phaser';
import { SimulationEngine } from '../simulation';

interface PlasmaParticle {
  /** Normalized progress along streamline: 0 (dayside) -> 1 (nightside) -> 2 (return) */
  t: number;
  /** Latitude band -1..1 */
  band: number;
  /** Individual speed multiplier */
  speedMul: number;
  /** 0 = H2 pair, 1 = 2H bare atom */
  isAtom: boolean;
  /** Flash timer for dissociation/recombination spark */
  flash: number;
  /** Lateral jitter from turbulence */
  jitterPhase: number;
}

interface LightningBolt {
  points: { x: number; y: number }[];
  alpha: number;
}

export class PlanetScene extends Phaser.Scene {
  private sim!: SimulationEngine;
  private onSceneReady?: () => void;

  private bgImage?: Phaser.GameObjects.Image;
  private starSprite?: Phaser.GameObjects.Image;
  private planetSprite?: Phaser.GameObjects.Image;

  private fxUnder?: Phaser.GameObjects.Graphics;
  private fxOver?: Phaser.GameObjects.Graphics;
  private staticOverlay?: Phaser.GameObjects.Graphics;

  private dayLabel?: Phaser.GameObjects.Text;
  private nightLabel?: Phaser.GameObjects.Text;
  private starLabel?: Phaser.GameObjects.Text;

  private planetX = 640;
  private planetY = 360;
  private planetRadius = 150;
  private starX = 110;
  private starY = 360;
  private starRadius = 120;

  private particles: PlasmaParticle[] = [];
  private bolts: LightningBolt[] = [];
  private damperWaveRadius = -1;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor(sim?: SimulationEngine, onSceneReady?: () => void) {
    super({ key: 'PlanetScene' });
    if (sim) this.sim = sim;
    if (onSceneReady) this.onSceneReady = onSceneReady;
  }

  public init(data?: { sim?: SimulationEngine; onReady?: () => void }): void {
    if (data?.sim) this.sim = data.sim;
    if (data?.onReady) this.onSceneReady = data.onReady;
  }

  public preload(): void {
    this.load.image('space_bg', 'assets/backgrounds/space_backdrop.png');
    this.load.image('kelt9b', 'assets/sprites/kelt9b_planet.png');
    this.load.image('a_star', 'assets/sprites/a_type_star.png');
  }

  public create(): void {
    this.bgImage = this.add.image(0, 0, 'space_bg').setOrigin(0.5, 0.5).setDepth(0);

    this.fxUnder = this.add.graphics().setDepth(2);

    this.starSprite = this.add
      .image(0, 0, 'a_star')
      .setOrigin(0.5, 0.5)
      .setDepth(3);

    this.planetSprite = this.add
      .image(0, 0, 'kelt9b')
      .setOrigin(0.5, 0.5)
      .setDepth(4);

    this.fxOver = this.add.graphics().setDepth(6);
    this.staticOverlay = this.add.graphics().setDepth(8);

    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#eaf8ff',
      backgroundColor: 'rgba(6, 15, 34, 0.72)',
      padding: { x: 7, y: 3 },
    };

    this.dayLabel = this.add
      .text(0, 0, 'DAYSIDE • H₂ → 2H', labelStyle)
      .setOrigin(0.5, 0.5)
      .setDepth(7);

    this.nightLabel = this.add
      .text(0, 0, 'NIGHTSIDE • 2H → H₂', labelStyle)
      .setOrigin(0.5, 0.5)
      .setDepth(7);

    this.starLabel = this.add
      .text(0, 0, 'KELT-9 (A-TYPE STAR)', {
        ...labelStyle,
        color: '#a8f0ff',
        fontSize: '12px',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(7);

    // Initialize pooled hydrogen particles
    this.particles = [];
    for (let i = 0; i < 110; i++) {
      const t = (i / 110) * 2.0;
      const band = ((i * 37) % 100) / 50 - 1; // -1..1
      this.particles.push({
        t,
        band: band * 0.84,
        speedMul: 0.78 + ((i * 19) % 45) / 100,
        isAtom: t < 1.0,
        flash: 0,
        jitterPhase: i * 1.7,
      });
    }

    // Click / tap on canvas to disperse supersonic turbulence vortices!
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!this.sim || this.sim.screen !== 'playing' || this.sim.paused) return;
      const snap = this.sim.getSnapshot();
      for (const v of snap.vortices) {
        const vx = this.planetX + Math.cos(v.angle) * (this.planetRadius * v.radiusFrac);
        const vy = this.planetY + Math.sin(v.angle) * (this.planetRadius * v.radiusFrac);
        const dist = Phaser.Math.Distance.Between(pointer.x, pointer.y, vx, vy);
        const hitRadius = Math.max(44, this.planetRadius * 0.28);
        if (dist <= hitRadius) {
          this.sim.disperseVortex(v.id);
          this.spawnSparkBurst(vx, vy);
          break;
        }
      }
    });

    // Listen to simulation visual bursts
    const onTurb = () => {
      this.spawnLightningBolts(3);
      this.cameras.main?.shake(220, 0.006);
    };
    const onDamper = () => {
      this.damperWaveRadius = 10;
    };
    this.sim.on('turbulenceHit', onTurb);
    this.sim.on('damperFired', onDamper);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.layoutScene(this.scale.width, this.scale.height);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      this.sim.off('turbulenceHit', onTurb);
      this.sim.off('damperFired', onDamper);
    });

    this.onSceneReady?.();
  }

  private layoutScene(w: number, h: number): void {
    if (!this.bgImage || !this.planetSprite || !this.starSprite) return;

    // Cover-scale space backdrop
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    const isPortrait = h > w * 1.1;
    const isShortLandscape = h < 460;

    // Reserve vertical space for top telemetry and bottom slider deck
    const topReserve = isPortrait ? 190 : isShortLandscape ? 92 : 148;
    const bottomReserve = isPortrait ? 210 : isShortLandscape ? 105 : 138;
    const availH = Math.max(140, h - topReserve - bottomReserve);
    const centerY = topReserve + availH * 0.5;

    this.planetRadius = Math.min(availH * 0.44, w * (isPortrait ? 0.34 : 0.22));
    this.planetX = isPortrait ? w * 0.54 : w * 0.55;
    this.planetY = centerY;

    // KELT-9b texture is 512x512 with opaque body diameter ~480px
    const planetScale = (this.planetRadius * 2) / 480;
    this.planetSprite.setPosition(this.planetX, this.planetY).setScale(planetScale);

    // Blazing A-type star sits on the left side irradiating the dayside
    this.starRadius = Math.max(this.planetRadius * 0.85, Math.min(w * 0.22, availH * 0.52));
    this.starX = isPortrait ? -this.starRadius * 0.45 : Math.max(this.starRadius * 0.25, w * 0.08);
    this.starY = centerY;
    const starScale = (this.starRadius * 2) / 396;
    this.starSprite.setPosition(this.starX, this.starY).setScale(starScale);

    // Position diegetic hemisphere labels cleanly below/beside planet
    const labelY = this.planetY + this.planetRadius + (isShortLandscape ? 12 : 20);
    const labelOffsetX = Math.max(66, this.planetRadius * 0.64);
    this.dayLabel?.setPosition(this.planetX - labelOffsetX, labelY);
    this.nightLabel?.setPosition(this.planetX + labelOffsetX, labelY);
    this.starLabel?.setPosition(
      Math.max(76, this.starX + this.starRadius * 0.2),
      this.starY - this.starRadius * 0.65
    );
    this.starLabel?.setVisible(!isPortrait && !isShortLandscape);
  }

  private spawnLightningBolts(count: number): void {
    const w = this.scale.width;
    const h = this.scale.height;
    for (let i = 0; i < count; i++) {
      const startX = this.planetX + (Math.random() - 0.5) * this.planetRadius * 1.4;
      const startY = this.planetY + (Math.random() - 0.5) * this.planetRadius * 1.4;
      const pts: { x: number; y: number }[] = [{ x: startX, y: startY }];
      let cx = startX;
      let cy = startY;
      const segs = 6 + Math.floor(Math.random() * 5);
      const angle = Math.random() * Math.PI * 2;
      for (let s = 0; s < segs; s++) {
        const step = 22 + Math.random() * 42;
        cx = Phaser.Math.Clamp(cx + Math.cos(angle + (Math.random() - 0.5) * 1.3) * step, 10, w - 10);
        cy = Phaser.Math.Clamp(cy + Math.sin(angle + (Math.random() - 0.5) * 1.3) * step, 10, h - 10);
        pts.push({ x: cx, y: cy });
      }
      this.bolts.push({ points: pts, alpha: 1.0 });
    }
  }

  private spawnSparkBurst(x: number, y: number): void {
    this.bolts.push({
      points: [
        { x: x - 18, y: y - 12 },
        { x, y },
        { x: x + 20, y: y + 10 },
      ],
      alpha: 0.9,
    });
  }

  public update(_time: number, deltaMs: number): void {
    const dt = Math.min(0.05, deltaMs / 1000);
    if (!this.sim || !this.fxUnder || !this.fxOver || !this.staticOverlay) return;

    const snap = this.sim.getSnapshot();
    const t = snap.elapsedSec;

    // Gentle star & planet plasma breathing
    const flarePulse = 1 + snap.stellarFlare * 0.14 + Math.sin(t * 3.2) * 0.015;
    if (this.starSprite) {
      const baseStarScale = (this.starRadius * 2) / 396;
      this.starSprite.setScale(baseStarScale * flarePulse);
      this.starSprite.rotation = t * 0.04;
    }

    // Draw stellar wind rays & atmospheric corona under sprites
    this.fxUnder.clear();
    const flareAlpha = Phaser.Math.Clamp(0.16 + snap.stellarFlare * 0.22, 0.08, 0.42);
    // Feathered star corona halo
    for (let r = 4; r >= 1; r--) {
      const mult = 1.05 + r * 0.14;
      this.fxUnder.fillStyle(0x38b6ff, (flareAlpha * 0.24) / r);
      this.fxUnder.fillCircle(this.starX, this.starY, this.starRadius * mult * flarePulse);
    }

    // Solar radiation beams hitting KELT-9b dayside
    for (let i = -3; i <= 3; i++) {
      const yOff = i * (this.planetRadius * 0.26);
      const wave = Math.sin(t * 4 + i * 1.3) * 8;
      this.fxUnder.lineStyle(2.5, 0x7ce8ff, 0.14 + flareAlpha * 0.28);
      this.fxUnder.beginPath();
      this.fxUnder.moveTo(this.starX + this.starRadius * 0.5, this.starY + yOff * 0.65);
      this.fxUnder.lineTo(this.planetX - this.planetRadius * 0.95, this.planetY + yOff + wave);
      this.fxUnder.strokePath();
    }

    // Feathered planet outer plasma atmosphere glow
    for (let r = 4; r >= 1; r--) {
      const mult = 1.02 + r * 0.055;
      this.fxUnder.fillStyle(0x4fd4ff, 0.065 / r);
      this.fxUnder.fillCircle(this.planetX - this.planetRadius * 0.05, this.planetY, this.planetRadius * mult);
      this.fxUnder.fillStyle(0x8854ff, 0.055 / r);
      this.fxUnder.fillCircle(this.planetX + this.planetRadius * 0.05, this.planetY, this.planetRadius * mult);
    }

    // Draw supersonic wind streamlines, H2 <-> 2H particles, and turbulence vortices over planet
    this.fxOver.clear();

    // Subtle terminator arc
    this.fxOver.lineStyle(2, 0x7df9ff, 0.22);
    this.fxOver.beginPath();
    this.fxOver.moveTo(this.planetX, this.planetY - this.planetRadius * 0.96);
    this.fxOver.lineTo(this.planetX, this.planetY + this.planetRadius * 0.96);
    this.fxOver.strokePath();

    // Animated supersonic wind ribbons across the globe
    const windSpeedNorm = snap.windSpeedKms / 6.0;
    const turb = snap.turbulenceLevel;
    for (let b = -3; b <= 3; b++) {
      const bandFrac = b * 0.26;
      const yBase = this.planetY + bandFrac * this.planetRadius;
      const chordHalf = Math.sqrt(Math.max(0.05, 1 - bandFrac * bandFrac)) * this.planetRadius * 0.95;
      this.fxOver.lineStyle(1.6, 0x6ce5ff, 0.16 + Math.min(0.2, windSpeedNorm * 0.08));
      this.fxOver.beginPath();
      const steps = 16;
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const px = this.planetX - chordHalf + u * chordHalf * 2;
        const wobble =
          Math.sin(u * Math.PI * 3 - t * (3.2 * windSpeedNorm) + b) *
          (3 + turb * 14);
        const py = yBase + wobble;
        if (s === 0) this.fxOver.moveTo(px, py);
        else this.fxOver.lineTo(px, py);
      }
      this.fxOver.strokePath();
    }

    // Update & render hydrogen particles (H2 paired molecules <-> 2H bare atoms)
    const particleSpeed = (0.18 + snap.windSpeedKms * 0.055) * (snap.paused ? 0 : 1);
    for (const p of this.particles) {
      p.t = (p.t + dt * particleSpeed * p.speedMul) % 2.0;
      if (p.flash > 0) p.flash = Math.max(0, p.flash - dt * 2.5);

      const wasAtom = p.isAtom;
      // Upper streamline (t: 0..1) sweeps left->right (dayside->nightside) as bare 2H atoms
      // Deep return flow (t: 1..2) returns right->left as recombined H2 molecules
      const isUpper = p.t < 1.0;
      const u = isUpper ? p.t : 2.0 - p.t; // 0 = left edge, 1 = right edge

      // Trigger dissociation burst on dayside & recombination burst on nightside
      if (isUpper && u > 0.12 && u < 0.22 && !wasAtom) {
        p.isAtom = true;
        p.flash = 1.0;
      } else if ((!isUpper || u > 0.78) && wasAtom && u > 0.78) {
        p.isAtom = false;
        p.flash = 1.0;
      }

      const chordHalf = Math.sqrt(Math.max(0.06, 1 - p.band * p.band)) * this.planetRadius * 0.92;
      const turbJitterY =
        Math.sin(t * 7 + p.jitterPhase) * turb * this.planetRadius * 0.16;
      const px = this.planetX - chordHalf + u * chordHalf * 2;
      const py = this.planetY + p.band * this.planetRadius * 0.9 + turbJitterY;

      const alphaBase = isUpper ? 0.92 : 0.42;

      if (p.isAtom) {
        // Bare H atom: blazing white-hot / electric-cyan spark with motion streak
        const streakLen = Math.min(18, 4 + snap.windSpeedKms * 1.1);
        this.fxOver.lineStyle(2, 0x8ef3ff, alphaBase * 0.65);
        this.fxOver.beginPath();
        this.fxOver.moveTo(px - streakLen, py);
        this.fxOver.lineTo(px, py);
        this.fxOver.strokePath();

        this.fxOver.fillStyle(0xffffff, alphaBase);
        this.fxOver.fillCircle(px, py, 2.5);
      } else {
        // Paired H2 molecule: twin bonded violet-cyan orbs
        this.fxOver.fillStyle(0x9a8cff, alphaBase);
        this.fxOver.fillCircle(px - 2.2, py, 2.2);
        this.fxOver.fillStyle(0x5ce1ff, alphaBase);
        this.fxOver.fillCircle(px + 2.2, py, 2.2);
      }

      // Reaction flash halo (white-blue for dissociation, warm magenta-pink for recombination heat release!)
      if (p.flash > 0.05) {
        const flashColor = p.isAtom ? 0xbef9ff : 0xff62b2;
        this.fxOver.lineStyle(1.8, flashColor, p.flash * 0.85);
        this.fxOver.strokeCircle(px, py, 4 + (1 - p.flash) * 10);
      }
    }

    // Draw clickable Supersonic Turbulence Vortices
    for (const v of snap.vortices) {
      const vx = this.planetX + Math.cos(v.angle) * (this.planetRadius * v.radiusFrac);
      const vy = this.planetY + Math.sin(v.angle) * (this.planetRadius * v.radiusFrac);
      const vr = Math.max(22, this.planetRadius * 0.18) * (0.85 + Math.sin(t * 10 + v.id) * 0.12);

      // Outer pulsing hazard ring
      this.fxOver.lineStyle(2.5, 0xff4f79, 0.85);
      this.fxOver.strokeCircle(vx, vy, vr);
      this.fxOver.lineStyle(2, 0x9cf7ff, 0.9);

      // Swirling plasma spiral arms
      for (let arm = 0; arm < 3; arm++) {
        const startA = t * 6.5 + (arm * Math.PI * 2) / 3;
        this.fxOver.beginPath();
        for (let k = 0; k <= 8; k++) {
          const frac = k / 8;
          const a = startA + frac * 2.1;
          const r = frac * vr * 0.88;
          const sx = vx + Math.cos(a) * r;
          const sy = vy + Math.sin(a) * r;
          if (k === 0) this.fxOver.moveTo(sx, sy);
          else this.fxOver.lineTo(sx, sy);
        }
        this.fxOver.strokePath();
      }
    }

    // Magnetic Damper expanding shockwave ring
    if (this.damperWaveRadius >= 0) {
      this.damperWaveRadius += dt * this.planetRadius * 3.4;
      const waveAlpha = Math.max(0, 1 - this.damperWaveRadius / (this.planetRadius * 1.9));
      this.fxOver.lineStyle(4, 0x46f2b4, waveAlpha);
      this.fxOver.strokeCircle(this.planetX, this.planetY, this.damperWaveRadius);
      if (waveAlpha <= 0.01) {
        this.damperWaveRadius = -1;
      }
    }

    // Screen static & jagged electric lightning flashes during turbulence / low stability
    this.staticOverlay.clear();
    if (snap.staticFlash > 0.04 || snap.turbulenceLevel > 0.48) {
      const intensity = Math.max(snap.staticFlash, (snap.turbulenceLevel - 0.45) * 0.6);
      const w = this.scale.width;
      const h = this.scale.height;

      // Subtle electric scanline static bars
      const barCount = Math.floor(8 + intensity * 22);
      for (let i = 0; i < barCount; i++) {
        const sy = Math.random() * h;
        const sh = 1 + Math.random() * 3;
        const sx = Math.random() * w * 0.35;
        const sw = w * (0.3 + Math.random() * 0.7);
        this.staticOverlay.fillStyle(
          i % 3 === 0 ? 0xffffff : 0x5ce1ff,
          Math.min(0.28, intensity * 0.24)
        );
        this.staticOverlay.fillRect(sx, sy, sw, sh);
      }

      // Edge electric vignette flash
      this.staticOverlay.lineStyle(6, 0x72ebff, Math.min(0.45, intensity * 0.5));
      this.staticOverlay.strokeRect(3, 3, w - 6, h - 6);

      if (Math.random() < intensity * 0.14 && this.bolts.length < 4) {
        this.spawnLightningBolts(1);
      }
    }

    // Render and fade jagged electric lightning bolts
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const b = this.bolts[i];
      b.alpha -= dt * 3.2;
      if (b.alpha <= 0) {
        this.bolts.splice(i, 1);
        continue;
      }
      // Outer cyan glow
      this.staticOverlay.lineStyle(5, 0x3bc8ff, b.alpha * 0.55);
      this.staticOverlay.beginPath();
      b.points.forEach((pt, idx) => {
        if (idx === 0) this.staticOverlay!.moveTo(pt.x, pt.y);
        else this.staticOverlay!.lineTo(pt.x, pt.y);
      });
      this.staticOverlay.strokePath();

      // Core white-hot jagged arc
      this.staticOverlay.lineStyle(2, 0xffffff, b.alpha);
      this.staticOverlay.beginPath();
      b.points.forEach((pt, idx) => {
        if (idx === 0) this.staticOverlay!.moveTo(pt.x, pt.y);
        else this.staticOverlay!.lineTo(pt.x, pt.y);
      });
      this.staticOverlay.strokePath();
    }
  }
}
