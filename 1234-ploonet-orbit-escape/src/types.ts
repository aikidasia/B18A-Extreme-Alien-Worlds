export type ScreenState = 'title' | 'playing' | 'gameover' | 'victory';

export type MoonStatus = 'bound' | 'escaping' | 'stabilizing' | 'ploonet' | 'lost';

export interface Vec2 {
  x: number;
  y: number;
}

export interface OrbitalElements {
  semiMajorAxis: number; // world units
  eccentricity: number;
  apoapsis: number;
  periapsis: number;
  distanceToStar: number;
  distanceToGiant: number;
  hillRatio: number; // distanceToGiant / hillRadius
  isBoundToStar: boolean;
}

export interface MoonState {
  id: string;
  name: string;
  textureKey: 'moon_ice' | 'moon_volcanic';
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  status: MoonStatus;
  lockTimer: number;
  lockRequired: number;
  trail: Vec2[];
  elements: OrbitalElements;
  escapedOnce: boolean;
  flybyBoosted: boolean;
  debrisShedCooldown: number;
  lostReason?: string;
}

export interface GiantPlanetState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  mass: number;
  orbitRadius: number;
  minOrbitRadius: number;
  migrationRate: number; // inward units/sec
  angle: number;
  angularSpeed: number;
  hillRadius: number;
  rocheRadius: number;
  visualRadius: number;
}

export interface NeighborPlanetState {
  enabled: boolean;
  name: string;
  x: number;
  y: number;
  mass: number;
  orbitRadius: number;
  angle: number;
  angularSpeed: number;
  assistRadius: number;
  visualRadius: number;
}

export interface DebrisParticle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  shepherded: boolean;
  ringOrbitRadius: number;
  ringAngle: number;
  ringHost: 'giant' | 'star';
  size: number;
  rotation: number;
}

export interface SolarFlareState {
  enabled: boolean;
  nextFlareIn: number;
  interval: number;
  warningTimer: number; // >0 means warning active before pulse
  waveRadius: number; // >0 means expanding wave active
  maxWaveRadius: number;
  sensorsOffline: boolean;
  offlineTimer: number;
}

export interface TutorialStep {
  id: string;
  tag: string;
  message: string;
  trigger: 'start' | 'escaped' | 'burned' | 'stabilizing';
}

export interface ScenarioConfig {
  id: number;
  name: string;
  shortTag: string;
  goalText: string;
  starMass: number;
  giantMass: number;
  giantStartRadius: number;
  giantMinRadius: number;
  giantMigrationRate: number;
  giantStartAngle: number;
  targetMinRadius: number;
  targetMaxRadius: number;
  targetMaxEccentricity: number;
  fuelBudget: number;
  moons: Array<{
    id: string;
    name: string;
    textureKey: 'moon_ice' | 'moon_volcanic';
    orbitAroundGiant: number;
    angleOffset: number;
    lockRequired: number;
  }>;
  neighbor?: {
    name: string;
    mass: number;
    orbitRadius: number;
    startAngle: number;
    assistRadius: number;
  };
  debrisEnabled: boolean;
  initialDebrisCount: number;
  targetRingsBonus: number;
  solarFlareInterval: number; // 0 = disabled
  conceptsToIntroduce: string[];
  tutorialSteps?: TutorialStep[];
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  completedScenarios: number[];
  seenConcepts: string[];
  selectedScenario: number;
}

export type PuzzleKind = 'frequency' | 'nodes' | 'antenna';

export interface SimSnapshot {
  screen: ScreenState;
  scenarioIndex: number;
  scenarioName: string;
  score: number;
  lives: number;
  fuel: number;
  maxFuel: number;
  ploonetsSaved: number;
  totalMoons: number;
  ringsShepherded: number;
  flybysCompleted: number;
  puzzlesSolved: number;
  sensorsOffline: boolean;
  timeWarp: number;
  paused: boolean;
  selectedMoonId: string;
  player: { x: number; y: number; vx: number; vy: number; status: MoonStatus } | null;
}

export interface GameHandle {
  state: SimSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startScenario(index: number): void;
  applyBurn(dvx: number, dvy: number): void;
  shepherdRings(): number;
  solveDiagnosticPuzzle(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
