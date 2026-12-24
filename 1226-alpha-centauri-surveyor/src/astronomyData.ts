import {
  GlossaryKey,
  GlossaryTerm,
  MissionDef,
  PlanetTypeId,
  StabilityZone,
  StarId,
  StarSpec,
  ToolId,
} from './types';

export const STARS: Record<StarId, StarSpec> = {
  A: {
    id: 'A',
    name: 'Alpha Centauri A',
    properName: 'Rigil Kentaurus',
    spectralType: 'G2V Yellow-Gold',
    massSolar: 1.1,
    luminositySolar: 1.52,
    tempK: 5790,
    colorHex: 0xffd564,
    colorCss: '#ffd564',
    habitableInnerAU: 1.0,
    habitableOuterAU: 1.7,
    stabilityLimitAU: 2.75,
    summary: 'A bright sun-like golden star, slightly larger and warmer than our own Sun.',
  },
  B: {
    id: 'B',
    name: 'Alpha Centauri B',
    properName: 'Toliman',
    spectralType: 'K1V Orange-Amber',
    massSolar: 0.91,
    luminositySolar: 0.5,
    tempK: 5260,
    colorHex: 0xff8d3b,
    colorCss: '#ff8d3b',
    habitableInnerAU: 0.55,
    habitableOuterAU: 1.05,
    stabilityLimitAU: 2.45,
    summary: 'A warm orange-amber star orbiting Alpha Centauri A every 79.9 Earth years.',
  },
  P: {
    id: 'P',
    name: 'Proxima Centauri',
    properName: 'Proxima',
    spectralType: 'M5.5V Crimson Red Dwarf',
    massSolar: 0.12,
    luminositySolar: 0.0017,
    tempK: 3042,
    colorHex: 0xff3b5c,
    colorCss: '#ff3b5c',
    habitableInnerAU: 0.04,
    habitableOuterAU: 0.08,
    stabilityLimitAU: 0.4,
    summary: 'The closest star to Earth! A dim red dwarf circling A & B on a 550,000-year loop with fiery solar flares.',
  },
};

export const PLANET_TYPES: Record<
  PlanetTypeId,
  { id: PlanetTypeId; label: string; frameIndex: number; unlockXP: number; desc: string }
> = {
  terrestrial: {
    id: 'terrestrial',
    label: 'Rocky World',
    frameIndex: 0,
    unlockXP: 0,
    desc: 'Earth-sized rocky planet with golden continents and liquid oceans.',
  },
  superearth: {
    id: 'superearth',
    label: 'Super-Earth',
    frameIndex: 1,
    unlockXP: 120,
    desc: 'Dense world with thick amber clouds and strong gravity that holds its atmosphere.',
  },
  iceworld: {
    id: 'iceworld',
    label: 'Ice World',
    frameIndex: 2,
    unlockXP: 260,
    desc: 'Frozen crystalline outer planet ideal for studying wide S-type orbits.',
  },
};

export const ORBIT_TOOLS: Record<
  ToolId,
  {
    id: ToolId;
    label: string;
    unlockXP: number;
    speedC: number;
    deltaV: number;
    flareResist: number;
    desc: string;
  }
> = {
  standard: {
    id: 'standard',
    label: 'Standard Drive',
    unlockXP: 0,
    speedC: 0.12,
    deltaV: 42,
    flareResist: 0,
    desc: 'Reliable fusion recon thruster for short binary hops.',
  },
  slingshot: {
    id: 'slingshot',
    label: 'Gravity Slingshot',
    unlockXP: 150,
    speedC: 0.2,
    deltaV: 28,
    flareResist: 0.35,
    desc: 'Steals orbital momentum from Alpha Cen A & B to save fuel (Δv) and boost speed.',
  },
  solarsail: {
    id: 'solarsail',
    label: 'Solar Sail',
    unlockXP: 300,
    speedC: 0.28,
    deltaV: 14,
    flareResist: 0.85,
    desc: 'Ultra-thin reflective gold sail pushed by starlight with built-in flare deflection.',
  },
};

