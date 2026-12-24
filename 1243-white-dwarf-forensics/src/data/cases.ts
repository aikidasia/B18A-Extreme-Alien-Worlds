import { ConceptCard, ElementKey, ElementMeta, PlanetTypeInfo, StarCase, TutorialStep } from '../types';

export const ELEMENT_ORDER: ElementKey[] = ['Fe', 'Si', 'Mg', 'O'];

export const ELEMENTS: Record<ElementKey, ElementMeta> = {
  Fe: {
    key: 'Fe',
    name: 'Iron',
    wavelengthNm: 382,
    bandPositionPct: 16,
    color: '#ff9e4a',
    glowColor: 'rgba(255, 158, 74, 0.55)',
    shortHint: 'Heavy core metal'
  },
  Mg: {
    key: 'Mg',
    name: 'Magnesium',
    wavelengthNm: 517,
    bandPositionPct: 40,
    color: '#5ce6a0',
    glowColor: 'rgba(92, 230, 160, 0.55)',
    shortHint: 'Deep rocky mantle'
  },
  Si: {
    key: 'Si',
    name: 'Silicon',
    wavelengthNm: 634,
    bandPositionPct: 64,
    color: '#f5d76e',
    glowColor: 'rgba(245, 215, 110, 0.55)',
    shortHint: 'Silicate rock mineral'
  },
  O: {
    key: 'O',
    name: 'Oxygen',
    wavelengthNm: 777,
    bandPositionPct: 86,
    color: '#5cd6ff',
    glowColor: 'rgba(92, 214, 255, 0.55)',
    shortHint: 'Water ice & oxides'
  }
};

export const PLANET_TYPES: PlanetTypeInfo[] = [
  {
    id: 'iron_core',
    title: 'Earth-like Iron Core',
    shortRule: 'High Iron (Fe), balanced rock',
    iconPath: 'assets/sprites/planet_iron.png',
    accentColor: '#ff9e4a',
    description: 'A dense rocky world with a large metallic iron core, similar to Earth or Mercury.'
  },
  {
    id: 'icy_crust',
    title: 'Water-Rich Icy Crust',
    shortRule: 'Very high Oxygen (O), low Iron',
    iconPath: 'assets/sprites/planet_ice.png',
    accentColor: '#5cd6ff',
    description: 'An ocean or comet-like world rich in water ice (H₂O), leaving huge oxygen spikes.'
  },
  {
    id: 'exotic_mantle',
    title: 'Exotic Rocky Mantle',
    shortRule: 'High Magnesium (Mg) & Silicon (Si)',
    iconPath: 'assets/sprites/planet_exotic.png',
    accentColor: '#5ce6a0',
    description: 'A strange mineral-rich planetary mantle packed with magnesium-silicate rock.'
  }
];

export const CONCEPT_CARDS: Record<string, ConceptCard> = {
  white_dwarf_intro: {
    id: 'white_dwarf_intro',
    badge: 'LAB BRIEFING 01',
    title: 'What Is a Polluted White Dwarf?',
    summary:
      'A white dwarf is the glowing diamond-dense core left behind when a Sun-like star runs out of fuel. Its extreme gravity should pull all heavy metals down out of sight—leaving only pure hydrogen and helium.',
    bullets: [
      'When we spot heavy Iron (Fe), Silicon (Si), Magnesium (Mg), or Oxygen (O) in its light, it means the dead star just shredded a nearby alien planet!',
      'Using Spectroscopy (splitting starlight into color bands), dark absorption lines reveal exactly how much of each element is floating in the debris ring.',
      'Your mission: match all 4 elemental sliders to the star’s spectrum, then deduce what kind of planet was destroyed.'
    ],
    realWorldNote:
      'Real astrophysicists use space telescopes like Hubble and JWST to read these cosmic fingerprints and learn what distant alien planets are made of inside.',
    ctaLabel: 'Begin Guided Analysis'
  },
  solar_flare_intro: {
    id: 'solar_flare_intro',
    badge: 'HAZARD ALERT 02',
    title: 'Solar Flare & Stellar Wind Interference',
    summary:
      'Active white dwarfs and swirling debris disks occasionally unleash magnetic bursts called Solar Flares, accompanied by steady Stellar Wind pressure.',
    bullets: [
      'Watch for an AMBER PULSE and radio static—a solar flare is hitting your spectrograph sensor!',
      'Flares temporarily scramble your spectrum display and drift 1 or 2 elemental sliders off target.',
      'Stay calm: wait a moment for the static to fade or immediately re-adjust the drifted sliders before the Stellar Wind timer runs out.'
    ],
    realWorldNote:
      'Real astronomers must filter out stellar flares, cosmic rays, and detector noise when calibrating space telescope spectra.',
    ctaLabel: 'Calibrate Sensors'
  },
  mantle_chemistry_intro: {
    id: 'mantle_chemistry_intro',
    badge: 'LAB BRIEFING 03',
    title: 'Core vs. Mantle vs. Icy Crust',
    summary:
      'Different parts of a shredded exoplanet leave dramatically different chemical signatures on a white dwarf:',
    bullets: [
      'Earth-like Iron Core: Strong Iron (Fe) line from a heavy metallic planetary heart.',
      'Water-Rich Icy Crust: Huge Oxygen (O) line left behind after water ice (H₂O) vaporizes in the star’s heat.',
      'Exotic Rocky Mantle: High Magnesium (Mg) and Silicon (Si) from deep crystalline silicate rock layers.'
    ],
    realWorldNote:
      'Because gravity sorts heavy iron to a planet’s center and lighter rock and ice to the outside, white dwarf debris lets scientists perform planetary autopsies from light-years away.',
    ctaLabel: 'Continue Investigation'
  }
};

