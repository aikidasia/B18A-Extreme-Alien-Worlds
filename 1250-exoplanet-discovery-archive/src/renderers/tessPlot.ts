import type { WorldProgress, WorldSpec } from '../types';

export interface TessPulseWave {
  active: boolean;
  progress: number; // 0..1 across the canvas
}

export class TessPlotRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 640;
  private height = 300;
  private pad = { left: 56, right: 20, top: 26, bottom: 38 };
  private maxDays = 38;
  private pulse: TessPulseWave = { active: false, progress: 0 };
  private time = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for TESS plot');
    this.ctx = ctx;
  }

  triggerPulseWave(): void {
    this.pulse.active = true;
    this.pulse.progress = 0;
  }

  update(dt: number): void {
    this.time += dt;
    if (this.pulse.active) {
      this.pulse.progress += dt * 1.15;
      if (this.pulse.progress >= 1.25) {
        this.pulse.active = false;
        this.pulse.progress = 0;
      }
    }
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

  /** Returns index (0..2) of transit dip if click/tap landed near it, else -1 */
  hitTestTransit(clientX: number, clientY: number, world: WorldSpec): number {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const plotW = this.width - this.pad.left - this.pad.right;
    if (x < this.pad.left - 12 || x > this.width - this.pad.right + 12) return -1;
    if (y < this.pad.top - 10 || y > this.height - this.pad.bottom + 14) return -1;

    const clickedDay = ((x - this.pad.left) / Math.max(1, plotW)) * this.maxDays;
    let bestIdx = -1;
    let bestDist = Infinity;
    world.transitCenters.forEach((center, idx) => {
      const dist = Math.abs(clickedDay - center);
      if (dist < 2.35 && dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    });
    return bestIdx;
  }

  private seededNoise(seed: number): number {
    const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return (x - Math.floor(x)) * 2 - 1;
  }

  private evalDip(day: number, world: WorldSpec): number {
    let dip = 0;
    const halfDur = world.transitDurationDays * 0.5;
    for (const c of world.transitCenters) {
      const d = Math.abs(day - c);
      if (d < halfDur) {
        if (world.transitShape === 'v-shape') {
          dip = Math.max(dip, world.transitDepthPct * (1 - d / halfDur));
        } else {
          // Smooth flat-bottomed U-shaped planetary transit
          const norm = d / halfDur;
          const profile = norm < 0.55 ? 1 : Math.cos(((norm - 0.55) / 0.45) * (Math.PI / 2));
          dip = Math.max(dip, world.transitDepthPct * Math.max(0, profile));
        }
      }
    }
    return dip;
  }

  getCalibrationQuality(world: WorldSpec, prog: WorldProgress): number {
    const filterDiff = Math.abs(prog.filterValue - world.targetFilter);
    const detrendDiff = Math.abs(prog.detrendValue - world.targetDetrend);
    const filterScore = Math.max(0, 1 - filterDiff / 45);
    const detrendScore = Math.max(0, 1 - detrendDiff / 45);
    return Math.round((filterScore * 0.5 + detrendScore * 0.5) * 100);
  }

  render(world: WorldSpec, prog: WorldProgress): void {
    this.resize();
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const { left, right, top, bottom } = this.pad;
    const plotW = Math.max(10, w - left - right);
    const plotH = Math.max(10, h - top - bottom);

    // Clear dark instrument panel
    ctx.fillStyle = '#071124';
    ctx.fillRect(0, 0, w, h);

    // Grid lines
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
    ctx.lineWidth = 1;
    const yTicks = [1.0005, 1.0, 0.9995, 0.999, 0.9985];
    const minFlux = 0.9983;
    const maxFlux = 1.0007;
    const fluxToY = (flux: number): number =>
      top + ((maxFlux - flux) / (maxFlux - minFlux)) * plotH;
    const dayToX = (day: number): number => left + (day / this.maxDays) * plotW;

    ctx.font = '11px "SpaceMono", monospace';
    ctx.fillStyle = '#7dd3fc';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    for (const f of yTicks) {
      const y = fluxToY(f);
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(left + plotW, y);
      ctx.stroke();
      ctx.fillText(f.toFixed(4), left - 7, y);
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let d = 0; d <= this.maxDays; d += 5) {
      const x = dayToX(d);
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, top + plotH);
      ctx.stroke();
      ctx.fillText(`${d}d`, x, top + plotH + 7);
    }

    // Axis labels
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px "ChakraPetch", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OBSERVATION TIME (DAYS)', left + plotW * 0.5, h - 13);

    // Baseline 1.0000 reference
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(left, fluxToY(1.0));
    ctx.lineTo(left + plotW, fluxToY(1.0));
    ctx.stroke();
    ctx.restore();

    // Compute residual noise and drift based on slider accuracy
    const filterResidual =
      0.14 + 0.86 * Math.min(1, Math.abs(prog.filterValue - world.targetFilter) / 55);
    const detrendResidual =
      0.06 + 0.94 * Math.min(1, Math.abs(prog.detrendValue - world.targetDetrend) / 55);
    const cleanBonus = prog.recalibrated ? 0.62 : 1.0;

    // Highlight marked transits (or faint pulse-lit hints when calibrated)
    const quality = this.getCalibrationQuality(world, prog);
    world.transitCenters.forEach((center, idx) => {
      const x = dayToX(center);
      const isMarked = prog.markedTransits[idx];
      if (isMarked) {
        const grad = ctx.createLinearGradient(x - 16, top, x + 16, top);
        grad.addColorStop(0, 'rgba(52, 211, 153, 0)');
        grad.addColorStop(0.5, 'rgba(52, 211, 153, 0.24)');
        grad.addColorStop(1, 'rgba(52, 211, 153, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(x - 16, top, 32, plotH);

        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x, top);
        ctx.lineTo(x, top + plotH);
        ctx.stroke();

        ctx.fillStyle = '#34d399';
        ctx.font = 'bold 11px "SpaceMono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(`T${idx + 1} LOCK`, x, top + 4);
      } else if (prog.recalibrated && quality >= 70) {
        // Subtle pulsing reticle inviting player to tap the dip
        const pulseAlpha = 0.22 + 0.2 * Math.sin(this.time * 4 + idx);
        const dipY = fluxToY(1.0 - world.transitDepthPct * 0.01);
        ctx.strokeStyle = `rgba(251, 191, 36, ${pulseAlpha.toFixed(2)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, dipY, 13 + Math.sin(this.time * 3.5) * 2.5, 0, Math.PI * 2);
        ctx.stroke();
      }
    });

    // Plot noisy photometric scatter points + smoothed light curve
    const sampleCount = 190;
    const smoothPoints: Array<{ x: number; y: number }> = [];

    for (let i = 0; i <= sampleCount; i++) {
      const day = (i / sampleCount) * this.maxDays;
      const dip = this.evalDip(day, world);
      const drift =
        world.driftAmplitude *
        0.01 *
        detrendResidual *
        cleanBonus *
        (Math.sin(day * 0.24 + world.index * 1.4) * 0.7 + Math.cos(day * 0.11) * 0.3);
      const noise =
        world.noiseAmplitude *
        0.01 *
        filterResidual *
        cleanBonus *
        this.seededNoise(i + world.index * 500);

      const flux = 1.0 - dip * 0.01 + drift + noise;
      const x = dayToX(day);
      const y = Math.max(top + 2, Math.min(top + plotH - 2, fluxToY(flux)));

      ctx.fillStyle = 'rgba(125, 211, 252, 0.55)';
      ctx.beginPath();
      ctx.arc(x, y, 2.0, 0, Math.PI * 2);
      ctx.fill();

      const smoothFlux = 1.0 - dip * 0.01 + drift * 0.85 + noise * 0.28;
      smoothPoints.push({
        x,
        y: Math.max(top + 2, Math.min(top + plotH - 2, fluxToY(smoothFlux))),
      });
    }

    // Glowing detrended curve
    ctx.save();
    ctx.strokeStyle = prog.recalibrated && quality >= 70 ? '#38bdf8' : '#7dd3fc';
    ctx.lineWidth = 2.2;
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = prog.recalibrated ? 10 : 4;
    ctx.beginPath();
    smoothPoints.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.stroke();
    ctx.restore();

    // Glowing Pulse-Wave Recalibration Sweep visual feedback!
    if (this.pulse.active) {
      const waveX = left + this.pulse.progress * plotW;
      const bandW = 76;
      const grad = ctx.createLinearGradient(waveX - bandW, top, waveX + 20, top);
      grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      grad.addColorStop(0.65, 'rgba(56, 189, 248, 0.28)');
      grad.addColorStop(0.92, 'rgba(52, 211, 153, 0.62)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

      ctx.save();
      ctx.beginPath();
      ctx.rect(left, top, plotW, plotH);
      ctx.clip();
      ctx.fillStyle = grad;
      ctx.fillRect(waveX - bandW, top, bandW + 20, plotH);

      // Leading glowing energy wave line
      ctx.strokeStyle = '#6ee7b7';
      ctx.lineWidth = 2.6;
      ctx.shadowColor = '#34d399';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(waveX, top);
      ctx.lineTo(waveX, top + plotH);
      ctx.stroke();
      ctx.restore();
    }

    // Top-right shape hint badge if calibrated
    if (prog.recalibrated && quality >= 70) {
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
      ctx.strokeStyle = world.transitShape === 'v-shape' ? '#fb7185' : '#38bdf8';
      ctx.lineWidth = 1;
      const label =
        world.transitShape === 'v-shape'
          ? 'PROFILE: SHARP V-SHAPE (CHECK RV!)'
          : 'PROFILE: FLAT U-SHAPE TRANSIT';
      const tw = ctx.measureText(label).width + 18;
      ctx.beginPath();
      ctx.roundRect(left + plotW - tw - 6, top + 6, tw, 22, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = world.transitShape === 'v-shape' ? '#fda4af' : '#bae6fd';
      ctx.font = 'bold 10px "SpaceMono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, left + plotW - tw * 0.5 - 6, top + 17);
      ctx.restore();
    }
  }
}
