import { evaluateCurveAt, sampleLightCurve } from '../physics/microlensing';
import { LensingEvent, ToolId } from '../types';

export interface OscilloscopeState {
  event: LensingEvent | null;
  alignmentQuality: number;
  unlockedTools: ToolId[];
  idleTime: number;
}

export class OpticsOscilloscope {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D context for Optics Wave Oscilloscope');
    }
    this.ctx = ctx;
  }

  render(state: OscilloscopeState): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(120, Math.floor(rect.width));
    const cssH = Math.max(60, Math.floor(rect.height));
    const targetW = Math.floor(cssW * dpr);
    const targetH = Math.floor(cssH * dpr);
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }

    const ctx = this.ctx;
    ctx.save();
    ctx.scale(dpr, dpr);

    // Deep optics oscilloscope backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, 0, cssH);
    bgGrad.addColorStop(0, '#040a1a');
    bgGrad.addColorStop(1, '#081329');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, cssW, cssH);

    const padL = 36;
    const padR = 12;
    const padT = 12;
    const padB = 20;
    const plotW = cssW - padL - padR;
    const plotH = cssH - padT - padB;

    // Grid lines
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.13)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padT + (plotH * i) / 4;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(cssW - padR, y);
      ctx.stroke();
    }
    for (let i = 0; i <= 6; i++) {
      const x = padL + (plotW * i) / 6;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();
    }

    // Y-axis labels
    ctx.fillStyle = 'rgba(182, 196, 224, 0.72)';
    ctx.font = '10px "Chakra Petch", sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('7×', padL - 5, padT + 2);
    ctx.fillText('4×', padL - 5, padT + plotH * 0.5);
    ctx.fillText('1×', padL - 5, padT + plotH - 2);

    const hasCalibrator = state.unlockedTools.includes('baseline_calibrator');
    const hasBlipZoom = state.unlockedTools.includes('blip_zoom');

    // Baseline Calibrator bands (Tool 1)
    if (hasCalibrator && state.event && (state.event.locked || state.event.captured)) {
      const d = state.event.durationDays;
      const bandColor =
        d < 3
          ? 'rgba(103, 232, 249, 0.14)'
          : d <= 12
            ? 'rgba(247, 201, 92, 0.14)'
            : 'rgba(251, 146, 60, 0.14)';
      const bandLabel =
        d < 3 ? 'CAL: <3d (Earth)' : d <= 12 ? 'CAL: 3–12d (Giant)' : 'CAL: >12d (Brown Dwarf)';
      ctx.fillStyle = bandColor;
      ctx.fillRect(padL, padT, plotW, plotH);
      ctx.fillStyle = 'rgba(255, 230, 153, 0.85)';
      ctx.font = '10px "Chakra Petch", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(bandLabel, padL + 6, padT + 9);
    }

    // Baseline 1.0x reference line
    const baseY = padT + plotH - 4;
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.35)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(padL, baseY);
    ctx.lineTo(cssW - padR, baseY);
    ctx.stroke();
    ctx.setLineDash([]);

    const ev = state.event;
    if (!ev || (!ev.locked && !ev.captured)) {
      // Idle scanning baseline shimmer
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.65)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const nx = i / 80;
        const x = padL + nx * plotW;
        const jitter =
          Math.sin(nx * 24 + state.idleTime * 3.8) * 1.6 +
          Math.sin(nx * 53 - state.idleTime * 6.2) * 0.9;
        const y = baseY - 2 + jitter;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.fillStyle = 'rgba(182, 196, 224, 0.78)';
      ctx.font = '11px "Varela Round", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Lock onto a pulsing star to trace its microlensing light curve', padL + plotW / 2, padT + plotH * 0.44);
      ctx.restore();
      return;
    }

    // Active or captured Paczyński light curve
    const effectiveQuality = ev.captured
      ? Math.max(0.75, ev.bestAlignmentQuality)
      : state.alignmentQuality;
    const samples = sampleLightCurve(ev, effectiveQuality, 130);
    const maxAmp = Math.max(7.2, ...samples.map((s) => s.amp * 1.12));

    const ampToY = (amp: number): number => {
      const norm = Math.max(0, Math.min(1, (amp - 1.0) / (maxAmp - 1.0)));
      return baseY - norm * (plotH - 8);
    };
    const tToX = (t: number): number => {
      const norm = (t + 1.2) / 2.4;
      return padL + norm * plotW;
    };

    // Draw faint predicted full curve guide
    ctx.strokeStyle = 'rgba(247, 201, 92, 0.22)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    samples.forEach((s, idx) => {
      const x = tToX(s.t);
      const y = ampToY(s.amp);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Draw recorded luminous golden trace up to current progress (or full curve if captured)
    const maxVisibleT = ev.captured ? 1.2 : Math.min(1.2, ev.progress);
    ctx.save();
    ctx.shadowColor = '#f7c95c';
    ctx.shadowBlur = 9;
    ctx.strokeStyle = '#ffe699';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    let started = false;
    for (const s of samples) {
      if (s.t > maxVisibleT) break;
      const x = tToX(s.t);
      const y = ampToY(s.amp);
      if (!started) {
        ctx.moveTo(x, y);
        started = true;
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
    ctx.restore();

    // Planetary-Blip Zoom highlight (Tool 2) or subtle blip highlight on captured curve
    if (ev.hasBlip && (ev.captured || maxVisibleT >= ev.blipPhase + 0.04)) {
      const blipX = tToX(ev.blipPhase);
      const { amp: blipAmp } = evaluateCurveAt(ev, ev.blipPhase, effectiveQuality);
      const blipY = ampToY(blipAmp);
      if (hasBlipZoom) {
        ctx.save();
        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(blipX, blipY, 12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#67e8f9';
        ctx.font = '10px "Chakra Petch", sans-serif';
        ctx.textAlign = blipX > padL + plotW * 0.6 ? 'right' : 'left';
        ctx.fillText('BLIP!', blipX + (blipX > padL + plotW * 0.6 ? -15 : 15), Math.max(padT + 10, blipY - 4));
        ctx.restore();
      }
    }

    // Live sweeping cursor dot during tracking
    if (!ev.captured) {
      const curT = Math.max(-1.2, Math.min(1.2, ev.progress));
      const { amp } = evaluateCurveAt(ev, curT, effectiveQuality);
      const cx = tToX(curT);
      const cy = ampToY(amp);

      ctx.strokeStyle = 'rgba(103, 232, 249, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, padT);
      ctx.lineTo(cx, baseY);
      ctx.stroke();

      ctx.fillStyle = '#67e8f9';
      ctx.beginPath();
      ctx.arc(cx, cy, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Time axis label
    ctx.fillStyle = 'rgba(182, 196, 224, 0.72)';
    ctx.font = '10px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      `Time Span: ${ev.durationDays.toFixed(1)} days (Einstein Crossing Time)`,
      padL + plotW / 2,
      cssH - 7
    );

    ctx.restore();
  }
}
