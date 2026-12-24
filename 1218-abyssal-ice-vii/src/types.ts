export type GameScreen = 'title' | 'playing' | 'victory';

export type WaterPhase = 'Liquid Water' | 'Ice Ih' | 'Ice VI' | 'Ice VII';

export type ToolId = 'pt_probe' | 'seismic_scanner' | 'plume_sampler' | 'convection_modeler';

export type ConceptId =
  | 'water_world'
  | 'gigapascal'
  | 'ice_vi'
  | 'ice_vii'
  | 'phosphorus_cycle'
  | 'hydrothermal_plume'
  | 'ice_convection';

export interface PlanetaryParams {
  waterMassPct: number; // 0.02 (Earth) to 15.0 (Super Water World)
  heatFlux: number; // 0.5 to 2.5 (relative to Earth mantle heat)
  convectionActive: boolean;
}

export interface DepthSample {
  depthKm: number;
  pressureGPa: number;
  tempK: number;
  tempC: number;
  phase: WaterPhase;
  zoneName: string;
}

export interface BalanceState {
  iceLockup: number; // 0 - 100
  phosphorusSupply: number; // 0 - 100
  tiltDeg: number; // -22 (locked out) to +22 (abundant)
  status: 'LOCKED OUT' | 'MARGINAL' | 'BALANCED & HABITABLE';
  iceThicknessKm: number;
  iceTopKm: number;
}

export interface ToolDef {
  id: ToolId;
  name: string;
  shortName: string;
  keyHint: string;
  unlockXp: number;
  icon: string;
  summary: string;
  realWorldRole: string;
}

export interface ConceptDef {
  id: ConceptId;
  title: string;
  badge: string;
  plainDefinition: string;
  scienceDetail: string;
  realWorldLink: string;
}

export interface ScenarioDef {
  id: string;
  name: string;
  waterMassPct: number;
  heatFlux: number;
  description: string;
}

export interface TutorialStep {
  title: string;
  body: string;
  hint: string;
}

export interface SavedProgress {
  schemaVersion: number;
  highScore: number;
  xp: number;
  unlockedTools: ToolId[];
  seenConcepts: ConceptId[];
  samplesLogged: number;
  plumesSampled: number;
  phasesDiscovered: WaterPhase[];
  victoryAchieved: boolean;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  xp: number;
  lives: number;
  depthKm: number;
  maxDepthKm: number;
  pressureGPa: number;
  tempK: number;
  phase: WaterPhase;
  zoneName: string;
  samplesLogged: number;
  plumesSampled: number;
  unlockedTools: ToolId[];
  phasesDiscovered: WaterPhase[];
  balance: BalanceState;
  params: PlanetaryParams;
  tutorialStep: number;
  activeConcept: ConceptId | null;
  player: {
    x: number;
    y: number;
    depthKm: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startExpedition(): void;
  setDepth(km: number): void;
  selectScenario(id: string): void;
  useTool(id: ToolId): void;
  dismissOverlay(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
