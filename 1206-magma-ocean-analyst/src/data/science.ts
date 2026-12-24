import type { ArchiveNode, BandId, GlossaryTerm, MissionDef, WavelengthBand } from '../types';

export const BANDS: Record<BandId, WavelengthBand> = {
  ir38: {
    id: 'ir38',
    wavelengthUm: '3.8 µm',
    shortName: 'Magma Glow',
    fullName: '3.8 µm Short-Wave Infrared (Magma Glow)',
    color: '#ff6b2b',
    glow: 'rgba(255, 107, 43, 0.55)',
    bareRockDipPpm: 195,
    atmosphereDipPpm: 168,
    summary: 'Sees straight through thin gases to measure scorching heat radiating from molten lava.',
  },
  ir45: {
    id: 'ir45',
    wavelengthUm: '4.5 µm',
    shortName: 'CO / CO₂',
    fullName: '4.5 µm Carbon Band (CO / CO₂ Signature)',
    color: '#ffd166',
    glow: 'rgba(255, 209, 102, 0.55)',
    bareRockDipPpm: 215,
    atmosphereDipPpm: 72,
    summary: 'Carbon monoxide (CO) and carbon dioxide (CO₂) strongly absorb 4.5 µm heat, making the eclipse dip much shallower!',
  },
  ir80: {
    id: 'ir80',
    wavelengthUm: '8.0 µm',
    shortName: 'Rock Clouds',
    fullName: '8.0 µm Silicate Band (Rock Vapor Clouds)',
    color: '#d977ff',
    glow: 'rgba(217, 119, 255, 0.55)',
    bareRockDipPpm: 230,
    atmosphereDipPpm: 145,
    summary: 'Detects vaporized silicate rock clouds swirling above the boiling magma ocean.',
  },
  ir105: {
    id: 'ir105',
    wavelengthUm: '10.5 µm',
    shortName: 'Thermal Map',
    fullName: '10.5 µm Mid-IR Continuum (Heat Map)',
    color: '#4de2ff',
    glow: 'rgba(77, 226, 255, 0.55)',
    bareRockDipPpm: 248,
    atmosphereDipPpm: 162,
    summary: 'Measures overall dayside temperature (~1,800 K with circulating winds vs. ~2,400 K bare rock).',
  },
};

export const BAND_ORDER: BandId[] = ['ir38', 'ir45', 'ir80', 'ir105'];

