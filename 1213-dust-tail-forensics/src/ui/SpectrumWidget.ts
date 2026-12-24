import { MINERALS } from '../data/cases';
import { ExoplanetCase, MineralId } from '../types';

export class SpectrumWidget {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for SpectrumWidget');
    this.ctx = ctx;
  }

  render(planetCase: ExoplanetCase, previewMineralId: MineralId | null): void {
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
    const padL = 12;
    const padR = 12;
    const barTop = 22;
    const barH = 54;
    const barW = w - padL - padR;

    const nmMin = 380;
    const nmMax = 700;
    const toX = (nm: number) => padL + ((nm - nmMin) / (nmMax - nmMin)) * barW;

    ctx.fillStyle = '#040710';
    ctx.fillRect(0, 0, w, h);

    // Header label
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px SpaceMono, monospace';
    ctx.fillText(`OBSERVED DUST SPECTRUM: ${planetCase.name.toUpperCase()}`, padL, 14);

    // Continuous visible light rainbow gradient (380nm violet -> 700nm deep red)
    const grad = ctx.createLinearGradient(padL, 0, padL + barW, 0);
    grad.addColorStop(0.0, '#4c1d95');
    grad.addColorStop(0.16, '#2563eb');
    grad.addColorStop(0.34, '#06b6d4');
    grad.addColorStop(0.50, '#22c55e');
    grad.addColorStop(0.68, '#eab308');
    grad.addColorStop(0.84, '#f97316');
    grad.addColorStop(1.0, '#b91c1c');

    ctx.fillStyle = grad;
    ctx.fillRect(padL, barTop, barW, barH);

    // Collect observed absorption lines for this planet (dominant + optional secondary)
    const domSpec = MINERALS.find((m) => m.id === planetCase.dominantMineral);
    const secSpec = planetCase.secondaryMineral
      ? MINERALS.find((m) => m.id === planetCase.secondaryMineral)
      : undefined;

    const drawAbsorptionLine = (nm: number, strength: number) => {
      const x = toX(nm);
      const width = strength > 0.8 ? 5 : 3.5;
      ctx.fillStyle = `rgba(4, 7, 16, ${strength})`;
      ctx.fillRect(x - width / 2, barTop, width, barH);
      // Crisp bright bottom tick so lines are obvious
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.fillRect(x - 0.75, barTop + barH, 1.5, 6);
    };

    domSpec?.linesNm.forEach((nm) => drawAbsorptionLine(nm, 0.92));
    secSpec?.linesNm.forEach((nm) => drawAbsorptionLine(nm, 0.78));

    // Overlay player's currently previewed Mineral Reference barcode
    if (previewMineralId) {
      const refSpec = MINERALS.find((m) => m.id === previewMineralId);
      if (refSpec) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 3]);
        refSpec.linesNm.forEach((nm) => {
          const x = toX(nm);
          ctx.beginPath();
          ctx.moveTo(x, barTop - 4);
          ctx.lineTo(x, barTop + barH + 10);
          ctx.stroke();

          // Small colored diamond marker at top
          ctx.fillStyle = refSpec.color;
          ctx.beginPath();
          ctx.arc(x, barTop - 4, 3.5, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.setLineDash([]);

        ctx.fillStyle = refSpec.color;
        ctx.font = 'bold 10px SpaceMono, monospace';
        ctx.fillText(`REF: ${refSpec.name}`, Math.max(padL, w - 150), 14);
      }
    }

    // Wavelength axis ticks
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px SpaceMono, monospace';
    for (const nm of [400, 480, 560, 640, 700]) {
      const x = toX(nm);
      ctx.fillText(`${nm}nm`, Math.min(w - 36, Math.max(padL, x - 14)), h - 6);
    }

    ctx.restore();
  }
}
