import Phaser from 'phaser';
import { getMaxDepthKm, measureIceBarrier, sampleAtDepth } from '../science';
import { DepthSample, PlanetaryParams, ToolId } from '../types';

export interface OceanSceneCallbacks {
  onTelemetry: (sample: DepthSample, probeX: number, probeY: number) => void;
  onCollectPhosphorus: (depthKm: number) => void;
  onPhaseChanged: (phase: DepthSample['phase'], depthKm: number) => void;
  onReady: () => void;
}

interface FloatingParticle {
  xFrac: number;
  yFrac: number;
  speedY: number;
  driftPhase: number;
  radius: number;
  color: number;
  alpha: number;
}

interface PhosphorusCollectible {
  id: number;
  sprite: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Arc;
  depthFrac: number;
  xFrac: number;
  collected: boolean;
  bobPhase: number;
  revealed: boolean;
}

interface SonarRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: number;
}

export class OceanScene extends Phaser.Scene {
  private callbacks!: OceanSceneCallbacks;
  private params: PlanetaryParams = {
    waterMassPct: 10.0,
    heatFlux: 1.0,
    convectionActive: false,
  };

  private depthKm = 18;
  private targetDepthKm: number | null = null;
  private probeOffsetX = 0; // -1 to 1
  private diveInput = 0; // -1 up, 0 idle, +1 down
  private externalDiveInput = 0; // from on-screen buttons
  private paused = false;
  private simTime = 0;
  private lastPhase: DepthSample['phase'] = 'Liquid Water';

  // Visual layers
  private bgGraphics!: Phaser.GameObjects.Graphics;
  private backdropImage!: Phaser.GameObjects.Image;
  private latticeGraphics!: Phaser.GameObjects.Graphics;
  private iceClusters: Phaser.GameObjects.Image[] = [];
  private vents: Phaser.GameObjects.Image[] = [];
  private collectibles: PhosphorusCollectible[] = [];
  private probe!: Phaser.GameObjects.Image;
  private probeLight!: Phaser.GameObjects.Graphics;
  private vfxGraphics!: Phaser.GameObjects.Graphics;
  private rulerGraphics!: Phaser.GameObjects.Graphics;
  private rulerLabels: Phaser.GameObjects.Text[] = [];
  private zoneBannerText!: Phaser.GameObjects.Text;

  private particles: FloatingParticle[] = [];
  private plumeParticles: FloatingParticle[] = [];
  private sonarRings: SonarRing[] = [];
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyW?: Phaser.Input.Keyboard.Key;
  private keyS?: Phaser.Input.Keyboard.Key;
  private keyA?: Phaser.Input.Keyboard.Key;
  private keyD?: Phaser.Input.Keyboard.Key;
  private pointerDragging = false;
  private dragStartY = 0;
  private dragStartDepth = 0;

  constructor() {
    super('OceanScene');
  }

  setCallbacks(cb: OceanSceneCallbacks): void {
    this.callbacks = cb;
  }

  preload(): void {
    this.load.image('backdrop', 'assets/backgrounds/abyssal_backdrop.png');
    this.load.image('probe', 'assets/sprites/probe.png');
    this.load.image('ice_vii', 'assets/sprites/ice_vii_cluster.png');
    this.load.image('vent', 'assets/sprites/hydrothermal_vent.png');
    this.load.image('phosphorus', 'assets/sprites/phosphorus_node.png');
  }

