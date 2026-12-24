export type ClusterType = 'open' | 'globular';

export type GameScreen = 'title' | 'playing' | 'gameover';

export type ClusterPhase = 'scan' | 'turnoff' | 'calibrate' | 'dated';

export type LeftMode = 'radar' | 'sim';

export interface StarNode {
  id: string;
  label: string;
  /** Normalized radar coordinates in [-1, 1] */
  rx: number;
  ry: number;
  /** Surface temperature in Kelvin (3000 - 28000 K) */
  tempK: number;
  /** Luminosity in Solar units (0.04 - 20000 Lsun) */
  lum: number;
  /** Visual radius on radar */
  size: number;
  /** Spectral category */
  spectral: 'O' | 'B' | 'A' | 'F' | 'G' | 'K' | 'M';
  /** Star evolutionary role */
  role: 'main_sequence' | 'turnoff' | 'red_giant' | 'blue_straggler';
  /** Whether player has plotted this star on the H-R diagram */
  plotted: boolean;
}

export interface ClusterData {
  id: string;
  name: string;
  subtitle: string;
  type: ClusterType;
  /** True age in Billions of years (Gyr). E.g. 0.115 = 115 Million years */
  ageGyr: number;
  /** Distance in light-years */
  distanceLy: number;
  /** Approximate total star population */
  starCountLabel: string;
  /** Sky coordinates label */
  coordsLabel: string;
  /** Turnoff temperature (K) and luminosity (Lsun) */
  turnoffTempK: number;
  turnoffLum: number;
  /** Short K-12 astronomy takeaway shown after dating */
  takeaway: string;
  /** Seed for deterministic star generation */
  seed: number;
}

export interface VocabEntry {
  key: string;
  term: string;
  definition: string;
  analogy: string;
}

export interface ConceptWizard {
  id: string;
  tag: string;
  title: string;
  bodyHtml: string;
  fact: string;
  ctaLabel: string;
}

export interface Milestone {
  id: string;
  title: string;
  minRp: number;
  description: string;
}

export interface SimBody {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  mass: number;
  radius: number;
  color: string;
  tag: 'binaryA' | 'binaryB' | 'intruder' | 'core';
  trail: Array<{ x: number; y: number }>;
}

export interface SaveData {
  schemaVersion: number;
  researchPoints: number;
  datedClusterIds: string[];
  bestAccuracyByCluster: Record<string, number>;
  seenWizards: string[];
  simExchangesWitnessed: number;
  currentClusterId: string;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    player: {
      rank: string;
      datedCount: number;
      currentClusterId: string;
      phase: ClusterPhase;
      leftMode: LeftMode;
      plottedCount: number;
      totalStars: number;
      turnoffFound: boolean;
      estimatedAgeGyr: number;
      simExchanges: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectCluster(clusterId: string): void;
  plotAllStars(): void;
  pickTurnoffStar(): void;
  setAgeGyr(ageGyr: number): void;
  lockAge(): void;
  openSimMode(preset?: 'globular' | 'open'): void;
  launchIntruder(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
