export type StarId = 'g_star' | 'm_star' | 'a_star';

export type ClimateRegime =
  | 'snowball'
  | 'freezing_cliff'
  | 'habitable'
  | 'boiling_cliff'
  | 'venus';

export interface StarConfig {
  id: StarId;
  name: string;
  shortName: string;
  spectralClass: string;
  spriteKey: string;
  colorHex: string;
  colorInt: number;
  baseInsolationWm2: number;
  iceAlbedoShift: number; // Red dwarfs: ice absorbs more IR (-0.08); Blue stars: ice reflects more (+0.07)
  unlockBadgesRequired: number;
  description: string;
  defaultDials: ClimateDials;
}

export interface ClimateDials {
  insolationPct: number; // 65..155 (% of star baseline)
  iceAlbedoPct: number;  // 42..85 (% reflected by ice)
  vaporOpacityPct: number; // 25..90 (% steam heat-trapping strength)
}

export interface ClimateSnapshot {
  tempC: number;
  iceFraction: number;    // 0..1
  vaporFraction: number;  // 0..1
  effectiveAlbedo: number; // 0..1
  incomingSolarWm2: number;
  reflectedSolarWm2: number;
  absorbedSolarWm2: number;
  outgoingIrWm2: number;
  netFluxWm2: number;
  dTdt: number;           // °C per simulated second
  regime: ClimateRegime;
  habitableStreakSec: number;
  runawayAlert: 'none' | 'ice' | 'steam';
}

export interface LoggedDataPoint {
  id: string;
  starId: StarId;
  insolationPct: number;
  iceAlbedoPct: number;
  vaporOpacityPct: number;
  tempC: number;
  regime: ClimateRegime;
  label: string;
}

export interface ConceptEntry {
  id: string;
  title: string;
  tag: string;
  summary: string;
  realWorld: string;
}

export interface BadgeDef {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface PersistentLabSave {
  schemaVersion: number;
  earnedBadges: string[];
  seenConcepts: string[];
  habitableStars: StarId[];
  loggedPoints: LoggedDataPoint[];
  tutorialCompleted: boolean;
  activeStarId: StarId;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    lives: number;
    starId: StarId;
    tempC: number;
    regime: ClimateRegime;
    badgesEarned: number;
    loggedCount: number;
    tutorialStep: number;
    paused: boolean;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setDials(dials: Partial<ClimateDials>): void;
  resetPlanet(): void;
  selectStar(id: StarId): void;
  logPoint(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
