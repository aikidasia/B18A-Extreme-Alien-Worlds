import type {
  AbsorptionBand,
  AtmosphereParams,
  ConceptCard,
  DatabaseEntry,
  GlossaryItem,
  InteriorModelId,
  SpectralPoint,
  StageConfig,
  TutorialStep,
} from '../types';

export const BASELINE_DEPTH_PPM = 2920;

export const ABSORPTION_BANDS: AbsorptionBand[] = [
  { id: 'ch4_1', label: 'CH₄ 1.15µm', molecule: 'CH4', center: 1.15, width: 0.12, color: '#ff4d9e', minStage: 1 },
  { id: 'ch4_2', label: 'CH₄ 1.40µm', molecule: 'CH4', center: 1.40, width: 0.14, color: '#ff4d9e', minStage: 1 },
  { id: 'ch4_3', label: 'CH₄ 1.68µm', molecule: 'CH4', center: 1.68, width: 0.14, color: '#ff4d9e', minStage: 1 },
  { id: 'ch4_4', label: 'CH₄ 2.30µm', molecule: 'CH4', center: 2.30, width: 0.22, color: '#ff4d9e', minStage: 1 },
  { id: 'co2_1', label: 'CO₂ 2.75µm', molecule: 'CO2', center: 2.75, width: 0.16, color: '#ffab2e', minStage: 2 },
  { id: 'nh3_1', label: 'NH₃ 3.00µm', molecule: 'NH3', center: 3.00, width: 0.16, color: '#a87dff', minStage: 3 },
  { id: 'ch4_5', label: 'CH₄ 3.32µm', molecule: 'CH4', center: 3.32, width: 0.24, color: '#ff4d9e', minStage: 1 },
  { id: 'co2_2', label: 'CO₂ 4.30µm', molecule: 'CO2', center: 4.30, width: 0.26, color: '#ffab2e', minStage: 2 },
];

function gaussian(x: number, mu: number, sigma: number): number {
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z);
}

/**
 * Computes synthetic JWST transmission depth (in ppm) at a given wavelength (microns)
 * for a given atmospheric parameter set and interior hypothesis.
 *
 * Physically inspired by Madhusudhan et al. (2023) JWST NIRISS + NIRSpec observations of K2-18b:
 * - Strong CH4 absorption features at 1.15, 1.40, 1.68, 2.30, and 3.32 microns.
 * - Distinct CO2 absorption feature at 2.75 and especially 4.30 microns.
 * - High cloud/haze deck mutes all absorption amplitudes and adds a flat continuum lift.
 * - Magma Ocean interior: high lower-atmosphere temperatures break down CH4 into CO/CO2,
 *   suppressing CH4 peaks and raising a broad CO/CO2 wing near 4.65 microns.
 * - Mini-Neptune interior: deep gas envelope mixes up Ammonia (NH3) at 3.00 microns and
 *   increases mean molecular weight / alters scale height, producing an NH3 spike JWST did not see.
 */
