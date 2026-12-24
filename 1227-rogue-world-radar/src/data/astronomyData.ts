import type {
  BinaryPairData,
  InstrumentConfig,
  PopupConceptId,
  SectorConfig,
  VocabEntry,
} from '../types';

export const VOCABULARY: Record<string, VocabEntry> = {
  infrared: {
    term: 'Infrared Light',
    definition:
      'A kind of invisible heat light that shines right through thick space dust! Space telescopes use infrared cameras to spot warm baby planets hiding inside nebulae.',
  },
  binary_rogue: {
    term: 'Binary Rogue Worlds',
    definition:
      'Two giant, Jupiter-sized planets orbiting each other while drifting freely through space with no parent star at all.',
  },
  jupiter_mass: {
    term: 'Jupiter Mass (M_J)',
    definition:
      'A unit astronomers use to weigh giant planets. 1 M_J equals the mass of Jupiter, the largest planet in our Solar System.',
  },
  mass_ratio: {
    term: 'Mass Ratio (M₂ / M₁)',
    definition:
      'Compares the smaller partner to the larger partner. Closer to 1.0 means they are nearly twins (common in Cloud Fragmentation); a lower number means one is much heavier than the other (common in Planetary Scattering).',
  },
  binary_separation: {
    term: 'Binary Separation (AU)',
    definition:
      'The distance between the two worlds measured in Astronomical Units (1 AU is the distance from Earth to the Sun). Wide pairs (>100 AU) often formed from collapsing gas; tighter pairs (<100 AU) are more likely ejected planets.',
  },
  eccentricity: {
    term: 'Orbital Eccentricity',
    definition:
      'Measures how stretched out an orbit is. A low number (0.1–0.25) is nearly a calm circle; a high number (0.50+) is a stretched oval caused by a dramatic gravitational kick.',
  },
  spectroscopy: {
    term: 'Spectroscopy',
    definition:
      'Splitting light into a rainbow-like bar code! Every chemical gas absorbs its own colors, letting astronomers read what a planet’s atmosphere is made of from trillions of miles away.',
  },
  cloud_fragmentation: {
    term: 'Cloud Fragmentation',
    definition:
      'The "tiny star" theory: a giant cloud of nebula gas collapses directly into two free-floating worlds side by side, leaving wider orbits, matched masses, and mostly primordial hydrogen/methane gas.',
  },
  planetary_scattering: {
    term: 'Planetary-System Scattering',
    definition:
      'The "cosmic slingshot" theory: giant planets form in a disk around a young star, then a close gravitational encounter flings a pair out into deep space together—often with tighter, stretched orbits and extra heavy elements.',
  },
  volatile_anomaly: {
    term: 'Rare Volatile Gases',
    definition:
      'Unusual chemical vapors like phosphine, hydrogen sulfide, or glowing silicate clouds that hint at active storms or unusual chemistry in a rogue world’s atmosphere.',
  },
  data_distortion: {
    term: 'Data Distortion',
    definition:
      'Thick clouds of cosmic dust scatter infrared signals and add noisy static to your telescope’s receiver, making it harder to keep a clean signal lock.',
  },
  stellar_nursery: {
    term: 'Stellar Nursery',
    definition:
      'A dense region of gas and dust—like the Orion Nebula—where thousands of brand-new stars and rogue worlds are being born right now.',
  },
};

export const SECTORS: SectorConfig[] = [
  {
    id: 'trapezium_core',
    name: 'Trapezium Core',
    subtitle: 'Bright Central Nursery',
    description:
      'The glowing heart of the Orion Nebula where bright infrared rogue world pairs stand out clearly between gentle dust filaments.',
    unlockCost: 0,
    dustCount: 6,
    dustSpeed: 22,
    tintHex: 0xffffff,
  },
  {
    id: 'molecular_edge',
    name: 'Molecular Cloud Edge',
    subtitle: 'Dense Dust & Faint Thermal Pairs',
    description:
      'Richer dust pillars hide cooler, dimmer rogue pairs. Publish your first paper to earn telescope time in this sector.',
    paperTitle: 'Paper I: Mass Ratios of Free-Floating Orion Binaries',
    unlockCost: 180,
    dustCount: 9,
    dustSpeed: 30,
    tintHex: 0xf4d8ff,
  },
  {
    id: 'protostellar_disks',
    name: 'Protostellar Disks',
    subtitle: 'Young Star Systems & Ejection Zones',
    description:
      'Crowded newborn star systems where gravitational slingshots frequently scatter planet pairs and stir rare volatile clouds.',
    paperTitle: 'Paper II: Ejection vs. Fragmentation in Orion Nurseries',
    unlockCost: 320,
    dustCount: 11,
    dustSpeed: 38,
    tintHex: 0xffe4d0,
  },
];

