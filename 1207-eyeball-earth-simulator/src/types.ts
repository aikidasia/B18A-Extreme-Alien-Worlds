export type ScreenMode = 'title' | 'playing' | 'gameover';

export interface ClimateControls {
  oceanCurrents: number; // 0..100
  cloudAlbedo: number;   // 0..100
  greenhouse: number;    // 0..100
}

export interface ClimateTelemetry {
  dayTemp: number;             // °C
  nightTemp: number;           // °C
  twilightTemp: number;        // °C
  atmosphereStability: number; // 0..100
  habitability: number;        // 0..100
  solarFlux: number;           // relative multiplier (e.g. 1.0 = Earth-like at terminator)
  iceCoverage: number;         // 0..1 (night-side glacier reach)
  thermalAlert: boolean;
  freezeAlert: boolean;
  thriving: boolean;
}

export interface SolarFlareState {
  active: boolean;
  warning: boolean;
  timeUntilNext: number;
  remaining: number;
  duration: number;
  peakIntensity: number; // extra flux (e.g. 0.35..0.60)
  currentIntensity: number;
  survivedCount: number;
  minHabDuringFlare: number;
}

export interface MissionConfig {
  id: string;
  index: number;
  name: string;
  subtitle: string;
  starName: string;
  baseFlux: number;
  targetHabitability: number;
  targetDuration: number; // seconds to hold
  greenhouseUnlocked: boolean;
  defaultControls: ClimateControls;
  flareInterval: [number, number]; // min, max seconds
  flareStrength: number;
  medalId: string;
  logId: string;
  debriefSummary: string;
  debriefScience: string;
}

export interface TutorialStep {
  id: string;
  title: string;
  body: string;
  highlightControl?: 'ocean' | 'clouds' | 'greenhouse' | null;
  requiresAction?: 'ocean' | 'clouds' | 'stabilize' | null;
}

export interface ConceptPopup {
  id: string;
  kicker: string;
  title: string;
  body: string;
  vocab: string;
  realWorld: string;
}

export interface MedalDef {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export interface DiscoveryLogDef {
  id: string;
  title: string;
  subtitle: string;
  missionId: string;
  body: string;
  funFact: string;
}

export interface SaveProgress {
  schemaVersion: number;
  completedMissions: string[];
  unlockedMedals: string[];
  unlockedLogs: string[];
  seenConcepts: string[];
  bestHabitability: number;
  flaresSurvived: number;
  tutorialCompleted: boolean;
}

export interface SimOutcome {
  type: 'victory' | 'collapse';
  missionId: string;
  reason?: string;
  advice?: string;
  newMedals: string[];
  unlockedLogId?: string;
}

export interface GameHandle {
  state: {
    screen: ScreenMode;
    score: number;
    lives: number;
    missionId: string;
    habitability: number;
    atmosphereStability: number;
    stabilityProgress: number;
    paused: boolean;
    player: {
      oceanCurrents: number;
      cloudAlbedo: number;
      greenhouse: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setControls(partial: Partial<ClimateControls>): void;
  triggerFlare(): void;
  startMission(missionId: string): void;
  dismissModal(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
