import type {
  ArchitectureMetrics,
  PlanetData,
  StarSystemData,
} from '../types';

export const MERCURY_ORBIT_AU = 0.387;
export const EARTH_ORBIT_AU = 1.0;
export const JUPITER_ORBIT_AU = 5.204;

const KNOWN_RESONANCES: Array<{ ratio: number; label: string }> = [
  { ratio: 4 / 3, label: '4:3' },
  { ratio: 3 / 2, label: '3:2' },
  { ratio: 5 / 3, label: '5:3' },
  { ratio: 2 / 1, label: '2:1' },
  { ratio: 5 / 2, label: '5:2' },
  { ratio: 3 / 1, label: '3:1' },
];

export function detectResonance(periodRatio: number): string | null {
  for (const r of KNOWN_RESONANCES) {
    if (Math.abs(periodRatio - r.ratio) / r.ratio < 0.045) {
      return r.label;
    }
  }
  return null;
}

export function computeMetrics(
  planets: Array<Pick<PlanetData, 'distanceAU' | 'massEarth' | 'radiusEarth' | 'periodDays'>>
): ArchitectureMetrics {
  const sorted = [...planets].sort((a, b) => a.distanceAU - b.distanceAU);
  const insideMercuryCount = sorted.filter((p) => p.distanceAU <= MERCURY_ORBIT_AU + 0.005).length;
  const hasOuterGiant = sorted.some((p) => p.massEarth >= 45 && p.distanceAU >= 0.45);

  if (sorted.length < 2) {
    return {
      massUniformity: sorted.length === 1 ? 100 : 0,
      spacingRegularity: 0,
      hasOuterGiant,
      peasInAPodScore: 0,
      insideMercuryCount,
      resonances: [],
    };
  }

  // Mass uniformity based on dispersion of log10(mass) — classic Weiss et al. "peas in a pod" metric
  const logMasses = sorted.map((p) => Math.log10(Math.max(0.05, p.massEarth)));
  const meanLogM = logMasses.reduce((a, b) => a + b, 0) / logMasses.length;
  const stdLogM = Math.sqrt(
    logMasses.reduce((acc, v) => acc + (v - meanLogM) ** 2, 0) / logMasses.length
  );
  // stdLogM ~ 0.1 -> ~95%, stdLogM ~ 1.3 (Solar System) -> ~18%
  const massUniformity = Math.round(Math.max(8, Math.min(99, 100 - stdLogM * 64)));

  // Spacing regularity based on consistency of adjacent period/distance ratios
  const logGaps: number[] = [];
  const resonances: string[] = [];
  for (let i = 0; i < sorted.length - 1; i++) {
    const a1 = sorted[i].distanceAU;
    const a2 = sorted[i + 1].distanceAU;
    logGaps.push(Math.log(Math.max(1.05, a2 / Math.max(0.005, a1))));

    const p1 = sorted[i].periodDays || Math.pow(a1, 1.5) * 365.25;
    const p2 = sorted[i + 1].periodDays || Math.pow(a2, 1.5) * 365.25;
    const res = detectResonance(p2 / Math.max(0.1, p1));
    if (res && !resonances.includes(res)) {
      resonances.push(res);
    }
  }

  let spacingRegularity = 82;
  if (logGaps.length >= 2) {
    const meanGap = logGaps.reduce((a, b) => a + b, 0) / logGaps.length;
    const stdGap = Math.sqrt(
      logGaps.reduce((acc, v) => acc + (v - meanGap) ** 2, 0) / logGaps.length
    );
    const cv = stdGap / Math.max(0.1, meanGap);
    spacingRegularity = Math.round(Math.max(20, Math.min(98, 100 - cv * 85)));
  } else if (logGaps.length === 1) {
    spacingRegularity = 78;
  }

  const compactnessBonus = (insideMercuryCount / sorted.length) * 18;
  const giantPenalty = hasOuterGiant ? -18 : 8;
  const peasInAPodScore = Math.round(
    Math.max(
      5,
      Math.min(
        99,
        massUniformity * 0.48 + spacingRegularity * 0.42 + compactnessBonus + giantPenalty
      )
    )
  );

  return {
    massUniformity,
    spacingRegularity,
    hasOuterGiant,
    peasInAPodScore,
    insideMercuryCount,
    resonances,
  };
}