export const MISSIONS: MissionDef[] = [
  {
    id: 'm1_eclipse',
    number: 1,
    title: 'First Secondary Eclipse',
    objective: 'Watch the pulsing Eclipse Alert Ring, then press Capture Eclipse while 55 Cancri e slips behind its star.',
    prismUnlocked: false,
    filterUnlocked: false,
    interferenceLevel: 0.08,
    requiredBands: ['ir38'],
    requirePrismOn: false,
    requiresDiagnosis: false,
    unlocksArchiveIds: ['orbit_18h', 'secondary_eclipse'],
    completionToast: 'Eclipse dip captured! You isolated 55 Cancri e’s hidden dayside lava glow.',
    wizardSteps: [
      {
        title: 'Welcome, JWST Thermal Analyst!',
        bodyHtml:
          'You are studying <strong>55 Cancri e</strong>, a rocky Super-Earth that races around its star in just <strong>18 hours</strong>! Because it orbits so close, its sunlit face melts into a glowing global <strong>magma ocean</strong>.',
        termName: 'Tidally Locked',
        termDef:
          'One side of the planet always faces its star (permanent scorching day), while the opposite side stays in permanent dark night — just like our Moon always shows one face to Earth.',
      },
      {
        title: 'How We Measure a Planet’s Heat',
        bodyHtml:
          'Even for the James Webb Space Telescope, 55 Cancri e is too close to its bright star to photograph separately. Instead, we watch the <strong>live light-curve chart</strong> at the bottom of your screen as the planet slips <strong>behind</strong> the star.',
        termName: 'Secondary Eclipse',
        termDef:
          'When a planet hides behind its host star, total infrared brightness drops slightly. The depth of that dip tells us exactly how much heat was coming from the planet!',
      },
      {
        title: 'Your First Observation',
        bodyHtml:
          'Watch the <strong>pulsing Star Alert Ring</strong> in the top-right corner of the space view. When it turns bright orange and reads <strong>ECLIPSE ACTIVE</strong>, press <strong>Capture Eclipse</strong> (or press <strong>Space</strong>)! Wrong timing only costs a gentle −5 Science Points, so relax and experiment.',
      },
    ],
  },
  {
    id: 'm2_prism',
    number: 2,
    title: 'Split the Starlight',
    objective: 'Turn ON the Prism Splitter, select 3.8 µm Magma Glow, and capture the eclipse dip.',
    prismUnlocked: true,
    filterUnlocked: false,
    interferenceLevel: 0.14,
    requiredBands: ['ir38'],
    requirePrismOn: true,
    requiresDiagnosis: false,
    unlocksArchiveIds: ['magma_ocean', 'infrared_prism'],
    completionToast: '3.8 µm Magma Glow recorded! The lava ocean radiates intensely at short-wave infrared.',
    wizardSteps: [
      {
        title: 'New Tool: Infrared Prism Splitter',
        bodyHtml:
          'Just as a glass prism splits sunlight into a rainbow, JWST’s spectrographs split invisible <strong>infrared heat light</strong> into separate color bands. Different gases absorb different bands!',
        termName: 'Infrared Spectra',
        termDef:
          'Heat glow sorted by wavelength (measured in micrometers, µm). Each chemical — like carbon monoxide or rock vapor — leaves a unique fingerprint in the spectrum.',
      },
      {
        title: 'Isolating the Magma Glow',
        bodyHtml:
          'Click <strong>Prism Splitter: OFF</strong> in the bottom dock to activate the glowing prism beam. Select <strong>3.8 µm (Magma Glow)</strong>, wait for the Secondary Eclipse, and press <strong>Capture Eclipse</strong>.',
      },
    ],
  },
  {
    id: 'm3_interference',
    number: 3,
    title: 'Taming Stellar Interference',
    objective: 'Use the Interference Filter to keep stability ≥ 75% while capturing the 4.5 µm CO/CO₂ band.',
    prismUnlocked: true,
    filterUnlocked: true,
    interferenceLevel: 0.65,
    requiredBands: ['ir45'],
    requirePrismOn: true,
    requiresDiagnosis: false,
    unlocksArchiveIds: ['volcanic_outgassing'],
    completionToast: 'Clean 4.5 µm capture! Notice how much shallower this eclipse dip is than 3.8 µm!',
    wizardSteps: [
      {
        title: 'Alert: Stellar Interference!',
        bodyHtml:
          'Real stars aren’t perfectly steady! Bubbling plasma and magnetic flares on <strong>55 Cancri A</strong> add wavy interference to our light-curve chart, making tiny planet dips harder to read.',
        termName: 'Signal-to-Noise Balance',
        termDef:
          'Astronomers cancel out stellar wobble so the planet’s tiny heat dip (measured in parts per million, or ppm) stands out clearly.',
      },
      {
        title: 'New Tool: Interference Filter',
        bodyHtml:
          'Select the <strong>4.5 µm (CO / CO₂)</strong> band with your Prism Splitter. Then drag the <strong>Interference Filter</strong> slider (or press <strong>← / →</strong>) to keep the stability meter in the green (<strong>75%+</strong>) when you hit <strong>Capture Eclipse</strong>!',
      },
    ],
  },
  {
    id: 'm4_diagnosis',
    number: 4,
    title: 'Bare Rock or Carbon Atmosphere?',
    objective: 'Click Diagnose Data to compare your 3.8 µm and 4.5 µm dips and solve the atmosphere mystery!',
    prismUnlocked: true,
    filterUnlocked: true,
    interferenceLevel: 0.45,
    requiredBands: ['ir38', 'ir45'],
    requirePrismOn: true,
    requiresDiagnosis: true,
    unlocksArchiveIds: ['volcanic_outgassing'],
    completionToast: 'Breakthrough discovery! 55 Cancri e’s magma ocean outgasses a CO/CO₂ atmosphere!',
    wizardSteps: [
      {
        title: 'Time to Act Like a JWST Scientist',
        bodyHtml:
          'You now have measurements at both <strong>3.8 µm (Magma Glow)</strong> and <strong>4.5 µm (Carbon Band)</strong>! A bare molten rock without air would stay super hot and deep at 4.5 µm (~215 ppm).',
        termName: 'Volcanic Outgassing',
        termDef:
          'Even if stellar radiation strips away a planet’s original air, a global ocean of boiling magma continually bubbles up fresh carbon monoxide (CO) and carbon dioxide (CO₂) gas!',
      },
      {
        title: 'Submit Your Diagnosis',
        bodyHtml:
          'Click the glowing blue <strong>Diagnose Data</strong> button in the bottom dock to compare your readings side-by-side and choose the best scientific explanation.',
      },
    ],
    diagnosis: {
      title: 'JWST Spectrum Diagnosis: 55 Cancri e',
      introHtml:
        'Compare your captured secondary-eclipse dips against two competing models. Why did the <strong>4.5 µm Carbon Band</strong> drop by only <strong>~72 ppm</strong> instead of <strong>215 ppm</strong>?',
      choices: [
        {
          id: 'bare_rock',
          title: 'Bare Molten Rock (No Atmosphere)',
          detail: 'The planet has zero air, so bare 2,400 K lava shines directly into space at every infrared band.',
          correct: false,
          feedback: 'Not quite! Bare molten rock would produce a deep ~215 ppm dip at 4.5 µm, not a shallow ~72 ppm dip. (−5 Science Pts — try again!)',
        },
        {
          id: 'co_atmosphere',
          title: 'Thick Outgassed CO / CO₂ Atmosphere',
          detail: 'Carbon monoxide & carbon dioxide gases outgassed from the magma ocean absorb 4.5 µm heat and circulate warmth away from the dayside.',
          correct: true,
          feedback: 'Spot on! In May 2024, JWST astronomers reported this exact shallow 4.5 µm dip — the strongest evidence yet for a volcanic CO/CO₂ atmosphere over a magma ocean!',
        },
        {
          id: 'ice_crust',
          title: 'Frozen Water-Ice Surface',
          detail: 'The planet is covered in thick glaciers that reflect starlight.',
          correct: false,
          feedback: 'Too hot for ice! At 1,800–2,400 K, even rock melts into lava. Look closely at what absorbs 4.5 µm heat. (−5 Science Pts — try again!)',
        },
      ],
    },
  },
  {
    id: 'm5_silicate_diamond',
    number: 5,
    title: 'Silicate Clouds & Diamond Core',
    objective: 'Capture both 8.0 µm (Rock Clouds) and 10.5 µm (Thermal Map) at ≥75% stability, then Diagnose!',
    prismUnlocked: true,
    filterUnlocked: true,
    interferenceLevel: 0.9,
    requiredBands: ['ir80', 'ir105'],
    requirePrismOn: true,
    requiresDiagnosis: true,
    unlocksArchiveIds: ['carbon_diamond'],
    completionToast: 'All 6 Science Archive nodes unlocked! You completed the JWST 55 Cancri e Survey!',
    wizardSteps: [
      {
        title: 'Final Survey: Rock Clouds & Deep Interior',
        bodyHtml:
          'High above the lava seas, vaporized rock forms shimmering <strong>silicate clouds</strong>. Meanwhile, deep inside this dense carbon-rich Super-Earth, crushing pressure may squeeze carbon into a <strong>diamond-rich mantle</strong>!',
        termName: 'Carbon-Diamond Hypothesis',
        termDef:
          'Early models suggested that if 55 Cancri e formed with extra carbon, extreme interior pressure could turn a large layer of its mantle into solid diamond — and volcanic outgassing of CO/CO₂ helps test how carbon-rich the planet truly is!',
      },
      {
        title: 'Complete the 4-Band Spectrum',
        bodyHtml:
          'Solar flares are strong now! Use your <strong>Interference Filter</strong> to lock both <strong>8.0 µm (Rock Clouds)</strong> and <strong>10.5 µm (Thermal Map)</strong> during secondary eclipses, then click <strong>Diagnose Data</strong> to finish your mission.',
      },
    ],
    diagnosis: {
      title: 'Full 4-Band Synthesis: Magma, Clouds & Carbon Interior',
      introHtml:
        'Your 8.0 µm and 10.5 µm captures show a dayside temperature around <strong>1,800 K</strong> — significantly cooler than bare rock (~2,400 K) — plus silicate cloud signatures. What does this full dataset tell us?',
      choices: [
        {
          id: 'winds_and_volatiles',
          title: 'Active Atmosphere Redistributes Heat + Carbon-Rich Volcanism',
          detail: 'Winds in the volcanic CO/CO₂ & silicate-cloud atmosphere carry heat toward the nightside, cooling the dayside while probing the planet’s carbon-rich interior.',
          correct: true,
          feedback: 'Brilliant analysis! Heat redistribution from ~2,400 K down to ~1,800 K confirms an active, replenishing atmosphere linked to 55 Cancri e’s carbon-bearing interior!',
        },
        {
          id: 'planet_stopped',
          title: 'The Planet Stopped Orbiting Its Star',
          detail: 'The planet drifted far away from 55 Cancri A and cooled down.',
          correct: false,
          feedback: 'Its 18-hour orbit hasn’t changed! Something on the planet itself is moving heat away from the scorching sunlit face. (−5 Science Pts — try again!)',
        },
      ],
    },
  },
];

