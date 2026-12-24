export type StarId = 'G' | 'K' | 'M' | 'F';

export type PlantArchetype = 'emerald' | 'teal' | 'crimson' | 'black';

export interface SpectrumBands {
  uv: number;    // 0..100
  blue: number;  // 0..100
  green: number; // 0..100
  red: number;   // 0..100
  ir: number;    // 0..100
}

export interface PigmentCurve {
  uvShield: number; // 0..100 (sunscreen / anthocyanin blocking UV)
  blue: number;     // 0..100 absorption
  green: number;    // 0..100 absorption
  red: number;      // 0..100 absorption
  ir: number;       // 0..100 absorption
}

export interface FlareEvent {
  time: number;     // seconds into growth test when warning starts
  warnSec: number;  // telegraph duration
  activeSec: number;// active flare duration
  intensity: number;// multiplier on UV flux
}

export interface MissionConfig {
  id: StarId;
  index: number;
  name: string;
  shortName: string;
  starClass: string;
  temperatureK: number;
  subtitle: string;
  starColorHex: string;
  lampTint: number;
  skyTint: number;
  emission: SpectrumBands;
  totalFlux: number;       // brightness multiplier (F=1.35, G=1.15, K=0.92, M=0.72)
  overheatLimit: number;   // visible+blue absorbed flux above which photo-inhibition happens
  durationSec: number;
  targetBiomass: number;   // 100 = full bloom
  flares: FlareEvent[];
  introConceptId: string;
  idealHint: string;
}

export interface EvaluationResult {
  grossEnergy: number;
  metabolicCost: number;
  overheatPenalty: number;
  netEnergyRate: number;   // biomass % per second
  uvDamageRate: number;    // health % lost per second
  uvRiskLevel: 'SAFE' | 'LOW' | 'HIGH' | 'CRITICAL';
  heatStatus: 'OPTIMAL' | 'SCARCE' | 'OVERHEAT';
  archetype: PlantArchetype;
  leafColorName: string;
  leafHex: string;
  efficiencyPct: number;   // 0..100
  bandCaptures: {
    blue: number;
    green: number;
    red: number;
    ir: number;
  };
}

export interface ConceptEntry {
  id: string;
  tag: string;
  title: string;
  body: string;
  realWorld: string;
}

export interface PigmentPreset {
  id: PlantArchetype;
  name: string;
  swatch: string;
  curve: PigmentCurve;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  unlockedIndex: number;
  bestStars: Record<StarId, number>;
  bestScores: Record<StarId, number>;
  seenConcepts: string[];
  tutorialDone: boolean;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  missionId: StarId;
  testing: boolean;
  score: number;
  lives: number;
  biomass: number;
  health: number;
  timeRemaining: number;
  flarePhase: 'none' | 'warning' | 'active';
  shieldBoostActive: boolean;
  archetype: PlantArchetype;
  player: {
    x: number;
    y: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLab(): void;
  selectMission(id: StarId): void;
  runTest(): void;
  triggerShieldShift(): void;
  setPigment(curve: Partial<PigmentCurve>): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
