import { PlanetSnapshot, PlanetZone, WorldPreset } from '../types';
import { WORLD_PRESETS } from '../data/scienceData';

export function getPresetById(id: string): WorldPreset {
  return WORLD_PRESETS.find((p) => p.id === id) ?? WORLD_PRESETS[0];
}

/**
 * Deterministic photoevaporation model over t in [0, 100] Myr.
 * Models young-star XUV decay, energy-limited H/He envelope stripping,
 * photochemical haze inflation, and rapid crossing of the Fulton Radius Valley (1.5 - 2.0 R⊕).
 */
export function evaluatePlanetAt(
  preset: WorldPreset,
  uvOutput: number,
  hazeDensity: number,
  timeMyr: number
): PlanetSnapshot {
  const t = Math.max(0, Math.min(100, timeMyr));
  const uv = Math.max(0.2, Math.min(3.0, uvOutput));
  const haze = Math.max(0, Math.min(1, hazeDensity));

  // Cumulative UV dose over [0, t] Myr with young-star saturation & decay
  // Integral of 1 / (1 + x/22)^0.75 is proportional to (1 + t/22)^0.25 - 1
  const doseFactor = (Math.pow(1 + t / 18, 0.42) - 1) / (Math.pow(1 + 100 / 18, 0.42) - 1);

  // Higher core mass holds onto gas slightly better; heavy haze provides mild UV shielding (~18%)
  const gravityHold = Math.pow(preset.coreMassEarth / 2.2, 0.35);
  const hazeShield = 1 - 0.18 * haze;

  // Stripping strength: at uv=1.4, Kepler-51b loses its envelope around ~65 Myr and crosses the valley cleanly
  const stripStrength = (uv * 1.18 * hazeShield) / gravityHold;
  const rawRemaining = Math.exp(-2.85 * stripStrength * doseFactor);

  // Runaway valley crossing: once envelope drops below ~12%, the last light H/He escapes rapidly
  let envelopeFraction = rawRemaining;
  if (envelopeFraction < 0.14) {
    const norm = Math.max(0, (envelopeFraction - 0.02) / 0.12);
    envelopeFraction = 0.14 * Math.pow(norm, 1.85);
  }
  envelopeFraction = Math.max(0, Math.min(1, envelopeFraction));

  // Base H/He puffy envelope thickness above core
  const baseEnvThickness = preset.initialRadiusEarth - preset.coreRadiusEarth;
  // Photochemical haze inflates the apparent optical transit radius by up to +32% while gas is present
  const hazeBoost = 1 + 0.32 * (haze - 0.5) * Math.pow(envelopeFraction, 0.45);
  const envelopeRadiusEarth = Math.max(0, baseEnvThickness * Math.pow(envelopeFraction, 0.62) * hazeBoost);
  const radiusEarth = Math.max(preset.coreRadiusEarth, preset.coreRadiusEarth + envelopeRadiusEarth);

  // Mass & bulk density (Earth bulk density = 5.51 g/cm^3)
  const massEarth = preset.coreMassEarth + preset.initialEnvMassEarth * envelopeFraction;
  const densityGcm3 = (massEarth / Math.pow(radiusEarth, 3)) * 5.51;

  // Instantaneous normalized mass-loss rate for particle VFX
  const instantUvFlux = uv / Math.pow(1 + t / 24, 0.65);
  const massLossRate = envelopeFraction > 0.004
    ? Math.min(1, 0.18 + 0.36 * instantUvFlux * Math.pow(envelopeFraction, 0.35))
    : 0;

  const { zone, zoneLabel } = classifyZone(radiusEarth, densityGcm3);
  const densityComparison = describeDensity(densityGcm3);

  return {
    timeMyr: t,
    radiusEarth,
    coreRadiusEarth: preset.coreRadiusEarth,
    envelopeRadiusEarth,
    massEarth,
    densityGcm3,
    envelopeFraction,
    massLossRate,
    zone,
    zoneLabel,
    densityComparison,
  };
}

export function classifyZone(radiusEarth: number, densityGcm3: number): { zone: PlanetZone; zoneLabel: string } {
  if (radiusEarth < 1.5) {
    return { zone: 'super-earth', zoneLabel: 'Super-Earth' };
  }
  if (radiusEarth <= 2.0) {
    return { zone: 'radius-valley', zoneLabel: 'Radius Valley!' };
  }
  if (densityGcm3 < 0.12 && radiusEarth > 3.5) {
    return { zone: 'super-puff', zoneLabel: 'Super-Puff' };
  }
  return { zone: 'sub-neptune', zoneLabel: 'Sub-Neptune' };
}

export function describeDensity(densityGcm3: number): string {
  if (densityGcm3 < 0.05) {
    return 'Lighter than Cotton Candy (0.05 g/cm³)!';
  }
  if (densityGcm3 < 0.09) {
    return 'Fluffy as Styrofoam (~0.05 g/cm³)!';
  }
  if (densityGcm3 < 0.35) {
    return 'Soft as a Marshmallow (~0.25 g/cm³)!';
  }
  if (densityGcm3 < 1.1) {
    return 'Lighter than Water (1.0 g/cm³) — it would float!';
  }
  if (densityGcm3 < 3.2) {
    return 'Dense Icy Sub-Neptune (~2.0 g/cm³)';
  }
  return 'Solid Rocky Super-Earth (~5.5 g/cm³)!';
}

export function sampleTrajectory(
  preset: WorldPreset,
  uvOutput: number,
  hazeDensity: number,
  steps = 50
): PlanetSnapshot[] {
  const out: PlanetSnapshot[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * 100;
    out.push(evaluatePlanetAt(preset, uvOutput, hazeDensity, t));
  }
  return out;
}
