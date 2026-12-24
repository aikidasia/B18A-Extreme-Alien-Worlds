import {
  GlossaryEntry,
  LensClass,
  LensClassDef,
  NeighborhoodDef,
  NeighborhoodId,
  SaveData,
  ToolDef,
} from '../types';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  score: 0,
  discoveries: 0,
  tutorialCompleted: false,
  unlockedNeighborhoods: ['galactic_bulge'],
  unlockedTools: [],
  seenConcepts: [],
  currentNeighborhood: 'galactic_bulge',
};

export const NEIGHBORHOODS: Record<NeighborhoodId, NeighborhoodDef> = {
  galactic_bulge: {
    id: 'galactic_bulge',
    name: 'Galactic Bulge',
    shortName: '1. Bulge',
    bgKey: 'bg_galactic_bulge',
    unlockDiscoveries: 0,
    description:
      'A bright, crowded region near the Milky Way center—the best place to catch your first Earth-size and Jupiter-size rogue planets.',
    allowedClasses: ['earth_rogue', 'jupiter_rogue'],
    starCount: 78,
    driftSpeedMult: 1.0,
  },
  dense_core: {
    id: 'dense_core',
    name: 'Dense Core',
    shortName: '2. Core',
    bgKey: 'bg_dense_core',
    unlockDiscoveries: 2,
    description:
      'Packed with heavy brown dwarfs and twin-peaked planetary systems that create sharp secondary blips on your oscilloscope!',
    allowedClasses: ['earth_rogue', 'jupiter_rogue', 'brown_dwarf', 'binary_blip'],
    starCount: 96,
    driftSpeedMult: 1.12,
  },
  outer_halo: {
    id: 'outer_halo',
    name: 'Outer Halo',
    shortName: '3. Halo',
    bgKey: 'bg_outer_halo',
    unlockDiscoveries: 5,
    description:
      'Ancient, fast-drifting free-floating worlds gliding across the quiet rim of our galaxy. High precision yields top discovery rewards!',
    allowedClasses: ['earth_rogue', 'jupiter_rogue', 'brown_dwarf', 'binary_blip'],
    starCount: 84,
    driftSpeedMult: 1.25,
  },
};

export const NEIGHBORHOOD_ORDER: NeighborhoodId[] = [
  'galactic_bulge',
  'dense_core',
  'outer_halo',
];

export const LENS_CLASSES: Record<LensClass, LensClassDef> = {
  earth_rogue: {
    id: 'earth_rogue',
    name: 'Earth-Size Rogue Planet',
    shortLabel: 'Earth-Size Rogue',
    spriteKey: 'rogue_planet_earth',
    durationRangeDays: [0.8, 2.6],
    durationHint: 'Short spike (< 3 days), single peak',
    hasBlip: false,
    massLabel: 'Rocky World (~0.5–4 M⊕)',
    plainDescription:
      'A small, dark rocky planet drifting alone in space. Because it has low mass, its gravity bends starlight only briefly—creating a crisp, narrow spike under 3 days wide.',
    points: 150,
  },
  jupiter_rogue: {
    id: 'jupiter_rogue',
    name: 'Jupiter-Size Gas Giant',
    shortLabel: 'Jupiter-Size Giant',
    spriteKey: 'rogue_planet_jupiter',
    durationRangeDays: [4.2, 10.8],
    durationHint: 'Medium curve (3–12 days), single peak',
    hasBlip: false,
    massLabel: 'Gas Giant (~1–10 MJ)',
    plainDescription:
      'A massive, pitch-black gas giant wandering between stars. Its stronger gravity creates a wider symmetric brightness hill lasting between 3 and 12 days.',
    points: 200,
  },
  brown_dwarf: {
    id: 'brown_dwarf',
    name: 'Brown Dwarf ("Failed Star")',
    shortLabel: 'Brown Dwarf',
    spriteKey: 'rogue_brown_dwarf',
    durationRangeDays: [14.5, 28.0],
    durationHint: 'Wide curve (> 12 days), single peak',
    hasBlip: false,
    massLabel: 'Substellar Giant (~15–65 MJ)',
    plainDescription:
      'Heavier than Jupiter but not quite heavy enough to shine like a star. Its huge gravitational pull bends background starlight for more than 12 days!',
    points: 260,
  },
  binary_blip: {
    id: 'binary_blip',
    name: 'Rogue Planet + Companion',
    shortLabel: 'Twin-Peak Blip',
    spriteKey: 'rogue_planet_jupiter',
    durationRangeDays: [5.5, 13.5],
    durationHint: 'Twin-peaked curve with sharp blip!',
    hasBlip: true,
    massLabel: 'Binary / Exomoon System',
    plainDescription:
      'A wandering giant carrying an orbiting exomoon or companion planet! The smaller companion adds a sudden, sharp secondary spike—called a planetary blip—on the side of the main curve.',
    points: 320,
  },
};

