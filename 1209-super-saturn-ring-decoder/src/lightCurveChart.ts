import { CURVE_SAMPLES, TOTAL_DAYS, getAffectedDayIndices } from './simulation';
import { DustStormState, LevelConfig, SimulationMetrics } from './types';

export interface ChartHighlight {
  type: 'band' | 'gap';
  index: number;
}

export class LightCurveChart {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private dpr = 1;
  private cssWidth = 400;
  private cssHeight = 160;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D context for light curve chart');
    }
    this.ctx = ctx;
    this.resize();
  }

  public resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(220, Math.floor(rect.width));
    const h = Math.max(96, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (w === this.cssWidth && h === this.cssHeight && dpr === this.dpr) {
      return;
    }
    this.cssWidth = w;
    this.cssHeight = h;
    this.dpr = dpr;
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
  }

  public render(
    level: LevelConfig,
    metrics: SimulationMetrics,
    transitDay: number,
    storm: DustStormState,
    highlight: ChartHighlight | null,
    showBandTracer: boolean
  ): void {
    this.resize();
    const ctx = this.ctx;
    const w = this.cssWidth;
    const h = this.cssHeight;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Clear background
    ctx.fillStyle = '#050916';
    ctx.fillRect(0, 0, w, h);

    // Plot area margins for precision axes
    const padL = 42;
    const padR = 14;
    const padT = 12;
    const padB = 24;
    const plotW = Math.max(80, w - padL - padR);
    const plotH = Math.max(40, h - padT - padB);

    const xForIndex = (idx: number): number =>
      padL + (idx / (CURVE_SAMPLES - 1)) * plotW;
    const xForDay = (day: number): number =>
      padL + (day / TOTAL_DAYS) * plotW;
    const yForBrightness = (pct: number): number =>
      padT + (1 - pct / 100) * plotH;

    // Optional Band/Gap Highlight Tracer zone
    if (showBandTracer && highlight) {
      let rMin = 0;
      let rMax = 0;
      let fill = 'rgba(246, 196, 83, 0.14)';
      if (highlight.type === 'band' && level.bands[highlight.index]) {
        const b = level.bands[highlight.index];
        rMin = b.innerRadius;
        rMax = b.outerRadius;
      } else if (highlight.type === 'gap' && level.gaps[highlight.index]) {
        const g = level.gaps[highlight.index];
        rMin = Math.max(0.12, g.centerRadius - g.maxHalfWidth);
        rMax = Math.min(1.0, g.centerRadius + g.maxHalfWidth);
        fill = 'rgba(92, 225, 255, 0.16)';
      }
      const flags = getAffectedDayIndices(level.impactParam, rMin, rMax);
      ctx.fillStyle = fill;
      const stepW = plotW / (CURVE_SAMPLES - 1) + 0.8;
      for (let i = 0; i < CURVE_SAMPLES; i++) {
        if (flags[i]) {
          ctx.fillRect(xForIndex(i) - stepW * 0.5, padT, stepW, plotH);
        }
      }
    }

    // Horizontal brightness markers (100%, 75%, 50%, 25%, 0%)
    ctx.font = '10px "Space Mono", monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const yTicks = [100, 75, 50, 25, 0];
    for (const val of yTicks) {
      const y = yForBrightness(val);
      ctx.strokeStyle = val === 100 ? 'rgba(92, 225, 255, 0.25)' : 'rgba(130, 160, 210, 0.14)';
      ctx.lineWidth = val === 100 ? 1.2 : 1;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();

      ctx.fillStyle = val === 100 ? '#8be8ff' : '#7f93ba';
      ctx.fillText(`${val}%`, padL - 6, y);
    }

    // Vertical day markers (0, 14, 28, 42, 56)
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const dayTicks = [0, 14, 28, 42, 56];
    for (const d of dayTicks) {
      const x = xForDay(d);
      ctx.strokeStyle = d === 28 ? 'rgba(246, 196, 83, 0.26)' : 'rgba(130, 160, 210, 0.12)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();

      ctx.fillStyle = d === 28 ? '#f6c453' : '#7f93ba';
      ctx.fillText(`D${d}`, x, padT + plotH + 5);
    }

    // Shaded mismatch band between observed and model curves
    ctx.beginPath();
    for (let i = 0; i < CURVE_SAMPLES; i++) {
      const x = xForIndex(i);
      const y = yForBrightness(metrics.observedCurve[i]);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    for (let i = CURVE_SAMPLES - 1; i >= 0; i--) {
      const x = xForIndex(i);
      const y = yForBrightness(metrics.modelCurve[i]);
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle =
      metrics.accuracy >= level.passThreshold
        ? 'rgba(92, 242, 162, 0.12)'
        : 'rgba(255, 130, 70, 0.14)';
    ctx.fill();

    // Observed telescope light curve (electric cyan)
    ctx.save();
    ctx.strokeStyle = storm.active ? 'rgba(255, 160, 96, 0.92)' : '#5ce1ff';
    ctx.lineWidth = 2.1;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i < CURVE_SAMPLES; i++) {
      const x = xForIndex(i);
      const y = yForBrightness(metrics.observedCurve[i]);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    // Player ring model light curve (radiant gold)
    ctx.save();
    ctx.strokeStyle = '#f6c453';
    ctx.lineWidth = 2.4;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i < CURVE_SAMPLES; i++) {
      const x = xForIndex(i);
      const y = yForBrightness(metrics.modelCurve[i]);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    // Live vertical transit scanhead synced to orbital simulation day
    const scanX = xForDay(transitDay);
    const sampleIdx = Math.min(
      CURVE_SAMPLES - 1,
      Math.max(0, Math.round((transitDay / TOTAL_DAYS) * (CURVE_SAMPLES - 1)))
    );
    const scanY = yForBrightness(metrics.modelCurve[sampleIdx]);

    ctx.strokeStyle = 'rgba(255, 226, 138, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(scanX, padT);
    ctx.lineTo(scanX, padT + plotH);
    ctx.stroke();
    ctx.setLineDash([]);

    // Glowing scanhead dot
    ctx.fillStyle = '#ffe28a';
    ctx.beginPath();
    ctx.arc(scanX, scanY, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#090e1c';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Dust storm visual static haze overlay
    if (storm.active && storm.intensity > 0.05) {
      ctx.fillStyle = `rgba(255, 138, 60, ${0.09 * storm.intensity})`;
      ctx.fillRect(padL, padT, plotW, plotH);
      ctx.fillStyle = `rgba(255, 210, 150, ${0.42 * storm.intensity})`;
      for (let s = 0; s < 26; s++) {
        const sx = padL + ((s * 43 + storm.seed * 190) % plotW);
        const sy = padT + ((s * 29 + storm.seed * 110) % plotH);
        ctx.fillRect(sx, sy, 2.2, 2.2);
      }
    }

    // Crisp outer plot border
    ctx.strokeStyle = 'rgba(92, 225, 255, 0.28)';
    ctx.lineWidth = 1;
    ctx.strokeRect(padL, padT, plotW, plotH);

    ctx.restore();
  }
}