  create(): void {
    this.simTime = 0;
    this.paused = false;
    this.pointerDragging = false;
    this.dragStartY = 0;
    this.dragStartDepth = 0;
    this.sonarRings = [];
    this.iceClusters = [];
    this.vents = [];
    this.collectibles = [];
    this.rulerLabels = [];

    // 1. Dynamic sapphire-depth-gradient background graphics
    this.bgGraphics = this.add.graphics().setDepth(0);

    // 2. Luminous sunlit surface backdrop blended at upper ocean
    this.backdropImage = this.add.image(0, 0, 'backdrop').setOrigin(0.5, 0).setDepth(1).setAlpha(0.68);

    // 3. Exotic cubic Ice VII geometric lattice & hydrothermal convection veins
    this.latticeGraphics = this.add.graphics().setDepth(2);

    // 4. Exotic Ice VII crystal clusters along the high-pressure seafloor mantle
    for (let i = 0; i < 6; i++) {
      const crystal = this.add
        .image(0, 0, 'ice_vii')
        .setOrigin(0.5, 1)
        .setDepth(4)
        .setAlpha(0.92);
      if (i % 2 === 1) crystal.setFlipX(true);
      this.iceClusters.push(crystal);
    }

    // 5. Hydrothermal vents anchored at the rocky core boundary
    for (let i = 0; i < 3; i++) {
      const vent = this.add
        .image(0, 0, 'vent')
        .setOrigin(0.5, 1)
        .setDepth(5);
      if (i === 1) vent.setFlipX(true);
      this.vents.push(vent);
    }

    // 6. Collectible Phosphorus mineral nodes scattered across ocean depths
    const nodeSpecs = [
      { depthFrac: 0.14, xFrac: 0.36 },
      { depthFrac: 0.28, xFrac: 0.56 },
      { depthFrac: 0.44, xFrac: 0.42 },
      { depthFrac: 0.62, xFrac: 0.54 },
      { depthFrac: 0.78, xFrac: 0.39 },
      { depthFrac: 0.91, xFrac: 0.50 },
    ];
    nodeSpecs.forEach((spec, idx) => {
      const glow = this.add.circle(0, 0, 26, 0x34d399, 0.24).setDepth(6);
      const sprite = this.add.image(0, 0, 'phosphorus').setDepth(7).setScale(0.24);
      this.collectibles.push({
        id: idx,
        sprite,
        glow,
        depthFrac: spec.depthFrac,
        xFrac: spec.xFrac,
        collected: false,
        bobPhase: idx * 1.15,
        revealed: idx < 4,
      });
    });

    // 7. Probe volumetric floodlight + Probe sprite
    this.probeLight = this.add.graphics().setDepth(8);
    this.probe = this.add.image(0, 0, 'probe').setDepth(9).setScale(0.25);

    // 8. Particles & sonar rings VFX layer
    this.vfxGraphics = this.add.graphics().setDepth(10);

    // 9. Depth ruler & phase boundary callouts
    this.rulerGraphics = this.add.graphics().setDepth(11);
    for (let i = 0; i < 6; i++) {
      const label = this.add
        .text(14, 0, '', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '11px',
          color: '#93c5fd',
          stroke: '#020b18',
          strokeThickness: 3,
        })
        .setDepth(12);
      this.rulerLabels.push(label);
    }

    this.zoneBannerText = this.add
      .text(0, 0, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#bae6fd',
        stroke: '#020b18',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(12);

    // Seed bioluminescent & hydrothermal particles
    this.particles = Array.from({ length: 48 }, () => ({
      xFrac: Math.random(),
      yFrac: Math.random(),
      speedY: -0.008 - Math.random() * 0.018,
      driftPhase: Math.random() * Math.PI * 2,
      radius: 1.4 + Math.random() * 2.6,
      color: Math.random() > 0.35 ? 0x38bdf8 : 0x34d399,
      alpha: 0.25 + Math.random() * 0.55,
    }));

    this.plumeParticles = Array.from({ length: 34 }, () => ({
      xFrac: 0.26 + Math.random() * 0.44,
      yFrac: Math.random(),
      speedY: -0.055 - Math.random() * 0.06,
      driftPhase: Math.random() * Math.PI * 2,
      radius: 2.0 + Math.random() * 3.5,
      color: Math.random() > 0.4 ? 0xfbbf24 : 0x2dd4bf,
      alpha: 0.35 + Math.random() * 0.45,
    }));

    // Keyboard input
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keyW = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
      this.keyS = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
      this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
      this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    }

