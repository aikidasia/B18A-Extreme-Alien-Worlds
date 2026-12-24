import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { LabAudio } from './audio';
import {
  BANDS,
  BAND_ORDER,
  CONCEPTS,
  MISSIONS,
  MOLECULES,
  MOLECULE_ORDER,
  TUTORIAL_STEPS,
} from './data';
import { ScopeRenderer } from './renderer';
import {
  computeAnomalyHint,
  getEffectiveHazeOpacity,
  getMoleculeBandVisibility,
} from './spectrum';
import type { BandId, GameHandle, GameState, MoleculeId, SavedProgress } from './types';

const DEFAULT_SAVE: SavedProgress = {
  schemaVersion: 1,
  highScore: 0,
  unlockedMissionIndex: 0,
  completedMissions: [],
  seenConcepts: [],
};

const STORAGE_KEY = 'infrared_sky_decoder_save_v1';

function createInitialState(): GameState {
  return {
    screen: 'title',
    score: 0,
    lives: 3,
    maxLives: 3,
    missionIndex: 0,
    band: 'optical',
    selectedMolecule: null,
    matchedMolecules: [],
    calibration: 100,
    signalIntegrity: 100,
    flarePhase: 'idle',
    flareTimer: 0,
    flareCountdown: 0,
    shieldActive: false,
    shieldTimer: 0,
    shieldCooldown: 0,
    hazeBankActive: false,
    hazeBankTimer: 0,
    hazeBankCountdown: 0,
    calibrating: false,
    calTargetFreq: 50,
    calPlayerFreq: 20,
    hintActive: false,
    activeHint: null,
    tutorialStep: 0,
    activeConceptId: null,
    elapsedTime: 0,
    hazeOpacityVisual: BANDS.optical.baseHazeOpacity,
    matchFlashTimer: 0,
    matchFlashColor: '#2de2e6',
    missFlashTimer: 0,
    statusBanner: '',
    statusBannerTone: 'info',
    statusBannerTimer: 0,
    paused: false,
    muted: false,
    player: {
      x: 0,
      y: 0,
      band: 'optical',
      calibration: 100,
      matchedCount: 0,
    },
  };
}

class InfraredSkyDecoder {
  state: GameState = createInitialState();
  private save: SavedProgress = structuredClone(DEFAULT_SAVE);
  private renderer: ScopeRenderer;
  private audio = new LabAudio();
  private rafId = 0;
  private lastTs = 0;
  private calCanvas: HTMLCanvasElement;
  private calCtx: CanvasRenderingContext2D | null;

  // DOM refs
  private elTitleOverlay = document.getElementById('titleOverlay') as HTMLElement;
  private elBtnStart = document.getElementById('btnStart') as HTMLButtonElement;
  private elMissionName = document.getElementById('hudMissionName') as HTMLElement;
  private elMissionProgress = document.getElementById('hudMissionProgress') as HTMLElement;
  private elScore = document.getElementById('hudScore') as HTMLElement;
  private elIntegrityFill = document.getElementById('hudIntegrityFill') as HTMLElement;
  private elCalibrationFill = document.getElementById('hudCalibrationFill') as HTMLElement;
  private elCalibrationVal = document.getElementById('hudCalibrationVal') as HTMLElement;
  private elIntegrityVal = document.getElementById('hudIntegrityVal') as HTMLElement;
  private elBtnMute = document.getElementById('btnMute') as HTMLButtonElement;
  private elBtnGuide = document.getElementById('btnGuide') as HTMLButtonElement;

  private elFloatingBanner = document.getElementById('floatingBanner') as HTMLElement;
  private elTutorialBar = document.getElementById('tutorialBar') as HTMLElement;
  private elTutorialTitle = document.getElementById('tutorialTitle') as HTMLElement;
  private elTutorialBody = document.getElementById('tutorialBody') as HTMLElement;
  private elHintCard = document.getElementById('hintCard') as HTMLElement;
  private elHintText = document.getElementById('hintText') as HTMLElement;
  private elBtnCloseHint = document.getElementById('btnCloseHint') as HTMLButtonElement;

  private elBandBtns: Record<BandId, HTMLButtonElement> = {
    optical: document.getElementById('btnBandOptical') as HTMLButtonElement,
    near_ir: document.getElementById('btnBandNearIr') as HTMLButtonElement,
    mid_ir: document.getElementById('btnBandMidIr') as HTMLButtonElement,
  };
  private elMolBtns: Record<MoleculeId, HTMLButtonElement> = {
    H2O: document.getElementById('btnMolH2O') as HTMLButtonElement,
    CO2: document.getElementById('btnMolCO2') as HTMLButtonElement,
    SO2: document.getElementById('btnMolSO2') as HTMLButtonElement,
    CH4: document.getElementById('btnMolCH4') as HTMLButtonElement,
  };

