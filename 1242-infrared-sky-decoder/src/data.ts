import type {
  BandConfig,
  BandId,
  ConceptNote,
  ExoplanetMission,
  MoleculeConfig,
  MoleculeId,
  TutorialStep,
} from './types';

export const BANDS: Record<BandId, BandConfig> = {
  optical: {
    id: 'optical',
    label: 'Optical',
    shortLabel: 'OPT',
    rangeLabel: '0.4 – 1.0 μm',
    minUm: 0.4,
    maxUm: 1.0,
    color: '#63d2ff',
    rayColor: 'rgba(135, 218, 255, 0.55)',
    baseHazeOpacity: 0.94,
    hazeBankPenalty: 0.99,
    summary: 'Visible light bounces off tiny haze droplets, flattening the spectrum.',
  },
  near_ir: {
    id: 'near_ir',
    label: 'Near-IR',
    shortLabel: 'NIR',
    rangeLabel: '1.0 – 5.2 μm',
    minUm: 1.0,
    maxUm: 5.2,
    color: '#ffb74d',
    rayColor: 'rgba(255, 196, 94, 0.62)',
    baseHazeOpacity: 0.42,
    hazeBankPenalty: 0.80,
    summary: 'Longer waves slip past light mist, revealing H2O, CH4, and strong CO2 dips.',
  },
  mid_ir: {
    id: 'mid_ir',
    label: 'Mid-IR',
    shortLabel: 'MIR',
    rangeLabel: '5.2 – 12.0 μm',
    minUm: 5.2,
    maxUm: 12.0,
    color: '#ff6b7a',
    rayColor: 'rgba(255, 112, 130, 0.68)',
    baseHazeOpacity: 0.11,
    hazeBankPenalty: 0.28,
    summary: 'Deep infrared pierces thick silicate clouds to uncover hidden gases like SO2.',
  },
};

export const BAND_ORDER: BandId[] = ['optical', 'near_ir', 'mid_ir'];

export const MOLECULES: Record<MoleculeId, MoleculeConfig> = {
  H2O: {
    id: 'H2O',
    formula: 'H₂O',
    name: 'Ocean Steam',
    nickname: 'Water Vapor',
    color: '#2de2e6',
    peaks: [
      { wavelengthUm: 1.4, widthUm: 0.14, strength: 0.72 },
      { wavelengthUm: 1.9, widthUm: 0.16, strength: 0.82 },
      { wavelengthUm: 2.7, widthUm: 0.20, strength: 0.92 },
      { wavelengthUm: 6.2, widthUm: 0.42, strength: 0.95 },
    ],
    bestBands: ['near_ir', 'mid_ir'],
    plainExplanation:
      'Water vapor absorbs light around 1.4, 1.9, 2.7, and 6.2 μm. Finding strong steam hints at warm oceans or moist clouds!',
  },
  CO2: {
    id: 'CO2',
    formula: 'CO₂',
    name: 'Volcanic Carbon',
    nickname: 'Carbon Dioxide',
    color: '#ff9e44',
    peaks: [
      { wavelengthUm: 2.8, widthUm: 0.15, strength: 0.56 },
      { wavelengthUm: 4.3, widthUm: 0.22, strength: 1.0 },
      { wavelengthUm: 9.6, widthUm: 0.36, strength: 0.78 },
    ],
    bestBands: ['near_ir', 'mid_ir'],
    plainExplanation:
      'Carbon dioxide leaves an unmistakable, towering spike at 4.3 μm (and 9.6 μm in Mid-IR), often vented by volcanoes.',
  },
  SO2: {
    id: 'SO2',
    formula: 'SO₂',
    name: 'Sulfur Plume',
    nickname: 'Sulfur Dioxide',
    color: '#f5e663',
    peaks: [
      { wavelengthUm: 4.05, widthUm: 0.13, strength: 0.48 },
      { wavelengthUm: 7.35, widthUm: 0.30, strength: 0.96 },
      { wavelengthUm: 8.65, widthUm: 0.32, strength: 0.88 },
    ],
    bestBands: ['mid_ir'],
    plainExplanation:
      'Sulfur dioxide shines clearest in Mid-IR with a double peak at 7.35 and 8.65 μm — a classic clue of active volcanism or photochemistry!',
  },
  CH4: {
    id: 'CH4',
    formula: 'CH₄',
    name: 'Methane Mist',
    nickname: 'Methane',
    color: '#c77dff',
    peaks: [
      { wavelengthUm: 2.3, widthUm: 0.15, strength: 0.68 },
      { wavelengthUm: 3.3, widthUm: 0.19, strength: 0.94 },
      { wavelengthUm: 7.7, widthUm: 0.34, strength: 0.86 },
    ],
    bestBands: ['near_ir', 'mid_ir'],
    plainExplanation:
      'Methane creates a crisp needle peak at 3.3 μm in Near-IR and another at 7.7 μm in Mid-IR.',
  },
};

