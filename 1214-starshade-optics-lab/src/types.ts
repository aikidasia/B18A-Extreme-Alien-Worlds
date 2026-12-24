export type GameScreen = 'title' | 'playing' | 'mission_complete' | 'gameover';

export type OpticalStage = 1 | 2 | 3; // 1: Adaptive Optics, 2: Coronagraph & Starshade, 3: Capture & Discovery

export type WavefrontModeKey = 'tip' | 'tilt' | 'focus' | 'astig' | 'coma';

export interface WavefrontModeDef {
  key: WavefrontModeKey;
  label: string;
  plainName: string;
  hint: string;
}

export interface ExoplanetDef {
  id: string;
  name: string;
  type: string;
  orbitAu: number;
  orbitRadiusNorm: number; // Normalized radius from star center (0.22..0.82 of viewport radius)
  angleRad: number;
  angularSpeed: number; // rad/s visual orbit speed
  eccentricity: number;
  color: string;
  glowColor: string;
  radiusPx: number;
  requiredContrastExp: number; // e.g. 8.5 means needs 10^-8.5 or better
  habitability: string;
  fact: string;
  discovered: boolean;
}

export interface MissionDef {
  id: string;
  index: number;
  title: string;
  starName: string;
  distanceLy: number;
  starColor: string;
  starGlow: string;
  subtitle: string;
  activeModes: WavefrontModeKey[];
  turbulenceStrength: number; // 0.15..0.55
  driftStrength: number; // Starshade formation drift in meters/sec
  targetWavefrontNm: number; // Max nm error to pass Stage 1
  targetContrastExp: number; // Required contrast exponent (e.g. 9.5 for 10^-9.5) to pass Stage 2
  exposureDurationSec: number;
  planets: Omit<ExoplanetDef, 'discovered'>[];
}

export interface WizardCard {
  id: string;
  badge: string;
  title: string;
  body: string;
  analogy: string;
  tip: string;
  highlightSelector?: string;
}

export interface GlossaryItem {
  term: string;
  unit?: string;
  plainDef: string;
  realWorld: string;
}

export interface SimulationState {
  screen: GameScreen;
  missionIndex: number;
  stage: OpticalStage;
  time: number;
  score: number;
  // Stage 1: Adaptive Optics
  targetModes: Record<WavefrontModeKey, number>; // -1..1 hidden atmospheric distortion
  mirrorModes: Record<WavefrontModeKey, number>; // -1..1 player actuator correction
  wavefrontErrorNm: number; // 0..600 nm
  strehlRatio: number; // 0.05..0.99
  aoLocked: boolean;
  // Stage 2: Coronagraph & Starshade
  coronagraphDeployed: boolean;
  starshadeDeployed: boolean;
  starshadeX: number; // meters offset from optical axis (-120..120)
  starshadeY: number; // meters offset from optical axis (-120..120)
  starshadeVx: number;
  starshadeVy: number;
  alignmentOffsetM: number; // distance in meters
  contrastExp: number; // e.g. 4.0 to 10.2 (represents 10^-contrastExp)
  starshadeLocked: boolean;
  // Stage 3: Long-Exposure Capture & Discovery
  isExposing: boolean;
  exposureProgress: number; // 0..1
  exposureComplete: boolean;
  planets: ExoplanetDef[];
  discoveredCount: number;
  selectedPlanetId: string | null;
  // Educational Wizards & UI
  tutorialsEnabled: boolean;
  seenWizards: string[];
  activeWizard: WizardCard | null;
  glossaryOpen: boolean;
  muted: boolean;
  // Lifetime / Save
  completedMissions: string[];
  totalDiscoveries: number;
  bestContrastExp: number;
}

export interface SaveData {
  schemaVersion: number;
  completedMissions: string[];
  totalDiscoveries: number;
  bestContrastExp: number;
  tutorialsEnabled: boolean;
  muted: boolean;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    missionIndex: number;
    stage: OpticalStage;
    wavefrontErrorNm: number;
    strehlRatio: number;
    contrastExp: number;
    alignmentOffsetM: number;
    exposureProgress: number;
    discoveredCount: number;
    totalPlanets: number;
    activeWizardId: string | null;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  autoAlign(): void;
  dismissWizard(): void;
  startMission(index?: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