function makeSystem(
  base: Omit<StarSystemData, 'metrics'>
): StarSystemData {
  return {
    ...base,
    metrics: computeMetrics(base.planets),
  };
}

export const PRACTICE_SYSTEM: StarSystemData = makeSystem({
  id: 'nova-4',
  name: 'Nova-4 (Practice)',
  starType: 'K3V Training Star',
  starColor: '#ffb366',
  starMassSolar: 0.78,
  distanceLightYears: 42,
  archetype: 'peas-in-a-pod',
  archetypeLabel: 'Training Pod',
  tagline: 'A slow, clear practice system to learn orbital blueprints.',
  summary:
    'Four nearly identical Super-Earths orbit neatly inside Mercury\'s orbit. Watch how evenly spaced they are!',
  diskMassNote: 'Moderate early disk with no outer gas giant to scatter the inner worlds.',
  isPractice: true,
  planets: [
    { id: 'n4b', name: 'Nova-4 b', distanceAU: 0.06, massEarth: 2.8, radiusEarth: 1.45, periodDays: 6.1, type: 'super-earth', phase: 0.4, fact: 'A warm rocky Super-Earth—almost 3× Earth\'s mass.' },
    { id: 'n4c', name: 'Nova-4 c', distanceAU: 0.11, massEarth: 3.1, radiusEarth: 1.52, periodDays: 15.2, type: 'super-earth', phase: 2.1, fact: 'Nearly identical in size to its inner neighbor!' },
    { id: 'n4d', name: 'Nova-4 d', distanceAU: 0.19, massEarth: 3.4, radiusEarth: 1.58, periodDays: 34.4, type: 'super-earth', phase: 4.0, fact: 'Spaced in a smooth geometric pattern.' },
    { id: 'n4e', name: 'Nova-4 e', distanceAU: 0.33, massEarth: 3.2, radiusEarth: 1.54, periodDays: 78.6, type: 'super-earth', phase: 5.5, fact: 'Still closer to its star than Mercury is to our Sun!' },
  ],
});

