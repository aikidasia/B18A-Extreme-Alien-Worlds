import type { GlossaryEntry, StageConfig, TutorialStep } from './types';

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: 'Welcome to HD 189733b',
    body:
      'From a distance, this exoplanet looks like a calm, deep-cobalt marble like Earth. In reality, it is a "Hot Jupiter" gas giant orbiting scorchingly close to its star—with temperatures over 1,000°C and winds whipping sideways at 8,700 km/h (seven times the speed of sound)!',
    callout:
      'Your Mission: Act as an exoplanet meteorologist. Decode infrared heat maps, track molten silicate glass clouds, and keep your sensors calibrated during sudden Thermal Surges.',
  },
  {
    title: 'Reading the Phase-Curve Heat Map',
    body:
      'HD 189733b is tidally locked, so one side always faces its star (the 0° Substellar Point). Normally, the hottest spot would sit right at 0°. Instead, fierce supersonic winds blow the hottest gas eastward (+20° to +45°E), shifting the infrared brightness peak earlier in the Phase Curve graph.',
    callout:
      'Try It: Drag directly on the glowing cobalt planet (or move the sliders) to line up your cyan reticle with the orange thermal hotspot, then press "Lock Jet Telemetry".',
  },
  {
    title: 'Instruments & Thermal Surges',
    body:
      'As your shift progresses, you will unlock the Silicate Layer scanner (to see why glass rain makes the planet cobalt blue) and the Thermal Spectrometer (to measure infrared heat peaks).',
    callout:
      'Watch Out: Sudden Thermal Surges send red-gold shockwaves across the planet and shove the hotspot eastward. Recalibrate quickly before Sensor Integrity drops!',
  },
];

