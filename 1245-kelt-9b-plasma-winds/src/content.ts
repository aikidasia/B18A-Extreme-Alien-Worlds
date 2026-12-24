import { ConceptPopup, GlossaryTerm, StageConfig, TutorialStep } from './types';

export const STAGES: StageConfig[] = [
  {
    id: 1,
    name: 'KELT-9b Baseline Orbit (36h)',
    shortLabel: 'STAGE 1/4',
    baseStellarFlux: 1.0,
    flareAmplitude: 0.14,
    flarePeriodSec: 22,
    targetSwingMaxC: 1320,
    turbulenceRate: 0.35,
    researchSpeed: 4.8,
    unlockTitle: 'Spitzer Phase-Curve Spectrometer',
    unlockSummary: 'Reveals green optimal-balance target zones right on your sliders!',
    unlockTool: 'none',
  },
  {
    id: 2,
    name: 'Spitzer Phase-Curve Calibration',
    shortLabel: 'STAGE 2/4',
    baseStellarFlux: 1.08,
    flareAmplitude: 0.24,
    flarePeriodSec: 17,
    targetSwingMaxC: 1240,
    turbulenceRate: 0.55,
    researchSpeed: 4.4,
    unlockTitle: 'Magnetic Vortex Damper',
    unlockSummary: 'Press MAG-DAMPER (or Spacebar) to calm supersonic plasma storms!',
    unlockTool: 'phase_markers',
  },
  {
    id: 3,
    name: 'Supersonic Shear Storms',
    shortLabel: 'STAGE 3/4',
    baseStellarFlux: 1.15,
    flareAmplitude: 0.32,
    flarePeriodSec: 14,
    targetSwingMaxC: 1180,
    turbulenceRate: 0.78,
    researchSpeed: 4.1,
    unlockTitle: '3D GCM Auto-Stabilizer',
    unlockSummary: 'Widens your safe balance window and dampens electric shear spikes!',
    unlockTool: 'mag_damper',
  },
  {
    id: 4,
    name: 'Ultrahot Flare Cycle (4,600°C)',
    shortLabel: 'STAGE 4/4',
    baseStellarFlux: 1.24,
    flareAmplitude: 0.42,
    flarePeriodSec: 11,
    targetSwingMaxC: 1140,
    turbulenceRate: 0.95,
    researchSpeed: 3.8,
    unlockTitle: 'Exoplanet Climatologist Mastery',
    unlockSummary: 'Full 3D atmosphere modeled! Continue gathering endless research data.',
    unlockTool: 'gcm_autotrim',
  },
];

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: '1. Meet KELT-9b: Hotter Than a Star!',
    body: 'KELT-9b is locked facing its blazing blue A-type star (left). Its dayside roasts at ~4,300°C—so hot that hydrogen gas molecules (H₂) tear apart into single bare atoms (2H)!',
    plainLanguage:
      'In plain words: Breaking H₂ pairs apart soaks up heat on the sunny side, just like melting ice cools a drink.',
    cta: 'Next: Chemical Winds →',
  },
  {
    title: '2. Supersonic Winds & Recombination',
    body: 'Fast supersonic winds blow those bare 2H atoms around to the cooler dark nightside (right). There, the atoms snap back into H₂ pairs—releasing huge bursts of stored heat!',
    plainLanguage:
      'In plain words: Hydrogen acts like a giant chemical conveyor belt carrying heat from day to night, shrinking the temperature swing (ΔT).',
    cta: 'Next: Your Controls →',
  },
  {
    title: '3. Balance the Atmosphere!',
    body: 'Use the Wind Speed and Thermal Flow sliders at the bottom to keep the Temperature Swing (ΔT) below target and fill your Research Data bar. Watch out for electric turbulence vortices—tap them directly to disperse storms!',
    plainLanguage:
      'Tip: Keep Stability high to unlock real astrophysics tools like Phase-Curve target markers and the Magnetic Vortex Damper.',
    cta: 'Start Modeling!',
  },
];

