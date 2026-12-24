import { ConceptBriefing, LevelConfig, UpgradeDef } from './types';

export const CONCEPTS: Record<string, ConceptBriefing> = {
  light_curve: {
    id: 'light_curve',
    eyebrow: 'Concept 1 · Transit Photometry',
    title: 'Reading a 56-Day Stellar Eclipse',
    body:
      'When a giant ringed planet passes in front of its star, the star looks dimmer from Earth. A <b>light curve</b> is a graph that tracks the star\'s brightness (0% to 100%) across 56 days. Deep dips mean thick ring dust is blocking starlight!',
    realWorld:
      '<b>Real-World Astronomy:</b> In 2007, the SuperWASP telescope survey watched star J1407 flicker wildly for 56 straight days—revealing a ring system 200 times wider than Saturn\'s!'
  },
  optical_density: {
    id: 'optical_density',
    eyebrow: 'Concept 2 · Optical Density',
    title: 'How Thick Are Alien Rings?',
    body:
      '<b>Optical density</b> measures how much starlight a ring band blocks. A wispy, dusty ring (low density) lets most starlight pass through. A packed, dense ring (high density) casts a deep shadow and creates a steep drop on the light curve.',
    realWorld:
      '<b>Detective Tip:</b> Watch the golden ring around the planet as you slide Optical Density—denser rings glow brighter with dust and pull your golden model curve deeper!'
  },
  exomoon_gap: {
    id: 'exomoon_gap',
    eyebrow: 'Concept 3 · Exomoon Gaps',
    title: 'Hidden Moons Carve Clear Lanes',
    body:
      'Why does the star suddenly brighten in the middle of a dark eclipse? A forming <b>exomoon</b> acts like a cosmic snowplow, sweeping ring dust out of its orbit to carve a clean gap. Starlight shines straight through that gap!',
    realWorld:
      '<b>Real-World Discovery:</b> Astronomers spotted a crisp brightening inside J1407b\'s eclipse—strong evidence of a Mars-to-Earth-sized exomoon clearing a 4-million-km wide lane!'
  },
  multi_band: {
    id: 'multi_band',
    eyebrow: 'Concept 4 · Concentric Ring Bands',
    title: 'Decoding Layered Proto-Rings',
    body:
      'Colossal ring systems have multiple concentric zones: outer rings cross the star first (near Days 4–18 and Days 38–52), while inner rings cross near the middle of the eclipse (Days 20–36). Match each zone one band at a time!',
    realWorld:
      '<b>Observatory Workflow:</b> Scientists break complex light curves into inner, middle, and outer radial rings—just like decoding tree rings in space.'
  },
  dust_storms: {
    id: 'dust_storms',
    eyebrow: 'Concept 5 · Signal Noise & Dust Storms',
    title: 'Micrometeorite Dust Storms',
    body:
      'Swirling <b>micrometeorite dust storms</b> periodically sweep across the star system, adding jittery static noise to your telescope\'s light curve. Press <b>Filter Storm</b> to engage your observatory\'s noise stabilizer and restore a clean signal!',
    realWorld:
      '<b>Real-World Workflow:</b> Real telescopes use digital noise filters and multi-night calibration to separate true planetary transits from atmospheric or cosmic static.'
  },
  j1407b_finale: {
    id: 'j1407b_finale',
    eyebrow: 'Final Mission · 120-Million-km Disk',
    title: 'The Full J1407b Super-Saturn System',
    body:
      'You are ready to reconstruct the complete 56-day flickering eclipse of <b>J1407b</b>: three gigantic concentric golden ring bands spanning 120 million kilometers, carved by two orbiting exomoons while battling micrometeorite dust storms.',
    realWorld:
      '<b>Mind-Blowing Scale:</b> If J1407b replaced Saturn in our Solar System, its rings would stretch wider than the distance from the Sun to Venus and appear larger than the full Moon in Earth\'s sky!'
  }
};