export const INSTRUMENTS: InstrumentConfig[] = [
  {
    id: 'spectroscopic_filter',
    name: 'Spectroscopic Filters',
    shortLabel: 'Filter',
    cost: 120,
    description:
      'Precision infrared band-pass filters that cut through cosmic dust noise 2.5× faster and protect your signal lock.',
    popupId: 'instrument_filter',
  },
  {
    id: 'heat_map',
    name: 'Stellar Nursery Heat Map',
    shortLabel: 'Heat Map',
    cost: 180,
    description:
      'Overlays a thermal glow map that reveals faint, cool binary rogue world signatures hiding across the nebula.',
    popupId: 'instrument_heatmap',
  },
  {
    id: 'trajectory_tracer',
    name: 'Orbital Trajectory Tracers',
    shortLabel: 'Trajectories',
    cost: 240,
    description:
      'Plots past & future binary motion arcs on the radar and awards +25% bonus Research Data on accurate analyses.',
    popupId: 'instrument_tracer',
  },
];

export const BINARY_PAIRS: BinaryPairData[] = [
  // SECTOR 1: TRAPEZIUM CORE
  {
    id: 'tc-01',
    designation: 'ORION-JMB-01 A/B',
    sectorId: 'trapezium_core',
    nx: 0.30,
    ny: 0.36,
    targetWavelength: 2.4,
    visualRadius: 26,
    massPrimaryMj: 4.4,
    massSecondaryMj: 3.9,
    separationAU: 215,
    eccentricity: 0.16,
    metallicityNote: 'Primordial Nebula Gas',
    gases: [
      { name: 'Water Vapor', formula: 'H₂O', percent: 44, color: '#6de8d8' },
      { name: 'Methane', formula: 'CH₄', percent: 34, color: '#f6c970' },
      { name: 'Ammonia', formula: 'NH₃', percent: 16, color: '#f274a8' },
      { name: 'Carbon Monoxide', formula: 'CO', percent: 6, color: '#b78cff' },
    ],
    anomalyBonus: 0,
    origin: 'fragmentation',
    explanation:
      'Spot on! A wide 215 AU separation, nearly twin masses (0.89 ratio), and calm circular motion are classic clues of Star-Like Cloud Fragmentation—both worlds condensed directly from the same gas cloud.',
    baseReward: 85,
  },
  {
    id: 'tc-02',
    designation: 'ORION-JMB-02 A/B',
    sectorId: 'trapezium_core',
    nx: 0.72,
    ny: 0.34,
    targetWavelength: 3.6,
    visualRadius: 19,
    massPrimaryMj: 6.2,
    massSecondaryMj: 2.1,
    separationAU: 48,
    eccentricity: 0.64,
    metallicityNote: 'Heavy-Element Enriched',
    gases: [
      { name: 'Methane', formula: 'CH₄', percent: 38, color: '#f6c970' },
      { name: 'Water Vapor', formula: 'H₂O', percent: 29, color: '#6de8d8' },
      { name: 'Carbon Monoxide', formula: 'CO', percent: 21, color: '#b78cff' },
      { name: 'Phosphine', formula: 'PH₃', percent: 12, color: '#72e8a8', isRareAnomaly: true },
    ],
    anomalyName: 'Deep-Storm Phosphine (PH₃)',
    anomalyBonus: 45,
    origin: 'scattering',
    explanation:
      'Great deduction! Tight 48 AU spacing, an unequal mass ratio (0.34), stretched 0.64 eccentricity, and heavy-element enrichment point strongly to Planetary-System Scattering.',
    baseReward: 95,
  },
  {
    id: 'tc-03',
    designation: 'ORION-JMB-03 A/B',
    sectorId: 'trapezium_core',
    nx: 0.68,
    ny: 0.72,
    targetWavelength: 1.75,
    visualRadius: 27,
    massPrimaryMj: 3.2,
    massSecondaryMj: 2.7,
    separationAU: 185,
    eccentricity: 0.21,
    metallicityNote: 'Primordial Nebula Gas',
    gases: [
      { name: 'Water Vapor', formula: 'H₂O', percent: 46, color: '#6de8d8' },
      { name: 'Methane', formula: 'CH₄', percent: 31, color: '#f6c970' },
      { name: 'Ammonia', formula: 'NH₃', percent: 18, color: '#f274a8' },
      { name: 'Carbon Monoxide', formula: 'CO', percent: 5, color: '#b78cff' },
    ],
    anomalyBonus: 0,
    origin: 'fragmentation',
    explanation:
      'Confirmed! Their wide 185 AU binary separation and closely matched masses (0.84 ratio) mirror how tiny binary stars form from fragmenting nebula filaments.',
    baseReward: 90,
  },
  {
    id: 'tc-04',
    designation: 'ORION-JMB-04 A/B',
    sectorId: 'trapezium_core',
    nx: 0.28,
    ny: 0.74,
    targetWavelength: 4.25,
    visualRadius: 18,
    massPrimaryMj: 5.5,
    massSecondaryMj: 2.4,
    separationAU: 62,
    eccentricity: 0.58,
    metallicityNote: 'Disk-Enriched Metals',
    gases: [
      { name: 'Carbon Monoxide', formula: 'CO', percent: 33, color: '#b78cff' },
      { name: 'Water Vapor', formula: 'H₂O', percent: 31, color: '#6de8d8' },
      { name: 'Methane', formula: 'CH₄', percent: 26, color: '#f6c970' },
      { name: 'Ammonia', formula: 'NH₃', percent: 10, color: '#f274a8' },
    ],
    anomalyBonus: 0,
    origin: 'scattering',
    explanation:
      'Accurate analysis! Unequal masses (0.44 ratio), high carbon monoxide metallicity, and a compact, eccentric 62 AU orbit indicate a gravitational slingshot ejection.',
    baseReward: 95,
  },

  // SECTOR 2: MOLECULAR CLOUD EDGE
  {
    id: 'me-01',
    designation: 'ORION-EDGE-05 A/B',
    sectorId: 'molecular_edge',
    nx: 0.24,
    ny: 0.30,
    targetWavelength: 2.95,
    visualRadius: 28,
    massPrimaryMj: 2.8,
    massSecondaryMj: 2.5,
    separationAU: 260,
    eccentricity: 0.14,
    metallicityNote: 'Primordial Nebula Gas',
    gases: [
      { name: 'Water Vapor', formula: 'H₂O', percent: 42, color: '#6de8d8' },
      { name: 'Methane', formula: 'CH₄', percent: 35, color: '#f6c970' },
      { name: 'Ammonia', formula: 'NH₃', percent: 14, color: '#f274a8' },
      { name: 'Hydrogen Sulfide', formula: 'H₂S', percent: 9, color: '#72e8a8', isRareAnomaly: true },
    ],
    anomalyName: 'Trace Hydrogen Sulfide (H₂S)',
    anomalyBonus: 55,
    origin: 'fragmentation',
    explanation:
      'Excellent work! At 260 AU apart with nearly identical masses (0.89 ratio), this pair almost certainly collapsed gently out of the molecular cloud edge.',
    baseReward: 110,
  },
  {
    id: 'me-02',
    designation: 'ORION-EDGE-06 A/B',
    sectorId: 'molecular_edge',
    nx: 0.76,
    ny: 0.28,
    targetWavelength: 4.55,
    visualRadius: 18,
    massPrimaryMj: 7.4,
    massSecondaryMj: 2.6,
    separationAU: 39,
    eccentricity: 0.71,
    metallicityNote: 'Heavy-Element Enriched',
    gases: [
      { name: 'Carbon Monoxide', formula: 'CO', percent: 37, color: '#b78cff' },
      { name: 'Methane', formula: 'CH₄', percent: 32, color: '#f6c970' },
      { name: 'Water Vapor', formula: 'H₂O', percent: 22, color: '#6de8d8' },
      { name: 'Ammonia', formula: 'NH₃', percent: 9, color: '#f274a8' },
    ],
    anomalyBonus: 0,
    isFaintThermal: true,
    origin: 'scattering',
    explanation:
      'Brilliant! Even hiding in the cold cloud edge, its 0.71 eccentricity, tight 39 AU spacing, and heavy carbon monoxide signal reveal a violent planetary scattering event.',
    baseReward: 120,
  },
  {
    id: 'me-03',
    designation: 'ORION-EDGE-07 A/B',
    sectorId: 'molecular_edge',
    nx: 0.54,
    ny: 0.75,
    targetWavelength: 1.55,
    visualRadius: 26,
    massPrimaryMj: 5.1,
    massSecondaryMj: 4.0,
    separationAU: 170,
    eccentricity: 0.22,
    metallicityNote: 'Low-Metallicity Primordial',
    gases: [
      { name: 'Water Vapor', formula: 'H₂O', percent: 48, color: '#6de8d8' },
      { name: 'Methane', formula: 'CH₄', percent: 33, color: '#f6c970' },
      { name: 'Ammonia', formula: 'NH₃', percent: 15, color: '#f274a8' },
      { name: 'Carbon Monoxide', formula: 'CO', percent: 4, color: '#b78cff' },
    ],
    anomalyBonus: 0,
    isFaintThermal: true,
    origin: 'fragmentation',
    explanation:
      'Spot on! Low metallicity, a 0.78 mass ratio, and wide 170 AU orbit strongly match direct Cloud Fragmentation.',
    baseReward: 115,
  },
  {
    id: 'me-04',
    designation: 'ORION-EDGE-08 A/B',
    sectorId: 'molecular_edge',
    nx: 0.26,
    ny: 0.68,
    targetWavelength: 3.30,
    visualRadius: 20,
    massPrimaryMj: 4.9,
    massSecondaryMj: 1.9,
    separationAU: 54,
    eccentricity: 0.62,
    metallicityNote: 'Silicate-Rich Disk Dust',
    gases: [
      { name: 'Methane', formula: 'CH₄', percent: 34, color: '#f6c970' },
      { name: 'Water Vapor', formula: 'H₂O', percent: 28, color: '#6de8d8' },
      { name: 'Carbon Monoxide', formula: 'CO', percent: 24, color: '#b78cff' },
      { name: 'Silicate Clouds', formula: 'SiO₂', percent: 14, color: '#72e8a8', isRareAnomaly: true },
    ],
    anomalyName: 'Glowing Silicate Clouds (SiO₂)',
    anomalyBonus: 60,
    origin: 'scattering',
    explanation:
      'Great catch! Rocky silicate cloud dust, unequal masses (0.39 ratio), and a tight 54 AU stretched orbit are signatures of planets born in a dusty disk and scattered out.',
    baseReward: 120,
  },

  // SECTOR 3: PROTOSTELLAR DISKS
  {
    id: 'pd-01',
    designation: 'ORION-DISK-09 A/B',
    sectorId: 'protostellar_disks',
    nx: 0.25,
    ny: 0.28,
    targetWavelength: 4.10,
    visualRadius: 17,
    massPrimaryMj: 8.1,
    massSecondaryMj: 2.3,
    separationAU: 32,
    eccentricity: 0.74,
    metallicityNote: 'High-Metallicity Core',
    gases: [
      { name: 'Carbon Monoxide', formula: 'CO', percent: 36, color: '#b78cff' },
      { name: 'Water Vapor', formula: 'H₂O', percent: 27, color: '#6de8d8' },
      { name: 'Methane', formula: 'CH₄', percent: 24, color: '#f6c970' },
      { name: 'Phosphine', formula: 'PH₃', percent: 13, color: '#72e8a8', isRareAnomaly: true },
    ],
    anomalyName: 'Upwelling Phosphine (PH₃)',
    anomalyBonus: 70,
    origin: 'scattering',
    explanation:
      'Textbook Planetary Scattering! A super-tight 32 AU separation, dramatic 0.74 eccentricity, and lopsided 0.28 mass ratio show a recent disk ejection.',
    baseReward: 135,
  },
  {
    id: 'pd-02',
    designation: 'ORION-DISK-10 A/B',
    sectorId: 'protostellar_disks',
    nx: 0.75,
    ny: 0.30,
    targetWavelength: 2.05,
    visualRadius: 27,
    massPrimaryMj: 3.6,
    massSecondaryMj: 3.1,
    separationAU: 230,
    eccentricity: 0.19,
    metallicityNote: 'Primordial Nebula Gas',
    gases: [
      { name: 'Water Vapor', formula: 'H₂O', percent: 45, color: '#6de8d8' },
      { name: 'Methane', formula: 'CH₄', percent: 34, color: '#f6c970' },
      { name: 'Ammonia', formula: 'NH₃', percent: 16, color: '#f274a8' },
      { name: 'Carbon Monoxide', formula: 'CO', percent: 5, color: '#b78cff' },
    ],
    anomalyBonus: 0,
    isFaintThermal: true,
    origin: 'fragmentation',
    explanation:
      'Right on! Even near protostellar disks, some pairs still form via Cloud Fragmentation—shown here by the wide 230 AU separation and 0.86 twin-like mass ratio.',
    baseReward: 130,
  },
  {
    id: 'pd-03',
    designation: 'ORION-DISK-11 A/B',
    sectorId: 'protostellar_disks',
    nx: 0.72,
    ny: 0.74,
    targetWavelength: 3.85,
    visualRadius: 19,
    massPrimaryMj: 6.8,
    massSecondaryMj: 2.9,
    separationAU: 44,
    eccentricity: 0.67,
    metallicityNote: 'Heavy-Element Enriched',
    gases: [
      { name: 'Methane', formula: 'CH₄', percent: 32, color: '#f6c970' },
      { name: 'Carbon Monoxide', formula: 'CO', percent: 31, color: '#b78cff' },
      { name: 'Water Vapor', formula: 'H₂O', percent: 25, color: '#6de8d8' },
      { name: 'Silicate Clouds', formula: 'SiO₂', percent: 12, color: '#72e8a8', isRareAnomaly: true },
    ],
    anomalyName: 'Warm Silicate Clouds (SiO₂)',
    anomalyBonus: 70,
    isFaintThermal: true,
    origin: 'scattering',
    explanation:
      'Confirmed! Tight 44 AU spacing, silicate disk dust, and unequal masses (0.43 ratio) reveal two gas giants flung free from a crowded young star system.',
    baseReward: 140,
  },
  {
    id: 'pd-04',
    designation: 'ORION-DISK-12 A/B',
    sectorId: 'protostellar_disks',
    nx: 0.28,
    ny: 0.74,
    targetWavelength: 1.45,
    visualRadius: 28,
    massPrimaryMj: 4.8,
    massSecondaryMj: 4.1,
    separationAU: 245,
    eccentricity: 0.15,
    metallicityNote: 'Primordial Nebula Gas',
    gases: [
      { name: 'Water Vapor', formula: 'H₂O', percent: 44, color: '#6de8d8' },
      { name: 'Methane', formula: 'CH₄', percent: 33, color: '#f6c970' },
      { name: 'Ammonia', formula: 'NH₃', percent: 13, color: '#f274a8' },
      { name: 'Hydrogen Sulfide', formula: 'H₂S', percent: 10, color: '#72e8a8', isRareAnomaly: true },
    ],
    anomalyName: 'Deep Hydrogen Sulfide (H₂S)',
    anomalyBonus: 65,
    origin: 'fragmentation',
    explanation:
      'Outstanding astronomy! Wide 245 AU separation, calm 0.15 orbit, and nearly equal masses (0.85 ratio) confirm Cloud Fragmentation—plus you logged a rare H₂S anomaly!',
    baseReward: 140,
  },
];

