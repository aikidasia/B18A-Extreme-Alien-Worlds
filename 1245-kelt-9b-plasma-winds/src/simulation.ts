import EventEmitter from 'eventemitter3';
import { STAGES } from './content';
import { ScreenState, SimulationSnapshot, TurbulenceVortex } from './types';

export interface SimulationEvents {
  turbulenceHit: (intensity: number) => void;
  vortexCleared: () => void;
  conceptTrigger: (conceptId: string) => void;
  stageAdvance: (newStageIndex: number, unlockConceptId?: string) => void;
  gameOver: (reason: string) => void;
  damperFired: () => void;
}

export class SimulationEngine extends EventEmitter<SimulationEvents> {
  public screen: ScreenState = 'title';
  public paused = false;

  public stageIndex = 0;
  public windSpeedKms = 5.5; // 1.0 .. 12.0
  public thermalFlowPct = 55; // 10 .. 100

  public daysideTempC = 4300;
  public nightsideTempC = 2900;
  public tempSwingC = 1400;
  public h2Percent = 50;
  public atom2HPercent = 50;

  public optimalWindKms = 6.2;
  public optimalThermalPct = 62;

  public stability = 100;
  public researchProgress = 0;
  public score = 0;
  public highScore = 0;
  public masteryAchieved = false;

  public stellarFlare = 0;
  public turbulenceLevel = 0;
  public staticFlash = 0;
  public vortices: TurbulenceVortex[] = [];

  public damperCooldown = 0;
  public readonly damperMaxCooldown = 8;

  public elapsedSec = 0;

  private nextVortexId = 1;
  private turbulenceTimer = 6.5;
  private conceptTimers = {
    dissociation: false,
    recombination: false,
    turbulence: false,
  };
  private rngState = 1337;

  constructor(initialHighScore = 0) {
    super();
    this.highScore = initialHighScore;
    this.recomputeAtmosphere(0.016);
  }

  private rand(): number {
    // Deterministic LCG so window.game.sim(seconds) is repeatable
    this.rngState = (this.rngState * 1664525 + 1013904223) >>> 0;
    return this.rngState / 4294967296;
  }

  public startNewRun(): void {
    this.screen = 'playing';
    this.paused = false;
    this.stageIndex = 0;
    this.windSpeedKms = 5.4;
    this.thermalFlowPct = 54;
    this.stability = 100;
    this.researchProgress = 0;
    this.score = 0;
    this.masteryAchieved = false;
    this.stellarFlare = 0;
    this.turbulenceLevel = 0;
    this.staticFlash = 0;
    this.vortices = [];
    this.damperCooldown = 0;
    this.elapsedSec = 0;
    this.turbulenceTimer = 7.5;
    this.rngState = 1337;
    this.recomputeAtmosphere(0.016);
  }

  public getStage() {
    return STAGES[Math.min(this.stageIndex, STAGES.length - 1)];
  }

  public get hasPhaseMarkers(): boolean {
    return this.stageIndex >= 1;
  }

  public get hasMagDamper(): boolean {
    return this.stageIndex >= 2;
  }

  public get hasGcmTrim(): boolean {
    return this.stageIndex >= 3;
  }

  public setWindSpeed(val: number): void {
    this.windSpeedKms = Math.max(1.0, Math.min(12.0, Math.round(val * 10) / 10));
  }

  public setThermalFlow(val: number): void {
    this.thermalFlowPct = Math.max(10, Math.min(100, Math.round(val)));
  }

  public spawnTurbulenceVortex(intensityOverride?: number): TurbulenceVortex {
    // Spawn mostly near the twilight terminator (top/bottom/mid arcs where shear peaks)
    const side = this.rand() > 0.5 ? 1 : -1;
    const angle = side * (Math.PI * 0.5) + (this.rand() - 0.5) * 1.15;
    const radiusFrac = 0.35 + this.rand() * 0.48;
    const intensity = intensityOverride ?? (0.58 + this.rand() * 0.38);
    const ttl = 5.5 + this.rand() * 3.5;

    const vortex: TurbulenceVortex = {
      id: this.nextVortexId++,
      angle,
      radiusFrac,
      intensity,
      ttl,
      maxTtl: ttl,
    };
    this.vortices.push(vortex);
    if (this.vortices.length > 4) {
      this.vortices.shift();
    }

    this.staticFlash = Math.min(1, Math.max(this.staticFlash, 0.72 + intensity * 0.28));
    this.emit('turbulenceHit', intensity);

    if (!this.conceptTimers.turbulence) {
      this.conceptTimers.turbulence = true;
      this.emit('conceptTrigger', 'turbulence');
    }

    return vortex;
  }

  public disperseVortex(id: number): boolean {
    const idx = this.vortices.findIndex((v) => v.id === id);
    if (idx === -1) return false;
    this.vortices.splice(idx, 1);
    this.score += 35;
    this.stability = Math.min(100, this.stability + 4);
    this.emit('vortexCleared');
    return true;
  }