export const GLOSSARY_ENTRIES: Array<{ term: string; definition: string }> = [
  {
    term: 'White Dwarf',
    definition:
      'The super-dense, Earth-sized glowing ember left after a medium-sized star dies. Its gravity is hundreds of thousands of times stronger than Earth’s.'
  },
  {
    term: 'Spectroscopy',
    definition:
      'Splitting starlight into a rainbow spectrum to read its chemical barcode. Each element absorbs specific wavelengths of light.'
  },
  {
    term: 'Absorption Lines',
    definition:
      'Dark or distinct bands at exact wavelengths (measured in nanometers, nm) that tell scientists which elements are present and how abundant they are.'
  },
  {
    term: 'Solar Flare Interference',
    definition:
      'Sudden bursts of magnetic energy and radiation that inject amber static noise and cause instrument readings to drift.'
  },
  {
    term: 'Iron Core / Icy Crust / Rocky Mantle',
    definition:
      'Three major planetary layers: Iron (Fe) signals a metallic core; Oxygen (O) excess signals vaporized water ice; Magnesium (Mg) + Silicon (Si) signal deep silicate mantle rock.'
  }
];

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'step_sliders',
    title: 'Step 1 of 2 — Match the Metal Lines',
    text: 'Drag the 4 Elemental Sliders (Fe, Mg, Si, O) until the bottom model lines match the star’s top spectrum lines. Each dot turns GREEN when locked!',
    highlightTarget: 'sliders'
  },
  {
    id: 'step_deduce',
    title: 'Step 2 of 2 — Identify the Shredded World',
    text: 'Spectrum Locked! Notice how high Iron (Fe) is compared to the other elements. Click the matching Exoplanet Type card to file your report.',
    highlightTarget: 'deduction'
  }
];

