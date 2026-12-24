export type StarId = 'A' | 'B' | 'P';

export type PlanetTypeId = 'terrestrial' | 'superearth' | 'iceworld';

export type ToolId = 'standard' | 'slingshot' | 'solarsail';

export type FlybyRouteId = 'binary' | 'grand';

export type ViewScale = 'binary' | 'system';

export type StabilityZone = 'habitable' | 'safe' | 'unstable';

export type GlossaryKey =
  | 'barycenter'
  | 's_type_orbit'
  | 'habitable_zone'
  | 'stability_limit'
  | 'relativistic_flyby'
  | 'red_dwarf_flare'
  | 'twin_beacons'
  | 'gravity_assist'
  | 'delta_v'
  | 'solar_sail';

export interface StarSpec {
  id: StarId;
  name: string;
  properName: string;
  spectralType: string;
  massSolar: number;
  luminositySolar: number;
  tempK: number;
  colorHex: number;
  colorCss: string;
  habitableInnerAU: number;
  habitableOuterAU: number;
  stabilityLimitAU: number;
  summary: string;
}

export interface PlottedPlanet {
  id: string;
  name: string;
  host: 'A' | 'B';
  planetType: PlanetTypeId;
  semiMajorAU: number;
  eccentricity: number;
  angleRad: number;
  stability: StabilityZone;
  angularSpeed: number;
}

export interface ProbeFlight {
  id: string;
  route: FlybyRouteId;
  tool: ToolId;
  progress: number; // 0..1
  speedC: number;
  deltaV: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  shieldTimer: number;
  disruptedTimer: number;
  visitedStars: StarId[];
  completed: boolean;
  flaresSurvived: number;
}

export interface SolarFlareWave {
  id: string;
  source: StarId;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  speed: number;
  alpha: number;
  active: boolean;
  hitProbeIds: string[];
}

export interface GlossaryTerm {
  key: GlossaryKey;
  title: string;
  plainDefinition: string;
  realWorldNote: string;
}

export interface MissionDef {
  id: string;
  title: string;
  description: string;
  xpReward: number;
}

export interface MasterySaveData {
  schemaVersion: number;
  xp: number;
  completedMissions: string[];
  discoveredTerms: GlossaryKey[];
  planetsPlottedCount: number;
  flybysCompletedCount: number;
  flaresShieldedCount: number;
  skyViewsOpenedCount: number;
  tutorialDone: boolean;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  lives: number;
  xp: number;
  rank: string;
  year: number;
  viewScale: ViewScale;
  timeScale: number;
  planetsCount: number;
  activeProbes: number;
  activeFlares: number;
  completedMissions: string[];
  player: {
    hostStar: 'A' | 'B';
    radiusAU: number;
    eccentricity: number;
    stability: StabilityZone;
    selectedTool: ToolId;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  deployDraftPlanet(): boolean;
  launchCurrentProbe(): boolean;
  openSkyView(): void;
  triggerFlare(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