  private elBtnMatch = document.getElementById('btnLockMatch') as HTMLButtonElement;
  private elBtnCalibrate = document.getElementById('btnCalibrate') as HTMLButtonElement;
  private elBtnShield = document.getElementById('btnShield') as HTMLButtonElement;
  private elBtnHint = document.getElementById('btnHint') as HTMLButtonElement;

  // Modals
  private elConceptModal = document.getElementById('conceptModal') as HTMLElement;
  private elConceptBadge = document.getElementById('conceptBadge') as HTMLElement;
  private elConceptTitle = document.getElementById('conceptTitle') as HTMLElement;
  private elConceptBody = document.getElementById('conceptBody') as HTMLElement;
  private elConceptTerm = document.getElementById('conceptTerm') as HTMLElement;
  private elConceptDef = document.getElementById('conceptDef') as HTMLElement;
  private elConceptTip = document.getElementById('conceptTip') as HTMLElement;
  private elBtnConceptOk = document.getElementById('btnConceptOk') as HTMLButtonElement;

  private elCalModal = document.getElementById('calibrationModal') as HTMLElement;
  private elCalSlider = document.getElementById('calSlider') as HTMLInputElement;
  private elCalMatchPct = document.getElementById('calMatchPct') as HTMLElement;
  private elBtnCalLock = document.getElementById('btnCalLock') as HTMLButtonElement;
  private elBtnCalCancel = document.getElementById('btnCalCancel') as HTMLButtonElement;

  private elResultModal = document.getElementById('resultModal') as HTMLElement;
  private elResultBadge = document.getElementById('resultBadge') as HTMLElement;
  private elResultTitle = document.getElementById('resultTitle') as HTMLElement;
  private elResultClass = document.getElementById('resultClass') as HTMLElement;
  private elResultSummary = document.getElementById('resultSummary') as HTMLElement;
  private elResultMolecules = document.getElementById('resultMolecules') as HTMLElement;
  private elResultScore = document.getElementById('resultScore') as HTMLElement;
  private elBtnResultNext = document.getElementById('btnResultNext') as HTMLButtonElement;
  private elBtnResultReplay = document.getElementById('btnResultReplay') as HTMLButtonElement;

  constructor() {
    const canvas = document.getElementById('scopeCanvas') as HTMLCanvasElement;
    this.renderer = new ScopeRenderer(canvas);
    this.calCanvas = document.getElementById('calCanvas') as HTMLCanvasElement;
    this.calCtx = this.calCanvas.getContext('2d');

    this.bindEvents();
    this.exposeWindowGame();
  }

  async init(): Promise<void> {
    await Promise.all([
      document.fonts?.ready ?? Promise.resolve(),
      this.renderer.loadArt(),
      this.audio.preload(),
      this.hydrateSave(),
    ]);

    this.state.muted = this.audio.isMuted();
    this.syncUi();

    registerAutoSave(
      () => ({
        [STORAGE_KEY]: {
          ...this.save,
          highScore: Math.max(this.save.highScore, this.state.score),
        },
      }),
      { intervalMs: 12000 },
    );

    this.lastTs = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private async hydrateSave(): Promise<void> {
    const raw = await loadState<Partial<SavedProgress> | null>(STORAGE_KEY, null);
    if (raw && typeof raw === 'object') {
      this.save = {
        ...structuredClone(DEFAULT_SAVE),
        ...raw,
        highScore: Number.isFinite(raw.highScore) ? Number(raw.highScore) : 0,
        unlockedMissionIndex: Number.isFinite(raw.unlockedMissionIndex)
          ? Math.max(0, Math.min(MISSIONS.length - 1, Number(raw.unlockedMissionIndex)))
          : 0,
        completedMissions: Array.isArray(raw.completedMissions) ? raw.completedMissions : [],
        seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts : [],
      };
    }
  }

  private persistSave(): void {
    this.save.highScore = Math.max(this.save.highScore, this.state.score);
    void saveState(STORAGE_KEY, this.save);
  }

  private bindEvents(): void {
    // Start button on title overlay
    this.elBtnStart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('band');
      this.startMission(0);
    });