    // Direct touch/mouse vertical drag on canvas to dive/ascend naturally
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.pointerDragging = true;
      this.dragStartY = pointer.y;
      this.dragStartDepth = this.depthKm;
      this.targetDepthKm = null;
    });
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.pointerDragging || this.paused) return;
      const dy = pointer.y - this.dragStartY;
      const maxD = getMaxDepthKm(this.params.waterMassPct);
      const kmPerPx = maxD / Math.max(260, this.scale.height * 0.72);
      this.depthKm = Phaser.Math.Clamp(this.dragStartDepth + dy * kmPerPx, 0, maxD);
    });
    this.input.on('pointerup', () => {
      this.pointerDragging = false;
    });

    // Responsive resize handler (cleaned up on shutdown!)
    const onResize = () => this.layoutAndDraw();
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });

    this.layoutAndDraw();
    this.callbacks?.onReady();
  }

  setParams(next: PlanetaryParams): void {
    this.params = { ...next };
    const maxD = getMaxDepthKm(this.params.waterMassPct);
    this.depthKm = Phaser.Math.Clamp(this.depthKm, 0, maxD);
    this.layoutAndDraw();
  }

  setDepth(km: number): void {
    const maxD = getMaxDepthKm(this.params.waterMassPct);
    this.depthKm = Phaser.Math.Clamp(km, 0, maxD);
    this.targetDepthKm = null;
  }

  getDepth(): number {
    return this.depthKm;
  }

  setExternalDiveInput(dir: number): void {
    this.externalDiveInput = dir;
  }

  setPaused(p: boolean): void {
    this.paused = p;
  }

  triggerToolEffect(tool: ToolId): void {
    const colorMap: Record<ToolId, number> = {
      pt_probe: 0x38f8ff,
      seismic_scanner: 0x60a5fa,
      plume_sampler: 0xfbbf24,
      convection_modeler: 0x34d399,
    };
    this.sonarRings.push({
      x: this.probe.x,
      y: this.probe.y,
      radius: 18,
      maxRadius: tool === 'seismic_scanner' ? 320 : 190,
      alpha: 0.95,
      color: colorMap[tool],
    });

    if (tool === 'seismic_scanner') {
      // Reveal all deep phosphorus pockets!
      for (const item of this.collectibles) {
        item.revealed = true;
      }
    }
  }

  resetCollectibles(): void {
    for (let i = 0; i < this.collectibles.length; i++) {
      this.collectibles[i].collected = false;
      this.collectibles[i].revealed = i < 4;
    }
  }

  update(_time: number, deltaMs: number): void {
    const dt = Math.min(0.05, deltaMs / 1000);
    this.simStep(dt);
  }

  simStep(dt: number): void {
    this.simTime += dt;
    const maxD = getMaxDepthKm(this.params.waterMassPct);

    if (!this.paused) {
      let vertical = this.externalDiveInput;
      let horiz = 0;

      if (this.cursors?.up.isDown || this.keyW?.isDown) vertical -= 1;
      if (this.cursors?.down.isDown || this.keyS?.isDown) vertical += 1;
      if (this.cursors?.left.isDown || this.keyA?.isDown) horiz -= 1;
      if (this.cursors?.right.isDown || this.keyD?.isDown) horiz += 1;

      // Hardware gamepad support
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (pad) {
        if (Math.abs(pad.axes[1]) > 0.2) vertical += pad.axes[1];
        if (Math.abs(pad.axes[0]) > 0.2) horiz += pad.axes[0];
      }

      this.diveInput = Phaser.Math.Clamp(vertical, -1, 1);
      const speedKmPerSec = Math.max(24, maxD * 0.24);
      if (Math.abs(this.diveInput) > 0.05) {
        this.targetDepthKm = null;
        this.depthKm = Phaser.Math.Clamp(this.depthKm + this.diveInput * speedKmPerSec * dt, 0, maxD);
      } else if (this.targetDepthKm !== null) {
        const diff = this.targetDepthKm - this.depthKm;
        this.depthKm += diff * Math.min(1, dt * 5);
        if (Math.abs(diff) < 0.5) this.targetDepthKm = null;
      }

      if (Math.abs(horiz) > 0.05) {
        this.probeOffsetX = Phaser.Math.Clamp(this.probeOffsetX + horiz * 1.15 * dt, -0.75, 0.75);
        this.probe.setFlipX(horiz < 0);
      }
    }

    // Update particles
    for (const p of this.particles) {
      p.yFrac += p.speedY * dt;
      if (p.yFrac < 0) p.yFrac += 1;
    }
    const plumeBoost = this.params.convectionActive ? 1.85 : this.params.heatFlux;
    for (const p of this.plumeParticles) {
      p.yFrac += p.speedY * plumeBoost * dt;
      if (p.yFrac < 0) {
        p.yFrac = 1;
        p.xFrac = 0.26 + Math.random() * 0.44;
      }
    }

    // Update sonar rings
    for (let i = this.sonarRings.length - 1; i >= 0; i--) {
      const r = this.sonarRings[i];
      r.radius += 260 * dt;
      r.alpha = Math.max(0, 1 - r.radius / r.maxRadius);
      if (r.radius >= r.maxRadius) {
        this.sonarRings.splice(i, 1);
      }
    }

    this.layoutAndDraw();

    // Check collectible proximity
    for (const item of this.collectibles) {
      if (item.collected || !item.revealed) continue;
      const dist = Phaser.Math.Distance.Between(this.probe.x, this.probe.y, item.sprite.x, item.sprite.y);
      if (dist < 56) {
        item.collected = true;
        this.sonarRings.push({
          x: item.sprite.x,
          y: item.sprite.y,
          radius: 10,
          maxRadius: 95,
          alpha: 0.9,
          color: 0x34d399,
        });
        this.callbacks?.onCollectPhosphorus(this.depthKm);
      }
    }

    // Emit telemetry
    const sample = sampleAtDepth(this.depthKm, this.params);
    if (sample.phase !== this.lastPhase) {
      this.lastPhase = sample.phase;
      this.callbacks?.onPhaseChanged(sample.phase, this.depthKm);
    }
    this.callbacks?.onTelemetry(sample, this.probe.x, this.probe.y);
  }

  private layoutAndDraw(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    if (w <= 0 || h <= 0) return;

    // Reserve right deck space on desktop so the probe & ocean column stay centered in the visible playfield
    const isDesktop = w >= 860;
    const playLeft = isDesktop ? 52 : 34;
    const playRight = isDesktop ? w - 332 : w - 16;
    const playCenterX = (playLeft + playRight) * 0.5;
    const playW = Math.max(220, playRight - playLeft);

    const topMargin = isDesktop ? 98 : 84;
    const bottomMargin = isDesktop ? 92 : 126;
    const colH = Math.max(220, h - topMargin - bottomMargin);

    const maxD = getMaxDepthKm(this.params.waterMassPct);
    const { iceTopKm, iceThicknessKm } = measureIceBarrier(this.params);
    const depthFrac = maxD > 0 ? this.depthKm / maxD : 0;

    // 1. Draw deep sapphire vertical ocean gradient
    this.bgGraphics.clear();
    const bands = 24;
    for (let i = 0; i < bands; i++) {
      const t0 = i / bands;
      const y0 = (i / bands) * h;
      const bh = Math.ceil(h / bands) + 1;
      // Blend sunlit cerulean -> twilight sapphire -> abyssal indigo -> deep obsidian blue
      const r = Math.round(Phaser.Math.Linear(8, 3, t0));
      const g = Math.round(Phaser.Math.Linear(76, 14, Math.pow(t0, 0.72)));
      const b = Math.round(Phaser.Math.Linear(145, 42, Math.pow(t0, 0.85)));
      const color = (r << 16) | (g << 8) | b;
      this.bgGraphics.fillStyle(color, 1);
      this.bgGraphics.fillRect(0, y0, w, bh);
    }

    // 2. Position sunlit surface backdrop at top, gently parallaxed with depth
    const bgScale = Math.max(w / 2048, (h * 0.58) / 1024);
    this.backdropImage
      .setPosition(w * 0.5, -depthFrac * h * 0.18)
      .setScale(bgScale)
      .setAlpha(Math.max(0.16, 0.72 - depthFrac * 0.45));

    // 3. Ice VII seafloor mantle zone & rocky core boundary
    const iceTopY = topMargin + (iceTopKm / Math.max(1, maxD)) * colH;
    const coreY = topMargin + colH;

    this.latticeGraphics.clear();
    if (iceThicknessKm > 5) {
      // Shimmering translucent Ice VII sapphire crystal band
      this.latticeGraphics.fillStyle(0x1e40af, 0.24);
      this.latticeGraphics.fillRect(0, iceTopY, w, Math.max(0, coreY - iceTopY));

      // Geometric cubic Ice VII lattice lines
      const step = 44;
      this.latticeGraphics.lineStyle(1, 0x38bdf8, 0.16 + 0.06 * Math.sin(this.simTime * 2));
      for (let y = iceTopY; y < coreY; y += step) {
        this.latticeGraphics.beginPath();
        this.latticeGraphics.moveTo(0, y);
        this.latticeGraphics.lineTo(w, y);
        this.latticeGraphics.strokePath();
      }
      for (let x = playLeft; x < playRight; x += step) {
        this.latticeGraphics.beginPath();
        this.latticeGraphics.moveTo(x, iceTopY);
        this.latticeGraphics.lineTo(x, coreY);
        this.latticeGraphics.strokePath();
      }

      // Glowing Ice VII boundary line
      this.latticeGraphics.lineStyle(2, 0x7dd3fc, 0.75);
      this.latticeGraphics.beginPath();
      this.latticeGraphics.moveTo(playLeft, iceTopY);
      this.latticeGraphics.lineTo(playRight, iceTopY);
      this.latticeGraphics.strokePath();
    }

    // Rocky planetary core floor
    this.latticeGraphics.fillStyle(0x1f141b, 0.92);
    this.latticeGraphics.fillRect(0, coreY, w, h - coreY);
    this.latticeGraphics.lineStyle(3, 0xf59e0b, 0.65);
    this.latticeGraphics.beginPath();
    this.latticeGraphics.moveTo(0, coreY);
    this.latticeGraphics.lineTo(w, coreY);
    this.latticeGraphics.strokePath();

    // Convection channels when Convection Modeler is active!
    if (this.params.convectionActive && iceThicknessKm > 5) {
      for (let c = 0; c < 3; c++) {
        const cx = playLeft + playW * (0.24 + c * 0.26);
        const wave = Math.sin(this.simTime * 2.2 + c) * 14;
        this.latticeGraphics.lineStyle(10, 0x34d399, 0.16);
        this.latticeGraphics.beginPath();
        this.latticeGraphics.moveTo(cx, coreY);
        this.latticeGraphics.lineTo(cx + wave, (coreY + iceTopY) * 0.5);
        this.latticeGraphics.lineTo(cx - wave * 0.6, iceTopY - 24);
        this.latticeGraphics.strokePath();

        this.latticeGraphics.lineStyle(3, 0x5eead4, 0.58);
        this.latticeGraphics.beginPath();
        this.latticeGraphics.moveTo(cx, coreY);
        this.latticeGraphics.lineTo(cx + wave, (coreY + iceTopY) * 0.5);
        this.latticeGraphics.lineTo(cx - wave * 0.6, iceTopY - 24);
        this.latticeGraphics.strokePath();
      }
    }

    // 4. Position Exotic Ice VII crystal formations
    const showIce = iceThicknessKm > 5;
    const iceScale = Phaser.Math.Clamp((coreY - iceTopY) / 420, 0.16, 0.42);
    this.iceClusters.forEach((crystal, idx) => {
      crystal.setVisible(showIce);
      if (!showIce) return;
      const xFrac = (idx + 0.5) / this.iceClusters.length;
      const cx = playLeft + playW * xFrac;
      crystal.setPosition(cx, coreY + 8);
      crystal.setScale(iceScale * (0.85 + (idx % 3) * 0.14));
      crystal.setAlpha(0.74 + 0.12 * Math.sin(this.simTime * 1.6 + idx));
    });

    // 5. Position Hydrothermal Vents on the rocky core
    const ventScale = isDesktop ? 0.26 : 0.20;
    this.vents.forEach((vent, idx) => {
      const cx = playLeft + playW * (0.24 + idx * 0.26);
      vent.setPosition(cx, coreY + 12);
      vent.setScale(ventScale * (0.9 + (idx % 2) * 0.15));
    });

    // 6. Position Collectible Phosphorus Nodes
    for (const item of this.collectibles) {
      const visible = !item.collected && item.revealed;
      item.sprite.setVisible(visible);
      item.glow.setVisible(visible);
      if (!visible) continue;
      const nx = playLeft + playW * item.xFrac;
      const ny = topMargin + item.depthFrac * colH + Math.sin(this.simTime * 2.4 + item.bobPhase) * 6;
      item.sprite.setPosition(nx, ny).setScale(isDesktop ? 0.22 : 0.18);
      item.glow.setPosition(nx, ny).setScale(0.9 + 0.18 * Math.sin(this.simTime * 3.2 + item.bobPhase));
    }

    // 7. Position Research Probe & volumetric floodlight
    const probeX = playCenterX + this.probeOffsetX * (playW * 0.34);
    const probeY = topMargin + depthFrac * colH + Math.sin(this.simTime * 2.8) * 3;
    const probeScale = isDesktop ? 0.23 : 0.19;
    this.probe.setPosition(probeX, probeY).setScale(probeScale);

    this.probeLight.clear();
    const dir = this.probe.flipX ? -1 : 1;
    const noseX = probeX + dir * 32;
    const noseY = probeY + 2;
    this.probeLight.fillStyle(0xfef08a, 0.13);
    this.probeLight.fillTriangle(
      noseX,
      noseY,
      noseX + dir * 165,
      noseY - 52,
      noseX + dir * 165,
      noseY + 52,
    );

    // 8. Draw bioluminescent particles, hydrothermal plumes & sonar rings
    this.vfxGraphics.clear();
    for (const p of this.particles) {
      const px = playLeft + p.xFrac * playW + Math.sin(this.simTime + p.driftPhase) * 8;
      const py = topMargin + p.yFrac * colH;
      this.vfxGraphics.fillStyle(p.color, p.alpha);
      this.vfxGraphics.fillCircle(px, py, p.radius);
    }

    // Rising hydrothermal mineral plumes
    const plumeTopY = this.params.convectionActive || !showIce ? topMargin + colH * 0.12 : iceTopY - 12;
    for (const p of this.plumeParticles) {
      const px = playLeft + p.xFrac * playW + Math.sin(this.simTime * 2.5 + p.driftPhase) * 10;
      const py = Phaser.Math.Linear(plumeTopY, coreY - 10, p.yFrac);
      const fade = Math.sin(p.yFrac * Math.PI);
      this.vfxGraphics.fillStyle(p.color, p.alpha * fade);
      this.vfxGraphics.fillCircle(px, py, p.radius);
    }

    for (const r of this.sonarRings) {
      this.vfxGraphics.lineStyle(2.5, r.color, r.alpha);
      this.vfxGraphics.strokeCircle(r.x, r.y, r.radius);
    }

    // 9. Depth ruler ticks along left margin
    this.rulerGraphics.clear();
    const rulerX = isDesktop ? 42 : 26;
    this.rulerGraphics.lineStyle(1.5, 0x38bdf8, 0.4);
    this.rulerGraphics.beginPath();
    this.rulerGraphics.moveTo(rulerX, topMargin);
    this.rulerGraphics.lineTo(rulerX, coreY);
    this.rulerGraphics.strokePath();

    for (let i = 0; i < this.rulerLabels.length; i++) {
      const frac = i / (this.rulerLabels.length - 1);
      const y = topMargin + frac * colH;
      const kmVal = Math.round(frac * maxD);
      this.rulerGraphics.lineStyle(1.5, 0x7dd3fc, 0.65);
      this.rulerGraphics.beginPath();
      this.rulerGraphics.moveTo(rulerX - 5, y);
      this.rulerGraphics.lineTo(rulerX + 5, y);
      this.rulerGraphics.strokePath();

      this.rulerLabels[i]
        .setPosition(6, y - 7)
        .setText(`${kmVal}km`)
        .setVisible(isDesktop || i % 2 === 0);
    }

    // Current zone callout floating subtly at top of playfield
    const sample = sampleAtDepth(this.depthKm, this.params);
    this.zoneBannerText
      .setPosition(playCenterX, topMargin - 16)
      .setText(`${sample.zoneName.toUpperCase()}  •  ${Math.round(sample.depthKm)} KM`);
  }
}
