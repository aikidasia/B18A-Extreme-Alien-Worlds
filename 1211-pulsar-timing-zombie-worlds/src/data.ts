import type { ConceptDialog, ConceptId, PlanetSpec, TutorialStepSpec } from './types';

export const PLANETS: PlanetSpec[] = [
  {
    id: 'draugr',
    designation: 'PSR B1257+12 b',
    name: 'Draugr',
    stageLabel: 'STAGE 1/3 · INNER SIGNAL',
    orbitDays: '25.3 days',
    massEarths: '0.02 Earths',
    wobbleLabel: '±15 μs',
    orbitRadiusNorm: 0.36,
    orbitSpeed: 1.15,
    spriteSize: 28,
    spritePath: 'assets/sprites/planet_draugr.png',
    waveFreq: 3.4,
    waveAmp: 0.36,
    targetFreq: 42,
    freqDriftAmp: 0,
    freqDriftSpeed: 0,
    staticRate: 0.16,
    summary:
      'A tiny, Moon-mass rocky world racing around the dead pulsar in just 25 days. Its faint, rapid gravitational tug creates a subtle high-frequency ripple in the radio arrival times.',
    scienceFact:
      'Key Fact: Draugr is the lowest-mass exoplanet ever measured by pulsar timing—only about twice as heavy as Earth’s Moon!',
    logDetail:
      'Confirmed in 1994, Draugr (named after an undead creature from Norse folklore) orbits closest to PSR B1257+12. Because it is so light, astronomers needed years of ultra-precise microsecond radio measurements to spot its rapid 25.26-day wobble.',
  },
  {
    id: 'poltergeist',
    designation: 'PSR B1257+12 c',
    name: 'Poltergeist',
    stageLabel: 'STAGE 2/3 · MID SIGNAL',
    orbitDays: '66.5 days',
    massEarths: '4.3 Earths',
    wobbleLabel: '±1.2 ms',
    orbitRadiusNorm: 0.61,
    orbitSpeed: 0.62,
    spriteSize: 40,
    spritePath: 'assets/sprites/planet_poltergeist.png',
    waveFreq: 2.1,
    waveAmp: 0.64,
    targetFreq: 70,
    freqDriftAmp: 7,
    freqDriftSpeed: 0.32,
    staticRate: 0.25,
    summary:
      'A heavy rocky super-Earth over 4 times Earth’s mass! Its strong gravity visibly pulls and pushes the pulsar, creating a bold, unmistakable rhythmic timing wave.',
    scienceFact:
      'Key Fact: Announced in January 1992 by Aleksander Wolszczan and Dale Frail, Poltergeist and Phobetor were the very first confirmed exoplanets in history!',
    logDetail:
      'Poltergeist orbits at 0.36 AU—roughly Mercury’s distance from our Sun—bathed in fierce radiation from the neutron star. Its 66.54-day rhythm was so clear in Arecibo telescope data that it proved planets can exist even around dead stars.',
  },
  {
    id: 'phobetor',
    designation: 'PSR B1257+12 d',
    name: 'Phobetor',
    stageLabel: 'STAGE 3/3 · OUTER SIGNAL',
    orbitDays: '98.2 days',
    massEarths: '3.9 Earths',
    wobbleLabel: '±1.4 ms',
    orbitRadiusNorm: 0.85,
    orbitSpeed: 0.38,
    spriteSize: 38,
    spritePath: 'assets/sprites/planet_phobetor.png',
    waveFreq: 1.35,
    waveAmp: 0.72,
    targetFreq: 28,
    freqDriftAmp: 10,
    freqDriftSpeed: 0.42,
    staticRate: 0.32,
    summary:
      'The outermost rocky super-Earth in the system. Its wider, slower 98-day orbit stretches the timing residual into a sweeping, deep wave across the oscilloscope.',
    scienceFact:
      'Key Fact: Poltergeist and Phobetor are locked near a 3:2 orbital resonance, gently tugging on each other—which helped astronomers confirm they were real planets, not star glitches!',
    logDetail:
      'Phobetor (named after the spirit of nightmares in ancient myth) orbits in 98.21 days. Together with Draugr and Poltergeist, it likely formed from metal-rich fallback debris left over after the original star exploded as a supernova.',
  },
];

