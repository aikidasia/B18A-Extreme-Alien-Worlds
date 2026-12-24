export type GameScreen = 'title' | 'playing' | 'gameover';

export type InstrumentTab = 'phase' | 'silicate' | 'spectrometer';

export interface TutorialStep {
  title: string;
  body: string;
  callout: string;
}

export interface PopupLesson {
  badge: string;
  title: string;
  body: string;
  analogy: string;
}

export interface GlossaryEntry {
  term: string;
  definition: string;
}

export interface MissionTask {
  id: string;
  tab: InstrumentTab;
  prompt: string;
  targetLongitude: number; // degrees East (0..60)
  targetWindKmh: number; // 4000..10500
  targetAltitudeKm: number; // 15..115
  targetSpec: [number, number, number]; // [2.4um, 4.5um, 8.0um] in 10..100
  baseTempC: number;
  allowSurge?: boolean;
}

export interface StageConfig {
  index: number;
  name: string;
  unlockedTabs: InstrumentTab[];
  lesson: PopupLesson;
  tasks: MissionTask[];
}

export interface ThermalSurgeState {
  active: boolean;
  timeRemaining: number;
  maxDuration: number;
  shiftDeltaDeg: number;
  windBoostKmh: number;
  specShift: [number, number, number];
  pulseAge: number;
}

export interface SavedProgress {
  schemaVersion: number;
  highScore: number;
  completedExpeditions: number;
  bestSurgesStabilized: number;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    integrity: number;
    stage: number;
    taskIndex: number;
    activeTab: InstrumentTab;
    surgeActive: boolean;
    surgesStabilized: number;
    tutorialOpen: boolean;
    lessonOpen: boolean;
    guideOpen: boolean;
    player: {
      longitudeDeg: number;
      windKmh: number;
      altitudeKm: number;
      specBands: [number, number, number];
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startExpedition(skipTutorial?: boolean): void;
  triggerSurgeNow(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
