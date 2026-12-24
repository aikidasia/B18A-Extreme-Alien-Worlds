import {
  getMaxDepthKm,
  getPressureGPa,
  getTemperatureK,
  iceVIIMeltTempK,
  iceVIMeltTempK,
} from './science';
import { DepthSample, PlanetaryParams } from './types';

const MIN_T = 240;
const MAX_T = 700;
const MIN_P = 0;
const MAX_P = 11;

export class PhaseDiagramRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not acquire 2D context for P-T Phase Diagram');
    this.ctx = ctx;
  }

  render(sample: DepthSample, params: PlanetaryParams, timeSec: number): void {
    const rect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(200, Math.round(rect.width || 270));
    const cssH = Math.max(130, Math.round(rect.height || 168));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (this.canvas.width !== Math.round(cssW * dpr) || this.canvas.height !== Math.round(cssH * dpr)) {
      this.canvas.width = Math.round(cssW * dpr);
      this.canvas.height = Math.round(cssH * dpr);
    }

    const ctx = this.ctx;
    ctx.save();
    ctx.scale(dpr, dpr);

    const padL = 36;
    const padR = 10;
    const padT = 12;
    const padB = 26;
    const plotW = cssW - padL - padR;
    const plotH = cssH - padT - padB;

    const mapT = (tK: number): number => {
      const u = (Math.max(MIN_T, Math.min(MAX_T, tK)) - MIN_T) / (MAX_T - MIN_T);
      return padL + u * plotW;
    };
    const mapP = (pGPa: number): number => {
      const v = (Math.max(MIN_P, Math.min(MAX_P, pGPa)) - MIN_P) / (MAX_P - MIN_P);
      // Higher pressure downward or upward? Standard P-T chart puts Pressure on Y-axis increasing upward
      return padT + plotH - v * plotH;
    };

    // Background plate
    ctx.fillStyle = '#071429';
    ctx.fillRect(0, 0, cssW, cssH);

    // Liquid Water region fill (base)
    const liqGrad = ctx.createLinearGradient(padL, padT, padL + plotW, padT + plotH);
    liqGrad.addColorStop(0, 'rgba(14, 116, 174, 0.42)');
    liqGrad.addColorStop(1, 'rgba(8, 56, 112, 0.55)');
    ctx.fillStyle = liqGrad;
    ctx.fillRect(padL, padT, plotW, plotH);

    // Ice Ih region (low P < 0.21, low T < 273 K)
    ctx.beginPath();
    ctx.moveTo(mapT(MIN_T), mapP(0));
    ctx.lineTo(mapT(273.15), mapP(0));
    ctx.lineTo(mapT(251), mapP(0.21));
    ctx.lineTo(mapT(MIN_T), mapP(0.21));
    ctx.closePath();
    ctx.fillStyle = 'rgba(186, 230, 253, 0.45)';
    ctx.fill();

    // Ice VI region (0.63 <= P <= 2.2, T <= melt curve)
    ctx.beginPath();
    ctx.moveTo(mapT(MIN_T), mapP(0.63));
    for (let i = 0; i <= 16; i++) {
      const p = 0.63 + (i / 16) * (2.2 - 0.63);
      ctx.lineTo(mapT(iceVIMeltTempK(p)), mapP(p));
    }
    ctx.lineTo(mapT(MIN_T), mapP(2.2));
    ctx.closePath();
    ctx.fillStyle = 'rgba(99, 179, 237, 0.42)';
    ctx.fill();

    // Exotic Ice VII region (P >= 2.2 up to 11 GPa, T <= Ice VII melt curve)
    ctx.beginPath();
    ctx.moveTo(mapT(MIN_T), mapP(2.2));
    for (let i = 0; i <= 32; i++) {
      const p = 2.2 + (i / 32) * (MAX_P - 2.2);
      ctx.lineTo(mapT(iceVIIMeltTempK(p)), mapP(p));
    }
    ctx.lineTo(mapT(MIN_T), mapP(MAX_P));
    ctx.closePath();
    const ice7Grad = ctx.createLinearGradient(padL, padT, padL + plotW * 0.7, padT + plotH);
    ice7Grad.addColorStop(0, 'rgba(56, 189, 248, 0.58)');
    ice7Grad.addColorStop(0.5, 'rgba(37, 99, 235, 0.54)');
    ice7Grad.addColorStop(1, 'rgba(125, 211, 252, 0.35)');
    ctx.fillStyle = ice7Grad;
    ctx.fill();

    // Subtle grid lines
    ctx.strokeStyle = 'rgba(148, 210, 255, 0.14)';
    ctx.lineWidth = 1;
    for (const pTick of [2, 4, 6, 8, 10]) {
      const y = mapP(pTick);
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
    }
    for (const tTick of [300, 400, 500, 600]) {
      const x = mapT(tTick);
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();
    }

    // Crisp phase boundary curves
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.9)';
    ctx.lineWidth = 1.6;
    // Ice VI boundary
    ctx.beginPath();
    for (let i = 0; i <= 16; i++) {
      const p = 0.63 + (i / 16) * (2.2 - 0.63);
      const x = mapT(iceVIMeltTempK(p));
      const y = mapP(p);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Ice VII boundary
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 32; i++) {
      const p = 2.2 + (i / 32) * (MAX_P - 2.2);
      const x = mapT(iceVIIMeltTempK(p));
      const y = mapP(p);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Horizontal 2.2 GPa Ice VI / VII transition line
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)';
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(mapT(MIN_T), mapP(2.2));
    ctx.lineTo(mapT(355), mapP(2.2));
    ctx.stroke();
    ctx.setLineDash([]);

    // Planetary depth P-T profile curve
    const maxDepth = getMaxDepthKm(params.waterMassPct);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const z = (i / 40) * maxDepth;
      const p = Math.min(MAX_P, getPressureGPa(z));
      const t = getTemperatureK(z, params.heatFlux, maxDepth);
      const x = mapT(t);
      const y = mapP(p);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Region Labels
    ctx.font = 'bold 10px "ChakraPetch", sans-serif';
    ctx.fillStyle = '#e0f2fe';
    ctx.fillText('EXOTIC ICE VII', mapT(260), mapP(7.5));
    ctx.font = 'bold 9px "ChakraPetch", sans-serif';
    ctx.fillStyle = '#bae6fd';
    ctx.fillText('ICE VI', mapT(250), mapP(1.3));
    ctx.fillStyle = '#7dd3fc';
    ctx.fillText('LIQUID', mapT(520), mapP(2.6));
    ctx.fillText('WATER', mapT(520), mapP(1.6));

    // Live Probe Crosshair
    const px = mapT(sample.tempK);
    const py = mapP(Math.min(MAX_P, sample.pressureGPa));
    const pulse = 5 + Math.sin(timeSec * 5) * 2.2;

    ctx.strokeStyle = 'rgba(56, 248, 255, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, py);
    ctx.lineTo(padL + plotW, py);
    ctx.moveTo(px, padT);
    ctx.lineTo(px, padT + plotH);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(px, py, pulse + 2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(56, 248, 255, 0.28)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(px, py, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = '#38f8ff';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Axes border
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.45)';
    ctx.lineWidth = 1;
    ctx.strokeRect(padL, padT, plotW, plotH);

    // Axis ticks & labels
    ctx.fillStyle = '#94c5e8';
    ctx.font = '9px "SpaceMono", monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (const pTick of [0, 2, 5, 8, 10]) {
      ctx.fillText(`${pTick}`, padL - 4, mapP(pTick));
    }
    ctx.save();
    ctx.translate(10, padT + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#7dd3fc';
    ctx.font = 'bold 9px "ChakraPetch", sans-serif';
    ctx.fillText('PRESSURE (GPa)', 0, 0);
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#94c5e8';
    ctx.font = '9px "SpaceMono", monospace';
    for (const tTick of [300, 450, 600]) {
      ctx.fillText(`${tTick}K`, mapT(tTick), padT + plotH + 4);
    }
    ctx.fillStyle = '#7dd3fc';
    ctx.font = 'bold 9px "ChakraPetch", sans-serif';
    ctx.fillText('TEMP (K)', padL + plotW - 26, padT + plotH + 14);

    ctx.restore();
  }
}
