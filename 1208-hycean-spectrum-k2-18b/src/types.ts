export type ScreenState = 'title' | 'playing' | 'gameover';

export type InteriorModelId = 'hycean' | 'magma' | 'minineptune';

export interface AtmosphereParams {
  ch4: number;   // 0..100 (Methane abundance)
  co2: number;   // 0..100 (Carbon Dioxide abundance)
  haze: number;  // 0..100 (Cloud / Haze deck opacity)
  temp: number;  // 250..1200 (Surface/lower-atmosphere temperature in K)
}

export interface SpectralPoint {
  wavelength: number; // microns (0.8 .. 5.2)
  depth: number;      // transit depth in ppm above baseline (e.g. 2850 .. 3150)
  error: number;      // +/- ppm error bar
  instrument: 'NIRISS' | 'NIRSpec';
}

export interface AbsorptionBand {
  id: string;
  label: string;
  molecule: string;
  center: number; // microns
  width: number;  // microns
  color: string;
  minStage: number;
}

export interface StageConfig {
  id: number;
  code: string;
  title: string;
  subtitle: string;
  instrumentLabel: string;
  wavelengthRange: [number, number];
  objectiveText: string;
  targetModel: InteriorModelId;
  targetParams: AtmosphereParams;
  enabledControls: {
    ch4: boolean;
    co2: boolean;
    haze: boolean;
    temp: boolean;
    models: InteriorModelId[];
  };
  driftIntervalSec: number;
  driftMagnitudePpm: number;
  fitThreshold: number;
  conceptIdOnStart: string;
  databaseEntryId: string;
  observations: SpectralPoint[];
}

export interface ConceptCard {
  id: string;
  badge: string;
  title: string;
  summary: string;
  analogy: string;
  scienceNote: string;
}

export interface DatabaseEntry {
  id: string;
  stageId: number;
  code: string;
  title: string;
  tag: string;
  headline: string;
  body: string;
  keyFacts: string[];
}

export interface GlossaryItem {
  term: string;
  category: string;
  definition: string;
  example: string;
}

export interface TutorialStep {
  id: string;
  title: string;
  body: string;
  actionHint: string;
  targetSelector: string;
}

export interface SaveData {
  schemaVersion: number;
  highestStage: number;
  unlockedDbIds: string[];
  seenConceptIds: string[];
  tutorialCompleted: boolean;
  bestScore: number;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  stageIndex: number;
  stageTitle: string;
  fitPercent: number;
  sensorDriftPpm: number;
  selectedModel: InteriorModelId;
  params: AtmosphereParams;
  unlockedDbCount: number;
  tutorialActive: boolean;
  tutorialStep: number;
  player: {
    stage: number;
    fitPercent: number;
    calibrated: boolean;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setParams(partial: Partial<AtmosphereParams>): void;
  selectModel(model: InteriorModelId): void;
  recalibrate(): void;
  triggerDrift(ppm?: number): void;
  submitVerification(): boolean;
  skipTutorial(): void;
  dismissModal(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
