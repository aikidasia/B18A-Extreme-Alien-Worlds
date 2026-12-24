export type ScreenState = 'title' | 'playing' | 'sector_complete' | 'gameover';

export type SignalCategory = 'earth' | 'natural' | 'technosignature';

export type SignalSubtype =
  | 'cell_tower'
  | 'gps_satellite'
  | 'pulsar'
  | 'hydroxyl_maser'
  | 'technosignature'
  | 'drifting_satellite';

export interface ActiveSignal {
  id: string;
  subtype: SignalSubtype;
  category: SignalCategory;
  label: string;
  /** Base normalized frequency in [0, 1] across the 500 kHz band */
  baseFreq: number;
  /** Current normalized frequency in [0, 1] */
  currentFreq: number;
  /** Drift rate in normalized units per second (0 = stationary vertical line) */
  driftPerSec: number;
  /** Subtle planetary orbital curve amplitude (normalized units) */
  curveAmp: number;
  curveSpeed: number;
  /** Visual bandwidth in normalized units (0.002 = razor thin 1-Hz style, 0.08+ = broadband) */
  bandwidth: number;
  /** Signal amplitude before noise [0.25 .. 1.0] */
  strength: number;
  /** Optional pulse period in seconds (for pulsars / GPS beacons); 0 = continuous */
  pulsePeriod: number;
  pulseDuty: number;
  phase: number;
  age: number;
  /** True if this signal is a real deep-space source that vanishes when pointing OFF-SOURCE */
  vanishesOffSource: boolean;
  /** Whether the player has already run Multi-Beam verification on this signal */
  beamVerified: boolean;
  /** Whether the player has already classified this signal */
  classified: boolean;
  classifiedCorrectly?: boolean;
  classifiedAs?: SignalCategory;
  /** Optional tutorial marker */
  tutorialTag?: 'earth_demo' | 'techno_demo';
}

export interface SectorDef {
  id: number;
  name: string;
  starSystem: string;
  distanceLy: string;
  baseMhz: number;
  spanKhz: number;
  description: string;
  targetDiscoveries: number;
  maxActiveSignals: number;
  baseNoise: number;
  stormIntervalSec: number;
  stormDurationSec: number;
  allowPulsars: boolean;
  allowMasers: boolean;
  allowStorms: boolean;
  allowMultiBeam: boolean;
  minReputation: number;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  shortTag: string;
  color: string;
  plainDefinition: string;
  howToSpot: string;
  realWorldNote: string;
}

export interface ConceptPopup {
  id: string;
  title: string;
  badge: string;
  badgeColor: string;
  summary: string;
  tip: string;
  glossaryId?: string;
}

export interface TutorialStep {
  id: number;
  title: string;
  instruction: string;
  hint: string;
  targetControl?: string;
}

export interface TelemetryReadout {
  reticleFreqMhz: number;
  lockedSignal: ActiveSignal | null;
  snrDb: number;
  bandwidthHz: number;
  driftHzPerSec: number;
  signalStrengthPct: number;
  inEarthBand: boolean;
  inMaserBand: boolean;
}

export interface ClassificationResult {
  correct: boolean;
  signal: ActiveSignal;
  chosen: SignalCategory;
  reputationDelta: number;
  explanation: string;
  sectorCleared: boolean;
  rankUpTitle: string | null;
}

export interface PersistentSave {
  schemaVersion: number;
  bestReputation: number;
  highestSector: number;
  totalPublished: number;
  tutorialCompleted: boolean;
  seenPopups: string[];
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  sectorIndex: number;
  sectorName: string;
  rankTitle: string;
  discoveries: number;
  targetDiscoveries: number;
  snrDb: number;
  stormActive: boolean;
  averagingOn: boolean;
  earthFilterOn: boolean;
  maserFilterOn: boolean;
  tutorialActive: boolean;
  tutorialStep: number;
  player: {
    reticleFreq: number;
    zoom: number;
    lockedSignalId: string | null;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(skipTutorial?: boolean): void;
  selectSignalAt(normFreq: number): void;
  classifySelected(category: SignalCategory): ClassificationResult | null;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
