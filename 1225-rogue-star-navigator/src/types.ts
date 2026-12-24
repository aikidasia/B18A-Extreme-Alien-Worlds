export type ScreenState = 'title' | 'playing' | 'victory' | 'gameover';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface RogueStarConfig {
  id: string;
  name: string;
  catalogId: string;
  spectralType: string;
  colorHex: string;
  secondaryColorHex?: string; // For binary systems like Scholz's Star
  isBinary?: boolean;
  /** Closest approach epoch in Millions of Years (Myr), in [-5.0, +5.0] */
  closestEpochMyr: number;
  /** Minimum distance to the Sun in Astronomical Units (AU) */
  closestDistanceAU: number;
  /** Relative flyby speed in km/s */
  speedKmS: number;
  /** Mass in Solar Masses (M☉) */
  massSolar: number;
  /** Unit direction vector of closest approach point from the Sun */
  perihelionDir: Vec3;
  /** Unit velocity direction vector (perpendicular to perihelionDir) */
  velocityDir: Vec3;
  /** Visual radius multiplier in 3D scene */
  visualRadius: number;
  /** Threat intensity (0..1) for Oort Cloud perturbation */
  perturbationStrength: number;
  /** Short K-12 headline */
  tagline: string;
  /** Plain-language educational summary */
  description: string;
  /** Concept ID triggered on first interaction/flyby */
  conceptId?: string;
}

export interface RogueStarRuntime {
  config: RogueStarConfig;
  traced: boolean;
  forecasted: boolean;
  dampened: boolean;
  slowMoTriggered: boolean;
  currentPosWorld: Vec3;
  currentDistanceAU: number;
  perturbationActive: boolean;
  perturbationProgress: number; // 0..1
  /** How much unmitigated instability this star is currently causing */
  activeThreat: number;
}

export type UpgradeId = 'parallax' | 'dampener' | 'prediction' | 'timescrub';

export interface UpgradeConfig {
  id: UpgradeId;
  name: string;
  realWorldTool: string;
  description: string;
  maxLevel: number;
  costs: number[];
  effectSummary: string[];
}

export interface ConceptEntry {
  id: string;
  title: string;
  badge: string;
  summary: string;
  analogy: string;
  realWorldLink: string;
}

export interface TutorialStep {
  id: string;
  title: string;
  body: string;
  hint: string;
  focusTarget?: 'scene' | 'star-rail' | 'trace-btn' | 'timeline' | 'dampener-btn';
}

export interface SlowMoHighlight {
  starId: string;
  starName: string;
  distanceAU: number;
  epochMyr: number;
  remainingRealSec: number;
}

export interface GameSnapshot {
  screen: ScreenState;
  ready: boolean;
  epochMyr: number;
  isPlayingTime: boolean;
  timeDirection: 1 | -1;
  timeSpeedIndex: number;
  timeSpeedLabel: string;
  stability: number; // 0..100
  energy: number; // 0..100
  researchPoints: number;
  score: number;
  lives: number;
  selectedStarId: string;
  tracedCount: number;
  forecastedCount: number;
  dampenedCount: number;
  totalStars: number;
  upgrades: Record<UpgradeId, number>;
  tutorialActive: boolean;
  tutorialStepIndex: number;
  activeConceptId: string | null;
  discoveredConcepts: string[];
  slowMo: SlowMoHighlight | null;
  muted: boolean;
  sandboxMode: boolean;
  statusBanner: string | null;
  player: {
    selectedStar: string;
    epochMyr: number;
    stability: number;
    energy: number;
  };
}

export interface GameHandle {
  state: GameSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(skipTutorial?: boolean): void;
  selectStar(starId: string): void;
  jumpToStar(starId: string): void;
  traceSelectedStar(): boolean;
  forecastSelectedStar(): boolean;
  fireDampener(): boolean;
  setEpoch(epochMyr: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