export function computeModelDepth(
  wavelength: number,
  params: AtmosphereParams,
  model: InteriorModelId,
): number {
  const ch4Norm = Math.max(0, Math.min(1, params.ch4 / 100));
  const co2Norm = Math.max(0, Math.min(1, params.co2 / 100));
  const hazeNorm = Math.max(0, Math.min(1, params.haze / 100));
  const tempK = Math.max(250, Math.min(1200, params.temp));

  // Haze mutes spectral peaks (clouds block starlight from probing deep clear gas)
  const clarity = 1 - 0.78 * hazeNorm;
  const hazeFloorLift = hazeNorm * 46;

  // Temperature effect: near ~300-350K (Hycean temperate range) CH4 is stable.
  // Above ~650K, methane thermally dissociates into CO/CO2!
  const thermalCh4Factor =
    tempK <= 450
      ? 1.0
      : Math.max(0.16, 1.0 - ((tempK - 450) / 750) * 0.88);

  // Scale height subtly increases with temperature, lifting baseline slightly
  const scaleHeightFactor = 0.88 + ((tempK - 250) / 950) * 0.34;

  // Model-specific chemical signatures
  let modelCh4Multiplier = 1.0;
  let modelCo2Multiplier = 1.0;
  let nh3Peak = 0;
  let magmaCoWing = 0;
  let modelBaselineOffset = 0;

  if (model === 'magma') {
    // Scorching magma ocean destroys much of the CH4 and creates a broad CO feature around 4.65 um
    modelCh4Multiplier = 0.32;
    modelCo2Multiplier = 1.22;
    magmaCoWing = 110 * gaussian(wavelength, 4.68, 0.24) + 42 * gaussian(wavelength, 2.35, 0.14);
    modelBaselineOffset = 18;
  } else if (model === 'minineptune') {
    // Deep hydrogen envelope with no liquid water ocean leaves Ammonia (NH3) in the upper air
    modelCh4Multiplier = 0.90;
    modelCo2Multiplier = 0.74;
    nh3Peak =
      138 * gaussian(wavelength, 3.00, 0.16) +
      68 * gaussian(wavelength, 1.52, 0.11) +
      52 * gaussian(wavelength, 2.02, 0.12);
    modelBaselineOffset = -10;
  }

  const effCh4 = ch4Norm * thermalCh4Factor * modelCh4Multiplier;
  const effCo2 = co2Norm * modelCo2Multiplier;

  // Methane (CH4) absorption bands
  const ch4Signal =
    effCh4 *
    (86 * gaussian(wavelength, 1.15, 0.085) +
      130 * gaussian(wavelength, 1.40, 0.095) +
      118 * gaussian(wavelength, 1.68, 0.095) +
      172 * gaussian(wavelength, 2.30, 0.145) +
      195 * gaussian(wavelength, 3.32, 0.165));

  // Carbon Dioxide (CO2) absorption bands
  const co2Signal =
    effCo2 *
    (84 * gaussian(wavelength, 2.75, 0.10) +
      208 * gaussian(wavelength, 4.30, 0.155));

  // Subtle Rayleigh / H2-H2 collision-induced slope
  const rayleighSlope = 14 * Math.exp(-(wavelength - 0.8) / 0.9);

  const totalSignal =
    (ch4Signal + co2Signal + nh3Peak + magmaCoWing) * clarity * scaleHeightFactor;

  return BASELINE_DEPTH_PPM + modelBaselineOffset + hazeFloorLift + rayleighSlope + totalSignal;
}

/** Deterministic pseudo-noise for realistic JWST observation scatter */
function detNoise(seed: number): number {
  const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return (s - Math.floor(s)) * 2 - 1;
}

function generateObservations(
  wavelengths: number[],
  targetParams: AtmosphereParams,
  targetModel: InteriorModelId,
  stageSeed: number,
): SpectralPoint[] {
  return wavelengths.map((wl, idx) => {
    const trueVal = computeModelDepth(wl, targetParams, targetModel);
    const instrument: 'NIRISS' | 'NIRSpec' = wl <= 2.8 ? 'NIRISS' : 'NIRSpec';
    const error = instrument === 'NIRISS' ? 16 : 19;
    const jitter = detNoise(stageSeed * 100 + idx * 7.3) * (error * 0.42);
    return {
      wavelength: wl,
      depth: Math.round((trueVal + jitter) * 10) / 10,
      error,
      instrument,
    };
  });
}

const STAGE1_WAVELENGTHS = [
  0.88, 1.02, 1.15, 1.28, 1.40, 1.54, 1.68, 1.84, 2.02, 2.16, 2.30, 2.46, 2.64,
];

const STAGE2_WAVELENGTHS = [
  2.75, 2.92, 3.08, 3.22, 3.32, 3.48, 3.68, 3.90, 4.10, 4.30, 4.50, 4.72, 4.95,
];

const STAGE3_WAVELENGTHS = [
  0.95, 1.15, 1.40, 1.68, 1.98, 2.30, 2.55, 2.75, 3.00, 3.16, 3.32, 3.55, 3.85, 4.12, 4.30, 4.55, 4.78, 5.02,
];

