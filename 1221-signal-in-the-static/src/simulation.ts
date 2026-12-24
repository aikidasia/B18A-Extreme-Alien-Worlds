import {
  CONCEPT_POPUPS,
  EARTH_RFI_BANDS,
  HYDROXYL_MASER_BANDS,
  SECTORS,
  TUTORIAL_STEPS,
  getRankForReputation,
} from './data';
import type {
  ActiveSignal,
  ClassificationResult,
  ConceptPopup,
  GameStateSnapshot,
  PersistentSave,
  ScreenState,
  SectorDef,
  SignalCategory,
  SignalSubtype,
  TelemetryReadout,
} from './types';

export interface SimCallbacks {
  onConceptPopup?: (popup: ConceptPopup) => void;
  onStormStart?: () => void;
  onTutorialAdvance?: (step: number) => void;
  onSignalLocked?: (signal: ActiveSignal) => void;
  onFeedback?: (msg: string, tone: 'ok' | 'warn' | 'err' | 'info') => void;
  onStateChange?: () => void;
}

export class SetiSimulation {
  screen: ScreenState = 'title';
  reputation = 0;
  lives = 4;
  maxLives = 4;
  sectorIndex = 0;
  discoveries = 0;
  streak = 0;
  totalClassified = 0;
  correctClassified = 0;
  shiftTime = 0;
  paused = false;

  // Player scanner controls
  reticleFreq = 0.5;
  viewCenter = 0.5;
  zoom: 1 | 2 | 4 = 1;
  earthFilterOn = false;
  maserFilterOn = false;
  averagingOn = false;

  // Multi-beam verification state
  beamCheckTimer = 0; // > 0 means dish is currently pointed OFF-SOURCE
  beamCheckTargetId: string | null = null;
  beamCheckMessage = '';

  // Solar static storm state
  stormTimer = 0;
  stormActive = false;
  stormIntensity = 0; // 0..1 smooth ramp

  // Signals
  signals: ActiveSignal[] = [];
  private nextSigId = 1;
  private spawnCooldown = 0;

  // Tutorial & educational popups
  tutorialActive = false;
  tutorialStep = 0;
  seenPopups = new Set<string>();
  activePopup: ConceptPopup | null = null;

  // Persistent lifetime stats
  bestReputation = 0;
  highestSector = 0;
  totalPublished = 0;
  tutorialCompleted = false;

  private callbacks: SimCallbacks;
  private rngState = 133791;

  constructor(callbacks: SimCallbacks = {}) {
    this.callbacks = callbacks;
    this.setupTitleDemoSignals();
  }

  private rand(): number {
    // Deterministic LCG for smooth repeatable simulations
    this.rngState = (this.rngState * 1664525 + 1013904223) >>> 0;
    return this.rngState / 4294967296;
  }

  private randRange(min: number, max: number): number {
    return min + this.rand() * (max - min);
  }

  hydrateSave(save: Partial<PersistentSave>): void {
    this.bestReputation = Number.isFinite(save.bestReputation) ? (save.bestReputation as number) : 0;
    this.highestSector = Number.isFinite(save.highestSector)
      ? Math.min(SECTORS.length - 1, Math.max(0, save.highestSector as number))
      : 0;
    this.totalPublished = Number.isFinite(save.totalPublished) ? (save.totalPublished as number) : 0;
    this.tutorialCompleted = Boolean(save.tutorialCompleted);
    if (Array.isArray(save.seenPopups)) {
      this.seenPopups = new Set(save.seenPopups.filter((x) => typeof x === 'string'));
    }
  }

  exportSave(): PersistentSave {
    return {
      schemaVersion: 1,
      bestReputation: Math.max(this.bestReputation, this.reputation),
      highestSector: Math.max(this.highestSector, this.sectorIndex),
      totalPublished: this.totalPublished,
      tutorialCompleted: this.tutorialCompleted,
      seenPopups: Array.from(this.seenPopups),
    };
  }