export const GLOSSARY: Record<GlossaryKey, GlossaryTerm> = {
  barycenter: {
    key: 'barycenter',
    title: 'Barycenter (Shared Balance Point)',
    plainDefinition:
      'Instead of one star sitting still, Alpha Centauri A and B both dance around an invisible center of mass called the barycenter—just like two skaters holding hands and spinning.',
    realWorldNote:
      'Because Cen A is slightly heavier (1.1 Suns) than Cen B (0.91 Suns), the barycenter sits slightly closer to A.',
  },
  s_type_orbit: {
    key: 's_type_orbit',
    title: 'S-Type Planetary Orbit',
    plainDefinition:
      'An "S-Type" (Satellite-type) orbit means a planet loops tightly around just ONE star in a binary pair, while the second star shines farther away like a super-bright beacon.',
    realWorldNote:
      'Astronomers use S-type models to search for Earth-like worlds around Alpha Centauri A and B.',
  },
  habitable_zone: {
    key: 'habitable_zone',
    title: 'Habitable ("Goldilocks") Zone',
    plainDefinition:
      'The cozy distance ring around a star where temperatures are not too hot and not too cold—just right for liquid water to pool on a rocky planet.',
    realWorldNote:
      'Because Alpha Cen A is brighter than our Sun, its habitable zone sits slightly farther out (1.0–1.7 AU) than Earth’s 1.0 AU orbit.',
  },
  stability_limit: {
    key: 'stability_limit',
    title: 'Gravitational Stability Limit',
    plainDefinition:
      'If a planet orbits too far from its host star, the neighbor star’s gravity tugs on it every 80-year pass and flings it out of the system!',
    realWorldNote:
      'Real astrophysics simulations (Holman & Wiegert) show planets stay safe inside ~2.7 AU of Cen A and ~2.4 AU of Cen B.',
  },
  relativistic_flyby: {
    key: 'relativistic_flyby',
    title: 'Relativistic Flyby Trajectory',
    plainDefinition:
      'A high-speed reconnaissance path traveling at a noticeable fraction of the speed of light (like 12% to 28% of c) so a probe can visit all three stars within one human lifetime.',
    realWorldNote:
      'Real concepts like Breakthrough Starshot aim to send tiny light-sail probes to Alpha Centauri at ~20% lightspeed!',
  },
  red_dwarf_flare: {
    key: 'red_dwarf_flare',
    title: 'Red Dwarf Solar Flare',
    plainDefinition:
      'Proxima Centauri is small and cool, but its tangled magnetic fields erupt with violent crimson plasma shockwaves that can scramble probe electronics.',
    realWorldNote:
      'Spacecraft engineers time launches during calm intervals and use magnetic or reflective shields to survive stellar storms.',
  },
  twin_beacons: {
    key: 'twin_beacons',
    title: 'Twin Beacons in the Sky',
    plainDefinition:
      'From a planet orbiting Alpha Cen A, its partner Alpha Cen B shines hundreds of times brighter than Earth’s full Moon—turning "night" into a glowing golden-orange twilight!',
    realWorldNote:
      'Depending on where A and B are in their 80-year orbit, the companion star can look like a dazzling second sun in the sky.',
  },
  gravity_assist: {
    key: 'gravity_assist',
    title: 'Gravity-Assist Slingshot',
    plainDefinition:
      'By skimming close past a moving star or planet, a spacecraft borrows a tiny bit of its orbital momentum—gaining speed without burning extra rocket fuel!',
    realWorldNote:
      'NASA’s Voyager and Parker Solar Probe missions used gravity assists to reach extreme speeds across the Solar System.',
  },
  delta_v: {
    key: 'delta_v',
    title: 'Delta-v (Δv) Fuel Budget',
    plainDefinition:
      'Delta-v means "change in velocity." Mission planners measure rocket fuel in km/s of speed change rather than gallons, because every turn or boost in space costs Δv.',
    realWorldNote:
      'Efficient routes and gravity assists shrink the Δv needed, letting smaller probes travel much farther.',
  },
  solar_sail: {
    key: 'solar_sail',
    title: 'Photon Solar Sail',
    plainDefinition:
      'Light itself carries tiny amounts of push! A giant ultra-thin mirror sail catches starlight photons to accelerate continuously without carrying heavy fuel tanks.',
    realWorldNote:
      'Japan’s IKAROS and The Planetary Society’s LightSail 2 proved solar sailing works in real spaceflight.',
  },
};

