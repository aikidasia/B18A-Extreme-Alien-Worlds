export type PlanetType =
  | 'rocky'
  | 'super-earth'
  | 'sub-neptune'
  | 'ice-giant'
  | 'gas-giant';

export type ArchitectureClass =
  | 'peas-in-a-pod'
  | 'wide-giant-shielded'
  | 'hybrid-giant';

export type GameScreen = 'title' | 'playing' | 'gameover';
export type GameMode = 'tutorial' | 'chart' | 'compare' | 'builder';
export type ScaleMode = 'log' | 'linear';

export interface PlanetData {
  id: string;
  name: string;
  /** Semi-major axis in Astronomical Units (AU) */
  distanceAU: number;
  /** Mass in Earth masses (M⊕) */
  massEarth: number;
  /** Radius in Earth radii (R⊕) */
  radiusEarth: number;
  /** Orbital period in Earth days */
  periodDays: number;
  type: PlanetType;
  /** Initial orbital phase in radians */
  phase: number;
  /** Optional short K-12 fun fact */
  fact: string;
}

export interface ArchitectureMetrics {
  /** 0-100: how similar in mass/size the planets are */
  massUniformity: number;
  /** 0-100: how evenly spaced the logarithmic orbital gaps are */
  spacingRegularity: number;
  /** Whether a massive outer planet (>50 M⊕ beyond 0.5 AU) shields/shapes the system */
  hasOuterGiant: boolean;
  /** 0-100 overall peas-in-a-pod score */
  peasInAPodScore: number;
  /** Number of planets orbiting inside Mercury's orbit (0.39 AU) */
  insideMercuryCount: number;
  /** Detected near-integer resonance pairs like "3:2" */
  resonances: string[];
}

export interface StarSystemData {
  id: string;
  name: string;
  starType: string;
  starColor: string;
  starMassSolar: number;
  distanceLightYears: number;
  archetype: ArchitectureClass;
  archetypeLabel: string;
  tagline: string;
  summary: string;
  diskMassNote: string;
  conceptTrigger?: string;
  isPractice?: boolean;
  isSolarReference?: boolean;
  planets: PlanetData[];
  metrics: ArchitectureMetrics;
}

export interface ConceptEntry {
  id: string;
  title: string;
  badge: string;
  plainDefinition: string;
  realWorldLink: string;
  quickTip: string;
}

export interface BuilderPlanet {
  id: string;
  name: string;
  distanceAU: number;
  massEarth: number;
  radiusEarth: number;
  type: PlanetType;
  angle: number;
  angularSpeed: number;
  /** Runtime destabilization visuals */
  perturbation: number;
  collided: boolean;
}

export interface PairStability {
  innerIndex: number;
  outerIndex: number;
  mutualHillDelta: number;
  periodRatio: number;
  resonanceLabel: string | null;
  status: 'stable' | 'tight' | 'unstable';
}

export interface StabilityReport {
  overall: 'empty' | 'stable' | 'caution' | 'unstable';
  score: number;
  diskMassUsed: number;
  diskMassBudget: number;
  metrics: ArchitectureMetrics;
  pairs: PairStability[];
  headline: string;
  advice: string;
}

export interface BuilderContract {
  id: string;
  title: string;
  description: string;
  hint: string;
  reward: number;
  check: (planets: BuilderPlanet[], report: StabilityReport) => boolean;
}

export interface TutorialStep {
  stepIndex: number;
  title: string;
  body: string;
  actionPrompt: string;
  conceptId?: string;
  targetHighlight?: 'mercury' | 'planet' | 'scale' | 'compare' | 'builder';
}

export interface SaveData {
  schemaVersion: number;
  score: number;
  tutorialCompleted: boolean;
  classifiedSystems: Record<string, boolean>;
  unlockedConcepts: string[];
  completedContracts: string[];
  inspectedSystems: string[];
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    mode: GameMode;
    score: number;
    lives: number;
    player: {
      rank: string;
      classifiedCount: number;
      contractsCompleted: number;
      conceptsUnlocked: number;
    };
    scaleMode: ScaleMode;
    compareA: string;
    compareB: string;
    tutorialStep: number;
    builderDiskMass: number;
    builderPlanetCount: number;
    builderStability: string;
    muted: boolean;
    activeModal: string | null;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setMode(mode: GameMode): void;
  startMission(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