  get currentSector(): SectorDef {
    return SECTORS[Math.min(this.sectorIndex, SECTORS.length - 1)];
  }

  get rankTitle(): string {
    return getRankForReputation(this.reputation);
  }

  getViewBounds(): { min: number; max: number } {
    const half = 0.5 / this.zoom;
    let center = this.viewCenter;
    if (center - half < 0) center = half;
    if (center + half > 1) center = 1 - half;
    return { min: center - half, max: center + half };
  }

  normToMhz(norm: number): number {
    const sec = this.currentSector;
    return sec.baseMhz + (norm * sec.spanKhz) / 1000;
  }

  isInEarthBand(norm: number): boolean {
    return EARTH_RFI_BANDS.some(([a, b]) => norm >= a && norm <= b);
  }

  isInMaserBand(norm: number): boolean {
    return HYDROXYL_MASER_BANDS.some(([a, b]) => norm >= a && norm <= b);
  }

  private setupTitleDemoSignals(): void {
    this.signals = [
      this.createSignal('cell_tower', 0.14),
      this.createSignal('technosignature', 0.36),
      this.createSignal('hydroxyl_maser', 0.50),
      this.createSignal('technosignature', 0.71),
      this.createSignal('gps_satellite', 0.81),
    ];
    this.signals[1].driftPerSec = 0.008;
    this.signals[3].driftPerSec = -0.007;
  }

  startGame(skipTutorial = false): void {
    this.screen = 'playing';
    this.reputation = 0;
    this.lives = this.maxLives;
    this.sectorIndex = 0;
    this.discoveries = 0;
    this.streak = 0;
    this.totalClassified = 0;
    this.correctClassified = 0;
    this.shiftTime = 0;
    this.paused = false;
    this.zoom = 1;
    this.viewCenter = 0.5;
    this.reticleFreq = 0.5;
    this.earthFilterOn = false;
    this.maserFilterOn = false;
    this.averagingOn = false;
    this.beamCheckTimer = 0;
    this.beamCheckTargetId = null;
    this.beamCheckMessage = '';
    this.stormActive = false;
    this.stormIntensity = 0;
    this.stormTimer = 0;
    this.activePopup = null;

    if (!skipTutorial) {
      this.tutorialActive = true;
      this.tutorialStep = 0;
      this.setupTutorialSignals();
    } else {
      this.tutorialActive = false;
      this.tutorialStep = TUTORIAL_STEPS.length;
      this.populateSectorSignals();
    }
    this.callbacks.onStateChange?.();
  }

  startSector(index: number): void {
    this.sectorIndex = Math.min(SECTORS.length - 1, Math.max(0, index));
    this.highestSector = Math.max(this.highestSector, this.sectorIndex);
    this.screen = 'playing';
    this.discoveries = 0;
    this.lives = this.maxLives;
    this.zoom = 1;
    this.viewCenter = 0.5;
    this.reticleFreq = 0.5;
    this.beamCheckTimer = 0;
    this.beamCheckTargetId = null;
    this.beamCheckMessage = '';
    this.stormActive = false;
    this.stormIntensity = 0;
    this.stormTimer = 0;
    this.tutorialActive = false;
    this.populateSectorSignals();

    if (this.currentSector.allowMultiBeam) {
      this.triggerConceptOnce('multi_beam');
    }
    this.callbacks.onStateChange?.();
  }

  private setupTutorialSignals(): void {
    this.signals = [];
    const earthSig = this.createSignal('cell_tower', 0.14);
    earthSig.strength = 0.92;
    earthSig.tutorialTag = 'earth_demo';

    const technoSig = this.createSignal('technosignature', 0.64);
    technoSig.driftPerSec = -0.0085;
    technoSig.strength = 0.94;
    technoSig.tutorialTag = 'techno_demo';

    this.signals.push(earthSig, technoSig);
    this.spawnCooldown = 999;
  }