export const POPUP_CONCEPTS: Record<
  PopupConceptId,
  { title: string; html: string }
> = {
  dust_distortion: {
    title: 'Cosmic Dust & Data Distortion',
    html: `Your probe just entered a drifting <span class="vocab-term" data-term="data_distortion">cosmic dust cloud</span>! Dense dust scatters <span class="vocab-term" data-term="infrared">infrared</span> light, adding static noise that weakens your signal lock. Steer around thick clouds—or unlock <strong>Spectroscopic Filters</strong> in the Lab to cut right through the noise!`,
  },
  anomaly_bonus: {
    title: 'Atmospheric Anomaly Bonus!',
    html: `Your <span class="vocab-term" data-term="spectroscopy">spectroscopy</span> scan detected <span class="vocab-term" data-term="volatile_anomaly">rare volatile gases</span> in this binary pair’s clouds! Logging rare gases earns bonus Research Data and helps astronomers understand weather on rogue worlds.`,
  },
  publish_ready: {
    title: 'Ready to Publish & Upgrade!',
    html: `You have collected enough Research Data to unlock a new astronomical instrument or publish a paper in <strong>Lab &amp; Sectors</strong>! Real astronomers publish findings to earn telescope time in deeper parts of the <span class="vocab-term" data-term="stellar_nursery">Orion Nebula</span>.`,
  },
  instrument_filter: {
    title: 'Spectroscopic Filters Online',
    html: `Your new <strong>Spectroscopic Filters</strong> isolate clean infrared bands, slashing dust static penalties by 60% and recovering signal lock 2.5× faster. Toggle them anytime from the top bar!`,
  },
  instrument_heatmap: {
    title: 'Stellar Nursery Heat Map Online',
    html: `Activate the <strong>Heat Map</strong> button in the top bar to reveal faint thermal halos around cool, hidden <span class="vocab-term" data-term="binary_rogue">binary rogue worlds</span> that are otherwise nearly invisible until you fly right up to them.`,
  },
  instrument_tracer: {
    title: 'Orbital Trajectory Tracers Online',
    html: `With <strong>Trajectories</strong> toggled on, your radar projects each pair’s orbital path—making it easy to spot calm wide circles (<span class="vocab-term" data-term="cloud_fragmentation">Cloud Fragmentation</span>) versus tight stretched ovals (<span class="vocab-term" data-term="planetary_scattering">Planetary Scattering</span>)—and grants +25% bonus Research Data!`,
  },
};

