import EventEmitter from 'eventemitter3';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { CONCEPT_POPUPS, ERAS } from '../data/education';
import {
  ConceptPopup,
  DefenseAllocation,
  DefenseKey,
  EraInfo,
  FlareForecast,
  FlareType,
  GameScreen,
  PersistedRecord,
  PresetName,
  SimSnapshot,
  SimTelemetry,
} from '../types';

const MAX_GYR = 4.5;
const CRITICAL_OCEAN = 25;
const BASE_GYR_PER_SEC = 0.044; // ~102s for full 4.5 Gyr at 1x speed
const RECORD_KEY = 'proxima_flare_balance_record_v1';

const DEFAULT_RECORD: PersistedRecord = {
  bestScore: 0,
  bestGyr: 0,
  tutorialCompleted: false,
};

export interface SimEvents {
  state: (snapshot: SimSnapshot) => void;
  flareWarning: (forecast: FlareForecast) => void;
  flareLaunch: (flare: FlareForecast) => void;
  flareOutcome: (info: { flare: FlareForecast; deflected: boolean; margin: number }) => void;
  eraChange: (era: EraInfo) => void;
  conceptPopup: (popup: ConceptPopup) => void;
  endRun: (info: { victory: boolean; snapshot: SimSnapshot }) => void;
  recordLoaded: (record: PersistedRecord) => void;
}

export class ProximaSimulation extends EventEmitter<SimEvents> {
  private screen: GameScreen = 'title';
  private paused = false;
  private speedMultiplier: 1 | 2 = 1;
  private billionYears = 0;
  private eraIndex = 0;
  private oceanRetention = 85;
  private score = 0;
  private flaresDeflected = 0;
  private flaresTotal = 0;
  private flareCounter = 0;
  private allocation: DefenseAllocation = { mag: 34, ozone: 33, flora: 33 };
  private forecast: FlareForecast;
  private activeFlare: FlareForecast | null = null;
  private activeFlareDamaged = false;
  private warningEmittedForId = -1;
  private seenConcepts = new Set<string>();
  private waveformPhase = 0;
  private magneticTension = 0.15;
  private record: PersistedRecord = { ...DEFAULT_RECORD };
  private telemetry: SimTelemetry;

  constructor() {
    super();
    this.forecast = this.createNextFlare(0, 7.5);
    this.telemetry = this.computeTelemetry();
    void this.hydrateRecord();
  }

  private async hydrateRecord(): Promise<void> {
    try {
      const saved = await loadState<PersistedRecord>(RECORD_KEY, DEFAULT_RECORD);
      this.record = {
        bestScore: Number.isFinite(saved?.bestScore) ? saved.bestScore : 0,
        bestGyr: Number.isFinite(saved?.bestGyr) ? saved.bestGyr : 0,
        tutorialCompleted: Boolean(saved?.tutorialCompleted),
      };
      this.emit('recordLoaded', { ...this.record });
    } catch {
      this.emit('recordLoaded', { ...this.record });
    }
  }

  public getRecord(): PersistedRecord {
    return { ...this.record };
  }

  public markTutorialCompleted(): void {
    if (!this.record.tutorialCompleted) {
      this.record.tutorialCompleted = true;
      void saveState(RECORD_KEY, this.record);
    }
  }

  public startNewRun(startPaused = false): void {
    this.screen = 'playing';
    this.paused = startPaused;
    this.speedMultiplier = 1;
    this.billionYears = 0;
    this.eraIndex = 0;
    this.oceanRetention = 85;
    this.score = 0;
    this.flaresDeflected = 0;
    this.flaresTotal = 0;
    this.flareCounter = 0;
    this.allocation = { mag: 34, ozone: 33, flora: 33 };
    this.activeFlare = null;
    this.activeFlareDamaged = false;
    this.warningEmittedForId = -1;
    this.seenConcepts.clear();
    this.waveformPhase = 0;
    this.magneticTension = 0.2;
    this.forecast = this.createNextFlare(0, 6.5);
    this.telemetry = this.computeTelemetry();
    this.emit('state', this.getSnapshot());
  }

  public setPaused(value: boolean): void {
    if (this.screen !== 'playing') return;
    this.paused = value;
    this.emit('state', this.getSnapshot());
  }

