import { ConceptPopup, GlossaryEntry, HotspotConfig, WavelengthFilter } from '../types';

export const FILTER_INFO: Record<
  WavelengthFilter,
  {
    id: WavelengthFilter;
    shortLabel: string;
    fullName: string;
    wavelengthRange: string;
    telescope: string;
    accentColor: string;
    description: string;
  }
> = {
  hubble: {
    id: 'hubble',
    shortLabel: 'Hubble Visible',
    fullName: 'Hubble Visible Light',
    wavelengthRange: '0.5 – 0.9 µm',
    telescope: 'Hubble Space Telescope (WFC3)',
    accentColor: '#38bdf8',
    description:
      'Visible light bounces off dense cosmic dust, showing sculptural dark pillars with glowing ultraviolet-lit edges.',
  },
  nircam: {
    id: 'nircam',
    shortLabel: 'JWST Near-IR',
    fullName: 'JWST Near-Infrared (NIRCam)',
    wavelengthRange: '0.9 – 4.4 µm',
    telescope: 'James Webb Space Telescope',
    accentColor: '#f5b841',
    description:
      'Longer near-infrared waves slip past tiny dust grains, unveiling hidden background stars and newborn protostars inside the tips.',
  },
  miri: {
    id: 'miri',
    shortLabel: 'JWST Mid-IR',
    fullName: 'JWST Mid-Infrared (MIRI)',
    wavelengthRange: '7.7 – 15.0 µm',
    telescope: 'James Webb Space Telescope',
    accentColor: '#f47290',
    description:
      'Mid-infrared reveals the soft glow of cool cosmic dust filaments and pinpoints deeply buried baby star cores.',
  },
};

