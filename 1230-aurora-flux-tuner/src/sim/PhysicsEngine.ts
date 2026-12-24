import EventEmitter from 'eventemitter3';
import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { EXOPLANET_SYSTEMS } from '../data/systems';
import { ConceptId, ExoplanetSystem, SaveData, SimulationState } from '../types';

const SAVE_KEY = 'aurora_flux_tuner_save_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedIndex: 0,
  verifiedIds: [],
  seenConcepts: [],
  tutorialCompleted: false,
  score: 0,
};

export interface PhysicsEvents {
  stateChanged: (state: SimulationState, system: ExoplanetSystem) => void;
  alfvenEntered: () => void;
  fluxIgnited: () => void;
  radioBurstPing: (match: number) => void;
  anomalyStarted: (system: ExoplanetSystem) => void;
  conceptDiscovered: (conceptId: ConceptId) => void;
  systemVerified: (system: ExoplanetSystem, allComplete: boolean) => void;
  systemChanged: (system: ExoplanetSystem) => void;
}

export class PhysicsEngine extends EventEmitter<PhysicsEvents> {
  public state: SimulationState;
  public save: SaveData = structuredClone(DEFAULT_SAVE);
  private prevInsideAlfven = false;
  private prevFluxActive = false;
  private prevBurstPhase = 0;
  private verifiedThisRun = false;
  private unsubscribeAutoSave?: () => void;

  constructor() {
    super();
    const sys = EXOPLANET_SYSTEMS[0];
    this.state = {
      screen: 'title',
      systemIndex: 0,
      orbitRadius: sys.startOrbit,
      dynamoStrength: sys.startDynamo,
      receiverFreq: sys.startFreq,
      planetAngle: 0.4,
      insideAlfven: false,
      fluxActive: false,
      fluxIntensity: 0,
      signalMatch: 0,
      lockProgress: 0,
      orbitMatch: 0,
      dynamoMatch: 0,
      freqMatch: 0,
      orbitalPeriodDays: this.computeOrbitalPeriod(sys, sys.startOrbit),
      radioBurstPulse: 0,
      anomaly: {
        active: false,
        timer: 0,
        cooldown: sys.anomalyIntervalSec,
        freqDelta: 0,
        dynamoDelta: 0,
      },
      tutorialStep: 0,
      paused: false,
      score: 0,
      verifiedCount: 0,
      totalSystems: EXOPLANET_SYSTEMS.length,
    };
  }

  public async initPersistence(): Promise<void> {
    const loaded = await loadState<SaveData>(SAVE_KEY, DEFAULT_SAVE);
    this.save = {
      ...structuredClone(DEFAULT_SAVE),
      ...loaded,
      unlockedIndex: Number.isFinite(loaded?.unlockedIndex)
        ? Math.max(0, Math.min(EXOPLANET_SYSTEMS.length - 1, loaded.unlockedIndex))
        : 0,
      verifiedIds: Array.isArray(loaded?.verifiedIds) ? loaded.verifiedIds : [],
      seenConcepts: Array.isArray(loaded?.seenConcepts) ? loaded.seenConcepts : [],
      score: Number.isFinite(loaded?.score) ? loaded.score : 0,
      tutorialCompleted: Boolean(loaded?.tutorialCompleted),
    };
    this.state.score = this.save.score;
    this.state.verifiedCount = this.save.verifiedIds.length;
    this.state.tutorialStep = this.save.tutorialCompleted ? 3 : 0;

    this.unsubscribeAutoSave = registerAutoSave(() => ({
      [SAVE_KEY]: this.save,
    }), { intervalMs: 12000 });
  }

  public dispose(): void {
    this.unsubscribeAutoSave?.();
  }

  public getCurrentSystem(): ExoplanetSystem {
    return EXOPLANET_SYSTEMS[this.state.systemIndex] ?? EXOPLANET_SYSTEMS[0];
  }

  public getEffectiveTargets(): { orbit: number; dynamo: number; freq: number } {
    const sys = this.getCurrentSystem();
    const anom = this.state.anomaly;
    return {
      orbit: sys.targetOrbit,
      dynamo: Math.max(0.4, Math.min(4.9, sys.targetDynamo + (anom.active ? anom.dynamoDelta : 0))),
      freq: Math.max(65, Math.min(315, sys.targetFreq + (anom.active ? anom.freqDelta : 0))),
    };
  }

  public startGame(): void {
    this.state.screen = 'playing';
    this.state.paused = false;
    this.selectSystem(this.state.systemIndex);
  }

