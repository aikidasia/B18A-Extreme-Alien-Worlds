import type { EducationalPopup, SpectralClass, SpectralMeta, TutorialStep } from './types';

export const SPECTRAL_INFO: Record<SpectralClass, SpectralMeta> = {
  planet: {
    id: 'planet',
    label: 'Gas Giant Planet',
    shortLabel: 'Gas Giant',
    cloudType: 'Ammonia & Water Ice Bands',
    tempRange: '< 500 K',
    spriteKey: 'body_gas_giant',
    glowColor: 0x38bdf8,
    badgeBg: 'rgba(56, 189, 248, 0.24)',
    badgeBorder: 'rgba(56, 189, 248, 0.65)',
    bodyPixelHeight: 383,
    originY: (124 + 383 / 2) / 512,
  },
  L: {
    id: 'L',
    label: 'L-Type Brown Dwarf',
    shortLabel: 'L-Dwarf (Iron Clouds)',
    cloudType: 'Molten Iron & Silicate Dust Clouds',
    tempRange: '1300 – 2200 K',
    spriteKey: 'body_l_dwarf',
    glowColor: 0xf97316,
    badgeBg: 'rgba(249, 115, 22, 0.28)',
    badgeBorder: 'rgba(251, 146, 60, 0.72)',
    bodyPixelHeight: 384,
    originY: (124 + 384 / 2) / 512,
  },
  T: {
    id: 'T',
    label: 'T-Type Brown Dwarf',
    shortLabel: 'T-Dwarf (Methane)',
    cloudType: 'Glowing Magenta Methane Clouds',
    tempRange: '600 – 1299 K',
    spriteKey: 'body_t_dwarf',
    glowColor: 0xe843c8,
    badgeBg: 'rgba(232, 67, 200, 0.30)',
    badgeBorder: 'rgba(244, 114, 182, 0.78)',
    bodyPixelHeight: 365,
    originY: (133 + 365 / 2) / 512,
  },
  Y: {
    id: 'Y',
    label: 'Y-Type Brown Dwarf',
    shortLabel: 'Y-Dwarf (Ultra-Cool)',
    cloudType: 'Icy Ammonia & Water Clouds',
    tempRange: '< 600 K',
    spriteKey: 'body_y_dwarf',
    glowColor: 0x818cf8,
    badgeBg: 'rgba(99, 102, 241, 0.30)',
    badgeBorder: 'rgba(129, 140, 248, 0.75)',
    bodyPixelHeight: 362,
    originY: (134 + 362 / 2) / 512,
  },
  M: {
    id: 'M',
    label: 'True Star (Red Dwarf)',
    shortLabel: 'M-Star (H-Fusion)',
    cloudType: 'Blazing Hydrogen Plasma Corona',
    tempRange: '2600 – 3400 K',
    spriteKey: 'body_red_dwarf',
    glowColor: 0xfef08a,
    badgeBg: 'rgba(245, 158, 11, 0.32)',
    badgeBorder: 'rgba(253, 224, 71, 0.82)',
    bodyPixelHeight: 333,
    originY: (149 + 333 / 2) / 512,
  },
};

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: 'Welcome to the Substellar Scale!',
    body: 'You are an astrophysicist exploring the cosmic gap between giant planets and tiny stars. Right now your world is 1 MJ (1 Jupiter Mass) — a calm Gas Giant.',
  },
  {
    title: 'Pack Mass onto the Balance Fulcrum',
    body: 'Use +1 MJ, +5 MJ, or +10 MJ (or keys 1, 2, 3) to pack gas onto your world. Reach 13 MJ to crush the core hard enough to ignite heavy-hydrogen (Deuterium) fusion!',
    touchBody: 'Tap +1 MJ, +5 MJ, or +10 MJ below to pack gas onto your world. Reach 13 MJ to crush the core hard enough to ignite heavy-hydrogen (Deuterium) fusion!',
  },
  {
    title: 'Keep Core Equilibrium & Explore',
    body: 'Watch the Balance Scale tilt! Keep the core balanced in the glowing fusion zone, sort isotopes, shield against stellar flares, and cool your dwarf to tour L, T, and Y clouds — or push to 80 MJ to ignite a True Star!',
  },
];

