export type ElementKey = 'Fe' | 'Si' | 'Mg' | 'O';

export type ElementMix = Record<ElementKey, number>;

export type PlanetCategory = 'iron_core' | 'icy_crust' | 'exotic_mantle';

export type GameScreen = 'title' | 'playing' | 'case_complete' | 'gameover' | 'victory';

export interface ElementMeta {
  key: ElementKey;
  name: string;
  wavelengthNm: number;
  bandPositionPct: number; // 0-100 across the spectrum visualizer
  color: string;
  glowColor: string;
  shortHint: string;
}

export interface PlanetTypeInfo {
  id: PlanetCategory;
  title: string;
  shortRule: string;
  iconPath: string;
  accentColor: string;
  description: string;
}

export interface ConceptCard {
  id: string;
  badge: string;
  title: string;
  summary: string;
  bullets: string[];
  realWorldNote: string;
  ctaLabel: string;
}

export interface StarCase {
  id: string;
  caseNumber: number;
  catalogName: string;
  nickname: string;
  distanceLy: number;
  targetMix: ElementMix;
  initialMix: ElementMix;
  tolerance: number;
  timeLimitSec: number;
  flareIntervalSec: number; // 0 = no automatic flares
  flareStrength: number; // max slider drift per flare
  expectedCategory: PlanetCategory;
  isTutorial?: boolean;
  introConceptId?: string;
  clueBrief: string;
  geochemistryReport: string;
  realWorldConnection: string;
}

export interface TutorialStep {
  id: string;
  title: string;
  text: string;
  highlightTarget?: 'spectrum' | 'sliders' | 'deduction';
}

export interface PersistedProgress {
  schemaVersion: number;
  highScore: number;
  casesCompleted: number;
  completedIds: string[];
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  highScore: number;
  lives: number;
  caseIndex: number;
  totalCases: number;
  caseId: string;
  timeRemaining: number;
  timeLimit: number;
  playerMix: ElementMix;
  targetMix: ElementMix;
  tolerance: number;
  matchScorePct: number;
  spectrumLocked: boolean;
  flareActive: boolean;
  flareIntensity: number;
  modalOpen: boolean;
  tutorialStep: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  triggerFlare(): void;
  solveSpectrum(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
