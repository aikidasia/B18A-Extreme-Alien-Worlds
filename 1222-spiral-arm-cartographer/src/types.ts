export type GalaxyZone = 'core_sterilized' | 'habitable' | 'rim_metal_poor';

export type ConceptId =
  | 'ghz_overview'
  | 'metallicity'
  | 'supernova_radiation'
  | 'cosmic_ray_burst'
  | 'rogue_exoplanet'
  | 'stellar_nursery'
  | 'telescope_upgrades';

export type UpgradeId = 'wide_mirror' | 'spectrograph' | 'rad_shield' | 'interferometer';

export interface SectorSample {
  radiusKly: number;
  angleRad: number;
  metallicityDex: number; // e.g., -0.70 to +0.50
  radiationPct: number;   // 0 to 100
  zone: GalaxyZone;
  inSpiralArm: boolean;
  nearSupernova: boolean;
}

export interface StarSystem {
  id: string;
  name: string;
  radiusKly: number;
  angleRad: number;
  metallicityDex: number;
  radiationPct: number;
  zone: GalaxyZone;
  charted: boolean;
  isSol?: boolean;
  planetCount: number;
}

export interface SupernovaRemnant {
  id: string;
  name: string;
  radiusKly: number;
  angleRad: number;
  hazardRadiusKly: number;
}

export interface StellarNursery {
  id: string;
  name: string;
  radiusKly: number;
  angleRad: number;
  scanned: boolean;
  starCount: number;
}

export interface RogueExoplanet {
  id: string;
  name: string;
  xNorm: number; // normalized galaxy units (-50..50 kly)
  yNorm: number;
  vxNorm: number;
  vyNorm: number;
  scanned: boolean;
  ageSec: number;
  maxAgeSec: number;
}

export interface CosmicBurstState {
  active: boolean;
  xNorm: number;
  yNorm: number;
  radiusKly: number;
  remainingSec: number;
  durationSec: number;
}

export interface UpgradeState {
  wide_mirror: number;
  spectrograph: number;
  rad_shield: number;
  interferometer: number;
}

export interface BountyDef {
  id: string;
  title: string;
  description: string;
  target: number;
  rewardRp: number;
  badgeId: string;
  metric:
    | 'habitable_charted'
    | 'nurseries_scanned'
    | 'rogues_scanned'
    | 'bursts_recalibrated'
    | 'total_sectors'
    | 'sol_found';
}

export interface BadgeDef {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface ConceptDef {
  id: ConceptId;
  eyebrow: string;
  title: string;
  body: string;
  realWorld: string;
}

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  description: string;
  realWorldNote: string;
  maxLevel: number;
  baseCost: number;
  costStep: number;
}

export interface TutorialStep {
  step: number;
  title: string;
  body: string;
  targetZone: GalaxyZone | 'any';
}

export interface SaveData {
  schemaVersion: number;
  rp: number;
  totalRpEarned: number;
  habitableCharted: number;
  totalSectorsCharted: number;
  nurseriesScanned: number;
  roguesScanned: number;
  burstsRecalibrated: number;
  solFound: boolean;
  tutorialDone: boolean;
  activeBountyIndex: number;
  earnedBadges: string[];
  seenConcepts: ConceptId[];
  upgrades: UpgradeState;
}

export interface PlotDot {
  radiusKly: number;
  metallicityDex: number;
  radiationPct: number;
  zone: GalaxyZone;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    lives: number;
    player: { x: number; y: number; radiusKly: number };
    rp: number;
    habitableCharted: number;
    tutorialStep: number;
    tutorialDone: boolean;
    activeBurst: boolean;
    earnedBadges: number;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(): void;
  scanAtKly(radiusKly: number, angleRad?: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