export const STAR_CASES: StarCase[] = [
  {
    id: 'wd_01',
    caseNumber: 1,
    catalogName: 'WD 1145-B',
    nickname: 'Cinder Heart',
    distanceLy: 52,
    targetMix: { Fe: 80, Mg: 42, Si: 46, O: 50 },
    initialMix: { Fe: 35, Mg: 42, Si: 20, O: 50 },
    tolerance: 7,
    timeLimitSec: 120,
    flareIntervalSec: 0,
    flareStrength: 0,
    expectedCategory: 'iron_core',
    isTutorial: true,
    introConceptId: 'white_dwarf_intro',
    clueBrief: 'Guided Case: Adjust Fe and Si (and verify Mg & O) to align the absorption lines.',
    geochemistryReport:
      'Strong Iron (80%) paired with balanced Silicon and Magnesium proves this shredded world had a dense, Earth-like metallic iron core.',
    realWorldConnection:
      'Just like Earth, rocky exoplanets separate into a heavy iron core and silicate mantle while molten—a process called planetary differentiation.'
  },
  {
    id: 'wd_02',
    caseNumber: 2,
    catalogName: 'GD 362-A',
    nickname: 'Glacial Shards',
    distanceLy: 84,
    targetMix: { Fe: 18, Mg: 24, Si: 26, O: 88 },
    initialMix: { Fe: 50, Mg: 50, Si: 50, O: 35 },
    tolerance: 7,
    timeLimitSec: 95,
    flareIntervalSec: 22,
    flareStrength: 14,
    expectedCategory: 'icy_crust',
    introConceptId: 'solar_flare_intro',
    clueBrief: 'Watch for amber Solar Flares! Lock all 4 metal lines before the stellar wind peaks.',
    geochemistryReport:
      'Massive excess Oxygen (88%) with low Iron and Silicon reveals a vaporized water-rich icy crust—like an alien ocean moon or giant comet!',
    realWorldConnection:
      'When icy worlds fall toward a white dwarf, water (H₂O) breaks apart: light hydrogen blends into the star, while extra oxygen stays behind as a forensic clue.'
  },
  {
    id: 'wd_03',
    caseNumber: 3,
    catalogName: 'G 29-38X',
    nickname: 'Olivine Forge',
    distanceLy: 57,
    targetMix: { Fe: 26, Mg: 84, Si: 76, O: 52 },
    initialMix: { Fe: 60, Mg: 30, Si: 30, O: 70 },
    tolerance: 6,
    timeLimitSec: 90,
    flareIntervalSec: 20,
    flareStrength: 16,
    expectedCategory: 'exotic_mantle',
    introConceptId: 'mantle_chemistry_intro',
    clueBrief: 'Unusual green-gold mineral lines detected. Watch for flare drift on your sliders.',
    geochemistryReport:
      'Sky-high Magnesium (84%) and Silicon (76%) with low Iron points to an exotic silicate-rich rocky mantle, packed with minerals like olivine and pyroxene.',
    realWorldConnection:
      'Some polluted white dwarfs show rock mixes that do not exist anywhere in our Solar System—proof that alien planets can form exotic geological crusts.'
  },
  {
    id: 'wd_04',
    caseNumber: 4,
    catalogName: 'WD 0446-C',
    nickname: 'Shattered Super-Earth',
    distanceLy: 118,
    targetMix: { Fe: 88, Mg: 36, Si: 50, O: 42 },
    initialMix: { Fe: 25, Mg: 75, Si: 20, O: 80 },
    tolerance: 6,
    timeLimitSec: 85,
    flareIntervalSec: 17,
    flareStrength: 18,
    expectedCategory: 'iron_core',
    clueBrief: 'High-gravity debris ring with frequent solar flares. Precision tolerance ±6%.',
    geochemistryReport:
      'Extreme Iron abundance (88%) reveals the stripped metallic core of a shattered super-Earth whose outer rocky layers were torn away first.',
    realWorldConnection:
      'Mercury in our own Solar System has an oversized iron core, likely because a giant impact stripped away much of its rocky mantle billions of years ago.'
  },
  {
    id: 'wd_05',
    caseNumber: 5,
    catalogName: 'PG 1225-D',
    nickname: 'Comet Graveyard',
    distanceLy: 142,
    targetMix: { Fe: 14, Mg: 18, Si: 28, O: 92 },
    initialMix: { Fe: 70, Mg: 65, Si: 60, O: 20 },
    tolerance: 5,
    timeLimitSec: 80,
    flareIntervalSec: 15,
    flareStrength: 20,
    expectedCategory: 'icy_crust',
    clueBrief: 'Volatile debris stream! Tight ±5% tolerance under strong stellar wind pressure.',
    geochemistryReport:
      'Overwhelming Oxygen (92%) with trace metals confirms a water-rich icy world from the outer frost line spiraled inward and evaporated.',
    realWorldConnection:
      'Discovering icy debris on dead stars tells scientists that water—a key ingredient for life—is common around stars across the Milky Way.'
  },
  {
    id: 'wd_06',
    caseNumber: 6,
    catalogName: 'SDSS J1043-E',
    nickname: 'Magma Mantle Titan',
    distanceLy: 205,
    targetMix: { Fe: 30, Mg: 88, Si: 82, O: 46 },
    initialMix: { Fe: 80, Mg: 20, Si: 25, O: 85 },
    tolerance: 5,
    timeLimitSec: 75,
    flareIntervalSec: 13,
    flareStrength: 22,
    expectedCategory: 'exotic_mantle',
    clueBrief: 'Final Forensic Challenge: Intense flare storm & ±5% precision spectrum calibration!',
    geochemistryReport:
      'Peak Magnesium (88%) and Silicon (82%) reveal a deeply fractured exotic rocky mantle, completing your six-star exo-geochemistry survey!',
    realWorldConnection:
      'Modern astronomy surveys track hundreds of polluted white dwarfs to map how planetary systems evolve even billions of years after their host stars die.'
  }
];
