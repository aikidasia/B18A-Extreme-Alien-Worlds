import EventEmitter from 'eventemitter3';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { PLANETS } from './data';
import type {
  ArrivalTick,
  ConceptId,
  PlanetId,
  PlanetSpec,
  SavedProgress,
  ScreenState,
  SimSnapshot,
  TutorialStepId,
} from './types';

const DEFAULT_SAVE: SavedProgress = {
  schemaVersion: 1,
  bestScore: 0,
  unlockedLogs: ['pulsar_base'],
  completedRuns: 0,
};

export interface SimEvents {
  tick: [residual: number];
  staticSurge: [];
  recalibrated: [];
  planetDiscovered: [planet: PlanetSpec];
  lockFailed: [reason: string];
  conceptOpened: [id: ConceptId];
  tutorialChanged: [step: TutorialStepId];
  stateChanged: [snap: SimSnapshot];
  victory: [];
}

export class PulsarSimulation extends EventEmitter<SimEvents> {
  screen: ScreenState = 'title';
  score = 0;
  bestScore = 0;
  completedRuns = 0;
  stageIndex = 0;
  discovered: PlanetId[] = [];
  unlockedLogs: Set<string> = new Set(['pulsar_base']);
  unreadLogs = 0;

  // Timing & animation state
  elapsed = 0;
  pulsarAngle = 0;
  beamFlash = 0;
  recalFlash = 0;
  lockFlash = 0;
  planetAngles: Record<PlanetId, number> = {
    draugr: 0.4,
    poltergeist: 2.1,
    phobetor: 4.3,
  };

  // Oscilloscope & signal controls
  filterValue = 72; // Start off-target in Stage 1 (target is 42) so player tunes it
  targetFreq = PLANETS[0].targetFreq;
  noiseLevel = 0.35;
  staticSurge = 0;
  baselineDrift = 0;
  signalClarity = 0;
  recalCooldown = 0;
  stabilizeShield = 0;

  // Ticks scrolling across the oscilloscope
  ticks: ArrivalTick[] = [];
  private tickTimer = 0;
  private surgeTimer = 5.5;

  // Onboarding & educational popups
  tutorialStep: TutorialStepId = 'read_ticks';
  activeConcept: ConceptId | null = null;
  pendingDiscovery: PlanetId | null = null;
  private shownConcepts: Set<ConceptId> = new Set();
  private paused = false;
  private unsubscribeAutoSave: (() => void) | null = null;

  constructor() {
    super();
    this.seedInitialTicks();
    this.recomputeClarity();
  }

  async hydrateSave(): Promise<void> {
    const raw = await loadState<SavedProgress>('pulsar_save_v1', DEFAULT_SAVE);
    if (raw && typeof raw === 'object') {
      this.bestScore = Number.isFinite(raw.bestScore) ? raw.bestScore : 0;
      this.completedRuns = Number.isFinite(raw.completedRuns) ? raw.completedRuns : 0;
      if (Array.isArray(raw.unlockedLogs)) {
        for (const id of raw.unlockedLogs) {
          if (typeof id === 'string') this.unlockedLogs.add(id);
        }
      }
    }
    this.unsubscribeAutoSave = registerAutoSave(
      () => ({
        pulsar_save_v1: this.buildSavePayload(),
      }),
      { intervalMs: 12000 }
    );
    this.emitState();
  }

  private buildSavePayload(): SavedProgress {
    return {
      schemaVersion: 1,
      bestScore: Math.max(this.bestScore, this.score),
      unlockedLogs: Array.from(this.unlockedLogs),
      completedRuns: this.completedRuns,
    };
  }

  private persistProgress(): void {
    void saveState('pulsar_save_v1', this.buildSavePayload());
  }

  get currentPlanet(): PlanetSpec {
    return PLANETS[Math.min(this.stageIndex, PLANETS.length - 1)];
  }

  get isModalOpen(): boolean {
    return this.activeConcept !== null || this.pendingDiscovery !== null;
  }