export const PROTOSTAR_HOTSPOTS: HotspotConfig[] = [
  {
    id: 'egg_1_crown',
    name: 'Pillar I Crown (EGG-1)',
    subtitle: 'Evaporating Gaseous Globule',
    nx: 0.675,
    ny: 0.145,
    minYearsToReveal: 0,
    visibleInFilters: ['nircam', 'miri'],
    obscuredHint:
      'Thick opaque dust blocks visible light here! Switch to JWST Near-IR or Mid-IR to peer inside this dense pillar crown.',
    densityLabel: '2.4 × 10⁵ molecules/cm³',
    densityValue: 5.38,
    temperatureK: 1920,
    dominantMolecules: 'H₂, CO, Ionized Fe II',
    wavelengthPeakUm: 2.12,
    jetAngleDeg: -38,
    jetColorHex: 0xff6b4a,
    discoverySummary:
      'A blazing newborn protostar inside an Evaporating Gaseous Globule, launching supersonic Herbig-Haro plasma jets!',
    educationalConceptId: 'herbig_haro',
  },
  {
    id: 'pillar_ii_spire',
    name: 'Pillar II Crimson Spire',
    subtitle: 'Active Protostellar Knot',
    nx: 0.728,
    ny: 0.415,
    minYearsToReveal: 0,
    visibleInFilters: ['nircam', 'miri'],
    obscuredHint:
      'Dense molecular dust hides the core in visible light. Toggle JWST Near-IR to look straight through the curtain.',
    densityLabel: '1.8 × 10⁵ molecules/cm³',
    densityValue: 5.25,
    temperatureK: 1640,
    dominantMolecules: 'H₂, Silicate Dust, CO',
    wavelengthPeakUm: 3.35,
    jetAngleDeg: -22,
    jetColorHex: 0xffb347,
    discoverySummary:
      'Intense gravity has collapsed this pillar tip into a baby star firing luminous twin jets into the surrounding cloud.',
  },
  {
    id: 'pillar_i_ridge',
    name: 'Pillar I Upper Ridge (HH-216)',
    subtitle: 'Bipolar Outflow Source',
    nx: 0.515,
    ny: 0.335,
    minYearsToReveal: 0,
    visibleInFilters: ['nircam', 'miri'],
    obscuredHint:
      'Opaque dust obscures this ridge in Hubble Visible. Use JWST Near-IR or Mid-IR to detect its warm protostar glow.',
    densityLabel: '1.3 × 10⁵ molecules/cm³',
    densityValue: 5.11,
    temperatureK: 1480,
    dominantMolecules: 'H₂, Water Vapor, CO',
    wavelengthPeakUm: 2.4,
    jetAngleDeg: -62,
    jetColorHex: 0xff7b66,
    discoverySummary:
      'A high-velocity Herbig-Haro jet erupts from this compressed ridge, carving bright shock waves in the dark gas.',
  },
  {
    id: 'pillar_iii_spur',
    name: 'Pillar III Outstretched Tip',
    subtitle: 'Young Binary Protostar',
    nx: 0.715,
    ny: 0.655,
    minYearsToReveal: 0,
    visibleInFilters: ['nircam', 'miri'],
    obscuredHint:
      'Switch to JWST Near-IR or Mid-IR to pierce this dark dust finger and measure the hot core inside.',
    densityLabel: '1.6 × 10⁵ molecules/cm³',
    densityValue: 5.2,
    temperatureK: 1750,
    dominantMolecules: 'H₂, PAH Dust, CO',
    wavelengthPeakUm: 4.05,
    jetAngleDeg: 18,
    jetColorHex: 0xf472b6,
    discoverySummary:
      'Twin infant stars orbit inside this fingertip of gas, shooting opposing Herbig-Haro streams into open space.',
  },
  {
    id: 'pillar_ii_deep_miri',
    name: 'Pillar II Deep Cocoon',
    subtitle: 'Deeply Embedded Mid-IR Embryo',
    nx: 0.565,
    ny: 0.615,
    minYearsToReveal: 0,
    visibleInFilters: ['miri'],
    obscuredHint:
      'This protostar is buried too deep even for Near-IR! Switch to JWST Mid-IR (MIRI) to sense its warm dust glow.',
    densityLabel: '4.1 × 10⁵ molecules/cm³',
    densityValue: 5.61,
    temperatureK: 920,
    dominantMolecules: 'Cold Silicates, H₂, CH₃OH',
    wavelengthPeakUm: 11.3,
    jetAngleDeg: -48,
    jetColorHex: 0xfb7185,
    discoverySummary:
      'Still wrapped in a thick blanket of cool dust, this very young protostar shines vividly in Mid-Infrared wavelengths.',
    educationalConceptId: 'miri_dust',
  },
  {
    id: 'pillar_i_eroded_knot',
    name: 'Pillar I Eroded Core',
    subtitle: 'Photoevaporation-Exposed Star',
    nx: 0.425,
    ny: 0.465,
    minYearsToReveal: 35000,
    visibleInFilters: ['nircam', 'miri'],
    obscuredHint:
      'Buried beneath dense outer gas! Advance Time-Lapse Evolution past 35,000 years so UV radiation strips away the outer cloud, then probe in IR.',
    densityLabel: '3.2 × 10⁵ molecules/cm³',
    densityValue: 5.5,
    temperatureK: 2150,
    dominantMolecules: 'Ionized H II, O III, H₂',
    wavelengthPeakUm: 1.87,
    jetAngleDeg: -75,
    jetColorHex: 0x38bdf8,
    discoverySummary:
      'Tens of thousands of years of fierce UV photoevaporation peeled back the pillar, exposing this fierce newborn star!',
  },
  {
    id: 'lower_left_spire',
    name: 'Lower-Left Base Spire',
    subtitle: 'Late-Stage Emerging Knot',
    nx: 0.295,
    ny: 0.705,
    minYearsToReveal: 60000,
    visibleInFilters: ['nircam', 'miri'],
    obscuredHint:
      'Locked inside dense lower-pillar dust. Advance Time-Lapse past 60,000 years to erode the cloud and reveal this hidden protostar in IR.',
    densityLabel: '2.9 × 10⁵ molecules/cm³',
    densityValue: 5.46,
    temperatureK: 1580,
    dominantMolecules: 'H₂, CO, Ionized S II',
    wavelengthPeakUm: 3.6,
    jetAngleDeg: -52,
    jetColorHex: 0xfbbf24,
    discoverySummary:
      'Sculpted free after 60 millennia of UV erosion, this dense knot fires fresh Herbig-Haro sparks into the Eagle Nebula.',
  },
];

