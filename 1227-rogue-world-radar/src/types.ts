export type SectorId = 'trapezium_core' | 'molecular_edge' | 'protostellar_disks';

export type OriginHypothesis = 'fragmentation' | 'scattering';

export type InstrumentId = 'spectroscopic_filter' | 'heat_map' | 'trajectory_tracer';

export type PopupConceptId =
  | 'dust_distortion'
  | 'anomaly_bonus'
  | 'publish_ready'
  | 'instrument_filter'
  | 'instrument_heatmap'
  | 'instrument_tracer';

export interface GasReading {
  name: string;
  formula: string;
  percent: number;
  color: string;
  isRareAnomaly?: boolean;
}

export interface BinaryPairData {
  id: string;
  designation: string;
  sectorId: SectorId;
  /** Normalized position in sector world space (0..1) */
  nx: number;
  ny: number;
  /** Target infrared wavelength in micrometers (1.2 - 4.8) */
  targetWavelength: number;
  /** Visual orbital pixel separation on radar */
  visualRadius: number;
  /** Primary & secondary masses in Jupiter masses */
  massPrimaryMj: number;
  massSecondaryMj: number;
  /** Physical binary separation in Astronomical Units (AU) */
  separationAU: number;
  /** Orbital eccentricity (0.05 = circular, 0.7+ = very stretched) */
  eccentricity: number;
  /** Metallicity / heavy-element richness label */
  metallicityNote: string;
  /** Atmospheric chemical breakdown */
  gases: GasReading[];
  /** Optional rare volatile gas anomaly */
  anomalyName?: string;
  anomalyBonus: number;
  /** True if faint until Stellar Nursery Heat Map is toggled or probe is very close */
  isFaintThermal?: boolean;
  /** Ground-truth scientific origin */
  origin: OriginHypothesis;
  /** Plain-language explanation shown after classification */
  explanation: string;
  /** Base Research Data reward */
  baseReward: number;
}

export interface SectorConfig {
  id: SectorId;
  name: string;
  subtitle: string;
  description: string;
  paperTitle?: string;
  unlockCost: number;
  dustCount: number;
  dustSpeed: number;
  tintHex: number;
}

export interface InstrumentConfig {
  id: InstrumentId;
  name: string;
  shortLabel: string;
  cost: number;
  description: string;
  popupId: PopupConceptId;
}

export interface VocabEntry {
  term: string;
  definition: string;
}

export interface SaveState {
  schemaVersion: number;
  researchData: number;
  totalScore: number;
  currentSector: SectorId;
  unlockedSectors: SectorId[];
  analyzedPairIds: string[];
  unlockedInstruments: InstrumentId[];
  activeInstruments: Record<InstrumentId, boolean>;
  seenPopups: PopupConceptId[];
  tutorialStep: number;
  tutorialComplete: boolean;
}

export interface CalibrationSnapshot {
  pair: BinaryPairData | null;
  receiverWavelength: number;
  lockProgress: number;
  inDust: boolean;
  alignmentQuality: number;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    researchData: number;
    sector: SectorId;
    analyzedCount: number;
    totalPairs: number;
    inDust: boolean;
    activeModal: string | null;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  openSpectralForPair?(pairId: string): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
