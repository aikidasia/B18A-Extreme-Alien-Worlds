import type { EpochAnalysis, EpochData, StarSystemCase, ToolMode } from '../types';
import type { LightCurvePoint } from '../systems/simulation';

export interface LightCurveLayout {
  padLeft: number;
  padRight: number;
  padTop: number;
  padBottom: number;
  plotW: number;
  plotH: number;
  tMin: number;
  tMax: number;
  fMin: number;
  fMax: number;
}

export function computeLightCurveLayout(
  width: number,
  height: number,
  shoulderZoom: boolean
): LightCurveLayout {
  const padLeft = width < 480 ? 52 : 58;
  const padRight = 18;
  const padTop = 26;
  const padBottom = 34;
  const plotW = Math.max(40, width - padLeft - padRight);
  const plotH = Math.max(40, height - padTop - padBottom);
  const tMin = shoulderZoom ? -4.2 : -5.0;
  const tMax = shoulderZoom ? 4.2 : 5.0;
  // In Shoulder Zoom, magnify the top flux range around baseline (0.994..1.003) so moon shoulders pop!
  const fMin = shoulderZoom ? 0.9935 : 0.9835;
  const fMax = shoulderZoom ? 1.0038 : 1.0045;
  return { padLeft, padRight, padTop, padBottom, plotW, plotH, tMin, tMax, fMin, fMax };
}

export function timeToX(t: number, lay: LightCurveLayout): number {
  return lay.padLeft + ((t - lay.tMin) / (lay.tMax - lay.tMin)) * lay.plotW;
}

export function xToTime(x: number, lay: LightCurveLayout): number {
  return lay.tMin + ((x - lay.padLeft) / lay.plotW) * (lay.tMax - lay.tMin);
}

export function fluxToY(f: number, lay: LightCurveLayout): number {
  return lay.padTop + (1 - (f - lay.fMin) / (lay.fMax - lay.fMin)) * lay.plotH;
}

export interface LightCurveRenderParams {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  sys: StarSystemCase;
  epoch: EpochData;
  points: LightCurvePoint[];
  analysis: EpochAnalysis;
  toolMode: ToolMode;
  shoulderZoom: boolean;
  showRefLine: boolean;
  hoverTimeHours: number | null;
  timeSec: number;
  /** Optional tutorial pulse highlight ('midpoint' | 'shoulder' | null) */
  tutorialPulse: 'midpoint' | 'shoulder' | null;
}

