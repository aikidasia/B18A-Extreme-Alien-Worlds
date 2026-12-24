import { GlossaryEntry, StageConfig } from '../types';

export const GLOSSARY: GlossaryEntry[] = [
  {
    key: 'phase_curve',
    term: 'Phase Curve',
    definition:
      'A graph showing how the total brightness of a planet changes as it orbits its star and shows us different sides—just like the phases of Earth’s Moon.',
    analogy:
      'Imagine holding a warm lamp-lit basketball in a dark room and walking around it. Even from far away, you can tell which side is brightest by watching the glow rise and fall.',
    mission: 'Measured by Spitzer, Hubble, and the James Webb Space Telescope (JWST).',
  },
  {
    key: 'tidally_locked',
    term: 'Tidally Locked',
    definition:
      'When a planet’s spin matches its orbit so the exact same side always faces its star (permanent day) and the opposite side faces deep space (permanent night).',
    analogy:
      'Earth’s Moon is tidally locked to Earth—that is why we always see the same face of the Moon in the night sky.',
    mission: 'Most close-orbiting "Hot Jupiter" exoplanets are tidally locked.',
  },
  {
    key: 'substellar_point',
    term: 'Substellar Point (0° Longitude)',
    definition:
      'The spot on a planet where the host star hangs directly overhead at high noon, receiving the strongest starlight.',
    analogy:
      'Think of it as the "permanent noon" bullseye on a tidally locked planet.',
    mission: 'Maps of tidally locked worlds place 0° longitude right at the Substellar Point.',
  },
  {
    key: 'jet_stream',
    term: 'Eastward Jet Stream (Hotspot Shift)',
    definition:
      'Super-fast winds blowing thousands of miles per hour around the equator that push the hottest air east of the Substellar Point.',
    analogy:
      'Like blowing across the top of a hot cup of soup—the warmest steam drifts downwind instead of staying straight in the middle!',
    mission: 'First mapped on HD 189733b, where the hotspot sits ~30°–40° East of noon.',
  },
  {
    key: 'morning_clouds',
    term: 'Morning Cloud Deck',
    definition:
      'Bright, reflective clouds made of tiny mineral droplets (like liquid rock or silicates) that form on the cooler western "morning" side of a hot exoplanet.',
    analogy:
      'Just like cool morning fog forms before sunrise on Earth, alien mineral clouds condense where hot nightside winds cool down.',
    mission: 'Kepler-7b revealed huge reflective cloud decks covering its western hemisphere.',
  },
  {
    key: 'infrared',
    term: 'Infrared Light (Thermal Glow)',
    definition:
      'A kind of light invisible to human eyes that warm objects glow with. Hotter regions shine much brighter in infrared than cooler regions.',
    analogy:
      'Thermal night-vision cameras use infrared light to see warm animals or heat leaks in a dark house.',
    mission: 'JWST observes in infrared so exoplanets shine brighter compared to their stars.',
  },
  {
    key: 'adaptive_optics',
    term: 'Adaptive Optics (Deformable Mirrors)',
    definition:
      'Special flexible telescope mirrors on Earth that bend hundreds of times per second to cancel out the blurry "twinkling" caused by Earth’s moving air.',
    analogy:
      'Like noise-canceling headphones, but for starlight—the mirror creates the exact opposite wiggle to flatten out atmospheric jitter!',
    mission: 'Used at giant mountain observatories like the Very Large Telescope (VLT) and Keck.',
  },
  {
    key: 'secondary_eclipse',
    term: 'Secondary Eclipse (Ingress & Egress)',
    definition:
      'The moment an exoplanet slides behind its host star (Ingress) and then peeks back out on the other side (Egress).',
    analogy:
      'Like slowly sliding a curtain across a glowing painting—watching how fast the brightness drops tells you exactly where the brightest spots are, slice by slice!',
    mission: 'Eclipse mapping lets astronomers resolve both latitude (north–south) and longitude (east–west).',
  },
  {
    key: 'inverse_mapping',
    term: 'Inverse Mapping',
    definition:
      'Working backward from a 1D brightness wave (the data) to reconstruct a 2D picture of the planet’s weather.',
    analogy:
      'Like figuring out the shape of an object by studying its shadow from every angle.',
    mission: 'Core technique of modern exoplanet meteorology.',
  },
];

