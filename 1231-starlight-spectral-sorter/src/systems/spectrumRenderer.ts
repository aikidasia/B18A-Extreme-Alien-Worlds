import { SPECTRAL_CLASSES } from '../data/spectralData';
import type { SpectralClassId } from '../types';

const MIN_NM = 390;
const MAX_NM = 700;

/** Approximate visible-light wavelength (nm) to RGB color for radiant spectrum bars. */
export function wavelengthToRgb(nm: number): [number, number, number] {
  let r = 0;
  let g = 0;
  let b = 0;
  if (nm >= 380 && nm < 440) {
    r = -(nm - 440) / (440 - 380);
    g = 0;
    b = 1;
  } else if (nm >= 440 && nm < 490) {
    r = 0;
    g = (nm - 440) / (490 - 440);
    b = 1;
  } else if (nm >= 490 && nm < 510) {
    r = 0;
    g = 1;
    b = -(nm - 510) / (510 - 490);
  } else if (nm >= 510 && nm < 580) {
    r = (nm - 510) / (580 - 510);
    g = 1;
    b = 0;
  } else if (nm >= 580 && nm < 645) {
    r = 1;
    g = -(nm - 645) / (645 - 580);
    b = 0;
  } else if (nm >= 645 && nm <= 750) {
    r = 1;
    g = 0;
    b = 0;
  }

  let factor = 1;
  if (nm < 420) {
    factor = 0.45 + (0.55 * (nm - 380)) / (420 - 380);
  } else if (nm > 665) {
    factor = 0.5 + (0.5 * (740 - nm)) / (740 - 665);
  }

  const gamma = 0.82;
  const toByte = (v: number) => Math.round(255 * Math.pow(Math.max(0, Math.min(1, v * factor)), gamma));
  return [toByte(r), toByte(g), toByte(b)];
}

export interface BarcodeDrawOptions {
  showWavelengthRuler: boolean;
  showElementTags: boolean;
  jitterSeed?: number;
}

/** Draws a radiant 2D rainbow absorption-spectrum barcode onto a 2D canvas. */
export function drawAbsorptionBarcode(
  canvas: HTMLCanvasElement,
  spectralClass: SpectralClassId,
  options: BarcodeDrawOptions,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  const spec = SPECTRAL_CLASSES[spectralClass];

  ctx.clearRect(0, 0, w, h);

  const topPad = options.showElementTags ? 16 : 3;
  const botPad = options.showWavelengthRuler ? 15 : 3;
  const barH = Math.max(18, h - topPad - botPad);

  // Dark instrument frame behind spectrum
  ctx.fillStyle = '#060a1c';
  ctx.fillRect(0, 0, w, h);

  // 1. Continuous rainbow emission continuum
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  const steps = 24;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const nm = MIN_NM + t * (MAX_NM - MIN_NM);
    const [r, g, b] = wavelengthToRgb(nm);
    grad.addColorStop(t, `rgb(${r},${g},${b})`);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, topPad, w, barH);

  // Subtle vertical luminous sheen
  const sheen = ctx.createLinearGradient(0, topPad, 0, topPad + barH);
  sheen.addColorStop(0, 'rgba(255,255,255,0.22)');
  sheen.addColorStop(0.28, 'rgba(255,255,255,0.0)');
  sheen.addColorStop(0.75, 'rgba(0,0,0,0.0)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, topPad, w, barH);

  // 2. Dark absorption lines / molecular bands
  const seed = options.jitterSeed ?? 0;
  for (let i = 0; i < spec.lines.length; i++) {
    const line = spec.lines[i];
    const normX = (line.nm - MIN_NM) / (MAX_NM - MIN_NM);
    if (normX < 0 || normX > 1) continue;
    const cx = normX * w;
    const pxWidth = Math.max(2.5, (line.widthNm / (MAX_NM - MIN_NM)) * w);
    const jitter = 0.94 + (((seed * 31 + i * 17) % 13) / 100);
    const alpha = Math.min(0.98, line.strength * jitter);

    if (line.group === 'tio') {
      // Fluted molecular absorption band (sharp on blue/left edge, shading toward red)
      const bandGrad = ctx.createLinearGradient(cx - pxWidth * 0.35, 0, cx + pxWidth * 0.65, 0);
      bandGrad.addColorStop(0, `rgba(5, 7, 18, ${alpha})`);
      bandGrad.addColorStop(0.35, `rgba(7, 9, 22, ${alpha * 0.92})`);
      bandGrad.addColorStop(1, `rgba(7, 9, 22, ${alpha * 0.15})`);
      ctx.fillStyle = bandGrad;
      ctx.fillRect(cx - pxWidth * 0.35, topPad, pxWidth, barH);
    } else {
      // Atomic absorption line with soft core-to-wing profile
      const wingGrad = ctx.createLinearGradient(cx - pxWidth, 0, cx + pxWidth, 0);
      wingGrad.addColorStop(0, 'rgba(5, 7, 18, 0)');
      wingGrad.addColorStop(0.35, `rgba(5, 7, 18, ${alpha * 0.85})`);
      wingGrad.addColorStop(0.5, `rgba(3, 5, 14, ${alpha})`);
      wingGrad.addColorStop(0.65, `rgba(5, 7, 18, ${alpha * 0.85})`);
      wingGrad.addColorStop(1, 'rgba(5, 7, 18, 0)');
      ctx.fillStyle = wingGrad;
      ctx.fillRect(cx - pxWidth, topPad, pxWidth * 2, barH);
    }
  }

  // 3. Optional Element Tag Pins (Rank >= 3)
  if (options.showElementTags) {
    ctx.font = 'bold 10px ChakraPetch, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    let lastLabelX = -100;
    for (const line of spec.lines) {
      if (line.strength < 0.55) continue;
      const cx = ((line.nm - MIN_NM) / (MAX_NM - MIN_NM)) * w;
      if (cx < 18 || cx > w - 18 || cx - lastLabelX < 34) continue;
      lastLabelX = cx;

      const tagColor =
        line.group === 'balmer'
          ? '#7ef0ff'
          : line.group === 'tio'
            ? '#ff8577'
            : line.group === 'helium'
              ? '#a5c8ff'
              : '#ffe07a';

      ctx.fillStyle = tagColor;
      ctx.fillText(line.label, cx, 2);

      // Tiny downward pointer tick
      ctx.fillRect(cx - 0.75, topPad - 3, 1.5, 4);
    }
  }

  // 4. Optional Wavelength Ruler (Rank >= 2)
  if (options.showWavelengthRuler) {
    ctx.font = '10px ChakraPetch, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = '#9ec4eb';
    ctx.strokeStyle = 'rgba(158, 196, 235, 0.45)';
    ctx.lineWidth = 1;

    for (let nm = 400; nm <= 700; nm += 50) {
      const x = ((nm - MIN_NM) / (MAX_NM - MIN_NM)) * w;
      ctx.beginPath();
      ctx.moveTo(x, topPad + barH);
      ctx.lineTo(x, topPad + barH + 4);
      ctx.stroke();
      const clampedX = Math.max(18, Math.min(w - 18, x));
      ctx.fillText(`${nm}`, clampedX, h - 1);
    }
  }
}

/**
 * Generates a compact offscreen canvas with the rainbow absorption barcode for
 * Phaser sprites floating on the conveyor.
 */
export function createMiniBarcodeCanvas(spectralClass: SpectralClassId): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 32;
  drawAbsorptionBarcode(canvas, spectralClass, {
    showWavelengthRuler: false,
    showElementTags: false,
  });
  return canvas;
}
