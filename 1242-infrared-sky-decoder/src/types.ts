export type BandId = 'optical' | 'near_ir' | 'mid_ir';

export type MoleculeId = 'H2O' | 'CO2' | 'SO2' | 'CH4';

export type GameScreen = 'title' | 'playing' | 'mission_complete' | 'victory' | 'gameover';

export interface BandConfig {
  id: BandId;
  label: string;
  shortLabel: string;
  rangeLabel: string;
  minUm: number;
  maxUm: number;
  color: string;
  rayColor: string;
  baseHazeOpacity: number;
  hazeBankPenalty: number;
  summary: string;
}

export interface SpectralPeak {
  wavelengthUm: number;
  widthUm: number;
  strength: number;
}

export interface MoleculeConfig {
  id: MoleculeId;
  formula: string;
  name: string;
  nickname: string;
  color: string;
  peaks: SpectralPeak[];
  bestBands: BandId[];
  plainExplanation: string;
}

export interface ExoplanetMission {
  id: string;
  index: number;
  name: string;
  subtitle: string;
  classification: string;
  classificationSummary: string;
  targetMolecules: MoleculeId[];
  /** Extra weak trace molecules not required to match */
  decoyNoise: number;
  /** Hazard rates */
  driftRatePerSec: number;
  flareIntervalSec: number;
  hazeBankIntervalSec: number;
  /** Visual tint for exoplanet surface & plumes */
  surfaceTint: string;
  introNoteId?: string;
  isTutorial?: boolean;
}

export interface ConceptNote {
  id: string;
  badge: string;
  title: string;
  body: string;
  scienceTerm: string;
  plainDefinition: string;
  tip: string;
}

export interface TutorialStep {
  id: string;
  title: string;
  instruction: string;
  highlightElement?: string;
}

export interface AnomalyHint {
  moleculeId: MoleculeId;
  recommendedBand: BandId;
  peakWavelengthUm: number;
  message: string;
  needsBandSwitch: boolean;
  needsCalibration: boolean;
}

export interface SavedProgress {
  schemaVersion: number;
  highScore: number;
  unlockedMissionIndex: number;
  completedMissions: string[];
  seenConcepts: string[];
}

export interface GameState {
  screen: GameScreen;
  score: number;
  lives: number;
  maxLives: number;
  missionIndex: number;
  band: BandId;
  selectedMolecule: MoleculeId | null;
  matchedMolecules: MoleculeId[];
  /** 0..100 */
  calibration: number;
  /** 0..100, drops on wrong match or unshielded flare */
  signalIntegrity: number;
  /** Hazard states */
  flarePhase: 'idle' | 'warning' | 'active';
  flareTimer: number;
  flareCountdown: number;
  shieldActive: boolean;
  shieldTimer: number;
  shieldCooldown: number;
  hazeBankActive: boolean;
  hazeBankTimer: number;
  hazeBankCountdown: number;
  /** Interactive calibration modal */
  calibrating: boolean;
  calTargetFreq: number;
  calPlayerFreq: number;
  /** Hint wizard */
  hintActive: boolean;
  activeHint: AnomalyHint | null;
  /** Tutorial */
  tutorialStep: number;
  /** Popup concept modal */
  activeConceptId: string | null;
  /** Visual feedback timers */
  elapsedTime: number;
  hazeOpacityVisual: number;
  matchFlashTimer: number;
  matchFlashColor: string;
  missFlashTimer: number;
  statusBanner: string;
  statusBannerTone: 'info' | 'good' | 'warn' | 'danger';
  statusBannerTimer: number;
  paused: boolean;
  muted: boolean;
  /** Player telemetry for window.game */
  player: {
    x: number;
    y: number;
    band: BandId;
    calibration: number;
    matchedCount: number;
  };
}

export interface GameHandle {
  state: GameState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(index?: number): void;
  setBand(band: BandId): void;
  selectMolecule(mol: MoleculeId | null): void;
  submitMatch(): boolean;
  triggerCalibration(): void;
  activateShield(): void;
  toggleHint(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
