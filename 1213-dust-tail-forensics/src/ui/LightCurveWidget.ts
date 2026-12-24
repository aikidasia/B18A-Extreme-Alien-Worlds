import { ExoplanetCase, MeasurementState } from '../types';
import { computeAsymmetricFlux, computeSymmetricReferenceFlux } from '../scenes/OrbitalScene';

export class LightCurveWidget {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private dragging = false;

  constructor(
    canvas: HTMLCanvasElement,
    private onCaliperChange: (depthPct: number, asymmetry: number) => void,
  ) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for LightCurveWidget');
    this.ctx = ctx;

    this.bindPointer();
  }

  private bindPointer(): void {
    const updateFromClient = (clientX: number, clientY: number) => {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const padL = 44;
      const padR = 12;
      const padT = 16;
      const padB = 24;

      const x = clientX - rect.left;
      const y = clientY - rect.top;

      // Map Y to Depth (0.2% .. 2.0%)
      const plotH = rect.height - padT - padB;
      const normY = Math.max(0, Math.min(1, (y - padT) / plotH));
      // Flux goes from 100.1% at top to 97.9% at bottom => depth 0..2.0%
      const flux = 100.1 - normY * 2.2;
      const depthPct = Math.round(Math.max(0.2, Math.min(2.0, 100.0 - flux)) * 20) / 20;

      // Map X (right of transit center at phase 0.25) to Asymmetry (1.0x .. 5.5x)
      const plotW = rect.width - padL - padR;
      const normX = Math.max(0, Math.min(1, (x - padL) / plotW));
      // Phase window is [0.10 .. 0.55], transit center at 0.25 => normCenter = (0.25-0.10)/0.45 = 0.333
      const phase = 0.10 + normX * 0.45;
      const deltaAfterCenter = Math.max(0.036, phase - 0.25);
      const asym = Math.round(Math.max(1.0, Math.min(5.5, deltaAfterCenter / 0.036)) * 10) / 10;

      this.onCaliperChange(depthPct, asym);
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      this.dragging = true;
      this.canvas.setPointerCapture?.(e.pointerId);
      updateFromClient(e.clientX, e.clientY);
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      updateFromClient(e.clientX, e.clientY);
    });
    const endDrag = () => {
      this.dragging = false;
    };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);
  }

  render(planetCase: ExoplanetCase, currentPhase: number, measurement: MeasurementState): void {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }

    const ctx = this.ctx;
    ctx.save();
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;
    const padL = 44;
    const padR = 12;
    const padT = 16;
    const padB = 24;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const phaseMin = 0.10;
    const phaseMax = 0.55;
    const fluxMax = 100.1;
    const fluxMin = 97.9;

    const toX = (p: number) => padL + ((p - phaseMin) / (phaseMax - phaseMin)) * plotW;
    const toY = (f: number) => padT + ((fluxMax - f) / (fluxMax - fluxMin)) * plotH;

    // Background
    ctx.fillStyle = '#050914';
    ctx.fillRect(0, 0, w, h);

    // Gridlines
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    ctx.font = '10px SpaceMono, monospace';
    ctx.fillStyle = '#94a3b8';

    for (const fTick of [100.0, 99.5, 99.0, 98.5, 98.0]) {
      const y = toY(fTick);
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
      ctx.fillText(`${fTick.toFixed(1)}%`, 4, y + 3);
    }

    // Transit center vertical guide
    const centerX = toX(0.25);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(centerX, padT);
    ctx.lineTo(centerX, h - padB);
    ctx.stroke();
    ctx.setLineDash([]);

    // Symmetrical dust-free planet reference curve (faint dashed slate)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const p = phaseMin + (i / 120) * (phaseMax - phaseMin);
      const f = computeSymmetricReferenceFlux(p, planetCase);
      const x = toX(p);
      const y = toY(f);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Asymmetric Dust Tail fill area
    ctx.fillStyle = 'rgba(251, 146, 60, 0.14)';
    ctx.beginPath();
    ctx.moveTo(toX(phaseMin), toY(100));
    for (let i = 0; i <= 140; i++) {
      const p = phaseMin + (i / 140) * (phaseMax - phaseMin);
      const f = computeAsymmetricFlux(p, planetCase);
      ctx.lineTo(toX(p), toY(f));
    }
    ctx.lineTo(toX(phaseMax), toY(100));
    ctx.closePath();
    ctx.fill();

    // Actual observed Asymmetric Light Curve
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i <= 140; i++) {
      const p = phaseMin + (i / 140) * (phaseMax - phaseMin);
      const f = computeAsymmetricFlux(p, planetCase);
      const x = toX(p);
      const y = toY(f);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Interactive Depth Caliper (horizontal cyan dashed line)
    const caliperY = toY(100.0 - measurement.depthPct);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(padL, caliperY);
    ctx.lineTo(w - padR, caliperY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(`Depth ${measurement.depthPct.toFixed(2)}%`, padL + 6, Math.max(padT + 10, caliperY - 4));

    // Interactive Egress Asymmetry Marker (vertical emerald dashed line)
    const egressPhase = Math.min(phaseMax - 0.01, 0.25 + 0.036 * measurement.asymmetry);
    const egressX = toX(egressPhase);
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 3]);
    ctx.beginPath();
    ctx.moveTo(egressX, padT);
    ctx.lineTo(egressX, h - padB);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#34d399';
    ctx.textAlign = 'left';
    ctx.fillText(`Tail ${measurement.asymmetry.toFixed(1)}x`, Math.min(w - 72, egressX + 5), padT + 28);

    // Live telescope recording marker if current phase is inside the plot window
    if (currentPhase >= phaseMin && currentPhase <= phaseMax) {
      const liveFlux = computeAsymmetricFlux(currentPhase, planetCase);
      const lx = toX(currentPhase);
      const ly = toY(liveFlux);

      ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.beginPath();
      ctx.arc(lx, ly, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(lx, ly, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bottom X-axis labels cleanly separated around transit center
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px SpaceMono, monospace';
    ctx.textAlign = 'right';
    ctx.fillText('← Ingress', Math.max(padL + 58, centerX - 10), h - 7);
    ctx.textAlign = 'left';
    ctx.fillText('Dust Tail Egress →', Math.min(w - 118, centerX + 10), h - 7);

    ctx.restore();
  }
}
