import { LENS_CLASSES } from '../data/curriculum';
import { LensClass, LensingEvent } from '../types';

/**
 * Standard Paczyński point-source point-lens gravitational microlensing magnification:
 * A(u) = (u^2 + 2) / (u * sqrt(u^2 + 4))
 */
export function paczynskiMagnification(u: number): number {
  const safeU = Math.max(0.08, Math.abs(u));
  const u2 = safeU * safeU;
  return (u2 + 2) / (safeU * Math.sqrt(u2 + 4));
}

export interface CurveSample {
  t: number; // normalized [-1.2, 1.2]
  amp: number; // magnification >= 1.0
  isBlip: boolean;
}

/**
 * Evaluates the microlensing light curve at normalized time `t` (0 = peak),
 * given the event parameters and the player's optical alignment quality (0..1).
 */
export function evaluateCurveAt(
  event: LensingEvent,
  t: number,
  alignmentQuality: number
): { amp: number; isBlip: boolean } {
  // Better alignment -> smaller effective impact parameter u0 -> taller, sharper Einstein Ring peak
  const effectiveU0 = event.baseU0 + (1 - Math.max(0, Math.min(1, alignmentQuality))) * 0.65;
  const u = Math.sqrt(effectiveU0 * effectiveU0 + t * t * 3.6);
  let amp = paczynskiMagnification(u);

  let isBlip = false;
  if (event.hasBlip) {
    const dt = t - event.blipPhase;
    const gaussian = Math.exp(-(dt * dt) / (2 * event.blipWidth * event.blipWidth));
    const blipAmp = event.blipStrength * gaussian * (0.45 + 0.55 * alignmentQuality);
    if (blipAmp > 0.35) {
      isBlip = true;
    }
    amp += blipAmp;
  }

  return { amp, isBlip };
}

/**
 * Generates an array of curve samples for plotting on the Optics Wave Oscilloscope.
 */
export function sampleLightCurve(
  event: LensingEvent,
  alignmentQuality: number,
  count = 120
): CurveSample[] {
  const samples: CurveSample[] = [];
  const tMin = -1.2;
  const tMax = 1.2;
  for (let i = 0; i < count; i++) {
    const t = tMin + (i / (count - 1)) * (tMax - tMin);
    const { amp, isBlip } = evaluateCurveAt(event, t, alignmentQuality);
    samples.push({ t, amp, isBlip });
  }
  return samples;
}

/**
 * Estimates a realistic-feeling K-12 mass readout from event class and Einstein crossing time t_E.
 */
export function estimateRealWorldMass(lensClass: LensClass, durationDays: number): string {
  if (lensClass === 'earth_rogue') {
    const earthMasses = Math.max(0.4, Math.min(4.8, (durationDays / 1.5) * (durationDays / 1.5) * 1.4));
    return `~${earthMasses.toFixed(1)} Earth masses (M⊕)`;
  }
  if (lensClass === 'jupiter_rogue') {
    const jupMasses = Math.max(0.6, Math.min(11.5, (durationDays / 6.0) * (durationDays / 6.0) * 2.2));
    return `~${jupMasses.toFixed(1)} Jupiter masses (MJ)`;
  }
  if (lensClass === 'brown_dwarf') {
    const jupMasses = Math.max(15, Math.min(68, durationDays * 2.1));
    return `~${Math.round(jupMasses)} Jupiter masses (Brown Dwarf)`;
  }
  const jupMasses = Math.max(1.2, Math.min(9.5, durationDays * 0.55));
  return `~${jupMasses.toFixed(1)} MJ + ~0.8 M⊕ companion`;
}

let nextEventId = 1;

export function createLensingEvent(
  starIndex: number,
  lensClass: LensClass,
  driftSpeedMult: number,
  forcedDuration?: number
): LensingEvent {
  const def = LENS_CLASSES[lensClass];
  const [minD, maxD] = def.durationRangeDays;
  const durationDays =
    forcedDuration ?? +(minD + Math.random() * (maxD - minD)).toFixed(1);
  const hasBlip = def.hasBlip;
  const blipSide = Math.random() < 0.5 ? -1 : 1;
  const blipPhase = hasBlip ? blipSide * (0.24 + Math.random() * 0.16) : 0;

  return {
    id: nextEventId++,
    starIndex,
    lensClass,
    durationDays,
    baseU0: 0.16 + Math.random() * 0.08,
    hasBlip,
    blipPhase,
    blipStrength: hasBlip ? 2.1 + Math.random() * 0.8 : 0,
    blipWidth: 0.055,
    progress: -1.05,
    speed: (0.22 + Math.random() * 0.05) * driftSpeedMult,
    locked: false,
    captured: false,
    revealed: false,
    bestAlignmentQuality: 0,
    peakMagnification: 1.0,
    worldMassText: estimateRealWorldMass(lensClass, durationDays),
  };
}
