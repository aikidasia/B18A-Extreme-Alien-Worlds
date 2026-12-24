export type LensClass = 'earth_rogue' | 'jupiter_rogue' | 'brown_dwarf' | 'binary_blip';

export type NeighborhoodId = 'galactic_bulge' | 'dense_core' | 'outer_halo';

export type ToolId = 'baseline_calibrator' | 'blip_zoom' | 'mass_estimator';

export type GamePhase = 'title' | 'scanning' | 'tracking' | 'analyzing' | 'celebrating';

export interface NeighborhoodDef {
  id: NeighborhoodId;
  name: string;
  shortName: string;
  bgKey: string;
  unlockDiscoveries: number;
  description: string;
  allowedClasses: LensClass[];
  starCount: number;
  driftSpeedMult: number;
}

export interface LensClassDef {
  id: LensClass;
  name: string;
  shortLabel: string;
  spriteKey: string;
  durationRangeDays: [number, number];
  durationHint: string;
  hasBlip: boolean;
  massLabel: string;
  plainDescription: string;
  points: number;
}

export interface ToolDef {
  id: ToolId;
  name: string;
  shortName: string;
  unlockDiscoveries: number;
  wizardTitle: string;
  wizardBody: string;
}

export interface GlossaryEntry {
  term: string;
  definition: string;
}

export interface LensingEvent {
  id: number;
  starIndex: number;
  lensClass: LensClass;
  durationDays: number;
  baseU0: number;
  hasBlip: boolean;
  blipPhase: number;       // normalized phase [-0.45, 0.45] relative to peak
  blipStrength: number;    // extra amplification bump
  blipWidth: number;
  progress: number;        // -1.2 to +1.2; 0 is exact peak alignment
  speed: number;           // progress units per second
  locked: boolean;
  captured: boolean;
  revealed: boolean;
  bestAlignmentQuality: number; // 0..1
  peakMagnification: number;
  worldMassText: string;
}

export interface SaveData {
  schemaVersion: number;
  score: number;
  discoveries: number;
  tutorialCompleted: boolean;
  unlockedNeighborhoods: NeighborhoodId[];
  unlockedTools: ToolId[];
  seenConcepts: string[];
  currentNeighborhood: NeighborhoodId;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  phase: GamePhase;
  score: number;
  lives: number;
  discoveries: number;
  neighborhood: NeighborhoodId;
  tutorialStep: number;
  player: { x: number; y: number };
  activeEvent: {
    id: number;
    lensClass: LensClass;
    durationDays: number;
    hasBlip: boolean;
    locked: boolean;
    captured: boolean;
    peakMagnification: number;
    alignmentQuality: number;
  } | null;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  lockActiveEvent(): boolean;
  captureCurrentEvent(): boolean;
  submitGuess(lensClass: LensClass): boolean;
  nextScan(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
