import Phaser from 'phaser';
import { SPECTRAL_INFO } from '../education';
import type { SubstellarSim } from '../simulation';
import type { IsotopeKind, ShieldArc, SpectralClass } from '../types';

interface OrbVisual {
  id: number;
  kind: IsotopeKind;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
}

interface FloatingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
}

export class ObservatoryScene extends Phaser.Scene {
  private sim!: SubstellarSim;

  private bgImage!: Phaser.GameObjects.Image;
  private starGfx!: Phaser.GameObjects.Graphics;
  private scaleGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;

  private fulcrumSprite!: Phaser.GameObjects.Image;
  private bodyAura!: Phaser.GameObjects.Arc;
  private bodySprite!: Phaser.GameObjects.Image;
  private bodyMassText!: Phaser.GameObjects.Text;
  private counterweightText!: Phaser.GameObjects.Text;
  private flareLabel!: Phaser.GameObjects.Text;

  private orbVisuals = new Map<number, OrbVisual>();
  private particles: FloatingParticle[] = [];
  private stars: Array<{ x: number; y: number; r: number; phase: number; speed: number }> = [];

  private currentBeamAngle = -0.1;
  private currentBodyKey = 'body_gas_giant';
  private bodyPulsePhase = 0;
  private shieldFlashAlpha = 0;
  private currentShieldAngle = -Math.PI / 2;

  // Layout coordinates recomputed on resize
  private cx = 640;
  private cy = 360;
  private beamHalfLen = 175;
  private pivotY = 420;
  private baseBodyDisplayPx = 156;
  private leftPanX = 465;
  private leftPanY = 340;
  private rightPanX = 815;
  private rightPanY = 340;