  private populateSectorSignals(): void {
    this.signals = [];
    const sec = this.currentSector;
    // Always guarantee at least 1 technosignature + 1 Earth RFI + optional sector flavors
    this.signals.push(this.createSignal('technosignature'));
    this.signals.push(this.createSignal(this.rand() < 0.55 ? 'cell_tower' : 'gps_satellite'));

    if (sec.allowPulsars) {
      this.signals.push(this.createSignal('pulsar'));
      this.triggerConceptOnce('pulsar');
    }
    if (sec.allowMasers && this.signals.length < sec.maxActiveSignals) {
      this.signals.push(this.createSignal('hydroxyl_maser'));
      this.triggerConceptOnce('hydroxyl_maser');
    }
    if (sec.allowMultiBeam && this.signals.length < sec.maxActiveSignals) {
      this.signals.push(this.createSignal('drifting_satellite'));
    }
    this.spawnCooldown = 3.5;
  }

  private createSignal(subtype: SignalSubtype, forcedFreq?: number): ActiveSignal {
    const id = `sig_${this.nextSigId++}`;
    const sec = this.currentSector;
    const faintScale = Math.max(0.58, 1 - this.sectorIndex * 0.11);

    if (subtype === 'cell_tower') {
      const band = this.rand() < 0.5 ? EARTH_RFI_BANDS[0] : EARTH_RFI_BANDS[1];
      const baseFreq = forcedFreq ?? this.randRange(band[0] + 0.015, band[1] - 0.015);
      return {
        id,
        subtype,
        category: 'earth',
        label: 'Terrestrial Cell Tower',
        baseFreq,
        currentFreq: baseFreq,
        driftPerSec: 0,
        curveAmp: 0,
        curveSpeed: 0,
        bandwidth: 0.0075,
        strength: this.randRange(0.76, 0.94),
        pulsePeriod: 0,
        pulseDuty: 1,
        phase: this.rand() * Math.PI * 2,
        age: 0,
        vanishesOffSource: false,
        beamVerified: false,
        classified: false,
      };
    }

    if (subtype === 'gps_satellite') {
      const band = this.rand() < 0.5 ? EARTH_RFI_BANDS[0] : EARTH_RFI_BANDS[1];
      const baseFreq = forcedFreq ?? this.randRange(band[0] + 0.015, band[1] - 0.015);
      return {
        id,
        subtype,
        category: 'earth',
        label: 'GPS Navigation Beacon',
        baseFreq,
        currentFreq: baseFreq,
        driftPerSec: 0,
        curveAmp: 0,
        curveSpeed: 0,
        bandwidth: 0.011,
        strength: this.randRange(0.7, 0.88),
        pulsePeriod: 1.6,
        pulseDuty: 0.55,
        phase: this.rand() * 1.6,
        age: 0,
        vanishesOffSource: false,
        beamVerified: false,
        classified: false,
      };
    }

    if (subtype === 'drifting_satellite') {
      const baseFreq = forcedFreq ?? this.pickClearFreq();
      const dir = this.rand() < 0.5 ? -1 : 1;
      return {
        id,
        subtype,
        category: 'earth',
        label: 'LEO Comm Satellite (Drifting)',
        baseFreq,
        currentFreq: baseFreq,
        driftPerSec: dir * this.randRange(0.0055, 0.0105),
        curveAmp: 0,
        curveSpeed: 0,
        bandwidth: 0.0034,
        strength: this.randRange(0.72, 0.9),
        pulsePeriod: 0,
        pulseDuty: 1,
        phase: 0,
        age: 0,
        vanishesOffSource: false, // Key clue: stays visible OFF-SOURCE!
        beamVerified: false,
        classified: false,
      };
    }

    if (subtype === 'pulsar') {
      const baseFreq = forcedFreq ?? this.randRange(0.25, 0.72);
      return {
        id,
        subtype,
        category: 'natural',
        label: 'Millisecond Pulsar',
        baseFreq,
        currentFreq: baseFreq,
        driftPerSec: 0,
        curveAmp: 0,
        curveSpeed: 0,
        bandwidth: 0.16, // Wide broadband burst
        strength: this.randRange(0.68, 0.85),
        pulsePeriod: this.randRange(1.05, 1.55),
        pulseDuty: 0.24,
        phase: this.rand(),
        age: 0,
        vanishesOffSource: true,
        beamVerified: false,
        classified: false,
      };
    }

    if (subtype === 'hydroxyl_maser') {
      const band = HYDROXYL_MASER_BANDS[0];
      const baseFreq = forcedFreq ?? this.randRange(band[0] + 0.018, band[1] - 0.018);
      return {
        id,
        subtype,
        category: 'natural',
        label: 'Hydroxyl (OH) Maser Cloud',
        baseFreq,
        currentFreq: baseFreq,
        driftPerSec: this.randRange(-0.0005, 0.0005), // Nearly stationary
        curveAmp: 0,
        curveSpeed: 0,
        bandwidth: 0.016, // Noticeably fuzzier than 1-Hz technosignature
        strength: this.randRange(0.62, 0.82),
        pulsePeriod: 0,
        pulseDuty: 1,
        phase: this.rand() * Math.PI * 2,
        age: 0,
        vanishesOffSource: true,
        beamVerified: false,
        classified: false,
      };
    }

    // Artificial Technosignature!
    const baseFreq = forcedFreq ?? this.pickClearFreq();
    const dir = baseFreq > 0.5 ? -1 : 1;
    const driftMag = this.randRange(0.0055, 0.0115);
    return {
      id,
      subtype: 'technosignature',
      category: 'technosignature',
      label: `${sec.starSystem} Narrowband Beacon`,
      baseFreq,
      currentFreq: baseFreq,
      driftPerSec: dir * driftMag,
      curveAmp: this.sectorIndex >= 2 ? 0.012 : 0.004,
      curveSpeed: 0.14,
      bandwidth: 0.0024, // Razor-thin ~1 Hz style
      strength: this.randRange(0.64, 0.88) * faintScale,
      pulsePeriod: 0,
      pulseDuty: 1,
      phase: this.rand() * Math.PI * 2,
      age: 0,
      vanishesOffSource: true,
      beamVerified: false,
      classified: false,
    };
  }

