export type WavelengthFilter = 'hubble' | 'nircam' | 'miri';

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface HotspotConfig {
  id: string;
  name: string;
  subtitle: string;
  /** Normalized coordinates [0..1] on the 16:9 nebula canvas */
  nx: number;
  ny: number;
  /** Minimum simulated years required to uncover this knot (0 = immediately reachable in right IR filter) */
  minYearsToReveal: number;
  /** Filters where this protostar signature is visible once exposed by time-lapse */
  visibleInFilters: WavelengthFilter[];
  /** Hint shown if player probes this site in Hubble Visible or before enough time-lapse erosion */
  obscuredHint: string;
  /** Real-world inspired astronomical telemetry */
  densityLabel: string;
  densityValue: number; // log10 molecules/cm^3 for oscilloscope/meter
  temperatureK: number;
  dominantMolecules: string;
  wavelengthPeakUm: number;
  jetAngleDeg: number; // Primary Herbig-Haro bipolar jet angle
  jetColorHex: number;
  discoverySummary: string;
  educationalConceptId?: string;
}

export interface GlossaryEntry {
  id: string;
  term: string;
  pronunciation?: string;
  shortDef: string;
  detailedDef: string;
  realWorldConnection: string;
  category: 'Light & Telescopes' | 'Star Birth' | 'Nebula Physics';
}

export interface ConceptPopup {
  id: string;
  title: string;
  badge: string;
  body: string;
  vocabTerm: string;
  vocabDef: string;
}

export interface ProbeReading {
  siteName: string;
  isProtostar: boolean;
  isNewDiscovery: boolean;
  isObscured: boolean;
  densityLabel: string;
  temperatureK: number;
  dominantMolecules: string;
  wavelengthPeakUm: number;
  statusText: string;
  noteText: string;
  filterUsed: WavelengthFilter;
  yearsElapsed: number;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    filter: WavelengthFilter;
    yearsElapsed: number;
    timeLapsePlaying: boolean;
    discoveredCount: number;
    totalProtostars: number;
    tutorialStep: number;
    tutorialCompleted: boolean;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setFilter(filter: WavelengthFilter): void;
  setYears(years: number): void;
  probeHotspot(id: string): void;
  startGame(): void;
  restartGame(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
