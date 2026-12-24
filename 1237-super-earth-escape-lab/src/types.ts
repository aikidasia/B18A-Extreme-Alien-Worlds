export type PropulsionId = 'chemical' | 'nuclear' | 'laser' | 'tether';

export type PresetId = 'earth' | 'super' | 'mega' | 'custom';

export type FlightPhase =
  | 'ready'
  | 'ascending'
  | 'tether_catch'
  | 'orbit_locked'
  | 'suborbital_crash';

export interface PlanetParams {
  massEarths: number;   // 0.5 to 15.0 M_earth
  radiusEarths: number; // 0.8 to 3.0 R_earth
  preset: PresetId;
}

export interface PropulsionSpec {
  id: PropulsionId;
  name: string;
  shortName: string;
  ispSeconds: number;
  exhaustVelKmS: number;
  deltaVReductionFactor: number; // 1.0 for normal, 0.55 for orbital tether
  structuralFraction: number;    // dry tank fraction per stage
  maxAchievableMassRatio: number; // engineering limit before rocket collapses
  accentColor: number;
  accentHex: string;
  spriteKey: string;
}

export interface LaunchCalculation {
  surfaceGravityG: number;
  orbitalVelocityKmS: number;
  escapeVelocityKmS: number;
  dragGravityLossKmS: number;
  requiredDeltaVKmS: number;
  effectiveDeltaVKmS: number;
  idealMassRatio: number;
  realisticMassRatio: number;
  payloadKg: number;
  totalLiftoffTons: number;
  stagesNeeded: number;
  canReachOrbit: boolean;
  marginRatio: number; // > 1.0 means reaches orbit, < 1.0 means falls short
  fuelGaugePercent: number; // 0..100 logarithmic visual fill
  severity: 'ok' | 'warn' | 'danger';
  rocketVisualScale: number; // 0.75..2.35 for dramatic launchpad scaling
  sizeAnalogyTitle: string;
  sizeAnalogyText: string;
}

export interface MilestoneProgress {
  earthBaseline: boolean;
  chemicalTrap: boolean;
  superEarthOrbit: boolean;
  megaEarthOrbit: boolean;
}

export interface LabSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  phase: FlightPhase;
  planet: PlanetParams;
  propulsion: PropulsionId;
  calc: LaunchCalculation;
  simSpeed: number;
  flightProgress: number;
  altitudeKm: number;
  velocityKmS: number;
  milestones: MilestoneProgress;
  score: number;
  lives: number;
  player: {
    x: number;
    y: number;
    propulsion: PropulsionId;
    phase: FlightPhase;
  };
}

export interface GameHandle {
  state: LabSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLab(): void;
  launch(): void;
  resetLaunch(): void;
  setPlanet(massEarths: number, radiusEarths: number): void;
  setPropulsion(id: PropulsionId): void;
  dismissModals(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