export const EDU_POPUPS: Record<string, EducationalPopup> = {
  deuterium_13mj: {
    id: 'deuterium_13mj',
    eyebrow: '13 MJ Threshold Crossed!',
    title: 'Brown Dwarf Born — Deuterium Fusion!',
    body: 'At 13 Jupiter masses, gravity squeezes the core hard enough to fuse Deuterium (heavy hydrogen). It is not heavy enough for full star-power yet, so it becomes a glowing Brown Dwarf! Use the Isotope Sorter to Feed D (magenta) into the core and Divert H (cyan) away.',
    vocabTerm: 'Deuterium (Heavy Hydrogen)',
    vocabDef: 'A rare, slightly heavier cousin of normal hydrogen that has one proton plus one neutron. It fuses at lower temperatures than regular hydrogen!',
  },
  radiation_flare: {
    id: 'radiation_flare',
    eyebrow: 'Incoming Cosmic Hazard',
    title: 'Stellar Radiation Flare Detected!',
    body: 'Nearby stars sometimes blast waves of radiation toward young brown dwarfs. Angle your Magnetic Shield (Left, Top, or Right — or keys A / W / D) toward the glowing warning arc before the flare hits to protect your core stability!',
    vocabTerm: 'Magnetosphere',
    vocabDef: 'An invisible magnetic bubble around a planet or brown dwarf that deflects harmful high-energy particles from space.',
  },
  class_l: {
    id: 'class_l',
    eyebrow: 'Spectral Class Logged: L',
    title: 'L-Type Brown Dwarf — Iron & Silicate Rain',
    body: 'Young, warm brown dwarfs (1300–2200 K) are hot enough to vaporize rock and metal into swirling clouds of liquid iron and silicate dust! Look at those glowing bronze-crimson atmospheric rifts.',
    vocabTerm: 'Spectral Class',
    vocabDef: 'A letter code (like L, T, or Y) astronomers use to sort stars and brown dwarfs by their surface temperature and cloud chemistry.',
  },
  class_t: {
    id: 'class_t',
    eyebrow: 'Spectral Class Logged: T',
    title: 'T-Type Brown Dwarf — Glowing Methane Clouds',
    body: 'As a brown dwarf cools between 600 K and 1300 K, methane gas forms in its atmosphere. Methane absorbs red light and leaves a moody, glowing magenta-and-indigo appearance!',
    vocabTerm: 'Equilibrium',
    vocabDef: 'A steady balance where inward gravity matches outward thermal pressure, keeping a substellar core stable instead of overheating.',
  },
  class_y: {
    id: 'class_y',
    eyebrow: 'Spectral Class Logged: Y',
    title: 'Y-Type Brown Dwarf — Ultra-Cool Failed Star',
    body: 'Once Deuterium runs out, brown dwarfs cool below 600 K into Y-dwarfs with frosty ammonia clouds. Some are as cool as a cozy living room, quietly drifting through space for billions of years!',
    vocabTerm: 'Radiative Cooling',
    vocabDef: 'The slow process of a brown dwarf radiating its leftover heat into space after its brief deuterium fuel runs dry.',
  },
  hydrogen_80mj: {
    id: 'hydrogen_80mj',
    eyebrow: '80 MJ Threshold Crossed!',
    title: 'Hydrogen Ignition — A True Star Is Born!',
    body: 'Packing 80 Jupiters together finally creates enough core pressure to fuse ordinary Hydrogen-1! Your failed star has crossed the stellar boundary into a blazing Red Dwarf star that can shine for trillions of years. Now even H isotopes fuel your core!',
    vocabTerm: 'Hydrogen Fusion',
    vocabDef: 'The nuclear powerhouse of true stars: squeezing regular hydrogen atoms into helium, releasing steady light and heat for billions of years.',
  },
};

export const GLOSSARY_TERMS: Array<{ term: string; def: string }> = [
  {
    term: 'Jupiter Mass (MJ)',
    def: 'A cosmic measuring unit equal to the mass of the planet Jupiter (about 318 Earths). Astronomers use MJ to weigh giant planets and brown dwarfs.',
  },
  {
    term: 'Brown Dwarf ("Failed Star")',
    def: 'A cosmic object between 13 and 80 MJ—too big to be a normal planet, yet too small to sustain regular hydrogen fusion like our Sun.',
  },
  {
    term: 'Deuterium (D / Heavy Hydrogen)',
    def: 'A heavier form of hydrogen with an extra neutron. Brown dwarfs briefly fuse deuterium early in life, glowing magenta before slowly cooling.',
  },
  {
    term: 'Core Equilibrium',
    def: 'The delicate tug-of-war between inward gravity and outward heat pressure. Keeping the balance scale level keeps the core healthy.',
  },
  {
    term: 'Spectral Classes (L, T, Y)',
    def: 'Temperature categories for brown dwarfs as they cool: warm L-dwarfs (iron/silicate clouds), magenta T-dwarfs (methane clouds), and frosty Y-dwarfs (ammonia clouds).',
  },
  {
    term: 'Hydrogen Ignition (80 MJ)',
    def: 'The magic mass line (~80 Jupiters) where core pressure becomes intense enough to fuse ordinary hydrogen and ignite a true star.',
  },
];
