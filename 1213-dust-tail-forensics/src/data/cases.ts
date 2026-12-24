import { ConceptPopup, ExoplanetCase, GlossaryEntry, MineralSpec } from '../types';

export const MINERALS: MineralSpec[] = [
  {
    id: 'iron',
    name: 'Iron (Fe)',
    formula: 'Fe I / Fe II',
    layer: 'Deep Planetary Core',
    color: '#fb7185',
    linesNm: [438, 527, 615],
    plainDesc: 'Heavy metallic iron from the very heart of a rocky planet—just like Earth’s iron core!',
    realWorldNote: 'Finding strong iron dust means the planet has already boiled away its outer crust and mantle.',
  },
  {
    id: 'olivine',
    name: 'Olivine Silicate (Mg-Si)',
    formula: 'Mg₂SiO₄',
    layer: 'Rocky Mantle',
    color: '#34d399',
    linesNm: [518, 589, 670],
    plainDesc: 'A bright olive-green volcanic rock mineral that makes up most of a rocky planet’s middle mantle.',
    realWorldNote: 'On Earth, olivine crystals are brought to the surface by deep volcanoes like those in Hawaii.',
  },
  {
    id: 'calcium',
    name: 'Calcium-Aluminum (Ca-Al)',
    formula: 'Ca II / AlO',
    layer: 'Refractory Outer Crust',
    color: '#fbbf24',
    linesNm: [397, 484, 649],
    plainDesc: 'Heat-resistant rocky minerals found in a planet’s outer crust that survive until extreme temperatures.',
    realWorldNote: 'Astronomers look for Ca and Al oxides to tell when a planet’s outermost rock shell is vaporizing.',
  },
  {
    id: 'sodium',
    name: 'Sodium Vapor (Na)',
    formula: 'Na I Doublet',
    layer: 'Volatile Surface Gas',
    color: '#38bdf8',
    linesNm: [466, 589, 632],
    plainDesc: 'A light, fast-evaporating element that boils off hot planetary surfaces into a glowing gas trail.',
    realWorldNote: 'Sodium is the same element that gives classic golden streetlights their bright glow!',
  },
];

export const EXOPLANET_CASES: ExoplanetCase[] = [
  {
    id: 'pyro-1b',
    caseNumber: 1,
    name: 'Pyro-1b',
    subtitle: 'Boiling Iron Core',
    planetSpriteKey: 'planet_pyro',
    orbitalPeriodHours: 8.4,
    periodBucket: 'under_10',
    surfaceTempK: 2450,
    starTempK: 4900,
    trueDepthPct: 1.15,
    trueAsymmetry: 2.8,
    trueMassLossTonsPerSec: 32200,
    dominantMineral: 'iron',
    requiresMassLossAccuracy: false,
    requiresSecondaryMineral: false,
    requiresPeriodBucket: false,
    tailColorHex: 0xff5a36,
    tailCoreHex: 0xffb347,
    orbitRadiusFactor: 0.72,
    briefing: 'Pyro-1b whips around its orange star every 8.4 hours! Measure its asymmetric transit dip and match its dust spectrum to identify what layer is boiling away.',
    discoveryFact: 'Pyro-1b has lost so much rock over millions of years that its heavy metallic iron core is now exposed to space!',
  },
  {
    id: 'magma-4c',
    caseNumber: 2,
    name: 'Magma-4c',
    subtitle: 'Stripped Silicate Mantle',
    planetSpriteKey: 'planet_magma',
    orbitalPeriodHours: 12.1,
    periodBucket: '10_to_14',
    surfaceTempK: 2180,
    starTempK: 5250,
    trueDepthPct: 0.90,
    trueAsymmetry: 3.6,
    trueMassLossTonsPerSec: 32400,
    dominantMineral: 'olivine',
    requiresMassLossAccuracy: true,
    requiresSecondaryMineral: false,
    requiresPeriodBucket: false,
    tailColorHex: 0x34d399,
    tailCoreHex: 0xfb923c,
    orbitRadiusFactor: 0.84,
    briefing: 'Magma-4c trails a sweeping, luminous dust plume. Now use both calipers accurately to weigh its Mass-Loss Rate in tons/second, then read its mantle chemistry!',
    discoveryFact: 'Magma-4c’s glowing dust tail is rich in magnesium-silicate olivine—giving telescopes a direct window into a rocky planet’s mantle!',
  },
  {
    id: 'cinder-9d',
    caseNumber: 3,
    name: 'Cinder-9d',
    subtitle: 'Vaporizing Volatile Crust',
    planetSpriteKey: 'planet_cinder',
    orbitalPeriodHours: 15.6,
    periodBucket: '14_to_16',
    surfaceTempK: 1960,
    starTempK: 5600,
    trueDepthPct: 1.40,
    trueAsymmetry: 4.4,
    trueMassLossTonsPerSec: 61600,
    dominantMineral: 'calcium',
    secondaryMineral: 'sodium',
    requiresMassLossAccuracy: true,
    requiresSecondaryMineral: true,
    requiresPeriodBucket: true,
    tailColorHex: 0xfbbf24,
    tailCoreHex: 0x7dd3fc,
    orbitRadiusFactor: 0.96,
    briefing: 'Full Forensic Mode! Cinder-9d has a colossal dust tail with TWO overlapping mineral signatures. Measure its mass-loss rate, identify both minerals, and classify its orbital period.',
    discoveryFact: 'Cinder-9d is in an earlier stage of disintegration—its refractory Calcium-Aluminum crust and volatile Sodium gas are actively boiling into space!',
  },
];

