import type { WorldProgress, WorldSpec } from '../types';

export class RvPlotRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 640;
  private height = 300;
  private time = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for RV plot');
    this.ctx = ctx;
  }

  update(dt: number): void {
    this.time += dt;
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

  /** Returns 0..100 fit score for the player's current amplitude & phase guess */
  getFitScore(world: WorldSpec, prog: WorldProgress): number {
    const ampErr = Math.abs(prog.rvAmplitudeGuess - world.rvAmplitude) / world.rvMaxScale;
    let phaseDiff = Math.abs(prog.rvPhaseGuess - world.rvPhase);
    if (phaseDiff > 0.5) phaseDiff = 1 - phaseDiff;
    const score = Math.max(0, 1 - ampErr * 2.6 - phaseDiff * 2.8);
    return Math.round(score * 100);
  }

  render(world: WorldSpec, prog: WorldProgress): void {
    this.resize();
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.fillStyle = '#071124';
    ctx.fillRect(0, 0, w, h);

    // Top strip: Animated Star Wobble + Doppler Optical Spectrum Bar
    const stripH = 56;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.fillRect(0, 0, w, stripH);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
    ctx.beginPath();
    ctx.moveTo(0, stripH);
    ctx.lineTo(w, stripH);
    ctx.stroke();

    const orbitalAngle = this.time * 1.45;
    const dopplerNorm = Math.sin(orbitalAngle); // -1 (blueshift) to +1 (redshift)

    // Left mini star-wobble diagram
    const cx = 62;
    const cy = stripH * 0.5;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 28, 12, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Orbiting body
    const px = cx + Math.cos(orbitalAngle) * 28;
    const py = cy + Math.sin(orbitalAngle) * 12;
    ctx.fillStyle = world.isBinaryFalsePositive ? '#fb7185' : '#38bdf8';
    ctx.beginPath();
    ctx.arc(px, py, world.isBinaryFalsePositive ? 5 : 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Wobbling host star
    const wobbleAmp = world.isBinaryFalsePositive ? 7.5 : 3.2;
    const sx = cx - Math.cos(orbitalAngle) * wobbleAmp;
    const sy = cy - Math.sin(orbitalAngle) * (wobbleAmp * 0.45);
    ctx.save();
    ctx.fillStyle = '#fde68a';
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(sx, sy, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Right live Doppler spectral line bar
    const barX = 112;
    const barW = Math.max(80, w - barX - 18);
    const barY = 14;
    const barH = 18;
    const specGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
    specGrad.addColorStop(0, '#3b82f6');
    specGrad.addColorStop(0.28, '#22d3ee');
    specGrad.addColorStop(0.55, '#4ade80');
    specGrad.addColorStop(0.78, '#facc15');
    specGrad.addColorStop(1, '#ef4444');
    ctx.fillStyle = specGrad;
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, 4);
    ctx.fill();

    // Shifting dark absorption lines
    const lineFracs = [0.22, 0.46, 0.72, 0.85];
    const shiftPx = dopplerNorm * (world.isBinaryFalsePositive ? 13 : 5.5);
    ctx.strokeStyle = '#030712';
    ctx.lineWidth = 2.4;
    for (const f of lineFracs) {
      const lx = barX + f * barW + shiftPx;
      ctx.beginPath();
      ctx.moveTo(lx, barY);
      ctx.lineTo(lx, barY + barH);
      ctx.stroke();
    }

    ctx.font = 'bold 10px "SpaceMono", monospace';
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillStyle = dopplerNorm < 0 ? '#38bdf8' : '#fb7185';
    ctx.fillText(
      dopplerNorm < 0 ? '◀ BLUESHIFT (TOWARD EARTH)' : 'REDSHIFT (AWAY FROM EARTH) ▶',
      barX,
      barY + barH + 5,
    );

    // Main Radial Velocity Curve Plot
    const pad = { left: 56, right: 20, top: stripH + 18, bottom: 34 };
    const plotW = Math.max(10, w - pad.left - pad.right);
    const plotH = Math.max(10, h - pad.top - pad.bottom);
    const maxV = world.rvMaxScale;

    const phaseToX = (p: number): number => pad.left + p * plotW;
    const velToY = (v: number): number => pad.top + ((maxV - v) / (2 * maxV)) * plotH;

    // Grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
    ctx.lineWidth = 1;
    const yVals = [maxV, maxV * 0.5, 0, -maxV * 0.5, -maxV];
    ctx.font = '10px "SpaceMono", monospace';
    ctx.fillStyle = '#7dd3fc';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (const v of yVals) {
      const y = velToY(v);
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + plotW, y);
      ctx.stroke();
      ctx.fillText(`${v > 0 ? '+' : ''}${v.toFixed(1)}`, pad.left - 7, y);
    }

    // Zero velocity dashed axis
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(pad.left, velToY(0));
    ctx.lineTo(pad.left + plotW, velToY(0));
    ctx.stroke();
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let i = 0; i <= 4; i++) {
      const p = i * 0.25;
      const x = phaseToX(p);
      ctx.beginPath();
      ctx.moveTo(x, pad.top);
      ctx.lineTo(x, pad.top + plotH);
      ctx.stroke();
      ctx.fillText(p.toFixed(2), x, pad.top + plotH + 6);
    }

    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px "ChakraPetch", sans-serif';
    ctx.fillText(
      `ORBITAL PHASE (0.0 – 1.0)  •  VELOCITY UNIT: ${world.rvUnit.toUpperCase()}`,
      pad.left + plotW * 0.5,
      h - 12,
    );

    // Observed RV data points with error bars
    const obsCount = 16;
    for (let i = 0; i < obsCount; i++) {
      const p = (i + 0.5) / obsCount;
      const jitter = Math.sin(i * 19.3 + world.index * 5) * maxV * 0.032;
      const v = world.rvAmplitude * Math.sin((p - world.rvPhase) * Math.PI * 2) + jitter;
      const x = phaseToX(p);
      const y = velToY(v);

      ctx.strokeStyle = 'rgba(251, 191, 36, 0.5)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x, y - 6);
      ctx.lineTo(x, y + 6);
      ctx.stroke();

      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(x, y, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Player's fitted sine curve
    const fit = this.getFitScore(world, prog);
    const aligned = fit >= 88;
    ctx.save();
    ctx.strokeStyle = aligned ? '#34d399' : '#38bdf8';
    ctx.lineWidth = 2.8;
    ctx.shadowColor = aligned ? '#34d399' : '#38bdf8';
    ctx.shadowBlur = aligned ? 12 : 6;
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const p = i / 120;
      const v = prog.rvAmplitudeGuess * Math.sin((p - prog.rvPhaseGuess) * Math.PI * 2);
      const x = phaseToX(p);
      const y = Math.max(pad.top, Math.min(pad.top + plotH, velToY(v)));
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    // Scale alert banner for Binary Star
    if (world.isBinaryFalsePositive) {
      ctx.save();
      ctx.fillStyle = 'rgba(136, 19, 55, 0.84)';
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 1;
      const msg = 'SCALE ALERT: KM/S (1,000× PLANETARY WOBBLE!)';
      const tw = ctx.measureText(msg).width + 20;
      ctx.beginPath();
      ctx.roundRect(pad.left + plotW - tw - 6, pad.top + 6, tw, 22, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fecdd3';
      ctx.font = 'bold 10px "SpaceMono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(msg, pad.left + plotW - tw * 0.5 - 6, pad.top + 17);
      ctx.restore();
    }
  }
}
