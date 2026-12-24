import type { GlossaryEntry, WizardSpec } from '../types';

export const GLOSSARY: Record<string, GlossaryEntry> = {
  transit: {
    key: 'transit',
    term: 'Transit',
    category: 'Transit',
    plainDefinition:
      'When a planet crosses directly in front of its star from our view, blocking a tiny fraction of starlight—like a moth flying past a distant streetlight.',
    realWorldConnection:
      'NASA’s TESS space telescope stares at thousands of stars at once to catch these repeating brightness dips.',
  },
  light_curve: {
    key: 'light_curve',
    term: 'Light Curve',
    category: 'Transit',
    plainDefinition:
      'A graph showing how bright a star looks over time. Flat lines mean steady light; periodic U-shaped dips hint at an orbiting planet.',
    realWorldConnection:
      'Astronomers measure how deep the dip is to figure out how wide the planet is compared to its star.',
  },
  detrending: {
    key: 'detrending',
    term: 'Noise Filter & Detrending',
    category: 'Transit',
    plainDefinition:
      'Cleaning up messy telescope data by smoothing out random static (noise) and flattening slow waves caused by rotating starspots or camera drift.',
    realWorldConnection:
      'Real exoplanet pipelines run detrending algorithms before searching for faint Earth-sized transits.',
  },
  orbital_period: {
    key: 'orbital_period',
    term: 'Orbital Period',
    category: 'Transit',
    plainDefinition:
      'The length of one full "year" on a planet—measured by counting the exact number of days between two back-to-back transits.',
    realWorldConnection:
      'Shorter orbital periods mean the planet orbits closer to its star and is usually hotter.',
  },
  radial_velocity: {
    key: 'radial_velocity',
    term: 'Radial Velocity',
    category: 'Doppler',
    plainDefinition:
      'The tiny back-and-forth wobble of a star pulled by an orbiting planet’s gravity, measured along our line of sight.',
    realWorldConnection:
      'Ground-based observatories with ultra-precise spectrographs use radial velocity to weigh exoplanets.',
  },
  doppler_shift: {
    key: 'doppler_shift',
    term: 'Doppler Shift',
    category: 'Doppler',
    plainDefinition:
      'Light stretches slightly redder when a star moves away from us and squeezes slightly bluer when it moves toward us—just like a siren’s pitch changing as it passes.',
    realWorldConnection:
      'By tracking tiny shifts in a star’s spectral lines, scientists calculate the planet’s mass.',
  },
  spectrum: {
    key: 'spectrum',
    term: 'Transmission Spectrum',
    category: 'Spectra',
    plainDefinition:
      'A rainbow fingerprint of starlight that filtered through a planet’s atmosphere during a transit. Different gases absorb specific infrared colors.',
    realWorldConnection:
      'The James Webb Space Telescope (JWST) reads infrared spectra to identify water, carbon dioxide, methane, and more from light-years away.',
  },
  biosignature: {
    key: 'biosignature',
    term: 'Biosignature',
    category: 'Spectra',
    plainDefinition:
      'A chemical clue in an atmosphere—such as water vapor paired with ozone (made from oxygen)—that could be linked to living organisms.',
    realWorldConnection:
      'Scientists never rely on just one gas; they check combinations and rule out non-living geology first.',
  },
  false_positive: {
    key: 'false_positive',
    term: 'Abiotic False Positive',
    category: 'Habitability',
    plainDefinition:
      'A signal that mimics an alien planet or sign of life at first glance, but is actually caused by something non-living—like volcanic gas or a pair of eclipsing stars.',
    realWorldConnection:
      'Validating exoplanets requires cross-checking TESS, radial velocity, and spectra so false alarms are never published as habitable worlds.',
  },
  eclipsing_binary: {
    key: 'eclipsing_binary',
    term: 'Eclipsing Binary',
    category: 'Doppler',
    plainDefinition:
      'Two stars orbiting each other so their light dims when one passes in front of the other. They often make sharp V-shaped dips and huge velocity wobbles.',
    realWorldConnection:
      'Eclipsing binaries are the #1 mimic of transiting exoplanets in space telescope surveys.',
  },
  habitable_zone: {
    key: 'habitable_zone',
    term: 'Habitable Zone',
    category: 'Habitability',
    plainDefinition:
      'The "Goldilocks" distance around a star where a rocky planet’s temperature allows liquid water to exist on its surface—neither frozen solid nor boiled away.',
    realWorldConnection:
      'Being in the habitable zone is a starting point; a planet also needs the right mass and atmosphere.',
  },
};

