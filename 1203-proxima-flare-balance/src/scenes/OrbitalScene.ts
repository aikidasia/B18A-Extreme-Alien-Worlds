import Phaser from 'phaser';
import { ProximaSimulation } from '../systems/simulation';
import { FlareForecast, SimSnapshot } from '../types';

interface FlareWaveVisual {
  progress: number; // 0..1 from star to planet
  type: FlareForecast['type'];
  deflected: boolean;
  alpha: number;
  particles: Array<{ offsetAngle: number; speedMult: number; size: number }>;
}

interface FloraParticle {
  t: number; // -1..1 along terminator
  phase: number;
  size: number;
}

export class OrbitalScene extends Phaser.Scene {
  private sim!: ProximaSimulation;
  private bg!: Phaser.GameObjects.Image;
  private star!: Phaser.GameObjects.Image;
  private planet!: Phaser.GameObjects.Image;
  private probe!: Phaser.GameObjects.Image;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private waveGfx!: Phaser.GameObjects.Graphics;
  private starGlowGfx!: Phaser.GameObjects.Graphics;

  private starPos = new Phaser.Math.Vector2(240, 360);
  private planetPos = new Phaser.Math.Vector2(920, 360);
  private starRadius = 110;
  private planetRadius = 92;
  private orbitAngle = 0.6;
  private pingRadius = 0;
  private pingAlpha = 0;
  private shieldFlash = 0;
  private hitFlash = 0;
  private elapsed = 0;
  private activeWaves: FlareWaveVisual[] = [];
  private floraParticles: FloraParticle[] = [];
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private onFlareWarningBound?: () => void;
  private onFlareLaunchBound?: (flare: FlareForecast) => void;
  private onFlareOutcomeBound?: (info: { flare: FlareForecast; deflected: boolean }) => void;

  constructor() {
    super({ key: 'OrbitalScene' });
  }

  public setSimulation(sim: ProximaSimulation): void {
    this.sim = sim;
  }

  public preload(): void {
    this.load.image('deep_space', 'assets/backgrounds/deep_space.png');
    this.load.image('proxima_star', 'assets/sprites/proxima_star.png');
    this.load.image('proxima_b', 'assets/sprites/proxima_b.png');
    this.load.image('spectrometer_probe', 'assets/sprites/spectrometer_probe.png');
  }

