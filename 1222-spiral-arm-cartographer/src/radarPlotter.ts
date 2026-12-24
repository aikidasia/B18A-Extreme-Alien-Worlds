import { computeMetallicity, computeRadiation, GHZ_INNER_KLY, GHZ_OUTER_KLY, MAX_GALAXY_KLY } from './science';
import { PlotDot, SectorSample } from './types';

export class RadarPlotter {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D context for RadarPlotter');
    }
    this.ctx = context;
  }

  public render(sample: SectorSample, dots: PlotDot[], scrambled: boolean): void {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const padL = 24;
    const padR = 10;
    const padT = 16;
    const padB = 18;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    ctx.clearRect(0, 0, w, h);

    // Background
    ctx.fillStyle = '#040919';
    ctx.fillRect(0, 0, w, h);

    // Shaded Emerald Habitable Zone band (20..34 kly)
    const ghzX1 = padL + (GHZ_INNER_KLY / MAX_GALAXY_KLY) * plotW;
    const ghzX2 = padL + (GHZ_OUTER_KLY / MAX_GALAXY_KLY) * plotW;
    const grad = ctx.createLinearGradient(ghzX1, 0, ghzX2, 0);
    grad.addColorStop(0, 'rgba(16, 185, 129, 0.08)');
    grad.addColorStop(0.5, 'rgba(52, 211, 153, 0.24)');
    grad.addColorStop(1, 'rgba(16, 185, 129, 0.08)');
    ctx.fillStyle = grad;
    ctx.fillRect(ghzX1, padT, ghzX2 - ghzX1, plotH);

    // GHZ vertical dashed boundaries
    ctx.save();
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ghzX1, padT);
    ctx.lineTo(ghzX1, padT + plotH);
    ctx.moveTo(ghzX2, padT);
    ctx.lineTo(ghzX2, padT + plotH);
    ctx.stroke();
    ctx.restore();

    // Subtle horizontal grid lines
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 2; i++) {
      const y = padT + (plotH * i) / 2;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
    }

    // Metallicity curve (gold)
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 50; i++) {
      const r = (i / 50) * MAX_GALAXY_KLY;
      const m = computeMetallicity(r, 0);
      // Map metallicity [-0.70 .. +0.50] to [0 .. 1]
      const normM = Math.max(0, Math.min(1, (m + 0.7) / 1.2));
      const x = padL + (r / MAX_GALAXY_KLY) * plotW;
      const y = padT + (1 - normM) * plotH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Supernova Radiation curve (coral-red)
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 50; i++) {
      const r = (i / 50) * MAX_GALAXY_KLY;
      const { radiationPct } = computeRadiation(r, 0);
      const normRad = Math.max(0, Math.min(1, radiationPct / 100));
      const x = padL + (r / MAX_GALAXY_KLY) * plotW;
      const y = padT + (1 - normRad) * plotH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Plotted charted sector dots
    for (const d of dots) {
      const x = padL + (d.radiusKly / MAX_GALAXY_KLY) * plotW;
      const normM = Math.max(0, Math.min(1, (d.metallicityDex + 0.7) / 1.2));
      const y = padT + (1 - normM) * plotH;
      ctx.fillStyle =
        d.zone === 'habitable' ? '#34d399' : d.zone === 'core_sterilized' ? '#fb7185' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(x, y, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Live scanner cursor line
    const cursorX = padL + (sample.radiusKly / MAX_GALAXY_KLY) * plotW;
    ctx.strokeStyle = scrambled ? '#f43f5e' : '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cursorX, padT);
    ctx.lineTo(cursorX, padT + plotH);
    ctx.stroke();

    // Cursor intersection dots on both curves
    if (!scrambled) {
      const normM = Math.max(0, Math.min(1, (sample.metallicityDex + 0.7) / 1.2));
      const yM = padT + (1 - normM) * plotH;
      const normR = Math.max(0, Math.min(1, sample.radiationPct / 100));
      const yR = padT + (1 - normR) * plotH;

      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(cursorX, yM, 3.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(cursorX, yR, 3.6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Static noise overlay during cosmic ray scramble
      ctx.fillStyle = 'rgba(244, 63, 94, 0.22)';
      for (let i = 0; i < 18; i++) {
        const rx = padL + Math.random() * plotW;
        const ry = padT + Math.random() * plotH;
        ctx.fillRect(rx, ry, 18 + Math.random() * 24, 2);
      }
    }

    // Legend labels at top (cleanly separated)
    ctx.font = 'bold 9px SpaceMono, monospace';
    ctx.fillStyle = '#fbbf24';
    ctx.fillText('METALS', padL, 11);
    ctx.fillStyle = '#fb7185';
    ctx.fillText('RAD', padL + 48, 11);
    ctx.fillStyle = '#34d399';
    ctx.fillText('GHZ RING', ghzX1 + 8, 11);

    // X-axis labels
    ctx.fillStyle = '#94a3b8';
    ctx.font = '9px SpaceMono, monospace';
    ctx.fillText('0', padL - 2, h - 5);
    ctx.fillText('25 kly', padL + plotW * 0.44, h - 5);
    ctx.fillText('50', padL + plotW - 12, h - 5);
  }
}
