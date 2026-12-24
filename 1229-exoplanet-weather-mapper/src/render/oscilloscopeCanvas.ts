import { CURVE_SAMPLES, ECLIPSE_SAMPLES } from '../types';

export interface ScopeRenderState {
  phase: number;
  observedCurve: Float32Array;
  modelCurve: Float32Array;
  observedEclipse: Float32Array;
  modelEclipse: Float32Array;
  eclipseZoom: boolean;
  aoJitter: number;
  hasAdaptiveOptics: boolean;
}

export function renderOscilloscopeCanvas(
  canvas: HTMLCanvasElement,
  state: ScopeRenderState,
): void {
  const rect = canvas.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.round(rect.width);
  const h = Math.round(rect.height);
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  // Dark phosphor screen backdrop
  ctx.fillStyle = 'rgba(4, 9, 24, 0.9)';
  ctx.fillRect(0, 0, w, h);

  const padL = 38;
  const padR = 14;
  const padT = 16;
  const padB = 26;
  const plotW = Math.max(20, w - padL - padR);
  const plotH = Math.max(20, h - padT - padB);

  const obs = state.eclipseZoom ? state.observedEclipse : state.observedCurve;
  const mod = state.eclipseZoom ? state.modelEclipse : state.modelCurve;
  const sampleCount = state.eclipseZoom ? ECLIPSE_SAMPLES : CURVE_SAMPLES;

  // Gridlines
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.13)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx <= 4; gx++) {
    const x = padL + (gx / 4) * plotW;
    ctx.beginPath();
    ctx.moveTo(x, padT);
    ctx.lineTo(x, padT + plotH);
    ctx.stroke();
  }
  for (let gy = 0; gy <= 4; gy++) {
    const y = padT + (gy / 4) * plotH;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(padL + plotW, y);
    ctx.stroke();
  }

  // Secondary eclipse shaded band
  if (!state.eclipseZoom) {
    const ex1 = padL + 0.455 * plotW;
    const ex2 = padL + 0.545 * plotW;
    ctx.fillStyle = 'rgba(251, 191, 36, 0.09)';
    ctx.fillRect(ex1, padT, ex2 - ex1, plotH);
    ctx.font = '700 9px "Space Mono", monospace';
    ctx.fillStyle = 'rgba(253, 224, 71, 0.8)';
    ctx.textAlign = 'center';
    ctx.fillText('ECLIPSE', (ex1 + ex2) / 2, padT + 10);
  } else {
    // Ingress & Egress zone markers
    const ix1 = padL + 0.09 * plotW;
    const ix2 = padL + 0.39 * plotW;
    const ex1 = padL + 0.61 * plotW;
    const ex2 = padL + 0.91 * plotW;
    ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.fillRect(ix1, padT, ix2 - ix1, plotH);
    ctx.fillRect(ex1, padT, ex2 - ex1, plotH);
    ctx.font = '700 10px "Space Mono", monospace';
    ctx.fillStyle = '#7dd3fc';
    ctx.textAlign = 'center';
    ctx.fillText('INGRESS SLICE', (ix1 + ix2) / 2, padT + 11);
    ctx.fillText('EGRESS SLICE', (ex1 + ex2) / 2, padT + 11);
  }

  const yOf = (val: number) => padT + plotH - Math.max(0, Math.min(1, val)) * plotH * 0.92 - plotH * 0.04;
  const xOf = (i: number) => padL + (i / (sampleCount - 1)) * plotW;

  // Translucent residual error ribbon between Observed and Model curves
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < sampleCount; i++) {
    const x = xOf(i);
    const y = yOf(obs[i]);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  for (let i = sampleCount - 1; i >= 0; i--) {
    ctx.lineTo(xOf(i), yOf(mod[i]));
  }
  ctx.closePath();
  ctx.fillStyle = 'rgba(251, 146, 60, 0.14)';
  ctx.fill();
  ctx.restore();

  // Draw Observed Phase Curve (Glowing Cyan)
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < sampleCount; i++) {
    const x = xOf(i);
    const y = yOf(obs[i]);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = state.aoJitter > 0.14 ? '#67e8f9' : '#38bdf8';
  ctx.lineWidth = 2.6;
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 10;
  ctx.stroke();
  ctx.restore();

  // Draw Player Model Curve (Glowing Amber-Orange)
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < sampleCount; i++) {
    const x = xOf(i);
    const y = yOf(mod[i]);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = '#fb923c';
  ctx.lineWidth = 2.4;
  ctx.shadowColor = '#fb923c';
  ctx.shadowBlur = 8;
  ctx.stroke();
  ctx.restore();

  // Live Orbital Phase Cursor
  if (!state.eclipseZoom) {
    const cx = padL + state.phase * plotW;
    ctx.save();
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.75)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(cx, padT);
    ctx.lineTo(cx, padT + plotH);
    ctx.stroke();
    ctx.restore();

    const idx = Math.min(sampleCount - 1, Math.round(state.phase * (sampleCount - 1)));
    ctx.beginPath();
    ctx.arc(cx, yOf(obs[idx]), 4.2, 0, Math.PI * 2);
    ctx.fillStyle = '#e0f2fe';
    ctx.fill();
  } else if (state.phase >= 0.445 && state.phase <= 0.555) {
    const t = (state.phase - 0.445) / (0.555 - 0.445);
    const cx = padL + t * plotW;
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx, padT);
    ctx.lineTo(cx, padT + plotH);
    ctx.stroke();
  }

  // Axes & Labels
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
  ctx.lineWidth = 1;
  ctx.strokeRect(padL, padT, plotW, plotH);

  ctx.font = '700 10px "Space Mono", monospace';
  ctx.fillStyle = '#94a3b8';
  ctx.textAlign = 'right';
  ctx.fillText('HIGH', padL - 5, padT + 10);
  ctx.fillText('IR', padL - 7, padT + plotH * 0.5 + 3);
  ctx.fillText('0', padL - 6, padT + plotH - 2);

  ctx.textAlign = 'center';
  if (!state.eclipseZoom) {
    const labels = [
      { f: 0.0, text: '0.00' },
      { f: 0.25, text: '0.25 East' },
      { f: 0.5, text: '0.50 Noon' },
      { f: 0.75, text: '0.75 West' },
      { f: 1.0, text: '1.00' },
    ];
    for (const lb of labels) {
      const x = padL + lb.f * plotW;
      ctx.textAlign = lb.f === 0 ? 'left' : lb.f === 1 ? 'right' : 'center';
      ctx.fillText(lb.text, x, h - 8);
    }
  } else {
    ctx.fillText('0.445', padL + 10, h - 8);
    ctx.fillText('0.500 (Mid-Eclipse)', padL + plotW * 0.5, h - 8);
    ctx.fillText('0.555', padL + plotW - 12, h - 8);
  }

  ctx.restore();
}
