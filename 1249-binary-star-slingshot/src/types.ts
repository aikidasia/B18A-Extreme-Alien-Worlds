export type GameScreen = 'title' | 'playing' | 'gameover';

export type SimPhase =
  | 'aiming'
  | 'flying'
  | 'breakup'
  | 'tracing'
  | 'traced'
  | 'captured'
  | 'flyby';

export type PredictedOutcome = 'horizon' | 'tidal' | 'flyby';

export type ConceptId =
  | 'tidal_breakup'
  | 'hypervelocity_star'
  | 'reverse_telemetry'
  | 'horizon_capture'
  | 'intact_flyby';

export interface Vec2 {
  x: number;
  y: number;
}

export interface MissionConfig {
  id: number;
  title: string;
  goalText: string;
  targetKmS: number;
  spawnPos: Vec2;
  binaryRadius: number;
  binaryTightnessBoost: number;
  defaultAimAngleDeg: number;
  defaultPower: number;
  logId: string;
}

export interface ConceptContent {
  id: ConceptId;
  eyebrow: string;
  title: string;
  summary: string;
  vocab: string;
  realWorld: string;
}

export interface JournalEntry {
  id: string;
  title: string;
  year: string;
  summary: string;
  workflow: string;
  unlockHint: string;
}

export interface TutorialStep {
  title: string;
  body: string;
  highlight: 'sgr_a' | 'hills_ring' | 'binary';
}

export interface TrajectoryPreview {
  points: Vec2[];
  minDist: number;
  outcome: PredictedOutcome;
  estimatedKmS: number;
}

export interface TelemetryReport {
  ejectionKmS: number;
  properMotionMasYr: number;
  originErrorPc: number;
  missionPassed: boolean;
  unlockedLogId: string | null;
}

export interface SaveData {
  schemaVersion: number;
  unlockedLogs: string[];
  completedMissions: number[];
  seenConcepts: ConceptId[];
  bestVelocityKmS: number;
  tracedCount: number;
  score: number;
  tutorialDone: boolean;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  phase: SimPhase;
  score: number;
  lives: number;
  missionIndex: number;
  ejectionKmS: number;
  bestVelocityKmS: number;
  tracedCount: number;
  unlockedLogsCount: number;
  traceProgress: number;
  tutorialStep: number;
  player: {
    x: number;
    y: number;
    aimAngleDeg: number;
    power: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  launchAim(angleDeg: number, power: number): void;
  completeTrace(): void;
  resetShot(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
