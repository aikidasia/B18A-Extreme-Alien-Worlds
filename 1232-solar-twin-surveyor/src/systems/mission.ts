import { EventEmitter } from 'eventemitter3';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { generateStarCatalog } from '../data/stars';
import {
  ConceptId,
  ExposureMode,
  MissionPhase,
  MissionSnapshot,
  PlanetClass,
  PlanetData,
  SaveData,
  StarSystem,
} from '../types';
import { ObservatoryAudio } from './sound';

export type StarFilter = 'all' | 'G' | 'K' | 'M' | 'queued' | 'earth2';
export type StarSort = 'recommended' | 'distance' | 'sector';

export interface ToastMessage {
  text: string;
  tone: 'info' | 'success' | 'warning' | 'discovery';
  expiresAt: number;
}

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  bestEarth2Count: 0,
  bestScore: 0,
  missionsCompleted: 0,
  unlockedConcepts: [],
};

const EARTH2_GOAL = 25;
const MISSION_DAYS_BUDGET = 1825; // 5-year flagship mission

export class MissionController extends EventEmitter {
  public screen: 'title' | 'playing' | 'gameover' = 'title';
  public stars: StarSystem[] = [];
  public queueIds: string[] = [];
  public selectedStarId: string | null = null;
  public selectedPlanetId: string | null = null;
  public currentSectorAngle = 24;

  public score = 0;
  public earth2Found = 0;
  public planetsCharacterized = 0;
  public missionDaysElapsed = 0;
  public missionPhase: MissionPhase = 1;
  public victory = false;

  // Real-time / simulated animations
  public time = 0;
  public paused = false;
  public isSlewing = false;
  public slewProgress = 0;
  private slewDuration = 1.0;

  public coronagraphAnim = 0; // 0..1 visual blend
  public isExposing = false;
  public exposureProgress = 0;
  private exposureDuration = 1.4;
  private pendingExposureMode: ExposureMode = 'short';

  public isScanning = false;
  public scanProgress = 0;
  private scanDuration = 1.25;

  // Educational & UI state
  public tutorialStep = 1; // 1..5 active, 0 = completed/skipped
  public activeConcept: ConceptId | null = null;
  public conceptQueue: ConceptId[] = [];
  public seenConcepts = new Set<ConceptId>();
  public autoPopupsEnabled = true;

  public filter: StarFilter = 'all';
  public sortBy: StarSort = 'recommended';
  public toast: ToastMessage | null = null;
  public feedbackNote: { text: string; tone: 'success' | 'warning' } | null = null;

  public saveData: SaveData = structuredClone(DEFAULT_SAVE);
  private audio: ObservatoryAudio;
  private unsubscribeAutoSave: (() => void) | null = null;

  constructor(audio: ObservatoryAudio) {
    super();
    this.audio = audio;
    this.stars = generateStarCatalog();
  }

  public async initStorage(): Promise<void> {
    try {
      const raw = await loadState<Partial<SaveData>>('solar_twin_save_v1', DEFAULT_SAVE);
      if (raw && typeof raw === 'object') {
        this.saveData = {
          schemaVersion: 1,
          bestEarth2Count: Number.isFinite(raw.bestEarth2Count)
            ? Number(raw.bestEarth2Count)
            : 0,
          bestScore: Number.isFinite(raw.bestScore) ? Number(raw.bestScore) : 0,
          missionsCompleted: Number.isFinite(raw.missionsCompleted)
            ? Number(raw.missionsCompleted)
            : 0,
          unlockedConcepts: Array.isArray(raw.unlockedConcepts)
            ? (raw.unlockedConcepts as ConceptId[])
            : [],
        };
        for (const c of this.saveData.unlockedConcepts) {
          this.seenConcepts.add(c);
        }
      }
    } catch {
      this.saveData = structuredClone(DEFAULT_SAVE);
    }

    this.unsubscribeAutoSave = registerAutoSave(
      () => ({ solar_twin_save_v1: this.buildSaveData() }),
      { intervalMs: 12000 }
    );
    this.emit('change');
  }