export const TOOLS: ToolDef[] = [
  {
    id: 'baseline_calibrator',
    name: 'Baseline Calibrator',
    shortName: 'Calibrator',
    unlockDiscoveries: 2,
    wizardTitle: 'Tool Unlocked: Baseline Calibrator!',
    wizardBody:
      'Real astronomers compare event widths against calibrated time bands. Your Optics Wave Oscilloscope now displays color-coded duration zones (< 3d Earth, 3–12d Giant, > 12d Brown Dwarf) and you have unlocked the Dense Core neighborhood!',
  },
  {
    id: 'blip_zoom',
    name: 'Planetary-Blip Zoom',
    shortName: 'Blip Zoom',
    unlockDiscoveries: 5,
    wizardTitle: 'Tool Unlocked: Planetary-Blip Zoom!',
    wizardBody:
      'Tiny orbiting worlds produce brief, razor-sharp blips on a microlensing curve. Your oscilloscope now automatically highlights twin-peaked planetary anomalies—and you have unlocked the Outer Halo neighborhood!',
  },
  {
    id: 'mass_estimator',
    name: 'Mass Estimator',
    shortName: 'Mass Estimator',
    unlockDiscoveries: 8,
    wizardTitle: 'Master Rank: Mass Estimator Unlocked!',
    wizardBody:
      'Congratulations, Master Lensing Astronomer! Your oscilloscope now computes real-world mass estimates in Earth masses (M⊕) and Jupiter masses (MJ) directly from Einstein crossing time. Keep hunting across all three galactic neighborhoods!',
  },
];

export const GLOSSARY: GlossaryEntry[] = [
  {
    term: 'Gravitational Microlensing',
    definition:
      'When an invisible object (like a rogue planet) passes right in front of a distant star, its gravity bends and focuses the star’s light like a magnifying glass—making the star briefly flash brighter.',
  },
  {
    term: 'Einstein Ring',
    definition:
      'When a foreground lens lines up almost perfectly with a background star, gravity warps the starlight into a glowing golden circle called an Einstein Ring.',
  },
  {
    term: 'Rogue Planet',
    definition:
      'A free-floating planet that does not orbit any star. Because it gives off no starlight, gravitational microlensing is one of the best ways astronomers can discover and weigh it!',
  },
  {
    term: 'Light Curve (Paczyński Curve)',
    definition:
      'A graph showing how a star’s brightness rises and falls over time. Heavier objects bend light over a larger area, making the brightness curve wider (longer duration).',
  },
  {
    term: 'Planetary Blip (Twin Peak)',
    definition:
      'A sudden, sharp extra spike on the side of a smooth light curve—caused by a second smaller body (like an exomoon or companion planet) bending the light beam!',
  },
];

export function buildFriendlyHint(
  guessed: LensClass,
  actual: LensClass,
  durationDays: number,
  hasBlip: boolean
): string {
  const dur = durationDays.toFixed(1);
  if (hasBlip && guessed !== 'binary_blip') {
    return `Look closely at the oscilloscope wave! Notice the extra sharp mini-spike on the shoulder of the main peak? That twin-peaked "planetary blip" reveals a companion world. Try again!`;
  }
  if (!hasBlip && guessed === 'binary_blip') {
    return `Good eye checking for blips—but this curve is completely smooth and symmetric with only a single peak! Check its duration (${dur} days) instead to weigh this single world.`;
  }
  if (actual === 'earth_rogue') {
    return `Check the event duration: ${dur} days is very short (< 3 days). Lighter rocky planets bend light only briefly—try a lighter world!`;
  }
  if (actual === 'jupiter_rogue') {
    if (guessed === 'earth_rogue') {
      return `Notice the width of the curve: ${dur} days is wider than an Earth-size spike (< 3 days). Heavier gas giants hold the flash for 3–12 days!`;
    }
    return `Close! ${dur} days falls right in the middle range (3–12 days)—not quite wide enough (> 12 days) for a massive brown dwarf. Try again!`;
  }
  return `Look at how wide that curve is: ${dur} days (> 12 days)! Only a super-heavy Brown Dwarf bends background starlight for that long. Give it another shot!`;
}
