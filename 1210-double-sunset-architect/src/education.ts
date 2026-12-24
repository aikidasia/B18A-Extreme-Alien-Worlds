import {
  BinaryPreset,
  ConceptEntry,
  ConceptId,
  PlanetTemplate,
  ToolUnlock,
  TutorialStep,
} from './types';

export const PLANET_TEMPLATES: Record<'rocky' | 'gas' | 'ice', PlanetTemplate> = {
  rocky: {
    kind: 'rocky',
    name: 'Rocky World',
    shortName: 'Rocky',
    subtitle: 'Temperate Explorer',
    radiusPx: 9,
    baseColor: '#d98a5b',
    accentColor: '#56b89e',
    albedo: 0.3,
    thermalInertia: 0.22,
    rpPerSecond: 2.2,
    idealTempMinK: 245,
    idealTempMaxK: 325,
    description:
      'A dense silicate world with thin oceans. Earns bonus Stellar Data in the liquid-water Habitable Zone!',
  },
  gas: {
    kind: 'gas',
    name: 'Gas Giant',
    shortName: 'Gas Giant',
    subtitle: 'Kepler-16b Class',
    radiusPx: 14,
    baseColor: '#e6a86a',
    accentColor: '#7bc4d4',
    ringColor: 'rgba(255, 214, 153, 0.55)',
    albedo: 0.42,
    thermalInertia: 0.08,
    rpPerSecond: 2.8,
    idealTempMinK: 140,
    idealTempMaxK: 420,
    description:
      'A massive banded giant like Kepler-16b. Thick clouds smooth out temperature swings between twin sunsets.',
  },
  ice: {
    kind: 'ice',
    name: 'Ice World',
    shortName: 'Ice World',
    subtitle: 'Outer Rim Cryo',
    radiusPx: 10,
    baseColor: '#8ad8f0',
    accentColor: '#d4f5ff',
    ringColor: 'rgba(130, 224, 255, 0.45)',
    albedo: 0.65,
    thermalInertia: 0.14,
    rpPerSecond: 2.4,
    idealTempMinK: 80,
    idealTempMaxK: 245,
    description:
      'A bright frozen world that thrives in wide, chilly P-type orbits far from the twin suns.',
  },
};

export const BINARY_PRESETS: BinaryPreset[] = [
  {
    id: 'kepler16',
    name: 'Kepler-16b Tight Binary',
    shortName: 'Tight Binary',
    subtitle: 'Best for P-Type Circumbinary Orbits',
    unlockCost: 0,
    separationAU: 0.24,
    minSepAU: 0.18,
    maxSepAU: 2.4,
    worldScalePxPerAU: 145,
    starA: {
      id: 'A',
      name: 'Amber Primary (K-Dwarf)',
      mass: 0.69,
      luminosity: 0.42,
      radiusPx: 18,
      colorCore: '#fff6d6',
      colorMid: '#ffb347',
      colorGlow: '#ff7b29',
      tempK: 4450,
    },
    starB: {
      id: 'B',
      name: 'Cyan Companion (Hot Dwarf)',
      mass: 0.25,
      luminosity: 0.18,
      radiusPx: 12,
      colorCore: '#e8ffff',
      colorMid: '#5ce6ff',
      colorGlow: '#00a8e8',
      tempK: 6800,
    },
    fact: 'Inspired by real-world Kepler-16b (2011), the first confirmed planet orbiting two stars in a tight pair!',
  },
  {
    id: 'wide_binary',
    name: 'Twin-Haven Wide Binary',
    shortName: 'Wide Binary',
    subtitle: 'Unlocks Safe S-Type Orbits Around Each Star',
    unlockCost: 60,
    separationAU: 1.85,
    minSepAU: 0.22,
    maxSepAU: 2.5,
    worldScalePxPerAU: 72,
    starA: {
      id: 'A',
      name: 'Amber Sun A',
      mass: 0.95,
      luminosity: 0.85,
      radiusPx: 16,
      colorCore: '#fff6d6',
      colorMid: '#ffae42',
      colorGlow: '#ff6f20',
      tempK: 5400,
    },
    starB: {
      id: 'B',
      name: 'Cyan Sun B',
      mass: 0.78,
      luminosity: 0.58,
      radiusPx: 14,
      colorCore: '#e8ffff',
      colorMid: '#4fe3ff',
      colorGlow: '#009de0',
      tempK: 6400,
    },
    fact: 'When twin stars stay far apart, planets can hug just one star safely in an S-type (circumstellar) orbit!',
  },
  {
    id: 'unequal_pair',
    name: 'Lopsided Giant-Dwarf Pair',
    shortName: 'Unequal Pair',
    subtitle: 'Shifted Barycenter & Deep Eclipses',
    unlockCost: 150,
    separationAU: 1.25,
    minSepAU: 0.2,
    maxSepAU: 2.4,
    worldScalePxPerAU: 92,
    starA: {
      id: 'A',
      name: 'Golden Subgiant A',
      mass: 1.35,
      luminosity: 1.45,
      radiusPx: 21,
      colorCore: '#fff9e0',
      colorMid: '#ffc252',
      colorGlow: '#ff8524',
      tempK: 5750,
    },
    starB: {
      id: 'B',
      name: 'Sapphire Dwarf B',
      mass: 0.35,
      luminosity: 0.25,
      radiusPx: 11,
      colorCore: '#e8ffff',
      colorMid: '#54e8ff',
      colorGlow: '#0096e6',
      tempK: 7200,
    },
    fact: 'When one star is much heavier, the barycenter sits close to the heavy star, creating asymmetric S-type zones!',
  },
];