export const STAGES: StageConfig[] = [
  {
    id: 1,
    code: 'OBS-01 // NIRISS SOSS',
    title: 'Near-IR Methane Scan',
    subtitle: 'Decoding K2-18b’s Hydrogen Sky (0.8 – 2.8 µm)',
    instrumentLabel: 'JWST NIRISS (Near-Infrared)',
    wavelengthRange: [0.8, 2.85],
    objectiveText: 'Match the NIRISS Methane (CH₄) peaks and clear the haze deck to reach ≥ 88% fit.',
    targetModel: 'hycean',
    targetParams: { ch4: 74, co2: 65, haze: 18, temp: 310 },
    enabledControls: {
      ch4: true,
      co2: false,
      haze: true,
      temp: false,
      models: ['hycean'],
    },
    driftIntervalSec: 34,
    driftMagnitudePpm: 36,
    fitThreshold: 88,
    conceptIdOnStart: 'transmission_spectroscopy',
    databaseEntryId: 'db_subneptunes',
    observations: generateObservations(
      STAGE1_WAVELENGTHS,
      { ch4: 74, co2: 65, haze: 18, temp: 310 },
      'hycean',
      1,
    ),
  },
  {
    id: 2,
    code: 'OBS-02 // NIRSPEC G395H',
    title: 'CO₂ & The Magma Ocean Test',
    subtitle: 'Weighing Carbon Balance (2.6 – 5.2 µm)',
    instrumentLabel: 'JWST NIRSpec (Mid-Infrared)',
    wavelengthRange: [2.6, 5.2],
    objectiveText: 'Fit both CH₄ (3.3µm) and CO₂ (4.3µm), set temperate conditions, and test Hycean vs. Magma Ocean.',
    targetModel: 'hycean',
    targetParams: { ch4: 76, co2: 72, haze: 16, temp: 315 },
    enabledControls: {
      ch4: true,
      co2: true,
      haze: true,
      temp: true,
      models: ['hycean', 'magma'],
    },
    driftIntervalSec: 26,
    driftMagnitudePpm: 46,
    fitThreshold: 88,
    conceptIdOnStart: 'co2_magma_test',
    databaseEntryId: 'db_carbon_balance',
    observations: generateObservations(
      STAGE2_WAVELENGTHS,
      { ch4: 76, co2: 72, haze: 16, temp: 315 },
      'hycean',
      2,
    ),
  },
  {
    id: 3,
    code: 'OBS-03 // FULL SPECTRUM',
    title: 'Hycean Interior Verdict',
    subtitle: 'Hycean Ocean vs. Magma vs. Mini-Neptune (0.8 – 5.2 µm)',
    instrumentLabel: 'JWST NIRISS + NIRSpec Combined',
    wavelengthRange: [0.8, 5.2],
    objectiveText: 'Combine all bands, check the missing NH₃ (3.0µm) dip, manage sensor drift, and lock in the best interior model!',
    targetModel: 'hycean',
    targetParams: { ch4: 78, co2: 74, haze: 15, temp: 305 },
    enabledControls: {
      ch4: true,
      co2: true,
      haze: true,
      temp: true,
      models: ['hycean', 'magma', 'minineptune'],
    },
    driftIntervalSec: 20,
    driftMagnitudePpm: 54,
    fitThreshold: 90,
    conceptIdOnStart: 'nh3_hycean_verdict',
    databaseEntryId: 'db_hycean_verdict',
    observations: generateObservations(
      STAGE3_WAVELENGTHS,
      { ch4: 78, co2: 74, haze: 15, temp: 305 },
      'hycean',
      3,
    ),
  },
];

export function computeFitPercent(
  stage: StageConfig,
  params: AtmosphereParams,
  model: InteriorModelId,
  sensorDriftPpm: number,
): number {
  let sumSq = 0;
  for (const pt of stage.observations) {
    const observed = pt.depth + sensorDriftPpm;
    const predicted = computeModelDepth(pt.wavelength, params, model);
    const diff = (observed - predicted) / pt.error;
    sumSq += diff * diff;
  }
  const rms = Math.sqrt(sumSq / Math.max(1, stage.observations.length));
  // rms <= 0.42 -> ~99-100%; rms == 0.90 -> ~87%; rms >= 2.2 -> ~25-40%
  const raw = 100 * Math.exp(-0.34 * Math.max(0, rms - 0.25) * Math.max(0, rms - 0.25));
  return Math.max(0, Math.min(100, Math.round(raw)));
}

