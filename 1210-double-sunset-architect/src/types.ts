export type ScreenState = 'title' | 'playing' | 'gameover';

export type PlanetKind = 'rocky' | 'gas' | 'ice';

export type OrbitZone = 'p-type' | 's-type-a' | 's-type-b' | 'chaotic';

export type PresetId = 'kepler16' | 'wide_binary' | 'unequal_pair';

export type ToolId = 'habitable_zone' | 'spectrometer' | 'separation_slider';

export type ConceptId =
  | 'barycenter'
  | 'p_type'
  | 's_type'
  | 'chaotic_zone'
  | 'eclipsing_binary'
  | 'light_curve'
  | 'habitable_zone'
  | 'kepler_16b';

export interface PlanetTemplate {
  kind: PlanetKind;
  name: string;
  shortName: string;
  subtitle: string;
  radiusPx: number;
  baseColor: string;
  accentColor: string;
  ringColor?: string;
  albedo: number; // 0..1 reflectivity
  thermalInertia: number; // how slowly temperature changes
  rpPerSecond: number;
  idealTempMinK: number;
  idealTempMaxK: number;
  description: string;
}

export interface StarSpec {
  id: 'A' | 'B';
  name: string;
  mass: number; // solar masses
  luminosity: number; // solar luminosities
  radiusPx: number;
  colorCore: string;
  colorMid: string;
  colorGlow: string;
  tempK: number;
}

export interface BinaryPreset {
  id: PresetId;
  name: string;
  shortName: string;
  subtitle: string;
  unlockCost: number;
  separationAU: number; // distance between stars in AU
  minSepAU: number;
  maxSepAU: number;
  starA: StarSpec;
  starB: StarSpec;
  worldScalePxPerAU: number; // visual scale
  fact: string;
}

export interface ToolUnlock {
  id: ToolId;
  name: string;
  cost: number;
  description: string;
  realWorldNote: string;
}

export interface StarState {
  spec: StarSpec;
  x: number; // AU
  y: number; // AU
  orbitRadius: number; // AU
  angle: number; // rad
}

export interface PlanetTrailPoint {
  x: number;
  y: number;
}

export interface Planet {
  id: number;
  name: string;
  kind: PlanetKind;
  zone: OrbitZone;
  hostStar?: 'A' | 'B';
  // Position & velocity in AU and AU/sim-sec
  x: number;
  y: number;
  vx: number;
  vy: number;
  // Analytical orbit parameters for stable P-type / S-type
  orbitRadius: number; // AU around barycenter or host star
  orbitAngle: number; // rad
  angularSpeed: number; // rad/s
  eccentricity: number;
  // Stability & thermal state
  stability: number; // 0..100
  chaoticTimer: number; // seconds spent destabilizing
  ejected: boolean;
  ejectReason?: string;
  tempK: number; // live surface equilibrium temp in Kelvin
  inHabitableZone: boolean;
  orbitalPeriodDays: number;
  ageSeconds: number;
  rpEarned: number;
  trail: PlanetTrailPoint[];
  tempHistory: number[];
  heatWavePulse: number; // 0..1 visual pulse when near star alignment
  warningFlash: number; // 0..1 red warning pulse
}

export interface TelemetryPoint {
  time: number;
  flux: number; // normalized 0..1.05 total binary brightness seen from telescope
  eclipseActive: boolean;
  selectedTempK: number;
}

export interface VisualEffect {
  id: number;
  kind: 'ripple' | 'heatwave' | 'rp_float' | 'warning_burst' | 'eclipse_wave';
  x: number; // AU
  y: number; // AU
  age: number;
  duration: number;
  color: string;
  label?: string;
  maxRadiusAU?: number;
}

export interface PlacementPreview {
  active: boolean;
  worldX: number; // AU
  worldY: number; // AU
  kind: PlanetKind;
  zone: OrbitZone;
  orbitRadiusAU: number;
  hostStar?: 'A' | 'B';
  estTempK: number;
  inHabitableZone: boolean;
}

export interface SaveData {
  schemaVersion: number;
  researchPoints: number;
  stellarData: number;
  unlockedPresets: PresetId[];
  unlockedTools: ToolId[];
  discoveredConcepts: ConceptId[];
  tutorialCompleted: boolean;
  totalPlanetsPlaced: number;
  totalEclipsesObserved: number;
  totalEjections: number;
  bestStableCount: number;
  muted: boolean;
}

export interface TutorialStep {
  id: number;
  title: string;
  body: string;
  actionHint: string;
  highlightSelector?: string;
  requirePlanetPlaced?: boolean;
}

export interface ConceptEntry {
  id: ConceptId;
  title: string;
  tag: string;
  summary: string;
  plainExplanation: string;
  realWorldLink: string;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    researchPoints: number;
    stellarData: number;
    lives: number;
    preset: PresetId;
    speed: number;
    paused: boolean;
    planetCount: number;
    stableCount: number;
    chaoticCount: number;
    eclipseActive: boolean;
    tutorialStep: number;
    tutorialCompleted: boolean;
    player: { x: number; y: number; selectedPlanetId: number | null };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(): void;
  placePlanetAt(xAU: number, yAU: number, kind?: PlanetKind): number | null;
  setPreset(id: PresetId): void;
  setSpeed(speed: number): void;
  openFieldGuide(open: boolean): void;
  skipTutorial(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