  private buildSaveData(): SaveData {
    return {
      schemaVersion: 1,
      bestEarth2Count: Math.max(this.saveData.bestEarth2Count, this.earth2Found),
      bestScore: Math.max(this.saveData.bestScore, this.score),
      missionsCompleted: this.saveData.missionsCompleted,
      unlockedConcepts: Array.from(this.seenConcepts),
    };
  }

  private persistSave(): void {
    this.saveData = this.buildSaveData();
    void saveState('solar_twin_save_v1', this.saveData);
  }

  public startNewMission(skipTut = false): void {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('confirm', 0.7);

    this.stars = generateStarCatalog();
    this.queueIds = [];
    this.selectedStarId = null;
    this.selectedPlanetId = null;
    this.currentSectorAngle = 24;

    this.score = 0;
    this.earth2Found = 0;
    this.planetsCharacterized = 0;
    this.missionDaysElapsed = 0;
    this.missionPhase = 1;
    this.victory = false;

    this.isSlewing = false;
    this.slewProgress = 0;
    this.coronagraphAnim = 0;
    this.isExposing = false;
    this.exposureProgress = 0;
    this.isScanning = false;
    this.scanProgress = 0;

    this.tutorialStep = skipTut ? 0 : 1;
    this.activeConcept = null;
    this.conceptQueue = [];
    this.feedbackNote = null;
    this.filter = 'all';
    this.sortBy = 'recommended';

    this.screen = 'playing';
    this.showToast(
      skipTut
        ? 'Habitable Worlds Observatory online! Select a nearby star to begin.'
        : 'Welcome, Mission Architect! Follow Step 1 in the Target Queue on the left.',
      'info'
    );
    this.emit('change');
  }

  public getSelectedStar(): StarSystem | null {
    if (!this.selectedStarId) return null;
    return this.stars.find((s) => s.id === this.selectedStarId) ?? null;
  }

  public getSelectedPlanet(): PlanetData | null {
    const star = this.getSelectedStar();
    if (!star || !this.selectedPlanetId) return null;
    return star.planets.find((p) => p.id === this.selectedPlanetId) ?? null;
  }

  public getStarsSurveyedCount(): number {
    return this.stars.filter(
      (s) =>
        s.status === 'imaged' ||
        s.status === 'characterized' ||
        s.status === 'earth2_found'
    ).length;
  }

  public computeSlewDays(targetStar: StarSystem): number {
    if (this.missionPhase === 1) return 1;
    const diff = Math.abs(targetStar.sectorAngle - this.currentSectorAngle);
    const arc = Math.min(diff, 360 - diff);
    return Math.max(1, Math.round(1 + (arc / 180) * 9));
  }

  public toggleQueueStar(starId: string): void {
    const star = this.stars.find((s) => s.id === starId);
    if (!star) return;
    const idx = this.queueIds.indexOf(starId);
    if (idx >= 0) {
      this.queueIds.splice(idx, 1);
      if (star.status === 'queued') star.status = 'unscanned';
      this.audio.playSfx('select', 0.5);
    } else {
      if (this.queueIds.length >= 5) {
        this.showToast('Target queue holds up to 5 priority stars at once.', 'warning');
        return;
      }
      this.queueIds.push(starId);
      if (star.status === 'unscanned') star.status = 'queued';
      this.audio.playSfx('select', 0.65);
    }
    this.emit('change');
  }

