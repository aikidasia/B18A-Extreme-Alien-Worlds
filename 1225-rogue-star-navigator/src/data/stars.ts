import type { RogueStarConfig } from '../types';

/**
 * Spatial & Temporal Constants:
 * - 1 world unit = 2,500 AU (so 10,000 AU = 4 units, 100,000 AU = 40 units)
 * - 1 km/s = 0.210945 AU/year = 210,945 AU/Myr = 84.378 world units / Myr
 *   (To keep trajectories visually readable across +/- 5 Myr without flying 400 units away
 *    in 1 Myr, we apply a smooth visual velocity scaling factor for 3D tracks while displaying
 *    exact astronomical distances in AU!)
 */
export const AU_PER_WORLD_UNIT = 2500;
export const INNER_OORT_AU = 20000;
export const OUTER_OORT_AU = 100000;
export const MIN_EPOCH_MYR = -5.0;
export const MAX_EPOCH_MYR = 5.0;

/**
 * Helper to normalize a 3D vector at module load time.
 */
function norm(x: number, y: number, z: number) {
  const len = Math.hypot(x, y, z) || 1;
  return { x: x / len, y: y / len, z: z / len };
}

/**
 * Make velocityDir strictly perpendicular to perihelionDir so the minimum
 * distance occurs cleanly at `closestEpochMyr`.
 */
function makePerp(
  p: { x: number; y: number; z: number },
  rawV: { x: number; y: number; z: number }
) {
  const dot = p.x * rawV.x + p.y * rawV.y + p.z * rawV.z;
  return norm(rawV.x - dot * p.x, rawV.y - dot * p.y, rawV.z - dot * p.z);
}

function buildStar(
  cfg: Omit<RogueStarConfig, 'perihelionDir' | 'velocityDir'> & {
    pDir: [number, number, number];
    vDir: [number, number, number];
  }
): RogueStarConfig {
  const perihelionDir = norm(cfg.pDir[0], cfg.pDir[1], cfg.pDir[2]);
  const velocityDir = makePerp(perihelionDir, norm(cfg.vDir[0], cfg.vDir[1], cfg.vDir[2]));
  const { pDir: _p, vDir: _v, ...rest } = cfg;
  return { ...rest, perihelionDir, velocityDir };
}

