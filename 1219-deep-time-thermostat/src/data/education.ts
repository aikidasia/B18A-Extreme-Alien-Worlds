import { EraEvent, GlossaryEntry, TutorialStep } from '../types';

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'step-sun',
    badge: 'STEP 1 OF 4 · THE FAINT YOUNG SUN',
    title: '4.5 Billion Years Ago, the Sun Was 30% Dimmer!',
    body: 'Welcome, Planetary Geochemist! Early Earth received far less sunlight than today—it should have frozen solid. Your mission is to guide Earth across 5 billion years as the Sun steadily brightens.',
    highlightTarget: 'sun',
    ctaLabel: 'Next: Temperature Goal →',
  },
  {
    id: 'step-temp',
    badge: 'STEP 2 OF 4 · THE HABITABLE ZONE',
    title: 'Keep Surface Water Liquid (0°C to 50°C)',
    body: 'Watch the Temperature Gauge at the top. Below 0°C, ice spreads and reflects sunlight (Snowball Earth). Above 50°C, oceans begin to steam away (Runaway Greenhouse). Aim near 15°C for maximum score!',
    highlightTarget: 'temp',
    ctaLabel: 'Next: Volcanic Warming →',
  },
  {
    id: 'step-volcano',
    badge: 'STEP 3 OF 4 · VOLCANOES VS. RAIN',
    title: 'Two Forces Control Earth’s CO₂ Blanket',
    body: 'Volcanoes pump CO₂ into the sky (amber upward arrows), warming Earth. Rain dissolves CO₂ and washes it into silicate rocks (cyan downward arrows), cooling Earth.',
    highlightTarget: 'volcano',
    ctaLabel: 'Next: The Balance Scale →',
  },
  {
    id: 'step-balance',
    badge: 'STEP 4 OF 4 · THE NATURAL THERMOSTAT',
    title: 'Use the Balance Scale & Auto-Feedback',
    body: 'When Auto-Feedback is ON, cooler weather slows rain so volcanic CO₂ builds up and re-warms Earth automatically! Try turning it OFF to feel how hard manual control is, or test Supervolcano and Mountain Uplift events.',
    highlightTarget: 'balance',
    ctaLabel: "Let's Play!",
  },
];

