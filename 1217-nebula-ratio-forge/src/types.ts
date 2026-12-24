export type ZoneType = 'habitable' | 'hot';

export type LayerId = 'core' | 'mantle' | 'crust' | 'surface';

export type RegimeType = 'silicate' | 'transition' | 'carbon';

export type ScreenState = 'title' | 'playing' | 'gameover';

export interface RatioParams {
  co: number;       // 0.30 to 1.20 (Solar ~0.55, Carbon threshold 0.80)
  mgsi: number;     // 0.60 to 1.60 (Solar ~1.05)
  zone: ZoneType;   // 'habitable' (300 K) | 'hot' (1200 K)
}

export interface MineralShare {
  name: string;
  formula: string;
  percent: number;
  color: string;
}

export interface LayerInfo {
  id: LayerId;
  title: string;
  mineralHeadline: string;
  formula: string;
  summary: string;
  whyItFormed: string;
  realWorldFact: string;
  badgeColor: string;
}

export interface PlanetPalette {
  atmosphere: string;
  surfaceBase: string;
  surfaceAccent: string;
  surfaceLiquid: string;
  crustOuter: string;
  crustInner: string;
  crustVein: string;
  mantleOuter: string;
  mantleInner: string;
  mantleSparkle: string;
  coreOuter: string;
  coreInner: string;
  nebulaTint: number;
  starColor: number;
}

export interface PlanetRecipe {
  params: RatioParams;
  regime: RegimeType;
  planetClass: string;
  tagline: string;
  diamondThicknessKm: number;
  quartzPercent: number;
  carbidePercent: number;
  olivinePercent: number;
  pyroxenePercent: number;
  sparkleIntensity: number; // 0..1
  palette: PlanetPalette;
  minerals: MineralShare[];
  layers: Record<LayerId, LayerInfo>;
}

export interface MissionDef {
  id: string;
  number: number;
  title: string;
  shortGoal: string;
  brief: string;
  hint: string;
  rewardPoints: number;
  unlockTool?: 'spectrum' | 'phase';
  unlockLabel?: string;
  check: (params: RatioParams, recipe: PlanetRecipe) => boolean;
}

export interface ConceptDef {
  id: string;
  title: string;
  tag: string;
  plainDefinition: string;
  howItWorks: string;
  kitchenAnalogy: string;
}

export interface StarPreset {
  id: string;
  name: string;
  constellation: string;
  co: number;
  mgsi: number;
  zone: ZoneType;
  note: string;
}

export interface SaveData {
  score: number;
  completedMissions: string[];
  seenConcepts: string[];
  tutorialDone: boolean;
  synthesizedCount: number;
  unlockedSpectrum: boolean;
  unlockedPhase: boolean;
  lastParams: RatioParams;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    player: { x: number; y: number };
    co: number;
    mgsi: number;
    zone: ZoneType;
    regime: RegimeType;
    planetClass: string;
    selectedLayer: LayerId;
    activeMissionIndex: number;
    completedMissions: number;
    tutorialStep: number;
    synthesizedCount: number;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setRatios(co: number, mgsi: number, zone?: ZoneType): void;
  synthesize(): void;
  selectLayer(layer: LayerId): void;
  startGame(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