export const CONCEPT_CARDS: Record<string, ConceptCard> = {
  transmission_spectroscopy: {
    id: 'transmission_spectroscopy',
    badge: 'CONCEPT // SPECTROSCOPY',
    title: 'Reading Starlight Through an Alien Sky',
    summary:
      'When exoplanet K2-18b crosses in front of its star, starlight filters through the planet’s thin outer atmosphere before reaching the James Webb Space Telescope (JWST).',
    analogy:
      'Think of it like shining a flashlight through colored glass: each gas (like Methane) absorbs specific colors of infrared light, creating tall peaks on our Transit Depth graph!',
    scienceNote:
      'Higher peaks mean the atmosphere absorbed more light at that wavelength, making the planet look slightly bigger in infrared.',
  },
  sensor_drift: {
    id: 'sensor_drift',
    badge: 'INSTRUMENT // CALIBRATION',
    title: 'Managing JWST Sensor Drift',
    summary:
      'Even in deep space, tiny temperature changes in telescope detectors can slowly slide the whole spectrum baseline up or down—this is called Sensor Drift.',
    analogy:
      'It’s just like a kitchen scale that reads +2 grams before you put anything on it. You press "Tare" to zero it back out!',
    scienceNote:
      'Click "Recalibrate Sensor" whenever you see an amber drift alert so your atmospheric model compares against clean, zeroed data.',
  },
  co2_magma_test: {
    id: 'co2_magma_test',
    badge: 'STAGE 2 // CARBON CLUE',
    title: 'CO₂ & The Scorching Magma Ocean Test',
    summary:
      'JWST’s NIRSpec instrument sees deeper into the infrared (up to 5.2 µm), revealing a strong Carbon Dioxide (CO₂) peak at 4.3 µm right alongside Methane (CH₄) at 3.3 µm.',
    analogy:
      'Methane is fragile in extreme heat—like ice cream in an oven! If K2-18b were a scorching Magma Ocean, heat would break down its Methane.',
    scienceNote:
      'Try switching between Hycean Ocean and Magma Ocean and adjusting Temperature to see why a cooler world fits both CH₄ and CO₂!',
  },
  nh3_hycean_verdict: {
    id: 'nh3_hycean_verdict',
    badge: 'STAGE 3 // INTERIOR VERDICT',
    title: 'The Missing Ammonia Clue (Hycean vs. Mini-Neptune)',
    summary:
      'In a deep gas-only Mini-Neptune, thick hydrogen skies should carry lots of Ammonia (NH₃), creating a strong peak at 3.0 µm. Yet JWST saw NO Ammonia!',
    analogy:
      'Liquid water loves to dissolve ammonia—just like household window cleaner dissolves in water. A global liquid ocean underneath K2-18b’s sky would soak up the ammonia!',
    scienceNote:
      'Compare all three interior models across the full NIRISS + NIRSpec spectrum to see which model fits K2-18b best.',
  },
};

export const DATABASE_ENTRIES: DatabaseEntry[] = [
  {
    id: 'db_subneptunes',
    stageId: 1,
    code: 'ENTRY 01 // PLANET CLASS',
    title: 'Sub-Neptunes & Hydrogen Skies',
    tag: 'UNLOCKED IN STAGE 1',
    headline: 'The galaxy’s most common planet type is missing from our Solar System!',
    body: 'K2-18b is 2.6 times wider than Earth and 8.6 times more massive, sitting right between rocky Earth and gassy Neptune. JWST’s NIRISS observations revealed clear Methane (CH₄) absorption peaks beneath a thick hydrogen-rich (H₂) sky.',
    keyFacts: [
      'Distance: ~124 light-years away in the constellation Leo',
      'Star: K2-18, a cool red dwarf star',
      'Sky: Thick Hydrogen (H₂) atmosphere with clear Methane bands',
    ],
  },
  {
    id: 'db_carbon_balance',
    stageId: 2,
    code: 'ENTRY 02 // CARBON CHEMISTRY',
    title: 'The Methane–CO₂ Carbon Clue',
    tag: 'UNLOCKED IN STAGE 2',
    headline: 'Finding both CH₄ and CO₂ together rules out a super-hot lava world.',
    body: 'Using JWST’s NIRSpec G395H spectrograph, astronomers detected Carbon Dioxide (CO₂) at 4.3 µm alongside abundant Methane (CH₄) at 3.3 µm. A scorching Magma Ocean would destroy methane and boost carbon monoxide (CO), which did not match the data.',
    keyFacts: [
      'CH₄ (3.32 µm) + CO₂ (4.30 µm) detected at high confidence',
      'Temperate upper atmosphere (~300 K) keeps methane intact',
      'Low cloud/haze deck lets starlight probe deep carbon molecules',
    ],
  },
  {
    id: 'db_hycean_verdict',
    stageId: 3,
    code: 'ENTRY 03 // HYCEAN CANDIDATE',
    title: 'K2-18b: Hycean Ocean Mystery',
    tag: 'UNLOCKED IN STAGE 3',
    headline: 'Missing Ammonia points toward a deep global ocean—but science stays curious!',
    body: 'A deep gas-only Mini-Neptune would mix Ammonia (NH₃) into the upper sky near 3.0 µm. Because JWST saw no ammonia, one leading hypothesis is a "Hycean World" (Hydrogen sky + Ocean) where liquid water dissolves ammonia. Real astronomers continue observing K2-18b to test whether alternative supercritical or hazy mini-Neptune interiors could also explain it!',
    keyFacts: [
      'Hycean = "Hydrogen" + "Ocean"',
      'No NH₃ at 3.0 µm supports a liquid water ocean sink',
      'Active JWST research continues to refine K2-18b’s true interior',
    ],
  },
];

