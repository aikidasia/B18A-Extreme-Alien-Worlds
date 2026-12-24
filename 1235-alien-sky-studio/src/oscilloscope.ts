import type { SkyOpticalState } from './types';

/**
 * Live Optics Wave Oscilloscope showing incoming starlight vs. scattered sky waves
 * across Blue (450 nm), Green (550 nm), and Red (650 nm) wavelengths.
 */
export class OpticsOscilloscope {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 280;
  private height = 112;
  private dpr = 1;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D context for oscilloscope');
    }
    this.ctx = ctx;
    this.resize();
  }

  public resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(120, Math.round(rect.width || 280));
    this.height = Math.max(60, Math.round(rect.height || 110));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
  }

  public render(timeSec: number, optics: SkyOpticalState): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // Dark observatory CRT background
    ctx.fillStyle = '#060c18';
    ctx.fillRect(0, 0, w, h);

    // Subtle phosphor reticle grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.13)';
    ctx.lineWidth = 1;
    const cols = 6;
    const rows = 4;
    for (let c = 1; c < cols; c++) {
      const x = Math.round((w / cols) * c) + 0.5;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let r = 1; r < rows; r++) {
      const y = Math.round((h / rows) * r) + 0.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Center zero-axis
    const midY = h * 0.5;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(w, midY);
    ctx.stroke();

    const maxAmp = h * 0.38;

    // 1. Incoming Starlight reference waves (subtle dashed lines)
    const channels: Array<{
      idx: 0 | 1 | 2;
      color: string;
      glow: string;
      freq: number;
      speed: number;
    }> = [
      { idx: 0, color: '#f87171', glow: 'rgba(248, 113, 113, 0.45)', freq: 2.2, speed: 2.3 }, // 650nm Red (longer wave)
      { idx: 1, color: '#4ade80', glow: 'rgba(74, 222, 128, 0.45)', freq: 3.1, speed: 3.1 }, // 550nm Green (medium wave)
      { idx: 2, color: '#60a5fa', glow: 'rgba(96, 165, 250, 0.55)', freq: 4.3, speed: 4.1 }, // 450nm Blue (short wave)
    ];

    ctx.save();
    ctx.setLineDash([3, 4]);
    ctx.lineWidth = 1;
    for (const ch of channels) {
      const amp = optics.incomingWaves[ch.idx] * maxAmp * 0.85;
      ctx.strokeStyle = ch.glow;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 4) {
        const t = x / w;
        const y = midY + Math.sin(t * Math.PI * 2 * ch.freq - timeSec * ch.speed) * amp;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();

    // 2. Live Scattered Sky Waves (bright glowing solid curves)
    ctx.save();
    for (const ch of channels) {
      const amp = optics.scatteredWaves[ch.idx] * maxAmp;
      ctx.strokeStyle = ch.color;
      ctx.lineWidth = 2.2;
      ctx.shadowColor = ch.color;
      ctx.shadowBlur = 7;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const t = x / w;
        const env = 0.85 + 0.15 * Math.sin(t * Math.PI);
        const y = midY + Math.sin(t * Math.PI * 2 * ch.freq - timeSec * ch.speed) * amp * env;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();

    // Compact corner label: Dashed = Starlight, Solid = Scattered Sky
    ctx.fillStyle = 'rgba(186, 230, 253, 0.72)';
    ctx.font = '9px SpaceMono, monospace';
    ctx.fillText('SOLID: SKY   DASH: STAR', 6, 12);
  }
}
