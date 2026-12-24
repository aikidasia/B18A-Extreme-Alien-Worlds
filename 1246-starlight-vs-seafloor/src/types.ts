export type ZoneId = 'surface' | 'ice' | 'vents';

export type ScreenMode = 'title' | 'playing' | 'gameover';

export type ThermalStatus = 'stable' | 'warning' | 'critical';

export interface GlossaryEntry {
  id: string;
  term: string;
  plainDefinition: string;
  analogy: string;
}

export interface MissionGoal {
  id: string;
  label: string;
  check: (state: SimulationState) => boolean;
}

export interface LabPreset {
  id: string;
  label: string;
  surfaceW: number;
  ventsW: number;
  iceW: number;
  note: string;
}

export interface WorldMission {
  id: string;
  index: number;
  name: string;
  subtitle: string;
  description: string;
  realWorldLink: string;
  surfaceUnlocked: boolean;
  iceUnlocked: boolean;
  ventsUnlocked: boolean;
  maxSurfaceW: number;
  maxVentsW: number;
  maxIceW: number;
  initialSurfaceW: number;
  initialVentsW: number;
  initialIceW: number;
  safeVentLimitW: number;
  iceCoolingFactor: number;
  goals: MissionGoal[];
  completionTakeaway: string;
  introPopupId?: string;
  isLab?: boolean;
  presets?: LabPreset[];
}

export interface TutorialStep {
  id: string;
  badge: string;
  title: string;
  body: string;
  tip: string;
  highlightZone?: ZoneId | 'fulcrum' | 'goals';
}

export interface ConceptPopup {
  id: string;
  badge: string;
  title: string;
  body: string;
  tip: string;
}

export interface SimulationState {
  screen: ScreenMode;
  missionIndex: number;
  missionId: string;
  missionName: string;
  score: number;
  completedMissions: string[];

  // Allocated raw wattage (W/m²)
  surfaceW: number;
  ventsW: number;
  iceW: number;

  // Derived energetics
  subsurfaceW: number;
  totalW: number;
  powerRatio: number; // surfaceW / subsurfaceW
  fulcrumAngleDeg: number; // -26 (starlight heavy) to +26 (subsurface heavy)

  // Thermal stability (0-100)
  thermalStability: number;
  thermalStatus: ThermalStatus;
  thermalMessage: string;

  // Ecosystem complexity tiers
  surfaceTier: number; // 0..4
  ventsTier: number;   // 0..3
  iceTier: number;     // 0..2
  surfaceTierLabel: string;
  ventsTierLabel: string;
  iceTierLabel: string;
  biosphereLabel: string;

  // Goal tracking
  goalsCompleted: number;
  goalsTotal: number;
  missionComplete: boolean;
  labReportPublished: boolean;

  // Active highlight for visual feedback
  activeZone: ZoneId | null;
}

export interface GameHandle {
  state: {
    screen: ScreenMode;
    score: number;
    lives: number;
    player: {
      missionId: string;
      surfaceW: number;
      ventsW: number;
      iceW: number;
      thermalStability: number;
      biosphereLabel: string;
    };
    missionComplete: boolean;
    goalsCompleted: number;
    goalsTotal: number;
    tutorialActive: boolean;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setZoneWattage(zone: ZoneId, watts: number): void;
  selectMission(index: number): void;
  dismissModal(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