export const STAGES: StageConfig[] = [
  {
    id: 1,
    code: 'STAGE 1',
    name: 'HD-189b: Scorching Super-Rotator',
    subtitle: 'Phase Curves & Eastward Jet Streams',
    targetAccuracy: 90,
    unlocksClouds: false,
    hasAdaptiveOptics: false,
    hasEclipseSlicer: false,
    aoTargetFreq: 50,
    aoTargetDamp: 50,
    starColor: '#fbbf24',
    starCoreColor: '#fef9c3',
    discoveryTitle: 'Super-Rotating Jet Stream Discovered!',
    discoverySummary:
      'You inverted the 1-pixel phase curve and uncovered a scorching 2,100 K hotspot blown +35° East of the Substellar Point!',
    realWorldNote:
      'Real astronomers made this exact discovery on exoplanet HD 189733b using the Spitzer Space Telescope: because the infrared peak arrived BEFORE the secondary eclipse, they proved supersonic 5,000 mph winds were pushing heat eastward!',
    wizardSteps: [
      {
        badge: 'TUTORIAL • STEP 1 OF 3',
        title: 'Smaller Than One Single Pixel!',
        body: 'Look at the top-left panel: our exoplanet HD-189b is 64 light-years away. Even to a giant space telescope, it is a single glowing dot—a 1×1 pixel! Yet we can still map its weather by tracking how its infrared glow rises and falls as it orbits.',
        analogy:
          'Think of walking around a warm campfire with your eyes closed: you can still tell which side is hottest just by feeling the warmth rise and fall!',
        vocabKeys: ['tidally_locked', 'infrared'],
        highlightPanel: 'orbital',
      },
      {
        badge: 'TUTORIAL • STEP 2 OF 3',
        title: 'Read the Optics Wave Oscilloscope',
        body: 'In the bottom-left Oscilloscope, the glowing cyan wave is the Observed Phase Curve from the telescope. Notice how the brightness peaks BEFORE Phase 0.50 (Secondary Eclipse)—that is a clue that the hottest spot is pushed East of 0°!',
        analogy:
          'When the orange Model Curve lines up right on top of the cyan Observed Curve, your weather map matches the real planet!',
        vocabKeys: ['phase_curve', 'jet_stream'],
        highlightPanel: 'scope',
      },
      {
        badge: 'TUTORIAL • STEP 3 OF 3',
        title: 'Paint the Alien Weather Map',
        body: 'Drag across the Exoplanet Weather Map on the right with the Heat + brush to paint the scorching hotspot (and Cool - if you paint too much). Watch your orange Model Curve shift in real time. Reach 90% Match to lock in your discovery!',
        analogy:
          'Tip: 0° is permanent noon (Substellar Point). Try painting a bright equatorial hotspot shifted slightly East (toward +35°) and keeping the nightside (-180° / +180°) cool!',
        vocabKeys: ['substellar_point', 'inverse_mapping'],
        highlightPanel: 'map',
      },
    ],
  },
  {
    id: 2,
    code: 'STAGE 2',
    name: 'Kepler-7b: Morning Cloud Deck',
    subtitle: 'Reflective Clouds on the Western Terminator',
    targetAccuracy: 90,
    unlocksClouds: true,
    hasAdaptiveOptics: false,
    hasEclipseSlicer: false,
    aoTargetFreq: 50,
    aoTargetDamp: 50,
    starColor: '#fde047',
    starCoreColor: '#ffffff',
    discoveryTitle: 'Alien Morning Cloud Deck Mapped!',
    discoverySummary:
      'You combined thermal heat mapping with reflective mineral clouds on the cooler western morning hemisphere (-110° to -20°), explaining the lopsided dip in the phase curve!',
    realWorldNote:
      'On the real exoplanet Kepler-7b, astronomers used Kepler and Spitzer together to discover huge, bright clouds covering the western "morning" half of the planet, while the eastern "evening" half stays clear and blazing hot.',
    wizardSteps: [
      {
        badge: 'NEW SYSTEM UNLOCKED • CLOUDS',
        title: 'Reflective Morning Clouds',
        body: 'New tool unlocked: Cloud + and Clear Cloud! On hot exoplanets, vaporized rock and minerals blow around to the cooler western "morning" side (-90° longitude) and condense into thick, reflective cloud decks.',
        analogy:
          'Like cool morning fog blanketing a valley before sunrise, thick clouds trap heat below and make the morning side look dimmer in infrared—creating a dip after Phase 0.50!',
        vocabKeys: ['morning_clouds', 'phase_curve'],
        highlightPanel: 'map',
      },
      {
        badge: 'STAGE 2 OBJECTIVE',
        title: 'Balance Heat & Clouds',
        body: 'First paint the hot dayside and eastward jet stream (+30° East) with Heat +. Then switch to the Cloud + brush and paint a cloud deck across the morning side (-110° to -20°) until your orange wave hugs the cyan Observed Curve at ≥90%!',
        analogy:
          'Hint: If your orange curve is too high between Phase 0.60 and 0.85, add more reflective clouds on the morning (-90°) side!',
        vocabKeys: ['substellar_point', 'jet_stream'],
        highlightPanel: 'scope',
      },
    ],
  },
  {
    id: 3,
    code: 'STAGE 3',
    name: 'WASP-43b: Ground Array & Mirrors',
    subtitle: 'Adaptive Optics Atmospheric De-Jittering',
    targetAccuracy: 90,
    unlocksClouds: true,
    hasAdaptiveOptics: true,
    hasEclipseSlicer: false,
    aoTargetFreq: 74,
    aoTargetDamp: 62,
    starColor: '#fb923c',
    starCoreColor: '#ffedd5',
    discoveryTitle: 'Ground Array Signal Cleared & Inverted!',
    discoverySummary:
      'You tuned the mountain observatory’s Adaptive Optics deformable mirrors to cancel Earth’s atmospheric turbulence, then mapped WASP-43b’s intense dayside-nightside contrast and morning clouds!',
    realWorldNote:
      'Giant mountain observatories like the Very Large Telescope (VLT) in Chile fire laser guide stars into the sky and flex thin glass mirrors 1,000 times per second to undo the twinkling of Earth’s atmosphere.',
    wizardSteps: [
      {
        badge: 'NEW TOOL UNLOCKED • ADAPTIVE OPTICS',
        title: 'Taming Earth’s Twinkling Air',
        body: 'You are now observing from a Ground Telescope Array high on a desert mountain! Look at the cyan Observed Curve—Earth’s turbulent air is making the signal jitter wildly.',
        analogy:
          'It is like trying to read a street sign through shimmering heat waves over a summer highway. Adaptive Optics mirrors bend in real time to cancel the shimmer!',
        vocabKeys: ['adaptive_optics', 'infrared'],
        highlightPanel: 'scope',
      },
      {
        badge: 'STAGE 3 OBJECTIVE',
        title: 'Tune the Deformable Mirrors First',
        body: 'Slide the AO Mirror Freq and Damping controls under the Oscilloscope until the jitter drops and the badge turns green (AO LOCKED). Once the cyan wave is crystal clear, paint WASP-43b’s scorching eastern hotspot and chilly cloudy nightside to reach ≥90%!',
        analogy:
          'Watch the cyan wave steady itself as you approach the sweet spot on both sliders!',
        vocabKeys: ['adaptive_optics', 'inverse_mapping'],
        highlightPanel: 'scope',
      },
    ],
  },
  {
    id: 4,
    code: 'STAGE 4',
    name: 'HD-209b: Eclipse Slicer Finale',
    subtitle: 'Secondary Eclipse Ingress & Egress Mapping',
    targetAccuracy: 90,
    unlocksClouds: true,
    hasAdaptiveOptics: true,
    hasEclipseSlicer: true,
    aoTargetFreq: 38,
    aoTargetDamp: 80,
    starColor: '#facc15',
    starCoreColor: '#fefce8',
    discoveryTitle: 'Full 2D Eclipse Weather Map Complete!',
    discoverySummary:
      'Master Astronomer! By combining Adaptive Optics, full-orbit Phase Curves, and Secondary Eclipse Ingress/Egress slicing, you resolved both longitude AND latitude—pinpointing an equatorial jet stream plus cool polar cloud caps!',
    realWorldNote:
      'Eclipse mapping with JWST is how astronomers create true 2D latitude-and-longitude weather maps of planets hundreds of light-years away, without ever resolving a single pixel!',
    wizardSteps: [
      {
        badge: 'FINAL TOOL UNLOCKED • ECLIPSE SLICER',
        title: 'Slicing the Planet Behind Its Star',
        body: 'A normal phase curve blends north and south latitudes together. To map latitude too, astronomers zoom into the Secondary Eclipse—when the star’s curved edge sweeps across the planet during Ingress (hiding) and Egress (reappearing)!',
        analogy:
          'Imagine sliding a curved curtain across a glowing lantern: the exact shape of the dimming curve reveals whether the glow is concentrated near the equator or spread toward the poles!',
        vocabKeys: ['secondary_eclipse', 'inverse_mapping'],
        highlightPanel: 'scope',
      },
      {
        badge: 'FINAL CHALLENGE',
        title: 'Full Observatory Workflow',
        body: '1) Lock in the Adaptive Optics mirrors to clear atmospheric jitter. 2) Click "Eclipse Slicer" on the Oscilloscope to inspect the zoomed Ingress/Egress steps. 3) Paint a tight scorching equatorial hotspot (+25° East) with cool polar cloud caps near the top & bottom latitudes to hit ≥90%!',
        analogy:
          'You now command the complete toolkit of a real-world exoplanet meteorologist!',
        vocabKeys: ['secondary_eclipse', 'morning_clouds'],
        highlightPanel: 'map',
      },
    ],
  },
];
