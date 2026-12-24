export const LON_CELLS = 36; // 10 degrees per cell, from -180 to +180
export const LAT_CELLS = 12; // 15 degrees per cell, from -90 to +90
export const CURVE_SAMPLES = 96;
export const ECLIPSE_SAMPLES = 48;

export type BrushTool = 'heat' | 'cool' | 'cloud' | 'clearCloud';

export interface PlanetMap {
  /** 0..1 normalized infrared heat (maps to ~600K..2400K) */
  heat: Float32Array;
  /** 0..1 reflective cloud opacity (blocks deep thermal emission) */
  cloud: Float32Array;
}

export interface WizardStep {
  badge: string;
  title: string;
  body: string;
  analogy: string;
  vocabKeys: string[];
  highlightPanel?: 'orbital' | 'scope' | 'map' | null;
}

export interface GlossaryEntry {
  key: string;
  term: string;
  definition: string;
  analogy: string;
  mission: string;
}

export interface StageConfig {
  id: number;
  code: string;
  name: string;
  subtitle: string;
  targetAccuracy: number;
  unlocksClouds: boolean;
  hasAdaptiveOptics: boolean;
  hasEclipseSlicer: boolean;
  aoTargetFreq: number;
  aoTargetDamp: number;
  starColor: string;
  starCoreColor: string;
  discoveryTitle: string;
  discoverySummary: string;
  realWorldNote: string;
  wizardSteps: WizardStep[];
}

export interface MatchResult {
  accuracy: number;
  curveAccuracy: number;
  spatialAccuracy: number;
  eclipseAccuracy: number;
  hint: string;
}

export interface SaveData {
  schemaVersion: number;
  unlockedStage: number;
  completedStages: number[];
  bestAccuracies: Record<number, number>;
  seenWizards: number[];
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    stageId: number;
    score: number;
    accuracy: number;
    phase: number;
    aoJitter: number;
    aoLocked: boolean;
    eclipseZoom: boolean;
    completedStages: number[];
    wizardOpen: boolean;
    glossaryOpen: boolean;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setStage(stageId: number): void;
  applyTargetMap(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