export const MOLECULE_ORDER: MoleculeId[] = ['H2O', 'CO2', 'SO2', 'CH4'];

export const MISSIONS: ExoplanetMission[] = [
  {
    id: 'k2-18b',
    index: 0,
    name: 'K2-18b',
    subtitle: 'Steam Beneath the Mist',
    classification: 'Hycean Ocean World',
    classificationSummary:
      'Beneath the high-altitude haze, strong H₂O steam and CH₄ methane point to a deep hydrogen-rich ocean world.',
    targetMolecules: ['H2O', 'CH4'],
    decoyNoise: 0.03,
    driftRatePerSec: 0,
    flareIntervalSec: 0,
    hazeBankIntervalSec: 0,
    surfaceTint: '#16c9d4',
    isTutorial: true,
  },
  {
    id: 'trappist-1c',
    index: 1,
    name: 'TRAPPIST-1c',
    subtitle: 'Volcanic Carbon Sky',
    classification: 'Volcanic Greenhouse',
    classificationSummary:
      'Sharp CO₂ and SO₂ signatures reveal active volcanic outgassing trapped under a hazy silicate deck.',
    targetMolecules: ['CO2', 'SO2'],
    decoyNoise: 0.04,
    driftRatePerSec: 2.6,
    flareIntervalSec: 0,
    hazeBankIntervalSec: 0,
    surfaceTint: '#ff7b39',
    introNoteId: 'concept_calibration',
  },
  {
    id: 'wasp-39b',
    index: 2,
    name: 'WASP-39b',
    subtitle: 'Flare Storm Giant',
    classification: 'Photochemical Hot Saturn',
    classificationSummary:
      'Starlight chemistry cooks up SO₂ alongside H₂O and CO₂ — a real-world breakthrough of infrared space spectroscopy!',
    targetMolecules: ['H2O', 'CO2', 'SO2'],
    decoyNoise: 0.045,
    driftRatePerSec: 2.8,
    flareIntervalSec: 17,
    hazeBankIntervalSec: 0,
    surfaceTint: '#e69f45',
    introNoteId: 'concept_flare',
  },
  {
    id: 'gj-1214b',
    index: 3,
    name: 'GJ-1214b',
    subtitle: 'Thick Silicate Haze Bank',
    classification: 'Hazy Sub-Neptune',
    classificationSummary:
      'Dense mineral clouds blinded optical telescopes for years, but Mid-IR wavelengths cut straight through to H₂O, CO₂, and CH₄.',
    targetMolecules: ['H2O', 'CO2', 'CH4'],
    decoyNoise: 0.05,
    driftRatePerSec: 3.1,
    flareIntervalSec: 21,
    hazeBankIntervalSec: 16,
    surfaceTint: '#8b7ae8',
    introNoteId: 'concept_haze_bank',
  },
  {
    id: 'lhs-1140b',
    index: 4,
    name: 'LHS-1140b',
    subtitle: 'Deep Biosphere Survey',
    classification: 'Temperate Water & Volcanic World',
    classificationSummary:
      'Mastery achieved! You separated ocean steam (H₂O) and methane (CH₄) from volcanic CO₂ and SO₂ through flares and silicate haze.',
    targetMolecules: ['H2O', 'CO2', 'SO2', 'CH4'],
    decoyNoise: 0.055,
    driftRatePerSec: 3.5,
    flareIntervalSec: 16,
    hazeBankIntervalSec: 15,
    surfaceTint: '#2de2e6',
    introNoteId: 'concept_mastery',
  },
];