export const ERA_EVENTS: EraEvent[] = [
  {
    id: 'era-faint-sun',
    triggerGyr: 0.22,
    eraLabel: '4.3 Ga · Hadean / Archean',
    title: 'The Faint Young Sun Paradox',
    subtitle: 'Sun at 70% Brightness — High CO₂ Saves the Oceans',
    summary:
      '4.5 billion years ago, our young Sun was 30% dimmer. Without a thick blanket of volcanic carbon dioxide (hundreds of times today’s level), Earth would have been a frozen ice ball.',
    realWorldLink:
      'Geologists found 4-billion-year-old rounded zircon crystals in Australia that prove liquid oceans existed even under the dim early Sun.',
    tip: 'Notice how high atmospheric CO₂ starts! As the Sun brightens, watch the weathering scale gradually drain extra CO₂.',
    unlocksTerms: ['faint-young-sun', 'greenhouse-effect'],
  },
  {
    id: 'era-continents',
    triggerGyr: 1.3,
    eraLabel: '3.2 Ga · Archean Eon',
    title: 'Continents Rise from the Sea',
    subtitle: 'Silicate Rock Weathering Begins',
    summary:
      'Plate tectonics pushes the first large granite continents above sea level. Rain mixes with CO₂ to form weak carbonic acid, dissolving silicate rocks and locking carbon into ocean limestone.',
    realWorldLink:
      'Every time rain erodes a granite mountain, it pulls a tiny amount of CO₂ out of the atmosphere and stores it safely in seafloor carbonate rock.',
    tip: 'Watch the cyan downward arrows: warmer air makes more rain, which speeds up weathering automatically when Auto-Feedback is ON.',
    unlocksTerms: ['silicate-weathering', 'carbonate-silicate-cycle'],
  },
  {
    id: 'era-huronian',
    triggerGyr: 2.3,
    eraLabel: '2.2 Ga · Paleoproterozoic',
    title: 'Huronian Ice Shock!',
    subtitle: 'Rapid Cooling Tests Ice-Albedo Feedback',
    summary:
      'A sudden drop in early greenhouse gases chills the planet! As bright white ice sheets expand, they reflect more sunlight back into space—making Earth cool even faster.',
    realWorldLink:
      'Ancient glacial boulders found in Ontario, Canada record Earth’s very first global ice age over 2 billion years ago.',
    tip: 'If Earth dips near 0°C, boost Volcanic Activity or let Auto-Feedback slow rain so volcanic CO₂ rescues the planet!',
    unlocksTerms: ['albedo', 'snowball-earth'],
    perturbation: {
      durationSimSec: 10,
      volcanicMult: 0.78,
      weatheringMult: 1.25,
      tempOffsetC: -9,
      accentColor: '#38bdf8',
    },
  },
  {
    id: 'era-rodinia',
    triggerGyr: 3.75,
    eraLabel: '0.75 Ga · Neoproterozoic',
    title: 'Supercontinent Rodinia Breaks Up',
    subtitle: 'Tropical Rifting Accelerates Weathering',
    summary:
      'The giant supercontinent Rodinia splits apart near the warm equator. Heavy tropical rain pours over fresh volcanic rock, draining CO₂ at high speed and risking another Snowball Earth!',
    realWorldLink:
      'Scientists think the breakup of Rodinia triggered the Cryogenian "Snowball Earth" glaciations right before complex animal life evolved.',
    tip: 'Watch the Balance Scale tip toward Weathering! Increase Volcanic Outgassing or reduce Weathering if temperature drops too fast.',
    unlocksTerms: ['plate-tectonics', 'negative-feedback'],
    perturbation: {
      durationSimSec: 11,
      volcanicMult: 0.9,
      weatheringMult: 1.65,
      tempOffsetC: -6,
      accentColor: '#22d3ee',
    },
  },
  {
    id: 'era-supervolcano',
    triggerGyr: 4.25,
    eraLabel: '0.25 Ga · End-Permian',
    title: 'Siberian Supervolcano Eruption!',
    subtitle: 'Massive Volcanic CO₂ Surge',
    summary:
      'Enormous volcanic fissures erupt across Siberia for hundreds of thousands of years, flooding the sky with carbon dioxide and pushing surface temperatures dangerously high!',
    realWorldLink:
      'The Siberian Traps covered an area larger than Western Europe in lava and caused rapid global warming 252 million years ago.',
    tip: 'Watch the amber arrows surge! Dial down Volcanic Activity or boost Continental Weathering to prevent a hothouse crisis.',
    unlocksTerms: ['volcanic-outgassing'],
    perturbation: {
      durationSimSec: 10,
      volcanicMult: 2.1,
      weatheringMult: 0.95,
      tempOffsetC: 8,
      accentColor: '#fb923c',
    },
  },
  {
    id: 'era-himalayas',
    triggerGyr: 4.45,
    eraLabel: '0.05 Ga · Cenozoic Era',
    title: 'Himalayan Mountain Uplift',
    subtitle: 'Fresh Silicate Rock Cools Modern Earth',
    summary:
      'India collides with Asia, thrusting up the towering Himalayan mountains. Fresh exposed silicate rock and monsoon rains draw down CO₂, cooling Earth into its modern ~15°C sweet spot.',
    realWorldLink:
      'Geochemists measure dissolved calcium and bicarbonate in Himalayan rivers today to track Earth’s thermostat in real time.',
    tip: 'You are passing Present Day (0.0 Ga, 100% Sun)! Get ready for the brightening future Sun.',
    unlocksTerms: ['habitable-zone'],
    perturbation: {
      durationSimSec: 8,
      volcanicMult: 1.0,
      weatheringMult: 1.38,
      tempOffsetC: -2,
      accentColor: '#34d399',
    },
  },
  {
    id: 'era-future-sun',
    triggerGyr: 4.72,
    eraLabel: '+0.22 Ga · Far Future',
    title: 'The Brightening Future Sun',
    subtitle: 'Approaching the Inner Edge of the Habitable Zone',
    summary:
      'As the Sun ages, its core fuses hydrogen faster and shines brighter than ever (103%+). Even with very low CO₂, Earth feels the heat as it approaches the Runaway Greenhouse threshold.',
    realWorldLink:
      'In roughly 1 billion years, our brightening Sun will eventually push Earth’s thermostat to its limit—just like Venus experienced billions of years ago.',
    tip: 'Keep Volcanic Activity low and Weathering strong to guide Earth safely to +0.5 Ga!',
    unlocksTerms: ['runaway-greenhouse'],
    perturbation: {
      durationSimSec: 10,
      volcanicMult: 1.15,
      weatheringMult: 0.88,
      tempOffsetC: 5,
      accentColor: '#f59e0b',
    },
  },
];

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    id: 'faint-young-sun',
    term: 'Faint Young Sun',
    category: 'Solar',
    shortDef: '4.5 billion years ago, the Sun was about 30% dimmer than today because its core had less helium and fused fuel more slowly.',
    analogy: 'Like a campfire that starts small and glows brighter as the coals heat up over hours.',
  },
  {
    id: 'greenhouse-effect',
    term: 'Greenhouse Effect',
    category: 'Atmosphere',
    shortDef: 'Gases like CO₂ let sunlight in, then trap outgoing heat energy so the planet stays warmer than bare rock in space.',
    analogy: 'Like a cozy blanket on a cold night—more CO₂ means a thicker blanket.',
  },
  {
    id: 'silicate-weathering',
    term: 'Silicate Weathering',
    category: 'Geology',
    shortDef: 'Rainwater absorbs CO₂ from the air and chemically reacts with silicate rocks (like granite), washing carbon into rivers and locking it into ocean rocks.',
    analogy: 'Like a planetary rain-powered sponge that scrubs CO₂ out of the sky.',
  },
  {
    id: 'carbonate-silicate-cycle',
    term: 'Carbonate-Silicate Cycle',
    category: 'Feedback',
    shortDef: 'Earth’s billion-year carbon loop: volcanoes release CO₂ into the air, rain weathers it into ocean limestone, and plate tectonics recycles that rock back into volcanoes.',
    analogy: 'Like a home thermostat connected to both a heater (volcanoes) and an air conditioner (weathering rain).',
  },
  {
    id: 'albedo',
    term: 'Albedo (Reflectivity)',
    category: 'Feedback',
    shortDef: 'How much sunlight a surface reflects back to space. Bright white ice has high albedo (reflects heat), while dark blue oceans have low albedo (absorb heat).',
    analogy: 'Like wearing a white shirt vs. a black shirt on a sunny day.',
  },
  {
    id: 'snowball-earth',
    term: 'Snowball Earth',
    category: 'Feedback',
    shortDef: 'A deep-freeze state (< 0°C) where ice spreads toward the equator. Because rain stops, silicate weathering halts—allowing volcanic CO₂ to eventually melt the ice!',
    analogy: 'A planetary freezer that slowly defrosts once the heater (volcanoes) runs long enough.',
  },
  {
    id: 'plate-tectonics',
    term: 'Plate Tectonics',
    category: 'Geology',
    shortDef: 'The slow movement of Earth’s rocky crustal plates, which builds mountains for weathering and powers volcanoes that recycle trapped CO₂.',
    analogy: 'Earth’s giant conveyor belt for recycling rock and carbon.',
  },
  {
    id: 'negative-feedback',
    term: 'Negative Feedback Loop',
    category: 'Feedback',
    shortDef: 'A self-correcting process where a change triggers a response that pushes back in the opposite direction, keeping temperature stable.',
    analogy: 'When a room gets too warm, the thermostat turns on cooling; when it gets too cold, it lets heat build up.',
  },
  {
    id: 'volcanic-outgassing',
    term: 'Volcanic Outgassing',
    category: 'Geology',
    shortDef: 'The steady release of CO₂ and other gases from volcanoes and mid-ocean ridges into the atmosphere.',
    analogy: 'Earth’s natural carbon chimney that keeps the atmosphere from running out of greenhouse gas.',
  },
  {
    id: 'habitable-zone',
    term: 'Habitable Zone',
    category: 'Solar',
    shortDef: 'The "Goldilocks" orbital range around a star where a rocky planet with an atmosphere can keep liquid water on its surface (0°C to 50°C here).',
    analogy: 'Not too close to the fire, not too far—just right for liquid oceans.',
  },
  {
    id: 'runaway-greenhouse',
    term: 'Runaway Greenhouse',
    category: 'Atmosphere',
    shortDef: 'When a planet gets so hot (> 50°C) that oceans evaporate into thick water-vapor clouds, trapping even more heat until all surface water boils away.',
    analogy: 'Like a parked car in summer sun with the windows rolled up—trapped heat feeds on itself.',
  },
];