export const ARCHIVE_NODES: ArchiveNode[] = [
  {
    id: 'orbit_18h',
    title: '18-Hour Ultra-Short Orbit',
    tag: 'Orbital Dynamics',
    summary:
      '55 Cancri e whips around its Sun-like host star in just 18 hours — about 40 times closer than Mercury is to our Sun! Tidal gravity locks one side permanently toward the star.',
    jwstConnection:
      'Real JWST Workflow: Because eclipses repeat every 18 hours, astronomers can schedule multiple back-to-back observations to stack signals and reduce noise.',
  },
  {
    id: 'secondary_eclipse',
    title: 'Secondary Eclipse Photometry',
    tag: 'Thermal Measurement',
    summary:
      'When 55 Cancri e slips behind its star, total infrared brightness dips by ~70–200 parts per million. Subtracting the star-only floor isolates the planet’s own heat glow.',
    jwstConnection:
      'Real JWST Workflow: NIRCam and MIRI time-series light curves measure tiny brightness drops smaller than 0.02%!',
  },
  {
    id: 'magma_ocean',
    title: 'Global Magma Ocean',
    tag: 'Planetary Geology',
    summary:
      'Blasted by intense starlight, the dayside rock melts into a planet-wide ocean of glowing lava exceeding 1,800–2,400 K, veiled by wispy clouds of vaporized silicate rock.',
    jwstConnection:
      'Real JWST Workflow: Short-wave infrared bands (like 3.8 µm) peer down toward the incandescent molten crust.',
  },
  {
    id: 'infrared_prism',
    title: 'Infrared Prism Spectroscopy',
    tag: 'Optics & Spectra',
    summary:
      'Splitting infrared starlight into distinct wavelength bands turns heat into a chemical barcode. Absorbing gases carve noticeable dips and peaks across the spectrum.',
    jwstConnection:
      'Real JWST Workflow: JWST’s NIRCam grism and MIRI Low-Resolution Spectrometer disperse starlight across 2–12 µm.',
  },
  {
    id: 'volcanic_outgassing',
    title: 'Volcanic CO / CO₂ Outgassing',
    tag: 'Atmosphere Discovery',
    summary:
      'A surprisingly shallow eclipse dip at 4.5 µm reveals carbon monoxide (CO) and carbon dioxide (CO₂) absorbing heat — a secondary atmosphere continually replenished by the magma ocean!',
    jwstConnection:
      'Real JWST Workflow: In 2024, Hu et al. published JWST NIRCam + MIRI observations showing the strongest evidence yet for an atmosphere on a rocky exoplanet.',
  },
  {
    id: 'carbon_diamond',
    title: 'Carbon-Diamond Interior Hypothesis',
    tag: 'Super-Earth Interior',
    summary:
      'With ~8 times Earth’s mass, 55 Cancri e’s crushing interior pressure could crystallize excess carbon into a diamond-bearing mantle. Measuring volcanic carbon gases helps test its bulk composition!',
    jwstConnection:
      'Real JWST Workflow: Comparing atmospheric CO/CO₂ ratios with planet mass and radius constrains models of rocky exoplanet interiors.',
  },
];

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: 'Secondary Eclipse',
    plainDef: 'When an orbiting planet passes behind its star. The tiny dip in total infrared brightness reveals how much heat the planet itself emits.',
  },
  {
    term: 'Tidally Locked',
    plainDef: 'A planet whose spin matches its orbit, keeping one scorching side locked toward its star and the other side in permanent darkness.',
  },
  {
    term: 'Infrared Spectra',
    plainDef: 'Invisible heat light split into separate wavelength bands (like a heat rainbow) so scientists can spot chemical fingerprints.',
  },
  {
    term: 'Volcanic Outgassing',
    plainDef: 'Hot gases such as CO and CO₂ bubbling out of molten lava to build or refresh a planet’s atmosphere.',
  },
  {
    term: 'Silicate Rock Clouds',
    plainDef: 'At temperatures over 2,000 K, ordinary rock vaporizes into gas and condenses into glowing mineral clouds high above the lava ocean.',
  },
  {
    term: 'Parts Per Million (ppm)',
    plainDef: 'A unit for super-tiny brightness changes: 100 ppm means 0.01% of the star’s brightness — like spotting one firefly next to a stadium floodlight!',
  },
  {
    term: 'Carbon-Diamond Hypothesis',
    plainDef: 'The scientific idea that a carbon-rich Super-Earth has such extreme interior pressure that carbon forms a thick layer of diamond deep underground.',
  },
];
