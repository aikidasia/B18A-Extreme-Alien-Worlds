import Phaser from 'phaser';
import { EnergeticsModel } from '../sim/EnergeticsModel';
import { SimulationState } from '../types';

interface BubbleParticle {
  x: number;
  y: number;
  vy: number;
  vx: number;
  radius: number;
  alpha: number;
  life: number;
  maxLife: number;
  ventIndex: number;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
}

export class CutawayScene extends Phaser.Scene {
  private model!: EnergeticsModel;
  private bg!: Phaser.GameObjects.Image;

  // Dynamic overlay graphics (sunlight rays, dark ice twilight, bubbles, radiolytic sparks, zone glow)
  private atmosphereGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;

  // Living ecosystem sprites
  private forestTrees: Phaser.GameObjects.Image[] = [];
  private surfaceGrazers: Phaser.GameObjects.Image[] = [];
  private iceMicrobes: Phaser.GameObjects.Image[] = [];
  private vents: Phaser.GameObjects.Image[] = [];
  private tubeWorms: Phaser.GameObjects.Image[] = [];
  private crawlers: Phaser.GameObjects.Image[] = [];

  private bubbles: BubbleParticle[] = [];
  private sparks: SparkParticle[] = [];

  private simTime = 0;
  private isPaused = false;
  private readyCallback?: () => void;

  // Layout anchors recalculated on resize
  private viewW = 1280;
  private viewH = 720;
  private surfaceY = 230;
  private iceMidY = 350;
  private seafloorY = 620;

  constructor() {
    super('CutawayScene');
  }

  public setModel(model: EnergeticsModel, onReady?: () => void): void {
    this.model = model;
    this.readyCallback = onReady;
  }

  public setPaused(paused: boolean): void {
    this.isPaused = paused;
  }

  public preload(): void {
    this.load.image('biome_cutaway', 'assets/backgrounds/biome_cutaway.png');
    this.load.image('alien_forest', 'assets/sprites/alien_forest_canopy.png');
    this.load.image('surface_grazer', 'assets/sprites/surface_grazer.png');
    this.load.image('ice_microbes', 'assets/sprites/ice_microbes.png');
    this.load.image('hydrothermal_vent', 'assets/sprites/hydrothermal_vent.png');
    this.load.image('tube_worm_cluster', 'assets/sprites/tube_worm_cluster.png');
    this.load.image('deep_sea_crawler', 'assets/sprites/deep_sea_crawler.png');
  }