export const ROGUE_STARS: RogueStarConfig[] = [
  buildStar({
    id: 'scholz',
    name: "Scholz's Star",
    catalogId: 'WISE 0720-0846',
    spectralType: 'Red + Brown Dwarf Binary (M9 + T5)',
    colorHex: '#ff4d5a',
    secondaryColorHex: '#c85a32',
    isBinary: true,
    closestEpochMyr: -0.07, // 70,000 years ago
    closestDistanceAU: 52000,
    speedKmS: 82.4,
    massSolar: 0.15,
    pDir: [0.82, 0.28, 0.50],
    vDir: [-0.45, 0.35, 0.82],
    visualRadius: 1.05,
    perturbationStrength: 0.62,
    tagline: '70,000 years ago — Binary star grazed our Outer Oort Cloud!',
    description:
      "A tiny dim red dwarf paired with a brown dwarf orbited right through the outer Oort Cloud when early humans were alive on Earth. Because it is so faint, early humans couldn't see it without flares!",
    conceptId: 'scholz_star',
  }),
  buildStar({
    id: 'gliese710',
    name: 'Gliese 710',
    catalogId: 'HIP 89825',
    spectralType: 'Orange Dwarf (K7 V)',
    colorHex: '#ff9a3c',
    closestEpochMyr: 1.29, // 1.29 million years in the future
    closestDistanceAU: 10600,
    speedKmS: 14.5,
    massSolar: 0.60,
    pDir: [-0.72, 0.42, -0.55],
    vDir: [0.65, 0.22, -0.72],
    visualRadius: 1.35,
    perturbationStrength: 1.0,
    tagline: '+1.29 Myr — Deep plunge just ~10,600 AU from our Sun!',
    description:
      'According to ESA Gaia spacecraft measurements, orange dwarf Gliese 710 will slice straight through the Inner Oort Cloud in 1.29 million years — shining as bright as Mars in our night sky and stirring up a major comet shower.',
    conceptId: 'gliese_710',
  }),
  buildStar({
    id: 'wd0810',
    name: 'WD 0810-353',
    catalogId: 'Gaia DR3 5544743925212648320',
    spectralType: 'Hyper-Velocity White Dwarf',
    colorHex: '#7be3ff',
    closestEpochMyr: 0.029, // 29,000 years in the future
    closestDistanceAU: 75000,
    speedKmS: 370.0,
    massSolar: 0.63,
    pDir: [-0.35, -0.62, 0.70],
    vDir: [0.85, -0.25, 0.46],
    visualRadius: 0.92,
    perturbationStrength: 0.45,
    tagline: '+29,000 years — Zipping white dwarf grazing the outer cloud.',
    description:
      'A dense, super-hot leftover stellar core racing through our galactic neighborhood. Its high speed limits how long its gravity tugs on Oort Cloud comets.',
    conceptId: 'proper_motion',
  }),
  buildStar({
    id: 'gliese208',
    name: 'Gliese 208',
    catalogId: 'HIP 26335',
    spectralType: 'Orange-Red Dwarf (K7 V)',
    colorHex: '#ff7847',
    closestEpochMyr: -0.50, // 500,000 years ago
    closestDistanceAU: 38000,
    speedKmS: 22.1,
    massSolar: 0.47,
    pDir: [0.25, -0.78, -0.57],
    vDir: [0.88, 0.35, -0.31],
    visualRadius: 1.08,
    perturbationStrength: 0.70,
    tagline: '-500,000 years — Mid-range pass through the Oort shell.',
    description:
      'Half a million years ago, this orange-red dwarf drifted within 38,000 AU of the Sun, gently nudging outer icy bodies onto new orbits.',
  }),
  buildStar({
    id: 'hip63721',
    name: 'HIP 63721',
    catalogId: 'Gaia DR3 3934469348',
    spectralType: 'Yellow-White Star (F5 V)',
    colorHex: '#ffe885',
    closestEpochMyr: -1.35,
    closestDistanceAU: 61000,
    speedKmS: 28.6,
    massSolar: 1.25,
    pDir: [-0.88, -0.22, 0.42],
    vDir: [0.28, 0.82, 0.50],
    visualRadius: 1.22,
    perturbationStrength: 0.68,
    tagline: '-1.35 Myr — Brighter F-type star heavier than our Sun.',
    description:
      'Even at 61,000 AU, a star more massive than our Sun creates a noticeable gravitational wake across the outer Oort Cloud.',
  }),
  buildStar({
    id: 'hd7977',
    name: 'HD 7977',
    catalogId: 'HIP 6379',
    spectralType: 'Sun-Like Yellow Star (G3 V)',
    colorHex: '#ffd166',
    closestEpochMyr: -2.47,
    closestDistanceAU: 13200,
    speedKmS: 26.8,
    massSolar: 1.07,
    pDir: [0.55, 0.72, -0.42],
    vDir: [-0.74, 0.62, 0.25],
    visualRadius: 1.28,
    perturbationStrength: 0.92,
    tagline: '-2.47 Myr — Ancient close flyby by a Sun-like twin!',
    description:
      'About 2.47 million years ago, this Sun-sized star plunged deep into the Inner Oort Cloud — likely triggering one of the largest ancient comet showers in recent geological history.',
    conceptId: 'gravitational_perturbation',
  }),
  buildStar({
    id: 'hd102928',
    name: 'HD 102928',
    catalogId: 'HIP 57791',
    spectralType: 'Orange Giant (K0 III)',
    colorHex: '#ffad5c',
    closestEpochMyr: 3.94,
    closestDistanceAU: 47000,
    speedKmS: 19.4,
    massSolar: 1.85,
    pDir: [0.42, -0.36, 0.83],
    vDir: [-0.86, 0.14, 0.49],
    visualRadius: 1.48,
    perturbationStrength: 0.84,
    tagline: '+3.94 Myr — Heavy orange giant sweeping through the future.',
    description:
      'Nearly twice as massive as the Sun and moving slowly, HD 102928 will linger near the Oort Cloud long enough to stir distant icy comets.',
  }),
  buildStar({
    id: 'algol',
    name: 'Algol Triple',
    catalogId: 'Beta Persei',
    spectralType: 'Blue-White Triple System (B8 V)',
    colorHex: '#6eb5ff',
    closestEpochMyr: -4.30,
    closestDistanceAU: 92000,
    speedKmS: 24.0,
    massSolar: 5.8,
    pDir: [-0.48, 0.66, 0.58],
    vDir: [0.76, 0.62, -0.18],
    visualRadius: 1.62,
    perturbationStrength: 0.88,
    tagline: '-4.30 Myr — Heavyweight triple star with massive gravity!',
    description:
      'Although Algol stayed near the outer edge of the Oort Cloud, its combined mass of nearly 6 Suns created a huge gravitational tidal ripple.',
  }),
];

/**
 * Computes a star's 3D world position at a given epoch (Myr).
 * Uses exact closest-approach geometry at `closestEpochMyr`, and a readable
 * kinematic travel rate so stars sweep gracefully across the 3D observatory volume.
 */
export function computeStarWorldPosition(
  star: RogueStarConfig,
  epochMyr: number
): { x: number; y: number; z: number; distanceAU: number } {
  const dtMyr = epochMyr - star.closestEpochMyr;
  const rMinWorld = star.closestDistanceAU / AU_PER_WORLD_UNIT;
  // Visual speed in world units per Myr (clamped gently so hyper-velocity stars remain visible on screen)
  const effectiveSpeedWorldPerMyr = Math.min(48, Math.max(14, star.speedKmS * 0.55));
  const alongWorld = dtMyr * effectiveSpeedWorldPerMyr;

  const x = star.perihelionDir.x * rMinWorld + star.velocityDir.x * alongWorld;
  const y = star.perihelionDir.y * rMinWorld + star.velocityDir.y * alongWorld;
  const z = star.perihelionDir.z * rMinWorld + star.velocityDir.z * alongWorld;

  // Real physical distance in AU using actual km/s (1 km/s = 210,945 AU/Myr)
  const realAlongAU = dtMyr * star.speedKmS * 210945;
  const distanceAU = Math.hypot(star.closestDistanceAU, realAlongAU);

  return { x, y, z, distanceAU };
}

export function formatEpoch(epochMyr: number): string {
  const abs = Math.abs(epochMyr);
  if (abs < 0.0005) return 'PRESENT DAY (0 yr)';
  const sign = epochMyr > 0 ? '+' : '-';
  if (abs < 0.1) {
    const yrs = Math.round(abs * 1_000_000);
    return `${sign}${yrs.toLocaleString()} yr`;
  }
  return `${sign}${abs.toFixed(2)} Myr`;
}

export function formatAU(au: number): string {
  if (au >= 1_000_000) {
    return `${(au / 1_000_000).toFixed(2)}M AU`;
  }
  if (au >= 10_000) {
    return `${Math.round(au).toLocaleString()} AU`;
  }
  return `${Math.round(au).toLocaleString()} AU`;
}
