import { clamp01 } from '../sim/physics';

export interface RGB {
  r: number;
  g: number;
  b: number;
}

// Infrared thermal gradient stops: deep space indigo -> royal blue -> magenta -> orange -> amber -> scorching white
const STOPS: Array<{ t: number; r: number; g: number; b: number }> = [
  { t: 0.0, r: 12, g: 20, b: 58 },
  { t: 0.22, r: 30, g: 58, b: 138 },
  { t: 0.45, r: 147, g: 31, b: 108 },
  { t: 0.68, r: 234, g: 88, b: 12 },
  { t: 0.86, r: 251, g: 191, b: 36 },
  { t: 1.0, r: 254, g: 249, b: 195 },
];

export function heatToRGB(heat: number, cloud = 0): RGB {
  const h = clamp01(heat);
  let lo = STOPS[0];
  let hi = STOPS[STOPS.length - 1];
  for (let i = 0; i < STOPS.length - 1; i++) {
    if (h >= STOPS[i].t && h <= STOPS[i + 1].t) {
      lo = STOPS[i];
      hi = STOPS[i + 1];
      break;
    }
  }
  const span = Math.max(0.0001, hi.t - lo.t);
  const f = (h - lo.t) / span;
  let r = lo.r + (hi.r - lo.r) * f;
  let g = lo.g + (hi.g - lo.g) * f;
  let b = lo.b + (hi.b - lo.b) * f;

  // Blend reflective silvery-cyan mineral clouds on top
  const c = clamp01(cloud);
  if (c > 0.01) {
    const cloudBlend = c * 0.78;
    const cr = 186;
    const cg = 230;
    const cb = 253;
    r = r * (1 - cloudBlend) + cr * cloudBlend;
    g = g * (1 - cloudBlend) + cg * cloudBlend;
    b = b * (1 - cloudBlend) + cb * cloudBlend;
  }

  return {
    r: Math.round(r),
    g: Math.round(g),
    b: Math.round(b),
  };
}

export function rgbToCss(rgb: RGB, alpha = 1): string {
  return alpha >= 1
    ? `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`
    : `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
}