export const CONCEPTS: Record<string, ConceptNote> = {
  concept_transmission: {
    id: 'concept_transmission',
    badge: 'OPTICS 101',
    title: 'Why Is the Optical Line Flat?',
    body: 'When starlight passes through a planet’s air, high-altitude clouds block visible (Optical) light like fog on a road. Switching to longer Infrared waves lets light pass right through the haze!',
    scienceTerm: 'Transmission Spectrum',
    plainDefinition:
      'A graph showing which colors of starlight are absorbed by gases in an exoplanet’s atmosphere.',
    tip: 'Switch from Optical to Near-IR or Mid-IR to watch the cloud deck turn transparent!',
  },
  concept_calibration: {
    id: 'concept_calibration',
    badge: 'NEW SYSTEM: INSTRUMENT DRIFT',
    title: 'Keep the Spectrometer Tuned!',
    body: 'Space telescopes warm and cool in orbit, causing mirrors to drift slightly out of alignment. When Calibration drops, your spectrum gets fuzzy and harder to read.',
    scienceTerm: 'Frequency Calibration',
    plainDefinition:
      'Sorting incoming light waves into their exact wavelengths, just like tuning a radio so the music sounds crystal clear.',
    tip: 'Tap CALIBRATE (or press C) whenever Calibration drops below 70%, then slide the wave to match the target!',
  },
  concept_flare: {
    id: 'concept_flare',
    badge: 'NEW HAZARD: STELLAR FLARE',
    title: 'Incoming Starlight Burst!',
    body: 'Red dwarf and active stars erupt with sudden Stellar Flares. A flare floods the sensitive infrared detectors with bright noise and damages Signal Integrity.',
    scienceTerm: 'Attenuator Shield',
    plainDefinition:
      'A protective light filter that dims sudden bursts of starlight so the telescope sensors stay safe.',
    tip: 'Watch for the amber FLARE WARNING! Tap SHIELD (or press S) before the burst hits.',
  },
  concept_haze_bank: {
    id: 'concept_haze_bank',
    badge: 'NEW HAZARD: SILICATE HAZE BANK',
    title: 'Dense Cloud Deck Approaching!',
    body: 'Some exoplanets have swirling clouds made of tiny rock-like silicate droplets. Thick Haze Banks can muffle even Near-IR wavelengths!',
    scienceTerm: 'Mid-Infrared Window (5–12 μm)',
    plainDefinition:
      'Extra-long infrared light waves that are much larger than haze particles, letting astronomers peek straight through dense clouds.',
    tip: 'When a Thick Haze Bank rolls in, switch to Mid-IR (key 3) to keep reading hidden molecular spikes!',
  },
  concept_mastery: {
    id: 'concept_mastery',
    badge: 'FINAL RETRIEVAL',
    title: 'Full Atmospheric Retrieval',
    body: 'This planet hosts all four major gases! Combine everything you learned: switch bands to beat haze banks, calibrate out drift, and shield against stellar flares.',
    scienceTerm: 'Atmospheric Retrieval',
    plainDefinition:
      'Working backward from a planet’s light spectrum to figure out what gases make up its sky.',
    tip: 'Use the Hint Wizard anytime if you want the Anomaly Detector to flag the strongest unidentified spike.',
  },
};

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'observe_flat',
    title: 'Step 1 of 3 — Peer Past the Clouds',
    instruction:
      'Right now you are in Optical (visible) light. Notice how the silicate haze flattens the spectrum into a straight line! Tap NEAR-IR or MID-IR to make the clouds turn transparent.',
  },
  {
    id: 'preview_molecule',
    title: 'Step 2 of 3 — Match a Fingerprint',
    instruction:
      'Look at those sharp spikes! Tap a molecule button below (try H₂O Ocean Steam) to overlay its dotted fingerprint on the graph, or tap HINT WIZARD for help.',
  },
  {
    id: 'confirm_match',
    title: 'Step 3 of 3 — Lock In Your Discovery',
    instruction:
      'When the dotted template lines up with the live spectrum peaks, tap LOCK MATCH (or press Space) to confirm the gas! Match both gases to classify K2-18b.',
  },
];