export const CONCEPT_POPUPS: Record<string, ConceptPopup> = {
  infrared_light: {
    id: 'infrared_light',
    title: 'Peering Through Cosmic Dust',
    badge: 'OPTICS & LIGHT',
    body: 'Visible light has short waves that bounce off tiny dust grains, making the pillars look solid and dark. Longer infrared waves from the James Webb Space Telescope (JWST) slip right around dust grains—turning opaque clouds translucent!',
    vocabTerm: 'Infrared Light',
    vocabDef:
      'A kind of light with longer waves than human eyes can see. We feel it as warmth, and space telescopes use it to look inside dusty star nurseries.',
  },
  herbig_haro: {
    id: 'herbig_haro',
    title: 'Protostar & Herbig-Haro Jets!',
    badge: 'STAR BIRTH DISCOVERY',
    body: 'You just spotted a newborn protostar! As swirling gas falls onto a baby star, powerful magnetic fields blast supersonic beams of glowing gas outward from its poles. When these jets slam into nearby dust, they light up as bright Herbig-Haro objects.',
    vocabTerm: 'Herbig-Haro Object',
    vocabDef:
      'A glowing patch or jet of gas created when high-speed streams from a newborn star crash into surrounding nebula dust.',
  },
  photoevaporation: {
    id: 'photoevaporation',
    title: 'Sculpted by UV Photoevaporation',
    badge: 'NEBULA EVOLUTION',
    body: 'Above the pillars sit giant, ultra-hot newborn O-stars. Their fierce ultraviolet light heats and strips away the outer layers of the gas clouds—like ocean waves carving sea cliffs. Over 100,000 years, this erosion uncovers dense baby-star knots hidden inside.',
    vocabTerm: 'Photoevaporation',
    vocabDef:
      'The process where intense ultraviolet light from hot nearby stars heats up a gas cloud and slowly blows its outer layers away into space.',
  },
  miri_dust: {
    id: 'miri_dust',
    title: 'Mid-Infrared Dust Glow (MIRI)',
    badge: 'MID-IR SPECTROSCOPY',
    body: 'In Mid-Infrared light, background stars mostly vanish and the cool cosmic dust itself glows in dusty-rose and crimson. This lets astronomers map where the densest dust cocoons are hiding the very youngest baby stars.',
    vocabTerm: 'Spectroscopy',
    vocabDef:
      'Splitting light into its wavelengths—like a cosmic rainbow—to measure a cloud’s temperature, gas density, and chemical ingredients from light-years away.',
  },
};

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    id: 'molecular_cloud',
    term: 'Molecular Cloud',
    pronunciation: 'moh-LEK-yuh-ler klowd',
    category: 'Nebula Physics',
    shortDef: 'A huge, cold cloud of gas and dust in space where new stars are born.',
    detailedDef:
      'The Pillars of Creation are towering columns of cold hydrogen gas (H₂) and microscopic dust grains inside the Eagle Nebula, stretching about 4 to 5 light-years tall.',
    realWorldConnection:
      'Our own Sun and Solar System formed inside a similar molecular cloud about 4.6 billion years ago!',
  },
  {
    id: 'infrared_light',
    term: 'Infrared Light',
    pronunciation: 'IN-fruh-red lyt',
    category: 'Light & Telescopes',
    shortDef: 'Light with longer wavelengths than visible light that can pass through cosmic dust.',
    detailedDef:
      'Because infrared waves are wider than tiny interstellar dust grains, JWST’s NIRCam and MIRI cameras can see hidden stars and warm gas cores that Hubble’s visible camera cannot.',
    realWorldConnection:
      'Firefighters use handheld infrared cameras in the exact same way—to see warm shapes right through thick smoke.',
  },
  {
    id: 'photoevaporation',
    term: 'Photoevaporation',
    pronunciation: 'FOH-toh-ih-vap-uh-RAY-shun',
    category: 'Nebula Physics',
    shortDef: 'Intense starlight heating and eroding away a cloud of gas and dust.',
    detailedDef:
      'Fierce ultraviolet photons from nearby giant stars energize the surface of the pillars, boiling gas off into space while compressing dense tips where new stars can form.',
    realWorldConnection:
      'Just like sunlight evaporates a puddle on a hot sidewalk, UV starlight slowly evaporates entire light-year-long gas clouds.',
  },
  {
    id: 'o_star',
    term: 'O-Type Giant Star',
    pronunciation: 'OH-typ JY-unt star',
    category: 'Star Birth',
    shortDef: 'An extremely hot, massive, blue-white star that pours out fierce ultraviolet light.',
    detailedDef:
      'Located just above the top of the Pillars of Creation, a cluster of young O-stars shines tens of thousands of times brighter than our Sun, sculpting the nebula below.',
    realWorldConnection:
      'O-stars live fast and bright—burning through their fuel in only a few million years compared to our Sun’s 10-billion-year lifespan.',
  },
  {
    id: 'protostar',
    term: 'Protostar',
    pronunciation: 'PROH-toh-star',
    category: 'Star Birth',
    shortDef: 'A baby star still gathering gas and dust from its surrounding cloud.',
    detailedDef:
      'When a dense pocket of gas collapses under its own gravity, its center heats up to thousands of degrees Kelvin. Once it gets hot enough for nuclear fusion, it becomes a full-fledged star.',
    realWorldConnection:
      'Astronomers estimate the baby stars inside the Pillars of Creation are only a few hundred thousand years old—cosmic infants!',
  },
  {
    id: 'herbig_haro',
    term: 'Herbig-Haro Object',
    pronunciation: 'HUR-big HAH-roh',
    category: 'Star Birth',
    shortDef: 'Glowing jets of supersonic gas blasted outward by a newborn protostar.',
    detailedDef:
      'As a baby star spins and pulls in material, it shoots narrow twin beams of hot gas out into space at hundreds of kilometers per second, creating bright crimson and gold shock sparks.',
    realWorldConnection:
      'JWST spotted bright crimson Herbig-Haro waves right along the edges of the second and third Pillars of Creation.',
  },
  {
    id: 'egg',
    term: 'EGG (Evaporating Gaseous Globule)',
    pronunciation: 'ee-VAP-uh-ray-ting GAS-ee-us GLOB-yool',
    category: 'Nebula Physics',
    shortDef: 'A dense, egg-shaped knot of gas at a pillar tip that shields a forming star.',
    detailedDef:
      'Dense knots resist UV erosion longer than the lighter gas around them, emerging as tiny fingertip-like bumps along the edges of the pillars—some hiding baby stars inside.',
    realWorldConnection:
      'Each EGG is roughly the size of our entire Solar System!',
  },
  {
    id: 'spectroscopy',
    term: 'Spectroscopy',
    pronunciation: 'spek-TROS-kuh-pee',
    category: 'Light & Telescopes',
    shortDef: 'Analyzing the wavelengths of light to measure temperature, density, and chemistry.',
    detailedDef:
      'Every gas molecule—like hydrogen (H₂) or carbon monoxide (CO)—glows or absorbs light at signature wavelengths. Reading that spectrum reveals what a nebula is made of without ever visiting it.',
    realWorldConnection:
      'Real astronomers at NASA and ESA use spectrometers on Hubble and JWST to study distant galaxies and exoplanet atmospheres.',
  },
];

