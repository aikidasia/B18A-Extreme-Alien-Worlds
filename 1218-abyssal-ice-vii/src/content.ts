import { ConceptDef, ConceptId, ScenarioDef, ToolDef, TutorialStep } from './types';

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: 'Welcome to a 1,000-km Water World!',
    body:
      'Earth is only 0.02% water by mass. This rocky exoplanet is 10% water — creating a global ocean 1,000 km deep! Your mission is to pilot the research probe down to the seafloor and test whether life-essential phosphorus can escape the crushing depths.',
    hint: 'Click Next to learn how to pilot your deep-ocean probe.',
  },
  {
    title: 'Pilot Your High-Pressure Probe',
    body:
      'Dive deeper into the ocean column using W / S, Up / Down arrow keys, or the on-screen DIVE and ASCEND buttons. Watch the glowing sapphire waters darken as pressure climbs toward 10 Gigapascals (GPa)!',
    hint: 'Try diving down to collect glowing golden-emerald Phosphorus Nodes.',
  },
  {
    title: 'Read the Live P-T Phase Diagram',
    body:
      'Check the Pressure-Temperature (P-T) chart on the right. The pulsing dot tracks your probe in real time. At extreme pressure, even scorching-hot water freezes solid into exotic cubic Ice VII!',
    hint: 'Adjust the Water Mass % and Internal Heat Flux sliders anytime to see the P-T curve shift.',
  },
  {
    title: 'Balance the Phosphorus Fulcrum',
    body:
      'Exotic Ice VII can seal mineral nutrients away from the ocean above. Use your unlockable Geophysics Tools (keys 1–4) to log samples, scan ice thickness, sample hydrothermal plumes, and trigger ice convection to balance the Phosphorus Scale!',
    hint: 'Click Start Exploring to begin your expedition!',
  },
];

export const TOOLS: ToolDef[] = [
  {
    id: 'pt_probe',
    name: 'P-T Phase Probe',
    shortName: 'P-T Probe',
    keyHint: '1',
    unlockXp: 0,
    icon: '🌡️',
    summary: 'Logs exact Pressure (GPa) & Temperature (K) at your current depth (+20 XP).',
    realWorldRole: 'Deep-sea CTD (Conductivity-Temperature-Depth) sensors used on oceanography landers.',
  },
  {
    id: 'seismic_scanner',
    name: 'Seismic Ice Scanner',
    shortName: 'Ice Scanner',
    keyHint: '2',
    unlockXp: 60,
    icon: '📡',
    summary: 'Fires an acoustic sonar wave to measure Ice VI/VII thickness and reveal hidden phosphorus (+25 XP).',
    realWorldRole: 'Ice-penetrating radar & seismometers planned for icy ocean moon missions.',
  },
  {
    id: 'plume_sampler',
    name: 'Hydrothermal Plume Sampler',
    shortName: 'Plume Sampler',
    keyHint: '3',
    unlockXp: 140,
    icon: '🧪',
    summary: 'Captures hot mineral plumes from vents & deep water to boost Phosphorus Supply (+30 XP).',
    realWorldRole: 'Titanium isobaric fluid samplers deployed by deep submersibles at black smokers.',
  },
  {
    id: 'convection_modeler',
    name: 'Convection-Current Modeler',
    shortName: 'Convection Sim',
    keyHint: '4',
    unlockXp: 240,
    icon: '🌀',
    summary: 'Toggles solid-state ice convection & salty brine channels through Ice VII to deliver nutrients upward!',
    realWorldRole: 'Supercomputer planetary interior models testing nutrient transport on ocean exoplanets.',
  },
];

