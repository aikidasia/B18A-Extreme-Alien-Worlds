import { tempToStarColor } from './data';
import type { ClusterData, LeftMode, SimBody, StarNode } from './types';

export interface RadarCallbacks {
  onPlotStar: (star: StarNode) => void;
  onHoverStar: (star: StarNode | null) => void;
  onSimEvent: (label: string, isExchange: boolean) => void;
}

interface AmbientStar {
  rx: number;
  ry: number;
  size: number;
  alpha: number;
  twinklePhase: number;
  color: string;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

export class RadarCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: RadarCallbacks;

  private width = 400;
  private height = 400;
  private dpr = 1;

  private bgSapphire = new Image();
  private bgGlobular = new Image();
  private bgSapphireReady = false;
  private bgGlobularReady = false;

  private cluster: ClusterData | null = null;
  private stars: StarNode[] = [];
  private ambientStars: AmbientStar[] = [];
  private hoveredStarId: string | null = null;
  private selectedStarId: string | null = null;
  private mode: LeftMode = 'radar';

  private sweepAngle = 0;
  private time = 0;
  private isPointerDown = false;
  private shockwaves: Shockwave[] = [];

  // N-Body Star-Exchange Simulator State
  private simPreset: 'globular' | 'open' = 'globular';
  private simBodies: SimBody[] = [];
  private simNextId = 1;
  private simCooldown = 0;
  private dragStart: { x: number; y: number } | null = null;
  private dragCurrent: { x: number; y: number } | null = null;

  constructor(canvas: HTMLCanvasElement, callbacks: RadarCallbacks) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for radar canvas');
    this.ctx = ctx;
    this.callbacks = callbacks;

    this.bgSapphire.onload = () => {
      this.bgSapphireReady = true;
    };
    this.bgSapphire.src = 'assets/backgrounds/deep_space_sapphire.png';

    this.bgGlobular.onload = () => {
      this.bgGlobularReady = true;
    };
    this.bgGlobular.src = 'assets/backgrounds/deep_space_globular.png';

