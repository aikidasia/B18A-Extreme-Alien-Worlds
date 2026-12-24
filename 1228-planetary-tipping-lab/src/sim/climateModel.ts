import type { ClimateDials, ClimateRegime, ClimateSnapshot, StarConfig } from '../types';

const OCEAN_ALBEDO = 0.14;
const HEAT_CAPACITY = 18.0; // Crisp real-time cascade (~4-6s once past a tipping cliff)

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function sigmoid(x: number): number {
  return 1 / (1 + Math.exp(-x));
}

/**
 * Equilibrium ice cover (0..1) from global temperature (°C).
 * Below -12°C -> Snowball Earth (~1.0); above +18°C -> small polar caps (~0.08).
 */
export function targetIceFraction(tempC: number): number {
  const cold = sigmoid(-(tempC - 1.5) / 6.5);
  return clamp(0.06 + 0.94 * cold, 0.05, 1.0);
}

/**
 * Atmospheric water-vapor loading (0..1) from global temperature (°C).
 * Rises steeply above +34°C (Clausius-Clapeyron evaporation runaway).
 */
export function targetVaporFraction(tempC: number): number {
  const hot = sigmoid((tempC - 46.0) / 10.5);
  return clamp(0.06 + 0.94 * hot, 0.05, 1.0);
}

/**
 * Physically grounded 0D Energy Balance Model with:
 * - Ice-Albedo positive feedback (outer Snowball tipping cliff)
 * - Water-Vapor Simpson-Nakajima radiation limit (inner Runaway Venus cliff)
 * Calibrated so Sol-Type G-Star default dials sit at +15.0°C (Net Flux ≈ 0 W/m²).
 */
export function evaluateFlux(
  tempC: number,
  iceFraction: number,
  vaporFraction: number,
  dials: ClimateDials,
  star: StarConfig,
): {
  effectiveAlbedo: number;
  incomingSolarWm2: number;
  reflectedSolarWm2: number;
  absorbedSolarWm2: number;
  outgoingIrWm2: number;
  netFluxWm2: number;
} {
  const rawIceAlbedo = clamp(dials.iceAlbedoPct / 100 + star.iceAlbedoShift, 0.32, 0.92);
  const effectiveAlbedo = clamp(
    OCEAN_ALBEDO * (1 - iceFraction) + rawIceAlbedo * iceFraction,
    0.1,
    0.9,
  );

  // Incoming stellar flux averaged over planetary sphere (S / 4)
  const incomingSolarWm2 = (star.baseInsolationWm2 * (dials.insolationPct / 100)) / 4;
  const reflectedSolarWm2 = incomingSolarWm2 * effectiveAlbedo;
  const absorbedSolarWm2 = incomingSolarWm2 - reflectedSolarWm2;

  // Linearized + steam-capped Outgoing Longwave Radiation (OLR, Budyko-Sellers / Nakajima style):
  // Clear-sky OLR increases with temperature (~2.15 W/m²/°C), attenuated by water-vapor greenhouse
  // and capped at the runaway steam radiation limit so Venus cascades smoothly!
  const vaporStrength = dials.vaporOpacityPct / 100;
  const clearSkyOlr = 283 + 2.15 * (tempC - 15);
  const vaporTrapping = vaporStrength * (18 + 155 * vaporFraction);
  const uncappedOlr = Math.max(68, clearSkyOlr - vaporTrapping);
  const steamRadiationLimit = 285 - vaporStrength * 95 * vaporFraction;
  const outgoingIrWm2 = Math.min(uncappedOlr, Math.max(125, steamRadiationLimit));

  const netFluxWm2 = absorbedSolarWm2 - outgoingIrWm2;

  return {
    effectiveAlbedo,
    incomingSolarWm2,
    reflectedSolarWm2,
    absorbedSolarWm2,
    outgoingIrWm2,
    netFluxWm2,
  };
}

/**
 * Samples the net-flux curve across temperatures (-70°C to +140°C) for the live feedback graph.
 */
