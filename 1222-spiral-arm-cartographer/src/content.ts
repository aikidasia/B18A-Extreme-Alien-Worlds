import { BadgeDef, BountyDef, ConceptDef, ConceptId, TutorialStep, UpgradeDef } from './types';

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    step: 1,
    title: 'Step 1: Probe the Bright Galactic Core',
    body: 'Click or tap near the golden center (under 18 kly). Watch the radiation spike on the Coordinate Plotter!',
    targetZone: 'core_sterilized',
  },
  {
    step: 2,
    title: 'Step 2: Check the Distant Galactic Rim',
    body: 'Now scan far out near the dark outer edge (over 36 kly). Radiation is low, but look at the metal level!',
    targetZone: 'rim_metal_poor',
  },
  {
    step: 3,
    title: 'Step 3: Find the Emerald Habitable Ring',
    body: 'Scan the glowing mid-disk ring (20–34 kly) where metals are rich AND supernova radiation is safe!',
    targetZone: 'habitable',
  },
  {
    step: 4,
    title: 'Tutorial Complete — Free Survey!',
    body: 'You mapped the Galactic Habitable Zone! Complete Stellar Anomaly Bounties, scan nurseries, and upgrade your telescope lenses.',
    targetZone: 'any',
  },
];

export const CONCEPTS: Record<ConceptId, ConceptDef> = {
  supernova_radiation: {
    id: 'supernova_radiation',
    eyebrow: 'HAZARD DETECTED',
    title: 'Supernova Sterilization (The Core)',
    body: 'Near the crowded center of the Milky Way, stars are packed closely together. Massive stars explode as supernovae much more often, blasting nearby planets with intense radiation that can strip away atmospheres and sterilize life.',
    realWorld: 'Astronomers measure supernova rates with X-ray and gamma-ray space telescopes. Within 15,000 light-years of the core, radiation bursts are far too frequent for long-lived biospheres.',
  },
  metallicity: {
    id: 'metallicity',
    eyebrow: 'CHEMISTRY DISCOVERY',
    title: 'Metallicity [Fe/H] (The Outer Rim)',
    body: 'In astronomy, "metals" means any element heavier than hydrogen and helium — like iron (Fe), carbon, silicon, and oxygen. Far out on the galactic rim, fewer generations of stars have forged these heavy elements, so rocky Earth-like planets struggle to form.',
    realWorld: 'Astronomers use spectrographs to split starlight into rainbows and read dark absorption lines — measuring [Fe/H], the iron-to-hydrogen ratio compared to our Sun (0.00).',
  },
  ghz_overview: {
    id: 'ghz_overview',
    eyebrow: 'BREAKTHROUGH!',
    title: 'The Galactic Habitable Zone (GHZ)',
    body: 'Just like a star has a "Goldilocks Zone" for liquid water, an entire galaxy has a sweet spot! Between roughly 20,000 and 34,000 light-years from the core, there are enough heavy metals to build rocky planets and few enough supernovae for life to thrive for billions of years.',
    realWorld: 'Our own Sun and Earth orbit right inside this emerald ring at about 26,000 light-years (26 kly) from the Milky Way core — look for Sol on your star chart!',
  },
  cosmic_ray_burst: {
    id: 'cosmic_ray_burst',
    eyebrow: 'DYNAMIC SPACE WEATHER',
    title: 'Cosmic Ray Burst',
    body: 'High-energy particles from distant exploding stars sometimes sweep through a sector, temporarily scrambling telescope sensors. Tap "Recalibrate Shield" to filter out the noise and earn bonus Research Points!',
    realWorld: 'Real space observatories like James Webb and Hubble use radiation-hardened detectors and automated recalibration frames to clean cosmic-ray streaks from deep-space images.',
  },
  rogue_exoplanet: {
    id: 'rogue_exoplanet',
    eyebrow: 'RARE CONTACT',
    title: 'Rogue Exoplanet',
    body: 'A rogue exoplanet is a wandering world that was ejected from its home star system and drifts freely through the galaxy. Scan it before it leaves your radar to capture rare planetary telemetry!',
    realWorld: 'Astronomers spot rogue planets using gravitational microlensing — watching a drifting planet briefly bend and magnify the light of a background star.',
  },
  stellar_nursery: {
    id: 'stellar_nursery',
    eyebrow: 'NEWBORN STARS',
    title: 'Stellar Nursery',
    body: 'Stellar nurseries are giant, glowing clouds of cosmic gas and dust inside spiral arms where hundreds of brand-new stars are being born right now! Scanning them helps chart where future planets will emerge.',
    realWorld: 'The Orion Nebula and Carina Nebula are famous Milky Way stellar nurseries — infrared telescopes peer right through their dusty veils to see baby stars forming.',
  },
  telescope_upgrades: {
    id: 'telescope_upgrades',
    eyebrow: 'OBSERVATORY UPGRADE',
    title: 'Upgrading Telescope Lenses',
    body: 'Spend your Research Points (RP) in the Lenses panel to build wider mirrors, sharper spectrographs, stronger radiation shields, and deep-space interferometers — unlocking wider scans and bigger rewards!',
    realWorld: 'Modern astronomy combines huge primary mirrors with spectrographs and linked arrays of telescopes (interferometers) to see fainter worlds across thousands of light-years.',
  },
};

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'wide_mirror',
    name: 'Wide-Field Mirror',
    description: 'Expands your scanner reticle so each scan charts a wider region of the spiral arms.',
    realWorldNote: 'Larger mirrors gather more starlight and widen the telescope field of view.',
    maxLevel: 4,
    baseCost: 50,
    costStep: 55,
  },
  {
    id: 'spectrograph',
    name: 'Spectrograph Array',
    description: 'Improves chemical [Fe/H] analysis, awarding +30% bonus Research Points per discovery.',
    realWorldNote: 'High-resolution spectrographs split starlight to measure exact iron and oxygen levels.',
    maxLevel: 4,
    baseCost: 60,
    costStep: 65,
  },
  {
    id: 'rad_shield',
    name: 'Radiation Shielding',
    description: 'Shortens Cosmic Ray Burst interference and awards extra RP when recalibrating.',
    realWorldNote: 'Spacecraft use shielding and digital filters to recover quickly from cosmic rays.',
    maxLevel: 3,
    baseCost: 55,
    costStep: 60,
  },
  {
    id: 'interferometer',
    name: 'Deep-Space Interferometer',
    description: 'Highlights faint Stellar Nurseries and Rogue Exoplanets with brighter radar beacons.',
    realWorldNote: 'Linking multiple telescopes together sharpens resolution across vast galactic distances.',
    maxLevel: 3,
    baseCost: 70,
    costStep: 75,
  },
];

