export type GameScreen = 'title' | 'playing' | 'gameover' | 'victory';

export type ZonePhase = 'temperate' | 'warm' | 'moist_greenhouse' | 'runaway' | 'cool';

export interface SolarEjection {
  id: number;
  /** Normalized progress from star (0) to planet (1) and beyond */
  progress: number;
  speed: number;
  strength: number;
  state: 'incoming' | 'deflected' | 'impacted';
  resolvedTimer: number;
}

export interface ShockwaveRing {
  id: number;
  kind: 'resonant' | 'magnetic';
  radiusNorm: number; // 0 -> 1
  alpha: number;
}

export interface FloatingCallout {
  id: number;
  text: string;
  color: string;
  age: number;
}

export interface ClimateState {
  screen: GameScreen;
  /** Stellar age in billions of years (4.50 Gyr to 10.00 Gyr) */
  ageGyr: number;
  /** Relative stellar luminosity in solar units (L_sun) */
  luminosity: number;
  /** Habitable zone boundaries in AU */
  hzInnerRunawayAU: number;
  hzMoistEdgeAU: number;
  hzOptimalAU: number;
  hzOuterAU: number;
  /** Kepler-452b orbital distance in AU */
  planetOrbitAU: number;

  /** Player-adjustable climate controls */
  albedoPct: number;        // 20..75 (%)
  vaporRetentionPct: number; // 20..90 (%)

  /** Planetary systems */
  radiators: number;        // 0..5 deployed
  maxRadiators: number;
  radiatorOverdrive: boolean;
  energy: number;           // 0..100
  maxEnergy: number;

  /** Active shields */
  magneticTimer: number;    // >0 when active
  magneticCooldown: number;
  resonantCharge: number;   // 0..100
  resonantActiveTimer: number; // >0 while golden shockwave deflects CMEs

  /** Derived thermal & ocean telemetry */
  incomingHeat: number;     // normalized thermal load
  coolingPower: number;     // normalized cooling capacity
  balanceDelta: number;     // positive = heating, negative = cooling
  surfaceTempK: number;     // Kelvin
  surfaceTempC: number;     // Celsius
  vaporLayer: number;       // 0..1 upper-atmosphere moisture density
  oceanPct: number;         // 0..100% remaining ocean lifespan
  zonePhase: ZonePhase;

  /** Time controls */
  paused: boolean;
  speedMultiplier: 1 | 2;
  modalPaused: boolean;

  /** Events & scoring */
  cmes: SolarEjection[];
  shockwaves: ShockwaveRing[];
  cmeSpawnTimer: number;
  cmesDeflected: number;
  cmesHit: number;
  peakTempC: number;
  score: number;
  milestonesReached: number[];
  seenConcepts: string[];
  tutorialComplete: boolean;
  tutorialStep: number;
  alertText: string;
  alertKind: 'warning' | 'info';
  alertTimer: number;
  elapsedSimSeconds: number;
}

export interface ConceptCard {
  id: string;
  badge: string;
  title: string;
  plainDefinition: string;
  howItWorks: string;
  realWorldConnection: string;
}

export interface TutorialStep {
  title: string;
  badge: string;
  body: string;
  tip: string;
}

export interface SaveData {
  schemaVersion: number;
  bestScore: number;
  bestOceanPct: number;
  bestAgeGyr: number;
  completedRuns: number;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    ageGyr: number;
    luminosity: number;
    oceanPct: number;
    surfaceTempC: number;
    radiators: number;
    cmesDeflected: number;
    paused: boolean;
    player: {
      albedoPct: number;
      vaporRetentionPct: number;
      energy: number;
      resonantCharge: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  triggerAction(action: 'start' | 'step' | 'radiator' | 'overdrive' | 'magnetic' | 'resonant' | 'dismissModal'): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