export interface TutorialStepConfig {
  id: number;
  title: string;
  instruction: string;
  hint: string;
}

export const TUTORIAL_STEPS: TutorialStepConfig[] = [
  {
    id: 0,
    title: 'Step 1 of 3 — Peer Through the Dust',
    instruction:
      'In Hubble Visible light, thick cosmic dust hides the baby stars inside the pillars. Click "JWST Near-IR" below (or press 2) to look through the dust!',
    hint: 'Toggle the Wavelength Filter to JWST Near-IR',
  },
  {
    id: 1,
    title: 'Step 2 of 3 — Deploy a Spectroscopy Probe',
    instruction:
      'Glowing protostar knots just appeared inside the pillar tips! Click or tap any pulsing golden ring on a pillar tip to scan its density, temperature, and trigger a Herbig-Haro Jet Spark.',
    hint: 'Tap a glowing pillar tip to probe for a protostar',
  },
  {
    id: 2,
    title: 'Step 3 of 3 — Time-Lapse Evolution',
    instruction:
      'Giant O-stars above blast the pillars with ultraviolet light. Press Play or drag the Time-Lapse slider past 35,000 years to watch photoevaporation erode the dust and uncover deeply buried stars!',
    hint: 'Advance Time-Lapse Evolution to watch UV erosion',
  },
];