  private pickClearFreq(): number {
    for (let tries = 0; tries < 20; tries++) {
      const f = this.randRange(0.22, 0.72);
      const tooClose = this.signals.some((s) => !s.classified && Math.abs(s.currentFreq - f) < 0.08);
      if (!tooClose && !this.isInEarthBand(f)) return f;
    }
    return this.randRange(0.24, 0.70);
  }

  triggerConceptOnce(id: string): void {
    if (this.seenPopups.has(id)) return;
    const popup = CONCEPT_POPUPS[id];
    if (!popup) return;
    this.seenPopups.add(id);
    this.activePopup = popup;
    this.callbacks.onConceptPopup?.(popup);
  }

  dismissPopup(): void {
    this.activePopup = null;
    this.callbacks.onStateChange?.();
  }

  setReticleFreq(norm: number): void {
    const clamped = Math.max(0.01, Math.min(0.99, norm));
    this.reticleFreq = clamped;

    const locked = this.getLockedSignal();
    if (locked) {
      this.callbacks.onSignalLocked?.(locked);
      if (this.tutorialActive) {
        if (this.tutorialStep === 0 && locked.tutorialTag === 'earth_demo') {
          this.advanceTutorial(1);
        } else if (this.tutorialStep === 2 && locked.tutorialTag === 'techno_demo') {
          this.advanceTutorial(3);
        }
      }
    }
  }

  setViewCenter(norm: number): void {
    this.viewCenter = Math.max(0, Math.min(1, norm));
  }