  public fireMagneticDamper(): boolean {
    if (!this.hasMagDamper || this.damperCooldown > 0 || this.screen !== 'playing') {
      return false;
    }
    this.damperCooldown = this.damperMaxCooldown;
    const cleared = this.vortices.length;
    this.vortices = [];
    this.turbulenceLevel = Math.max(0, this.turbulenceLevel * 0.15);
    this.staticFlash = 0.25;
    this.stability = Math.min(100, this.stability + 8 + cleared * 4);
    this.score += 50 + cleared * 40;
    this.emit('damperFired');
    return true;
  }

  public step(rawDt: number): void {
    const dt = Math.min(0.1, Math.max(0, rawDt));
    if (dt <= 0) return;

    // Gentle idle motion on title screen
    if (this.screen === 'title') {
      this.elapsedSec += dt;
      this.stellarFlare = Math.sin(this.elapsedSec * 0.45) * 0.18;
      this.staticFlash = Math.max(0, this.staticFlash - dt * 1.8);
      this.recomputeAtmosphere(dt);
      return;
    }

    if (this.screen !== 'playing' || this.paused) {
      return;
    }

    this.elapsedSec += dt;
    const stage = this.getStage();

    // Cooldowns & flash decay
    if (this.damperCooldown > 0) {
      this.damperCooldown = Math.max(0, this.damperCooldown - dt);
    }
    this.staticFlash = Math.max(0, this.staticFlash - dt * 1.45);

    // Stellar flare oscillation (A-type star variability)
    const omega = (Math.PI * 2) / stage.flarePeriodSec;
    this.stellarFlare =
      Math.sin(this.elapsedSec * omega) * stage.flareAmplitude +
      Math.sin(this.elapsedSec * omega * 2.3 + 1.1) * stage.flareAmplitude * 0.35;

    // Update active turbulence vortices
    let activeTurb = 0;
    for (let i = this.vortices.length - 1; i >= 0; i--) {
      const v = this.vortices[i];
      v.ttl -= dt;
      v.angle += dt * (0.28 + v.intensity * 0.22);
      if (v.ttl <= 0) {
        this.vortices.splice(i, 1);
      } else {
        activeTurb += v.intensity;
      }
    }

    // Excessive wind speed also creates shear turbulence
    const shearExcess = Math.max(0, (this.windSpeedKms - 9.4) / 2.6);
    const targetTurb = Math.min(1, activeTurb * 0.55 + shearExcess * 0.5);
    const gcmDamp = this.hasGcmTrim ? 0.78 : 1.0;
    this.turbulenceLevel += (targetTurb * gcmDamp - this.turbulenceLevel) * Math.min(1, dt * 4.5);

    // Periodic random supersonic turbulence gusts
    this.turbulenceTimer -= dt * (0.65 + stage.turbulenceRate * 0.6);
    if (this.turbulenceTimer <= 0) {
      this.turbulenceTimer = 5.5 + this.rand() * 5.0;
      this.spawnTurbulenceVortex();
    }

    // Recompute thermodynamic H2 <-> 2H balance
    this.recomputeAtmosphere(dt);

    // Educational concept auto-triggers (first time player hits key milestones)
    if (!this.conceptTimers.dissociation && this.elapsedSec > 5.0) {
      this.conceptTimers.dissociation = true;
      this.emit('conceptTrigger', 'dissociation');
    } else if (!this.conceptTimers.recombination && this.elapsedSec > 13.0) {
      this.conceptTimers.recombination = true;
      this.emit('conceptTrigger', 'recombination');
    }

    // Stability & Research progression
    const swingExcess = this.tempSwingC - stage.targetSwingMaxC;
    const gcmMargin = this.hasGcmTrim ? 110 : 0;

    if (swingExcess <= gcmMargin) {
      // Balanced atmosphere! Recover stability and earn research data
      const quality = Math.max(0.25, Math.min(1.25, 1.0 - swingExcess / 600));
      this.stability = Math.min(100, this.stability + dt * 5.2 * quality);
      this.researchProgress += dt * stage.researchSpeed * quality;
      this.score += dt * (28 + this.stageIndex * 12) * quality;
    } else {
      // Extreme ΔT or unmanaged turbulence drains model stability
      const drainRate = Math.min(14, 2.2 + (swingExcess - gcmMargin) * 0.011 + this.turbulenceLevel * 4.8);
      this.stability = Math.max(0, this.stability - dt * drainRate);
      if (this.stability < 35 && this.staticFlash < 0.25) {
        this.staticFlash = 0.35;
      }
    }

    if (this.score > this.highScore) {
      this.highScore = Math.floor(this.score);
    }

    // Stage progression when research hits 100%
    if (this.researchProgress >= 100) {
      if (this.stageIndex < STAGES.length - 1) {
        this.stageIndex += 1;
        this.researchProgress = 0;
        this.stability = Math.min(100, this.stability + 25);
        this.score += 300;
        const nextStage = this.getStage();
        const unlockId =
          nextStage.unlockTool !== 'none' ? nextStage.unlockTool : undefined;
        this.emit('stageAdvance', this.stageIndex, unlockId);
      } else {
        // Endless research mastery loop
        this.researchProgress = 100;
        if (!this.masteryAchieved) {
          this.masteryAchieved = true;
          this.score += 750;
          this.emit('stageAdvance', this.stageIndex, undefined);
        }
      }
    }

    // Check model collapse
    if (this.stability <= 0) {
      this.screen = 'gameover';
      this.highScore = Math.max(this.highScore, Math.floor(this.score));
      this.emit(
        'gameOver',
        'Extreme day-to-night temperature swings destabilized the KELT-9b atmospheric model.'
      );
    }
  }

