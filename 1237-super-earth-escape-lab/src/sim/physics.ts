import type {
  LaunchCalculation,
  PlanetParams,
  PresetId,
  PropulsionId,
  PropulsionSpec,
} from '../types';

export const PAYLOAD_KG = 100; // Iconic 100 kg tiny scientific CubeSat
const EARTH_ORB_VEL_KMS = 7.91;
const EARTH_ESC_VEL_KMS = 11.19;
const G0_KMS = 0.00980665; // km/s^2

export const PLANET_PRESETS: Record<Exclude<PresetId, 'custom'>, PlanetParams> = {
  earth: { massEarths: 1.0, radiusEarths: 1.0, preset: 'earth' },
  super: { massEarths: 10.0, radiusEarths: 2.0, preset: 'super' },
  mega: { massEarths: 14.0, radiusEarths: 2.2, preset: 'mega' },
};

export const PROPULSION_SPECS: Record<PropulsionId, PropulsionSpec> = {
  chemical: {
    id: 'chemical',
    name: 'Chemical Rocket',
    shortName: 'Chemical',
    ispSeconds: 360,
    exhaustVelKmS: 360 * G0_KMS, // 3.53 km/s average sea-level-to-vacuum chemical exhaust
    deltaVReductionFactor: 1.0,
    structuralFraction: 0.115,
    maxAchievableMassRatio: 1200, // Beyond ~1,200x, multi-stage chemical rockets hit the structural Super-Earth trap
    accentColor: 0xffae38,
    accentHex: '#ffae38',
    spriteKey: 'rocket_chemical',
  },
  nuclear: {
    id: 'nuclear',
    name: 'Nuclear-Thermal Rocket',
    shortName: 'Nuclear-Thermal',
    ispSeconds: 880,
    exhaustVelKmS: 880 * G0_KMS, // 8.63 km/s
    deltaVReductionFactor: 1.0,
    structuralFraction: 0.11,
    maxAchievableMassRatio: 220,
    accentColor: 0x38e8ff,
    accentHex: '#38e8ff',
    spriteKey: 'rocket_nuclear',
  },
  laser: {
    id: 'laser',
    name: 'Laser-Beam Launcher',
    shortName: 'Laser-Beam',
    ispSeconds: 1450,
    exhaustVelKmS: 1450 * G0_KMS, // 14.22 km/s (external ground power, light reaction mass)
    deltaVReductionFactor: 1.0,
    structuralFraction: 0.08,
    maxAchievableMassRatio: 140,
    accentColor: 0x36f59e,
    accentHex: '#36f59e',
    spriteKey: 'rocket_laser',
  },
  tether: {
    id: 'tether',
    name: 'Orbital Tether / Skyhook',
    shortName: 'Orbital Tether',
    ispSeconds: 360,
    exhaustVelKmS: 360 * G0_KMS, // Uses chemical booster, but skyhook cuts delta-v by 48%!
    deltaVReductionFactor: 0.52,
    structuralFraction: 0.10,
    maxAchievableMassRatio: 500,
    accentColor: 0xc084fc,
    accentHex: '#c084fc',
    spriteKey: 'rocket_tether',
  },
};

/**
 * Multi-stage Tsiolkovsky Rocket Equation solver with realistic structural tank mass.
 * Demonstrates why doubling orbital velocity causes an EXPONENTIAL mass explosion!
 */
