import { BANDS, MISSIONS } from './data/science';
import type { BandId, CapturedReading, MissionDef, ScreenMode, TelemetrySample } from './types';

export const ORBIT_HOURS = 18.0;
export const ECLIPSE_WARN_START = 0.30;
export const ECLIPSE_START = 0.42;
export const ECLIPSE_END = 0.58;
const MAX_SAMPLES = 220;
const SAMPLE_INTERVAL = 0.065; // seconds between scrolling telemetry points

export interface CaptureResult {
  ok: boolean;
  reason: 'outside_eclipse' | 'prism_off' | 'wrong_band' | 'high_noise' | 'captured';
  message: string;
  deltaScore: number;
  measuredDipPpm?: number;
  missionCompleted?: boolean;
  readyForDiagnosis?: boolean;
  newlyUnlockedArchives: string[];
}

export class ObservatorySimulation {
  screen: ScreenMode = 'title';
  paused = false;
  wizardOpen = false;

  score = 0;
  lives = 3; // Kept for standard GameHandle telemetry; gameplay stays forgiving & non-punitive
  missionIndex = 0;
  time = 0;
  orbitSpeedMultiplier = 1; // 1x or 2x

  // Orbital phase [0, 1) -> 0..18 hours; 0.50 = center of secondary eclipse behind star
  phase = 0.24;
  eclipseWarning = false;
  eclipseActive = false;
  private prevEclipseWarning = false;
  private prevEclipseActive = false;

  // Instrument state
  prismEnabled = false;
  selectedBand: BandId = 'ir38';
  filterTuning = 0; // -1..1 controlled by player
  interferenceTarget = 0; // -1..1 drifting stellar flare wave
  signalStability = 100; // 0..100%

  // Telemetry & captures
  samples: TelemetrySample[] = [];
  private sampleAccum = 0;
  capturedByBand: Partial<Record<BandId, CapturedReading>> = {};
  missionCapturedBands = new Set<BandId>();
  unlockedArchiveIds = new Set<string>();
  completedMissionIds = new Set<string>();

  // Visual feedback timers
  captureFlash = 0;
  errorFlash = 0;
  flarePulse = 0;

  // Callbacks to trigger SFX / UI alerts
  onEclipseAlert?: () => void;

  constructor() {
    this.seedInitialSamples();
  }

  get currentMission(): MissionDef {
    return MISSIONS[Math.min(this.missionIndex, MISSIONS.length - 1)];
  }

  get orbitalHours(): number {
    return this.phase * ORBIT_HOURS;
  }

  get eclipseFactor(): number {
    if (this.phase < ECLIPSE_START || this.phase > ECLIPSE_END) return 0;
    const ingress = 0.025;
    if (this.phase < ECLIPSE_START + ingress) {
      return (this.phase - ECLIPSE_START) / ingress;
    }
    if (this.phase > ECLIPSE_END - ingress) {
      return (ECLIPSE_END - this.phase) / ingress;
    }
    return 1;
  }

  private seedInitialSamples(): void {
    this.samples = [];
    for (let i = 0; i < MAX_SAMPLES; i++) {
      const fakeT = -((MAX_SAMPLES - i) * SAMPLE_INTERVAL);
      this.samples.push({
        t: fakeT,
        phase: (this.phase - (MAX_SAMPLES - i) * 0.002 + 1) % 1,
        fluxPpm: Math.sin(i * 0.35) * 4,
        isEclipse: false,
        bandId: this.selectedBand,
        stability: 100,
      });
    }
  }

  startGame(): void {
    this.screen = 'playing';
    this.missionIndex = 0;
    this.loadMission(0);
  }

  loadMission(index: number): void {
    this.missionIndex = Math.max(0, Math.min(index, MISSIONS.length - 1));
    const m = this.currentMission;
    this.missionCapturedBands.clear();
    if (!m.prismUnlocked) {
      this.prismEnabled = false;
      this.selectedBand = 'ir38';
    } else if (m.requiredBands.length > 0 && !m.requiresDiagnosis) {
      this.selectedBand = m.requiredBands[0];
    }
    if (!m.filterUnlocked) {
      this.filterTuning = 0;
    }
    // Position planet shortly before the eclipse warning so pacing feels responsive
    this.phase = 0.25;
    this.prevEclipseWarning = false;
    this.prevEclipseActive = false;
    this.updateEclipseFlags(false);
  }

  jumpToEclipse(): void {
    this.phase = 0.48;
    this.updateEclipseFlags(false);
    // Push a few eclipse samples so the curve visibly drops immediately
    for (let i = 0; i < 12; i++) {
      this.pushSample();
    }
  }