  public togglePause(): boolean {
    if (this.screen !== 'playing') return this.paused;
    this.paused = !this.paused;
    this.emit('state', this.getSnapshot());
    return this.paused;
  }

  public toggleSpeed(): 1 | 2 {
    this.speedMultiplier = this.speedMultiplier === 1 ? 2 : 1;
    this.emit('state', this.getSnapshot());
    return this.speedMultiplier;
  }

  public setPreset(preset: PresetName): void {
    if (preset === 'balanced') {
      this.allocation = { mag: 34, ozone: 33, flora: 33 };
    } else if (preset === 'magnet') {
      this.allocation = { mag: 68, ozone: 18, flora: 14 };
    } else if (preset === 'ozone') {
      this.allocation = { mag: 18, ozone: 68, flora: 14 };
    } else if (preset === 'flora') {
      this.allocation = { mag: 20, ozone: 20, flora: 60 };
    }
    this.telemetry = this.computeTelemetry();
    this.emit('state', this.getSnapshot());
  }

  public setDefenseValue(key: DefenseKey, rawValue: number): void {
    const target = Math.max(0, Math.min(100, Math.round(rawValue)));
    const remaining = 100 - target;
    const otherKeys: DefenseKey[] = (['mag', 'ozone', 'flora'] as DefenseKey[]).filter((k) => k !== key);
    const k1 = otherKeys[0];
    const k2 = otherKeys[1];
    const prevSum = this.allocation[k1] + this.allocation[k2];

    let v1: number;
    let v2: number;
    if (prevSum <= 0) {
      v1 = Math.floor(remaining / 2);
      v2 = remaining - v1;
    } else {
      v1 = Math.round((this.allocation[k1] / prevSum) * remaining);
      v2 = remaining - v1;
    }

    this.allocation = {
      ...this.allocation,
      [key]: target,
      [k1]: Math.max(0, v1),
      [k2]: Math.max(0, v2),
    };
    this.telemetry = this.computeTelemetry();
    this.emit('state', this.getSnapshot());
  }