  public selectStar(starId: string): void {
    if (this.screen !== 'playing') return;
    if (this.isExposing || this.isScanning) {
      this.showToast('Wait for the current observation to finish before slewing.', 'warning');
      return;
    }

    const star = this.stars.find((s) => s.id === starId);
    if (!star) return;

    this.audio.unlockAndStartBgm();

    // Remove from queue if queued
    const qIdx = this.queueIds.indexOf(starId);
    if (qIdx >= 0) this.queueIds.splice(qIdx, 1);

    const alreadySelected = this.selectedStarId === starId;
    this.selectedStarId = starId;
    this.selectedPlanetId =
      star.planets.find((p) => p.discovered && p.classifiedAs === null)?.id ??
      star.planets.find((p) => p.discovered)?.id ??
      null;
    this.feedbackNote = null;

    if (!alreadySelected) {
      const slewDays = this.computeSlewDays(star);
      this.advanceMissionDays(slewDays);
      this.currentSectorAngle = star.sectorAngle;

      this.isSlewing = true;
      this.slewProgress = 0;
      this.slewDuration = this.missionPhase === 1 ? 0.65 : Math.min(1.3, 0.55 + slewDays * 0.07);
      this.coronagraphAnim = star.coronagraphDeployed ? 1 : 0;
      this.audio.playSfx('slew', 0.65);
    } else {
      this.audio.playSfx('select', 0.6);
    }

    // Trigger G-star concept on first G-star selection
    if (star.type === 'G') {
      this.triggerConcept('g_star');
    }
    if (this.missionPhase >= 3 && star.dustLevel >= 0.35) {
      this.triggerConcept('dust');
    }

    // Advance Tutorial Step 1 -> 2
    if (this.tutorialStep === 1) {
      this.tutorialStep = 2;
    }

    this.emit('change');
  }

  public selectNextQueuedStar(): void {
    if (this.queueIds.length > 0) {
      this.selectStar(this.queueIds[0]);
      return;
    }
    // Otherwise pick nearest unscanned G or K star
    const next = this.stars.find((s) => s.status === 'unscanned' && s.type !== 'M')
      ?? this.stars.find((s) => s.status === 'unscanned');
    if (next) {
      this.selectStar(next.id);
    }
  }

  public deployCoronagraph(): void {
    const star = this.getSelectedStar();
    if (!star || this.isSlewing) return;
    if (star.coronagraphDeployed) return;

    this.audio.unlockAndStartBgm();
    star.coronagraphDeployed = true;
    this.audio.playSfx('coronagraph', 0.75);

    this.triggerConcept('coronagraph');
    this.triggerConcept('contrast');

    if (this.tutorialStep === 2) {
      this.tutorialStep = 3;
    }

    this.showToast(
      `Coronagraph engaged on ${star.name}! 10-billion-to-1 starlight glare suppressed.`,
      'info'
    );
    this.emit('change');
  }

  public startExposure(mode: ExposureMode): void {
    const star = this.getSelectedStar();
    if (!star || this.isSlewing || this.isExposing || this.isScanning) return;
    if (!star.coronagraphDeployed) {
      this.showToast('Deploy the Coronagraph Mask first to block blinding starlight!', 'warning');
      this.audio.playSfx('error', 0.6);
      return;
    }

    this.audio.unlockAndStartBgm();
    this.pendingExposureMode = mode;
    this.isExposing = true;
    this.exposureProgress = 0;
    this.exposureDuration = mode === 'short' ? 0.95 : mode === 'deep' ? 1.45 : 1.9;
    this.audio.playSfx('select', 0.7);
    this.triggerConcept('snr');
    this.emit('change');
  }

