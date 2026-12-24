import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import type { LayerId, PlanetRecipe } from '../types';
import { computePlanetRecipe, clamp } from '../data/cosmochemistry';

interface SparkleDot {
  angle: number;
  radiusFrac: number;
  phase: number;
  speed: number;
  size: number;
  inCutaway: boolean;
}

interface DustParticle {
  angle: number;
  dist: number;
  speed: number;
  size: number;
  alpha: number;
  tilt: number;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
}

const CUTAWAY_START = -Math.PI * 0.48; // ~ -86 deg (top-right)
const CUTAWAY_END = Math.PI * 0.14;    // ~ +25 deg (mid-right)

const LAYER_RADII: Record<LayerId, [number, number]> = {
  core: [0, 0.30],
  mantle: [0.30, 0.73],
  crust: [0.73, 0.89],
  surface: [0.89, 1.0],
};

export class PlanetLabScene extends Phaser.Scene {
  private eventsBus!: EventEmitter;
  private bgImage!: Phaser.GameObjects.Image;
  private nebulaRingGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private planetCanvasTex!: Phaser.Textures.CanvasTexture;
  private planetSprite!: Phaser.GameObjects.Image;
  private calloutGfx!: Phaser.GameObjects.Graphics;
  private calloutLabel!: Phaser.GameObjects.Text;

  private recipe: PlanetRecipe = computePlanetRecipe(0.55, 1.05, 'habitable');
  private selectedLayer: LayerId = 'mantle';
  private hoveredLayer: LayerId | null = null;
  private isTitleMode = true;

  private planetCx = 420;
  private planetCy = 360;
  private planetRadius = 175;
  private elapsed = 0;
  private synthesisFlash = 0;
  private shockwaveRadius = 0;

