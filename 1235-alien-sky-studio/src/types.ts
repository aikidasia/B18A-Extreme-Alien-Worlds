export type AerosolType =
  | 'clear'
  | 'iron_dust'
  | 'tholin_haze'
  | 'sulfuric_cloud'
  | 'sodium_silicate'
  | 'methane_ice'
  | 'volcanic_ash';

export type TerrainType =
  | 'earth_coast'
  | 'mars_craters'
  | 'titan_lakes'
  | 'red_dwarf_mesas'
  | 'venus_basalt'
  | 'ocean_archipelago'
  | 'gas_giant_deck'
  | 'ice_spires'
  | 'methane_geysers'
  | 'volcanic_caldera';

export type GameMode = 'challenge' | 'sandbox';
export type GameScreen = 'title' | 'playing' | 'gameover';

export interface AtmosphereParams {
  starTempK: number; // 2800..11000
  rayleigh: number; // 0..100
  aerosol: number; // 0..100
  aerosolType: AerosolType;
  solarElevation: number; // 1..80 degrees
}

export interface TargetParams {
  starTempK: number;
  rayleigh: number;
  aerosol: number;
}

export interface WorldDef {
  id: string;
  index: number;
  name: string;
  subtitle: string;
  starClass: string;
  atmosphereSummary: string;
  terrainType: TerrainType;
  aerosolType: AerosolType;
  target: TargetParams;
  startParams: TargetParams;
  unlockConceptId: string;
  dayDescription: string;
  sunsetDescription: string;
  realWorldFact: string;
  hasWater?: boolean;
  hasRings?: boolean;
  hasMoons?: boolean;
  surfaceTint: [number, number, number];
}

export interface ConceptDef {
  id: string;
  title: string;
  shortTag: string;
  plainEnglish: string;
  howItWorks: string;
  realWorldExample: string;
}

export interface RGB {
  r: number; // 0..255
  g: number; // 0..255
  b: number; // 0..255
}

export interface SkyOpticalState {
  zenith: RGB;
  midSky: RGB;
  horizon: RGB;
  sunDisc: RGB;
  aureole: RGB;
  starlight: RGB;
  groundRim: RGB;
  peakWavelengthNm: number;
  starSpectralClass: string;
  airmass: number;
  /** Normalized 0..1 incoming starlight [R, G, B] */
  incomingWaves: [number, number, number];
  /** Normalized 0..1 scattered sky [R, G, B] */
  scatteredWaves: [number, number, number];
  /** Star visibility 0..1 */
  starVisibility: number;
}

export interface MatchEvaluation {
  percent: number; // 0..100
  stars: 0 | 1 | 2 | 3;
  passed: boolean;
  hint: string;
  dayMatch: number;
  sunsetMatch: number;
}

export interface SaveData {
  schemaVersion: number;
  tutorialDone: boolean;
  currentWorldIndex: number;
  completedWorlds: Record<string, number>; // worldId -> best stars (1..3)
  bestPercents: Record<string, number>; // worldId -> best percent
  seenConcepts: string[];
  score: number;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    mode: GameMode;
    score: number;
    lives: number;
    worldId: string;
    worldIndex: number;
    worldsCleared: number;
    totalStars: number;
    matchPercent: number;
    tutorialStep: number;
    params: AtmosphereParams;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectWorld(index: number): void;
  setParams(partial: Partial<AtmosphereParams>): void;
  submitSky(): MatchEvaluation;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
