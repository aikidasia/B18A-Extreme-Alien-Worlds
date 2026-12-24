export type SpectralClassId = 'O' | 'B' | 'A' | 'F' | 'G' | 'K' | 'M';

export interface AbsorptionLine {
  /** Wavelength in nanometers (390..700) */
  nm: number;
  /** Width in nanometers (narrow atomic lines ~1.8-4, broad molecular TiO bands ~12-24) */
  widthNm: number;
  /** Darkness / depth in [0.15, 1.0] */
  strength: number;
  /** Element or molecule label (e.g. "Hβ", "He II", "Ca II", "TiO") */
  label: string;
  /** Category for tool highlighters */
  group: 'helium' | 'balmer' | 'metal' | 'tio';
}

export interface ExoplanetInfo {
  name: string;
  orbitAu: string;
  summary: string;
}

export interface SpectralClassSpec {
  id: SpectralClassId;
  mnemonicWord: string;
  title: string;
  colorHex: string;
  colorNum: number;
  spriteKey: string;
  tempMinK: number;
  tempMaxK: number;
  tempRangeLabel: string;
  luminosityLabel: string;
  lifespanLabel: string;
  habitableZoneAu: string;
  keySignature: string;
  shortClue: string;
  plainExplanation: string;
  realWorldFact: string;
  lines: AbsorptionLine[];
  exoplanet: ExoplanetInfo;
  sampleNames: string[];
}

export interface StarInstanceData {
  uid: number;
  spectralClass: SpectralClassId;
  name: string;
  tempK: number;
  luminosityText: string;
  /** Slight per-star line strength jitter so stars feel real while staying clear */
  jitterSeed: number;
}

export interface RankTier {
  level: number;
  title: string;
  minSorted: number;
  toolName: string;
  toolDescription: string;
}

export interface ConceptDialogPayload {
  id: string;
  badge: string;
  title: string;
  body: string;
  callout: string;
  buttonLabel?: string;
}

export interface SaveProgress {
  schemaVersion: number;
  highScore: number;
  totalSorted: number;
  unlockedClasses: SpectralClassId[];
  seenConcepts: string[];
}

export interface GameRuntimeState {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  sortedCount: number;
  streak: number;
  lives: number;
  paused: boolean;
  rankIndex: number;
  unlockedClasses: SpectralClassId[];
  activeStarCount: number;
  selectedStarClass: SpectralClassId | null;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameRuntimeState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startShift(): void;
  sortSelectedInto(gateClass: SpectralClassId): boolean;
  dismissModal(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
