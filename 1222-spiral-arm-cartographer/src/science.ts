import { GalaxyZone, SectorSample, StarSystem, StellarNursery, SupernovaRemnant } from './types';

export const MAX_GALAXY_KLY = 50;
export const GHZ_INNER_KLY = 20;
export const GHZ_OUTER_KLY = 34;
export const SOL_RADIUS_KLY = 26.0;

/**
 * Computes whether a polar coordinate lies close to one of the Milky Way's 4 major spiral arms.
 */
export function spiralArmStrength(radiusKly: number, angleRad: number): number {
  if (radiusKly < 7) return 0;
  const pitch = 2.65;
  const rLog = Math.log(Math.max(radiusKly, 4) / 7);
  let best = 0;
  for (let arm = 0; arm < 4; arm++) {
    const armAngle = rLog * pitch + (arm * Math.PI) / 2;
    let diff = Math.atan2(Math.sin(angleRad - armAngle), Math.cos(angleRad - armAngle));
    diff = Math.abs(diff);
    const strength = Math.exp(-(diff * diff) / 0.16);
    if (strength > best) best = strength;
  }
  return best;
}

/**
 * Base metallicity [Fe/H] in dex as a function of galactic radius (0..50 kly).
 * Solar metallicity = 0.00 dex at ~26 kly.
 * Core is metal-rich (+0.45 dex); outer rim is metal-poor (-0.65 dex).
 */
export function computeMetallicity(radiusKly: number, angleRad: number): number {
  const base = 0.46 - 0.0177 * radiusKly - 0.00008 * radiusKly * radiusKly;
  const armBoost = spiralArmStrength(radiusKly, angleRad) * 0.06;
  return Math.round((base + armBoost) * 100) / 100;
}

/**
 * Base supernova & cosmic radiation hazard index (0..100%) as a function of radius.
 * Crowded core (< 18 kly) experiences frequent sterilizing supernovae.
 */
export function computeRadiation(
  radiusKly: number,
  angleRad: number,
  remnants: SupernovaRemnant[] = []
): { radiationPct: number; nearSupernova: boolean } {
  // Steep exponential drop from the dense inner galaxy
  let rad = 96 * Math.exp(-Math.pow(radiusKly / 17.2, 1.55)) + 5;

  const px = Math.cos(angleRad) * radiusKly;
  const py = Math.sin(angleRad) * radiusKly;
  let nearSupernova = false;

  for (const sn of remnants) {
    const sx = Math.cos(sn.angleRad) * sn.radiusKly;
    const sy = Math.sin(sn.angleRad) * sn.radiusKly;
    const dist = Math.hypot(px - sx, py - sy);
    if (dist < sn.hazardRadiusKly) {
      const spike = (1 - dist / sn.hazardRadiusKly) * 44;
      rad += spike;
      if (spike > 14) nearSupernova = true;
    }
  }

  return {
    radiationPct: Math.min(99, Math.max(4, Math.round(rad))),
    nearSupernova,
  };
}

/**
 * Classifies a galactic sector into Core Sterilized, Habitable Mid-Disk, or Metal-Poor Rim.
 */
export function classifyZone(metallicityDex: number, radiationPct: number): GalaxyZone {
  if (radiationPct > 42) {
    return 'core_sterilized';
  }
  if (metallicityDex < -0.22) {
    return 'rim_metal_poor';
  }
  return 'habitable';
}

export function sampleSector(
  radiusKly: number,
  angleRad: number,
  remnants: SupernovaRemnant[] = []
): SectorSample {
  const clampedR = Math.min(MAX_GALAXY_KLY, Math.max(0.5, radiusKly));
  const metallicityDex = computeMetallicity(clampedR, angleRad);
  const { radiationPct, nearSupernova } = computeRadiation(clampedR, angleRad, remnants);
  const zone = classifyZone(metallicityDex, radiationPct);
  const inSpiralArm = spiralArmStrength(clampedR, angleRad) > 0.45;

  return {
    radiusKly: Math.round(clampedR * 10) / 10,
    angleRad,
    metallicityDex,
    radiationPct,
    zone,
    inSpiralArm,
    nearSupernova,
  };
}

/**
 * Deterministic seeded PRNG so the Milky Way star catalog is consistent and balanced.
 */
function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const STAR_PREFIXES = [
  'Aurelia', 'Kepler', 'Cygnus', 'Lyra', 'Vela', 'Carina', 'Orionis', 'Perseus',
  'Scutum', 'Norma', 'Sagitta', 'Aquila', 'Serpens', 'Cassiope', 'Cetus', 'Eridani',
  'Draconis', 'Pegasus', 'Tauri', 'Auriga', 'Monoceros', 'Puppis', 'Crucis', 'Centauri',
];

const STAR_SUFFIXES = ['Prime', 'IV', 'b', 'c', 'Major', 'Minor', 'Refuge', 'Haven', 'Reach', 'Drift'];

