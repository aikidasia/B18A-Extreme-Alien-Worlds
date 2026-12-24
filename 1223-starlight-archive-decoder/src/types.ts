export type CatalogPrefix = 'Kepler' | 'TOI' | 'WASP' | 'TRAPPIST' | 'HD' | 'GJ';

export type BinId = 'space' | 'kepler' | 'tess' | 'ground' | 'catalog' | 'star_reject';

export type StampType = 'none' | 'planet' | 'star';

export interface ExoplanetCardData {
  id: string;
  designation: string;
  prefix: CatalogPrefix;
  starNumber: string;
  letter: string; // 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'
  isTrickStar: boolean; // true if letter === 'a' (belongs to host star, not a planet!)
  discoveryOrder: number; // 0 for star 'a', 1 for 'b', 2 for 'c', etc.
  orbitIndex: number; // visual orbital ring index (1..7) — intentionally NOT always equal to discoveryOrder!
  totalOrbits: number;
  starType: string; // e.g., 'Red Dwarf (M-type)'
  starColor: number;
  planetColor: number;
  shortNote: string; // displayed on the index card
  factOnCorrect: string; // friendly educational note shown on correct sort
  surveyGroup: 'space' | 'ground' | 'catalog';
}

export interface BinConfig {
  id: BinId;
  title: string;
  subtitle: string;
  spriteKey: string;
  accentColor: number;
  hotkey: string;
  accepts: (card: ExoplanetCardData) => boolean;
}

export interface FieldGuideEntry {
  id: string;
  title: string;
  kicker: string;
  spriteKey: string;
  summary: string;
  howToSpot: string;
  exampleCode: string;
  exampleBreakdown: {
    prefix: string;
    prefixLabel: string;
    number: string;
    numberLabel: string;
    letter: string;
    letterLabel: string;
    isStarLetter?: boolean;
  };
  unlockShift: number;
}

export interface ShiftConfig {
  shiftNumber: number;
  name: string;
  subtitle: string;
  introGuideId?: string;
  bins: BinId[];
  cardIds: string[];
  takeaway: string;
  badgeRewardId?: string;
}

export interface CuratorBadge {
  id: string;
  title: string;
  description: string;
  spriteKey: string;
}

export interface SaveData {
  schemaVersion: number;
  highestShiftUnlocked: number;
  totalCurated: number;
  totalCorrect: number;
  totalAttempts: number;
  trickStarsCaught: number;
  stampedCount: number;
  unlockedGuides: string[];
  earnedBadges: string[];
  tutorialCompleted: boolean;
  bestScore: number;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  lives: number;
  shiftNumber: number;
  shiftName: string;
  cardsSortedInShift: number;
  cardsTotalInShift: number;
  accuracy: number;
  beltPaused: boolean;
  modalOpen: boolean;
  activeCardDesignation: string | null;
  activeCardStamped: StampType;
  player: {
    curated: number;
    badges: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startShift(shiftNumber: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
