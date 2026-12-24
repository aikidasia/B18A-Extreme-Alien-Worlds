export type PlanetId = 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | 'h';

export type HabitabilityClass = 'too_hot' | 'temperate_terminator' | 'too_cold';

export type ConceptId =
  | 'red_dwarf'
  | 'laplace_resonance'
  | 'tidal_locking'
  | 'terminator_zone'
  | 'infrared_spectroscopy'
  | 'habitable_zone'
  | 'system_mastery';

export type BadgeId =
  | 'first_lock'
  | 'resonance_architect'
  | 'jwst_analyst'
  | 'terminator_cartographer'
  | 'system_master';

export type ToolMode = 'drag' | 'jwst';

export type GameScreen = 'title' | 'playing' | 'planetarium';

export type PlanetariumView = 'orrery' | 'surface_sky';

export interface SpectralPoint {
  wavelengthUm: number; // 1 to 15 microns
  flux: number;         // normalized 0..1
}

export interface SpectralFeature {
  wavelengthUm: number;
  label: string;
  color: string;
}

export interface PlanetData {
  id: PlanetId;
  name: string;
  slotIndex: number;           // 0..6 (b..h)
  spriteKey: string;
  periodDays: number;          // real orbital period in Earth days
  resonanceNumber: number;     // 24, 15, 9, 6, 4, 3, 2
  adjacentRatio: string;       // e.g. '8:5', '5:3', '3:2', ...
  semiMajorAxisAU: number;     // real distance in AU
  radiusEarth: number;         // radius in Earth radii
  targetRadiusNorm: number;    // 0..1 normalized orbital ring radius on screen
  initialRadiusNorm: number;   // starting displaced radius for puzzle
  displayScale: number;        // relative visual size
  daysideTempK: number;        // sub-stellar dayside temperature (K)
  nightsideTempK: number;      // anti-stellar nightside temperature (K)
  terminatorTempK: number;     // twilight ring temperature (K)
  habClass: HabitabilityClass;
  atmosphereHint: string;
  jwstFinding: string;
  surfaceSummary: string;
  hintIfWrong: string;
  spectralCurve: SpectralPoint[];
  spectralFeatures: SpectralFeature[];
  skyAngularScaleVsMoon: number; // how big it looks from TRAPPIST-1e relative to Earth's Moon
  colorHex: string;
}

export interface PlanetRuntimeState {
  id: PlanetId;
  currentRadiusNorm: number;
  targetRadiusNorm: number;
  angleRad: number;
  locked: boolean;
  inspected: boolean;
  evaluated: boolean;
  evaluatedClass: HabitabilityClass | null;
  tensionTimer: number;
  tensionMessage: string;
}

export interface ConceptEntry {
  id: ConceptId;
  title: string;
  subtitle: string;
  plainExplanation: string;
  realWorldLink: string;
  icon: string;
}

export interface BadgeEntry {
  id: BadgeId;
  title: string;
  description: string;
  pointsBonus: number;
  icon: string;
}

export interface TutorialStep {
  id: number;
  title: string;
  body: string;
  actionHint: string;
  targetHighlight?: 'orbit' | 'jwst' | 'evaluate' | 'hud';
}

export interface GameSaveState {
  schemaVersion: number;
  score: number;
  lockedIds: PlanetId[];
  evaluatedIds: PlanetId[];
  seenConcepts: ConceptId[];
  unlockedBadges: BadgeId[];
  tutorialDone: boolean;
  planetariumUnlocked: boolean;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    resonanceStability: number;
    lockedCount: number;
    evaluatedCount: number;
    selectedPlanet: PlanetId | null;
    toolMode: ToolMode;
    planetariumUnlocked: boolean;
    planetariumView: PlanetariumView;
    tutorialStep: number;
    tutorialActive: boolean;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  lockPlanetForTest?(id: PlanetId): void;
  selectPlanetForTest?(id: PlanetId): void;
  evaluatePlanetForTest?(id: PlanetId, choice: HabitabilityClass): boolean;
  openPlanetariumForTest?(view?: PlanetariumView): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
