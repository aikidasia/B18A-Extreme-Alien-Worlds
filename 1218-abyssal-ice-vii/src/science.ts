import { BalanceState, DepthSample, PlanetaryParams, WaterPhase } from './types';

/**
 * Computes maximum ocean + high-pressure ice depth in km from planetary water mass %.
 * Earth (0.02% water by mass) has ~11 km max ocean depth (Mariana Trench).
 * A 10% water-mass rocky exoplanet plunges ~1,000 km deep.
 */
export function getMaxDepthKm(waterMassPct: number): number {
  const clamped = Math.max(0.02, Math.min(15, waterMassPct));
  if (clamped <= 0.1) {
    return Math.round(11 + (clamped - 0.02) * 1100);
  }
  return Math.round(100 + clamped * 90);
}

/**
 * Hydrostatic pressure in Gigapascals (GPa) at depth z (km).
 * At 0 km: 0.0001 GPa (1 atm).
 * At 1,000 km on a rocky water world: ~10.0 GPa.
 */
export function getPressureGPa(depthKm: number): number {
  const z = Math.max(0, depthKm);
  // Slight compression boost at great depths where water/ice density reaches ~1.3-1.5 g/cm³
  const densityFactor = 1 + 0.00018 * z;
  const p = 0.0001 + (z / 100) * 0.85 * densityFactor;
  return Math.min(14.5, Number(p.toFixed(4)));
}

/**
 * Temperature in Kelvin (K) at depth z (km) along the planet's thermal profile.
 */
export function getTemperatureK(depthKm: number, heatFlux: number, maxDepthKm: number): number {
  const z = Math.max(0, depthKm);
  const frac = maxDepthKm > 0 ? Math.min(1, z / maxDepthKm) : 0;
  // Surface ocean ~282 K (9 °C), rising via adiabatic compression + geothermal core heat
  // At 10% water (1,000 km) & 1.0x heat flux: ~305 K at 120 km (Liquid), ~330 K at 260 km (Ice VI/VII), ~495 K (222 °C) at 1,000 km (Exotic Ice VII)
  // At 2.3x heat flux: rises past ~640 K at 1,000 km, melting the base of Ice VII!
  const surfaceK = 280 + (heatFlux - 1.0) * 14;
  const adiabaticRise = 16 * Math.log1p(z / 25);
  const coreGradient = frac * frac * (135 * heatFlux) + frac * (46 * heatFlux);
  return Math.round(surfaceK + adiabaticRise + coreGradient);
}

/**
 * Melting curve for Ice VI (0.63 GPa to 2.2 GPa) in Kelvin.
 */
export function iceVIMeltTempK(pressureGPa: number): number {
  return 273 + (pressureGPa - 0.63) * 52;
}

/**
 * Melting curve for exotic cubic Ice VII (>= 2.2 GPa) in Kelvin.
 * At 2.2 GPa: ~355 K (82 °C). At 10 GPa: ~625 K (352 °C).
 */
export function iceVIIMeltTempK(pressureGPa: number): number {
  if (pressureGPa < 2.2) return 0;
  return 355 + Math.pow(pressureGPa - 2.2, 0.86) * 46;
}

/**
 * Classifies the water phase from Pressure (GPa) and Temperature (K).
 */
export function getWaterPhase(pressureGPa: number, tempK: number): WaterPhase {
  if (pressureGPa < 0.21 && tempK <= 273.15 - pressureGPa * 105) {
    return 'Ice Ih';
  }
  if (pressureGPa >= 2.2 && tempK <= iceVIIMeltTempK(pressureGPa)) {
    return 'Ice VII';
  }
  if (pressureGPa >= 0.63 && pressureGPa < 2.2 && tempK <= iceVIMeltTempK(pressureGPa)) {
    return 'Ice VI';
  }
  return 'Liquid Water';
}

/**
 * Friendly K-12 oceanographic zone label for a depth & phase.
 */
export function getZoneName(depthKm: number, maxDepthKm: number, phase: WaterPhase): string {
  if (phase === 'Ice VII') return 'Exotic Ice VII Mantle';
  if (phase === 'Ice VI') return 'High-Pressure Ice VI Shelf';
  if (phase === 'Ice Ih') return 'Surface Ice Cap (Ice Ih)';
  if (depthKm <= Math.min(25, maxDepthKm * 0.1)) return 'Sunlit Surface Ocean';
  if (depthKm <= Math.min(120, maxDepthKm * 0.35)) return 'Sapphire Twilight Zone';
  return 'Crushing Abyssal Liquid';
}

