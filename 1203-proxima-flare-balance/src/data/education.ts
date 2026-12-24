import { ConceptPopup, EraInfo, GlossaryTerm, TutorialStep } from '../types';

export const ERAS: EraInfo[] = [
  {
    index: 0,
    name: 'ERA 1: VIOLENT YOUTH',
    startGyr: 0.0,
    endGyr: 1.0,
    summary: 'Young Proxima Centauri unleashes frequent magnetic plasma storms.',
  },
  {
    index: 1,
    name: 'ERA 2: X-RAY SURGES',
    startGyr: 1.0,
    endGyr: 2.2,
    summary: 'Intense X-ray superflares test your ozone and CO2 atmospheric shield.',
  },
  {
    index: 2,
    name: 'ERA 3: TWILIGHT BLOOM',
    startGyr: 2.2,
    endGyr: 3.5,
    summary: 'Hardy dark-emerald flora colonize the permanent sunset ring, stabilizing oceans.',
  },
  {
    index: 3,
    name: 'ERA 4: ANCIENT EQUILIBRIUM',
    startGyr: 3.5,
    endGyr: 4.5,
    summary: 'Rare Dual Mega-Flares strike—hold your oceans above 25% to reach 4.5 Gyr!',
  },
];

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: 'Welcome to Proxima Centauri b!',
    body: 'You are an astrobiology physicist modeling our closest exoplanet—only 4.24 light-years from Earth! Proxima b orbits in the temperate zone of a Red Dwarf star, where liquid oceans can exist, but superflares threaten to strip away its atmosphere.',
    tip: 'Goal: Survive 4.5 Billion Years (Gyr) while keeping Ocean Retention above the 25% critical line.',
  },
  {
    title: 'Watch the Balance Scale Fulcrum',
    body: 'At the top center, the Balance Scale compares Incoming Flare Force (crimson left pan) against your Planetary Defense (emerald right pan). When Defense outweighs Flare Force, Proxima b deflects radiation and protects its sky.',
    tip: 'If the beam tips crimson toward FLARE, atmospheric gases escape into space and Ocean Retention drops!',
  },
  {
    title: 'Read the Magnetic Spectrometer',
    body: 'Your orbiting probe scans Proxima Centauri’s magnetic waves to warn you before each superflare hits. CME Plasma Waves require strong Magnetic Fields; X-Ray Superflares require thick Ozone & CO2 shielding.',
    tip: 'Watch the spectrometer countdown badge so you can shift power BEFORE the flare arrives!',
  },
  {
    title: 'Balance Your 100% Planetary Budget',
    body: 'Use the three sliders or Quick Preset buttons (Balanced, Max Magnet, Max Ozone, Max Flora) to shift energy across defenses. Between flares, boosting Twilight Flora helps lock and gently restore liquid ocean reserves.',
    tip: 'Keyboard shortcuts: Press 1–4 for quick presets, Space to Pause, and G for the Science Glossary.',
  },
];

export const CONCEPT_POPUPS: Record<string, ConceptPopup> = {
  cme_flare: {
    id: 'cme_flare',
    tag: 'NEW PHENOMENON • CME',
    title: 'Coronal Mass Ejection (CME) Detected!',
    body: 'Proxima Centauri just hurled a huge wave of electrically charged plasma toward Proxima b. Without a strong magnetic field, this stellar wind slams straight into the upper atmosphere and blows air molecules into space.',
    tip: 'Counter-strategy: Slide Magnetic Field up (or tap "Max Magnet") so Proxima b’s cyan magnetosphere bends the charged particles harmlessly around the planet!',
  },
  xray_flare: {
    id: 'xray_flare',
    tag: 'NEW PHENOMENON • X-RAY BURST',
    title: 'X-Ray Superflare Approaching!',
    body: 'Unlike charged plasma, X-rays and Extreme Ultraviolet (EUV) light travel at the speed of light and pass right through magnetic fields! They heat the upper sky and break apart water molecules.',
    tip: 'Counter-strategy: Boost Ozone & CO2 Shielding (or tap "Max Ozone") to absorb high-energy X-rays before they reach the surface oceans.',
  },
  twilight_bloom: {
    id: 'twilight_bloom',
    tag: 'ERA 3 MILESTONE • ASTROBIOLOGY',
    title: 'Twilight-Ring Flora Bloom!',
    body: 'Because Proxima b is tidally locked, one side always faces the star and the other is frozen night. Along the permanent sunset ring (the terminator), hardy photosynthetic flora now thrive in mild temperatures!',
    tip: 'Bonus unlocked: Allocating power to Twilight Flora now restores Ocean Retention faster during calm intervals between flares!',
  },
  dual_megaflare: {
    id: 'dual_megaflare',
    tag: 'ERA 4 CHALLENGE • SUPERFLARE',
    title: 'Dual Mega-Flare Warning!',
    body: 'A giant starspot eruption is combining BOTH a high-energy X-Ray flash and a massive CME plasma wave at the same time. No single shield can block both alone!',
    tip: 'Counter-strategy: Use a strong Balanced mix of Magnetic Field + Ozone & CO2 to hold the Balance Scale steady through the storm.',
  },
};

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: 'Red Dwarf (M-Dwarf Star)',
    definition: 'A small, cool, reddish star much dimmer than our Sun. Red dwarfs live for trillions of years, but they are very active and shoot out frequent superflares.',
  },
  {
    term: 'X-Ray Superflare',
    definition: 'A sudden, massive explosion of high-energy X-ray and ultraviolet light from a star—hundreds to thousands of times stronger than typical flares from our Sun.',
  },
  {
    term: 'Coronal Mass Ejection (CME)',
    definition: 'A giant cloud of hot, electrically charged gas (plasma) blasted into space by a star’s tangled magnetic fields.',
  },
  {
    term: 'Magnetosphere (Magnetic Field)',
    definition: 'An invisible magnetic bubble generated by a planet’s spinning molten core. It acts like a shield that deflects charged stellar wind away from the atmosphere.',
  },
  {
    term: 'Ozone & CO2 Shield',
    definition: 'Protective atmospheric gases. Ozone absorbs harmful UV and X-ray radiation, while CO2 traps gentle warmth so oceans stay liquid instead of freezing.',
  },
  {
    term: 'Terminator (Twilight Ring)',
    definition: 'The permanent sunset border between the blazing sunlit dayside and icy dark nightside on a tidally locked planet—often the most comfortable zone for life!',
  },
  {
    term: 'Tidally Locked',
    definition: 'When a planet orbits so close to its star that gravity locks one side to always face the star, just like Earth’s Moon always shows us the same face.',
  },
  {
    term: 'Magnetic Spectrometer',
    definition: 'A real scientific instrument carried on space probes that measures magnetic field waves and charged particles to forecast incoming space weather.',
  },
];
