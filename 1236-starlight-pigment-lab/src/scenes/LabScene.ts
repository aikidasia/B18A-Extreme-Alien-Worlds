import Phaser from 'phaser';
import { MissionConfig, PigmentCurve, PlantArchetype } from '../types';

interface PhotonParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  band: 'uv' | 'blue' | 'green' | 'red' | 'ir';
  color: number;
  radius: number;
  state: 'falling' | 'reflected' | 'absorbed' | 'deflected';
  life: number;
  maxLife: number;
}

interface DustMote {
  x: number;
  y: number;
  vy: number;
  vx: number;
  r: number;
  alpha: number;
}

const BAND_COLORS: Record<PhotonParticle['band'], number> = {
  uv: 0xc084fc,
  blue: 0x38bdf8,
  green: 0x4ade80,
  red: 0xfb7185,
  ir: 0xe84393,
};

// Base body heights from generated sprite metadata so all 4 plants match 1:1 in height
const PLANT_BODY_HEIGHTS: Record<PlantArchetype, number> = {
  emerald: 367,
  teal: 375,
  crimson: 384,
  black: 379,
};

export class LabScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private skyOverlay!: Phaser.GameObjects.Rectangle;
  private lampBeam!: Phaser.GameObjects.Graphics;
  private podSprite!: Phaser.GameObjects.Image;
  private plantSprites!: Record<PlantArchetype, Phaser.GameObjects.Image>;
  private fxGraphics!: Phaser.GameObjects.Graphics;
  private shieldGraphics!: Phaser.GameObjects.Graphics;
  private glassOverlay!: Phaser.GameObjects.Graphics;

  private photons: PhotonParticle[] = [];
  private dust: DustMote[] = [];
  private spawnAccum = 0;
  private elapsed = 0;

  // Dynamic visual state driven by LabController
  private activeArchetype: PlantArchetype = 'emerald';
  private lampColor = 0xfff0a8;
  private skyColor = 0x3b6ea5;
  private isTesting = false;
  private biomassPct = 20;
  private healthPct = 100;
  private flarePhase: 'none' | 'warning' | 'active' = 'none';
  private shieldStrength = 0.4; // 0..1
  private shieldBoostActive = false;
  private scorchFlash = 0;
  private currentMission: MissionConfig | null = null;
  private currentCurve: PigmentCurve = { uvShield: 40, blue: 80, green: 20, red: 80, ir: 15 };

  // Computed terrarium layout anchor
  private podX = 320;
  private podY = 380;
  private podScale = 0.85;
  private lampY = 90;
  private plantBaseY = 440;
  private plantTargetHeight = 170;

  private onReadyCb?: () => void;
  private onStepCb?: (dt: number) => void;
  private onPhotonAbsorbedCb?: () => void;

  constructor() {
    super({ key: 'LabScene' });
  }

  public bindCallbacks(cbs: {
    onReady?: () => void;
    onStep?: (dt: number) => void;
    onPhotonAbsorbed?: () => void;
  }): void {
    this.onReadyCb = cbs.onReady;
    this.onStepCb = cbs.onStep;
    this.onPhotonAbsorbedCb = cbs.onPhotonAbsorbed;
  }

  preload(): void {
    this.load.image('lab_bg', 'assets/backgrounds/lab_bg.png');
    this.load.image('terrarium_pod', 'assets/sprites/terrarium_pod.png');
    this.load.image('plant_emerald', 'assets/sprites/plant_emerald.png');
    this.load.image('plant_teal', 'assets/sprites/plant_teal.png');
    this.load.image('plant_crimson', 'assets/sprites/plant_crimson.png');
    this.load.image('plant_black', 'assets/sprites/plant_black.png');
  }

  create(): void {
    this.photons = [];
    this.dust = [];
    this.elapsed = 0;
    this.spawnAccum = 0;
    this.shieldStrength = 0.35;

    // 1. Background image
    this.bg = this.add.image(0, 0, 'lab_bg').setOrigin(0.5, 0.5).setDepth(0);

    // 2. Subtle atmospheric star tint overlay
    this.skyOverlay = this.add.rectangle(0, 0, 100, 100, this.skyColor, 0.16)
      .setOrigin(0, 0)
      .setBlendMode(Phaser.BlendModes.SCREEN)
      .setDepth(2);

    // 3. Star Lamp light beam behind glass
    this.lampBeam = this.add.graphics().setDepth(6);

    // 4. Bio-Terrarium Pod
    this.podSprite = this.add.image(this.podX, this.podY, 'terrarium_pod')
      .setOrigin(0.5, 0.5)
      .setDepth(10);

    // 5. All 4 alien plant sprites (anchored bottom-center in the soil bed)
    const archetypes: PlantArchetype[] = ['emerald', 'teal', 'crimson', 'black'];
    this.plantSprites = {} as Record<PlantArchetype, Phaser.GameObjects.Image>;
    for (const arch of archetypes) {
      const sp = this.add.image(this.podX, this.plantBaseY, `plant_${arch}`)
        .setOrigin(0.5, 0.96)
        .setDepth(14)
        .setAlpha(arch === this.activeArchetype ? 1 : 0);
      this.plantSprites[arch] = sp;
    }

    // 6. Photons & energy motes graphics
    this.fxGraphics = this.add.graphics().setDepth(18);

    // 7. Glass specular highlight + dome rim
    this.glassOverlay = this.add.graphics().setDepth(20);

    // 8. UV Shield Dome overlay
    this.shieldGraphics = this.add.graphics().setDepth(22);

    // Seed ambient lab dust motes
    for (let i = 0; i < 26; i++) {
      this.dust.push({
        x: Math.random() * this.scale.width,
        y: Math.random() * this.scale.height,
        vx: (Math.random() - 0.5) * 10,
        vy: -4 - Math.random() * 10,
        r: 1.2 + Math.random() * 2.2,
        alpha: 0.15 + Math.random() * 0.35,
      });
    }

    this.layoutScene(this.scale.width, this.scale.height);

    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });

    this.onReadyCb?.();
  }

  public layoutScene(w: number, h: number): void {
    if (!this.bg || !this.podSprite) return;

    // Cover-scale background
    const bgScale = Math.max(w / this.bg.width, h / this.bg.height);
    this.bg.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
    this.skyOverlay.setSize(w, h);

    const isPortrait = w <= 760;
    const isCompactLandscape = h <= 460 && w > 600;

    if (isPortrait) {
      // Terrarium sits in the top 36% zone
      this.podX = w * 0.5;
      this.podY = h * 0.22;
      const maxPodH = Math.max(150, h * 0.30);
      this.podScale = maxPodH / 512;
      this.lampY = Math.max(24, this.podY - 235 * this.podScale);
    } else if (isCompactLandscape) {
      this.podX = w * 0.23;
      this.podY = h * 0.52;
      const maxPodH = Math.max(180, h * 0.62);
      this.podScale = maxPodH / 512;
      this.lampY = Math.max(24, this.podY - 255 * this.podScale);
    } else {
      // Desktop / wide tablet: Terrarium centered in left 46% area
      this.podX = w * 0.235;
      this.podY = h * 0.50;
      const maxPodH = Math.min(440, h * 0.58, w * 0.36);
      this.podScale = maxPodH / 512;
      this.lampY = Math.max(46, this.podY - 260 * this.podScale);
    }

    this.podSprite.setPosition(this.podX, this.podY).setScale(this.podScale);

    // Soil top sits roughly at y = +96px from center of 512px pod image
    this.plantBaseY = this.podY + 96 * this.podScale;
    this.plantTargetHeight = 225 * this.podScale;

    for (const arch of Object.keys(this.plantSprites) as PlantArchetype[]) {
      this.plantSprites[arch].setPosition(this.podX, this.plantBaseY);
    }

    this.drawGlassSheen();
  }

  public syncVisualState(params: {
    mission: MissionConfig;
    curve: PigmentCurve;
    archetype: PlantArchetype;
    isTesting: boolean;
    biomassPct: number;
    healthPct: number;
    flarePhase: 'none' | 'warning' | 'active';
    shieldBoostActive: boolean;
  }): void {
    this.currentMission = params.mission;
    this.currentCurve = params.curve;
    this.activeArchetype = params.archetype;
    this.lampColor = params.mission.lampTint;
    this.skyColor = params.mission.skyTint;
    this.isTesting = params.isTesting;
    this.biomassPct = params.biomassPct;
    this.healthPct = params.healthPct;
    this.flarePhase = params.flarePhase;
    this.shieldStrength = params.shieldBoostActive
      ? 1
      : params.curve.uvShield / 100;
    this.shieldBoostActive = params.shieldBoostActive;

    if (this.skyOverlay) {
      this.skyOverlay.setFillStyle(
        params.flarePhase === 'active' ? 0xb938ff : this.skyColor,
        params.flarePhase === 'active' ? 0.32 : params.flarePhase === 'warning' ? 0.24 : 0.16
      );
    }
  }

  public triggerScorchEffect(): void {
    this.scorchFlash = 0.28;
    if (this.cameras?.main) {
      this.cameras.main.shake(120, 0.0045);
    }
  }

  public getPlantAnchor(): { x: number; y: number } {
    return { x: Math.round(this.podX), y: Math.round(this.plantBaseY) };
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.onStepCb?.(dt);
    this.stepVisuals(dt);
  }

  public stepVisuals(dt: number): void {
    this.elapsed += dt;
    if (this.scorchFlash > 0) {
      this.scorchFlash = Math.max(0, this.scorchFlash - dt);
    }

    // 1. Cross-fade and organically scale the active alien plant
    const growthFactor = 0.56 + (Math.min(100, Math.max(0, this.biomassPct)) / 100) * 0.52;
    const sway = Math.sin(this.elapsed * (this.isTesting ? 2.8 : 1.5)) * 0.025;
    const breathe = 1 + Math.sin(this.elapsed * 2.2) * 0.015;

    for (const arch of Object.keys(this.plantSprites) as PlantArchetype[]) {
      const sp = this.plantSprites[arch];
      const targetAlpha = arch === this.activeArchetype ? 1 : 0;
      const nextAlpha = Phaser.Math.Linear(sp.alpha, targetAlpha, Math.min(1, dt * 8));
      sp.setAlpha(nextAlpha);

      const baseScale = (this.plantTargetHeight / PLANT_BODY_HEIGHTS[arch]) * growthFactor;
      sp.setScale(baseScale * breathe, baseScale * (2 - breathe));
      sp.setRotation(sway);

      // Scorch / health feedback tint (using Phaser 4 TintModes)
      if (this.scorchFlash > 0.01) {
        sp.setTint(0xff5533).setTintMode(Phaser.TintModes.FILL);
      } else if (this.healthPct < 45) {
        sp.setTint(0xc88878).setTintMode(Phaser.TintModes.MULTIPLY);
      } else {
        sp.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      }
    }

    // 2. Draw volumetric Star Lamp beam
    this.drawLampBeam();

    // 3. Spawn & update photons
    const spawnRate = this.isTesting ? (this.flarePhase === 'active' ? 42 : 24) : 4.5;
    this.spawnAccum += dt * spawnRate;
    while (this.spawnAccum >= 1) {
      this.spawnAccum -= 1;
      this.spawnPhoton();
    }
    this.updatePhotons(dt);

    // 4. Update ambient lab dust
    const w = this.scale.width;
    const h = this.scale.height;
    for (const d of this.dust) {
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.y < -8) {
        d.y = h + 8;
        d.x = Math.random() * w;
      }
      if (d.x < -8) d.x = w + 8;
      if (d.x > w + 8) d.x = -8;
    }

    // 5. Render particles & UV shield dome
    this.drawParticles();
    this.drawShieldDome();
  }

  private drawLampBeam(): void {
    this.lampBeam.clear();
    const beamTopW = 54 * this.podScale;
    const beamBotW = 195 * this.podScale;
    const topY = this.lampY;
    const botY = this.plantBaseY + 12 * this.podScale;

    const beamAlpha = this.isTesting
      ? this.flarePhase === 'active'
        ? 0.36
        : 0.24
      : 0.09;

    const color =
      this.flarePhase === 'active'
        ? 0xd06bff
        : this.flarePhase === 'warning'
        ? (Math.sin(this.elapsed * 16) > 0 ? 0xe077ff : this.lampColor)
        : this.lampColor;

    // Outer soft beam cone
    this.lampBeam.fillStyle(color, beamAlpha);
    this.lampBeam.beginPath();
    this.lampBeam.moveTo(this.podX - beamTopW, topY);
    this.lampBeam.lineTo(this.podX + beamTopW, topY);
    this.lampBeam.lineTo(this.podX + beamBotW, botY);
    this.lampBeam.lineTo(this.podX - beamBotW, botY);
    this.lampBeam.closePath();
    this.lampBeam.fillPath();

    // Inner bright core cone
    this.lampBeam.fillStyle(0xffffff, beamAlpha * 0.42);
    this.lampBeam.beginPath();
    this.lampBeam.moveTo(this.podX - beamTopW * 0.5, topY);
    this.lampBeam.lineTo(this.podX + beamTopW * 0.5, topY);
    this.lampBeam.lineTo(this.podX + beamBotW * 0.45, botY);
    this.lampBeam.lineTo(this.podX - beamBotW * 0.45, botY);
    this.lampBeam.closePath();
    this.lampBeam.fillPath();

    // Emitter bar glow at top of pod
    this.lampBeam.fillStyle(color, this.isTesting ? 0.92 : 0.45);
    this.lampBeam.fillRoundedRect(
      this.podX - beamTopW * 0.95,
      topY - 6 * this.podScale,
      beamTopW * 1.9,
      12 * this.podScale,
      6 * this.podScale
    );
  }

  private drawGlassSheen(): void {
    this.glassOverlay.clear();
    const domeW = 104 * this.podScale;
    const domeTop = this.podY - 190 * this.podScale;
    const domeH = 260 * this.podScale;
    this.glassOverlay.lineStyle(3 * this.podScale, 0xd8f8ff, 0.22);
    this.glassOverlay.beginPath();
    this.glassOverlay.moveTo(this.podX - domeW * 0.72, domeTop + 26 * this.podScale);
    this.glassOverlay.lineTo(this.podX - domeW * 0.72, domeTop + domeH);
    this.glassOverlay.strokePath();
  }

  private spawnPhoton(): void {
    if (!this.currentMission || this.photons.length > 90) return;

    const em = this.currentMission.emission;
    const uvWeight = em.uv * (this.flarePhase === 'active' ? 4.2 : 0.7);
    const weights: Array<{ band: PhotonParticle['band']; w: number }> = [
      { band: 'uv', w: uvWeight },
      { band: 'blue', w: em.blue },
      { band: 'green', w: em.green },
      { band: 'red', w: em.red },
      { band: 'ir', w: em.ir },
    ];
    const sum = weights.reduce((acc, item) => acc + item.w, 0);
    let r = Math.random() * sum;
    let band: PhotonParticle['band'] = 'green';
    for (const item of weights) {
      r -= item.w;
      if (r <= 0) {
        band = item.band;
        break;
      }
    }

    const spread = 85 * this.podScale;
    this.photons.push({
      x: this.podX + (Math.random() - 0.5) * spread * 1.5,
      y: this.lampY + 8 * this.podScale,
      vx: (Math.random() - 0.5) * 18,
      vy: (band === 'uv' && this.flarePhase === 'active' ? 290 : 185) * Math.max(0.65, this.podScale),
      band,
      color: BAND_COLORS[band],
      radius: (band === 'uv' && this.flarePhase === 'active' ? 5.2 : 3.6) * Math.max(0.75, this.podScale),
      state: 'falling',
      life: 0,
      maxLife: 1.8,
    });
  }

  private updatePhotons(dt: number): void {
    const leafHitY = this.plantBaseY - 75 * this.podScale;
    const shieldHitY = this.plantBaseY - 145 * this.podScale;

    for (let i = this.photons.length - 1; i >= 0; i--) {
      const p = this.photons[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (p.state === 'falling') {
        // UV shield interception near dome top
        if (p.band === 'uv' && p.y >= shieldHitY) {
          const blockChance = this.shieldBoostActive ? 0.96 : this.currentCurve.uvShield / 100;
          if (Math.random() < blockChance) {
            p.state = 'deflected';
            p.vx = (p.x < this.podX ? -1 : 1) * (95 + Math.random() * 80);
            p.vy = -70 - Math.random() * 60;
            p.color = 0x67e8f9;
            p.life = 0;
            p.maxLife = 0.42;
            continue;
          }
        }

        // Plant leaf hit
        if (p.y >= leafHitY) {
          if (p.band === 'uv') {
            // Unshielded UV hit
            p.state = 'absorbed';
            p.vx = (Math.random() - 0.5) * 90;
            p.vy = -40;
            p.color = 0xff4d6d;
            p.life = 0;
            p.maxLife = 0.35;
          } else {
            const absorbProb = this.currentCurve[p.band] / 100;
            if (Math.random() < absorbProb) {
              // Absorbed! Turn into rising golden-emerald ATP bio-energy orb
              p.state = 'absorbed';
              p.vx = (Math.random() - 0.5) * 28;
              p.vy = -52 - Math.random() * 35;
              p.color = 0x7efcb2;
              p.life = 0;
              p.maxLife = 0.65;
              if (this.isTesting && Math.random() < 0.16) {
                this.onPhotonAbsorbedCb?.();
              }
            } else {
              // Reflected! Bounces off the leaves in its own wavelength color
              p.state = 'reflected';
              p.vx = (p.x < this.podX ? -1 : 1) * (75 + Math.random() * 75);
              p.vy = -55 - Math.random() * 65;
              p.life = 0;
              p.maxLife = 0.55;
            }
          }
        }
      }

      if (p.life >= p.maxLife || p.y > this.plantBaseY + 40) {
        this.photons.splice(i, 1);
      }
    }
  }

  private drawParticles(): void {
    this.fxGraphics.clear();

    // Ambient lab dust motes
    for (const d of this.dust) {
      this.fxGraphics.fillStyle(0x9be7ff, d.alpha);
      this.fxGraphics.fillCircle(d.x, d.y, d.r);
    }

    // Photons
    for (const p of this.photons) {
      const fade = 1 - p.life / p.maxLife;
      const alpha = p.state === 'falling' ? 0.9 : Math.max(0, fade);
      this.fxGraphics.fillStyle(p.color, alpha * 0.32);
      this.fxGraphics.fillCircle(p.x, p.y, p.radius * 2.1);
      this.fxGraphics.fillStyle(p.color, alpha);
      this.fxGraphics.fillCircle(p.x, p.y, p.radius);
      if (p.state === 'falling') {
        this.fxGraphics.lineStyle(2, p.color, alpha * 0.55);
        this.fxGraphics.beginPath();
        this.fxGraphics.moveTo(p.x, p.y);
        this.fxGraphics.lineTo(p.x - p.vx * 0.04, p.y - p.vy * 0.045);
        this.fxGraphics.strokePath();
      }
    }
  }

  private drawShieldDome(): void {
    this.shieldGraphics.clear();
    if (this.shieldStrength < 0.25 && !this.shieldBoostActive) return;

    const pulse = 0.85 + Math.sin(this.elapsed * (this.shieldBoostActive ? 10 : 3)) * 0.15;
    const alpha = this.shieldBoostActive
      ? 0.62 * pulse
      : ((this.shieldStrength - 0.2) / 0.8) * 0.28 * pulse;

    const color = this.shieldBoostActive ? 0x67e8f9 : 0xc084fc;
    const rx = 114 * this.podScale;
    const ry = 172 * this.podScale;
    const cy = this.podY - 22 * this.podScale;

    this.shieldGraphics.lineStyle(this.shieldBoostActive ? 4 : 2.5, color, alpha);
    this.shieldGraphics.strokeEllipse(this.podX, cy, rx * 2, ry * 2);

    if (this.shieldBoostActive) {
      this.shieldGraphics.fillStyle(0x38bdf8, 0.11 * pulse);
      this.shieldGraphics.fillEllipse(this.podX, cy, rx * 2, ry * 2);
    }
  }
}
