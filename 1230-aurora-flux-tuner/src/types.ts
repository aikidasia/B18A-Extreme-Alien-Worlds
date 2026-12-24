export type ScreenState = 'title' | 'playing' | 'gameover';

export type ConceptId =
  | 'alfven_zone'
  | 'magnetic_flux_tube'
  | 'planetary_dynamo'
  | 'radio_aurora'
  | 'magnetic_anomaly';

export interface ConceptEntry {
  id: ConceptId;
  title: string;
  tag: string;
  plainDefinition: string;
  realWorldConnection: string;
}

export interface ExoplanetSystem {
  id: string;
  index: number;
  name: string;
  starName: string;
  starType: string;
  distanceLy: number;
  starTexture: 'star_red_dwarf' | 'star_blue_subdwarf';
  planetTexture: 'planet_rocky_core' | 'planet_ocean_shield' | 'planet_lava_world';
  starColorHex: number;
  auroraColorHex: number;
  /** Alfvén zone outer radius in stellar radii (R★) */
  alfvenRadius: number;
  /** Target orbital distance in stellar radii (R★) */
  targetOrbit: number;
  orbitTolerance: number;
  /** Minimum dynamo strength (Gauss) to ignite flux tube */
  minDynamoForFlux: number;
  /** Target dynamo strength (Gauss) */
  targetDynamo: number;
  dynamoTolerance: number;
  /** Target radio receiver frequency (MHz) */
  targetFreq: number;
  freqTolerance: number;
  /** Starting slider positions */
  startOrbit: number;
  startDynamo: number;
  startFreq: number;
  /** Base orbital period scale factor (days at 4 R★) */
  basePeriodDays: number;
  /** Whether Magnetic Anomaly Spikes occur */
  hasAnomalies: boolean;
  anomalyIntervalSec: number;
  anomalyDurationSec: number;
  anomalyFreqShift: number;
  anomalyDynamoShift: number;
  /** Star chart normalized position (0..1) */
  mapX: number;
  mapY: number;
  /** K-12 summary copy */
  briefing: string;
  discoverySummary: string;
  realWorldInsight: string;
}

export interface AnomalyState {
  active: boolean;
  timer: number;
  cooldown: number;
  freqDelta: number;
  dynamoDelta: number;
}

export interface SaveData {
  schemaVersion: number;
  unlockedIndex: number;
  verifiedIds: string[];
  seenConcepts: ConceptId[];
  tutorialCompleted: boolean;
  score: number;
}

export interface SimulationState {
  screen: ScreenState;
  systemIndex: number;
  orbitRadius: number;
  dynamoStrength: number;
  receiverFreq: number;
  planetAngle: number;
  insideAlfven: boolean;
  fluxActive: boolean;
  fluxIntensity: number; // 0..1
  signalMatch: number;   // 0..1
  lockProgress: number;  // 0..100
  orbitMatch: number;    // 0..1
  dynamoMatch: number;   // 0..1
  freqMatch: number;     // 0..1
  orbitalPeriodDays: number;
  radioBurstPulse: number; // 0..1 synced to orbital phase
  anomaly: AnomalyState;
  tutorialStep: number; // 0=orbit, 1=dynamo, 2=match, 3=done
  paused: boolean;
  score: number;
  verifiedCount: number;
  totalSystems: number;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    player: {
      systemId: string;
      orbitRadius: number;
      dynamoStrength: number;
      receiverFreq: number;
      lockProgress: number;
      insideAlfven: boolean;
      fluxActive: boolean;
      signalMatch: number;
    };
    verifiedCount: number;
    systemIndex: number;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectSystem(index: number): void;
  setControls(orbit: number, dynamo: number, freq: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
