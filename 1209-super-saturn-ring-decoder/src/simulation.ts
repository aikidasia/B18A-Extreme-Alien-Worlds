import {
  BadgeTier,
  DustStormState,
  LevelConfig,
  PlayerModelState,
  SimulationMetrics
} from './types';

export const TOTAL_DAYS = 56;
export const CURVE_SAMPLES = 113; // 0.0 to 56.0 in 0.5-day increments

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / Math.max(1e-5, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Computes the optical depth (0 = clear, ~0.95 = nearly opaque) at a given
 * normalized disk radius `r` (0 = planet center, 1.0 = outer ring edge).
 */
export function evaluateOpticalDepthAtRadius(
  level: LevelConfig,
  densities: number[],
  gapWidths: number[],
  r: number
): number {
  // Central gas giant planet core blocks ~94% of starlight
  if (r < 0.13) {
    return 0.94;
  }

  let depth = 0;

  for (let i = 0; i < level.bands.length; i++) {
    const band = level.bands[i];
    const density = clamp(densities[i] ?? band.initialDensity, 0, 1);

    const innerFade = smoothstep(band.innerRadius - 0.025, band.innerRadius + 0.02, r);
    const outerFade = 1 - smoothstep(band.outerRadius - 0.02, band.outerRadius + 0.025, r);
    const mask = innerFade * outerFade;

    if (mask > 0.001) {
      // Fine sub-ringlet jaggedness gives the authentic flickering J1407b eclipse texture
      const ripple =
        1 +
        band.rippleAmp * Math.sin(r * band.rippleFreq * Math.PI * 2 + i * 1.7) +
        band.rippleAmp * 0.55 * Math.cos(r * band.rippleFreq * 1.9 * Math.PI * 2 + 0.9);
      const localDepth = clamp(density * ripple, 0, 0.96);
      depth = Math.max(depth, localDepth * mask);
    }
  }

  // Exomoon gaps carve clean transparent lanes through the ring dust
  for (let g = 0; g < level.gaps.length; g++) {
    const gap = level.gaps[g];
    const widthNorm = clamp(gapWidths[g] ?? gap.initialWidth, 0, 1);
    const halfWidth = widthNorm * gap.maxHalfWidth;
    if (halfWidth > 0.004) {
      const dist = Math.abs(r - gap.centerRadius);
      if (dist < halfWidth + 0.022) {
        const carve = 1 - smoothstep(Math.max(0.001, halfWidth - 0.016), halfWidth + 0.02, dist);
        // An exomoon clears ~93% of dust inside its gap
        depth *= 1 - 0.93 * carve;
      }
    }
  }

  return clamp(depth, 0, 0.96);
}

/**
 * Maps a day in [0, 56] to the normalized radius `r` where the star sits behind the ring disk.
 */
export function dayToDiskRadius(day: number, impactParam: number): number {
  const x = ((day - TOTAL_DAYS / 2) / (TOTAL_DAYS / 2)) * 1.06;
  return Math.hypot(x, impactParam);
}

/**
 * Generates a full 56-day star brightness curve (values 0..100%).
 */
export function computeLightCurve(
  level: LevelConfig,
  densities: number[],
  gapWidths: number[]
): number[] {
  const curve = new Array<number>(CURVE_SAMPLES);
  for (let i = 0; i < CURVE_SAMPLES; i++) {
    const day = (i / (CURVE_SAMPLES - 1)) * TOTAL_DAYS;
    const r = dayToDiskRadius(day, level.impactParam);
    const tau = evaluateOpticalDepthAtRadius(level, densities, gapWidths, r);
    curve[i] = clamp((1 - tau) * 100, 4, 100);
  }
  return curve;
}

/**
 * Deterministic pseudo-noise for micrometeorite dust storms.
 */
export function applyStormNoise(
  cleanCurve: number[],
  storm: DustStormState,
  hasAdaptiveFilter: boolean
): number[] {
  if (!storm.active || storm.intensity <= 0.01) {
    return cleanCurve.slice();
  }
  const amp = (hasAdaptiveFilter ? 7.5 : 19.5) * storm.intensity;
  const out = new Array<number>(cleanCurve.length);
  for (let i = 0; i < cleanCurve.length; i++) {
    const phase = i * 1.37 + storm.seed * 13.7;
    const jitter =
      Math.sin(phase) * 0.55 +
      Math.cos(phase * 2.31 + storm.seed * 7.1) * 0.3 +
      Math.sin(phase * 4.73 - storm.seed * 3.3) * 0.15;
    out[i] = clamp(cleanCurve[i] + jitter * amp, 3, 100);
  }
  return out;
}

export function getBadgeTier(accuracy: number): BadgeTier {
  if (accuracy >= 97.5) return 'ace';
  if (accuracy >= 93.5) return 'gold';
  if (accuracy >= 87.5) return 'silver';
  if (accuracy >= 78.0) return 'bronze';
  return 'none';
}

export function getBadgeLabel(tier: BadgeTier): string {
  switch (tier) {
    case 'ace':
      return 'Astronomer Ace';
    case 'gold':
      return 'Gold Badge';
    case 'silver':
      return 'Silver Badge';
    case 'bronze':
      return 'Bronze Badge';
    default:
      return 'Calibrating';
  }
}

export function evaluateSimulation(
  level: LevelConfig,
  model: PlayerModelState,
  storm: DustStormState,
  hasAdaptiveFilter: boolean
): SimulationMetrics {
  const targetDensities = level.bands.map((b) => b.targetDensity);
  const targetGaps = level.gaps.map((g) => g.targetWidth);

  const targetCurve = computeLightCurve(level, targetDensities, targetGaps);
  const observedCurve = applyStormNoise(targetCurve, storm, hasAdaptiveFilter);
  const modelCurve = computeLightCurve(level, model.densities, model.gapWidths);

  // Mean absolute brightness error across the 56-day transit
  let sumAbsErr = 0;
  for (let i = 0; i < CURVE_SAMPLES; i++) {
    sumAbsErr += Math.abs(targetCurve[i] - modelCurve[i]);
  }
  const meanErr = sumAbsErr / CURVE_SAMPLES;
  // Scale so 0 error = 100%, 35% mean brightness error = 0%
  const curveAccuracy = clamp(100 - meanErr * 2.65, 0, 100);

  const bandErrors = level.bands.map((b, i) =>
    Math.abs((model.densities[i] ?? b.initialDensity) - b.targetDensity)
  );
  const gapErrors = level.gaps.map((g, i) =>
    Math.abs((model.gapWidths[i] ?? g.initialWidth) - g.targetWidth)
  );

  // Blend curve match (75%) with direct parameter precision (25%) for fair scoring
  const allParamErrors = [...bandErrors, ...gapErrors];
  const avgParamErr =
    allParamErrors.length > 0
      ? allParamErrors.reduce((a, b) => a + b, 0) / allParamErrors.length
      : 0;
  const paramAccuracy = clamp(100 - avgParamErr * 120, 0, 100);
  const accuracy = Math.round((curveAccuracy * 0.75 + paramAccuracy * 0.25) * 10) / 10;

  return {
    targetCurve,
    observedCurve,
    modelCurve,
    accuracy,
    bandErrors,
    gapErrors,
    badgeTier: getBadgeTier(accuracy)
  };
}

/**
 * Returns the day ranges [startDay, endDay] affected by a radial interval [rInner, rOuter].
 */
export function getAffectedDayIndices(
  impactParam: number,
  rInner: number,
  rOuter: number
): boolean[] {
  const flags = new Array<boolean>(CURVE_SAMPLES);
  for (let i = 0; i < CURVE_SAMPLES; i++) {
    const day = (i / (CURVE_SAMPLES - 1)) * TOTAL_DAYS;
    const r = dayToDiskRadius(day, impactParam);
    flags[i] = r >= rInner && r <= rOuter;
  }
  return flags;
}