export const GLOSSARY_LIST: GlossaryEntry[] = Object.values(GLOSSARY);

export const WIZARDS: Record<string, WizardSpec> = {
  tess: {
    id: 'tess',
    consoleId: 'tess',
    badge: 'CONSOLE 01 • TRANSIT PHOTOMETRY',
    title: 'Spotting Worlds in TESS Light Curves',
    summary:
      'Space telescopes watch a star’s brightness over weeks. When a planet crosses in front of the star, it creates a tiny repeating dip called a Transit.',
    steps: [
      'Adjust the Noise Filter and Baseline Detrending sliders to calm stellar interference.',
      'Press Recalibrate Sensors to send a clean calibration pulse across the telescope feed.',
      'Tap or click all 3 repeating brightness dips on the graph to measure the planet’s size and orbital year!',
    ],
    terms: ['transit', 'light_curve', 'detrending', 'orbital_period'],
  },
  rv: {
    id: 'rv',
    consoleId: 'rv',
    badge: 'CONSOLE 02 • DOPPLER SPECTROSCOPY',
    title: 'Weighing Planets via Star Wobble',
    summary:
      'A light curve tells us a planet’s width, but not its weight! Gravity makes the host star wobble back and forth, shifting its light slightly blue and red (Doppler Shift).',
    steps: [
      'Use the Velocity Amplitude (K) slider to match how tall the wobble wave is—heavier objects pull harder!',
      'Use the Orbital Phase slider to slide the wave left or right until it hugs the observed dots.',
      'Watch the scale carefully: a huge wobble in km/s means the companion is actually another star (an Eclipsing Binary), not a planet!',
    ],
    terms: ['radial_velocity', 'doppler_shift', 'eclipsing_binary'],
  },
  jwst: {
    id: 'jwst',
    consoleId: 'jwst',
    badge: 'CONSOLE 03 • JWST INFRARED SPECTRA',
    title: 'Decoding Alien Atmospheres',
    summary:
      'When starlight shines through a planet’s air, each gas absorbs specific infrared wavelengths, leaving tall peaks in the Transmission Spectrum.',
    steps: [
      'Toggle molecular reference templates (H₂O, CO₂, CH₄, O₃, SO₂) to overlay their colored absorption bands.',
      'Keep ONLY the molecules whose colored bands line up with the real bumps in the JWST data.',
      'Press Verify Atmosphere to check for water, biosignature pairs, or volcanic/abiotic gases.',
    ],
    terms: ['spectrum', 'biosignature', 'false_positive'],
  },
  dossier: {
    id: 'dossier',
    consoleId: 'dossier',
    badge: 'CONSOLE 04 • PUBLICATION DOSSIER',
    title: 'Synthesize Evidence & Publish',
    summary:
      'You have gathered Radius (TESS), Mass & Density (Radial Velocity), and Atmospheric Chemistry (JWST). Now combine every clue like a real Observatory Director!',
    steps: [
      'Review the synchronized telemetry summary from Consoles 1–3.',
      'Check if the planet is rocky, gassy, volcanic, or an abiotic false positive.',
      'Select the accurate world classification and publish your peer-reviewed Discovery Dossier to unlock the next target!',
    ],
    terms: ['habitable_zone', 'false_positive', 'biosignature'],
  },
};