export const MISSIONS: MissionDef[] = [
  {
    id: 'plot_cen_a',
    title: 'First Goldilocks World',
    description: 'Plot a stable habitable S-type planet around Alpha Centauri A.',
    xpReward: 70,
  },
  {
    id: 'open_sky_view',
    title: 'Witness the Twin Beacons',
    description: 'Open Twin-Beacon Sky View from a plotted planet surface.',
    xpReward: 50,
  },
  {
    id: 'plot_cen_b',
    title: 'Toliman Companion World',
    description: 'Plot a stable S-type planet around orange Alpha Centauri B.',
    xpReward: 70,
  },
  {
    id: 'flyby_binary',
    title: 'Binary Reconnaissance',
    description: 'Complete a relativistic probe flyby linking Alpha Cen A and B.',
    xpReward: 80,
  },
  {
    id: 'flyby_grand',
    title: 'Triple-Star Grand Tour',
    description: 'Send a probe across all three stars: Cen A → Cen B → Proxima!',
    xpReward: 110,
  },
  {
    id: 'survive_flare',
    title: 'Flare Storm Navigator',
    description: 'Shield a probe through a crimson Proxima solar flare shockwave.',
    xpReward: 90,
  },
];

export const TUTORIAL_STEPS = [
  {
    title: '1. Meet Our Nearest Triple-Star System',
    body: 'Alpha Centauri is not one star—it is a dazzling trio! Sun-like golden Alpha Centauri A (Rigil Kentaurus) and orange Alpha Centauri B (Toliman) orbit their shared barycenter every 80 years, while dim crimson Proxima Centauri loops far outside.',
    tip: 'Tip: Use "Full System" in the top bar anytime to zoom out and see Proxima Centauri’s wide crimson orbit!',
  },
  {
    title: '2. Plot Stable S-Type Planetary Orbits',
    body: 'In the "Plot S-Type Orbit" tab, pick Alpha Cen A or B, adjust the Orbit Radius (AU) and Eccentricity sliders (or click directly on the orrery), and watch the color ring: Green/Gold means a safe orbit, while Red warns that the companion star’s gravity will destabilize it!',
    tip: 'Goal: Aim for the glowing Habitable ("Goldilocks") Zone, then press "Deploy Planet"!',
  },
  {
    title: '3. Witness Twin Beacons in the Sky',
    body: 'What does sunset look like when two suns share your neighborhood? After deploying a planet, tap "Twin-Beacon Sky View" to stand on its surface and watch Alpha Cen A and B shine together across the alien horizon.',
    tip: 'Drag the Local Time slider to see how the companion star lights up the night sky!',
  },
  {
    title: '4. Launch Relativistic Flybys & Dodge Flares',
    body: 'Switch to the "Relativistic Flyby" tab to send a reconnaissance probe between A, B, and Proxima. Watch out for Proxima’s bright crimson solar flare shockwaves—time your launch or tap "Activate Shield Pulse" to protect your probe!',
    tip: 'Earn Star System Mastery XP to unlock Super-Earths, Ice Worlds, Gravity Slingshots, and Photon Solar Sails!',
  },
];

export function evaluateOrbitStability(
  host: 'A' | 'B',
  semiMajorAU: number,
  eccentricity: number,
): StabilityZone {
  const star = STARS[host];
  const apoastron = semiMajorAU * (1 + eccentricity);
  const periastron = semiMajorAU * (1 - eccentricity);
  if (apoastron > star.stabilityLimitAU || periastron < 0.25) {
    return 'unstable';
  }
  if (semiMajorAU >= star.habitableInnerAU && semiMajorAU <= star.habitableOuterAU && eccentricity <= 0.24) {
    return 'habitable';
  }
  return 'safe';
}

export function getMasteryRank(xp: number): { rank: string; nextThreshold: number; pct: number } {
  if (xp < 120) return { rank: 'Cadet', nextThreshold: 120, pct: (xp / 120) * 100 };
  if (xp < 260) return { rank: 'Navigator', nextThreshold: 260, pct: ((xp - 120) / 140) * 100 };
  if (xp < 400) return { rank: 'Astrophysicist', nextThreshold: 400, pct: ((xp - 260) / 140) * 100 };
  return { rank: 'Star Master', nextThreshold: 500, pct: 100 };
}
