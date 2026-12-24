import { GAS_DEFINITIONS, GAS_ORDER } from '../data/gases';
import type { CaseDefinition, GasId, InstrumentMode } from '../types';

export interface SpectrumPoint {
  um: number;
  ppm: number;
  errPpm: number;
}

export class SpectrographRenderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private width = 640;
  private height = 280;
  private currentCase: CaseDefinition | null = null;
  private activeGases = new Set<GasId>();
  private flashGases = new Set<GasId>();
  private flashTimer = 0;
  private instrumentMode: InstrumentMode = 'jwst';
  private zoomed = false;
  private scanProgress = 1;
  private time = 0;

  private hoverX: number | null = null;
  private hoverY: number | null = null;
  private cachedPoints: SpectrumPoint[] = [];
  private cacheKey = '';

  private readonly pad = { left: 52, right: 18, top: 30, bottom: 34 };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for spectrograph');
    this.ctx = ctx;

    const handlePointerMove = (ev: PointerEvent) => {
      const rect = this.canvas.getBoundingClientRect();
      this.hoverX = ev.clientX - rect.left;
      this.hoverY = ev.clientY - rect.top;
    };
    const handlePointerLeave = () => {
      this.hoverX = null;
      this.hoverY = null;
    };
    this.canvas.addEventListener('pointermove', handlePointerMove);
    this.canvas.addEventListener('pointerdown', handlePointerMove);
    this.canvas.addEventListener('pointerleave', handlePointerLeave);
  }

  public resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(260, Math.floor(rect.width));
    this.height = Math.max(190, Math.floor(rect.height));
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  public setCase(c: CaseDefinition): void {
    this.currentCase = c;
    this.cacheKey = '';
    this.scanProgress = 0;
  }

  public setState(activeGases: Set<GasId>, mode: InstrumentMode, zoomed: boolean): void {
    this.activeGases = new Set(activeGases);
    if (this.instrumentMode !== mode || this.zoomed !== zoomed) {
      this.instrumentMode = mode;
      this.zoomed = zoomed;
      this.cacheKey = '';
      this.scanProgress = 0.15;
    }
  }

  public triggerScan(highlightGases: GasId[] = []): void {
    this.scanProgress = 0;
    this.flashGases = new Set(highlightGases);
    this.flashTimer = 2.6;
  }

  public setCursorNorm(norm: number | null): void {
    if (norm === null) {
      this.hoverX = null;
      this.hoverY = null;
      return;
    }
    const clamped = Math.max(0, Math.min(1, norm));
    const { left, right, top, bottom } = this.pad;
    const plotW = Math.max(10, this.width - left - right);
    const plotH = Math.max(10, this.height - top - bottom);
    this.hoverX = left + clamped * plotW;
    this.hoverY = top + plotH * 0.45;
  }

  public update(dt: number): void {
    this.time += dt;
    if (this.scanProgress < 1) {
      this.scanProgress = Math.min(1, this.scanProgress + dt * 1.45);
    }
    if (this.flashTimer > 0) {
      this.flashTimer = Math.max(0, this.flashTimer - dt);
      if (this.flashTimer === 0) this.flashGases.clear();
    }
  }

  private getRange(): [number, number] {
    if (this.zoomed && this.currentCase) {
      return this.currentCase.zoomRangeUm;
    }
    return [0.5, 11.2];
  }

  /** Piecewise-log mapping so optical O2 (0.76 um) and mid-IR (4–10 um) are both crisp */
  private umToNorm(um: number, minUm: number, maxUm: number): number {
    if (this.zoomed) {
      return (um - minUm) / Math.max(0.001, maxUm - minUm);
    }
    const a = Math.log(minUm + 0.65);
    const b = Math.log(maxUm + 0.65);
    return (Math.log(Math.max(0.1, um) + 0.65) - a) / (b - a);
  }

  private normToUm(norm: number, minUm: number, maxUm: number): number {
    if (this.zoomed) {
      return minUm + norm * (maxUm - minUm);
    }
    const a = Math.log(minUm + 0.65);
    const b = Math.log(maxUm + 0.65);
    return Math.exp(a + norm * (b - a)) - 0.65;
  }

  private seededNoise(seed: number): number {
    const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return (x - Math.floor(x)) * 2 - 1;
  }

  private buildPoints(): SpectrumPoint[] {
    if (!this.currentCase) return [];
    const c = this.currentCase;
    const [minUm, maxUm] = this.getRange();
    const key = `${c.id}|${this.instrumentMode}|${this.zoomed}`;
    if (key === this.cacheKey && this.cachedPoints.length > 0) {
      return this.cachedPoints;
    }

    const isHwo = this.instrumentMode === 'hwo';
    const numSamples = isHwo ? 148 : c.requiresHwo ? 54 : 88;
    const broaden = isHwo ? 0.85 : c.requiresHwo ? 2.45 : 1.18;
    const noiseAmp = isHwo ? c.hwoNoisePpm : c.jwstNoisePpm;
    const basePpm = 22 + c.hazeLevel * 28;
    const hazeScale = 1 - c.hazeLevel * 0.68;

    const pts: SpectrumPoint[] = [];
    for (let i = 0; i < numSamples; i++) {
      const norm = i / (numSamples - 1);
      const um = this.normToUm(norm, minUm, maxUm);
      let signal = basePpm;

      for (const gasId of GAS_ORDER) {
        const abund = c.abundances[gasId] ?? 0;
        if (abund <= 0) continue;
        const def = GAS_DEFINITIONS[gasId];
        for (const band of def.bands) {
          const sigma = (band.widthUm * broaden) / 2.2;
          const d = (um - band.centerUm) / sigma;
          if (Math.abs(d) < 4.5) {
            const amp = 112 * abund * band.strength * hazeScale;
            signal += amp * Math.exp(-0.5 * d * d);
          }
        }
      }

      // Deterministic instrument noise so the chart doesn't jitter randomly
      const n = this.seededNoise(i * 1.37 + c.caseNumber * 41.2 + (isHwo ? 7 : 3));
      const ppm = Math.max(8, signal + n * noiseAmp);
      const errPpm = isHwo ? c.hwoNoisePpm * 1.15 : c.jwstNoisePpm * 1.25;
      pts.push({ um, ppm, errPpm });
    }

    this.cachedPoints = pts;
    this.cacheKey = key;
    return pts;
  }

  public render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const { left, right, top, bottom } = this.pad;
    const plotW = Math.max(10, w - left - right);
    const plotH = Math.max(10, h - top - bottom);

    // Panel backdrop
    ctx.clearRect(0, 0, w, h);
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#091224');
    bg.addColorStop(1, '#060c18');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    if (!this.currentCase) return;

    const [minUm, maxUm] = this.getRange();
    const maxPpm = 165;
    const points = this.buildPoints();

    const xOf = (um: number) => left + this.umToNorm(um, minUm, maxUm) * plotW;
    const yOf = (ppm: number) => top + plotH - (Math.min(maxPpm, Math.max(0, ppm)) / maxPpm) * plotH;

    // Grid lines (Y)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
    ctx.lineWidth = 1;
    ctx.font = '11px "Space Mono", monospace';
    ctx.fillStyle = '#8da2c0';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (const ppm of [0, 40, 80, 120, 160]) {
      const y = yOf(ppm);
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(left + plotW, y);
      ctx.stroke();
      ctx.fillText(`${ppm}`, left - 8, y);
    }

    // Y axis title
    ctx.save();
    ctx.translate(14, top + plotH * 0.5);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px "Space Mono", monospace';
    ctx.fillText('ABSORPTION (ppm)', 0, 0);
    ctx.restore();

    // Grid lines (X)
    const ticks = this.zoomed
      ? this.computeZoomTicks(minUm, maxUm)
      : [0.7, 1.4, 2.3, 3.3, 4.5, 6.3, 7.7, 9.6, 11.0];
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (const um of ticks) {
      if (um < minUm || um > maxUm) continue;
      const x = xOf(um);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.11)';
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, top + plotH);
      ctx.stroke();
      ctx.fillStyle = '#8da2c0';
      ctx.fillText(`${um.toFixed(1)}`, x, top + plotH + 6);
    }
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px "Space Mono", monospace';
    ctx.fillText('WAVELENGTH (µm — Microns)', left + plotW * 0.5, h - 13);

    // Active & flashing reference gas overlay bands
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top, plotW, plotH);
    ctx.clip();

    for (const gasId of GAS_ORDER) {
      const isSelected = this.activeGases.has(gasId);
      const isFlashing = this.flashGases.has(gasId) && this.flashTimer > 0;
      if (!isSelected && !isFlashing) continue;
      const def = GAS_DEFINITIONS[gasId];
      const pulse = isFlashing ? 0.55 + 0.45 * Math.sin(this.time * 10) : 1;

      for (const band of def.bands) {
        if (band.centerUm + band.widthUm < minUm || band.centerUm - band.widthUm > maxUm) continue;
        const x1 = xOf(Math.max(minUm, band.centerUm - band.widthUm * 0.72));
        const x2 = xOf(Math.min(maxUm, band.centerUm + band.widthUm * 0.72));
        const cx = xOf(band.centerUm);
        const bw = Math.max(8, x2 - x1);

        ctx.fillStyle = def.glow;
        ctx.globalAlpha = (isSelected ? 0.78 : 0.55) * pulse;
        ctx.fillRect(cx - bw * 0.5, top, bw, plotH);

        ctx.strokeStyle = def.color;
        ctx.globalAlpha = 0.92 * pulse;
        ctx.setLineDash([4, 3]);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx, top + 19);
        ctx.lineTo(cx, top + plotH);
        ctx.stroke();
        ctx.setLineDash([]);

        // Top gas pill tag
        ctx.globalAlpha = 1 * pulse;
        ctx.font = 'bold 11px "Space Mono", monospace';
        const label = def.formula;
        const tw = ctx.measureText(label).width + 12;
        const pillX = Math.max(left + 2, Math.min(left + plotW - tw - 2, cx - tw * 0.5));
        ctx.fillStyle = '#071224';
        ctx.fillRect(pillX, top + 2, tw, 17);
        ctx.strokeStyle = def.color;
        ctx.lineWidth = 1.4;
        ctx.strokeRect(pillX, top + 2, tw, 17);
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, pillX + tw * 0.5, top + 10.5);
      }
    }
    ctx.globalAlpha = 1;

    // Haze ceiling indicator if high haze
    if (this.currentCase.hazeLevel > 0.35) {
      const hazeY = yOf(22 + this.currentCase.hazeLevel * 28);
      ctx.fillStyle = 'rgba(167, 139, 250, 0.11)';
      ctx.fillRect(left, hazeY, plotW, top + plotH - hazeY);
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.45)';
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(left, hazeY);
      ctx.lineTo(left + plotW, hazeY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#c4b5fd';
      ctx.font = '10px "Space Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText('PHOTOCHEMICAL HAZE DECK (MUTES PEAKS)', left + 8, hazeY - 4);
    }

    // Spectrum curve clipped to scanProgress
    const scanX = left + plotW * this.scanProgress;
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top, plotW * this.scanProgress + 2, plotH);
    ctx.clip();

    // Error bars (sampled every 2–3 points for clean readability)
    const errStride = this.instrumentMode === 'hwo' ? 3 : 2;
    ctx.strokeStyle =
      this.instrumentMode === 'hwo'
        ? 'rgba(52, 211, 153, 0.36)'
        : 'rgba(148, 163, 184, 0.38)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < points.length; i += errStride) {
      const p = points[i];
      const x = xOf(p.um);
      const yTop = yOf(p.ppm + p.errPpm);
      const yBot = yOf(p.ppm - p.errPpm);
      ctx.beginPath();
      ctx.moveTo(x, yTop);
      ctx.lineTo(x, yBot);
      ctx.moveTo(x - 2.5, yTop);
      ctx.lineTo(x + 2.5, yTop);
      ctx.moveTo(x - 2.5, yBot);
      ctx.lineTo(x + 2.5, yBot);
      ctx.stroke();
    }

    // Area fill under spectrum
    const isHwo = this.instrumentMode === 'hwo';
    const areaGrad = ctx.createLinearGradient(0, top, 0, top + plotH);
    if (isHwo) {
      areaGrad.addColorStop(0, 'rgba(52, 211, 153, 0.34)');
      areaGrad.addColorStop(1, 'rgba(56, 189, 248, 0.02)');
    } else {
      areaGrad.addColorStop(0, 'rgba(56, 189, 248, 0.30)');
      areaGrad.addColorStop(1, 'rgba(56, 189, 248, 0.02)');
    }

    ctx.beginPath();
    points.forEach((p, idx) => {
      const x = xOf(p.um);
      const y = yOf(p.ppm);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    if (points.length > 0) {
      ctx.lineTo(xOf(points[points.length - 1].um), top + plotH);
      ctx.lineTo(xOf(points[0].um), top + plotH);
      ctx.closePath();
      ctx.fillStyle = areaGrad;
      ctx.fill();
    }

    // Main luminous spectral line
    ctx.beginPath();
    points.forEach((p, idx) => {
      const x = xOf(p.um);
      const y = yOf(p.ppm);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = isHwo ? '#34d399' : '#38bdf8';
    ctx.lineWidth = isHwo ? 2.4 : 2.1;
    ctx.shadowColor = isHwo ? '#34d399' : '#38bdf8';
    ctx.shadowBlur = 10;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Data point nodes
    ctx.fillStyle = isHwo ? '#a7f3d0' : '#bae6fd';
    for (let i = 0; i < points.length; i += errStride) {
      const p = points[i];
      ctx.beginPath();
      ctx.arc(xOf(p.um), yOf(p.ppm), isHwo ? 2.1 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Animated scan beam
    if (this.scanProgress < 1) {
      const beamGrad = ctx.createLinearGradient(scanX - 28, 0, scanX + 4, 0);
      beamGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      beamGrad.addColorStop(1, 'rgba(56, 189, 248, 0.55)');
      ctx.fillStyle = beamGrad;
      ctx.fillRect(scanX - 28, top, 32, plotH);
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(scanX, top);
      ctx.lineTo(scanX, top + plotH);
      ctx.stroke();
    }

    ctx.restore(); // end plot clip

    // Plot border
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.lineWidth = 1;
    ctx.strokeRect(left, top, plotW, plotH);

    // Interactive hover / tap crosshair inspector
    if (
      this.hoverX !== null &&
      this.hoverY !== null &&
      this.hoverX >= left &&
      this.hoverX <= left + plotW &&
      this.hoverY >= top &&
      this.hoverY <= top + plotH
    ) {
      const norm = (this.hoverX - left) / plotW;
      const hoverUm = this.normToUm(norm, minUm, maxUm);
      let nearest = points[0];
      let bestDist = Infinity;
      for (const p of points) {
        const dist = Math.abs(p.um - hoverUm);
        if (dist < bestDist) {
          bestDist = dist;
          nearest = p;
        }
      }
      if (nearest) {
        const nx = xOf(nearest.um);
        const ny = yOf(nearest.ppm);
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(nx, top);
        ctx.lineTo(nx, top + plotH);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(nx, ny, 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Find matching reference bands at this wavelength
        const matches: string[] = [];
        for (const gid of GAS_ORDER) {
          const def = GAS_DEFINITIONS[gid];
          for (const b of def.bands) {
            if (Math.abs(b.centerUm - nearest.um) <= b.widthUm * 0.95) {
              matches.push(def.formula);
              break;
            }
          }
        }
        const tipLine1 = `${nearest.um.toFixed(2)} µm  •  ${Math.round(nearest.ppm)} ± ${Math.round(nearest.errPpm)} ppm`;
        const tipLine2 = matches.length > 0 ? `Band zone: ${matches.join(', ')}` : 'Baseline continuum';
        ctx.font = 'bold 11px "Space Mono", monospace';
        const boxW = Math.max(ctx.measureText(tipLine1).width, ctx.measureText(tipLine2).width) + 18;
        const boxH = 38;
        const bx = nx + 12 + boxW > left + plotW ? nx - boxW - 12 : nx + 12;
        const by = Math.max(top + 6, Math.min(top + plotH - boxH - 6, ny - 19));

        ctx.fillStyle = 'rgba(8, 15, 29, 0.94)';
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.6)';
        ctx.lineWidth = 1;
        ctx.fillRect(bx, by, boxW, boxH);
        ctx.strokeRect(bx, by, boxW, boxH);

        ctx.fillStyle = '#f8fafc';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(tipLine1, bx + 9, by + 6);
        ctx.fillStyle = matches.length > 0 ? '#34d399' : '#94a3b8';
        ctx.font = '10px "Space Mono", monospace';
        ctx.fillText(tipLine2, bx + 9, by + 22);
      }
    }
  }

  private computeZoomTicks(minUm: number, maxUm: number): number[] {
    const out: number[] = [];
    const step = (maxUm - minUm) / 5;
    for (let i = 0; i <= 5; i++) {
      out.push(Number((minUm + i * step).toFixed(1)));
    }
    return out;
  }
}