  public selectSystem(index: number): void {
    const clamped = Math.max(0, Math.min(EXOPLANET_SYSTEMS.length - 1, index));
    const sys = EXOPLANET_SYSTEMS[clamped];
    this.state.systemIndex = clamped;
    this.state.orbitRadius = sys.startOrbit;
    this.state.dynamoStrength = sys.startDynamo;
    this.state.receiverFreq = sys.startFreq;
    this.state.lockProgress = 0;
    this.state.fluxIntensity = 0;
    this.state.signalMatch = 0;
    this.state.anomaly = {
      active: false,
      timer: 0,
      cooldown: sys.hasAnomalies ? sys.anomalyIntervalSec * 0.7 : 999,
      freqDelta: 0,
      dynamoDelta: 0,
    };
    this.prevInsideAlfven = false;
    this.prevFluxActive = false;
    this.verifiedThisRun = false;
    this.state.tutorialStep = clamped === 0 && !this.save.tutorialCompleted ? 0 : 3;

    this.recomputeMetrics(0);
    this.emit('systemChanged', sys);
    this.emit('stateChanged', this.state, sys);
  }

  public setControls(orbit: number, dynamo: number, freq: number): void {
    this.state.orbitRadius = Math.max(2.0, Math.min(12.0, Math.round(orbit * 10) / 10));
    this.state.dynamoStrength = Math.max(0.2, Math.min(5.0, Math.round(dynamo * 10) / 10));
    this.state.receiverFreq = Math.max(60, Math.min(320, Math.round(freq)));
    this.recomputeMetrics(0);
    this.emit('stateChanged', this.state, this.getCurrentSystem());
  }

  public setPaused(paused: boolean): void {
    this.state.paused = paused;
  }

  public triggerConcept(id: ConceptId): void {
    if (!this.save.seenConcepts.includes(id)) {
      this.save.seenConcepts.push(id);
      void saveState(SAVE_KEY, this.save);
      this.emit('conceptDiscovered', id);
    }
  }

  public step(dtSeconds: number): void {
    const dt = Math.min(Math.max(dtSeconds, 0), 0.1);
    const sys = this.getCurrentSystem();

    // Even on title screen, animate planet orbit smoothly for live backdrop
    if (this.state.screen === 'title') {
      this.state.orbitRadius = 4.6;
      this.state.dynamoStrength = 2.8;
      this.state.insideAlfven = true;
      this.state.fluxActive = true;
      this.state.fluxIntensity = 0.88;
      this.state.planetAngle = (this.state.planetAngle + dt * 0.65) % (Math.PI * 2);
      this.state.radioBurstPulse = Math.pow(Math.max(0, Math.sin(this.state.planetAngle * 2)), 4);
      return;
    }

    if (this.state.paused) return;

    // Keplerian angular speed (closer orbit = faster angular velocity)
    const period = this.computeOrbitalPeriod(sys, this.state.orbitRadius);
    this.state.orbitalPeriodDays = period;
    const angularSpeed = (Math.PI * 2) / Math.max(2.2, period * 3.1);
    this.state.planetAngle = (this.state.planetAngle + dt * angularSpeed) % (Math.PI * 2);

    // Periodic radio burst pulse synced to 2x orbital phase (two magnetic pole crossings per orbit)
    const burstPhase = (this.state.planetAngle * 2) % (Math.PI * 2);
    this.state.radioBurstPulse = Math.pow(Math.max(0, Math.sin(burstPhase)), 5);

    if (this.prevBurstPhase > Math.PI * 1.5 && burstPhase < Math.PI * 0.5 && this.state.fluxActive) {
      this.emit('radioBurstPing', this.state.signalMatch);
    }
    this.prevBurstPhase = burstPhase;

    // Magnetic Anomaly Spikes (Systems 3-5)
    if (sys.hasAnomalies && this.state.fluxActive && !this.verifiedThisRun) {
      if (this.state.anomaly.active) {
        this.state.anomaly.timer -= dt;
        if (this.state.anomaly.timer <= 0) {
          this.state.anomaly.active = false;
          this.state.anomaly.freqDelta = 0;
          this.state.anomaly.dynamoDelta = 0;
          this.state.anomaly.cooldown = sys.anomalyIntervalSec;
        }
      } else {
        this.state.anomaly.cooldown -= dt;
        if (this.state.anomaly.cooldown <= 0) {
          this.state.anomaly.active = true;
          this.state.anomaly.timer = sys.anomalyDurationSec;
          this.state.anomaly.freqDelta = sys.anomalyFreqShift;
          this.state.anomaly.dynamoDelta = sys.anomalyDynamoShift;
          this.emit('anomalyStarted', sys);
          this.triggerConcept('magnetic_anomaly');
        }
      }
    }

    this.recomputeMetrics(dt);
    this.emit('stateChanged', this.state, sys);
  }