export const CONCEPT_POPUPS: Record<string, ConceptPopup> = {
  welcome_orbit: {
    id: 'welcome_orbit',
    kicker: 'Exoplanet Forensics 101',
    title: 'Why Is This Planet Turning Into a Comet?',
    body: 'Most rocky planets orbit safely far from their stars. Ultra-Short-Period (USP) worlds orbit so close that a full "year" lasts under 16 hours! Intense starlight heats their rock above 2,000 Kelvin, boiling solid lava into a glowing comet-like dust tail.',
    callout: 'Watch the planet cross the bottom of the star (toward Earth’s telescope) to see its shadow and trailing dust cloud block starlight!',
  },
  light_curve: {
    id: 'light_curve',
    kicker: 'Real-World Telescope Tool',
    title: 'What Is a Transit Light Curve?',
    body: 'Even our biggest space telescopes cannot zoom in to see a tiny exoplanet directly. Instead, astronomers measure the star’s total brightness over time. When a planet crosses in front of its star (a transit), the star’s brightness dips slightly!',
    callout: 'Drag on the graph or move the sliders to measure how deep the dip goes (Transit Depth) and how long the dust tail stretches.',
  },
  asymmetry: {
    id: 'asymmetry',
    kicker: 'Forensic Clue',
    title: 'Why Is the Starlight Dip Asymmetric?',
    body: 'A normal, dust-free planet makes a neat, symmetrical U-shaped dip (shown as the faint dashed curve). A disintegrating planet drops sharply when the solid world enters (Ingress), then climbs back slowly as its huge trailing dust tail finishes crossing the star (Egress)!',
    callout: 'The longer the slow recovery tail on the right side of the dip, the bigger the planet’s rocky dust cloud.',
  },
  mass_loss: {
    id: 'mass_loss',
    kicker: 'Quantitative Astronomy',
    title: 'Weighing a Planet’s Dust Tail',
    body: 'In Case 2 and Case 3, your calipers calculate the planet’s Mass-Loss Rate in tons per second! Deeper dips mean thicker dust, and higher asymmetry means a longer tail. Multiplying both reveals how fast the planet is evaporating into space.',
    callout: 'Formula used in our lab: Mass-Loss Rate ≈ Depth (%) × Asymmetry × 10,000 tons/sec.',
  },
  spectroscopy: {
    id: 'spectroscopy',
    kicker: 'Reading Starlight Barcodes',
    title: 'How Do We Read Interior Chemistry?',
    body: 'When starlight shines through the planet’s boiling dust tail, different minerals absorb very specific colors (wavelengths) of light—leaving dark "barcode" lines in the rainbow spectrum.',
    callout: 'Tap each mineral in the Reference Guide to overlay its barcode lines. When every line matches a dark dip, you’ve discovered what layer of the planet is boiling away!',
  },
  multi_mineral: {
    id: 'multi_mineral',
    kicker: 'Advanced Case 3 Workflow',
    title: 'Multi-Mineral & Orbital Period Analysis',
    body: 'Real space telescopes like JWST often detect multiple elements boiling off a dying planet at the same time! In Case 3, look for BOTH the dominant rocky crust mineral and a secondary volatile trace gas, plus verify the planet’s orbital period zone.',
    callout: 'Tip: Overlay one mineral at a time on the spectrum to spot which two minerals explain ALL of the dark absorption lines.',
  },
};

