export type GameScreen = 'title' | 'playing' | 'gameover';

export type SpectralClass = 'planet' | 'L' | 'T' | 'Y' | 'M';

export type ShieldArc = 'left' | 'top' | 'right';

export type IsotopeKind = 'D' | 'H';

export interface IsotopeOrb {
  id: number;
  kind: IsotopeKind;
  /** 0 = spawn at collector rim, 1 = reaches core */
  progress: number;
  /** vertical lane offset (-1..1) */
  lane: number;
  speed: number;
}

export interface RadiationFlare {
  id: number;
  arc: ShieldArc;
  /** seconds remaining until impact */
  timeRemaining: number;
  totalDuration: number;
  intensity: number;
}

export interface MilestoneState {
  ignitedDeuterium: boolean;
  sortedDeuterium: number;
  blockedFlares: number;
  observedL: boolean;
  observedT: boolean;
  observedY: boolean;
  ignitedHydrogen: boolean;
}

export interface EducationalPopup {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  vocabTerm: string;
  vocabDef: string;
}

export interface TutorialStep {
  title: string;
  body: string;
  touchBody?: string;
}

export interface SpectralMeta {
  id: SpectralClass;
  label: string;
  shortLabel: string;
  cloudType: string;
  tempRange: string;
  spriteKey: string;
  glowColor: number;
  badgeBg: string;
  badgeBorder: string;
  /** Opaque body pixel height from asset metadata for uniform scale normalization */
  bodyPixelHeight: number;
  /** Opaque body center Y normalized (0..1) inside 512x512 canvas */
  originY: number;
}

export interface SimStateSnapshot {
  screen: GameScreen;
  sandbox: boolean;
  paused: boolean;
  massMJ: number;
  temperatureK: number;
  deuteriumFuel: number;
  /** -1 (too cold/underpressured) to +1 (overheating), 0 is ideal equilibrium */
  equilibriumBalance: number;
  stability: number;
  score: number;
  highScore: number;
  spectralClass: SpectralClass;
  shieldArc: ShieldArc;
  coolingActive: boolean;
  isotopes: IsotopeOrb[];
  activeFlare: RadiationFlare | null;
  milestones: MilestoneState;
  tutorialStep: number; // 0..2 active, -1 done
  activePopup: EducationalPopup | null;
  missionComplete: boolean;
  gameOverReason: string | null;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    massMJ: number;
    temperatureK: number;
    spectralClass: SpectralClass;
    stability: number;
    sandbox: boolean;
    player: { x: number; y: number; massMJ: number; shieldArc: ShieldArc };
    milestones: MilestoneState;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  addMass(amount: number): void;
  setShield(arc: ShieldArc): void;
  startGame(sandbox?: boolean): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