    this.bindEvents();
  }

  public resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = rect.width;
    this.height = rect.height;
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
  }

  public setCluster(cluster: ClusterData, stars: StarNode[]): void {
    this.cluster = cluster;
    this.stars = stars;
    this.hoveredStarId = null;
    this.selectedStarId = null;
    this.shockwaves = [];
    this.generateAmbientField(cluster);
    if (this.mode === 'sim') {
      this.resetSim(cluster.type === 'globular' ? 'globular' : 'open');
    }
  }

  public setMode(mode: LeftMode): void {
    this.mode = mode;
    if (mode === 'sim' && this.simBodies.length === 0) {
      const preset = this.cluster?.type === 'open' ? 'open' : 'globular';
      this.resetSim(preset);
    }
  }

  public setHoveredStarId(id: string | null): void {
    this.hoveredStarId = id;
  }

  public setSelectedStarId(id: string | null): void {
    this.selectedStarId = id;
  }

  public getSimPreset(): 'globular' | 'open' {
    return this.simPreset;
  }

  public resetSim(preset: 'globular' | 'open'): void {
    this.simPreset = preset;
    this.simBodies = [];
    this.simNextId = 1;
    this.simCooldown = 0;
    this.shockwaves = [];

    if (preset === 'globular') {
      // Tight central binary pair in a dense golden globular core
      this.simBodies.push(
        {
          id: this.simNextId++,
          x: -0.11,
          y: 0,
          vx: 0,
          vy: 0.48,
          mass: 1.5,
          radius: 7.5,
          color: '#ffd670',
          tag: 'binaryA',
          trail: [],
        },
        {
          id: this.simNextId++,
          x: 0.11,
          y: 0,
          vx: 0,
          vy: -0.48,
          mass: 1.5,
          radius: 7.5,
          color: '#ff9d52',
          tag: 'binaryB',
          trail: [],
        }
      );

      // Orbiting golden core hive stars
      const coreCount = 14;
      for (let i = 0; i < coreCount; i++) {
        const ang = (i / coreCount) * Math.PI * 2 + (i % 2) * 0.25;
        const r = 0.28 + (i % 5) * 0.11;
        const speed = Math.sqrt(0.32 / Math.max(0.18, r));
        this.simBodies.push({
          id: this.simNextId++,
          x: Math.cos(ang) * r,
          y: Math.sin(ang) * r,
          vx: -Math.sin(ang) * speed,
          vy: Math.cos(ang) * speed,
          mass: 0.45,
          radius: 4.2 + (i % 3) * 0.9,
          color: i % 4 === 0 ? '#ffe8a8' : '#ffc25c',
          tag: 'core',
          trail: [],
        });
      }
    } else {
      // Loose Open Cluster: sibling blue-white stars drifting gently apart
      const count = 14;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + 0.18;
        const r = 0.12 + (i % 4) * 0.12;
        const outward = 0.18 + (i % 3) * 0.06;
        this.simBodies.push({
          id: this.simNextId++,
          x: Math.cos(ang) * r,
          y: Math.sin(ang) * r,
          vx: Math.cos(ang) * outward - Math.sin(ang) * 0.08,
          vy: Math.sin(ang) * outward + Math.cos(ang) * 0.08,
          mass: 0.35,
          radius: 4.8 + (i % 3) * 1.1,
          color: i % 3 === 0 ? '#7cd4ff' : '#d2ecff',
          tag: 'core',
          trail: [],
        });
      }
    }
  }

  public launchIntruder(fromNormX?: number, fromNormY?: number, vx?: number, vy?: number): void {
    const startX = fromNormX ?? -0.82;
    const startY = fromNormY ?? -0.22;
    const velX = vx ?? 0.68;
    const velY = vy ?? 0.16;

    // Limit total bodies so sim stays silky smooth
    if (this.simBodies.length > 26) {
      const idx = this.simBodies.findIndex((b) => b.tag === 'intruder');
      if (idx >= 0) this.simBodies.splice(idx, 1);
    }

    this.simBodies.push({
      id: this.simNextId++,
      x: startX,
      y: startY,
      vx: velX,
      vy: velY,
      mass: 1.75,
      radius: 7.2,
      color: '#63d8ff',
      tag: 'intruder',
      trail: [],
    });

    this.addShockwave(startX, startY, '#63d8ff', 0.2);
  }

  private addShockwave(nx: number, ny: number, color: string, maxRadius = 0.35): void {
    this.shockwaves.push({
      x: nx,
      y: ny,
      radius: 0.02,
      maxRadius,
      alpha: 0.9,
      color,
    });
  }

  private generateAmbientField(cluster: ClusterData): void {
    this.ambientStars = [];
    const isGlob = cluster.type === 'globular';
    const count = isGlob ? 260 : 95;
    let s = cluster.seed * 7919;
    const rand = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };

    for (let i = 0; i < count; i++) {
      const ang = rand() * Math.PI * 2;
      const u = rand();
      const r = isGlob ? Math.pow(u, 2.2) * 0.92 : Math.sqrt(u) * 0.96;
      this.ambientStars.push({
        rx: Math.cos(ang) * r,
        ry: Math.sin(ang) * r,
        size: isGlob ? 0.7 + rand() * 1.9 : 0.6 + rand() * 1.6,
        alpha: 0.2 + rand() * 0.65,
        twinklePhase: rand() * Math.PI * 2,
        color: isGlob
          ? rand() > 0.2
            ? '#ffd98a'
            : '#fff4d4'
          : rand() > 0.3
            ? '#8cd8ff'
            : '#e6f5ff',
      });
    }
  }

  private getRadarGeometry(): { cx: number; cy: number; radius: number } {
    const cx = this.width * 0.5;
    const cy = this.mode === 'sim' ? this.height * 0.45 : this.height * 0.5;
    const pad = this.mode === 'sim' ? 42 : 24;
    const radius = Math.max(60, Math.min(this.width, this.height) * 0.47 - pad * 0.35);
    return { cx, cy, radius };
  }

  private clientToNorm(clientX: number, clientY: number): { nx: number; ny: number } {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const { cx, cy, radius } = this.getRadarGeometry();
    return {
      nx: (x - cx) / radius,
      ny: (y - cy) / radius,
    };
  }

  private findNearestStar(nx: number, ny: number, maxDistNorm = 0.14): StarNode | null {
    let best: StarNode | null = null;
    let bestD2 = maxDistNorm * maxDistNorm;
    for (const s of this.stars) {
      const dx = s.rx - nx;
      const dy = s.ry - ny;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestD2) {
        bestD2 = d2;
        best = s;
      }
    }
    return best;
  }

  private bindEvents(): void {
    this.canvas.addEventListener('pointerdown', (e) => {
      this.isPointerDown = true;
      const { nx, ny } = this.clientToNorm(e.clientX, e.clientY);

      if (this.mode === 'sim') {
        this.dragStart = { x: nx, y: ny };
        this.dragCurrent = { x: nx, y: ny };
        return;
      }

      const hit = this.findNearestStar(nx, ny, 0.16);
      if (hit) {
        this.hoveredStarId = hit.id;
        this.callbacks.onHoverStar(hit);
        if (!hit.plotted) {
          this.addShockwave(hit.rx, hit.ry, tempToStarColor(hit.tempK), 0.22);
          this.callbacks.onPlotStar(hit);
        }
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const { nx, ny } = this.clientToNorm(e.clientX, e.clientY);

      if (this.mode === 'sim') {
        if (this.isPointerDown && this.dragStart) {
          this.dragCurrent = { x: nx, y: ny };
        }
        return;
      }

      const hit = this.findNearestStar(nx, ny, 0.14);
      const nextId = hit ? hit.id : null;
      if (nextId !== this.hoveredStarId) {
        this.hoveredStarId = nextId;
        this.callbacks.onHoverStar(hit);
      }

      // Allow smooth swipe-to-scan while pointer is held down
      if (this.isPointerDown && hit && !hit.plotted) {
        this.addShockwave(hit.rx, hit.ry, tempToStarColor(hit.tempK), 0.2);
        this.callbacks.onPlotStar(hit);
      }
    });

    const endPointer = () => {
      if (this.mode === 'sim' && this.isPointerDown && this.dragStart && this.dragCurrent) {
        const dx = this.dragCurrent.x - this.dragStart.x;
        const dy = this.dragCurrent.y - this.dragStart.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.05) {
          this.launchIntruder(this.dragStart.x, this.dragStart.y, dx * 1.4, dy * 1.4);
        } else {
          // Aim gently toward center from tap location
          const mag = Math.max(0.1, Math.hypot(this.dragStart.x, this.dragStart.y));
          this.launchIntruder(
            this.dragStart.x,
            this.dragStart.y,
            (-this.dragStart.x / mag) * 0.65,
            (-this.dragStart.y / mag) * 0.65
          );
        }
      }
      this.isPointerDown = false;
      this.dragStart = null;
      this.dragCurrent = null;
    };

    window.addEventListener('pointerup', endPointer);
    this.canvas.addEventListener('pointerleave', () => {
      if (!this.isPointerDown) {
        this.hoveredStarId = null;
        this.callbacks.onHoverStar(null);
      }
    });
  }

  public update(dt: number): void {
    this.time += dt;
    this.sweepAngle = (this.sweepAngle + dt * 0.72) % (Math.PI * 2);

    // Update shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.radius += dt * 0.65;
      sw.alpha = Math.max(0, 1 - sw.radius / sw.maxRadius);
      if (sw.radius >= sw.maxRadius) {
        this.shockwaves.splice(i, 1);
      }
    }

    if (this.mode === 'sim') {
      this.stepNBody(dt);
    }
  }

  private stepNBody(dt: number): void {
    const substeps = 4;
    const h = Math.min(dt, 0.05) / substeps;
    const isGlob = this.simPreset === 'globular';
    const G = isGlob ? 0.095 : 0.008;
    const centralPull = isGlob ? 0.28 : 0.0;
    const softening = 0.0055;

    if (this.simCooldown > 0) this.simCooldown -= dt;

    for (let step = 0; step < substeps; step++) {
      const n = this.simBodies.length;
      for (let i = 0; i < n; i++) {
        const a = this.simBodies[i];
        let ax = -a.x * centralPull;
        let ay = -a.y * centralPull;

        for (let j = 0; j < n; j++) {
          if (i === j) continue;
          const b = this.simBodies[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist2 = dx * dx + dy * dy + softening;
          const invD = 1 / Math.sqrt(dist2);
          const f = (G * b.mass) / dist2;
          ax += dx * invD * f;
          ay += dy * invD * f;

          // Detect dramatic close encounter between intruder and binary pair
          if (
            isGlob &&
            this.simCooldown <= 0 &&
            a.tag === 'intruder' &&
            (b.tag === 'binaryA' || b.tag === 'binaryB') &&
            dist2 < 0.015
          ) {
            this.simCooldown = 2.4;
            // Energy kick simulating a star-exchange slingshot
            b.vx += (a.vx - b.vx) * 0.55;
            b.vy += (a.vy - b.vy) * 0.55;
            a.vx *= 0.48;
            a.vy *= 0.48;
            a.tag = 'binaryB';
            b.tag = 'core';
            this.addShockwave((a.x + b.x) * 0.5, (a.y + b.y) * 0.5, '#ffbe4d', 0.42);
            this.callbacks.onSimEvent('BINARY SWAP! Slingshot keeps core bound!', true);
          }
        }

        a.vx += ax * h;
        a.vy += ay * h;
      }

      for (const b of this.simBodies) {
        b.x += b.vx * h;
        b.y += b.vy * h;

        // Soft containment in globular core; open cluster stars freely disperse!
        const r = Math.hypot(b.x, b.y);
        if (isGlob && r > 1.15) {
          const pull = (r - 1.15) * 0.8;
          b.vx -= (b.x / r) * pull * h * 10;
          b.vy -= (b.y / r) * pull * h * 10;
        }
      }
    }

    // Record trails
    for (const b of this.simBodies) {
      b.trail.push({ x: b.x, y: b.y });
      const maxTrail = b.tag === 'core' ? 18 : 42;
      if (b.trail.length > maxTrail) b.trail.shift();
    }

    // Report dispersal in Open Cluster preset
    if (!isGlob && this.simCooldown <= 0) {
      const escaped = this.simBodies.filter((b) => Math.hypot(b.x, b.y) > 0.72).length;
      if (escaped >= 5) {
        this.simCooldown = 4.0;
        this.callbacks.onSimEvent('Open Cluster Dispersing! Weak gravity lets siblings drift away.', false);
      }
    }
  }

  public render(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);
    ctx.clearRect(0, 0, this.width, this.height);

    const isGlob =
      this.mode === 'sim'
        ? this.simPreset === 'globular'
        : this.cluster?.type === 'globular';

    // 1. Background image (sapphire Pleiades or golden globular)
    const bgImg = isGlob ? this.bgGlobular : this.bgSapphire;
    const bgReady = isGlob ? this.bgGlobularReady : this.bgSapphireReady;
    if (bgReady) {
      const scale = Math.max(this.width / bgImg.width, this.height / bgImg.height);
      const dw = bgImg.width * scale;
      const dh = bgImg.height * scale;
      ctx.globalAlpha = 0.72;
      ctx.drawImage(bgImg, (this.width - dw) * 0.5, (this.height - dh) * 0.5, dw, dh);
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = isGlob ? '#0c0905' : '#050c1b';
      ctx.fillRect(0, 0, this.width, this.height);
    }

    const { cx, cy, radius } = this.getRadarGeometry();

    // 2. Central glowing core aura (golden hive vs sapphire nebula)
    const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, radius * 0.95);
    if (isGlob) {
      aura.addColorStop(0, 'rgba(255, 212, 118, 0.34)');
      aura.addColorStop(0.35, 'rgba(255, 168, 66, 0.14)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    } else {
      aura.addColorStop(0, 'rgba(92, 198, 255, 0.22)');
      aura.addColorStop(0.45, 'rgba(42, 118, 224, 0.1)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    }
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.98, 0, Math.PI * 2);
    ctx.fill();

    // 3. Coordinate Radar Grid Rings & Crosshairs
    const gridColor = isGlob ? 'rgba(255, 200, 105, 0.22)' : 'rgba(95, 195, 255, 0.24)';
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;

    for (const frac of [0.33, 0.66, 1.0]) {
      ctx.beginPath();
      ctx.arc(cx, cy, radius * frac, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Crosshairs
    ctx.beginPath();
    ctx.moveTo(cx - radius, cy);
    ctx.lineTo(cx + radius, cy);
    ctx.moveTo(cx, cy - radius);
    ctx.lineTo(cx, cy + radius);
    ctx.stroke();

    // Distance ring labels
    ctx.fillStyle = isGlob ? 'rgba(255, 215, 145, 0.65)' : 'rgba(145, 212, 255, 0.65)';
    ctx.font = '700 10px SpaceMono, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(isGlob ? '10 ly' : '5 ly', cx + radius * 0.34, cy - 4);
    ctx.fillText(isGlob ? '25 ly' : '15 ly', cx + radius * 0.67, cy - 4);

    // 4. Ambient starfield
    for (const st of this.ambientStars) {
      const x = cx + st.rx * radius;
      const y = cy + st.ry * radius;
      const twinkle = 0.72 + 0.28 * Math.sin(this.time * 2.2 + st.twinklePhase);
      ctx.globalAlpha = st.alpha * twinkle;
      ctx.fillStyle = st.color;
      ctx.beginPath();
      ctx.arc(x, y, st.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (this.mode === 'radar') {
      this.renderRadarScan(ctx, cx, cy, radius, isGlob);
    } else {
      this.renderNBodySim(ctx, cx, cy, radius);
    }

    // 5. Shockwaves
    for (const sw of this.shockwaves) {
      ctx.save();
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = sw.alpha;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx + sw.x * radius, cy + sw.y * radius, sw.radius * radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  private renderRadarScan(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    isGlob: boolean
  ): void {
    // Rotating radar sweep wedge
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.sweepAngle);
    const sweepGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, radius);
    sweepGrad.addColorStop(0, isGlob ? 'rgba(255, 198, 92, 0.22)' : 'rgba(84, 206, 255, 0.24)');
    sweepGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = sweepGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius, -0.45, 0);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = isGlob ? 'rgba(255, 215, 128, 0.65)' : 'rgba(110, 220, 255, 0.72)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(radius, 0);
    ctx.stroke();
    ctx.restore();

    // Render scannable cluster stars
    for (const star of this.stars) {
      const x = cx + star.rx * radius;
      const y = cy + star.ry * radius;
      const color = tempToStarColor(star.tempK);
      const isHovered = star.id === this.hoveredStarId;
      const isSelected = star.id === this.selectedStarId;

      // Soft star halo
      const haloR = star.size * (star.plotted ? 3.2 : 2.6);
      const halo = ctx.createRadialGradient(x, y, 0.5, x, y, haloR);
      halo.addColorStop(0, color);
      halo.addColorStop(0.45, star.plotted ? `${color}88` : `${color}44`);
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(x, y, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Core star dot
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, Math.max(2.2, star.size * 0.55), 0, Math.PI * 2);
      ctx.fill();

      // Unplotted gentle pulsing beacon ring
      if (!star.plotted) {
        const pulse = 0.5 + 0.5 * Math.sin(this.time * 3.5 + star.rx * 8);
        ctx.strokeStyle = isGlob
          ? `rgba(255, 210, 110, ${0.3 + pulse * 0.45})`
          : `rgba(100, 215, 255, ${0.35 + pulse * 0.45})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(x, y, star.size + 4 + pulse * 3, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        // Plotted diamond check reticle
        ctx.strokeStyle = 'rgba(130, 240, 195, 0.75)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(x, y, star.size + 3.5, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Hover or Turnoff Selection Reticle
      if (isHovered || isSelected) {
        ctx.strokeStyle = isSelected ? '#52e3a4' : '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, star.size + 9, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = '700 11px SpaceMono, monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`${star.label} (${Math.round(star.tempK)}K)`, x + star.size + 12, y + 4);
      }
    }
  }

  private renderNBodySim(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number
  ): void {
    // Draw orbital trails
    for (const b of this.simBodies) {
      if (b.trail.length < 2) continue;
      ctx.save();
      ctx.strokeStyle = b.color;
      ctx.lineWidth = b.tag === 'core' ? 1.2 : 2.2;
      ctx.globalAlpha = b.tag === 'core' ? 0.35 : 0.7;
      ctx.beginPath();
      for (let i = 0; i < b.trail.length; i++) {
        const px = cx + b.trail[i].x * radius;
        const py = cy + b.trail[i].y * radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Draw bodies
    for (const b of this.simBodies) {
      const px = cx + b.x * radius;
      const py = cy + b.y * radius;

      const glow = ctx.createRadialGradient(px, py, 1, px, py, b.radius * 3.2);
      glow.addColorStop(0, b.color);
      glow.addColorStop(0.45, `${b.color}66`);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(px, py, b.radius * 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px, py, b.radius * 0.55, 0, Math.PI * 2);
      ctx.fill();

      if (b.tag === 'binaryA' || b.tag === 'binaryB' || b.tag === 'intruder') {
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(px, py, b.radius + 4, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Draw slingshot aim arrow when dragging
    if (this.dragStart && this.dragCurrent) {
      const x1 = cx + this.dragStart.x * radius;
      const y1 = cy + this.dragStart.y * radius;
      const x2 = cx + this.dragCurrent.x * radius;
      const y2 = cy + this.dragCurrent.y * radius;
      ctx.strokeStyle = '#63d8ff';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
}
