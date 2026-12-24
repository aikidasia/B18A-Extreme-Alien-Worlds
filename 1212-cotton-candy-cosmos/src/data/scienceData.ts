import { ConceptId, ScienceConcept, SpectralElementInfo, TutorialStep, WorldPreset } from '../types';

export const WORLD_PRESETS: WorldPreset[] = [
  {
    id: 'kepler-51b',
    name: 'Kepler-51b',
    nickname: 'Cotton-Puff',
    coreRadiusEarth: 1.32,
    initialRadiusEarth: 7.1,
    coreMassEarth: 1.9,
    initialEnvMassEarth: 0.25,
    orbitalPeriodDays: 45.2,
    tintHex: 0xffa6d8,
    description: 'A classic super-puff! Nearly as wide as Saturn, yet weighing only twice as much as Earth.',
  },
  {
    id: 'kepler-51c',
    name: 'Kepler-51c',
    nickname: 'Sugar-Cloud',
    coreRadiusEarth: 1.4,
    initialRadiusEarth: 9.0,
    coreMassEarth: 3.6,
    initialEnvMassEarth: 0.4,
    orbitalPeriodDays: 85.3,
    tintHex: 0xd6b0ff,
    description: 'An ultra-fluffy world puffed up by warm hydrogen gas and swirling high-altitude haze.',
  },
  {
    id: 'kepler-51d',
    name: 'Kepler-51d',
    nickname: 'Foam-Giant',
    coreRadiusEarth: 1.36,
    initialRadiusEarth: 9.7,
    coreMassEarth: 5.1,
    initialEnvMassEarth: 0.6,
    orbitalPeriodDays: 130.2,
    tintHex: 0xffc6a8,
    description: 'Bigger than Saturn but lighter than Styrofoam! Its thick haze keeps it looking extra giant.',
  },
];

export const SPECTRAL_ELEMENTS: SpectralElementInfo[] = [
  {
    id: 'hydrogen',
    symbol: 'H₂',
    name: 'Hydrogen Gas',
    wavelengthNm: '656 nm (H-alpha)',
    colorHex: 0xff85c8,
    cssColor: '#ff9fd6',
    rewardRp: 25,
    fact: 'Hydrogen is the lightest element in the universe. Young-star UV light heats it up fast so it escapes into space like steam from a kettle!',
  },
  {
    id: 'helium',
    symbol: 'He',
    name: 'Helium Tail',
    wavelengthNm: '1083 nm (Near-IR)',
    colorHex: 0xffe08a,
    cssColor: '#ffe08a',
    rewardRp: 25,
    fact: 'Escaping helium forms a giant glowing comet-like tail behind super-puff planets, helping astronomers measure how fast the air is blowing away!',
  },
  {
    id: 'methane_haze',
    symbol: 'CH₄',
    name: 'Photochemical Haze',
    wavelengthNm: '1400 nm (Smog Band)',
    colorHex: 0x8ff5dc,
    cssColor: '#8ff5dc',
    rewardRp: 30,
    fact: 'Sunlight breaks methane into tiny floating soot-like particles. This high-altitude haze blocks light and makes the planet look way bigger than its rocky core!',
  },
];

