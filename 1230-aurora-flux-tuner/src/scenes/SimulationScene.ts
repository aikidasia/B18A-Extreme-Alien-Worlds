import Phaser from 'phaser';
import { PhysicsEngine } from '../sim/PhysicsEngine';

interface StarParticle {
  x: number;
  y: number;
  r: number;
  alpha: number;
  phase: number;
  speed: number;
}

export class SimulationScene extends Phaser.Scene {
  private physicsEngine!: PhysicsEngine;
  private bgImage!: Phaser.GameObjects.Image;
  private starSprite!: Phaser.GameObjects.Image;
  private planetSprite!: Phaser.GameObjects.Image;
  private starfieldGfx!: Phaser.GameObjects.Graphics;
  private fieldGfx!: Phaser.GameObjects.Graphics;
  private fluxGfx!: Phaser.GameObjects.Graphics;
  private auroraGfx!: Phaser.GameObjects.Graphics;
  private alfvenLabel!: Phaser.GameObjects.Text;
  private starLabel!: Phaser.GameObjects.Text;

  private stars: StarParticle[] = [];
  private centerX = 360;
  private centerY = 360;
  private maxOrbitPx = 220;
  private elapsed = 0;

  constructor() {
    super({ key: 'SimulationScene' });
  }

  public bindEngine(engine: PhysicsEngine): void {
    this.physicsEngine = engine;
  }

  public preload(): void {
    this.load.image('deep_space_bg', 'assets/backgrounds/deep_space_bg.png');
    this.load.image('star_red_dwarf', 'assets/sprites/star_red_dwarf.png');
    this.load.image('star_blue_subdwarf', 'assets/sprites/star_blue_subdwarf.png');
    this.load.image('planet_rocky_core', 'assets/sprites/planet_rocky_core.png');
    this.load.image('planet_ocean_shield', 'assets/sprites/planet_ocean_shield.png');
    this.load.image('planet_lava_world', 'assets/sprites/planet_lava_world.png');
  }

