export type ConsoleId = 'tess' | 'rv' | 'jwst' | 'dossier';

export type MoleculeId = 'H2O' | 'CO2' | 'CH4' | 'O3' | 'SO2';

export type ClassificationId =
  | 'ocean'
  | 'subneptune'
  | 'superearth'
  | 'false_positive';

export type ScreenMode = 'title' | 'playing' | 'victory';

export interface MoleculeSpec {
  id: MoleculeId;
  formula: string;
  name: string;
  color: string;
  /** Center wavelengths (microns) where this molecule absorbs infrared light */
  bands: Array<{ center: number; width: number; strength: number }>;
  role: string;
  glossaryKey: string;
}

export interface WorldSpec {
  id: string;
  index: number;
  name: string;
  designation: string;
  sector: string;
  starType: string;
  starRadiusSolar: number;
  starTempK: number;
  distanceLy: number;
  spritePath: string;
  difficultyLabel: string;
  briefing: string;

  // Console 1: TESS Light Curve
  periodDays: number;
  transitCenters: number[]; // 3 transit times in [0..38] days
  transitDepthPct: number; // e.g., 0.068 (%)
  transitDurationDays: number;
  transitShape: 'u-shape' | 'v-shape';
  noiseAmplitude: number;
  driftAmplitude: number;
  targetFilter: number; // 0..100
  targetDetrend: number; // 0..100
  estimatedRadiusEarth: number;

  // Console 2: Radial Velocity (Doppler Shift)
  rvAmplitude: number; // in rvUnit (m/s or km/s)
  rvMaxScale: number; // slider max
  rvUnit: 'm/s' | 'km/s';
  rvPhase: number; // 0..1
  estimatedMassLabel: string;
  estimatedMassEarth: number;
  densityGcm3: number;
  isBinaryFalsePositive: boolean;
  rvVerdict: string;

  // Console 3: JWST Atmospheric Spectra
  presentMolecules: MoleculeId[];
  spectrumSummary: string;
  biosignatureNote: string;

  // Console 4: Habitability Dossier
  equilibriumTempK: number;
  habitableZone: boolean;
  correctClassification: ClassificationId;
  classificationExplanation: string;
  discoveryHeadline: string;
}

export interface WorldProgress {
  // Console 1
  filterValue: number;
  detrendValue: number;
  recalibrated: boolean;
  markedTransits: boolean[]; // length 3
  tessLocked: boolean;

  // Console 2
  rvAmplitudeGuess: number;
  rvPhaseGuess: number;
  rvLocked: boolean;

  // Console 3
  selectedMolecules: MoleculeId[];
  jwstLocked: boolean;

  // Console 4
  selectedClassification: ClassificationId | null;
  published: boolean;
}

export interface GlossaryEntry {
  key: string;
  term: string;
  category: 'Transit' | 'Doppler' | 'Spectra' | 'Habitability';
  plainDefinition: string;
  realWorldConnection: string;
}

export interface WizardSpec {
  id: string;
  consoleId: ConsoleId | 'intro';
  badge: string;
  title: string;
  summary: string;
  steps: string[];
  terms: string[];
}

export interface SaveData {
  schemaVersion: number;
  currentWorldIndex: number;
  activeConsole: ConsoleId;
  score: number;
  tutorialStep: number;
  tutorialCompleted: boolean;
  seenWizards: string[];
  worlds: Record<string, WorldProgress>;
}

export interface GameHandle {
  state: {
    screen: ScreenMode;
    score: number;
    lives: number;
    player: {
      worldIndex: number;
      worldName: string;
      activeConsole: ConsoleId;
      publishedCount: number;
      tutorialStep: number;
      filterValue: number;
      detrendValue: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
