import { EduPopup, GlossaryEntry } from './types';

export const TUTORIAL_STEPS: EduPopup[] = [
  {
    id: 'tut-1',
    tag: 'Interactive Tutorial · Step 1 of 4',
    title: 'Welcome to WASP-76b!',
    body:
      'You are an Exoplanet Spectroscopist studying WASP-76b, an ultra-hot giant planet orbiting super close to its star. ' +
      'Its Dayside (left) roasts at 2,400°C—hot enough to turn solid iron into glowing gas! Fierce winds blow that iron vapor across the twilight Evening Terminator into the cooler 1,500°C Nightside (right).',
    vocabTerm: 'Tidally Locked',
    vocabDef:
      'A planet that always shows the exact same face to its star, creating a permanent scorching Dayside and a permanent dark Nightside.',
    isTutorial: true,
    stepIndex: 1,
    totalSteps: 4,
  },
  {
    id: 'tut-2',
    tag: 'Interactive Tutorial · Step 2 of 4',
    title: 'Guide Iron Vapor Across the Terminator',
    body:
      'Move your Spectrograph Probe by dragging or clicking in the sky (or using WASD / Arrow keys). ' +
      'Steer glowing golden iron-vapor clouds into the center Twilight Terminator zone, or press Wind Pulse (Space) to boost them into the crimson Nightside so they condense into molten iron rain!',
    vocabTerm: 'Terminator & Condensation',
    vocabDef:
      'The Terminator is the twilight border between day and night. Condensation happens when hot gas cools down and turns back into liquid droplets—here, literal rain of molten iron!',
    isTutorial: true,
    stepIndex: 2,
    totalSteps: 4,
  },
  {
    id: 'tut-3',
    tag: 'Interactive Tutorial · Step 3 of 4',
    title: 'Catch Disappearing Iron Spectral Lines',
    body:
      'Watch the Absorption Spectra console at the bottom. Every element leaves dark barcode-like lines in starlight. ' +
      'When iron condenses into rain overnight, the Iron (Fe) lines glow and vanish on the MORNING spectrum while Sodium (Na) stays put! Click or tap any glowing disappearing Fe line (or press keys 1–4) to log your discovery and trigger a Resonance Chime.',
    vocabTerm: 'Absorption Spectrum',
    vocabDef:
      'A rainbow of starlight with dark vertical lines where atoms in a planet’s atmosphere absorb specific colors. Missing lines tell scientists which gases rained out of the sky!',
    isTutorial: true,
    stepIndex: 3,
    totalSteps: 4,
  },
  {
    id: 'tut-4',
    tag: 'Interactive Tutorial · Step 4 of 4',
    title: 'Real Observatory Tools: Prisms & Cooling',
    body:
      'As your mission progresses, WASP-76’s star will trigger Peak Solar Flares (drag the Prism slider back to center to re-lock optics) and Thermal Surges (hit Cool Terminator to keep iron condensing). ' +
      'Catch 10 disappearing Fe lines to publish your WASP-76b Discovery Report. Ready to observe?',
    vocabTerm: 'Spectrograph Prism',
    vocabDef:
      'A precision crystal that splits starlight into its component wavelengths so astronomers can identify chemical elements from hundreds of light-years away.',
    isTutorial: true,
    stepIndex: 4,
    totalSteps: 4,
  },
];

