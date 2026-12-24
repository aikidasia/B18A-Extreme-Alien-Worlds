import Phaser from 'phaser';
import type { OrbitalEngine } from '../simulation/OrbitalEngine';

interface CometVisual {
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
}

export class ObservatoryScene extends Phaser.Scene {
  private engine!: OrbitalEngine;
  private onCometSelected!: (cometId: string) => void;
  private onShepherdClicked!: () => void;

  private bgImage!: Phaser.GameObjects.Image;
  private diskGraphics!: Phaser.GameObjects.Graphics;
  private backMotesGraphics!: Phaser.GameObjects.Graphics;
  private frontMotesGraphics!: Phaser.GameObjects.Graphics;
  private tailGraphics!: Phaser.GameObjects.Graphics;
  private fxGraphics!: Phaser.GameObjects.Graphics;

  private starSprite!: Phaser.GameObjects.Image;
  private starCorona!: Phaser.GameObjects.Image;

  private betaPicBSprite!: Phaser.GameObjects.Image;
  private betaPicBLabel!: Phaser.GameObjects.Text;

  private pic1Dry!: Phaser.GameObjects.Image;
  private pic1Hydrated!: Phaser.GameObjects.Image;
  private pic1Label!: Phaser.GameObjects.Text;

  private pic2Dry!: Phaser.GameObjects.Image;
  private pic2Hydrated!: Phaser.GameObjects.Image;
  private pic2Label!: Phaser.GameObjects.Text;

  private cometVisuals = new Map<string, CometVisual>();