  private sparkles: SparkleDot[] = [];
  private dust: DustParticle[] = [];
  private bursts: BurstParticle[] = [];

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'PlanetLabScene' });
  }

  public init(data: { events?: EventEmitter; recipe?: PlanetRecipe; titleMode?: boolean }): void {
    this.eventsBus = data.events ?? new EventEmitter();
    if (data.recipe) this.recipe = data.recipe;
    this.isTitleMode = data.titleMode ?? true;
    this.selectedLayer = 'mantle';
    this.hoveredLayer = null;
    this.elapsed = 0;
    this.synthesisFlash = 0;
    this.shockwaveRadius = 0;
    this.bursts = [];
  }

  public preload(): void {
    if (!this.textures.exists('observatory_bg')) {
      this.load.image('observatory_bg', 'assets/backgrounds/observatory_nebula.png');
    }
  }

  public create(): void {
    this.bgImage = this.add.image(0, 0, 'observatory_bg').setOrigin(0.5, 0.5).setDepth(0);

    this.nebulaRingGfx = this.add.graphics().setDepth(2);

    // Create reusable 512x512 power-of-two canvas texture for the cutaway planet
    if (this.textures.exists('cutaway_planet_tex')) {
      this.textures.remove('cutaway_planet_tex');
    }
    this.planetCanvasTex = this.textures.createCanvas('cutaway_planet_tex', 512, 512)!;
    this.planetSprite = this.add.image(0, 0, 'cutaway_planet_tex').setDepth(4);

    this.fxGfx = this.add.graphics().setDepth(6);
    this.calloutGfx = this.add.graphics().setDepth(8);
    this.calloutLabel = this.add
      .text(0, 0, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#f7fbff',
        backgroundColor: '#0c162be6',
        padding: { x: 8, y: 4 },
      })
      .setDepth(9)
      .setOrigin(0, 0.5);

    this.seedParticles();
    this.redrawPlanetTexture();

    // Pointer interaction for inspecting cutaway layers directly on canvas
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.isTitleMode) return;
      const hit = this.hitTestLayer(pointer.x, pointer.y);
      if (hit !== this.hoveredLayer) {
        this.hoveredLayer = hit;
        this.input.setDefaultCursor(hit ? 'pointer' : 'default');
        this.redrawPlanetTexture();
      }
    });

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.isTitleMode) return;
      const hit = this.hitTestLayer(pointer.x, pointer.y);
      if (hit) {
        this.setSelectedLayer(hit);
        this.eventsBus.emit('canvas:layerClicked', hit);
      }
    });

    // Listen to external events from LabUI / main
    const onRecipeUpdate = (recipe: PlanetRecipe) => {
      this.recipe = recipe;
      this.redrawPlanetTexture();
    };
    const onLayerSelect = (layer: LayerId) => {
      this.setSelectedLayer(layer);
    };
    const onSynthesizeFx = (isMissionWin: boolean) => {
      this.triggerSynthesisEffect(isMissionWin);
    };
    const onModeChange = (titleMode: boolean) => {
      this.isTitleMode = titleMode;
      this.layout(this.scale.width, this.scale.height);
    };

    this.eventsBus.on('recipe:updated', onRecipeUpdate);
    this.eventsBus.on('layer:selected', onLayerSelect);
    this.eventsBus.on('fx:synthesize', onSynthesizeFx);
    this.eventsBus.on('mode:title', onModeChange);

    // Responsive layout
    this.layout(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      this.eventsBus.off('recipe:updated', onRecipeUpdate);
      this.eventsBus.off('layer:selected', onLayerSelect);
      this.eventsBus.off('fx:synthesize', onSynthesizeFx);
      this.eventsBus.off('mode:title', onModeChange);
    });

    this.eventsBus.emit('scene:ready');
  }

  public setSelectedLayer(layer: LayerId): void {
    this.selectedLayer = layer;
    this.redrawPlanetTexture();
  }

  public getPlanetCenter(): { x: number; y: number } {
    return { x: this.planetCx, y: this.planetCy };
  }

  public stepSimulation(dtSeconds: number): void {
    this.elapsed += dtSeconds;
    if (this.synthesisFlash > 0) {
      this.synthesisFlash = Math.max(0, this.synthesisFlash - dtSeconds * 1.45);
      this.shockwaveRadius += dtSeconds * this.planetRadius * 2.1;
    }

    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.life -= dtSeconds;
      if (b.life <= 0) {
        this.bursts.splice(i, 1);
      } else {
        b.x += b.vx * dtSeconds;
        b.y += b.vy * dtSeconds;
        b.vx *= 0.96;
        b.vy *= 0.96;
      }
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
    this.renderLiveOverlays();
  }

  private layout(w: number, h: number): void {
    // Cover-fit background image
    if (this.bgImage) {
      const texW = this.bgImage.width || 2048;
      const texH = this.bgImage.height || 1024;
      const scale = Math.max(w / texW, h / texH);
      this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(scale);
    }

    const isPortrait = h > w * 1.05;
    if (this.isTitleMode) {
      this.planetCx = w * 0.5;
      this.planetCy = h * 0.52;
      this.planetRadius = clamp(Math.min(w, h) * 0.28, 95, 220);
    } else if (isPortrait) {
      // Portrait phone: upper stage above the docked mixer drawer
      const topSafe = 68;
      const stageH = h * 0.44;
      this.planetCx = w * 0.5;
      this.planetCy = topSafe + stageH * 0.48;
      this.planetRadius = clamp(Math.min(w * 0.34, stageH * 0.40), 78, 138);
    } else {
      // Desktop & landscape phone: open left-center stage beside the right Lab Mixer console
      const rightPanelW = w >= 1024 ? 380 : w >= 760 ? 320 : 280;
      const stageW = Math.max(260, w - rightPanelW);
      const topBarH = h < 460 ? 52 : 70;
      const bottomBarH = h < 460 ? 44 : 58;
      const availH = Math.max(180, h - topBarH - bottomBarH);
      this.planetCx = stageW * 0.5;
      this.planetCy = topBarH + availH * 0.5;
      this.planetRadius = clamp(Math.min(stageW * 0.35, availH * 0.42), 82, 195);
    }

    if (this.planetSprite) {
      // Planet occupies radius 204px inside the 512px texture
      const displayScale = this.planetRadius / 204;
      this.planetSprite.setPosition(this.planetCx, this.planetCy).setScale(displayScale);
    }
  }

  private hitTestLayer(px: number, py: number): LayerId | null {
    const dx = px - this.planetCx;
    const dy = py - this.planetCy;
    const dist = Math.hypot(dx, dy);
    if (dist > this.planetRadius * 1.04) return null;

    const frac = dist / this.planetRadius;
    const angle = Math.atan2(dy, dx);
    const inCutaway = angle >= CUTAWAY_START - 0.08 && angle <= CUTAWAY_END + 0.08;

    // Inside cutaway wedge, pick exact depth layer; outside wedge, clicking surface selects surface/crust
    if (inCutaway) {
      if (frac <= LAYER_RADII.core[1]) return 'core';
      if (frac <= LAYER_RADII.mantle[1]) return 'mantle';
      if (frac <= LAYER_RADII.crust[1]) return 'crust';
      return 'surface';
    }
    return frac > 0.85 ? 'surface' : 'crust';
  }

  private seedParticles(): void {
    this.sparkles = [];
    for (let i = 0; i < 42; i++) {
      const inCutaway = i < 30;
      const angle = inCutaway
        ? CUTAWAY_START + 0.08 + ((i * 37) % 100) / 100 * (CUTAWAY_END - CUTAWAY_START - 0.16)
        : (i / 42) * Math.PI * 2;
      const radiusFrac = inCutaway
        ? 0.33 + (((i * 53) % 100) / 100) * 0.50
        : 0.76 + (((i * 29) % 100) / 100) * 0.22;
      this.sparkles.push({
        angle,
        radiusFrac,
        phase: (i * 0.71) % (Math.PI * 2),
        speed: 1.8 + (i % 5) * 0.55,
        size: 2.2 + (i % 4) * 1.15,
        inCutaway,
      });
    }

    this.dust = [];
    for (let i = 0; i < 55; i++) {
      this.dust.push({
        angle: (i / 55) * Math.PI * 2,
        dist: 1.24 + ((i * 19) % 100) / 100 * 0.52,
        speed: 0.12 + (i % 6) * 0.04,
        size: 1.4 + (i % 3) * 0.9,
        alpha: 0.28 + (i % 5) * 0.12,
        tilt: 0.30 + ((i * 13) % 10) * 0.012,
      });
    }
  }

  public triggerSynthesisEffect(isMissionWin: boolean): void {
    this.synthesisFlash = 1.0;
    this.shockwaveRadius = this.planetRadius * 0.65;
    const count = isMissionWin ? 46 : 28;
    const pal = this.recipe.palette;
    const c1 = Phaser.Display.Color.HexStringToColor(pal.mantleSparkle).color;
    const c2 = Phaser.Display.Color.HexStringToColor(pal.crustVein).color;
    const c3 = isMissionWin ? 0xffd166 : pal.nebulaTint;

    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.25;
      const spd = (75 + Math.random() * 140) * (isMissionWin ? 1.25 : 1.0);
      this.bursts.push({
        x: this.planetCx + Math.cos(a) * this.planetRadius * 0.45,
        y: this.planetCy + Math.sin(a) * this.planetRadius * 0.45,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.75 + Math.random() * 0.55,
        maxLife: 1.3,
        size: 2.5 + Math.random() * 3.5,
        color: i % 3 === 0 ? c1 : i % 3 === 1 ? c2 : c3,
      });
    }
  }

  private redrawPlanetTexture(): void {
    const ctx = this.planetCanvasTex.context;
    const W = 512;
    const H = 512;
    const cx = W * 0.5;
    const cy = H * 0.5;
    const R = 204;

    ctx.clearRect(0, 0, W, H);

    const { palette, regime, params } = this.recipe;
    const carbonFactor = clamp((params.co - 0.72) / 0.18, 0, 1);

    // 1. Soft atmospheric outer halo
    const halo = ctx.createRadialGradient(cx, cy, R * 0.88, cx, cy, R * 1.22);
    halo.addColorStop(0, `${palette.atmosphere}66`);
    halo.addColorStop(0.55, `${palette.atmosphere}22`);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.22, 0, Math.PI * 2);
    ctx.fill();

    // 2. Full exterior planetary globe (left/bottom/outer)
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();

    // Ocean / Tar / Magma base
    const surfGrad = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.3, R * 0.1, cx, cy, R * 1.05);
    surfGrad.addColorStop(0, palette.surfaceLiquid);
    surfGrad.addColorStop(0.75, palette.surfaceLiquid);
    surfGrad.addColorStop(1, '#080c18');
    ctx.fillStyle = surfGrad;
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

    // Continents / Graphite plates / Scorched landmasses
    ctx.fillStyle = palette.surfaceBase;
    const blobs = [
      { x: -0.48, y: -0.32, rx: 0.44, ry: 0.28, rot: -0.4 },
      { x: -0.52, y: 0.30, rx: 0.36, ry: 0.30, rot: 0.35 },
      { x: -0.10, y: 0.58, rx: 0.42, ry: 0.24, rot: -0.2 },
      { x: 0.34, y: 0.52, rx: 0.32, ry: 0.20, rot: 0.5 },
      { x: -0.16, y: -0.68, rx: 0.34, ry: 0.18, rot: 0.15 },
    ];
    for (const b of blobs) {
      ctx.save();
      ctx.translate(cx + b.x * R, cy + b.y * R);
      ctx.rotate(b.rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, b.rx * R, b.ry * R, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Secondary vegetation / iridescent carbide / magma rift veins
    ctx.strokeStyle = palette.surfaceAccent;
    ctx.lineWidth = params.zone === 'hot' ? 4 : 7;
    ctx.lineCap = 'round';
    ctx.globalAlpha = params.zone === 'hot' ? 0.85 : 0.65;
    const veins = [
      [-0.65, -0.35, -0.30, -0.22, -0.45, -0.05],
      [-0.60, 0.20, -0.35, 0.35, -0.52, 0.52],
      [-0.20, 0.50, 0.08, 0.62, 0.25, 0.48],
    ];
    for (const v of veins) {
      ctx.beginPath();
      ctx.moveTo(cx + v[0] * R, cy + v[1] * R);
      ctx.quadraticCurveTo(cx + v[2] * R, cy + v[3] * R, cx + v[4] * R, cy + v[5] * R);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Cloud / Haze bands on exterior
    ctx.fillStyle = params.zone === 'hot' ? 'rgba(255, 165, 95, 0.16)' : carbonFactor > 0.5 ? 'rgba(235, 195, 110, 0.22)' : 'rgba(255, 255, 255, 0.26)';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(
        cx - R * (0.28 + i * 0.08),
        cy + R * (-0.52 + i * 0.36),
        R * (0.34 - i * 0.03),
        R * 0.065,
        -0.18,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    // Spherical 3D shadow shading
    const sphereShade = ctx.createRadialGradient(cx - R * 0.36, cy - R * 0.36, R * 0.15, cx, cy, R);
    sphereShade.addColorStop(0, 'rgba(255,255,255,0.12)');
    sphereShade.addColorStop(0.55, 'rgba(0,0,0,0.0)');
    sphereShade.addColorStop(1, 'rgba(4,8,20,0.68)');
    ctx.fillStyle = sphereShade;
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

    ctx.restore();

    // 3. Geological Cutaway Wedge (front-right 103 deg slice)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, R + 1, CUTAWAY_START, CUTAWAY_END);
    ctx.closePath();
    ctx.clip();

    // Dark recessed interior backing
    ctx.fillStyle = '#090e1c';
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

    // 3A. Surface / Hydrosphere Rim (0.89 -> 1.00 R)
    ctx.fillStyle = palette.surfaceLiquid;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();

    // 3B. Crust Layer (0.73 -> 0.89 R)
    const crustGrad = ctx.createRadialGradient(cx, cy, R * 0.72, cx, cy, R * 0.90);
    crustGrad.addColorStop(0, palette.crustInner);
    crustGrad.addColorStop(0.6, palette.crustOuter);
    crustGrad.addColorStop(1, '#181c28');
    ctx.fillStyle = crustGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, R * LAYER_RADII.crust[1], 0, Math.PI * 2);
    ctx.fill();

    // Crust mineral veins (quartz flecks vs. teal silicon-carbide veins)
    ctx.strokeStyle = palette.crustVein;
    ctx.lineWidth = 2.6;
    ctx.globalAlpha = 0.7;
    for (let i = 0; i < 8; i++) {
      const a = CUTAWAY_START + 0.12 + (i / 8) * (CUTAWAY_END - CUTAWAY_START - 0.22);
      const r1 = R * 0.75;
      const r2 = R * 0.87;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a + 0.04) * r2, cy + Math.sin(a + 0.04) * r2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // 3C. Mantle Layer (0.30 -> 0.73 R)
    const mantleGrad = ctx.createRadialGradient(cx, cy, R * 0.30, cx, cy, R * 0.74);
    mantleGrad.addColorStop(0, palette.mantleInner);
    mantleGrad.addColorStop(0.68, palette.mantleOuter);
    mantleGrad.addColorStop(1, '#1d2230');
    ctx.fillStyle = mantleGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, R * LAYER_RADII.mantle[1], 0, Math.PI * 2);
    ctx.fill();

    // Mantle procedural geology: Silicate convection plumes vs. Faceted Diamond Crystal Lattice!
    if (carbonFactor > 0.25) {
      // Sparkling faceted diamond lattice!
      ctx.save();
      ctx.globalAlpha = clamp(carbonFactor * 1.1, 0.25, 0.95);
      const rings = [0.36, 0.48, 0.60, 0.71];
      for (let ri = 0; ri < rings.length - 1; ri++) {
        const rIn = R * rings[ri];
        const rOut = R * rings[ri + 1];
        const segs = 7 + ri * 2;
        for (let s = 0; s < segs; s++) {
          const a0 = CUTAWAY_START + (s / segs) * (CUTAWAY_END - CUTAWAY_START);
          const a1 = CUTAWAY_START + ((s + 1) / segs) * (CUTAWAY_END - CUTAWAY_START);
          const aMid = (a0 + a1) * 0.5;
          // Facet triangle 1
          ctx.fillStyle = (s + ri) % 2 === 0 ? 'rgba(255, 255, 255, 0.36)' : 'rgba(120, 232, 255, 0.22)';
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a0) * rIn, cy + Math.sin(a0) * rIn);
          ctx.lineTo(cx + Math.cos(aMid) * rOut, cy + Math.sin(aMid) * rOut);
          ctx.lineTo(cx + Math.cos(a1) * rIn, cy + Math.sin(a1) * rIn);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = 'rgba(230, 252, 255, 0.55)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    if (carbonFactor < 0.85) {
      // Silicate olivine/pyroxene convection arcs
      ctx.save();
      ctx.globalAlpha = (1 - carbonFactor) * 0.55;
      ctx.strokeStyle = '#fff0c2';
      ctx.lineWidth = 4;
      for (let i = 0; i < 4; i++) {
        const rr = R * (0.39 + i * 0.085);
        ctx.beginPath();
        ctx.arc(cx, cy, rr, CUTAWAY_START + 0.14 + i * 0.04, CUTAWAY_END - 0.12 - i * 0.03);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3D. Planetary Core (0 -> 0.30 R)
    const coreGrad = ctx.createRadialGradient(cx + 6, cy - 6, 4, cx, cy, R * LAYER_RADII.core[1]);
    coreGrad.addColorStop(0, '#ffffff');
    coreGrad.addColorStop(0.32, palette.coreInner);
    coreGrad.addColorStop(0.82, palette.coreOuter);
    coreGrad.addColorStop(1, '#3b1c2e');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, R * LAYER_RADII.core[1], 0, Math.PI * 2);
    ctx.fill();

    // Subtle concentric boundary rings inside cutaway
    ctx.strokeStyle = 'rgba(10, 14, 28, 0.65)';
    ctx.lineWidth = 2;
    for (const rFrac of [0.30, 0.73, 0.89]) {
      ctx.beginPath();
      ctx.arc(cx, cy, R * rFrac, CUTAWAY_START, CUTAWAY_END);
      ctx.stroke();
    }

    // Highlight active (selected or hovered) layer inside cutaway!
    const activeLayer = this.hoveredLayer ?? this.selectedLayer;
    if (activeLayer) {
      const [rMin, rMax] = LAYER_RADII[activeLayer];
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R * rMax, CUTAWAY_START, CUTAWAY_END);
      if (rMin > 0) {
        ctx.arc(cx, cy, R * rMin, CUTAWAY_END, CUTAWAY_START, true);
      } else {
        ctx.lineTo(cx, cy);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.fill();
      ctx.strokeStyle = '#ffe985';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore(); // end cutaway clip

    // 4. Crisp cutaway bevel edges (3D cross-section walls)
    ctx.strokeStyle = regime === 'carbon' ? '#9cf6ff' : '#ffd59e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(CUTAWAY_START) * R, cy + Math.sin(CUTAWAY_START) * R);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + Math.cos(CUTAWAY_END) * R, cy + Math.sin(CUTAWAY_END) * R);
    ctx.stroke();

    // Outer planet rim crispness
    ctx.strokeStyle = `${palette.atmosphere}aa`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();

    this.planetCanvasTex.refresh();
  }

  private renderLiveOverlays(): void {
    const { palette, sparkleIntensity } = this.recipe;
    const cx = this.planetCx;
    const cy = this.planetCy;
    const R = this.planetRadius;

    // 1. Protoplanetary nebula dust orbit ring behind/around planet
    this.nebulaRingGfx.clear();
    this.nebulaRingGfx.lineStyle(1.5, palette.nebulaTint, 0.25);
    this.nebulaRingGfx.strokeEllipse(cx, cy, R * 3.1, R * 0.92);

    for (const d of this.dust) {
      const a = d.angle + this.elapsed * d.speed;
      const x = cx + Math.cos(a) * R * d.dist * 1.25;
      const y = cy + Math.sin(a) * R * d.dist * d.tilt;
      this.nebulaRingGfx.fillStyle(palette.nebulaTint, d.alpha);
      this.nebulaRingGfx.fillCircle(x, y, d.size);
    }

    // Mini orbiting host star (upper-left of planet)
    const starAngle = -Math.PI * 0.78 + Math.sin(this.elapsed * 0.35) * 0.08;
    const starX = cx + Math.cos(starAngle) * R * 1.48;
    const starY = cy + Math.sin(starAngle) * R * 1.18;
    this.nebulaRingGfx.fillStyle(palette.starColor, 0.2);
    this.nebulaRingGfx.fillCircle(starX, starY, 24 + Math.sin(this.elapsed * 3) * 3);
    this.nebulaRingGfx.fillStyle(palette.starColor, 0.5);
    this.nebulaRingGfx.fillCircle(starX, starY, 13);
    this.nebulaRingGfx.fillStyle(0xffffff, 0.95);
    this.nebulaRingGfx.fillCircle(starX, starY, 7);

    // 2. Live crystalline sparkles on the planet cutaway + synthesis burst VFX
    this.fxGfx.clear();
    const sparkleColor = Phaser.Display.Color.HexStringToColor(palette.mantleSparkle).color;
    const activeCount = Math.floor(this.sparkles.length * clamp(sparkleIntensity + 0.15, 0.25, 1.0));

    for (let i = 0; i < activeCount; i++) {
      const s = this.sparkles[i];
      const twinkle = 0.5 + 0.5 * Math.sin(this.elapsed * s.speed + s.phase);
      if (twinkle < 0.35) continue;
      const alpha = (twinkle - 0.35) / 0.65 * sparkleIntensity;
      const sx = cx + Math.cos(s.angle) * R * s.radiusFrac;
      const sy = cy + Math.sin(s.angle) * R * s.radiusFrac;
      const sz = s.size * (0.7 + twinkle * 0.6);

      // 4-point diamond star glint
      this.fxGfx.fillStyle(sparkleColor, alpha);
      this.fxGfx.fillRect(sx - sz, sy - 0.8, sz * 2, 1.6);
      this.fxGfx.fillRect(sx - 0.8, sy - sz, 1.6, sz * 2);
      this.fxGfx.fillStyle(0xffffff, alpha);
      this.fxGfx.fillCircle(sx, sy, sz * 0.35);
    }

    // Synthesis shockwave + bursts
    if (this.synthesisFlash > 0) {
      this.fxGfx.lineStyle(4 * this.synthesisFlash, 0xffffff, this.synthesisFlash * 0.85);
      this.fxGfx.strokeCircle(cx, cy, this.shockwaveRadius);
      this.fxGfx.lineStyle(2.5 * this.synthesisFlash, palette.nebulaTint, this.synthesisFlash * 0.7);
      this.fxGfx.strokeCircle(cx, cy, this.shockwaveRadius * 0.82);
    }

    for (const b of this.bursts) {
      const a = clamp(b.life / b.maxLife, 0, 1);
      this.fxGfx.fillStyle(b.color, a);
      this.fxGfx.fillCircle(b.x, b.y, b.size * a);
    }

    // 3. Callout pointer line to selected/hovered cutaway layer (hidden in title mode)
    this.calloutGfx.clear();
    if (this.isTitleMode) {
      this.calloutLabel.setVisible(false);
      return;
    }

    const focusLayer = this.hoveredLayer ?? this.selectedLayer;
    const [rMin, rMax] = LAYER_RADII[focusLayer];
    const midR = R * ((rMin + rMax) * 0.5);
    const angleByLayer: Record<LayerId, number> = {
      core: -0.22,
      mantle: -0.58,
      crust: -0.95,
      surface: -1.28,
    };
    const a = angleByLayer[focusLayer];
    const ax = cx + Math.cos(a) * midR;
    const ay = cy + Math.sin(a) * midR;
    const ex = cx + Math.cos(a) * (R + 24);
    const ey = cy + Math.sin(a) * (R + 24);
    const lx = ex + (ex >= cx ? 14 : -14);

    this.calloutGfx.lineStyle(2, 0xffe985, 0.92);
    this.calloutGfx.beginPath();
    this.calloutGfx.moveTo(ax, ay);
    this.calloutGfx.lineTo(ex, ey);
    this.calloutGfx.lineTo(lx, ey);
    this.calloutGfx.strokePath();
    this.calloutGfx.fillStyle(0xffe985, 1);
    this.calloutGfx.fillCircle(ax, ay, 4);

    const layerInfo = this.recipe.layers[focusLayer];
    this.calloutLabel.setVisible(true);
    this.calloutLabel.setText(`${layerInfo.title.replace('Planetary ', '')}: ${layerInfo.formula}`);
    this.calloutLabel.setOrigin(ex >= cx ? 0 : 1, 0.5);
    this.calloutLabel.setPosition(
      clamp(lx + (ex >= cx ? 4 : -4), 12, this.scale.width - 14),
      clamp(ey, 64, this.scale.height - 64)
    );
  }
}
