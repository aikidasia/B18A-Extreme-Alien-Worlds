import { CATALOG_EXOPLANETS } from '../data/scienceData';
import { PlanetSnapshot } from '../types';

export class RadiusValleyChart {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private onScrub: (timeMyr: number) => void;
  private dragging = false;

  // Chart inner plot margins (CSS px)
  private pad = { left: 34, right: 12, top: 14, bottom: 22 };
  private minR = 0.85;
  private maxR = 12.5;

  constructor(canvas: HTMLCanvasElement, onScrub: (timeMyr: number) => void) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not initialize 2D context for RadiusValleyChart');
    this.ctx = ctx;
    this.onScrub = onScrub;
    this.bindInput();
  }

  private bindInput(): void {
    const scrubFromEvent = (e: PointerEvent) => {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width <= 0) return;
      const xCss = e.clientX - rect.left;
      const plotW = Math.max(1, rect.width - this.pad.left - this.pad.right);
      const frac = Math.max(0, Math.min(1, (xCss - this.pad.left) / plotW));
      this.onScrub(Math.round(frac * 200) / 2); // 0.5 Myr steps
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      this.dragging = true;
      this.canvas.setPointerCapture(e.pointerId);
      scrubFromEvent(e);
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (this.dragging) scrubFromEvent(e);
    });
    const endDrag = () => {
      this.dragging = false;
    };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);
  }

  private radiusToY(r: number, plotTop: number, plotH: number): number {
    const clamped = Math.max(this.minR, Math.min(this.maxR, r));
    const logMin = Math.log10(this.minR);
    const logMax = Math.log10(this.maxR);
    const norm = (Math.log10(clamped) - logMin) / (logMax - logMin);
    return plotTop + plotH * (1 - norm);
  }

  public render(trajectory: PlanetSnapshot[], current: PlanetSnapshot, pulseTimeSec: number): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = this.canvas.clientWidth || 286;
    const cssH = this.canvas.clientHeight || 175;
    const targetW = Math.round(cssW * dpr);
    const targetH = Math.round(cssH * dpr);
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }

    const ctx = this.ctx;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, cssW, cssH);

    const { left, right, top, bottom } = this.pad;
    const plotW = Math.max(10, cssW - left - right);
    const plotH = Math.max(10, cssH - top - bottom);

    // 1. Zone background bands
    const y20 = this.radiusToY(2.0, top, plotH);
    const y15 = this.radiusToY(1.5, top, plotH);

    // Sub-Neptune / Super-Puff zone (> 2.0 R⊕)
    ctx.fillStyle = 'rgba(255, 159, 214, 0.11)';
    ctx.fillRect(left, top, plotW, y20 - top);

    // Fulton Radius Valley (1.5 - 2.0 R⊕)
    ctx.fillStyle = 'rgba(255, 224, 138, 0.22)';
    ctx.fillRect(left, y20, plotW, y15 - y20);

    // Super-Earth zone (< 1.5 R⊕)
    ctx.fillStyle = 'rgba(143, 245, 220, 0.11)';
    ctx.fillRect(left, y15, plotW, top + plotH - y15);

    // Valley dashed boundaries
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(255, 224, 138, 0.65)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(left, y20);
    ctx.lineTo(left + plotW, y20);
    ctx.moveTo(left, y15);
    ctx.lineTo(left + plotW, y15);
    ctx.stroke();
    ctx.restore();

    // 2. Background exoplanet catalog scatter dots
    for (const dot of CATALOG_EXOPLANETS) {
      const dx = left + dot.xNorm * plotW;
      const dy = this.radiusToY(dot.radiusEarth, top, plotH);
      ctx.fillStyle =
        dot.radiusEarth < 1.5
          ? 'rgba(143, 245, 220, 0.34)'
          : dot.radiusEarth > 2.0
            ? 'rgba(255, 175, 224, 0.34)'
            : 'rgba(255, 224, 138, 0.32)';
      ctx.beginPath();
      ctx.arc(dx, dy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Axes & Y-axis ticks
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(left, top);
    ctx.lineTo(left, top + plotH);
    ctx.lineTo(left + plotW, top + plotH);
    ctx.stroke();

    ctx.font = '10px "Varela Round", sans-serif';
    ctx.fillStyle = '#d2c6f0';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (const tickR of [1, 1.5, 2, 4, 8]) {
      const ty = this.radiusToY(tickR, top, plotH);
      ctx.fillText(`${tickR}`, left - 5, ty);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.beginPath();
      ctx.moveTo(left, ty);
      ctx.lineTo(left + plotW, ty);
      ctx.stroke();
    }

    // X-axis ticks (0, 50, 100 Myr)
    ctx.textBaseline = 'top';
    for (const tTick of [0, 50, 100]) {
      const tx = left + (tTick / 100) * plotW;
      ctx.textAlign = tTick === 0 ? 'left' : tTick === 100 ? 'right' : 'center';
      ctx.fillText(`${tTick} Myr`, tx, top + plotH + 5);
    }

    // Valley inline label
    ctx.font = 'bold 9.5px "Varela Round", sans-serif';
    ctx.fillStyle = 'rgba(255, 236, 175, 0.92)';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('RADIUS VALLEY', left + plotW - 4, (y15 + y20) * 0.5);

    // Y-axis title
    ctx.save();
    ctx.font = '10px "Varela Round", sans-serif';
    ctx.fillStyle = '#ffbce3';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('R⊕', 4, 2);
    ctx.restore();

    // 4. Full predicted trajectory curve (0..100 Myr)
    if (trajectory.length > 1) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 2;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      trajectory.forEach((pt, idx) => {
        const px = left + (pt.timeMyr / 100) * plotW;
        const py = this.radiusToY(pt.radiusEarth, top, plotH);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
      ctx.restore();

      // Elapsed glowing trail up to current.timeMyr
      const grad = ctx.createLinearGradient(left, top, left + plotW, top + plotH);
      grad.addColorStop(0, '#ff9fd6');
      grad.addColorStop(0.55, '#ffe08a');
      grad.addColorStop(1, '#8ff5dc');

      ctx.save();
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      let started = false;
      for (const pt of trajectory) {
        if (pt.timeMyr > current.timeMyr) break;
        const px = left + (pt.timeMyr / 100) * plotW;
        const py = this.radiusToY(pt.radiusEarth, top, plotH);
        if (!started) {
          ctx.moveTo(px, py);
          started = true;
        } else {
          ctx.lineTo(px, py);
        }
      }
      const curX = left + (current.timeMyr / 100) * plotW;
      const curY = this.radiusToY(current.radiusEarth, top, plotH);
      if (!started) ctx.moveTo(curX, curY);
      else ctx.lineTo(curX, curY);
      ctx.stroke();
      ctx.restore();
    }

    // 5. Current planet pulsing marker
    const curX = left + (current.timeMyr / 100) * plotW;
    const curY = this.radiusToY(current.radiusEarth, top, plotH);
    const pulse = 7 + Math.sin(pulseTimeSec * 5.2) * 2.2;

    ctx.fillStyle = 'rgba(255, 224, 138, 0.35)';
    ctx.beginPath();
    ctx.arc(curX, curY, pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#ff6ec7';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(curX, curY, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }
}
