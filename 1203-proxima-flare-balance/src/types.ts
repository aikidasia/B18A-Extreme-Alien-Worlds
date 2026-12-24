export type GameScreen = 'title' | 'playing' | 'gameover' | 'victory';

export type FlareType = 'cme' | 'xray' | 'dual';

export type DefenseKey = 'mag' | 'ozone' | 'flora';

export type PresetName = 'balanced' | 'magnet' | 'ozone' | 'flora';

export interface DefenseAllocation {
  mag: number;   // 0..100
  ozone: number; // 0..100
  flora: number; // 0..100
}

export interface FlareForecast {
  id: number;
  type: FlareType;
  label: string;
  intensityClass: string;
  power: number;        // 25..95
  timeUntilHit: number; // seconds remaining before flare strikes
  duration: number;     // seconds the flare stays active
  activeTime: number;   // > 0 while striking
  recommended: DefenseKey;
}

export interface EraInfo {
  index: number;
  name: string;
  startGyr: number;
  endGyr: number;
  summary: string;
}

export interface TutorialStep {
  title: string;
  body: string;
  tip: string;
}

export interface ConceptPopup {
  id: string;
  tag: string;
  title: string;
  body: string;
  tip: string;
}

export interface GlossaryTerm {
  term: string;
  definition: string;
}

export interface SimTelemetry {
  atmLossKgPerSec: number;
  xrayFluxWm2: number;
  twilightTempC: number;
  incomingFlux: number;     // 0..100 scale for Balance Scale left pan
  effectiveDefense: number; // 0..100 scale for Balance Scale right pan
  balanceTilt: number;      // -1 (loss) .. 0 (equilibrium) .. +1 (shielded)
  status: 'shielded' | 'balanced' | 'danger';
}

export interface PersistedRecord {
  bestScore: number;
  bestGyr: number;
  tutorialCompleted: boolean;
}

export interface SimSnapshot {
  screen: GameScreen;
  paused: boolean;
  speedMultiplier: 1 | 2;
  billionYears: number;
  maxBillionYears: number;
  era: EraInfo;
  oceanRetention: number;
  criticalOcean: number;
  score: number;
  flaresDeflected: number;
  flaresTotal: number;
  allocation: DefenseAllocation;
  forecast: FlareForecast;
  activeFlare: FlareForecast | null;
  telemetry: SimTelemetry;
  waveformPhase: number;
  magneticTension: number; // 0..1 for spectrometer waveform
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    oceanRetention: number;
    billionYears: number;
    eraIndex: number;
    flaresDeflected: number;
    paused: boolean;
    player: {
      mag: number;
      ozone: number;
      flora: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(skipTutorial?: boolean): void;
  setPreset(preset: PresetName): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