export const TOOL_UNLOCKS: ToolUnlock[] = [
  {
    id: 'habitable_zone',
    name: 'Habitable Zone Overlay',
    cost: 40,
    description:
      'Highlights the emerald "Goldilocks Band" where surface temperatures allow liquid water. Planets inside earn +50% Research Points!',
    realWorldNote:
      'Astronomers calculate the Circumbinary Habitable Zone by combining starlight from both suns.',
  },
  {
    id: 'spectrometer',
    name: 'Exoplanet Spectrometer',
    cost: 90,
    description:
      'Upgrades your Telemetry panel with Orbital Period (Earth days), live Celsius/Kelvin temperature swings, and Eclipse Dip %.',
    realWorldNote:
      'Space telescopes like Kepler and TESS detect binary eclipses by measuring tiny dips in starlight curves.',
  },
  {
    id: 'separation_slider',
    name: 'Star Separation Tuner',
    cost: 120,
    description:
      'Adds a live slider to pull the twin stars closer or farther apart and watch P-type, S-type, and Chaotic zones reshape in real time!',
    realWorldNote:
      'Binary star separation determines whether stable worlds form inside (S-type) or outside (P-type) the pair.',
  },
];

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 0,
    title: 'Welcome, Orbital Architect!',
    body: 'Two stars—an Amber Primary and a Cyan Companion—dance around their shared center of balance, called the Barycenter. Your mission is to build stable double-sunset worlds!',
    actionHint: 'Tap Next to learn how to place your first planet.',
  },
  {
    id: 1,
    title: 'Place a Planet in the Safe P-Type Zone',
    body: 'Select a planet card below (Rocky World, Gas Giant, or Ice World), then drag it—or click/tap directly—into the glowing cyan outer P-Type Safe Zone.',
    actionHint: 'Place 1 planet into the outer P-Type ring to continue!',
    highlightSelector: '#planet-dock',
    requirePlanetPlaced: true,
  },
  {
    id: 2,
    title: 'Watch Twin Shadows & Research Flow',
    body: 'Nice orbit! Stable planets continuously stream Research Points (RP). Watch how the amber and cyan stars cast shifting double shadows and eclipse each other on the Light Curve!',
    actionHint: 'Tap Next to learn about the danger zone.',
    highlightSelector: '#telemetry-panel',
  },
  {
    id: 3,
    title: 'Avoid Chaos & Unlock Wide Binaries',
    body: 'The pulsing red ring is the Chaotic Expulsion Zone—tugs from both suns will fling planets into deep space! Spend Research Points in the Astronomy Lab to unlock the Habitable Zone, Wide Binary (for S-type orbits), and more.',
    actionHint: 'Tap Start Building to take full control!',
    highlightSelector: '#btn-lab',
  },
];