export const GLOSSARY_ITEMS: GlossaryItem[] = [
  {
    term: 'Hycean World',
    category: 'Planet Type',
    definition: 'A planet with a thick Hydrogen (H₂) atmosphere covering a deep, planet-wide liquid water ocean.',
    example: 'The word combines "Hydrogen" + "Ocean." K2-18b is one of the most famous Hycean candidates.',
  },
  {
    term: 'Sub-Neptune',
    category: 'Planet Type',
    definition: 'A planet bigger than Earth but smaller than Neptune. They are the most common planets in our galaxy, yet our Solar System has none!',
    example: 'K2-18b is about 2.6× Earth’s radius, right in the Sub-Neptune range.',
  },
  {
    term: 'Transmission Spectroscopy',
    category: 'JWST Method',
    definition: 'Measuring tiny dips in starlight at different wavelengths as a planet passes in front of its star.',
    example: 'Each gas molecule blocks its own unique "barcode" of infrared wavelengths.',
  },
  {
    term: 'Absorption Band',
    category: 'Physics',
    definition: 'A specific wavelength range where a gas molecule absorbs infrared light, creating a peak on a transit-depth graph.',
    example: 'CO₂ creates a huge signature peak at 4.30 microns (µm).',
  },
  {
    term: 'JWST NIRISS & NIRSpec',
    category: 'Instruments',
    definition: 'Two infrared spectrographs aboard the James Webb Space Telescope that split starlight into hundreds of infrared colors.',
    example: 'NIRISS covers 0.8–2.8 µm (near-infrared) and NIRSpec G395H covers 2.8–5.2 µm (mid-infrared).',
  },
  {
    term: 'Methane (CH₄) & CO₂',
    category: 'Molecules',
    definition: 'Carbon-bearing gases. Finding both together in a hydrogen sky suggests temperate conditions rather than blistering heat.',
    example: 'On Earth, methane and carbon dioxide are key parts of the carbon cycle.',
  },
  {
    term: 'Ammonia (NH₃) Non-Detection',
    category: 'Clue',
    definition: 'When a gas we expected to see is missing! Liquid water dissolves ammonia easily, removing it from the sky.',
    example: 'A gas-only Mini-Neptune would show an NH₃ peak at 3.0 µm, but K2-18b does not.',
  },
  {
    term: 'Magma Ocean',
    category: 'Competing Model',
    definition: 'A scorching surface of molten rock beneath a thick atmosphere. Extreme heat breaks down methane into CO and CO₂.',
    example: 'Scientists test magma-ocean models against Hycean models to be scientifically rigorous.',
  },
  {
    term: 'Sensor Drift',
    category: 'Calibration',
    definition: 'A slow shift in a telescope detector’s baseline reading caused by tiny thermal or electronic changes.',
    example: 'Recalibrating the sensor resets the baseline to 0 ppm so measurements stay accurate.',
  },
];

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'tut_scope',
    title: '1 / 4 — Read the Infrared Oscilloscope',
    body: 'The glowing white dots are real-inspired JWST measurements of K2-18b. The glowing line is YOUR atmospheric model. Your goal is to line up your curve with the dots!',
    actionHint: 'Look at the magenta CH₄ peaks on the graph, then press Next.',
    targetSelector: '#scope-canvas',
  },
  {
    id: 'tut_ch4',
    title: '2 / 4 — Tune Methane (CH₄) & Haze',
    body: 'Drag the Methane (CH₄) slider up until your model curve rises to match the peaks at 1.4 µm and 2.3 µm. Lower the Haze slider if the peaks look too flat!',
    actionHint: 'Adjust the CH₄ slider to see the spectrum respond live.',
    targetSelector: '#ctrl-ch4',
  },
  {
    id: 'tut_drift',
    title: '3 / 4 — Watch for Sensor Drift',
    body: 'Space telescope detectors occasionally drift off-zero, shifting the data dots upward! When the amber alert lights up, press "Recalibrate Sensor" to zero the baseline.',
    actionHint: 'Try pressing "Recalibrate Sensor" below to clear the demo drift.',
    targetSelector: '#btn-recalibrate',
  },
  {
    id: 'tut_verify',
    title: '4 / 4 — Lock In & Unlock Database',
    body: 'Once your Fit Score reaches 88% or higher (and the sensor is calibrated), press "Verify & Lock Model" to log your discovery in the Exoplanet Database!',
    actionHint: 'Press "Start Lab" to begin Stage 1.',
    targetSelector: '#btn-verify',
  },
];