  setZoom(zoom: 1 | 2 | 4): void {
    this.zoom = zoom;
    this.viewCenter = this.reticleFreq;
  }

  toggleEarthFilter(): boolean {
    this.earthFilterOn = !this.earthFilterOn;
    if (this.tutorialActive && this.tutorialStep === 1 && this.earthFilterOn) {
      this.callbacks.onFeedback?.(
        'Earth RFI Filter active! Cyan terrestrial bands are now dimmed. Click "Earth RFI" to log it, or inspect the slanted beacon!',
        'info',
      );
      this.advanceTutorial(2);
    }
    this.callbacks.onStateChange?.();
    return this.earthFilterOn;
  }

  toggleMaserFilter(): boolean {
    this.maserFilterOn = !this.maserFilterOn;
    this.callbacks.onStateChange?.();
    return this.maserFilterOn;
  }

  toggleAveraging(): boolean {
    this.averagingOn = !this.averagingOn;
    this.callbacks.onStateChange?.();
    return this.averagingOn;
  }

  runMultiBeamCheck(): { ok: boolean; message: string; isDeepSpace: boolean } {
    if (!this.currentSector.allowMultiBeam) {
      return { ok: false, message: 'Multi-Beam unlocks in Sector 3 (TRAPPIST-1).', isDeepSpace: false };
    }
    const locked = this.getLockedSignal();
    if (!locked) {
      return { ok: false, message: 'Lock onto a signal on the waterfall first.', isDeepSpace: false };
    }
    this.beamCheckTimer = 2.0;
    this.beamCheckTargetId = locked.id;
    locked.beamVerified = true;
    const isDeepSpace = locked.vanishesOffSource;
    this.beamCheckMessage = isDeepSpace
      ? 'OFF-SOURCE: Signal VANISHED! Confirmed deep-space origin.'
      : 'OFF-SOURCE: Signal STILL PRESENT! Local Earth satellite leakage.';
    this.callbacks.onFeedback?.(this.beamCheckMessage, isDeepSpace ? 'ok' : 'warn');
    this.callbacks.onStateChange?.();
    return { ok: true, message: this.beamCheckMessage, isDeepSpace };
  }

  private advanceTutorial(nextStep: number): void {
    this.tutorialStep = nextStep;
    this.callbacks.onTutorialAdvance?.(nextStep);
    this.callbacks.onStateChange?.();
  }

  getLockedSignal(): ActiveSignal | null {
    const lockTolerance = 0.038 / this.zoom;
    let best: ActiveSignal | null = null;
    let bestDist = Infinity;

    for (const sig of this.signals) {
      if (sig.classified) continue;
      // For broadband pulsars, allow locking anywhere across their bandwidth
      const tol = Math.max(lockTolerance, sig.bandwidth * 0.65);
      const dist = Math.abs(sig.currentFreq - this.reticleFreq);
      if (dist <= tol && dist < bestDist) {
        best = sig;
        bestDist = dist;
      }
    }
    return best;
  }

  getEffectiveSignalPower(sig: ActiveSignal): number {
    if (sig.classified) return 0;
    let power = sig.strength;

    // Multi-beam OFF-SOURCE check hides true deep-space signals while active
    if (this.beamCheckTimer > 0 && sig.vanishesOffSource) {
      return 0.02;
    }

    // Pulse modulation
    if (sig.pulsePeriod > 0) {
      const cycle = ((this.shiftTime + sig.phase) % sig.pulsePeriod) / sig.pulsePeriod;
      if (cycle > sig.pulseDuty) {
        power *= 0.08;
      }
    }

    // Notch filter attenuation
    if (this.earthFilterOn && this.isInEarthBand(sig.currentFreq) && sig.category === 'earth') {
      power *= 0.18;
    }
    if (this.maserFilterOn && this.isInMaserBand(sig.currentFreq) && sig.subtype === 'hydroxyl_maser') {
      power *= 0.18;
    }

    // Signal averaging boosts narrowband clarity relative to noise
    if (this.averagingOn && sig.bandwidth < 0.02) {
      power = Math.min(1.0, power * 1.18);
    }
    return power;
  }