export const CONCEPT_GLOSSARY: Record<ConceptId, ConceptEntry> = {
  barycenter: {
    id: 'barycenter',
    title: 'Barycenter (Shared Balance Point)',
    tag: 'Gravity Basics',
    summary: 'The invisible point between two stars where their gravity balances.',
    plainExplanation:
      'Think of two kids on a seesaw. The heavier star stays closer to the balance point (the barycenter), while the lighter star swings in a wider circle around it.',
    realWorldLink:
      'Even Earth and our Moon orbit a shared barycenter—it just happens to lie inside the Earth!',
  },
  p_type: {
    id: 'p_type',
    title: 'P-Type (Circumbinary) Orbit',
    tag: 'Safe Zone',
    summary: 'A wide planet-type orbit that circles around BOTH stars together.',
    plainExplanation:
      'When a planet orbits far enough outside a tight pair of stars (usually more than ~2.5 times their separation), both stars pull together almost like a single giant sun, keeping the orbit calm and steady.',
    realWorldLink:
      'Kepler-16b is a real Saturn-sized gas giant on a 229-day P-type orbit around two stars!',
  },
  s_type: {
    id: 's_type',
    title: 'S-Type (Circumstellar) Orbit',
    tag: 'Safe Zone',
    summary: 'A tight satellite-type orbit hugging just ONE star of a wide pair.',
    plainExplanation:
      'When two stars are very far apart, a planet can snuggle close to one star. Its home star’s gravity dominates, while the distant twin star shines like a bright second sun in the sky.',
    realWorldLink:
      'Over half of all binary-star exoplanets discovered so far are in S-type orbits around one star of a wide pair.',
  },
  chaotic_zone: {
    id: 'chaotic_zone',
    title: 'Chaotic Expulsion Zone',
    tag: 'Danger Zone',
    summary: 'The unstable middle band where twin-star gravity tugs tear orbits apart.',
    plainExplanation:
      'If a planet sits too close to the twin stars’ dance, it gets uneven gravitational kicks every time a star swings by. Its path stretches wildly until the stars slingshot it into interstellar space!',
    realWorldLink:
      'Astrophysicists Holman & Wiegert mapped these exact stability borders using computer simulations.',
  },
  eclipsing_binary: {
    id: 'eclipsing_binary',
    title: 'Eclipsing Binary & Thermal Swings',
    tag: 'Twin-Sun Weather',
    summary: 'When one star passes in front of the other, dimming the sky and cooling planets.',
    plainExplanation:
      'Every half-orbit, the amber and cyan suns line up! One star blocks part of the other’s light, causing brief cool-downs, while close star approaches create periodic warm thermal waves.',
    realWorldLink:
      'When Kepler-16’s stars eclipse each other, telescopes on Earth see regular dips in starlight every 41 days.',
  },
  light_curve: {
    id: 'light_curve',
    title: 'Light Curve Telemetry',
    tag: 'Astronomy Tool',
    summary: 'A brightness graph over time that reveals eclipses and orbiting planets.',
    plainExplanation:
      'Instead of seeing tiny distant stars up close, astronomers measure how bright they look over time. Each sharp downward dip in the line marks one star eclipsing the other!',
    realWorldLink:
      'NASA’s Kepler and TESS space telescopes discovered thousands of exoplanets by studying light curves.',
  },
  habitable_zone: {
    id: 'habitable_zone',
    title: 'Habitable (Goldilocks) Zone',
    tag: 'Life & Climate',
    summary: 'The "just right" distance where temperatures allow liquid water.',
    plainExplanation:
      'Too close to the twin suns and oceans boil away; too far and everything freezes solid. Inside the emerald Habitable Zone (250 K–320 K), a rocky world can sustain liquid water!',
    realWorldLink:
      'In a binary system, the Habitable Zone subtly shifts as the two stars move closer and farther from a planet.',
  },
  kepler_16b: {
    id: 'kepler_16b',
    title: 'Kepler-16b: Real Double-Sunset World',
    tag: 'Real Discovery',
    summary: 'A real exoplanet 245 light-years away with two suns in its sky.',
    plainExplanation:
      'Discovered in 2011, Kepler-16b is a cold gas giant orbiting two smaller stars. Anyone floating in its upper clouds would watch two different-colored suns set at different times!',
    realWorldLink:
      'Scientists confirmed Kepler-16b using the transit method when it crossed in front of both stars.',
  },
};

export const GLOSSARY_ORDER: ConceptId[] = [
  'barycenter',
  'p_type',
  's_type',
  'chaotic_zone',
  'eclipsing_binary',
  'light_curve',
  'habitable_zone',
  'kepler_16b',
];