export const BOUNTIES: BountyDef[] = [
  {
    id: 'bounty-1',
    title: 'Emerald Ring Pioneer',
    description: 'Chart 3 Habitable Worlds inside the mid-disk Habitable Zone (20–34 kly).',
    target: 3,
    rewardRp: 80,
    badgeId: 'badge-pioneer',
    metric: 'habitable_charted',
  },
  {
    id: 'bounty-2',
    title: 'Find Our Home Star (Sol)',
    description: 'Locate and scan Sol (Our Sun & Earth) orbiting at 26.0 kly from the core.',
    target: 1,
    rewardRp: 100,
    badgeId: 'badge-homeward',
    metric: 'sol_found',
  },
  {
    id: 'bounty-3',
    title: 'Cradles of Starlight',
    description: 'Scan 2 glowing Stellar Nurseries nestled along the spiral arms.',
    target: 2,
    rewardRp: 110,
    badgeId: 'badge-nursery',
    metric: 'nurseries_scanned',
  },
  {
    id: 'bounty-4',
    title: 'Cosmic Storm Tamer',
    description: 'Recalibrate your telescope shield during 1 Cosmic Ray Burst.',
    target: 1,
    rewardRp: 95,
    badgeId: 'badge-shield',
    metric: 'bursts_recalibrated',
  },
  {
    id: 'bounty-5',
    title: 'Rogue World Tracker',
    description: 'Catch and scan 1 drifting Rogue Exoplanet before it leaves the galaxy.',
    target: 1,
    rewardRp: 120,
    badgeId: 'badge-rogue',
    metric: 'rogues_scanned',
  },
  {
    id: 'bounty-6',
    title: 'Master Galactic Cartographer',
    description: 'Chart 8 Habitable Worlds across the Milky Way spiral ring.',
    target: 8,
    rewardRp: 200,
    badgeId: 'badge-master',
    metric: 'habitable_charted',
  },
];

export const BADGES: BadgeDef[] = [
  {
    id: 'badge-pioneer',
    name: 'Emerald Ring Pioneer',
    description: 'Charted 3 habitable worlds in the Galactic Habitable Zone.',
    icon: '★',
  },
  {
    id: 'badge-homeward',
    name: 'Pale Blue Dot',
    description: 'Located Sol (Our Sun & Earth) at 26,000 light-years from the core.',
    icon: '☉',
  },
  {
    id: 'badge-nursery',
    name: 'Starlight Botanist',
    description: 'Scanned 2 newborn star-forming Stellar Nurseries.',
    icon: '✦',
  },
  {
    id: 'badge-shield',
    name: 'Radiation Engineer',
    description: 'Successfully recalibrated the observatory during a Cosmic Ray Burst.',
    icon: '◈',
  },
  {
    id: 'badge-rogue',
    name: 'Wanderer Tracker',
    description: 'Tracked and scanned a drifting Rogue Exoplanet.',
    icon: '◎',
  },
  {
    id: 'badge-master',
    name: 'Master Cartographer',
    description: 'Mapped 8 thriving worlds across the Milky Way Habitable Ring.',
    icon: '✧',
  },
];

export function getUpgradeCost(def: UpgradeDef, currentLevel: number): number {
  return def.baseCost + currentLevel * def.costStep;
}