  getEffectiveNoiseFloor(): number {
    const sec = this.currentSector;
    let noise = sec.baseNoise + this.stormIntensity * 0.62;
    if (this.averagingOn) {
      noise *= 0.28;
    }
    return Math.min(0.95, Math.max(0.05, noise));
  }

  getTelemetry(): TelemetryReadout {
    const locked = this.getLockedSignal();
    const noise = this.getEffectiveNoiseFloor();
    const freqMhz = this.normToMhz(this.reticleFreq);

    if (!locked) {
      const baseSnr = Math.max(0, 2.2 - noise * 2.5);
      return {
        reticleFreqMhz: freqMhz,
        lockedSignal: null,
        snrDb: Number(baseSnr.toFixed(1)),
        bandwidthHz: 0,
        driftHzPerSec: 0,
        signalStrengthPct: 0,
        inEarthBand: this.isInEarthBand(this.reticleFreq),
        inMaserBand: this.isInMaserBand(this.reticleFreq),
      };
    }

    const power = this.getEffectiveSignalPower(locked);
    const ratio = Math.max(0.2, power / Math.max(0.06, noise));
    const snrDb = Math.max(0.5, Math.min(28, 10 * Math.log10(ratio * 4.2)));
    const bandwidthHz = Math.round(locked.bandwidth * this.currentSector.spanKhz * 4.2);
    const driftHzPerSec = Number((locked.driftPerSec * this.currentSector.spanKhz * 0.45).toFixed(2));

    return {
      reticleFreqMhz: this.normToMhz(locked.currentFreq),
      lockedSignal: locked,
      snrDb: Number(snrDb.toFixed(1)),
      bandwidthHz: Math.max(1, bandwidthHz),
      driftHzPerSec,
      signalStrengthPct: Math.round(Math.min(100, power * 100)),
      inEarthBand: this.isInEarthBand(locked.currentFreq),
      inMaserBand: this.isInMaserBand(locked.currentFreq),
    };
  }