export const GLOSSARY_ITEMS: Array<{ term: string; definition: string }> = [
  {
    term: 'Light Curve',
    definition: 'A graph showing how a star\'s brightness changes over time as rings or planets cross in front of it.'
  },
  {
    term: 'Transit Photometry',
    definition: 'Measuring tiny dips in starlight to discover planets, ring bands, and moons too far away to photograph directly.'
  },
  {
    term: 'Optical Density',
    definition: 'How much light a ring band blocks. 0% is completely transparent; 100% blocks nearly all starlight.'
  },
  {
    term: 'Exomoon Gap',
    definition: 'A cleared circular lane inside a ring system carved by the gravity of a forming moon, creating a bright spike during an eclipse.'
  },
  {
    term: 'Circumplanetary Disk',
    definition: 'A giant flat pancake of gas, ice, and dust orbiting a young planet where rings and moons are born.'
  },
  {
    term: 'Signal Noise (Dust Storm)',
    definition: 'Random jitter in telescope brightness readings caused by swirling cosmic dust or sensor interference.'
  }
];

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'band_tracer',
    name: 'Band Highlight Tracer',
    cost: 40,
    description: 'Highlights the exact days on the light curve affected by whichever ring slider you adjust.'
  },
  {
    id: 'auto_plotter',
    name: 'Auto-Plotter Assist',
    cost: 70,
    description: 'Unlocks the Auto-Plotter button to scan and nudge your most off-target ring slider closer to the telescope data.'
  },
  {
    id: 'dust_filter',
    name: 'Adaptive Dust Filter',
    cost: 90,
    description: 'Cuts micrometeorite dust storm noise by 60% and recharges the Filter Storm stabilizer twice as fast.'
  },
  {
    id: 'precision_lock',
    name: 'Precision Error Readout',
    cost: 110,
    description: 'Displays live match indicators (LOCK / ADJUST) on every ring and exomoon slider for Ace-level accuracy.'
  }
];

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    shortName: 'L1: First Ring',
    title: 'Mission 1: Single Ring & Exomoon Gap',
    subtitle: 'Tutorial — Decode your first golden ring band and hidden exomoon lane.',
    passThreshold: 82,
    impactParam: 0.08,
    hasDustStorms: false,
    stormIntervalSec: 999,
    stormDurationSec: 0,
    bands: [
      {
        id: 'main_ring',
        name: 'Primary Golden Ring',
        innerRadius: 0.22,
        outerRadius: 0.88,
        targetDensity: 0.72,
        initialDensity: 0.25,
        colorHex: 0xf6c453,
        rippleFreq: 26,
        rippleAmp: 0.09
      }
    ],
    gaps: [
      {
        id: 'gap_alpha',
        name: 'Exomoon Gap Alpha',
        centerRadius: 0.56,
        maxHalfWidth: 0.12,
        targetWidth: 0.68,
        initialWidth: 0.15,
        orbitSpeed: 0.75
      }
    ],
    introConceptIds: [],
    scienceTakeaway:
      'Great detective work! Notice how a single circular ring creates symmetric dips on both sides of Day 28, and the orbiting exomoon carves two matching bright spikes.',
    creditReward: 55
  },
  {
    id: 2,
    shortName: 'L2: Twin Disk',
    title: 'Mission 2: Twin-Band Proto-Disk',
    subtitle: 'Decode an inner dense ring and a wide outer halo with one exomoon gap.',
    passThreshold: 85,
    impactParam: 0.06,
    hasDustStorms: false,
    stormIntervalSec: 999,
    stormDurationSec: 0,
    bands: [
      {
        id: 'inner_band',
        name: 'Inner Dense Belt',
        innerRadius: 0.18,
        outerRadius: 0.54,
        targetDensity: 0.84,
        initialDensity: 0.35,
        colorHex: 0xffb347,
        rippleFreq: 32,
        rippleAmp: 0.08
      },
      {
        id: 'outer_band',
        name: 'Outer Dusty Halo',
        innerRadius: 0.56,
        outerRadius: 0.94,
        targetDensity: 0.44,
        initialDensity: 0.75,
        colorHex: 0xf6d365,
        rippleFreq: 22,
        rippleAmp: 0.11
      }
    ],
    gaps: [
      {
        id: 'gap_beta',
        name: 'Outer Exomoon Lane',
        centerRadius: 0.74,
        maxHalfWidth: 0.11,
        targetWidth: 0.74,
        initialWidth: 0.2,
        orbitSpeed: 0.55
      }
    ],
    introConceptIds: ['multi_band'],
    scienceTakeaway:
      'You decoded a two-tier disk! Outer rings cause the early and late dimming near Days 2–16 and 40–54, while inner rings govern the deep eclipse core near Day 28.',
    creditReward: 75
  },
  {
    id: 3,
    shortName: 'L3: Storm Zone',
    title: 'Mission 3: Exomoon Resonance & Dust Storms',
    subtitle: 'Filter sudden micrometeorite dust storms while decoding twin exomoon gaps.',
    passThreshold: 86,
    impactParam: 0.05,
    hasDustStorms: true,
    stormIntervalSec: 13,
    stormDurationSec: 7.5,
    bands: [
      {
        id: 'inner_core',
        name: 'Inner Core Ring',
        innerRadius: 0.17,
        outerRadius: 0.52,
        targetDensity: 0.78,
        initialDensity: 0.3,
        colorHex: 0xffa73b,
        rippleFreq: 34,
        rippleAmp: 0.1
      },
      {
        id: 'outer_veil',
        name: 'Outer Golden Veil',
        innerRadius: 0.54,
        outerRadius: 0.95,
        targetDensity: 0.58,
        initialDensity: 0.2,
        colorHex: 0xf6c453,
        rippleFreq: 28,
        rippleAmp: 0.12
      }
    ],
    gaps: [
      {
        id: 'gap_inner',
        name: 'Inner Moon Gap',
        centerRadius: 0.36,
        maxHalfWidth: 0.095,
        targetWidth: 0.62,
        initialWidth: 0.1,
        orbitSpeed: 1.05
      },
      {
        id: 'gap_outer',
        name: 'Outer Moon Gap',
        centerRadius: 0.76,
        maxHalfWidth: 0.11,
        targetWidth: 0.82,
        initialWidth: 0.25,
        orbitSpeed: 0.52
      }
    ],
    introConceptIds: ['dust_storms'],
    scienceTakeaway:
      'Excellent signal filtering! Real exoplanet astronomers deal with stellar flares and cosmic dust noise every night—stabilizing the data reveals the hidden moons.',
    creditReward: 95
  },
  {
    id: 4,
    shortName: 'L4: J1407b Full',
    title: 'Mission 4: Full 56-Day J1407b Super-Saturn',
    subtitle: 'Reconstruct the iconic 120-million-km 3-band proto-ring system & twin exomoons.',
    passThreshold: 88,
    impactParam: 0.04,
    hasDustStorms: true,
    stormIntervalSec: 11,
    stormDurationSec: 8,
    bands: [
      {
        id: 'j1407_inner',
        name: 'Inner Core Disk (0–40M km)',
        innerRadius: 0.16,
        outerRadius: 0.42,
        targetDensity: 0.9,
        initialDensity: 0.35,
        colorHex: 0xff9a36,
        rippleFreq: 38,
        rippleAmp: 0.09
      },
      {
        id: 'j1407_mid',
        name: 'Mid Golden Belt (40–80M km)',
        innerRadius: 0.43,
        outerRadius: 0.72,
        targetDensity: 0.66,
        initialDensity: 0.22,
        colorHex: 0xf6c453,
        rippleFreq: 30,
        rippleAmp: 0.13
      },
      {
        id: 'j1407_outer',
        name: 'Outer 120M-km Halo',
        innerRadius: 0.73,
        outerRadius: 0.98,
        targetDensity: 0.38,
        initialDensity: 0.7,
        colorHex: 0xffe08a,
        rippleFreq: 24,
        rippleAmp: 0.11
      }
    ],
    gaps: [
      {
        id: 'j1407_gap_1',
        name: 'J1407b Major Exomoon Gap',
        centerRadius: 0.58,
        maxHalfWidth: 0.105,
        targetWidth: 0.78,
        initialWidth: 0.15,
        orbitSpeed: 0.72
      },
      {
        id: 'j1407_gap_2',
        name: 'Outer Shepherd Moon Lane',
        centerRadius: 0.85,
        maxHalfWidth: 0.085,
        targetWidth: 0.56,
        initialWidth: 0.1,
        orbitSpeed: 0.44
      }
    ],
    introConceptIds: ['j1407b_finale'],
    scienceTakeaway:
      'Mission accomplished! You reconstructed the colossal J1407b super-ring system—over 30 concentric rings and 120 million km across—using the exact transit photometry principles astronomers use today.',
    creditReward: 140
  }
];
