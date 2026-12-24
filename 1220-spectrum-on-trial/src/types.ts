export type GasId = 'O2' | 'O3' | 'CH4' | 'H2O' | 'CO2' | 'CO' | 'SO2';

export type VerdictId =
  | 'certify_life'
  | 'abiotic_false_positive'
  | 'inconclusive';

export type CrossExamId = 'uv' | 'volcanism' | 'disequilibrium';

export type ScreenState = 'title' | 'playing' | 'summary' | 'gameover';

export type InstrumentMode = 'jwst' | 'hwo';

export interface GasBand {
  /** Center wavelength in microns (um) */
  centerUm: number;
  /** Intrinsic full-width half-max in microns */
  widthUm: number;
  /** Relative band strength 0..1 */
  strength: number;
  /** Short label for peak callouts */
  note: string;
}

export interface GasDefinition {
  id: GasId;
  formula: string;
  name: string;
  color: string;
  glow: string;
  shortRole: string;
  plainDefinition: string;
  bands: GasBand[];
}

export interface GlossaryEntry {
  id: string;
  term: string;
  category: 'Spectroscopy' | 'Biosignatures' | 'False Positives' | 'Observatories';
  shortTag: string;
  plainDefinition: string;
  realWorldNote: string;
}

export interface ConceptPopup {
  id: string;
  glossaryIds: string[];
  badge: string;
  title: string;
  body: string[];
  takeaway: string;
  buttonLabel: string;
}

export interface CrossExamFinding {
  id: CrossExamId;
  title: string;
  status: 'clear' | 'warning' | 'danger' | 'ambiguous';
  badge: string;
  summary: string;
  detail: string;
  highlightGases: GasId[];
  unlocksConceptId?: string;
}

export interface ReasoningOption {
  id: string;
  verdict: VerdictId;
  label: string;
  isCorrect: boolean;
}

export interface CaseDefinition {
  id: string;
  caseNumber: number;
  isTutorial?: boolean;
  planetName: string;
  starName: string;
  starType: string;
  starBadgeColor: string;
  spriteCol: number;
  spriteRow: number;
  subtitle: string;
  briefing: string;
  uvFluxPercent: number;
  uvLabel: string;
  uvStatus: 'calm' | 'moderate' | 'extreme';
  contextCards: { label: string; value: string; tone?: 'neutral' | 'good' | 'warn' | 'danger' }[];
  /** Gas abundances 0..1 used to synthesize transmission spectrum */
  abundances: Partial<Record<GasId, number>>;
  /** Extra haze/cloud flattening factor (0 = crystal clear, 0.7 = heavy photochemical haze) */
  hazeLevel: number;
  /** Noise amplitude in ppm for JWST vs HWO */
  jwstNoisePpm: number;
  hwoNoisePpm: number;
  /** Whether JWST blurs overlapping bands heavily until HWO is enabled */
  requiresHwo: boolean;
  /** Optional zoom window in microns when HWO Zoom is toggled */
  zoomRangeUm: [number, number];
  /** Concept pop-up triggered automatically when opening this case */
  introConceptId?: string;
  /** Cross-examination forensic results */
  crossExam: Record<CrossExamId, CrossExamFinding>;
  /** Expected verdict & reasoning */
  correctVerdict: VerdictId;
  reasoningOptions: ReasoningOption[];
  debriefCorrect: string;
  debriefWrong: string;
  realWorldConnection: string;
}

export interface CaseOutcome {
  caseId: string;
  verdict: VerdictId;
  correct: boolean;
  scoreEarned: number;
}

export interface SaveData {
  schemaVersion: number;
  currentCaseIndex: number;
  reputation: number;
  score: number;
  hwoUnlocked: boolean;
  unlockedGlossaryIds: string[];
  seenConceptIds: string[];
  completedCases: CaseOutcome[];
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    reputation: number;
    lives: number;
    caseIndex: number;
    caseId: string;
    instrumentMode: InstrumentMode;
    hwoUnlocked: boolean;
    tutorialStep: number;
    activeGases: GasId[];
    completedExams: CrossExamId[];
    selectedVerdict: VerdictId | null;
    selectedReasonId: string | null;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  jumpToCase(index: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