  public step(dtSeconds: number, suppressPopups = false): void {
    const dt = Math.max(0, Math.min(dtSeconds, 0.25));
    this.waveformPhase += dt * (this.activeFlare ? 7.5 : 2.6);

    if (this.screen !== 'playing' || this.paused) {
      return;
    }

    const simDt = dt * this.speedMultiplier;
    this.billionYears = Math.min(MAX_GYR, this.billionYears + simDt * BASE_GYR_PER_SEC);

    // Check era progression
    const nextEraIdx = this.computeEraIndex(this.billionYears);
    if (nextEraIdx !== this.eraIndex) {
      this.eraIndex = nextEraIdx;
      const era = ERAS[this.eraIndex];
      this.score += 250;
      this.emit('eraChange', era);
      if (!suppressPopups && this.eraIndex === 2) {
        this.triggerConceptOnce('twilight_bloom');
      }
    }

    // Manage active flare vs. upcoming forecast countdown
    if (this.activeFlare) {
      this.activeFlare.activeTime -= simDt;
      this.magneticTension = 0.92;

      this.telemetry = this.computeTelemetry();
      const deficit = this.telemetry.incomingFlux - this.telemetry.effectiveDefense;
      if (deficit > 0) {
        // Atmospheric stripping during insufficiently shielded flare
        this.activeFlareDamaged = true;
        const drainRate = 0.28 + deficit * 0.145; // % per second
        this.oceanRetention = Math.max(0, this.oceanRetention - drainRate * simDt);
      } else {
        // Holding strong against the flare earns steady score
        this.score += (42 + Math.abs(deficit) * 1.4) * simDt;
      }

      if (this.activeFlare.activeTime <= 0) {
        const finished = this.activeFlare;
        const deflected = !this.activeFlareDamaged;
        if (deflected) {
          this.flaresDeflected += 1;
          this.score += 180 + Math.round(finished.power * 2);
        }
        this.emit('flareOutcome', {
          flare: finished,
          deflected,
          margin: this.telemetry.effectiveDefense - this.telemetry.incomingFlux,
        });
        this.activeFlare = null;
        this.activeFlareDamaged = false;
        const cooldown = Math.max(5.8, 9.2 - this.eraIndex * 0.8);
        this.forecast = this.createNextFlare(this.eraIndex, cooldown);
      }
    } else {
      this.forecast.timeUntilHit -= simDt;
      const proximity = 1 - Math.max(0, Math.min(1, this.forecast.timeUntilHit / 8));
      this.magneticTension = 0.18 + proximity * 0.62;

      // Trigger spectrometer warning at 4.2s before impact
      if (this.forecast.timeUntilHit <= 4.2 && this.warningEmittedForId !== this.forecast.id) {
        this.warningEmittedForId = this.forecast.id;
        this.emit('flareWarning', { ...this.forecast });
        if (!suppressPopups) {
          if (this.forecast.type === 'cme') this.triggerConceptOnce('cme_flare');
          else if (this.forecast.type === 'xray') this.triggerConceptOnce('xray_flare');
          else if (this.forecast.type === 'dual') this.triggerConceptOnce('dual_megaflare');
        }
      }

      // Calm-interval physics: slight solar wind baseline + twilight flora ocean recovery
      this.telemetry = this.computeTelemetry();
      const floraBonus = this.eraIndex >= 2 ? 1.45 : 1.0;
      const recovery = ((this.allocation.flora - 22) * 0.042) * floraBonus;
      const windLeak = Math.max(0, (18 - this.allocation.mag) * 0.035);
      const ozoneThermalPenalty = Math.max(0, (14 - this.allocation.ozone) * 0.03);
      const netOceanDelta = recovery - windLeak - ozoneThermalPenalty;

      this.oceanRetention = Math.max(0, Math.min(100, this.oceanRetention + netOceanDelta * simDt));
      this.score += (10 + (this.oceanRetention / 100) * 14) * simDt;

      // Launch flare when countdown hits 0
      if (this.forecast.timeUntilHit <= 0) {
        this.activeFlare = { ...this.forecast, activeTime: this.forecast.duration };
        this.activeFlareDamaged = false;
        this.flaresTotal += 1;
        this.emit('flareLaunch', { ...this.activeFlare });
      }
    }

    this.telemetry = this.computeTelemetry();

    // Check failure (Ocean Retention < 25%)
    if (this.oceanRetention < CRITICAL_OCEAN) {
      this.finishRun(false);
      return;
    }

    // Check victory (4.5 Billion Years survived)
    if (this.billionYears >= MAX_GYR) {
      this.score += Math.round(this.oceanRetention * 15);
      this.finishRun(true);
      return;
    }

    this.emit('state', this.getSnapshot());
  }

  private triggerConceptOnce(id: string): void {
    if (this.seenConcepts.has(id)) return;
    const popup = CONCEPT_POPUPS[id];
    if (!popup) return;
    this.seenConcepts.add(id);
    this.paused = true;
    this.emit('conceptPopup', popup);
  }

  private finishRun(victory: boolean): void {
    this.screen = victory ? 'victory' : 'gameover';
    this.paused = true;
    const roundedScore = Math.round(this.score);
    const roundedGyr = Number(this.billionYears.toFixed(2));
    if (roundedScore > this.record.bestScore || roundedGyr > this.record.bestGyr) {
      this.record = {
        ...this.record,
        bestScore: Math.max(this.record.bestScore, roundedScore),
        bestGyr: Math.max(this.record.bestGyr, roundedGyr),
      };
      void saveState(RECORD_KEY, this.record);
      this.emit('recordLoaded', { ...this.record });
    }
    const snap = this.getSnapshot();
    this.emit('state', snap);
    this.emit('endRun', { victory, snapshot: snap });
  }

  private computeEraIndex(gyr: number): number {
    for (let i = ERAS.length - 1; i >= 0; i--) {
      if (gyr >= ERAS[i].startGyr) return i;
    }
    return 0;
  }

