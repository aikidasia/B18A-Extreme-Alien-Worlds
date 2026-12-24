import {
  DISK_OUTER_AU,
  FROST_LINE_AU,
  INNER_CAVITY_AU,
  KOZAI_CRITICAL_DEG,
  OrbitalSimulation,
  WORLD_MAX_AU
} from '../sim/orbitalPhysics';

interface StarDot {
  nx: number;
  ny: number;
  r: number;
  alpha: number;
  phase: number;
  tint: string;
}

interface DustMote {
  au: number;
  angle: number;
  speed: number;
  size: number;
  alpha: number;
  warm: boolean;
}

export interface ViewportSafeRect {
  cx: number;
  cy: number;
  maxRadius: number;
}

export class OrbitalRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private stars: StarDot[] = [];
  private dust: DustMote[] = [];
  private animTime = 0;

  // Center & scale computed responsively around HUD safe zones
  public layout: ViewportSafeRect = { cx: 640, cy: 360, maxRadius: 300 };
  private titleMode = true;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = ctx;
    this.initBackdropSeeds();
    this.resize();
  }

  public setTitleMode(isTitle: boolean): void {
    if (this.titleMode !== isTitle) {
      this.titleMode = isTitle;
      this.computeLayout();
    }
  }

  private initBackdropSeeds(): void {
    // Deterministic PRNG for crisp starfield & swirling amber dust
    let seed = 133742;
    const rand = (): number => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 0xffffffff;
    };

    const tints = ['#fff7e6', '#ffe4b5', '#cce8ff', '#ffd6a5', '#e8dcff'];
    this.stars = [];
    for (let i = 0; i < 130; i++) {
      this.stars.push({
        nx: rand(),
        ny: rand(),
        r: 0.6 + rand() * 1.45,
        alpha: 0.25 + rand() * 0.6,
        phase: rand() * Math.PI * 2,
        tint: tints[Math.floor(rand() * tints.length)]
      });
    }

    this.dust = [];
    for (let i = 0; i < 150; i++) {
      // Distribute dust between inner cavity and outer disk edge
      const u = rand();
      const au = INNER_CAVITY_AU + 0.08 + Math.pow(u, 0.85) * (DISK_OUTER_AU - 0.2);
      this.dust.push({
        au,
        angle: rand() * Math.PI * 2,
        speed: 0.45 / Math.pow(au, 0.55),
        size: 1.0 + rand() * 1.8,
        alpha: 0.2 + rand() * 0.5,
        warm: rand() > 0.25
      });
    }
  }

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, window.innerWidth);
    this.height = Math.max(320, window.innerHeight);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.computeLayout();
  }

  private computeLayout(): void {
    if (this.titleMode) {
      this.layout = {
        cx: this.width * 0.5,
        cy: this.height * 0.5,
        maxRadius: Math.min(this.width, this.height) * 0.48
      };
      return;
    }

    const isPortrait = this.height > this.width && this.width < 760;
    const isCompactLandscape = this.width < 920 && !isPortrait;

    if (isPortrait) {
      // Top HUD ~64px, bottom mobile control drawer ~210px
      const topPad = 70;
      const botPad = 216;
      const availH = Math.max(220, this.height - topPad - botPad);
      const availW = this.width - 24;
      this.layout = {
        cx: this.width * 0.5,
        cy: topPad + availH * 0.5,
        maxRadius: Math.min(availW, availH) * 0.47
      };
    } else if (isCompactLandscape) {
      // Compact landscape / phone landscape / editor pane: narrower side panels
      const leftPad = 228;
      const rightPad = 216;
      const topPad = 56;
      const botPad = 18;
      const availW = Math.max(240, this.width - leftPad - rightPad);
      const availH = Math.max(220, this.height - topPad - botPad);
      this.layout = {
        cx: leftPad + availW * 0.5,
        cy: topPad + availH * 0.5,
        maxRadius: Math.min(availW, availH) * 0.47
      };
    } else {
      // Full desktop: comfortable side observatory docks
      const leftPad = 278;
      const rightPad = 274;
      const topPad = 64;
      const botPad = 24;
      const availW = Math.max(360, this.width - leftPad - rightPad);
      const availH = Math.max(320, this.height - topPad - botPad);
      this.layout = {
        cx: leftPad + availW * 0.5,
        cy: topPad + availH * 0.5,
        maxRadius: Math.min(availW, availH) * 0.48
      };
    }
  }

  /**
   * Non-linear radial mapping from AU to screen pixels so inner rocky orbits,
   * inner cavity edge (0.058 AU), Frost Line (2.7 AU), and outer giant (4.65 AU)
   * all have generous visual breathing room.
   */
  public auToRadiusPx(au: number): number {
    const starR = Math.max(12, this.layout.maxRadius * 0.055);
    const norm = Math.max(0, au) / WORLD_MAX_AU;
    return starR + (this.layout.maxRadius - starR) * Math.pow(norm, 0.62);
  }

  public worldToScreen(xAu: number, yAu: number): { sx: number; sy: number } {
    const rAu = Math.hypot(xAu, yAu);
    if (rAu < 0.0001) {
      return { sx: this.layout.cx, sy: this.layout.cy };
    }
    const rPx = this.auToRadiusPx(rAu);
    return {
      sx: this.layout.cx + (xAu / rAu) * rPx,
      sy: this.layout.cy + (yAu / rAu) * rPx
    };
  }

  public render(sim: OrbitalSimulation, dt: number): void {
    this.animTime += dt;
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    this.drawBackdrop(ctx);
    this.drawAmberProtoplanetaryDisk(ctx, sim);
    this.drawReferenceRings(ctx, sim);
    this.drawBinaryCompanion(ctx, sim);
    this.drawOrbitPaths(ctx, sim);
    this.drawTrails(ctx, sim);
    this.drawHostStar(ctx);
    this.drawRockyPlanets(ctx, sim);
    this.drawGasGiant(ctx, sim);
    this.drawVfx(ctx, sim);

    ctx.restore();
  }

  private drawBackdrop(ctx: CanvasRenderingContext2D): void {
    // Deep cosmic obsidian-indigo with subtle warm center nebula glow
    const bgGrad = ctx.createRadialGradient(
      this.layout.cx,
      this.layout.cy,
      20,
      this.layout.cx,
      this.layout.cy,
      Math.max(this.width, this.height) * 0.85
    );
    bgGrad.addColorStop(0, '#181124');
    bgGrad.addColorStop(0.42, '#0d0c1a');
    bgGrad.addColorStop(1, '#060710');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle starfield
    for (const s of this.stars) {
      const twinkle = 0.72 + 0.28 * Math.sin(this.animTime * 1.6 + s.phase);
      ctx.globalAlpha = s.alpha * twinkle;
      ctx.fillStyle = s.tint;
      ctx.beginPath();
      ctx.arc(s.nx * this.width, s.ny * this.height, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  private drawAmberProtoplanetaryDisk(ctx: CanvasRenderingContext2D, sim: OrbitalSimulation): void {
    const { cx, cy } = this.layout;
    const viscNorm = sim.params.viscosity / 100;
    const innerR = this.auToRadiusPx(INNER_CAVITY_AU);
    const outerR = this.auToRadiusPx(DISK_OUTER_AU);
    const gapR = this.auToRadiusPx(sim.giant.a);
    const gapWidth = Math.max(10, this.layout.maxRadius * 0.055 * (1 - sim.giant.e * 0.55));

    // Base swirling amber gas disk glow
    const diskIntensity = 0.24 + viscNorm * 0.32;
    const diskGrad = ctx.createRadialGradient(cx, cy, innerR * 0.9, cx, cy, outerR);
    diskGrad.addColorStop(0, `rgba(255, 196, 86, 0)`);
    diskGrad.addColorStop(0.06, `rgba(255, 184, 72, ${diskIntensity * 1.15})`);
    diskGrad.addColorStop(0.32, `rgba(235, 140, 42, ${diskIntensity * 0.85})`);
    diskGrad.addColorStop(0.68, `rgba(180, 92, 26, ${diskIntensity * 0.52})`);
    diskGrad.addColorStop(1, `rgba(120, 52, 16, 0)`);

    ctx.fillStyle = diskGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.fill();

    // Logarithmic swirling amber gas filaments
    ctx.save();
    ctx.translate(cx, cy);
    const armCount = 5;
    for (let arm = 0; arm < armCount; arm++) {
      const baseAngle = sim.diskAngle + (arm * Math.PI * 2) / armCount;
      ctx.beginPath();
      const steps = 38;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const r = innerR + (outerR - innerR) * t;
        const theta = baseAngle + t * 3.1;
        const px = Math.cos(theta) * r;
        const py = Math.sin(theta) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = `rgba(255, 194, 88, ${0.09 + viscNorm * 0.14})`;
      ctx.lineWidth = 4 + viscNorm * 6;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Secondary crisp golden highlight stream
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const r = innerR + (outerR - innerR) * t;
        const theta = baseAngle + 0.35 + t * 3.35;
        const px = Math.cos(theta) * r;
        const py = Math.sin(theta) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = `rgba(255, 224, 140, ${0.06 + viscNorm * 0.1})`;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // Dynamic Type-II annular gap carved by the gas giant!
    if (sim.giant.a > INNER_CAVITY_AU + 0.04 && sim.giant.a < DISK_OUTER_AU) {
      const gapOpacity = Math.max(0.12, (0.58 - sim.giant.e * 0.45) * (0.5 + viscNorm * 0.5));
      ctx.beginPath();
      ctx.arc(0, 0, gapR, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(10, 9, 20, ${gapOpacity})`;
      ctx.lineWidth = gapWidth;
      ctx.stroke();

      // Subtle bright rim on outer & inner gap edges (shepherded gas ridges)
      ctx.beginPath();
      ctx.arc(0, 0, gapR + gapWidth * 0.52, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 200, 102, ${gapOpacity * 0.42})`;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // Swirling amber dust motes
    for (const m of this.dust) {
      const r = this.auToRadiusPx(m.au);
      // Dim motes inside the carved Type-II gap
      const inGap = Math.abs(r - gapR) < gapWidth * 0.46;
      const a = m.angle + sim.diskAngle * (0.9 + m.speed);
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      ctx.globalAlpha = (inGap ? m.alpha * 0.18 : m.alpha) * (0.45 + viscNorm * 0.55);
      ctx.fillStyle = m.warm ? '#ffd17a' : '#ff9f43';
      ctx.beginPath();
      ctx.arc(px, py, m.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  private drawReferenceRings(ctx: CanvasRenderingContext2D, sim: OrbitalSimulation): void {
    const { cx, cy } = this.layout;

    // 1. Inner Disk Cavity Edge (~0.058 AU)
    const cavityR = this.auToRadiusPx(INNER_CAVITY_AU);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, cavityR, 0, Math.PI * 2);
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = sim.giant.haltedAtEdge ? 'rgba(92, 242, 180, 0.85)' : 'rgba(255, 214, 128, 0.55)';
    ctx.lineWidth = sim.giant.haltedAtEdge ? 2 : 1.3;
    ctx.stroke();
    ctx.setLineDash([]);

    // 2. Glowing Cyan Frost Line (2.7 AU)
    const frostR = this.auToRadiusPx(FROST_LINE_AU);
    ctx.beginPath();
    ctx.arc(cx, cy, frostR, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(72, 219, 251, 0.16)';
    ctx.lineWidth = 7;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, frostR, 0, Math.PI * 2);
    ctx.setLineDash([9, 7]);
    ctx.strokeStyle = 'rgba(116, 235, 255, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.setLineDash([]);

    // Crisp Frost Line label at top of ring
    ctx.font = '700 11px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const labelY = cy - frostR - 11;
    const labelText = 'FROST LINE · 2.7 AU';
    const textW = ctx.measureText(labelText).width;
    ctx.fillStyle = 'rgba(8, 16, 28, 0.78)';
    ctx.beginPath();
    ctx.roundRect(cx - textW * 0.5 - 7, labelY - 9, textW + 14, 18, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(116, 235, 255, 0.45)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#8ef0ff';
    ctx.fillText(labelText, cx, labelY);

    // Subtle Inner Cavity Edge label below the star when spacious enough
    if (this.layout.maxRadius >= 145) {
      const edgeText = sim.giant.haltedAtEdge ? 'HOT JUPITER HALT · 0.06 AU' : 'INNER DISK EDGE · 0.06 AU';
      const eY = cy + cavityR + 13;
      const eW = ctx.measureText(edgeText).width;
      ctx.fillStyle = 'rgba(12, 10, 20, 0.75)';
      ctx.beginPath();
      ctx.roundRect(cx - eW * 0.5 - 6, eY - 8, eW + 12, 16, 5);
      ctx.fill();
      ctx.fillStyle = sim.giant.haltedAtEdge ? '#6ef7bd' : '#ffd88a';
      ctx.font = '600 10px "Chakra Petch", sans-serif';
      ctx.fillText(edgeText, cx, eY);
    }

    ctx.restore();
  }

  private drawBinaryCompanion(ctx: CanvasRenderingContext2D, sim: OrbitalSimulation): void {
    if (!sim.binary.enabled) return;

    const { cx, cy } = this.layout;
    const binR = this.auToRadiusPx(sim.binary.a);
    const tiltRad = (sim.binary.tiltDeg * Math.PI) / 180;
    const yScale = Math.max(0.18, Math.cos(tiltRad));
    const isCritical = sim.binary.tiltDeg > KOZAI_CRITICAL_DEG;

    ctx.save();
    // Inclined orbit ellipse
    ctx.beginPath();
    ctx.ellipse(cx, cy, binR, binR * yScale, 0, 0, Math.PI * 2);
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = isCritical ? 'rgba(255, 107, 157, 0.62)' : 'rgba(176, 148, 255, 0.45)';
    ctx.lineWidth = isCritical ? 1.8 : 1.3;
    ctx.stroke();
    ctx.setLineDash([]);

    // Companion star screen position (mapped directly on the inclined ellipse)
    const bx = cx + Math.cos(sim.binary.meanAnomaly) * binR;
    const by = cy + Math.sin(sim.binary.meanAnomaly) * binR * yScale;

    // Subtle gravitational tether line toward giant when Kozai-Lidov is actively pumping
    if (isCritical) {
      const gPos = this.worldToScreen(sim.giant.x, sim.giant.y);
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(gPos.sx, gPos.sy);
      ctx.strokeStyle = 'rgba(255, 107, 157, 0.22)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 6]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Draw Solis-B orange-magenta companion star
    const glow = ctx.createRadialGradient(bx, by, 2, bx, by, 22);
    glow.addColorStop(0, '#fff2de');
    glow.addColorStop(0.35, isCritical ? '#ff6b9d' : '#c084fc');
    glow.addColorStop(1, 'rgba(192, 132, 252, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(bx, by, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff5e4';
    ctx.beginPath();
    ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // Label
    ctx.font = '700 10px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = isCritical ? '#ff94b8' : '#d2b8ff';
    ctx.fillText(`SOLIS-B · ${sim.binary.tiltDeg}°`, bx, by - 14);
    ctx.restore();
  }

  private drawOrbitPaths(ctx: CanvasRenderingContext2D, sim: OrbitalSimulation): void {
    // 1. Rocky planet reference ellipses
    for (const p of sim.rocky) {
      if (p.status === 'ejected' || p.status === 'engulfed') continue;
      ctx.beginPath();
      const segs = 64;
      for (let i = 0; i <= segs; i++) {
        const E = (i / segs) * Math.PI * 2;
        const xOrb = p.a * (Math.cos(E) - p.e);
        const yOrb = p.a * Math.sqrt(Math.max(0.001, 1 - p.e * p.e)) * Math.sin(E);
        const cosW = Math.cos(p.omega);
        const sinW = Math.sin(p.omega);
        const wx = xOrb * cosW - yOrb * sinW;
        const wy = xOrb * sinW + yOrb * cosW;
        const pt = this.worldToScreen(wx, wy);
        if (i === 0) ctx.moveTo(pt.sx, pt.sy);
        else ctx.lineTo(pt.sx, pt.sy);
      }
      ctx.closePath();
      ctx.strokeStyle = p.status === 'scattered' ? 'rgba(255, 118, 117, 0.42)' : 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = p.status === 'scattered' ? 1.4 : 1;
      ctx.stroke();
    }

    // 2. Gas Giant instantaneous osculating Kepler ellipse
    const g = sim.giant;
    ctx.save();
    ctx.beginPath();
    const segs = 96;
    for (let i = 0; i <= segs; i++) {
      const E = (i / segs) * Math.PI * 2;
      const xOrb = g.a * (Math.cos(E) - g.e);
      const yOrb = g.a * Math.sqrt(Math.max(0.001, 1 - g.e * g.e)) * Math.sin(E);
      const cosW = Math.cos(g.omega);
      const sinW = Math.sin(g.omega);
      const wx = xOrb * cosW - yOrb * sinW;
      const wy = xOrb * sinW + yOrb * cosW;
      const pt = this.worldToScreen(wx, wy);
      if (i === 0) ctx.moveTo(pt.sx, pt.sy);
      else ctx.lineTo(pt.sx, pt.sy);
    }
    ctx.closePath();
    const isPlunging = g.e >= 0.3;
    ctx.setLineDash(isPlunging ? [7, 4] : [5, 5]);
    ctx.strokeStyle = isPlunging ? 'rgba(255, 102, 82, 0.72)' : 'rgba(255, 198, 92, 0.55)';
    ctx.lineWidth = isPlunging ? 2 : 1.5;
    ctx.stroke();
    ctx.restore();
  }

  private drawTrails(ctx: CanvasRenderingContext2D, sim: OrbitalSimulation): void {
    // Rocky trails
    for (const p of sim.rocky) {
      if (p.trail.length < 2) continue;
      for (let i = 1; i < p.trail.length; i++) {
        const a = this.worldToScreen(p.trail[i - 1].x, p.trail[i - 1].y);
        const b = this.worldToScreen(p.trail[i].x, p.trail[i].y);
        const frac = i / p.trail.length;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.strokeStyle = p.status === 'ejected' ? '#ff6b6b' : p.color;
        ctx.globalAlpha = frac * (p.status === 'ejected' ? 0.78 : 0.45);
        ctx.lineWidth = 1.2 + frac * 1.8;
        ctx.stroke();
      }
    }

    // Gas Giant glowing trail
    const gt = sim.giant.trail;
    if (gt.length >= 2) {
      for (let i = 1; i < gt.length; i++) {
        const a = this.worldToScreen(gt[i - 1].x, gt[i - 1].y);
        const b = this.worldToScreen(gt[i].x, gt[i].y);
        const frac = i / gt.length;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.strokeStyle = sim.giant.e > 0.35 ? '#ff7b54' : '#ffbe55';
        ctx.globalAlpha = frac * 0.72;
        ctx.lineWidth = 2 + frac * 4.5;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  private drawHostStar(ctx: CanvasRenderingContext2D): void {
    const { cx, cy } = this.layout;
    const starR = Math.max(12, this.layout.maxRadius * 0.055);
    const pulse = 1 + 0.04 * Math.sin(this.animTime * 2.8);

    // Outer warm solar corona
    const corona = ctx.createRadialGradient(cx, cy, starR * 0.4, cx, cy, starR * 3.1 * pulse);
    corona.addColorStop(0, 'rgba(255, 250, 224, 0.95)');
    corona.addColorStop(0.28, 'rgba(255, 206, 96, 0.72)');
    corona.addColorStop(0.62, 'rgba(255, 138, 42, 0.22)');
    corona.addColorStop(1, 'rgba(255, 100, 20, 0)');
    ctx.fillStyle = corona;
    ctx.beginPath();
    ctx.arc(cx, cy, starR * 3.1 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Subtle crisp vector flare rays
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.animTime * 0.12);
    ctx.strokeStyle = 'rgba(255, 236, 170, 0.35)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      const len = starR * (i % 2 === 0 ? 1.85 : 1.45);
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * starR * 0.9, Math.sin(ang) * starR * 0.9);
      ctx.lineTo(Math.cos(ang) * len, Math.sin(ang) * len);
      ctx.stroke();
    }
    ctx.restore();

    // Star photosphere core
    const core = ctx.createRadialGradient(cx - starR * 0.2, cy - starR * 0.2, 1, cx, cy, starR);
    core.addColorStop(0, '#ffffff');
    core.addColorStop(0.55, '#fff0b3');
    core.addColorStop(1, '#ff9f2e');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(cx, cy, starR, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawRockyPlanets(ctx: CanvasRenderingContext2D, sim: OrbitalSimulation): void {
    const { cx, cy } = this.layout;
    for (const p of sim.rocky) {
      if (p.status === 'engulfed') continue;
      const pos = this.worldToScreen(p.x, p.y);
      // Skip drawing if flown far offscreen
      if (pos.sx < -40 || pos.sx > this.width + 40 || pos.sy < -40 || pos.sy > this.height + 40) {
        continue;
      }

      const r = p.radiusPx;
      // Subtle glow halo
      const halo = ctx.createRadialGradient(pos.sx, pos.sy, r * 0.5, pos.sx, pos.sy, r * 2.3);
      halo.addColorStop(0, p.status === 'ejected' ? 'rgba(255, 92, 92, 0.55)' : 'rgba(255, 255, 255, 0.22)');
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(pos.sx, pos.sy, r * 2.3, 0, Math.PI * 2);
      ctx.fill();

      // Day-side oriented toward host star
      const angleToStar = Math.atan2(cy - pos.sy, cx - pos.sx);
      const gx = pos.sx + Math.cos(angleToStar) * r * 0.4;
      const gy = pos.sy + Math.sin(angleToStar) * r * 0.4;
      const grad = ctx.createRadialGradient(gx, gy, r * 0.15, pos.sx, pos.sy, r);
      grad.addColorStop(0, p.accentColor);
      grad.addColorStop(0.65, p.color);
      grad.addColorStop(1, '#1a1526');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pos.sx, pos.sy, r, 0, Math.PI * 2);
      ctx.fill();

      // Crisp planet name tag
      ctx.font = '600 10px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = p.status === 'ejected' ? '#ff8e8e' : 'rgba(236, 244, 255, 0.85)';
      ctx.fillText(p.name, pos.sx, pos.sy - r - 6);
    }
  }

  private drawGasGiant(ctx: CanvasRenderingContext2D, sim: OrbitalSimulation): void {
    const g = sim.giant;
    const pos = this.worldToScreen(g.x, g.y);
    const { cx, cy } = this.layout;
    const r = Math.max(11, Math.min(16, this.layout.maxRadius * 0.048));
    const angleToStar = Math.atan2(cy - pos.sy, cx - pos.sx);

    ctx.save();

    // Hot Jupiter evaporating atmospheric comet-tail pointing away from the star!
    if (g.heat > 0.08) {
      const awayAngle = angleToStar + Math.PI;
      const tailLen = r * (2.2 + g.heat * 3.4);
      const tx = pos.sx + Math.cos(awayAngle) * tailLen;
      const ty = pos.sy + Math.sin(awayAngle) * tailLen;
      const tailGrad = ctx.createLinearGradient(pos.sx, pos.sy, tx, ty);
      tailGrad.addColorStop(0, `rgba(255, 140, 56, ${0.65 * g.heat})`);
      tailGrad.addColorStop(0.5, `rgba(255, 86, 48, ${0.32 * g.heat})`);
      tailGrad.addColorStop(1, 'rgba(255, 60, 30, 0)');
      ctx.strokeStyle = tailGrad;
      ctx.lineWidth = r * 1.45;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pos.sx, pos.sy);
      ctx.lineTo(tx, ty);
      ctx.stroke();
    }

    // Outer atmospheric glow (amber normally, fiery orange-red when roasting)
    const glow = ctx.createRadialGradient(pos.sx, pos.sy, r * 0.6, pos.sx, pos.sy, r * 2.5);
    if (g.heat > 0.25) {
      glow.addColorStop(0, `rgba(255, 122, 56, ${0.55 + g.heat * 0.35})`);
      glow.addColorStop(1, 'rgba(255, 70, 30, 0)');
    } else {
      glow.addColorStop(0, 'rgba(255, 198, 92, 0.45)');
      glow.addColorStop(1, 'rgba(255, 160, 48, 0)');
    }
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(pos.sx, pos.sy, r * 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Clip sphere for crisp Jupiter-style atmospheric vector bands
    ctx.save();
    ctx.beginPath();
    ctx.arc(pos.sx, pos.sy, r, 0, Math.PI * 2);
    ctx.clip();

    // Base sphere gradient
    ctx.fillStyle = g.heat > 0.4 ? '#ff7b3a' : '#e89b48';
    ctx.fillRect(pos.sx - r, pos.sy - r, r * 2, r * 2);

    // Tilted atmospheric cloud bands
    ctx.translate(pos.sx, pos.sy);
    ctx.rotate(-0.28);
    const bands = [
      { y: -r * 0.72, h: r * 0.28, c: g.heat > 0.4 ? '#ffc078' : '#fce1b6' },
      { y: -r * 0.35, h: r * 0.25, c: g.heat > 0.4 ? '#d94826' : '#b85c28' },
      { y: 0.0, h: r * 0.26, c: g.heat > 0.4 ? '#ffda9e' : '#ffe6bd' },
      { y: r * 0.34, h: r * 0.26, c: g.heat > 0.4 ? '#c43e1d' : '#a84f22' },
      { y: r * 0.68, h: r * 0.25, c: '#7a3519' }
    ];
    for (const b of bands) {
      ctx.fillStyle = b.c;
      ctx.fillRect(-r - 2, b.y, r * 2 + 4, b.h);
    }

    // Subtle Great Amber Storm oval
    ctx.fillStyle = g.heat > 0.4 ? '#fff2cc' : '#d95b26';
    ctx.beginPath();
    ctx.ellipse(r * 0.25, r * 0.14, r * 0.26, r * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Day/night terminator shadow relative to host star
    const lightX = pos.sx + Math.cos(angleToStar) * r * 0.48;
    const lightY = pos.sy + Math.sin(angleToStar) * r * 0.48;
    const shade = ctx.createRadialGradient(lightX, lightY, r * 0.2, pos.sx, pos.sy, r * 1.05);
    shade.addColorStop(0, g.heat > 0.3 ? 'rgba(255, 238, 180, 0.45)' : 'rgba(255, 248, 224, 0.22)');
    shade.addColorStop(0.65, 'rgba(0, 0, 0, 0)');
    shade.addColorStop(1, 'rgba(12, 8, 20, 0.65)');
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.arc(pos.sx, pos.sy, r, 0, Math.PI * 2);
    ctx.fill();

    // Crisp rim outline
    ctx.strokeStyle = g.heat > 0.3 ? '#ffd280' : '#ffdf9e';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(pos.sx, pos.sy, r, 0, Math.PI * 2);
    ctx.stroke();

    // Planet callout badge
    ctx.font = '700 11px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    const tag = g.isHotJupiter ? 'HYPERION-J (HOT JUPITER)' : 'HYPERION-J';
    ctx.fillStyle = g.isHotJupiter ? '#ffba6b' : '#ffe4a8';
    ctx.fillText(tag, pos.sx, pos.sy - r - 8);

    ctx.restore();
  }

  private drawVfx(ctx: CanvasRenderingContext2D, sim: OrbitalSimulation): void {
    for (const sw of sim.shockwaves) {
      const t = sw.age / sw.maxAge;
      const pos = this.worldToScreen(sw.x, sw.y);
      ctx.save();
      ctx.beginPath();
      ctx.arc(pos.sx, pos.sy, 6 + t * sw.maxRadiusPx, 0, Math.PI * 2);
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = (1 - t) * 0.85;
      ctx.lineWidth = 2.6 * (1 - t) + 0.5;
      ctx.stroke();
      ctx.restore();
    }

    for (const sp of sim.sparks) {
      const t = sp.age / sp.maxAge;
      const pos = this.worldToScreen(sp.x, sp.y);
      ctx.save();
      ctx.globalAlpha = 1 - t;
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.arc(pos.sx, pos.sy, sp.size * (1 - t * 0.5), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
