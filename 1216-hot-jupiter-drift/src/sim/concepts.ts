import type { ConceptId, ConceptPopupData, TutorialStep } from '../types';

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: 'Welcome, Planetary Modeler!',
    body: 'In our Solar System, giant planets like Jupiter live far out past the glowing cyan Frost Line (2.7 AU), where ice helps giant cores grow. Yet telescopes found hundreds of "Hot Jupiters" roasting closer than Mercury!',
    highlightTarget: 'canvas',
    tip: 'Watch Hyperion-J (the banded amber gas giant) spiral inward from 4.6 AU.'
  },
  {
    title: '1. Gas-Disk Viscosity (Type-II Drift)',
    body: 'Young stars are surrounded by a swirling amber disk of gas and dust. Turn up Gas-Disk Viscosity to make the thick gas drag the giant smoothly inward until it halts gently at the Inner Disk Edge.',
    highlightTarget: 'viscosity-control',
    tip: 'High viscosity damps wild orbits and keeps the giant on a calm, circular spiral.'
  },
  {
    title: '2. Binary Companion Tilt (Kozai-Lidov)',
    body: 'Turn on the distant Binary Companion star and tilt its orbit past 39.2°. Its angled gravity stretches the giant\'s path into a needle-like plunge—turning it into a cosmic bowling ball that scatters rocky worlds!',
    highlightTarget: 'binary-control',
    tip: 'Watch the purple companion ring tilt as you drag the angle slider.'
  },
  {
    title: '3. Compare Scenarios & Telescope Log',
    body: 'Try the "Gentle Halt" and "Bowling Ball" presets, adjust speed (1x–4x), and watch the Exoplanet Telescope Log classify the solar system you build in real time.',
    highlightTarget: 'presets-control',
    tip: 'You can replay this guide or check plain-English terms anytime with the ? button.'
  }
];

export const CONCEPT_POPUPS: Record<ConceptId, ConceptPopupData> = {
  type2_migration: {
    id: 'type2_migration',
    badge: 'CONCEPT UNLOCKED · 1/5',
    title: 'Type-II Disk Migration',
    summary:
      'Hyperion-J is so massive that its gravity clears a dark circular lane—a gap—inside the swirling amber gas disk. As the surrounding gas slowly flows toward the star, it carries the giant planet inward along with it.',
    plainTerm: 'Viscosity',
    plainDefinition:
      'How "thick" or syrupy the gas disk is. Higher viscosity pushes gas—and the giant planet trapped in its gap—inward much faster.',
    realWorldFact:
      'Astronomers using the ALMA radio telescope in Chile have directly photographed dark planet-carved gaps inside real baby star disks like HL Tauri.'
  },
  frost_line: {
    id: 'frost_line',
    badge: 'CONCEPT UNLOCKED · 2/5',
    title: 'Crossing the Frost Line',
    summary:
      'Your giant planet just crossed the 2.7 AU Frost Line! Beyond this icy boundary, water freezes solid so giant cores can rapidly gather massive gas envelopes. Inside it, planets must survive scorching starlight.',
    plainTerm: 'Frost Line (Snow Line)',
    plainDefinition:
      'The distance from a star where space gets cold enough for water vapor to freeze into solid ice grains.',
    realWorldFact:
      'In our own Solar System, the Frost Line sits inside the Asteroid Belt between Mars and Jupiter—separating rocky inner worlds from outer gas giants.'
  },
  kozai_lidov: {
    id: 'kozai_lidov',
    badge: 'CONCEPT UNLOCKED · 3/5',
    title: 'Kozai-Lidov Eccentricity Pumping',
    summary:
      'With the binary companion tilted past the critical 39.2° angle, its tug-of-war gravity rhythmically stretches Hyperion-J\'s orbit into a steep, elongated ellipse that dives deep into the inner system.',
    plainTerm: 'Eccentricity (e)',
    plainDefinition:
      'How stretched-out an orbit is. e = 0.00 is a perfect circle; e = 0.80 is a long, narrow oval that swoops dangerously close to the star.',
    realWorldFact:
      'Many real Hot Jupiters orbit backwards or sideways relative to their host star\'s spin—a smoking-gun clue that Kozai-Lidov tilting shook up their system!'
  },
  scattering: {
    id: 'scattering',
    badge: 'CONCEPT UNLOCKED · 4/5',
    title: 'Hot-Jupiter Bowling Ball Scattering!',
    summary:
      'A plunging gas giant packs hundreds of times more mass than a rocky planet. When it swoops past an inner world, its gravitational slingshot flings the smaller planet onto a wild orbit—or ejects it into deep space!',
    plainTerm: 'Gravitational Slingshot',
    plainDefinition:
      'A close pass where a massive planet transfers huge orbital energy to a smaller world, flinging it away like a cue ball hitting a marble.',
    realWorldFact:
      'Space telescopes like Kepler and TESS found that most Hot Jupiters are lonely—confirming that violent migrations often clear out inner Earth-like neighbors.'
  },
  inner_edge_halt: {
    id: 'inner_edge_halt',
    badge: 'CONCEPT UNLOCKED · 5/5',
    title: 'Hot Jupiter Formed at Inner Disk Edge!',
    summary:
      'Hyperion-J has reached the inner magnetic cavity (~0.06 AU)—closer to its star than Mercury is to our Sun! With no more gas inside this cavity to drag it further, the roasting giant halts in a blazing 5-day orbit.',
    plainTerm: 'Hot Jupiter',
    plainDefinition:
      'A gas giant planet orbiting extremely close to its star (under 0.1 AU), with glowing clouds heated above 1,000 °C.',
    realWorldFact:
      '51 Pegasi b, the very first exoplanet found around a Sun-like star in 1995, was a Hot Jupiter orbiting in just 4.2 Earth days—earning the 2019 Nobel Prize in Physics.'
  }
};

export const GLOSSARY_ITEMS: Array<{ term: string; def: string }> = [
  {
    term: 'AU (Astronomical Unit)',
    def: 'The average distance from Earth to the Sun (~150 million km). Mercury is at 0.39 AU; Jupiter is at 5.2 AU.'
  },
  {
    term: 'Semi-Major Axis (a)',
    def: 'The average orbital distance from a planet to its star, measured in AU.'
  },
  {
    term: 'Eccentricity (e)',
    def: 'How oval-shaped an orbit is: 0.00 is a circle, while 0.85 is a stretched, plunging oval.'
  },
  {
    term: 'Frost Line (2.7 AU)',
    def: 'The icy border where water freezes solid, giving giant planets enough material to form.'
  },
  {
    term: 'Gas-Disk Viscosity',
    def: 'How thick and sticky the swirling protoplanetary gas disk is; drives Type-II inward migration.'
  },
  {
    term: 'Kozai-Lidov Effect',
    def: 'When a companion star tilted above 39.2° stretches a planet\'s orbit into dramatic inner-system plunges.'
  }
];