  classifySelected(chosen: SignalCategory): ClassificationResult | null {
    if (this.screen !== 'playing') return null;
    const target = this.getLockedSignal();
    if (!target) {
      this.callbacks.onFeedback?.('No signal locked! Click a bright line on the waterfall first.', 'warn');
      return null;
    }

    // If a solar storm is blindingly strong and averaging is OFF, faint technosignatures have low SNR
    const telemetry = this.getTelemetry();
    if (this.stormIntensity > 0.5 && !this.averagingOn && target.strength < 0.72) {
      this.callbacks.onFeedback?.(
        'Solar Static Storm is drowning this signal! Turn ON Signal Averaging first to raise SNR.',
        'warn',
      );
      return null;
    }

    const prevRank = this.rankTitle;
    const correct = target.category === chosen;
    target.classified = true;
    target.classifiedCorrectly = correct;
    target.classifiedAs = chosen;
    this.totalClassified += 1;

    let repDelta = 0;
    let explanation = '';
    let sectorCleared = false;

    if (correct) {
      this.correctClassified += 1;
      this.streak += 1;
      const streakBonus = Math.min(60, (this.streak - 1) * 15);
      const beamBonus = target.beamVerified ? 30 : 0;

      if (chosen === 'technosignature') {
        repDelta = 100 + streakBonus + beamBonus;
        this.discoveries += 1;
        this.totalPublished += 1;
        explanation = `Verified Technosignature published! Razor-thin ${telemetry.bandwidthHz} Hz channel with ${telemetry.driftHzPerSec} Hz/s Doppler drift (+${repDelta} Rep).`;
      } else if (chosen === 'earth') {
        repDelta = 45 + Math.floor(streakBonus * 0.5) + beamBonus;
        explanation =
          target.subtype === 'drifting_satellite'
            ? `Great catch! Multi-Beam proved that drifting signal was a local Earth satellite (+${repDelta} Rep).`
            : `Earth RFI logged (${target.label}). Zero Doppler drift confirms terrestrial origin (+${repDelta} Rep).`;
      } else {
        repDelta = 55 + Math.floor(streakBonus * 0.5);
        explanation =
          target.subtype === 'pulsar'
            ? `Natural Pulsar cataloged! Wide broadband pulses come from a spinning neutron star (+${repDelta} Rep).`
            : `Hydroxyl Maser logged! Natural OH gas cloud emission with wider fuzzy bandwidth (+${repDelta} Rep).`;
      }

      this.reputation += repDelta;
      this.bestReputation = Math.max(this.bestReputation, this.reputation);

      // Tutorial advancement
      if (this.tutorialActive) {
        if (this.tutorialStep === 1 && target.tutorialTag === 'earth_demo') {
          this.advanceTutorial(2);
        } else if (this.tutorialStep === 3 && target.tutorialTag === 'techno_demo') {
          this.tutorialActive = false;
          this.tutorialCompleted = true;
          this.spawnCooldown = 1.0;
          this.callbacks.onFeedback?.(
            'Training complete! Continue scanning Proxima Centauri to find 2 more Technosignatures.',
            'ok',
          );
        }
      }

      if (this.discoveries >= this.currentSector.targetDiscoveries) {
        sectorCleared = true;
        this.screen = 'sector_complete';
        this.highestSector = Math.max(this.highestSector, Math.min(SECTORS.length - 1, this.sectorIndex + 1));
      }
    } else {
      this.streak = 0;
      this.lives = Math.max(0, this.lives - 1);
      repDelta = -25;
      this.reputation = Math.max(0, this.reputation + repDelta);

      if (target.subtype === 'drifting_satellite') {
        explanation =
          'False Positive! That slanted signal was a local LEO Earth Satellite—use Multi-Beam Check to see if it vanishes OFF-SOURCE.';
      } else if (target.category === 'earth') {
        explanation = `False Alarm! That was ${target.label} (Earth RFI) with 0.00 Hz/s stationary drift.`;
      } else if (target.category === 'natural') {
        explanation = `Misclassified! That was a Natural Cosmic ${target.label}—too wide/broadband to be a 1-Hz beacon.`;
      } else {
        explanation =
          'Missed Discovery! That razor-thin slanted line with smooth Doppler drift was a genuine Technosignature!';
      }

      if (this.lives <= 0) {
        this.screen = 'gameover';
      }
    }

    const newRank = this.rankTitle;
    const rankUpTitle = newRank !== prevRank && repDelta > 0 ? newRank : null;

    this.callbacks.onFeedback?.(explanation, correct ? 'ok' : 'err');
    this.callbacks.onStateChange?.();

    return {
      correct,
      signal: target,
      chosen,
      reputationDelta: repDelta,
      explanation,
      sectorCleared,
      rankUpTitle,
    };
  }