export const SCIENCE_CONCEPTS: Record<ConceptId, ScienceConcept> = {
  super_puff: {
    id: 'super_puff',
    badge: 'Concept 1 · Exoplanet Density',
    title: 'What Is a "Super-Puff" Planet?',
    explanation:
      'Super-puffs are young exoplanets that are as wide as Jupiter or Saturn, but have only a few times Earth’s mass. That gives them a bulk density below 0.1 g/cm³!',
    everydayAnalogy:
      'Think of a giant cloud of cotton candy or a block of Styrofoam (~0.05 g/cm³). Earth’s rock and iron core is over 100 times denser (5.5 g/cm³)!',
  },
  photoevaporation: {
    id: 'photoevaporation',
    badge: 'Concept 2 · Atmospheric Escape',
    title: 'Stellar UV Photoevaporation',
    explanation:
      'Young stars blast out intense ultraviolet (UV) radiation during their first 100 million years. That UV energy heats the top of a planet’s hydrogen atmosphere until the gas moves fast enough to escape gravity!',
    everydayAnalogy:
      'It’s like pointing a warm hair dryer at a scoop of cotton candy — the fluffy outer layers melt and blow away into a trailing wind stream.',
  },
  photochemical_haze: {
    id: 'photochemical_haze',
    badge: 'Concept 3 · Optical Illusion',
    title: 'High-Altitude Photochemical Haze',
    explanation:
      'When UV light hits methane gas high in the atmosphere, it creates wispy photochemical smog. This haze floats far above the planet, blocking starlight and making the planet look extra puffy!',
    everydayAnalogy:
      'Just like a fluffy winter coat makes you look wider than you really are, high-altitude haze makes a small rocky planet look giant through a telescope.',
  },
  radius_valley: {
    id: 'radius_valley',
    badge: 'Concept 4 · The Cosmic Gap',
    title: 'The Fulton Radius Valley (1.5–2.0 R⊕)',
    explanation:
      'When astronomers measured thousands of exoplanets, they found a mysterious gap: lots of rocky Super-Earths (< 1.5 Earth radii) and puffy Sub-Neptunes (> 2.0 Earth radii), but very few in between!',
    everydayAnalogy:
      'Once UV wind strips a planet down to 2.0 R⊕, the last bit of light hydrogen vanishes quickly — so planets zip right across the valley instead of stopping inside it.',
  },
  super_earth_core: {
    id: 'super_earth_core',
    badge: 'Concept 5 · Transformation Complete',
    title: 'Rocky Super-Earth Exposed!',
    explanation:
      'After millions of years of UV photoevaporation, your super-puff lost its cotton-candy hydrogen shell. All that remains is the dense rocky-and-icy core underneath — now a Super-Earth!',
    everydayAnalogy:
      'Like finishing a giant cotton-candy cone and discovering the sturdy paper cone at the center — much smaller, but way denser!',
  },
  spectrometer: {
    id: 'spectrometer',
    badge: 'Concept 6 · Real-World Tool',
    title: 'How a Spectrometer Reads Gas Clouds',
    explanation:
      'Every gas absorbs its own special colors (wavelengths) of starlight like a barcode. Astronomers aim space spectrometers at escaping gas clouds to identify Hydrogen, Helium, and Methane haze!',
    everydayAnalogy:
      'It’s like shining a flashlight through colored jellybeans — each gas leaves its own unmistakable color fingerprint in the light.',
  },
};

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    stepNumber: 1,
    title: 'Welcome, Exoplanet Physicist!',
    body: 'Meet Kepler-51b — a "super-puff" planet lighter than cotton candy! Look at its tiny rocky core hidden inside that huge pastel hydrogen cloud. Tap the planet to hear it squeak!',
  },
  {
    stepNumber: 2,
    title: 'Crank Up the Young-Star UV Wind',
    body: 'Drag the Stellar UV Output slider on the bottom left to blast glowing UV streams across the cosmos. You can also adjust Atmospheric Haze to see how smog puffs up the planet.',
  },
  {
    stepNumber: 3,
    title: 'Watch 100 Million Years Unfold',
    body: 'Press ▶ Play (or drag the 100 Myr Timeline) and watch the dot on the Fulton Radius Valley chart dive from Sub-Neptune (> 2.0 R⊕) across the Valley Gap down to a rocky Super-Earth (< 1.5 R⊕)!',
  },
  {
    stepNumber: 4,
    title: 'Scan the Escaping Gas Cloud!',
    body: 'Click Scan Gas to launch your Spectrometer Probe. Move or tap the scanner over the glowing H₂, He, and CH₄ gas packets drifting behind the planet to earn Research Points!',
  },
];

// Deterministic background exoplanet scatter points (time/period proxy x in 0..100, radiusEarth y)
// Clearly illustrates the bimodal Fulton Radius Valley gap between 1.5 and 2.0 R⊕!
export interface CatalogDot {
  xNorm: number; // 0..1 across chart X
  radiusEarth: number;
}

export const CATALOG_EXOPLANETS: CatalogDot[] = (() => {
  const dots: CatalogDot[] = [];
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  // Super-Earth cluster (< 1.5 R⊕)
  for (let i = 0; i < 34; i++) {
    dots.push({
      xNorm: 0.08 + rand() * 0.86,
      radiusEarth: 0.95 + rand() * 0.52,
    });
  }
  // Sub-Neptune / Super-Puff cluster (> 2.0 R⊕)
  for (let i = 0; i < 36; i++) {
    const isSuperPuff = rand() < 0.22;
    dots.push({
      xNorm: 0.06 + rand() * 0.88,
      radiusEarth: isSuperPuff ? 4.5 + rand() * 5.2 : 2.08 + rand() * 2.1,
    });
  }
  // Sparse valley inhabitants (1.55..1.95 R⊕)
  for (let i = 0; i < 5; i++) {
    dots.push({
      xNorm: 0.15 + rand() * 0.7,
      radiusEarth: 1.58 + rand() * 0.34,
    });
  }
  return dots;
})();