  // Layout parameters computed from viewport size
  private centerX = 640;
  private centerY = 280;
  private orbitScaleX = 480;
  private orbitScaleY = 280;
  private unitScale = 1;

  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'ObservatoryScene' });
  }

  init(data: {
    engine: OrbitalEngine;
    onCometSelected: (cometId: string) => void;
    onShepherdClicked: () => void;
  }): void {
    this.engine = data.engine;
    this.onCometSelected = data.onCometSelected;
    this.onShepherdClicked = data.onShepherdClicked;
    this.cometVisuals.clear();
  }

  preload(): void {
    this.load.image('space_backdrop', 'assets/backgrounds/space_backdrop.png');
    this.load.image('star', 'assets/sprites/beta_pictoris_star.png');
    this.load.image('beta_pic_b', 'assets/sprites/beta_pictoris_b.png');
    this.load.image('rocky_dry', 'assets/sprites/rocky_world_dry.png');
    this.load.image('rocky_hydrated', 'assets/sprites/rocky_world_hydrated.png');
    this.load.image('comet_nucleus', 'assets/sprites/exocomet_nucleus.png');
  }

  create(): void {
    // 0. Smooth radial corona glow texture (power-of-two 256x256)
    if (!this.textures.exists('star_corona_glow')) {
      const tex = this.textures.createCanvas('star_corona_glow', 256, 256);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 126);
        grad.addColorStop(0.0, 'rgba(255, 252, 235, 0.85)');
        grad.addColorStop(0.28, 'rgba(125, 211, 252, 0.52)');
        grad.addColorStop(0.62, 'rgba(56, 189, 248, 0.16)');
        grad.addColorStop(1.0, 'rgba(56, 189, 248, 0.0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 256, 256);
        tex.refresh();
      }
    }

    // 1. Deep space backdrop
    this.bgImage = this.add.image(0, 0, 'space_backdrop').setOrigin(0.5, 0.5).setDepth(0);

    // 2. Layered orbital graphics
    this.diskGraphics = this.add.graphics().setDepth(2);
    this.backMotesGraphics = this.add.graphics().setDepth(4);
    this.starCorona = this.add
      .image(0, 0, 'star_corona_glow')
      .setOrigin(0.5, 0.5)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(9);

    // 3. Beta Pictoris Star
    this.starSprite = this.add.image(0, 0, 'star').setOrigin(0.5, 0.5).setDepth(10);

    // 4. Inner Rocky Worlds (Pic-1 & Pic-2)
    this.pic1Dry = this.add.image(0, 0, 'rocky_dry').setOrigin(0.5, 0.5).setDepth(12);
    this.pic1Hydrated = this.add.image(0, 0, 'rocky_hydrated').setOrigin(0.5, 0.5).setDepth(13).setAlpha(0);
    this.pic1Label = this.add
      .text(0, 0, 'Pic-1', {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#bae6fd',
        stroke: '#040916',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0)
      .setDepth(22);

    this.pic2Dry = this.add.image(0, 0, 'rocky_dry').setOrigin(0.5, 0.5).setDepth(12).setVisible(false);
    this.pic2Hydrated = this.add
      .image(0, 0, 'rocky_hydrated')
      .setOrigin(0.5, 0.5)
      .setDepth(13)
      .setAlpha(0)
      .setVisible(false);
    this.pic2Label = this.add
      .text(0, 0, 'Pic-2', {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#a7f3d0',
        stroke: '#040916',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0)
      .setDepth(22)
      .setVisible(false);

    // 5. Giant Shepherd Planet Beta Pictoris b
    this.betaPicBSprite = this.add.image(0, 0, 'beta_pic_b').setOrigin(0.5, 0.5).setDepth(15);
    this.betaPicBLabel = this.add
      .text(0, 0, 'Beta Pic b', {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#fde68a',
        stroke: '#040916',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0)
      .setDepth(22);

    // 6. Front debris motes, comet tails & water delivery FX
    this.frontMotesGraphics = this.add.graphics().setDepth(16);
    this.tailGraphics = this.add.graphics().setDepth(17);
    this.fxGraphics = this.add.graphics().setDepth(24);

    // Pointer interaction for clicking comets or Beta Pictoris b
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.engine.screen !== 'playing') return;
      this.handleWorldClick(pointer.x, pointer.y);
    });

    // Responsive layout
    this.layoutScene(this.scale.width, this.scale.height);
    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResizeBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
        this.onResizeBound = undefined;
      }
      for (const vis of this.cometVisuals.values()) {
        vis.container.destroy(true);
      }
      this.cometVisuals.clear();
    });
  }

  private layoutScene(width: number, height: number): void {
    const w = Math.max(width, 320);
    const h = Math.max(height, 320);

    // Cover background proportionally
    const bgTex = this.textures.get('space_backdrop').getSourceImage();
    const bgW = bgTex ? bgTex.width : 2048;
    const bgH = bgTex ? bgTex.height : 1024;
    const coverScale = Math.max(w / bgW, h / bgH);
    this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(coverScale);

    // Position the edge-on orbital plane comfortably above the bottom dock
    const isNarrow = w < 820;
    this.centerX = w * 0.5;
    this.centerY = isNarrow ? h * 0.36 : h * 0.41;

    this.orbitScaleX = Math.min(w * 0.45, 580);
    this.orbitScaleY = Math.min(h * 0.28, 220);
    this.unitScale = Math.max(0.58, Math.min(1.12, Math.min(w / 1180, h / 680)));

    // Size celestial bodies cleanly relative to viewport
    this.starSprite.setPosition(this.centerX, this.centerY).setScale(0.28 * this.unitScale);
    const bScale = 0.22 * this.unitScale;
    this.betaPicBSprite.setScale(bScale);
    const p1Scale = 0.135 * this.unitScale;
    this.pic1Dry.setScale(p1Scale);
    this.pic1Hydrated.setScale(p1Scale);
    const p2Scale = 0.145 * this.unitScale;
    this.pic2Dry.setScale(p2Scale);
    this.pic2Hydrated.setScale(p2Scale);

    this.drawDebrisDiskBackdrop();
  }

  private toScreen(nx: number, ny: number): { sx: number; sy: number } {
    return {
      sx: this.centerX + nx * this.orbitScaleX,
      sy: this.centerY + ny * this.orbitScaleY,
    };
  }

  private drawDebrisDiskBackdrop(): void {
    const g = this.diskGraphics;
    g.clear();

    // Luminous edge-on debris disk bands (wide icy-blue & warm inner dust glow)
    const rxOuter = this.orbitScaleX * 1.04;
    const ryOuter = this.orbitScaleY * 0.24;

    // Outer icy halo
    g.fillStyle(0x38bdf8, 0.055);
    g.fillEllipse(this.centerX, this.centerY, rxOuter * 2.05, ryOuter * 2.5);
    g.fillStyle(0x7dd3fc, 0.075);
    g.fillEllipse(this.centerX, this.centerY, rxOuter * 1.78, ryOuter * 1.45);
    // Warm inner dust plane
    g.fillStyle(0xffbe5c, 0.05);
    g.fillEllipse(this.centerX, this.centerY, rxOuter * 0.92, ryOuter * 0.78);

    // Subtle edge-on orbital guide ellipses
    g.lineStyle(1, 0x5ee6ff, 0.16);
    g.strokeEllipse(
      this.centerX,
      this.centerY,
      this.engine.planets[0].semiMajorAu * this.orbitScaleX * 2,
      this.engine.planets[0].inclinationY * this.orbitScaleY * 2,
    );

    if (this.engine.planets[1].unlocked) {
      g.lineStyle(1, 0x34d399, 0.16);
      g.strokeEllipse(
        this.centerX,
        this.centerY,
        this.engine.planets[1].semiMajorAu * this.orbitScaleX * 2,
        this.engine.planets[1].inclinationY * this.orbitScaleY * 2,
      );
    }

    g.lineStyle(1.2, 0xffbe5c, 0.2);
    g.strokeEllipse(
      this.centerX,
      this.centerY,
      this.engine.betaPicB.semiMajorX * this.orbitScaleX * 2,
      this.engine.betaPicB.tiltY * this.orbitScaleY * 2,
    );
  }

  private handleWorldClick(px: number, py: number): void {
    // 1. Check diving exocomets first (generous touch-friendly 46px hit radius)
    let bestCometId: string | null = null;
    let bestDist = 48;

    for (const c of this.engine.comets) {
      const pos = this.toScreen(c.x, c.y);
      const d = Phaser.Math.Distance.Between(px, py, pos.sx, pos.sy);
      // Prioritize unlogged transiting comets slightly
      const priorityBias = c.dipTriggered && !c.logged ? -12 : 0;
      if (d + priorityBias < bestDist) {
        bestDist = d + priorityBias;
        bestCometId = c.id;
      }
    }

    if (bestCometId) {
      this.onCometSelected(bestCometId);
      return;
    }

    // 2. Check Beta Pictoris b click to trigger Shepherd Pulse
    const bPos = this.toScreen(this.engine.betaPicB.x, this.engine.betaPicB.y);
    const bDist = Phaser.Math.Distance.Between(px, py, bPos.sx, bPos.sy);
    if (bDist <= 46) {
      this.onShepherdClicked();
    }
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.engine.step(dt);
    this.renderSystem();
  }

  renderSystem(): void {
    const simT = this.engine.simTime;

    // Redraw subtle orbit rings if Pic-2 just unlocked
    if (this.engine.planets[1].unlocked && !this.pic2Dry.visible) {
      this.pic2Dry.setVisible(true);
      this.pic2Hydrated.setVisible(true);
      this.pic2Label.setVisible(true);
      this.drawDebrisDiskBackdrop();
    }

    // 1. Star corona pulse (smooth additive radial halo)
    const pulse = 1 + Math.sin(simT * 2.4) * 0.055;
    this.starCorona.setPosition(this.centerX, this.centerY).setScale(0.95 * this.unitScale * pulse);
    this.starSprite.rotation = simT * 0.04;

    // 2. Render debris disk motes split by depth (behind star vs in front)
    const backG = this.backMotesGraphics;
    const frontG = this.frontMotesGraphics;
    backG.clear();
    frontG.clear();

    for (const m of this.engine.debrisMotes) {
      const nx = Math.cos(m.angle) * m.radiusX;
      const ny = Math.sin(m.angle) * m.tiltY;
      const nz = Math.sin(m.angle);
      const { sx, sy } = this.toScreen(nx, ny);
      const targetG = nz >= 0 ? frontG : backG;
      targetG.fillStyle(m.tint, m.alpha * (nz >= 0 ? 1.0 : 0.55));
      targetG.fillCircle(sx, sy, m.size * this.unitScale);
    }

    // 3. Position Beta Pictoris b with depth sorting
    const b = this.engine.betaPicB;
    const bPos = this.toScreen(b.x, b.y);
    const bDepth = b.z >= 0 ? 15 : 6;
    const bDepthScale = (0.21 + b.z * 0.025) * this.unitScale;
    this.betaPicBSprite.setPosition(bPos.sx, bPos.sy).setDepth(bDepth).setScale(bDepthScale);
    this.betaPicBLabel.setPosition(bPos.sx, bPos.sy + 30 * this.unitScale);

    // 4. Position Inner Rocky Worlds (Pic-1 & Pic-2) + Hydration blend
    const p1 = this.engine.planets[0];
    const p1Pos = this.toScreen(p1.x, p1.y);
    const p1Depth = p1.z >= 0 ? 13 : 7;
    this.pic1Dry.setPosition(p1Pos.sx, p1Pos.sy).setDepth(p1Depth);
    this.pic1Hydrated
      .setPosition(p1Pos.sx, p1Pos.sy)
      .setDepth(p1Depth + 0.5)
      .setAlpha(p1.hydration / 100);
    this.pic1Label.setPosition(p1Pos.sx, p1Pos.sy + 19 * this.unitScale);

    const p2 = this.engine.planets[1];
    if (p2.unlocked) {
      const p2Pos = this.toScreen(p2.x, p2.y);
      const p2Depth = p2.z >= 0 ? 13 : 7;
      this.pic2Dry.setPosition(p2Pos.sx, p2Pos.sy).setDepth(p2Depth);
      this.pic2Hydrated
        .setPosition(p2Pos.sx, p2Pos.sy)
        .setDepth(p2Depth + 0.5)
        .setAlpha(p2.hydration / 100);
      this.pic2Label.setPosition(p2Pos.sx, p2Pos.sy + 20 * this.unitScale);
    }

    // 5. Render diving exocomets + dynamic evaporating tails + target reticles
    const tails = this.tailGraphics;
    const fx = this.fxGraphics;
    tails.clear();
    fx.clear();

    // Ready-to-pulse golden resonance ring around Beta Pictoris b
    if (this.engine.screen === 'playing' && this.engine.shepherdCharge >= 0.99) {
      const ringR = (31 + Math.sin(simT * 4) * 3) * this.unitScale;
      fx.lineStyle(1.8, 0xffbe5c, 0.55 + Math.sin(simT * 4) * 0.2);
      fx.strokeCircle(bPos.sx, bPos.sy, ringR);
    }

    // Expanding shepherd gravitational shockwaves
    for (const w of this.engine.shepherdWaves) {
      const wPos = this.toScreen(w.x, w.y);
      fx.lineStyle(2.5, 0xffbe5c, Math.max(0, w.alpha));
      fx.strokeEllipse(wPos.sx, wPos.sy, w.radius * this.orbitScaleX * 2, w.radius * this.orbitScaleY * 1.15);
    }

    // Ocean hydration aura around Pic-1 & Pic-2 when hydrated
    if (p1.hydration > 15) {
      fx.lineStyle(1.5, 0x38bdf8, (p1.hydration / 100) * 0.55);
      fx.strokeCircle(p1Pos.sx, p1Pos.sy, 21 * this.unitScale);
    }
    if (p2.unlocked && p2.hydration > 15) {
      const p2Pos = this.toScreen(p2.x, p2.y);
      fx.lineStyle(1.5, 0x34d399, (p2.hydration / 100) * 0.55);
      fx.strokeCircle(p2Pos.sx, p2Pos.sy, 22 * this.unitScale);
    }

    const activeCometIds = new Set<string>();
    const selectedDip = this.engine.dips.find((d) => d.id === this.engine.selectedDipId);

    for (const c of this.engine.comets) {
      activeCometIds.add(c.id);
      const pos = this.toScreen(c.x, c.y);

      let vis = this.cometVisuals.get(c.id);
      if (!vis) {
        const sprite = this.add.image(0, 0, 'comet_nucleus').setOrigin(0.5, 0.5);
        const label = this.add
          .text(0, -18, c.label, {
            fontFamily: 'Space Mono, monospace',
            fontSize: '10px',
            color: '#e0f7ff',
            backgroundColor: 'rgba(6, 18, 42, 0.72)',
            padding: { x: 4, y: 1 },
          })
          .setOrigin(0.5, 1);
        const container = this.add.container(pos.sx, pos.sy, [sprite, label]).setDepth(19);
        vis = { container, sprite, label };
        this.cometVisuals.set(c.id, vis);
      }

      const cometScale = (0.068 + c.evaporation * 0.028) * this.unitScale;
      vis.container.setPosition(pos.sx, pos.sy).setDepth(c.z >= 0 ? 19 : 8);
      vis.sprite.setScale(cometScale);
      vis.sprite.rotation += 0.025;
      vis.label.setVisible(this.engine.screen === 'playing' && (c.dipTriggered || c.logged));
      vis.label.setColor(c.logged ? '#34d399' : '#7dd3fc');

      // Draw luminous evaporating cometary tail (pointing away from star + trailing motion)
      const dxStar = pos.sx - this.centerX;
      const dyStar = pos.sy - this.centerY;
      const distStar = Math.max(18, Math.hypot(dxStar, dyStar));
      const awayX = dxStar / distStar;
      const awayY = dyStar / distStar;
      // Blend radial anti-solar ion tail with orbital dust trail
      const trailX = awayX * 0.55 - c.direction * 0.65;
      const trailY = awayY * 0.55 - c.tiltY * 0.5;
      const trailLen = (26 + c.evaporation * 95) * this.unitScale;
      const normT = Math.max(0.01, Math.hypot(trailX, trailY));
      const ux = trailX / normT;
      const uy = trailY / normT;
      const px = -uy;
      const py = ux;

      // Outer Calcium II violet-cyan ion tail
      const tailAlpha = 0.14 + c.evaporation * 0.34;
      tails.fillStyle(0x38bdf8, tailAlpha * 0.55);
      tails.fillTriangle(
        pos.sx + px * 4,
        pos.sy + py * 4,
        pos.sx - px * 4,
        pos.sy - py * 4,
        pos.sx + ux * trailLen * 1.25,
        pos.sy + uy * trailLen * 1.25,
      );

      // Inner bright icy-white coma tail
      tails.fillStyle(0xe0f7ff, tailAlpha * 0.85);
      tails.fillTriangle(
        pos.sx + px * 2.2,
        pos.sy + py * 2.2,
        pos.sx - px * 2.2,
        pos.sy - py * 2.2,
        pos.sx + ux * trailLen * 0.72,
        pos.sy + uy * trailLen * 0.72,
      );

      // Redshifted Calcium II tint near perihelion
      if (c.evaporation > 0.45 && c.willTransit) {
        tails.fillStyle(0xc084fc, (c.evaporation - 0.45) * 0.45);
        tails.fillCircle(pos.sx + ux * 12, pos.sy + uy * 12, (8 + c.evaporation * 8) * this.unitScale);
      }

      // Highlight reticle for active transiting comets
      if (this.engine.screen === 'playing' && c.dipTriggered && !c.logged) {
        const isSelectedMatch = selectedDip?.cometId === c.id;
        const r = (isSelectedMatch ? 24 : 18) * this.unitScale + Math.sin(simT * 7) * 3;
        const color = isSelectedMatch ? 0xffbe5c : 0x5ee6ff;
        fx.lineStyle(isSelectedMatch ? 2.6 : 1.8, color, isSelectedMatch ? 0.95 : 0.72);
        fx.strokeCircle(pos.sx, pos.sy, r);
      }
    }

    // Remove visuals for comets that left the system
    for (const [id, vis] of this.cometVisuals.entries()) {
      if (!activeCometIds.has(id)) {
        vis.container.destroy(true);
        this.cometVisuals.delete(id);
      }
    }

    // 6. Render H2O water delivery arcs flying to the target rocky world
    for (const arc of this.engine.waterArcs) {
      const target = this.engine.planets.find((p) => p.id === arc.targetPlanetId);
      if (!target) continue;
      const start = this.toScreen(arc.fromX, arc.fromY);
      const end = this.toScreen(target.x, target.y);
      const t = arc.progress;
      const ctrlX = (start.sx + end.sx) * 0.5;
      const ctrlY = Math.min(start.sy, end.sy) - 65 * this.unitScale;

      // Quadratic Bezier point
      const omt = 1 - t;
      const bx = omt * omt * start.sx + 2 * omt * t * ctrlX + t * t * end.sx;
      const by = omt * omt * start.sy + 2 * omt * t * ctrlY + t * t * end.sy;

      fx.fillStyle(0x38bdf8, 0.95);
      fx.fillCircle(bx, by, 6 * this.unitScale);
      fx.fillStyle(0xe0f7ff, 0.9);
      fx.fillCircle(bx, by, 3 * this.unitScale);

      // Subtle trailing droplets
      for (let k = 1; k <= 3; k++) {
        const kt = Math.max(0, t - k * 0.06);
        const komt = 1 - kt;
        const kx = komt * komt * start.sx + 2 * komt * kt * ctrlX + kt * kt * end.sx;
        const ky = komt * komt * start.sy + 2 * komt * kt * ctrlY + kt * kt * end.sy;
        fx.fillStyle(0x7dd3fc, 0.6 - k * 0.14);
        fx.fillCircle(kx, ky, (4.5 - k * 0.8) * this.unitScale);
      }
    }
  }
}