export function renderLightCurve(p: LightCurveRenderParams): LightCurveLayout {
  const {
    ctx,
    width,
    height,
    epoch,
    points,
    analysis,
    toolMode,
    shoulderZoom,
    showRefLine,
    hoverTimeHours,
    timeSec,
    tutorialPulse
  } = p;

  const lay = computeLightCurveLayout(width, height, shoulderZoom);
  if (width <= 0 || height <= 0) return lay;

  ctx.save();
  // Panel background
  ctx.fillStyle = '#0D142E';
  ctx.fillRect(0, 0, width, height);

  // Subtle grid inside plot area
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.10)';
  ctx.lineWidth = 1;

  // Vertical time gridlines
  const tStep = 1.0;
  ctx.font = '11px "Space Mono", monospace';
  ctx.fillStyle = '#94A3B8';
  ctx.textAlign = 'center';
  for (let t = Math.ceil(lay.tMin); t <= Math.floor(lay.tMax); t += tStep) {
    const x = timeToX(t, lay);
    ctx.beginPath();
    ctx.moveTo(x, lay.padTop);
    ctx.lineTo(x, lay.padTop + lay.plotH);
    ctx.stroke();
    const label = t === 0 ? '0h' : `${t > 0 ? '+' : ''}${t}h`;
    ctx.fillText(label, x, lay.padTop + lay.plotH + 16);
  }

  // Horizontal flux gridlines
  const fSteps = shoulderZoom
    ? [1.002, 1.0, 0.998, 0.996, 0.994]
    : [1.002, 1.0, 0.996, 0.992, 0.988, 0.984];
  ctx.textAlign = 'right';
  for (const f of fSteps) {
    const y = fluxToY(f, lay);
    if (y < lay.padTop - 2 || y > lay.padTop + lay.plotH + 2) continue;
    ctx.strokeStyle = f === 1.0 ? 'rgba(56, 189, 248, 0.22)' : 'rgba(148, 163, 184, 0.10)';
    ctx.beginPath();
    ctx.moveTo(lay.padLeft, y);
    ctx.lineTo(lay.padLeft + lay.plotW, y);
    ctx.stroke();
    const pct = (f * 100).toFixed(1) + '%';
    ctx.fillStyle = f === 1.0 ? '#BAE6FD' : '#94A3B8';
    ctx.fillText(pct, lay.padLeft - 6, y + 4);
  }

  // Axis captions
  ctx.fillStyle = '#64748B';
  ctx.font = '600 10px "Chakra Petch", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(
    shoulderZoom ? 'BRIGHTNESS (SHOULDER ZOOM 2.5×)' : 'RELATIVE STAR BRIGHTNESS',
    lay.padLeft,
    15
  );
  ctx.textAlign = 'right';
  ctx.fillText('TIME FROM EXPECTED MID-TRANSIT', lay.padLeft + lay.plotW, lay.padTop + lay.plotH + 30);

  // Clip plot region for curve and markers
  ctx.save();
  ctx.beginPath();
  ctx.rect(lay.padLeft, lay.padTop, lay.plotW, lay.plotH);
  ctx.clip();

  // Draw masked starspots & tagged shoulders highlight bands
  for (const f of epoch.features) {
    const fx = timeToX(f.timeHours, lay);
    const halfBand = Math.max(16, ((f.widthHours * 2.1) / (lay.tMax - lay.tMin)) * lay.plotW);
    const isMasked = analysis.maskedFeatureIds.includes(f.id);
    const isTagged = analysis.taggedShoulderIds.includes(f.id);

    if (f.kind === 'starspot' && isMasked) {
      ctx.fillStyle = 'rgba(251, 191, 36, 0.12)';
      ctx.fillRect(fx - halfBand, lay.padTop, halfBand * 2, lay.plotH);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(fx - halfBand, lay.padTop + 1, halfBand * 2, lay.plotH - 2);
      ctx.setLineDash([]);
      ctx.fillStyle = '#FBBF24';
      ctx.font = '700 10px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('MASKED SPOT', fx, lay.padTop + 14);
    } else if (f.kind === 'shoulder' && isTagged) {
      ctx.fillStyle = 'rgba(52, 211, 153, 0.14)';
      ctx.fillRect(fx - halfBand, lay.padTop, halfBand * 2, lay.plotH);
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.7)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(fx - halfBand, lay.padTop + 1, halfBand * 2, lay.plotH - 2);
      ctx.fillStyle = '#34D399';
      ctx.font = '700 10px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('MOON SHOULDER', fx, lay.padTop + 14);
    } else if (tutorialPulse === 'shoulder' && f.kind === 'shoulder') {
      const pulse = 0.5 + 0.5 * Math.sin(timeSec * 5);
      ctx.strokeStyle = `rgba(52, 211, 153, ${0.35 + pulse * 0.55})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(fx, fluxToY(0.998, lay), 16 + pulse * 6, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Expected Mid-Transit (C = 0) reference line
  if (showRefLine) {
    const x0 = timeToX(0, lay);
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.78)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(x0, lay.padTop);
    ctx.lineTo(x0, lay.padTop + lay.plotH);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = 'rgba(251, 191, 36, 0.92)';
    ctx.font = '700 10px "Space Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('EXPECTED (C=0m)', x0 + 5, lay.padTop + 13);
  }

  // Draw area fill under light curve
  ctx.beginPath();
  let started = false;
  for (const pt of points) {
    if (pt.timeHours < lay.tMin - 0.1 || pt.timeHours > lay.tMax + 0.1) continue;
    const x = timeToX(pt.timeHours, lay);
    const y = Math.min(lay.padTop + lay.plotH + 8, fluxToY(pt.flux, lay));
    if (!started) {
      ctx.moveTo(x, fluxToY(1.0, lay));
      ctx.lineTo(x, y);
      started = true;
    } else {
      ctx.lineTo(x, y);
    }
  }
  if (started) {
    const lastPt = points[points.length - 1];
    ctx.lineTo(timeToX(Math.min(lay.tMax, lastPt.timeHours), lay), fluxToY(1.0, lay));
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, fluxToY(1.0, lay), 0, lay.padTop + lay.plotH);
    grad.addColorStop(0, 'rgba(56, 189, 248, 0.04)');
    grad.addColorStop(1, 'rgba(56, 189, 248, 0.22)');
    ctx.fillStyle = grad;
    ctx.fill();
  }

  // Draw light curve line
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  started = false;
  for (const pt of points) {
    if (pt.timeHours < lay.tMin - 0.1 || pt.timeHours > lay.tMax + 0.1) continue;
    const x = timeToX(pt.timeHours, lay);
    const y = fluxToY(pt.flux, lay);
    if (!started) {
      ctx.moveTo(x, y);
      started = true;
    } else {
      ctx.lineTo(x, y);
    }
  }
  ctx.stroke();

  // Draw discrete photometric data dots
  ctx.fillStyle = '#E0F2FE';
  for (let i = 0; i < points.length; i += 2) {
    const pt = points[i];
    if (pt.timeHours < lay.tMin || pt.timeHours > lay.tMax) continue;
    const x = timeToX(pt.timeHours, lay);
    const y = fluxToY(pt.flux, lay);
    if (y < lay.padTop - 4 || y > lay.padTop + lay.plotH + 4) continue;
    ctx.beginPath();
    ctx.arc(x, y, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tutorial pulse on actual transit midpoint if requested
  if (tutorialPulse === 'midpoint' && analysis.markedOCMinutes === null) {
    const tx = timeToX(epoch.trueOCMinutes / 60, lay);
    const pulse = 0.5 + 0.5 * Math.sin(timeSec * 5);
    ctx.strokeStyle = `rgba(56, 189, 248, ${0.4 + pulse * 0.55})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(tx, lay.padTop + lay.plotH * 0.65, 16 + pulse * 8, 0, Math.PI * 2);
    ctx.stroke();
  }

  // User's marked Observed Midpoint (T_obs)
  if (analysis.markedOCMinutes !== null) {
    const obsHours = analysis.markedOCMinutes / 60;
    const xm = timeToX(obsHours, lay);
    const x0 = timeToX(0, lay);

    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(xm, lay.padTop);
    ctx.lineTo(xm, lay.padTop + lay.plotH);
    ctx.stroke();

    // Delta bracket between C=0 and T_obs
    const bracketY = lay.padTop + lay.plotH - 22;
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0, bracketY);
    ctx.lineTo(xm, bracketY);
    ctx.stroke();

    const sign = analysis.markedOCMinutes >= 0 ? '+' : '';
    const ocLabel = `O−C: ${sign}${analysis.markedOCMinutes.toFixed(1)}m`;
    ctx.font = '700 11px "Space Mono", monospace';
    const tw = ctx.measureText(ocLabel).width + 12;
    const pillX = Math.max(lay.padLeft + 4, Math.min(lay.padLeft + lay.plotW - tw - 4, xm - tw * 0.5));
    const pillY = lay.padTop + lay.plotH - 44;
    ctx.fillStyle = 'rgba(11, 16, 38, 0.92)';
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 1;
    ctx.fillRect(pillX, pillY, tw, 18);
    ctx.strokeRect(pillX, pillY, tw, 18);
    ctx.fillStyle = '#38BDF8';
    ctx.textAlign = 'center';
    ctx.fillText(ocLabel, pillX + tw * 0.5, pillY + 13);
  }

  // Hover / touch crosshair
  if (hoverTimeHours !== null && hoverTimeHours >= lay.tMin && hoverTimeHours <= lay.tMax) {
    const hx = timeToX(hoverTimeHours, lay);
    const color =
      toolMode === 'midpoint' ? 'rgba(56, 189, 248, 0.6)' :
      toolMode === 'starspot' ? 'rgba(251, 191, 36, 0.65)' :
      'rgba(52, 211, 153, 0.65)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(hx, lay.padTop);
    ctx.lineTo(hx, lay.padTop + lay.plotH);
    ctx.stroke();
    ctx.setLineDash([]);

    const mins = hoverTimeHours * 60;
    const sign = mins >= 0 ? '+' : '';
    const tag = `${sign}${mins.toFixed(0)}m`;
    ctx.font = '600 10px "Space Mono", monospace';
    ctx.fillStyle = color;
    ctx.textAlign = hx > lay.padLeft + lay.plotW - 56 ? 'right' : 'left';
    ctx.fillText(tag, hx + (hx > lay.padLeft + lay.plotW - 56 ? -6 : 6), lay.padTop + 28);
  }

  ctx.restore(); // end plot clip

  // Crisp plot border
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
  ctx.lineWidth = 1;
  ctx.strokeRect(lay.padLeft, lay.padTop, lay.plotW, lay.plotH);

  ctx.restore();
  return lay;
}