  private recomputeAtmosphere(dt: number): void {
    const stage = this.getStage();
    const flux = stage.baseStellarFlux + this.stellarFlare;

    // Optimal control points shift dynamically with stellar flux & turbulence
    this.optimalWindKms = Math.max(
      2.5,
      Math.min(10.2, 5.4 + (flux - 1.0) * 6.5 - this.turbulenceLevel * 1.1)
    );
    this.optimalThermalPct = Math.max(
      25,
      Math.min(92, 58 + (flux - 1.0) * 48 + this.turbulenceLevel * 12)
    );

    // Distance from optimal chemical transport efficiency
    const windErr = Math.abs(this.windSpeedKms - this.optimalWindKms) / 4.2;
    const thermalErr = Math.abs(this.thermalFlowPct - this.optimalThermalPct) / 42;
    const transportEfficiency = Math.max(
      0.12,
      Math.min(1.0, 1.0 - (windErr * 0.58 + thermalErr * 0.52) - this.turbulenceLevel * 0.34)
    );

    // Dissociation fraction (2H bare atoms): rises with stellar heat & wind sweep
    const target2H = Math.max(
      18,
      Math.min(86, 48 + (flux - 1.0) * 42 + (this.windSpeedKms - 5.5) * 3.1 - this.turbulenceLevel * 12)
    );
    this.atom2HPercent += (target2H - this.atom2HPercent) * Math.min(1, dt * 4);
    this.h2Percent = 100 - this.atom2HPercent;

    // Dayside temperature (~4,050°C to 4,650°C): dissociation cools peak dayside heat
    const rawDayside = 4320 + (flux - 1.0) * 620;
    const dissociationCooling = transportEfficiency * 340;
    const targetDay = rawDayside - dissociationCooling + this.turbulenceLevel * 190;

    // Nightside temperature (~2,150°C to 3,450°C): recombination releases latent heat!
    const rawNightside = 2250 + (flux - 1.0) * 180;
    const recombinationWarming = transportEfficiency * 920;
    const targetNight = rawNightside + recombinationWarming - this.turbulenceLevel * 240;

    const lerp = Math.min(1, dt * 3.8);
    this.daysideTempC += (targetDay - this.daysideTempC) * lerp;
    this.nightsideTempC += (targetNight - this.nightsideTempC) * lerp;
    this.tempSwingC = Math.max(400, this.daysideTempC - this.nightsideTempC);
  }

  public getSnapshot(): SimulationSnapshot {
    const stage = this.getStage();
    return {
      screen: this.screen,
      paused: this.paused,
      stageIndex: this.stageIndex,
      stageName: stage.name,
      daysideTempC: Math.round(this.daysideTempC),
      nightsideTempC: Math.round(this.nightsideTempC),
      tempSwingC: Math.round(this.tempSwingC),
      targetSwingMaxC: stage.targetSwingMaxC,
      h2Percent: Math.round(this.h2Percent),
      atom2HPercent: Math.round(this.atom2HPercent),
      windSpeedKms: this.windSpeedKms,
      thermalFlowPct: this.thermalFlowPct,
      optimalWindKms: this.optimalWindKms,
      optimalThermalPct: this.optimalThermalPct,
      stability: Math.round(this.stability),
      researchProgress: Math.min(100, Math.round(this.researchProgress)),
      score: Math.floor(this.score),
      highScore: Math.max(this.highScore, Math.floor(this.score)),
      stellarFlare: this.stellarFlare,
      turbulenceLevel: this.turbulenceLevel,
      staticFlash: this.staticFlash,
      vortices: this.vortices.map((v) => ({ ...v })),
      hasPhaseMarkers: this.hasPhaseMarkers,
      hasMagDamper: this.hasMagDamper,
      hasGcmTrim: this.hasGcmTrim,
      damperCooldown: this.damperCooldown,
      damperMaxCooldown: this.damperMaxCooldown,
      masteryAchieved: this.masteryAchieved,
      elapsedSec: this.elapsedSec,
    };
  }
}
