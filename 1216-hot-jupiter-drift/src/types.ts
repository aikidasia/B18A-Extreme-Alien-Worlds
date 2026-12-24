export type ScreenMode = 'title' | 'playing';

export type PresetId = 'gentle' | 'bowling' | 'custom';

export type PlanetStatus = 'stable' | 'perturbed' | 'scattered' | 'ejected' | 'engulfed';

export type ConceptId =
  | 'frost_line'
  | 'type2_migration'
  | 'kozai_lidov'
  | 'scattering'
  | 'inner_edge_halt';

export interface SimParams {
  viscosity: number; // 0..100 (%)
  binaryEnabled: boolean;
  binaryTiltDeg: number; // 0..85 (degrees)
  speed: 1 | 2 | 4;
  paused: boolean;
  preset: PresetId;
}

export interface TrailPoint {
  x: number; // AU
  y: number; // AU
  alpha: number;
}

export interface RockyPlanet {
  id: string;
  name: string;
  color: string;
  accentColor: string;
  radiusPx: number;
  // Orbital elements (when bound)
  a: number; // Semi-major axis in AU
  e: number; // Eccentricity (0..0.95)
  omega: number; // Argument of pericenter (rad)
  meanAnomaly: number; // rad
  // Cartesian state in AU (also used for hyperbolic ejection)
  x: number;
  y: number;
  vx: number;
  vy: number;
  status: PlanetStatus;
  initialA: number;
  encounterCooldown: number;
  trail: TrailPoint[];
  heat: number; // 0..1 visual glow
}

export interface GasGiant {
  name: string;
  a: number; // AU (starts at 4.6)
  e: number; // 0..0.92
  omega: number; // Argument of pericenter (rad)
  meanAnomaly: number; // rad
  x: number;
  y: number;
  vx: number;
  vy: number;
  haltedAtEdge: boolean;
  crossedFrostLine: boolean;
  isHotJupiter: boolean;
  heat: number; // 0..1 as it roasts near the star
  migrationRate: number; // AU per Myr (for audio/VFX)
  kozaiPhase: number;
  trail: TrailPoint[];
}

export interface BinaryCompanion {
  name: string;
  a: number; // AU (~7.5)
  meanAnomaly: number;
  x: number;
  y: number;
  tiltDeg: number;
  enabled: boolean;
}

export interface ShockwaveVfx {
  x: number; // AU
  y: number; // AU
  age: number;
  maxAge: number;
  color: string;
  maxRadiusPx: number;
}

export interface SparkVfx {
  x: number; // AU
  y: number; // AU
  vx: number; // AU/s
  vy: number; // AU/s
  age: number;
  maxAge: number;
  color: string;
  size: number;
}

export interface TelescopeLogEntry {
  id: number;
  timeMyr: number;
  title: string;
  detail: string;
  kind: 'info' | 'milestone' | 'warning';
}

export interface ConceptPopupData {
  id: ConceptId;
  badge: string;
  title: string;
  summary: string;
  plainTerm: string;
  plainDefinition: string;
  realWorldFact: string;
}

export interface TutorialStep {
  title: string;
  body: string;
  highlightTarget?: string;
  tip: string;
}

export interface SystemClassification {
  label: string;
  subtitle: string;
  tone: 'amber' | 'cyan' | 'crimson' | 'emerald';
}

export interface SimSnapshot {
  timeMyr: number;
  params: SimParams;
  giant: {
    a: number;
    e: number;
    periodYr: number;
    perihelionAu: number;
    zone: string;
    haltedAtEdge: boolean;
    isHotJupiter: boolean;
    heat: number;
  };
  rocky: Array<{
    id: string;
    name: string;
    a: number;
    e: number;
    status: PlanetStatus;
    color: string;
  }>;
  classification: SystemClassification;
  discoveredCount: number;
  totalConcepts: number;
  log: TelescopeLogEntry[];
}

export interface GameHandle {
  state: {
    screen: ScreenMode;
    score: number;
    lives: number;
    timeMyr: number;
    preset: PresetId;
    classification: string;
    giantA: number;
    giantE: number;
    rockyAlive: number;
    rockyEjected: number;
    discoveredConcepts: string[];
    tutorialActive: boolean;
    activeConceptPopup: ConceptId | null;
    paused: boolean;
    muted: boolean;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setPreset(preset: PresetId): void;
  setViscosity(val: number): void;
  setBinary(enabled: boolean, tiltDeg?: number): void;
  reset(): void;
  startGame(): void;
  dismissTutorial(): void;
  dismissPopup(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
