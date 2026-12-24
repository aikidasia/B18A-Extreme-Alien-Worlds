import {
  DiskSimulation,
  MAX_DISK_R,
  MIN_DISK_R,
  RING_BINS,
  binToRadius,
  planetGapHalfWidth,
  radiusToBin,
} from './simulation';
import type { Protoplanet } from './types';

interface BgStar {
  x: number;
  y: number;
  r: number;
  a: number;
  phase: number;
}

/** Authentic ALMA Band 6/7 millimeter-wave thermal amber-on-black color LUT */
function almaThermalColor(intensity: number): [number, number, number] {
  const t = Math.max(0, Math.min(1, intensity));
  if (t < 0.25) {
    const k = t / 0.25;
    return [Math.round(6 + 98 * k), Math.round(4 + 24 * k), Math.round(10 + 4 * k)];
  }
  if (t < 0.58) {
    const k = (t - 0.25) / 0.33;
    return [Math.round(104 + 128 * k), Math.round(28 + 84 * k), Math.round(14 + 10 * k)];
  }
  if (t < 0.85) {
    const k = (t - 0.58) / 0.27;
    return [Math.round(232 + 23 * k), Math.round(112 + 92 * k), Math.round(24 + 54 * k)];
  }
  const k = (t - 0.85) / 0.15;
  return [255, Math.round(204 + 44 * k), Math.round(78 + 135 * k)];
}

