export type ScreenState = 'title' | 'playing' | 'gameover';

export interface TurbulenceVortex {
  id: number;
  /** Normalized angle around planet center in radians */
  angle: number;
  /** Normalized radial distance from planet center (0.25..0.92) */
  radiusFrac: number;
  /** Intensity 0..1 */
  intensity: number;
  /** Remaining duration in seconds */
  ttl: number;
  maxTtl: number;
}

export interface StageConfig {
  id: number;
  name: string;
  shortLabel: string;
  baseStellarFlux: number; // baseline dayside drive
  flareAmplitude: number;
  flarePeriodSec: number;
  targetSwingMaxC: number; // ideal ΔT threshold
  turbulenceRate: number; // average gusts per 10 seconds
  researchSpeed: number; // progress % per second at 100% balance
  unlockTitle: string;
  unlockSummary: string;
  unlockTool: 'none' | 'phase_markers' | 'mag_damper' | 'gcm_autotrim';
}

export interface TutorialStep {
  title: string;
  body: string;
  plainLanguage: string;
  cta: string;
}

export interface ConceptPopup {
  id: string;
  tag: string;
  title: string;
  body: string;
  plainLanguage: string;
  realWorld: string;
}

export interface GlossaryTerm {
  term: string;
  definition: string;
}

export interface SimulationSnapshot {
  screen: ScreenState;
  paused: boolean;
  stageIndex: number;
  stageName: string;
  daysideTempC: number;
  nightsideTempC: number;
  tempSwingC: number;
  targetSwingMaxC: number;
  h2Percent: number;
  atom2HPercent: number;
  windSpeedKms: number;
  thermalFlowPct: number;
  optimalWindKms: number;
  optimalThermalPct: number;
  stability: number; // 0..100
  researchProgress: number; // 0..100
  score: number;
  highScore: number;
  stellarFlare: number; // -1..1
  turbulenceLevel: number; // 0..1
  staticFlash: number; // 0..1 visual screen static & lightning intensity
  vortices: TurbulenceVortex[];
  hasPhaseMarkers: boolean;
  hasMagDamper: boolean;
  hasGcmTrim: boolean;
  damperCooldown: number;
  damperMaxCooldown: number;
  masteryAchieved: boolean;
  elapsedSec: number;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  highestStage: number;
  seenConcepts: string[];
  tutorialCompleted: boolean;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    stage: number;
    stability: number;
    daysideTempC: number;
    nightsideTempC: number;
    tempSwingC: number;
    researchProgress: number;
    turbulenceLevel: number;
    player: {
      windSpeedKms: number;
      thermalFlowPct: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setControls(windSpeedKms: number, thermalFlowPct: number): void;
  triggerTurbulence(): void;
  fireDamper(): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
