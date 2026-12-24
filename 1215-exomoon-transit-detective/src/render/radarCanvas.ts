import type { EpochAnalysis, SineFitResult } from '../types';

export interface RadarRenderParams {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  epochCount: number;
  currentEpoch: number;
  analyses: Record<number, EpochAnalysis>;
  sineFit: SineFitResult;
  timeSec: number;
}

export function renderOCRadarPlot(p: RadarRenderParams): void {
  const { ctx, width, height, epochCount, currentEpoch, analyses, sineFit, timeSec } = p;
  if (width <= 0 || height <= 0) return;

  ctx.save();
  ctx.fillStyle = '#0D142E';
  ctx.fillRect(0, 0, width, height);

  const showPolarInset = width >= 300 && height >= 135;
  const insetSize = showPolarInset ? Math.min(82, height - 34) : 0;
  const padLeft = 40;
  const padRight = showPolarInset ? insetSize + 18 : 14;
  const padTop = 26;
  const padBottom = 24;
  const plotW = Math.max(60, width - padLeft - padRight);
  const plotH = Math.max(50, height - padTop - padBottom);

  const maxOC = 25; // -25m .. +25m
  const epochToX = (e: number) => padLeft + ((e - 0.6) / (epochCount - 0.2)) * plotW;
  const ocToY = (oc: number) => padTop + (0.5 - oc / (2 * maxOC)) * plotH;

  // Title & Sine Fit indicator
  ctx.font = '700 10px "Chakra Petch", sans-serif';
  ctx.fillStyle = '#94A3B8';
  ctx.textAlign = 'left';
  const leftTitle = plotW < 320 ? 'O−C TIMING' : 'O−C TIMING PLOT (EARLY − / LATE +)';
  ctx.fillText(leftTitle, padLeft, 15);

  // Fit readout badge
  const plottedCount = Object.values(analyses).filter((a) => a.markedOCMinutes !== null).length;
  ctx.textAlign = 'right';
  if (plottedCount >= 3 && sineFit.valid) {
    const pct = Math.round(sineFit.rSquared * 100);
    const isWave = sineFit.rSquared >= 0.68 && sineFit.amplitudeMin >= 5.0;
    const isFlat = sineFit.rmsScatterMin < 3.0;
    ctx.fillStyle = isWave ? '#34D399' : isFlat ? '#38BDF8' : '#FBBF24';
    const status = isWave
      ? `SINE FIT ${pct}% • WAVE`
      : isFlat
        ? `FLAT (${sineFit.rmsScatterMin.toFixed(1)}m)`
        : `SCATTER (${pct}%)`;
    ctx.fillText(status, padLeft + plotW, 15);
  } else {
    ctx.fillStyle = '#64748B';
    ctx.fillText(`MARK ${Math.max(0, 3 - plottedCount)} MORE FOR FIT`, padLeft + plotW, 15);
  }

  // Grid & Y labels
  ctx.font = '10px "Space Mono", monospace';
  for (const v of [20, 10, 0, -10, -20]) {
    const y = ocToY(v);
    ctx.strokeStyle = v === 0 ? 'rgba(251, 191, 36, 0.55)' : 'rgba(148, 163, 184, 0.12)';
    ctx.lineWidth = v === 0 ? 1.2 : 1;
    if (v === 0) ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(padLeft + plotW, y);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = v === 0 ? '#FBBF24' : '#64748B';
    ctx.textAlign = 'right';
    ctx.fillText(`${v > 0 ? '+' : ''}${v}m`, padLeft - 5, y + 3);
  }

  // X axis Epoch labels
  ctx.textAlign = 'center';
  for (let e = 1; e <= epochCount; e++) {
    const x = epochToX(e);
    ctx.strokeStyle = e === currentEpoch ? 'rgba(56, 189, 248, 0.25)' : 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, padTop);
    ctx.lineTo(x, padTop + plotH);
    ctx.stroke();

    ctx.fillStyle = e === currentEpoch ? '#38BDF8' : '#64748B';
    ctx.fillText(`E${e}`, x, padTop + plotH + 14);
  }

  // Plot fitted sine wave when >= 3 points
  if (plottedCount >= 3 && sineFit.valid && sineFit.amplitudeMin >= 3.5) {
    const isStrong = sineFit.rSquared >= 0.68 && sineFit.amplitudeMin >= 5.0;
    ctx.strokeStyle = isStrong ? 'rgba(52, 211, 153, 0.85)' : 'rgba(251, 191, 36, 0.45)';
    ctx.lineWidth = isStrong ? 2 : 1.5;
    if (!isStrong) ctx.setLineDash([4, 4]);
    ctx.beginPath();
    const w = (2 * Math.PI) / sineFit.periodEpochs;
    for (let i = 0; i <= 80; i++) {
      const e = 0.7 + (i / 80) * (epochCount - 0.4);
      const yVal = Math.max(
        -maxOC,
        Math.min(maxOC, sineFit.amplitudeMin * Math.sin(w * e + sineFit.phaseRad) + sineFit.offsetMin)
      );
      const x = epochToX(e);
      const y = ocToY(yVal);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Plot marked O-C points
  for (let e = 1; e <= epochCount; e++) {
    const an = analyses[e];
    if (!an || an.markedOCMinutes === null) continue;
    const x = epochToX(e);
    const y = ocToY(Math.max(-maxOC, Math.min(maxOC, an.markedOCMinutes)));

    // Stem to 0-line
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, ocToY(0));
    ctx.lineTo(x, y);
    ctx.stroke();

    // Point dot
    const isActive = e === currentEpoch;
    ctx.fillStyle = isActive ? '#34D399' : '#38BDF8';
    ctx.beginPath();
    ctx.arc(x, y, isActive ? 5.2 : 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0B1026';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // Plot border
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(padLeft, padTop, plotW, plotH);

  // Coordinate Radar Phase Dial inset
  if (showPolarInset) {
    const rCx = width - insetSize * 0.5 - 8;
    const rCy = padTop + plotH * 0.5;
    const rad = insetSize * 0.46;

    // Rings
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.lineWidth = 1;
    for (const frac of [0.35, 0.68, 1.0]) {
      ctx.beginPath();
      ctx.arc(rCx, rCy, rad * frac, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Crosshairs
    ctx.beginPath();
    ctx.moveTo(rCx - rad, rCy);
    ctx.lineTo(rCx + rad, rCy);
    ctx.moveTo(rCx, rCy - rad);
    ctx.lineTo(rCx, rCy + rad);
    ctx.stroke();

    // Sweeping radar beam
    const sweep = (timeSec * 1.3) % (Math.PI * 2);
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.65)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(rCx, rCy);
    ctx.lineTo(rCx + Math.cos(sweep) * rad, rCy + Math.sin(sweep) * rad);
    ctx.stroke();

    // Plotted phase blips
    for (let e = 1; e <= epochCount; e++) {
      const an = analyses[e];
      if (!an || an.markedOCMinutes === null) continue;
      const angle = ((e - 1) / epochCount) * Math.PI * 2 - Math.PI * 0.5;
      const mag = Math.min(1, Math.abs(an.markedOCMinutes) / 22);
      const bx = rCx + Math.cos(angle) * rad * (0.2 + mag * 0.78);
      const by = rCy + Math.sin(angle) * rad * (0.2 + mag * 0.78);
      ctx.fillStyle = an.markedOCMinutes >= 0 ? '#38BDF8' : '#34D399';
      ctx.beginPath();
      ctx.arc(bx, by, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.font = '600 9px "Chakra Petch", sans-serif';
    ctx.fillStyle = '#64748B';
    ctx.textAlign = 'center';
    ctx.fillText('PHASE RADAR', rCx, padTop + plotH + 13);
  }

  ctx.restore();
}
