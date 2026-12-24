export type ScreenMode = 'title' | 'playing' | 'gameover';

export type ConceptId =
  | 'interferometry'
  | 'annular_gaps'
  | 'spiral_waves'
  | 'moon_disks'
  | 'dust_storms';

export interface TargetGap {
  /** Normalized radius in disk [0.16..0.88] */
  radiusNorm: number;
  /** Target half-width in normalized disk units */
  halfWidth: number;
  /** Target depth [0.55..0.96] */
  depth: number;
  /** Suggested AU label */
  auLabel: string;
}

export interface MissionConfig {
  id: string;
  order: number;
  category: 'STARTER DISK' | 'MYSTERY CHALLENGE' | 'STORM CHALLENGE';
  name: string;
  starName: string;
  distanceLy: number;
  maxAu: number;
  maxPlanets: number;
  targetMatchPercent: number;
  requireCpdPercent?: number;
  hasDustStorm: boolean;
  stormHoldSeconds?: number;
  showTargetOverlayByDefault: boolean;
  objectiveText: string;
  briefing: string;
  targetGaps: TargetGap[];
  unlockConcept?: ConceptId;
  paperId: string;
  quizId: string;
}

export interface Protoplanet {
  id: number;
  name: string;
  /** Normalized radius within disk [0.14..0.90] */
  radiusNorm: number;
  /** Orbital angle in radians */
  angle: number;
  /** Mass in Jupiter masses [0.2..10.0] */
  massMj: number;
  /** Accumulated dust -> Circumplanetary Moon-Disk progress [0..1] */
  cpdProgress: number;
  /** Angular velocity (rad/s) */
  omega: number;
  /** Visual moonlet phase */
  moonPhase: number;
  /** Age in seconds */
  age: number;
  /** Whether gap clear chime has already played */
  clearedChimePlayed: boolean;
}

export interface DustParticle {
  /** Normalized radius [0.10..0.96] */
  r: number;
  /** Home/base radius before slight perturbation */
  baseR: number;
  /** Angle in radians */
  theta: number;
  /** Size in px */
  size: number;
  /** Intrinsic thermal brightness [0.4..1.0] */
  brightness: number;
  /** Slight radial jitter */
  driftPhase: number;
}

export interface ConceptEntry {
  id: ConceptId;
  tag: string;
  title: string;
  plainEnglish: string;
  summary: string;
  realWorldAlma: string;
}

export interface QuizQuestion {
  id: string;
  missionId: string;
  title: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ResearchPaper {
  id: string;
  number: string;
  title: string;
  journalLine: string;
  unlockRequirement: string;
  abstractText: string;
  realWorldLink: string;
}

export interface SaveData {
  schemaVersion: number;
  completedMissions: string[];
  bestMatchByMission: Record<string, number>;
  unlockedPapers: string[];
  passedQuizzes: string[];
  seenConcepts: ConceptId[];
  tutorialCompleted: boolean;
  researchPoints: number;
}

export interface GameStateSnapshot {
  screen: ScreenMode;
  score: number;
  lives: number;
  player: {
    missionId: string;
    selectedPlanetId: number | null;
    protoplanetCount: number;
  };
  missionId: string;
  matchPercent: number;
  maxCpdPercent: number;
  stormActive: boolean;
  stormHoldProgress: number;
  papersUnlocked: number;
  quizzesPassed: number;
  tutorialStep: number;
  paused: boolean;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(missionId: string): void;
  placeProtoplanet(radiusNorm: number, angleRad?: number, massMj?: number): number | null;
  setSelectedMass(massMj: number): void;
  skipTutorial(): void;
  openQuiz(): void;
  openPapers(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