export const EVENT_EXPLANATIONS: Record<string, EduPopup> = {
  firstRain: {
    id: 'evt-first-rain',
    tag: 'New Phenomenon Detected',
    title: 'Molten Iron Rainstorm!',
    body:
      'Your vapor cloud cooled below 2,000°C after crossing the Evening Terminator! ' +
      'The gaseous iron is now condensing into liquid molten iron droplets that fall into the deep crimson nightside. Look down at the MORNING spectrum—an Iron (Fe) absorption line is disappearing right now! Click it to record the proof!',
    vocabTerm: 'Condensation Point of Iron',
    vocabDef:
      'Around 1,500°C–1,900°C in WASP-76b’s upper atmosphere, iron gas cools enough to turn into glowing liquid droplets, just like water vapor turns into rain on Earth.',
  },
  solarFlare: {
    id: 'evt-solar-flare',
    tag: 'Space Weather Alert · New System',
    title: 'Peak Solar Flare — Recalibrate Prism!',
    body:
      'The host star WASP-76 just erupted with a burst of high-energy radiation! ' +
      'This electromagnetic surge has shifted your spectrograph’s optical alignment, blurring the absorption lines. Drag the Prism Calibration slider (or press Q / E) until the prism locks back to 0 nm!',
    vocabTerm: 'Optical Wavelength Drift',
    vocabDef:
      'When intense heat or radiation nudges a telescope’s mirrors and prisms by even a hair’s width, spectral lines shift sideways and must be recalibrated.',
  },
  thermalSurge: {
    id: 'evt-thermal-surge',
    tag: 'Atmospheric Event · New System',
    title: 'Thermal Surge Across the Terminator!',
    body:
      'A supersonic heat wave from the 2,400°C dayside is flooding across the Evening Terminator! ' +
      'If the terminator rises above 2,050°C, iron vapor stays gas and refuses to rain. Click the "Cool Terminator" button (or press C) to engage the radiative cooling shunt and bring temperatures back into the iron-rain zone!',
    vocabTerm: 'Thermal Surge',
    vocabDef:
      'A rapid spike in atmospheric temperature caused by violent equatorial jet-stream winds carrying superheated dayside gas toward the nightside.',
  },
  resonanceMilestone: {
    id: 'evt-resonance',
    tag: 'Scientific Milestone',
    title: 'Resonance Chime & Phase Advance!',
    body:
      'Excellent spectroscopy! By comparing Evening versus Morning absorption lines, you confirmed iron is vanishing overnight across WASP-76b’s terminator—just like real astronomers discovered using the ESPRESSO spectrograph in Chile!',
    vocabTerm: 'Transmission Spectroscopy',
    vocabDef:
      'Studying starlight that filters through the thin ring of an exoplanet’s atmosphere as the planet passes in front of its star.',
  },
};

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    term: 'WASP-76b (Ultra-Hot Jupiter)',
    definition:
      'A real gas-giant exoplanet about 640 light-years away in the constellation Pisces. It orbits so close to its star that one year lasts just 1.8 Earth days!',
  },
  {
    term: 'Tidally Locked',
    definition:
      'When a planet’s rotation matches its orbit, one side faces the star forever (permanent scorching Day at ~2,400°C) while the opposite side faces deep space forever (permanent Night at ~1,500°C).',
  },
  {
    term: 'Terminator (Evening & Morning)',
    definition:
      'The glowing twilight boundary separating a planet’s day and night sides. On WASP-76b, ferocious winds carry iron vapor across the Evening Terminator where it cools and rains out before reaching the Morning Terminator.',
  },
  {
    term: 'Absorption Spectrum',
    definition:
      'A rainbow of starlight crossed by dark vertical lines. Each chemical element (like Iron "Fe" or Sodium "Na") absorbs its own unique barcode of wavelengths.',
  },
  {
    term: 'Condensation (Molten Iron Rain)',
    definition:
      'The phase change from gas to liquid as temperature drops. On Earth, water vapor condenses into rain; on WASP-76b, iron vapor condenses into glowing droplets of liquid iron!',
  },
  {
    term: 'Spectrograph Prism',
    definition:
      'An optical instrument component that splits incoming starlight into fine color wavelengths. During solar flares, astronomers recalibrate optics to keep wavelength readings exact.',
  },
  {
    term: 'Thermal Surge',
    definition:
      'A sudden wave of scorching dayside heat surging across the terminator. When temperatures exceed ~2,050°C, iron stays vaporized instead of condensing into rain.',
  },
  {
    term: 'Resonance Chime',
    definition:
      'An acoustic feedback chime played by your observatory console whenever a disappearing iron spectral line is verified or a condensation milestone is reached.',
  },
];