  public create(): void {
    this.simTime = 0;
    this.bubbles = [];
    this.sparks = [];
    this.forestTrees = [];
    this.surfaceGrazers = [];
    this.iceMicrobes = [];
    this.vents = [];
    this.tubeWorms = [];
    this.crawlers = [];

    // Full-bleed dual-biome cutaway background
    this.bg = this.add.image(0, 0, 'biome_cutaway').setOrigin(0.5, 0.5).setDepth(0);

    // Atmosphere overlay (sunlight rays / night dim for icy moons / zone highlight)
    this.atmosphereGfx = this.add.graphics().setDepth(2);

    // Surface alien forest trees (5 slots across the sunlit hillside)
    for (let i = 0; i < 5; i++) {
      const tree = this.add.image(0, 0, 'alien_forest').setOrigin(0.5, 0.85).setDepth(5);
      tree.setAlpha(0);
      this.forestTrees.push(tree);
    }

    // Surface sunlit grazers (2 creatures gliding/walking in the sunlit grove)
    for (let i = 0; i < 2; i++) {
      const grazer = this.add.image(0, 0, 'surface_grazer').setOrigin(0.5, 0.88).setDepth(6);
      grazer.setAlpha(0);
      this.surfaceGrazers.push(grazer);
    }

    // Radiolytic ice microbes embedded inside the middle crystalline ice crust
    for (let i = 0; i < 4; i++) {
      const microbe = this.add.image(0, 0, 'ice_microbes').setOrigin(0.5, 0.5).setDepth(5);
      microbe.setAlpha(0);
      this.iceMicrobes.push(microbe);
    }

    // Hydrothermal vent chimneys on the deep seafloor (3 chimneys)
    for (let i = 0; i < 3; i++) {
      const vent = this.add.image(0, 0, 'hydrothermal_vent').setOrigin(0.5, 0.92).setDepth(5);
      this.vents.push(vent);
    }

    // Chemosynthetic tube-worm clusters around the vents
    for (let i = 0; i < 4; i++) {
      const worm = this.add.image(0, 0, 'tube_worm_cluster').setOrigin(0.5, 0.9).setDepth(6);
      worm.setAlpha(0);
      this.tubeWorms.push(worm);
    }

    // Deep-sea crawlers patrolling the abyssal seafloor
    for (let i = 0; i < 3; i++) {
      const crawler = this.add.image(0, 0, 'deep_sea_crawler').setOrigin(0.5, 0.85).setDepth(7);
      crawler.setAlpha(0);
      this.crawlers.push(crawler);
    }

    // Particles & VFX layer (vent plumes, radiolytic sparkles, thermal glow)
    this.fxGfx = this.add.graphics().setDepth(8);

    // Initialize particles
    for (let i = 0; i < 36; i++) {
      this.bubbles.push({
        x: 0,
        y: 0,
        vy: 30 + Math.random() * 55,
        vx: (Math.random() - 0.5) * 18,
        radius: 2.5 + Math.random() * 5,
        alpha: 0.4 + Math.random() * 0.4,
        life: Math.random() * 2.5,
        maxLife: 1.6 + Math.random() * 1.8,
        ventIndex: i % 3
      });
    }

    for (let i = 0; i < 26; i++) {
      this.sparks.push({
        x: Math.random(),
        y: Math.random(),
        vx: (Math.random() - 0.5) * 0.02,
        vy: (Math.random() - 0.5) * 0.015,
        radius: 1.8 + Math.random() * 2.6,
        phase: Math.random() * Math.PI * 2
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

    this.readyCallback?.();
  }

  private layoutScene(width: number, height: number): void {
    this.viewW = Math.max(320, width);
    this.viewH = Math.max(240, height);

    // Cover background proportionally
    const scaleX = this.viewW / 2048;
    const scaleY = this.viewH / 1024;
    const bgScale = Math.max(scaleX, scaleY);
    this.bg.setPosition(this.viewW * 0.5, this.viewH * 0.5).setScale(bgScale);

    // Compute vertical anchor lines matching the 3 strata of biome_cutaway.png
    const drawnH = 1024 * bgScale;
    const topEdge = this.viewH * 0.5 - drawnH * 0.5;

    this.surfaceY = topEdge + drawnH * 0.305;
    this.iceMidY = topEdge + drawnH * 0.485;
    this.seafloorY = topEdge + drawnH * 0.775;

    const spriteUnit = Math.min(this.viewW, this.viewH) / 720;

    // Position forest trees on the sunlit left-to-center hillside
    const treeXs = [0.14, 0.25, 0.36, 0.47, 0.58];
    const treeYs = [0.96, 1.0, 1.02, 0.99, 1.03];
    const treeScales = [0.27, 0.33, 0.29, 0.25, 0.22];
    this.forestTrees.forEach((tree, i) => {
      tree.setPosition(this.viewW * treeXs[i], this.surfaceY * treeYs[i]);
      tree.setData('baseScale', treeScales[i] * spriteUnit);
    });

    // Position surface grazers
    const grazerXs = [0.30, 0.52];
    this.surfaceGrazers.forEach((g, i) => {
      g.setPosition(this.viewW * grazerXs[i], this.surfaceY + 4 * spriteUnit);
      g.setData('anchorX', this.viewW * grazerXs[i]);
      g.setData('baseScale', 0.26 * spriteUnit);
    });

    // Position ice microbes along the translucent crystalline ice crust
    const iceXs = [0.20, 0.40, 0.62, 0.80];
    this.iceMicrobes.forEach((m, i) => {
      m.setPosition(this.viewW * iceXs[i], this.iceMidY + (i % 2 === 0 ? -6 : 6) * spriteUnit);
      m.setData('baseScale', 0.26 * spriteUnit);
    });

    // Position hydrothermal vents on the seafloor
    const ventXs = [0.24, 0.50, 0.76];
    const ventScales = [0.30, 0.36, 0.28];
    this.vents.forEach((v, i) => {
      v.setPosition(this.viewW * ventXs[i], this.seafloorY + 12 * spriteUnit);
      v.setData('anchorX', this.viewW * ventXs[i]);
      v.setData('anchorY', this.seafloorY + 12 * spriteUnit);
      v.setScale(ventScales[i] * spriteUnit);
    });

    // Position tube worm clusters beside vents
    const wormXs = [0.17, 0.39, 0.61, 0.83];
    this.tubeWorms.forEach((w, i) => {
      w.setPosition(this.viewW * wormXs[i], this.seafloorY + 14 * spriteUnit);
      w.setData('baseScale', 0.32 * spriteUnit);
    });

    // Position deep sea crawlers
    const crawlerXs = [0.32, 0.56, 0.70];
    this.crawlers.forEach((c, i) => {
      c.setPosition(this.viewW * crawlerXs[i], this.seafloorY + 18 * spriteUnit);
      c.setData('anchorX', this.viewW * crawlerXs[i]);
      c.setData('baseScale', 0.24 * spriteUnit);
    });
  }

  public stepSimulation(dtSeconds: number): void {
    if (!this.model) return;
    this.simTime += dtSeconds;
    this.model.step(dtSeconds);
    this.syncVisuals(this.model.state, dtSeconds);
  }

  public update(_time: number, delta: number): void {
    if (this.isPaused || !this.model) return;
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  private syncVisuals(state: SimulationState, dt: number): void {
    const t = this.simTime;
    const spriteUnit = Math.min(this.viewW, this.viewH) / 720;

    // 1. Atmosphere & Sunlight Rays
    this.atmosphereGfx.clear();

    const sunFrac = Math.min(1, state.surfaceW / 320);

    // If surface has 0 starlight (like Europa-Prime), cast a deep starry icy twilight over the top layer
    if (sunFrac < 0.25) {
      const darkAlpha = (1 - sunFrac / 0.25) * 0.56;
      this.atmosphereGfx.fillStyle(0x071329, darkAlpha);
      this.atmosphereGfx.fillRect(0, 0, this.viewW, this.surfaceY + 45 * spriteUnit);
    }

    // Warm golden starlight beams proportional to surface wattage
    if (sunFrac > 0.02) {
      const rayAlpha = 0.06 + sunFrac * 0.16;
      this.atmosphereGfx.fillStyle(0xffe08a, rayAlpha);
      for (let i = 0; i < 4; i++) {
        const sway = Math.sin(t * 0.6 + i * 1.4) * 18;
        const xTop = this.viewW * (0.08 + i * 0.19) + sway;
        const rayW = (55 + sunFrac * 65) * spriteUnit;
        this.atmosphereGfx.beginPath();
        this.atmosphereGfx.moveTo(xTop, 0);
        this.atmosphereGfx.lineTo(xTop + rayW, 0);
        this.atmosphereGfx.lineTo(xTop + rayW + 120 * spriteUnit, this.surfaceY + 35 * spriteUnit);
        this.atmosphereGfx.lineTo(xTop + 95 * spriteUnit, this.surfaceY + 35 * spriteUnit);
        this.atmosphereGfx.closePath();
        this.atmosphereGfx.fillPath();
      }
    }

    // Subtle zone highlight band when player is actively adjusting a slider
    if (state.activeZone === 'surface') {
      this.atmosphereGfx.lineStyle(2, 0xffcc5c, 0.45);
      this.atmosphereGfx.strokeRect(4, 4, this.viewW - 8, this.surfaceY + 30 * spriteUnit);
    } else if (state.activeZone === 'ice') {
      this.atmosphereGfx.lineStyle(2, 0xb694ff, 0.5);
      this.atmosphereGfx.strokeRect(4, this.iceMidY - 58 * spriteUnit, this.viewW - 8, 116 * spriteUnit);
    } else if (state.activeZone === 'vents') {
      this.atmosphereGfx.lineStyle(2, 0x4ce2ff, 0.45);
      this.atmosphereGfx.strokeRect(4, this.iceMidY + 60 * spriteUnit, this.viewW - 8, this.viewH - (this.iceMidY + 64 * spriteUnit));
    }

    // 2. Surface Forest Trees (grow & scale in by surfaceTier 0..4)
    const activeTreeCount = state.surfaceTier === 0 ? 0 : Math.min(5, state.surfaceTier + 1);
    this.forestTrees.forEach((tree, i) => {
      const baseScale = (tree.getData('baseScale') as number) || 0.25;
      const shouldShow = i < activeTreeCount;
      const targetAlpha = shouldShow ? 1 : 0;
      const growth = shouldShow ? 0.65 + (state.surfaceTier / 4) * 0.42 : 0.3;
      const sway = Math.sin(t * 1.4 + i * 0.9) * 0.025;
      tree.setAlpha(Phaser.Math.Linear(tree.alpha, targetAlpha, Math.min(1, dt * 6)));
      tree.setScale(baseScale * growth);
      tree.setRotation(sway);
    });

    // 3. Surface Grazers (appear at surfaceTier >= 3)
    const grazerCount = state.surfaceTier >= 4 ? 2 : state.surfaceTier >= 3 ? 1 : 0;
    this.surfaceGrazers.forEach((g, i) => {
      const baseScale = (g.getData('baseScale') as number) || 0.25;
      const anchorX = (g.getData('anchorX') as number) || this.viewW * 0.35;
      const show = i < grazerCount;
      g.setAlpha(Phaser.Math.Linear(g.alpha, show ? 1 : 0, Math.min(1, dt * 5)));
      const roam = Math.sin(t * (0.45 + i * 0.15) + i * 2.1) * 55 * spriteUnit;
      const hop = Math.abs(Math.sin(t * 2.2 + i)) * 6 * spriteUnit;
      const prevX = g.x;
      g.setPosition(anchorX + roam, this.surfaceY + 4 * spriteUnit - hop);
      g.setFlipX(g.x < prevX);
      g.setScale(baseScale);
    });

    // 4. Radiolytic Ice Microbes
    const iceActiveCount = state.iceTier === 0 ? 0 : state.iceTier === 1 ? 2 : 4;
    this.iceMicrobes.forEach((m, i) => {
      const baseScale = (m.getData('baseScale') as number) || 0.24;
      const show = i < iceActiveCount;
      const pulse = 1 + Math.sin(t * 2.5 + i * 1.3) * 0.07;
      m.setAlpha(Phaser.Math.Linear(m.alpha, show ? 0.92 : 0, Math.min(1, dt * 5)));
      m.setScale(baseScale * pulse);
    });

    // 5. Hydrothermal Vents (heat glow & subtle tremor during thermal alert!)
    const isHot = state.thermalStatus === 'warning' || state.thermalStatus === 'critical';
    const isCritical = state.thermalStatus === 'critical';
    this.vents.forEach((v, i) => {
      const anchorX = (v.getData('anchorX') as number) || v.x;
      const anchorY = (v.getData('anchorY') as number) || v.y;
      if (isCritical) {
        const shake = Math.sin(t * 38 + i * 2) * 3.2;
        v.setPosition(anchorX + shake, anchorY);
        v.setTint(0xff8a65);
      } else if (isHot) {
        const shake = Math.sin(t * 22 + i * 2) * 1.4;
        v.setPosition(anchorX + shake, anchorY);
        v.setTint(0xffb74d);
      } else {
        v.setPosition(anchorX, anchorY);
        v.clearTint();
      }
    });

    // 6. Tube Worm Clusters (appear at ventsTier >= 1)
    const wormCount = state.ventsTier === 0 ? 0 : Math.min(4, state.ventsTier + 1);
    this.tubeWorms.forEach((w, i) => {
      const baseScale = (w.getData('baseScale') as number) || 0.3;
      const show = i < wormCount;
      const sway = Math.sin(t * 1.8 + i * 1.1) * 0.04;
      w.setAlpha(Phaser.Math.Linear(w.alpha, show ? 1 : 0, Math.min(1, dt * 5)));
      w.setScale(baseScale * (0.75 + state.ventsTier * 0.1));
      w.setRotation(sway);
    });

    // 7. Deep-Sea Crawlers (appear at ventsTier >= 2)
    const crawlerCount = state.ventsTier >= 3 ? 3 : state.ventsTier >= 2 ? 2 : 0;
    this.crawlers.forEach((c, i) => {
      const baseScale = (c.getData('baseScale') as number) || 0.22;
      const anchorX = (c.getData('anchorX') as number) || this.viewW * 0.4;
      const show = i < crawlerCount;
      c.setAlpha(Phaser.Math.Linear(c.alpha, show ? 1 : 0, Math.min(1, dt * 5)));
      const crawl = Math.sin(t * (0.55 + i * 0.18) + i * 1.8) * 48 * spriteUnit;
      const bob = Math.sin(t * 3.2 + i) * 3 * spriteUnit;
      const prevX = c.x;
      c.setPosition(anchorX + crawl, this.seafloorY + 18 * spriteUnit + bob);
      c.setFlipX(c.x < prevX);
      c.setScale(baseScale);
    });

    // 8. Hydrothermal Plume Bubbles & Radiolytic Ice Sparks
    this.fxGfx.clear();

    const ventIntensity = Math.min(1.8, state.ventsW / 0.85);
    if (ventIntensity > 0.04) {
      const bubbleColor = isCritical ? 0xff5a45 : isHot ? 0xffaa44 : 0x5ceeff;
      for (const b of this.bubbles) {
        b.life += dt * (0.7 + ventIntensity * 0.85);
        const vent = this.vents[b.ventIndex];
        if (b.life >= b.maxLife || b.x === 0) {
          b.life = 0;
          b.x = vent.x + (Math.random() - 0.5) * 16 * spriteUnit;
          b.y = vent.y - vent.displayHeight * 0.78;
        }
        const progress = b.life / b.maxLife;
        b.y -= b.vy * (0.5 + ventIntensity * 0.7) * dt;
        b.x += (b.vx + Math.sin(t * 3 + b.ventIndex) * 10) * dt;

        const alpha = (1 - progress) * b.alpha * Math.min(1, ventIntensity);
        this.fxGfx.fillStyle(bubbleColor, alpha);
        this.fxGfx.fillCircle(b.x, b.y, b.radius * (0.7 + progress * 0.7) * spriteUnit);
      }
    }

    // Radiolytic sparks inside the ice crust
    if (state.iceW > 0.005) {
      const sparkAlphaBase = Math.min(0.9, 0.25 + (state.iceW / 0.16) * 0.65);
      for (const sp of this.sparks) {
        sp.x = (sp.x + sp.vx * dt + 1) % 1;
        sp.y = (sp.y + sp.vy * dt + 1) % 1;
        const sx = sp.x * this.viewW;
        const sy = this.iceMidY + (sp.y - 0.5) * 86 * spriteUnit;
        const twinkle = 0.45 + 0.55 * Math.sin(t * 4.2 + sp.phase);
        this.fxGfx.fillStyle(0xd2b5ff, sparkAlphaBase * twinkle);
        this.fxGfx.fillCircle(sx, sy, sp.radius * spriteUnit);
      }
    }
  }
}