export const REAL_SYSTEMS: StarSystemData[] = [
  makeSystem({
    id: 'solar-system',
    name: 'Solar System',
    starType: 'G2V Yellow Dwarf',
    starColor: '#ffd978',
    starMassSolar: 1.0,
    distanceLightYears: 0,
    archetype: 'wide-giant-shielded',
    archetypeLabel: 'Wide Giant-Shielded',
    tagline: 'Our home! Small rocky inner worlds shielded by huge outer gas giants.',
    summary:
      'Unlike most known star systems, nothing orbits inside Mercury\'s track (0.39 AU). Jupiter\'s massive gravity acted like a cosmic dam, starving the inner system of extra rock and keeping Earth small and stable.',
    diskMassNote: 'Rich outer disk formed Jupiter early, blocking pebbles from flooding inward.',
    conceptTrigger: 'outer_giant_shield',
    isSolarReference: true,
    planets: [
      { id: 'sol-me', name: 'Mercury', distanceAU: 0.387, massEarth: 0.055, radiusEarth: 0.38, periodDays: 88, type: 'rocky', phase: 0.3, fact: 'Our innermost planet—sets the 0.39 AU benchmark line!' },
      { id: 'sol-ve', name: 'Venus', distanceAU: 0.723, massEarth: 0.815, radiusEarth: 0.95, periodDays: 225, type: 'rocky', phase: 1.8, fact: 'Earth\'s twin in size, wrapped in thick clouds.' },
      { id: 'sol-ea', name: 'Earth', distanceAU: 1.0, massEarth: 1.0, radiusEarth: 1.0, periodDays: 365.25, type: 'rocky', phase: 3.1, fact: '1.0 AU from the Sun—our home world!' },
      { id: 'sol-ma', name: 'Mars', distanceAU: 1.524, massEarth: 0.107, radiusEarth: 0.53, periodDays: 687, type: 'rocky', phase: 4.7, fact: 'A small, dusty red world just beyond Earth.' },
      { id: 'sol-ju', name: 'Jupiter', distanceAU: 5.204, massEarth: 317.8, radiusEarth: 11.2, periodDays: 4333, type: 'gas-giant', phase: 0.9, fact: '318× Earth\'s mass! Its gravity shaped the entire Solar System.' },
      { id: 'sol-sa', name: 'Saturn', distanceAU: 9.58, massEarth: 95.2, radiusEarth: 9.45, periodDays: 10759, type: 'gas-giant', phase: 2.5, fact: 'Ringed gas giant that helped keep Jupiter from migrating inward.' },
      { id: 'sol-ur', name: 'Uranus', distanceAU: 19.2, massEarth: 14.5, radiusEarth: 4.0, periodDays: 30687, type: 'ice-giant', phase: 4.2, fact: 'Tilted ice giant in the chilly outer reaches.' },
      { id: 'sol-ne', name: 'Neptune', distanceAU: 30.05, massEarth: 17.1, radiusEarth: 3.88, periodDays: 60190, type: 'ice-giant', phase: 5.7, fact: '30× farther from the Sun than Earth!' },
    ],
  }),

  makeSystem({
    id: 'trappist-1',
    name: 'TRAPPIST-1',
    starType: 'M8V Ultra-Cool Dwarf',
    starColor: '#ff6b57',
    starMassSolar: 0.09,
    distanceLightYears: 40.7,
    archetype: 'peas-in-a-pod',
    archetypeLabel: 'Compact Peas-in-a-Pod',
    tagline: '7 Earth-sized worlds packed tighter than Jupiter\'s moons!',
    summary:
      'All seven rocky planets fit way inside Mercury\'s orbit! They are locked in a musical orbital resonance chain, like synchronized clock gears around a tiny red star.',
    diskMassNote: 'Compact, low-mass disk around an ultra-cool dwarf star—no gas giants formed.',
    conceptTrigger: 'peas_in_a_pod',
    planets: [
      { id: 't1b', name: 'TRAPPIST-1 b', distanceAU: 0.0115, massEarth: 1.37, radiusEarth: 1.12, periodDays: 1.51, type: 'rocky', phase: 0.2, fact: 'Completes a full year in just 36 hours!' },
      { id: 't1c', name: 'TRAPPIST-1 c', distanceAU: 0.0158, massEarth: 1.31, radiusEarth: 1.10, periodDays: 2.42, type: 'rocky', phase: 1.4, fact: 'Almost identical in size to planet b.' },
      { id: 't1d', name: 'TRAPPIST-1 d', distanceAU: 0.0223, massEarth: 0.39, radiusEarth: 0.79, periodDays: 4.05, type: 'rocky', phase: 2.6, fact: 'On the warm inner edge of the habitable zone.' },
      { id: 't1e', name: 'TRAPPIST-1 e', distanceAU: 0.0293, massEarth: 0.69, radiusEarth: 0.92, periodDays: 6.10, type: 'rocky', phase: 3.8, fact: 'A prime candidate for liquid surface water!' },
      { id: 't1f', name: 'TRAPPIST-1 f', distanceAU: 0.0385, massEarth: 1.04, radiusEarth: 1.04, periodDays: 9.21, type: 'rocky', phase: 4.9, fact: 'In a 3:2 resonance rhythm with planet e.' },
      { id: 't1g', name: 'TRAPPIST-1 g', distanceAU: 0.0468, massEarth: 1.32, radiusEarth: 1.13, periodDays: 12.35, type: 'rocky', phase: 0.9, fact: 'Largest of the seven sister worlds.' },
      { id: 't1h', name: 'TRAPPIST-1 h', distanceAU: 0.0619, massEarth: 0.33, radiusEarth: 0.76, periodDays: 18.77, type: 'rocky', phase: 5.5, fact: 'Still 6× closer to its star than Mercury is to our Sun!' },
    ],
  }),

  makeSystem({
    id: 'kepler-11',
    name: 'Kepler-11',
    starType: 'G6V Sun-Like Star',
    starColor: '#ffe18c',
    starMassSolar: 0.96,
    distanceLightYears: 2150,
    archetype: 'peas-in-a-pod',
    archetypeLabel: 'Compact Peas-in-a-Pod',
    tagline: '6 puffy Super-Earths crammed around a Sun-like star!',
    summary:
      'Kepler-11 proved that even Sun-like stars can pack five planets inside Mercury\'s orbit! Without an outer Jupiter blocking material, pebbles drifted inward to build a tight row of Super-Earths.',
    diskMassNote: 'Steady inward pebble drift with no outer giant dam.',
    conceptTrigger: 'super_earth',
    planets: [
      { id: 'k11b', name: 'Kepler-11 b', distanceAU: 0.091, massEarth: 1.9, radiusEarth: 1.80, periodDays: 10.3, type: 'super-earth', phase: 0.5, fact: 'A puffy low-density Super-Earth.' },
      { id: 'k11c', name: 'Kepler-11 c', distanceAU: 0.107, massEarth: 2.9, radiusEarth: 2.87, periodDays: 13.0, type: 'sub-neptune', phase: 2.0, fact: 'Orbits astonishingly close to planet b!' },
      { id: 'k11d', name: 'Kepler-11 d', distanceAU: 0.155, massEarth: 7.3, radiusEarth: 3.12, periodDays: 22.7, type: 'sub-neptune', phase: 3.6, fact: 'Wrapped in a thick hydrogen-helium envelope.' },
      { id: 'k11e', name: 'Kepler-11 e', distanceAU: 0.195, massEarth: 8.0, radiusEarth: 4.19, periodDays: 32.0, type: 'sub-neptune', phase: 5.1, fact: 'Lower density than water!' },
      { id: 'k11f', name: 'Kepler-11 f', distanceAU: 0.250, massEarth: 2.0, radiusEarth: 2.49, periodDays: 46.7, type: 'sub-neptune', phase: 1.1, fact: 'Fifth planet still comfortably inside Mercury\'s orbit.' },
      { id: 'k11g', name: 'Kepler-11 g', distanceAU: 0.466, massEarth: 7.5, radiusEarth: 3.33, periodDays: 118.4, type: 'sub-neptune', phase: 4.2, fact: 'Just past Mercury\'s orbit distance.' },
    ],
  }),

  makeSystem({
    id: 'hd-110067',
    name: 'HD 110067',
    starType: 'K0V Orange Dwarf',
    starColor: '#ffc27a',
    starMassSolar: 0.80,
    distanceLightYears: 105,
    archetype: 'peas-in-a-pod',
    archetypeLabel: 'Pristine Resonant Pod',
    tagline: '6 nearly identical Sub-Neptunes in a flawless mathematical rhythm!',
    summary:
      'Every single pair of planets in HD 110067 is locked in a 3:2 or 4:3 orbital resonance. Astronomers call it a "fossil" system because nothing—not even a rogue giant—has disturbed it in billions of years.',
    diskMassNote: 'Calm, undisturbed protoplanetary disk that gently parked planets in resonance.',
    conceptTrigger: 'orbital_resonance',
    planets: [
      { id: 'hd1b', name: 'HD 110067 b', distanceAU: 0.079, massEarth: 5.7, radiusEarth: 2.20, periodDays: 9.11, type: 'sub-neptune', phase: 0.1, fact: '3 orbits for every 2 orbits of planet c.' },
      { id: 'hd1c', name: 'HD 110067 c', distanceAU: 0.104, massEarth: 6.3, radiusEarth: 2.39, periodDays: 13.67, type: 'sub-neptune', phase: 1.2, fact: 'Locked in a 3:2 beat with both neighbors!' },
      { id: 'hd1d', name: 'HD 110067 d', distanceAU: 0.136, massEarth: 8.5, radiusEarth: 2.85, periodDays: 20.52, type: 'sub-neptune', phase: 2.4, fact: 'Slightly larger Sub-Neptune.' },
      { id: 'hd1e', name: 'HD 110067 e', distanceAU: 0.178, massEarth: 3.9, radiusEarth: 1.94, periodDays: 30.79, type: 'sub-neptune', phase: 3.5, fact: 'Continues the 3:2 resonance chain.' },
      { id: 'hd1f', name: 'HD 110067 f', distanceAU: 0.216, massEarth: 5.0, radiusEarth: 2.60, periodDays: 41.06, type: 'sub-neptune', phase: 4.7, fact: 'Switches smoothly to a 4:3 rhythm!' },
      { id: 'hd1g', name: 'HD 110067 g', distanceAU: 0.262, massEarth: 8.4, radiusEarth: 2.61, periodDays: 54.77, type: 'sub-neptune', phase: 5.8, fact: 'Completes the 6-planet cosmic symphony.' },
    ],
  }),

  makeSystem({
    id: 'toi-178',
    name: 'TOI-178',
    starType: 'K7V Orange Dwarf',
    starColor: '#ffa964',
    starMassSolar: 0.65,
    distanceLightYears: 205,
    archetype: 'peas-in-a-pod',
    archetypeLabel: 'Resonant Peas-in-a-Pod',
    tagline: 'A 2:4:6:9:12 orbital dance with surprising density swings!',
    summary:
      'Five outer planets of TOI-178 march in a strict resonance chain inside 0.13 AU. Even though their sizes and spacing look orderly, dense rocky worlds sit right next to fluffy gas-rich ones!',
    diskMassNote: 'Compact inner disk with rapid migration into resonant locks.',
    planets: [
      { id: 't178b', name: 'TOI-178 b', distanceAU: 0.026, massEarth: 1.5, radiusEarth: 1.15, periodDays: 1.91, type: 'rocky', phase: 0.6, fact: 'A scorching dense rocky world.' },
      { id: 't178c', name: 'TOI-178 c', distanceAU: 0.037, massEarth: 4.8, radiusEarth: 1.67, periodDays: 3.24, type: 'super-earth', phase: 1.9, fact: 'Begins the 5-planet resonance chain.' },
      { id: 't178d', name: 'TOI-178 d', distanceAU: 0.059, massEarth: 3.0, radiusEarth: 2.57, periodDays: 6.56, type: 'sub-neptune', phase: 3.2, fact: 'Very fluffy despite being near dense c!' },
      { id: 't178e', name: 'TOI-178 e', distanceAU: 0.078, massEarth: 3.9, radiusEarth: 2.21, periodDays: 9.96, type: 'sub-neptune', phase: 4.4, fact: '3:2 resonance with planet d.' },
      { id: 't178f', name: 'TOI-178 f', distanceAU: 0.104, massEarth: 7.7, radiusEarth: 2.29, periodDays: 15.23, type: 'super-earth', phase: 5.5, fact: 'Surprisingly dense rocky giant!' },
      { id: 't178g', name: 'TOI-178 g', distanceAU: 0.127, massEarth: 3.9, radiusEarth: 2.87, periodDays: 20.71, type: 'sub-neptune', phase: 0.3, fact: 'Puffy Sub-Neptune on the outer edge of the pod.' },
    ],
  }),

  makeSystem({
    id: 'kepler-90',
    name: 'Kepler-90',
    starType: 'G0V Yellow-White Star',
    starColor: '#fff0b3',
    starMassSolar: 1.2,
    distanceLightYears: 2840,
    archetype: 'hybrid-giant',
    archetypeLabel: 'Compact Hybrid (8 Worlds)',
    tagline: 'A mini Solar System with 8 planets crammed inside Earth\'s orbit!',
    summary:
      'Kepler-90 ties our Solar System for 8 planets—small rocky worlds inside and two gas giants outside—yet ALL EIGHT fit inside 1.01 AU! Its outer giants migrated much closer than Jupiter.',
    diskMassNote: 'High-mass disk built both inner Super-Earths and close-in Gas Giants.',
    conceptTrigger: 'disk_mass',
    planets: [
      { id: 'k90b', name: 'Kepler-90 b', distanceAU: 0.074, massEarth: 2.4, radiusEarth: 1.31, periodDays: 7.01, type: 'super-earth', phase: 0.2, fact: 'Hot rocky Super-Earth.' },
      { id: 'k90c', name: 'Kepler-90 c', distanceAU: 0.089, massEarth: 2.0, radiusEarth: 1.19, periodDays: 8.72, type: 'super-earth', phase: 1.5, fact: 'Tightly paired with planet b.' },
      { id: 'k90i', name: 'Kepler-90 i', distanceAU: 0.123, massEarth: 2.5, radiusEarth: 1.32, periodDays: 14.45, type: 'super-earth', phase: 2.7, fact: 'Discovered using machine learning!' },
      { id: 'k90d', name: 'Kepler-90 d', distanceAU: 0.320, massEarth: 8.8, radiusEarth: 2.88, periodDays: 59.74, type: 'sub-neptune', phase: 3.9, fact: 'Marks the shift to larger Sub-Neptunes.' },
      { id: 'k90e', name: 'Kepler-90 e', distanceAU: 0.420, massEarth: 7.5, radiusEarth: 2.66, periodDays: 91.94, type: 'sub-neptune', phase: 5.0, fact: 'Orbits right around Mercury\'s distance.' },
      { id: 'k90f', name: 'Kepler-90 f', distanceAU: 0.480, massEarth: 8.5, radiusEarth: 2.88, periodDays: 124.9, type: 'sub-neptune', phase: 0.9, fact: 'Third Sub-Neptune in the middle zone.' },
      { id: 'k90g', name: 'Kepler-90 g', distanceAU: 0.710, massEarth: 15.0, radiusEarth: 8.1, periodDays: 210.6, type: 'gas-giant', phase: 2.1, fact: 'Super-puffy gas giant near Venus\'s distance!' },
      { id: 'k90h', name: 'Kepler-90 h', distanceAU: 1.010, massEarth: 203.0, radiusEarth: 11.3, periodDays: 331.6, type: 'gas-giant', phase: 4.5, fact: 'A Jupiter-sized giant sitting right at Earth\'s 1 AU track!' },
    ],
  }),

  makeSystem({
    id: 'kepler-20',
    name: 'Kepler-20',
    starType: 'G8V Yellow Dwarf',
    starColor: '#ffd87a',
    starMassSolar: 0.91,
    distanceLightYears: 929,
    archetype: 'peas-in-a-pod',
    archetypeLabel: 'Alternating Compact',
    tagline: '6 worlds alternating small rocky planets and puffy Sub-Neptunes!',
    summary:
      'Every planet in Kepler-20 fits inside Mercury\'s orbit, but instead of small-inside/big-outside like our Solar System, it alternates rocky worlds and mini-Neptunes like beads on a bracelet.',
    diskMassNote: 'Compact inner disk with mixed core sizes and no outer giant.',
    planets: [
      { id: 'k20b', name: 'Kepler-20 b', distanceAU: 0.045, massEarth: 9.7, radiusEarth: 1.87, periodDays: 3.70, type: 'super-earth', phase: 0.4, fact: 'Heavy rocky Super-Earth close to its star.' },
      { id: 'k20e', name: 'Kepler-20 e', distanceAU: 0.063, massEarth: 0.65, radiusEarth: 0.87, periodDays: 6.10, type: 'rocky', phase: 1.8, fact: 'Smaller than Earth—sandwiched between bigger worlds!' },
      { id: 'k20c', name: 'Kepler-20 c', distanceAU: 0.093, massEarth: 12.8, radiusEarth: 3.05, periodDays: 10.85, type: 'sub-neptune', phase: 3.0, fact: 'Puffy Sub-Neptune.' },
      { id: 'k20f', name: 'Kepler-20 f', distanceAU: 0.137, massEarth: 1.1, radiusEarth: 1.00, periodDays: 19.58, type: 'rocky', phase: 4.3, fact: 'Earth-sized rocky world!' },
      { id: 'k20g', name: 'Kepler-20 g', distanceAU: 0.205, massEarth: 20.0, radiusEarth: 3.5, periodDays: 34.94, type: 'sub-neptune', phase: 5.5, fact: 'Heavy non-transiting Sub-Neptune.' },
      { id: 'k20d', name: 'Kepler-20 d', distanceAU: 0.345, massEarth: 10.1, radiusEarth: 2.74, periodDays: 77.61, type: 'sub-neptune', phase: 1.0, fact: 'Outer Sub-Neptune just inside Mercury\'s orbit.' },
    ],
  }),

  makeSystem({
    id: '55-cancri',
    name: '55 Cancri',
    starType: 'G8V Yellow Dwarf',
    starColor: '#ffd470',
    starMassSolar: 0.91,
    distanceLightYears: 41,
    archetype: 'hybrid-giant',
    archetypeLabel: 'Giant-Dominated',
    tagline: 'A lava Super-Earth plus 4 gas giants—including a Jupiter twin!',
    summary:
      '55 Cancri has huge mass contrasts: from blazing lava-covered 55 Cancri e at 0.015 AU all the way out to 55 Cancri d, a giant 3.8× heavier than Jupiter at 5.95 AU!',
    diskMassNote: 'Massive, metal-rich early disk spawned multiple gas giants.',
    planets: [
      { id: '55e', name: '55 Cancri e', distanceAU: 0.0154, massEarth: 8.0, radiusEarth: 1.88, periodDays: 0.74, type: 'super-earth', phase: 0.2, fact: 'A molten lava Super-Earth with an 18-hour year!' },
      { id: '55b', name: '55 Cancri b', distanceAU: 0.115, massEarth: 264, radiusEarth: 11.0, periodDays: 14.65, type: 'gas-giant', phase: 1.7, fact: 'A "Warm Jupiter" orbiting well inside Mercury\'s track.' },
      { id: '55c', name: '55 Cancri c', distanceAU: 0.241, massEarth: 54, radiusEarth: 6.5, periodDays: 44.34, type: 'gas-giant', phase: 3.3, fact: 'Half Saturn\'s mass, orbiting in a 3:1 beat with b.' },
      { id: '55f', name: '55 Cancri f', distanceAU: 0.785, massEarth: 47, radiusEarth: 6.2, periodDays: 260.0, type: 'gas-giant', phase: 4.8, fact: 'A warm Saturn-class giant in the habitable zone.' },
      { id: '55d', name: '55 Cancri d', distanceAU: 5.95, massEarth: 1210, radiusEarth: 12.2, periodDays: 5574, type: 'gas-giant', phase: 0.9, fact: 'A massive outer Super-Jupiter near Jupiter\'s distance!' },
    ],
  }),

  makeSystem({
    id: 'hr-8799',
    name: 'HR 8799',
    starType: 'A5V Young White Star',
    starColor: '#cce6ff',
    starMassSolar: 1.47,
    distanceLightYears: 133,
    archetype: 'wide-giant-shielded',
    archetypeLabel: 'Wide Giant Chain',
    tagline: '4 colossal Super-Jupiters photographed directly at huge distances!',
    summary:
      'HR 8799 is like a giant-scale version of "peas in a pod": four enormous gas giants (5–10× Jupiter\'s mass) spaced cleanly between 16 AU and 68 AU—far beyond Jupiter\'s orbit!',
    diskMassNote: 'Enormous, young protoplanetary disk formed huge outer giants rapidly.',
    planets: [
      { id: 'hr-e', name: 'HR 8799 e', distanceAU: 16.4, massEarth: 2350, radiusEarth: 13.0, periodDays: 18000, type: 'gas-giant', phase: 0.5, fact: '7× Jupiter\'s mass—still glowing hot from birth!' },
      { id: 'hr-d', name: 'HR 8799 d', distanceAU: 27.0, massEarth: 2860, radiusEarth: 13.4, periodDays: 36500, type: 'gas-giant', phase: 2.1, fact: 'Roughly 2:1 orbital rhythm with planet e.' },
      { id: 'hr-c', name: 'HR 8799 c', distanceAU: 42.9, massEarth: 2480, radiusEarth: 13.2, periodDays: 69000, type: 'gas-giant', phase: 3.9, fact: 'Water vapor detected in its giant atmosphere.' },
      { id: 'hr-b', name: 'HR 8799 b', distanceAU: 68.0, massEarth: 1840, radiusEarth: 12.6, periodDays: 168000, type: 'gas-giant', phase: 5.4, fact: 'Over twice as far from its star as Neptune!' },
    ],
  }),

  makeSystem({
    id: 'gliese-667c',
    name: 'Gliese 667C',
    starType: 'M1.5V Red Dwarf',
    starColor: '#ff7e5f',
    starMassSolar: 0.33,
    distanceLightYears: 23.6,
    archetype: 'peas-in-a-pod',
    archetypeLabel: 'Compact Habitable Pod',
    tagline: 'Super-Earths packed cozy inside a red dwarf\'s warm zone!',
    summary:
      'Because red dwarf stars are dimmer and cooler than our Sun, their "habitable zone" sits well inside Mercury\'s orbit. Gliese 667C packs several evenly matched Super-Earths right in that sweet spot.',
    diskMassNote: 'Low-mass red-dwarf disk—ideal for tight chains of Super-Earths.',
    planets: [
      { id: 'g667b', name: 'Gliese 667C b', distanceAU: 0.0505, massEarth: 5.6, radiusEarth: 1.75, periodDays: 7.20, type: 'super-earth', phase: 0.3, fact: 'Warm inner Super-Earth.' },
      { id: 'g667c', name: 'Gliese 667C c', distanceAU: 0.125, massEarth: 3.8, radiusEarth: 1.54, periodDays: 28.14, type: 'super-earth', phase: 2.0, fact: 'Receives about 90% as much starlight as Earth!' },
      { id: 'g667f', name: 'Gliese 667C f', distanceAU: 0.156, massEarth: 2.7, radiusEarth: 1.40, periodDays: 39.03, type: 'super-earth', phase: 3.7, fact: 'Cooler Super-Earth in the habitable band.' },
      { id: 'g667e', name: 'Gliese 667C e', distanceAU: 0.213, massEarth: 2.7, radiusEarth: 1.40, periodDays: 62.24, type: 'super-earth', phase: 5.1, fact: 'Matches planet f\'s mass like twin peas!' },
    ],
  }),

  makeSystem({
    id: 'kepler-62',
    name: 'Kepler-62',
    starType: 'K2V Orange Dwarf',
    starColor: '#ffba6e',
    starMassSolar: 0.69,
    distanceLightYears: 980,
    archetype: 'peas-in-a-pod',
    archetypeLabel: 'Compact Peas-in-a-Pod',
    tagline: '5 tidy worlds capped by two ocean-covered Super-Earths!',
    summary:
      'Kepler-62 shows a classic compact architecture: three small inner planets inside Mercury\'s orbit, followed by two slightly larger water-world Super-Earths (e & f) in the habitable zone, with no giant planets.',
    diskMassNote: 'Moderate disk mass without enough outer gas to create a Jupiter.',
    planets: [
      { id: 'k62b', name: 'Kepler-62 b', distanceAU: 0.055, massEarth: 2.1, radiusEarth: 1.31, periodDays: 5.71, type: 'super-earth', phase: 0.7, fact: 'Tightly orbiting rocky Super-Earth.' },
      { id: 'k62c', name: 'Kepler-62 c', distanceAU: 0.093, massEarth: 0.4, radiusEarth: 0.54, periodDays: 12.44, type: 'rocky', phase: 2.1, fact: 'Mars-sized tiny rocky neighbor.' },
      { id: 'k62d', name: 'Kepler-62 d', distanceAU: 0.120, massEarth: 5.5, radiusEarth: 1.95, periodDays: 18.16, type: 'super-earth', phase: 3.5, fact: 'Hot Super-Earth just inside Mercury\'s track.' },
      { id: 'k62e', name: 'Kepler-62 e', distanceAU: 0.427, massEarth: 4.5, radiusEarth: 1.61, periodDays: 122.4, type: 'super-earth', phase: 4.8, fact: 'Possibly covered by a deep global ocean!' },
      { id: 'k62f', name: 'Kepler-62 f', distanceAU: 0.718, massEarth: 2.8, radiusEarth: 1.41, periodDays: 267.3, type: 'super-earth', phase: 1.3, fact: 'Cool, rocky Super-Earth in the habitable zone.' },
    ],
  }),
];

export function getSystemById(id: string): StarSystemData {
  if (id === PRACTICE_SYSTEM.id) return PRACTICE_SYSTEM;
  return REAL_SYSTEMS.find((s) => s.id === id) ?? REAL_SYSTEMS[0];
}
