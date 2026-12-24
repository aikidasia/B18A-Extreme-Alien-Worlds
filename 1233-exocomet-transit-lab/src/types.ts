export type GameScreen = 'title' | 'playing' | 'gameover';

export type ObservatoryPhase = 1 | 2 | 3 | 4;

export interface GlossaryTerm {
  id: string;
  term: string;
  plain: string;
  realScience: string;
}

export interface WizardPage {
  heading: string;
  bodyHtml: string;
  calloutHtml: string;
}

export interface WizardConfig {
  id: string;
  kicker: string;
  title: string;
  pages: WizardPage[];
}

export interface TutorialStep {
  id: string;
  stepNum: number;
  totalSteps: number;
  bodyHtml: string;
  requiresAction: boolean;
  actionHint?: string;
}

export interface PlanetState {
  id: 'pic1' | 'pic2';
  name: string;
  semiMajorAu: number;
  orbitSpeed: number;
  phase: number;
  inclinationY: number;
  hydration: number; // 0 to 100
  unlocked: boolean;
  x: number;
  y: number;
  z: number; // >0 in front of star, <0 behind star
}

export interface DivingComet {
  id: string;
  label: string;
  /** Progress along eccentric dive orbit: -1.0 (inward approach) -> 0.0 (perihelion / transit) -> +1.0 (receding) */
  t: number;
  speed: number;
  /** Semi-major axis scale factor in normalized orbital units */
  aphelionX: number;
  perihelionX: number;
  tiltY: number;
  /** Whether this comet crosses in front of Beta Pictoris near t=0 */
  willTransit: boolean;
  /** Direction of dive (+1 from right to left across star, -1 from left to right) */
  direction: 1 | -1;
  /** Evaporation intensity [0..1], peaks near perihelion */
  evaporation: number;
  /** Redshift radial velocity in km/s when evaporating near star */
  redshiftKmS: number;
  /** Water content units awarded on successful detection */
  h2oValue: number;
  /** Whether a transit dip has been triggered */
  dipTriggered: boolean;
  /** Whether the player already logged this comet */
  logged: boolean;
  /** Whether this is the guaranteed onboarding tutorial comet */
  isTutorial?: boolean;
  /** Current normalized orbital coordinates (updated each step) */
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
}

export interface TransitDip {
  id: string;
  cometId: string;
  label: string;
  /** Simulation time when ingress started */
  startTime: number;
  /** Peak brightness drop (e.g. 0.032 = 3.2% dip) */
  depth: number;
  /** Characteristic tail egress duration in sim seconds */
  egressDuration: number;
  /** Redshift velocity in km/s */
  redshiftKmS: number;
  /** Whether player logged this dip */
  logged: boolean;
  /** Whether dip expired without logging */
  expired: boolean;
}

export interface LightCurveSample {
  simTime: number;
  flux: number; // 0.92 .. 1.005
  dipId: string | null;
}

export interface WaterDeliveryArc {
  id: string;
  fromX: number;
  fromY: number;
  targetPlanetId: 'pic1' | 'pic2';
  progress: number; // 0..1
  h2oAmount: number;
}

export interface DebrisMote {
  radiusX: number;
  tiltY: number;
  angle: number;
  speed: number;
  size: number;
  tint: number;
  alpha: number;
}

export interface SaveData {
  schemaVersion: number;
  bestScore: number;
  totalLoggedLifetime: number;
  tutorialCompleted: boolean;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  loggedComets: number;
  h2oDelivered: number;
  phase: ObservatoryPhase;
  paused: boolean;
  speedMultiplier: 1 | 2 | 5;
  pic1Hydration: number;
  pic2Hydration: number;
  pic2Unlocked: boolean;
  activeDipCount: number;
  selectedDipId: string | null;
  shepherdCharge: number; // 0..1
  currentRedshiftKmS: number;
  tutorialActive: boolean;
  tutorialStepIndex: number;
  player: { x: number; y: number; activeComets: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLab(): void;
  triggerShepherd(): void;
  selectFirstDip(): boolean;
  matchSelectedDip(): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