  private vfxListener?: (payload: any) => void;
  private resizeListener?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'ObservatoryScene' });
  }

  init(data: { sim?: SubstellarSim }): void {
    if (data?.sim) {
      this.sim = data.sim;
    }
    this.orbVisuals.clear();
    this.particles = [];
    this.currentBeamAngle = -0.1;
    this.currentBodyKey = 'body_gas_giant';
    this.shieldFlashAlpha = 0;
  }

  preload(): void {
    this.load.image('nebula_bg', 'assets/backgrounds/nebula_bg.png');
    this.load.image('body_gas_giant', 'assets/sprites/body_gas_giant.png');
    this.load.image('body_l_dwarf', 'assets/sprites/body_l_dwarf.png');
    this.load.image('body_t_dwarf', 'assets/sprites/body_t_dwarf.png');
    this.load.image('body_y_dwarf', 'assets/sprites/body_y_dwarf.png');
    this.load.image('body_red_dwarf', 'assets/sprites/body_red_dwarf.png');
    this.load.image('fulcrum_base', 'assets/sprites/fulcrum_base.png');
    this.load.image('isotope_h', 'assets/sprites/isotope_h.png');
    this.load.image('isotope_d', 'assets/sprites/isotope_d.png');
  }

  create(): void {
    this.bgImage = this.add.image(0, 0, 'nebula_bg').setOrigin(0.5, 0.5).setDepth(0);
    this.starGfx = this.add.graphics().setDepth(1);
    this.scaleGfx = this.add.graphics().setDepth(3);

    this.fulcrumSprite = this.add.image(0, 0, 'fulcrum_base').setOrigin(0.5, 0.08).setDepth(4);

    // Subtle atmospheric glow ring behind celestial body
    this.bodyAura = this.add
      .circle(0, 0, 88, 0xe843c8, 0.22)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(5);

    const startMeta = SPECTRAL_INFO.planet;
    this.bodySprite = this.add
      .image(0, 0, startMeta.spriteKey)
      .setOrigin(0.5, startMeta.originY)
      .setDepth(6);

    this.bodyMassText = this.add
      .text(0, 0, '1.0 MJ', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#0b061a',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0)
      .setDepth(8);

    this.counterweightText = this.add
      .text(0, 0, 'EQUILIBRIUM', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#bae6fd',
        stroke: '#0b061a',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(8);

    this.flareLabel = this.add
      .text(0, 0, '', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#fda4af',
        stroke: '#160516',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(12)
      .setVisible(false);

    this.fxGfx = this.add.graphics().setDepth(11);

    // Generate subtle twinkling background starfield
    this.stars = [];
    for (let i = 0; i < 65; i++) {
      this.stars.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.8 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
        speed: 0.8 + Math.random() * 2.2,
      });
    }

    // Bind simulation VFX events
    this.vfxListener = (payload: any) => this.handleVfx(payload);
    this.sim.on('vfx', this.vfxListener);

    // Allow clicking/tapping around the planet to aim the Magnetic Shield directly
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer, currentlyOver: Phaser.GameObjects.GameObject[]) => {
      if (currentlyOver.length > 0) return; // Orb click takes priority
      if (this.sim.screen !== 'playing' || this.sim.activePopup || this.sim.massMJ < 16) return;
      const dx = pointer.x - this.leftPanX;
      const dy = pointer.y - this.leftPanY;
      const dist = Math.hypot(dx, dy);
      if (dist > this.baseBodyDisplayPx * 0.35 && dist < this.baseBodyDisplayPx * 1.9) {
        const angle = Math.atan2(dy, dx);
        let arc: ShieldArc = 'top';
        if (angle < -Math.PI * 0.72 || angle > Math.PI * 0.65) {
          arc = 'left';
        } else if (angle > -Math.PI * 0.28 && angle <= Math.PI * 0.65) {
          arc = 'right';
        } else {
          arc = 'top';
        }
        this.sim.setShieldArc(arc);
      }
    });

    // Responsive layout
    this.updateLayout(this.scale.width, this.scale.height);
    this.resizeListener = (gameSize: Phaser.Structs.Size) => {
      this.updateLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeListener);

    this.events.once('shutdown', () => {
      if (this.vfxListener) {
        this.sim.off('vfx', this.vfxListener);
      }
      if (this.resizeListener) {
        this.scale.off('resize', this.resizeListener);
      }
      this.orbVisuals.forEach((v) => v.container.destroy());
      this.orbVisuals.clear();
    });
  }

  private updateLayout(width: number, height: number): void {
    this.cx = width * 0.5;
    this.cy = height * 0.5;

    // Cover background cleanly
    const bgScale = Math.max(width / 2048, height / 1024);
    this.bgImage.setPosition(this.cx, this.cy).setScale(bgScale);

    const isPortrait = height > width * 1.05;
    const isShortLandscape = height < 450;

    if (isPortrait) {
      this.pivotY = height * 0.54;
      this.beamHalfLen = Math.min(width * 0.31, 130);
      this.baseBodyDisplayPx = Math.min(width * 0.34, 140);
    } else if (isShortLandscape) {
      this.pivotY = height * 0.57;
      this.beamHalfLen = Math.min(width * 0.22, 165);
      this.baseBodyDisplayPx = Math.min(height * 0.32, 118);
    } else {
      this.pivotY = height * 0.56;
      this.beamHalfLen = Math.min(width * 0.21, 210);
      this.baseBodyDisplayPx = Math.min(height * 0.27, 178);
    }

    const fulcrumScale = Math.max(0.36, Math.min(0.68, (this.baseBodyDisplayPx * 0.88) / 256));
    this.fulcrumSprite.setPosition(this.cx, this.pivotY).setScale(fulcrumScale);
  }

  private handleVfx(payload: any): void {
    if (payload.type === 'massAdded') {
      this.spawnBurst(this.leftPanX, this.leftPanY, 14, 0xe843c8, 120);
      this.tweens.add({
        targets: this.bodySprite,
        scaleX: this.bodySprite.scaleX * 1.12,
        scaleY: this.bodySprite.scaleY * 1.12,
        duration: 110,
        yoyo: true,
        ease: 'Quad.easeOut',
      });
    } else if (payload.type === 'fusionIgnite') {
      const color = payload.stellar ? 0xfef08a : 0xff6be6;
      this.spawnBurst(this.leftPanX, this.leftPanY, 36, color, 220);
      this.cameras.main.flash(320, payload.stellar ? 255 : 235, payload.stellar ? 225 : 80, payload.stellar ? 140 : 210);
    } else if (payload.type === 'isotopeSorted') {
      const color = payload.good ? (payload.kind === 'D' ? 0xf472b6 : 0x38bdf8) : 0xfb7185;
      const tx = payload.fed ? this.leftPanX : this.cx + this.beamHalfLen * 1.25;
      const ty = payload.fed ? this.leftPanY : this.pivotY - 120;
      this.spawnBurst(tx, ty, 16, color, 140);
    } else if (payload.type === 'flareDeflect') {
      this.shieldFlashAlpha = 1;
      this.spawnBurst(this.leftPanX, this.leftPanY - 20, 26, 0x38bdf8, 190);
    } else if (payload.type === 'flareHit') {
      this.cameras.main.shake(260, 0.012);
      this.spawnBurst(this.leftPanX, this.leftPanY, 28, 0xfb7185, 200);
    } else if (payload.type === 'classChanged') {
      const meta = SPECTRAL_INFO[payload.spectralClass as SpectralClass];
      this.spawnBurst(this.leftPanX, this.leftPanY, 20, meta.glowColor, 150);
    }
  }

  private spawnBurst(x: number, y: number, count: number, color: number, speed: number): void {
    for (let i = 0; i < count; i++) {
      if (this.particles.length > 160) break;
      const angle = Math.random() * Math.PI * 2;
      const mag = speed * (0.35 + Math.random() * 0.75);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * mag,
        vy: Math.sin(angle) * mag,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.45,
        size: 2.2 + Math.random() * 3.8,
        color,
      });
    }
  }

  update(time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.sim.step(dt);

    this.bodyPulsePhase += dt * 2.4;
    if (this.shieldFlashAlpha > 0) {
      this.shieldFlashAlpha = Math.max(0, this.shieldFlashAlpha - dt * 2.2);
    }

    // 1. Twinkling stars
    this.starGfx.clear();
    const w = this.scale.width;
    const h = this.scale.height;
    for (const s of this.stars) {
      const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * 0.001 * s.speed + s.phase));
      this.starGfx.fillStyle(0xe9d5ff, a);
      this.starGfx.fillCircle(s.x * w, s.y * h, s.r);
    }

    // 2. Balance Scale Beam Physics & Rendering
    const targetAngle = Phaser.Math.Clamp(this.sim.equilibriumBalance * 0.26, -0.28, 0.28);
    this.currentBeamAngle = Phaser.Math.Linear(this.currentBeamAngle, targetAngle, Math.min(1, dt * 6));

    const cosA = Math.cos(this.currentBeamAngle);
    const sinA = Math.sin(this.currentBeamAngle);
    const leftEndX = this.cx - cosA * this.beamHalfLen;
    const leftEndY = this.pivotY - sinA * this.beamHalfLen;
    const rightEndX = this.cx + cosA * this.beamHalfLen;
    const rightEndY = this.pivotY + sinA * this.beamHalfLen;

    const panRise = Math.max(54, this.baseBodyDisplayPx * 0.48);
    this.leftPanX = leftEndX;
    this.leftPanY = leftEndY - panRise;
    this.rightPanX = rightEndX;
    this.rightPanY = rightEndY - panRise * 0.72;

    this.drawBalanceScale(leftEndX, leftEndY, rightEndX, rightEndY);

    // 3. Celestial Body Sprite + Aura
    const meta = SPECTRAL_INFO[this.sim.spectralClass];
    if (this.currentBodyKey !== meta.spriteKey) {
      this.currentBodyKey = meta.spriteKey;
      this.bodySprite.setTexture(meta.spriteKey);
      this.bodySprite.setOrigin(0.5, meta.originY);
    }

    const massGrow = 0.76 + (Math.log10(Math.max(1, this.sim.massMJ)) / 2) * 0.46;
    const desiredDiameter = this.baseBodyDisplayPx * massGrow;
    // Normalize scale using opaque body pixel height from asset metadata
    const bodyScale = desiredDiameter / meta.bodyPixelHeight;
    const pulse = 1 + Math.sin(this.bodyPulsePhase) * (this.sim.massMJ >= 13 ? 0.018 : 0.008);

    this.bodySprite.setPosition(this.leftPanX, this.leftPanY).setScale(bodyScale * pulse);
    this.bodyAura
      .setPosition(this.leftPanX, this.leftPanY)
      .setFillStyle(meta.glowColor, this.sim.massMJ >= 13 ? 0.24 + 0.08 * Math.sin(this.bodyPulsePhase) : 0.12)
      .setRadius(desiredDiameter * 0.62);

    this.bodyMassText
      .setPosition(this.leftPanX, leftEndY + 12)
      .setText(`${this.sim.massMJ.toFixed(1)} MJ • ${meta.shortLabel}`);

    // 4. Right Pan Equilibrium Counterweight
    const eqState =
      Math.abs(this.sim.equilibriumBalance) <= 0.35
        ? 'BALANCED'
        : this.sim.equilibriumBalance > 0.35
          ? 'OVERHEAT!'
          : 'COOL CORE';
    this.counterweightText
      .setPosition(this.rightPanX, rightEndY + 12)
      .setText(`${Math.round(this.sim.temperatureK)} K • ${eqState}`)
      .setColor(
        eqState === 'BALANCED' ? '#6ee7b7' : eqState === 'OVERHEAT!' ? '#fda4af' : '#7dd3fc',
      );

    // 5. Sync Isotope Orbs
    this.syncIsotopes(dt);

    // 6. Magnetic Shield, Flares, and Particles
    this.fxGfx.clear();
    this.drawShieldAndFlare(desiredDiameter * 0.66, dt);
    this.updateParticles(dt);
  }

  private drawBalanceScale(lx: number, ly: number, rx: number, ry: number): void {
    const g = this.scaleGfx;
    g.clear();

    const balanced = Math.abs(this.sim.equilibriumBalance) <= 0.35 && this.sim.massMJ >= 13;
    const beamColor = balanced ? 0xe843c8 : this.sim.equilibriumBalance > 0.55 ? 0xfb7185 : 0x6366f1;

    // Glowing outer aura on balance beam
    g.lineStyle(12, beamColor, 0.22);
    g.beginPath();
    g.moveTo(lx, ly);
    g.lineTo(rx, ry);
    g.strokePath();

    // Main metallic beam
    g.lineStyle(6, 0x2a1f52, 1);
    g.beginPath();
    g.moveTo(lx, ly);
    g.lineTo(rx, ry);
    g.strokePath();

    // Inner bright neon trim
    g.lineStyle(2, balanced ? 0xf5d0fe : 0x7dd3fc, 0.9);
    g.beginPath();
    g.moveTo(lx, ly);
    g.lineTo(rx, ry);
    g.strokePath();

    // Left pan holographic cradle
    g.lineStyle(3, 0xe843c8, 0.75);
    g.strokeEllipse(lx, ly - 4, this.baseBodyDisplayPx * 0.75, 16);
    g.fillStyle(0xe843c8, 0.16);
    g.fillEllipse(lx, ly - 4, this.baseBodyDisplayPx * 0.75, 16);

    // Right pan thermal counterweight reactor crystal
    g.lineStyle(3, 0x38bdf8, 0.75);
    g.strokeEllipse(rx, ry - 4, this.baseBodyDisplayPx * 0.58, 14);
    g.fillStyle(0x38bdf8, 0.16);
    g.fillEllipse(rx, ry - 4, this.baseBodyDisplayPx * 0.58, 14);

    // Thermal pressure crystal column on right pan
    const barH = Math.max(24, Math.min(96, (this.sim.temperatureK / 3200) * 96));
    const colColor =
      this.sim.temperatureK >= 2500
        ? 0xfef08a
        : this.sim.temperatureK >= 1300
          ? 0xf97316
          : this.sim.temperatureK >= 600
            ? 0xe843c8
            : 0x38bdf8;
    g.fillStyle(colColor, 0.28);
    g.fillRoundedRect(rx - 24, ry - 12 - barH, 48, barH, 8);
    g.lineStyle(2, colColor, 0.95);
    g.strokeRoundedRect(rx - 24, ry - 12 - barH, 48, barH, 8);

    // Fusion window target ticks on right column
    const winBotY = ry - 12 - (600 / 3200) * 96;
    const winTopY = ry - 12 - (1950 / 3200) * 96;
    g.lineStyle(2, 0xf0abfc, 0.65);
    g.beginPath();
    g.moveTo(rx - 30, winBotY);
    g.lineTo(rx - 25, winBotY);
    g.moveTo(rx - 30, winTopY);
    g.lineTo(rx - 25, winTopY);
    g.strokePath();

    // Central pivot ring
    g.fillStyle(0x0f0a24, 1);
    g.fillCircle(this.cx, this.pivotY, 11);
    g.lineStyle(2.5, 0x38bdf8, 1);
    g.strokeCircle(this.cx, this.pivotY, 11);
  }

  private syncIsotopes(dt: number): void {
    const activeIds = new Set(this.sim.isotopes.map((o) => o.id));

    // Remove departed orbs
    for (const [id, vis] of this.orbVisuals.entries()) {
      if (!activeIds.has(id)) {
        vis.container.destroy();
        this.orbVisuals.delete(id);
      }
    }

    // Spawn lane from right/top-right arcing smoothly into the celestial body on the left pan
    const startX = Math.min(this.scale.width - 42, this.cx + this.beamHalfLen * 1.15);
    const startY = Math.max(125, this.pivotY - this.baseBodyDisplayPx * 1.15);

    for (const orb of this.sim.isotopes) {
      let vis = this.orbVisuals.get(orb.id);
      if (!vis) {
        const container = this.add.container(startX, startY).setDepth(9);
        const sprite = this.add
          .image(0, 0, orb.kind === 'D' ? 'isotope_d' : 'isotope_h')
          .setScale(0.22);
        const label = this.add
          .text(0, 0, orb.kind, {
            fontFamily: '"Chakra Petch", sans-serif',
            fontSize: '18px',
            fontStyle: 'bold',
            color: '#ffffff',
            stroke: '#090418',
            strokeThickness: 4,
          })
          .setOrigin(0.5, 0.5);
        container.add([sprite, label]);
        container.setSize(56, 56);
        container.setInteractive({ useHandCursor: true });
        container.on('pointerdown', () => {
          this.sim.interactOrb(orb.id);
        });
        vis = { id: orb.id, kind: orb.kind, container, sprite, label };
        this.orbVisuals.set(orb.id, vis);
      }

      const t = orb.progress;
      const arcLift = Math.sin(t * Math.PI) * 58 + orb.lane * 36 * (1 - t);
      const x = Phaser.Math.Linear(startX, this.leftPanX, t);
      const y = Phaser.Math.Linear(startY, this.leftPanY, t) - arcLift;
      vis.container.setPosition(x, y);
      vis.sprite.rotation += dt * (orb.kind === 'D' ? 1.8 : -1.4);
    }
  }

  private drawShieldAndFlare(shieldRadius: number, dt: number): void {
    const g = this.fxGfx;

    // Draw Magnetic Shield once flares unlock (16+ MJ)
    if (this.sim.massMJ >= 16) {
      const targetRad =
        this.sim.shieldArc === 'left'
          ? Math.PI
          : this.sim.shieldArc === 'right'
            ? 0
            : -Math.PI / 2;

      // Shortest angular interpolation
      let diff = targetRad - this.currentShieldAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.currentShieldAngle += diff * Math.min(1, dt * 12);

      const span = Math.PI * 0.36;
      const a0 = this.currentShieldAngle - span;
      const a1 = this.currentShieldAngle + span;

      // Outer shield glow
      g.lineStyle(12, 0x38bdf8, 0.22 + this.shieldFlashAlpha * 0.45);
      g.beginPath();
      g.arc(this.leftPanX, this.leftPanY, shieldRadius, a0, a1, false);
      g.strokePath();

      // Crisp shield core arc
      g.lineStyle(4, 0xbae6fd, 0.95);
      g.beginPath();
      g.arc(this.leftPanX, this.leftPanY, shieldRadius, a0, a1, false);
      g.strokePath();
    }

    // Draw Incoming Radiation Flare
    const flare = this.sim.activeFlare;
    if (!flare) {
      this.flareLabel.setVisible(false);
      return;
    }

    const dirRad =
      flare.arc === 'left' ? Math.PI : flare.arc === 'right' ? 0 : -Math.PI / 2;
    const progress = 1 - flare.timeRemaining / flare.totalDuration;
    const outerDist = shieldRadius + 150;
    const currDist = Phaser.Math.Linear(outerDist, shieldRadius + 6, progress);

    const fx = this.leftPanX + Math.cos(dirRad) * currDist;
    const fy = this.leftPanY + Math.sin(dirRad) * currDist;
    const tailX = this.leftPanX + Math.cos(dirRad) * (currDist + 65);
    const tailY = this.leftPanY + Math.sin(dirRad) * (currDist + 65);

    // Warning beam
    g.lineStyle(16, 0xfb7185, 0.28);
    g.beginPath();
    g.moveTo(tailX, tailY);
    g.lineTo(fx, fy);
    g.strokePath();

    g.lineStyle(5, 0xfef08a, 0.92);
    g.beginPath();
    g.moveTo(tailX, tailY);
    g.lineTo(fx, fy);
    g.strokePath();

    // Flare head orb
    g.fillStyle(0xfb7185, 0.95);
    g.fillCircle(fx, fy, 11 + Math.sin(progress * 24) * 2);
    g.fillStyle(0xffffff, 0.9);
    g.fillCircle(fx, fy, 5);

    const labelX = Phaser.Math.Clamp(
      this.leftPanX + Math.cos(dirRad) * (shieldRadius + 78),
      72,
      this.scale.width - 72,
    );
    const labelY = Phaser.Math.Clamp(
      this.leftPanY + Math.sin(dirRad) * (shieldRadius + 78),
      115,
      this.scale.height - 115,
    );
    this.flareLabel
      .setVisible(true)
      .setPosition(labelX, labelY)
      .setText(`FLARE ${flare.arc.toUpperCase()} • ${flare.timeRemaining.toFixed(1)}s`);
  }

  private updateParticles(dt: number): void {
    const g = this.fxGfx;
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.95;
      p.vy *= 0.95;
      const alpha = 1 - p.life / p.maxLife;
      g.fillStyle(p.color, alpha);
      g.fillCircle(p.x, p.y, p.size * alpha);
    }
  }
}