  private computeOrbitalPeriod(sys: ExoplanetSystem, orbitR: number): number {
    // Kepler's Third Law scaling: T = T0 * (r / 4.0)^1.5
    return Math.max(0.25, sys.basePeriodDays * Math.pow(orbitR / 4.0, 1.5));
  }

  private recomputeMetrics(dt: number): void {
    const sys = this.getCurrentSystem();
    const targets = this.getEffectiveTargets();

    const insideAlfven = this.state.orbitRadius <= sys.alfvenRadius;
    this.state.insideAlfven = insideAlfven;

    if (insideAlfven && !this.prevInsideAlfven && this.state.screen === 'playing') {
      this.emit('alfvenEntered');
      this.triggerConcept('alfven_zone');
      if (this.state.tutorialStep === 0) {
        this.state.tutorialStep = 1;
      }
    }
    this.prevInsideAlfven = insideAlfven;

    const fluxActive = insideAlfven && this.state.dynamoStrength >= sys.minDynamoForFlux;
    this.state.fluxActive = fluxActive;

    if (fluxActive && !this.prevFluxActive && this.state.screen === 'playing') {
      this.emit('fluxIgnited');
      this.triggerConcept('magnetic_flux_tube');
      if (this.state.tutorialStep === 1) {
        this.state.tutorialStep = 2;
      }
    }
    this.prevFluxActive = fluxActive;

    const targetFlux = fluxActive
      ? Math.min(1, 0.35 + (this.state.dynamoStrength / 5.0) * 0.65)
      : insideAlfven
        ? 0.14
        : 0;
    this.state.fluxIntensity += (targetFlux - this.state.fluxIntensity) * Math.min(1, dt > 0 ? dt * 6 : 1);

    // Compute match scores (0..1)
    const orbitErr = Math.abs(this.state.orbitRadius - targets.orbit) / (sys.orbitTolerance * 2.2);
    const dynamoErr = Math.abs(this.state.dynamoStrength - targets.dynamo) / (sys.dynamoTolerance * 2.2);
    const freqErr = Math.abs(this.state.receiverFreq - targets.freq) / (sys.freqTolerance * 2.4);

    this.state.orbitMatch = Math.max(0, 1 - orbitErr);
    this.state.dynamoMatch = Math.max(0, 1 - dynamoErr);
    this.state.freqMatch = Math.max(0, 1 - freqErr);

    if (!fluxActive) {
      this.state.signalMatch = insideAlfven ? this.state.orbitMatch * 0.25 : 0;
    } else {
      this.state.signalMatch =
        this.state.orbitMatch * 0.34 +
        this.state.dynamoMatch * 0.33 +
        this.state.freqMatch * 0.33;
    }

    // Lock progress accumulation
    if (dt > 0 && !this.verifiedThisRun && this.state.screen === 'playing') {
      if (fluxActive && this.state.signalMatch >= 0.78) {
        const rate = 22 + (this.state.signalMatch - 0.78) * 90;
        this.state.lockProgress = Math.min(100, this.state.lockProgress + dt * rate);
        if (this.state.lockProgress >= 35 && !this.save.seenConcepts.includes('radio_aurora')) {
          this.triggerConcept('radio_aurora');
        }
      } else {
        const decay = this.state.anomaly.active ? 10 : 6;
        this.state.lockProgress = Math.max(0, this.state.lockProgress - dt * decay);
      }

      if (this.state.lockProgress >= 100) {
        this.handleSystemVerified(sys);
      }
    }
  }

  private handleSystemVerified(sys: ExoplanetSystem): void {
    this.verifiedThisRun = true;
    this.state.anomaly.active = false;
    this.state.tutorialStep = 3;

    if (!this.save.verifiedIds.includes(sys.id)) {
      this.save.verifiedIds.push(sys.id);
      this.save.score += 250 + sys.index * 100;
    }
    if (sys.index === 0) {
      this.save.tutorialCompleted = true;
    }
    if (sys.index + 1 < EXOPLANET_SYSTEMS.length && this.save.unlockedIndex < sys.index + 1) {
      this.save.unlockedIndex = sys.index + 1;
    }

    this.state.score = this.save.score;
    this.state.verifiedCount = this.save.verifiedIds.length;
    void saveState(SAVE_KEY, this.save);

    const allComplete = this.save.verifiedIds.length >= EXOPLANET_SYSTEMS.length;
    this.emit('systemVerified', sys, allComplete);
  }
}
