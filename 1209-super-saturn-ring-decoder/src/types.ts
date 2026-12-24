export type ScreenState = 'title' | 'playing' | 'levelComplete';

export type BadgeTier = 'none' | 'bronze' | 'silver' | 'gold' | 'ace';

export type UpgradeId =
  | 'band_tracer'
  | 'auto_plotter'
  | 'dust_filter'
  | 'precision_lock';

export interface RingBandConfig {
  id: string;
  name: string;
  innerRadius: number; // Normalized 0.14 .. 1.0
  outerRadius: number;
  targetDensity: number; // 0.0 .. 1.0
  initialDensity: number;
  colorHex: number;
  rippleFreq: number; // Fine sub-ringlet jaggedness
  rippleAmp: number;
}

export interface ExomoonGapConfig {
  id: string;
  name: string;
  centerRadius: number; // Normalized inside a ring band
  maxHalfWidth: number; // Max normalized half-width
  targetWidth: number; // 0.0 .. 1.0 (maps to 0 .. maxHalfWidth)
  initialWidth: number;
  orbitSpeed: number;
}

export interface ConceptBriefing {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  realWorld: string;
}

export interface LevelConfig {
  id: number;
  shortName: string;
  title: string;
  subtitle: string;
  passThreshold: number; // e.g. 82
  impactParam: number; // Chord offset across disk (0.04..0.14)
  hasDustStorms: boolean;
  stormIntervalSec: number;
  stormDurationSec: number;
  bands: RingBandConfig[];
  gaps: ExomoonGapConfig[];
  introConceptIds: string[];
  scienceTakeaway: string;
  creditReward: number;
}

export interface PlayerModelState {
  densities: number[];
  gapWidths: number[];
}

export interface DustStormState {
  active: boolean;
  intensity: number; // 0..1
  timeRemaining: number;
  cooldownRemaining: number;
  filterCooldown: number;
  seed: number;
}

export interface SimulationMetrics {
  targetCurve: number[]; // Length CURVE_SAMPLES (e.g. 113 -> every 0.5 days from 0..56)
  observedCurve: number[]; // Target + active dust storm noise
  modelCurve: number[]; // Player's current ring model
  accuracy: number; // 0..100
  bandErrors: number[]; // 0..1 abs error per band
  gapErrors: number[]; // 0..1 abs error per gap
  badgeTier: BadgeTier;
}

export interface SaveData {
  schemaVersion: number;
  unlockedLevel: number;
  credits: number;
  bestAccuracyByLevel: Record<number, number>;
  bestBadgeByLevel: Record<number, BadgeTier>;
  upgrades: UpgradeId[];
  seenConcepts: string[];
  tutorialCompleted: boolean;
}

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  cost: number;
  description: string;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    levelIndex: number;
    score: number;
    accuracy: number;
    credits: number;
    badgeTier: BadgeTier;
    transitDay: number;
    stormActive: boolean;
    tutorialStep: number;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(): void;
  setBandDensity(index: number, value: number): void;
  setGapWidth(index: number, value: number): void;
  triggerStorm(): void;
  stabilizeStorm(): void;
  submitAnalysis(): void;
  selectLevel(levelIndex: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