  private finishExposure(): void {
    const star = this.getSelectedStar();
    this.isExposing = false;
    this.exposureProgress = 0;
    if (!star) return;

    const daysCost =
      this.pendingExposureMode === 'short'
        ? 10
        : this.pendingExposureMode === 'deep'
        ? 24
        : 40;
    this.advanceMissionDays(daysCost);

    const baseGain =
      this.pendingExposureMode === 'short'
        ? 38
        : this.pendingExposureMode === 'deep'
        ? 72
        : 98;
    const dustPenalty = this.missionPhase >= 3 ? star.dustLevel * 0.42 : star.dustLevel * 0.15;
    const distPenalty = Math.max(0, (star.distanceLy - 20) * 0.004);
    const effectiveGain = Math.round(baseGain * Math.max(0.45, 1 - dustPenalty - distPenalty));

    star.exposureSnr = Math.min(100, star.exposureSnr + effectiveGain);

    let newlyRevealed = 0;
    let hzFound = false;
    for (const p of star.planets) {
      if (!p.discovered && star.exposureSnr >= p.minSnrToReveal) {
        p.discovered = true;
        newlyRevealed++;
        if (p.inHabitableZone) hzFound = true;
      }
      if (p.spectraScanned) {
        p.spectraSnr = Math.max(p.spectraSnr, star.exposureSnr);
      }
    }

    if (star.status === 'unscanned' || star.status === 'queued') {
      star.status = 'imaged';
    }

    // Auto-select first discovered unclassified planet for convenience
    if (!this.selectedPlanetId) {
      const firstDiscovered =
        star.planets.find((p) => p.discovered && !p.classifiedAs) ??
        star.planets.find((p) => p.discovered);
      if (firstDiscovered) {
        this.selectedPlanetId = firstDiscovered.id;
      }
    }

    this.audio.playSfx('exposure_done', 0.75);

    if (newlyRevealed > 0) {
      this.showToast(
        `Exposure complete (SNR ${star.exposureSnr})! Revealed ${newlyRevealed} orbiting exoplanet${newlyRevealed > 1 ? 's' : ''}.`,
        'success'
      );
      if (hzFound) {
        this.triggerConcept('habitable_zone');
      }
      if (this.tutorialStep === 3) {
        this.tutorialStep = 4;
      }
    } else if (star.planets.some((p) => !p.discovered)) {
      this.showToast(
        `SNR reached ${star.exposureSnr}. Faint signal detected — run a Deep Exposure to resolve hidden planets!`,
        'info'
      );
    } else {
      this.showToast(
        `Exposure boosted SNR to ${star.exposureSnr} for clearer spectral readings!`,
        'info'
      );
      if (this.tutorialStep === 3 && star.planets.some((p) => p.discovered)) {
        this.tutorialStep = 4;
      }
    }

    this.emit('change');
  }

  public selectPlanet(planetId: string): void {
    const star = this.getSelectedStar();
    if (!star) return;
    const planet = star.planets.find((p) => p.id === planetId && p.discovered);
    if (!planet) return;

    this.selectedPlanetId = planet.id;
    this.feedbackNote = null;
    this.audio.playSfx('select', 0.65);
    this.emit('change');
  }

  public runSpectralScan(): void {
    const star = this.getSelectedStar();
    const planet = this.getSelectedPlanet();
    if (!star || !planet || !planet.discovered || this.isScanning || this.isExposing) return;

    this.audio.unlockAndStartBgm();
    this.isScanning = true;
    this.scanProgress = 0;
    this.scanDuration = 1.05;
    this.feedbackNote = null;
    this.audio.playSfx('scan', 0.72);
    this.triggerConcept('spectra');
    this.emit('change');
  }

  private finishSpectralScan(): void {
    const star = this.getSelectedStar();
    const planet = this.getSelectedPlanet();
    this.isScanning = false;
    this.scanProgress = 1;
    if (!star || !planet) return;

    this.advanceMissionDays(6);
    planet.spectraScanned = true;
    planet.spectraSnr = Math.max(planet.spectraSnr, star.exposureSnr);
    this.audio.playSfx('exposure_done', 0.6);

    if (this.tutorialStep === 4) {
      this.tutorialStep = 5;
    }

    this.showToast(
      `Spectrum captured for ${planet.name}! Review O₂, H₂O & CH₄ dips and classify this world.`,
      'info'
    );
    this.emit('change');
  }

