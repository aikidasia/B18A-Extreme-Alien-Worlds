export type ScreenState = 'title' | 'playing' | 'gameover';

export type PlanetId = 'draugr' | 'poltergeist' | 'phobetor';

export type ConceptId =
  | 'pulsar'
  | 'timing_residual'
  | 'cosmic_static'
  | 'recalibrate'
  | 'zombie_worlds';

export type TutorialStepId =
  | 'read_ticks'
  | 'tune_filter'
  | 'recalibrate'
  | 'lock_signal'
  | 'done';

export interface PlanetSpec {
  id: PlanetId;
  designation: string;
  name: string;
  stageLabel: string;
  orbitDays: string;
  massEarths: string;
  wobbleLabel: string;
  orbitRadiusNorm: number; // 0.35..0.85 of observatory radius
  orbitSpeed: number; // rad/s visual
  spriteSize: number; // px base size
  spritePath: string;
  waveFreq: number; // cycles across oscilloscope
  waveAmp: number; // normalized amplitude (0.28..0.72)
  targetFreq: number; // initial filter frequency 0..100
  freqDriftAmp: number; // how much target frequency wanders
  freqDriftSpeed: number;
  staticRate: number; // how fast cosmic static surges occur
  summary: string;
  scienceFact: string;
  logDetail: string;
}

export interface ConceptDialog {
  id: ConceptId;
  title: string;
  body: string;
  keyIdea: string;
}

export interface TutorialStepSpec {
  id: Exclude<TutorialStepId, 'done'>;
  stepNumber: number;
  title: string;
  body: string;
  hint: string;
  anchor: 'oscilloscope' | 'filter' | 'recalibrate' | 'lock';
  hasNextButton: boolean;
}

export interface SavedProgress {
  schemaVersion: number;
  bestScore: number;
  unlockedLogs: string[];
  completedRuns: number;
}

export interface ArrivalTick {
  xNorm: number; // 0..1 across oscilloscope
  residual: number; // -1..1 pull/push shift
  intensity: number; // 0..1 glow
  noisy: boolean;
}

export interface SimSnapshot {
  screen: ScreenState;
  score: number;
  bestScore: number;
  stageIndex: number;
  discovered: PlanetId[];
  filterValue: number;
  targetFreq: number;
  noiseLevel: number;
  staticSurge: number;
  baselineDrift: number;
  signalClarity: number;
  recalCooldown: number;
  tutorialStep: TutorialStepId;
  activeConcept: ConceptId | null;
  pendingDiscovery: PlanetId | null;
  unreadLogs: number;
  canLock: boolean;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    player: {
      filterValue: number;
      signalClarity: number;
      stageIndex: number;
      discoveredCount: number;
    };
    tutorialStep: TutorialStepId;
    discovered: PlanetId[];
    canLock: boolean;
    activeConcept: ConceptId | null;
    pendingDiscovery: PlanetId | null;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  debugTuneToTarget(): void;
  debugRecalibrate(): void;
  debugLockSignal(): boolean;
  debugDismissModals(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
