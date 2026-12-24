import { MissionConfig, PigmentCurve } from '../types';

type BandKey = keyof PigmentCurve;

interface HandleSpec {
  key: BandKey;
  label: string;
  nm: string;
  color: string;
  xFrac: number;
}

const HANDLES: HandleSpec[] = [
  { key: 'uvShield', label: 'UV', nm: '320nm', color: '#c084fc', xFrac: 0.10 },
  { key: 'blue', label: 'Blue', nm: '450nm', color: '#38bdf8', xFrac: 0.30 },
  { key: 'green', label: 'Green', nm: '540nm', color: '#4ade80', xFrac: 0.50 },
  { key: 'red', label: 'Red', nm: '660nm', color: '#fb7185', xFrac: 0.70 },
  { key: 'ir', label: 'IR', nm: '850nm', color: '#f472b6', xFrac: 0.90 },
];

export class SpectrumCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private draggingKey: BandKey | null = null;
  private onCurveChange: (key: BandKey, value: number) => void;

  private padLeft = 28;
  private padRight = 14;
  private padTop = 22;
  private padBottom = 26;

  constructor(canvas: HTMLCanvasElement, onCurveChange: (key: BandKey, value: number) => void) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for spectrum canvas');
    this.ctx = ctx;
    this.onCurveChange = onCurveChange;

    this.bindPointerEvents();
  }

  private bindPointerEvents(): void {
    const getPos = (e: PointerEvent) => {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        w: rect.width,
        h: rect.height,
      };
    };

    const applyY = (key: BandKey, y: number, h: number) => {
      const plotH = Math.max(20, h - this.padTop - this.padBottom);
      const norm = 1 - (y - this.padTop) / plotH;
      const val = Math.round(Math.min(100, Math.max(0, norm * 100)));
      this.onCurveChange(key, val);
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      const { x, y, w, h } = getPos(e);
      const plotW = w - this.padLeft - this.padRight;
      let bestKey: BandKey = 'blue';
      let bestDist = Infinity;
      for (const hSpec of HANDLES) {
        const hx = this.padLeft + hSpec.xFrac * plotW;
        const d = Math.abs(x - hx);
        if (d < bestDist) {
          bestDist = d;
          bestKey = hSpec.key;
        }
      }
      this.draggingKey = bestKey;
      this.canvas.setPointerCapture(e.pointerId);
      applyY(bestKey, y, h);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.draggingKey) return;
      const { y, h } = getPos(e);
      applyY(this.draggingKey, y, h);
    });

    const endDrag = (e: PointerEvent) => {
      if (!this.draggingKey) return;
      this.draggingKey = null;
      if (this.canvas.hasPointerCapture(e.pointerId)) {
        this.canvas.releasePointerCapture(e.pointerId);
      }
    };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);
  }

  public render(
    mission: MissionConfig,
    curve: PigmentCurve,
    flarePhase: 'none' | 'warning' | 'active',
    shieldBoostActive: boolean,
    pulsePhase: number
  ): void {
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
    const plotW = w - this.padLeft - this.padRight;
    const plotH = h - this.padTop - this.padBottom;
    const baseY = this.padTop + plotH;

    ctx.clearRect(0, 0, w, h);

    // 1. Subtle spectral wavelength background bands
    const bgGrad = ctx.createLinearGradient(this.padLeft, 0, this.padLeft + plotW, 0);
    bgGrad.addColorStop(0.0, 'rgba(139, 92, 246, 0.16)');
    bgGrad.addColorStop(0.26, 'rgba(56, 189, 248, 0.14)');
    bgGrad.addColorStop(0.50, 'rgba(74, 222, 128, 0.14)');
    bgGrad.addColorStop(0.72, 'rgba(251, 113, 133, 0.15)');
    bgGrad.addColorStop(1.0, 'rgba(190, 24, 93, 0.18)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(this.padLeft, this.padTop, plotW, plotH);

    // 2. Grid lines
    ctx.strokeStyle = 'rgba(148, 197, 235, 0.14)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const gy = this.padTop + (plotH * i) / 4;
      ctx.beginPath();
      ctx.moveTo(this.padLeft, gy);
      ctx.lineTo(this.padLeft + plotW, gy);
      ctx.stroke();
    }

    // 3. Star Blackbody Emission Curve points
    const uvVal = Math.min(
      100,
      mission.emission.uv * (flarePhase === 'active' ? 2.4 : flarePhase === 'warning' ? 1.55 : 1.0)
    );
    const starVals = [
      uvVal,
      mission.emission.blue,
      mission.emission.green,
      mission.emission.red,
      mission.emission.ir,
    ];
    const starPts = HANDLES.map((hSpec, i) => ({
      x: this.padLeft + hSpec.xFrac * plotW,
      y: baseY - (starVals[i] / 100) * plotH,
    }));

    // Draw Star Emission filled area
    const starGrad = ctx.createLinearGradient(this.padLeft, 0, this.padLeft + plotW, 0);
    starGrad.addColorStop(0.0, flarePhase === 'active' ? 'rgba(216, 70, 255, 0.65)' : 'rgba(168, 85, 247, 0.42)');
    starGrad.addColorStop(0.28, 'rgba(56, 189, 248, 0.45)');
    starGrad.addColorStop(0.50, 'rgba(74, 222, 128, 0.45)');
    starGrad.addColorStop(0.72, 'rgba(251, 113, 133, 0.48)');
    starGrad.addColorStop(1.0, 'rgba(232, 67, 147, 0.48)');

    ctx.beginPath();
    ctx.moveTo(this.padLeft, baseY);
    ctx.lineTo(starPts[0].x, starPts[0].y);
    this.traceSmooth(ctx, starPts);
    ctx.lineTo(this.padLeft + plotW, baseY);
    ctx.closePath();
    ctx.fillStyle = starGrad;
    ctx.fill();

    // Star Emission stroke
    ctx.beginPath();
    ctx.moveTo(starPts[0].x, starPts[0].y);
    this.traceSmooth(ctx, starPts);
    ctx.strokeStyle = mission.starColorHex;
    ctx.lineWidth = 2.2;
    ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    // 4. Plant Absorption Curve (Blue -> Green -> Red -> IR) + Energy Overlap Highlight
    const plantPts = HANDLES.slice(1).map((hSpec) => ({
      x: this.padLeft + hSpec.xFrac * plotW,
      y: baseY - (curve[hSpec.key] / 100) * plotH,
    }));

    // Overlap fill for visible + IR energy capture
    const overlapPts = HANDLES.slice(1).map((hSpec, idx) => {
      const sVal = starVals[idx + 1];
      const pVal = curve[hSpec.key];
      const cap = Math.min(sVal, pVal);
      return {
        x: this.padLeft + hSpec.xFrac * plotW,
        y: baseY - (cap / 100) * plotH,
      };
    });
    ctx.beginPath();
    ctx.moveTo(overlapPts[0].x, baseY);
    ctx.lineTo(overlapPts[0].x, overlapPts[0].y);
    this.traceSmooth(ctx, overlapPts);
    ctx.lineTo(overlapPts[overlapPts.length - 1].x, baseY);
    ctx.closePath();
    ctx.fillStyle = 'rgba(62, 240, 220, 0.22)';
    ctx.fill();

    // Plant Pigment Curve Line
    ctx.beginPath();
    ctx.moveTo(plantPts[0].x, plantPts[0].y);
    this.traceSmooth(ctx, plantPts);
    ctx.strokeStyle = '#3ef0dc';
    ctx.lineWidth = 3;
    ctx.stroke();

    // 5. UV Shield Bar Indicator on the UV column
    const uvX = this.padLeft + HANDLES[0].xFrac * plotW;
    const effShield = shieldBoostActive ? Math.max(96, curve.uvShield + 45) : curve.uvShield;
    const uvY = baseY - (effShield / 100) * plotH;
    ctx.strokeStyle = shieldBoostActive ? '#67e8f9' : '#c084fc';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(uvX, baseY);
    ctx.lineTo(uvX, uvY);
    ctx.stroke();

    // 6. Draggable Handles
    for (let i = 0; i < HANDLES.length; i++) {
      const hSpec = HANDLES[i];
      const hx = this.padLeft + hSpec.xFrac * plotW;
      const val = hSpec.key === 'uvShield' && shieldBoostActive ? Math.max(96, curve.uvShield + 45) : curve[hSpec.key];
      const hy = baseY - (val / 100) * plotH;

      const isDragging = this.draggingKey === hSpec.key;
      const radius = isDragging ? 9 : 7;

      // Outer glow
      ctx.beginPath();
      ctx.arc(hx, hy, radius + 4, 0, Math.PI * 2);
      ctx.fillStyle = hSpec.color + (isDragging ? '66' : '33');
      ctx.fill();

      // Core dot
      ctx.beginPath();
      ctx.arc(hx, hy, radius, 0, Math.PI * 2);
      ctx.fillStyle = '#071324';
      ctx.fill();
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = hSpec.color;
      ctx.stroke();

      // Bottom band labels
      ctx.font = '700 11px "Chakra Petch", sans-serif';
      ctx.fillStyle = hSpec.color;
      ctx.textAlign = 'center';
      ctx.fillText(hSpec.label, hx, h - 10);
    }

    // 7. Legend at top-left
    ctx.font = '700 10px "Chakra Petch", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = mission.starColorHex;
    ctx.fillText('--- Starlight', this.padLeft + 4, 14);
    ctx.fillStyle = '#3ef0dc';
    ctx.fillText('━━ Leaf Absorption', this.padLeft + 90, 14);

    // Flare pulse border on UV zone
    if (flarePhase !== 'none') {
      const a = 0.25 + Math.abs(Math.sin(pulsePhase * 6)) * 0.4;
      ctx.strokeStyle = `rgba(232, 121, 249, ${a.toFixed(2)})`;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(this.padLeft + 1, this.padTop + 1, plotW * 0.21, plotH - 2);
    }

    ctx.restore();
  }

  private traceSmooth(ctx: CanvasRenderingContext2D, pts: Array<{ x: number; y: number }>): void {
    for (let i = 0; i < pts.length - 1; i++) {
      const midX = (pts[i].x + pts[i + 1].x) / 2;
      const midY = (pts[i].y + pts[i + 1].y) / 2;
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last.x, last.y);
  }
}