  private createNextFlare(eraIdx: number, delaySec: number): FlareForecast {
    this.flareCounter += 1;
    let type: FlareType = 'cme';
    if (this.flareCounter === 1) {
      type = 'cme';
    } else if (this.flareCounter === 2) {
      type = 'xray';
    } else if (eraIdx >= 3 && this.flareCounter % 2 === 1) {
      type = 'dual';
    } else if (eraIdx === 2 && this.flareCounter % 3 === 0) {
      type = 'dual';
    } else {
      type = this.flareCounter % 2 === 0 ? 'xray' : 'cme';
    }

    const basePower = 44 + eraIdx * 8 + (this.flareCounter % 3) * 4;
    const power = Math.min(82, type === 'dual' ? basePower + 4 : basePower);
    const label =
      type === 'cme'
        ? 'CME PLASMA WAVE'
        : type === 'xray'
          ? 'X-RAY SUPERFLARE'
          : 'DUAL MEGA-FLARE';
    const intensityClass =
      power >= 74 ? 'CLASS X25' : power >= 62 ? 'CLASS X12' : power >= 52 ? 'CLASS X5' : 'CLASS M8';
    const recommended: DefenseKey = type === 'cme' ? 'mag' : type === 'xray' ? 'ozone' : 'mag';

    return {
      id: this.flareCounter,
      type,
      label,
      intensityClass,
      power,
      timeUntilHit: delaySec,
      duration: type === 'dual' ? 4.2 : 3.5,
      activeTime: 0,
      recommended,
    };
  }

  private computeTelemetry(): SimTelemetry {
    const { mag, ozone, flora } = this.allocation;
    const refFlare = this.activeFlare ?? this.forecast;

    // Effective planetary defense against the current or upcoming flare type
    let effectiveDefense: number;
    if (refFlare.type === 'cme') {
      effectiveDefense = mag * 1.12 + ozone * 0.25 + flora * 0.22;
    } else if (refFlare.type === 'xray') {
      effectiveDefense = ozone * 1.12 + mag * 0.24 + flora * 0.24;
    } else {
      // Dual mega-flare requires both magnetic + ozone synergy
      const balancedPair = Math.min(mag, ozone) * 0.55;
      effectiveDefense = mag * 0.68 + ozone * 0.68 + flora * 0.28 + balancedPair;
    }

    // Small twilight biosphere stability bonus
    if (this.eraIndex >= 2 && flora >= 20) {
      effectiveDefense += 5;
    }
    effectiveDefense = Math.max(0, Math.min(100, effectiveDefense));

    const incomingFlux = this.activeFlare
      ? this.activeFlare.power
      : Math.max(14, 18 + this.eraIndex * 3 + (this.forecast.timeUntilHit < 4 ? 10 : 0));

    const diff = effectiveDefense - incomingFlux;
    const balanceTilt = Math.max(-1, Math.min(1, diff / 32));
    const status: SimTelemetry['status'] =
      diff < -2 ? 'danger' : diff > 10 ? 'shielded' : 'balanced';

    const atmLossKgPerSec = Math.max(
      1,
      Math.round(diff < 0 ? 45 + Math.abs(diff) * 14 : Math.max(2, 18 - mag * 0.22)),
    );
    const xrayFluxWm2 = Number(
      (this.activeFlare ? (this.activeFlare.power / 10) * (this.activeFlare.type === 'cme' ? 0.9 : 1.7) : 1.4 + this.eraIndex * 0.35).toFixed(1),
    );
    const twilightTempC = Math.round(6 + ozone * 0.22 + (this.activeFlare ? 7 : 0) - Math.max(0, 20 - ozone) * 0.4);

    return {
      atmLossKgPerSec,
      xrayFluxWm2,
      twilightTempC,
      incomingFlux: Math.round(incomingFlux),
      effectiveDefense: Math.round(effectiveDefense),
      balanceTilt,
      status,
    };
  }

  public getSnapshot(): SimSnapshot {
    return {
      screen: this.screen,
      paused: this.paused,
      speedMultiplier: this.speedMultiplier,
      billionYears: this.billionYears,
      maxBillionYears: MAX_GYR,
      era: ERAS[this.eraIndex],
      oceanRetention: this.oceanRetention,
      criticalOcean: CRITICAL_OCEAN,
      score: Math.round(this.score),
      flaresDeflected: this.flaresDeflected,
      flaresTotal: this.flaresTotal,
      allocation: { ...this.allocation },
      forecast: { ...this.forecast },
      activeFlare: this.activeFlare ? { ...this.activeFlare } : null,
      telemetry: { ...this.telemetry },
      waveformPhase: this.waveformPhase,
      magneticTension: this.magneticTension,
    };
  }
}
