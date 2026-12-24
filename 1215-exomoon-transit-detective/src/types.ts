export type ScreenMode = 'title' | 'playing' | 'debrief' | 'gameover';

export type VerdictType = 'exomoon' | 'starspot' | 'none';

export type ToolMode = 'midpoint' | 'starspot' | 'shoulder';

export interface AnomalyFeature {
  id: string;
  kind: 'starspot' | 'shoulder';
  /** Time offset in hours from Expected Mid-Transit (C = 0) */
  timeHours: number;
  /** Width (sigma) in hours */
  widthHours: number;
  /** Flux change (negative = dip, positive = brightening/bump) */
  depth: number;
  /** Label shown when discovered */
  label: string;
}

export interface EpochData {
  epochIndex: number; // 1-based (1..6)
  /** True O-C shift in minutes (negative = early, positive = late) */
  trueOCMinutes: number;
  /** Moon orbital phase in radians for this epoch (used for orbital visualization) */
  moonPhaseRad: number;
  /** Photometric noise seed */
  noiseSeed: number;
  /** Photometric noise amplitude (in relative flux) */
  noiseLevel: number;
  /** Starspot anomalies and/or exomoon shoulder dips present in this epoch */
  features: AnomalyFeature[];
}

export interface StarSystemCase {
  id: string;
  caseNumber: number;
  name: string;
  sector: string;
  starType: string;
  orbitalPeriodDays: number;
  transitDurationHours: number;
  transitDepth: number; // e.g. 0.012 = 1.2% dip
  correctVerdict: VerdictType;
  hasMoon: boolean;
  moonName?: string;
  moonSizeLabel?: string;
  ttvAmplitudeMin: number;
  ttvPeriodEpochs: number;
  ttvPhaseOffset: number;
  briefing: string;
  debriefSummary: string;
  scienceFact: string;
  conceptPopupId?: string;
  epochs: EpochData[];
  /** Star tint color for orbital viewer */
  starTint: string;
  /** Planet tint color for orbital viewer */
  planetTint: string;
}

export interface ConceptPopup {
  id: string;
  badge: string;
  title: string;
  body: string;
  tip: string;
}

export interface GlossaryEntry {
  term: string;
  shortDef: string;
  example: string;
  accent: 'cyan' | 'amber' | 'emerald';
}

export interface EpochAnalysis {
  /** Marked O-C in minutes (null if not yet marked) */
  markedOCMinutes: number | null;
  /** IDs of masked starspot features */
  maskedFeatureIds: string[];
  /** IDs of tagged shoulder features */
  taggedShoulderIds: string[];
}

export interface CaseResult {
  caseId: string;
  verdict: VerdictType;
  correct: boolean;
  score: number;
  verdictPoints: number;
  timingPoints: number;
  featurePoints: number;
  avgTimingErrorMin: number;
  starspotsFound: number;
  starspotsTotal: number;
  shouldersFound: number;
  shouldersTotal: number;
}

export interface SaveData {
  schemaVersion: number;
  completedCases: Record<string, number>; // caseId -> best score
  totalScore: number;
  seenConcepts: string[];
  tutorialCompleted: boolean;
  muted: boolean;
}

export interface SineFitResult {
  valid: boolean;
  amplitudeMin: number;
  periodEpochs: number;
  phaseRad: number;
  offsetMin: number;
  rSquared: number; // 0..1 goodness of periodic fit
  rmsScatterMin: number;
}

export interface GameHandle {
  state: {
    screen: ScreenMode;
    score: number;
    lives: number;
    caseIndex: number;
    caseId: string;
    epochIndex: number;
    toolMode: ToolMode;
    shoulderZoom: boolean;
    showRefLine: boolean;
    tutorialStep: number;
    rank: string;
    completedCount: number;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectCase(index: number): void;
  selectEpoch(epochIdx: number): void;
  markMidpoint(ocMinutes: number): void;
  submitVerdict(verdict: VerdictType): CaseResult | null;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