export const CONCEPTS: Record<ConceptId, ConceptDef> = {
  water_world: {
    id: 'water_world',
    title: 'What Is a Water World?',
    badge: 'PLANETARY SCALE',
    plainDefinition:
      'A Water World is a rocky planet with far more water than Earth — around 10% of its total mass instead of Earth’s tiny 0.02%.',
    scienceDetail:
      'With 500× more water by mass, oceans drown every mountain and plunge hundreds of kilometers deep with zero dry continents.',
    realWorldLink:
      'Astronomers study exoplanets like Kepler-138 d and GJ 1214 b to learn how deep water oceans behave across the galaxy.',
  },
  gigapascal: {
    id: 'gigapascal',
    title: 'Crushing Pressure: Gigapascals (GPa)',
    badge: 'PHYSICS UNIT',
    plainDefinition:
      'A Gigapascal (GPa) is a giant unit of pressure. Just 1 GPa equals nearly 10,000 times Earth’s air pressure at sea level!',
    scienceDetail:
      'That is about 10× stronger than the bottom of Earth’s deepest Mariana Trench. Every 100 km you dive adds roughly 1 GPa of squeezing force.',
    realWorldLink:
      'Scientists recreate multi-GPa pressures in labs using Diamond Anvil Cells that squeeze tiny water droplets between two diamonds.',
  },
  ice_vi: {
    id: 'ice_vi',
    title: 'High-Pressure Ice VI',
    badge: 'PHASE TRANSITION',
    plainDefinition:
      'Normal freezer ice (Ice Ih) floats because its molecules are spaced out. Above 0.63 GPa, pressure packs water molecules tightly into denser Ice VI that sinks!',
    scienceDetail:
      'Even when deep water is warmer than a summer day, crushing pressure forces molecules to lock into a dense crystal lattice.',
    realWorldLink:
      'Ice VI is believed to form inside massive icy moons like Jupiter’s Ganymede and Saturn’s Titan.',
  },
  ice_vii: {
    id: 'ice_vii',
    title: 'Exotic Ice VII — Hot, Rock-Hard Ice',
    badge: 'EXOTIC CRYSTAL',
    plainDefinition:
      'Above 2.2 GPa, water freezes into exotic Ice VII: a super-dense cubic crystal lattice that stays solid even above 300 °C (570 °F)!',
    scienceDetail:
      'Instead of melting from heat, the immense weight of a 1,000-km ocean locks the seafloor under hundreds of kilometers of shimmering cubic ice.',
    realWorldLink:
      'Real Ice VII was discovered trapped inside natural diamonds forged deep inside Earth’s mantle!',
  },
  phosphorus_cycle: {
    id: 'phosphorus_cycle',
    title: 'The Phosphorus Cycle & Balance Fulcrum',
    badge: 'ASTROBIOLOGY',
    plainDefinition:
      'Phosphorus is an essential building block for DNA and cell energy. On Earth, rain washes phosphorus off rocky continents into the sea.',
    scienceDetail:
      'On a water world with no continents and a thick Ice VII seafloor, phosphorus can get trapped in the rock below — starving life above unless plumes or convection lift it up.',
    realWorldLink:
      'Astrobiologists use nutrient-balance models to figure out which ocean exoplanets can support living ecosystems.',
  },
  hydrothermal_plume: {
    id: 'hydrothermal_plume',
    title: 'Hydrothermal Vents & Mineral Plumes',
    badge: 'DEEP GEOLOGY',
    plainDefinition:
      'Hydrothermal vents are underwater hot springs heated by a planet’s rocky core, shooting clouds of dissolved minerals upward.',
    scienceDetail:
      'If a water world’s interior is hot enough, superheated mineral plumes can melt local pockets at the base of the ice and carry phosphorus toward the liquid ocean.',
    realWorldLink:
      'On Earth, deep-sea hydrothermal vents support thriving ecosystems completely without sunlight.',
  },
  ice_convection: {
    id: 'ice_convection',
    title: 'Solid-State Ice Convection & Brine Plumes',
    badge: 'PLANETARY ENGINE',
    plainDefinition:
      'Even solid rock-hard ice can slowly flow over millions of years like warm taffy! Warm Ice VII rises while cooler ice sinks.',
    scienceDetail:
      'Combined with salty brine channels, solid-state convection can ferry trapped phosphorus from the rocky core up through the Ice VII mantle to the liquid ocean!',
    realWorldLink:
      'Geophysicists model ice convection to predict habitability on Europa, Enceladus, and distant ocean exoplanets.',
  },
};

export const SCENARIOS: ScenarioDef[] = [
  {
    id: 'classic_water_world',
    name: '10% Water World (1,000 km)',
    waterMassPct: 10.0,
    heatFlux: 1.0,
    description: 'Deep 1,000-km ocean with a thick exotic Ice VII seafloor barrier locking nutrients away.',
  },
  {
    id: 'hot_plume_world',
    name: 'High-Heat Hydrothermal World',
    waterMassPct: 10.0,
    heatFlux: 2.1,
    description: 'Strong internal core heat thins the Ice VII barrier and fuels powerful mineral plumes.',
  },
  {
    id: 'super_ocean',
    name: '15% Super-Ocean (1,450 km)',
    waterMassPct: 15.0,
    heatFlux: 0.9,
    description: 'Extreme crushing pressures up to 14+ GPa with a massive Ice VII crystal mantle.',
  },
  {
    id: 'earth_reference',
    name: 'Earth Reference (0.02% H₂O)',
    waterMassPct: 0.02,
    heatFlux: 1.0,
    description: 'Compare with Earth: only 11 km deep (~0.1 GPa), zero exotic ice, free rock-water nutrient cycling!',
  },
];