    // Band buttons
    for (const bandId of BAND_ORDER) {
      this.elBandBtns[bandId].addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.setBand(bandId);
      });
    }

    // Molecule buttons
    for (const molId of MOLECULE_ORDER) {
      this.elMolBtns[molId].addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.selectMolecule(molId);
      });
    }

    // Action buttons
    this.elBtnMatch.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.submitMatch();
    });
    this.elBtnCalibrate.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.triggerCalibration();
    });
    this.elBtnShield.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.activateShield();
    });
    this.elBtnHint.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.toggleHint();
    });
    this.elBtnCloseHint.addEventListener('click', () => {
      this.state.hintActive = false;
      this.syncUi();
    });

    // Top utility buttons
    this.elBtnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.state.muted = this.audio.toggleMute();
      this.syncUi();
    });
    this.elBtnGuide.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('hint');
      this.openConcept('concept_transmission', true);
    });

    // Concept modal
    this.elBtnConceptOk.addEventListener('click', () => {
      this.audio.play('band');
      this.state.activeConceptId = null;
      this.syncUi();
    });

    // Calibration modal
    this.elCalSlider.addEventListener('input', () => {
      this.state.calPlayerFreq = Number(this.elCalSlider.value);
      this.renderCalibrationPreview();
    });
    this.elBtnCalLock.addEventListener('click', () => this.completeCalibration());
    this.elBtnCalCancel.addEventListener('click', () => {
      this.state.calibrating = false;
      this.syncUi();
    });

    // Result modal
    this.elBtnResultNext.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('band');
      if (this.state.screen === 'mission_complete') {
        const nextIdx = this.state.missionIndex + 1;
        if (nextIdx < MISSIONS.length) {
          this.startMission(nextIdx);
        } else {
          this.startMission(0);
        }
      } else {
        this.state.score = 0;
        this.startMission(0);
      }
    });
    this.elBtnResultReplay.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('band');
      this.startMission(this.state.missionIndex);
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      const key = e.key.toLowerCase();

      if (this.state.screen === 'title') {
        if (key === 'enter' || key === ' ') {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.startMission(0);
        }
        return;
      }

      if (this.state.activeConceptId) {
        if (key === 'enter' || key === ' ' || key === 'escape') {
          e.preventDefault();
          this.state.activeConceptId = null;
          this.syncUi();
        }
        return;
      }

      if (this.state.calibrating) {
        if (key === 'arrowleft' || key === 'a') {
          this.state.calPlayerFreq = Math.max(0, this.state.calPlayerFreq - 4);
          this.elCalSlider.value = String(this.state.calPlayerFreq);
          this.renderCalibrationPreview();
        } else if (key === 'arrowright' || key === 'd') {
          this.state.calPlayerFreq = Math.min(100, this.state.calPlayerFreq + 4);
          this.elCalSlider.value = String(this.state.calPlayerFreq);
          this.renderCalibrationPreview();
        } else if (key === 'enter' || key === ' ') {
          e.preventDefault();
          this.completeCalibration();
        } else if (key === 'escape') {
          this.state.calibrating = false;
          this.syncUi();
        }
        return;
      }

      if (this.state.screen !== 'playing') {
        if (key === 'enter' || key === ' ') {
          e.preventDefault();
          this.elBtnResultNext.click();
        }
        return;
      }

      if (key === '1') this.setBand('optical');
      else if (key === '2') this.setBand('near_ir');
      else if (key === '3') this.setBand('mid_ir');
      else if (key === 'q') this.selectMolecule('H2O');
      else if (key === 'w') this.selectMolecule('CO2');
      else if (key === 'e') this.selectMolecule('SO2');
      else if (key === 'r') this.selectMolecule('CH4');
      else if (key === ' ' || key === 'enter') {
        e.preventDefault();
        this.submitMatch();
      } else if (key === 'c') this.triggerCalibration();
      else if (key === 's') this.activateShield();
      else if (key === 'h') this.toggleHint();
      else if (key === 'm') {
        this.state.muted = this.audio.toggleMute();
        this.syncUi();
      }
    });

    window.addEventListener('resize', () => {
      this.renderer.resize();
    });
  }

  startMission(index = 0): void {
    const clamped = Math.max(0, Math.min(MISSIONS.length - 1, index));
    const mission = MISSIONS[clamped];

    if (clamped === 0 && (this.state.screen === 'victory' || this.state.screen === 'gameover')) {
      this.state.score = 0;
    }

    this.state.screen = 'playing';
    this.state.missionIndex = clamped;
    this.state.band = 'optical';
    this.state.selectedMolecule = null;
    this.state.matchedMolecules = [];
    this.state.calibration = 100;
    this.state.signalIntegrity = 100;
    this.state.lives = 3;
    this.state.flarePhase = 'idle';
    this.state.flareTimer = 0;
    this.state.flareCountdown = mission.flareIntervalSec > 0 ? mission.flareIntervalSec * 0.65 : 0;
    this.state.shieldActive = false;
    this.state.shieldTimer = 0;
    this.state.shieldCooldown = 0;
    this.state.hazeBankActive = false;
    this.state.hazeBankTimer = 0;
    this.state.hazeBankCountdown =
      mission.hazeBankIntervalSec > 0 ? mission.hazeBankIntervalSec * 0.55 : 0;
    this.state.calibrating = false;
    this.state.hintActive = false;
    this.state.activeHint = null;
    this.state.tutorialStep = mission.isTutorial ? 0 : -1;
    this.state.hazeOpacityVisual = BANDS.optical.baseHazeOpacity;
    this.state.matchFlashTimer = 0;
    this.state.missFlashTimer = 0;

    this.showBanner(`Target acquired: ${mission.name} — ${mission.subtitle}`, 'info', 4.0);

    if (mission.introNoteId && !this.save.seenConcepts.includes(mission.introNoteId)) {
      this.openConcept(mission.introNoteId, false);
    }

    this.updatePlayerTelemetry();
    this.syncUi();
  }

  private openConcept(id: string, force: boolean): void {
    const note = CONCEPTS[id];
    if (!note) return;
    if (!force && this.save.seenConcepts.includes(id)) return;
    if (!this.save.seenConcepts.includes(id)) {
      this.save.seenConcepts.push(id);
      this.persistSave();
    }
    this.state.activeConceptId = id;
    this.syncUi();
  }

  setBand(band: BandId): void {
    if (this.state.screen !== 'playing') return;
    if (this.state.band === band) return;
    this.state.band = band;
    this.audio.play('band', band === 'optical' ? 0.9 : band === 'near_ir' ? 1.05 : 1.2);

    if (this.state.tutorialStep === 0 && band !== 'optical') {
      this.state.tutorialStep = 1;
    }

    if (this.state.hintActive) {
      this.refreshHint();
    }

    this.showBanner(
      `${BANDS[band].label} (${BANDS[band].rangeLabel}): ${BANDS[band].summary}`,
      'info',
      3.4,
    );
    this.updatePlayerTelemetry();
    this.syncUi();
  }

  selectMolecule(mol: MoleculeId | null): void {
    if (this.state.screen !== 'playing') return;
    if (mol && this.state.matchedMolecules.includes(mol)) {
      this.showBanner(`${MOLECULES[mol].formula} is already confirmed on this world!`, 'good', 2.2);
      return;
    }
    this.state.selectedMolecule = this.state.selectedMolecule === mol ? null : mol;
    this.audio.play('band', 1.15);

    if (this.state.tutorialStep === 1 && this.state.selectedMolecule) {
      this.state.tutorialStep = 2;
    }

    this.syncUi();
  }

  submitMatch(): boolean {
    if (this.state.screen !== 'playing') return false;
    const molId = this.state.selectedMolecule;
    if (!molId) {
      this.showBanner('Select a molecule template (H₂O, CO₂, SO₂, CH₄) first!', 'warn', 2.6);
      this.audio.play('miss');
      return false;
    }

    const mission = MISSIONS[this.state.missionIndex];
    if (this.state.matchedMolecules.includes(molId)) return false;

    // Require seeing the signal clearly (not blocked by Optical flat haze or severe flare)
    if (this.state.band === 'optical') {
      this.showBanner(
        'Optical light is blocked by haze! Switch to Near-IR or Mid-IR to confirm molecules.',
        'warn',
        3.5,
      );
      this.audio.play('miss');
      this.state.missFlashTimer = 0.5;
      return false;
    }

    if (this.state.flarePhase === 'active' && !this.state.shieldActive) {
      this.showBanner('Stellar Flare is flooding sensors! Engage SHIELD first.', 'danger', 3.0);
      this.audio.play('miss');
      this.state.missFlashTimer = 0.5;
      return false;
    }

    if (this.state.calibration < 40) {
      this.showBanner('Instrument drift is too severe! Tap CALIBRATE to align the spectrum.', 'warn', 3.2);
      this.audio.play('miss');
      this.state.missFlashTimer = 0.5;
      return false;
    }

    const isPresent = mission.targetMolecules.includes(molId);
    const visibility = getMoleculeBandVisibility(
      molId,
      this.state.band,
      this.state.hazeBankActive,
    );

    if (isPresent && visibility < 0.22) {
      this.showBanner(
        `${MOLECULES[molId].formula} is obscured in ${BANDS[this.state.band].label}! Try Mid-IR to pierce the haze.`,
        'warn',
        3.5,
      );
      this.audio.play('miss');
      this.state.missFlashTimer = 0.45;
      return false;
    }

    if (isPresent) {
      this.state.matchedMolecules.push(molId);
      this.state.selectedMolecule = null;
      const bonus = Math.round(150 + this.state.calibration * 1.5);
      this.state.score += bonus;
      this.state.matchFlashTimer = 0.7;
      this.state.matchFlashColor = MOLECULES[molId].color;
      this.audio.play('match');
      navigator.vibrate?.(18);

      const mol = MOLECULES[molId];
      this.showBanner(`Confirmed ${mol.formula} (${mol.name})! +${bonus} pts`, 'good', 3.4);

      if (this.state.tutorialStep === 2) {
        this.state.tutorialStep = -1;
      }

      if (this.state.hintActive) {
        this.refreshHint();
      }

      // Check mission complete
      if (this.state.matchedMolecules.length >= mission.targetMolecules.length) {
        this.completeMission();
      }

      this.updatePlayerTelemetry();
      this.syncUi();
      return true;
    } else {
      // Mismatch
      this.state.signalIntegrity = Math.max(0, this.state.signalIntegrity - 22);
      this.state.lives = Math.max(0, Math.ceil(this.state.signalIntegrity / 34));
      this.state.missFlashTimer = 0.65;
      this.audio.play('miss');
      navigator.vibrate?.([20, 30, 20]);

      this.showBanner(
        `No ${MOLECULES[molId].formula} peaks match this spectrum! Signal Integrity -22%.`,
        'danger',
        3.4,
      );

      if (this.state.signalIntegrity <= 0) {
        this.triggerGameOver();
      }

      this.updatePlayerTelemetry();
      this.syncUi();
      return false;
    }
  }

  triggerCalibration(): void {
    if (this.state.screen !== 'playing' || this.state.calibrating) return;
    this.state.calibrating = true;
    // Pick a crisp random target frequency between 25 and 78
    this.state.calTargetFreq = Math.round(25 + Math.random() * 53);
    this.state.calPlayerFreq = this.state.calTargetFreq > 50 ? 15 : 85;
    this.elCalSlider.value = String(this.state.calPlayerFreq);
    this.audio.play('hint', 0.9);
    this.syncUi();
    this.renderCalibrationPreview();
  }

  private completeCalibration(): void {
    const diff = Math.abs(this.state.calTargetFreq - this.state.calPlayerFreq);
    if (diff <= 7) {
      this.state.calibration = 100;
      this.state.score += 75;
      this.state.calibrating = false;
      this.state.matchFlashTimer = 0.5;
      this.state.matchFlashColor = '#4ef2b8';
      this.audio.play('calibrate');
      this.showBanner('Spectrometer calibrated to 100%! Sharp light-frequency lock (+75 pts).', 'good', 3.0);
      if (this.state.hintActive) this.refreshHint();
      this.updatePlayerTelemetry();
      this.syncUi();
    } else {
      this.audio.play('miss');
      this.elCalMatchPct.textContent = `Slide closer to align the cyan & gold waves!`;
    }
  }

  activateShield(): void {
    if (this.state.screen !== 'playing') return;
    if (this.state.shieldActive || this.state.shieldCooldown > 0) return;
    this.state.shieldActive = true;
    this.state.shieldTimer = 5.5;
    this.state.shieldCooldown = 9.0;
    this.audio.play('shield');
    this.showBanner('Flare Attenuator Shield engaged! Starlight burst damped.', 'good', 2.6);
    this.syncUi();
  }

  toggleHint(): void {
    if (this.state.screen !== 'playing') return;
    this.state.hintActive = !this.state.hintActive;
    if (this.state.hintActive) {
      this.audio.play('hint');
      this.refreshHint();
    }
    this.syncUi();
  }

  private refreshHint(): void {
    const mission = MISSIONS[this.state.missionIndex];
    this.state.activeHint = computeAnomalyHint(mission, this.state);
  }

  private completeMission(): void {
    const mission = MISSIONS[this.state.missionIndex];
    const integrityBonus = Math.round(this.state.signalIntegrity * 2);
    this.state.score += integrityBonus;

    if (!this.save.completedMissions.includes(mission.id)) {
      this.save.completedMissions.push(mission.id);
    }
    this.save.unlockedMissionIndex = Math.max(
      this.save.unlockedMissionIndex,
      Math.min(MISSIONS.length - 1, this.state.missionIndex + 1),
    );
    this.persistSave();

    this.audio.play('victory');
    this.state.hintActive = false;
    this.state.calibrating = false;
    this.state.screen =
      this.state.missionIndex >= MISSIONS.length - 1 ? 'victory' : 'mission_complete';
    this.syncUi();
  }

  private triggerGameOver(): void {
    this.persistSave();
    this.state.calibrating = false;
    this.state.hintActive = false;
    this.state.screen = 'gameover';
    this.syncUi();
  }

  private showBanner(
    text: string,
    tone: 'info' | 'good' | 'warn' | 'danger',
    durationSec: number,
  ): void {
    this.state.statusBanner = text;
    this.state.statusBannerTone = tone;
    this.state.statusBannerTimer = durationSec;
  }

  private updatePlayerTelemetry(): void {
    this.state.player = {
      x: this.state.missionIndex,
      y: Math.round(this.state.signalIntegrity),
      band: this.state.band,
      calibration: Math.round(this.state.calibration),
      matchedCount: this.state.matchedMolecules.length,
    };
  }

  step(dt: number): void {
    const clampedDt = Math.min(0.1, Math.max(0, dt));
    this.state.elapsedTime += clampedDt;

    // Smooth visual cloud deck fade toward active band's effective haze opacity
    const targetHaze = getEffectiveHazeOpacity(this.state.band, this.state.hazeBankActive);
    this.state.hazeOpacityVisual += (targetHaze - this.state.hazeOpacityVisual) * Math.min(1, clampedDt * 5.2);

    if (this.state.matchFlashTimer > 0) {
      this.state.matchFlashTimer = Math.max(0, this.state.matchFlashTimer - clampedDt);
    }
    if (this.state.missFlashTimer > 0) {
      this.state.missFlashTimer = Math.max(0, this.state.missFlashTimer - clampedDt);
    }
    if (this.state.statusBannerTimer > 0) {
      this.state.statusBannerTimer = Math.max(0, this.state.statusBannerTimer - clampedDt);
    }

    if (
      this.state.screen !== 'playing' ||
      this.state.paused ||
      this.state.activeConceptId ||
      this.state.calibrating
    ) {
      if (this.state.calibrating) {
        this.renderCalibrationPreview();
      }
      return;
    }

    const mission = MISSIONS[this.state.missionIndex];

    // 1. Instrument Drift
    if (mission.driftRatePerSec > 0) {
      this.state.calibration = Math.max(
        12,
        this.state.calibration - mission.driftRatePerSec * clampedDt,
      );
    }

    // 2. Shield Timers
    if (this.state.shieldActive) {
      this.state.shieldTimer -= clampedDt;
      if (this.state.shieldTimer <= 0) {
        this.state.shieldActive = false;
        this.state.shieldTimer = 0;
      }
    }
    if (this.state.shieldCooldown > 0) {
      this.state.shieldCooldown = Math.max(0, this.state.shieldCooldown - clampedDt);
    }

    // 3. Stellar Flare Hazard Cycle
    if (mission.flareIntervalSec > 0) {
      if (this.state.flarePhase === 'idle') {
        this.state.flareCountdown -= clampedDt;
        if (this.state.flareCountdown <= 0) {
          this.state.flarePhase = 'warning';
          this.state.flareTimer = 3.2;
          this.audio.play('flare');
          this.showBanner('⚠ STELLAR FLARE INCOMING! Tap SHIELD (S) now!', 'warn', 3.2);
        }
      } else if (this.state.flarePhase === 'warning') {
        this.state.flareTimer -= clampedDt;
        if (this.state.flareTimer <= 0) {
          this.state.flarePhase = 'active';
          this.state.flareTimer = 3.6;
          if (!this.state.shieldActive) {
            this.audio.play('flare', 1.25);
            this.showBanner('☀ STELLAR FLARE FLOODING SENSORS! Engage SHIELD!', 'danger', 3.4);
          } else {
            this.showBanner('🛡 Flare Shield absorbed the starlight burst! (+40 pts)', 'good', 2.8);
            this.state.score += 40;
          }
        }
      } else if (this.state.flarePhase === 'active') {
        this.state.flareTimer -= clampedDt;
        if (!this.state.shieldActive) {
          this.state.signalIntegrity = Math.max(0, this.state.signalIntegrity - 6.8 * clampedDt);
          this.state.lives = Math.max(0, Math.ceil(this.state.signalIntegrity / 34));
          if (this.state.signalIntegrity <= 0) {
            this.triggerGameOver();
          }
        }
        if (this.state.flareTimer <= 0) {
          this.state.flarePhase = 'idle';
          this.state.flareCountdown = mission.flareIntervalSec;
        }
      }
    }

    // 4. Thick Silicate Haze Bank Cycle
    if (mission.hazeBankIntervalSec > 0) {
      if (!this.state.hazeBankActive) {
        this.state.hazeBankCountdown -= clampedDt;
        if (this.state.hazeBankCountdown <= 0) {
          this.state.hazeBankActive = true;
          this.state.hazeBankTimer = 8.5;
          this.showBanner(
            '☁ THICK SILICATE HAZE BANK! Near-IR dimmed — push into Mid-IR (3)!',
            'warn',
            4.2,
          );
        }
      } else {
        this.state.hazeBankTimer -= clampedDt;
        if (this.state.hazeBankTimer <= 0) {
          this.state.hazeBankActive = false;
          this.state.hazeBankCountdown = mission.hazeBankIntervalSec;
          this.showBanner('Silicate haze bank cleared — Near-IR visibility restored.', 'info', 2.8);
        }
      }
    }

    this.updatePlayerTelemetry();
    this.syncLiveMeters();
  }

  private renderCalibrationPreview(): void {
    const ctx = this.calCtx;
    if (!ctx) return;
    const W = this.calCanvas.width;
    const H = this.calCanvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#06101c';
    ctx.fillRect(0, 0, W, H);

    // Center grid line
    ctx.strokeStyle = 'rgba(110, 170, 220, 0.2)';
    ctx.beginPath();
    ctx.moveTo(0, H / 2);
    ctx.lineTo(W, H / 2);
    ctx.stroke();

    const targetCycles = 2 + (this.state.calTargetFreq / 100) * 5;
    const playerCycles = 2 + (this.state.calPlayerFreq / 100) * 5;
    const phase = this.state.elapsedTime * 3.5;

    // Gold target reference wave
    ctx.beginPath();
    for (let x = 0; x <= W; x += 3) {
      const y = H / 2 + Math.sin((x / W) * Math.PI * 2 * targetCycles + phase) * (H * 0.34);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#ffb74d';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Cyan player wave
    const diff = Math.abs(this.state.calTargetFreq - this.state.calPlayerFreq);
    const aligned = diff <= 7;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 3) {
      const y = H / 2 + Math.sin((x / W) * Math.PI * 2 * playerCycles + phase) * (H * 0.34);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = aligned ? '#4ef2b8' : '#38bdf8';
    ctx.lineWidth = 3;
    ctx.stroke();

    const matchPct = Math.max(0, Math.round(100 - diff * 1.6));
    this.elCalMatchPct.textContent = aligned
      ? `FREQUENCY LOCKED (${matchPct}%) — READY!`
      : `ALIGNMENT: ${matchPct}% — MATCH THE GOLD WAVE`;
    this.elCalMatchPct.style.color = aligned ? '#4ef2b8' : '#ffb74d';
    this.elBtnCalLock.disabled = !aligned;
  }

  private syncLiveMeters(): void {
    const cal = Math.round(this.state.calibration);
    const sig = Math.round(this.state.signalIntegrity);
    this.elCalibrationFill.style.width = `${cal}%`;
    this.elCalibrationFill.style.background =
      cal < 50 ? '#ff5c77' : cal < 75 ? '#ffb74d' : '#4ef2b8';
    this.elCalibrationVal.textContent = `${cal}%`;

    this.elIntegrityFill.style.width = `${sig}%`;
    this.elIntegrityFill.style.background =
      sig < 35 ? '#ff5c77' : sig < 65 ? '#ffb74d' : '#38d9f5';
    this.elIntegrityVal.textContent = `${sig}%`;

    this.elScore.textContent = String(this.state.score);

    // Calibrate button pulse if calibration low
    this.elBtnCalibrate.classList.toggle('btn-alert', cal < 70);

    // Shield button status
    if (this.state.shieldActive) {
      this.elBtnShield.textContent = `SHIELD ON (${Math.ceil(this.state.shieldTimer)}s)`;
      this.elBtnShield.classList.add('active');
      this.elBtnShield.classList.remove('btn-alert');
      this.elBtnShield.disabled = true;
    } else if (this.state.shieldCooldown > 0) {
      this.elBtnShield.textContent = `SHIELD (${Math.ceil(this.state.shieldCooldown)}s)`;
      this.elBtnShield.classList.remove('active', 'btn-alert');
      this.elBtnShield.disabled = true;
    } else {
      this.elBtnShield.textContent = 'SHIELD';
      this.elBtnShield.classList.remove('active');
      this.elBtnShield.classList.toggle(
        'btn-alert',
        this.state.flarePhase === 'warning' || this.state.flarePhase === 'active',
      );
      this.elBtnShield.disabled = false;
    }

    // Floating status banner
    if (this.state.statusBannerTimer > 0 && this.state.screen === 'playing') {
      this.elFloatingBanner.textContent = this.state.statusBanner;
      this.elFloatingBanner.dataset.tone = this.state.statusBannerTone;
      this.elFloatingBanner.classList.remove('hidden');
    } else {
      this.elFloatingBanner.classList.add('hidden');
    }
  }

  private syncUi(): void {
    const mission = MISSIONS[this.state.missionIndex];

    // Title overlay
    this.elTitleOverlay.classList.toggle('hidden', this.state.screen !== 'title');

    // Top HUD
    this.elMissionName.textContent = `${mission.name} • ${mission.index + 1}/${MISSIONS.length}`;
    this.elMissionProgress.textContent = `GASES ${this.state.matchedMolecules.length}/${mission.targetMolecules.length}`;
    this.elBtnMute.textContent = this.state.muted ? '🔇' : '🔊';

    // Band buttons
    for (const bandId of BAND_ORDER) {
      this.elBandBtns[bandId].classList.toggle('active', this.state.band === bandId);
    }

    // Molecule buttons
    for (const molId of MOLECULE_ORDER) {
      const btn = this.elMolBtns[molId];
      const matched = this.state.matchedMolecules.includes(molId);
      const selected = this.state.selectedMolecule === molId;
      btn.classList.toggle('active', selected);
      btn.classList.toggle('matched', matched);
    }

    // Lock match button
    if (this.state.selectedMolecule) {
      const m = MOLECULES[this.state.selectedMolecule];
      this.elBtnMatch.textContent = `LOCK ${m.formula}`;
      this.elBtnMatch.disabled = false;
    } else {
      this.elBtnMatch.textContent = 'LOCK MATCH';
      this.elBtnMatch.disabled = true;
    }

    // Tutorial bar
    if (
      this.state.screen === 'playing' &&
      this.state.tutorialStep >= 0 &&
      this.state.tutorialStep < TUTORIAL_STEPS.length
    ) {
      const step = TUTORIAL_STEPS[this.state.tutorialStep];
      this.elTutorialTitle.textContent = step.title;
      this.elTutorialBody.textContent = step.instruction;
      this.elTutorialBar.classList.remove('hidden');
    } else {
      this.elTutorialBar.classList.add('hidden');
    }

    // Hint wizard card
    if (this.state.screen === 'playing' && this.state.hintActive && this.state.activeHint) {
      this.elHintText.textContent = this.state.activeHint.message;
      this.elHintCard.classList.remove('hidden');
      this.elBtnHint.classList.add('active');
    } else {
      this.elHintCard.classList.add('hidden');
      this.elBtnHint.classList.remove('active');
    }

    // Concept modal
    if (this.state.activeConceptId && CONCEPTS[this.state.activeConceptId]) {
      const note = CONCEPTS[this.state.activeConceptId];
      this.elConceptBadge.textContent = note.badge;
      this.elConceptTitle.textContent = note.title;
      this.elConceptBody.textContent = note.body;
      this.elConceptTerm.textContent = note.scienceTerm;
      this.elConceptDef.textContent = note.plainDefinition;
      this.elConceptTip.textContent = note.tip;
      this.elConceptModal.classList.remove('hidden');
    } else {
      this.elConceptModal.classList.add('hidden');
    }

    // Calibration modal
    this.elCalModal.classList.toggle('hidden', !this.state.calibrating);

    // Result modal (mission_complete / victory / gameover)
    const showResult =
      this.state.screen === 'mission_complete' ||
      this.state.screen === 'victory' ||
      this.state.screen === 'gameover';
    this.elResultModal.classList.toggle('hidden', !showResult);
    if (showResult) {
      if (this.state.screen === 'gameover') {
        this.elResultBadge.textContent = 'SIGNAL LOST';
        this.elResultTitle.textContent = `${mission.name} Retrieval Interrupted`;
        this.elResultClass.textContent = 'Sensor Integrity Depleted';
        this.elResultSummary.textContent =
          'Stellar flares or mismatches overwhelmed the spectrometer. Keep your Shield ready and use the Hint Wizard to verify peaks!';
        this.elResultMolecules.textContent = `Confirmed: ${this.state.matchedMolecules.length}/${mission.targetMolecules.length} gases`;
        this.elResultScore.textContent = `Score: ${this.state.score}  •  Best: ${Math.max(this.save.highScore, this.state.score)}`;
        this.elBtnResultNext.textContent = 'NEW EXPEDITION';
        this.elBtnResultReplay.textContent = 'RETRY PLANET';
      } else if (this.state.screen === 'victory') {
        this.elResultBadge.textContent = 'ALL 5 EXOPLANETS DECODED!';
        this.elResultTitle.textContent = `${mission.name} Classified!`;
        this.elResultClass.textContent = mission.classification;
        this.elResultSummary.textContent = mission.classificationSummary;
        this.elResultMolecules.textContent =
          'Detected: ' +
          mission.targetMolecules
            .map((id) => `${MOLECULES[id].formula} (${MOLECULES[id].name})`)
            .join(' • ');
        this.elResultScore.textContent = `Final Score: ${this.state.score}  •  Best: ${Math.max(this.save.highScore, this.state.score)}`;
        this.elBtnResultNext.textContent = 'PLAY AGAIN';
        this.elBtnResultReplay.textContent = 'REPLAY FINAL';
      } else {
        this.elResultBadge.textContent = `EXOPLANET ${mission.index + 1} OF ${MISSIONS.length} DECODED`;
        this.elResultTitle.textContent = `${mission.name} Classified!`;
        this.elResultClass.textContent = mission.classification;
        this.elResultSummary.textContent = mission.classificationSummary;
        this.elResultMolecules.textContent =
          'Detected: ' +
          mission.targetMolecules
            .map((id) => `${MOLECULES[id].formula} (${MOLECULES[id].name})`)
            .join(' • ');
        this.elResultScore.textContent = `Score: ${this.state.score}`;
        this.elBtnResultNext.textContent = `NEXT: ${MISSIONS[mission.index + 1].name}`;
        this.elBtnResultReplay.textContent = 'REPLAY';
      }
    }

    this.syncLiveMeters();
  }

  private loop = (ts: number): void => {
    const dt = Math.min(0.1, Math.max(0, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    this.step(dt);
    this.renderer.render(this.state, dt);
    this.rafId = requestAnimationFrame(this.loop);
  };

  private exposeWindowGame(): void {
    const handle: GameHandle = {
      state: this.state,
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.step(dt);
        }
        this.renderer.render(this.state, dt);
      },
      pause: () => {
        this.state.paused = true;
      },
      resume: () => {
        this.state.paused = false;
      },
      startMission: (index?: number) => this.startMission(index ?? 0),
      setBand: (band: BandId) => this.setBand(band),
      selectMolecule: (mol: MoleculeId | null) => this.selectMolecule(mol),
      submitMatch: () => this.submitMatch(),
      triggerCalibration: () => this.triggerCalibration(),
      activateShield: () => this.activateShield(),
      toggleHint: () => this.toggleHint(),
    };
    window.game = handle;
  }
}

const app = new InfraredSkyDecoder();
void app.init();