export interface TutorialStepDef {
  step: number;
  label: string;
  desktopHtml: string;
  touchHtml: string;
}

export const TUTORIAL_STEPS: TutorialStepDef[] = [
  {
    step: 0,
    label: 'Tutorial 1 of 4 — Steer the Probe',
    desktopHtml:
      'Use <strong>WASD / Arrow Keys</strong> or <strong>drag on the radar</strong> to pilot your <span class="vocab-term" data-term="infrared">infrared</span> survey probe toward a glowing binary pair.',
    touchHtml:
      '<strong>Drag anywhere on the radar</strong> to pilot your <span class="vocab-term" data-term="infrared">infrared</span> survey probe toward a glowing binary pair.',
  },
  {
    step: 1,
    label: 'Tutorial 2 of 4 — Approach a Binary Signature',
    desktopHtml:
      'Fly close to a pulsing rose-gold <span class="vocab-term" data-term="binary_rogue">binary rogue world</span> ring while steering clear of dark drifting dust clouds.',
    touchHtml:
      'Fly close to a pulsing rose-gold <span class="vocab-term" data-term="binary_rogue">binary rogue world</span> ring while steering clear of dark drifting dust clouds.',
  },
  {
    step: 2,
    label: 'Tutorial 3 of 4 — Calibrate Wavelength Receiver',
    desktopHtml:
      'Adjust the <strong>Wavelength Slider</strong> (or press <strong>Q / E</strong>) until your golden wave matches the cyan target wave and <strong>Signal Lock</strong> reaches 100%.',
    touchHtml:
      'Slide the <strong>Wavelength Tuner</strong> (or tap <strong>− / +</strong>) until your golden wave matches the cyan target wave and <strong>Signal Lock</strong> hits 100%.',
  },
  {
    step: 3,
    label: 'Tutorial 4 of 4 — Classify the Origin',
    desktopHtml:
      'Inspect the <span class="vocab-term" data-term="mass_ratio">Mass Ratio</span>, <span class="vocab-term" data-term="binary_separation">Separation</span>, and <span class="vocab-term" data-term="spectroscopy">Spectroscopy</span> chart, then pick <strong>Cloud Fragmentation</strong> or <strong>Planetary Scattering</strong>!',
    touchHtml:
      'Tap any teal term for a friendly definition, then compare the metrics and choose <strong>Cloud Fragmentation</strong> or <strong>Planetary Scattering</strong>!',
  },
];