  step(dt: number): void {
    const clampedDt = Math.min(0.1, Math.max(0, dt));
    if (this.paused || this.activePopup) return;

    // On title screen, keep demo signals drifting smoothly
    const timeScale = this.averagingOn ? 0.5 : 1.0;
    const simDt = clampedDt * timeScale;
    this.shiftTime += simDt;

    if (this.beamCheckTimer > 0) {
      this.beamCheckTimer = Math.max(0, this.beamCheckTimer - clampedDt);
    }

    // Move all active signals
    for (const sig of this.signals) {
      sig.age += simDt;
      if (sig.driftPerSec !== 0 || sig.curveAmp !== 0) {
        const linear = sig.baseFreq + sig.driftPerSec * sig.age;
        const curve = sig.curveAmp * Math.sin(sig.age * sig.curveSpeed + sig.phase);
        let nextFreq = linear + curve;
        // Wrap gently if a drifting signal hits the band edge
        if (nextFreq < 0.04) {
          sig.baseFreq += 0.90;
          nextFreq += 0.90;
        } else if (nextFreq > 0.96) {
          sig.baseFreq -= 0.90;
          nextFreq -= 0.90;
        }
        sig.currentFreq = nextFreq;
      }
    }

    if (this.screen !== 'playing') return;

    // Solar Static Storm cycle (Sector 2+)
    const sec = this.currentSector;
    if (sec.allowStorms && !this.tutorialActive) {
      this.stormTimer += clampedDt;
      if (!this.stormActive && this.stormTimer >= sec.stormIntervalSec) {
        this.stormActive = true;
        this.stormTimer = 0;
        this.callbacks.onStormStart?.();
        this.triggerConceptOnce('solar_storm');
        this.callbacks.onStateChange?.();
      } else if (this.stormActive && this.stormTimer >= sec.stormDurationSec) {
        this.stormActive = false;
        this.stormTimer = 0;
        this.callbacks.onFeedback?.('Solar Static Storm subsiding. Sky clarity returning to normal.', 'info');
        this.callbacks.onStateChange?.();
      }
    } else {
      this.stormActive = false;
    }

    const targetStorm = this.stormActive ? 1 : 0;
    this.stormIntensity += (targetStorm - this.stormIntensity) * Math.min(1, clampedDt * 2.2);

    // Clean up old classified signals & respawn fresh ones
    if (!this.tutorialActive) {
      this.signals = this.signals.filter((s) => !s.classified || s.age < 120);
      const activeUnclassified = this.signals.filter((s) => !s.classified);
      this.spawnCooldown -= clampedDt;

      if (this.spawnCooldown <= 0 && activeUnclassified.length < sec.maxActiveSignals) {
        this.spawnNextSignal();
        this.spawnCooldown = 2.8;
      }
    }
  }

  private spawnNextSignal(): void {
    const sec = this.currentSector;
    const active = this.signals.filter((s) => !s.classified);
    const hasTechno = active.some((s) => s.category === 'technosignature');

    if (!hasTechno) {
      this.signals.push(this.createSignal('technosignature'));
      return;
    }

    const pool: SignalSubtype[] = ['cell_tower', 'gps_satellite', 'technosignature'];
    if (sec.allowPulsars) pool.push('pulsar');
    if (sec.allowMasers) pool.push('hydroxyl_maser');
    if (sec.allowMultiBeam) pool.push('drifting_satellite');

    const pick = pool[Math.floor(this.rand() * pool.length)];
    const sig = this.createSignal(pick);
    this.signals.push(sig);

    if (pick === 'pulsar') this.triggerConceptOnce('pulsar');
    if (pick === 'hydroxyl_maser') this.triggerConceptOnce('hydroxyl_maser');
  }

  getSnapshot(): GameStateSnapshot {
    const tel = this.getTelemetry();
    const locked = this.getLockedSignal();
    return {
      screen: this.screen,
      score: this.reputation,
      lives: this.lives,
      sectorIndex: this.sectorIndex,
      sectorName: this.currentSector.name,
      rankTitle: this.rankTitle,
      discoveries: this.discoveries,
      targetDiscoveries: this.currentSector.targetDiscoveries,
      snrDb: tel.snrDb,
      stormActive: this.stormActive,
      averagingOn: this.averagingOn,
      earthFilterOn: this.earthFilterOn,
      maserFilterOn: this.maserFilterOn,
      tutorialActive: this.tutorialActive,
      tutorialStep: this.tutorialStep,
      player: {
        reticleFreq: Number(this.reticleFreq.toFixed(4)),
        zoom: this.zoom,
        lockedSignalId: locked ? locked.id : null,
      },
    };
  }
}