/**
 * Evaluates full telemetry at a given depth for the current planet.
 */
export function sampleAtDepth(depthKm: number, params: PlanetaryParams): DepthSample {
  const maxDepthKm = getMaxDepthKm(params.waterMassPct);
  const clampedDepth = Math.max(0, Math.min(maxDepthKm, depthKm));
  const pressureGPa = getPressureGPa(clampedDepth);
  const tempK = getTemperatureK(clampedDepth, params.heatFlux, maxDepthKm);
  const tempC = Math.round(tempK - 273.15);
  const phase = getWaterPhase(pressureGPa, tempK);
  const zoneName = getZoneName(clampedDepth, maxDepthKm, phase);
  return {
    depthKm: clampedDepth,
    pressureGPa,
    tempK,
    tempC,
    phase,
    zoneName,
  };
}

/**
 * Scans the planet's full water column to find where high-pressure ice (VI/VII) begins
 * and how thick the seafloor ice seal is.
 */
export function measureIceBarrier(params: PlanetaryParams): {
  iceTopKm: number;
  iceThicknessKm: number;
  maxDepthKm: number;
} {
  const maxDepthKm = getMaxDepthKm(params.waterMassPct);
  const steps = 80;
  let firstIceKm = -1;
  let lastIceKm = -1;

  for (let i = 0; i <= steps; i++) {
    const z = (i / steps) * maxDepthKm;
    const p = getPressureGPa(z);
    const t = getTemperatureK(z, params.heatFlux, maxDepthKm);
    const phase = getWaterPhase(p, t);
    if (phase === 'Ice VI' || phase === 'Ice VII') {
      if (firstIceKm < 0) firstIceKm = z;
      lastIceKm = z;
    }
  }

  if (firstIceKm < 0) {
    return { iceTopKm: maxDepthKm, iceThicknessKm: 0, maxDepthKm };
  }
  return {
    iceTopKm: Math.round(firstIceKm),
    iceThicknessKm: Math.max(0, Math.round(lastIceKm - firstIceKm)),
    maxDepthKm,
  };
}

/**
 * Computes the Balance Scale Fulcrum state comparing Ice VII Nutrient Lockup
 * vs. Phosphorus Supply to the liquid ocean.
 */
export function computeBalanceState(
  params: PlanetaryParams,
  samplesLogged: number,
  plumesSampled: number,
): BalanceState {
  const { iceTopKm, iceThicknessKm, maxDepthKm } = measureIceBarrier(params);

  // Ice Lockup (0-100): thicker high-pressure ice seals rocky minerals away from the ocean
  const thicknessRatio = maxDepthKm > 0 ? iceThicknessKm / Math.max(200, maxDepthKm) : 0;
  let iceLockup = Math.round(Math.min(95, thicknessRatio * 108));
  if (iceThicknessKm <= 5) {
    iceLockup = 6; // Direct rock-water contact like Earth!
  }
  // High internal heat softens and thins the seal
  if (params.heatFlux > 1.4 && iceThicknessKm > 0) {
    iceLockup = Math.max(15, Math.round(iceLockup - (params.heatFlux - 1.4) * 18));
  }

  // Phosphorus Supply (0-100): vents, samples, heat-driven plumes, and active ice convection
  let phosphorusSupply = 18; // baseline dissolved/meteoritic phosphorus
  if (iceThicknessKm <= 5) {
    phosphorusSupply += 56; // Direct seafloor weathering when no Ice VII blocks the rock
  } else {
    phosphorusSupply += Math.round((params.heatFlux - 0.5) * 16);
  }
  phosphorusSupply += Math.min(20, samplesLogged * 4);
  phosphorusSupply += Math.min(24, plumesSampled * 8);
  if (params.convectionActive) {
    phosphorusSupply += 28; // Solid-state ice convection & salty brine plumes transport P upward
  }
  phosphorusSupply = Math.max(5, Math.min(100, phosphorusSupply));

  const diff = phosphorusSupply - iceLockup;
  const tiltDeg = Math.max(-22, Math.min(22, diff * 0.42));

  let status: BalanceState['status'] = 'LOCKED OUT';
  if (diff >= -6) {
    status = 'BALANCED & HABITABLE';
  } else if (diff >= -22) {
    status = 'MARGINAL';
  }

  return {
    iceLockup,
    phosphorusSupply,
    tiltDeg,
    status,
    iceThicknessKm,
    iceTopKm,
  };
}