export function computeLaunchPhysics(
  planet: PlanetParams,
  propId: PropulsionId,
): LaunchCalculation {
  const spec = PROPULSION_SPECS[propId];
  const m = Math.max(0.5, Math.min(15, planet.massEarths));
  const r = Math.max(0.8, Math.min(3.0, planet.radiusEarths));

  const surfaceGravityG = m / (r * r);
  const potentialFactor = Math.sqrt(m / r);
  const orbitalVelocityKmS = EARTH_ORB_VEL_KMS * potentialFactor;
  const escapeVelocityKmS = EARTH_ESC_VEL_KMS * potentialFactor;

  // Atmospheric drag + gravity losses scale sharply with surface gravity & thicker Super-Earth air
  const dragGravityLossKmS = 1.55 * (0.42 + 0.58 * surfaceGravityG);
  const requiredDeltaVKmS = orbitalVelocityKmS + dragGravityLossKmS;
  const effectiveDeltaVKmS = requiredDeltaVKmS * spec.deltaVReductionFactor;

  const ve = spec.exhaustVelKmS;
  const idealMassRatio = Math.exp(effectiveDeltaVKmS / ve);

  // Choose optimal stage count (2 to 5 stages depending on delta-v / ve)
  const ratioUnits = effectiveDeltaVKmS / ve;
  const stagesNeeded = Math.max(2, Math.min(5, Math.ceil(ratioUnits * 0.85)));
  const dvPerStage = effectiveDeltaVKmS / stagesNeeded;

  // Higher surface gravity also demands heavier reinforced airframes & landing legs
  const eps = Math.min(0.18, spec.structuralFraction + Math.max(0, surfaceGravityG - 1) * 0.014);
  const expNeg = Math.exp(-dvPerStage / ve);

  let stageRatio: number;
  if (expNeg <= eps + 0.025) {
    // Structural wall hit: each stage barely carries its own tanks!
    stageRatio = 16;
  } else {
    stageRatio = (1 - eps) / (expNeg - eps);
  }

  let realisticMassRatio = Math.pow(stageRatio, stagesNeeded);
  // Clamp display ceiling for numerical sanity while still feeling astronomical
  realisticMassRatio = Math.min(realisticMassRatio, 9_999_999);

  const totalLiftoffTons = (PAYLOAD_KG * realisticMassRatio) / 1000;
  const canReachOrbit = realisticMassRatio <= spec.maxAchievableMassRatio;

  // Margin ratio (>1 means comfortably reaches orbit, <1 means falls short)
  const logActual = Math.log10(Math.max(1.1, realisticMassRatio));
  const logMax = Math.log10(spec.maxAchievableMassRatio);
  const marginRatio = Math.max(0.28, Math.min(1.35, logMax / Math.max(0.1, logActual)));

  // Logarithmic visual gauge fill (maps 3x .. 80,000x onto 8% .. 100%)
  const fuelGaugePercent = Math.max(
    8,
    Math.min(100, ((Math.log10(Math.max(2, realisticMassRatio)) - 0.3) / 4.4) * 100),
  );

  let severity: 'ok' | 'warn' | 'danger' = 'ok';
  if (!canReachOrbit) {
    severity = 'danger';
  } else if (realisticMassRatio > spec.maxAchievableMassRatio * 0.35 || realisticMassRatio > 110) {
    severity = 'warn';
  }

  // Dramatic visual scale of rocket on launchpad (0.78 sleek -> 2.45 mountain-sized!)
  const rocketVisualScale = Math.max(
    0.78,
    Math.min(2.45, 0.72 + (fuelGaugePercent / 100) * 1.73),
  );

  // Kid-friendly real-world weight analogies for lifting a 100 kg (piano-sized) satellite
  let sizeAnalogyTitle: string;
  let sizeAnalogyText: string;
  if (!canReachOrbit) {
    sizeAnalogyTitle = 'MOUNTAIN-SIZED TRAP!';
    sizeAnalogyText = `${Math.round(totalLiftoffTons).toLocaleString()} tons — a literal mountain of fuel just to lift one tiny 100 kg satellite!`;
  } else if (totalLiftoffTons < 2.5) {
    sizeAnalogyTitle = 'SLEEK & LIGHTWEIGHT';
    sizeAnalogyText = `About ${totalLiftoffTons.toFixed(1)} tons — roughly the weight of an SUV for a 100 kg satellite!`;
  } else if (totalLiftoffTons < 25) {
    sizeAnalogyTitle = 'COMPACT LAUNCHER';
    sizeAnalogyText = `About ${Math.round(totalLiftoffTons)} tons — like 1 to 2 school buses of fuel. Easily doable!`;
  } else if (totalLiftoffTons < 180) {
    sizeAnalogyTitle = 'HEAVY ROCKET';
    sizeAnalogyText = `About ${Math.round(totalLiftoffTons)} tons — as heavy as a blue whale, right near the practical limit.`;
  } else {
    sizeAnalogyTitle = 'SKYSCRAPER-SIZED!';
    sizeAnalogyText = `${Math.round(totalLiftoffTons).toLocaleString()} tons — heavier than a cargo ship! Barely feasible.`;
  }

  return {
    surfaceGravityG,
    orbitalVelocityKmS,
    escapeVelocityKmS,
    dragGravityLossKmS,
    requiredDeltaVKmS,
    effectiveDeltaVKmS,
    idealMassRatio,
    realisticMassRatio,
    payloadKg: PAYLOAD_KG,
    totalLiftoffTons,
    stagesNeeded,
    canReachOrbit,
    marginRatio,
    fuelGaugePercent,
    severity,
    rocketVisualScale,
    sizeAnalogyTitle,
    sizeAnalogyText,
  };
}

export function formatMassRatio(ratio: number): string {
  if (ratio >= 1_000_000) return `${(ratio / 1_000_000).toFixed(1)}M×`;
  if (ratio >= 10_000) return `${Math.round(ratio).toLocaleString()}×`;
  if (ratio >= 100) return `${Math.round(ratio)}×`;
  return `${ratio.toFixed(1)}×`;
}
