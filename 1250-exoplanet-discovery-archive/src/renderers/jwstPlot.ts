import { MOLECULES } from '../data/worlds';
import type { MoleculeId, WorldProgress, WorldSpec } from '../types';

export class JwstPlotRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 640;
  private height = 300;
  private minWave = 1.0;
  private maxWave = 5.4;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for JWST plot');
    this.ctx = ctx;
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = rect.width;
    this.height = rect.height;
    this.canvas.width = Math.floor(rect.width * dpr);
    this.canvas.height = Math.floor(rect.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private evalSpectrum(wave: number, molecules: MoleculeId[]): number {
    let val = 0.16;
    for (const id of molecules) {
      const spec = MOLECULES[id];
      if (!spec) continue;
      for (const b of spec.bands) {
        const d = (wave - b.center) / b.width;
        val += b.strength * 0.68 * Math.exp(-0.5 * d * d);
      }
    }
    return Math.min(1.05, val);
  }

  render(world: WorldSpec, prog: WorldProgress): void {
    this.resize();
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const pad = { left: 54, right: 20, top: 28, bottom: 38 };
    const plotW = Math.max(10, w - pad.left - pad.right);
    const plotH = Math.max(10, h - pad.top - pad.bottom);

    ctx.fillStyle = '#071124';
    ctx.fillRect(0, 0, w, h);

    const waveToX = (lam: number): number =>
      pad.left + ((lam - this.minWave) / (this.maxWave - this.minWave)) * plotW;
    const absToY = (a: number): number => pad.top + (1 - a / 1.15) * plotH;

    // Grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
    ctx.lineWidth = 1;
    ctx.font = '10px "SpaceMono", monospace';
    ctx.fillStyle = '#7dd3fc';

    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let a = 0; a <= 1.0; a += 0.25) {
      const y = absToY(a);
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + plotW, y);
      ctx.stroke();
      ctx.fillText(`${Math.round(a * 100)}%`, pad.left - 7, y);
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let lam = 1.0; lam <= 5.0; lam += 0.5) {
      const x = waveToX(lam);
      ctx.beginPath();
      ctx.moveTo(x, pad.top);
      ctx.lineTo(x, pad.top + plotH);
      ctx.stroke();
      ctx.fillText(`${lam.toFixed(1)}μm`, x, pad.top + plotH + 7);
    }

    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px "ChakraPetch", sans-serif';
    ctx.fillText('INFRARED WAVELENGTH (MICRONS • JWST NIRSpec)', pad.left + plotW * 0.5, h - 12);

    // Draw highlighted reference bands for player's toggled molecules
    for (const id of prog.selectedMolecules) {
      const spec = MOLECULES[id];
      if (!spec) continue;
      for (const b of spec.bands) {
        const x1 = waveToX(b.center - b.width * 1.15);
        const x2 = waveToX(b.center + b.width * 1.15);
        ctx.save();
        ctx.fillStyle = `${spec.color}28`;
        ctx.fillRect(x1, pad.top, x2 - x1, plotH);
        ctx.strokeStyle = `${spec.color}99`;
        ctx.lineWidth = 1.3;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(waveToX(b.center), pad.top);
        ctx.lineTo(waveToX(b.center), pad.top + plotH);
        ctx.stroke();

        ctx.fillStyle = spec.color;
        ctx.font = 'bold 11px "SpaceMono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(spec.formula, waveToX(b.center), pad.top + 5);
        ctx.restore();
      }
    }

    // Draw player's composite model curve if any molecules selected
    if (prog.selectedMolecules.length > 0) {
      ctx.save();
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.4;
      ctx.shadowColor = '#34d399';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      for (let i = 0; i <= 140; i++) {
        const lam = this.minWave + (i / 140) * (this.maxWave - this.minWave);
        const y = absToY(this.evalSpectrum(lam, prog.selectedMolecules));
        const x = waveToX(lam);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Draw observed JWST spectrum curve + error-bar data points
    ctx.save();
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.72)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 140; i++) {
      const lam = this.minWave + (i / 140) * (this.maxWave - this.minWave);
      const y = absToY(this.evalSpectrum(lam, world.presentMolecules));
      const x = waveToX(lam);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    const pointCount = 34;
    for (let i = 0; i < pointCount; i++) {
      const lam = this.minWave + ((i + 0.5) / pointCount) * (this.maxWave - this.minWave);
      const jitter = Math.sin(i * 11.7 + world.index * 3.1) * 0.028;
      const val = Math.max(0.05, this.evalSpectrum(lam, world.presentMolecules) + jitter);
      const x = waveToX(lam);
      const y = absToY(val);

      ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, y - 7);
      ctx.lineTo(x, y + 7);
      ctx.stroke();

      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