  public classifyPlanet(choice: PlanetClass): void {
    const star = this.getSelectedStar();
    const planet = this.getSelectedPlanet();
    if (!star || !planet || !planet.spectraScanned) {
      this.showToast('Run a Spectral Scan first to inspect the atmosphere!', 'warning');
      return;
    }
    if (planet.classifiedAs !== null) return;

    if (choice === planet.trueClass) {
      planet.classifiedAs = choice;
      planet.classificationCorrect = true;
      this.planetsCharacterized++;

      if (choice === 'earth2') {
        this.earth2Found++;
        this.score += 300;
        star.status = 'earth2_found';
        this.audio.playSfx('discovery', 0.85);
        this.feedbackNote = {
          text: `EARTH 2.0 CANDIDATE CONFIRMED! ${planet.hintText}`,
          tone: 'success',
        };
        this.showToast(
          `EARTH 2.0 DISCOVERED: ${planet.name}! (${this.earth2Found}/${EARTH2_GOAL} Goal)`,
          'discovery'
        );
      } else {
        this.score += 120;
        this.audio.playSfx('confirm', 0.75);
        this.feedbackNote = {
          text: `Accurate classification! ${planet.hintText}`,
          tone: 'success',
        };
        this.showToast(`Cataloged ${planet.name} cleanly (+120 pts).`, 'success');
      }

      // Update star status if all planets characterized
      if (
        star.status !== 'earth2_found' &&
        star.planets.every((p) => p.classifiedAs !== null)
      ) {
        star.status = 'characterized';
      }

      // Complete tutorial if on step 5
      if (this.tutorialStep === 5) {
        this.tutorialStep = 0;
        this.showToast(
          'Tutorial complete! You are ready to lead the 25-World Flagship Survey!',
          'discovery'
        );
      }

      // Check Mission Phase progression
      if (this.missionPhase === 1 && this.planetsCharacterized >= 2) {
        this.missionPhase = 2;
        this.triggerConcept('slew_time');
        this.showToast(
          'Phase 2 Unlocked: Telescope Slew Time now active — group nearby star sectors!',
          'info'
        );
      } else if (this.missionPhase === 2 && this.planetsCharacterized >= 5) {
        this.missionPhase = 3;
        this.triggerConcept('dust');
        this.showToast(
          'Phase 3 Unlocked: Exozodiacal Dust active — use Deep Exposures on dusty targets!',
          'info'
        );
      }

      this.persistSave();

      // Check Victory (25 Earth 2.0 candidates!)
      if (this.earth2Found >= EARTH2_GOAL) {
        this.victory = true;
        this.saveData.missionsCompleted++;
        this.persistSave();
        this.screen = 'gameover';
      }
    } else {
      this.score = Math.max(0, this.score - 15);
      this.audio.playSfx('error', 0.7);
      this.feedbackNote = {
        text: `Not quite! Look closely: ${planet.isRocky ? 'Rocky' : 'Huge Gas'} (${planet.radiusEarth} R⊕), ${planet.tempK} K, and check the O₂ / H₂O / CH₄ dips.`,
        tone: 'warning',
      };
    }

    this.emit('change');
  }

  private advanceMissionDays(days: number): void {
    this.missionDaysElapsed += days;
    if (this.missionDaysElapsed >= MISSION_DAYS_BUDGET && this.screen === 'playing') {
      this.missionDaysElapsed = MISSION_DAYS_BUDGET;
      this.victory = this.earth2Found >= EARTH2_GOAL;
      this.persistSave();
      this.screen = 'gameover';
    }
  }

  public triggerConcept(id: ConceptId, force = false): void {
    if (!force && (this.seenConcepts.has(id) || !this.autoPopupsEnabled)) return;
    this.seenConcepts.add(id);
    if (this.activeConcept === null) {
      this.activeConcept = id;
      this.audio.playSfx('popup', 0.55);
    } else if (this.activeConcept !== id && !this.conceptQueue.includes(id)) {
      this.conceptQueue.push(id);
    }
    this.persistSave();
    this.emit('change');
  }

  public dismissConcept(): void {
    if (this.conceptQueue.length > 0) {
      this.activeConcept = this.conceptQueue.shift() ?? null;
      this.audio.playSfx('select', 0.5);
    } else {
      this.activeConcept = null;
      this.audio.playSfx('select', 0.5);
    }
    this.emit('change');
  }

  public skipTutorial(): void {
    this.tutorialStep = 0;
    this.audio.playSfx('select', 0.5);
    this.emit('change');
  }

  public showToast(
    text: string,
    tone: 'info' | 'success' | 'warning' | 'discovery'
  ): void {
    this.toast = {
      text,
      tone,
      expiresAt: this.time + 5.0,
    };
  }