  startNewGame(): void {
    this.screen = 'playing';
    this.score = 0;
    this.stageIndex = 0;
    this.discovered = [];
    this.pendingDiscovery = null;
    this.activeConcept = null;
    this.shownConcepts.clear();
    this.tutorialStep = 'read_ticks';
    this.setupStage(0, true);
    this.emit('tutorialChanged', this.tutorialStep);
    this.emitState();
  }

  private setupStage(index: number, isTutorialStart = false): void {
    this.stageIndex = index;
    const planet = this.currentPlanet;
    this.targetFreq = planet.targetFreq;
    // Place filter away from target so player actively tunes
    this.filterValue = planet.targetFreq > 50 ? 22 : 76;
    this.staticSurge = isTutorialStart ? 0.18 : 0.24;
    this.baselineDrift = 0;
    this.recalCooldown = 0;
    this.stabilizeShield = isTutorialStart ? 0 : 1.5;
    this.surgeTimer = isTutorialStart ? 8 : 4.2;
    this.recomputeClarity();
  }

  setFilterValue(val: number): void {
    const clamped = Math.max(0, Math.min(100, Math.round(val)));
    if (clamped === this.filterValue) return;
    this.filterValue = clamped;
    this.recomputeClarity();

    // Advance tutorial step 2 once player tunes close to target
    if (
      this.screen === 'playing' &&
      this.tutorialStep === 'tune_filter' &&
      Math.abs(this.filterValue - this.targetFreq) <= 8
    ) {
      this.tutorialStep = 'recalibrate';
      // Introduce a clear visible baseline drift & static burst so Recalibrate feels purposeful
      this.baselineDrift = 0.56;
      this.staticSurge = 0.62;
      this.recomputeClarity();
      this.emit('staticSurge');
      this.emit('tutorialChanged', this.tutorialStep);
    }
    this.emitState();
  }

  nudgeFilter(delta: number): void {
    this.setFilterValue(this.filterValue + delta);
  }

  advanceTutorialFromRead(): void {
    if (this.tutorialStep === 'read_ticks') {
      this.tutorialStep = 'tune_filter';
      this.staticSurge = 0.25;
      this.emit('tutorialChanged', this.tutorialStep);
      this.emitState();
    }
  }

  skipTutorial(): void {
    if (this.tutorialStep !== 'done') {
      this.tutorialStep = 'done';
      this.baselineDrift = 0;
      this.staticSurge = 0.12;
      this.recomputeClarity();
      this.emit('tutorialChanged', 'done');
      this.emitState();
    }
  }

  recalibrate(): boolean {
    if (this.screen !== 'playing' || this.isModalOpen) return false;
    if (this.recalCooldown > 0) return false;

    this.baselineDrift = 0;
    this.staticSurge = 0;
    this.recalFlash = 1.0;
    this.stabilizeShield = 4.5;
    this.recalCooldown = 2.4;
    this.recomputeClarity();
    this.emit('recalibrated');

    if (this.tutorialStep === 'recalibrate') {
      this.tutorialStep = 'lock_signal';
      this.emit('tutorialChanged', this.tutorialStep);
    }
    this.emitState();
    return true;
  }

  tryLockSignal(): boolean {
    if (this.screen !== 'playing' || this.isModalOpen) return false;

    if (this.signalClarity < 72) {
      const freqDiff = Math.abs(this.filterValue - this.targetFreq);
      let msg = 'Signal clarity must reach 72% to confirm planet!';
      if (Math.abs(this.baselineDrift) > 0.24) {
        msg = 'Wave is drifting off-center — tap Recalibrate first!';
      } else if (freqDiff > 10) {
        msg = `Tune Noise Filter closer to ${Math.round(this.targetFreq * 10)} MHz!`;
      } else if (this.staticSurge > 0.35) {
        msg = 'Heavy cosmic static! Tap Recalibrate to clear interference.';
      }
      this.emit('lockFailed', msg);
      return false;
    }

    const planet = this.currentPlanet;
    if (!this.discovered.includes(planet.id)) {
      this.discovered.push(planet.id);
    }
    const bonus = Math.round(350 + this.signalClarity * 4);
    this.score += bonus;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
    }
    if (!this.unlockedLogs.has(planet.id)) {
      this.unlockedLogs.add(planet.id);
      this.unreadLogs += 1;
    }