  public create(): void {
    this.activeWaves = [];
    this.shieldFlash = 0;
    this.hitFlash = 0;
    this.pingAlpha = 0;

    this.bg = this.add.image(0, 0, 'deep_space').setOrigin(0.5);
    this.starGlowGfx = this.add.graphics();
    this.star = this.add.image(0, 0, 'proxima_star').setOrigin(0.5);
    this.planet = this.add.image(0, 0, 'proxima_b').setOrigin(0.5);
    this.fxGfx = this.add.graphics();
    this.waveGfx = this.add.graphics();
    this.probe = this.add.image(0, 0, 'spectrometer_probe').setOrigin(0.5);

    this.floraParticles = Array.from({ length: 22 }, (_, i) => ({
      t: -0.82 + (i / 21) * 1.64,
      phase: i * 0.77,
      size: 2 + (i % 3),
    }));

    this.layoutScene(this.scale.width, this.scale.height);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    if (this.sim) {
      this.onFlareWarningBound = () => {
        this.pingRadius = 12;
        this.pingAlpha = 1;
      };
      this.onFlareLaunchBound = (flare: FlareForecast) => {
        const particles = Array.from({ length: 18 }, (_, i) => ({
          offsetAngle: -0.34 + (i / 17) * 0.68,
          speedMult: 0.9 + (i % 4) * 0.06,
          size: 3 + (i % 4) * 1.4,
        }));
        this.activeWaves.push({
          progress: 0,
          type: flare.type,
          deflected: false,
          alpha: 1,
          particles,
        });
      };
      this.onFlareOutcomeBound = ({ deflected }) => {
        if (deflected) {
          this.shieldFlash = 1;
        } else {
          this.hitFlash = 1;
          this.cameras.main.shake(220, 0.004);
        }
      };

      this.sim.on('flareWarning', this.onFlareWarningBound);
      this.sim.on('flareLaunch', this.onFlareLaunchBound);
      this.sim.on('flareOutcome', this.onFlareOutcomeBound);
    }

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      if (this.sim) {
        if (this.onFlareWarningBound) this.sim.off('flareWarning', this.onFlareWarningBound);
        if (this.onFlareLaunchBound) this.sim.off('flareLaunch', this.onFlareLaunchBound);
        if (this.onFlareOutcomeBound) this.sim.off('flareOutcome', this.onFlareOutcomeBound);
      }
    });
  }

  private layoutScene(width: number, height: number): void {
    const w = Math.max(320, width);
    const h = Math.max(320, height);
    const isPortrait = h > w * 1.05;

    // Cover-scale deep space backdrop
    const bgScale = Math.max(w / 2048, h / 1024) * 1.04;
    this.bg.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    if (isPortrait) {
      // Portrait phone: Star on upper-left, Proxima b lower-center between top HUD and bottom dock
      const arenaTop = h * 0.23;
      const arenaBottom = h * 0.55;
      const midY = (arenaTop + arenaBottom) * 0.5;
      this.starPos.set(w * 0.22, midY - 12);
      this.planetPos.set(w * 0.72, midY + 14);
      const unit = Math.min(w, h) * 0.24;
      this.starRadius = Math.max(48, unit * 0.96);
      this.planetRadius = Math.max(42, unit * 0.8);
    } else {
      // Landscape desktop / phone: Star on left, Proxima b on right in clear middle band
      const midY = h * 0.48;
      this.starPos.set(w * 0.2, midY);
      this.planetPos.set(w * 0.74, midY);
      const unit = Math.min(w * 0.145, h * 0.23);
      this.starRadius = Math.max(54, unit * 1.15);
      this.planetRadius = Math.max(46, unit * 0.92);
    }

    this.star.setPosition(this.starPos.x, this.starPos.y);
    this.star.setScale((this.starRadius * 2) / 435);

    this.planet.setPosition(this.planetPos.x, this.planetPos.y);
    this.planet.setScale((this.planetRadius * 2) / 479);

    const probeScale = Math.max(0.16, (this.planetRadius * 0.42) / 256);
    this.probe.setScale(probeScale);
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);
    this.elapsed += dt;

    if (this.sim) {
      this.sim.step(dt);
    }

    const snap: SimSnapshot | null = this.sim ? this.sim.getSnapshot() : null;
    const isPlaying = snap?.screen === 'playing' && !snap.paused;

    // Gentle star rotation & pulsing glow
    this.star.rotation += dt * 0.045;
    const pulse = 1 + Math.sin(this.elapsed * 2.4) * 0.025 + (snap?.activeFlare ? 0.05 : 0);
    this.star.setScale(((this.starRadius * 2) / 435) * pulse);

    // Spectrometer probe orbits Proxima b
    this.orbitAngle += dt * (isPlaying ? 0.72 : 0.32);
    const orbitRx = this.planetRadius * 1.48;
    const orbitRy = this.planetRadius * 1.16;
    const px = this.planetPos.x + Math.cos(this.orbitAngle) * orbitRx;
    const py = this.planetPos.y + Math.sin(this.orbitAngle) * orbitRy;
    this.probe.setPosition(px, py);
    // Point magnetometer boom toward Red Dwarf star
    const angleToStar = Phaser.Math.Angle.Between(px, py, this.starPos.x, this.starPos.y);
    this.probe.setRotation(angleToStar + Math.PI / 2);

    // Decay flashes & spectrometer ping
    this.shieldFlash = Math.max(0, this.shieldFlash - dt * 1.9);
    this.hitFlash = Math.max(0, this.hitFlash - dt * 2.2);
    if (this.pingAlpha > 0) {
      this.pingRadius += dt * 190;
      this.pingAlpha = Math.max(0, this.pingAlpha - dt * 0.9);
    }

    // Subtle planet desiccation tint when oceans run low
    if (snap && snap.oceanRetention < 45) {
      const t = Phaser.Math.Clamp((45 - snap.oceanRetention) / 25, 0, 1);
      const r = 255;
      const g = Math.round(255 - t * 65);
      const b = Math.round(255 - t * 105);
      this.planet.setTint(Phaser.Display.Color.GetColor(r, g, b));
    } else {
      this.planet.clearTint();
    }

    this.renderStarGlow(snap);
    this.renderPlanetaryDefenses(snap);
    this.updateAndRenderFlares(dt, snap);
  }

  private renderStarGlow(snap: SimSnapshot | null): void {
    const g = this.starGlowGfx;
    g.clear();
    const flareBoost = snap?.activeFlare ? 0.16 : 0;
    const breath = 0.04 * Math.sin(this.elapsed * 3.1);

    g.fillStyle(0xff2a3c, 0.14 + flareBoost + breath);
    g.fillCircle(this.starPos.x, this.starPos.y, this.starRadius * 1.55);

    g.fillStyle(0xff6b35, 0.18 + flareBoost * 0.8);
    g.fillCircle(this.starPos.x, this.starPos.y, this.starRadius * 1.25);
  }

  private renderPlanetaryDefenses(snap: SimSnapshot | null): void {
    const g = this.fxGfx;
    g.clear();

    const mag = snap ? snap.allocation.mag : 34;
    const ozone = snap ? snap.allocation.ozone : 33;
    const flora = snap ? snap.allocation.flora : 33;
    const ocean = snap ? snap.oceanRetention : 85;
    const dirToStar = Phaser.Math.Angle.Between(
      this.planetPos.x,
      this.planetPos.y,
      this.starPos.x,
      this.starPos.y,
    );

    // 1. Ozone & CO2 Atmospheric Halo
    const ozoneAlpha = 0.1 + (ozone / 100) * 0.45;
    const ozoneThickness = 3 + (ozone / 100) * 10;
    g.lineStyle(ozoneThickness, 0xb682ff, ozoneAlpha);
    g.strokeCircle(this.planetPos.x, this.planetPos.y, this.planetRadius * 1.07);
    g.lineStyle(2, 0x67e8f9, ozoneAlpha * 0.7);
    g.strokeCircle(this.planetPos.x, this.planetPos.y, this.planetRadius * 1.12);

    // 2. Shimmering Cyan Magnetosphere Bow-Shock Arcs facing the Red Dwarf
    const magNorm = mag / 100;
    const arcCount = 3;
    for (let i = 0; i < arcCount; i++) {
      const r = this.planetRadius * (1.26 + i * 0.16 + magNorm * 0.15);
      const alpha = Math.min(
        0.95,
        (0.16 + magNorm * 0.52 + this.shieldFlash * 0.45) * (1 - i * 0.22),
      );
      const width = 2 + magNorm * 3.5 + this.shieldFlash * 2.5;
      const span = 0.95 + magNorm * 0.48;
      g.lineStyle(width, this.shieldFlash > 0.1 ? 0x7fffe0 : 0x38e8ff, alpha);
      g.beginPath();
      g.arc(
        this.planetPos.x,
        this.planetPos.y,
        r,
        dirToStar - span,
        dirToStar + span,
        false,
      );
      g.strokePath();
    }

    // 3. Twilight-Ring Flora Shimmer along the vertical terminator meridian
    const floraAlpha = Math.min(0.95, (flora / 100) * (ocean / 100) * 1.15);
    if (floraAlpha > 0.08) {
      const perpAngle = dirToStar + Math.PI / 2;
      for (const fp of this.floraParticles) {
        const dist = fp.t * this.planetRadius * 0.86;
        const wobble = Math.sin(this.elapsed * 2.5 + fp.phase) * 4;
        const fx = this.planetPos.x + Math.cos(perpAngle) * dist + Math.cos(dirToStar) * wobble;
        const fy = this.planetPos.y + Math.sin(perpAngle) * dist + Math.sin(dirToStar) * wobble;
        const pulseA = floraAlpha * (0.55 + 0.45 * Math.sin(this.elapsed * 3.2 + fp.phase));
        g.fillStyle(0x34e89e, pulseA);
        g.fillCircle(fx, fy, fp.size);
      }
    }

    // 4. Spectrometer Ping Ring radiating from the Probe
    if (this.pingAlpha > 0.02) {
      g.lineStyle(2.5, 0x38e8ff, this.pingAlpha * 0.75);
      g.strokeCircle(this.probe.x, this.probe.y, this.pingRadius);
    }

    // 5. Radiation Impact Red Flash Overlay
    if (this.hitFlash > 0.02) {
      g.fillStyle(0xff3b52, this.hitFlash * 0.28);
      g.fillCircle(this.planetPos.x, this.planetPos.y, this.planetRadius * 1.18);
    }
  }

  private updateAndRenderFlares(dt: number, snap: SimSnapshot | null): void {
    const g = this.waveGfx;
    g.clear();

    const angle = Phaser.Math.Angle.Between(
      this.starPos.x,
      this.starPos.y,
      this.planetPos.x,
      this.planetPos.y,
    );
    const totalDist = Phaser.Math.Distance.Between(
      this.starPos.x,
      this.starPos.y,
      this.planetPos.x,
      this.planetPos.y,
    );
    const travelDist = Math.max(80, totalDist - this.starRadius * 0.7 - this.planetRadius * 1.1);

    // Subtle continuous Red Dwarf stellar wind streaks
    const windColor = snap?.activeFlare ? 0xff5a5f : 0xff7b54;
    for (let i = 0; i < 8; i++) {
      const p = ((this.elapsed * 0.35 + i * 0.125) % 1);
      const spread = (i - 3.5) * 0.09;
      const d = this.starRadius * 0.9 + p * travelDist;
      const sx = this.starPos.x + Math.cos(angle + spread) * d;
      const sy = this.starPos.y + Math.sin(angle + spread) * d;
      const ex = sx + Math.cos(angle + spread) * 18;
      const ey = sy + Math.sin(angle + spread) * 18;
      g.lineStyle(1.4, windColor, (1 - p) * 0.24);
      g.lineBetween(sx, sy, ex, ey);
    }

    // Active Superflare Shockwaves
    for (let i = this.activeWaves.length - 1; i >= 0; i--) {
      const wave = this.activeWaves[i];
      const speed = wave.type === 'xray' ? 0.56 : 0.36;
      wave.progress += dt * speed;

      if (wave.progress >= 1.15) {
        wave.alpha -= dt * 2.2;
      }
      if (wave.alpha <= 0) {
        this.activeWaves.splice(i, 1);
        continue;
      }

      const clampedP = Math.min(1.08, wave.progress);
      const dist = this.starRadius * 0.8 + clampedP * travelDist;
      const color =
        wave.type === 'cme' ? 0xff5533 : wave.type === 'xray' ? 0xe879f9 : 0xffb84d;

      // Leading curved shockwave arc
      g.lineStyle(wave.type === 'dual' ? 6 : 4, color, wave.alpha * 0.88);
      g.beginPath();
      g.arc(
        this.starPos.x,
        this.starPos.y,
        dist,
        angle - 0.36,
        angle + 0.36,
        false,
      );
      g.strokePath();

      // Secondary luminous trail arc
      g.lineStyle(2, 0xffffff, wave.alpha * 0.5);
      g.beginPath();
      g.arc(
        this.starPos.x,
        this.starPos.y,
        Math.max(20, dist - 10),
        angle - 0.28,
        angle + 0.28,
        false,
      );
      g.strokePath();

      // High-energy flare particles
      for (const pt of wave.particles) {
        const pd = this.starRadius * 0.8 + Math.min(1.12, wave.progress * pt.speedMult) * travelDist;
        const px = this.starPos.x + Math.cos(angle + pt.offsetAngle) * pd;
        const py = this.starPos.y + Math.sin(angle + pt.offsetAngle) * pd;
        g.fillStyle(color, wave.alpha * 0.85);
        g.fillCircle(px, py, pt.size);
      }
    }
  }
}