  setPrismEnabled(enabled: boolean): void {
    if (!this.currentMission.prismUnlocked && enabled) return;
    this.prismEnabled = enabled;
  }

  setSelectedBand(band: BandId): void {
    if (!this.currentMission.prismUnlocked && band !== 'ir38') return;
    this.selectedBand = band;
  }

  setFilterTuning(val: number): void {
    this.filterTuning = Math.max(-1, Math.min(1, val));
  }

  nudgeFilter(delta: number): void {
    this.setFilterTuning(this.filterTuning + delta);
  }

  toggleOrbitSpeed(): number {
    this.orbitSpeedMultiplier = this.orbitSpeedMultiplier === 1 ? 2 : 1;
    return this.orbitSpeedMultiplier;
  }

  step(dt: number): void {
    const safeDt = Math.min(Math.max(dt, 0), 0.1);
    if (this.paused) return;

    this.time += safeDt;
    if (this.captureFlash > 0) this.captureFlash = Math.max(0, this.captureFlash - safeDt * 1.8);
    if (this.errorFlash > 0) this.errorFlash = Math.max(0, this.errorFlash - safeDt * 2.2);

    // Orbital motion continues softly on title screen for a live animated backdrop
    const effectiveSpeed = this.screen === 'playing' && !this.wizardOpen ? this.orbitSpeedMultiplier : 0.65;
    const orbitDurationSec = 18.0; // 18 hours mapped to 18 seconds at 1x speed
    this.phase = (this.phase + (safeDt * effectiveSpeed) / orbitDurationSec) % 1;

    this.updateEclipseFlags(this.screen === 'playing' && !this.wizardOpen);

    // Update stellar interference wave
    const m = this.currentMission;
    const level = this.screen === 'playing' ? m.interferenceLevel : 0.12;
    this.interferenceTarget =
      Math.sin(this.time * 0.52) * 0.55 + Math.cos(this.time * 0.23 + 1.1) * 0.30;
    this.flarePulse = Math.max(0, Math.sin(this.time * 1.7) * 0.5 + 0.5) * level;

    if (m.filterUnlocked && this.screen === 'playing') {
      const mismatch = Math.abs(this.filterTuning - this.interferenceTarget);
      const rawStability = 100 - mismatch * 108 * Math.max(0.45, level);
      this.signalStability = Math.round(Math.max(15, Math.min(100, rawStability)));
    } else {
      this.signalStability = 100;
    }

    // Push live scrolling telemetry points
    this.sampleAccum += safeDt;
    while (this.sampleAccum >= SAMPLE_INTERVAL) {
      this.sampleAccum -= SAMPLE_INTERVAL;
      this.pushSample();
    }
  }

  private updateEclipseFlags(emitAlerts: boolean): void {
    this.eclipseActive = this.phase >= ECLIPSE_START && this.phase <= ECLIPSE_END;
    this.eclipseWarning = this.phase >= ECLIPSE_WARN_START && this.phase < ECLIPSE_START;

    if (emitAlerts) {
      if ((this.eclipseWarning && !this.prevEclipseWarning) || (this.eclipseActive && !this.prevEclipseActive)) {
        this.onEclipseAlert?.();
      }
    }
    this.prevEclipseWarning = this.eclipseWarning;
    this.prevEclipseActive = this.eclipseActive;
  }

  private computeInstantFluxPpm(): number {
    const band = BANDS[this.selectedBand];
    // Real JWST 55 Cancri e signature follows the outgassed CO/CO2 atmosphere model
    const trueDip = band.atmosphereDipPpm;
    const ec = this.eclipseFactor;

    // Outside eclipse: slight phase-curve thermal glow rising near secondary eclipse (dayside facing us)
    const phaseCurveGlow = Math.cos((this.phase - 0.5) * Math.PI * 2) * 14;
    const dip = -ec * trueDip;

    // Stellar interference noise scales inversely with signal stability
    const noiseAmp = ((100 - this.signalStability) * 1.15) + this.currentMission.interferenceLevel * 12;
    const deterministicNoise =
      Math.sin(this.time * 17.3) * noiseAmp * 0.55 +
      Math.cos(this.time * 29.7 + this.phase * 12) * noiseAmp * 0.45;

    return phaseCurveGlow + dip + deterministicNoise;
  }

  private pushSample(): void {
    const fluxPpm = this.computeInstantFluxPpm();
    this.samples.push({
      t: this.time,
      phase: this.phase,
      fluxPpm,
      isEclipse: this.eclipseActive,
      bandId: this.selectedBand,
      stability: this.signalStability,
    });
    if (this.samples.length > MAX_SAMPLES) {
      this.samples.shift();
    }
  }

