export type GameScreen = 'title' | 'playing' | 'gameover' | 'victory';

export interface SpectralLine {
  id: string;
  element: 'Fe' | 'Na' | 'H';
  wavelengthNm: number;
  positionPct: number; // 0..100 horizontal position on spectrum bar
  /** Evening spectrum always shows Fe vapor present */
  eveningStrength: number;
  /** Morning spectrum drops when iron condenses overnight */
  morningStrength: number;
  /** True while actively disappearing and waiting for player to catch it */
  disappearing: boolean;
  /** Countdown seconds before player misses this disappearing Fe line */
  disappearTimer: number;
  /** Brief flash state after being successfully caught */
  caughtFlash: number;
}

export interface VaporCloud {
  id: number;
  /** Normalized world coordinates: x in [0..1] (0=dayside, 0.5=terminator, 1=nightside), y in [0.14..0.78] */
  x: number;
  y: number;
  vx: number;
  vy: number;
  state: 'vapor' | 'condensing' | 'evaporated';
  scale: number;
  condenseProgress: number; // 0..1
  rainTimer: number;
  guidedGlow: number;
}

export interface EduPopup {
  id: string;
  tag: string;
  title: string;
  body: string;
  vocabTerm: string;
  vocabDef: string;
  isTutorial?: boolean;
  stepIndex?: number;
  totalSteps?: number;
}

export interface GlossaryEntry {
  term: string;
  definition: string;
}

export interface GameSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  phase: number;
  detections: number;
  targetDetections: number;
  cloudsCondensed: number;
  flaresCalibrated: number;
  surgesCooled: number;
  signal: number; // 0..100
  terminatorTempC: number; // ~1650..2350
  solarFlareActive: boolean;
  prismDrift: number; // -100..100, target is 0
  prismUserPos: number; // -100..100
  thermalSurgeActive: boolean;
  sandboxMode: boolean;
  paused: boolean;
  tutorialActive: boolean;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  triggerSolarFlare(): void;
  triggerThermalSurge(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
