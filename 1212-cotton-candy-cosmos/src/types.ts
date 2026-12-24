export type PlanetZone = 'super-puff' | 'sub-neptune' | 'radius-valley' | 'super-earth';

export type ElementId = 'hydrogen' | 'helium' | 'methane_haze';

export type ConceptId =
  | 'super_puff'
  | 'photoevaporation'
  | 'photochemical_haze'
  | 'radius_valley'
  | 'super_earth_core'
  | 'spectrometer';

export interface WorldPreset {
  id: string;
  name: string;
  nickname: string;
  coreRadiusEarth: number;
  initialRadiusEarth: number;
  coreMassEarth: number;
  initialEnvMassEarth: number;
  orbitalPeriodDays: number;
  tintHex: number;
  description: string;
}

export interface SimParams {
  presetId: string;
  uvOutput: number;       // 0.2 to 3.0
  hazeDensity: number;    // 0.0 to 1.0
  timeMyr: number;        // 0 to 100
  playing: boolean;
  speedMyrPerSec: number; // default ~6 Myr/sec
}

export interface PlanetSnapshot {
  timeMyr: number;
  radiusEarth: number;
  coreRadiusEarth: number;
  envelopeRadiusEarth: number;
  massEarth: number;
  densityGcm3: number;
  envelopeFraction: number; // 0..1
  massLossRate: number;     // normalized 0..1 for VFX
  zone: PlanetZone;
  zoneLabel: string;
  densityComparison: string;
}

export interface SpectralElementInfo {
  id: ElementId;
  symbol: string;
  name: string;
  wavelengthNm: string;
  colorHex: number;
  cssColor: string;
  rewardRp: number;
  fact: string;
}

export interface ScienceConcept {
  id: ConceptId;
  badge: string;
  title: string;
  explanation: string;
  everydayAnalogy: string;
}

export interface TutorialStep {
  stepNumber: number;
  title: string;
  body: string;
  highlightElementId?: string;
}

export interface SaveData {
  schemaVersion: number;
  researchPoints: number;
  discoveredConcepts: ConceptId[];
  scannedElements: ElementId[];
  tutorialCompleted: boolean;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  lives: number;
  player: {
    x: number;
    y: number;
    spectroActive: boolean;
  };
  presetId: string;
  timeMyr: number;
  uvOutput: number;
  hazeDensity: number;
  radiusEarth: number;
  densityGcm3: number;
  zone: PlanetZone;
  discoveredCount: number;
  scannedCount: number;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  setUv(uv: number): void;
  setHaze(haze: number): void;
  setTime(myr: number): void;
  toggleSpectrometer(force?: boolean): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