export const PULSAR_LOG_ENTRY = {
  id: 'pulsar_base',
  name: 'PSR B1257+12 (Lich)',
  designation: 'Millisecond Pulsar · Virgo',
  spritePath: 'assets/sprites/pulsar_core.png',
  detail:
    'Located ~2,300 light-years away, PSR B1257+12 is a city-sized collapsed neutron star spinning 160.8 times every single second! Its twin radio beams sweep past Earth like a cosmic lighthouse with atomic-clock precision.',
};

export const CONCEPTS: Record<ConceptId, ConceptDialog> = {
  pulsar: {
    id: 'pulsar',
    title: 'What Is a Pulsar?',
    body: 'When a massive star runs out of fuel and explodes as a supernova, its core crushes down into a super-dense ball only ~20 km wide—a neutron star. As it spins, it shoots twin beams of radio waves into space like a lighthouse.',
    keyIdea:
      '<strong>Key Idea:</strong> Every time PSR B1257+12’s beam sweeps past Earth (160 times per second!), our radio telescope hears a crisp "tick."',
  },
  timing_residual: {
    id: 'timing_residual',
    title: 'Spotting Planets with Timing Residuals',
    body: 'A lone pulsar ticks with astonishing regularity. But if a planet orbits it, the planet’s gravity gently tugs the pulsar closer to Earth (ticks arrive a few microseconds early) and then farther away (ticks arrive late).',
    keyIdea:
      '<strong>Key Idea:</strong> Plotting those tiny "early vs. late" differences creates a smooth golden sine wave—the hidden planet’s fingerprint!',
  },
  cosmic_static: {
    id: 'cosmic_static',
    title: 'Filtering Cosmic Static',
    body: 'Radio signals travel 2,300 light-years through clouds of charged space gas and solar wind, picking up magenta static interference along the way. Astronomers use a bandpass filter to tune into the cleanest radio frequency.',
    keyIdea:
      '<strong>Key Idea:</strong> Slide the <strong>Noise Filter</strong> to match the glowing cyan target frequency band on the oscilloscope.',
  },
  recalibrate: {
    id: 'recalibrate',
    title: 'Wave Drift & Recalibration',
    body: 'Heavy bursts of cosmic static can knock the receiver’s timing clock off-center, making the golden wave drift up or down off the zero line.',
    keyIdea:
      '<strong>Key Idea:</strong> When the <strong>Recalibrate</strong> button flashes magenta, tap it to snap the tracking wave back to center and clear the static burst!',
  },
  zombie_worlds: {
    id: 'zombie_worlds',
    title: 'How Do "Zombie" Planets Form?',
    body: 'A supernova explosion would normally blast nearby planets apart. So how did Draugr, Poltergeist, and Phobetor end up orbiting a dead star? Scientists think they were born AFTER the explosion!',
    keyIdea:
      '<strong>Key Idea:</strong> Heavy debris that fell back toward the dead neutron star formed a swirling disk—and clumped together into brand-new "second-generation" rocky zombie planets!',
  },
};

export const TUTORIAL_STEPS: TutorialStepSpec[] = [
  {
    id: 'read_ticks',
    stepNumber: 1,
    title: '1. Read the Timing Wave',
    body: 'Watch the cyan radio ticks and the pulsing timing wave. A hidden planet is tugging the pulsar toward and away from Earth, making ticks arrive early and late!',
    hint: 'Observe the oscilloscope',
    anchor: 'oscilloscope',
    hasNextButton: true,
  },
  {
    id: 'tune_filter',
    stepNumber: 2,
    title: '2. Filter Cosmic Static',
    body: 'Magenta static is jittering the signal! Drag the Noise Filter slider until the cyan cursor lines up with the glowing target band (around 420 MHz).',
    hint: 'Tune slider to ~420 MHz',
    anchor: 'filter',
    hasNextButton: false,
  },
  {
    id: 'recalibrate',
    stepNumber: 3,
    title: '3. Recalibrate the Wave',
    body: 'A static burst pushed the wave off-center! Tap the Recalibrate button to snap the tracking baseline back to zero.',
    hint: 'Tap Recalibrate',
    anchor: 'recalibrate',
    hasNextButton: false,
  },
  {
    id: 'lock_signal',
    stepNumber: 4,
    title: '4. Lock the Planet Signal',
    body: 'Clarity is above 72% and the golden wobble wave is crystal clear! Tap Lock Signal to confirm your first zombie exoplanet!',
    hint: 'Tap Lock Signal',
    anchor: 'lock',
    hasNextButton: false,
  },
];