export function sampleFeedbackCurve(
  dials: ClimateDials,
  star: StarConfig,
  steps = 48,
): Array<{ tempC: number; netFluxWm2: number }> {
  const pts: Array<{ tempC: number; netFluxWm2: number }> = [];
  for (let i = 0; i <= steps; i++) {
    const tempC = -70 + (i / steps) * 210;
    const ice = targetIceFraction(tempC);
    const vapor = targetVaporFraction(tempC);
    const { netFluxWm2 } = evaluateFlux(tempC, ice, vapor, dials, star);
    pts.push({ tempC, netFluxWm2 });
  }
  return pts;
}

export function classifyRegime(tempC: number, iceFraction: number, vaporFraction: number): ClimateRegime {
  if (tempC <= -30 || iceFraction >= 0.9) return 'snowball';
  if (tempC < 2) return 'freezing_cliff';
  if (tempC <= 42) return 'habitable';
  if (tempC < 88 && vaporFraction < 0.85) return 'boiling_cliff';
  return 'venus';
}

export class ClimateSimulation {
  public tempC = 15.0;
  public iceFraction = 0.14;
  public vaporFraction = 0.11;
  public habitableStreakSec = 0;
  public lastSnapshot: ClimateSnapshot;

  constructor(star: StarConfig, dials: ClimateDials) {
    this.iceFraction = targetIceFraction(this.tempC);
    this.vaporFraction = targetVaporFraction(this.tempC);
    this.lastSnapshot = this.computeSnapshot(star, dials, 0);
  }

  public reset(star: StarConfig, dials: ClimateDials): ClimateSnapshot {
    this.tempC = 15.0;
    this.iceFraction = targetIceFraction(this.tempC);
    this.vaporFraction = targetVaporFraction(this.tempC);
    this.habitableStreakSec = 0;
    this.lastSnapshot = this.computeSnapshot(star, dials, 0);
    return this.lastSnapshot;
  }

  public step(dtSec: number, star: StarConfig, dials: ClimateDials): ClimateSnapshot {
    const dt = clamp(dtSec, 0, 0.2);

    const tIce = targetIceFraction(this.tempC);
    const tVapor = targetVaporFraction(this.tempC);
    this.iceFraction += (tIce - this.iceFraction) * Math.min(1, dt * 1.8);
    this.vaporFraction += (tVapor - this.vaporFraction) * Math.min(1, dt * 2.1);

    const flux = evaluateFlux(this.tempC, this.iceFraction, this.vaporFraction, dials, star);
    const dTdt = flux.netFluxWm2 / HEAT_CAPACITY;
    this.tempC = clamp(this.tempC + dTdt * dt, -85, 165);

    const regime = classifyRegime(this.tempC, this.iceFraction, this.vaporFraction);
    if (regime === 'habitable') {
      this.habitableStreakSec += dt;
    } else {
      this.habitableStreakSec = Math.max(0, this.habitableStreakSec - dt * 1.8);
    }

    this.lastSnapshot = this.computeSnapshot(star, dials, dTdt);
    return this.lastSnapshot;
  }

  private computeSnapshot(star: StarConfig, dials: ClimateDials, dTdt: number): ClimateSnapshot {
    const flux = evaluateFlux(this.tempC, this.iceFraction, this.vaporFraction, dials, star);
    const regime = classifyRegime(this.tempC, this.iceFraction, this.vaporFraction);

    let runawayAlert: 'none' | 'ice' | 'steam' = 'none';
    if (regime === 'snowball' || (regime === 'freezing_cliff' && dTdt < -0.9)) {
      runawayAlert = 'ice';
    } else if (regime === 'venus' || (regime === 'boiling_cliff' && dTdt > 0.9)) {
      runawayAlert = 'steam';
    }

    return {
      tempC: this.tempC,
      iceFraction: this.iceFraction,
      vaporFraction: this.vaporFraction,
      effectiveAlbedo: flux.effectiveAlbedo,
      incomingSolarWm2: flux.incomingSolarWm2,
      reflectedSolarWm2: flux.reflectedSolarWm2,
      absorbedSolarWm2: flux.absorbedSolarWm2,
      outgoingIrWm2: flux.outgoingIrWm2,
      netFluxWm2: flux.netFluxWm2,
      dTdt,
      regime,
      habitableStreakSec: this.habitableStreakSec,
      runawayAlert,
    };
  }
}
