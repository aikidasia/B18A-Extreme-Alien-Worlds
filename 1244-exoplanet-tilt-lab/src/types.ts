export type ScreenState = 'title' | 'tutorial' | 'playing';

export type BadgeId =
  | 'temperate_haven'
  | 'equatorial_ice'
  | 'polar_summer'
  | 'moon_stabilized'
  | 'ring_shade'
  | 'flare_survivor';

export type ConceptId =
  | 'obliquity'
  | 'eccentricity'
  | 'ocean_buffer'
  | 'ring_shadow'
  | 'chaotic_wobble'
  | 'super_storm'
  | 'stellar_flare';

export interface SimParams {
  axialTilt: number;       // 0 to 90 degrees (user target)
  eccentricity: number;    // 0.0 to 0.6
  oceanCapacity: number;   // 0.1 to 1.0
  ringDensity: number;     // 0.0 to 1.0
  hasMoon: boolean;        // Giant Moon stabilizer
  speed: 1 | 2 | 4;        // Simulation speed multiplier
  paused: boolean;
}

export interface StormCell {
  latDeg: number;          // -75 to +75
  lonRad: number;          // 0 to 2*PI
  radius: number;          // relative to planet radius (0.12 - 0.24)
  spin: number;            // radians
  intensity: number;       // 0 to 1
  clockwise: boolean;
}

export interface SimSnapshot {
  orbitalAngle: number;      // radians 0..2*PI (0=Spring, PI/2=N.Summer, PI=Autumn, 3PI/2=N.Winter)
  orbitalDistance: number;   // AU relative to semi-major axis
  orbitalYear: number;       // completed orbits
  dayOfYear: number;         // 1..365
  seasonLabel: string;
  spinAngle: number;         // planet rotation phase
  moonAngle: number;         // moon orbit phase
  effectiveTilt: number;     // axialTilt + chaotic wobble offset (clamped 0..90)
  wobbleOffset: number;      // current wobble degrees
  wobbleActive: boolean;
  bandTemps: number[];       // 36 latitude bands from -90 (South) to +90 (North) in °C
  bandShadows: number[];     // 0..1 ring shadow strength per latitude band
  northPoleTemp: number;     // °C
  equatorTemp: number;       // °C
  southPoleTemp: number;     // °C
  globalAvgTemp: number;     // °C
  habitablePercent: number;  // 0..100
  stabilityScore: number;    // 0..100
  tempGradient: number;      // max pole-equator difference °C
  stormIntensity: number;    // 0..1
  storms: StormCell[];
  flarePhase: 'calm' | 'warning' | 'active';
  flareStrength: number;     // 0..1
  flareCooldown: number;     // seconds until next flare warning
  flaresSurvived: number;
}

export interface BadgeDef {
  id: BadgeId;
  title: string;
  subtitle: string;
  icon: string;
  accent: string;
  summary: string;
  scienceFact: string;
  goalHint: string;
}

export interface ConceptDef {
  id: ConceptId;
  term: string;
  title: string;
  icon: string;
  accent: string;
  plainDefinition: string;
  inGameEffect: string;
  realWorldLink: string;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    badgesUnlocked: number;
    totalBadges: number;
    axialTilt: number;
    effectiveTilt: number;
    eccentricity: number;
    oceanCapacity: number;
    ringDensity: number;
    hasMoon: boolean;
    northPoleTemp: number;
    equatorTemp: number;
    southPoleTemp: number;
    habitablePercent: number;
    stabilityScore: number;
    flarePhase: string;
    stormIntensity: number;
    paused: boolean;
    tutorialStep: number;
    activeConcept: ConceptId | null;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setParams(partial: Partial<SimParams>): void;
  startLab(): void;
  skipTutorial(): void;
  triggerFlare(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