export function generateGalaxyCatalog(): {
  systems: StarSystem[];
  remnants: SupernovaRemnant[];
  nurseries: StellarNursery[];
} {
  const rng = createRng(12222026);

  // 1. Supernova Remnants (mostly inner disk + 1 edge threat near inner GHZ)
  const remnants: SupernovaRemnant[] = [
    { id: 'sn-1', name: 'Sagittarius Blast', radiusKly: 9.5, angleRad: 0.7, hazardRadiusKly: 6.2 },
    { id: 'sn-2', name: 'Norma Shockwave', radiusKly: 13.8, angleRad: 2.55, hazardRadiusKly: 6.0 },
    { id: 'sn-3', name: 'Scutum Remnant', radiusKly: 15.2, angleRad: -1.35, hazardRadiusKly: 5.8 },
    { id: 'sn-4', name: 'Centaurus Flare', radiusKly: 11.4, angleRad: -2.6, hazardRadiusKly: 6.0 },
  ];

  // 2. Stellar Nurseries nestled along spiral arms
  const nurseries: StellarNursery[] = [
    { id: 'nur-1', name: 'Orion-Spur Cradle', radiusKly: 25.5, angleRad: -0.75, scanned: false, starCount: 420 },
    { id: 'nur-2', name: 'Carina Starforge', radiusKly: 23.0, angleRad: 1.85, scanned: false, starCount: 680 },
    { id: 'nur-3', name: 'Perseus Cloud', radiusKly: 31.8, angleRad: 3.1, scanned: false, starCount: 310 },
    { id: 'nur-4', name: 'Cygnus Nursery', radiusKly: 29.0, angleRad: -2.25, scanned: false, starCount: 540 },
    { id: 'nur-5', name: 'Outer Arm Bloom', radiusKly: 37.5, angleRad: 0.45, scanned: false, starCount: 190 },
  ];

  const systems: StarSystem[] = [];

  // Special real-world star system: Sol (Our Sun!) at 26.0 kly
  const solAngle = 0.42;
  const solSample = sampleSector(SOL_RADIUS_KLY, solAngle, remnants);
  systems.push({
    id: 'sys-sol',
    name: 'Sol (Our Sun & Earth)',
    radiusKly: SOL_RADIUS_KLY,
    angleRad: solAngle,
    metallicityDex: 0.0,
    radiationPct: solSample.radiationPct,
    zone: 'habitable',
    charted: false,
    isSol: true,
    planetCount: 8,
  });

  // Generate 14 Habitable Mid-Disk systems spread cleanly around the emerald ring
  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * Math.PI * 2 + (rng() - 0.5) * 0.28;
    // Keep clear of Sol
    if (Math.abs(Math.atan2(Math.sin(angle - solAngle), Math.cos(angle - solAngle))) < 0.25) {
      continue;
    }
    const radius = 21.5 + rng() * 11.2;
    const sample = sampleSector(radius, angle, remnants);
    if (sample.zone !== 'habitable') continue;

    systems.push({
      id: `sys-hab-${i}`,
      name: `${STAR_PREFIXES[i % STAR_PREFIXES.length]} ${STAR_SUFFIXES[i % STAR_SUFFIXES.length]}`,
      radiusKly: sample.radiusKly,
      angleRad: angle,
      metallicityDex: sample.metallicityDex,
      radiationPct: sample.radiationPct,
      zone: 'habitable',
      charted: false,
      planetCount: 3 + Math.floor(rng() * 5),
    });
  }

  // Generate 7 Core Sterilized systems (inner disk)
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2 + rng() * 0.35;
    const radius = 5.5 + rng() * 10.5;
    const sample = sampleSector(radius, angle, remnants);
    systems.push({
      id: `sys-core-${i}`,
      name: `Core-${i + 1} ${STAR_PREFIXES[(i + 10) % STAR_PREFIXES.length]}`,
      radiusKly: sample.radiusKly,
      angleRad: angle,
      metallicityDex: sample.metallicityDex,
      radiationPct: sample.radiationPct,
      zone: 'core_sterilized',
      charted: false,
      planetCount: 1 + Math.floor(rng() * 3),
    });
  }

  // Generate 7 Metal-Poor Rim systems (outer disk)
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2 + rng() * 0.35;
    const radius = 37.5 + rng() * 9.5;
    const sample = sampleSector(radius, angle, remnants);
    systems.push({
      id: `sys-rim-${i}`,
      name: `Rim-${i + 1} ${STAR_PREFIXES[(i + 16) % STAR_PREFIXES.length]}`,
      radiusKly: sample.radiusKly,
      angleRad: angle,
      metallicityDex: sample.metallicityDex,
      radiationPct: sample.radiationPct,
      zone: 'rim_metal_poor',
      charted: false,
      planetCount: Math.floor(rng() * 2),
    });
  }

  return { systems, remnants, nurseries };
}