export const CONCEPTS: Record<string, ConceptPopup> = {
  dissociation: {
    id: 'dissociation',
    tag: 'CHEMISTRY IN SPACE',
    title: 'Molecular Dissociation (H₂ → 2H)',
    body: 'On KELT-9b’s 4,300°C dayside, intense ultraviolet light from the A-type star rips paired hydrogen molecules (H₂) apart into individual atoms (2H).',
    plainLanguage:
      'Pulling bonded atoms apart requires energy. That energy comes straight from the dayside’s heat—acting like a natural planetary air conditioner!',
    realWorld:
      'NASA’s Spitzer Space Telescope measured KELT-9b’s surprisingly smooth day-to-night heat map, proving hydrogen dissociation cools its dayside.',
  },
  recombination: {
    id: 'recombination',
    tag: 'CHEMICAL HEAT TRANSPORT',
    title: 'Nightside Recombination (2H → H₂)',
    body: 'When supersonic winds carry bare H atoms to the cooler nightside, they reunite into H₂ molecules and release all that stored chemical energy as glowing heat!',
    plainLanguage:
      'Think of reusable chemical hand-warmers—snapping atoms back together releases warmth right where the planet is coldest.',
    realWorld:
      'Without H₂ ↔ 2H chemical heat transport, KELT-9b’s nightside would be over 1,000°C colder than astronomers actually observe.',
  },
  turbulence: {
    id: 'turbulence',
    tag: 'ATMOSPHERIC HAZARD',
    title: 'Supersonic Turbulence Gusts!',
    body: 'Winds racing faster than sound (> 5 km/s) whip into swirling plasma vortices. These gusts scramble hydrogen pathways, spike ΔT, and trigger electric static bursts!',
    plainLanguage:
      'Tap or click directly on any swirling storm vortex on the planet to break it up, and adjust Wind Speed to steady the flow.',
    realWorld:
      'Ionized plasma moving through KELT-9b’s magnetic field creates real electromagnetic drag and violent shear storms.',
  },
  phase_markers: {
    id: 'phase_markers',
    tag: 'RESEARCH UNLOCK • STAGE 2',
    title: 'Spitzer Phase-Curve Spectrometer Unlocked!',
    body: 'Your Stage 1 data calibrated a live Phase-Curve Spectrometer! Green target zones now appear on your Wind Speed and Thermal Flow sliders to guide your tuning.',
    plainLanguage:
      'Keep both slider handles inside the glowing green target bands even as the blue star flares brighter and dimmer.',
    realWorld:
      'Astronomers watch a planet’s brightness change through its full 36-hour orbit (a "phase curve") to map temperatures around the entire globe.',
  },
  mag_damper: {
    id: 'mag_damper',
    tag: 'RESEARCH UNLOCK • STAGE 3',
    title: 'Magnetic Vortex Damper Unlocked!',
    body: 'Supersonic shear storms are intensifying! You unlocked the MAG-DAMPER button (or Spacebar) to emit a stabilizing magnetic pulse that clears all active turbulence vortices at once.',
    plainLanguage:
      'Save your Magnetic Damper pulse for sudden storm bursts when screen static flashes!',
    realWorld:
      'On ultrahot Jupiters, free electrons in the plasma interact strongly with planetary magnetic fields—a phenomenon called Lorentz drag.',
  },
  gcm_autotrim: {
    id: 'gcm_autotrim',
    tag: 'RESEARCH UNLOCK • STAGE 4',
    title: '3D GCM Auto-Stabilizer Unlocked!',
    body: 'Welcome to the extreme 4,600°C Flare Cycle! Your 3D General Circulation Model (GCM) now automatically widens your stability sweet spot and softens turbulence spikes.',
    plainLanguage:
      'Stay alert—stellar flares shift the ideal wind speed faster now. Ride the wave to complete full planetary mastery!',
    realWorld:
      'Supercomputer GCMs simulate millions of atmospheric cells to predict weather on Earth and extreme exoplanets alike.',
  },
};

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: 'KELT-9b (Ultrahot Jupiter)',
    definition:
      'The hottest known gas giant exoplanet, roasting at ~4,300°C—hotter than many red-dwarf stars! It orbits so close to its star that one "year" lasts only 36 hours.',
  },
  {
    term: 'A-Type Star (KELT-9)',
    definition:
      'A huge, blazing blue-white star nearly twice as hot as our Sun (~10,000°C). It blasts KELT-9b with fierce ultraviolet light.',
  },
  {
    term: 'Tidally Locked',
    definition:
      'Gravity locks the planet so one side (the dayside) always faces the star in eternal scorching noon, while the other side (the nightside) stays in permanent darkness.',
  },
  {
    term: 'Molecular Dissociation (H₂ → 2H)',
    definition:
      'Extreme heat rips paired hydrogen molecules (H₂) apart into single bare hydrogen atoms (2H). This absorbs heat and helps cool the blazing dayside.',
  },
  {
    term: 'Recombination (2H → H₂)',
    definition:
      'When single hydrogen atoms reach the cooler nightside, they bond back into H₂ pairs—releasing stored heat like a planet-sized chemical heater!',
  },
  {
    term: 'Temperature Swing (ΔT)',
    definition:
      'The difference between Dayside and Nightside temperature. Balanced chemical winds shrink ΔT so the atmosphere stays stable.',
  },
  {
    term: 'Supersonic Wind',
    definition:
      'Wind moving faster than the speed of sound (several kilometers per second!). It creates shockwaves and swirling turbulence.',
  },
  {
    term: 'Phase Curve',
    definition:
      'A graph of how a planet’s light changes as it orbits its star, letting scientists measure both its dayside and nightside temperatures from light-years away.',
  },
];