export const STAGES: StageConfig[] = [
  {
    index: 0,
    name: 'Baseline Scan',
    unlockedTabs: ['phase'],
    lesson: {
      badge: 'SHIFT 1 · PHASE-CURVE MAPPER',
      title: 'How Supersonic Winds Shift a Planet’s Hotspot',
      body:
        'A "phase curve" tracks how bright a planet glows in infrared heat as it orbits its star. Because HD 189733b has an 8,700 km/h equatorial jet stream, the hottest glowing patch is pushed east of the point directly facing the star.',
      analogy:
        'Real-World Connection: Think of holding a marshmallow near a campfire while spinning it fast—the hottest scorch mark shifts away from the flame in the direction of motion.',
    },
    tasks: [
      {
        id: 's1_t1',
        tab: 'phase',
        prompt: 'Lock the eastward Hotspot Shift and supersonic Jet Speed',
        targetLongitude: 28,
        targetWindKmh: 7800,
        targetAltitudeKm: 62,
        targetSpec: [48, 76, 62],
        baseTempC: 1020,
      },
      {
        id: 's1_t2',
        tab: 'phase',
        prompt: 'Jet stream accelerating! Track the new Mach 7 hotspot shift',
        targetLongitude: 36,
        targetWindKmh: 8700,
        targetAltitudeKm: 64,
        targetSpec: [52, 82, 68],
        baseTempC: 1085,
      },
    ],
  },
  {
    index: 1,
    name: 'Silicate Glass Rain',
    unlockedTabs: ['phase', 'silicate'],
    lesson: {
      badge: 'SHIFT 2 · SILICATE CONDENSATION',
      title: 'Why HD 189733b Looks Cobalt Blue',
      body:
        'Earth looks blue because of oceans and nitrogen air. HD 189733b has no oceans—at 1,000°C, tiny grains of silicate mineral (the same stuff in sand and glass) vaporize, rise, and cool into microscopic molten glass droplets that scatter deep cobalt-blue starlight.',
      analogy:
        'Real-World Connection: Just like water vapor condenses into rain clouds at a specific altitude on Earth, silicate rock vapor condenses into sideways-blowing glass rain in HD 189733b’s upper clouds.',
    },
    tasks: [
      {
        id: 's2_t1',
        tab: 'silicate',
        prompt: 'Match the Silicate Condensation Altitude for peak cobalt scattering',
        targetLongitude: 34,
        targetWindKmh: 8500,
        targetAltitudeKm: 68,
        targetSpec: [55, 80, 64],
        baseTempC: 1065,
      },
      {
        id: 's2_t2',
        tab: 'silicate',
        prompt: 'Upper clouds warming—find the higher silicate glass deck',
        targetLongitude: 38,
        targetWindKmh: 8900,
        targetAltitudeKm: 82,
        targetSpec: [58, 86, 70],
        baseTempC: 1110,
      },
    ],
  },
  {
    index: 2,
    name: 'Thermal Spectrometer',
    unlockedTabs: ['phase', 'silicate', 'spectrometer'],
    lesson: {
      badge: 'SHIFT 3 · THERMAL SPECTROMETER',
      title: 'Reading Infrared Fingerprints of Molten Glass',
      body:
        'A Thermal Spectrometer splits invisible infrared heat light into separate wavelength bands (measured in micrometers, µm). Each gas and cloud layer—water vapor, silicate glass, and deep thermal friction—leaves a unique peak on the graph.',
      analogy:
        'Real-World Connection: Space telescopes like Hubble, Spitzer, and JWST use spectrometers to figure out what distant alien atmospheres are made of without ever flying there.',
    },
    tasks: [
      {
        id: 's3_t1',
        tab: 'spectrometer',
        prompt: 'Tune all 3 infrared bands to match the 1,140°C silicate signature',
        targetLongitude: 37,
        targetWindKmh: 8800,
        targetAltitudeKm: 74,
        targetSpec: [42, 84, 60],
        baseTempC: 1140,
      },
      {
        id: 's3_t2',
        tab: 'spectrometer',
        prompt: 'Atmospheric friction rising! Calibrate the high-heat IR profile',
        targetLongitude: 41,
        targetWindKmh: 9200,
        targetAltitudeKm: 78,
        targetSpec: [66, 90, 78],
        baseTempC: 1210,
      },
    ],
  },
  {
    index: 3,
    name: 'Thermal Surge Crisis',
    unlockedTabs: ['phase', 'silicate', 'spectrometer'],
    lesson: {
      badge: 'SHIFT 4 · THERMAL SURGE CRISIS',
      title: 'Surviving Supersonic Hotspot Shifts',
      body:
        'Sudden energy bursts in the equatorial jet stream trigger Thermal Surges: glowing heat pulses ripple across the planet, shoving the hotspot further east and spiking infrared temperatures above 1,250°C.',
      analogy:
        'Mission Alert: When a Thermal Surge hits, watch the red alert banner and rapidly recalibrate the active instrument before Sensor Integrity drops to zero!',
    },
    tasks: [
      {
        id: 's4_t1',
        tab: 'phase',
        prompt: 'Stabilize the surging equatorial jet and shifted hotspot!',
        targetLongitude: 42,
        targetWindKmh: 9400,
        targetAltitudeKm: 76,
        targetSpec: [60, 88, 74],
        baseTempC: 1245,
        allowSurge: true,
      },
      {
        id: 's4_t2',
        tab: 'spectrometer',
        prompt: 'Final Crisis Scan: Calibrate the Spectrometer during peak surge!',
        targetLongitude: 46,
        targetWindKmh: 9800,
        targetAltitudeKm: 84,
        targetSpec: [74, 92, 82],
        baseTempC: 1310,
        allowSurge: true,
      },
    ],
  },
];

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    term: 'Hot Jupiter',
    definition:
      'A giant gas planet similar in size to Jupiter that orbits extremely close to its host star—completing an entire year in just a few Earth days and heating up to over 1,000°C.',
  },
  {
    term: 'Substellar Point (0°)',
    definition:
      'The spot on a planet where its star shines directly overhead. Because HD 189733b is tidally locked, the same substellar face always points toward its star.',
  },
  {
    term: 'Phase Curve',
    definition:
      'A graph showing how a planet’s total infrared brightness rises and falls as it orbits its star. Astronomers use phase curves to map heat across planets too far away to photograph directly.',
  },
  {
    term: 'Hotspot Shift',
    definition:
      'When powerful eastward winds carry the hottest patch of atmosphere away from the 0° substellar point—causing the infrared phase curve to peak earlier than expected.',
  },
  {
    term: 'Supersonic Equatorial Jet (8,700 km/h)',
    definition:
      'A planet-circling river of scorching wind along the equator moving at roughly Mach 7 (seven times the speed of sound on Earth), fast enough to circle Earth in under 5 hours.',
  },
  {
    term: 'Silicate Condensation',
    definition:
      'At around 1,000°C, rocky silicate minerals (like enstatite, the building block of glass) turn from gas into tiny liquid/solid droplets—creating sideways molten-glass rain.',
  },
  {
    term: 'Cobalt Light Scattering',
    definition:
      'Microscopic silicate glass particles in the upper haze scatter short blue wavelengths of starlight (Rayleigh scattering), giving HD 189733b its iconic deep cobalt-blue color.',
  },
  {
    term: 'Thermal Spectrometer',
    definition:
      'A scientific instrument that measures how much infrared heat light is emitted at different wavelengths (in micrometers, µm), revealing atmospheric temperature, friction, and chemical makeup.',
  },
  {
    term: 'Thermal Surge',
    definition:
      'A sudden wave of superheated gas racing through the equatorial jet stream, rapidly shifting the hotspot longitude and spiking infrared radiation across the planet.',
  },
];
