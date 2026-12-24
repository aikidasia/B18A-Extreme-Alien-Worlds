import { getIsochronePoints, getTurnoffForAge, tempToStarColor } from './data';
import type { ClusterPhase, StarNode } from './types';

export interface HRCallbacks {
  onSelectStar: (star: StarNode) => void;
  onHoverStar: (star: StarNode | null) => void;
}

export class HRCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: HRCallbacks;

  private width = 380;
  private height = 300;
  private dpr = 1;

  private stars: StarNode[] = [];
  private hoveredStarId: string | null = null;
  private selectedTurnoffId: string | null = null;
  private phase: ClusterPhase = 'scan';
  private showSapphireHint = true;
  private estimatedAgeGyr = 0.15;
  private time = 0;

  // Axis bounds (authentic H-R diagram: hot left -> cool right, dim bottom -> bright top)
  private readonly minTempLog = Math.log10(3000);
  private readonly maxTempLog = Math.log10(22000);
  private readonly minLumLog = Math.log10(0.03);
  private readonly maxLumLog = Math.log10(3200);

  constructor(canvas: HTMLCanvasElement, callbacks: HRCallbacks) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for H-R canvas');
    this.ctx = ctx;
    this.callbacks = callbacks;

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

  public setState(params: {
    stars: StarNode[];
    phase: ClusterPhase;
    selectedTurnoffId: string | null;
    showSapphireHint: boolean;
    estimatedAgeGyr: number;
  }): void {
    this.stars = params.stars;
    this.phase = params.phase;
    this.selectedTurnoffId = params.selectedTurnoffId;
    this.showSapphireHint = params.showSapphireHint;
    this.estimatedAgeGyr = params.estimatedAgeGyr;
  }

  public setHoveredStarId(id: string | null): void {
    this.hoveredStarId = id;
  }

  private getPlotBox(): { x: number; y: number; w: number; h: number } {
    const padLeft = 48;
    const padRight = 18;
    const padTop = 24;
    const padBottom = 38;
    return {
      x: padLeft,
      y: padTop,
      w: Math.max(80, this.width - padLeft - padRight),
      h: Math.max(80, this.height - padTop - padBottom),
    };
  }

  private starToPixel(tempK: number, lum: number): { x: number; y: number } {
    const box = this.getPlotBox();
    const tLog = Math.log10(Math.max(3000, Math.min(22000, tempK)));
    const lLog = Math.log10(Math.max(0.03, Math.min(3200, lum)));
    // Hot (maxTempLog) on LEFT, Cool (minTempLog) on RIGHT
    const nx = (this.maxTempLog - tLog) / (this.maxTempLog - this.minTempLog);
    // Bright (maxLumLog) at TOP, Dim (minLumLog) at BOTTOM
    const ny = (this.maxLumLog - lLog) / (this.maxLumLog - this.minLumLog);
    return {
      x: box.x + nx * box.w,
      y: box.y + ny * box.h,
    };
  }

  private findNearestPlottedStar(px: number, py: number, maxDist = 26): StarNode | null {
    let best: StarNode | null = null;
    let bestD2 = maxDist * maxDist;
    for (const s of this.stars) {
      if (!s.plotted) continue;
      const pos = this.starToPixel(s.tempK, s.lum);
      const dx = pos.x - px;
      const dy = pos.y - py;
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
      const rect = this.canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const hit = this.findNearestPlottedStar(px, py, 30);
      if (hit) {
        this.hoveredStarId = hit.id;
        this.callbacks.onHoverStar(hit);
        this.callbacks.onSelectStar(hit);
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const hit = this.findNearestPlottedStar(px, py, 24);
      const nextId = hit ? hit.id : null;
      if (nextId !== this.hoveredStarId) {
        this.hoveredStarId = nextId;
        this.callbacks.onHoverStar(hit);
      }
    });

    this.canvas.addEventListener('pointerleave', () => {
      this.hoveredStarId = null;
      this.callbacks.onHoverStar(null);
    });
  }

  public update(dt: number): void {
    this.time += dt;
  }

  public render(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);
    ctx.clearRect(0, 0, this.width, this.height);

    const box = this.getPlotBox();

    // Subtle dark scientific chart backdrop
    const bgGrad = ctx.createLinearGradient(box.x, box.y, box.x + box.w, box.y + box.h);
    bgGrad.addColorStop(0, 'rgba(18, 38, 72, 0.55)');
    bgGrad.addColorStop(0.55, 'rgba(10, 18, 36, 0.72)');
    bgGrad.addColorStop(1, 'rgba(34, 18, 14, 0.55)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(box.x, box.y, box.w, box.h);

    // Subtle grid lines
    ctx.strokeStyle = 'rgba(155, 195, 255, 0.12)';
    ctx.lineWidth = 1;

    const tempTicks = [20000, 12000, 8000, 5800, 4000];
    ctx.font = '700 10px SpaceMono, monospace';
    ctx.fillStyle = 'rgba(175, 205, 240, 0.78)';
    ctx.textAlign = 'center';

    for (const tk of tempTicks) {
      const p = this.starToPixel(tk, 1);
      ctx.beginPath();
      ctx.moveTo(p.x, box.y);
      ctx.lineTo(p.x, box.y + box.h);
      ctx.stroke();
      ctx.fillText(`${Math.round(tk / 1000)}kK`, p.x, box.y + box.h + 14);
    }

    const lumTicks = [0.1, 1, 10, 100, 1000];
    ctx.textAlign = 'right';
    for (const lk of lumTicks) {
      const p = this.starToPixel(5800, lk);
      ctx.beginPath();
      ctx.moveTo(box.x, p.y);
      ctx.lineTo(box.x + box.w, p.y);
      ctx.stroke();
      ctx.fillText(lk >= 1 ? `${lk}` : `${lk}`, box.x - 6, p.y + 3);
    }

    // Spectral color bar along bottom edge of plot
    const specGrad = ctx.createLinearGradient(box.x, 0, box.x + box.w, 0);
    specGrad.addColorStop(0, '#6ec5ff');
    specGrad.addColorStop(0.32, '#e2f0ff');
    specGrad.addColorStop(0.58, '#fff1bd');
    specGrad.addColorStop(0.8, '#ffae5c');
    specGrad.addColorStop(1, '#ff684a');
    ctx.fillStyle = specGrad;
    ctx.fillRect(box.x, box.y + box.h - 3, box.w, 3);

    // Axis titles
    ctx.fillStyle = 'rgba(195, 222, 255, 0.85)';
    ctx.font = '700 10px ChakraPetch, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('← HOTTER (BLUE)   TEMPERATURE   COOLER (RED) →', box.x + box.w * 0.5, box.y + box.h + 30);

    ctx.save();
    ctx.translate(14, box.y + box.h * 0.5);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('BRIGHTNESS (L☉)', 0, 0);
    ctx.restore();

    // Faint reference region labels
    ctx.font = '700 11px ChakraPetch, sans-serif';
    ctx.fillStyle = 'rgba(140, 200, 255, 0.28)';
    ctx.textAlign = 'left';
    const msLbl = this.starToPixel(9500, 12);
    ctx.fillText('MAIN SEQUENCE', msLbl.x - 24, msLbl.y + 28);

    ctx.fillStyle = 'rgba(255, 175, 110, 0.34)';
    const rgLbl = this.starToPixel(4600, 520);
    ctx.fillText('RED GIANTS', rgLbl.x - 16, rgLbl.y - 8);

    // Draw Isochrone Age Curve during calibration or after dating
    if (this.phase === 'calibrate' || this.phase === 'dated') {
      const pts = getIsochronePoints(this.estimatedAgeGyr);
      ctx.save();
      ctx.strokeStyle = this.phase === 'dated' ? '#52e3a4' : '#63d8ff';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const p = this.starToPixel(pts[i].tempK, pts[i].lum);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Isochrone knee indicator dot
      const knee = getTurnoffForAge(this.estimatedAgeGyr);
      const kp = this.starToPixel(knee.tempK, knee.lum);
      ctx.strokeStyle = this.phase === 'dated' ? '#52e3a4' : '#63d8ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(kp.x, kp.y, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Plot border
    ctx.strokeStyle = 'rgba(130, 185, 255, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(box.x, box.y, box.w, box.h);

    // Draw Plotted Stars
    let plottedCount = 0;
    for (const star of this.stars) {
      if (!star.plotted) continue;
      plottedCount++;
      const p = this.starToPixel(star.tempK, star.lum);
      const color = tempToStarColor(star.tempK);
      const isHovered = star.id === this.hoveredStarId;
      const isTurnoffSelected = star.id === this.selectedTurnoffId;
      const isTrueTurnoff = star.role === 'turnoff';

      // Gentle Sapphire Pulse Hint highlighting the exact Main-Sequence Turnoff Point
      if (isTrueTurnoff && this.showSapphireHint && this.phase === 'turnoff') {
        const pulse = (this.time * 1.15) % 1;
        const ringR = 9 + pulse * 20;
        ctx.save();
        ctx.strokeStyle = `rgba(79, 195, 255, ${(1 - pulse) * 0.9})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, ringR, 0, Math.PI * 2);
        ctx.stroke();

        // Soft steady sapphire halo
        const sapHalo = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, 22);
        sapHalo.addColorStop(0, 'rgba(79, 195, 255, 0.45)');
        sapHalo.addColorStop(1, 'rgba(79, 195, 255, 0)');
        ctx.fillStyle = sapHalo;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 22, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#8ee2ff';
        ctx.font = '700 10px SpaceMono, monospace';
        ctx.textAlign = 'left';
        ctx.fillText('TURNOFF?', p.x + 14, p.y - 8);
        ctx.restore();
      }

      // Star glow
      const glowR = isHovered || isTurnoffSelected ? 14 : 9.5;
      const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, glowR);
      g.addColorStop(0, color);
      g.addColorStop(0.5, `${color}66`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, glowR, 0, Math.PI * 2);
      ctx.fill();

      // Core dot
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, isHovered || isTurnoffSelected ? 4.2 : 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Locked turnoff ring
      if (isTurnoffSelected) {
        ctx.strokeStyle = '#52e3a4';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 10, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#52e3a4';
        ctx.font = '700 10px SpaceMono, monospace';
        ctx.textAlign = 'left';
        ctx.fillText('TURNOFF LOCKED', p.x + 13, p.y + 4);
      }

      // Blue Straggler callout
      if (star.role === 'blue_straggler' && (isHovered || this.phase === 'dated')) {
        ctx.fillStyle = '#7cd8ff';
        ctx.font = '700 10px SpaceMono, monospace';
        ctx.textAlign = 'left';
        ctx.fillText('Blue Straggler', p.x + 10, p.y - 6);
      }
    }

    // Empty state hint
    if (plottedCount === 0) {
      ctx.fillStyle = 'rgba(180, 215, 255, 0.72)';
      ctx.font = '700 13px ChakraPetch, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Scan stars on the Radar to plot them here!', box.x + box.w * 0.5, box.y + box.h * 0.5);
    }

    ctx.restore();
  }
}
