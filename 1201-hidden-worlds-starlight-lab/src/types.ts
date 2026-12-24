export type InstrumentId = 'transit' | 'radial' | 'imaging' | 'microlensing';

export type PlanetArchetype =
  | 'hot_jupiter'
  | 'rocky_earth'
  | 'wide_giant'
  | 'rogue_world'
  | 'false_positive';

export type ViewMode = 'starmap' | 'console';

export type ScreenState = 'title' | 'playing' | 'gameover';

export type UpgradeId =
  | 'sector_2'
  | 'sector_3'
  | 'denoise_boost'
  | 'spectro_lock'
  | 'adaptive_optics';

export interface GlossaryTerm {
  id: string;
  term: string;
  shortDef: string;
  kidFriendlyAnalogy: string;
  realWorldNote: string;
  category: 'instrument' | 'concept' | 'world';
}

export interface StarTarget {
  id: string;
  code: string;
  starName: string;
  planetName: string;
  sector: 1 | 2 | 3;
  mapX: number; // normalized 0.1..0.9
  mapY: number; // normalized 0.15..0.85
  starColor: string;
  starType: string;
  distanceLy: number;
  archetype: PlanetArchetype;
  isFalsePositive: boolean;
  falsePositiveKind?: 'starspot' | 'eclipsing_binary';
  primaryInstrument: InstrumentId;
  secondaryInstrument?: InstrumentId; // for real-world cross-validation
  rewardGrants: number;
  // Physical & signal parameters
  orbitalPeriodDays: number; // e.g. 3.4 days
  transitDepthPct: number; // e.g. 1.6%
  rvAmplitudeMs: number; // e.g. 180 m/s
  rvPhaseDeg: number; // 0..360
  planetRadiusEarth: number;
  planetMassEarth: number;
  // Direct imaging coordinates relative to star center (-1..1)
  imagingAngleRad: number;
  imagingDistNorm: number; // 0.28..0.68
  imagingOptimalMask: number; // 0.18..0.34
  imagingOptimalExposure: number; // 0.55..0.9
  // Microlensing parameters
  lensPeakDay: number; // 20..80
  lensTimescaleDays: number; // 8..20
  lensAnomalyDay: number; // offset from peak
  lensAnomalyStrength: number; // 0.3..1.0
  isRogueLens?: boolean;
  // Educational notes
  missionBrief: string;
  realWorldContext: string;
  discoverySummary: string;
}

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  cost: number;
  icon: string;
  description: string;
  effectLabel: string;
  requires?: UpgradeId;
}

export interface MentorMessage {
  id: string;
  title: string;
  badge: string;
  body: string;
  tip: string;
  highlightTerms: string[];
  actionLabel?: string;
}

export interface TransitControls {
  denoise: number; // 0..100
  periodFold: number; // 1.0..12.0 days
}

export interface RadialControls {
  periodMatch: number; // 1.0..12.0 days
  amplitudeMatch: number; // 10..260 m/s
  phaseShift: number; // 0..360 deg
}

export interface ImagingControls {
  maskX: number; // -0.5..0.5 (0 = centered on star)
  maskY: number; // -0.5..0.5
  maskRadius: number; // 0.12..0.42
  exposure: number; // 0..100
  planetClicked: boolean;
}

export interface MicrolensingControls {
  timeWindow: number; // 0..100 (center day)
  zoomSpan: number; // 10..60 days
  sensitivity: number; // 0..100
}

export interface TargetProgress {
  primaryConfirmed: boolean;
  secondaryConfirmed: boolean;
  fullyLogged: boolean;
  flaggedFalsePositive: boolean;
}

export interface SaveData {
  schemaVersion: number;
  grants: number;
  score: number;
  unlockedUpgrades: UpgradeId[];
  progress: Record<string, TargetProgress>;
  seenConcepts: string[];
  tutorialCompleted: boolean;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    viewMode: ViewMode;
    instrument: InstrumentId;
    targetId: string;
    score: number;
    grants: number;
    discoveriesCount: number;
    totalTargets: number;
    signalMatch: number;
    tutorialStep: number;
    lives: number;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectTarget(id: string): void;
  selectInstrument(inst: InstrumentId): void;
  autoTuneCurrent(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
