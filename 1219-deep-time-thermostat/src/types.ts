export type ScreenState = 'title' | 'tutorial' | 'playing' | 'gameover' | 'victory';

export type HabitabilityStatus = 'snowball' | 'cold-risk' | 'habitable' | 'hot-risk' | 'greenhouse';

export type ExperimentId = 'supervolcano' | 'uplift' | 'asteroid';

export interface HistoryPoint {
  timeGyr: number;
  tempC: number;
  co2PAL: number;
  luminosityPct: number;
}

export interface ActivePerturbation {
  id: string;
  name: string;
  description: string;
  remainingSimSec: number;
  totalSimSec: number;
  volcanicMult: number;
  weatheringMult: number;
  tempOffsetC: number;
  accentColor: string;
}

export interface EraEvent {
  id: string;
  triggerGyr: number;
  eraLabel: string;
  title: string;
  subtitle: string;
  summary: string;
  realWorldLink: string;
  tip: string;
  unlocksTerms: string[];
  perturbation?: {
    durationSimSec: number;
    volcanicMult: number;
    weatheringMult: number;
    tempOffsetC: number;
    accentColor: string;
  };
}

export interface GlossaryEntry {
  id: string;
  term: string;
  category: 'Solar' | 'Atmosphere' | 'Geology' | 'Feedback';
  shortDef: string;
  analogy: string;
}

export interface TutorialStep {
  id: string;
  badge: string;
  title: string;
  body: string;
  highlightTarget: 'sun' | 'temp' | 'volcano' | 'balance';
  ctaLabel: string;
}

export interface SimulationSnapshot {
  timeGyr: number; // 0.0 (4.5 Ga) to 5.0 (+0.5 Ga)
  displayAgeLabel: string;
  eraName: string;
  solarLuminosity: number; // 0.70 to 1.05
  solarLuminosityPct: number; // 70 to 105
  co2PAL: number; // multiples of pre-industrial 280 ppm
  co2Ppm: number;
  tempC: number;
  iceFraction: number; // 0 to 1
  albedo: number; // ~0.28 to 0.68
  volcanicSlider: number; // 0.2 to 2.5
  weatheringSlider: number; // 0.4 to 2.2
  autoFeedback: boolean;
  outgasFlux: number; // normalized flux units (~1.0 baseline)
  weatheringFlux: number; // normalized flux units (~1.0 baseline)
  netCo2Flux: number; // outgas - weathering
  balanceTilt: number; // -1 (weathering heavier / CO2 draining) to +1 (volcanic heavier / CO2 rising)
  status: HabitabilityStatus;
  statusLabel: string;
  timeSpeed: number; // 0, 1, 2, 5
  paused: boolean;
  score: number;
  habitablePercent: number;
  avgTempC: number;
  crisisTimerSec: number;
  crisisType: 'none' | 'snowball' | 'greenhouse';
  activePerturbations: ActivePerturbation[];
  unlockedTerms: string[];
  triggeredEvents: string[];
  history: HistoryPoint[];
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    player: {
      tempC: number;
      co2PAL: number;
      timeGyr: number;
      status: HabitabilityStatus;
      autoFeedback: boolean;
    };
    sim: SimulationSnapshot;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  skipTutorial(): void;
  triggerExperiment(id: ExperimentId): void;
  setControls(opts: { volcanic?: number; weathering?: number; autoFeedback?: boolean; speed?: number }): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