  public getFilteredStars(): StarSystem[] {
    let list = this.stars.slice();
    if (this.filter === 'G' || this.filter === 'K' || this.filter === 'M') {
      list = list.filter((s) => s.type === this.filter);
    } else if (this.filter === 'queued') {
      list = list.filter((s) => this.queueIds.includes(s.id));
    } else if (this.filter === 'earth2') {
      list = list.filter((s) => s.status === 'earth2_found');
    }

    if (this.sortBy === 'distance') {
      list.sort((a, b) => a.distanceLy - b.distanceLy);
    } else if (this.sortBy === 'sector') {
      const arcDist = (ang: number): number => {
        const d = Math.abs(ang - this.currentSectorAngle);
        return Math.min(d, 360 - d);
      };
      list.sort((a, b) => arcDist(a.sectorAngle) - arcDist(b.sectorAngle));
    } else {
      // Recommended: keep featured starter order first, prioritize unscanned G/K nearby stars
      list.sort((a, b) => {
        const aDone = a.status === 'characterized' || a.status === 'earth2_found' ? 1 : 0;
        const bDone = b.status === 'characterized' || b.status === 'earth2_found' ? 1 : 0;
        if (aDone !== bDone) return aDone - bDone;
        const aIdx = Number(a.id.split('_')[1]);
        const bIdx = Number(b.id.split('_')[1]);
        return aIdx - bIdx;
      });
    }
    return list;
  }

  public step(dt: number): void {
    if (this.paused) return;
    const clampedDt = Math.min(0.1, Math.max(0, dt));
    this.time += clampedDt;

    if (this.toast && this.time >= this.toast.expiresAt) {
      this.toast = null;
      this.emit('toastChange');
    }

    const star = this.getSelectedStar();

    // Smooth coronagraph animation
    const targetMask = star?.coronagraphDeployed ? 1 : 0;
    if (Math.abs(this.coronagraphAnim - targetMask) > 0.005) {
      const rate = 2.6;
      if (this.coronagraphAnim < targetMask) {
        this.coronagraphAnim = Math.min(targetMask, this.coronagraphAnim + clampedDt * rate);
      } else {
        this.coronagraphAnim = Math.max(targetMask, this.coronagraphAnim - clampedDt * rate);
      }
    }

    if (this.isSlewing) {
      this.slewProgress += clampedDt / this.slewDuration;
      if (this.slewProgress >= 1) {
        this.isSlewing = false;
        this.slewProgress = 1;
        this.emit('change');
      }
    }

    if (this.isExposing) {
      this.exposureProgress += clampedDt / this.exposureDuration;
      if (this.exposureProgress >= 1) {
        this.finishExposure();
      }
    }

    if (this.isScanning) {
      this.scanProgress += clampedDt / this.scanDuration;
      if (this.scanProgress >= 1) {
        this.finishSpectralScan();
      }
    }
  }

  public getSnapshot(): MissionSnapshot {
    const star = this.getSelectedStar();
    return {
      screen: this.screen,
      score: this.score,
      earth2Found: this.earth2Found,
      earth2Goal: EARTH2_GOAL,
      starsSurveyed: this.getStarsSurveyedCount(),
      totalStars: this.stars.length,
      planetsCharacterized: this.planetsCharacterized,
      missionDaysElapsed: this.missionDaysElapsed,
      missionDaysBudget: MISSION_DAYS_BUDGET,
      missionPhase: this.missionPhase,
      selectedStarId: this.selectedStarId,
      selectedPlanetId: this.selectedPlanetId,
      tutorialStep: this.tutorialStep,
      isSlewing: this.isSlewing,
      isExposing: this.isExposing,
      isScanning: this.isScanning,
      coronagraphDeployed: Boolean(star?.coronagraphDeployed),
      activeConcept: this.activeConcept,
      victory: this.victory,
    };
  }

  public dispose(): void {
    if (this.unsubscribeAutoSave) {
      this.unsubscribeAutoSave();
      this.unsubscribeAutoSave = null;
    }
  }
}
