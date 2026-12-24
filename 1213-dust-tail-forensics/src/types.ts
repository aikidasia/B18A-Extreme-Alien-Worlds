export type MineralId = 'iron' | 'olivine' | 'calcium' | 'sodium';

export type TabId = 'lightcurve' | 'spectrum' | 'report';

export type PeriodBucket = 'under_10' | '10_to_14' | '14_to_16';

export interface MineralSpec {
  id: MineralId;
  name: string;
  formula: string;
  layer: string;
  color: string;
  linesNm: number[];
  plainDesc: string;
  realWorldNote: string;
}

export interface ExoplanetCase {
  id: string;
  caseNumber: number;
  name: string;
  subtitle: string;
  planetSpriteKey: string;
  orbitalPeriodHours: number;
  periodBucket: PeriodBucket;
  surfaceTempK: number;
  starTempK: number;
  trueDepthPct: number;
  trueAsymmetry: number;
  trueMassLossTonsPerSec: number;
  dominantMineral: MineralId;
  secondaryMineral?: MineralId;
  requiresMassLossAccuracy: boolean;
  requiresSecondaryMineral: boolean;
  requiresPeriodBucket: boolean;
  tailColorHex: number;
  tailCoreHex: number;
  orbitRadiusFactor: number;
  briefing: string;
  discoveryFact: string;
}

export interface ConceptPopup {
  id: string;
  kicker: string;
  title: string;
  body: string;
  callout: string;
}

export interface GlossaryEntry {
  id: string;
  term: string;
  plain: string;
  example: string;
}

export interface MeasurementState {
  depthPct: number;
  asymmetry: number;
  estimatedMassLoss: number;
  selectedMineral: MineralId | '';
  secondaryMineral: MineralId | '';
  selectedPeriodBucket: PeriodBucket | '';
  previewMineral: MineralId | null;
}

export interface PlayerProgress {
  schemaVersion: number;
  completedCaseIds: string[];
  bestScore: number;
  caseScores: Record<string, number>;
  seenPopups: string[];
  tutorialCompleted: boolean;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    lives: number;
    caseIndex: number;
    caseId: string;
    activeTab: TabId;
    orbitalPhase: number;
    fluxPct: number;
    inTransit: boolean;
    speedMultiplier: number;
    paused: boolean;
    completedCases: number;
    player: {
      x: number;
      y: number;
      rank: string;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectCase(index: number): void;
  jumpToTransit(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
