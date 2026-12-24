export type StarType = 'G' | 'K' | 'M';

export type PlanetClass = 'earth2' | 'barren' | 'greenhouse' | 'gas_giant';

export type StarStatus =
  | 'unscanned'
  | 'queued'
  | 'imaged'
  | 'characterized'
  | 'earth2_found';

export type ExposureMode = 'short' | 'deep' | 'ultradeep';

export type MissionPhase = 1 | 2 | 3;

export type ConceptId =
  | 'g_star'
  | 'coronagraph'
  | 'contrast'
  | 'habitable_zone'
  | 'snr'
  | 'spectra'
  | 'slew_time'
  | 'dust';

export interface ConceptEntry {
  id: ConceptId;
  title: string;
  badge: string;
  summary: string;
  realWorld: string;
}

export interface PlanetData {
  id: string;
  name: string;
  trueClass: PlanetClass;
  classifiedAs: PlanetClass | null;
  classificationCorrect: boolean | null;
  orbitAU: number;
  orbitRadiusNorm: number;
  orbitAngle: number;
  orbitSpeed: number;
  inHabitableZone: boolean;
  radiusEarth: number;
  tempK: number;
  isRocky: boolean;
  o2Depth: number;
  h2oDepth: number;
  ch4Depth: number;
  co2Depth: number;
  discovered: boolean;
  spectraScanned: boolean;
  spectraSnr: number;
  minSnrToReveal: number;
  hintText: string;
}

export interface StarSystem {
  id: string;
  name: string;
  catalogId: string;
  type: StarType;
  distanceLy: number;
  sectorAngle: number;
  luminosity: number;
  dustLevel: number;
  hzInnerNorm: number;
  hzOuterNorm: number;
  status: StarStatus;
  coronagraphDeployed: boolean;
  exposureSnr: number;
  planets: PlanetData[];
}

export interface SaveData {
  schemaVersion: number;
  bestEarth2Count: number;
  bestScore: number;
  missionsCompleted: number;
  unlockedConcepts: ConceptId[];
}

export interface MissionSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  earth2Found: number;
  earth2Goal: number;
  starsSurveyed: number;
  totalStars: number;
  planetsCharacterized: number;
  missionDaysElapsed: number;
  missionDaysBudget: number;
  missionPhase: MissionPhase;
  selectedStarId: string | null;
  selectedPlanetId: string | null;
  tutorialStep: number;
  isSlewing: boolean;
  isExposing: boolean;
  isScanning: boolean;
  coronagraphDeployed: boolean;
  activeConcept: ConceptId | null;
  victory: boolean;
}

export interface GameHandle {
  state: MissionSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(): void;
  selectStar(starId: string): void;
  deployCoronagraph(): void;
  startExposure(mode: ExposureMode): void;
  selectPlanet(planetId: string): void;
  runSpectralScan(): void;
  classifyPlanet(choice: PlanetClass): void;
  dismissConcept(): void;
  skipTutorial(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
