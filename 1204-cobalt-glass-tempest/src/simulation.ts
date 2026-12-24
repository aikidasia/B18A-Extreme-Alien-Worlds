import { STAGES } from './data';
import type {
  GameScreen,
  InstrumentTab,
  MissionTask,
  SavedProgress,
  StageConfig,
  ThermalSurgeState,
} from './types';

export interface GlassStreak {
  x: number; // -1..1 normalized across planet diameter
  y: number; // -0.78..0.78 latitude band
  len: number;
  speed: number;
  alpha: number;
  warmth: number; // 0 = cobalt glass, 1 = glowing ember
}

export interface ThermalPulse {
  age: number;
  maxAge: number;
}

export interface SimCallbacks {
  onStageChange?: (stage: StageConfig) => void;
  onSurgeStart?: () => void;
  onSurgeStabilized?: () => void;
  onSurgeMissed?: () => void;
  onTaskLocked?: (points: number, wasSurge: boolean) => void;
  onGameOver?: (won: boolean) => void;
}

export const DEFAULT_SAVE: SavedProgress = {
  schemaVersion: 1,
  highScore: 0,
  completedExpeditions: 0,
  bestSurgesStabilized: 0,
};

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export class MeteorologySim {
  public screen: GameScreen = 'title';
  public paused = false;
  public tutorialOpen = false;
  public lessonOpen = false;
  public guideOpen = false;

  public score = 0;
  public integrity = 100;
  public stageIndex = 0;
  public taskIndex = 0;
  public activeTab: InstrumentTab = 'phase';
  public surgesStabilized = 0;
  public wonExpedition = false;

  public highScore = 0;
  public completedExpeditions = 0;
  public bestSurgesStabilized = 0;

  // Player-controlled instrument settings
  public playerLongitude = 12;
  public playerWindKmh = 6200;
  public playerAltitudeKm = 36;
  public playerSpec: [number, number, number] = [30, 45, 35];

  // Visual / time state
  public elapsed = 0;
  public streaks: GlassStreak[] = [];
  public pulseWaves: ThermalPulse[] = [];
  public surgeCooldown = 3.0;

  public surge: ThermalSurgeState = {
    active: false,
    timeRemaining: 0,
    maxDuration: 16,
    shiftDeltaDeg: 0,
    windBoostKmh: 0,
    specShift: [0, 0, 0],
    pulseAge: 0,
  };

  private callbacks: SimCallbacks;

  constructor(callbacks: SimCallbacks = {}) {
    this.callbacks = callbacks;
    this.initStreaks();
  }

  private initStreaks(): void {
    this.streaks = [];
    // Deterministic seeded streaks for crisp 60fps silicate glass rain
    let seed = 189733;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 0xffffffff;
    };
    for (let i = 0; i < 68; i++) {
      const lat = (rand() - 0.5) * 1.48;
      const equatorialWeight = Math.max(0, 1 - Math.abs(lat) * 1.25);
      this.streaks.push({
        x: rand() * 2 - 1,
        y: lat,
        len: 0.08 + rand() * 0.16 + equatorialWeight * 0.1,
        speed: 0.55 + rand() * 0.65 + equatorialWeight * 0.85,
        alpha: 0.25 + rand() * 0.55,
        warmth: equatorialWeight * rand(),
      });
    }
  }

  public hydrateSave(saved: Partial<SavedProgress> | null | undefined): void {
    if (!saved || typeof saved !== 'object') return;
    this.highScore = Number.isFinite(saved.highScore) ? Math.max(0, saved.highScore!) : 0;
    this.completedExpeditions = Number.isFinite(saved.completedExpeditions)
      ? Math.max(0, saved.completedExpeditions!)
      : 0;
    this.bestSurgesStabilized = Number.isFinite(saved.bestSurgesStabilized)
      ? Math.max(0, saved.bestSurgesStabilized!)
      : 0;
  }

  public buildSaveSnapshot(): SavedProgress {
    return {
      schemaVersion: 1,
      highScore: Math.max(this.highScore, this.score),
      completedExpeditions: this.completedExpeditions,
      bestSurgesStabilized: Math.max(this.bestSurgesStabilized, this.surgesStabilized),
    };
  }

  public getCurrentStage(): StageConfig {
    return STAGES[clamp(this.stageIndex, 0, STAGES.length - 1)];
  }

  public getCurrentTask(): MissionTask {
    const stage = this.getCurrentStage();
    return stage.tasks[clamp(this.taskIndex, 0, stage.tasks.length - 1)];
  }

  public isModalBlocking(): boolean {
    return this.guideOpen;
  }

  public startNewExpedition(showTutorial: boolean): void {
    this.screen = 'playing';
    this.paused = false;
    this.score = 0;
    this.integrity = 100;
    this.stageIndex = 0;
    this.taskIndex = 0;
    this.surgesStabilized = 0;
    this.wonExpedition = false;
    this.activeTab = 'phase';
    this.resetSurge();
    this.pulseWaves = [];
    this.resetPlayerForTask(this.getCurrentTask());

    this.guideOpen = false;
    if (showTutorial) {
      this.tutorialOpen = true;
      this.lessonOpen = false;
    } else {
      this.tutorialOpen = false;
      this.lessonOpen = false;
    }
  }

  private resetPlayerForTask(task: MissionTask): void {
    this.activeTab = task.tab;
    // Offset initial player dials so every task requires real scientific tuning
    this.playerLongitude = clamp(task.targetLongitude - 18, 4, 54);
    this.playerWindKmh = clamp(task.targetWindKmh - 1800, 4400, 9800);
    this.playerAltitudeKm = clamp(task.targetAltitudeKm - 26, 20, 105);
    this.playerSpec = [
      clamp(task.targetSpec[0] - 24, 15, 85),
      clamp(task.targetSpec[1] - 32, 15, 85),
      clamp(task.targetSpec[2] - 22, 15, 85),
    ];
    this.surgeCooldown = task.allowSurge ? 2.6 : 999;
  }

  public resetSurge(): void {
    this.surge.active = false;
    this.surge.timeRemaining = 0;
    this.surge.shiftDeltaDeg = 0;
    this.surge.windBoostKmh = 0;
    this.surge.specShift = [0, 0, 0];
    this.surge.pulseAge = 0;
  }

  public triggerThermalSurge(): void {
    if (this.screen !== 'playing' || this.surge.active) return;
    this.surge.active = true;
    this.surge.maxDuration = 16;
    this.surge.timeRemaining = 16;
    this.surge.shiftDeltaDeg = 9;
    this.surge.windBoostKmh = 500;
    this.surge.specShift = [8, 6, 10];
    this.surge.pulseAge = 0;
    this.pulseWaves.push({ age: 0, maxAge: 2.2 });
    this.callbacks.onSurgeStart?.();
  }

  // Effective target values (including any active Thermal Surge shift)
  public getEffectiveTargetLongitude(): number {
    const t = this.getCurrentTask();
    return clamp(t.targetLongitude + (this.surge.active ? this.surge.shiftDeltaDeg : 0), 0, 60);
  }

  public getEffectiveTargetWindKmh(): number {
    const t = this.getCurrentTask();
    return clamp(t.targetWindKmh + (this.surge.active ? this.surge.windBoostKmh : 0), 4000, 10500);
  }

  public getEffectiveTargetAltitudeKm(): number {
    return this.getCurrentTask().targetAltitudeKm;
  }

  public getEffectiveTargetSpec(): [number, number, number] {
    const base = this.getCurrentTask().targetSpec;
    if (!this.surge.active) return [base[0], base[1], base[2]];
    return [
      clamp(base[0] + this.surge.specShift[0], 10, 98),
      clamp(base[1] + this.surge.specShift[1], 10, 98),
      clamp(base[2] + this.surge.specShift[2], 10, 98),
    ];
  }

  public getEffectiveTempC(): number {
    const base = this.getCurrentTask().baseTempC;
    return base + (this.surge.active ? 115 : 0);
  }

  // Instrument Match Computations (0..100%)
  public getPhaseMatchPct(): number {
    const lonDiff = Math.abs(this.playerLongitude - this.getEffectiveTargetLongitude());
    const windDiff = Math.abs(this.playerWindKmh - this.getEffectiveTargetWindKmh());
    const lonScore = clamp(1 - lonDiff / 22, 0, 1);
    const windScore = clamp(1 - windDiff / 2200, 0, 1);
    return Math.round((lonScore * 0.58 + windScore * 0.42) * 100);
  }

  public getSilicateLayerTempC(): number {
    // Deeper atmosphere = hotter; upper atmosphere = cooler
    const normAlt = (this.playerAltitudeKm - 15) / 100;
    return Math.round(1340 - normAlt * 620);
  }

  public getCobaltScatterPct(): number {
    const altDiff = Math.abs(this.playerAltitudeKm - this.getEffectiveTargetAltitudeKm());
    // Gaussian peak of Rayleigh cobalt scattering around condensation altitude
    const scatter = Math.exp(-(altDiff * altDiff) / (2 * 16 * 16));
    return Math.round(clamp(scatter * 100, 5, 100));
  }

  public getSilicateMatchPct(): number {
    const altDiff = Math.abs(this.playerAltitudeKm - this.getEffectiveTargetAltitudeKm());
    return Math.round(clamp(1 - altDiff / 32, 0, 1) * 100);
  }

  public getSpectrometerMatchPct(): number {
    const target = this.getEffectiveTargetSpec();
    const d0 = Math.abs(this.playerSpec[0] - target[0]);
    const d1 = Math.abs(this.playerSpec[1] - target[1]);
    const d2 = Math.abs(this.playerSpec[2] - target[2]);
    const avgErr = (d0 + d1 + d2) / 3;
    return Math.round(clamp(1 - avgErr / 36, 0, 1) * 100);
  }

  public attemptLock(tab: InstrumentTab): { ok: boolean; matchPct: number; message: string } {
    if (this.screen !== 'playing') {
      return { ok: false, matchPct: 0, message: 'Start an expedition first.' };
    }
    const task = this.getCurrentTask();
    if (tab !== task.tab) {
      return {
        ok: false,
        matchPct: 0,
        message: `Switch to the ${task.tab === 'phase' ? 'Jet Map' : task.tab === 'silicate' ? 'Silicate' : 'Spectrometer'} tab for this scan.`,
      };
    }

    let matchPct = 0;
    let threshold = 86;
    if (tab === 'phase') {
      matchPct = this.getPhaseMatchPct();
      threshold = 86;
    } else if (tab === 'silicate') {
      matchPct = this.getSilicateMatchPct();
      threshold = 88;
    } else {
      matchPct = this.getSpectrometerMatchPct();
      threshold = 87;
    }

    if (matchPct < threshold) {
      this.integrity = clamp(this.integrity - 4, 0, 100);
      if (this.integrity <= 0) {
        this.finishExpedition(false);
      }
      return {
        ok: false,
        matchPct,
        message: `Alignment ${matchPct}% — tune closer to ${threshold}%+ before locking!`,
      };
    }

    const wasSurge = this.surge.active;
    const basePoints = 250 + Math.round((matchPct - threshold) * 12);
    const surgeBonus = wasSurge ? 350 : 0;
    const totalPoints = basePoints + surgeBonus;
    this.score += totalPoints;
    this.highScore = Math.max(this.highScore, this.score);
    this.integrity = clamp(this.integrity + (wasSurge ? 18 : 8), 0, 100);

    if (wasSurge) {
      this.surgesStabilized += 1;
      this.bestSurgesStabilized = Math.max(this.bestSurgesStabilized, this.surgesStabilized);
      this.resetSurge();
      this.callbacks.onSurgeStabilized?.();
    }

    this.callbacks.onTaskLocked?.(totalPoints, wasSurge);
    this.advanceTask();

    return {
      ok: true,
      matchPct,
      message: wasSurge
        ? `Surge Stabilized! +${totalPoints} Science Score`
        : `Telemetry Locked (${matchPct}%)! +${totalPoints} Score`,
    };
  }

  private advanceTask(): void {
    const stage = this.getCurrentStage();
    if (this.taskIndex + 1 < stage.tasks.length) {
      this.taskIndex += 1;
      this.resetPlayerForTask(this.getCurrentTask());
      return;
    }

    if (this.stageIndex + 1 < STAGES.length) {
      this.stageIndex += 1;
      this.taskIndex = 0;
      const nextStage = this.getCurrentStage();
      this.resetPlayerForTask(this.getCurrentTask());
      this.lessonOpen = true;
      this.callbacks.onStageChange?.(nextStage);
      return;
    }

    this.finishExpedition(true);
  }

  private finishExpedition(won: boolean): void {
    this.screen = 'gameover';
    this.wonExpedition = won;
    this.resetSurge();
    if (won) {
      this.completedExpeditions += 1;
      this.score += Math.round(this.integrity * 5);
    }
    this.highScore = Math.max(this.highScore, this.score);
    this.callbacks.onGameOver?.(won);
  }

  public step(dt: number): void {
    if (this.paused) return;
    const safeDt = clamp(dt, 0, 0.1);
    this.elapsed += safeDt;

    // Animate supersonic silicate glass rain streaks continuously (including title screen!)
    const windFactor =
      this.screen === 'playing'
        ? this.getEffectiveTargetWindKmh() / 8700
        : 1.0;

    for (const s of this.streaks) {
      s.x += s.speed * windFactor * 0.62 * safeDt;
      if (s.x > 1.2) {
        s.x = -1.2 - s.len;
      }
    }

    // Animate thermal shockwave pulses
    for (let i = this.pulseWaves.length - 1; i >= 0; i--) {
      this.pulseWaves[i].age += safeDt;
      if (this.pulseWaves[i].age >= this.pulseWaves[i].maxAge) {
        this.pulseWaves.splice(i, 1);
      }
    }

    if (this.screen !== 'playing' || this.isModalBlocking()) {
      return;
    }

    // Handle active thermal surge countdown & integrity pressure
    if (this.surge.active) {
      this.surge.timeRemaining -= safeDt;
      this.surge.pulseAge += safeDt;
      if (this.surge.pulseAge >= 1.35) {
        this.surge.pulseAge = 0;
        this.pulseWaves.push({ age: 0, maxAge: 2.0 });
      }
      // Gentle ongoing heat stress during surge
      this.integrity = clamp(this.integrity - safeDt * 1.15, 0, 100);

      if (this.surge.timeRemaining <= 0) {
        this.integrity = clamp(this.integrity - 24, 0, 100);
        this.resetSurge();
        this.surgeCooldown = 4.5;
        this.callbacks.onSurgeMissed?.();
      }

      if (this.integrity <= 0) {
        this.finishExpedition(false);
      }
    } else if (this.getCurrentTask().allowSurge) {
      this.surgeCooldown -= safeDt;
      if (this.surgeCooldown <= 0) {
        this.triggerThermalSurge();
      }
    }
  }
}