export class DiskRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private profileCanvas: HTMLCanvasElement;
  private profileCtx: CanvasRenderingContext2D;

  // Offscreen cached dust grain glow sprite & continuum disk buffer
  private dustSprite: HTMLCanvasElement;
  private continuumCanvas: HTMLCanvasElement;
  private continuumCtx: CanvasRenderingContext2D;
  private continuumSize = 360;

  private bgStars: BgStar[] = [];

  width = 1280;
  height = 720;
  dpr = 1;
  centerX = 640;
  centerY = 360;
  diskRadiusPx = 260;

  showTargetOverlay = true;
  selectedPlanetId: number | null = null;
  hoverRadiusNorm: number | null = null;

  constructor(canvas: HTMLCanvasElement, profileCanvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;

    this.profileCanvas = profileCanvas;
    const pCtx = profileCanvas.getContext('2d');
    if (!pCtx) throw new Error('Profile 2D context unavailable');
    this.profileCtx = pCtx;

    this.dustSprite = this.createDustGlowSprite();

    this.continuumCanvas = document.createElement('canvas');
    this.continuumCanvas.width = this.continuumSize;
    this.continuumCanvas.height = this.continuumSize;
    const cCtx = this.continuumCanvas.getContext('2d');
    if (!cCtx) throw new Error('Continuum 2D context unavailable');
    this.continuumCtx = cCtx;

    this.initBgStars();
    this.resize();
  }

  private createDustGlowSprite(): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = 16;
    c.height = 16;
    const g = c.getContext('2d')!;
    const grad = g.createRadialGradient(8, 8, 0.5, 8, 8, 8);
    grad.addColorStop(0, 'rgba(255, 226, 150, 0.95)');
    grad.addColorStop(0.4, 'rgba(255, 148, 38, 0.55)');
    grad.addColorStop(1, 'rgba(180, 62, 12, 0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 16, 16);
    return c;
  }

  private initBgStars(): void {
    let s = 918273;
    const rand = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
    this.bgStars = [];
    for (let i = 0; i < 110; i++) {
      this.bgStars.push({
        x: rand(),
        y: rand(),
        r: 0.5 + rand() * 1.3,
        a: 0.16 + rand() * 0.42,
        phase: rand() * Math.PI * 2,
      });
    }
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(320, Math.floor(rect.width || window.innerWidth));
    this.height = Math.max(240, Math.floor(rect.height || window.innerHeight));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);

    this.centerX = this.width * 0.5;
    // Slightly above vertical center on narrow mobile so bottom dock doesn't obscure disk
    const isNarrow = this.width < 680;
    this.centerY = isNarrow ? this.height * 0.44 : this.height * 0.50;

    const topReserve = isNarrow ? 116 : 96;
    const bottomReserve = isNarrow ? 168 : 112;
    const availH = Math.max(180, this.height - topReserve - bottomReserve);
    const availW = Math.max(220, this.width - 36);
    this.diskRadiusPx = Math.min(availW * 0.48, availH * 0.50, 340);
  }

  screenToDisk(clientX: number, clientY: number): { radiusNorm: number; angle: number; distPx: number } {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left - this.centerX;
    const y = clientY - rect.top - this.centerY;
    const distPx = Math.hypot(x, y);
    const radiusNorm = distPx / Math.max(1, this.diskRadiusPx);
    let angle = Math.atan2(y, x);
    if (angle < 0) angle += Math.PI * 2;
    return { radiusNorm, angle, distPx };
  }

  findPlanetAt(sim: DiskSimulation, clientX: number, clientY: number, hitPx = 28): Protoplanet | null {
    const rect = this.canvas.getBoundingClientRect();
    const mx = clientX - rect.left;
    const my = clientY - rect.top;
    let best: Protoplanet | null = null;
    let bestDist = hitPx;
    for (const p of sim.protoplanets) {
      const px = this.centerX + Math.cos(p.angle) * p.radiusNorm * this.diskRadiusPx;
      const py = this.centerY + Math.sin(p.angle) * p.radiusNorm * this.diskRadiusPx;
      const d = Math.hypot(mx - px, my - py);
      if (d < bestDist) {
        bestDist = d;
        best = p;
      }
    }
    return best;
  }

  render(sim: DiskSimulation): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Deep space obsidian backdrop
    ctx.fillStyle = '#040308';
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle cosmic vignette glow behind the disk
    const bgGrad = ctx.createRadialGradient(
      this.centerX,
      this.centerY,
      this.diskRadiusPx * 0.08,
      this.centerX,
      this.centerY,
      this.diskRadiusPx * 1.45,
    );
    bgGrad.addColorStop(0, 'rgba(92, 34, 8, 0.24)');
    bgGrad.addColorStop(0.65, 'rgba(26, 12, 6, 0.10)');
    bgGrad.addColorStop(1, 'rgba(4, 3, 8, 0)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    // 2. Distant starfield
    for (const st of this.bgStars) {
      const twinkle = 0.72 + 0.28 * Math.sin(sim.elapsed * 1.4 + st.phase);
      ctx.fillStyle = `rgba(235, 224, 210, ${(st.a * twinkle).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(st.x * this.width, st.y * this.height, st.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Faint ALMA interferometer calibration reticle
    this.drawInterferometerGrid(ctx, sim);

    // 4. Glowing ALMA millimeter-wave concentric dust continuum
    this.drawContinuumDisk(ctx, sim);

    // 5. Spiral density waves (Lindblad wakes trailing each protoplanet)
    this.drawSpiralDensityWaves(ctx, sim);

    // 6. Thousands of orbiting millimeter-wave dust grains
    this.drawDustParticles(ctx, sim);

    // 7. Dynamic Dust Storm Drift wave overlay (when active)
    if (sim.stormIntensity > 0.04) {
      this.drawDustStormOverlay(ctx, sim);
    }

    // 8. Cyan ALMA Target Scan overlay rings
    if (this.showTargetOverlay) {
      this.drawTargetOverlay(ctx, sim);
    }

    // 9. Hover placement orbital guide
    if (this.hoverRadiusNorm !== null && this.hoverRadiusNorm >= 0.14 && this.hoverRadiusNorm <= 0.89) {
      this.drawHoverGuide(ctx, sim, this.hoverRadiusNorm);
    }

    // 10. Central newborn star (HL Tauri / PDS 70)
    this.drawCentralStar(ctx, sim);

    // 11. Protoplanets & Circumplanetary Moon-Disks
    for (const p of sim.protoplanets) {
      this.drawProtoplanet(ctx, sim, p, p.id === this.selectedPlanetId);
    }

    ctx.restore();

    // 12. Live ALMA Radial Brightness Profile oscilloscope
    this.renderProfileChart(sim);
  }

  private drawInterferometerGrid(ctx: CanvasRenderingContext2D, sim: DiskSimulation): void {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 170, 70, 0.06)';
    ctx.lineWidth = 1;

    // Crosshair axes
    const extent = this.diskRadiusPx * 1.12;
    ctx.beginPath();
    ctx.moveTo(this.centerX - extent, this.centerY);
    ctx.lineTo(this.centerX + extent, this.centerY);
    ctx.moveTo(this.centerX, this.centerY - extent);
    ctx.lineTo(this.centerX, this.centerY + extent);
    ctx.stroke();

    // Outer calibration ring + subtle AU ticks
    ctx.beginPath();
    ctx.arc(this.centerX, this.centerY, this.diskRadiusPx * 1.03, 0, Math.PI * 2);
    ctx.stroke();

    ctx.font = '10px "Space Mono", monospace';
    ctx.fillStyle = 'rgba(190, 175, 165, 0.45)';
    ctx.textAlign = 'center';
    const outerAu = `${sim.mission.maxAu} AU`;
    ctx.fillText(outerAu, this.centerX, this.centerY - this.diskRadiusPx * 1.05 - 3);
    ctx.restore();
  }

  private drawContinuumDisk(ctx: CanvasRenderingContext2D, sim: DiskSimulation): void {
    const cCtx = this.continuumCtx;
    const S = this.continuumSize;
    const half = S * 0.5;
    cCtx.clearRect(0, 0, S, S);

    // Draw concentric glowing thermal rings from outer to inner
    const ringStepPx = ((MAX_DISK_R - MIN_DISK_R) * half) / (RING_BINS - 1);
    for (let i = RING_BINS - 1; i >= 0; i--) {
      const rNorm = binToRadius(i);
      const val = sim.currentProfile[i];
      if (val < 0.03) continue;

      const [r, g, b] = almaThermalColor(val * 0.96);
      const alpha = Math.min(0.92, Math.pow(val, 0.78) * 0.88);
      cCtx.strokeStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
      cCtx.lineWidth = Math.max(2.2, ringStepPx * 1.55);
      cCtx.beginPath();
      cCtx.arc(half, half, rNorm * half, 0, Math.PI * 2);
      cCtx.stroke();
    }

    // Composite smooth millimeter-wave continuum onto main canvas
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const drawSize = this.diskRadiusPx * 2;
    ctx.drawImage(
      this.continuumCanvas,
      this.centerX - this.diskRadiusPx,
      this.centerY - this.diskRadiusPx,
      drawSize,
      drawSize,
    );
    ctx.restore();
  }

  private drawSpiralDensityWaves(ctx: CanvasRenderingContext2D, sim: DiskSimulation): void {
    if (sim.protoplanets.length === 0) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (const p of sim.protoplanets) {
      const hw = planetGapHalfWidth(p);
      const strength = Math.min(0.44, 0.14 + 0.08 * Math.sqrt(p.massMj));
      const segments = 24;

      // Outer trailing spiral wake (rotates slower than planet -> trails behind)
      this.drawWakeArm(ctx, p.radiusNorm, p.angle, 1, hw, strength, segments);
      // Inner leading spiral wake (rotates faster than planet -> curves ahead)
      this.drawWakeArm(ctx, p.radiusNorm, p.angle, -1, hw, strength * 0.85, segments);
    }

    ctx.restore();
  }

  private drawWakeArm(
    ctx: CanvasRenderingContext2D,
    rp: number,
    angleP: number,
    dir: 1 | -1,
    hw: number,
    alpha: number,
    segments: number,
  ): void {
    const maxSpan = dir === 1 ? Math.min(0.28, MAX_DISK_R - rp - 0.03) : Math.min(0.22, rp - MIN_DISK_R - 0.03);
    if (maxSpan <= 0.03) return;

    ctx.beginPath();
    for (let s = 0; s <= segments; s++) {
      const u = s / segments;
      const r = rp + dir * (hw * 0.7 + u * maxSpan);
      // Keplerian shear twists the spiral wake gracefully
      const twist = -dir * Math.pow(u, 1.35) * 1.65;
      const theta = angleP + twist;
      const x = this.centerX + Math.cos(theta) * r * this.diskRadiusPx;
      const y = this.centerY + Math.sin(theta) * r * this.diskRadiusPx;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(255, 198, 92, ${alpha.toFixed(3)})`;
    ctx.lineWidth = Math.max(2.5, this.diskRadiusPx * 0.018);
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  private drawDustParticles(ctx: CanvasRenderingContext2D, sim: DiskSimulation): void {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const cx = this.centerX;
    const cy = this.centerY;
    const rad = this.diskRadiusPx;
    const sprite = this.dustSprite;

    for (let i = 0; i < sim.particles.length; i++) {
      const pt = sim.particles[i];
      const bin = radiusToBin(pt.r);
      const localDensity = sim.currentProfile[bin];
      if (localDensity < 0.07) continue;

      const x = cx + Math.cos(pt.theta) * pt.r * rad;
      const y = cy + Math.sin(pt.theta) * pt.r * rad;
      const sz = pt.size * (0.85 + 0.55 * localDensity) * 2.1;
      ctx.globalAlpha = Math.min(0.82, pt.brightness * localDensity * 0.72);
      ctx.drawImage(sprite, x - sz * 0.5, y - sz * 0.5, sz, sz);
    }

    ctx.restore();
  }

  private drawDustStormOverlay(ctx: CanvasRenderingContext2D, sim: DiskSimulation): void {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const waves = 4;
    for (let w = 0; w < waves; w++) {
      const phase = ((sim.elapsed * 0.28 + w / waves) % 1);
      const rNorm = MAX_DISK_R - phase * (MAX_DISK_R - MIN_DISK_R);
      const alpha = sim.stormIntensity * Math.sin(phase * Math.PI) * 0.24;
      ctx.strokeStyle = `rgba(255, 108, 48, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 5;
      ctx.setLineDash([16, 12]);
      ctx.beginPath();
      ctx.arc(this.centerX, this.centerY, rNorm * this.diskRadiusPx, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawTargetOverlay(ctx: CanvasRenderingContext2D, sim: DiskSimulation): void {
    ctx.save();
    ctx.strokeStyle = 'rgba(77, 232, 255, 0.58)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.font = '11px "Space Mono", monospace';
    ctx.fillStyle = 'rgba(135, 240, 255, 0.85)';
    ctx.textAlign = 'left';

    for (const gap of sim.mission.targetGaps) {
      const rPx = gap.radiusNorm * this.diskRadiusPx;
      ctx.beginPath();
      ctx.arc(this.centerX, this.centerY, rPx, 0, Math.PI * 2);
      ctx.stroke();

      // Label at 45° top-right on the target ring with dark contrast pill
      const lx = this.centerX + Math.cos(-0.68) * rPx + 6;
      const ly = this.centerY + Math.sin(-0.68) * rPx - 4;
      const tw = ctx.measureText(gap.auLabel).width;
      ctx.fillStyle = 'rgba(6, 5, 12, 0.78)';
      ctx.fillRect(lx - 4, ly - 11, tw + 8, 15);
      ctx.fillStyle = 'rgba(135, 240, 255, 0.96)';
      ctx.fillText(gap.auLabel, lx, ly);
    }
    ctx.restore();
  }

  private drawHoverGuide(ctx: CanvasRenderingContext2D, sim: DiskSimulation, rNorm: number): void {
    ctx.save();
    const rPx = rNorm * this.diskRadiusPx;
    ctx.strokeStyle = 'rgba(255, 224, 125, 0.42)';
    ctx.lineWidth = 1.25;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.arc(this.centerX, this.centerY, rPx, 0, Math.PI * 2);
    ctx.stroke();

    const au = (rNorm * sim.mission.maxAu).toFixed(1);
    ctx.font = '11px "Space Mono", monospace';
    ctx.fillStyle = 'rgba(255, 232, 160, 0.88)';
    ctx.textAlign = 'center';
    ctx.fillText(`${au} AU`, this.centerX, this.centerY - rPx - 6);
    ctx.restore();
  }

  private drawCentralStar(ctx: CanvasRenderingContext2D, sim: DiskSimulation): void {
    const pulse = 1 + 0.05 * Math.sin(sim.elapsed * 2.4);
    const starR = Math.max(9, this.diskRadiusPx * 0.055) * pulse;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const glow = ctx.createRadialGradient(
      this.centerX,
      this.centerY,
      starR * 0.15,
      this.centerX,
      this.centerY,
      starR * 3.8,
    );
    glow.addColorStop(0, 'rgba(255, 252, 238, 1)');
    glow.addColorStop(0.26, 'rgba(255, 212, 118, 0.9)');
    glow.addColorStop(0.58, 'rgba(255, 132, 32, 0.35)');
    glow.addColorStop(1, 'rgba(180, 56, 12, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(this.centerX, this.centerY, starR * 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawProtoplanet(
    ctx: CanvasRenderingContext2D,
    sim: DiskSimulation,
    p: Protoplanet,
    selected: boolean,
  ): void {
    const px = this.centerX + Math.cos(p.angle) * p.radiusNorm * this.diskRadiusPx;
    const py = this.centerY + Math.sin(p.angle) * p.radiusNorm * this.diskRadiusPx;
    const bodyR = Math.max(5.5, 5 + Math.pow(p.massMj, 0.38) * 3.0);

    ctx.save();

    // 1. Circumplanetary Moon-Disk (CPD) swirling around the protoplanet
    if (p.cpdProgress > 0.1) {
      const cpdOuter = bodyR * (1.8 + p.cpdProgress * 1.45);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(p.moonPhase * 0.45);
      ctx.globalCompositeOperation = 'lighter';

      const cpdGrad = ctx.createRadialGradient(0, 0, bodyR * 0.9, 0, 0, cpdOuter);
      cpdGrad.addColorStop(0, `rgba(255, 240, 185, ${(0.55 * p.cpdProgress).toFixed(3)})`);
      cpdGrad.addColorStop(0.55, `rgba(255, 168, 56, ${(0.48 * p.cpdProgress).toFixed(3)})`);
      cpdGrad.addColorStop(0.85, `rgba(77, 232, 255, ${(0.28 * p.cpdProgress).toFixed(3)})`);
      cpdGrad.addColorStop(1, 'rgba(77, 232, 255, 0)');
      ctx.fillStyle = cpdGrad;
      ctx.beginPath();
      ctx.arc(0, 0, cpdOuter, 0, Math.PI * 2);
      ctx.fill();

      // Tiny orbiting baby moons inside the CPD
      const moonCount = p.cpdProgress > 0.6 ? 3 : p.cpdProgress > 0.35 ? 2 : 1;
      for (let m = 0; m < moonCount; m++) {
        const mAngle = p.moonPhase * (1.2 + m * 0.5) + m * 2.1;
        const mDist = bodyR * (1.4 + m * 0.55);
        ctx.fillStyle = '#e8fbff';
        ctx.beginPath();
        ctx.arc(Math.cos(mAngle) * mDist, Math.sin(mAngle) * mDist, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 2. Protoplanet glowing core
    const coreGrad = ctx.createRadialGradient(px - bodyR * 0.25, py - bodyR * 0.25, 1, px, py, bodyR);
    coreGrad.addColorStop(0, '#fff9e6');
    coreGrad.addColorStop(0.55, '#ffba52');
    coreGrad.addColorStop(1, '#c95616');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(px, py, bodyR, 0, Math.PI * 2);
    ctx.fill();

    // 3. Selection reticle & readout tag
    if (selected) {
      const ringR = bodyR + 9 + Math.sin(sim.elapsed * 5) * 1.5;
      ctx.strokeStyle = '#4de8ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, ringR, 0, Math.PI * 2);
      ctx.stroke();

      const au = (p.radiusNorm * sim.mission.maxAu).toFixed(1);
      ctx.font = 'bold 11px "Space Mono", monospace';
      ctx.fillStyle = '#e6fbff';
      ctx.textAlign = 'center';
      ctx.fillText(`${p.massMj.toFixed(1)} M_J • ${au} AU`, px, py - ringR - 6);
    }

    ctx.restore();
  }

  private renderProfileChart(sim: DiskSimulation): void {
    const ctx = this.profileCtx;
    const w = this.profileCanvas.width;
    const h = this.profileCanvas.height;

    ctx.clearRect(0, 0, w, h);

    // Subtle grid baseline
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h - 10);
    ctx.lineTo(w, h - 10);
    ctx.stroke();

    const startBin = radiusToBin(0.14);
    const endBin = radiusToBin(0.90);
    const span = Math.max(1, endBin - startBin);

    // 1. Player's current amber dust profile (filled area + bright stroke)
    ctx.beginPath();
    ctx.moveTo(0, h - 10);
    for (let i = startBin; i <= endBin; i++) {
      const x = ((i - startBin) / span) * w;
      const y = h - 10 - Math.min(1.08, sim.currentProfile[i]) * (h - 18);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h - 10);
    ctx.closePath();
    const fillGrad = ctx.createLinearGradient(0, 0, 0, h);
    fillGrad.addColorStop(0, 'rgba(255, 178, 64, 0.45)');
    fillGrad.addColorStop(1, 'rgba(255, 110, 28, 0.04)');
    ctx.fillStyle = fillGrad;
    ctx.fill();

    ctx.beginPath();
    for (let i = startBin; i <= endBin; i++) {
      const x = ((i - startBin) / span) * w;
      const y = h - 10 - Math.min(1.08, sim.currentProfile[i]) * (h - 18);
      if (i === startBin) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#ffbe4f';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 2. Target ALMA observation profile (dashed cyan line)
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    for (let i = startBin; i <= endBin; i++) {
      const x = ((i - startBin) / span) * w;
      const y = h - 10 - Math.min(1.08, sim.targetProfile[i]) * (h - 18);
      if (i === startBin) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#4de8ff';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    // 3. Tiny markers for placed protoplanets along bottom axis
    for (const p of sim.protoplanets) {
      const u = (p.radiusNorm - 0.14) / (0.90 - 0.14);
      const x = Math.max(3, Math.min(w - 3, u * w));
      ctx.fillStyle = p.id === this.selectedPlanetId ? '#4de8ff' : '#ffe07d';
      ctx.beginPath();
      ctx.arc(x, h - 5, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