    this.lockFlash = 1.0;
    this.pendingDiscovery = planet.id;
    if (this.tutorialStep !== 'done') {
      this.tutorialStep = 'done';
      this.emit('tutorialChanged', 'done');
    }

    this.persistProgress();
    this.emit('planetDiscovered', planet);
    this.emitState();
    return true;
  }

  continueAfterDiscovery(): void {
    if (!this.pendingDiscovery) return;
    this.pendingDiscovery = null;

    if (this.stageIndex + 1 < PLANETS.length) {
      const nextStage = this.stageIndex + 1;
      this.setupStage(nextStage, false);

      // Trigger educational concept pop-ups at natural stage milestones
      if (nextStage === 1 && !this.shownConcepts.has('zombie_worlds')) {
        this.openConcept('zombie_worlds');
      } else if (nextStage === 2 && !this.shownConcepts.has('timing_residual')) {
        this.openConcept('timing_residual');
      }
    } else {
      this.screen = 'gameover';
      this.completedRuns += 1;
      this.bestScore = Math.max(this.bestScore, this.score);
      this.persistProgress();
      this.emit('victory');
    }
    this.emitState();
  }

  openConcept(id: ConceptId): void {
    this.shownConcepts.add(id);
    this.activeConcept = id;
    this.emit('conceptOpened', id);
    this.emitState();
  }

  dismissConcept(): void {
    if (this.activeConcept) {
      this.activeConcept = null;
      this.emitState();
    }
  }

  markLogsRead(): void {
    if (this.unreadLogs > 0) {
      this.unreadLogs = 0;
      this.emitState();
    }
  }

  pause(): void {
    this.paused = true;
  }

  resume(): void {
    this.paused = false;
  }

  private seedInitialTicks(): void {
    this.ticks = [];
    const count = 18;
    for (let i = 0; i < count; i++) {
      const xNorm = i / count;
      this.ticks.push({
        xNorm,
        residual: Math.sin(xNorm * Math.PI * 2 * PLANETS[0].waveFreq) * PLANETS[0].waveAmp,
        intensity: 0.7,
        noisy: false,
      });
    }
  }

  sampleResidual(xNorm: number): number {
    const p = this.currentPlanet;
    const phase = (xNorm * p.waveFreq - this.elapsed * 0.42) * Math.PI * 2;
    return Math.sin(phase) * p.waveAmp;
  }

  private recomputeClarity(): void {
    const freqErr = Math.abs(this.filterValue - this.targetFreq);
    const filterScore = Math.max(0, 1 - Math.max(0, freqErr - 4) / 36);
    const driftPenalty = Math.min(0.65, Math.abs(this.baselineDrift) * 0.95);
    const surgePenalty = Math.min(0.55, this.staticSurge * 0.65);

    this.noiseLevel = Math.max(
      0.04,
      Math.min(1, (1 - filterScore) * 0.65 + this.staticSurge * 0.55)
    );

    const rawClarity = filterScore * (1 - driftPenalty) * (1 - surgePenalty * 0.7);
    this.signalClarity = Math.round(Math.max(0, Math.min(100, rawClarity * 100)));
  }

  step(dt: number): void {
    if (this.paused) return;
    const safeDt = Math.min(dt, 0.1);
    this.elapsed += safeDt;

    // Spin pulsar & orbit planets smoothly even on title screen
    this.pulsarAngle = (this.pulsarAngle + safeDt * 4.8) % (Math.PI * 2);
    for (const p of PLANETS) {
      this.planetAngles[p.id] = (this.planetAngles[p.id] + safeDt * p.orbitSpeed) % (Math.PI * 2);
    }

    this.beamFlash = Math.max(0, this.beamFlash - safeDt * 3.8);
    this.recalFlash = Math.max(0, this.recalFlash - safeDt * 2.2);
    this.lockFlash = Math.max(0, this.lockFlash - safeDt * 1.6);

    // Scroll arrival ticks across oscilloscope
    const tickScrollSpeed = 0.22;
    for (const tick of this.ticks) {
      tick.xNorm -= safeDt * tickScrollSpeed;
      tick.intensity = Math.max(0.25, tick.intensity - safeDt * 0.35);
    }
    this.ticks = this.ticks.filter((t) => t.xNorm >= -0.04);

    // Emit a new pulsar radio arrival tick every ~0.34s
    this.tickTimer += safeDt;
    if (this.tickTimer >= 0.34) {
      this.tickTimer -= 0.34;
      this.beamFlash = 1.0;
      const baseRes = this.sampleResidual(1.0);
      const jitter = (Math.sin(this.elapsed * 37.3) * 0.5 + Math.cos(this.elapsed * 71.1) * 0.5) * this.noiseLevel * 0.45;
      this.ticks.push({
        xNorm: 1.0,
        residual: Math.max(-0.95, Math.min(0.95, baseRes + this.baselineDrift + jitter)),
        intensity: 1.0,
        noisy: this.noiseLevel > 0.45,
      });
      if (this.screen === 'playing' && !this.isModalOpen) {
        this.emit('tick', baseRes);
      }
    }

    // Gameplay-only noise & drift simulation
    if (this.screen === 'playing' && !this.isModalOpen) {
      const planet = this.currentPlanet;

      if (this.recalCooldown > 0) {
        this.recalCooldown = Math.max(0, this.recalCooldown - safeDt);
      }
      if (this.stabilizeShield > 0) {
        this.stabilizeShield = Math.max(0, this.stabilizeShield - safeDt);
      }

      // Gentle target frequency drift in Stages 2 & 3
      if (planet.freqDriftAmp > 0) {
        this.targetFreq =
          planet.targetFreq + Math.sin(this.elapsed * planet.freqDriftSpeed) * planet.freqDriftAmp;
      } else {
        this.targetFreq = planet.targetFreq;
      }

      // Hold static calm during tutorial steps 1, 2, and 4 so onboarding is predictable
      const tutorialHold =
        this.tutorialStep === 'read_ticks' ||
        this.tutorialStep === 'tune_filter' ||
        this.tutorialStep === 'lock_signal';

      if (!tutorialHold && this.tutorialStep !== 'recalibrate') {
        if (this.stabilizeShield <= 0) {
          this.surgeTimer -= safeDt;
          if (this.surgeTimer <= 0) {
            this.surgeTimer = Math.max(4.5, 8.5 - this.stageIndex * 1.4);
            this.staticSurge = Math.min(0.82, this.staticSurge + 0.42 + planet.staticRate * 0.5);
            const driftDir = Math.sin(this.elapsed * 3.1) >= 0 ? 1 : -1;
            this.baselineDrift = Math.max(
              -0.65,
              Math.min(0.65, this.baselineDrift + driftDir * (0.32 + planet.staticRate * 0.4))
            );
            this.emit('staticSurge');
          }
          // Slow natural decay of static surge
          this.staticSurge = Math.max(0.08, this.staticSurge - safeDt * 0.045);
        }
      }

      this.recomputeClarity();
    }
  }

  getSnapshot(): SimSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      bestScore: this.bestScore,
      stageIndex: this.stageIndex,
      discovered: [...this.discovered],
      filterValue: this.filterValue,
      targetFreq: this.targetFreq,
      noiseLevel: this.noiseLevel,
      staticSurge: this.staticSurge,
      baselineDrift: this.baselineDrift,
      signalClarity: this.signalClarity,
      recalCooldown: this.recalCooldown,
      tutorialStep: this.tutorialStep,
      activeConcept: this.activeConcept,
      pendingDiscovery: this.pendingDiscovery,
      unreadLogs: this.unreadLogs,
      canLock: this.signalClarity >= 72,
    };
  }

  private emitState(): void {
    this.emit('stateChanged', this.getSnapshot());
  }

  dispose(): void {
    if (this.unsubscribeAutoSave) {
      this.unsubscribeAutoSave();
      this.unsubscribeAutoSave = null;
    }
  }
}
