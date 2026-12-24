export type BandId = 'ir38' | 'ir45' | 'ir80' | 'ir105';

export interface WavelengthBand {
  id: BandId;
  wavelengthUm: string;
  shortName: string;
  fullName: string;
  color: string;
  glow: string;
  bareRockDipPpm: number;
  atmosphereDipPpm: number;
  summary: string;
}

export interface WizardStep {
  title: string;
  bodyHtml: string;
  termName?: string;
  termDef?: string;
}

export interface DiagnosisChoice {
  id: string;
  title: string;
  detail: string;
  correct: boolean;
  feedback: string;
}

export interface DiagnosisPrompt {
  title: string;
  introHtml: string;
  choices: DiagnosisChoice[];
}

export interface MissionDef {
  id: string;
  number: number;
  title: string;
  objective: string;
  prismUnlocked: boolean;
  filterUnlocked: boolean;
  interferenceLevel: number; // 0 = calm, 0.5 = moderate, 1.0 = active solar flares
  requiredBands: BandId[];
  requirePrismOn: boolean;
  requiresDiagnosis: boolean;
  diagnosis?: DiagnosisPrompt;
  unlocksArchiveIds: string[];
  wizardSteps: WizardStep[];
  completionToast: string;
}

export interface ArchiveNode {
  id: string;
  title: string;
  tag: string;
  summary: string;
  jwstConnection: string;
}

export interface GlossaryTerm {
  term: string;
  plainDef: string;
}

export interface TelemetrySample {
  t: number;
  phase: number;
  fluxPpm: number;
  isEclipse: boolean;
  bandId: BandId;
  stability: number;
}

export interface CapturedReading {
  bandId: BandId;
  measuredDipPpm: number;
  stabilityPct: number;
}

export interface SavedProgress {
  schemaVersion: number;
  highScore: number;
  unlockedArchiveIds: string[];
  completedMissionIds: string[];
}

export type ScreenMode = 'title' | 'playing' | 'victory';

export interface GameHandle {
  state: {
    screen: ScreenMode;
    score: number;
    lives: number;
    missionIndex: number;
    missionId: string;
    orbitalHours: number;
    eclipseActive: boolean;
    eclipseWarning: boolean;
    prismEnabled: boolean;
    selectedBand: BandId;
    signalStability: number;
    unlockedArchiveCount: number;
    wizardOpen: boolean;
    player: { x: number; y: number; filterTuning: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  jumpToEclipse(): void;
  startMission(index: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