export const GLOSSARY: GlossaryEntry[] = [
  {
    id: 'usp',
    term: 'Ultra-Short-Period (USP) Planet',
    plain: 'A rocky exoplanet orbiting so close to its host star that one full orbit ("year") takes less than 16 hours—sometimes even less than a school day!',
    example: 'Example: Pyro-1b completes an entire orbit in just 8.4 hours.',
  },
  {
    id: 'transit',
    term: 'Transit',
    plain: 'The moment a planet passes directly between its host star and Earth’s telescopes, casting a tiny shadow that dims the star.',
    example: 'Astronomers have discovered thousands of exoplanets using the Transit Method.',
  },
  {
    id: 'light_curve',
    term: 'Light Curve',
    plain: 'A graph showing how bright a star looks over time. A flat line at 100% means normal brightness; a dip means something crossed in front of the star.',
    example: 'Depth tells us how big the planet or dust cloud is.',
  },
  {
    id: 'asymmetry',
    term: 'Asymmetry (Ingress vs. Egress)',
    plain: 'When the two sides of a transit dip don’t match! Ingress is the sharp drop when the planet enters; Egress is the slow climb back as the trailing dust tail exits.',
    example: 'An asymmetry of 3.0x means the dust tail takes 3 times longer to exit than the planet took to enter.',
  },
  {
    id: 'mass_loss',
    term: 'Mass-Loss Rate',
    plain: 'How many metric tons of vaporized rock and dust are boiling off the planet every single second.',
    example: 'Disintegrating worlds can lose tens of thousands of tons of rock every second—like an entire mountain evaporating every few minutes!',
  },
  {
    id: 'spectroscopy',
    term: 'Spectroscopy',
    plain: 'Splitting starlight into a rainbow to read dark absorption "barcodes." Each chemical element leaves its own unique fingerprint.',
    example: 'Iron, Olivine, and Calcium each absorb different wavelengths measured in nanometers (nm).',
  },
  {
    id: 'roche_limit',
    term: 'Roche Limit',
    plain: 'The danger zone close to a star where the star’s gravity pulls so unevenly on a planet that it helps rip rock and lava away from the surface.',
    example: 'Planets orbiting inside 10 hours are dangerously close to their Roche Limit.',
  },
  {
    id: 'mantle_core',
    term: 'Crust, Mantle & Core',
    plain: 'Rocky planets have layers like a peach: a thin outer crust (calcium/aluminum), a thick rocky middle mantle (olivine silicate), and a dense metal core (iron).',
    example: 'Reading a disintegrating planet’s dust tail lets scientists peek straight inside another world!',
  },
];

export function computeMassLossTonsPerSec(depthPct: number, asymmetry: number): number {
  return Math.round(depthPct * asymmetry * 10000);
}

export function getAstronomerRank(completedCount: number): string {
  if (completedCount >= 3) return 'Chief Exoplanet Detective';
  if (completedCount === 2) return 'Lead Spectroscopist';
  if (completedCount === 1) return 'Transit Analyst';
  return 'Junior Observer';
}