  public create(): void {
    this.elapsed = 0;
    this.stars = [];
    for (let i = 0; i < 85; i++) {
      this.stars.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.7 + Math.random() * 1.6,
        alpha: 0.25 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        speed: 0.8 + Math.random() * 1.8,
      });
    }

    this.bgImage = this.add.image(0, 0, 'deep_space_bg').setOrigin(0.5);
    this.starfieldGfx = this.add.graphics();
    this.fieldGfx = this.add.graphics();

    const sys = this.physicsEngine.getCurrentSystem();
    this.starSprite = this.add.image(this.centerX, this.centerY, sys.starTexture).setOrigin(0.5);
    this.fluxGfx = this.add.graphics();
    this.planetSprite = this.add.image(this.centerX + 140, this.centerY, sys.planetTexture).setOrigin(0.5);
    this.auroraGfx = this.add.graphics();

    this.alfvenLabel = this.add
      .text(0, 0, 'ALFVÉN ZONE', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '11px',
        color: '#00F5D4',
        backgroundColor: 'rgba(11, 13, 42, 0.72)',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5);

    this.starLabel = this.add
      .text(0, 0, sys.starName.toUpperCase(), {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#DCE7FF',
        backgroundColor: 'rgba(11, 13, 42, 0.68)',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5);

    this.physicsEngine.on('systemChanged', this.onSystemChanged, this);

    this.updateLayout(this.scale.width, this.scale.height);
    this.scale.on('resize', this.handleResize, this);

    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
      this.physicsEngine.off('systemChanged', this.onSystemChanged, this);
    });
  }

  private onSystemChanged(): void {
    if (!this.starSprite || !this.planetSprite) return;
    const sys = this.physicsEngine.getCurrentSystem();
    this.starSprite.setTexture(sys.starTexture);
    this.planetSprite.setTexture(sys.planetTexture);
    this.starLabel.setText(sys.starName.toUpperCase());
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.updateLayout(gameSize.width, gameSize.height);
  }

  private updateLayout(width: number, height: number): void {
    const w = Math.max(320, width);
    const h = Math.max(320, height);

    // Cover background cleanly
    this.bgImage.setPosition(w * 0.5, h * 0.5);
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setScale(bgScale);

    const isPortrait = h > w * 1.05 || w <= 780;
    if (isPortrait) {
      // Place star-planet simulation in top 46% above mobile bottom console
      this.centerX = w * 0.5;
      this.centerY = Math.max(150, h * 0.28);
      this.maxOrbitPx = Math.min(w * 0.42, h * 0.19);
    } else {
      // Place star-planet simulation in left 58% beside right console
      const consoleW = Math.min(430, Math.max(320, w * 0.37)) + 28;
      const availW = Math.max(260, w - consoleW);
      this.centerX = availW * 0.52;
      this.centerY = h * 0.53;
      this.maxOrbitPx = Math.min(availW * 0.42, (h - 90) * 0.41);
    }

    this.starSprite.setPosition(this.centerX, this.centerY);
    const starDisplaySize = Math.max(66, Math.min(120, this.maxOrbitPx * 0.44));
    this.starSprite.setScale(starDisplaySize / 256);

    const planetDisplaySize = Math.max(30, Math.min(54, this.maxOrbitPx * 0.21));
    this.planetSprite.setScale(planetDisplaySize / 256);

    this.starLabel.setPosition(this.centerX, this.centerY + starDisplaySize * 0.58 + 10);
  }

  private radiusToPx(stellarRadii: number): number {
    // Map [2.0 .. 12.0] R★ -> [0.34 .. 1.0] * maxOrbitPx
    const t = (stellarRadii - 2.0) / 10.0;
    return this.maxOrbitPx * (0.34 + t * 0.66);
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.elapsed += dt;
    this.physicsEngine.step(dt);

    const st = this.physicsEngine.state;
    const sys = this.physicsEngine.getCurrentSystem();
    const targets = this.physicsEngine.getEffectiveTargets();

    // 1. Twinkling starfield
    this.starfieldGfx.clear();
    const w = this.scale.width;
    const h = this.scale.height;
    for (const s of this.stars) {
      const a = s.alpha * (0.65 + 0.35 * Math.sin(this.elapsed * s.speed + s.phase));
      this.starfieldGfx.fillStyle(0xdceeff, a);
      this.starfieldGfx.fillCircle(s.x * w, s.y * h, s.r);
    }

    // 2. Host Star pulsing corona + Alfvén Zone + Orbit Tracks
    this.fieldGfx.clear();
    const starR = (this.starSprite.displayWidth || 88) * 0.5;
    const pulse = 1 + 0.04 * Math.sin(this.elapsed * 2.4);
    this.starSprite.setRotation(this.elapsed * 0.06);

    // Soft additive-style concentric corona halos
    this.fieldGfx.fillStyle(sys.starColorHex, 0.08);
    this.fieldGfx.fillCircle(this.centerX, this.centerY, starR * 1.9 * pulse);
    this.fieldGfx.fillStyle(sys.starColorHex, 0.15);
    this.fieldGfx.fillCircle(this.centerX, this.centerY, starR * 1.38 * pulse);

    // Alfvén Zone shaded interior & glowing dashed boundary
    const alfvenPx = this.radiusToPx(sys.alfvenRadius);
    this.fieldGfx.fillStyle(0x00f5d4, st.insideAlfven ? 0.075 : 0.03);
    this.fieldGfx.fillCircle(this.centerX, this.centerY, alfvenPx);

    const dashCount = 48;
    const alfvenColor = st.insideAlfven ? 0x00f5d4 : 0x52b6c8;
    this.fieldGfx.lineStyle(st.insideAlfven ? 2.5 : 1.8, alfvenColor, st.insideAlfven ? 0.88 : 0.52);
    for (let i = 0; i < dashCount; i++) {
      const a0 = (i / dashCount) * Math.PI * 2 + this.elapsed * 0.08;
      const a1 = a0 + (Math.PI * 2 / dashCount) * 0.56;
      this.fieldGfx.beginPath();
      this.fieldGfx.arc(this.centerX, this.centerY, alfvenPx, a0, a1, false);
      this.fieldGfx.strokePath();
    }
    this.alfvenLabel.setPosition(this.centerX, this.centerY - alfvenPx - 12);

    // Subtle target orbit resonance band (helps K-12 learners visually feel orbital alignment)
    const targetOrbitPx = this.radiusToPx(targets.orbit);
    this.fieldGfx.lineStyle(6, 0x9d4edd, 0.12);
    this.fieldGfx.strokeCircle(this.centerX, this.centerY, targetOrbitPx);

    // Current planet orbital path
    const orbitPx = this.radiusToPx(st.orbitRadius);
    this.fieldGfx.lineStyle(1.5, 0xa7b8dc, 0.35);
    this.fieldGfx.strokeCircle(this.centerX, this.centerY, orbitPx);

    // 3. Planet position
    const px = this.centerX + Math.cos(st.planetAngle) * orbitPx;
    const py = this.centerY + Math.sin(st.planetAngle) * orbitPx;
    this.planetSprite.setPosition(px, py);
    this.planetSprite.setRotation(st.planetAngle + Math.PI * 0.5);

    // 4. Magnetic Flux Tube (Star-Planet Electric Bridge)
    this.fluxGfx.clear();
    if (st.fluxIntensity > 0.04) {
      const intensity = st.fluxIntensity;
      const isAnomaly = st.anomaly.active;
      const primaryColor = isAnomaly ? 0xff4d6d : 0x00f5d4;
      const secondaryColor = isAnomaly ? 0xffb703 : 0x9d4edd;

      const dx = px - this.centerX;
      const dy = py - this.centerY;
      const dist = Math.max(1, Math.hypot(dx, dy));
      const ux = dx / dist;
      const uy = dy / dist;
      const nx = -uy;
      const ny = ux;

      // Footpoint on star's surface
      const sx = this.centerX + ux * (starR * 0.82);
      const sy = this.centerY + uy * (starR * 0.82);

      // Draw 3 braided glowing magnetic flux strands
      const strands = [
        { amp: 16, freq: 2.0, width: 6.5, alpha: 0.28 * intensity, color: secondaryColor },
        { amp: -13, freq: 2.5, width: 4.0, alpha: 0.65 * intensity, color: primaryColor },
        { amp: 5, freq: 4.0, width: 2.0, alpha: 0.95 * intensity, color: 0xffffff },
      ];

      const segments = 28;
      for (const strand of strands) {
        this.fluxGfx.lineStyle(strand.width, strand.color, strand.alpha);
        this.fluxGfx.beginPath();
        for (let i = 0; i <= segments; i++) {
          const t = i / segments;
          const arch = Math.sin(t * Math.PI);
          const wave = Math.sin(t * Math.PI * strand.freq - this.elapsed * (isAnomaly ? 12 : 5.5));
          const jitter = isAnomaly ? (Math.sin(t * 24 + this.elapsed * 30) * 6) : 0;
          const offset = arch * (strand.amp * (0.65 + 0.35 * wave) + jitter);
          const x = sx + (px - sx) * t + nx * offset;
          const y = sy + (py - sy) * t + ny * offset;
          if (i === 0) this.fluxGfx.moveTo(x, y);
          else this.fluxGfx.lineTo(x, y);
        }
        this.fluxGfx.strokePath();
      }

      // Animated electric energy packets racing from planet to star
      for (let p = 0; p < 5; p++) {
        const t = ((this.elapsed * 0.85 + p * 0.2) % 1);
        const arch = Math.sin(t * Math.PI);
        const offset = arch * 8 * Math.sin(t * Math.PI * 2 - this.elapsed * 5.5);
        const bx = px + (sx - px) * t + nx * offset;
        const by = py + (sy - py) * t + ny * offset;
        this.fluxGfx.fillStyle(primaryColor, 0.9 * intensity);
        this.fluxGfx.fillCircle(bx, by, 3.5 + st.radioBurstPulse * 3);
      }

      // Star-side Radio Aurora Hotspot!
      const spotRadius = 10 + intensity * 12 + st.radioBurstPulse * 14;
      this.fluxGfx.fillStyle(secondaryColor, 0.35 * intensity);
      this.fluxGfx.fillCircle(sx, sy, spotRadius * 1.45);
      this.fluxGfx.fillStyle(primaryColor, 0.78 * intensity);
      this.fluxGfx.fillCircle(sx, sy, spotRadius * 0.8);
      this.fluxGfx.fillStyle(0xffffff, 0.9 * intensity);
      this.fluxGfx.fillCircle(sx, sy, spotRadius * 0.35);
    }

    // 5. Planetary Magnetic Shield Dipole & Synchronized Polar Radio Auroras
    this.auroraGfx.clear();
    const planetR = (this.planetSprite.displayWidth || 38) * 0.5;
    const shieldStrength = Math.min(1, st.dynamoStrength / 4.5);

    if (shieldStrength > 0.1) {
      // Protective magnetosphere bow-shield arcs around planet
      const shieldR = planetR * (1.35 + shieldStrength * 0.75);
      this.auroraGfx.lineStyle(2, 0x00f5d4, 0.18 + shieldStrength * 0.38);
      this.auroraGfx.strokeCircle(px, py, shieldR);
      this.auroraGfx.lineStyle(1.4, 0x9d4edd, 0.14 + shieldStrength * 0.32);
      this.auroraGfx.strokeCircle(px, py, shieldR * 1.24);
    }

    if (st.fluxActive) {
      // Glowing polar aurora crown on the planet synced to radioBurstPulse
      const auroraR = planetR * (0.95 + st.radioBurstPulse * 0.55);
      const color = st.anomaly.active ? 0xffb703 : 0x00f5d4;
      this.auroraGfx.lineStyle(3.2, color, 0.55 + st.radioBurstPulse * 0.45);
      this.auroraGfx.strokeCircle(px, py, auroraR);

      // Expanding radio wave pulse ring on each burst
      if (st.radioBurstPulse > 0.2) {
        const ringR = planetR * (1.2 + (1 - st.radioBurstPulse) * 2.4);
        this.auroraGfx.lineStyle(2, 0x9d4edd, st.radioBurstPulse * 0.65);
        this.auroraGfx.strokeCircle(px, py, ringR);
      }
    }
  }
}