  attemptCapture(): CaptureResult {
    const m = this.currentMission;

    if (m.requirePrismOn && !this.prismEnabled) {
      this.applyGentlePenalty();
      return {
        ok: false,
        reason: 'prism_off',
        message: 'Turn ON the Prism Splitter first to isolate infrared bands! (−5 Science Pts)',
        deltaScore: -5,
        newlyUnlockedArchives: [],
      };
    }

    if (!this.eclipseActive) {
      this.applyGentlePenalty();
      return {
        ok: false,
        reason: 'outside_eclipse',
        message: 'Wait until the Star Alert Ring glows ECLIPSE ACTIVE (planet behind star)! (−5 Science Pts)',
        deltaScore: -5,
        newlyUnlockedArchives: [],
      };
    }

    if (m.filterUnlocked && this.signalStability < 75) {
      this.applyGentlePenalty();
      return {
        ok: false,
        reason: 'high_noise',
        message: `Stellar interference too high (${this.signalStability}%). Slide the Interference Filter to 75%+! (−5 Science Pts)`,
        deltaScore: -5,
        newlyUnlockedArchives: [],
      };
    }

    // Successful eclipse capture!
    const band = BANDS[this.selectedBand];
    const measuredDip = Math.round(band.atmosphereDipPpm + (100 - this.signalStability) * 0.15);
    this.capturedByBand[this.selectedBand] = {
      bandId: this.selectedBand,
      measuredDipPpm: measuredDip,
      stabilityPct: this.signalStability,
    };
    this.missionCapturedBands.add(this.selectedBand);
    this.captureFlash = 1.0;

    const pointsEarned = 50 + Math.round(this.signalStability * 0.5);
    this.score += pointsEarned;

    const allRequiredCaptured = m.requiredBands.every(
      (b) => this.missionCapturedBands.has(b) || Boolean(this.capturedByBand[b])
    );

    const newlyUnlockedArchives: string[] = [];
    let missionCompleted = false;
    let readyForDiagnosis = false;

    if (allRequiredCaptured) {
      if (m.requiresDiagnosis) {
        readyForDiagnosis = true;
      } else {
        missionCompleted = true;
        this.completedMissionIds.add(m.id);
        for (const archId of m.unlocksArchiveIds) {
          if (!this.unlockedArchiveIds.has(archId)) {
            this.unlockedArchiveIds.add(archId);
            newlyUnlockedArchives.push(archId);
          }
        }
      }
    }

    return {
      ok: true,
      reason: 'captured',
      message: `Captured ${band.wavelengthUm} (${band.shortName}): −${measuredDip} ppm dip! (+${pointsEarned} Science Pts)`,
      deltaScore: pointsEarned,
      measuredDipPpm: measuredDip,
      missionCompleted,
      readyForDiagnosis,
      newlyUnlockedArchives,
    };
  }

  submitDiagnosis(choiceId: string): {
    correct: boolean;
    feedback: string;
    newlyUnlockedArchives: string[];
    allMissionsDone: boolean;
  } {
    const m = this.currentMission;
    const choice = m.diagnosis?.choices.find((c) => c.id === choiceId);
    if (!choice) {
      return { correct: false, feedback: 'Select a hypothesis.', newlyUnlockedArchives: [], allMissionsDone: false };
    }

    if (!choice.correct) {
      this.applyGentlePenalty();
      return {
        correct: false,
        feedback: choice.feedback,
        newlyUnlockedArchives: [],
        allMissionsDone: false,
      };
    }

    this.score += 120;
    this.captureFlash = 1.0;
    this.completedMissionIds.add(m.id);
    const newlyUnlockedArchives: string[] = [];
    for (const archId of m.unlocksArchiveIds) {
      if (!this.unlockedArchiveIds.has(archId)) {
        this.unlockedArchiveIds.add(archId);
        newlyUnlockedArchives.push(archId);
      }
    }

    const allMissionsDone = this.missionIndex >= MISSIONS.length - 1;
    if (allMissionsDone) {
      this.screen = 'victory';
    }

    return {
      correct: true,
      feedback: choice.feedback,
      newlyUnlockedArchives,
      allMissionsDone,
    };
  }

  isDiagnosisReady(): boolean {
    const m = this.currentMission;
    if (!m.requiresDiagnosis) return false;
    return m.requiredBands.every((b) => Boolean(this.capturedByBand[b]));
  }

  private applyGentlePenalty(): void {
    this.score = Math.max(0, this.score - 5);
    this.errorFlash = 1.0;
  }
}
